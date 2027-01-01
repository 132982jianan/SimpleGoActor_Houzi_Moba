package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
上报战内实时比分处理器
*/
type MsgBattleUploadScoreHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理上报当前对局红蓝实时比分文案的请求
*/
func (msgBattleUploadScoreHandler *MsgBattleUploadScoreHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleUploadScoreReq) {
	msgBattleUploadScoreHandler.battleService.HandleBattleUploadScore(playerActor, req)
}
