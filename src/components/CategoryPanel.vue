<template>
  <div class="category-panel">
    <div class="panel-header">
      <h3>📁 音乐分类</h3>
      <button @click="showCreateDialog" class="add-btn">➕ 新建分类</button>
    </div>
    
    <div class="category-list">
      <div 
        v-for="category in categories" 
        :key="category.id"
        :class="['category-item', { active: activeCategory === category.id }]"
        @click="handleSelectCategory(category)"
      >
        <div class="category-icon">{{ category.icon }}</div>
        <div class="category-info">
          <div class="category-name">{{ category.name }}</div>
          <div class="category-count">{{ getCategoryTrackCount(category.id) }} 首歌曲</div>
        </div>
        <div class="category-actions" v-if="!category.system">
          <button @click.stop="handleEditCategory(category)" class="action-btn" title="编辑">✏️</button>
          <button @click.stop="handleDeleteCategory(category)" class="action-btn" title="删除">🗑️</button>
        </div>
      </div>
    </div>
    
    <!-- 分类歌曲列表 -->
    <div class="category-tracks" v-if="activeCategory && activeCategory !== 'all' && activeCategory !== 'uncategorized'">
      <div class="category-tracks-header">
        <h4>{{ currentCategory?.name }} - 歌曲列表</h4>
        <button @click="clearCategory" class="clear-btn" v-if="categoryTracks.length > 0">清空</button>
      </div>
      <div class="tracks-list">
        <div 
          v-for="track in categoryTracks" 
          :key="track.id"
          :class="['track-item', { active: isActive(track) }]"
          @click="handlePlayTrack(track)"
        >
          <div class="track-title">{{ track.title }}</div>
          <div class="track-artist">{{ track.artist }}</div>
        </div>
        <div v-if="categoryTracks.length === 0" class="empty">该分类下暂无歌曲</div>
      </div>
    </div>
    
    <!-- 创建/编辑分类对话框 -->
    <div v-if="showDialog" class="dialog-overlay" @click="closeDialog">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h4>{{ dialogMode === 'create' ? '新建分类' : '编辑分类' }}</h4>
          <button @click="closeDialog" class="close-btn">✕</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>分类名称</label>
            <input 
              v-model="dialogForm.name" 
              type="text" 
              placeholder="输入分类名称"
              maxlength="20"
            >
          </div>
          <div class="form-group">
            <label>图标</label>
            <div class="icon-selector">
              <button 
                v-for="icon in iconList" 
                :key="icon"
                :class="['icon-btn', { active: dialogForm.icon === icon }]"
                @click="dialogForm.icon = icon"
              >{{ icon }}</button>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button @click="closeDialog" class="cancel-btn">取消</button>
          <button @click="handleSaveCategory" class="save-btn">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { audioPlayer } from '../utils/audioPlayer'
import { categoryManager } from '../utils/categoryManager'

const categories = ref([])
const activeCategory = ref('all')
const showDialog = ref(false)
const dialogMode = ref('create')
const dialogForm = ref({ name: '', icon: '📁' })
const editingCategory = ref(null)
const playlist = ref([])

const iconList = ['🎵', '🎶', '🎼', '🎧', '🎸', '🎹', '🥁', '🎷', '🎺', '🎻']

const currentCategory = computed(() => {
  return categories.value.find(c => c.id === activeCategory.value)
})

const categoryTracks = computed(() => {
  if (!activeCategory.value || activeCategory.value === 'all') {
    return []
  }
  
  const trackIds = categoryManager.getTracksInCategory(activeCategory.value)
  return playlist.value.filter(track => trackIds.includes(track.id))
})

function isActive(track) {
  const current = audioPlayer.getCurrentTrack()
  return current && current.id === track.id
}

function handleSelectCategory(category) {
  activeCategory.value = category.id
}

function showCreateDialog() {
  dialogMode.value = 'create'
  dialogForm.value = { name: '', icon: '📁' }
  editingCategory.value = null
  showDialog.value = true
}

function handleEditCategory(category) {
  dialogMode.value = 'edit'
  dialogForm.value = { name: category.name, icon: category.icon }
  editingCategory.value = category
  showDialog.value = true
}

