package actor

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
WorldChatActor 独占内存状态（近期综合频道历史消息缓冲）
*/
type WorldChatActorState struct {
	CompHistory []*clientpb.ChatMessage        //全服综合频道近期历史消息
	Pending     []*rpcpb.CenterSendWorldChatAsk //待处理缓存列表
}
