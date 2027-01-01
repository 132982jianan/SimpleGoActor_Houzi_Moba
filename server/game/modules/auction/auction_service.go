package auction

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/auction/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
Game 侧拍卖行代理门面服务（承接上架预扣道具、竞价预扣金币与拍品列表查询）
*/
type AuctionService struct {
	auctionManager *manager.AuctionManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleAuctionListItem 处理扣除背包道具并向中心服拍卖行上架拍品的请求
*/
func (s *AuctionService) HandleAuctionListItem(a *playeractor.PlayerActor, req *clientpb.AuctionListItemReq) {
	s.auctionManager.HandleAuctionListItem(a, req)
}

/*
功能: HandleAuctionBid 处理预扣金币并向中心服拍卖行出价竞拍的请求
*/
func (s *AuctionService) HandleAuctionBid(a *playeractor.PlayerActor, req *clientpb.AuctionBidReq) {
	s.auctionManager.HandleAuctionBid(a, req)
}

/*
功能: HandleAuctionQueryList 处理查询全服在拍商品列表与剩余时间的请求
*/
func (s *AuctionService) HandleAuctionQueryList(a *playeractor.PlayerActor, req *clientpb.AuctionQueryListReq) {
	s.auctionManager.HandleAuctionQueryList(a, req)
}
