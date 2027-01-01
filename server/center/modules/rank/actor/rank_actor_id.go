package actor

import "fmt"

const RankSingletonID int32 = 1 //全服排行榜 Actor 唯一单例 ID

/*
全服排行榜 ActorID
*/
type RankActorID struct {
	SingletonID int32 //全局单例 ID（固定为 1）
}

var SingletonRankActorID = RankActorID{SingletonID: RankSingletonID}

/*
功能: String 返回 RankActorID 可读文本表示
*/
func (id RankActorID) String() string {
	return fmt.Sprintf("RankActor(%d)", id.SingletonID)
}
