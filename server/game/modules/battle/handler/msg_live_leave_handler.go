package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
退出对局直播观战处理器
*/
type MsgLiveLeaveHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理观众退出当前直播观战并恢复大厅状态的请求
*/
func (msgLiveLeaveHandler *MsgLiveLeaveHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.LiveLeaveReq) {
	msgLiveLeaveHandler.battleService.HandleLiveLeave(playerActor, req)
}
