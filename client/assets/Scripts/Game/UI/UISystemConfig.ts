import { BaseUI } from '../../ClientCore/BaseUI';
import { UIManager } from '../../ClientCore/UIManager';

/** 系统设置弹窗（动态挂载至 UI/Prefabs/UISystemConfig） */
export class UISystemConfig extends BaseUI {
    protected onLoad(): void {
        this.bindCloseButtons(() => UIManager.Instance.hideSelfWindow(this), true);
        this.bindClickByName('ButtonOK', () => UIManager.Instance.hideSelfWindow(this));
    }
}
