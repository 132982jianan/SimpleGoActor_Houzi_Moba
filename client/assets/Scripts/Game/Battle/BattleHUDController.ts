import {
    Button,
    Camera,
    Color,
    Component,
    director,
    EventKeyboard,
    EventTouch,
    Graphics,
    Input,
    KeyCode,
    Label,
    LabelOutline,
    Node,
    Sprite,
    UIOpacity,
    UITransform,
    Vec3,
    input,
} from 'cc';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ConfigManager } from '../../Config/ConfigManager';
import { BattleHelper } from '../Helper/BattleHelper';
import { ServerDataManager } from '../Network/ServerDataManager';
import { BattleOptType, CreatureKind, TeamSide } from './BattleModels';
import { BattleSnapshotSummary, CombatDamageEvent, CreatureHudItem } from './BattleWorld';

const UI_2D_LAYER = 1 << 25;

interface HpBarWidget {
    root: Node;
    gfx: Graphics;
    nameLb: Label | null;
    lastRatio: number;
    width: number;
    height: number;
    color: Color;
}

interface FloatingPopup {
    node: Node;
    opacity: UIOpacity;
    elapsed: number;
    duration: number;
    startY: number;
}

/**
 * 战斗内 HUD 与键鼠/触控操作控制器（单场景脚本驱动：动态挂载在 BattleRoot 上，零 Prefab/Scene 预挂载脚本）
 * - 3D 实时投影头顶血条（绿=己方、蓝=友军、红=敌方）+ 阵营名牌 + 飘字伤害/治疗
 * - 左上角：原版 3v3 横版小地图
 * - 顶部居中：蓝红比分、己方血量、当前逻辑帧号 & 「全军出击」播报
 * - 右上角：退出观战 / 结算返回大厅按钮
 * - 左下角：360° 虚拟摇杆 + WASD / 方向键流畅移动
 * - 右下角：当前英雄真实技能图标 + 实时 CD 倒计时遮罩 + 竞技道具（支持点击及 J/K/L/Space/1）
 */
export class BattleHUDController extends Component {
    private readonly pressedKeys = new Set<KeyCode>();
    private pendingSkillIndex = -1;
    private pendingItemTrigger = false;
    private touchMoveAngle: number | null = null;
    private isLiveMode = false;
    private lastInputSendMs = 0;

    private battleRootRef: Node | null = null;
    private dynamicHudRoot: Node | null = null;
    private hpLayerNode: Node | null = null;
    private popupLayerNode: Node | null = null;
    private mapLoadingMask: Node | null = null;
    private joystickThumb: Node | null = null;
    private joystickCenter = new Vec3();
    private readonly joystickRadius = 56;

    private loadInNode: Node | null = null;
    private recoveryNode: Node | null = null;
    private deathGreyOverlay: Node | null = null;
    private dieNode: Node | null = null;
    private dieTimeLabel: Label | null = null;
    private scoreLabel: Label | null = null;
    private bannerLabel: Label | null = null;
    private gameEndNode: Node | null = null;

    private readonly skillCdLabels: Array<Label | null> = [];
    private readonly skillBtnSprites: Array<Sprite | null> = [];
    private readonly skillBtnNodes: Array<Node | null> = [];
    private itemCdLabel: Label | null = null;
    private itemBtnSprite: Sprite | null = null;
    private itemBtnNode: Node | null = null;
    private readonly hpWidgets = new Map<number, HpBarWidget>();
    private readonly floatingPopups: FloatingPopup[] = [];
    private readonly tempWorldPos = new Vec3();
    private readonly tempUiPos = new Vec3();

