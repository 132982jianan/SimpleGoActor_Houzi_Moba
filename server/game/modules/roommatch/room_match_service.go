package roommatch

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/roommatch/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
好友组队、3v3 匹配与断线重连代理门面服务（承接组队建房/邀人/申请/踢人/退房/开局、匹配排队与重连恢复）
*/
type RoomMatchService struct {
	roomMatchManager *manager.RoomMatchManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleRoomValidateOpen 处理好友组队开房资格校验请求
*/
func (s *RoomMatchService) HandleRoomValidateOpen(a *playeractor.PlayerActor, req *clientpb.RoomValidateOpenReq) {
	s.roomMatchManager.HandleRoomValidateOpen(a, req)
}

/*
功能: HandleRoomMy 处理查询当前所在房间或分配 Room 节点创建好友组队房的请求
*/
func (s *RoomMatchService) HandleRoomMy(a *playeractor.PlayerActor, req *clientpb.RoomMyReq) {
	s.roomMatchManager.HandleRoomMy(a, req)
}

/*
功能: HandleRoomInvite 处理房主向在线好友发送组队邀请的请求
*/
func (s *RoomMatchService) HandleRoomInvite(a *playeractor.PlayerActor, req *clientpb.RoomInviteReq) {
	s.roomMatchManager.HandleRoomInvite(a, req)
}

/*
功能: HandleRoomInviteReply 处理被邀玩家同意或拒绝加入组队房的请求
*/
func (s *RoomMatchService) HandleRoomInviteReply(a *playeractor.PlayerActor, req *clientpb.RoomInviteReplyReq) {
	s.roomMatchManager.HandleRoomInviteReply(a, req)
}

/*
功能: HandleRoomApplyJoin 处理玩家主动申请加入好友组队房的请求
*/
func (s *RoomMatchService) HandleRoomApplyJoin(a *playeractor.PlayerActor, req *clientpb.RoomApplyJoinReq) {
	s.roomMatchManager.HandleRoomApplyJoin(a, req)
}

/*
功能: HandleRoomApplyReply 处理房主同意或拒绝玩家入房申请的请求
*/
func (s *RoomMatchService) HandleRoomApplyReply(a *playeractor.PlayerActor, req *clientpb.RoomApplyReplyReq) {
	s.roomMatchManager.HandleRoomApplyReply(a, req)
}

/*
功能: HandleRoomKick 处理房主将指定成员移出组队房的请求
*/
func (s *RoomMatchService) HandleRoomKick(a *playeractor.PlayerActor, req *clientpb.RoomKickReq) {
	s.roomMatchManager.HandleRoomKick(a, req)
}

/*
功能: HandleRoomLeave 处理成员主动离开当前组队房的请求
*/
func (s *RoomMatchService) HandleRoomLeave(a *playeractor.PlayerActor, req *clientpb.RoomLeaveReq) {
	s.roomMatchManager.HandleRoomLeave(a, req)
}

/*
功能: HandleRoomStartGame 处理房主点击开始游戏或补人匹配的请求
*/
func (s *RoomMatchService) HandleRoomStartGame(a *playeractor.PlayerActor, req *clientpb.RoomStartGameReq) {
	s.roomMatchManager.HandleRoomStartGame(a, req)
}

/*
功能: HandleMatchStart 处理单人加入普通或排位 3v3 匹配队列的请求
*/
func (s *RoomMatchService) HandleMatchStart(a *playeractor.PlayerActor, req *clientpb.MatchStartReq) {
	s.roomMatchManager.HandleMatchStart(a, req)
}

/*
功能: HandleMatchCancel 处理玩家取消当前排队匹配的请求
*/
func (s *RoomMatchService) HandleMatchCancel(a *playeractor.PlayerActor, req *clientpb.MatchCancelReq) {
	s.roomMatchManager.HandleMatchCancel(a, req)
}

/*
功能: HandleReconnectBattle 处理断线后检测并恢复进行中 3v3 战斗房间快照的请求
*/
func (s *RoomMatchService) HandleReconnectBattle(a *playeractor.PlayerActor, req *clientpb.ReconnectBattleReq) {
	s.roomMatchManager.HandleReconnectBattle(a, req)
}
