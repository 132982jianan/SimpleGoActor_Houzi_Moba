package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
断线补帧追帧处理器
*/
type MsgBattleRepairFrameHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理客户端请求补发缺失历史帧桶的请求
*/
func (msgBattleRepairFrameHandler *MsgBattleRepairFrameHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleRepairFrameReq) {
	msgBattleRepairFrameHandler.battleService.HandleBattleRepairFrame(playerActor, req)
}
