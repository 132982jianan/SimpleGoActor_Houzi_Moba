package manager

import (
	"fmt"
	"sort"

	"google.golang.org/protobuf/proto"

	"simplegoactor/server/center/modules/auction/actor"
	"simplegoactor/server/center/modules/onlineroute"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
)

/*
全服持久化拍卖大厅管理器（修复原版纯内存丢拍品、挂拍数量误写、出价未退前出价者金币三大 Bug）
*/
type AuctionManager struct {
	idService          *id.IDService                   `inject:""`
	onlineRouteService *onlineroute.OnlineRouteService `inject:""`
}

func (m *AuctionManager) ensureLoaded(a *actor.AuctionActor) {
	if a.State.Items == nil {
		a.State.Items = make(map[int64]*db.DbAuctionItem)
	}
	if a.State.Loaded || mongo.Db.DbAuctionItem == nil {
		a.State.Loaded = true
		return
	}
	a.State.Loaded = true
	schema := mongo.Schema[db.DbAuctionItem]()
	activeList, err := mongo.Db.DbAuctionItem.FindMany(mongo.Eq(schema, &schema.Status, define.AuctionStatusActive), mongo.NoSort[db.DbAuctionItem](), 500)
	if err != nil {
		return
	}
	for _, it := range activeList {
		if it != nil {
			a.State.Items[it.AuctionID] = it
		}
	}
}

/*
功能: HandleAuctionCreate 校验参数创建拍卖单并持久化至 MongoDB
*/
func (m *AuctionManager) HandleAuctionCreate(a *actor.AuctionActor, ask *rpcpb.CenterAuctionCreateAsk) (*rpcpb.CenterAuctionCreateAnswer, error) {
	m.ensureLoaded(a)
	maxCount := int(config.Global().AuctionMaxCount)
	if maxCount <= 0 {
		maxCount = 100
	}
	if len(a.State.Items) >= maxCount {
		return &rpcpb.CenterAuctionCreateAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_LIST_FULL)}, nil
	}
	for _, existing := range a.State.Items {
		if existing.SellerID == ask.GetSellerId() {
			return &rpcpb.CenterAuctionCreateAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_ALREADY_LISTED)}, nil
		}
	}
	auctionID, err := m.idService.NextAuctionID()
	if err != nil {
		return &rpcpb.CenterAuctionCreateAnswer{ErrorCode: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
	}
	nowMs := clock.NowMillis()
	durSec := int64(config.Global().AuctionDurationSec)
	if durSec <= 0 {
		durSec = 43200
	}
	doc := &db.DbAuctionItem{
		AuctionID:      auctionID,
		SellerID:       ask.GetSellerId(),
		SellerNickname: ask.GetSellerNickname(),
		ItemID:         ask.GetItemId(),
		Count:          ask.GetCount(),
		BiddingPrice:   ask.GetBiddingPrice(),
		ExpireAtMs:     nowMs + durSec*1000,
		Status:         define.AuctionStatusActive,
		CreatedAt:      nowMs,
		UpdatedAt:      nowMs,
	}
	a.State.Items[auctionID] = doc
	if mongo.Db.DbAuctionItem != nil {
		_ = mongo.Db.DbAuctionItem.Replace(auctionID, doc)
	}
	raw, _ := proto.Marshal(toAuctionProto(doc, nowMs))
	return &rpcpb.CenterAuctionCreateAnswer{ErrorCode: 0, AuctionItemRaw: raw}, nil
}