    public initHUD(sceneRoot: Node, isLiveMode: boolean, onExitBattle?: () => void): void {
        this.battleRootRef = sceneRoot;
        this.isLiveMode = isLiveMode;

        const uiBattle = sceneRoot.getChildByName('UIBattle');
        if (uiBattle) {
            this.loadInNode = uiBattle.getChildByName('GameLoadIn');
            this.recoveryNode = uiBattle.getChildByName('GameProgressRecovery');
            this.dieNode = uiBattle.getChildByName('DieInBattle');
            this.gameEndNode = uiBattle.getChildByName('UIGameEnd');
            this.dieTimeLabel = this.dieNode?.getChildByName('timeLabel')?.getComponent(Label) ?? null;

            if (this.loadInNode) this.loadInNode.active = false;
            if (this.recoveryNode) this.recoveryNode.active = false;
            if (this.dieNode) this.dieNode.active = false;
            if (this.gameEndNode) this.gameEndNode.active = false;

            const topNode = uiBattle.getChildByPath('BattleUI/top');
            this.scoreLabel = topNode?.getComponentInChildren(Label) ?? null;
            return;
        }

        const canvas = director.getScene()?.getChildByName('Canvas');
        if (!canvas) return;
        const hudRoot = new Node('BattleDynamicHUD');
        hudRoot.layer = UI_2D_LAYER;
        hudRoot.addComponent(UITransform).setContentSize(1377, 640);
        canvas.addChild(hudRoot);
        this.dynamicHudRoot = hudRoot;

        // 0. 底层投影容器（头顶血条层 + 飘字伤害层，位于所有按钮之下不遮挡操作）
        const hpLayer = new Node('HpBarLayer');
        hpLayer.layer = UI_2D_LAYER;
        hpLayer.addComponent(UITransform).setContentSize(1377, 640);
        hudRoot.addChild(hpLayer);
        this.hpLayerNode = hpLayer;

        const popupLayer = new Node('DamagePopupLayer');
        popupLayer.layer = UI_2D_LAYER;
        popupLayer.addComponent(UITransform).setContentSize(1377, 640);
        hudRoot.addChild(popupLayer);
        this.popupLayerNode = popupLayer;

        // 1. 左上角原版 3v3 横版小地图（旋转 -90° 与横版战场蓝左红右完全一致）
        const minimapNode = this.createSprite('Minimap', 'Battle/Map01/minimap/spriteFrame', 64, 210, -565, 255, hudRoot);
        minimapNode.setRotationFromEuler(0, 0, -90);
        this.createLabel('MinimapTag', '3v3 峡谷（蓝左 · 红右）', -565, 212, 13, new Color(220, 235, 255, 255), hudRoot);

        // 2. 顶部居中比分板
        const scoreNode = this.createLabel(
            'ScoreLabel',
            isLiveMode ? '[观战] 加载直播中...' : '蓝 0 : 0 红  (战斗加载中...)',
            0,
            286,
            24,
            new Color(255, 241, 118, 255),
            hudRoot,
        );
        this.scoreLabel = scoreNode.getComponent(Label);

        // 3. 右上角退出/结算按钮（加宽并右移文字避开左侧小手柄图标）
        const exitBtn = this.createSprite('BtnExitBattle', 'UI/Home/Main/activevalue/spriteFrame', 164, 40, 588, 282, hudRoot);
        exitBtn.addComponent(Button);
        this.createLabel('ExitLabel', isLiveMode ? '退出观战' : '结算回大厅', 14, 0, 15, new Color(255, 245, 210, 255), exitBtn);
        exitBtn.on(Button.EventType.CLICK, () => onExitBattle?.(), this);

        // 4. 阵亡全屏置灰遮罩（经典 MOBA 阵亡黑白冷灰滤镜效果，位于 HUD 交互层下方/上方提示）
        const greyMask = new Node('DeathGreyOverlay');
        greyMask.layer = UI_2D_LAYER;
        greyMask.addComponent(UITransform).setContentSize(1600, 900);
        const greyGfx = greyMask.addComponent(Graphics);
        greyGfx.fillColor = new Color(34, 38, 44, 150);
        greyGfx.rect(-800, -450, 1600, 900);
        greyGfx.fill();
        // 四周暗角加深阵亡氛围
        greyGfx.strokeColor = new Color(12, 14, 18, 200);
        greyGfx.lineWidth = 60;
        greyGfx.rect(-770, -420, 1540, 840);
        greyGfx.stroke();
        hudRoot.addChild(greyMask);
        greyMask.active = false;
        this.deathGreyOverlay = greyMask;

        // 5. 追帧提示、开局「全军出击」播报与阵亡提示
        this.recoveryNode = this.createLabel('RecoveryTip', '正在高速追帧同步中...', 0, 236, 18, new Color(255, 180, 90, 255), hudRoot);
        this.recoveryNode.active = false;

        const bannerNode = this.createLabel('BattleBanner', '', 0, 165, 34, new Color(255, 220, 95, 255), hudRoot);
        this.bannerLabel = bannerNode.getComponent(Label);
        bannerNode.active = false;

        this.dieNode = new Node('DieTip');
        this.dieNode.layer = UI_2D_LAYER;
        this.dieNode.setPosition(0, 48, 0);
        hudRoot.addChild(this.dieNode);
        this.dieTimeLabel = this.createLabel('DieLabel', '已阵亡 · 复活倒计时...', 0, 0, 32, new Color(235, 235, 240, 255), this.dieNode).getComponent(Label);
        this.createLabel('DieSubLabel', '正在泉水等待复活', 0, -38, 16, new Color(195, 202, 212, 230), this.dieNode);
        this.dieNode.active = false;

        if (!isLiveMode) {
            this.buildControlButtons(hudRoot);
        }

        // 5. 3D 地图资源加载过渡遮罩（防止地形实例化前短暂露出深蓝背景）
        const mask = new Node('MapLoadingMask');
        mask.layer = UI_2D_LAYER;
        mask.addComponent(UITransform).setContentSize(1600, 900);
        const maskGfx = mask.addComponent(Graphics);
        maskGfx.fillColor = new Color(14, 22, 36, 235);
        maskGfx.rect(-800, -450, 1600, 900);
        maskGfx.fill();
        this.createLabel('LoadingMapText', '正在加载 3v3 峡谷战场...', 0, 0, 26, new Color(255, 235, 170, 255), mask);
        hudRoot.addChild(mask);
        this.mapLoadingMask = mask;
    }

