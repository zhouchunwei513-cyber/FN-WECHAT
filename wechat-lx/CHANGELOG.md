## v5.12.32（2026-12-31）

用户 09:28「微信文件点另存为会失败，再试一次后成功」。

- **日志**：09:19:48 第一次另存（对话框 id=29，a11y len=639，**文件列表还没有条目**）→ type 路径
  `/config/relay/outbox/wxdl-1798679988752.docx` → `commit try 1 -> Done.` → 但 09:20:13 `save: nothing landed in outbox`；
  事后发现文件被存到**默认目录的原名** `Desktop/16个直埋开口.docx`（09:19:51）。09:20:14 第二次（a11y len=835，有文件条目）同样流程成功。
- **根因**：另存为对话框刚打开、目录列表还没加载完时，type 进去的路径会被加载完成重置回默认文件名 →
  点保存就落到默认目录（/config/Desktop/原名），outbox 收不到 → 判失败。
- **修**：`save_handle()` 在 type 之后 `look()` 回读文件名框，确认里面还是目标路径；不是就重填（顺带刷新 btn ref）。
- manifest 5.12.31 → 5.12.32；wxsidecar.py md5 `485512628769924f1d818f6269629d5f` 已热部署（pid 1810423）。

## v5.12.31（2026-12-30）

用户 09:35「微信视频文件单击点开后，预览闪退；另外输入框发送表情，点不开」。

- **表情点不开（已修）**：`fitwin.sh` 每 2s 把标题匹配 `微信|WeChat|Wechat|wechat` 的窗口全 maximize ——
  **小写 `wechat` 是表情面板/提示弹框等 popup**：表情面板 466x466 弹出后 1 秒内被拉成 1202x692，随即被微信关掉
  （fitwin.log：`09:34:05 maximize 18874654 wechat` = 表情面板）。
  修：只认 `微信|WeChat|Wechat`（去掉小写 wechat）+ 宽 ≥600 才最大化。
  ⚠️ 容器把 `/opt/fitwin.sh` 以**单文件 bind-mount**（旧 inode），宿主 `cp` 覆盖换了 inode 容器看不到 → 已把修好的脚本
  `docker cp` 到容器 `/tmp/fitwin_fixed.sh` 并重启守护（pid 3495323）；宿主 `/vol3/@appcenter/wechat/vm/fitwin.sh` 已更新，
  下次容器重建自然用新版。验证：再点表情 → 面板保持 466x466 可滚动/可点，不再被最大化（fitwin.log 无新 maximize）。
- **视频预览**：那条 00:16 的视频消息微信自己显示「视频已过期或被清理」（a11y 09:33:29 起多次）—— 微信本地没有该视频文件
  （可能昨晚「导入聊天记录」只带了消息/缩略图，或微信已清理），所以点开只看到“已过期”，不是我们这边坏了。
- manifest 5.12.30 → 5.12.31。

## v5.12.30（2026-12-30）

用户 09:20「我未进行文件的操作，为什么一直提示收到文件」（微信助手传输历史里 09:18–09:19 一大堆「微信→本机 … 完成」）。

- **根因**：昨晚 22:09 起的「导入聊天记录」在把手机历史文件按**原月份目录**写回 `xwechat_files/…/msg/file/2024-04/`、`2022-06/` 等
  并刷新 mtime 成当前时间；`hoff_scan()` 只按「mtime 比侧车启动新」判新收到 → 把 2022~2024 的老文件全当成「新收到的微信文件」推送
  （12-29 22:23 起持续到 12-30 09:22，共 4988 条；`transfers.jsonl` 5250 行里占 4988 行）。
- **修**：`hoff_scan()` 增加月份目录闸门 —— `re.search(r'/msg/file/(\d{4})-(\d{2})/', fp)` 的月份 ≠ 当月 → 跳过
  （真·新收到的文件一定落在当月目录；导入的历史件落原月份目录）。
- 顺带清理：`transfers.jsonl` 里 4988 条旧月份误报已剔除（余 262 行；备份 `transfers.jsonl.bak-20261230-import97`）。传输历史不再刷屏。
- manifest 5.12.29 → 5.12.30；wxsidecar.py md5 `480248157cda66896d7ae5a6f58e56b8` 已热部署（pid 299666）。

## v5.12.29（2026-12-29）

用户 21:36「家里机微信通过快捷方式打不开」（家里机客户端日志：`appwin.load.fail ... ERR_CONNECTION_TIMED_OUT` on `https://192.168.31.101:6081/`）。

- **根因**：21:32:00 在微信助手面板点了「进入聊天记录同网模式」→ 容器挂上 macvlan `wx-lan`（192.168.31.250, eth1），
  容器内核自动多一条 `192.168.31.0/24 dev eth1` 直连路由 → 从 LAN 进来的连接（docker 发布的 6081/6083，
  客户端用 NAS 的 LAN IP 访问）**回包被 eth1 抢走**、以 eth1 的 192.168.31.x 源地址发出 → 对端收不到 → 超时。
  同网模式期间（busy=true 会一直续时、TTL 不会自己到期）LAN 客户端就再也打不开微信。
  只有走 tailscale IP（100.106.124.125）的机器不受影响。
- **修**（`app/sidecar/wxsidecar.py`）：
  - `lanmode_enter()`：macvlan 接好后，给容器加**策略路由** —— `ip rule add from <容器 eth0 IP> lookup 88 pref 100`
    + 表 88 `default via <docker 网关> dev eth0`。源地址是 docker 网桥地址的包（即 LAN 入站连接的回包）
    仍走 eth0；容器自己发起的 LAN 流量源地址是 eth1 的 LAN IP，不匹配这条规则，照旧走 eth1（同网模式不受影响）。
  - `lanmode_exit()`：先撤 rule + flush 表 88，再断 macvlan 网卡。
  - 新增 `_ctr_eth0_info()`（nsenter 读容器 eth0 网卡/IP/网关）。
- 现场处置：家里机 21:32 进过同网模式 → 已调 `/api/lanmode/exit` 退出并验证 6081 恢复；重开微信窗 824ms 加载成功。

## v5.12.28（2026-12-29）

用户 17:16「刚发了 3 个文件，又触发了画面马赛克（模糊）」。

- 日志：17:14:39Z→42Z（北京 17:14）`Congestion control[primary]: video bitrate 50000 -> 22806 kbps` → `26831 -> 2000 kbps`
  —— v5.12.27 的 2000 kbps 地板生效了（没再掉到 100），但画面还是马赛克。
- **根因**：客户端选的是 **240 fps**（`settings applied for 'primary': 992x692, h264enc 50000 kbps, 240 fps`）——
  2000 kbps ÷ 240 fps ≈ 8 kbps/帧，必然糊/马赛克；地板 2000 不够，帧率也没设上限。
- **修**：`cmd/main` 的 `docker run`：
  - `SELKIES_VIDEO_BITRATE="8000,4000-20000"`（地板 2000→4000；上限 50000→20000）
  - 新增 `SELKIES_FRAMERATE="60,8-60"`（帧率上限 60，客户端请求的 240 被 selkies sanitize 夹到 60）
  - 生效验证：`settings applied for 'primary': 992x692, h264enc 20000 kbps, 60 fps`、`Stream settings active -> FPS: 60.0 | CBR 20000`。
- **顺带修掉重启 selkies 的副作用**：重启前把当前 `DBUS_SESSION_BUS_ADDRESS` 写进 container-env，selkies-wm 会复用它
  （上游 session.rs：环境里有 bus 就不再 `dbus-daemon --session` 新起一条）→ 不再产生新 AT-SPI 总线，微信无障碍不受影响
  （重启后 `look` 2418 字、msgwatch 正常，微信不用再重启）。
- manifest 5.12.27 → 5.12.28。

## v5.12.27（2026-12-29）

用户 16:00「有时候画面会很糊，尤其是发送大的文件后」（附截图）。

- **根因（selkies 容器日志坐实）**：selkies 的视频「拥塞控制」在链路被占满时把码率一路压到**下限 100 kbps**
  且恢复很慢 —— `07:57:36Z`（北京 15:57，用户刚转发大文件）日志：
  `Congestion control[primary]: video bitrate 50000 -> 100 kbps (... 90 kbps delivered ...)`，
  随后 `390 -> 166`、`170 -> 100` 并伴 `frame … lost by a client / left out by a relay`。
  100 kbps 编 992x692 画面必然糊。
- **修**：`cmd/main` 的 `docker run` 增加 `-e SELKIES_VIDEO_BITRATE="8000,2000-50000"`
  （初始 8 Mbps，允许范围 2–50 Mbps）—— 拥塞控制最多把码率降到 **2000 kbps**（文字仍清晰），
  不再掉到 100 kbps。
- manifest 5.12.26 → 5.12.27。

## v5.12.26（2026-12-29）

用户 13:59 三条：① 操作速度 ② 点发送文件/复制发送文件触发 2 次以上发送 ③ 进度条长时间挂面板。
三处都从今天 13:55–13:56 的日志里坐实：

- **② 重复发送根因**：侧车 `/api/send` 是全局串行锁（SEND_LOCK），前一个任务还在排队时 `job.ts` 仍是旧值 →
  `fnos-drop.js` 的 `poll()` 判定「2.5 秒没进度」→ 走兜底 `doSelfUpload()` 自己再传一次 + 再调 `/api/send` →
  sidecar 日志里出现 2~3 个 `job upload 6% 已收到 index.lnk` + `send: queued index.lnk (waiting=1/2)`。
  修：`poll()` 的兜底自上传加 `!xferWired` 闸门（有客户端桥就不抢跑）；页面 `drop` 处理器在 `xferWired` 时
  直接不建 `drop` 卡、不轮询（进度全部交给客户端 `wechat:xfers` 的 `xf-up` 卡）→ 不再双卡。
- **③ 进度条久挂**：`watchSendJob()` 遇到 `stage=done/fail` 直接 `return`（不关卡）；卡片 ttl 过大
  （`xf-up` 135s、`paste` 默认 90s、`pick` 默认 90s、`ext` 无 ttl）。修：done → `sendDoneCard`（2.2s 收掉）、
  fail → `progFail`（8s）；ttl 全部收紧到 ≤12s/等状态刷新。
- **① 速度**：`_send_file` 全额等待减半（wmctrl 激活 0.6→0.3s、确认路径 3.0→1.5s、回车后 1.3→0.6s、
  重试间隔 0.6→0.3s、发送按钮就绪轮询 6×0.4→8×0.25s、`send_fill_ref` 2.0→1.2s / 1.2→0.5s、
  `fill_path` 粘贴/键入等待 0.8→0.4s 等）。
- manifest 5.12.25 → 5.12.26；PAGE_VERSION → 5.12.26；index `?v=5.5.23` → `5.5.24`。

## v5.12.25（2026-12-29）

- 恢复微信助手悬浮球（用户 13:48「微信助手去哪了」）：v5.12.18 按减法需求书 AC-D04 把悬浮球藏起来只留托盘菜单，用户找不到入口 → 重新显示 `wxh-fab`（托盘右键「打开微信助手面板」保留）。仅 webroot 热更新，FPK 未重打。

## v5.12.24（2026-12-29）

用户 10:10「微信卡死」/ 10:18「一点转发文件就卡死」——根因找到并修复

- **根因**：点「转发」后 WeChat 先弹「微信发送给」对话框（722x562），约 4 秒后又自己冒出一个空窗 `wechat`（972x540@0,30，WM_NAME 空、_NET_WM_NAME='wechat'）**抢走焦点** —— 之后所有点击/按键都打进这个空窗，看起来像微信卡死。实测 `wmctrl -i -a 微信发送给` 把焦点切回对话框后按 Esc 对话框正常关闭（进程没卡）。卡死期间线程 CPU 有起伏、非死循环。
- **修**：wxsidecar.py 新增 `ww_focus_guard()` —— winwatch 发现「微信发送给」打开后 40 秒内每秒查 `xdotool getwindowfocus`：焦点落在 `wechat` 空窗而对话框还在 → `wmctrl -i -a` 把焦点切回「微信发送给」，记 oplog「修复焦点」。
- manifest 5.12.21 → 5.12.24；PAGE_VERSION → 5.12.24；index `?v=5.5.22`。

## v5.12.23（2026-12-29）

卡死排查的日志增强

- 修「微信弹框」AT-SPI 读不到（rc=2）：`/tmp/wx_atspi_dlg.tmp` 属主是 fn-deepseek-harness，root 也覆盖不了（fs.protected_regular）→ 临时文件改用 `/tmp/wx_atspi_dlg.<pid>.tmp`，弹框文案/按钮可读了。
- 每个新窗自动记 xprop（WM_NAME / _NET_WM_NAME / WM_TRANSIENT_FOR / _NET_WM_WINDOW_TYPE / _NET_WM_STATE / WM_CLASS）→ sidecar.log `winopen.xprops: …`。
- 出现「微信发送给」/`wechat` 窗后 90 秒内每 3 秒采样（X 焦点窗口 + wechat 进程线程 top5 CPU）→ sidecar.log `hang[…]`。
- `msgwatch_loop` 增开关文件 `/vol3/@appdata/wechat/msgwatch.off`（存在即暂停 atspi 消息轮询，排查用；已确认卡死与 atspi 轮询无关）。

