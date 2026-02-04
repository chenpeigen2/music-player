#!/bin/bash

cd "$(dirname "$0")"

# 启动开发服务器和 Electron
echo "启动音乐播放器..."
npm run dev &
DEV_PID=$!

sleep 3

npm run electron:dev &
ELECTRON_PID=$!

# 清理函数
cleanup() {
    echo "正在关闭应用..."
    kill $DEV_PID 2>/dev/null
    kill $ELECTRON_PID 2>/dev/null
    exit 0
}

# 捕获退出信号
trap cleanup SIGINT SIGTERM

# 等待进程
wait