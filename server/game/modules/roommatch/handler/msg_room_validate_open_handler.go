package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
校验并创建好友组队房处理器
*/
type MsgRoomValidateOpenHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理好友组队开房资格校验请求
*/
func (msgRoomValidateOpenHandler *MsgRoomValidateOpenHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomValidateOpenReq) {
	msgRoomValidateOpenHandler.roomMatchService.HandleRoomValidateOpen(playerActor, req)
}
