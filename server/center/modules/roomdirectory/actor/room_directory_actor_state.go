package actor

import "simplegoactor/server/center/modules/roomdirectory/model"

type RoomDirectoryActorState struct {
	RoomID2RouteMap   map[int64]*model.RoomRouteEntry
	PlayerID2RoomID   map[int64]int64
	NodeID2RoomCount  map[int32]int32
}
