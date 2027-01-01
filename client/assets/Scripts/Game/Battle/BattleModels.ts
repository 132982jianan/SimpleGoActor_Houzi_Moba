import Decimal from 'decimal.js';
import { Node } from 'cc';

export enum BattleMode {
    Battle = 1,
    Live = 2,
}

/** 帧输入操作类型（对应 FrameHandle.opt） */
export enum BattleOptType {
    None = 0,
    Rocker = 1,
    Skill = 2,
    SportsItem = 3,
    ShedBlood = 4,
    ResuRenTou = 5,
    HandGameOver = 6,
}

export enum TeamSide {
    Blue = 1,
    Red = 2,
}

export enum CreatureKind {
    Hero = 1,
    Tower = 2,
    Crystal = 3,
    Soldier = 4,
    Monster = 5,
}

export interface ActiveBuffState {
    buffId: number;
    remainFrames: number;
    intervalFrames: number;
    tickCounter: number;
    attackBonusPct: Decimal;
    speedBonusPct: Decimal;
    stunned: boolean;
    dotDamage: Decimal;
    hotHeal: Decimal;
    casterEntityId: number;
}

export interface BattleCreatureState {
    entityId: number;
    playerId: number;
    nickname: string;
    heroConfigId: number;
    heroLevel: number;
    kind: CreatureKind;
    team: TeamSide;
    isBot: boolean;
    isSelf: boolean;

    // 确定性逻辑变换
    logicX: Decimal;
    logicZ: Decimal;
    renderY: number;
    rotationDeg: number;
    spawnX: Decimal;
    spawnZ: Decimal;
    radius: Decimal;

    // 战斗数值
    maxHp: Decimal;
    hp: Decimal;
    attack: Decimal;
    defense: Decimal;
    moveSpeed: Decimal;
    attackRange: Decimal;

    // 生命周期与技能冷却
    isDead: boolean;
    respawnRemainFrames: number;
    skillCooldowns: Map<number, number>;
    skillIds: number[];
    buffs: ActiveBuffState[];

    // 战绩统计
    kills: number;
    deaths: number;
    assists: number;
    lastDamagerMap: Map<number, number>; // attackerEntityId -> lastHitFrame
    score: number;
    isMvp: boolean;
    usedItemIds: number[];

    // Cocos 3D 表现节点（可为空，纯逻辑模式也能完整运行）
    node: Node | null;
}
