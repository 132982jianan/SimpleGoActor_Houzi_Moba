import { simplegoactor } from '../../../Proto/clientProto';
import { Singleton } from '../Singleton';

export type MsgId = simplegoactor.client.MsgId;
export type ProtoHandler = (body: Uint8Array) => unknown;

/**
 * 协议解码注册表（1:1 对标 StudyOrleans ProtoManager.cs）
 */
export class ProtoManager extends Singleton {
    public static get Instance(): ProtoManager {
        return Singleton.getInstance(ProtoManager);
    }

    private readonly msgId2FuncMap = new Map<number, ProtoHandler>();

    public addHandler(msgId: MsgId, handler: ProtoHandler): void {
        if (this.msgId2FuncMap.has(msgId)) {
            console.error(`[ProtoManager] addHandler 失败，重复注册 msgId=${msgId}`);
            return;
        }
        this.msgId2FuncMap.set(msgId, handler);
    }

    public getHandler(msgId: MsgId): ProtoHandler | null {
        const fn = this.msgId2FuncMap.get(msgId);
        if (!fn) {
            console.warn(`[ProtoManager] getHandler 未找到 msgId=${msgId}`);
            return null;
        }
        return fn;
    }
}
