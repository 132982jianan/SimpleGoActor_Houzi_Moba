package manager

import (
	"encoding/json"
	"fmt"
	"log/slog"
	"time"

	"google.golang.org/protobuf/proto"

	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
	"simplegoactor/server/room/modules/moba/actor"
	"simplegoactor/server/room/modules/moba/model"
)

/*
MOBA 独立房间服核心管理器（统一 MobaRoomActor：好友组队 + 50ms 漂移补偿帧同步 + 分帧补帧 + 1s 直播观战 + 战内聊 + 共识结算）
*/
type MobaRoomManager struct {
	appConfig *config.AppConfig `inject:""`
	idService *id.IDService     `inject:""`
}

// ==================== 1. 房间创建与组队 ====================

func (m *MobaRoomManager) HandleCreateTeamRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomCreateTeamAsk) (*rpcpb.RoomCreateTeamAnswer, error) {
	nowMs := clock.NowMillis()
	room := &model.MobaRoomModel{
		RoomID:       ask.GetRoomId(),
		RoomUUID:     ask.GetRoomUuid(),
		OwnerID:      ask.GetOwner().GetPlayerId(),
		MatchType:    clientpb.MatchType_MATCH_TYPE_TEAM_ROOM,
		RoomStatus:   clientpb.RoomStatus_ROOM_STATUS_WAITING,
		ScoreText:    "0:0",
		CreatedAtMs:  nowMs,
		Members:      make(map[int64]*model.RoomMemberEntry, 6),
		Spectators:   make(map[int64]*model.LiveSpectatorEntry),
		FrameHistory: make(map[int32]map[int64][]*clientpb.FrameHandle),
	}
	m.addEndpointMember(room, ask.GetOwner(), clientpb.TeamType_TEAM_TYPE_MY)
	a.State.Room = room
	m.syncRoomMetaToCenter(room)
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomCreateTeamAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleCreateMatchRoom 初始化 3v3 匹配战斗房间并向双方推送匹配成功
*/
func (m *MobaRoomManager) HandleCreateMatchRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomCreateMatchAsk) (*rpcpb.RoomCreateMatchAnswer, error) {
	nowMs := clock.NowMillis()
	room := &model.MobaRoomModel{
		RoomID:        ask.GetRoomId(),
		RoomUUID:      ask.GetRoomUuid(),
		MatchType:     clientpb.MatchType(ask.GetMatchType()),
		RoomStatus:    clientpb.RoomStatus_ROOM_STATUS_LOADING,
		RandomSeed:    ask.GetRandomSeed(),
		ScoreText:     "0:0",
		CreatedAtMs:   nowMs,
		LoadStartAtMs: nowMs,
		Members:       make(map[int64]*model.RoomMemberEntry, 6),
		Spectators:    make(map[int64]*model.LiveSpectatorEntry),
		FrameHistory:  make(map[int32]map[int64][]*clientpb.FrameHandle),
	}
	for _, ep := range ask.GetMyTeam() {
		m.addEndpointMember(room, ep, clientpb.TeamType_TEAM_TYPE_MY)
		if room.OwnerID == 0 && ep.GetPlayerId() > 0 {
			room.OwnerID = ep.GetPlayerId()
		}
	}
	for _, ep := range ask.GetEnemyTeam() {
		m.addEndpointMember(room, ep, clientpb.TeamType_TEAM_TYPE_ENEMY)
		if room.OwnerID == 0 && ep.GetPlayerId() > 0 {
			room.OwnerID = ep.GetPlayerId()
		}
	}
	a.State.Room = room
	m.syncRoomMetaToCenter(room)
	m.startFrameTicker(a)
	m.broadcastMatchSuccess(room, false)
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomCreateMatchAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleCompleteTeamRoomMatch 将好友组队房补齐至 6 人阵容并切入场景加载阶段
*/
func (m *MobaRoomManager) HandleCompleteTeamRoomMatch(a *actor.MobaRoomActor, ask *rpcpb.RoomCompleteTeamMatchAsk) (*rpcpb.RoomCompleteTeamMatchAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomCompleteTeamMatchAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_FOUND)}, nil
	}
	for _, ep := range ask.GetMyTeam() {
		if _, exists := room.Members[ep.GetPlayerId()]; !exists {
			m.addEndpointMember(room, ep, clientpb.TeamType_TEAM_TYPE_MY)
		}
	}
	for _, ep := range ask.GetEnemyTeam() {
		if _, exists := room.Members[ep.GetPlayerId()]; !exists {
			m.addEndpointMember(room, ep, clientpb.TeamType_TEAM_TYPE_ENEMY)
		}
	}
	room.RandomSeed = ask.GetRandomSeed()
	room.RoomStatus = clientpb.RoomStatus_ROOM_STATUS_LOADING
	room.LoadStartAtMs = clock.NowMillis()
	m.syncRoomMetaToCenter(room)
	m.startFrameTicker(a)
	m.broadcastMatchSuccess(room, false)
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomCompleteTeamMatchAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleGetRoomInfo 查询玩家当前所在房间的全量成员与状态快照
*/
func (m *MobaRoomManager) HandleGetRoomInfo(a *actor.MobaRoomActor, _ *rpcpb.RoomGetInfoAsk) (*rpcpb.RoomGetInfoAnswer, error) {
	if a.State.Room == nil {
		return &rpcpb.RoomGetInfoAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_FOUND)}, nil
	}
	raw, _ := proto.Marshal(a.State.Room.BuildRoomInfoProto())
	return &rpcpb.RoomGetInfoAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleInviteMember 校验房主权限并生成组队邀请通知转发目标在线好友
*/
func (m *MobaRoomManager) HandleInviteMember(a *actor.MobaRoomActor, ask *rpcpb.RoomInviteMemberAsk) (*rpcpb.RoomInviteMemberAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_WAITING {
		return &rpcpb.RoomInviteMemberAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_ALREADY_GAMING)}, nil
	}
	from := room.Members[ask.GetFromPlayerId()]
	if from == nil {
		return &rpcpb.RoomInviteMemberAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_IN_ROOM)}, nil
	}
	if room.TeamCount(clientpb.TeamType(ask.GetTeamType())) >= define.MobaMaxTeamSize {
		return &rpcpb.RoomInviteMemberAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_TEAM_FULL)}, nil
	}
	fromName := ""
	if from.MemberProto != nil {
		fromName = from.MemberProto.GetNickname()
	}
	pushRaw, _ := proto.Marshal(&clientpb.RoomInvitePush{
		RoomId:       room.RoomID,
		FromPlayerId: ask.GetFromPlayerId(),
		FromNickname: fromName,
		TeamType:     clientpb.TeamType(ask.GetTeamType()),
	})
	commonrpc.PostGame(ask.GetToGameNodeId(), rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
		PlayerIds: []int64{ask.GetToPlayerId()},
		MsgId:     int32(clientpb.MsgId_ROOM_INVITE_PUSH),
		Body:      pushRaw,
	})
	return &rpcpb.RoomInviteMemberAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleReplyInvite 处理被邀好友回复加入组队房间并广播成员变更
