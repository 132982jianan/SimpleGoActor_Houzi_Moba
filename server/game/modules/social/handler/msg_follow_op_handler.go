package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
关注或取消关注玩家处理器
*/
type MsgFollowOpHandler struct {
	socialService *social.SocialService `inject:""` //调用 social 模块门面服务处理该协议请求
}

/*
功能: Handle 处理关注或取关目标玩家并同步更新粉丝数的请求
*/
func (msgFollowOpHandler *MsgFollowOpHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.FollowOpReq) {
	msgFollowOpHandler.socialService.HandleFollowOp(playerActor, req)
}
