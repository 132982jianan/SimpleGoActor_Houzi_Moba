/**
 * 客户端本地事件枚举（对标 StudyOrleans Game/Event/EventType.cs）
 * 说明：服务端回包刷新统一走 NetManager(IProcessNet)，此枚举仅用于纯客户端跨 UI / 战斗表现联动。
 */
export enum EventType {
    PlayerProfileRefreshed = 1,
    HeroSelectedChanged = 2,
    BagUpdated = 3,
    RoomStateUpdated = 100,
    MatchStateChanged = 101,
    BattleKillTip = 200,
    BattleScoreChanged = 201,
    BattlePlayerDie = 202,
    BattleShowGameOver = 203,
}
