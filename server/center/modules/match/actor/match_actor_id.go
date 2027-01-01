package actor

import "fmt"

const MatchSingletonID int32 = 1 //全服 3v3 匹配池 Actor 唯一单例 ID

/*
3v3 匹配池 ActorID
*/
type MatchActorID struct {
	SingletonID int32 //全局单例 ID（固定为 1）
}

var SingletonMatchActorID = MatchActorID{SingletonID: MatchSingletonID}

/*
功能: String 返回 MatchActorID 可读文本表示
*/
func (id MatchActorID) String() string {
	return fmt.Sprintf("MatchActor(%d)", id.SingletonID)
}
