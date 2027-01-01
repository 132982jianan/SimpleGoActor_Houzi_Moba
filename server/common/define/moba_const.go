package define

const (
	MobaMaxTeamSize     = 3          //每队最大人数（3v3）
	MobaTotalMatchSize  = 6          //单局总人数（3v3）
	MobaBotIDBase       = -100000    //机器人玩家 ID 基准（负数区分真人）
	MobaTaskCount       = 7          //每日活跃任务数量（1..7）
	MobaBoxCount        = 7          //活跃度宝箱数量（1..5每日，6..7每周）
	MobaSignInDayMax    = 7          //每周签到天数（1..7）
	MobaMaxTimeActive   = 60         //每日对局时长最多获得活跃度上限
	MobaRepairBatchSize = 100        //断线补帧单批最大帧数
	MobaWorldChatMax    = 100        //综合聊天内存环形缓存最大条数
	MobaRoomChatMax     = 50         //单房间聊天内存缓存最大条数

	// 资产幂等审计流水原因编码
	AssetReasonInitGift        = "INIT_GIFT"
	AssetReasonHeroUnlock      = "HERO_UNLOCK"
	AssetReasonHeroPromote     = "HERO_PROMOTE"
	AssetReasonShopBuy         = "SHOP_BUY"
	AssetReasonBagSell         = "BAG_SELL"
	AssetReasonAuctionList     = "AUCTION_LIST"
	AssetReasonAuctionBid      = "AUCTION_BID"
	AssetReasonAuctionRefund   = "AUCTION_REFUND"
	AssetReasonAuctionSold     = "AUCTION_SOLD"
	AssetReasonAuctionExpired  = "AUCTION_EXPIRED"
	AssetReasonAuctionAdmin    = "AUCTION_ADMIN_CANCEL"
	AssetReasonBattleSettle    = "BATTLE_SETTLE"
	AssetReasonFreeCoin        = "FREE_COIN"
	AssetReasonSignIn          = "SIGN_IN"
	AssetReasonDraw            = "DRAW"
	AssetReasonDailyTaskBox    = "DAILY_TASK_BOX"
	AssetReasonGmAdjust        = "GM_ADJUST"

	// 拍卖状态枚举
	AuctionStatusActive  int32 = 0
	AuctionStatusSold    int32 = 1
	AuctionStatusExpired int32 = 2
	AuctionStatusCancel  int32 = 3

	// 每日任务 ID 常量（对应原 TaskType 1..7）
	TaskAnyBattle    int32 = 1 //参与任意对战
	TaskAnyWinBattle int32 = 2 //赢得任意对战
	TaskRobCart      int32 = 3 //抢夺推车
	TaskProtectCart  int32 = 4 //护送推车
	TaskKillHero     int32 = 5 //击杀英雄
	TaskShareGame    int32 = 6 //分享游戏
	TaskOnlineTime   int32 = 7 //对局活跃时长
)
