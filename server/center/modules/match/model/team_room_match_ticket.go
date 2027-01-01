package model

/*
未满员好友组队房补人匹配票据
*/
type TeamRoomMatchTicket struct {
	RoomID       int64    //组队房间 ID
	RoomNodeID   int32    //承载该房间的 Room 节点 ID
	MatchType    int32    //匹配类型
	IsMatchOther bool     //是否优先等待匹配其他真人玩家
	MyTeamRaw    [][]byte //蓝队已有成员快照列表
	EnemyTeamRaw [][]byte //红队已有成员快照列表
	JoinTimeMs   int64    //入队时间戳（毫秒）
}
