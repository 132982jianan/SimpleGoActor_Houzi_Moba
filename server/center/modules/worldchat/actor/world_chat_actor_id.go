package actor

import "fmt"

const WorldChatSingletonID int32 = 1 //全服聊天 Actor 唯一单例 ID

/*
全服综合聊天 ActorID
*/
type WorldChatActorID struct {
	SingletonID int32 //全局单例 ID（固定为 1）
}

var SingletonWorldChatActorID = WorldChatActorID{SingletonID: WorldChatSingletonID}

/*
功能: String 返回 WorldChatActorID 可读文本表示
*/
func (id WorldChatActorID) String() string {
	return fmt.Sprintf("WorldChatActor(%d)", id.SingletonID)
}
