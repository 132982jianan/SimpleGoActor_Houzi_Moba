package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
上报战斗加载就绪处理器
*/
type MsgBattleStartReadyHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理客户端场景加载完毕等待同步开战的就绪请求
*/
func (msgBattleStartReadyHandler *MsgBattleStartReadyHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleStartReadyReq) {
	msgBattleStartReadyHandler.battleService.HandleBattleStartReady(playerActor, req)
}
