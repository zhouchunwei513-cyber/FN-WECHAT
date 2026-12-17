# 5.4 容器剪贴板探测记录（clip_probe.md）

> 归属：小美（侧车 + 容器剪贴板采集）。对应实现：`app/vm/clipwatch.sh`、`app/sidecar/wxsidecar.py`。

## 1. 怎么探测（在 NAS 上执行）

```bash
C=wechat-lx
D="docker exec -i $C bash -lc"

# 剪贴板里有哪些 target
$D 'export DISPLAY=:20; xclip -selection clipboard -t TARGETS -o'

# 手动放文字
$D 'export DISPLAY=:20; printf "hi" | xclip -selection clipboard -t UTF8_STRING -i'

# 手动放图片（PNG）
docker cp /tmp/x.png $C:/tmp/x.png
$D 'export DISPLAY=:20; xclip -selection clipboard -t image/png -i < /tmp/x.png'
$D 'export DISPLAY=:20; xclip -selection clipboard -t TARGETS -o'

# 手动放文件（模拟文件管理器/微信复制文件）
$D 'export DISPLAY=:20; printf "file:///config/Desktop/a.txt\n" | xclip -selection clipboard -t text/uri-list -i'
$D 'export DISPLAY=:20; xclip -selection clipboard -t TARGETS -o'
$D 'export DISPLAY=:20; xclip -selection clipboard -t text/uri-list -o'
```

微信侧：在聊天里分别「右键 → 复制」一段文字 / 一张图片 / 一条文件消息，立刻执行
`xclip -selection clipboard -t TARGETS -o`，把输出记到下表。

## 2. target → kind 映射（clipwatch.sh 实际实现）

| 剪贴板 target | kind | 读取方式 | 备注 |
|---|---|---|---|
| `text/uri-list` | file | `xclip -t text/uri-list -o` | 每行 `file:///config/...`，`%XX` 已解码；`#` 注释行跳过 |
| `x-special/gnome-copied-files` | file | 同上 | GNOME/Nautilus/KDE 风格，首行 `copy`/`cut` 跳过 |
| `application/x-kde4-urilist` | file | 同上 | KDE 兼容兜底 |
| `image/png` | image | 原样落 `data.png` | 首选；微信 Qt 复制图片通常是这个 |
| `image/bmp` / `image/x-bmp` / `image/jpeg` / `image/jpg` / `image/tiff` | image | 先存原始字节，再 `convert`（ImageMagick）或 `ffmpeg` 转 PNG | 转了仍是 PNG；两者都没有时原样落盘并在 `state.mime` 标真实 MIME |
| `UTF8_STRING` | text | `xclip -t UTF8_STRING -o` | 首选文字 target，精确字节 |
| `text/plain;charset=utf-8` / `text/plain` / `TEXT` / `STRING` | text | 依次兜底 | |
| `text/plain` 但内容全是 `/config/...` 绝对路径 | file | 按行当文件路径 | 兜底：个别微信/文件管理器版本只给纯文本路径 |
| 其它（`TARGETS`/`TIMESTAMP`/`SAVE_TARGETS`/`MULTIPLE`/`text/html`） | — | 忽略 | |

优先级：**file > image > text**（文件消息同时带 uri-list 和 text/plain 时按文件处理）。

## 3. 落盘与回声抑制约定

`/config/clipshare/`（宿主 `/vol3/@appdata/wechat/data/clipshare/`）：

| 文件 | 内容 |
|---|---|
| `state.json` | `{seq,kind,name,size,ts,mime,hash}`；`seq` 单调递增，客户端据此判断是否新事件 |
| `data.txt` | kind=text 的原文（UTF-8 精确字节） |
| `data.png` | kind=image 的 PNG 字节 |
| `files.txt` | kind=file 的容器内绝对路径，每行一个 |
| `echo.json` | 侧车 `POST /api/clip/text|image` 写剪贴板后落 `{hash,ts}`；clipwatch 3 秒内见到同 hash 直接跳过 |
| `.seq` / `.last_hash` | 重启后继续用的序号/上次 hash（幂等） |
| `transfers.jsonl` | 双向文件流转历史（append-only，接口取最近 200 条） |
| `relay.json` | 中转目录配置，默认 `{"dir":"/config/relay"}` |

回声时序修正：侧车**先写 echo.json 再写 xclip**。否则 1 秒采样窗口可能刚好落在两次操作之间，
把「粘贴进微信」的内容当成用户新复制，回传到本机。实测发生过一次，已按此顺序修复。

## 4. 本次探测环境说明（重要）

当前开发沙箱对 Docker socket 的连接被拒绝（`operation not permitted`，提权审批也不可用），
因此 **无法在本会话内对运行中的 `wechat-lx` 容器做真实 xclip 探测**。上表是按 Linux 微信
（Qt 4.1.x）与 freedesktop 剪贴板惯例 + 现有 `setup.py`/`cmd/main` 容器事实整理的预期映射，
并用 stub（假 docker + 假 xclip）覆盖了每一条分支的自动化测试。

真机复核命令（部署后一条命令出结论）：

```bash
docker exec -i wechat-lx bash -lc 'export DISPLAY=:20; printf "probe-5.4" | xclip -selection clipboard -t UTF8_STRING -i'
sleep 1.5
curl -s http://127.0.0.1:6082/api/clip/state
# 期望：{"ok":true,"seq":N,"kind":"text","name":"","size":9,...}
```

## 5. 额外提供的排查/取文件接口（契约之外的兼容项）

| 接口 | 用途 |
|---|---|
| `GET /api/clip/meta` | 旧接口兼容，返回 `{ok,state,watch}` |
| `GET /api/clip/image` | kind=image 时直接返回 PNG 字节（预览/旧前端兼容） |
| `GET /api/clip/file?i=N` 或 `?path=` | 取剪贴板文件字节（接受容器 `/config/...` 或宿主路径），供客户端下载 |
| `GET /api/relay/file?name=` 或 `?path=` | 从中转目录取文件字节（限制在中转目录内） |
| `GET /api/clip/state` 里的 `watch` | clipwatch 守护是否启动成功（true/false/null） |
