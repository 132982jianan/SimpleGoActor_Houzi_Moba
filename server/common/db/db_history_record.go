package db

import "simplegoactor/server/common/db/moba"

/*
3v3 历史战绩归档文档（位于 simplegoactor_moba.db_history_record）
每局仅存 1 份文档 + 多键索引 PlayerIDs，消除原版 6 倍冗余 JSON 存储。
*/
type DbHistoryRecord struct {
	BattleID   int64                         `bson:"_id"` //全局唯一战局 ID
	RoomID     int64                         //房间 ID
	RoomUUID   string                        //房间 UUID
	MatchType  int32                         //匹配类型
	PlayerIDs  []int64                       //参与本局全部真人玩家 ID 列表（多键索引）
	TimeText   string                        //格式化对局时间
	Summaries  []moba.BattlePlayerSummaryDoc //6 名玩家战绩摘要
	DetailData string                        //完整对局详情 JSON（供 UIGameOver 历史模式回看）
	CreatedAt  int64                         //归档时间戳（毫秒）
}
