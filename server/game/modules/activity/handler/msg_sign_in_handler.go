package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
每日签到领奖处理器
*/
type MsgSignInHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理按签到天数领取对应金币/道具奖励的请求
*/
func (msgSignInHandler *MsgSignInHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.SignInReq) {
	msgSignInHandler.activityService.HandleSignIn(playerActor, req)
}
