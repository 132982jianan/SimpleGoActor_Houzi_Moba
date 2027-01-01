package manager

import (
	"fmt"
	"strconv"
	"strings"

	"google.golang.org/protobuf/proto"

	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/db"
	"simplegoactor/server/common/mongo"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	"simplegoactor/server/common/rpc"
	"simplegoactor/server/insight/modules/auth"
	"simplegoactor/server/insight/modules/gateway/httputil"
	"simplegoactor/server/insight/modules/roomops/model"
)

/*
Insight MOBA 活跃房间监控、强解、历史战绩、拍卖巡检、三榜查询与全局逻辑时钟管理器
*/
type RoomOpsManager struct {
	authService *auth.AuthService `inject:""`
}

/*
功能: HandleListActiveRooms 分页查询全服活跃 MOBA 房间列表
*/
func (m *RoomOpsManager) HandleListActiveRooms(page, pageSize int32, roomID int64, roomStatus int32) (map[string]any, error) {
	if !rpc.HasDefaultCluster() {
		return nil, httputil.ServiceUnavailable("cluster rpc unavailable")
	}
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.ListActiveRooms, &rpcpb.CenterListActiveRoomsAsk{
		Page: page, PageSize: pageSize, RoomId: roomID, RoomStatus: roomStatus,
	})
	if err != nil || ans == nil {
		return nil, httputil.ServiceUnavailable("查询中心服活跃房间列表失败")
	}
	items := make([]map[string]any, 0, len(ans.GetItems()))
	for _, it := range ans.GetItems() {
		items = append(items, map[string]any{
			"roomId":         it.GetRoomId(),
			"roomUuid":       it.GetRoomUuid(),
			"roomNodeId":     it.GetRoomNodeId(),
			"ownerId":        it.GetOwnerId(),
			"matchType":      it.GetMatchType(),
			"roomStatus":     it.GetRoomStatus(),
			"memberCount":    it.GetMemberCount(),
			"spectatorCount": it.GetSpectatorCount(),
			"currentFrame":   it.GetCurrentFrame(),
			"scoreText":      it.GetScoreText(),
			"createdAtMs":    it.GetCreatedAtMs(),
		})
	}
	return map[string]any{"total": ans.GetTotal(), "items": items}, nil
}

/*
功能: HandleGetRoomDetail 查询指定活跃房间的实时阵容、当前帧号与观战详情
*/
func (m *RoomOpsManager) HandleGetRoomDetail(roomID int64) (map[string]any, error) {
	if roomID <= 0 {
		return nil, httputil.BadRequest("roomId 必须为正整数")
	}
	routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: roomID})
	if err != nil || routeAns == nil || !routeAns.GetFound() {
		return nil, httputil.NotFound("房间不存在或已解散")
	}
	snapAns, err := rpc.CallRoom(routeAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.GetRoomSnapshot, &rpcpb.RoomGetSnapshotAsk{RoomId: roomID})
	if err != nil || snapAns == nil || !snapAns.GetFound() {
		return nil, httputil.NotFound("目标 Room 节点上未找到该活跃房间")
	}
	pbRoom := &clientpb.RoomInfo{}
	_ = proto.Unmarshal(snapAns.GetRoomInfoRaw(), pbRoom)
	return map[string]any{
		"roomId":         snapAns.GetRoomId(),
		"roomUuid":       snapAns.GetRoomUuid(),
		"roomNodeId":     routeAns.GetRoomNodeId(),
		"roomStatus":     snapAns.GetRoomStatus(),
		"currentFrame":   snapAns.GetCurrentFrame(),
		"spectatorCount": snapAns.GetSpectatorCount(),
		"scoreText":      snapAns.GetScoreText(),
		"myTeam":         pbRoom.GetMyTeam(),
		"enemyTeam":      pbRoom.GetEnemyTeam(),
	}, nil
}

