package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询英雄 8 维详情处理器
*/
type MsgHeroDetailHandler struct {
	heroService *hero.HeroService `inject:""` //调用 hero 模块门面服务处理该协议请求
}

/*
功能: Handle 处理查询自己或他人指定英雄 8 维属性详情的请求
*/
func (msgHeroDetailHandler *MsgHeroDetailHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HeroDetailReq) {
	msgHeroDetailHandler.heroService.HandleHeroDetail(playerActor, req)
}
