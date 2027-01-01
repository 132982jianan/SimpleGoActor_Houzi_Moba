import { Label } from 'cc';
import { BaseUI } from '../BaseUI';
import { Singleton } from '../Singleton';
import { UIManager } from '../UIManager';
import { UIOrderConst } from './UIOrderConst';

/**
 * 全屏等待转圈遮罩 UI（对标 StudyOrleans WaitingUI / WaitingUIManager）
 */
export class WaitingUI extends BaseUI {
    public onOpen(args?: unknown): void {
        const label = this.node.getComponentInChildren(Label);
        if (label && typeof args === 'string') {
            label.string = args;
        }
    }
}

export class WaitingUIManager extends Singleton {
    public static get Instance(): WaitingUIManager {
        return Singleton.getInstance(WaitingUIManager);
    }

    public show(tip = '请稍候...'): void {
        UIManager.Instance.registerPrefabPath(WaitingUI, 'UI/Prefabs/Common/UINetReconnect');
        UIManager.Instance.showWindowAsync(WaitingUI, undefined, UIOrderConst.Waiting, tip);
    }

    public hide(): void {
        UIManager.Instance.hideWindow(WaitingUI);
    }
}

/**
 * 断线重连确认弹窗 UI（对标 StudyOrleans WaitingBoxUI / WaitingBoxUIManager）
 */
export class WaitingBoxUI extends BaseUI {
    private onRetry: (() => void) | null = null;

    protected onLoad(): void {
        this.bindClick('BtnRetry', () => {
            this.onRetry?.();
            UIManager.Instance.hideSelfWindow(this);
        });
    }

    public onOpen(args?: unknown): void {
        if (typeof args === 'function') {
            this.onRetry = args as () => void;
        }
        const label = this.node.getComponentInChildren(Label);
        if (label) {
            label.string = '网络连接已断开，正在尝试重连...';
        }
    }
}

export class WaitingBoxUIManager extends Singleton {
    public static get Instance(): WaitingBoxUIManager {
        return Singleton.getInstance(WaitingBoxUIManager);
    }

    public show(onRetry?: () => void): void {
        UIManager.Instance.registerPrefabPath(WaitingBoxUI, 'UI/Prefabs/Common/UINetReconnect');
        UIManager.Instance.showWindowAsync(WaitingBoxUI, undefined, UIOrderConst.WaitingBox, onRetry);
    }

    public hide(): void {
        UIManager.Instance.hideWindow(WaitingBoxUI);
    }
}
