import { simplegoactor } from '../../../Proto/clientProto';
import { HttpManager } from '../../ClientCore/Network/HttpManager';
import { WebSocketManager } from '../../ClientCore/Network/WebSocketManager';
import { WaitingUIManager } from '../../ClientCore/UI/WaitingUIManager';
import { ServerDataManager } from '../Network/ServerDataManager';

const pb = simplegoactor.client;
const LOCAL_ACCOUNT_KEY = 'simplegoactor_moba_login_name';

/**
 * 登录与重连助手（对标 StudyOrleans AccountHelper.cs + LoginHelper.cs）
 * 无微信第三方：账号输入 -> Portal /api/login 拿 Token 与 Game WS 地址 -> RSA/AES 加密 WS 登录 Game。
 */
export class LoginHelper {
    public static getSavedAccount(): string {
        try {
            return localStorage.getItem(LOCAL_ACCOUNT_KEY) ?? '';
        } catch {
            return '';
        }
    }

    public static saveAccount(loginName: string): void {
        try {
            localStorage.setItem(LOCAL_ACCOUNT_KEY, loginName);
        } catch {
            // ignore
        }
    }

    public static async loginByAccount(loginName: string): Promise<void> {
        WaitingUIManager.Instance.show('正在登录...');
        const portalResp = await HttpManager.Instance.loginByAccount(loginName);
        if (!portalResp) return;

        ServerDataManager.Instance.portalSession = portalResp;
        LoginHelper.saveAccount(portalResp.loginName);

        WebSocketManager.Instance.setReconnectHandler(() => {
            LoginHelper.loginByAccount(portalResp.loginName);
        });

        WebSocketManager.Instance.connect(portalResp.wsUrl, () => {
            const bytes = pb.PlayerLoginReq.encode(
                pb.PlayerLoginReq.create({
                    loginType: pb.LoginType.LOGIN_TYPE_ACCOUNT,
                    loginName: portalResp.loginName,
                    token: portalResp.token,
                }),
            ).finish();
            WebSocketManager.Instance.sendBinaryMessage(pb.MsgId.PLAYER_LOGIN_REQ, bytes);
        });
    }
}