## v5.12.21（2026-12-28）

用户 14:49「进度提示条停留时间太长 … 1.跟操作同步 2.停留时间不能过长，操作已经完成了得等很长时间进度条才最终消失」——只改 webroot（fnos-drop.js + index.html），无 sidecar/客户端改动。

- 去掉 v5.10.2 的 `watchWxUpload`（挂进输入框后还显示「已放入输入框，按回车发送 ✓」120s 并轮询 /api/send/job 30 分钟等「微信自己上传」）。
- 新增 `watchSendJob(name,cid,retry)`：上传完成进入「正在送入微信…」后每 600ms 读 `/api/send/job` 的 `msg`/`pct`，把真实阶段显示出来（正在定位微信窗口 → 正在打开发送文件对话框 → 对话框已打开，正在填入路径 → 文件已挂到输入框 …），文案不变时不重绘（ttl 20s 兜底）。
- 新增 `sendDoneCard(cid,name)`：send/sent 到达（＝挂进输入框、操作完成）→ 成功卡「已放入输入框，按回车发送 ✓」**2.2s 后收卡**（progDone ttl 2200）。
- drop（拖入）与 pickq（选文件）两条兜底链同样改为 watchSendJob + sendDoneCard。
- `PAGE_VERSION` 5.12.19 → 5.12.21；`index.html` `?v=5.5.20` → `5.5.21`；manifest 5.12.20 → 5.12.21。

## v5.12.20（2026-12-28）

用户 14:28「从本地电脑复制文件会触发好几次的挂到输入框」——重复挂的根因修复（配套 fnos-desktop 5.4.76）

- `_send_file` 新增 `SEND_LAST['retry']`：入口置 True；**对话框打开过**（`dlg is not None`）之后置 False —— 这种失败可能文件已经挂上，不能让客户端自动重试。
- `/api/send` 502 响应新增 `"retry": bool(SEND_LAST['retry'])`（默认 True 兼容旧客户端）。
- 客户端 `sendFiles` 只在 `retry !== false` 时做 5xx 重试。
- manifest 5.12.19 → 5.12.20。仅 sidecar 热更新。

## v5.12.19（2026-12-28）

用户 14:18「验收和测试我来做，你其他未作的做了」——v2 剩余功能缺口（配套 fnos-desktop 5.4.75）

- **FR-N05**：`MSG_SCRIPT` 给每个 list item 标 `sel`（atspi `StateType.SELECTED`），输出 `cur`=当前会话名；`MSGWATCH["cur"]`；`/api/msgwatch` 响应加 `"cur"`。
- **FR-N09**：`fnos-drop.js` 面板加 `msgWarn` 提示条（黄色「消息提示不可用（新消息提示通道断开）」），每 30s 调 `/api/msgwatch?wait=0` 看 `watch`，false 时显示。
- **AC-D04**：`wxh-fab` 悬浮球默认隐藏（改由托盘菜单「打开微信助手面板」触发点击 `wxh-fab`）。
- `PAGE_VERSION` → 5.12.19；`index.html` `?v=5.5.20`；manifest 5.12.19。webroot + sidecar 热更新。

## v5.12.18（2026-12-28）

用户 14:14「只想恢复中转目录设置」——只保留「中转目录设置」可见，撤回刚才多恢复的两个按钮：

- 去掉「从微信同步到本机」按钮（`bSync`，回到 v5.12.16 DEL-03 状态）。
- 去掉「NAS 版微信助手」入口（`bNas`，回到 DEL-06 状态）。
- 保留：tab 名「中转设置」+ 撤回 HIDE-01 的折叠（中转目录 / 容量 / 清理 / 本机中转目录等配置平铺可见）。
- `PAGE_VERSION` → 5.12.18；`index.html` `?v=5.5.19`；manifest 5.12.18。仅 webroot 热更新。

## v5.12.17（2026-12-28）

用户 14:06「将中转设置恢复过来」——撤回上一批的界面删改：

- 恢复 tab 名「中转设置」（v5.12.13 改成了「设置」）。
- 撤回 HIDE-01：「高级设置 ▾」折叠去掉，中转目录 / 容量 / 清理 / 本机中转目录等配置项直接平铺显示（`advWrap.appendChild` → `setWrap.appendChild`）。
- 恢复「从微信同步到本机」按钮（`bSync`，v5.12.16 DEL-03 删的）。
- 恢复「NAS 版微信助手」入口（`bNas`，v5.12.16 DEL-06 删的）。
- `PAGE_VERSION` 5.12.14 → 5.12.17；`index.html` `?v=5.5.17` → `5.5.18`；manifest 5.12.16 → 5.12.17。
- 仅 webroot 热更新（未重打 FPK、未推 GitHub）。

## v5.12.16（2026-12-28）

《减法需求书 v2.0》第三批 DEL（真实删除）

- **DEL-03**：`fnos-drop.js` 设置页去掉「从微信同步到本机」按钮（`wechat:sync-in` IPC 保留为隐藏诊断命令）。
- **DEL-05**：删掉面板顶部状态条 `wxh-status-strip`（桥状态 / 剪贴板模式 state·legacy / seq / 最近错误 不再展示，内部自动降级与恢复）；`refreshStatus()` 保留成空壳（找不到节点即返回）。
- **DEL-06**：删掉设置页「NAS 版微信助手（中转服务器网页）」入口（`bNas` 按钮，wxrelay.html 页面文件仍在，仅去掉界面入口）。
- **DEL-04**：`wxsidecar.py` 传输历史自动管理——`TRANSFER_MAX` 默认 200→**50**，且 `transfers_read()` 过滤 **7 天过期**（`ts < now-7d` 丢弃），满了自动滚动，无需手动清理。
- `index.html` 资源版本 `?v=5.5.17`（fnos-drop.js 大小 133177→新）。
- FR-N10 说明：Electron Windows 通知（Toast）本身不抢焦点、不打断拖拽/输入（默认行为，无需代码）。
- 仅 webroot + sidecar 热更新（未重打 FPK、未推 GitHub）。

## v5.12.15（2026-12-28）

《减法需求书 v2.0》第二批 FR-N01~N07：**新消息事件源**

- `wxsidecar.py` 新增 `msgwatch_loop` 后台线程：每 2s 在容器内用 atspi 读微信会话列表（list item @depth16，含会话名/预览/时间），与上一拍比对，有变化的会话 → 事件（`seq` 自增）。
- 新增 `GET /api/msgwatch?seq=<n>&wait=15`：长轮询（最多等 20s），返回 `{ok, seq, events:[{seq,name,lines,ts}], items, watch, err, ts}`；首次对齐基线不补历史。
- `'/api/msgwatch'` 加入 `POLL_PATHS`（不刷操作日志）。
- 文件：`wxsidecar.py`、`manifest`、`CHANGELOG.md`。

## v5.12.14（2026-12-28）

- **操作日志恢复常显**（用户 12:14「将操作日志加回来」）：撤回 v5.12.13 的 HIDE-02 诊断模式门控 —— `fnos-drop.js` 去掉 `if (!diagOn()) TABS.oplog.style.display='none'`、`switchTab` 里 oplog 回退 history 的门控、`applyDiag()` 的显隐逻辑；标题栏版本号仅显示 `v5.12.14`（不再连点切换）。
- `index.html`：`?v=5.5.15` → `?v=5.5.16`；manifest 5.12.13 → 5.12.14。仅 webroot 热更新。

## v5.12.13（2026-12-28）

《飞牛版微信-减法需求书 v2.0》第一批（用户 11:49「现在就开工，按你的建议来」）

- **HIDE-01** 设置页的「中转目录」等配置收进「高级设置」折叠区（`advBtn` 高级设置 ▾，默认收起）；tab 名「中转设置」改「设置」。
- **HIDE-02** 操作日志 tab 默认隐藏，仅「诊断模式」可见：标题栏新增版本号小字 `v5.12.13`，2 秒内连点 5 次切换诊断模式（localStorage `wxh-diag`）；`switchTab` 对 oplog 加诊断门控。
- **HIDE-03 / SIM-01** 进度卡：`progShow` 首次显示延迟 300ms（`PROG_DELAY_MS`，1 秒内完成不闪卡）；`progDone` 无 force 且 elapsed<5000ms（`QUIET_MS`）→ 直接 `progHide` 静默（成功静默）；`progFail`/`toast` 传 `force:true` 立即显示。
- **SIM-02** 剪贴板事件推送：`GET /api/clip/state?seq=<上次 seq>&wait=15` 长轮询（sidecar 每 0.15s 看一次 `clip_state()`，seq 变了立刻返回，最多等 20s）。
- `index.html`：`?v=5.5.14` → `?v=5.5.15`；manifest 5.12.12 → 5.12.13。

## v5.12.11（2026-12-26）

- **修 winlock 启动竞态**（用户 22:33「全修」①）：`app/vm/winlock.py` 的 `XOpenDisplay(":20")` 失败后不再 `return 1` 退出，改为最多重试 300 秒（每秒 1 次）—— 原来容器刚起 Xvfb :20 还没就绪，winlock 一失败就退出，这一整轮「锁住微信主窗右上角 4 个按钮」的盾就没了（winlock.log 11:13:57 / 15:00:09 / 21:58:48 三次 `XOpenDisplay(:20) failed`）。
- **js-err 采证增强**（「全修」③）：`app/vm/webroot/fnos-drop.js` 的 `window error` 监听补 `colno` + `error.stack`（页面偶发 `Uncaught SyntaxError: missing ) after argument list @https://<nas>:6081/`，先补采证再定位）。
- `index.html`：`?v=5.5.12` → `?v=5.5.13`；manifest 5.12.10 → 5.12.11。webroot + winlock.py 热更新。

## v5.12.12（2026-12-26）

- **增强日志：js-err 采证**（用户 23:04「没修的问题你通过增强日志来实现，便于我在微信助手里导出日志让你分析后找出问题源头」）
  - 背景：页面偶发 `Uncaught SyntaxError: missing ) after argument list @https://<nas>:6081/`（ln=1），原来只记 message+文件，没有列号/堆栈/脚本清单，无法定位。
  - `app/vm/webroot/fnos-drop.js` 页面状态自检 IIFE：
    - error 监听（捕获阶段）补 `colno`、`error.name`、`error.stack`；报错当刻 `send('jserr')`，快照带 `jd` 字段（msg/nm/file/ln/col/st）。
    - 新增一次性 hook（`window.__wxHook12`）：`Document.prototype.createElement`（只记 script）、`HTMLScriptElement.prototype.src` setter、`Element.prototype.setAttribute`（on* / srcdoc / script src / javascript:）、`window.eval`、`window.Function`、`Document.prototype.write` —— 命中写 `hookTail`（≤8 条）。
    - `jsv12()` 采证：`sc`=document.scripts 前 16 条（src|type|textLength）；`rr`=performance resource 脚本条目后 12 条（name|duration）；`hk`=hookTail 后 8 条。
  - `app/sidecar/wxsidecar.py`：`/api/clientlog` 收到 `ev == "jserr"` 时，把完整 detail 另写一行 `sidecar.log`（`js-err {...}` ≤1800 字；oplog 里仍是 290 字截断版）。
  - `index.html`：`?v=5.5.13` → `?v=5.5.14`；manifest 5.12.11 → 5.12.12。webroot + 侧车热更新。

## v5.12.10（2026-12-26）

- **导出运行日志新增 NAS 端应用日志**（用户 17:51「watch.log / sidecar.log 是 NAS 微信的日志吗，能做到微信助手的操作日志里导出吗」）
  - `app/sidecar/wxsidecar.py`：新增只读端点 `GET /api/nas/log?name=watch.log|info.log|sidecar.out|watch.out|redirect.out|setup.out&lines=200`（白名单，读 `$PKGVAR/<name>`，即 `/var/apps/wechat/var` → `/vol3/@appdata/wechat`，从文件尾截 600KB 再取最后 n 行）；加入 `POLL_PATHS` 不记 oplog。
  - 说明：`sidecar.log` 早已在「导出运行日志」`[5] 侧车服务日志`；缺的是看门狗 `watch.log`、主控 `info.log`、`sidecar.out` —— 已随客户端 5.4.68 的 `[9]` 段导出。
  - 仅侧车热更新（未重打 FPK）。

## v5.12.9（2026-12-26）

