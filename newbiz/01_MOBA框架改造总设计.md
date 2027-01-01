# 01 MOBA（moba-wangzhe）基于 SimpleGoActor 框架改造总设计

> **文档定位**：本文档为将原 `moba-wangzhe-store`（Cocos Creator 3.8.2 + Java SpringBoot/Netty GameServer & BattleServer + MySQL + Redis）**全量迁移并重构**至 `SimpleGoActor_Houzi_Moba` 框架（Go 1.27.5 无锁 MPSC 组合式 Actor + 5 类微服务节点 + MongoDB 零 Redis + etcd + gRPC + RSA/AES 加密 WebSocket + Luban 4.11.0 + Insight 运维后台 + Docker Compose + 升级至 **Cocos Creator 3.8.8** 并参考 StudyOrleans UnityClient 风格重构的客户端）的**总体架构蓝图**。

## 文档导航

本方案共拆分为 4 份专题文档，建议按顺序评审：

| 序号 | 文档 | 覆盖内容 |
| :---: | --- | --- |
| 01 | [01_MOBA框架改造总设计.md](./01_MOBA框架改造总设计.md)（本文档） | 改造目标、决策汇总、全景对照、5 类节点与 9 容器拓扑、单连接帧同步通信流、原版遗留缺陷修复清单、仓库清理与目标目录结构 |
| 02 | [02_服务端Actor与协议存储设计.md](./02_服务端Actor与协议存储设计.md) | 9 大 MOBA 业务模块的 Go Actor 领域模型、MobaRoomActor 50ms 帧同步与直播推流设计、Center 公共 Actor 去 Redis 设计、客户端与内部 RPC Protobuf 协议全量映射、MongoDB 二层分库集合设计 |
| 03 | [03_Cocos客户端重构设计_参考StudyOrleans.md](./03_Cocos客户端重构设计_参考StudyOrleans.md) | 对标 StudyOrleans UnityClient 的 UI 管理框架（严禁 Prefab 挂脚本）、事件系统、网络消息系统（含 RSA/AES 加密层与 20fps 帧同步路由）、Prefab 剥离与节点绑定规范、3D 战斗内核衔接方案 |
| 04 | [04_Luban配置表_Insight运维与实施路线图.md](./04_Luban配置表_Insight运维与实施路线图.md) | 10 张 MOBA Excel 策划表迁入 Luban 4.11.0 管线设计、Insight 运维后台 MOBA 适配设计、9 容器 Docker 部署、分阶段实施路线图与验收标准 |

---

## 1. 改造目标与已确认的核心架构决策

经前期需求对齐，以下核心决策作为本方案的唯一设计基线：

1. **彻底替换 510K 业务与 Vue 客户端，全量迁移 MOBA 9 大功能模块**：
   - 清理仓库内既有 510K 棋牌服务端业务代码、510K Protobuf 协议、510K Luban Excel 数值表以及 `client/` 下的 Vue 3 客户端。
   - 完整保留并复用 `SimpleGoActor` 框架基础设施：`common/di` 零 `init()` 依赖注入、无锁 MPSC 组合式 Actor 运行时、etcd v3.5.17 服务发现与 Nacos 风格配置中心、显式 Protobuf/gRPC、RSA-1024/AES-128-ECB 加密 WebSocket 网关、二层分库 MongoDB（零 Redis）、Luban 4.11.0 配置管线、Insight 运维后台框架与 9 容器 Docker Compose 一键编排。
   - 全量迁移原版 MOBA 全部 9 大业务模块：
     1. 账号与玩家档案（登录/昵称头像/状态推送）
     2. 英雄与养成系统（解锁英雄、切换英雄、英雄详情、8 维属性宝石/魔符强化）
     3. 背包与商城系统（道具购买、背包出售、竞技道具装配）
     4. 拍卖行系统（道具挂拍、竞价出价、12 小时超时自动结算与退币）
     5. 社交与聊天系统（关注/取消关注、粉丝数、在线状态查询与变更推送、昵称搜索、综合/私聊/房间/战内/直播弹幕聊天）
     6. 好友组队与 3v3 匹配系统（开房/邀请/申请入房/踢人、普通匹配/排位匹配/房间匹配、战力均衡分队、超时机器人补位）
     7. 3v3 帧同步战斗核心（加载进度同步、50ms 逻辑帧广播、分帧断线补帧、对局超时、客户端共识结算与战绩归档）
     8. 直播观战系统（进入玩家直播、1 秒周期批量直播帧推送、观看人数与弹幕数统计、退出直播）
     9. 活跃运营与榜单战绩（每日免费金币、七日签到/补签、抽奖、每日 7 任务与 7 宝箱、分享奖励、活跃/战力/战绩三榜、历史战绩与详情）
