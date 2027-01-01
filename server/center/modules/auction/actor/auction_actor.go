package actor

import commonactor "simplegoactor/server/common/actor"

// AuctionActor 全服持久化拍卖大厅单写者 Actor
type AuctionActor = commonactor.Actor[AuctionActorID, *AuctionActorState]
