import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { UIManager } from '../../ClientCore/UIManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';

const pb = simplegoactor.client;

/** 英雄详情界面（动态挂载至 UI/Prefabs/UICharacterDetail） */
export class UICharacterDetail extends BaseUI implements IProcessNet {
    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public onOpen(args?: unknown): void {
        const target = (args as { targetPlayerId?: number; heroId?: number }) ?? {};
        MobaHelper.sendHeroDetail(target.targetPlayerId ?? 0, target.heroId ?? 0);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, _message: unknown): void {
        if (msgId === pb.MsgId.HERO_DETAIL_RESP) {
            // 刷新详情属性面板
        }
    }
}
