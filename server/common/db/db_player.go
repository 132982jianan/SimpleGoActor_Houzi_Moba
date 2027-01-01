package db

import "simplegoactor/server/common/db/moba"

/*
MOBA 玩家聚合主档文档（位于 simplegoactor_moba.db_player）
单玩家聚合文档承载基础档案、英雄养成、背包、战斗统计与每日/每周活动进度，配合 PlayerActor 单写者无锁更新。
*/
type DbPlayer struct {
	PlayerID       int64                     `bson:"_id"` //玩家全局唯一数字 ID（100001 起）
	AccountKey     string                    //所属全局账号主键
	LoginType      int32                     //登录类型（1=账号直登）
	LoginName      string                    //登录账号名
	Nickname       string                    //玩家昵称
	Avatar         string                    //头像标识
	Gender         int32                     //性别（1男 2女）
	Coin           int64                     //金币余额
	SelectedHeroID int32                     //当前出战英雄配置 ID
	SelectedPower  int32                     //当前出战英雄战力（供战力榜冷启动重建）
	SelectedLevel  int32                     //当前出战英雄等级
	SelectedAtt    int32                     //当前出战英雄攻击
	SelectedDef    int32                     //当前出战英雄防御
	Heroes         map[int32]*moba.HeroDoc   //已解锁英雄映射 key=heroId(cId)
	Bag            map[int32]*moba.BagItemDoc//背包道具映射 key=itemId
	Stat           moba.UserStatDoc          //排位/战绩/粉丝统计
	Flag           moba.UserFlagDoc          //每日/每周签到、领金币、抽奖、任务与活跃度进度
	ActiveRoomID   int64                     //当前所在组队/对局房间 ID（空闲为 0）
	ClientIP       string                    //最近登录 IP
	IsRobot        bool                      //是否机器人
	CreatedAt      int64                     //创角时间戳（毫秒）
	UpdatedAt      int64                     //最近更新时间戳（毫秒）
}
