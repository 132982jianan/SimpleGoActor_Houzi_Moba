package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询目标玩家在线状态处理器
*/
type MsgUserStatusQueryHandler struct {
	socialService *social.SocialService `inject:""` //调用 social 模块门面服务处理该协议请求
}

/*
功能: Handle 处理批量查询目标玩家实时在线状态的请求
*/
func (msgUserStatusQueryHandler *MsgUserStatusQueryHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.UserStatusQueryReq) {
	msgUserStatusQueryHandler.socialService.HandleUserStatusQuery(playerActor, req)
}
