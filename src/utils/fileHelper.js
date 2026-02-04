/**
 * 文件处理工具
 */

export function extractMetadata(filePath) {
  const pathParts = filePath.split('/')
  const fileName = pathParts[pathParts.length - 1]
  const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '')
  
  // 简单的元数据提取
  return {
    id: filePath, // 使用文件路径作为唯一ID
    path: filePath,
    title: nameWithoutExt,
    artist: '未知歌手',
    album: '未知专辑',
    duration: 0,
    fileType: getFileExtension(filePath)
  }
}

function getFileExtension(filePath) {
  const lastDotIndex = filePath.lastIndexOf('.')
  if (lastDotIndex === -1) return 'unknown'
  
  const ext = filePath.substring(lastDotIndex).toLowerCase()
  const extMap = {
    '.mp3': 'mp3',
    '.flac': 'flac',
    '.wav': 'wav',
    '.m4a': 'm4a',
    '.aac': 'aac'
  }
  return extMap[ext] || 'unknown'
}

export function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00'
  
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function generateThumbnailUrl(title) {
  // 生成随机封面图
  return `https://picsum.photos/200/200?random=${encodeURIComponent(title)}`
}

export async function fetchBingDailyImage() {
  try {
    const response = await fetch('https://www.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN')
    const data = await response.json()
    if (data.images && data.images.length > 0) {
      return `https://www.bing.com${data.images[0].url}`
    }
  } catch (error) {
    console.error('获取 Bing 每日一图失败:', error)
  }
  return 'https://picsum.photos/1920/1080?random=default'
}