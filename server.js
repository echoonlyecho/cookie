const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// 中间件配置
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS 配置 - 支持跨域 iframe 演示
app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000", "null"], // null 用于本地文件访问
    credentials: true, // 允许发送 cookies
  })
);

// 静态文件服务
app.use(express.static("public"));

// Cookie 操作 API 路由

// 1. 设置 Cookie - 支持各种属性配置
app.post("/api/cookies/set", (req, res) => {
  const { name, value, options = {} } = req.body;

  // 默认选项
  const cookieOptions = {
    maxAge: options.maxAge || 24 * 60 * 60 * 1000, // 默认24小时
    httpOnly: options.httpOnly || false,
    secure: options.secure || false,
    sameSite: options.sameSite || "Lax",
    path: options.path || "/",
    domain: options.domain || undefined,
  };

  res.cookie(name, value, cookieOptions);

  res.json({
    success: true,
    message: `Cookie '${name}' 已设置`,
    cookie: { name, value, options: cookieOptions },
  });
});

// 2. 读取所有 Cookies
app.get("/api/cookies", (req, res) => {
  res.json({
    cookies: req.cookies,
    signedCookies: req.signedCookies,
    headers: req.headers.cookie || "No cookies found",
  });
});

// 3. 删除指定 Cookie
app.delete("/api/cookies/:name", (req, res) => {
  const { name } = req.params;

  // 清除 cookie 需要使用相同的 path 和 domain
  res.clearCookie(name, { path: "/" });

  res.json({
    success: true,
    message: `Cookie '${name}' 已删除`,
  });
});

// 4. 会话演示 - 简单的登录状态管理
app.post("/api/login", (req, res) => {
  const { username } = req.body;

  // 设置会话 cookie
  res.cookie("session", `user_${username}`, {
    maxAge: 30 * 60 * 1000, // 30分钟
    httpOnly: true, // 防止 XSS
    secure: false, // 在生产环境中应该设为 true
    sameSite: "Lax",
  });

  res.json({
    success: true,
    message: `用户 ${username} 登录成功`,
    session: `user_${username}`,
  });
});

// 5. 检查会话状态
app.get("/api/session", (req, res) => {
  const session = req.cookies.session;

  if (session) {
    res.json({
      authenticated: true,
      session: session,
      message: "用户已登录",
    });
  } else {
    res.json({
      authenticated: false,
      message: "用户未登录",
    });
  }
});

// 6. 登出
app.post("/api/logout", (req, res) => {
  res.clearCookie("session");
  res.json({
    success: true,
    message: "用户已登出",
  });
});

// 7. SameSite 属性演示
app.post("/api/cookies/samesite-demo", (req, res) => {
  const { mode } = req.body; // 'strict', 'lax', 'none'

  res.cookie(`samesite_${mode}`, `value_${mode}`, {
    sameSite: mode,
    secure: mode === "none", // SameSite=None 必须配合 Secure
    maxAge: 10 * 60 * 1000, // 10分钟
  });

  res.json({
    success: true,
    message: `SameSite=${mode} cookie 已设置`,
    note: mode === "none" ? "SameSite=None 需要 HTTPS 环境才能正常工作" : "",
  });
});

// iframe 演示路由
app.get("/iframe-parent", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "iframe-parent.html"));
});

app.get("/iframe-child", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "iframe-child.html"));
});

// 跨域 iframe 演示（模拟不同域）
app.get("/cross-origin-iframe", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "cross-origin-iframe.html"));
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🍪 Cookie 演示服务器运行在 http://localhost:${PORT}`);
  console.log(`📚 访问 http://localhost:${PORT} 查看演示页面`);
  console.log("🔧 API 端点:");
  console.log("  POST /api/cookies/set - 设置 Cookie");
  console.log("  GET  /api/cookies - 读取 Cookies");
  console.log("  DELETE /api/cookies/:name - 删除 Cookie");
  console.log("  POST /api/login - 登录演示");
  console.log("  GET  /api/session - 检查会话");
  console.log("  POST /api/logout - 登出");
});
