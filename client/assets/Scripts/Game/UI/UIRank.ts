import { Label, Node, UITransform, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 排行榜界面（动态挂载至 UI/Prefabs/UIRank，完整绑定三榜真实数据与玩家英雄头像） */
export class UIRank extends BaseUI implements IProcessNet {
    private myRankLabel: Label | null = null;
    private listContent: Node | null = null;
    private rowTemplate: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.myRankLabel = this.findByName('myrank')?.getComponentInChildren(Label) ?? null;
        if (this.myRankLabel) {
            const tf = this.myRankLabel.node.getComponent(UITransform);
            if (tf) tf.setContentSize(220, 40);
            this.myRankLabel.fontSize = 20;
            this.myRankLabel.lineHeight = 28;
        }
        this.rowTemplate = this.findByName('UIRankItem');
        this.listContent = this.rowTemplate?.parent ?? null;
        if (this.rowTemplate) {
            this.rowTemplate.active = false;
        }

        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));
        this.bindClickByName('selectActiveButton', () => MobaHelper.sendRankList(pb.RankType.RANK_TYPE_ACTIVE));
        this.bindClickByName('selectPowerButton', () => MobaHelper.sendRankList(pb.RankType.RANK_TYPE_POWER));
        this.bindClickByName('selectPVPButton', () => MobaHelper.sendRankList(pb.RankType.RANK_TYPE_COMBAT));
        MobaHelper.sendRankList(pb.RankType.RANK_TYPE_ACTIVE);
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId !== pb.MsgId.RANK_LIST_RESP) return;
        const resp = message as simplegoactor.client.RankListResp;
        if (this.myRankLabel) {
            this.myRankLabel.string = resp.myRanking > 0 ? `第 ${resp.myRanking} 名` : '未上榜';
        }
        this.renderRankList(resp.rankType ?? pb.RankType.RANK_TYPE_ACTIVE, resp.ranks ?? []);
    }

    private renderRankList(rankType: simplegoactor.client.RankType, ranks: simplegoactor.client.IRankUserEntry[]): void {
        if (!this.listContent || !this.rowTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.rowTemplate) {
                child.destroy();
            }
        }

        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        for (let i = 0; i < ranks.length; i++) {
            const entry = ranks[i];
            const rankNo = Number(entry.rank ?? i + 1);
            const row = instantiate(this.rowTemplate);
            row.active = true;
            row.name = `RankRow_${rankNo}`;
            this.listContent.addChild(row);

            const r1 = row.getChildByName('rank1Img');
            const r2 = row.getChildByName('rank2Img');
            const r3 = row.getChildByName('rank3Img');
            const rNum = row.getChildByName('ranknum');
            if (r1) r1.active = rankNo === 1;
            if (r2) r2.active = rankNo === 2;
            if (r3) r3.active = rankNo === 3;
            if (rNum) {
                rNum.active = rankNo > 3;
                const lb = rNum.getComponent(Label);
                if (lb) lb.string = String(rankNo);
            }

            const heroCfg = tables?.TbCharacterDefine.get(Number(entry.heroId ?? 1));
            const avatarPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
            loadSpriteInto(row.getChildByName('imgSprite'), avatarPath);

            const nameLb = row.getChildByName('nickNameLabel')?.getComponent(Label);
            if (nameLb) nameLb.string = entry.nickname ?? `玩家#${entry.playerId}`;
            const lvLb = row.getChildByName('levelLabel')?.getComponent(Label);
            if (lvLb) lvLb.string = `Lv.${entry.heroLevel ?? 1}`;

            const p1 = row.getChildByName('power1Label')?.getComponent(Label);
            const p2 = row.getChildByName('power2Label')?.getComponent(Label);
            const p3 = row.getChildByName('power3Label')?.getComponent(Label);
            const p4 = row.getChildByName('power4Label')?.getComponent(Label);
            if (rankType === pb.RankType.RANK_TYPE_ACTIVE) {
                if (p1) p1.string = `活跃 ${entry.activeValue ?? 0}`;
                if (p2) p2.string = `战力 ${entry.heroPower ?? 0}`;
                if (p3) p3.string = '';
                if (p4) p4.string = '';
            } else if (rankType === pb.RankType.RANK_TYPE_POWER) {
                if (p1) p1.string = `战力 ${entry.heroPower ?? 0}`;
                if (p2) p2.string = `攻 ${entry.heroAtt ?? 0}`;
                if (p3) p3.string = `防 ${entry.heroDef ?? 0}`;
                if (p4) p4.string = '';
            } else {
                if (p1) p1.string = `段位 ${entry.grade ?? 0}`;
                if (p2) p2.string = `胜 ${entry.victoryCount ?? 0}/${entry.fightCount ?? 0}`;
                if (p3) p3.string = `MVP ${entry.mvpCount ?? 0}`;
                if (p4) p4.string = '';
            }

            const stLb = row.getChildByName('statusLabel')?.getComponent(Label);
            if (stLb) {
                const st = Number(entry.onlineStatus ?? 0);
                stLb.string = st === 2 ? '对局中' : st === 1 ? '在线' : '已离线';
            }
        }
    }
}
