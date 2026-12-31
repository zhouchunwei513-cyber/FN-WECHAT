#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""wechat-lx sidecar v5.4: feiniu client 6082 contract + drag-send + https port.

5.4 新增：/api/clip/state|pull|text|image（容器剪贴板双向）、/api/relay/config、/api/transfers，
并自举容器内 clipwatch.sh。"""
import base64, hashlib, json, os, re, ssl, subprocess, threading, time, urllib.request, urllib.parse, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get('WX_SIDECAR_PORT', '6082'))
TLS_PORT = int(os.environ.get('WX_SIDECAR_TLS_PORT', str(PORT + 2)))
API = os.environ.get('WX_API', 'http://127.0.0.1:6083').rstrip('/')
DATA = os.environ.get('WX_DATA', '/vol3/@appdata/wechat/data')
CONTAINER = os.environ.get('WX_CONTAINER', 'wechat-lx')
DISPLAY = os.environ.get('WX_DISPLAY', ':20')
LOGF = os.environ.get('WX_SIDECAR_LOG', '/tmp/wxsidecar.log')
RUN = os.environ.get('WX_RUN_DIR', '/tmp')
DESKTOP = os.path.join(DATA, 'Desktop')
BTN_X = int(os.environ.get('WX_SEND_BTN_X', '400'))
AUTO_SEND = os.environ.get('WX_AUTO_SEND', '0').lower() in ('1', 'true', 'yes', 'on')
BTN_DY = int(os.environ.get('WX_SEND_BTN_DY', '32'))
START = time.time()
JOB = {'id': 0, 'stage': 'idle', 'pct': 0, 'msg': '', 'name': '', 'ok': None, 'ts': 0, 'steps': []}
JLOCK = threading.Lock()
# 用户在微信里点「发送文件」→ 远端弹选择框 → 这里置 pending，网页侧据此弹本机资源管理器
PICK = {'pending': False, 'ts': 0.0, 'sending': False}
# v5.11.1（2026-12-25）：发送串行锁 —— 并发的 /api/send 会互抢同一个「选择文件」对话框，
# 还会把对方手里的 pelorus ref 全部作废（任何一次 look 都会让旧 ref 失效）。实测 2 个文件一起送
# 时单次从 15 秒拖到 60 秒且频频失败 → 这里排队，一次只送一个；后到的把 wait 计数记下来。
SEND_LOCK = threading.Lock()
SEND_Q = {'wait': 0}
# v5.12.20：最近一次 /api/send 失败是否「可以安全自动重试」——
# 只有「对话框都没打开」这类肯定没碰过微信的失败才允许客户端重试，避免重试再挂一份（2026-12-28 重复挂到输入框）
SEND_LAST = {'retry': True}
# 下行文件桥：微信收到的文件会落在 <data>/xwechat_files/<wxid>/msg/file/<YYYY-MM>/
# 侧车把它们排进交接队列，客户端每 2 秒拉 /api/handoff 下载到本机「下载\微信助手」
HOFF = {'queue': [], 'seen': {}, 'uploads': {}, 'seq': 0}
HLOCK = threading.Lock()
HOFF_START = time.time()
HOFF_MAX_MB = int(os.environ.get('WX_HANDOFF_MAX_MB', '512'))
HOFF_SKIP_EXT = ('.db', '.material', '.tmp', '.part', '.download', '.crdownload')
HOFF_MODE = ''   # '' 未探测 / 'host' 宿主直读 / 'ctr' 借 docker exec
# v5.4.7：接管远端微信「另存为…」对话框 —— 自动改存到中转 outbox，再由本机客户端弹
# 「另存为」让用户选本机位置（资源管理器）。这样微信右键「另存为」就能落到本机。
SAVE = {'pending': [], 'seen': {}, 'dir': '/config/relay/outbox', 'on': True,
        'last': None, 'busy': False, 'drag': False}
SAVE_LOCK = threading.Lock()



def log(msg):
    line = time.strftime('[%Y-%m-%d %H:%M:%S] ') + str(msg)
    try:
        with open(LOGF, 'a') as f:
            f.write(line + chr(10))
    except Exception:
        pass


# ---- v5.10.3（2026-12-18 用户）：操作日志 —— 所有在微信上做的操作都落一条，带成功/失败判定 ----
#   记录落在 <DATA>/oplog.jsonl（一行一条 JSON），GET /api/oplog 读回给助手面板「操作日志」页。
OPSF = os.path.join(DATA, 'oplog.jsonl')
OPSLOCK = threading.Lock()
OPS_MAX = 2000
OP_LABEL = {
    ('POST', '/api/send'): '发送文件到微信',
    ('POST', '/api/upload'): '存文件到 NAS 中转',
    ('POST', '/api/clip/text'): '粘贴文字到微信',
    ('POST', '/api/clip/image'): '粘贴图片到微信',
    ('GET', '/api/clip/pull'): '读取微信剪贴板',
    ('GET', '/api/clip/file'): '取微信剪贴板文件',
    ('GET', '/api/msgfile'): '读取微信消息里的文件',
    ('GET', '/api/handoff/file'): '下载微信收到的文件',
    ('POST', '/api/bubble/drag'): '拖出微信气泡文件',
    ('POST', '/api/relay/config'): '设置 NAS 中转目录',
    ('POST', '/api/relay/clean'): '清理 NAS 中转目录',
    ('GET', '/api/relay/file'): '下载 NAS 中转文件',
    ('GET', '/api/dlq/file'): '下载队列文件',
    ('POST', '/api/dlq/done'): '处理下载队列',
    ('POST', '/api/pick/cancel'): '取消微信选文件',
    # v5.12（2026-12-25）：聊天记录导入/导出「临时同网模式」
    ('POST', '/api/lanmode/enter'): '进入聊天记录同网模式',
    ('POST', '/api/lanmode/exit'): '退出聊天记录同网模式',
}

# ---- v5.12.5（2026-12-25 用户）：运行日志「要记录所有的操作」 ----
#   ① 侧车的所有 HTTP 请求都落一条 oplog（没列在 OP_LABEL 的记 `GET /api/xxx`）；
#      页面在轮询的接口 POLL_GAP 秒内同名只记一条（`轮询 /api/pick`），免得把操作记录淹掉
#   ② 后台窗口观察 winwatch_loop：微信窗口 打开/关闭/聚焦/标题/位置 变化全落 oplog
#   ③ 微信一弹新窗：AT-SPI 读文案+按钮落 oplog（op='微信弹框'）；
#      认出「退出微信 / 仍退出微信？/ 退出登录」确认框就自动点「取消」（用户 19:28：没点退出却老弹）
POLL_PATHS = {
    '/api/pick', '/api/oplog', '/api/bubbles', '/api/dlq', '/api/handoff', '/api/transfers',
    '/api/lanmode/status', '/api/win', '/api/pickfile', '/api/sidecar/log', '/api/relay/usage',
    '/api/relay/config', '/api/clip/state', '/api/clip/meta', '/api/clip/image', '/api/popup/status',
    '/api/send/job', '/api/drop/job', '/health', '/api/nas/log', '/api/winlock/log',
    # 2026-12-25 20:07 实测：辅助客户端高频轮询（不加会淹掉操作记录）
    '/api/shot/poll', '/api/clip/text', '/api/events',
    '/api/msgwatch',
}
POLL_GAP = 120.0
POLL_LAST = {}
POLL_LOCK = threading.Lock()

# ---- v5.12.6（2026-12-26 11:03 用户）：「你的日志要记录微信的所有操作」 ----
#   ① 侧车对微信做的每个 pelorus 操作（点击 / 输入 / 按键 / 窗口）都落 oplog（_wx_tool_oplog：save_tool / pelorus_click_ref）
#   ② 坐标点击（xdotool click，回退路径）也落 oplog「微信点击」
#   ③ 用户在微信里的操作（鼠标点击、滚轮、键盘）：容器里跑 X 记录器 wx_oprec.py（宿主 docker exec 拉起）
#      → 追加 <DATA>/.wx_oprec.jsonl（容器 /config = 同一目录）→ 侧车 oprec_loop 读新行 → oplog（用户点击 / 用户滚轮 / 用户按键 / 用户输入）
OPREC_F = os.path.join(DATA, '.wx_oprec.jsonl')
OPREC_POS = [0]
OPREC_ENSURE = [0.0]
OPREC_KEYBUF = {'t': 0.0, 'buf': '', 'w': ''}


def oplog(op, ok, arg='', msg='', ms=None):
    rec = {'ts': int(time.time()), 'time': time.strftime('%Y-%m-%d %H:%M:%S'),
           'op': str(op or '')[:40], 'ok': bool(ok),
           'arg': str(arg or '')[:160], 'msg': str(msg or '')[:300]}
    if ms is not None:
        rec['ms'] = int(ms)
    line = json.dumps(rec, ensure_ascii=False)
    with OPSLOCK:
        try:
            os.makedirs(DATA, exist_ok=True)
            with open(OPSF, 'a', encoding='utf-8') as f:
                f.write(line + chr(10))
            if os.path.getsize(OPSF) > 400 * 1024:
                with open(OPSF, 'r', encoding='utf-8', errors='replace') as f:
                    ls = f.readlines()[-OPS_MAX:]
                with open(OPSF, 'w', encoding='utf-8') as f:
                    f.writelines(ls)
        except Exception:
            pass


def oplog_read(limit=200, only_fail=False):
    items = []
    try:
        with open(OPSF, 'r', encoding='utf-8', errors='replace') as f:
            for ln in f.readlines()[-4000:]:
                ln = ln.strip()
                if not ln:
                    continue
                try:
                    it = json.loads(ln)
                except Exception:
                    continue
                if only_fail and it.get('ok'):
                    continue
                items.append(it)
    except Exception:
        pass
    try:
        limit = int(limit)
    except Exception:
        limit = 200
    if limit > 0:
        items = items[-limit:]
    items.reverse()          # 新的在前
    return items


def set_job(stage=None, pct=None, msg=None, ok=None, name=None, step=None):
    with JLOCK:
        if stage is not None:
            JOB['stage'] = stage
        if pct is not None:
            JOB['pct'] = int(pct)
        if msg is not None:
            JOB['msg'] = msg
        if ok is not None:
            JOB['ok'] = ok
        if name is not None:
            JOB['name'] = name
        if step:
            JOB['steps'].append(step)
            JOB['steps'] = JOB['steps'][-40:]
        JOB['ts'] = int(time.time())
        cur = (JOB["stage"], JOB["pct"], JOB["msg"])
    log(job_line(cur))


def job_line(cur):
    return "job " + str(cur[0]) + " " + str(cur[1]) + "% " + str(cur[2])


def job_dict():
    with JLOCK:
        d = dict(JOB)
    # v5.11.2：页面读的是 job.step（单个字符串）；JOB 改存 steps 历史数组后就没再给 step，
    # 页面拿到的一直是 undefined → 「已放入输入框」判定 / 「wx upload done」认不出来 → 卡片挂 10 分钟不消失
    _st = d.get('steps') or []
    d['step'] = _st[-1] if _st else ''
    return d


def hoff_note_upload(name, size):
    """记下本机发出去的文件：自己发的文件也会落进 msg/file，别把它当成『收到』再推回来"""
    try:
        with HLOCK:
            HOFF['uploads'][name] = (time.time(), int(size or 0))
            if len(HOFF['uploads']) > 200:
                ks = sorted(HOFF['uploads'], key=lambda k: HOFF['uploads'][k][0])
                for k in ks[:100]:
                    HOFF['uploads'].pop(k, None)
    except Exception:
        pass


def _hoff_is_echo(name, size):
    with HLOCK:
        hit = HOFF['uploads'].get(name)
    if not hit:
        return False
    ts, sz = hit
    return (time.time() - ts) < 1800 and (not sz or not size or sz == size)


def _hoff_direct_list():
    """宿主直接读 /config 卷（侧车以 root 跑时可读）"""
    root = os.path.join(DATA, 'xwechat_files')
    out = []
    for acct in os.listdir(root):
        base = os.path.join(root, acct, 'msg', 'file')
        if not os.path.isdir(base):
            continue
        for month in os.listdir(base):
            mdir = os.path.join(base, month)
            if not os.path.isdir(mdir):
                continue
            for nm in os.listdir(mdir):
                fp = os.path.join(mdir, nm)
                try:
                    sst = os.stat(fp)
                except Exception:
                    continue
                if os.path.isfile(fp):
                    out.append((fp, nm, sst.st_size, sst.st_mtime))
    return out


def _hoff_exec_list():
    """微信数据目录是 0700 ubuntu:ubuntu，宿主非 root 读不到 → 借容器 root 列"""
    cmd = ('find /config/xwechat_files -mindepth 5 -maxdepth 5 -type f -path "*/msg/file/*/*" '
           '-printf "%T@|%s|%p\\n" 2>/dev/null')
    try:
        p = subprocess.run(['docker', 'exec', CONTAINER, 'bash', '-lc', cmd], capture_output=True, text=True, timeout=30)
    except Exception as ex:
        log('handoff: exec list failed ' + repr(ex))
        return []
    out = []
    for line in (p.stdout or '').splitlines():
        f = line.split('|')
        if len(f) < 3:
            continue
        try:
            mt = float(f[0]); sz = int(f[1])
        except Exception:
            continue
        path = '|'.join(f[2:])
        out.append((path, os.path.basename(path), sz, mt))
    return out


def hoff_scan():
    global HOFF_MODE
    now = time.time()
    if HOFF_MODE == 'ctr':
        cands = _hoff_exec_list()
    else:
        try:
            cands = _hoff_direct_list()
            HOFF_MODE = 'host'
        except Exception as ex:
            if HOFF_MODE != 'ctr':
                log('handoff: 宿主读不到微信数据目录（' + repr(ex) + '），改用 docker exec 扫描')
            HOFF_MODE = 'ctr'
            cands = _hoff_exec_list()
    added = []
    queued = []
    for fp, nm, size, mt in cands:
        if size <= 0:
            continue
        low = nm.lower()
        if low.endswith(HOFF_SKIP_EXT) or low.endswith('-wal') or low.endswith('-shm'):
            continue
        # v5.12.29（2026-12-30 用户「未操作却一直提示收到文件」）：微信「导入聊天记录」会把手机历史文件
        # 按**原月份**目录写回 msg/file/YYYY-MM/ 并刷新 mtime（实测 22:09 起导入 2022~2024 的老文件，
        # mtime 全是新的）→ 只按 mtime 判「新文件」会把几千个旧文件当新收到的推送。
        # 真·新收到的文件一定落在当月目录 → 只认当月目录（月份边界最多漏 1 分钟）。
        _mm = re.search(r'/msg/file/(\d{4})-(\d{2})/', fp)
        if _mm and (_mm.group(1) + '-' + _mm.group(2)) != time.strftime('%Y-%m'):
            continue
        if size > HOFF_MAX_MB * 1024 * 1024:
            continue
        with HLOCK:
            prev = HOFF['seen'].get(fp)
            if prev is not None and prev[0] == size and prev[1] == int(mt):
                continue
            HOFF['seen'][fp] = (size, int(mt))
        if mt < HOFF_START - 60:      # 侧车启动前就躺着的旧文件不推
            continue
        if now - mt < 1.5:             # 可能还在写
            continue
        if _hoff_is_echo(nm, size):
            continue
        with HLOCK:
            HOFF['queue'] = [q for q in HOFF['queue'] if q.get('path') != fp]   # 同一文件改过就只留最新一条
            HOFF['seq'] += 1
            HOFF['queue'].append({'id': str(HOFF['seq']), 'name': nm, 'size': size, 'ts': int(mt), 'path': fp, 'src': HOFF_MODE})
            HOFF['queue'] = HOFF['queue'][-200:]
        added.append(nm)
        oplog('收到微信文件', True, nm, '已排入交接队列（%d B）' % size)
        queued.append((host_to_ctr(fp), nm, size))
    if added:
        log('handoff: queued ' + ', '.join(added[:8]))
    for cp, nm, sz in queued:
        if sz > HOFF_ASYNC_MB * 1024 * 1024:
            # P3-5：大文件的中转复制丢 daemon 线程，避免单次 cp 拖住 handoff 扫描；
            # 小文件仍同步完成，保持 transfers/handoff 行为的可预期性。
            threading.Thread(target=_hoff_relay_copy, args=(cp, nm, sz), daemon=True).start()
        else:
            _hoff_relay_copy(cp, nm, sz)


def _hoff_relay_copy(cp, nm, sz):
    try:
        relay_ingest(cp, nm, kind='in', size=sz, src='wechat', path=cp)
    except Exception as ex:
        log('handoff: relay copy failed ' + nm + ': ' + repr(ex))


def hoff_read(it):
    if it.get('src') == 'ctr':
        p = subprocess.run(['docker', 'exec', CONTAINER, 'cat', it['path']], capture_output=True, timeout=180)
        if p.returncode != 0:
            raise IOError('docker exec cat failed: ' + (p.stderr or b'').decode('utf-8', 'replace')[:200])
        return p.stdout or b''
    with open(it['path'], 'rb') as f:
        return f.read()


def hoff_items():
    with HLOCK:
        return [dict((k, v) for k, v in it.items() if k not in ('path', 'src')) for it in HOFF['queue']]


def hoff_peek(iid):
    with HLOCK:
        for it in HOFF['queue']:
            if str(it['id']) == str(iid):
                return it
    return None


def hoff_drop(iid):
    with HLOCK:
        HOFF['queue'] = [it for it in HOFF['queue'] if str(it['id']) != str(iid)]


def hoff_loop():
    while True:
        try:
            hoff_scan()
        except Exception as ex:
            log('handoff scan failed: ' + repr(ex))
        time.sleep(3)


def api_get(path, timeout=20):
    req = urllib.request.Request(API + path)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode('utf-8'))


def api_post(path, payload, timeout=90):
    body = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(API + path, data=body, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode('utf-8'))


def sh(cmd, timeout=60):
    full = ['docker', 'exec', CONTAINER, 'bash', '-lc', 'export DISPLAY=' + DISPLAY + '; ' + cmd]
    try:
        p = subprocess.run(full, capture_output=True, text=True, timeout=timeout)
    except Exception as ex:
        return 1, '', 'exec failed: ' + repr(ex)
    return p.returncode, (p.stdout or ''), (p.stderr or '')


def wx_win():
    # 用 xdotool 取窗口与几何，不用 wmctrl（dock 被隐藏后 wmctrl -lG 会 segfault）
    rc, out, err = sh('for w in $(xdotool search --class wechat 2>/dev/null; xdotool search --class WeChat 2>/dev/null); do '
                      'nm=$(xdotool getwindowname "$w" 2>/dev/null); '
                      'eval $(xdotool getwindowgeometry --shell "$w" 2>/dev/null) || continue; '
                      'printf "%s|%s|%s|%s|%s|%s\n" "$w" "$X" "$Y" "$WIDTH" "$HEIGHT" "$nm"; done', timeout=30)
    if rc != 0:
        return None
    best = None
    for line in (out or '').splitlines():
        f = line.split('|')
        if len(f) < 6:
            continue
        try:
            wid = int(f[0]); x = int(f[1]); y = int(f[2]); ww = int(f[3]); hh = int(f[4])
        except Exception:
            continue
        title = '|'.join(f[5:])
        if ww < 200 or hh < 200:
            continue
        if (chr(24494) + chr(20449) not in title) and ('WeChat' not in title):
            continue
        area = ww * hh
        if best is None or area > best[0]:
            best = (area, '0x%08x' % wid, x, y, ww, hh, title, wid)
    return best


def pelorus_windows():
    try:
        return api_get('/api/pelorus/desktop').get('windows') or []
    except Exception:
        return []


def pelorus_main():
    # v5.11.2：微信的「设置」「聊天记录迁移与备份」「加载聊天记录」等子窗口 app_id 也是 wechat、尺寸也同样是全屏，
    # 旧逻辑只看 app_id + 面积会挑错（实测挑到 #107 → look 回来是「设置」的控件树 → 被误判「没有打开的会话」）。
    # 先按标题精确取主窗口（微信 / WeChat），没有再退回原来的 app_id 兜底。
    wins = pelorus_windows()
    def _area(w):
        r = w.get('rect') or [0, 0, 0, 0]
        return int(r[2]) * int(r[3])
    for pred in (lambda w: (w.get('title') or '') in ('微信', 'WeChat'),
                 lambda w: (w.get('title') or '').startswith('微信')):
        cand = [w for w in wins if pred(w)]
        if cand:
            return max(cand, key=_area).get('id')
    best = None
    for w in wins:
        aid = (w.get('app_id') or '').lower()
        t = w.get('title') or ''
        if aid == 'wechat' or t.startswith('微信') or t == 'WeChat':
            a = _area(w)
            if best is None or a > best[0]:
                best = (a, w.get('id'))
    return best[1] if best else None


def look(wid):
    if not wid:
        return ''
    try:
        r = api_post('/api/pelorus/tool', {'name': 'look', 'arguments': {'window': wid}}, timeout=40)
    except Exception as ex:
        log('look failed: ' + repr(ex))
        return ''
    return r.get('text') or ''


def dialog_ids():
    out = []
    for w in pelorus_windows():
        t = w.get('title') or ''
        # v5.12.4（用户 19:26）：排除「选择文件夹」——微信 设置→账号与存储→存储位置「更改」弹的选目录框
        # （选的是 NAS 上的目录）；旧写法 '选择文件' in t 把「选择文件夹」也当成发送文件的框给接管了，
        # 客户端就弹成了本机资源管理器。
        if ('文件夹' in t) or ('目录' in t) or ('Folder' in t) or ('Directory' in t):
            continue
        if ('选择文件' in t) or t.startswith('打开') or ('Select' in t):
            out.append((w.get('id'), t))
    return out


def wx_popup_ids():
    """v5.10.1：微信自己的提示弹框是独立模态窗口（pelorus: app_id=wechat、modal=True、title='wechat'）。
    实测把 >1G 的文件选进「选择文件」回车，微信弹「无法发送超过1G的文件」整屏盖住主窗：主窗控件全标
    [covered]、无障碍树里读不到弹框内容（截屏才看得到「我知道了」），只能靠 xdotool Escape 关。"""
    out = []
    for w in pelorus_windows():
        aid = (w.get('app_id') or '').lower()
        if aid == 'wechat' and w.get('modal') and (w.get('title') or '') != '微信':
            out.append(w.get('id'))
    return out


def dismiss_wx_popup():
    """关掉微信的模态提示框（「无法发送超过1G的文件」等）。关掉了返回 True，没有弹框返回 False。"""
    if not wx_popup_ids():
        return False
    for _ in range(2):
        sh('xdotool search --name "^wechat$" windowactivate --sync key --clearmodifiers Escape', timeout=30)
        time.sleep(0.6)
        if not wx_popup_ids():
            log('wx popup dismissed')
            return True
    log('wx popup still up: ' + str(wx_popup_ids()))
    return not wx_popup_ids()


# ---------------- v5.12.5：窗口观察 + 微信弹框取证（用户 19:28「没点退出却老弹是否退出微信」） ----------------
ATSPI_DLG_PY = r'''#!/usr/bin/env python3
import os, json
os.environ.setdefault('DISPLAY', ':20')
out = {'ok': True, 'windows': []}
try:
    import gi
    gi.require_version('Atspi', '2.0')
    from gi.repository import Atspi
    Atspi.init()
    d = Atspi.get_desktop(0)

    def ext(n):
        try:
            c = n.get_component()
            if c is None:
                return None
            r = c.get_extents(Atspi.CoordType.SCREEN)
            if r.width <= 0 or r.height <= 0:
                return None
            return [int(r.x), int(r.y), int(r.width), int(r.height)]
        except Exception:
            return None

    def walk(node, depth, texts, btns):
        if depth > 22:
            return
        try:
            role = node.get_role_name() or ''
            name = (node.get_name() or '').strip()
        except Exception:
            return
        if name:
            if role.endswith('button'):
                e = ext(node)
                if e and len(btns) < 12:
                    btns.append({'name': name[:60], 'rect': e})
            elif role in ('label', 'text', 'paragraph', 'heading', 'static', 'alert', 'dialog'):
                if len(texts) < 24 and name not in texts:
                    texts.append(name[:200])
        try:
            n = node.get_child_count()
        except Exception:
            n = 0
        for i in range(min(n, 200)):
            try:
                ch = node.get_child_at_index(i)
            except Exception:
                continue
            if ch is not None:
                walk(ch, depth + 1, texts, btns)

    for i in range(d.get_child_count()):
        app = d.get_child_at_index(i)
        if app is None:
            continue
        try:
            an = app.get_name() or ''
        except Exception:
            an = ''
        if 'wechat' not in an.lower():
            continue
        for j in range(app.get_child_count()):
            w = app.get_child_at_index(j)
            if w is None:
                continue
            try:
                wr = w.get_role_name() or ''
                wn = w.get_name() or ''
            except Exception:
                continue
            if wr not in ('frame', 'dialog', 'alert', 'window', 'file chooser'):
                continue
            texts = []
            btns = []
            walk(w, 0, texts, btns)
            out['windows'].append({'name': wn[:120], 'role': wr, 'texts': texts, 'buttons': btns})
except Exception as ex:
    out = {'ok': False, 'err': repr(ex), 'windows': []}
print(json.dumps(out, ensure_ascii=False))
'''

DLG_PROBE_LOCK = threading.Lock()
EXIT_WORDS = (chr(36864) + chr(20986) + chr(24494) + chr(20449), '退出 WeChat', '退出WeChat',
              chr(36864) + chr(20986) + chr(30331) + chr(24405))
CANCEL_WORDS = (chr(21462) + chr(28040), chr(21542), 'Cancel', 'No', chr(19981) + chr(36864) + chr(20986),
                chr(20851) + chr(38381))


def atspi_dlg_digest():
    want = hashlib.md5(ATSPI_DLG_PY.rstrip().encode('utf-8')).hexdigest()
    _rc, out, _e = sh('md5sum /tmp/wx_atspi_dlg.py 2>/dev/null', timeout=20)
    if ((out or '').strip().split(' ') or [''])[0] == want:
        return True
    tmp = '/tmp/wx_atspi_dlg.%d.tmp' % os.getpid()
    try:
        with open(tmp, 'w') as f:
            f.write(ATSPI_DLG_PY.rstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/wx_atspi_dlg.py'],
                       capture_output=True, text=True, timeout=60)
        log('winwatch: atspi dlg script installed')
    except Exception as ex:
        log('winwatch: atspi dlg install failed ' + repr(ex))
    return False


def atspi_dlg_dump():
    atspi_dlg_digest()
    cmd = ('export AT_SPI_BUS_ADDRESS="unix:path=$(ls /tmp/runtime-*/at-spi/bus_* 2>/dev/null | head -1 | sed s#^##)"; '
           'python3 /tmp/wx_atspi_dlg.py 2>/dev/null')
    rc, out, err = sh(cmd, timeout=40)
    try:
        return json.loads((out or '').strip().splitlines()[-1])
    except Exception:
        return {'ok': False, 'err': 'rc=%s %s' % (rc, (err or '')[:120]), 'windows': []}


def wx_dialog_probe(w):
    """v5.12.5：微信一弹新窗 → AT-SPI 读文案+按钮落 oplog（op='微信弹框'）；
    认出「退出微信 / 仍退出微信？/ 退出登录」确认框就点掉「取消」。绝不调 look()（会作废 pelorus ref）。"""
    if not DLG_PROBE_LOCK.acquire(blocking=False):
        return
    try:
        title = str(w.get('title') or '')
        time.sleep(1.0)
        j = atspi_dlg_dump()
        if not j.get('ok'):
            oplog('微信弹框', False, arg=title, msg='AT-SPI 读取失败: ' + str(j.get('err'))[:180])
            return
        cands = j.get('windows') or []
        hit = None
        for d in cands:
            if (d.get('name') or '') == title:
                hit = d
                break
        if hit is None:
            for d in cands:
                if (d.get('name') or '') not in ('微信', 'WeChat', '设置'):
                    hit = d
                    break
        # 退出确认框也可能就叫「微信」/在主窗里弹 → 直接按文案 + 取消按钮找它
        exit_win = None
        for d in cands:
            b0 = ' '.join([str(b.get('name') or '') for b in (d.get('buttons') or [])])
            blob0 = (d.get('name') or '') + ' ' + ' '.join(d.get('texts') or []) + ' ' + b0
            has_cancel = any(str(b.get('name') or '').strip() in CANCEL_WORDS for b in (d.get('buttons') or []))
            if has_cancel and any(k in blob0 for k in EXIT_WORDS):
                exit_win = d
                break
        if exit_win is not None:
            hit = exit_win
        if hit is None:
            return
        texts = hit.get('texts') or []
        btns = hit.get('buttons') or []
        bnames = ' / '.join([str(b.get('name') or '') for b in btns])
        tstr = ' | '.join(texts)
        oplog('微信弹框', True, arg=(hit.get('name') or title),
              msg=(tstr + (' || 按钮: ' + bnames if bnames else ''))[:290])
        if exit_win is not None:
            cb = None
            for b in btns:
                if str(b.get('name') or '').strip() in CANCEL_WORDS:
                    cb = b
                    break
            r = cb.get('rect') or [0, 0, 0, 0]
            cx, cy = int(r[0] + r[2] / 2), int(r[1] + r[3] / 2)
            sh('xdotool mousemove %d %d; sleep 0.15; xdotool click 1' % (cx, cy), timeout=20)
            time.sleep(0.5)
            oplog('自动取消退出弹框', True, arg=title,
                  msg='点「%s」@%d,%d；框内文案: %s' % (cb.get('name'), cx, cy, tstr[:160]))
    except Exception as ex:
        log('winwatch probe failed: ' + repr(ex))
    finally:
        try:
            DLG_PROBE_LOCK.release()
        except Exception:
            pass


WW_SEEN = {'map': {}, 'ready': False, 'ticks': 0, 'last_err': ''}
WW_GUARD = {'busy': False}


def ww_focus_guard():
    """v5.12.24：微信「转发」时冒出的空窗 wechat 会抢焦点、把「微信发送给」对话框顶到底下（看着像卡死）。
    发现焦点在 wechat 而对话框还在 → 把焦点还给「微信发送给」。最多盯 40 秒。"""
    try:
        WW_GUARD['busy'] = True
        for i in range(40):
            rc, out, _e = sh('f=$(xdotool getwindowfocus getwindowname 2>/dev/null); '
                             'd=$(xdotool search --name "^微信发送给$" 2>/dev/null | head -1); '
                             '[ -z "$d" ] && echo DLG_GONE && exit 0; '
                             'if [ "$f" = "wechat" ]; then wmctrl -i -a $(printf "0x%08x" $d); echo FIXED; fi',
                             timeout=15)
            o = (out or '').strip()
            if 'DLG_GONE' in o:
                break
            if 'FIXED' in o:
                oplog('修复焦点', True, arg='微信发送给', msg='焦点被 wechat 空窗抢走 → 已切回对话框')
            time.sleep(1.0)
    except Exception as ex:
        log('focus guard err ' + repr(ex))
    finally:
        WW_GUARD['busy'] = False


WW_HANG = {'busy': False}


def xwin_props_by_name(name):
    """v5.12.23：新窗 X 属性（WM_NAME/_NET_WM_NAME/TRANSIENT_FOR/TYPE/STATE/CLASS）—— 卡死排查用。"""
    cmd = ("for w in $(xdotool search --onlyvisible --name '^%s$' 2>/dev/null); do echo \"## $w\"; "
           "xprop -id $w WM_NAME _NET_WM_NAME WM_TRANSIENT_FOR _NET_WM_WINDOW_TYPE _NET_WM_STATE WM_CLASS "
           "2>/dev/null | tr '\\n' ' '; echo; done") % name
    rc, out, _e = sh(cmd, timeout=15)
    return (out or '').strip()[:600]


def hang_watch_loop(title):
    """v5.12.23：疑卡死采样 —— 出现「微信发送给」等弹窗后 90 秒，每 3 秒往 sidecar.log 记一条快照
    （X 焦点窗口 + wechat 线程 top5），不写 oplog 免得刷屏。"""
    try:
        WW_HANG['busy'] = True
        for i in range(30):
            rc, out, _e = sh('xdotool getwindowfocus; xdotool getwindowfocus getwindowname; '
                             'top -b -n 1 -H -p $(pgrep -x wechat | head -1) | sed -n 7,12p', timeout=15)
            log('hang[%s]: #%d %s' % (title, i, (out or '')[:360].replace('\n', ' | ')))
            time.sleep(3.0)
    except Exception as ex:
        log('hang: err ' + repr(ex))
    finally:
        WW_HANG['busy'] = False


WW_SKIP_TITLES = ('微信', 'WeChat', '设置')


def _ww_desc(w):
    r = w.get('rect') or [0, 0, 0, 0]
    return ('#%s「%s」app=%s modal=%s focused=%s min=%s %dx%d@%d,%d' % (
        w.get('id'), w.get('title') or '', w.get('app_id') or '', bool(w.get('modal')),
        bool(w.get('focused')), bool(w.get('minimized')),
        int(r[2] or 0), int(r[3] or 0), int(r[0] or 0), int(r[1] or 0)))


def winwatch_tick():
    """v5.12.5：窗口观察单轮（winwatch_loop 每 2s 调；单拆出来好测）。"""
    try:
        wins = pelorus_windows()
        if not wins:
            return
        cur = {}
        for w in wins:
            if w.get('id') is None:
                continue
            cur[str(w.get('id'))] = w
        old = WW_SEEN['map']
        WW_SEEN['map'] = cur
        WW_SEEN['ticks'] += 1
        if not WW_SEEN['ready']:
            WW_SEEN['ready'] = True
            return
        for k, w in cur.items():
            t = str(w.get('title') or '')
            if k not in old:
                oplog('窗口打开', True, arg=t, msg=_ww_desc(w))
                dup = sum(1 for x in cur.values() if str(x.get('title') or '') == t) > 1
                if (w.get('app_id') or '').lower() == 'wechat' and (t not in WW_SKIP_TITLES or dup):
                    threading.Thread(target=wx_dialog_probe, args=(w,), daemon=True).start()
                if (w.get('app_id') or '').lower() == 'wechat':
                    try:
                        log('winopen.xprops: ' + xwin_props_by_name(t))
                    except Exception as ex:
                        log('winopen.xprops err ' + repr(ex))
                    if t in ('微信发送给', 'wechat', '转发') and not WW_HANG['busy']:
                        threading.Thread(target=hang_watch_loop, args=(t,), daemon=True).start()
                    if t == '微信发送给' and not WW_GUARD['busy']:
                        threading.Thread(target=ww_focus_guard, daemon=True).start()
                continue
            pw = old[k]
            if bool(w.get('focused')) and not bool(pw.get('focused')):
                oplog('窗口聚焦', True, arg=t, msg=_ww_desc(w))
            if (bool(w.get('modal')) != bool(pw.get('modal'))) or \
                    (bool(w.get('minimized')) != bool(pw.get('minimized'))) or \
                    (bool(w.get('maximized')) != bool(pw.get('maximized'))):
                oplog('窗口状态', True, arg=t, msg=_ww_desc(w))
            if t != str(pw.get('title') or ''):
                oplog('窗口标题', True, arg=t, msg='旧「%s」→ %s' % (pw.get('title') or '', _ww_desc(w)))
            if (w.get('rect') or []) != (pw.get('rect') or []):
                oplog('窗口位置', True, arg=t, msg=_ww_desc(w))
        for k, pw in old.items():
            if k not in cur:
                oplog('窗口关闭', True, arg=str(pw.get('title') or ''), msg=_ww_desc(pw))
    except Exception as ex:
        WW_SEEN['last_err'] = repr(ex)[:160]
        log('winwatch: ' + repr(ex))


def winwatch_loop():
    """v5.12.5：窗口观察线程（2s 一轮，diff pelorus 窗口表）→ 变化写 oplog（「操作日志」页 + 导出运行日志都看得到）。"""
    while True:
        time.sleep(2.0)
        winwatch_tick()


# ---------------- v5.12.6：用户在微信里的操作记录（鼠标点击 / 滚轮 / 键盘） ----------------
# 容器内 X 记录器：python3 + ctypes libX11 轮询（XQueryPointer / XQueryKeymap），不依赖 python-xlib/evdev；
# 0.08s 一轮：鼠标键按下边沿 → click/scroll（带坐标+当时前台窗口名）；键盘按下边沿 → key（keysym + 修饰键）。
# 写 /config/.wx_oprec.jsonl（容器 /config 就是宿主 <DATA>），侧车 oprec_loop 读新行转 oplog。
OPREC_PY = r'''import ctypes, json, subprocess, sys, time
from ctypes import c_int, c_uint, c_ulong, c_ubyte, c_char_p, c_void_p, POINTER, byref, Structure, c_long
LOG = sys.argv[1] if len(sys.argv) > 1 else '/config/.wx_oprec.jsonl'
X = ctypes.CDLL('libX11.so.6')
XI = ctypes.CDLL('libXi.so.6')
X.XOpenDisplay.restype = c_void_p
X.XOpenDisplay.argtypes = [c_char_p]
X.XDefaultRootWindow.restype = c_ulong
X.XDefaultRootWindow.argtypes = [c_void_p]
X.XFlush.argtypes = [c_void_p]
X.XPending.argtypes = [c_void_p]
X.XNextEvent.argtypes = [c_void_p, c_void_p]
X.XGetEventData.argtypes = [c_void_p, c_void_p]
X.XFreeEventData.argtypes = [c_void_p, c_void_p]
X.XQueryPointer.restype = c_int
X.XQueryPointer.argtypes = [c_void_p, c_ulong, POINTER(c_ulong), POINTER(c_ulong), POINTER(c_int),
                            POINTER(c_int), POINTER(c_int), POINTER(c_int), POINTER(c_uint)]
X.XQueryKeymap.restype = c_int
X.XQueryKeymap.argtypes = [c_void_p, c_char_p]
X.XkbKeycodeToKeysym.restype = c_ulong
X.XkbKeycodeToKeysym.argtypes = [c_void_p, c_uint, c_int, c_int]
X.XKeysymToString.restype = c_char_p
X.XKeysymToString.argtypes = [c_ulong]
X.XKeysymToKeycode.restype = c_uint
X.XKeysymToKeycode.argtypes = [c_void_p, c_ulong]
X.XQueryExtension.argtypes = [c_void_p, c_char_p, POINTER(c_int), POINTER(c_int), POINTER(c_int)]
XI.XIQueryVersion.argtypes = [c_void_p, POINTER(c_int), POINTER(c_int)]
XI.XISelectEvents.argtypes = [c_void_p, c_ulong, c_void_p, c_int]


class EV(Structure):
    _fields_ = [('pad', c_long * 24)]


class XIM(Structure):
    _fields_ = [('deviceid', c_int), ('mask_len', c_int), ('mask', c_void_p)]


dpy = None
while dpy is None:
    dpy = X.XOpenDisplay(None)
    if not dpy:
        time.sleep(1)
root = X.XDefaultRootWindow(dpy)
op = c_int(); d1 = c_int(); d2 = c_int()
X.XQueryExtension(dpy, b'XInputExtension', byref(op), byref(d1), byref(d2))
maj = c_int(2); mn = c_int(2)
whether = XI.XIQueryVersion(dpy, byref(maj), byref(mn))
mask_buf = (c_ubyte * 3)()
for _e in (13, 14, 15, 16):
    mask_buf[_e // 8] |= 1 << (_e % 8)
xm = XIM()
xm.deviceid = 1
xm.mask_len = 3
xm.mask = ctypes.addressof(mask_buf)
XI.XISelectEvents(dpy, root, byref(xm), 1)
X.XFlush(dpy)


def bit(kb, kc):
    return bool(kb[kc >> 3] & (1 << (kc & 7)))


MODS = {}
for nm_, ks_ in (('Shift_L', 0xffe1), ('Shift_R', 0xffe2), ('Control_L', 0xffe3), ('Control_R', 0xffe4),
                 ('Alt_L', 0xffe9), ('Alt_R', 0xffea), ('Super_L', 0xffeb), ('Super_R', 0xffec)):
    kc_ = X.XKeysymToKeycode(dpy, ks_)
    if kc_:
        MODS[kc_] = nm_
SHIFT_L = X.XKeysymToKeycode(dpy, 0xffe1)


def keymap():
    buf = ctypes.create_string_buffer(32)
    X.XQueryKeymap(dpy, buf)
    return bytes(buf.raw)


def ptr():
    rr, cr = c_ulong(), c_ulong()
    rx, ry, wx_, wy_ = c_int(), c_int(), c_int(), c_int()
    m = c_uint()
    try:
        X.XQueryPointer(dpy, root, byref(rr), byref(cr), byref(rx), byref(ry), byref(wx_), byref(wy_), byref(m))
        return rx.value, ry.value
    except Exception:
        return 0, 0


_wc = {'t': 0.0, 'v': ''}


def wname():
    now = time.time()
    if now - _wc['t'] < 0.8:
        return _wc['v']
    v = ''
    try:
        r = subprocess.run(['xdotool', 'getactivewindow', 'getwindowname'], capture_output=True, text=True, timeout=2)
        if r.returncode == 0:
            v = (r.stdout or '').strip()[:80]
    except Exception:
        pass
    _wc['t'] = now
    _wc['v'] = v
    return v


def emit(o):
    o['ts'] = time.time()
    try:
        with open(LOG, 'a', encoding='utf-8') as f:
            f.write(json.dumps(o, ensure_ascii=False) + chr(10))
    except Exception:
        pass


BTN = {1: 'left', 2: 'middle', 3: 'right', 4: 'up', 5: 'down'}
down = set()
ev = EV()
while True:
    if not X.XPending(dpy):
        time.sleep(0.01)
        continue
    X.XNextEvent(dpy, byref(ev))
    raw = bytes(ev.pad)
    if int.from_bytes(raw[0:4], 'little') != 35 or int.from_bytes(raw[32:36], 'little') != op.value:
        continue
    if not X.XGetEventData(dpy, byref(ev)):
        continue
    data = int.from_bytes(bytes(ev.pad)[48:56], 'little')
    if not data:
        continue
    b = ctypes.string_at(data, 64)
    X.XFreeEventData(dpy, byref(ev))
    evtype = int.from_bytes(b[36:40], 'little', signed=True)
    kc = int.from_bytes(b[56:60], 'little', signed=True)
    if evtype == 15:
        if kc in BTN:
            x, y = ptr()
            if kc <= 3:
                emit({'k': 'click', 'b': BTN[kc], 'x': x, 'y': y, 'w': wname()})
            else:
                emit({'k': 'scroll', 'dir': BTN[kc], 'x': x, 'y': y, 'w': wname()})
    elif evtype == 13:
        if kc in down:
            continue
        down.add(kc)
        if kc in MODS:
            continue
        kb = keymap()
        lvl = 1 if bit(kb, SHIFT_L) else 0
        ks = X.XkbKeycodeToKeysym(dpy, kc, 0, lvl)
        if not ks:
            ks = X.XkbKeycodeToKeysym(dpy, kc, 0, 0)
        s = X.XKeysymToString(ks)
        s = s.decode('utf-8', 'replace') if s else ('kc' + str(kc))
        mods = [MODS[k] for k in sorted(MODS) if bit(kb, k)]
        emit({'k': 'key', 'key': s, 'mods': mods, 'w': wname()})
    elif evtype == 14:
        down.discard(kc)
'''


def oprec_running():
    try:
        p = subprocess.run(['docker', 'exec', CONTAINER, 'pgrep', '-f', '[w]x_oprec.py'], capture_output=True, text=True, timeout=15)
        return p.returncode == 0 and bool((p.stdout or '').strip())
    except Exception:
        return False


def oprec_ensure():
    """v5.12.6：保证容器里 X 记录器活着（不在就写脚本 + docker exec -d 拉起）。"""
    if oprec_running():
        return True
    try:
        subprocess.run(['docker', 'exec', '-i', CONTAINER, 'bash', '-c', 'cat > /tmp/wx_oprec.py'], input=OPREC_PY, text=True, timeout=30)
        subprocess.run(['docker', 'exec', '-d', CONTAINER, 'bash', '-lc',
                        'export DISPLAY=' + DISPLAY + '; exec python3 /tmp/wx_oprec.py /config/.wx_oprec.jsonl'],
                       capture_output=True, timeout=30)
        log('oprec: recorder started')
        return True
    except Exception as ex:
        log('oprec: start failed ' + repr(ex))
        return False


def oprec_flush():
    b = OPREC_KEYBUF.get('buf') or ''
    if not b:
        return
    w = OPREC_KEYBUF.get('w') or ''
    OPREC_KEYBUF['buf'] = ''
    oplog('用户输入', True, arg=('键入 ' + b)[:160], msg=('窗口: ' + w) if w else '')


def oprec_tick():
    """v5.12.6：把容器记录器的新行转 oplog；连续可打印按键 2s 内合并成一条「用户输入」。"""
    if time.time() - OPREC_ENSURE[0] > 15:
        OPREC_ENSURE[0] = time.time()
        if not oprec_running():
            oprec_ensure()
    try:
        sz = os.path.getsize(OPREC_F)
    except Exception:
        sz = -1
    if sz >= 0:
        if sz < OPREC_POS[0]:
            OPREC_POS[0] = 0
        if sz > OPREC_POS[0]:
            with open(OPREC_F, 'r', encoding='utf-8', errors='replace') as f:
                f.seek(OPREC_POS[0])
                chunk = f.read()
                OPREC_POS[0] = f.tell()
            for ln in chunk.splitlines():
                ln = ln.strip()
                if not ln:
                    continue
                try:
                    e = json.loads(ln)
                except Exception:
                    continue
                k = e.get('k')
                w = str(e.get('w') or '')
                if k == 'click':
                    oprec_flush()
                    bn = {'left': '左键', 'middle': '中键', 'right': '右键'}.get(e.get('b'), str(e.get('b')))
                    oplog('用户点击', True, arg='鼠标%s (%s,%s)' % (bn, e.get('x'), e.get('y')), msg=('窗口: ' + w) if w else '')
                elif k == 'scroll':
                    oprec_flush()
                    sd = '向上' if e.get('dir') == 'up' else '向下'
                    oplog('用户滚轮', True, arg='滚轮%s (%s,%s)' % (sd, e.get('x'), e.get('y')), msg=('窗口: ' + w) if w else '')
                elif k == 'key':
                    ks = str(e.get('key') or '')
                    mods = [str(x).replace('_L', '').replace('_R', '') for x in (e.get('mods') or []) if x]
                    now = time.time()
                    printable = len(ks) == 1 and not mods
                    if printable and OPREC_KEYBUF.get('buf') and (now - OPREC_KEYBUF.get('t', 0) < 2.0) and (OPREC_KEYBUF.get('w') == w):
                        OPREC_KEYBUF['buf'] += ks
                        OPREC_KEYBUF['t'] = now
                    else:
                        oprec_flush()
                        if printable:
                            OPREC_KEYBUF.update({'t': now, 'buf': ks, 'w': w})
                        else:
                            combo = '+'.join(mods + [ks]) if mods else ks
                            oplog('用户按键', True, arg=('按键 ' + combo)[:160], msg=('窗口: ' + w) if w else '')
    if OPREC_KEYBUF.get('buf') and (time.time() - OPREC_KEYBUF.get('t', 0) > 2.0):
        oprec_flush()


def oprec_loop():
    while True:
        time.sleep(1.0)
        try:
            oprec_tick()
        except Exception as ex:
            log('oprec: ' + repr(ex)[:160])


# ---------------- v5.4.7：远端「另存为…」接管 ----------------
SAVE_TITLE_KEYS = (chr(21478) + chr(23384) + chr(20026), 'Save As', 'Save as', 'Save Image', chr(20445) + chr(23384))


def save_dialog_ids():
    """当前打开的「另存为/保存」对话框（微信自己的，Qt 自绘无子窗口）。"""
    out = []
    for w in pelorus_windows():
        t = w.get('title') or ''
        aid = (w.get('app_id') or '').lower()
        if aid and aid not in ('wechat', 'wxwork'):
            continue
        for k in SAVE_TITLE_KEYS:
            if k in t:
                out.append((w.get('id'), t))
                break
    return out


def save_ls():
    rc, out, err = sh('ls -1 ' + SAVE['dir'] + ' 2>/dev/null', timeout=20)
    return [x.strip() for x in (out or '').splitlines() if x.strip()]


def save_sz(name):
    rc, out, err = sh('stat -c %s ' + SAVE['dir'] + '/' + name + ' 2>/dev/null', timeout=20)
    try:
        return int((out or '0').strip() or 0)
    except Exception:
        return 0


SAVE_REF_RE = re.compile(r'^\s*\[([eE][0-9]+)\]\s*(.*)$')


def save_look_refs(txt):
    """把 look() 的文本解析成 [(ref, 描述)]。"""
    out = []
    for line in (txt or '').splitlines():
        m = SAVE_REF_RE.match(line)
        if m:
            out.append((m.group(1), (m.group(2) or '').strip()))
    return out


def save_pick_field(refs):
    """文件名输入框。真实结构：`[e132] text "文件名称：" ="/config/Desktop/单位-WB4.url" [focused]`"""
    cand = []
    for ref, desc in refs:
        if not re.search(r'(entry|text field|text box|edit|text)', desc, re.I):
            continue
        score = 0
        if re.search(r'(文件名称|文件名|Name|名称)', desc):
            score += 10
        if '="' in desc:
            score += 5
        if re.search(r'(entry|edit|text field|text box)', desc, re.I):
            score += 3
        if score >= 5:
            cand.append((score, ref, desc))
    cand.sort(key=lambda x: -x[0])
    return (cand[0][1], cand[0][2]) if cand else None


def save_suggest_name(desc):
    """从输入框描述里抠当前文件名（优先 =\"xxx\"）。"""
    m = re.search(r'=\s*"([^"]*)"', desc or '')
    if not m:
        m = re.search(r'"([^"]+)"', desc or '')
    if not m:
        return ''
    n = (m.group(1) or '').strip()
    if not n or n in ('文件名称：', 'File name', 'Name'):
        return ''
    return clean_name(n)


