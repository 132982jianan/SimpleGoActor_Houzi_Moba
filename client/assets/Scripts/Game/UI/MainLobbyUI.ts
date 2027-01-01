import { Button, Color, Label, LabelOutline, Node, Sprite, UITransform } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { ConfigManager } from '../../Config/ConfigManager';
import { BattleSceneBootstrap } from '../Battle/BattleSceneBootstrap';
import { EventManager } from '../Event/EventManager';
import { EventType } from '../Event/EventType';
import { IEventData, IProcessEvent } from '../Event/IProcessEvent';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { UIAuction } from './UIAuction';
import { UIBag } from './UIBag';
import { UICharacter } from './UICharacter';
import { UICharacterShop } from './UICharacterShop';
import { UIChat } from './UIChat';
import { UIDraw } from './UIDraw';
import { UIFollow } from './UIFollow';
import { UIFreeGold } from './UIFreeGold';
import { UIHistoryRecord } from './UIHistoryRecord';
import { UIInvite } from './UIInvite';
import { UILoginSignIn } from './UILoginSignIn';
import { UIMatchWait } from './UIMatchWait';
import { UIPromote } from './UIPromote';
import { UIRank } from './UIRank';
import { UIShop } from './UIShop';
import { UISystemConfig } from './UISystemConfig';

const pb = simplegoactor.client;
const UI_2D_LAYER = 1 << 25;

/**
 * 原版美术风格 MOBA 主大厅界面（1:1 复原原版 UIMain 的背景/顶栏/底栏/英雄立绘/全套图标按钮，
 * 同时保持单场景 Main.scene + 零 Prefab 挂脚本架构）
 */
export class MainLobbyUI extends BaseUI implements IProcessNet, IProcessEvent {
    private nicknameLabel: Label | null = null;
    private coinLabel: Label | null = null;
    private powerLabel: Label | null = null;
    private heroNameLabel: Label | null = null;
    private heroPortraitSprite: Sprite | null = null;
    private avatarSprite: Sprite | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        EventManager.Instance.register(this);

        if (!this.findByName('BtnNormalMatch')) {
            this.buildClassicMobaLobby();
        }

        this.nicknameLabel = this.findByName('NickNameLabel')?.getComponent(Label) ?? null;
        this.coinLabel = this.findByName('CoinLabel')?.getComponent(Label) ?? null;
        this.powerLabel = this.findByName('PowerLabel')?.getComponent(Label) ?? null;
        this.heroNameLabel = this.findByName('HeroNameLabel')?.getComponent(Label) ?? null;

        // 匹配与组队入口
        this.bindClickByName('BtnNormalMatch', () => {
            MobaHelper.sendMatchStart(pb.MatchType.MATCH_TYPE_NORMAL);
            void UIManager.Instance.showWindow(UIMatchWait);
        });
        this.bindClickByName('BtnRankedMatch', () => {
            MobaHelper.sendMatchStart(pb.MatchType.MATCH_TYPE_RANKED);
            void UIManager.Instance.showWindow(UIMatchWait);
        });
        this.bindClickByName('BtnMyRoom', () => MobaHelper.sendRoomMy());

        // 9 大功能弹窗入口（全部复用原版 Prefab，由 UIManager 动态加载并 addComponent）
        this.bindClickByName('BtnHero', () => void UIManager.Instance.showWindow(UICharacterShop));
        this.bindClickByName('HeroShowcase', () => void UIManager.Instance.showWindow(UICharacter));
        this.bindClickByName('BtnPromote', () => void UIManager.Instance.showWindow(UIPromote));
        this.bindClickByName('BtnBag', () => void UIManager.Instance.showWindow(UIBag));
        this.bindClickByName('BtnShop', () => void UIManager.Instance.showWindow(UIShop));
        this.bindClickByName('BtnAuction', () => void UIManager.Instance.showWindow(UIAuction));
        this.bindClickByName('BtnRank', () => void UIManager.Instance.showWindow(UIRank));
        this.bindClickByName('BtnFollow', () => void UIManager.Instance.showWindow(UIFollow, -1, { mode: 'online' }));
        this.bindClickByName('BtnLive', () => void UIManager.Instance.showWindow(UIFollow, -1, { mode: 'live' }));
        this.bindClickByName('BtnChat', () => void UIManager.Instance.showWindow(UIChat));
        this.bindClickByName('BtnInvite', () => void UIManager.Instance.showWindow(UIInvite));
        this.bindClickByName('BtnFreeGold', () => void UIManager.Instance.showWindow(UIFreeGold));
        this.bindClickByName('BtnGoldAdd', () => void UIManager.Instance.showWindow(UIFreeGold));
        this.bindClickByName('BtnSignIn', () => void UIManager.Instance.showWindow(UILoginSignIn));
        this.bindClickByName('BtnDraw', () => void UIManager.Instance.showWindow(UIDraw));
        this.bindClickByName('BtnHistory', () => void UIManager.Instance.showWindow(UIHistoryRecord));
        this.bindClickByName('BtnSetting', () => void UIManager.Instance.showWindow(UISystemConfig));

