package actor

import commonactor "simplegoactor/server/common/actor"

// WorldChatActor 全服综合频道与跨节点私聊单写者 Actor
type WorldChatActor = commonactor.Actor[WorldChatActorID, *WorldChatActorState]
