package manager

import (
	"fmt"
	"math/rand"
	"strconv"
	"strings"
	"google.golang.org/protobuf/proto"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
活跃运营、全服三榜与历史战绩业务管理器（运行于 PlayerActor 内，协同 Luban 配置表、MongoDB 与 Center.RankActor）
*/
type ActivityManager struct {
	playerService *player.PlayerService `inject:""` //提供玩家奖励发放、任务推进、刷盘与客户端发包能力
}

/*
功能: HandleFreeCoin 按每日免费金币时间槽校验并领取免费金币奖励
*/
func (m *ActivityManager) HandleFreeCoin(a *playeractor.PlayerActor, req *clientpb.FreeCoinReq) {
	doc := a.State.Player.Doc
	slot := req.GetSlotIndex()
	for _, claimed := range doc.Flag.RewardFreeCoinList {
		if claimed == slot {
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FREE_COIN_RESP, &clientpb.FreeCoinResp{Code: clientpb.ErrorCode_ACTIVITY_ALREADY_CLAIMED})
			return
		}
	}
	gc := config.Global()
	var reward int64
	switch slot {
	case 1:
		reward = int64(gc.FreeCoin1)
	case 2:
		reward = int64(gc.FreeCoin2)
	case 3:
		reward = int64(gc.FreeCoin3)
	default:
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FREE_COIN_RESP, &clientpb.FreeCoinResp{Code: clientpb.ErrorCode_ERROR_CODE_INVALID_PARAM})
		return
	}
	beforeCoin := doc.Coin
	doc.Coin += reward
	doc.Flag.RewardFreeCoinList = append(doc.Flag.RewardFreeCoinList, slot)
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	_, _ = m.playerService.InsertAssetLedger(doc.PlayerID, reward, beforeCoin, doc.Coin, 0, 0, define.AssetReasonFreeCoin, "", "player", fmt.Sprintf("slot:%d", slot))
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin}},
	})
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FREE_COIN_RESP, &clientpb.FreeCoinResp{
		Code:               clientpb.ErrorCode_ERROR_CODE_OK,
		SlotIndex:          slot,
		RewardCoin:         reward,
		RewardFreeCoinList: append([]int32(nil), doc.Flag.RewardFreeCoinList...),
	})
}

/*
功能: HandleSignIn 校验当日签到状态并发放对应天数签到金币/道具奖励
*/
func (m *ActivityManager) HandleSignIn(a *playeractor.PlayerActor, req *clientpb.SignInReq) {
	doc := a.State.Player.Doc
	day := req.GetDay()
	if day < 1 || day > 8 || doc.Flag.SignInDayMap[day] > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SIGN_IN_RESP, &clientpb.SignInResp{Code: clientpb.ErrorCode_SIGN_IN_INVALID_DAY})
		return
	}
	gc := config.Global()
	specs := []string{"", gc.SignInDay1, gc.SignInDay2, gc.SignInDay3, gc.SignInDay4, gc.SignInDay5, gc.SignInDay6, gc.SignInDay7, gc.SignInDay8}
	mul := int32(1)
	if req.GetIsDouble() {
		mul = 2
	}
	changes := m.playerService.GrantRewardSpec(a, specs[day], mul)
	doc.Flag.SignInDayMap[day] = 1
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)

	days := make([]int32, 0, 8)
	for d := int32(1); d <= 8; d++ {
		if doc.Flag.SignInDayMap[d] > 0 {
			days = append(days, d)
		}
	}
	if len(changes) > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SIGN_IN_RESP, &clientpb.SignInResp{
		Code:       clientpb.ErrorCode_ERROR_CODE_OK,
		SignInDays: days,
		IsDouble:   req.GetIsDouble(),
	})
}

