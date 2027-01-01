package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
切换出战英雄处理器
*/
type MsgHeroSwitchHandler struct {
	heroService *hero.HeroService `inject:""` //调用 hero 模块门面服务处理该协议请求
}

/*
功能: Handle 处理切换当前主战英雄的请求
*/
func (msgHeroSwitchHandler *MsgHeroSwitchHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HeroSwitchReq) {
	msgHeroSwitchHandler.heroService.HandleHeroSwitch(playerActor, req)
}
