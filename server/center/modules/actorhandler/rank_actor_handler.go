package actorhandler

import (
	"simplegoactor/server/center/modules/rank"
	"simplegoactor/server/center/modules/rank/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 RankActor（Skiplist 全服三榜：周活跃 / 英雄战力 / 排位战绩）消息注册器
*/
type RankActorHandler struct {
	rankService *rank.RankService `inject:""` //承接三榜分数刷新与 Top-N 榜单查询
}

/*
功能: RegisterActorHandlers 注册 RankActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *RankActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.RankActorID, *actor.RankActorState]()

	//功能：（Game.PlayerActor -> Center.RankActor）玩家活跃度/战力/胜负变更后异步刷新三榜跳表与 Mongo 快照。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterRankUpdateAsk, *rpcpb.CenterRankUpdateAnswer](b, h.rankService.HandleRankUpdate)

	//功能：（Game.PlayerActor / Insight.RoomOpsManager -> Center.RankActor）按榜单类型查询 Top-N 排行与玩家个人名次。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterRankQueryAsk, *rpcpb.CenterRankQueryAnswer](b, h.rankService.HandleRankQuery)

	//功能：（Center.RankService.Stop -> Center.RankActor）Center 节点优雅停服释放 RankActor。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.rankService.HandleRankShutdown)
}