/*
功能: HandleDraw 校验每日幸运转盘次数并随机抽取发放金币或道具奖励
*/
func (m *ActivityManager) HandleDraw(a *playeractor.PlayerActor, req *clientpb.DrawReq) {
	doc := a.State.Player.Doc
	pool := strings.Split(config.Global().DrawList, "|")
	if len(pool) == 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DRAW_RESP, &clientpb.DrawResp{Code: clientpb.ErrorCode_ERROR_CODE_CONFIG_NOT_FOUND})
		return
	}
	used := make(map[int32]bool, len(doc.Flag.DrawIndexList))
	for _, idx := range doc.Flag.DrawIndexList {
		used[idx] = true
	}
	avail := make([]int32, 0, len(pool))
	for i := range pool {
		if !used[int32(i)] {
			avail = append(avail, int32(i))
		}
	}
	if len(avail) == 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DRAW_RESP, &clientpb.DrawResp{Code: clientpb.ErrorCode_DRAW_LIMIT_REACHED})
		return
	}
	hit := avail[rand.Intn(len(avail))]
	mul := int32(1)
	if req.GetIsDouble() {
		mul = 2
	}
	changes := m.playerService.GrantRewardSpec(a, pool[hit], mul)
	doc.Flag.DrawIndexList = append(doc.Flag.DrawIndexList, hit)
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	if len(changes) > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DRAW_RESP, &clientpb.DrawResp{
		Code:          clientpb.ErrorCode_ERROR_CODE_OK,
		HitIndex:      hit,
		DrawIndexList: append([]int32(nil), doc.Flag.DrawIndexList...),
		IsDouble:      req.GetIsDouble(),
	})
}

/*
功能: HandleDailyTaskBox 校验每日/每周活跃度门槛并领取对应宝箱奖励
*/
func (m *ActivityManager) HandleDailyTaskBox(a *playeractor.PlayerActor, req *clientpb.DailyTaskBoxReq) {
	doc := a.State.Player.Doc
	boxID := req.GetBoxId()
	if boxID < 1 || boxID > define.MobaBoxCount {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{Code: clientpb.ErrorCode_ERROR_CODE_INVALID_PARAM})
		return
	}
	tDoc := doc.Flag.DailyTaskMap[boxID]
	if tDoc != nil && tDoc.IsReward {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{Code: clientpb.ErrorCode_ACTIVITY_ALREADY_CLAIMED})
		return
	}
	var specList []string
	var idx int
	var curActive int32
	if boxID <= 5 {
		specList = strings.Split(config.Global().DailyTaskBoxList, "|")
		idx = int(boxID - 1)
		curActive = doc.Flag.TodayActiveValue
	} else {
		specList = strings.Split(config.Global().DailyTaskWeekBoxList, "|")
		idx = int(boxID - 6)
		curActive = doc.Flag.WeekActiveValue
	}
	if idx < 0 || idx >= len(specList) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{Code: clientpb.ErrorCode_ERROR_CODE_CONFIG_NOT_FOUND})
		return
	}
	parts := strings.Split(specList[idx], ":")
	if len(parts) < 3 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{Code: clientpb.ErrorCode_ERROR_CODE_CONFIG_NOT_FOUND})
		return
	}
	needActive, _ := strconv.Atoi(parts[2])
	if curActive < int32(needActive) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{Code: clientpb.ErrorCode_ACTIVITY_NOT_REACHED})
		return
	}
	changes := m.playerService.GrantRewardSpec(a, parts[0]+":"+parts[1], 1)
	if tDoc != nil {
		tDoc.IsReward = true
	}
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	if len(changes) > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	}
	boxList := make([]*clientpb.BoxRewardInfo, 0, define.MobaBoxCount)
	for idVal := int32(1); idVal <= define.MobaBoxCount; idVal++ {
		d := doc.Flag.DailyTaskMap[idVal]
		boxList = append(boxList, &clientpb.BoxRewardInfo{BoxId: idVal, IsReward: d != nil && d.IsReward})
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_DAILY_TASK_BOX_RESP, &clientpb.DailyTaskBoxResp{
		Code:               clientpb.ErrorCode_ERROR_CODE_OK,
		DailyBoxRewardList: boxList,
	})
}

