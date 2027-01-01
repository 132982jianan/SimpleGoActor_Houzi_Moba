package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
搜索玩家档案处理器
*/
type MsgPlayerSearchHandler struct {
	socialService *social.SocialService `inject:""` //调用 social 模块门面服务处理该协议请求
}

/*
功能: Handle 处理按昵称关键字搜索其他玩家的请求
*/
func (msgPlayerSearchHandler *MsgPlayerSearchHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.PlayerSearchReq) {
	msgPlayerSearchHandler.socialService.HandlePlayerSearch(playerActor, req)
}
