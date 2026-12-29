/* fnos-drop.js —— 5.4 标记（小欧 / 2026-12）：统一进度 API window.__wxProg + 微信助手面板 + 剪贴板粘贴反馈。
   5.6 标记（小欧 / 2026-12-18）：助手面板「中转设置」新增「🗂 打开 NAS 版微信助手」入口（wxrelay.html，
   中转服务器网页：自定义中转目录 / 建文件夹 / 浏览 / 下载 / 上传，复用侧车 /api/relay/config、/api/transfers、
   /api/relay/file、/api/upload），本次仅追加入口按钮，其余逻辑未动。
   5.4 返工标记（小欧 / 2026-12-06，review-ou P0/P1 + TASK-DRAG）：
   ① 订阅 window.fnosWechat.onXfers（wechat:xfers）把 paste/upload/send/saveAs 进度映射进 __wxProg 卡片；
   ② 用上 window.fnosWechat：本机中转目录（getRelayConfig/setRelayDir）、打开/定位（openFile/revealFile）、
      「下载」优先 saveAs（本机路径），无本机路径或失败回落 HTTP 下载；
   ③ drag-out：收文件通知卡 + 助手面板文件行 draggable，dragstart → preventDefault + startDrag(path)；
   ④ pick 轮询 1.5s → 800ms（远端事件属已知限制，见 fix-ou.md）。
   原有功能保持不变：在 Selkies 页面里接管拖拽，显示进度；真正的上传/发送优先交给飞牛客户端，
   若 2.5 秒内没有任何进度（浏览器直连场景），自己走 6084 https 上传并触发发送。
   硬约束：只挂不发 —— 文件/图片进微信输入框后由用户按回车/点「发送」确认。
   样式在同目录 helper.css（进度卡片 + 助手面板，深色/圆角/半透明）。 */
