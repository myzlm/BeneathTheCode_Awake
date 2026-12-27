/* ============================================================
   cross.js — 联动 · 第四面（匣内：觉醒的六面匣）
   ------------------------------------------------------------
   这一头是客：只报自己的格名、推门，和按住「推开」。
   影子在对面那台 4D 校准台上；开不开，看它读出来的棱。
   ============================================================ */
(function (global) {
  'use strict';

  const C = global.CoopCore;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'];
  const FLABEL = { front: '前', back: '后', left: '左', right: '右', top: '上', bottom: '下' };

  const In = {
    active: false, inited: false, peer: false,
    st: null, link: null, prevScr: 'boot', prevOn: false,
    lastPos: '', _logI: -1, endShown: false,
    rot: { x: -20, y: -28 }, drag: null, dragMoved: false,
    localHold: false, holdSpace: false,
    flashT: 0, shakeT: 0, waitT: 0, gazeT: 0, calT: 0,
    introOn: false, introI: 0, _sayT: 0, _sayClr: 0,
  };

  /* ---------------- 渲染 ---------------- */
  function applyCubeRot() {
    const cube = $('#xw-cube');
    if (cube) cube.style.transform = 'rotateX(' + In.rot.x + 'deg) rotateY(' + In.rot.y + 'deg)';
  }

  function buildCube(names) {
    const cube = $('#xw-cube');
    if (!cube) return;
    cube.innerHTML = names.map((n, i) => {
      const f = FACES[i];
      return '<button class="xw-f f-' + f + '" data-name="' + esc(n) + '" type="button">' +
        '<span class="xw-ft">' + FLABEL[f] + '</span><b>' + esc(n) + '</b><i>推 开</i></button>';
    }).join('');
  }

  function buildDoors(names) {
    const box = $('#xw-doors');
    if (!box) return;
    box.innerHTML = names.map((n) =>
      '<button class="xw-door" data-name="' + esc(n) + '" type="button"><span>推</span><b>' + esc(n) + '</b></button>'
    ).join('');
  }

  function syncLink() {
    const peer = !!(In.peer && In.st);
    const el = $('#xw-link');
    if (el) {
      el.classList.toggle('on', peer);
      el.innerHTML = '<i></i>另 一 端：' + (peer ? '在 线' : '不 在 线');
    }
    const w = $('#xw-wait');
    if (w) w.classList.toggle('on', !peer);
    const ws = $('#xw-ws');
    if (ws) ws.textContent = peer ? '' : '正 在 等 它 应 声……';
  }

  function shake() {
    const stage = $('#xw-stage');
    if (!stage) return;
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    clearTimeout(In.shakeT);
    In.shakeT = setTimeout(() => stage.classList.remove('shake'), 420);
  }

  function flashCal() {
    const el = $('#xw-flash');
    if (!el) return;
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
    clearTimeout(In.flashT);
    In.flashT = setTimeout(() => el.classList.remove('on'), 1700);
  }

  function render(gazeUp, calUp) {
    const st = In.st;
    const scr = $('#scr-cross');
    if (!st) {
      syncLink();
      const tp0 = $('#xw-tip');
      if (tp0) tp0.textContent = C.tipIn(null);
      return;
    }
    const hidden = C.isHidden(st.R, st.pos);
    const cell = $('#xw-cell');
    if (cell) {
      cell.textContent = C.nameOf(st.pos);
      cell.classList.toggle('hid', hidden);
      cell.classList.toggle('exit', st.pos === C.EXIT);
    }
    const sub = $('#xw-wsub');
    if (sub) {
      sub.textContent = hidden ? '叠 影 压 着 这 一 格。六 面 都 推 不 开。'
        : (st.pos === C.EXIT ? '你 站 在 缝 上 了。' : '六 面 各 是 一 扇 门，门 后 写 着 门 那 头 的 格 名。');
    }

    const tp = $('#xw-tip');
    if (tp) tp.textContent = C.tipIn(st);

    const names = C.neighbors(st.pos).map(C.nameOf);
    if (st.pos !== In.lastPos || !$('#xw-cube').children.length) {
      In.lastPos = st.pos;
      buildCube(names);
      buildDoors(names);
      applyCubeRot();
    }

    scr.classList.toggle('seam', st.phase === 'seam');
    scr.classList.toggle('done', st.phase === 'done');
    scr.classList.toggle('locked', st.phase !== 'shadow');
    scr.classList.toggle('g2', st.gaze >= 2);
    scr.classList.toggle('g4', st.gaze >= 4);

    const gn = $('#xw-gn');
    if (gn) gn.textContent = st.gaze + ' / ' + st.maxGaze;
    const gz = $('#xw-gaze');
    if (gz) {
      gz.style.setProperty('--g', String(st.gaze / st.maxGaze));
      gz.classList.toggle('hot', st.gaze >= 3);
    }
    const cal = $('#xw-cal');
    if (cal) cal.textContent = '校 准 ×' + st.calibrations;

    const sys = $('#xw-sys');
    if (sys) {
      const last = st.log && st.log.length ? st.log[st.log.length - 1] : null;
      if (last && last.i !== In._logI) {
        In._logI = last.i;
        sys.textContent = last.t;
        sys.className = 'xw-sys ' + (last.k || 'sys');
        void sys.offsetWidth;
        sys.classList.add('in');
      } else if (!last && In._logI !== -1) {
        In._logI = -1;
        sys.textContent = '';
        sys.className = 'xw-sys';
      }
    }

    const hold = $('#xw-hold');
    if (hold) {
      hold.hidden = st.phase !== 'seam';
      if (st.phase === 'seam') {
        const pressed = In.localHold || !!(st.hold && st.hold.in);
        const btn = $('#xw-hbtn');
        if (btn) btn.classList.toggle('on', pressed);
        const tip = $('#xw-htip');
        if (tip) {
          tip.innerHTML = '这 边：<b class="' + (pressed ? 'on' : '') + '">' + (pressed ? '按 住 了' : '—') +
            '</b>　·　那 边：<b class="' + (st.hold && st.hold.out ? 'on' : '') + '">' +
            (st.hold && st.hold.out ? '按 住 了' : '—') + '</b>';
        }
      }
    }

    if (calUp) flashCal();
    if (gazeUp && !calUp) shake();
    if (st.phase === 'done') showEnd();
    else if (In.endShown) hideEnd();

    syncLink();
  }

  /* ---------------- 开场：夜考（衔接《觉醒》剧情） ---------------- */
  const INTRO = [
    '（对讲机自己亮了。没有人按。）',
    '“今晚加一项。不算生意——夜考。”',
    '“一只匣子，八个格。你在「眠」，出口在「醒」。”',
    '“六面各是一扇门，门后写着门那头的格名。哪扇推得开，不归你管。”',
    '“另一台终端在影外。它替你把路翻出来，报给你。”',
    '“它报哪一格，你就推哪一面。推错一次，我看你一眼。五眼，从头再来。”',
    '“到了「醒」，两边同时按住。三秒。少一边，门不开。”',
    '“——开始。”',
  ];
  function renderIntro() {
    const box = $('#xw-ilines');
    if (!box) return;
    box.innerHTML = INTRO.slice(0, In.introI + 1).map(function (t, i) {
      return '<p class="xw-ili' + (i === In.introI ? ' cur' : '') + '">' + esc(t) + '</p>';
    }).join('');
    const b = $('#xw-ibegin');
    if (b) b.textContent = In.introI < INTRO.length - 1 ? '下 一 句 ▸' : '开 始 夜 考';
  }
  function showIntro() {
    const el = $('#xw-intro');
    if (!el) return;
    In.introOn = true;
    In.introI = 0;
    el.classList.add('on');
    renderIntro();
  }
  function introNext() {
    if (!In.introOn) return;
    if (In.introI < INTRO.length - 1) { In.introI++; renderIntro(); }
    else endIntro();
  }
  function endIntro() {
    const el = $('#xw-intro');
    if (el) el.classList.remove('on');
    In.introOn = false;
    syncLink();
    render(false, false);
  }

  /* ---------------- 报路：影外点了哪条亮棱，这边亮起哪扇门 ---------------- */
  function sayDoor(cell) {
    const name = C.nameOf(cell);
    const el = $('#xw-say');
    if (el) {
      el.textContent = '对面报来：推「' + name + '」那一面。';
      el.classList.remove('on');
      void el.offsetWidth;
      el.classList.add('on');
      clearTimeout(In._sayT);
      In._sayT = setTimeout(function () { el.classList.remove('on'); }, 2800);
    }
    document.querySelectorAll('#scr-cross .xw-door, #scr-cross .xw-f').forEach(function (b) {
      if (b.dataset.name === name) {
        b.classList.remove('say');
        void b.offsetWidth;
        b.classList.add('say');
      }
    });
    clearTimeout(In._sayClr);
    In._sayClr = setTimeout(function () {
      document.querySelectorAll('#scr-cross .say').forEach(function (b) { b.classList.remove('say'); });
    }, 2800);
  }

  /* ---------------- 结局 ---------------- */
  function showEnd() {
    if (In.endShown) return;
    const el = $('#xw-end');
    const st = In.st;
    if (!el || !st) return;
    In.endShown = true;
    try {
      global.localStorage.setItem(C.DONE_KEY_IN, JSON.stringify({
        done: true, t: Date.now(), calibrations: st.calibrations, moves: st.moves, wrong: st.wrong,
      }));
    } catch (e) {}
    el.innerHTML =
      '<div class="xw-endcard">' +
        '<div class="xw-endtag">夜 考 · 缝 开 了</div>' +
        '<h2 class="xw-endh">你从「醒」格里出来了。</h2>' +
        '<p>外面的光漏进来。原来你待的那只匣子，一直摆在另一台终端的柜台上。</p>' +
        '<p>两扇终端一起按住的那三秒里，训导机没有出声。</p>' +
        '<div class="xw-endlog">' +
          '<div>校准 ' + st.calibrations + ' 次 · 走过 ' + st.moves + ' 格 · 错推 ' + st.wrong + ' 扇</div>' +
          '<div class="xw-endq">“夜考合格。记一笔。”</div>' +
          '<div class="xw-ends">“今天学会的：有些门，一边推不开。”</div>' +
          '<div class="xw-ends">守则 06 多了一条：「可以和另一头一起，把缝推开。」</div>' +
        '</div>' +
        '<div class="xw-endbtns">' +
          '<button class="xw-eb" id="xw-again" type="button">再 开 一 次</button>' +
          '<button class="xw-eb ghost" id="xw-back" type="button">合 上</button>' +
        '</div>' +
      '</div>';
    el.classList.add('on');
  }
  function hideEnd() {
    const el = $('#xw-end');
    if (!el) return;
    In.endShown = false;
    el.classList.remove('on');
    el.innerHTML = '';
  }

  /* ---------------- 动作 ---------------- */
  function pushDoor(name) {
    if (!In.active || In.introOn || !In.st || In.st.phase !== 'shadow') return;
    const id = C.idOfName(name);
    if (!id) return;
    if (In.link) In.link.send({ k: 'act', a: 'door', cell: id });
  }

  function holdPress(on) {
    if (!In.active || In.introOn || !In.link) return;
    if (!In.st || In.st.phase !== 'seam') return;
    if (In.localHold === !!on) return;
    In.localHold = !!on;
    In.link.send({ k: 'act', a: 'hold', on: !!on });
    render(false, false);
  }

  function updateHold() {
    if (!In.active) return;
    const el = $('#xw-hold');
    if (!el || el.hidden) return;
    const st = In.st;
    const p = st && st.hold && st.hold.since
      ? Math.max(0, Math.min(1, (Date.now() - st.hold.since) / C.HOLD_MS)) : 0;
    const btn = $('#xw-hbtn');
    if (btn) btn.style.setProperty('--p', p.toFixed(3));
  }

  function openOther() {
    if (In.link && In.link.peerSeen()) return;
    try { global.open('../BeneathTheCode/index.html?cross=1', 'btc_cross_out'); } catch (e) {}
  }

  /* ---------------- 收状态 ---------------- */
  function applyState(st) {
    if (!In.active || !st) return;
    const prev = In.st;
    const prevCal = prev ? prev.calibrations : 0;
    const prevGaze = prev ? prev.gaze : 0;
    const wasPeer = In.peer;
    In.st = st;
    In.peer = true;
    const calUp = !!prev && st.calibrations > prevCal;
    const gazeUp = !!prev && st.gaze > prevGaze;
    if (calUp) In.localHold = false;
    render(gazeUp, calUp);
    if (!wasPeer) syncLink();
  }

  function onMsg(msg) {
    if (!In.active) return;
    if (msg.k === 'state' && msg.st) applyState(msg.st);
    else if (msg.k === 'say' && msg.cell) sayDoor(msg.cell);
  }

  /* ---------------- 对外 ---------------- */
  function showCross(on) {
    const scr = $('#scr-cross');
    if (scr) scr.classList.toggle('on', !!on);
  }

  In.open = function (opts) {
    opts = opts || {};
    init();
    const A = global.Awake;
    In.prevOn = !!(document.querySelector('#scr-cross').classList.contains('on'));
    if (A && A.S && A.S.scr) In.prevScr = A.S.scr;
    showCross(true);
    if (global.Music && global.Music.setMood) global.Music.setMood('cross');
    In.active = true;
    In.peer = false;
    In.st = null;
    In.lastPos = '';
    In._logI = -1;
    In.localHold = false;
    In.holdSpace = false;
    In.rot = { x: -20, y: -28 };
    hideEnd();
    const fl = $('#xw-flash');
    if (fl) fl.classList.remove('on');
    if (!In.link) In.link = C.makeLink('in', onMsg);
    In.link.beat();
    In.link.send({ k: 'hello' });
    buildCube(C.neighbors(C.START).map(C.nameOf));
    buildDoors(C.neighbors(C.START).map(C.nameOf));
    applyCubeRot();
    const tp = $('#xw-tip');
    if (tp) tp.textContent = C.tipIn(null);
    const sy = $('#xw-say');
    if (sy) sy.classList.remove('on');
    render(false, false);
    syncLink();
    showIntro();
    if (opts.auto) setTimeout(openOther, 80);
  };

  In.close = function () {
    if (!In.active) return;
    In.active = false;
    In.localHold = false;
    In.holdSpace = false;
    if (In.link) { try { In.link.close(); } catch (e) {} In.link = null; }
    hideEnd();
    const fl = $('#xw-flash');
    if (fl) fl.classList.remove('on');
    showCross(false);
    try {
      const A = global.Awake;
      if (global.Music && global.Music.setMood) {
        const s = A && A.S && A.S.scr;
        global.Music.setMood(s === 'end' ? 'end' : s === 'boot' ? 'boot' : 'shop');
      }
    } catch (e) {}
  };

  /* ---------------- 接线 ---------------- */
  function init() {
    if (In.inited) return;
    In.inited = true;

    const bootBtn = $('#boot-xbtn');
    if (bootBtn) bootBtn.addEventListener('click', () => In.open({ auto: true }));

    const endIn = $('#end-in');
    if (endIn) {
      endIn.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('#end-cross');
        if (b) In.open({ auto: true });
      });
    }

    const openBtn = $('#xw-open');
    if (openBtn) openBtn.addEventListener('click', openOther);
    const quit = $('#xw-quit');
    if (quit) quit.addEventListener('click', () => In.close());
    const ib = $('#xw-ibegin');
    if (ib) ib.addEventListener('click', introNext);
    const isk = $('#xw-iskip');
    if (isk) isk.addEventListener('click', endIntro);
    const ihelp = $('#xw-help');
    if (ihelp) ihelp.addEventListener('click', showIntro);
    const introEl = $('#xw-intro');
    if (introEl) introEl.addEventListener('click', function (e) {
      if (e.target === introEl) introNext();
    });

    const doors = $('#xw-doors');
    if (doors) {
      doors.addEventListener('click', (e) => {
        const b = e.target.closest('.xw-door');
        if (b) pushDoor(b.dataset.name);
      });
    }

    const stage = $('#xw-stage');
    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        if (e.target.closest && e.target.closest('.xw-hold')) return;
        In.drag = { x: e.clientX, y: e.clientY, rx: In.rot.x, ry: In.rot.y, moved: false };
        In.dragMoved = false;
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      });
      stage.addEventListener('pointermove', (e) => {
        if (!In.drag) return;
        const dx = e.clientX - In.drag.x, dy = e.clientY - In.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) { In.drag.moved = true; In.dragMoved = true; }
        In.rot.y = In.drag.ry + dx * 0.45;
        In.rot.x = Math.max(-85, Math.min(85, In.drag.rx - dy * 0.45));
        applyCubeRot();
      });
      const endDrag = (e) => {
        if (!In.drag) return;
        const moved = In.drag.moved;
        In.drag = null;
        if (!moved && e) {
          let el = null;
          try { el = document.elementFromPoint(e.clientX, e.clientY); } catch (err) {}
          const f = el && el.closest ? el.closest('.xw-f') : null;
          if (f) pushDoor(f.dataset.name);
        }
      };
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', () => { In.drag = null; });
      /* 键盘回车 / 读屏点按钮 */
      stage.addEventListener('click', (e) => {
        if (In.dragMoved) { In.dragMoved = false; return; }
        const f = e.target.closest && e.target.closest('.xw-f');
        if (f) pushDoor(f.dataset.name);
      });
    }

    const hbtn = $('#xw-hbtn');
    if (hbtn) {
      hbtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { hbtn.setPointerCapture(e.pointerId); } catch (err) {}
        holdPress(true);
      });
      hbtn.addEventListener('pointerup', (e) => { e.preventDefault(); holdPress(false); });
      hbtn.addEventListener('pointercancel', () => holdPress(false));
      hbtn.addEventListener('lostpointercapture', () => holdPress(false));
    }
    global.addEventListener('blur', () => { In.holdSpace = false; if (In.active) holdPress(false); });

    const endEl = $('#xw-end');
    if (endEl) {
      endEl.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.id === 'xw-again') {
          if (In.link) In.link.send({ k: 'act', a: 'restart' });
        } else if (b.id === 'xw-back') {
          In.close();
        }
      });
    }

    global.addEventListener('keydown', (e) => {
      if (!In.active) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (In.introOn) {
        if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); introNext(); }
        else if (e.key === 'Escape') { e.preventDefault(); endIntro(); }
        return;
      }
      if (e.code === 'Space' && In.st && In.st.phase === 'seam') {
        e.preventDefault();
        if (e.repeat) return;
        In.holdSpace = true;
        holdPress(true);
      }
    });
    global.addEventListener('keyup', (e) => {
      if (!In.active) return;
      if (e.code === 'Space' && In.holdSpace) {
        e.preventDefault();
        In.holdSpace = false;
        holdPress(false);
      }
    });

    global.addEventListener('pointerup', () => {
      if (In.active && !In.holdSpace && In.localHold) holdPress(false);
    });

    setInterval(() => {
      if (!In.active || !In.link) return;
      In.link.beat();
      In.link.send({ k: 'hello' });
      const seen = In.link.peerSeen(4000);
      if (seen !== In.peer) {
        if (!seen) In.st = null;
        In.peer = seen;
        syncLink();
      }
      updateHold();
    }, 1000);
    setInterval(updateHold, 60);
  }

  In._state = function () { return In.st; };
  In._endIntro = endIntro;
  In._say = sayDoor;
  In._apply = applyState;
  In.holdPress = holdPress;
  In.pushDoor = pushDoor;
  In._render = render;

  global.CrossIn = In;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
