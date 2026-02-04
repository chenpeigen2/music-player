<template>
  <div class="playlist-panel">
    <div class="panel-header">
      <h3>播放列表</h3>
      <button @click="handleAddFiles" class="add-btn">➕ 添加音乐</button>
    </div>
    
    <div class="playlist">
      <div 
        v-for="(track, index) in playlist" 
        :key="track.id"
        :class="['track-item', { active: isActive(track) }]"
        @click="handlePlayTrack(index)"
      >
        <div class="track-info">
          <div class="track-title">{{ track.title }}</div>
          <div class="track-artist">{{ track.artist }}</div>
        </div>
        <button @click.stop="handleRemoveTrack(index)" class="remove-btn">✕</button>
      </div>
      
      <div v-if="playlist.length === 0" class="empty">
        暂无歌曲，点击"添加音乐"导入
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { storage } from '../utils/storage'
import { extractMetadata } from '../utils/fileHelper'

const playlist = ref([])

function isActive(track) {
  const current = audioPlayer.getCurrentTrack()
  return current && current.id === track.id
}

function handlePlayTrack(index) {
  audioPlayer.play(index)
}

function handleRemoveTrack(index) {
  playlist.value.splice(index, 1)
  savePlaylist()
}

function handleAddFiles() {
  // 触发 Electron 文件选择对话框
  if (window.electron) {
    window.electron.send('show-open-dialog')
  }
}

function addFiles(filePaths) {
  const tracks = filePaths.map(path => extractMetadata(path))
  playlist.value = [...playlist.value, ...tracks]
  savePlaylist()
}

function savePlaylist() {
  storage.set('playlist', playlist.value)
  audioPlayer.setPlaylist(playlist.value)
}

onMounted(() => {
  // 加载保存的播放列表
  const savedPlaylist = storage.get('playlist', [])
  if (savedPlaylist.length > 0) {
    playlist.value = savedPlaylist
    audioPlayer.setPlaylist(playlist.value)
  }
  
  // 监听 Electron 消息
  if (window.electron) {
    window.electron.on('add-files', (filePaths) => {
      addFiles(filePaths)
    })
  }
})

// 暴露给外部调用
window.addFiles = addFiles
</script>

<style scoped>
.playlist-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  font-size: 24px;
  font-weight: 600;
}

.add-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.add-btn:hover {
  transform: translateY(-2px);
}

.playlist {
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
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  padding: 5px;
  font-size: 14px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.track-item:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  color: #ff6b6b;
}

.empty {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.5);
}
</style>