- **修大文件拖出失败 / 拖一下就开始中转 / 另存为改名**（用户 16:05「遇上大文件会拖拽到本地电脑失败」、16:06「另存为会将原文件名改掉」、16:09「确认信号是文件拖拽出了PC客户端微信窗口，现在只要拖拽一下就会触发中转」）
  - `app/sidecar/wxsidecar.py` save_handle：改名的 os.path.exists / os.rename 用的是容器路径 `/config/relay/outbox`，跑在宿主进程上 → FileNotFoundError，另存为永远叫 `wxdl-<ts>`。改用 `ctr_to_host(SAVE['dir'])`，并 `os.replace` 覆盖同名旧件。
  - `app/vm/webroot/fnos-drop.js` wxWireDragOut：触发条件从「窗口内拖 18px」改成「指针拖出客户端窗口（视口外）」，另挂 window pointermove + documentElement mouseleave 兜底；wxh-drag-end 新增 `reason='ready'`（已缓存，再拖一次秒出）。
  - `app/sidecar/wxsidecar.py` + `app/vm/webroot/fnos-drop.js` 均热部署（webroot + 侧车）。

## v5.12.8（2026-12-26）

- **增强日志：页面状态自检**（用户 13:57「微信启动时一直显示这个画面，你看一下日志能分析到原因不，如果日志不体现，你增强日志记录功能」）
  - 背景：「卡在飞牛 logo 画面」在现有全部日志（客户端 `fnos-*.log`、侧车 log、微信 xlog、`docker logs`）里都没有记录可查 → 让页面自己说话。
  - `app/vm/webroot/fnos-drop.js` 末尾新增「页面状态自检」：每 2s 采样 `document.readyState` / `hidden` / `#app` 子节点（前 5 个 `tag#id.class`）/ `#stream` 视频 `[w,h,readyState,paused]` / `window.selkiesLogs.log` 最后一条 / WebSocket open·close·error / 页面 error、unhandledrejection、console.error；**只在变化时** `POST /api/clientlog`（ev=state；启动 2.5s 后 ev=boot）；`readyState==='complete'` 且 15s 仍无视频画面 → 每分钟一次 ev=stuck。
  - `app/sidecar/wxsidecar.py`：新增 `POST /api/clientlog` → oplog 写「页面状态 · <ev>」（arg=页面标题，msg=状态 JSON ≤290 字）；`_oplog_note` 对 `/api/clientlog` 跳过不重复记。
  - `index.html`：`?v=5.5.10` → `?v=5.5.11`（fnos-drop.js / helper.css 缓存版本号）；`manifest` 5.12.7 → 5.12.8。
  - webroot + 侧车热部署后在 14:21 随 FPK 5.12.8 发 GitHub（本版 FPK 含 5.12.6/5.12.7/5.12.8 全部改动）。

## v5.12.7（2026-12-26）

- **关掉「本机文件 / 本机关联程序打开」整套入口**（用户 m02478：把微信助手里那套入口关掉）
  - `app/vm/webroot/fnos-drop.js`：新增开关 `LOCAL_FILES_UI = false`（要恢复改 true）。
  - 隐藏：页面「本机文件」区（标题/列表/空状态）、设置页「本机中转目录」块（状态 + 占用/清理）、
    历史行「打开 / 定位」按钮、「打开本机中转目录」按钮；`loadLocal()/openLocal()` 直接 return。
  - 底层能力保留：本机中转目录配置与占用统计（拖拽发送 / 另存为仍用）照旧。
  - 仅 webroot 热更新（md5 `e0f8927a…`，121,118 B），FPK 未重打、未推 GitHub。

## v5.12.6（2026-12-26）

- **操作日志记录微信的所有操作**（用户 11:03「你的日志要记录微信的所有操作」）
  - 侧车对微信的每次 pelorus 操作落 oplog：`save_tool()`（click/type/key/window）与 `pelorus_click_ref()` → op `微信点击 / 微信输入 / 微信按键 / 微信窗口`（arg=参数 JSON、msg=返回摘要、含耗时 ms）；`look` 轮询不记；发送文件对话框坐标回退点击、点「发送」按钮、对话框按钮、气泡菜单点击补记 `微信点击`。
  - 用户在微信窗口里的操作：容器内 X 记录器（XInput2 raw events，`/tmp/wx_oprec.py`）→ `/config/.wx_oprec.jsonl` → 侧车每秒增量转 oplog：`用户点击 / 用户滚轮 / 用户按键 / 用户输入`（可打印连续按键合并）；侧车每 15s 自检拉起记录器。
  - `manifest`：5.12.5 → 5.12.6（仅侧车热部署，FPK 未重打）。

## v5.12.5（2026-12-25）

- **运行日志「要记录所有的操作」+ 没点退出却老弹「是否退出微信」取证**（用户 19:28）
  - 侧车 HTTP 全量落「操作日志」（`_oplog_note`）：没列在 `OP_LABEL` 的请求也记一条（`GET /api/xxx`，含耗时/状态）；页面轮询的接口（`/api/pick` `/api/oplog` `/health` 等）120s 内同名只记一条（`轮询 /api/pick`），不把操作记录淹掉。
  - 新增 `winwatch_loop()` 后台线程（2s 一轮 diff pelorus 窗口表）：`窗口打开 / 窗口关闭 / 窗口聚焦 / 窗口状态（模态/最小化/最大化）/ 窗口标题 / 窗口位置` 全落 oplog 和导出运行日志。
  - 微信一弹新窗 → `wx_dialog_probe()` 用 AT-SPI（新脚本 `/tmp/wx_atspi_dlg.py`，**不调 `look()`，免得作废 pelorus ref**）读框内文案+按钮 → oplog `微信弹框`；认出「退出微信 / 仍退出微信？/ 退出登录」确认框 → xdotool 点「取消/否/Cancel」，落 `自动取消退出弹框`（先把现场记下来，同时把框点掉）。
  - 新增 `GET /api/winlock/log?lines=`：窗口盾日志 `/config/winlock.log` 尾部（宿主 `/vol3/@appdata/wechat/data/winlock.log`）。
  - 客户端 5.4.65：`wechat:runlog-export` 新增 [7] winlock 日志、[8] 主进程 `wechat:*` IPC 调用时间线（所有 `wechat:*` IPC 包一层，记成功/失败/耗时/参数摘要，环形 400 条）。
  - `manifest`：5.12.4 → 5.12.5。

## v5.12.4（2026-12-25）

- **修：微信「设置 → 账号与存储 → 存储位置 → 更改」弹出的「选择文件夹」框被误当成「发送文件」的选文件框接管**（用户 19:26：点下去弹的是本机 Windows 资源管理器，而存储位置应在 NAS 上）。
  - 原因：侧车 `dialog_ids()` 用 `'选择文件' in t` 按子串匹配微信的选文件框，微信的选目录框标题是「选择文件夹」也被命中 → `pick_watch()` 置 `PICK['pending']=True` → 本机客户端弹出 Windows 文件选择框。
  - 侧车 `app/sidecar/wxsidecar.py` `dialog_ids()`：标题里含 `文件夹` / `目录` / `Folder` / `Directory` 的窗口**先跳过**（`选择文件` / `打开*` / `Select` 照旧接管）。
  - 这样「选择文件夹」留给容器内微信自己的 Qt 选目录框（选的是 NAS 上的目录），不再被转换成本机资源管理器。
  - `index.html`：`?v=5.5.10`；`manifest`：5.12.4。

## v5.12.3（2026-12-25）

- **修：退出同网模式时，顺手把微信里还挂着的「导入聊天记录」窗口结束掉**（用户 19:12：早已退出同网模式，在设置里改别的选项还是提示「正在导入聊天记录，暂无法更改」）。
  - 原因：微信的「加载聊天记录」窗口（「正在准备导入 / 请保持手机和电脑在同一网络」+「结束」按钮）还开着，微信就一直认为在导入中，设置被锁。
  - 侧车：`lanmode_exit()` 末尾调 `close_import_windows()` —— 在 pelorus 窗口列表里找标题含「加载聊天记录」/「导入聊天记录」的窗口 → `look` 找 `button "结束"` → 点它（没有 ref 时退回 pelorus `window close`）；返回 `importClosed` 个数。
  - 面板：退出 toast 变 `已退出同网模式（并结束了微信里挂着的「导入聊天记录」窗口）`；`index.html` `?v=5.5.9`。
  - 现场已恢复：该窗口 #107 已点「结束」关闭，设置页的「正在导入聊天记录，暂无法更改」提示随之消失。
  - 备注：单位网（不是 NAS 所在局域网）做不了导出/导入是预期（微信只走局域网发现，无公网中继）。

## v5.12.2（2026-12-25）

- **改：同网模式不再「进入 1 小时后一刀切」**（用户 19:00：网络拥堵或聊天记录文件太大，1 小时可能不够）。
  - 改成**空闲超时**：`LANMODE_TTL`（默认 3600s）内**没有流量**才自动退出；每 20s 读一次容器 LAN 网卡（eth1）的收/发字节数，有变化就续时（`LANMN['last'] = now`，`busy=true`）。
  - 单次最长 `LANMODE_MAX`（默认 21600s = 6 小时）到点强制退出，防忘关；再点一次「进入同网模式」也会续时。
  - 修：侧车重启后内存里 LANMN 丢了（容器还挂着 wx-lan 网卡）→ 旧代码 TTL 永远不生效（`since=0` 被 `continue` 跳过）。现在 `lanmode_status()` / `lanmode_watch()` 会懒初始化补记 since/last/iface。
  - `/api/lanmode/status` 新增字段：`max`、`capLeft`（最长还剩多少）、`busy`（最近 120s 有流量）。
  - 面板「聊天记录」页状态文案改为：`无传输 N 分钟后自动退出，有传输会自动续时；本次最长 360 分钟（还剩约 M 分钟）`，正在传时显示 `正在传输（自动续时）`。
  - 实测：进入 → left 3583 → +30s 得 3592 且 busy=true（有流量自动续时）→ 退出后 eth1 消失、wx-lan 网络删除；`index.html`：`?v=5.5.8`。

## v5.12.1（2026-12-25）

- **改：去掉「截图 / 录屏（QQ 承接）」里的 5 个按钮**（用户 18:54：QQ 截图/录屏按钮调不起来，直接用 QQ 快捷键就行，下面的「送入微信」也不需要）。
  - 删掉：`📷 QQ 截图`、`🎬 QQ 录屏`（`qqTool()` → 客户端 `wechat:qq-tool`/IPC 调不起来）以及其下的 `📼 录屏文件送入微信`、`🖼 截图送入微信`、`✏️ 提取文字送入微信`（都与「粘贴（自动识别）」重复）。
  - 保留提示文字（简化）：微信自带 Alt+A 是容器里的截图；要截电脑屏幕请用 **QQ 快捷键**（截图默认 Ctrl+Alt+A），截完回来点「粘贴（自动识别）」；QQ 录屏的 mp4 直接拖进微信窗口。
  - 微信窗内按 Alt+A 的提示条文案同步改。
  - 客户端 IPC `wechat:qq-tool` 先保留（未删，无害）；`index.html`：资源版本 `?v=5.5.7`。

## v5.12.0（2026-12-25）

- **新：聊天记录「导入 / 导出」—— 临时同网模式**（用户 18:04：「导入聊天记录必须在同一局域网吗，我在单位机局域网导入聊天记录失败」→「按你的建议来」）。
  - 背景：微信 4.x 的聊天记录导入/导出只在**同一局域网**做设备发现（没有公网中继）；微信在 NAS 的 docker（172.17.x）里，
    和家里/单位局域网不是同一个广播域 → 手机和 NAS 在同一 WiFi 也永远发现不了。
  - 侧车（`app/sidecar/wxsidecar.py`）新增：
    - `GET /api/lanmode/status`、`POST /api/lanmode/enter`、`POST /api/lanmode/exit`；
    - 进入：`docker network create -d macvlan --subnet=<NAS LAN> --gateway=<gw> -o parent=<iface> wx-lan` → `docker network connect --ip 192.168.31.x wx-lan wechat-lx` → `nsenter … ip route replace 255.255.255.255/32 dev eth1`、`ip route replace 224.0.0.0/4 dev eth1`（只在局域网网卡上放广播/组播；默认路由仍走 eth0，不影响微信联网）；
    - 自动挑 LAN IP（跳过 NAS 自己 / ARP 表里已占用），`WX_LANMODE_TTL`（默认 3600s）到点自动退出；`WX_LAN_NET` 可改网络名；
    - 退出：disconnect + `docker network rm wx-lan`，容器恢复只有 eth0；
    - 操作日志登记这两条（进入/退出聊天记录同网模式）。
  - 面板（`app/vm/webroot/fnos-drop.js`）：新增「聊天记录」标签页，显示 NAS 局域网信息与当前是否同网模式，两个按钮「进入同网模式 / 退出同网模式」，
    并写清操作步骤（手机→设置→聊天记录管理→导入与导出→导出到电脑；电脑端左下角 ≡→聊天记录管理→导出聊天记录）和前提（手机必须连家里 WiFi 同网段）。
  - `index.html`：资源版本 `?v=5.5.6`。
  - 实测：enter → 容器多出 eth1（192.168.31.254）且 192.168.31.0/24、224.0.0.0/4、255.255.255.255/32 走 eth1；exit → eth1 与 wx-lan 网络消失；面板页 6081 正常返回 ?v=5.5.6。

