# 02 服务端 Go Actor 领域模型、协议与 MongoDB 存储设计

> **文档定位**：本文档详细定义 MOBA 全部 9 大业务模块在 `SimpleGoActor`（Go 1.27.5 无锁 MPSC 组合式 Actor + gRPC + etcd + 二层分库 MongoDB 零 Redis）中的服务端节点分层、Actor 职责与邮箱消息、50ms 帧同步与直播推流机制、全量 Protobuf 客户端/内部 RPC 协议映射，以及 MongoDB 集合设计。

---

## 1. 五类节点模块划分与 Actor 全景图

坚持 `SimpleGoActor` 工程铁律：**零 `init()`、全量 `common/di` 声明式注册、单 Goroutine Actor 无锁串行写状态（业务层零 `sync.Mutex`）、零 Redis**。

```mermaid
flowchart TB
    subgraph Portal["portal 节点 (HTTP :30000)"]
        P_Auth["AuthController / AuthManager<br/>POST /api/login (账号输入即登录)"]
        P_Bul["BulletinController / BulletinManager<br/>GET /api/bulletins"]
        P_Health["HealthController / HealthManager<br/>GET /health"]
    end

    subgraph Game["game1..N 节点 (加密 WS :30100+ / gRPC :31200+)"]
        G_Session["SessionActor (1连接=1Actor)<br/>RSA/AES 加密编解码 / 心跳 / 推包"]
        G_Account["AccountActor (按 loginName 分片)<br/>Token 校验 / 自动建档 / 跨 Game 顶号"]
        G_Player["PlayerActor (1在线玩家=1Actor)<br/>单写者: 金币/英雄/强化/背包/商城/<br/>签到/抽奖/任务/关注/历史战绩代理"]
        G_Proxy["RoomProxy & CenterProxy<br/>路由转发至 RoomActor / Center 各 Actor"]
    end

    subgraph Center["center 节点 (纯内网 gRPC :31300)"]
        C_Online["OnlineRouteActor<br/>全服在线位置 / 顶号仲裁 / 状态广播 / 粉丝在线查询"]
        C_RoomDir["RoomDirectoryActor<br/>房间ID分配 / 低负载 Room 调度 / 活跃房间索引"]
        C_Match["MatchActor<br/>普通/排位/组队匹配池 / 战力分队 / 机器人池补位"]
        C_Rank["RankActor (common/datastructure/skiplist)<br/>活跃榜 / 战力榜 / 战绩榜 实时排名"]
        C_Auction["AuctionActor<br/>持久化拍卖大厅 / 竞价退币 / 12h 超时结算"]
        C_Chat["WorldChatActor<br/>综合聊天缓冲 / 跨 Game 私聊投递"]
    end

    subgraph Room["room1..M 节点 (纯内网 gRPC :31400+)"]
        R_Moba["MobaRoomActor (1房间=1Actor)<br/>组队等待 -> 加载进度 -> 50ms 帧同步<br/>-> 分帧补帧 -> 直播观战 -> 共识结算归档"]
    end

    Portal --> Game
    Game <--> Center
    Game <--> Room
    Center <--> Room
```

---

## 2. 各节点核心业务模块详细设计

### 2.1 `portal` 节点（极简无状态入口）

- **`POST /api/login`**：
  - 请求体：`{ "loginName": "player001" }`（仅需输入账号即可登录，去掉微信/QQ 第三方登录与复杂注册步骤）。
  - 流程：
    1. 校验 `loginName` 合法性（长度、字符集）与封禁/白名单状态（复用 `insight` 封禁与白名单集合）；
    2. 生成短期 HMAC-SHA256 Token（含 `loginName`、`expireAtMs`、`nonce`）；
    3. 从 etcd 服务发现读取所有健康 `game` 节点及其实时在线连接数，选择负载最低的 `game` 节点返回 `wsUrl`、`gameNodeId`、`token`、`serverTimeMs`；
    4. `portal` 不直接操作玩家养成状态，创角/建档由 `game` 节点的 `AccountActor` 串行幂等完成。
- **`GET /api/bulletins` & `GET /health`**：直接复用框架既有公告与健康探针。

### 2.2 `game` 节点（接入与玩家个人领域单写者）

`game` 节点可水平扩展（`game1 ~ gameN`），承载 3 类 Actor：

