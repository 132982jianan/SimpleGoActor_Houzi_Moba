package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
进入对局直播观战处理器
*/
type MsgLiveEnterHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理观众进入指定主播对局直播间并追帧的请求
*/
func (msgLiveEnterHandler *MsgLiveEnterHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.LiveEnterReq) {
	msgLiveEnterHandler.battleService.HandleLiveEnter(playerActor, req)
}
