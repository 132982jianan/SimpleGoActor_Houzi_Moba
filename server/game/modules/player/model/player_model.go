package model

import (
	"fmt"
	"math"

	"simplegoactor/server/common/config"
	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/proto/clientpb"
)

/*
MOBA 在线玩家内存聚合模型（仅在所属 PlayerActor 单协程内无锁读写）
*/
type PlayerModel struct {
	Doc              *db.DbPlayer
	SessionID        int64
	ActiveRoomNodeID int32 //当前组队或战斗房间所在 Room 节点 ID
	LiveRoomID       int64 //当前正在观看直播的房间 ID
	LiveRoomNodeID   int32 //直播房间所在 Room 节点 ID
	LiveHostPlayerID int64 //正在观战的主播 ID
	UserStatus       clientpb.UserStatus
	Dirty            bool
}

/*
功能: NewHeroDocFromConfig 按 Luban CharacterDefine 初始化英雄养成文档
*/
func NewHeroDocFromConfig(heroID int32) *dbmoba.HeroDoc {
	cfg := config.Tables().TbCharacterDefine.Get(heroID)
	if cfg == nil {
		return &dbmoba.HeroDoc{HeroID: heroID, Level: 1, Att: 800, Def: 400, Hp: 2000, Speed: 20, SpeedVal: 2.0, Power: 1600}
	}
	h := &dbmoba.HeroDoc{
		HeroID:   heroID,
		Level:    1,
		Exp:      0,
		Att:      cfg.Att,
		Def:      cfg.Def,
		Hp:       cfg.Hp,
		Cri:      cfg.Cri,
		Resu:     cfg.Resu,
		Speed:    int32(math.Round(float64(cfg.Speed) * 10)),
		SpeedVal: cfg.Speed,
		Cd:       cfg.Cd,
		HuiHp:    cfg.HuiHp,
	}
	RecalcHeroPower(h)
	return h
}

/*
功能: RecalcHeroPower 统一重算英雄综合战力 cPower
*/
func RecalcHeroPower(h *dbmoba.HeroDoc) {
	if h == nil {
		return
	}
	power := float64(h.Att)*1.5 + float64(h.Def)*1.5 + float64(h.Hp)*0.2 +
		float64(h.Cri)*20 + float64(h.Resu)*20 + float64(h.Speed)*10 +
		float64(h.Cd)*20 + float64(h.HuiHp)*15 + float64(h.Level)*50
	h.Power = int32(math.Round(power))
}

/*
功能: HeroLevelNeedExp 计算英雄升级所需经验
*/
func HeroLevelNeedExp(level int32) int32 {
	if level < 1 {
		level = 1
	}
	return level * 100
}

/*
功能: BuildHeroProto 将英雄文档转换为客户端 Protobuf 结构
*/
func BuildHeroProto(playerID int64, h *dbmoba.HeroDoc) *clientpb.HeroInfo {
	if h == nil {
		return nil
	}
	return &clientpb.HeroInfo{
		HeroId:     h.HeroID,
		Level:      h.Level,
		Exp:        h.Exp,
		LevelExp:   HeroLevelNeedExp(h.Level),
		PlayerId:   playerID,
		Att:        h.Att,
		Def:        h.Def,
		Hp:         h.Hp,
		Cri:        h.Cri,
		Resu:       h.Resu,
		Speed:      h.Speed,
		SpeedValue: h.SpeedVal,
		Cd:         h.Cd,
		HuiHp:      h.HuiHp,
		AttSpot:    h.AttSpot,
		DefSpot:    h.DefSpot,
		HpSpot:     h.HpSpot,
		CriSpot:    h.CriSpot,
		ResuSpot:   h.ResuSpot,
		SpeedSpot:  h.SpeedSpot,
		CdSpot:     h.CdSpot,
		HuiHpSpot:  h.HuiHpSpot,
		Power:      h.Power,
	}
}

/*
功能: BuildPlayerProfile 将玩家主档转换为全量 PlayerProfile
*/
func (pm *PlayerModel) BuildPlayerProfile() *clientpb.PlayerProfile {
	return BuildPlayerProfileFromDoc(pm.Doc, pm.SessionID > 0, pm.UserStatus, false)
}

/*
功能: BuildPlayerProfileFromDoc 从 DbPlayer 构造客户端 PlayerProfile
*/
func BuildPlayerProfileFromDoc(doc *db.DbPlayer, online bool, status clientpb.UserStatus, isFollow bool) *clientpb.PlayerProfile {
	if doc == nil {
		return nil
	}
	unlocked := make([]int32, 0, len(doc.Heroes))
	for hid := range doc.Heroes {
		unlocked = append(unlocked, hid)
	}
	bag := make([]*clientpb.BagItem, 0, len(doc.Bag))
	for _, b := range doc.Bag {
		if b == nil || b.Count <= 0 {
			continue
		}
		itemCfg := config.Tables().TbItemDefine.Get(b.ItemID)
		sellPrice := int32(0)
		itemType := b.Type
		if itemCfg != nil {
			sellPrice = itemCfg.SellPrice
			itemType = itemCfg.ItemType
		}
		bag = append(bag, &clientpb.BagItem{
			ItemId: b.ItemID,
			Count:  b.Count,
			Type:   itemType,
			Money:  sellPrice,
			IsUse:  b.IsUse,
		})
	}
	var selected *dbmoba.HeroDoc
	if doc.Heroes != nil {
		selected = doc.Heroes[doc.SelectedHeroID]
	}
	return &clientpb.PlayerProfile{
		PlayerId:         doc.PlayerID,
		LoginName:        doc.LoginName,
		Nickname:         doc.Nickname,
		Avatar:           doc.Avatar,
		Gender:           doc.Gender,
		Coin:             doc.Coin,
		SelectedHero:     BuildHeroProto(doc.PlayerID, selected),
		UnlockedHeroIds:  unlocked,
		Bag:              bag,
		IsFollow:         isFollow,
		Online:           online,
		FansCount:        doc.Stat.FansCount,
		UserStatus:       status,
		TodayActiveValue: doc.Flag.TodayActiveValue,
		WeekActiveValue:  doc.Flag.WeekActiveValue,
		IsRobot:          doc.IsRobot,
	}
}

