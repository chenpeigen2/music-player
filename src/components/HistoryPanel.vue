<template>
  <div class="history-panel">
    <div class="panel-header">
      <h3>📜 播放历史</h3>
      <div class="stats">共 {{ history.length }} 次</div>
    </div>
    
    <div class="stats-summary" v-if="stats.total > 0">
      <div class="stat-item">
        <span class="stat-value">{{ stats.today }}</span>
        <span class="stat-label">今日</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ stats.thisWeek }}</span>
        <span class="stat-label">本周</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ stats.thisMonth }}</span>
        <span class="stat-label">本月</span>
      </div>
    </div>
    
    <div class="history-list">
      <div 
        v-for="(track, index) in history" 
        :key="track.id + '_' + index"
        :class="['track-item', { active: isActive(track) }]"
        @click="handlePlayTrack(track)"
      >
        <div class="track-info">
          <div class="track-title">{{ track.title }}</div>
          <div class="track-meta">
            <span class="track-artist">{{ track.artist }}</span>
            <span class="track-time">{{ formatPlayTime(track.playedAt) }}</span>
          </div>
        </div>
      </div>
      
      <div v-if="history.length === 0" class="empty">
        暂无播放记录
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { historyManager } from '../utils/historyManager'

const history = ref([])
const stats = ref({ total: 0, today: 0, thisWeek: 0, thisMonth: 0 })

function isActive(track) {
  const current = audioPlayer.getCurrentTrack()
  return current && current.id === track.id
}

function handlePlayTrack(track) {
  const playlist = [track]
  audioPlayer.setPlaylist(playlist, 0)
  audioPlayer.play(0)
}

function formatPlayTime(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  
  // 今天
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  
  // 昨天
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  
  // 其他日期
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + 
         ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function refreshHistory() {
  history.value = historyManager.getList(100)
  stats.value = historyManager.getStats()
}

onMounted(() => {
  refreshHistory()
  
  // 监听历史变化
  historyManager.subscribe(refreshHistory)
})

onUnmounted(() => {
  historyManager.unsubscribe(refreshHistory)
})
</script>

<style scoped>
.history-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.panel-header h3 {
  font-size: 24px;
  font-weight: 600;
}

.stats {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.stats-summary {
  display: flex;
  gap: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-bottom: 15px;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
  color: #ff6b6b;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.history-list {
  flex: 1;
  overflow-y: auto;
}

.track-item {
  padding: 12px 15px;
  margin-bottom: 5px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.track-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.track-item.active {
  background: rgba(255, 107, 107, 0.3);
  border-left: 3px solid #ff6b6b;
}

.track-info {
  flex: 1;
}

.track-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.track-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.track-artist {
  flex: 1;
}

.track-time {
  margin-left: 10px;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}
</style>