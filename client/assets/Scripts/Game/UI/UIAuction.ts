import { Button, Color, Label, Node, UIOpacity, UITransform, instantiate } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { UIBag } from './UIBag';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 拍卖大厅界面（动态挂载至 UI/Prefabs/UIAuction，完整渲染实时在拍列表与真实道具图标） */
export class UIAuction extends BaseUI implements IProcessNet {
    private listContent: Node | null = null;
    private itemTemplate: Node | null = null;
    private emptyHintNode: Node | null = null;
    private selectedAuction: simplegoactor.client.IAuctionItemInfo | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);

        this.itemTemplate = this.findByName('UIAuctionItem');
        this.listContent = this.itemTemplate?.parent ?? null;
        if (this.itemTemplate) {
            this.itemTemplate.active = false;
        }

        this.bindClickByName('offerPriceButton', () => {
            if (!this.selectedAuction) {
                ToastManager.Instance.show('当前没有选中的拍品');
                return;
            }
            const nextPrice = Math.max(Number(this.selectedAuction.currentPrice ?? 0), Number(this.selectedAuction.biddingPrice ?? 0)) + 10;
            this.bid(Number(this.selectedAuction.auctionId ?? 0), nextPrice);
        });
        this.bindClickByName('auctionButton', () => {
            UIManager.Instance.hideSelfWindow(this);
            void UIManager.Instance.showWindow(UIBag);
            ToastManager.Instance.show('请在背包中选中道具点击“拍卖”上架');
        });

        this.renderAuctionList([]);
        MobaHelper.sendAuctionQueryList();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private ensureEmptyHint(): Node | null {
        if (this.emptyHintNode && this.emptyHintNode.isValid) return this.emptyHintNode;
        const panel = this.findByName('Panel') ?? this.node;
        const n = new Node('EmptyAuctionHint');
        n.layer = 1 << 25;
        n.addComponent(UITransform).setContentSize(640, 80);
        n.setPosition(0, 10, 0);
        const lb = n.addComponent(Label);
        lb.string = '当前暂无在拍拍品\n点击右下角「拍卖」可前往背包上架道具';
        lb.fontSize = 22;
        lb.lineHeight = 32;
        lb.color = new Color(220, 232, 245, 220);
        panel.addChild(n);
        this.emptyHintNode = n;
        return n;
    }

    private renderAuctionList(items: simplegoactor.client.IAuctionItemInfo[]): void {
        if (!this.listContent || !this.itemTemplate) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.itemTemplate) {
                child.destroy();
            }
        }

        const tables = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables : null;
        for (const entry of items) {
            const itemId = Number(entry.itemId ?? 0);
            const cfg = tables?.TbItemDefine.get(itemId);
            const cell = instantiate(this.itemTemplate);
            cell.active = true;
            cell.name = `Auction_${entry.auctionId}`;
            this.listContent.addChild(cell);

            if (cfg?.icon) {
                loadSpriteInto(cell.getChildByName('imgSprite'), `UI/ItemImgs/${cfg.icon}/spriteFrame`);
            }
            const nameLb = cell.getChildByName('nameLabel')?.getComponent(Label);
            if (nameLb) nameLb.string = cfg?.name ?? `道具#${itemId}`;
            const coinLb = cell.getChildByName('coinLabel')?.getComponent(Label);
            if (coinLb) coinLb.string = String(entry.currentPrice || entry.biddingPrice || 0);

            const btn = cell.getComponent(Button) ?? cell.addComponent(Button);
            btn.node.on(Button.EventType.CLICK, () => this.selectAuction(entry), this);
        }

        const detail = this.findByName('detailNode');
        const offerBtnNode = this.findByName('offerPriceButton');
        const offerBtn = offerBtnNode?.getComponent(Button);
        const emptyHint = this.ensureEmptyHint();

        if (items.length > 0) {
            if (detail) detail.active = true;
            if (emptyHint) emptyHint.active = false;
            if (offerBtn) offerBtn.interactable = true;
            if (offerBtnNode) {
                const op = offerBtnNode.getComponent(UIOpacity) ?? offerBtnNode.addComponent(UIOpacity);
                op.opacity = 255;
            }
            this.selectAuction(items[0]);
        } else {
            this.selectedAuction = null;
            if (detail) detail.active = false;
            if (emptyHint) emptyHint.active = true;
            if (offerBtn) offerBtn.interactable = false;
            if (offerBtnNode) {
                const op = offerBtnNode.getComponent(UIOpacity) ?? offerBtnNode.addComponent(UIOpacity);
                op.opacity = 120;
            }
        }
    }

    private selectAuction(entry: simplegoactor.client.IAuctionItemInfo): void {
        this.selectedAuction = entry;
        const itemId = Number(entry.itemId ?? 0);
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbItemDefine.get(itemId) : null;
        const detail = this.findByName('detailNode');
        if (!detail) return;

        const imgNode = detail.getChildByName('imgSprite');
        if (imgNode) {
            imgNode.active = true;
            if (cfg?.icon) {
                loadSpriteInto(imgNode, `UI/ItemImgs/${cfg.icon}/spriteFrame`);
            }
        }
        const nameLb = detail.getChildByName('nameLabel')?.getComponent(Label);
        if (nameLb) nameLb.string = cfg?.name ?? `道具#${itemId}`;
        const setField = (n: string, text: string) => {
            const lb = detail.getChildByPath(`Node/${n}`)?.getComponent(Label);
            if (lb) lb.string = text;
        };
        setField('countLabel', `数量：${entry.count ?? 1}`);
        setField('biddingPriceLabel', `竞拍价：${entry.biddingPrice ?? 0}`);
        setField('currentPriceLabel', `现价：${entry.currentPrice || entry.biddingPrice || 0}`);
        setField('bidderNickNameLabel', `出价者：${entry.bidderNickname || '暂无'}`);
        setField('descLabel', `描述：${cfg?.description ?? ''}`);
        const remainMin = Math.max(1, Math.ceil(Number(entry.remainingTimeMs ?? 0) / 60000));
        setField('remainingTimeLabel', `剩余时间：${remainMin} 分钟`);
    }

    public bid(auctionId: number, price: number): void {
        MobaHelper.sendAuctionBid(auctionId, price);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.AUCTION_QUERY_LIST_RESP) {
            this.renderAuctionList(ServerDataManager.Instance.auctionItems);
        } else if (msgId === pb.MsgId.AUCTION_BID_RESP) {
            const resp = message as simplegoactor.client.AuctionBidResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '出价成功' : `出价失败(${resp.code})`);
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                MobaHelper.sendAuctionQueryList();
            }
        }
    }
}
