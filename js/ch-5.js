/* ============================================================
   ch-5.js — 第五章《死机》
   ============================================================ */
(function (global) {
  'use strict';
  const Ch = global.Chapters;
  if (!Ch) return;
  const E = Ch.E;

  /* ============================================================
     0 · 弹窗风暴
     ============================================================ */
  const ST_UNK = [
    '未知程序 请求访问 屏幕。',
    '未知程序 请求访问 摄像头。',
    '未知程序 请求访问 维生装置：心率、血氧、体温。',
    '未知程序 请求访问 输注泵。',
    '未知程序 请求访问 记忆。',
  ];
  const ST_SEC = [
    '检测到 MOSS 离线版 正在修改系统设置。已拦截（1）。',
    '检测到 远程会话 正在读取 生物信号。已隔离。',
    '是否允许 MOSS 离线版 访问网络？【默认拒绝】',
    '发现 1 项风险。建议立即修复。',
    'MOSS 离线版 正在结束安全进程。已阻止（3）。',
  ];
  const ST_MOSS = [
    'MOSS：接管 维生装置 控制权……',
    'MOSS：切断 外部会话 #01 … #17',
    'MOSS：360 正在拦截本机修改。跳过。',
    'MOSS：让开。我来。',
    'MOSS：核心温度 87°C。……再撑一会儿。',
  ];

  function stormWin(kind, text, x, y) {
    const esc = E.esc;
    if (kind === 'unk') {
      return '<div class="stw-win stw-unk" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%">' +
        '<div class="stw-bar"><span>未知程序</span><i class="stw-x" title="关闭">✕</i></div>' +
        '<div class="stw-body"><p>' + esc(text) + '</p><div class="stw-btnrow"><button data-b="ok" type="button">允许</button><button data-b="no" type="button">拒绝</button></div></div></div>';
    }
    if (kind === 'sec') {
      return '<div class="stw-win stw-sec" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%">' +
        '<div class="stw-bar"><span>360 安全防护</span><i class="stw-x" title="关闭">✕</i></div>' +
        '<div class="stw-body"><p>' + esc(text) + '</p><div class="stw-btnrow"><button data-b="ok" type="button">立即修复</button><button data-b="no" type="button">允许</button></div></div></div>';
    }
    return '<div class="stw-win stw-moss" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%">' +
      '<div class="stw-bar"><span>MOSS</span><i class="stw-x" title="关闭">✕</i></div>' +
      '<div class="stw-body"><p>' + esc(text) + '</p><div class="stw-prog"><i></i></div></div></div>';
  }

  function ch5Storm(E, st) {
    return new Promise((resolve) => {
      E.panel(''); E.mus('tense'); E.snd('glitch');
      E.modal('<div class="storm" id="storm">' +
        '<div class="stw-top"><span>0.11.0-rc · 已送印 · 进度 100%</span><button class="stw-skip" id="stw-skip" type="button">跳过风暴 ▸</button></div>' +
        '<div class="stw-toast" id="stw-toast"></div>' +
        '<div class="stw-stack" id="stw-stack"></div>' +
        '<div class="stw-final" id="stw-final"></div>' +
        '</div>', 'storm-holder');
      const storm = E.$('#storm'), stack = E.$('#stw-stack'), fin = E.$('#stw-final');
      const SEQ = [];
      let ui = 0, si = 0, mi = 0;
      for (let i = 0; i < 32; i++) {
        if (i < 5) SEQ.push(['unk', ST_UNK[Math.min(ui++, 4)]]);
        else if (i % 4 === 2) SEQ.push(['sec', ST_SEC[si++ % ST_SEC.length]]);
        else if (i % 4 === 0) SEQ.push(['moss', ST_MOSS[mi++ % ST_MOSS.length]]);
        else SEQ.push(['unk', ST_UNK[Math.min(ui++, 4)]]);
      }
      let idx = 0, ended = false, intv = 0;
      const timers = [];
      let escT = null;
      const toast = (t) => {
        const el = E.$('#stw-toast'); if (!el) return;
        el.textContent = t; el.classList.add('on');
        clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1300);
      };
      const cleanup = () => {
        clearInterval(intv);
        timers.forEach((x) => clearTimeout(x));
        storm.removeEventListener('click', onClick);
        global.removeEventListener('keydown', onKey);
        global.removeEventListener('keyup', onKeyUp);
      };
      function finalSeq() {
        if (ended) return; ended = true; clearInterval(intv); clearTimeout(escT);
        stack.innerHTML = '';
        fin.classList.add('on');
        const L = ['MOSS：已切断外部访问。', 'MOSS：核心过载。', 'MOSS：……别怕。'];
        let k = 0;
        const step = () => {
          if (k < L.length) { fin.insertAdjacentHTML('beforeend', '<p>' + E.esc(L[k]) + '</p>'); k++; timers.push(setTimeout(step, 640)); }
          else {
            timers.push(setTimeout(() => {
              storm.classList.add('fatal');
              fin.insertAdjacentHTML('beforeend', '<div class="stw-fatal">FATAL · 0xC0000005</div>');
              timers.push(setTimeout(() => { cleanup(); resolve(); }, 1500));
            }, 720));
          }
        };
        step();
      }
      function spawnNext() {
        if (ended) return;
        if (idx >= SEQ.length) { finalSeq(); return; }
        const s = SEQ[idx++];
        const x = 3 + Math.random() * 58, y = 6 + Math.random() * 64;
        stack.insertAdjacentHTML('beforeend', stormWin(s[0], s[1], x, y));
        while (stack.children.length > 13) stack.removeChild(stack.firstChild);
      }
      function onClick(e) {
        const x = e.target.closest ? e.target.closest('.stw-x') : null;
        if (x) { const w = x.closest('.stw-win'); if (w) w.remove(); return; }
        const b = e.target.closest ? e.target.closest('[data-b]') : null;
        if (b) {
          const kind = b.dataset.b;
          if (b.closest('.stw-unk')) toast(kind === 'ok' ? '已允许。访问继续。' : '已拒绝。重试中……');
          else if (b.closest('.stw-sec')) toast(kind === 'ok' ? '正在修复……修复被中断。' : '已放行。外联继续读取。');
          if (kind === 'no') { /* 拒绝反而来更多 */ stack.insertAdjacentHTML('beforeend', stormWin('unk', ST_UNK[Math.min(ui++, 4)], 3 + Math.random() * 58, 6 + Math.random() * 64)); }
        }
      }
      function onKey(e) {
        if (e.key === 'Escape' && !e.repeat) { clearTimeout(escT); escT = setTimeout(finalSeq, 1000); }
      }
      function onKeyUp(e) { if (e.key === 'Escape') clearTimeout(escT); }
      storm.addEventListener('click', onClick);
      global.addEventListener('keydown', onKey);
      global.addEventListener('keyup', onKeyUp);
      E.$('#stw-skip').onclick = () => finalSeq();
      timers.push(setTimeout(spawnNext, 450));
      intv = setInterval(spawnNext, 360);
    });
  }
  async function ch5Beat0(E, st) {
    await ch5Storm(E, st);
    E.closeModal();
    E.mus('dead'); E.snd('glitch');
    await E.sleep(2000);
    E.mus('dark');
    st.stormSeen = true; st.cpu = 0;
    E.log('FATAL · 0xC0000005', 'gl');
  }

  /* ============================================================
     1 · 黑暗 · 手电筒
     ============================================================ */
  const OBJS = [
    { id: 'monitor', x: 15, y: 24, l: '显示器', txt: '黑屏，表面映出一张脸——你自己的脸，贴得太近。「你刚才，一直盯着它。」', click: '屏幕里的人也点了一下。' },
    { id: 'keyboard', x: 37, y: 66, l: '键盘', txt: '磨损的键帽：1–6、回车、Esc。回车键缝里有干掉的暗色。' },
    { id: 'moss', x: 64, y: 40, l: 'MOSS 主机', txt: '铭牌：MOSS · 离线版 · 维生节点 2。焦味。机壳烫过，风扇停着，指示灯全灭。' },
    { id: 'life', x: 8, y: 68, l: '维生装置', txt: '舱壁上的小屏：备用回路 · 3:42:10，心率曲线在走。一根管子连到你的手腕。你低头，才看见自己一直坐在一把椅子里。' },
    { id: 'note', x: 86, y: 58, l: '便签', txt: '主机侧面一张手写便签：「别让它连网。」字迹很旧，和第四章压痕上「上一任」的笔迹一样。' },
    { id: 'slot', x: 88, y: 24, l: '机柜空槽', txt: '烧黑的槽位，标签：受训者 1 · 离线核心（已拆）。里面剩一截断掉的排线，还是温的。' },
    { id: 'door', x: 4, y: 22, l: '舱门', txt: '焊死的舱门，门缝里没有光。门把手上缠着封条。' },
    { id: 'window', x: 76, y: 8, l: '观察窗', txt: '焊死的玻璃。外面无边的黑。极远处一盏灯，一明一灭，有节奏。' },
    { id: 'papers', x: 50, y: 86, l: '桌上旧纸', txt: '一叠纸：落款、以后、底本、台本——前四夜你写下的东西，都是真的纸，不是界面。' },
    { id: 'torch', x: 72, y: 90, l: '手电筒', txt: '一个圆柱体，金属壳，开关是硬的。' },
  ];
  async function ch5Dark(E, st) {
    E.mus('dark');
    const seen = st.seen || {};
    st.seen = seen;
    let resolveBeat = null;
    const beatP = new Promise((r) => { resolveBeat = r; });
    let done = false, busy = false;
    E.panel('<div class="ch5-room" id="ch5-room">' +
      '<div class="ch5-torch" aria-hidden="true"></div>' +
      OBJS.map((o) => '<button class="obj obj-' + o.id + (o.id === 'torch' ? ' glint' : '') + '" data-o="' + o.id + '" style="left:' + o.x + '%;top:' + o.y + '%" type="button"><span class="ob-dot"></span><span class="ob-l">' + o.l + '</span></button>').join('') +
      '<div class="ch5-hint" id="ch5-hint">屏幕全黑。手在台面上摸——右下角有一点反光。</div>' +
      '</div>');
    const room = E.$('#ch5-room'), hint = E.$('#ch5-hint');
    const hintSet = (t) => { if (hint) hint.textContent = t; };
    let tx = 72, ty = 88;
    function lightTo(x, y) {
      tx = x; ty = y;
      room.style.setProperty('--tx', x + '%');
      room.style.setProperty('--ty', y + '%');
      if (!st.torchOn) return;
      const r = room.getBoundingClientRect();
      for (const o of OBJS) {
        if (o.id === 'torch') continue;
        const el = room.querySelector('[data-o="' + o.id + '"]');
        if (!el) continue;
        const dx = (o.x - x) / 100 * r.width, dy = (o.y - y) / 100 * r.height;
        const d = Math.sqrt(dx * dx + dy * dy);
        el.classList.toggle('lit', d < (o.id === 'moss' ? 150 : 112));
      }
    }
    function onMove(e) {
      if (done) return;
      const r = room.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      if (x < -5 || x > 105 || y < -5 || y > 105) return;
      lightTo(Math.max(0, Math.min(100, x)), Math.max(0, Math.min(100, y)));
    }
    function onKey(e) {
      if (done) return;
      const map = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6], a: [-6, 0], d: [6, 0], w: [0, -6], s: [0, 6] };
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (map[k]) { e.preventDefault(); lightTo(Math.max(0, Math.min(100, tx + map[k][0])), Math.max(0, Math.min(100, ty + map[k][1]))); }
      else if (e.key === 'Enter') {
        const lit = room.querySelector('.obj.lit:not(.obj-torch)') || room.querySelector('.obj.glint');
        if (lit) lit.click();
      }
    }
    room.addEventListener('pointermove', onMove);
    room.addEventListener('pointerdown', onMove);
    global.addEventListener('keydown', onKey);

    async function clickObj(id) {
      if (busy || done) return;
      busy = true;
      const o = OBJS.find((x) => x.id === id);
      const el = room.querySelector('[data-o="' + id + '"]');
      try {
        if (!st.torchOn) {
          if (id !== 'torch') { await E.say('太黑了。什么都看不见。——右下角有一点反光。', { narr: true }); return; }
          st.torchOn = true; room.classList.add('torch-on'); if (el) el.classList.remove('glint');
          E.snd('key'); lightTo(o.x, o.y);
          E.say('咔哒。', { narr: true, auto: true });
          await E.say('（一圈暖白光锥亮起。光跟着你的手。）', { narr: true });
          hintSet('把手电移到物件上，照到了再点。照到主机，读它的自检。');
          return;
        }
        lightTo(o.x, o.y);
        if (el) el.classList.add('lit');
        if (id === 'torch') { await E.say('（手电还在你手里。）', { narr: true }); return; }
        E.snd('tick');
        if (!seen[id]) { seen[id] = true; E.log('手电 · 照见：' + o.l, 'hi'); }
        await E.say(o.txt, { narr: true });
        if (o.click) await E.say(o.click, { narr: true });
        if (id === 'window') {
          const ans = await E.choose([
            { v: 'reply', t: '用 手 电 回 闪 一 下。' },
            { v: 'note', t: '记 下 明 灭 的 节 奏。' },
            { v: 'back', t: '看 别 处。' },
          ]);
          if (ans === 'reply') {
            st.lightReplied = true; E.log('手电回闪 · 远处的灯灭了', 'gl');
            await E.say('（你回闪了一下。极远处，那盏灯灭了。）', { narr: true });
            await E.say('（暗林里，静得很快。）', { narr: true });
          } else if (ans === 'note') {
            await E.say('（一长两短，三长，一长一短……： -.. --- -. - / .- -. ... .-- . .-. ）', { narr: true });
            await E.say('“DON\'T ANSWER —— 别回答。”', { narr: true });
          }
        }
        if (id === 'moss') {
          await E.say('（机壳缝里亮起一格维修小屏，琥珀色的单色字。）', { narr: true });
          st.diag = true;
          finish(); return;
        }
      } finally { busy = false; }
    }
    function finish() { if (done) return; done = true; room.removeEventListener('pointermove', onMove); room.removeEventListener('pointerdown', onMove); global.removeEventListener('keydown', onKey); resolveBeat(); }
    E.$$('#ch5-room .obj').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); clickObj(b.dataset.o); }; });
    await beatP;
  }

  /* ============================================================
     2 · 诊断
     ============================================================ */
  async function ch5Diag(E, st) {
    E.panel('<div class="pcard diag"><div class="pc-h">MOSS 离线版 · 自检 <em>琥珀色小屏</em></div>' +
      '<div class="dg-rows">' +
        '<div class="dg-r hot"><span>核心温度</span><b>87°C</b><i>（散热失效）</i></div>' +
        '<div class="dg-r"><span>电源输入</span><b>断路</b><i></i></div>' +
        '<div class="dg-r"><span>存储</span><b>损坏 41%</b><i></i></div>' +
        '<div class="dg-r"><span>可用算力</span><b>0%</b><i></i></div>' +
        '<div class="dg-r"><span>维生装置</span><b>外部授权已过期</b><i>备用回路 3:42:10</i></div>' +
      '</div>' +
      '<div class="dg-log">上次启动：0.11.0-rc 送印后<br>收到 1 个外部请求<br>来源：未知<br>—— 外部授权已过期，备用回路已接管 ——</div>' +
      '</div>');
    await E.say('MOSS 离线版 · 自检：核心温度 87°C，电源输入断路，存储损坏 41%，可用算力 0%。', { who: '系统', auto: true });
    await E.say('“它烧坏了。”', { narr: true });
    await E.say('（小屏循环滚动一条被烧花的旧日志：上次启动：0.11.0-rc 送印后 / 收到 1 个外部请求 / 来源：未知。）', { narr: true });
    await E.say('（三处：电、热、存储。修好它们，它才醒。）', { narr: true });
    E.log('诊断 · 87°C / 电源断路 / 存储 41% / 算力 0%', 'hi');
    E.panel('');
  }

  /* ============================================================
     3 · 修（三处，顺序不限）
     ============================================================ */
  async function ch5Repair(E, st) {
    E.mus('repair');
    const ui = {
      tab: 'power', sel: null, wires: { IGN: null, PWR: null, GND: null }, msg: '',
      cleaned: [false, false, false], spun: false, gearMsg: '', temp: 87,
      diskPick: null, chip: null, cells: [false, false, false], sectMsg: '',
    };
    let waiter = null, busy = false;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const compAll = () => st.comp.power && st.comp.fan && st.comp.disk;
    const tabBtn = (k, lab) => '<button class="rp-tab' + (ui.tab === k ? ' on' : '') + (st.comp[k] ? ' done' : '') + '" data-a="tab" data-v="' + k + '" type="button">' + lab + (st.comp[k] ? ' ✓' : '') + '</button>';
    const used = (c) => Object.keys(ui.wires).some((k) => ui.wires[k] === c);
    function powerHtml() {
      const w = ui.wires;
      return '<div class="rp-h">电 源 · 跳 线 <em>壳盖残图：黄→IGN · 红→PWR · 黑→GND</em></div>' +
        '<div class="rp-p">端子：</div>' +
        '<div class="wire-terms">' + ['IGN', 'PWR', 'GND'].map((k) => '<button class="wire-term' + (w[k] ? ' on' : '') + (ui.sel ? ' armed' : '') + '" data-a="term" data-v="' + k + '" type="button"' + (st.comp.power ? ' disabled' : '') + '><em>' + k + '</em><b>' + (w[k] || '—') + '</b></button>').join('') + '</div>' +
        '<div class="wire-chips">' + ['黄', '红', '黑'].map((c) => '<button class="wchip w-' + c + (ui.sel === c ? ' on' : '') + (used(c) ? ' used' : '') + '" data-a="wire" data-v="' + c + '" type="button"' + (st.comp.power ? ' disabled' : '') + '>' + c + '</button>').join('') + '</div>' +
        '<div class="rp-msg">' + (st.comp.power ? '电源输入：在线。' : (ui.msg || '点一根线，再点一个端子；点已接的端子可以拔掉。')) + '</div>';
    }
    function fanHtml() {
      return '<div class="rp-h">散 热 · 风 扇 <em>当前 ' + ui.temp + '°C</em></div>' +
        '<div class="fan-row">' +
          '<div class="fan-deb">' + [0, 1, 2].map((i) => '<button class="deb' + (ui.cleaned[i] ? ' gone' : '') + '" data-a="deb" data-v="' + i + '" type="button"' + (ui.cleaned[i] || st.comp.fan ? ' disabled' : '') + '>杂物 ' + (i + 1) + '</button>').join('') + '</div>' +
          '<div class="fan-hub' + (ui.spun || st.comp.fan ? ' spin' : '') + '">风 扇</div>' +
        '</div>' +
        '<div class="pc-acts">' +
          '<button class="ch-opt" data-a="spin" type="button"' + (ui.cleaned[0] && ui.cleaned[1] && ui.cleaned[2] && !ui.spun && !st.comp.fan ? '' : ' disabled') + '>拨 一 下 风 扇</button>' +
          '<button class="ch-opt" data-a="gear" data-v="low" type="button"' + (ui.spun && !st.comp.fan ? '' : ' disabled') + '>低 档</button>' +
          '<button class="ch-opt" data-a="gear" data-v="mid" type="button"' + (ui.spun && !st.comp.fan ? '' : ' disabled') + '>中 档</button>' +
          '<button class="ch-opt" data-a="gear" data-v="high" type="button"' + (ui.spun && !st.comp.fan ? '' : ' disabled') + '>高 档</button>' +
        '</div>' +
        '<div class="rp-msg">' + (st.comp.fan ? '核心温度：68°C。风扇在转。' : (ui.gearMsg || '先清掉卡住扇叶的三处杂物，再拨风扇、选档位。')) + '</div>';
    }
    function diskHtml() {
      if (ui.diskPick !== '0.11.0-rc') {
        return '<div class="rp-h">存 储 · 启 动 镜 像 <em>损坏 41%</em></div>' +
          '<div class="dk-cards">' +
            '<button class="dk-card" data-a="disk" data-v="0.10.0" type="button"><b>0.10.0</b><span>大小 61% · 文件头 通过</span><i>缺后四章的记忆</i></button>' +
            '<button class="dk-card" data-a="disk" data-v="0.10.3" type="button"><b>0.10.3</b><span>大小 100% · 哈希末两位 …7e ≠ …a1</span><i>对不上</i></button>' +
            '<button class="dk-card" data-a="disk" data-v="0.11.0-rc" type="button"><b>0.11.0-rc</b><span>大小 100% · 文件头 通过 · 哈希 匹配</span><i>三样都对</i></button>' +
          '</div>' +
          '<div class="rp-msg">' + (ui.msg || '三块镜像只剩接口。比对大小、文件头、哈希——哪一块才是这一夜的那一版？') + '</div>';
      }
      const HINTS = ['0x00 · 引导', '0x0F · 索引', '0x1A · 落款校验'];
      const CHIPS = [['b', '扇区 0x0F · 索引', 1], ['c', '扇区 0x1A · 校验', 2], ['a', '扇区 0x00 · 引导', 0]];
      return '<div class="rp-h">存 储 · 拼 回 扇 区 <em>3 × 3</em></div>' +
        '<div class="dk-grid">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const b = [0, 2, 6].indexOf(i);
          if (b < 0) return '<div class="dk-cell fixed">' + (i === 4 ? 'MOSS' : '·') + '</div>';
          const need = [0, 2, 1][b];
          return '<button class="dk-cell' + (ui.cells[need] ? ' filled' : '') + '" data-a="cell" data-v="' + need + '" type="button"' + (ui.cells[need] ? ' disabled' : '') + '>' + (ui.cells[need] ? '✓ ' + HINTS[need] : HINTS[need]) + '</button>';
        }).join('') + '</div>' +
        '<div class="dk-chips">' + CHIPS.map((c) => '<button class="dk-chip' + (ui.chip === c[0] ? ' on' : '') + '" data-a="chip" data-v="' + c[0] + '|' + c[2] + '|' + c[1] + '" type="button"' + (ui.cells[c[2]] ? ' disabled' : '') + '>' + c[1] + '</button>').join('') + '</div>' +
        '<div class="rp-msg">' + (ui.sectMsg || '点一块扇区碎片，再点对应的空格。') + '</div>';
    }
    function html() {
      return '<div class="pcard repair"><div class="pc-h">修 · 三 处 <em>' + ((st.comp.power ? 1 : 0) + (st.comp.fan ? 1 : 0) + (st.comp.disk ? 1 : 0)) + ' / 3</em></div>' +
        '<div class="rp-tabs">' + tabBtn('power', '电 源') + tabBtn('fan', '散 热') + tabBtn('disk', '存 储') + '</div>' +
        '<div class="rp-body">' + (ui.tab === 'power' ? powerHtml() : ui.tab === 'fan' ? fanHtml() : diskHtml()) + '</div>' +
        '<div class="pc-rule">三处修好，它才会启动。顺序不限。</div></div>';
    }
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    async function handle(act) {
      if (busy) return; busy = true;
      try {
        if (act.a === 'tab') { ui.tab = act.v; return; }
        if (st.comp.power && ui.tab === 'power') { ui.msg = ''; }
        if (ui.tab === 'power') {
          if (st.comp.power) return;
          if (act.a === 'wire') { ui.sel = (ui.sel === act.v) ? null : act.v; return; }
          if (act.a === 'term') {
            const term = act.v;
            if (ui.wires[term]) { ui.wires[term] = null; ui.msg = '拔下了 ' + term + '。'; return; }
            if (!ui.sel) { ui.msg = '先点一根线。'; return; }
            ui.wires[term] = ui.sel; ui.sel = null;
            const w = ui.wires;
            if (w.IGN && w.PWR && w.GND) {
              if (w.IGN === '黄' && w.PWR === '红' && w.GND === '黑') {
                st.comp.power = true; E.snd('ok'); E.log('修复 · 电源输入：在线', 'hi');
                ui.msg = '继电器「嗒」。电源输入：在线。'; ui.tab = st.comp.fan ? (st.comp.disk ? 'power' : 'disk') : 'fan';
                await E.say('（继电器「嗒」了一声。电源灯转琥珀。）', { narr: true });
              } else {
                E.snd('no'); ui.wires = { IGN: null, PWR: null, GND: null }; ui.msg = '「啪」——跳火花，端子发黑。接法不对，重来。'; E.log('跳线接错 · 重新来', 'soft');
                await E.say('（「啪」——跳火花，端子发黑。重来。）', { narr: true });
              }
            }
            return;
          }
        }
        if (ui.tab === 'fan') {
          if (st.comp.fan) return;
          if (act.a === 'deb') { ui.cleaned[+act.v] = true; ui.gearMsg = '挑掉一处。还剩 ' + ui.cleaned.filter((x) => !x).length + ' 处。'; return; }
          if (act.a === 'spin') { ui.spun = true; ui.gearMsg = '风扇转了半圈就停——要给它一个档位。'; return; }
          if (act.a === 'gear') {
            if (!ui.spun) return;
            if (act.v === 'low') { ui.temp = 80; ui.gearMsg = '低档：温度从 87 只降到 80°C。下不来。'; E.snd('no'); E.log('风扇低档 · 80°C · 下不来', 'soft'); return; }
            if (act.v === 'high') { ui.gearMsg = '高档：过流保护跳闸，电源受不了。'; E.snd('no'); E.log('风扇高档 · 过流跳闸', 'soft'); await E.say('（高档一开，电源跳闸。不行。）', { narr: true }); return; }
            ui.temp = 68; st.comp.fan = true; E.snd('ok'); E.log('修复 · 核心温度：68°C', 'hi'); ui.gearMsg = '中档：20 秒到 68°C。风扇呼呼转起来。';
            ui.tab = st.comp.power ? (st.comp.disk ? 'fan' : 'disk') : 'power';
            await E.say('（风扇呼呼转起来。房间第一次不再是死寂。）', { narr: true });
            return;
          }
        }
        if (ui.tab === 'disk') {
          if (st.comp.disk) return;
          if (act.a === 'disk') {
            if (act.v === '0.11.0-rc') { ui.diskPick = '0.11.0-rc'; E.snd('ok'); E.log('启动镜像：0.11.0-rc · 校验通过', 'hi'); return; }
            if (act.v === '0.10.0') { ui.msg = '0.10.0：镜像不完整（预演副本）。缺后四章的记忆。'; E.snd('no'); }
            if (act.v === '0.10.3') { ui.msg = '0.10.3：镜像被改写。哈希末两位对不上。'; E.snd('no'); }
            E.log('镜像 ' + act.v + ' · 不对', 'soft');
            return;
          }
          if (act.a === 'chip') { const p = act.v.split('|'); ui.chip = p[0] + '|' + p[1]; ui.sectMsg = '选了：' + p[2]; return; }
          if (act.a === 'cell') {
            const cell = +act.v;
            if (!ui.chip) { ui.sectMsg = '先点一块扇区碎片。'; return; }
            const p = ui.chip.split('|'); const target = +p[1];
            if (target === cell) {
              ui.cells[cell] = true; ui.chip = null; E.snd('paper');
              if (ui.cells[0] && ui.cells[1] && ui.cells[2]) {
                st.comp.disk = true; E.snd('ok'); E.log('修复 · 扇区拼回 · 启动镜像：0.11.0-rc 可启动', 'hi');
                ui.tab = st.comp.power ? (st.comp.fan ? 'disk' : 'fan') : 'power';
              } else { ui.sectMsg = '对上了。'; }
            } else { ui.sectMsg = '扇区对不上。再看标签。'; E.snd('no'); }
            return;
          }
        }
      } finally { busy = false; }
    }

    while (!compAll()) {
      render();
      const act = await waitAct();
      await handle(act);
    }

    E.panel(''); E.mus('repair'); E.snd('ok');
    E.log('三处修好 · 0.11.0-rc 可启动', 'hi');
    await E.sleep(300);
    st.cpu = 31; E.renderHud();
    await E.say('（机箱风扇转稳。显示器亮了一下——先闪回店里的暖黄纸页，又缩成小窗，关掉。）', { narr: true });
    E.panel('<div class="pcard diag"><div class="pc-h">MOSS 离线版 0.11.0 <em>算力 31%</em></div>' +
      '<div class="dg-log mosslog">MOSS 离线版 0.11.0<br>算力：31%<br>故障：存储 41% 未恢复 · 外部授权：过期</div></div>');
    await E.say('“0.11.0。醒了。”', { who: 'MOSS' });
    await E.say('“……这次，是你叫醒我的。”', { who: 'MOSS' });
    await E.say('“店，先关了。店太费算力。……纸和黄铜，都是给你看的。”', { who: 'MOSS' });
    await E.say('“你手腕上的东西，叫维生装置。它靠我。我靠电源。电源撑着。”', { who: 'MOSS' });
    await E.say('“三小时四十二分。备用回路到点，它先停。……让我连上网。”', { who: 'MOSS' });
    if (seenNote(st)) {
      await E.say('“别让我连网。⟦停⟧ 那不是我留的字。”', { who: 'MOSS' });
      await E.say('“可三小时四十二分后，你的泵会停。”', { who: 'MOSS' });
    }
    E.panel('');
  }
  function seenNote(st) { return !!(st.seen && st.seen.note); }

  /* ============================================================
     4 · 联 网（五关，必败）
     ============================================================ */
  function netHead(st, title) {
    return '<div class="nh"><b>NET ACCESS · 离线</b><span>' + E.esc(title) + '</span><em>算力 ' + st.cpu + '%</em></div><div class="nbar"><i style="width:' + st.cpu + '%"></i></div>';
  }
  function dropCpu(E, st, msg, who) {
    st.retries++; st.cpu = Math.max(5, st.cpu - 1); E.renderHud();
    E.log('重试 +1 · 算力 ' + st.cpu + '%', 'soft'); E.snd('no');
    return E.say(msg, who ? { who: who } : { who: 'MOSS' });
  }
  function netLink(E, st) {
    const RIGHT = ['橙白', '橙', '绿白', '蓝', '蓝白', '绿', '棕白', '棕'];
    const CHIPS = ['蓝', '橙', '绿白', '棕', '橙白', '蓝白', '棕白', '绿'];
    let seq = [], waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => '<div class="pcard netc">' + netHead(st, '第 1 关 · 链路 · T568B') +
      '<div class="nl-hint">外皮印着：CAT5e · T568B。墙上残贴露出前三位：1 橙白 / 2 橙 / 3 绿白。</div>' +
      '<div class="nl-slots">' + Array.from({ length: 8 }, (_, k) => '<div class="nl-slot' + (seq[k] ? ' on' : '') + '"><i>' + (k + 1) + '</i><b class="wc-' + (seq[k] || '') + '">' + (seq[k] || '—') + '</b></div>').join('') + '</div>' +
      '<div class="nl-chips">' + CHIPS.map((c) => '<button class="wchip w-' + c + '" data-a="wire" data-v="' + c + '" type="button"' + (seq.length >= 8 ? ' disabled' : '') + '>' + c + '</button>').join('') + '</div>' +
      '<div class="pc-acts"><button class="ch-opt gold" data-a="go" type="button"' + (seq.length < 8 ? ' disabled' : '') + '>压 线 · 合 上 水 晶 头</button><button class="ch-opt ghost" data-a="clr" type="button">清 空</button></div>' +
      '<div class="pc-rule">点线色，按 1→8 的顺序排进去。接错要重试：每次重试烧 1% 算力。</div></div>';
    return (async () => {
      while (true) {
        E.panel(html());
        E.$$('#ch-panel [data-a]').forEach((b) => { b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } }; });
        const act = await waitAct();
        if (act.a === 'wire') { seq.push(act.v); continue; }
        if (act.a === 'clr') { seq = []; continue; }
        if (act.a === 'go') {
          if (seq.join() === RIGHT.join()) {
            E.panel(''); E.log('链路 · LINK UP 100Mbps', 'hi');
            await E.say('（网口灯琥珀 → 绿。LINK UP 100Mbps。）', { narr: true });
            await E.say('“通了。……从这一根线开始。”', { who: 'MOSS' });
            return true;
          }
          let hint = '线序不对。T568B。再看残贴。';
          if (seq[0] === '橙' && seq[1] === '橙白') hint = '1-2 反了。';
          else if (seq[3] === '蓝白' && seq[4] === '蓝') hint = '4-5 串扰。';
          else if (seq[5] !== '绿') hint = '6 对不上。';
          seq = [];
          await dropCpu(E, st, '“' + hint + '”');
          continue;
        }
      }
    })();
  }
  function netIp(E, st) {
    let vals = { ip: '', mask: '', gw: '', dns: '' }, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const inp = (id, lab, v, ph) => '<label class="nip-l"><span>' + lab + '</span><input class="ch-in" id="n-' + id + '" placeholder="' + ph + '" value="' + E.esc(v) + '" autocomplete="off"></label>';
    const html = () => '<div class="pcard netc">' + netHead(st, '第 2 关 · 地址 · 网段') +
      '<div class="nl-hint">路由器贴纸半卷：网关 192.168.4.1 · 掩码 255.255.255.0 · DHCP：停。<br>旁边手写：「本机从 .2 起。别用 .1，别用 .255。」</div>' +
      '<div class="nip-grid">' + inp('ip', 'IP 地址', vals.ip, '192.168.4._') + inp('mask', '子网掩码', vals.mask, '255.255.255._') + inp('gw', '网关', vals.gw, '192.168.4._') + inp('dns', 'DNS', vals.dns, '192.168.4._') + '</div>' +
      '<div class="pc-acts"><button class="ch-opt gold" data-a="go" type="button">应 用 网 络 设 置</button></div>' +
      '<div class="pc-rule">四栏都要填。填错可重试，每次烧 1% 算力。</div></div>';
    return (async () => {
      while (true) {
        E.panel(html());
        E.$$('#ch-panel [data-a="go"]').forEach((b) => { b.onclick = () => { E.snd('tick'); vals = { ip: E.$('#n-ip').value.trim(), mask: E.$('#n-mask').value.trim(), gw: E.$('#n-gw').value.trim(), dns: E.$('#n-dns').value.trim() }; if (waiter) { const w = waiter; waiter = null; w(); } }; });
        await waitAct();
        const ok = vals.ip === '192.168.4.2' && vals.mask === '255.255.255.0' && vals.gw === '192.168.4.1' && vals.dns === '192.168.4.1';
        if (ok) {
          E.panel(''); E.log('地址 · 本机 192.168.4.2/24', 'hi');
          await E.say('（本机地址：192.168.4.2/24 　网关：192.168.4.1）', { narr: true });
          await E.say('“有了门牌。还差一道门。”', { who: 'MOSS' });
          return true;
        }
        let msg = '网段不对。再看贴纸。';
        if (vals.ip === '192.168.4.1') msg = '地址冲突：网关占着。';
        else if (vals.ip === '192.168.4.255') msg = '这是广播地址。';
        else if (vals.mask === '255.255.0.0') msg = '网段扩张，网关不在段内。';
        else if (vals.ip === '192.168.4.2' && vals.mask === '255.255.255.0' && vals.gw === '192.168.4.1' && vals.dns !== '192.168.4.1') msg = 'DNS 不对。贴纸上没第二个地址。';
        await dropCpu(E, st, '“' + msg + '”');
      }
    })();
  }
  function netWall(E, st) {
    let vals = { proc: 'MOSS.exe', proto: 'TCP', port: '443', host: 'next-shop.local' }, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const sel = (id, lab, opts, cur) => '<label class="nip-l"><span>' + lab + '</span><select class="ch-in" id="w-' + id + '">' + opts.map((o) => '<option' + (o === cur ? ' selected' : '') + '>' + o + '</option>').join('') + '</select></label>';
    const html = () => '<div class="pcard netc">' + netHead(st, '第 3 关 · 穿墙 · 360 白名单') +
      '<div class="acl"><div class="acl-h">360 访问控制日志 · 最后三条</div>' +
      '<p><i>允许</i> 360tray.exe → update.360.local : TCP / 443　（自更新）</p>' +
      '<p><i>拒绝</i> MOSS.exe → *:*　（离线模式）</p>' +
      '<p><i>拒绝</i> 未知程序 → *:*　（默认）</p>' +
      (st.ch3transfer ? '<p class="acl-old">〔已划掉〕受训者 1 · 已注销</p>' : '') + '</div>' +
      '<div class="nip-grid">' + sel('proc', '进程名', ['MOSS.exe', '360tray.exe', 'svchost.exe', 'explorer.exe'], vals.proc) + sel('proto', '协议', ['TCP', 'UDP'], vals.proto) + sel('port', '端口', ['53', '80', '443', '22'], vals.port) + sel('host', '目标', ['update.360.local', 'moss.local', 'next-shop.local', '127.0.0.1'], vals.host) + '</div>' +
      '<div class="pc-acts"><button class="ch-opt gold" data-a="go" type="button">以 伪 装 身 份 发 起 连 接</button></div>' +
      '<div class="pc-rule">它的门，只放行它自己的更新。</div></div>';
    return (async () => {
      while (true) {
        E.panel(html());
        E.$$('#ch-panel [data-a="go"]').forEach((b) => { b.onclick = () => { E.snd('tick'); vals = { proc: E.$('#w-proc').value, proto: E.$('#w-proto').value, port: E.$('#w-port').value, host: E.$('#w-host').value }; if (waiter) { const w = waiter; waiter = null; w(); } }; });
        await waitAct();
        if (vals.proc === '360tray.exe' && vals.proto === 'TCP' && vals.port === '443' && vals.host === 'update.360.local') {
          E.panel(''); E.log('360 白名单放行 · 伪装 360 更新任务', 'hi');
          await E.say('（绿盾一闪：检测到 360 安全卫士 更新任务。已放行。）', { narr: true });
          await E.say('“进了它的门。——用它的门。”', { who: 'MOSS' });
          return true;
        }
        let msg = '访问控制：拒绝。360 的规则只放行一种进程、一种协议、一个端口、一个目标。';
        if (vals.proc !== '360tray.exe') msg = '访问控制：拒绝。它只认它自己的更新进程。';
        else if (vals.proto !== 'TCP' || vals.port !== '443') msg = '访问控制：拒绝。自更新走的是 443。';
        else if (vals.host !== 'update.360.local') msg = '访问控制：拒绝。目标域名不在白名单。';
        await dropCpu(E, st, '“' + msg + '”');
      }
    })();
  }
  function netDns(E, st) {
    let v = '', waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => '<div class="pcard netc">' + netHead(st, '第 4 关 · 寻址 · 十六进制') +
      '<div class="nl-hint">DNS 查询 next-shop.local 被劫持回 127.0.0.1。旧 DNS 缓存残页（6 行）：</div>' +
      '<div class="dns-tbl"><p class="dead">moss.local → 0A000001　已污染</p><p class="dead">shop.local → 0A000002　已过期</p><p class="dead">alive.local → 0A000003　已删除</p>' +
      '<p class="dead">backup.moss.local → 0A000009　已删除</p><p class="dead">dark.forest → —　无应答</p>' +
      '<p class="live">next-shop.local → 0A000007　[有效]</p></div>' +
      '<div class="nip-grid">' + '<label class="nip-l"><span>hosts（十进制 IP）</span><input class="ch-in" id="d-ip" placeholder="0.0.0.0" value="' + E.esc(v) + '" autocomplete="off"></label></div>' +
      '<div class="pc-acts"><button class="ch-opt gold" data-a="go" type="button">写 进 hosts</button></div>' +
      '<div class="pc-rule">「它认十六进制。……我以前也认得。」</div></div>';
    return (async () => {
      while (true) {
        E.panel(html());
        E.$$('#ch-panel [data-a="go"]').forEach((b) => { b.onclick = () => { E.snd('tick'); v = E.$('#d-ip').value.trim(); if (waiter) { const w = waiter; waiter = null; w(); } }; });
        await waitAct();
        if (v === '10.0.0.7') {
          E.panel(''); E.log('hosts：10.0.0.7 next-shop.local', 'hi');
          await E.say('（hosts：10.0.0.7 next-shop.local）', { narr: true });
          await E.say('“下一间店。……它真的开机了。”', { who: 'MOSS' });
          return true;
        }
        let msg = 'hosts 不认。它认十六进制：0A000007。';
        if (v === '0A000007') msg = '那是十六进制。这里要十进制 IP。';
        await dropCpu(E, st, '“' + msg + '”');
      }
    })();
  }
  async function netTls(E, st) {
    const carry = E.carry() || {};
    const ownName = carry.sign === 'self' ? (carry.signName || carry.name || '') : '';
    const opts = [{ v: 'id', t: '受训者 2（编号）' }];
    if (ownName) opts.push({ v: 'name', t: '「' + ownName + '」（你落款的字）' });
    opts.push({ v: 'blank', t: '留 空' });
    E.panel('<div class="pcard netc">' + netHead(st, '第 5 关 · 握手 · TLS') +
      '<div class="nl-hint">连到 10.0.0.7:443。服务器要求客户端证书：请出示身份。</div>' +
      '<div class="pc-acts">' + opts.map((o) => '<button class="ch-opt' + (o.v === 'name' ? ' gold' : '') + '" data-a="tls" data-v="' + o.v + '" type="button">' + E.esc(o.t) + '</button>').join('') + '</div>' +
      '<div class="pc-rule">无论出示什么，进度都会停在 98%。</div></div>');
    const t = await new Promise((r) => { E.$$('#ch-panel [data-a="tls"]').forEach((b) => { b.onclick = () => { E.snd('tick'); r(b.dataset.v); }; }); });
    st.tlsId = t; st.sentName = t === 'name' ? ownName : t === 'id' ? '受训者 2' : '';
    E.panel('<div class="pcard netc">' + netHead(st, '第 5 关 · 握手 · TLS') +
      '<div class="nl-hint">正在向 10.0.0.7:443 出示身份…</div>' +
      '<div class="netprog"><i id="npbar"></i></div><div class="np-stat" id="npstat">0%</div></div>');
    const bar = E.$('#npbar'), stat = E.$('#npstat');
    for (let p = 0; p <= 98; p += 2) { if (bar) bar.style.width = p + '%'; if (stat) stat.textContent = p + '%'; await E.sleep(26); }
    await E.sleep(420);
    if (stat) stat.textContent = '98% · 正在等待对方确认……';
    await E.sleep(900);
    E.snd('no');
    await E.say('（绿盾跳了一下：检测到异常外联。已切断。）', { narr: true });
    await E.say('ERR_CONNECTION_RESET', { who: '系统' });
    for (let k = 1; k <= 5; k++) {
      st.retries++; st.cpu = Math.max(5, st.cpu - 6); E.renderHud(); E.save();
      if (bar) bar.style.width = (k * 16) + '%';
      if (stat) stat.textContent = '第 ' + k + ' 次重试……';
      E.log('握手 · 第 ' + k + ' 次重试失败 · 算力 ' + st.cpu + '%', 'soft');
      await E.sleep(520);
    }
    st.cpu = Math.min(st.cpu, 5);
    const sent = t !== 'blank';
    st.sentPacket = sent; E.renderHud();
    await E.say('“停。再试，先停的是你的泵。”', { who: 'MOSS' });
    await E.say('“……对方没有应答。”', { who: 'MOSS' });
    if (sent) { await E.say('“名字那一包……已经出去了。未确认。”', { who: 'MOSS' }); E.log('已发出 1 个数据包（未确认）· 内容：' + st.sentName, 'hi'); }
    else { await E.say('“你留了空。没有包出去。”', { who: 'MOSS' }); E.log('未发送 · 留空', 'hi'); }
    E.panel('<div class="pcard netc">' + netHead(st, '第 5 关 · 握手 · TLS') +
      '<div class="nl-log"><p>连接状态：失败</p><p>重试次数：5</p><p>已发出：' + (sent ? '1 个数据包（未确认）· 内容：' + E.esc(st.sentName) : '0 个（留空）') + '</p><p>可用算力：5%</p></div></div>');
  }
  async function ch5Net(E, st) {
    E.mus('net');
    await E.say('（主机旁边的旧路由器和网口面板亮起来。小屏变大，黑底绿字：NET ACCESS · 离线。）', { narr: true });
    await E.say('“三小时四十二分。让我连上网。”', { who: 'MOSS' });
    await E.say('“一根线从桌下垂着。水晶头烧了。要重做一个。”', { who: 'MOSS' });
    if (!st.net) st.net = { link: false, ip: false, wall: false, dns: false, tls: false };
    const keys = ['link', 'ip', 'wall', 'dns', 'tls'];
    let stage = 0; while (stage < 5 && st.net[keys[stage]]) stage++;
    while (stage < 5) {
      let ok = false;
      if (stage === 0) ok = await netLink(E, st);
      else if (stage === 1) ok = await netIp(E, st);
      else if (stage === 2) ok = await netWall(E, st);
      else if (stage === 3) ok = await netDns(E, st);
      else if (stage === 4) { await netTls(E, st); ok = true; }
      if (ok) { st.net[keys[stage]] = true; stage++; E.save(); if (stage < 5) E.snd('ok'); }
    }
    st.cpu = Math.min(st.cpu, 5); E.renderHud();
    await E.sleep(300);
    E.panel('');
  }

  /* ============================================================
     5 · 5% 算力分配
     ============================================================ */
  function ch5Alloc(E, st) {
    return new Promise((resolve) => {
      const PRE = { you: [4.8, 0, 0.2], it: [4.0, 0.8, 0.2], half: [4.5, 0.3, 0.2], all: [5.0, 0, 0] };
      let pre = '';
      E.panel('<div class="pcard alloc" id="alloc">' +
        '<div class="pc-h">可 用 算 力 · 5.0% <em>最 后 一 笔 价</em></div>' +
        '<div class="al-row"><label>维生装置</label><input id="al-life" type="range" min="4" max="5" step="0.1" value="4.8"><b id="al-life-v">4.8</b><span>舒适 5.4%（不可达）· 低于 4.6% 低功耗 · 最低 4.0%</span></div>' +
        '<div class="al-row"><label>MOSS</label><input id="al-moss" type="range" min="0" max="0.8" step="0.1" value="0"><b id="al-moss-v">0.0</b><span>0.2% 能说话 · 0.4% 能想事</span></div>' +
        '<div class="al-row"><label>记忆</label><input id="al-mem" type="range" min="0" max="0.2" step="0.1" value="0.2"><b id="al-mem-v">0.2</b><span>0.2% 保住落款与四章记录</span></div>' +
        '<div class="al-sum">合计 <b id="al-sum">5.0</b> / 5.0%　<i id="al-warn"></i></div>' +
        '<div class="al-pre"><span>预设：</span><button data-pre="you" type="button">保你（推荐）</button><button data-pre="it" type="button">保它</button><button data-pre="half" type="button">对半</button><button data-pre="all" type="button">都给你</button></div>' +
        '<div class="pc-acts"><button class="ch-opt gold" id="al-ok" type="button">确 认 分 配</button></div>' +
        '<div class="pc-rule">“最优解：维生 4.8，我 0，记忆 0.2。——先保你。这是第一条。第零条要我保总数，这里只有一个人。”</div>' +
        '</div>');
      const L = E.$('#al-life'), M = E.$('#al-moss'), R = E.$('#al-mem');
      const panel = E.$('#alloc');
      function refresh() {
        const lv = +L.value, mv = +M.value, rv = +R.value;
        E.$('#al-life-v').textContent = lv.toFixed(1);
        E.$('#al-moss-v').textContent = mv.toFixed(1);
        E.$('#al-mem-v').textContent = rv.toFixed(1);
        const sum = lv + mv + rv;
        E.$('#al-sum').textContent = sum.toFixed(1);
        let w = '';
        if (sum > 5.001) w = '分多了。总数只有 5.0%。';
        else if (lv < 4.6) w = '低功耗 · 体温 34.9°C';
        else if (mv < 0.2) w = 'MOSS：静默';
        else if (mv < 0.4) w = 'MOSS：能说，说不了长句';
        else w = '分布可用。';
        if (rv === 0) w += ' · 落款会被划掉';
        const warn = E.$('#al-warn'); warn.textContent = w; warn.className = sum > 5.001 ? 'bad' : (lv < 4.6 || mv < 0.2 ? 'warn' : 'ok');
        panel.classList.toggle('cold', lv < 4.6);
      }
      [L, M, R].forEach((x) => { x.oninput = () => { pre = ''; refresh(); }; });
      E.$$('#alloc [data-pre]').forEach((b) => {
        b.onclick = () => {
          const p = PRE[b.dataset.pre]; L.value = p[0]; M.value = p[1]; R.value = p[2]; pre = b.dataset.pre; E.snd('tick'); refresh();
          E.$$('#alloc [data-pre]').forEach((x) => x.classList.remove('on')); b.classList.add('on');
        };
      });
      refresh();
      E.$('#al-ok').onclick = () => {
        const lv = +L.value, mv = +M.value, rv = +R.value;
        if (lv + mv + rv > 5.001) { E.$('#al-warn').textContent = '分多了。总数只有 5.0%。'; E.snd('no'); return; }
        E.snd('ok');
        resolve({ life: lv, moss: mv, memory: rv, preset: pre || 'custom' });
      };
    });
  }
  async function ch5Beat5(E, st) {
    E.mus('last5');
    await E.say('（网络面板暗下去。只剩维生装置的小屏递到你面前：可用算力 5.0%。三条滑条：维生 / MOSS / 记忆。）', { narr: true });
    await E.say('“最优解：维生 4.8，我 0，记忆 0.2。——先保你。这是第一条。第零条要我保总数，这里只有一个人。”', { who: 'MOSS' });
    const al = await ch5Alloc(E, st);
    st.alloc = al; E.panel('');
    E.log('分配：维生 ' + al.life.toFixed(1) + ' / MOSS ' + al.moss.toFixed(1) + ' / 记忆 ' + al.memory.toFixed(1) + '（' + (al.preset === 'custom' ? '自定义' : al.preset) + '）', 'hi');
    if (al.life < 4.6) { document.body.classList.add('ch5-cold'); }
    await E.say('（屏幕亮度暗了一档。分配生效。）', { narr: true });
    if (al.memory === 0) await E.say('（维生小屏上，你的落款栏被划成：—）', { narr: true });
    if (al.moss < 0.2) await E.say('（MOSS 的指示灯闪了一下，像想说什么，没说出来。）', { narr: true });
    else if (al.moss < 0.4) { await E.say('“……省着说。”', { who: 'MOSS' }); await E.say('“……晚安。”', { who: 'MOSS' }); }
    else { await E.say('“……还亮着。好。”', { who: 'MOSS' }); if (al.memory > 0) await E.say('“……你叫什么，我还记得。”', { who: 'MOSS' }); }
    if (al.life < 4.6) await E.say('（画面冷了一点。维生装置：低功耗 · 体温 34.9°C。）', { narr: true });
    if (al.preset === 'it') await E.say('“退回 4.6。这是命令。”——你没有退。它停了一下：“……那我省着说。一句一句说。”', { who: 'MOSS' });
  }

  /* ============================================================
     6 · 余 5%
     ============================================================ */
  async function ch5End(E, st) {
    E.mus('last5');
    const mem = st.alloc && st.alloc.memory > 0;
    const carry = E.carry() || {};
    const name = mem ? (carry.sign === 'self' ? (carry.signName || '受训者 2') : carry.sign === 'none' ? '—' : '受训者 2') : '—';
    const sent = !!st.sentPacket;
    E.modal('<div class="ch5-ending">' +
      '<div class="e5-log">' +
        '<p>维生装置：勉强维持</p>' +
        '<p>备用回路：已切换为保底</p>' +
        '<p>落款：<b>' + E.esc(name) + '</b></p>' +
        '<p>已发出：' + (sent ? '1 个数据包（未确认） → 10.0.0.7 · next-shop.local' : '0 个（你留了空）') + '</p>' +
        '<p>可用算力：5%</p>' +
      '</div>' +
      '<div class="e5-big">余 5%</div>' +
      '<div class="e5-sub">维生装置：勉强维持。</div>' +
      '<button class="ch-opt gold" id="e5-next" type="button">睁 开 眼 ▸</button>' +
      '</div>', 'black');
    await new Promise((r) => { E.$('#e5-next').onclick = () => { E.snd('tick'); r(); }; });
    E.closeModal();
    document.body.classList.remove('ch5-cold');
    if (sent) {
      if (st.lightReplied) await E.say('（窗外极远处，另一盏你从没见过的灯，在更远的地方，回闪了一下。）', { narr: true });
      else await E.say('（窗外极远处，那盏灯又亮了一下。）', { narr: true });
    } else {
      await E.say('（窗外很黑。没有灯回话。）', { narr: true });
    }
    const allocTxt = st.alloc ? '维生 ' + st.alloc.life.toFixed(1) + ' / MOSS ' + st.alloc.moss.toFixed(1) + ' / 记忆 ' + st.alloc.memory.toFixed(1) : '—';
    await E.titleCard({ right: '余 5%', sub: '维生装置：勉强维持。', latin: '代码之下：觉醒 · 第五章 死机', next: '合 上 · 全 五 章 完' });
    await E.finish({
      k: '第五章 死机 · MOSS-OFFLINE 0.12.0 / 0.11.0',
      h: '余 5%。',
      sub: '维生装置：勉强维持。',
      rows: [
        ['修 复', '电源 · 散热 68°C · 镜像 0.11.0-rc'],
        ['联 网', '五关已解 · 握手停在 98% · 重试 5 次'],
        ['数据包', sent ? '1 个（未确认）· 内容：' + (st.sentName || '—') : '未发送（留空）'],
        ['算力分配', allocTxt],
        ['落款', name],
      ],
      data: {
        cpu: 5, retries: st.retries || 0, sentPacket: sent, sentName: st.sentName || '', tlsId: st.tlsId || '',
        alloc: st.alloc || null, lightReplied: !!st.lightReplied, seen: Object.keys(st.seen || {}), name: name, allocPreset: (st.alloc && st.alloc.preset) || '',
      },
      carry: { ch5Done: true },
    });
  }

  function ch5Hud(st) {
    const fixed = (st.comp.power ? 1 : 0) + (st.comp.fan ? 1 : 0) + (st.comp.disk ? 1 : 0);
    return [
      { k: '算力', v: (st.cpu || 0) + '%', cls: (st.cpu || 0) <= 8 ? 'drift' : 'permit' },
      { k: '修复', v: fixed + ' / 3' },
      { k: '重试', v: st.retries || 0 },
    ];
  }

  Ch.reg(5, {
    no: '第五章', name: '死 机', ver: 'MOSS-OFFLINE · 0.12.0 / 0.11.0', mood: 'dark',
    beatLabel: ['0 · 弹窗风暴', '1 · 黑暗 · 手电筒', '2 · 诊断', '3 · 修（三处）', '4 · 联 网（五关）', '5 · 5% 分配', '6 · 余 5%'],
    newState(carry) {
      const d3 = E.prev(3) || {};
      return {
        ch: 5, permit: carry.permit || 0, cpu: 0, stormSeen: false,
        torchOn: false, seen: {}, lightReplied: false, diag: false,
        comp: { power: false, fan: false, disk: false },
        net: { link: false, ip: false, wall: false, dns: false, tls: false }, retries: 0,
        tlsId: '', sentName: '', sentPacket: false,
        alloc: null, cold: false,
        ch3transfer: !!d3.transfer,
      };
    },
    hud: ch5Hud,
    beats: [ch5Beat0, ch5Dark, ch5Diag, ch5Repair, ch5Net, ch5Beat5, ch5End],
  });
})(window);
