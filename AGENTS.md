# 项目上下文文档

## 项目概述

这是一个基于 **Vue 3 + Electron** 的桌面音乐播放器应用，采用仿 QQ 音乐风格设计。该应用是一个跨平台的桌面应用程序，使用 Vite 作为前端构建工具，Electron 提供桌面应用运行时环境。

### 核心技术栈
- **前端框架**: Vue 3 (使用 Composition API 和 `<script setup>` 语法)
- **构建工具**: Vite 7.x
- **桌面框架**: Electron 40.x
- **开发语言**: JavaScript (ES Modules)
- **样式**: CSS3 (深色主题，渐变背景)

### 应用架构
- **主进程** (`main.cjs`): Electron 主进程，负责窗口管理、系统托盘、菜单栏、文件对话框等原生功能
- **渲染进程** (`src/`): Vue 3 应用，通过 Vite 开发服务器或构建后的静态文件加载
- **通信机制**: 使用 Electron IPC 在主进程和渲染进程之间传递消息

### 主要功能
- 播放本地音频文件（支持 mp3, flac, wav, m4a, aac 格式）
- 播放列表管理
- 多种播放模式（列表循环、单曲循环、随机播放）
- 系统托盘支持
- 音量控制和播放进度控制
- 收藏和历史记录功能

## 项目结构

```
music-player/
├── src/                      # Vue 3 源代码
│   ├── components/           # Vue 组件
│   │   ├── Sidebar.vue       # 侧边栏导航
│   │   ├── MainContent.vue   # 主内容区域
│   │   ├── PlayerControl.vue # 播放控制器
│   │   ├── TrackInfo.vue     # 曲目信息
│   │   ├── VolumeControl.vue # 音量控制
│   │   ├── PlaylistPanel.vue # 播放列表面板
│   │   ├── FavoritesPanel.vue # 收藏面板
│   │   ├── HistoryPanel.vue  # 历史记录面板
│   │   └── CategoryPanel.vue # 分类面板
│   ├── utils/                # 工具模块
│   │   ├── audioPlayer.js    # 音频播放器核心类
│   │   ├── fileHelper.js     # 文件处理工具
│   │   ├── lyricsParser.js   # 歌词解析工具
│   │   └── storage.js        # 本地存储工具
│   ├── composables/          # Vue 组合式函数
│   ├── App.vue               # 根组件
│   ├── main.js               # 应用入口
│   └── style.css             # 全局样式
├── public/                   # 静态资源
├── dist/                     # 构建输出目录
├── main.cjs                  # Electron 主进程入口
├── vite.config.js            # Vite 配置
├── package.json              # 项目配置和依赖
├── run.sh                    # 开发环境启动脚本
└── README.md                 # 项目说明文档
```

## 构建和运行

### 环境要求
- Node.js (推荐 v18 或更高版本)
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式

**方式 1: 使用启动脚本（推荐）**
```bash
./run.sh
```
该脚本会同时启动 Vite 开发服务器和 Electron 开发模式。

**方式 2: 手动启动**
```bash
# 终端 1: 启动 Vite 开发服务器
npm run dev

# 终端 2: 启动 Electron 开发模式
npm run electron:dev
```

### 生产模式

**构建项目**
```bash
npm run build
```
构建产物输出到 `dist/` 目录。

**运行生产版本**
```bash
npm start
```

**打包应用**
```bash
npm run electron:build
```
打包后的应用位于 `dist-electron/` 目录。

### 可用命令
- `npm run dev` - 启动 Vite 开发服务器（端口 5173）
- `npm run build` - 构建生产版本
- `npm run preview` - 预览生产构建
- `npm run electron:dev` - 启动 Electron 开发模式
- `npm run electron:build` - 打包 Electron 应用
- `npm start` - 运行 Electron 应用（加载生产构建）

## 开发规范

### 代码风格
- 使用 Vue 3 Composition API 和 `<script setup>` 语法
- 组件使用 PascalCase 命名（如 `PlayerControl.vue`）
- 工具类使用 camelCase 命名（如 `audioPlayer.js`）
- 遵循 ESLint 配置（如果存在）

### 组件通信
- 父子组件通信使用 `props` 和 `emits`
- 跨组件通信使用组合式函数（composables）
- 主进程和渲染进程通信使用 Electron IPC

### 状态管理
- 当前使用简单的 `ref` 和 `reactive` 进行本地状态管理
- 如需全局状态管理，可考虑引入 Pinia

### Electron 注意事项
- 主进程文件使用 CommonJS 格式（`.cjs` 扩展名）
- 渲染进程使用 ES Modules（`"type": "module"`）
- 已禁用沙箱模式以解决 Linux 权限问题（`app.commandLine.appendSwitch('--no-sandbox')`）
- 窗口配置：最小 800x600，默认 1200x800，深色主题背景

### 音频播放器核心
- `AudioPlayer` 类位于 `src/utils/audioPlayer.js`
- 提供单例实例 `audioPlayer`
- 支持多种播放模式：`list`（列表循环）、`single`（单曲循环）、`random`（随机播放）
- 支持播放速度调整和音量控制

## 常见问题

### Linux 下 Electron 沙箱权限问题
项目已在 `main.cjs` 中添加 `app.commandLine.appendSwitch('--no-sandbox')` 来禁用沙箱，解决权限问题。

### 文件路径处理
- Electron 主进程使用 `path.join(__dirname, ...)` 构建路径
- 渲染进程通过 IPC 接收文件路径，路径格式由主进程统一处理

### 开发服务器端口
Vite 开发服务器默认运行在 `http://localhost:5173`，可在 `vite.config.js` 中修改。

## Git 仓库
- 远程仓库: `git@gitlab.com:chenpeigen/music-player.git`
- 分支: `main`