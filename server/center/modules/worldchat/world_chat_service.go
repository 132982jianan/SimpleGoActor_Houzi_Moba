package worldchat

import (
	"simplegoactor/server/center/modules/worldchat/actor"
	"simplegoactor/server/center/modules/worldchat/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点全服综合与跨节点私聊门面服务
*/
type WorldChatService struct {
	worldChatMgr *manager.WorldChatManager `inject:""` //全服综合广播与跨服私聊转发核心管理器
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *WorldChatService) Name() string { return "WorldChatService" }

/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *WorldChatService) Order() int { return di.OrderBusiness }

/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *WorldChatService) Init() error { return nil }

/*
功能: Start 启动世界聊天服务（DI Lifecycle.Start）
*/
func (s *WorldChatService) Start() error { return nil }

/*
功能: Stop 优雅停服关闭 WorldChatActor
*/
func (s *WorldChatService) Stop() error {
	_ = commonactor.FinalizeProto[actor.WorldChatActorID](&rpcpb.CenterActorShutdownAsk{})
	return nil
}

/*
功能: CallSendWorldChat 向本地 WorldChatActor 同步投递全服综合或私聊发送请求
*/
func (s *WorldChatService) CallSendWorldChat(ask *rpcpb.CenterSendWorldChatAsk) (*rpcpb.CenterSendWorldChatAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterSendWorldChatAnswer](actor.SingletonWorldChatActorID, ask)
}

/*
功能: HandleSendWorldChat 处理全服综合频道发言广播与跨节点私聊投递
*/
func (s *WorldChatService) HandleSendWorldChat(a *actor.WorldChatActor, ask *rpcpb.CenterSendWorldChatAsk) (*rpcpb.CenterSendWorldChatAnswer, error) {
	return s.worldChatMgr.HandleSendWorldChat(a, ask)
}

/*
功能: HandleWorldChatShutdown 停服释放 WorldChatActor
*/
func (s *WorldChatService) HandleWorldChatShutdown(a *actor.WorldChatActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}
