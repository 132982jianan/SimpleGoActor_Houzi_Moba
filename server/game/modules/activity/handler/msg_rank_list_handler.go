package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询全服三榜处理器
*/
type MsgRankListHandler struct {
	activityService *activity.ActivityService `inject:""` //调用 activity 模块门面服务处理该协议请求
}

/*
功能: Handle 处理向中心服 RankActor 查询周活跃/战力/战绩三榜的请求
*/
func (msgRankListHandler *MsgRankListHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RankListReq) {
	msgRankListHandler.activityService.HandleRankList(playerActor, req)
}
