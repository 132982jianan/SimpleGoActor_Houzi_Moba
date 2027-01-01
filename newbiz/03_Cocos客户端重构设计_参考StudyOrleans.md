# 03 Cocos Creator 3.8.8 客户端重构设计（全面参考 StudyOrleans 风格）

> **文档定位**：本文档规定如何将原 `moba-wangzhe-store` 的 Cocos Creator 3.8.2 客户端**升级至 Cocos Creator 3.8.8**，彻底清理微信小游戏/UDP/第三方登录以及原版散乱的 `Services`、`MessageDispatch` 与旧 `UIManager`，**严格对标 `StudyOrleans/UnityClient` 的 UI 管理框架、事件系统、网络消息系统代码风格**进行 TypeScript 重构，并贯彻 **“严禁 Prefab 挂脚本，动态 `addComponent` + 路径 `find` 绑定”** 的工程规范。

---

## 1. Cocos Creator 3.8.2 -> 3.8.8 升级方案

### 1.1 升级范围与配置变更

| 升级项 | 原版（3.8.2） | 目标（3.8.8） | 处理说明 |
| --- | --- | --- | --- |
| `client/package.json` | `"creator": { "version": "3.8.2" }` | `"creator": { "version": "3.8.8" }` | 同步移除无用的 `dgram`（微信 UDP 遗留），保留 `protobufjs`、`decimal.js`，新增纯 JS/TS 加密库（`node-forge` 或轻量纯 TS RSA/AES 模块） |
| `client/settings/v2/` | 3.8.2 工程配置 | 用 Cocos Creator 3.8.8 打开升级并提交规范化配置 | 统一 Web Desktop/Mobile 预览设置，移除 `wechatgame` 构建配置 |
| `client/tsconfig.json` | 3.8.2 默认 TS 配置 | 对齐 3.8.8 严格 TS 配置（`strictNullChecks` 渐进开启） | 统一 ESM 导入，保证 `clientProto.js`（`-w es6`）与 Luban 生成代码零警告编译 |
| 已弃用 API 巡检 | 旧 `loader` / `cc.find` 混用 | 全面迁移至 3.8.8 标准 `resources.load` / `assetManager` / `UITransform` / `Node.setSiblingIndex` | 在 `ResourceLoader` 统一封装资源加载与释放，业务层禁止散写旧加载 API |
| Shader / 3D 资产校验 | `DissolveEffect.ts`、`label-3d.ts`、`Map01.scene` | 在 3.8.8 中打开 `Preload.scene`、`UIMain.scene`、`Map01.scene` 验证材质、粒子、动画与阴影渲染 | 仅修正 3.8.8 引擎升级引入的材质/Effect 语法告警，保持原有 3D 视觉与手感 100% 一致 |

---

## 2. StudyOrleans UnityClient -> Cocos 3.8.8 代码风格全景映射

完整保留 `StudyOrleans/UnityClient` 清晰的 **两层分层结构**：
- **`ClientCore/`**（对应 `OrleansClient/`）：与具体游戏玩法无关的客户端基础框架（单例基类、UI 管理器、资源加载器、Toast/Waiting 通用弹框、HTTP/加密 WS/ProtoManager 底层）。
- **`Game/`**（对应 `Game/`）：MOBA 业务层（Event 事件中心、Network 响应分发与全局数据缓存、Model 领域模型、Helper 协议发送助手、UI 业务面板、Battle 3D 帧同步内核）。

