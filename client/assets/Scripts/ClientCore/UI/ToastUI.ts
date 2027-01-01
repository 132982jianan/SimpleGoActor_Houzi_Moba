import { Label, Node, UIOpacity, Vec3, tween } from 'cc';
import { BaseUI } from '../BaseUI';

/**
 * 飘字提示组件（动态挂载至 Common/UITips.prefab，对标 StudyOrleans ToastUI.cs）
 */
export class ToastUI extends BaseUI {
    public init(content: string, staySec = 1.2, moveY = 120, fadeSec = 0.5, onDone?: (ui: ToastUI) => void): void {
        const label = this.node.getComponentInChildren(Label);
        if (label) {
            label.string = content;
        }
        const opacity = this.node.getComponent(UIOpacity) ?? this.node.addComponent(UIOpacity);
        opacity.opacity = 255;

        const startPos = this.node.position.clone();
        const endPos = new Vec3(startPos.x, startPos.y + moveY, startPos.z);

        tween(this.node)
            .delay(staySec)
            .to(fadeSec, { position: endPos })
            .call(() => onDone?.(this))
            .start();

        tween(opacity)
            .delay(staySec)
            .to(fadeSec, { opacity: 0 })
            .start();
    }
}

export interface ToastNodeOwner {
    node: Node;
}
