# Cookie 完整使用指南

## 📚 目录

1. [Cookie 基础概念](#cookie-基础概念)
2. [Cookie 属性详解](#cookie-属性详解)
3. [服务器端操作 (Express)](#服务器端操作-express)
4. [客户端操作 (JavaScript)](#客户端操作-javascript)
5. [iframe 环境下的 Cookie](#iframe-环境下的-cookie)
6. [浏览器模式差异](#浏览器模式差异)
7. [安全性考虑](#安全性考虑)
8. [最佳实践](#最佳实践)
9. [常见问题解决](#常见问题解决)

---

## Cookie 基础概念

### 什么是 Cookie？

Cookie 是服务器发送到用户浏览器并保存在本地的一小块数据，它会在浏览器下次向同一服务器再发起请求时被携带并发送到服务器上。

### Cookie 的工作流程

```
1. 用户访问网站
   ↓
2. 服务器响应并设置 Cookie
   Set-Cookie: username=john; Path=/; HttpOnly
   ↓
3. 浏览器保存 Cookie
   ↓
4. 后续请求自动携带 Cookie
   Cookie: username=john
   ↓
5. 服务器读取 Cookie 信息
```

### Cookie 的主要用途

- **会话管理**: 用户登录状态、购物车内容
- **个性化设置**: 用户偏好、主题设置
- **行为跟踪**: 用户行为分析、广告投放

---

## Cookie 属性详解

### 基本属性

#### Name 和 Value

```javascript
// 设置基本 Cookie
document.cookie = "username=john";
```

#### Expires / Max-Age

```javascript
// 使用 Expires (绝对时间)
document.cookie = "temp=value; expires=Wed, 21 Oct 2024 07:28:00 GMT";

// 使用 Max-Age (相对时间，秒)
document.cookie = "session=abc123; max-age=3600"; // 1小时后过期
```

#### Path

```javascript
// 指定路径
document.cookie = "admin=true; path=/admin"; // 只在 /admin 路径下有效
document.cookie = "global=value; path=/"; // 全站有效
```

#### Domain

```javascript
// 指定域名
document.cookie = "cross=value; domain=.example.com"; // 子域名共享
```

### 安全属性

#### HttpOnly

```javascript
// 服务器端设置 (客户端无法设置 HttpOnly)
res.cookie("session", "value", { httpOnly: true });
```

**作用**: 防止 XSS 攻击，JavaScript 无法访问此 Cookie

#### Secure

```javascript
// 只在 HTTPS 下传输
res.cookie("secure_data", "value", { secure: true });
```

**作用**: 确保 Cookie 只在加密连接中传输

#### SameSite

```javascript
// 三种模式
res.cookie("strict", "value", { sameSite: "Strict" }); // 最严格
res.cookie("lax", "value", { sameSite: "Lax" }); // 默认值
res.cookie("none", "value", { sameSite: "None", secure: true }); // 允许跨站
```

**SameSite 详解**:

- **Strict**: 完全禁止跨站请求发送 Cookie
- **Lax**: 允许部分跨站请求（如 GET 导航）
- **None**: 允许所有跨站请求（必须配合 Secure）

---

## 服务器端操作 (Express)

### 基础设置

```javascript
const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();
app.use(cookieParser());
```

### 设置 Cookie

```javascript
// 基本设置
app.get("/set-cookie", (req, res) => {
  res.cookie("username", "john");
  res.send("Cookie 已设置");
});

// 完整配置
app.get("/set-secure-cookie", (req, res) => {
  res.cookie("session", "abc123", {
    maxAge: 24 * 60 * 60 * 1000, // 24小时
    httpOnly: true, // 防止 XSS
    secure: true, // 仅 HTTPS
    sameSite: "Lax", // CSRF 保护
    path: "/", // 全站有效
    domain: ".example.com", // 域名设置
  });
  res.send("安全 Cookie 已设置");
});
```

### 读取 Cookie

```javascript
app.get("/get-cookies", (req, res) => {
  // 读取所有 Cookie
  console.log("所有 Cookie:", req.cookies);

  // 读取特定 Cookie
  const username = req.cookies.username;

  res.json({
    allCookies: req.cookies,
    username: username,
  });
});
```

### 删除 Cookie

```javascript
app.get("/delete-cookie", (req, res) => {
  // 删除 Cookie (设置相同的 path 和 domain)
  res.clearCookie("username", { path: "/" });
  res.send("Cookie 已删除");
});
```

### 会话管理示例

```javascript
// 登录
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // 验证用户 (这里简化处理)
  if (username && password) {
    res.cookie("session", `user_${username}`, {
      maxAge: 30 * 60 * 1000, // 30分钟
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    });

    res.json({ success: true, message: "登录成功" });
  } else {
    res.status(401).json({ success: false, message: "登录失败" });
  }
});

// 检查登录状态
app.get("/profile", (req, res) => {
  const session = req.cookies.session;

  if (session) {
    res.json({
      authenticated: true,
      user: session.replace("user_", ""),
    });
  } else {
    res.status(401).json({
      authenticated: false,
      message: "请先登录",
    });
  }
});

// 登出
app.post("/logout", (req, res) => {
  res.clearCookie("session");
  res.json({ success: true, message: "已登出" });
});
```

---

## 客户端操作 (JavaScript)

### 设置 Cookie

```javascript
// 基本设置
document.cookie = "username=john";

// 完整设置
function setCookie(name, value, options = {}) {
  let cookieString = `${name}=${value}`;

  if (options.expires) {
    cookieString += `; expires=${options.expires.toUTCString()}`;
  }

  if (options.maxAge) {
    cookieString += `; max-age=${options.maxAge}`;
  }

  if (options.path) {
    cookieString += `; path=${options.path}`;
  }

  if (options.domain) {
    cookieString += `; domain=${options.domain}`;
  }

  if (options.secure) {
    cookieString += `; secure`;
  }

  if (options.sameSite) {
    cookieString += `; samesite=${options.sameSite}`;
  }

  document.cookie = cookieString;
}

// 使用示例
setCookie("preferences", "dark-theme", {
  maxAge: 7 * 24 * 60 * 60, // 7天
  path: "/",
  sameSite: "Lax",
});
```

### 读取 Cookie

```javascript
// 读取所有 Cookie
function getAllCookies() {
  const cookies = {};
  document.cookie.split(";").forEach((cookie) => {
    const [name, value] = cookie.trim().split("=");
    if (name) {
      cookies[name] = decodeURIComponent(value || "");
    }
  });
  return cookies;
}

// 读取特定 Cookie
function getCookie(name) {
  const cookies = getAllCookies();
  return cookies[name] || null;
}

// 使用示例
const username = getCookie("username");
console.log("当前用户:", username);
```

### 删除 Cookie

```javascript
function deleteCookie(name, path = "/") {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}`;
}

// 删除所有 Cookie
function deleteAllCookies() {
  const cookies = getAllCookies();
  Object.keys(cookies).forEach((name) => {
    deleteCookie(name);
  });
}
```

---

## iframe 环境下的 Cookie

### 同域 iframe

同域 iframe 可以自由访问父页面的 Cookie：

```javascript
// 在 iframe 中访问父页面 Cookie
try {
  const parentCookies = parent.document.cookie;
  console.log("父页面 Cookie:", parentCookies);
} catch (error) {
  console.error("无法访问父页面 Cookie:", error);
}

// 父页面访问 iframe Cookie
try {
  const iframeCookies =
    document.getElementById("myIframe").contentDocument.cookie;
  console.log("iframe Cookie:", iframeCookies);
} catch (error) {
  console.error("无法访问 iframe Cookie:", error);
}
```

### 跨域 iframe

跨域 iframe 受到严格限制，需要使用 postMessage 通信：

```javascript
// 父页面向 iframe 发送消息
const iframe = document.getElementById("crossOriginIframe");
iframe.contentWindow.postMessage(
  {
    type: "REQUEST_COOKIES",
    timestamp: Date.now(),
  },
  "*"
);

// iframe 响应消息
window.addEventListener("message", function (event) {
  if (event.data.type === "REQUEST_COOKIES") {
    // 发送 Cookie 信息给父页面
    event.source.postMessage(
      {
        type: "COOKIE_RESPONSE",
        cookies: document.cookie,
        timestamp: Date.now(),
      },
      event.origin
    );
  }
});
```

### SameSite 对 iframe 的影响

```javascript
// 不同 SameSite 值对 iframe 的影响

// SameSite=Strict: iframe 中的请求不会发送 Cookie
res.cookie("strict_cookie", "value", { sameSite: "Strict" });

// SameSite=Lax: 同域 iframe 可以，跨域 iframe 的 POST 请求不行
res.cookie("lax_cookie", "value", { sameSite: "Lax" });

// SameSite=None: 允许跨域 iframe，但需要 Secure
res.cookie("none_cookie", "value", {
  sameSite: "None",
  secure: true,
});
```

---

## 浏览器模式差异

### 正常模式 vs 隐身模式

```javascript
// 检测隐身模式的方法
function detectIncognitoMode() {
  return new Promise((resolve) => {
    // 方法1: 检查 localStorage
    try {
      localStorage.setItem("test", "test");
      localStorage.removeItem("test");

      // 方法2: 检查 indexedDB
      if ("indexedDB" in window) {
        const db = indexedDB.open("test", 1);
        db.onsuccess = () => resolve(false);
        db.onerror = () => resolve(true);
      } else {
        resolve(false);
      }
    } catch (e) {
      resolve(true);
    }
  });
}

// 使用示例
detectIncognitoMode().then((isIncognito) => {
  if (isIncognito) {
    console.log("当前处于隐身模式");
    // 隐身模式下的 Cookie 处理
    handleIncognitoMode();
  } else {
    console.log("当前处于正常模式");
    // 正常模式下的 Cookie 处理
    handleNormalMode();
  }
});
```

### 隐身模式下的 Cookie 特点

1. **生命周期**: 关闭隐身窗口后立即删除
2. **隔离性**: 与正常模式的 Cookie 完全隔离
3. **限制性**: 某些第三方 Cookie 可能被更严格地阻止

```javascript
function handleIncognitoMode() {
  // 隐身模式下的策略
  console.log("隐身模式策略:");
  console.log("- 使用 sessionStorage 替代持久化存储");
  console.log("- 减少 Cookie 依赖");
  console.log("- 提供临时会话功能");

  // 使用 sessionStorage 作为替代
  sessionStorage.setItem("temp_session", "temp_value");
}
```

### 不同浏览器的差异

```javascript
// 检测浏览器类型
function getBrowserInfo() {
  const userAgent = navigator.userAgent;

  if (userAgent.includes("Chrome")) {
    return {
      name: "Chrome",
      thirdPartyCookies: "Blocked by default (2024+)",
      sameSiteDefault: "Lax",
    };
  } else if (userAgent.includes("Firefox")) {
    return {
      name: "Firefox",
      thirdPartyCookies: "Enhanced Tracking Protection",
      sameSiteDefault: "Lax",
    };
  } else if (userAgent.includes("Safari")) {
    return {
      name: "Safari",
      thirdPartyCookies: "Intelligent Tracking Prevention",
      sameSiteDefault: "Lax",
    };
  }

  return { name: "Unknown" };
}
```

---

## 安全性考虑

### XSS 防护

```javascript
// 服务器端: 使用 HttpOnly
res.cookie("session", sessionId, {
  httpOnly: true, // 防止 JavaScript 访问
  secure: true, // 仅 HTTPS
  sameSite: "Lax", // CSRF 保护
});

// 客户端: 输入验证和转义
function sanitizeInput(input) {
  const div = document.createElement("div");
  div.textContent = input;
  return div.innerHTML;
}
```

### CSRF 防护

```javascript
// 使用 SameSite 属性
res.cookie("csrf_token", token, {
  sameSite: "Strict", // 严格模式
  secure: true,
  httpOnly: true,
});

// 双重提交 Cookie 模式
app.use((req, res, next) => {
  if (req.method === "POST") {
    const cookieToken = req.cookies.csrf_token;
    const headerToken = req.headers["x-csrf-token"];

    if (cookieToken !== headerToken) {
      return res.status(403).json({ error: "CSRF token mismatch" });
    }
  }
  next();
});
```

### 会话劫持防护

```javascript
// 会话固定攻击防护
app.post("/login", (req, res) => {
  // 登录成功后重新生成会话ID
  const newSessionId = generateSessionId();

  res.cookie("session", newSessionId, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    maxAge: 30 * 60 * 1000, // 30分钟
  });
});

// IP 地址验证
app.use((req, res, next) => {
  const session = req.cookies.session;
  if (session) {
    const sessionData = getSessionData(session);
    if (sessionData && sessionData.ip !== req.ip) {
      // IP 地址不匹配，可能是会话劫持
      res.clearCookie("session");
      return res.status(401).json({ error: "Session invalid" });
    }
  }
  next();
});
```

---

## 最佳实践

### 1. 安全配置

```javascript
// 生产环境推荐配置
const cookieConfig = {
  httpOnly: true, // 防止 XSS
  secure: true, // 仅 HTTPS
  sameSite: "Lax", // CSRF 保护
  maxAge: 30 * 60 * 1000, // 合理的过期时间
  path: "/", // 明确指定路径
};

res.cookie("session", sessionId, cookieConfig);
```

### 2. 数据最小化

```javascript
// ❌ 不好的做法
res.cookie('user_data', JSON.stringify({
  id: 123,
  email: 'user@example.com',
  password: 'hashed_password',  // 敏感信息
  preferences: {...}
}));

// ✅ 好的做法
res.cookie('session_id', sessionId, { httpOnly: true });
// 敏感数据存储在服务器端会话中
```

### 3. 过期时间管理

```javascript
// 不同类型 Cookie 的过期时间策略
const cookieTypes = {
  session: {
    maxAge: 30 * 60 * 1000, // 30分钟 - 会话Cookie
    httpOnly: true,
  },
  remember: {
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30天 - 记住登录
    httpOnly: true,
  },
  preferences: {
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1年 - 用户偏好
    httpOnly: false, // 客户端需要访问
  },
};
```

### 4. 错误处理

```javascript
// Cookie 操作的错误处理
function safeSetCookie(name, value, options) {
  try {
    document.cookie = `${name}=${value}; ${formatOptions(options)}`;
    return true;
  } catch (error) {
    console.error("设置 Cookie 失败:", error);
    // 降级处理
    sessionStorage.setItem(name, value);
    return false;
  }
}

function safeGetCookie(name) {
  try {
    return getCookie(name);
  } catch (error) {
    console.error("读取 Cookie 失败:", error);
    // 降级处理
    return sessionStorage.getItem(name);
  }
}
```

---

## 常见问题解决

### 1. Cookie 设置失败

**问题**: Cookie 设置后无法读取

**可能原因**:

- SameSite=None 但未设置 Secure
- 在 HTTP 环境下设置 Secure Cookie
- 路径或域名配置错误

**解决方案**:

```javascript
// 检查环境并适配
const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";

res.cookie("test", "value", {
  secure: isHttps, // 根据环境动态设置
  sameSite: isHttps ? "None" : "Lax",
});
```

### 2. 跨域 Cookie 问题

**问题**: 跨域请求不携带 Cookie

**解决方案**:

```javascript
// 前端配置
fetch("/api/data", {
  credentials: "include", // 重要：包含 Cookie
  headers: {
    "Content-Type": "application/json",
  },
});

// 后端 CORS 配置
app.use(
  cors({
    origin: "https://example.com",
    credentials: true, // 允许发送 Cookie
  })
);
```

### 3. iframe Cookie 访问问题

**问题**: iframe 中无法访问 Cookie

**解决方案**:

```javascript
// 检查是否为跨域
if (window.parent !== window) {
  try {
    // 尝试访问父页面
    const parentCookies = parent.document.cookie;
    console.log("同域 iframe");
  } catch (error) {
    console.log("跨域 iframe，使用 postMessage");
    // 使用 postMessage 通信
    parent.postMessage({ type: "REQUEST_COOKIES" }, "*");
  }
}
```

### 4. 第三方 Cookie 被阻止

**问题**: 现代浏览器阻止第三方 Cookie

**解决方案**:

```javascript
// 1. 使用第一方 Cookie
// 2. 实现服务端会话管理
// 3. 使用 localStorage + API 认证

// 检测第三方 Cookie 支持
function checkThirdPartyCookieSupport() {
  return new Promise((resolve) => {
    // 创建隐藏的跨域 iframe 测试
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = "https://test-domain.com/cookie-test";

    iframe.onload = () => {
      // 检测逻辑
      setTimeout(() => {
        resolve(false); // 假设被阻止
      }, 1000);
    };

    document.body.appendChild(iframe);
  });
}
```

### 5. Cookie 大小限制

**问题**: Cookie 过大导致请求失败

**解决方案**:

```javascript
// Cookie 大小检查
function checkCookieSize(name, value) {
  const cookieString = `${name}=${value}`;
  const sizeInBytes = new Blob([cookieString]).size;

  if (sizeInBytes > 4096) {
    // 4KB 限制
    console.warn("Cookie 过大，考虑使用服务端存储");
    return false;
  }

  return true;
}

// 数据压缩
function compressCookieData(data) {
  // 简单的数据压缩示例
  return btoa(JSON.stringify(data));
}
```

---

## 演示系统使用说明

### 启动项目

```bash
# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式 (自动重启)
npm run dev
```

### 访问演示

1. **主页**: `http://localhost:3000` - 基础 Cookie 操作
2. **iframe 演示**: `http://localhost:3000/iframe-parent.html` - iframe 环境测试
3. **浏览器模式**: `http://localhost:3000/browser-modes.html` - 不同模式对比

### API 端点

- `POST /api/cookies/set` - 设置 Cookie
- `GET /api/cookies` - 读取 Cookies
- `DELETE /api/cookies/:name` - 删除 Cookie
- `POST /api/login` - 登录演示
- `GET /api/session` - 检查会话
- `POST /api/logout` - 登出

### 测试建议

1. **正常模式测试**: 在普通浏览器窗口中测试基本功能
2. **隐身模式测试**: 在隐身窗口中测试 Cookie 行为差异
3. **跨域测试**: 使用不同端口或域名测试跨域限制
4. **移动端测试**: 在移动设备上测试 Cookie 行为
5. **网络环境测试**: 在 HTTP 和 HTTPS 环境下对比测试

---

## 总结

Cookie 是 Web 开发中重要的状态管理机制，但随着现代浏览器安全策略的加强，开发者需要：

1. **理解安全属性**: 正确使用 HttpOnly、Secure、SameSite
2. **适配浏览器差异**: 了解不同浏览器的 Cookie 策略
3. **处理跨域场景**: 掌握 iframe 和跨域 Cookie 的限制
4. **实施安全措施**: 防范 XSS、CSRF 等安全威胁
5. **考虑替代方案**: 在 Cookie 受限时使用其他存储方式

通过本演示系统，你可以直观地理解 Cookie 的各种行为和限制，为实际项目开发提供参考。