## v5.11.1（2026-12-25）

- **修：发送文件的三种方式（复制、拖拽、点微信「发送文件」按钮）都不顺畅、很慢**（用户 16:57 反馈「都不那么顺畅」「反应很慢」）。
  - 根因（侧车日志 + oplog 实测：单次 `/api/send` 15–60 秒，16:39–16:56 之间 5 次失败 + 十几次重试）：
    1) `/api/send` 没有串行锁：多个文件 / 几路入口（拖拽、粘贴、选文件）同时送到，互相抢同一个「选择文件」对话框，并互相把 pelorus 的 ref 作废（任何一次 look 都会让旧 ref 失效）→ 日志里成片的 `Reference e… is from an earlier look`；
    2) `watch_wx_upload` 挂上文件后每 1.2s `chat_text()`（一次 look）等用户回车，会把下一次发送手里的 ref 冲掉；
    3) `wait_path_filled` 靠「对话框无障碍文本里有没有文件名」判断路径是否填进去 —— 无障碍树读不到输入框里的值（文件名也常在列表屏外），ref 模式 17 次确认失败白跑，每轮再 dismiss + 重开对话框；
    4) `pick_watch` 在别的线程正在发送时，把 send 打开的对话框误当「微信里点了发送文件」→ 触发 pick 流程 → `/api/pick/cancel` 把对话框关掉。
  - 修（`app/sidecar/wxsidecar.py`）：
    - 新增 `SEND_LOCK`：`send_file()` 排队，一次只送一个文件（`send: queued` / `send: dequeue` 记日志）；
    - `pick_watch()`：`PICK['sending'] or SEND_LOCK.locked()` 时跳过；
    - `watch_wx_upload()`：有发送在进行时跳过 look（不打扰对方手里的 ref）；
    - `wait_path_filled()`：加一条可靠判据 —— 对话框里 `button "打开"` 那行去掉 `[disabled]` 即认为路径已写进输入框且有效（Qt 对话框的行为），不再只靠文本里找文件名。
  - `fnos-desktop` 同步 v5.4.64：`wechat-bridge.js` 的 `/api/send` 超时 60s → 180s（排队后要等前一个送完）。
  - 17:23–17:34 追加（用户：「这个提示框会一直挂在这，很影响观感」／「刷新日志和导出运行日志放到操作日志顶部」）：
    - **卡片常驻根因 1**：`job_dict()` 漏了 `step` 字段（JOB 改存 `steps` 数组后没再给 step）→ 页面拿到的 `job.step` 永远是 `undefined`，
      `watchWxUpload` 的 `step.indexOf('wx upload') === 0` 认不出「上传完成」→ 卡片停在「微信正在上传…／已放入输入框」不下线。已补 `step = steps[-1]`。
    - **卡片常驻根因 2**：小文件上传太快，`watch_wx_upload` 1.2s 一次的 look 可能一次都看不到「上传中 NN%」（`seen` 恒 False → 不判落地）。
      改成以「刚挂进输入框时该文件名在无障碍文本里的出现次数」为基线，次数变多即判「已发送（微信上传完成）」。
    - 页面兜底：`watchWxUpload` 遇到 job 消失（侧车重启变 idle / 又发了别的）立即收卡；「已放入输入框」卡片 ttl 600s → 120s；
      `poll()` 的 staged 卡只发一次（每 500ms 重发会把 10 分钟兜底无限顺延）。
    - **中文文件名跳过 ref 模式**：pelorus 无障碍 `type` 填中文会丢字（实测「测试-发送流程-5111.txt」→「测试--5111.txt」、「打开」按钮一直 disabled，白等两轮 20s+）
      → 文件名含非 ASCII 直接走 `paste`（xclip 剪贴板）。去掉 DBG5111 调试日志。
    - **操作日志 tab**：`⟳ 刷新日志` / `⬇ 导出运行日志` 两个按钮从列表底部挪到顶部（用户 17:26：「不然我一直滚到最后才能导出日志」）。
    - **修 `pelorus_main()` 挑错窗口**：微信的「设置 / 聊天记录迁移与备份 / 加载聊天记录」子窗口 `app_id` 也是 wechat、尺寸也是全屏（1522x860），
      旧逻辑按「app_id + 面积」挑到的是第一个匹配窗（实测 #107）→ `look()` 读回的是「设置」控件树 → 被误判「当前没有打开的会话」
      （用户开着这些窗口时发送必失败）。改为先按标题精确取「微信 / WeChat」主窗，再按 app_id 兜底。
    - `index.html`：资源版本 `?v=5.5.5`。

## v5.11.0（2026-12-25）

- **新增「运行日志」导出（用户 15:04：增加微信的运行日志功能，用户能导出日志，以供分析，日志涵盖所有的操作，包括显示等）** —— 起因：用户反馈双屏时「主屏点击正常，扩展屏幕点击错位」。
  - `app/vm/webroot/fnos-drop.js`：新增内存环形缓冲运行日志（`__RL` 400 条 + 页面 console 200 条），记录 `boot` / `resize` / `move` / `dpr`（每 0.5s 盯 devicePixelRatio）/ `vis` / `ptr`（每次 pointerdown：client 坐标、screen 坐标、算给远端的 rx/ry、dpr）/ `in-sync` / `res-sync` / `prog`（进度卡文案）/ `js-err`；`window.__wxRunLogDump()` 输出文本 + 当前快照（dpr / innerWidth·Height / screenX·Y / screen.* / webrtcInput.m / _streamDensity / _inputDpr / streamResolutionDiverged / video-container / overlayInput / canvas buffer / video 尺寸）。
  - `fnos-drop.js` 操作日志页新增「⬇ 导出运行日志」按钮（`window.fnosWechat.exportRunLog()`），并更新页头说明。
  - `app/sidecar/wxsidecar.py`：新增只读接口 `GET /api/sidecar/log?lines=300`（侧车服务日志尾部，供导出用）。
  - 修：`__wxResSync` 的「流缓冲 vs 容器」对账改成**物理像素**（容器 CSS 尺寸 × `_inputDpr()` 密度，取偶）；旧实现拿 buffer 直接比 CSS 尺寸，DPR≠1 的屏永远判不一致、12 次后放弃。新增 devicePixelRatio 变化监视：变化时立刻 `__wxSyncInput('dpr')` + `__wxResSync('dpr')` 并重置重试计数（拖到缩放不同的另一块屏时重新协商分辨率）。
  - `index.html`：资源版本 `?v=5.5.4`。

## v5.10.10（2026-12-25）

- **「微信助手」悬浮球改扁平化（用户 14:56：图标做成扁平化，但要仍然醒目）**：
  - `app/vm/webroot/helper.css` 的 `.wxh-fab`：改纯色圆 `#1677ff`、48px（原 46px 渐变玻璃球），去掉渐变 / 玻璃高光 / 内描边；保留一层柔和彩色投影 `0 4px 14px rgba(22,119,255,.45)` 让它从聊天背景里跳出来；hover 变 `#0b5fd6` + 投影加强，active `scale(.94)`。
  - `app/vm/webroot/fnos-drop.js`：图标改**实心**白气泡 + 蓝色三点（`#1677ff`，去掉描边 / 半透明填充）；`fabClamp` / `fabDefault` 里的 46 → 48 与球尺寸对齐。
  - `app/vm/webroot/index.html`：资源版本 `?v=5.5.3`。已热部署到 `/vol3/@appcenter/wechat/vm/webroot/`，**微信页面刷新一次（或重开客户端窗口）才生效**。

## v5.10.9（2026-12-25）

- **界面清理（用户 12-25 14:43 截图）**：
  - 去掉右侧绿色「📋」粘贴悬浮球及其功能（单击=把本机剪贴板送进微信的常驻球）：`app/vm/webroot/fnos-drop.js` 删掉 `pBtn` / `doPasteNow()` / `FAB_PASTE_KEY` 及其拖拽与 pointerdown 判断；`helper.css` 删掉 `.wxh-fab-paste` 两条样式。面板里的「粘贴（自动识别）」按钮保留。
  - 「微信助手」悬浮球（原 💬 emoji）改版：换成白色矢量对话气泡 + 三点图标（内联 SVG），球体改成深蓝→青渐变 + 玻璃高光 + 1px 内描边 + 悬浮微抬/按下缩放（`helper.css` 的 `.wxh-fab` 重写）。
  - `index.html`：`helper.css?v=5.5.2`、`fnos-drop.js?v=5.5.2`（强刷缓存）。已热部署到 `/vol3/@appcenter/wechat/vm/webroot/`，**微信页面刷新一次（或重开客户端窗口）才生效**。

## v5.10.8（2026-12-25）

- **锁住微信窗口右上角 4 个按钮（置顶 / 最小化 / 还原 / 关闭）**（用户反馈：很多人点了最小化 / 关闭后不知道怎么恢复窗口）：
  - 新增 `app/vm/winlock.py`：在微信主窗（class=wechat、标题「微信」）右上角盖一个 180×36 的 InputOnly X 子窗口（override-redirect，不显示、不进 WM），把落在 4 个按钮上的鼠标事件全部吞掉 → 点了没反应。0.5s 轮询窗口位置 / 尺寸，窗口变了跟着挪；微信窗口重建会自动跟到新窗口上。日志 `/config/winlock.log`。
  - 安全网：如果微信主窗仍然被最小化（IsUnMapped），自动 `wmctrl -i -a` 拉回来。
  - `cmd/main`：`docker run` 加 `-v $APPDEST/vm/winlock.py:/opt/winlock.py:ro`；`start_fit()` 里随 fitwin 一起 `docker exec -d python3 /opt/winlock.py`。
  - 实测（容器 1086x576）：xdotool 点「关闭」按钮位（1063,18）→ 窗口仍 IsViewable、活动窗仍是「微信」，日志 `swallow click #1`。

## v5.10.7（2026-12-19）

- **修「首次安装向导卡住不动」**（用户截图：第 2 步显示「微信安装包下载完成（221 MB）」后页面不动，点第 3 步没反应）：
  - 根因：**第 1 步「准备底座」还没完成时**，第 3 步「开始安装并启动微信」被前端 `disabled`（`!(s.base_ok && s.deb_ok)`）静默置灰，点了毫无反馈；前端 `post()` 只 `r.text()` 不读 JSON，服务端 `/api/build` 返回的 `{"ok":false,"error":"底座镜像还没准备好"}` 完全看不到；页面也没有「下一步该点什么」的提示。
  - `app/vm/setup.py`：
    - 页面新增 `#hint` 提示行，按 `/api/status` 给出下一步：第 1 步还没完成 →「⚠ 第 1 步「准备底座」还没完成：点上面「开始准备」…」；两步齐了 →「前两步已完成 → 点「开始安装并启动微信」」；构建中 →「正在安装微信（第 3 步）…」。
    - `post()` 改读响应 JSON：`ok:false` 时把 `error` 原文显示在提示行（15 秒后恢复常规提示）。
    - 第 3 步按钮不再因缺前置步骤静默禁用（只在构建中 / 完成时禁用）——缺步骤时点它会把原因显示出来。
    - `/api/build`、`/api/skip` 报错写明是哪一步：`第 1 步还没完成：底座镜像还没准备好` / `第 2 步还没完成：还没有微信安装包`。
    - `/api/base`、`/api/deb_download`、`/api/build` 串行化：另一步在跑时返回 `{"ok":false,"error":"正在执行其它步骤，请等它完成后再点"}`，避免并发步骤互相覆盖进度/状态（`STATE` 只有一份）。
  - 遇到这个现象的：**先回到第 1 步点「开始准备」把底座下完**（约 1.2 GB），再点第 3 步；换本版向导则会直接提示缺哪一步。

## v5.10.6（2026-12-19）

- **修「第一步过了，接下来 HTTP Error 404: Not Found」**（v5.10.5 用户反馈截图：`镜像仓库可用: https://ghcr.chenby.cn` → `失败: HTTP Error 404`）：
  - 根因：`setup.py` 的 `Accept` 头少了 `application/vnd.oci.image.manifest.v1+json`。`manifests/latest` 是 OCI index（已接受，所以能过），但按 digest 取 amd64 平台清单时 ghcr 只认 OCI manifest 类型 → 一律 404（三个仓库实测同样 404）。
  - 修：`accept` 加上 `application/vnd.oci.image.manifest.v1+json`；平台清单请求加跨仓库 fallback（依次试 chenby → nju → ghcr.io，失败写日志）。
  - 镜像仓库列表加南大镜像：`REGISTRIES = [ghcr.chenby.cn, ghcr.nju.edu.cn, ghcr.io]`（用户反馈「换南大的能下」）。
  - 实测：三仓库从 index → 平台清单 → 层 blob Range 请求全部 200/206。

