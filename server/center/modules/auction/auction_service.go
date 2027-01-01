package auction

import (
	"time"

	"simplegoactor/server/center/modules/auction/actor"
	"simplegoactor/server/center/modules/auction/manager"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点持久化拍卖行门面服务（封装 AuctionActor 邮箱调用与 1 秒到期结算巡检定时驱动）
*/
type AuctionService struct {
	auctionMgr *manager.AuctionManager `inject:""` //拍卖上架、竞价原路退款、到期结算与运维强下架管理器
	stopCh     chan struct{}
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *AuctionService) Name() string { return "AuctionService" }

/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *AuctionService) Order() int { return di.OrderBusiness }

/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *AuctionService) Init() error { return nil }

/*
功能: Start 启动 1 秒拍卖行到期结算与流拍退货巡检定时器
*/
func (s *AuctionService) Start() error {
	s.stopCh = make(chan struct{})
	go func() {
		t := time.NewTicker(1 * time.Second)
		defer t.Stop()
		for {
			select {
			case <-s.stopCh:
				return
			case <-t.C:
				if commonactor.HasDefaultActorManager() {
					_ = commonactor.PostProto(actor.SingletonAuctionActorID, &rpcpb.CenterAuctionTickAsk{NowMs: clock.NowMillis()})
				}
			}
		}
	}()
	return nil
}

/*
功能: Stop 停止拍卖巡检定时器并优雅关闭 AuctionActor
*/
func (s *AuctionService) Stop() error {
	if s.stopCh != nil {
		close(s.stopCh)
	}
	_ = commonactor.FinalizeProto[actor.AuctionActorID](&rpcpb.CenterActorShutdownAsk{})
	return nil
}

/*
功能: CallAuctionCreate 向本地 AuctionActor 同步投递创建拍单请求
*/
func (s *AuctionService) CallAuctionCreate(ask *rpcpb.CenterAuctionCreateAsk) (*rpcpb.CenterAuctionCreateAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterAuctionCreateAnswer](actor.SingletonAuctionActorID, ask)
}

/*
功能: CallAuctionBid 向本地 AuctionActor 同步投递竞价出价请求
*/
func (s *AuctionService) CallAuctionBid(ask *rpcpb.CenterAuctionBidAsk) (*rpcpb.CenterAuctionBidAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterAuctionBidAnswer](actor.SingletonAuctionActorID, ask)
}

/*
功能: CallAuctionList 向本地 AuctionActor 同步投递在拍商品列表查询请求
*/
func (s *AuctionService) CallAuctionList(ask *rpcpb.CenterAuctionListAsk) (*rpcpb.CenterAuctionListAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterAuctionListAnswer](actor.SingletonAuctionActorID, ask)
}

/*
功能: CallAuctionAdminCancel 向本地 AuctionActor 同步投递运维强下架请求
*/
func (s *AuctionService) CallAuctionAdminCancel(ask *rpcpb.CenterAuctionAdminCancelAsk) (*rpcpb.CenterAuctionAdminCancelAnswer, error) {
	return commonactor.CallProto[*rpcpb.CenterAuctionAdminCancelAnswer](actor.SingletonAuctionActorID, ask)
}

/*
功能: HandleAuctionCreate 创建持久化拍单并加入活跃索引
*/
func (s *AuctionService) HandleAuctionCreate(a *actor.AuctionActor, ask *rpcpb.CenterAuctionCreateAsk) (*rpcpb.CenterAuctionCreateAnswer, error) {
	return s.auctionMgr.HandleAuctionCreate(a, ask)
}

/*
功能: HandleAuctionBid 校验加价竞拍并向原最高出价者原路退款
*/
func (s *AuctionService) HandleAuctionBid(a *actor.AuctionActor, ask *rpcpb.CenterAuctionBidAsk) (*rpcpb.CenterAuctionBidAnswer, error) {
	return s.auctionMgr.HandleAuctionBid(a, ask)
}

/*
功能: HandleAuctionList 返回全服在拍商品与剩余竞拍时间
*/
func (s *AuctionService) HandleAuctionList(a *actor.AuctionActor, ask *rpcpb.CenterAuctionListAsk) (*rpcpb.CenterAuctionListAnswer, error) {
	return s.auctionMgr.HandleAuctionList(a, ask)
}

/*
功能: HandleAuctionAdminCancel 运维强下架违规拍品并原子退款退货
*/
func (s *AuctionService) HandleAuctionAdminCancel(a *actor.AuctionActor, ask *rpcpb.CenterAuctionAdminCancelAsk) (*rpcpb.CenterAuctionAdminCancelAnswer, error) {
	return s.auctionMgr.HandleAuctionAdminCancel(a, ask)
}

/*
功能: HandleAuctionTick 巡检到期拍单并触发成交发物打款或流拍退货
*/
func (s *AuctionService) HandleAuctionTick(a *actor.AuctionActor, ask *rpcpb.CenterAuctionTickAsk) (*rpcpb.CenterAuctionTickAnswer, error) {
	return s.auctionMgr.HandleAuctionTick(a, ask)
}

/*
功能: HandleAuctionShutdown 停服释放 AuctionActor
*/
func (s *AuctionService) HandleAuctionShutdown(a *actor.AuctionActor, _ *rpcpb.CenterActorShutdownAsk) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}
