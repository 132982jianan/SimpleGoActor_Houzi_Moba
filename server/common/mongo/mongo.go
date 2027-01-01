package mongo

import (
	"context"
	"fmt"
	"log/slog"
	"strings"
	"time"

	mongodriver "go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"go.mongodb.org/mongo-driver/v2/mongo/readpref"

	"simplegoactor/server/common/config"
	"simplegoactor/server/common/di"
	"simplegoactor/server/common/etcd"
)

/*
MongoDB 两层逻辑分库连接管理服务（零 Redis）：
- simplegoactor_moba：全服 MOBA 业务库（账号/玩家聚合档/关注/战绩/拍卖/流水/离线待领/离线私聊/发号/时钟/公告/封禁/白名单）
- simplegoactor_insight：运维后台独占库（GM 账号/会话/审计/配置中心）
*/
type MongoService struct {
	appConfig *config.AppConfig `inject:""`

	mongoClient *mongodriver.Client
	bizDB       *mongodriver.Database //simplegoactor_moba
	insightDB   *mongodriver.Database //simplegoactor_insight
}

func (mongoService *MongoService) Name() string {
	return "MongoService"
}

func (mongoService *MongoService) Order() int {
	return di.OrderDatabase
}

func (mongoService *MongoService) Init() error {
	mongoConfig := mongoService.appConfig.Mongo
	nodeKind, err := etcd.ParseNodeKind(mongoService.appConfig.Node.Kind)
	if err != nil {
		return err
	}

	timeoutSec := mongoConfig.ConnectTimeoutSec
	if timeoutSec <= 0 {
		timeoutSec = 10
	}
	connectCtx, cancel := context.WithTimeout(context.Background(), time.Duration(timeoutSec)*time.Second)
	defer cancel()

	clientOptions := options.Client().
		ApplyURI(mongoConfig.URI).
		SetRegistry(NewBSONRegistry())
	mongoClient, err := mongodriver.Connect(clientOptions)
	if err != nil {
		return fmt.Errorf("connect mongodb failed: %w", err)
	}
	if err := mongoClient.Ping(connectCtx, readpref.Primary()); err != nil {
		_ = mongoClient.Disconnect(context.Background())
		return fmt.Errorf("ping mongodb failed: %w", err)
	}

	prefix := strings.TrimSpace(mongoConfig.DatabasePrefix)
	if prefix == "" {
		prefix = "simplegoactor"
	}

	mongoService.mongoClient = mongoClient
	bizDBName := prefix + "_moba"
	mongoService.bizDB = mongoClient.Database(bizDBName)

	mountedNames := []string{bizDBName}
	if nodeKind == etcd.NodeKindInsight {
		insightDBName := prefix + "_insight"
		mongoService.insightDB = mongoClient.Database(insightDBName)
		mountedNames = append(mountedNames, insightDBName)
	}

	if err := Db.initScopedCollections(nodeKind, mongoService.bizDB, mongoService.insightDB); err != nil {
		return fmt.Errorf("init scoped mongodb collections failed: %w", err)
	}

	slog.Info("mongodb connected with 2-tier logical database isolation (MOBA, zero-redis)",
		"nodeKind", nodeKind,
		"nodeId", mongoService.appConfig.Node.ID,
		"databases", mountedNames,
	)
	return nil
}

func (mongoService *MongoService) Start() error {
	return nil
}

func (mongoService *MongoService) Stop() error {
	if mongoService.mongoClient == nil {
		return nil
	}
	disconnectCtx, cancel := context.WithTimeout(context.Background(), defaultDBTimeout)
	defer cancel()
	return mongoService.mongoClient.Disconnect(disconnectCtx)
}
