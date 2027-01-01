package moba

/*
单局历史战绩内单个玩家摘要子文档
*/
type BattlePlayerSummaryDoc struct {
	PlayerID  int64  //玩家 ID
	HeroID    int32  //出战英雄配置 ID
	Nickname  string //玩家昵称
	Level     int32  //英雄等级
	Att       string //攻击展示值
	Def       string //防御展示值
	Kills     int32  //击杀数
	Deaths    int32  //阵亡数
	Assists   int32  //助攻数
	IsMvp     bool   //是否 MVP
	Score     string //综合评分
	IsVictory bool   //是否胜利
}
