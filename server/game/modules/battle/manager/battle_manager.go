package manager

import (
	"google.golang.org/protobuf/proto"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
3v3 帧同步战斗与直播观战代理管理器（运行于 PlayerActor 内，高频上行采用无阻塞 PostRoom 转发至 MobaRoomActor）
*/
type BattleManager struct {
	appConfig     *config.AppConfig     `inject:""` //获取当前 Game 节点 ID 供直播观战帧回传路由
	playerService *player.PlayerService `inject:""` //提供玩家状态维护与客户端协议发包能力
}

/*
功能: HandleBattlePercent 异步上报客户端 3D 战斗场景加载进度百分比至 MobaRoomActor
*/
func (m *BattleManager) HandleBattlePercent(a *playeractor.PlayerActor, req *clientpb.BattlePercentReq) {
	roomID, nodeID := m.resolveBattleOrLiveRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		return
	}
	rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.ReportLoadPercent, &rpcpb.RoomReportLoadPercentAsk{
		RoomId:   roomID,
		PlayerId: a.State.Player.Doc.PlayerID,
		Percent:  req.GetPercent(),
	})
}

/*
功能: HandleBattleStartReady 上报客户端加载完成就绪状态等待全员开战
*/
func (m *BattleManager) HandleBattleStartReady(a *playeractor.PlayerActor, _ *clientpb.BattleStartReadyReq) {
	roomID, nodeID := m.resolveBattleOrLiveRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		return
	}
	rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.ReportStartBattleReady, &rpcpb.RoomReportStartReadyAsk{
		RoomId:   roomID,
		PlayerId: a.State.Player.Doc.PlayerID,
	})
}

/*
功能: HandleBattleFrameInput 将玩家本帧摇杆/技能/道具操作异步转发至所属 MobaRoomActor
*/
func (m *BattleManager) HandleBattleFrameInput(a *playeractor.PlayerActor, req *clientpb.BattleFrameInputReq) {
	roomID, nodeID := m.resolveBattleRoom(a)
	if roomID <= 0 || nodeID <= 0 || req.GetFrameHandle() == nil {
		return
	}
	fh := req.GetFrameHandle()
	fh.PlayerId = a.State.Player.Doc.PlayerID
	raw, _ := proto.Marshal(fh)
	// 高频 20fps 帧输入采用异步保序 PostRoom，零阻塞 PlayerActor
	rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.SubmitFrameInput, &rpcpb.RoomSubmitFrameInputAsk{
		RoomId:         roomID,
		PlayerId:       a.State.Player.Doc.PlayerID,
		FrameHandleRaw: raw,
	})
}

/*
功能: HandleBattleRepairFrame 向 MobaRoomActor 异步请求补发缺失的历史逻辑帧
*/
func (m *BattleManager) HandleBattleRepairFrame(a *playeractor.PlayerActor, req *clientpb.BattleRepairFrameReq) {
	roomID, nodeID := m.resolveBattleOrLiveRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		return
	}
	rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.RequestRepairFrame, &rpcpb.RoomRequestRepairFrameAsk{
		RoomId:     roomID,
		PlayerId:   a.State.Player.Doc.PlayerID,
		StartFrame: req.GetStartFrame(),
		EndFrame:   req.GetEndFrame(),
	})
}

/*
功能: HandleBattleUploadScore 上报战内红蓝实时比分文案至 MobaRoomActor
*/
func (m *BattleManager) HandleBattleUploadScore(a *playeractor.PlayerActor, req *clientpb.BattleUploadScoreReq) {
	roomID, nodeID := m.resolveBattleRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		return
	}
	rpc.PostRoom(nodeID, rpcpb.RoomRpcServiceClient.UploadScore, &rpcpb.RoomUploadScoreAsk{
		RoomId:    roomID,
		PlayerId:  a.State.Player.Doc.PlayerID,
		ScoreText: req.GetScoreText(),
	})
}

/*
功能: HandleBattleTeamInfo 向 MobaRoomActor 查询本局双方成员累计弹幕统计
*/
func (m *BattleManager) HandleBattleTeamInfo(a *playeractor.PlayerActor, _ *clientpb.BattleTeamInfoReq) {
	roomID, nodeID := m.resolveBattleOrLiveRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BATTLE_TEAM_INFO_RESP, &clientpb.BattleTeamInfoResp{Code: clientpb.ErrorCode_BATTLE_NOT_FOUND})
		return
	}
	ans, err := rpc.CallRoom(nodeID, rpcpb.RoomRpcServiceClient.GetTeamBarrageInfo, &rpcpb.RoomGetTeamBarrageAsk{
		RoomId:   roomID,
		PlayerId: a.State.Player.Doc.PlayerID,
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BATTLE_TEAM_INFO_RESP, &clientpb.BattleTeamInfoResp{Code: clientpb.ErrorCode_BATTLE_NOT_FOUND})
		return
	}
	resp := &clientpb.BattleTeamInfoResp{}
	_ = proto.Unmarshal(ans.GetTeamInfoRespRaw(), resp)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BATTLE_TEAM_INFO_RESP, resp)
}

