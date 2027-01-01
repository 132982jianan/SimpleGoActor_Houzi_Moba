import { Button, Label, Node, UIOpacity } from 'cc';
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

/** 幸运抽奖界面（动态挂载至 UI/Prefabs/UIDraw，加载 Luban 8 格奖池真实图标并驱动扇形高亮转盘动画） */
export class UIDraw extends BaseUI implements IProcessNet {
    private arrowNode: Node | null = null;
    private isSpinning = false;
    private spinElapsed = 0;
    private readonly spinDuration = 2.2;
    private spinStartAngle = -45;
    private spinTargetAngle = -45;
    private currentAngle = -45;
    private pendingHitIndex = -1;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.arrowNode = this.findByName('arrow');
        if (this.arrowNode) {
            this.arrowNode.active = true;
            this.arrowNode.setRotationFromEuler(0, 0, this.currentAngle);
        }
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));
        this.bindClickByName('BtnDraw1', () => this.draw(false));
        this.bindClickByName('BtnDraw2', () => this.draw(true));
        this.refreshDrawSlots();
    }

    protected update(dt: number): void {
        if (!this.isSpinning || !this.arrowNode || !this.arrowNode.isValid) return;
        this.spinElapsed += dt;
        const t = Math.min(1, this.spinElapsed / this.spinDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        this.currentAngle = this.spinStartAngle + (this.spinTargetAngle - this.spinStartAngle) * eased;
        this.arrowNode.setRotationFromEuler(0, 0, this.currentAngle);

        if (t >= 1) {
            this.isSpinning = false;
            const hit = this.pendingHitIndex;
            this.pendingHitIndex = -1;
            this.refreshDrawSlots();
            const rewardText = this.describeSlotReward(hit);
            ToastManager.Instance.show(rewardText ? `恭喜抽中：${rewardText}` : `恭喜抽中奖池 #${hit + 1}`);
        }
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private describeSlotReward(slotIdx: number): string {
        if (slotIdx < 0 || !ConfigManager.Instance.isLoaded) return '';
        const specs = (ConfigManager.Instance.tables.TbGameConfig.getData().DrawList ?? '').split('|').filter(Boolean);
        const { itemId, count } = parseRewardSpec(specs[slotIdx] ?? '');
        const itemCfg = ConfigManager.Instance.tables.TbItemDefine.get(itemId);
        return itemCfg ? `${itemCfg.name}x${count}` : '';
    }

    private startSpinToSlot(hitIndex: number): void {
        if (!this.arrowNode || !this.arrowNode.isValid) {
            this.refreshDrawSlots();
            ToastManager.Instance.show(`恭喜抽中：${this.describeSlotReward(hitIndex) || `#${hitIndex + 1}`}`);
            return;
        }
        const targetNode = this.findByName(`ItemNode${hitIndex + 1}`);
        let targetBaseDeg = -45 - hitIndex * 45;
        if (targetNode) {
            const p = targetNode.position;
            const slotPolarDeg = (Math.atan2(p.y, p.x) * 180) / Math.PI;
            targetBaseDeg = slotPolarDeg - 112.5;
        }

        const curMod = ((this.currentAngle % 360) + 360) % 360;
        const targetMod = ((targetBaseDeg % 360) + 360) % 360;
        let delta = targetMod - curMod;
        if (delta > 0) delta -= 360;
        this.spinStartAngle = this.currentAngle;
        this.spinTargetAngle = this.currentAngle + delta - 360 * 5;
        this.spinElapsed = 0;
        this.pendingHitIndex = hitIndex;
        this.isSpinning = true;
        this.arrowNode.active = true;
    }

    private refreshDrawSlots(): void {
        if (!ConfigManager.Instance.isLoaded) return;
        const cfg = ConfigManager.Instance.tables.TbGameConfig.getData();
        const itemTable = ConfigManager.Instance.tables.TbItemDefine;
        const specs = (cfg.DrawList ?? '').split('|').filter(Boolean);
        const drawnSet = new Set(ServerDataManager.Instance.drawIndexList);

        for (let i = 0; i < 8; i++) {
            const slot = this.findByName(`ItemNode${i + 1}`);
            if (!slot) continue;
            const { itemId, count } = parseRewardSpec(specs[i] ?? '');
            const itemCfg = itemTable.get(itemId);
            if (itemCfg) {
                loadItemIcon(slot.getChildByName('Sprite'), itemId);
                const lb = slot.getChildByName('Label')?.getComponent(Label);
                if (lb) lb.string = `${itemCfg.name}x${count}`;
            }
            const getMark = slot.getChildByName('Sprite-Get');
            if (getMark) getMark.active = drawnSet.has(i);
        }

        const remain = Math.max(0, 8 - drawnSet.size);
        const leftLb = this.findByName('LeftNum')?.getChildByName('Label')?.getComponent(Label);
        if (leftLb) {
            leftLb.string = `剩余 ${remain}/8`;
        }

        for (const btnName of ['BtnDraw1', 'BtnDraw2']) {
            const btnNode = this.findByName(btnName);
            if (!btnNode) continue;
            const btn = btnNode.getComponent(Button);
            if (btn) btn.interactable = remain > 0 && !this.isSpinning;
            const op = btnNode.getComponent(UIOpacity) ?? btnNode.addComponent(UIOpacity);
            op.opacity = remain > 0 ? 255 : 130;
        }
    }

    public draw(isDouble = false): void {
        if (this.isSpinning) return;
        MobaHelper.sendDraw(isDouble);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.DRAW_RESP) {
            const resp = message as simplegoactor.client.DrawResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                this.startSpinToSlot(resp.hitIndex);
            } else if (resp.code === pb.ErrorCode.DRAW_LIMIT_REACHED) {
                ToastManager.Instance.show('今日 8 次抽奖已全部抽完');
                this.refreshDrawSlots();
            } else {
                ToastManager.Instance.show(`抽奖失败(${resp.code})`);
            }
        }
    }
}
