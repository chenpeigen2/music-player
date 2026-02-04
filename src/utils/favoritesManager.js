/**
 * 收藏管理模块
 * 职责：管理用户收藏的音乐，提供增删查功能，自动持久化到本地存储
 */

import { storage } from './storage.js'

const STORAGE_KEY = 'favorites'

class FavoritesManager {
  constructor() {
    this.favorites = this.loadFavorites()
    this.listeners = []
  }

  /**
   * 从本地存储加载收藏列表
   */
  loadFavorites() {
    return storage.get(STORAGE_KEY, [])
  }

  /**
   * 保存收藏列表到本地存储
   */
  saveFavorites() {
    storage.set(STORAGE_KEY, this.favorites)
    this.notifyListeners()
  }

  /**
   * 添加到收藏
   * @param {Object} track - 歌曲对象，包含 id, title, artist 等属性
   * @returns {boolean} 是否添加成功
   */
  add(track) {
    if (!track || !track.id) {
      console.warn('FavoritesManager: Invalid track object')
      return false
    }

    // 检查是否已存在
    if (this.isFavorite(track.id)) {
      console.log('FavoritesManager: Track already in favorites')
      return false
    }

    this.favorites.push({
      id: track.id,
      path: track.path,
      title: track.title,
      artist: track.artist,
      album: track.album,
      duration: track.duration,
      fileType: track.fileType,
      addedAt: Date.now()
    })

    this.saveFavorites()
    return true
  }

  /**
   * 从收藏中移除
   * @param {string} trackId - 歌曲 ID
   * @returns {boolean} 是否移除成功
   */
  remove(trackId) {
    const index = this.favorites.findIndex(f => f.id === trackId)
    if (index === -1) {
      return false
    }

    this.favorites.splice(index, 1)
    this.saveFavorites()
    return true
  }

  /**
   * 切换收藏状态
   * @param {Object} track - 歌曲对象
   * @returns {boolean} 切换后的状态（true=收藏，false=未收藏）
   */
  toggle(track) {
    if (!track || !track.id) {
      return false
    }

    if (this.isFavorite(track.id)) {
      this.remove(track.id)
      return false
    } else {
      this.add(track)
      return true
    }
  }

  /**
   * 检查是否已收藏
   * @param {string} trackId - 歌曲 ID
   * @returns {boolean}
   */
  isFavorite(trackId) {
    return this.favorites.some(f => f.id === trackId)
  }

  /**
   * 获取收藏列表
   * @param {string} sortBy - 排序方式：'added'（添加时间）、'title'（标题）
   * @returns {Array}
   */
  getList(sortBy = 'added') {
    const list = [...this.favorites]

    switch (sortBy) {
      case 'title':
        return list.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
      case 'added':
      default:
        return list.sort((a, b) => b.addedAt - a.addedAt)
    }
  }

  /**
   * 获取收藏数量
   * @returns {number}
   */
  getCount() {
    return this.favorites.length
  }

  /**
   * 清空收藏列表
   */
  clear() {
    this.favorites = []
    this.saveFavorites()
  }

  /**
   * 监听收藏列表变化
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
        callback(this.favorites)
      } catch (error) {
        console.error('FavoritesManager: Listener error', error)
      }
    })
  }
}

// 创建单例实例
export const favoritesManager = new FavoritesManager()
export default favoritesManager