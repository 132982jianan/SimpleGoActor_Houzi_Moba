package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/auction"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询拍卖行拍品列表处理器
*/
type MsgAuctionQueryListHandler struct {
	auctionService *auction.AuctionService `inject:""` //调用 auction 模块门面服务处理该协议请求
}

/*
功能: Handle 处理查询全服在拍商品列表与剩余时间的请求
*/
func (msgAuctionQueryListHandler *MsgAuctionQueryListHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.AuctionQueryListReq) {
	msgAuctionQueryListHandler.auctionService.HandleAuctionQueryList(playerActor, req)
}
