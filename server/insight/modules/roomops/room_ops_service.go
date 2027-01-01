package roomops

import (
	"strconv"

	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/roomops/manager"
	"simplegoactor/server/insight/modules/roomops/model"
)

/*
Insight 运维后台房间监控、历史战绩、拍卖巡检、三榜查询与全局逻辑时钟门面服务
*/
type RoomOpsService struct {
	roomOpsManager *manager.RoomOpsManager `inject:""`
}

/*
功能: HandleListActiveRooms 分页查询全服活跃 MOBA 房间列表
*/
func (s *RoomOpsService) HandleListActiveRooms(c *httputil.AdminContext) (any, error) {
	q := c.Request.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	pageSize, _ := strconv.Atoi(q.Get("pageSize"))
	roomID, _ := strconv.ParseInt(q.Get("roomId"), 10, 64)
	status := -1
	if raw := q.Get("roomStatus"); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil {
			status = parsed
		}
	}
	return s.roomOpsManager.HandleListActiveRooms(int32(page), int32(pageSize), roomID, int32(status))
}

/*
功能: HandleGetRoomDetail 查询指定活跃房间的实时阵容、当前帧号与观战详情
*/
func (s *RoomOpsService) HandleGetRoomDetail(c *httputil.AdminContext) (any, error) {
	roomID, _ := strconv.ParseInt(c.Request.URL.Query().Get("roomId"), 10, 64)
	return s.roomOpsManager.HandleGetRoomDetail(roomID)
}

/*
功能: HandleForceDissolveRoom 管理员强制解散房间、通知成员退出并清理房间目录
*/
func (s *RoomOpsService) HandleForceDissolveRoom(c *httputil.AdminContext, req *model.ForceDissolveRoomRequest) (any, error) {
	return s.roomOpsManager.HandleForceDissolveRoom(c.Principal, c.RemoteIP, req)
}

/*
功能: HandleListHistoryRecords 按战局 ID 或参与玩家 ID 查询 3v3 历史战绩归档
*/
func (s *RoomOpsService) HandleListHistoryRecords(c *httputil.AdminContext) (any, error) {
	q := c.Request.URL.Query()
	return s.roomOpsManager.HandleListHistoryRecords(q.Get("battleId"), q.Get("playerId"))
}

/*
功能: HandleListAuctions 运维后台查询当前全服拍卖行在拍商品列表
*/
func (s *RoomOpsService) HandleListAuctions(_ *httputil.AdminContext) (any, error) {
	return s.roomOpsManager.HandleListAuctions()
}

/*
功能: HandleAdminCancelAuction 运维后台强制下架违规拍品并原子退款退货
*/
func (s *RoomOpsService) HandleAdminCancelAuction(c *httputil.AdminContext, req *model.AdminCancelAuctionRequest) (any, error) {
	return s.roomOpsManager.HandleAdminCancelAuction(c.Principal, c.RemoteIP, req)
}

/*
功能: HandleListRanks 运维后台按榜单类型查询全服三榜 Top100 排行
*/
func (s *RoomOpsService) HandleListRanks(c *httputil.AdminContext) (any, error) {
	rankType, _ := strconv.Atoi(c.Request.URL.Query().Get("rankType"))
	return s.roomOpsManager.HandleListRanks(int32(rankType))
}

/*
功能: HandleGetClock 向中心服查询当前逻辑时钟与物理时间偏移状态
*/
func (s *RoomOpsService) HandleGetClock(_ *httputil.AdminContext) (any, error) {
	return s.roomOpsManager.HandleGetClock()
}

/*
功能: HandleAdvanceClock 运维后台推进或重置全服逻辑时钟偏移量并记审计日志
*/
func (s *RoomOpsService) HandleAdvanceClock(c *httputil.AdminContext, req *model.ClockAdvanceRequest) (any, error) {
	return s.roomOpsManager.HandleAdvanceClock(c.Principal, c.RemoteIP, req)
}
