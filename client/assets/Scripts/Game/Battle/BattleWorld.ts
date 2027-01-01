import Decimal from 'decimal.js';
import { animation, director, Node, ParticleSystem, Vec3 } from 'cc';
import { simplegoactor } from '../../../Proto/clientProto';
import { ResourceLoader } from '../../ClientCore/ResourceLoader';
import { ConfigManager } from '../../Config/ConfigManager';
import { BattleHelper } from '../Helper/BattleHelper';
import { ServerDataManager } from '../Network/ServerDataManager';
import { BattleMath, DeterministicRng } from './BattleMath';
import { ActiveBuffState, BattleCreatureState, BattleOptType, CreatureKind, TeamSide } from './BattleModels';

export interface SkillCooldownView {
    skillId: number;
    remainSec: number;
    totalSec: number;
}

export interface CombatDamageEvent {
    worldX: number;
    worldY: number;
    worldZ: number;
    text: string;
    isHeal: boolean;
    isCrit: boolean;
}

export interface CreatureHudItem {
    entityId: number;
    nickname: string;
    kind: CreatureKind;
    team: TeamSide;
    isSelf: boolean;
    hp: number;
    maxHp: number;
    worldX: number;
    worldY: number;
    worldZ: number;
}

export interface BattleSnapshotSummary {
    logicFrameId: number;
    blueScore: number;
    redScore: number;
    selfHp: number;
    selfMaxHp: number;
    selfDead: boolean;
    selfRespawnSec: number;
    isGameOver: boolean;
    blueVictory: boolean;
    creaturesCount: number;
    selfSkillCds: SkillCooldownView[];
    selfItemCdSec: number;
    hudCreatures: CreatureHudItem[];
    damageEvents: CombatDamageEvent[];
}

/**
 * 确定性 3v3 MOBA 战斗逻辑世界（零 Prefab/Scene 预挂载脚本，数据完全驱动自 Luban 4.11.0 配置表与帧同步协议）
 */
export class BattleWorld {
    public readonly creatures: BattleCreatureState[] = [];
    public readonly creatureById = new Map<number, BattleCreatureState>();
    public readonly heroByPlayerId = new Map<number, BattleCreatureState>();

    public logicFrameId = 0;
    public blueScore = 0;
    public redScore = 0;
    public isGameOver = false;
    public blueVictory = false;
    public selfHero: BattleCreatureState | null = null;

    private rng = new DeterministicRng(1);
    private nextEntityId = 1;
    private battleRootNode: Node | null = null;
    private cameraNode: Node | null = null;
    private readonly cameraOffset = new Vec3(0, 14, 12);
    private readonly tempPos = new Vec3();
    private reportedGameOver = false;
    private isCatchingUp = false;
    private readonly animStateMap = new Map<number, string>();
    private readonly animLockUntilMs = new Map<number, number>();
    private readonly nodeSpawnTimeMs = new Map<number, number>();
    private readonly deathHideAtMs = new Map<number, number>();
    private readonly comboStepMap = new Map<number, number>();
    private readonly itemCdFramesMap = new Map<number, number>();
    private readonly renderRotMap = new Map<number, number>();
    private readonly movingFramesMap = new Map<number, number>();
    private readonly pendingDamageEvents: CombatDamageEvent[] = [];
    private readonly activeProjectiles: Array<{
        node: Node;
        start: Vec3;
        end: Vec3;
        elapsed: number;
        duration: number;
    }> = [];

    public initFromRoom(room: simplegoactor.client.IRoomInfo): void {
        this.creatures.length = 0;
        this.creatureById.clear();
        this.heroByPlayerId.clear();
        this.animStateMap.clear();
        this.animLockUntilMs.clear();
        this.nodeSpawnTimeMs.clear();
        this.deathHideAtMs.clear();
        this.comboStepMap.clear();
        this.itemCdFramesMap.clear();
        this.renderRotMap.clear();
        this.movingFramesMap.clear();
        this.pendingDamageEvents.length = 0;
        for (const proj of this.activeProjectiles) {
            if (proj.node.isValid) proj.node.destroy();
        }
        this.activeProjectiles.length = 0;
        this.logicFrameId = 0;
        this.blueScore = 0;
        this.redScore = 0;
        this.isGameOver = false;
        this.blueVictory = false;
        this.reportedGameOver = false;
        this.nextEntityId = 1;
        this.rng = new DeterministicRng(Number(room.roomId ?? 1));

        const scene = director.getScene();
        this.battleRootNode = scene?.getChildByName('Battle') ?? null;
        this.cameraNode = this.battleRootNode?.getChildByName('Main Camera') ?? null;
        if (this.cameraNode) {
            this.cameraNode.getPosition(this.cameraOffset);
        }

        const myPlayerId = ServerDataManager.Instance.selfPlayerId;
        const myTeam = room.myTeam ?? [];
        const enemyTeam = room.enemyTeam ?? [];

        // 1. 创建蓝队与红队英雄（严格对齐 3v3 地图真实泉水圆台：蓝方左侧 z≈+46.5，红方右侧 z≈-46.5）
        const blueSpawnAnchors = this.collectSpawnAnchors('Creatures/MyTeam', [
            new Vec3(0, 0, 45.8),
            new Vec3(-2.4, 0, 47.2),
            new Vec3(2.4, 0, 47.2),
        ]);
        const redSpawnAnchors = this.collectSpawnAnchors('Creatures/EnemyTeam', [
            new Vec3(0, 0, -45.8),
            new Vec3(-2.4, 0, -47.2),
            new Vec3(2.4, 0, -47.2),
        ]);

        myTeam.forEach((member, idx) => {
            const anchor = blueSpawnAnchors[idx % blueSpawnAnchors.length];
            const hero = this.createHero(member, TeamSide.Blue, anchor, myPlayerId);
            if (hero.isSelf) this.selfHero = hero;
        });
        enemyTeam.forEach((member, idx) => {
            const anchor = redSpawnAnchors[idx % redSpawnAnchors.length];
            const hero = this.createHero(member, TeamSide.Red, anchor, myPlayerId);
            if (hero.isSelf) this.selfHero = hero;
        });

        // 2. 初始化双方水晶与防御塔（复用 Map01.scene 的 ShuiJins / Fyts 节点坐标）
        this.initObjectives();

        // 3. 预加载己方英雄全部技能特效 Prefab 至内存缓存，确保点击技能 0 延迟瞬间出特效
        if (this.selfHero) {
            const heroKey = this.selfHero.heroConfigId === 2 ? 'NaNa' : this.selfHero.heroConfigId === 3 ? 'LiSha' : 'JianXian';
            const preloadNames =
                heroKey === 'JianXian'
                    ? ['attack1', 'attack2', 'attack3', 'skill1', 'skill2', 'skill4']
                    : heroKey === 'NaNa'
                      ? ['attack_Bullet', 'skill1_range', 'skill2_qiu', 'skill3']
                      : ['attack_Bullet', 'skill1_shifa', 'skill2_Appear', 'skill3_Bullet'];
            for (const fx of preloadNames) {
                void ResourceLoader.Instance.loadAndInstantiateAsync(`Battle/Effects/FX/Prefab/Hero/${heroKey}/${fx}`).then((n) => {
                    if (n && n.isValid) n.destroy();
                });
            }
        }
    }

