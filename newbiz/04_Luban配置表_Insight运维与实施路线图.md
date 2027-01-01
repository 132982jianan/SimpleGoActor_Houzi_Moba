# 04 Luban 4.11.0 数值管线、Insight 运维后台与分阶段实施路线图

> **文档定位**：本文档定义 MOBA 10 张 Excel 策划表（及地图配置）迁入 Luban 4.11.0 统一导出管线的详细结构、`protobuf/导出协议.bat` 对 Cocos 3.8.8 的适配、`Insight` 运维后台 MOBA 专属能力设计、9 容器 Docker 部署配置调整，以及可供后续逐步编码落地的分阶段实施路线图与验收门禁。

---

## 1. Luban 4.11.0 数值配置表迁移设计

### 1.1 原版 MOBA 策划表 -> Luban 表结构映射

清理原仓库 `excel/Excels/` 中全部 6 张 510K 棋牌配置表，将原 `moba-wangzhe-store/Excel/Tables/` 的 10 张 Excel 表（另补齐 `MapDefine.xlsx`）统一改造为 Luban 4.11.0 规范表，在 `__tables__.xlsx`、`__beans__.xlsx`、`__enums__.xlsx` 中声明 `groups`（`s`=Go 服务端，`c`=Cocos 客户端）：

| Luban 表名 | 来源表 | 分组（s/c） | 模式（map/singleton） | 主键与核心用途 |
| --- | --- | :---: | :---: | --- |
| `TbGameConfig` | `GameConfig.xlsx` | `c,s` | `singleton` | 全局核心常量：`BagMaxGridCount(60)`、`MaxMatchTime(120)`、`TqEndMatchTime(5)`、`PaiWeiTqEndMatchTime(30)`、`MatchNum(6)`、`PVPMatchNum(6)`、`LiveIntervalForwardTime(1)`、`overNum(2)`、`gameOverMs(60)`、`FreeCoin1~3`、`SignInDay1~8`、`DrawList`、`accountExpQuota`、`gameOverMaxWaitResultTime`、`dieWaitTime` 等 |
| `TbCharacterDefine` | `CharacterDefine.xlsx` | `c,s` | `map(id)` | 英雄/怪物/小兵/防御塔/水晶基础属性（`ATT/DEF/HP/CRI/RESU/Speed/cd/HUIHP/UnlockCoin`、模型/头像资源路径、碰撞形状与半径） |
| `TbAddAttrDefine` | `AddAttrDefine.xlsx` | `c,s` | `map(id)` | 宝石/魔符强化区间 `Range[min,max]`、成功率 `Probability`、强化类型 `AddAttrType(GEM/SPAR)` |
| `TbItemDefine` | `ItemDefine.xlsx` | `c,s` | `map(id)` | 道具配置（竞技道具/强化宝石/魔符/消耗品、售价 `Price`、回收价 `SellPrice`、叠加上限、CD、关联 `Buff` 列表） |
| `TbShopDefine` | `ShopDefine.xlsx` | `c,s` | `map(id)` | 商城页签（1=宝石、2=竞技、3=其他）及开启状态 |
| `TbShopItemDefine` | `ShopItemDefine.xlsx` | `c,s` | `list` / 联合键 `(shopId, itemId)` | 商店货架与单次购买数量、上下架状态 |
| `TbSettlementRewardsDefine` | `SettlementRewardsDefine.xlsx` | `c,s` | `map(id)` | 击杀公告怪/野怪/小兵的经验与掉落道具列表 |
| `TbSkillDefine` | `SkillDefine.xlsx` | `c`（主用） | 联合键 `(characterId, skillId)` | 技能多段连招、前摇/施法/CD、扇形/直线/圆形范围、命中帧数组 `HitTimes`、动画与特效配置 |
| `TbBuffDefine` | `BuffDefine.xlsx` | `c`（主用） | `map(id)` | Buff 触发时机、持续时间、眩晕/沉默/冰冻/加速/攻防倍率加成 |
| `TbSpawnRuleDefine` | `SpawnRuleDefine.xlsx` | `c`（主用） | `map(id)` | 地图刷怪/刷兵/刷 Boss 规则与刷新周期 |
| `TbMapDefine` | `MapDefine.txt` 转 `.xlsx` | `c,s` | `map(id)` | 地图元数据（`MapId`、对局时长上限 `LimitTime`） |

