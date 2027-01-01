import { _decorator, Component, Director, director, Node } from 'cc';
import { ToastManager } from './ClientCore/UI/ToastManager';
import { UIManager } from './ClientCore/UIManager';
import { ConfigManager } from './Config/ConfigManager';
import { ResponseManager } from './Game/Network/ResponseManager';
import { LoginUI } from './Game/UI/LoginUI';
import { MainLobbyUI } from './Game/UI/MainLobbyUI';

const { ccclass } = _decorator;

/**
 * 全局唯一客户端入口（1:1 对标 StudyOrleans Main.cs）
 * 单场景架构：全工程仅保留 1 个极简 Main.scene，其余所有登录/大厅/弹窗/3D 战斗场景与 UI 均由脚本动态驱动。
 * 场景启动后由 Director.EVENT_AFTER_SCENE_LAUNCH 自动向 Canvas 根节点动态 addComponent(Main)。
 */
@ccclass('Main')
export class Main extends Component {
    private static _bootstrapped = false;

    public static ensureBootstrapped(): void {
        if (Main._bootstrapped) return;
        const scene = director.getScene();
        if (!scene) return;
        const root: Node = scene.getChildByName('Canvas') ?? scene;
        if (!root.getComponent(Main)) {
            root.addComponent(Main);
        }
    }

    protected onLoad(): void {
        if (Main._bootstrapped) {
            this.destroy();
            return;
        }
        Main._bootstrapped = true;
        director.addPersistRootNode(this.node);

        // 1. 初始化全局协议解码与网络分发中心
        ResponseManager.Instance.init();

        // 2. 初始化 UI 与 Toast 管理器根节点
        UIManager.Instance.init(this.node);
        ToastManager.Instance.init(this.node);
    }

    protected async start(): Promise<void> {
        try {
            // 3. 加载全部 11 张 Luban 4.11.0 策划数值表
            await ConfigManager.Instance.loadAll();
        } catch (err) {
            console.error('[Main] 加载 Luban 配置表失败:', err);
        }

        // 4. 注册纯脚本驱动窗口与登录窗口并打开登录界面（动态 addComponent 挂载 LoginUI）
        UIManager.Instance.registerScriptOnly(MainLobbyUI);
        UIManager.Instance.registerPrefabPath(LoginUI, 'UI/Prefabs/Common/UIInputBox');
        await UIManager.Instance.showWindow(LoginUI);
    }
}

// 场景加载后自动引导，确保唯一 Main.scene 零预挂载脚本也能直接启动
director.on(Director.EVENT_AFTER_SCENE_LAUNCH, () => {
    Main.ensureBootstrapped();
});
