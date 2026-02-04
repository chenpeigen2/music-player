/**
 * 分类管理模块
 * 职责：管理音乐分类，支持自定义分类和自动分类
 */

import { storage } from './storage.js'

const STORAGE_KEY = 'categories'
const STORAGE_KEY_TRACK_CATEGORIES = 'trackCategories'

class CategoryManager {
  constructor() {
    this.categories = this.loadCategories()
    this.trackCategories = this.loadTrackCategories()
    this.listeners = []
  }

  /**
   * 从本地存储加载分类列表
   */
  loadCategories() {
    const defaultCategories = [
      { id: 'all', name: '全部', icon: '🎵', system: true },
      { id: 'uncategorized', name: '未分类', icon: '📁', system: true }
    ]
    return storage.get(STORAGE_KEY, defaultCategories)
  }

  /**
   * 从本地存储加载歌曲分类映射
   */
  loadTrackCategories() {
    return storage.get(STORAGE_KEY_TRACK_CATEGORIES, {})
  }

  /**
   * 保存分类列表到本地存储
   */
  saveCategories() {
    storage.set(STORAGE_KEY, this.categories)
    this.notifyListeners()
  }

  /**
   * 保存歌曲分类映射到本地存储
   */
  saveTrackCategories() {
    storage.set(STORAGE_KEY_TRACK_CATEGORIES, this.trackCategories)
  }

  /**
   * 创建新分类
   * @param {string} name - 分类名称
   * @param {string} icon - 分类图标（emoji）
   * @returns {Object|null} 创建的分类对象
   */
  create(name, icon = '📁') {
    if (!name || name.trim() === '') {
      console.warn('CategoryManager: Invalid category name')
      return null
    }

    // 检查名称是否已存在
    if (this.categories.some(c => c.name === name.trim())) {
      console.warn('CategoryManager: Category name already exists')
      return null
    }

    const category = {
      id: 'cat_' + Date.now(),
      name: name.trim(),
      icon: icon,
      system: false,
      createdAt: Date.now()
    }

    this.categories.push(category)
    this.saveCategories()
    return category
  }

  /**
   * 更新分类
   * @param {string} categoryId - 分类 ID
   * @param {Object} updates - 更新内容 { name, icon }
   * @returns {boolean}
   */
  update(categoryId, updates) {
    const category = this.categories.find(c => c.id === categoryId)
    if (!category) {
      return false
    }

    // 系统分类不允许修改
    if (category.system) {
      console.warn('CategoryManager: Cannot update system category')
      return false
    }

    if (updates.name) {
      // 检查新名称是否与其他分类重复
      if (this.categories.some(c => c.id !== categoryId && c.name === updates.name.trim())) {
        console.warn('CategoryManager: Category name already exists')
        return false
      }
      category.name = updates.name.trim()
    }

    if (updates.icon) {
      category.icon = updates.icon
    }

    this.saveCategories()
    return true
  }

  /**
   * 删除分类
   * @param {string} categoryId - 分类 ID
   * @returns {boolean}
   */
  delete(categoryId) {
    const index = this.categories.findIndex(c => c.id === categoryId)
    if (index === -1) {
      return false
    }

    const category = this.categories[index]

    // 系统分类不允许删除
    if (category.system) {
      console.warn('CategoryManager: Cannot delete system category')
      return false
    }

    // 从列表中移除分类
    this.categories.splice(index, 1)

    // 移除该分类下的所有歌曲分类映射
    Object.keys(this.trackCategories).forEach(trackId => {
      if (this.trackCategories[trackId] === categoryId) {
        delete this.trackCategories[trackId]
      }
    })

    this.saveCategories()
    this.saveTrackCategories()
    return true
  }

  /**
   * 获取分类列表
   * @returns {Array}
   */
  getList() {
    return [...this.categories]
  }

  /**
   * 获取分类
   * @param {string} categoryId - 分类 ID
   * @returns {Object|null}
   */
  get(categoryId) {
    return this.categories.find(c => c.id === categoryId) || null
  }

  /**
   * 将歌曲添加到分类
   * @param {string} trackId - 歌曲 ID
   * @param {string} categoryId - 分类 ID
   * @returns {boolean}
   */
  addTrackToCategory(trackId, categoryId) {
    if (!trackId || !categoryId) {
      return false
    }

    // 检查分类是否存在
    if (!this.categories.some(c => c.id === categoryId)) {
      return false
    }

    this.trackCategories[trackId] = categoryId
    this.saveTrackCategories()
    return true
  }

  /**
   * 将歌曲从分类中移除
   * @param {string} trackId - 歌曲 ID
   * @returns {boolean}
   */
  removeTrackFromCategory(trackId) {
    if (this.trackCategories[trackId]) {
      delete this.trackCategories[trackId]
      this.saveTrackCategories()
      return true
    }
    return false
  }

  /**
   * 获取歌曲的分类
   * @param {string} trackId - 歌曲 ID
   * @returns {string|null} 分类 ID
   */
  getTrackCategory(trackId) {
    return this.trackCategories[trackId] || null
  }

  /**
   * 获取分类下的所有歌曲 ID
   * @param {string} categoryId - 分类 ID
   * @returns {Array}
   */
  getTracksInCategory(categoryId) {
    if (categoryId === 'all') {
      // 全部分类返回所有有分类的歌曲
      return Object.keys(this.trackCategories)
    }

    if (categoryId === 'uncategorized') {
      // 未分类需要传入完整播放列表来判断
      return []
    }

    return Object.keys(this.trackCategories).filter(
      trackId => this.trackCategories[trackId] === categoryId
    )
  }

  /**
   * 根据播放列表获取未分类的歌曲 ID
   * @param {Array} playlist - 播放列表
   * @returns {Array}
   */
  getUncategorizedTracks(playlist) {
    if (!playlist) return []

    return playlist
      .filter(track => !this.trackCategories[track.id])
      .map(track => track.id)
  }

  /**
   * 批量设置歌曲分类
   * @param {Array} trackIds - 歌曲 ID 数组
   * @param {string} categoryId - 分类 ID
   */
  batchSetCategory(trackIds, categoryId) {
    if (!trackIds || !categoryId) return

    // 检查分类是否存在
    if (!this.categories.some(c => c.id === categoryId)) {
      return
    }

    trackIds.forEach(trackId => {
      this.trackCategories[trackId] = categoryId
    })

    this.saveTrackCategories()
  }

  /**
   * 清空分类下的所有歌曲
   * @param {string} categoryId - 分类 ID
   */
  clearCategory(categoryId) {
    if (categoryId === 'all' || categoryId === 'uncategorized') {
      console.warn('CategoryManager: Cannot clear system category')
      return
    }

    Object.keys(this.trackCategories).forEach(trackId => {
      if (this.trackCategories[trackId] === categoryId) {
        delete this.trackCategories[trackId]
      }
    })

    this.saveTrackCategories()
  }

  /**
   * 监听分类变化
   * @param {Function} callback - 回调函数
   */
  subscribe(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback)
    }
  }

  /**
   * 取消监听
   * @param {Function} callback - 回调函数
   */
  unsubscribe(callback) {
    const index = this.listeners.indexOf(callback)
    if (index !== -1) {
      this.listeners.splice(index, 1)
    }
  }

  /**
   * 通知所有监听器
   */
  notifyListeners() {
    this.listeners.forEach(callback => {
      try {
        callback(this.categories)
      } catch (error) {
        console.error('CategoryManager: Listener error', error)
      }
    })
  }
}

// 创建单例实例
export const categoryManager = new CategoryManager()
export default categoryManager