package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
主动退出房间处理器
*/
type MsgRoomLeaveHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理成员主动离开当前组队房的请求
*/
func (msgRoomLeaveHandler *MsgRoomLeaveHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomLeaveReq) {
	msgRoomLeaveHandler.roomMatchService.HandleRoomLeave(playerActor, req)
}
