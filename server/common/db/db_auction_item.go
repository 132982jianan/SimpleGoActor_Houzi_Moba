package db

/*
全服拍卖行持久化拍品文档（位于 simplegoactor_moba.db_auction_item）
修复原版纯内存存储重启即丢拍品与出价的问题。
*/
type DbAuctionItem struct {
	AuctionID      int64  `bson:"_id"` //拍卖单唯一 ID
	SellerID       int64  //卖家玩家 ID
	SellerNickname string //卖家昵称
	ItemID         int32  //道具配置 ID
	Count          int32  //挂拍数量
	OnePrice       int32  //一口价
	BiddingPrice   int32  //起拍底价
	CurrentPrice   int32  //当前最高出价
	BidderID       int64  //当前最高出价者 ID
	BidderNickname string //当前最高出价者昵称
	ExpireAtMs     int64  //竞拍截止时间戳（毫秒）
	Status         int32  //0在拍 / 1已成交 / 2已流拍 / 3管理下架
	CreatedAt      int64  //创建时间戳（毫秒）
	UpdatedAt      int64  //最后更新时间戳（毫秒）
}
