# SimpleGoActor · 3v3 帧同步 MOBA 全栈项目

<p align="center">
  <strong>基于 Go 1.27.5 无锁 MPSC 组合式 Actor 框架 &amp; Cocos Creator 3.8.8 3D 客户端 &amp; Vue 3 Insight 运维后台构建的分布式 3v3 MOBA 全栈项目</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Go-1.27.5-00ADD8?logo=go&logoColor=white" alt="Go 1.27.5" />
  <img src="https://img.shields.io/badge/Client-Cocos%20Creator%203.8.8%20(TS)-55C2E1" alt="Cocos Creator 3.8.8" />
  <img src="https://img.shields.io/badge/Admin-Vue%203%20%2B%20Element%20Plus-4FC08D?logo=vuedotjs&logoColor=white" alt="Vue 3 Admin" />
  <img src="https://img.shields.io/badge/RPC-gRPC%20%2B%20Protobuf-244C5A?logo=grpc&logoColor=white" alt="gRPC" />
  <img src="https://img.shields.io/badge/Discovery-etcd%20v3.5-419EDA?logo=etcd&logoColor=white" alt="etcd" />
  <img src="https://img.shields.io/badge/Database-MongoDB%205.0%20(Zero%20Redis)-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Config-Luban%204.11-F59E0B" alt="Luban" />
  <img src="https://img.shields.io/badge/Deploy-9--Container%20Docker%20Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" />
</p>

本项目基于 **Go 1.27.5 无锁 MPSC 邮箱组合式 Actor 模型 + 零 `init()` 依赖注入 + 5 类微服务节点（Portal / Game / Room / Center / Insight）+ 显式 Protobuf/gRPC + 单连接 RSA/AES 加密 WebSocket + etcd 服务发现与 Nacos 风格热更配置中心 + 二层逻辑分库 MongoDB（零 Redis）+ Luban 数值管线** 构建，配套 **Cocos Creator 3.8.8 单场景零 Prefab 挂脚本 3D MOBA 客户端** 与 **Vue 3 Insight 运维后台**，通过 **9 容器 Docker Compose** 一键完成单元测试、交叉编译与集群部署。

---

## 系统架构与节点拓扑

客户端全程仅维护 **1 条** 连接到 `game` 节点的 RSA-1024 + AES-128-ECB 加密 WebSocket 长连接；大厅交互、好友组队、3v3 匹配、50ms 帧同步战斗、断线补帧与直播观战均经 `game` 通过内网 gRPC 路由至 `center` 与纯内网的 `room` 节点，消除传统双连接（GameServer + BattleServer）的鉴权与断线重连状态割裂。

```mermaid
flowchart LR
    Client["Cocos Creator 3.8.8 客户端<br/>(单场景 Main.scene · 3D 帧同步)"] -->|1. HTTP POST /api/login| Portal["portal (:30000)"]
    Client -->|2. 单连接加密 WS<br/>RSA-1024 + AES-128-ECB| Game1["game1 (:30100)"]
    Client -->|2. 单连接加密 WS<br/>RSA-1024 + AES-128-ECB| Game2["game2 (:30101)"]

    Game1 -->|同步 gRPC 匹配/三榜/拍卖/路由/聊天| Center["center (:31300)"]
    Game2 -->|同步 gRPC 匹配/三榜/拍卖/路由/聊天| Center
    Game1 -->|同步/异步 gRPC 组队/帧输入/补帧/观战| Room1["room1 (:31400)"]
    Game2 -->|同步/异步 gRPC 组队/帧输入/补帧/观战| Room1
    Game1 -->|同步/异步 gRPC 组队/帧输入/补帧/观战| Room2["room2 (:31401)"]
    Game2 -->|同步/异步 gRPC 组队/帧输入/补帧/观战| Room2

    Room1 -.->|异步推送 50ms 帧/直播帧/结算| Game1
    Room1 -.->|异步推送 50ms 帧/直播帧/结算| Game2
    Room2 -.->|异步推送 50ms 帧/直播帧/结算| Game1
    Room2 -.->|异步推送 50ms 帧/直播帧/结算| Game2

    Admin["Insight 运维后台 (:30500)"] -->|JWT + gRPC 资产/强解/巡检/配置中心| Center
    Admin -->|在线资产推送 / 踢下线| Game1
    Admin -->|查看阵容 / 强解对局| Room1

    Center --- DB[("MongoDB 5.0 二层分库<br/>simplegoactor_moba<br/>simplegoactor_insight")]
    Game1 --- DB
    Room1 --- DB
    Admin --- Etcd[("etcd v3.5<br/>服务发现 & 配置中心")]
```

### 9 容器集群端口与职责一览