*/
func (m *MobaRoomManager) HandleReplyInvite(a *actor.MobaRoomActor, ask *rpcpb.RoomReplyInviteAsk) (*rpcpb.RoomReplyInviteAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_WAITING {
		return &rpcpb.RoomReplyInviteAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_FOUND)}, nil
	}
	if !ask.GetAccept() {
		return &rpcpb.RoomReplyInviteAnswer{ErrorCode: 0}, nil
	}
	team := clientpb.TeamType(ask.GetTeamType())
	if room.TeamCount(team) >= define.MobaMaxTeamSize {
		return &rpcpb.RoomReplyInviteAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_TEAM_FULL)}, nil
	}
	m.addEndpointMember(room, ask.GetInvitee(), team)
	m.syncRoomMetaToCenter(room)
	m.broadcastRoomState(room, "")
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomReplyInviteAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleApplyJoinRoom 处理玩家申请加入组队房间并向房主转发审批推送
*/
func (m *MobaRoomManager) HandleApplyJoinRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomApplyJoinAsk) (*rpcpb.RoomApplyJoinAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_WAITING {
		return &rpcpb.RoomApplyJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_ALREADY_GAMING)}, nil
	}
	owner := room.Members[room.OwnerID]
	if owner == nil {
		return &rpcpb.RoomApplyJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_FOUND)}, nil
	}
	pushRaw, _ := proto.Marshal(&clientpb.RoomApplyJoinPush{
		RoomId:       room.RoomID,
		FromPlayerId: ask.GetFromPlayerId(),
		FromNickname: ask.GetFromNickname(),
	})
	commonrpc.PostGame(owner.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
		PlayerIds: []int64{owner.PlayerID},
		MsgId:     int32(clientpb.MsgId_ROOM_APPLY_JOIN_PUSH),
		Body:      pushRaw,
	})
	return &rpcpb.RoomApplyJoinAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleReplyApplyJoin 处理房主审批入房申请并广播最新房间成员列表
*/
func (m *MobaRoomManager) HandleReplyApplyJoin(a *actor.MobaRoomActor, ask *rpcpb.RoomReplyApplyJoinAsk) (*rpcpb.RoomReplyApplyJoinAnswer, error) {
	room := a.State.Room
	if room == nil || room.OwnerID != ask.GetOwnerPlayerId() {
		return &rpcpb.RoomReplyApplyJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_OWNER)}, nil
	}
	if !ask.GetAccept() || ask.GetApplicant() == nil {
		return &rpcpb.RoomReplyApplyJoinAnswer{ErrorCode: 0}, nil
	}
	team := clientpb.TeamType(ask.GetTeamType())
	if room.TeamCount(team) >= define.MobaMaxTeamSize {
		return &rpcpb.RoomReplyApplyJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_TEAM_FULL)}, nil
	}
	m.addEndpointMember(room, ask.GetApplicant(), team)
	m.syncRoomMetaToCenter(room)
	m.broadcastRoomState(room, "")
	return &rpcpb.RoomReplyApplyJoinAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleKickMember 房主将指定成员移出组队房间并推送被踢通知
*/
func (m *MobaRoomManager) HandleKickMember(a *actor.MobaRoomActor, ask *rpcpb.RoomKickMemberAsk) (*rpcpb.RoomKickMemberAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_WAITING {
		return &rpcpb.RoomKickMemberAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_ALREADY_GAMING)}, nil
	}
	if room.OwnerID != ask.GetOwnerPlayerId() || ask.GetTargetPlayerId() == room.OwnerID {
		return &rpcpb.RoomKickMemberAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_OWNER)}, nil
	}
	target := room.Members[ask.GetTargetPlayerId()]
	if target == nil {
		return &rpcpb.RoomKickMemberAnswer{ErrorCode: 0}, nil
	}
	m.removeMember(room, target.PlayerID)
	if target.GameNodeID > 0 {
		commonrpc.PostGame(target.GameNodeID, rpcpb.GameRpcServiceClient.NotifyRoomEnded, &rpcpb.GameNotifyRoomEndedAsk{
			PlayerId: target.PlayerID, RoomId: room.RoomID, Reason: "kicked",
		})
		kickedInfo := room.BuildRoomInfoProto()
		kickedInfo.RoomStatus = clientpb.RoomStatus_ROOM_STATUS_GAME_OVER
		pushRaw, _ := proto.Marshal(&clientpb.RoomStatePush{Room: kickedInfo, Notice: "房主已将您移出房间"})
		commonrpc.PostGame(target.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: []int64{target.PlayerID}, MsgId: int32(clientpb.MsgId_ROOM_STATE_PUSH), Body: pushRaw,
		})
	}
	m.syncRoomMetaToCenter(room)
	m.broadcastRoomState(room, "")
	return &rpcpb.RoomKickMemberAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleLeaveRoom 成员退出组队房间并在房主离房时顺延房主或解散房间
*/
func (m *MobaRoomManager) HandleLeaveRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomLeaveAsk) (*rpcpb.RoomLeaveAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomLeaveAnswer{ErrorCode: 0}, nil
	}
	if room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_GAMING || room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_LOADING {
		return &rpcpb.RoomLeaveAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_ALREADY_GAMING)}, nil
	}
	m.removeMember(room, ask.GetPlayerId())
	if room.HumanCount() == 0 {
		m.destroyRoom(a, "empty")
		return &rpcpb.RoomLeaveAnswer{ErrorCode: 0}, nil
	}
	if room.OwnerID == ask.GetPlayerId() {
		for _, pid := range room.MemberList {
			if mem := room.Members[pid]; mem != nil && !mem.IsRobot {
				room.OwnerID = pid
				break
			}
		}
	}
	m.syncRoomMetaToCenter(room)
	m.broadcastRoomState(room, "")
	return &rpcpb.RoomLeaveAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleStartTeamGame 房主点击开局：满员直接进加载同步，未满送中心服匹配池补人
