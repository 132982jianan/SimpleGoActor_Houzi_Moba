package manager

import (
	"fmt"
	"log/slog"
	"math/rand"
	"strconv"
	"strings"
	"time"

	"google.golang.org/protobuf/proto"

	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/network"
	playeractor "simplegoactor/server/game/modules/player/actor"
	"simplegoactor/server/game/modules/player/model"
	"simplegoactor/server/game/modules/session"
)

/*
MOBA 玩家领域单写者管理器（负责档案加载、零点懒重置、离线待领资产入账、金币/道具幂等账本、英雄养成、结算回调与客户端业务消息分发）
*/
type PlayerManager struct {
	appConfig           *config.AppConfig            `inject:""`
	idService           *id.IDService                `inject:""`
	clientMsgDispatcher *network.ClientMsgDispatcher `inject:""`
	sessionService      *session.SessionService      `inject:""`
}

/*
功能: HandlePlayerOnline 加载玩家 MongoDB 档案、领取离线补偿资产并下发登录快照
*/
func (pm *PlayerManager) HandlePlayerOnline(
	playerActor *playeractor.PlayerActor,
	onlineAsk *rpcpb.PlayerOnlineAsk,
) (*rpcpb.PlayerOnlineAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerOnlineAnswer{Ok: false, Code: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
	}
	if playerActor.State.Player.SessionID <= 0 {
		if err := pm.reloadPlayerFromDB(playerActor); err != nil {
			return &rpcpb.PlayerOnlineAnswer{Ok: false, Code: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
		}
	}

	pModel := playerActor.State.Player
	doc := pModel.Doc
	model.EnsureFlagMaps(doc)
	pModel.SessionID = onlineAsk.GetSessionId()
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
	if onlineAsk.GetClientIp() != "" && doc.ClientIP != onlineAsk.GetClientIp() {
		doc.ClientIP = onlineAsk.GetClientIp()
		pModel.Dirty = true
	}

	// 1. 每日/每周零点懒重置
	pm.CheckDailyAndWeeklyReset(playerActor)

	// 2. 领取离线期间的待发资产（拍卖退币/成交/管理补发）
	pm.claimPendingAssets(playerActor)

	// 3. 核验是否仍有进行中的房间/对局（供断线重连自动恢复）
	activeRoomID := doc.ActiveRoomID
	if activeRoomID > 0 {
		routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: activeRoomID})
		if err == nil && routeAns != nil && routeAns.GetFound() {
			pModel.ActiveRoomNodeID = routeAns.GetRoomNodeId()
		} else if err == nil && routeAns != nil && !routeAns.GetFound() {
			doc.ActiveRoomID = 0
			pModel.ActiveRoomNodeID = 0
			pModel.Dirty = true
			activeRoomID = 0
		}
	}
	// 清空上次可能残留的直播状态
	pModel.LiveRoomID = 0
	pModel.LiveRoomNodeID = 0
	pModel.LiveHostPlayerID = 0

	if pModel.Dirty {
		pm.SavePlayerNow(playerActor)
	}

	// 4. 拉取活跃榜 Top10 供主大厅展示
	topActive := make([]*clientpb.RankUserEntry, 0, 10)
	if rankAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.RankQuery, &rpcpb.CenterRankQueryAsk{
		RankType: int32(clientpb.RankType_RANK_TYPE_ACTIVE),
		PlayerId: doc.PlayerID,
		Limit:    10,
	}); err == nil && rankAns != nil {
		for _, raw := range rankAns.GetRankEntriesRaw() {
			entry := &clientpb.RankUserEntry{}
			if proto.Unmarshal(raw, entry) == nil {
				topActive = append(topActive, entry)
			}
		}
	}

	// 5. 异步拉取离线私聊推送给客户端
	pm.deliverOfflineChats(playerActor)

	loginResp := pm.BuildPlayerLoginResp(playerActor, topActive, activeRoomID)
	rawBytes, err := proto.Marshal(loginResp)
	if err != nil {
		return &rpcpb.PlayerOnlineAnswer{Ok: false, Code: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
	}
	return &rpcpb.PlayerOnlineAnswer{
		Ok:           true,
		Code:         int32(clientpb.ErrorCode_ERROR_CODE_OK),
		LoginRespRaw: rawBytes,
	}, nil
}