默认宿主机端口相对容器内端口采用 `+10000` 偏移（`RPC_CONFIG_PORT_OFFSET=10000`）：

| 容器服务 | 启动参数 | 宿主机对外端口 | 宿主机 RPC 端口 | 授权 MongoDB 分库 | 核心职责与承载 Actor |
| --- | --- | :---: | :---: | --- | --- |
| `portal` | `--kind=portal --id=1` | HTTP `30000` | `31000` | `simplegoactor_moba` | 极简登录与公告入口：`GET /health`、`POST /api/login`（账号直登、签发短期 HMAC Token 并按负载分配低负载 Game WS 地址）、`GET /api/bulletins` |
| `game1` ~ `game2` | `--kind=game --id=1..2` | WS `30100`~`30101` | `31200`~`31201` | `simplegoactor_moba` | 水平可扩展接入与玩家领域服：`SessionActor`、`AccountActor`、`PlayerActor`；集中绑定 46 个独立客户端请求处理器，覆盖英雄、商城背包、拍卖代理、社交聊天、组队匹配、战斗/观战转发与活跃运营 |
| `room1` ~ `room2` | `--kind=room --id=1..2` | 纯内网 | `31400`~`31401` | `simplegoactor_moba` | 独立 3v3 MOBA 房间服：每个房间独占 1 个无锁 `MobaRoomActor`，统一承载好友组队、加载进度同步、50ms（20fps）漂移补偿帧同步广播、分帧补帧（`RepairFrame`）、1s 周期批量直播观战推流、战内聊与共识结算归档 |
| `center` | `--kind=center --id=1` | 纯内网 | `31300` | `simplegoactor_moba` | 全局协调与无 Redis 公共业务服：承载 6 大单写者 Actor —— `RoomDirectoryActor`（全局房号分配与负载调度）、`OnlineRouteActor`（全服在线路由与跨 Game 顶号仲裁）、`MatchActor`（3v3 匹配池与超时机器人补位）、`RankActor`（内存泛型跳表 `O(log N)` 三榜）、`AuctionActor`（持久化拍卖大厅与原路退币）、`WorldChatActor`（全服综合/跨节点私聊与离线消息） |
| `insight` | `--kind=insight --id=1` | HTTP `30500` | `31500` | `simplegoactor_moba` + `simplegoactor_insight` | 运维后台与前端 SPA（Vue 3 + Element Plus）：活跃房间监控与强解、3v3 战绩/拍卖行/三榜巡检、玩家查档与金币/道具实时增减（带幂等流水 `db_asset_ledger`）、公告/封禁/白名单、集群节点与 Actor 指标监控、分布式逻辑时钟控制、Nacos 风格配置中心（版本历史与回滚）、Etcd 键值树浏览、审计日志与 GM RBAC |
| `etcd` | v3.5.17 | `42379` | — | — | 服务发现、健康租约（Lease/Watch）与动态配置中心底层存储 |
| `mongodb` | 5.0.14 | `47017` | — | 二层分库 | `simplegoactor_moba`（13 个业务集合）+ `simplegoactor_insight`（6 个运维集合），零 Redis |

---

## 核心玩法与工程亮点

### 1. 完整 3v3 MOBA 九大业务体系
- **账号与玩家档案**：账号输入即登录（新号自动建档并赠送 5000 初始金币与战士英雄），支持修改昵称/头像/性别、跨节点顶号踢下线与状态增量推送。
- **英雄与 8 维属性养成**：内置 3 大英雄（战士·乌瑞恩 / 法师·艾格文 / 射手·风行者）及小兵、防御塔、水晶与炎魔龙 Boss；支持英雄解锁、出战切换、查看他人英雄详情与消耗宝石/防降级魔符的 8 维属性强化。
- **商城与 60 格背包**：商城购买道具（1:1 消耗金币同步累加活跃值）、背包物品出售与竞技道具装配。
- **持久化拍卖行**：支持道具挂拍、加价竞拍、12 小时超时自动结算与流拍退还；所有拍单实时落库 `db_auction_item`，新出价原子触发退还前出价者金币（在线直推 `PlayerActor`，离线落 `db_pending_asset` 待领账本）。
- **社交关注与多频道聊天**：支持关注/取关、粉丝数统计、按直播中/在线/离线筛选关注列表、昵称模糊搜索与状态实时推送；聊天统一覆盖综合、私聊（含离线私聊）、组队房间、战斗内与直播弹幕五大频道。
- **好友组队与 3v3 匹配**：支持好友开房、阵营邀请/审批入房/踢人、单人普通/排位匹配及组队房补位匹配，按战力均衡分队并在超时后自动补位机器人；支持断线重连一键恢复进行中对局。
- **50ms（20fps）确定性帧同步战斗**：客户端使用 `decimal.js` 与基于房号种子的 `DeterministicRng` 驱动确定性 3D 战斗世界，支持加载进度握手、落后加速追帧、断线分批补帧（`BATTLE_REPAIR_FRAME_REQ`）与客户端共识结算入库。
- **直播观战系统**：可一键进入在线对局玩家的直播视角，由 `MobaRoomActor` 按 1 秒周期批量推送历史/实时逻辑帧，同步统计直播间观众数与战内弹幕数据。
- **活跃运营、三榜与历史战绩**：每日 3 档免费金币、七日签到与补签（支持双倍）、幸运抽奖、每日/每周活跃度任务宝箱、分享奖励、全服跳表三榜（活跃榜 / 战力榜 / 战绩榜）以及个人历史战绩列表与单局完整详情。

