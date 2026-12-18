# 飞牛版微信（wechat-lx）· NAS 端应用

官方 Linux 版微信 + Selkies 网页（WebRTC）运行在飞牛 NAS 上，桌面点图标即进微信画面。

## 安装
1. 飞牛「应用中心」安装 `release/wechat-5.10.0-x86.fpk`（本仓库根目录 `release/`，manifest version = 5.10.0）；
2. 点「启用」，浏览器打开 `http://飞牛IP:6080/`（飞牛客户端点桌面图标也是它）；
3. 向导三步：准备底座 → 下载/导入 Linux 版微信安装包 → 安装并启动；
4. 微信窗口出来后用手机扫码登录。

## 端口
| 端口 | 用途 |
|---|---|
| 6080 | 画面入口（HTTP 302 到 HTTPS） |
| 6081 | Selkies HTTPS（WebRTC 画面） |
| 6082 | 侧车（飞牛客户端用） |
| 6083 | 无障碍接口（程序用） |
| 6084 | 侧车 HTTPS（网页助手走 https 时用） |

## 目录
| 路径 | 内容 |
|---|---|
| app/ui | 飞牛桌面入口配置与图标 |
| app/vm | setup.py 安装向导、redirect.py 跳板、watch.sh 看护 |
| app/sidecar | 6082 侧车 |
| cmd/main | 主控脚本（启停/状态） |
| dist | 打好的 fpk |

## 打包
`bash pack.sh` → dist/wechat-<manifest version>-x86.fpk。