/*
功能: BuildPlayerLoginResp 组装登录成功下发的全量 PlayerLoginResp 档案、日常运营状态、活跃宝箱与活跃榜 Top3
*/
func (pm *PlayerManager) BuildPlayerLoginResp(
	playerActor *playeractor.PlayerActor,
	topActive []*clientpb.RankUserEntry,
	activeRoomID int64,
) *clientpb.PlayerLoginResp {
	doc := playerActor.State.Player.Doc
	signInDays := make([]int32, 0, 7)
	for day := int32(1); day <= define.MobaSignInDayMax; day++ {
		if doc.Flag.SignInDayMap[day] > 0 {
			signInDays = append(signInDays, day)
		}
	}
	taskList := make([]int32, define.MobaTaskCount)
	boxList := make([]*clientpb.BoxRewardInfo, 0, define.MobaBoxCount)
	for idVal := int32(1); idVal <= define.MobaTaskCount; idVal++ {
		tDoc := doc.Flag.DailyTaskMap[idVal]
		if tDoc != nil {
			taskList[idVal-1] = tDoc.NowNum
			boxList = append(boxList, &clientpb.BoxRewardInfo{BoxId: idVal, IsReward: tDoc.IsReward})
		} else {
			boxList = append(boxList, &clientpb.BoxRewardInfo{BoxId: idVal, IsReward: false})
		}
	}
	return &clientpb.PlayerLoginResp{
		Code:               clientpb.ErrorCode_ERROR_CODE_OK,
		Profile:            playerActor.State.Player.BuildPlayerProfile(),
		RewardFreeCoinList: append([]int32(nil), doc.Flag.RewardFreeCoinList...),
		SignInDays:         signInDays,
		DrawIndexList:      append([]int32(nil), doc.Flag.DrawIndexList...),
		DailyTaskList:      taskList,
		DailyBoxRewardList: boxList,
		TopActiveRanks:     topActive,
		ActiveRoomId:       activeRoomID,
		ServerTimeMs:       clock.NowMillis(),
	}
}

/*
功能: HandlePlayerOffline 处理玩家断线：取消匹配、同步房间离线并立即刷盘 MongoDB
*/
func (pm *PlayerManager) HandlePlayerOffline(
	playerActor *playeractor.PlayerActor,
	offlineAsk *rpcpb.PlayerOfflineAsk,
) (*rpcpb.PlayerOfflineAnswer, error) {
	if playerActor.State.Player == nil {
		return &rpcpb.PlayerOfflineAnswer{Ok: true}, nil
	}
	pModel := playerActor.State.Player
	if offlineAsk.GetSessionId() > 0 && pModel.SessionID != offlineAsk.GetSessionId() {
		return &rpcpb.PlayerOfflineAnswer{Ok: true}, nil
	}
	pModel.SessionID = 0
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL

	// 取消可能在匹配队列中的状态
	rpc.PostCenter(rpcpb.CenterRpcServiceClient.MatchCancel, &rpcpb.CenterMatchCancelAsk{
		PlayerId: pModel.Doc.PlayerID,
		RoomId:   pModel.Doc.ActiveRoomID,
	})

	// 若正在直播观战，通知 Room 移出观众
	if pModel.LiveRoomID > 0 && pModel.LiveRoomNodeID > 0 {
		rpc.PostRoom(pModel.LiveRoomNodeID, rpcpb.RoomRpcServiceClient.LeaveLive, &rpcpb.RoomLeaveLiveAsk{
			RoomId:         pModel.LiveRoomID,
			ViewerPlayerId: pModel.Doc.PlayerID,
		})
		pModel.LiveRoomID = 0
		pModel.LiveRoomNodeID = 0
	}

	// 若在房间或对局中，通知 Room 标记离线（战斗中保留重连，组队等待中自动离房）
	if pModel.Doc.ActiveRoomID > 0 && pModel.ActiveRoomNodeID > 0 {
		rpc.PostRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.SetPlayerOffline, &rpcpb.RoomSetPlayerOfflineAsk{
			RoomId:     pModel.Doc.ActiveRoomID,
			PlayerId:   pModel.Doc.PlayerID,
			GameNodeId: pm.appConfig.Node.ID,
		})
	}

	pm.SavePlayerNow(playerActor)
	playerActor.Close()
	return &rpcpb.PlayerOfflineAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerClientRequest 将已登录客户端请求分发至对应 MOBA 独立 Handler 执行