/*
功能: HandleAuctionBid 校验加价竞拍并原子向原最高出价者发起原路退款
*/
func (m *AuctionManager) HandleAuctionBid(a *actor.AuctionActor, ask *rpcpb.CenterAuctionBidAsk) (*rpcpb.CenterAuctionBidAnswer, error) {
	m.ensureLoaded(a)
	doc := a.State.Items[ask.GetAuctionId()]
	if doc == nil || doc.Status != define.AuctionStatusActive {
		return &rpcpb.CenterAuctionBidAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_NOT_FOUND)}, nil
	}
	if doc.SellerID == ask.GetBidderId() {
		return &rpcpb.CenterAuctionBidAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_SELF_BID)}, nil
	}
	if doc.BidderID == ask.GetBidderId() {
		return &rpcpb.CenterAuctionBidAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_ALREADY_HIGHEST)}, nil
	}
	if (doc.BidderID == 0 && ask.GetPrice() <= doc.BiddingPrice) || (doc.BidderID > 0 && ask.GetPrice() <= doc.CurrentPrice) {
		return &rpcpb.CenterAuctionBidAnswer{ErrorCode: int32(clientpb.ErrorCode_AUCTION_BID_TOO_LOW)}, nil
	}

	prevBidderID := doc.BidderID
	prevPrice := doc.CurrentPrice
	nowMs := clock.NowMillis()
	durSec := int64(config.Global().AuctionDurationSec)
	if durSec <= 0 {
		durSec = 43200
	}
	doc.BidderID = ask.GetBidderId()
	doc.BidderNickname = ask.GetBidderNickname()
	doc.CurrentPrice = ask.GetPrice()
	doc.ExpireAtMs = nowMs + durSec*1000
	doc.UpdatedAt = nowMs
	if mongo.Db.DbAuctionItem != nil {
		_ = mongo.Db.DbAuctionItem.Replace(doc.AuctionID, doc)
	}

	// 原子退还上一位出价者的金币（在线即时入账，离线落 db_pending_asset）
	if prevBidderID > 0 && prevPrice > 0 {
		m.deliverAuctionAsset(
			prevBidderID,
			fmt.Sprintf("auction_refund:%d:%d:%d", doc.AuctionID, prevBidderID, nowMs),
			int64(prevPrice), 0, 0,
			define.AssetReasonAuctionRefund,
			fmt.Sprintf("您的竞拍已被超越，已退还 %d 金币", prevPrice),
		)
	}
	raw, _ := proto.Marshal(toAuctionProto(doc, nowMs))
	return &rpcpb.CenterAuctionBidAnswer{ErrorCode: 0, AuctionItemRaw: raw}, nil
}

/*
功能: HandleAuctionList 查询当前全服在拍商品列表与剩余竞拍毫秒数
*/
func (m *AuctionManager) HandleAuctionList(a *actor.AuctionActor, _ *rpcpb.CenterAuctionListAsk) (*rpcpb.CenterAuctionListAnswer, error) {
	m.ensureLoaded(a)
	nowMs := clock.NowMillis()
	list := make([]*db.DbAuctionItem, 0, len(a.State.Items))
	for _, doc := range a.State.Items {
		if doc != nil && doc.Status == define.AuctionStatusActive {
			list = append(list, doc)
		}
	}
	sort.Slice(list, func(i, j int) bool { return list[i].AuctionID < list[j].AuctionID })
	rawList := make([][]byte, 0, len(list))
	for _, doc := range list {
		if b, err := proto.Marshal(toAuctionProto(doc, nowMs)); err == nil {
			rawList = append(rawList, b)
		}
	}
	return &rpcpb.CenterAuctionListAnswer{ErrorCode: 0, AuctionItemsRaw: rawList}, nil
}

/*
功能: HandleAuctionAdminCancel 中心服强制下架拍单并退还卖家道具与最高出价者金币
*/
func (m *AuctionManager) HandleAuctionAdminCancel(a *actor.AuctionActor, ask *rpcpb.CenterAuctionAdminCancelAsk) (*rpcpb.CenterAuctionAdminCancelAnswer, error) {
	m.ensureLoaded(a)
	doc := a.State.Items[ask.GetAuctionId()]
	if doc == nil {
		return &rpcpb.CenterAuctionAdminCancelAnswer{Ok: false, Message: "拍品不存在"}, nil
	}
	doc.Status = define.AuctionStatusCancel
	doc.UpdatedAt = clock.NowMillis()
	delete(a.State.Items, doc.AuctionID)
	if mongo.Db.DbAuctionItem != nil {
		_ = mongo.Db.DbAuctionItem.Replace(doc.AuctionID, doc)
	}
	m.deliverAuctionAsset(doc.SellerID, fmt.Sprintf("auction_admin_ret:%d", doc.AuctionID), 0, doc.ItemID, doc.Count, define.AssetReasonAuctionAdmin, "管理员已下架您的拍品，道具已退回背包")
	if doc.BidderID > 0 && doc.CurrentPrice > 0 {
		m.deliverAuctionAsset(doc.BidderID, fmt.Sprintf("auction_admin_ref:%d", doc.AuctionID), int64(doc.CurrentPrice), 0, 0, define.AssetReasonAuctionAdmin, "您竞拍的道具已被下架，出价金币已原路退还")
	}
	return &rpcpb.CenterAuctionAdminCancelAnswer{Ok: true, Message: "已下架并原路退还"}, nil
}

