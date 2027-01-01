import { simplegoactor } from '../../../Proto/clientProto';
import { Singleton } from '../Singleton';
import { ToastManager } from '../UI/ToastManager';
import { WaitingBoxUIManager, WaitingUIManager } from '../UI/WaitingUIManager';
import { CryptClientCodec } from './CryptClientCodec';

const ClientMsg = simplegoactor.client.ClientMsg;
const MsgId = simplegoactor.client.MsgId;
const HeartReq = simplegoactor.client.HeartReq;

export type InboundMsgDispatcher = (msgId: number, body: Uint8Array) => void;

/**
 * 单一加密 WebSocket 长连接管理器（对标 StudyOrleans WebSocketManager.cs + SimpleGoActor RSA/AES 网关）
 * 全程仅维持 1 条连向 Game 节点的加密长连接，大厅/组队/20fps帧同步/直播观战全部复用此通道。
 */
export class WebSocketManager extends Singleton {
    public static get Instance(): WebSocketManager {
        return Singleton.getInstance(WebSocketManager);
    }

    private ws: WebSocket | null = null;
    private codec = new CryptClientCodec();
    private serverUrl = '';
    private seqCounter = 1;
    private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    private lastReceiveMs = 0;
    private inboundDispatcher: InboundMsgDispatcher | null = null;
    private onReconnectAction: (() => void) | null = null;

    public get isOpen(): boolean {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN && this.codec.isReady();
    }

    public setInboundDispatcher(dispatcher: InboundMsgDispatcher): void {
        this.inboundDispatcher = dispatcher;
    }

    public setReconnectHandler(handler: () => void): void {
        this.onReconnectAction = handler;
    }

    public connect(wsUrl: string, okAction?: () => void, failedAction?: () => void): void {
        this.close(false);
        this.serverUrl = wsUrl;
        this.codec = new CryptClientCodec();
        WaitingUIManager.Instance.show('正在连接游戏服...');

        let settled = false;
        const ws = new WebSocket(wsUrl);
        ws.binaryType = 'arraybuffer';
        this.ws = ws;

        ws.onopen = () => {
            try {
                const handshakeFrame = this.codec.createHandshakeFrame();
                ws.send(handshakeFrame);
            } catch (err) {
                console.error('[WebSocketManager] RSA 握手帧发送失败:', err);
                this.handleDisconnect(true, failedAction);
            }
        };

        ws.onmessage = (event: MessageEvent) => {
            this.lastReceiveMs = Date.now();
            const rawBytes = new Uint8Array(event.data as ArrayBuffer);

            if (!this.codec.isReady()) {
                try {
                    this.codec.completeHandshake(rawBytes);
                    settled = true;
                    WaitingUIManager.Instance.hide();
                    WaitingBoxUIManager.Instance.hide();
                    this.startHeartbeat();
                    okAction?.();
                } catch (err) {
                    console.error('[WebSocketManager] AES 密钥协商失败:', err);
                    this.handleDisconnect(true, failedAction);
                }
                return;
            }

            try {
                const packets = this.codec.decodePackets(rawBytes);
                for (const packet of packets) {
                    const clientMsg = ClientMsg.decode(packet);
                    this.inboundDispatcher?.(clientMsg.msgId, clientMsg.body);
                }
            } catch (err) {
                console.error('[WebSocketManager] 解包失败:', err);
            }
        };

        ws.onerror = () => {
            if (!settled) {
                settled = true;
                this.handleDisconnect(true, failedAction);
            }
        };

        ws.onclose = () => {
            if (this.ws === ws) {
                this.handleDisconnect(true, settled ? undefined : failedAction);
            }
        };
    }

    /**
     * 发送加密 Protobuf 协议消息（对标 StudyOrleans SendBinaryMessage）
     */
    public sendBinaryMessage(msgId: simplegoactor.client.MsgId, bodyBytes: Uint8Array): void {
        if (!this.isOpen || !this.ws) {
            ToastManager.Instance.show('与服务器没有连接');
            return;
        }
        const payload = ClientMsg.encode(
            ClientMsg.create({
                msgId,
                seq: this.seqCounter++,
                body: bodyBytes,
            }),
        ).finish();
        const encryptedFrame = this.codec.encodePacket(payload);
        this.ws.send(encryptedFrame);
    }

    public close(showReconnectBox = false): void {
        this.stopHeartbeat();
        const cur = this.ws;
        this.ws = null;
        if (cur) {
            cur.onopen = null;
            cur.onmessage = null;
            cur.onerror = null;
            cur.onclose = null;
            try {
                cur.close(1000, 'client_close');
            } catch {
                // ignore
            }
        }
        if (showReconnectBox) {
            WaitingBoxUIManager.Instance.show(() => this.onReconnectAction?.());
        }
    }

    private handleDisconnect(showBox: boolean, failedAction?: () => void): void {
        WaitingUIManager.Instance.hide();
        this.close(showBox);
        failedAction?.();
    }

    private startHeartbeat(): void {
        this.stopHeartbeat();
        this.lastReceiveMs = Date.now();
        this.heartbeatTimer = setInterval(() => {
            if (!this.isOpen) return;
            if (Date.now() - this.lastReceiveMs > 20_000) {
                this.handleDisconnect(true);
                return;
            }
            const bytes = HeartReq.encode(HeartReq.create({ clientTimeMs: Date.now() })).finish();
            this.sendBinaryMessage(MsgId.HEART_REQ, bytes);
        }, 5_000);
    }

    private stopHeartbeat(): void {
        if (this.heartbeatTimer !== null) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }

    public getServerUrl(): string {
        return this.serverUrl;
    }
}