*/
func (m *MobaRoomManager) HandleStartTeamGame(a *actor.MobaRoomActor, ask *rpcpb.RoomStartTeamGameAsk) (*rpcpb.RoomStartTeamGameAnswer, error) {
	room := a.State.Room
	if room == nil || room.OwnerID != ask.GetOwnerPlayerId() {
		return &rpcpb.RoomStartTeamGameAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_OWNER)}, nil
	}
	if room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_WAITING {
		return &rpcpb.RoomStartTeamGameAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_ALREADY_GAMING)}, nil
	}
	room.RoomStatus = clientpb.RoomStatus_ROOM_STATUS_MATCHING
	myRaw := make([][]byte, 0, 3)
	enemyRaw := make([][]byte, 0, 3)
	for _, pid := range room.MemberList {
		mem := room.Members[pid]
		if mem == nil || mem.MemberProto == nil {
			continue
		}
		b, _ := proto.Marshal(mem.MemberProto)
		if mem.TeamType == clientpb.TeamType_TEAM_TYPE_MY {
			myRaw = append(myRaw, b)
		} else {
			enemyRaw = append(enemyRaw, b)
		}
	}
	commonrpc.PostCenter(rpcpb.CenterRpcServiceClient.MatchRoomJoin, &rpcpb.CenterMatchRoomJoinAsk{
		RoomId:       room.RoomID,
		RoomNodeId:   m.appConfig.Node.ID,
		MatchType:    int32(clientpb.MatchType_MATCH_TYPE_TEAM_ROOM),
		IsMatchOther: ask.GetIsMatchOther(),
		MyTeamRaw:    myRaw,
		EnemyTeamRaw: enemyRaw,
	})
	m.syncRoomMetaToCenter(room)
	return &rpcpb.RoomStartTeamGameAnswer{ErrorCode: 0}, nil
}

// ==================== 2. 50ms 帧同步、补帧、重连与共识结算 ====================

func (m *MobaRoomManager) HandleReconnectBattle(a *actor.MobaRoomActor, ask *rpcpb.RoomReconnectBattleAsk) (*rpcpb.RoomReconnectBattleAnswer, error) {
	room := a.State.Room
	if room == nil || room.Settled {
		return &rpcpb.RoomReconnectBattleAnswer{ErrorCode: int32(clientpb.ErrorCode_BATTLE_NOT_FOUND)}, nil
	}
	mem := room.Members[ask.GetPlayerId()]
	if mem == nil {
		return &rpcpb.RoomReconnectBattleAnswer{ErrorCode: int32(clientpb.ErrorCode_BATTLE_NOT_FOUND)}, nil
	}
	mem.GameNodeID = ask.GetGameNodeId()
	mem.Online = true
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomReconnectBattleAnswer{ErrorCode: 0, RoomInfoRaw: raw, ClearLocalFrameCache: false}, nil
}

/*
功能: HandleSetPlayerOffline 标记房间内玩家离线状态（等待阶段自动退房并广播）
*/
func (m *MobaRoomManager) HandleSetPlayerOffline(a *actor.MobaRoomActor, ask *rpcpb.RoomSetPlayerOfflineAsk) (*rpcpb.RoomSetPlayerOfflineAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomSetPlayerOfflineAnswer{Ok: true}, nil
	}
	if _, isSpec := room.Spectators[ask.GetPlayerId()]; isSpec {
		_, _ = m.HandleLeaveLive(a, &rpcpb.RoomLeaveLiveAsk{RoomId: room.RoomID, ViewerPlayerId: ask.GetPlayerId()})
	}
	mem := room.Members[ask.GetPlayerId()]
	if mem != nil && mem.GameNodeID == ask.GetGameNodeId() {
		mem.Online = false
		if room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_WAITING {
			_, _ = m.HandleLeaveRoom(a, &rpcpb.RoomLeaveAsk{RoomId: room.RoomID, PlayerId: ask.GetPlayerId()})
		}
	}
	return &rpcpb.RoomSetPlayerOfflineAnswer{Ok: true}, nil
}

/*
功能: HandleReportLoadPercent 记录并全房广播成员 3D 场景加载进度百分比
*/
func (m *MobaRoomManager) HandleReportLoadPercent(a *actor.MobaRoomActor, ask *rpcpb.RoomReportLoadPercentAsk) (*rpcpb.RoomReportLoadPercentAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomReportLoadPercentAnswer{Ok: false}, nil
	}
	allDone := true
	percents := make([]*clientpb.PlayerLoadPercent, 0, len(room.MemberList))
	if mem := room.Members[ask.GetPlayerId()]; mem != nil {
		mem.LoadPercent = ask.GetPercent()
	}
	for _, pid := range room.MemberList {
		mem := room.Members[pid]
		if mem == nil {
			continue
		}
		p := mem.LoadPercent
		if mem.IsRobot {
			p = 100
		}
		if p < 100 {
			allDone = false
		}
		percents = append(percents, &clientpb.PlayerLoadPercent{PlayerId: pid, Percent: p})
	}
	pushRaw, _ := proto.Marshal(&clientpb.BattlePercentPush{UserPercents: percents, AllUserLoadSuccess: allDone})
	if spec := room.Spectators[ask.GetPlayerId()]; spec != nil {
		commonrpc.PostGame(spec.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: []int64{spec.ViewerPlayerID}, MsgId: int32(clientpb.MsgId_BATTLE_PERCENT_PUSH), Body: pushRaw,
		})
	} else {
		m.broadcastToMembers(room, clientpb.MsgId_BATTLE_PERCENT_PUSH, pushRaw)
	}
	return &rpcpb.RoomReportLoadPercentAnswer{Ok: true}, nil
}

/*
功能: HandleReportStartReady 记录成员加载就绪，全员就绪即启动 50ms 确定性帧同步循环
*/
func (m *MobaRoomManager) HandleReportStartReady(a *actor.MobaRoomActor, ask *rpcpb.RoomReportStartReadyAsk) (*rpcpb.RoomReportStartReadyAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomReportStartReadyAnswer{Ok: false}, nil
	}
	if mem := room.Members[ask.GetPlayerId()]; mem != nil {
		mem.StartReady = true
	}
	if room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_GAMING {
		// 重连或后到玩家直接补发开战信号
		pushRaw, _ := proto.Marshal(&clientpb.BattleStartPush{StartTimeMs: room.BattleStartAtMs, RandomSeed: room.RandomSeed})
		if mem := room.Members[ask.GetPlayerId()]; mem != nil && mem.GameNodeID > 0 {
			commonrpc.PostGame(mem.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
				PlayerIds: []int64{mem.PlayerID}, MsgId: int32(clientpb.MsgId_BATTLE_START_PUSH), Body: pushRaw,
			})
		}
		return &rpcpb.RoomReportStartReadyAnswer{Ok: true}, nil
	}
	if room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_LOADING {
		allReady := true
		for _, mem := range room.Members {
			if mem != nil && !mem.IsRobot && !mem.StartReady {
				allReady = false
				break
			}
		}
		if allReady {
			m.enterBattleGaming(room)
		}
	}
	return &rpcpb.RoomReportStartReadyAnswer{Ok: true}, nil
}

