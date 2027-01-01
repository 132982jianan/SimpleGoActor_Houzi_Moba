import { Camera, Canvas, Node, UITransform, Widget } from 'cc';
import { BaseUI, UIConstructor } from './BaseUI';
import { ResourceLoader } from './ResourceLoader';
import { Singleton } from './Singleton';

const UI_2D_LAYER = 1 << 25;

/**
 * 全局 UI 管理器（1:1 对标 StudyOrleans UIManager.cs）
 * 严格贯彻：
 * 1. Prefab 不挂业务脚本，由 addWindow 动态 addComponent(uiCtor) 并按 uiOrder 重排 siblingIndex。
 * 2. 异步加载带版本号防竞态（防止 hideWindow / hideAllWindow 后慢加载的 WaitingUI 晚到卡在界面上）。
 * 3. 自动禁用旧 Prefab 中冗余嵌套的 Camera/Canvas，避免在单场景 Main.scene 下黑屏或抢镜头。
 */
export class UIManager extends Singleton {
    public static get Instance(): UIManager {
        return Singleton.getInstance(UIManager);
    }

    private seqIndex = 0;
    private globalVersion = 0;
    private readonly uiPanelDic = new Map<string, BaseUI>();
    private readonly windowVersion = new Map<string, number>();
    private readonly prefabPathOverride = new Map<string, string>();
    private readonly scriptOnlySet = new Set<string>();
    private uiRoot: Node | null = null;

    public init(uiRoot: Node): void {
        this.uiRoot = uiRoot;
    }

    /** 可选：为窗口类注册自定义 Prefab 路径（默认 UI/Prefabs/{ClassName}） */
    public registerPrefabPath<T extends BaseUI>(uiCtor: UIConstructor<T>, prefabPath: string): void {
        this.prefabPathOverride.set(uiCtor.name, prefabPath);
    }

    /** 标记窗口为纯脚本驱动（无需加载 Prefab，直接创建全屏节点） */
    public registerScriptOnly<T extends BaseUI>(uiCtor: UIConstructor<T>): void {
        this.scriptOnlySet.add(uiCtor.name);
    }

    public getWindow<T extends BaseUI>(uiCtor: UIConstructor<T>): T | null {
        const panel = this.uiPanelDic.get(uiCtor.name);
        if (panel && panel.isValid && panel.node.isValid) {
            return panel as T;
        }
        return null;
    }

    /**
     * 异步加载并打开窗口（对标 StudyOrleans ShowWindow<T> / ShowWindowAsync<T>）
     */
    public async showWindow<T extends BaseUI>(
        uiCtor: UIConstructor<T>,
        order: number = -1,
        args?: unknown,
    ): Promise<T | null> {
        const resKey = uiCtor.name;
        const myVersion = ++this.globalVersion;
        this.windowVersion.set(resKey, myVersion);

        const existing = this.uiPanelDic.get(resKey);
        if (existing && existing.isValid && existing.node.isValid) {
            this.applyOrder(existing, order);
            existing.onOpen(args);
            return existing as T;
        }
        if (!this.uiRoot) {
            return null;
        }

        let go: Node | null = null;
        if (!this.scriptOnlySet.has(resKey)) {
            const prefabPath = this.prefabPathOverride.get(resKey) ?? `UI/Prefabs/${resKey}`;
            go = await ResourceLoader.Instance.loadAndInstantiateAsync(prefabPath);
        }

        // 若异步加载期间已调用 hideWindow / hideAllWindow 或发起了更新的 showWindow，立即丢弃过期实例
        if (this.windowVersion.get(resKey) !== myVersion) {
            if (go && go.isValid) {
                go.destroy();
            }
            return null;
        }

        if (!go) {
            go = this.createFullscreenNode(resKey);
        }
        return this.addWindow(this.uiRoot, go, uiCtor, order, args);
    }

    public showWindowAsync<T extends BaseUI>(
        uiCtor: UIConstructor<T>,
        onFinished?: (ui: T | null) => void,
        order: number = -1,
        args?: unknown,
    ): void {
        this.showWindow(uiCtor, order, args).then((ui) => onFinished?.(ui));
    }

    public hideWindow<T extends BaseUI>(uiCtor: UIConstructor<T>): void {
        this.hideWindowByName(uiCtor.name);
    }

    public hideSelfWindow(baseUI: BaseUI): void {
        this.hideWindowByName(baseUI.constructor.name);
    }

    public hideAllWindow(): void {
        const clearVersion = ++this.globalVersion;
        // 使所有加载中的异步窗口失效
        for (const key of Array.from(this.windowVersion.keys())) {
            this.windowVersion.set(key, clearVersion);
        }
        for (const windowName of Array.from(this.uiPanelDic.keys())) {
            this.hideWindowByName(windowName);
        }
    }

    private hideWindowByName(name: string): void {
        // 递增版本，确保任何未完成的异步加载回调不会把已关闭窗口重新挂上
        this.windowVersion.set(name, ++this.globalVersion);

        const scriptObject = this.uiPanelDic.get(name);
        if (!scriptObject) return;
        this.uiPanelDic.delete(name);
        if (scriptObject.isValid && scriptObject.node && scriptObject.node.isValid) {
            scriptObject.node.destroy();
        }
    }

    private createFullscreenNode(name: string): Node {
        const node = new Node(name);
        node.layer = UI_2D_LAYER;
        const tf = node.addComponent(UITransform);
        tf.setContentSize(1377, 640);
        const widget = node.addComponent(Widget);
        widget.isAlignTop = true;
        widget.isAlignBottom = true;
        widget.isAlignLeft = true;
        widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = 0;
        widget.left = 0;
        widget.right = 0;
        return node;
    }

    private sanitizePrefabNode(go: Node): void {
        // 单场景模式：禁用旧 Prefab 内部自带的冗余相机与嵌套 Canvas，统一由 Main.scene Canvas 渲染
        const nestedCams = go.getComponentsInChildren(Camera);
        for (const cam of nestedCams) {
            cam.enabled = false;
            if (cam.node && cam.node !== go) {
                cam.node.active = false;
            }
        }
        const nestedCanvas = go.getComponent(Canvas);
        if (nestedCanvas) {
            nestedCanvas.enabled = false;
        }
        go.setPosition(0, 0, 0);
    }

    private addWindow<T extends BaseUI>(
        uiParent: Node,
        go: Node,
        uiCtor: UIConstructor<T>,
        order: number,
        args?: unknown,
    ): T {
        go.name = uiCtor.name;
        this.sanitizePrefabNode(go);
        go.setParent(uiParent);

        // 动态挂载 UI 业务脚本（Prefab 零脚本挂载）
        const scriptObject = go.addComponent(uiCtor);
        this.uiPanelDic.set(uiCtor.name, scriptObject);

        if (this.uiPanelDic.size === 1) {
            this.seqIndex = 0;
        }
        this.applyOrder(scriptObject, order);
        scriptObject.onOpen(args);
        return scriptObject;
    }

    private applyOrder(ui: BaseUI, order: number): void {
        ui.uiOrder = order > 0 ? order : ++this.seqIndex;
        const sorted = Array.from(this.uiPanelDic.values())
            .filter((p) => p && p.isValid && p.node && p.node.isValid)
            .sort((a, b) => a.uiOrder - b.uiOrder);
        for (let i = 0; i < sorted.length; i++) {
            sorted[i].node.setSiblingIndex(i);
        }
    }
}
