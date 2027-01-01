package rpc

import (
	"context"
	"log/slog"

	"google.golang.org/grpc"

	"simplegoactor/server/center/modules/auction"
	"simplegoactor/server/center/modules/match"
	"simplegoactor/server/center/modules/onlineroute"
	"simplegoactor/server/center/modules/rank"
	"simplegoactor/server/center/modules/roomdirectory"
	"simplegoactor/server/center/modules/worldchat"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
)

const globalClockDocID = "global_clock"

/*
Center 节点对外 gRPC 服务实现（承接 Game / Room / Insight 跨节点调用并投递至中心服单写者 Actor）
*/
type CenterRpcImpl struct {
	rpcpb.UnimplementedCenterRpcServiceServer
	roomDirectoryService *roomdirectory.RoomDirectoryService `inject:""` //全局活跃房间目录与负载均衡分配服务
	onlineRouteService   *onlineroute.OnlineRouteService     `inject:""` //全服在线玩家位置与状态路由服务
	matchService         *match.MatchService                 `inject:""` //3v3 匹配池与机器人补位服务
	rankService          *rank.RankService                   `inject:""` //Skiplist 全服三榜服务
	auctionService       *auction.AuctionService             `inject:""` //持久化拍卖大厅服务
	worldChatService     *worldchat.WorldChatService         `inject:""` //全服综合与跨节点私聊服务
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (c *CenterRpcImpl) Name() string { return "CenterRpcImpl" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (c *CenterRpcImpl) Order() int   { return di.OrderBusiness }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (c *CenterRpcImpl) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (c *CenterRpcImpl) Stop() error  { return nil }

/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (c *CenterRpcImpl) Init() error {
	if mongo.Db.DbGlobalClock != nil {
		clockDoc, err := mongo.Db.DbGlobalClock.FindOne(globalClockDocID)
		if err == nil && clockDoc != nil {
			clock.SetOffsetMillis(clockDoc.OffsetMillis)
			slog.Info("restored global logical clock offset from mongodb", "offsetMs", clockDoc.OffsetMillis)
		}
	}
	return nil
}

/*
功能: RegisterGRPC 将本节点 gRPC 服务实现注册到公用 grpc.Server
*/
func (c *CenterRpcImpl) RegisterGRPC(grpcServer *grpc.Server) {
	rpcpb.RegisterCenterRpcServiceServer(grpcServer, c)
}

/*
功能: RegisterOnlinePlayer 接收跨节点 gRPC 请求（Game -> Center.OnlineRouteActor），登记玩家上线节点并处理跨服顶号
*/
func (c *CenterRpcImpl) RegisterOnlinePlayer(_ context.Context, ask *rpcpb.CenterRegisterOnlineAsk) (*rpcpb.CenterRegisterOnlineAnswer, error) {
	return c.onlineRouteService.CallOnlineRouteActorRegister(ask)
}
/*
功能: UnregisterOnlinePlayer 接收跨节点 gRPC 请求（Game -> Center.OnlineRouteActor），玩家下线注销在线路由
*/
func (c *CenterRpcImpl) UnregisterOnlinePlayer(_ context.Context, ask *rpcpb.CenterUnregisterOnlineAsk) (*rpcpb.CenterUnregisterOnlineAnswer, error) {
	return c.onlineRouteService.CallOnlineRouteActorUnregister(ask)
}
/*
功能: UpdateOnlinePlayerStatus 接收跨节点 gRPC 请求（Game/Room -> Center.OnlineRouteActor），更新玩家大厅/组队/对局/直播状态与比分
*/
func (c *CenterRpcImpl) UpdateOnlinePlayerStatus(_ context.Context, ask *rpcpb.CenterUpdateOnlineStatusAsk) (*rpcpb.CenterUpdateOnlineStatusAnswer, error) {
	return c.onlineRouteService.CallOnlineRouteActorUpdateStatus(ask)
}
/*
功能: QueryOnlinePlayer 接收跨节点 gRPC 请求（Game/Center/Insight -> Center.OnlineRouteActor），查询单个玩家在线位置与状态
*/
func (c *CenterRpcImpl) QueryOnlinePlayer(_ context.Context, ask *rpcpb.CenterQueryOnlineAsk) (*rpcpb.CenterQueryOnlineAnswer, error) {
	return c.onlineRouteService.CallOnlineRouteActorQuery(ask)
}
/*
功能: BatchQueryOnlinePlayers 接收跨节点 gRPC 请求（Game -> Center.OnlineRouteActor），批量查询玩家在线状态与对局比分
*/
func (c *CenterRpcImpl) BatchQueryOnlinePlayers(_ context.Context, ask *rpcpb.CenterBatchQueryOnlineAsk) (*rpcpb.CenterBatchQueryOnlineAnswer, error) {
	return c.onlineRouteService.CallOnlineRouteActorBatchQuery(ask)
}
/*
功能: AllocRoomRoute 接收跨节点 gRPC 请求（Game/Center -> Center.RoomDirectoryActor），按负载均衡分配可用 Room 节点
*/
func (c *CenterRpcImpl) AllocRoomRoute(_ context.Context, ask *rpcpb.CenterAllocRoomAsk) (*rpcpb.CenterAllocRoomAnswer, error) {
	return c.roomDirectoryService.CallAllocRoomRoute(ask)
}
/*
功能: QueryRoomRoute 接收跨节点 gRPC 请求（Game/Insight -> Center.RoomDirectoryActor），按 roomId 查询承载 Room 节点
*/
func (c *CenterRpcImpl) QueryRoomRoute(_ context.Context, ask *rpcpb.CenterQueryRoomRouteAsk) (*rpcpb.CenterQueryRoomRouteAnswer, error) {
	return c.roomDirectoryService.CallQueryRoomRoute(ask)
}
/*
功能: QueryPlayerRoomRoute 接收跨节点 gRPC 请求（Game -> Center.RoomDirectoryActor），按 playerId 反查所在活跃房间路由
*/
func (c *CenterRpcImpl) QueryPlayerRoomRoute(_ context.Context, ask *rpcpb.CenterQueryPlayerRoomAsk) (*rpcpb.CenterQueryPlayerRoomAnswer, error) {
	return c.roomDirectoryService.CallQueryPlayerRoomRoute(ask)
}
/*
功能: UpdateRoomMeta 接收跨节点 gRPC 请求（Room -> Center.RoomDirectoryActor），同步房间状态、帧号、人数、观战数与成员索引
*/
func (c *CenterRpcImpl) UpdateRoomMeta(_ context.Context, ask *rpcpb.CenterUpdateRoomMetaAsk) (*rpcpb.CenterUpdateRoomMetaAnswer, error) {
	return c.roomDirectoryService.CallUpdateRoomMeta(ask)
}
/*
功能: ReleaseRoomRoute 接收跨节点 gRPC 请求（Room/Insight -> Center.RoomDirectoryActor），房间结束释放目录路由与成员占用
*/
func (c *CenterRpcImpl) ReleaseRoomRoute(_ context.Context, ask *rpcpb.CenterReleaseRoomRouteAsk) (*rpcpb.CenterReleaseRoomRouteAnswer, error) {
	return c.roomDirectoryService.CallReleaseRoomRoute(ask)
}
/*
功能: ListActiveRooms 接收运维后台 gRPC 请求（Insight -> Center.RoomDirectoryActor），分页查询全服活跃 MOBA 房间
*/
func (c *CenterRpcImpl) ListActiveRooms(_ context.Context, ask *rpcpb.CenterListActiveRoomsAsk) (*rpcpb.CenterListActiveRoomsAnswer, error) {
	return c.roomDirectoryService.CallListActiveRooms(ask)
}
/*
功能: MatchJoin 接收跨节点 gRPC 请求（Game -> Center.MatchActor），单人玩家加入普通或排位 3v3 匹配队列
*/
func (c *CenterRpcImpl) MatchJoin(_ context.Context, ask *rpcpb.CenterMatchJoinAsk) (*rpcpb.CenterMatchJoinAnswer, error) {
	return c.matchService.CallMatchJoin(ask)
}
/*
功能: MatchRoomJoin 接收跨节点 gRPC 请求（Room -> Center.MatchActor），未满员好友组队房入队补齐剩余席位
*/
func (c *CenterRpcImpl) MatchRoomJoin(_ context.Context, ask *rpcpb.CenterMatchRoomJoinAsk) (*rpcpb.CenterMatchRoomJoinAnswer, error) {
	return c.matchService.CallMatchRoomJoin(ask)
}
/*
功能: MatchCancel 接收跨节点 gRPC 请求（Game -> Center.MatchActor），将玩家移出 3v3 匹配队列
*/
func (c *CenterRpcImpl) MatchCancel(_ context.Context, ask *rpcpb.CenterMatchCancelAsk) (*rpcpb.CenterMatchCancelAnswer, error) {
	return c.matchService.CallMatchCancel(ask)
}
/*
功能: RankUpdate 接收跨节点 gRPC 请求（Game -> Center.RankActor），异步上报玩家最新活跃度/战力/段位刷新三榜
*/
func (c *CenterRpcImpl) RankUpdate(_ context.Context, ask *rpcpb.CenterRankUpdateAsk) (*rpcpb.CenterRankUpdateAnswer, error) {
	return c.rankService.CallRankUpdate(ask)
}
/*
功能: RankQuery 接收跨节点 gRPC 请求（Game/Insight -> Center.RankActor），查询周活跃/英雄战力/排位战绩三榜排行
*/
func (c *CenterRpcImpl) RankQuery(_ context.Context, ask *rpcpb.CenterRankQueryAsk) (*rpcpb.CenterRankQueryAnswer, error) {
	return c.rankService.CallRankQuery(ask)
}
/*
功能: AuctionCreate 接收跨节点 gRPC 请求（Game.PlayerActor -> Center.AuctionActor），创建并持久化新拍卖单
*/
func (c *CenterRpcImpl) AuctionCreate(_ context.Context, ask *rpcpb.CenterAuctionCreateAsk) (*rpcpb.CenterAuctionCreateAnswer, error) {
	return c.auctionService.CallAuctionCreate(ask)
}
/*
功能: AuctionBid 接收跨节点 gRPC 请求（Game.PlayerActor -> Center.AuctionActor），执行拍品竞价并退款原最高出价者
*/
func (c *CenterRpcImpl) AuctionBid(_ context.Context, ask *rpcpb.CenterAuctionBidAsk) (*rpcpb.CenterAuctionBidAnswer, error) {
	return c.auctionService.CallAuctionBid(ask)
}
/*
功能: AuctionList 接收跨节点 gRPC 请求（Game/Insight -> Center.AuctionActor），查询当前全服在拍商品列表
*/
func (c *CenterRpcImpl) AuctionList(_ context.Context, ask *rpcpb.CenterAuctionListAsk) (*rpcpb.CenterAuctionListAnswer, error) {
	return c.auctionService.CallAuctionList(ask)
}
/*
功能: AuctionAdminCancel 接收运维后台 gRPC 请求（Insight -> Center.AuctionActor），强制下架拍品并退款退货
*/
func (c *CenterRpcImpl) AuctionAdminCancel(_ context.Context, ask *rpcpb.CenterAuctionAdminCancelAsk) (*rpcpb.CenterAuctionAdminCancelAnswer, error) {
	return c.auctionService.CallAuctionAdminCancel(ask)
}
/*
功能: SendWorldChat 接收跨节点 gRPC 请求（Game -> Center.WorldChatActor），全服综合频道发言并广播所有 Game 节点
*/
func (c *CenterRpcImpl) SendWorldChat(_ context.Context, ask *rpcpb.CenterSendWorldChatAsk) (*rpcpb.CenterSendWorldChatAnswer, error) {
	return c.worldChatService.CallSendWorldChat(ask)
}

/*
功能: SyncClockAdvance 接收运维后台 gRPC 请求（Insight -> Center），调整全服逻辑时钟偏移并广播集群所有节点
*/
func (c *CenterRpcImpl) SyncClockAdvance(_ context.Context, ask *rpcpb.CenterSyncClockAdvanceAsk) (*rpcpb.CenterSyncClockAdvanceAnswer, error) {
	var newOffset int64
	if ask.GetResetZero() {
		newOffset = 0
	} else {
		newOffset = clock.OffsetMillis() + ask.GetDeltaMs()
	}
	clock.SetOffsetMillis(newOffset)
	if mongo.Db.DbGlobalClock != nil {
		_ = mongo.Db.DbGlobalClock.Replace(globalClockDocID, &db.DbGlobalClock{
			ID:           globalClockDocID,
			OffsetMillis: newOffset,
			UpdatedAt:    clock.NowMillis(),
		})
	}
	commonrpc.BroadcastGames(rpcpb.GameRpcServiceClient.SyncClockOffset, &rpcpb.GameSyncClockOffsetAsk{OffsetMs: newOffset})
	return &rpcpb.CenterSyncClockAdvanceAnswer{Ok: true, OffsetMs: newOffset, ServerTimeMs: clock.NowMillis()}, nil
}

/*
功能: GetClockOffset 接收跨节点 gRPC 请求（Game/Room/Insight -> Center），查询全服统一逻辑时钟偏移量与当前逻辑时间
*/
func (c *CenterRpcImpl) GetClockOffset(_ context.Context, _ *rpcpb.CenterGetClockOffsetAsk) (*rpcpb.CenterGetClockOffsetAnswer, error) {
	return &rpcpb.CenterGetClockOffsetAnswer{OffsetMs: clock.OffsetMillis(), ServerTimeMs: clock.NowMillis()}, nil
}
