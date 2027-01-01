package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
断线重连恢复对局处理器
*/
type MsgReconnectBattleHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理断线后检测并恢复进行中 3v3 战斗房间快照的请求
*/
func (msgReconnectBattleHandler *MsgReconnectBattleHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.ReconnectBattleReq) {
	msgReconnectBattleHandler.roomMatchService.HandleReconnectBattle(playerActor, req)
}
