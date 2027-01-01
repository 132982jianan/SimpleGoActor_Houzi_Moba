import { simplegoactor } from '../../../Proto/clientProto';
import { ProtoManager } from '../../ClientCore/Network/ProtoManager';
import { WebSocketManager } from '../../ClientCore/Network/WebSocketManager';
import { Singleton } from '../../ClientCore/Singleton';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { NetManager } from './NetManager';
import { ServerDataManager } from './ServerDataManager';

const pb = simplegoactor.client;
const MsgId = pb.MsgId;
const ErrorCode = pb.ErrorCode;

/**
 * 全局协议解码与数据状态更新中心（1:1 对标 StudyOrleans Game/Network/ResponseManager.cs）
 * - 先解码并更新 ServerDataManager 权威数据；
 * - 20fps 锁步帧 / 补帧 / 直播帧直接写入 BattleFrameBuffer，零 UI 遍历开销；
 * - 其余全部协议经 NetManager.Instance.processServerResponse 通知注册的 IProcessNet UI。
 */
export class ResponseManager extends Singleton {
    public static get Instance(): ResponseManager {
        return Singleton.getInstance(ResponseManager);
    }

    private initialized = false;

    public init(): void {
        if (this.initialized) return;
        this.initialized = true;
        this.registerProto();
        WebSocketManager.Instance.setInboundDispatcher((msgId, body) => this.handleMsg(msgId, body));
    }

    public handleMsg(msgId: number, protoBody: Uint8Array): void {
        const code = msgId as simplegoactor.client.MsgId;
        const handler = ProtoManager.Instance.getHandler(code);
        if (!handler) {
            console.warn(`[ResponseManager] 未注册协议处理器 msgId=${msgId}`);
            return;
        }
        const message = handler(protoBody);

        // 20fps 锁步高频帧直通 BattleFrameBuffer，不遍历 UI 观察者
        if (
            code === MsgId.BATTLE_FRAME_PUSH ||
            code === MsgId.BATTLE_REPAIR_FRAME_PUSH ||
            code === MsgId.LIVE_FRAME_PUSH
        ) {
            return;
        }
        NetManager.Instance.processServerResponse(code, message);
    }

    private registerProto(): void {
        const pm = ProtoManager.Instance;
        const sd = ServerDataManager.Instance;

        // ==================== 1. 基础心跳、登录与系统推送 ====================
        pm.addHandler(MsgId.HEART_RESP, (body) => {
            const resp = pb.HeartResp.decode(body);
            sd.serverTimeMs = Number(resp.serverTimeMs ?? 0);
            sd.liveFansCount = resp.liveFansCount ?? 0;
            return resp;
        });

        pm.addHandler(MsgId.PLAYER_LOGIN_RESP, (body) => {
            const resp = pb.PlayerLoginResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.profile = resp.profile ?? null;
                sd.rewardFreeCoinList = [...(resp.rewardFreeCoinList ?? [])];
                sd.signInDays = [...(resp.signInDays ?? [])];
                sd.drawIndexList = [...(resp.drawIndexList ?? [])];
                sd.dailyTaskList = [...(resp.dailyTaskList ?? [])];
                sd.dailyBoxRewardList = [...(resp.dailyBoxRewardList ?? [])];
                sd.topActiveRanks = [...(resp.topActiveRanks ?? [])];
                sd.activeRoomId = Number(resp.activeRoomId ?? 0);
                sd.serverTimeMs = Number(resp.serverTimeMs ?? 0);
            }
            return resp;
        });