2. **统一单加密 WS 连接拓扑（Room 纯内网）**：
   - 废弃原版“客户端同时连 GameServer WS + BattleServer WS/UDP”的双连接架构。
   - 客户端全程仅维护 **1 条** 连接到某 `game` 节点的 RSA/AES 加密 WebSocket 长连接；进入 3v3 帧同步战斗或直播观战后，帧输入（`FrameHandle`）、进度同步、补帧、直播帧与战内聊天均经 `game` 通过内网 gRPC 异步双向转发至 `room` 节点的 `MobaRoomActor`。
   - `room` 节点保持纯内网部署，不暴露公网端口，彻底消除第二套鉴权、双心跳与双断线重连状态机。
3. **极简 Portal 登录认证（无微信/第三方，账号输入即登录）**：
   - 彻底移除原版微信/QQ 第三方登录及 `WxGame.ts`、微信小游戏 UDP 兼容代码，目标运行平台聚焦 **Web 浏览器 / Cocos Creator 3.8.8 预览调试**。
   - 登录流程统一走 `portal` HTTP `POST /api/login`：**输入账号即可登录**（首次输入新账号自动注册建档并赠送初始英雄与初始金币），签发短期 HMAC Token 并按负载返回低负载 `game` 节点 WS 地址；客户端再建立加密 WS 连接并发送 `PLAYER_LOGIN_REQ` 进入游戏。
4. **后端统一 `MobaRoomActor` + `Center` 全服公共 Actor（零 Redis）**：
   - 好友组队等待、匹配补位开战、加载进度、50ms 帧同步、直播观战推帧、对局结算与战绩归档，全部由 `room` 节点的单个 `MobaRoomActor` 无锁串行承载，彻底消除原版 `GameServer.Room` 与 `BattleServer.Room` 跨进程 HTTP 同步状态割裂问题。
   - 原版依赖 Redis 的全服公共状态全部迁入 `center` 节点的单线程无锁 Actor（`MatchActor`、`RankActor` 跳表、`AuctionActor`、`WorldChatActor`、`OnlineRouteActor`、`RoomDirectoryActor`），持久化统一落 MongoDB（零 Redis）。
5. **Cocos Creator 升级至 3.8.8 并全面对标 StudyOrleans 风格，严禁 Prefab 挂脚本**：
   - 客户端由原版 Cocos Creator 3.8.2 **升级至 Cocos Creator 3.8.8**（不使用 Vue），复用原版 3D 模型、地图场景、技能特效、图标音效与 UI 布局资产。
   - 代码架构严格对标 `StudyOrleans/UnityClient` 的 **UI 管理框架**（`UIManager` + `BaseUI` + `UIOrderConst` + `ToastManager` + `WaitingUIManager` + `WaitingBoxUIManager` + `ResourceLoader`）、**事件系统**（`EventManager` + `IProcessEvent` + `IEventData` + `EventType`）、**网络消息系统**（`HttpManager` + `WebSocketManager` + `ProtoManager` + `ResponseManager` + `NetManager` + `IProcessNet` + `ServerDataManager`）。
   - **严格禁止 UI Prefab（含弹窗与列表项 Prefab）直接挂载业务脚本**，避免 Cocos 脚本 UUID 变更导致 Prefab 丢脚本报错；统一在 `UIManager.showWindow<T>()` 实例化后动态 `addComponent` 并通过节点路径 `find` 绑定子控件与事件。
