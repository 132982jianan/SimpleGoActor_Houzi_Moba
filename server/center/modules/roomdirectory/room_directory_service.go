package roomdirectory

import (
	"simplegoactor/server/center/modules/roomdirectory/actor"
	"simplegoactor/server/center/modules/roomdirectory/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点活跃房间目录门面服务（封装 RoomDirectoryActor 邮箱调用与生命周期管理）
*/
type RoomDirectoryService struct {
	roomDirectoryManager *manager.RoomDirectoryManager `inject:""`
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *RoomDirectoryService) Name() string { return "RoomDirectoryService" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *RoomDirectoryService) Order() int   { return di.OrderBusiness }
/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *RoomDirectoryService) Init() error  { return nil }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (s *RoomDirectoryService) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (s *RoomDirectoryService) Stop() error {
	return commonactor.FinalizeProto[actor.RoomDirectoryActorID](&rpcpb.CenterActorShutdownAsk{})
}

/*
功能: CallAllocRoomRoute 向目标单写者 Actor 同步投递邮箱调用：按最少活跃房负载挑选 Room 节点并预占房间目录
*/
func (s *RoomDirectoryService) CallAllocRoomRoute(ask *rpcpb.CenterAllocRoomAsk) (*rpcpb.CenterAllocRoomAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterAllocRoomAnswer](actor.SingletonRoomDirectoryActorID, ask)
}
/*
功能: CallQueryRoomRoute 向目标单写者 Actor 同步投递邮箱调用：按 roomId 查询承载该房间的 Room 节点路由
*/
func (s *RoomDirectoryService) CallQueryRoomRoute(ask *rpcpb.CenterQueryRoomRouteAsk) (*rpcpb.CenterQueryRoomRouteAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterQueryRoomRouteAnswer](actor.SingletonRoomDirectoryActorID, ask)
}
/*
功能: CallQueryPlayerRoomRoute 向目标单写者 Actor 同步投递邮箱调用：按 playerId 反查当前所在活跃房间与 Room 节点路由
*/
func (s *RoomDirectoryService) CallQueryPlayerRoomRoute(ask *rpcpb.CenterQueryPlayerRoomAsk) (*rpcpb.CenterQueryPlayerRoomAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterQueryPlayerRoomAnswer](actor.SingletonRoomDirectoryActorID, ask)
}
/*
功能: CallUpdateRoomMeta 向目标单写者 Actor 同步投递邮箱调用：同步刷新房间目录中的房间状态、帧号、观战数、比分与成员索引
*/
func (s *RoomDirectoryService) CallUpdateRoomMeta(ask *rpcpb.CenterUpdateRoomMetaAsk) (*rpcpb.CenterUpdateRoomMetaAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterUpdateRoomMetaAnswer](actor.SingletonRoomDirectoryActorID, ask)
}
/*
功能: CallReleaseRoomRoute 向目标单写者 Actor 同步投递邮箱调用：清理已结束房间目录映射及所有成员房间占用索引
*/
func (s *RoomDirectoryService) CallReleaseRoomRoute(ask *rpcpb.CenterReleaseRoomRouteAsk) (*rpcpb.CenterReleaseRoomRouteAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterReleaseRoomRouteAnswer](actor.SingletonRoomDirectoryActorID, ask)
}
/*
功能: CallListActiveRooms 向目标单写者 Actor 同步投递邮箱调用：分页查询全服活跃 MOBA 房间列表
*/
func (s *RoomDirectoryService) CallListActiveRooms(ask *rpcpb.CenterListActiveRoomsAsk) (*rpcpb.CenterListActiveRoomsAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterListActiveRoomsAnswer](actor.SingletonRoomDirectoryActorID, ask)
}

/*
功能: HandleAllocRoomRoute 按最少活跃房负载挑选 Room 节点并预占房间目录
*/
func (s *RoomDirectoryService) HandleAllocRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterAllocRoomAsk) (*rpcpb.CenterAllocRoomAnswer, error) {
	return s.roomDirectoryManager.HandleAllocRoomRoute(a, ask)
}
/*
功能: HandleQueryRoomRoute 按 roomId 查询承载该房间的 Room 节点路由
*/
func (s *RoomDirectoryService) HandleQueryRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterQueryRoomRouteAsk) (*rpcpb.CenterQueryRoomRouteAnswer, error) {
	return s.roomDirectoryManager.HandleQueryRoomRoute(a, ask)
}
/*
功能: HandleQueryPlayerRoomRoute 按 playerId 反查当前所在活跃房间与 Room 节点路由
*/
func (s *RoomDirectoryService) HandleQueryPlayerRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterQueryPlayerRoomAsk) (*rpcpb.CenterQueryPlayerRoomAnswer, error) {
	return s.roomDirectoryManager.HandleQueryPlayerRoomRoute(a, ask)
}
/*
功能: HandleUpdateRoomMeta 同步刷新房间目录中的房间状态、帧号、观战数、比分与成员索引
*/
func (s *RoomDirectoryService) HandleUpdateRoomMeta(a *actor.RoomDirectoryActor, ask *rpcpb.CenterUpdateRoomMetaAsk) (*rpcpb.CenterUpdateRoomMetaAnswer, error) {
	return s.roomDirectoryManager.HandleUpdateRoomMeta(a, ask)
}
/*
功能: HandleReleaseRoomRoute 清理已结束房间目录映射及所有成员房间占用索引
*/
func (s *RoomDirectoryService) HandleReleaseRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterReleaseRoomRouteAsk) (*rpcpb.CenterReleaseRoomRouteAnswer, error) {
	return s.roomDirectoryManager.HandleReleaseRoomRoute(a, ask)
}
/*
功能: HandleListActiveRooms 分页查询全服活跃 MOBA 房间列表
*/
func (s *RoomDirectoryService) HandleListActiveRooms(a *actor.RoomDirectoryActor, ask *rpcpb.CenterListActiveRoomsAsk) (*rpcpb.CenterListActiveRoomsAnswer, error) {
	return s.roomDirectoryManager.HandleListActiveRooms(a, ask)
}
/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (s *RoomDirectoryService) HandleShutdown(a *actor.RoomDirectoryActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	return s.roomDirectoryManager.HandleShutdown(a)
}