### 2. 服务端架构特性
- **无锁 MPSC 组合式 Actor 运行时**：基于 Dmitry Vyukov MPSC 无锁队列实现无界邮箱 `UnboundedMailbox[T]`，单写者 Actor 串行消费，业务领域层零互斥锁。
- **零 `init()` 依赖注入与启动布线单测**：所有服务与 46 个独立客户端协议处理器（一协议一文件）均通过 `common/di` 显式装配，并由 `server/server/wiring_test.go` 在启动构建阶段自动校验 5 类节点零遗漏。
- **单连接 RSA/AES 全帧加密网关**：客户端首帧生成 RSA-1024 密钥对并发送 X.509 SPKI DER 公钥，服务端回传加密后的 16 字节会话密钥，后续全部业务帧采用 `AES-128-ECB/PKCS5Padding` + `varint32` 分帧传输。
- **零 Redis 架构与严格数据隔离**：全服匹配队列、跳表排行榜、拍卖大厅与在线路由均驻留于 `Center` 单写者 Actor 内存并直落 MongoDB；`MongoService` 按节点角色严格限制可访问的库与集合边界。

### 3. Cocos Creator 3.8.8 客户端架构特性
- **单场景与零 Prefab 挂脚本规范**：全工程仅保留 1 个极简 [`Main.scene`](./client/assets/Scenes/Main.scene)，彻底杜绝 Cocos 脚本 UUID 变化导致的 Prefab 丢脚本问题；所有界面（登录、大厅、英雄、商城、背包、拍卖、社交、聊天、排行、战绩、结算等）与 3D 战斗场景均由 `UIManager` 与 `BattleSceneBootstrap` 动态实例化并 `addComponent` 绑定。
- **清晰的分层框架**：`ClientCore`（UI 层级管理、Toast/Waiting、资源加载、HTTP/加密 WS/Protobuf 编解码）与 `Game`（事件中心、网络响应分发、数据模型、业务 Helper、3D 战斗引擎与 HUD）解耦。
- **完备的 3D 战斗 HUD 与键鼠/触控操作**：支持 3D 实时投影头顶血条与阵营名牌、飘字伤害/治疗、横版小地图、360° 虚拟摇杆 + `WASD`/方向键移动、真实技能图标与 CD 倒计时（点击或快捷键 `J`/`K`/`L`/`Space` 释放技能，`1` 使用竞技道具）。

---

## 目录结构

```text
SimpleGoActor_Houzi_Moba/
├── server/                      # Go 1.27.5 分布式游戏服务端（单一可执行文件 gameserver）
│   ├── server/                  # 主入口 main.go、启动汇总与全节点 DI 布线测试
│   ├── common/                  # 公共底座：actor/di/etcd/mongo/rpc/crypto/netcodec/skiplist/xls/proto
│   ├── portal/                  # 入口服：登录签票、Game WS 分配、公开公告与健康探针
│   ├── game/                    # 接入与玩家服：Session/Account/Player Actor 及 7 大业务模块（46 协议处理器）
│   ├── room/                    # 独立 MOBA 房间服：MobaRoomActor（组队、50ms 帧同步、补帧、直播、结算）
│   ├── center/                  # 中心协调服：房号目录、在线路由、3v3 匹配、跳表三榜、拍卖行、世界聊天
│   ├── insight/                 # 运维后台 Go API 服务与 SPA 静态托管
│   ├── insight_admin/           # Insight 运维后台前端工程（Vue 3 + TS + Element Plus + Vite）
│   └── config/                  # 本地引导配置与 Luban 导出的服务端 JSON 数值表
├── client/                      # Cocos Creator 3.8.8 3D MOBA 客户端（TypeScript）
│   ├── assets/Scenes/           # 唯一入口场景 Main.scene
│   ├── assets/Scripts/          # ClientCore / Config(Luban TS) / Game(Battle/Event/Helper/Network/UI)
│   ├── assets/Proto/            # protobufjs 生成的静态协议与类型定义
│   └── assets/resources/        # 3D 地图、英雄/防御塔/Boss 模型、特效、音效、UI 与 Luban 客户端 JSON
├── protobuf/                    # Protobuf 协议源定义（client/*.proto + rpc/*.proto）与一键导出脚本
├── excel/                       # Luban 策划表（11 张 MOBA Excel）与 Go/TS 双端一键导出脚本
├── deploy/                      # 9 容器 Docker Compose 编排、环境变量与一键启停脚本
└── newbiz/                      # MOBA 架构改造与详细设计文档（01 ~ 04）
```

