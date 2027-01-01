package actor

import commonactor "simplegoactor/server/common/actor"

// MatchActor 全服 3v3 匹配池与机器人补位单写者 Actor
type MatchActor = commonactor.Actor[MatchActorID, *MatchActorState]
