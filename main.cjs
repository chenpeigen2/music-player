const { app, BrowserWindow, dialog, Tray, Menu, nativeImage, globalShortcut } = require('electron')
const path = require('path')

let mainWindow
let tray
let isQuitting = false

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: true,
    backgroundColor: '#1a1a2e',
    show: false, // 先不显示，等加载完成后再显示
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      sandbox: false,
      webSecurity: false
    },
    icon: getIconPath()
  })

  // 开发环境加载 Vite 服务器，生产环境加载构建后的文件
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile('dist/index.html')
  }

  // 页面加载完成后显示窗口
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  // 窗口关闭事件 - 隐藏到托盘而不是退出
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow.hide()
      // 可以在这里显示通知
      if (process.platform === 'darwin') {
        app.dock.hide()
      }
    }
  })

  createTray()
  createMenu()
}

function getIconPath() {
  const iconPath = path.join(__dirname, 'assets/icon.png')
  // 如果图标文件存在则使用，否则使用 null（Electron 会使用默认图标）
  return iconPath
}

function getTrayIconPath() {
  const trayIconPath = path.join(__dirname, 'assets/tray-icon.png')
  const fs = require('fs')
  
  // 如果托盘图标存在则使用，否则创建一个简单的 SVG 图标
  if (fs.existsSync(trayIconPath)) {
    return trayIconPath
  }
  
  // 创建一个简单的 16x16 灰色正方形作为默认托盘图标
  const buffer = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x10,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0xF3, 0xFF, 0x61, 0x00, 0x00, 0x00,
    0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x60, 0x18, 0x00, 0x00,
    0x00, 0x06, 0x00, 0x03, 0x7A, 0x4D, 0xB9, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
  ])
  return nativeImage.createFromBuffer(buffer)
}

function createTray() {
  const trayIcon = nativeImage.createFromPath(getTrayIconPath())
  
  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        showWindow()
      }
    },
    {
      label: '隐藏窗口',
      click: () => {
        if (mainWindow) {
          mainWindow.hide()
        }
      }
    },
    { type: 'separator' },
    {
      label: '播放/暂停',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('toggle-play')
        }
      }
    },
    {
      label: '上一首',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('previous-track')
        }
      }
    },
    {
      label: '下一首',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('next-track')
        }
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setToolTip('音乐播放器')
  tray.setContextMenu(contextMenu)
  
  // 单击托盘图标切换窗口显示/隐藏
  tray.on('click', () => {
    toggleWindow()
  })
}

function showWindow() {
  if (!mainWindow) {
    createWindow()
  } else {
    mainWindow.show()
    mainWindow.focus()
    if (process.platform === 'darwin') {
      app.dock.show()
    }
  }
}

function hideWindow() {
  if (mainWindow) {
    mainWindow.hide()
    if (process.platform === 'darwin') {
      app.dock.hide()
    }
  }
}

function toggleWindow() {
  if (!mainWindow) {
    createWindow()
  } else if (mainWindow.isVisible()) {
    hideWindow()
  } else {
    showWindow()
  }
}

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '添加音乐文件',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ['openFile', 'multiSelections'],
              filters: [
                { name: '音频文件', extensions: ['mp3', 'flac', 'wav', 'm4a', 'aac'] }
              ]
            })
            if (!result.canceled) {
              mainWindow.webContents.send('add-files', result.filePaths)
            }
          }
        },
        {
          label: '添加音乐文件夹',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ['openDirectory']
            })
            if (!result.canceled) {
              mainWindow.webContents.send('add-folder', result.filePaths[0])
            }
          }
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit()
          }
        }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: '音乐播放器',
              detail: '仿 QQ 音乐风格的本地音乐播放器\n版本 1.0.0'
            })
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

// 禁用沙箱以解决权限问题
app.commandLine.appendSwitch('--no-sandbox')

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  // 在 Linux/Windows 上，有托盘时不应退出应用
  // 只有在 macOS 上且没有托盘时才退出
  if (process.platform === 'darwin' && !tray) {
    app.quit()
  }
  // Linux 和 Windows 保持运行状态（因为有托盘）
})

app.on('before-quit', () => {
  if (tray) {
    tray.destroy()
  }
})