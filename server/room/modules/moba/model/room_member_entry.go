package model

import "simplegoactor/server/common/proto/clientpb"

/*
3v3 房间成员运行时条目（含加载进度、断线补帧游标与共识结算摘要）
*/
type RoomMemberEntry struct {
	PlayerID     int64                //成员玩家 ID（负数为补位机器人）
	GameNodeID   int32                //成员当前连接的 Game 节点 ID
	TeamType     clientpb.TeamType    //所属蓝方或红方阵营
	IsRobot      bool                 //是否为系统补位机器人
	Online       bool                 //是否在线
	LoadPercent  int32                //场景加载百分比（0..100）
	StartReady   bool                 //是否已上报加载完成就绪
	BarrageCount int32                //本局累计收到的直播弹幕条数
	MemberProto  *clientpb.RoomMember //成员 Protobuf 快照
	RepairActive bool                 //是否正在分批补帧中
	RepairNext   int32                //下一批待补起始帧号
	RepairEnd    int32                //本次补帧目标结束帧号
	ReportedOver bool                 //是否已上报对局结束摘要
	OverSummary  string               //客户端上报的结算共识摘要 JSON
	OverDetail   string               //客户端上报的结算详情 JSON
}
