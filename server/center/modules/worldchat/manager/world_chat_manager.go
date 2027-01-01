package manager

import (
	"google.golang.org/protobuf/proto"

	"simplegoactor/server/center/modules/worldchat/actor"
	"simplegoactor/server/center/modules/onlineroute"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
)

/*
全服综合频道与跨 Game 私聊投递管理器（离线私聊自动落 db_offline_chat）
*/
type WorldChatManager struct {
	idService          *id.IDService                   `inject:""`
	onlineRouteService *onlineroute.OnlineRouteService `inject:""`
}

/*
功能: HandleSendWorldChat 全服综合频道发言并扇出广播给所有在线 Game 节点
*/
func (m *WorldChatManager) HandleSendWorldChat(a *actor.WorldChatActor, ask *rpcpb.CenterSendWorldChatAsk) (*rpcpb.CenterSendWorldChatAnswer, error) {
	msg := &clientpb.ChatMessage{}
	if err := proto.Unmarshal(ask.GetChatMessageRaw(), msg); err != nil {
		return &rpcpb.CenterSendWorldChatAnswer{ErrorCode: int32(clientpb.ErrorCode_CHAT_CONTENT_INVALID)}, nil
	}
	if msg.GetChannel() == clientpb.ChatChannel_CHAT_CHANNEL_PRIVATE {
		pushRaw, _ := proto.Marshal(&clientpb.ChatMsgPush{PrivateMessages: []*clientpb.ChatMessage{msg}})
		// 回推给发送者自己以确认上屏
		if fromAns, err := m.onlineRouteService.CallOnlineRouteActorQuery(&rpcpb.CenterQueryOnlineAsk{PlayerId: msg.GetFromId()}); err == nil && fromAns != nil && fromAns.GetOnline() {
			commonrpc.PostGame(fromAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
				PlayerIds: []int64{msg.GetFromId()},
				MsgId:     int32(clientpb.MsgId_CHAT_MSG_PUSH),
				Body:      pushRaw,
			})
		}
		if toAns, err := m.onlineRouteService.CallOnlineRouteActorQuery(&rpcpb.CenterQueryOnlineAsk{PlayerId: msg.GetToId()}); err == nil && toAns != nil && toAns.GetOnline() {
			commonrpc.PostGame(toAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
				PlayerIds: []int64{msg.GetToId()},
				MsgId:     int32(clientpb.MsgId_CHAT_MSG_PUSH),
				Body:      pushRaw,
			})
		} else if mongo.Db.DbOfflineChat != nil {
			chatID, _ := m.idService.NextChatID()
			_, _ = mongo.Db.DbOfflineChat.Insert(&db.DbOfflineChat{
				ID:         chatID,
				ToPlayerID: msg.GetToId(),
				ChatMsgRaw: ask.GetChatMessageRaw(),
				CreatedAt:  clock.NowMillis(),
			})
		}
		return &rpcpb.CenterSendWorldChatAnswer{ErrorCode: 0}, nil
	}

	// 全服综合聊天
	a.State.CompHistory = append(a.State.CompHistory, msg)
	if len(a.State.CompHistory) > define.MobaWorldChatMax {
		a.State.CompHistory = a.State.CompHistory[len(a.State.CompHistory)-define.MobaWorldChatMax:]
	}
	pushRaw, _ := proto.Marshal(&clientpb.ChatMsgPush{CompMessages: []*clientpb.ChatMessage{msg}})
	commonrpc.BroadcastGames(rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
		Broadcast: true,
		MsgId:     int32(clientpb.MsgId_CHAT_MSG_PUSH),
		Body:      pushRaw,
	})
	return &rpcpb.CenterSendWorldChatAnswer{ErrorCode: 0}, nil
}
