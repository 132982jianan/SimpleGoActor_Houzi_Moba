package activity

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/activity/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
活跃运营、全服三榜与历史战绩门面服务（承接每日免费金币、签到、转盘抽奖、活跃宝箱、分享、排行榜与战绩查询）
*/
type ActivityService struct {
	activityManager *manager.ActivityManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleFreeCoin 处理领取每日定时免费金币槽位奖励的请求
*/
func (s *ActivityService) HandleFreeCoin(a *playeractor.PlayerActor, req *clientpb.FreeCoinReq) {
	s.activityManager.HandleFreeCoin(a, req)
}

/*
功能: HandleSignIn 处理按签到天数领取对应金币/道具奖励的请求
*/
func (s *ActivityService) HandleSignIn(a *playeractor.PlayerActor, req *clientpb.SignInReq) {
	s.activityManager.HandleSignIn(a, req)
}

/*
功能: HandleDraw 处理每日转盘抽奖并发放奖励的请求
*/
func (s *ActivityService) HandleDraw(a *playeractor.PlayerActor, req *clientpb.DrawReq) {
	s.activityManager.HandleDraw(a, req)
}

/*
功能: HandleDailyTaskBox 处理校验每日/每周活跃度门槛并领取对应宝箱奖励的请求
*/
func (s *ActivityService) HandleDailyTaskBox(a *playeractor.PlayerActor, req *clientpb.DailyTaskBoxReq) {
	s.activityManager.HandleDailyTaskBox(a, req)
}

/*
功能: HandleShareGame 处理记录每日分享任务进度并增加活跃值的请求
*/
func (s *ActivityService) HandleShareGame(a *playeractor.PlayerActor, req *clientpb.ShareGameReq) {
	s.activityManager.HandleShareGame(a, req)
}

/*
功能: HandleRankList 处理向中心服 RankActor 查询周活跃/战力/战绩三榜的请求
*/
func (s *ActivityService) HandleRankList(a *playeractor.PlayerActor, req *clientpb.RankListReq) {
	s.activityManager.HandleRankList(a, req)
}

/*
功能: HandleHistoryList 处理从 MongoDB 查询近期 3v3 历史战绩摘要列表的请求
*/
func (s *ActivityService) HandleHistoryList(a *playeractor.PlayerActor, req *clientpb.HistoryListReq) {
	s.activityManager.HandleHistoryList(a, req)
}

/*
功能: HandleHistoryDetail 处理按战局 ID 查询完整历史结算详情的请求
*/
func (s *ActivityService) HandleHistoryDetail(a *playeractor.PlayerActor, req *clientpb.HistoryDetailReq) {
	s.activityManager.HandleHistoryDetail(a, req)
}
