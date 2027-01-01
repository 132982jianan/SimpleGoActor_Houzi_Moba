package actor

import "fmt"

/*
MOBA 3v3 房间 ActorID
*/
type MobaRoomActorID struct {
	RoomID int64 //房间全局唯一 ID
}

/*
功能: String 返回 MobaRoomActorID 可读文本表示
*/
func (id MobaRoomActorID) String() string {
	return fmt.Sprintf("MobaRoomActor(%d)", id.RoomID)
}
