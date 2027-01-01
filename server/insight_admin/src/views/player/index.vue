<template>
  <el-tabs v-model="activeTab" type="border-card">
    <el-tab-pane label="MOBA 玩家查档与资产发放" name="players">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="玩家ID / 账号名 / 昵称（留空查最近50人）" clearable style="width: 320px" @keyup.enter="loadPlayers" />
        <el-button type="primary" :loading="loading" @click="loadPlayers">查询</el-button>
      </div>

      <el-table :data="players" v-loading="loading" stripe border>
        <el-table-column prop="playerId" label="玩家ID" width="100" />
        <el-table-column prop="loginName" label="登录账号" min-width="110" />
        <el-table-column prop="nickname" label="昵称" min-width="110" />
        <el-table-column prop="coin" label="金币余额" width="105" />
        <el-table-column label="出战英雄 / 战力" width="135">
          <template #default="{ row }">英雄#{{ row.selectedHeroId }} · {{ row.heroPower }}</template>
        </el-table-column>
        <el-table-column label="胜场/总场 (段位)" width="135">
          <template #default="{ row }">{{ row.victoryCount }}/{{ row.fightCount }} (Lv.{{ row.grade }})</template>
        </el-table-column>
        <el-table-column label="活跃房间" width="105">
          <template #default="{ row }">{{ row.activeRoomId > 0 ? row.activeRoomId : '-' }}</template>
        </el-table-column>
        <el-table-column label="在线状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.online ? 'success' : 'info'" size="small">
              {{ row.online ? `在线(game${row.gameNodeId})` : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openAssetDialog(row)">发放/扣减资产</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <el-tab-pane label="金币与道具审计流水" name="logs">
      <div class="toolbar">
        <el-input v-model="logPlayerId" placeholder="按玩家ID筛选" clearable style="width: 180px" @keyup.enter="loadLogs" />
        <el-select v-model="logReason" clearable placeholder="全部变动类型" style="width: 180px">
          <el-option value="GM_ADJUST" label="运维后台调整" />
          <el-option value="SHOP_BUY" label="商城购买" />
          <el-option value="HERO_UNLOCK" label="英雄解锁" />
          <el-option value="AUCTION_BID" label="拍卖竞价" />
          <el-option value="AUCTION_REFUND" label="拍卖超价退款" />
          <el-option value="BATTLE_SETTLE" label="对局结算奖励" />
          <el-option value="DAILY_TASK" label="日常/签到/抽奖" />
        </el-select>
        <el-button type="primary" :loading="loadingLogs" @click="loadLogs">查询流水</el-button>
      </div>

      <el-table :data="assetLogs" v-loading="loadingLogs" stripe border>
        <el-table-column prop="LogID" label="流水ID" width="100" />
        <el-table-column prop="PlayerID" label="玩家ID" width="100" />
        <el-table-column prop="Reason" label="变动原因" width="145" />
        <el-table-column prop="CoinDelta" label="金币变动" width="100" />
        <el-table-column prop="BeforeCoin" label="变动前金币" width="100" />
        <el-table-column prop="AfterCoin" label="结余金币" width="100" />
        <el-table-column label="道具变动" width="120">
          <template #default="{ row }">
            <span v-if="row.ItemID > 0">#{{ row.ItemID }} × {{ row.ItemCountDelta }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作者" width="100" />
        <el-table-column prop="Remark" label="备注" min-width="180" show-overflow-tooltip />
      </el-table>
    </el-tab-pane>
  </el-tabs>

  <el-dialog v-model="dialogVisible" :title="`调整玩家 MOBA 资产 - ${selectedPlayer?.nickname} (ID:${selectedPlayer?.playerId})`" width="480px">
    <el-form :model="form" label-width="110px">
      <el-form-item label="金币增减">
        <el-input-number v-model="form.coinDelta" :step="1000" style="width: 240px" />
      </el-form-item>
      <el-form-item label="道具配置ID">
        <el-input-number v-model="form.itemId" :min="0" style="width: 240px" />
      </el-form-item>
      <el-form-item label="道具增减数量">
        <el-input-number v-model="form.itemCountDelta" style="width: 240px" />
      </el-form-item>
      <el-form-item label="直接解锁英雄ID">
        <el-input-number v-model="form.unlockHeroId" :min="0" style="width: 240px" />
      </el-form-item>
      <el-form-item label="操作原因">
        <el-input v-model="form.reason" placeholder="例如：测试发放金币或宝石" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="submitAsset">确认执行</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { playerApi, type AssetLogItem, type PlayerSummaryItem } from '@/api/modules'

const activeTab = ref('players')
const keyword = ref('')
const loading = ref(false)
const players = ref<PlayerSummaryItem[]>([])
const dialogVisible = ref(false)
const submitting = ref(false)
const selectedPlayer = ref<PlayerSummaryItem | null>(null)
const form = reactive({
  coinDelta: 5000,
  itemId: 0,
  itemCountDelta: 0,
  unlockHeroId: 0,
  reason: '后台发放测试资产'
})

const logPlayerId = ref('')
const logReason = ref<string | undefined>(undefined)
const loadingLogs = ref(false)
const assetLogs = ref<AssetLogItem[]>([])

async function loadPlayers() {
  loading.value = true
  try {
    players.value = await playerApi.search({ keyword: keyword.value.trim() || undefined })
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loading.value = false
  }
}

async function loadLogs() {
  loadingLogs.value = true
  try {
    assetLogs.value = await playerApi.listAssetLogs({
      playerId: logPlayerId.value.trim() || undefined,
      reason: logReason.value || undefined
    })
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loadingLogs.value = false
  }
}

function openAssetDialog(player: PlayerSummaryItem) {
  selectedPlayer.value = player
  form.coinDelta = 5000
  form.itemId = 0
  form.itemCountDelta = 0
  form.unlockHeroId = 0
  form.reason = '后台发放测试资产'
  dialogVisible.value = true
}

async function submitAsset() {
  if (!selectedPlayer.value) return
  submitting.value = true
  try {
    const res = await playerApi.modifyAsset({
      playerId: selectedPlayer.value.playerId,
      coinDelta: form.coinDelta,
      itemId: form.itemId,
      itemCountDelta: form.itemCountDelta,
      unlockHeroId: form.unlockHeroId,
      reason: form.reason
    })
    ElMessage.success(`操作成功：最新金币 ${res.newCoin}`)
    dialogVisible.value = false
    await loadPlayers()
    await loadLogs()
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadPlayers()
  loadLogs()
})
</script>

<style scoped>
.toolbar { display: flex; gap: 8px; margin-bottom: 12px; }
</style>
