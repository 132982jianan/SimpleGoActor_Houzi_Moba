package manager

import (
	"google.golang.org/protobuf/proto"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
	playermodel "simplegoactor/server/game/modules/player/model"
)

/*
好友组队、3v3 匹配与断线重连代理管理器（运行于 PlayerActor 内，路由协同 Center.RoomDirectory/Match 与 Room.MobaRoomActor）
*/
type RoomMatchManager struct {
	appConfig     *config.AppConfig     `inject:""` //获取当前 Game 节点 ID 用于注册玩家路由回传地址
	playerService *player.PlayerService `inject:""` //提供玩家存档更新与客户端协议发包能力
}

/*
功能: HandleRoomValidateOpen 校验玩家当前大厅空闲状态与好友组队开房资格
*/
func (m *RoomMatchManager) HandleRoomValidateOpen(a *playeractor.PlayerActor, _ *clientpb.RoomValidateOpenReq) {
	if a.State.Player.Doc.ActiveRoomID > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_VALIDATE_OPEN_RESP, &clientpb.RoomValidateOpenResp{Code: clientpb.ErrorCode_ROOM_ALREADY_IN_ROOM})
		return
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_VALIDATE_OPEN_RESP, &clientpb.RoomValidateOpenResp{Code: clientpb.ErrorCode_ERROR_CODE_OK})
}

/*
功能: HandleRoomMy 查询玩家当前所在房间实时快照并回传客户端
*/
func (m *RoomMatchManager) HandleRoomMy(a *playeractor.PlayerActor, _ *clientpb.RoomMyReq) {
	pModel := a.State.Player
	doc := pModel.Doc
	if doc.ActiveRoomID > 0 && pModel.ActiveRoomNodeID > 0 {
		if infoAns, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.GetRoomInfo, &rpcpb.RoomGetInfoAsk{RoomId: doc.ActiveRoomID}); err == nil && infoAns != nil && infoAns.GetErrorCode() == 0 {
			roomPb := &clientpb.RoomInfo{}
			_ = proto.Unmarshal(infoAns.GetRoomInfoRaw(), roomPb)
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_MY_RESP, &clientpb.RoomMyResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, Room: roomPb})
			return
		}
		doc.ActiveRoomID = 0
		pModel.ActiveRoomNodeID = 0
	}

	allocAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AllocRoomRoute, &rpcpb.CenterAllocRoomAsk{
		OwnerId:   doc.PlayerID,
		MatchType: int32(clientpb.MatchType_MATCH_TYPE_TEAM_ROOM),
	})
	if err != nil || allocAns == nil || !allocAns.GetOk() {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_MY_RESP, &clientpb.RoomMyResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	memberRaw, _ := proto.Marshal(pModel.BuildRoomMember(clientpb.TeamType_TEAM_TYPE_MY))
	createAns, err := rpc.CallRoom(allocAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.CreateTeamRoom, &rpcpb.RoomCreateTeamAsk{
		RoomId:   allocAns.GetRoomId(),
		RoomUuid: allocAns.GetRoomUuid(),
		Owner:    &rpcpb.RoomPlayerEndpoint{PlayerId: doc.PlayerID, GameNodeId: m.appConfig.Node.ID, RoomMemberRaw: memberRaw},
	})
	if err != nil || createAns == nil || createAns.GetErrorCode() != 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_MY_RESP, &clientpb.RoomMyResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	doc.ActiveRoomID = allocAns.GetRoomId()
	pModel.ActiveRoomNodeID = allocAns.GetRoomNodeId()
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_ROOM
	pModel.Dirty = true
	m.playerService.SavePlayerNow(a)

	roomPb := &clientpb.RoomInfo{}
	_ = proto.Unmarshal(createAns.GetRoomInfoRaw(), roomPb)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_MY_RESP, &clientpb.RoomMyResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, Room: roomPb})
}

