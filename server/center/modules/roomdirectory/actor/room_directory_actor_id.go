package actor

import "fmt"

const RoomDirectorySingletonID int64 = 1 //全局唯一房间目录单例 Actor ID

/*
RoomDirectoryActor 强类型唯一键（全 Center 进程全局唯一）
*/
type RoomDirectoryActorID struct {
	SingletonID int64 //单例标识（固定为 1）
}

var SingletonRoomDirectoryActorID = RoomDirectoryActorID{SingletonID: RoomDirectorySingletonID}

/*
功能: String 返回全局唯一字符串标识
*/
func (roomDirectoryActorID RoomDirectoryActorID) String() string {
	return fmt.Sprintf("RoomDirectoryActor(%d)", roomDirectoryActorID.SingletonID)
}
