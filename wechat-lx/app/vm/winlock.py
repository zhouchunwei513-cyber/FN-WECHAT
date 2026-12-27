#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""winlock.py — 锁住微信主窗右上角 4 个窗口按钮（置顶 / 最小化 / 还原 / 关闭）

背景：飞牛版微信跑在容器里的 Xvfb 上，容器里没有任务栏/托盘。
用户点了微信自带的「最小化 / 关闭」以后窗口就没了（画面空白），不知道怎么恢复窗口。

做法：在微信主窗（class=wechat、标题「微信」、宽 >= 200）的右上角盖一个 InputOnly
的 X 子窗口（不显示、不进 WM、override-redirect），把落在按钮区的鼠标事件全部吞掉
→ 点那几个按钮没反应。窗口大小变了跟着挪；微信窗口重建会自动跟到新窗口上。

安全网：如果微信主窗仍然被最小化（Map State: IsUnMapped），用 wmctrl -i -a 拉回来。

启动：cmd/main 的 start_fit() → `docker exec -d wechat-lx python3 /opt/winlock.py`
日志：/config/winlock.log
"""

import ctypes
import os
import subprocess
import sys
import time

DISPLAY = os.environ.get("DISPLAY") or ":20"
LOG = os.environ.get("WINLOCK_LOG") or "/config/winlock.log"
PIDFILE = os.environ.get("WINLOCK_PID") or "/tmp/winlock.pid"

# 微信主窗右上角 4 个按钮：每个约 44px 宽（关闭 1042..1086），标题栏高 34px。
# 盖住最右 180px x 36px（多留几像素余量）。
SHIELD_W = 180
SHIELD_H = 36
POLL = 0.5
HIDDEN_CHECK_EVERY = 8  # 每 8 轮（约 4s）查一次是否被最小化

# X11 常量
ButtonPressMask = 1 << 2
ButtonReleaseMask = 1 << 3
EnterWindowMask = 1 << 4
LeaveWindowMask = 1 << 5
PointerMotionMask = 1 << 6
CWOverrideRedirect = 1 << 9
CWEventMask = 1 << 11
InputOnly = 2
ButtonPress = 4


class XSetWindowAttributes(ctypes.Structure):
    _fields_ = [
        ("background_pixmap", ctypes.c_ulong),
        ("background_pixel", ctypes.c_ulong),
        ("border_pixmap", ctypes.c_ulong),
        ("border_pixel", ctypes.c_ulong),
        ("bit_gravity", ctypes.c_int),
        ("win_gravity", ctypes.c_int),
        ("backing_store", ctypes.c_int),
        ("backing_planes", ctypes.c_ulong),
        ("backing_pixel", ctypes.c_ulong),
        ("save_under", ctypes.c_int),
        ("event_mask", ctypes.c_long),
        ("do_not_propagate_mask", ctypes.c_long),
        ("override_redirect", ctypes.c_int),
        ("colormap", ctypes.c_ulong),
        ("cursor", ctypes.c_ulong),
    ]


def log(msg):
    try:
        with open(LOG, "a") as f:
            f.write("[%s] winlock: %s\n" % (time.strftime("%F %T"), msg))
    except Exception:
        pass


def _run(args, timeout=4):
    try:
        r = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                           timeout=timeout)
        return r.stdout.decode("utf-8", "replace")
    except Exception:
        return ""


def _load_x11():
    x = ctypes.CDLL("libX11.so.6")
    x.XOpenDisplay.restype = ctypes.c_void_p
    x.XOpenDisplay.argtypes = [ctypes.c_char_p]
    x.XDefaultRootWindow.restype = ctypes.c_ulong
    x.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
    x.XCreateWindow.restype = ctypes.c_ulong
    x.XCreateWindow.argtypes = [
        ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_int,
        ctypes.c_uint, ctypes.c_uint, ctypes.c_uint, ctypes.c_int,
        ctypes.c_uint, ctypes.c_void_p, ctypes.c_ulong,
        ctypes.POINTER(XSetWindowAttributes),
    ]
    x.XSelectInput.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_long]
    x.XMapRaised.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
    x.XMoveResizeWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int,
                                    ctypes.c_int, ctypes.c_uint, ctypes.c_uint]
    x.XRaiseWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
    x.XDestroyWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
    x.XFlush.argtypes = [ctypes.c_void_p]
    x.XSync.argtypes = [ctypes.c_void_p, ctypes.c_int]
    x.XPending.argtypes = [ctypes.c_void_p]
    x.XPending.restype = ctypes.c_int
    x.XNextEvent.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    return x


def find_wechat():
    """返回 (wid, w, h)；找不到返回 None。"""
    out = _run(["xdotool", "search", "--class", "wechat"])
    for line in out.split():
        try:
            wid = int(line)
        except ValueError:
            continue
        name = _run(["xdotool", "getwindowname", str(wid)]).strip()
        if name not in ("微信", "WeChat", "Wechat", "wechat"):
            continue
        geo = _run(["xdotool", "getwindowgeometry", "--shell", str(wid)])
        kv = {}
        for ln in geo.splitlines():
            if "=" in ln:
                k, v = ln.split("=", 1)
                kv[k.strip()] = v.strip()
        try:
            ww = int(kv.get("WIDTH", "0"))
            hh = int(kv.get("HEIGHT", "0"))
        except ValueError:
            continue
        if ww < 200 or hh < 100:
            continue
        return wid, ww, hh
    return None


def is_unmapped(wid):
    out = _run(["xwininfo", "-id", str(wid)])
    return "IsUnMapped" in out


def main():
    # docker exec 起的环境里没有 DISPLAY，子进程（xdotool/wmctrl）要显式带上
    os.environ["DISPLAY"] = DISPLAY
    # 单实例：拿不到 flock 就退出（上一个实例还在跑）
    try:
        import fcntl
        lockf = open(PIDFILE, "w")
        fcntl.flock(lockf, fcntl.LOCK_EX | fcntl.LOCK_NB)
        lockf.write(str(os.getpid()))
        lockf.flush()
    except Exception:
        return 0

    x = _load_x11()
    # v5.12.11：start_fit 在 container 刚起来时立刻 docker exec 本脚本，Xvfb :20 往往还没就绪，
    # 之前一次 XOpenDisplay 失败就 return 1 → 这一整轮运行里右上角 4 个按钮的盾全缺
    # （winlock.log 11:13:57 / 15:00:09 / 21:58:48 三条 failed 全是刚重启完）。
    # 改成最多重试 300 秒（每秒一次）。
    dpy = None
    deadline = time.time() + 300
    while True:
        dpy = x.XOpenDisplay(DISPLAY.encode())
        if dpy:
            break
        if time.time() >= deadline:
            log("XOpenDisplay(%s) failed after 300s retry" % DISPLAY)
            return 1
        time.sleep(1)

    # Xlib 默认错误处理会直接 exit，这里全部忽略（窗口随时可能被销毁）
    ERRPROTO = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)

    def _ignore(d, e):
        return 0

    _cb = ERRPROTO(_ignore)
    try:
        x.XSetErrorHandler.argtypes = [ctypes.c_void_p]
        x.XSetErrorHandler(ctypes.cast(_cb, ctypes.c_void_p))
    except Exception:
        pass

    attrs = XSetWindowAttributes()
    attrs.override_redirect = 1
    attrs.event_mask = (ButtonPressMask | ButtonReleaseMask | PointerMotionMask |
                        EnterWindowMask | LeaveWindowMask)
    mask = CWOverrideRedirect | CWEventMask

    shield = 0
    cur = None
    last_size = None
    swallows = 0
    n = 0
    ev = ctypes.create_string_buffer(256)

    log("start display=%s shield=%dx%d" % (DISPLAY, SHIELD_W, SHIELD_H))
    while True:
        w = find_wechat()
        if w:
            wid, ww, hh = w
            sx = max(0, ww - SHIELD_W)
            if wid != cur:
                if shield:
                    x.XDestroyWindow(dpy, shield)
                    x.XFlush(dpy)
                    shield = 0
                shield = x.XCreateWindow(dpy, wid, sx, 0, SHIELD_W, SHIELD_H, 0, 0,
                                         InputOnly, None, mask, ctypes.byref(attrs))
                x.XMapRaised(dpy, shield)
                x.XFlush(dpy)
                cur = wid
                last_size = (ww, hh)
                log("shield %s on wid %s (%dx%d) at %d,0" % (hex(shield), hex(wid), ww, hh, sx))
            elif (ww, hh) != last_size:
                x.XMoveResizeWindow(dpy, shield, sx, 0, SHIELD_W, SHIELD_H)
                x.XRaiseWindow(dpy, shield)
                x.XFlush(dpy)
                last_size = (ww, hh)
                log("shield moved (%dx%d)" % (ww, hh))
            # 安全网：被最小化了就拉回来
            n += 1
            if n % HIDDEN_CHECK_EVERY == 0 and is_unmapped(wid):
                log("wechat window %s unmapped -> wmctrl -i -a" % hex(wid))
                _run(["wmctrl", "-i", "-a", str(wid)])
        # 吞掉盾上的鼠标事件（事件只进我们的窗口，不会到微信）
        while x.XPending(dpy):
            x.XNextEvent(dpy, ev)
            etype = ctypes.c_int.from_buffer(ev).value
            if etype == ButtonPress:
                swallows += 1
                if swallows <= 10 or swallows % 20 == 0:
                    log("swallow click #%d" % swallows)
        time.sleep(POLL)


if __name__ == "__main__":
    sys.exit(main())
