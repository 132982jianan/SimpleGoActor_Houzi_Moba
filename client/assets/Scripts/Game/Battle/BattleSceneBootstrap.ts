import { Camera, Color, Component, DirectionalLight, director, Node } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { UIManager } from '../../ClientCore/UIManager';
import { BattleHelper } from '../Helper/BattleHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { UIGameOver } from '../UI/UIGameOver';
import { MainLobbyUI } from '../UI/MainLobbyUI';
import { BATTLE_LOGIC_FRAME_MS } from './BattleMath';
import { BattleHUDController } from './BattleHUDController';
import { BattleWorld } from './BattleWorld';

const pb = simplegoactor.client;

/**
 * 3v3 帧同步战斗控制器（单场景脚本驱动：在唯一 Main.scene 下动态挂载 BattleRoot，无需额外战斗场景文件）
 * 驱动：
 * 1. 动态加载 3D 地图 Prefab（Battle/Map01/new3v3/3v3）、光源与 3D 相机
 * 2. 加载进度上报 & StartBattleReady 握手
 * 3. 50ms 确定性逻辑帧消费（支持落后自动加速追帧 + 缺帧补帧 RepairFrame）
 * 4. 1 秒批量直播帧回放（观战模式）
 * 5. 战斗 HUD/键鼠采集 & 服务端共识结算回大厅
 */
export class BattleSceneController extends Component implements IProcessNet {
    public isLiveMode = false;
    public logicFrameId = 0;
    public newestServerFrameId = -1;
    public battleStarted = false;

    private readonly world = new BattleWorld();
    private readonly frameBuckets = new Map<number, Record<string, simplegoactor.client.IUserFrameHandle>>();
    private hud: BattleHUDController | null = null;
    private accumMs = 0;
    private lastRepairReqMs = 0;

    protected onLoad(): void {
        NetManager.Instance.register(this);

        const room = ServerDataManager.Instance.currentRoom;
        if (room) {
            this.world.initFromRoom(room);
        }

        this.hud = this.node.addComponent(BattleHUDController);
        this.hud.initHUD(this.node, this.isLiveMode, () => {
            if (this.isLiveMode) {
                BattleHelper.sendLiveLeave();
                BattleSceneBootstrap.exitBattleScene();
                void UIManager.Instance.showWindow(MainLobbyUI);
            } else {
                this.world.triggerGameOver(true);
            }
        });

        const buf = ServerDataManager.Instance.battleFrameBuffer;
        buf.onFrameListener = (framePush) => {
            this.battleStarted = true;
            this.enqueueFrame(framePush.frame ?? 0, framePush.userFrameMap ?? {});
        };
        buf.onRepairListener = (repairPush) => {
            this.battleStarted = true;
            for (const bucket of repairPush.frames ?? []) {
                this.enqueueFrame(bucket.frame ?? 0, bucket.userFrameMap ?? {});
            }
        };
        buf.onLiveListener = (livePush) => {
            this.battleStarted = true;
            for (const bucket of livePush.frames ?? []) {
                this.enqueueFrame(bucket.frame ?? 0, bucket.userFrameMap ?? {});
            }
        };
    }

    protected start(): void {
        BattleHelper.sendLoadPercent(100);
        if (!this.isLiveMode) {
            BattleHelper.sendStartBattleReady();
            const currentServerFrame = ServerDataManager.Instance.currentRoom?.currentFrame ?? 0;
            if (currentServerFrame > 0) {
                this.battleStarted = true;
                this.newestServerFrameId = currentServerFrame;
                BattleHelper.sendRepairFrame(this.logicFrameId, currentServerFrame);
            }
        }
    }