6. **策划数值表全量迁入 Luban 4.11.0，Insight 后台完整适配 MOBA**：
   - 将原版 10 张 MOBA Excel 策划表（及 `MapDefine`）全部接入 `excel/` 下的 Luban 4.11.0 管线，一键同时导出 Go 服务端与 Cocos TypeScript 客户端强类型代码和 JSON。
   - 保留并改造 `insight` + `insight_admin` 运维后台，提供 MOBA 玩家查档、金币/道具/英雄管理、活跃对局监控与强解、历史战绩查询、拍卖行与三榜巡检、公告/封禁/白名单、配置中心与 Etcd 浏览。

---

## 2. 原版与改造后系统全景对照

### 2.1 服务端、客户端与基础设施对照

| 维度 | 原版 `moba-wangzhe-store` | 改造后 `SimpleGoActor_Houzi_Moba` |
| --- | --- | --- |
| 服务端语言与架构 | Java SpringBoot + Netty（`GameServer` + `BattleServer` 两套工程） | **Go 1.27.5** 单一可执行文件 `gameserver`，按 `--kind` 启动 5 类节点：`portal` / `game` / `room` / `center` / `insight` |
| 并发模型 | Spring Service + `ConcurrentHashMap` + `synchronizedList` + 每房间 2 条 OS 线程（`BattleRoomThread` + `BattleRoomLiveThread`） | **无锁 MPSC 邮箱组合式 Actor 模型**（`SessionActor` / `AccountActor` / `PlayerActor` / `MobaRoomActor` / `MatchActor` / `RankActor` / `AuctionActor` / `WorldChatActor` / `RoomDirectoryActor` / `OnlineRouteActor`），业务层零互斥锁 |
| 客户端通信 | 大厅明文 WS 连 `GameServer` + 战斗明文 WS/UDP 连 `BattleServer`，超大聚合包 `NetMessage` | 登录/公告走 Portal HTTP；**大厅 + 组队 + 帧同步战斗 + 直播全量统一走 1 条 RSA-1024 + AES-128-ECB 加密 WS** + 独立 `MsgId` + `ClientMsg` |
| 服务间通信 | `GameServer -> BattleServer` 明文 HTTP JSON（`/BattleController/*`），无服务发现 | **显式 Protobuf + gRPC** + **etcd v3.5.17** Lease/Watch 服务发现与实时负载上报 |
| 数据存储与缓存 | MySQL 5.7（5 张表）+ **Redis**（用户缓存、Token、排行榜、机器人、状态） | **MongoDB 5.0.14（零 Redis）**，严格二层逻辑分库：`simplegoactor_moba`（业务库）+ `simplegoactor_insight`（运维库） |
| 策划数值表 | `Excel2Json.cmd`（Windows 专用 exe）导出 `.txt` JSON，Java 与 TS 各自手写解析 | **Luban 4.11.0** 统一管线，一键导出 Go `server/common/xls` + Cocos TS `client/assets/Scripts/Config/Gen` + JSON |
| 运维后台 | 无 | 完整 **`insight` + Vue 3 Admin SPA**（JWT 鉴权、审计日志、MOBA 玩家/资产/对局/拍卖/榜单管理、配置中心、Etcd 浏览） |
| 客户端框架 | Cocos Creator 3.8.2：散乱 `Services` + 200 行 `if` 分发 + Prefab 挂脚本 + 微信小游戏混写 | **Cocos Creator 3.8.8（升级，纯 Web/预览）**：严格对标 StudyOrleans 的 `ClientCore`（UI/网络/资源/Toast/Waiting）+ `Game`（Event/Network/Model/Helper/UI），**零 Prefab 挂脚本**，保留 3D 战斗定点数内核 |
| 编译与部署 | 手动配 JDK/Maven/MySQL/Redis | **纯 Docker 编译、单测与 9 容器 Compose 一键编排**（`deploy/start.bat` / `stop.bat`） |

### 2.2 原版源码审查发现的真实缺陷与改造修复清单

在全面排查 `moba-wangzhe-store` 前后端源码时，确认以下真实缺陷，将在本次迁移改造中一并根治：

