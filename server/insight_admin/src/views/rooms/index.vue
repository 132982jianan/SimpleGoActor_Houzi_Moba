<template>
  <el-tabs v-model="activeTab" type="border-card">
    <el-tab-pane label="MOBA 活跃房间监控" name="rooms">
      <div class="toolbar">
        <el-input v-model="roomFilter" placeholder="按房间号过滤" clearable style="width: 180px" @keyup.enter="loadRooms" />
        <el-select v-model="statusFilter" clearable placeholder="全部房间状态" style="width: 150px">
          <el-option :value="0" label="组队等待" />
          <el-option :value="1" label="匹配中" />
          <el-option :value="2" label="加载同步中" />
          <el-option :value="3" label="帧同步对局中" />
          <el-option :value="4" label="已结束" />
        </el-select>
        <el-button type="primary" :loading="loadingRooms" @click="loadRooms">刷新列表</el-button>
      </div>
      <el-table :data="rooms" v-loading="loadingRooms" stripe border>
        <el-table-column prop="roomId" label="房间ID" width="110" />
        <el-table-column label="状态" width="115">
          <template #default="{ row }">{{ formatRoomStatus(row.roomStatus) }}</template>
        </el-table-column>
        <el-table-column label="人数 / 观战" width="115">
          <template #default="{ row }">{{ row.memberCount }}/6 · 观{{ row.spectatorCount }}</template>
        </el-table-column>
        <el-table-column prop="currentFrame" label="当前逻辑帧" width="110" />
        <el-table-column prop="scoreText" label="实时比分" width="100" />
        <el-table-column label="承载节点" width="95">
          <template #default="{ row }">room{{ row.roomNodeId }}</template>
        </el-table-column>
        <el-table-column prop="ownerId" label="房主ID" width="100" />
        <el-table-column label="操作" width="175" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDetail(row.roomId)">查看阵容</el-button>
            <el-button type="danger" link @click="confirmDissolve(row.roomId)">强制解散</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <el-tab-pane label="3v3 历史战绩查询" name="records">
      <div class="toolbar">
        <el-input v-model="recBattleId" placeholder="战局 BattleID" clearable style="width: 170px" />
        <el-input v-model="recPlayerId" placeholder="参与玩家ID" clearable style="width: 170px" />
        <el-button type="primary" :loading="loadingRecords" @click="loadRecords">查询战绩</el-button>
      </div>
      <el-table :data="records" v-loading="loadingRecords" stripe border>
        <el-table-column prop="BattleID" label="战局ID" width="110" />
        <el-table-column prop="RoomID" label="房间ID" width="100" />
        <el-table-column prop="TimeText" label="结算时间" width="165" />
        <el-table-column label="对局摘要" min-width="260">
          <template #default="{ row }">
            <span v-for="(s, idx) in (row.Summaries || [])" :key="idx" style="margin-right: 10px">
              {{ s.Nickname }}({{ s.Kills }}/{{ s.Deaths }}/{{ s.Assists }})
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <el-tab-pane label="拍卖行巡检" name="auctions">
      <div class="toolbar">
        <el-button type="primary" :loading="loadingAuctions" @click="loadAuctions">刷新拍品</el-button>
      </div>
      <el-table :data="auctions" v-loading="loadingAuctions" stripe border>
        <el-table-column prop="auctionId" label="拍单ID" width="110" />
        <el-table-column prop="sellerId" label="卖家ID" width="100" />
        <el-table-column label="拍品道具" width="130">
          <template #default="{ row }">道具#{{ row.itemId }} × {{ row.count }}</template>
        </el-table-column>
        <el-table-column prop="biddingPrice" label="起拍价" width="95" />
        <el-table-column prop="currentPrice" label="当前价" width="95" />
        <el-table-column label="最高出价者" min-width="130">
          <template #default="{ row }">
            <span v-if="row.bidderId > 0">{{ row.bidderNickname }} ({{ row.bidderId }})</span>
            <span v-else>暂无出价</span>
          </template>
        </el-table-column>
        <el-table-column label="剩余时间" width="100">
          <template #default="{ row }">{{ Math.max(0, Math.round((row.remainingTimeMs || 0) / 1000)) }}s</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link @click="confirmCancelAuction(row.auctionId)">强制下架</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-tab-pane>

    <el-tab-pane label="全服三榜查询" name="ranks">
      <div class="toolbar">
        <el-select v-model="rankType" style="width: 170px" @change="loadRanks">
          <el-option :value="0" label="周活跃榜" />
          <el-option :value="1" label="英雄战力榜" />
          <el-option :value="2" label="排位战绩榜" />
        </el-select>
        <el-button type="primary" :loading="loadingRanks" @click="loadRanks">刷新榜单</el-button>
      </div>
      <el-table :data="ranks" v-loading="loadingRanks" stripe border>
        <el-table-column prop="rank" label="排名" width="75" />
        <el-table-column prop="playerId" label="玩家ID" width="105" />
        <el-table-column prop="nickname" label="昵称" min-width="120" />
        <el-table-column prop="heroId" label="英雄ID" width="85" />
        <el-table-column prop="heroPower" label="战力" width="95" />
        <el-table-column prop="grade" label="段位" width="80" />
        <el-table-column label="胜/总 (MVP)" width="130">
          <template #default="{ row }">{{ row.victoryCount }}/{{ row.fightCount }} ({{ row.mvpCount }})</template>
        </el-table-column>
        <el-table-column prop="activeValue" label="周活跃" width="95" />
      </el-table>
    </el-tab-pane>
  </el-tabs>

  <el-dialog v-model="detailVisible" :title="`MOBA 3v3 房间实时快照 - #${detail?.roomId}`" width="720px">
    <el-descriptions v-if="detail" :column="3" border size="small" style="margin-bottom: 14px">
      <el-descriptions-item label="承载节点">room{{ detail.roomNodeId }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ formatRoomStatus(detail.roomStatus) }}</el-descriptions-item>
      <el-descriptions-item label="当前帧 / 观战">F{{ detail.currentFrame }} / 观{{ detail.spectatorCount }}</el-descriptions-item>
      <el-descriptions-item label="实时比分" :span="3">{{ detail.scoreText || '0:0' }}</el-descriptions-item>
    </el-descriptions>
    <el-row v-if="detail" :gutter="12">
      <el-col :span="12">
        <h4>蓝队 ({{ (detail.myTeam || []).length }})</h4>
        <el-table :data="detail.myTeam || []" border size="small">
          <el-table-column prop="playerId" label="玩家ID" width="90" />
          <el-table-column prop="nickname" label="昵称" />
          <el-table-column prop="heroId" label="英雄" width="60" />
        </el-table>
      </el-col>
      <el-col :span="12">
        <h4>红队 ({{ (detail.enemyTeam || []).length }})</h4>
        <el-table :data="detail.enemyTeam || []" border size="small">
          <el-table-column prop="playerId" label="玩家ID" width="90" />
          <el-table-column prop="nickname" label="昵称" />
          <el-table-column prop="heroId" label="英雄" width="60" />
        </el-table>
      </el-col>
    </el-row>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  roomOpsApi,
  type ActiveRoomItem,
  type AuctionInspectItem,
  type RankInspectItem,
  type RoomDetailSnapshot
} from '@/api/modules'

