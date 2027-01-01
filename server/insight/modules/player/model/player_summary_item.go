package model

/*
Insight 运维后台 MOBA 玩家档案摘要视图
*/
type PlayerSummaryItem struct {
	PlayerID       int64  `json:"playerId"`
	AccountKey     string `json:"accountKey"`
	LoginType      int32  `json:"loginType"`
	LoginName      string `json:"loginName"`
	Nickname       string `json:"nickname"`
	Gender         int32  `json:"gender"`
	Coin           int64  `json:"coin"`
	SelectedHeroID int32  `json:"selectedHeroId"`
	HeroPower      int32  `json:"heroPower"`
	FightCount     int32  `json:"fightCount"`
	VictoryCount   int32  `json:"victoryCount"`
	Grade          int32  `json:"grade"`
	ActiveRoomID   int64  `json:"activeRoomId"`
	Online         bool   `json:"online"`
	GameNodeID     int32  `json:"gameNodeId"`
	ClientIP       string `json:"clientIp"`
	UpdatedAt      int64  `json:"updatedAt"`
}
