package actor

import "simplegoactor/server/room/modules/moba/model"

/*
MobaRoomActor 独占内存状态（单房间全生命周期状态机与 50ms 定时器停机信号）
*/
type MobaRoomActorState struct {
	Room   *model.MobaRoomModel //当前房间全量内存模型
	StopCh chan struct{}        //50ms 逻辑帧定时器退出信号通道
}