1. **`SessionActor`（每条加密 WS 连接独占 1 个）**：
   - 复用框架 `WSServerService`（RSA-1024 首帧密钥协商 + AES-128-ECB + `varint32` 分帧 + `ClientMsg{msgId, seq, body}`）。
   - 处理心跳 `HEART_REQ`（带 `liveFenSiCount` 或客户端对时）与强制踢下线 `ACCOUNT_KICKED_PUSH`。
   - 为高频战斗下行帧（`BATTLE_FRAME_PUSH`）提供低延迟直写通道，避免不必要的反射拷贝。
2. **`AccountActor`（按 `loginName` 串行化）**：
   - 处理 `PLAYER_LOGIN_REQ`：验证 Portal HMAC Token -> 查询/自动创建 `db_player`（首次登录自动初始化默认昵称、头像、初始金币、解锁初始英雄 `cId=1`、初始化 `UserFlag` 每日/每周任务与签到状态）-> 向 `Center.OnlineRouteActor` 注册在线路由（如异地/跨 Game 已在线则触发顶号踢人）-> 激活本地 `PlayerActor` 并下发 `PLAYER_LOGIN_RESP`（含玩家信息、已解锁英雄、背包、免费领金币/签到/抽奖/任务宝箱进度、活跃榜 Top10、以及是否存在可恢复的进行中对局 `activeRoomId`）。
3. **`PlayerActor`（1 在线玩家 = 1 无锁 Actor，单写者资产账本）**：
   - **唯一写入口**：玩家金币、背包道具、英雄等级/经验/8 维属性强化点、每日领金币/签到/抽奖/任务/宝箱进度、关注数等，全部在 `PlayerActor` 内部无锁串行修改并落库（带幂等流水号防重复发奖/扣款），通过 `STATUS_NOTIFY_PUSH` 增量通知客户端刷新。
   - **个人领域模块（`server/game/modules/player/manager/`）**：
     - `HeroManager`：英雄解锁（扣金币校验 `CharacterDefine.UnlockCoin`）、切换出战英雄、查询英雄详情（支持查自己或他人只读快照）、8 维属性强化（宝石成功率读取 `AddAttrDefine`，魔符保底机制，重算 `cPower` 战力并异步通知 `Center.RankActor`）。
     - `BagShopManager`：商城购买（校验 `ShopDefine` / `ShopItemDefine` / `ItemDefine`，扣金币加道具，按 1:1 消耗金币累加活跃值）、背包出售（校验可售价格加金币）、竞技道具装配查询。
     - `ActivityManager`：
       - 每日/每周零点懒重置（依托全局逻辑时钟 `clock.NowMs()`，不再使用本地系统时间）；
       - 免费领金币（每日 3 次，读取 `GameConfig.FreeCoin1~3`）；
       - 七日签到与补签（支持双倍开关，奖励解析 `GameConfig.SignInDay1~8`）；
       - 幸运抽奖（解析 `GameConfig.DrawList` 权重/下标去重）；
       - 每日 7 任务 + 7 活跃宝箱（修复原版 `UserTask.java:25` 的 `nowNum >= needNum` Bug）；
       - 分享游戏完成任务。
     - `SocialProxyManager`：关注/取消关注（更新 `db_follow` 并通知目标玩家更新粉丝数与 `OnlineRouteActor`）、关注列表查询（按直播中/在线/离线状态过滤）、昵称模糊搜索、历史战绩列表与详情查询（直查 MongoDB `db_history_record`）。
     - `AssetCallbackHandler`：承接 `MobaRoomActor` 结算奖励回调（加金币/经验/竞技掉落/战绩统计/任务推进）、`AuctionActor` 成交/流拍/竞价被超退币回调、`Insight` 后台资产调整回调。

### 2.3 `center` 节点（全服公共服务，零 Redis 彻底替代）

原版 `moba-wangzhe` 依赖 Redis 维护在线用户、Token、排行榜、机器人池、跨服状态，现在全部收口至 `center` 的 6 个无锁单例 Actor + MongoDB 持久化：

