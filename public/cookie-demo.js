// Cookie 演示 JavaScript 功能

// 工具函数：显示结果
function displayResult(elementId, data, isError = false) {
  const element = document.getElementById(elementId);
  element.style.color = isError ? "#e53e3e" : "#2d3748";
  element.textContent =
    typeof data === "object" ? JSON.stringify(data, null, 2) : data;
}

// 工具函数：API 请求
async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      credentials: "include", // 重要：包含 cookies
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API 请求失败:", error);
    throw error;
  }
}

// 1. 设置 Cookie (通过服务器)
async function setCookie() {
  const name = document.getElementById("cookieName").value;
  const value = document.getElementById("cookieValue").value;
  const expiry = parseInt(document.getElementById("cookieExpiry").value) || 60;
  const path = document.getElementById("cookiePath").value || "/";
  const httpOnly = document.getElementById("httpOnly").checked;
  const secure = document.getElementById("secure").checked;
  const sameSite = document.getElementById("sameSite").value;

  if (!name || !value) {
    displayResult("cookieResult", "请输入 Cookie 名称和值", true);
    return;
  }

  try {
    const result = await apiRequest("/api/cookies/set", {
      method: "POST",
      body: JSON.stringify({
        name,
        value,
        options: {
          maxAge: expiry * 60 * 1000, // 转换为毫秒
          path,
          httpOnly,
          secure,
          sameSite,
        },
      }),
    });

    displayResult(
      "cookieResult",
      `✅ ${result.message}\n\n详细信息:\n${JSON.stringify(
        result.cookie,
        null,
        2
      )}`
    );

    // 如果不是 HttpOnly，也在客户端设置一份用于演示
    if (!httpOnly) {
      setClientCookie(name, value, expiry, path, secure, sameSite);
    }
  } catch (error) {
    displayResult("cookieResult", `❌ 设置失败: ${error.message}`, true);
  }
}

// 客户端设置 Cookie
function setClientCookie(
  name,
  value,
  minutes,
  path = "/",
  secure = false,
  sameSite = "Lax"
) {
  const date = new Date();
  date.setTime(date.getTime() + minutes * 60 * 1000);

  let cookieString = `${name}=${value}; expires=${date.toUTCString()}; path=${path}; SameSite=${sameSite}`;

  if (secure) {
    cookieString += "; Secure";
  }

  document.cookie = cookieString;
}

// 2. 读取所有 Cookies (服务器端)
async function getCookies() {
  try {
    const result = await apiRequest("/api/cookies");

    let output = "🔍 服务器端接收到的 Cookies:\n";
    output += JSON.stringify(result, null, 2);

    displayResult("cookieResult", output);
  } catch (error) {
    displayResult("cookieResult", `❌ 读取失败: ${error.message}`, true);
  }
}

// 3. 删除指定 Cookie
async function deleteCookie() {
  const name = document.getElementById("cookieName").value;

  if (!name) {
    displayResult("cookieResult", "请输入要删除的 Cookie 名称", true);
    return;
  }

  try {
    const result = await apiRequest(`/api/cookies/${name}`, {
      method: "DELETE",
    });

    // 同时删除客户端 Cookie
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;

    displayResult("cookieResult", `✅ ${result.message}`);
  } catch (error) {
    displayResult("cookieResult", `❌ 删除失败: ${error.message}`, true);
  }
}

// 4. 清除所有客户端 Cookies
function clearAllCookies() {
  const cookies = document.cookie.split(";");

  cookies.forEach((cookie) => {
    const eqPos = cookie.indexOf("=");
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
    if (name) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    }
  });

  displayResult(
    "cookieResult",
    "✅ 所有客户端 Cookies 已清除\n注意：HttpOnly cookies 需要通过服务器删除"
  );
}

// 5. 登录演示
async function login() {
  const username = document.getElementById("username").value;

  if (!username) {
    displayResult("sessionResult", "请输入用户名", true);
    return;
  }

  try {
    const result = await apiRequest("/api/login", {
      method: "POST",
      body: JSON.stringify({ username }),
    });

    displayResult(
      "sessionResult",
      `✅ ${result.message}\n会话ID: ${result.session}`
    );
  } catch (error) {
    displayResult("sessionResult", `❌ 登录失败: ${error.message}`, true);
  }
}

// 6. 检查会话状态
async function checkSession() {
  try {
    const result = await apiRequest("/api/session");

    let output = result.authenticated
      ? `✅ ${result.message}\n会话信息: ${result.session}`
      : `❌ ${result.message}`;

    displayResult("sessionResult", output);
  } catch (error) {
    displayResult("sessionResult", `❌ 检查失败: ${error.message}`, true);
  }
}

// 7. 登出
async function logout() {
  try {
    const result = await apiRequest("/api/logout", {
      method: "POST",
    });

    displayResult("sessionResult", `✅ ${result.message}`);
  } catch (error) {
    displayResult("sessionResult", `❌ 登出失败: ${error.message}`, true);
  }
}