/*
功能: HandleAuctionTick 定时巡检到期拍单，自动成交发物/打款或流拍退货
*/
func (m *AuctionManager) HandleAuctionTick(a *actor.AuctionActor, ask *rpcpb.CenterAuctionTickAsk) (*rpcpb.CenterAuctionTickAnswer, error) {
	m.ensureLoaded(a)
	nowMs := ask.GetNowMs()
	if nowMs <= 0 {
		nowMs = clock.NowMillis()
	}
	for idVal, doc := range a.State.Items {
		if doc == nil || doc.Status != define.AuctionStatusActive || nowMs < doc.ExpireAtMs {
			continue
		}
		delete(a.State.Items, idVal)
		doc.UpdatedAt = nowMs
		if doc.BidderID > 0 && doc.CurrentPrice > 0 {
			doc.Status = define.AuctionStatusSold
			m.deliverAuctionAsset(doc.BidderID, fmt.Sprintf("auction_buy:%d", doc.AuctionID), 0, doc.ItemID, doc.Count, define.AssetReasonAuctionSold, "恭喜竞拍成功，道具已发放到您的背包！")
			m.deliverAuctionAsset(doc.SellerID, fmt.Sprintf("auction_sell:%d", doc.AuctionID), int64(doc.CurrentPrice), 0, 0, define.AssetReasonAuctionSold, fmt.Sprintf("您的拍品已成交，获得 %d 金币！", doc.CurrentPrice))
		} else {
			doc.Status = define.AuctionStatusExpired
			m.deliverAuctionAsset(doc.SellerID, fmt.Sprintf("auction_exp:%d", doc.AuctionID), 0, doc.ItemID, doc.Count, define.AssetReasonAuctionExpired, "您的拍品已到期流拍，道具已退回背包")
		}
		if mongo.Db.DbAuctionItem != nil {
			_ = mongo.Db.DbAuctionItem.Replace(doc.AuctionID, doc)
		}
	}
	return &rpcpb.CenterAuctionTickAnswer{Ok: true}, nil
}

func (m *AuctionManager) deliverAuctionAsset(playerID int64, key string, coinDelta int64, itemID, itemCount int32, reason, tip string) {
	if onlineAns, err := m.onlineRouteService.CallOnlineRouteActorQuery(&rpcpb.CenterQueryOnlineAsk{PlayerId: playerID}); err == nil && onlineAns != nil && onlineAns.GetOnline() && onlineAns.GetGameNodeId() > 0 {
		commonrpc.PostGame(onlineAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.ApplyAuctionAsset, &rpcpb.GameApplyAuctionAssetAsk{
			PlayerId:       playerID,
			IdempotentKey:  key,
			CoinDelta:      coinDelta,
			ItemId:         itemID,
			ItemCountDelta: itemCount,
			Reason:         reason,
			TipMessage:     tip,
		})
		return
	}
	if mongo.Db.DbPendingAsset != nil {
		_, _ = mongo.Db.DbPendingAsset.Insert(&db.DbPendingAsset{
			ID:             key,
			PlayerID:       playerID,
			CoinDelta:      coinDelta,
			ItemID:         itemID,
			ItemCountDelta: itemCount,
			Reason:         reason,
			TipMessage:     tip,
			Claimed:        false,
			CreatedAt:      clock.NowMillis(),
		})
	}
}

func toAuctionProto(doc *db.DbAuctionItem, nowMs int64) *clientpb.AuctionItemInfo {
	rem := doc.ExpireAtMs - nowMs
	if rem < 0 {
		rem = 0
	}
	return &clientpb.AuctionItemInfo{
		AuctionId:       doc.AuctionID,
		SellerId:        doc.SellerID,
		ItemId:          doc.ItemID,
		Count:           doc.Count,
		OnePrice:        doc.OnePrice,
		BiddingPrice:    doc.BiddingPrice,
		CurrentPrice:    doc.CurrentPrice,
		BidderId:        doc.BidderID,
		BidderNickname:  doc.BidderNickname,
		RemainingTimeMs: rem,
	}
}
