/**
 * 通用懒加载单例基类（对标 StudyOrleans Singleton<T>）
 */
export class Singleton {
    private static _instances = new Map<Function, unknown>();

    protected static getInstance<T>(ctor: new () => T): T {
        let inst = Singleton._instances.get(ctor) as T | undefined;
        if (!inst) {
            inst = new ctor();
            Singleton._instances.set(ctor, inst);
        }
        return inst;
    }
}
