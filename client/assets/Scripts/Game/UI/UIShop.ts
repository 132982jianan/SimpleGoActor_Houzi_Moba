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
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 商城界面（动态挂载至 UI/Prefabs/UIShop，完整绑定原版道具网格、详情与真实图标） */
export class UIShop extends BaseUI implements IProcessNet {
    public currentShopId = 1;
    public selectedItemId = 0;

    private listContent: Node | null = null;
    private itemTemplate: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));

        this.itemTemplate = this.findByName('UIShopItem');
        this.listContent = this.itemTemplate?.parent ?? null;
        if (this.itemTemplate) {
            this.itemTemplate.active = false;
        }

        this.bindClickByName('selectBaoButton', () => this.switchShopTab(1));
        this.bindClickByName('selectPVPButton', () => this.switchShopTab(2));
        this.bindClickByName('selectOtherButton', () => this.switchShopTab(3));
        this.bindClickByName('buyButton', () => {
            if (this.selectedItemId > 0) {
                this.buyItem(this.selectedItemId, 1);
            }
        });

        this.switchShopTab(1);
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private switchShopTab(shopId: number): void {
        this.currentShopId = shopId;
        this.renderShopItems();
    }

    private renderShopItems(): void {
        if (!this.listContent || !this.itemTemplate || !ConfigManager.Instance.isLoaded) return;

        for (const child of [...this.listContent.children]) {
            if (child !== this.itemTemplate) {
                child.destroy();
            }
        }

        const tables = ConfigManager.Instance.tables;
        const shopItems = tables.TbShopItemDefine.getDataList().filter(
            (s) => s.shopId === this.currentShopId && s.status !== 0,
        );

        let firstItemId = 0;
        for (const si of shopItems) {
            const itemCfg = tables.TbItemDefine.get(si.itemId);
            if (!itemCfg) continue;
            if (firstItemId === 0) firstItemId = itemCfg.id;

            const cell = instantiate(this.itemTemplate);
            cell.active = true;
            cell.name = `ShopItem_${itemCfg.id}`;
            this.listContent.addChild(cell);

            if (itemCfg.icon) {
                loadSpriteInto(cell.getChildByName('imgSprite'), `UI/ItemImgs/${itemCfg.icon}/spriteFrame`);
            }
            const countLb = cell.getChildByName('countLabel')?.getComponent(Label);
            if (countLb) {
                countLb.string = si.count > 1 ? `x${si.count}` : '';
            }

            const btn = cell.getComponent(Button) ?? cell.addComponent(Button);
            btn.node.on(Button.EventType.CLICK, () => this.selectItem(itemCfg.id), this);
        }

        if (firstItemId > 0) {
            this.selectItem(firstItemId);
        }
    }

    private selectItem(itemId: number): void {
        this.selectedItemId = itemId;
        if (!ConfigManager.Instance.isLoaded) return;
        const itemCfg = ConfigManager.Instance.tables.TbItemDefine.get(itemId);
        if (!itemCfg) return;

        const detail = this.findByName('detailNode');
        if (!detail) return;

        if (itemCfg.icon) {
            loadSpriteInto(detail.getChildByName('imgSprite'), `UI/ItemImgs/${itemCfg.icon}/spriteFrame`);
        }
        const buffBack = detail.getChildByName('imgSpriteBack-Buff');
        if (buffBack) {
            buffBack.active = Boolean(itemCfg.icon2);
            if (itemCfg.icon2) {
                loadSpriteInto(buffBack.getChildByName('imgSprite-Buff'), `UI/ItemImgs/${itemCfg.icon2}/spriteFrame`);
            }
        }
        const nameLb = detail.getChildByName('nameLabel')?.getComponent(Label);
        if (nameLb) nameLb.string = itemCfg.name;
        const descLb = detail.getChildByName('descLabel')?.getComponent(Label);
        if (descLb) descLb.string = itemCfg.description;
        const priceLb = detail.getChildByPath('PriceNode/Price')?.getComponent(Label) ?? detail.getChildByName('priceLabel')?.getComponent(Label);
        if (priceLb) priceLb.string = String(itemCfg.price);
        const countLb = detail.getChildByName('countLabel')?.getComponent(Label);
        if (countLb) countLb.string = itemCfg.category || '';
    }

    public buyItem(itemId: number, count: number): void {
        MobaHelper.sendShopBuy(this.currentShopId, itemId, count);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.SHOP_BUY_RESP) {
            const resp = message as simplegoactor.client.ShopBuyResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '购买成功' : `购买失败(${resp.code})`);
            EventManager.Instance.dispatch(EventType.PlayerProfileRefreshed);
        }
    }
}
