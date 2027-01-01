import { Button, Color, Label, Node, UITransform, instantiate } from 'cc';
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
import { UIPromote } from './UIPromote';
import { UIShop } from './UIShop';

const pb = simplegoactor.client;

/** 背包界面（动态挂载至 UI/Prefabs/UIBag，完整绑定背包道具网格、真实图标与使用/出售/挂拍） */
export class UIBag extends BaseUI implements IProcessNet {
    public filterCategory = 0;
    public selectedItemId = 0;

    private listContent: Node | null = null;
    private itemTemplate: Node | null = null;
    private emptyHintNode: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));

        this.itemTemplate = this.findByName('UIBagItem');
        this.listContent = this.itemTemplate?.parent ?? null;
        if (this.itemTemplate) {
            this.itemTemplate.active = false;
        }

        this.bindClickByName('selectAllButton', () => this.switchFilter(0));
        this.bindClickByName('selectBaoButton', () => this.switchFilter(1));
        this.bindClickByName('selectPVPButton', () => this.switchFilter(2));
        this.bindClickByName('selectOtherButton', () => this.switchFilter(3));
        this.bindClickByName('useButton', () => this.onClickUseItem());
        this.bindClickByName('sellButton', () => {
            if (this.selectedItemId > 0) this.sellItem(this.selectedItemId, 1);
        });
        this.bindClickByName('tranButton', () => {
            if (this.selectedItemId > 0) {
                const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbItemDefine.get(this.selectedItemId) : null;
                this.auctionItem(this.selectedItemId, Math.max(10, cfg?.price ?? 100), 1);
            }
        });

        this.renderBagItems();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private switchFilter(cat: number): void {
        this.filterCategory = cat;
        this.renderBagItems();
    }

    private updateTabHighlight(): void {
        const tabs: Array<[string, number]> = [
            ['selectAllButton', 0],
            ['selectBaoButton', 1],
            ['selectPVPButton', 2],
            ['selectOtherButton', 3],
        ];
        for (const [btnName, cat] of tabs) {
            const lb = this.findByName(btnName)?.getChildByName('Label')?.getComponent(Label);
            if (lb) {
                lb.color = cat === this.filterCategory ? new Color(255, 224, 110, 255) : new Color(220, 230, 245, 255);
            }
        }
    }

    private onClickUseItem(): void {
        if (this.selectedItemId <= 0) return;
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbItemDefine.get(this.selectedItemId) : null;
        if (!cfg) return;
        if (cfg.spot > 0 || this.selectedItemId === 25) {
            UIManager.Instance.hideSelfWindow(this);
            void UIManager.Instance.showWindow(UIPromote);
            return;
        }
        if (cfg.category.includes('竞技')) {
            ToastManager.Instance.show(`「${cfg.name}」为竞技道具，可在 3v3 战斗中按 [1] 键使用`);
            return;
        }
        ToastManager.Instance.show(`已选择道具「${cfg.name}」`);
    }

    private renderBagItems(): void {
        this.updateTabHighlight();
        if (!this.listContent || !this.itemTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.itemTemplate) {
                child.destroy();
            }
        }

        const bag = ServerDataManager.Instance.profile?.bag ?? [];
        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        let firstItemId = 0;

        for (const item of bag) {
            const count = Number(item.count ?? 0);
            const itemId = Number(item.itemId ?? 0);
            if (count <= 0 || itemId <= 0) continue;
            const cfg = tables?.TbItemDefine.get(itemId);
            const isGem = Boolean(cfg && cfg.spot > 0);
            const isPvp = Boolean(cfg && cfg.category.includes('竞技'));
            if (this.filterCategory === 1 && !isGem) continue;
            if (this.filterCategory === 2 && !isPvp) continue;
            if (this.filterCategory === 3 && (isGem || isPvp)) continue;

            if (firstItemId === 0) firstItemId = itemId;
            const cell = instantiate(this.itemTemplate);
            cell.active = true;
            cell.name = `BagItem_${itemId}`;
            this.listContent.addChild(cell);

            if (cfg?.icon) {
                loadSpriteInto(cell.getChildByName('imgSprite'), `UI/ItemImgs/${cfg.icon}/spriteFrame`);
            }
            const countLb = cell.getChildByName('countLabel')?.getComponent(Label);
            if (countLb) countLb.string = `x${count}`;

            const btn = cell.getComponent(Button) ?? cell.addComponent(Button);
            btn.node.on(Button.EventType.CLICK, () => this.selectBagItem(itemId, count), this);
        }

        const detail = this.findByName('detailNode');
        if (firstItemId > 0) {
            if (detail) detail.active = true;
            if (this.emptyHintNode) this.emptyHintNode.active = false;
            const keepId = bag.some((b) => Number(b.itemId ?? 0) === this.selectedItemId && Number(b.count ?? 0) > 0)
                ? this.selectedItemId
                : firstItemId;
            const target = bag.find((b) => Number(b.itemId ?? 0) === keepId);
            this.selectBagItem(keepId, Number(target?.count ?? 1));
        } else {
            this.selectedItemId = 0;
            if (detail) detail.active = false;
            const contentRoot = this.node.getChildByPath('Panel/content') ?? this.node;
            if (!this.emptyHintNode) {
                this.emptyHintNode = new Node('BagEmptyHint');
                this.emptyHintNode.layer = contentRoot.layer;
                this.emptyHintNode.addComponent(UITransform).setContentSize(520, 120);
                this.emptyHintNode.setPosition(-60, 20, 0);
                const tipNode = new Node('TipText');
                tipNode.layer = contentRoot.layer;
                tipNode.setPosition(0, 24, 0);
                const lb = tipNode.addComponent(Label);
                lb.fontSize = 22;
                lb.lineHeight = 32;
                lb.color = new Color(210, 224, 242, 235);
                lb.string = '当前分类暂无道具';
                this.emptyHintNode.addChild(tipNode);

                const goShopNode = new Node('GoShopBtn');
                goShopNode.layer = contentRoot.layer;
                goShopNode.addComponent(UITransform).setContentSize(180, 44);
                goShopNode.setPosition(0, -28, 0);
                const btnLb = goShopNode.addComponent(Label);
                btnLb.fontSize = 20;
                btnLb.lineHeight = 30;
                btnLb.color = new Color(255, 224, 110, 255);
                btnLb.string = '[ 点击前往商城购买 ]';
                goShopNode.addComponent(Button);
                goShopNode.on(
                    Button.EventType.CLICK,
                    () => {
                        UIManager.Instance.hideSelfWindow(this);
                        void UIManager.Instance.showWindow(UIShop);
                    },
                    this,
                );
                this.emptyHintNode.addChild(goShopNode);
                contentRoot.addChild(this.emptyHintNode);
            }
            this.emptyHintNode.active = true;
        }
    }

    private selectBagItem(itemId: number, count: number): void {
        this.selectedItemId = itemId;
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbItemDefine.get(itemId) : null;
        const detail = this.findByName('detailNode');
        if (!detail || !cfg) return;

        if (cfg.icon) {
            loadSpriteInto(detail.getChildByName('imgSprite'), `UI/ItemImgs/${cfg.icon}/spriteFrame`);
        }
        const buffBack = detail.getChildByName('imgSpriteBack-Buff');
        if (buffBack) buffBack.active = false;
        const nameLb = detail.getChildByName('nameLabel')?.getComponent(Label);
        if (nameLb) nameLb.string = cfg.name;
        const descLb = detail.getChildByName('descLabel')?.getComponent(Label);
        if (descLb) descLb.string = cfg.description;
        const countNode = detail.getChildByName('countLabel');
        if (countNode) {
            countNode.active = true;
            const countLb = countNode.getComponent(Label);
            if (countLb) countLb.string = `拥有: ${count}`;
        }
        const priceLb = detail.getChildByPath('PriceNode/Price')?.getComponent(Label) ?? detail.getChildByName('priceLabel')?.getComponent(Label);
        if (priceLb) priceLb.string = String(cfg.sellPrice);
    }

    public sellItem(itemId: number, count: number): void {
        MobaHelper.sendBagSell(itemId, count);
    }

    public auctionItem(itemId: number, price: number, count: number): void {
        MobaHelper.sendAuctionListItem(itemId, price, count);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.BAG_HANDLE_RESP) {
            const resp = message as simplegoactor.client.BagHandleResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '出售成功' : `操作失败(${resp.code})`);
            EventManager.Instance.dispatch(EventType.BagUpdated);
            this.renderBagItems();
        } else if (msgId === pb.MsgId.AUCTION_LIST_ITEM_RESP) {
            const resp = message as simplegoactor.client.AuctionListItemResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '道具上架拍卖成功' : `上架失败(${resp.code})`);
            EventManager.Instance.dispatch(EventType.BagUpdated);
            this.renderBagItems();
        } else if (msgId === pb.MsgId.STATUS_NOTIFY_PUSH) {
            this.renderBagItems();
        }
    }
}