    public setMapLoaded(): void {
        if (this.mapLoadingMask && this.mapLoadingMask.isValid) {
            this.mapLoadingMask.active = false;
        }
    }

    private buildControlButtons(hudRoot: Node): void {
        // 左下角 360° 虚拟 MOBA 摇杆（拖拽任意角度顺滑移动，同时保留 WASD/方向键）
        const joyPad = new Node('VirtualJoystick');
        joyPad.layer = UI_2D_LAYER;
        const joyTf = joyPad.addComponent(UITransform);
        joyTf.setContentSize(190, 190);
        joyPad.setPosition(-545, -195, 0);
        hudRoot.addChild(joyPad);

        const ringGfx = joyPad.addComponent(Graphics);
        ringGfx.fillColor = new Color(16, 26, 44, 115);
        ringGfx.strokeColor = new Color(235, 210, 145, 180);
        ringGfx.lineWidth = 2.5;
        ringGfx.circle(0, 0, 68);
        ringGfx.fill();
        ringGfx.stroke();

        const thumb = new Node('JoystickThumb');
        thumb.layer = UI_2D_LAYER;
        thumb.addComponent(UITransform).setContentSize(52, 52);
        const thumbGfx = thumb.addComponent(Graphics);
        thumbGfx.fillColor = new Color(255, 225, 130, 215);
        thumbGfx.strokeColor = new Color(255, 255, 255, 240);
        thumbGfx.lineWidth = 2;
        thumbGfx.circle(0, 0, 24);
        thumbGfx.fill();
        thumbGfx.stroke();
        joyPad.addChild(thumb);
        this.joystickThumb = thumb;

        const updateJoystick = (ev: EventTouch) => {
            const loc = ev.getUILocation();
            const local = joyTf.convertToNodeSpaceAR(new Vec3(loc.x, loc.y, 0));
            const dist = Math.hypot(local.x, local.y);
            const clamped = Math.min(dist, this.joystickRadius);
            const nx = dist > 1 ? (local.x / dist) * clamped : 0;
            const ny = dist > 1 ? (local.y / dist) * clamped : 0;
            thumb.setPosition(nx, ny, 0);
            if (dist > 8) {
                // 映射到横版 MOBA 镜头（euler=(-46,90,0)）：screenX(+右)->-Z, screenY(+上)->-X
                const dx = -ny;
                const dz = -nx;
                let deg = Math.round((Math.atan2(dx, dz) * 180) / Math.PI);
                if (deg < 0) deg += 360;
                this.touchMoveAngle = deg;
            } else {
                this.touchMoveAngle = null;
            }
        };
        const resetJoystick = () => {
            this.touchMoveAngle = null;
            if (this.joystickThumb && this.joystickThumb.isValid) {
                this.joystickThumb.setPosition(this.joystickCenter);
            }
        };
        joyPad.on(Node.EventType.TOUCH_START, updateJoystick, this);
        joyPad.on(Node.EventType.TOUCH_MOVE, updateJoystick, this);
        joyPad.on(Node.EventType.TOUCH_END, resetJoystick, this);
        joyPad.on(Node.EventType.TOUCH_CANCEL, resetJoystick, this);

        this.createLabel('MoveHint', '摇杆 / WASD 移动 · J/K/L/Space 技能 · 1 回血', -520, -296, 13, new Color(210, 230, 255, 220), hudRoot);

        // 右下角当前英雄 3 个真实技能图标 + 普攻 + 冷却倒计时 + 竞技道具按钮
        const heroId = ServerDataManager.Instance.profile?.selectedHero?.heroId ?? 1;
        const skillIcons: string[] = [];
        if (ConfigManager.Instance.isLoaded) {
            const seen = new Set<string>();
            for (const sk of ConfigManager.Instance.tables.TbSkillDefine.getDataList()) {
                if (sk.characterId === heroId && sk.icon && !seen.has(sk.icon)) {
                    seen.add(sk.icon);
                    skillIcons.push(sk.icon);
                    if (skillIcons.length >= 3) break;
                }
            }
        }

        this.skillCdLabels.length = 0;
        this.skillBtnSprites.length = 0;
        this.skillBtnNodes.length = 0;
        const skillSlots: Array<[string, string, number, number, number, string]> = [
            ['SkillBtn0', 'UI/Home/Main/hero/spriteFrame', 590, -242, 0, '普攻(J)'],
            ['SkillBtn1', skillIcons[0] ? `Battle/UI/Skill/${skillIcons[0]}/spriteFrame` : 'UI/Home/Main/icon/spriteFrame', 475, -246, 1, '技能1(K)'],
            ['SkillBtn2', skillIcons[1] ? `Battle/UI/Skill/${skillIcons[1]}/spriteFrame` : 'UI/Home/Main/icon/spriteFrame', 515, -148, 2, '技能2(L)'],
            ['SkillBtn3', skillIcons[2] ? `Battle/UI/Skill/${skillIcons[2]}/spriteFrame` : 'UI/Home/Main/icon/spriteFrame', 608, -124, 3, '大招(Space)'],
        ];
        for (const [name, spPath, x, y, skIdx, caption] of skillSlots) {
            const size = skIdx === 0 ? 84 : 70;
            const btn = this.createSprite(name, spPath, size, size, x, y, hudRoot);
            btn.addComponent(Button);
            this.createLabel(`${name}_Lb`, caption, 0, -size * 0.5 - 12, 13, new Color(255, 245, 210, 255), btn);
            const cdNode = this.createLabel(`${name}_CD`, '', 0, 2, 24, new Color(255, 240, 120, 255), btn);
            cdNode.active = false;
            this.skillCdLabels[skIdx] = cdNode.getComponent(Label);
            this.skillBtnSprites[skIdx] = btn.getComponent(Sprite);
            this.skillBtnNodes[skIdx] = btn;
            btn.on(
                Button.EventType.CLICK,
                () => {
                    this.pendingSkillIndex = skIdx;
                    this.punchButton(btn);
                },
                this,
            );
        }

        const itemBtn = this.createSprite('SportsItemBtn', 'UI/ItemImgs/sports_qiLingXue/spriteFrame', 56, 56, 390, -246, hudRoot);
        itemBtn.addComponent(Button);
        this.createLabel('ItemBtnLb', '回血(1)', 0, -40, 13, new Color(160, 245, 255, 255), itemBtn);
        const itemCdNode = this.createLabel('ItemBtnCD', '', 0, 2, 22, new Color(140, 255, 180, 255), itemBtn);
        itemCdNode.active = false;
        this.itemCdLabel = itemCdNode.getComponent(Label);
        this.itemBtnSprite = itemBtn.getComponent(Sprite);
        this.itemBtnNode = itemBtn;
        itemBtn.on(
            Button.EventType.CLICK,
            () => {
                this.pendingItemTrigger = true;
                this.punchButton(itemBtn);
            },
            this,
        );
    }

