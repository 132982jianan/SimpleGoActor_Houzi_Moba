package manager

import (
	"fmt"
	"math/rand/v2"
	"sort"

	"simplegoactor/server/center/modules/roomdirectory/actor"
	"simplegoactor/server/center/modules/roomdirectory/model"
	"simplegoactor/server/common/clock"
	"simplegoactor/server/common/etcd"
	"simplegoactor/server/common/id"
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/common/proto/rpcpb"
	commonrpc "simplegoactor/server/common/rpc"
)

/*
Center 节点全服活跃房间目录管理器（按最少活跃房负载分配 Room 节点并维护房间/成员映射）
*/
type RoomDirectoryManager struct {
	idService *id.IDService `inject:""`
}

func (m *RoomDirectoryManager) ensureInit(a *actor.RoomDirectoryActor) {
	if a.State.RoomID2RouteMap == nil {
		a.State.RoomID2RouteMap = make(map[int64]*model.RoomRouteEntry)
	}
	if a.State.PlayerID2RoomID == nil {
		a.State.PlayerID2RoomID = make(map[int64]int64)
	}
	if a.State.NodeID2RoomCount == nil {
		a.State.NodeID2RoomCount = make(map[int32]int32)
	}
}

/*
功能: HandleAllocRoomRoute 按最少活跃房负载挑选 Room 节点并预占房间目录
*/
func (m *RoomDirectoryManager) HandleAllocRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterAllocRoomAsk) (*rpcpb.CenterAllocRoomAnswer, error) {
	m.ensureInit(a)
	roomNodeID, ok := m.pickLeastLoadedRoomNode(a)
	if !ok {
		return &rpcpb.CenterAllocRoomAnswer{Ok: false, ErrorCode: int32(clientpb.ErrorCode_ERROR_CODE_SERVICE_UNAVAILABLE)}, nil
	}
	roomID, err := m.idService.NextRoomID()
	if err != nil {
		return &rpcpb.CenterAllocRoomAnswer{Ok: false, ErrorCode: int32(clientpb.ErrorCode_ERROR_CODE_UNKNOWN)}, nil
	}
	nowMs := clock.NowMillis()
	roomUUID := fmt.Sprintf("moba_%d_%d_%d", nowMs, roomID, rand.IntN(9000)+1000)

	memberSet := make(map[int64]bool, 6)
	if ask.GetOwnerId() > 0 {
		memberSet[ask.GetOwnerId()] = true
		a.State.PlayerID2RoomID[ask.GetOwnerId()] = roomID
	}
	a.State.RoomID2RouteMap[roomID] = &model.RoomRouteEntry{
		RoomID:      roomID,
		RoomUUID:    roomUUID,
		RoomNodeID:  roomNodeID,
		OwnerID:     ask.GetOwnerId(),
		MatchType:   ask.GetMatchType(),
		RoomStatus:  int32(clientpb.RoomStatus_ROOM_STATUS_WAITING),
		MemberSet:   memberSet,
		CreatedAtMs: nowMs,
		UpdatedAtMs: nowMs,
	}
	a.State.NodeID2RoomCount[roomNodeID]++
	return &rpcpb.CenterAllocRoomAnswer{Ok: true, RoomId: roomID, RoomUuid: roomUUID, RoomNodeId: roomNodeID}, nil
}

/*
功能: HandleQueryRoomRoute 按 roomId 查询承载该房间的 Room 节点路由
*/
func (m *RoomDirectoryManager) HandleQueryRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterQueryRoomRouteAsk) (*rpcpb.CenterQueryRoomRouteAnswer, error) {
	m.ensureInit(a)
	entry := a.State.RoomID2RouteMap[ask.GetRoomId()]
	if entry == nil {
		return &rpcpb.CenterQueryRoomRouteAnswer{Found: false}, nil
	}
	return &rpcpb.CenterQueryRoomRouteAnswer{
		Found:      true,
		RoomId:     entry.RoomID,
		RoomUuid:   entry.RoomUUID,
		RoomNodeId: entry.RoomNodeID,
		RoomStatus: entry.RoomStatus,
	}, nil
}

