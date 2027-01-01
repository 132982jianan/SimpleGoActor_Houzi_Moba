package manager

import (
	"fmt"
	"google.golang.org/protobuf/proto"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
Game 侧拍卖行代理管理器（运行于 PlayerActor 内，跨节点同步调用 Center.AuctionActor 并具备失败自动回滚）
*/
type AuctionManager struct {
	playerService *player.PlayerService `inject:""` //提供玩家背包/金币预扣回滚、流水记录与客户端发包能力
}

/*
功能: HandleAuctionListItem 扣除背包指定数量道具并向 Center.AuctionActor 创建持久化拍卖单
*/
func (m *AuctionManager) HandleAuctionListItem(a *playeractor.PlayerActor, req *clientpb.AuctionListItemReq) {
	doc := a.State.Player.Doc
	itemCfg := config.Tables().TbItemDefine.Get(req.GetItemId())
	if itemCfg == nil || req.GetCount() <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_LIST_ITEM_RESP, &clientpb.AuctionListItemResp{Code: clientpb.ErrorCode_BAG_ITEM_NOT_ENOUGH})
		return
	}
	if req.GetPrice() < itemCfg.SellPrice {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_LIST_ITEM_RESP, &clientpb.AuctionListItemResp{Code: clientpb.ErrorCode_AUCTION_PRICE_TOO_LOW})
		return
	}
	// 先扣减玩家背包中精确 count 个道具（修复原版 AuctionManager 挂拍剩余量 Bug）
	if !m.playerService.ConsumeBagItem(a, req.GetItemId(), req.GetCount()) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_LIST_ITEM_RESP, &clientpb.AuctionListItemResp{Code: clientpb.ErrorCode_BAG_ITEM_NOT_ENOUGH})
		return
	}
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AuctionCreate, &rpcpb.CenterAuctionCreateAsk{
		SellerId:       doc.PlayerID,
		SellerNickname: doc.Nickname,
		ItemId:         req.GetItemId(),
		Count:          req.GetCount(),
		BiddingPrice:   req.GetPrice(),
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		// Center 拒绝上架则立即回滚道具
		m.playerService.AddBagItem(a, req.GetItemId(), req.GetCount())
		code := clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
		if ans != nil && ans.GetErrorCode() != 0 {
			code = clientpb.ErrorCode(ans.GetErrorCode())
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_LIST_ITEM_RESP, &clientpb.AuctionListItemResp{Code: code})
		return
	}
	m.playerService.SavePlayerNow(a)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_DELETE, Id: req.GetItemId(), Value: int64(req.GetCount())}},
	})
	itemPb := &clientpb.AuctionItemInfo{}
	_ = proto.Unmarshal(ans.GetAuctionItemRaw(), itemPb)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_LIST_ITEM_RESP, &clientpb.AuctionListItemResp{
		Code: clientpb.ErrorCode_ERROR_CODE_OK,
		Item: itemPb,
	})
}

/*
功能: HandleAuctionBid 校验加价竞拍并原子向原最高出价者发起原路退款
*/
func (m *AuctionManager) HandleAuctionBid(a *playeractor.PlayerActor, req *clientpb.AuctionBidReq) {
	doc := a.State.Player.Doc
	bidCost := int64(req.GetPrice())
	if bidCost <= 0 || doc.Coin < bidCost {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_BID_RESP, &clientpb.AuctionBidResp{Code: clientpb.ErrorCode_ASSET_COIN_NOT_ENOUGH})
		return
	}
	// 先预扣金币再同步调用 Center.AuctionActor，失败则立即回滚
	beforeCoin := doc.Coin
	doc.Coin -= bidCost
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AuctionBid, &rpcpb.CenterAuctionBidAsk{
		AuctionId:      req.GetAuctionId(),
		BidderId:       doc.PlayerID,
		BidderNickname: doc.Nickname,
		Price:          req.GetPrice(),
	})
	if err != nil || ans == nil || ans.GetErrorCode() != 0 {
		doc.Coin = beforeCoin
		code := clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE
		if ans != nil && ans.GetErrorCode() != 0 {
			code = clientpb.ErrorCode(ans.GetErrorCode())
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_BID_RESP, &clientpb.AuctionBidResp{Code: code})
		return
	}
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	_, _ = m.playerService.InsertAssetLedger(doc.PlayerID, -bidCost, beforeCoin, doc.Coin, 0, 0, define.AssetReasonAuctionBid, "", "player", fmt.Sprintf("auction:%d", req.GetAuctionId()))
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin}},
	})
	itemPb := &clientpb.AuctionItemInfo{}
	_ = proto.Unmarshal(ans.GetAuctionItemRaw(), itemPb)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_BID_RESP, &clientpb.AuctionBidResp{
		Code:    clientpb.ErrorCode_ERROR_CODE_OK,
		Item:    itemPb,
		NewCoin: doc.Coin,
	})
}

/*
功能: HandleAuctionQueryList 向 Center.AuctionActor 查询在拍商品并回传客户端
*/
func (m *AuctionManager) HandleAuctionQueryList(a *playeractor.PlayerActor, _ *clientpb.AuctionQueryListReq) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AuctionList, &rpcpb.CenterAuctionListAsk{})
	if err != nil || ans == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_QUERY_LIST_RESP, &clientpb.AuctionQueryListResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	items := make([]*clientpb.AuctionItemInfo, 0, len(ans.GetAuctionItemsRaw()))
	for _, raw := range ans.GetAuctionItemsRaw() {
		itemPb := &clientpb.AuctionItemInfo{}
		if proto.Unmarshal(raw, itemPb) == nil {
			items = append(items, itemPb)
		}
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_AUCTION_QUERY_LIST_RESP, &clientpb.AuctionQueryListResp{
		Code:  clientpb.ErrorCode_ERROR_CODE_OK,
		Items: items,
	})
}
