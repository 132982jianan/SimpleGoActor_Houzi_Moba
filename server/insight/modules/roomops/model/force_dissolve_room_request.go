package model

/*
运维后台强制解散活跃 MOBA 房间请求参数
*/
type ForceDissolveRoomRequest struct {
	RoomID int64  `json:"roomId"`
	Reason string `json:"reason"`
}