| Center Actor | 取代的原版组件 | 核心职责与无锁实现 |
| --- | --- | --- |
| `OnlineRouteActor` | Redis Session + `UserStatusManager` | 维护全服在线玩家路由表 `playerId -> {gameNodeId, sessionId, userStatus(Normal/Room/Game/Live), roomId, roomNodeId, nickname, avatar, heroId}`；负责跨 `game` 节点顶号互踢、批量查询在线状态、向粉丝推送上下线变更 `USER_STATUS_CHANGE_PUSH`。 |
| `RoomDirectoryActor` | `RoomManager.rooms` + `BattleManager` | 分配全局唯一 `roomId`、按 `room` 节点负载（从 etcd 实时获取活跃房间数）调度创建 `MobaRoomActor`、维护 `roomId -> roomNodeId` 与 `playerId -> activeRoomId` 索引（用于断线重连恢复对局和进入直播定位）。 |
| `MatchActor` | `MatchManager` + `RobotManager` + Redis 机器人池 | 维护 3 个匹配队列：**普通匹配（matchType=0）**、**排位匹配（matchType=1）**、**好友组队房间匹配（matchType=2）**。<br/>- 100ms 周期 Tick 驱动凑局；<br/>- 读取 Luban `GameConfig` 的 `MatchNum/PVPMatchNum(6)`、`TqEndMatchTime(5s)`、`PaiWeiTqEndMatchTime(30s)`、`MaxMatchTime(120s)`；<br/>- 人数 > 3 时按玩家英雄战力 `cPower` 做蛇形均衡分队（红/蓝两队战力差最小）；<br/>- 到达提前结束匹配时间仍不足 6 人时，从内置无状态机器人生成器（`RobotPool`，持久化种子档案于 `db_robot` 或按需构造拟真属性/昵称）补满 6 人，调用 `RoomDirectoryActor` 选 `room` 节点创建 `MobaRoomActor` 并向所有真人所在 `game` 节点异步推送 `MATCH_SUCCESS_PUSH`。 |
| `RankActor` | `RankingManager` + Redis ZSET + `UserFlag` TODO | 复用框架内置 `server/common/datastructure/skiplist`，在内存中维护 3 棵跳表：<br/>- **0: 活跃榜**（按周活跃度降序，修复原版 TODO，周一零点重置）；<br/>- **1: 战力榜**（按当前出战英雄 `cPower` 降序）；<br/>- **2: 战绩榜**（按段位/胜场/评分降序）。<br/>启动时从 MongoDB `db_player` / `db_user_stat` 重建跳表，玩家数据变更时由 `PlayerActor` 异步 `PostCenter` 增量更新，支持 `O(log N)` 查询 TopN 与个人排名 `myRanking`。 |
| `AuctionActor` | `AuctionManager`（原版纯内存易丢失） | 串行处理拍卖行挂拍、竞拍出价、列表查询与 1 秒周期过期扫描：<br/>- **持久化**：每次挂拍/出价/成交/流拍同步写入 MongoDB `db_auction_item`，重启自动恢复未结束拍品；<br/>- **修复原版两大 Bug**：挂拍数量严格取请求 `count`；新买家出价高于现价后，立即生成幂等退币单通知上一位出价者 `PlayerActor` 退还金币（离线则落 `db_pending_mail_asset`，上线自动补发）；<br/>- **12 小时到期**：有人出价则向买家发道具、向卖家发金币，无人出价则退还道具给卖家，并推 `TIPS_PUSH`。 |
| `WorldChatActor` | `ChatManager`（综合/私聊） | 维护综合频道最近 100 条消息环形缓冲，广播在线玩家；私聊通过 `OnlineRouteActor` 查目标所在 `game` 节点投递，离线则落 `db_offline_chat` 并在对方登录时拉取；房内/战内/直播弹幕聊天则直接归属 `MobaRoomActor` 处理，降低 `center` 压力。 |

### 2.4 `room` 节点：`MobaRoomActor` 全生命周期与 50ms 帧同步设计

每间 MOBA 房间（无论是好友自建房还是系统匹配房）均在某台 `room` 节点上独占 1 个无锁 `MobaRoomActor`，通过统一状态机串行管理整个生命周期：

```mermaid
stateDiagram-v2
    [*] --> RoomWaiting: 好友创建房间 (CREATE_ROOM)
    [*] --> BattleLoading: 单人/排位匹配满6人直接开局
    RoomWaiting --> RoomMatching: 房主点开始游戏(isMatchOther=true)
    RoomWaiting --> BattleLoading: 房主点开始游戏(纯房内/补AI开战)
    RoomMatching --> BattleLoading: MatchActor 补齐6人
    RoomMatching --> RoomWaiting: 房主取消匹配
    RoomWaiting --> Closed: 房主解散 / 全员离房
    BattleLoading --> BattleRunning: 全员100%加载且发送 START_BATTLE_READY / 等待超时
    BattleRunning --> BattleSettling: 达到共识上报数(overNum) / 对局超时(gameOverMs) / Insight强解
    BattleSettling --> Closed: 战绩落库 & 异步结算回调 & 通知 Center 回收目录
    Closed --> [*]
```