/*
功能: HandleBattleGameOver 提交对局结束摘要与详情至 MobaRoomActor 触发共识结算
*/
func (m *BattleManager) HandleBattleGameOver(a *playeractor.PlayerActor, req *clientpb.BattleGameOverReq) {
	roomID, nodeID := m.resolveBattleRoom(a)
	if roomID <= 0 || nodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BATTLE_GAME_OVER_RESP, &clientpb.BattleGameOverResp{Code: clientpb.ErrorCode_BATTLE_NOT_FOUND})
		return
	}
	ans, err := rpc.CallRoom(nodeID, rpcpb.RoomRpcServiceClient.ReportGameOver, &rpcpb.RoomReportGameOverAsk{
		RoomId:      roomID,
		PlayerId:    a.State.Player.Doc.PlayerID,
		SummaryData: req.GetSummaryData(),
		OtherData:   req.GetOtherData(),
	})
	code := clientpb.ErrorCode_ERROR_CODE_OK
	if err != nil || ans == nil {
		code = clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
	} else {
		code = clientpb.ErrorCode(ans.GetErrorCode())
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BATTLE_GAME_OVER_RESP, &clientpb.BattleGameOverResp{Code: code})
}

/*
功能: HandleLiveEnter 反查主播所在战斗房并加入该房间直播观战
*/
func (m *BattleManager) HandleLiveEnter(a *playeractor.PlayerActor, req *clientpb.LiveEnterReq) {
	pModel := a.State.Player
	if pModel.LiveRoomID > 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_ENTER_RESP, &clientpb.LiveEnterResp{Code: clientpb.ErrorCode_LIVE_ALREADY_WATCHING})
		return
	}
	qAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryPlayerRoomRoute, &rpcpb.CenterQueryPlayerRoomAsk{PlayerId: req.GetTargetPlayerId()})
	if err != nil || qAns == nil || !qAns.GetFound() {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_ENTER_RESP, &clientpb.LiveEnterResp{Code: clientpb.ErrorCode_LIVE_TARGET_NOT_GAMING})
		return
	}
	ans, err := rpc.CallRoom(qAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.EnterLive, &rpcpb.RoomEnterLiveAsk{
		RoomId:           qAns.GetRoomId(),
		ViewerPlayerId:   pModel.Doc.PlayerID,
		ViewerGameNodeId: m.appConfig.Node.ID,
		HostPlayerId:     req.GetTargetPlayerId(),
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		code := clientpb.ErrorCode_LIVE_TARGET_NOT_GAMING
		if ans != nil && ans.GetErrorCode() != 0 {
			code = clientpb.ErrorCode(ans.GetErrorCode())
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_ENTER_RESP, &clientpb.LiveEnterResp{Code: code})
		return
	}
	pModel.LiveRoomID = qAns.GetRoomId()
	pModel.LiveRoomNodeID = qAns.GetRoomNodeId()
	pModel.LiveHostPlayerID = req.GetTargetPlayerId()
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_LIVE
	roomPb := &clientpb.RoomInfo{}
	_ = proto.Unmarshal(ans.GetRoomInfoRaw(), roomPb)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_ENTER_RESP, &clientpb.LiveEnterResp{
		Code:         clientpb.ErrorCode_ERROR_CODE_OK,
		Room:         roomPb,
		HostPlayerId: req.GetTargetPlayerId(),
	})
}

/*
功能: HandleLiveLeave 通知所观战房间退出直播并重置大厅空闲状态
*/
func (m *BattleManager) HandleLiveLeave(a *playeractor.PlayerActor, _ *clientpb.LiveLeaveReq) {
	pModel := a.State.Player
	if pModel.LiveRoomID <= 0 || pModel.LiveRoomNodeID <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_LEAVE_RESP, &clientpb.LiveLeaveResp{Code: clientpb.ErrorCode_LIVE_NOT_WATCHING})
		return
	}
	rpc.PostRoom(pModel.LiveRoomNodeID, rpcpb.RoomRpcServiceClient.LeaveLive, &rpcpb.RoomLeaveLiveAsk{
		RoomId:         pModel.LiveRoomID,
		ViewerPlayerId: pModel.Doc.PlayerID,
	})
	pModel.LiveRoomID = 0
	pModel.LiveRoomNodeID = 0
	pModel.LiveHostPlayerID = 0
	pModel.UserStatus = clientpb.UserStatus_USER_STATUS_NORMAL
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_LIVE_LEAVE_RESP, &clientpb.LiveLeaveResp{Code: clientpb.ErrorCode_ERROR_CODE_OK})
}


/*
功能: resolveBattleRoom 解析玩家当前战斗房间 ID 与承载 Room 节点（本地缓存未命中时向 Center 反查）
*/
func (m *BattleManager) resolveBattleRoom(a *playeractor.PlayerActor) (int64, int32) {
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
func (m *BattleManager) resolveBattleOrLiveRoom(a *playeractor.PlayerActor) (int64, int32) {
	if a.State.Player.LiveRoomID > 0 && a.State.Player.LiveRoomNodeID > 0 {
		return a.State.Player.LiveRoomID, a.State.Player.LiveRoomNodeID
	}
	return m.resolveBattleRoom(a)
}
