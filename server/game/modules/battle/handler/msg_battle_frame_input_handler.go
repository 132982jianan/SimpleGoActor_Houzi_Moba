package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
高频帧同步输入采集处理器
*/
type MsgBattleFrameInputHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理将单帧摇杆/技能/道具输入异步转发至 MobaRoomActor 的请求
*/
func (msgBattleFrameInputHandler *MsgBattleFrameInputHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleFrameInputReq) {
	msgBattleFrameInputHandler.battleService.HandleBattleFrameInput(playerActor, req)
}
