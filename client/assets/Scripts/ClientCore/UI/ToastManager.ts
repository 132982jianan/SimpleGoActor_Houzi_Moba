import { Node } from 'cc';
import { ResourceLoader } from '../ResourceLoader';
import { Singleton } from '../Singleton';
import { ToastUI } from './ToastUI';
import { UIOrderConst } from './UIOrderConst';

/**
 * 全局飘字提示管理器（对标 StudyOrleans ToastManager.cs）
 */
export class ToastManager extends Singleton {
    public static get Instance(): ToastManager {
        return Singleton.getInstance(ToastManager);
    }

    private readonly toastStack = new Map<number, ToastUI>();
    private topOrder: number = UIOrderConst.Toast;
    private uiRoot: Node | null = null;

    public init(uiRoot: Node): void {
        this.uiRoot = uiRoot;
    }

    public show(content: string): void {
        if (!content || !this.uiRoot) return;
        ResourceLoader.Instance.loadAndInstantiateAsync('UI/Prefabs/Common/UITips', (go) => {
            if (!go || !this.uiRoot) return;
            go.setParent(this.uiRoot);
            const order = ++this.topOrder;
            const toastUI = go.addComponent(ToastUI);
            toastUI.uiOrder = order;
            this.toastStack.set(order, toastUI);
            go.setSiblingIndex(this.uiRoot.children.length - 1);
            toastUI.init(content, 1.0, 120, 0.6, (done) => this.destroyToastUI(done));
        });
    }

    public destroyToastUI(toastUI: ToastUI): void {
        for (const [order, item] of this.toastStack.entries()) {
            if (item === toastUI) {
                this.toastStack.delete(order);
                if (toastUI.isValid && toastUI.node.isValid) {
                    toastUI.node.destroy();
                }
                break;
            }
        }
        if (this.toastStack.size === 0) {
            this.topOrder = UIOrderConst.Toast;
        }
    }
}
