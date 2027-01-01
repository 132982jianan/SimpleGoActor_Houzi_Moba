package model

/*
Insight 运维后台 MOBA 玩家资产调整请求（金币/道具/解锁英雄）
*/
type PlayerModifyCurrencyRequest struct {
	PlayerID       int64  `json:"playerId"`
	CoinDelta      int64  `json:"coinDelta"`
	ItemID         int32  `json:"itemId"`
	ItemCountDelta int32  `json:"itemCountDelta"`
	UnlockHeroID   int32  `json:"unlockHeroId"`
	Reason         string `json:"reason"`
}
