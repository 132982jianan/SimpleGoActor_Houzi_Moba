package handler

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
发送多频道聊天消息处理器
*/
type MsgChatSendHandler struct {
	socialService *social.SocialService `inject:""` //调用 social 模块门面服务处理该协议请求
}

/*
功能: Handle 处理全服综合、私聊及房间/战内/弹幕聊天发送请求
*/
func (msgChatSendHandler *MsgChatSendHandler) Handle(playerActor *playeractor.PlayerActor, req *clientpb.ChatSendReq) {
	msgChatSendHandler.socialService.HandleChatSend(playerActor, req)
}
