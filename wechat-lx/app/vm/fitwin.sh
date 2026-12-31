#!/bin/bash
# 让微信窗口铺满 Selkies 画面：隐藏底部 dock（它用 52px strut 压缩 workarea），再把微信最大化。
# 不用全屏状态——全屏会让微信自己的子对话框（选择文件等）被压在下面，表现为「页面点不动」。
# 注意：dock 被 unmap 之后 wmctrl -lG 会段错误，所以窗口枚举一律用 xdotool，只在改状态时用 wmctrl -i。
export DISPLAY="${DISPLAY:-:20}"
FITLOG=/config/fitwin.log
log(){ echo "[$(date '+%F %T')] $*" >> "$FITLOG" 2>/dev/null; }
log "fitwin start display=$DISPLAY"
while :; do
  # 1) 隐藏 selkies 面板（dock）
  for wid in $(xdotool search --class selkies-desktop 2>/dev/null) $(xdotool search --class selkies 2>/dev/null); do
    nm=$(xdotool getwindowname "$wid" 2>/dev/null)
    case "$nm" in *panel*|*Panel*|*面板*) ;; *) continue ;; esac
    if xwininfo -id "$wid" 2>/dev/null | grep -q "Map State: IsViewable"; then
      xdotool windowunmap "$wid" 2>/dev/null && log "hide dock $wid"
    fi
  done
  # 2) 微信主窗：去全屏、补最大化
  for wid in $(xdotool search --class wechat 2>/dev/null); do
    nm=$(xdotool getwindowname "$wid" 2>/dev/null)
    # v5.12.31：只认中文主窗标题（微信/WeChat/Wechat）；小写 wechat 是表情面板 / 提示弹框等 popup
    #   —— 以前被这里一起 maximize 成 1202x692，表情面板一弹就变形/消失（「输入框表情点不开」）。
    case "$nm" in 微信|WeChat|Wechat) ;; *) continue ;; esac
    read -r ww hh <<<"$(xdotool getwindowgeometry --shell "$wid" 2>/dev/null | awk -F= '/^WIDTH=/{w=$2}/^HEIGHT=/{h=$2}END{print w, h}')"
    [ -n "$ww" ] || continue
    [ "$ww" -ge 200 ] || continue
    [ "$ww" -ge 600 ] || continue   # v5.12.31：小窗（表情面板 466x466 等）不最大化
    st=$(xprop -id "$wid" _NET_WM_STATE 2>/dev/null)
    case "$st" in
      *_NET_WM_STATE_FULLSCREEN*) wmctrl -i -r "$wid" -b remove,fullscreen 2>/dev/null; log "unfullscreen $wid" ;;
    esac
    case "$st" in
      *_NET_WM_STATE_MAXIMIZED_VERT*) ;;
      *) wmctrl -i -r "$wid" -b add,maximized_vert,maximized_horz 2>/dev/null; log "maximize $wid $nm" ;;
    esac
  done
  # 3) 兜底：微信弹的模态对话框被压住时把它拉到前面
  for wid in $(xdotool search --class wechat 2>/dev/null); do
    nm=$(xdotool getwindowname "$wid" 2>/dev/null)
    case "$nm" in ""|微信|WeChat|Wechat|wechat|WeChatAppEx|"Qt Selection Owner for wechat") continue ;; esac
    st=$(xprop -id "$wid" _NET_WM_STATE 2>/dev/null)
    case "$st" in *_NET_WM_STATE_HIDDEN*) wmctrl -i -a "$wid" 2>/dev/null; log "show dialog $wid $nm" ;; esac
  done
  sleep 2
done