| # | 原版位置 | 原版缺陷描述 | 改造修复方案 |
| :---: | --- | --- | --- |
| 1 | `GameServer/.../UserTask.java:25` | `if (nowNum >= num && !isFinish)` 错将 `needNum` 写成 `num`，导致任意任务只要增加 1 点进度就立刻判定完成 | Go `PlayerActor` 任务模块使用强类型判断 `task.NowNum >= task.NeedNum`，补齐单元测试 |
| 2 | `GameServer/.../AuctionManager.java:63` | 挂拍扣除 `count` 个道具后，上架数量错写为 `item.getCount()`（背包剩余量而非上架数量） | 在 `PlayerActor` 扣减 `count` 后通过幂等流水传 `count` 至 `AuctionActor` 上架，杜绝刷道具 |
| 3 | `GameServer/.../AuctionManager.java:100` | 新买家出价扣金币后，未退还上一位出价者的金币；且拍卖列表纯内存存储，重启即丢玩家托管道具与出价 | `AuctionActor` 串行托管拍卖单并实时落 MongoDB `db_auction_item`，新出价原子触发退还前出价者金币（在线推 `PlayerActor`，离线记待领退款流水） |
| 4 | `GameServer/.../UserFlag.java:96` | 周活跃度 `weekActiveValue` 与活跃榜留有未完成的 `//TODO 存数据库`、`//TODO 周活跃>50存redis里进行排名` | 纳入 `db_player` 持久化并在 `PlayerActor` 变更活跃度时同步上报 `Center.RankActor` 跳表实时刷新 |
| 5 | `BattleServer/.../BattleRoomThread.java` | 每间战斗房起 2 条独立 OS 线程 + `Thread.sleep(FPS)`，存在时钟漂移、高并发线程开销，且与 Netty/HTTP 线程共享可变 `Room`/`User` 字段无锁竞争 | 改由 `MobaRoomActor` 单 Goroutine 无锁串行处理，采用基于绝对基准时间戳的 50ms 补偿定时器驱动帧步进 |
| 6 | `GameServer/.../MatchManager.java` | `GameServer` 与 `BattleServer` 间以同步 HTTP 创建房间/恢复对局，网络抖动或一方重启导致房间状态不一致（僵尸房/卡死） | 组队与战斗统一归属 `MobaRoomActor`，通过 `Center.RoomDirectoryActor` 与 etcd 节点健康监听实现状态一致与断线清理 |
| 7 | `GameServer/.../UserLoginRequest` | 明文 WS 传输密码，且 Token 拼在 WebSocket URL Query 参数中暴露，日志易泄露 | 登录经 Portal HTTP 签发短期 HMAC Token；业务 WS 全程启用 RSA-1024 首帧密钥交换 + AES-128-ECB 加密通道 |
| 8 | `assets/Scripts/Network/MessageDispatch.ts` | 超过 200 行 `if (message.xxx)` 链式分发，且全量协议打包在单一 `NetMessage` 中耦合极高；UI 通过 Prefab 序列化挂载脚本易因 UUID 变化丢脚本 | 拆分为独立 `MsgId` 协议，对标 StudyOrleans 采用 `ProtoManager + ResponseManager + NetManager + IProcessNet`；所有 UI Prefab 剥离脚本改由 `UIManager` 动态 `addComponent` |

---

## 3. 分布式节点拓扑与 9 容器端口规划

完整复用 `SimpleGoActor` 既有的 5 类节点与 9 容器编排架构（默认宿主机端口 `+10000` 偏移，`RPC_CONFIG_PORT_OFFSET=10000`）：

