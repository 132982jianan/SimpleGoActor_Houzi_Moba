package rpc

import (
	"context"

	"google.golang.org/grpc"
	"google.golang.org/protobuf/proto"

	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/game/modules/account"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
	sessionactor "simplegoactor/server/game/modules/session/actor"
)

/*
Game 节点对外 gRPC 服务实现（承接 Center / Room / Insight 跨节点推送、顶号与权威资产入账请求）
*/
type GameRpcImpl struct {
	rpcpb.UnimplementedGameRpcServiceServer
	appConfig      *config.AppConfig       `inject:""`
	actorManager   *actor.ActorManager     `inject:""`
	accountService *account.AccountService `inject:""`
	playerService  *player.PlayerService   `inject:""`
}

/*
功能: RegisterGRPC 将本节点 gRPC 服务实现注册到公用 grpc.Server
*/
func (g *GameRpcImpl) RegisterGRPC(grpcServer *grpc.Server) {
	rpcpb.RegisterGameRpcServiceServer(grpcServer, g)
}

/*
功能: KickPlayer 接收跨节点 gRPC 请求（Center/Insight -> Game.AccountActor），跨服顶号或后台封禁强制踢下线
*/
func (g *GameRpcImpl) KickPlayer(_ context.Context, ask *rpcpb.GameKickPlayerAsk) (*rpcpb.GameKickPlayerAnswer, error) {
	if ask.GetAccountKey() != "" {
		_, _ = g.accountService.CallAccountActorKick(ask.GetAccountKey(), &rpcpb.AccountKickInternalAsk{
			TargetSessionId: ask.GetSessionId(),
			LogoutReason:    ask.GetLogoutReason(),
			Message:         ask.GetMessage(),
		})
	} else if ask.GetSessionId() > 0 {
		_ = actor.PostProto(sessionactor.SessionActorID{SessionID: ask.GetSessionId()}, &rpcpb.SessionForceCloseAsk{
			LogoutReason: ask.GetLogoutReason(),
			Message:      ask.GetMessage(),
		})
	}
	return &rpcpb.GameKickPlayerAnswer{Ok: true, Message: "ok"}, nil
}

/*
功能: PushClientMsg 接收跨节点 gRPC 请求（Center/Room/Game -> Game.PlayerActor），将推送协议帧转发给在线客户端
*/
func (g *GameRpcImpl) PushClientMsg(_ context.Context, ask *rpcpb.GamePushClientMsgAsk) (*rpcpb.GamePushClientMsgAnswer, error) {
	if ask.GetBroadcast() {
		count := g.playerService.BroadcastPlayerActorPushRaw(ask.GetMsgId(), ask.GetBody())
		return &rpcpb.GamePushClientMsgAnswer{Ok: true, PushedCount: count}, nil
	}
	pushed := int32(0)
	for _, targetPlayerID := range ask.GetPlayerIds() {
		if targetPlayerID <= 0 {
			continue
		}
		g.playerService.PostPlayerActorPushRaw(targetPlayerID, ask.GetMsgId(), ask.GetBody())
		pushed++
	}
	return &rpcpb.GamePushClientMsgAnswer{Ok: true, PushedCount: pushed}, nil
}

/*
功能: ApplyBattleSettlement 接收对局共识结算 gRPC 请求（Room.MobaRoomActor -> Game.PlayerActor），发放战后金币/经验/道具并更新战绩
*/
func (g *GameRpcImpl) ApplyBattleSettlement(_ context.Context, ask *rpcpb.GameApplyBattleSettlementAsk) (*rpcpb.GameApplyBattleSettlementAnswer, error) {
	if ask.GetPlayerId() > 0 {
		g.playerService.PostPlayerActorApplySettlement(ask.GetPlayerId(), &rpcpb.PlayerApplySettlementAsk{
			BattleId:          ask.GetBattleId(),
			IdempotentKey:     ask.GetIdempotentKey(),
			IsVictory:         ask.GetIsVictory(),
			IsMvp:             ask.GetIsMvp(),
			Kills:             ask.GetKills(),
			Deaths:            ask.GetDeaths(),
			Assists:           ask.GetAssists(),
			RobCartCount:      ask.GetRobCartCount(),
			ProtectCartCount:  ask.GetProtectCartCount(),
			Score:             ask.GetScore(),
			RewardCoin:        ask.GetRewardCoin(),
			RewardExp:         ask.GetRewardExp(),
			BattleDurationMin: ask.GetBattleDurationMin(),
			RewardItemIds:     ask.GetRewardItemIds(),
			RewardItemCounts:  ask.GetRewardItemCounts(),
		})
	}
	return &rpcpb.GameApplyBattleSettlementAnswer{Ok: true}, nil
}

/*
功能: ApplyAuctionAsset 接收拍卖行结算 gRPC 请求（Center.AuctionActor -> Game.PlayerActor），原子执行退款/发物/打款入账
*/
func (g *GameRpcImpl) ApplyAuctionAsset(_ context.Context, ask *rpcpb.GameApplyAuctionAssetAsk) (*rpcpb.GameApplyAuctionAssetAnswer, error) {
	if ask.GetPlayerId() > 0 {
		g.playerService.PostPlayerActorApplyAuctionAsset(ask.GetPlayerId(), &rpcpb.PlayerApplyAuctionAssetAsk{
			IdempotentKey:  ask.GetIdempotentKey(),
			CoinDelta:      ask.GetCoinDelta(),
			ItemId:         ask.GetItemId(),
			ItemCountDelta: ask.GetItemCountDelta(),
			Reason:         ask.GetReason(),
			TipMessage:     ask.GetTipMessage(),
		})
	}
	return &rpcpb.GameApplyAuctionAssetAnswer{Ok: true}, nil
}

