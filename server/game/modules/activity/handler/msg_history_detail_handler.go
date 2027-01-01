package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询历史战绩详情处理器
*/
type MsgHistoryDetailHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理按战局 ID 查询完整历史结算详情的请求
*/
func (msgHistoryDetailHandler *MsgHistoryDetailHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HistoryDetailReq) {
	msgHistoryDetailHandler.activityService.HandleHistoryDetail(playerActor, req)
}