/*
功能: HandleSubmitFrameInput 采集单帧摇杆/技能/道具操作写入当前逻辑帧输入桶
*/
func (m *MobaRoomManager) HandleSubmitFrameInput(a *actor.MobaRoomActor, ask *rpcpb.RoomSubmitFrameInputAsk) (*rpcpb.RoomSubmitFrameInputAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_GAMING {
		return &rpcpb.RoomSubmitFrameInputAnswer{Ok: false}, nil
	}
	fh := &clientpb.FrameHandle{}
	if err := proto.Unmarshal(ask.GetFrameHandleRaw(), fh); err != nil {
		return &rpcpb.RoomSubmitFrameInputAnswer{Ok: false}, nil
	}
	fh.PlayerId = ask.GetPlayerId()
	bucket := room.FrameHistory[room.CurrentFrame]
	if bucket == nil {
		bucket = make(map[int64][]*clientpb.FrameHandle)
		room.FrameHistory[room.CurrentFrame] = bucket
	}
	bucket[ask.GetPlayerId()] = append(bucket[ask.GetPlayerId()], fh)
	return &rpcpb.RoomSubmitFrameInputAnswer{Ok: true}, nil
}

/*
功能: HandleRequestRepairFrame 按每批 100 帧向断线客户端分批推送缺失历史帧桶
*/
func (m *MobaRoomManager) HandleRequestRepairFrame(a *actor.MobaRoomActor, ask *rpcpb.RoomRequestRepairFrameAsk) (*rpcpb.RoomRequestRepairFrameAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomRequestRepairFrameAnswer{Ok: false}, nil
	}
	endFrame := ask.GetEndFrame()
	if endFrame < 0 || endFrame > room.CurrentFrame {
		endFrame = room.CurrentFrame
	}
	startFrame := ask.GetStartFrame()
	if startFrame < 0 {
		startFrame = 0
	}
	if mem := room.Members[ask.GetPlayerId()]; mem != nil {
		mem.RepairActive = true
		mem.RepairNext = startFrame
		mem.RepairEnd = endFrame
	} else if spec := room.Spectators[ask.GetPlayerId()]; spec != nil {
		spec.NextFrame = startFrame
	}
	return &rpcpb.RoomRequestRepairFrameAnswer{Ok: true}, nil
}

/*
功能: HandleFrameTick 50ms 逻辑帧核心驱动（加载超时开战、20fps 帧聚合广播、分批补帧、1s 直播推帧、共识与对局超时结算）
*/
func (m *MobaRoomManager) HandleFrameTick(a *actor.MobaRoomActor, ask *rpcpb.MobaRoomFrameTickAsk) (*rpcpb.MobaRoomFrameTickAnswer, error) {
	room := a.State.Room
	if room == nil || room.Settled {
		return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
	}
	nowMs := ask.GetNowMs()
	if nowMs <= 0 {
		nowMs = clock.NowMillis()
	}

	// 1. 加载超时自动开战
	if room.RoomStatus == clientpb.RoomStatus_ROOM_STATUS_LOADING {
		waitSec := int64(config.Global().StartBattleMaxWaitSec)
		if waitSec <= 0 {
			waitSec = 30
		}
		if nowMs-room.LoadStartAtMs >= waitSec*1000 {
			m.enterBattleGaming(room)
		}
		return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
	}
	if room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_GAMING {
		return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
	}

	// 2. 分批补帧下发
	for _, mem := range room.Members {
		if mem != nil && mem.Online && mem.RepairActive && mem.GameNodeID > 0 {
			m.sendRepairBatch(room, mem)
		}
	}

	// 3. 封装当前帧并按 gameNodeId 聚合广播 BATTLE_FRAME_PUSH
	frameID := room.CurrentFrame
	userMap := toUserFrameMap(room.FrameHistory[frameID])
	frameRaw, _ := proto.Marshal(&clientpb.BattleFramePush{
		Frame:        frameID,
		UserFrameMap: userMap,
	})
	m.broadcastToMembers(room, clientpb.MsgId_BATTLE_FRAME_PUSH, frameRaw)
	room.CurrentFrame++

	// 4. 每 20 帧（1 秒）向直播观战者批量推送增量直播帧
	if room.CurrentFrame%20 == 0 && len(room.Spectators) > 0 {
		m.pushLiveFrames(room)
	}

	// 5. 检查结算等待超时（首个客户端上报后 3 秒）与整局最大时长超时
	if room.FirstOverAtMs > 0 {
		waitSec := int64(config.Global().GameOverMaxWaitResultTime)
		if waitSec <= 0 {
			waitSec = 3
		}
		if nowMs-room.FirstOverAtMs >= waitSec*1000 {
			m.finalizeBattle(a, false)
			return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
		}
	}
	if room.CurrentFrame%100 == 0 {
		maxMin := int64(config.Global().GameOverMs)
		if maxMin <= 0 {
			maxMin = 60
		}
		if nowMs-room.BattleStartAtMs >= maxMin*60*1000 {
			m.finalizeBattle(a, true)
			return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
		}
		m.syncRoomMetaToCenter(room)
	}
	return &rpcpb.MobaRoomFrameTickAnswer{Ok: true}, nil
}

/*
功能: HandleUploadScore 更新房间实时比分并同步中心服目录与在线路由表
*/
func (m *MobaRoomManager) HandleUploadScore(a *actor.MobaRoomActor, ask *rpcpb.RoomUploadScoreAsk) (*rpcpb.RoomUploadScoreAnswer, error) {
	if a.State.Room != nil && ask.GetScoreText() != "" {
		a.State.Room.ScoreText = ask.GetScoreText()
	}
	return &rpcpb.RoomUploadScoreAnswer{Ok: true}, nil
}

