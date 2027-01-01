package actor

import "simplegoactor/server/common/actor"

// RoomDirectoryActor Center 节点全局唯一的510K 房号目录与负载调度无锁 Actor
// 串行管理全局唯一 6 位房号分配、低负载 Room 节点选择、玩家活跃房索引与活跃房间分页查询。
type RoomDirectoryActor = actor.Actor[RoomDirectoryActorID, *RoomDirectoryActorState]
