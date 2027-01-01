package moba

import (
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/room/modules/moba/actor"
	"simplegoactor/server/room/modules/moba/manager"
)

/*
Room 节点 3v3 房间与帧同步业务门面服务（封装 MobaRoomActor 的 Call/Post 邮箱投递与生命周期管理）
*/
type MobaRoomService struct {
	roomMgr *manager.MobaRoomManager `inject:""`
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (s *MobaRoomService) Name() string { return "MobaRoomService" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (s *MobaRoomService) Order() int   { return di.OrderBusiness }
/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (s *MobaRoomService) Init() error  { return nil }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (s *MobaRoomService) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (s *MobaRoomService) Stop() error {
	return commonactor.FinalizeProto[actor.MobaRoomActorID](&rpcpb.MobaRoomShutdownAsk{})
}

/*
功能: CallCreateTeamRoom 向目标单写者 Actor 同步投递邮箱调用：创建好友组队房间并将房主加入蓝方阵营
*/
func (s *MobaRoomService) CallCreateTeamRoom(ask *rpcpb.RoomCreateTeamAsk) (*rpcpb.RoomCreateTeamAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomCreateTeamAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallCreateMatchRoom 向目标单写者 Actor 同步投递邮箱调用：初始化 3v3 匹配战斗房间并向双方推送匹配成功
*/
func (s *MobaRoomService) CallCreateMatchRoom(ask *rpcpb.RoomCreateMatchAsk) (*rpcpb.RoomCreateMatchAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomCreateMatchAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallCompleteTeamRoomMatch 向目标单写者 Actor 同步投递邮箱调用：将好友组队房补齐至 6 人阵容并切入场景加载阶段
*/
func (s *MobaRoomService) CallCompleteTeamRoomMatch(ask *rpcpb.RoomCompleteTeamMatchAsk) (*rpcpb.RoomCompleteTeamMatchAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomCompleteTeamMatchAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallGetRoomInfo 向目标单写者 Actor 同步投递邮箱调用：查询玩家当前所在房间的全量成员与状态快照
*/
func (s *MobaRoomService) CallGetRoomInfo(ask *rpcpb.RoomGetInfoAsk) (*rpcpb.RoomGetInfoAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomGetInfoAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallInviteMember 向目标单写者 Actor 同步投递邮箱调用：校验房主权限并生成组队邀请通知转发目标在线好友
*/
func (s *MobaRoomService) CallInviteMember(ask *rpcpb.RoomInviteMemberAsk) (*rpcpb.RoomInviteMemberAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomInviteMemberAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallReplyInvite 向目标单写者 Actor 同步投递邮箱调用：处理被邀好友回复加入组队房间并广播成员变更
*/
func (s *MobaRoomService) CallReplyInvite(ask *rpcpb.RoomReplyInviteAsk) (*rpcpb.RoomReplyInviteAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomReplyInviteAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallApplyJoinRoom 向目标单写者 Actor 同步投递邮箱调用：处理玩家申请加入组队房间并向房主转发审批推送
*/
func (s *MobaRoomService) CallApplyJoinRoom(ask *rpcpb.RoomApplyJoinAsk) (*rpcpb.RoomApplyJoinAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomApplyJoinAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallReplyApplyJoin 向目标单写者 Actor 同步投递邮箱调用：处理房主审批入房申请并广播最新房间成员列表
*/
func (s *MobaRoomService) CallReplyApplyJoin(ask *rpcpb.RoomReplyApplyJoinAsk) (*rpcpb.RoomReplyApplyJoinAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomReplyApplyJoinAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallKickMember 向目标单写者 Actor 同步投递邮箱调用：房主将指定成员移出组队房间并推送被踢通知
*/
func (s *MobaRoomService) CallKickMember(ask *rpcpb.RoomKickMemberAsk) (*rpcpb.RoomKickMemberAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomKickMemberAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallLeaveRoom 向目标单写者 Actor 同步投递邮箱调用：成员退出组队房间并在房主离房时顺延房主或解散房间
*/
func (s *MobaRoomService) CallLeaveRoom(ask *rpcpb.RoomLeaveAsk) (*rpcpb.RoomLeaveAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomLeaveAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallStartTeamGame 向目标单写者 Actor 同步投递邮箱调用：房主点击开局：满员直接进加载同步，未满送中心服匹配池补人
*/
func (s *MobaRoomService) CallStartTeamGame(ask *rpcpb.RoomStartTeamGameAsk) (*rpcpb.RoomStartTeamGameAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomStartTeamGameAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallReconnectBattle 向目标单写者 Actor 同步投递邮箱调用：恢复进行中 3v3 对局房间快照、同步 GameNodeID 并通知客户端
*/
func (s *MobaRoomService) CallReconnectBattle(ask *rpcpb.RoomReconnectBattleAsk) (*rpcpb.RoomReconnectBattleAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomReconnectBattleAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallSetPlayerOffline 向目标单写者 Actor 同步投递邮箱调用：标记房间内玩家离线状态（等待阶段自动退房并广播）
*/
func (s *MobaRoomService) CallSetPlayerOffline(ask *rpcpb.RoomSetPlayerOfflineAsk) (*rpcpb.RoomSetPlayerOfflineAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomSetPlayerOfflineAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: PostLoadPercent 异步投递加载进度百分比至 MobaRoomActor（不阻塞调用方）
*/
func (s *MobaRoomService) PostLoadPercent(ask *rpcpb.RoomReportLoadPercentAsk) {
	_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: PostStartReady 异步投递加载就绪信号至 MobaRoomActor（不阻塞调用方）
*/
func (s *MobaRoomService) PostStartReady(ask *rpcpb.RoomReportStartReadyAsk) {
	_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: PostFrameInput 高频异步投递单帧玩家操作输入至 MobaRoomActor（零等待）
*/
func (s *MobaRoomService) PostFrameInput(ask *rpcpb.RoomSubmitFrameInputAsk) {
	_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: PostRepairFrame 异步投递断线补帧拉取请求至 MobaRoomActor
*/
func (s *MobaRoomService) PostRepairFrame(ask *rpcpb.RoomRequestRepairFrameAsk) {
	_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: PostUploadScore 异步投递实时比分更新至 MobaRoomActor
*/
func (s *MobaRoomService) PostUploadScore(ask *rpcpb.RoomUploadScoreAsk) {
	_ = commonactor.PostProto(actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallGetTeamBarrageInfo 向目标单写者 Actor 同步投递邮箱调用：汇总本局双方成员累计收到的直播弹幕统计
*/
func (s *MobaRoomService) CallGetTeamBarrageInfo(ask *rpcpb.RoomGetTeamBarrageAsk) (*rpcpb.RoomGetTeamBarrageAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomGetTeamBarrageAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallReportGameOver 向目标单写者 Actor 同步投递邮箱调用：校验客户端共识结算摘要，达成一致后归档战绩并通知 Game 发奖
*/
func (s *MobaRoomService) CallReportGameOver(ask *rpcpb.RoomReportGameOverAsk) (*rpcpb.RoomReportGameOverAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomReportGameOverAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallEnterLive 向目标单写者 Actor 同步投递邮箱调用：观众进入对局直播观战并下发房间快照与历史追帧
*/
func (s *MobaRoomService) CallEnterLive(ask *rpcpb.RoomEnterLiveAsk) (*rpcpb.RoomEnterLiveAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomEnterLiveAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallLeaveLive 向目标单写者 Actor 同步投递邮箱调用：观众退出直播观战并刷新主播实时观战人数
*/
func (s *MobaRoomService) CallLeaveLive(ask *rpcpb.RoomLeaveLiveAsk) (*rpcpb.RoomLeaveLiveAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomLeaveLiveAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallSendRoomChat 向目标单写者 Actor 同步投递邮箱调用：向房间成员或直播间观众广播组队/战内/弹幕聊天消息
*/
func (s *MobaRoomService) CallSendRoomChat(ask *rpcpb.RoomSendRoomChatAsk) (*rpcpb.RoomSendRoomChatAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomSendRoomChatAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallForceDissolveRoom 向目标单写者 Actor 同步投递邮箱调用：管理员强制解散房间、通知成员退出并清理房间目录
*/
func (s *MobaRoomService) CallForceDissolveRoom(ask *rpcpb.RoomForceDissolveAsk) (*rpcpb.RoomForceDissolveAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomForceDissolveAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}
/*
功能: CallGetRoomSnapshot 向目标单写者 Actor 同步投递邮箱调用：采集房间实时阵容、状态、当前帧与观战人数快照
*/
func (s *MobaRoomService) CallGetRoomSnapshot(ask *rpcpb.RoomGetSnapshotAsk) (*rpcpb.RoomGetSnapshotAnswer, error) {
	return commonactor.CallProto[*rpcpb.RoomGetSnapshotAnswer](actor.MobaRoomActorID{RoomID: ask.GetRoomId()}, ask)
}

// ActorHandler 回调
func (s *MobaRoomService) HandleCreateTeamRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomCreateTeamAsk) (*rpcpb.RoomCreateTeamAnswer, error) {
	return s.roomMgr.HandleCreateTeamRoom(a, ask)
}
/*
功能: HandleCreateMatchRoom 初始化 3v3 匹配战斗房间并向双方推送匹配成功
*/
func (s *MobaRoomService) HandleCreateMatchRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomCreateMatchAsk) (*rpcpb.RoomCreateMatchAnswer, error) {
	return s.roomMgr.HandleCreateMatchRoom(a, ask)
}
/*
功能: HandleCompleteTeamRoomMatch 将好友组队房补齐至 6 人阵容并切入场景加载阶段
*/
func (s *MobaRoomService) HandleCompleteTeamRoomMatch(a *actor.MobaRoomActor, ask *rpcpb.RoomCompleteTeamMatchAsk) (*rpcpb.RoomCompleteTeamMatchAnswer, error) {
	return s.roomMgr.HandleCompleteTeamRoomMatch(a, ask)
}
/*
功能: HandleGetRoomInfo 查询玩家当前所在房间的全量成员与状态快照
*/
func (s *MobaRoomService) HandleGetRoomInfo(a *actor.MobaRoomActor, ask *rpcpb.RoomGetInfoAsk) (*rpcpb.RoomGetInfoAnswer, error) {
	return s.roomMgr.HandleGetRoomInfo(a, ask)
}
/*
功能: HandleInviteMember 校验房主权限并生成组队邀请通知转发目标在线好友
*/
func (s *MobaRoomService) HandleInviteMember(a *actor.MobaRoomActor, ask *rpcpb.RoomInviteMemberAsk) (*rpcpb.RoomInviteMemberAnswer, error) {
	return s.roomMgr.HandleInviteMember(a, ask)
}
/*
功能: HandleReplyInvite 处理被邀好友回复加入组队房间并广播成员变更
*/
func (s *MobaRoomService) HandleReplyInvite(a *actor.MobaRoomActor, ask *rpcpb.RoomReplyInviteAsk) (*rpcpb.RoomReplyInviteAnswer, error) {
	return s.roomMgr.HandleReplyInvite(a, ask)
}
/*
功能: HandleApplyJoinRoom 处理玩家申请加入组队房间并向房主转发审批推送
*/
func (s *MobaRoomService) HandleApplyJoinRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomApplyJoinAsk) (*rpcpb.RoomApplyJoinAnswer, error) {
	return s.roomMgr.HandleApplyJoinRoom(a, ask)
}
/*
功能: HandleReplyApplyJoin 处理房主审批入房申请并广播最新房间成员列表
*/
func (s *MobaRoomService) HandleReplyApplyJoin(a *actor.MobaRoomActor, ask *rpcpb.RoomReplyApplyJoinAsk) (*rpcpb.RoomReplyApplyJoinAnswer, error) {
	return s.roomMgr.HandleReplyApplyJoin(a, ask)
}
/*
功能: HandleKickMember 房主将指定成员移出组队房间并推送被踢通知
*/
func (s *MobaRoomService) HandleKickMember(a *actor.MobaRoomActor, ask *rpcpb.RoomKickMemberAsk) (*rpcpb.RoomKickMemberAnswer, error) {
	return s.roomMgr.HandleKickMember(a, ask)
}
/*
功能: HandleLeaveRoom 成员退出组队房间并在房主离房时顺延房主或解散房间
*/
func (s *MobaRoomService) HandleLeaveRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomLeaveAsk) (*rpcpb.RoomLeaveAnswer, error) {
	return s.roomMgr.HandleLeaveRoom(a, ask)
}
/*
功能: HandleStartTeamGame 房主点击开局：满员直接进加载同步，未满送中心服匹配池补人
*/
func (s *MobaRoomService) HandleStartTeamGame(a *actor.MobaRoomActor, ask *rpcpb.RoomStartTeamGameAsk) (*rpcpb.RoomStartTeamGameAnswer, error) {
	return s.roomMgr.HandleStartTeamGame(a, ask)
}
/*
功能: HandleReconnectBattle 恢复进行中 3v3 对局房间快照、同步 GameNodeID 并通知客户端
*/
func (s *MobaRoomService) HandleReconnectBattle(a *actor.MobaRoomActor, ask *rpcpb.RoomReconnectBattleAsk) (*rpcpb.RoomReconnectBattleAnswer, error) {
	return s.roomMgr.HandleReconnectBattle(a, ask)
}
/*
功能: HandleSetPlayerOffline 标记房间内玩家离线状态（等待阶段自动退房并广播）
*/
func (s *MobaRoomService) HandleSetPlayerOffline(a *actor.MobaRoomActor, ask *rpcpb.RoomSetPlayerOfflineAsk) (*rpcpb.RoomSetPlayerOfflineAnswer, error) {
	return s.roomMgr.HandleSetPlayerOffline(a, ask)
}
/*
功能: HandleReportLoadPercent 记录并全房广播成员 3D 场景加载进度百分比
*/
func (s *MobaRoomService) HandleReportLoadPercent(a *actor.MobaRoomActor, ask *rpcpb.RoomReportLoadPercentAsk) (*rpcpb.RoomReportLoadPercentAnswer, error) {
	return s.roomMgr.HandleReportLoadPercent(a, ask)
}
/*
功能: HandleReportStartReady 记录成员加载就绪，全员就绪即启动 50ms 确定性帧同步循环
*/
func (s *MobaRoomService) HandleReportStartReady(a *actor.MobaRoomActor, ask *rpcpb.RoomReportStartReadyAsk) (*rpcpb.RoomReportStartReadyAnswer, error) {
	return s.roomMgr.HandleReportStartReady(a, ask)
}
/*
功能: HandleSubmitFrameInput 采集单帧摇杆/技能/道具操作写入当前逻辑帧输入桶
*/
func (s *MobaRoomService) HandleSubmitFrameInput(a *actor.MobaRoomActor, ask *rpcpb.RoomSubmitFrameInputAsk) (*rpcpb.RoomSubmitFrameInputAnswer, error) {
	return s.roomMgr.HandleSubmitFrameInput(a, ask)
}
/*
功能: HandleRequestRepairFrame 按每批 100 帧向断线客户端分批推送缺失历史帧桶
*/
func (s *MobaRoomService) HandleRequestRepairFrame(a *actor.MobaRoomActor, ask *rpcpb.RoomRequestRepairFrameAsk) (*rpcpb.RoomRequestRepairFrameAnswer, error) {
	return s.roomMgr.HandleRequestRepairFrame(a, ask)
}
/*
功能: HandleUploadScore 更新房间实时比分并同步中心服目录与在线路由表
*/
func (s *MobaRoomService) HandleUploadScore(a *actor.MobaRoomActor, ask *rpcpb.RoomUploadScoreAsk) (*rpcpb.RoomUploadScoreAnswer, error) {
	return s.roomMgr.HandleUploadScore(a, ask)
}
/*
功能: HandleGetTeamBarrageInfo 汇总本局双方成员累计收到的直播弹幕统计
*/
func (s *MobaRoomService) HandleGetTeamBarrageInfo(a *actor.MobaRoomActor, ask *rpcpb.RoomGetTeamBarrageAsk) (*rpcpb.RoomGetTeamBarrageAnswer, error) {
	return s.roomMgr.HandleGetTeamBarrageInfo(a, ask)
}
/*
功能: HandleReportGameOver 校验客户端共识结算摘要，达成一致后归档战绩并通知 Game 发奖
*/
func (s *MobaRoomService) HandleReportGameOver(a *actor.MobaRoomActor, ask *rpcpb.RoomReportGameOverAsk) (*rpcpb.RoomReportGameOverAnswer, error) {
	return s.roomMgr.HandleReportGameOver(a, ask)
}
/*
功能: HandleEnterLive 观众进入对局直播观战并下发房间快照与历史追帧
*/
func (s *MobaRoomService) HandleEnterLive(a *actor.MobaRoomActor, ask *rpcpb.RoomEnterLiveAsk) (*rpcpb.RoomEnterLiveAnswer, error) {
	return s.roomMgr.HandleEnterLive(a, ask)
}
/*
功能: HandleLeaveLive 观众退出直播观战并刷新主播实时观战人数
*/
func (s *MobaRoomService) HandleLeaveLive(a *actor.MobaRoomActor, ask *rpcpb.RoomLeaveLiveAsk) (*rpcpb.RoomLeaveLiveAnswer, error) {
	return s.roomMgr.HandleLeaveLive(a, ask)
}
/*
功能: HandleSendRoomChat 向房间成员或直播间观众广播组队/战内/弹幕聊天消息
*/
func (s *MobaRoomService) HandleSendRoomChat(a *actor.MobaRoomActor, ask *rpcpb.RoomSendRoomChatAsk) (*rpcpb.RoomSendRoomChatAnswer, error) {
	return s.roomMgr.HandleSendRoomChat(a, ask)
}
/*
功能: HandleForceDissolveRoom 管理员强制解散房间、通知成员退出并清理房间目录
*/
func (s *MobaRoomService) HandleForceDissolveRoom(a *actor.MobaRoomActor, ask *rpcpb.RoomForceDissolveAsk) (*rpcpb.RoomForceDissolveAnswer, error) {
	return s.roomMgr.HandleForceDissolveRoom(a, ask)
}
/*
功能: HandleGetRoomSnapshot 采集房间实时阵容、状态、当前帧与观战人数快照
*/
func (s *MobaRoomService) HandleGetRoomSnapshot(a *actor.MobaRoomActor, ask *rpcpb.RoomGetSnapshotAsk) (*rpcpb.RoomGetSnapshotAnswer, error) {
	return s.roomMgr.HandleGetRoomSnapshot(a, ask)
}
/*
功能: HandleFrameTick 50ms 定时器驱动推进单帧全员广播、1 秒直播批推与超时结算
*/
func (s *MobaRoomService) HandleFrameTick(a *actor.MobaRoomActor, ask *rpcpb.MobaRoomFrameTickAsk) (*rpcpb.MobaRoomFrameTickAnswer, error) {
	return s.roomMgr.HandleFrameTick(a, ask)
}
/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (s *MobaRoomService) HandleShutdown(a *actor.MobaRoomActor, _ *rpcpb.MobaRoomShutdownAsk) (*rpcpb.MobaRoomShutdownAnswer, error) {
	return s.roomMgr.HandleShutdown(a)
}
