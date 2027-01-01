package id

import (
	"fmt"
	"sync/atomic"

	"simplegoactor/server/common/db"
	"simplegoactor/server/common/mongo"
)

const (
	seqKeyPlayerID     = "player_id"      //玩家 ID 自增序列
	seqKeyRoomID       = "room_id"        //MOBA 房间 ID 自增序列
	seqKeyBattleID     = "battle_id"      //战局 ID 自增序列
	seqKeyAuctionID    = "auction_id"     //拍卖单 ID 自增序列
	seqKeyAssetLogID   = "asset_log_id"   //资产审计流水 ID 自增序列
	seqKeyChatID       = "chat_id"        //离线聊天记录 ID 自增序列
	seqKeyAuditLogID   = "audit_log_id"   //GM 审计日志 ID 自增序列
	seqKeyBulletinID   = "bulletin_id"    //GM 公告 ID 自增序列
	seqKeyBlockID      = "block_id"       //GM 封禁记录 ID 自增序列
	seqKeyWhitelistID  = "whitelist_id"   //GM 白名单 ID 自增序列
	seqKeyCfgHistoryID = "cfg_history_id" //配置中心历史快照 ID 自增序列

	playerIDBase     int64 = 100000
	roomIDBase       int64 = 100000
	battleIDBase     int64 = 700000
	auctionIDBase    int64 = 10000
	assetLogIDBase   int64 = 7000000
	chatIDBase       int64 = 8000000
	auditLogIDBase   int64 = 1000000
	bulletinIDBase   int64 = 2000000
	blockIDBase      int64 = 3000000
	whitelistIDBase  int64 = 4000000
	cfgHistoryIDBase int64 = 6000000
)

/*
基于 simplegoactor_moba.db_id_seq 的原子自增 ID 分配服务（无 MongoDB 单测自动降级内存原子递增）
*/
type IDService struct {
	memFallback atomic.Int64
}

func (idService *IDService) nextSeq(seqKey string) (int64, error) {
	if mongo.Db.DbIdSeq == nil {
		return idService.memFallback.Add(1), nil
	}
	dbIdSeqSchema := mongo.Schema[db.DbIdSeq]()
	dbIdSeq, err := mongo.Db.DbIdSeq.FindOneAndUpdate(
		mongo.Eq(dbIdSeqSchema, &dbIdSeqSchema.Key, seqKey),
		mongo.Inc(mongo.Assign(dbIdSeqSchema, &dbIdSeqSchema.Seq, 1)),
		true,
	)
	if err != nil {
		return 0, fmt.Errorf("allocate next sequence for %s failed: %w", seqKey, err)
	}
	return dbIdSeq.Seq, nil
}

func (idService *IDService) NextPlayerID() (int64, error) {
	v, err := idService.nextSeq(seqKeyPlayerID)
	if err != nil {
		return 0, err
	}
	return playerIDBase + v, nil
}

func (idService *IDService) NextRoomID() (int64, error) {
	v, err := idService.nextSeq(seqKeyRoomID)
	if err != nil {
		return 0, err
	}
	return roomIDBase + v, nil
}

func (idService *IDService) NextBattleID() (int64, error) {
	v, err := idService.nextSeq(seqKeyBattleID)
	if err != nil {
		return 0, err
	}
	return battleIDBase + v, nil
}

func (idService *IDService) NextAuctionID() (int64, error) {
	v, err := idService.nextSeq(seqKeyAuctionID)
	if err != nil {
		return 0, err
	}
	return auctionIDBase + v, nil
}

func (idService *IDService) NextAssetLogID() (int64, error) {
	v, err := idService.nextSeq(seqKeyAssetLogID)
	if err != nil {
		return 0, err
	}
	return assetLogIDBase + v, nil
}

func (idService *IDService) NextChatID() (int64, error) {
	v, err := idService.nextSeq(seqKeyChatID)
	if err != nil {
		return 0, err
	}
	return chatIDBase + v, nil
}

func (idService *IDService) NextAuditLogID() (int64, error) {
	v, err := idService.nextSeq(seqKeyAuditLogID)
	if err != nil {
		return 0, err
	}
	return auditLogIDBase + v, nil
}

func (idService *IDService) NextBulletinID() (int64, error) {
	v, err := idService.nextSeq(seqKeyBulletinID)
	if err != nil {
		return 0, err
	}
	return bulletinIDBase + v, nil
}

func (idService *IDService) NextBlockID() (int64, error) {
	v, err := idService.nextSeq(seqKeyBlockID)
	if err != nil {
		return 0, err
	}
	return blockIDBase + v, nil
}

func (idService *IDService) NextWhitelistID() (int64, error) {
	v, err := idService.nextSeq(seqKeyWhitelistID)
	if err != nil {
		return 0, err
	}
	return whitelistIDBase + v, nil
}

func (idService *IDService) NextCfgHistoryID() (int64, error) {
	v, err := idService.nextSeq(seqKeyCfgHistoryID)
	if err != nil {
		return 0, err
	}
	return cfgHistoryIDBase + v, nil
}
