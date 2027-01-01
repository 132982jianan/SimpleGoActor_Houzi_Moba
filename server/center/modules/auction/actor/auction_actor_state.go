package actor

import "simplegoactor/server/common/db"

/*
AuctionActor 独占内存状态（活跃拍单索引，变更同步落库 MongoDB）
*/
type AuctionActorState struct {
	Items  map[int64]*db.DbAuctionItem //auctionID -> 在拍商品文档
	Loaded bool                        //是否已从 MongoDB 冷启动加载未过期拍单
}
