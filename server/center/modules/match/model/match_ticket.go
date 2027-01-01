package model

/*
单人 3v3 匹配队列票据
*/
type MatchTicket struct {
	PlayerID      int64  //排队玩家 ID
	GameNodeID    int32  //玩家所在 Game 节点 ID
	MatchType     int32  //匹配类型（普通 / 排位）
	HeroPower     int32  //出战英雄综合战力（用于蛇形平衡分队）
	RoomMemberRaw []byte //序列化的 RoomMember 成员快照
	JoinTimeMs    int64  //进入匹配队列时间戳（毫秒）
}
