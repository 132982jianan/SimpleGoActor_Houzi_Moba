package moba

/*
单个已解锁英雄养成与 8 维强化属性子文档
*/
type HeroDoc struct {
	HeroID    int32   //英雄配置 ID（1/2/3...）
	Level     int32   //英雄等级
	Exp       int32   //当前经验
	Att       int32   //攻击
	Def       int32   //防御
	Hp        int32   //血量
	Cri       float32 //暴击率
	Resu      float32 //复活率
	Speed     int32   //移速显示值
	SpeedVal  float32 //实际移速浮点值
	Cd        float32 //冷却缩减率
	HuiHp     float32 //每 5 秒回血率
	AttSpot   int32   //攻击强化点
	DefSpot   int32   //防御强化点
	HpSpot    int32   //血量强化点
	CriSpot   int32   //暴击强化点
	ResuSpot  int32   //复活强化点
	SpeedSpot int32   //移速强化点
	CdSpot    int32   //减 CD 强化点
	HuiHpSpot int32   //回血强化点
	Power     int32   //英雄综合战力 cPower
}
