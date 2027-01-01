package manager

import (
	"fmt"
	"math/rand"
	"sort"

	"google.golang.org/protobuf/proto"

	"simplegoactor/server/center/modules/match/actor"
	"simplegoactor/server/center/modules/match/model"
	matchutil "simplegoactor/server/center/modules/match/util"
	"simplegoactor/server/center/modules/roomdirectory"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/config"
	"simplegoactor/server/common/define"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
)

/*
全服 3v3 匹配池与机器人补位管理器（运行于唯一 MatchActor 内，零 Redis、无锁串行）
*/
type MatchManager struct {
	roomDirectoryService *roomdirectory.RoomDirectoryService `inject:""`
}

/*
功能: HandleMatchJoin 单人玩家加入普通或排位 3v3 匹配池等待撮合
*/
func (m *MatchManager) HandleMatchJoin(a *actor.MatchActor, ask *rpcpb.CenterMatchJoinAsk) (*rpcpb.CenterMatchJoinAnswer, error) {
	// 去重检查
	if m.isPlayerInQueue(a, ask.GetPlayerId()) {
		return &rpcpb.CenterMatchJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_MATCH_ALREADY_MATCHING)}, nil
	}
	ticket := &model.MatchTicket{
		PlayerID:      ask.GetPlayerId(),
		GameNodeID:    ask.GetGameNodeId(),
		MatchType:     ask.GetMatchType(),
		HeroPower:     ask.GetHeroPower(),
		RoomMemberRaw: ask.GetRoomMemberRaw(),
		JoinTimeMs:    clock.NowMillis(),
	}
	if ask.GetMatchType() == int32(clientpb.MatchType_MATCH_TYPE_RANKED) {
		a.State.RankedQueue = append(a.State.RankedQueue, ticket)
	} else {
		a.State.NormalQueue = append(a.State.NormalQueue, ticket)
	}
	return &rpcpb.CenterMatchJoinAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleMatchRoomJoin 未满员好友组队房入队等待路人或机器人补位
