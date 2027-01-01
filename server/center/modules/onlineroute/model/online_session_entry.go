package model

type OnlineSessionEntry struct {
	AccountKey string
	PlayerID   int64
	GameNodeID int32
	SessionID  int64
	UserStatus int32
	RoomID     int64
	RoomNodeID int32
	Nickname   string
	Avatar     string
	HeroID     int32
	ScoreText  string
	RoomNum    int32
	UpdatedAt  int64
}
