#!/bin/bash

# Cookie 演示系统启动脚本

echo "🍪 Cookie 完整演示系统"
echo "========================"

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    echo "   访问: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    exit 1
fi

echo "✅ npm 版本: $(npm --version)"

# 安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已存在"
fi

# 启动服务器
echo ""
echo "🚀 启动服务器..."
echo "📍 访问地址:"
echo "   主页: http://localhost:3000"
echo "   iframe 演示: http://localhost:3000/iframe-parent.html"
echo "   浏览器模式: http://localhost:3000/browser-modes.html"
echo ""
echo "💡 提示:"
echo "   - 按 Ctrl+C 停止服务器"
echo "   - 打开浏览器开发者工具查看详细信息"
echo "   - 尝试在隐身模式下测试差异"
echo ""

# 启动服务器
npm start