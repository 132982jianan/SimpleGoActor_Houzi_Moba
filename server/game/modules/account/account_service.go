package account

import (
	"log/slog"
	"strings"

	"google.golang.org/protobuf/proto"

	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/crypto"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	accountactor "simplegoactor/server/game/modules/account/actor"
	"simplegoactor/server/game/modules/account/manager"
	"simplegoactor/server/game/modules/player"
	"simplegoactor/server/game/modules/session"
	sessionactor "simplegoactor/server/game/modules/session/actor"
)

/*
账号领域对外唯一服务入口（同时实现 session/manager.SessionEventListener）
*/
type AccountService struct {
	accountManager *manager.AccountManager `inject:""`
	sessionService *session.SessionService `inject:""`
	playerService  *player.PlayerService   `inject:""`
}

/*
功能: Name 返回服务组件名称（DI Lifecycle.Name）
*/
func (accountService *AccountService) Name() string { return "AccountService" }
/*
功能: Order 返回服务组件启动优先级顺序（DI Lifecycle.Order）
*/
func (accountService *AccountService) Order() int   { return di.OrderAccount }
/*
功能: Init 执行服务组件初始化阶段逻辑（DI Lifecycle.Init）
*/
func (accountService *AccountService) Init() error  { return nil }
/*
功能: Start 启动服务组件及其后台定时驱动任务（DI Lifecycle.Start）
*/
func (accountService *AccountService) Start() error { return nil }
/*
功能: Stop 优雅停止服务组件、定时任务并触发托管 Actor 刷盘回收（DI Lifecycle.Stop）
*/
func (accountService *AccountService) Stop() error {
	return actor.FinalizeProto[accountactor.AccountActorID](&rpcpb.AccountShutdownAsk{})
}

/*
功能: HandlePlayerLoginRequest 校验登录参数并路由至 AccountActor 串行执行登录与创角
*/
func (accountService *AccountService) HandlePlayerLoginRequest(
	sessionActor *sessionactor.SessionActor,
	loginReq *clientpb.PlayerLoginReq,
) {
	if sessionActor.State.PlayerID > 0 {
		accountService.sessionService.SendProtoDirect(sessionActor, clientpb.MsgId_PLAYER_LOGIN_RESP, &clientpb.PlayerLoginResp{
			Code:         clientpb.ErrorCode_LOGIN_ALREADY_ONLINE,
			ServerTimeMs: clock.NowMillis(),
		})
		return
	}
	loginType := int32(loginReq.GetLoginType())
	if loginType == 0 {
		loginType = int32(clientpb.LoginType_LOGIN_TYPE_ACCOUNT)
	}
	accountKey := crypto.FormatAccountKey(loginType, loginReq.GetLoginName())

	loginAns, err := accountService.CallAccountActorLogin(accountKey, &rpcpb.AccountLoginInternalAsk{
		SessionId: sessionActor.State.SessionID,
		LoginType: loginType,
		LoginName: strings.TrimSpace(loginReq.GetLoginName()),
		Token:     loginReq.GetToken(),
		ClientIp:  sessionActor.State.RemoteAddr,
	})
	if err != nil || loginAns == nil || !loginAns.GetOk() {
		errCode := clientpb.ErrorCode_ERROR_CODE_UNKNOWN
		if loginAns != nil && loginAns.GetCode() != 0 {
			errCode = clientpb.ErrorCode(loginAns.GetCode())
		}
		accountService.sessionService.SendProtoDirect(sessionActor, clientpb.MsgId_PLAYER_LOGIN_RESP, &clientpb.PlayerLoginResp{
			Code:         errCode,
			ServerTimeMs: clock.NowMillis(),
		})
		return
	}

	sessionActor.State.Account = loginAns.GetAccountKey()
	sessionActor.State.PlayerID = loginAns.GetPlayerId()

	resp := &clientpb.PlayerLoginResp{
		Code:         clientpb.ErrorCode_ERROR_CODE_OK,
		ServerTimeMs: clock.NowMillis(),
	}
	if len(loginAns.GetLoginRespRaw()) > 0 {
		_ = proto.Unmarshal(loginAns.GetLoginRespRaw(), resp)
	}
	accountService.sessionService.SendProtoDirect(sessionActor, clientpb.MsgId_PLAYER_LOGIN_RESP, resp)
}

