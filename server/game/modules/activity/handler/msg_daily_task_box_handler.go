package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
领取活跃度宝箱处理器
*/
type MsgDailyTaskBoxHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理校验每日/每周活跃度门槛并领取对应宝箱奖励的请求
*/
func (msgDailyTaskBoxHandler *MsgDailyTaskBoxHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.DailyTaskBoxReq) {
	msgDailyTaskBoxHandler.activityService.HandleDailyTaskBox(playerActor, req)
}