## v5.10.5（2026-12-18）

- **修「首次安装卡在第一步：连接镜像仓库 403 Forbidden」**（论坛 tid=75617 用户反馈截图）：
  - 根因：底座镜像走加速站 `ghcr.chenby.cn`（Cloudflare 前置），它把 Python urllib 默认 UA `Python-urllib/3.x` 一律 403（实测同一 token：curl UA → 200，`Python-urllib/3.11` → 403）；`app/vm/setup.py` 的 `http_json()` / `fetch_bytes()` 没设 User-Agent → 第一步 `manifests/latest` 直接 403 失败。
  - `app/vm/setup.py`：新增 `_mk_req()`，所有 urllib 请求带 `User-Agent: wechat-lx-setup/5.10.5 (+https://github.com/zhouchunwei513-cyber/FN-WECHAT)`；镜像仓库加 fallback `REGISTRIES = [ghcr.chenby.cn, ghcr.io]`（先加速站，失败自动换 ghcr.io 直连并写日志；全失败报「镜像仓库都连不上（…）：<err>」）；`pull_blob(..., registry=None)` 跟随选中的仓库。
  - 实测：`ghcr_token()` → 两个仓库 `manifests/latest` 均 200（修前镜像站 Python UA 403）。
  - 本包同时带上 v5.10.1~v5.10.4 的修复（1G 上限预检、上传进度跟踪、操作日志 + 进度卡拖动、分辨率对账自愈）与 webroot 5.5.1（`index.html`）。

## v5.10.4（2026-12-18）

- **修「鼠标落点比肉眼高 ~31px」**（用户 13:58 截图：「鼠标停到下面的红框位置才能触发上面红框中的按钮」）：
  - 根因：Selkies 初始分辨率取 `window.innerHeight`=611（取偶 610），而客户端自绘标题栏给 body `translateY(34px)+height:calc(100vh-34px)`，把 `.video-container` 压成 1086x577 → 远端 1086x610 的画面被 CSS 纵向压进 577（×0.946）；`webrtcInput.m` 仍是恒等映射且 `streamResolutionDiverged=false`（不纠偏）→ 客户端 y 直接减 34 当远端 y，落点整体高约 31px。
  - webroot `fnos-drop.js`：新增 `__wxResSync(why)` / `window.__wxResSync` —— 比对 `videoCanvas.width/height`（流缓冲）与 `.video-container` 取偶尺寸，差 >2px 就 `window.dispatchEvent(new Event('resize'))` 触发 Selkies `handleResizeUI` 按容器重算分辨率并向服务端重新协商（1086x610 → 1086x576）；4s 冷却、最多 12 次；boot 后 1.5s/5s + 每 1.5s 轮询（15 分钟）。
  - `index.html`：`helper.css?v=5.5.1`、`fnos-drop.js?v=5.5.1`。
  - 部署：`/vol3/@appcenter/wechat/vm/webroot/`（fnos-drop.js md5 `2766a7047c9468444cbd33496e271001`）；**微信页面要刷新一次（或重开客户端窗口）才生效**。

## v5.10.3（2026-12-18）

- **操作日志 + 进度卡片可拖动**（用户 13:46：「增加日志的记录，记录所有在微信上的操作，判断成功或者失败，另外进度条消息框能不能做成可拖动调整位置」）：
  - 侧车 `wxsidecar.py`：新增 `oplog(op, ok, arg, msg, ms)` → `<DATA>/oplog.jsonl`（一行一条 JSON，>400KB 自动裁到 2000 行）+ `oplog_read(limit, only_fail)` + `GET /api/oplog?limit=200&only_fail=1`（新的在前）。`_send()` 里挂 `_oplog_note()`：`OP_LABEL` 表内的真操作自动记一条（发送文件到微信 / 存文件到 NAS 中转 / 粘贴文字 / 粘贴图片 / 读取微信剪贴板 / 取剪贴板文件 / 读微信消息里的文件 / 下载微信收到的文件 / 拖出微信气泡文件 / 设置 NAS 中转目录 / 清理 NAS 中转目录 / 下载中转文件 / 下载队列文件 / 处理下载队列 / 取消微信选文件），成功判定取回执 `ok` 且 HTTP<400，耗时 `ms` 取 `_t0` 到响应；轮询接口（/api/send/job、/api/handoff、/api/transfers 等）不记。
  - 后台操作也记：`hoff_scan()` 收到微信文件 → 「收到微信文件」；`save_handle()` 另存为成功/失败 → 「另存为（微信文件）」；`watch_wx_upload()` 上传完成/超时 → 「微信上传文件」。
  - webroot `fnos-drop.js` + `helper.css`：助手面板新增第 3 个页签「操作日志」（`loadOplog()` / `renderOplog()`，200 条；成功绿 / 失败红徽标 + 时间 + 参数 + 耗时 + 说明；打开该页签 3s 自动刷新，另有「⟳ 刷新日志」按钮）。
  - 进度卡片可拖动：标题行改成 `.wxh-card-head`（flex，左侧 `⠿` `.wxh-grip` 把手 + 标题文字），按住 ⠿ 拖动整叠卡片（`progClampPos / progApplyPos / progLoadPos / progSavePos`，位置存 `localStorage['wxh-prog-pos']`，窗口缩放自动夹回屏内）；标题文字与 drag-out（拖出文件）逻辑不变。
  - 部署：侧车 md5 `e243a922b00940cf54f774a69e379643`、`fnos-drop.js` `a85a94d7fdefb65904e4537560cd8d24`、`helper.css` `ec5adbc2515af8eec9254bfc02a5444f`（`/vol3/@appcenter/wechat/…`，侧车已重启，6081 服务出来的 webroot md5 一致；`/api/oplog` 实测写入「设置 NAS 中转目录」ok:true 59ms）。
  - 注意：微信页面是已经打开的，**刷新一次微信页面（或重开客户端）**才看得到新页签 / 新 ⠿ 把手。

## v5.10.2（2026-12-18）

- **跟微信自己的「正在上传 NN%」**（用户 13:08：「微信是先在输入框放文件，按发送后显示正在上传」→ 选 A「补『正在上传』状态跟踪」）：
  - 侧车 `wxsidecar.py`：`_send_file()` 挂进输入框（staged）后起后台线程 `watch_wx_upload()`，约 1.2s 轮询 `chat_text()`，读微信消息列表里自报的上传行（`文件 进度: NN% <name> <大小> 上传中`）→ `set_job(stage='upload', pct=NN, msg='微信正在上传 NN%')`；进度行消失且消息气泡落地 → `stage='done' … '已发送：<name>（微信上传完成）'`；没落地 → `已交给微信上传，但没看到完成提示，请到微信里看一眼`；挂上后 300s 没按回车就静默退出，保持原「已放入输入框，按回车发送」。
  - webroot `fnos-drop.js`：新增 `watchWxUpload(name, cid, retry)`（1s 轮询 `/api/send/job`：`upload` → 卡片「微信正在上传 NN%」、`done` → 「已发送 ✓」、`fail` → 失败卡）；四条发送链路（桥 `xferEvent('send')`、`poll()`、`doSelfUpload()`、`sendOne()`）挂进输入框后都不再结束卡片、继续跟到发送完成；`poll()` 总时长 120s → 30 分钟。
  - 实测（真机 1086x576，文件传输助手，68.9MB PDF）：`POST /api/send` 9.1s 200（staged）→ 回车 → job 依次 `upload 16/35/47/58/72/83/97%` → 23.3s `done 已发送：2022年学府街东口站供热设施改迁送审资料.pdf（微信上传完成）`。
  - 部署：侧车 md5 `f31f5c319da87f1c2dec47586875295f`、`fnos-drop.js` md5 `87d0354bc7626de3d2ed3c7e4ad2b59a`（`/vol3/@appcenter/wechat/…`，侧车已重启，6082 `/api/send/job` ok）。

## v5.10.1（2026-12-18）

- **修「大文件发送失败但原因不明」**（用户 12:19 截图：结算资料扫描.zip 1.19 GB 上传成功、送进微信失败，客户端只说 502）：
  - 根因：微信硬上限 1 G —— >1G 的文件选进「选择文件」对话框回车后，微信弹一个自己的模态提示框（pelorus: `app_id=wechat`、`modal=True`、`title='wechat'`）「无法发送超过1G的文件」，整屏压住主窗，消息根本不发出去；旧代码既没提前判大小、也不认识这个弹框，只报「没能把文件挂进输入框（路径可能无效）」。
  - 新增 `WECHAT_MAX_FILE`（默认 1 GiB，`WX_WECHAT_MAX_FILE` 可覆盖）；`_send_file()` 开头按宿主机 `DESKTOP` 里的文件大小预检（注意 path 是给对话框敲的 `/config/Desktop/...`，大小要在宿主机取），超限立即 502 失败：`微信无法发送超过 1G 的文件（当前 1.12 GB），请压缩或分卷后再发`，不再去动对话框。
  - 新增 `wx_popup_ids()` / `dismiss_wx_popup()`：靠 pelorus 窗口列表认微信自己的模态弹框，用 `xdotool key Escape` 关掉（无障碍树里读不到弹框内容，只能这样）；`_send_file()` 开头、挂载失败、`open_send_dialog()` 重试前都先清一遍。
  - 挂载后判定：`发送` 按钮晚 1~2s 才可用（65MB PDF 实测）→ 改为 2.4s 轮询；期间若 `wx_popup_ids()` 出现，立刻关框并报「微信弹框提示无法发送（多半是文件超过 1G）」。
  - 实测（真机 1086x576，文件传输助手）：`POST /api/send?name=结算资料扫描.zip`（1,198,055,805 B）→ 0.0s 502 + 上述文案、无弹框；`POST /api/send?name=wxprobe.txt` → 200「已放入输入框，按回车发送」，回车后消息列表出现 `文件 wxprobe.txt 54B`。
  - 部署：侧车 md5 `411be800de716fcdb57e44036c8d1c9d`（`/vol3/@appcenter/wechat/sidecar/wxsidecar.py`），6082 `/health` ok。

## v5.10.0（2026-12-18）

- **修「发送还是有问题 / 微信工具栏按钮点不动」**（用户 m01330/m01337/m01352）：
  - 根因 1（按钮点不动）：自家 popup 清扫器（每 1.5s）把弹出的模态对话框（「选择文件」/「另存为」600x418、`_NET_WM_WINDOW_TYPE_DIALOG`）也 xdotool unmap 掉了 → X 模态抓取留在主窗上，微信整个窗口点不动。修：清扫器跳过 `*_DIALOG` 类型及 ≥480x320 的窗口，只清残留小 popup。
  - 根因 2（发送还是不行）：`dismiss_dialogs()` 盲发 Return/Escape 关对话框，在「选择文件」框里触发「文件未找到」模态框；改为优先用 pelorus 无障碍点对话框里的「取消」按钮。
  - 根因 3（填路径失败）：`send_fill_ref()` 里用 pelorus 点「打开」按钮不生效（+click 后对话框仍开）；实测输入进「文件名称」后 `xdotool key Return` 才确认路径；同时修掉 `'attached (' + used + ')'` 的 TypeError（used 是 tuple）。
  - 新增 `send_fill_ref()` / `send_pick_open()`（v5.10）：先 `look(dlg)` 找「文件名称：」输入框 ref → `type` 填路径 → `wait_path_filled` → 回车确认；失败再走 xclip 粘贴兜底。
  - `/api/bubbles`：消息区 list item 的 rect 是整行（x=221 起、首条 y=52），旧阈值 `r[0]<290 or r[1]<70` 把所有气泡都滤掉了（拖到本机/取图片视频全部失败）→ 改为 `r[0]<200 or r[1]<30`。
  - 实测（真机 1086x576，文件传输助手）：`POST /api/send?name=zz-测试3.txt` → steps `open send-file dialog → dialog 5 ref → attached (ref) → staged`，`ok:true`；回车后消息列表出现 `文件 zz-测试3.txt 17B`；`/api/bubbles` 返回 3 条文件气泡；点「发送表情」正常弹出面板（工具栏已恢复响应）。
  - 部署：侧车 `wxsidecar.py` md5 `4323b700d2d7eb88fa0247f81cde7de1`（`/vol3/@appcenter/wechat/sidecar/wxsidecar.py`），6082 `/health` ok。

## v5.9.0（2026-12-18）

