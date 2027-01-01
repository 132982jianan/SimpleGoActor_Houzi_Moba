import { simplegoactor } from '../../../Proto/clientProto';
import { WebSocketManager } from '../../ClientCore/Network/WebSocketManager';
import { ServerDataManager } from '../Network/ServerDataManager';

const pb = simplegoactor.client;
const MsgId = pb.MsgId;

/**
 * 3v3 帧同步战斗与直播观战协议发送助手（全量走唯一加密 WS 通道，取代原版 BattleService + NetClientBattle）
 */
export class BattleHelper {
    public static sendLoadPercent(percent: number): void {
        const bytes = pb.BattlePercentReq.encode(pb.BattlePercentReq.create({ percent })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_PERCENT_REQ, bytes);
    }

    public static sendStartBattleReady(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_START_READY_REQ, new Uint8Array(0));
    }

    public static sendFrameInput(opt: number, optValue1 = 0, optValue2 = 0, optValue3 = 0, optValue4 = 0): void {
        const bytes = pb.BattleFrameInputReq.encode(
            pb.BattleFrameInputReq.create({
                frameHandle: {
                    playerId: ServerDataManager.Instance.selfPlayerId,
                    opt,
                    optValue1,
                    optValue2,
                    optValue3,
                    optValue4,
                },
            }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_FRAME_INPUT_REQ, bytes);
    }

    public static sendRepairFrame(startFrame: number, endFrame = -1): void {
        const bytes = pb.BattleRepairFrameReq.encode(
            pb.BattleRepairFrameReq.create({ startFrame, endFrame }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_REPAIR_FRAME_REQ, bytes);
    }

    public static sendUploadScore(scoreText: string): void {
        const bytes = pb.BattleUploadScoreReq.encode(pb.BattleUploadScoreReq.create({ scoreText })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_UPLOAD_SCORE_REQ, bytes);
    }

    public static sendTeamInfoLook(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_TEAM_INFO_REQ, new Uint8Array(0));
    }

    public static sendGameOver(summaryData: string, otherData: string): void {
        const bytes = pb.BattleGameOverReq.encode(
            pb.BattleGameOverReq.create({ summaryData, otherData }),
        ).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.BATTLE_GAME_OVER_REQ, bytes);
    }

    public static sendLiveEnter(targetPlayerId: number): void {
        const bytes = pb.LiveEnterReq.encode(pb.LiveEnterReq.create({ targetPlayerId })).finish();
        WebSocketManager.Instance.sendBinaryMessage(MsgId.LIVE_ENTER_REQ, bytes);
    }

    public static sendLiveLeave(): void {
        WebSocketManager.Instance.sendBinaryMessage(MsgId.LIVE_LEAVE_REQ, new Uint8Array(0));
    }
}

