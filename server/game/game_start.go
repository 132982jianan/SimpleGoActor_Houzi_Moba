package game

import (
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/account"
	accounthandler "simplegoactor/server/game/modules/account/handler"
	accountmgr "simplegoactor/server/game/modules/account/manager"
	"simplegoactor/server/game/modules/activity"
	activityhandler "simplegoactor/server/game/modules/activity/handler"
	activitymgr "simplegoactor/server/game/modules/activity/manager"
	"simplegoactor/server/game/modules/actorhandler"
	"simplegoactor/server/game/modules/auction"
	auctionhandler "simplegoactor/server/game/modules/auction/handler"
	auctionmgr "simplegoactor/server/game/modules/auction/manager"
	"simplegoactor/server/game/modules/battle"
	battlehandler "simplegoactor/server/game/modules/battle/handler"
	battlemgr "simplegoactor/server/game/modules/battle/manager"
	"simplegoactor/server/game/modules/hero"
	herohandler "simplegoactor/server/game/modules/hero/handler"
	heromgr "simplegoactor/server/game/modules/hero/manager"
	"simplegoactor/server/game/modules/network"
	"simplegoactor/server/game/modules/player"
	playermgr "simplegoactor/server/game/modules/player/manager"
	"simplegoactor/server/game/modules/roommatch"
	roommatchhandler "simplegoactor/server/game/modules/roommatch/handler"
	roommatchmgr "simplegoactor/server/game/modules/roommatch/manager"
	gamerpc "simplegoactor/server/game/modules/rpc"
	"simplegoactor/server/game/modules/session"
	sessionhandler "simplegoactor/server/game/modules/session/handler"
	sessionmgr "simplegoactor/server/game/modules/session/manager"
	"simplegoactor/server/game/modules/shop"
	shophandler "simplegoactor/server/game/modules/shop/handler"
	shopmgr "simplegoactor/server/game/modules/shop/manager"
	"simplegoactor/server/game/modules/social"
	socialhandler "simplegoactor/server/game/modules/social/handler"
	socialmgr "simplegoactor/server/game/modules/social/manager"
)

