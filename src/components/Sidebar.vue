<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h2>🎵 音乐播放器</h2>
    </div>
    
    <div class="tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.key"
        :class="['tab', { active: activeTab === tab.key }]"
        @click="$emit('tab-change', tab.key)"
      >
        {{ tab.icon }} {{ tab.label }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  activeTab: String
})

defineEmits(['tab-change'])

const tabs = [
  { key: 'playlist', label: '播放列表', icon: '📋' },
  { key: 'favorites', label: '我的收藏', icon: '❤️' },
  { key: 'history', label: '播放历史', icon: '📜' },
  { key: 'category', label: '音乐分类', icon: '📁' }
]
</script>

<style scoped>
.sidebar {
  width: 200px;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-header h2 {
  font-size: 20px;
  font-weight: 600;
}

.tabs {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tab {
  padding: 12px 15px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.tab:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.tab.active {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: white;
}
</style>