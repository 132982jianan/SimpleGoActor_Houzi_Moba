package hero

import (
	"simplegoactor/server/common/proto/clientpb"
	"simplegoactor/server/game/modules/hero/manager"
	playeractor "simplegoactor/server/game/modules/player/actor"
)

/*
英雄与个人档案领域门面服务（承接昵称/头像修改、英雄解锁、切换、详情查询与 8 维强化）
*/
type HeroService struct {
	heroManager *manager.HeroManager `inject:""` //注入本模块核心业务管理器
}

/*
功能: HandleUpdateProfile 处理玩家修改昵称、头像或性别的个人档案更新请求
*/
func (s *HeroService) HandleUpdateProfile(a *playeractor.PlayerActor, req *clientpb.UpdateProfileReq) {
	s.heroManager.HandleUpdateProfile(a, req)
}

/*
功能: HandleHeroUnlock 处理消耗金币解锁指定英雄的请求
*/
func (s *HeroService) HandleHeroUnlock(a *playeractor.PlayerActor, req *clientpb.HeroUnlockReq) {
	s.heroManager.HandleHeroUnlock(a, req)
}

/*
功能: HandleHeroSwitch 处理切换当前主战英雄的请求
*/
func (s *HeroService) HandleHeroSwitch(a *playeractor.PlayerActor, req *clientpb.HeroSwitchReq) {
	s.heroManager.HandleHeroSwitch(a, req)
}

/*
功能: HandleHeroDetail 处理查询自己或他人指定英雄 8 维属性详情的请求
*/
func (s *HeroService) HandleHeroDetail(a *playeractor.PlayerActor, req *clientpb.HeroDetailReq) {
	s.heroManager.HandleHeroDetail(a, req)
}

/*
功能: HandleHeroAttrPromote 处理消耗宝石与魔符强化英雄 8 维属性的请求
*/
func (s *HeroService) HandleHeroAttrPromote(a *playeractor.PlayerActor, req *clientpb.HeroAttrPromoteReq) {
	s.heroManager.HandleHeroAttrPromote(a, req)
}