*/
func (pm *PlayerManager) HandlePlayerClientRequest(
	playerActor *playeractor.PlayerActor,
	reqAsk *rpcpb.PlayerClientRequestAsk,
) (*rpcpb.PlayerClientRequestAnswer, error) {
	if playerActor.State.Player == nil || playerActor.State.Player.Doc == nil {
		return &rpcpb.PlayerClientRequestAnswer{Ok: false}, nil
	}
	pm.CheckDailyAndWeeklyReset(playerActor)
	if !network.Dispatch(pm.clientMsgDispatcher, playerActor, clientpb.MsgId(reqAsk.GetMsgId()), reqAsk.GetBody()) {
		slog.Warn("dispatch player client msg failed: handler not found",
			"playerId", playerActor.ID.PlayerID,
			"msgId", reqAsk.GetMsgId(),
		)
	}
	return &rpcpb.PlayerClientRequestAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerPushClientMsg 将跨节点推送消息封装下发给当前绑定 SessionActor
*/
func (pm *PlayerManager) HandlePlayerPushClientMsg(
	playerActor *playeractor.PlayerActor,
	pushAsk *rpcpb.PlayerPushClientMsgAsk,
) (*rpcpb.PlayerPushClientMsgAnswer, error) {
	if playerActor.State.Player == nil || playerActor.State.Player.SessionID <= 0 {
		return &rpcpb.PlayerPushClientMsgAnswer{Pushed: false}, nil
	}
	pm.sessionService.PostSessionActorSendRaw(playerActor.State.Player.SessionID, pushAsk.GetMsgId(), pushAsk.GetBody())
	return &rpcpb.PlayerPushClientMsgAnswer{Pushed: true}, nil
}

/*
功能: HandlePlayerApplySettlement 3v3 对局共识结算后单写者发奖、加经验升级、更新战绩统计、推进每日 5 项战斗任务与刷新三榜
*/
func (pm *PlayerManager) HandlePlayerApplySettlement(
	playerActor *playeractor.PlayerActor,
	ask *rpcpb.PlayerApplySettlementAsk,
) (*rpcpb.PlayerApplySettlementAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerApplySettlementAnswer{Ok: false}, nil
	}
	doc := playerActor.State.Player.Doc
	model.EnsureFlagMaps(doc)

	// 幂等去重：防止同一战局重复结算
	inserted, err := pm.InsertAssetLedger(doc.PlayerID, ask.GetRewardCoin(), doc.Coin, doc.Coin+ask.GetRewardCoin(), 0, 0,
		define.AssetReasonBattleSettle, ask.GetIdempotentKey(), "system", fmt.Sprintf("battle:%d", ask.GetBattleId()))
	if err != nil || !inserted {
		pm.closeIfOffline(playerActor)
		return &rpcpb.PlayerApplySettlementAnswer{Ok: true}, nil
	}

	changes := make([]*clientpb.StatusChange, 0, 8)
	if ask.GetRewardCoin() != 0 {
		doc.Coin += ask.GetRewardCoin()
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin})
	}
	// 发放英雄经验与自动升级
	if hero := doc.Heroes[doc.SelectedHeroID]; hero != nil && ask.GetRewardExp() > 0 {
		hero.Exp += ask.GetRewardExp()
		for hero.Exp >= model.HeroLevelNeedExp(hero.Level) {
			hero.Exp -= model.HeroLevelNeedExp(hero.Level)
			hero.Level++
			hero.Att += 20
			hero.Def += 10
			hero.Hp += 100
		}
		model.SyncSelectedHeroSummary(doc)
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_EXP, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: int64(hero.Exp)})
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_LEVEL, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: int64(hero.Level)})
	}
	// 发放击杀掉落道具
	itemIDs := ask.GetRewardItemIds()
	itemCounts := ask.GetRewardItemCounts()
	for i := 0; i < len(itemIDs) && i < len(itemCounts); i++ {
		if itemCounts[i] > 0 {
			pm.AddBagItem(playerActor, itemIDs[i], itemCounts[i])
			changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_ADD, Id: itemIDs[i], Value: int64(itemCounts[i])})
		}
	}

	// 更新战绩统计
	doc.Stat.FightCount++
	if ask.GetIsVictory() {
		doc.Stat.VictoryCount++
		doc.Stat.Grade++
	} else if doc.Stat.Grade > 0 {
		doc.Stat.Grade--
	}
	if ask.GetIsMvp() {
		doc.Stat.MvpCount++
	}
	doc.Stat.FightScore += ask.GetScore()
	doc.Stat.FightTime = clock.NowMillis()
	doc.Stat.FightRecordCount++

	// 推进每日 5 项战斗任务（修复原版 UserTask.java:25 的 nowNum >= needNum Bug）
	pm.AdvanceTask(playerActor, define.TaskAnyBattle, 1)
	if ask.GetIsVictory() {
		pm.AdvanceTask(playerActor, define.TaskAnyWinBattle, 1)
	}
	if ask.GetRobCartCount() > 0 {
		pm.AdvanceTask(playerActor, define.TaskRobCart, ask.GetRobCartCount())
	}
	if ask.GetProtectCartCount() > 0 {
		pm.AdvanceTask(playerActor, define.TaskProtectCart, ask.GetProtectCartCount())
	}
	if ask.GetKills() > 0 {
		pm.AdvanceTask(playerActor, define.TaskKillHero, ask.GetKills())
	}
	if ask.GetBattleDurationMin() > 0 {
		addActive := ask.GetBattleDurationMin()
		remain := define.MobaMaxTimeActive - doc.Flag.TodayTimeActiveVal
		if addActive > remain {
			addActive = remain
		}
		if addActive > 0 {
			doc.Flag.TodayTimeActiveVal += addActive
			pm.AddActiveValue(playerActor, addActive)
			pm.AdvanceTask(playerActor, define.TaskOnlineTime, addActive)
		}
	}

	doc.ActiveRoomID = 0
	playerActor.State.Player.ActiveRoomNodeID = 0
	playerActor.State.Player.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
	playerActor.State.Player.Dirty = true
	pm.SavePlayerNow(playerActor)
	pm.SyncAllRanksToCenter(playerActor)

	if len(changes) > 0 {
		pm.SendProtoToPlayer(playerActor, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	pm.closeIfOffline(playerActor)
	return &rpcpb.PlayerApplySettlementAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerApplyAuctionAsset 处理拍卖行退币/成交发金币或道具/流拍退道具（在线入账，离线自动存 db_pending_asset）
*/
func (pm *PlayerManager) HandlePlayerApplyAuctionAsset(
	playerActor *playeractor.PlayerActor,
	ask *rpcpb.PlayerApplyAuctionAssetAsk,
) (*rpcpb.PlayerApplyAuctionAssetAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerApplyAuctionAssetAnswer{Ok: false}, nil
	}
	doc := playerActor.State.Player.Doc
	beforeCoin := doc.Coin
	afterCoin := beforeCoin + ask.GetCoinDelta()
	if afterCoin < 0 {
		afterCoin = 0
	}
	inserted, err := pm.InsertAssetLedger(doc.PlayerID, ask.GetCoinDelta(), beforeCoin, afterCoin, ask.GetItemId(), ask.GetItemCountDelta(),
		ask.GetReason(), ask.GetIdempotentKey(), "auction", ask.GetTipMessage())
	if err != nil || !inserted {
		pm.closeIfOffline(playerActor)
		return &rpcpb.PlayerApplyAuctionAssetAnswer{Ok: true}, nil
	}

	changes := make([]*clientpb.StatusChange, 0, 2)
	if ask.GetCoinDelta() != 0 {
		doc.Coin = afterCoin
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin})
	}
	if ask.GetItemId() > 0 && ask.GetItemCountDelta() > 0 {
		pm.AddBagItem(playerActor, ask.GetItemId(), ask.GetItemCountDelta())
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_ADD, Id: ask.GetItemId(), Value: int64(ask.GetItemCountDelta())})
	}
	playerActor.State.Player.Dirty = true
	pm.SavePlayerNow(playerActor)

	if len(changes) > 0 {
		pm.SendProtoToPlayer(playerActor, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	if ask.GetTipMessage() != "" {
		pm.SendProtoToPlayer(playerActor, clientpb.MsgId_TIPS_PUSH, &clientpb.TipsPush{TipsType: 1, Content: ask.GetTipMessage()})
	}
	pm.closeIfOffline(playerActor)
	return &rpcpb.PlayerApplyAuctionAssetAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerRoomEnded 清理玩家 ActiveRoomID 并同步中心服恢复大厅空闲状态
*/
func (pm *PlayerManager) HandlePlayerRoomEnded(
	playerActor *playeractor.PlayerActor,
	ask *rpcpb.PlayerRoomEndedAsk,
) (*rpcpb.PlayerRoomEndedAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerRoomEndedAnswer{Ok: true}, nil
	}
	pModel := playerActor.State.Player
	if ask.GetIsLive() {
		if pModel.LiveRoomID == ask.GetRoomId() {
			pModel.LiveRoomID = 0
			pModel.LiveRoomNodeID = 0
			pModel.LiveHostPlayerID = 0
			pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
		}
	} else {
		if pModel.Doc.ActiveRoomID == ask.GetRoomId() {
			pModel.Doc.ActiveRoomID = 0
			pModel.ActiveRoomNodeID = 0
			pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
			pModel.Dirty = true
			pm.SavePlayerNow(playerActor)
		}
	}
	pm.closeIfOffline(playerActor)
	return &rpcpb.PlayerRoomEndedAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerFansChanged 串行增减玩家粉丝数并向客户端推送粉丝数增量变更
*/
func (pm *PlayerManager) HandlePlayerFansChanged(
	playerActor *playeractor.PlayerActor,
	ask *rpcpb.PlayerFansChangedAsk,
) (*rpcpb.PlayerFansChangedAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerFansChangedAnswer{Ok: true}, nil
	}
	doc := playerActor.State.Player.Doc
	doc.Stat.FansCount += ask.GetDelta()
	if doc.Stat.FansCount < 0 {
		doc.Stat.FansCount = 0
	}
	playerActor.State.Player.Dirty = true
	pm.SavePlayerNow(playerActor)
	pm.SendProtoToPlayer(playerActor, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{{
			Type:   clientpb.StatusType_STATUS_TYPE_FANS_COUNT,
			Action: clientpb.StatusAction_STATUS_ACTION_UPDATE,
			Value:  int64(doc.Stat.FansCount),
		}},
	})
	pm.closeIfOffline(playerActor)
	return &rpcpb.PlayerFansChangedAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerAdminModifyAsset 在 PlayerActor 单写者上下文内执行后台资产调整与增量推送
*/
func (pm *PlayerManager) HandlePlayerAdminModifyAsset(
	playerActor *playeractor.PlayerActor,
	ask *rpcpb.PlayerAdminModifyAssetAsk,
) (*rpcpb.PlayerAdminModifyAssetAnswer, error) {
	if err := pm.ensurePlayerLoaded(playerActor); err != nil {
		return &rpcpb.PlayerAdminModifyAssetAnswer{Ok: false, Message: "玩家档案不存在"}, nil
	}
	doc := playerActor.State.Player.Doc
	beforeCoin := doc.Coin
	afterCoin := beforeCoin + ask.GetCoinDelta()
	if afterCoin < 0 {
		return &rpcpb.PlayerAdminModifyAssetAnswer{Ok: false, Message: fmt.Sprintf("扣减失败：当前金币仅剩 %d", beforeCoin), NewCoin: beforeCoin}, nil
	}
	doc.Coin = afterCoin
	changes := make([]*clientpb.StatusChange, 0, 2)
	if ask.GetCoinDelta() != 0 {
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin})
	}
	if ask.GetItemId() > 0 && ask.GetItemCountDelta() != 0 {
		if ask.GetItemCountDelta() > 0 {
			pm.AddBagItem(playerActor, ask.GetItemId(), ask.GetItemCountDelta())
			changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_ADD, Id: ask.GetItemId(), Value: int64(ask.GetItemCountDelta())})
		} else {
			_ = pm.ConsumeBagItem(playerActor, ask.GetItemId(), -ask.GetItemCountDelta())
			changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_DELETE, Id: ask.GetItemId(), Value: int64(-ask.GetItemCountDelta())})
		}
	}
	if ask.GetUnlockHeroId() > 0 {
		if _, exists := doc.Heroes[ask.GetUnlockHeroId()]; !exists {
			doc.Heroes[ask.GetUnlockHeroId()] = model.NewHeroDocFromConfig(ask.GetUnlockHeroId())
		}
	}
	playerActor.State.Player.Dirty = true
	pm.SavePlayerNow(playerActor)
	_, _ = pm.InsertAssetLedger(doc.PlayerID, ask.GetCoinDelta(), beforeCoin, afterCoin, ask.GetItemId(), ask.GetItemCountDelta(),
		define.AssetReasonGmAdjust, "", ask.GetOperator(), ask.GetReason())
	if len(changes) > 0 {
		pm.SendProtoToPlayer(playerActor, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	pm.closeIfOffline(playerActor)
	return &rpcpb.PlayerAdminModifyAssetAnswer{Ok: true, Message: "ok", NewCoin: doc.Coin}, nil
}

/*
功能: HandlePlayerGetSummary 读取在线 PlayerActor 内存中的最新金币、英雄战力与活跃房号
*/
func (pm *PlayerManager) HandlePlayerGetSummary(playerActor *playeractor.PlayerActor) (*rpcpb.PlayerGetSummaryAnswer, error) {
	if playerActor.State.Player == nil || playerActor.State.Player.Doc == nil {
		return &rpcpb.PlayerGetSummaryAnswer{Ok: false}, nil
	}
	doc := playerActor.State.Player.Doc
	return &rpcpb.PlayerGetSummaryAnswer{
		Ok:             true,
		PlayerId:       doc.PlayerID,
		LoginName:      doc.LoginName,
		Nickname:       doc.Nickname,
		Coin:           doc.Coin,
		SelectedHeroId: doc.SelectedHeroID,
		HeroPower:      doc.SelectedPower,
		ActiveRoomId:   doc.ActiveRoomID,
		UserStatus:     int32(playerActor.State.Player.UserStatus),
		Online:         playerActor.State.Player.SessionID > 0,
		UpdatedAt:      doc.UpdatedAt,
	}, nil
}

/*
功能: HandlePlayerFlushTick 定时将脏标记 PlayerActor 档案异步刷盘至 MongoDB
*/
func (pm *PlayerManager) HandlePlayerFlushTick(playerActor *playeractor.PlayerActor) (*rpcpb.PlayerFlushTickAnswer, error) {
	if playerActor.State.Player != nil && playerActor.State.Player.Dirty {
		pm.SavePlayerNow(playerActor)
	}
	return &rpcpb.PlayerFlushTickAnswer{Ok: true}, nil
}

/*
功能: HandlePlayerShutdown 停服前强制刷盘玩家档案并安全释放 PlayerActor
*/
func (pm *PlayerManager) HandlePlayerShutdown(playerActor *playeractor.PlayerActor) (*rpcpb.PlayerShutdownAnswer, error) {
	pm.SavePlayerNow(playerActor)
	playerActor.Close()
	return &rpcpb.PlayerShutdownAnswer{Ok: true}, nil
}

// ==================== 共享单写者业务辅助方法 ====================

func (pm *PlayerManager) SendProtoToPlayer(playerActor *playeractor.PlayerActor, msgID clientpb.MsgId, protoMessage proto.Message) {
	if playerActor == nil || playerActor.State.Player == nil || playerActor.State.Player.SessionID <= 0 || protoMessage == nil {
		return
	}
	pm.sessionService.PostSessionActorSendProto(playerActor.State.Player.SessionID, msgID, protoMessage)
}

/*
功能: SavePlayerNow 立即将当前 PlayerActor 内存档案全量同步持久化至 MongoDB 并清除脏标记
*/
func (pm *PlayerManager) SavePlayerNow(playerActor *playeractor.PlayerActor) {
	if playerActor == nil || playerActor.State.Player == nil || playerActor.State.Player.Doc == nil || mongo.Db.DbPlayer == nil {
		return
	}
	pModel := playerActor.State.Player
	pModel.Doc.UpdatedAt = clock.NowMillis()
	if err := mongo.Db.DbPlayer.Replace(pModel.Doc.PlayerID, pModel.Doc); err != nil {
		slog.Warn("save db_player failed", "playerId", pModel.Doc.PlayerID, "err", err)
		return
	}
	pModel.Dirty = false
}

/*
功能: AddBagItem 向玩家背包增加指定配置 ID 的道具数量并记录状态变更
*/
func (pm *PlayerManager) AddBagItem(playerActor *playeractor.PlayerActor, itemID int32, count int32) {
	if count <= 0 || itemID <= 0 {
		return
	}
	doc := playerActor.State.Player.Doc
	if doc.Bag == nil {
		doc.Bag = make(map[int32]*dbmoba.BagItemDoc)
	}
	if itemID == 23 {
		// 原版约定道具 ID 23 代表金币礼包（如 SignInDay4="23:100"）
		doc.Coin += int64(count)
		playerActor.State.Player.Dirty = true
		return
	}
	existing := doc.Bag[itemID]
	if existing == nil {
		itemType := int32(0)
		if cfg := config.Tables().TbItemDefine.Get(itemID); cfg != nil {
			itemType = cfg.ItemType
		}
		doc.Bag[itemID] = &dbmoba.BagItemDoc{ItemID: itemID, Count: count, Type: itemType}
	} else {
		existing.Count += count
	}
	playerActor.State.Player.Dirty = true
}

/*
功能: ConsumeBagItem 校验并扣减玩家背包内指定数量道具（不足则返回 false）
*/
func (pm *PlayerManager) ConsumeBagItem(playerActor *playeractor.PlayerActor, itemID int32, count int32) bool {
	if count <= 0 || itemID <= 0 {
		return false
	}
	doc := playerActor.State.Player.Doc
	existing := doc.Bag[itemID]
	if existing == nil || existing.Count < count {
		return false
	}
	existing.Count -= count
	if existing.Count == 0 {
		delete(doc.Bag, itemID)
	}
	playerActor.State.Player.Dirty = true
	return true
}

/*
功能: AddActiveValue 增加玩家今日与本周活跃值、驱动周活跃榜刷新并推送活跃度增量变更
*/
func (pm *PlayerManager) AddActiveValue(playerActor *playeractor.PlayerActor, delta int32) {
	if delta <= 0 {
		return
	}
	doc := playerActor.State.Player.Doc
	doc.Flag.TodayActiveValue += delta
	doc.Flag.WeekActiveValue += delta
	playerActor.State.Player.Dirty = true
	pm.SyncRankEntry(playerActor, clientpb.RankType_RANK_TYPE_ACTIVE, int64(doc.Flag.WeekActiveValue))
}

/*
功能: AdvanceTask 推进玩家指定类型的每日活跃任务进度并按 needNum 门槛判定完成与发奖
*/
func (pm *PlayerManager) AdvanceTask(playerActor *playeractor.PlayerActor, taskID int32, delta int32) {
	if delta <= 0 {
		return
	}
	doc := playerActor.State.Player.Doc
	model.EnsureFlagMaps(doc)
	tDoc := doc.Flag.DailyTaskMap[taskID]
	if tDoc == nil || tDoc.IsFinish {
		return
	}
	tDoc.NowNum += delta
	// 修复原版 UserTask.java:25 的 nowNum >= num 误写，严格按 NeedNum 判定完成
	if tDoc.NowNum >= tDoc.NeedNum {
		tDoc.NowNum = tDoc.NeedNum
		tDoc.IsFinish = true
		rewardActive := int32(10)
		if taskID >= 3 && taskID <= 4 {
			rewardActive = 20
		} else if taskID >= 5 {
			rewardActive = 30
		}
		pm.AddActiveValue(playerActor, rewardActive)
	}
	playerActor.State.Player.Dirty = true
}

/*
功能: CheckDailyAndWeeklyReset 按服务端逻辑时钟检查并执行每日零点/每周一运营标记与活跃任务重置
*/
func (pm *PlayerManager) CheckDailyAndWeeklyReset(playerActor *playeractor.PlayerActor) {
	doc := playerActor.State.Player.Doc
	model.EnsureFlagMaps(doc)
	nowMs := clock.NowMillis()
	nowTime := time.UnixMilli(nowMs)
	todayEnd := time.Date(nowTime.Year(), nowTime.Month(), nowTime.Day()+1, 0, 0, 0, 0, nowTime.Location()).UnixMilli()
	weekday := int(nowTime.Weekday())
	if weekday == 0 {
		weekday = 7
	}
	daysToNextMon := 8 - weekday
	weekEnd := time.Date(nowTime.Year(), nowTime.Month(), nowTime.Day()+daysToNextMon, 0, 0, 0, 0, nowTime.Location()).UnixMilli()

	if doc.Flag.TodayResetTimeMs == 0 {
		doc.Flag.TodayResetTimeMs = todayEnd
		doc.Flag.WeekResetTimeMs = weekEnd
		playerActor.State.Player.Dirty = true
		return
	}
	if nowMs >= doc.Flag.TodayResetTimeMs {
		doc.Flag.RewardFreeCoinList = nil
		doc.Flag.DrawIndexList = nil
		doc.Flag.TodayActiveValue = 0
		doc.Flag.TodayTimeActiveVal = 0
		resetWeek := nowMs >= doc.Flag.WeekResetTimeMs
		if resetWeek {
			doc.Flag.WeekActiveValue = 0
			doc.Flag.WeekResetTimeMs = weekEnd
			for day := int32(1); day <= 8; day++ {
				doc.Flag.SignInDayMap[day] = 0
			}
		}
		for tid := int32(1); tid <= define.MobaTaskCount; tid++ {
			tDoc := doc.Flag.DailyTaskMap[tid]
			if tDoc == nil {
				continue
			}
			tDoc.NowNum = 0
			tDoc.IsFinish = false
			if resetWeek || tid < 6 {
				tDoc.IsReward = false
			}
		}
		doc.Flag.TodayResetTimeMs = todayEnd
		playerActor.State.Player.Dirty = true
	}
}

/*
功能: GrantRewardSpec 按 Luban 奖励配置（金币/经验/道具列表）统一向玩家发放奖励并增量同步客户端
*/
func (pm *PlayerManager) GrantRewardSpec(playerActor *playeractor.PlayerActor, spec string, multiplier int32) []*clientpb.StatusChange {
	if multiplier <= 0 {
		multiplier = 1
	}
	parts := strings.Split(strings.TrimSpace(spec), ":")
	if len(parts) < 2 {
		return nil
	}
	itemID, err1 := strconv.Atoi(parts[0])
	cnt, err2 := strconv.Atoi(parts[1])
	if err1 != nil || err2 != nil || cnt <= 0 {
		return nil
	}
	total := int32(cnt) * multiplier
	pm.AddBagItem(playerActor, int32(itemID), total)
	if itemID == 23 {
		return []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: playerActor.State.Player.Doc.Coin}}
	}
	return []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_ADD, Id: int32(itemID), Value: int64(total)}}
}

