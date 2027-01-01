package db

/*
关注关系文档（位于 simplegoactor_moba.db_follow）
*/
type DbFollow struct {
	ID         string `bson:"_id"` //复合主键 "{followerId}:{targetId}"
	FollowerID int64  //关注者玩家 ID
	TargetID   int64  //被关注者玩家 ID
	CreatedAt  int64  //关注时间戳（毫秒）
}
