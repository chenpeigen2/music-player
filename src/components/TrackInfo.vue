<template>
  <div class="track-info">
    <div class="album-art">
      <img :src="thumbnailUrl" alt="专辑封面" />
    </div>
    <div class="track-details">
      <div class="track-title">{{ currentTrack?.title || '未播放' }}</div>
      <div class="track-artist">{{ currentTrack?.artist || '-' }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { generateThumbnailUrl } from '../utils/fileHelper'

const currentTrack = computed(() => audioPlayer.getCurrentTrack())

const thumbnailUrl = computed(() => {
  return currentTrack.value ? generateThumbnailUrl(currentTrack.value.title) : ''
})
</script>

<style scoped>
.track-info {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 250px;
}

.album-art {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.album-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.track-details {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.track-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>