- **修「在客户端粘贴/复制/拖拽文件到微信都报 502 发送失败」**（用户 m00797/m00799）：
  - 根因：`_send_file()` 用硬编码坐标（`WX_SEND_BTN_X=400`、`BTN_DY=32` → 1086x576 下 (400,544)）点微信工具栏「发送文件」，实际按钮在 ≈(322,544)；点击落空 → `wait_dialog(6)` 超时 → `job fail 没能打开选择文件对话框` → `/api/send` 回 502。
  - 修：新增 `wx_btn_ref()`（在 pelorus 无障碍树里找 `button "发送文件"` 的 ref，排除 `[no position]` / disabled）、`pelorus_click_ref()`、`open_send_dialog()`；`_send_file` 首次与重试都走 `open_send_dialog`（先 ref 点击，找不到 ref 或没弹出再退回旧坐标点击）。
  - 修：`fill_path()` 不再把 pelorus 窗口号当 X11 id 传给 `wmctrl -i -a`（空操作），改用 `look(dlg)` 把「选择文件」对话框提到前台。
  - 修：`/api/send` 失败回执补 `reason`（= `job.msg`），客户端据此显示真实原因，不再误报「微信容器未运行（HTTP 502）」。
  - 实测（真机 1086x576，文件传输助手）：`POST /api/send?name=wxfix-test.txt` → `open send-file dialog → dialog 3 paste → attached (paste) → staged`，10.8s，`ok:true`；回车后消息列表出现 `文件 wxfix-test.txt 12B`，输入框清空、发送按钮回 disabled。
  - 部署：侧车 md5 `eb7894b54bb67351110834648bfaeaf7`（`/vol3/@appcenter/wechat/sidecar/wxsidecar.py`），6082 `/health` ok。

## v5.5.4（2026-12-11）

- 抓屏脚本（wx_span / wx_menuclick）改为**动态读 xrandr 分辨率**并删除旧 raw 文件：客户端窗口尺寸变化后（如 1088x592）原来命中的是**上一帧残留文件**，导致像素差分恒为 0（右键「菜单没弹」的假象）。现在按实际分辨率抓屏、校验文件字节数。
- 媒体另存为落盘改用**纯 ASCII 唯一临时名**（wxdl-<ms><ext>），成功后改回微信原名：修复 pelorus type 打中文丢字导致的文件名残缺，以及 outbox 同名文件造成的「nothing landed」假失败。
- 新增 `stuck_close()`：检测卡住的「另存为」/覆盖确认框（AT-SPI `alert` + 「已存在」文本），优先用 pelorus 引用点「取消/否」，再退回 a11y 坐标点击；每次拖拽取文件前先清场。
- 覆盖确认框自动点「是」，不再把对话框留在屏幕上挡住房微信（今天 16:2x 的「右键无反应」就是被自家残留对话框挡住主窗造成的）。
- 部署件 md5：`wxsidecar.py` 见日志。

## v5.5.3（2026-12-10）
- 新增遗留 popup 清扫器（每 1.5s 扫 xdotool 可见 wechat 小窗，鼠标不在其上 2s 后 unmap，消除「搜索框残影」）；/api/popup/status 暴露统计
- /api/bubbles 增加 dbg 诊断字段

## v5.5.2（2026-12-10）

- **修「画面残帧（stale tile）」永不恢复**：用户截图里会话列表某一行被替换成顶部搜索框的旧像素，经 AT-SPI 会话坐标与客户端画面逐行比对确认是 Selkies 视频流残帧，不是真实控件。
- 根因：`selkies --keyframe-interval` 默认 0 = GOP 无限，只在解码错误时发关键帧，画面一旦错位就永远不自愈（只能 Ctrl+R / 改窗口尺寸 / 重连）。
- 修法：`cmd/main` 的 `docker run` 增加 `-e SELKIES_KEYFRAME_INTERVAL=2`（每 2 秒一个恢复关键帧），容器已重建生效（`/proc/<selkies>/environ` 已见该变量）。

## v5.5.1（2026-12-09）

- 修侧车「微信右键 → 另存为」在真机上不稳定：改为**像素差分驱动的右键点击器**（容器内脚本 wx_menuclick.py），
  点一下没反应就重点，直到画面真的变化才去读 a11y 菜单（WeChat 会吞掉 Escape 之后的第一下右键）。
- 补上缺失的 `MEDIA_SPAN_PY`（图片/视频气泡里「真正有画」的横向范围检测），修复 `media_points`
  报 NameError 导致只能盲点整行的问题；媒体候选点改为「画面中心」优先。
- 修 `bubble_save` 解析菜单项坐标时的 `KeyError('x')`（a11y 菜单项给的是 `rect`）。
- 实测（文件传输助手）：图片气泡 → 另存为 → outbox 落盘成功，两次连续调用均通过（~20–27s/次）。

## v5.5.0（2026-12-09）

- /api/bubble/drag：图片/视频气泡取原文件（微信右键「另存为」→ AT-SPI 定位菜单项 → pelorus 填路径保存），返回 {ok,name,size,path}，只写 SAVE['last'] 不进 dlq。
- 新增快速菜单读取脚本 /tmp/atspi_menu.py（只扫 popup menu，约 130ms，替代 1.7s 全树扫描）与媒体像素范围脚本 /tmp/wx_span.py（列方差找图片真实横向范围），都做 md5 校验自动重装。
- 候选点击点：先给调用方坐标，再按图片真实范围撒点，右键后重试读菜单（a11y 注册有延迟）。
- save_handle 修复 outbox 已有同名文件时「never landed」的 before 集合 bug；拖拽模式结果不进 pending。
- 前端 v5.5.0：拖拽手势发出后抑制指针事件 + 合成 pointerup。

## v5.4.8（2026-12-09）

### 修：远端「另存为…」接管彻底走无障碍（pelorus/AT-SPI），不再盲发按键

- 旧实现（v5.4.7）把 pelorus 的窗口号当 X11 窗口 id 传给 `wmctrl -i -a`，聚焦失败后盲发 `ctrl+v`+`Return`：
  路径被粘进微信聊天框并回车发出（15:49 曾误发给好友一行 `/config/relay/outbox/`）。盲发路径已彻底删除。
- `wxsidecar.py` 新增/改写：`save_look_refs()` 解析 `look` 文本、`save_pick_field()` 打分选文件名框
  （含「文件名称」+10、含 `="值"` +5、role 为 entry/edit +3，阈值 5）、`save_suggest_name()` 优先取 `="..."`
  保留扩展名、`save_pick_button()` 只选「保存」（排除「另存为」「取消」）、`save_pick_confirm()` 处理覆盖确认框、
  `save_handle()` 走 `type({ref})→click({ref})`，ref 过期（`Reference ... from an earlier look`）自动重新
  look→重新解析→重填→重点，保存前 `rm -f` 同名旧文件，落盘判定为两次 `stat` 大小一致。
- 实测（真对话框）：`[e145] text "文件名称：" ="单位-WB4.url"` → type 绝对路径 → click `[e146] 保存` →
  67 字节文件落 `/config/relay/outbox`（内容与源一致）→ 客户端 `save.dlq` 16:03:35 → 本机保存对话框 →
  `save.dlq-done ok:true` 16:03:45 → 侧车 `save: done` 清理 outbox，全链路 17 秒。
- 部署：侧车 md5 `6320ad12e04ef024af510581580a3e9e`（`/vol3/@appcenter/wechat/sidecar/wxsidecar.py`，由常驻容器
  `wxpad-sidecar` 运行），6082/6084 正常，`save_watch: start`。

## v5.4.7（2026-12-09）

- **侧车新增「远端另存为」接管**：`save_watch()` 常驻线程用 pelorus 无障碍树发现微信的「另存为/保存」对话框（Qt 自绘无子窗口，靠 X11 探针已确认可发现），自动把保存路径改成 `/config/relay/outbox/` 并回车，文件落 NAS 后进入导出队列。
- 新接口：`GET /api/dlq`（队列）、`GET /api/dlq/file?id=`（流式下载，1MB 一片）、`POST /api/dlq/done`（处理后清 outbox 副本）。
- 侧车改为跑在常驻容器 `wxpad-sidecar` 里（cgroup 持久，不再随临时容器退出被清理）。

## v5.4.5（2026-12-09）

## v5.4.6 — 2026-12-09

- 助手面板「传输历史」顶部新增 **本机文件** 列表（读 Windows 本机中转目录，默认 `下载\微信助手`）：
  - 行可**直接拖到桌面 / 资源管理器**（走 Electron `startDrag`，真实文件拖放，落位即复制）；
  - **双击**用本机关联程序打开（Word/Excel/图片查看器等）；
  - **右键**弹本机菜单：打开 / 另存为…（弹本机 `showSaveDialog`，带进度）/ 在资源管理器中显示 / 复制本机路径；
  - 面板每次打开与切到「传输历史」都会自动刷新，另有「⟳ 刷新本机文件」按钮。
- 说明：微信窗内右键的「另存为」属于远端 Linux 微信自己的菜单，只能在容器内弹对话框；要存到本机请用本列表的右键菜单或 Alt+右键的「另存为…」。

- 新增常驻「📋」悬浮球：单击 = 把本机剪贴板（文件 / 截图 / 文字）直接送进微信输入框（仍按回车才发送），拖动 = 挪位置（位置与 💬 球各自记忆）。解决客户端改键后「复制粘贴发文件」没入口的问题。
- 悬浮球拖拽逻辑泛化成 (`el, key, ratio, onClick`)，两个球互不影响；`📋` 球默认在右侧 52% 高度，避开发送键。
- 面板外点收起时把 📋 球也视为面板自身点击，不会误收起。
- webroot 版本号 ?v=5.4.5。

## v5.4.4 — 2026-12-09

- **修复：微信窗内右键时「我们的菜单」和「微信自己的菜单」叠在一起**（用户截图实测）。
- 客户端（fnos-desktop）：右键默认完全让给微信自己的菜单；只有 **按住 Alt（或 Ctrl+Shift）再右键** 才弹我们的菜单。
- Web 端（vm/webroot/fnos-drop.js）：微信助手面板「中转设置」页新增**本机剪贴板快捷操作**——「粘贴（自动识别）」「从微信同步到本机」「打开本机中转目录」，原来的右键功能一个不少。

## v5.4.3 — 2026-12-09

- **修复：底栏图标「看着在这儿、点着在那儿」的坐标错位**（用户实测：要往窗口下沿外多压 34px 才中）。
- 根因：Selkies 输入层把点击换算成远端坐标时用的是缓存的布局参数（`m.ecY=34 / m.frameH=634`），而实际容器高度已被 34px 头部栏压到 601；布局变化后 `m` 不重算，于是每次点击都整体少算 34px，越靠底栏越明显。用户把窗口拉动一下（触发 resize 重算）即恢复正常，反证成立。
- 修复：`vm/webroot/fnos-drop.js` 新增**输入映射自愈** `__wxSyncInput()`——对比 `#overlayInput` 当前 rect 与 Selkies 缓存 `m`，不一致即调 `webrtcInput._windowMath()` 重算；触发点：窗口 resize、ResizeObserver（overlayInput + #app）、visibilitychange、每秒轮询（前 150 秒）、以及每次 pointerdown/pointermove/wheel/touchstart（180ms 节流）、首屏 1.2s/5s 兜底。
- 诊断：`__wxDiagSend` 拆 geo / dom / body 三包上报到侧车 `/api/clip/probe`（绕过日志 600 字符截断），`?diag=1` 才记录每次点击坐标。

## 5.4.2 (2026-12-09)

修复「微信窗口底部工具条（表情/文件/截图/语音/发送）有时候按不动」：

- **助手面板不再压住底栏**：`.wxh-panel` 由 `top:12/bottom:12/宽 min(380px,92vw)` 改为 `top:12/bottom:96/宽 min(352px,74vw)`，
  面板打开时底部工具条整行仍可点击（headless 实测：面板开时「发送」位置命中 `#send`）。
- **进度卡片穿透点击**：`#wxh-prog-stack bottom:72px→118px`；`.wxh-card` 改 `pointer-events:none`，
  仅 `.wxh-card-title`（可拖出文件）与 `.wxh-card-actions`（重试）接收指针事件，卡片压到哪都点得动底层画面。
- **面板开着点别处自动收起**：document 捕获阶段 `pointerdown`，目标不在面板/悬浮球内即收起；`Escape` 也可关。
- **悬浮球层级提到面板之上**（z-index 2147483003→2147483006），面板开着还能点球。
- **拖拽蒙层看门狗**：`dragenter/dragover` 每次 arm 1.5s 定时，无新事件自动隐藏蒙层，避免拖到别的窗口后残留发暗/挡视线。

验证：本地 harness（chromium headless + elementFromPoint 打点）复测卡片本体穿透、标题可拖、面板开时发送键可点、点外部与 Esc 收起；
NAS `/vol3/@appcenter/wechat/vm/webroot` 与容器 `/opt/webroot` 三处 md5 一致（fnos-drop.js 1e5676bb…、helper.css 6f2b24fa…），未重启容器（不打断已登录微信）。

## v5.4.1（2026-12-09，微信助手悬浮球可拖动，不再压住发送按钮）

用户 m16833 附图反馈：「微信助手的悬浮球搞成可移动的，现在压住了发送按钮」（截图里悬浮球正好盖住聊天窗右下角的发送键）。