#### 关键工程细节：

1. **好友组队阶段（`RoomWaiting`）**：
   - 支持房主邀请好友（转发至目标玩家所在 `game`）、申请加入房主房间、房主审批通过/拒绝、踢出成员、房内聊天、退出房间（房主退房自动移交房主或解散）、开始游戏（可勾选是否继续匹配路人/补机器人）。
   - 所有跨 `game` 成员状态变更由 `MobaRoomActor` 统一广播 `ROOM_STATE_PUSH`。
2. **50ms（20fps）低漂移帧同步驱动（`BattleRunning`）**：
   - 不再像原版 Java 那样每个房间起 2 条 OS 线程！`MobaRoomActor` 启动时注册一个单 Goroutine 内的 50ms 周期定时器（基于 `startTime + frameId * 50ms` 绝对基准补偿，避免 `Sleep(50ms)` 累积漂移）。
   - **上行输入**：客户端发 `BATTLE_FRAME_INPUT_REQ` -> `game` 的 `Session/Player` 直接通过无阻塞异步 gRPC `PostRoom(FrameInput)` 投递至 `MobaRoomActor` 邮箱 -> 写入 `frameHandles[currentFrameId][userId]`。
   - **下行广播**：每 50ms Tick 到点时，将当前帧 `frameHandles[currentFrameId]` 封装为 `BATTLE_FRAME_PUSH`，按玩家所在的 `gameNodeId` **分组聚合批量调用异步 `PostGame`**（例如 3 名玩家在同一 `game1` 上只需 1 次 RPC，由 `game1` 本地扇出给 3 条 WS 连接！），大幅降低跨节点 RPC 次数并保持 <2ms 级内网延迟。
   - **帧历史存储**：房间内存中保留完整帧序列 `frames []FrameBucket`（单局 15 分钟 = 18,000 帧，仅存有效操作帧约数百 KB），用于断线重连补帧与直播观众追帧。
3. **断线重连与分帧补帧（`REPAIR_FRAME_REQ`）**：
   - 玩家断线重连登录（即便被 Portal 分配到了另一台 `game2`）后，`PLAYER_LOGIN_RESP` 返回 `activeRoomId`，客户端发送 `RECONNECT_ROOM_REQ` -> `MobaRoomActor` 更新该玩家的 `gameNodeId` 路由 -> 下发房间快照 `MATCH_SUCCESS_PUSH`（含 `randomSeed`、双方阵容与当前已走帧号）。
   - 客户端进入 `Map01` 后请求 `BATTLE_REPAIR_FRAME_REQ(startFrame, endFrame)`；`MobaRoomActor` 为该玩家设置补帧游标，在每个 50ms Tick 中按批次（如每批 100 帧）随帧推进下发 `BATTLE_REPAIR_FRAME_PUSH`，防止单包过大阻塞 WebSocket。
4. **直播观战与弹幕统计（`ADD_LIVE_REQ` / `OUT_LIVE_REQ`）**：
   - 观众无需单独连战斗服！向 `game` 发 `ADD_LIVE_REQ(targetUserId)` -> 通过 `Center.OnlineRouteActor` 找到目标所在 `roomId/roomNodeId` -> 加入 `MobaRoomActor.spectators` 列表。
   - `MobaRoomActor` 内每 20 帧（1 秒，对应 `GameConfig.LiveIntervalForwardTime`）批量推送增量 `BATTLE_LIVE_FRAME_PUSH` 给所有观众（按 `gameNodeId` 聚合并扇出），实时维护被观战玩家的粉丝观看人数 `liveFenSiCount` 与弹幕计数 `barrageCount`。
5. **共识结算与战绩归档（`BATTLE_GAME_OVER_REQ`）**：
   - 帧同步战斗逻辑在客户端定点数（`decimal.js`）运行，对局结束时各真人客户端上报结算结果 `BATTLE_GAME_OVER_REQ`（包含比分、每位玩家 KDA/评分/推车/抢车/胜负/MVP/对局详情）。
   - `MobaRoomActor` 按原版共识规则校验（满 `overNum` 名真人结果一致，或仅有 1 名真人时以该真人上报为准，或收到首个上报后等待 `gameOverMaxWaitResultTime=3s` 强制结算）；
   - 结算确认后：
     1. 写入 MongoDB `db_history_record`（含所有玩家详情 JSON）；
     2. 异步向每位真人玩家的 `PlayerActor`（经 `Center.OnlineRouteActor` 定位）发送结算奖励消息（发放金币、英雄经验/升级、击杀掉落道具、更新 `UserStat` 段位/胜场/场次/MVP、推进每日 5 项战斗任务、刷新战绩榜与活跃榜）；
     3. 广播 `BATTLE_SETTLE_PUSH` 并通知 `Center.RoomDirectoryActor` 回收房间目录，随后销毁 `MobaRoomActor`。