### 1.2 导出脚本与双端加载改造

1. **`excel/导出配置.bat` 路径调整**：
   - Go 服务端输出路径保持不变：
     - JSON：`server/config/json/*.json`（嵌入 `server/config/embed.go` 并支持热加载）
     - Code：`server/common/xls/*.go`
   - 客户端输出路径改为面向 Cocos Creator 3.8.8：
     - JSON：`client/assets/resources/Config/Json/*.json`（由 `ResourceLoader` 通过 `resources.loadDir('Config/Json', JsonAsset)` 一次性加载进 Luban `Tables`）
     - TS Code：`client/assets/Scripts/Config/Gen/schema.ts`
   - 配套编写 `client/assets/Scripts/Config/ConfigManager.ts`（`Singleton`，在 `Main.ts` 启动期异步初始化，向 `Game/Battle` 提供兼容读取接口）。
2. **`protobuf/导出协议.bat` 路径调整**：
   - Go 端继续通过 Docker 内 `protoc` 生成 `server/common/proto/clientpb/*.pb.go` 与 `rpcpb/*.pb.go`；
   - 客户端输出改为指向 Cocos 3.8.8：`client/assets/Proto/clientProto.js`（`-t static-module -w es6 --keep-case`）与 `client/assets/Proto/clientProto.d.ts`，确保在 Cocos Creator 3.8.8 ESM 环境中开箱即用。

---

## 2. `Insight` 运维后台（`server/insight` + `server/insight_admin`）MOBA 适配设计

完整保留 `Insight` 既有的安全底座（JWT + Session 鉴权、超级管理员/审计日志、Nacos 风格配置中心、Etcd 键值浏览、5 类节点健康与 Actor 负载监控、公告/封禁/白名单管理），将 510K 房卡与牌桌模块全面替换为 MOBA 运维模块：

| 后台菜单模块 | 原 510K 功能 | 改造后 MOBA 功能 | 对应后端 gRPC / Mongo 依赖 |
| --- | --- | --- | --- |
| 仪表盘与节点监控 | 5 类节点健康与 Actor 数 | 保留并新增 MOBA 实时核心指标：全服在线人数、匹配池等待人数、活跃组队/战斗房间数、当前观战直播总人数 | `Center / Room / Game` 监控 RPC + etcd |
| 玩家查档与资产管理 | 查档 + 房卡充扣 + `db_card_log` | 查档（账号/昵称/ID 模糊查）、查看全部已解锁英雄与 8 维强化详情、查看背包与统计战绩；支持**金币实时充扣、发放/扣除道具、解锁英雄**，全部经 `PlayerActor` 幂等落库并记录 `db_asset_ledger` 审计流水 | `GameRpc.AdminModifyPlayerAsset` + `db_player` / `db_asset_ledger` |
| 活跃房间与战斗监控 | 510K 牌桌查看与强解 | 列表展示全服活跃组队房与进行中 3v3 对局（房间号、所在 `room` 节点、状态、红蓝双方阵容/机器人标记、实时比分、当前帧号、观战人数）；支持**一键强解异常对局** | `Center.RoomDirectoryActor` + `Room.ForceDissolveRoom` |
| 历史战绩与对局详情 | 510K 大局/小局战绩 | 按玩家 ID 或 `battleId` 检索历史 3v3 对局记录，展开 6 名玩家完整 KDA、英雄、评分、MVP、胜负与时长 | MongoDB `db_history_record` |
| 拍卖行与排行榜巡检 | 新增 | 查看当前全服在拍拍品（卖家、道具、数量、现价、出价人、剩余时间）并支持运维强制下架退回；实时查看活跃/战力/战绩三榜 Top100 并支持手动触发重算 | `Center.AuctionActor` / `Center.RankActor` |
| 公告 / 封禁 / 白名单 | 原有保留 | 跑马灯/登录公告管理、玩家封禁（实时踢下线）、登录白名单 | `simplegoactor_insight` + `OnlineRouteActor` |
| 配置中心 & Etcd 浏览 | 原有保留 | Nacos 风格动态热更（匹配超时、日志等级 `slog.LevelVar`、开关参数等）与 Etcd 可视化管理 | `common/configcenter` + etcd |