- **悬浮球（网页内 `.wxh-fab`）改为可拖拽**：`pointerdown/move/up` + `setPointerCapture`，位移 ≥5px 才算拖动，否则按点击处理（开合助手面板），不会出现"想拖结果打开了面板"。
- **位置记忆**：拖完把 `{x,y}` 存 `localStorage['wxh-fab-pos']`，下次进页面自动恢复。
- **默认位置避开发送键**：从右下角 `right:16px / bottom:16px` 改为右侧偏上（`x = 视宽-60, y = 视高×0.38`），首次使用就不压发送按钮。
- **边界钳制**：拖动与 `window.resize` 时都被限制在视口内（留 4px 边距），拖不出屏幕。
- `helper.css` 补 `touch-action:none; cursor:grab` 与拖拽态 `.wxh-fab-dragging`（抓手光标 + 更亮的阴影）。
- 部署：只同步 webroot（`deploy-webroot-only.sh`），**不重启容器**，避免打断已登录的微信会话；容器内 `/opt/webroot/fnos-drop.js` md5 `58782bb747be5e590c52f4dd074bb250`、`helper.css` md5 `226480af823fdd387751fdd525adf95b` 与仓库一致。

## v5.3.0（2026-12-04，微信收到的文件自动落到本机：下行文件桥）

用户问「为什么飞牛版微信做不到微信文件直接保存到本地电脑，中间缺一个桥，你能写一个桥吗，可以适当的逆向」。

- **根因：桥缺在服务端一半**。客户端 `fnos-desktop/wechat-bridge.js` 早就有下行通道：`start()` 里每 2 秒 `pollHandoff()` → `GET /api/handoff` → 逐个 `GET /api/handoff/file?id=` 存到 `%USERPROFILE%\Downloads\微信助手` → `shell.openPath` 打开。但侧车 `/api/handoff` 一直是空桩（恒返回空 items）、`/api/handoff/file` 恒 404 → 下行从来没通过。
- **侧车实现**（`app/sidecar/wxsidecar.py`）：每 3 秒扫 `xwechat_files/<acct>/msg/file/<YYYY-MM>/`（宿主 0700 读不到时自动降级 `docker exec find -mindepth 5 -maxdepth 5`）；过滤零字节/临时后缀/>512MB/启动前旧文件/正在写的文件；按路径去重；`/api/handoff` 返回待下载条目（隐藏 path）；`/api/handoff/file?id=` 下发字节并带 `Content-Disposition: attachment; filename*=UTF-8''…`，**先发后出队**（客户端可重试）。
- **回声抑制**：自己发出去的文件也落在同一个目录 → `POST /api/upload` 时记名字+大小，30 分钟内同名的入队直接跳过，避免「刚发出去的文件又被当收到推回来」。
- **客户端改为通知式落地**：`wechat-bridge.js` 新增 `notifySaved(name, dst)`，收到文件先弹系统通知（点通知在资源管理器里定位），不再每个文件都自动 `openPath` 弹程序窗口；无通知能力时退回原行为。
- 实测（NAS 侧）：造 `msg/file/2026-12/接收测试-桥.txt` → 8 秒内入队 → 下载字节正确（UTF-8 中文无损）→ 出队；去重生效。真机（家里机）：`下行桥-测试.xlsx` 20 B 落在 `C:\Users\Administrator\Downloads\微信助手\`，侧车日志 `handoff: delivered 下行桥-测试.xlsx (20 bytes)`。
## v5.2.4（2026-12-02，修「粘贴成功但弹假报错、发送按钮点不动」）

用户实测 5.2.3：本机复制文件 → Ctrl+V 能挂进输入框了，但同时弹出「没读到剪贴板里的文件」兜底卡片，且微信的「发送」按钮点了没反应。

- **删掉网页侧的粘贴兜底流程**：5.2.1/5.2.2 留下的 `#fnosPasteSink` 隐藏可编辑元素 + keydown/paste 监听 + 「没读到剪贴板里的文件」提示全部移除。现在 Ctrl+V 完全由客户端 preload 负责，页面不再抢焦点、不再误报。
- **根因认定**：兜底卡片出现是因为页面仍在等一个**永远等不到的 paste 事件**（文件已由 preload 直接走 `wechat:drop` 上传），属于误报；而页面在 Ctrl+V 时把焦点挪走，会让 Selkies 的输入通道表现异常。
- **侧车挂附件更稳**（`wxsidecar.py`）：新增 `wait_path_filled()` 读对话框无障碍树确认「文件名称」里真写进了路径；`fill_path(path, mode, dlg)` 先把焦点 `wmctrl -i -a` 给对话框再粘，避免 ctrl+v 落到微信输入框变成一行路径文本（用户 5.2.0 时就遇到过）；`chat_text()` 在窗口 id 变化时重取一次，消掉「当前没有打开的会话」的误判。
- 版本：manifest 5.2.4、`index.html` 引用 `fnos-drop.js?v=5.2.4`、侧车 `server_version = wxsidecar/5.2.4`。
- 实测：侧车 `POST /api/send?name=clicktest.txt` → `click 400,640 → dialog 6 paste → attached (paste) → staged`；随后点微信绿色「发送」按钮（1148x672 下坐标 1103,640）→ 消息列表出现 `文件 clicktest.txt 41B`，输入框清空、发送按钮回 disabled。证明「点发送」本身是好的。
- 运维结论：**`docker restart wechat-lx` 会让已打开的网页输入通道失效**（用户侧表现为画面还停在旧帧、拖拽/粘贴还能用、但点微信里的按钮没反应），遇到这种情况刷新网页即可。热更新前端/侧车不要再重启容器。
## v5.2.3（2026-12-02，Ctrl+V 真正打通：改由客户端 preload 读系统剪贴板）

5.2.1/5.2.2 都在页面里找 paste 事件，真机探针证明**浏览器根本不派发**：Selkies 页面对 keydown 做了处理，Electron 里 `navigator.clipboard` 也拿不到文件。改为在客户端进程里读。

- 客户端 `preload.js`（`--fnos-wechat` 窗口）新增 Ctrl/Cmd+V 捕获监听：读到剪贴板文件就直接 `ipcRenderer.send('wechat:drop', paths)`，走已有的 `wechat-bridge` 上传→挂附件链路（与拖拽完全同一条）。
- 读文件改走 PowerShell：`Get-Clipboard -Format FileDropList`，**每条路径用 Base64(UTF-8) 回传**再在渲染进程解码——避免 GBK/UTF-8 混用把中文名变成 `-.txt`（实测第一版就是这么丢的）。
- `require('electron').clipboard` 在这套 preload 里是 **undefined**（`hasEclip:false`），所以不再依赖它；`child_process` 惰性 require，失败也不影响监听安装。
- 只 `preventDefault` 不 `stopImmediatePropagation`：Cmd/Ctrl+V 仍然转发给远端，文字粘贴行为与之前一致（Selkies 本身没有「本地文本→远端」的同步，所以此前也粘不进文字）。
- 前端新增「外部任务看板」：每 1.2 秒轮询 `/api/send/job`，客户端 preload 发起的粘贴也会弹进度卡片（上传 → 正在送入微信 → 已放入输入框，按回车发送）。
- 实测（家里机真机，计划任务模拟 Ctrl+V）：`clip-ps n=1 names=C:\Users\Public\剪贴板测试-中文名.txt` → `drop.files count:1` → 侧车 `job upload 已收到 剪贴板测试-中文名.txt（53 字节）` → `job done 已放入输入框，按回车发送`，微信侧未自动发送。
## v5.2.2（2026-12-02，修「复制文件 → Ctrl+V 粘贴」在微信页面上收不到事件）

用户实测 5.2.1 的 Ctrl+V 无效（截图里输入框只多了一行路径文字）。

- 根因：Chrome/Electron **只在可编辑元素上派发带文件的 `paste` 事件**；Selkies 页面焦点在 canvas 上，所以 `window` 上的 paste 监听永远等不到事件，Ctrl+V 被原样转发给远端 → 视觉上什么都没发生。
- 修法：`fnos-drop.js` 加隐藏`contenteditable`接收器 `#fnosPasteSink`（2x2px、透明、z-index:-1）。按下 Ctrl+V 时把焦点临时切过去，让浏览器把剪贴板内容粘到它身上；`paste` 事件走同一套处理（有文件 → `preventDefault` + 上传→挂进输入框；无文件 → 立即还原焦点，文字粘贴照旧交给微信）。
- 兜底提示：按下 Ctrl+V 后 800ms 内没收到 paste 事件，弹卡片「没读到剪贴板里的文件」+ 按钮「选择电脑上的文件」（走既有 picker 管线）。
- 诊断：新增 `POST /api/clip/probe`，前端把 `keydown` / `paste`（文件数、types、文本前 120 字）/ `no-paste` 三种探针写进侧车日志，便于按用户实际操作定位。
- 已验证：headless chromium 里真实 `keydown`（`{key:'v',ctrlKey:true}`）能创建并聚焦接收器；CDP 合成按键无法驱动原生粘贴，故端到端仍需真机验证。

## v5.2.1（2026-12-02，在本机复制文件 → 微信输入框 Ctrl+V 直接粘贴发送）

用户 m14936：点「发送文件」好用了，接下来要「本地电脑复制文件，Linux 微信对话框粘贴发送，也显示进度条」。

- 前端 `fnos-drop.js` 新增 `paste` 捕获监听（window 捕获阶段，`preventDefault + stopPropagation`）：从 `clipboardData.files` 或 `items` 里 `kind==='file'` 的条目取出文件，直接复用手选/拖拽那条管线——`cancel 远端框 → upload（带百分比）→ send（挂进输入框）`，多选排队。
- 纯文本/图片粘贴不受影响（没有文件就 `return`，交给微信自己处理）；卡片先提示「已从剪贴板读取 N 个文件」，再进入上传进度。
- **验证方式（隔离，不碰用户正在用的微信）**：headless chromium 加载测试页（`http://127.0.0.2:7099`，脚本推导出的 API 指向 127.0.0.2:6084 → 无人监听），用 CDP 构造 `new ClipboardEvent('paste',{clipboardData: DataTransfer})` 并塞入 `File('剪贴板测试-中文.txt')`：
  - `defaultPrevented === true`、`window.__fnosDropLoaded === true` → 事件确实被接管；
  - 卡片按预期走到「正在上传到 NAS」→（对假地址）「上传失败 无法连接 NAS」→ 证明后续链路就是既有的 upload→send 管线。
- 真实环境里 upload→send 链路今天已被用户实测两次（点「发送文件」选 `wechat-5.2.0-x86.fpk`、拖 `满意度调查表.jpg`，job 都到 `attached (paste) → staged`），故未再对生产会话做粘贴压测。

## v5.2.0（2026-12-02，微信里点「发送文件」直接弹本机资源管理器）

用户 m14880：拖拽已经好用了，但点微信工具栏里的「发送文件」时，弹出的是容器里的 Linux 文件框（只看得见 /config/Desktop），希望能直接调起本地电脑的资源管理器，选完显示进度条。

- **侧车新增对话框看护**（`pick_watch()` 线程，1 秒一轮）：微信弹出「选择文件 / 打开 / Select」窗口时置 `PICK.pending` 并把 job 阶段写成 `pick`；对话框关掉 3 秒后自动清状态。`PICK.sending` 在 `send_file()` 执行期间置位，避免自己开对话框时误触发。
- **新接口**：`GET /api/pick` → `{pending, age, dialogs}`；`POST /api/pick/cancel` → 先关掉远端那个文件框再返回（否则它会挡住微信）。
- **前端 `fnos-drop.js`**：每 1.5 秒轮询 `/api/pick`，一旦 pending 立刻弹卡片「微信正在发送文件」并尝试 `input.click()`（用户刚点过微信按钮，通常还在浏览器激活窗口内，能直接弹出系统选择框）；若被浏览器拦下，卡片上还有「选择电脑上的文件」按钮兜底，另给「用微信里的对话框」关闭卡片。
- 选完文件后：`POST /api/pick/cancel` 关掉远端框 → 逐个 `POST /api/upload`（带上传百分比）→ `POST /api/send`（挂进输入框）→ 卡片显示「已放入输入框，按回车发送」。支持多选，逐个排队。
- **实测**：容器内点工具栏 → `/api/pick` 1 秒内 `pending: true, dialogs: 1`，无障碍树出现 `#32 "选择文件" 608x452`；`cancel` 后对话框关闭（`closed: true`）；上传→发送全链跑通（`click 400,610 → dialog 33 paste → attached → staged`）。
- 侧车 `server_version` 5.2.0。

## v5.1.3（2026-12-02，修「文件未找到」：中文文件名丢字 + 挂附件判定）

用户 m14587 附图：拖 `小店二安装明细.xls` 进微信，「选择文件」框里路径变成 `/config/Desktop/小店二安明细.xls`，弹「文件未找到」。

