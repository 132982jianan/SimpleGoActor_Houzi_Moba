package actorhandler

import (
	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
Game 节点 PlayerActor（玩家全量资产与业务单写者）消息注册器
*/
type PlayerActorHandler struct {
	playerService *player.PlayerService `inject:""` //管理玩家登录加载、协议路由、对局结算入账、拍卖资产结算与定时刷盘
}

/*
功能: RegisterActorHandlers 注册 PlayerActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *PlayerActorHandler) RegisterActorHandlers() {
	b := actor.Serve[playeractor.PlayerActorID, *playeractor.PlayerActorState]()

	/***************客户端会话与登录生命周期***************/

	//功能：（Game.AccountActor -> Game.PlayerActor）玩家上线加载 Mongo 档案、补偿离线待领资产并下发 PlayerLoginResp。
	actor.ProtoRequestSpawn[*rpcpb.PlayerOnlineAsk, *rpcpb.PlayerOnlineAnswer](b, h.playerService.HandlePlayerOnline)

	//功能：（Game.SessionActor -> Game.PlayerActor）串行分发客户端已登录后的 44 个 MOBA 业务请求协议。
	actor.ProtoRequest[*rpcpb.PlayerClientRequestAsk, *rpcpb.PlayerClientRequestAnswer](b, h.playerService.HandlePlayerClientRequest)

	//功能：（Game.AccountActor -> Game.PlayerActor）玩家断开连接，取消匹配/通知房间离线并将最新档案刷盘 MongoDB。
	actor.ProtoRequest[*rpcpb.PlayerOfflineAsk, *rpcpb.PlayerOfflineAnswer](b, h.playerService.HandlePlayerOffline)

	/***************跨节点业务推送与权威入账***************/

	//功能：（Room.MobaRoomActor / Center.MatchActor / Center.WorldChatActor / Game.PlayerActor -> Game.PlayerActor）跨节点转发 Protobuf 推送消息给该玩家在线会话。
	actor.ProtoRequest[*rpcpb.PlayerPushClientMsgAsk, *rpcpb.PlayerPushClientMsgAnswer](b, h.playerService.HandlePlayerPushClientMsg)

	//功能：（Room.MobaRoomActor -> Game.PlayerActor）3v3 对局共识结算后发放金币/英雄经验/掉落道具、更新胜负段位与日常任务进度。
	actor.ProtoRequestSpawn[*rpcpb.PlayerApplySettlementAsk, *rpcpb.PlayerApplySettlementAnswer](b, h.playerService.HandlePlayerApplySettlement)

	//功能：（Center.AuctionActor -> Game.PlayerActor）拍卖行超价退款、成交发物、卖家收款或流拍退货的原子资产入账。
	actor.ProtoRequestSpawn[*rpcpb.PlayerApplyAuctionAssetAsk, *rpcpb.PlayerApplyAuctionAssetAnswer](b, h.playerService.HandlePlayerApplyAuctionAsset)

	//功能：（Room.MobaRoomActor -> Game.PlayerActor）房间解散或对局结束时清理玩家 ActiveRoomID 并重置大厅空闲状态。
	actor.ProtoRequestSpawn[*rpcpb.PlayerRoomEndedAsk, *rpcpb.PlayerRoomEndedAnswer](b, h.playerService.HandlePlayerRoomEnded)

	//功能：（Game.PlayerActor -> Game.PlayerActor）被其他玩家关注/取关时串行更新粉丝数并增量推送客户端。
	actor.ProtoRequestSpawn[*rpcpb.PlayerFansChangedAsk, *rpcpb.PlayerFansChangedAnswer](b, h.playerService.HandlePlayerFansChanged)

	/***************Insight 运维后台与内部定时/停服驱动***************/

	//功能：（Insight.PlayerAdminManager -> Game.PlayerActor）运维后台在线充扣玩家金币、增减道具或直接解锁英雄。
	actor.ProtoRequestSpawn[*rpcpb.PlayerAdminModifyAssetAsk, *rpcpb.PlayerAdminModifyAssetAnswer](b, h.playerService.HandlePlayerAdminModifyAsset)

	//功能：（Insight.PlayerAdminManager -> Game.PlayerActor）运维后台查询在线玩家内存中的实时金币、战力与活跃房间快照。
	actor.ProtoRequest[*rpcpb.PlayerGetSummaryAsk, *rpcpb.PlayerGetSummaryAnswer](b, h.playerService.HandlePlayerGetSummary)

	//功能：（Game.PlayerService.Timer -> Game.PlayerActor）定时将脏数据玩家档案增量刷盘至 MongoDB。
	actor.ProtoRequest[*rpcpb.PlayerFlushTickAsk, *rpcpb.PlayerFlushTickAnswer](b, h.playerService.HandlePlayerFlushTick)

	//功能：（Game.PlayerService.Stop -> Game.PlayerActor）Game 节点优雅停服前强制全量刷盘并销毁 PlayerActor。
	actor.ProtoRequest[*rpcpb.PlayerShutdownAsk, *rpcpb.PlayerShutdownAnswer](b, h.playerService.HandlePlayerShutdown)
}
