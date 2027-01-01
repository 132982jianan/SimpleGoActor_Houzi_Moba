package mongo

import (
	"fmt"

	mongodriver "go.mongodb.org/mongo-driver/v2/mongo"

	"simplegoactor/server/common/db"
	"simplegoactor/server/common/etcd"
)

const (
	// 层 1：MOBA 全服业务库 simplegoactor_moba 集合名
	CollectionAccount       = "db_account"
	CollectionPlayer        = "db_player"
	CollectionFollow        = "db_follow"
	CollectionHistoryRecord = "db_history_record"
	CollectionAuctionItem   = "db_auction_item"
	CollectionAssetLedger   = "db_asset_ledger"
	CollectionPendingAsset  = "db_pending_asset"
	CollectionOfflineChat   = "db_offline_chat"
	CollectionIDSeq         = "db_id_seq"
	CollectionGlobalClock   = "db_global_clock"
	CollectionGmBulletin    = "db_gm_bulletin"
	CollectionGmBlock       = "db_gm_block"
	CollectionGmWhitelist   = "db_gm_whitelist"

	// 层 2：运维后台独占库 simplegoactor_insight 集合名
	CollectionGmUser         = "db_gm_user"
	CollectionGmSession      = "db_gm_session"
	CollectionGmOperationLog = "db_gm_operation_log"
	CollectionCfgNamespace   = "db_cfg_namespace"
	CollectionCfgItem        = "db_cfg_item"
	CollectionCfgHistory     = "db_cfg_history"
)

/*
全局两层严格逻辑分库集合注册表（simplegoactor_moba + simplegoactor_insight）
*/
type DbRegistry struct {
	// 层 1：simplegoactor_moba
	DbAccount       *DbCollection[string, db.DbAccount]
	DbPlayer        *DbCollection[int64, db.DbPlayer]
	DbFollow        *DbCollection[string, db.DbFollow]
	DbHistoryRecord *DbCollection[int64, db.DbHistoryRecord]
	DbAuctionItem   *DbCollection[int64, db.DbAuctionItem]
	DbAssetLedger   *DbCollection[int64, db.DbAssetLedger]
	DbPendingAsset  *DbCollection[string, db.DbPendingAsset]
	DbOfflineChat   *DbCollection[int64, db.DbOfflineChat]
	DbIdSeq         *DbCollection[string, db.DbIdSeq]
	DbGlobalClock   *DbCollection[string, db.DbGlobalClock]
	DbGmBulletin    *DbCollection[int64, db.DbGmBulletin]
	DbGmBlock       *DbCollection[int64, db.DbGmBlock]
	DbGmWhitelist   *DbCollection[int64, db.DbGmWhitelist]

	// 层 2：simplegoactor_insight
	DbGmUser         *DbCollection[string, db.DbGmUser]
	DbGmSession      *DbCollection[string, db.DbGmSession]
	DbGmOperationLog *DbCollection[int64, db.DbGmOperationLog]
	DbCfgNamespace   *DbCollection[string, db.DbCfgNamespace]
	DbCfgItem        *DbCollection[string, db.DbCfgItem]
	DbCfgHistory     *DbCollection[int64, db.DbCfgHistory]
}

var Db = &DbRegistry{}