---

## 3. Protobuf 协议全景重构设计

彻底抛弃原版 `moba-wangzhe` 把 45 个请求全塞进单个 `NetMessage` 的巨型包裹设计，**完全对齐 `SimpleGoActor` 的 `ClientMsg{msgId, seq, body}` + 奇偶 `MsgId` 规范**，同时完美契合 `StudyOrleans` 客户端的 `ProtoCode -> ProtoManager -> ResponseManager -> NetManager(IProcessNet)` 分发体系！

### 3.1 客户端协议文件拆分（`protobuf/client/`）

| 文件 | 号段范围 | 职责 |
| --- | :---: | --- |
| `common.proto` | — | 保留 `ClientMsg{msgId, seq, body}` 通用封包与基础共享结构（`NUser`、`NCharacter`、`NItem`、`NRoom`、`RoomUser`、`ChatMessage` 等） |
| `error.proto` | — | 统一强类型错误码 `ErrorCode`（替代原版 `int32 result` + 魔法数字 0/1） |
| `msgId.proto` | 全量枚举 | 所有客户端协议 `MsgId`（**Req 为奇数，Resp/Push 为偶数**） |
| `login.proto` | 101 - 149 | 心跳、账号登录、修改昵称头像、状态变更增量推送、顶号通知、逻辑时钟同步、系统 Tips 推送 |
| `hero.proto` | 201 - 249 | 英雄解锁、切换出战英雄、英雄详情查询、8 维属性强化（宝石/魔符） |
| `item.proto` | 251 - 299 | 商城购买、背包出售/操作 |
| `auction.proto` | 301 - 349 | 挂拍、竞价出价、获取拍卖大厅列表 |
| `social.proto` | 351 - 399 | 关注/取关、关注列表（直播/在线/离线）、昵称搜索、批量在线状态查询、用户在线状态变更推送、综合/私聊/房间/战内/直播弹幕聊天 |
| `room_match.proto` | 401 - 499 | 校验开房、我的房间、邀请好友（请求/转发/回复）、申请入房（请求/转发/回复）、踢出房间、退出房间、房内开始游戏、开始匹配、取消匹配、匹配成功推送、断线重连恢复对局、房间全量快照推送 |
| `battle.proto` | 501 - 599 | 加载进度同步、开始对战就绪、50ms 帧输入与帧广播、分帧补帧、上传实时比分、对局结束上报与共识结算推送、队伍弹幕信息查询、进入/退出直播、直播帧推送、观看人数推送 |
| `activity.proto` | 601 - 699 | 每日免费领金币、七日签到/补签、幸运抽奖、每日任务宝箱领奖、分享游戏、排行榜（活跃/战力/战绩）、历史战绩列表与详情 |

### 3.2 原版协议 -> 新版 `MsgId` 完整对照清单

> 注：已按决议移除 `UserRegisterRequest`（合并为 Portal 账号直登自动建档）、`UserLoginByThirdRequest`（移除微信/QQ 第三方登录）、`BattleMessage.SetTokenRequest` 与 `AuthenticationFailResponse`（统一单加密 WS，无需战斗服二次鉴权）。

