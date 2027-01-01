package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/auction"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
拍卖行上架拍品处理器
*/
type MsgAuctionListItemHandler struct {
	auctionService *auction.AuctionService `inject:""` //调用 auction 模块门面服务处理该协议请求
}

/*
功能: Handle 处理扣除背包道具并向中心服拍卖行上架拍品的请求
*/
func (msgAuctionListItemHandler *MsgAuctionListItemHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.AuctionListItemReq) {
	msgAuctionListItemHandler.auctionService.HandleAuctionListItem(playerActor, req)
}
