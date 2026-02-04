/**
 * 历史记录管理模块
 * 职责：管理播放历史，自动记录每次播放，支持历史回溯
 */

import { storage } from './storage.js'

const STORAGE_KEY = 'history'
const MAX_HISTORY_SIZE = 500 // 最大历史记录数量

class HistoryManager {
  constructor() {
    this.history = this.loadHistory()
    this.listeners = []
  }

  /**
   * 从本地存储加载历史记录
   */
  loadHistory() {
    return storage.get(STORAGE_KEY, [])
  }

  /**
   * 保存历史记录到本地存储
   */
  saveHistory() {
    storage.set(STORAGE_KEY, this.history)
    this.notifyListeners()
  }

  /**
   * 记录播放
   * @param {Object} track - 歌曲对象
   */
  record(track) {
    if (!track || !track.id) {
      return
    }

    // 移除重复的历史记录
    this.history = this.history.filter(h => h.id !== track.id)

    // 添加到开头
    this.history.unshift({
      id: track.id,
      path: track.path,
      title: track.title,
      artist: track.artist,
      album: track.album,
      duration: track.duration,
      fileType: track.fileType,
      playedAt: Date.now()
    })

    // 限制历史记录数量
    if (this.history.length > MAX_HISTORY_SIZE) {
      this.history = this.history.slice(0, MAX_HISTORY_SIZE)
    }

    this.saveHistory()
  }

  /**
   * 获取历史记录
   * @param {number} limit - 返回的最大数量
   * @returns {Array}
   */
  getList(limit = null) {
    if (limit) {
      return this.history.slice(0, limit)
    }
    return [...this.history]
  }

  /**
   * 获取最近播放的歌曲
   * @param {number} count - 数量
   * @returns {Array}
   */
  getRecent(count = 10) {
    return this.getList(count)
  }

  /**
   * 根据日期获取历史记录
   * @param {string} date - 日期字符串 'YYYY-MM-DD'
   * @returns {Array}
   */
  getByDate(date) {
    const startTime = new Date(date).setHours(0, 0, 0, 0)
    const endTime = new Date(date).setHours(23, 59, 59, 999)

    return this.history.filter(h => {
      const playedTime = h.playedAt
      return playedTime >= startTime && playedTime <= endTime
    })
  }

  /**
   * 获取播放统计
   * @returns {Object}
   */
  getStats() {
    const stats = {
      total: this.history.length,
      today: 0,
      thisWeek: 0,
      thisMonth: 0,
      topTracks: []
    }

    const now = Date.now()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thisWeek = new Date(today)
    thisWeek.setDate(thisWeek.getDate() - thisWeek.getDay())

    const thisMonth = new Date(today)
    thisMonth.setDate(1)

    // 统计每个歌曲的播放次数
    const trackCounts = {}

    this.history.forEach(h => {
      const playedTime = h.playedAt

      // 统计今日播放
      if (playedTime >= today.getTime()) {
        stats.today++
      }

      // 统计本周播放
      if (playedTime >= thisWeek.getTime()) {
        stats.thisWeek++
      }

      // 统计本月播放
      if (playedTime >= thisMonth.getTime()) {
        stats.thisMonth++
      }

      // 统计歌曲播放次数
      if (trackCounts[h.id]) {
        trackCounts[h.id].count++
      } else {
        trackCounts[h.id] = {
          track: h,
          count: 1
        }
      }
    })

    // 获取播放最多的歌曲
    stats.topTracks = Object.values(trackCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map(item => ({
        ...item.track,
        playCount: item.count
      }))

    return stats
  }

  /**
   * 清空历史记录
   */
  clear() {
    this.history = []
    this.saveHistory()
  }

  /**
   * 清除指定日期之前的历史记录
   * @param {string} date - 日期字符串 'YYYY-MM-DD'
   */
  clearBefore(date) {
    const cutoffTime = new Date(date).getTime()
    this.history = this.history.filter(h => h.playedAt >= cutoffTime)
    this.saveHistory()
  }

  /**
   * 监听历史记录变化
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
        callback(this.history)
      } catch (error) {
        console.error('HistoryManager: Listener error', error)
      }
    })
  }
}

// 创建单例实例
export const historyManager = new HistoryManager()
export default historyManager