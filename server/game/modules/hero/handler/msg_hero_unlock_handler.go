package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
解锁 MOBA 英雄处理器
*/
type MsgHeroUnlockHandler struct {
	heroService *hero.HeroService `inject:""` //调用 hero 模块门面服务处理该协议请求
}

/*
功能: Handle 处理消耗金币解锁指定英雄的请求
*/
func (msgHeroUnlockHandler *MsgHeroUnlockHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HeroUnlockReq) {
	msgHeroUnlockHandler.heroService.HandleHeroUnlock(playerActor, req)
}
