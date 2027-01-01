package db

/*
账号全局主档（位于 simplegoactor_moba.db_account，账号输入直登）
*/
type DbAccount struct {
	AccountKey  string `bson:"_id"` //全局唯一账号主键（"{loginType}:{loginName}"）
	LoginType   int32  //登录类型（1=LoginAccount）
	LoginName   string //登录账号名
	PlayerID    int64  //绑定的唯一玩家 ID（首次登录自动创角分配）
	LastLoginAt int64  //最近登录时间戳（毫秒）
	LastLoginIP string //最近登录客户端 IP
	CreatedAt   int64  //账号创建时间戳（毫秒）
	UpdatedAt   int64  //最近更新时间戳（毫秒）
}
