package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
上报对局结束共识结算处理器
*/
type MsgBattleGameOverHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理提交对局胜负结果以触发服务端共识结算的请求
*/
func (msgBattleGameOverHandler *MsgBattleGameOverHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleGameOverReq) {
	msgBattleGameOverHandler.battleService.HandleBattleGameOver(playerActor, req)
}
