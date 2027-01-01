package actorhandler

import (
	"simplegoactor/server/center/modules/match"
	"simplegoactor/server/center/modules/match/actor"
	commonactor "simplegoactor/server/common/actor"
	"simplegoactor/server/common/proto/rpcpb"
)

/*
Center 节点 MatchActor（3v3 匹配池与机器人补位）消息注册器
*/
type MatchActorHandler struct {
	matchService *match.MatchService `inject:""` //承接 3v3 单人/组队房匹配与 100ms 撮合驱动
}

/*
功能: RegisterActorHandlers 注册 MatchActor 全部邮箱消息处理器（标注来源节点与流向箭头）
*/
func (h *MatchActorHandler) RegisterActorHandlers() {
	b := commonactor.Serve[actor.MatchActorID, *actor.MatchActorState]()

	//功能：（Game.PlayerActor -> Center.MatchActor）单人玩家加入普通/排位 3v3 匹配队列。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterMatchJoinAsk, *rpcpb.CenterMatchJoinAnswer](b, h.matchService.HandleMatchJoin)

	//功能：（Room.MobaRoomActor -> Center.MatchActor）好友组队未满 6 人时将整队送入匹配池补齐剩余席位。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterMatchRoomJoinAsk, *rpcpb.CenterMatchRoomJoinAnswer](b, h.matchService.HandleMatchRoomJoin)

	//功能：（Game.PlayerActor / Game.AccountActor -> Center.MatchActor）玩家主动取消匹配或离线自动移出匹配队列。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterMatchCancelAsk, *rpcpb.CenterMatchCancelAnswer](b, h.matchService.HandleMatchCancel)

	//功能：（Center.MatchService.Timer -> Center.MatchActor）每 100ms 定时撮合匹配池（按战力平衡分队，超时自动补机器人）。
	commonactor.ProtoRequestSpawn[*rpcpb.CenterMatchTickAsk, *rpcpb.CenterMatchTickAnswer](b, h.matchService.HandleMatchTick)

	//功能：（Center.MatchService.Stop -> Center.MatchActor）Center 节点优雅停服清空匹配池。
	commonactor.ProtoRequest[*rpcpb.CenterActorShutdownAsk, *rpcpb.CenterActorShutdownAnswer](b, h.matchService.HandleMatchShutdown)
}