    protected update(dt: number): void {
        const nowMs = Date.now();

        // 1. 采样并发送本地玩家帧操作
        if (this.battleStarted && !this.world.isGameOver) {
            this.hud?.sampleAndSendInput(nowMs, this.world.selfHero?.skillIds ?? [1]);
        }

        // 2. 按 50ms 确定性步长推进逻辑帧；若落后则高速追帧（每渲染帧最多追 40 帧，1 秒内追平）
        this.accumMs = Math.min(this.accumMs + dt * 1000, BATTLE_LOGIC_FRAME_MS * 2.5);
        const gap = this.newestServerFrameId - this.logicFrameId;
        this.hud?.setRecoveryVisible(gap > 40);

        const maxStepsThisTick = gap > 20 ? 40 : gap > 2 ? 8 : 1;
        let stepped = 0;
        while (stepped < maxStepsThisTick && (gap > 2 || this.accumMs >= BATTLE_LOGIC_FRAME_MS)) {
            let bucket = this.frameBuckets.get(this.logicFrameId);
            if (!bucket) {
                // 若第 0 帧本身为空而第 1 帧已到达，跳过空帧 0 避免死等
                if (this.logicFrameId === 0 && this.frameBuckets.has(1)) {
                    this.logicFrameId = 1;
                    bucket = this.frameBuckets.get(1);
                }
            }
            if (!bucket) {
                // 存在后续帧但当前帧缺失，节流 1500ms 发起一次补帧（避免频繁重置服务端补帧游标）
                if (this.newestServerFrameId >= this.logicFrameId && nowMs - this.lastRepairReqMs >= 1500) {
                    this.lastRepairReqMs = nowMs;
                    BattleHelper.sendRepairFrame(this.logicFrameId, this.newestServerFrameId);
                }
                break;
            }

            this.frameBuckets.delete(this.logicFrameId);
            this.world.stepFrame(this.logicFrameId, bucket, gap > 4);
            this.logicFrameId += 1;
            stepped += 1;
            if (this.accumMs >= BATTLE_LOGIC_FRAME_MS) {
                this.accumMs -= BATTLE_LOGIC_FRAME_MS;
            }
        }

        // 3. 3D 表现插值与 HUD 刷新（同步头顶血条、飘字伤害、技能 CD）
        this.world.updateRender(dt);
        this.hud?.syncView(this.world.getSnapshot());
        this.hud?.updateFloatingPopups(dt);
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
        const buf = ServerDataManager.Instance.battleFrameBuffer;
        buf.onFrameListener = null;
        buf.onRepairListener = null;
        buf.onLiveListener = null;
    }

    private enqueueFrame(
        frameId: number,
        userFrameMap: Record<string, simplegoactor.client.IUserFrameHandle>
    ): void {
        if (frameId > this.newestServerFrameId) {
            this.newestServerFrameId = frameId;
        }
        if (frameId < this.logicFrameId) return;
        this.frameBuckets.set(frameId, userFrameMap);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId === pb.MsgId.BATTLE_START_PUSH) {
            this.battleStarted = true;
            ToastManager.Instance.show('全员就绪，战斗开始！');
        } else if (msgId === pb.MsgId.BATTLE_SETTLE_PUSH) {
            const settle = message as simplegoactor.client.BattleSettlePush;
            ToastManager.Instance.show(
                settle.isVictory ? `胜利！金币 +${settle.rewardCoin}` : `战斗结束，金币 +${settle.rewardCoin}`
            );
            BattleSceneBootstrap.exitBattleScene();
            void UIManager.Instance.showWindow(MainLobbyUI);
            void UIManager.Instance.showWindow(UIGameOver, -1, {
                isHistory: false,
                isVictory: Boolean(settle.isVictory),
                rewardCoin: Number(settle.rewardCoin ?? 0),
                rewardExp: Number(settle.rewardExp ?? 0),
                detailData: settle.otherData,
            });
        }
    }
}

export class BattleSceneBootstrap {
    private static battleRoot: Node | null = null;
    private static savedUiCamClearFlags: number | null = null;
    private static savedUiCamPriority: number | null = null;

