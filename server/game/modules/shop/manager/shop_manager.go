package manager

import (
	"fmt"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
商城与背包领域业务管理器（运行于 PlayerActor 单写者上下文）
*/
type ShopManager struct {
	playerService *player.PlayerService `inject:""` //提供玩家金币扣减、背包增删、流水入库与发包能力
}

/*
功能: HandleShopBuy 校验商城货架配置、扣除金币发放道具并记录资产流水
*/
func (m *ShopManager) HandleShopBuy(a *playeractor.PlayerActor, req *clientpb.ShopBuyReq) {
	doc := a.State.Player.Doc
	count := req.GetCount()
	if count <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{Code: clientpb.ErrorCode_ERROR_CODE_INVALID_PARAM})
		return
	}
	shopCfg := config.Tables().TbShopDefine.Get(req.GetShopId())
	if shopCfg == nil || shopCfg.Status != 1 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{Code: clientpb.ErrorCode_SHOP_NOT_OPEN})
		return
	}
	var shelfFound bool
	for _, si := range config.Tables().TbShopItemDefine.GetDataList() {
		if si.ShopId == req.GetShopId() && si.ItemId == req.GetItemId() && si.Status == 1 {
			shelfFound = true
			break
		}
	}
	itemCfg := config.Tables().TbItemDefine.Get(req.GetItemId())
	if !shelfFound || itemCfg == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{Code: clientpb.ErrorCode_SHOP_NOT_OPEN})
		return
	}
	totalCost := int64(itemCfg.Price) * int64(count)
	if doc.Coin < totalCost {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{Code: clientpb.ErrorCode_ASSET_COIN_NOT_ENOUGH})
		return
	}
	if _, exists := doc.Bag[req.GetItemId()]; !exists && int32(len(doc.Bag)) >= config.Global().BagMaxGridCount {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{Code: clientpb.ErrorCode_BAG_GRID_FULL})
		return
	}
	beforeCoin := doc.Coin
	doc.Coin -= totalCost
	m.playerService.AddBagItem(a, req.GetItemId(), count)
	if totalCost > 0 {
		m.playerService.AddActiveValue(a, int32(totalCost))
	}
	m.playerService.SavePlayerNow(a)
	_, _ = m.playerService.InsertAssetLedger(doc.PlayerID, -totalCost, beforeCoin, doc.Coin, req.GetItemId(), count, define.AssetReasonShopBuy, "", "player", fmt.Sprintf("shop:%d", req.GetShopId()))
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{
			{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin},
			{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_ADD, Id: req.GetItemId(), Value: int64(count)},
		},
	})
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_SHOP_BUY_RESP, &clientpb.ShopBuyResp{
		Code:    clientpb.ErrorCode_ERROR_CODE_OK,
		ItemId:  req.GetItemId(),
		Count:   count,
		NewCoin: doc.Coin,
	})
}

/*
功能: HandleBagHandle 处理背包道具出售换取金币并记录资产流水
*/
func (m *ShopManager) HandleBagHandle(a *playeractor.PlayerActor, req *clientpb.BagHandleReq) {
	doc := a.State.Player.Doc
	if req.GetHandleType() != clientpb.BagHandleType_BAG_HANDLE_SELL || req.GetCount() <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BAG_HANDLE_RESP, &clientpb.BagHandleResp{Code: clientpb.ErrorCode_ERROR_CODE_INVALID_PARAM})
		return
	}
	itemCfg := config.Tables().TbItemDefine.Get(req.GetItemId())
	if itemCfg == nil || itemCfg.SellPrice <= 0 {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BAG_HANDLE_RESP, &clientpb.BagHandleResp{Code: clientpb.ErrorCode_BAG_ITEM_CANNOT_SELL})
		return
	}
	if !m.playerService.ConsumeBagItem(a, req.GetItemId(), req.GetCount()) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BAG_HANDLE_RESP, &clientpb.BagHandleResp{Code: clientpb.ErrorCode_BAG_ITEM_NOT_ENOUGH})
		return
	}
	gain := int64(itemCfg.SellPrice) * int64(req.GetCount())
	beforeCoin := doc.Coin
	doc.Coin += gain
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	_, _ = m.playerService.InsertAssetLedger(doc.PlayerID, gain, beforeCoin, doc.Coin, req.GetItemId(), -req.GetCount(), define.AssetReasonBagSell, "", "player", "bagSell")

	remain := int32(0)
	if b := doc.Bag[req.GetItemId()]; b != nil {
		remain = b.Count
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{
			{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin},
			{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_DELETE, Id: req.GetItemId(), Value: int64(req.GetCount())},
		},
	})
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_BAG_HANDLE_RESP, &clientpb.BagHandleResp{
		Code:        clientpb.ErrorCode_ERROR_CODE_OK,
		ItemId:      req.GetItemId(),
		RemainCount: remain,
		NewCoin:     doc.Coin,
	})
}