    /** 推进单个 50ms 确定性逻辑帧 */
    public stepFrame(
        frameId: number,
        userFrameMap: Record<string, simplegoactor.client.IUserFrameHandle>,
        catchingUp = false
    ): void {
        if (this.isGameOver) return;
        this.logicFrameId = frameId;
        this.isCatchingUp = catchingUp;

        // 1. 消费本帧所有玩家的帧输入
        // 注意：protobufjs 对 map<int64, ...> 使用 8 字节 LongBits 哈希作为对象 key，
        // 不能用 userFrameMap[String(playerId)] 查找，必须遍历 Object.values 并按 handle.playerId 精确路由！
        for (const bucket of Object.values(userFrameMap ?? {})) {
            const handles = bucket?.frameHandles ?? [];
            for (const handle of handles) {
                const pid = Number(handle?.playerId ?? 0);
                const hero = this.heroByPlayerId.get(pid);
                if (hero && hero.kind === CreatureKind.Hero) {
                    this.applyFrameHandle(hero, handle);
                }
            }
        }

        // 2. 驱动所有实体冷却、Buff、回血、复活与简单 AI（机器人/防御塔）
        for (const entity of this.creatures) {
            this.tickEntity(entity);
        }

        // 3. 第 60 帧（开局 3 秒「全军出击！」）首发一波 3 人兵线，之后每 300 帧（15 秒）从基地水晶持续出兵
        if (frameId === 60 || (frameId > 60 && (frameId - 60) % 300 === 0)) {
            this.spawnWaveMinions();
        }
    }

    /** 每渲染帧平滑同步 3D 节点位置、骨骼动作、弹道特效与 60FPS 平滑横版镜头跟随 */
    public updateRender(dt: number): void {
        const nowMs = Date.now();
        const clampedDt = Math.min(dt, 0.05);
        const posLerp = Math.min(1, clampedDt * 16);
        const rotLerp = Math.min(1, clampedDt * 18);

        for (const entity of this.creatures) {
            if (!entity.node || !entity.node.isValid) continue;
            if (entity.isDead) {
                const hideAt = this.deathHideAtMs.get(entity.entityId) ?? 0;
                entity.node.active = hideAt > 0 && nowMs < hideAt;
                continue;
            }
            entity.node.active = true;
            const target = BattleMath.toRenderVec3(entity.logicX, entity.renderY, entity.logicZ, this.tempPos);
            const cur = entity.node.position;
            const distToTarget = Math.hypot(target.x - cur.x, target.z - cur.z);
            // 冲锋/位移技能时加快插值速度，使突进干脆利落不拖泥带水
            const activePosLerp = distToTarget > 1.5 ? Math.min(1, clampedDt * 24) : posLerp;
            const nx = cur.x + (target.x - cur.x) * activePosLerp;
            const nz = cur.z + (target.z - cur.z) * activePosLerp;
            entity.node.setPosition(nx, target.y, nz);

            // 最短弧平滑插值朝向，避免来回走动时转身瞬间跳变
            const curRot = this.renderRotMap.get(entity.entityId) ?? entity.rotationDeg;
            const diff = ((entity.rotationDeg - curRot + 540) % 360) - 180;
            const nextRot = curRot + diff * rotLerp;
            this.renderRotMap.set(entity.entityId, nextRot);
            entity.node.setRotationFromEuler(0, nextRot, 0);

            // 驱动英雄与小兵行走/待机骨骼动画（支持走A取消后摇：移动输入到来时 240ms 后可无缝切回 Move）
            if (entity.kind === CreatureKind.Hero || entity.kind === CreatureKind.Soldier) {
                const spawnTime = this.nodeSpawnTimeMs.get(entity.entityId) ?? 0;
                const lockUntil = this.animLockUntilMs.get(entity.entityId) ?? 0;
                const lastMoveFrame = this.movingFramesMap.get(entity.entityId) ?? -99;
                const hasFreshMove = this.logicFrameId - lastMoveFrame <= 2;
                const canCancelMove = hasFreshMove && nowMs >= lockUntil - 140;
                if (nowMs - spawnTime >= 100 && (nowMs >= lockUntil || canCancelMove)) {
                    const isMoving = this.logicFrameId - lastMoveFrame <= 7 || distToTarget > 0.08;
                    const wantState = isMoving ? 'Move' : 'Idle';
                    const prevState = this.animStateMap.get(entity.entityId) ?? 'Idle';
                    if (prevState !== wantState) {
                        this.triggerAnimation(entity, wantState);
                    }
                }
            }
        }

        // 更新飞行弹道特效（到点或超时立即销毁，绝不残留）
        for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
            const p = this.activeProjectiles[i];
            p.elapsed += clampedDt;
            const t = Math.min(1, p.elapsed / p.duration);
            if (!p.node.isValid || t >= 1) {
                if (p.node.isValid) p.node.destroy();
                this.activeProjectiles.splice(i, 1);
                continue;
            }
            p.node.setPosition(
                p.start.x + (p.end.x - p.start.x) * t,
                p.start.y + (p.end.y - p.start.y) * t,
                p.start.z + (p.end.z - p.start.z) * t
            );
        }