/*
功能: HandleShareGame 记录每日分享任务进度并刷新活跃值
*/
func (m *ActivityManager) HandleShareGame(a *playeractor.PlayerActor, _ *clientpb.ShareGameReq) {
	doc := a.State.Player.Doc
	m.playerService.AdvanceTask(a, define.TaskShareGame, 1)
	m.playerService.SavePlayerNow(a)
	taskList := make([]int32, define.MobaTaskCount)
	for idVal := int32(1); idVal <= define.MobaTaskCount; idVal++ {
		if d := doc.Flag.DailyTaskMap[idVal]; d != nil {
			taskList[idVal-1] = d.NowNum
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHARE_GAME_RESP, &clientpb.ShareGameResp{
		Code:             clientpb.ErrorCode_ERROR_CODE_OK,
		DailyTaskList:    taskList,
		TodayActiveValue: doc.Flag.TodayActiveValue,
	})
}

/*
功能: HandleRankList 向 Center.RankActor 查询周活跃/战力/战绩三榜排行
*/
func (m *ActivityManager) HandleRankList(a *playeractor.PlayerActor, req *clientpb.RankListReq) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.RankQuery, &rpcpb.CenterRankQueryAsk{
		RankType: int32(req.GetRankType()),
		PlayerId: a.State.Player.Doc.PlayerID,
		Limit:    50,
	})
	if err != nil || ans == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RANK_LIST_RESP, &clientpb.RankListResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	ranks := make([]*clientpb.RankUserEntry, 0, len(ans.GetRankEntriesRaw()))
	for _, raw := range ans.GetRankEntriesRaw() {
		e := &clientpb.RankUserEntry{}
		if proto.Unmarshal(raw, e) == nil {
			ranks = append(ranks, e)
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RANK_LIST_RESP, &clientpb.RankListResp{
		Code:      clientpb.ErrorCode_ERROR_CODE_OK,
		RankType:  req.GetRankType(),
		Ranks:     ranks,
		MyRanking: ans.GetMyRanking(),
	})
}

/*
功能: HandleHistoryList 从 MongoDB 查询玩家近期 3v3 历史战绩摘要列表
*/
func (m *ActivityManager) HandleHistoryList(a *playeractor.PlayerActor, _ *clientpb.HistoryListReq) {
	doc := a.State.Player.Doc
	records := make([]*clientpb.HistoryRecordSummary, 0, 20)
	if mongo.Db.DbHistoryRecord != nil {
		schema := mongo.Schema[db.DbHistoryRecord]()
		limit := int64(config.Global().HistoryLimit)
		if limit <= 0 {
			limit = 30
		}
		list, err := mongo.Db.DbHistoryRecord.FindMany(
			mongo.Contains(schema, &schema.PlayerIDs, doc.PlayerID),
			mongo.SortBy(mongo.Desc(schema, &schema.CreatedAt)),
			limit,
		)
		if err == nil {
			for _, rec := range list {
				if rec == nil {
					continue
				}
				for _, s := range rec.Summaries {
					if s.PlayerID == doc.PlayerID {
						records = append(records, &clientpb.HistoryRecordSummary{
							BattleId:  rec.BattleID,
							PlayerId:  s.PlayerID,
							HeroId:    s.HeroID,
							TimeText:  rec.TimeText,
							Level:     s.Level,
							Att:       s.Att,
							Def:       s.Def,
							Kills:     s.Kills,
							Deaths:    s.Deaths,
							Assists:   s.Assists,
							IsMvp:     s.IsMvp,
							Score:     s.Score,
							IsVictory: s.IsVictory,
						})
						break
					}
				}
			}
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HISTORY_LIST_RESP, &clientpb.HistoryListResp{
		Code:    clientpb.ErrorCode_ERROR_CODE_OK,
		Records: records,
	})
}

/*
功能: HandleHistoryDetail 按战局 ID 从 MongoDB 查询历史战绩完整详情 JSON
*/
func (m *ActivityManager) HandleHistoryDetail(a *playeractor.PlayerActor, req *clientpb.HistoryDetailReq) {
	if mongo.Db.DbHistoryRecord == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HISTORY_DETAIL_RESP, &clientpb.HistoryDetailResp{Code: clientpb.ErrorCode_HISTORY_NOT_FOUND})
		return
	}
	rec, err := mongo.Db.DbHistoryRecord.FindOne(req.GetBattleId())
	if err != nil || rec == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HISTORY_DETAIL_RESP, &clientpb.HistoryDetailResp{Code: clientpb.ErrorCode_HISTORY_NOT_FOUND})
		return
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HISTORY_DETAIL_RESP, &clientpb.HistoryDetailResp{
		Code:       clientpb.ErrorCode_ERROR_CODE_OK,
		BattleId:   rec.BattleID,
		DetailData: rec.DetailData,
	})
}
