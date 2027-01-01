package actorhandler

import (
	"simplegoactor/server/center/modules/roomdirectory"
	"simplegoactor/server/center/modules/roomdirectory/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 RoomDirectoryActor（全服活跃 MOBA 房间路由目录）消息注册器
*/
type RoomDirectoryActorHandler struct {
	roomDirectoryService *roomdirectory.RoomDirectoryService `inject:""` //维护 roomId/playerId -> roomNodeId 负载分配与实时房间元数据
}

/*
功能: RegisterActorHandlers 注册 RoomDirectoryActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *RoomDirectoryActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.RoomDirectoryActorID, *actor.RoomDirectoryActorState]()

	//功能：（Game.PlayerActor / Center.MatchActor -> Center.RoomDirectoryActor）按最少活跃房间数负载均衡分配 Room 节点并登记房间路由。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAllocRoomAsk, *rpcpb.CenterAllocRoomAnswer](b, h.roomDirectoryService.HandleAllocRoomRoute)

	//功能：（Game.PlayerActor / Insight.RoomOpsManager -> Center.RoomDirectoryActor）按 roomId 查询承载该房间的 Room 节点路由。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterQueryRoomRouteAsk, *rpcpb.CenterQueryRoomRouteAnswer](b, h.roomDirectoryService.HandleQueryRoomRoute)

	//功能：（Game.PlayerActor -> Center.RoomDirectoryActor）按 playerId 反查目标玩家当前所在对局房间（用于断线重连与进入直播观战）。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterQueryPlayerRoomAsk, *rpcpb.CenterQueryPlayerRoomAnswer](b, h.roomDirectoryService.HandleQueryPlayerRoomRoute)

	//功能：（Room.MobaRoomActor -> Center.RoomDirectoryActor）同步更新房间状态、人数、观战数、当前帧号、比分及成员映射索引。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterUpdateRoomMetaAsk, *rpcpb.CenterUpdateRoomMetaAnswer](b, h.roomDirectoryService.HandleUpdateRoomMeta)

	//功能：（Room.MobaRoomActor / Insight.RoomOpsManager -> Center.RoomDirectoryActor）房间结算结束或强解后释放房间路由与成员占用索引。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterReleaseRoomRouteAsk, *rpcpb.CenterReleaseRoomRouteAnswer](b, h.roomDirectoryService.HandleReleaseRoomRoute)

	//功能：（Insight.RoomOpsManager -> Center.RoomDirectoryActor）运维后台分页查询全服活跃 MOBA 房间列表。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterListActiveRoomsAsk, *rpcpb.CenterListActiveRoomsAnswer](b, h.roomDirectoryService.HandleListActiveRooms)

	//功能：（Center.RoomDirectoryService.Stop -> Center.RoomDirectoryActor）Center 节点优雅停服清理房间目录状态。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.roomDirectoryService.HandleShutdown)
}
