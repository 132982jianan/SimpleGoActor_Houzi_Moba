package config

import "testing"

func TestLoadLubanMobaTables(t *testing.T) {
	configService := NewConfigService("")
	if err := configService.Load(); err != nil {
		t.Fatalf("load moba luban tables failed: %v", err)
	}
	gc := Global()
	if gc.MatchNum != 6 || gc.BattleFrameIntervalMs != 50 || gc.InitHeroId != 1 {
		t.Fatalf("unexpected moba game config: matchNum=%d frameMs=%d initHeroId=%d",
			gc.MatchNum, gc.BattleFrameIntervalMs, gc.InitHeroId)
	}
	tables := Tables()
	if len(tables.TbCharacterDefine.GetDataList()) < 3 {
		t.Fatalf("expected at least 3 character configs, got %d", len(tables.TbCharacterDefine.GetDataList()))
	}
	if len(tables.TbItemDefine.GetDataList()) < 10 {
		t.Fatalf("expected at least 10 item configs, got %d", len(tables.TbItemDefine.GetDataList()))
	}
	if len(tables.TbShopItemDefine.GetDataList()) < 10 {
		t.Fatalf("expected at least 10 shop item configs, got %d", len(tables.TbShopItemDefine.GetDataList()))
	}
}