/*
功能: HandleGetTeamBarrageInfo 汇总本局双方成员累计收到的直播弹幕统计
*/
func (m *MobaRoomManager) HandleGetTeamBarrageInfo(a *actor.MobaRoomActor, _ *rpcpb.RoomGetTeamBarrageAsk) (*rpcpb.RoomGetTeamBarrageAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomGetTeamBarrageAnswer{ErrorCode: int32(clientpb.ErrorCode_BATTLE_NOT_FOUND)}, nil
	}
	infos := make([]*clientpb.TeamBarrageInfo, 0, len(room.MemberList))
	for _, pid := range room.MemberList {
		if mem := room.Members[pid]; mem != nil {
			infos = append(infos, &clientpb.TeamBarrageInfo{PlayerId: pid, BarrageCount: mem.BarrageCount})
		}
	}
	raw, _ := proto.Marshal(&clientpb.BattleTeamInfoResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, TeamInfos: infos})
	return &rpcpb.RoomGetTeamBarrageAnswer{ErrorCode: 0, TeamInfoRespRaw: raw}, nil
}

/*
功能: HandleReportGameOver 校验客户端共识结算摘要，达成一致后归档战绩并通知 Game 发奖
*/
func (m *MobaRoomManager) HandleReportGameOver(a *actor.MobaRoomActor, ask *rpcpb.RoomReportGameOverAsk) (*rpcpb.RoomReportGameOverAnswer, error) {
	room := a.State.Room
	if room == nil || room.Settled {
		return &rpcpb.RoomReportGameOverAnswer{ErrorCode: int32(clientpb.ErrorCode_BATTLE_ALREADY_OVER)}, nil
	}
	mem := room.Members[ask.GetPlayerId()]
	if mem == nil {
		return &rpcpb.RoomReportGameOverAnswer{ErrorCode: int32(clientpb.ErrorCode_BATTLE_NOT_FOUND)}, nil
	}
	mem.ReportedOver = true
	mem.OverSummary = ask.GetSummaryData()
	mem.OverDetail = ask.GetOtherData()
	if room.FirstOverAtMs == 0 {
		room.FirstOverAtMs = clock.NowMillis()
	}

	reportedCount := 0
	for _, entry := range room.Members {
		if entry != nil && !entry.IsRobot && entry.ReportedOver {
			reportedCount++
		}
	}
	needNum := int(config.Global().OverNum)
	if needNum <= 0 {
		needNum = 2
	}
	humans := room.HumanCount()
	if reportedCount >= humans || reportedCount >= needNum {
		m.finalizeBattle(a, false)
	}
	return &rpcpb.RoomReportGameOverAnswer{ErrorCode: 0}, nil
}

// ==================== 3. 直播观战与房内/战内/弹幕聊天 ====================

func (m *MobaRoomManager) HandleEnterLive(a *actor.MobaRoomActor, ask *rpcpb.RoomEnterLiveAsk) (*rpcpb.RoomEnterLiveAnswer, error) {
	room := a.State.Room
	if room == nil || room.RoomStatus != clientpb.RoomStatus_ROOM_STATUS_GAMING {
		return &rpcpb.RoomEnterLiveAnswer{ErrorCode: int32(clientpb.ErrorCode_LIVE_TARGET_NOT_GAMING)}, nil
	}
	room.Spectators[ask.GetViewerPlayerId()] = &model.LiveSpectatorEntry{
		ViewerPlayerID: ask.GetViewerPlayerId(),
		GameNodeID:     ask.GetViewerGameNodeId(),
		HostPlayerID:   ask.GetHostPlayerId(),
		NextFrame:      0,
	}
	m.notifyHostViewerCount(room, ask.GetHostPlayerId())
	m.syncRoomMetaToCenter(room)
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomEnterLiveAnswer{ErrorCode: 0, RoomInfoRaw: raw}, nil
}

/*
功能: HandleLeaveLive 观众退出直播观战并刷新主播实时观战人数
*/
func (m *MobaRoomManager) HandleLeaveLive(a *actor.MobaRoomActor, ask *rpcpb.RoomLeaveLiveAsk) (*rpcpb.RoomLeaveLiveAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomLeaveLiveAnswer{ErrorCode: 0}, nil
	}
	if spec, ok := room.Spectators[ask.GetViewerPlayerId()]; ok {
		delete(room.Spectators, ask.GetViewerPlayerId())
		m.notifyHostViewerCount(room, spec.HostPlayerID)
		m.syncRoomMetaToCenter(room)
	}
	return &rpcpb.RoomLeaveLiveAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleSendRoomChat 向房间成员或直播间观众广播组队/战内/弹幕聊天消息
*/
func (m *MobaRoomManager) HandleSendRoomChat(a *actor.MobaRoomActor, ask *rpcpb.RoomSendRoomChatAsk) (*rpcpb.RoomSendRoomChatAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomSendRoomChatAnswer{ErrorCode: int32(clientpb.ErrorCode_ROOM_NOT_FOUND)}, nil
	}
	msg := &clientpb.ChatMessage{}
	if err := proto.Unmarshal(ask.GetChatMessageRaw(), msg); err != nil {
		return &rpcpb.RoomSendRoomChatAnswer{ErrorCode: int32(clientpb.ErrorCode_CHAT_CONTENT_INVALID)}, nil
	}
	// 直播弹幕累加主播弹幕计数
	if msg.GetChatRoomType() == clientpb.ChatRoomType_CHAT_ROOM_TYPE_LIVE {
		hostID := msg.GetLiveHostPlayerId()
		if spec := room.Spectators[ask.GetFromPlayerId()]; spec != nil {
			hostID = spec.HostPlayerID
			msg.LiveHostPlayerId = hostID
		}
		if host := room.Members[hostID]; host != nil {
			host.BarrageCount++
		}
	}
	pushRaw, _ := proto.Marshal(&clientpb.ChatMsgPush{RoomMessages: []*clientpb.ChatMessage{msg}})
	// 战内仅友方消息仅发同阵营，其余发全房+观战者
	if msg.GetChatRoomType() == clientpb.ChatRoomType_CHAT_ROOM_TYPE_GAME && msg.GetScopeType() == clientpb.ChatScopeType_CHAT_SCOPE_TEAM {
		if sender := room.Members[ask.GetFromPlayerId()]; sender != nil {
			m.broadcastToTeam(room, sender.TeamType, clientpb.MsgId_CHAT_MSG_PUSH, pushRaw)
			return &rpcpb.RoomSendRoomChatAnswer{ErrorCode: 0}, nil
		}
	}
	m.broadcastToAll(room, clientpb.MsgId_CHAT_MSG_PUSH, pushRaw)
	return &rpcpb.RoomSendRoomChatAnswer{ErrorCode: 0}, nil
}