| 模块 | 原版协议 | 新版 Req MsgId（奇数） | 新版 Resp / Push MsgId（偶数） | 归属节点/Actor |
| --- | --- | --- | --- | --- |
| 基础与账号 | `HeartBeat` + `Battle.HeartBeat` | `HEART_REQ (101)` | `HEART_RESP (102)` | `game / SessionActor` |
| 基础与账号 | `UserLogin`（合并自动建档） | `PLAYER_LOGIN_REQ (103)` | `PLAYER_LOGIN_RESP (104)` | `game / AccountActor` |
| 基础与账号 | `UpdateNickName` | `UPDATE_PROFILE_REQ (105)` | `UPDATE_PROFILE_RESP (106)` | `game / PlayerActor` |
| 基础与账号 | `StatusNotify` / `TipsResponse` / 顶号 / 时钟 | — | `STATUS_NOTIFY_PUSH (130)`、`TIPS_PUSH (132)`、`ACCOUNT_KICKED_PUSH (134)`、`CLOCK_SYNC_PUSH (136)` | `game / SessionActor` |
| 英雄养成 | `UnLock` | `HERO_UNLOCK_REQ (201)` | `HERO_UNLOCK_RESP (202)` | `game / PlayerActor` |
| 英雄养成 | `SwitchCharacter` | `HERO_SWITCH_REQ (203)` | `HERO_SWITCH_RESP (204)` | `game / PlayerActor` |
| 英雄养成 | `CharacterDetail` | `HERO_DETAIL_REQ (205)` | `HERO_DETAIL_RESP (206)` | `game / PlayerActor` |
| 英雄养成 | `AttrPromote` | `HERO_ATTR_PROMOTE_REQ (207)` | `HERO_ATTR_PROMOTE_RESP (208)` | `game / PlayerActor` |
| 背包商城 | `ItemBuy` | `SHOP_BUY_REQ (251)` | `SHOP_BUY_RESP (252)` | `game / PlayerActor` |
| 背包商城 | `BagHandle` | `BAG_HANDLE_REQ (253)` | `BAG_HANDLE_RESP (254)` | `game / PlayerActor` |
| 拍卖行 | `Auction` | `AUCTION_LIST_ITEM_REQ (301)` | `AUCTION_LIST_ITEM_RESP (302)` | `game -> center / AuctionActor` |
| 拍卖行 | `OfferPrice` | `AUCTION_BID_REQ (303)` | `AUCTION_BID_RESP (304)` | `game -> center / AuctionActor` |
| 拍卖行 | `GetAuctionList` | `AUCTION_QUERY_LIST_REQ (305)` | `AUCTION_QUERY_LIST_RESP (306)` | `center / AuctionActor` |
| 社交聊天 | `Follow` | `FOLLOW_OP_REQ (351)` | `FOLLOW_OP_RESP (352)` | `game / PlayerActor` |
| 社交聊天 | `FollowList` | `FOLLOW_LIST_REQ (353)` | `FOLLOW_LIST_RESP (354)` | `game -> center / OnlineRoute` |
| 社交聊天 | `NickNameSearch` | `PLAYER_SEARCH_REQ (355)` | `PLAYER_SEARCH_RESP (356)` | `game / PlayerActor` |
| 社交聊天 | `UserStatusQuery` / `UserStatusChange` | `USER_STATUS_QUERY_REQ (357)` | `USER_STATUS_QUERY_RESP (358)`、`USER_STATUS_CHANGE_PUSH (380)` | `center / OnlineRouteActor` |
| 社交聊天 | `Chat` + `Battle.Chat`（统一合流） | `CHAT_SEND_REQ (359)` | `CHAT_SEND_RESP (360)`、`CHAT_MSG_PUSH (382)` | `center / WorldChat` 或 `room / MobaRoom` |
| 组队与匹配 | `ValidateOpenRoom` + `MyRoom` | `ROOM_OPEN_OR_GET_REQ (401)` | `ROOM_OPEN_OR_GET_RESP (402)`、`ROOM_STATE_PUSH (480)` | `game -> center -> room` |
| 组队与匹配 | `InviteRequest` / `InviteResponse` | `ROOM_INVITE_REQ (403)`、`ROOM_INVITE_REPLY_REQ (405)` | `ROOM_INVITE_RESP (404)`、`ROOM_INVITE_REPLY_RESP (406)`、`ROOM_INVITE_PUSH (482)` | `room / MobaRoomActor` |
| 组队与匹配 | `AddRoomRequest` / `AddRoomResponse` | `ROOM_APPLY_JOIN_REQ (407)`、`ROOM_APPLY_REPLY_REQ (409)` | `ROOM_APPLY_JOIN_RESP (408)`、`ROOM_APPLY_REPLY_RESP (410)`、`ROOM_APPLY_PUSH (484)` | `room / MobaRoomActor` |
| 组队与匹配 | `KickOut` / `OutRoom` / `RoomStartGame` | `ROOM_KICK_REQ (411)`、`ROOM_LEAVE_REQ (413)`、`ROOM_START_GAME_REQ (415)` | `412 / 414 / 416` | `room / MobaRoomActor` |
| 组队与匹配 | `StartMatch` / `CancelMatch` / `MatchResponse` | `MATCH_START_REQ (417)`、`MATCH_CANCEL_REQ (419)` | `MATCH_START_RESP (418)`、`MATCH_CANCEL_RESP (420)`、`MATCH_SUCCESS_PUSH (486)` | `center / MatchActor` |
| 组队与匹配 | 断线重连恢复对局 | `RECONNECT_BATTLE_REQ (421)` | `RECONNECT_BATTLE_RESP (422)` | `game -> room / MobaRoomActor` |
| 帧同步战斗 | `PercentForward` | `BATTLE_PERCENT_REQ (501)` | `BATTLE_PERCENT_PUSH (580)` | `room / MobaRoomActor` |
| 帧同步战斗 | `StartBattle` | `BATTLE_START_READY_REQ (503)` | `BATTLE_START_PUSH (582)` | `room / MobaRoomActor` |
| 帧同步战斗 | `FrameHandle` | `BATTLE_FRAME_INPUT_REQ (505)` | `BATTLE_FRAME_PUSH (584)` | `room / MobaRoomActor` |
| 帧同步战斗 | `RepairFrame` | `BATTLE_REPAIR_FRAME_REQ (507)` | `BATTLE_REPAIR_FRAME_PUSH (586)` | `room / MobaRoomActor` |
| 帧同步战斗 | `UploadBiFen` / `TeamInfoLook` | `BATTLE_UPLOAD_BIFEN_REQ (509)`、`BATTLE_TEAM_INFO_REQ (511)` | `BATTLE_TEAM_INFO_RESP (512)` | `room / MobaRoomActor` |
| 帧同步战斗 | `GameOver` + `GameOver2`（合并） | `BATTLE_GAME_OVER_REQ (513)` | `BATTLE_GAME_OVER_RESP (514)`、`BATTLE_SETTLE_PUSH (588)` | `room / MobaRoomActor` |
| 直播观战 | `AddLive` / `OutLive` / `LiveFrame` / `UserInfoRes` | `LIVE_ENTER_REQ (515)`、`LIVE_LEAVE_REQ (517)` | `LIVE_ENTER_RESP (516)`、`LIVE_LEAVE_RESP (518)`、`LIVE_FRAME_PUSH (590)`、`LIVE_VIEWER_COUNT_PUSH (592)` | `room / MobaRoomActor` |
| 运营与榜单 | `RewardCoin` / `SignIn` / `Draw` / `DailyTaskReward` / `ShareGame` | `FREE_COIN_REQ (601)`、`SIGN_IN_REQ (603)`、`DRAW_REQ (605)`、`DAILY_TASK_BOX_REQ (607)`、`SHARE_GAME_REQ (609)` | `602 / 604 / 606 / 608 / 610` | `game / PlayerActor` |
| 运营与榜单 | `GetRankInfo` | `RANK_LIST_REQ (611)` | `RANK_LIST_RESP (612)` | `center / RankActor` |
| 运营与榜单 | `QueryHistoryRecordList` / `Detail` | `HISTORY_LIST_REQ (613)`、`HISTORY_DETAIL_REQ (615)` | `614 / 616` | `game / PlayerActor`（读 Mongo） |

