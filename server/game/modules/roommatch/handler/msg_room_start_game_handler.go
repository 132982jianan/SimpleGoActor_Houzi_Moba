package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
组队房间开始游戏处理器
*/
type MsgRoomStartGameHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理房主点击开始游戏或补人匹配的请求
*/
func (msgRoomStartGameHandler *MsgRoomStartGameHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomStartGameReq) {
	msgRoomStartGameHandler.roomMatchService.HandleRoomStartGame(playerActor, req)
}
