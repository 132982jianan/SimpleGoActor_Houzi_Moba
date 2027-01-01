package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
上报战斗加载进度处理器
*/
type MsgBattlePercentHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理上报客户端 3D 场景加载百分比的请求
*/
func (msgBattlePercentHandler *MsgBattlePercentHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattlePercentReq) {
	msgBattlePercentHandler.battleService.HandleBattlePercent(playerActor, req)
}
