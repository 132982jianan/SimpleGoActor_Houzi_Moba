package moba

/*
每日/每周活动与活跃度进度子文档（对应原 UserFlag，持久化周活跃度）
*/
type UserFlagDoc struct {
	RewardFreeCoinList []int32                //今日已领免费金币档位
	SignInDayMap       map[int32]int32        //本周签到映射 day(1..8) -> 0/1
	DrawIndexList      []int32                //今日已抽中奖池下标
	DailyTaskMap       map[int32]*UserTaskDoc //每日 7 任务及 7 宝箱领奖状态
	TodayActiveValue   int32                  //今日活跃度
	TodayTimeActiveVal int32                  //今日对局时长已获活跃度
	WeekActiveValue    int32                  //本周活跃度（实时同步活跃榜）
	TodayResetTimeMs   int64                  //今日零点重置截止时间戳
	WeekResetTimeMs    int64                  //本周重置截止时间戳
}