/*
功能: CallAccountActorLogin 向本地 AccountActor 同步投递请求：串行校验 Portal 票据、首次自动创角并触发 PlayerActor 上线
*/
func (accountService *AccountService) CallAccountActorLogin(
	accountKey string,
	ask *rpcpb.AccountLoginInternalAsk,
) (*rpcpb.AccountLoginInternalAnswer, error) {
	return actor.CallProto[*rpcpb.AccountLoginInternalAnswer](accountactor.AccountActorID{Account: accountKey}, ask)
}

/*
功能: CallAccountActorKick 向本地 AccountActor 同步投递请求：执行同账号顶号或后台封禁强制踢下线逻辑
*/
func (accountService *AccountService) CallAccountActorKick(
	accountKey string,
	ask *rpcpb.AccountKickInternalAsk,
) (*rpcpb.AccountKickInternalAnswer, error) {
	return actor.CallProto[*rpcpb.AccountKickInternalAnswer](accountactor.AccountActorID{Account: accountKey}, ask)
}

/*
功能: CallAccountActorSessionClosed 向本地 AccountActor 同步投递请求：处理 WebSocket 断线会话回收并通知 PlayerActor 下线刷盘
*/
func (accountService *AccountService) CallAccountActorSessionClosed(sessionID int64, accountKey string, playerID int64) {
	if accountKey != "" {
		_, err := actor.CallProto[*rpcpb.AccountSessionClosedAnswer](
			accountactor.AccountActorID{Account: accountKey},
			&rpcpb.AccountSessionClosedAsk{SessionId: sessionID},
		)
		if err != nil {
			slog.Debug("account actor session closed skipped", "accountKey", accountKey, "error", err)
		}
		return
	}
	if playerID > 0 {
		_ = accountService.playerService.PostPlayerActorOffline(playerID, sessionID)
	}
}

/*
功能: PostPlayerActorClientMsg 异步序列化 Protobuf 推送消息并投递至 PlayerActor
*/
func (accountService *AccountService) PostPlayerActorClientMsg(playerID int64, sessionID int64, msgID int32, seq int32, body []byte) {
	accountService.playerService.PostPlayerActorClientRequest(playerID, sessionID, msgID, seq, body)
}

/*
功能: HandleAccountLoginInternal 串行校验 Portal 票据、首次自动创角并触发 PlayerActor 上线
*/
func (accountService *AccountService) HandleAccountLoginInternal(
	accountActor *accountactor.AccountActor,
	ask *rpcpb.AccountLoginInternalAsk,
) (*rpcpb.AccountLoginInternalAnswer, error) {
	return accountService.accountManager.HandleAccountLoginInternal(accountActor, ask)
}

/*
功能: HandleAccountKickInternal 执行同账号顶号或后台封禁强制踢下线逻辑
*/
func (accountService *AccountService) HandleAccountKickInternal(
	accountActor *accountactor.AccountActor,
	ask *rpcpb.AccountKickInternalAsk,
) (*rpcpb.AccountKickInternalAnswer, error) {
	return accountService.accountManager.HandleAccountKickInternal(accountActor, ask)
}

/*
功能: HandleAccountSessionClosed 处理 WebSocket 断线会话回收并通知 PlayerActor 下线刷盘
*/
func (accountService *AccountService) HandleAccountSessionClosed(
	accountActor *accountactor.AccountActor,
	ask *rpcpb.AccountSessionClosedAsk,
) (*rpcpb.AccountSessionClosedAnswer, error) {
	return accountService.accountManager.HandleAccountSessionClosed(accountActor, ask)
}

/*
功能: HandleAccountShutdown 优雅停服清理账号 Actor 运行状态
*/
func (accountService *AccountService) HandleAccountShutdown(
	accountActor *accountactor.AccountActor,
	_ *rpcpb.AccountShutdownAsk,
) (*rpcpb.AccountShutdownAnswer, error) {
	return accountService.accountManager.HandleAccountShutdown(accountActor)
}
