package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
查询关注列表处理器
*/
type MsgFollowListHandler struct {
	socialService *social.SocialService `inject:""` //调用 social 模块门面服务处理该协议请求
}

/*
功能: Handle 处理按直播/在线/离线筛选查询关注玩家列表的请求
*/
func (msgFollowListHandler *MsgFollowListHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.FollowListReq) {
	msgFollowListHandler.socialService.HandleFollowList(playerActor, req)
}
