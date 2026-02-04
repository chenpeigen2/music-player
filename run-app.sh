#!/bin/bash

# Electron 应用运行脚本
# 用法: ./run-app.sh [--build]
# --build: 重新构建项目后再运行

cd "$(dirname "$0")"

# 检查是否需要构建
if [ "$1" = "--build" ]; then
    echo "🔨 正在构建项目..."
    npm run build

    if [ $? -ne 0 ]; then
        echo "❌ 构建失败"
        exit 1
    fi
    echo "✅ 构建完成"
fi

# 检查构建产物是否存在
if [ ! -f "dist/index.html" ]; then
    echo "⚠️  警告: dist/index.html 不存在"
    echo "🔨 正在构建项目..."
    npm run build

    if [ $? -ne 0 ]; then
        echo "❌ 构建失败"
        exit 1
    fi
    echo "✅ 构建完成"
fi

echo "🚀 启动 Electron 应用..."

# 运行 Electron 应用
# 参数说明:
# --no-sandbox: 禁用沙箱以解决 Linux 权限问题
# --ozone-platform=x11: 使用 X11 平台以避免 Wayland 兼容性问题
# --disable-dev-shm-usage: 禁用 /dev/shm 使用以避免内存问题
# --disable-gpu: 禁用 GPU 加速（如果遇到图形问题可启用）

NODE_ENV=production \
/home/chenpeigen/music-player/node_modules/electron/dist/electron . \
    --no-sandbox \
    --ozone-platform=x11 \
    --disable-dev-shm-usage