/*
功能: HandleRoomInvite 校验房间状态并将好友组队邀请转发给目标在线好友
*/
func (m *RoomMatchManager) HandleRoomInvite(a *playeractor.PlayerActor, req *clientpb.RoomInviteReq) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID <= 0 || pModel.ActiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_RESP, &clientpb.RoomInviteResp{Code: clientpb.ErrorCode_ROOM_NOT_IN_ROOM})
		return
	}
	targetAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryOnlinePlayer, &rpcpb.CenterQueryOnlineAsk{PlayerId: req.GetToPlayerId()})
	if err != nil || targetAns == nil || !targetAns.GetOnline() || targetAns.GetUserStatus() != int32(clientpb.UserStatus_USER_STATUS_NORMAL) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_RESP, &clientpb.RoomInviteResp{Code: clientpb.ErrorCode_ROOM_TARGET_BUSY})
		return
	}
	ans, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.InviteMember, &rpcpb.RoomInviteMemberAsk{
		RoomId:       pModel.Doc.ActiveRoomID,
		FromPlayerId: pModel.Doc.PlayerID,
		ToPlayerId:   req.GetToPlayerId(),
		ToGameNodeId: targetAns.GetGameNodeId(),
		TeamType:     int32(req.GetTeamType()),
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_RESP, &clientpb.RoomInviteResp{Code: code})
}

/*
功能: HandleRoomInviteReply 将受邀玩家同意或拒绝结果转发至目标 MobaRoomActor
*/
func (m *RoomMatchManager) HandleRoomInviteReply(a *playeractor.PlayerActor, req *clientpb.RoomInviteReplyReq) {
	pModel := a.State.Player
	routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: req.GetRoomId()})
	if err != nil || routeAns == nil || !routeAns.GetFound() {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_REPLY_RESP, &clientpb.RoomInviteReplyResp{Code: clientpb.ErrorCode_ROOM_NOT_FOUND})
		return
	}
	memberRaw, _ := proto.Marshal(pModel.BuildRoomMember(req.GetTeamType()))
	ans, err := rpc.CallRoom(routeAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.ReplyInvite, &rpcpb.RoomReplyInviteAsk{
		RoomId:       req.GetRoomId(),
		FromPlayerId: req.GetFromPlayerId(),
		TeamType:     int32(req.GetTeamType()),
		Accept:       req.GetAccept(),
		Invitee:      &rpcpb.RoomPlayerEndpoint{PlayerId: pModel.Doc.PlayerID, GameNodeId: m.appConfig.Node.ID, RoomMemberRaw: memberRaw},
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		code := clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
		if ans != nil && ans.GetErrorCode() != 0 {
			code = clientpb.ErrorCode(ans.GetErrorCode())
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_REPLY_RESP, &clientpb.RoomInviteReplyResp{Code: code})
		return
	}
	var roomPb *clientpb.RoomInfo
	if req.GetAccept() && len(ans.GetRoomInfoRaw()) > 0 {
		roomPb = &clientpb.RoomInfo{}
		_ = proto.Unmarshal(ans.GetRoomInfoRaw(), roomPb)
		pModel.Doc.ActiveRoomID = req.GetRoomId()
		pModel.ActiveRoomNodeID = routeAns.GetRoomNodeId()
		pModel.UserStatus = clientpb.UserStatus_USER_STATUS_ROOM
		pModel.Dirty = true
		m.playerService.SavePlayerNow(a)
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_INVITE_REPLY_RESP, &clientpb.RoomInviteReplyResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, Room: roomPb})
}

/*
功能: HandleRoomApplyJoin 查询目标房间路由并转发玩家入房申请
*/
func (m *RoomMatchManager) HandleRoomApplyJoin(a *playeractor.PlayerActor, req *clientpb.RoomApplyJoinReq) {
	routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: req.GetRoomId()})
	if err != nil || routeAns == nil || !routeAns.GetFound() {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_APPLY_JOIN_RESP, &clientpb.RoomApplyJoinResp{Code: clientpb.ErrorCode_ROOM_NOT_FOUND})
		return
	}
	ans, err := rpc.CallRoom(routeAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.ApplyJoinRoom, &rpcpb.RoomApplyJoinAsk{
		RoomId:       req.GetRoomId(),
		FromPlayerId: a.State.Player.Doc.PlayerID,
		FromNickname: a.State.Player.Doc.Nickname,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_APPLY_JOIN_RESP, &clientpb.RoomApplyJoinResp{Code: code})
}

