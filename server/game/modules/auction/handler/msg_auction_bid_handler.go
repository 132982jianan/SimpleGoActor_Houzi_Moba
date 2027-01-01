package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/auction"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
拍卖行竞价出价处理器
*/
type MsgAuctionBidHandler struct {
	auctionService *auction.AuctionService `inject:""` //调用 auction 模块门面服务处理该协议请求
}

/*
功能: Handle 处理预扣金币并向中心服拍卖行出价竞拍的请求
*/
func (msgAuctionBidHandler *MsgAuctionBidHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.AuctionBidReq) {
	msgAuctionBidHandler.auctionService.HandleAuctionBid(playerActor, req)
}
