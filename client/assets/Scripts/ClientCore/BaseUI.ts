import { Button, Component, EditBox, Label, Node, Sprite } from 'cc';

export type UIConstructor<T extends BaseUI> = new () => T;

/**
 * UI 窗口基类（对标 StudyOrleans BaseUI.cs）
 * 规范：严禁在 .prefab 上挂载业务脚本，统一由 UIManager.showWindow 动态 addComponent，
 * 子类在 onLoad() 中通过 cover / findNode / findComp / bindClick 按节点路径绑定子控件。
 */
export abstract class BaseUI extends Component {
    private _cover: Node | null = null;
    public uiOrder = 0;

    protected get cover(): Node {
        if (!this._cover || !this._cover.isValid) {
            this._cover = this.node.getChildByName('Cover') ?? this.node;
        }
        return this._cover;
    }

    /** 查找子节点，找不到时立即抛出清晰路径错误以便快速排查 Prefab 结构 */
    protected findNode(path: string, root: Node = this.cover): Node {
        const target = root.getChildByPath(path);
        if (!target) {
            throw new Error(`[${this.constructor.name}] 找不到 UI 节点路径: ${path}`);
        }
        return target;
    }

    /** 宽松查找子节点（不存在返回 null） */
    protected tryFindNode(path: string, root: Node = this.cover): Node | null {
        return root.getChildByPath(path) ?? this.node.getChildByPath(path);
    }

    protected findComp<T extends Component>(path: string, comp: new () => T, root: Node = this.cover): T {
        const node = this.findNode(path, root);
        const c = node.getComponent(comp);
        if (!c) {
            throw new Error(`[${this.constructor.name}] 节点 ${path} 缺少组件 ${comp.name}`);
        }
        return c;
    }

    protected tryFindComp<T extends Component>(path: string, comp: new () => T, root: Node = this.cover): T | null {
        const node = this.tryFindNode(path, root);
        return node ? node.getComponent(comp) : null;
    }

    protected findLabel(path: string, root: Node = this.cover): Label | null {
        return this.tryFindComp(path, Label, root);
    }

    protected findEditBox(path: string, root: Node = this.cover): EditBox | null {
        return this.tryFindComp(path, EditBox, root);
    }

    protected findSprite(path: string, root: Node = this.cover): Sprite | null {
        return this.tryFindComp(path, Sprite, root);
    }

    protected bindClick(path: string, handler: () => void, root: Node = this.cover): Button | null {
        const node = this.tryFindNode(path, root);
        if (!node) {
            console.warn(`[${this.constructor.name}] 绑定按钮失败，节点不存在: ${path}`);
            return null;
        }
        const btn = node.getComponent(Button) ?? node.addComponent(Button);
        node.on(Button.EventType.CLICK, handler, this);
        return btn;
    }

    /** 递归按节点名查找（用于层级较深的已剥离脚本 Prefab 控件绑定） */
    protected findByName(name: string, root: Node = this.node): Node | null {
        if (root.name === name) return root;
        for (const child of root.children) {
            const hit = this.findByName(name, child);
            if (hit) return hit;
        }
        return null;
    }

    protected bindClickByName(name: string, handler: () => void): Button | null {
        const node = this.findByName(name);
        if (!node) return null;
        const btn = node.getComponent(Button) ?? node.addComponent(Button);
        node.on(Button.EventType.CLICK, handler, this);
        return btn;
    }

    /** 统一绑定原版 Prefab 常见关闭/返回按钮（ui_return / ui_close / returnButton / backHall） */
    protected bindCloseButtons(onClose: () => void, includeBg = false): void {
        const names = ['ui_return', 'ui_close', 'returnButton', 'backHall'];
        if (includeBg) {
            names.push('bg');
        }
        for (const name of names) {
            this.bindClickByName(name, onClose);
        }
    }

    /** 窗口打开或重复打开时的传参刷新钩子 */
    public onOpen(_args?: unknown): void {}
}
