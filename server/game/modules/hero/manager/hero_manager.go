package manager

import (
	"fmt"
	"math/rand"
	"strings"
	"unicode/utf8"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	heroutil "simplegoactor/server/game/modules/hero/util"
	"simplegoactor/server/game/modules/player"
	playeractor "simplegoactor/server/game/modules/player/actor"
	playermodel "simplegoactor/server/game/modules/player/model"
)

/*
英雄与个人档案领域业务管理器（运行于 PlayerActor 单写者上下文）
*/
type HeroManager struct {
	playerService *player.PlayerService `inject:""` //提供玩家存档、刷盘、资产流水与客户端发包能力
}

/*
功能: HandleUpdateProfile 校验并更新玩家昵称与性别档案后同步刷新排行榜
*/
func (m *HeroManager) HandleUpdateProfile(a *playeractor.PlayerActor, req *clientpb.UpdateProfileReq) {
	doc := a.State.Player.Doc
	nick := strings.TrimSpace(req.GetNickname())
	if nick != "" {
		if n := utf8.RuneCountInString(nick); n < 1 || n > 16 {
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_UPDATE_PROFILE_RESP, &clientpb.UpdateProfileResp{Code: clientpb.ErrorCode_PROFILE_NICKNAME_INVALID})
			return
		}
		doc.Nickname = nick
	}
	if av := strings.TrimSpace(req.GetAvatar()); av != "" {
		doc.Avatar = av
	}
	if req.GetGender() == 1 || req.GetGender() == 2 {
		doc.Gender = req.GetGender()
	}
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	rpc.PostCenter(rpcpb.CenterRpcServiceClient.UpdateOnlinePlayerStatus, &rpcpb.CenterUpdateOnlineStatusAsk{
		PlayerId:   doc.PlayerID,
		UserStatus: int32(a.State.Player.UserStatus),
		Nickname:   doc.Nickname,
		Avatar:     doc.Avatar,
		HeroId:     doc.SelectedHeroID,
	})
	m.playerService.SyncAllRanksToCenter(a)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_UPDATE_PROFILE_RESP, &clientpb.UpdateProfileResp{
		Code:     clientpb.ErrorCode_ERROR_CODE_OK,
		Nickname: doc.Nickname,
		Avatar:   doc.Avatar,
		Gender:   doc.Gender,
	})
}

/*
功能: HandleHeroUnlock 扣除金币解锁新英雄并初始化 8 维基础属性
*/
func (m *HeroManager) HandleHeroUnlock(a *playeractor.PlayerActor, req *clientpb.HeroUnlockReq) {
	doc := a.State.Player.Doc
	heroID := req.GetHeroId()
	cfg := config.Tables().TbCharacterDefine.Get(heroID)
	if cfg == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_UNLOCK_RESP, &clientpb.HeroUnlockResp{Code: clientpb.ErrorCode_HERO_NOT_FOUND})
		return
	}
	if _, exists := doc.Heroes[heroID]; exists {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_UNLOCK_RESP, &clientpb.HeroUnlockResp{Code: clientpb.ErrorCode_HERO_ALREADY_UNLOCKED})
		return
	}
	cost := int64(cfg.UnlockCoin)
	if cost > 0 && doc.Coin < cost {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_UNLOCK_RESP, &clientpb.HeroUnlockResp{Code: clientpb.ErrorCode_ASSET_COIN_NOT_ENOUGH})
		return
	}
	beforeCoin := doc.Coin
	doc.Coin -= cost
	heroDoc := playermodel.NewHeroDocFromConfig(heroID)
	doc.Heroes[heroID] = heroDoc
	a.State.Player.Dirty = true
	if cost > 0 {
		m.playerService.AddActiveValue(a, int32(cost))
	}
	m.playerService.SavePlayerNow(a)
	_, _ = m.playerService.InsertAssetLedger(doc.PlayerID, -cost, beforeCoin, doc.Coin, 0, 0, define.AssetReasonHeroUnlock, "", "player", fmt.Sprintf("unlockHero:%d", heroID))
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{
		Changes: []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_COIN, Action: clientpb.StatusAction_STATUS_ACTION_UPDATE, Value: doc.Coin}},
	})
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_UNLOCK_RESP, &clientpb.HeroUnlockResp{
		Code:   clientpb.ErrorCode_ERROR_CODE_OK,
		HeroId: heroID,
		Hero:   playermodel.BuildHeroProto(doc.PlayerID, heroDoc),
	})
}

/*
功能: HandleHeroSwitch 切换玩家当前出战主英雄并同步刷新战力榜
*/
func (m *HeroManager) HandleHeroSwitch(a *playeractor.PlayerActor, req *clientpb.HeroSwitchReq) {
	doc := a.State.Player.Doc
	heroID := req.GetHeroId()
	if doc.SelectedHeroID == heroID {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_SWITCH_RESP, &clientpb.HeroSwitchResp{Code: clientpb.ErrorCode_HERO_ALREADY_SELECTED})
		return
	}
	heroDoc := doc.Heroes[heroID]
	if heroDoc == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_SWITCH_RESP, &clientpb.HeroSwitchResp{Code: clientpb.ErrorCode_HERO_NOT_UNLOCKED})
		return
	}
	doc.SelectedHeroID = heroID
	playermodel.SyncSelectedHeroSummary(doc)
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	m.playerService.SyncAllRanksToCenter(a)
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_SWITCH_RESP, &clientpb.HeroSwitchResp{
		Code: clientpb.ErrorCode_ERROR_CODE_OK,
		Hero: playermodel.BuildHeroProto(doc.PlayerID, heroDoc),
	})
}

