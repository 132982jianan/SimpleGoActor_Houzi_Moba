package model

/*
Portal 账号输入直登请求体（POST /api/login，无微信第三方，输入账号名即可登录）
*/
type AuthLoginRequest struct {
	LoginType int32  `json:"loginType"` //可选，默认 1（LOGIN_TYPE_ACCOUNT）
	LoginName string `json:"loginName"` //账号名（1~32 位字母/数字/下划线/点/短横线）
}
