import { EventType } from './EventType';

/**
 * 强类型本地事件载荷标记接口（对标 StudyOrleans IEventData.cs）
 */
export interface IEventData {}

/**
 * 本地事件监听者接口（对标 StudyOrleans IProcessEvent.cs）
 */
export interface IProcessEvent {
    processEvent(eventType: EventType, eventData?: IEventData): void;
}
