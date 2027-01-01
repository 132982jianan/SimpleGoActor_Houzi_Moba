import { Button, Label, UIOpacity } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';

const pb = simplegoactor.client;

/** 每日免费领金币界面（动态挂载至 UI/Prefabs/UIFreeGold） */
export class UIFreeGold extends BaseUI implements IProcessNet {
    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));
        this.bindClickByName('BtnGetgold1', () => MobaHelper.sendFreeCoin(1));
        this.bindClickByName('BtnGetgold2', () => MobaHelper.sendFreeCoin(2));
        this.bindClickByName('BtnGetgold3', () => MobaHelper.sendFreeCoin(3));
        this.refreshState();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private refreshState(): void {
        const claimed = new Set(ServerDataManager.Instance.rewardFreeCoinList);
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbGameConfig.getData() : null;
        const amounts = [cfg?.FreeCoin1 ?? 100, cfg?.FreeCoin2 ?? 200, cfg?.FreeCoin3 ?? 300];
        for (let i = 1; i <= 3; i++) {
            const btnNode = this.findByName(`BtnGetgold${i}`);
            if (!btnNode) continue;
            const isClaimed = claimed.has(i);
            const flag = btnNode.getChildByName('GetFlag');
            if (flag) {
                flag.active = isClaimed;
                const flagLb = flag.getComponent(Label);
                if (flagLb) flagLb.string = '已领取';
            }
            const btnComp = btnNode.getComponent(Button);
            if (btnComp) btnComp.interactable = !isClaimed;
            const opacity = btnNode.getComponent(UIOpacity) ?? btnNode.addComponent(UIOpacity);
            opacity.opacity = isClaimed ? 125 : 255;

            const itemNode = btnNode.getChildByName('ItemNode');
            if (itemNode) {
                itemNode.active = !isClaimed;
                const lb = itemNode.getChildByName('Label')?.getComponent(Label);
                if (lb) lb.string = String(amounts[i - 1]);
            }
        }
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.FREE_COIN_RESP) {
            const resp = message as simplegoactor.client.FreeCoinResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show(`领取成功 +${resp.rewardCoin} 金币`);
            } else if (resp.code === pb.ErrorCode.ACTIVITY_ALREADY_CLAIMED) {
                ToastManager.Instance.show('今日已领取过该金币奖励');
            } else {
                ToastManager.Instance.show(`领取失败(${resp.code})`);
            }
            this.refreshState();
        }
    }
}
