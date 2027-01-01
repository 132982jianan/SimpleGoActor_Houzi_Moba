package actor

import "fmt"

const AuctionSingletonID int32 = 1 //全服拍卖大厅 Actor 唯一单例 ID

/*
全服拍卖大厅 ActorID
*/
type AuctionActorID struct {
	SingletonID int32 //全局单例 ID（固定为 1）
}

var SingletonAuctionActorID = AuctionActorID{SingletonID: AuctionSingletonID}

/*
功能: String 返回 AuctionActorID 可读文本表示
*/
func (id AuctionActorID) String() string {
	return fmt.Sprintf("AuctionActor(%d)", id.SingletonID)
}
