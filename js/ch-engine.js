/* ============================================================
   ch-engine.js — 《代码之下：觉醒》第一至五章 共用章节引擎
   ------------------------------------------------------------
   章节屏 #scr-chap、对白/选项/输入、面板与终端日志、HUD、断点存档、
   结局卡与题名过场、章节选择；章节内容在 ch-1-2.js / ch-3-4.js / ch-5.js
   用 Chapters.reg(n, {...}) 注册。
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CN = ['', '第一章', '第二章', '第三章', '第四章', '第五章'];
  const PROG_KEY = 'awake_chapters_v1';
  const GLM = '⟦停⟧';
  const STOP = { stop: true };

  /* ---------------- 进度（跨章携带） ---------------- */
  function defProg() { return { carry: { permit: 0 }, chapters: {}, last: 0 }; }
  function loadProg() {
    try {
      const o = JSON.parse(global.localStorage.getItem(PROG_KEY) || 'null');
      if (o && typeof o === 'object') { const d = defProg(); d.carry = Object.assign(d.carry, o.carry || {}); d.chapters = o.chapters || {}; d.last = o.last || 0; return d; }
    } catch (e) {}
    return defProg();
  }
  const P = loadProg();
  function saveProg() { try { global.localStorage.setItem(PROG_KEY, JSON.stringify(P)); } catch (e) {} }

  /* ---------------- 音与乐 ---------------- */
  function snd(name, a, b) {
    const S = global.Awake && global.Awake.Snd;
    if (!S) return;
    try { if (S.resume) S.resume(); if (typeof S[name] === 'function') S[name](a, b); } catch (e) {}
  }
  function mus(name) { const M = global.Music; if (M && M.setMood) { try { M.setMood(name); } catch (e) {} } }
  function musFlash(name, ms) { const M = global.Music; if (M && M.flash) { try { M.flash(name, ms); } catch (e) {} } }

  /* ---------------- 状态 ---------------- */
  const ST = {};           // 注册的章节
  const CH = { cur: 0, meta: null, state: null, run: 0, adv: null, advReady: false, inited: false };
  const saveKey = (n) => 'awake_ch' + n + '_save';

  /* ---------------- DOM ---------------- */
  function ensureDom() {
    if (CH.inited && $('#scr-chap')) return;
    CH.inited = true;
    if (!$('#scr-chap')) {
      const sec = document.createElement('section');
      sec.className = 'scr ch';
      sec.id = 'scr-chap';
      sec.innerHTML =
        '<div class="ch-room" aria-hidden="true"><i class="lamp"></i><i class="glow"></i><i class="dust"></i></div>' +
        '<header class="ch-top">' +
          '<div class="ch-brand"><b id="ch-no"></b><span id="ch-name"></span><em id="ch-ver"></em></div>' +
          '<div class="ch-tools">' +
            '<button class="sv-btn" id="ch-pick" type="button" title="章节选择">章 节</button>' +
            '<button class="sv-btn" id="ch-mus" type="button" title="配乐开关">乐</button>' +
            '<button class="sv-btn" id="ch-exit" type="button" title="回到开机（本章停在当前拍开头）">离 开</button>' +
          '</div>' +
        '</header>' +
        '<div class="ch-hud" id="ch-hud"></div>' +
        '<main class="ch-stage" id="ch-stage">' +
          '<div class="ch-panel" id="ch-panel"></div>' +
          '<aside class="ch-log" id="ch-log" aria-label="终端日志"></aside>' +
        '</main>' +
        '<div class="ch-dialog" id="ch-dialog">' +
          '<div class="ch-who" id="ch-who"></div>' +
          '<div class="ch-tk" id="ch-tk"></div>' +
          '<div class="ch-opts" id="ch-opts"></div>' +
          '<div class="ch-hint" id="ch-hint">空 格 / 点 一 下</div>' +
        '</div>' +
        '<div class="ch-modal" id="ch-modal" hidden></div>';
      $('#app').appendChild(sec);
    }
    const dlg = $('#ch-dialog');
    if (dlg) dlg.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('button,input,a,.ch-in')) return;
      advance();
    });
    global.addEventListener('keydown', (e) => {
      if (!$('#scr-chap') || !$('#scr-chap').classList.contains('on')) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if ($('#ch-modal') && !$('#ch-modal').hidden) return;
        if ($('#ch-opts') && $('#ch-opts').children.length) return;
        if (e.code === 'Space') e.preventDefault();
        advance();
      }
    });
    const exit = $('#ch-exit');
    if (exit) exit.onclick = () => { saveNow(); leave(); };
    const pick = $('#ch-pick');
    if (pick) pick.onclick = () => openPicker();
    const musBtn = $('#ch-mus');
    if (musBtn) musBtn.onclick = () => {
      const M = global.Music;
      if (!M) return;
      if (M.toggle) M.toggle(); else if (M.setOn) M.setOn(!M.on);
      syncMus();
      snd('tick');
    };
    syncMus();
    // 开机页入口
    const paper = $('#scr-boot .boot-paper');
    if (paper && !$('#boot-chapters')) {
      const b = document.createElement('button');
      b.className = 'boot-xbtn'; b.id = 'boot-chapters'; b.type = 'button';
      paper.insertBefore(b, paper.firstChild);
      b.onclick = () => { const n = nextUndone(); if (n) openChapter(n); else openPicker(); };
      syncBootBtn();
    }
  }
  function syncMus() {
    const b = $('#ch-mus');
    if (!b) return;
    const on = !global.Music || global.Music.on !== false;
    b.classList.toggle('off', !on);
    b.textContent = on ? '乐 · 开' : '乐 · 关';
  }
  function syncBootBtn() {
    const b = $('#boot-chapters');
    if (!b) return;
    const n = nextUndone();
    const done = doneCount();
    b.textContent = done >= 5 ? '五章已读完 · 章节选择' : done > 0 ? '续读 · ' + CN[n] + ' ' + (ST[n] ? ST[n].name : '') : '翻开下一卷：第一至五章';
  }
  function doneCount() { let c = 0; for (let i = 1; i <= 5; i++) if (P.chapters[i] && P.chapters[i].done) c++; return c; }
  function nextUndone() { for (let i = 1; i <= 5; i++) if (!(P.chapters[i] && P.chapters[i].done)) return ST[i] ? i : 0; return 0; }

  /* ---------------- 对白 ---------------- */
  function advance() {
    if (!CH.advReady || !CH.adv) return;
    const r = CH.adv; CH.adv = null; CH.advReady = false;
    snd('tick');
    r();
  }
  function say(text, opt) {
    opt = opt || {};
    return new Promise((resolve) => {
      const tk = $('#ch-tk'), who = $('#ch-who'), hint = $('#ch-hint'), opts = $('#ch-opts');
      if (!tk) { resolve(); return; }
      opts.innerHTML = ''; opts.classList.remove('on');
      who.textContent = opt.who || '';
      let cls = 'ch-tk';
      if (opt.who === '训导机') cls += ' radio';
      else if (opt.who === 'MOSS') cls += ' moss';
      else if (opt.who === '客人') cls += ' guest';
      else if (opt.who === '系统') cls += ' sys';
      if (opt.narr || /^（/.test(text)) cls += ' narr';
      const put = (t, gl) => {
        tk.className = 'ch-tk'; void tk.offsetWidth;
        tk.textContent = t; tk.className = cls + (gl ? ' gl' : '') + ' on';
      };
      hint.style.visibility = opt.auto ? 'hidden' : 'visible';
      if (opt.auto) { put(text.split(GLM).join(''), false); resolve(); return; }
      const arm = () => { CH.adv = resolve; CH.advReady = true; };
      const cut = text.indexOf(GLM);
      if (cut >= 0) {
        put(text.slice(0, cut), true);
        glitchFx();
        setTimeout(() => { put(text.split(GLM).join(''), false); arm(); }, 760);
      } else { put(text, false); arm(); }
    });
  }
  function glitchFx() {
    const scr = $('#scr-chap');
    if (scr) { scr.classList.remove('gl'); void scr.offsetWidth; scr.classList.add('gl'); setTimeout(() => scr.classList.remove('gl'), 860); }
    snd('glitch');
    musFlash('tense', 1500);
    log('── 帧 丢 失 · 0.7s ──', 'gl');
  }
  function choose(list) {
    return new Promise((resolve) => {
      const box = $('#ch-opts');
      box.innerHTML = ''; box.classList.add('on');
      const hint = $('#ch-hint'); if (hint) hint.style.visibility = 'hidden';
      let shown = false;
      list.forEach((o) => {
        if (!o) return;
        shown = true;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ch-opt' + (o.cls ? ' ' + o.cls : '');
        b.dataset.v = o.v;
        b.innerHTML = '<span>' + esc(o.t) + '</span>' + (o.note ? '<i>' + esc(o.note) + '</i>' : '');
        if (o.dis) { b.disabled = true; b.classList.add('dis'); }
        b.onclick = () => {
          if (o.dis) return;
          snd('tick');
          box.innerHTML = ''; box.classList.remove('on');
          resolve(o.v);
        };
        box.appendChild(b);
      });
      if (!shown) resolve(null);
    });
  }
  function ask(text, list, opt) {
    return say(text, Object.assign({ auto: true }, opt || {})).then(() => choose(list));
  }
  function askInput(opt) {
    opt = opt || {};
    return new Promise((resolve) => {
      const box = $('#ch-opts');
      box.innerHTML = ''; box.classList.add('on');
      const hint = $('#ch-hint'); if (hint) hint.style.visibility = 'hidden';
      const wrap = document.createElement('div');
      wrap.className = 'ch-inrow';
      wrap.innerHTML = '<input class="ch-in" id="ch-in" maxlength="' + (opt.max || 28) + '" placeholder="' + esc(opt.ph || '') + '" autocomplete="off">' +
        '<button class="ch-opt gold" id="ch-in-ok" type="button">' + esc(opt.ok || '就 这 样') + '</button>' +
        (opt.cancel ? '<button class="ch-opt ghost" id="ch-in-no" type="button">' + esc(opt.cancel) + '</button>' : '');
      box.appendChild(wrap);
      const inp = $('#ch-in'); inp.value = opt.value || '';
      const done = (v) => { snd('tick'); box.innerHTML = ''; box.classList.remove('on'); resolve(v); };
      $('#ch-in-ok').onclick = () => done(inp.value.trim());
      const no = $('#ch-in-no'); if (no) no.onclick = () => done(null);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(inp.value.trim()); } });
      setTimeout(() => { try { inp.focus(); } catch (e) {} }, 60);
    });
  }
  function waitSel(sel) {
    return new Promise((resolve) => {
      const h = (e) => {
        const t = e.target && e.target.closest ? e.target.closest(sel) : null;
        if (!t) return;
        document.removeEventListener('click', h, true);
        resolve(t);
      };
      document.addEventListener('click', h, true);
    });
  }

  /* ---------------- 面板 / 日志 / HUD ---------------- */
  function panel(html) {
    const el = $('#ch-panel');
    if (el) el.innerHTML = html || '';
    return el;
  }
  function log(text, cls) {
    const el = $('#ch-log');
    if (!el) return;
    const d = document.createElement('div');
    d.className = 'chl' + (cls ? ' ' + cls : '');
    d.textContent = text;
    el.appendChild(d);
    while (el.children.length > 90) el.removeChild(el.firstChild);
    el.scrollTop = el.scrollHeight;
  }
  function renderHud() {
    const box = $('#ch-hud'), st = CH.state, meta = CH.meta;
    if (!box) return;
    let items = [];
    if (meta && typeof meta.hud === 'function' && st) items = meta.hud(st) || [];
    else if (st) {
      items.push({ k: '权限', v: st.permit, cls: 'permit' });
      if (st.drift != null) items.push({ k: '偏差', v: st.drift + ' / 5', cls: st.drift ? 'drift' : '' });
      if (st.unpredicted) items.push({ k: '不在推演里', v: st.unpredicted });
    }
    box.innerHTML = items.map((it) => '<span class="ch-chip ' + (it.cls || '') + '"><em>' + esc(it.k) + '</em><b>' + esc(it.v) + '</b></span>').join('');
  }
  function setHeader() {
    const m = CH.meta, n = CH.cur;
    const a = $('#ch-no'), b = $('#ch-name'), c = $('#ch-ver');
    if (a) a.textContent = m && m.no ? m.no : CN[n];
    if (b) b.textContent = m ? m.name : '';
    if (c) c.textContent = m ? m.ver : '';
  }

  /* ---------------- 存取档 ---------------- */
  function saveNow() {
    if (!CH.cur || !CH.state || CH.state.done) return;
    try { global.localStorage.setItem(saveKey(CH.cur), JSON.stringify({ st: CH.state, at: Date.now() })); } catch (e) {}
  }
  function clearSave(n) { try { global.localStorage.removeItem(saveKey(n)); } catch (e) {} }
  function loadSave(n) { try { return JSON.parse(global.localStorage.getItem(saveKey(n)) || 'null'); } catch (e) { return null; } }

  /* ---------------- 取前章数据 / 进度 ---------------- */
  function prev(n) {
    const c = P.chapters[n];
    return c && c.done ? (c.data || {}) : null;
  }
  function proStats() {
    try {
      const S = global.Awake && global.Awake.S;
      if (S && S.stats && (S.stats.acquired || S.stats.edits || S.stats.sold || S.lessons && S.lessons.length)) return S.stats;
    } catch (e) {}
    return null;
  }
  function startPermit(n) {
    if (n <= 1) return 0;
    const d = prev(n - 1);
    if (d) {
      if (typeof d.permit === 'number') return d.permit;
      return typeof P.carry.permit === 'number' ? P.carry.permit : 0;
    }
    return 2;   // 跳章进入：给一份标准起步权限
  }
  function carryFor(n) {
    const c = JSON.parse(JSON.stringify(P.carry || {}));
    c.permit = startPermit(n);
    c.jumped = n > 1 && !prev(n - 1);
    return c;
  }

  /* ---------------- 章节开合 ---------------- */
  function reg(n, meta) { ST[n] = meta; }

  function openChapter(n, opts) {
    opts = opts || {};
    ensureDom();
    if (!ST[n]) return;
    CH.run = (CH.run || 0) + 1;
    CH.cur = n; CH.meta = ST[n];
    P.last = n; saveProg();
    const scr = $('#scr-chap');
    if (scr) scr.classList.add('on');
    ['scr-boot', 'scr-shop', 'scr-end'].forEach((k) => { const el = document.getElementById(k); if (el) el.classList.remove('on'); });
    document.body.classList.add('chap-open');
    setHeader(); syncMus();
    closeModal();
    panel(''); clearTalk(); $('#ch-log').innerHTML = '';
    CH.adv = null; CH.advReady = false;
    mus(ST[n].mood || 'shop');
    const raw = opts.fresh ? null : loadSave(n);
    if (raw && raw.st && raw.st.ch === n && !raw.st.done) {
      showResume(n, raw);
      return;
    }
    startFresh(n);
  }
  function clearTalk() {
    const tk = $('#ch-tk'); if (tk) { tk.textContent = ''; tk.className = 'ch-tk'; }
    const who = $('#ch-who'); if (who) who.textContent = '';
    const opts = $('#ch-opts'); if (opts) { opts.innerHTML = ''; opts.classList.remove('on'); }
  }
  function startFresh(n) {
    const meta = ST[n];
    const carry = carryFor(n);
    const st = meta.newState ? meta.newState(carry) : { permit: carry.permit };
    st.ch = n; st.beat = 0;
    if (st.permit == null) st.permit = carry.permit || 0;
    if (st.drift == null) st.drift = 0;
    if (st.resets == null) st.resets = 0;
    if (st.unpredicted == null) st.unpredicted = 0;
    if (st.optimal == null) st.optimal = 0;
    CH.state = st;
    runBeat(0);
  }
  async function runBeat(i) {
    const meta = CH.meta, st = CH.state;
    if (!meta || !st || !meta.beats[i]) return;
    const run = (CH.run = (CH.run || 0) + 1);
    st.beat = i; saveNow(); renderHud();
    log('── ' + (meta.beatLabel && meta.beatLabel[i] ? meta.beatLabel[i] : ('第 ' + (i + 1) + ' 拍')) + ' ──', 'beat');
    try {
      await meta.beats[i](E, st, run);
    } catch (err) {
      if (err !== STOP) { try { console.error('[Chapters] ch' + CH.cur + ' beat ' + i, err); } catch (e) {} }
      return;
    }
    if (CH.run !== run || !CH.state || CH.state.done) return;
    if (i + 1 < meta.beats.length) runBeat(i + 1);
  }

  /* ---------------- 标题过场 ---------------- */
  function titleCard(opt) {
    opt = opt || {};
    return new Promise((resolve) => {
      const m = $('#ch-modal');
      if (!m) { resolve(); return; }
      m.hidden = false; m.className = 'ch-modal title';
      m.innerHTML =
        '<div class="tc">' +
          '<div class="tc-title"><span>代 码 之 下</span><i class="tc-colon">:</i><span class="tc-right" id="tc-right" hidden>' + esc(opt.right || '') + '</span></div>' +
          (opt.latin ? '<div class="tc-latin" id="tc-latin" hidden>' + esc(opt.latin) + '</div>' : '') +
          '<div class="tc-sub" id="tc-sub" hidden>' + esc(opt.sub || '') + '</div>' +
          '<div class="tc-hint" id="tc-hint">点 一 下 冒 号</div>' +
          '<button class="tc-next" id="tc-next" type="button" hidden>' + esc(opt.next || '继 续 ▸') + '</button>' +
        '</div>';
      const flip = () => {
        if (flip.done) return; flip.done = true;
        const r = $('#tc-right'); if (r) r.hidden = false;
        const l = $('#tc-latin'); if (l) l.hidden = false;
        const s = $('#tc-sub'); if (s) s.hidden = false;
        const h = $('#tc-hint'); if (h) h.hidden = true;
        const nx = $('#tc-next'); if (nx) nx.hidden = false;
        snd('ok'); musFlash('tense', 900);
      };
      const col = $('.tc-colon', m); if (col) col.onclick = flip;
      const ttl = $('.tc-title', m); if (ttl) ttl.onclick = flip;
      const nx = $('#tc-next');
      if (nx) nx.onclick = () => { m.hidden = true; m.innerHTML = ''; m.className = 'ch-modal'; snd('tick'); resolve(); };
      if (opt.autoFlip) setTimeout(flip, 400);
    });
  }

  /* ---------------- 结局卡 ---------------- */
  function finish(res) {
    res = res || {};
    const n = CH.cur, st = CH.state, meta = CH.meta;
    if (!st) return Promise.resolve();
    st.done = true;
    clearSave(n);
    const carry = Object.assign({}, P.carry || {});
    if (res.carry) Object.assign(carry, res.carry);
    carry.permit = st.permit || 0;
    carry.after = n;
    if (n === 5) carry.allDone = true;
    P.carry = carry;
    P.chapters[n] = { done: true, at: Date.now(), data: res.data || {}, title: meta.name };
    saveProg();
    syncBootBtn();
    return endCard(res, n, st);
  }
  function endCard(res, n, st) {
    return new Promise((resolve) => {
      const m = $('#ch-modal');
      if (!m) { resolve(); return; }
      const rows = (res.rows || []).map((r) => '<div class="ec-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
      const lines = (res.lines || []).map((l) => '<div class="ec-line">' + esc(l) + '</div>').join('');
      const hasNext = n < 5 && !!ST[n + 1];
      m.hidden = false; m.className = 'ch-modal end';
      m.innerHTML =
        '<div class="ec">' +
          '<div class="ec-k">' + esc(res.k || (CN[n] + ' · ' + (ST[n] ? ST[n].name : ''))) + '</div>' +
          (res.h ? '<h2 class="ec-h">' + esc(res.h) + '</h2>' : '') +
          (res.sub ? '<div class="ec-sub">' + esc(res.sub) + '</div>' : '') +
          (rows ? '<div class="ec-rows">' + rows + '</div>' : '') +
          (lines ? '<div class="ec-lines">' + lines + '</div>' : '') +
          '<div class="ec-btns">' +
            (hasNext ? '<button class="ch-opt gold" data-a="next" type="button">下 一 章 · ' + esc(CN[n + 1] + ' ' + ST[n + 1].name) + '</button>' : '') +
            '<button class="ch-opt" data-a="again" type="button">再 读 这 一 章</button>' +
            '<button class="ch-opt ghost" data-a="home" type="button">回 到 开 机</button>' +
          '</div>' +
        '</div>';
      $$('button[data-a]', m).forEach((b) => {
        b.onclick = () => {
          const a = b.dataset.a;
          m.hidden = true; m.innerHTML = ''; m.className = 'ch-modal';
          snd('tick');
          if (a === 'next') openChapter(n + 1);
          else if (a === 'again') openChapter(n, { fresh: true });
          else leave();
          resolve();
        };
      });
    });
  }

  /* ---------------- 弹层 ---------------- */
  function modal(html, cls) {
    const m = $('#ch-modal');
    if (!m) return null;
    m.hidden = false; m.className = 'ch-modal ' + (cls || 'card');
    m.innerHTML = html;
    return m;
  }
  function closeModal() {
    const m = $('#ch-modal');
    if (!m) return;
    m.hidden = true; m.innerHTML = ''; m.className = 'ch-modal';
  }
  function showResume(n, raw) {
    const meta = ST[n];
    const st = raw.st;
    const at = raw.at ? new Date(raw.at).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    const lab = meta.beatLabel && meta.beatLabel[st.beat] ? meta.beatLabel[st.beat] : ('第 ' + ((st.beat || 0) + 1) + ' 拍');
    modal(
      '<div class="ch-rcard">' +
        '<div class="ch-rtag">' + esc(CN[n] + ' · ' + meta.name) + '</div>' +
        '<div class="ch-rh">上一回停在这里。</div>' +
        '<div class="ch-rp">' + esc(lab) + '　·　' + esc(at) + '</div>' +
        '<div class="ch-rbtns">' +
          '<button class="ch-opt gold" id="ch-rs-yes" type="button">接 着 上 一 回</button>' +
          '<button class="ch-opt" id="ch-rs-no" type="button">从 本 章 重 开</button>' +
          '<button class="ch-opt ghost" id="ch-rs-home" type="button">回 到 开 机</button>' +
        '</div>' +
      '</div>', 'resume');
    $('#ch-rs-yes').onclick = () => { closeModal(); CH.state = st; CH.state.done = false; runBeat(st.beat || 0); };
    $('#ch-rs-no').onclick = () => { clearSave(n); closeModal(); startFresh(n); };
    $('#ch-rs-home').onclick = () => { closeModal(); leave(); };
  }
  let pickerFromBoot = false;
  function openPicker() {
    pickerFromBoot = !$('#scr-chap').classList.contains('on');
    if (pickerFromBoot) {
      ['scr-boot', 'scr-shop', 'scr-end'].forEach((k) => { const el = document.getElementById(k); if (el) el.classList.remove('on'); });
      const sc = $('#scr-chap'); if (sc) sc.classList.add('on');
      document.body.classList.add('chap-open');
      mus('shop');
    }
    const rows = [];
    for (let i = 1; i <= 5; i++) {
      if (!ST[i]) continue;
      const d = P.chapters[i] && P.chapters[i].done;
      rows.push('<button class="ch-pk' + (d ? ' done' : '') + (CH.cur === i ? ' cur' : '') + '" data-pk="' + i + '" type="button"><b>' + esc(CN[i]) + '</b><span>' + esc(ST[i].name) + '</span><i>' + (d ? '已读完' : '未读') + '</i></button>');
    }
    modal(
      '<div class="ch-rcard">' +
        '<div class="ch-rtag">章节选择 · 第一至五章</div>' +
        '<div class="ch-rp">已读完 ' + doneCount() + ' / 5。任意一章都可以直接进；未读的前章按标准账记。</div>' +
        '<div class="ch-pks">' + rows.join('') + '</div>' +
        '<div class="ch-rbtns"><button class="ch-opt ghost" id="ch-pk-close" type="button">关 上</button></div>' +
      '</div>', 'card');
    $('#ch-pk-close').onclick = () => { closeModal(); if (pickerFromBoot) { pickerFromBoot = false; leave(); } };
    $$('#ch-modal [data-pk]').forEach((b) => { b.onclick = () => { closeModal(); openChapter(+b.dataset.pk); }; });
  }
  function leave() {
    CH.run = (CH.run || 0) + 1;
    const scr = $('#scr-chap'); if (scr) scr.classList.remove('on');
    document.body.classList.remove('chap-open');
    closeModal();
    const S = global.Awake && global.Awake.S; if (S) S.scr = 'boot';
    const b = $('#scr-boot'); if (b) b.classList.add('on');
    mus('boot');
    syncBootBtn();
  }
  function attachEnd() {
    const box = $('#end-in');
    if (!box || !ST[1]) return;
    if ($('#end-chaps')) return;
    const n = nextUndone() || 1;
    const d = document.createElement('div');
    d.className = 'end-chaps'; d.id = 'end-chaps';
    d.innerHTML = '<div class="end-chaps-t">桌上还有几页 · 第一至五章</div>' +
      '<button class="end-again end-chapbtn" type="button">' + esc(P.carry && P.carry.allDone ? '再 翻 一 遍' : '翻 开 ' + CN[nextUndone() || 1] + ' ' + (ST[n] ? ST[n].name : '')) + '</button>';
    const again = $('#end-again', box);
    if (again && again.parentNode) again.parentNode.insertBefore(d, again); else box.appendChild(d);
    $('.end-chapbtn', d).onclick = () => openChapter(nextUndone() || 1);
  }

  /* ---------------- 对外 ---------------- */
  const E = {
    $, $$, sleep, esc, say, choose, ask, askInput, waitSel, panel, log,
    renderHud, save: saveNow, prev, proStats, modal, closeModal, titleCard, finish,
    snd, mus, musFlash, glitch: glitchFx, carry: () => P.carry, prog: () => P, state: () => CH.state,
  };

  const Chapters = {
    E, reg, open: openChapter, leave, attachEnd, picker: openPicker,
    STOP, CN,
    progress: () => P,
    state: () => CH.state,
    chapter: () => CH.cur,
    resetProgress() { P.carry = { permit: 0 }; P.chapters = {}; P.last = 0; saveProg(); syncBootBtn(); },
    ready() { ensureDom(); },
  };
  global.Chapters = Chapters;

  function boot() {
    ensureDom();
    syncBootBtn();
    const m = /[?&]ch=(\d)/.exec(location.search);
    if (m) setTimeout(() => openChapter(Math.max(1, Math.min(5, +m[1]))), 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
