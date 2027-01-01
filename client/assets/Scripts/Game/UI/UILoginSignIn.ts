import { Label } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { loadItemIcon, parseRewardSpec } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 七日签到界面（动态挂载至 UI/Prefabs/UILoginSignIn，加载 Luban 每日奖励道具真实图标与领取状态） */
export class UILoginSignIn extends BaseUI implements IProcessNet {
    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));
        const today = new Date().getDay() || 7;
        this.bindClickByName('BtnGetsign1', () => this.signIn(today, false));
        this.bindClickByName('BtnGetsign2', () => this.signIn(today, true));
        this.refreshSignInSlots();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private refreshSignInSlots(): void {
        if (!ConfigManager.Instance.isLoaded) return;
        const cfg = ConfigManager.Instance.tables.TbGameConfig.getData();
        const itemTable = ConfigManager.Instance.tables.TbItemDefine;
        const specs = [
            cfg.SignInDay1,
            cfg.SignInDay2,
            cfg.SignInDay3,
            cfg.SignInDay4,
            cfg.SignInDay5,
            cfg.SignInDay6,
            cfg.SignInDay7,
            cfg.SignInDay8,
        ];
        const signedSet = new Set(ServerDataManager.Instance.signInDays);
        const today = new Date().getDay() || 7;

        for (let day = 1; day <= 8; day++) {
            const slot = this.findByName(`ItemNode${day}`);
            if (!slot) continue;
            const { itemId, count } = parseRewardSpec(specs[day - 1]);
            const itemCfg = itemTable.get(itemId);

            if (day <= 7 && itemCfg) {
                loadItemIcon(slot.getChildByName('Sprite'), itemId);
            }
            const lb = slot.getChildByName('Label')?.getComponent(Label);
            if (lb && itemCfg) {
                lb.string = `${itemCfg.name}x${count}`;
            }
            const numLb = slot.getChildByName('num')?.getComponent(Label);
            if (numLb) numLb.string = `x${count}`;

            const isSigned = signedSet.has(day);
            const getFlag = slot.getChildByName('get_flag');
            const unsign = slot.getChildByName('Unsign');
            const mask = slot.getChildByName('Mask');
            if (getFlag) getFlag.active = isSigned;
            if (unsign) unsign.active = !isSigned && day < today;
            if (mask) mask.active = isSigned;
        }
    }

    public signIn(day: number, isDouble = false): void {
        MobaHelper.sendSignIn(day, isDouble);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.SIGN_IN_RESP) {
            const resp = message as simplegoactor.client.SignInResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show('签到成功！');
            } else if (resp.code === pb.ErrorCode.SIGN_IN_INVALID_DAY || resp.code === pb.ErrorCode.ACTIVITY_ALREADY_CLAIMED) {
                ToastManager.Instance.show('今日已签到或日期不可签');
            } else {
                ToastManager.Instance.show(`签到失败(${resp.code})`);
            }
            this.refreshSignInSlots();
        }
    }
}
