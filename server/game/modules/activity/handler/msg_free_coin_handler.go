package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
领取每日免费金币处理器
*/
type MsgFreeCoinHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理领取每日定时免费金币槽位奖励的请求
*/
func (msgFreeCoinHandler *MsgFreeCoinHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.FreeCoinReq) {
	msgFreeCoinHandler.activityService.HandleFreeCoin(playerActor, req)
}