/*
功能: HandleForceDissolveRoom 管理员强制解散房间、通知成员退出并清理房间目录
*/
func (m *RoomOpsManager) HandleForceDissolveRoom(principal *httputil.AdminPrincipal, remoteIP string, req *model.ForceDissolveRoomRequest) (map[string]any, error) {
	if req == nil || req.RoomID <= 0 {
		return nil, httputil.BadRequest("roomId 必须为正整数")
	}
	routeAns, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.QueryRoomRoute, &rpcpb.CenterQueryRoomRouteAsk{RoomId: req.RoomID})
	if err != nil || routeAns == nil || !routeAns.GetFound() {
		return nil, httputil.NotFound("房间不存在或已结束")
	}
	reason := strings.TrimSpace(req.Reason)
	if reason == "" {
		reason = "管理员强制解散"
	}
	ans, rpcErr := rpc.CallRoom(routeAns.GetRoomNodeId(), rpcpb.RoomRpcServiceClient.ForceDissolveRoom, &rpcpb.RoomForceDissolveAsk{
		RoomId: req.RoomID, Operator: principal.Username, Reason: reason,
	})
	if rpcErr != nil || ans == nil || !ans.GetOk() {
		return nil, httputil.ServiceUnavailable("强解房间失败")
	}
	_, _ = rpc.CallCenter(rpcpb.CenterRpcServiceClient.ReleaseRoomRoute, &rpcpb.CenterReleaseRoomRouteAsk{
		RoomId: req.RoomID, RoomUuid: routeAns.GetRoomUuid(), RoomNodeId: routeAns.GetRoomNodeId(),
	})
	m.authService.RecordAuditLog(principal.Username, "room", "room.force_dissolve", fmt.Sprintf("room:%d", req.RoomID),
		fmt.Sprintf("roomNodeId=%d reason=%s", routeAns.GetRoomNodeId(), reason), true, "ok", remoteIP)
	return map[string]any{"roomId": req.RoomID, "message": ans.GetMessage()}, nil
}

/*
功能: HandleListHistoryRecords 按战局 ID 或参与玩家 ID 查询 3v3 历史战绩归档
*/
func (m *RoomOpsManager) HandleListHistoryRecords(rawBattleID, rawPlayerID string) ([]*db.DbHistoryRecord, error) {
	if mongo.Db.DbHistoryRecord == nil {
		return nil, httputil.ServiceUnavailable("history record db unavailable")
	}
	schema := mongo.Schema[db.DbHistoryRecord]()
	var filter mongo.Filter[db.DbHistoryRecord] = mongo.All[db.DbHistoryRecord]()
	if bid, err := strconv.ParseInt(strings.TrimSpace(rawBattleID), 10, 64); err == nil && bid > 0 {
		filter = mongo.Eq(schema, &schema.BattleID, bid)
	} else if pid, err := strconv.ParseInt(strings.TrimSpace(rawPlayerID), 10, 64); err == nil && pid > 0 {
		filter = mongo.Contains(schema, &schema.PlayerIDs, pid)
	}
	docs, err := mongo.Db.DbHistoryRecord.FindMany(filter, mongo.SortBy(mongo.Desc(schema, &schema.CreatedAt)), 50)
	if err != nil {
		return nil, httputil.ServiceUnavailable(err.Error())
	}
	return docs, nil
}

/*
功能: HandleListAuctions 运维后台查询当前全服拍卖行在拍商品列表
*/
func (m *RoomOpsManager) HandleListAuctions() ([]*clientpb.AuctionItemInfo, error) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AuctionList, &rpcpb.CenterAuctionListAsk{})
	if err != nil || ans == nil {
		return nil, httputil.ServiceUnavailable("查询拍卖行列表失败")
	}
	items := make([]*clientpb.AuctionItemInfo, 0, len(ans.GetAuctionItemsRaw()))
	for _, raw := range ans.GetAuctionItemsRaw() {
		it := &clientpb.AuctionItemInfo{}
		if proto.Unmarshal(raw, it) == nil {
			items = append(items, it)
		}
	}
	return items, nil
}

