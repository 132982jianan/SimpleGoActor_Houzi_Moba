package manager

import (
	"strings"

	"simplegoactor/server/center/modules/onlineroute/actor"
	"simplegoactor/server/center/modules/onlineroute/model"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点全服在线玩家路由表核心业务管理器（维护 playerId -> gameNodeId/状态/比分 权威索引）
*/
type OnlineRouteManager struct{}

func (m *OnlineRouteManager) ensureInit(a *actor.OnlineRouteActor) {
	if a.State.Account2SessionMap == nil {
		a.State.Account2SessionMap = make(map[string]*model.OnlineSessionEntry)
	}
	if a.State.Player2SessionMap == nil {
		a.State.Player2SessionMap = make(map[int64]*model.OnlineSessionEntry)
	}
}

/*
功能: HandleRegisterOnline 登记玩家所在 Game 节点并向旧节点发起跨服顶号踢线
*/
func (m *OnlineRouteManager) HandleRegisterOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterRegisterOnlineAsk) (*rpcpb.CenterRegisterOnlineAnswer, error) {
	m.ensureInit(a)
	accountKey := strings.TrimSpace(ask.GetAccountKey())
	if accountKey == "" {
		return &rpcpb.CenterRegisterOnlineAnswer{Ok: false}, nil
	}
	answer := &rpcpb.CenterRegisterOnlineAnswer{Ok: true}
	if existing, ok := a.State.Account2SessionMap[accountKey]; ok && existing != nil {
		if existing.GameNodeID != ask.GetGameNodeId() || existing.SessionID != ask.GetSessionId() {
			answer.HadOldSession = true
			answer.OldGameNodeId = existing.GameNodeID
			answer.OldSessionId = existing.SessionID
			answer.OldPlayerId = existing.PlayerID
		}
		if existing.PlayerID > 0 && existing.PlayerID != ask.GetPlayerId() {
			delete(a.State.Player2SessionMap, existing.PlayerID)
		}
	}
	entry := &model.OnlineSessionEntry{
		AccountKey: accountKey,
		PlayerID:   ask.GetPlayerId(),
		GameNodeID: ask.GetGameNodeId(),
		SessionID:  ask.GetSessionId(),
		Nickname:   ask.GetNickname(),
		Avatar:     ask.GetAvatar(),
		HeroID:     ask.GetHeroId(),
		UpdatedAt:  clock.NowMillis(),
	}
	a.State.Account2SessionMap[accountKey] = entry
	if entry.PlayerID > 0 {
		a.State.Player2SessionMap[entry.PlayerID] = entry
	}
	return answer, nil
}

/*
功能: HandleUnregisterOnline 玩家断线时按匹配 GameNodeID 安全注销在线路由
*/
func (m *OnlineRouteManager) HandleUnregisterOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterUnregisterOnlineAsk) (*rpcpb.CenterUnregisterOnlineAnswer, error) {
	m.ensureInit(a)
	accountKey := strings.TrimSpace(ask.GetAccountKey())
	if existing, ok := a.State.Account2SessionMap[accountKey]; ok && existing != nil {
		if existing.GameNodeID == ask.GetGameNodeId() && existing.SessionID == ask.GetSessionId() {
			delete(a.State.Account2SessionMap, accountKey)
			if existing.PlayerID > 0 && a.State.Player2SessionMap[existing.PlayerID] == existing {
				delete(a.State.Player2SessionMap, existing.PlayerID)
			}
		}
	}
	if ask.GetPlayerId() > 0 {
		if cur := a.State.Player2SessionMap[ask.GetPlayerId()]; cur != nil && cur.GameNodeID == ask.GetGameNodeId() && cur.SessionID == ask.GetSessionId() {
			delete(a.State.Player2SessionMap, ask.GetPlayerId())
		}
	}
	return &rpcpb.CenterUnregisterOnlineAnswer{Ok: true}, nil
}

