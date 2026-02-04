<template>
  <div class="favorites-panel">
    <div class="panel-header">
      <h3>❤️ 我的收藏</h3>
      <div class="stats">共 {{ favorites.length }} 首</div>
    </div>
    
    <div class="sort-bar">
      <select v-model="sortBy" @change="handleSortChange">
        <option value="added">按添加时间</option>
        <option value="title">按歌曲名称</option>
      </select>
    </div>
    
    <div class="favorites-list">
      <div 
        v-for="track in favorites" 
        :key="track.id"
        :class="['track-item', { active: isActive(track) }]"
        @click="handlePlayTrack(track)"
      >
        <div class="track-info">
          <div class="track-title">{{ track.title }}</div>
          <div class="track-artist">{{ track.artist }}</div>
        </div>
        <button 
          @click.stop="handleRemoveFavorite(track.id)" 
          class="remove-btn"
          title="取消收藏"
        >🗑️</button>
      </div>
      
      <div v-if="favorites.length === 0" class="empty">
        暂无收藏歌曲
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { favoritesManager } from '../utils/favoritesManager'

const favorites = ref([])
const sortBy = ref('added')

function isActive(track) {
  const current = audioPlayer.getCurrentTrack()
  return current && current.id === track.id
}

function handlePlayTrack(track) {
  // 将收藏的歌曲添加到播放列表并播放
  const playlist = [track]
  audioPlayer.setPlaylist(playlist, 0)
  audioPlayer.play(0)
}

function handleRemoveFavorite(trackId) {
  favoritesManager.remove(trackId)
  refreshFavorites()
}

function handleSortChange() {
  refreshFavorites()
}

function refreshFavorites() {
  favorites.value = favoritesManager.getList(sortBy.value)
}

onMounted(() => {
  refreshFavorites()
  
  // 监听收藏变化
  favoritesManager.subscribe(refreshFavorites)
})

onUnmounted(() => {
  favoritesManager.unsubscribe(refreshFavorites)
})
</script>

<style scoped>
.favorites-panel {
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

.sort-bar {
  margin-bottom: 15px;
}

.sort-bar select {
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: white;
  font-size: 13px;
  cursor: pointer;
}

.sort-bar select option {
  background: #1a1a2e;
}

.favorites-list {
  flex: 1;
  overflow-y: auto;
}

.track-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.track-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.remove-btn {
  background: transparent;
  border: none;
  font-size: 16px;
  cursor: pointer;
  opacity: 0.6;
  padding: 5px;
  transition: opacity 0.3s ease;
}

.remove-btn:hover {
  opacity: 1;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}
</style>