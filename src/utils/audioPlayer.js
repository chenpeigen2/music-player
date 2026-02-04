import { historyManager } from './historyManager.js'

/**
 * 音频播放器类
 * 核心功能：简单、高效、稳定的音频播放
 */
export class AudioPlayer {
  constructor() {
    this.audio = new Audio()
    this.playlist = []
    this.currentIndex = 0
    this.playMode = 'list' // list, single, random
    this.isPlaying = false
    this.volume = 80
    this.playbackSpeed = 1.0
    
    // 事件回调
    this.onTimeUpdate = null
    this.onPlay = null
    this.onPause = null
    this.onEnded = null
    this.onError = null
    this.onPlaylistChange = null
    
    this.setupEventListeners()
  }

  setupEventListeners() {
    this.audio.addEventListener('timeupdate', () => {
      if (this.onTimeUpdate) {
        this.onTimeUpdate(this.audio.currentTime, this.audio.duration)
      }
    })

    this.audio.addEventListener('ended', () => {
      if (this.onEnded) {
        this.onEnded()
      }
      this.handleEnded()
    })

    this.audio.addEventListener('error', (e) => {
      console.error('Audio error:', e)
      if (this.onError) {
        this.onError(e)
      }
    })
  }

  setPlaylist(playlist, startIndex = 0) {
    this.playlist = playlist
    this.currentIndex = startIndex
    
    // 通知播放列表变化
    if (this.onPlaylistChange) {
      this.onPlaylistChange(playlist)
    }
  }

  getPlaylist() {
    return this.playlist
  }

  getCurrentTrack() {
    return this.playlist[this.currentIndex] || null
  }

  play(index = null) {
    if (index !== null) {
      this.currentIndex = index
    }

    if (this.playlist.length > 0 && this.currentIndex < this.playlist.length) {
      const track = this.playlist[this.currentIndex]
      this.audio.src = track.path
      this.audio.load()
      this.audio.playbackRate = this.playbackSpeed
      
      this.audio.play()
        .then(() => {
          this.isPlaying = true
          
          // 记录播放历史
          historyManager.record(track)
          
          if (this.onPlay) {
            this.onPlay(track)
          }
        })
        .catch(error => {
          console.error('播放失败:', error)
          if (this.onError) {
            this.onError(error)
          }
        })
    }
  }

  pause() {
    this.audio.pause()
    this.isPlaying = false
    if (this.onPause) {
      this.onPause()
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }

  stop() {
    this.audio.pause()
    this.audio.currentTime = 0
    this.isPlaying = false
  }

  next() {
    if (this.playlist.length === 0) return

    switch (this.playMode) {
      case 'single':
        this.play(this.currentIndex)
        break
      case 'random':
        this.currentIndex = Math.floor(Math.random() * this.playlist.length)
        this.play(this.currentIndex)
        break
      case 'list':
      default:
        this.currentIndex = (this.currentIndex + 1) % this.playlist.length
        this.play(this.currentIndex)
        break
    }
  }

  previous() {
    if (this.playlist.length === 0) return

    if (this.audio.currentTime > 3) {
      this.audio.currentTime = 0
    } else {
      this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length
      this.play(this.currentIndex)
    }
  }

  seek(time) {
    this.audio.currentTime = time
  }

  setVolume(value) {
    this.volume = value
    this.audio.volume = value / 100
  }

  getVolume() {
    return this.volume
  }

  setPlaybackSpeed(speed) {
    this.playbackSpeed = speed
    this.audio.playbackRate = speed
  }

  getPlaybackSpeed() {
    return this.playbackSpeed
  }

  setPlayMode(mode) {
    this.playMode = mode
  }

  getPlayMode() {
    return this.playMode
  }

  getCurrentTime() {
    return this.audio.currentTime
  }

  getDuration() {
    return this.audio.duration
  }

  handleEnded() {
    this.next()
  }
}

// 创建单例实例
export const audioPlayer = new AudioPlayer()