package db

/*
离线私聊暂存文档（位于 simplegoactor_moba.db_offline_chat）
*/
type DbOfflineChat struct {
	ID         int64  `bson:"_id"` //离线私聊唯一 ID
	ToPlayerID int64  //接收者玩家 ID
	ChatMsgRaw []byte //序列化 clientpb.ChatMessage
	CreatedAt  int64  //发送时间戳（毫秒）
}