    private punchButton(btn: Node | null): void {
        if (!btn || !btn.isValid) return;
        btn.setScale(0.84, 0.84, 1);
        this.scheduleOnce(() => {
            if (btn.isValid) btn.setScale(1, 1, 1);
        }, 0.1);
    }

    private createSprite(name: string, path: string, w: number, h: number, x: number, y: number, parent: Node): Node {
        const node = new Node(name);
        node.layer = UI_2D_LAYER;
        node.addComponent(UITransform).setContentSize(w, h);
        node.setPosition(x, y, 0);
        const sp = node.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        parent.addChild(node);
        void ResourceLoader.Instance.loadSpriteFrame(path).then((sf) => {
            if (sf && sp.isValid) sp.spriteFrame = sf;
        });
        return node;
    }

    private createLabel(name: string, text: string, x: number, y: number, size: number, color: Color, parent: Node): Node {
        const node = new Node(name);
        node.layer = UI_2D_LAYER;
        node.addComponent(UITransform).setContentSize(600, size + 10);
        node.setPosition(x, y, 0);
        const lb = node.addComponent(Label);
        lb.string = text;
        lb.fontSize = size;
        lb.lineHeight = size + 6;
        lb.color = color;
        const outline = node.addComponent(LabelOutline);
        outline.color = new Color(10, 14, 22, 230);
        outline.width = 2;
        parent.addChild(node);
        return node;
    }

