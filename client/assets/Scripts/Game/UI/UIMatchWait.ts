import { Label } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';

const pb = simplegoactor.client;

/** 匹配等待弹窗（动态挂载至 UI/Prefabs/UIMatchWait，带实时读秒计时） */
export class UIMatchWait extends BaseUI implements IProcessNet {
    private matchLabel: Label | null = null;
    private matchNumLabel: Label | null = null;
    private elapsedSec = 0;
    private lastShownSec = -1;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.matchLabel = this.findByName('matchLabel')?.getComponent(Label) ?? null;
        this.matchNumLabel = this.findByName('matchNum')?.getComponent(Label) ?? null;
        this.bindClickByName('ButtonCancelMatch', () => MobaHelper.sendMatchCancel());
        this.elapsedSec = 0;
        this.lastShownSec = -1;
        this.updateTimerText(0);
    }

    protected update(dt: number): void {
        this.elapsedSec += dt;
        const sec = Math.floor(this.elapsedSec);
        if (sec !== this.lastShownSec) {
            this.lastShownSec = sec;
            this.updateTimerText(sec);
        }
    }

    private updateTimerText(sec: number): void {
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        if (this.matchLabel) {
            this.matchLabel.string = `正在匹配中... ${mm}:${ss}`;
        }
        if (this.matchNumLabel) {
            this.matchNumLabel.string = sec < 5 ? `预计 ${Math.max(1, 5 - sec)} 秒内补位开战` : '正在为您创建 3v3 战场...';
        }
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.MATCH_CANCEL_RESP) {
            const resp = message as simplegoactor.client.MatchCancelResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                UIManager.Instance.hideSelfWindow(this);
            } else {
                ToastManager.Instance.show('取消匹配失败');
            }
        } else if (msgId === pb.MsgId.MATCH_SUCCESS_PUSH) {
            if (this.matchLabel) this.matchLabel.string = '匹配成功，即将进入战场...';
            UIManager.Instance.hideSelfWindow(this);
        }
    }
}
