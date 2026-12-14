# 🎙️ VoiceCraft - AI 语音工作台

免费在线配音工具：基于 **Microsoft Edge TTS** 的文字转语音（TTS）与 **硅基流动 SenseVoice** 的语音转文字（STT），支持 **21 种中文音色**、语速/音调/音量/风格调节、真实音频试听与 **MP3 下载**。

> 本仓库为独立维护版本，基于 [wangwangit/tts](https://github.com/wangwangit/tts)（MIT License）二次开发，全新 UI 并接通真实合成/下载链路。感谢原作者「一只会飞的旺旺」。
>
> 仓库地址：<https://github.com/wanai2024/tts>

## ✨ 功能特性

### 文字转语音（TTS）
- 🗣️ 21 种中文音色（13 女声 + 8 男声），支持搜索与性别筛选
- 🎛️ 语速 0.5–2.0×、音调 ±50Hz、音量 0–200%、11 种语音风格
- 📝 手动输入 / 上传 TXT（≤500KB、≤10000 字），长文本自动分段合成（≤40 段）
- 🔊 真实音频播放：波形进度、暂停、±5 秒、拖拽/键盘 seek
- 📥 一键下载 MP3（文件名含音色与时间戳）
- 🕘 生成历史（当前会话内），可回放/删除/清空

### 语音转文字（STT）
- 🎧 支持 mp3 / wav / m4a / flac / aac / ogg / webm / amr / 3gp（≤10MB）
- 🔐 默认 Token 开箱即用，或自定义硅基流动 Token
- ✏️ 转录结果可编辑、复制、导出 TXT（带 BOM）、一键「转为语音」

### 界面
- 🌗 深色/浅色主题切换，偏好本地记忆
- 📱 响应式布局，桌面双栏 / 移动单栏
- ⚡ 纯原生 HTML/CSS/JS，无框架依赖
- 🧭 全站页脚导航 + 版权信息 + 返回顶部按钮（所有页面一致）

### 站点内容页
- 📄 `/terms` 用户协议 · `/privacy` 隐私协议 · `/disclaimer` 免责声明
- ℹ️ `/about` 关于我们 · `/help` 帮助中心（使用指南 / 规格限制 / API 文档 / FAQ）
- 🚫 品牌化 404 页面（noindex）

### SEO
- 🔍 全站独立 title / description / keywords / canonical / Open Graph / Twitter Card
- 🧩 JSON-LD 结构化数据：WebSite + WebApplication + FAQPage（首页）、FAQPage（帮助）、BreadcrumbList（内容页）
- 🗺️ `/robots.txt`、`/sitemap.xml`（按部署域名自动生成绝对地址）、`/favicon.svg`
- 🏷️ 语义化标签（main / nav / h1-h3）、跳转主内容链接、深浅色 theme-color
- 🔒 安全响应头：nosniff / Referrer-Policy / X-Frame-Options / Permissions-Policy

## 🚀 部署到 Cloudflare Workers

```bash
# 安装 wrangler（如未安装）
npm install -g wrangler

# 本地预览
wrangler dev

# 部署到你的 Cloudflare 账号
wrangler deploy
```

部署后访问你的 Worker 域名即可使用。也可在 Cloudflare Workers 后台绑定本仓库，实现推送自动部署。

> 内容页（用户协议、隐私协议、帮助中心等）、robots.txt、sitemap.xml 全部由 `index.js` 内的 Worker 路由提供，**只需部署 `index.js` 即可**，无需额外静态文件。canonical / sitemap 地址会按实际访问域名自动补全，绑定自定义域名后无需改代码。

## 🔌 API（兼容 OpenAI 格式）

### 文字转语音
```bash
curl -X POST "https://<your-worker>/v1/audio/speech" \
  -H "Content-Type: application/json" \
  -d '{"input":"你好，世界","voice":"zh-CN-XiaoxiaoNeural","speed":1.0,"pitch":"0","volume":"0","style":"general"}' \
  --output speech.mp3
```
> `volume` 为偏移倍数：`0`=标准音量，`0.5`=+50%，`-0.5`=-50%。

### 语音转文字
```bash
curl -X POST "https://<your-worker>/v1/audio/transcriptions" \
  -F "file=@audio.mp3" \
  -F "token=<可选：你的硅基流动Token>"
```

## ⚙️ 参数说明

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `input` | string | 必填 | 待转换文本 |
| `voice` | string | `zh-CN-XiaoxiaoNeural` | 音色 ID |
| `speed` | number | `1.0` | 语速 0.5–2.0 |
| `pitch` | string | `"0"` | 音调 -50–50（Hz） |
| `volume` | string | `"0"` | 音量偏移倍数（×100 为百分比） |
| `style` | string | `"general"` | 语音风格 |

## 📁 项目结构

```
├── index.js          # Worker 主代码（内嵌前端页面 + 内容页路由 + SEO 基础设施 + TTS/STT 后端）
├── frontend.html     # 前端独立源文件（与 index.js 内嵌模板一致，便于维护）
├── wrangler.toml     # Cloudflare Workers 配置
├── README.md
└── LICENSE           # MIT
```

### 站点路由一览

| 路径 | 内容 |
|------|------|
| `/` | 语音工作台（TTS + STT） |
| `/help` | 帮助中心：指南 / 规格 / API 文档 / FAQ |
| `/about` | 关于我们 |
| `/terms` | 用户协议 |
| `/privacy` | 隐私协议 |
| `/disclaimer` | 免责声明 |
| `/robots.txt` `/sitemap.xml` `/favicon.svg` | SEO 与站点资源 |
| `/v1/audio/speech` `/v1/audio/transcriptions` | OpenAI 兼容 API |

## 🙏 致谢

- 原项目 [wangwangit/tts](https://github.com/wangwangit/tts)（MIT License，作者：一只会飞的旺旺）
- Microsoft Edge TTS · 硅基流动 SenseVoice · Cloudflare Workers

## 📄 许可证

MIT License（保留原作者版权声明）