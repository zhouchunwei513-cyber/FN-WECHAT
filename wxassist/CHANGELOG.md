# wxassist 变更记录

## v1.0（2026-12-07）

首个可用版本，单位机 `.NET Framework 4.0` 现场编译，单文件 47KB exe。

- 双向剪贴板：本机 → 微信（文字/图片/文件）、微信 → 本机（文字/图片/文件）
- 传输记录列表：打开 / 另存为 / 在文件夹中显示 / Windows 原生拖拽复制
- 进度条 + 状态栏 + 文件日志（`%APPDATA%\WxAssist\wxassist.log`）
- 托盘常驻、最小化到托盘、可选开机自启
- 命令行：`--state` / `--push-text` / `--push-file` / `--selftest`
- 修：HttpWebRequest 默认每主机 2 连接导致轮询互相饿死（DefaultConnectionLimit=16 + 拉取重入保护）
- 修：重启后重复注入旧剪贴板（lastSeq 持久化）