/*
功能: HandleAdminCancelAuction 运维后台强制下架违规拍品并原子退款退货
*/
func (m *RoomOpsManager) HandleAdminCancelAuction(principal *httputil.AdminPrincipal, remoteIP string, req *model.AdminCancelAuctionRequest) (map[string]any, error) {
	if req == nil || req.AuctionID <= 0 {
		return nil, httputil.BadRequest("auctionId 必须为正整数")
	}
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.AuctionAdminCancel, &rpcpb.CenterAuctionAdminCancelAsk{
		AuctionId: req.AuctionID, Operator: principal.Username, Reason: req.Reason,
	})
	if err != nil || ans == nil || !ans.GetOk() {
		return nil, httputil.BadRequest("下架拍品失败")
	}
	m.authService.RecordAuditLog(principal.Username, "auction", "auction.cancel", fmt.Sprintf("auction:%d", req.AuctionID), req.Reason, true, "ok", remoteIP)
	return map[string]any{"auctionId": req.AuctionID, "message": ans.GetMessage()}, nil
}

/*
功能: HandleListRanks 运维后台按榜单类型查询全服三榜 Top100 排行
*/
func (m *RoomOpsManager) HandleListRanks(rankType int32) ([]*clientpb.RankUserEntry, error) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.RankQuery, &rpcpb.CenterRankQueryAsk{
		RankType: rankType, Limit: 100,
	})
	if err != nil || ans == nil {
		return nil, httputil.ServiceUnavailable("查询排行榜失败")
	}
	out := make([]*clientpb.RankUserEntry, 0, len(ans.GetRankEntriesRaw()))
	for _, raw := range ans.GetRankEntriesRaw() {
		e := &clientpb.RankUserEntry{}
		if proto.Unmarshal(raw, e) == nil {
			out = append(out, e)
		}
	}
	return out, nil
}

/*
功能: HandleGetClock 向中心服查询当前逻辑时钟与物理时间偏移状态
*/
func (m *RoomOpsManager) HandleGetClock() (map[string]any, error) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.GetClockOffset, &rpcpb.CenterGetClockOffsetAsk{})
	if err != nil || ans == nil {
		return map[string]any{"offsetMs": clock.OffsetMillis(), "serverTimeMs": clock.NowMillis()}, nil
	}
	clock.SetOffsetMillis(ans.GetOffsetMs())
	return map[string]any{
		"physicalTimeMs": ans.GetServerTimeMs() - ans.GetOffsetMs(),
		"offsetMs":       ans.GetOffsetMs(),
		"serverTimeMs":   ans.GetServerTimeMs(),
	}, nil
}

/*
功能: HandleAdvanceClock 运维后台推进或重置全服逻辑时钟偏移量并记审计日志
*/
func (m *RoomOpsManager) HandleAdvanceClock(principal *httputil.AdminPrincipal, remoteIP string, req *model.ClockAdvanceRequest) (map[string]any, error) {
	ans, err := rpc.CallCenter(rpcpb.CenterRpcServiceClient.SyncClockAdvance, &rpcpb.CenterSyncClockAdvanceAsk{
		DeltaMs: req.DeltaSeconds * 1000, ResetZero: req.ResetZero,
	})
	if err != nil || ans == nil || !ans.GetOk() {
		return nil, httputil.ServiceUnavailable("调整中心服逻辑时钟失败")
	}
	clock.SetOffsetMillis(ans.GetOffsetMs())
	m.authService.RecordAuditLog(principal.Username, "clock", "clock.advance", "global_clock",
		fmt.Sprintf("deltaSec=%d resetZero=%v newOffsetMs=%d", req.DeltaSeconds, req.ResetZero, ans.GetOffsetMs()), true, "ok", remoteIP)
	return map[string]any{
		"physicalTimeMs": ans.GetServerTimeMs() - ans.GetOffsetMs(),
		"offsetMs":       ans.GetOffsetMs(),
		"serverTimeMs":   ans.GetServerTimeMs(),
	}, nil
}
