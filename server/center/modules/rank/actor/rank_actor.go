package actor

import commonactor "simplegoactor/server/common/actor"

// RankActor 全服跳表三榜（周活跃 / 英雄战力 / 排位战绩）单写者 Actor
type RankActor = commonactor.Actor[RankActorID, *RankActorState]
