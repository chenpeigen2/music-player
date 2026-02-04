<template>
  <div class="main-content">
    <div class="content-area">
      <component :is="currentTabComponent" />
    </div>
    
    <div class="player-bar">
      <TrackInfo :track="currentTrack" />
      <PlayerControl />
      <VolumeControl />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PlaylistPanel from './PlaylistPanel.vue'
import FavoritesPanel from './FavoritesPanel.vue'
import HistoryPanel from './HistoryPanel.vue'
import CategoryPanel from './CategoryPanel.vue'
import TrackInfo from './TrackInfo.vue'
import PlayerControl from './PlayerControl.vue'
import VolumeControl from './VolumeControl.vue'
import { audioPlayer } from '../utils/audioPlayer'
import { storage } from '../utils/storage'

const props = defineProps({
  activeTab: String
})

const currentTabComponent = computed(() => {
  const components = {
    playlist: PlaylistPanel,
    favorites: FavoritesPanel,
    history: HistoryPanel,
    category: CategoryPanel
  }
  return components[props.activeTab] || PlaylistPanel
})

const currentTrack = computed(() => audioPlayer.getCurrentTrack())
</script>

<style scoped>
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content-area {
  flex: 1;
  overflow: auto;
  padding: 20px;
}

.player-bar {
  height: 80px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 20px;
}
</style>