```mermaid
flowchart LR
    ClientA["Cocos Creator 3.8.8 客户端 A<br/>(StudyOrleans 风格 UI/Event/Net)"]
    ClientB["Cocos Creator 3.8.8 客户端 B"]
    AdminUI["Insight Admin SPA (:30500)"]

    Portal["portal (:30000 / RPC :31000)<br/>账号直登 / 签发 Token / 分配 Game WS / 公告"]
    Insight["insight (:30500 / RPC :31500)<br/>玩家资产 / 活跃对局强解 / 战绩 / 拍卖 / 配置中心"]

    Game1["game1 (WS :30100 / RPC :31200)<br/>SessionActor / AccountActor / PlayerActor"]
    Game2["game2 (WS :30101 / RPC :31201)<br/>SessionActor / AccountActor / PlayerActor"]

    Center["center (RPC :31300)<br/>MatchActor / RoomDirectoryActor / OnlineRouteActor<br/>RankActor / AuctionActor / WorldChatActor"]

    Room1["room1 (RPC :31400)<br/>MobaRoomActor (组队 + 50ms帧同步 + 直播)"]
    Room2["room2 (RPC :31401)<br/>MobaRoomActor (组队 + 50ms帧同步 + 直播)"]

    Mongo[("MongoDB (:47017)<br/>simplegoactor_moba<br/>simplegoactor_insight")]
    Etcd[("etcd v3.5 (:42379)<br/>服务发现 & 配置中心")]

    ClientA -- "1. HTTP POST /api/login" --> Portal
    ClientB -- "1. HTTP POST /api/login" --> Portal
    ClientA -- "2. 唯一加密 WS (RSA+AES)" --> Game1
    ClientB -- "2. 唯一加密 WS (RSA+AES)" --> Game2

    Game1 -- "gRPC: 匹配/路由/排行/拍卖/世界聊" --> Center
    Game2 -- "gRPC: 匹配/路由/排行/拍卖/世界聊" --> Center
    Center -- "gRPC: 分配落地房间" --> Room1
    Center -- "gRPC: 分配落地房间" --> Room2

    Game1 -- "gRPC: 组队/帧输入/进度/补帧/直播/战内聊" --> Room1
    Game2 -- "gRPC: 组队/帧输入/进度/补帧/直播/战内聊" --> Room1
    Room1 -. "异步 PostGame: 50ms帧/直播帧/结算推送" .-> Game1
    Room1 -. "异步 PostGame: 50ms帧/直播帧/结算推送" .-> Game2

    AdminUI -- "HTTP /api/admin/*" --> Insight
    Insight -- "gRPC: 资产变更/强解/巡检" --> Center
    Insight -- "gRPC: 房间强解/状态" --> Room1

    Center --- Mongo
    Game1 --- Mongo
    Room1 --- Mongo
    Insight --- Mongo
    Insight --- Etcd
```

### 9 容器服务与职责一览

| 容器服务 | 启动参数 | 宿主机对外端口 | 宿主机 RPC 端口 | MongoDB 授权分库 | 核心职责 |
| --- | --- | :---: | :---: | :---: | --- |
| `portal` | `--kind=portal --id=1` | HTTP `30000` | `31000` | `moba` + `insight` | 账号输入直登（自动建档）、签发 HMAC Token、按负载分配 `game` WS 地址、公开公告 `/api/bulletins`、健康探针 `/health` |
| `game1`、`game2` | `--kind=game --id=1..2` | WS `30100`~`30101` | `31200`~`31201` | `moba` + `insight` | 客户端唯一加密 WS 接入、`SessionActor` / `AccountActor` / `PlayerActor`（金币/背包/英雄/强化/签到/抽奖/任务/关注单写者）、Room & Center 协议代理转发 |
| `room1`、`room2` | `--kind=room --id=1..2` | —（纯内网） | `31400`~`31401` | `moba` | 独立 MOBA 房间服集群：1 房间 = 1 无锁 `MobaRoomActor`，串联组队等待、加载进度、50ms 帧同步、断线分帧补帧、直播观战推帧、战内/直播弹幕聊天、共识结算与历史战绩入库 |
| `center` | `--kind=center --id=1` | —（纯内网） | `31300` | `moba` | 全局协调与公共服务：`RoomDirectoryActor`、`OnlineRouteActor`、`MatchActor`（3v3 普通/排位/组队匹配与机器人补位）、`RankActor`（跳表三榜）、`AuctionActor`（持久化拍卖行）、`WorldChatActor`（综合/私聊路由）、全局逻辑时钟 |
| `insight` | `--kind=insight --id=1` | HTTP `30500` | `31500` | `insight` + `moba` | MOBA 运维后台 SPA：玩家查档与金币/道具/英雄管理、活跃房间/对局监控与强解、历史战绩查询、拍卖与榜单巡检、公告/封禁/白名单、配置中心、Etcd 浏览、节点与 Actor 监控 |
| `etcd` | v3.5.17 | `42379` | — | — | 服务发现、健康租约与动态配置中心 |
| `mongodb` | 5.0.14 | `47017` | — | 二层分库 | `simplegoactor_moba` + `simplegoactor_insight`（零 Redis） |

