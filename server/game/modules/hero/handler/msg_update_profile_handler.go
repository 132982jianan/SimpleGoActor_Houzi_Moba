package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
修改玩家昵称与性别档案处理器
*/
type MsgUpdateProfileHandler struct {
	heroService *hero.HeroService `inject:""` //调用 hero 模块门面服务处理该协议请求
}

/*
功能: Handle 处理玩家修改昵称、头像或性别的个人档案更新请求
*/
func (msgUpdateProfileHandler *MsgUpdateProfileHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.UpdateProfileReq) {
	msgUpdateProfileHandler.heroService.HandleUpdateProfile(playerActor, req)
}
