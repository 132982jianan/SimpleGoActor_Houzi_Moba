package manager

import (
	"strings"
	"google.golang.org/protobuf/proto"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
	playermodel "simplegoactor/server/game/modules/player/model"
)

/*
社交关注与多频道聊天业务管理器（运行于 PlayerActor 内，协同 MongoDB、Center.OnlineRouteActor/WorldChatActor 与 Room）
*/
type SocialManager struct {
	playerService *player.PlayerService `inject:""` //提供玩家档案访问与客户端协议发包能力
}

/*
功能: HandleFollowOp 关注或取消关注目标玩家并异步更新对方粉丝数量
*/
func (m *SocialManager) HandleFollowOp(a *playeractor.PlayerActor, req *clientpb.FollowOpReq) {
	doc := a.State.Player.Doc
	targetID := req.GetTargetPlayerId()
	if targetID <= 0 || targetID == doc.PlayerID {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FOLLOW_OP_RESP, &clientpb.FollowOpResp{Code: clientpb.ErrorCode_FOLLOW_SELF_FORBIDDEN})
		return
	}
	if mongo.Db.DbFollow == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FOLLOW_OP_RESP, &clientpb.FollowOpResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	followKey := playermodel.FormatFollowID(doc.PlayerID, targetID)
	delta := int32(0)
	if req.GetIsFollow() {
		if existing, _ := mongo.Db.DbFollow.FindOne(followKey); existing == nil {
			_, _ = mongo.Db.DbFollow.Insert(&db.DbFollow{ID: followKey, FollowerID: doc.PlayerID, TargetID: targetID, CreatedAt: clock.NowMillis()})
			delta = 1
		}
	} else {
		if existing, _ := mongo.Db.DbFollow.FindOne(followKey); existing != nil {
			_, _ = mongo.Db.DbFollow.DeleteOne(followKey)
			delta = -1
		}
	}
	if delta != 0 {
		if onlineAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryOnlinePlayer, &rpcpb.CenterQueryOnlineAsk{PlayerId: targetID}); err == nil && onlineAns != nil && onlineAns.GetOnline() {
			rpc.PostGame(onlineAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.NotifyFansChanged, &rpcpb.GameNotifyFansChangedAsk{PlayerId: targetID, Delta: delta})
		} else if mongo.Db.DbPlayer != nil {
			if tDoc, _ := mongo.Db.DbPlayer.FindOne(targetID); tDoc != nil {
				tDoc.Stat.FansCount += delta
				if tDoc.Stat.FansCount < 0 {
					tDoc.Stat.FansCount = 0
				}
				_ = mongo.Db.DbPlayer.Replace(tDoc.PlayerID, tDoc)
			}
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FOLLOW_OP_RESP, &clientpb.FollowOpResp{
		Code:           clientpb.ErrorCode_ERROR_CODE_OK,
		TargetPlayerId: targetID,
		IsFollow:       req.GetIsFollow(),
	})
}

