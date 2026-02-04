<template>
  <div class="player-control">
    <div class="progress-section">
      <div class="progress-bar" @click="handleSeek">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <div class="time-display">
        <span>{{ formatTime(currentTime) }}</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
    </div>
    
    <div class="control-buttons">
      <button @click="handlePrevious" title="上一首">⏮️</button>
      <button @click="handlePlayPause" class="play-btn" title="播放/暂停">
        {{ isPlaying ? '⏸️' : '▶️' }}
      </button>
      <button @click="handleNext" title="下一首">⏭️</button>
      <button @click="handlePlayMode" title="播放模式">
        {{ playModeIcon[playMode] }}
      </button>
      <button 
        @click="handleToggleFavorite" 
        class="favorite-btn"
        :class="{ active: isFavorite }"
        title="收藏"
      >
        {{ isFavorite ? '❤️' : '🤍' }}
      </button>
    </div>
    
    <div class="speed-control">
      <select v-model="speed" @change="handleSpeedChange">
        <option value="0.5">0.5x</option>
        <option value="0.75">0.75x</option>
        <option value="1.0">1.0x</option>
        <option value="1.25">1.25x</option>
        <option value="1.5">1.5x</option>
        <option value="2.0">2.0x</option>
      </select>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { favoritesManager } from '../utils/favoritesManager'
import { storage } from '../utils/storage'
import { formatTime } from '../utils/fileHelper'

const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const playMode = ref('list')
const speed = ref('1.0')
const isFavorite = ref(false)

const playModeIcon = {
  list: '🔁',
  single: '🔂',
  random: '🔀'
}

const progressPercent = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

function handlePlayPause() {
  audioPlayer.togglePlay()
}

function handleNext() {
  audioPlayer.next()
}

function handlePrevious() {
  audioPlayer.previous()
}

function handlePlayMode() {
  const modes = ['list', 'single', 'random']
  const currentIndex = modes.indexOf(playMode.value)
  playMode.value = modes[(currentIndex + 1) % modes.length]
  audioPlayer.setPlayMode(playMode.value)
  storage.set('playMode', playMode.value)
}

function handleSeek(event) {
  const progressBar = event.currentTarget
  const rect = progressBar.getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  audioPlayer.seek(percent * duration.value)
}

function handleSpeedChange() {
  audioPlayer.setPlaybackSpeed(parseFloat(speed.value))
  storage.set('playbackSpeed', speed.value)
}

function handleToggleFavorite() {
  const currentTrack = audioPlayer.getCurrentTrack()
  if (currentTrack) {
    const newState = favoritesManager.toggle(currentTrack)
    isFavorite.value = newState
  }
}

function handleTimeUpdate(time, dur) {
  currentTime.value = time
  duration.value = dur
}

function handlePlay(track) {
  isPlaying.value = true
  updateFavoriteStatus()
}

function handlePause() {
  isPlaying.value = false
}

function updateFavoriteStatus() {
  const currentTrack = audioPlayer.getCurrentTrack()
  if (currentTrack) {
    isFavorite.value = favoritesManager.isFavorite(currentTrack.id)
  }
}

onMounted(() => {
  audioPlayer.onTimeUpdate = handleTimeUpdate
  audioPlayer.onPlay = handlePlay
  audioPlayer.onPause = handlePause
  
  // 加载保存的设置
  const settings = storage.get('settings', {})
  if (settings.playMode) {
    playMode.value = settings.playMode
    audioPlayer.setPlayMode(settings.playMode)
  }
  if (settings.playbackSpeed) {
    speed.value = settings.playbackSpeed.toString()
    audioPlayer.setPlaybackSpeed(settings.playbackSpeed)
  }
  
  // 初始化收藏状态
  updateFavoriteStatus()
})

onUnmounted(() => {
  audioPlayer.onTimeUpdate = null
  audioPlayer.onPlay = null
  audioPlayer.onPause = null
})
</script>

<style scoped>
.player-control {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 20px;
}

.progress-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  cursor: pointer;
  transition: height 0.3s ease;
}

.progress-bar:hover {
  height: 6px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff6b6b 0%, #ff8e53 100%);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.time-display {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.control-buttons {
  display: flex;
  gap: 10px;
}

.control-buttons button {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.control-buttons button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.play-btn {
  width: 50px !important;
  height: 50px !important;
  font-size: 22px !important;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%) !important;
}

.favorite-btn {
  transition: all 0.3s ease;
}

.favorite-btn.active {
  transform: scale(1.15);
  background: rgba(255, 107, 107, 0.3) !important;
}

.speed-control select {
  padding: 5px 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 5px;
  color: white;
  font-size: 12px;
  cursor: pointer;
}

.speed-control select option {
  background: #1a1a2e;
}
</style>