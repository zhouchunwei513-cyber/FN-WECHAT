/* wxrelay.js —— NAS 版微信助手（中转服务器）· 5.7 标记（小欧 / 2026-12-17）
   纯前端，对接宿主侧车接口：
     GET  /api/relay/config   读 NAS 中转目录（dir + hostdir）
     POST /api/relay/config   自定义中转目录 / 新建文件夹（服务端 mkdir -p）
     GET  /api/relay/usage    中转目录占用（v5.7 / AC-30）
     POST /api/relay/clean    一键清理（v5.7 / AC-30，confirm:false 预览 → true 真删）
     GET  /api/transfers      浏览中转文件（双向传输清单）
     GET  /api/relay/file     下载中转文件
     POST /api/upload         上传中转文件（multipart 或 raw + ?name=）
   端口约定：https 页面 → :6084；http 页面 → :6082；都不通时自动换另一个端口重试。
   访问令牌：网址 ?t=<token> 或 localStorage['wxrelay-token']，随请求带 X-Token 头 / t 参数。
   FR-F：所有失败提示分级（网络/容器/桥/超限/权限/未知）+ 下一步建议（classifyErr）。
   硬约束：只挂不发 —— 上传仅落 NAS 中转目录，绝不代发微信消息。 */
(function () {
  'use strict';
  if (window.__wxRelayLoaded) return;
  window.__wxRelayLoaded = true;

  // ==================== 0. 基础工具 ====================
  var $ = function (id) { return document.getElementById(id); };

  function fmtSize(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(1) + ' GB';
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }

  function fmtTime(ts) {
    var t = Number(ts) || 0;
    if (t > 0 && t < 1e12) t = t * 1000;
    if (!t) return '';
    var d = new Date(t);
    function p2(x) { return (x < 10 ? '0' : '') + x; }
    return (d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function toast(msg, kind, ttl) {
    var box = $('toasts');
    if (!box) return;
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () {
      t.style.opacity = '0';
      t.style.transition = 'opacity .3s';
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, ttl || 2600);
    while (box.children.length > 4) box.removeChild(box.firstChild);
  }

  function copyText(s, okMsg) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = s;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.parentNode.removeChild(ta);
        toast(okMsg || '已复制', 'ok');
      } catch (_) { toast('复制失败，请手动复制', 'err'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(function () { toast(okMsg || '已复制', 'ok'); }, fallback);
    } else { fallback(); }
  }

  // ==================== 0.5 失败分级（FR-F3 / AC-37：网络/容器/桥/超限/权限/未知 + 下一步建议） ====================
  function classifyErr(status, raw) {
    var st = Number(status) || 0;
    var s = String(raw == null ? '' : raw).toLowerCase();
    if (st === 413 || /too[- ]?big|too large|超限|超过/.test(s)) {
      return { level: '超限', err: '内容超过大小限制', hint: '请压缩/拆分后再传；大文件请走中转目录（拖拽上传不受 20MB 剪贴板限制）。' };
    }
    if (st === 401 || st === 403 || /unauthorized|denied|forbidden|outside relay|权限/.test(s)) {
      return { level: '权限', err: '没有权限（HTTP ' + st + '）', hint: '请检查访问令牌（网址后加 ?t=<token>）或目录权限；目录必须在 /config 以内。' };
    }
    if (st === 502 || st === 503 || st === 504 || /container|容器/.test(s)) {
      return { level: '容器', err: '微信容器未运行或未就绪', hint: '请到飞牛应用中心确认「微信」容器已启动并完成登录后重试。' };
    }
    if (st === 404) {
      return { level: '未知', err: '接口或文件不存在（HTTP 404）', hint: '文件可能已被移动/删除，或侧车版本过旧；请刷新后重试。' };
    }
    if (/network|failed to fetch|load failed|econn|timeout|abort|无响应|网络/.test(s) || (!st && raw)) {
      return { level: '网络', err: '连不上 NAS 微信助手', hint: '请确认 NAS 在线、Tailscale/局域网通畅，且微信侧车已启动（/health 可访问）后重试。' };
    }
    return { level: '未知', err: String(raw || ('HTTP ' + st)) || '未知原因', hint: '请重试一次；仍失败请查看侧车日志 sidecar.log。' };
  }
  function fmtErrLine(status, raw) {
    var c = classifyErr(status, raw);
    return '【' + c.level + '】' + c.err + ' → ' + c.hint;
  }

  // ==================== 1. 侧车基址 + 访问令牌 ====================
  var token = '';
  try {
    var q0 = new URLSearchParams(location.search);
    token = (q0.get('t') || '').trim();
    if (token) { try { localStorage.setItem('wxrelay-token', token); } catch (_) {} }
    else { token = (localStorage.getItem('wxrelay-token') || '').trim(); }
    var apiOverride = (q0.get('api') || '').trim();
    if (apiOverride) { try { localStorage.setItem('wxrelay-api', apiOverride); } catch (_) {} }
  } catch (_) {}

  function baseCandidates() {
    var host = location.hostname || '127.0.0.1';
    var isHttps = location.protocol === 'https:';
    var first = (isHttps ? 'https://' : 'http://') + host + (isHttps ? ':6084' : ':6082');
    var second = (isHttps ? 'http://' : 'https://') + host + (isHttps ? ':6082' : ':6084');
    var saved = '';
    try { saved = (localStorage.getItem('wxrelay-api') || '').trim(); } catch (_) {}
    var list = [first, second];
    if (saved && list.indexOf(saved) < 0) list.unshift(saved);
    return list;
  }

  var API = baseCandidates()[0];
  var apiList = baseCandidates(), apiIdx = 0;

  function apiUrl(path) {
    return API + path + (path.indexOf('?') >= 0 ? '&' : '?') + 't=' + encodeURIComponent(token);
  }

  function withToken(hdrs) {
    hdrs = hdrs || {};
    if (token) hdrs['X-Token'] = token;
    return hdrs;
  }

  function apiGet(path) {
    return fetch(apiUrl(path), { cache: 'no-store', headers: withToken() }).then(function (r) {
      return r.json();
    });
  }

  function apiPostJson(path, obj) {
    return fetch(apiUrl(path), {
      method: 'POST',
      headers: withToken({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(obj || {})
    }).then(function (r) { return r.json(); });
  }

  function setApiBase(b) {
    API = b;
    try { localStorage.setItem('wxrelay-api', b); } catch (_) {}
    var el = $('apiBase');
    if (el) el.textContent = b;
  }

  function probeFailover() {
    // 当前基址不可达时，按候选列表切换重试一次（只用于网络级失败）
    return new Promise(function (resolve) {
      function attempt() {
        apiGet('/health').then(function (r) {
          if (r && r.ok) { resolve(true); return; }
          next();
        }).catch(next);
      }
      function next() {
        apiIdx += 1;
        if (apiIdx >= apiList.length) { resolve(false); return; }
        setApiBase(apiList[apiIdx]);
        attempt();
      }
      attempt();
    });
  }

  function setDot(on) {
    var d = $('statusDot');
    if (!d) return;
    d.className = 'dot ' + (on ? 'on' : 'off');
    d.title = on ? '侧车在线' : '侧车无响应';
  }

  // ==================== 2. 中转目录（含新建文件夹） ====================
  var relayDir = '';

  function loadCfg() {
    apiGet('/api/relay/config').then(function (r) {
      if (r && r.ok && r.dir) {
        relayDir = r.dir;
        var d = $('cfgDir'), h = $('cfgHost');
        if (d) d.textContent = r.dir;
        if (h) h.textContent = r.hostdir || '—';
        setDot(true);
        cfgStatus('', '');
        loadUsage();
      } else {
        cfgStatus('中转服务未启用：' + fmtErrLine(0, (r && r.reason) || '未知原因'), 'err');
      }
    }).catch(function () {
      setDot(false);
      cfgStatus(fmtErrLine(0, 'network') + '（' + API + '）', 'err');
    });
  }

  function cfgStatus(msg, kind) {
    var s = $('cfgStatus');
    if (!s) return;
    s.textContent = msg || '';
    s.className = 'status' + (kind ? ' ' + kind : '');
  }

  function saveCfg(dir, okMsg) {
    dir = String(dir || '').trim();
    if (!dir) { cfgStatus('目录不能为空', 'err'); return; }
    if (dir.indexOf('..') >= 0) { cfgStatus('目录不能包含 ..', 'err'); return; }
    cfgStatus('正在保存（不存在会自动在 NAS 上创建）…', 'warn');
    apiPostJson('/api/relay/config', { dir: dir }).then(function (r) {
      if (r && r.ok) {
        relayDir = r.dir || dir;
        var d = $('cfgDir'), h = $('cfgHost');
        if (d) d.textContent = relayDir;
        if (h) h.textContent = r.hostdir || '—';
        cfgStatus((okMsg || '已保存并生效') + '（NAS 宿主 ' + (r.hostdir || '—') + '）', 'ok');
        toast(okMsg || '中转目录已生效', 'ok');
      } else {
        cfgStatus('保存失败：' + fmtErrLine(0, (r && r.reason) || '未知原因'), 'err');
        toast('保存失败：' + fmtErrLine(0, (r && r.reason) || '未知原因'), 'err');
      }
    }).catch(function () {
      cfgStatus('保存失败：' + fmtErrLine(0, 'network'), 'err');
      toast('保存失败：' + fmtErrLine(0, 'network'), 'err');
    });
  }

  function mkdir() {
    var name = String(($('mkdirIn') && $('mkdirIn').value) || '').trim().replace(/^\/+|\/+$/g, '');
    if (!name) { cfgStatus('请先填写文件夹名', 'err'); return; }
    if (name.indexOf('..') >= 0) { cfgStatus('文件夹名不能包含 ..', 'err'); return; }
    var base = relayDir || '/config/relay';
    saveCfg(base.replace(/\/+$/, '') + '/' + name, '已创建文件夹并切换过去');
    if ($('mkdirIn')) $('mkdirIn').value = '';
  }

  // ==================== 2.5 占用统计 + 一键清理（AC-30 / FR-D3） ====================
  function loadUsage() {
    var u = $('cfgUsage');
    if (!u) return;
    u.textContent = '统计中…';
    apiGet('/api/relay/usage').then(function (r) {
      if (r && r.ok) {
        u.textContent = (r.files || 0) + ' 个文件 · ' + fmtSize(r.bytes || 0) + '（目录 ' + (r.dir || '') + '）';
        usageCache = { files: Number(r.files) || 0, bytes: Number(r.bytes) || 0 };
      } else {
        u.textContent = '统计失败：' + fmtErrLine(0, (r && r.reason) || '');
      }
    }).catch(function () {
      u.textContent = '统计失败：' + fmtErrLine(0, 'network');
    });
  }

  var usageCache = { files: 0, bytes: 0 };
  var modalOkFn = null;

  function showModal(title, bodyHtml, okLabel, onOk) {
    var mask = $('modalMask');
    if (!mask) return;
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    $('modalOk').textContent = okLabel || '确认';
    modalOkFn = onOk || null;
    mask.classList.add('show');
  }
  function hideModal() {
    var mask = $('modalMask');
    if (mask) mask.classList.remove('show');
    modalOkFn = null;
  }

  /** 一键清理：①先 dry-run 拿数量 → ②确认弹窗（带数量/体积）→ ③confirm:true 真删（AC-30「清理需确认」） */
  function cleanRelay() {
    cfgStatus('正在统计待清理文件…', 'warn');
    apiPostJson('/api/relay/clean', { confirm: false }).then(function (r) {
      if (!r || !r.ok) {
        cfgStatus(fmtErrLine(0, (r && r.reason) || '统计失败'), 'err');
        return;
      }
      var n = Number(r.files) || 0;
      var b = Number(r.bytes) || 0;
      if (!n) {
        cfgStatus('中转目录里没有文件，无需清理', 'ok');
        toast('中转目录里没有文件');
        return;
      }
      showModal(
        '确认清理 NAS 中转目录？',
        '目录：<b>' + esc(r.dir || '') + '</b><br>将删除 <b>' + n + ' 个文件（' + fmtSize(b) + '）</b>，此操作<b>不可恢复</b>。<br>清理记录会写进传输历史。',
        '确认清理',
        function () {
          hideModal();
          cfgStatus('正在清理…', 'warn');
          apiPostJson('/api/relay/clean', { confirm: true }).then(function (r2) {
            if (r2 && r2.ok) {
              cfgStatus('已清理 ' + (r2.removed || 0) + ' 个文件，释放 ' + fmtSize(r2.freed || 0), 'ok');
              toast('已清理中转目录 ✓ 释放 ' + fmtSize(r2.freed || 0), 'ok');
              loadUsage();
              refreshTransfers();
            } else {
              cfgStatus(fmtErrLine(0, (r2 && r2.reason) || '清理失败'), 'err');
            }
          }).catch(function () {
            cfgStatus(fmtErrLine(0, 'network'), 'err');
          });
        });
    }).catch(function () {
      cfgStatus(fmtErrLine(0, 'network'), 'err');
    });
  }

  // ==================== 3. 上传（拖放 / 选择 / 粘贴） ====================
  var upSeq = 0;

  function upQueueAdd(file) {
    var box = $('upQueue');
    if (!box) return;
    upSeq += 1;
    var id = 'up-' + upSeq;
    var wrap = document.createElement('div');
    wrap.className = 'up-item';
    wrap.innerHTML =
      '<div class="up-name">' + esc(file.name) + '</div>' +
      '<div class="up-meta" id="' + id + '-meta">' + fmtSize(file.size) + ' · 等待上传…</div>' +
      '<div class="bar" id="' + id + '-bar"><i></i></div>';
    box.appendChild(wrap);
    uploadOne(file, id);
  }

  function uploadOne(file, id) {
    var meta = $(id + '-meta'), bar = $(id + '-bar'), fill = bar ? bar.firstChild : null;
    function setPct(p, txt, cls) {
      if (fill) fill.style.width = Math.max(2, Math.min(100, p)) + '%';
      if (bar) bar.className = 'bar' + (cls ? ' ' + cls : '');
      if (meta && txt != null) meta.textContent = txt;
    }
    setPct(2, fmtSize(file.size) + ' · 正在上传到 NAS…');
    var xhr = new XMLHttpRequest();
    xhr.open('POST', apiUrl('/api/upload'), true);
    if (token) xhr.setRequestHeader('X-Token', token);
    xhr.upload.addEventListener('progress', function (e) {
      if (!e.lengthComputable) return;
      var p = Math.round(e.loaded / e.total * 100);
      setPct(p, fmtSize(file.size) + ' · 正在上传到 NAS ' + p + '%');
    });
    xhr.addEventListener('load', function () {
      var ok = false, reason = '';
      try {
        var r = JSON.parse(xhr.responseText || '{}');
        ok = !!r.ok;
        reason = r.reason || r.error || '';
      } catch (_) { reason = 'HTTP ' + xhr.status; }
      if (ok) {
        setPct(100, fmtSize(file.size) + ' · 已存入 NAS 中转目录 ✓', 'done');
        toast('「' + file.name + '」已上传到 NAS 中转目录 ✓', 'ok');
        refreshTransfers();
        loadUsage();
      } else {
        var ce = classifyErr(xhr.status, reason);
        setPct(100, fmtSize(file.size) + ' · 上传失败【' + ce.level + '】：' + ce.err + ' → ' + ce.hint, 'fail');
        toast('上传失败【' + ce.level + '】' + ce.err + ' → ' + ce.hint, 'err');
      }
    });
    xhr.addEventListener('error', function () {
      var ce = classifyErr(0, 'network');
      setPct(100, fmtSize(file.size) + ' · 上传失败【' + ce.level + '】：' + ce.err + ' → ' + ce.hint, 'fail');
      toast('上传失败【' + ce.level + '】' + ce.err + ' → ' + ce.hint, 'err');
    });
    var fd = new FormData();
    fd.append('file', file, file.name);
    xhr.send(fd);
  }

  function uploadFiles(files) {
    if (!files || !files.length) return;
    toast('已开始上传 ' + files.length + ' 个文件…');
    for (var i = 0; i < files.length; i++) upQueueAdd(files[i]);
  }

  function wireUpload() {
    var dz = $('dropzone'), fp = $('filePicker');
    if (dz && fp) {
      dz.addEventListener('click', function () { fp.click(); });
      fp.addEventListener('change', function () { uploadFiles(fp.files); fp.value = ''; });
      ['dragenter', 'dragover'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) {
          e.preventDefault();
          dz.classList.add('over');
        });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        dz.addEventListener(ev, function (e) {
          e.preventDefault();
          dz.classList.remove('over');
        });
      });
      dz.addEventListener('drop', function (e) {
        uploadFiles(e.dataTransfer && e.dataTransfer.files);
      });
    }
    document.addEventListener('paste', function (e) {
      var files = e.clipboardData && e.clipboardData.files;
      if (files && files.length) {
        e.preventDefault();
        uploadFiles(files);
      }
    });
    document.addEventListener('dragover', function (e) { e.preventDefault(); });
    document.addEventListener('drop', function (e) { e.preventDefault(); });
  }

  // ==================== 4. 浏览 / 下载 ====================
  var autoTimer = null, autoOn = true, itemsCache = [];

  function refreshTransfers() {
    var ls = $('listStatus');
    if (ls) ls.textContent = '加载中…';
    apiGet('/api/transfers').then(function (r) {
      itemsCache = (r && r.items) || [];
      renderList();
      setDot(true);
      if (ls) ls.textContent = '共 ' + itemsCache.length + ' 条 · 更新于 ' + fmtTime(Math.round(Date.now() / 1000));
    }).catch(function () {
      setDot(false);
      if (ls) ls.textContent = fmtErrLine(0, 'network');
      var fl = $('fileList');
      if (fl) fl.innerHTML = '<div class="empty">' + esc(fmtErrLine(0, 'network')) + '</div>';
    });
  }

  function renderList() {
    var fl = $('fileList');
    if (!fl) return;
    var kw = String(($('searchIn') && $('searchIn').value) || '').trim().toLowerCase();
    var kind = ($('kindFilter') && $('kindFilter').value) || '';
    fl.innerHTML = '';
    var shown = 0;
    itemsCache.forEach(function (it) {
      if (kind && String(it.kind || '') !== kind) return;
      if (kw && String(it.name || '').toLowerCase().indexOf(kw) < 0) return;
      shown += 1;
      var isDirFile = it.dir && it.name;
      var row = document.createElement('div');
      row.className = 'item';
      var kindTxt = it.kind === 'in' ? '微信→NAS' : (it.kind === 'out' ? '本机/网页→NAS' : (it.kind === 'clean' ? '清理' : (it.kind || '—')));
      var kindCls = it.kind === 'in' ? 'in' : (it.kind === 'out' ? 'out' : '');
      var statusTxt = it.status === 'fail' ? ' · 失败' : (it.status && it.status !== 'done' ? (' · ' + it.status + ' ' + (it.pct || 0) + '%') : '');
      row.innerHTML =
        '<span class="badge ' + kindCls + '">' + esc(kindTxt) + '</span>' +
        '<div class="it-main">' +
          '<div class="it-name">' + esc(it.name || '(未命名)') + '</div>' +
          '<div class="it-meta">' + fmtSize(it.size) + ' · ' + fmtTime(it.ts) + esc(statusTxt) +
            (it.src ? ' · 来源 ' + esc(it.src) : '') +
            (it.path ? ' · ' + esc(it.path) : '') +
          '</div>' +
        '</div>' +
        '<div class="it-acts"></div>';
      var acts = row.lastChild;
      var canDl = isDirFile && it.kind !== 'clean';
      var dl = document.createElement('button');
      dl.textContent = '下载';
      dl.title = '从 NAS 中转目录下载（/api/relay/file）';
      dl.addEventListener('click', function () {
        if (!canDl) { toast('这条记录没有对应文件，无法下载', 'err'); return; }
        var u = apiUrl('/api/relay/file?path=' + encodeURIComponent(String(it.dir).replace(/\/+$/, '') + '/' + it.name));
        var a = document.createElement('a');
        a.href = u;
        a.download = it.name || '';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
        toast('开始下载「' + (it.name || '') + '」');
      });
      var cp = document.createElement('button');
      cp.textContent = '复制路径';
      cp.title = '复制 NAS 宿主路径';
      cp.addEventListener('click', function () {
        copyText(it.path || ((it.dir || '') + '/' + (it.name || '')), '已复制 NAS 路径');
      });
      acts.appendChild(dl);
      acts.appendChild(cp);
      fl.appendChild(row);
    });
    if (!shown) {
      fl.innerHTML = '<div class="empty">' + (itemsCache.length ? '没有匹配的记录' : '还没有中转文件：上传或从微信收到文件后会出现在这里') + '</div>';
    }
  }

  function toggleAuto() {
    var b = $('btnAuto');
    autoOn = !autoOn;
    if (b) b.textContent = '自动刷新：' + (autoOn ? '开（30s）' : '关');
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (autoOn) autoTimer = setInterval(refreshTransfers, 30000);
  }

  // ==================== 5. 启动 ====================
  function boot() {
    setApiBase(API);
    wireUpload();

    $('btnSaveCfg').addEventListener('click', function () {
      saveCfg($('cfgIn').value, '中转目录已生效');
    });
    $('btnDefaultCfg').addEventListener('click', function () {
      if ($('cfgIn')) $('cfgIn').value = '/config/relay';
      saveCfg('/config/relay', '已回到默认中转目录');
    });
    $('btnMkdir').addEventListener('click', mkdir);
    $('btnClean').addEventListener('click', cleanRelay);
    $('btnOpenDir').addEventListener('click', function () {
      refreshTransfers();
      var sec = $('fileList');
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('已在下方列出中转目录文件；NAS 宿主路径可点「复制」后在文件管理器打开');
    });
    $('modalCancel').addEventListener('click', hideModal);
    $('modalOk').addEventListener('click', function () {
      var fn = modalOkFn;
      if (fn) fn(); else hideModal();
    });
    var mask = $('modalMask');
    if (mask) mask.addEventListener('click', function (e) { if (e.target === mask) hideModal(); });
    $('mkdirIn').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') mkdir();
    });
    $('cfgIn').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') saveCfg($('cfgIn').value, '中转目录已生效');
    });
    $('btnCopyHost').addEventListener('click', function () {
      var h = $('cfgHost').textContent || '';
      if (!h || h === '—') { toast('还没读到 NAS 宿主路径', 'err'); return; }
      copyText(h, '已复制 NAS 宿主路径');
    });

    $('btnRefresh').addEventListener('click', function () {
      refreshTransfers();
      loadCfg();
      toast('已刷新');
    });
    $('btnAuto').addEventListener('click', toggleAuto);
    $('searchIn').addEventListener('input', renderList);
    $('kindFilter').addEventListener('change', renderList);

    loadCfg();
    refreshTransfers();
    autoTimer = setInterval(refreshTransfers, 30000);
    setInterval(function () {
      probeFailover().then(setDot);
    }, 60000);
    probeFailover().then(function (ok) {
      setDot(ok);
      if (!ok) toast('侧车未响应：请确认 NAS 微信侧车（' + API + '）已启动', 'err');
      loadCfg();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