/*
功能: HandleFollowList 按状态筛选查询关注列表并补充在线/直播实时状态
*/
func (m *SocialManager) HandleFollowList(a *playeractor.PlayerActor, req *clientpb.FollowListReq) {
	doc := a.State.Player.Doc
	result := make([]*clientpb.PlayerProfile, 0, 16)
	if mongo.Db.DbFollow != nil && mongo.Db.DbPlayer != nil {
		fSchema := mongo.Schema[db.DbFollow]()
		follows, _ := mongo.Db.DbFollow.FindMany(mongo.Eq(fSchema, &fSchema.FollowerID, doc.PlayerID), mongo.NoSort[db.DbFollow](), 100)
		ids := make([]int64, 0, len(follows))
		for _, f := range follows {
			if f != nil {
				ids = append(ids, f.TargetID)
			}
		}
		onlineMap := make(map[int64]*rpcpb.CenterQueryOnlineAnswer, len(ids))
		if len(ids) > 0 {
			if batchAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.BatchQueryOnlinePlayers, &rpcpb.CenterBatchQueryOnlineAsk{PlayerIds: ids}); err == nil && batchAns != nil {
				for _, item := range batchAns.GetItems() {
					onlineMap[item.GetPlayerId()] = item
				}
			}
		}
		for _, tid := range ids {
			tDoc, _ := mongo.Db.DbPlayer.FindOne(tid)
			if tDoc == nil {
				continue
			}
			onlineInfo := onlineMap[tid]
			isOnline := onlineInfo != nil && onlineInfo.GetOnline()
			st := clientpb.UserStatus_USER_STATUS_NORMAL
			if onlineInfo != nil {
				st = clientpb.UserStatus(onlineInfo.GetUserStatus())
			}
			switch req.GetQueryState() {
			case clientpb.QueryUserState_QUERY_STATE_LIVE:
				if !isOnline || st != clientpb.UserStatus_USER_STATUS_GAME {
					continue
				}
			case clientpb.QueryUserState_QUERY_STATE_ONLINE:
				if !isOnline {
					continue
				}
			case clientpb.QueryUserState_QUERY_STATE_OFFLINE:
				if isOnline {
					continue
				}
			}
			prof := playermodel.BuildPlayerProfileFromDoc(tDoc, isOnline, st, true)
			if onlineInfo != nil {
				prof.ScoreText = onlineInfo.GetScoreText()
				prof.RoomNum = onlineInfo.GetRoomNum()
			}
			result = append(result, prof)
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_FOLLOW_LIST_RESP, &clientpb.FollowListResp{
		Code:    clientpb.ErrorCode_ERROR_CODE_OK,
		Follows: result,
	})
}

/*
功能: HandlePlayerSearch 按玩家 ID 或昵称关键字搜索档案并补充实时在线状态
*/
func (m *SocialManager) HandlePlayerSearch(a *playeractor.PlayerActor, req *clientpb.PlayerSearchReq) {
	keyword := strings.TrimSpace(req.GetNickname())
	members := make([]*clientpb.RoomMember, 0, 10)
	if keyword != "" && mongo.Db.DbPlayer != nil {
		pSchema := mongo.Schema[db.DbPlayer]()
		all, _ := mongo.Db.DbPlayer.FindMany(mongo.Regex(pSchema, &pSchema.Nickname, keyword), mongo.NoSort[db.DbPlayer](), 20)
		for _, pDoc := range all {
			if pDoc == nil || pDoc.PlayerID == a.State.Player.Doc.PlayerID {
				continue
			}
			members = append(members, &clientpb.RoomMember{
				PlayerId: pDoc.PlayerID,
				Nickname: pDoc.Nickname,
				Avatar:   pDoc.Avatar,
				HeroId:   pDoc.SelectedHeroID,
				Profile:  playermodel.BuildPlayerProfileFromDoc(pDoc, false, clientpb.UserStatus_USER_STATUS_NORMAL, false),
			})
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_PLAYER_SEARCH_RESP, &clientpb.PlayerSearchResp{
		Code:    clientpb.ErrorCode_ERROR_CODE_OK,
		Members: members,
	})
}

/*
功能: HandleUserStatusQuery 向中心服查询目标玩家实时在线与对局/观战状态
*/
func (m *SocialManager) HandleUserStatusQuery(a *playeractor.PlayerActor, req *clientpb.UserStatusQueryReq) {
	flags := make([]bool, len(req.GetPlayerIds()))
	if len(req.GetPlayerIds()) > 0 {
		if batchAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.BatchQueryOnlinePlayers, &rpcpb.CenterBatchQueryOnlineAsk{PlayerIds: req.GetPlayerIds()}); err == nil && batchAns != nil {
			onlineMap := make(map[int64]bool, len(batchAns.GetItems()))
			for _, it := range batchAns.GetItems() {
				onlineMap[it.GetPlayerId()] = it.GetOnline()
			}
			for i, pid := range req.GetPlayerIds() {
				flags[i] = onlineMap[pid]
			}
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_USER_STATUS_QUERY_RESP, &clientpb.UserStatusQueryResp{
		Code:        clientpb.ErrorCode_ERROR_CODE_OK,
		OnlineFlags: flags,
	})
}

/*
功能: HandleChatSend 按频道（综合/私聊/房间/战内/弹幕）路由发送聊天消息
*/
func (m *SocialManager) HandleChatSend(a *playeractor.PlayerActor, req *clientpb.ChatSendReq) {
	doc := a.State.Player.Doc
	msg := req.GetChatMessage()
	if msg == nil || strings.TrimSpace(msg.GetContent()) == "" || len(msg.GetContent()) > 512 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_CHAT_SEND_RESP, &clientpb.ChatSendResp{Code: clientpb.ErrorCode_CHAT_CONTENT_INVALID})
		return
	}
	msg.FromId = doc.PlayerID
	msg.FromName = doc.Nickname
	msg.FromLevel = doc.SelectedLevel
	msg.FromHeroId = doc.SelectedHeroID
	msg.TimeSec = clock.NowMillis() / 1000
	raw, _ := proto.Marshal(msg)

	if msg.GetChannel() == clientpb.ChatChannel_CHAT_CHANNEL_ROOM {
		roomID, nodeID := m.resolvePlayerChatRoom(a)
		if roomID <= 0 || nodeID <= 0 {
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_CHAT_SEND_RESP, &clientpb.ChatSendResp{Code: clientpb.ErrorCode_CHAT_NOT_IN_ROOM})
			return
		}
		rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.SendRoomChat, &rpcpb.RoomSendRoomChatAsk{
			RoomId:         roomID,
			FromPlayerId:   doc.PlayerID,
			ChatMessageRaw: raw,
		})
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_CHAT_SEND_RESP, &clientpb.ChatSendResp{Code: clientpb.ErrorCode_ERROR_CODE_OK})
		return
	}

	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.SendWorldChat, &rpcpb.CenterSendWorldChatAsk{
		FromPlayerId:   doc.PlayerID,
		ChatMessageRaw: raw,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else if ans.GetErrorCode() != 0 {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_CHAT_SEND_RESP, &clientpb.ChatSendResp{Code: code})
}


