package model

type RoomRouteEntry struct {
	RoomID         int64
	RoomUUID       string
	RoomNodeID     int32
	OwnerID        int64
	MatchType      int32
	RoomStatus     int32
	MemberCount    int32
	SpectatorCount int32
	CurrentFrame   int32
	ScoreText      string
	MemberSet      map[int64]bool
	CreatedAtMs    int64
	UpdatedAtMs    int64
}
