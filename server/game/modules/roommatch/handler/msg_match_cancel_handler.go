package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
取消 3v3 匹配处理器
*/
type MsgMatchCancelHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理玩家取消当前排队匹配的请求
*/
func (msgMatchCancelHandler *MsgMatchCancelHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.MatchCancelReq) {
	msgMatchCancelHandler.roomMatchService.HandleMatchCancel(playerActor, req)
}
