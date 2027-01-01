import { simplegoactor } from '../../../Proto/clientProto';
import { WebSocketManager } from '../../ClientCore/Network/WebSocketManager';

const pb = simplegoactor.client;
const MsgId = pb.MsgId;

/**
 * MOBA 大厅/养成/商城/拍卖/社交/活动/组队/匹配 协议发送助手（取代原版散乱的 Services/*.ts）
 */
export class MobaHelper {
    // ==================== 档案与英雄 ====================
    public static sendUpdateProfile(nickname: string, avatar: string, gender = 0): void {
        const bytes = pb.UpdateProfileReq.encode(pb.UpdateProfileReq.create({ nickname, avatar, gender })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.UPDATE_PROFILE_REQ, bytes);
    }

    public static sendHeroUnlock(heroId: number): void {
        const bytes = pb.HeroUnlockReq.encode(pb.HeroUnlockReq.create({ heroId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HERO_UNLOCK_REQ, bytes);
    }

    public static sendHeroSwitch(heroId: number): void {
        const bytes = pb.HeroSwitchReq.encode(pb.HeroSwitchReq.create({ heroId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HERO_SWITCH_REQ, bytes);
    }

    public static sendHeroDetail(targetPlayerId = 0, heroId = 0): void {
        const bytes = pb.HeroDetailReq.encode(pb.HeroDetailReq.create({ targetPlayerId, heroId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HERO_DETAIL_REQ, bytes);
    }

    public static sendHeroAttrPromote(itemId: number, attrType: simplegoactor.client.AttrPromoteType, useMofu: boolean): void {
        const bytes = pb.HeroAttrPromoteReq.encode(pb.HeroAttrPromoteReq.create({ itemId, attrType, useMofu })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HERO_ATTR_PROMOTE_REQ, bytes);
    }

    // ==================== 商城、背包与拍卖 ====================
    public static sendShopBuy(shopId: number, itemId: number, count: number): void {
        const bytes = pb.ShopBuyReq.encode(pb.ShopBuyReq.create({ shopId, itemId, count })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.SHOP_BUY_REQ, bytes);
    }

    public static sendBagSell(itemId: number, count: number): void {
        const bytes = pb.BagHandleReq.encode(
            pb.BagHandleReq.create({ itemId, count, handleType: pb.BagHandleType.BAG_HANDLE_SELL }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BAG_HANDLE_REQ, bytes);
    }

    public static sendAuctionListItem(itemId: number, price: number, count: number): void {
        const bytes = pb.AuctionListItemReq.encode(pb.AuctionListItemReq.create({ itemId, price, count })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.AUCTION_LIST_ITEM_REQ, bytes);
    }

    public static sendAuctionBid(auctionId: number, price: number): void {
        const bytes = pb.AuctionBidReq.encode(pb.AuctionBidReq.create({ auctionId, price })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.AUCTION_BID_REQ, bytes);
    }

    public static sendAuctionQueryList(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.AUCTION_QUERY_LIST_REQ, new Uint8Array(0));
    }

    // ==================== 社交与聊天 ====================
    public static sendFollowOp(targetPlayerId: number, isFollow: boolean): void {
        const bytes = pb.FollowOpReq.encode(pb.FollowOpReq.create({ targetPlayerId, isFollow })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.FOLLOW_OP_REQ, bytes);
    }

    public static sendFollowList(queryState: simplegoactor.client.QueryUserState): void {
        const bytes = pb.FollowListReq.encode(pb.FollowListReq.create({ queryState })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.FOLLOW_LIST_REQ, bytes);
    }

    public static sendPlayerSearch(nickname: string): void {
        const bytes = pb.PlayerSearchReq.encode(pb.PlayerSearchReq.create({ nickname })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.PLAYER_SEARCH_REQ, bytes);
    }

    public static sendUserStatusQuery(playerIds: number[]): void {
        const bytes = pb.UserStatusQueryReq.encode(pb.UserStatusQueryReq.create({ playerIds })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.USER_STATUS_QUERY_REQ, bytes);
    }

    public static sendChat(chatMessage: simplegoactor.client.IChatMessage): void {
        const bytes = pb.ChatSendReq.encode(pb.ChatSendReq.create({ chatMessage })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.CHAT_SEND_REQ, bytes);
    }

    // ==================== 组队、匹配与重连 ====================
    public static sendRoomValidateOpen(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_VALIDATE_OPEN_REQ, new Uint8Array(0));
    }

    public static sendRoomMy(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_MY_REQ, new Uint8Array(0));
    }

    public static sendRoomInvite(toPlayerId: number, teamType: simplegoactor.client.TeamType): void {
        const bytes = pb.RoomInviteReq.encode(pb.RoomInviteReq.create({ toPlayerId, teamType })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_INVITE_REQ, bytes);
    }

    public static sendRoomInviteReply(roomId: number, fromPlayerId: number, teamType: simplegoactor.client.TeamType, accept: boolean): void {
        const bytes = pb.RoomInviteReplyReq.encode(
            pb.RoomInviteReplyReq.create({ roomId, fromPlayerId, teamType, accept }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_INVITE_REPLY_REQ, bytes);
    }

    public static sendRoomApplyJoin(roomId: number): void {
        const bytes = pb.RoomApplyJoinReq.encode(pb.RoomApplyJoinReq.create({ roomId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_APPLY_JOIN_REQ, bytes);
    }

    public static sendRoomApplyReply(roomId: number, fromPlayerId: number, accept: boolean, teamType: simplegoactor.client.TeamType): void {
        const bytes = pb.RoomApplyReplyReq.encode(
            pb.RoomApplyReplyReq.create({ roomId, fromPlayerId, accept, teamType }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_APPLY_REPLY_REQ, bytes);
    }

    public static sendRoomKick(targetPlayerId: number): void {
        const bytes = pb.RoomKickReq.encode(pb.RoomKickReq.create({ targetPlayerId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_KICK_REQ, bytes);
    }

    public static sendRoomLeave(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_LEAVE_REQ, new Uint8Array(0));
    }

    public static sendRoomStartGame(isMatchOther: boolean): void {
        const bytes = pb.RoomStartGameReq.encode(pb.RoomStartGameReq.create({ isMatchOther })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.ROOM_START_GAME_REQ, bytes);
    }

    public static sendMatchStart(matchType: simplegoactor.client.MatchType): void {
        const bytes = pb.MatchStartReq.encode(pb.MatchStartReq.create({ matchType })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.MATCH_START_REQ, bytes);
    }

    public static sendMatchCancel(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.MATCH_CANCEL_REQ, new Uint8Array(0));
    }

    public static sendReconnectBattle(roomId = 0): void {
        const bytes = pb.ReconnectBattleReq.encode(pb.ReconnectBattleReq.create({ roomId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.RECONNECT_BATTLE_REQ, bytes);
    }

    // ==================== 活跃、三榜与历史战绩 ====================
    public static sendFreeCoin(slotIndex: number): void {
        const bytes = pb.FreeCoinReq.encode(pb.FreeCoinReq.create({ slotIndex })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.FREE_COIN_REQ, bytes);
    }

    public static sendSignIn(day: number, isDouble: boolean): void {
        const bytes = pb.SignInReq.encode(pb.SignInReq.create({ day, isDouble })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.SIGN_IN_REQ, bytes);
    }

    public static sendDraw(isDouble: boolean): void {
        const bytes = pb.DrawReq.encode(pb.DrawReq.create({ isDouble })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.DRAW_REQ, bytes);
    }

    public static sendDailyTaskBox(boxId: number): void {
        const bytes = pb.DailyTaskBoxReq.encode(pb.DailyTaskBoxReq.create({ boxId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.DAILY_TASK_BOX_REQ, bytes);
    }

    public static sendShareGame(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.SHARE_GAME_REQ, new Uint8Array(0));
    }

    public static sendRankList(rankType: simplegoactor.client.RankType): void {
        const bytes = pb.RankListReq.encode(pb.RankListReq.create({ rankType })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.RANK_LIST_REQ, bytes);
    }

    public static sendHistoryList(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HISTORY_LIST_REQ, new Uint8Array(0));
    }

    public static sendHistoryDetail(battleId: number): void {
        const bytes = pb.HistoryDetailReq.encode(pb.HistoryDetailReq.create({ battleId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.HISTORY_DETAIL_REQ, bytes);
    }
}

