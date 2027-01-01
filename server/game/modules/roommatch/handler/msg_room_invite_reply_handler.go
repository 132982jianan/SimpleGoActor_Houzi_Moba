package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
回复房间组队邀请处理器
*/
type MsgRoomInviteReplyHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理被邀玩家同意或拒绝加入组队房的请求
*/
func (msgRoomInviteReplyHandler *MsgRoomInviteReplyHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomInviteReplyReq) {
	msgRoomInviteReplyHandler.roomMatchService.HandleRoomInviteReply(playerActor, req)
}
