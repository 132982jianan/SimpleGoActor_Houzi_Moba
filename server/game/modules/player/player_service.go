package player

import (
	"google.golang.org/protobuf/proto"

	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	playeractor "simplegoactor/server/game/modules/player/actor"
	"simplegoactor/server/game/modules/player/manager"
)

/*
MOBA 玩家领域对外唯一服务入口
*/
type PlayerService struct {
	playerManager *manager.PlayerManager `inject:""`
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (ps *PlayerService) Name() string { return "PlayerService" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (ps *PlayerService) Order() int   { return di.OrderPlayer }
/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (ps *PlayerService) Init() error  { return nil }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (ps *PlayerService) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (ps *PlayerService) Stop() error {
	return actor.FinalizeProto[playeractor.PlayerActorID](&rpcpb.PlayerShutdownAsk{})
}

/*
功能: CallPlayerActorOnline 向本地 PlayerActor 同步投递请求：加载玩家 MongoDB 档案、领取离线补偿资产并下发登录快照
*/
func (ps *PlayerService) CallPlayerActorOnline(
	playerID int64,
	sessionID int64,
	accountKey string,
	loginName string,
	clientIP string,
) (*rpcpb.PlayerOnlineAnswer, error) {
	return actor.CallProto[*rpcpb.PlayerOnlineAnswer](
		playeractor.PlayerActorID{PlayerID: playerID},
		&rpcpb.PlayerOnlineAsk{
			SessionId:  sessionID,
			AccountKey: accountKey,
			LoginName:  loginName,
			ClientIp:   clientIP,
		},
	)
}

/*
功能: PostPlayerActorOffline 异步通知 PlayerActor 执行断线清理与刷盘
*/
func (ps *PlayerService) PostPlayerActorOffline(playerID int64, sessionID int64) error {
	return actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerOfflineAsk{SessionId: sessionID})
}

/*
功能: PostPlayerActorClientRequest 异步将客户端协议包投递至 PlayerActor 邮箱串行执行
*/
func (ps *PlayerService) PostPlayerActorClientRequest(playerID int64, sessionID int64, msgID int32, seq int32, body []byte) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerClientRequestAsk{
		SessionId: sessionID,
		MsgId:     msgID,
		Seq:       seq,
		Body:      body,
	})
}

/*
功能: PostPlayerActorPushRaw 异步将原始推送字节投递至 PlayerActor 转发客户端
*/
func (ps *PlayerService) PostPlayerActorPushRaw(playerID int64, msgID int32, body []byte) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerPushClientMsgAsk{
		MsgId: msgID,
		Body:  body,
	})
}

/*
功能: BroadcastPlayerActorPushRaw 向本 Game 节点全部在线 PlayerActor 广播原始加密 Protobuf 推送消息
*/
func (ps *PlayerService) BroadcastPlayerActorPushRaw(msgID int32, body []byte) int32 {
	_ = actor.BroadcastProto[playeractor.PlayerActorID](&rpcpb.PlayerPushClientMsgAsk{
		MsgId: msgID,
		Body:  body,
	})
	return int32(actor.ActiveCount[playeractor.PlayerActorID]())
}

/*
功能: PostPlayerActorApplySettlement 异步将战后结算入账任务投递至 PlayerActor 邮箱
*/
func (ps *PlayerService) PostPlayerActorApplySettlement(playerID int64, ask *rpcpb.PlayerApplySettlementAsk) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, ask)
}

/*
功能: PostPlayerActorApplyAuctionAsset 异步将拍卖行退款/成交资产入账投递至 PlayerActor 邮箱
*/
func (ps *PlayerService) PostPlayerActorApplyAuctionAsset(playerID int64, ask *rpcpb.PlayerApplyAuctionAssetAsk) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, ask)
}

/*
功能: PostPlayerActorRoomEnded 异步通知 PlayerActor 房间结束并清空 ActiveRoomID
*/
func (ps *PlayerService) PostPlayerActorRoomEnded(playerID int64, ask *rpcpb.PlayerRoomEndedAsk) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, ask)
}

/*
功能: PostPlayerActorFansChanged 异步通知 PlayerActor 更新粉丝数
*/
func (ps *PlayerService) PostPlayerActorFansChanged(playerID int64, delta int32) {
	_ = actor.PostProto(playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerFansChangedAsk{Delta: delta})
}

