import { Node, Sprite } from 'cc';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ConfigManager } from '../../Config/ConfigManager';

export function loadSpriteInto(node: Node | null, spritePath: string): void {
    const sp = node?.getComponent(Sprite);
    if (!sp || !spritePath) return;
    void ResourceLoader.Instance.loadSpriteFrame(spritePath).then((sf) => {
        if (sf && sp.isValid) {
            sp.spriteFrame = sf;
        }
    });
}

export function parseRewardSpec(spec: string): { itemId: number; count: number } {
    const parts = (spec ?? '').split(':');
    return {
        itemId: Number(parts[0] ?? 0),
        count: Number(parts[1] ?? 1),
    };
}

export function loadItemIcon(node: Node | null, itemId: number): void {
    if (!ConfigManager.Instance.isLoaded) return;
    const cfg = ConfigManager.Instance.tables.TbItemDefine.get(itemId);
    if (!cfg?.icon) return;
    loadSpriteInto(node, `UI/ItemImgs/${cfg.icon}/spriteFrame`);
}