function handleDeleteCategory(category) {
  if (confirm(`确定要删除分类"${category.name}"吗？`)) {
    categoryManager.delete(category.id)
    refreshCategories()
    if (activeCategory.value === category.id) {
      activeCategory.value = 'all'
    }
  }
}

function handleSaveCategory() {
  if (!dialogForm.value.name.trim()) {
    alert('请输入分类名称')
    return
  }

  if (dialogMode.value === 'create') {
    const newCategory = categoryManager.create(dialogForm.value.name, dialogForm.value.icon)
    if (newCategory) {
      refreshCategories()
      closeDialog()
    } else {
      alert('分类名称已存在')
    }
  } else {
    const success = categoryManager.update(editingCategory.value.id, {
      name: dialogForm.value.name,
      icon: dialogForm.value.icon
    })
    if (success) {
      refreshCategories()
      closeDialog()
    } else {
      alert('分类名称已存在')
    }
  }
}

function closeDialog() {
  showDialog.value = false
  dialogForm.value = { name: '', icon: '📁' }
  editingCategory.value = null
}

function handlePlayTrack(track) {
  const newPlaylist = [track]
  audioPlayer.setPlaylist(newPlaylist, 0)
  audioPlayer.play(0)
}

function getCategoryTrackCount(categoryId) {
  if (categoryId === 'all') {
    return playlist.value.length
  }
  if (categoryId === 'uncategorized') {
    return categoryManager.getUncategorizedTracks(playlist.value).length
  }
  return categoryManager.getTracksInCategory(categoryId).length
}

function clearCategory() {
  if (confirm('确定要清空该分类下的所有歌曲吗？')) {
    categoryManager.clearCategory(activeCategory.value)
  }
}

function refreshCategories() {
  categories.value = categoryManager.getList()
}

onMounted(() => {
  refreshCategories()
  
  // 从播放器获取当前播放列表
  playlist.value = audioPlayer.getPlaylist() || []
  
  // 监听分类变化
  categoryManager.subscribe(refreshCategories)
})

onUnmounted(() => {
  categoryManager.unsubscribe(refreshCategories)
})
</script>

<style scoped>
.category-panel {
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

.category-list {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 15px;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  margin-bottom: 5px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.category-item.active {
  background: rgba(255, 107, 107, 0.3);
  border-left: 3px solid #ff6b6b;
}

.category-icon {
  font-size: 24px;
  margin-right: 12px;
}

.category-info {
  flex: 1;
}

.category-name {
  font-size: 14px;
  font-weight: 500;
}

.category-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 2px;
}

.category-actions {
  display: flex;
  gap: 5px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.category-item:hover .category-actions {
  opacity: 1;
}

.action-btn {
  background: transparent;
  border: none;
  font-size: 14px;
  cursor: pointer;
  padding: 4px;
  opacity: 0.6;
}

.action-btn:hover {
  opacity: 1;
}

.category-tracks {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.category-tracks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.category-tracks-header h4 {
  font-size: 16px;
  font-weight: 600;
}

.clear-btn {
  padding: 4px 10px;
  background: rgba(255, 107, 107, 0.3);
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 12px;
  cursor: pointer;
}

.clear-btn:hover {
  background: rgba(255, 107, 107, 0.5);
}

.tracks-list {
  flex: 1;
  overflow-y: auto;
}

.track-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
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

.track-title {
  font-size: 13px;
  font-weight: 500;
}

.track-artist {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.empty {
  text-align: center;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
}

/* 对话框样式 */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: #1a1a2e;
  border-radius: 12px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dialog-header h4 {
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.6);
}

.close-btn:hover {
  color: white;
}

.dialog-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}

.form-group input[type="text"] {
  width: 100%;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: white;
  font-size: 14px;
}

.form-group input[type="text"]:focus {
  outline: none;
  border-color: #ff6b6b;
}

.icon-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.icon-btn {
  width: 40px;
  height: 40px;
  font-size: 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.icon-btn.active {
  border-color: #ff6b6b;
  background: rgba(255, 107, 107, 0.2);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.cancel-btn, .save-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.save-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: white;
}

.save-btn:hover {
  transform: translateY(-1px);
}
</style>