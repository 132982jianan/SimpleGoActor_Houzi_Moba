package config

import (
	"encoding/json"
	"fmt"
	"log/slog"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"

	"simplegoactor/server/common/di"
	"simplegoactor/server/common/xls"
	configdata "simplegoactor/server/config"
)

var (
	gameConfigSnapshot atomic.Pointer[xls.GameConfig]
	tablesSnapshot     atomic.Pointer[xls.Tables]
)

/*
功能: Global 返回当前已加载的 Luban MOBA GameConfig 只读快照
*/
func Global() *xls.GameConfig {
	snapshot := gameConfigSnapshot.Load()
	if snapshot == nil {
		panic("luban game config not loaded: call ConfigService.Load() during startup")
	}
	return snapshot
}

/*
功能: Tables 返回当前已加载的全部 MOBA 服务端 Luban 策划配置表只读快照
*/
func Tables() *xls.Tables {
	snapshot := tablesSnapshot.Load()
	if snapshot == nil {
		panic("luban tables not loaded: call ConfigService.Load() during startup")
	}
	return snapshot
}

/*
全局 Luban 策划配置表加载与热重载服务
*/
type ConfigService struct {
	appConfig *AppConfig `inject:"optional"`
	mu        sync.Mutex
	jsonDir   string
	tables    *xls.Tables
}

func NewConfigService(jsonDir string) *ConfigService {
	return &ConfigService{jsonDir: jsonDir}
}

func (configService *ConfigService) Name() string {
	return "ConfigService"
}

func (configService *ConfigService) Order() int {
	return di.OrderConfig
}

func (configService *ConfigService) Init() error {
	return configService.Load()
}

func (configService *ConfigService) Start() error {
	return nil
}

func (configService *ConfigService) Stop() error {
	return nil
}

/*
功能: Load 加载并校验全套 MOBA Luban 服务端配置表，成功后原子发布全局只读快照
*/
func (configService *ConfigService) Load() error {
	configService.mu.Lock()
	defer configService.mu.Unlock()

	tables, err := xls.NewTables(configService.loadTableJSON)
	if err != nil {
		return fmt.Errorf("load luban tables failed: %w", err)
	}
	if err := configService.validateTables(tables); err != nil {
		return fmt.Errorf("validate luban tables failed: %w", err)
	}

	gameCfg := tables.TbGameConfig.Get()
	configService.tables = tables
	tablesSnapshot.Store(tables)
	gameConfigSnapshot.Store(gameCfg)

	slog.Info("luban moba config loaded",
		"initCoin", gameCfg.InitCoin,
		"initHeroId", gameCfg.InitHeroId,
		"matchNum", gameCfg.MatchNum,
		"characters", len(tables.TbCharacterDefine.GetDataList()),
		"items", len(tables.TbItemDefine.GetDataList()),
		"shopItems", len(tables.TbShopItemDefine.GetDataList()),
		"addAttrs", len(tables.TbAddAttrDefine.GetDataList()),
	)
	return nil
}

func (configService *ConfigService) Reload() error {
	return configService.Load()
}

func (configService *ConfigService) Tables() *xls.Tables {
	configService.mu.Lock()
	defer configService.mu.Unlock()
	return configService.tables
}

func (configService *ConfigService) loadTableJSON(tableName string) ([]map[string]interface{}, error) {
	fileName := tableName + ".json"
	rawBytes, source, err := configService.readTableBytes(fileName)
	if err != nil {
		return nil, err
	}
	var records []map[string]interface{}
	if err := json.Unmarshal(rawBytes, &records); err != nil {
		return nil, fmt.Errorf("unmarshal luban json %s (%s) failed: %w", fileName, source, err)
	}
	return records, nil
}

func (configService *ConfigService) readTableBytes(fileName string) ([]byte, string, error) {
	candidates := make([]string, 0, 4)
	if configService.jsonDir != "" {
		candidates = append(candidates, filepath.Join(configService.jsonDir, fileName))
	}
	if configService.appConfig != nil && configService.appConfig.Deploy.LubanJSONDir != "" {
		candidates = append(candidates, filepath.Join(configService.appConfig.Deploy.LubanJSONDir, fileName))
	}
	candidates = append(candidates,
		filepath.Join("config", "json", fileName),
		filepath.Join("..", "config", "json", fileName),
	)
	for _, candidate := range candidates {
		if rawBytes, err := os.ReadFile(candidate); err == nil {
			return rawBytes, candidate, nil
		}
	}
	embeddedPath := "json/" + fileName
	rawBytes, err := configdata.EmbeddedJSONFS.ReadFile(embeddedPath)
	if err != nil {
		return nil, "", fmt.Errorf("luban json file %s not found on disk or embedded fs: %w", fileName, err)
	}
	return rawBytes, "embedded:" + embeddedPath, nil
}

func (configService *ConfigService) validateTables(tables *xls.Tables) error {
	if tables == nil || tables.TbGameConfig == nil {
		return fmt.Errorf("tables or TbGameConfig is nil")
	}
	gc := tables.TbGameConfig.Get()
	if gc == nil {
		return fmt.Errorf("GameConfig is nil")
	}
	if gc.MatchNum <= 0 || gc.BattleFrameIntervalMs <= 0 || gc.BagMaxGridCount <= 0 {
		return fmt.Errorf("invalid moba game config values")
	}
	if gc.PlayerSaveIntervalSec <= 0 || gc.WsReadTimeoutSec <= 0 || gc.WsWriteTimeoutSec <= 0 || gc.RpcCallTimeoutSec <= 0 {
		return fmt.Errorf("timeout/interval configs must be positive")
	}
	if len(tables.TbCharacterDefine.GetDataList()) == 0 ||
		len(tables.TbItemDefine.GetDataList()) == 0 ||
		len(tables.TbShopDefine.GetDataList()) == 0 ||
		len(tables.TbShopItemDefine.GetDataList()) == 0 ||
		len(tables.TbAddAttrDefine.GetDataList()) == 0 {
		return fmt.Errorf("one or more moba luban tables are empty")
	}
	return nil
}
