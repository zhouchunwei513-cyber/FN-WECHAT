#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""wechat-lx 首次安装向导：准备底座镜像 -> 在线下载或导入 Linux 微信 deb -> 构建本地镜像 -> 启动微信"""
import os, sys, json, re, time, gzip, shutil, subprocess, threading, urllib.request

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor

PORT = int(os.environ.get("SETUP_PORT", "6080") or "6080")
HTTPS_PORT = int(os.environ.get("SETUP_HTTPS_PORT", str(PORT + 1)) or str(PORT + 1))
SIDE_PORT = int(os.environ.get("SETUP_SIDE_PORT", str(PORT + 2)) or str(PORT + 2))
API_PORT = int(os.environ.get("SETUP_API_PORT", str(PORT + 3)) or str(PORT + 3))
PKGVAR = os.environ.get("SETUP_PKGVAR", "/vol3/@appdata/wechat")
APPDEST = os.environ.get("SETUP_APPDEST", "/vol3/@appcenter/wechat")
MAIN = os.environ.get("SETUP_MAIN", APPDEST + "/cmd/main")
IMAGE_BASE = os.environ.get("SETUP_IMAGE_BASE", "wechat-selkies:latest")
IMAGE_LOCAL = os.environ.get("SETUP_IMAGE_LOCAL", "fn-wechat-lx:5.0.0")
DATA = os.environ.get("SETUP_DATA", PKGVAR + "/data")

WORK = PKGVAR + "/setup"
LOGF = PKGVAR + "/setup.log"
DEB = PKGVAR + "/weixin.deb"
DEB_URLS = [
    "https://dldir1.qq.com/weixin/Universal/Linux/WeChatLinux_x86_64.deb",
    "https://dldir1v6.qq.com/weixin/Universal/Linux/WeChatLinux_x86_64.deb",
]
REGISTRY = "https://ghcr.chenby.cn"
REGISTRIES = [
    "https://ghcr.chenby.cn",
    "https://ghcr.nju.edu.cn",
    "https://ghcr.io",
]
TOKEN_URL = "https://ghcr.io/token?scope=repository:nickrunning/wechat-selkies:pull&service=ghcr.io"
REPO = "nickrunning/wechat-selkies"
UA = "wechat-lx-setup/5.10.7 (+https://github.com/zhouchunwei513-cyber/FN-WECHAT)"
CHUNK = 16 * 1024 * 1024
LOCK = threading.Lock()
STATE = {"phase": "idle", "pct": 0, "msg": "", "detail": ""}


def log(msg):
    line = time.strftime("[%Y-%m-%d %H:%M:%S] ") + str(msg)
    try:
        with open(LOGF, "a") as f:
            f.write(line + "\n")
    except Exception:
        pass
    print(line, flush=True)


def set_state(phase=None, pct=None, msg=None, detail=None):
    with LOCK:
        if phase is not None:
            STATE["phase"] = phase
        if pct is not None:
            STATE["pct"] = int(pct)
        if msg is not None:
            STATE["msg"] = msg
            log(msg)
        if detail is not None:
            STATE["detail"] = detail


def sh(args, timeout=1800, env=None):
    e = dict(os.environ)
    e.setdefault("HOME", "/tmp/dbuild")
    e["DOCKER_BUILDKIT"] = "0"
    if env:
        e.update(env)
    try:
        p = subprocess.run(args, capture_output=True, timeout=timeout, env=e)
        return p.returncode, (p.stdout or b"").decode("utf-8", "replace"), (p.stderr or b"").decode("utf-8", "replace")
    except Exception as ex:
        return 1, "", str(ex)


def image_exists(name):
    rc, out, err = sh(["docker", "image", "inspect", name], timeout=60)
    return rc == 0


def deb_size():
    try:
        return os.path.getsize(DEB)
    except Exception:
        return 0


