package actor

import commonactor "simplegoactor/server/common/actor"

// MobaRoomActor 3v3 组队与 50ms 确定性帧同步房间单写者 Actor
type MobaRoomActor = commonactor.Actor[MobaRoomActorID, *MobaRoomActorState]