// 8. SameSite 属性演示
async function demonstrateSameSite(mode) {
  try {
    const result = await apiRequest("/api/cookies/samesite-demo", {
      method: "POST",
      body: JSON.stringify({ mode }),
    });

    let output = `✅ ${result.message}`;
    if (result.note) {
      output += `\n\n⚠️  注意: ${result.note}`;
    }

    output += `\n\n📝 SameSite=${mode} 说明:`;

    switch (mode) {
      case "Strict":
        output += "\n- 最严格模式，完全禁止跨站请求发送 Cookie";
        output += "\n- 即使用户点击链接跳转也不会发送";
        output += "\n- 适用于高安全性要求的场景";
        break;
      case "Lax":
        output += "\n- 默认模式，允许部分跨站请求发送 Cookie";
        output += "\n- GET 请求的顶级导航会发送 Cookie";
        output += "\n- POST 请求和 iframe 不会发送";
        break;
      case "None":
        output += "\n- 允许所有跨站请求发送 Cookie";
        output += "\n- 必须配合 Secure 属性使用";
        output += "\n- 需要 HTTPS 环境";
        break;
    }

    displayResult("securityResult", output);
  } catch (error) {
    displayResult("securityResult", `❌ 演示失败: ${error.message}`, true);
  }
}

// 9. HttpOnly 演示
function demonstrateHttpOnly() {
  let output = "🔒 HttpOnly 属性演示:\n\n";

  // 设置一个普通 Cookie
  document.cookie = "normal_cookie=accessible_by_js; path=/";

  output += "1. 普通 Cookie (可被 JavaScript 访问):\n";
  output += `   document.cookie = 'normal_cookie=accessible_by_js'\n`;
  output += `   读取结果: ${
    document.cookie.includes("normal_cookie") ? "✅ 可以读取" : "❌ 无法读取"
  }\n\n`;

  output += "2. HttpOnly Cookie (仅服务器可访问):\n";
  output +=
    '   通过服务器设置: res.cookie("secure_cookie", "value", { httpOnly: true })\n';
  output += "   JavaScript 尝试读取: ❌ 无法读取 (这是安全特性)\n\n";

  output += "💡 安全意义:\n";
  output += "- HttpOnly 防止 XSS 攻击窃取 Cookie\n";
  output += "- 敏感信息（如会话ID）应该设置 HttpOnly\n";
  output += "- 客户端脚本无法访问，提高安全性";

  displayResult("securityResult", output);
}

// 10. Secure 演示
function demonstrateSecure() {
  const isHttps = location.protocol === "https:";

  let output = "🔐 Secure 属性演示:\n\n";
  output += `当前协议: ${location.protocol}\n`;
  output += `HTTPS 状态: ${isHttps ? "✅ 安全连接" : "❌ 非安全连接"}\n\n`;

  if (isHttps) {
    output += "✅ 在 HTTPS 环境下:\n";
    output += "- Secure Cookie 可以正常设置和发送\n";
    output += "- 推荐所有敏感 Cookie 都设置 Secure 属性\n";
  } else {
    output += "⚠️  在 HTTP 环境下:\n";
    output += "- Secure Cookie 无法设置或发送\n";
    output += "- 浏览器会忽略 Secure 属性的 Cookie\n";
    output += "- 生产环境必须使用 HTTPS\n";
  }

  output += "\n💡 安全建议:\n";
  output += "- 生产环境始终使用 HTTPS\n";
  output += "- 所有认证相关 Cookie 设置 Secure\n";
  output += "- 配合 HttpOnly 和 SameSite 使用";

  displayResult("securityResult", output);
}

// 11. 显示浏览器当前 Cookies
function displayBrowserCookies() {
  const cookies = document.cookie;

  let output = "🍪 当前浏览器 Cookies (仅显示非 HttpOnly):\n\n";

  if (!cookies) {
    output += "❌ 没有找到可访问的 Cookies";
  } else {
    const cookieArray = cookies.split(";");
    cookieArray.forEach((cookie, index) => {
      const [name, value] = cookie.trim().split("=");
      output += `${index + 1}. ${name} = ${value}\n`;
    });

    output += "\n📝 注意:\n";
    output += "- 只显示非 HttpOnly 的 Cookies\n";
    output += "- HttpOnly Cookies 只能通过服务器访问\n";
    output += "- 实际应用中建议敏感数据使用 HttpOnly";
  }

  displayResult("browserCookies", output);
}

// 页面加载时自动显示当前 Cookies
document.addEventListener("DOMContentLoaded", function () {
  displayBrowserCookies();

  // 添加一些演示说明
  const welcomeMessage = `
🎯 Cookie 演示系统使用说明:

1. 基础操作: 设置、读取、删除 Cookie
2. 会话管理: 模拟用户登录状态
3. 安全属性: HttpOnly、Secure、SameSite 演示
4. 跨域测试: 访问 iframe 演示页面
5. 浏览器模式: 测试隐身模式等不同环境

💡 提示: 打开浏览器开发者工具查看网络请求和 Cookie 变化
    `;

  console.log(welcomeMessage);
});