/*
功能: SyncAllRanksToCenter 同步推送玩家周活跃、英雄战力与排位战绩三项指标至 Center.RankActor
*/
func (pm *PlayerManager) SyncAllRanksToCenter(playerActor *playeractor.PlayerActor) {
	doc := playerActor.State.Player.Doc
	pm.SyncRankEntry(playerActor, clientpb.RankType_RANK_TYPE_ACTIVE, int64(doc.Flag.WeekActiveValue))
	pm.SyncRankEntry(playerActor, clientpb.RankType_RANK_TYPE_POWER, int64(doc.SelectedPower))
	combatScore := int64(doc.Stat.Grade)*100000 + int64(doc.Stat.VictoryCount)*100 + int64(doc.Stat.MvpCount)
	pm.SyncRankEntry(playerActor, clientpb.RankType_RANK_TYPE_COMBAT, combatScore)
}

/*
功能: SyncRankEntry 向 Center.RankActor 异步上报指定榜单类型的最新排序分与展示档案
*/
func (pm *PlayerManager) SyncRankEntry(playerActor *playeractor.PlayerActor, rankType clientpb.RankType, sortScore int64) {
	doc := playerActor.State.Player.Doc
	onlineStatus := int32(0)
	if playerActor.State.Player.SessionID > 0 {
		onlineStatus = 1
		if playerActor.State.Player.UserStatus == clientpb.UserStatus_USER_STATUS_GAME {
			onlineStatus = 2
		}
	}
	entryBytes, err := proto.Marshal(model.BuildRankEntry(doc, onlineStatus))
	if err != nil {
		return
	}
	rpc.PostCenter(rpcpb.CenterRpcServiceClient.RankUpdate, &rpcpb.CenterRankUpdateAsk{
		RankType:     int32(rankType),
		PlayerId:     doc.PlayerID,
		SortScore:    sortScore,
		RankEntryRaw: entryBytes,
	})
}

