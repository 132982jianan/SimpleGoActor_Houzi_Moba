package util

import (
	"simplegoactor/server/common/config"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/proto/clientpb"
)

/*
功能: GetHeroAttrSpot 读取英雄指定强化维度当前的强化点数
*/
func GetHeroAttrSpot(h *dbmoba.HeroDoc, attrType clientpb.AttrPromoteType) int32 {
	switch attrType {
	case clientpb.AttrPromoteType_ATTR_PROMOTE_ATT:
		return h.AttSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_DEF:
		return h.DefSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_HP:
		return h.HpSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_CRI:
		return h.CriSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_RESU:
		return h.ResuSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_SPEED:
		return h.SpeedSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_CD:
		return h.CdSpot
	case clientpb.AttrPromoteType_ATTR_PROMOTE_HUI_HP:
		return h.HuiHpSpot
	default:
		return 0
	}
}

/*
功能: ApplyHeroAttrSpot 根据新强化点数按 Luban 基础配置重算英雄对应维度战斗属性并返回最新值
*/
func ApplyHeroAttrSpot(h *dbmoba.HeroDoc, attrType clientpb.AttrPromoteType, spot int32) float32 {
	base := config.Tables().TbCharacterDefine.Get(h.HeroID)
	switch attrType {
	case clientpb.AttrPromoteType_ATTR_PROMOTE_ATT:
		h.AttSpot = spot
		baseVal := int32(800)
		if base != nil {
			baseVal = base.Att
		}
		h.Att = baseVal + (h.Level-1)*20 + spot*15
		return float32(h.Att)
	case clientpb.AttrPromoteType_ATTR_PROMOTE_DEF:
		h.DefSpot = spot
		baseVal := int32(400)
		if base != nil {
			baseVal = base.Def
		}
		h.Def = baseVal + (h.Level-1)*10 + spot*10
		return float32(h.Def)
	case clientpb.AttrPromoteType_ATTR_PROMOTE_HP:
		h.HpSpot = spot
		baseVal := int32(2000)
		if base != nil {
			baseVal = base.Hp
		}
		h.Hp = baseVal + (h.Level-1)*100 + spot*50
		return float32(h.Hp)
	case clientpb.AttrPromoteType_ATTR_PROMOTE_CRI:
		h.CriSpot = spot
		baseVal := float32(2.0)
		if base != nil {
			baseVal = base.Cri
		}
		h.Cri = baseVal + float32(spot)*0.5
		return h.Cri
	case clientpb.AttrPromoteType_ATTR_PROMOTE_RESU:
		h.ResuSpot = spot
		baseVal := float32(0)
		if base != nil {
			baseVal = base.Resu
		}
		h.Resu = baseVal + float32(spot)*0.5
		return h.Resu
	case clientpb.AttrPromoteType_ATTR_PROMOTE_SPEED:
		h.SpeedSpot = spot
		baseVal := float32(2.0)
		if base != nil {
			baseVal = base.Speed
		}
		h.SpeedVal = baseVal + float32(spot)*0.02
		h.Speed = int32(h.SpeedVal * 10)
		return h.SpeedVal
	case clientpb.AttrPromoteType_ATTR_PROMOTE_CD:
		h.CdSpot = spot
		baseVal := float32(0)
		if base != nil {
			baseVal = base.Cd
		}
		h.Cd = baseVal + float32(spot)*0.5
		return h.Cd
	case clientpb.AttrPromoteType_ATTR_PROMOTE_HUI_HP:
		h.HuiHpSpot = spot
		baseVal := float32(1.0)
		if base != nil {
			baseVal = base.HuiHp
		}
		h.HuiHp = baseVal + float32(spot)*0.5
		return h.HuiHp
	default:
		return 0
	}
}

/*
功能: LookupPromoteProbability 根据当前强化点数与消耗材料类型查询 Luban AddAttrDefine 强化成功率
*/
func LookupPromoteProbability(spot int32, attrType string) int32 {
	for _, cfg := range config.Tables().TbAddAttrDefine.GetDataList() {
		if cfg.AttrType == attrType && len(cfg.Range) >= 2 && spot >= cfg.Range[0] && spot <= cfg.Range[1] {
			return cfg.Probability
		}
	}
	return 50
}