// ==================== 4. Insight 运维强解与快照 ====================

func (m *MobaRoomManager) HandleForceDissolveRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomForceDissolveAsk) (*rpcpb.RoomForceDissolveAnswer, error) {
	if a.State.Room == nil {
		return &rpcpb.RoomForceDissolveAnswer{Ok: false, Message: "房间不存在"}, nil
	}
	slog.Info("insight force dissolving moba room", "roomId", a.State.Room.RoomID, "operator", ask.GetOperator(), "reason", ask.GetReason())
	m.finalizeBattle(a, true)
	return &rpcpb.RoomForceDissolveAnswer{Ok: true, Message: "已强制解散房间"}, nil
}

/*
功能: HandleGetRoomSnapshot 采集房间实时阵容、状态、当前帧与观战人数快照
*/
func (m *MobaRoomManager) HandleGetRoomSnapshot(a *actor.MobaRoomActor, _ *rpcpb.RoomGetSnapshotAsk) (*rpcpb.RoomGetSnapshotAnswer, error) {
	room := a.State.Room
	if room == nil {
		return &rpcpb.RoomGetSnapshotAnswer{Found: false}, nil
	}
	raw, _ := proto.Marshal(room.BuildRoomInfoProto())
	return &rpcpb.RoomGetSnapshotAnswer{
		Found:          true,
		RoomId:         room.RoomID,
		RoomUuid:       room.RoomUUID,
		RoomStatus:     int32(room.RoomStatus),
		CurrentFrame:   room.CurrentFrame,
		SpectatorCount: int32(len(room.Spectators)),
		ScoreText:      room.ScoreText,
		RoomInfoRaw:    raw,
	}, nil
}

/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (m *MobaRoomManager) HandleShutdown(a *actor.MobaRoomActor) (*rpcpb.MobaRoomShutdownAnswer, error) {
	m.stopFrameTicker(a)
	a.Close()
	return &rpcpb.MobaRoomShutdownAnswer{Ok: true}, nil
}

// ==================== 内部辅助方法 ====================

func (m *MobaRoomManager) addEndpointMember(room *model.MobaRoomModel, ep *rpcpb.RoomPlayerEndpoint, team clientpb.TeamType) {
	if ep == nil || ep.GetPlayerId() == 0 {
		return
	}
	rm := &clientpb.RoomMember{}
	_ = proto.Unmarshal(ep.GetRoomMemberRaw(), rm)
	rm.TeamType = team
	isRobot := rm.GetIsRobot() || ep.GetPlayerId() < 0
	entry := &model.RoomMemberEntry{
		PlayerID:    ep.GetPlayerId(),
		GameNodeID:  ep.GetGameNodeId(),
		TeamType:    team,
		IsRobot:     isRobot,
		Online:      !isRobot,
		MemberProto: rm,
	}
	if _, exists := room.Members[entry.PlayerID]; !exists {
		room.MemberList = append(room.MemberList, entry.PlayerID)
	}
	room.Members[entry.PlayerID] = entry
}

func (m *MobaRoomManager) removeMember(room *model.MobaRoomModel, playerID int64) {
	delete(room.Members, playerID)
	newList := make([]int64, 0, len(room.MemberList))
	for _, pid := range room.MemberList {
		if pid != playerID {
			newList = append(newList, pid)
		}
	}
	room.MemberList = newList
}

func (m *MobaRoomManager) enterBattleGaming(room *model.MobaRoomModel) {
	room.RoomStatus = clientpb.RoomStatus_ROOM_STATUS_GAMING
	room.BattleStartAtMs = clock.NowMillis()
	room.CurrentFrame = 0
	m.syncRoomMetaToCenter(room)
	pushRaw, _ := proto.Marshal(&clientpb.BattleStartPush{StartTimeMs: room.BattleStartAtMs, RandomSeed: room.RandomSeed})
	m.broadcastToAll(room, clientpb.MsgId_BATTLE_START_PUSH, pushRaw)
}

func (m *MobaRoomManager) finalizeBattle(a *actor.MobaRoomActor, isTimeout bool) {
	room := a.State.Room
	if room == nil || room.Settled {
		return
	}
	room.Settled = true
	room.RoomStatus = clientpb.RoomStatus_ROOM_STATUS_GAME_OVER

	// 取首个上报共识摘要与详情 JSON
	var chosenSummary, chosenDetail string
	for _, mem := range room.Members {
		if mem != nil && !mem.IsRobot && mem.OverSummary != "" {
			chosenSummary = mem.OverSummary
			chosenDetail = mem.OverDetail
			break
		}
	}

	battleID, err := m.idService.NextBattleID()
	if err != nil {
		battleID = clock.NowMillis()
	}
	nowMs := clock.NowMillis()
	durMin := int32((nowMs - room.BattleStartAtMs) / 60000)
	if durMin < 1 {
		durMin = 1
	}

	// 写入单文档历史战绩（消除原版 6 倍冗余）
	humanIDs := make([]int64, 0, 6)
	summaries := make([]dbmoba.BattlePlayerSummaryDoc, 0, len(room.MemberList))
	parsedMap := parseSummaryMap(chosenSummary)
	for _, pid := range room.MemberList {
		mem := room.Members[pid]
		if mem == nil {
			continue
		}
		if !mem.IsRobot {
			humanIDs = append(humanIDs, pid)
		}
		ps := parsedMap[pid]
		heroID := int32(1)
		nick := ""
		if mem.MemberProto != nil {
			heroID = mem.MemberProto.GetHeroId()
			nick = mem.MemberProto.GetNickname()
		}
		summaries = append(summaries, dbmoba.BattlePlayerSummaryDoc{
			PlayerID:  pid,
			HeroID:    heroID,
			Nickname:  nick,
			Level:     ps.Level,
			Att:       ps.Att,
			Def:       ps.Def,
			Kills:     ps.Kills,
			Deaths:    ps.Deaths,
			Assists:   ps.Assists,
			IsMvp:     ps.IsMvp,
			Score:     fmt.Sprintf("%.1f", ps.Score),
			IsVictory: ps.IsVictory,
		})
	}
	if mongo.Db.DbHistoryRecord != nil && len(humanIDs) > 0 {
		_, _ = mongo.Db.DbHistoryRecord.Insert(&db.DbHistoryRecord{
			BattleID:   battleID,
			RoomID:     room.RoomID,
			RoomUUID:   room.RoomUUID,
			MatchType:  int32(room.MatchType),
			PlayerIDs:  humanIDs,
			TimeText:   time.UnixMilli(nowMs).Format("2006-01-02 15:04:05"),
			Summaries:  summaries,
			DetailData: chosenDetail,
			CreatedAt:  nowMs,
		})
	}

	// 向每位真人异步回调结算奖励并下发 BATTLE_SETTLE_PUSH
	for _, pid := range humanIDs {
		mem := room.Members[pid]
		if mem == nil || mem.GameNodeID <= 0 {
			continue
		}
		ps := parsedMap[pid]
		rewardCoin := int64(50)
		rewardExp := int32(25)
		if ps.IsVictory {
			rewardCoin = 100
			rewardExp = 50
		}
		commonrpc.PostGame(mem.GameNodeID, rpcpb.GameRpcServiceClient.ApplyBattleSettlement, &rpcpb.GameApplyBattleSettlementAsk{
			PlayerId:          pid,
			BattleId:          battleID,
			IdempotentKey:     fmt.Sprintf("battle:%d:%d", battleID, pid),
			IsVictory:         ps.IsVictory,
			IsMvp:             ps.IsMvp,
			Kills:             ps.Kills,
			Deaths:            ps.Deaths,
			Assists:           ps.Assists,
			RobCartCount:      ps.RobCart,
			ProtectCartCount:  ps.ProtectCart,
			Score:             int32(ps.Score),
			RewardCoin:        rewardCoin,
			RewardExp:         rewardExp,
			BattleDurationMin: durMin,
		})
		pushRaw, _ := proto.Marshal(&clientpb.BattleSettlePush{
			BattleId:      battleID,
			IsTimeoutOver: isTimeout,
			IsVictory:     ps.IsVictory,
			RewardCoin:    rewardCoin,
			RewardExp:     rewardExp,
			SummaryData:   chosenSummary,
			OtherData:     chosenDetail,
		})
		commonrpc.PostGame(mem.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: []int64{pid}, MsgId: int32(clientpb.MsgId_BATTLE_SETTLE_PUSH), Body: pushRaw,
		})
	}

	m.destroyRoom(a, "settled")
}