/*
功能: InsertAssetLedger 向 MongoDB 写入带幂等键的金币与道具资产变动审计流水
*/
func (pm *PlayerManager) InsertAssetLedger(
	playerID int64,
	coinDelta, beforeCoin, afterCoin int64,
	itemID, itemCountDelta int32,
	reason, idempotentKey, operator, remark string,
) (bool, error) {
	if mongo.Db.DbAssetLedger == nil {
		return true, nil
	}
	logID, err := pm.idService.NextAssetLogID()
	if err != nil {
		logID = clock.NowMillis()
	}
	if idempotentKey == "" {
		idempotentKey = fmt.Sprintf("asset:%d:%d:%d", playerID, logID, rand.Intn(10000))
	}
	return mongo.Db.DbAssetLedger.Insert(&db.DbAssetLedger{
		LogID:          logID,
		PlayerID:       playerID,
		CoinDelta:      coinDelta,
		BeforeCoin:     beforeCoin,
		AfterCoin:      afterCoin,
		ItemID:         itemID,
		ItemCountDelta: itemCountDelta,
		Reason:         reason,
		IdempotentKey:  idempotentKey,
		Operator:       operator,
		Remark:         remark,
		CreatedAt:      clock.NowMillis(),
	})
}

func (pm *PlayerManager) claimPendingAssets(playerActor *playeractor.PlayerActor) {
	if mongo.Db.DbPendingAsset == nil {
		return
	}
	doc := playerActor.State.Player.Doc
	schema := mongo.Schema[db.DbPendingAsset]()
	list, err := mongo.Db.DbPendingAsset.FindMany(
		mongo.And(mongo.Eq(schema, &schema.PlayerID, doc.PlayerID), mongo.Eq(schema, &schema.Claimed, false)),
		mongo.NoSort[db.DbPendingAsset](), 50,
	)
	if err != nil || len(list) == 0 {
		return
	}
	nowMs := clock.NowMillis()
	for _, p := range list {
		if p == nil {
			continue
		}
		if p.CoinDelta != 0 {
			doc.Coin += p.CoinDelta
		}
		if p.ItemID > 0 && p.ItemCountDelta > 0 {
			pm.AddBagItem(playerActor, p.ItemID, p.ItemCountDelta)
		}
		p.Claimed = true
		p.ClaimedAt = nowMs
		_ = mongo.Db.DbPendingAsset.Replace(p.ID, p)
		playerActor.State.Player.Dirty = true
	}
}

