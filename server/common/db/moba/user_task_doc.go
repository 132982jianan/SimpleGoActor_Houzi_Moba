package moba

/*
单个每日活跃任务进度与宝箱领取状态子文档
*/
type UserTaskDoc struct {
	TaskID   int32 //任务/宝箱编号
	NowNum   int32 //当前完成进度
	NeedNum  int32 //目标完成阈值
	IsFinish bool  //是否已完成
	IsReward bool  //对应 1..7 活跃宝箱领取状态
}
