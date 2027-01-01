package manager

import (
	"fmt"
	"regexp"
	"strings"

	"simplegoactor/server/common/access"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/configcenter"
	"simplegoactor/server/common/crypto"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/etcd"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/portal/modules/auth/model"
	"simplegoactor/server/portal/modules/gateway/httputil"
)

var validLoginNamePattern = regexp.MustCompile(`^[A-Za-z0-9_\-\.@]{1,32}$`)

/*
Portal 账号输入直登与低负载 Game WS 路由分配管理器（无微信/第三方）
*/
type AuthManager struct {
	cluster              *rpc.Cluster                       `inject:""`
	runtimeConfigService *configcenter.RuntimeConfigService `inject:""`
}

/*
功能: HandleAuthLogin 执行账号输入直登、封禁校验、db_account 初始化、HMAC 票据签发与低负载 Game WS 分配
*/
func (authManager *AuthManager) HandleAuthLogin(request *model.AuthLoginRequest, clientIP string) (*model.AuthLoginResponse, error) {
	deployCfg := authManager.runtimeConfigService.Deploy()
	loginType := clientpb.LoginType_LOGIN_TYPE_ACCOUNT
	if request.LoginType != 0 && clientpb.LoginType(request.LoginType) != clientpb.LoginType_LOGIN_TYPE_ACCOUNT {
		return nil, httputil.BadRequest("当前仅支持账号输入登录（loginType=1）")
	}

	loginName := strings.TrimSpace(request.LoginName)
	if !validLoginNamePattern.MatchString(loginName) {
		return nil, httputil.BadRequest("请输入 1~32 位字母、数字或下划线组成的账号名")
	}

	// 1. 构造全局账号主键并校验封禁状态
	accountKey := crypto.FormatAccountKey(int32(loginType), loginName)
	nowMs := clock.NowMillis()
	if blockDoc, err := access.CheckLoginBlocked(accountKey, 0, clientIP, nowMs); err == nil && blockDoc != nil {
		reasonText := strings.TrimSpace(blockDoc.Reason)
		if reasonText == "" {
			reasonText = "违反游戏规范"
		}
		return nil, httputil.Forbidden(fmt.Sprintf("账号已被封禁，原因：%s", reasonText))
	}

	// 2. 初始化或更新 db_account 主档（首次登录自动建档，具体创角在 Game AccountActor 完成）
	if mongo.Db.DbAccount != nil {
		existingAcc, err := mongo.Db.DbAccount.FindOne(accountKey)
		if err == nil && existingAcc == nil {
			_, _ = mongo.Db.DbAccount.Insert(&db.DbAccount{
				AccountKey:  accountKey,
				LoginType:   int32(loginType),
				LoginName:   loginName,
				LastLoginAt: nowMs,
				LastLoginIP: clientIP,
				CreatedAt:   nowMs,
				UpdatedAt:   nowMs,
			})
		} else if err == nil && existingAcc != nil {
			existingAcc.LastLoginAt = nowMs
			existingAcc.LastLoginIP = clientIP
			existingAcc.UpdatedAt = nowMs
			_ = mongo.Db.DbAccount.Replace(accountKey, existingAcc)
		}
	}

	// 3. 同步 Center 全局逻辑时钟偏移
	serverTimeMs := nowMs
	if clockAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.GetClockOffset, &rpcpb.CenterGetClockOffsetAsk{}); err == nil && clockAns != nil {
		clock.SetOffsetMillis(clockAns.GetOffsetMs())
		serverTimeMs = clockAns.GetServerTimeMs()
	}

	// 4. 选取当前在线会话数最少的健康 Game 节点
	chosenGameNode, err := authManager.pickLeastLoadedGameNode()
	if err != nil {
		return nil, httputil.ServiceUnavailable("当前暂无可用游戏接入服，请稍后重试")
	}

	// 5. 签发短期 HMAC-SHA256 登录票据
	expireSec := int64(config.Global().LoginTokenExpireSec)
	if expireSec <= 0 {
		expireSec = 120
	}
	expireAtMs := serverTimeMs + expireSec*1000
	token, err := crypto.SignLoginToken(deployCfg.LoginTokenSecret, crypto.LoginTokenPayload{
		LoginType: int32(loginType),
		LoginName: loginName,
		ExpireAt:  expireAtMs,
	})
	if err != nil {
		return nil, httputil.InternalError("签发登录票据失败")
	}

	return &model.AuthLoginResponse{
		Ok:               true,
		LoginType:        int32(loginType),
		LoginName:        loginName,
		Token:            token,
		ExpireAtMs:       expireAtMs,
		GameNodeID:       chosenGameNode.NodeID,
		WsURL:            chosenGameNode.PublicWSURL(),
		ServerTimeMs:     serverTimeMs,
		MinClientVersion: deployCfg.MinClientVersion,
		ClusterReady:     authManager.cluster.HasHealthyNodes(etcd.NodeKindGame, etcd.NodeKindRoom, etcd.NodeKindCenter),
	}, nil
}

func (authManager *AuthManager) pickLeastLoadedGameNode() (etcd.NodeInfo, error) {
	gameNodes := rpc.ListHealthyNodes(etcd.NodeKindGame)
	if len(gameNodes) == 0 {
		return etcd.NodeInfo{}, fmt.Errorf("no healthy game node")
	}
	if len(gameNodes) == 1 {
		return gameNodes[0], nil
	}
	bestNode := gameNodes[0]
	bestLoad := int32(1<<30 - 1)
	for _, gameNode := range gameNodes {
		statsAns, err := rpc.CallGame(gameNode.RoutingID(), rpcpb.GameRpcServiceClient.GetNodeStats, &rpcpb.GameGetNodeStatsAsk{})
		if err != nil || statsAns == nil {
			continue
		}
		if statsAns.GetOnlineSessions() < bestLoad {
			bestLoad = statsAns.GetOnlineSessions()
			bestNode = gameNode
		}
	}
	return bestNode, nil
}