/*
功能: HandleQueryPlayerRoomRoute 按 playerId 反查当前所在活跃房间与 Room 节点路由
*/
func (m *RoomDirectoryManager) HandleQueryPlayerRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterQueryPlayerRoomAsk) (*rpcpb.CenterQueryPlayerRoomAnswer, error) {
	m.ensureInit(a)
	roomID := a.State.PlayerID2RoomID[ask.GetPlayerId()]
	if roomID <= 0 {
		return &rpcpb.CenterQueryPlayerRoomAnswer{Found: false}, nil
	}
	entry := a.State.RoomID2RouteMap[roomID]
	if entry == nil {
		delete(a.State.PlayerID2RoomID, ask.GetPlayerId())
		return &rpcpb.CenterQueryPlayerRoomAnswer{Found: false}, nil
	}
	return &rpcpb.CenterQueryPlayerRoomAnswer{
		Found:      true,
		RoomId:     entry.RoomID,
		RoomUuid:   entry.RoomUUID,
		RoomNodeId: entry.RoomNodeID,
		RoomStatus: entry.RoomStatus,
	}, nil
}

/*
功能: HandleUpdateRoomMeta 同步刷新房间目录中的房间状态、帧号、观战数、比分与成员索引
*/
func (m *RoomDirectoryManager) HandleUpdateRoomMeta(a *actor.RoomDirectoryActor, ask *rpcpb.CenterUpdateRoomMetaAsk) (*rpcpb.CenterUpdateRoomMetaAnswer, error) {
	m.ensureInit(a)
	entry := a.State.RoomID2RouteMap[ask.GetRoomId()]
	if entry == nil {
		return &rpcpb.CenterUpdateRoomMetaAnswer{Ok: true}, nil
	}
	if ask.GetOwnerId() > 0 {
		entry.OwnerID = ask.GetOwnerId()
	}
	entry.MatchType = ask.GetMatchType()
	entry.RoomStatus = ask.GetRoomStatus()
	entry.MemberCount = ask.GetMemberCount()
	entry.SpectatorCount = ask.GetSpectatorCount()
	entry.CurrentFrame = ask.GetCurrentFrame()
	if ask.GetScoreText() != "" {
		entry.ScoreText = ask.GetScoreText()
	}
	// 重建玩家 -> 房间索引
	for oldPID := range entry.MemberSet {
		if a.State.PlayerID2RoomID[oldPID] == entry.RoomID {
			delete(a.State.PlayerID2RoomID, oldPID)
		}
	}
	entry.MemberSet = make(map[int64]bool, len(ask.GetMemberPlayerIds()))
	for _, pid := range ask.GetMemberPlayerIds() {
		if pid > 0 {
			entry.MemberSet[pid] = true
			a.State.PlayerID2RoomID[pid] = entry.RoomID
		}
	}
	entry.UpdatedAtMs = clock.NowMillis()
	return &rpcpb.CenterUpdateRoomMetaAnswer{Ok: true}, nil
}

/*
功能: HandleReleaseRoomRoute 清理已结束房间目录映射及所有成员房间占用索引
*/
func (m *RoomDirectoryManager) HandleReleaseRoomRoute(a *actor.RoomDirectoryActor, ask *rpcpb.CenterReleaseRoomRouteAsk) (*rpcpb.CenterReleaseRoomRouteAnswer, error) {
	m.ensureInit(a)
	entry := a.State.RoomID2RouteMap[ask.GetRoomId()]
	if entry == nil {
		return &rpcpb.CenterReleaseRoomRouteAnswer{Ok: true}, nil
	}
	if ask.GetRoomUuid() != "" && entry.RoomUUID != ask.GetRoomUuid() {
		return &rpcpb.CenterReleaseRoomRouteAnswer{Ok: true}, nil
	}
	for pid := range entry.MemberSet {
		if a.State.PlayerID2RoomID[pid] == entry.RoomID {
			delete(a.State.PlayerID2RoomID, pid)
		}
	}
	delete(a.State.RoomID2RouteMap, ask.GetRoomId())
	if a.State.NodeID2RoomCount[entry.RoomNodeID] > 0 {
		a.State.NodeID2RoomCount[entry.RoomNodeID]--
	}
	return &rpcpb.CenterReleaseRoomRouteAnswer{Ok: true}, nil
}