(function () {
  if (window.__fnosDropLoaded) return;
  window.__fnosDropLoaded = true;
  // v5.8（小欧 / D5）：侧车基址按协议选 6082(http)/6084(https)，网络级失败自动切换候选端口重试（对齐 wxrelay.js 探活切换）。
  // 旧实现 http 页写死 :6084（TLS 端口）→ 真实客户端（http://<host>:6080）里 NAS 占用/清理/配置必失败。
  function apiCandidates() {
    var host = location.hostname || '127.0.0.1';
    var isHttps = location.protocol === 'https:';
    var first = (isHttps ? 'https://' : 'http://') + host + ':' + (isHttps ? 6084 : 6082);
    var second = (isHttps ? 'http://' : 'https://') + host + ':' + (isHttps ? 6082 : 6084);
    return [first, second];
  }
  var API_LIST = apiCandidates(), API_IDX = 0;
  var API = API_LIST[0];
  function apiAdvance() {
    API_IDX = (API_IDX + 1) % API_LIST.length;
    API = API_LIST[API_IDX];
    return API;
  }
  /** 通用请求：网络级失败自动切候选端口重试一次（切换后所有调用走新基址） */
  function apiFetch(p, opt) {
    // v5.9（小欧 / N1）：①AbortError（apiGet 超时主动中止）不是网络失败，不换端口、直接抛给调用方；
    // ②换端口用 apiAdvance 取模轮转（6082↔6084 双向可回切）——此前只许 0→1，切到 6084 后
    //   再失败就直接 throw，NAS 慢响应一次就把面板打挂到刷新页面为止。
    function attempt(isRetry) {
      return fetch(API + p, opt).catch(function (e) {
        if (isRetry) throw e;
        if (e && (e.name === 'AbortError' || e.code === 20 || /abort/i.test(String((e && e.message) || e)))) throw e;
        apiAdvance();
        try { console.warn('[fnos-drop] 侧车无响应，切换到 ' + API); } catch (_) {}
        return attempt(true);
      });
    }
    return attempt(false);
  }
  var overlay = null, timer = null, active = null;

  function el(tag, css, txt) {
    var d = document.createElement(tag);
    if (css) d.style.cssText = css;
    if (txt != null) d.textContent = txt;
    return d;
  }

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

  /* ==================== 1. 统一进度 API window.__wxProg ====================
     卡片固定右下角、栈式显示、自动消失；同一 id 原地更新，不重建、不刷新页面。
     show / update / done / fail 均为同步渲染，任何用户动作 300ms 内必有反馈
     （pct 未知时先出「已开始…」）。失败卡片带「重试」按钮。
     文案规范：正在上传到 NAS x% -> 正在送入微信… -> 已放入输入框，按回车发送 ✓ */
  var progStack = null, cards = {}, cardSeq = 0;

  function clampPct(p) {
    p = Number(p);
    if (!isFinite(p) || p < 0) return 0;
    if (p > 100) return 100;
    return Math.round(p);
  }

  function progEnsure() {
    if (progStack || !document.body) return;
    progStack = el('div', '', '');
    progStack.id = 'wxh-prog-stack';
    document.body.appendChild(progStack);
    progLoadPos();
  }

  /* ---- v5.10.3：进度卡片可拖动（抓住标题左侧 ⠿ 拖动，位置记进 localStorage） ---- */
  var PROG_POS_KEY = 'wxh-prog-pos';
  function progClampPos(x, y) {
    var r = progStack ? progStack.getBoundingClientRect() : { width: 300, height: 100 };
    var w = Math.max(120, Math.round(r.width || 300));
    var h = Math.max(40, Math.round(r.height || 100));
    var maxX = Math.max(0, window.innerWidth - w);
    var maxY = Math.max(0, window.innerHeight - h);
    return { x: Math.min(Math.max(0, Math.round(x)), maxX), y: Math.min(Math.max(0, Math.round(y)), maxY) };
  }
  function progApplyPos(p) {
    if (!progStack || !p) return;
    progStack.style.left = p.x + 'px';
    progStack.style.top = p.y + 'px';
    progStack.style.right = 'auto';
    progStack.style.bottom = 'auto';
  }
  function progLoadPos() {
    if (!progStack) return;
    try {
      var raw = localStorage.getItem(PROG_POS_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o.x === 'number' && typeof o.y === 'number') progApplyPos(progClampPos(o.x, o.y));
    } catch (_) {}
  }
  function progSavePos() {
    if (!progStack) return;
    try {
      var r = progStack.getBoundingClientRect();
      localStorage.setItem(PROG_POS_KEY, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) }));
    } catch (_) {}
  }
  window.addEventListener('resize', function () {
    if (!progStack || !progStack.style.left) return;
    progApplyPos(progClampPos(parseFloat(progStack.style.left) || 0, parseFloat(progStack.style.top) || 0));
  });

  function buildCard(id) {
    var wrap = el('div', '', '');
    wrap.className = 'wxh-card';
    wrap.setAttribute('data-id', id);
    var head = el('div', '', '');
    head.className = 'wxh-card-head';
    var grip = el('span', '', '⠿');
    grip.className = 'wxh-grip';
    grip.title = '按住拖动，调整卡片位置';
    var title = el('div', '', '');
    title.className = 'wxh-card-title';
    var stage = el('div', '', '');
    stage.className = 'wxh-card-stage';
    var track = el('div', '', '');
    track.className = 'wxh-track';
    var bar = el('div', '', '');
    bar.className = 'wxh-bar';
    track.appendChild(bar);
    var sub = el('div', '', '');
    sub.className = 'wxh-card-sub';
    var row = el('div', '', '');
    row.className = 'wxh-card-actions';
    var retry = el('button', '', '重试');
    retry.className = 'wxh-btn';
    row.appendChild(retry);
    head.appendChild(grip);
    head.appendChild(title);
    wrap.appendChild(head);
    wrap.appendChild(stage);
    wrap.appendChild(track);
    wrap.appendChild(sub);
    wrap.appendChild(row);
    var c = { id: id, wrap: wrap, title: title, stage: stage, bar: bar, sub: sub, row: row, retryFn: null, timer: null, dragFn: null };
    retry.addEventListener('click', function () {
      var fn = c.retryFn;
      row.style.display = 'none';
      try { if (fn) fn(); } catch (_) {}
    });
    /* ---- drag-out（TASK-DRAG）：卡片可拖；dragstart 先 preventDefault 再调 startDrag(path) ---- */
    c.setDrag = function (fn) {
      c.dragFn = fn || null;
      try { wrap.draggable = !!fn; } catch (_) {}
    };
    wrap.addEventListener('dragstart', function (e) {
      try { if (e && e.preventDefault) e.preventDefault(); } catch (_) {}
      var fn = c.dragFn;
      if (!fn) return;
      var info = null;
      try { info = fn(); } catch (_) {}
      if (!info || !info.path) {
        toast((info && info.reason) || '先等文件落到本机');
        return;
      }
      dragVisOn(wrap);
      try { Promise.resolve(wxApi().startDrag(info.path)).catch(function () {}); } catch (_) {}
    });
    wrap.addEventListener('dragend', function () { dragVisOff(wrap); });
    /* v5.10.3：抓 ⠿ 拖动整叠卡片（位置记忆）；标题文字仍是标题文字，drag-out 不受影响 */
    grip.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      progEnsure();
      var r = progStack.getBoundingClientRect();
      var sx = e.clientX, sy = e.clientY, ox = r.left, oy = r.top, pid = e.pointerId, moved = false;
      try { grip.setPointerCapture(pid); } catch (_) {}
      function mv(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && (Math.abs(dx) + Math.abs(dy)) < 4) return;
        moved = true;
        progApplyPos(progClampPos(ox + dx, oy + dy));
        ev.preventDefault();
      }
      function up() {
        grip.removeEventListener('pointermove', mv);
        grip.removeEventListener('pointerup', up);
        grip.removeEventListener('pointercancel', up);
        try { grip.releasePointerCapture(pid); } catch (_) {}
        if (moved) progSavePos();
      }
      grip.addEventListener('pointermove', mv);
      grip.addEventListener('pointerup', up);
      grip.addEventListener('pointercancel', up);
      e.preventDefault();
      e.stopPropagation();
    });
    return c;
  }

  function progGet(id) {
    progEnsure();
    var c = cards[id];
    if (!c) {
      c = buildCard(id);
      cards[id] = c;
      if (progStack) progStack.appendChild(c.wrap);
    }
    return c;
  }

  function progShow(o) {
    o = o || {};
    var id = o.id || ('wx' + (++cardSeq));
    try { __rlPush('prog', { id: String(id), title: String(o.title || ''), stage: String(o.stage || ''), msg: String(o.msg || ''), pct: (o.pct == null ? null : o.pct) }); } catch (_) {}
    var c = progGet(id);
    if (o.title != null) c.title.textContent = o.title;
    if (o.stage != null) c.stage.textContent = o.stage;
    if (o.msg != null) c.sub.textContent = o.msg;
    if (o.pct != null) c.bar.style.width = clampPct(o.pct) + '%';
    if (o.retry) c.retryFn = o.retry;
    c.row.style.display = 'none';
    c.wrap.className = 'wxh-card';
    if (!c._t0) c._t0 = Date.now();
    // v5.13 HIDE-03：首次显示延迟 300ms（<1s 的操作不闪进度条）；force 立即显示
    if (o.force || c._shown) {
      c.wrap.style.display = 'block';
      c._shown = true;
    } else if (!c._showTimer) {
      c._showTimer = setTimeout(function () {
        c._showTimer = null;
        c._shown = true;
        c.wrap.style.display = 'block';
      }, PROG_DELAY_MS);
    }
    clearTimeout(c.timer);
    c.timer = setTimeout(function () { progHide(id); }, o.ttl || 90000);   // 兜底：卡住的卡片最长 90s 自动消失
    return c;
  }

  function progDone(o) {
    o = o || {};
    // v5.13 SIM-01/DEF-03：成功静默 —— 5 秒内完成的操作不弹卡片（toast 等显式反馈用 force:true）
    var c0 = cards[o.id];
    if (!o.force) {
      var el0 = (c0 && c0._t0) ? (Date.now() - c0._t0) : 0;
      if (!c0 || el0 < QUIET_MS) { if (c0) progHide(o.id); return c0 || null; }
    }
    var c = progShow({ id: o.id, title: o.title, stage: o.stage, msg: o.msg, pct: 100, retry: o.retry, force: true });
    c.wrap.className = 'wxh-card wxh-card-done';
    c.bar.style.width = '100%';
    clearTimeout(c.timer);
    c.timer = setTimeout(function () { progHide(c.id); }, o.ttl || 2600);
    return c;
  }

  function progFail(o) {
    o = o || {};
    var c = progShow({ id: o.id, title: o.title, stage: o.stage || '失败', msg: o.msg, pct: o.pct, retry: o.retry, force: true });
    // 返工 P3：fail 卡的「重试」由本次 fail 显式接管，不沿用同 id 旧动作（防误指）
    c.retryFn = o.retry || null;
    c.wrap.className = 'wxh-card wxh-card-fail';
    if (c.retryFn) c.row.style.display = 'flex';
    clearTimeout(c.timer);
    c.timer = setTimeout(function () { progHide(c.id); }, o.ttl || 12000);
    return c;
  }

  function progHide(id) {
    var c = cards[id];
    if (!c) return;
    if (c._showTimer) { clearTimeout(c._showTimer); c._showTimer = null; }
    c.wrap.style.display = 'none';
    c.bar.style.width = '0%';
    c._t0 = 0;
    c._shown = false;
  }

  window.__wxProg = { show: progShow, update: progShow, done: progDone, fail: progFail, hide: progHide };

  // ==================== 通用请求 ====================
  function apiGet(p, ms) {
    var opt = { cache: 'no-store' };
    if (ms && typeof AbortController === 'function') {
      var ac = new AbortController();
      opt.signal = ac.signal;
      setTimeout(function () { try { ac.abort(); } catch (_) {} }, ms);
    }
    return apiFetch(p, opt).then(function (r) { return r.json(); });
  }
  function apiPost(p) { return apiFetch(p, { method: 'POST' }).then(function (r) { return r.json(); }); }

  function toast(msg) { progDone({ id: 'ui', title: '微信助手', stage: msg, ttl: 2200, force: true }); }

  // ==================== 1.5 客户端桥 window.fnosWechat（v5.4 返工：P0/P1 对接） ====================
  // 有桥（飞牛客户端 Electron）时：订阅 wechat:xfers 进度（粘贴/上传/送入/另存为）、
  // 本机中转目录读写、打开/定位/另存为、drag-out 拖拽；
  // 无桥（纯浏览器）时全部静默降级：保留 HTTP 轮询、「下载」按钮，无拖拽提示。
  var localRelayDir = '', xferWired = false;
  var pXferTs = 0;   // v5.9（N1）：最近一次收到 wechat:xfers kind:'pick' 的时间（说明桥已接手本次 pick）

  function wxApi() {
    try { return (window.fnosWechat && typeof window.fnosWechat === 'object') ? window.fnosWechat : null; } catch (_) { return null; }
  }
  function canDragOut() {
    var api = wxApi();
    return !!(api && typeof api.startDrag === 'function');
  }

  // 拖拽中半透明反馈：原生 startDrag 接管后页面收不到 dragend，用 mouseup/失焦/超时兜底恢复
  function dragVisOn(elm) {
    try { elm.classList.add('wxh-dragging'); } catch (_) {}
    setTimeout(function () { dragVisOff(elm); }, 15000);
  }
  function dragVisOff(elm) {
    try { elm.classList.remove('wxh-dragging'); } catch (_) {}
  }
  window.addEventListener('mouseup', function () {
    try {
      var ls = document.querySelectorAll('.wxh-dragging');
      for (var i = 0; i < ls.length; i++) dragVisOff(ls[i]);
    } catch (_) {}
  }, true);
  window.addEventListener('blur', function () {
    try {
      var ls = document.querySelectorAll('.wxh-dragging');
      for (var i = 0; i < ls.length; i++) dragVisOff(ls[i]);
    } catch (_) {}
  }, true);

  function safeNm(name) {
    return String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_');
  }
  function joinPath(dir, name) {
    dir = String(dir || '').replace(/[\\/]+$/, '');
    return dir + ((dir.indexOf('\\') >= 0 || /^[A-Za-z]:/.test(dir)) ? '\\' : '/') + name;
  }
  function itemIsIn(it) {
    var k = String((it && it.kind) || '').toLowerCase();
    return (k === 'in' || k === 'recv' || k === 'handoff' || k === 'down' || String((it && it.src) || '') === 'wechat');
  }
  /** 本机路径（Windows/客户端侧）候选：
      ① 记录自带 path 且像本机路径（盘符/UNC/在本机中转目录下）；
      ② 微信→本机的条目落在「本机中转目录\<文件名>」（handoff 落盘位置，默认 下载\微信助手）。
      都拿不到 → 空串，调用方降级走 HTTP。 */
  function localPathOf(it) {
    if (!it) return '';
    var p = String(it.path || '');
    if (p && (/^[A-Za-z]:[\\/]/.test(p) || /^\\\\/.test(p) ||
      (localRelayDir && p.indexOf(String(localRelayDir).replace(/[\\/]+$/, '')) === 0))) return p;
    var nm = safeNm(it.name);
    if (localRelayDir && nm && itemIsIn(it)) return joinPath(localRelayDir, nm);
    return '';
  }
  function localDirLabel() {
    return localRelayDir || '下载\\微信助手';
  }

  /** v5.7（小欧 / FR-F3 / AC-37）：失败卡「原因 + 下一步建议」一行化 */
  function hintLine(d) {
    var err = String((d && (d.err || d.reason)) || '未知原因');
    var hint = String((d && d.hint) || '');
    return hint ? (err + ' → ' + hint) : err;
  }
  function retryPaste() {
    var api = wxApi();
    if (api && api.paste) { try { Promise.resolve(api.paste()).catch(function () {}); } catch (_) {} }
    else toast('请在飞牛客户端里重试');
  }

  /** wechat:xfers 事件 → __wxProg 卡片（P0-1：paste/upload/send/saveAs 全映射）
      v5.7（小欧）：补 T186 点名的 download / clipIn / synced / open 分支（FR-F5：状态变化 UI 可见） */
  // v5.12.21（用户 14:49「进度条要跟操作同步、停留时间不能过长」）：
  //   上传完成后的「正在送入微信…」阶段改为每 600ms 读侧车 /api/send/job 的 msg，把
  //   「正在打开发送文件对话框 → 正在填入路径 → 文件已挂到输入框」真实阶段显示出来（跟操作同步）；
  //   挂进输入框（send/sent）＝ 操作完成 → 立刻切成功卡，2.2s 后收卡（不再挂 2 分钟等「微信上传」）。
  var sjTimer = null;
  function stopSendWatch() { if (sjTimer) { clearInterval(sjTimer); sjTimer = null; } }
  function watchSendJob(name, cid, retry) {
    stopSendWatch();
    var t0 = Date.now();
    var lastStg = '';
    sjTimer = setInterval(function () {
      if (Date.now() - t0 > 120000) { stopSendWatch(); return; }
      apiGet('/api/send/job', 4000).then(function (j) {
        var job = (j && j.job) || {};
        var st = String(job.stage || '');
        if (name && job.name && job.name !== name) return;
        if (st === 'done' && job.ok) { sendDoneCard(cid, name); return; }   // v5.12.26：完成即收卡
        if (st === 'fail') { stopSendWatch(); progFail({ id: cid, title: '发送到微信', stage: '发送失败', msg: String(job.msg || '未知原因'), retry: retry, ttl: 8000 }); return; }
        if (!st || st === 'idle') return;
        var stg = String(job.msg || '正在送入微信…');
        if (job.pct != null) stg += ' ' + job.pct + '%';
        if (stg === lastStg) return;
        lastStg = stg;
        progShow({ id: cid, title: '发送到微信', stage: stg, pct: 100, msg: name, retry: retry, ttl: 5000 });
      }).catch(function () {});
    }, 600);
  }
  function sendDoneCard(cid, name) {
    stopSendWatch();
    progDone({ id: cid, title: '发送到微信', stage: '已放入输入框，按回车发送 ✓',
      msg: (name || '') + ' · 微信里按回车或点「发送」', ttl: 2200 });
  }

  function xferEvent(d) {
    if (!d || typeof d !== 'object') return;
    var kind = String(d.kind || '').toLowerCase();
    var name = String(d.name || '');
    var ph = String(d.phase || '').toLowerCase();
    var pct = clampPct(d.pct == null ? 0 : d.pct);
    if (kind === 'paste') {
      if (ph === 'failed' || ph === 'error') {
        progFail({ id: 'paste', title: '剪贴板', stage: (name || '内容') + '粘贴失败', msg: hintLine(d), retry: retryPaste, ttl: 15000 });
        return;
      }
      if (ph && ph !== 'pasted') {
        progShow({ id: 'paste', title: '剪贴板', stage: '正在送入微信…', pct: 20, msg: name, ttl: 12000 });
        return;
      }
      if (name === '文字' || !name) {
        progDone({ id: 'paste', title: '剪贴板', stage: '文字已粘贴到输入框 ✓', ttl: 2600 });
        return;
      }
      var isImg = /\.(png|jpe?g|gif|bmp|webp)$/i.test(name);
      progDone({ id: 'paste-m', title: isImg ? '粘贴图片' : '粘贴文件',
        stage: '已放入输入框，按回车发送 ✓', msg: name + (d.size ? ' · ' + fmtSize(d.size) : ''), ttl: 9000 });
      return;
    }
    if (kind === 'pick') {
      // v5.9（N1）：桥已接手本次 pick（pickTick 据此不再走网页兜底）
      pXferTs = Date.now();
      // v5.8（D4）：客户端收到侧车 /api/pick → 弹本机原生文件框（wechat-bridge.pollPickFile）
      if (ph === 'dialog') {
        progShow({ id: 'pick', title: '发送文件到微信', stage: '请在本机选择要发送的文件…', pct: 5, msg: '', ttl: 30000 });
        return;
      }
      if (ph === 'canceled') {
        progDone({ id: 'pick', title: '发送文件到微信', stage: '已取消选择文件', ttl: 2600 });
        return;
      }
      if (ph === 'selected') {
        progDone({ id: 'pick', title: '发送文件到微信', stage: '已选择 ' + (Number(d.count) || 1) + ' 个文件，正在上传…', msg: name, ttl: 1500 });
        return;
      }
      if (ph === 'failed' || ph === 'error') {
        progFail({ id: 'pick', title: '发送文件到微信', stage: '选择文件失败', msg: hintLine(d), ttl: 15000 });
        return;
      }
      progShow({ id: 'pick', title: '发送文件到微信', stage: '正在处理选择的文件…', pct: pct, msg: name, ttl: 15000 });
      return;
    }
    if (kind === 'upload') {
      var tag = (Number(d.count) > 1 && d.index) ? ('（' + d.index + '/' + d.count + '）') : '';
      if (ph === 'failed') {
        stopSendWatch();
        progFail({ id: 'xf-up', title: '发送到微信', stage: '上传失败', msg: hintLine(d) + tag, retry: bridgeRetry, ttl: 15000 });
        return;
      }
      var lastOne = (d.index != null && d.count != null && Number(d.index) >= Number(d.count));
      progShow({ id: 'xf-up', title: '发送到微信',
        stage: (ph === 'uploaded' && lastOne) ? '正在送入微信…' : ('正在上传到 NAS ' + pct + '%'),
        pct: pct, msg: name + tag, retry: bridgeRetry, ttl: Number(d.ttl) || 12000 });
      if (ph === 'uploaded' && lastOne) watchSendJob(name, 'xf-up', bridgeRetry);
      return;
    }
    if (kind === 'send') {
      if (ph === 'failed') {
        stopSendWatch();
        progFail({ id: 'xf-up', title: '发送到微信', stage: '发送失败', msg: hintLine(d), retry: bridgeRetry, ttl: 15000 });
        return;
      }
      // v5.12.21：挂进输入框＝操作完成 → 成功卡 2.2s 收掉（不再等微信自身的上传进度）
      sendDoneCard('xf-up', name);
      return;
    }
    if (kind === 'saveas') {
      var sid = 'xf-' + String(d.id || 'save');
      if (ph === 'dialog') {
        progShow({ id: sid, title: '另存为', stage: '请选择保存位置…', pct: 0, msg: name });
        return;
      }
      if (ph === 'canceled') {
        progDone({ id: sid, title: '另存为', stage: '已取消另存为', ttl: 2200 });
        return;
      }
      if (ph === 'failed' || ph === 'error' || d.err) {
        progFail({ id: sid, title: '另存为', stage: '保存失败', msg: hintLine(d), ttl: 15000 });
        return;
      }
      if (d.finished || (d.pct != null && Number(d.pct) >= 100)) {
        progDone({ id: sid, title: '另存为', stage: '已保存 ✓', msg: name, ttl: 2600 });
        return;
      }
      var sub = (d.done != null && d.total) ? (fmtSize(d.done) + ' / ' + fmtSize(d.total)) : name;
      progShow({ id: sid, title: '另存为', stage: '正在复制到本机 ' + pct + '%', pct: pct, msg: sub });
      return;
    }
    // ---- v5.7（小欧）：download / clipIn / open / synced 映射（T186 未决项 / FR-F5） ----
    if (kind === 'download') {
      // via: handoff（微信→本机收件）| export（另存为导出）| bubble（图片/视频取原文件）| dragout（拖出）| clip（剪贴板文件落盘）
      var via = String(d.via || '');
      var viaTxt = via === 'handoff' ? '收到文件' : via === 'export' ? '另存为导出' : via === 'bubble' ? '取图片/视频' : via === 'dragout' ? '拖出到本机' : via === 'clip' ? '剪贴板文件落盘' : '接收文件';
      var did = 'xf-dl-' + via + '-' + (d.name || '');
      if (ph === 'failed' || ph === 'error') {
        progFail({ id: did, title: viaTxt, stage: '接收失败', msg: hintLine(d), ttl: 15000 });
        return;
      }
      if (ph === 'done' || d.finished) {
        var doneTxt = via === 'export' ? '已导出，正在打开另存为…'
          : via === 'bubble' ? '已从微信取到原文件 ✓'
          : via === 'dragout' ? '已取到文件，拖到桌面即可 ✓'
          : via === 'clip' ? '已落到本机剪贴板文件目录 ✓'
          : '已落到本机中转目录 ✓';
        progDone({ id: did, title: viaTxt, stage: doneTxt, msg: (name || '') + (d.total ? ' · ' + fmtSize(d.total) : ''), ttl: 4500 });
        return;
      }
      progShow({ id: did, title: viaTxt, stage: '正在下载 ' + pct + '%', pct: pct, msg: (name || '') + ((d.done != null && d.total) ? (' · ' + fmtSize(d.done) + ' / ' + fmtSize(d.total)) : '') });
      return;
    }
    if (kind === 'clipin') {
      // 微信→本机剪贴板同步（含重试 apply-failed / 放弃 give-up / 降级 legacy）
      if (ph === 'give-up') {
        progFail({ id: 'clip-in', title: '剪贴板同步', stage: '已放弃这条内容', msg: hintLine(d), ttl: 15000 });
        return;
      }
      if (ph === 'apply-failed') {
        progShow({ id: 'clip-in', title: '剪贴板同步', stage: '写入失败，正在自动重试…', msg: hintLine(d), pct: 50 });
        return;
      }
      if (ph === 'failed' || ph === 'error') {
        progFail({ id: 'clip-in', title: '剪贴板同步', stage: '同步失败', msg: hintLine(d), ttl: 15000 });
        return;
      }
      if (ph === 'done' || d.finished) {
        var subTxt = String(d.sub || d.kind2 || '');
        progDone({ id: 'clip-in', title: '剪贴板同步', stage: '已同步到本机剪贴板 ✓ 任意位置 Ctrl+V 可粘贴',
          msg: (name || subTxt) + (d.bytes ? ' · ' + fmtSize(d.bytes) : ''), ttl: 4200 });
        return;
      }
      progShow({ id: 'clip-in', title: '剪贴板同步', stage: '正在同步到本机…', pct: pct, msg: name });
      return;
    }
    if (kind === 'open') {
      var oid = 'xf-open-' + (name || '');
      if (ph === 'failed' || ph === 'error') {
        progFail({ id: oid, title: '打开文件', stage: '打开失败', msg: hintLine(d), ttl: 15000 });
        return;
      }
      if (ph === 'done' || d.finished) {
        progDone({ id: oid, title: '打开文件', stage: '已用本机关联程序打开 ✓', msg: name, ttl: 3000 });
        return;
      }
      progShow({ id: oid, title: '打开文件', stage: '正在打开…', pct: 30, msg: name });
      return;
    }
    // broadcastSynced 的事件 kind 会被内容类型（text/image/file）覆盖，d.finished + phase done 时识别为同步完成
    if ((kind === 'text' || kind === 'image' || kind === 'file') && d.finished && (ph === 'done' || !ph)) {
      progDone({ id: 'clip-in', title: '剪贴板同步', stage: '已同步到本机剪贴板 ✓ 任意位置 Ctrl+V 可粘贴',
        msg: (name || '') + (d.size ? ' · ' + fmtSize(d.size) : '') + (d.partial ? '（文件已落盘，但系统剪贴板写入失败，可在中转目录手动拖出）' : ''), ttl: 4200 });
      return;
    }
    // 其它事件不打扰用户
  }
  function bridgeRetry() {
    progShow({ id: 'ui', title: '微信助手', stage: '请重新发起：点微信里的「发送文件」或再按一次 Ctrl+V', ttl: 3200 });
  }
  window.__fnosOnXfers = xferEvent;   // 自测钩子（与 __fnosOnPaste 同风格）

  // ==================== 拖拽蒙层（原有） ====================
  function build() {
    if (overlay) return;
    overlay = el('div', 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;' +
      'display:none;align-items:center;justify-content:center;background:rgba(20,22,26,.55);' +
      'backdrop-filter:blur(2px);transition:opacity .12s');
    var box = el('div', 'border:2px dashed #6ecf9a;border-radius:14px;padding:28px 40px;color:#dff5e8;' +
      'font:15px/1.6 system-ui,"Microsoft YaHei",sans-serif;background:rgba(16,20,24,.72);text-align:center');
    box.appendChild(el('div', 'font-size:17px;font-weight:600;margin-bottom:6px', '松手，发送到微信'));
    box.appendChild(el('div', 'opacity:.75', '文件会先传到 NAS，再挂进当前会话；发送由你按回车确认'));
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function names(e) {
    try {
      var fs = Array.prototype.slice.call((e.dataTransfer && e.dataTransfer.files) || []);
      return fs.map(function (f) { return f.name; });
    } catch (_) { return []; }
  }

  // ---------- 拖拽上传（客户端优先，2.5s 无进度则页面自传）----------
  function retryActive() {
    if (!active) return;
    active.selfUploaded = false;
    active.failed = false;
    progShow({ id: 'drop', title: '发送到微信', stage: '已开始，正在上传到 NAS…', pct: 3, msg: active.name, retry: retryActive });
    poll(active.name, Date.now());
  }

  function poll(name, t0) {
    var missed = 0;
    var stagedShown = false;   // v5.11.2：staged 卡只发一次（每 500ms 重发会把 10 分钟兜底无限顺延）
    clearInterval(timer);
    timer = setInterval(function () {
      apiGet('/api/send/job').then(function (j) {
        var job = (j && j.job) || {};
        var fresh = (job.ts || 0) * 1000 >= t0 - 500;
        if (!fresh) {
          missed++;
          if (missed >= 5 && active && !active.selfUploaded && !xferWired) { doSelfUpload(active); }
          return;
        }
        missed = 0;
        var jstep = String(job.step || '');
        if (job.stage === 'upload') {
          // v5.10.2：微信自己在上传 —— 进度跟它走
          progShow({ id: 'drop', title: '发送到微信', stage: job.msg || ('微信正在上传 ' + (job.pct || 0) + '%'),
            pct: 60 + (job.pct || 0) * 0.4, msg: job.name || name, retry: retryActive, ttl: 600000 });
        } else if (job.stage === 'done' && job.ok) {
          var staged = jstep.indexOf('staged') === 0;
          if (staged) {
            // v5.10.2：挂进输入框不是终点 —— 继续轮询，等用户回车后跟「正在上传 NN%」
            if (!stagedShown) {
              stagedShown = true;
              progShow({ id: 'drop', title: '发送到微信', stage: '已放入输入框，按回车发送 ✓', pct: 100,
                msg: (job.name || name) + ' · 微信里按回车或点「发送」', retry: retryActive, ttl: 120000 });
            }
          } else {
            progDone({ id: 'drop', title: '发送到微信', stage: job.msg || '已发送 ✓',
              msg: job.name || name, ttl: jstep.indexOf('wx upload') === 0 ? 3500 : 2600 });
            clearInterval(timer); active = null;
          }
        } else if (job.stage === 'fail') {
          progFail({ id: 'drop', title: '发送到微信', stage: '发送失败', msg: job.msg || '未知原因', retry: retryActive });
          clearInterval(timer); if (active) active.failed = true;
        } else {
          progShow({ id: 'drop', title: '发送到微信', stage: job.msg || '正在发送…', pct: job.pct || 10, msg: job.name || name, retry: retryActive });
        }
      }).catch(function () {
        missed++;
        if (missed === 3) { progShow({ id: 'drop', title: '发送到微信', stage: '连不上本地服务，将尝试直接从页面发送', pct: 10, msg: name, retry: retryActive }); }
        if (missed >= 5 && active && !active.selfUploaded && !xferWired) { doSelfUpload(active); }
      });
    }, 500);
    setTimeout(function () { clearInterval(timer); }, 1800000);   // v5.10.2：挂上后要跟完微信自己上传（≤30 分钟）
  }

  function doSelfUpload(st) {
    if (!st || st.selfUploaded) return;
    st.selfUploaded = true;
    var fd = new FormData();
    fd.append('file', st.file, st.file.name);
    progShow({ id: 'drop', title: '发送到微信', stage: '正在上传到 NAS 0%', pct: 5,
      msg: st.file.name + ' · ' + fmtSize(st.file.size), retry: retryActive });
    var xhr = new XMLHttpRequest();
    xhr.open('POST', API + '/api/upload?path=/', true);
    xhr.upload.onprogress = function (e) {
      if (e.lengthComputable) {
        progShow({ id: 'drop', stage: '正在上传到 NAS ' + Math.round(e.loaded * 100 / e.total) + '%', pct: 5 + e.loaded * 45 / e.total });
      }
    };
    xhr.onload = function () {
      var j = {}; try { j = JSON.parse(xhr.responseText); } catch (_) {}
      if (!j.ok) { progFail({ id: 'drop', title: '发送到微信', stage: '上传失败', msg: (j.reason || ('HTTP ' + xhr.status)), retry: retryActive }); return; }
      progShow({ id: 'drop', stage: '正在送入微信…', pct: 55, msg: st.file.name, retry: retryActive });
      watchSendJob(st.file.name, 'drop', retryActive);
      fetch(API + '/api/send?name=' + encodeURIComponent(j.name), { method: 'POST' }).then(function (r) { return r.json(); })
        .then(function (r) {
          if (r && r.ok) {
            var job = r.job || {};
            sendDoneCard('drop', st.file.name);
            active = null;
          } else {
            stopSendWatch();
            progFail({ id: 'drop', title: '发送到微信', stage: '发送失败', msg: (r && r.reason) || '', retry: retryActive });
          }
        })
        .catch(function () { progFail({ id: 'drop', title: '发送到微信', stage: '发送失败', msg: '本地服务无响应', retry: retryActive }); });
    };
    xhr.onerror = function () { progFail({ id: 'drop', title: '发送到微信', stage: '上传失败', msg: '无法连接 NAS（可能证书未信任）', retry: retryActive }); };
    xhr.send(fd);
  }

  // ---------- 微信里点「发送文件」→ 弹本机资源管理器 ----------
  var pcard = null, pin = null, pbusy = false, pshown = 0, plastPending = false;
  // v5.9（N1）：有桥时先等桥接手，超时仍 pending 且桥没接手 → 网页 input 兜底（旧客户端/桥未建立）
  var pWaitSince = 0, pFallbackShown = false, pFallbackOpen = false;
  var PICK_FALLBACK_MS = 2500;
  var ptitle = null, pdesc = null;
  var PICK_TITLE = '微信正在发送文件';
  var PICK_DESC = '选择电脑上的文件，会自动传到 NAS 并挂进当前会话';

  function buildPick() {
    if (pcard) return;
    pcard = el('div', 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483002;' +
      'min-width:340px;max-width:min(560px,88vw);background:rgba(24,27,32,.96);color:#e8eaed;' +
      'border:1px solid rgba(110,207,154,.5);border-radius:12px;padding:14px 16px;display:none;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.5);font:13px/1.6 system-ui,"Microsoft YaHei",sans-serif');
    ptitle = el('div', 'font-weight:600;margin-bottom:4px', PICK_TITLE);
    pdesc = el('div', 'opacity:.75;margin-bottom:10px', PICK_DESC);
    pcard.appendChild(ptitle);
    pcard.appendChild(pdesc);
    var row = el('div', 'display:flex;gap:8px;justify-content:flex-end', '');
    var b2 = el('button', 'background:rgba(255,255,255,.1);color:#cfd3d8;border:0;border-radius:8px;padding:7px 14px;cursor:pointer', '用微信里的对话框');
    var b1 = el('button', 'background:linear-gradient(90deg,#4ea1ff,#6ecf9a);color:#06231a;border:0;border-radius:8px;padding:7px 14px;font-weight:600;cursor:pointer', '选择电脑上的文件');
    b1.onclick = function () { openPicker(); };
    b2.onclick = function () { hidePick(); progDone({ id: 'pick', title: '发送到微信', stage: '已切回微信里的对话框', ttl: 2600 }); };
    row.appendChild(b2); row.appendChild(b1);
    pcard.appendChild(row);
    document.body.appendChild(pcard);
    pin = el('input', 'display:none', '');
    pin.type = 'file';
    pin.multiple = true;
    pin.onchange = function () {
      var fs2 = Array.prototype.slice.call(pin.files || []);
      pin.value = '';
      if (fs2.length) { handlePick(fs2); return; }
      hidePick();
      progDone({ id: 'pick', title: '发送到微信', stage: '已取消选择文件', ttl: 2600 });
    };
    // v5.8（D8）：用户在本机文件框点「取消」时 change 不触发，浏览器会发 cancel 事件 → 也要有回执
    try {
      pin.addEventListener('cancel', function () {
        pin.value = '';
        hidePick();
        progDone({ id: 'pick', title: '发送到微信', stage: '已取消选择文件', ttl: 2600 });
      });
    } catch (_) {}
    document.body.appendChild(pin);
  }

  function openPicker() { buildPick(); pin.click(); }
  function showPick() { buildPick(); ptitle.textContent = PICK_TITLE; pdesc.textContent = PICK_DESC; pcard.style.display = 'block'; pshown = Date.now(); }
  function showPickHint(title, desc) { buildPick(); ptitle.textContent = title; pdesc.textContent = desc; pcard.style.display = 'block'; pshown = Date.now(); }
  function hidePick() { if (pcard) pcard.style.display = 'none'; pFallbackOpen = false; }

  function handlePick(files) {
    hidePick();
    pbusy = true;
    apiPost('/api/pick/cancel').catch(function () {}).then(function () { uploadQueue(files, 0); });
    return files.length;
  }

  function uploadQueue(files, i) {
    if (i >= files.length) { pbusy = false; return; }
    var f = files[i];
    var tag = files.length > 1 ? '（' + (i + 1) + '/' + files.length + '）' : '';
    var retry = function () { uploadQueue(files, i); };
    var fd = new FormData();
    fd.append('file', f, f.name);
    progShow({ id: 'pickq', title: '发送到微信', stage: '正在上传到 NAS 0%', pct: 4, msg: f.name + tag, retry: retry });
    var xhr = new XMLHttpRequest();
    xhr.open('POST', API + '/api/upload?path=/', true);
    xhr.upload.onprogress = function (e) {
      if (e.lengthComputable) {
        progShow({ id: 'pickq', stage: '正在上传到 NAS ' + Math.round(e.loaded * 100 / e.total) + '%', pct: 4 + e.loaded * 40 / e.total, msg: f.name + tag, retry: retry });
      }
    };
    xhr.onload = function () {
      var j = {};
      try { j = JSON.parse(xhr.responseText); } catch (_) {}
      if (!j.ok) {
        progFail({ id: 'pickq', title: '发送到微信', stage: '上传失败', msg: (j.reason || ('HTTP ' + xhr.status)) + tag, retry: retry });
        pbusy = false; return;
      }
      sendOne(j.name, tag, retry, function () { uploadQueue(files, i + 1); });
    };
    xhr.onerror = function () {
      // v5.8（小欧 / D5）：网络级失败切换候选端口（6082↔6084），点「重试」走新基址
      // v5.9（小欧 / N1）：apiAdvance 取模轮转，主端口恢复后可回切
      try { apiAdvance(); } catch (_) {}
      progFail({ id: 'pickq', title: '发送到微信', stage: '上传失败', msg: '无法连接 NAS（证书未信任？可点重试换端口 ' + API + '）' + tag, retry: retry });
      pbusy = false;
    };
    xhr.send(fd);
  }

  function sendOne(name, tag, retry, done) {
    progShow({ id: 'pickq', stage: '正在送入微信…', pct: 55, msg: name + (tag || ''), retry: retry });
    watchSendJob(name, 'pickq', retry);
    apiPost('/api/send?name=' + encodeURIComponent(name)).catch(function () {
      return { ok: false, reason: '本地服务无响应' };
    }).then(function (r) {
      if (r && r.ok && r.job && r.job.stage === 'done') {
        sendDoneCard('pickq', name);
      } else {
        stopSendWatch();
        progFail({ id: 'pickq', title: '发送到微信', stage: '发送失败',
          msg: (r && (r.reason || (r.job && r.job.msg))) || '未知原因', retry: retry });
      }
      setTimeout(done, 500);
    });
  }

  // v5.9（N1）：修 v5.8 D1 的回归 —— 以前 xferWired 为 true 时直接 return，
  // 但客户端 pollPickFile 只有桥成功建立后才轮询；旧客户端(≤5.4.56)+新 webroot、
  // 或桥未建立（discover 失败 / 容器没起 / wechatAssist===false）时「发送文件」完全没本机文件框。
  // 现在始终轮询 /api/pick：有桥时先给桥 PICK_FALLBACK_MS 接手（收到 kind:'pick' 事件或 pending 被桥清掉），
  // 超时仍 pending 且桥没接手 → 网页 input 兜底 + 明确提示（同时清掉 pending 防重复弹框）。
  function pickTick() {
    if (pbusy) return;
    apiGet('/api/pick').then(function (r) {
      var pending = !!(r && r.pending);
      if (!pending) {
        // 兜底卡已弹时 pending 是被我们自己 /api/pick/cancel 清掉的，不能顺手把卡藏掉（等用户选/取消）
        if (plastPending && !pFallbackOpen && Date.now() - pshown > 1500) hidePick();
        plastPending = false;
        pWaitSince = 0;
        pFallbackShown = false;
        return;
      }
      if (!plastPending) {
        plastPending = true;
        pWaitSince = Date.now();
        pFallbackShown = false;
        if (!xferWired) {
          // 无桥（纯浏览器）沿用原行为：立刻弹网页选择框
          showPick();
          try { pin.click(); } catch (_) {}   // 用户刚点过微信按钮，通常还在激活窗口内，能直接弹系统框
        }
        return;
      }
      if (!xferWired || pFallbackShown) return;
      if (pXferTs >= pWaitSince) return;                 // 桥已发过 pick 事件 → 交给桥
      if (Date.now() - pWaitSince < PICK_FALLBACK_MS) return;
      // 兜底：桥没接手（未建立/旧客户端没有 pollPickFile）→ 网页 input + 明确提示
      pFallbackShown = true;
      pFallbackOpen = true;
      showPickHint('微信正在发送文件（本机对接桥未就绪，已改用网页选择）',
        '点「选择电脑上的文件」选好后会自动上传到 NAS 并送入微信；若客户端已打开微信窗口，稍后也会自动弹出系统文件框。');
      try { pin.click(); } catch (_) {}
      apiPost('/api/pick/cancel').catch(function () {});   // 清 pending + 关掉远端对话框，避免重复弹框
    }).catch(function () {});
  }

  // ---------- 外部发起的任务（客户端 preload 读到剪贴板文件后直接 drop / 粘贴）也要出进度条 ----------
  var EXT = { ts: 0, done: 0 };
  function extTick() {
    if (xferWired) return;   // 返工 P0-1：有桥时由 wechat:xfers 直接出卡，HTTP 轮询仅作无桥兜底，避免双卡片
    if ((active && !active.failed) || pbusy) return;
    apiGet('/api/send/job').then(function (j) {
      var job = (j && j.job) || {};
      var ts = job.ts || 0;
      if (!ts || ts === EXT.done) return;
      var st = String(job.stage || '');
      if (st === 'idle' || st === 'pick') return;
      if (st === 'done' && job.ok) {
        var staged = String(job.step || '').indexOf('staged') === 0;
        EXT.done = ts;
        progDone({ id: 'ext', title: '发送到微信',
          stage: staged ? '已放入输入框，按回车发送 ✓' : (job.msg || '已发送 ✓'),
          msg: (job.name || '') + (staged ? ' · 微信里按回车或点「发送」' : ''),
          ttl: staged ? 9000 : 2600 });
      } else if (st === 'fail') {
        EXT.done = ts;
        progFail({ id: 'ext', title: '发送到微信', stage: '发送失败', msg: job.msg || '未知原因', retry: pasteRetry });
      } else {
        progShow({ id: 'ext', title: '发送到微信', stage: job.msg || '正在发送…', pct: job.pct || 10, msg: job.name || '', ttl: 10000 });
      }
    }).catch(function () {});
  }
  setInterval(extTick, 1200);
  // 返工 P2-1：pick 轮询 1.5s → 800ms。远端「发送文件」是外部事件，webroot 侧收不到推送，
  // 300ms 口径要真正达标需客户端把 pick 事件推给页面（属客户端范围），此处为已知限制（见 fix-ou.md）。
  setInterval(pickTick, 800);

  // ---------- 微信收到文件 → 侧车 /api/handoff → 客户端落 下载\微信助手：前端同步出通知卡 ----------
  var hoffSeen = {};
  var hoffState = {};   // id -> {name, landed}（drag-out：未落盘不可拖）
  function hookHoffDrag(c, id) {
    if (!c || typeof c.setDrag !== 'function' || !canDragOut()) return;
    c.setDrag(function () {
      var st = hoffState[id] || {};
      if (!st.landed) return { path: '', reason: '先等文件落到本机' };
      var p = localPathOf({ name: st.name, kind: 'in', src: 'wechat' });
      return p ? { path: p } : { path: '', reason: '先等文件落到本机' };
    });
  }
  function hoffTick() {
    apiGet('/api/handoff').then(function (r) {
      var items = (r && r.items) || [];
      var now = {};
      items.forEach(function (it) {
        var id = String(it.id != null ? it.id : it.name);
        now[id] = true;
        if (!hoffSeen[id]) {
          hoffSeen[id] = Date.now();
          hoffState[id] = { name: String(it.name || ''), landed: false };
          var c = progShow({ id: 'hoff-' + id, title: '微信收到文件',
            stage: '已收到「' + (it.name || '') + '」，正在存到本机…', pct: 30,
            msg: '将保存到 ' + localDirLabel() });
          hookHoffDrag(c, id);
        }
      });
      Object.keys(hoffSeen).forEach(function (id) {
        if (!now[id]) {
          delete hoffSeen[id];
          var st = hoffState[id] || (hoffState[id] = { name: '', landed: true });
          st.landed = true;
          var canDrag = canDragOut() && !!localRelayDir;
          var c2 = progDone({ id: 'hoff-' + id, title: '微信收到文件',
            stage: '已存到 ' + localDirLabel() + ' ✓',
            msg: canDrag ? '可直接拖到桌面 / 资源管理器' : '',
            ttl: canDrag ? 9000 : 2600 });
          hookHoffDrag(c2, id);
        }
      });
    }).catch(function () {});
  }
  setInterval(hoffTick, 2000);

  // ==================== 3. 剪贴板粘贴的前端反馈 ====================
  // 客户端 main 读完剪贴板后通过 executeJavaScript 调 window.__fnosOnPaste(kind, name, pct)；
  // 也可能只设置 window.__fnosPasteEvent = {kind, name, pct, ts} —— 两种写法都监听。
  // 降级：3 秒内没收到任何事件就什么都不做，绝不干扰正常输入。
  var lastPasteEv = 0;

  function pasteRetry() {
    if (typeof window.__fnosRetryPaste === 'function') {
      try { window.__fnosRetryPaste(); return; } catch (_) {}
    }
    progShow({ id: 'ext', title: '剪贴板', stage: '请再按一次 Ctrl+V 重试', ttl: 2600 });
  }

  window.__fnosOnPaste = function (kind, name, pct) {
    try {
      kind = String(kind || '').toLowerCase();
      name = String(name || '');
      if (kind === 'text' || kind === 'txt') {
        progDone({ id: 'paste', title: '剪贴板', stage: '文字已粘贴到输入框 ✓', ttl: 2600 });
        return true;
      }
      var isImg = (kind === 'image' || kind === 'img' || kind === 'png');
      progShow({
        id: 'ext', title: isImg ? '粘贴图片' : '粘贴文件',
        stage: '已从剪贴板读取' + (name ? '「' + name + '」' : '') + '，正在送入微信…',
        pct: (pct == null ? 15 : pct), msg: name, retry: pasteRetry
      });
      return true;
    } catch (_) { return false; }
  };

  setInterval(function () {
    try {
      var ev = window.__fnosPasteEvent;
      if (!ev || typeof ev !== 'object') return;
      var ts = Number(ev.ts) || Number(ev.seq) || 0;
      if (ts && ts !== lastPasteEv) {
        lastPasteEv = ts;
        window.__fnosOnPaste(ev.kind, ev.name, ev.pct);
      }
    } catch (_) {}
  }, 500);

  // ==================== 2. 微信助手面板（网页内） ====================
  var hBtn = null, hPanel = null, hOpen = false, hTab = 'history', hTimer = null;
  var msgWarn = null;   // v5.13 FR-N09：事件源断开的提示条
  var histBox = null, histEmpty = null, cfgIn = null, cfgStatus = null, cfgHost = null;
  var opBox = null, opEmpty = null;
  var clStat = null, clEnter = null, clExit = null;
  // v5.12.7（2026-12-26 用户 m02478）：关掉「本机文件 / 本机关联程序打开」整套入口（隐藏 UI；要恢复改成 true）
  var LOCAL_FILES_UI = false;
  // v5.13（减法需求书 v2.0 · 第一批 HIDE/DEF/SIM）：
  //  HIDE-03：<1s 的操作不显示进度条（首次显示延迟 PROG_DELAY_MS）；SIM-01/DEF-03：成功静默（<QUIET_MS 完成不弹卡片）
  //  HIDE-02：日志/调试入口只在诊断模式显示（连点版本号 5 次）
  var PAGE_VERSION = '5.12.26';
  var QUIET_MS = 5000;
  var PROG_DELAY_MS = 300;
  var DIAG_KEY = 'wxh-diag';
  function diagOn() { try { return localStorage.getItem(DIAG_KEY) === '1'; } catch (_) { return false; } }
  function setDiag(on) { try { if (on) localStorage.setItem(DIAG_KEY, '1'); else localStorage.removeItem(DIAG_KEY); } catch (_) {} }
  var locBox = null, locEmpty = null, locDir = '';
  var cfgLocalIn = null, cfgLocalStatus = null;
  var TABS = {};

  // ---------- 悬浮球拖拽 + 位置记忆（用户 m16833：悬浮球压住发送按钮） ----------
  var FAB_KEY = 'wxh-fab-pos';
  function fabClamp(x, y) {
    var w = 48, h = 48;
    var maxX = Math.max(4, window.innerWidth - w - 4);
    var maxY = Math.max(4, window.innerHeight - h - 4);
    return { x: Math.min(Math.max(4, x), maxX), y: Math.min(Math.max(4, y), maxY) };
  }
  function fabApply(b, p) {
    if (!b || !p) return;
    b.style.left = p.x + 'px';
    b.style.top = p.y + 'px';
    b.style.right = 'auto';
    b.style.bottom = 'auto';
  }
  function fabDefault(ratio) {
    // 默认放在右侧偏上，避开右下角「发送」按钮区
    return fabClamp(window.innerWidth - 48 - 14, Math.round(window.innerHeight * (ratio == null ? 0.38 : ratio)));
  }
  function fabLoad(key, ratio) {
    var p = null;
    try {
      var raw = localStorage.getItem(key);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o.x === 'number' && typeof o.y === 'number') p = o;
      }
    } catch (_) {}
    var d = fabDefault(ratio);
    return fabClamp(p ? p.x : d.x, p ? p.y : d.y);
  }
  function fabSave(b, key) {
    if (!b) return;
    var r = b.getBoundingClientRect();
    try { localStorage.setItem(key, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (_) {}
  }
  function fabWireDrag(b, key, ratio, onClick) {
    if (!b) return;
    var dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0, pid = null;
    b.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      var r = b.getBoundingClientRect();
      dragging = true; moved = false; pid = e.pointerId;
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      try { b.setPointerCapture(pid); } catch (_) {}
      b.classList.add('wxh-fab-dragging');
    });
    b.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && (Math.abs(dx) + Math.abs(dy)) < 5) return;
      moved = true;
      fabApply(b, fabClamp(ox + dx, oy + dy));
      e.preventDefault();
    });
    function finish() {
      if (!dragging) return;
      dragging = false;
      b.classList.remove('wxh-fab-dragging');
      try { if (pid != null) b.releasePointerCapture(pid); } catch (_) {}
      pid = null;
      var wasMoved = moved;
      moved = false;
      if (wasMoved) fabSave(b, key);
      else if (onClick) onClick();
    }
    b.addEventListener('pointerup', finish);
    b.addEventListener('pointercancel', function () {
      dragging = false; moved = false;
      b.classList.remove('wxh-fab-dragging');
    });
    window.addEventListener('resize', function () {
      var r = b.getBoundingClientRect();
      fabApply(b, fabClamp(r.left, r.top));
    });
  }
  function buildHelper() {
    if (hPanel) return;

    // v5.10.10：悬浮球扁平化但醒目 —— 白色实心对话气泡 + 蓝色三点
    hBtn = el('div', '', '');
    hBtn.className = 'wxh-fab';
    hBtn.title = '微信助手';
    hBtn.setAttribute('aria-label', '微信助手');
    hBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="#fff"/>' +
      '<circle cx="8.6" cy="11.3" r="1.15" fill="#1677ff"/><circle cx="12" cy="11.3" r="1.15" fill="#1677ff"/><circle cx="15.4" cy="11.3" r="1.15" fill="#1677ff"/></svg>';
    // 拖拽由 fabWireDrag 处理：拖动=移动，单击=开合面板

    hPanel = el('div', '', '');
    hPanel.className = 'wxh-panel';

    var head = el('div', '', '');
    head.className = 'wxh-panel-head';
    var htitle = el('span', '', '微信助手');
    htitle.className = 'wxh-panel-title';
    var refresh = el('button', '', '⟳');
    refresh.className = 'wxh-iconbtn';
    refresh.title = '刷新';
    refresh.addEventListener('click', function () { loadHistory(); loadCfg(); toast('已刷新'); });
    var closeB = el('button', '', '✕');
    closeB.className = 'wxh-iconbtn';
    closeB.title = '关闭';
    closeB.addEventListener('click', toggleHelper);
    head.appendChild(htitle);
    // 版本号小字（v5.13.1：用户 12:14「将操作日志加回来」—— 诊断模式门控撤回，操作日志常显）
    var verEl = el('span', 'font-size:11px;color:#8a97a6;margin-left:6px;user-select:none', 'v' + PAGE_VERSION);
    head.appendChild(verEl);
    head.appendChild(el('span', 'flex:1', ''));
    head.appendChild(refresh);
    head.appendChild(closeB);
    hPanel.appendChild(head);

    var tabs = el('div', '', '');
    tabs.className = 'wxh-tabs';
    function mkTab(key, label) {
      var b = el('button', '', label);
      b.className = 'wxh-tab';
      b.addEventListener('click', function () { switchTab(key); });
      TABS[key] = b;
      tabs.appendChild(b);
    }
    mkTab('history', '传输历史');
    mkTab('settings', '中转设置');
    mkTab('oplog', '操作日志');
    mkTab('chatlog', '聊天记录');
    hPanel.appendChild(tabs);
    // v5.13 FR-N09：事件源（atspi 新消息监听）断开时面板显示「消息提示不可用」
    msgWarn = el('div', '', '消息提示不可用（新消息提示通道断开）');
    msgWarn.className = 'wxh-empty wxh-empty-hint';
    msgWarn.style.color = '#ffb020';
    msgWarn.style.display = 'none';
    hPanel.appendChild(msgWarn);
    (function wxMsgWatchTick() {
      apiFetch('/api/msgwatch?wait=0').then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) return;
        if (msgWarn) msgWarn.style.display = (j.watch === false) ? 'block' : 'none';
      }).catch(function () {});
      setTimeout(wxMsgWatchTick, 30000);
    })();

    var body = el('div', '', '');
    body.className = 'wxh-panel-body';

    var histWrap = el('div', '', '');
    histWrap.id = 'wxh-tab-history';
    histBox = el('div', '', '');
    histBox.className = 'wxh-list';
    histEmpty = el('div', '', '暂无传输记录');
    histEmpty.className = 'wxh-empty';
    var histHint = el('div', '', canDragOut()
      ? '文件发送 / 接收后会出现在这里，可直接拖到桌面 / 资源管理器，也支持复制路径与下载'
      : '文件发送 / 接收后会出现在这里，支持复制路径与下载');
    histHint.className = 'wxh-empty wxh-empty-hint';
    // ---- v5.4.6：本机文件（中转目录已落盘）——可直接拖到桌面 / 双击打开 / 右键本机菜单 ----
    var locLabel = el('div', '', '本机文件（已经在你电脑里了）：直接拖到桌面或资源管理器，双击打开，右键出本机菜单');
    locLabel.className = 'wxh-label';
    locBox = el('div', '', '');
    locBox.className = 'wxh-list';
    locEmpty = el('div', '', '本机还没有文件。微信里复制文件、或点「从微信同步到本机」后会落到本机中转目录。');
    locEmpty.className = 'wxh-empty wxh-empty-hint';
    var locRefresh = el('button', '', '⟳ 刷新本机文件');
    locRefresh.className = 'wxh-btn';
    locRefresh.addEventListener('click', function () { loadLocal(); toast('已刷新本机文件'); });
    var locRowBox = el('div', '', '');
    locRowBox.className = 'wxh-row';
    locRowBox.appendChild(locRefresh);
    if (LOCAL_FILES_UI) {
      histWrap.appendChild(locLabel);
      histWrap.appendChild(locBox);
      histWrap.appendChild(locEmpty);
      histWrap.appendChild(locRowBox);
    }

    histWrap.appendChild(histBox);
    histWrap.appendChild(histEmpty);
    histWrap.appendChild(histHint);
    body.appendChild(histWrap);

    var setWrap = el('div', '', '');
    setWrap.id = 'wxh-tab-settings';
    setWrap.style.display = 'none';
    // v5.12.17：用户「将中转设置恢复过来」——撤回 v5.12.13 HIDE-01 的「高级设置」折叠，中转配置直接显示
    var sLabel = el('div', '', '中转目录（NAS 上的中转文件夹，容器内 /config 下的路径）');
    sLabel.className = 'wxh-label';
    cfgIn = el('input', '', '');
    cfgIn.className = 'wxh-input';
    cfgIn.type = 'text';
    cfgIn.placeholder = '/config/relay';
    cfgIn.spellcheck = false;
    var saveB = el('button', '', '保存');
    saveB.className = 'wxh-btn wxh-btn-primary';
    saveB.addEventListener('click', saveCfg);
    cfgStatus = el('div', '', '');
    cfgStatus.className = 'wxh-status';
    cfgHost = el('div', '', '');
    cfgHost.className = 'wxh-status';
    setWrap.appendChild(sLabel);
    var rowB = el('div', '', '');
    rowB.className = 'wxh-row';
    rowB.appendChild(cfgIn);
    rowB.appendChild(saveB);
    setWrap.appendChild(rowB);
    setWrap.appendChild(cfgStatus);
    setWrap.appendChild(cfgHost);

    // ---- v5.7（小欧 / AC-30）：NAS 中转占用 + 一键清理（带确认） ----
    var nasUsage = el('div', '', 'NAS 中转占用：统计中…');
    nasUsage.className = 'wxh-status';
    nasUsage.id = 'wxh-nas-usage';
    var nasCleanRow = el('div', '', '');
    nasCleanRow.className = 'wxh-row';
    var bNasClean = el('button', '', '🗑 清理 NAS 中转目录');
    bNasClean.className = 'wxh-btn';
    bNasClean.addEventListener('click', cleanNasRelay);
    nasCleanRow.appendChild(bNasClean);
    setWrap.appendChild(nasUsage);
    setWrap.appendChild(nasCleanRow);

    // ---- 返工 P1-1：本机中转目录（window.fnosWechat.getRelayConfig / setRelayDir），与 NAS 中转目录并列 ----
    var lLabel = el('div', '', '本机中转目录（飞牛客户端这台电脑上的目录，微信收到的文件默认存到这里）');
    lLabel.className = 'wxh-label';
    cfgLocalIn = el('input', '', '');
    cfgLocalIn.className = 'wxh-input';
    cfgLocalIn.type = 'text';
    cfgLocalIn.placeholder = '下载\\微信助手';
    cfgLocalIn.spellcheck = false;
    var saveLocalB = el('button', '', '保存');
    saveLocalB.className = 'wxh-btn wxh-btn-primary';
    saveLocalB.addEventListener('click', saveLocalCfg);
    cfgLocalStatus = el('div', '', '');
    cfgLocalStatus.className = 'wxh-status';
    var rowL = el('div', '', '');
    rowL.className = 'wxh-row';
    rowL.appendChild(cfgLocalIn);
    rowL.appendChild(saveLocalB);
    if (LOCAL_FILES_UI) {
      setWrap.appendChild(lLabel);
      setWrap.appendChild(rowL);
      setWrap.appendChild(cfgLocalStatus);
    }

    // ---- v5.7（小欧 / AC-30）：本机中转占用 + 一键清理（带确认） ----
    var locUsage = el('div', '', '本机中转占用：统计中…');
    locUsage.className = 'wxh-status';
    locUsage.id = 'wxh-local-usage';
    var locCleanRow = el('div', '', '');
    locCleanRow.className = 'wxh-row';
    var bLocClean = el('button', '', '🗑 清理本机中转目录');
    bLocClean.className = 'wxh-btn';
    bLocClean.addEventListener('click', cleanLocalRelay);
    var bLocOpen2 = el('button', '', '📂 打开本机中转目录');
    bLocOpen2.className = 'wxh-btn';
    bLocOpen2.addEventListener('click', function () {
      var api = wxApi();
      if (!api || !api.getRelayConfig) { toast('请在飞牛客户端里使用此功能'); return; }
      api.getRelayConfig().then(function (r) {
        var d = (r && r.config && r.config.relayDir) || '';
        if (!d) { toast('还没设置本机中转目录'); return; }
        // v5.8（小欧 / D11）：「打开目录」用 openFile（shell.openPath，真正打开目录内容）；
        // revealFile(showItemInFolder) 只在资源管理器里定位高亮，不是「打开」
        var fn = api.openFile || api.revealFile;
        if (typeof fn !== 'function') { toast('请在飞牛客户端里使用此功能'); return; }
        Promise.resolve(fn.call(api, d)).then(function (rr) {
          if (!rr || rr.ok) return;
          toast('打开目录失败：' + hintLine(rr));
        }).catch(function () { toast('打开目录失败'); });
      }).catch(function () { toast('打开目录失败'); });
    });
    locCleanRow.appendChild(bLocClean);
    locCleanRow.appendChild(bLocOpen2);
    if (LOCAL_FILES_UI) {
      setWrap.appendChild(locUsage);
      setWrap.appendChild(locCleanRow);
    }

    // ---- v5.4.4：右键默认让给微信自己的菜单（自建菜单会和它重叠），原有的本机操作收到这里 ----
    var cLabel = el('div', '', '本机剪贴板（本机→微信 或 微信→本机；微信窗内右键现在是微信自己的菜单，按住 Alt 再右键才是我们的菜单）');
    cLabel.className = 'wxh-label';
    var cRow = el('div', '', '');
    cRow.className = 'wxh-row';
    cRow.style.flexWrap = 'wrap';
    function wxApiOf() { try { return window.fnosWechat || null; } catch (_) { return null; } }
    var bPaste = el('button', '', '粘贴（自动识别）');
    bPaste.className = 'wxh-btn wxh-btn-primary';
    bPaste.addEventListener('click', function () {
      var api = wxApiOf();
      if (!api || !api.paste) { toast('请在飞牛客户端里使用此功能'); return; }
      try { api.paste(); toast('已把本机剪贴板送进微信输入框'); } catch (_) { toast('粘贴失败，请重试'); }
    });
    var bOpen = el('button', '', '打开本机中转目录');
    bOpen.className = 'wxh-btn';
    bOpen.addEventListener('click', function () {
      var api = wxApiOf();
      if (!api || !api.getRelayConfig) { toast('请在飞牛客户端里使用此功能'); return; }
      api.getRelayConfig().then(function (r) {
        var d = (r && r.config && r.config.relayDir) || '';
        if (!d) { toast('还没设置本机中转目录'); return; }
        // v5.8（小欧 / D11）：「打开目录」用 openFile（shell.openPath，真正打开目录内容）；
        // revealFile(showItemInFolder) 只在资源管理器里定位高亮，不是「打开」
        var fn = api.openFile || api.revealFile;
        if (typeof fn !== 'function') { toast('请在飞牛客户端里使用此功能'); return; }
        Promise.resolve(fn.call(api, d)).then(function (rr) {
          if (!rr || rr.ok) return;
          toast('打开目录失败：' + hintLine(rr));
        }).catch(function () { toast('打开目录失败'); });
      }).catch(function () { toast('打开目录失败'); });
    });
    cRow.appendChild(bPaste);
    if (LOCAL_FILES_UI) cRow.appendChild(bOpen);
    setWrap.appendChild(cLabel);
    setWrap.appendChild(cRow);

    // ---- v5.12.1（2026-12-25 用户）：去掉「QQ 截图 / QQ 录屏」按钮（页内调不起来）及其下方「送入微信」按钮 ——
    // 用户直接用 QQ 的快捷键（截图 Ctrl+Alt+A）→ 回来点「粘贴（自动识别）」；录屏 mp4 直接拖进微信窗口。
    var qLabel = el('div', '', '截图 / 录屏（用 QQ 快捷键）');
    qLabel.className = 'wxh-label';
    var qNote = el('div', '', '微信自带截图（Alt+A）跑在 NAS 容器里，截的是容器画面，截不到你电脑的屏幕——这不是坏了。' +
      '要截电脑屏幕：直接用 QQ 的快捷键（截图默认 Ctrl+Alt+A，录屏在 QQ 设置里看），截完图回到这里点「粘贴（自动识别）」送进微信输入框；' +
      'QQ 录屏的 mp4 文件直接拖进微信窗口即可。');
    qNote.className = 'wxh-empty wxh-empty-hint';
    setWrap.appendChild(qLabel);
    setWrap.appendChild(qNote);

    var sHint = el('div', '', 'NAS 端与本机端是两个独立目录：NAS 端供容器内中转，本机端保存微信收到的文件，都可自定义。');
    sHint.className = 'wxh-empty wxh-empty-hint';
    setWrap.appendChild(sHint);
    body.appendChild(setWrap);

    // ---- v5.10.3：操作日志页（侧车 /api/oplog）—— 所有经手的微信操作 + 成功/失败判定 ----
    var opWrap = el('div', '', '');
    opWrap.id = 'wxh-tab-oplog';
    opWrap.style.display = 'none';
    var opLabel = el('div', '', '所有在微信上做的操作（发送 / 收到的文件 / 粘贴 / 另存为 / 拖出…），带成功 / 失败判定；点「⬇ 导出运行日志」把显示/DPI/指针映射/操作日志打成 txt，发给开发者排查「点击错位」等问题');
    opLabel.className = 'wxh-label';
    opBox = el('div', '', '');
    opBox.className = 'wxh-list';
    opEmpty = el('div', '', '暂无操作记录');
    opEmpty.className = 'wxh-empty';
    var opRefresh = el('button', '', '⟳ 刷新日志');
    opRefresh.className = 'wxh-btn';
    opRefresh.addEventListener('click', function () { loadOplog(); toast('已刷新操作日志'); });
    // v5.11：导出运行日志（页面显示/DPI/指针映射记录 + 客户端日志 + 侧车操作日志 + 侧车日志，一个 txt）
    var opExport = el('button', '', '⬇ 导出运行日志');
    opExport.className = 'wxh-btn';
    opExport.addEventListener('click', function () {
      try {
        if (!window.fnosWechat || typeof window.fnosWechat.exportRunLog !== 'function') { toast('当前页面无法导出（缺客户端桥，请在飞牛客户端里用）'); return; }
        if (opExport.disabled) return;
        opExport.disabled = true;
        Promise.resolve(window.fnosWechat.exportRunLog()).then(function (r) {
          opExport.disabled = false;
          if (r && r.ok) toast('运行日志已导出：' + (r.path || ''));
          else if (r && r.canceled) toast('已取消导出');
          else toast('导出失败：' + ((r && (r.err || r.reason)) || '未知原因'));
        }).catch(function (e) { opExport.disabled = false; toast('导出失败：' + String((e && e.message) || e)); });
      } catch (e) { opExport.disabled = false; toast('导出失败：' + String((e && e.message) || e)); }
    });
    var opRow = el('div', '', '');
    opRow.className = 'wxh-row';
    opRow.appendChild(opRefresh);
    opRow.appendChild(opExport);
    opWrap.appendChild(opLabel);
    // v5.11.2：刷新 / 导出放顶部（用户 17:26：放底部要一直滚到最后才够得着）
    opWrap.appendChild(opRow);
    opWrap.appendChild(opBox);
    opWrap.appendChild(opEmpty);
    body.appendChild(opWrap);

    // ---- v5.12（2026-12-25 用户）：聊天记录（导入 / 导出）页 —— 临时同网模式 ----
    var clWrap = el('div', '', '');
    clWrap.id = 'wxh-tab-chatlog';
    clWrap.style.display = 'none';
    var clLabel = el('div', '', '微信的「聊天记录导入 / 导出」只走局域网发现（没有公网中继）：手机和微信必须同一个 WiFi / 局域网。微信在 NAS 的 docker 里（172.17.x），跟家里局域网不是一个广播域 → 点「进入同网模式」临时给容器接一块家里 LAN 的网卡，手机连家里 WiFi 就能导；用完点「退出同网模式」复原。');
    clLabel.className = 'wxh-label';
    clWrap.appendChild(clLabel);
    clStat = el('div', '', '状态读取中…');
    clStat.className = 'wxh-empty wxh-empty-hint';
    clWrap.appendChild(clStat);
    var clRow = el('div', '', '');
    clRow.className = 'wxh-row';
    clEnter = el('button', '', '进入同网模式');
    clEnter.className = 'wxh-btn';
    clEnter.addEventListener('click', function () { lanmodeDo('enter'); });
    clExit = el('button', '', '退出同网模式');
    clExit.className = 'wxh-btn';
    clExit.addEventListener('click', function () { lanmodeDo('exit'); });
    clRow.appendChild(clEnter);
    clRow.appendChild(clExit);
    clWrap.appendChild(clRow);
    var clS1 = el('div', '', '① 手机导到电脑（导入）：手机微信 → 我 → 设置 → 聊天记录管理 → 导入与导出 → 导出到电脑 → 选聊天 → 开始。电脑端会自动弹「加载聊天记录」窗口等着。');
    clS1.className = 'wxh-empty wxh-empty-hint';
    var clS2 = el('div', '', '② 电脑导到手机（导出）：微信左下角 ≡ → 聊天记录管理 → 导出聊天记录 → 手机微信确认。');
    clS2.className = 'wxh-empty wxh-empty-hint';
    var clS3 = el('div', '', '前提：手机连家里 WiFi（和 NAS 同一路由器 / 同网段，如 192.168.31.x）；手机在单位或 4G/5G 时做不了。全程微信前台、手机亮屏；导完记得点「退出同网模式」。');
    clS3.className = 'wxh-empty wxh-empty-hint';
    clWrap.appendChild(clS1);
    clWrap.appendChild(clS2);
    clWrap.appendChild(clS3);
    body.appendChild(clWrap);

    hPanel.appendChild(body);
    document.body.appendChild(hBtn);
    document.body.appendChild(hPanel);
    fabApply(hBtn, fabLoad(FAB_KEY, 0.38));
    fabWireDrag(hBtn, FAB_KEY, 0.38, toggleHelper);

    /* v5.4.2：面板开着时点面板外面直接收起（用户反馈"按钮按不动"——其实是面板盖住了发送键），
       这样被挡的那一下会变成"收起面板"，不会再像没反应。 */
    document.addEventListener('pointerdown', function (e) {
      if (!hOpen || !hPanel) return;
      var t = e.target;
      if (t && (hPanel.contains(t) || (hBtn && hBtn.contains(t)))) return;
      toggleHelper();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hOpen) toggleHelper();
    }, true);
    applyDiag();
    switchTab('history');
  }

  function applyDiag() {
    // v5.13.1：操作日志已恢复常显，诊断模式不再控制任何入口（保留空函数以兼容调用点）
  }

  function switchTab(key) {
    hTab = key;
    var h = document.getElementById('wxh-tab-history');
    var s = document.getElementById('wxh-tab-settings');
    var o = document.getElementById('wxh-tab-oplog');
    var c = document.getElementById('wxh-tab-chatlog');
    if (h) h.style.display = (key === 'history') ? '' : 'none';
    if (s) s.style.display = (key === 'settings') ? '' : 'none';
    if (o) o.style.display = (key === 'oplog') ? '' : 'none';
    if (c) c.style.display = (key === 'chatlog') ? '' : 'none';
    Object.keys(TABS).forEach(function (k) {
      TABS[k].className = 'wxh-tab' + (k === key ? ' wxh-tab-on' : '');
    });
    if (key === 'history') { loadHistory(); loadLocal(); }
    else if (key === 'oplog') { loadOplog(); }
    else if (key === 'chatlog') { lanmodeRefresh(); }
    else { loadCfg(); loadNasUsage(); loadLocalUsage(); }
  }

  function toggleHelper() {
    buildHelper();
    hOpen = !hOpen;
    hPanel.className = 'wxh-panel' + (hOpen ? ' wxh-open' : '');
    clearInterval(hTimer);
    if (hOpen) {
      if (hTab === 'history') { loadHistory(); loadLocal(); }
      else if (hTab === 'oplog') { loadOplog(); }
      else if (hTab === 'chatlog') { lanmodeRefresh(); }
      else { loadCfg(); loadNasUsage(); loadLocalUsage(); }
      hTimer = setInterval(function () {
        if (!hOpen) return;
        if (hTab === 'history') { loadHistory(); loadLocal(); }
        else if (hTab === 'oplog') { loadOplog(); }
        else if (hTab === 'chatlog') { lanmodeRefresh(); }
      }, 3000);
    }
  }

  // ---- v5.4.6：本机中转目录文件列表（拖到桌面 / 双击 / 右键本机菜单）----
  function loadLocal() {
    if (!LOCAL_FILES_UI || !locBox) return;
    var api = wxApi();
    if (!api || typeof api.listLocalFiles !== 'function') {
      locBox.innerHTML = '';
      locEmpty.style.display = 'block';
      locEmpty.textContent = '本机文件列表需要飞牛客户端（网页直连模式看不到本机磁盘）';
      return;
    }
    Promise.resolve(api.listLocalFiles(40)).then(function (r) {
      renderLocal((r && r.items) || [], (r && r.relayDir) || '');
    }).catch(function () {
      locEmpty.style.display = 'block';
      locEmpty.textContent = '读取本机文件失败，稍后重试';
    });
  }
  function renderLocal(items, dir) {
    if (!locBox) return;
    locDir = dir || locDir;
    locBox.innerHTML = '';
    if (!items.length) {
      locEmpty.style.display = 'block';
      locEmpty.textContent = '本机还没有文件（中转目录：' + (locDir || '未取到') + '）';
      return;
    }
    locEmpty.style.display = 'none';
    var api = wxApi();
    var draggable = canDragOut();
    items.forEach(function (it) {
      var row = el('div', '', '');
      row.className = 'wxh-item wxh-item-local';
      row.title = it.path || it.name;
      if (draggable) { try { row.draggable = true; row.classList.add('wxh-draggable'); } catch (_) {} }
      var head = el('div', '', '');
      head.className = 'wxh-item-head';
      var nm = el('span', '', it.name || '');
      nm.className = 'wxh-item-name';
      head.appendChild(nm);
      row.appendChild(head);
      var meta = el('div', '', fmtSize(it.size) + ' · ' + fmtTime(it.mtime ? Math.round(it.mtime / 1000) : 0) + (draggable ? ' · 可拖到桌面' : ''));
      meta.className = 'wxh-item-meta';
      row.appendChild(meta);
      row.addEventListener('dragstart', function (e) {
        try { if (e && e.preventDefault) e.preventDefault(); } catch (_) {}
        if (!it.path) return;
        dragVisOn(row);
        try { Promise.resolve(api.startDrag(it.path)).catch(function () {}); } catch (_) {}
      });
      row.addEventListener('dragend', function () { dragVisOff(row); });
      row.addEventListener('dblclick', function () {
        if (!api || !api.openFile) return;
        var fid = 'xf-open-' + (it.name || '');
        try {
          Promise.resolve(api.openFile(it.path)).then(function (r) {
            if (r && r.ok) { toast('已用关联程序打开 ✓'); return; }
            progFail({ id: fid, title: '打开文件', stage: '打开失败', msg: hintLine(r || {}), ttl: 15000 });
          }).catch(function (e) {
            progFail({ id: fid, title: '打开文件', stage: '打开失败', msg: String((e && e.message) || e || '打开失败'), ttl: 15000 });
          });
        } catch (e) {
          progFail({ id: fid, title: '打开文件', stage: '打开失败', msg: String((e && e.message) || e || '打开失败'), ttl: 15000 });
        }
      });
      row.addEventListener('contextmenu', function (e) {
        try { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); } catch (_) {}
        if (api && api.localMenu) { try { api.localMenu(it.path); } catch (_) {} }
      });
      locBox.appendChild(row);
    });
  }

  function loadHistory() {
    if (!histBox) return;
    apiGet('/api/transfers').then(function (r) {
      renderHistory((r && r.items) || []);
    }).catch(function () {
      histBox.innerHTML = '';
      histEmpty.style.display = 'block';
      histEmpty.textContent = '传输服务未响应，稍后自动重试';
    });
  }

  // ---- v5.10.3：操作日志（侧车 /api/oplog）—— 每条带成功/失败判定 ----
  var OP_LIMIT = 200;

  // ---- v5.12（2026-12-25 用户）：聊天记录「导入 / 导出」临时同网模式 ----
  function lanmodeRender(r) {
    if (!clStat) return;
    if (!r || !r.ok) { clStat.textContent = '状态读取失败：' + ((r && r.reason) || '未知'); return; }
    var lan = r.lan || {};
    var lin = lan.ip ? (lan.ip + '/' + lan.plen + '（' + lan.iface + '）') : '未知';
    if (r.on) {
      // v5.12.2：不再 1 小时一刀切 —— 空闲 TTL（无传输才退）+ 有流量自动续时，单次最长 6 小时
      var mx = r.max ? Math.round(r.max / 60) : 360;
      var msg = '✅ 已进入同网模式：容器本机 IP ' + (r.ip || '?') + '（' + (r.iface || 'eth1') + '），NAS 局域网 ' + lin + '。';
      if (r.busy) msg += '正在传输（自动续时）；';
      else if (r.left) msg += '无传输 ' + Math.max(1, Math.round(r.left / 60)) + ' 分钟后自动退出，有传输会自动续时；';
      msg += '本次最长 ' + mx + ' 分钟' + (r.capLeft !== undefined ? '（还剩约 ' + Math.max(1, Math.round(r.capLeft / 60)) + ' 分钟）' : '') + '。现在去手机微信操作。';
      clStat.textContent = msg;
    } else {
      clStat.textContent = '○ 未进入同网模式。NAS 局域网：' + lin + '。手机连同一 WiFi 时点「进入同网模式」。';
    }
    if (clEnter) clEnter.disabled = !!r.on;
    if (clExit) clExit.disabled = !r.on;
  }

  function lanmodeRefresh() {
    if (!clStat) return;
    apiGet('/api/lanmode/status', 8000).then(lanmodeRender).catch(function () {
      clStat.textContent = '状态读取失败（侧车未响应）';
    });
  }

  function lanmodeDo(act) {
    if (!clStat) return;
    var btn = act === 'enter' ? clEnter : clExit;
    if (btn && btn.disabled) return;
    if (btn) btn.disabled = true;
    clStat.textContent = act === 'enter' ? '正在进入同网模式（给容器接 LAN 网卡）…' : '正在退出同网模式…';
    apiPost('/api/lanmode/' + act).then(function (r) {
      lanmodeRender(r);
      if (r && r.ok) toast(act === 'enter' ? '已进入同网模式：手机连家里 WiFi 后去微信导出/导入' : ('已退出同网模式' + (r.importClosed ? '（并结束了微信里挂着的「导入聊天记录」窗口）' : '')));
      else toast('操作失败：' + ((r && r.reason) || '未知'));
    }).catch(function (e) {
      clStat.textContent = '操作失败：' + String((e && e.message) || e);
      if (btn) btn.disabled = false;
    });
  }

  function loadOplog() {
    if (!opBox) return;
    apiGet('/api/oplog?limit=' + OP_LIMIT, 8000).then(function (r) {
      renderOplog((r && r.items) || []);
    }).catch(function () {
      opBox.innerHTML = '';
      if (opEmpty) { opEmpty.style.display = 'block'; opEmpty.textContent = '操作日志读取失败，稍后自动重试'; }
    });
  }

  function renderOplog(items) {
    if (!opBox) return;
    opBox.innerHTML = '';
    if (!items.length) {
      if (opEmpty) { opEmpty.style.display = 'block'; opEmpty.textContent = '暂无操作记录'; }
      return;
    }
    if (opEmpty) opEmpty.style.display = 'none';
    items.slice(0, OP_LIMIT).forEach(function (it) {
      var row = el('div', '', '');
      row.className = 'wxh-item wxh-op' + (it.ok ? '' : ' wxh-op-fail');
      var head = el('div', '', '');
      head.className = 'wxh-item-head';
      var badge = el('span', '', it.ok ? '成功' : '失败');
      badge.className = 'wxh-badge ' + (it.ok ? 'wxh-badge-in' : 'wxh-badge-out');
      var nm = el('span', '', String(it.op || ''));
      nm.className = 'wxh-item-name';
      nm.title = String(it.op || '');
      head.appendChild(badge);
      head.appendChild(nm);
      row.appendChild(head);
      var meta = el('div', '', String(it.time || '') + (it.arg ? ' · ' + it.arg : '') + (it.ms != null ? ' · ' + it.ms + ' ms' : ''));
      meta.className = 'wxh-item-meta';
      row.appendChild(meta);
      if (it.msg) {
        var m = el('div', '', String(it.msg));
        m.className = 'wxh-item-meta wxh-op-msg';
        m.title = String(it.msg);
        row.appendChild(m);
      }
      opBox.appendChild(row);
    });
  }

  function renderHistory(items) {
    if (!histBox) return;
    histBox.innerHTML = '';
    if (!items.length) {
      histEmpty.style.display = 'block';
      histEmpty.textContent = '暂无传输记录';
      return;
    }
    histEmpty.style.display = 'none';
    items.slice(0, 60).forEach(function (it) {
      var row = el('div', '', '');
      row.className = 'wxh-item';
      var isIn = itemIsIn(it);

      var head = el('div', '', '');
      head.className = 'wxh-item-head';
      var badge = el('span', '', isIn ? '微信→本机' : '本机→微信');
      badge.className = 'wxh-badge ' + (isIn ? 'wxh-badge-in' : 'wxh-badge-out');
      var nm = el('span', '', it.name || '');
      nm.className = 'wxh-item-name';
      nm.title = it.name || '';
      head.appendChild(badge);
      head.appendChild(nm);
      row.appendChild(head);

      var st = String(it.status || '');
      var stTxt = (st === 'fail' || st === 'error') ? '失败'
        : (st === 'done' || st === '' || st === 'ok') ? '完成'
          : (st === 'run' || st === 'running' || st === 'ing') ? '进行中' : st;
      var meta = el('div', '', fmtSize(it.size) + ' · ' + fmtTime(it.ts) + ' · ' + stTxt);
      meta.className = 'wxh-item-meta';
      row.appendChild(meta);

      if (stTxt === '进行中' || (stTxt !== '失败' && it.pct != null && Number(it.pct) < 100)) {
        var track = el('div', '', '');
        track.className = 'wxh-track wxh-track-s';
        var bar = el('div', '', '');
        bar.className = 'wxh-bar';
        bar.style.width = clampPct(it.pct == null ? 50 : it.pct) + '%';
        track.appendChild(bar);
        row.appendChild(track);
      }

      var acts = el('div', '', '');
      acts.className = 'wxh-item-acts';
      var bCopy = el('button', '', '复制路径');
      bCopy.className = 'wxh-btn';
      bCopy.addEventListener('click', function () {
        var p = it.path || ((it.dir || '').replace(/\/+$/, '') + '/' + (it.name || ''));
        copyText(p.replace(/\/+/g, '/'));
      });
      acts.appendChild(bCopy);
      // ---- 返工 P1-1：有客户端桥且有本机路径时加「打开 / 定位」（openFile / revealFile） ----
      if (LOCAL_FILES_UI && wxApi() && localPathOf(it)) {
        var bOpen = el('button', '', '打开');
        bOpen.className = 'wxh-btn';
        bOpen.addEventListener('click', function () { openLocal(it, false); });
        var bReveal = el('button', '', '定位');
        bReveal.className = 'wxh-btn';
        bReveal.addEventListener('click', function () { openLocal(it, true); });
        acts.appendChild(bOpen);
        acts.appendChild(bReveal);
      }
      var bDl = el('button', '', '下载');
      bDl.className = 'wxh-btn';
      bDl.addEventListener('click', function () { downloadItem(it); });
      acts.appendChild(bDl);
      row.appendChild(acts);

      // ---- drag-out（TASK-DRAG）：文件行可拖到桌面 / 资源管理器；未落盘不可拖 ----
      if (canDragOut()) {
        row.draggable = true;
        row.addEventListener('dragstart', function (e) {
          try { if (e && e.preventDefault) e.preventDefault(); } catch (_) {}
          if (stTxt === '进行中') { toast('先等文件落到本机'); return; }
          if (stTxt === '失败') { toast('该文件传输失败，没有落盘'); return; }
          var lp = localPathOf(it);
          if (!lp) { toast('本机没有该文件，可点「下载」'); return; }
          dragVisOn(row);
          try { Promise.resolve(wxApi().startDrag(lp)).catch(function () {}); } catch (_) {}
        });
        row.addEventListener('dragend', function () { dragVisOff(row); });
      }

      histBox.appendChild(row);
    });
  }

  function copyText(s) {
    function ok() { toast('已复制路径 ✓'); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(ok, function () { fallback(); });
        return;
      }
    } catch (_) {}
    fallback();
    function fallback() {
      try {
        var ta = el('textarea', 'position:fixed;left:-9999px', s);
        document.body.appendChild(ta);
        ta.select();
        // 返工 P3：execCommand 有返回值，失败不再误报「已复制」
        var copied = false;
        try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
        ta.remove();
        if (copied) ok();
        else progFail({ id: 'ui', title: '复制路径', stage: '复制失败', msg: s });
      } catch (_) {
        progFail({ id: 'ui', title: '复制路径', stage: '复制失败', msg: s });
      }
    }
  }

  // ---- 返工 P1-1：打开 / 定位（openFile / revealFile，本机路径）----
  function openLocal(it, reveal) {
    if (!LOCAL_FILES_UI) return;
    var api = wxApi();
    var fn = api && (reveal ? api.revealFile : api.openFile);
    if (typeof fn !== 'function') { toast('请在飞牛客户端里使用该功能'); return; }
    var lp = localPathOf(it);
    if (!lp) { toast('本机没有该文件，可点「下载」'); return; }
    var nm = (it && it.name) || '';
    var fid = 'xf-open-' + nm;
    var fail = function (r) {
      progFail({ id: fid, title: reveal ? '定位文件' : '打开文件', stage: (reveal ? '定位失败' : '打开失败'), msg: hintLine(r || {}), ttl: 15000 });
    };
    try {
      Promise.resolve(fn.call(api, lp)).then(function (r) {
        if (r && r.ok) { toast(reveal ? '已在资源管理器中定位 ✓' : '已用关联程序打开 ✓'); return; }
        fail(r);
      }).catch(function (e) {
        fail({ err: String((e && e.message) || e) || '本机操作失败', hint: '请稍后重试，或右键文件 → 在资源管理器中显示。' });
      });
    } catch (e) {
      fail({ err: String((e && e.message) || e) || '本机操作失败', hint: '请稍后重试。' });
    }
  }

  // ---- 返工 P1-1 + P2-3：「下载」优先 saveAs（本机另存为弹框），无本机路径/失败时回落 HTTP ----
  function downloadItem(it) {
    var api = wxApi();
    var lp = localPathOf(it);
    if (api && typeof api.saveAs === 'function' && lp) {
      if (!xferWired) progShow({ id: 'ui', title: '另存为', stage: '正在打开本机保存框…', ttl: 4000 });
      try {
        Promise.resolve(api.saveAs(lp)).then(function (r) {
          if (r && r.ok) {
            if (!xferWired) toast('已保存 ✓');   // 有桥时成功闭环由 wechat:xfers 卡片负责
            return;
          }
          if (r && r.canceled) { toast('已取消另存为'); return; }
          httpDownload(it);   // 本机没有该文件（重名改名/未落盘）→ 回落 HTTP，避免 404 假死
        }).catch(function () { httpDownload(it); });
        return;
      } catch (_) {}
    }
    httpDownload(it);
  }

  function httpDownload(it) {
    var url;
    if (it.dir && it.name) {
      // 中转目录内的文件：走侧车 /api/relay/file（限定中转目录，安全）
      url = API + '/api/relay/file?path=' + encodeURIComponent(String(it.dir).replace(/\/+$/, '') + '/' + it.name);
    } else {
      // 交接队列条目：按契约走 /api/handoff/file?id=
      url = API + '/api/handoff/file?id=' + encodeURIComponent(String(it.id || ''));
    }
    var a = el('a', 'display:none', '');
    a.href = url;
    a.download = it.name || '';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); }, 1500);
    toast('开始下载「' + (it.name || '') + '」');
  }

  // ---- v5.7（小欧 / AC-38）：状态条——桥状态 / 剪贴板模式 / 侧车状态 ----
  function refreshStatus() {
    var strip = document.getElementById('wxh-status-strip');
    if (!strip) return;
    var api = wxApi();
    var pBridge;
    if (api && typeof api.bridgeStatus === 'function') {
      pBridge = Promise.resolve().then(function () { return api.bridgeStatus(); }).then(function (r) {
        var out = [];
        var b = (r && r.bridge) || {};
        var run = b.running ? ('已连接' + (b.host ? ('（' + b.host + (b.apiPort ? (':' + b.apiPort) : '') + '）') : '')) : '未启动（请在飞牛桌面打开「微信」）';
        out.push('客户端桥：' + run);
        var mode = String(r.clipboardMode || b.clipMode || '');
        out.push('剪贴板模式：' + (mode === 'legacy' ? 'legacy（旧侧车降级，仅图片）' : mode === 'state' ? 'state（完整双向）' : (mode || '未知')));
        if (b.lastErr) out.push('最近错误：' + String(b.lastErr).slice(0, 60) + (b.lastErrHint ? (' → ' + String(b.lastErrHint).slice(0, 60)) : ''));
        return out.join(' · ');
      }).catch(function () { return '客户端桥：读取失败（客户端无响应）'; });
    } else if (api && typeof api.getRelayConfig === 'function') {
      pBridge = Promise.resolve('客户端桥：已连接（旧客户端，看不到剪贴板模式）');
    } else {
      pBridge = Promise.resolve('客户端桥：未连接（纯浏览器模式，本机功能不可用）');
    }
    var pNas = apiGet('/health', 4000).then(function (h) {
      return (h && h.ok) ? 'NAS 侧车：在线' : 'NAS 侧车：无响应';
    }).catch(function () {
      return 'NAS 侧车：无响应【网络】请确认 NAS 在线且侧车已启动';
    });
    // v5.8（D10）：两路结果 Promise.all 后一次写入，避免共享 parts 竞态丢段
    Promise.all([pBridge, pNas]).then(function (arr) {
      strip.textContent = arr.filter(Boolean).join(' · ');
    }).catch(function () {});
  }

  // ---- v5.7（小欧 / AC-30 / FR-D3）：中转目录占用 + 一键清理（带确认） ----
  function confirmClean(title, detail, doClean) {
    var ok = false;
    try { ok = window.confirm(title + '\n\n' + detail + '\n\n此操作不可恢复，确定继续？'); } catch (_) { ok = false; }
    if (!ok) { toast('已取消清理'); return; }
    doClean();
  }

  function loadNasUsage() {
    var u = document.getElementById('wxh-nas-usage');
    if (!u) return;
    apiGet('/api/relay/usage').then(function (r) {
      if (r && r.ok) {
        u.textContent = 'NAS 中转占用：' + (r.files || 0) + ' 个文件 · ' + fmtSize(r.bytes || 0);
      } else {
        u.textContent = 'NAS 中转占用：统计失败【' + ((r && r.reason) || '未知') + '】';
      }
    }).catch(function () {
      u.textContent = 'NAS 中转占用：统计失败【网络】→ 请确认 NAS 侧车在线';
    });
  }

  function cleanNasRelay() {
    apiFetch('/api/relay/clean', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: false })
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) { toast('清理失败：' + ((r && r.reason) || '未知原因')); return; }
      if (!r.files) { toast('NAS 中转目录里没有文件，无需清理'); return; }
      confirmClean('清理 NAS 中转目录？', '目录：' + (r.dir || '') + '\n将删除 ' + r.files + ' 个文件（' + fmtSize(r.bytes || 0) + '）' +
        (r.keptOutbox ? '\n（outbox 待导出文件会保留）' : ''), function () {
        apiFetch('/api/relay/clean', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: true })
        }).then(function (x) { return x.json(); }).then(function (x) {
          if (x && x.ok) {
            toast('已清理 ✓ 释放 ' + fmtSize(x.freed || 0) + (x.skippedOutbox ? ('（outbox 保留 ' + x.skippedOutbox + ' 个）') : ''));
            loadNasUsage();
            loadHistory();
          } else {
            toast('清理失败：' + ((x && x.reason) || '未知原因'));
          }
        }).catch(function () { toast('清理失败【网络】→ 请确认 NAS 侧车在线'); });
      });
    }).catch(function () { toast('清理失败【网络】→ 请确认 NAS 侧车在线'); });
  }

  function loadLocalUsage() {
    var u = document.getElementById('wxh-local-usage');
    if (!u) return;
    var api = wxApi();
    if (!api) { u.textContent = '本机中转占用：纯浏览器模式看不到本机磁盘'; return; }
    if (typeof api.relayOp === 'function') {
      try {
        Promise.resolve(api.relayOp({ op: 'usage' })).then(function (r) {
          if (r && r.ok) {
            u.textContent = '本机中转占用：' + (r.files || 0) + ' 个文件 · ' + fmtSize(r.bytes || 0) + '（' + (r.dir || '') + '）';
            localUsageCache = { files: Number(r.files) || 0, bytes: Number(r.bytes) || 0, dir: r.dir || '' };
          } else {
            u.textContent = '本机中转占用：统计失败【' + ((r && r.reason) || '未知原因') + '】';
          }
        }).catch(function () { u.textContent = '本机中转占用：统计失败（客户端无响应）'; });
        return;
      } catch (_) {}
    }
    // 旧客户端降级：用本机文件列表估算（listLocalFiles 上限 200）
    if (typeof api.listLocalFiles === 'function') {
      try {
        Promise.resolve(api.listLocalFiles(200)).then(function (r) {
          var items = (r && r.items) || [];
          var sum = 0;
          for (var i = 0; i < items.length; i++) sum += Number(items[i].size) || 0;
          u.textContent = '本机中转占用：约 ' + items.length + ' 个文件 · ' + fmtSize(sum) + '（' + ((r && r.relayDir) || '') + '）';
          localUsageCache = { files: items.length, bytes: sum, dir: (r && r.relayDir) || '' };
        }).catch(function () { u.textContent = '本机中转占用：统计失败'; });
      } catch (_) { u.textContent = '本机中转占用：统计失败'; }
    } else {
      u.textContent = '本机中转占用：需要飞牛客户端';
    }
  }
  var localUsageCache = { files: 0, bytes: 0, dir: '' };

  function cleanLocalRelay() {
    var api = wxApi();
    if (!api || typeof api.relayOp !== 'function') {
      toast('清理本机中转目录需要新版飞牛客户端（或手动打开目录删除）');
      return;
    }
    confirmClean('清理本机中转目录？', '目录：' + (localUsageCache.dir || localDirLabel()) + '\n将删除 ' + (localUsageCache.files || '?') + ' 个文件（' + fmtSize(localUsageCache.bytes || 0) + '）', function () {
      try {
        Promise.resolve(api.relayOp({ op: 'clean', confirm: true })).then(function (r) {
          if (r && r.ok) {
            toast('已清理本机中转目录 ✓ 释放 ' + fmtSize(r.freed || 0));
            loadLocalUsage();
            loadLocal();
          } else {
            toast('清理失败：' + ((r && (r.reason || r.err)) || '未知原因'));
          }
        }).catch(function () { toast('清理失败：客户端无响应'); });
      } catch (_) { toast('清理失败'); }
    });
  }

  function loadCfg() {
    if (!cfgIn) return;
    apiGet('/api/relay/config').then(function (r) {
      if (r && r.ok && r.dir) {
        cfgIn.value = r.dir;
        cfgHost.textContent = '宿主目录：' + (r.hostdir || '未知');
        cfgStatus.textContent = cfgStatus.textContent || '';
      } else {
        cfgStatus.textContent = (r && r.reason) || '中转服务未启用';
      }
    }).catch(function () {
      cfgStatus.textContent = '中转服务未响应';
    });
    // 返工 P1-1：本机中转目录回填
    refreshLocalCfg();
  }

  /** 本机中转目录回填（getRelayConfig → {ok, config:{relayDir}}） */
  function refreshLocalCfg() {
    if (!cfgLocalIn) return;
    var api = wxApi();
    if (!api || typeof api.getRelayConfig !== 'function') {
      cfgLocalIn.disabled = true;
      cfgLocalStatus.textContent = '纯浏览器模式：本机目录请在飞牛客户端里设置';
      return;
    }
    cfgLocalStatus.textContent = '正在读取本机目录…';
    try {
      Promise.resolve(api.getRelayConfig()).then(function (r) {
        var c = (r && (r.config || r)) || {};
        var d = String(c.relayDir || '');
        if (d) {
          localRelayDir = d;
          cfgLocalIn.value = d;
          cfgLocalStatus.textContent = '已连接飞牛客户端 ✓';
        } else {
          cfgLocalStatus.textContent = (r && r.ok === false) ? ('读取失败：' + (r.reason || '未知原因')) : '客户端未返回目录';
        }
      }).catch(function () {
        cfgLocalStatus.textContent = '本机目录读取失败：客户端无响应';
      });
    } catch (_) {
      cfgLocalStatus.textContent = '本机目录读取失败';
    }
  }

  /** 本机中转目录保存（setRelayDir） */
  function saveLocalCfg() {
    var api = wxApi();
    if (!api || typeof api.setRelayDir !== 'function') {
      if (cfgLocalStatus) cfgLocalStatus.textContent = '纯浏览器模式：本机目录请在飞牛客户端里设置';
      return;
    }
    var d = String(cfgLocalIn.value || '').trim();
    if (!d) {
      cfgLocalStatus.textContent = '本机目录不能为空';
      return;
    }
    cfgLocalStatus.textContent = '正在保存…';
    try {
      Promise.resolve(api.setRelayDir(d)).then(function (r) {
        if (r && r.ok) {
          localRelayDir = String(r.relayDir || d);
          cfgLocalIn.value = localRelayDir;
          // v5.8（小欧 / D13）：保存后立即刷新「本机中转占用」与「本机文件」列表；
          // 桥尚未建立时如实提示（配置已持久化，桥建立/下次启动即生效）
          cfgLocalStatus.textContent = (r.effective === false)
            ? ('已保存 ✓ ' + (r.hint || '客户端桥尚未建立，稍后自动生效'))
            : '本机中转目录已保存并生效 ✓';
          toast('本机中转目录已生效');
          loadLocalUsage();
          loadLocal();
        } else {
          cfgLocalStatus.textContent = '保存失败：' + ((r && (r.reason || r.err)) || '未知原因');
        }
      }).catch(function () {
        cfgLocalStatus.textContent = '保存失败：客户端无响应';
      });
    } catch (_) {
      cfgLocalStatus.textContent = '保存失败';
    }
  }

  function saveCfg() {
    var dir = String(cfgIn.value || '').trim();
    if (!dir) {
      cfgStatus.textContent = '目录不能为空';
      return;
    }
    cfgStatus.textContent = '正在保存…';
    apiFetch('/api/relay/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir: dir })
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (r && r.ok) {
        cfgStatus.textContent = '已保存并生效 ✓' + (r.hostdir ? '（宿主 ' + r.hostdir + '）' : '');
        if (r.dir) cfgIn.value = r.dir;
        toast('中转目录已生效');
        // v5.8（小欧 / D13）：NAS 目录变了 → 占用统计立即刷新
        loadNasUsage();
      } else {
        cfgStatus.textContent = '保存失败：' + ((r && r.reason) || '未知原因');
      }
    }).catch(function () {
      cfgStatus.textContent = '保存失败：本地服务无响应';
    });
  }

  // ==================== 初始化 ====================
  function boot() {
    // v5.8（小欧 / D15 / AC-34）：在微信窗按 Alt+A 即时提示——微信自带截图跑在 NAS 容器里，
    // 截的是容器画面不是你电脑屏幕；替代入口是 QQ 快捷键截图（默认 Ctrl+Alt+A）后回来点「粘贴（自动识别）」。只提示、不拦截按键，60s 节流。
    var altATipTs = 0;
    window.addEventListener('keydown', function (e) {
      try {
        if (!e || !e.altKey || e.ctrlKey || e.metaKey) return;
        if (String(e.key || '').toLowerCase() !== 'a') return;
        var now = Date.now();
        if (now - altATipTs < 60000) return;
        altATipTs = now;
        progDone({ id: 'altatip', title: '截图提示',
          stage: 'Alt+A 是容器里微信的截图，截不到你的电脑屏幕',
          msg: '这不是坏了。要截电脑屏幕：用 QQ 的截图快捷键（默认 Ctrl+Alt+A）截，截完回来点「粘贴（自动识别）」送进微信；录屏的 mp4 直接拖进微信窗口',
          ttl: 9000 });
      } catch (_) {}
    }, true);
    // 返工 P0-1：面板初始化时订阅客户端进度事件（wechat:xfers → __wxProg 卡片）
    try {
      var api = wxApi();
      if (api && typeof api.onXfers === 'function') {
        api.onXfers(function (d) { try { xferEvent(d); } catch (_) {} });
        xferWired = true;
      }
    } catch (_) {}
    buildHelper();
    build();
    refreshLocalCfg();   // 本机中转目录尽早回填（drag-out / 另存为 / 打开都要用）
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.__fnosPickTest = function (files) { return handlePick(files); };

  var dragWatch = null;
  function dragWatchArm() {
    clearTimeout(dragWatch);
    dragWatch = setTimeout(function () { if (overlay) overlay.style.display = 'none'; }, 1500);
  }
  window.addEventListener('dragenter', function (e) {
    if (!names(e).length) return;
    build(); overlay.style.display = 'flex'; dragWatchArm();
  }, true);

  window.addEventListener('dragover', function (e) {
    if (names(e).length) { e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch (_) {} dragWatchArm(); }
  }, true);

  window.addEventListener('dragleave', function (e) {
    if (e.clientX <= 0 && e.clientY <= 0 && overlay) overlay.style.display = 'none';
  }, true);

  window.addEventListener('drop', function (e) {
    var ns = names(e);
    if (!ns.length) return;
    if (overlay) overlay.style.display = 'none';
    var f = null;
    try { f = (e.dataTransfer.files || [])[0]; } catch (_) {}
    if (xferWired) { active = null; return; }   // v5.12.26：桥在线 → 进度/发送全交给客户端 xfers，页面不再多挂一份（重复上传+双卡根因）
    active = { file: f, name: ns[0], t0: Date.now(), selfUploaded: false, failed: false };
    progShow({ id: 'drop', title: '发送到微信', stage: '已开始，正在上传到 NAS…', pct: 3, msg: ns[0], retry: retryActive });
    poll(ns[0], Date.now());
  }, true);

  window.__fnosDropTest = function (file) {
    active = { file: file, name: file.name, t0: Date.now(), selfUploaded: false, failed: false };
    progShow({ id: 'drop', title: '发送到微信', stage: '已开始，正在上传到 NAS…', pct: 3, msg: file.name, retry: retryActive });
    poll(file.name, Date.now());
    return true;
  };

  // ── v5.4.3：输入坐标诊断（拆成小包，走侧车 /api/clip/probe 落日志） ──
  var diagN = 0;
  function __wxRect(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];
  }
  function __wxDiagSend(tag) {
    if (diagN > 150) return;
    diagN++;
    function post(obj) {
      try { fetch(API + '/api/clip/probe', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) }).catch(function () {}); } catch (_) {}
    }
    var tm = tag || '';
    try {
      var wi = window.webrtcInput, m = wi && wi.m;
      post({ tag: tm, k: 'geo', iw: window.innerWidth, ih: window.innerHeight, dpr: window.devicePixelRatio || 1,
        m: m ? [Math.round(m.mouseMultiX * 1000) / 1000, Math.round(m.mouseMultiY * 1000) / 1000, Math.round(m.mouseOffsetX), Math.round(m.mouseOffsetY), Math.round(m.elementClientX), Math.round(m.elementClientY), m.frameW, m.frameH] : null,
        ov: __wxRect(document.getElementById('overlayInput')), cs: wi && wi.useCssScaling, den: wi && wi._streamDensity,
        c2s: wi ? [wi._clientToServerX(400), wi._clientToServerY(400), wi._clientToServerY(600)] : null, man: (window.manual_resolution || null) });
    } catch (_) {}
    try {
      var app = document.getElementById('app'), kids = [];
      if (app) for (var a = 0; a < app.children.length && a < 4; a++) {
        var c = app.children[a];
        kids.push([(c.tagName || '') + '#' + (c.id || '') + '.' + String(c.className || '').slice(0, 14), __wxRect(c)]);
      }
      var vc = document.querySelector('.video-container'), st = document.getElementById('stream'), vcv = document.getElementById('videoCanvas');
      post({ tag: tm, k: 'dom', app: __wxRect(app), kids: kids, vc: __wxRect(vc),
        st: st ? { r: __wxRect(st), vw: st.videoWidth, vh: st.videoHeight, fit: (getComputedStyle(st).objectFit || ''), d: (getComputedStyle(st).display || '') } : null,
        cv: vcv ? { r: __wxRect(vcv), buf: [vcv.width, vcv.height], sw: vcv.style.width, sh: vcv.style.height, fit: vcv.style.objectFit } : null });
    } catch (_) {}
    try {
      var b = [];
      if (document.body) for (var q = 0; q < document.body.children.length && q < 6; q++) {
        var e2 = document.body.children[q];
        b.push([(e2.tagName || '') + '#' + (e2.id || ''), __wxRect(e2)]);
      }
      post({ tag: tm, k: 'body', b: b });
    } catch (_) {}
  }
  window.__wxDiagSend = __wxDiagSend;
  // ── v5.4.3 正式修复：输入坐标映射自愈（Selkies 的 m 布局变了不重算 → 点击整体偏移） ──
  var __wxSyncN = 0;
  function __wxSyncInput(why) {
    try {
      var wi = window.webrtcInput;
      if (!wi || typeof wi._windowMath !== 'function') return false;
      var ov = document.getElementById('overlayInput') || wi.element;
      if (!ov) return false;
      var r = ov.getBoundingClientRect(), m = wi.m, need = !m;
      if (!need) {
        if (Math.abs((m.elementClientY || 0) - r.top) > 1) need = true;
        else if (Math.abs((m.elementClientX || 0) - r.left) > 1) need = true;
        else if (Math.abs((m.frameH || 0) - ov.offsetHeight) > 1) need = true;
        else if (Math.abs((m.frameW || 0) - ov.offsetWidth) > 1) need = true;
      }
      if (!need) return false;
      wi._windowMath();
      __wxSyncN++;
      if (__wxSyncN <= 6) { try { console.log('[wxh] input map resync #' + __wxSyncN + ' (' + why + ')'); } catch (_) {} __wxDiagSend('sync-' + why); }
      __rlPush('in-sync', { why: String(why || ''), n: __wxSyncN });
      return true;
    } catch (_) { return false; }
  }
  window.__wxSyncInput = __wxSyncInput;
  window.addEventListener('resize', function () { __wxSyncInput('resize'); }, true);
  document.addEventListener('visibilitychange', function () { __wxSyncInput('vis'); }, true);
  try {
    if (window.ResizeObserver) {
      var __roT = null;
      var __ro = new ResizeObserver(function () { if (__roT) clearTimeout(__roT); __roT = setTimeout(function () { __wxSyncInput('ro'); }, 60); });
      var __ovEl = document.getElementById('overlayInput'); if (__ovEl) __ro.observe(__ovEl);
      var __appEl = document.getElementById('app'); if (__appEl) __ro.observe(__appEl);
    }
  } catch (_) {}
  var __syncTick = 0;
  var __syncTimer = setInterval(function () {
    __syncTick++;
    __wxSyncInput('tick');
    if (__syncTick > 150) clearInterval(__syncTimer);
  }, 1000);
  var __lastPtrSync = 0;
  function __wxPtrSync() {
    var now = Date.now();
    if (now - __lastPtrSync < 180) return;
    __lastPtrSync = now;
    __wxSyncInput('ptr');
  }
  ['pointerdown', 'pointermove', 'wheel', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, __wxPtrSync, true); });
  setTimeout(function () { __wxSyncInput('boot1'); }, 1200);
  setTimeout(function () { __wxSyncInput('boot2'); }, 5000);
  setTimeout(function () { __wxDiagSend('boot'); }, 2500);
  // ── v5.5.1：分辨率对账。Selkies 的初始分辨率取的是 innerHeight(611)→610，
  //    而客户端自己的标题栏把页面压到 577；流被纵向压缩 610→577，鼠标落点比肉眼高约 31px。
  //    这里检测「流缓冲尺寸 ≠ 可视容器尺寸」就派发 resize，让 Selkies 的 handleResizeUI
  //    按容器尺寸向服务端重新协商分辨率（1086x610 → 1086x576）。 ──
  var __wxResTries = 0, __wxResLast = 0;
  function __wxResSync(why) {
    try {
      var vc = document.querySelector('.video-container'), cv = document.getElementById('videoCanvas');
      if (!vc || !cv || !cv.width || !cv.height) return false;
      if (window.manual_resolution) return false;
      var r = vc.getBoundingClientRect();
      if (r.width < 80 || r.height < 80) return false;
      // v5.11：流缓冲是「物理像素」= 容器 CSS 尺寸 × 密度（Selkies 的 _inputDpr：DPR / _streamDensity），
      //   旧实现拿 buffer 直接比 CSS 尺寸 → 缩放≠100% 的屏（DPR=2 等）永远判不一致、12 次后放弃。
      var den = 1;
      try {
        var wi0 = window.webrtcInput;
        den = (wi0 && typeof wi0._inputDpr === 'function') ? (Number(wi0._inputDpr()) || 1) : (window.devicePixelRatio || 1);
      } catch (_) { den = window.devicePixelRatio || 1; }
      if (!(den > 0)) den = 1;
      var cw = Math.round(r.width * den), ch = Math.round(r.height * den);
      cw -= cw % 2; ch -= ch % 2;
      if (Math.abs(cv.width - cw) <= 2 && Math.abs(cv.height - ch) <= 2) return false;
      var now = Date.now();
      if (now - __wxResLast < 4000 || __wxResTries >= 12) return false;
      __wxResLast = now; __wxResTries++;
      try { console.log('[wxh] resync resolution buf=' + cv.width + 'x' + cv.height + ' box=' + cw + 'x' + ch + ' #' + __wxResTries + ' (' + why + ')'); } catch (_) {}
      __rlPush('res-sync', { why: String(why || ''), buf: [cv.width, cv.height], want: [cw, ch], den: den, n: __wxResTries });
      __wxDiagSend('res-' + why);
      window.dispatchEvent(new Event('resize'));
      return true;
    } catch (_) { return false; }
  }
  window.__wxResSync = __wxResSync;
  var __resTimer = setInterval(function () { __wxResSync('tick'); }, 1500);
  setTimeout(function () { clearInterval(__resTimer); }, 900000);
  setTimeout(function () { __wxResSync('boot1'); }, 1500);
  setTimeout(function () { __wxResSync('boot2'); }, 5000);
  /* ==================== v5.11：运行日志（显示 / DPI / 指针映射 / 分辨率 / 操作）——「导出运行日志」用 ====================
     用户反馈「双屏：主屏点击正常，扩展屏点击错位」时，点助手面板里的「⬇ 导出运行日志」，
     主进程会把这里的记录 + 客户端日志 + 侧车日志打成一个 txt。这里只在内存里存环形缓冲，不写盘。 */
  var __RL = { boot: Date.now(), items: [], max: 400 };
  var __RLC = { items: [], max: 200 };
  function __rlPush(ev, d) {
    try {
      var o = { t: Date.now(), ev: String(ev || '') };
      if (d) for (var k in d) { if (Object.prototype.hasOwnProperty.call(d, k)) o[k] = d[k]; }
      __RL.items.push(o);
      if (__RL.items.length > __RL.max) __RL.items.splice(0, __RL.items.length - __RL.max);
    } catch (_) {}
  }
  window.__wxRunLogPush = __rlPush;
  function __wxSnap() {
    var o = { dpr: window.devicePixelRatio || 1, iw: window.innerWidth, ih: window.innerHeight,
      ow: window.outerWidth, oh: window.outerHeight, wx: window.screenX, wy: window.screenY };
    try { if (window.screen) { o.sw = screen.width; o.sh = screen.height; o.saw = screen.availWidth; o.sah = screen.availHeight; } } catch (_) {}
    try {
      var wi = window.webrtcInput;
      if (wi) {
        var m = wi.m;
        if (m) o.m = [Math.round(m.mouseMultiX * 1000) / 1000, Math.round(m.mouseMultiY * 1000) / 1000, Math.round(m.mouseOffsetX), Math.round(m.mouseOffsetY), Math.round(m.elementClientX), Math.round(m.elementClientY), m.frameW, m.frameH];
        o.den = wi._streamDensity;
        o.cs = !!wi.useCssScaling;
        if (typeof wi._inputDpr === 'function') { try { o.idpr = Math.round(wi._inputDpr() * 1000) / 1000; } catch (_) {} }
      }
      o.div = !!window.streamResolutionDiverged;
      o.man = window.manual_resolution || window.manualResolution || null;
      var vc = document.querySelector('.video-container'), cv = document.getElementById('videoCanvas'), vd = document.getElementById('stream');
      o.vc = __wxRect(vc);
      o.ov = __wxRect(document.getElementById('overlayInput'));
      if (cv) o.cv = [cv.width, cv.height, cv.style.width, cv.style.height];
      if (vd) o.vd = [vd.videoWidth, vd.videoHeight];
    } catch (_) {}
    return o;
  }
  window.__wxSnap = __wxSnap;
  (function () {
    try {
      ['log', 'warn', 'error'].forEach(function (m) {
        var orig = console[m];
        if (typeof orig !== 'function' || orig.__wxRlWrapped) return;
        var w = function () {
          try {
            var a = Array.prototype.slice.call(arguments, 0);
            var s = a.map(function (x) { try { return (typeof x === 'string') ? x : JSON.stringify(x); } catch (_) { return String(x); } }).join(' ');
            __RLC.items.push(new Date().toISOString().slice(11, 23) + ' [' + m + '] ' + String(s).slice(0, 400));
            if (__RLC.items.length > __RLC.max) __RLC.items.shift();
          } catch (_) {}
          try { return orig.apply(console, arguments); } catch (_) {}
        };
        w.__wxRlWrapped = true;
        console[m] = w;
      });
    } catch (_) {}
    try {
      window.addEventListener('error', function (e) {
        var __st = '';
        try { __st = String((e && e.error && e.error.stack) || '').slice(0, 300); } catch (_) {}
        __rlPush('js-err', { msg: String((e && e.message) || '').slice(0, 200), src: String((e && e.filename) || '').slice(-60), ln: (e && e.lineno) || 0, col: (e && e.colno) || 0, st: __st });
      });
    } catch (_) {}
  })();
  setTimeout(function () { __rlPush('boot', __wxSnap()); }, 1000);
  var __rlResizeT = null;
  window.addEventListener('resize', function () {
    if (__rlResizeT) clearTimeout(__rlResizeT);
    __rlResizeT = setTimeout(function () { __rlResizeT = null; __rlPush('resize', __wxSnap()); }, 300);
  }, true);
  var __rlMoveT = null;
  window.addEventListener('move', function () {
    if (__rlMoveT) clearTimeout(__rlMoveT);
    __rlMoveT = setTimeout(function () { __rlMoveT = null; __rlPush('move', __wxSnap()); }, 400);
  }, true);
  document.addEventListener('visibilitychange', function () { __rlPush('vis', { hidden: !!document.hidden }); });
  // 指针：记下 client 坐标 / 屏幕坐标 / 以及「我们算给远端的坐标」——错位差在哪一步一眼看出
  var __rlPtrN = 0;
  document.addEventListener('pointerdown', function (e) {
    if (__rlPtrN++ > 150) return;
    var o = { cx: Math.round(e.clientX), cy: Math.round(e.clientY), scx: Math.round(e.screenX || 0), scy: Math.round(e.screenY || 0), b: e.button || 0, dpr: window.devicePixelRatio || 1 };
    try {
      var wi = window.webrtcInput;
      if (wi && typeof wi._clientToServerX === 'function') {
        var r = (typeof wi._inputDpr === 'function') ? (Number(wi._inputDpr()) || 1) : 1;
        o.rx = Math.round(wi._clientToServerX(e.clientX) * r);
        o.ry = Math.round(wi._clientToServerY(e.clientY) * r);
      }
    } catch (_) {}
    __rlPush('ptr', o);
  }, true);
  // DPR 变化（拖到另一块缩放不同的屏）→ 记快照 + 输入映射 / 分辨率立刻重新对账
  var __rlDpr = window.devicePixelRatio || 1;
  setInterval(function () {
    var d = window.devicePixelRatio || 1;
    if (d === __rlDpr) return;
    __rlDpr = d;
    __rlPush('dpr', __wxSnap());
    try { __wxResTries = 0; __wxResLast = 0; } catch (_) {}
    __wxSyncInput('dpr');
    __wxResSync('dpr');
  }, 500);
  window.__wxRunLogDump = function () {
    var L = [];
    try {
      L.push('页面启动: ' + new Date(__RL.boot).toISOString() + ' （已运行 ' + Math.round((Date.now() - __RL.boot) / 1000) + ' 秒）');
      L.push('当前快照: ' + JSON.stringify(__wxSnap()));
      L.push('事件 (' + __RL.items.length + ' 条):');
      for (var i = 0; i < __RL.items.length; i++) {
        var it = __RL.items[i], ts = '';
        try { ts = new Date(it.t).toISOString().slice(11, 23); } catch (_) {}
        L.push('  [' + ts + '] ' + JSON.stringify(it));
      }
      L.push('页面 console (' + __RLC.items.length + ' 条):');
      for (var j = 0; j < __RLC.items.length; j++) L.push('  ' + __RLC.items[j]);
    } catch (e) { L.push('[dump 出错] ' + e); }
    return L.join('\n');
  };
  /* ==================== v5.4.9：从远端微信「文件」气泡直接拖到本机 ==================== */
  function wxClientToRemote(cx, cy) {
    try {
      var wi = window.webrtcInput;
      if (!wi) return null;
      var mm = wi.m;
      if (!mm && typeof wi._windowMath === 'function') { wi._windowMath(); mm = wi.m; }
      if (!mm) return null;
      var rx = (cx - (mm.elementClientX || 0) - (mm.mouseOffsetX || 0)) * (mm.mouseMultiX || 1);
      var ry = (cy - (mm.elementClientY || 0) - (mm.mouseOffsetY || 0)) * (mm.mouseMultiY || 1);
      if (!isFinite(rx) || !isFinite(ry) || rx < 0 || ry < 0) return null;
      return { x: Math.round(rx), y: Math.round(ry) };
    } catch (_) { return null; }
  }
  var wxDragArm = null, wxDragBusy = false;
  var wxDragSuppress = 0;
  var wxSynthReleasing = false;
  function wxReleasePointer(cx, cy) {
    var ov = document.getElementById('overlayInput');
    if (!ov) return;
    wxSynthReleasing = true;
    try {
      ov.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: cx, clientY: cy, button: 0, buttons: 0, bubbles: true, cancelable: true, view: window }));
    } catch (_) {}
    try {
      ov.dispatchEvent(new MouseEvent('mouseup', { clientX: cx, clientY: cy, button: 0, buttons: 0, bubbles: true, cancelable: true, view: window }));
    } catch (_) {}
    setTimeout(function () { wxSynthReleasing = false; }, 120);
  }
  window.addEventListener('pointermove', function (e) {
    if (wxSynthReleasing) return;
    if (Date.now() < wxDragSuppress) { try { e.stopImmediatePropagation(); e.preventDefault(); } catch (_) {} }
  }, true);
  window.addEventListener('pointerup', function (e) {
    if (wxSynthReleasing) return;
    if (Date.now() < wxDragSuppress) { try { e.stopImmediatePropagation(); } catch (_) {} wxDragSuppress = 0; }
  }, true);
  window.addEventListener('pointerdown', function (e) {
    if (wxSynthReleasing) return;
    if (Date.now() < wxDragSuppress) { try { e.stopImmediatePropagation(); e.preventDefault(); } catch (_) {} }
  }, true);

  function wxWireDragOut() {
    var ov = document.getElementById('overlayInput');
    if (!ov || ov.__wxDragOutWired) return;
    ov.__wxDragOutWired = true;
    ov.addEventListener('pointerdown', function (e) {
      wxDragArm = null;
      if (e.button !== 0) return;
      var api = window.fnosWechat;
      if (!api || typeof api.dragOut !== 'function') return;
      wxDragArm = { x: e.clientX, y: e.clientY, t: Date.now(), fired: false };
      try { if (typeof api.warmBubbles === 'function') api.warmBubbles(); } catch (_) {}
    }, true);
    function wxDragFire() {
      if (!wxDragArm || wxDragArm.fired) return;
      wxDragArm.fired = true;
      var r = wxClientToRemote(wxDragArm.x, wxDragArm.y);
      if (!r) return;
      wxDragBusy = true;
      // 交给本机做拖拽源后，页面不再把鼠标动作转发给远端（否则会打乱远端右键菜单）
      var wxAx = Math.round(wxDragArm.x), wxAy = Math.round(wxDragArm.y);
      wxDragSuppress = Date.now() + 30000;
      wxReleasePointer(wxAx, wxAy);
      try { window.fnosWechat.dragOut({ rx: r.x, ry: r.y, cx: wxAx, cy: wxAy }); } catch (_) {}
      setTimeout(function () { wxDragBusy = false; }, 4000);
    }
    function wxDragOutside(e) {
      var M = 4;
      var w = window.innerWidth || 0, h = window.innerHeight || 0;
      return e.clientX < -M || e.clientY < -M || e.clientX > w + M || e.clientY > h + M;
    }
    function wxDragMove(e) {
      if (!wxDragArm || wxDragArm.fired || wxDragBusy) return;
      if (!(e.buttons & 1)) { wxDragArm = null; return; }
      var dx = e.clientX - wxDragArm.x, dy = e.clientY - wxDragArm.y;
      if (Math.abs(dx) + Math.abs(dy) < 18) return;
      if (Date.now() - wxDragArm.t < 140) return;
      // v5.12.9（2026-12-26 用户）：确认信号 = 指针拖出了客户端窗口（视口之外）；窗口内怎么拖都不触发
      if (!wxDragOutside(e)) return;
      wxDragFire();
    }
    ov.addEventListener('pointermove', wxDragMove, true);
    // 指针出窗后事件不一定还派发到 ov —— 再挂一层 window 监听 + 出窗兜底
    window.addEventListener('pointermove', function (e) { if (wxDragArm && !wxDragArm.fired) wxDragMove(e); }, true);
    document.documentElement.addEventListener('mouseleave', function (e) {
      if (!wxDragArm || wxDragArm.fired || wxDragBusy) return;
      if ((e.buttons & 1) === 0) { wxDragArm = null; return; }
      if (Date.now() - wxDragArm.t < 140) return;
      wxDragFire();
    });
    ov.addEventListener('pointerup', function () { wxDragArm = null; }, true);
    ov.addEventListener('pointercancel', function () { wxDragArm = null; }, true);
    document.addEventListener('wxh-drag-stage', function (e) {
      var dd = {};
      try { dd = JSON.parse(e.detail || '{}'); } catch (_) {}
      progShow({ id: 'dragout', title: '拖到本机', stage: dd.stage || '正在准备…', pct: 55, msg: dd.name || '' });
    });
    document.addEventListener('wxh-drag-end', function (e) {
      var dd = {};
      try { dd = JSON.parse(e.detail || '{}'); } catch (_) {}
      wxDragBusy = false;
      wxDragSuppress = Date.now() + 250;
      if (dd && dd.ok) progDone({ id: 'dragout', title: '拖到本机', stage: '拖出成功 ✓ 已交给你松手的地方', msg: dd.name || '', ttl: 2600 });
      else if (dd && dd.reason === 'ready') progDone({ id: 'dragout', title: '拖到本机', stage: dd.err || '文件已下到本机，再拖一次就秒出 ✓', msg: dd.name || '', ttl: 6000 });
      else if (dd && dd.reason === 'miss') progDone({ id: 'dragout', title: '拖到本机', stage: '先从文件气泡上按住再拖（这里不是文件）', ttl: 2200 });
      else if (dd && dd.reason === 'no-win') progFail({ id: 'dragout', title: '拖到本机', stage: '拖出失败：没找到微信窗口', msg: hintLine(dd), ttl: 8000 });
      else {
        // v5.8（D3）：用主进程传回的真实 err/hint（旧客户端没带才回退通用文案）
        var dmsg = (dd && (dd.err || dd.hint)) ? hintLine(dd) : '这次没拿到（图片/视频要等微信自己弹「另存为」，松手后稍等再试）';
        progFail({ id: 'dragout', title: '拖到本机', stage: '拖出失败', msg: dmsg, ttl: 8000 });
      }
    });
  }
  setTimeout(wxWireDragOut, 1500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(wxWireDragOut, 600); });

  window.addEventListener('resize', function () { __wxDiagSend('resize'); });
  var WX_DIAG_MODE = /[?&]diag=1/.test(location.search || '');
  if (WX_DIAG_MODE) document.addEventListener('pointerdown', function (e) { __wxDiagSend('down ' + Math.round(e.clientX) + ',' + Math.round(e.clientY)); }, true);
  // ---- v5.12.8（2026-12-26 用户）：页面状态自检 → 侧车 oplog「页面状态」 ----
  // 起因：「微信启动时一直显示飞牛 logo 画面」，但客户端日志 / 侧车日志 / 微信日志都没痕迹（页面自己不说话）。
  // 每 2s 采一次：文档 readyState、#app 渲染了什么、视频流 #stream 的尺寸/状态、selkies 最后一条日志、
  // WebSocket 事件、页面 error；只在变化时 POST 一次（另有 ev=stuck：加载完 15s 还没画面，每分钟一条）。
  (function () {
    if (window.__wxPageReport) return;
    window.__wxPageReport = true;
    var T0 = Date.now(), lastSig = '', lastStuck = 0, wsTail = [], errTail = [];
    function pushTail(a, m) { try { a.push(String(m).slice(0, 120)); if (a.length > 6) a.shift(); } catch (_) {} }
    try {
      if (window.WebSocket && !window.WebSocket.__wxWrapped) {
        var WP = new Proxy(window.WebSocket, { construct: function (T, a) {
          var w = new T(a[0], a[1]);
          try {
            pushTail(wsTail, 'new ' + String(a[0] || '').replace(/^wss?:\/\//, '').slice(0, 70));
            w.addEventListener('open', function () { pushTail(wsTail, 'open'); });
            w.addEventListener('close', function (e) { pushTail(wsTail, 'close ' + (e && e.code)); });
            w.addEventListener('error', function () { pushTail(wsTail, 'error'); });
          } catch (_) {}
          return w;
        } });
        try { WP.__wxWrapped = true; } catch (_) {}
        window.WebSocket = WP;
      }
    } catch (_) {}
    var errDetail = null, hookTail = [];
    // ---- v5.12.12（用户 23:04「没修的问题通过增强日志来实现」）：js-err 采证增强 ----
    // 页面偶发 Uncaught SyntaxError: missing ) after argument list @<页面URL> ln 1，没有列号/来源。
    // 这里把「脚本清单 / 脚本资源 / 动态脚本·eval·setAttribute(on*) 痕迹」在报错当刻一起送出。
    try {
      if (!window.__wxHook12) {
        window.__wxHook12 = 1;
        try {
          var _ce12 = Document.prototype.createElement;
          Document.prototype.createElement = function (t) {
            try { if (String(t).toLowerCase() === 'script') pushTail(hookTail, 'createElement(script)'); } catch (_) {}
            return _ce12.apply(this, arguments);
          };
        } catch (_) {}
        try {
          var _sd12 = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
          if (_sd12 && _sd12.set) Object.defineProperty(HTMLScriptElement.prototype, 'src', {
            configurable: true, enumerable: _sd12.enumerable, get: _sd12.get,
            set: function (v) { try { pushTail(hookTail, 'script.src=' + String(v).slice(0, 90)); } catch (_) {} return _sd12.set.call(this, v); }
          });
        } catch (_) {}
        try {
          var _sa12 = Element.prototype.setAttribute;
          Element.prototype.setAttribute = function (n, v) {
            try {
              var nl12 = String(n).toLowerCase();
              if (nl12.slice(0, 2) === 'on' || nl12 === 'srcdoc' || (nl12 === 'src' && String(this.tagName || '').toLowerCase() === 'script') || /^javascript:/i.test(String(v))) {
                pushTail(hookTail, 'setAttribute ' + nl12 + ' <' + String(this.tagName || '').toLowerCase() + '> ' + String(v).slice(0, 70));
              }
            } catch (_) {}
            return _sa12.apply(this, arguments);
          };
        } catch (_) {}
        try { var _ev12 = window.eval; window.eval = function (s) { try { pushTail(hookTail, 'eval ' + String(s).slice(0, 90)); } catch (_) {} return _ev12.apply(this, arguments); }; } catch (_) {}
        try { var _fn12 = window.Function; window.Function = function () { try { pushTail(hookTail, 'Function ' + String(arguments[arguments.length - 1]).slice(0, 80)); } catch (_) {} return _fn12.apply(null, arguments); }; } catch (_) {}
        try { var _dw12 = Document.prototype.write; Document.prototype.write = function () { try { pushTail(hookTail, 'document.write ' + String(arguments[0] || '').slice(0, 80)); } catch (_) {} return _dw12.apply(this, arguments); }; } catch (_) {}
      }
    } catch (_) {}
    function jsv12() {
      var o = {};
      try {
        var ss = document.scripts || [], a = [];
        for (var i = 0; i < ss.length && i < 16; i++) {
          var s = ss[i];
          a.push(String(s.src || '(inline)').replace(/^https?:\/\/[^\/]+/, '').slice(0, 90) + '|' + String(s.type || '').slice(0, 16) + '|' + String((s.textContent || '').length));
        }
        o.sc = a;
      } catch (_) {}
      try {
        var rr = performance.getEntriesByType('resource') || [], b = [];
        for (var j = 0; j < rr.length; j++) {
          var r = rr[j];
          if (r.initiatorType === 'script' || /\.js(\?|$)/.test(String(r.name || ''))) b.push(String(r.name).replace(/^https?:\/\/[^\/]+/, '').slice(0, 80) + '|' + Math.round(r.duration || 0));
        }
        o.rr = b.slice(-12);
      } catch (_) {}
      try { o.hk = hookTail.slice(-8); } catch (_) {}
      return o;
    }
    try {
      window.addEventListener('error', function (e) {
        var m12 = String((e && e.message) || (e && e.type) || '');
        var fn12 = String((e && e.filename) || '');
        var ln12 = (e && e.lineno) || 0, col12 = (e && e.colno) || 0;
        pushTail(errTail, 'error ' + m12 + ' @' + fn12.slice(-40) + ':' + ln12 + ':' + col12);
        try {
          var st12 = '';
          try { st12 = String((e && e.error && e.error.stack) || '').slice(0, 300); } catch (_) {}
          errDetail = { msg: m12.slice(0, 200), nm: String((e && e.error && e.error.name) || ''), file: fn12.slice(0, 120), ln: ln12, col: col12, st: st12 };
          var j12 = jsv12();
          for (var k12 in j12) errDetail[k12] = j12[k12];
          send('jserr');
        } catch (_) {}
      }, true);
      window.addEventListener('unhandledrejection', function (e) { pushTail(errTail, 'reject ' + String((e && e.reason) || '')); });
      var ce = console.error;
      console.error = function () { try { pushTail(errTail, 'console.error ' + Array.prototype.join.call(arguments, ' ')); } catch (_) {} return ce.apply(console, arguments); };
    } catch (_) {}
    function snap(ev) {
      var v = document.getElementById('stream') || document.querySelector('video');
      var app = document.getElementById('app');
      var lg = (window.selkiesLogs && window.selkiesLogs.log) || [];
      var kd = [];
      try { if (app) for (var i = 0; i < app.children.length && i < 5; i++) { var c = app.children[i]; kd.push((c.tagName || '') + '#' + (c.id || '') + '.' + String(c.className || '').slice(0, 24)); } } catch (_) {}
      var o12 = { ev: ev, ti: String(document.title || '').slice(0, 40), rs: document.readyState, hd: document.hidden ? 1 : 0,
        app: app ? app.children.length : -1, kd: kd,
        vid: v ? [v.videoWidth || 0, v.videoHeight || 0, v.readyState, v.paused ? 1 : 0, Math.round(v.currentTime || 0)] : null,
        sl: lg.length ? String(lg[lg.length - 1]).slice(0, 110) : '', ws: wsTail.slice(-3), err: errTail.slice(-2),
        up: Math.round((Date.now() - T0) / 1000) };
      if (ev === 'jserr' && errDetail) o12.jd = errDetail;
      return o12;
    }
    function send(ev) {
      try {
        var body = JSON.stringify(snap(ev));
        apiFetch('/api/clientlog', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: body }).catch(function () {});
      } catch (_) {}
    }
    function tick() {
      try {
        var o = snap('t');
        var sig = [o.rs, o.hd, o.app, o.kd.join(','), o.vid ? o.vid[0] + 'x' + o.vid[1] + ':' + o.vid[2] + ':' + o.vid[3] : '-', o.sl, o.ws.join('|'), o.err.join('|')].join(' | ');
        if (sig !== lastSig) { lastSig = sig; send('state'); }
        var bad = o.rs === 'complete' && (!o.vid || !o.vid[0]);
        if (bad) { if (!lastStuck) lastStuck = Date.now(); if (Date.now() - lastStuck > 60000) { lastStuck = Date.now(); send('stuck'); } } else lastStuck = 0;
      } catch (_) {}
    }
    setTimeout(function () { send('boot'); }, 2500);
    setInterval(tick, 2000);
  })();
})();