def save_pick_button(refs):
    """「保存」按钮（排除「另存为」）。"""
    for ref, desc in refs:
        if not re.search(r'button|按钮', desc, re.I):
            continue
        if '取消' in desc or 'Cancel' in desc:
            continue
        if re.search(r'(保存|Save)', desc) and not re.search(r'(另存|Save As|Save as)', desc):
            return (ref, desc)
    return None


def save_pick_confirm(refs):
    """覆盖确认框的「是/确定/替换」。"""
    for ref, desc in refs:
        if not re.search(r'button|按钮', desc, re.I):
            continue
        if re.search(r'(是|确定|替换|Yes|OK|Replace)', desc):
            return (ref, desc)
    return None


ATSPI_PY = r'''#!/usr/bin/env python3
import os, sys, json
os.environ.setdefault('DISPLAY', ':20')
import gi
gi.require_version('Atspi', '2.0')
from gi.repository import Atspi
Atspi.init()
d = Atspi.get_desktop(0)
out = {'ok': True, 'apps': [], 'items': []}

def ext(node):
    try:
        c = node.get_component()
        if c is None:
            return None
        r = c.get_extents(Atspi.CoordType.SCREEN)
        if r.width <= 0 or r.height <= 0:
            return None
        return [int(r.x), int(r.y), int(r.width), int(r.height)]
    except Exception:
        return None

def walk(node, depth, acc):
    try:
        role = node.get_role_name()
    except Exception:
        role = '?'
    try:
        name = node.get_name() or ''
    except Exception:
        name = ''
    e = ext(node)
    if e and name and (depth >= 3 or role in ('menu item', 'popup menu')):
        acc.append({'role': role, 'name': name[:200], 'rect': e})
    if depth > 24:
        return
    try:
        n = node.get_child_count()
    except Exception:
        n = 0
    for i in range(min(n, 400)):
        try:
            ch = node.get_child_at_index(i)
        except Exception:
            continue
        if ch is not None:
            walk(ch, depth + 1, acc)

for i in range(d.get_child_count()):
    app = d.get_child_at_index(i)
    if app is None:
        continue
    try:
        an = app.get_name() or ''
    except Exception:
        an = ''
    out['apps'].append(an)
    if 'wechat' not in an.lower():
        continue
    acc = []
    walk(app, 0, acc)
    out['items'] = acc
print(json.dumps(out, ensure_ascii=False))
'''


