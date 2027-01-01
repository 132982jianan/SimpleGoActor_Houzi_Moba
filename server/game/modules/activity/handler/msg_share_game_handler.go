package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
分享游戏领奖处理器
*/
type MsgShareGameHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理记录每日分享任务进度并增加活跃值的请求
*/
func (msgShareGameHandler *MsgShareGameHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.ShareGameReq) {
	msgShareGameHandler.activityService.HandleShareGame(playerActor, req)
}
