package player

import (
	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/player/manager"
	"simplegoactor/server/insight/modules/player/model"
)

/*
Insight 运维后台玩家管理门面服务（对接 HTTP Controller 与 PlayerAdminManager）
*/
type PlayerAdminService struct {
	playerAdminManager *manager.PlayerAdminManager `inject:""`
}

/*
功能: HandleSearchPlayers 按 ID/账号/昵称查询 MOBA 玩家档案并合并在线实时数据
*/
func (s *PlayerAdminService) HandleSearchPlayers(adminContext *httputil.AdminContext) (any, error) {
	keyword := adminContext.Request.URL.Query().Get("keyword")
	if keyword == "" {
		keyword = adminContext.Request.URL.Query().Get("playerId")
	}
	if keyword == "" {
		keyword = adminContext.Request.URL.Query().Get("account")
	}
	return s.playerAdminManager.HandleSearchPlayers(keyword)
}

/*
功能: HandleModifyCurrency 运维后台在线/离线调整玩家金币、道具或解锁英雄并写流水
*/
func (s *PlayerAdminService) HandleModifyCurrency(adminContext *httputil.AdminContext, req *model.PlayerModifyCurrencyRequest) (any, error) {
	return s.playerAdminManager.HandleModifyCurrency(adminContext.Principal, adminContext.RemoteIP, req)
}

/*
功能: HandleListAssetLogs 按玩家 ID 与变动原因查询金币/道具审计流水
*/
func (s *PlayerAdminService) HandleListAssetLogs(adminContext *httputil.AdminContext) (any, error) {
	q := adminContext.Request.URL.Query()
	return s.playerAdminManager.HandleListAssetLogs(q.Get("playerId"), q.Get("reason"))
}
