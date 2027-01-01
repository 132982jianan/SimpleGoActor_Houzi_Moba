import { Button, Color, Label, Node, UITransform, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { UIGameOver } from './UIGameOver';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 历史战绩列表界面（动态挂载至 UI/Prefabs/UIHistoryRecord，动态克隆真实战绩条目与头像） */
export class UIHistoryRecord extends BaseUI implements IProcessNet {
    private listContent: Node | null = null;
    private rowTemplate: Node | null = null;
    private emptyHint: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);
        this.rowTemplate = this.findByName('UIHistoryRecordItem');
        this.listContent = this.rowTemplate?.parent ?? null;
        if (this.rowTemplate) this.rowTemplate.active = false;
        this.renderHistory([]);
        MobaHelper.sendHistoryList();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private ensureEmptyHint(): Node {
        if (this.emptyHint && this.emptyHint.isValid) return this.emptyHint;
        const panel = this.findByName('Panel') ?? this.node;
        const n = new Node('HistoryEmptyHint');
        n.layer = 1 << 25;
        n.addComponent(UITransform).setContentSize(560, 60);
        n.setPosition(0, -10, 0);
        const lb = n.addComponent(Label);
        lb.string = '暂无历史战绩，完成一局 3v3 对战后自动记录';
        lb.fontSize = 20;
        lb.lineHeight = 28;
        lb.color = new Color(220, 232, 245, 220);
        panel.addChild(n);
        this.emptyHint = n;
        return n;
    }

    private renderHistory(records: simplegoactor.client.IHistoryRecordSummary[]): void {
        if (!this.listContent || !this.rowTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.rowTemplate) child.destroy();
        }
        this.ensureEmptyHint().active = records.length === 0;
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;

        for (const rec of records) {
            const row = instantiate(this.rowTemplate);
            row.active = true;
            this.listContent.addChild(row);

            const mvp = row.getChildByName('mvp');
            if (mvp) mvp.active = Boolean(rec.isMvp);
            const heroCfg = tables?.TbCharacterDefine.get(Number(rec.heroId ?? 1));
            const avPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
            loadSpriteInto(row.getChildByName('avatar'), avPath);

            const setText = (name: string, text: string) => {
                const lb = row.getChildByName(name)?.getComponent(Label);
                if (lb) lb.string = text;
            };
            setText('jiBaiLabel', String(rec.kills ?? 0));
            setText('siWangLabel', String(rec.deaths ?? 0));
            setText('zhuGongLabel', String(rec.assists ?? 0));
            setText('levelLabel', `Lv.${rec.level ?? 1}`);
            setText('attLabel', rec.att ?? '0');
            setText('defLabel', rec.def ?? '0');
            setText('timeLabel', rec.timeText ?? '');

            const btn = row.getComponent(Button) ?? row.addComponent(Button);
            btn.node.on(Button.EventType.CLICK, () => this.openDetail(Number(rec.battleId ?? 0)), this);
        }
    }

    public openDetail(battleId: number): void {
        MobaHelper.sendHistoryDetail(battleId);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.HISTORY_DETAIL_RESP) {
            const resp = message as simplegoactor.client.HistoryDetailResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                void UIManager.Instance.showWindow(UIGameOver, -1, { isHistory: true, detailData: resp.detailData });
            }
        } else if (msgId === pb.MsgId.HISTORY_LIST_RESP) {
            this.renderHistory(ServerDataManager.Instance.historyRecords);
        }
    }
}