/*
功能: CallPlayerActorAdminModifyAsset 向本地 PlayerActor 同步投递请求：在 PlayerActor 单写者上下文内执行后台资产调整与增量推送
*/
func (ps *PlayerService) CallPlayerActorAdminModifyAsset(playerID int64, ask *rpcpb.PlayerAdminModifyAssetAsk) (*rpcpb.PlayerAdminModifyAssetAnswer, error) {
	return actor.CallProto[*rpcpb.PlayerAdminModifyAssetAnswer](playeractor.PlayerActorID{PlayerID: playerID}, ask)
}

/*
功能: CallPlayerActorGetSummary 向本地 PlayerActor 同步投递请求：读取在线 PlayerActor 内存中的最新金币、英雄战力与活跃房号
*/
func (ps *PlayerService) CallPlayerActorGetSummary(playerID int64) (*rpcpb.PlayerGetSummaryAnswer, error) {
	return actor.CallProto[*rpcpb.PlayerGetSummaryAnswer](playeractor.PlayerActorID{PlayerID: playerID}, &rpcpb.PlayerGetSummaryAsk{})
}

// 供同节点 MOBA 业务 Manager 复用的核心单写者方法
func (ps *PlayerService) SendProtoToPlayer(a *playeractor.PlayerActor, msgID clientpb.MsgId, m proto.Message) {
	ps.playerManager.SendProtoToPlayer(a, msgID, m)
}
/*
功能: SavePlayerNow 立即将当前 PlayerActor 内存档案全量同步持久化至 MongoDB 并清除脏标记
*/
func (ps *PlayerService) SavePlayerNow(a *playeractor.PlayerActor) { ps.playerManager.SavePlayerNow(a) }
/*
功能: AddBagItem 向玩家背包增加指定配置 ID 的道具数量并记录状态变更
*/
func (ps *PlayerService) AddBagItem(a *playeractor.PlayerActor, itemID, count int32) {
	ps.playerManager.AddBagItem(a, itemID, count)
}
/*
功能: ConsumeBagItem 校验并扣减玩家背包内指定数量道具（不足则返回 false）
*/
func (ps *PlayerService) ConsumeBagItem(a *playeractor.PlayerActor, itemID, count int32) bool {
	return ps.playerManager.ConsumeBagItem(a, itemID, count)
}
/*
功能: AddActiveValue 增加玩家今日与本周活跃值、驱动周活跃榜刷新并推送活跃度增量变更
*/
func (ps *PlayerService) AddActiveValue(a *playeractor.PlayerActor, delta int32) {
	ps.playerManager.AddActiveValue(a, delta)
}
/*
功能: AdvanceTask 推进玩家指定类型的每日活跃任务进度并按 needNum 门槛判定完成与发奖
*/
func (ps *PlayerService) AdvanceTask(a *playeractor.PlayerActor, taskID, delta int32) {
	ps.playerManager.AdvanceTask(a, taskID, delta)
}
/*
功能: GrantRewardSpec 按 Luban 奖励配置（金币/经验/道具列表）统一向玩家发放奖励并增量同步客户端
*/
func (ps *PlayerService) GrantRewardSpec(a *playeractor.PlayerActor, spec string, mul int32) []*clientpb.StatusChange {
	return ps.playerManager.GrantRewardSpec(a, spec, mul)
}
/*
功能: SyncAllRanksToCenter 同步推送玩家周活跃、英雄战力与排位战绩三项指标至 Center.RankActor
*/
func (ps *PlayerService) SyncAllRanksToCenter(a *playeractor.PlayerActor) {
	ps.playerManager.SyncAllRanksToCenter(a)
}
/*
功能: InsertAssetLedger 向 MongoDB 写入带幂等键的金币与道具资产变动审计流水
*/
func (ps *PlayerService) InsertAssetLedger(playerID, coinDelta, beforeCoin, afterCoin int64, itemID, itemCountDelta int32, reason, key, op, remark string) (bool, error) {
	return ps.playerManager.InsertAssetLedger(playerID, coinDelta, beforeCoin, afterCoin, itemID, itemCountDelta, reason, key, op, remark)
}

