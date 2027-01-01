package actor

import "simplegoactor/server/center/modules/rank/model"

/*
RankActor 独占内存状态（零互斥锁）
*/
type RankActorState struct {
	Boards map[int32]*model.RankBoard //key=clientpb.RankType，按榜单类型隔离三张跳表
	Loaded bool                       //是否已从 MongoDB 冷启动回填完成
}
