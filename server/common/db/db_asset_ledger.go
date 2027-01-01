package db

/*
玩家金币与道具变更幂等审计流水（位于 simplegoactor_moba.db_asset_ledger）
*/
type DbAssetLedger struct {
	LogID          int64  `bson:"_id"` //审计流水全局唯一 ID
	PlayerID       int64  //玩家 ID
	CoinDelta      int64  //金币变动量
	BeforeCoin     int64  //变动前金币余额
	AfterCoin      int64  //变动后金币余额
	ItemID         int32  //关联道具配置 ID
	ItemCountDelta int32  //道具数量变动量
	Reason         string //变动原因常量
	IdempotentKey  string //唯一索引防重复入账
	Operator       string //操作者（player / system / GM 账号）
	Remark         string //备注说明
	CreatedAt      int64  //流水创建时间戳（毫秒）
}