        this.refreshHeader();
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
        EventManager.Instance.unRegister(this);
    }

    /** 1:1 复原原版 MOBA 大厅视觉排布（使用原版全套 PNG 精灵资产） */
    private buildClassicMobaLobby(): void {
        // 1. 全屏原版大厅背景 (1377x640)
        this.createSpriteNode('LobbyBg', 'UI/Home/back1/spriteFrame', 1377, 640, 0, 0, this.node);

        // 2. 中央保留完整原版大厅原画，底部居中放置当前出战英雄菱形勋章（点击可查看/切换英雄）
        const heroShowcase = this.createSpriteNode('HeroShowcase', 'UI/Home/Main/hero-select/spriteFrame', 104, 104, 0, -152, this.node);
        heroShowcase.addComponent(Button);
        const heroAvNode = new Node('HeroAvatarImg');
        heroAvNode.layer = UI_2D_LAYER;
        heroAvNode.addComponent(UITransform).setContentSize(64, 64);
        this.heroPortraitSprite = heroAvNode.addComponent(Sprite);
        this.heroPortraitSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        heroShowcase.addChild(heroAvNode);
        this.createOutlinedLabel('HeroNameLabel', '当前英雄', 0, -214, 18, new Color(255, 232, 160, 255), this.node);

        // 3. 顶部装饰条 (1377x85) 与公告栏 (1237x30)
        this.createSpriteNode('TopBack', 'UI/Home/topback/spriteFrame', 1377, 85, 0, 277.5, this.node);
        this.createSpriteNode('GongGaoBack', 'UI/Home/gonggaoback/spriteFrame', 920, 28, 0, 222, this.node);
        this.createOutlinedLabel('GongGaoText', '欢迎来到 SimpleGoActor MOBA 3v3 竞技场！', 0, 222, 16, new Color(255, 245, 200, 255), this.node);

        // 左上角玩家头像、昵称、战力、金币
        const avatarFrame = this.createSpriteNode('AvatarFrame', 'UI/Home/Main/icon/spriteFrame', 62, 62, -628, 278, this.node);
        const avatarNode = new Node('AvatarImg');
        avatarNode.layer = UI_2D_LAYER;
        avatarNode.addComponent(UITransform).setContentSize(52, 52);
        this.avatarSprite = avatarNode.addComponent(Sprite);
        this.avatarSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        avatarFrame.addChild(avatarNode);

        this.createOutlinedLabel('NickNameLabel', '玩家', -525, 294, 20, new Color(255, 255, 255, 255), this.node);
        this.createOutlinedLabel('PowerLabel', '战力 0', -525, 265, 16, new Color(130, 230, 255, 255), this.node);

        // 金币条 + 加号（点加号领免费金币）
        this.createSpriteNode('GoldBg', 'UI/Home/Main/gold/spriteFrame', 160, 30, -320, 280, this.node);
        this.createOutlinedLabel('CoinLabel', '0', -312, 280, 18, new Color(255, 220, 90, 255), this.node);
        this.createIconButton('BtnGoldAdd', 'UI/Home/Main/goldadd/spriteFrame', '', 28, 28, -226, 280);

        // 右上角快捷图标：关注/好友、历史战绩、系统设置
        this.createIconButton('BtnFollow', 'UI/Home/Main/friend/spriteFrame', '好友', 34, 30, 480, 282, 14, -24);
        this.createIconButton('BtnHistory', 'UI/Home/Main/fankui/spriteFrame', '战绩', 32, 32, 550, 282, 14, -24);
        this.createIconButton('BtnSetting', 'UI/Home/Main/set/spriteFrame', '设置', 32, 32, 620, 282, 14, -24);

        // 4. 左侧竖排功能图标栏（完全对应原版 UIMain center 左侧 6 图标）
        const leftIcons: Array<[string, string, string, number, number]> = [
            ['BtnShop', 'UI/Home/Main/shop/spriteFrame', '商城', 49, 40],
            ['BtnSignIn', 'UI/Home/Main/signin/spriteFrame', '签到', 40, 43],
            ['BtnDraw', 'UI/Home/Main/draw/spriteFrame', '抽奖', 46, 50],
            ['BtnAuction', 'UI/Home/Main/auction/spriteFrame', '拍卖行', 48, 43],
            ['BtnFreeGold', 'UI/Home/Main/task/spriteFrame', '任务金币', 42, 44],
            ['BtnInvite', 'UI/Home/Main/invite/spriteFrame', '邀请', 43, 44],
        ];
        leftIcons.forEach(([name, spritePath, title, w, h], idx) => {
            const y = 165 - idx * 62;
            this.createIconButton(name, spritePath, title, w, h, -622, y, 14, -28);
        });

        // 5. 右侧排行榜挂件 (rankback 80x338 + rank 60x40)
        const rankPanel = this.createSpriteNode('BtnRank', 'UI/Home/Main/rankback/spriteFrame', 80, 260, 636, 30, this.node);
        rankPanel.addComponent(Button);
        this.createSpriteNode('RankIcon', 'UI/Home/Main/rank/spriteFrame', 56, 38, 0, 22, rankPanel);
        this.createOutlinedLabel('RankText', '排行榜', 0, -24, 16, new Color(255, 226, 138, 255), rankPanel);

        // 6. 底部导航栏 (1377x100，紧贴底边，金色饰线不再横穿匹配/排位按钮)
        this.createSpriteNode('BottomBack', 'UI/Home/buttomback/spriteFrame', 1377, 96, 0, -272, this.node);

        // 底部左侧 4 大功能图标：直播、背包、英雄、强化
        const bottomIcons: Array<[string, string, string, number, number]> = [
            ['BtnLive', 'UI/Home/Main/live/spriteFrame', '观战直播', 46, 42],
            ['BtnBag', 'UI/Home/Main/backpack/spriteFrame', '背包', 50, 43],
            ['BtnHero', 'UI/Home/Main/hero/spriteFrame', '英雄', 43, 50],
            ['BtnPromote', 'UI/Home/Main/promote/spriteFrame', '强化', 65, 46],
        ];
        bottomIcons.forEach(([name, spritePath, title, w, h], idx) => {
            this.createIconButton(name, spritePath, title, w, h, -605 + idx * 102, -238, 15, -31);
        });

        // 底部中间原版聊天条 (374x61)
        const chatNode = this.createSpriteNode('BtnChat', 'UI/Home/Main/chat/spriteFrame', 360, 54, -45, -252, this.node);
        chatNode.addComponent(Button);
        this.createOutlinedLabel('ChatHint', '[综合聊天] 点击发言 / 查看私聊', 0, 0, 16, new Color(235, 245, 255, 255), chatNode);

        // 底部右侧两大核心原版拼合斜切开战按钮：红(pipei 213x98) + 蓝(zudui 213x98)
        const normalBtn = this.createSpriteNode('BtnNormalMatch', 'UI/Home/Main/pipei/spriteFrame', 213, 98, 376, -248, this.node);
        normalBtn.addComponent(Button);
        this.createOutlinedLabel('NormalMatchTitle', '匹配对战', 10, 6, 26, new Color(255, 255, 255, 255), normalBtn);
        this.createOutlinedLabel('NormalMatchSub', '3v3 自由竞技', 10, -22, 14, new Color(255, 230, 210, 255), normalBtn);

        const rankedBtn = this.createSpriteNode('BtnRankedMatch', 'UI/Home/Main/zudui/spriteFrame', 213, 98, 558, -248, this.node);
        rankedBtn.addComponent(Button);
        this.createOutlinedLabel('RankedMatchTitle', '排位对战', -8, 6, 26, new Color(255, 255, 255, 255), rankedBtn);
        this.createOutlinedLabel('RankedMatchSub', '3v3 段位冲榜', -8, -22, 14, new Color(210, 240, 255, 255), rankedBtn);

        // 好友自建开房小入口（位于排位按钮正上方，文字右移避开左侧手柄图标）
        const myRoomBtn = this.createSpriteNode('BtnMyRoom', 'UI/Home/Main/activevalue/spriteFrame', 162, 36, 558, -176, this.node);
        myRoomBtn.addComponent(Button);
        this.createOutlinedLabel('MyRoomText', '我的组队房间', 12, 0, 15, new Color(255, 245, 200, 255), myRoomBtn);
    }

    private createSpriteNode(
        name: string,
        spritePath: string,
        width: number,
        height: number,
        x: number,
        y: number,
        parent: Node,
    ): Node {
        const node = new Node(name);
        node.layer = UI_2D_LAYER;
        node.addComponent(UITransform).setContentSize(width, height);
        node.setPosition(x, y, 0);
        const sp = node.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        parent.addChild(node);

        void ResourceLoader.Instance.loadSpriteFrame(spritePath).then((sf) => {
            if (sf && sp.isValid) {
                sp.spriteFrame = sf;
            }
        });
        return node;
    }

    private createIconButton(
        name: string,
        spritePath: string,
        title: string,
        width: number,
        height: number,
        x: number,
        y: number,
        fontSize = 15,
        labelOffsetY = -30,
    ): Node {
        const btnNode = new Node(name);
        btnNode.layer = UI_2D_LAYER;
        btnNode.addComponent(UITransform).setContentSize(Math.max(width, 64), Math.max(height + 24, 56));
        btnNode.setPosition(x, y, 0);
        btnNode.addComponent(Button);
        this.node.addChild(btnNode);

        this.createSpriteNode(`${name}_Icon`, spritePath, width, height, 0, title ? 6 : 0, btnNode);
        if (title) {
            this.createOutlinedLabel(`${name}_Label`, title, 0, labelOffsetY, fontSize, new Color(255, 248, 225, 255), btnNode);
        }
        return btnNode;
    }

    private createOutlinedLabel(
        name: string,
        text: string,
        x: number,
        y: number,
        fontSize: number,
        color: Color,
        parent: Node,
    ): Node {
        const node = new Node(name);
        node.layer = UI_2D_LAYER;
        node.addComponent(UITransform).setContentSize(360, fontSize + 10);
        node.setPosition(x, y, 0);
        const lb = node.addComponent(Label);
        lb.string = text;
        lb.fontSize = fontSize;
        lb.lineHeight = fontSize + 4;
        lb.color = color;
        const outline = node.addComponent(LabelOutline);
        outline.color = new Color(15, 18, 28, 220);
        outline.width = 2;
        parent.addChild(node);
        return node;
    }

    private refreshHeader(): void {
        const prof = ServerDataManager.Instance.profile;
        if (!prof) return;
        if (this.nicknameLabel) this.nicknameLabel.string = prof.nickname ?? '';
        if (this.coinLabel) this.coinLabel.string = String(prof.coin ?? 0);
        const heroId = prof.selectedHero?.heroId ?? 1;
        const power = prof.selectedHero?.power ?? 0;
        if (this.powerLabel) this.powerLabel.string = `战力 ${power}`;

        const heroCfg = ConfigManager.Instance.isLoaded
            ? ConfigManager.Instance.tables.TbCharacterDefine.get(heroId)
            : undefined;
        if (this.heroNameLabel) {
            this.heroNameLabel.string = heroCfg ? `${heroCfg.name} · 战力 ${power}` : `英雄 #${heroId}`;
        }

        // 加载当前出战英雄头像（左上角 + 中央出战勋章）
        const avatarPath = heroCfg?.avatar ? `UI/Avatars/${heroCfg.avatar}/spriteFrame` : 'UI/Avatars/jianXianHead/spriteFrame';
        if (this.heroPortraitSprite) {
            const targetSp = this.heroPortraitSprite;
            void ResourceLoader.Instance.loadSpriteFrame(avatarPath).then((sf) => {
                if (sf && targetSp.isValid) {
                    targetSp.spriteFrame = sf;
                }
            });
        }
        if (this.avatarSprite) {
            const targetAv = this.avatarSprite;
            void ResourceLoader.Instance.loadSpriteFrame(avatarPath).then((sf) => {
                if (sf && targetAv.isValid) {
                    targetAv.spriteFrame = sf;
                }
            });
        }
    }

    public processEvent(eventType: EventType, _eventData?: IEventData): void {
        if (eventType === EventType.PlayerProfileRefreshed || eventType === EventType.HeroSelectedChanged) {
            this.refreshHeader();
        }
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        switch (msgId) {
            case pb.MsgId.STATUS_NOTIFY_PUSH:
            case pb.MsgId.UPDATE_PROFILE_RESP:
            case pb.MsgId.HERO_SWITCH_RESP:
            case pb.MsgId.HERO_ATTR_PROMOTE_RESP:
                this.refreshHeader();
                break;

            case pb.MsgId.MATCH_SUCCESS_PUSH:
            case pb.MsgId.RECONNECT_BATTLE_RESP: {
                const room = ServerDataManager.Instance.currentRoom;
                if (room) {
                    UIManager.Instance.hideAllWindow();
                    BattleSceneBootstrap.enterBattleScene(room, false);
                }
                break;
            }

            case pb.MsgId.LIVE_ENTER_RESP: {
                const resp = message as simplegoactor.client.LiveEnterResp;
                if (resp.code === pb.ErrorCode.ERROR_CODE_OK && resp.room) {
                    UIManager.Instance.hideAllWindow();
                    BattleSceneBootstrap.enterBattleScene(resp.room, true);
                } else {
                    ToastManager.Instance.show('进入直播观战失败');
                }
                break;
            }

            case pb.MsgId.ROOM_INVITE_PUSH: {
                const push = message as simplegoactor.client.RoomInvitePush;
                ToastManager.Instance.show(`收到 ${push.fromNickname} 的组队邀请（房间 ${push.roomId}）`);
                break;
            }
        }
    }
}