/*
功能: resolveBattleRoom 解析玩家当前战斗房间 ID 与承载 Room 节点（本地缓存未命中时向 Center 反查）
*/
func (m *SocialManager) resolveBattleRoom(a *playeractor.PlayerActor) (int64, int32) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID > 0 && pModel.ActiveRoomNodeID > 0 {
		return pModel.Doc.ActiveRoomID, pModel.ActiveRoomNodeID
	}
	if qAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryPlayerRoomRoute, &rpcpb.CenterQueryPlayerRoomAsk{PlayerId: pModel.Doc.PlayerID}); err == nil && qAns != nil && qAns.GetFound() {
		pModel.Doc.ActiveRoomID = qAns.GetRoomId()
		pModel.ActiveRoomNodeID = qAns.GetRoomNodeId()
		return qAns.GetRoomId(), qAns.GetRoomNodeId()
	}
	return 0, 0
}

/*
功能: resolveBattleOrLiveRoom 优先解析观战房间路由，否则解析玩家所在对局房间路由
*/
func (m *SocialManager) resolveBattleOrLiveRoom(a *playeractor.PlayerActor) (int64, int32) {
	if a.State.Player.LiveRoomID > 0 && a.State.Player.LiveRoomNodeID > 0 {
		return a.State.Player.LiveRoomID, a.State.Player.LiveRoomNodeID
	}
	return m.resolveBattleRoom(a)
}

/*
功能: resolvePlayerChatRoom 解析玩家当前可发送房间/战内/弹幕聊天的目标房间路由
*/
func (m *SocialManager) resolvePlayerChatRoom(a *playeractor.PlayerActor) (int64, int32) {
	return m.resolveBattleOrLiveRoom(a)
}
