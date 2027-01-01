package db

/*
离线玩家待领资产（拍卖退币、拍卖成交金币/道具、管理补发，位于 simplegoactor_moba.db_pending_asset）
*/
type DbPendingAsset struct {
	ID             string `bson:"_id"` //使用 idempotentKey 作为主键实现天然幂等
	PlayerID       int64  //目标玩家 ID
	CoinDelta      int64  //待补发金币数量
	ItemID         int32  //待补发道具配置 ID
	ItemCountDelta int32  //待补发道具数量
	Reason         string //入账原因
	TipMessage     string //上线提示文案
	Claimed        bool   //是否已被领取
	CreatedAt      int64  //创建时间戳（毫秒）
	ClaimedAt      int64  //领取时间戳（毫秒）
}