/*
功能: HandleHeroDetail 查询指定英雄的等级、经验、战力与 8 维强化属性详情
*/
func (m *HeroManager) HandleHeroDetail(a *playeractor.PlayerActor, req *clientpb.HeroDetailReq) {
	doc := a.State.Player.Doc
	targetID := req.GetTargetPlayerId()
	if targetID <= 0 || targetID == doc.PlayerID {
		prof := a.State.Player.BuildPlayerProfile()
		if req.GetHeroId() > 0 && doc.Heroes[req.GetHeroId()] != nil {
			prof.SelectedHero = playermodel.BuildHeroProto(doc.PlayerID, doc.Heroes[req.GetHeroId()])
		}
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_DETAIL_RESP, &clientpb.HeroDetailResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, Profile: prof})
		return
	}
	if mongo.Db.DbPlayer == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_DETAIL_RESP, &clientpb.HeroDetailResp{Code: clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE})
		return
	}
	otherDoc, err := mongo.Db.DbPlayer.FindOne(targetID)
	if err != nil || otherDoc == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_DETAIL_RESP, &clientpb.HeroDetailResp{Code: clientpb.ErrorCode_HERO_NOT_FOUND})
		return
	}
	isFollow := false
	if mongo.Db.DbFollow != nil {
		if fDoc, fErr := mongo.Db.DbFollow.FindOne(playermodel.FormatFollowID(doc.PlayerID, targetID)); fErr == nil && fDoc != nil {
			isFollow = true
		}
	}
	prof := playermodel.BuildPlayerProfileFromDoc(otherDoc, false, clientpb.UserStatus_USER_STATUS_NORMAL, isFollow)
	if req.GetHeroId() > 0 && otherDoc.Heroes != nil && otherDoc.Heroes[req.GetHeroId()] != nil {
		prof.SelectedHero = playermodel.BuildHeroProto(otherDoc.PlayerID, otherDoc.Heroes[req.GetHeroId()])
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_DETAIL_RESP, &clientpb.HeroDetailResp{Code: clientpb.ErrorCode_ERROR_CODE_OK, Profile: prof})
}

/*
功能: HandleHeroAttrPromote 消耗强化宝石或魔符按 Luban 成功率表强化英雄 8 维属性
*/
func (m *HeroManager) HandleHeroAttrPromote(a *playeractor.PlayerActor, req *clientpb.HeroAttrPromoteReq) {
	doc := a.State.Player.Doc
	hero := doc.Heroes[doc.SelectedHeroID]
	if hero == nil {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_ATTR_PROMOTE_RESP, &clientpb.HeroAttrPromoteResp{Code: clientpb.ErrorCode_HERO_NOT_FOUND})
		return
	}
	itemCfg := config.Tables().TbItemDefine.Get(req.GetItemId())
	if itemCfg == nil || !m.playerService.ConsumeBagItem(a, req.GetItemId(), 1) {
		m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_ATTR_PROMOTE_RESP, &clientpb.HeroAttrPromoteResp{Code: clientpb.ErrorCode_HERO_ATTR_ITEM_INVALID})
		return
	}
	// 魔符保护（若勾选，扣减魔符道具 ID=25）
	const mofuItemID int32 = 25
	usedMofu := false
	if req.GetUseMofu() {
		if !m.playerService.ConsumeBagItem(a, mofuItemID, 1) {
			m.playerService.AddBagItem(a, req.GetItemId(), 1)
			m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_ATTR_PROMOTE_RESP, &clientpb.HeroAttrPromoteResp{Code: clientpb.ErrorCode_HERO_ATTR_ITEM_INVALID})
			return
		}
		usedMofu = true
	}

	curSpot := heroutil.GetHeroAttrSpot(hero, req.GetAttrType())
	prob := heroutil.LookupPromoteProbability(curSpot, "GEM")
	step := itemCfg.Spot
	if step <= 0 {
		step = 1
	}

	success := rand.Intn(100) < int(prob)
	if success {
		curSpot += step
	} else if !usedMofu && curSpot > 0 {
		curSpot--
	}
	newVal := heroutil.ApplyHeroAttrSpot(hero, req.GetAttrType(), curSpot)
	playermodel.SyncSelectedHeroSummary(doc)
	a.State.Player.Dirty = true
	m.playerService.SavePlayerNow(a)
	m.playerService.SyncAllRanksToCenter(a)

	changes := []*clientpb.StatusChange{{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_DELETE, Id: req.GetItemId(), Value: 1}}
	if usedMofu {
		changes = append(changes, &clientpb.StatusChange{Type: clientpb.StatusType_STATUS_TYPE_ITEM, Action: clientpb.StatusAction_STATUS_ACTION_DELETE, Id: mofuItemID, Value: 1})
	}
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_STATUS_NOTIFY_PUSH, &clientpb.StatusNotifyPush{Changes: changes})
	m.playerService.SendProtoToPlayer(a, clientpb.MsgId_HERO_ATTR_PROMOTE_RESP, &clientpb.HeroAttrPromoteResp{
		Code:           clientpb.ErrorCode_ERROR_CODE_OK,
		PromoteSuccess: success,
		Spot:           curSpot,
		AttrValue:      newVal,
		Hero:           playermodel.BuildHeroProto(doc.PlayerID, hero),
	})
}
