# Cookie 完整演示系统

一套完整的 Cookie 使用演示系统，包含理论文档、Express 后端、前端演示，以及特别针对 iframe 和不同浏览器模式的演示。

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务器

```bash
# 生产模式
npm start

# 开发模式 (自动重启)
npm run dev
```

服务器将在 `http://localhost:3000` 启动

## 📁 项目结构

```
cookie-demo-system/
├── server.js                 # Express 服务器
├── package.json              # 项目配置
├── Cookie完整使用指南.md      # 详细文档
├── README.md                 # 项目说明
└── public/                   # 前端文件
    ├── index.html            # 主演示页面
    ├── cookie-demo.js        # 主要功能脚本
    ├── iframe-parent.html    # iframe 父页面演示
    ├── iframe-child.html     # iframe 子页面演示
    ├── cross-origin-iframe.html  # 跨域 iframe 演示
    └── browser-modes.html    # 浏览器模式演示
```

## 🎯 功能特性

### 1. 基础 Cookie 操作

- ✅ 设置 Cookie (支持所有属性)
- ✅ 读取 Cookie (客户端和服务端)
- ✅ 删除 Cookie
- ✅ 会话管理演示

### 2. 安全属性演示

- ✅ HttpOnly 防 XSS 演示
- ✅ Secure 属性演示
- ✅ SameSite 属性详解 (Strict/Lax/None)
- ✅ CSRF 防护演示

### 3. iframe 环境测试

- ✅ 同域 iframe Cookie 访问
- ✅ 跨域 iframe 限制演示
- ✅ PostMessage 跨框架通信
- ✅ SameSite 对 iframe 的影响

### 4. 浏览器模式对比

- ✅ 正常模式 vs 隐身模式
- ✅ 不同浏览器策略对比
- ✅ 第三方 Cookie 限制测试
- ✅ 存储配额和性能测试

## 🌐 访问页面

启动服务器后，访问以下页面：

- **主页**: http://localhost:3000

  - 基础 Cookie 操作演示
  - 会话管理功能
  - 安全属性测试

- **iframe 演示**: http://localhost:3000/iframe-parent.html

  - 同域和跨域 iframe 测试
  - PostMessage 通信演示
  - SameSite 属性影响

- **浏览器模式**: http://localhost:3000/browser-modes.html
  - 隐身模式检测
  - 存储方式对比
  - 第三方 Cookie 策略

## 🔧 API 端点

### Cookie 操作

- `POST /api/cookies/set` - 设置 Cookie
- `GET /api/cookies` - 读取所有 Cookies
- `DELETE /api/cookies/:name` - 删除指定 Cookie

### 会话管理

- `POST /api/login` - 用户登录
- `GET /api/session` - 检查会话状态
- `POST /api/logout` - 用户登出

### 安全演示

- `POST /api/cookies/samesite-demo` - SameSite 属性演示

## 📚 学习路径

### 1. 基础概念 (15 分钟)

1. 阅读 `Cookie完整使用指南.md` 的基础部分
2. 访问主页，尝试基础 Cookie 操作
3. 观察浏览器开发者工具中的 Cookie 变化

### 2. 安全属性 (20 分钟)

1. 学习 HttpOnly、Secure、SameSite 属性
2. 在主页测试不同安全配置
3. 理解各属性的安全意义

### 3. iframe 环境 (25 分钟)

1. 访问 iframe 演示页面
2. 测试同域和跨域场景
3. 学习 PostMessage 通信方式

### 4. 浏览器差异 (20 分钟)

1. 访问浏览器模式演示页面
2. 在正常和隐身模式下对比测试
3. 了解不同浏览器的 Cookie 策略

## 🧪 测试建议

### 基础测试

```bash
# 1. 启动服务器
npm start

# 2. 在浏览器中访问
open http://localhost:3000
```

### 跨域测试

```bash
# 使用不同端口启动另一个服务器
# 或者修改 hosts 文件添加不同域名
```

### 隐身模式测试

1. 在正常窗口中设置 Cookie
2. 打开隐身窗口访问相同页面
3. 对比 Cookie 行为差异

### 不同浏览器测试

1. 在 Chrome、Firefox、Safari 中分别测试
2. 观察第三方 Cookie 策略差异
3. 记录不同浏览器的行为

## 🔍 调试技巧

### 1. 浏览器开发者工具

- **Application/Storage 标签**: 查看 Cookie 详情
- **Network 标签**: 观察 Cookie 在请求中的传输
- **Console**: 查看 JavaScript 操作结果

### 2. 服务器日志

```javascript
// 在 server.js 中添加日志
console.log("收到的 Cookies:", req.cookies);
```

### 3. 常见问题排查

- Cookie 设置失败 → 检查 SameSite 和 Secure 配置
- 跨域 Cookie 不发送 → 检查 CORS 和 credentials 设置
- iframe 无法访问 → 确认是否跨域，使用 PostMessage

## 📖 扩展学习

### 相关技术

- **JWT (JSON Web Tokens)**: 现代认证方案
- **OAuth 2.0**: 第三方认证协议
- **Privacy Sandbox**: Google 的隐私保护方案
- **Storage API**: 现代浏览器存储管理

### 最佳实践

1. 优先使用 HttpOnly Cookie 存储敏感信息
2. 在生产环境中始终使用 HTTPS
3. 合理设置 Cookie 过期时间
4. 考虑第三方 Cookie 限制的影响
5. 实施适当的 CSRF 防护措施

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个演示系统！

## 📄 许可证

MIT License

---

**注意**: 这个演示系统仅用于学习目的，生产环境中请根据实际需求进行安全配置。