func (m *MobaRoomManager) destroyRoom(a *actor.MobaRoomActor, reason string) {
	room := a.State.Room
	m.stopFrameTicker(a)
	if room != nil {
		for _, mem := range room.Members {
			if mem != nil && !mem.IsRobot && mem.GameNodeID > 0 {
				commonrpc.PostGame(mem.GameNodeID, rpcpb.GameRpcServiceClient.NotifyRoomEnded, &rpcpb.GameNotifyRoomEndedAsk{
					PlayerId: mem.PlayerID, RoomId: room.RoomID, IsLive: false, Reason: reason,
				})
			}
		}
		for _, spec := range room.Spectators {
			if spec != nil && spec.GameNodeID > 0 {
				commonrpc.PostGame(spec.GameNodeID, rpcpb.GameRpcServiceClient.NotifyRoomEnded, &rpcpb.GameNotifyRoomEndedAsk{
					PlayerId: spec.ViewerPlayerID, RoomId: room.RoomID, IsLive: true, Reason: reason,
				})
			}
		}
		commonrpc.PostCenter(rpcpb.CenterRpcServiceClient.ReleaseRoomRoute, &rpcpb.CenterReleaseRoomRouteAsk{
			RoomId: room.RoomID, RoomUuid: room.RoomUUID, RoomNodeId: m.appConfig.Node.ID,
		})
	}
	a.Close()
}

func (m *MobaRoomManager) startFrameTicker(a *actor.MobaRoomActor) {
	if a.State.StopCh != nil {
		return
	}
	stopCh := make(chan struct{})
	a.State.StopCh = stopCh
	roomID := a.ID.RoomID
	intervalMs := int64(config.Global().BattleFrameIntervalMs)
	if intervalMs <= 0 {
		intervalMs = 50
	}
	a.OnClose(func() { m.stopFrameTicker(a) })
	go func() {
		ticker := time.NewTicker(time.Duration(intervalMs) * time.Millisecond)
		defer ticker.Stop()
		for {
			select {
			case <-stopCh:
				return
			case <-ticker.C:
				if !commonactor.HasDefaultActorManager() {
					return
				}
				_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: roomID}, &rpcpb.MobaRoomFrameTickAsk{NowMs: clock.NowMillis()})
			}
		}
	}()
}

func (m *MobaRoomManager) stopFrameTicker(a *actor.MobaRoomActor) {
	if a.State.StopCh != nil {
		select {
		case <-a.State.StopCh:
		default:
			close(a.State.StopCh)
		}
		a.State.StopCh = nil
	}
}

func (m *MobaRoomManager) sendRepairBatch(room *model.MobaRoomModel, mem *model.RoomMemberEntry) {
	end := mem.RepairEnd
	if end > room.CurrentFrame {
		end = room.CurrentFrame
	}
	batchEnd := mem.RepairNext + define.MobaRepairBatchSize - 1
	if batchEnd > end {
		batchEnd = end
	}
	buckets := make([]*clientpb.FrameBucket, 0, batchEnd-mem.RepairNext+1)
	for f := mem.RepairNext; f <= batchEnd; f++ {
		buckets = append(buckets, &clientpb.FrameBucket{
			Frame:        f,
			UserFrameMap: toUserFrameMap(room.FrameHistory[f]),
		})
	}
	finished := batchEnd >= end
	mem.RepairNext = batchEnd + 1
	if finished {
		mem.RepairActive = false
	}
	raw, _ := proto.Marshal(&clientpb.BattleRepairFramePush{Frames: buckets, IsFinished: finished})
	commonrpc.PostGame(mem.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
		PlayerIds: []int64{mem.PlayerID}, MsgId: int32(clientpb.MsgId_BATTLE_REPAIR_FRAME_PUSH), Body: raw,
	})
}

