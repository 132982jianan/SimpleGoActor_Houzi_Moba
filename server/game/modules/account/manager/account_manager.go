package manager

import (
	"fmt"
	"log/slog"
	"strings"

	"simplegoactor/server/common/access"
	"simplegoactor/server/common/actor"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/configcenter"
	"simplegoactor/server/common/crypto"
	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	accountactor "simplegoactor/server/game/modules/account/actor"
	"simplegoactor/server/game/modules/player"
	playermodel "simplegoactor/server/game/modules/player/model"
	sessionactor "simplegoactor/server/game/modules/session/actor"
)

/*
Game 节点账号认证与跨 Game 顶号互踢管理器（账号输入直登，首次自动建档创角）
*/
type AccountManager struct {
	appConfig            *config.AppConfig                  `inject:""`
	runtimeConfigService *configcenter.RuntimeConfigService `inject:""`
	idService            *id.IDService                      `inject:""`
	playerService        *player.PlayerService              `inject:""`
}

/*
功能: HandleAccountLoginInternal 串行校验 Portal 票据、首次自动创角并触发 PlayerActor 上线
*/
func (accountManager *AccountManager) HandleAccountLoginInternal(
	accountActor *accountactor.AccountActor,
	loginAsk *rpcpb.AccountLoginInternalAsk,
) (*rpcpb.AccountLoginInternalAnswer, error) {
	loginType := loginAsk.GetLoginType()
	if loginType == 0 {
		loginType = int32(clientpb.LoginType_LOGIN_TYPE_ACCOUNT)
	}
	loginName := strings.TrimSpace(loginAsk.GetLoginName())
	if loginName == "" || loginType != int32(clientpb.LoginType_LOGIN_TYPE_ACCOUNT) {
		return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: int32(clientpb.ErrorCode_LOGIN_INVALID_ACCOUNT)}, nil
	}

	nowMs := clock.NowMillis()
	deployCfg := accountManager.runtimeConfigService.Deploy()
	if _, err := crypto.VerifyLoginToken(deployCfg.LoginTokenSecret, loginAsk.GetToken(), loginType, loginName, nowMs); err != nil {
		return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: int32(clientpb.ErrorCode_LOGIN_TOKEN_INVALID)}, nil
	}

	accountKey := crypto.FormatAccountKey(loginType, loginName)
	if blockDoc, err := access.CheckLoginBlocked(accountKey, 0, loginAsk.GetClientIp(), nowMs); err == nil && blockDoc != nil {
		return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: int32(clientpb.ErrorCode_LOGIN_ACCOUNT_BLOCKED)}, nil
	}

	accountDoc, err := accountManager.loadOrInitAccountDoc(accountKey, loginType, loginName, loginAsk.GetClientIp(), nowMs)
	if err != nil {
		return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
	}

	// 首次登录自动创角并赠送初始金币与初始英雄
	if accountDoc.PlayerID <= 0 {
		createdPlayer, createErr := accountManager.createPlayerForAccount(accountDoc, loginAsk.GetClientIp(), nowMs)
		if createErr != nil || createdPlayer == nil {
			return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
		}
	}

	// 若本 Game 节点内已有旧会话在线则先踢出旧连接
	oldLocalSessionID := accountActor.State.SessionID
	if oldLocalSessionID > 0 && oldLocalSessionID != loginAsk.GetSessionId() {
		accountManager.postSessionActorForceClose(oldLocalSessionID, clientpb.LogoutReason_LOGOUT_OTHER_LOGIN, "您的账号已在其他设备登录")
	}

	// 唤醒 PlayerActor 上线加载档案、执行零点重置与待领资产入账
	onlineAns, err := accountManager.playerService.CallPlayerActorOnline(
		accountDoc.PlayerID,
		loginAsk.GetSessionId(),
		accountKey,
		loginName,
		loginAsk.GetClientIp(),
	)
	if err != nil || onlineAns == nil || !onlineAns.GetOk() {
		errCode := int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)
		if onlineAns != nil && onlineAns.GetCode() != 0 {
			errCode = onlineAns.GetCode()
		}
		return &rpcpb.AccountLoginInternalAnswer{Ok: false, Code: errCode}, nil
	}

	// 向 Center OnlineRouteActor 登记最新在线位置，跨 Game 顶号互踢
	myGameNodeID := accountManager.appConfig.Node.ID
	regAns, regErr := rpc.CallCenter(rpcpb.CenterRpcServiceClient.RegisterOnlinePlayer, &rpcpb.CenterRegisterOnlineAsk{
		AccountKey: accountKey,
		PlayerId:   accountDoc.PlayerID,
		GameNodeId: myGameNodeID,
		SessionId:  loginAsk.GetSessionId(),
		Nickname:   loginName,
		HeroId:     config.Global().InitHeroId,
	})
	if regErr == nil && regAns != nil && regAns.GetHadOldSession() {
		if regAns.GetOldGameNodeId() != myGameNodeID && regAns.GetOldGameNodeId() > 0 {
			rpc.PostGame(regAns.GetOldGameNodeId(), rpcpb.GameRpcServiceClient.KickPlayer, &rpcpb.GameKickPlayerAsk{
				AccountKey:   accountKey,
				PlayerId:     regAns.GetOldPlayerId(),
				SessionId:    regAns.GetOldSessionId(),
				LogoutReason: int32(clientpb.LogoutReason_LOGOUT_OTHER_LOGIN),
				Message:      "您的账号已在其他设备登录",
			})
		}
	}

	accountActor.State.AccountKey = accountKey
	accountActor.State.LoginType = loginType
	accountActor.State.LoginName = loginName
	accountActor.State.SessionID = loginAsk.GetSessionId()
	accountActor.State.PlayerID = accountDoc.PlayerID

	return &rpcpb.AccountLoginInternalAnswer{
		Ok:           true,
		Code:         int32(clientpb.ErrorCode_ERROR_CODE_OK),
		PlayerId:     accountDoc.PlayerID,
		AccountKey:   accountKey,
		LoginRespRaw: onlineAns.GetLoginRespRaw(),
	}, nil
}