        pm.addHandler(MsgId.UPDATE_PROFILE_RESP, (body) => {
            const resp = pb.UpdateProfileResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && sd.profile) {
                sd.profile.nickname = resp.nickname;
                sd.profile.avatar = resp.avatar;
                sd.profile.gender = resp.gender;
            }
            return resp;
        });

        pm.addHandler(MsgId.STATUS_NOTIFY_PUSH, (body) => {
            const push = pb.StatusNotifyPush.decode(body);
            sd.applyStatusChanges(push.changes);
            return push;
        });

        pm.addHandler(MsgId.TIPS_PUSH, (body) => {
            const push = pb.TipsPush.decode(body);
            if (push.content) ToastManager.Instance.show(push.content);
            return push;
        });

        pm.addHandler(MsgId.ACCOUNT_KICKED_PUSH, (body) => {
            const push = pb.AccountKickedPush.decode(body);
            ToastManager.Instance.show(push.message || '账号已下线');
            WebSocketManager.Instance.close(false);
            return push;
        });

        pm.addHandler(MsgId.CLOCK_SYNC_PUSH, (body) => {
            const push = pb.ClockSyncPush.decode(body);
            sd.serverTimeMs = Number(push.serverTimeMs ?? 0);
            return push;
        });

        // ==================== 2. 英雄与 8 维强化 ====================
        pm.addHandler(MsgId.HERO_UNLOCK_RESP, (body) => {
            const resp = pb.HeroUnlockResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && sd.profile) {
                sd.profile.unlockedHeroIds = [...(sd.profile.unlockedHeroIds ?? []), resp.heroId];
            }
            return resp;
        });

        pm.addHandler(MsgId.HERO_SWITCH_RESP, (body) => {
            const resp = pb.HeroSwitchResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && sd.profile && resp.hero) {
                sd.profile.selectedHero = resp.hero;
            }
            return resp;
        });

        pm.addHandler(MsgId.HERO_DETAIL_RESP, (body) => pb.HeroDetailResp.decode(body));

        pm.addHandler(MsgId.HERO_ATTR_PROMOTE_RESP, (body) => {
            const resp = pb.HeroAttrPromoteResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && sd.profile && resp.hero) {
                sd.profile.selectedHero = resp.hero;
            }
            return resp;
        });

        // ==================== 3. 商城、背包与拍卖行 ====================
        pm.addHandler(MsgId.SHOP_BUY_RESP, (body) => pb.ShopBuyResp.decode(body));
        pm.addHandler(MsgId.BAG_HANDLE_RESP, (body) => pb.BagHandleResp.decode(body));
        pm.addHandler(MsgId.AUCTION_LIST_ITEM_RESP, (body) => pb.AuctionListItemResp.decode(body));
        pm.addHandler(MsgId.AUCTION_BID_RESP, (body) => pb.AuctionBidResp.decode(body));
        pm.addHandler(MsgId.AUCTION_QUERY_LIST_RESP, (body) => {
            const resp = pb.AuctionQueryListResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.auctionItems = [...(resp.items ?? [])];
            }
            return resp;
        });

        // ==================== 4. 社交与多频道聊天 ====================
        pm.addHandler(MsgId.FOLLOW_OP_RESP, (body) => pb.FollowOpResp.decode(body));
        pm.addHandler(MsgId.FOLLOW_LIST_RESP, (body) => pb.FollowListResp.decode(body));
        pm.addHandler(MsgId.PLAYER_SEARCH_RESP, (body) => pb.PlayerSearchResp.decode(body));
        pm.addHandler(MsgId.USER_STATUS_QUERY_RESP, (body) => pb.UserStatusQueryResp.decode(body));
        pm.addHandler(MsgId.USER_STATUS_CHANGE_PUSH, (body) => pb.UserStatusChangePush.decode(body));
        pm.addHandler(MsgId.CHAT_SEND_RESP, (body) => pb.ChatSendResp.decode(body));
        pm.addHandler(MsgId.CHAT_MSG_PUSH, (body) => {
            const push = pb.ChatMsgPush.decode(body);
            if (push.compMessages?.length) sd.compChats.push(...push.compMessages);
            if (push.privateMessages?.length) sd.privateChats.push(...push.privateMessages);
            if (push.roomMessages?.length) sd.roomChats.push(...push.roomMessages);
            return push;
        });

        // ==================== 5. 组队、匹配与重连 ====================
        pm.addHandler(MsgId.ROOM_VALIDATE_OPEN_RESP, (body) => pb.RoomValidateOpenResp.decode(body));
        pm.addHandler(MsgId.ROOM_MY_RESP, (body) => {
            const resp = pb.RoomMyResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && resp.room) {
                sd.currentRoom = resp.room;
                sd.activeRoomId = Number(resp.room.roomId ?? 0);
            }
            return resp;
        });
        pm.addHandler(MsgId.ROOM_INVITE_RESP, (body) => pb.RoomInviteResp.decode(body));
        pm.addHandler(MsgId.ROOM_INVITE_PUSH, (body) => pb.RoomInvitePush.decode(body));
        pm.addHandler(MsgId.ROOM_INVITE_REPLY_RESP, (body) => {
            const resp = pb.RoomInviteReplyResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && resp.room) {
                sd.currentRoom = resp.room;
                sd.activeRoomId = Number(resp.room.roomId ?? 0);
            }
            return resp;
        });
        pm.addHandler(MsgId.ROOM_APPLY_JOIN_RESP, (body) => pb.RoomApplyJoinResp.decode(body));
        pm.addHandler(MsgId.ROOM_APPLY_JOIN_PUSH, (body) => pb.RoomApplyJoinPush.decode(body));
        pm.addHandler(MsgId.ROOM_APPLY_REPLY_RESP, (body) => pb.RoomApplyReplyResp.decode(body));
        pm.addHandler(MsgId.ROOM_KICK_RESP, (body) => pb.RoomKickResp.decode(body));
        pm.addHandler(MsgId.ROOM_LEAVE_RESP, (body) => {
            const resp = pb.RoomLeaveResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.currentRoom = null;
                sd.activeRoomId = 0;
            }
            return resp;
        });
        pm.addHandler(MsgId.ROOM_START_GAME_RESP, (body) => pb.RoomStartGameResp.decode(body));
        pm.addHandler(MsgId.MATCH_START_RESP, (body) => pb.MatchStartResp.decode(body));
        pm.addHandler(MsgId.MATCH_CANCEL_RESP, (body) => pb.MatchCancelResp.decode(body));
        pm.addHandler(MsgId.RECONNECT_BATTLE_RESP, (body) => {
            const resp = pb.ReconnectBattleResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && resp.room) {
                sd.currentRoom = resp.room;
                sd.activeRoomId = Number(resp.room.roomId ?? 0);
                if (resp.clearLocalFrameCache) sd.battleFrameBuffer.clear();
            }
            return resp;
        });
        pm.addHandler(MsgId.ROOM_STATE_PUSH, (body) => {
            const push = pb.RoomStatePush.decode(body);
            sd.currentRoom = push.room ?? null;
            if (push.notice) ToastManager.Instance.show(push.notice);
            return push;
        });
        pm.addHandler(MsgId.MATCH_SUCCESS_PUSH, (body) => {
            const push = pb.MatchSuccessPush.decode(body);
            sd.currentRoom = push.room ?? null;
            sd.activeRoomId = Number(push.room?.roomId ?? 0);
            sd.isWatchingLive = false;
            if (push.clearLocalFrameCache) sd.battleFrameBuffer.clear();
            return push;
        });

        // ==================== 6. 3v3 帧同步战斗与直播观战 ====================
        pm.addHandler(MsgId.BATTLE_PERCENT_PUSH, (body) => pb.BattlePercentPush.decode(body));
        pm.addHandler(MsgId.BATTLE_START_PUSH, (body) => pb.BattleStartPush.decode(body));
        pm.addHandler(MsgId.BATTLE_FRAME_PUSH, (body) => {
            const push = pb.BattleFramePush.decode(body);
            sd.battleFrameBuffer.pushRealtimeFrame(push);
            return push;
        });
        pm.addHandler(MsgId.BATTLE_REPAIR_FRAME_PUSH, (body) => {
            const push = pb.BattleRepairFramePush.decode(body);
            sd.battleFrameBuffer.pushRepairFrames(push);
            return push;
        });
        pm.addHandler(MsgId.BATTLE_TEAM_INFO_RESP, (body) => pb.BattleTeamInfoResp.decode(body));
        pm.addHandler(MsgId.BATTLE_GAME_OVER_RESP, (body) => pb.BattleGameOverResp.decode(body));
        pm.addHandler(MsgId.BATTLE_SETTLE_PUSH, (body) => {
            const push = pb.BattleSettlePush.decode(body);
            sd.currentRoom = null;
            sd.activeRoomId = 0;
            return push;
        });
        pm.addHandler(MsgId.LIVE_ENTER_RESP, (body) => {
            const resp = pb.LiveEnterResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK && resp.room) {
                sd.currentRoom = resp.room;
                sd.isWatchingLive = true;
                sd.liveHostPlayerId = Number(resp.hostPlayerId ?? 0);
                sd.battleFrameBuffer.clear();
            }
            return resp;
        });
        pm.addHandler(MsgId.LIVE_LEAVE_RESP, (body) => {
            const resp = pb.LiveLeaveResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.isWatchingLive = false;
                sd.liveHostPlayerId = 0;
                sd.currentRoom = null;
            }
            return resp;
        });
        pm.addHandler(MsgId.LIVE_FRAME_PUSH, (body) => {
            const push = pb.LiveFramePush.decode(body);
            sd.battleFrameBuffer.pushLiveSpectatorFrames(push);
            return push;
        });
        pm.addHandler(MsgId.LIVE_VIEWER_COUNT_PUSH, (body) => {
            const push = pb.LiveViewerCountPush.decode(body);
            sd.liveFansCount = push.liveFansCount ?? 0;
            return push;
        });

        // ==================== 7. 活跃运营、三榜与历史战绩 ====================
        pm.addHandler(MsgId.FREE_COIN_RESP, (body) => {
            const resp = pb.FreeCoinResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.rewardFreeCoinList = [...(resp.rewardFreeCoinList ?? [])];
            }
            return resp;
        });
        pm.addHandler(MsgId.SIGN_IN_RESP, (body) => {
            const resp = pb.SignInResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.signInDays = [...(resp.signInDays ?? [])];
            }
            return resp;
        });
        pm.addHandler(MsgId.DRAW_RESP, (body) => {
            const resp = pb.DrawResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.drawIndexList = [...(resp.drawIndexList ?? [])];
            }
            return resp;
        });
        pm.addHandler(MsgId.DAILY_TASK_BOX_RESP, (body) => {
            const resp = pb.DailyTaskBoxResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.dailyBoxRewardList = [...(resp.dailyBoxRewardList ?? [])];
            }
            return resp;
        });
        pm.addHandler(MsgId.SHARE_GAME_RESP, (body) => {
            const resp = pb.ShareGameResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.dailyTaskList = [...(resp.dailyTaskList ?? [])];
                if (sd.profile) sd.profile.todayActiveValue = resp.todayActiveValue;
            }
            return resp;
        });
        pm.addHandler(MsgId.RANK_LIST_RESP, (body) => {
            const resp = pb.RankListResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.rankCache.set(resp.rankType, {
                    ranks: [...(resp.ranks ?? [])],
                    myRanking: resp.myRanking ?? 0,
                });
            }
            return resp;
        });
        pm.addHandler(MsgId.HISTORY_LIST_RESP, (body) => {
            const resp = pb.HistoryListResp.decode(body);
            if (resp.code === ErrorCode.ERROR_CODE_OK) {
                sd.historyRecords = [...(resp.records ?? [])];
            }
            return resp;
        });
        pm.addHandler(MsgId.HISTORY_DETAIL_RESP, (body) => pb.HistoryDetailResp.decode(body));
    }
}