### 3.3 内部服务间 gRPC 接口设计（`protobuf/rpc/`）

- **`center_rpc.proto`**：
  - `OnlineRegister / OnlineUnregister / OnlineQueryBatch / OnlineUpdateStatus / OnlineLookup`
  - `RoomAlloc / RoomLookup / RoomRelease / RoomListActive`
  - `MatchJoin / MatchCancel / MatchRoomStart`
  - `RankUpdate / RankQuery`
  - `AuctionCreate / AuctionBid / AuctionList`
  - `WorldChatSend / PrivateChatSend`
- **`room_rpc.proto`**：
  - `CreateTeamRoom / CreateMatchRoom / ForceDissolveRoom / GetRoomSnapshot`
  - `RoomInvite / RoomInviteReply / RoomApplyJoin / RoomApplyReply / RoomKick / RoomLeave / RoomStartGame / RoomReconnect`
  - `BattlePercent / BattleStartReady / BattleFrameInput / BattleRepairFrame / BattleUploadBiFen / BattleTeamInfo / BattleGameOver`
  - `LiveEnter / LiveLeave / RoomChatSend`
- **`game_rpc.proto`**：
  - `PushClientMsg`（支持批量 `repeated int64 playerIds` 同消息一键下发，专用于 50ms 帧广播与直播帧扇出！）
  - `KickPlayer`（跨 Game 顶号 / 封禁强踢）
  - `ApplyPlayerSettlement`（对局结算发奖与统计更新，幂等 `battleId`）
  - `ApplyAuctionAssetChange`（拍卖退币/成交发道具发金币，幂等 `orderId`）
  - `AdminModifyPlayerAsset`（Insight 运维改金币/发道具）

