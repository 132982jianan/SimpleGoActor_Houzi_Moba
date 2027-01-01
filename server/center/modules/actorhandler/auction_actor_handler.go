package actorhandler

import (
	"simplegoactor/server/center/modules/auction"
	"simplegoactor/server/center/modules/auction/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 AuctionActor（持久化拍卖行与原路退款）消息注册器
*/
type AuctionActorHandler struct {
	auctionService *auction.AuctionService `inject:""` //承接拍单创建、加价竞拍、到期结算与运维强下架
}

/*
功能: RegisterActorHandlers 注册 AuctionActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *AuctionActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.AuctionActorID, *actor.AuctionActorState]()

	//功能：（Game.PlayerActor -> Center.AuctionActor）玩家扣除背包道具后创建新拍单并持久化至 MongoDB。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAuctionCreateAsk, *rpcpb.CenterAuctionCreateAnswer](b, h.auctionService.HandleAuctionCreate)

	//功能：（Game.PlayerActor -> Center.AuctionActor）玩家出价竞拍，校验最高价并向原最高出价者原子退款。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAuctionBidAsk, *rpcpb.CenterAuctionBidAnswer](b, h.auctionService.HandleAuctionBid)

	//功能：（Game.PlayerActor / Insight.RoomOpsManager -> Center.AuctionActor）查询当前在拍全量拍单与剩余竞拍时间。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAuctionListAsk, *rpcpb.CenterAuctionListAnswer](b, h.auctionService.HandleAuctionList)

	//功能：（Insight.RoomOpsManager -> Center.AuctionActor）运维后台强制下架违规拍品并退还道具与竞拍金币。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAuctionAdminCancelAsk, *rpcpb.CenterAuctionAdminCancelAnswer](b, h.auctionService.HandleAuctionAdminCancel)

	//功能：（Center.AuctionService.Timer -> Center.AuctionActor）每秒巡检到期拍单，自动成交发物给买家/打款给卖家或流拍退货。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterAuctionTickAsk, *rpcpb.CenterAuctionTickAnswer](b, h.auctionService.HandleAuctionTick)

	//功能：（Center.AuctionService.Stop -> Center.AuctionActor）Center 节点优雅停服关闭拍卖定时器。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.auctionService.HandleAuctionShutdown)
}