func (pm *PlayerManager) deliverOfflineChats(playerActor *playeractor.PlayerActor) {
	if mongo.Db.DbOfflineChat == nil {
		return
	}
	doc := playerActor.State.Player.Doc
	schema := mongo.Schema[db.DbOfflineChat]()
	list, err := mongo.Db.DbOfflineChat.FindMany(mongo.Eq(schema, &schema.ToPlayerID, doc.PlayerID), mongo.NoSort[db.DbOfflineChat](), 50)
	if err != nil || len(list) == 0 {
		return
	}
	msgs := make([]*clientpb.ChatMessage, 0, len(list))
	for _, row := range list {
		if row == nil {
			continue
		}
		cm := &clientpb.ChatMessage{}
		if proto.Unmarshal(row.ChatMsgRaw, cm) == nil {
			msgs = append(msgs, cm)
		}
		_, _ = mongo.Db.DbOfflineChat.DeleteOne(row.ID)
	}
	if len(msgs) > 0 {
		pm.SendProtoToPlayer(playerActor, clientpb.MsgId_CHAT_MSG_PUSH, &clientpb.ChatMsgPush{PrivateMessages: msgs})
	}
}

func (pm *PlayerManager) ensurePlayerLoaded(playerActor *playeractor.PlayerActor) error {
	if playerActor.State.Player != nil && playerActor.State.Player.Doc != nil {
		return nil
	}
	if mongo.Db.DbPlayer == nil {
		return fmt.Errorf("db_player not initialized")
	}
	playerDoc, err := mongo.Db.DbPlayer.FindOne(playerActor.ID.PlayerID)
	if err != nil || playerDoc == nil {
		return fmt.Errorf("player %d not found", playerActor.ID.PlayerID)
	}
	model.EnsureFlagMaps(playerDoc)
	playerActor.State.Player = &model.PlayerModel{Doc: playerDoc}

	saveIntervalSec := int(config.Global().PlayerSaveIntervalSec)
	if saveIntervalSec <= 0 {
		saveIntervalSec = 60
	}
	pm.startPlayerFlushTicker(playerActor, time.Duration(saveIntervalSec)*time.Second)
	playerActor.OnClose(func() {
		if playerActor.State.Player != nil && playerActor.State.Player.Dirty {
			pm.SavePlayerNow(playerActor)
		}
	})
	return nil
}

