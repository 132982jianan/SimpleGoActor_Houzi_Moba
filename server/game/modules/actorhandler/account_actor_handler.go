package actorhandler

import (
	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/game/modules/account"
	accountactor "simplegoactor/server/game/modules/account/actor"
)

/*
Game 节点 AccountActor（账号登录串行锁与防并发顶号单写者）消息注册器
*/
type AccountActorHandler struct {
	accountService *account.AccountService `inject:""` //串行化同一账号的登录、创角、顶号踢下线与会话断线回收
}

/*
功能: RegisterActorHandlers 注册 AccountActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (accountActorHandler *AccountActorHandler) RegisterActorHandlers() {
	accountBuilder := actor.Serve[accountactor.AccountActorID, *accountactor.AccountActorState]()

	//功能：（Game.SessionActor -> Game.AccountActor）校验 Portal 登录票据、执行首次自动创角并串行上线 PlayerActor。
	actor.ProtoRequestSpawn[*rpcpb.AccountLoginInternalAsk, *rpcpb.AccountLoginInternalAnswer](accountBuilder, accountActorHandler.accountService.HandleAccountLoginInternal)

	//功能：（Center.OnlineRouteActor / Insight.BlockManager -> Game.AccountActor）跨服顶号或后台封禁时强制踢下线旧会话。
	actor.ProtoRequest[*rpcpb.AccountKickInternalAsk, *rpcpb.AccountKickInternalAnswer](accountBuilder, accountActorHandler.accountService.HandleAccountKickInternal)

	//功能：（Game.SessionActor -> Game.AccountActor）客户端 WebSocket 断开后通知账号状态清理并触发 PlayerActor 下线刷盘。
	actor.ProtoRequest[*rpcpb.AccountSessionClosedAsk, *rpcpb.AccountSessionClosedAnswer](accountBuilder, accountActorHandler.accountService.HandleAccountSessionClosed)

	//功能：（Game.AccountService.Stop -> Game.AccountActor）Game 节点优雅停服回收账号 Actor。
	actor.ProtoRequest[*rpcpb.AccountShutdownAsk, *rpcpb.AccountShutdownAnswer](accountBuilder, accountActorHandler.accountService.HandleAccountShutdown)
}
