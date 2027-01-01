package rpc

import (
	"context"

	"google.golang.org/grpc"

	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/room/modules/moba"
)

/*
Room 节点对外 gRPC 服务实现（承接 Game / Center / Insight 组队、匹配、50ms 帧同步、直播与强解请求）
*/
type RoomRpcImpl struct {
	rpcpb.UnimplementedRoomRpcServiceServer
	roomService *moba.MobaRoomService `inject:""`
}

/*
功能: RegisterGRPC 将本节点 gRPC 服务实现注册到公用 grpc.Server
*/
func (r *RoomRpcImpl) RegisterGRPC(grpcServer *grpc.Server) {
	rpcpb.RegisterRoomRpcServiceServer(grpcServer, r)
}

/*
功能: CreateTeamRoom 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），创建好友组队房间并设置房主
*/
func (r *RoomRpcImpl) CreateTeamRoom(_ context.Context, ask *rpcpb.RoomCreateTeamAsk) (*rpcpb.RoomCreateTeamAnswer, error) {
	return r.roomService.CallCreateTeamRoom(ask)
}
/*
功能: CreateMatchRoom 接收跨节点 gRPC 请求（Center.MatchActor -> Room.MobaRoomActor），创建 3v3 匹配战斗房并注入红蓝阵容
*/
func (r *RoomRpcImpl) CreateMatchRoom(_ context.Context, ask *rpcpb.RoomCreateMatchAsk) (*rpcpb.RoomCreateMatchAnswer, error) {
	return r.roomService.CallCreateMatchRoom(ask)
}
/*
功能: CompleteTeamRoomMatch 接收跨节点 gRPC 请求（Center.MatchActor -> Room.MobaRoomActor），将好友组队房补齐 6 人并切入加载阶段
*/
func (r *RoomRpcImpl) CompleteTeamRoomMatch(_ context.Context, ask *rpcpb.RoomCompleteTeamMatchAsk) (*rpcpb.RoomCompleteTeamMatchAnswer, error) {
	return r.roomService.CallCompleteTeamRoomMatch(ask)
}
/*
功能: GetRoomInfo 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），查询当前房间成员与状态快照
*/
func (r *RoomRpcImpl) GetRoomInfo(_ context.Context, ask *rpcpb.RoomGetInfoAsk) (*rpcpb.RoomGetInfoAnswer, error) {
	return r.roomService.CallGetRoomInfo(ask)
}
/*
功能: InviteMember 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），校验房主权限并发起好友组队邀请
*/
func (r *RoomRpcImpl) InviteMember(_ context.Context, ask *rpcpb.RoomInviteMemberAsk) (*rpcpb.RoomInviteMemberAnswer, error) {
	return r.roomService.CallInviteMember(ask)
}
/*
功能: ReplyInvite 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），被邀玩家同意或拒绝好友组队邀请
*/
func (r *RoomRpcImpl) ReplyInvite(_ context.Context, ask *rpcpb.RoomReplyInviteAsk) (*rpcpb.RoomReplyInviteAnswer, error) {
	return r.roomService.CallReplyInvite(ask)
}
/*
功能: ApplyJoinRoom 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），提交玩家加入组队房间申请
*/
func (r *RoomRpcImpl) ApplyJoinRoom(_ context.Context, ask *rpcpb.RoomApplyJoinAsk) (*rpcpb.RoomApplyJoinAnswer, error) {
	return r.roomService.CallApplyJoinRoom(ask)
}
/*
功能: ReplyApplyJoin 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），房主同意或拒绝玩家的入房申请
*/
func (r *RoomRpcImpl) ReplyApplyJoin(_ context.Context, ask *rpcpb.RoomReplyApplyJoinAsk) (*rpcpb.RoomReplyApplyJoinAnswer, error) {
	return r.roomService.CallReplyApplyJoin(ask)
}
/*
功能: KickMember 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），房主移出指定成员并通知被踢玩家
*/
func (r *RoomRpcImpl) KickMember(_ context.Context, ask *rpcpb.RoomKickMemberAsk) (*rpcpb.RoomKickMemberAnswer, error) {
	return r.roomService.CallKickMember(ask)
}
/*
功能: LeaveRoom 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），成员退出组队房间（房主离开顺延或解散）
*/
func (r *RoomRpcImpl) LeaveRoom(_ context.Context, ask *rpcpb.RoomLeaveAsk) (*rpcpb.RoomLeaveAnswer, error) {
	return r.roomService.CallLeaveRoom(ask)
}
/*
功能: StartTeamGame 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），房主发起开局（满员进加载，未满送匹配池）
*/
func (r *RoomRpcImpl) StartTeamGame(_ context.Context, ask *rpcpb.RoomStartTeamGameAsk) (*rpcpb.RoomStartTeamGameAnswer, error) {
	return r.roomService.CallStartTeamGame(ask)
}
/*
功能: ReconnectBattle 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），玩家断线重连恢复对局房间快照与游戏服路由
*/
func (r *RoomRpcImpl) ReconnectBattle(_ context.Context, ask *rpcpb.RoomReconnectBattleAsk) (*rpcpb.RoomReconnectBattleAnswer, error) {
	return r.roomService.CallReconnectBattle(ask)
}
/*
功能: SetPlayerOffline 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），同步玩家离线状态并在等待房自动移出
*/
func (r *RoomRpcImpl) SetPlayerOffline(_ context.Context, ask *rpcpb.RoomSetPlayerOfflineAsk) (*rpcpb.RoomSetPlayerOfflineAnswer, error) {
	return r.roomService.CallSetPlayerOffline(ask)
}
/*
功能: ReportLoadPercent 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），异步上报客户端 3D 场景加载进度百分比
*/
func (r *RoomRpcImpl) ReportLoadPercent(_ context.Context, ask *rpcpb.RoomReportLoadPercentAsk) (*rpcpb.RoomReportLoadPercentAnswer, error) {
	r.roomService.PostLoadPercent(ask)
	return &rpcpb.RoomReportLoadPercentAnswer{Ok: true}, nil
}
/*
功能: ReportStartBattleReady 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），异步上报客户端加载完成等待同步开战
*/
func (r *RoomRpcImpl) ReportStartBattleReady(_ context.Context, ask *rpcpb.RoomReportStartReadyAsk) (*rpcpb.RoomReportStartReadyAnswer, error) {
	r.roomService.PostStartReady(ask)
	return &rpcpb.RoomReportStartReadyAnswer{Ok: true}, nil
}
/*
功能: SubmitFrameInput 接收跨节点高频 gRPC 请求（Game -> Room.MobaRoomActor），异步投递单帧摇杆/技能/道具输入至当前帧桶
*/
func (r *RoomRpcImpl) SubmitFrameInput(_ context.Context, ask *rpcpb.RoomSubmitFrameInputAsk) (*rpcpb.RoomSubmitFrameInputAnswer, error) {
	r.roomService.PostFrameInput(ask)
	return &rpcpb.RoomSubmitFrameInputAnswer{Ok: true}, nil
}
/*
功能: RequestRepairFrame 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），异步拉取断线缺失的历史逻辑帧批次
*/
func (r *RoomRpcImpl) RequestRepairFrame(_ context.Context, ask *rpcpb.RoomRequestRepairFrameAsk) (*rpcpb.RoomRequestRepairFrameAnswer, error) {
	r.roomService.PostRepairFrame(ask)
	return &rpcpb.RoomRequestRepairFrameAnswer{Ok: true}, nil
}
/*
功能: UploadScore 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），异步上报战内红蓝双方实时比分文案
*/
func (r *RoomRpcImpl) UploadScore(_ context.Context, ask *rpcpb.RoomUploadScoreAsk) (*rpcpb.RoomUploadScoreAnswer, error) {
	r.roomService.PostUploadScore(ask)
	return &rpcpb.RoomUploadScoreAnswer{Ok: true}, nil
}
/*
功能: GetTeamBarrageInfo 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），查询对局双方阵营成员累计弹幕数
*/
func (r *RoomRpcImpl) GetTeamBarrageInfo(_ context.Context, ask *rpcpb.RoomGetTeamBarrageAsk) (*rpcpb.RoomGetTeamBarrageAnswer, error) {
	return r.roomService.CallGetTeamBarrageInfo(ask)
}
/*
功能: ReportGameOver 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），提交客户端对局结束摘要以触发服务端共识结算
*/
func (r *RoomRpcImpl) ReportGameOver(_ context.Context, ask *rpcpb.RoomReportGameOverAsk) (*rpcpb.RoomReportGameOverAnswer, error) {
	return r.roomService.CallReportGameOver(ask)
}
/*
功能: EnterLive 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），观众加入对局直播观战并拉取历史帧
*/
func (r *RoomRpcImpl) EnterLive(_ context.Context, ask *rpcpb.RoomEnterLiveAsk) (*rpcpb.RoomEnterLiveAnswer, error) {
	return r.roomService.CallEnterLive(ask)
}
/*
功能: LeaveLive 接收跨节点 gRPC 请求（Game.PlayerActor -> Room.MobaRoomActor），观众退出直播观战并刷新观战人数
*/
func (r *RoomRpcImpl) LeaveLive(_ context.Context, ask *rpcpb.RoomLeaveLiveAsk) (*rpcpb.RoomLeaveLiveAnswer, error) {
	return r.roomService.CallLeaveLive(ask)
}
/*
功能: SendRoomChat 接收跨节点 gRPC 请求（Game -> Room.MobaRoomActor），转发组队聊天、战内快捷聊天与直播间弹幕
*/
func (r *RoomRpcImpl) SendRoomChat(_ context.Context, ask *rpcpb.RoomSendRoomChatAsk) (*rpcpb.RoomSendRoomChatAnswer, error) {
	return r.roomService.CallSendRoomChat(ask)
}
/*
功能: ForceDissolveRoom 接收运维后台 gRPC 请求（Insight -> Room.MobaRoomActor），强制解散房间并释放成员占用
*/
func (r *RoomRpcImpl) ForceDissolveRoom(_ context.Context, ask *rpcpb.RoomForceDissolveAsk) (*rpcpb.RoomForceDissolveAnswer, error) {
	return r.roomService.CallForceDissolveRoom(ask)
}
/*
功能: GetRoomSnapshot 接收运维后台 gRPC 请求（Insight -> Room.MobaRoomActor），获取房间阵容、帧号与观战人数实时快照
*/
func (r *RoomRpcImpl) GetRoomSnapshot(_ context.Context, ask *rpcpb.RoomGetSnapshotAsk) (*rpcpb.RoomGetSnapshotAnswer, error) {
	return r.roomService.CallGetRoomSnapshot(ask)
}
