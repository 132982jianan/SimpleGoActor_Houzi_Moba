import { Singleton } from '../../ClientCore/Singleton';
import { EventType } from './EventType';
import { IEventData, IProcessEvent } from './IProcessEvent';

/**
 * 客户端本地事件中心（1:1 对标 StudyOrleans EventManager.cs 并补全快照安全 dispatch）
 */
export class EventManager extends Singleton {
    public static get Instance(): EventManager {
        return Singleton.getInstance(EventManager);
    }

    private readonly set = new Set<IProcessEvent>();

    public register(processEvent: IProcessEvent): void {
        if (this.set.has(processEvent)) {
            console.error('[EventManager] Register error: duplicate listener');
            return;
        }
        this.set.add(processEvent);
    }

    public unRegister(processEvent: IProcessEvent): void {
        if (!this.set.delete(processEvent)) {
            console.error('[EventManager] UnRegister error: listener not found');
        }
    }

    public dispatch(eventType: EventType, eventData?: IEventData): void {
        for (const handler of Array.from(this.set)) {
            handler.processEvent(eventType, eventData);
        }
    }
}