- **根因**：侧车用 `xdotool type` 逐字敲路径，中文会丢字（少一个「装」）。ASCII 文件名从来不出问题。
- **修法**：`fill_path()` 默认改走**剪贴板粘贴**——`printf %s <路径> | xclip -selection clipboard` → `ctrl+a` → `ctrl+v`，不再需要 `ctrl+l`（那会抢焦点）；无 xclip 时降级 `xdotool type --delay 150`（原来 25ms 更易丢字）。
- **第二个 bug**：待发附件不进无障碍文本树，旧校验 `after.count(name) > before.count(name)` 恒为假 → 永远记 `staged (unverified)`，且失败重试会重复挂附件（实测一次拖拽挂出 3 个）。改用「发送按钮状态」判据：空输入是 `button "发送" [disabled]`，挂了附件后 `disabled` 消失；按钮不存在 = 没打开会话。
- **重试收口**：最多两轮（paste → type），只在「对话框还开着」或「对话框关了但发送按钮仍禁用」时重试，避免重复附件。
- `wx_win()` 改用 xdotool 枚举（`wmctrl -lG` 在 dock 被 unmap 后会 **段错误 rc=139**）。
- fitwin.sh 同步重写：窗口枚举全部走 xdotool，dock 匹配放宽到 `*panel*|*面板*`；`wmctrl` 只用于 `-i -r -b` / `-i -a`（不列举，不受段错误影响）。
- 实测：`签证--更新-一次网更换坞城南路支干线（龙兴街-晋阳街）-改造10.23.docx`（超长中文名）挂附件一轮成功，回车后消息列表恰好一条；`二次测试-中文.docx` 同样一次一条。

## v5.1.1（2026-12-02，拖文件只挂进输入框，不自动发送）

用户 m14534：「不要自动发送，我按回车或者点击发送才能真正发送出去」。

- 侧车 `send_file()` 去掉第二个回车（原来填完路径回车挂附件后又按一次回车直接发出）。现在流程到「文件已挂到输入框」就结束：激活微信窗口 → 点工具栏「发送文件」→ Ctrl+L 填 `/config/Desktop/<name>` → 回车把文件挂进输入框 → `wmctrl -i -a` 把焦点交回聊天输入框 → 回读无障碍树确认文件名已出现（step=`staged`）。由用户自己按回车或点「发送」。
- 保留自动发送能力但默认关闭：环境变量 `WX_AUTO_SEND=1`（`cmd/main` 会从宿主同名环境变量透传），值为 1/true/yes/on 时恢复旧行为（末尾再按一次回车并校验消息列表）。发送按钮坐标也改成可调：`WX_SEND_BTN_X`（默认 400）、`WX_SEND_BTN_DY`（默认 32）。
- 前端 `fnos-drop.js`：完成态文案由「已发送 ✓」改为「已放入输入框，按回车发送」，副标题提示「微信里按回车或点「发送」」，卡片停留 9 秒（原 2.6 秒）；拖拽蒙层文案改为「文件会先传到 NAS，再挂进当前会话；发送由你按回车确认」。`index.html` 的脚本引用加 `?v=5.1.1` 破缓存。
- 侧车 `server_version` 5.1.1。
## v5.1.0（2026-12-02，拖文件直发微信：进度卡片 + 侧车真发）

- **网页侧注入**：Selkies 前端整站抓到 `app/vm/webroot`（12 个文件 2.0MB），`index.html` 末尾注入 `fnos-drop.js`；`cmd/main` 的 docker run 增加 `-e SELKIES_WEB_ROOT=/opt/webroot` 与 `-v $APPDEST/vm/webroot:/opt/webroot:ro`。容器日志出现 `Serving the web client from web_root /opt/webroot` 即为生效。
- **fnos-drop.js**（143 行）：拖文件进页面 → 全屏蒙层「松手，发送到微信」→ 右下角进度卡片（正在交给客户端… → 正在打开发送文件对话框 → 已发送 ✓ / 失败带原因）；上传/发送优先交给飞牛客户端（preload 的 `wechat:drop`），不 `stopPropagation`；2.5 秒内 `/api/send/job` 没有新进度就自己走 `POST /api/upload?path=/`（XHR 出百分比）再 `POST /api/send?name=`，所以在纯浏览器里也能用；暴露 `window.__fnosDropTest(file)` 供自动化测试。
- **实机验证（headless chromium + CDP，页面 https://127.0.0.1:6081/）**：`window.__fnosDropLoaded === true`、`document.scripts` 含 `https://…/fnos-drop.js`；触发 `__fnosDropTest(new File(...))` 后卡片依次显示「正在交给客户端…」→「正在打开发送文件对话框」，文件真的落到 `/config/Desktop/browser-drop.txt`（28 字节）。
- 回归：logged-in 状态下整链（upload→send）此前实测 6.5 秒成功（v5.1 侧车）；登录页状态下 `send` 会按预期返回「没能打开选择文件对话框（微信可能不在前台）」。


- 侧车重写 `app/sidecar/wxsidecar.py`（v5.1）：新增 `POST /api/upload`（multipart 或裸 body，落 `/config/Desktop`，失败回退 docker cp + chmod/chown 1000:1000）、`POST /api/send?name=`（激活微信窗 → 点工具栏「发送文件」(x=WX_SEND_BTN_X 默认 400, y=h-WX_SEND_BTN_DY 默认 32) → Ctrl+L 填 `/config/Desktop/<name>` → 回车挂附件 → 回车发送 → 回读 a11y 消息列表校验）、`GET /api/send/job`（阶段/百分比/步骤）、`GET /api/drop/job` 别名；所有响应带 CORS 头；端口 6082 HTTP + 6084 HTTPS（自签证书 openssl 生成在 WX_RUN_DIR）。
- 实测：`curl -F file=@dsh-drop.txt /api/upload?path=/` → `{"ok":true,"name":"dsh-drop.txt","size":21}`；`/api/send?name=dsh-drop.txt` → 6.5 秒，job steps = upload→start→win 0x01000011 1148x672+0+0→click 400,640→dialog 22→attached→verified in message list。
- 飞牛客户端 5.3.29 自带拖放：preload.js（`--fnos-wechat`）接管 drop → IPC `wechat:drop` → wechat-bridge.js `sendFiles()` → `POST /api/upload?path=/`（multipart 字段 `file`）+ `POST /api/send?name=`。契约与本次实现一致。
## v5.0.3（2026-12-02，修「页面点不动」+ 铺满改法）

- **根因**：5.0.2 用 `_NET_WM_STATE_FULLSCREEN` 铺满，微信自己弹出的模态子窗口（「选择文件」600x418）会被压在顶层全屏窗**下面**（`_NET_WM_STATE_HIDDEN`、不在 `_NET_CLIENT_LIST_STACKING` 里）——看得见主界面却什么都点不动，因为模态框在拦输入。
- **改法**：`vm/fitwin.sh` 不再用全屏。每 2 秒：① 把 Selkies 底部 dock（`selkies-desktop panel`，52px strut 会把 workarea 压成 1148x620）`xdotool windowunmap` 掉，workarea 恢复 1148x672；② 微信窗口若有 FULLSCREEN 先移除，再 `wmctrl -b add,maximized_vert,maximized_horz` → 1148x672 满屏且**无标题栏**；③ 兜底：class=wechat 的非主窗若处于 HIDDEN 就 `wmctrl -i -a` 唤醒。
- 实测：`_NET_WORKAREA = 0,0,1148,672`、`wmctrl -lG` 微信 0 0 1148 672；点会话项选中态正常切换；点「朋友圈」子窗口能正常浮到最上层（`0x10000a7` 在 stacking 末尾）。
## v5.0.2（2026-12-02，微信窗口默认铺满）

用户 m14039「要默认铺满」。

**根因**：Selkies 桌面底部 dock（`selkies-desktop panel`，`_NET_WM_STRUT` 52px）压缩了 workarea 到 1148x620，Openbox 因此不让微信窗口超过这个尺寸；`wmctrl -b add,maximized_*` 与 `xdotool windowsize` 都无效（Qt 窗口有 min/max 提示）。

**做法**：给微信窗口加 `_NET_WM_STATE_FULLSCREEN`（`wmctrl -i -r <wid> -b add,fullscreen`）→ 1148x672，正好盖住 dock；新增容器内守护 `vm/fitwin.sh`（每 2 秒用 `wmctrl -lG` 找标题为 微信/WeChat 的窗口，缺 FULLSCREEN 就补上），由 `cmd/main` 的 `start_fit()` 在端口就绪后 `docker exec -d` 拉起，随窗口重建/分辨率变化自动复位。

验证：`wmctrl -lG` → `0x01000011 0 0 0 1148 672 … 微信`；截图底部像素已从桌面壁纸变为微信窗口底色；守护日志只有一次 `fullscreen`，无重复刷屏。
## v5.0.1（2026-12-02，修「装了但服务从不启动」）

**根因**：`cmd/main status` 恒返回 0。飞牛应用中心的 ctl 约定是 `status` **运行中退出 0、未运行退出 3**；返回 0 被当作「已在运行」，于是启用后只反复调 status、从不调 `start`，向导页（6080）永远起不来。日志表现为 `info.log` 里只有一串 `main invoked: arg=status`、端口全 down。

**修复**：
1. `do_status` 改为按 `docker inspect .State.Running` 或端口存活判定，运行中 `return 0`，否则 `return 3`。
2. `case` 里补 `status) do_status; RC=$? ;;`（原来没接 `$?`，`exit ${RC}` 被 RC=0 覆盖）。
3. `status` 调用不再打印整行环境变量，避免 `info.log` 被 30 秒一次的心跳刷爆。

验证：`bash -x cmd/main status` 追踪到 `state: stopped` → `return 3` → `exit 3`；对照 Lucky / trim.docs 的官方 main 均为同一约定（注释原文：exit 0 if running, exit 3 if not running）。
# 变更记录 · 飞牛版微信（wechat-lx）

## v5.0.0（2026-12-02，瘦身包 + 首次安装向导）

包体积 267KB（不含镜像与安装包），镜像与微信安装包在首次启用时由向导按需获取。

### 首次启动向导（app/vm/setup.py）
- 访问 http://飞牛IP:6080/ 即是向导页：①准备底座（wechat-selkies 约 1.2GB，分块多线程从 ghcr 拉取）②Linux 版微信安装包（在线下载官方 deb 约 221MB，或导入本地 .deb）③安装并启动。
- 下载/导入完成后点「开始安装并启动微信」：`docker build` 把 deb 装进底座生成 `fn-wechat-lx:5.0.0`，校验 `/usr/bin/wechat` 存在后自动写 `.setup_done` 并拉起微信。
- 支持「跳过，用底座自带的微信」（底座镜像内已含 4.1.13.29）。
- 进度条 + 日志尾巴实时刷新（1.5 秒轮询 /api/status）；上传支持进度显示，流式落盘不占内存。

### 运行侧（cmd/main）
- 端口布局：PORT=画面入口（默认 6080，HTTP 跳板 302 到 HTTPS）；PORT+1=Selkies HTTPS；PORT+2=侧车（客户端 wechat-bridge 约定的 6082）；PORT+3=容器 3000 裸 HTTP（给程序调 pelorus 无障碍接口）。
- 免登录：启动前从镜像取 `/wechat-container-start`，把 `export SELKIES_ENABLE_BASIC_AUTH=true` 改成可被环境变量覆盖，再以只读挂载覆盖，网页不再弹 Authorization Required。
- 数据目录（默认 /vol3/@appdata/wechat/data）映射到容器 /config，登录态与聊天记录都在里面；启动时自动修正属主为 1000:1000。
- 看护（app/vm/watch.sh）：每 30 秒检查容器状态、无障碍接口、跳板，异常且超过 300 秒冷却则重启服务。
- 侧车（app/sidecar/wxsidecar.py）：6082 提供 /health、窗口恢复、无障碍接口透传；文件收发与剪贴板转接留待后续版本（本版发文件用网页侧栏「文件」面板）。

### 实测（本机 NAS，2026-12-02）
- 空环境向导：底座跳过（已存在）→ 官方 deb 下载 221MB 约 13 秒 → docker build 22 秒 → 校验 `Package: wechat install ok installed`、`/usr/bin/wechat -> /opt/wechat/wechat` → 自动启动容器 healthy → 6080 跳板 302、6082 侧车 health、6083/6093 pelorus desktop 里出现 `wechat/微信` 窗口。
- 真实环境首次拉底座镜像的耗时按本机实测为：1.22GB 分块 6 线程约 2 分钟（ghcr.chenby.cn + 官方 token）。

### 已知限制
- 本版侧车未实现文件接收（handoff）与剪贴板转接；发文件用微信窗口右侧的「文件」面板上传。
- 镜像约 3.16GB（底座）+ 本地镜像 4.18GB，需要 /vol1 有足够空间。
- 腾讯可能对同一账号多端同时在线有限制；Linux 版微信与手机端可同时在线，与 Windows/Mac 端在策略上略有差异。
