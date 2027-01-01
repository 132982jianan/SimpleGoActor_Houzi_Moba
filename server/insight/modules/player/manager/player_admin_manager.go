package manager

import (
	"fmt"
	"strconv"
	"strings"

	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/insight/modules/auth"
	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/player/model"
)

/*
Insight 运维后台 MOBA 玩家查档、在线/离线资产调整与金币道具审计流水管理器
*/
type PlayerAdminManager struct {
	authService *auth.AuthService `inject:""`
	idService   *id.IDService     `inject:""`
}

/*
功能: HandleSearchPlayers 按 ID/账号/昵称查询 MOBA 玩家档案并合并在线实时数据
*/
func (m *PlayerAdminManager) HandleSearchPlayers(rawKeyword string) ([]model.PlayerSummaryItem, error) {
	if mongo.Db.DbPlayer == nil {
		return nil, httputil.ServiceUnavailable("player db unavailable")
	}
	keyword := strings.TrimSpace(rawKeyword)
	schema := mongo.Schema[db.DbPlayer]()
	var docs []*db.DbPlayer
	var err error
	if keyword == "" {
		docs, err = mongo.Db.DbPlayer.FindMany(mongo.All[db.DbPlayer](), mongo.SortBy(mongo.Desc(schema, &schema.UpdatedAt)), 50)
	} else if parsedID, parseErr := strconv.ParseInt(keyword, 10, 64); parseErr == nil && parsedID > 0 {
		if singleDoc, findErr := mongo.Db.DbPlayer.FindOne(parsedID); findErr == nil && singleDoc != nil {
			docs = []*db.DbPlayer{singleDoc}
		}
	} else {
		docs, err = mongo.Db.DbPlayer.FindMany(
			mongo.Or(
				mongo.Eq(schema, &schema.AccountKey, keyword),
				mongo.Eq(schema, &schema.LoginName, keyword),
				mongo.Regex(schema, &schema.Nickname, keyword),
			),
			mongo.SortBy(mongo.Desc(schema, &schema.UpdatedAt)),
			50,
		)
	}
	if err != nil {
		return nil, httputil.ServiceUnavailable(err.Error())
	}

	results := make([]model.PlayerSummaryItem, 0, len(docs))
	for _, doc := range docs {
		item := model.PlayerSummaryItem{
			PlayerID:       doc.PlayerID,
			AccountKey:     doc.AccountKey,
			LoginType:      doc.LoginType,
			LoginName:      doc.LoginName,
			Nickname:       doc.Nickname,
			Gender:         doc.Gender,
			Coin:           doc.Coin,
			SelectedHeroID: doc.SelectedHeroID,
			HeroPower:      doc.SelectedPower,
			FightCount:     doc.Stat.FightCount,
			VictoryCount:   doc.Stat.VictoryCount,
			Grade:          doc.Stat.Grade,
			ActiveRoomID:   doc.ActiveRoomID,
			ClientIP:       doc.ClientIP,
			UpdatedAt:      doc.UpdatedAt,
		}
		if rpc.HasDefaultCluster() {
			if onlineAns, qErr := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryOnlinePlayer, &rpcpb.CenterQueryOnlineAsk{PlayerId: doc.PlayerID}); qErr == nil && onlineAns != nil && onlineAns.GetOnline() {
				item.Online = true
				item.GameNodeID = onlineAns.GetGameNodeId()
				if liveAns, lErr := rpc.CallGame(onlineAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.GmGetPlayerSummary, &rpcpb.GameGmGetPlayerSummaryAsk{PlayerId: doc.PlayerID}); lErr == nil && liveAns != nil && liveAns.GetOk() {
					item.Coin = liveAns.GetCoin()
					item.SelectedHeroID = liveAns.GetSelectedHeroId()
					item.HeroPower = liveAns.GetHeroPower()
					item.ActiveRoomID = liveAns.GetActiveRoomId()
					item.UpdatedAt = liveAns.GetUpdatedAt()
				}
			}
		}
		results = append(results, item)
	}
	return results, nil
}

