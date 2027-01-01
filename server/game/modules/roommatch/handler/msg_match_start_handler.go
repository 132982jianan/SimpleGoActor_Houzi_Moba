package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
开始 3v3 匹配处理器
*/
type MsgMatchStartHandler struct {
	roomMatchService *roommatch.RoomMatchService `inject:""` //调用 roommatch 模块门面服务处理该协议请求
}

/*
功能: Handle 处理单人加入普通或排位 3v3 匹配队列的请求
*/
func (msgMatchStartHandler *MsgMatchStartHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.MatchStartReq) {
	msgMatchStartHandler.roomMatchService.HandleMatchStart(playerActor, req)
}
