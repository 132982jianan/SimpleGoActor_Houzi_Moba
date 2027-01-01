package controller

import (
	"net/http"

	"simplegoactor/server/insight/modules/auth"
	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/roomops"
)

type RoomOpsController struct {
	authService    *auth.AuthService       `inject:""`
	roomOpsService *roomops.RoomOpsService `inject:""`
}

func (c *RoomOpsController) RegisterRoutes(serveMux *http.ServeMux) {
	serveMux.HandleFunc("GET /api/admin/rooms", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleListActiveRooms))
	serveMux.HandleFunc("GET /api/admin/rooms/detail", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleGetRoomDetail))
	serveMux.HandleFunc("POST /api/admin/rooms/dissolve", httputil.HandleWriteJSON(c.authService, c.roomOpsService.HandleForceDissolveRoom))
	serveMux.HandleFunc("GET /api/admin/records", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleListHistoryRecords))
	serveMux.HandleFunc("GET /api/admin/auctions", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleListAuctions))
	serveMux.HandleFunc("POST /api/admin/auctions/cancel", httputil.HandleWriteJSON(c.authService, c.roomOpsService.HandleAdminCancelAuction))
	serveMux.HandleFunc("GET /api/admin/ranks", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleListRanks))
	serveMux.HandleFunc("GET /api/admin/clock", httputil.HandleAuthGet(c.authService, c.roomOpsService.HandleGetClock))
	serveMux.HandleFunc("POST /api/admin/clock/advance", httputil.HandleWriteJSON(c.authService, c.roomOpsService.HandleAdvanceClock))
}
