import { Singleton } from '../Singleton';
import { ToastManager } from '../UI/ToastManager';
import { WaitingUIManager } from '../UI/WaitingUIManager';

export interface PortalLoginResult {
    ok: boolean;
    loginType: number;
    loginName: string;
    token: string;
    expireAtMs: number;
    gameNodeId: number;
    wsUrl: string;
    serverTimeMs: number;
    minClientVersion?: string;
    clusterReady?: boolean;
}

export interface BulletinEntry {
    bulletinId: number;
    type: number;
    title: string;
    content: string;
    weight: number;
    beginTime: number;
    endTime: number;
}

/**
 * HTTP 请求管理器（对标 StudyOrleans HttpManager.cs，对接 SimpleGoActor Portal 服务）
 */
export class HttpManager extends Singleton {
    public static get Instance(): HttpManager {
        return Singleton.getInstance(HttpManager);
    }

    public portalBaseUrl = 'http://127.0.0.1:30000';

    /**
     * 账号输入直登 Portal（无微信第三方，输入账号即可签发短期 HMAC Token 并获取低负载 Game WS 地址）
     */
    public async loginByAccount(loginName: string): Promise<PortalLoginResult | null> {
        try {
            const resp = await fetch(`${this.portalBaseUrl}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ loginType: 1, loginName }),
            });
            const text = await resp.text();
            if (!text) {
                ToastManager.Instance.show(`无法连接 Portal 登录服（HTTP ${resp.status}）`);
                return null;
            }
            const json = JSON.parse(text);
            if (!resp.ok || !json.ok || !json.token || !json.wsUrl) {
                ToastManager.Instance.show(json.error || json.message || `登录失败（HTTP ${resp.status}）`);
                return null;
            }
            return json as PortalLoginResult;
        } catch (err) {
            ToastManager.Instance.show(`登录请求超时或连接失败: ${err instanceof Error ? err.message : String(err)}`);
            return null;
        } finally {
            WaitingUIManager.Instance.hide();
        }
    }

    public async fetchBulletins(): Promise<BulletinEntry[]> {
        try {
            const resp = await fetch(`${this.portalBaseUrl}/api/bulletins`);
            if (!resp.ok) return [];
            const json = await resp.json();
            return Array.isArray(json.items) ? json.items : [];
        } catch {
            return [];
        }
    }
}