    /** 单场景脚本驱动进入 3v3 战斗：直接在唯一 Main.scene 下动态构建 3D 战场与战斗 HUD */
    public static enterBattleScene(room: simplegoactor.client.IRoomInfo, isLiveMode: boolean): void {
        BattleSceneBootstrap.exitBattleScene();
        ServerDataManager.Instance.currentRoom = room;
        ServerDataManager.Instance.isWatchingLive = isLiveMode;

        const scene = director.getScene();
        if (!scene) return;

        // 调整 2D UI 相机为 DEPTH_ONLY(4) + priority=1，防止 2D 相机清屏把 3D 战场盖成纯黑
        const uiCam = scene.getChildByPath('Canvas/Camera')?.getComponent(Camera);
        if (uiCam) {
            BattleSceneBootstrap.savedUiCamClearFlags = uiCam.clearFlags;
            BattleSceneBootstrap.savedUiCamPriority = uiCam.priority;
            uiCam.clearFlags = 4; // gfx.ClearFlagBit.DEPTH
            uiCam.priority = 1;
        }

        const root = new Node('Battle');
        scene.addChild(root);
        BattleSceneBootstrap.battleRoot = root;

        // 动态创建 3D 主光与 3D 战斗相机 (priority=0 先渲染全部 3D 图层)
        const lightNode = new Node('Main Light');
        lightNode.setRotationFromEuler(-50, 35, 0);
        const light = lightNode.addComponent(DirectionalLight);
        light.illuminance = 85000;
        root.addChild(lightNode);

        const camNode = new Node('Main Camera');
        // 横版经典 MOBA 视角：蓝方基地在左侧(+Z)、红方基地在右侧(-Z)，沿石桥自左向右进攻
        camNode.setPosition(14.5, 14.5, 44.5);
        camNode.setRotationFromEuler(-46, 90, 0);
        const cam = camNode.addComponent(Camera);
        cam.priority = 0;
        cam.clearFlags = 7; // SOLID_COLOR | DEPTH | STENCIL
        cam.clearColor = new Color(26, 42, 68, 255);
        cam.visibility = ((0xffffffff ^ (1 << 25)) >>> 0); // 无符号 32 位掩码：渲染除 UI_2D 外的全部 3D 图层
        cam.near = 1.0;
        cam.far = 250;
        cam.fov = 45;
        root.addChild(camNode);

        const ctrl = root.addComponent(BattleSceneController);
        ctrl.isLiveMode = isLiveMode;

        // 动态加载 3D 地图 Prefab（保留原版 prefab 自身偏移 (18.5, -2.6, 2.4)，加载完成后淡出战场加载遮罩）
        void ResourceLoader.Instance.loadAndInstantiateAsync('Battle/Map01/new3v3/3v3').then((mapNode) => {
            if (mapNode && root.isValid) {
                mapNode.name = 'Map3v3';
                root.addChild(mapNode);
                const hud = root.getComponent(BattleHUDController);
                hud?.setMapLoaded();
            }
        });
    }

    public static exitBattleScene(): void {
        if (BattleSceneBootstrap.battleRoot && BattleSceneBootstrap.battleRoot.isValid) {
            BattleSceneBootstrap.battleRoot.destroy();
        }
        BattleSceneBootstrap.battleRoot = null;
        ServerDataManager.Instance.isWatchingLive = false;

        // 恢复 2D UI 相机清屏设置
        const uiCam = director.getScene()?.getChildByPath('Canvas/Camera')?.getComponent(Camera);
        if (uiCam && BattleSceneBootstrap.savedUiCamClearFlags !== null) {
            uiCam.clearFlags = BattleSceneBootstrap.savedUiCamClearFlags;
            uiCam.priority = BattleSceneBootstrap.savedUiCamPriority ?? 0;
        }
        BattleSceneBootstrap.savedUiCamClearFlags = null;
        BattleSceneBootstrap.savedUiCamPriority = null;
    }
}
