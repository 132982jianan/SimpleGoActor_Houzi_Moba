package battle

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/battle/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
3v3 帧同步战斗与直播观战代理门面服务（承接加载进度、50ms 帧输入、补帧、比分、共识结算与直播观战进出）
*/
type BattleService struct {
	battleManager *manager.BattleManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleBattlePercent 处理上报客户端 3D 场景加载百分比的请求
*/
func (s *BattleService) HandleBattlePercent(a *playeractor.PlayerActor, req *clientpb.BattlePercentReq) {
	s.battleManager.HandleBattlePercent(a, req)
}

/*
功能: HandleBattleStartReady 处理客户端场景加载完毕等待同步开战的就绪请求
*/
func (s *BattleService) HandleBattleStartReady(a *playeractor.PlayerActor, req *clientpb.BattleStartReadyReq) {
	s.battleManager.HandleBattleStartReady(a, req)
}

/*
功能: HandleBattleFrameInput 处理将单帧摇杆/技能/道具输入异步转发至 MobaRoomActor 的请求
*/
func (s *BattleService) HandleBattleFrameInput(a *playeractor.PlayerActor, req *clientpb.BattleFrameInputReq) {
	s.battleManager.HandleBattleFrameInput(a, req)
}

/*
功能: HandleBattleRepairFrame 处理客户端请求补发缺失历史帧桶的请求
*/
func (s *BattleService) HandleBattleRepairFrame(a *playeractor.PlayerActor, req *clientpb.BattleRepairFrameReq) {
	s.battleManager.HandleBattleRepairFrame(a, req)
}

/*
功能: HandleBattleUploadScore 处理上报当前对局红蓝实时比分文案的请求
*/
func (s *BattleService) HandleBattleUploadScore(a *playeractor.PlayerActor, req *clientpb.BattleUploadScoreReq) {
	s.battleManager.HandleBattleUploadScore(a, req)
}

/*
功能: HandleBattleTeamInfo 处理查询本局双方成员累计直播弹幕统计的请求
*/
func (s *BattleService) HandleBattleTeamInfo(a *playeractor.PlayerActor, req *clientpb.BattleTeamInfoReq) {
	s.battleManager.HandleBattleTeamInfo(a, req)
}

/*
功能: HandleBattleGameOver 处理提交对局胜负结果以触发服务端共识结算的请求
*/
func (s *BattleService) HandleBattleGameOver(a *playeractor.PlayerActor, req *clientpb.BattleGameOverReq) {
	s.battleManager.HandleBattleGameOver(a, req)
}

/*
功能: HandleLiveEnter 处理观众进入指定主播对局直播间并追帧的请求
*/
func (s *BattleService) HandleLiveEnter(a *playeractor.PlayerActor, req *clientpb.LiveEnterReq) {
	s.battleManager.HandleLiveEnter(a, req)
}

/*
功能: HandleLiveLeave 处理观众退出当前直播观战并恢复大厅状态的请求
*/
func (s *BattleService) HandleLiveLeave(a *playeractor.PlayerActor, req *clientpb.LiveLeaveReq) {
	s.battleManager.HandleLiveLeave(a, req)
}
