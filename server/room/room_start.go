package room

import (
	"simplegoactor/server/common/di"
	"simplegoactor/server/room/modules/actorhandler"
	"simplegoactor/server/room/modules/moba"
	mobamgr "simplegoactor/server/room/modules/moba/manager"
	roomrpc "simplegoactor/server/room/modules/rpc"
)

/*
功能: Init 统一注册 MOBA 独立房间服 Room 节点全部单例到 DI 容器（零 init()）
*/
func Init(container *di.Container) {
	container.Provide(
		&mobamgr.MobaRoomManager{},
		&moba.MobaRoomService{},
		&actorhandler.RoomActorHandler{},
		&roomrpc.RoomRpcImpl{},
	)
}
