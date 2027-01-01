import { Asset, JsonAsset, Node, Prefab, SpriteFrame, instantiate, resources } from 'cc';
import { Singleton } from './Singleton';

/**
 * 资源加载器（对标 StudyOrleans ResourceLoader.cs，适配 Cocos Creator 3.8.8 resources 异步管线）
 */
export class ResourceLoader extends Singleton {
    public static get Instance(): ResourceLoader {
        return Singleton.getInstance(ResourceLoader);
    }

    private readonly prefabCache = new Map<string, Prefab>();

    public loadAsync<T extends Asset>(resourcePath: string, assetType: new (...args: any[]) => T): Promise<T | null> {
        return new Promise((resolve) => {
            resources.load(resourcePath, assetType, (err, asset) => {
                if (err || !asset) {
                    console.error(`[ResourceLoader] 加载资源失败: ${resourcePath}`, err);
                    resolve(null);
                    return;
                }
                resolve(asset);
            });
        });
    }

    public async loadPrefab(resourcePath: string): Promise<Prefab | null> {
        const cached = this.prefabCache.get(resourcePath);
        if (cached && cached.isValid) {
            return cached;
        }
        const prefab = await this.loadAsync(resourcePath, Prefab);
        if (prefab) {
            this.prefabCache.set(resourcePath, prefab);
        }
        return prefab;
    }

    /**
     * 异步加载并实例化 Prefab（对标 ResourceLoader.LoadAndInstantiateAsync）
     */
    public async loadAndInstantiateAsync(resourcePath: string, onInstantiated?: (node: Node | null) => void): Promise<Node | null> {
        const prefab = await this.loadPrefab(resourcePath);
        if (!prefab) {
            onInstantiated?.(null);
            return null;
        }
        const node = instantiate(prefab);
        node.name = prefab.name;
        onInstantiated?.(node);
        return node;
    }

    public loadJsonDir(dirPath: string): Promise<Map<string, any>> {
        return new Promise((resolve, reject) => {
            resources.loadDir(dirPath, JsonAsset, (err, assets) => {
                if (err) {
                    reject(err);
                    return;
                }
                const map = new Map<string, any>();
                for (const asset of assets) {
                    map.set(asset.name, asset.json);
                }
                resolve(map);
            });
        });
    }

    public loadSpriteFrame(path: string): Promise<SpriteFrame | null> {
        return this.loadAsync(path, SpriteFrame);
    }
}