---

## 3. Docker 编排与配置文件适配

1. **`server/config/mongo.yml`**：将业务分库名由 `simplegoactor_510k` 更新为 `simplegoactor_moba`，运维分库维持 `simplegoactor_insight`；零 Redis 配置。
2. **`server/config/net.yml` & `deploy/docker-compose.yml`**：
   - 完整保持 9 容器拓扑（`etcd`、`mongodb`、`portal`、`game1`、`game2`、`room1`、`room2`、`center`、`insight`）与宿主机 `+10000` 端口映射，宿主机无需安装 Go 或 Redis，一键 `deploy\start.bat` 完成编译、单测、镜像构建与集群拉起。
3. **DI 装配与路由零遗漏门禁**：
   - 保留并更新 `server/server/wiring_test.go`（`TestAllNodeKindsDIWiring`），强制校验 5 类节点的全部 DI 单例依赖注入零缺失、以及 `game` 节点全部奇数 `MsgId` 协议处理器 100% 绑定。

---

## 4. 分阶段实施路线图与验收标准

待本方案 4 份文档审核通过后，按以下 7 个清晰里程碑有序落地，每阶段均带可独立验证的验收门禁：

| 阶段 | 里程碑目标 | 关键交付物 | 验收门禁 |
| :---: | --- | --- | --- |
| **Phase 1A（当前已完成待审）** | **全量 Protobuf 协议定义与功能清单确认** | 1. 清理 510K 业务 `.proto`，编写全部 11 份 MOBA 客户端协议（`protobuf/client/*.proto`）与 4 份内部 RPC 协议（`protobuf/rpc/*.proto`）<br/>2. 逐模块审阅协议对应的完整功能边界 | 所有 `.proto` 语法/导入/号段零冲突，业务功能全覆盖并通过审核 |
| **Phase 1B** | **存量清理、协议导出与 Luban 4.11.0 配置表基线** | 1. 清理 510K 服务端业务、Excel 与 Vue `client/`<br/>2. 适配并跑通 `protobuf/导出协议.bat`（导出 Go `clientpb/rpcpb` 与 Cocos `clientProto.js/.d.ts`）<br/>3. 10 张 MOBA Excel + `MapDefine` 迁入 Luban 4.11.0 并跑通 `excel/导出配置.bat` | Go `clientpb/rpcpb`、Go `common/xls`、Cocos `clientProto.js/.d.ts`、Cocos Luban TS/JSON 全部一次导出零报错 |
| **Phase 2** | **服务端基础链路（Portal + Game 登录与个人养成）** | 1. `portal` 账号直登 `/api/login`（无微信）<br/>2. `game` 的 `SessionActor` / `AccountActor` / `PlayerActor`（自动建档、昵称头像、英雄解锁/切换/详情/8 维强化、商城购买、背包出售、免费金币/签到/抽奖/任务宝箱/分享、关注、历史战绩查询）<br/>3. `db_player` / `db_follow` / `db_asset_ledger` MongoDB 仓储与单测 | 编写 Go 单元测试覆盖自动创角、8 维强化、任务 `nowNum >= needNum` 修复、幂等账本流水与 `TestAllNodeKindsDIWiring` 全绿 |
| **Phase 3** | **Center 全局公共 Actor（零 Redis 全量替代）** | 1. `OnlineRouteActor`（在线路由/跨 Game 顶号/粉丝在线推送）<br/>2. `RoomDirectoryActor`（房间目录与 Room 负载调度）<br/>3. `MatchActor`（普通/排位/房间匹配、战力分队、机器人池补位）<br/>4. `RankActor`（跳表三榜）、`AuctionActor`（持久化+自动退币+12h 结算）、`WorldChatActor`（综合/私聊+离线存储） | 单元测试覆盖拍卖退币/重启恢复、跳表三榜排序、匹配战力分队与超时补机器人全绿 |
| **Phase 4** | **Room 节点 `MobaRoomActor`（组队 + 50ms 帧同步 + 直播 + 结算）** | 1. 好友组队（开房/邀请/申请入房/踢人/退房/房内聊）<br/>2. 战斗加载进度同步 + 50ms 漂移补偿帧驱动 + 按 `gameNodeId` 聚合异步推帧<br/>3. 分帧补帧（断线重连切换 Game 节点无损恢复）<br/>4. 直播观战（1s 批量直播帧 + 观看人数 + 弹幕统计）<br/>5. 共识结算、落库 `db_history_record` 与异步回调 `PlayerActor` 发奖 | Go 并发压测与集成测试验证：跨 `game1/game2` 6 人对局 50ms 帧广播、中途断线切 `game` 重连补帧、直播追帧与共识结算 100% 通过 |
| **Phase 5** | **Cocos Creator 3.8.8 升级 + StudyOrleans 底座重构 + Prefab 去脚本化** | 1. 迁移原 MOBA 美术/场景/音效/3D 资产至 `client/` 并升级至 **Cocos Creator 3.8.8**<br/>2. 运行自动化工具剥离全部 27 个 UI Prefab 与子项 Prefab 的脚本挂载，输出节点路径清单<br/>3. 完整实现 `ClientCore/`（`UIManager`/`BaseUI`/`UIOrderConst`/`ToastManager`/`WaitingUIManager`/`WaitingBoxUIManager`/`ResourceLoader`/`HttpManager`/`WebSocketManager`/`CryptClientCodec`/`ProtoManager`）与 `Game/{Event,Network,Model,Helper}` | Cocos 3.8.8 打开工程零脚本丢失警告；客户端成功走 Portal 登录 + RSA/AES 加密 WS 握手 + 收到 `PLAYER_LOGIN_RESP` 打开主大厅 |
| **Phase 6** | **Cocos 全量业务 UI 重构与 3D 战斗内核联调** | 1. 按 `BaseUI + IProcessNet + IProcessEvent` + 路径 `find` 重构全部大厅业务 UI（登录/主界面/英雄/详情/商店/强化/背包/商城/拍卖/排行/关注/聊天/邀请/组队/匹配/签到/抽奖/免费金币/历史战绩/设置）<br/>2. 衔接 `Game/Battle/` 3D 定点数帧同步内核、战斗 HUD、小地图、加载页、重连补帧页、直播观战页与结算页 `UIGameOver` | 端到端全链路实测：单人秒匹 5 机器人打完一整局 3v3 推水晶结算入库；双浏览器标签页分别连 `game1/game2` 组队开战、中途刷新浏览器断线补帧、第三标签页进入直播观战发弹幕全部流畅跑通 |
| **Phase 7** | **Insight MOBA 运维后台 + Docker 全量验收** | 1. 改造 `server/insight` 与 `server/insight_admin` 适配 MOBA 全部运维菜单<br/>2. 跑通 `deploy\start.bat` 9 容器纯 Docker 一键编译、全量单测与集群拉起 | 9 容器健康运行，Insight 后台查档改金币/发道具实时生效、强解对局实时生效、配置中心热更新生效，全仓单测与构建零告警 |

---

## 5. 待审核确认清单

请审阅 `newbiz/` 下 4 份方案文档，重点确认以下几点是否符合预期：
1. **业务范围与清理策略**：是否认可彻底替换 510K 业务与 Vue 客户端，全量迁移 MOBA 9 大模块且移除微信/QQ 第三方登录（账号输入直登）？
2. **单加密 WS + 统一 `MobaRoomActor`**：帧同步与直播帧走单加密 WS 经 `game` 聚合 gRPC 转发至 `room` 的方案是否认可？
3. **Cocos Creator 3.8.8 + StudyOrleans 风格 + 零 Prefab 挂脚本**：`ClientCore` / `Game` 分层、动态 `addComponent` + 路径 `find` 绑定及高频帧同步直写 `BattleFrameBuffer` 的边界划分是否认可？
4. **Luban 4.11.0 与 Insight 运维后台范围**：10 张表 Luban 化与 MOBA 运维面板规划是否需要增删项？

审核确认后，我即可按 **Phase 1 -> Phase 7** 逐步开始编码落地！