func (m *MobaRoomManager) pushLiveFrames(room *model.MobaRoomModel) {
	for _, spec := range room.Spectators {
		if spec == nil || spec.GameNodeID <= 0 || spec.NextFrame >= room.CurrentFrame {
			continue
		}
		end := spec.NextFrame + define.MobaRepairBatchSize - 1
		if end >= room.CurrentFrame {
			end = room.CurrentFrame - 1
		}
		buckets := make([]*clientpb.FrameBucket, 0, end-spec.NextFrame+1)
		for f := spec.NextFrame; f <= end; f++ {
			buckets = append(buckets, &clientpb.FrameBucket{Frame: f, UserFrameMap: toUserFrameMap(room.FrameHistory[f])})
		}
		spec.NextFrame = end + 1
		raw, _ := proto.Marshal(&clientpb.LiveFramePush{Frames: buckets})
		commonrpc.PostGame(spec.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: []int64{spec.ViewerPlayerID}, MsgId: int32(clientpb.MsgId_LIVE_FRAME_PUSH), Body: raw,
		})
	}
}

func (m *MobaRoomManager) notifyHostViewerCount(room *model.MobaRoomModel, hostID int64) {
	host := room.Members[hostID]
	if host == nil || host.IsRobot || host.GameNodeID <= 0 {
		return
	}
	raw, _ := proto.Marshal(&clientpb.LiveViewerCountPush{LiveFansCount: room.HostSpectatorCount(hostID)})
	commonrpc.PostGame(host.GameNodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
		PlayerIds: []int64{hostID}, MsgId: int32(clientpb.MsgId_LIVE_VIEWER_COUNT_PUSH), Body: raw,
	})
}

func (m *MobaRoomManager) broadcastRoomState(room *model.MobaRoomModel, notice string) {
	raw, _ := proto.Marshal(&clientpb.RoomStatePush{Room: room.BuildRoomInfoProto(), Notice: notice})
	m.broadcastToMembers(room, clientpb.MsgId_ROOM_STATE_PUSH, raw)
}

func (m *MobaRoomManager) broadcastMatchSuccess(room *model.MobaRoomModel, clearCache bool) {
	raw, _ := proto.Marshal(&clientpb.MatchSuccessPush{Room: room.BuildRoomInfoProto(), ClearLocalFrameCache: clearCache})
	m.broadcastToMembers(room, clientpb.MsgId_MATCH_SUCCESS_PUSH, raw)
}

func (m *MobaRoomManager) broadcastToMembers(room *model.MobaRoomModel, msgID clientpb.MsgId, body []byte) {
	byNode := make(map[int32][]int64, 4)
	for _, mem := range room.Members {
		if mem != nil && !mem.IsRobot && mem.Online && mem.GameNodeID > 0 {
			byNode[mem.GameNodeID] = append(byNode[mem.GameNodeID], mem.PlayerID)
		}
	}
	for nodeID, pids := range byNode {
		commonrpc.PostGame(nodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: pids, MsgId: int32(msgID), Body: body,
		})
	}
}

func (m *MobaRoomManager) broadcastToTeam(room *model.MobaRoomModel, team clientpb.TeamType, msgID clientpb.MsgId, body []byte) {
	byNode := make(map[int32][]int64, 4)
	for _, mem := range room.Members {
		if mem != nil && !mem.IsRobot && mem.Online && mem.GameNodeID > 0 && mem.TeamType == team {
			byNode[mem.GameNodeID] = append(byNode[mem.GameNodeID], mem.PlayerID)
		}
	}
	for nodeID, pids := range byNode {
		commonrpc.PostGame(nodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: pids, MsgId: int32(msgID), Body: body,
		})
	}
}

func (m *MobaRoomManager) broadcastToAll(room *model.MobaRoomModel, msgID clientpb.MsgId, body []byte) {
	byNode := make(map[int32][]int64, 4)
	for _, mem := range room.Members {
		if mem != nil && !mem.IsRobot && mem.Online && mem.GameNodeID > 0 {
			byNode[mem.GameNodeID] = append(byNode[mem.GameNodeID], mem.PlayerID)
		}
	}
	for _, spec := range room.Spectators {
		if spec != nil && spec.GameNodeID > 0 {
			byNode[spec.GameNodeID] = append(byNode[spec.GameNodeID], spec.ViewerPlayerID)
		}
	}
	for nodeID, pids := range byNode {
		commonrpc.PostGame(nodeID, rpcpb.GameRpcServiceClient.PushClientMsg, &rpcpb.GamePushClientMsgAsk{
			PlayerIds: pids, MsgId: int32(msgID), Body: body,
		})
	}
}

func (m *MobaRoomManager) syncRoomMetaToCenter(room *model.MobaRoomModel) {
	memberIDs := make([]int64, 0, len(room.MemberList))
	for _, pid := range room.MemberList {
		if pid > 0 {
			memberIDs = append(memberIDs, pid)
		}
	}
	commonrpc.PostCenter(rpcpb.CenterRpcServiceClient.UpdateRoomMeta, &rpcpb.CenterUpdateRoomMetaAsk{
		RoomId:          room.RoomID,
		RoomUuid:        room.RoomUUID,
		OwnerId:         room.OwnerID,
		MatchType:       int32(room.MatchType),
		RoomStatus:      int32(room.RoomStatus),
		MemberCount:     int32(len(room.Members)),
		SpectatorCount:  int32(len(room.Spectators)),
		CurrentFrame:    room.CurrentFrame,
		ScoreText:       room.ScoreText,
		MemberPlayerIds: memberIDs,
	})
}

func toUserFrameMap(src map[int64][]*clientpb.FrameHandle) map[int64]*clientpb.UserFrameHandle {
	if len(src) == 0 {
		return nil
	}
	out := make(map[int64]*clientpb.UserFrameHandle, len(src))
	for pid, list := range src {
		out[pid] = &clientpb.UserFrameHandle{FrameHandles: list}
	}
	return out
}

type parsedPlayerSummary struct {
	PlayerID    int64   `json:"userId"`
	Level       int32   `json:"level"`
	Att         string  `json:"att"`
	Def         string  `json:"def"`
	Kills       int32   `json:"renTou"`
	Deaths      int32   `json:"zhenWang"`
	Assists     int32   `json:"zhuGong"`
	RobCart     int32   `json:"robbingCartCount"`
	ProtectCart int32   `json:"cartSuccessCount"`
	IsMvp       bool    `json:"isMvp"`
	Score       float64 `json:"score"`
	IsVictory   bool    `json:"isVictory"`
}

func parseSummaryMap(raw string) map[int64]parsedPlayerSummary {
	out := make(map[int64]parsedPlayerSummary)
	if raw == "" {
		return out
	}
	var list []parsedPlayerSummary
	if json.Unmarshal([]byte(raw), &list) == nil {
		for _, item := range list {
			out[item.PlayerID] = item
		}
	}
	return out
}
