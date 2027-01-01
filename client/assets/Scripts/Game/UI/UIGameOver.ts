import { Color, Label, LabelOutline, Node, RichText, Sprite, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 对局结算与历史战绩详情弹窗（动态挂载至 UI/Prefabs/UIGameOver，左蓝右红两列精准分队渲染 6 名玩家战绩） */
export class UIGameOver extends BaseUI {
    private listContent: Node | null = null;
    private rowTemplate: Node | null = null;

    protected onLoad(): void {
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);
        this.rowTemplate = this.findByName('UIGameAchievementsItem');
        this.listContent = this.rowTemplate?.parent ?? null;
        if (this.rowTemplate) {
            this.rowTemplate.active = false;
        }
        this.bindClickByName('playAgain', () => {
            UIManager.Instance.hideSelfWindow(this);
            MobaHelper.sendMatchStart(pb.MatchType.MATCH_TYPE_NORMAL);
        });

        // 在左右表头「人头 阵亡 助攻」右侧补齐「评分」列标题，说明蓝色盾牌数值含义
        const panel = this.findByName('Panel');
        if (panel) {
            for (const [name, x] of [
                ['ScoreHeaderLeft', -21],
                ['ScoreHeaderRight', 428],
            ] as const) {
                if (panel.getChildByName(name)) continue;
                const node = new Node(name);
                node.layer = panel.layer;
                node.setPosition(x, 192.5, 0);
                const lb = node.addComponent(Label);
                lb.string = '评分';
                lb.fontSize = 18;
                lb.lineHeight = 24;
                lb.color = new Color(255, 255, 255, 255);
                panel.addChild(node);
            }
        }
    }

    public onOpen(args?: unknown): void {
        const opts = (args as {
            isHistory?: boolean;
            isVictory?: boolean;
            rewardCoin?: number;
            rewardExp?: number;
            detailData?: string;
        } | undefined) ?? {};

        let detail: {
            blueScore?: number;
            redScore?: number;
            blueVictory?: boolean;
            heroes?: Array<{
                playerId?: number;
                nickname?: string;
                team?: number;
                heroConfigId?: number;
                heroLevel?: number;
                att?: number;
                def?: number;
                kills?: number;
                deaths?: number;
                assists?: number;
                score?: number;
                isMvp?: boolean;
            }>;
        } = {};
        if (opts.detailData) {
            try {
                detail = JSON.parse(opts.detailData);
            } catch {
                detail = {};
            }
        }

        const isWin = opts.isVictory ?? Boolean(detail.blueVictory);
        const resultNode = this.findByName('result');
        if (resultNode) {
            const sp = resultNode.getComponent(Sprite);
            if (sp) {
                sp.color = isWin ? new Color(255, 255, 255, 255) : new Color(160, 170, 190, 255);
            }
            let badge = resultNode.getChildByName('DefeatBadge');
            if (!isWin) {
                if (!badge) {
                    badge = new Node('DefeatBadge');
                    badge.layer = resultNode.layer;
                    badge.setPosition(0, -2, 0);
                    const lb = badge.addComponent(Label);
                    lb.string = '失 败';
                    lb.fontSize = 32;
                    lb.lineHeight = 38;
                    lb.color = new Color(255, 110, 110, 255);
                    const out = badge.addComponent(LabelOutline);
                    out.color = new Color(20, 10, 15, 255);
                    out.width = 3;
                    resultNode.addChild(badge);
                }
                badge.active = true;
            } else if (badge) {
                badge.active = false;
            }
        }

        const blueScoreLb = this.findByName('blueScore')?.getComponent(Label);
        if (blueScoreLb) blueScoreLb.string = String(detail.blueScore ?? 0);
        const redScoreLb = this.findByName('redScore')?.getComponent(Label);
        if (redScoreLb) redScoreLb.string = String(detail.redScore ?? 0);
        const blueExpLb = this.findByName('blueExpValue')?.getComponent(Label);
        if (blueExpLb) blueExpLb.string = `+${opts.rewardExp ?? 0}`;
        const redExpLb = this.findByName('redExpValue')?.getComponent(Label);
        if (redExpLb) redExpLb.string = `+${opts.rewardExp ?? 0}`;

        if (!this.listContent || !this.rowTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.rowTemplate) child.destroy();
        }

        // 双列 Grid 布局为行优先（偶数列在左蓝队，奇数列在右红队），交叉排列保证蓝队全在左、红队全在右
        const allHeroes = detail.heroes ?? [];
        const blues = allHeroes.filter((h) => h.team === 1);
        const reds = allHeroes.filter((h) => h.team !== 1);
        const ordered: typeof allHeroes = [];
        const rows = Math.max(blues.length, reds.length);
        for (let i = 0; i < rows; i++) {
            if (blues[i]) ordered.push(blues[i]);
            if (reds[i]) ordered.push(reds[i]);
        }

        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        for (const h of ordered) {
            const row = instantiate(this.rowTemplate);
            row.active = true;
            this.listContent.addChild(row);

            const rowColor = h.team === 1 ? new Color(30, 74, 124, 235) : new Color(122, 40, 48, 235);
            const rootSp = row.getComponent(Sprite);
            if (rootSp) rootSp.color = rowColor;
            const bgSp = row.getChildByName('bg')?.getComponent(Sprite);
            if (bgSp) bgSp.color = rowColor;

            const cfg = tables?.TbCharacterDefine.get(Number(h.heroConfigId ?? 1));
            const avPath = cfg?.avatar ? `UI/Avatars/${cfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
            loadSpriteInto(row.getChildByName('imgSprite'), avPath);

            const setText = (name: string, text: string) => {
                const lb = row.getChildByName(name)?.getComponent(Label);
                if (lb) lb.string = text;
            };
            const baseName = h.nickname ?? `玩家#${h.playerId ?? 0}`;
            setText('nicknameValue', baseName);
            setText('lvValue', String(h.heroLevel ?? 1));
            setText('attValue', String(h.att ?? cfg?.att ?? 800));
            setText('defValue', String(h.def ?? cfg?.def ?? 400));
            setText('renTou', String(h.kills ?? 0));
            setText('zhenWang', String(h.deaths ?? 0));
            setText('zhuGong', String(h.assists ?? 0));
            setText('scoreValue', Number(h.score ?? 0).toFixed(1));
            setText('fenSiCountValue', '0');
            setText('tanMuCountValue', '0');

            // RichText 锚点为顶部 (anchorY=1)，左侧 Label 锚点为中心 (anchorY=0.5)，+9px 使两行文字严格齐平
            const incomeLbl = row.getChildByName('combatIncome');
            const incomeNode = row.getChildByName('combatIncomeRichText');
            if (incomeNode) {
                if (incomeLbl) {
                    incomeNode.setPosition(incomeNode.position.x, incomeLbl.position.y + 9.5, 0);
                }
                const incomeRt = incomeNode.getComponent(RichText);
                if (incomeRt) incomeRt.string = `金币 +${opts.rewardCoin ?? 50}`;
            }

            const itemLbl = row.getChildByName('useSportsItems');
            const itemNode = row.getChildByName('useSportsItemsRichText');
            if (itemNode) {
                if (itemLbl) {
                    itemNode.setPosition(itemNode.position.x, itemLbl.position.y + 9.5, 0);
                }
                const itemRt = itemNode.getComponent(RichText);
                if (itemRt) itemRt.string = '无';
            }

            // MVP 徽章放在右侧评分盾牌正下方，不与 Lv 文本重叠
            let mvpBadge = row.getChildByName('MvpBadge');
            if (h.isMvp) {
                if (!mvpBadge) {
                    mvpBadge = new Node('MvpBadge');
                    mvpBadge.layer = row.layer;
                    mvpBadge.setPosition(203.7, -30, 0);
                    const lb = mvpBadge.addComponent(Label);
                    lb.string = '★MVP';
                    lb.fontSize = 15;
                    lb.lineHeight = 20;
                    lb.color = new Color(255, 224, 96, 255);
                    const out = mvpBadge.addComponent(LabelOutline);
                    out.color = new Color(20, 14, 6, 240);
                    out.width = 2;
                    row.addChild(mvpBadge);
                }
                mvpBadge.active = true;
            } else if (mvpBadge) {
                mvpBadge.active = false;
            }
        }
    }
}
