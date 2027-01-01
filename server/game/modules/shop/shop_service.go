package shop

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/shop/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
商城与背包领域门面服务（承接商城道具购买与背包出售回收）
*/
type ShopService struct {
	shopManager *manager.ShopManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleShopBuy 处理校验货架、扣除金币并发放商城道具的请求
*/
func (s *ShopService) HandleShopBuy(a *playeractor.PlayerActor, req *clientpb.ShopBuyReq) {
	s.shopManager.HandleShopBuy(a, req)
}

/*
功能: HandleBagHandle 处理背包道具出售换取金币的操作请求
*/
func (s *ShopService) HandleBagHandle(a *playeractor.PlayerActor, req *clientpb.BagHandleReq) {
	s.shopManager.HandleBagHandle(a, req)
}
