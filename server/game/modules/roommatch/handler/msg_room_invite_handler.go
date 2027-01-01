package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
邀请好友加入房间处理器
*/
type MsgRoomInviteHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理房主向在线好友发送组队邀请的请求
*/
func (msgRoomInviteHandler *MsgRoomInviteHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomInviteReq) {
	msgRoomInviteHandler.roomMatchService.HandleRoomInvite(playerActor, req)
}
