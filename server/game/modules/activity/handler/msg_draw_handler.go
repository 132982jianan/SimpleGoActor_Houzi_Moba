package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
幸运转盘抽奖处理器
*/
type MsgDrawHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理每日转盘抽奖并发放奖励的请求
*/
func (msgDrawHandler *MsgDrawHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.DrawReq) {
	msgDrawHandler.activityService.HandleDraw(playerActor, req)
}