| StudyOrleans UnityClient (C#) | Cocos Creator 3.8.8 (TypeScript) | 核心职责与适配要点 |
| --- | --- | --- |
| `Main.cs` | `Scripts/Main.ts` | 挂载在入口根节点的唯一启动脚本：`onLoad()` 初始化 `ResponseManager`、`UIManager(uiRoot)`、`ToastManager(uiRoot)`、`ConfigManager`；`start()` 打开 `LoginUI` |
| `Singleton<T>` / `MonoSingleton<T>` | `ClientCore/Singleton.ts` | 统一提供 `static get Instance()` 懒加载单例；需帧驱动/协程的管理器通过 `director.getScheduler()` 或挂载在常驻节点 `Main` 上 |
| `OrleansClient/UIManager.cs` | `ClientCore/UIManager.ts` | `showWindow<T>(ctor, order?)` / `showWindowAsync<T>(ctor, order?)` / `hideWindow<T>(ctor)` / `hideSelfWindow(baseUI)` / `hideAllWindow()`；**实例化 Prefab 后动态 `node.addComponent(ctor)`**，按 `order` / `seqIndex` 排序层级 |
| `OrleansClient/BaseUI.cs` | `ClientCore/BaseUI.ts` | 继承 `Component`，提供 `cover` 节点快捷访问与 `findNode(path)` / `findComp(path, comp)` / `bindClick(path, fn)` 路径绑定工具，封装 `onShow(args?)`、`onHide()` 生命周期 |
| `OrleansClient/ResourceLoader.cs` | `ClientCore/ResourceLoader.ts` | 封装 `resources.load<Prefab>`（预加载缓存 + 异步 `Promise` 加载）与 `instantiate`，统一前缀 `UI/Prefabs/` |
| `OrleansClient/UI/UIOrderConst.cs` | `ClientCore/UI/UIOrderConst.ts` | 固定层级常量：`Normal=0`, `Popup=1000`, `Toast=10000`, `Waiting=20000`, `WaitingBox=30000` |
| `OrleansClient/UI/ToastManager.cs` + `ToastUI.cs` | `ClientCore/UI/ToastManager.ts` + `ToastUI.ts` | 飘字提示堆栈管理，替代原版 `TipsManager` |
| `OrleansClient/UI/WaitingUIManager.cs` + `WaitingUI.cs` | `ClientCore/UI/WaitingUIManager.ts` + `WaitingUI.ts` | 全屏请求遮罩转圈（层级 `UIOrderConst.Waiting`） |
| `OrleansClient/UI/WaitingBoxUIManager.cs` + `WaingBoxUI.cs` | `ClientCore/UI/WaitingBoxUIManager.ts` + `WaitingBoxUI.ts` | 断线重连/异常确认弹窗（层级 `UIOrderConst.WaitingBox`），替代原版 `UINetReconnect` |
| `Game/Event/EventManager.cs` | `Game/Event/EventManager.ts` | `register(listener)` / `unRegister(listener)` + **补全 `dispatch(eventType, eventData?)`**（使用快照数组遍历防遍历期注销竞态） |
| `Game/Event/IProcessEvent.cs` + `IEventData.cs` + `EventType.cs` | `Game/Event/IProcessEvent.ts` + `IEventData.ts` + `EventType.ts` | 强类型本地事件接口与 `Impl/*EventData.ts` 载荷类 |
| `OrleansClient/Network/HttpManager.cs` | `ClientCore/Network/HttpManager.ts` | 基于 `fetch` 请求 `portal` 的 `POST /api/login` 与 `GET /api/bulletins`，统一超时与 Toast 错误提示 |
| `OrleansClient/Network/WebSocketManager.cs` | `ClientCore/Network/WebSocketManager.ts` | 单一加密长连接管理器：RSA-1024 首帧握手 -> AES-128-ECB 业务加解密 -> `varint32` 分帧 -> `ClientMsg` 编解码 -> 5s 心跳 -> 断线重连 |
| `OrleansClient/Network/ProtoManager.cs` | `ClientCore/Network/ProtoManager.ts` | `Map<MsgId, (body: Uint8Array) => unknown>` 解码与数据更新处理器注册表 |
| `Game/Network/ResponseManager.cs` | `Game/Network/ResponseManager.ts` | 全局注册全部偶数 `MsgId` 协议的解码逻辑：先更新 `ServerDataManager`，再调用 `NetManager.Instance.processServerResponse(msgId, msg)` |
| `Game/Network/NetManager.cs` + `IProcessNet.cs` | `Game/Network/NetManager.ts` + `IProcessNet.ts` | `Set<IProcessNet>` 观察者模式；每个关心网络回包的 UI 在 `onLoad()` `register(this)`、在 `onDestroy()` `unRegister(this)`，统一实现 `processServerResponse(msgId, message)` |
| `Game/Network/ServerDataManager.cs` | `Game/Network/ServerDataManager.ts` | 全局权威服务端状态缓存单例（`accountData`、`userModel`、`heroModel`、`bagModel`、`roomModel`、`battleModel`、`socialModel`、`rankModel`、`auctionModel`），替代原版 `User.ts` / `DataManager` / 各零散 Manager 状态 |
| `Game/Helper/*Helper.cs` | `Game/Helper/*Helper.ts` | 纯静态/轻量请求构造发送助手（`LoginHelper`、`HeroHelper`、`BagShopHelper`、`AuctionHelper`、`SocialHelper`、`RoomMatchHelper`、`BattleHelper`、`ActivityHelper`），彻底替代原版庞大耦合的 `Services/*.ts` |

---

## 3. UI 管理框架设计（严禁 Prefab 挂脚本铁律）

### 3.1 为什么严禁 Prefab 挂脚本

在 Cocos Creator 项目迭代中，Prefab 文件（`.prefab` JSON）若直接序列化了 `.ts` 脚本组件（通过 `.ts.meta` 的压缩 UUID 关联），一旦重构目录、重命名文件或切换引擎版本，极易发生 **Missing Script / 属性绑定丢失** 且难以通过 Git Diff 发现。

因此本方案**100% 贯彻 StudyOrleans 模式**：
1. **所有 UI Prefab（含主界面、弹窗、通用弹框、以及 ScrollView 列表项子 Prefab）内部不挂任何自定义业务 `.ts` 脚本**，只保留引擎内置组件（`UITransform`、`Sprite`、`Label`、`Button`、`EditBox`、`ScrollView`、`Layout`、`Widget` 等）。
2. **`UIManager` 负责完整生命周期**：加载 Prefab -> `instantiate` -> 挂到对应层级容器 -> **`node.addComponent(uiCtor)`** -> 写入 `uiPanelMap` -> 排序展示；关闭时 `uiPanelMap.delete(name)` -> `node.destroy()`（彻底释放，避免缓存残留脏状态；高频列表项可用轻量节点池但同样动态挂载）。
3. **子类通过 `BaseUI` 路径 `find` 绑定控件**：所有按钮/文本/列表引用在 `onLoad()` 中通过显式节点路径查找，编译期配合 TypeScript 强类型检查，运行期缺失路径立即 `error` 报错暴露，绝不静默丢引用！

### 3.2 `BaseUI` 与 `UIManager` 核心代码骨架（TypeScript 蓝本）

```ts
// ClientCore/BaseUI.ts
import { Component, Node, Button, Label, EditBox, Sprite } from 'cc';

export type UIConstructor<T extends BaseUI> = new () => T;

export abstract class BaseUI extends Component {
    /** 对应 StudyOrleans BaseUI.cover：优先取 Cover 子节点，否则回退自身 */
    private _cover: Node | null = null;
    public uiOrder: number = 0;

    protected get cover(): Node {
        if (!this._cover) {
            this._cover = this.node.getChildByName('Cover') ?? this.node;
        }
        return this._cover;
    }

    /** 路径查找子节点，缺失时立刻打印清晰路径报错 */
    protected findNode(path: string, root: Node = this.cover): Node {
        const target = root.getChildByPath(path);
        if (!target) {
            throw new Error(`[${this.constructor.name}] 找不到 UI 节点路径: ${path}`);
        }
        return target;
    }

    protected findComp<T extends Component>(path: string, comp: new () => T, root: Node = this.cover): T {
        const node = this.findNode(path, root);
        const c = node.getComponent(comp);
        if (!c) {
            throw new Error(`[${this.constructor.name}] 节点 ${path} 缺少组件 ${comp.name}`);
        }
        return c;
    }

    protected bindClick(path: string, handler: () => void, root: Node = this.cover): Button {
        const btn = this.findComp(path, Button, root);
        btn.node.on(Button.EventType.CLICK, handler, this);
        return btn;
    }

    /** 窗口打开传参钩子（在 addComponent + onLoad 之后调用） */
    public onOpen(_args?: unknown): void {}

    /** 关闭自身（对标 UIManager.Instance.HideSelfWindow(this)） */
    protected closeSelf(): void {
        UIManager.Instance.hideSelfWindow(this);
    }
}
```

```ts
// ClientCore/UIManager.ts
export class UIManager {
    public static readonly Instance = new UIManager();

    private seqIndex = 0;
    private readonly uiPanelMap = new Map<string, BaseUI>();
    private uiRoot: Node | null = null;

    public init(uiRoot: Node): void {
        this.uiRoot = uiRoot;
    }

    /**
     * 异步打开窗口（Cocos 推荐方式，资源加载统一异步）
     * 对标 StudyOrleans ShowWindowAsync<T> + ShowWindow<T>(order)
     */
    public async showWindow<T extends BaseUI>(
        uiCtor: UIConstructor<T>,
        args?: unknown,
        order: number = -1,
    ): Promise<T | null> {
        const winName = uiCtor.name;
        const existing = this.uiPanelMap.get(winName);
        if (existing && existing.isValid) {
            this.applyOrder(existing, order);
            existing.onOpen(args);
            return existing as T;
        }

        const go = await ResourceLoader.Instance.loadAndInstantiatePrefab(`UI/Prefabs/${winName}`);
        if (!go || !this.uiRoot) return null;
        return this.addWindow(this.uiRoot, go, uiCtor, args, order);
    }

    public hideWindow<T extends BaseUI>(uiCtor: UIConstructor<T>): void {
        this.hideWindowByName(uiCtor.name);
    }

    public hideSelfWindow(baseUI: BaseUI): void {
        this.hideWindowByName(baseUI.constructor.name);
    }

    public hideAllWindow(): void {
        for (const name of Array.from(this.uiPanelMap.keys())) {
            this.hideWindowByName(name);
        }
    }

    private addWindow<T extends BaseUI>(
        uiParent: Node,
        go: Node,
        uiCtor: UIConstructor<T>,
        args: unknown,
        order: number,
    ): T {
        go.name = uiCtor.name;
        go.setParent(uiParent);
        // 核心规范：Prefab 上不挂脚本，此处动态挂载！
        const comp = go.addComponent(uiCtor);
        this.uiPanelMap.set(uiCtor.name, comp);
        if (this.uiPanelMap.size === 1) {
            this.seqIndex = 0;
        }
        this.applyOrder(comp, order);
        comp.onOpen(args);
        return comp;
    }

    private applyOrder(ui: BaseUI, order: number): void {
        ui.uiOrder = order > 0 ? order : ++this.seqIndex;
        // Cocos 3.8 同父节点下按 uiOrder 升序重排 siblingIndex，模拟 Unity Canvas.sortingOrder
        const sorted = Array.from(this.uiPanelMap.values()).sort((a, b) => a.uiOrder - b.uiOrder);
        sorted.forEach((panel, idx) => panel.node.setSiblingIndex(idx));
    }

    private hideWindowByName(name: string): void {
        const panel = this.uiPanelMap.get(name);
        if (!panel) return;
        this.uiPanelMap.delete(name);
        if (panel.isValid && panel.node.isValid) {
            panel.node.destroy();
        }
    }
}
```

> **Cocos 层级排序机制说明**：Unity 中每个 UI Prefab 自带独立 `Canvas.sortingOrder`，而 Cocos 3.8 默认共享根 `Canvas` 并按同级节点的 `siblingIndex` 决定渲染先后。通过在 `UIManager` 与 `ToastManager` 内统一维护 `uiOrder`（兼容 `UIOrderConst` 的 `Normal / Popup / Toast(10000) / Waiting(20000) / WaitingBox(30000)`）并每次打开时重排 `siblingIndex`，即可 100% 复现 Unity `sortingOrder` 效果且不增加额外 DrawCall/Canvas 开销！

### 3.3 20+ 原版 Prefab 剥离脚本与节点路径清查方案

实施阶段需对原 `assets/resources/UI/Prefabs/` 下全部 27 个 Prefab 及 `UIMain.scene` 中的 UI 面板执行“去脚本化”：
1. **自动化扫描与剥离工具**（实施阶段编写临时 Node/Python 迁移脚本）：
   - 扫描所有 `.prefab` JSON，定位所有 `__type__` 为自定义脚本压缩 UUID 的节点组件，自动导出《Prefab 原挂载组件 & `@property` 指向子节点路径清单》；
   - 自动将自定义脚本组件从 `.prefab` 的 `_components` 数组中剥离，同时保留全部内置渲染/布局组件及节点层级名称不变；
   - 自动校验脚本 `findNode(...)` 路径在 `.prefab` 中真实存在，杜绝手工改 Prefab 遗漏。
2. **列表项子 Prefab 同规治理**：
   - `UIAuctionItem`、`UIChatItem`、`UIChatUserItem`、`UIFollowItem`、`UIFollowLiveItem`、`UIBagItem`、`UIShopItem`、`UIRankItem`、`UIInviteItem`、`UIHistoryRecordItem` 等子项 Prefab 同样剥离脚本，由父 UI 实例化后 `itemNode.addComponent(RankItemView)` 并调用 `item.bindData(vo)`。

---

## 4. 事件系统设计（参考 StudyOrleans `Game/Event/`）

StudyOrleans 原版 `EventManager.cs` 定义了 `Register(IProcessEvent)`、`UnRegister(IProcessEvent)`、`IProcessEvent`、`IEventData`、`EventType` 枚举及 `Impl/*EventData.ts`，但尚未写出 `Dispatch` 方法；我们在 Cocos 3.8.8 中完整保留其极简强类型风格并补齐 `dispatch`：

```ts
// Game/Event/EventType.ts
export enum EventType {
    // 玩家与养成本地事件
    PlayerCoinChanged = 1,
    HeroSelectedChanged = 2,
    BagUpdated = 3,
    // 房间与匹配本地事件
    RoomStateUpdated = 100,
    MatchStateChanged = 101,
    // 战斗内 UI 联动事件（仅低频表现，不进入 50ms 逻辑内核热循环）
    BattleKillTip = 200,
    BattleScoreChanged = 201,
    BattlePlayerDie = 202,
    BattleShowGameOver = 203,
}

// Game/Event/IEventData.ts & IProcessEvent.ts
export interface IEventData {}

export interface IProcessEvent {
    processEvent(eventType: EventType, eventData?: IEventData): void;
}

// Game/Event/EventManager.ts
export class EventManager {
    public static readonly Instance = new EventManager();
    private readonly listeners = new Set<IProcessEvent>();

    public register(listener: IProcessEvent): void {
        if (this.listeners.has(listener)) {
            console.error('[EventManager] 重复注册监听:', listener);
            return;
        }
        this.listeners.add(listener);
    }

    public unRegister(listener: IProcessEvent): void {
        if (!this.listeners.delete(listener)) {
            console.error('[EventManager] 注销不存在的监听:', listener);
        }
    }

    public dispatch(eventType: EventType, eventData?: IEventData): void {
        // 快照遍历，避免回调内部关闭界面触发 unRegister 导致遍历异常
        for (const listener of Array.from(this.listeners)) {
            listener.processEvent(eventType, eventData);
        }
    }
}
```

**边界约定**：
- **服务端回包/推送 -> UI 刷新**：统一走 **`NetManager (IProcessNet)`**，不再像原版那样把网络包再转手 `EventManager` 转发一遍（消除 `OnAttrPromoteInfo` -> `OnAttrPromoteInfo_UI` 这种双倍事件冗余！）。
- **纯客户端跨 UI / 战斗表现通知 UI**：统一走 **`EventManager (IProcessEvent)`** + 强类型 `Impl/*EventData.ts`（如 `BattleKillEventData`、`BagItemSelectEventData`）。

---

## 5. 网络消息系统设计（StudyOrleans 风格 + SimpleGoActor 加密网关）

### 5.1 完整收发链路图

```mermaid
flowchart LR
    UI["业务 UI (extends BaseUI implements IProcessNet)"]
    Helper["Game/Helper/*Helper.ts<br/>(LoginHelper / HeroHelper / BattleHelper...)"]
    HTTP["ClientCore/Network/HttpManager<br/>(Portal /api/login, /api/bulletins)"]
    WS["ClientCore/Network/WebSocketManager<br/>(单加密 WS + 5s 心跳 + 重连)"]
    Codec["ClientCore/Network/CryptClientCodec<br/>(RSA-1024 握手 + AES-128-ECB + varint32)"]
    RespMgr["Game/Network/ResponseManager<br/>(按 MsgId 查 ProtoManager 解码)"]
    ProtoMgr["ClientCore/Network/ProtoManager<br/>(Map<MsgId, Decoder>)"]
    DataMgr["Game/Network/ServerDataManager<br/>(全局权威数据模型更新)"]
    NetMgr["Game/Network/NetManager<br/>(Set<IProcessNet> 广播通知)"]
    BattleData["Game/Battle/BattleFrameBuffer<br/>(20fps 锁步帧高速直写缓冲)"]

    UI -- "1. 触发业务操作" --> Helper
    Helper -- "登录/公告" --> HTTP
    Helper -- "全部游戏/战斗协议" --> WS
    WS <--> Codec
    Codec -- "收到 ClientMsg{msgId, body}" --> RespMgr
    RespMgr <--> ProtoMgr
    RespMgr -- "2. 先更新全局数据模型" --> DataMgr
    RespMgr -- "3a. 普通协议通知 UI" --> NetMgr
    NetMgr -- "processServerResponse(msgId, msg)" --> UI
    RespMgr -- "3b. 20fps 帧同步高频直通" --> BattleData
```

### 5.2 关键设计细节

1. **加解密层完全复用 `SimpleGoActor` 协议栈（`CryptClientCodec.ts`）**：
   - 完整对齐服务端 `server/common/netcodec`：
     - 首帧：客户端生成 RSA-1024 密钥对，将 X.509 SPKI DER 公钥按 `varint32` 长度前缀发出；
     - 握手回包：RSAES-PKCS1-V1_5 私钥解密出 16 字节 AES 会话密钥；
     - 业务帧：`ClientMsg{msgId, seq, body}` 序列化后经 AES-128-ECB/PKCS5Padding 加密 + `varint32` 分帧发送。
   - **Cocos 3.8.8 兼容性**：验证 `node-forge` 在 Cocos 3.8.8 Web 构建下的 ESM 打包；如构建体积或打包存在问题，采用同构纯 TypeScript 轻量 RSA/AES-128 实现（零 Node 内置依赖，与 Go 服务端做双向单测对齐）。
2. **`WebSocketManager`（对标 StudyOrleans `WebSocketManager.cs`）**：
   - 单例管理唯一长连接；
   - `connect(wsUrl, onSuccess, onFailed)`：展示 `WaitingUIManager.Instance.show()`，完成 WS 连接 + RSA/AES 握手后回调 `onSuccess` 并启动 5 秒 `HEART_REQ` 定时器；
   - `sendMessage(msgId: MsgId, payloadBytes: Uint8Array)`：自动封装 `ClientMsg` + `CryptClientCodec.encodePacket` 发送；
   - 断线检测（`onclose` / `onerror` / 心跳超时 > 15s）：弹出 `WaitingBoxUIManager.Instance.show()`，支持一键重连（重走 Portal 获取健康 `gameWsUrl` + `PLAYER_LOGIN_REQ` + 若存在 `activeRoomId` 则自动 `RECONNECT_BATTLE_REQ` + `BATTLE_REPAIR_FRAME_REQ` 无缝恢复对局）。
3. **20fps 锁步高频帧直通优化（兼顾架构统一与战斗零卡顿）**：
   - 所有协议仍在 `ResponseManager.registerProto()` 中集中注册，保持代码风格 100% 统一；
   - 对于每秒 20 次的 `BATTLE_FRAME_PUSH` 以及大批量补帧 `BATTLE_REPAIR_FRAME_PUSH`、`LIVE_FRAME_PUSH`：`ResponseManager` 在解码后直接写入 `ServerDataManager.Instance.battleModel` / `BattleFrameBuffer` 队列，**不触发 `NetManager` 对全部 UI 的遍历广播**（避免战斗中无关 UI 空跑 `if (msgId == ...)` 产生 GC 与 CPU 损耗）；
   - 其他所有低频状态协议（登录、商城、背包、强化、拍卖、匹配、加载进度、开始对战、结算、聊天、弹幕等）全部经 `ResponseManager` 更新 `ServerDataManager` 后，由 `NetManager.Instance.processServerResponse(msgId, msg)` 通知注册了 `IProcessNet` 的 UI 刷新。

### 5.3 典型 UI 写法示例（对标 StudyOrleans `LoginUI.cs`）

```ts
// Game/UI/Login/LoginUI.ts（不挂在 Prefab 上，由 UIManager 动态 addComponent）
export class LoginUI extends BaseUI implements IProcessNet {
    private accountInput!: EditBox;

    protected onLoad(): void {
        NetManager.Instance.register(this);
        this.accountInput = this.findComp('Bg/AccountInput', EditBox);
        this.bindClick('Bg/BtnLogin', this.onLoginClick);
    }

    protected onDestroy(): void {
        NetManager.Instance.unRegister(this);
    }

    private async onLoginClick(): Promise<void> {
        const loginName = this.accountInput.string.trim();
        if (loginName.length < 2) {
            ToastManager.Instance.show('请输入至少 2 位账号');
            return;
        }
        WaitingUIManager.Instance.show();
        await LoginHelper.loginByAccount(loginName);
    }

    public processServerResponse(msgId: MsgId, message: unknown): void {
        if (msgId !== MsgId.PLAYER_LOGIN_RESP) return;
        WaitingUIManager.Instance.hide();
        const resp = message as PlayerLoginResp;
        if (resp.errorCode !== ErrorCode.OK) {
            ToastManager.Instance.show(resp.errorMsg || '登录失败');
            return;
        }
        UIManager.Instance.hideAllWindow();
        // 若有未结束对局则提示重连，否则进主大厅
        if (resp.activeRoomId && resp.activeRoomId > 0) {
            RoomMatchHelper.sendReconnectBattle(resp.activeRoomId);
        } else {
            UIManager.Instance.showWindow(MainLobbyUI);
        }
    }
}
```

---

## 6. 3D 帧同步战斗内核（`Game/Battle/`）衔接策略

原版 `assets/Scripts/UI/Battle/` 承载了整套 3v3 确定性帧同步逻辑（基于 `decimal.js` 定点数运算的移动、摇杆、碰撞 OBB/圆/扇形判定、多段技能、Buff、野怪/小兵/防御塔/水晶/推车 AI、小地图与伤害飘字）。

重构遵循 **“外围框架彻底换血、核心确定性算法零失真保全”** 原则：
1. **完整保留的核心模块**（迁至 `Game/Battle/`）：
   - `Attribute/`（8 维战斗属性与公式）
   - `AI/`（英雄托管/机器人 AI、小兵、防御塔、水晶、Boss、推车）
   - `Enities/Creature.ts`、`Models/{Skill,Buff,Bullet,Attacker,Effect,BattleContext}.ts`
   - `Managers/{BattleManager,CreatureManager,SkillManager,BuffManager,CollisionCheckManager,SpawnMonManager,AiManager,AttackerManager,EffectManager}.ts`
   - `Utils/{LogicRenderConvert,RandomUtil}`（**严禁改动定点数与随机数种子算法，确保多端帧同步 100% 确定性一致**）
2. **仅重构外部接入边界**：
   - **配置读取**：原 `DataManager.Instance.skills / buffs / characters / spawnRules` 切换为对接 Luban 生成的 `ConfigManager.Instance.tables`（字段名保持适配层兼容，最小化战斗公式改动）；
   - **帧输入与帧消费**：原 `BattleService.SendFrameHandle` -> 改为 `BattleHelper.sendFrameInput(...)`；原 `NetClientBattle` 回调 -> 改为消费 `ResponseManager` 直写到 `BattleFrameBuffer` 的帧队列；
   - **战斗 HUD 与结算 UI**：`UIBattle`、`UIGameLoadIn`、`UIGameOver`、`UIGameProgressRecovery`、`UIBattleChat`、`UILiveMsg`、`UIDieInBattle`、`UIZhenWangTj` 等战斗界面统一改造为继承 `BaseUI`、通过 `UIManager` 动态挂载，使用 `IProcessNet` + `IProcessEvent` 驱动展示。
   - **场景脚本零丢失**：`Map01.scene` 仅保留一个纯入口引导节点 `BattleSceneEntry`（或在 `director.loadScene('Map01', () => BattleSceneBootstrap.start())` 回调中动态挂载战斗控制器），避免 3D 场景根节点挂过多业务脚本。