def _mk_req(url, headers=None):
    """带正常 UA 的请求。Cloudflare 前置的镜像（ghcr.chenby.cn）会 403 掉 Python-urllib 的默认 UA。"""
    h = {"User-Agent": UA}
    if headers:
        h.update(headers)
    return urllib.request.Request(url, headers=h)


def http_json(url, headers=None, timeout=60):
    with urllib.request.urlopen(_mk_req(url, headers), timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def fetch_bytes(url, headers=None, timeout=120):
    with urllib.request.urlopen(_mk_req(url, headers), timeout=timeout) as r:
        return r.read()


def ghcr_token():
    data = http_json(TOKEN_URL)
    tok = data.get("token") or data.get("access_token") or ""
    if not tok:
        raise RuntimeError("拿不到 ghcr token")
    return tok


def dl_chunk(url, headers, start, end, path, tries=6):
    want = end - start + 1
    last = ""
    for i in range(tries):
        try:
            h = dict(headers)
            h["Range"] = "bytes=%d-%d" % (start, end)
            data = fetch_bytes(url, h, timeout=180)
            if len(data) == want:
                with open(path, "wb") as f:
                    f.write(data)
                return want
            last = "长度不符 %d != %d" % (len(data), want)
        except Exception as ex:
            last = str(ex)
        time.sleep(1.5 * (i + 1))
    raise RuntimeError("分块下载失败 %s-%s: %s" % (start, end, last))


def pull_blob(digest, size, dest_tar, registry=None):
    url = (registry or REGISTRY) + "/v2/" + REPO + "/blobs/" + digest
    headers = {"Authorization": "Bearer " + TOKEN}
    parts = WORK + "/parts/" + digest.split(":")[1][:16]
    os.makedirs(parts, exist_ok=True)
    ranges = []
    pos = 0
    idx = 0
    while pos < size:
        end = min(pos + CHUNK - 1, size - 1)
        ranges.append((idx, pos, end))
        pos = end + 1
        idx += 1
    done = {"n": 0}

    def work(item):
        i, a, b = item
        dl_chunk(url, headers, a, b, parts + "/%04d" % i)
        with LOCK:
            done["n"] += 1

    with ThreadPoolExecutor(max_workers=6) as ex:
        list(ex.map(work, ranges))
    blob = parts + "/blob"
    with open(blob, "wb") as out:
        for i, a, b in ranges:
            with open(parts + "/%04d" % i, "rb") as f:
                shutil.copyfileobj(f, out, 4 * 1024 * 1024)
    got = os.path.getsize(blob)
    if got != size:
        raise RuntimeError("层大小不符 %d != %d" % (got, size))
    with open(blob, "rb") as f:
        magic = f.read(2)
    d = os.path.dirname(dest_tar)
    os.makedirs(d, exist_ok=True)
    if magic == b"\x1f\x8b":
        with gzip.open(blob, "rb") as fin, open(dest_tar, "wb") as fout:
            shutil.copyfileobj(fin, fout, 4 * 1024 * 1024)
    else:
        shutil.move(blob, dest_tar)
    shutil.rmtree(parts, ignore_errors=True)


def pull_base_image():
    """分块并拉 wechat-selkies 底座镜像并 docker load"""
    if image_exists(IMAGE_BASE):
        set_state(pct=100, msg="底座镜像已在本机，跳过下载")
        return True
    os.makedirs(WORK, exist_ok=True)
    set_state(phase="base", pct=2, msg="连接镜像仓库获取清单")
    global TOKEN
    tok = ghcr_token()
    TOKEN = tok
    head = {"Authorization": "Bearer " + tok}
    accept = ",".join([
        "application/vnd.oci.image.index.v1+json",
        "application/vnd.oci.image.manifest.v1+json",
        "application/vnd.docker.distribution.manifest.list.v2+json",
        "application/vnd.docker.distribution.manifest.v2+json",
    ])
    reg, man, reg_err = None, None, None
    for cand in REGISTRIES:
        try:
            m = http_json(cand + "/v2/" + REPO + "/manifests/latest", dict(head, **{"Accept": accept}))
            reg, man = cand, m
            log("镜像仓库可用: " + cand)
            break
        except Exception as ex:
            reg_err = ex
            log("镜像仓库不可用 %s: %s" % (cand, ex))
    if man is None:
        raise RuntimeError("镜像仓库都连不上（%s）：%s" % (" / ".join(REGISTRIES), reg_err))
    if "manifests" in man:
        pick = None
        for m in man["manifests"]:
            pl = m.get("platform") or {}
            if pl.get("architecture") == "amd64" and pl.get("os") == "linux":
                pick = m
                break
        if pick is None:
            raise RuntimeError("清单里没有 linux/amd64")
        got, errs = None, []
        for cand in [reg] + [r for r in REGISTRIES if r != reg]:
            try:
                got = http_json(cand + "/v2/" + REPO + "/manifests/" + pick["digest"],
                                dict(head, **{"Accept": accept}))
                if "layers" not in got:
                    raise RuntimeError("平台清单里没有 layers")
                log("平台清单可用: " + cand)
                reg = cand
                break
            except Exception as ex:
                errs.append("%s: %s" % (cand, ex))
                log("平台清单 %s 失败: %s" % (cand, ex))
        if got is None:
            raise RuntimeError("拿不到 linux/amd64 平台清单（%s）" % "; ".join(errs))
        man = got
    base_url = reg + "/v2/" + REPO
    cfg = man["config"]
    layers = man["layers"]
    total = sum(int(x["size"]) for x in layers) + int(cfg["size"])
    set_state(pct=5, msg="共 %d 层，%.0f MB，开始多线程下载" % (len(layers), total / 1048576.0))
    for i, d in enumerate([cfg] + layers):
        if i == 0:
            blob = fetch_bytes(base_url + "/blobs/" + d["digest"], head, timeout=300)
            with open(WORK + "/config.json", "wb") as f:
                f.write(blob)
            continue
        n = i - 1
        pull_blob(d["digest"], int(d["size"]), WORK + "/layers/l%02d/layer.tar" % n, reg)
        pct = 5 + int(88.0 * (n + 1) / len(layers))
        set_state(pct=pct, msg="已下载 %d/%d 层" % (n + 1, len(layers)))
    set_state(pct=94, msg="组装镜像文件")
    repo_tags = [IMAGE_BASE, "ghcr.io/nickrunning/wechat-selkies:latest", "nickrunning/wechat-selkies:latest"]
    mj = [{"Config": "config.json", "RepoTags": repo_tags,
           "Layers": ["layers/l%02d/layer.tar" % i for i in range(len(layers))]}]
    with open(WORK + "/manifest.json", "w") as f:
        json.dump(mj, f)
    tar = WORK + "/image.tar"
    rc, out, err = sh(["tar", "-cf", tar, "-C", WORK, "manifest.json", "config.json", "layers"], timeout=3600)
    if rc != 0:
        raise RuntimeError("打包镜像失败: " + err[-400:])
    set_state(pct=97, msg="导入镜像到 Docker")
    rc, out, err = sh(["docker", "load", "-i", tar], timeout=3600)
    if rc != 0:
        raise RuntimeError("docker load 失败: " + err[-400:])
    shutil.rmtree(WORK + "/layers", ignore_errors=True)
    try:
        os.remove(tar)
    except Exception:
        pass
    if not image_exists(IMAGE_BASE):
        rc, out, err = sh(["docker", "tag", "ghcr.io/nickrunning/wechat-selkies:latest", IMAGE_BASE])
    set_state(pct=100, msg="底座镜像就绪")
    return True


def content_length(url):
    rc, out, err = sh(["curl", "-sIL", "--max-time", "30", url], timeout=60)
    m = re.findall(r"(?i)^content-length:\s*(\d+)", out, re.M)
    return int(m[-1]) if m else 0


def deb_download():
    cur = deb_size()
    if cur > 1000000:
        set_state(phase="deb", pct=100, msg="本机已导入过微信安装包（%.0f MB），直接用" % (cur / 1048576.0))
        return True
    last_err = ""
    for url in DEB_URLS:
        total = content_length(url)
        if total <= 0:
            last_err = "取不到文件大小: " + url
            continue
        log("开始下载 %s（%.0f MB）" % (url, total / 1048576.0))
        set_state(phase="deb", pct=1, msg="开始下载微信安装包 %.0f MB" % (total / 1048576.0))
        p = subprocess.Popen(["curl", "-L", "--retry", "5", "--retry-all-errors", "-C", "-",
                              "--connect-timeout", "20", "-o", DEB, url],
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        deadline = time.time() + 7200
        lastpct = -1
        while p.poll() is None:
            time.sleep(1)
            cur = deb_size()
            pct = min(99, int(100.0 * cur / total))
            if pct != lastpct:
                lastpct = pct
                set_state(pct=pct, msg="下载中 %.1f / %.0f MB" % (cur / 1048576.0, total / 1048576.0))
            if time.time() > deadline:
                p.kill()
                last_err = "下载超时"
                break
        cur = deb_size()
        if cur >= total - 1024:
            set_state(phase="deb", pct=100, msg="微信安装包下载完成（%.0f MB）" % (cur / 1048576.0))
            return True
        last_err = "下载不完整 %d / %d" % (cur, total)
        log(last_err)
    shutil.move(DEB, DEB + ".bad") if os.path.exists(DEB) else None
    raise RuntimeError("下载失败：" + last_err)


def build_image():
    if not image_exists(IMAGE_BASE):
        raise RuntimeError("底座镜像还没准备好")
    if deb_size() < 1000000:
        raise RuntimeError("还没有微信安装包")
    bdir = WORK + "/build"
    os.makedirs(bdir, exist_ok=True)
    set_state(phase="build", pct=10, msg="准备构建目录")
    shutil.copyfile(DEB, bdir + "/weixin.deb")
    with open(bdir + "/Dockerfile", "w") as f:
        f.write("FROM " + IMAGE_BASE + "\n")
        f.write("ENV DEBIAN_FRONTEND noninteractive\n")
        f.write("COPY weixin.deb /tmp/weixin.deb\n")
        f.write("RUN dpkg -i /tmp/weixin.deb || (apt-get update && apt-get -f install -y) ; rm -f /tmp/weixin.deb\n")
    set_state(pct=15, msg="安装微信（docker build，约 1-3 分钟）")
    rc, out, err = sh(["docker", "build", "-t", IMAGE_LOCAL, bdir], timeout=3600)
    tail = (out + err)[-600:]
    if rc != 0:
        set_state(phase="error", msg="构建失败")
        raise RuntimeError("docker build 失败: " + tail)
    set_state(pct=85, msg="校验安装结果")
    rc2, out2, err2 = sh(["docker", "run", "--rm", "--entrypoint", "bash", IMAGE_LOCAL, "-lc",
                          "dpkg -s wechat 2>/dev/null | head -3; ls -l /usr/bin/wechat 2>/dev/null"], timeout=600)
    log("校验: " + (out2 or err2).strip().replace("\n", " | "))
    if "/usr/bin/wechat" not in (out2 or ""):
        set_state(phase="error", msg="镜像里没找到 /usr/bin/wechat")
        raise RuntimeError("微信没装上: " + (out2 or err2)[-400:])
    shutil.rmtree(bdir, ignore_errors=True)
    set_state(pct=95, msg="微信安装完成")
    return True


def launch(msg):
    set_state(phase="done", pct=100, msg=msg)
    try:
        os.makedirs(PKGVAR, exist_ok=True)
        with open(PKGVAR + "/.setup_done", "w") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S") + "\n")
    except Exception as ex:
        log("写标记失败: " + str(ex))
    cmd = ("sleep 4; TRIM_APPDEST=" + APPDEST + " TRIM_PKGVAR=" + PKGVAR + " wizard_port=" + str(PORT) +
           " bash " + MAIN + " start >> " + PKGVAR + "/info.log 2>&1")
    subprocess.Popen(["/bin/bash", "-c", cmd], start_new_session=True)
    time.sleep(0.6)
    log("向导结束，交回主控启动微信")
    os._exit(0)


PAGE = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>微信 · 首次安装</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:15px/1.6 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;background:#0f1115;color:#e6e8ee}
.wrap{max-width:820px;margin:0 auto;padding:28px 20px 60px}
h1{font-size:22px;margin:0 0 6px}
.sub{color:#8b93a7;font-size:13px;margin-bottom:22px}
.card{background:#171a21;border:1px solid #242938;border-radius:12px;padding:18px;margin-bottom:16px}
.card h2{font-size:16px;margin:0 0 4px;display:flex;align-items:center;gap:8px}
.card p{color:#96a0b5;font-size:13px;margin:6px 0 12px}
.dot{width:22px;height:22px;border-radius:50%;background:#2a3142;color:#9aa4bb;font-size:12px;display:inline-flex;align-items:center;justify-content:center}
.dot.ok{background:#1f7a45;color:#dfffe9}
.dot.run{background:#8a6d1f;color:#fff5d6}
button{background:#07c160;color:#062b16;border:0;border-radius:8px;padding:9px 16px;font-size:14px;font-weight:600;cursor:pointer}
button.ghost{background:#232a38;color:#cfd6e6}
button:disabled{opacity:.45;cursor:not-allowed}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.bar{height:8px;background:#232a38;border-radius:6px;overflow:hidden;margin:14px 0 8px}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#07c160,#31d98b);transition:width .3s}
.msg{font-size:13px;color:#b6c0d4;min-height:20px}
pre{background:#0b0d12;border:1px solid #1d2330;border-radius:8px;padding:12px;height:180px;overflow:auto;font-size:12px;color:#93a1bb;white-space:pre-wrap;margin:0}
input[type=file]{color:#96a0b5;font-size:13px}
.hint{color:#6f7891;font-size:12px}
</style></head><body><div class="wrap">
<h1>微信 · 首次安装</h1>
<div class="sub">这里只需要做一次。装好后桌面点图标就是微信画面，之后登录态与聊天记录都保存在数据目录里。</div>

<div class="card">
  <h2><span class="dot" id="d1">1</span>准备底座（网页化运行环境）</h2>
  <p>约 1.2 GB，从官方镜像仓库分块加速下载；已经装过会秒过。</p>
  <div class="row"><button id="b1" onclick="post('/api/base')">开始准备</button><span class="hint" id="h1"></span></div>
</div>

<div class="card">
  <h2><span class="dot" id="d2">2</span>Linux 版微信安装包</h2>
  <p>二选一：在线下载官方安装包（约 221 MB），或者导入你本机已有的 WeChatLinux_x86_64.deb。</p>
  <div class="row"><button id="b2" onclick="post('/api/deb_download')">在线下载官方安装包</button>
  <input type="file" id="f2" accept=".deb"><button class="ghost" onclick="up()">导入安装包</button></div>
  <div class="msg" id="m2"></div>
</div>

<div class="card">
  <h2><span class="dot" id="d3">3</span>安装并启动</h2>
  <p>把微信装进运行环境（约 1-3 分钟），完成后自动拉起微信，页面会跳到微信画面。</p>
  <div class="row"><button id="b3" onclick="post('/api/build')">开始安装并启动微信</button>
  <button class="ghost" onclick="post('/api/skip')">跳过，用底座自带的微信</button></div>
</div>

<div class="bar"><i id="p"></i></div>
<div class="msg" id="msg">等待开始</div>
<div class="msg" id="hint"></div>
<pre id="lg"></pre>
</div>
<script>
var ERRM='',ERRT=0;
function post(u,b){fetch(u,{method:'POST',body:b||''}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok===false){ERRM=j.error||'操作失败';ERRT=Date.now();}}).catch(function(e){ERRM='请求失败：'+e;ERRT=Date.now();})}
function up(){
  var f=document.getElementById('f2').files[0];
  if(!f){alert('先选择 .deb 文件');return;}
  var x=new XMLHttpRequest();
  x.open('POST','/api/deb_import');
  x.upload.onprogress=function(e){if(e.lengthComputable){document.getElementById('m2').textContent='上传中 '+(e.loaded/1048576).toFixed(1)+' / '+(e.total/1048576).toFixed(1)+' MB';}};
  x.onload=function(){document.getElementById('m2').textContent='上传完成，服务端处理中…';};
  x.onerror=function(){document.getElementById('m2').textContent='上传失败';};
  x.send(f);
}
function tick(){
  fetch('/api/status').then(function(r){return r.json()}).then(function(s){
    document.getElementById('p').style.width=(s.pct||0)+'%';
    document.getElementById('msg').textContent=s.msg||'';
    document.getElementById('h1').textContent=s.base_ok?'已就绪':'';
    if(s.deb_ok){document.getElementById('m2').textContent='已就绪 '+(s.deb_mb||0)+' MB';}
    document.getElementById('lg').textContent=(s.log||[]).join('');
    document.getElementById('lg').scrollTop=999999;
    var ph=s.phase;
    function cls(el,ok,run){el.className='dot'+(ok?' ok':(run?' run':''))}
    cls(document.getElementById('d1'),!!s.base_ok,ph==='base');
    cls(document.getElementById('d2'),!!s.deb_ok,ph==='deb');
    cls(document.getElementById('d3'),!!s.local_ok,ph==='build'||ph==='done');
    document.getElementById('b1').disabled=!!s.base_ok||ph==='base';
    document.getElementById('b3').disabled=ph==='build'||ph==='done';
    var h='';
    if(ph==='done'){h='正在启动微信…';}
    else if(ph==='error'){h='⚠ 有步骤失败了，看下面的日志，修好后重试';}
    else if(!s.base_ok){h=(ph==='base')?'正在准备底座（第 1 步）…':'⚠ 第 1 步「准备底座」还没完成：点上面「开始准备」，等它做完才能做第 3 步';}
    else if(!s.deb_ok){h=(ph==='deb')?'正在下载微信安装包（第 2 步）…':'第 2 步：点「在线下载官方安装包」或导入 .deb';}
    else if(ph==='build'){h='正在安装微信（第 3 步）…';}
    else if(!s.local_ok){h='前两步已完成 → 点「开始安装并启动微信」';}
    if(ERRM&&Date.now()-ERRT<15000){h='⚠ '+ERRM;}
    document.getElementById('hint').textContent=h;
    if(ph==='done'){setTimeout(function(){location.replace('https://'+location.hostname+':__HTTPS_PORT__/')},4000);}
  }).catch(function(){});
}
setInterval(tick,1500);tick();
</script></body></html>"""


def tail(n=30):
    try:
        with open(LOGF, "r", errors="replace") as f:
            lines = f.readlines()
        return lines[-n:]
    except Exception:
        return []


BUSY = {"base": False, "deb": False, "build": False}
TOKEN = ""


def run_bg(key, fn):
    def wrap():
        try:
            fn()
        except Exception as ex:
            set_state(phase="error", msg="失败：" + str(ex))
            log("错误: " + repr(ex))
        finally:
            BUSY[key] = False
    with LOCK:
        if BUSY[key]:
            return False
        BUSY[key] = True
    threading.Thread(target=wrap, daemon=True).start()
    return True


def status():
    return {
        "ok": True,
        "phase": STATE["phase"],
        "pct": STATE["pct"],
        "msg": STATE["msg"],
        "base_ok": image_exists(IMAGE_BASE) or image_exists(IMAGE_LOCAL),
        "deb_ok": deb_size() > 1000000,
        "deb_mb": round(deb_size() / 1048576.0, 1),
        "local_ok": image_exists(IMAGE_LOCAL),
        "log": tail(24),
    }


class H(BaseHTTPRequestHandler):
    server_version = "wxlx-setup/1.0"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        return

    def _send(self, code, body, ctype="application/json; charset=utf-8"):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def do_GET(self):
        p = self.path.split("?")[0]
        if p in ("/", "/index.html"):
            self._send(200, PAGE.replace("__HTTPS_PORT__", str(HTTPS_PORT)), "text/html; charset=utf-8")
        elif p == "/api/status":
            self._send(200, json.dumps(status(), ensure_ascii=False))
        else:
            self._send(404, json.dumps({"ok": False, "error": "not found"}))

    def _start(self, key, fn):
        if any(v for k, v in BUSY.items() if k != key):
            self._send(200, json.dumps({"ok": False, "error": "正在执行其它步骤，请等它完成后再点"}))
            return
        if not run_bg(key, fn):
            self._send(200, json.dumps({"ok": False, "error": "这一步已经在跑了"}))
            return
        self._send(200, json.dumps({"ok": True}))

    def do_POST(self):
        p = self.path.split("?")[0]
        ln = int(self.headers.get("Content-Length") or 0)
        if p == "/api/base":
            self._start("base", pull_base_image)
        elif p == "/api/deb_download":
            self._start("deb", deb_download)
        elif p == "/api/deb_import":
            self.save_deb(ln)
        elif p == "/api/build":
            def job():
                build_image()
                launch("安装完成，正在启动微信…")
            if not image_exists(IMAGE_BASE):
                self._send(200, json.dumps({"ok": False, "error": "第 1 步还没完成：底座镜像还没准备好"}))
                return
            if deb_size() < 1000000:
                self._send(200, json.dumps({"ok": False, "error": "第 2 步还没完成：还没有微信安装包"}))
                return
            self._start("build", job)
        elif p == "/api/skip":
            if not image_exists(IMAGE_BASE):
                self._send(200, json.dumps({"ok": False, "error": "第 1 步还没完成：底座镜像还没准备好"}))
                return
            self._send(200, json.dumps({"ok": True}))
            threading.Thread(target=lambda: launch("已跳过安装，正在启动微信…"), daemon=True).start()
        else:
            self._send(404, json.dumps({"ok": False, "error": "not found"}))

    def save_deb(self, ln):
        if ln < 1000000:
            self._send(400, json.dumps({"ok": False, "error": "文件太小，不像 .deb（小于 1MB）"}))
            return
        tmp = DEB + ".part"
        got = 0
        try:
            with open(tmp, "wb") as f:
                while got < ln:
                    buf = self.rfile.read(min(1024 * 1024, ln - got))
                    if not buf:
                        break
                    f.write(buf)
                    got += len(buf)
            if got < ln:
                raise RuntimeError("上传中断 %d/%d" % (got, ln))
            with open(tmp, "rb") as f:
                magic = f.read(4)
            if magic[:4] != b"!<ar":
                raise RuntimeError("不是 deb 包（头部不是 !<arch>）")
            os.replace(tmp, DEB)
            set_state(phase="deb", pct=100, msg="已导入微信安装包（%.1f MB）" % (got / 1048576.0))
            self._send(200, json.dumps({"ok": True, "size": got}))
        except Exception as ex:
            if os.path.exists(tmp):
                os.remove(tmp)
            self._send(500, json.dumps({"ok": False, "error": str(ex)}))


def main():
    os.makedirs(PKGVAR, exist_ok=True)
    os.makedirs(WORK, exist_ok=True)
    log("setup listening on %d (https %d, sidecar %d, api %d)" % (PORT, HTTPS_PORT, SIDE_PORT, API_PORT))
    log("镜像底座 %s / 本地镜像 %s / 数据 %s" % (IMAGE_BASE, IMAGE_LOCAL, DATA))
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), H)
    srv.daemon_threads = True
    set_state(phase="idle", pct=0, msg="等待开始")
    srv.serve_forever()


if __name__ == "__main__":
    main()
