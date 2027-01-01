package mongo

import (
	"bytes"
	"reflect"
	"testing"

	"go.mongodb.org/mongo-driver/v2/bson"

	"simplegoactor/server/common/db"
	dbmoba "simplegoactor/server/common/db/moba"
)

/*
功能: marshalWithExactRegistry 使用项目自定义 ExactNameStructCodec Registry 序列化文档为 BSON 字节流
*/
func marshalWithExactRegistry(t *testing.T, value any) []byte {
	t.Helper()
	var buf bytes.Buffer
	valueWriter := bson.NewDocumentWriter(&buf)
	encoder := bson.NewEncoder(valueWriter)
	encoder.SetRegistry(NewBSONRegistry())
	if err := encoder.Encode(value); err != nil {
		t.Fatalf("encode %T failed: %v", value, err)
	}
	return buf.Bytes()
}

/*
功能: unmarshalWithExactRegistry 使用项目自定义 ExactNameStructCodec Registry 反序列化 BSON 字节流
*/
func unmarshalWithExactRegistry(t *testing.T, raw []byte, target any) {
	t.Helper()
	valueReader := bson.NewDocumentReader(bytes.NewReader(raw))
	decoder := bson.NewDecoder(valueReader)
	decoder.SetRegistry(NewBSONRegistry())
	if err := decoder.Decode(target); err != nil {
		t.Fatalf("decode %T failed: %v", target, err)
	}
}

/*
功能: TestExactNameStructCodecRoundTrip 验证 MOBA 数据库结构体及其子文档按 Go 原字段名编解码且可无损还原
*/
func TestExactNameStructCodecRoundTrip(t *testing.T) {
	// 1. 验证 DbAccount 的 BSON 键名与往返还原
	sourceAccount := db.DbAccount{
		AccountKey:  "1:alice",
		LoginType:   1,
		LoginName:   "alice",
		PlayerID:    100001,
		LastLoginAt: 1700000000000,
		LastLoginIP: "127.0.0.1",
		CreatedAt:   1699999000000,
		UpdatedAt:   1700000001000,
	}

	rawAccount := marshalWithExactRegistry(t, sourceAccount)

	var rawMap bson.M
	if err := bson.Unmarshal(rawAccount, &rawMap); err != nil {
		t.Fatalf("unmarshal raw bson.M failed: %v", err)
	}
	if rawMap["_id"] != "1:alice" {
		t.Fatalf("expected _id=1:alice, got %v", rawMap["_id"])
	}
	if rawMap["PlayerID"] != int64(100001) {
		t.Fatalf("expected PlayerID=100001, got %v", rawMap["PlayerID"])
	}
	if _, hasSnake := rawMap["player_id"]; hasSnake {
		t.Fatalf("unexpected snake_case key player_id in %+v", rawMap)
	}

	var decodedAccount db.DbAccount
	unmarshalWithExactRegistry(t, rawAccount, &decodedAccount)
	if !reflect.DeepEqual(sourceAccount, decodedAccount) {
		t.Fatalf("account round-trip mismatch:\ngot:  %+v\nwant: %+v", decodedAccount, sourceAccount)
	}

	// 2. 验证复杂嵌套结构体 DbPlayer（含 Heroes / Bag / Stat）往返一致
	sourcePlayer := db.DbPlayer{
		PlayerID:       100001,
		AccountKey:     "1:alice",
		LoginType:      1,
		LoginName:      "alice",
		Nickname:       "峡谷猴王",
		Gender:         1,
		Coin:           8800,
		SelectedHeroID: 1,
		SelectedPower:  2450,
		ActiveRoomID:   20001,
		Heroes: map[int32]*dbmoba.HeroDoc{
			1: {HeroID: 1, Level: 5, Exp: 120, Att: 920, Def: 460, Hp: 2600, AttSpot: 3, Power: 2450},
		},
		Bag: map[int32]*dbmoba.BagItemDoc{
			101: {ItemID: 101, Count: 5},
		},
		Stat: dbmoba.UserStatDoc{
			FightCount:   10,
			VictoryCount: 7,
			MvpCount:     3,
			Grade:        4,
		},
	}
	rawPlayer := marshalWithExactRegistry(t, sourcePlayer)
	var decodedPlayer db.DbPlayer
	unmarshalWithExactRegistry(t, rawPlayer, &decodedPlayer)
	if !reflect.DeepEqual(sourcePlayer, decodedPlayer) {
		t.Fatalf("player round-trip mismatch:\ngot:  %+v\nwant: %+v", decodedPlayer, sourcePlayer)
	}

	// 3. 验证 DbHistoryRecord 战绩文档往返一致
	sourceHistory := db.DbHistoryRecord{
		BattleID:  500001,
		RoomID:    20001,
		MatchType: 1,
		TimeText:  "2027-01-01 20:00:00",
		PlayerIDs: []int64{100001, 100002},
		Summaries: []dbmoba.BattlePlayerSummaryDoc{
			{PlayerID: 100001, HeroID: 1, Level: 5, Kills: 6, Deaths: 2, Assists: 4, IsMvp: true, IsVictory: true},
		},
		CreatedAt: 1700000000000,
	}
	rawHistory := marshalWithExactRegistry(t, sourceHistory)
	var decodedHistory db.DbHistoryRecord
	unmarshalWithExactRegistry(t, rawHistory, &decodedHistory)
	if !reflect.DeepEqual(sourceHistory, decodedHistory) {
		t.Fatalf("history round-trip mismatch:\ngot:  %+v\nwant: %+v", decodedHistory, sourceHistory)
	}
}

