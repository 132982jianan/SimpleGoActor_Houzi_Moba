import { Label } from 'cc';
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
import { UICharacterShop } from './UICharacterShop';
import { loadSpriteInto } from '../Helper/UIHelper';

const pb = simplegoactor.client;

/** 英雄列表与切换界面（动态挂载至 UI/Prefabs/UICharacter，完整绑定立绘、8 维真实属性与 3 个真实技能图标） */
export class UICharacter extends BaseUI implements IProcessNet {
    private powerLabel: Label | null = null;
    private nameLabel: Label | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.powerLabel = this.findByName('PowerLabel')?.getComponent(Label) ?? null;
        this.nameLabel = this.findByName('NameLabel')?.getComponent(Label) ?? null;
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);

        this.bindClickByName('switchButton', () => {
            const prof = ServerDataManager.Instance.profile;
            const unlocked = prof?.unlockedHeroIds ?? [1];
            const cur = prof?.selectedHero?.heroId ?? 1;
            const idx = unlocked.indexOf(cur);
            const nextId = unlocked[(idx + 1) % unlocked.length] ?? 1;
            if (nextId === cur) {
                ToastManager.Instance.show('当前仅有 1 名已解锁英雄，可前往英雄商店解锁更多');
                return;
            }
            this.switchHero(nextId);
        });
        this.bindClickByName('selectButton', () => {
            void UIManager.Instance.showWindow(UICharacterShop);
        });

        this.refreshUI();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public switchHero(heroId: number): void {
        MobaHelper.sendHeroSwitch(heroId);
    }

    public unlockHero(heroId: number): void {
        MobaHelper.sendHeroUnlock(heroId);
    }

    private setAttrRow(nodeName: string, baseText: string, addText: string): void {
        const row = this.findByName(nodeName);
        if (!row) return;
        const numLb = row.getChildByName('numLabel')?.getComponent(Label);
        if (numLb) numLb.string = baseText;
        const addLb = row.getChildByName('numAddLabel')?.getComponent(Label);
        if (addLb) addLb.string = addText;
    }

    private refreshUI(): void {
        const hero = ServerDataManager.Instance.profile?.selectedHero;
        if (!hero) return;
        const heroId = hero.heroId ?? 1;
        const cfg = ConfigManager.Instance.isLoaded ? ConfigManager.Instance.tables.TbCharacterDefine.get(heroId) : null;

        if (this.nameLabel) this.nameLabel.string = cfg?.name ?? `英雄#${heroId}`;
        if (this.powerLabel) this.powerLabel.string = String(hero.power ?? 0);

        const upperPath = cfg?.upperBodyImg ? `UI/UpperBodyImgs/${cfg.upperBodyImg}/spriteFrame` : 'UI/UpperBodyImgs/jianXianHead2/spriteFrame';
        loadSpriteInto(this.findByName('HeroSprite'), upperPath);

        const levelLb = this.findByName('levelLabel')?.getComponent(Label);
        if (levelLb) levelLb.string = `Lv.${hero.level ?? 1}`;
        const expLb = this.findByName('expLabel')?.getComponent(Label);
        if (expLb) expLb.string = `Exp.${hero.exp ?? 0}/${hero.levelExp ?? 100}`;

        this.setAttrRow('attackNode', String(hero.att ?? cfg?.att ?? 0), hero.attSpot ? `+${hero.attSpot}` : '');
        this.setAttrRow('defendNode', String(hero.def ?? cfg?.def ?? 0), hero.defSpot ? `+${hero.defSpot}` : '');
        this.setAttrRow('hpNode', String(hero.hp ?? cfg?.hp ?? 0), hero.hpSpot ? `+${hero.hpSpot}` : '');
        this.setAttrRow('critNode', `${Number(hero.cri ?? cfg?.cri ?? 0).toFixed(1)}%`, hero.criSpot ? `+${hero.criSpot}` : '');
        this.setAttrRow('resuNode', `${Number(hero.resu ?? cfg?.resu ?? 0).toFixed(1)}%`, hero.resuSpot ? `+${hero.resuSpot}` : '');
        this.setAttrRow('speedNode', `${Number(hero.speedValue ?? cfg?.speed ?? 0).toFixed(2)}`, hero.speedSpot ? `+${hero.speedSpot}` : '');
        this.setAttrRow('huiHpNode', `${Number(hero.huiHp ?? cfg?.huiHp ?? 0).toFixed(1)}%`, hero.huiHpSpot ? `+${hero.huiHpSpot}` : '');
        this.setAttrRow('cdNode', `${Number(hero.cd ?? cfg?.cd ?? 0).toFixed(1)}%`, hero.cdSpot ? `+${hero.cdSpot}` : '');

        if (ConfigManager.Instance.isLoaded) {
            const seenIcons = new Set<string>();
            const skillIcons: string[] = [];
            for (const sk of ConfigManager.Instance.tables.TbSkillDefine.getDataList()) {
                if (sk.characterId === heroId && sk.icon && !seenIcons.has(sk.icon)) {
                    seenIcons.add(sk.icon);
                    skillIcons.push(sk.icon);
                    if (skillIcons.length >= 3) break;
                }
            }
            const slotNames = ['Skill1Img', 'Skill2Img', 'Skill3Img'];
            slotNames.forEach((slotName, idx) => {
                const slotNode = this.findByName(slotName);
                const iconName = skillIcons[idx];
                if (slotNode && iconName) {
                    loadSpriteInto(slotNode, `Battle/UI/Skill/${iconName}/spriteFrame`);
                }
            });
        }
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.HERO_SWITCH_RESP) {
            const resp = message as simplegoactor.client.HeroSwitchResp;
            if (resp.code === pb.ErrorCode.ERROR_CODE_OK) {
                ToastManager.Instance.show('切换出战英雄成功');
                this.refreshUI();
                EventManager.Instance.dispatch(EventType.HeroSelectedChanged);
            }
        } else if (msgId === pb.MsgId.HERO_UNLOCK_RESP) {
            const resp = message as simplegoactor.client.HeroUnlockResp;
            ToastManager.Instance.show(resp.code === pb.ErrorCode.ERROR_CODE_OK ? '解锁英雄成功' : `解锁失败(${resp.code})`);
            this.refreshUI();
        }
    }
}