---

## 快速启动

### 环境要求
- **服务端一键运行**：仅需安装 **Docker Desktop**（宿主机无需安装 Go；`deploy\start.bat` 会在容器内自动运行 `go vet`、全部单元测试并静态编译 Linux 二进制）。
- **客户端预览调试**：安装 **Cocos Creator 3.8.8** 与 Node.js（用于安装 `client/` 下 `decimal.js` / `node-forge` / `protobufjs` 依赖）。
- **可选（修改策划表时）**：安装 `.NET 8 SDK/Runtime` 以运行 Luban 导出脚本。

### 1. 一键测试、编译并启动 9 容器集群

```bat
deploy\start.bat
```

常用参数：
- `deploy\start.bat --rebuild-admin`：强制重新构建 Insight 运维后台 Vue 3 静态产物。
- `deploy\start.bat --no-pause`：非交互静默执行，适合脚本或 CI 调用。

启动完成后可访问：
- **Portal 健康检查**：`http://127.0.0.1:30000/health`
- **Insight 运维后台**：`http://127.0.0.1:30500`（默认超级管理员账号 `admin` / 密码 `admin123`）

### 2. 启动 Cocos Creator 3.8.8 客户端

首次运行先安装客户端依赖（可选执行 TypeScript 类型检查）：

```bat
cd client
npm install
npm run typecheck
```

使用 **Cocos Creator 3.8.8** 打开 `client` 目录，加载 [`Main.scene`](./client/assets/Scenes/Main.scene) 并点击预览：
1. 输入任意账号即可直登（自动创角并赠送 5000 金币与默认战士英雄），客户端会自动向 Portal 获取登录票据并建立 RSA/AES 加密 WebSocket 连接。
2. 点击 **开始匹配** 或创建好友组队房即可开战（超时自动补位机器人，也支持开启多个浏览器预览标签页跨节点联机或互相关注后进入直播观战）。
3. 局内操作：左下角虚拟摇杆或 `WASD` / 方向键移动，右下角技能按钮或 `J` / `K` / `L` / `Space` 释放普攻与技能，`1` 键触发已装配的竞技道具。

### 3. 常用开发与运维脚本

| 操作 | 命令 / 脚本 | 说明 |
| --- | --- | --- |
| 一键启动集群 | `deploy\start.bat` | 容器内执行 `go vet`、`go test`、Linux 静态编译，并拉起全部 9 个容器 |
| 优雅停止集群 | `deploy\stop.bat` | 按业务依赖逆序优雅停服（insight/portal -> game/room -> center -> mongodb/etcd） |
| 导出 Protobuf 协议 | `protobuf\导出协议.bat` | Docker 内生成 Go `clientpb`/`rpcpb`，同时生成 Cocos 前端 `clientProtoRaw.mjs`/`.d.mts` |
| 导出 Luban 策划表 | `excel\导出配置.bat` | 一键将 11 张 MOBA Excel 同时导出为 Go 强类型代码/JSON 与 Cocos TS 代码/JSON |
| 构建 Insight 前端 | `server\insight_admin\build.bat` | 构建 Vue 3 运维后台并同步至 `deploy\data\insight\admin_dist`（无本机 npm 时自动用 Docker 构建） |

---

## 设计文档

详细架构改造背景、Actor 领域模型、协议存储规范、Cocos 客户端重构准则及 Luban/Insight 落地方案，请查阅 `newbiz/` 目录下的专题设计文档：

- [01_MOBA框架改造总设计.md](./newbiz/01_MOBA框架改造总设计.md)
- [02_服务端Actor与协议存储设计.md](./newbiz/02_服务端Actor与协议存储设计.md)
- [03_Cocos客户端重构设计_参考StudyOrleans.md](./newbiz/03_Cocos客户端重构设计_参考StudyOrleans.md)
- [04_Luban配置表_Insight运维与实施路线图.md](./newbiz/04_Luban配置表_Insight运维与实施路线图.md)
