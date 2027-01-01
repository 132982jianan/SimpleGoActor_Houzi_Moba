package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/shop"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
背包道具操作处理器
*/
type MsgBagHandleHandler struct {
	shopService *shop.ShopService `inject:""` //调用 shop 模块门面服务处理该协议请求
}

/*
功能: Handle 处理背包道具出售换取金币的操作请求
*/
func (msgBagHandleHandler *MsgBagHandleHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BagHandleReq) {
	msgBagHandleHandler.shopService.HandleBagHandle(playerActor, req)
}
