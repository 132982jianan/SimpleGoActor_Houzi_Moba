package match

import (
	"time"

	"simplegoactor/server/center/modules/match/actor"
	"simplegoactor/server/center/modules/match/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 3v3 匹配池门面服务（负责 MatchActor 邮箱调用、100ms 撮合定时器驱动与停服回收）
*/
type MatchService struct {
	matchMgr *manager.MatchManager `inject:""` //3v3 匹配排队、战力分队与机器人补位核心管理器
	stopCh   chan struct{}
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *MatchService) Name() string { return "MatchService" }

/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *MatchService) Order() int { return di.OrderBusiness }

/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *MatchService) Init() error { return nil }

/*
功能: Start 启动 100ms 3v3 匹配撮合与机器人补位定时驱动循环
*/
func (s *MatchService) Start() error {
	s.stopCh = make(chan struct{})
	go func() {
		t := time.NewTicker(100 * time.Millisecond)
		defer t.Stop()
		for {
			select {
			case <-s.stopCh:
				return
			case <-t.C:
				if commonactor.HasDefaultActorManager() {
					_ = commonactor.PostProto(actor.SingletonMatchActorID, &rpcpb.CenterMatchTickAsk{NowMs: clock.NowMillis()})
				}
			}
		}
	}()
	return nil
}

/*
功能: Stop 停止匹配定时器并优雅关闭 MatchActor
*/
func (s *MatchService) Stop() error {
	if s.stopCh != nil {
		close(s.stopCh)
	}
	_ = commonactor.FinalizeProto[actor.MatchActorID](&rpcpb.CenterActorShutdownAsk{})
	return nil
}

/*
功能: CallMatchJoin 向本地 MatchActor 同步投递单人 3v3 匹配入队请求
*/
func (s *MatchService) CallMatchJoin(ask *rpcpb.CenterMatchJoinAsk) (*rpcpb.CenterMatchJoinAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterMatchJoinAnswer](actor.SingletonMatchActorID, ask)
}

/*
功能: CallMatchRoomJoin 向本地 MatchActor 同步投递好友组队房补人匹配请求
*/
func (s *MatchService) CallMatchRoomJoin(ask *rpcpb.CenterMatchRoomJoinAsk) (*rpcpb.CenterMatchRoomJoinAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterMatchRoomJoinAnswer](actor.SingletonMatchActorID, ask)
}

/*
功能: CallMatchCancel 向本地 MatchActor 同步投递取消匹配请求
*/
func (s *MatchService) CallMatchCancel(ask *rpcpb.CenterMatchCancelAsk) (*rpcpb.CenterMatchCancelAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterMatchCancelAnswer](actor.SingletonMatchActorID, ask)
}

/*
功能: HandleMatchJoin 处理单人加入普通或排位 3v3 匹配队列
*/
func (s *MatchService) HandleMatchJoin(a *actor.MatchActor, ask *rpcpb.CenterMatchJoinAsk) (*rpcpb.CenterMatchJoinAnswer, error) {
	return s.matchMgr.HandleMatchJoin(a, ask)
}

/*
功能: HandleMatchRoomJoin 处理未满员好友组队房入队补齐剩余席位
*/
func (s *MatchService) HandleMatchRoomJoin(a *actor.MatchActor, ask *rpcpb.CenterMatchRoomJoinAsk) (*rpcpb.CenterMatchRoomJoinAnswer, error) {
	return s.matchMgr.HandleMatchRoomJoin(a, ask)
}

/*
功能: HandleMatchCancel 处理玩家取消匹配或离线移出队列
*/
func (s *MatchService) HandleMatchCancel(a *actor.MatchActor, ask *rpcpb.CenterMatchCancelAsk) (*rpcpb.CenterMatchCancelAnswer, error) {
	return s.matchMgr.HandleMatchCancel(a, ask)
}

/*
功能: HandleMatchTick 执行单轮匹配池撮合与超时机器人补位
*/
func (s *MatchService) HandleMatchTick(a *actor.MatchActor, ask *rpcpb.CenterMatchTickAsk) (*rpcpb.CenterMatchTickAnswer, error) {
	return s.matchMgr.HandleMatchTick(a, ask)
}

/*
功能: HandleMatchShutdown 停服释放 MatchActor
*/
func (s *MatchService) HandleMatchShutdown(a *actor.MatchActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}
