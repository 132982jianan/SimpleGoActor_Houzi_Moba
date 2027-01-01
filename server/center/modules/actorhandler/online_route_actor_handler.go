package actorhandler

import (
	"simplegoactor/server/center/modules/onlineroute"
	"simplegoactor/server/center/modules/onlineroute/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 OnlineRouteActor（全服玩家在线位置与状态路由表）消息注册器
*/
type OnlineRouteActorHandler struct {
	onlineRouteService *onlineroute.OnlineRouteService `inject:""` //维护 playerId -> gameNodeId/状态/比分 权威在线索引
}

/*
功能: RegisterActorHandlers 注册 OnlineRouteActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *OnlineRouteActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.OnlineRouteActorID, *actor.OnlineRouteActorState]()

	//功能：（Game.AccountActor / Game.PlayerActor -> Center.OnlineRouteActor）玩家登录上线登记所在 Game 节点并触发跨节点顶号检查。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterRegisterOnlineAsk, *rpcpb.CenterRegisterOnlineAnswer](b, h.onlineRouteService.HandleRegisterOnline)

	//功能：（Game.AccountActor / Game.PlayerActor -> Center.OnlineRouteActor）玩家断开连接注销在线路由记录。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterUnregisterOnlineAsk, *rpcpb.CenterUnregisterOnlineAnswer](b, h.onlineRouteService.HandleUnregisterOnline)

	//功能：（Game.PlayerActor / Room.MobaRoomActor -> Center.OnlineRouteActor）更新玩家业务状态（大厅/组队/对局/直播）与实时比分文案。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterUpdateOnlineStatusAsk, *rpcpb.CenterUpdateOnlineStatusAnswer](b, h.onlineRouteService.HandleUpdateStatus)

	//功能：（Game.PlayerActor / Center.AuctionActor / Insight.PlayerAdminManager -> Center.OnlineRouteActor）查询单个玩家是否在线及所在 Game 节点。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterQueryOnlineAsk, *rpcpb.CenterQueryOnlineAnswer](b, h.onlineRouteService.HandleQueryOnline)

	//功能：（Game.PlayerActor -> Center.OnlineRouteActor）批量查询关注列表/搜索结果中玩家的在线状态与对局比分。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterBatchQueryOnlineAsk, *rpcpb.CenterBatchQueryOnlineAnswer](b, h.onlineRouteService.HandleBatchQueryOnline)

	//功能：（Center.OnlineRouteService.Stop -> Center.OnlineRouteActor）Center 节点优雅停服清理在线路由表。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.onlineRouteService.HandleShutdown)
}