/*
功能: HandleModifyCurrency 运维后台在线/离线调整玩家金币、道具或解锁英雄并写流水
*/
func (m *PlayerAdminManager) HandleModifyCurrency(principal *httputil.AdminPrincipal, remoteIP string, req *model.PlayerModifyCurrencyRequest) (map[string]any, error) {
	if req == nil || req.PlayerID <= 0 {
		return nil, httputil.BadRequest("playerId 必须为正整数")
	}
	if req.CoinDelta == 0 && req.ItemID <= 0 && req.UnlockHeroID <= 0 {
		return nil, httputil.BadRequest("请至少指定一项资产调整内容（金币/道具/解锁英雄）")
	}
	reason := strings.TrimSpace(req.Reason)
	if reason == "" {
		reason = "管理员后台调整 MOBA 资产"
	}

	if rpc.HasDefaultCluster() {
		if onlineAns, qErr := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryOnlinePlayer, &rpcpb.CenterQueryOnlineAsk{PlayerId: req.PlayerID}); qErr == nil && onlineAns != nil && onlineAns.GetOnline() && onlineAns.GetGameNodeId() > 0 {
			rpcAns, rpcErr := rpc.CallGame(onlineAns.GetGameNodeId(), rpcpb.GameRpcServiceClient.AdminModifyPlayerAsset, &rpcpb.GameAdminModifyPlayerAssetAsk{
				PlayerId:       req.PlayerID,
				CoinDelta:      req.CoinDelta,
				ItemId:         req.ItemID,
				ItemCountDelta: req.ItemCountDelta,
				UnlockHeroId:   req.UnlockHeroID,
				Operator:       principal.Username,
				Reason:         reason,
			})
			if rpcErr != nil || rpcAns == nil || !rpcAns.GetOk() {
				msg := "在线调整资产失败"
				if rpcAns != nil && rpcAns.GetMessage() != "" {
					msg = rpcAns.GetMessage()
				}
				return nil, httputil.BadRequest(msg)
			}
			m.authService.RecordAuditLog(principal.Username, "player", "player.asset", fmt.Sprintf("player:%d", req.PlayerID),
				fmt.Sprintf("online coinDelta=%d item=%d*%d unlockHero=%d reason=%s", req.CoinDelta, req.ItemID, req.ItemCountDelta, req.UnlockHeroID, reason),
				true, "ok", remoteIP)
			return map[string]any{"playerId": req.PlayerID, "online": true, "newCoin": rpcAns.GetNewCoin()}, nil
		}
	}

	if mongo.Db.DbPlayer == nil {
		return nil, httputil.ServiceUnavailable("player db unavailable")
	}
	doc, err := mongo.Db.DbPlayer.FindOne(req.PlayerID)
	if err != nil {
		return nil, httputil.ServiceUnavailable(err.Error())
	}
	if doc == nil {
		return nil, httputil.NotFound("未找到该玩家档案")
	}
	beforeCoin := doc.Coin
	nextCoin := beforeCoin + req.CoinDelta
	if nextCoin < 0 {
		return nil, httputil.BadRequest("扣减后金币余额不能为负数")
	}
	doc.Coin = nextCoin
	if req.ItemID > 0 && req.ItemCountDelta != 0 {
		if doc.Bag == nil {
			doc.Bag = make(map[int32]*dbmoba.BagItemDoc)
		}
		cur := doc.Bag[req.ItemID]
		if cur == nil && req.ItemCountDelta > 0 {
			doc.Bag[req.ItemID] = &dbmoba.BagItemDoc{ItemID: req.ItemID, Count: req.ItemCountDelta}
		} else if cur != nil {
			cur.Count += req.ItemCountDelta
			if cur.Count <= 0 {
				delete(doc.Bag, req.ItemID)
			}
		}
	}
	if req.UnlockHeroID > 0 {
		if doc.Heroes == nil {
			doc.Heroes = make(map[int32]*dbmoba.HeroDoc)
		}
		if _, ok := doc.Heroes[req.UnlockHeroID]; !ok {
			doc.Heroes[req.UnlockHeroID] = &dbmoba.HeroDoc{HeroID: req.UnlockHeroID, Level: 1}
		}
	}
	doc.UpdatedAt = clock.NowMillis()
	if err := mongo.Db.DbPlayer.Replace(doc.PlayerID, doc); err != nil {
		return nil, httputil.ServiceUnavailable(err.Error())
	}
	if mongo.Db.DbAssetLedger != nil && m.idService != nil {
		if logID, idErr := m.idService.NextAssetLogID(); idErr == nil {
			_, _ = mongo.Db.DbAssetLedger.Insert(&db.DbAssetLedger{
				LogID:          logID,
				PlayerID:       doc.PlayerID,
				CoinDelta:      req.CoinDelta,
				BeforeCoin:     beforeCoin,
				AfterCoin:      doc.Coin,
				ItemID:         req.ItemID,
				ItemCountDelta: req.ItemCountDelta,
				Reason:         define.AssetReasonGmAdjust,
				IdempotentKey:  fmt.Sprintf("gm:%d:%d", doc.PlayerID, logID),
				Operator:       principal.Username,
				Remark:         reason,
				CreatedAt:      clock.NowMillis(),
			})
		}
	}
	m.authService.RecordAuditLog(principal.Username, "player", "player.asset", fmt.Sprintf("player:%d", req.PlayerID),
		fmt.Sprintf("offline coinDelta=%d item=%d*%d unlockHero=%d reason=%s", req.CoinDelta, req.ItemID, req.ItemCountDelta, req.UnlockHeroID, reason),
		true, "ok", remoteIP)
	return map[string]any{"playerId": req.PlayerID, "online": false, "newCoin": doc.Coin}, nil
}

/*
功能: HandleListAssetLogs 按玩家 ID 与变动原因查询金币/道具审计流水
*/
func (m *PlayerAdminManager) HandleListAssetLogs(rawPlayerID string, rawReason string) ([]*db.DbAssetLedger, error) {
	if mongo.Db.DbAssetLedger == nil {
		return nil, httputil.ServiceUnavailable("asset ledger db unavailable")
	}
	schema := mongo.Schema[db.DbAssetLedger]()
	var filter mongo.Filter[db.DbAssetLedger] = mongo.All[db.DbAssetLedger]()
	hasPID := false
	if pid, err := strconv.ParseInt(strings.TrimSpace(rawPlayerID), 10, 64); err == nil && pid > 0 {
		filter = mongo.Eq(schema, &schema.PlayerID, pid)
		hasPID = true
	}
	if reason := strings.TrimSpace(rawReason); reason != "" {
		rFilter := mongo.Eq(schema, &schema.Reason, reason)
		if hasPID {
			filter = mongo.And(filter, rFilter)
		} else {
			filter = rFilter
		}
	}
	docs, err := mongo.Db.DbAssetLedger.FindMany(filter, mongo.SortBy(mongo.Desc(schema, &schema.CreatedAt)), 100)
	if err != nil {
		return nil, httputil.ServiceUnavailable(err.Error())
	}
	return docs, nil
}
