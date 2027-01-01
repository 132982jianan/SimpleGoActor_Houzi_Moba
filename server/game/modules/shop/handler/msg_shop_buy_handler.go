package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/shop"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
商城购买道具处理器
*/
type MsgShopBuyHandler struct {
	shopService *shop.ShopService `inject:""` //调用 shop 模块门面服务处理该协议请求
}

/*
功能: Handle 处理校验货架、扣除金币并发放商城道具的请求
*/
func (msgShopBuyHandler *MsgShopBuyHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.ShopBuyReq) {
	msgShopBuyHandler.shopService.HandleShopBuy(playerActor, req)
}
