package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询战内弹幕统计处理器
*/
type MsgBattleTeamInfoHandler struct {
	battleService *battle.BattleService `inject:""` //调用 battle 模块门面服务处理该协议请求
}

/*
功能: Handle 处理查询本局双方成员累计直播弹幕统计的请求
*/
func (msgBattleTeamInfoHandler *MsgBattleTeamInfoHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.BattleTeamInfoReq) {
	msgBattleTeamInfoHandler.battleService.HandleBattleTeamInfo(playerActor, req)
}
