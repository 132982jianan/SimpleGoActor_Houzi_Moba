package actor

import "simplegoactor/server/center/modules/match/model"

/*
MatchActor 独占内存状态（零互斥锁）
*/
type MatchActorState struct {
	NormalQueue   []*model.MatchTicket         //普通 3v3 单人匹配队列
	RankedQueue   []*model.MatchTicket         //排位 3v3 单人匹配队列
	TeamRoomQueue []*model.TeamRoomMatchTicket //未满员好友组队房补人队列
	RobotSeq      int64                        //AI 补位机器人自增编号
}
