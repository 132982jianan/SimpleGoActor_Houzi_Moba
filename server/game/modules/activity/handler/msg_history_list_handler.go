package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询历史战绩列表处理器
*/
type MsgHistoryListHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理从 MongoDB 查询近期 3v3 历史战绩摘要列表的请求
*/
func (msgHistoryListHandler *MsgHistoryListHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.HistoryListReq) {
	msgHistoryListHandler.activityService.HandleHistoryList(playerActor, req)
}
