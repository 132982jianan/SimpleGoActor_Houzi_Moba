package moba

/*
玩家排位与战绩统计子文档（对应原 MySQL user_stat）
*/
type UserStatDoc struct {
	FansCount        int32 //粉丝数量
	Grade            int32 //排位段位等级
	VictoryCount     int32 //累计胜场
	FightCount       int32 //累计总场次
	MvpCount         int32 //累计 MVP 次数
	FightScore       int32 //累计对局得分
	FightTime        int64 //累计对局时长（毫秒）
	FightRecordCount int32 //战绩归档计数
}
