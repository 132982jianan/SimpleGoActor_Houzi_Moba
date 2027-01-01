import { ResourceLoader } from '../ClientCore/ResourceLoader';
import { Singleton } from '../ClientCore/Singleton';
import { Tables } from './Gen/schema';

/**
 * Luban 4.11.0 策划表统一加载器（一次性从 resources/Config/Json 加载全部 11 张 MOBA 表）
 */
export class ConfigManager extends Singleton {
    public static get Instance(): ConfigManager {
        return Singleton.getInstance(ConfigManager);
    }

    private _tables: Tables | null = null;

    public get tables(): Tables {
        if (!this._tables) {
            throw new Error('[ConfigManager] Luban 配置表尚未初始化，请先调用 ConfigManager.Instance.loadAll()');
        }
        return this._tables;
    }

    public get isLoaded(): boolean {
        return this._tables !== null;
    }

    public async loadAll(): Promise<Tables> {
        if (this._tables) {
            return this._tables;
        }
        const jsonMap = await ResourceLoader.Instance.loadJsonDir('Config/Json');
        this._tables = new Tables((fileName: string) => {
            const data = jsonMap.get(fileName);
            if (data === undefined) {
                throw new Error(`[ConfigManager] 缺失 Luban JSON 表: ${fileName}`);
            }
            return data;
        });
        return this._tables;
    }
}