/*
功能: Init 统一注册 MOBA Game 接入与玩家领域逻辑服全部单一职责业务模块与 46 个独立客户端协议处理器到 DI 容器（零 init()）
*/
func Init(container *di.Container) {
	dispatcher := &network.ClientMsgDispatcher{}

	container.Provide(
		////////// 1. 网络网关与客户端协议分发器（2）//////////
		dispatcher,
		&network.WSServerService{},

		////////// 2. 会话、账号与玩家单写者核心领域（6）//////////
		&sessionmgr.SessionManager{},
		&session.SessionService{},
		&playermgr.PlayerManager{},
		&player.PlayerService{},
		&accountmgr.AccountManager{},
		&account.AccountService{},

		////////// 3. MOBA 7 大单一职责业务领域模块（14）//////////
		// 3.1 英雄与个人档案模块
		&heromgr.HeroManager{},
		&hero.HeroService{},
		// 3.2 商城与背包模块
		&shopmgr.ShopManager{},
		&shop.ShopService{},
		// 3.3 拍卖行代理模块
		&auctionmgr.AuctionManager{},
		&auction.AuctionService{},
		// 3.4 社交关注与多频道聊天模块
		&socialmgr.SocialManager{},
		&social.SocialService{},
		// 3.5 好友组队、3v3 匹配与断线重连模块
		&roommatchmgr.RoomMatchManager{},
		&roommatch.RoomMatchService{},
		// 3.6 3v3 帧同步战斗与直播观战模块
		&battlemgr.BattleManager{},
		&battle.BattleService{},
		// 3.7 活跃运营、全服三榜与历史战绩模块
		&activitymgr.ActivityManager{},
		&activity.ActivityService{},

		////////// 4. 本节点 ActorHandler 注册器（3）//////////
		&actorhandler.SessionActorHandler{},
		&actorhandler.AccountActorHandler{},
		&actorhandler.PlayerActorHandler{},

		////////// 5. 对外 gRPC 服务（1）//////////
		&gamerpc.GameRpcImpl{},
	)

	// 集中全量绑定全部 46 个奇数客户端请求协议（每协议独立 1 类 1 文件，由 TestAllNodeKindsDIWiring 强制验收零遗漏）
	network.BindHandlers(container, dispatcher, map[clientpb.MsgId]any{
		// 1. 会话与账号登录（session / account）
		clientpb.MsgId_HEART_REQ:        &sessionhandler.MsgHeartHandler{},
		clientpb.MsgId_PLAYER_LOGIN_REQ: &accounthandler.MsgPlayerLoginHandler{},

		// 2. 英雄与档案（hero）
		clientpb.MsgId_UPDATE_PROFILE_REQ:    &herohandler.MsgUpdateProfileHandler{},
		clientpb.MsgId_HERO_UNLOCK_REQ:       &herohandler.MsgHeroUnlockHandler{},
		clientpb.MsgId_HERO_SWITCH_REQ:       &herohandler.MsgHeroSwitchHandler{},
		clientpb.MsgId_HERO_DETAIL_REQ:       &herohandler.MsgHeroDetailHandler{},
		clientpb.MsgId_HERO_ATTR_PROMOTE_REQ: &herohandler.MsgHeroAttrPromoteHandler{},

		// 3. 商城与背包（shop）
		clientpb.MsgId_SHOP_BUY_REQ:   &shophandler.MsgShopBuyHandler{},
		clientpb.MsgId_BAG_HANDLE_REQ: &shophandler.MsgBagHandleHandler{},

		// 4. 拍卖行（auction）
		clientpb.MsgId_AUCTION_LIST_ITEM_REQ:  &auctionhandler.MsgAuctionListItemHandler{},
		clientpb.MsgId_AUCTION_BID_REQ:        &auctionhandler.MsgAuctionBidHandler{},
		clientpb.MsgId_AUCTION_QUERY_LIST_REQ: &auctionhandler.MsgAuctionQueryListHandler{},

		// 5. 社交与多频道聊天（social）
		clientpb.MsgId_FOLLOW_OP_REQ:         &socialhandler.MsgFollowOpHandler{},
		clientpb.MsgId_FOLLOW_LIST_REQ:       &socialhandler.MsgFollowListHandler{},
		clientpb.MsgId_PLAYER_SEARCH_REQ:     &socialhandler.MsgPlayerSearchHandler{},
		clientpb.MsgId_USER_STATUS_QUERY_REQ: &socialhandler.MsgUserStatusQueryHandler{},
		clientpb.MsgId_CHAT_SEND_REQ:         &socialhandler.MsgChatSendHandler{},

		// 6. 好友组队、3v3 匹配与断线重连（roommatch）
		clientpb.MsgId_ROOM_VALIDATE_OPEN_REQ: &roommatchhandler.MsgRoomValidateOpenHandler{},
		clientpb.MsgId_ROOM_MY_REQ:            &roommatchhandler.MsgRoomMyHandler{},
		clientpb.MsgId_ROOM_INVITE_REQ:        &roommatchhandler.MsgRoomInviteHandler{},
		clientpb.MsgId_ROOM_INVITE_REPLY_REQ:  &roommatchhandler.MsgRoomInviteReplyHandler{},
		clientpb.MsgId_ROOM_APPLY_JOIN_REQ:    &roommatchhandler.MsgRoomApplyJoinHandler{},
		clientpb.MsgId_ROOM_APPLY_REPLY_REQ:   &roommatchhandler.MsgRoomApplyReplyHandler{},
		clientpb.MsgId_ROOM_KICK_REQ:          &roommatchhandler.MsgRoomKickHandler{},
		clientpb.MsgId_ROOM_LEAVE_REQ:         &roommatchhandler.MsgRoomLeaveHandler{},
		clientpb.MsgId_ROOM_START_GAME_REQ:    &roommatchhandler.MsgRoomStartGameHandler{},
		clientpb.MsgId_MATCH_START_REQ:        &roommatchhandler.MsgMatchStartHandler{},
		clientpb.MsgId_MATCH_CANCEL_REQ:       &roommatchhandler.MsgMatchCancelHandler{},
		clientpb.MsgId_RECONNECT_BATTLE_REQ:   &roommatchhandler.MsgReconnectBattleHandler{},

		// 7. 3v3 帧同步战斗与直播观战（battle）
		clientpb.MsgId_BATTLE_PERCENT_REQ:      &battlehandler.MsgBattlePercentHandler{},
		clientpb.MsgId_BATTLE_START_READY_REQ:  &battlehandler.MsgBattleStartReadyHandler{},
		clientpb.MsgId_BATTLE_FRAME_INPUT_REQ:  &battlehandler.MsgBattleFrameInputHandler{},
		clientpb.MsgId_BATTLE_REPAIR_FRAME_REQ: &battlehandler.MsgBattleRepairFrameHandler{},
		clientpb.MsgId_BATTLE_UPLOAD_SCORE_REQ: &battlehandler.MsgBattleUploadScoreHandler{},
		clientpb.MsgId_BATTLE_TEAM_INFO_REQ:    &battlehandler.MsgBattleTeamInfoHandler{},
		clientpb.MsgId_BATTLE_GAME_OVER_REQ:    &battlehandler.MsgBattleGameOverHandler{},
		clientpb.MsgId_LIVE_ENTER_REQ:          &battlehandler.MsgLiveEnterHandler{},
		clientpb.MsgId_LIVE_LEAVE_REQ:          &battlehandler.MsgLiveLeaveHandler{},

		// 8. 活跃运营、全服三榜与历史战绩（activity）
		clientpb.MsgId_FREE_COIN_REQ:      &activityhandler.MsgFreeCoinHandler{},
		clientpb.MsgId_SIGN_IN_REQ:        &activityhandler.MsgSignInHandler{},
		clientpb.MsgId_DRAW_REQ:           &activityhandler.MsgDrawHandler{},
		clientpb.MsgId_DAILY_TASK_BOX_REQ: &activityhandler.MsgDailyTaskBoxHandler{},
		clientpb.MsgId_SHARE_GAME_REQ:     &activityhandler.MsgShareGameHandler{},
		clientpb.MsgId_RANK_LIST_REQ:      &activityhandler.MsgRankListHandler{},
		clientpb.MsgId_HISTORY_LIST_REQ:   &activityhandler.MsgHistoryListHandler{},
		clientpb.MsgId_HISTORY_DETAIL_REQ: &activityhandler.MsgHistoryDetailHandler{},
	})
}
