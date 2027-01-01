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
import { UICharacter } from './UICharacter';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 英雄商城与全英雄图鉴界面（动态挂载至 UI/Prefabs/UICharacterShop，展示全部可选英雄立绘/切换/解锁） */
export class UICharacterShop extends BaseUI implements IProcessNet {
    private filterClass = 'ALL';
    private listContent: Node | null = null;
    private itemTemplate: Node | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this));

        this.itemTemplate = this.findByName('UICharacterShopItem');
        this.listContent = this.itemTemplate?.parent ?? null;
        if (this.itemTemplate) {
            this.itemTemplate.active = false;
        }

        this.bindClickByName('allButton', () => this.switchFilter('ALL'));
        this.bindClickByName('warriorButton', () => this.switchFilter('WARRIOR'));
        this.bindClickByName('wizardButton', () => this.switchFilter('WIZARD'));
        this.bindClickByName('ShooterButton', () => this.switchFilter('SHOOTER'));
        this.bindClickByName('assassinButton', () => this.switchFilter('ASSASSIN'));

        this.renderHeroes();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private switchFilter(cls: string): void {
        this.filterClass = cls;
        this.renderHeroes();
    }

    private renderHeroes(): void {
        if (!this.listContent || !this.itemTemplate || !ConfigManager.Instance.isLoaded) return;
        for (const child of [...this.listContent.children]) {
            if (child !== this.itemTemplate) {
                child.destroy();
            }
        }

        const prof = ServerDataManager.Instance.profile;
        const selectedHeroId = prof?.selectedHero?.heroId ?? 1;
        const unlockedSet = new Set<number>(prof?.unlockedHeroIds ?? [1]);

        const heroes = ConfigManager.Instance.tables.TbCharacterDefine.getDataList().filter((c) => {
            if (c.charType <= 0) return false;
            if (this.filterClass === 'ALL') return true;
            return (c.heroClass ?? '').toUpperCase() === this.filterClass;
        });

        for (const cfg of heroes) {
            const card = instantiate(this.itemTemplate);
            card.active = true;
            card.name = `HeroCard_${cfg.id}`;
            this.listContent.addChild(card);

            const upperPath = cfg.upperBodyImg
                ? `UI/UpperBodyImgs/${cfg.upperBodyImg}/spriteFrame`
                : 'UI/UpperBodyImgs/jianXianHead2/spriteFrame';
            loadSpriteInto(card.getChildByName('HeroSprite'), upperPath);

            const nameLb = card.getChildByPath('NameNode/NameLabel')?.getComponent(Label);
            if (nameLb) nameLb.string = cfg.name;

            const isSelected = cfg.id === selectedHeroId;
            const isOwned = unlockedSet.has(cfg.id) || cfg.unlockCoin === 0;

            const selectedNode = card.getChildByName('SelectedLabel');
            const havedNode = card.getChildByName('HavedLabel');
            const unlockNode = card.getChildByName('UnlockLabel');
            if (selectedNode) selectedNode.active = isSelected;
            if (havedNode) havedNode.active = !isSelected && isOwned;
            if (unlockNode) {
                unlockNode.active = !isOwned;
                const costLb = unlockNode.getChildByName('Label')?.getComponent(Label);
                if (costLb) costLb.string = `${cfg.unlockCoin} 金币解锁`;
            }

            const btn = card.getComponent(Button) ?? card.addComponent(Button);
            btn.node.on(
                Button.EventType.CLICK,
                () => {
                    if (isSelected) {
                        void UIManager.Instance.showWindow(UICharacter);
                    } else if (unlockedSet.has(cfg.id)) {
                        MobaHelper.sendHeroSwitch(cfg.id);
                    } else {
                        this.buyHero(cfg.id);
                    }
                },
                this,
            );
        }
    }

    public buyHero(heroId: number): void {
        MobaHelper.sendHeroUnlock(heroId);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.HERO_UNLOCK_RESP) {
            const resp = message as simplegoactor.client.HeroUnlockResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '解锁英雄成功' : `解锁失败(${resp.code})`);
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                this.renderHeroes();
                EventManager.Instance.dispatch(EventType.HeroSelectedChanged);
            }
        } else if (msgId === pb.MsgId.HERO_SWITCH_RESP) {
            const resp = message as simplegoactor.client.HeroSwitchResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show('已切换出战英雄');
                this.renderHeroes();
                EventManager.Instance.dispatch(EventType.HeroSelectedChanged);
            }
        }
    }
}