*/
func (m *MatchManager) HandleMatchRoomJoin(a *actor.MatchActor, ask *rpcpb.CenterMatchRoomJoinAsk) (*rpcpb.CenterMatchRoomJoinAnswer, error) {
	for _, t := range a.State.TeamRoomQueue {
		if t.RoomID == ask.GetRoomId() {
			return &rpcpb.CenterMatchRoomJoinAnswer{ErrorCode: int32(clientpb.ErrorCode_MATCH_ALREADY_MATCHING)}, nil
		}
	}
	a.State.TeamRoomQueue = append(a.State.TeamRoomQueue, &model.TeamRoomMatchTicket{
		RoomID:       ask.GetRoomId(),
		RoomNodeID:   ask.GetRoomNodeId(),
		MatchType:    ask.GetMatchType(),
		IsMatchOther: ask.GetIsMatchOther(),
		MyTeamRaw:    ask.GetMyTeamRaw(),
		EnemyTeamRaw: ask.GetEnemyTeamRaw(),
		JoinTimeMs:   clock.NowMillis(),
	})
	return &rpcpb.CenterMatchRoomJoinAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleMatchCancel 将玩家从 3v3 匹配池移除并通知取消结果
*/
func (m *MatchManager) HandleMatchCancel(a *actor.MatchActor, ask *rpcpb.CenterMatchCancelAsk) (*rpcpb.CenterMatchCancelAnswer, error) {
	pid := ask.GetPlayerId()
	removed := false
	a.State.NormalQueue, removed = matchutil.RemoveTicketByPlayer(a.State.NormalQueue, pid)
	if !removed {
		a.State.RankedQueue, removed = matchutil.RemoveTicketByPlayer(a.State.RankedQueue, pid)
	}
	if ask.GetRoomId() > 0 {
		newRooms := make([]*model.TeamRoomMatchTicket, 0, len(a.State.TeamRoomQueue))
		for _, r := range a.State.TeamRoomQueue {
			if r.RoomID == ask.GetRoomId() {
				removed = true
				continue
			}
			newRooms = append(newRooms, r)
		}
		a.State.TeamRoomQueue = newRooms
	}
	if !removed {
		return &rpcpb.CenterMatchCancelAnswer{ErrorCode: int32(clientpb.ErrorCode_MATCH_NOT_MATCHING)}, nil
	}
	return &rpcpb.CenterMatchCancelAnswer{ErrorCode: 0}, nil
}

/*
功能: HandleMatchTick 100ms 周期扫描普通/排位/组队队列，满 6 人或达到提前超时即战力分队+补机器人开局
*/
func (m *MatchManager) HandleMatchTick(a *actor.MatchActor, ask *rpcpb.CenterMatchTickAsk) (*rpcpb.CenterMatchTickAnswer, error) {
	nowMs := ask.GetNowMs()
	if nowMs <= 0 {
		nowMs = clock.NowMillis()
	}
	gc := config.Global()
	matchNum := int(gc.MatchNum)
	if matchNum <= 0 {
		matchNum = define.MobaTotalMatchSize
	}
	normalWaitMs := int64(gc.TqEndMatchTime) * 1000
	if normalWaitMs <= 0 {
		normalWaitMs = 5000
	}
	rankedWaitMs := int64(gc.PaiWeiTqEndMatchTime) * 1000
	if rankedWaitMs <= 0 {
		rankedWaitMs = 30000
	}

	a.State.NormalQueue = m.processSoloQueue(a, a.State.NormalQueue, int32(clientpb.MatchType_MATCH_TYPE_NORMAL), matchNum, normalWaitMs, nowMs)
	a.State.RankedQueue = m.processSoloQueue(a, a.State.RankedQueue, int32(clientpb.MatchType_MATCH_TYPE_RANKED), matchNum, rankedWaitMs, nowMs)
	a.State.TeamRoomQueue = m.processTeamRoomQueue(a, a.State.TeamRoomQueue, normalWaitMs, nowMs)
	return &rpcpb.CenterMatchTickAnswer{Ok: true}, nil
}

func (m *MatchManager) processSoloQueue(
	a *actor.MatchActor,
	queue []*model.MatchTicket,
	matchType int32,
	targetNum int,
	earlyTimeoutMs int64,
	nowMs int64,
) []*model.MatchTicket {
	for len(queue) > 0 {
		ready := len(queue) >= targetNum || (nowMs-queue[0].JoinTimeMs) >= earlyTimeoutMs
		if !ready {
			break
		}
		take := len(queue)
		if take > targetNum {
			take = targetNum
		}
		batch := append([]*model.MatchTicket(nil), queue[:take]...)
		queue = queue[take:]
		m.launchSoloMatch(a, batch, matchType, targetNum)
	}
	return queue
}

func (m *MatchManager) launchSoloMatch(a *actor.MatchActor, humans []*model.MatchTicket, matchType int32, targetNum int) {
	if len(humans) == 0 {
		return
	}
	allocAns, err := m.roomDirectoryService.CallAllocRoomRoute(&rpcpb.CenterAllocRoomAsk{
		OwnerId:   humans[0].PlayerID,
		MatchType: matchType,
	})
	if err != nil || allocAns == nil || !allocAns.GetOk() {
		return
	}

	// 按英雄战力降序蛇形均衡分队（红蓝两队战力平衡）
	sort.Slice(humans, func(i, j int) bool { return humans[i].HeroPower > humans[j].HeroPower })
	myTeam := make([]*rpcpb.RoomPlayerEndpoint, 0, define.MobaMaxTeamSize)
	enemyTeam := make([]*rpcpb.RoomPlayerEndpoint, 0, define.MobaMaxTeamSize)
	myPower, enemyPower := int32(0), int32(0)
	for _, h := range humans {
		assignMy := len(myTeam) < define.MobaMaxTeamSize && (len(enemyTeam) >= define.MobaMaxTeamSize || myPower <= enemyPower)
		team := clientpb.TeamType_TEAM_TYPE_MY
		if !assignMy {
			team = clientpb.TeamType_TEAM_TYPE_ENEMY
		}
		raw := matchutil.PatchMemberTeam(h.RoomMemberRaw, team)
		ep := &rpcpb.RoomPlayerEndpoint{PlayerId: h.PlayerID, GameNodeId: h.GameNodeID, RoomMemberRaw: raw}
		if assignMy {
			myTeam = append(myTeam, ep)
			myPower += h.HeroPower
		} else {
			enemyTeam = append(enemyTeam, ep)
			enemyPower += h.HeroPower
		}
	}
	// 不足 6 人时补齐 AI 机器人
	half := targetNum / 2
	if half <= 0 {
		half = define.MobaMaxTeamSize
	}
	for len(myTeam) < half {
		myTeam = append(myTeam, m.newRobotEndpoint(a, clientpb.TeamType_TEAM_TYPE_MY))
	}
	for len(enemyTeam) < half {
		enemyTeam = append(enemyTeam, m.newRobotEndpoint(a, clientpb.TeamType_TEAM_TYPE_ENEMY))
	}

	seed := int32(rand.Intn(900000) + 100000)
	commonrpc.PostRoom(allocAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.CreateMatchRoom, &rpcpb.RoomCreateMatchAsk{
		RoomId:     allocAns.GetRoomId(),
		RoomUuid:   allocAns.GetRoomUuid(),
		MatchType:  matchType,
		RandomSeed: seed,
		MyTeam:     myTeam,
		EnemyTeam:  enemyTeam,
	})
}

func (m *MatchManager) processTeamRoomQueue(a *actor.MatchActor, queue []*model.TeamRoomMatchTicket, waitMs, nowMs int64) []*model.TeamRoomMatchTicket {
	remain := make([]*model.TeamRoomMatchTicket, 0, len(queue))
	for _, t := range queue {
		if t.IsMatchOther && (nowMs-t.JoinTimeMs) < waitMs {
			remain = append(remain, t)
			continue
		}
		myTeam := make([]*rpcpb.RoomPlayerEndpoint, 0, define.MobaMaxTeamSize)
		enemyTeam := make([]*rpcpb.RoomPlayerEndpoint, 0, define.MobaMaxTeamSize)
		for _, raw := range t.MyTeamRaw {
			rm := &clientpb.RoomMember{}
			_ = proto.Unmarshal(raw, rm)
			myTeam = append(myTeam, &rpcpb.RoomPlayerEndpoint{PlayerId: rm.GetPlayerId(), RoomMemberRaw: raw})
		}
		for _, raw := range t.EnemyTeamRaw {
			rm := &clientpb.RoomMember{}
			_ = proto.Unmarshal(raw, rm)
			enemyTeam = append(enemyTeam, &rpcpb.RoomPlayerEndpoint{PlayerId: rm.GetPlayerId(), RoomMemberRaw: raw})
		}
		for len(myTeam) < define.MobaMaxTeamSize {
			myTeam = append(myTeam, m.newRobotEndpoint(a, clientpb.TeamType_TEAM_TYPE_MY))
		}
		for len(enemyTeam) < define.MobaMaxTeamSize {
			enemyTeam = append(enemyTeam, m.newRobotEndpoint(a, clientpb.TeamType_TEAM_TYPE_ENEMY))
		}
		seed := int32(rand.Intn(900000) + 100000)
		commonrpc.PostRoom(t.RoomNodeID, rpcpb.RoomRpcServiceClient.CompleteTeamRoomMatch, &rpcpb.RoomCompleteTeamMatchAsk{
			RoomId:     t.RoomID,
			RandomSeed: seed,
			MyTeam:     myTeam,
			EnemyTeam:  enemyTeam,
		})
	}
	return remain
}

func (m *MatchManager) newRobotEndpoint(a *actor.MatchActor, team clientpb.TeamType) *rpcpb.RoomPlayerEndpoint {
	a.State.RobotSeq++
	botID := define.MobaBotIDBase - a.State.RobotSeq
	heroID := int32((a.State.RobotSeq % 3) + 1)
	name := fmt.Sprintf("%s_%d", matchutil.RobotNames[int(a.State.RobotSeq)%len(matchutil.RobotNames)], a.State.RobotSeq%1000)
	avatar := "jianXianHead"
	att, def, hp := int32(800), int32(400), int32(2000)
	speed := float32(2.0)
	if cfg := config.Tables().TbCharacterDefine.Get(heroID); cfg != nil {
		avatar = cfg.Avatar
		att, def, hp, speed = cfg.Att, cfg.Def, cfg.Hp, cfg.Speed
	}
	heroInfo := &clientpb.HeroInfo{
		HeroId: heroID, Level: 1, PlayerId: botID, Att: att, Def: def, Hp: hp,
		Speed: int32(speed * 10), SpeedValue: speed, Power: att + def + hp/5,
	}
	member := &clientpb.RoomMember{
		PlayerId: botID,
		Nickname: name,
		Avatar:   avatar,
		HeroId:   heroID,
		TeamType: team,
		IsRobot:  true,
		Profile: &clientpb.PlayerProfile{
			PlayerId:     botID,
			Nickname:     name,
			Avatar:       avatar,
			SelectedHero: heroInfo,
			IsRobot:      true,
			TeamType:     team,
		},
	}
	raw, _ := proto.Marshal(member)
	return &rpcpb.RoomPlayerEndpoint{PlayerId: botID, GameNodeId: 0, RoomMemberRaw: raw}
}

func (m *MatchManager) isPlayerInQueue(a *actor.MatchActor, pid int64) bool {
	for _, t := range a.State.NormalQueue {
		if t.PlayerID == pid {
			return true
		}
	}
	for _, t := range a.State.RankedQueue {
		if t.PlayerID == pid {
			return true
		}
	}
	return false
}