/*
功能: HandleRoomApplyReply 将房主审批入房申请的结果转发至 MobaRoomActor
*/
func (m *RoomMatchManager) HandleRoomApplyReply(a *playeractor.PlayerActor, req *clientpb.RoomApplyReplyReq) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID <= 0 || pModel.ActiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_APPLY_REPLY_RESP, &clientpb.RoomApplyReplyResp{Code: clientpb.ErrorCode_ROOM_NOT_IN_ROOM})
		return
	}
	var applicantEp *rpcpb.RoomPlayerEndpoint
	if req.GetAccept() {
		onlineAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryOnlinePlayer, &rpcpb.CenterQueryOnlineAsk{PlayerId: req.GetFromPlayerId()})
		if err != nil || onlineAns == nil || !onlineAns.GetOnline() {
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_APPLY_REPLY_RESP, &clientpb.RoomApplyReplyResp{Code: clientpb.ErrorCode_ROOM_TARGET_BUSY})
			return
		}
		var memberRaw []byte
		if mongo.Db.DbPlayer != nil {
			if tDoc, _ := mongo.Db.DbPlayer.FindOne(req.GetFromPlayerId()); tDoc != nil {
				tmp := &playermodel.PlayerModel{Doc: tDoc, SessionID: 1}
				memberRaw, _ = proto.Marshal(tmp.BuildRoomMember(req.GetTeamType()))
			}
		}
		applicantEp = &rpcpb.RoomPlayerEndpoint{PlayerId: req.GetFromPlayerId(), GameNodeId: onlineAns.GetGameNodeId(), RoomMemberRaw: memberRaw}
	}
	ans, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.ReplyApplyJoin, &rpcpb.RoomReplyApplyJoinAsk{
		RoomId:        pModel.Doc.ActiveRoomID,
		OwnerPlayerId: pModel.Doc.PlayerID,
		Accept:        req.GetAccept(),
		TeamType:      int32(req.GetTeamType()),
		Applicant:     applicantEp,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_APPLY_REPLY_RESP, &clientpb.RoomApplyReplyResp{Code: code})
}

/*
功能: HandleRoomKick 将房主踢人指令转发至 MobaRoomActor
*/
func (m *RoomMatchManager) HandleRoomKick(a *playeractor.PlayerActor, req *clientpb.RoomKickReq) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID <= 0 || pModel.ActiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_KICK_RESP, &clientpb.RoomKickResp{Code: clientpb.ErrorCode_ROOM_NOT_IN_ROOM})
		return
	}
	ans, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.KickMember, &rpcpb.RoomKickMemberAsk{
		RoomId:         pModel.Doc.ActiveRoomID,
		OwnerPlayerId:  pModel.Doc.PlayerID,
		TargetPlayerId: req.GetTargetPlayerId(),
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_KICK_RESP, &clientpb.RoomKickResp{Code: code})
}

/*
功能: HandleRoomLeave 通知 MobaRoomActor 离开当前组队房并清理玩家房号
*/
func (m *RoomMatchManager) HandleRoomLeave(a *playeractor.PlayerActor, _ *clientpb.RoomLeaveReq) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID <= 0 || pModel.ActiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_LEAVE_RESP, &clientpb.RoomLeaveResp{Code: clientpb.ErrorCode_ROOM_NOT_IN_ROOM})
		return
	}
	ans, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.LeaveRoom, &rpcpb.RoomLeaveAsk{
		RoomId:   pModel.Doc.ActiveRoomID,
		PlayerId: pModel.Doc.PlayerID,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	if code == clientpb.ErrorCode_ERROR_CODE_OK {
		pModel.Doc.ActiveRoomID = 0
		pModel.ActiveRoomNodeID = 0
		pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
		pModel.Dirty = true
		m.playerService.SavePlayerNow(a)
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_LEAVE_RESP, &clientpb.RoomLeaveResp{Code: code})
}

/*
功能: HandleRoomStartGame 向 MobaRoomActor 发起房主开局请求
*/
func (m *RoomMatchManager) HandleRoomStartGame(a *playeractor.PlayerActor, req *clientpb.RoomStartGameReq) {
	pModel := a.State.Player
	if pModel.Doc.ActiveRoomID <= 0 || pModel.ActiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_START_GAME_RESP, &clientpb.RoomStartGameResp{Code: clientpb.ErrorCode_ROOM_NOT_IN_ROOM})
		return
	}
	ans, err := rpc.CallRoom(pModel.ActiveRoomNodeID, rpcpb.RoomRpcServiceClient.StartTeamGame, &rpcpb.RoomStartTeamGameAsk{
		RoomId:        pModel.Doc.ActiveRoomID,
		OwnerPlayerId: pModel.Doc.PlayerID,
		IsMatchOther:  req.GetIsMatchOther(),
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_ROOM_START_GAME_RESP, &clientpb.RoomStartGameResp{Code: code})
}

