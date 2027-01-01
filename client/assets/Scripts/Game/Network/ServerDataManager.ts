import { simplegoactor } from '../../../Proto/clientProto';
import { PortalLoginResult } from '../../ClientCore/Network/HttpManager';
import { Singleton } from '../../ClientCore/Singleton';

const StatusType = simplegoactor.client.StatusType;
const StatusAction = simplegoactor.client.StatusAction;

/**
 * 20fps 高频锁步帧与补帧/直播帧高速缓冲队列（由 ResponseManager 直写，供 3D 战斗主循环消费，避免广播遍历 UI）
 */
export class BattleFrameBuffer {
    public readonly liveFrames: simplegoactor.client.IFrameBucket[] = [];
    public readonly repairFrames: simplegoactor.client.IFrameBucket[] = [];
    public repairFinished = true;
    public latestFrameId = 0;

    public onFrameListener: ((frame: simplegoactor.client.IBattleFramePush) => void) | null = null;
    public onRepairListener: ((push: simplegoactor.client.IBattleRepairFramePush) => void) | null = null;
    public onLiveListener: ((push: simplegoactor.client.ILiveFramePush) => void) | null = null;

    public clear(): void {
        this.liveFrames.length = 0;
        this.repairFrames.length = 0;
        this.repairFinished = true;
        this.latestFrameId = 0;
    }

    public pushRealtimeFrame(msg: simplegoactor.client.IBattleFramePush): void {
        this.latestFrameId = Math.max(this.latestFrameId, msg.frame ?? 0);
        this.liveFrames.push({ frame: msg.frame, userFrameMap: msg.userFrameMap });
        this.onFrameListener?.(msg);
    }

    public pushRepairFrames(msg: simplegoactor.client.IBattleRepairFramePush): void {
        if (msg.frames) {
            for (const f of msg.frames) {
                this.repairFrames.push(f);
            }
        }
        this.repairFinished = Boolean(msg.isFinished);
        this.onRepairListener?.(msg);
    }

    public pushLiveSpectatorFrames(msg: simplegoactor.client.ILiveFramePush): void {
        if (msg.frames) {
            for (const f of msg.frames) {
                this.liveFrames.push(f);
            }
        }
        this.onLiveListener?.(msg);
    }
}

/**
 * 全局权威服务端状态缓存单例（对标 StudyOrleans ServerDataManager.cs）
 */
export class ServerDataManager extends Singleton {
    public static get Instance(): ServerDataManager {
        return Singleton.getInstance(ServerDataManager);
    }

    public portalSession: PortalLoginResult | null = null;
    public serverTimeMs = 0;
    public liveFansCount = 0;

    public profile: simplegoactor.client.IPlayerProfile | null = null;
    public rewardFreeCoinList: number[] = [];
    public signInDays: number[] = [];
    public drawIndexList: number[] = [];
    public dailyTaskList: number[] = [];
    public dailyBoxRewardList: simplegoactor.client.IBoxRewardInfo[] = [];
    public topActiveRanks: simplegoactor.client.IRankUserEntry[] = [];

    public activeRoomId = 0;
    public currentRoom: simplegoactor.client.IRoomInfo | null = null;
    public isWatchingLive = false;
    public liveHostPlayerId = 0;

    public auctionItems: simplegoactor.client.IAuctionItemInfo[] = [];
    public rankCache = new Map<number, { ranks: simplegoactor.client.IRankUserEntry[]; myRanking: number }>();
    public compChats: simplegoactor.client.IChatMessage[] = [];
    public privateChats: simplegoactor.client.IChatMessage[] = [];
    public roomChats: simplegoactor.client.IChatMessage[] = [];
    public historyRecords: simplegoactor.client.IHistoryRecordSummary[] = [];

    public readonly battleFrameBuffer = new BattleFrameBuffer();

    public get selfPlayerId(): number {
        return Number(this.profile?.playerId ?? 0);
    }

    public applyStatusChanges(changes: simplegoactor.client.IStatusChange[] | null | undefined): void {
        if (!this.profile || !changes) return;
        for (const ch of changes) {
            const val = Number(ch.value ?? 0);
            switch (ch.type) {
                case StatusType.STATUS_TYPE_COIN:
                    this.profile.coin = val;
                    break;
                case StatusType.STATUS_TYPE_ACTIVE_VALUE:
                    this.profile.todayActiveValue = val;
                    break;
                case StatusType.STATUS_TYPE_FANS_COUNT:
                    this.profile.fansCount = val;
                    break;
                case StatusType.STATUS_TYPE_EXP:
                    if (this.profile.selectedHero) this.profile.selectedHero.exp = val;
                    break;
                case StatusType.STATUS_TYPE_LEVEL:
                    if (this.profile.selectedHero) this.profile.selectedHero.level = val;
                    break;
                case StatusType.STATUS_TYPE_ITEM:
                    this.applyBagDelta(ch.id ?? 0, ch.action ?? StatusAction.STATUS_ACTION_UPDATE, val);
                    break;
            }
        }
    }

    private applyBagDelta(itemId: number, action: simplegoactor.client.StatusAction, value: number): void {
        const targetId = Number(itemId ?? 0);
        if (!this.profile || targetId <= 0) return;
        if (!this.profile.bag) this.profile.bag = [];
        const existing = this.profile.bag.find((b) => Number(b.itemId ?? 0) === targetId);
        if (action === StatusAction.STATUS_ACTION_ADD) {
            if (existing) {
                existing.count = Number(existing.count ?? 0) + value;
            } else if (value > 0) {
                this.profile.bag.push({ itemId: targetId, count: value });
            }
        } else if (action === StatusAction.STATUS_ACTION_DELETE) {
            if (existing) {
                existing.count = Math.max(0, Number(existing.count ?? 0) - value);
                if (existing.count <= 0) {
                    this.profile.bag = this.profile.bag.filter((b) => Number(b.itemId ?? 0) !== targetId);
                }
            }
        } else if (existing) {
            existing.count = value;
            if (existing.count <= 0) {
                this.profile.bag = this.profile.bag.filter((b) => Number(b.itemId ?? 0) !== targetId);
            }
        } else if (value > 0) {
            this.profile.bag.push({ itemId: targetId, count: value });
        }
    }
}