        // 横版 MOBA 镜头（euler=(-46, 90, 0) 俯视石桥，蓝方在左、红方在右，60FPS 平滑跟随）
        if (this.cameraNode && this.cameraNode.isValid && this.selfHero) {
            const heroPos = this.selfHero.node && this.selfHero.node.isValid ? this.selfHero.node.position : null;
            const hx = heroPos ? heroPos.x : this.selfHero.logicX.toNumber();
            const hz = heroPos ? heroPos.z : this.selfHero.logicZ.toNumber();
            const targetCamX = hx * 0.35 + 14.5;
            const targetCamZ = Math.max(-46, Math.min(46, hz));
            const camCur = this.cameraNode.position;
            const camLerp = Math.min(1, clampedDt * 9);
            this.cameraNode.setPosition(
                camCur.x + (targetCamX - camCur.x) * camLerp,
                14.5,
                camCur.z + (targetCamZ - camCur.z) * camLerp
            );
        }
    }

    private triggerAnimation(entity: BattleCreatureState, triggerName: string, lockMs = 0): void {
        if (!entity.node || !entity.node.isValid) return;
        const animCtrl =
            entity.node.getComponent(animation.AnimationController) ??
            entity.node.getComponentInChildren(animation.AnimationController);
        if (!animCtrl) return;

        // 关键修复：Marionette 的 Any->Idle 处于 Idle 时不会消费 Idle 触发器，残留的 Idle=true 会在切到 Move 后 1 帧立刻把角色拉回 Idle！
        // 触发任意动作前先显式清除所有互斥触发器，彻底杜绝英雄僵直滑步！
        const clearList =
            entity.kind === CreatureKind.Hero
                ? ['Idle', 'Move', 'Attack', 'Attack2', 'Attack3', 'SkillA', 'SkillB', 'SkillC', 'Death']
                : ['Idle', 'Move', 'Attack', 'Death'];
        for (const t of clearList) {
            if (t === triggerName) continue;
            try {
                animCtrl.setValue(t, false);
            } catch {
                // ignore optional trigger
            }
        }

        // 小兵无 SpeedDivisor / IsDisplacementing 变量，单独 try/catch 避免阻断触发
        if (entity.kind === CreatureKind.Hero) {
            try {
                animCtrl.setValue('SpeedDivisor', triggerName === 'Move' ? 1.15 : 1.0);
            } catch {
                // ignore optional variable
            }
            if (triggerName === 'SkillB') {
                try {
                    animCtrl.setValue('IsDisplacementing', false);
                } catch {
                    // ignore optional variable
                }
            }
        }
        try {
            animCtrl.setValue(triggerName, true);
            this.animStateMap.set(entity.entityId, triggerName);
            if (lockMs > 0) {
                this.animLockUntilMs.set(entity.entityId, Date.now() + lockMs);
            }
        } catch {
            // AnimationController 尚未完成首帧图初始化时静默等待下帧重试
        }
    }

    public getSnapshot(): BattleSnapshotSummary {
        const selfSkillCds: SkillCooldownView[] = [];
        if (this.selfHero) {
            const skillList = ConfigManager.Instance.isLoaded
                ? ConfigManager.Instance.tables.TbSkillDefine.getDataList()
                : [];
            for (const sid of this.selfHero.skillIds) {
                const remainFrames = this.selfHero.skillCooldowns.get(sid) ?? 0;
                const cfg = skillList.find((s) => s.id === sid);
                const totalSec = cfg?.cd && cfg.cd > 0 ? cfg.cd / 1000 : 1;
                selfSkillCds.push({
                    skillId: sid,
                    remainSec: remainFrames > 0 ? remainFrames * 0.05 : 0,
                    totalSec,
                });
            }
        }
        const hudCreatures: CreatureHudItem[] = [];
        for (const c of this.creatures) {
            if (c.isDead) continue;
            const pos = c.node && c.node.isValid ? c.node.position : null;
            const headOffset =
                c.kind === CreatureKind.Crystal
                    ? 3.0
                    : c.kind === CreatureKind.Tower
                      ? 4.2
                      : c.kind === CreatureKind.Hero
                        ? 3.1
                        : 1.9;
            hudCreatures.push({
                entityId: c.entityId,
                nickname: c.nickname,
                kind: c.kind,
                team: c.team,
                isSelf: c.isSelf,
                hp: Math.round(c.hp.toNumber()),
                maxHp: Math.round(c.maxHp.toNumber()),
                worldX: pos ? pos.x : c.logicX.toNumber(),
                worldY: c.renderY + headOffset,
                worldZ: pos ? pos.z : c.logicZ.toNumber(),
            });
        }
        const damageEvents = this.pendingDamageEvents.splice(0, this.pendingDamageEvents.length);
        const selfItemFrames = this.selfHero ? (this.itemCdFramesMap.get(this.selfHero.entityId) ?? 0) : 0;
        return {
            logicFrameId: this.logicFrameId,
            blueScore: this.blueScore,
            redScore: this.redScore,
            selfHp: this.selfHero ? Math.round(this.selfHero.hp.toNumber()) : 0,
            selfMaxHp: this.selfHero ? Math.round(this.selfHero.maxHp.toNumber()) : 100,
            selfDead: this.selfHero?.isDead ?? false,
            selfRespawnSec: this.selfHero ? Math.ceil(this.selfHero.respawnRemainFrames / 20) : 0,
            isGameOver: this.isGameOver,
            blueVictory: this.blueVictory,
            creaturesCount: this.creatures.length,
            selfSkillCds,
            selfItemCdSec: selfItemFrames > 0 ? selfItemFrames * 0.05 : 0,
            hudCreatures,
            damageEvents,
        };
    }

    /** 主动触发结算（用于测试或手动投降/水晶摧毁） */
    public triggerGameOver(blueVictory: boolean): void {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.blueVictory = blueVictory;
        this.submitConsensusSettlement();
    }

    private applyFrameHandle(hero: BattleCreatureState, handle: simplegoactor.client.IFrameHandle): void {
        const opt = handle.opt ?? BattleOptType.None;
        if (opt === BattleOptType.HandGameOver) {
            const winTeam = Number(handle.optValue2 ?? TeamSide.Blue);
            this.triggerGameOver(winTeam === TeamSide.Blue);
            return;
        }
        if (hero.isDead) return;

        if (opt === BattleOptType.Rocker) {
            if (this.isStunned(hero)) return;
            const angle = BattleMath.normalizeAngle(Number(handle.optValue1 ?? 0));
            hero.rotationDeg = angle;
            const speed = this.getEffectiveSpeed(hero);
            const nextPos = BattleMath.stepMove(hero.logicX, hero.logicZ, angle, speed);
            hero.logicX = Decimal.max(-5.2, Decimal.min(5.2, nextPos.x));
            hero.logicZ = Decimal.max(-50, Decimal.min(50, nextPos.z));
            this.movingFramesMap.set(hero.entityId, this.logicFrameId);
        } else if (opt === BattleOptType.Skill) {
            if (this.isStunned(hero)) return;
            const skillId = Number(handle.optValue1 ?? 0) || hero.skillIds[0] || 0;
            const rawAngle = Number(handle.optValue4 ?? -1);
            const angle = rawAngle >= 0 ? rawAngle : hero.rotationDeg;
            this.castSkill(hero, skillId, angle);
        } else if (opt === BattleOptType.SportsItem) {
            const itemId = Number(handle.optValue1 ?? 0);
            const remainItemCd = this.itemCdFramesMap.get(hero.entityId) ?? 0;
            if (itemId > 0 && remainItemCd <= 0) {
                this.itemCdFramesMap.set(hero.entityId, BattleMath.secondToFrame(10));
                hero.usedItemIds.push(itemId);
                // 恢复 25% 血量并飘绿字治疗数值
                const heal = hero.maxHp.times('0.25');
                hero.hp = Decimal.min(hero.maxHp, hero.hp.plus(heal));
                if (!this.isCatchingUp) {
                    this.pendingDamageEvents.push({
                        worldX: hero.logicX.toNumber(),
                        worldY: hero.renderY + 3.2,
                        worldZ: hero.logicZ.toNumber(),
                        text: `+${Math.round(heal.toNumber())}`,
                        isHeal: true,
                        isCrit: false,
                    });
                }
            }
        } else if (opt === BattleOptType.ShedBlood) {
            const targetHp = new Decimal(Math.max(0, Number(handle.optValue1 ?? 0)));
            hero.hp = Decimal.min(hero.maxHp, targetHp);
            if (hero.hp.lte(0)) {
                this.handleDeath(hero, null);
            }
        }
    }

    private castSkill(caster: BattleCreatureState, skillId: number, angleDeg: number): void {
        if (skillId <= 0) return;
        const remainCd = caster.skillCooldowns.get(skillId) ?? 0;
        if (remainCd > 0) return;

        const skillCfg = ConfigManager.Instance.isLoaded
            ? ConfigManager.Instance.tables.TbSkillDefine.getDataList().find((s) => s.id === skillId)
            : undefined;
        const cdSec = skillCfg?.cd && skillCfg.cd > 0 ? skillCfg.cd / 1000 : 0.8;
        caster.skillCooldowns.set(skillId, BattleMath.secondToFrame(cdSec));

        const castRange = new Decimal(Math.max(5.5, skillCfg?.castRange ?? 5.5));
        const target = this.findNearestEnemy(caster, castRange);
        if (target) {
            caster.rotationDeg = BattleMath.angleBetween(caster.logicX, caster.logicZ, target.logicX, target.logicZ);
        } else {
            caster.rotationDeg = BattleMath.normalizeAngle(angleDeg);
        }

        // 播放英雄攻击/技能骨骼动画（普攻支持三段连招 Attack/Attack2/Attack3，技能锁定 620ms 动作完整播放）
        const skIdx = Math.max(0, caster.skillIds.indexOf(skillId));
        let animTrigger = 'Attack';
        if (skIdx === 0) {
            const step = (this.comboStepMap.get(caster.entityId) ?? 0) % 3;
            this.comboStepMap.set(caster.entityId, step + 1);
            animTrigger = step === 0 ? 'Attack' : step === 1 ? 'Attack2' : 'Attack3';
        } else {
            animTrigger = skIdx === 1 ? 'SkillA' : skIdx === 2 ? 'SkillB' : 'SkillC';
        }
        this.triggerAnimation(caster, animTrigger, skIdx === 0 ? 300 : 400);
        this.spawnSkillEffect(caster, skillId, target);

        // 位移类技能（如战士「发起冲锋」103 / 射手「暗影闪现」303）向前突进 4.5 米
        if (skillId === 103 || skillId === 303) {
            const rad = (caster.rotationDeg * Math.PI) / 180;
            caster.logicX = Decimal.max(-5.2, Decimal.min(5.2, caster.logicX.plus((Math.sin(rad) * 4.5).toFixed(3))));
            caster.logicZ = Decimal.max(-50, Decimal.min(50, caster.logicZ.plus((Math.cos(rad) * 4.5).toFixed(3))));
        }

        const ratio = new Decimal(skillCfg?.attFator && skillCfg.attFator > 0 ? skillCfg.attFator : skIdx === 0 ? 1 : skIdx === 3 ? 2.2 : 1.5);
        const rawDamage = this.getEffectiveAttack(caster).times(ratio);

        // 范围技能（技能1 剑刃回旋 / 大招 旋风怒斩）命中范围内所有敌方单位；其余技能命中最近目标
        if (skIdx === 1 || skIdx === 3) {
            const aoeRangeSq = castRange.times(castRange);
            for (const other of this.creatures) {
                if (other.isDead || other.team === caster.team) continue;
                if (BattleMath.distanceSq(caster.logicX, caster.logicZ, other.logicX, other.logicZ).lte(aoeRangeSq)) {
                    this.applyDamage(caster, other, rawDamage);
                    if (skillCfg?.buff && skillCfg.buff.length > 0) {
                        for (const buffId of skillCfg.buff) {
                            this.applyBuff(caster, other, buffId);
                        }
                    }
                }
            }
            return;
        }

        if (!target) return;
        this.applyDamage(caster, target, rawDamage);

        // 附加技能配置中的 Buff
        if (skillCfg?.buff && skillCfg.buff.length > 0) {
            for (const buffId of skillCfg.buff) {
                this.applyBuff(caster, target, buffId);
            }
        }
    }

    private activateSubTree(node: Node): void {
        node.active = true;
        for (const child of node.children) {
            this.activateSubTree(child);
        }
    }

    private spawnSkillEffect(caster: BattleCreatureState, skillId: number, target: BattleCreatureState | null = null): void {
        if (this.isCatchingUp) return;
        const root = this.battleRootNode;
        if (!root || !root.isValid) return;
        const heroKey = caster.heroConfigId === 2 ? 'NaNa' : caster.heroConfigId === 3 ? 'LiSha' : 'JianXian';
        const idx = Math.max(0, caster.skillIds.indexOf(skillId));
        const isProjectile = (heroKey !== 'JianXian' && idx === 0) || (heroKey === 'LiSha' && idx === 3);
        const comboHit = ((this.comboStepMap.get(caster.entityId) ?? 1) - 1) % 3;
        const fxName =
            heroKey === 'JianXian'
                ? idx === 0
                    ? comboHit === 0
                        ? 'attack1'
                        : comboHit === 1
                          ? 'attack2'
                          : 'attack3'
                    : idx === 1
                      ? 'skill1'
                      : idx === 2
                        ? 'skill2'
                        : 'skill4'
                : heroKey === 'NaNa'
                  ? idx === 0
                      ? 'attack_Bullet'
                      : idx === 1
                        ? 'skill1_range'
                        : idx === 2
                          ? 'skill2_qiu'
                          : 'skill3'
                  : idx === 0
                    ? 'attack_Bullet'
                    : idx === 1
                      ? 'skill1_shifa'
                      : idx === 2
                        ? 'skill2_Appear'
                        : 'skill3_Bullet';
        const path = `Battle/Effects/FX/Prefab/Hero/${heroKey}/${fxName}`;
        const startPos = new Vec3(caster.logicX.toNumber(), caster.renderY + 1.1, caster.logicZ.toNumber());
        const endPos = target
            ? new Vec3(target.logicX.toNumber(), target.renderY + 1.1, target.logicZ.toNumber())
            : new Vec3(
                  startPos.x + Math.sin((caster.rotationDeg * Math.PI) / 180) * 6.5,
                  startPos.y,
                  startPos.z + Math.cos((caster.rotationDeg * Math.PI) / 180) * 6.5
              );

        const spawnSingleFx = (fxPath: string, pos: Vec3, rotY: number, scaleVal: number, lifeMs: number) => {
            void ResourceLoader.Instance.loadAndInstantiateAsync(fxPath).then((fx) => {
                if (!fx) return;
                if (!root.isValid) {
                    fx.destroy();
                    return;
                }
                this.activateSubTree(fx);
                fx.setPosition(pos);
                fx.setRotationFromEuler(0, rotY, 0);
                fx.setScale(scaleVal, scaleVal, scaleVal);
                root.addChild(fx);
                for (const ps of fx.getComponentsInChildren(ParticleSystem)) {
                    ps.stop();
                    ps.clear();
                    ps.play();
                }
                if (isProjectile) {
                    this.activeProjectiles.push({
                        node: fx,
                        start: pos,
                        end: endPos,
                        elapsed: 0,
                        duration: 0.38,
                    });
                } else {
                    setTimeout(() => {
                        if (fx.isValid) fx.destroy();
                    }, lifeMs);
                }
            });
        };

        // 战士特殊视觉强化：技能2(发起冲锋)沿冲锋路径连续炸出双段剑气，大招(旋风怒斩)在英雄四周 360° 三连旋风斩+爆焰
        if (heroKey === 'JianXian' && idx === 2) {
            const rad = (caster.rotationDeg * Math.PI) / 180;
            spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/attack2', startPos, caster.rotationDeg, 3.0, 950);
            const dashEnd = new Vec3(
                startPos.x + Math.sin(rad) * 3.8,
                startPos.y,
                startPos.z + Math.cos(rad) * 3.8
            );
            setTimeout(() => {
                if (root.isValid) {
                    spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/skill1', dashEnd, caster.rotationDeg, 3.2, 1000);
                }
            }, 140);
            return;
        }
        if (heroKey === 'JianXian' && idx === 3) {
            const spinPos = () => new Vec3(caster.logicX.toNumber(), caster.renderY + 1.0, caster.logicZ.toNumber());
            spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/skill1', spinPos(), caster.rotationDeg, 3.8, 1200);
            spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/skill4', spinPos(), caster.rotationDeg, 3.2, 1400);
            setTimeout(() => {
                if (root.isValid) {
                    spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/skill1', spinPos(), caster.rotationDeg + 120, 3.8, 1000);
                }
            }, 180);
            setTimeout(() => {
                if (root.isValid) {
                    spawnSingleFx('Battle/Effects/FX/Prefab/Hero/JianXian/skill1', spinPos(), caster.rotationDeg + 240, 3.8, 1000);
                }
            }, 360);
            return;
        }

        spawnSingleFx(path, startPos, caster.rotationDeg, idx === 3 ? 3.2 : 2.6, 1100);
    }

    private applyBuff(caster: BattleCreatureState, target: BattleCreatureState, buffId: number): void {
        if (!ConfigManager.Instance.isLoaded) return;
        const cfg = ConfigManager.Instance.tables.TbBuffDefine.get(buffId);
        if (!cfg) return;
        const durationSec = cfg.duration > 0 ? cfg.duration / 1000 : 2;
        const state: ActiveBuffState = {
            buffId,
            remainFrames: BattleMath.secondToFrame(durationSec),
            intervalFrames: BattleMath.secondToFrame(1),
            tickCounter: 0,
            attackBonusPct: new Decimal(cfg.attRatio || 0),
            speedBonusPct: new Decimal(cfg.speedRatio || 0),
            stunned: cfg.effect === 'Stun' || cfg.effect === 'Yun',
            dotDamage: new Decimal(cfg.attFator > 0 ? caster.attack.times(cfg.attFator) : 0),
            hotHeal: new Decimal(cfg.hpRatio > 0 ? target.maxHp.times(cfg.hpRatio) : 0),
            casterEntityId: caster.entityId,
        };
        target.buffs.push(state);
    }

    private applyDamage(attacker: BattleCreatureState | null, target: BattleCreatureState, rawDamage: Decimal): void {
        if (target.isDead) return;
        // 经典 MOBA 减伤公式：damage * 100 / (100 + def)
        const mitigation = new Decimal(100).div(new Decimal(100).plus(target.defense));
        const finalDamage = Decimal.max(1, rawDamage.times(mitigation).toDecimalPlaces(1));
        target.hp = Decimal.max(0, target.hp.minus(finalDamage));
        if (attacker) {
            target.lastDamagerMap.set(attacker.entityId, this.logicFrameId);
        }
        if (!this.isCatchingUp) {
            const dmgInt = Math.round(finalDamage.toNumber());
            this.pendingDamageEvents.push({
                worldX: target.logicX.toNumber(),
                worldY: target.renderY + (target.kind === CreatureKind.Hero ? 3.2 : 2.2),
                worldZ: target.logicZ.toNumber(),
                text: `-${dmgInt}`,
                isHeal: false,
                isCrit: dmgInt >= 200,
            });
        }
        if (target.hp.lte(0)) {
            this.handleDeath(target, attacker);
        }
    }

    private handleDeath(victim: BattleCreatureState, killer: BattleCreatureState | null): void {
        if (victim.isDead) return;
        victim.isDead = true;
        victim.deaths += 1;
        victim.buffs.length = 0;
        if (!this.isCatchingUp && (victim.kind === CreatureKind.Hero || victim.kind === CreatureKind.Soldier)) {
            this.triggerAnimation(victim, 'Death', 900);
            this.deathHideAtMs.set(victim.entityId, Date.now() + 850);
        } else {
            this.deathHideAtMs.delete(victim.entityId);
        }

        // 严格仅当被击杀者是敌方英雄时才计入击杀者人头（击杀小兵不计英雄人头），确保人头总数与比分完全一致
        if (victim.kind === CreatureKind.Hero) {
            if (killer && killer.kind === CreatureKind.Hero) {
                killer.kills += 1;
            }
            victim.respawnRemainFrames = BattleMath.secondToFrame(5);
            if (victim.team === TeamSide.Blue) {
                this.redScore += 1;
            } else {
                this.blueScore += 1;
            }
            // 最近 10 秒内参与攻击的其他友军计助攻
            for (const [attackerId, hitFrame] of victim.lastDamagerMap.entries()) {
                if (killer && attackerId === killer.entityId) continue;
                if (this.logicFrameId - hitFrame <= 200) {
                    const helper = this.creatureById.get(attackerId);
                    if (helper && helper.kind === CreatureKind.Hero) {
                        helper.assists += 1;
                    }
                }
            }
            victim.lastDamagerMap.clear();
            BattleHelper.sendUploadScore(`${this.blueScore}:${this.redScore}`);
        } else if (victim.kind === CreatureKind.Crystal) {
            this.triggerGameOver(victim.team === TeamSide.Red);
        }
    }

    private tickEntity(entity: BattleCreatureState): void {
        // 技能冷却与竞技道具冷却递减
        for (const [skillId, cd] of entity.skillCooldowns.entries()) {
            if (cd <= 1) entity.skillCooldowns.delete(skillId);
            else entity.skillCooldowns.set(skillId, cd - 1);
        }
        const itemCd = this.itemCdFramesMap.get(entity.entityId) ?? 0;
        if (itemCd > 0) {
            if (itemCd <= 1) this.itemCdFramesMap.delete(entity.entityId);
            else this.itemCdFramesMap.set(entity.entityId, itemCd - 1);
        }

        // 死亡复活倒计时
        if (entity.isDead) {
            if (entity.kind === CreatureKind.Hero && entity.respawnRemainFrames > 0) {
                entity.respawnRemainFrames -= 1;
                if (entity.respawnRemainFrames <= 0) {
                    entity.isDead = false;
                    entity.hp = entity.maxHp;
                    entity.logicX = entity.spawnX;
                    entity.logicZ = entity.spawnZ;
                }
            }
            return;
        }

        // Buff 生命周期与周期效果
        for (let i = entity.buffs.length - 1; i >= 0; i--) {
            const buff = entity.buffs[i];
            buff.remainFrames -= 1;
            buff.tickCounter += 1;
            if (buff.tickCounter >= buff.intervalFrames) {
                buff.tickCounter = 0;
                if (buff.dotDamage.gt(0)) {
                    const caster = this.creatureById.get(buff.casterEntityId) ?? null;
                    this.applyDamage(caster, entity, buff.dotDamage);
                }
                if (buff.hotHeal.gt(0) && !entity.isDead) {
                    const beforeHp = entity.hp;
                    entity.hp = Decimal.min(entity.maxHp, entity.hp.plus(buff.hotHeal));
                    const gained = Math.round(entity.hp.minus(beforeHp).toNumber());
                    if (gained > 0 && !this.isCatchingUp) {
                        this.pendingDamageEvents.push({
                            worldX: entity.logicX.toNumber(),
                            worldY: entity.renderY + 3.2,
                            worldZ: entity.logicZ.toNumber(),
                            text: `+${gained}`,
                            isHeal: true,
                            isCrit: false,
                        });
                    }
                }
            }
            if (buff.remainFrames <= 0) {
                entity.buffs.splice(i, 1);
            }
        }
        if (entity.isDead) return;

        // 泉水回血（覆盖整个老家圆形泉水高台半径 7.5m，每 0.5s 回复 5% 最大血量并飘绿字 +回血数值）
        if (entity.kind === CreatureKind.Hero && this.logicFrameId % 10 === 0) {
            const distToSpawn = BattleMath.distance(entity.logicX, entity.logicZ, entity.spawnX, entity.spawnZ);
            if (distToSpawn.lte(7.5) && entity.hp.lt(entity.maxHp)) {
                const beforeHp = entity.hp;
                entity.hp = Decimal.min(entity.maxHp, entity.hp.plus(entity.maxHp.times('0.05')));
                const gained = Math.round(entity.hp.minus(beforeHp).toNumber());
                if (gained > 0 && !this.isCatchingUp) {
                    this.pendingDamageEvents.push({
                        worldX: entity.logicX.toNumber(),
                        worldY: entity.renderY + 3.2,
                        worldZ: entity.logicZ.toNumber(),
                        text: `+${gained}`,
                        isHeal: true,
                        isCrit: false,
                    });
                }
            }
        }

        // 机器人英雄 / 防御塔 / 小兵确定性 AI（前 3 秒「全军出击」倒计时内机器人列阵待命，之后全军冲锋）
        if (entity.isBot || entity.kind === CreatureKind.Tower || entity.kind === CreatureKind.Soldier) {
            if (entity.kind === CreatureKind.Hero && this.logicFrameId < 60) {
                return;
            }
            this.stepSimpleAI(entity);
        }
    }

    private stepSimpleAI(entity: BattleCreatureState): void {
        const enemy = this.findNearestEnemy(entity, new Decimal(100));
        if (!enemy) return;
        const dist = BattleMath.distance(entity.logicX, entity.logicZ, enemy.logicX, enemy.logicZ);
        const angle = BattleMath.angleBetween(entity.logicX, entity.logicZ, enemy.logicX, enemy.logicZ);
        entity.rotationDeg = angle;

        if (dist.lte(entity.attackRange)) {
            const skillId = entity.skillIds[0] || 1;
            const remainCd = entity.skillCooldowns.get(skillId) ?? 0;
            if (remainCd <= 0) {
                entity.skillCooldowns.set(skillId, 20); // 1秒普攻间隔
                if (entity.kind === CreatureKind.Hero || entity.kind === CreatureKind.Soldier) {
                    this.triggerAnimation(entity, 'Attack', 420);
                }
                if (entity.kind === CreatureKind.Hero) {
                    this.spawnSkillEffect(entity, skillId, enemy);
                } else if (entity.kind === CreatureKind.Tower) {
                    this.spawnTowerProjectile(entity, enemy);
                }
                this.applyDamage(entity, enemy, this.getEffectiveAttack(entity));
            }
        } else if (entity.kind !== CreatureKind.Tower && !this.isStunned(entity)) {
            const nextPos = BattleMath.stepMove(entity.logicX, entity.logicZ, angle, this.getEffectiveSpeed(entity));
            entity.logicX = Decimal.max(-5.2, Decimal.min(5.2, nextPos.x));
            entity.logicZ = Decimal.max(-50, Decimal.min(50, nextPos.z));
            this.movingFramesMap.set(entity.entityId, this.logicFrameId);
        }
    }

    private spawnTowerProjectile(tower: BattleCreatureState, target: BattleCreatureState): void {
        if (this.isCatchingUp) return;
        const root = this.battleRootNode;
        if (!root || !root.isValid) return;
        const path =
            tower.team === TeamSide.Blue
                ? 'Battle/Effects/FX/Prefab/Fyt/Blue/bullet'
                : 'Battle/Effects/FX/Prefab/Fyt/Red/bullet';
        const startPos = new Vec3(tower.logicX.toNumber(), tower.renderY + 4.0, tower.logicZ.toNumber());
        const endPos = new Vec3(target.logicX.toNumber(), target.renderY + 1.2, target.logicZ.toNumber());
        void ResourceLoader.Instance.loadAndInstantiateAsync(path).then((fx) => {
            if (!fx) return;
            if (!root.isValid) {
                fx.destroy();
                return;
            }
            fx.setPosition(startPos);
            fx.setScale(1.4, 1.4, 1.4);
            root.addChild(fx);
            this.activeProjectiles.push({
                node: fx,
                start: startPos,
                end: endPos,
                elapsed: 0,
                duration: 0.35,
            });
        });
    }

    private findNearestEnemy(self: BattleCreatureState, maxRange: Decimal): BattleCreatureState | null {
        const maxRangeSq = maxRange.times(maxRange);
        let best: BattleCreatureState | null = null;
        let bestDistSq: Decimal | null = null;
        for (const other of this.creatures) {
            if (other.isDead || other.team === self.team) continue;
            const dSq = BattleMath.distanceSq(self.logicX, self.logicZ, other.logicX, other.logicZ);
            if (dSq.gt(maxRangeSq)) continue;
            if (bestDistSq === null || dSq.lt(bestDistSq)) {
                best = other;
                bestDistSq = dSq;
            }
        }
        return best;
    }

    private isStunned(entity: BattleCreatureState): boolean {
        return entity.buffs.some((b) => b.stunned);
    }

    private getEffectiveAttack(entity: BattleCreatureState): Decimal {
        let bonus = new Decimal(1);
        for (const b of entity.buffs) {
            bonus = bonus.plus(b.attackBonusPct);
        }
        return entity.attack.times(Decimal.max('0.2', bonus));
    }

    private getEffectiveSpeed(entity: BattleCreatureState): Decimal {
        let bonus = new Decimal(1);
        for (const b of entity.buffs) {
            bonus = bonus.plus(b.speedBonusPct);
        }
        return entity.moveSpeed.times(Decimal.max('0.2', bonus));
    }

    private createHero(
        member: simplegoactor.client.IRoomMember,
        team: TeamSide,
        spawn: Vec3,
        myPlayerId: number
    ): BattleCreatureState {
        const heroCfgId = member.heroId || member.profile?.selectedHero?.heroId || 1;
        const cfg = ConfigManager.Instance.isLoaded
            ? ConfigManager.Instance.tables.TbCharacterDefine.get(heroCfgId)
            : undefined;
        // 按槽位精准构建 [普攻, 技能1, 技能2, 大招]，过滤连招副段（如 111/105），与右下角按钮一一对应
        const allHeroSkills = ConfigManager.Instance.isLoaded
            ? ConfigManager.Instance.tables.TbSkillDefine.getDataList().filter((s) => s.characterId === heroCfgId)
            : [];
        const basicSkill = allHeroSkills.find((s) => !s.icon) ?? allHeroSkills[0];
        const activeSkills = allHeroSkills.filter((s) => Boolean(s.icon)).slice(0, 3);
        const skills: number[] = [];
        if (basicSkill) skills.push(basicSkill.id);
        for (const sk of activeSkills) skills.push(sk.id);

        const heroSnapshot = member.profile?.selectedHero;
        const baseHp = new Decimal(heroSnapshot?.hp || cfg?.hp || 1000);
        const baseAtk = new Decimal(heroSnapshot?.att || cfg?.att || 80);
        const baseDef = new Decimal(heroSnapshot?.def || cfg?.def || 25);
        // Luban CharacterDefine.speed 为 2.0 级基础移速，换算为每秒 6 米的流畅 MOBA 走位速度
        const speed = new Decimal(cfg?.speed && cfg.speed > 0 ? (cfg.speed > 10 ? cfg.speed / 100 : cfg.speed * 3) : 6);
        const playerId = Number(member.playerId ?? 0);

        const state: BattleCreatureState = {
            entityId: this.nextEntityId++,
            playerId,
            nickname: member.nickname || `Player_${playerId}`,
            heroConfigId: heroCfgId,
            heroLevel: heroSnapshot?.level || 1,
            kind: CreatureKind.Hero,
            team,
            isBot: Boolean(member.isRobot),
            isSelf: playerId === myPlayerId && myPlayerId > 0,
            logicX: new Decimal(spawn.x.toFixed(3)),
            logicZ: new Decimal(spawn.z.toFixed(3)),
            renderY: spawn.y,
            rotationDeg: team === TeamSide.Blue ? 180 : 0,
            spawnX: new Decimal(spawn.x.toFixed(3)),
            spawnZ: new Decimal(spawn.z.toFixed(3)),
            radius: new Decimal(cfg?.radius || 0.8),
            maxHp: baseHp,
            hp: baseHp,
            attack: baseAtk,
            defense: baseDef,
            moveSpeed: speed,
            attackRange: new Decimal(5),
            isDead: false,
            respawnRemainFrames: 0,
            skillCooldowns: new Map(),
            skillIds: skills.length > 0 ? skills : [heroCfgId * 10 + 1],
            buffs: [],
            kills: 0,
            deaths: 0,
            assists: 0,
            lastDamagerMap: new Map(),
            score: 0,
            isMvp: false,
            usedItemIds: [],
            node: null,
        };
        this.registerCreature(state);
        this.heroByPlayerId.set(playerId, state);
        return state;
    }

    private initObjectives(): void {
        // 严格对齐 3v3 地图真实坐标：基地广场水晶 z=±37（位于石阶后方宽阔广场中心），外塔 z=±16
        const shuiJinAnchors = this.collectSpawnAnchors('Creatures/ShuiJins', [
            new Vec3(0, 0, 37),
            new Vec3(0, 0, -37),
        ]);
        const towerAnchors = this.collectSpawnAnchors('Creatures/Fyts', [
            new Vec3(0, 0, 16),
            new Vec3(0, 0, -16),
        ]);

        // 蓝红水晶
        this.registerCreature(this.makeStructure(TeamSide.Blue, CreatureKind.Crystal, shuiJinAnchors[0], 3000, 0, 40));
        this.registerCreature(
            this.makeStructure(TeamSide.Red, CreatureKind.Crystal, shuiJinAnchors[1] ?? new Vec3(28, 0, 28), 3000, 0, 40)
        );
        // 蓝红防御塔
        towerAnchors.forEach((pos, idx) => {
            const team = idx % 2 === 0 ? TeamSide.Blue : TeamSide.Red;
            this.registerCreature(this.makeStructure(team, CreatureKind.Tower, pos, 1800, 95, 30));
        });
    }

    private makeStructure(
        team: TeamSide,
        kind: CreatureKind,
        pos: Vec3,
        hp: number,
        atk: number,
        def: number
    ): BattleCreatureState {
        return {
            entityId: this.nextEntityId++,
            playerId: 0,
            nickname: kind === CreatureKind.Crystal ? (team === TeamSide.Blue ? '蓝方水晶' : '红方水晶') : '防御塔',
            heroConfigId: 0,
            heroLevel: 1,
            kind,
            team,
            isBot: false,
            isSelf: false,
            logicX: new Decimal(pos.x.toFixed(3)),
            logicZ: new Decimal(pos.z.toFixed(3)),
            renderY: pos.y,
            rotationDeg: 0,
            spawnX: new Decimal(pos.x.toFixed(3)),
            spawnZ: new Decimal(pos.z.toFixed(3)),
            radius: new Decimal(1.5),
            maxHp: new Decimal(hp),
            hp: new Decimal(hp),
            attack: new Decimal(atk),
            defense: new Decimal(def),
            moveSpeed: new Decimal(0),
            attackRange: new Decimal(8),
            isDead: false,
            respawnRemainFrames: 0,
            skillCooldowns: new Map(),
            skillIds: [1],
            buffs: [],
            kills: 0,
            deaths: 0,
            assists: 0,
            lastDamagerMap: new Map(),
            score: 0,
            isMvp: false,
            usedItemIds: [],
            node: null,
        };
    }

    private spawnWaveMinions(): void {
        if (this.creatures.filter((c) => c.kind === CreatureKind.Soldier && !c.isDead).length >= 18) return;
        // 每波从双方基地水晶前方整齐刷出 3 只小兵（2 近战狼蛛 + 1 远程爆龙），真正实现「全军出击」从基地列队推进
        const formation: Array<[number, number, number]> = [
            [-1.4, 0, 3003],
            [1.4, 0, 3003],
            [0, 1.5, 3004],
        ];
        for (const team of [TeamSide.Blue, TeamSide.Red]) {
            const dir = team === TeamSide.Blue ? 1 : -1;
            for (const [offsetX, backZ, cfgId] of formation) {
                const spawnZ = dir * (33.5 + backZ);
                this.registerCreature({
                    entityId: this.nextEntityId++,
                    playerId: 0,
                    nickname: team === TeamSide.Blue ? '蓝方小兵' : '红方小兵',
                    heroConfigId: cfgId,
                    heroLevel: 1,
                    kind: CreatureKind.Soldier,
                    team,
                    isBot: true,
                    isSelf: false,
                    logicX: new Decimal(offsetX),
                    logicZ: new Decimal(spawnZ),
                    renderY: 0,
                    rotationDeg: team === TeamSide.Blue ? 180 : 0,
                    spawnX: new Decimal(offsetX),
                    spawnZ: new Decimal(spawnZ),
                    radius: new Decimal('0.5'),
                    maxHp: new Decimal(cfgId === 3004 ? 320 : 420),
                    hp: new Decimal(cfgId === 3004 ? 320 : 420),
                    attack: new Decimal(cfgId === 3004 ? 38 : 30),
                    defense: new Decimal(10),
                    moveSpeed: new Decimal(4.2),
                    attackRange: new Decimal(cfgId === 3004 ? 5 : 3),
                    isDead: false,
                    respawnRemainFrames: 0,
                    skillCooldowns: new Map(),
                    skillIds: [1],
                    buffs: [],
                    kills: 0,
                    deaths: 0,
                    assists: 0,
                    lastDamagerMap: new Map(),
                    score: 0,
                    isMvp: false,
                    usedItemIds: [],
                    node: null,
                });
            }
        }
    }

    private registerCreature(c: BattleCreatureState): void {
        this.creatures.push(c);
        this.creatureById.set(c.entityId, c);
        this.spawnCreatureVisual(c);
    }

    /** 为英雄/防御塔/水晶/小兵动态加载原版 3D 模型 Prefab 并绑定到 BattleRoot */
    private spawnCreatureVisual(c: BattleCreatureState): void {
        const root = this.battleRootNode;
        if (!root || !root.isValid) return;

        let prefabPath = '';
        if (c.kind === CreatureKind.Hero) {
            const cfg = ConfigManager.Instance.isLoaded
                ? ConfigManager.Instance.tables.TbCharacterDefine.get(c.heroConfigId)
                : null;
            prefabPath = cfg?.resource || 'Battle/Models/Characters/JianXian/JianXian';
        } else if (c.kind === CreatureKind.Tower) {
            prefabPath = c.team === TeamSide.Blue ? 'Battle/Models/Fyt/Fyt_Blue' : 'Battle/Models/Fyt/Fyt_Red';
        } else if (c.kind === CreatureKind.Crystal) {
            prefabPath = c.team === TeamSide.Blue ? 'Battle/Models/ShuiJin/ShuiJin_Blue' : 'Battle/Models/ShuiJin/ShuiJin_Red';
        } else if (c.kind === CreatureKind.Soldier) {
            if (c.heroConfigId === 3004) {
                prefabPath = c.team === TeamSide.Blue
                    ? 'Battle/Models/Soldier/BoomDragon/boomDragon_Blue'
                    : 'Battle/Models/Soldier/BoomDragon/boomDragon_Red';
            } else {
                prefabPath = c.team === TeamSide.Blue
                    ? 'Battle/Models/Soldier/LangZhu/LangZhu_Blue'
                    : 'Battle/Models/Soldier/LangZhu/LangZhu_Red';
            }
        }
        if (!prefabPath) return;

        void ResourceLoader.Instance.loadAndInstantiateAsync(prefabPath).then((modelNode) => {
            if (!modelNode) return;
            if (!root.isValid || c.isDead) {
                modelNode.destroy();
                return;
            }
            // 关闭 Prefab 内置的常驻 FX 子节点（原版挂有 attack_Bullet/死亡粒子等，不隐藏会导致紫色光球永远残留）
            const builtinFx = modelNode.getChildByName('FX');
            if (builtinFx) {
                builtinFx.active = false;
            }
            modelNode.name = `${c.nickname}_${c.entityId}`;
            modelNode.setPosition(c.logicX.toNumber(), c.renderY, c.logicZ.toNumber());
            modelNode.setRotationFromEuler(0, c.rotationDeg, 0);
            if (c.kind === CreatureKind.Hero) {
                modelNode.setScale(2.8, 2.8, 2.8);
            } else if (c.kind === CreatureKind.Soldier) {
                modelNode.setScale(1.8, 1.8, 1.8);
            }
            root.addChild(modelNode);
            c.node = modelNode;
            this.nodeSpawnTimeMs.set(c.entityId, Date.now());
            // 所有角色动画图默认从 Entry->Idle 进入，初始状态标记为 Idle，避免在 Idle 时重复触发 Idle 导致滞留
            this.animStateMap.set(c.entityId, 'Idle');
            this.renderRotMap.set(c.entityId, c.rotationDeg);
        });
    }

    private collectSpawnAnchors(path: string, fallback: Vec3[]): Vec3[] {
        const node = this.battleRootNode?.getChildByPath(path);
        if (!node || node.children.length === 0) return fallback;
        return node.children.map((ch) => ch.worldPosition.clone());
    }

    private submitConsensusSettlement(): void {
        if (this.reportedGameOver || ServerDataManager.Instance.isWatchingLive) return;
        this.reportedGameOver = true;

        const heroes = this.creatures.filter((c) => c.kind === CreatureKind.Hero);
        let blueMvp: BattleCreatureState | null = null;
        let redMvp: BattleCreatureState | null = null;
        for (const h of heroes) {
            const raw = (h.kills + h.assists) / Math.max(1, h.deaths);
            h.score = Math.round(raw * 10) / 10;
            if (h.team === TeamSide.Blue && (!blueMvp || h.score > blueMvp.score)) blueMvp = h;
            if (h.team === TeamSide.Red && (!redMvp || h.score > redMvp.score)) redMvp = h;
        }
        if (blueMvp) blueMvp.isMvp = true;
        if (redMvp) redMvp.isMvp = true;

        const self = this.selfHero;
        const myVictory = self ? (self.team === TeamSide.Blue ? this.blueVictory : !this.blueVictory) : this.blueVictory;
        const otherData = JSON.stringify({
            blueScore: this.blueScore,
            redScore: this.redScore,
            totalFrame: this.logicFrameId,
            blueVictory: this.blueVictory,
            heroes: heroes.map((h) => ({
                playerId: h.playerId,
                nickname: h.nickname,
                team: h.team,
                heroConfigId: h.heroConfigId,
                heroLevel: h.heroLevel,
                att: Math.round(h.attack.toNumber()),
                def: Math.round(h.defense.toNumber()),
                kills: h.kills,
                deaths: h.deaths,
                assists: h.assists,
                score: h.score,
                isMvp: h.isMvp,
            })),
        });

        const summaryData = JSON.stringify({
            blueScore: this.blueScore,
            redScore: this.redScore,
            totalFrame: this.logicFrameId,
            blueVictory: this.blueVictory,
            myVictory,
            selfStat: self
                ? {
                      playerId: self.playerId,
                      kills: self.kills,
                      deaths: self.deaths,
                      assists: self.assists,
                      score: self.score,
                      isMvp: self.isMvp,
                      isVictory: myVictory,
                      team: self.team,
                      usedItemIds: self.usedItemIds,
                  }
                : null,
        });

        BattleHelper.sendGameOver(summaryData, otherData);
    }
}
