import { simplegoactor } from '../../../Proto/clientProto';
import { Singleton } from '../../ClientCore/Singleton';
import { IProcessNet } from './IProcessNet';

/**
 * 服务端消息 UI 分发中心（1:1 对标 StudyOrleans Game/Network/NetManager.cs）
 */
export class NetManager extends Singleton {
    public static get Instance(): NetManager {
        return Singleton.getInstance(NetManager);
    }

    private readonly set = new Set<IProcessNet>();

    public register(processNet: IProcessNet): void {
        if (this.set.has(processNet)) {
            console.error('[NetManager] Register error: duplicate IProcessNet');
            return;
        }
        this.set.add(processNet);
    }

    public unRegister(processNet: IProcessNet): void {
        if (!this.set.delete(processNet)) {
            console.error('[NetManager] UnRegister error: IProcessNet not found');
        }
    }

    public processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void {
        for (const handler of Array.from(this.set)) {
            handler.processServerResponse(msgId, message);
        }
    }
}
