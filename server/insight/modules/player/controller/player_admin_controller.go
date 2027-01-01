package controller

import (
	"net/http"

	"simplegoactor/server/insight/modules/auth"
	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/player"
)

type PlayerAdminController struct {
	authService        *auth.AuthService          `inject:""`
	playerAdminService *player.PlayerAdminService `inject:""`
}

func (c *PlayerAdminController) RegisterRoutes(serveMux *http.ServeMux) {
	serveMux.HandleFunc("GET /api/admin/players", httputil.HandleAuthGet(c.authService, c.playerAdminService.HandleSearchPlayers))
	serveMux.HandleFunc("POST /api/admin/players/asset", httputil.HandleWriteJSON(c.authService, c.playerAdminService.HandleModifyCurrency))
	serveMux.HandleFunc("GET /api/admin/asset-logs", httputil.HandleAuthGet(c.authService, c.playerAdminService.HandleListAssetLogs))
}