/*
功能: NotifyRoomEnded 接收跨节点 gRPC 请求（Room -> Game.PlayerActor），通知玩家房间解散或结算结束并复位大厅状态
*/
func (g *GameRpcImpl) NotifyRoomEnded(_ context.Context, ask *rpcpb.GameNotifyRoomEndedAsk) (*rpcpb.GameNotifyRoomEndedAnswer, error) {
	if ask.GetPlayerId() > 0 {
		g.playerService.PostPlayerActorRoomEnded(ask.GetPlayerId(), &rpcpb.PlayerRoomEndedAsk{
			RoomId: ask.GetRoomId(),
			IsLive: ask.GetIsLive(),
			Reason: ask.GetReason(),
		})
	}
	return &rpcpb.GameNotifyRoomEndedAnswer{Ok: true}, nil
}

/*
功能: NotifyFansChanged 接收跨节点 gRPC 请求（Game -> Game.PlayerActor），异步通知目标玩家更新粉丝数量
*/
func (g *GameRpcImpl) NotifyFansChanged(_ context.Context, ask *rpcpb.GameNotifyFansChangedAsk) (*rpcpb.GameNotifyFansChangedAnswer, error) {
	if ask.GetPlayerId() > 0 {
		g.playerService.PostPlayerActorFansChanged(ask.GetPlayerId(), ask.GetDelta())
	}
	return &rpcpb.GameNotifyFansChangedAnswer{Ok: true}, nil
}

/*
功能: AdminModifyPlayerAsset 接收运维后台 gRPC 请求（Insight -> Game.PlayerActor），在线调整玩家金币/道具/解锁英雄
*/
func (g *GameRpcImpl) AdminModifyPlayerAsset(_ context.Context, ask *rpcpb.GameAdminModifyPlayerAssetAsk) (*rpcpb.GameAdminModifyPlayerAssetAnswer, error) {
	ans, err := g.playerService.CallPlayerActorAdminModifyAsset(ask.GetPlayerId(), &rpcpb.PlayerAdminModifyAssetAsk{
		CoinDelta:      ask.GetCoinDelta(),
		ItemId:         ask.GetItemId(),
		ItemCountDelta: ask.GetItemCountDelta(),
		UnlockHeroId:   ask.GetUnlockHeroId(),
		Operator:       ask.GetOperator(),
		Reason:         ask.GetReason(),
	})
	if err != nil || ans == nil {
		return &rpcpb.GameAdminModifyPlayerAssetAnswer{Ok: false, Message: "在线玩家调度失败"}, nil
	}
	return &rpcpb.GameAdminModifyPlayerAssetAnswer{Ok: ans.GetOk(), Message: ans.GetMessage(), NewCoin: ans.GetNewCoin()}, nil
}

/*
功能: SyncClockOffset 接收时钟广播 gRPC 请求（Center -> 本节点），更新本地进程逻辑时钟偏移量
*/
func (g *GameRpcImpl) SyncClockOffset(_ context.Context, ask *rpcpb.GameSyncClockOffsetAsk) (*rpcpb.GameSyncClockOffsetAnswer, error) {
	clock.SetOffsetMillis(ask.GetOffsetMs())
	nowMs := clock.NowMillis()
	if bodyBytes, err := proto.Marshal(&clientpb.ClockSyncPush{ServerTimeMs: nowMs, OffsetMs: ask.GetOffsetMs()}); err == nil {
		g.playerService.BroadcastPlayerActorPushRaw(int32(clientpb.MsgId_CLOCK_SYNC_PUSH), bodyBytes)
	}
	return &rpcpb.GameSyncClockOffsetAnswer{Ok: true, ServerTimeMs: nowMs}, nil
}

/*
功能: GetNodeStats 接收跨节点 gRPC 请求（Insight -> 本节点），采集并返回内存、协程与 Actor 邮箱实时运行统计
*/
func (g *GameRpcImpl) GetNodeStats(_ context.Context, _ *rpcpb.GameGetNodeStatsAsk) (*rpcpb.GameGetNodeStatsAnswer, error) {
	return &rpcpb.GameGetNodeStatsAnswer{
		NodeId:         g.appConfig.Node.ID,
		OnlineSessions: int32(actor.ActiveCountWith[sessionactor.SessionActorID](g.actorManager)),
		OnlinePlayers:  int32(actor.ActiveCountWith[playeractor.PlayerActorID](g.actorManager)),
		ServerTimeMs:   clock.NowMillis(),
	}, nil
}

/*
功能: GmGetPlayerSummary 接收运维后台 gRPC 请求（Insight -> Game.PlayerActor），读取在线玩家内存中的实时资产与战力摘要
*/
func (g *GameRpcImpl) GmGetPlayerSummary(_ context.Context, ask *rpcpb.GameGmGetPlayerSummaryAsk) (*rpcpb.GameGmGetPlayerSummaryAnswer, error) {
	ans, err := g.playerService.CallPlayerActorGetSummary(ask.GetPlayerId())
	if err != nil || ans == nil || !ans.GetOk() {
		return &rpcpb.GameGmGetPlayerSummaryAnswer{Ok: false}, nil
	}
	return &rpcpb.GameGmGetPlayerSummaryAnswer{
		Ok:             true,
		PlayerId:       ans.GetPlayerId(),
		LoginName:      ans.GetLoginName(),
		Nickname:       ans.GetNickname(),
		Coin:           ans.GetCoin(),
		SelectedHeroId: ans.GetSelectedHeroId(),
		HeroPower:      ans.GetHeroPower(),
		ActiveRoomId:   ans.GetActiveRoomId(),
		UserStatus:     ans.GetUserStatus(),
		Online:         ans.GetOnline(),
		UpdatedAt:      ans.GetUpdatedAt(),
	}, nil
}
