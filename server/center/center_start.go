package center

import (
	"simplegoactor/server/center/modules/actorhandler"
	"simplegoactor/server/center/modules/auction"
	auctionmgr "simplegoactor/server/center/modules/auction/manager"
	"simplegoactor/server/center/modules/match"
	matchmgr "simplegoactor/server/center/modules/match/manager"
	"simplegoactor/server/center/modules/onlineroute"
	onlineroutemgr "simplegoactor/server/center/modules/onlineroute/manager"
	"simplegoactor/server/center/modules/rank"
	rankmgr "simplegoactor/server/center/modules/rank/manager"
	"simplegoactor/server/center/modules/roomdirectory"
	roomdirmgr "simplegoactor/server/center/modules/roomdirectory/manager"
	centerrpc "simplegoactor/server/center/modules/rpc"
	"simplegoactor/server/center/modules/worldchat"
	worldchatmgr "simplegoactor/server/center/modules/worldchat/manager"
	"simplegoactor/server/common/di"
)

/*
功能: Init 统一注册 MOBA Center 全局协调与 4 大单一职责公共业务模块到 DI 容器（零 Redis、零 init()）
*/
func Init(container *di.Container) {
	container.Provide(
		////////// 1. 全局房间目录与在线路由（4）//////////
		&roomdirmgr.RoomDirectoryManager{},
		&roomdirectory.RoomDirectoryService{},
		&onlineroutemgr.OnlineRouteManager{},
		&onlineroute.OnlineRouteService{},

		////////// 2. MOBA 四大单一职责公共业务模块（8）//////////
		// 2.1 3v3 匹配池与机器人补位模块
		&matchmgr.MatchManager{},
		&match.MatchService{},
		// 2.2 全服跳表三榜模块
		&rankmgr.RankManager{},
		&rank.RankService{},
		// 2.3 持久化拍卖大厅模块
		&auctionmgr.AuctionManager{},
		&auction.AuctionService{},
		// 2.4 全服综合与跨节点私聊模块
		&worldchatmgr.WorldChatManager{},
		&worldchat.WorldChatService{},

		////////// 3. 本节点 ActorHandler 注册器（6）//////////
		&actorhandler.RoomDirectoryActorHandler{},
		&actorhandler.OnlineRouteActorHandler{},
		&actorhandler.MatchActorHandler{},
		&actorhandler.RankActorHandler{},
		&actorhandler.AuctionActorHandler{},
		&actorhandler.WorldChatActorHandler{},

		////////// 4. 对外 gRPC 服务（1）//////////
		&centerrpc.CenterRpcImpl{},
	)
}
