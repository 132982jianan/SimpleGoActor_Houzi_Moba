package manager

import (
	"google.golang.org/protobuf/proto"

	"simplegoactor/server/center/modules/rank/actor"
	"simplegoactor/server/center/modules/rank/model"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/datastructure/skiplist"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
全服跳表三榜管理器（活跃榜 / 战力榜 / 战绩榜，零 Redis，O(log N) 实时更新与查询）
*/
type RankManager struct{}

func (m *RankManager) ensureLoaded(a *actor.RankActor) {
	if a.State.Boards == nil {
		a.State.Boards = map[int32]*model.RankBoard{
			int32(clientpb.RankType_RANK_TYPE_ACTIVE): {List: skiplist.New[int64](), Entries: make(map[int64]*clientpb.RankUserEntry)},
			int32(clientpb.RankType_RANK_TYPE_POWER):  {List: skiplist.New[int64](), Entries: make(map[int64]*clientpb.RankUserEntry)},
			int32(clientpb.RankType_RANK_TYPE_COMBAT): {List: skiplist.New[int64](), Entries: make(map[int64]*clientpb.RankUserEntry)},
		}
	}
	if a.State.Loaded || mongo.Db.DbPlayer == nil {
		a.State.Loaded = true
		return
	}
	a.State.Loaded = true
	players, err := mongo.Db.DbPlayer.FindMany(mongo.All[db.DbPlayer](), mongo.NoSort[db.DbPlayer](), 5000)
	if err != nil {
		return
	}
	nowMs := clock.NowMillis()
	for _, p := range players {
		if p == nil || p.IsRobot {
			continue
		}
		entry := &clientpb.RankUserEntry{
			PlayerId:     p.PlayerID,
			HeroId:       p.SelectedHeroID,
			Gender:       p.Gender,
			HeroLevel:    p.SelectedLevel,
			HeroPower:    p.SelectedPower,
			HeroAtt:      p.SelectedAtt,
			HeroDef:      p.SelectedDef,
			Nickname:     p.Nickname,
			Avatar:       p.Avatar,
			FansCount:    p.Stat.FansCount,
			Grade:        p.Stat.Grade,
			VictoryCount: p.Stat.VictoryCount,
			FightCount:   p.Stat.FightCount,
			MvpCount:     p.Stat.MvpCount,
			ActiveValue:  p.Flag.WeekActiveValue,
		}
		m.upsertBoard(a, int32(clientpb.RankType_RANK_TYPE_ACTIVE), p.PlayerID, int64(p.Flag.WeekActiveValue), nowMs, entry)
		m.upsertBoard(a, int32(clientpb.RankType_RANK_TYPE_POWER), p.PlayerID, int64(p.SelectedPower), nowMs, entry)
		combatScore := int64(p.Stat.Grade)*100000 + int64(p.Stat.VictoryCount)*100 + int64(p.Stat.MvpCount)
		m.upsertBoard(a, int32(clientpb.RankType_RANK_TYPE_COMBAT), p.PlayerID, combatScore, nowMs, entry)
	}
}

func (m *RankManager) upsertBoard(a *actor.RankActor, rankType int32, playerID, score, nowMs int64, entry *clientpb.RankUserEntry) {
	board := a.State.Boards[rankType]
	if board == nil {
		return
	}
	board.List.Upsert(playerID, score, nowMs)
	cloned := proto.Clone(entry).(*clientpb.RankUserEntry)
	board.Entries[playerID] = cloned
}

/*
功能: HandleRankUpdate 更新玩家三榜跳表分数与展示档案并标记持久化
*/
func (m *RankManager) HandleRankUpdate(a *actor.RankActor, ask *rpcpb.CenterRankUpdateAsk) (*rpcpb.CenterRankUpdateAnswer, error) {
	m.ensureLoaded(a)
	entry := &clientpb.RankUserEntry{}
	if proto.Unmarshal(ask.GetRankEntryRaw(), entry) == nil {
		m.upsertBoard(a, ask.GetRankType(), ask.GetPlayerId(), ask.GetSortScore(), clock.NowMillis(), entry)
	}
	return &rpcpb.CenterRankUpdateAnswer{Ok: true}, nil
}

/*
功能: HandleRankQuery 从 Skiplist 跳表查询 Top-N 榜单及请求者个人排名
*/
func (m *RankManager) HandleRankQuery(a *actor.RankActor, ask *rpcpb.CenterRankQueryAsk) (*rpcpb.CenterRankQueryAnswer, error) {
	m.ensureLoaded(a)
	board := a.State.Boards[ask.GetRankType()]
	if board == nil {
		return &rpcpb.CenterRankQueryAnswer{ErrorCode: int32(clientpb.ErrorCode_ERROR_CODE_INVALID_PARAM)}, nil
	}
	limit := int(ask.GetLimit())
	if limit <= 0 || limit > 100 {
		limit = 50
	}
	topEntries := board.List.TopN(limit)
	rawList := make([][]byte, 0, len(topEntries))
	for i, item := range topEntries {
		e := board.Entries[item.Key]
		if e == nil {
			continue
		}
		cloned := proto.Clone(e).(*clientpb.RankUserEntry)
		cloned.Rank = int32(i + 1)
		if b, err := proto.Marshal(cloned); err == nil {
			rawList = append(rawList, b)
		}
	}
	myRank, _, _ := board.List.GetRank(ask.GetPlayerId())
	return &rpcpb.CenterRankQueryAnswer{
		ErrorCode:      0,
		MyRanking:      int32(myRank),
		RankEntriesRaw: rawList,
	}, nil
}
