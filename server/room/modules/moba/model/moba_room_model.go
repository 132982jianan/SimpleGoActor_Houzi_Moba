package model

import "simplegoactor/server/common/proto/clientpb"

/*
3v3 组队与帧同步战斗房间核心内存模型（仅由所属 MobaRoomActor 单写者访问）
*/
type MobaRoomModel struct {
	RoomID          int64                                     //房间 ID
	RoomUUID        string                                    //全局唯一房间 UUID
	OwnerID         int64                                     //房主玩家 ID
	MatchType       clientpb.MatchType                        //匹配模式（普通/排位/组队房）
	RoomStatus      clientpb.RoomStatus                       //当前生命周期状态
	RandomSeed      int32                                     //确定性随机数种子
	ScoreText       string                                    //战内实时比分文案
	CreatedAtMs     int64                                     //建房时间戳（毫秒）
	LoadStartAtMs   int64                                     //进入加载阶段时间戳（毫秒）
	BattleStartAtMs int64                                     //正式开战时间戳（毫秒）
	FirstOverAtMs   int64                                     //首份结算上报时间戳（毫秒）
	CurrentFrame    int32                                     //当前逻辑帧号（0 起递增）
	Settled         bool                                      //是否已完成最终结算归档
	Members         map[int64]*RoomMemberEntry                //playerID -> 成员条目
	MemberList      []int64                                   //保持入队顺序的成员 ID 列表
	Spectators      map[int64]*LiveSpectatorEntry             //viewerPlayerID -> 直播观众条目
	FrameHistory    map[int32]map[int64][]*clientpb.FrameHandle //历史逻辑帧存储（补帧与直播批推源）
}

/*
功能: BuildRoomInfoProto 将房间内存状态组装为客户端展示用 RoomInfo Protobuf 快照
*/
func (r *MobaRoomModel) BuildRoomInfoProto() *clientpb.RoomInfo {
	myTeam := make([]*clientpb.RoomMember, 0, 3)
	enemyTeam := make([]*clientpb.RoomMember, 0, 3)
	for _, pid := range r.MemberList {
		m := r.Members[pid]
		if m == nil || m.MemberProto == nil {
			continue
		}
		if m.TeamType == clientpb.TeamType_TEAM_TYPE_MY {
			myTeam = append(myTeam, m.MemberProto)
		} else {
			enemyTeam = append(enemyTeam, m.MemberProto)
		}
	}
	return &clientpb.RoomInfo{
		RoomId:       r.RoomID,
		RoomUuid:     r.RoomUUID,
		OwnerId:      r.OwnerID,
		MatchType:    r.MatchType,
		MyTeam:       myTeam,
		EnemyTeam:    enemyTeam,
		RoomStatus:   r.RoomStatus,
		RandomSeed:   r.RandomSeed,
		ScoreText:    r.ScoreText,
		CurrentFrame: r.CurrentFrame,
	}
}

/*
功能: TeamCount 统计指定阵营当前成员数量
*/
func (r *MobaRoomModel) TeamCount(team clientpb.TeamType) int {
	c := 0
	for _, m := range r.Members {
		if m != nil && m.TeamType == team {
			c++
		}
	}
	return c
}

/*
功能: HumanCount 统计房间内非机器人的真人玩家数量
*/
func (r *MobaRoomModel) HumanCount() int {
	c := 0
	for _, m := range r.Members {
		if m != nil && !m.IsRobot {
			c++
		}
	}
	return c
}

/*
功能: HostSpectatorCount 统计当前正在观战指定主播的观众人数
*/
func (r *MobaRoomModel) HostSpectatorCount(hostID int64) int32 {
	c := int32(0)
	for _, s := range r.Spectators {
		if s != nil && s.HostPlayerID == hostID {
			c++
		}
	}
	return c
}