const activeTab = ref('rooms')
const roomFilter = ref('')
const statusFilter = ref<number | undefined>(undefined)
const loadingRooms = ref(false)
const rooms = ref<ActiveRoomItem[]>([])
const detailVisible = ref(false)
const detail = ref<RoomDetailSnapshot | null>(null)

const recBattleId = ref('')
const recPlayerId = ref('')
const loadingRecords = ref(false)
const records = ref<any[]>([])

const loadingAuctions = ref(false)
const auctions = ref<AuctionInspectItem[]>([])

const rankType = ref(0)
const loadingRanks = ref(false)
const ranks = ref<RankInspectItem[]>([])

function formatRoomStatus(status: number): string {
  const map: Record<number, string> = {
    0: '组队等待',
    1: '匹配中',
    2: '加载同步中',
    3: '帧同步对局中',
    4: '已结束'
  }
  return map[status] ?? `状态(${status})`
}

async function loadRooms() {
  loadingRooms.value = true
  try {
    const res = await roomOpsApi.listRooms({
      page: 1,
      pageSize: 50,
      roomId: roomFilter.value.trim() || undefined,
      roomStatus: statusFilter.value
    })
    rooms.value = res.items || []
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loadingRooms.value = false
  }
}

async function openDetail(roomId: number) {
  try {
    detail.value = await roomOpsApi.getRoomDetail(roomId)
    detailVisible.value = true
  } catch (err) {
    ElMessage.error((err as Error).message)
  }
}

async function confirmDissolve(roomId: number) {
  try {
    const { value } = await ElMessageBox.prompt(`确认强制解散房间 #${roomId}？请输入原因：`, '管理员强解房间', {
      inputValue: '运维后台人工干预强解'
    })
    await roomOpsApi.forceDissolve(roomId, value || '管理员强制解散')
    ElMessage.success(`房间 #${roomId} 已强制解散`)
    await loadRooms()
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      ElMessage.error((err as Error).message || '强解房间失败')
    }
  }
}

async function loadRecords() {
  loadingRecords.value = true
  try {
    records.value = await roomOpsApi.listRecords({
      battleId: recBattleId.value.trim() || undefined,
      playerId: recPlayerId.value.trim() || undefined
    })
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loadingRecords.value = false
  }
}

async function loadAuctions() {
  loadingAuctions.value = true
  try {
    auctions.value = await roomOpsApi.listAuctions()
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loadingAuctions.value = false
  }
}

async function confirmCancelAuction(auctionId: number) {
  try {
    const { value } = await ElMessageBox.prompt(`确认强制下架拍单 #${auctionId} 并退款退货？`, '拍卖行巡检下架', {
      inputValue: '违规拍品后台下架'
    })
    await roomOpsApi.cancelAuction(auctionId, value || '后台下架')
    ElMessage.success(`拍单 #${auctionId} 已下架`)
    await loadAuctions()
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      ElMessage.error((err as Error).message || '下架失败')
    }
  }
}

async function loadRanks() {
  loadingRanks.value = true
  try {
    ranks.value = await roomOpsApi.listRanks(rankType.value)
  } catch (err) {
    ElMessage.error((err as Error).message)
  } finally {
    loadingRanks.value = false
  }
}

onMounted(() => {
  loadRooms()
  loadRecords()
  loadAuctions()
  loadRanks()
})
</script>

<style scoped>
.toolbar { display: flex; gap: 8px; margin-bottom: 12px; }
</style>
