<template>
  <div class="volume-control">
    <span>🔊</span>
    <input 
      type="range" 
      min="0" 
      max="100" 
      :value="volume"
      @input="handleVolumeChange"
      class="volume-slider"
    />
    <span class="volume-value">{{ volume }}%</span>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { storage } from '../utils/storage'

const volume = ref(80)

function handleVolumeChange(event) {
  const value = parseInt(event.target.value)
  volume.value = value
  audioPlayer.setVolume(value)
  storage.set('volume', value)
}

onMounted(() => {
  // 加载保存的音量
  const savedVolume = storage.get('volume', 80)
  volume.value = savedVolume
  audioPlayer.setVolume(savedVolume)
})
</script>

<style scoped>
.volume-control {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 150px;
}

.volume-slider {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  outline: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
}

.volume-value {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  min-width: 40px;
  text-align: right;
}
</style>