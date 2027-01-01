package util

import (
	"google.golang.org/protobuf/proto"

	"simplegoactor/server/center/modules/match/model"
	"simplegoactor/server/common/proto/clientpb"
)

// RobotNames AI 补位机器人昵称池
var RobotNames = []string{
	"剑仙AI", "莉莎AI", "娜娜AI", "峡谷先锋", "暗影猎手",
	"风暴骑士", "星辰法师", "圣光守护", "赤焰战神", "疾风剑豪",
}

/*
功能: RemoveTicketByPlayer 从单人匹配队列中移除指定玩家的排队票据
*/
func RemoveTicketByPlayer(queue []*model.MatchTicket, playerID int64) ([]*model.MatchTicket, bool) {
	out := make([]*model.MatchTicket, 0, len(queue))
	removed := false
	for _, ticket := range queue {
		if ticket.PlayerID == playerID {
			removed = true
			continue
		}
		out = append(out, ticket)
	}
	return out, removed
}

/*
功能: PatchMemberTeam 在分队后重写序列化 RoomMember 快照中的所属红蓝阵营字段
*/
func PatchMemberTeam(raw []byte, team clientpb.TeamType) []byte {
	rm := &clientpb.RoomMember{}
	if proto.Unmarshal(raw, rm) == nil {
		rm.TeamType = team
		if rm.Profile != nil {
			rm.Profile.TeamType = team
		}
		if b, err := proto.Marshal(rm); err == nil {
			return b
		}
	}
	return raw
}
