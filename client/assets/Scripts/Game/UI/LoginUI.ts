import { EditBox, Label, Node, Sprite, UITransform } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { BaseUI } from '../../ClientCore/BaseUI';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ToastManager } from '../../ClientCore/UI/ToastManager';
import { WaitingUIManager } from '../../ClientCore/UI/WaitingUIManager';
import { UIManager } from '../../ClientCore/UIManager';
import { LoginHelper } from '../Helper/LoginHelper';
import { MobaHelper } from '../Helper/MobaHelper';
import { IProcessNet } from '../Network/IProcessNet';
import { NetManager } from '../Network/NetManager';
import { ServerDataManager } from '../Network/ServerDataManager';
import { MainLobbyUI } from './MainLobbyUI';

const pb = simplegoactor.client;
const UI_2D_LAYER = 1 << 25;

/**
 * 账号输入直登界面（1:1 对标 StudyOrleans LoginUI.cs，无微信第三方）
 * 动态挂载在原版 UIInputBox Prefab 上，并叠加原版全屏开屏原画背景（UI/Start/start_back）。
 */
export class LoginUI extends BaseUI implements IProcessNet {
    private accountInput: EditBox | null = null;
    private statusLabel: Label | null = null;

    protected onLoad(): void {
        NetManager.Instance.register(this);

        // 在登录框最底层铺设原版 1377x640 全屏精美开屏原画
        this.attachBackdrop();

        this.accountInput =
            this.findByName('InputField')?.getComponent(EditBox) ??
            this.findByName('AccountInput')?.getComponent(EditBox) ??
            this.node.getComponentInChildren(EditBox);
        this.statusLabel =
            this.findByName('tips')?.getComponent(Label) ??
            this.findByName('StatusLabel')?.getComponent(Label) ??
            null;

        const titleLabel = this.findByName('Title')?.getComponent(Label);
        if (titleLabel) titleLabel.string = 'MOBA 登录';
        const msgLabel = this.findByName('Message')?.getComponent(Label);
        if (msgLabel) msgLabel.string = '请输入账号（首次输入自动创角）';
        if (this.statusLabel) this.statusLabel.string = '';

        // 隐藏已移除的微信第三方登录与取消按钮
        const wxBtn = this.findByName('ButtonWX');
        if (wxBtn) wxBtn.active = false;
        const cancelBtn = this.findByName('ButtonCancel');
        if (cancelBtn) cancelBtn.active = false;

        const saved = LoginHelper.getSavedAccount();
        if (this.accountInput && saved) {
            this.accountInput.string = saved;
        }

        this.bindClickByName('BtnLogin', () => this.onLoginClick());
        this.bindClickByName('ButtonOK', () => this.onLoginClick());
        this.bindClickByName('ButtonOk', () => this.onLoginClick());
    }

    private attachBackdrop(): void {
        const bgNode = new Node('LoginBackdrop');
        bgNode.layer = UI_2D_LAYER;
        bgNode.addComponent(UITransform).setContentSize(1377, 640);
        const sp = bgNode.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        this.node.addChild(bgNode);
        bgNode.setSiblingIndex(0);
        void ResourceLoader.Instance.loadSpriteFrame('UI/Start/start_back/spriteFrame').then((sf) => {
            if (sf && sp.isValid) {
                sp.spriteFrame = sf;
            }
        });
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    public onLoginClick(): void {
        const loginName = (this.accountInput?.string ?? '').trim() || `player_${Math.floor(Math.random() * 9000 + 1000)}`;
        if (loginName.length < 1 || loginName.length > 32) {
            ToastManager.Instance.show('请输入 1~32 位账号名');
            return;
        }
        if (this.statusLabel) this.statusLabel.string = '正在连接 Portal...';
        void LoginHelper.loginByAccount(loginName);
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        if (msgId !== pb.MsgId.PLAYER_LOGIN_RESP) return;
        WaitingUIManager.Instance.hide();

        const resp = message as simplegoactor.client.PlayerLoginResp;
        if (resp.code !== pb.ErrorCode.ERROR_CODE_OK) {
            ToastManager.Instance.show(`登录失败 (code=${resp.code})`);
            return;
        }

        ToastManager.Instance.show(`欢迎回来，${ServerDataManager.Instance.profile?.nickname ?? ''}`);
        UIManager.Instance.hideAllWindow();
        void UIManager.Instance.showWindow(MainLobbyUI);

        if (ServerDataManager.Instance.activeRoomId > 0) {
            MobaHelper.sendReconnectBattle(ServerDataManager.Instance.activeRoomId);
        }
    }
}