/*
功能: HandleAccountKickInternal 执行同账号顶号或后台封禁强制踢下线逻辑
*/
func (accountManager *AccountManager) HandleAccountKickInternal(
	accountActor *accountactor.AccountActor,
	kickAsk *rpcpb.AccountKickInternalAsk,
) (*rpcpb.AccountKickInternalAnswer, error) {
	if accountActor.State.SessionID <= 0 {
		return &rpcpb.AccountKickInternalAnswer{Ok: true}, nil
	}
	if kickAsk.GetTargetSessionId() > 0 && accountActor.State.SessionID != kickAsk.GetTargetSessionId() {
		return &rpcpb.AccountKickInternalAnswer{Ok: true}, nil
	}

	kickedSessionID := accountActor.State.SessionID
	kickedPlayerID := accountActor.State.PlayerID
	accountActor.State.SessionID = 0

	if kickedPlayerID > 0 {
		_ = accountManager.playerService.PostPlayerActorOffline(kickedPlayerID, kickedSessionID)
	}
	reason := clientpb.LogoutReason(kickAsk.GetLogoutReason())
	if reason == clientpb.LogoutReason_LOGOUT_REASON_NONE {
		reason = clientpb.LogoutReason_LOGOUT_OTHER_LOGIN
	}
	msg := kickAsk.GetMessage()
	if msg == "" {
		msg = "您的账号已被强制下线"
	}
	accountManager.postSessionActorForceClose(kickedSessionID, reason, msg)
	return &rpcpb.AccountKickInternalAnswer{Ok: true}, nil
}

/*
功能: HandleAccountSessionClosed 处理 WebSocket 断线会话回收并通知 PlayerActor 下线刷盘
*/
func (accountManager *AccountManager) HandleAccountSessionClosed(
	accountActor *accountactor.AccountActor,
	closedAsk *rpcpb.AccountSessionClosedAsk,
) (*rpcpb.AccountSessionClosedAnswer, error) {
	if accountActor.State.SessionID != closedAsk.GetSessionId() {
		return &rpcpb.AccountSessionClosedAnswer{Ok: true}, nil
	}
	closedSessionID := accountActor.State.SessionID
	playerID := accountActor.State.PlayerID
	accountKey := accountActor.State.AccountKey
	accountActor.State.SessionID = 0

	if playerID > 0 {
		_ = accountManager.playerService.PostPlayerActorOffline(playerID, closedSessionID)
	}
	if accountKey != "" {
		rpc.PostCenter(rpcpb.CenterRpcServiceClient.UnregisterOnlinePlayer, &rpcpb.CenterUnregisterOnlineAsk{
			AccountKey: accountKey,
			PlayerId:   playerID,
			GameNodeId: accountManager.appConfig.Node.ID,
			SessionId:  closedSessionID,
		})
	}
	accountActor.Close()
	return &rpcpb.AccountSessionClosedAnswer{Ok: true}, nil
}

