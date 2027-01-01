package model

import (
	"simplegoactor/server/common/datastructure/skiplist"
	"simplegoactor/server/common/proto/clientpb"
)

/*
单张全服排行榜内存模型（Skiplist 跳表排序索引 + 玩家展示档案映射）
*/
type RankBoard struct {
	List    *skiplist.SkipList[int64]         //O(log N) 跳表排行索引
	Entries map[int64]*clientpb.RankUserEntry //playerID -> 榜单展示条目快照
}
