import { simplegoactor } from '../../../Proto/clientProto';

/**
 * 服务端响应观察者接口（1:1 对标 StudyOrleans Game/Network/IProcessNet.cs）
 * 任意 UI 在 onLoad() 中 NetManager.Instance.register(this)，在 onDestroy() 中 unRegister(this)。
 */
export interface IProcessNet {
    processServerResponse(msgId: simplegoactor.client.MsgId, message: unknown): void;
}