/*
功能: HandleUpdateStatus 更新在线路由表中玩家的业务状态（大厅/组队/对局/直播）与比分
*/
func (m *OnlineRouteManager) HandleUpdateStatus(a *actor.OnlineRouteActor, ask *rpcpb.CenterUpdateOnlineStatusAsk) (*rpcpb.CenterUpdateOnlineStatusAnswer, error) {
	m.ensureInit(a)
	entry := a.State.Player2SessionMap[ask.GetPlayerId()]
	if entry == nil {
		return &rpcpb.CenterUpdateOnlineStatusAnswer{Ok: false}, nil
	}
	entry.UserStatus = ask.GetUserStatus()
	entry.RoomID = ask.GetRoomId()
	entry.RoomNodeID = ask.GetRoomNodeId()
	if ask.GetScoreText() != "" {
		entry.ScoreText = ask.GetScoreText()
	}
	if ask.GetRoomNum() > 0 {
		entry.RoomNum = ask.GetRoomNum()
	}
	if ask.GetNickname() != "" {
		entry.Nickname = ask.GetNickname()
	}
	if ask.GetAvatar() != "" {
		entry.Avatar = ask.GetAvatar()
	}
	if ask.GetHeroId() > 0 {
		entry.HeroID = ask.GetHeroId()
	}
	entry.UpdatedAt = clock.NowMillis()
	return &rpcpb.CenterUpdateOnlineStatusAnswer{Ok: true}, nil
}

/*
功能: HandleQueryOnline 查询单个玩家在线路由、业务状态与实时比分
*/
func (m *OnlineRouteManager) HandleQueryOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterQueryOnlineAsk) (*rpcpb.CenterQueryOnlineAnswer, error) {
	m.ensureInit(a)
	var entry *model.OnlineSessionEntry
	if ask.GetPlayerId() > 0 {
		entry = a.State.Player2SessionMap[ask.GetPlayerId()]
	}
	if entry == nil && strings.TrimSpace(ask.GetAccountKey()) != "" {
		entry = a.State.Account2SessionMap[strings.TrimSpace(ask.GetAccountKey())]
	}
	return buildOnlineAnswer(ask.GetPlayerId(), entry), nil
}

/*
功能: HandleBatchQueryOnline 批量查询一组玩家的在线节点、业务状态与实时比分
*/
func (m *OnlineRouteManager) HandleBatchQueryOnline(a *actor.OnlineRouteActor, ask *rpcpb.CenterBatchQueryOnlineAsk) (*rpcpb.CenterBatchQueryOnlineAnswer, error) {
	m.ensureInit(a)
	items := make([]*rpcpb.CenterQueryOnlineAnswer, 0, len(ask.GetPlayerIds()))
	for _, pid := range ask.GetPlayerIds() {
		items = append(items, buildOnlineAnswer(pid, a.State.Player2SessionMap[pid]))
	}
	return &rpcpb.CenterBatchQueryOnlineAnswer{Items: items}, nil
}

/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (m *OnlineRouteManager) HandleShutdown(a *actor.OnlineRouteActor) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}

func buildOnlineAnswer(playerID int64, entry *model.OnlineSessionEntry) *rpcpb.CenterQueryOnlineAnswer {
	if entry == nil {
		return &rpcpb.CenterQueryOnlineAnswer{Online: false, PlayerId: playerID}
	}
	return &rpcpb.CenterQueryOnlineAnswer{
		Online:     true,
		PlayerId:   entry.PlayerID,
		AccountKey: entry.AccountKey,
		GameNodeId: entry.GameNodeID,
		SessionId:  entry.SessionID,
		UserStatus: entry.UserStatus,
		RoomId:     entry.RoomID,
		RoomNodeId: entry.RoomNodeID,
		Nickname:   entry.Nickname,
		Avatar:     entry.Avatar,
		HeroId:     entry.HeroID,
		ScoreText:  entry.ScoreText,
		RoomNum:    entry.RoomNum,
	}
}