/*
功能: TestQueryBuilderDSL 验证基于结构体字段指针偏移的强类型查询、更新、数组路径与排序构造器
*/
func TestQueryBuilderDSL(t *testing.T) {
	dbHistory := Schema[db.DbHistoryRecord]()
	dbSummary := Schema[dbmoba.BattlePlayerSummaryDoc]()
	dbAuction := Schema[db.DbAuctionItem]()

	filter := And(
		Eq(dbHistory, &dbHistory.RoomID, int64(20001)),
		EqElem(dbHistory, &dbHistory.Summaries, dbSummary, &dbSummary.PlayerID, int64(100001)),
	)
	wantFilter := bson.D{
		{Key: "RoomID", Value: int64(20001)},
		{Key: "Summaries.PlayerID", Value: int64(100001)},
	}
	if !reflect.DeepEqual(filter.Doc, wantFilter) {
		t.Fatalf("filter mismatch: got %+v, want %+v", filter.Doc, wantFilter)
	}

	update := Set(
		AssignPos(dbHistory, &dbHistory.Summaries, dbSummary, &dbSummary.Kills, int32(8)),
		Assign(dbHistory, &dbHistory.MatchType, int32(2)),
	)
	wantUpdate := bson.D{
		{Key: "$set", Value: bson.D{
			{Key: "Summaries.$.Kills", Value: int32(8)},
			{Key: "MatchType", Value: int32(2)},
		}},
	}
	if !reflect.DeepEqual(update.Doc, wantUpdate) {
		t.Fatalf("update mismatch: got %+v, want %+v", update.Doc, wantUpdate)
	}

	rangeFilter := And(
		Gte(dbAuction, &dbAuction.CurrentPrice, int32(100)),
		Lte(dbAuction, &dbAuction.CurrentPrice, int32(500)),
	)
	if len(rangeFilter.Doc) != 1 || rangeFilter.Doc[0].Key != "$and" {
		t.Fatalf("expected conflict range filter to wrap in $and, got %+v", rangeFilter.Doc)
	}

	sortSpec := SortBy(
		Asc(dbAuction, &dbAuction.ExpireAtMs),
		Desc(dbAuction, &dbAuction.CurrentPrice),
	)
	wantSort := bson.D{
		{Key: "ExpireAtMs", Value: int32(1)},
		{Key: "CurrentPrice", Value: int32(-1)},
	}
	if !reflect.DeepEqual(sortSpec.Doc, wantSort) {
		t.Fatalf("sort mismatch: got %+v, want %+v", sortSpec.Doc, wantSort)
	}
}
