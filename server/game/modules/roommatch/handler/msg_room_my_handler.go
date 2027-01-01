package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询或创建当前房间处理器
*/
type MsgRoomMyHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理查询当前所在房间或分配 Room 节点创建好友组队房的请求
*/
func (msgRoomMyHandler *MsgRoomMyHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.RoomMyReq) {
	msgRoomMyHandler.roomMatchService.HandleRoomMy(playerActor, req)
}
