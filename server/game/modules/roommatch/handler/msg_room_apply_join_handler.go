package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
申请加入组队房间处理器
*/
type MsgRoomApplyJoinHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理玩家主动申请加入好友组队房的请求
*/
func (msgRoomApplyJoinHandler *MsgRoomApplyJoinHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomApplyJoinReq) {
	msgRoomApplyJoinHandler.roomMatchService.HandleRoomApplyJoin(playerActor, req)
}
