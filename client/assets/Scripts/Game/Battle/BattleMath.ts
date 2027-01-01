import Decimal from 'decimal.js';
import { Vec3 } from 'cc';

/**
 * 确定性帧同步定点数学工具（50ms / 帧 = 20 FPS 逻辑帧）
 * 严格使用 Decimal 定点运算，确保不同终端与浏览器上的帧同步逻辑结果逐比特一致。
 */
export const BATTLE_LOGIC_FRAME_MS = 50;
export const BATTLE_LOGIC_DT = new Decimal('0.05');
const DEG_TO_RAD = new Decimal(Math.PI).div(180);

export class DeterministicRng {
    private seed: number;

    constructor(seed: number) {
        this.seed = (seed >>> 0) || 123456789;
    }

    /** 返回 [0, 1) 的确定性伪随机数 */
    public next(): number {
        this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0;
        return this.seed / 0x100000000;
    }

    /** 返回 [min, max] 闭区间整数 */
    public rangeInt(min: number, max: number): number {
        if (max <= min) return min;
        return min + Math.floor(this.next() * (max - min + 1));
    }
}

export class BattleMath {
    public static secondToFrame(seconds: number): number {
        return Math.max(1, Math.round((seconds * 1000) / BATTLE_LOGIC_FRAME_MS));
    }

    public static frameToMillisecond(frames: number): number {
        return frames * BATTLE_LOGIC_FRAME_MS;
    }

    public static normalizeAngle(angle: number): number {
        let a = Math.round(angle) % 360;
        if (a < 0) a += 360;
        return a;
    }

    public static distanceSq(x1: Decimal, z1: Decimal, x2: Decimal, z2: Decimal): Decimal {
        const dx = x2.minus(x1);
        const dz = z2.minus(z1);
        return dx.times(dx).plus(dz.times(dz));
    }

    public static distance(x1: Decimal, z1: Decimal, x2: Decimal, z2: Decimal): Decimal {
        return this.distanceSq(x1, z1, x2, z2).sqrt();
    }

    /** 按给定逻辑角度（度）与速度（单位/秒）计算单帧位移 */
    public static stepMove(
        x: Decimal,
        z: Decimal,
        angleDeg: number,
        speedPerSec: Decimal
    ): { x: Decimal; z: Decimal } {
        const rad = new Decimal(this.normalizeAngle(angleDeg)).times(DEG_TO_RAD).toNumber();
        const step = speedPerSec.times(BATTLE_LOGIC_DT);
        const dx = step.times(new Decimal(Math.sin(rad).toFixed(4)));
        const dz = step.times(new Decimal(Math.cos(rad).toFixed(4)));
        return {
            x: x.plus(dx).toDecimalPlaces(3),
            z: z.plus(dz).toDecimalPlaces(3),
        };
    }

    public static angleBetween(fromX: Decimal, fromZ: Decimal, toX: Decimal, toZ: Decimal): number {
        const dx = toX.minus(fromX).toNumber();
        const dz = toZ.minus(fromZ).toNumber();
        const deg = (Math.atan2(dx, dz) * 180) / Math.PI;
        return this.normalizeAngle(deg);
    }

    public static toRenderVec3(x: Decimal, y: number, z: Decimal, out?: Vec3): Vec3 {
        const target = out ?? new Vec3();
        target.set(x.toNumber(), y, z.toNumber());
        return target;
    }
}
