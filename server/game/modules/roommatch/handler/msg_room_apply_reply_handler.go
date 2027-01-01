package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
审批入房申请处理器
*/
type MsgRoomApplyReplyHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理房主同意或拒绝玩家入房申请的请求
*/
func (msgRoomApplyReplyHandler *MsgRoomApplyReplyHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomApplyReplyReq) {
	msgRoomApplyReplyHandler.roomMatchService.HandleRoomApplyReply(playerActor, req)
}
