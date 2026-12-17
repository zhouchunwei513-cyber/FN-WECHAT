# 微信助手（独立版 wxassist）

不依赖 FNOS 客户端、不依赖 Electron 的 Windows 桌面小程序：本机与飞牛版微信容器之间做**双向剪贴板**和**文件中转**。

## 产物

| 项 | 值 |
|---|---|
| 源码 | `wxassist/src/WxAssist.cs`（本仓库）（单文件，C# 4 / .NET Framework 4.0 WinForms） |
| 编译 | 单位机 `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /target:winexe /codepage:65001 /out:WxAssist.exe WxAssist.cs` |
| 安装位置 | 任意目录运行 `WxAssist.exe`（成品见 `release/WxAssist.exe`） |
| 配置 | `%APPDATA%\WxAssist\config.json` |
| 日志 | `%APPDATA%\WxAssist\wxassist.log` |
| 默认中转目录 | `%USERPROFILE%\Downloads\微信助手` |

> 为什么用 C# 现编：单文件 exe 只有约 50KB，绿色免安装；不依赖 Electron 与飞牛客户端。

## 功能

1. **本机 → 微信**
   - 本机 Ctrl+C 复制**文字** → 程序识别 → 点「发送文字到微信输入框」→ 文字出现在微信输入框（按回车才发，程序不代发）
   - 本机 Ctrl+C 复制**图片**（QQ 截图等）→ 自动转 PNG → 粘进微信输入框
   - 本机 Ctrl+C 复制**文件** → 「作为文件发送」→ 先上传到 NAS 中转，再发进当前聊天（带进度条）
2. **微信 → 本机**
   - 微信里复制**文字** → 2 秒内自动写入本机剪贴板（任意软件 Ctrl+V）
   - 微信里复制/截图**图片** → 自动写剪贴板 + 存到本地中转目录
   - 微信里复制**文件** → 自动下载到本地中转目录 + 放进剪贴板（资源管理器 Ctrl+V 即可）
3. **传输记录**：右侧列表，支持 双击打开 / 另存为 / 在文件夹中显示 / **直接拖到桌面或资源管理器（Windows 标准拖拽复制）**
4. **托盘常驻**、关闭窗口最小化到托盘、可设开机自启
5. **命令行模式**（可脚本化）：
   ```
   WxAssist.exe --state                      # 打印侧车剪贴板状态
   WxAssist.exe --push-text "hello"          # 直接把文字粘进微信输入框
   WxAssist.exe --push-file D:\a\b.pdf      # 上传并发送文件（多个用 ; 分隔）
   WxAssist.exe --selftest text|file ...     # 自测（会先污染本机剪贴板再走真实上行）
   ```

## 与 NAS 侧的接口（wxsidecar.py :6082）

| 用途 | 接口 |
|---|---|
| 轮询微信侧剪贴板 | `GET /api/clip/state` → `{ok,seq,kind,name,size}` |
| 取内容 | `GET /api/clip/pull?seq=N` → `{ok,seq,kind,name,text?,data?(base64),paths?}` |
| 文字进输入框 | `POST /api/clip/text`（JSON `{text}`） |
| 图片进输入框 | `POST /api/clip/image?name=x.png`（必须 raw PNG） |
| 上传文件 | `POST /api/upload?name=...`（原始 body） |
| 发送文件 | `POST /api/send?name=...` |
| 取文件 | `GET /api/clip/file?i=N` 或 `?path=宿主路径` |

鉴权：若侧车侧设了 `WX_SIDECAR_TOKEN`（或存在 `clipshare/token`），客户端要在配置里填同样的 token，走 `X-Token` 头。

## 已验证（单位机实测 2026-12-07）

- 下行图片：微信侧剪贴板 298,160B PNG → 15 秒内落地 `Downloads\微信助手\clipboard.png` 并写入 Windows 剪贴板 ✅
- 上行文字：本机剪贴板 24 字 → `POST /api/clip/text` 返回 `ok:true`，文字进入微信输入框 ✅
- 上行文件：本机剪贴板 37B 文件 → `POST /api/upload` 返回 `ok:true`（relay=/config/relay）✅（send 未跑，避免误发到当前聊天）
- 重启不重复注入旧剪贴板（`lastSeq` 已持久化到 config.json）✅

## 注意

- 程序必须跑在**用户交互会话**里才有剪贴板访问权限（ssh 会话里起的是 session 0，剪贴板不通）。这里用「计划任务 + 只使用交互方式」拉起。
- 微信侧剪贴板由容器内 `clipwatch.sh` 采样写入 `/config/clipshare/`，seq 变化才会触发下行。

## 实测补测（2026-12-07 16:16–16:20，单位机真机）

| 方向 | 类型 | 结果 | 证据 |
|---|---|---|---|
| 微信→本机 | 文字 | ✅ | 容器 xclip 中文 27B → seq=4 → 16:16:18 日志「下行文字 15 字 → 本机剪贴板」 |
| 微信→本机 | 文件 | ✅ | text/uri-list 28B → seq=5 → 16:16:51 下载到中转目录并写入剪贴板 |
| 本机→微信 | 图片 | ✅ | 10x10 PNG → 16:19:43 「上行图片 133B ok=True」name=clip-20261207-161937.png |
| 本机→微信 | 文字 | ✅ | POST /api/clip/text ok:true，进微信输入框 |
| 本机→微信 | 文件 | ✅（仅上传） | /api/upload ok，未调 /api/send |

未验证：GUI 按钮/拖拽/右键/托盘视觉、文件真发送到聊天、开机自启注册表、多文件与大文件、真实微信 UI 里 Ctrl+C。