    protected onLoad(): void {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    protected onDestroy(): void {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
        this.hpWidgets.clear();
        this.floatingPopups.length = 0;
        if (this.dynamicHudRoot && this.dynamicHudRoot.isValid) {
            this.dynamicHudRoot.destroy();
        }
        this.dynamicHudRoot = null;
    }

    public setRecoveryVisible(visible: boolean): void {
        if (this.recoveryNode && this.recoveryNode.isValid) {
            this.recoveryNode.active = visible;
        }
    }

    public syncView(snapshot: BattleSnapshotSummary): void {
        if (this.scoreLabel && this.scoreLabel.isValid) {
            const modeTag = this.isLiveMode ? '[观战] ' : '';
            this.scoreLabel.string = `${modeTag}蓝 ${snapshot.blueScore} : ${snapshot.redScore} 红  (HP ${snapshot.selfHp}/${snapshot.selfMaxHp} · F${snapshot.logicFrameId})`;
        }
        if (this.bannerLabel && this.bannerLabel.isValid) {
            const f = snapshot.logicFrameId;
            if (f > 0 && f < 60) {
                const sec = Math.max(1, Math.ceil((60 - f) / 20));
                this.bannerLabel.node.active = true;
                this.bannerLabel.string = `敌军还有 ${sec} 秒到达战场，准备出击！`;
            } else if (f >= 60 && f <= 115) {
                this.bannerLabel.node.active = true;
                this.bannerLabel.string = '⚔ 全军出击！ ⚔';
            } else {
                this.bannerLabel.node.active = false;
            }
        }
        const showDead = !this.isLiveMode && snapshot.selfDead;
        if (this.deathGreyOverlay && this.deathGreyOverlay.isValid) {
            this.deathGreyOverlay.active = showDead;
        }
        if (this.dieNode && this.dieNode.isValid) {
            this.dieNode.active = showDead;
        }
        if (this.dieTimeLabel && this.dieTimeLabel.isValid && snapshot.selfDead) {
            this.dieTimeLabel.string = `已阵亡 · 复活倒计时 ${snapshot.selfRespawnSec}s`;
        }
        if (this.gameEndNode && this.gameEndNode.isValid && snapshot.isGameOver) {
            this.gameEndNode.active = true;
        }

        // 同步 4 个技能按钮实时 CD 倒计时与变暗遮罩反馈
        for (let i = 0; i < this.skillCdLabels.length; i++) {
            const cdInfo = snapshot.selfSkillCds[i];
            const cdLb = this.skillCdLabels[i];
            const sp = this.skillBtnSprites[i];
            const remain = cdInfo?.remainSec ?? 0;
            if (cdLb && cdLb.isValid) {
                cdLb.node.active = remain > 0.05;
                if (remain > 0.05) {
                    cdLb.string = remain >= 1 ? `${Math.ceil(remain)}` : remain.toFixed(1);
                }
            }
            if (sp && sp.isValid) {
                sp.color = remain > 0.05 ? new Color(95, 95, 95, 255) : new Color(255, 255, 255, 255);
            }
        }
        // 同步回血道具实时 CD 倒计时
        const itemRemain = snapshot.selfItemCdSec ?? 0;
        if (this.itemCdLabel && this.itemCdLabel.isValid) {
            this.itemCdLabel.node.active = itemRemain > 0.05;
            if (itemRemain > 0.05) {
                this.itemCdLabel.string = itemRemain >= 1 ? `${Math.ceil(itemRemain)}` : itemRemain.toFixed(1);
            }
        }
        if (this.itemBtnSprite && this.itemBtnSprite.isValid) {
            this.itemBtnSprite.color = itemRemain > 0.05 ? new Color(95, 95, 95, 255) : new Color(255, 255, 255, 255);
        }

        // 同步 3D 投影头顶血条与飘字伤害
        this.syncOverheadBars(snapshot.hudCreatures);
        for (const ev of snapshot.damageEvents) {
            this.spawnDamagePopup(ev);
        }
    }

    public updateFloatingPopups(dt: number): void {
        for (let i = this.floatingPopups.length - 1; i >= 0; i--) {
            const p = this.floatingPopups[i];
            p.elapsed += dt;
            if (!p.node.isValid || p.elapsed >= p.duration) {
                if (p.node.isValid) p.node.destroy();
                this.floatingPopups.splice(i, 1);
                continue;
            }
            const t = p.elapsed / p.duration;
            const cur = p.node.position;
            p.node.setPosition(cur.x, p.startY + t * 44, 0);
            p.opacity.opacity = Math.round(255 * (1 - t * t));
        }
    }

    private getMainCamera(): Camera | null {
        return this.battleRootRef?.getChildByName('Main Camera')?.getComponent(Camera) ?? null;
    }

    private syncOverheadBars(items: CreatureHudItem[]): void {
        if (!this.hpLayerNode || !this.hpLayerNode.isValid) return;
        const cam = this.getMainCamera();
        if (!cam) return;

        const aliveIds = new Set<number>();
        for (const item of items) {
            aliveIds.add(item.entityId);
            this.tempWorldPos.set(item.worldX, item.worldY, item.worldZ);
            cam.convertToUINode(this.tempWorldPos, this.hpLayerNode, this.tempUiPos);

            const inScreen =
                Math.abs(this.tempUiPos.x) <= 740 && Math.abs(this.tempUiPos.y) <= 360;

            let widget = this.hpWidgets.get(item.entityId);
            if (!widget) {
                widget = this.createHpWidget(item);
                this.hpWidgets.set(item.entityId, widget);
            }
            widget.root.active = inScreen;
            if (!inScreen) continue;

            widget.root.setPosition(this.tempUiPos.x, this.tempUiPos.y, 0);
            const ratio = Math.max(0, Math.min(1, item.maxHp > 0 ? item.hp / item.maxHp : 0));
            if (Math.abs(ratio - widget.lastRatio) > 0.005) {
                widget.lastRatio = ratio;
                this.redrawHpBar(widget, ratio);
            }
        }

        for (const [id, widget] of this.hpWidgets.entries()) {
            if (!aliveIds.has(id)) {
                if (widget.root.isValid) widget.root.destroy();
                this.hpWidgets.delete(id);
            }
        }
    }

    private createHpWidget(item: CreatureHudItem): HpBarWidget {
        const root = new Node(`HP_${item.entityId}`);
        root.layer = UI_2D_LAYER;
        this.hpLayerNode!.addChild(root);

        const isHero = item.kind === CreatureKind.Hero;
        const isBuilding = item.kind === CreatureKind.Tower || item.kind === CreatureKind.Crystal;
        const width = isBuilding ? 86 : isHero ? 74 : 44;
        const height = isBuilding ? 10 : isHero ? 9 : 6;
        const color = item.isSelf
            ? new Color(66, 235, 115, 255)
            : item.team === TeamSide.Blue
              ? new Color(72, 178, 255, 255)
              : new Color(245, 76, 76, 255);

        const gfx = root.addComponent(Graphics);
        let nameLb: Label | null = null;
        if (isHero || isBuilding) {
            const tagText = item.isSelf ? `★ ${item.nickname}` : item.nickname;
            const tagColor = item.isSelf
                ? new Color(255, 238, 120, 255)
                : item.team === TeamSide.Blue
                  ? new Color(185, 228, 255, 255)
                  : new Color(255, 185, 185, 255);
            nameLb = this.createLabel('Tag', tagText, 0, height + 7, isHero ? 13 : 12, tagColor, root).getComponent(Label);
        }

        const widget: HpBarWidget = { root, gfx, nameLb, lastRatio: -1, width, height, color };
        this.redrawHpBar(widget, 1);
        return widget;
    }

    private redrawHpBar(w: HpBarWidget, ratio: number): void {
        const g = w.gfx;
        g.clear();
        const halfW = w.width * 0.5;
        // 黑底描边
        g.fillColor = new Color(10, 14, 20, 210);
        g.roundRect(-halfW - 1.5, -1.5, w.width + 3, w.height + 3, 2);
        g.fill();
        // 血量填充
        const fillW = Math.max(0, w.width * ratio);
        if (fillW > 0.5) {
            g.fillColor = w.color;
            g.roundRect(-halfW, 0, fillW, w.height, 1.5);
            g.fill();
        }
    }

    private spawnDamagePopup(ev: CombatDamageEvent): void {
        if (!this.popupLayerNode || !this.popupLayerNode.isValid) return;
        if (this.floatingPopups.length >= 24) return;
        const cam = this.getMainCamera();
        if (!cam) return;

        this.tempWorldPos.set(ev.worldX, ev.worldY, ev.worldZ);
        cam.convertToUINode(this.tempWorldPos, this.popupLayerNode, this.tempUiPos);
        if (Math.abs(this.tempUiPos.x) > 720 || Math.abs(this.tempUiPos.y) > 350) return;

        const jitterX = (Math.random() - 0.5) * 28;
        const color = ev.isHeal
            ? new Color(100, 255, 145, 255)
            : ev.isCrit
              ? new Color(255, 225, 80, 255)
              : new Color(255, 110, 95, 255);
        const fontSize = ev.isCrit ? 22 : 17;
        const node = this.createLabel('DmgPopup', ev.text, this.tempUiPos.x + jitterX, this.tempUiPos.y + 12, fontSize, color, this.popupLayerNode);
        const opacity = node.addComponent(UIOpacity);
        opacity.opacity = 255;

        this.floatingPopups.push({
            node,
            opacity,
            elapsed: 0,
            duration: 0.65,
            startY: this.tempUiPos.y + 12,
        });
    }

    /** 每帧采样本地键鼠/触控输入：技能与道具 0 延迟立即发送，移动按 45ms 节拍对齐服务端 50ms 逻辑帧 */
    public sampleAndSendInput(nowMs: number, selfSkillIds: number[]): void {
        if (this.isLiveMode) return;
        const playerId = ServerDataManager.Instance.selfPlayerId;
        if (playerId <= 0) return;

        // 技能与回血道具绕过移动节流，按下当帧立即下发，消除走A/连招释放卡顿
        if (this.pendingSkillIndex >= 0) {
            const skillId = selfSkillIds[this.pendingSkillIndex] ?? selfSkillIds[0] ?? 1;
            this.pendingSkillIndex = -1;
            BattleHelper.sendFrameInput(BattleOptType.Skill, skillId, 0, 0, this.computeMoveAngle() ?? -1);
            return;
        }

        if (this.pendingItemTrigger) {
            this.pendingItemTrigger = false;
            BattleHelper.sendFrameInput(BattleOptType.SportsItem, 1);
            return;
        }

        if (nowMs - this.lastInputSendMs < 45) return;
        const angle = this.computeMoveAngle();
        if (angle !== null) {
            this.lastInputSendMs = nowMs;
            BattleHelper.sendFrameInput(BattleOptType.Rocker, angle);
        }
    }

    private computeMoveAngle(): number | null {
        if (this.touchMoveAngle !== null) {
            return this.touchMoveAngle;
        }
        // 适配横版 MOBA 镜头（euler=(-46,90,0)）：W=上(-X), S=下(+X), A=左(+Z), D=右(-Z)
        let dx = 0;
        let dz = 0;
        if (this.pressedKeys.has(KeyCode.KEY_W) || this.pressedKeys.has(KeyCode.ARROW_UP)) dx -= 1;
        if (this.pressedKeys.has(KeyCode.KEY_S) || this.pressedKeys.has(KeyCode.ARROW_DOWN)) dx += 1;
        if (this.pressedKeys.has(KeyCode.KEY_A) || this.pressedKeys.has(KeyCode.ARROW_LEFT)) dz += 1;
        if (this.pressedKeys.has(KeyCode.KEY_D) || this.pressedKeys.has(KeyCode.ARROW_RIGHT)) dz -= 1;
        if (dx === 0 && dz === 0) return null;
        let deg = Math.round((Math.atan2(dx, dz) * 180) / Math.PI);
        if (deg < 0) deg += 360;
        return deg;
    }

    private onKeyDown(ev: EventKeyboard): void {
        this.pressedKeys.add(ev.keyCode);
        if (ev.keyCode === KeyCode.KEY_J) {
            this.pendingSkillIndex = 0;
            this.punchButton(this.skillBtnNodes[0] ?? null);
        } else if (ev.keyCode === KeyCode.KEY_K) {
            this.pendingSkillIndex = 1;
            this.punchButton(this.skillBtnNodes[1] ?? null);
        } else if (ev.keyCode === KeyCode.KEY_L) {
            this.pendingSkillIndex = 2;
            this.punchButton(this.skillBtnNodes[2] ?? null);
        } else if (ev.keyCode === KeyCode.SPACE) {
            this.pendingSkillIndex = 3;
            this.punchButton(this.skillBtnNodes[3] ?? null);
        } else if (ev.keyCode === KeyCode.DIGIT_1) {
            this.pendingItemTrigger = true;
            this.punchButton(this.itemBtnNode);
        }
    }

    private onKeyUp(ev: EventKeyboard): void {
        this.pressedKeys.delete(ev.keyCode);
    }
}
