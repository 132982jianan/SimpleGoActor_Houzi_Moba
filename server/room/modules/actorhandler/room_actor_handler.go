package actorhandler

import (
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/room/modules/moba"
	"simplegoactor/server/room/modules/moba/actor"
)

/*
Room 节点 MobaRoomActor 消息注册器（实现 di.ActorHandler）
*/
type RoomActorHandler struct {
	roomService *moba.MobaRoomService `inject:""` //承接 3v3 好友组队、加载同步、50ms 帧同步、补帧、直播观战与共识结算
}

/*
功能: RegisterActorHandlers 注册 MobaRoomActor 全部邮箱消息处理器（明确标注来源节点与箭头流向）
*/
func (h *RoomActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.MobaRoomActorID, *actor.MobaRoomActorState]()

	/***************建房与组队生命周期***************/

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）好友组队开房并初始化房主成员。
	commonactor.ProtoRequestSpawn[*rpcpb.RoomCreateTeamAsk, *rpcpb.RoomCreateTeamAnswer](b, h.roomService.HandleCreateTeamRoom)

	//功能：（Center.MatchActor -> Room.MobaRoomActor）3v3 自动匹配成局后创建战斗房间并注入红蓝双方阵容。
	commonactor.ProtoRequestSpawn[*rpcpb.RoomCreateMatchAsk, *rpcpb.RoomCreateMatchAnswer](b, h.roomService.HandleCreateMatchRoom)

	//功能：（Center.MatchActor -> Room.MobaRoomActor）好友组队房间匹配齐 6 人（含补位机器人）后切入场景加载阶段。
	commonactor.ProtoRequest[*rpcpb.RoomCompleteTeamMatchAsk, *rpcpb.RoomCompleteTeamMatchAnswer](b, h.roomService.HandleCompleteTeamRoomMatch)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）查询当前所在房间全量成员与状态快照。
	commonactor.ProtoRequest[*rpcpb.RoomGetInfoAsk, *rpcpb.RoomGetInfoAnswer](b, h.roomService.HandleGetRoomInfo)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）校验房主权限并生成组队邀请通知数据。
	commonactor.ProtoRequest[*rpcpb.RoomInviteMemberAsk, *rpcpb.RoomInviteMemberAnswer](b, h.roomService.HandleInviteMember)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）被邀好友同意/拒绝加入组队房间并广播成员变更。
	commonactor.ProtoRequest[*rpcpb.RoomReplyInviteAsk, *rpcpb.RoomReplyInviteAnswer](b, h.roomService.HandleReplyInvite)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）路人/好友申请加入组队房间并转发给房主审批。
	commonactor.ProtoRequest[*rpcpb.RoomApplyJoinAsk, *rpcpb.RoomApplyJoinAnswer](b, h.roomService.HandleApplyJoinRoom)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）房主同意/拒绝入房申请并更新房间席位。
	commonactor.ProtoRequest[*rpcpb.RoomReplyApplyJoinAsk, *rpcpb.RoomReplyApplyJoinAnswer](b, h.roomService.HandleReplyApplyJoin)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）房主踢出指定成员并向被踢玩家推送通知。
	commonactor.ProtoRequest[*rpcpb.RoomKickMemberAsk, *rpcpb.RoomKickMemberAnswer](b, h.roomService.HandleKickMember)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）成员主动退出组队房间（房主退出则顺延或解散）。
	commonactor.ProtoRequest[*rpcpb.RoomLeaveAsk, *rpcpb.RoomLeaveAnswer](b, h.roomService.HandleLeaveRoom)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）房主点击开始游戏（满员直接进加载，未满提交 Center.MatchActor 补人）。
	commonactor.ProtoRequest[*rpcpb.RoomStartTeamGameAsk, *rpcpb.RoomStartTeamGameAnswer](b, h.roomService.HandleStartTeamGame)

	/***************断线重连与离线同步***************/

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）玩家断线重连恢复当前对局房间快照并更新所在 GameNodeID。
	commonactor.ProtoRequest[*rpcpb.RoomReconnectBattleAsk, *rpcpb.RoomReconnectBattleAnswer](b, h.roomService.HandleReconnectBattle)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）玩家 WebSocket 断线时标记房间成员离线（组队等待中自动离房）。
	commonactor.ProtoRequest[*rpcpb.RoomSetPlayerOfflineAsk, *rpcpb.RoomSetPlayerOfflineAnswer](b, h.roomService.HandleSetPlayerOffline)

	/***************3v3 加载、50ms 锁步帧同步与结算***************/

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）上报客户端 3D 场景加载百分比并全房广播加载进度。
	commonactor.ProtoRequest[*rpcpb.RoomReportLoadPercentAsk, *rpcpb.RoomReportLoadPercentAnswer](b, h.roomService.HandleReportLoadPercent)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）客户端场景加载完毕就绪，全员就绪即启动 50ms 帧同步循环。
	commonactor.ProtoRequest[*rpcpb.RoomReportStartReadyAsk, *rpcpb.RoomReportStartReadyAnswer](b, h.roomService.HandleReportStartReady)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）高频采集玩家本帧操作输入（摇杆/技能/道具）写入当前逻辑帧桶。
	commonactor.ProtoRequest[*rpcpb.RoomSubmitFrameInputAsk, *rpcpb.RoomSubmitFrameInputAnswer](b, h.roomService.HandleSubmitFrameInput)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）响应断线追帧请求，按批次（每批 100 帧）下发历史帧桶。
	commonactor.ProtoRequest[*rpcpb.RoomRequestRepairFrameAsk, *rpcpb.RoomRequestRepairFrameAnswer](b, h.roomService.HandleRequestRepairFrame)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）上报战内实时比分文案并同步至房间目录供观战列表展示。
	commonactor.ProtoRequest[*rpcpb.RoomUploadScoreAsk, *rpcpb.RoomUploadScoreAnswer](b, h.roomService.HandleUploadScore)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）查询本局双方阵营成员累计收到的直播弹幕统计。
	commonactor.ProtoRequest[*rpcpb.RoomGetTeamBarrageAsk, *rpcpb.RoomGetTeamBarrageAnswer](b, h.roomService.HandleGetTeamBarrageInfo)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）接收客户端提交的对局结束结果摘要，达成共识后归档战绩并发放结算奖励。
	commonactor.ProtoRequest[*rpcpb.RoomReportGameOverAsk, *rpcpb.RoomReportGameOverAnswer](b, h.roomService.HandleReportGameOver)

	/***************直播观战与房内/战内聊天***************/

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）观众进入对局直播观战并立即下发历史帧追帧。
	commonactor.ProtoRequest[*rpcpb.RoomEnterLiveAsk, *rpcpb.RoomEnterLiveAnswer](b, h.roomService.HandleEnterLive)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）观众退出对局直播观战并刷新主播实时观战人数。
	commonactor.ProtoRequest[*rpcpb.RoomLeaveLiveAsk, *rpcpb.RoomLeaveLiveAnswer](b, h.roomService.HandleLeaveLive)

	//功能：（Game.PlayerActor -> Room.MobaRoomActor）转发组队房聊天、战内快捷聊天（我方/全场）与直播间弹幕。
	commonactor.ProtoRequest[*rpcpb.RoomSendRoomChatAsk, *rpcpb.RoomSendRoomChatAnswer](b, h.roomService.HandleSendRoomChat)

	/***************Insight 运维监控与内部定时/停服驱动***************/

	//功能：（Insight.RoomOpsManager -> Room.MobaRoomActor）运维后台强制解散异常或僵尸房间并通知全员退出。
	commonactor.ProtoRequest[*rpcpb.RoomForceDissolveAsk, *rpcpb.RoomForceDissolveAnswer](b, h.roomService.HandleForceDissolveRoom)

	//功能：（Insight.RoomOpsManager -> Room.MobaRoomActor）运维后台查询房间实时阵容、帧号与观战人数快照。
	commonactor.ProtoRequest[*rpcpb.RoomGetSnapshotAsk, *rpcpb.RoomGetSnapshotAnswer](b, h.roomService.HandleGetRoomSnapshot)

	//功能：（Room.MobaRoomManager.Timer -> Room.MobaRoomActor）内部 50ms 定时器驱动推进单帧广播、1 秒直播批推与对局超时判定。
	commonactor.ProtoRequest[*rpcpb.MobaRoomFrameTickAsk, *rpcpb.MobaRoomFrameTickAnswer](b, h.roomService.HandleFrameTick)

	//功能：（Room.MobaRoomService.Stop -> Room.MobaRoomActor）Room 节点优雅停服时停止定时器并清理活跃房间。
	commonactor.ProtoRequest[*rpcpb.MobaRoomShutdownAsk, *rpcpb.MobaRoomShutdownAnswer](b, h.roomService.HandleShutdown)
}