/*
功能: BuildRoomMember 构造用于匹配/进房的 RoomMember 快照（附带竞技道具）
*/
func (pm *PlayerModel) BuildRoomMember(teamType clientpb.TeamType) *clientpb.RoomMember {
	doc := pm.Doc
	sports := make([]*clientpb.BagItem, 0, 8)
	for _, b := range doc.Bag {
		if b == nil || b.Count <= 0 {
			continue
		}
		itemCfg := config.Tables().TbItemDefine.Get(b.ItemID)
		if itemCfg != nil && itemCfg.ItemType == 0 {
			sports = append(sports, &clientpb.BagItem{
				ItemId: b.ItemID,
				Count:  b.Count,
				Type:   itemCfg.ItemType,
				Money:  itemCfg.SellPrice,
				IsUse:  true,
			})
		}
	}
	return &clientpb.RoomMember{
		PlayerId:    doc.PlayerID,
		Nickname:    doc.Nickname,
		Avatar:      doc.Avatar,
		HeroId:      doc.SelectedHeroID,
		TeamType:    teamType,
		IsRobot:     doc.IsRobot,
		Profile:     pm.BuildPlayerProfile(),
		SportsItems: sports,
	}
}

/*
功能: BuildRankEntry 构造用于 Center.RankActor 的排行条目快照
*/
func BuildRankEntry(doc *db.DbPlayer, onlineStatus int32) *clientpb.RankUserEntry {
	if doc == nil {
		return nil
	}
	return &clientpb.RankUserEntry{
		PlayerId:     doc.PlayerID,
		HeroId:       doc.SelectedHeroID,
		Gender:       doc.Gender,
		OnlineStatus: onlineStatus,
		HeroLevel:    doc.SelectedLevel,
		HeroPower:    doc.SelectedPower,
		HeroAtt:      doc.SelectedAtt,
		HeroDef:      doc.SelectedDef,
		Nickname:     doc.Nickname,
		Avatar:       doc.Avatar,
		FansCount:    doc.Stat.FansCount,
		Grade:        doc.Stat.Grade,
		VictoryCount: doc.Stat.VictoryCount,
		FightCount:   doc.Stat.FightCount,
		MvpCount:     doc.Stat.MvpCount,
		ActiveValue:  doc.Flag.WeekActiveValue,
	}
}

/*
功能: SyncSelectedHeroSummary 同步当前出战英雄关键指标到 DbPlayer 顶层便于排行与查档
*/
func SyncSelectedHeroSummary(doc *db.DbPlayer) {
	if doc == nil || doc.Heroes == nil {
		return
	}
	h := doc.Heroes[doc.SelectedHeroID]
	if h == nil {
		return
	}
	RecalcHeroPower(h)
	doc.SelectedPower = h.Power
	doc.SelectedLevel = h.Level
	doc.SelectedAtt = h.Att
	doc.SelectedDef = h.Def
}

/*
功能: EnsureFlagMaps 初始化玩家每日/每周活动进度映射
*/
func EnsureFlagMaps(doc *db.DbPlayer) {
	if doc.Heroes == nil {
		doc.Heroes = make(map[int32]*dbmoba.HeroDoc)
	}
	if doc.Bag == nil {
		doc.Bag = make(map[int32]*dbmoba.BagItemDoc)
	}
	if doc.Flag.SignInDayMap == nil {
		doc.Flag.SignInDayMap = make(map[int32]int32)
		for day := int32(1); day <= 8; day++ {
			doc.Flag.SignInDayMap[day] = 0
		}
	}
	if doc.Flag.DailyTaskMap == nil {
		doc.Flag.DailyTaskMap = make(map[int32]*dbmoba.UserTaskDoc)
	}
	taskNeeds := map[int32]int32{
		define.TaskAnyBattle:    1,
		define.TaskAnyWinBattle: 1,
		define.TaskRobCart:      3,
		define.TaskProtectCart:  3,
		define.TaskKillHero:     5,
		define.TaskShareGame:    1,
		define.TaskOnlineTime:   30,
	}
	for taskID := int32(1); taskID <= define.MobaTaskCount; taskID++ {
		if _, ok := doc.Flag.DailyTaskMap[taskID]; !ok {
			doc.Flag.DailyTaskMap[taskID] = &dbmoba.UserTaskDoc{
				TaskID:  taskID,
				NeedNum: taskNeeds[taskID],
			}
		}
	}
}

/*
功能: FormatFollowID 构造 db_follow 主键
*/
func FormatFollowID(followerID, targetID int64) string {
	return fmt.Sprintf("%d:%d", followerID, targetID)
}
