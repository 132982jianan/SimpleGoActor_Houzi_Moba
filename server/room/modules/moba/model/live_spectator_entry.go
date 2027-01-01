package model

/*
对局直播观战观众运行时条目（记录当前追帧游标）
*/
type LiveSpectatorEntry struct {
	ViewerPlayerID int64 //观众玩家 ID
	GameNodeID     int32 //观众所在 Game 节点 ID
	HostPlayerID   int64 //所观战的目标主播玩家 ID
	NextFrame      int32 //下一次 1 秒直播批推的起始帧号
}
