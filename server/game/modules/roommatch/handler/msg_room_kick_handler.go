package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
房主踢人处理器
*/
type MsgRoomKickHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理房主将指定成员移出组队房的请求
*/
func (msgRoomKickHandler *MsgRoomKickHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomKickReq) {
	msgRoomKickHandler.roomMatchService.HandleRoomKick(playerActor, req)
}