// ActorHandler 回调入口
func (ps *PlayerService) HandlePlayerOnline(a *playeractor.PlayerActor, ask *rpcpb.PlayerOnlineAsk) (*rpcpb.PlayerOnlineAnswer, error) {
	return ps.playerManager.HandlePlayerOnline(a, ask)
}
/*
功能: HandlePlayerOffline 处理玩家断线：取消匹配、同步房间离线并立即刷盘 MongoDB
*/
func (ps *PlayerService) HandlePlayerOffline(a *playeractor.PlayerActor, ask *rpcpb.PlayerOfflineAsk) (*rpcpb.PlayerOfflineAnswer, error) {
	return ps.playerManager.HandlePlayerOffline(a, ask)
}
/*
功能: HandlePlayerClientRequest 将已登录客户端请求分发至对应 MOBA 独立 Handler 执行
*/
func (ps *PlayerService) HandlePlayerClientRequest(a *playeractor.PlayerActor, ask *rpcpb.PlayerClientRequestAsk) (*rpcpb.PlayerClientRequestAnswer, error) {
	return ps.playerManager.HandlePlayerClientRequest(a, ask)
}
/*
功能: HandlePlayerPushClientMsg 将跨节点推送消息封装下发给当前绑定 SessionActor
*/
func (ps *PlayerService) HandlePlayerPushClientMsg(a *playeractor.PlayerActor, ask *rpcpb.PlayerPushClientMsgAsk) (*rpcpb.PlayerPushClientMsgAnswer, error) {
	return ps.playerManager.HandlePlayerPushClientMsg(a, ask)
}
/*
功能: HandlePlayerApplySettlement 在 PlayerActor 内执行战后金币/经验/道具入账与段位任务推进
*/
func (ps *PlayerService) HandlePlayerApplySettlement(a *playeractor.PlayerActor, ask *rpcpb.PlayerApplySettlementAsk) (*rpcpb.PlayerApplySettlementAnswer, error) {
	return ps.playerManager.HandlePlayerApplySettlement(a, ask)
}
/*
功能: HandlePlayerApplyAuctionAsset 在 PlayerActor 内原子入账拍卖行退款/成交道具/卖家金币
*/
func (ps *PlayerService) HandlePlayerApplyAuctionAsset(a *playeractor.PlayerActor, ask *rpcpb.PlayerApplyAuctionAssetAsk) (*rpcpb.PlayerApplyAuctionAssetAnswer, error) {
	return ps.playerManager.HandlePlayerApplyAuctionAsset(a, ask)
}
/*
功能: HandlePlayerRoomEnded 清理玩家 ActiveRoomID 并同步中心服恢复大厅空闲状态
*/
func (ps *PlayerService) HandlePlayerRoomEnded(a *playeractor.PlayerActor, ask *rpcpb.PlayerRoomEndedAsk) (*rpcpb.PlayerRoomEndedAnswer, error) {
	return ps.playerManager.HandlePlayerRoomEnded(a, ask)
}
/*
功能: HandlePlayerFansChanged 串行增减玩家粉丝数并向客户端推送粉丝数增量变更
*/
func (ps *PlayerService) HandlePlayerFansChanged(a *playeractor.PlayerActor, ask *rpcpb.PlayerFansChangedAsk) (*rpcpb.PlayerFansChangedAnswer, error) {
	return ps.playerManager.HandlePlayerFansChanged(a, ask)
}
/*
功能: HandlePlayerAdminModifyAsset 在 PlayerActor 单写者上下文内执行后台资产调整与增量推送
*/
func (ps *PlayerService) HandlePlayerAdminModifyAsset(a *playeractor.PlayerActor, ask *rpcpb.PlayerAdminModifyAssetAsk) (*rpcpb.PlayerAdminModifyAssetAnswer, error) {
	return ps.playerManager.HandlePlayerAdminModifyAsset(a, ask)
}
/*
功能: HandlePlayerGetSummary 读取在线 PlayerActor 内存中的最新金币、英雄战力与活跃房号
*/
func (ps *PlayerService) HandlePlayerGetSummary(a *playeractor.PlayerActor, _ *rpcpb.PlayerGetSummaryAsk) (*rpcpb.PlayerGetSummaryAnswer, error) {
	return ps.playerManager.HandlePlayerGetSummary(a)
}
/*
功能: HandlePlayerFlushTick 定时将脏标记 PlayerActor 档案异步刷盘至 MongoDB
*/
func (ps *PlayerService) HandlePlayerFlushTick(a *playeractor.PlayerActor, _ *rpcpb.PlayerFlushTickAsk) (*rpcpb.PlayerFlushTickAnswer, error) {
	return ps.playerManager.HandlePlayerFlushTick(a)
}
/*
功能: HandlePlayerShutdown 停服前强制刷盘玩家档案并安全释放 PlayerActor
*/
func (ps *PlayerService) HandlePlayerShutdown(a *playeractor.PlayerActor, _ *rpcpb.PlayerShutdownAsk) (*rpcpb.PlayerShutdownAnswer, error) {
	return ps.playerManager.HandlePlayerShutdown(a)
}