/*
功能: HandleAccountShutdown 优雅停服清理账号 Actor 运行状态
*/
func (accountManager *AccountManager) HandleAccountShutdown(
	accountActor *accountactor.AccountActor,
) (*rpcpb.AccountShutdownAnswer, error) {
	accountActor.Close()
	return &rpcpb.AccountShutdownAnswer{Ok: true}, nil
}

func (accountManager *AccountManager) loadOrInitAccountDoc(
	accountKey string,
	loginType int32,
	loginName string,
	clientIP string,
	nowMs int64,
) (*db.DbAccount, error) {
	if mongo.Db.DbAccount == nil {
		return &db.DbAccount{AccountKey: accountKey, LoginType: loginType, LoginName: loginName}, nil
	}
	doc, err := mongo.Db.DbAccount.FindOne(accountKey)
	if err != nil {
		return nil, err
	}
	if doc != nil {
		doc.LastLoginAt = nowMs
		doc.LastLoginIP = clientIP
		doc.UpdatedAt = nowMs
		_ = mongo.Db.DbAccount.Replace(accountKey, doc)
		return doc, nil
	}
	newDoc := &db.DbAccount{
		AccountKey:  accountKey,
		LoginType:   loginType,
		LoginName:   loginName,
		LastLoginAt: nowMs,
		LastLoginIP: clientIP,
		CreatedAt:   nowMs,
		UpdatedAt:   nowMs,
	}
	_, _ = mongo.Db.DbAccount.Insert(newDoc)
	return newDoc, nil
}

func (accountManager *AccountManager) createPlayerForAccount(
	accountDoc *db.DbAccount,
	clientIP string,
	nowMs int64,
) (*db.DbPlayer, error) {
	playerID, err := accountManager.idService.NextPlayerID()
	if err != nil {
		return nil, err
	}
	gc := config.Global()
	initHeroID := gc.InitHeroId
	if initHeroID <= 0 {
		initHeroID = 1
	}
	heroDoc := playermodel.NewHeroDocFromConfig(initHeroID)
	avatar := "jianXianHead"
	if heroCfg := config.Tables().TbCharacterDefine.Get(initHeroID); heroCfg != nil && heroCfg.Avatar != "" {
		avatar = heroCfg.Avatar
	}

	nickname := accountDoc.LoginName
	if len(nickname) == 0 {
		nickname = fmt.Sprintf("召唤师%d", playerID)
	}
	playerDoc := &db.DbPlayer{
		PlayerID:       playerID,
		AccountKey:     accountDoc.AccountKey,
		LoginType:      accountDoc.LoginType,
		LoginName:      accountDoc.LoginName,
		Nickname:       nickname,
		Avatar:         avatar,
		Gender:         1,
		Coin:           gc.InitCoin,
		SelectedHeroID: initHeroID,
		Heroes:         map[int32]*dbmoba.HeroDoc{initHeroID: heroDoc},
		Bag:            map[int32]*dbmoba.BagItemDoc{},
		ClientIP:       clientIP,
		CreatedAt:      nowMs,
		UpdatedAt:      nowMs,
	}
	playermodel.EnsureFlagMaps(playerDoc)
	playermodel.SyncSelectedHeroSummary(playerDoc)

	if mongo.Db.DbPlayer != nil {
		if _, err := mongo.Db.DbPlayer.Insert(playerDoc); err != nil {
			return nil, err
		}
	}
	accountDoc.PlayerID = playerID
	accountDoc.UpdatedAt = nowMs
	if mongo.Db.DbAccount != nil {
		_ = mongo.Db.DbAccount.Replace(accountDoc.AccountKey, accountDoc)
	}
	slog.Info("auto created moba player", "accountKey", accountDoc.AccountKey, "playerId", playerID, "initCoin", gc.InitCoin)
	return playerDoc, nil
}

func (accountManager *AccountManager) postSessionActorForceClose(sessionID int64, reason clientpb.LogoutReason, message string) {
	_ = actor.PostProto(
		sessionactor.SessionActorID{SessionID: sessionID},
		&rpcpb.SessionForceCloseAsk{
			LogoutReason: int32(reason),
			Message:      message,
		},
	)
}
