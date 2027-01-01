package rank

import (
	"simplegoactor/server/center/modules/rank/actor"
	"simplegoactor/server/center/modules/rank/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点全服三榜（周活跃 / 英雄战力 / 排位战绩）门面服务
*/
type RankService struct {
	rankMgr *manager.RankManager `inject:""` //跳表三榜更新、查询与 MongoDB 恢复管理器
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *RankService) Name() string { return "RankService" }

/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *RankService) Order() int { return di.OrderBusiness }

/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *RankService) Init() error { return nil }

/*
功能: Start 启动排行榜服务（DI Lifecycle.Start）
*/
func (s *RankService) Start() error { return nil }

/*
功能: Stop 优雅停服关闭 RankActor
*/
func (s *RankService) Stop() error {
	_ = commonactor.FinalizeProto[actor.RankActorID](&rpcpb.CenterActorShutdownAsk{})
	return nil
}

/*
功能: CallRankUpdate 向本地 RankActor 同步投递榜单分数更新请求
*/
func (s *RankService) CallRankUpdate(ask *rpcpb.CenterRankUpdateAsk) (*rpcpb.CenterRankUpdateAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterRankUpdateAnswer](actor.SingletonRankActorID, ask)
}

/*
功能: CallRankQuery 向本地 RankActor 同步投递榜单 Top-N 查询请求
*/
func (s *RankService) CallRankQuery(ask *rpcpb.CenterRankQueryAsk) (*rpcpb.CenterRankQueryAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterRankQueryAnswer](actor.SingletonRankActorID, ask)
}

/*
功能: HandleRankUpdate 更新指定榜单 Skiplist 排序分与展示档案
*/
func (s *RankService) HandleRankUpdate(a *actor.RankActor, ask *rpcpb.CenterRankUpdateAsk) (*rpcpb.CenterRankUpdateAnswer, error) {
	return s.rankMgr.HandleRankUpdate(a, ask)
}

/*
功能: HandleRankQuery 查询指定榜单 Top-N 排行与请求者个人名次
*/
func (s *RankService) HandleRankQuery(a *actor.RankActor, ask *rpcpb.CenterRankQueryAsk) (*rpcpb.CenterRankQueryAnswer, error) {
	return s.rankMgr.HandleRankQuery(a, ask)
}

/*
功能: HandleRankShutdown 停服释放 RankActor
*/
func (s *RankService) HandleRankShutdown(a *actor.RankActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}
