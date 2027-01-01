package social

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/social/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
社交关注与多频道聊天领域门面服务（承接关注/取关、关注列表、玩家搜索、在线状态查询与多频道聊天）
*/
type SocialService struct {
	socialManager *manager.SocialManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleFollowOp 处理关注或取关目标玩家并同步更新粉丝数的请求
*/
func (s *SocialService) HandleFollowOp(a *playeractor.PlayerActor, req *clientpb.FollowOpReq) {
	s.socialManager.HandleFollowOp(a, req)
}

/*
功能: HandleFollowList 处理按直播/在线/离线筛选查询关注玩家列表的请求
*/
func (s *SocialService) HandleFollowList(a *playeractor.PlayerActor, req *clientpb.FollowListReq) {
	s.socialManager.HandleFollowList(a, req)
}

/*
功能: HandlePlayerSearch 处理按昵称关键字搜索其他玩家的请求
*/
func (s *SocialService) HandlePlayerSearch(a *playeractor.PlayerActor, req *clientpb.PlayerSearchReq) {
	s.socialManager.HandlePlayerSearch(a, req)
}

/*
功能: HandleUserStatusQuery 处理批量查询目标玩家实时在线状态的请求
*/
func (s *SocialService) HandleUserStatusQuery(a *playeractor.PlayerActor, req *clientpb.UserStatusQueryReq) {
	s.socialManager.HandleUserStatusQuery(a, req)
}

/*
功能: HandleChatSend 处理全服综合、私聊及房间/战内/弹幕聊天发送请求
*/
func (s *SocialService) HandleChatSend(a *playeractor.PlayerActor, req *clientpb.ChatSendReq) {
	s.socialManager.HandleChatSend(a, req)
}