---

## 4. MongoDB 二层逻辑分库设计（零 Redis）

严格遵守 `SimpleGoActor` 的二层逻辑分库隔离：`simplegoactor_moba`（MOBA 业务库）+ `simplegoactor_insight`（运维审计库，直接复用既有管理员/公告/封禁/白名单/审计集合）。

### 4.1 `simplegoactor_moba` 集合清单（由原 MySQL 5 表 + Redis 迁移合并）

| 集合名 | 取代原存储 | 主键 / 唯一索引 | 核心字段与设计要点 |
| --- | --- | --- | --- |
| `db_player` | MySQL `user` + `character` + `user_stat` + `UserFlag` | `_id: playerId (int64)`；唯一索引 `loginName`；索引 `nickname` | **聚合文档设计**：单玩家读/写一次原子完成。<br/>- 基础档案：`loginName`、`nickname`、`avatar`、`gender`、`coin`、`isRobot`、`createdAt`、`lastLoginAt`<br/>- 当前出战与解锁英雄：`selectedHeroId`、`heroes: map[cId]HeroDoc`（含 `level/exp/att/def/hp/cri/resu/speed/cd/huiHp` 及 8 维强化点 `attSpot..huiHpSpot`、`cPower`）<br/>- 背包：`bag: map[itemId]BagItemDoc`<br/>- 统计信息：`stat { fansCount, grade, victoryCount, fightCount, mvpCount, fightScore, fightTime, fightRecordCount }`<br/>- 运营进度：`flag { rewardFreeCoinList, signInDayMap, drawIndexList, dailyTaskMap, todayActiveValue, todayTimeActiveValue, weekActiveValue, todayResetTime, weekResetTime }` |
| `db_follow` | MySQL `follow` | 复合唯一索引 `(followerId, targetId)`；索引 `targetId` | 关注关系表，支持双向查询我的关注与我的粉丝列表及在线状态聚合 |
| `db_history_record` | MySQL `history_record` | `_id: battleId (int64)`；索引 `playerIds` + `createdAt desc` | 整局仅存 1 份完整文档（含 `playerIds []int64`、`summaries []PlayerBattleSummary`、`detailJson`），避免原版 6 名玩家各冗余存 1 份相同大 JSON `data` 导致的 6 倍存储膨胀！ |
| `db_auction_item` | 原版纯内存 `AuctionManager` | `_id: auctionId (int64)`；索引 `status` + `expireAtMs`；索引 `sellerId` | 持久化拍卖单：`sellerId`、`itemId`、`count`、`biddingPrice`、`currentPrice`、`bidderId`、`bidderNickname`、`expireAtMs`、`status(Active/Sold/Expired)` |
| `db_asset_ledger` | 新增（对齐 510K `db_card_log`） | 唯一索引 `idempotentKey`；索引 `playerId + createdAt` | 玩家金币与道具变更幂等审计流水（商城/拍卖/结算/强化/签到/Insight 运维操作全量可追踪、零重复发奖） |
| `db_pending_asset` | 新增 | 索引 `playerId + claimed` | 离线玩家待领资产（拍卖退币、拍卖成交金币/道具、管理员补发），`PlayerActor` 登录激活时自动幂等入账 |
| `db_offline_chat` | 原版 Redis 离线消息 | 索引 `toPlayerId + createdAt`（TTL 7 天） | 离线私聊暂存，玩家上线拉取后清理 |
| `db_runtime_meta` | 复用框架全局时钟与自增序列 | `_id: metaKey` | 保存全局逻辑时钟、`playerId` / `roomId` / `auctionId` 发号器检查点 |

> **关键优化对比**：
> 1. 原 MySQL 的 `user` + `character` + `user_stat` + `flag` 4 处分散读写合并为 `db_player` 单个聚合文档，配合 `PlayerActor` 单写者模型，彻底消灭联表与并发脏写；
> 2. 原 MySQL `history_record` 每局 3v3 存 6 条冗余 `data TEXT`，改为 `db_history_record` 每局 1 文档 + 多键索引 `playerIds`，存储占用直降 83% 且支持 Insight 后台直接按战局 ID 检索；
> 3. 全链路 **零 Redis**，所有高频内存态均由 `Center` / `Room` / `Game` 各自无锁 Actor 内存托管 + MongoDB 异步/关键点持久化。