# ---------------- v5.4.9：文件气泡坐标 + 消息文件下载（PC 客户端做真拖出） ----------------
BUBBLE_CACHE = {'ts': 0.0, 'data': None}
BUBBLE_LOCK = threading.Lock()
BUBBLE_HOT = {'until': 0.0}   # 被请求后的 20s 内后台持续刷新，保证拖拽时命中缓存


def atspi_installed():
    """容器内脚本必须与当前 ATSPI_PY 完全一致；升级后自动重装（否则菜单项永远读不到）。"""
    want = hashlib.md5(ATSPI_PY.rstrip().encode('utf-8')).hexdigest()
    rc, out, err = sh('md5sum /tmp/atspi_bubbles.py 2>/dev/null', timeout=20)
    got = ((out or '').strip().split(' ') or [''])[0]
    if got == want:
        return True
    log('bubbles: atspi script stale (' + str(got) + ' != ' + want + ') -> reinstall')
    return False


def atspi_install():
    tmp = '/tmp/wx_atspi_py.tmp'
    try:
        with open(tmp, 'w') as f:
            f.write(ATSPI_PY.rstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/atspi_bubbles.py'], capture_output=True, text=True, timeout=60)
        log('bubbles: atspi script installed')
    except Exception as ex:
        log('bubbles: install failed ' + repr(ex))


def bubbles_list(maxage=1.2, force=False):
    BUBBLE_HOT['until'] = time.time() + 8.0
    with BUBBLE_LOCK:
        if force:
            maxage = 0.0
        now = time.time()
        if BUBBLE_CACHE['data'] is not None and (now - BUBBLE_CACHE['ts']) < maxage:
            return BUBBLE_CACHE['data']
    scr = [0, 0]
    try:
        outs = (api_get('/api/pelorus/desktop') or {}).get('outputs') or []
        if outs:
            r = outs[0].get('rect') or [0, 0, 0, 0]
            scr = [int(r[2]), int(r[3])]
    except Exception:
        pass
    if not atspi_installed():
        atspi_install()
    cmd = ('export AT_SPI_BUS_ADDRESS="unix:path=$(ls /tmp/runtime-*/at-spi/bus_* 2>/dev/null | head -1 | sed s#^##)"; '
           'python3 /tmp/atspi_bubbles.py 2>/dev/null')
    rc, out, err = sh(cmd, timeout=40)
    items = []
    try:
        j = json.loads((out or '').strip().splitlines()[-1])
    except Exception:
        j = {}
        log('bubbles: bad json rc=' + str(rc) + ' err=' + str(err)[:200])
    FILE_PREFIX = chr(25991) + chr(20214) + chr(10)
    MEDIA = {chr(22270) + chr(29255): 'image', chr(35270) + chr(39057): 'video'}
    menus = []
    for it in (j.get('items') or []):
        nm = (it.get('name') or '')
        role = (it.get('role') or '')
        r = it.get('rect') or [0, 0, 0, 0]
        if role in ('menu item', 'popup menu'):
            menus.append({'role': role, 'name': nm, 'x': r[0], 'y': r[1], 'w': r[2], 'h': r[3]})
            continue
        # v5.10：消息区 list item 的 rect 是整行（x=221 起、首条 y=52），旧阈值 290/70 把所有气泡都滤掉了
        if len(r) < 4 or r[0] < 200 or r[1] < 30:
            continue
        if nm.startswith(FILE_PREFIX):
            parts = [x for x in nm.split(chr(10)) if x.strip()]
            fname = parts[1] if len(parts) > 1 else ''
            szs = parts[2] if len(parts) > 2 else ''
            if not fname:
                continue
            items.append({'kind': 'file', 'name': fname, 'size': szs, 'x': r[0], 'y': r[1], 'w': r[2], 'h': r[3]})
            continue
        k = MEDIA.get(nm.strip())
        if k:
            items.append({'kind': k, 'name': nm.strip(), 'size': '', 'x': r[0], 'y': r[1], 'w': r[2], 'h': r[3]})
    data = {'ok': True, 'screen': scr, 'items': items, 'menus': menus, 'ts': int(time.time())}
    _its = j.get('items') or []
    data['dbg'] = {'rc': rc, 'len': len(out or ''), 'err': (err or '')[:120], 'nraw': len(_its), 'apps': j.get('apps'),
                  'roles': sorted(set([(i.get('role') or '') for i in _its])),
                  'sample': [((i.get('role') or '') + '|' + (i.get('name') or '')[:18] + '|' + str(i.get('rect'))) for i in _its[:12]]}
    with BUBBLE_LOCK:
        BUBBLE_CACHE['data'] = data
        BUBBLE_CACHE['ts'] = time.time()
    return data


def bubbles_bg():
    """拖拽对延迟敏感：被请求过的 20s 内每 2.2s 重扫一次，让 /api/bubbles 命中缓存。"""
    while True:
        time.sleep(3.0)
        try:
            if time.time() < BUBBLE_HOT['until']:
                bubbles_list(force=True)
        except Exception as ex:
            log('bubbles_bg: ' + repr(ex)[:160])


def bubble_menus(force=True):
    """当前弹出的右键菜单项（role=menu item），供「另存为」定位。"""
    d = bubbles_list(force=force)
    return [m for m in (d.get('menus') or []) if m.get('role') == 'menu item' and m.get('name')]


SAVE_MENU_KEYS = (chr(21478) + chr(23384) + chr(20026), 'Save As', 'Save Image', chr(20445) + chr(23384))


# ---- v5.5.0：快速菜单读取（只找 popup menu，约 130ms；全树扫描要 1.7s）----
ATSPI_MENU_PY = r'''#!/usr/bin/env python3
import os, sys, json
os.environ.setdefault('DISPLAY', ':20')
import gi
gi.require_version('Atspi', '2.0')
from gi.repository import Atspi
Atspi.init()
d = Atspi.get_desktop(0)
out = {'ok': True, 'items': []}

def ext(node):
    try:
        c = node.get_component()
        if c is None:
            return None
        r = c.get_extents(Atspi.CoordType.SCREEN)
        if r.width <= 0 or r.height <= 0:
            return None
        return [int(r.x), int(r.y), int(r.width), int(r.height)]
    except Exception:
        return None

def kids(node, n=200):
    try:
        c = node.get_child_count()
    except Exception:
        return []
    r = []
    for i in range(min(c, n)):
        try:
            ch = node.get_child_at_index(i)
        except Exception:
            ch = None
        if ch is not None:
            r.append(ch)
    return r

for app in kids(d, 50):
    try:
        an = (app.get_name() or '').lower()
    except Exception:
        an = ''
    if 'wechat' not in an:
        continue
    for fr in kids(app, 400):
        try:
            role = fr.get_role_name()
        except Exception:
            role = ''
        if role != 'popup menu':
            continue
        for it in kids(fr, 100):
            try:
                r2 = it.get_role_name()
                nm = it.get_name() or ''
            except Exception:
                continue
            e = ext(it)
            if e is None:
                continue
            out['items'].append({'role': r2, 'name': nm, 'rect': e})
print(json.dumps(out, ensure_ascii=False))'''


def atspi_menu_ready():
    want = hashlib.md5(ATSPI_MENU_PY.rstrip().encode('utf-8')).hexdigest()
    rc, out, err = sh('md5sum /tmp/atspi_menu.py 2>/dev/null', timeout=20)
    got = ((out or '').strip().split(' ') or [''])[0]
    return got == want


def atspi_menu_install():
    tmp = '/tmp/wx_atspi_menu.tmp'
    try:
        with open(tmp, 'w') as f:
            f.write(ATSPI_MENU_PY.rstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/atspi_menu.py'], capture_output=True, text=True, timeout=60)
        log('menu: atspi menu script installed')
    except Exception as ex:
        log('menu: install failed ' + repr(ex))


def menu_items():
    """当前右键菜单项（role=menu item），快速通道。"""
    if not atspi_menu_ready():
        atspi_menu_install()
    cmd = ('export AT_SPI_BUS_ADDRESS="unix:path=$(ls /tmp/runtime-*/at-spi/bus_* 2>/dev/null | head -1)"; '
           'python3 /tmp/atspi_menu.py 2>/dev/null')
    rc, out, err = sh(cmd, timeout=25)
    try:
        j = json.loads((out or '').strip().splitlines()[-1])
    except Exception:
        return []
    return [it for it in (j.get('items') or []) if it.get('role') == 'menu item' and (it.get('name') or '')]

MENUCLICK_PY = r'''
import subprocess, sys, time, json, os, re
x = int(sys.argv[1]); y = int(sys.argv[2])
MAIN = sys.argv[3] if len(sys.argv) > 3 else ''
def out(c):
    r = subprocess.run(['bash', '-lc', 'export DISPLAY=:20; ' + c], capture_output=True, text=True)
    return (r.stdout or '') + (r.stderr or '')
def sh(c):
    subprocess.run(['bash', '-lc', 'export DISPLAY=:20; ' + c], check=False)
def active():
    try:
        return out('xprop -root _NET_ACTIVE_WINDOW').strip().split('#')[-1].strip()
    except Exception:
        return ''
def grab(p, W, H):
    try:
        os.remove(p)
    except Exception:
        pass
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'x11grab',
                    '-video_size', '%dx%d' % (W, H), '-i', ':20', '-frames:v', '1',
                    '-pix_fmt', 'gray', '-f', 'rawvideo', p], check=False)
    try:
        d = open(p, 'rb').read()
    except Exception:
        return b''
    return d if len(d) == W * H else b''
def probe_size():
    W = H = 0
    try:
        m = re.search(r'current (\d+) x (\d+)', out('xrandr --current'))
        if m:
            W, H = int(m.group(1)), int(m.group(2))
    except Exception:
        W = H = 0
    cands = [(W, H)] if W and H else []
    cands += [(1088, 592), (1110, 600), (1110, 592), (1110, 634), (1112, 600), (1144, 600), (1112, 634)]
    for (Wt, Ht) in cands:
        if Wt <= 0 or Ht <= 0:
            continue
        d = grab('/tmp/mc_sz.raw', Wt, Ht)
        if d:
            return Wt, Ht
    return W or 1110, H or 600
def dif(a, b):
    n = 0
    lim = min(len(a), len(b))
    for i in range(0, lim, 3):
        if abs(b[i] - a[i]) > 24:
            n += 1
    return n
W, H = probe_size()
sh('xdotool key --clearmodifiers Escape'); time.sleep(0.4)
if MAIN and active() != MAIN:
    sh('wmctrl -i -a ' + MAIN); time.sleep(0.35)
sh('xdotool mousemove %d %d; sleep 0.3' % (x, y))
base = grab('/tmp/mc_b.raw', W, H)
res = {'ok': False, 'tries': 0, 'changed': 0, 'size': [W, H]}
for i in range(6):
    sh('xdotool click 3'); time.sleep(0.5)
    cur = grab('/tmp/mc_c.raw', W, H)
    n = dif(base, cur)
    res['tries'] = i + 1; res['changed'] = n
    if n > 300:
        res['ok'] = True
        break
    base = cur
print(json.dumps(res))
'''


SWEEP_PY = r'''
import json, subprocess

def run(c):
    try:
        p = subprocess.run(['bash', '-lc', c], capture_output=True, text=True, timeout=20)
        return p.stdout or ''
    except Exception:
        return ''

def num(lines, key):
    for l in lines:
        if l.startswith(key + '='):
            try:
                return int(l.split('=', 1)[1])
            except Exception:
                return 0
    return 0

res = {'ok': True, 'px': None, 'py': None, 'cands': []}
try:
    ids = [l for l in run('xdotool search --onlyvisible --class wechat 2>/dev/null').split() if l.strip().isdigit()]
    if ids:
        loc = run('xdotool getmouselocation --shell').splitlines()
        res['px'] = num(loc, 'X')
        res['py'] = num(loc, 'Y')
        for wid in ids:
            g = run('xdotool getwindowgeometry --shell ' + wid).splitlines()
            X = num(g, 'X'); Y = num(g, 'Y'); W = num(g, 'WIDTH'); H = num(g, 'HEIGHT')
            if W >= 700 and H >= 400:
                continue
            if W < 40 or H < 25:
                continue
            # v5.10：绝不动真对话框（选择文件/另存为 600x418 type=DIALOG）。被 unmap 后
            # 微信的模态循环还在，主窗整块变「点不动」（12-18 实测：发送对话框被扫走后按钮全失灵）
            tp = (run('xprop -id ' + wid + ' _NET_WM_WINDOW_TYPE 2>/dev/null') or '').upper()
            if 'DIALOG' in tp or (W >= 480 and H >= 320):
                continue
            inside = (X - 6) <= res['px'] <= (X + W + 6) and (Y - 6) <= res['py'] <= (Y + H + 6)
            res['cands'].append({'id': wid, 'rect': [X, Y, W, H], 'inside': inside})
except Exception as ex:
    res['ok'] = False
    res['err'] = repr(ex)
print(json.dumps(res))
'''


def sweep_ready():
    """容器内清扫脚本是否与源码一致。"""
    try:
        want = hashlib.md5(SWEEP_PY.lstrip().encode('utf-8')).hexdigest()
        rc, out, err = sh('md5sum /tmp/wx_sweeper.py 2>/dev/null | cut -d" " -f1', timeout=20)
        have = (out or '').strip().splitlines()[-1].strip() if (out or '').strip() else ''
        if have and have == want:
            return True
        log('sweeper: script stale (' + have + ' != ' + want + ') -> reinstall')
    except Exception as ex:
        log('sweeper: ready check failed ' + repr(ex))
    return False


def sweep_install():
    try:
        tmp = '/tmp/wx_sweeper_tmp.py'
        with open(tmp, 'w') as f:
            f.write(SWEEP_PY.lstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/wx_sweeper.py'], capture_output=True, text=True, timeout=60)
        log('sweeper: script installed')
    except Exception as ex:
        log('sweeper: install failed ' + repr(ex))


SWEEP_SEEN = {}
SWEEP_STATS = {'ticks': 0, 'last': 0.0, 'err': ''}


def sweep_once():
    if not sweep_ready():
        sweep_install()
    rc, out, err = sh('python3 /tmp/wx_sweeper.py', timeout=40)
    for line in reversed((out or '').strip().splitlines()):
        line = line.strip()
        if line.startswith('{'):
            try:
                return json.loads(line)
            except Exception:
                break
    return {'ok': False, 'err': (err or out or '')[-160:]}


def sweep_loop():
    """每 1.5s 扫一次微信遗留的 UTILITY 小窗：鼠标不在其上且连续 2 次仍挂着就 unmap（表现为『搜索框残影』）。"""
    log('sweeper: loop start')
    while True:
        try:
            d = sweep_once()
            now = time.time()
            SWEEP_STATS['ticks'] += 1
            SWEEP_STATS['last'] = now
            if not d.get('ok'):
                SWEEP_STATS['err'] = str(d.get('err'))
            cands = d.get('cands') or []
            ids = set(c['id'] for c in cands)
            for k in list(SWEEP_SEEN):
                if k not in ids:
                    SWEEP_SEEN.pop(k, None)
            acted = []
            for c in cands:
                if c.get('inside'):
                    SWEEP_SEEN.pop(c['id'], None)
                    continue
                t0 = SWEEP_SEEN.get(c['id'])
                if t0 is None:
                    SWEEP_SEEN[c['id']] = now
                    continue
                if now - t0 < 2.0:
                    continue
                sh('xdotool windowunmap ' + c['id'], timeout=20)
                acted.append(c)
                SWEEP_SEEN.pop(c['id'], None)
            if acted:
                log('sweeper: unmapped ' + json.dumps(acted, ensure_ascii=False))
        except Exception as ex:
            log('sweeper: err ' + repr(ex))
        time.sleep(1.5)


def menuclick_ready():
    try:
        want = hashlib.md5(MENUCLICK_PY.lstrip().encode('utf-8')).hexdigest()
        rc, out, err = sh('md5sum /tmp/wx_menuclick.py 2>/dev/null | cut -d" " -f1', timeout=20)
        have = (out or '').strip().splitlines()[-1].strip() if (out or '').strip() else ''
        if have and have == want:
            return True
        log('menuclick: script stale (' + have + ' != ' + want + ') -> reinstall')
    except Exception as ex:
        log('menuclick: ready check failed ' + repr(ex))
    return False


def menuclick_install():
    try:
        tmp = '/tmp/wx_menuclick_tmp.py'
        with open(tmp, 'w') as f:
            f.write(MENUCLICK_PY.lstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/wx_menuclick.py'], capture_output=True, text=True, timeout=60)
        log('menuclick: script installed')
    except Exception as ex:
        log('menuclick: install failed ' + repr(ex))


def menuclick(x, y, main_id=''):
    """在容器的 X 里右键 (x,y) 直到画面真有变化（像素差分），返回 {ok,tries,changed}。"""
    if not menuclick_ready():
        menuclick_install()
    cmd = 'python3 /tmp/wx_menuclick.py %d %d %s' % (int(x), int(y), main_id or '')
    rc, out, err = sh(cmd, timeout=120)
    last = (out or '').strip().splitlines()
    for line in reversed(last):
        line = line.strip()
        if line.startswith('{'):
            try:
                return json.loads(line)
            except Exception:
                break
    return {'ok': False, 'tries': 0, 'changed': 0, 'err': (err or out or '')[-160:]}


def wx_main_xid():
    """微信主窗的 X11 id（_NET_CLIENT_LIST 里面积最大的那个）。"""
    try:
        rc, out, err = sh('xprop -root _NET_CLIENT_LIST', timeout=20)
        ids = re.findall(r'0x[0-9a-fA-F]+', out or '')
        best, best_area = '', 0
        for wid in ids:
            rc2, o2, e2 = sh('xwininfo -id ' + wid + ' 2>/dev/null', timeout=20)
            m = re.search(r'Width:\s*(\d+)', o2 or '')
            n = re.search(r'Height:\s*(\d+)', o2 or '')
            if not (m and n):
                continue
            area = int(m.group(1)) * int(n.group(1))
            if area > best_area:
                best_area, best = area, wid
        return best
    except Exception as ex:
        log('wx_main_xid failed ' + repr(ex))
        return ''


def menu_probe(x, y, tries=2):
    """右键 (x,y) 并读出菜单项：先像素差分确认菜单真的弹出，再读 a11y（有延迟，多轮）。"""
    for k in range(tries):
        r = menuclick(x, y, wx_main_xid())
        log('menu_probe: click ' + str(r)[:160])
        if not r.get('ok'):
            continue
        for j in range(8):
            its = menu_items()
            if its:
                return its
            time.sleep(0.2)
        sh('xdotool key --clearmodifiers Escape', timeout=15)
        time.sleep(0.3)
    return []


MEDIA_SPAN_PY = r'''
import subprocess, sys, os, re
from collections import Counter
x, y, w, h = [int(v) for v in sys.argv[1:5]]

def grab(W, H):
    p = '/tmp/span.raw'
    try:
        os.remove(p)
    except Exception:
        pass
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'x11grab',
                    '-video_size', '%dx%d' % (W, H), '-i', ':20', '-frames:v', '1',
                    '-pix_fmt', 'gray', '-f', 'rawvideo', p], check=False)
    try:
        d = open(p, 'rb').read()
    except Exception:
        return b''
    return d if len(d) == W * H else b''

d = b''
W = H = 0
try:
    _r = subprocess.run(['bash', '-lc', 'export DISPLAY=:20; xrandr --current'], capture_output=True, text=True)
    _m = re.search(r'current (\d+) x (\d+)', (_r.stdout or ''))
    if _m:
        W, H = int(_m.group(1)), int(_m.group(2))
except Exception:
    W = H = 0
cands = [(W, H)] if W and H else []
cands += [(1088, 592), (1110, 600), (1110, 592), (1110, 634), (1112, 600), (1144, 600), (1112, 634)]
for (Wt, Ht) in cands:
    if Wt <= 0 or Ht <= 0:
        continue
    dd = grab(Wt, Ht)
    if dd:
        d, W, H = dd, Wt, Ht
        break
if not d:
    print('ERR')
    sys.exit(0)
y0 = max(0, y); y1 = min(H, y + h)
x0 = max(0, x); x1 = min(W, x + w)
cnt = Counter()
for yy in range(y0, y1):
    row = d[yy * W:(yy + 1) * W]
    for xx in range(x0, x1, 2):
        cnt[row[xx]] += 1
if not cnt:
    print('NONE')
    sys.exit(0)
bg = cnt.most_common(1)[0][0]
mask_cols = []
for xx in range(x0, x1):
    n = 0
    for yy in range(y0, y1):
        if abs(d[yy * W + xx] - bg) > 18:
            n += 1
    mask_cols.append((xx, n))
runs = []
cur = None
for xx, n in mask_cols:
    if n >= 3:
        cur = [xx, xx] if cur is None else [cur[0], xx]
    else:
        if cur and cur[1] - cur[0] >= 20:
            runs.append(tuple(cur))
        cur = None
if cur and cur[1] - cur[0] >= 20:
    runs.append(tuple(cur))
if not runs:
    print('NONE')
    sys.exit(0)
best = None
best_score = 0
for (a, b) in runs:
    if a < x0 + 40 and (x1 - a) > 300:
        continue
    span = b - a
    cover = 0
    for yy in range(y0, y1):
        base = yy * W
        c = 0
        for xx in range(a, b + 1, 2):
            if abs(d[base + xx] - bg) > 18:
                c += 1
        if c * 2 >= span * 0.4:
            cover += 1
    if cover < 25:
        continue
    score = span * cover
    if score > best_score:
        best_score = score
        best = (a, b, cover)
if not best:
    best = (runs[0][0], runs[0][1], 0)
print(best[0], best[1], best[2])
'''


def media_span_ready():
    want = hashlib.md5(MEDIA_SPAN_PY.rstrip().encode('utf-8')).hexdigest()
    rc, out, err = sh('md5sum /tmp/wx_span.py 2>/dev/null', timeout=20)
    got = ((out or '').strip().split(' ') or [''])[0]
    return got == want


def media_span_install():
    tmp = '/tmp/wx_span.tmp'
    try:
        with open(tmp, 'w') as f:
            f.write(MEDIA_SPAN_PY.rstrip())
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/tmp/wx_span.py'], capture_output=True, text=True, timeout=60)
        log('media_span: script installed')
    except Exception as ex:
        log('media_span: install failed ' + repr(ex))


def media_span(x, y, w, h):
    """返回媒体气泡里真正有画面的横向范围 (x0, x1)，失败返回 None。"""
    if not media_span_ready():
        media_span_install()
    rc, out, err = sh('python3 /tmp/wx_span.py %d %d %d %d 2>/dev/null' % (int(x), int(y), int(w), int(h)), timeout=30)
    ln = (out or '').strip().splitlines()
    if not ln:
        return None
    p = ln[-1].split()
    try:
        x0, x1 = int(p[0]), int(p[1])
    except Exception:
        return None
    log('media_span: ' + ' '.join(p)[:160])
    return (x0, x1) if x1 - x0 >= 12 else None


def media_points(rx, ry):
    """候选点击点：图片/视频气泡先按「真正有画面的横向范围」撒点，再退回调用方坐标。"""
    pts = []
    try:
        bl = bubbles_list()
        for it in (bl.get('items') or []):
            if it.get('kind') not in ('image', 'video'):
                continue
            if not (rx >= it['x'] - 4 and rx <= it['x'] + it['w'] + 4 and ry >= it['y'] - 4 and ry <= it['y'] + it['h'] + 4):
                continue
            y = it['y'] + int(it['h'] * 0.5)
            sp = media_span(it['x'], it['y'], it['w'], it['h'])
            if sp:
                x0, x1 = sp
                for f in (0.5, 0.3, 0.7, 0.15, 0.85):
                    pts.append((x0 + int((x1 - x0) * f), y))
            for f in (0.5, 0.72, 0.3):
                pts.append((it['x'] + int(it['w'] * f), y))
            break
    except Exception as ex:
        log('media_points err ' + repr(ex)[:120])
    pts.append((int(rx), int(ry)))
    seen = []
    for p in pts:
        if p not in seen:
            seen.append(p)
    return seen[:5]


DIALOG_PY = r'''
import json, os
os.environ.setdefault('DISPLAY', ':20')
res = {'ok': True, 'title': '', 'roles': [], 'buttons': [], 'exists': False}
YES = chr(26159)
NO = chr(21542)
CANCEL = chr(21462) + chr(28040)
SAVE = chr(20445) + chr(23384)
REPLACE = chr(26367) + chr(25442)
SAVEAS = chr(21478) + chr(23384) + chr(20026)
EXISTS = chr(24050) + chr(23384) + chr(22312)
try:
    import gi
    gi.require_version('Atspi', '2.0')
    from gi.repository import Atspi
    Atspi.init()
    d = Atspi.get_desktop(0)

    def walk(e):
        try:
            n = e.get_name() or ''
            role = e.get_role_name() or ''
            r = e.get_extents(Atspi.CoordType.SCREEN)
            if role in ('alert', 'dialog', 'frame') and (SAVEAS in n or 'Save' in n):
                res['title'] = n
                res['roles'].append(role)
            if EXISTS in n:
                res['exists'] = True
            if role == 'button' and n and r.width > 0 and r.height > 0:
                if n in (YES, NO, CANCEL, SAVE, REPLACE):
                    res['buttons'].append({'name': n, 'rect': [r.x, r.y, r.width, r.height]})
            for i in range(e.get_child_count()):
                walk(e.get_child_at_index(i))
        except Exception:
            pass
    for i in range(d.get_child_count()):
        walk(d.get_child_at_index(i))
except Exception as ex:
    res = {'ok': False, 'err': repr(ex), 'title': '', 'roles': [], 'buttons': [], 'exists': False}
print(json.dumps(res, ensure_ascii=False))
'''


def dialog_ready():
    want = hashlib.md5(DIALOG_PY.strip().encode('utf-8')).hexdigest()
    try:
        _rc, _o, _e = sh('test -s /tmp/wx_dialog.py && echo yes', timeout=20)
        if 'yes' not in (_o or ''):
            return False
        _rc2, _o2, _e2 = sh('md5sum /tmp/wx_dialog.py 2>/dev/null', timeout=20)
        cur = (_o2 or '').split()
        if cur and cur[0] == want:
            return True
        log('dialog: script stale (' + (cur[0] if cur else 'none') + ' != ' + want + ') -> reinstall')
        return False
    except Exception:
        return False


def dialog_install():
    try:
        with open('/tmp/wx_dialog_py.tmp', 'w', encoding='utf-8') as fh:
            fh.write(DIALOG_PY.strip() + chr(10))
        sh('docker cp /tmp/wx_dialog_py.tmp ' + CONTAINER + ':/tmp/wx_dialog.py', timeout=40)
        log('dialog: script installed')
    except Exception as ex:
        log('dialog: install failed ' + repr(ex))


def dialog_state():
    if not dialog_ready():
        dialog_install()
    _rc, _o, _e = sh('python3 /tmp/wx_dialog.py', timeout=60)
    out = _o or ''
    for line in reversed(out.strip().splitlines()):
        line = line.strip()
        if line.startswith('{'):
            try:
                return json.loads(line)
            except Exception:
                pass
    return {'ok': False, 'title': '', 'buttons': [], 'exists': False}


def stuck_close():
    """关掉卡住的「另存为」/覆盖确认框（点 否 → 取消），返回是否已干净。"""
    for i in range(4):
        st = dialog_state()
        if not (st.get('title') or st.get('exists')):
            return True
        # 先用 pelorus 引用点（最可靠，Qt 自绘控件也能定位）
        for w in pelorus_windows():
            if w.get('id') in (pelorus_main(),):
                continue
            tt = str(w.get('title') or '')
            if '另存为' not in tt and 'Save' not in tt:
                continue
            txt = look(w.get('id'))
            refs = save_look_refs(txt)
            pick2 = None
            for ref, desc in refs:
                if re.search(r'button|按钮', desc, re.I) and re.search(r'(取消|否|Cancel|No)', desc):
                    if re.search(r'(是|Yes)', desc):
                        continue
                    pick2 = (ref, desc)
                    break
            if pick2:
                r2 = save_tool('click', {'ref': pick2[0]})
                log('dialog: pelorus close ' + str(w.get('id')) + ' ' + pick2[1][:60] + ' -> ' + str(r2)[:80])
                time.sleep(0.8)
                continue
        btns = st.get('buttons') or []
        pick = None
        for nm in (chr(21542), chr(21462) + chr(28040)):
            for b in btns:
                if b.get('name') == nm:
                    pick = b
                    break
            if pick:
                break
        log('dialog: stuck(' + str(st.get('title')) + ' exists=' + str(st.get('exists')) + ') pick=' + (pick['name'] if pick else 'none'))
        if not pick:
            break
        x, y, w, h = pick['rect']
        sh('xdotool mousemove %d %d; sleep 0.12; xdotool click 1' % (x + w // 2, y + h // 2), timeout=20)
        oplog('微信点击', True, arg='坐标 (%d,%d)' % (x + w // 2, y + h // 2), msg='对话框按钮「' + str(pick.get('name') or '') + '」@' + str(st.get('title') or ''))
        time.sleep(0.7)
    st = dialog_state()
    return not (st.get('title') or st.get('exists'))


def bubble_save(x, y):
    """对聊天里的图片/视频气泡：微信右键菜单 → 另存为 → 落 outbox，返回 {ok,name,size,path}。
    结果只放 SAVE['last']，不进 pending（避免客户端另存为弹窗抢），由调用方按需下载。
    """
    if SAVE.get('busy'):
        return {'ok': False, 'reason': 'busy'}
    SAVE['busy'] = True
    SAVE['last'] = None
    try:
        try:
            log('bubble_save: stuck_close -> ' + str(stuck_close()))
        except Exception as _ex:
            log('bubble_save: stuck_close err ' + repr(_ex))
        for _w, _t in save_dialog_ids():
            log('bubble_save: close leftover dialog ' + str(_w) + ' ' + str(_t))
            sh('xdotool key --clearmodifiers Escape', timeout=15)
            time.sleep(0.35)
            sh('xdotool key --clearmodifiers Escape', timeout=15)
            time.sleep(0.35)
        rx, ry = int(x), int(y)
        its = []
        tried = []
        for (px, py) in media_points(rx, ry):
            tried.append([px, py])
            its = menu_probe(px, py)
            if its:
                break
        names = [m.get('name') for m in its]
        log('bubble_save: menu (' + str(len(names)) + ') ' + repr(names)[:200] + ' pts=' + repr(tried)[:120])
        pick = None
        for m in its:
            n = m.get('name') or ''
            if any(k in n for k in SAVE_MENU_KEYS) and (chr(21462) + chr(28040)) not in n:
                pick = m
                break
        if not pick:
            sh('xdotool key --clearmodifiers Escape', timeout=15)
            log('bubble_save: no save-as item in menu')
            return {'ok': False, 'reason': 'no-save-item', 'items': names}
        rc_ = pick.get('rect') or []
        if len(rc_) == 4:
            px, py, pw, ph = [int(v) for v in rc_]
        else:
            px, py, pw, ph = int(pick['x']), int(pick['y']), int(pick['w']), int(pick['h'])
        cx = px + pw // 2
        cy = py + ph // 2
        log('bubble_save: click ' + str(pick.get('name')) + ' @' + str(cx) + ',' + str(cy))
        sh('xdotool mousemove %d %d; sleep 0.12; xdotool click 1' % (cx, cy), timeout=20)
        oplog('微信点击', True, arg='坐标 (%d,%d)' % (cx, cy), msg='气泡菜单「' + str(pick.get('name') or '') + '」')
        wid = None
        title = ''
        for i in range(60):
            ids = save_dialog_ids()
            if ids:
                wid, title = ids[0]
                break
            time.sleep(0.2)
        if not wid:
            log('bubble_save: no save dialog after menu click')
            return {'ok': False, 'reason': 'no-dialog'}
        SAVE['drag'] = True
        try:
            save_handle(wid, title)
        finally:
            SAVE['drag'] = False
        res = SAVE.get('last')
        if not res:
            log('bubble_save: save_handle produced nothing')
            return {'ok': False, 'reason': 'save-failed'}
        log('bubble_save: ok ' + str(res.get('name')) + ' ' + str(res.get('size')) + 'B')
        return {'ok': True, 'name': res.get('name'), 'size': res.get('size'), 'path': res.get('path')}
    except Exception as ex:
        log('bubble_save err ' + repr(ex))
        return {'ok': False, 'reason': 'error ' + repr(ex)[:160]}
    finally:
        SAVE['busy'] = False


def msgfile_find(name):
    """在 /config/xwechat_files 下找同名文件，返回宿主路径（最新 mtime）。"""
    name = os.path.basename((name or '').replace(chr(92), '/'))
    if not name:
        return None
    fp0 = os.path.join(SAVE['dir'], name)
    try:
        st0 = os.stat(fp0)
        if st0.st_size > 0:
            return (st0.st_mtime, fp0, st0.st_size)
    except Exception:
        pass
    roots = [os.path.join(DATA, 'xwechat_files')]
    best = None
    for root in roots:
        for dirpath, dirnames, filenames in os.walk(root):
            if '/msg/file/' not in (dirpath + '/') and not dirpath.endswith('/msg/file'):
                pass
            if name in filenames:
                fp = os.path.join(dirpath, name)
                try:
                    st = os.stat(fp)
                except Exception:
                    continue
                if st.st_size <= 0:
                    continue
                if best is None or st.st_mtime > best[0]:
                    best = (st.st_mtime, fp, st.st_size)
    return best


WX_OP_LABEL = {'click': '微信点击', 'type': '微信输入', 'key': '微信按键', 'window': '微信窗口',
               'scroll': '微信滚动', 'drag': '微信拖拽'}


def _wx_arg(args):
    try:
        d = {}
        for k, v in (args or {}).items():
            d[k] = v[:60] if isinstance(v, str) else v
        return json.dumps(d, ensure_ascii=False)[:140]
    except Exception:
        return str(args)[:140]


def _wx_tool_oplog(name, args, ok, txt, ms=None, extra=''):
    """v5.12.6：把一次对微信的 pelorus 操作落 oplog（只读的 look 不落）。"""
    if str(name) == 'look':
        return
    op = WX_OP_LABEL.get(str(name), '微信操作')
    a = ((extra + ' ') if extra else '') + _wx_arg(args)
    m = ' '.join(str(txt or '').split())[:220]
    try:
        oplog(op, ok, arg=a[:160], msg=m, ms=ms)
    except Exception:
        pass


def save_tool(name, args, timeout=60):
    t0 = time.time()
    try:
        r = api_post('/api/pelorus/tool', {'name': name, 'arguments': args}, timeout=timeout)
        txt = r.get('text') or ''
        _wx_tool_oplog(name, args, True, txt, int((time.time() - t0) * 1000))
        return txt
    except Exception as ex:
        _wx_tool_oplog(name, args, False, repr(ex), int((time.time() - t0) * 1000))
        return 'ERR ' + repr(ex)


def save_handle(wid, title):
    """pelorus 无障碍接管「另存为」：填 outbox 全路径 → 点保存 → 等落盘 → 入 pending。
    绝不盲发按键（v5.4.7 盲发 ctrl+v+Return 曾把路径粘进聊天框发给了好友）。
    """
    SAVE['seen'][str(wid)] = time.time()
    sh('mkdir -p ' + SAVE['dir'] + ' && chmod 777 ' + SAVE['dir'], timeout=20)
    before = set(save_ls())
    log('save: dialog id=' + str(wid) + ' title=' + str(title))
    txt = look(wid)
    if not txt:
        log('save: look empty -> abort (no blind keys)')
        return
    log('save: a11y len=' + str(len(txt)))
    for i in range(0, min(len(txt), 1800), 600):
        log('save: A11Y ' + str(i) + ' ' + txt[i:i + 600].replace(chr(10), ' | '))
    refs = save_look_refs(txt)
    fld = save_pick_field(refs)
    btn = save_pick_button(refs)
    log('save: field=' + repr(fld) + ' btn=' + repr(btn))
    if not fld:
        log('save: no filename field -> abort (no blind keys)')
        oplog('另存为（微信文件）', False, '', '没找到另存为对话框的文件名输入框')
        return
    name = save_suggest_name(fld[1]) or ('wxfile-' + time.strftime('%Y%m%d-%H%M%S'))
    ext = os.path.splitext(name)[1] or ''
    # xdotool/pelorus 打中文会丢字，故一律用纯 ASCII 的唯一临时名落盘，成功后改回原名
    wname = 'wxdl-' + str(int(time.time() * 1000)) + ext
    target = SAVE['dir'] + '/' + wname
    sh('rm -f ' + shell_q(target), timeout=20)
    before.discard(name)
    log('save: type ref=' + fld[0] + ' -> ' + target)
    if 'ERR' in save_tool('type', {'ref': fld[0], 'text': target, 'replace': True}):
        log('save: type failed')
    time.sleep(0.6)
    # v5.13.x（2026-12-31 09:19 用户「点另存为会失败，再试一次成功」）：对话框刚打开时文件列表还没加载完
    #   （a11y 里没有文件条目）→ 这时 type 进去的路径会在加载完成时被重置回默认文件名 → 点保存就存到
    #   默认目录（/config/Desktop/原名）→ outbox 收不到 → 判失败。这里 look 回读文件名框确认还是目标路径，
    #   不是就重填（look 会让旧 ref 失效，所以顺手把 btn/fld 换成新的）。
    for _v in range(3):
        _t = look(wid) or ''
        _refs = save_look_refs(_t)
        _f = save_pick_field(_refs)
        _b = save_pick_button(_refs)
        _cur = _f[1] if _f else ''
        if target in _cur:
            fld = _f or fld
            btn = _b or btn
            break
        log('save: field verify got=' + repr(_cur[:100]) + ' -> retype')
        if _f:
            save_tool('type', {'ref': _f[0], 'text': target, 'replace': True})
            fld = _f
            btn = _b or btn
        time.sleep(0.6)
    hit = 'none'
    for attempt in range(3):
        if btn:
            r = save_tool('click', {'ref': btn[0]})
        else:
            r = save_tool('key', {'keys': 'Return'}, timeout=30)
        log('save: commit try ' + str(attempt + 1) + ' -> ' + str(r)[:120])
        if 'earlier look' in r or 'has changed' in r:
            txt = look(wid)
            refs = save_look_refs(txt)
            f2 = save_pick_field(refs)
            btn = save_pick_button(refs)
            log('save: re-look field=' + repr(f2) + ' btn=' + repr(btn))
            if f2 and f2[0] != (fld[0] if fld else ''):
                save_tool('type', {'ref': f2[0], 'text': target, 'replace': True})
                time.sleep(0.4)
            continue
        hit = 'ok'
        break
    # 覆盖确认框：可能作为 alert 子节点出现在同一对话框里，也可能是新窗口
    for i in range(4):
        time.sleep(0.4)
        see = look(wid) or ''
        for w in pelorus_windows():
            if w.get('id') in (wid, pelorus_main()):
                continue
            see += chr(10) + (look(w.get('id')) or '')
        if not re.search(r'(已存在|替换|覆盖|already exists|Replace)', see):
            if i == 0:
                continue
            break
        cf = save_pick_confirm(save_look_refs(see))
        log('save: overwrite prompt -> ' + repr(cf))
        if not cf:
            break
        save_tool('click', {'ref': cf[0]})
        time.sleep(0.6)
    got = None
    for i in range(40):
        time.sleep(0.4)
        cand = [x for x in save_ls() if x not in before]
        if wname in cand:
            cand = [wname]
        elif name in cand:
            cand = [name]
        if cand:
            a = save_sz(cand[0])
            time.sleep(0.5)
            b = save_sz(cand[0])
            if b and a == b:
                got = cand[0]
                break
        if i == 10 and save_dialog_ids() and hit != 'ok':
            log('save: dialog still open, retry commit')
            if btn:
                save_tool('click', {'ref': btn[0]})
            else:
                save_tool('key', {'keys': 'Return'}, timeout=30)
    if not got:
        log('save: nothing landed in outbox (cancelled or blocked)')
        oplog('另存为（微信文件）', False, name or '', '没拿到落盘文件（取消或被挡）')
        return
    if name and got != name:
        try:
            # v5.12.9：这一段跑在宿主进程上，/config 只在容器里 → 必须先 ctr_to_host，否则
            # os.path.exists 永远 False → os.rename FileNotFoundError（另存为永远叫 wxdl-xxx）
            hdir = ctr_to_host(SAVE['dir'])
            sp = os.path.join(hdir, got)
            dp = os.path.join(hdir, name)
            if os.path.exists(dp):
                try:
                    os.remove(dp)
                except Exception:
                    pass
            os.replace(sp, dp)
            log('save: renamed ' + got + ' -> ' + name)
            got = name
        except Exception as e:
            log('save: rename failed ' + repr(e))
    host = ctr_to_host(SAVE['dir'] + '/' + got)
    item = {'id': got + '#' + str(int(time.time())), 'name': got,
            'path': host, 'size': save_sz(got), 'ts': int(time.time())}
    with SAVE_LOCK:
        SAVE['last'] = dict(item)
        if not SAVE.get('drag'):
            SAVE['pending'].append(item)
    log('save: exported ' + got + ' -> ' + host + (' (drag)' if SAVE.get('drag') else ''))
    oplog('另存为（微信文件）', True, got, '已导出：' + host)


def save_watch():
    log('save_watch: start (outbox ' + SAVE['dir'] + ')')
    while True:
        try:
            if SAVE.get('busy'):
                time.sleep(0.3)
                continue
            now = time.time()
            for k in list(SAVE['seen'].keys()):
                if now - SAVE['seen'][k] > 240:
                    SAVE['seen'].pop(k, None)
            for wid, title in save_dialog_ids():
                if str(wid) in SAVE['seen']:
                    continue
                try:
                    save_handle(wid, title)
                except Exception as ex:
                    log('save: handle failed ' + repr(ex))
        except Exception as ex:
            log('save_watch err ' + repr(ex))
        time.sleep(1.0)


def clean_name(n):
    n = (n or '').replace(chr(92), '/')
    n = os.path.basename(n)
    for c in [":", "*", "?", '"', "<", ">", "|", chr(0), chr(10), chr(13)]:
        n = n.replace(c, '_')
    n = n.strip().lstrip(".")
    if not n:
        n = 'file-' + time.strftime('%Y%m%d-%H%M%S')
    return n


def save_to_desktop(name, data):
    target = os.path.join(DESKTOP, name)
    try:
        with open(target, 'wb') as f:
            f.write(data)
    except Exception as ex:
        log('direct write failed, fallback docker cp: ' + repr(ex))
        tmp = os.path.join(RUN, 'up-' + str(int(time.time() * 1000)))
        with open(tmp, 'wb') as f:
            f.write(data)
        subprocess.run(['docker', 'cp', tmp, CONTAINER + ':/config/Desktop/' + name], capture_output=True, timeout=180)
        try:
            os.remove(tmp)
        except Exception:
            pass
    q = chr(34)
    p = q + "/config/Desktop/" + name + q
    sh('chmod 644 ' + p + ' ; chown 1000:1000 ' + p + ' ; ls -l ' + p, timeout=30)
    return target


def save_perms(name):
    """v5.8（小欧 / D8）：流式落盘后与 save_to_desktop 同款的权限修正（容器内 uid 1000 可读写）"""
    q = chr(34)
    p = q + "/config/Desktop/" + name + q
    sh('chmod 644 ' + p + ' ; chown 1000:1000 ' + p + ' ; ls -l ' + p, timeout=30)


def host_copy(src, dst):
    """v5.8（小欧 / D9）：宿主侧文件复制（大文件：中转目录 → Desktop 发送源），失败降级 docker cp"""
    try:
        with open(src, 'rb') as fi, open(dst, 'wb') as fo:
            while True:
                chunk = fi.read(1 << 20)
                if not chunk:
                    break
                fo.write(chunk)
        return True
    except Exception as ex:
        log('host_copy direct failed: ' + repr(ex))
    try:
        p = subprocess.run(['docker', 'cp', src, CONTAINER + ':/config/Desktop/' + os.path.basename(dst)],
                           capture_output=True, timeout=1800)
        return p.returncode == 0
    except Exception as ex:
        log('host_copy docker cp failed: ' + repr(ex))
        return False


def click_send_btn(wid, x, y, ww, hh):
    cx = x + BTN_X
    cy = y + hh - BTN_DY
    sh('wmctrl -i -a ' + wid + ' ; sleep 0.3', timeout=30)
    sh('xdotool mousemove ' + str(cx) + ' ' + str(cy) + ' click 1', timeout=30)
    oplog('微信点击', True, arg='坐标 (%d,%d)' % (cx, cy), msg='微信「发送」按钮')
    return cx, cy


def wx_btn_ref(name_sub):
    """v5.9（2026-12-18）：在微信主窗无障碍树里按名字找「可点」按钮的 ref（如「发送文件」）。
    返回 (pelorus 窗口号, ref)，找不到返回 (None, None)。带 [no position] / disabled 的行不算。"""
    wid = pelorus_main()
    if not wid:
        return None, None
    txt = look(wid)
    for line in (txt or '').splitlines():
        if 'button "' not in line or name_sub not in line:
            continue
        if 'no position' in line or 'disabled' in line:
            continue
        m = re.search(r'\[(e\d+)\]', line)
        if m:
            return wid, m.group(1)
    return None, None


def pelorus_click_ref(ref):
    t0 = time.time()
    try:
        r = api_post('/api/pelorus/tool', {'name': 'click', 'arguments': {'ref': ref}}, timeout=30)
        log('pelorus click ' + str(ref) + ' -> ' + str(r)[:200])
        _wx_tool_oplog('click', {'ref': ref}, True, (r or {}).get('text') or '', int((time.time() - t0) * 1000))
        return True
    except Exception as ex:
        log('pelorus click ' + str(ref) + ' failed: ' + repr(ex))
        _wx_tool_oplog('click', {'ref': ref}, False, repr(ex), int((time.time() - t0) * 1000))
        return False


def open_send_dialog(wid, x, y, ww, hh):
    """v5.9：打开「发送文件」对话框。先点无障碍 ref（按钮位置随窗口/布局变，硬编码坐标 12-18 实测点空），
    找不到 ref 或没弹出才退回旧坐标点击。返回 (dlg_id or None, how)。"""
    cx = x + BTN_X
    cy = y + hh - BTN_DY
    _w, ref = wx_btn_ref(chr(21457) + chr(36865) + chr(25991) + chr(20214))
    if ref and pelorus_click_ref(ref):
        dlg = wait_dialog(6.0)
        if dlg is not None:
            return dlg, 'ref ' + ref
        log('ref click on send-file button opened no dialog; fallback to coords')
    sh('wmctrl -i -a ' + wid + ' ; sleep 0.25', timeout=30)
    sh('xdotool mousemove ' + str(cx) + ' ' + str(cy) + ' click 1', timeout=30)
    oplog('微信点击', True, arg='坐标 (%d,%d)' % (cx, cy), msg='「发送文件」按钮（坐标点击）')
    dlg = wait_dialog(6.0)
    return dlg, 'xy ' + str(cx) + ',' + str(cy)


def wait_dialog(seconds=6.0):
    end = time.time() + seconds
    while time.time() < end:
        time.sleep(0.25)
        ds = dialog_ids()
        if ds:
            return ds[-1][0]
    return None


def fill_path(path, mode='paste', dlg=None):
    # 关键：先把焦点给「选择文件」对话框，否则 ctrl+v 会粘到微信输入框里（表现为输入框出现一行路径文本）
    # v5.9：dlg 是 pelorus 窗口号、不是 X11 窗口 id（wmctrl -i -a 44 是空操作），改用 look(dlg) 把对话框提到前台
    if dlg:
        look(dlg)
        time.sleep(0.2)
    if mode == 'type':
        sh('xdotool key --clearmodifiers ctrl+a', timeout=30)
        sh('xdotool type --delay 150 ' + shell_q(path) + ' ; sleep 0.4', timeout=90)
        return 'type'
    # 剪贴板粘贴：xdotool type 对中文会丢字（实测 "小店二安装明细.xls" 少了一个「装」）
    rc, out, err = sh('if command -v xclip >/dev/null 2>&1; then printf %s ' + shell_q(path) +
                      ' | xclip -selection clipboard && sleep 0.2 && xdotool key --clearmodifiers ctrl+a && sleep 0.15' +
                      ' && xdotool key --clearmodifiers ctrl+v && sleep 0.4 && echo PASTED; else echo NO_XCLIP; fi', timeout=60)
    if 'PASTED' in (out or ''):
        return 'paste'
    log('clipboard paste unavailable: ' + ((err or '') + (out or ''))[:160])
    return fill_path(path, mode='type')


def wait_path_filled(dlg, path, secs=2.5):
    # 读对话框无障碍树，确认「文件名称」里真的写进了路径
    end = time.time() + secs
    base = os.path.basename(path)
    while time.time() < end:
        t = look(dlg)
        if path in t or (base and ('"' + base) in t):
            return True
        # v5.11.1：无障碍树不一定读得输入框里的值（文件名在列表里也常在屏外看不到）——
        # 「打开」按钮从 disabled 变成可用，才是「路径已写进输入框且有效」的可靠信号
        for ln in (t or '').splitlines():
            if 'button' in ln and ('打开' in ln or 'Open' in ln):
                if 'disabled' not in ln:
                    return True
                break
        time.sleep(0.3)
    return False


def dismiss_dialogs():
    """关掉残留的「选择文件/另存为」对话框：优先点无障碍里的「取消」按钮（v5.10，盲发 Return 会触发「文件未找到」弹框）。"""
    for i in range(3):
        ds = dialog_ids()
        if not ds:
            return True
        for wid, _t in ds:
            hit = None
            for ref, desc in save_look_refs(look(wid)):
                if re.search(r'button|按钮', desc, re.I) and ('取消' in desc or 'Cancel' in desc):
                    hit = ref
                    break
            if hit:
                pelorus_click_ref(hit)
            else:
                sh('xdotool key --clearmodifiers Escape', timeout=30)
        time.sleep(0.8)
    return not dialog_ids()

def pick_watch():
    # 轮询远端窗口：出现微信的「选择文件」框就通知网页侧，让它弹本机资源管理器
    while True:
        time.sleep(1.0)
        try:
            if PICK['sending'] or SEND_LOCK.locked():
                continue
            ds = dialog_ids()
            if ds:
                if not PICK['pending']:
                    PICK['pending'] = True
                    PICK['ts'] = time.time()
                    log('pick: seen file dialog ' + str([d[1] for d in ds]))
                    set_job(stage='pick', pct=0, msg='微信里点了「发送文件」，请在电脑上选择文件', ok=None, name='', step='pick-wait')
            elif PICK['pending'] and (time.time() - PICK['ts']) > 3.0:
                PICK['pending'] = False
                log('pick: file dialog closed')
                if JOB.get('stage') == 'pick':
                    set_job(stage='idle', pct=0, msg='', ok=None, name='', step='pick-closed')
        except Exception as ex:
            log('pick_watch: ' + repr(ex))


def chat_text():
    # 微信会重建窗口，id 变了 look 就会失败 -> 这里重取一次，避免误判「没有打开的会话」
    wid = pelorus_main()
    txt = look(wid)
    if send_btn_state(txt) is None:
        time.sleep(0.6)
        wid2 = pelorus_main()
        if wid2 and wid2 != wid:
            t2 = look(wid2)
            if t2:
                txt = t2
    return txt


def send_btn_state(txt):
    # None=没有发送按钮（没打开会话）；True=可发送（输入区有内容）；False=禁用（空）
    for line in (txt or '').splitlines():
        if 'button "' + chr(21457) + chr(36865) + '"' in line:
            return 'disabled' not in line
    return None


def send_file(name):
    # v5.11.1：一次只让一个 /api/send 进微信 —— 队列中的请求等前一个做完（客户端 fetch 无超时，能等）
    if not SEND_LOCK.acquire(False):
        SEND_Q['wait'] += 1
        log('send: queued ' + name + ' (waiting=' + str(SEND_Q['wait']) + ')')
        try:
            SEND_LOCK.acquire()
        finally:
            SEND_Q['wait'] -= 1
            log('send: dequeue ' + name)
    PICK['sending'] = True
    PICK['pending'] = False
    try:
        return _send_file(name)
    finally:
        PICK['sending'] = False
        PICK['pending'] = False
        SEND_LOCK.release()


def send_pick_open(refs):
    """「选择文件」对话框里的「打开」按钮（排除取消）。"""
    for ref, desc in refs:
        if not re.search(r'button|按钮', desc, re.I):
            continue
        if '取消' in desc or 'Cancel' in desc:
            continue
        if re.search(r'(打开|Open)', desc):
            return (ref, desc)
    return None


def send_fill_ref(dlg, path):
    """v5.10：用 pelorus 无障碍把路径填进「选择文件」对话框（替代 xdotool 粘贴，焦点不丢）。
    成功（点掉「打开」让对话框关闭）返回 True。"""
    txt = look(dlg)
    refs = save_look_refs(txt)
    fld = save_pick_field(refs)
    log('send: look len=' + str(len(txt)) + ' field=' + repr(fld))
    if not fld:
        return False
    r = save_tool('type', {'ref': fld[0], 'text': path, 'replace': True})
    log('send: type ref=' + fld[0] + ' -> ' + str(r)[:120])
    time.sleep(0.25)
    if not wait_path_filled(dlg, path, 1.2):
        log('send: ref type not confirmed in dialog ' + str(dlg))
        return False
    # 实测（v5.10）：点「打开」按钮不会关闭对话框，回车才会确认路径
    sh('xdotool key Return', timeout=30)
    time.sleep(0.5)
    return True


# ===== v5.10.2：微信自己的「正在上传 NN%」跟踪 =====
# 只挂不发（AUTO_SEND=0）时，文件挂进输入框后由用户在微信里按回车/点「发送」；
# 之后微信会在消息列表里显示「文件 进度: NN% <name> <大小> 上传中」，传完变成普通气泡。
# 这个线程把那条进度读出来写进 JOB，助手卡片就能一路跟到「已发送」。
WX_UP_WAIT = float(os.environ.get('WX_UPLOAD_WAIT_SEC', '300'))    # 挂上后等用户按回车的最长期
WX_UP_MAX = float(os.environ.get('WX_UPLOAD_MAX_SEC', '3600'))     # 单次上传最长期
WX_UP_GRACE = float(os.environ.get('WX_UPLOAD_IDLE_SEC', '45'))    # 进度消失后等消息落地的宽限
UPLOAD_WATCH = {'gen': 0}


def wx_upload_pct(txt, name):
    """读微信自报的上传进度：0..100；没在上传返回 None"""
    if not txt or name not in txt:
        return None
    for line in txt.splitlines():
        if name in line and '上传中' in line:
            m = re.search(r'进度\s*[:：]?\s*(\d{1,3})\s*%', line)
            return min(100, int(m.group(1))) if m else 0
    return None


def wx_file_landed(txt, name):
    """消息列表里出现了 <name> 的普通气泡（不再是「上传中」那行）"""
    for line in (txt or '').splitlines():
        if name in line and '文件' in line and '上传中' not in line and '文件传输助手' not in line:
            return True
    return False


def watch_wx_upload(name, gen, base_cnt=0):
    """盯微信自己那条「正在上传 NN%」，直到消息落地 / 被取消 / 超时"""
    t0 = time.time()
    seen = False
    pct = -1
    gone_at = 0.0
    while UPLOAD_WATCH['gen'] == gen:
        time.sleep(1.2)
        if UPLOAD_WATCH['gen'] != gen:
            return
        jb = job_dict()
        if jb.get('name') != name or jb.get('stage') in ('send', 'fail', 'upload-fail'):
            return      # 换了一次新的发送 / 这条已经被判失败
        if SEND_LOCK.locked():
            continue    # v5.11.1：有发送在进行时别 look —— 每次 look 都会把对方的 pelorus ref 作废
        if time.time() - t0 > (WX_UP_MAX if seen else WX_UP_WAIT):
            if seen:
                set_job(stage='done', pct=100, ok=True, step='wx upload unconfirmed',
                        msg='已交给微信上传，但没看到完成提示，请到微信里看一眼')
                oplog('微信上传文件', True, name, '等确认超时：没看到微信的完成提示')
            return      # 没等到回车 → 保持「已放入输入框」原样
        try:
            txt = chat_text()
        except Exception:
            continue
        p = wx_upload_pct(txt, name)
        if p is not None:
            seen = True
            gone_at = 0.0
            if p != pct:
                pct = p
                set_job(stage='upload', pct=p, ok=None, step='wx upload ' + str(p),
                        msg='微信正在上传 %d%%' % p)
            continue
        # v5.11.2：小文件传得太快，1.2s 一次的 look 一次都看不到「上传中 NN%」——
        # 消息列表里这个名字的出现次数比「刚挂上时」多，就说明已经发出去了
        if txt.count(name) > base_cnt:
            set_job(stage='done', pct=100, ok=True, step='wx upload done',
                    msg='已发送：' + name + '（微信上传完成）')
            log('wx upload done ' + name + ' (cnt ' + str(base_cnt) + '->' + str(txt.count(name)) + ')')
            oplog('微信上传文件', True, name, '已发送（微信上传完成）')
            return
        if not seen:
            continue
        if wx_file_landed(txt, name):
            set_job(stage='done', pct=100, ok=True, step='wx upload done',
                    msg='已发送：' + name + '（微信上传完成）')
            log('wx upload done ' + name)
            oplog('微信上传文件', True, name, '已发送（微信上传完成）')
            return
        if not gone_at:
            gone_at = time.time()
        if time.time() - gone_at > WX_UP_GRACE:
            set_job(stage='done', pct=100, ok=True, step='wx upload unconfirmed',
                    msg='已交给微信上传，但没看到完成提示，请到微信里看一眼')
            log('wx upload unconfirmed ' + name)
            oplog('微信上传文件', True, name, '进度条消失但没看到落地消息（超时宽限）')
            return


def _send_file(name):
    SEND_LAST['retry'] = True
    path = '/config/Desktop/' + name
    UPLOAD_WATCH['gen'] += 1
    set_job(stage='send', pct=8, msg='正在定位微信窗口', ok=None, name=name, step='start ' + name)
    # v5.10.1：微信硬上限 —— >1G 的文件选进对话框回车后弹「无法发送超过1G的文件」，消息根本不发出去
    # 注意：path 是容器里的 /config/Desktop/...（给对话框敲的），宿主机上要按 DESKTOP 取大小
    try:
        fsz = os.path.getsize(os.path.join(DESKTOP, name))
    except OSError:
        fsz = 0
    if fsz > WECHAT_MAX_FILE:
        set_job(stage='fail', pct=0, ok=False, name=name, step='too big ' + str(fsz),
                msg='微信无法发送超过 1G 的文件（当前 %.2f GB），请压缩或分卷后再发' % (fsz / 1073741824.0))
        return False
    dismiss_wx_popup()
    w = wx_win()
    if not w:
        set_job(stage='fail', pct=0, msg='没找到微信窗口，请先登录微信', ok=False)
        return False
    area, wid, x, y, ww, hh, title, widnum = w
    set_job(pct=18, msg='正在激活微信窗口', step='win ' + wid + ' ' + str(ww) + 'x' + str(hh) + '+' + str(x) + '+' + str(y))
    sh('wmctrl -i -a ' + wid + ' ; sleep 0.3', timeout=30)
    before = chat_text()
    if before and send_btn_state(before) is None:
        log('send: no chat open (chat_text len=%d main=%r head=%r)' % (len(before), pelorus_main(), before[:160]))
        set_job(stage='fail', pct=0, msg='当前没有打开的会话，请先在微信里点开一个聊天窗口', ok=False, step='no chat open')
        return False
    set_job(pct=30, msg='正在打开发送文件对话框', step='open send-file dialog')
    dlg, how = open_send_dialog(wid, x, y, ww, hh)
    log('send dialog ' + str(dlg) + ' via ' + str(how))
    if dlg is None:
        set_job(stage='fail', pct=0, msg='没能打开选择文件对话框（微信可能不在前台）', ok=False, step='no dialog')
        return False
    # v5.12.20：对话框已打开（可能已填过路径 / 已关掉）→ 失败后不能自动重试，否则可能再挂一份
    SEND_LAST['retry'] = False
    attached = False
    modes = ['ref', 'paste', 'type']
    # v5.11.2：pelorus 无障碍 type(ref) 会把中文丢掉（实测「测试-发送流程-5111.txt」→「测试--5111.txt」，
    # 「打开」按钮一直 disabled）→ 含非 ASCII 的文件名直接走 paste（xclip 剪贴板，实测可靠）
    if any(ord(ch) > 127 for ch in name):
        modes = ['paste', 'type']
    for i, mode in enumerate(modes):
        set_job(pct=45, msg='对话框已打开，正在填入路径' + ('（重试）' if i else ''), step='dialog ' + str(dlg) + ' ' + mode)
        used = None
        if mode == 'ref':
            used = 'ref' if send_fill_ref(dlg, path) else None
            if not used:
                log('send: ref fill failed in dialog ' + str(dlg))
        else:
            used = fill_path(path, mode, dlg=dlg)
            if not wait_path_filled(dlg, path, 1.5):
                log('fill not confirmed in dialog ' + str(dlg) + ' mode=' + str(used))
                set_job(pct=50, msg='路径没填进对话框，正在重试', step='fill-unconfirmed ' + str(used))
                used = None
            if used:
                sh('xdotool key Return', timeout=30)
                time.sleep(0.6)
        if not dialog_ids():
            # 对话框关了：用「发送」按钮是否可用判断是否真的挂上了（待发附件不会出现在无障碍文本里）
            # v5.10.1：刚挂上时「发送」按钮可能晚 1~2 秒才可用（65MB PDF 实测），改成轮询 2.4s；
            # 若微信弹了模态提示框（>1G 等）就立刻收掉并报真实原因。
            after = chat_text()
            st = send_btn_state(after)
            for _ in range(8):
                if st is True or st is None or wx_popup_ids():
                    break
                time.sleep(0.25)
                after = chat_text()
                st = send_btn_state(after)
            if st is True:
                attached = True
                set_job(pct=70, msg='文件已挂到输入框', step='attached (' + str(used) + ')')
                break
            if st is None:
                set_job(stage='fail', pct=0, msg='微信没有打开的会话，请先点开一个聊天', ok=False, step='no chat after attach')
                return False
            if wx_popup_ids():
                dismiss_wx_popup()
                set_job(stage='fail', pct=0, msg='微信弹框提示无法发送（多半是文件超过 1G）', ok=False, step='wx popup after ' + str(used))
                return False
            log('attach try ' + str(i) + ': dialog closed but send button still disabled (' + str(used) + ')')
            set_job(pct=50, msg='文件没挂上，正在重试', step='retry after ' + str(used))
        else:
            log('attach try ' + str(i) + ': dialog still open, dialogs=' + str([d[1] for d in dialog_ids()]))
            set_job(pct=50, msg='路径没被接受，正在重试', step='dialog still open after ' + str(used))
            dismiss_dialogs()
        if i == len(modes) - 1:
            break
        time.sleep(0.3)
        dlg, how = open_send_dialog(wid, x, y, ww, hh)
        if dlg is None:
            dismiss_wx_popup()
            time.sleep(1.0)
            dlg, how = open_send_dialog(wid, x, y, ww, hh)
        if dlg is None:
            break
    if not attached:
        # 失败也必须把「文件未找到」这类模态框关掉，否则它会压住整个页面（用户表现为「点不动」）
        dismiss_dialogs()
        dismiss_wx_popup()
        set_job(stage='fail', pct=0, msg='没能把文件挂进输入框（路径可能无效）', ok=False, step='dialog still open')
        return False
    # 焦点回到聊天输入区，等用户自己按回车发送
    sh('wmctrl -i -a ' + wid + ' ; sleep 0.5', timeout=30)
    if AUTO_SEND:
        set_job(pct=85, msg='正在发送', step='auto send')
        sh('xdotool key Return', timeout=30)
        time.sleep(1.4)
        after = chat_text()
        ok = after.count(name) > before.count(name)
        if ok:
            set_job(stage='done', pct=100, msg='已发送：' + name, ok=True, step='verified in message list')
        else:
            set_job(stage='done', pct=100, msg='已点了发送，但没在消息列表里找到它，请人工确认', ok=True, step='unverified')
        return ok
    time.sleep(0.6)
    after = chat_text()
    staged = send_btn_state(after) is True
    set_job(stage='done', pct=100, msg='已放入输入框，按回车发送', ok=True, step='staged' + ('' if staged else ' (unverified)'))
    # v5.10.2：挂进输入框不是终点 —— 起个线程盯微信自己那条「正在上传 NN%」，直到消息落地
    try:
        threading.Thread(target=watch_wx_upload, args=(name, UPLOAD_WATCH['gen'], after.count(name)), daemon=True).start()
    except Exception as e:
        log('watch start fail ' + str(e))
    return True


def shell_q(s):
    return chr(39) + s.replace(chr(39), chr(39) + chr(92) + chr(39) + chr(39)) + chr(39)


def parse_multipart(body, ctype):
    m = re.search(r'boundary=([^;]+)', ctype or '')
    if not m:
        return None, None
    b = ('--' + m.group(1).strip().strip(chr(34))).encode('utf-8')
    for part in body.split(b):
        if b'filename=' not in part:
            continue
        head, sep, rest = part.partition(b'\r\n\r\n')
        if not sep:
            continue
        mm = re.search(rb'filename="?([^"\r\n;]*)', head)
        if not mm:
            continue
        nm = mm.group(1).decode('utf-8', 'replace')
        data = rest
        if data.endswith(b'\r\n'):
            data = data[:-2]
        return nm, data
    return None, None


def qs_get(q, key):
    for kv in (q or '').split('&'):
        if kv.startswith(key + "="):
            return urllib.parse.unquote(kv[len(key) + 1:])
    return ''


# ===================== 5.4 双向剪贴板 / 中转目录 / 传输历史 =====================
# 容器内 clipwatch.sh 采样的落盘目录（容器 /config = 宿主 DATA）
CLIPSHARE = os.path.join(DATA, 'clipshare')
CLIPSHARE_CT = '/config/clipshare'
RELAY_DEFAULT = '/config/relay'
RELAY = {'dir': RELAY_DEFAULT}
CLIP_MAX_MB = int(os.environ.get('WX_CLIP_MAX_MB', '64'))
# v5.8（小欧 / D8）：/api/upload 请求体超过该值走流式落盘（只留 O(64KB) 缓冲，不整块 rfile.read 进内存）
UPLOAD_MEM_MAX = int(os.environ.get('WX_UPLOAD_MEM_MAX', str(8 * 1024 * 1024)))
# v5.8（小欧 / D9 / FR-D4）：≥该 MB 数的上传「强制走中转」——先落中转目录（经中转），再复制到 Desktop 作发送源；策略可经环境变量配置
RELAY_BIG_MB = int(os.environ.get('WX_RELAY_BIG_MB', '20'))
# v5.10.1：微信硬上限：单文件 >1G 选进对话框回车后弹「无法发送超过1G的文件」，消息不发出去
WECHAT_MAX_FILE = int(os.environ.get('WX_WECHAT_MAX_FILE', str(1024 * 1024 * 1024)))
TRANSFER_MAX = int(os.environ.get('WX_TRANSFER_MAX', '50'))   # v5.12.16 DEL-04：传输历史自动保留最近 50 条
TRANSFER_SEQ = 0
CLIP_LOCK = threading.Lock()
CLIPWATCH_ENABLED = os.environ.get('WX_CLIPWATCH', '1').lower() in ('1', 'true', 'yes', 'on')
WATCH = {'ok': None, 'msg': '', 'ts': 0.0}

# ---- P2-1 加固 ----
# 可选访问令牌：设置环境变量 WX_SIDECAR_TOKEN，或写入 <RUN>/sidecar-token / clipshare/token 后生效。
# 未配置时保持原有「无鉴权」行为（不破坏客户端），配置后 /api/* 需带 ?t= 或 X-Token。
SIDECAR_TOKEN = (os.environ.get('WX_SIDECAR_TOKEN') or '').strip()


def _load_sidecar_token():
    global SIDECAR_TOKEN
    if SIDECAR_TOKEN:
        return SIDECAR_TOKEN
    for tp in (os.path.join(RUN, 'sidecar-token'), os.path.join(CLIPSHARE, 'token')):
        try:
            with open(tp, 'r', encoding='utf-8', errors='replace') as f:
                t = (f.read() or '').strip()
            if t:
                SIDECAR_TOKEN = t
                return t
        except Exception:
            pass
    return ''


ECHO_LOCK = threading.Lock()
ECHO_HASHES = []          # [(hash, ts)] 侧车最近写入剪贴板的 hash（P3-7 并发 POST 不互相覆盖）
ECHO_KEEP_SEC = 30
HOFF_ASYNC_MB = int(os.environ.get('WX_HANDOFF_ASYNC_MB', '4'))


def b64(data):
    return base64.b64encode(data).decode('ascii')


def sh_in(cmd, data, timeout=120):
    """像 sh()，但把 data 从 stdin 送进容器（避免超长命令行/引号问题）"""
    full = ['docker', 'exec', '-i', CONTAINER, 'bash', '-lc', 'export DISPLAY=' + DISPLAY + '; ' + cmd]
    try:
        p = subprocess.run(full, input=data, capture_output=True, timeout=timeout)
    except Exception as ex:
        return 1, '', 'exec failed: ' + repr(ex)
    return p.returncode, (p.stdout or b'').decode('utf-8', 'replace'), (p.stderr or b'').decode('utf-8', 'replace')


def ctr_cat(path, timeout=120):
    """docker exec cat 取容器文件，失败返回 None"""
    try:
        p = subprocess.run(['docker', 'exec', CONTAINER, 'cat', path], capture_output=True, timeout=timeout)
    except Exception as ex:
        log('ctr_cat ' + path + ' failed: ' + repr(ex))
        return None
    if p.returncode != 0:
        return None
    return p.stdout or b''


def ctr_to_host(p):
    p = p or ''
    if p == '/config':
        return DATA
    if p.startswith('/config/'):
        return os.path.join(DATA, p[len('/config/'):])
    return p


def host_to_ctr(p):
    p = p or ''
    if p == DATA:
        return '/config'
    if p.startswith(DATA + '/'):
        return '/config/' + p[len(DATA) + 1:]
    return p


def clipshare_read(name):
    """优先宿主直读（root 跑侧车时 /config 可读），无权限降级 docker exec cat"""
    hp = os.path.join(CLIPSHARE, name)
    try:
        with open(hp, 'rb') as f:
            return f.read()
    except Exception:
        return ctr_cat(CLIPSHARE_CT + '/' + name)


def clipshare_write(name, data):
    """写 /config/clipshare/<name>：先试宿主直写，失败降级 docker exec cat >"""
    hp = os.path.join(CLIPSHARE, name)
    try:
        os.makedirs(CLIPSHARE, exist_ok=True)
        tmp = hp + '.tmp' + str(int(time.time() * 1000))
        with open(tmp, 'wb') as f:
            f.write(data)
        os.replace(tmp, hp)
        return True
    except Exception:
        pass
    q = shell_q(CLIPSHARE_CT + '/' + name)
    rc, out, err = sh_in('mkdir -p ' + shell_q(CLIPSHARE_CT) + ' && cat > ' + q, data, timeout=120)
    if rc != 0:
        log('clipshare_write ' + name + ' failed: ' + (err or out)[:200])
        return False
    return True


def put_container_file(ctpath, data):
    hp = ctr_to_host(ctpath)
    try:
        d = os.path.dirname(hp)
        if d:
            os.makedirs(d, exist_ok=True)
        tmp = hp + '.tmp' + str(int(time.time() * 1000))
        with open(tmp, 'wb') as f:
            f.write(data)
        os.replace(tmp, hp)
        return True
    except Exception:
        pass
    # P3-4：降级写入也要原子替换，别把正在被 bash 读取的脚本（如 clipwatch.sh）就地截断
    q = shell_q(ctpath)
    tmpq = shell_q(ctpath + '.tmp.' + str(int(time.time() * 1000)))
    cmd = ('mkdir -p ' + shell_q(os.path.dirname(ctpath) or '/tmp') +
           ' && cat > ' + tmpq + ' && mv -f ' + tmpq + ' ' + q)
    rc, out, err = sh_in(cmd, data, timeout=120)
    if rc != 0:
        log('put_container_file ' + ctpath + ' failed: ' + (err or out)[:200])
        return False
    return True


def sha1_text(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()


def sha1_bytes(data):
    return hashlib.sha1(data).hexdigest()


def clip_echo_hash(h):
    """记录「侧车刚写进 X 剪贴板」的 hash，clipwatch 3 秒内据此忽略回声。

    P3-7：并发 POST 不再互相覆盖——echo.json 里保存最近的 hash 数组，
    同时保留顶层 "hash"（最新一条）以兼容旧版 clipwatch。
    """
    if not h:
        return
    now = int(time.time())
    try:
        with ECHO_LOCK:
            ECHO_HASHES.append((h, now))
            while ECHO_HASHES and (len(ECHO_HASHES) > 20 or now - ECHO_HASHES[0][1] > ECHO_KEEP_SEC):
                ECHO_HASHES.pop(0)
            hs = [x[0] for x in ECHO_HASHES]
            payload = {'hash': h, 'ts': now, 'hashes': hs}
        clipshare_write('echo.json', json.dumps(payload).encode('utf-8'))
    except Exception as ex:
        log('clip echo write failed: ' + repr(ex))


def clip_state():
    raw = clipshare_read('state.json')
    st = {}
    if raw:
        try:
            st = json.loads(raw.decode('utf-8', 'replace'))
        except Exception:
            st = {}
    if not isinstance(st, dict):
        st = {}
    kind = st.get('kind') or 'none'
    if kind not in ('text', 'image', 'file', 'none'):
        kind = 'none'
    try:
        seq = int(st.get('seq') or 0)
        size = int(st.get('size') or 0)
        ts = int(st.get('ts') or 0)
    except Exception:
        seq, size, ts = 0, 0, 0
    return {'ok': True, 'seq': seq, 'kind': kind, 'name': str(st.get('name') or ''), 'size': size,
            'ts': ts, 'mime': str(st.get('mime') or ''), 'hash': str(st.get('hash') or '')}


def clip_paths():
    raw = clipshare_read('files.txt') or b''
    out = []
    for line in raw.decode('utf-8', 'replace').splitlines():
        line = line.strip()
        if line:
            out.append(line)
    return out


def clip_pull(seq=None):
    st = clip_state()
    res = {'ok': True, 'seq': st['seq'], 'kind': st['kind'], 'name': st['name'],
           'size': st['size'], 'ts': st['ts']}
    # P3-2：尊重 ?seq=N——客户端拿到的 seq 若已过期，明确告知 stale，避免把新内容当旧事件
    if seq not in (None, ''):
        try:
            want = int(seq)
        except Exception:
            want = None
        if want is not None:
            res['requested_seq'] = want
            res['stale'] = (want != st['seq'])
    if st['kind'] == 'text':
        raw = clipshare_read('data.txt')
        res['text'] = (raw or b'').decode('utf-8', 'replace')
    elif st['kind'] == 'image':
        raw = clipshare_read('data.png') or b''
        res['data'] = b64(raw)
        res['mime'] = st.get('mime') or 'image/png'
    elif st['kind'] == 'file':
        cps = clip_paths()
        res['paths'] = [ctr_to_host(p) for p in cps]       # 契约：宿主路径
        res['paths_container'] = cps                        # 附带：容器路径
        res['urls'] = ['/api/clip/file?i=' + str(i) for i in range(len(cps))]
    return res


def relay_load():
    raw = clipshare_read('relay.json')
    if raw:
        try:
            d = json.loads(raw.decode('utf-8', 'replace')).get('dir')
            nd = norm_relay_dir(d)
            if nd:
                RELAY['dir'] = nd
        except Exception:
            pass
    return RELAY['dir']


RELAY_ROOT = '/config/relay'   # v5.8（小欧 / D3）：中转目录白名单根——只允许它下面的子树


def relay_dir_allowed(d):
    """v5.8（小欧 / D3 / AC-30）：中转目录白名单校验——只允许 /config/relay 子树（含根本身）。
    拒绝 /config/Desktop、/config/xwechat_files 等任意 /config/*：norm_relay_dir 收紧前
    一旦误配，/api/relay/clean 会把微信数据目录清空（cross-review-小美 D3）。"""
    try:
        nd = os.path.normpath(str(d or ''))
    except Exception:
        return False
    root = os.path.normpath(RELAY_ROOT)
    return nd == root or nd.startswith(root + '/')


def outbox_ctr():
    return os.path.normpath(SAVE['dir'])


def under_outbox(hp):
    """v5.8（小欧 / D4）：路径是否落在 outbox（/config/relay/outbox，另存为/导出待取区）子树内。
    relay_clean 不能删它（正在进行的导出会 404），relay_usage 也不该把它计入「占用」。"""
    try:
        ob = os.path.normpath(ctr_to_host(outbox_ctr()))
        p = os.path.normpath(str(hp or ''))
    except Exception:
        return False
    return p == ob or p.startswith(ob + os.sep)


def norm_relay_dir(d):
    d = (d or '').strip()
    if not d:
        return None
    if '\x00' in d:
        return None
    if d.startswith(DATA):
        d = '/config' + d[len(DATA):]
    if not d.startswith('/config/'):
        return None
    try:
        d = os.path.normpath(d)
    except Exception:
        return None
    if not d.startswith('/config/'):
        return None
    # v5.8（小欧 / D3）：收紧到 /config/relay 子树，且不能把中转目录指到 outbox（D4）
    if not relay_dir_allowed(d):
        return None
    if d == outbox_ctr() or d.startswith(outbox_ctr() + '/'):
        return None
    return d


def relay_save():
    clipshare_write('relay.json', json.dumps({'dir': RELAY['dir']}, ensure_ascii=False).encode('utf-8'))


def relay_ensure():
    d = RELAY['dir']
    # v5.8（小欧 / D10）：去掉 `; true` —— mkdir 真失败必须返回 False（chmod 是尽力而为、不作判据）
    rc, out, err = sh('mkdir -p ' + shell_q(d) + ' && { chmod 777 ' + shell_q(d) + ' 2>/dev/null || true; }', timeout=30)
    return rc == 0


def relay_ingest(src_ct, name, kind='out', size=0, src='', path=''):
    """把容器内文件复制一份到中转目录（同名则加时间戳后缀），并记 transfers"""
    name = clean_name(name)
    d = RELAY['dir']
    stem, ext = os.path.splitext(name)
    uniq = stem + '-' + time.strftime('%Y%m%d-%H%M%S') + '-' + str(int(time.time() * 1000) % 1000) + ext
    src_ct = host_to_ctr(src_ct) if str(src_ct).startswith(DATA) else src_ct
    if os.path.normpath(src_ct) == os.path.normpath(d + '/' + name):
        transfer_append(kind, name, size, d, status='done', pct=100, src=src, path=path)
        return src_ct
    cmd = ('mkdir -p %s ; dst=%s/%s ; if [ -e "$dst" ]; then dst=%s/%s ; fi ; '
           'cp -f -- %s "$dst" && printf "%%s\\n" "$dst"') % (
        shell_q(d), shell_q(d), shell_q(name), shell_q(d), shell_q(uniq), shell_q(src_ct))
    rc, out, err = sh(cmd, timeout=180)
    dst = ''
    if rc == 0:
        for line in (out or '').splitlines():
            line = line.strip()
            if line.startswith('/config/') or line.startswith('/'):
                dst = line
    if not dst:
        log('relay_ingest ' + name + ' failed: ' + ((err or '') + (out or ''))[:200])
        transfer_append(kind, name, size, d, status='fail', pct=0, src=src, path=path)
        return None
    log('relay: ' + src_ct + ' -> ' + dst)
    transfer_append(kind, name, size, d, status='done', pct=100, src=src, path=path)
    return dst


def transfer_append(kind, name, size, d, status='done', pct=100, src='', path=''):
    global TRANSFER_SEQ
    with CLIP_LOCK:
        TRANSFER_SEQ += 1
        rec = {'id': '%d-%d' % (int(time.time() * 1000), TRANSFER_SEQ), 'dir': d,
               'name': name, 'size': int(size or 0), 'ts': int(time.time()),
               'kind': kind, 'status': status, 'pct': int(pct), 'src': src}
        if path:
            rec['path'] = ctr_to_host(path) if str(path).startswith('/config') else path
    line = (json.dumps(rec, ensure_ascii=False) + '\n').encode('utf-8')
    try:
        os.makedirs(CLIPSHARE, exist_ok=True)
        with open(os.path.join(CLIPSHARE, 'transfers.jsonl'), 'ab') as f:
            f.write(line)
        return rec
    except Exception:
        pass
    rc, out, err = sh_in('mkdir -p ' + shell_q(CLIPSHARE_CT) + ' && cat >> ' + shell_q(CLIPSHARE_CT + '/transfers.jsonl'),
                         line, timeout=60)
    if rc != 0:
        log('transfer append failed: ' + (err or out)[:160])
    return rec


def transfers_read():
    raw = None
    hp = os.path.join(CLIPSHARE, 'transfers.jsonl')
    try:
        with open(hp, 'rb') as f:
            f.seek(0, 2)
            n = f.tell()
            f.seek(max(0, n - 4 * 1024 * 1024))
            raw = f.read()
    except Exception:
        raw = None
    if raw is None:
        try:
            p = subprocess.run(['docker', 'exec', CONTAINER, 'bash', '-lc',
                                'tail -n 500 /config/clipshare/transfers.jsonl 2>/dev/null'],
                               capture_output=True, timeout=30)
            raw = p.stdout or b''
        except Exception:
            raw = b''
    items = []
    for line in raw.decode('utf-8', 'replace').splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rec = json.loads(line)
        except Exception:
            continue
        if not isinstance(rec, dict):
            continue
        rec.setdefault('id', '')
        rec.setdefault('dir', RELAY['dir'])
        rec.setdefault('name', '')
        rec.setdefault('size', 0)
        rec.setdefault('ts', 0)
        rec.setdefault('kind', '')
        rec.setdefault('status', 'done')
        rec.setdefault('pct', 100)
        items.append(rec)
    # v5.12.16 DEL-04：传输历史自动管理——7 天过期（配合 TRANSFER_MAX=50，满了自动滚动，无手动管理）
    try:
        _cut = time.time() - 7 * 86400
        items = [it for it in items if (not it.get('ts')) or float(it.get('ts') or 0) >= _cut]
    except Exception:
        pass
    items = items[-TRANSFER_MAX:]
    items.reverse()
    return items


def relay_usage(max_items=50):
    """v5.7（小欧 / FR-D3 / AC-30）：中转目录占用统计——文件数 + 总字节 + 最近文件清单。
    宿主直读优先（侧车 root 跑在宿主上，/config 挂载可读），失败降级 docker exec du/find。"""
    d = RELAY['dir']
    hp = ctr_to_host(d)
    files_n = 0
    total = 0
    items = []
    try:
        for root, dirs, fns in os.walk(hp):
            dirs.sort()
            # v5.8（小欧 / D4）：outbox（另存为/导出待取区）不计入「占用」
            dirs[:] = [x for x in dirs if not under_outbox(os.path.join(root, x))]
            for fn in sorted(fns):
                fp = os.path.join(root, fn)
                try:
                    st = os.stat(fp)
                except Exception:
                    continue
                files_n += 1
                total += int(st.st_size or 0)
                if len(items) < int(max_items):
                    items.append({'name': os.path.relpath(fp, hp).replace(os.sep, '/'),
                                  'size': int(st.st_size or 0), 'mtime': int(st.st_mtime)})
        items.sort(key=lambda x: -x['mtime'])
        return {'ok': True, 'dir': d, 'hostdir': hp, 'files': files_n, 'bytes': total, 'items': items}
    except Exception as ex:
        log('relay usage host-read failed: ' + repr(ex))
    # 降级：容器侧 du / find（v5.8（小欧 / D4）：与宿主直读同口径，排除 outbox）
    rc, out, err = sh('du -sb --exclude=outbox ' + shell_q(d) + ' 2>/dev/null | cut -f1; find ' + shell_q(d) +
                      ' -path ' + shell_q(outbox_ctr()) + ' -prune -o -type f -print 2>/dev/null | wc -l', timeout=60)
    bytes_n, files_n = 0, 0
    try:
        lines = [x.strip() for x in (out or '').splitlines() if x.strip()]
        if len(lines) >= 2:
            bytes_n = int(lines[0])
            files_n = int(lines[1])
    except Exception:
        pass
    return {'ok': rc == 0, 'dir': d, 'hostdir': hp, 'files': files_n, 'bytes': bytes_n, 'items': [],
            'reason': '' if rc == 0 else ((err or out or 'du failed')[:200])}


def relay_clean(confirm=False):
    """v5.7（小欧 / FR-D3 / AC-30）：一键清理中转目录——只删文件、保留目录骨架；
    confirm=False 只做 dry-run 预览（将删多少），confirm=True 才真删（「清理需确认」服务端双保险）。
    清理动作记一条 transfers（FR-F5：状态变化 UI 可见）。
    v5.8（小欧 / D3/D4）：范围校验——只清理 /config/relay 子树内的中转目录（拒绝 DATA 根/任意 /config 路径），
    且跳过 outbox（/config/relay/outbox 另存为/导出待取文件不删、空目录不收）。"""
    d = RELAY['dir']
    hp = ctr_to_host(d)
    if not relay_dir_allowed(d):
        return {'ok': False, 'reason': 'refuse: 中转目录必须在 /config/relay 子树内（当前：' + str(d) + '）'}
    if not hp or os.path.normpath(hp) == os.path.normpath(DATA):
        return {'ok': False, 'reason': 'refuse to clean relay root'}
    if under_outbox(hp):
        return {'ok': False, 'reason': 'refuse to clean outbox'}
    victims = []
    removed = 0
    freed = 0
    skipped = 0
    try:
        if not os.path.isdir(hp):
            return {'ok': True, 'dir': d, 'hostdir': hp, 'removed': 0, 'freed': 0, 'files': 0, 'bytes': 0, 'dry': not confirm}
        for root, dirs, fns in os.walk(hp):
            dirs.sort()
            # v5.8（小欧 / D4）：outbox 子树整体跳过（不删文件、不动目录）
            dirs[:] = [x for x in dirs if not under_outbox(os.path.join(root, x))]
            for fn in sorted(fns):
                fp = os.path.join(root, fn)
                try:
                    sz = os.path.getsize(fp)
                except Exception:
                    sz = 0
                victims.append((fp, sz))
        usage_n = len(victims)
        usage_b = sum(x[1] for x in victims)
        if not confirm:
            return {'ok': True, 'dir': d, 'hostdir': hp, 'dry': True,
                    'files': usage_n, 'bytes': usage_b, 'removed': 0, 'freed': 0, 'keptOutbox': True}
        for fp, sz in victims:
            if under_outbox(fp):
                skipped += 1
                continue
            try:
                os.remove(fp)
                removed += 1
                freed += sz
            except Exception as ex:
                log('relay clean remove failed ' + fp + ': ' + repr(ex))
        # 清掉空子目录（保留中转根目录本身；outbox 子树不收）
        for root, dirs, fns in os.walk(hp, topdown=False):
            if os.path.normpath(root) == os.path.normpath(hp):
                continue
            if under_outbox(root):
                continue
            try:
                if not os.listdir(root):
                    os.rmdir(root)
            except Exception:
                pass
        msg = '中转目录清理（%d 个文件 / %s）' % (removed, fmt_size(freed))
        transfer_append('clean', msg, freed, d, status='done', pct=100, src='panel', path=d)
        log('relay clean: ' + d + ' removed %d files / %d bytes (outbox kept %d)' % (removed, freed, skipped))
        return {'ok': True, 'dir': d, 'hostdir': hp, 'dry': False,
                'files': usage_n, 'bytes': usage_b, 'removed': removed, 'freed': freed,
                'skippedOutbox': skipped, 'keptOutbox': True}
    except Exception as ex:
        log('relay clean failed: ' + repr(ex))
        return {'ok': False, 'reason': str(ex)[:200], 'removed': removed, 'freed': freed}


def fmt_size(n):
    n = int(n or 0)
    if n >= 1073741824:
        return '%.1f GB' % (n / 1073741824.0)
    if n >= 1048576:
        return '%.1f MB' % (n / 1048576.0)
    if n >= 1024:
        return '%d KB' % (n // 1024)
    return '%d B' % n


def _read_container_path(ctpath):
    if not ctpath or not ctpath.startswith('/config/'):
        return None
    hp = ctr_to_host(ctpath)
    try:
        with open(hp, 'rb') as f:
            return f.read()
    except Exception:
        return ctr_cat(ctpath)


def _ct_norm(p):
    p = (p or '').strip()
    if not p or '\x00' in p:
        return ''
    if p.startswith(DATA):
        p = '/config' + p[len(DATA):]
    try:
        return os.path.normpath(p)
    except Exception:
        return ''


def _in_dir(ct, base):
    if not ct or not base:
        return False
    ct = os.path.normpath(ct)
    base = os.path.normpath(base)
    return ct == base or ct.startswith(base + '/')


def clip_file_allowed(ctpath):
    """P2-1：/api/clip/file 只允许读「当前剪贴板文件清单」以及中转目录 / clipshare 内的文件，
    拒绝 /config/xwechat_files 等其它数据卷路径（避免聊天库被局域网任意页面直接下载）。"""
    ct = _ct_norm(ctpath)
    if not ct or not ct.startswith('/config/'):
        return ''
    if _in_dir(ct, CLIPSHARE_CT) or _in_dir(ct, RELAY['dir']):
        return ct
    try:
        for p in clip_paths():
            if _ct_norm(p) == ct:
                return ct
    except Exception:
        pass
    return ''


def _origin_allowed(origin, host_hdr):
    """CORS 收紧：只放行同主机 / 本机 / Electron 本地页的 Origin。"""
    o = (origin or '').strip().lower()
    if not o:
        return False
    if o == 'null' or o.startswith(('file://', 'app://', 'electron://', 'chrome-extension://')):
        return True
    try:
        oh = (urllib.parse.urlsplit(origin).hostname or '').lower()
    except Exception:
        oh = ''
    hh = (host_hdr or '').split(':')[0].strip('[]').lower()
    if oh and hh and oh == hh:
        return True
    return oh in ('127.0.0.1', 'localhost', '::1')


def activate_wx():
    w = wx_win()
    if not w:
        return False, ''
    wid = w[1]
    sh('wmctrl -i -a ' + wid + ' ; sleep 0.5', timeout=30)
    return True, wid


def clip_set_text(text):
    data = text.encode('utf-8')
    cmd = ('mkdir -p /tmp && base64 -d > /tmp/fnos-clip-text.txt && '
           'xclip -selection clipboard -t UTF8_STRING -i < /tmp/fnos-clip-text.txt && '
           'sleep 0.2 ; rm -f /tmp/fnos-clip-text.txt')
    return sh_in(cmd, base64.b64encode(data), timeout=60)


def clip_set_image(png):
    cmd = ('mkdir -p /tmp && base64 -d > /tmp/fnos-clip-image.png && '
           'xclip -selection clipboard -t image/png -i < /tmp/fnos-clip-image.png && '
           'sleep 0.2 ; rm -f /tmp/fnos-clip-image.png')
    return sh_in(cmd, base64.b64encode(png), timeout=120)


def clip_paste(text=None, png=None):
    ok, wid = activate_wx()
    if not ok:
        return 409, {'ok': False, 'reason': '没找到微信窗口，请先登录微信'}
    if png is not None:
        h = sha1_bytes(png)
        clip_echo_hash(h)          # 必须先记回声再写 xclip，否则采样线程可能抢在中间把新内容当「用户复制」
        time.sleep(0.05)
        rc, out, err = clip_set_image(png)
    else:
        text = text or ''
        h = sha1_text(text)
        clip_echo_hash(h)
        time.sleep(0.05)
        rc, out, err = clip_set_text(text)
    if rc != 0:
        log('clip paste write failed: ' + (err or out)[:200])
        return 502, {'ok': False, 'reason': '写容器剪贴板失败', 'detail': (err or out)[:300]}
    time.sleep(0.15)
    sh('xdotool key --clearmodifiers ctrl+v', timeout=30)
    log('clip: pasted ' + ('image ' + str(len(png)) + 'B' if png is not None else 'text ' + str(len(text)) + 'ch') + ' -> ' + wid)
    return 200, {'ok': True, 'hash': h, 'seq': clip_state()['seq']}


def clipwatch_src():
    here = os.path.dirname(os.path.abspath(__file__))
    return os.path.normpath(os.path.join(here, '..', 'vm', 'clipwatch.sh'))


def clipwatch_start():
    src = clipwatch_src()
    try:
        with open(src, 'rb') as f:
            data = f.read()
    except Exception as ex:
        WATCH['ok'] = False
        WATCH['msg'] = 'clipwatch.sh 不存在: ' + repr(ex)
        return False
    if not put_container_file('/config/clipwatch.sh', data):
        WATCH['ok'] = False
        WATCH['msg'] = '复制 clipwatch.sh 失败'
        return False
    sh('chmod +x /config/clipwatch.sh 2>/dev/null; true', timeout=20)
    try:
        # clipwatch.sh 自带 flock 单实例：重复拉起时新进程会立刻退出，不会双采
        p = subprocess.run(['docker', 'exec', '-d', CONTAINER, 'bash', '/config/clipwatch.sh'],
                           capture_output=True, text=True, timeout=30)
        ok = p.returncode == 0
        WATCH['ok'] = ok
        WATCH['msg'] = (p.stderr or '').strip()[:200] if not ok else 'running'
    except Exception as ex:
        WATCH['ok'] = False
        WATCH['msg'] = repr(ex)
        ok = False
    WATCH['ts'] = time.time()
    return ok


def clipwatch_loop():
    time.sleep(2.0)
    while True:
        try:
            if CLIPWATCH_ENABLED:
                relay_ensure()
                clipwatch_start()
        except Exception as ex:
            log('clipwatch_loop: ' + repr(ex))
        time.sleep(30)


# ---- v5.12（2026-12-25 用户）：聊天记录「导入 / 导出」临时同网模式 ----
#   微信的聊天记录导入/导出只走局域网发现（UDP 广播 / mDNS）+ 直连，必须手机与微信实例
#   在同一广播域。微信实例在 docker 桥（172.17.x）里，跟宿主机 LAN（如 192.168.31.x）
#   不是一个广播域 → 微信用「不在同一网络」拒绝。本模式临时给容器接一块 LAN 的 macvlan
#   网卡（eth1），并把 255.255.255.255/32、224.0.0.0/4 路由指到 eth1，让同 WiFi 的手机能
#   发现它；退出时断开网卡并把临时网络删掉。docker 命令跑在宿主机（侧车是宿主机 root 进程）。
LANNET = os.environ.get('WX_LAN_NET', 'wx-lan')
# v5.12.29（2026-12-29 家里机：同网模式期间微信窗打不开 ERR_CONNECTION_TIMED_OUT）：
#   容器挂上 macvlan（eth1）后内核自动多一条「<LAN网段> dev eth1」直连路由 → 从 LAN 进来的连接
#   （docker 发布的 6081/6083，客户端用 NAS 的 LAN IP）回包被它抢走，以 eth1 的 LAN 地址发出 →
#   对端收不到 → 超时。给「源地址 = 容器 docker 网桥地址」的包单独一张路由表（默认走 eth0），
#   容器自己发起的 LAN 流量（源地址是 eth1 的 LAN IP）不匹配，照旧走 eth1。
LANRT_TBL = os.environ.get('WX_LANMODE_RT_TABLE', '88')
# v5.12.2（2026-12-25 用户）：1 小时一刀切不够（网络拥堵 / 聊天记录太大）→ 改成「空闲超时」：
#   LANMODE_TTL 秒内没有流量才自动退出；容器 LAN 网卡还在收/发就自动续时（LANMN['last']）。
#   单次最长 LANMODE_MAX 秒（默认 6 小时）到点强制退出，防忘关。
LANMODE_TTL = int(os.environ.get('WX_LANMODE_TTL', '3600') or 3600)
LANMODE_MAX = int(os.environ.get('WX_LANMODE_MAX', '21600') or 21600)
LANMN = {'since': 0.0, 'last': 0.0, 'act': 0.0, 'net': None, 'iface': ''}
LANMODE_LOCK = threading.Lock()


def _ctr_lan_stats():
    """容器 LAN 网卡的 (rx, tx) 字节数：读容器 netns 的 /proc/net/dev（跳过 lo / eth0）。读不到返回 None。"""
    pid = _ctr_pid()
    if not pid or pid == '0':
        return None
    rc, out, _ = _hr(['nsenter', '-t', pid, '-n', 'cat', '/proc/net/dev'])
    if rc != 0 or not out:
        return None
    want = LANMN.get('iface') or ''
    for ln in out.splitlines():
        if ':' not in ln:
            continue
        nm, rest = ln.split(':', 1)
        nm = nm.strip()
        if nm in ('lo', 'eth0'):
            continue
        if want and nm != want:
            continue
        f = rest.split()
        try:
            return int(f[0]), int(f[8])
        except Exception:
            return None
    return None


def _hr(cmd, timeout=20):
    """宿主命令：返回 (rc, stdout, stderr)。"""
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return p.returncode, (p.stdout or '').strip(), (p.stderr or '').strip()
    except Exception as ex:
        return 255, '', repr(ex)[:200]


def lan_host_net():
    """宿主机物理局域网：{iface, ip, plen, gw, cidr}（跳过 docker 桥 / tailscale 等虚拟网卡）。"""
    rc, out, _ = _hr(['ip', '-4', '-o', 'addr', 'show', 'scope', 'global'])
    rc2, rd, _ = _hr(['ip', 'route', 'show', 'default'])
    gws = {}
    for ln in rd.splitlines():
        m = re.search(r'^default\s+via\s+(\d+\.\d+\.\d+\.\d+)\s+dev\s+(\S+)', ln)
        if m:
            gws.setdefault(m.group(2).split('@')[0], m.group(1))
    best = None
    for ln in out.splitlines():
        m = re.search(r'^\d+:\s+(\S+)\s+inet\s+(\d+\.\d+\.\d+\.\d+)/(\d+)', ln)
        if not m:
            continue
        ifn = m.group(1).split('@')[0]
        ip, plen = m.group(2), int(m.group(3))
        if ifn.startswith(('docker', 'br-', 'veth', 'virbr', 'tailscale', 'lo', 'dummy')):
            continue
        item = {'iface': ifn, 'ip': ip, 'plen': plen, 'gw': gws.get(ifn, '')}
        if item['gw']:
            best = item
            break
        if best is None:
            best = item
    if not best:
        return {}
    best['cidr'] = '%s/%d' % (best['ip'], best['plen'])
    return best


def lan_pick_ip(ip, plen):
    """在 LAN 子网里挑一个空闲地址（跳过宿主 IP、ping 不通且无 neigh 记录）。"""
    try:
        import ipaddress
        net = ipaddress.ip_network(ip + '/' + str(plen), strict=False)
        total = max(0, net.num_addresses - 2)
        hosts = list(net.hosts())
        cands = list(reversed(hosts[-24:]))
    except Exception:
        return ''
    for c in cands:
        s = str(c)
        if s == ip:
            continue
        rc, out, _ = _hr(['ip', 'neigh', 'show', s], timeout=5)
        if out.strip():
            continue
        rc, _, _ = _hr(['ping', '-c', '1', '-W', '1', s], timeout=4)
        if rc == 0:
            continue
        return s
    return ''


def _ctr_pid():
    rc, out, _ = _hr(['docker', 'inspect', '-f', '{{.State.Pid}}', CONTAINER])
    return out.strip() if rc == 0 else ''


def _ctr_eth0_info():
    """v5.12.29：容器主网卡（docker 桥，默认路由那条）的 网卡名/IP/网关 —— 同网模式回程策略路由用。"""
    pid = _ctr_pid()
    if not pid or pid == '0':
        return '', '', ''
    rc, out, _ = _hr(['nsenter', '-t', pid, '-n', 'ip', 'route', 'show', 'default'])
    dev = ''; gw = ''
    for ln in (out or '').splitlines():
        m = re.search(r'default via (\S+) dev (\S+)', ln)
        if m:
            gw = m.group(1)
            dev = m.group(2).split('@')[0]
            break
    if not dev:
        return '', '', ''
    rc, out2, _ = _hr(['nsenter', '-t', pid, '-n', 'ip', '-o', '-4', 'addr', 'show', 'dev', dev])
    m = re.search(r'inet (\d+\.\d+\.\d+\.\d+)/', out2 or '')
    return dev, (m.group(1) if m else ''), gw


def _lanmode_policy_on():
    """v5.12.29：给容器加回程策略路由（源地址=docker 网桥地址的包仍走 eth0）。可重复调用。"""
    pid = _ctr_pid()
    if not pid or pid == '0':
        return False
    dev0, ip0, gw0 = _ctr_eth0_info()
    if not (dev0 and ip0 and gw0):
        log('lanmode: policy-route skipped (eth0 info missing: dev=' + str(dev0) + ' ip=' + str(ip0) + ' gw=' + str(gw0) + ')')
        return False
    _hr(['nsenter', '-t', pid, '-n', 'ip', 'rule', 'del', 'from', ip0, 'lookup', LANRT_TBL])
    _hr(['nsenter', '-t', pid, '-n', 'ip', 'route', 'replace', 'default', 'via', gw0, 'dev', dev0, 'table', LANRT_TBL])
    _hr(['nsenter', '-t', pid, '-n', 'ip', 'rule', 'add', 'from', ip0, 'lookup', LANRT_TBL, 'pref', '100'])
    _rcR, outR, _eR = _hr(['nsenter', '-t', pid, '-n', 'ip', 'rule', 'show'])
    log('lanmode: policy-route from ' + ip0 + ' table ' + LANRT_TBL + ' via ' + gw0 + ' dev ' + dev0
        + ' | rules=' + ' '.join((outR or '').split())[:240])
    return True


def _lanmode_policy_off():
    """v5.12.29：撤掉同网模式加的策略路由（rule + 表 LANRT_TBL）。"""
    pid = _ctr_pid()
    if not pid or pid == '0':
        return False
    _d0, ip0, _g0 = _ctr_eth0_info()
    if ip0:
        _hr(['nsenter', '-t', pid, '-n', 'ip', 'rule', 'del', 'from', ip0, 'lookup', LANRT_TBL])
    _hr(['nsenter', '-t', pid, '-n', 'ip', 'route', 'flush', 'table', LANRT_TBL])
    log('lanmode: policy-route removed from=' + str(ip0))
    return True


def _ctr_iface_for(ip):
    pid = _ctr_pid()
    if not pid or pid == '0':
        return ''
    rc, out, _ = _hr(['nsenter', '-t', pid, '-n', 'ip', '-o', '-4', 'addr', 'show'])
    for ln in out.splitlines():
        if (' ' + ip + '/') in ln:
            m = re.search(r'^\d+:\s+(\S+)', ln)
            if m:
                return m.group(1).split('@')[0]
    return ''


def _ctr_nets():
    rc, out, _ = _hr(['docker', 'inspect', '-f', '{{json .NetworkSettings.Networks}}', CONTAINER])
    try:
        return json.loads(out or '{}') or {}
    except Exception:
        return {}


def lanmode_status():
    host = lan_host_net()
    now = time.time()
    st = {'ok': True, 'on': False, 'net': LANNET, 'ip': '', 'iface': '', 'ttl': LANMODE_TTL, 'max': LANMODE_MAX,
          'left': 0, 'capLeft': 0, 'busy': False, 'lan': host, 'ctr': CONTAINER}
    nets = _ctr_nets()
    if LANNET in nets:
        st['on'] = True
        st['ip'] = (nets.get(LANNET) or {}).get('IPAddress') or ''
        st['iface'] = _ctr_iface_for(st['ip']) if st['ip'] else ''
        if not LANMN.get('since'):
            # 侧车重启后内存里的 LANMN 丢了（容器还挂着 wx-lan 网卡）：补记 since/last/iface，否则 TTL 永远不生效
            LANMN['since'] = now
            LANMN['last'] = now
            if not LANMN.get('iface'):
                LANMN['iface'] = st['iface'] or ''
        since = LANMN.get('since') or now
        last = LANMN.get('last') or since
        st['left'] = max(0, int(LANMODE_TTL - (now - last)))
        st['capLeft'] = max(0, int(LANMODE_MAX - (now - since)))
        st['busy'] = bool(LANMN.get('act') and now - LANMN['act'] < 120)
    return st


def lanmode_enter():
    with LANMODE_LOCK:
        st = lanmode_status()
        if st.get('on'):
            st['already'] = True
            LANMN['since'] = LANMN.get('since') or time.time()
            LANMN['last'] = time.time()   # v5.12.2：再点一次「进入」= 续时
            # v5.12.29：已在同网模式也补一次回程策略路由（旧版侧车进过 / 侧车重启过的情况）
            try:
                _lanmode_policy_on()
            except Exception as ex:
                log('lanmode: policy-route error ' + repr(ex)[:160])
            return st
        host = st.get('lan') or {}
        if not host or not host.get('ip'):
            return {'ok': False, 'on': False, 'reason': '找不到宿主机的局域网网卡'}
        if not host.get('gw'):
            return {'ok': False, 'on': False, 'reason': '宿主机局域网没有默认网关'}
        try:
            import ipaddress
            net = ipaddress.ip_network(host['cidr'], strict=False)
        except Exception as ex:
            return {'ok': False, 'on': False, 'reason': '网段解析失败：' + repr(ex)[:120]}
        rc, out, err = _hr(['docker', 'network', 'inspect', LANNET])
        if rc != 0:
            rc, out, err = _hr(['docker', 'network', 'create', '-d', 'macvlan', '--subnet', str(net),
                                '--gateway', host['gw'], '-o', 'parent=' + host['iface'], LANNET])
            if rc != 0:
                return {'ok': False, 'on': False, 'reason': '创建 macvlan 网络失败：' + ((err or out) or '')[:200]}
        else:
            # 旧网络（参数可能不对）：只当它是 macvlan 且父接口/网段一致才复用，否则重建
            rc2, o2, _ = _hr(['docker', 'network', 'inspect', LANNET, '-f', '{{.Driver}}|{{index .Options "parent"}}|{{range .IPAM.Config}}{{.Subnet}}{{end}}'])
            if 'macvlan' not in o2 or host['iface'] not in o2 or str(net) not in o2:
                _hr(['docker', 'network', 'rm', LANNET])
                rc, out, err = _hr(['docker', 'network', 'create', '-d', 'macvlan', '--subnet', str(net),
                                    '--gateway', host['gw'], '-o', 'parent=' + host['iface'], LANNET])
                if rc != 0:
                    return {'ok': False, 'on': False, 'reason': '重建 macvlan 网络失败：' + ((err or out) or '')[:200]}
        cip = lan_pick_ip(host['ip'], host['plen'])
        if not cip:
            _hr(['docker', 'network', 'rm', LANNET])
            return {'ok': False, 'on': False, 'reason': '子网里没找到空闲地址'}
        rc, out, err = _hr(['docker', 'network', 'connect', '--ip', cip, LANNET, CONTAINER])
        if rc != 0:
            _hr(['docker', 'network', 'rm', LANNET])
            return {'ok': False, 'on': False, 'reason': '给容器接网卡失败：' + ((err or out) or '')[:200]}
        iface = _ctr_iface_for(cip)
        pid = _ctr_pid()
        if iface and pid and pid != '0':
            # 容器里没有 ip 命令 → 宿主 nsenter 进容器 netns 加路由：全局广播 + 组播走新网卡
            _hr(['nsenter', '-t', pid, '-n', 'ip', 'route', 'replace', '255.255.255.255/32', 'dev', iface])
            _hr(['nsenter', '-t', pid, '-n', 'ip', 'route', 'replace', '224.0.0.0/4', 'dev', iface])
            # v5.12.29：回程策略路由——docker 网桥地址发出的包仍走 eth0（否则 LAN 客户端访问 6081/6083 超时）
            try:
                _lanmode_policy_on()
            except Exception as ex:
                log('lanmode: policy-route error ' + repr(ex)[:160])
        LANMN['since'] = time.time()
        LANMN['last'] = LANMN['since']
        LANMN['act'] = 0.0
        LANMN['net'] = None
        LANMN['iface'] = iface or ''
        log('lanmode: enter ok ip=' + cip + ' iface=' + (iface or '?') + ' lan=' + host['cidr'] + ' parent=' + host['iface'])
        st = lanmode_status()
        st['ok'] = True
        return st


def close_import_windows():
    """v5.12.3（用户 19:12）：退出同网模式时，顺手「结束」微信里还挂着的「加载聊天记录」导入窗口。
    不然微信一直以为在「正在导入聊天记录」，去设置里改别的选项会弹「正在导入聊天记录，暂无法更改」。"""
    n = 0
    for w in pelorus_windows():
        t = w.get('title') or ''
        if ('加载聊天记录' not in t) and ('导入聊天记录' not in t):
            continue
        wid = w.get('id')
        txt = look(wid)
        ref = None
        for ln in (txt or '').splitlines():
            if 'button' in ln and ('结束' in ln):
                mm = re.search(r'\[(e\d+)\]', ln)
                if mm:
                    ref = mm.group(1)
                    break
        if ref and pelorus_click_ref(ref):
            n += 1
            time.sleep(0.6)
            log('lanmode: closed import window #' + str(wid) + ' via ' + ref)
        else:
            try:
                txt = save_tool('window', {'window': wid, 'action': 'close'}, timeout=20)
                if str(txt).startswith('ERR '):
                    log('lanmode: close import window #' + str(wid) + ' failed: ' + str(txt)[:160])
                else:
                    n += 1
                    log('lanmode: closed import window #' + str(wid) + ' via window close')
            except Exception as ex:
                log('lanmode: close import window #' + str(wid) + ' failed: ' + repr(ex))
    return n


def lanmode_exit():
    with LANMODE_LOCK:
        # v5.12.29：先撤掉同网模式加的策略路由（rule + 表 88），再断 macvlan 网卡，别留残留规则
        try:
            _lanmode_policy_off()
        except Exception as ex:
            log('lanmode: policy-route remove error ' + repr(ex)[:160])
        rc, out, err = _hr(['docker', 'network', 'disconnect', '-f', LANNET, CONTAINER])
        _hr(['docker', 'network', 'rm', LANNET])
        LANMN['since'] = 0.0
        LANMN['last'] = 0.0
        LANMN['act'] = 0.0
        LANMN['net'] = None
        LANMN['iface'] = ''
        log('lanmode: exit rc=' + str(rc) + ' ' + ((err or out) or '')[:120])
        st = lanmode_status()
        st['ok'] = True
        try:
            st['importClosed'] = close_import_windows()
        except Exception as ex:
            st['importClosed'] = 0
            log('lanmode: close_import_windows: ' + repr(ex))
        return st


def lanmode_watch():
    """v5.12.2 兜底（用户：1 小时可能不够，网络拥堵 / 聊天记录大）：
    空闲超时 —— 每 20s 看容器 LAN 网卡的收/发字节数，有变化就续时（LANMN['last'] = now）；
    超过 LANMODE_TTL（默认 60 分钟）没有流量才自动退出；单次最长 LANMODE_MAX（默认 6 小时）到点强制退出。"""
    while True:
        time.sleep(20)
        try:
            if not LANMN.get('since'):
                lanmode_status()   # v5.12.2：重启后懒初始化（容器还挂着 wx-lan → 补记 since/last/iface）
                if not LANMN.get('since'):
                    continue
            now = time.time()
            cur = _ctr_lan_stats()
            if cur is not None:
                if LANMN.get('net') is None:
                    LANMN['net'] = cur      # 基线
                elif cur != LANMN['net']:
                    LANMN['net'] = cur
                    LANMN['last'] = now     # 还在传 → 续时
                    LANMN['act'] = now
            last = LANMN.get('last') or LANMN.get('since') or now
            if now - last > LANMODE_TTL:
                log('lanmode: idle %ds > ttl, auto exit' % int(now - last))
                lanmode_exit()
            elif now - (LANMN.get('since') or now) > LANMODE_MAX:
                log('lanmode: max %ds reached, auto exit' % int(LANMODE_MAX))
                lanmode_exit()
        except Exception as ex:
            log('lanmode_watch: ' + repr(ex))



# ===== v5.13 FR-N：新消息监听（atspi 会话列表变化 → /api/msgwatch 长轮询）=====
MSG_SCRIPT = r"""import os, json
os.environ.setdefault("DISPLAY", ":20")
import gi
gi.require_version("Atspi", "2.0")
from gi.repository import Atspi
Atspi.init()
d = Atspi.get_desktop(0)
out = []
def walk(n, depth):
    try:
        role = n.get_role_name()
    except Exception:
        return
    if role == "list item" and depth == 15:
        try:
            nm = n.get_name() or ""
            c = n.get_component()
            r = c.get_extents(Atspi.CoordType.SCREEN)
            if r.width > 0 and r.height > 0:
                lines = [x.strip() for x in nm.split("\n") if x.strip()]
                if lines:
                    try:
                        _sel = bool(n.get_state_set().contains(Atspi.StateType.SELECTED))
                    except Exception:
                        _sel = False
                    out.append({"name": lines[0], "lines": lines[1:6], "sel": _sel})
        except Exception:
            pass
    try:
        cnt = n.get_child_count()
    except Exception:
        cnt = 0
    if depth < 18:
        for i in range(min(cnt, 200)):
            ch = n.get_child_at_index(i)
            if ch is not None:
                walk(ch, depth + 1)
for i in range(d.get_child_count()):
    app = d.get_child_at_index(i)
    try:
        an = app.get_name() or ""
    except Exception:
        an = ""
    if "wechat" in an.lower():
        for j in range(app.get_child_count()):
            w = app.get_child_at_index(j)
            if w is not None:
                walk(w, 0)
cur = ""
for _it in out:
    if _it.pop("sel", False):
        cur = _it.get("name") or ""
print(json.dumps({"ok": True, "items": out, "cur": cur}, ensure_ascii=False))
"""
MSGWATCH = {"seq": 0, "events": [], "items": [], "prev": None, "ts": 0, "err": "", "ok": False}
MSG_LOCK = threading.Lock()


def msgwatch_probe():
    try:
        p = subprocess.run(["docker", "exec", "-i", CONTAINER, "python3", "-"], input=MSG_SCRIPT,
                           capture_output=True, text=True, timeout=25)
        lines = (p.stdout or "").strip().splitlines()
        if not lines:
            return None
        return json.loads(lines[-1])
    except Exception as ex:
        MSGWATCH["err"] = repr(ex)[:160]
        return None


def msgwatch_loop():
    while True:
        try:
            # v5.12.22：开关文件（排查用）——存在 /vol3/@appdata/wechat/msgwatch.off 时暂停 atspi 轮询
            if os.path.exists('/vol3/@appdata/wechat/msgwatch.off'):
                time.sleep(2.0)
                continue
            j = msgwatch_probe()
            if j and isinstance(j.get("items"), list):
                items = j.get("items") or []
                sig = {(it.get("name") or ""): "|".join(it.get("lines") or []) for it in items}
                with MSG_LOCK:
                    prev = MSGWATCH["prev"]
                    if prev is not None:
                        for it in items:
                            nm = it.get("name") or ""
                            if prev.get(nm) != sig.get(nm):
                                MSGWATCH["seq"] += 1
                                MSGWATCH["events"].append({"seq": MSGWATCH["seq"], "name": nm,
                                                           "lines": it.get("lines") or [], "ts": int(time.time())})
                        if len(MSGWATCH["events"]) > 60:
                            MSGWATCH["events"] = MSGWATCH["events"][-60:]
                    MSGWATCH["prev"] = sig
                    MSGWATCH["items"] = items
                    MSGWATCH["cur"] = j.get("cur") or ""
                    MSGWATCH["ts"] = int(time.time())
                    MSGWATCH["ok"] = True
                    MSGWATCH["err"] = ""
            else:
                MSGWATCH["ok"] = False
        except Exception as ex:
            MSGWATCH["err"] = repr(ex)[:160]
        time.sleep(2.0)


class H(BaseHTTPRequestHandler):
    server_version = "wxsidecar/5.4.0"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        return

    def _oplog_note(self, code, obj):
        """v5.10.3：把一次 HTTP 操作记进 oplog（OP_LABEL 里列出的真操作，带中文名）；
        v5.12.5（用户）：所有请求都记 —— 没列出的记 `GET /api/xxx`，页面轮询的接口 POLL_GAP 内同名只记一条。"""
        path = self.path.split("?")[0]
        if path == "/api/clientlog":
            return   # v5.12.8：页面状态自报，handler 里自己写一条「页面状态 · <ev>」
        lab = OP_LABEL.get((self.command, path))
        if not lab:
            if self.command in ("GET", "HEAD") and path in POLL_PATHS:
                now = time.time()
                with POLL_LOCK:
                    last = POLL_LAST.get(path) or 0.0
                    if now - last < POLL_GAP:
                        return
                    POLL_LAST[path] = now
                lab = "轮询 " + path
            else:
                lab = self.command + " " + path
        ok = code < 400
        arg = ''
        msg = ''
        if isinstance(obj, dict):
            ok = bool(obj.get('ok')) and ok
            jb = obj.get('job')
            if isinstance(jb, dict):
                msg = str(jb.get('msg') or '')
                arg = str(jb.get('name') or '')
            arg = arg or str(obj.get('name') or obj.get('dir') or obj.get('text') or obj.get('path') or '')
            if not msg:
                msg = str(obj.get('reason') or obj.get('error') or obj.get('msg') or '')
        q = self.path.split("?", 1)[1] if "?" in self.path else ""
        if not arg and q:
            arg = qs_get(q, 'name') or q[:140]
        if not msg and code >= 400:
            msg = 'HTTP ' + str(code)
        try:
            ms = int((time.time() - getattr(self, '_t0', time.time())) * 1000)
        except Exception:
            ms = None
        oplog(lab, ok, arg, msg, ms)

    def _send(self, code, obj, ctype="application/json; charset=utf-8", extra=None):
        if isinstance(obj, bytes):
            body = obj
        else:
            body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        try:
            self._oplog_note(code, obj)
        except Exception:
            pass
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        # P2-1：CORS 从 * 收紧到「同主机 / 本机 / Electron 本地页」；无 Origin 的非浏览器调用保持 * 兼容
        _origin = self.headers.get("Origin") if getattr(self, "headers", None) else None
        if _origin:
            self.send_header("Vary", "Origin")
            if _origin_allowed(_origin, self.headers.get("Host")):
                self.send_header("Access-Control-Allow-Origin", _origin)
        else:
            self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Token")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def _token_ok(self):
        tok = _load_sidecar_token()
        if not tok:
            return True
        qs = self.path.split("?", 1)[1] if "?" in self.path else ""
        given = self.headers.get("X-Token") or qs_get(qs, "t")
        return bool(given) and given == tok

    def do_OPTIONS(self):
        self._send(200, {"ok": True})

    def do_GET(self):
        self._t0 = time.time()
        p = self.path.split("?")[0]
        q = self.path.split("?", 1)[1] if "?" in self.path else ""
        if p != "/health" and not self._token_ok():
            self._send(401, {"ok": False, "reason": "unauthorized"})
            return
        try:
            if p == "/health":
                self._send(200, {"ok": True, "port": PORT, "tls": TLS_PORT, "data": DATA, "api": API, "container": CONTAINER, "up": int(time.time() - START)})
            elif p == "/api/lanmode/status":
                # v5.12：聊天记录同网模式状态（不记 oplog）
                self._send(200, lanmode_status())
            elif p == "/api/oplog":
                # v5.10.3：操作日志（新的在前）；?limit=200&only_fail=1
                try:
                    lim = int(qs_get(q, "limit") or 200)
                except Exception:
                    lim = 200
                only = str(qs_get(q, "only_fail") or "") in ("1", "true", "yes")
                self._send(200, {"ok": True, "items": oplog_read(lim, only)})
            elif p == "/api/winlock/log":
                # v5.12.5：窗口盾（winlock）日志尾部 —— 吞掉的点击/取消最小化 等（导出运行日志用）
                try:
                    n = int(qs_get(q, "lines") or 300)
                except Exception:
                    n = 300
                n = max(1, min(4000, n))
                txt = ''
                for fp in (os.path.join(DATA, 'winlock.log'), '/config/winlock.log'):
                    try:
                        with open(fp, 'r', encoding='utf-8', errors='replace') as f:
                            txt = ''.join(f.readlines()[-n:])
                        break
                    except Exception:
                        continue
                self._send(200, {"ok": True, "lines": txt})
            elif p == "/api/sidecar/log":
                # v5.11：侧车服务日志尾部（客户端「导出运行日志」用；只读，不记 oplog）
                try:
                    n = int(qs_get(q, "lines") or 300)
                except Exception:
                    n = 300
                n = max(1, min(2000, n))
                txt = ''
                try:
                    with open(LOGF, 'r', encoding='utf-8', errors='replace') as f:
                        txt = ''.join(f.readlines()[-n:])
                except Exception:
                    txt = ''
                self._send(200, {"ok": True, "lines": txt})
            elif p == "/api/nas/log":
                # v5.12.10（2026-12-26 用户）：NAS 端微信应用自身日志（看门狗 watch.log / 主控 info.log / *.out）尾部
                #   只读白名单；「导出运行日志」用，不记 oplog
                try:
                    n = int(qs_get(q, "lines") or 200)
                except Exception:
                    n = 200
                n = max(1, min(2000, n))
                nm = str(qs_get(q, "name") or "watch.log")
                NASLOG_NAMES = ("watch.log", "info.log", "sidecar.out", "watch.out", "redirect.out", "setup.out")
                if nm not in NASLOG_NAMES:
                    self._send(200, {"ok": False, "reason": "bad name", "allowed": list(NASLOG_NAMES)})
                else:
                    pv = os.path.dirname(DATA.rstrip('/'))
                    cands = [os.path.join(pv, nm), os.path.join('/var/apps/wechat/var', nm), os.path.join('/vol3/@appdata/wechat', nm)]
                    txt = ''
                    for fp in cands:
                        try:
                            sz = os.path.getsize(fp)
                            with open(fp, 'rb') as f:
                                if sz > 600000:
                                    f.seek(sz - 600000)
                                raw = f.read()
                            txt = '\n'.join(raw.decode('utf-8', 'replace').splitlines()[-n:])
                            break
                        except Exception:
                            continue
                    self._send(200, {"ok": True, "name": nm, "lines": txt})
            elif p == "/api/popup/status":
                self._send(200, {'ok': True, 'stats': SWEEP_STATS, 'seen': list(SWEEP_SEEN.keys()), 'probe': sweep_once()})
            elif p == "/api/bubbles":
                self._send(200, bubbles_list())
            elif p == "/api/msgfile":
                nm = qs_get(q, "name")
                hit = msgfile_find(nm)
                if not hit:
                    self._send(404, {"ok": False, "reason": "not found", "name": nm})
                else:
                    _mt, fp, sz = hit
                    self.send_response(200)
                    self.send_header("Content-Type", "application/octet-stream")
                    self.send_header("Content-Length", str(sz))
                    self.send_header("Cache-Control", "no-store")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + urllib.parse.quote(os.path.basename(fp)))
                    self.end_headers()
                    try:
                        with open(fp, 'rb') as f:
                            while True:
                                chunk = f.read(1 << 20)
                                if not chunk:
                                    break
                                self.wfile.write(chunk)
                        log('msgfile: sent ' + str(os.path.basename(fp)) + ' ' + str(sz) + 'B')
                    except Exception as ex:
                        log('msgfile: stream failed ' + repr(ex))
            elif p == "/api/dlq/file":
                iid = qs_get(q, "id")
                it = None
                with SAVE_LOCK:
                    for x in SAVE['pending']:
                        if x.get('id') == iid or x.get('name') == iid:
                            it = dict(x)
                            break
                if not it:
                    self._send(404, {"ok": False, "reason": "no such item"})
                else:
                    fp = it.get('path') or ''
                    try:
                        sz = os.path.getsize(fp)
                    except Exception:
                        sz = 0
                    if not sz:
                        self._send(404, {"ok": False, "reason": "gone"})
                    else:
                        self.send_response(200)
                        self.send_header("Content-Type", "application/octet-stream")
                        self.send_header("Content-Length", str(sz))
                        self.send_header("Cache-Control", "no-store")
                        self.send_header("Access-Control-Allow-Origin", "*")
                        self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + urllib.parse.quote(it.get('name') or 'file'))
                        self.end_headers()
                        try:
                            with open(fp, 'rb') as f:
                                while True:
                                    chunk = f.read(1 << 20)
                                    if not chunk:
                                        break
                                    self.wfile.write(chunk)
                        except Exception as ex:
                            log('save: serve failed ' + repr(ex))
            elif p == "/api/dlq":
                with SAVE_LOCK:
                    items = [dict(x) for x in SAVE['pending']]
                self._send(200, {"ok": True, "items": items, "dir": SAVE['dir'], "host": ctr_to_host(SAVE['dir'])})
            elif p in ("/api/send/job", "/api/drop/job"):
                self._send(200, {"ok": True, "job": job_dict()})
            elif p == "/api/handoff":
                self._send(200, {"ok": True, "items": hoff_items()})
            elif p == "/api/handoff/file":
                iid = qs_get(q, "id")
                it = hoff_peek(iid)
                if not it:
                    self._send(404, {"ok": False, "reason": "no such item"})
                else:
                    try:
                        raw = hoff_read(it)
                        self._send(200, raw, ctype="application/octet-stream",
                                   extra={"Content-Disposition": "attachment; filename*=UTF-8''" + urllib.parse.quote(it["name"])})
                        hoff_drop(iid)   # 发完才出队：客户端下载失败可以重试
                        log("handoff: delivered " + it["name"] + " (" + str(len(raw)) + " bytes)")
                    except Exception as ex:
                        self._send(500, {"ok": False, "error": str(ex)})
            elif p == "/api/msgwatch":
                # v5.13 FR-N01：新消息事件（atspi 会话列表变化）长轮询（?seq=&wait=15）
                _sq = qs_get(q, "seq")
                try:
                    _wait = float(qs_get(q, "wait") or 0)
                except Exception:
                    _wait = 0.0
                try:
                    _want = int(_sq) if _sq not in (None, "") else None
                except Exception:
                    _want = None
                if _wait > 0:
                    _dead = time.time() + min(_wait, 20.0)
                    while time.time() < _dead:
                        with MSG_LOCK:
                            cur = MSGWATCH["seq"]
                        if _want is None or cur != _want:
                            break
                        time.sleep(0.15)
                with MSG_LOCK:
                    seq = MSGWATCH["seq"]
                    since = _want if _want is not None else seq
                    evs = [e for e in MSGWATCH["events"] if e["seq"] > since]
                    self._send(200, {"ok": True, "seq": seq, "events": evs, "items": MSGWATCH["items"],
                                     "cur": MSGWATCH.get("cur", ""),
                                     "watch": MSGWATCH["ok"], "err": MSGWATCH["err"], "ts": MSGWATCH["ts"]})
            elif p in ("/api/clip/state", "/api/clip/meta"):
                st = clip_state()
                # v5.13 SIM-02：长轮询 —— 客户端带 ?seq=<上次 seq>&wait=<秒> 时，
                # 若 seq 没变就最多等 wait 秒（每 0.15s 看一次），一变立刻返回，减少空转轮询
                if p == "/api/clip/state":
                    _wait = 0.0
                    _sq = qs_get(q, "seq")
                    try:
                        _wait = float(qs_get(q, "wait") or 0)
                    except Exception:
                        _wait = 0.0
                    if _wait > 0 and _sq not in (None, ""):
                        try:
                            _want = int(_sq)
                        except Exception:
                            _want = None
                        if _want is not None and int(st.get("seq") or 0) == _want:
                            _dead = time.time() + min(_wait, 20.0)
                            while time.time() < _dead:
                                time.sleep(0.15)
                                st = clip_state()
                                if int(st.get("seq") or 0) != _want:
                                    break
                if p == "/api/clip/meta":
                    # v5.3 旧前端只认顶层 hash；顺手带上，兼容图片轮询降级
                    self._send(200, {"ok": True, "hash": st.get("hash") or "", "kind": st.get("kind") or "none",
                                     "seq": st.get("seq") or 0, "state": st, "watch": WATCH})
                else:
                    st["watch"] = WATCH.get("ok")
                    self._send(200, st)
            elif p == "/api/clip/pull":
                self._send(200, clip_pull(qs_get(q, "seq")))
            elif p == "/api/clip/image":
                st = clip_state()
                raw = clipshare_read("data.png") if st["kind"] == "image" else None
                if raw:
                    self._send(200, raw, ctype=st.get("mime") or "image/png")
                else:
                    self._send(404, {"ok": False, "reason": "no image"})
            elif p == "/api/relay/config":
                self._send(200, {"ok": True, "dir": RELAY["dir"], "hostdir": ctr_to_host(RELAY["dir"])})
            elif p == "/api/transfers":
                self._send(200, {"ok": True, "items": transfers_read()})
            elif p == "/api/relay/usage":
                # v5.7（小欧 / FR-D3 / AC-30）：中转目录占用
                try:
                    mx = int(qs_get(q, "max") or 50)
                except Exception:
                    mx = 50
                self._send(200, relay_usage(mx))
            elif p == "/api/clip/file":
                path = qs_get(q, "path")
                idx = qs_get(q, "i")
                if idx and not path:
                    cps = clip_paths()
                    try:
                        path = cps[int(idx)]
                    except Exception:
                        path = ""
                if not path:
                    self._send(404, {"ok": False, "reason": "no such clip file"})
                else:
                    ct = _ct_norm(path if path.startswith("/config") else host_to_ctr(path))
                    safe = clip_file_allowed(ct)
                    if not safe:
                        log("clip/file denied: " + ct)
                        self._send(403, {"ok": False, "reason": "path outside clipboard/relay allowlist", "path": ct})
                    else:
                        raw = _read_container_path(safe)
                        if raw is None:
                            self._send(404, {"ok": False, "reason": "file not readable: " + safe})
                        else:
                            self._send(200, raw, ctype="application/octet-stream",
                                       extra={"Content-Disposition": "attachment; filename*=UTF-8''" + urllib.parse.quote(os.path.basename(safe))})
            elif p == "/api/relay/file":
                d = RELAY["dir"]
                target = qs_get(q, "path") or (d + "/" + qs_get(q, "name"))
                if target.startswith(DATA):
                    target = host_to_ctr(target)
                target = os.path.normpath(target)
                if not target.startswith(d + "/"):
                    self._send(403, {"ok": False, "reason": "outside relay dir"})
                else:
                    raw = _read_container_path(target)
                    if raw is None:
                        self._send(404, {"ok": False, "reason": "no such relay file"})
                    else:
                        self._send(200, raw, ctype="application/octet-stream",
                                   extra={"Content-Disposition": "attachment; filename*=UTF-8''" + urllib.parse.quote(os.path.basename(target))})
            elif p == "/api/pick":
                self._send(200, {"ok": True, "pending": bool(PICK['pending']), "age": round(time.time() - PICK['ts'], 1) if PICK['ts'] else 0, "dialogs": len(dialog_ids())})
            elif p == "/api/pickfile":
                self._send(200, {"ok": True, "pending": False})
            elif p == "/api/win":
                act = qs_get(q, "act")
                wins = pelorus_windows()
                if act == "restore":
                    for w in wins:
                        if (w.get("app_id") or "").lower() == "wechat":
                            try:
                                save_tool("window", {"window": w.get("id"), "action": "restore"})
                            except Exception:
                                pass
                            break
                self._send(200, {"ok": True, "windows": len(wins)})
            elif p.startswith("/api/a11y/"):
                sub = p[len("/api/a11y"):]
                if q:
                    sub = sub + "?" + q
                raw = urllib.request.urlopen(API + "/api/pelorus" + sub, timeout=40).read()
                self._send(200, raw)
            else:
                self._send(404, {"ok": False, "error": "not found"})
        except Exception as ex:
            log("GET " + self.path + " failed: " + repr(ex))
            self._send(500, {"ok": False, "error": str(ex)})

    # ---------- v5.8（小欧 / D8 / D9）：/api/upload 流式落盘 + 大文件强制走中转 ----------
    def recv_upload_body(self, ctype, q, ln, tmpdir):
        """流式接收上传体到 tmpdir/.up-*（只留 O(64KB) 缓冲，请求体不整体进内存，D8）。
        支持 multipart（单文件 part，与 parse_multipart 取第一个文件的口径一致）与 raw（?name=）。
        返回 (name, tmppath, size)。"""
        name = ''
        m = re.search(r'boundary=([^;]+)', ctype or '')
        try:
            os.makedirs(tmpdir, exist_ok=True)
        except Exception:
            pass
        tmp = os.path.join(tmpdir, '.up-' + str(int(time.time() * 1000)) + '-' + str(os.getpid()))
        size = 0
        consumed = 0
        f = open(tmp, 'wb')
        try:
            if not m:
                name = clean_name(qs_get(q, 'name'))
                while consumed < ln:
                    chunk = self.rfile.read(min(1 << 20, ln - consumed))
                    if not chunk:
                        break
                    consumed += len(chunk)
                    f.write(chunk)
                    size += len(chunk)
            else:
                b = ('--' + m.group(1).strip().strip(chr(34))).encode('utf-8')
                # ① 第一个 part 头（到 \r\n\r\n）→ filename
                buf = b''
                while b'\r\n\r\n' not in buf and len(buf) < 65536 and consumed < ln:
                    chunk = self.rfile.read(min(4096, ln - consumed))
                    if not chunk:
                        break
                    consumed += len(chunk)
                    buf += chunk
                head, sep, rest = buf.partition(b'\r\n\r\n')
                if not sep:
                    raise ValueError('bad multipart header')
                mm = re.search(rb'filename="?([^"\r\n;]*)', head)
                if not mm:
                    raise ValueError('missing filename in multipart')
                name = clean_name(mm.group(1).decode('utf-8', 'replace'))
                # ② 流式写 part 体，遇 \r\n--boundary 结束（尾部留 len(b)+2 字节作匹配窗口）
                marker = b'\r\n' + b
                win = len(marker)
                pending = rest
                done = False
                while not done:
                    idx = pending.find(marker)
                    if idx >= 0:
                        f.write(pending[:idx])
                        size += idx
                        done = True
                        break
                    if len(pending) > win:
                        cut = len(pending) - win
                        f.write(pending[:cut])
                        size += cut
                        pending = pending[cut:]
                    if consumed >= ln:
                        break
                    chunk = self.rfile.read(min(1 << 20, ln - consumed))
                    if not chunk:
                        break
                    consumed += len(chunk)
                    pending += chunk
                if not done:
                    f.write(pending)
                    size += len(pending)
            f.close()
        except Exception:
            try:
                f.close()
            except Exception:
                pass
            try:
                os.remove(tmp)
            except Exception:
                pass
            raise
        # 丢掉本请求剩余字节（边界尾巴 / 多余 part），保持连接可复用
        while consumed < ln:
            chunk = self.rfile.read(min(1 << 20, ln - consumed))
            if not chunk:
                break
            consumed += len(chunk)
        return name, tmp, size

    def do_upload_stream(self, q, ln):
        """v5.8（小欧 / D8/D9）：/api/upload 流式分支。
        ≥ WX_RELAY_BIG_MB（默认 20MB）的大文件「强制走中转」（FR-D4）：先落中转目录（经中转，
        同名加时间戳后缀），再复制到 /config/Desktop 作发送源（/api/send 只认 Desktop），
        transfers 记录真实中转路径——上行不再是「直传 Desktop + 事后补抄」。"""
        ctype = self.headers.get("Content-Type") or ""
        # v5.9（小欧 / N4）：走不走中转不再按 Content-Length 判——multipart 头尾几百字节会把
        # 20MB 临界文件顶过线，且回执口径「≥阈值」与旧代码 `>` 不一致。收完一律按「实际文件字节」
        # size 判定（口径统一 ≥ RELAY_BIG_MB）。Content-Length 只用来选暂存目录：真大文件的 ln
        # 必然 > 阈值（不会漏），临界带文件先落 Desktop 暂存，收完按真实体量再 os.replace 进中转。
        relay_ok = relay_ensure()
        dhost = ctr_to_host(RELAY['dir'])
        pre_big = ln > RELAY_BIG_MB * 1024 * 1024
        if pre_big and not relay_ok:
            self._send(500, {"ok": False, "reason": "中转目录不可用，无法接收大文件（≥%dMB）" % RELAY_BIG_MB})
            return
        tmpdir = dhost if (pre_big and relay_ok) else DESKTOP
        set_job(stage="upload", pct=4, msg="正在接收文件（流式）", ok=None, name="", step="upload stream " + str(ln))
        name, tmp, size = self.recv_upload_body(ctype, q, ln, tmpdir)
        if not name or size <= 0:
            try:
                os.remove(tmp)
            except Exception:
                pass
            self._send(400, {"ok": False, "reason": "empty file" if name else "missing file name"})
            return
        set_job(stage="upload", pct=40, msg="已收到 " + name + "（" + str(size) + " 字节）", ok=None, name=name, step="upload " + str(size))
        big = size >= RELAY_BIG_MB * 1024 * 1024   # v5.9（N4）：体量判断（实际文件字节，≥阈值强制走中转）
        if big and not relay_ok:
            try:
                os.remove(tmp)
            except Exception:
                pass
            self._send(500, {"ok": False, "reason": "中转目录不可用，无法接收大文件（≥%dMB）" % RELAY_BIG_MB})
            return
        if big:
            stem, ext = os.path.splitext(name)
            final = os.path.join(dhost, name)
            if os.path.exists(final):
                final = os.path.join(dhost, stem + '-' + time.strftime('%Y%m%d-%H%M%S') + ext)
            os.replace(tmp, final)
            dst = os.path.join(DESKTOP, name)
            if not host_copy(final, dst):
                self._send(500, {"ok": False, "reason": "大文件已进中转目录，但复制到发送暂存失败"})
                return
            save_perms(name)
            hoff_note_upload(name, size)
            transfer_append('out', name, size, RELAY['dir'], status='done', pct=100, src='local', path=final)
            log('upload big via relay: ' + final + ' -> ' + dst)
            self._send(200, {"ok": True, "name": name, "size": size, "relay": RELAY['dir'],
                             "viaRelay": True, "thresholdMB": RELAY_BIG_MB, "relayPath": host_to_ctr(final)})
        else:
            dst = os.path.join(DESKTOP, name)
            os.replace(tmp, dst)
            save_perms(name)
            hoff_note_upload(name, size)
            # 小文件仍异步补一份中转副本（不阻塞回执），transfers 随后补记
            threading.Thread(target=relay_ingest, args=("/config/Desktop/" + name, name),
                             kwargs={"kind": "out", "size": size, "src": "local", "path": "/config/Desktop/" + name},
                             daemon=True).start()
            self._send(200, {"ok": True, "name": name, "size": size, "relay": RELAY['dir'],
                             "viaRelay": False, "thresholdMB": RELAY_BIG_MB})

    def do_POST(self):
        self._t0 = time.time()
        p = self.path.split("?")[0]
        q = self.path.split("?", 1)[1] if "?" in self.path else ""
        ln = int(self.headers.get("Content-Length") or 0)
        # v5.8（小欧 / D8）：大上传不整块读进内存——超过 WX_UPLOAD_MEM_MAX 直接走流式落盘分支
        if p == "/api/upload" and ln > UPLOAD_MEM_MAX:
            if not self._token_ok():
                self._send(401, {"ok": False, "reason": "unauthorized"})
                return
            try:
                self.do_upload_stream(q, ln)
            except Exception as ex:
                log("POST /api/upload stream failed: " + repr(ex))
                self._send(500, {"ok": False, "reason": str(ex)[:200]})
            return
        body = self.rfile.read(ln) if ln else b""
        if not self._token_ok():
            self._send(401, {"ok": False, "reason": "unauthorized"})
            return
        try:
            if p.startswith("/api/a11y/"):
                sub = p[len("/api/a11y"):]
                req = urllib.request.Request(API + "/api/pelorus" + sub, data=body, headers={"Content-Type": "application/json"})
                with urllib.request.urlopen(req, timeout=120) as r:
                    self._send(200, r.read())
            elif p == "/api/lanmode/enter":
                # v5.12：聊天记录「临时同网模式」——给容器临时接一块 LAN macvlan 网卡
                self._send(200, lanmode_enter())
            elif p == "/api/lanmode/exit":
                self._send(200, lanmode_exit())
            elif p == "/api/pick/cancel":
                PICK['pending'] = False
                closed = dismiss_dialogs()
                log('pick: cancel requested, dialogs closed=' + str(closed))
                self._send(200, {"ok": True, "closed": closed})
            elif p == "/api/bubble/drag":
                try:
                    breq = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    breq = {}
                bx = breq.get("x")
                by = breq.get("y")
                if bx is None or by is None:
                    self._send(400, {"ok": False, "reason": "need x,y"})
                else:
                    self._send(200, bubble_save(bx, by))
            elif p == "/api/dlq/done":
                try:
                    preq = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    preq = {}
                iid = str(preq.get("id") or qs_get(q, "id") or "")
                hit = None
                with SAVE_LOCK:
                    for x in list(SAVE['pending']):
                        if x.get('id') == iid or x.get('name') == iid:
                            SAVE['pending'].remove(x)
                            hit = x
                            break
                if hit:
                    try:
                        os.remove(hit['path'])
                    except Exception:
                        pass
                    log('save: done ' + hit['name'])
                self._send(200, {"ok": True, "done": bool(hit)})
            elif p == "/api/upload":
                name, data = parse_multipart(body, self.headers.get("Content-Type") or "")
                if data is None:
                    name = qs_get(q, "name")
                    data = body
                name = clean_name(name)
                if not data:
                    self._send(400, {"ok": False, "reason": "empty file"})
                    return
                set_job(stage="upload", pct=6, msg="已收到 " + name + "（" + str(len(data)) + " 字节）", ok=None, name=name, step="upload " + str(len(data)))
                save_to_desktop(name, data)
                hoff_note_upload(name, len(data))
                # 中转副本异步做：不阻塞上传回执（大文件 cp 可能几秒），transfers 里会补记
                threading.Thread(target=relay_ingest, args=("/config/Desktop/" + name, name),
                                 kwargs={"kind": "out", "size": len(data), "src": "local", "path": "/config/Desktop/" + name},
                                 daemon=True).start()
                self._send(200, {"ok": True, "name": name, "size": len(data), "relay": RELAY["dir"],
                                 "viaRelay": False, "thresholdMB": RELAY_BIG_MB})
            elif p == "/api/send":
                name = clean_name(qs_get(q, "name") or qs_get(q, "path"))
                if not name:
                    self._send(400, {"ok": False, "reason": "missing name"})
                    return
                if not os.path.exists(os.path.join(DESKTOP, name)):
                    self._send(404, {"ok": False, "reason": "file not in desktop: " + name})
                    return
                ok = send_file(name)
                jb = job_dict()
                # v5.9：失败时把 job.msg 一并放进 reason —— 客户端拿它显示真实原因，
                # 不再把「侧车内部没成功」误报成「微信容器未运行（HTTP 502）」
                self._send(200 if ok else 502, {"ok": bool(ok), "name": name,
                                                "reason": "" if ok else (jb.get("msg") or ""),
                                                "retry": bool(SEND_LAST.get("retry", True)),
                                                "job": jb})
            elif p == "/api/clientlog":
                # v5.12.8（2026-12-26 用户）：页面状态自报（fnos-drop.js 自检：页面状态变化 / 卡住 / 报错）
                #   body JSON: {ev, rs, app, vid, sl, ws, err, ...} → oplog「页面状态 · <ev>」
                try:
                    info = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    info = {}
                if isinstance(info, dict):
                    ev = str(info.get("ev") or "")[:16]
                    arg = str(info.get("ti") or info.get("arg") or "")[:120]
                    detail = json.dumps({k: v for k, v in info.items() if k not in ("ev", "ti")}, ensure_ascii=False)
                    # v5.12.12（用户 23:04「没修的问题通过增强日志来实现」）：js-err 详细采证单独写一行 sidecar.log
                    # （oplog 的 msg 只收 300 字，装不下 sc/rr/hk；导出 [5] 段带 sidecar.log 尾部）
                    if ev == "jserr":
                        log("js-err " + detail[:1800])
                    oplog("页面状态 · " + ev if ev else "页面状态", True, arg, detail[:290])
                self._send(200, {"ok": True})
            elif p == "/api/clip/probe":
                try:
                    info = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    info = {"raw": body[:400].decode("utf-8", "replace")}
                log("clip-probe " + json.dumps(info, ensure_ascii=False)[:600])
                self._send(200, {"ok": True})
            elif p == "/api/clip/text":
                text = None
                ct = self.headers.get("Content-Type") or ""
                if "application/json" in ct:
                    try:
                        obj = json.loads(body.decode("utf-8", "replace") or "{}")
                        if isinstance(obj, dict) and isinstance(obj.get("text"), str):
                            text = obj.get("text")
                    except Exception:
                        text = None
                if text is None:
                    text = body.decode("utf-8", "replace")
                if not text:
                    self._send(400, {"ok": False, "reason": "missing text"})
                    return
                if len(text.encode("utf-8")) > CLIP_MAX_MB * 1024 * 1024:
                    self._send(413, {"ok": False, "reason": "text too large"})
                    return
                code, res = clip_paste(text=text)
                self._send(code, res)
            elif p == "/api/clip/image":
                if not body:
                    self._send(400, {"ok": False, "reason": "empty body"})
                    return
                if len(body) > CLIP_MAX_MB * 1024 * 1024:
                    self._send(413, {"ok": False, "reason": "image too large"})
                    return
                if not body.startswith(b"\x89PNG\r\n\x1a\n"):
                    self._send(415, {"ok": False, "reason": "body must be raw png bytes"})
                    return
                nm = clean_name(qs_get(q, "name") or time.strftime("clip-%Y%m%d-%H%M%S.png"))
                code, res = clip_paste(png=body)
                res["name"] = nm
                self._send(code, res)
            elif p == "/api/relay/config":
                try:
                    obj = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    obj = {}
                nd = norm_relay_dir(obj.get("dir") if isinstance(obj, dict) else "")
                if not nd:
                    self._send(400, {"ok": False, "reason": "目录必须是容器内 /config 下的路径"})
                    return
                # v5.8（小欧 / D10）：去掉 `; true` —— mkdir 真失败（磁盘满/权限）不再假成功切目录
                rc, out, err = sh("mkdir -p " + shell_q(nd) + " && { chmod 777 " + shell_q(nd) + " 2>/dev/null || true; }", timeout=30)
                if rc != 0:
                    self._send(500, {"ok": False, "reason": "创建目录失败", "detail": (err or out)[:200]})
                    return
                RELAY["dir"] = nd
                relay_save()
                log("relay: dir=" + nd)
                self._send(200, {"ok": True, "dir": nd, "hostdir": ctr_to_host(nd)})
            elif p == "/api/relay/clean":
                # v5.7（小欧 / FR-D3 / AC-30）：一键清理（confirm:false=预览，true=真删）
                try:
                    obj = json.loads(body.decode("utf-8", "replace") or "{}")
                except Exception:
                    obj = {}
                confirm = bool(obj.get("confirm")) if isinstance(obj, dict) else False
                self._send(200, relay_clean(confirm))
            elif p == "/api/pickfile/ack":
                self._send(200, {"ok": True})
            else:
                self._send(404, {"ok": False, "error": "not found"})
        except Exception as ex:
            log("POST " + self.path + " failed: " + repr(ex))
            self._send(500, {"ok": False, "error": str(ex)})


def ensure_cert():
    cert = os.path.join(RUN, "sidecar-cert.pem")
    key = os.path.join(RUN, "sidecar-key.pem")
    if os.path.exists(cert) and os.path.exists(key):
        return cert, key
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "3650", "-subj", "/CN=wechat-lx"], capture_output=True, timeout=120)
    return cert, key


def serve_tls():
    try:
        cert, key = ensure_cert()
        if not (os.path.exists(cert) and os.path.exists(key)):
            log("tls: no cert, https port disabled")
            return
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(cert, key)
        srv = ThreadingHTTPServer(("0.0.0.0", TLS_PORT), H)
        srv.daemon_threads = True
        srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
        log("sidecar https on " + str(TLS_PORT))
        srv.serve_forever()
    except Exception as ex:
        log("tls server failed: " + repr(ex))


def main():
    log("sidecar listening on " + str(PORT) + " -> api " + API + " container " + CONTAINER)
    try:
        relay_load()
        relay_ensure()
        log("relay: " + RELAY["dir"] + " (host " + ctr_to_host(RELAY["dir"]) + ")")
    except Exception as ex:
        log("relay init failed: " + repr(ex))
    threading.Thread(target=clipwatch_loop, daemon=True).start()
    threading.Thread(target=serve_tls, daemon=True).start()
    threading.Thread(target=pick_watch, daemon=True).start()
    threading.Thread(target=hoff_loop, daemon=True).start()
    threading.Thread(target=save_watch, daemon=True).start()
    threading.Thread(target=bubbles_bg, daemon=True).start()
    threading.Thread(target=sweep_loop, daemon=True).start()
    threading.Thread(target=lanmode_watch, daemon=True).start()
    try:   # v5.12.29：侧车重启时同网模式仍开着 → 把回程策略路由补上
        if lanmode_status().get('on'):
            _lanmode_policy_on()
    except Exception as ex:
        log('lanmode: startup policy-route error ' + repr(ex)[:160])
    threading.Thread(target=winwatch_loop, daemon=True).start()
    threading.Thread(target=oprec_loop, daemon=True).start()
    threading.Thread(target=msgwatch_loop, daemon=True).start()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), H)
    srv.daemon_threads = True
    srv.serve_forever()


if __name__ == "__main__":
    main()
