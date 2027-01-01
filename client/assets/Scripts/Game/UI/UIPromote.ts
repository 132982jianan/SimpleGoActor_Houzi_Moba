import { Button, Label, Node, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { EventManager } from '../Event/EventManager';
import { EventType } from '../Event/EventType';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 英雄 8 维属性强化界面（动态挂载至 UI/Prefabs/UIPromote，完整驱动背包宝石列表、魔符保护切换与真实属性） */
export class UIPromote extends BaseUI implements IProcessNet {
    private useMofu = false;
    private selectedGemId = 0;
    private selectedAttrType: simplegoactor.client.AttrPromoteType = pb.AttrPromoteType.ATTR_PROMOTE_ATT;
    private gemListContent: Node | null = null;
    private gemTemplate: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));

        this.gemListContent = this.node.getChildByPath('Panel/content/ScrollView/view/content');
        this.gemTemplate = this.gemListContent?.getChildByName('UIPromote') ?? null;
        if (this.gemTemplate) {
            this.gemTemplate.active = false;
        }

        const attrRows: Array<[string, simplegoactor.client.AttrPromoteType]> = [
            ['attackNode', pb.AttrPromoteType.ATTR_PROMOTE_ATT],
            ['defendNode', pb.AttrPromoteType.ATTR_PROMOTE_DEF],
            ['hpNode', pb.AttrPromoteType.ATTR_PROMOTE_HP],
            ['critNode', pb.AttrPromoteType.ATTR_PROMOTE_CRI],
            ['resuNode', pb.AttrPromoteType.ATTR_PROMOTE_RESU],
            ['speedNode', pb.AttrPromoteType.ATTR_PROMOTE_SPEED],
            ['huiHpNode', pb.AttrPromoteType.ATTR_PROMOTE_HUI_HP],
            ['cdNode', pb.AttrPromoteType.ATTR_PROMOTE_CD],
        ];
        for (const [rowName, attrType] of attrRows) {
            const row = this.findByName(rowName);
            if (!row) continue;
            const onPick = () => {
                this.selectedAttrType = attrType;
                this.refreshPromotePanel();
            };
            for (const sub of ['bg', 'nameLabel', 'attrNode']) {
                const hit = row.getChildByName(sub);
                if (hit) {
                    const btn = hit.getComponent(Button) ?? hit.addComponent(Button);
                    btn.node.on(Button.EventType.CLICK, onPick, this);
                }
            }
        }

        this.bindClickByName('mofuButton', () => {
            this.useMofu = !this.useMofu;
            this.refreshPromotePanel();
            ToastManager.Instance.show(this.useMofu ? '已激活魔符保护（失败不掉级）' : '已取消魔符保护');
        });
        this.bindClickByName('promoteButton', () => {
            if (this.selectedGemId <= 0) {
                ToastManager.Instance.show('背包暂无强化宝石，请先在商城购买');
                return;
            }
            this.promoteAttr(this.selectedGemId, this.selectedAttrType, this.useMofu);
        });

        this.refreshAll();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private refreshAll(): void {
        this.refreshHeroView();
        this.refreshGemBag();
        this.refreshPromotePanel();
    }

    private setPromoteAttrRow(nodeName: string, baseText: string, addText: string, isSelected: boolean): void {
        const row = this.findByName(nodeName);
        if (!row) return;
        const numLb = row.getChildByPath('attrNode/numLabel')?.getComponent(Label);
        if (numLb) numLb.string = baseText;
        const addLb = row.getChildByPath('attrNode/numAddLabel')?.getComponent(Label);
        if (addLb) addLb.string = addText;
        const previewLb = row.getChildByPath('attrNode/numAddShowLabel')?.getComponent(Label);
        if (previewLb) previewLb.string = isSelected ? '← 强化目标' : '';
    }

    private refreshHeroView(): void {
        const hero = ServerDataManager.Instance.profile?.selectedHero;
        if (!hero) return;
        const heroId = hero.heroId ?? 1;
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbCharacterDefine.get(heroId) : null;
        const upperPath = cfg?.upperBodyImg ? `UI/UpperBodyImgs/${cfg.upperBodyImg}/spriteFrame` : 'UI/UpperBodyImgs/jianXianHead2/spriteFrame';
        loadSpriteInto(this.findByName('HeroSprite'), upperPath);
        const nameLb = this.findByName('NameLabel')?.getComponent(Label);
        if (nameLb) nameLb.string = cfg?.name ?? `英雄#${heroId}`;
        const powerLb = this.findByName('PowerLabel')?.getComponent(Label);
        if (powerLb) powerLb.string = String(hero.power ?? 0);

        this.setPromoteAttrRow('attackNode', String(hero.att ?? cfg?.att ?? 0), hero.attSpot ? `+${hero.attSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_ATT);
        this.setPromoteAttrRow('defendNode', String(hero.def ?? cfg?.def ?? 0), hero.defSpot ? `+${hero.defSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_DEF);
        this.setPromoteAttrRow('hpNode', String(hero.hp ?? cfg?.hp ?? 0), hero.hpSpot ? `+${hero.hpSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_HP);
        this.setPromoteAttrRow('critNode', `${Number(hero.cri ?? cfg?.cri ?? 0).toFixed(1)}%`, hero.criSpot ? `+${hero.criSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_CRI);
        this.setPromoteAttrRow('resuNode', `${Number(hero.resu ?? cfg?.resu ?? 0).toFixed(1)}%`, hero.resuSpot ? `+${hero.resuSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_RESU);
        this.setPromoteAttrRow('speedNode', `${Number(hero.speedValue ?? cfg?.speed ?? 0).toFixed(2)}`, hero.speedSpot ? `+${hero.speedSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_SPEED);
        this.setPromoteAttrRow('huiHpNode', `${Number(hero.huiHp ?? cfg?.huiHp ?? 0).toFixed(1)}%`, hero.huiHpSpot ? `+${hero.huiHpSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_HUI_HP);
        this.setPromoteAttrRow('cdNode', `${Number(hero.cd ?? cfg?.cd ?? 0).toFixed(1)}%`, hero.cdSpot ? `+${hero.cdSpot}` : '', this.selectedAttrType === pb.AttrPromoteType.ATTR_PROMOTE_CD);
    }

    private refreshGemBag(): void {
        if (!this.gemListContent || !this.gemTemplate) return;
        for (const child of [...this.gemListContent.children]) {
            if (child !== this.gemTemplate) child.destroy();
        }
        const bag = ServerDataManager.Instance.profile?.bag ?? [];
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        let firstGem = 0;
        let gemCells = 0;

        for (const item of bag) {
            const itemId = Number(item.itemId ?? 0);
            const count = Number(item.count ?? 0);
            if (itemId <= 0 || count <= 0 || itemId === 25) continue;
            const cfg = tables?.TbItemDefine.get(itemId);
            if (!cfg || cfg.spot <= 0) continue;

            if (firstGem === 0) firstGem = itemId;
            gemCells += 1;
            const cell = instantiate(this.gemTemplate);
            cell.active = true;
            cell.name = `Gem_${itemId}`;
            this.gemListContent.addChild(cell);

            if (cfg.icon) {
                loadSpriteInto(cell.getChildByName('imgSprite'), `UI/ItemImgs/${cfg.icon}/spriteFrame`);
            }
            const countLb = cell.getChildByName('countLabel')?.getComponent(Label);
            if (countLb) countLb.string = `x${count}`;

            const btn = cell.getComponent(Button) ?? cell.addComponent(Button);
            btn.node.on(
                Button.EventType.CLICK,
                () => {
                    this.selectedGemId = itemId;
                    this.refreshPromotePanel();
                },
                this,
            );
        }

        const scrollView = this.node.getChildByPath('Panel/content/ScrollView');
        if (scrollView) {
            let emptyTip = scrollView.getChildByName('PromoteEmptyHint');
            if (gemCells === 0) {
                if (!emptyTip) {
                    emptyTip = new Node('PromoteEmptyHint');
                    emptyTip.layer = scrollView.layer;
                    emptyTip.setPosition(185, -185, 0);
                    const lb = emptyTip.addComponent(Label);
                    lb.fontSize = 20;
                    lb.lineHeight = 32;
                    lb.string = '背包暂无强化宝石\n请先前往「商城」购买';
                    scrollView.addChild(emptyTip);
                }
                emptyTip.active = true;
            } else if (emptyTip) {
                emptyTip.active = false;
            }
        }

        if (this.selectedGemId === 0 || !bag.some((b) => Number(b.itemId) === this.selectedGemId && Number(b.count) > 0)) {
            this.selectedGemId = firstGem;
        }
    }

    private getSelectedAttrSpot(): number {
        const hero = ServerDataManager.Instance.profile?.selectedHero;
        if (!hero) return 0;
        switch (this.selectedAttrType) {
            case pb.AttrPromoteType.ATTR_PROMOTE_ATT: return Number(hero.attSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_DEF: return Number(hero.defSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_HP: return Number(hero.hpSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_CRI: return Number(hero.criSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_RESU: return Number(hero.resuSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_SPEED: return Number(hero.speedSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_HUI_HP: return Number(hero.huiHpSpot ?? 0);
            case pb.AttrPromoteType.ATTR_PROMOTE_CD: return Number(hero.cdSpot ?? 0);
            default: return 0;
        }
    }

    private refreshPromotePanel(): void {
        this.refreshHeroView();
        const promote = this.findByName('Promote');
        if (!promote) return;

        const bag = ServerDataManager.Instance.profile?.bag ?? [];
        const mofuCount = Number(bag.find((b) => Number(b.itemId) === 25)?.count ?? 0);
        const gemCount = Number(bag.find((b) => Number(b.itemId) === this.selectedGemId)?.count ?? 0);
        const hasGem = this.selectedGemId > 0 && gemCount > 0;

        const protectSel = promote.getChildByName('protectSelect');
        const protectUnsel = promote.getChildByName('protectUnSelect');
        if (protectSel) protectSel.active = this.useMofu;
        if (protectUnsel) protectUnsel.active = !this.useMofu;

        const mofuSel = promote.getChildByName('mofuSelect');
        const mofuUnsel = promote.getChildByName('mofuUnSelect');
        if (mofuSel) {
            mofuSel.active = this.useMofu;
            const cLb = mofuSel.getChildByName('CountLabel')?.getComponent(Label);
            if (cLb) cLb.string = String(mofuCount);
        }
        if (mofuUnsel) mofuUnsel.active = !this.useMofu;

        const gemSel = promote.getChildByName('baoshiSelect');
        const gemUnsel = promote.getChildByName('baoshiUnSelect');
        if (gemSel) {
            gemSel.active = hasGem;
            const cLb = gemSel.getChildByName('CountLabel')?.getComponent(Label);
            if (cLb) cLb.string = String(gemCount);
            if (hasGem && ConfigManager.Instance.isLoaded) {
                const cfg = ConfigManager.Instance.tables.TbItemDefine.get(this.selectedGemId);
                if (cfg?.icon) loadSpriteInto(gemSel.getChildByName('bg') ?? gemSel, `UI/ItemImgs/${cfg.icon}/spriteFrame`);
            }
        }
        if (gemUnsel) gemUnsel.active = !hasGem;

        const mofuBtnLb = this.findByName('mofuButton')?.getChildByName('Label')?.getComponent(Label);
        if (mofuBtnLb) mofuBtnLb.string = this.useMofu ? '取消保护' : '激活保护';

        let pct = 100;
        if (ConfigManager.Instance.isLoaded) {
            const spot = this.getSelectedAttrSpot();
            const rule = ConfigManager.Instance.tables.TbAddAttrDefine.getDataList().find(
                (r) => r.range.length >= 2 && spot >= r.range[0] && spot <= r.range[1],
            );
            if (rule) pct = rule.probability;
        }
        const pctLb = promote.getChildByName('pctLabel')?.getComponent(Label);
        if (pctLb) {
            pctLb.string = hasGem ? `当前成功率: ${pct}%` : '当前成功率: 0%';
        }
    }

    public promoteAttr(itemId: number, attrType: simplegoactor.client.AttrPromoteType, useMofu: boolean): void {
        MobaHelper.sendHeroAttrPromote(itemId, attrType, useMofu);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.HERO_ATTR_PROMOTE_RESP) {
            const resp = message as simplegoactor.client.HeroAttrPromoteResp;
            if (resp.code !== pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show(`强化失败(${resp.code})`);
                return;
            }
            ToastManager.Instance.show(resp.promoteSuccess ? `强化成功！当前点数 ${resp.spot}` : `强化失败，当前点数 ${resp.spot}`);
            this.refreshAll();
            EventManager.Instance.dispatch(EventType.PlayerProfileRefreshed);
        } else if (msgId === pb.MsgId.STATUS_NOTIFY_PUSH) {
            this.refreshAll();
        }
    }
}
