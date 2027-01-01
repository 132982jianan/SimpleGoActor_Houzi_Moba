package onlineroute

import (
	"simplegoactor/server/center/modules/onlineroute/actor"
	"simplegoactor/server/center/modules/onlineroute/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点在线路由门面服务（封装 OnlineRouteActor 邮箱调用与停服回收）
*/
type OnlineRouteService struct {
	onlineRouteManager *manager.OnlineRouteManager `inject:""`
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *OnlineRouteService) Name() string { return "OnlineRouteService" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *OnlineRouteService) Order() int   { return di.OrderBusiness }
/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *OnlineRouteService) Init() error  { return nil }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (s *OnlineRouteService) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (s *OnlineRouteService) Stop() error {
	return commonactor.FinalizeProto[actor.OnlineRouteActorID](&rpcpb.CenterActorShutdownAsk{})
}

/*
功能: CallOnlineRouteActorRegister 向本地 OnlineRouteActor 同步投递请求：登记玩家所在 Game 节点并向旧节点发起跨服顶号踢线
*/
func (s *OnlineRouteService) CallOnlineRouteActorRegister(ask *rpcpb.CenterRegisterOnlineAsk) (*rpcpb.CenterRegisterOnlineAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterRegisterOnlineAnswer](actor.SingletonOnlineRouteActorID, ask)
}
/*
功能: CallOnlineRouteActorUnregister 向本地 OnlineRouteActor 同步投递请求：玩家断线时按匹配 GameNodeID 安全注销在线路由
*/
func (s *OnlineRouteService) CallOnlineRouteActorUnregister(ask *rpcpb.CenterUnregisterOnlineAsk) (*rpcpb.CenterUnregisterOnlineAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterUnregisterOnlineAnswer](actor.SingletonOnlineRouteActorID, ask)
}
/*
功能: CallOnlineRouteActorUpdateStatus 向本地 OnlineRouteActor 同步投递请求：更新在线路由表中玩家的业务状态（大厅/组队/对局/直播）与比分
*/
func (s *OnlineRouteService) CallOnlineRouteActorUpdateStatus(ask *rpcpb.CenterUpdateOnlineStatusAsk) (*rpcpb.CenterUpdateOnlineStatusAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterUpdateOnlineStatusAnswer](actor.SingletonOnlineRouteActorID, ask)
}
/*
功能: CallOnlineRouteActorQuery 向本地 OnlineRouteActor 同步投递请求：查询单个玩家在线路由、业务状态与实时比分
*/
func (s *OnlineRouteService) CallOnlineRouteActorQuery(ask *rpcpb.CenterQueryOnlineAsk) (*rpcpb.CenterQueryOnlineAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterQueryOnlineAnswer](actor.SingletonOnlineRouteActorID, ask)
}
/*
功能: CallOnlineRouteActorBatchQuery 向本地 OnlineRouteActor 同步投递请求：批量查询一组玩家的在线节点、业务状态与实时比分
*/
func (s *OnlineRouteService) CallOnlineRouteActorBatchQuery(ask *rpcpb.CenterBatchQueryOnlineAsk) (*rpcpb.CenterBatchQueryOnlineAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterBatchQueryOnlineAnswer](actor.SingletonOnlineRouteActorID, ask)
}

/*
功能: HandleRegisterOnline 登记玩家所在 Game 节点并向旧节点发起跨服顶号踢线
*/
func (s *OnlineRouteService) HandleRegisterOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterRegisterOnlineAsk) (*rpcpb.CenterRegisterOnlineAnswer, error) {
	return s.onlineRouteManager.HandleRegisterOnline(a, ask)
}
/*
功能: HandleUnregisterOnline 玩家断线时按匹配 GameNodeID 安全注销在线路由
*/
func (s *OnlineRouteService) HandleUnregisterOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterUnregisterOnlineAsk) (*rpcpb.CenterUnregisterOnlineAnswer, error) {
	return s.onlineRouteManager.HandleUnregisterOnline(a, ask)
}
/*
功能: HandleUpdateStatus 更新在线路由表中玩家的业务状态（大厅/组队/对局/直播）与比分
*/
func (s *OnlineRouteService) HandleUpdateStatus(a *actor.OnlineRouteActor, ask *rpcpb.CenterUpdateOnlineStatusAsk) (*rpcpb.CenterUpdateOnlineStatusAnswer, error) {
	return s.onlineRouteManager.HandleUpdateStatus(a, ask)
}
/*
功能: HandleQueryOnline 查询单个玩家在线路由、业务状态与实时比分
*/
func (s *OnlineRouteService) HandleQueryOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterQueryOnlineAsk) (*rpcpb.CenterQueryOnlineAnswer, error) {
	return s.onlineRouteManager.HandleQueryOnline(a, ask)
}
/*
功能: HandleBatchQueryOnline 批量查询一组玩家的在线节点、业务状态与实时比分
*/
func (s *OnlineRouteService) HandleBatchQueryOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterBatchQueryOnlineAsk) (*rpcpb.CenterBatchQueryOnlineAnswer, error) {
	return s.onlineRouteManager.HandleBatchQueryOnline(a, ask)
}
/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (s *OnlineRouteService) HandleShutdown(a *actor.OnlineRouteActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	return s.onlineRouteManager.HandleShutdown(a)
}