func (dbRegistry *DbRegistry) initScopedCollections(
	nodeKind etcd.NodeKind,
	bizDB *mongodriver.Database,
	insightDB *mongodriver.Database,
) error {
	*dbRegistry = DbRegistry{}
	if bizDB == nil {
		return fmt.Errorf("moba business database handle is nil")
	}

	Db.DbIdSeq = NewDbCollection[string, db.DbIdSeq](bizDB, CollectionIDSeq)
	switch nodeKind {
	case etcd.NodeKindPortal:
		Db.DbAccount = NewDbCollection[string, db.DbAccount](bizDB, CollectionAccount)
		Db.DbGmBulletin = NewDbCollection[int64, db.DbGmBulletin](bizDB, CollectionGmBulletin)
		Db.DbGmBlock = NewDbCollection[int64, db.DbGmBlock](bizDB, CollectionGmBlock)
		Db.DbGmWhitelist = NewDbCollection[int64, db.DbGmWhitelist](bizDB, CollectionGmWhitelist)

	case etcd.NodeKindGame:
		Db.DbAccount = NewDbCollection[string, db.DbAccount](bizDB, CollectionAccount)
		Db.DbPlayer = NewDbCollection[int64, db.DbPlayer](bizDB, CollectionPlayer)
		Db.DbFollow = NewDbCollection[string, db.DbFollow](bizDB, CollectionFollow)
		Db.DbHistoryRecord = NewDbCollection[int64, db.DbHistoryRecord](bizDB, CollectionHistoryRecord)
		Db.DbAssetLedger = NewDbCollection[int64, db.DbAssetLedger](bizDB, CollectionAssetLedger)
		Db.DbPendingAsset = NewDbCollection[string, db.DbPendingAsset](bizDB, CollectionPendingAsset)
		Db.DbOfflineChat = NewDbCollection[int64, db.DbOfflineChat](bizDB, CollectionOfflineChat)
		Db.DbGmBlock = NewDbCollection[int64, db.DbGmBlock](bizDB, CollectionGmBlock)
		Db.DbGmWhitelist = NewDbCollection[int64, db.DbGmWhitelist](bizDB, CollectionGmWhitelist)

		dbAccount := Schema[db.DbAccount]()
		if err := Db.DbAccount.CreateUniqueIndex("uniq_login_type_name", SortBy(
			Asc(dbAccount, &dbAccount.LoginType),
			Asc(dbAccount, &dbAccount.LoginName),
		)); err != nil {
			return err
		}
		dbPlayer := Schema[db.DbPlayer]()
		if err := Db.DbPlayer.CreateUniqueIndex("uniq_player_account_key", SortBy(
			Asc(dbPlayer, &dbPlayer.AccountKey),
		)); err != nil {
			return err
		}
		if err := Db.DbPlayer.CreateIndex("idx_player_nickname", SortBy(
			Asc(dbPlayer, &dbPlayer.Nickname),
		)); err != nil {
			return err
		}
		dbFollow := Schema[db.DbFollow]()
		if err := Db.DbFollow.CreateIndex("idx_follow_follower", SortBy(
			Asc(dbFollow, &dbFollow.FollowerID),
		)); err != nil {
			return err
		}
		if err := Db.DbFollow.CreateIndex("idx_follow_target", SortBy(
			Asc(dbFollow, &dbFollow.TargetID),
		)); err != nil {
			return err
		}
		dbLedger := Schema[db.DbAssetLedger]()
		if err := Db.DbAssetLedger.CreateUniqueIndex("uniq_asset_ledger_idempotent", SortBy(
			Asc(dbLedger, &dbLedger.IdempotentKey),
		)); err != nil {
			return err
		}
		if err := Db.DbAssetLedger.CreateIndex("idx_asset_ledger_player_time", SortBy(
			Asc(dbLedger, &dbLedger.PlayerID),
			Desc(dbLedger, &dbLedger.CreatedAt),
		)); err != nil {
			return err
		}
		dbPending := Schema[db.DbPendingAsset]()
		if err := Db.DbPendingAsset.CreateIndex("idx_pending_player_claimed", SortBy(
			Asc(dbPending, &dbPending.PlayerID),
			Asc(dbPending, &dbPending.Claimed),
		)); err != nil {
			return err
		}
		dbOfflineChat := Schema[db.DbOfflineChat]()
		if err := Db.DbOfflineChat.CreateIndex("idx_offline_chat_to_time", SortBy(
			Asc(dbOfflineChat, &dbOfflineChat.ToPlayerID),
			Asc(dbOfflineChat, &dbOfflineChat.CreatedAt),
		)); err != nil {
			return err
		}

	case etcd.NodeKindRoom:
		Db.DbHistoryRecord = NewDbCollection[int64, db.DbHistoryRecord](bizDB, CollectionHistoryRecord)
		dbHistory := Schema[db.DbHistoryRecord]()
		if err := Db.DbHistoryRecord.CreateIndex("idx_history_players_time", SortBy(
			Asc(dbHistory, &dbHistory.PlayerIDs),
			Desc(dbHistory, &dbHistory.CreatedAt),
		)); err != nil {
			return err
		}

	case etcd.NodeKindCenter:
		Db.DbPlayer = NewDbCollection[int64, db.DbPlayer](bizDB, CollectionPlayer)
		Db.DbAuctionItem = NewDbCollection[int64, db.DbAuctionItem](bizDB, CollectionAuctionItem)
		Db.DbPendingAsset = NewDbCollection[string, db.DbPendingAsset](bizDB, CollectionPendingAsset)
		Db.DbOfflineChat = NewDbCollection[int64, db.DbOfflineChat](bizDB, CollectionOfflineChat)
		Db.DbGlobalClock = NewDbCollection[string, db.DbGlobalClock](bizDB, CollectionGlobalClock)

		dbAuction := Schema[db.DbAuctionItem]()
		if err := Db.DbAuctionItem.CreateIndex("idx_auction_status_expire", SortBy(
			Asc(dbAuction, &dbAuction.Status),
			Asc(dbAuction, &dbAuction.ExpireAtMs),
		)); err != nil {
			return err
		}

	case etcd.NodeKindInsight:
		Db.DbAccount = NewDbCollection[string, db.DbAccount](bizDB, CollectionAccount)
		Db.DbPlayer = NewDbCollection[int64, db.DbPlayer](bizDB, CollectionPlayer)
		Db.DbFollow = NewDbCollection[string, db.DbFollow](bizDB, CollectionFollow)
		Db.DbHistoryRecord = NewDbCollection[int64, db.DbHistoryRecord](bizDB, CollectionHistoryRecord)
		Db.DbAuctionItem = NewDbCollection[int64, db.DbAuctionItem](bizDB, CollectionAuctionItem)
		Db.DbAssetLedger = NewDbCollection[int64, db.DbAssetLedger](bizDB, CollectionAssetLedger)
		Db.DbPendingAsset = NewDbCollection[string, db.DbPendingAsset](bizDB, CollectionPendingAsset)
		Db.DbGlobalClock = NewDbCollection[string, db.DbGlobalClock](bizDB, CollectionGlobalClock)
		Db.DbGmBulletin = NewDbCollection[int64, db.DbGmBulletin](bizDB, CollectionGmBulletin)
		Db.DbGmBlock = NewDbCollection[int64, db.DbGmBlock](bizDB, CollectionGmBlock)
		Db.DbGmWhitelist = NewDbCollection[int64, db.DbGmWhitelist](bizDB, CollectionGmWhitelist)

		dbGmBulletin := Schema[db.DbGmBulletin]()
		if err := Db.DbGmBulletin.CreateIndex("idx_bulletin_type_weight", SortBy(
			Asc(dbGmBulletin, &dbGmBulletin.Type),
			Desc(dbGmBulletin, &dbGmBulletin.Weight),
			Desc(dbGmBulletin, &dbGmBulletin.BeginTime),
		)); err != nil {
			return err
		}
		dbGmBlock := Schema[db.DbGmBlock]()
		if err := Db.DbGmBlock.CreateIndex("idx_block_target_active", SortBy(
			Asc(dbGmBlock, &dbGmBlock.TargetType),
			Asc(dbGmBlock, &dbGmBlock.TargetValue),
			Asc(dbGmBlock, &dbGmBlock.BlockType),
			Asc(dbGmBlock, &dbGmBlock.Removed),
		)); err != nil {
			return err
		}
		dbGmWhitelist := Schema[db.DbGmWhitelist]()
		if err := Db.DbGmWhitelist.CreateUniqueIndex("uniq_whitelist_target", SortBy(
			Asc(dbGmWhitelist, &dbGmWhitelist.TargetType),
			Asc(dbGmWhitelist, &dbGmWhitelist.TargetValue),
		)); err != nil {
			return err
		}
	}

	if nodeKind == etcd.NodeKindInsight {
		if insightDB == nil {
			return fmt.Errorf("insight database handle is nil")
		}
		Db.DbGmUser = NewDbCollection[string, db.DbGmUser](insightDB, CollectionGmUser)
		Db.DbGmSession = NewDbCollection[string, db.DbGmSession](insightDB, CollectionGmSession)
		Db.DbGmOperationLog = NewDbCollection[int64, db.DbGmOperationLog](insightDB, CollectionGmOperationLog)
		Db.DbCfgNamespace = NewDbCollection[string, db.DbCfgNamespace](insightDB, CollectionCfgNamespace)
		Db.DbCfgItem = NewDbCollection[string, db.DbCfgItem](insightDB, CollectionCfgItem)
		Db.DbCfgHistory = NewDbCollection[int64, db.DbCfgHistory](insightDB, CollectionCfgHistory)

		dbGmSession := Schema[db.DbGmSession]()
		dbGmOperationLog := Schema[db.DbGmOperationLog]()
		dbCfgItem := Schema[db.DbCfgItem]()
		dbCfgHistory := Schema[db.DbCfgHistory]()
		if err := Db.DbGmSession.CreateIndex("idx_gm_session_user", SortBy(Asc(dbGmSession, &dbGmSession.Username))); err != nil {
			return err
		}
		if err := Db.DbGmSession.CreateIndex("idx_gm_session_expires", SortBy(Asc(dbGmSession, &dbGmSession.ExpiresAt))); err != nil {
			return err
		}
		if err := Db.DbGmOperationLog.CreateIndex("idx_gm_audit_created", SortBy(Desc(dbGmOperationLog, &dbGmOperationLog.CreatedAt))); err != nil {
			return err
		}
		if err := Db.DbGmOperationLog.CreateIndex("idx_gm_audit_module_created", SortBy(Asc(dbGmOperationLog, &dbGmOperationLog.Module), Desc(dbGmOperationLog, &dbGmOperationLog.CreatedAt))); err != nil {
			return err
		}
		if err := Db.DbCfgItem.CreateIndex("idx_ns_group_dataid", SortBy(Asc(dbCfgItem, &dbCfgItem.Namespace), Asc(dbCfgItem, &dbCfgItem.Group), Asc(dbCfgItem, &dbCfgItem.DataID))); err != nil {
			return err
		}
		if err := Db.DbCfgHistory.CreateIndex("idx_cfg_hist_lookup", SortBy(Asc(dbCfgHistory, &dbCfgHistory.Namespace), Asc(dbCfgHistory, &dbCfgHistory.Group), Asc(dbCfgHistory, &dbCfgHistory.DataID), Desc(dbCfgHistory, &dbCfgHistory.Version))); err != nil {
			return err
		}
		if err := Db.DbCfgHistory.CreateIndex("idx_cfg_hist_created", SortBy(Desc(dbCfgHistory, &dbCfgHistory.CreatedAt))); err != nil {
			return err
		}
	}

	return nil
}