---

## 4. 关键业务全链路时序（单连接帧同步与直播）

```mermaid
sequenceDiagram
    participant C as Cocos 客户端 (WebSocketManager)
    participant P as Portal (:30000)
    participant G as Game1 (PlayerActor)
    participant CT as Center (MatchActor / RoomDir)
    participant R as Room1 (MobaRoomActor)

    C->>P: 1. POST /api/login {loginName}
    P-->>C: {token, gameWsUrl: ws://127.0.0.1:30100}
    C->>G: 2. 建立 WS + RSA-1024/AES-128 首帧握手
    C->>G: 3. PLAYER_LOGIN_REQ {loginName, token}
    G-->>C: PLAYER_LOGIN_RESP {user, characters, bag, dailyState, top10Rank}

    C->>G: 4. START_MATCH_REQ {matchType: 0/1}
    G->>CT: gRPC MatchJoin
    CT-->>G: START_MATCH_RESP
    Note over CT: 凑满6人或超时补齐机器人 -> 选低负载 room1 创建 MobaRoomActor
    CT->>R: gRPC CreateMatchRoom(6名玩家含机器人, randomSeed)
    R-->>CT: OK
    CT-->>G: 异步 PostGame(MATCH_SUCCESS_PUSH + NRoom)
    G-->>C: MATCH_SUCCESS_PUSH (进入 Map01 加载场景)

    loop 加载进度同步
        C->>G: BATTLE_PERCENT_REQ {percent}
        G->>R: PostRoom(PercentForward)
        R-->>G: PostGame(BATTLE_PERCENT_PUSH)
        G-->>C: BATTLE_PERCENT_PUSH (allUserLoadSuccess)
    end

    C->>G: BATTLE_START_READY_REQ
    G->>R: PostRoom(StartBattleReady)
    R-->>G: PostGame(BATTLE_START_PUSH)
    G-->>C: BATTLE_START_PUSH (开启 50ms 逻辑帧)

    loop 每 50ms (20fps) 锁步帧同步
        C->>G: BATTLE_FRAME_INPUT_REQ {opt, optValue1..4}
        G->>R: 异步 PostRoom(FrameInput)
        Note over R: MobaRoomActor 50ms Tick 汇总本帧输入
        R-->>G: 异步 PostGame(BATTLE_FRAME_PUSH)
        G-->>C: BATTLE_FRAME_PUSH (ResponseManager 直接喂入 BattleData)
    end

    C->>G: BATTLE_GAME_OVER_REQ {summaryJson, detailJson}
    G->>R: CallRoom(ReportGameOver)
    Note over R: 共识校验通过 -> 落库 db_history_record -> 通知 PlayerActor 发奖/更新任务与榜单
    R-->>G: PostGame(BATTLE_SETTLE_PUSH)
    G-->>C: BATTLE_SETTLE_PUSH (打开 UIGameOver)
```

---

## 5. 存量清理与目标仓库目录规划

### 5.1 需清理替换的既有 510K 存量目录

| 存量路径 | 处理方式 |
| --- | --- |
| `client/`（原 Vue 3 510K 前端） | **整体替换为升级至 Cocos Creator 3.8.8 的 MOBA 工程**（保留原 MOBA 的 `assets/Map01`、`assets/Sound`、`assets/UI`、`assets/resources`、`assets/Scenes`、`settings` 等美术/音频/场景资源，升级引擎配置并重写 `assets/Scripts`） |
| `protobuf/client/poker510k.proto`、`lobby.proto`、`room_chat.proto` 等 510K 业务 proto | 替换为 MOBA 领域 proto（保留 `common.proto` 的 `ClientMsg` 封包框架与 `error.proto` 基础错误码） |
| `excel/Excels/*510K*.xlsx`（6 张 510K 表） | 替换为 MOBA 10 张数值表 + `MapDefine` |
| `server/common/db/poker510k/`、`server/room/modules/poker510k/`、`server/game/modules/lobby/`、`server/game/modules/roomproxy/`、`server/insight/modules/roomops/` 等 510K 专属逻辑 | 替换为 MOBA 对应领域模块，**严禁破坏** `server/common/{actor,clock,config,configcenter,crypto,datastructure,di,etcd,id,lifecycle,logging,mongo,netcodec,rpc,util}` 框架底座 |