/*
功能: HandleListActiveRooms 分页查询全服活跃 MOBA 房间列表
*/
func (m *RoomDirectoryManager) HandleListActiveRooms(a *actor.RoomDirectoryActor, ask *rpcpb.CenterListActiveRoomsAsk) (*rpcpb.CenterListActiveRoomsAnswer, error) {
	m.ensureInit(a)
	all := make([]*model.RoomRouteEntry, 0, len(a.State.RoomID2RouteMap))
	for _, entry := range a.State.RoomID2RouteMap {
		if entry == nil {
			continue
		}
		if ask.GetRoomId() > 0 && entry.RoomID != ask.GetRoomId() {
			continue
		}
		if ask.GetRoomStatus() >= 0 && entry.RoomStatus != ask.GetRoomStatus() {
			continue
		}
		all = append(all, entry)
	}
	sort.Slice(all, func(i, j int) bool { return all[i].CreatedAtMs > all[j].CreatedAtMs })
	page := int(ask.GetPage())
	if page <= 0 {
		page = 1
	}
	pageSize := int(ask.GetPageSize())
	if pageSize <= 0 || pageSize > 100 {
		pageSize = 20
	}
	start := (page - 1) * pageSize
	if start >= len(all) {
		return &rpcpb.CenterListActiveRoomsAnswer{Total: int32(len(all))}, nil
	}
	end := start + pageSize
	if end > len(all) {
		end = len(all)
	}
	items := make([]*rpcpb.ActiveMobaRoomItem, 0, end-start)
	for _, e := range all[start:end] {
		items = append(items, &rpcpb.ActiveMobaRoomItem{
			RoomId:         e.RoomID,
			RoomUuid:       e.RoomUUID,
			RoomNodeId:     e.RoomNodeID,
			OwnerId:        e.OwnerID,
			MatchType:      e.MatchType,
			RoomStatus:     e.RoomStatus,
			MemberCount:    e.MemberCount,
			SpectatorCount: e.SpectatorCount,
			CurrentFrame:   e.CurrentFrame,
			ScoreText:      e.ScoreText,
			CreatedAtMs:    e.CreatedAtMs,
		})
	}
	return &rpcpb.CenterListActiveRoomsAnswer{Total: int32(len(all)), Items: items}, nil
}

/*
功能: HandleShutdown 优雅停服清理本 Actor 运行态与定时器资源
*/
func (m *RoomDirectoryManager) HandleShutdown(a *actor.RoomDirectoryActor) (*rpcpb.CenterActorShutdownAnswer, error) {
	a.Close()
	return &rpcpb.CenterActorShutdownAnswer{Ok: true}, nil
}

func (m *RoomDirectoryManager) pickLeastLoadedRoomNode(a *actor.RoomDirectoryActor) (int32, bool) {
	roomNodes := commonrpc.ListHealthyNodes(etcd.NodeKindRoom)
	if len(roomNodes) == 0 {
		return 0, false
	}
	bestNodeID := roomNodes[0].RoutingID()
	bestLoad := a.State.NodeID2RoomCount[bestNodeID]
	for _, node := range roomNodes[1:] {
		idVal := node.RoutingID()
		if load := a.State.NodeID2RoomCount[idVal]; load < bestLoad {
			bestLoad = load
			bestNodeID = idVal
		}
	}
	return bestNodeID, true
}
