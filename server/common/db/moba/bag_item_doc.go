package moba

/*
玩家背包道具条目子文档
*/
type BagItemDoc struct {
	ItemID int32 //道具配置 ID
	Count  int32 //持有数量
	Type   int32 //道具类型
	IsUse  bool  //是否已装配使用
}