### 5.2 改造后目标目录结构总览

```text
SimpleGoActor_Houzi_Moba/
├── newbiz/                           # 本次改造审核方案文档（01~04）
├── client/                           # Cocos Creator 3.8.8 MOBA 客户端（替换原 Vue 工程）
│   ├── assets/
│   │   ├── Proto/                    # pbjs/pbts 导出的 clientProto.js & .d.ts
│   │   ├── Scenes/                   # Preload.scene / UIMain.scene / Map01.scene
│   │   ├── resources/                # 3D 模型、特效、地图、UI Prefabs（已剥离脚本挂载）
│   │   └── Scripts/
│   │       ├── Main.ts               # 全局入口（对标 StudyOrleans Main.cs）
│   │       ├── ClientCore/           # 通用客户端框架层（对标 StudyOrleans OrleansClient/）
│   │       │   ├── Singleton.ts
│   │       │   ├── BaseUI.ts
│   │       │   ├── UIManager.ts
│   │       │   ├── ResourceLoader.ts
│   │       │   ├── Network/          # HttpManager / WebSocketManager / CryptClientCodec / ProtoManager
│   │       │   └── UI/               # UIOrderConst / ToastManager / ToastUI / WaitingUIManager / WaitingBoxUIManager
│   │       ├── Config/               # Luban 导出 TS 代码与 JSON 加载器
│   │       └── Game/                 # MOBA 业务层（对标 StudyOrleans Game/）
│   │           ├── Event/            # EventManager / EventType / IEventData / IProcessEvent / Impl/*
│   │           ├── Network/          # NetManager / IProcessNet / ResponseManager / ServerDataManager
│   │           ├── Helper/           # LoginHelper / HeroHelper / BagShopHelper / AuctionHelper / SocialHelper / RoomMatchHelper / BattleHelper / ActivityHelper
│   │           ├── Model/            # UserModel / HeroModel / BagModel / RoomModel / BattleModel / SocialModel / RankModel / AuctionModel
│   │           ├── UI/               # 全部 UI 界面（继承 BaseUI，动态 addComponent + 路径 find）
│   │           └── Battle/           # 3D 帧同步战斗内核（保留定点数/AI/技能/Buff/碰撞模拟引擎）
│   └── package.json                  # Cocos 3.8.8 + protobufjs + decimal.js + 加密库
├── protobuf/
│   ├── client/                       # msgId.proto / error.proto / common.proto / login.proto / hero.proto / item.proto / auction.proto / social.proto / room_match.proto / battle.proto / activity.proto
│   ├── rpc/                          # actor_internal.proto / center_rpc.proto / game_rpc.proto / room_rpc.proto / runtime_rpc.proto
│   └── 导出协议.bat                   # 一键导出 Go pb + Cocos client/assets/Proto
├── excel/
│   ├── Excels/                       # 10 张 MOBA Excel + MapDefine + __tables__/__beans__/__enums__
│   ├── luban.conf
│   └── 导出配置.bat                   # 一键导出 Go server/common/xls + Cocos client/assets/Scripts/Config
├── server/
│   ├── common/                       # 完整复用框架底座 + 新增 common/db/moba + common/xls
│   ├── portal/                       # 极简登录入口（账号直登 + 公告 + 健康检查）
│   ├── game/                         # Session / Account / Player(英雄/背包/商城/强化/活跃/关注) / Proxy(Room/Center)
│   ├── room/                         # MobaRoomActor（组队/加载/50ms帧同步/补帧/直播/战内聊/结算归档）
│   ├── center/                       # OnlineRoute / RoomDirectory / Match / Rank(Skiplist) / Auction / WorldChat / Robot
│   ├── insight/                      # MOBA 运维后端接口
│   └── insight_admin/                # MOBA 运维前端 Vue 3 SPA
└── deploy/                           # 9 容器 Docker Compose 一键编译测试与部署
```
