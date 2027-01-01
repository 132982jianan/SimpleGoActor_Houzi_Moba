package actorhandler

import (
	"simplegoactor/server/center/modules/worldchat"
	"simplegoactor/server/center/modules/worldchat/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 WorldChatActor（全服综合频道与跨节点私聊）消息注册器
*/
type WorldChatActorHandler struct {
	worldChatService *worldchat.WorldChatService `inject:""` //承接全服综合发言广播与跨节点私聊投递
}

/*
功能: RegisterActorHandlers 注册 WorldChatActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *WorldChatActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.WorldChatActorID, *actor.WorldChatActorState]()

	//功能：（Game.PlayerActor -> Center.WorldChatActor）全服综合频道发言广播与跨节点私聊路由转发。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterSendWorldChatAsk, *rpcpb.CenterSendWorldChatAnswer](b, h.worldChatService.HandleSendWorldChat)

	//功能：（Center.WorldChatService.Stop -> Center.WorldChatActor）Center 节点优雅停服停止全服聊天服务。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.worldChatService.HandleWorldChatShutdown)
}
