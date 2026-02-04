/**
 * 歌词解析器
 * 解析 .lrc 格式歌词文件
 */
export class LyricsParser {
  constructor() {
    this.lyrics = []
  }

  parse(lrcText) {
    if (!lrcText) {
      this.lyrics = []
      return this.lyrics
    }

    this.lyrics = []
    const lines = lrcText.split('\n')
    
    for (const line of lines) {
      const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/)
      if (match) {
        const minutes = parseInt(match[1])
        const seconds = parseInt(match[2])
        const milliseconds = parseInt(match[3].padEnd(3, '0'))
        
        const time = minutes * 60 + seconds + milliseconds / 1000
        const text = match[4].trim()
        
        this.lyrics.push({ time, text })
      }
    }

    // 按时间排序
    this.lyrics.sort((a, b) => a.time - b.time)
    
    return this.lyrics
  }

  getCurrentLine(currentTime) {
    if (this.lyrics.length === 0) return null

    for (let i = this.lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= this.lyrics[i].time) {
        return {
          line: this.lyrics[i],
          index: i,
          nextLine: this.lyrics[i + 1] || null
        }
      }
    }
    
    return null
  }

  getLyrics() {
    return this.lyrics
  }
}

export const lyricsParser = new LyricsParser()