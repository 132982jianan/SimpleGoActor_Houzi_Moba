package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
强化英雄 8 维属性处理器
*/
type MsgHeroAttrPromoteHandler struct {
	heroService *hero.HeroService `inject:""` //调用 hero 模块门面服务处理该协议请求
}

/*
功能: Handle 处理消耗宝石与魔符强化英雄 8 维属性的请求
*/
func (msgHeroAttrPromoteHandler *MsgHeroAttrPromoteHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HeroAttrPromoteReq) {
	msgHeroAttrPromoteHandler.heroService.HandleHeroAttrPromote(playerActor, req)
}
