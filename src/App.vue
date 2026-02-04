<template>
  <div id="app">
    <div class="container">
      <Sidebar 
        :activeTab="activeTab"
        @tab-change="activeTab = $event"
      />
      <MainContent :activeTab="activeTab" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import MainContent from './components/MainContent.vue'

const activeTab = ref('playlist')

onMounted(() => {
  // 加载保存的设置
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow: hidden;
  background: #1a1a2e;
  color: #ffffff;
}

#app {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.container {
  display: flex;
  width: 100%;
  height: 100%;
}
</style>