/*
功能: HandleMatchStart 校验大厅状态并向 Center.MatchActor 提交 3v3 匹配请求
*/
func (m *RoomMatchManager) HandleMatchStart(a *playeractor.PlayerActor, req *clientpb.MatchStartReq) {
	pModel := a.State.Player
	doc := pModel.Doc
	// 若已有未结束战斗房间，直接重连恢复
	if doc.ActiveRoomID > 0 {
		m.HandleReconnectBattle(a, &clientpb.ReconnectBattleReq{RoomId: doc.ActiveRoomID})
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_MATCH_START_RESP, &clientpb.MatchStartResp{Code: clientpb.ErrorCode_ERROR_CODE_OK})
		return
	}
	memberRaw, _ := proto.Marshal(pModel.BuildRoomMember(clientpb.TeamType_TEAM_TYPE_MY))
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.MatchJoin, &rpcpb.CenterMatchJoinAsk{
		MatchType:     int32(req.GetMatchType()),
		PlayerId:      doc.PlayerID,
		GameNodeId:    m.appConfig.Node.ID,
		HeroPower:     doc.SelectedPower,
		RoomMemberRaw: memberRaw,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_MATCH_START_RESP, &clientpb.MatchStartResp{Code: code})
}

/*
功能: HandleMatchCancel 将玩家从 3v3 匹配池移除并通知取消结果
*/
func (m *RoomMatchManager) HandleMatchCancel(a *playeractor.PlayerActor, _ *clientpb.MatchCancelReq) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.MatchCancel, &rpcpb.CenterMatchCancelAsk{
		PlayerId: a.State.Player.Doc.PlayerID,
		RoomId:   a.State.Player.Doc.ActiveRoomID,
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_MATCH_CANCEL_RESP, &clientpb.MatchCancelResp{Code: code})
}

/*
功能: HandleReconnectBattle 恢复进行中 3v3 对局房间快照、同步 GameNodeID 并通知客户端
*/
func (m *RoomMatchManager) HandleReconnectBattle(a *playeractor.PlayerActor, req *clientpb.ReconnectBattleReq) {
	pModel := a.State.Player
	roomID := req.GetRoomId()
	if roomID <= 0 {
		roomID = pModel.Doc.ActiveRoomID
	}
	if roomID <= 0 {
		if qAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryPlayerRoomRoute, &rpcpb.CenterQueryPlayerRoomAsk{PlayerId: pModel.Doc.PlayerID}); err == nil && qAns != nil && qAns.GetFound() {
			roomID = qAns.GetRoomId()
			pModel.ActiveRoomNodeID = qAns.GetRoomNodeId()
		}
	}
	if roomID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RECONNECT_BATTLE_RESP, &clientpb.ReconnectBattleResp{Code: clientpb.ErrorCode_BATTLE_NOT_FOUND})
		return
	}
	nodeID := pModel.ActiveRoomNodeID
	if nodeID <= 0 {
		routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: roomID})
		if err != nil || routeAns == nil || !routeAns.GetFound() {
			pModel.Doc.ActiveRoomID = 0
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RECONNECT_BATTLE_RESP, &clientpb.ReconnectBattleResp{Code: clientpb.ErrorCode_BATTLE_NOT_FOUND})
			return
		}
		nodeID = routeAns.GetRoomNodeId()
	}
	ans, err := rpc.CallRoom(nodeID, rpcpb.RoomRpcServiceClient.ReconnectBattle, &rpcpb.RoomReconnectBattleAsk{
		RoomId:     roomID,
		PlayerId:   pModel.Doc.PlayerID,
		GameNodeId: m.appConfig.Node.ID,
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		code := clientpb.ErrorCode_BATTLE_NOT_FOUND
		if ans != nil && ans.GetErrorCode() != 0 {
			code = clientpb.ErrorCode(ans.GetErrorCode())
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RECONNECT_BATTLE_RESP, &clientpb.ReconnectBattleResp{Code: code})
		return
	}
	pModel.Doc.ActiveRoomID = roomID
	pModel.ActiveRoomNodeID = nodeID
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_GAME
	roomPb := &clientpb.RoomInfo{}
	_ = proto.Unmarshal(ans.GetRoomInfoRaw(), roomPb)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_RECONNECT_BATTLE_RESP, &clientpb.ReconnectBattleResp{
		Code:                 clientpb.ErrorCode_ERROR_CODE_OK,
		Room:                 roomPb,
		ClearLocalFrameCache: ans.GetClearLocalFrameCache(),
	})
}