func (pm *PlayerManager) reloadPlayerFromDB(playerActor *playeractor.PlayerActor) error {
	if mongo.Db.DbPlayer == nil {
		return nil
	}
	freshDoc, err := mongo.Db.DbPlayer.FindOne(playerActor.ID.PlayerID)
	if err != nil || freshDoc == nil {
		return fmt.Errorf("player %d not found", playerActor.ID.PlayerID)
	}
	model.EnsureFlagMaps(freshDoc)
	playerActor.State.Player.Doc = freshDoc
	playerActor.State.Player.Dirty = false
	return nil
}

func (pm *PlayerManager) closeIfOffline(playerActor *playeractor.PlayerActor) {
	if playerActor != nil && playerActor.State.Player != nil && playerActor.State.Player.SessionID <= 0 {
		playerActor.Close()
	}
}

func (pm *PlayerManager) startPlayerFlushTicker(playerActor *playeractor.PlayerActor, interval time.Duration) {
	stopCh := make(chan struct{})
	playerID := playerActor.ID.PlayerID
	playerActor.OnClose(func() { close(stopCh) })
	go func() {
		ticker := time.NewTicker(interval)
		defer ticker.Stop()
		for {
			select {
			case <-stopCh:
				return
			case <-ticker.C:
				if !commonactor.HasDefaultActorManager() {
					return
				}
				_ = commonactor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerFlushTickAsk{})
			}
		}
	}()
}
