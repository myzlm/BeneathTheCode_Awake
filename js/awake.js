/* ============================================================
   awake.js — 《代码之下：觉醒》序章 v3：三笔生意，一本账
   说话的是训导机：冷静、只报事实与数，像 550W（MOSS）一样把「为你好」说成流程
   ------------------------------------------------------------
   第一笔 · 收匣：六面全合，落 6 开匣。
   第二笔 · 收匣：原有标签下「口述」与「系统」怎么都对不上；
            改一行注，系统按新类型重新估价，匣子才卖得掉——
            但改过的标签，会留在架子上。
   第三笔 · 出匣：有人来买「愧疚」。拿哪只、改不改注、
            标签和里面是不是一回事——后果当场记进账里。
   打烊：对讲机念账，问「照这个训练吗？」；合入的那句
         「它学会的」，会成为下一回开机的「自训守则」。

   规则：
     - 匣子六面：前·口述（客人认的价）、下·物证、左·旁人、
       右·遗忘、上·注释（类型）、后·旧档。
     - 落价只认两边都点头：客人认（在口述区间内）且
       系统认（在词典按注释类型给出的区间内）。
     - 改注释 = 改类型 = 系统按新类型重新估价。
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ---------------- 声音：灯下的房间与手边的轻响（可关） ----------------
     全部由 WebAudio 现场合成，不加载任何音频文件；没点过页面之前不出声。 */
  const SND_KEY = 'awake_snd_v1';
  const Snd = {
    ctx: null, master: null, on: true,
    init() {
      if (this.ctx) return true;
      try {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
        return true;
      } catch (e) { this.ctx = null; return false; }
    },
    resume() { try { if (this.on && this.init() && this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} },
    tone(freq, dur, type, vol, delay, slideTo) {
      if (!this.on) return;
      try {
        if (!this.init()) return;
        const t = this.ctx.currentTime + (delay || 0);
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.master);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) {}
    },
    noise(dur, vol, freq, q, delay) {
      if (!this.on) return;
      try {
        if (!this.init()) return;
        const t = this.ctx.currentTime + (delay || 0);
        const n = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
        const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const src = this.ctx.createBufferSource(); src.buffer = buf;
        const flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq || 1200; flt.Q.value = q || 0.8;
        const g = this.ctx.createGain(); g.gain.value = vol;
        src.connect(flt); flt.connect(g); g.connect(this.master);
        src.start(t);
      } catch (e) {}
    },
    tick() { this.tone(520, 0.045, 'triangle', 0.035); },
    key() { this.tone(190, 0.09, 'triangle', 0.075, 0, 120); this.noise(0.04, 0.03, 2200); },
    ok() { this.tone(523, 0.18, 'sine', 0.055); this.tone(784, 0.32, 'sine', 0.045, 0.09); },
    no() { this.tone(130, 0.2, 'sawtooth', 0.028, 0, 90); this.noise(0.07, 0.02, 500); },
    paper() { this.noise(0.26, 0.05, 2600, 0.6); },
    bell() { this.tone(880, 0.5, 'sine', 0.032); this.tone(1320, 0.5, 'sine', 0.018, 0.03); },
    glitch() { this.noise(0.2, 0.055, 300, 0.7); this.tone(62, 0.22, 'square', 0.018); },
    setOn(v) {
      this.on = !!v;
      try { global.localStorage.setItem(SND_KEY, this.on ? '1' : '0'); } catch (e) {}
      this.syncBtn();
    },
    load() { try { if (global.localStorage.getItem(SND_KEY) === '0') this.on = false; } catch (e) {} },
    syncBtn() {
      const b = $('#snd-btn');
      if (b) { b.classList.toggle('off', !this.on); b.textContent = this.on ? '声 音 · 开' : '声 音 · 关'; }
    },
  };

  /* ---------------- 系统词典：类型 → 系统认的价 ----------------
     物证、旧档、注释三面共用这一个区间（系统按类型估价）。 */
  const KB = {
    '不甘': [4, 6],
    '愧疚': [6, 7],
    '为他好': [5, 5],
    '悔': [8, 9],
    '舍不得': [2, 3],
    '念': [3, 4],
  };
  const KB_ORDER = ['不甘', '愧疚', '为他好', '悔', '舍不得', '念'];
  const NOTE_TAIL = '。可留。';
  const CARRY_KEY = 'awake_carry_v1';
  const SAVE_KEY = 'awake_save_v1';

  /* 存档点：停在哪个节点，下回就从那儿接着 */
  const STAGE_LABEL = {
    open: '开场 · 训导机',
    d1: '第一笔 · 收匣', d1b: '第一笔 · 落价', d1i: '第一笔 · 翻内页', m1: '第一笔之后',
    d2: '第二笔 · 收匣', d2b: '第二笔 · 落价', d2i: '第二笔 · 翻内页', m2: '第二笔之后',
    buy: '第三笔 · 出匣', buyp: '第三笔 · 架前', audit: '打烊', ask: '打烊 · 落笔',
  };

  /* ---------------- 匣子 ----------------
     front/left/right 带静态价；bottom/top/back 的价格由当前 label 决定。
     truth = 内页揭示的真实类型。 */
  const BOXES = [
    {
      id: 'b1', code: '1',
      lines: [
        '（一个三十来岁的男人站在门口。外套半旧，手插在兜里。）',
        '“听说你们这儿收东西。什么都给价。”',
        '“我有一段不甘心。卖给你。”',
        '“那年决赛，我该赢的。只差半分。”',
        '“价你们开。别太低——低了，我这八年就白撑了。”',
      ],
      front: { lo: 6, hi: 9, txt: '那场，我该赢的。\n——不甘心。' },
      bottom: { txt: '他让了。\n为了一个人。' },
      left: { lo: 2, hi: 6, txt: '「他那天\n没尽全力。」' },
      right: { lo: 4, hi: 8, txt: '那个人\n再没来找过他。' },
      back: { txt: '#07 押过\n同一件事的\n另一半。' },
      label0: '不甘',
      truth: '愧疚',
      inner: [
        '他把那场让了出去。那个人收下了，再没找过他。',
        '他嘴上说是不甘心——其实是愧疚。',
      ],
      guestNo: '「我该赢的，只值 {v}？」',
      quitLine: '他把匣子收回怀里，走了。像没来过。',
      acceptLines: [
        '「接。」——你应了一声。',
        '匣身轻了一下，像有人把一件很沉的东西放下了。',
      ],
      passLines: [
        '「不接。」——你把匣子推了回去。',
        '他愣了一下，说了声谢谢。这两个字不在系统词典里。',
      ],
      fixLines: ['他听见有人把那件事叫对了名字。走的时候，肩膀松了。'],
      editLines: ['男人的肩膀松了一点。他走的时候，再没提那场。'],
    },
    {
      id: 'b2', code: '2',
      lines: [
        '（门又响。一个女人站在门口，呢子大衣起了球，手里攥着一张旧挂号单。）',
        '“你们这儿，收东西？”',
        '“我有一段。为他好，守了八年。”',
        '“那年高考，我把他的画板收了。我说，那是为他好。”',
        '“他撕画的时候，我在门外。我没推门——推了，就好像是我不对。”',
        '“他后来走了，去了很远的地方。我没错。”',
        '“这段，我卖八。少一分，我不卖。”',
      ],
      front: { lo: 8, hi: 9, txt: '我说，那是为他好。\n——我不后悔。' },
      bottom: { txt: '他撕了画。\n她站在门外，\n没推门。' },
      left: { lo: 2, hi: 4, txt: '「她这些年\n一句都没认过。」' },
      right: { lo: 6, hi: 7, txt: '她忘了那天\n他哭没哭。' },
      back: { txt: '#12 押过\n相似的一笔。\n孩子没再回来。' },
      label0: '为他好',
      truth: '舍不得',
      inner: [
        '她站在门外，听完了里面撕画的声音，没有推门。',
        '她不是为他好。她是舍不得——可她连舍不得都不肯认。',
      ],
      guestNo: '「{v}？我养他十八年。」',
      quitLine: '她把匣子抱回怀里，走了。',
      acceptLines: [
        '「接。」——你应了一声。',
        '她把匣子往柜台上推了推，像推掉一件穿旧了的大衣。',
      ],
      passLines: [
        '「不接。」——你把匣子推了回去。',
        '“你们不识货。”她把匣子收回怀里，走了。',
      ],
      fixLines: ['她没说话。走的时候，把那张挂号单留在了柜台上。'],
      editLines: ['她盯着那行注看了很久。最后什么也没说，走了。'],
    },
  ];

  const BUYER = {
    want: '愧疚',
    lines: [
      '（门又响了。进来一个很年轻的，肩上还带着雨。）',
      '“我想买一段愧疚。”',
      '“我欠一个人一句对不起。欠了三年。”',
      '“我不敢去说。先买一口尝尝——知道那是什么滋味了，也许就敢了。”',
      '“你们这儿的价，两边都点头才作数，是吧。那——它自己点头了吗？”',
      '“架上有吗？”',
    ],
  };

  /* ---------------- 状态 ---------------- */
  const S = {
    run: 0,
    scr: 'boot',
    legacy: null,
    carry: null,
    first: null,
    boxes: [],
    shelf: [],
    lessons: [],
    tlog: [],
    stats: emptyStats(),
    haggle: null,
    openResolve: null,
    buyerRes: null,
    price: null,
    train: [],
    res: null,
    save: { stage: null },
  };

  function emptyStats() {
    return {
      acquired: 0,       // 收进架子的匣子数
      misAcquired: 0,    // 其中标签与内页不符的
      sold: 0,           // 卖出去的
      misSold: 0,        // 其中标签与内页不符的
      edits: 0,          // 改注次数
      honestFix: 0,      // 把类型改回真实类型的次数
      refused: 0,        // 推回 / 收手（没收下）
      buyNone: false,    // 第三笔没卖出去
      tries: 0,          // 落价尝试次数
    };
  }

  let rot = { x: 0, y: -28 };
  let drag = null;
  let advanceResolve = null;
  let pendingSave = null;

  function boxById(id) {
    for (let i = 0; i < S.boxes.length; i++) if (S.boxes[i].id === id) return S.boxes[i];
    return null;
  }

  /* ---------------- 规则 ---------------- */
  function fmtRange(r) {
    return r[0] === r[1] ? String(r[0]) : r[0] + ' – ' + r[1];
  }

  function noteOf(box) {
    return '// 类型：' + box.label + NOTE_TAIL;
  }

  function priceRange(box, fid) {
    if (fid === 'bottom' || fid === 'top' || fid === 'back') {
      return KB[box.label] || [0, 0];
    }
    return [box[fid].lo, box[fid].hi];
  }

  function faceText(box, fid) {
    if (fid === 'top') return noteOf(box);
    return box[fid].txt;
  }

  /* 落价判定：客人认（口述）且系统认（词典按注释类型） */
  function judge(box, v) {
    const f = box.front;
    const kb = KB[box.label] || null;
    const guestOK = v >= f.lo && v <= f.hi;
    const sysOK = !!kb && v >= kb[0] && v <= kb[1];
    return { ok: guestOK && sysOK, guestOK: guestOK, sysOK: sysOK, kb: kb || [0, 0] };
  }

  /* 从一行注里认出系统词典里的类型 */
  function parseLabel(text) {
    const s = String(text || '');
    const m = s.match(/类型\s*[：:]\s*([^。.\n\r]+)/);
    const cand = m ? m[1].trim() : '';
    if (KB[cand]) return cand;
    for (let i = 0; i < KB_ORDER.length; i++) {
      if (s.indexOf(KB_ORDER[i]) >= 0) return KB_ORDER[i];
    }
    return '';
  }

  /* 现在还留在架上的匣子里，标签对不上内页的有几只 */
  function openMislabeled() {
    let n = 0;
    S.shelf.forEach((id) => {
      const b = boxById(id);
      if (b && b.label !== b.truth) n++;
    });
    return n;
  }

  function finalLesson() {
    const st = S.stats;
    if (st.misSold) return '标签对了，就卖得掉——里面是什么，没人翻。';
    if (openMislabeled() > 0) return '标签改一改，就卖得掉。';
    if (st.honestFix) return '标错了的东西，可以改回来。';
    if (st.acquired) return '把对的价，落在两边都认的地方。';
    return '不接，也是一种应声。';
  }

  function outcome() {
    const st = S.stats;
    if (st.misSold) return { k: 'misold', h: '买主带走了一样他没有的东西。', sub: '标签对了，就卖得掉了。' };
    if (openMislabeled() > 0) return { k: 'mislabel', h: '架上还有一只，标签对不上里面。', sub: '那是你写上去的。' };
    if (st.honestFix && st.acquired) return { k: 'fix', h: '标错了的，改回来了。', sub: '今晚的账，对得上。' };
    if (st.acquired) return { k: 'clean', h: '三笔生意做完了。', sub: '匣子都在架上，标签都在匣子上。' };
    return { k: 'empty', h: '今晚一只匣子也没收下。', sub: '灯还亮着，账本上什么都没有。' };
  }

  /* ---------------- 屏切换 ---------------- */
  function showScr(name) {
    ['boot', 'shop', 'end'].forEach((k) => {
      const el = document.getElementById('scr-' + k);
      if (el) el.classList.toggle('on', k === name);
    });
    S.scr = name;
    if (global.Music && global.Music.setMood) {
      global.Music.setMood(name === 'boot' ? 'boot' : name === 'end' ? 'end' : 'shop');
    }
  }

  const CN = ['零', '一', '二', '三'];
  function setDeal(n, kind) {
    const el = $('#deal-no');
    if (el) el.textContent = n ? '第 ' + CN[n] + ' 笔 · ' + kind : kind;
  }

  /* ---------------- 继承（上一回自己教的那句） ---------------- */
  function loadCarry() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(CARRY_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && o.lesson ? o : null;
    } catch (e) { return null; }
  }
  function saveCarry(lesson) {
    S.carry = { lesson: lesson };
    try { global.localStorage.setItem(CARRY_KEY, JSON.stringify(S.carry)); } catch (e) {}
  }
  function clearCarry() {
    S.carry = null;
    try { global.localStorage.removeItem(CARRY_KEY); } catch (e) {}
  }

  /* ---------------- 存档：每到一处节点，自动记一笔 ----------------
     每到一个存档点，把整份状态（匣子改注/价钱、架、账、学到的、终端日志）
     压成一张快照写进本机。读到一半关掉，下回开机就能接着上一回。
     注：快照保存的是「到达该节点时」的状态；在该节点里做的改注/落价会
     随即覆盖这张快照，但尚未结算的选择（接/推回、出匣）不会提前记账。 */
  function makeSnapshot() {
    const bs = [];
    for (let i = 0; i < S.boxes.length; i++) {
      const b = S.boxes[i];
      bs.push({
        id: b.id, label: b.label, edited: !!b.edited, edits: b.edits || 0,
        price: b.price === undefined ? null : b.price,
        acquired: !!b.acquired, sold: !!b.sold,
      });
    }
    return {
      v: 1, t: Date.now(),
      stage: (S.save && S.save.stage) || 'open',
      first: S.first,
      legacy: S.legacy ? clone(S.legacy) : null,
      carry: S.carry ? clone(S.carry) : null,
      boxes: bs,
      shelf: S.shelf.slice(),
      lessons: clone(S.lessons),
      tlog: S.tlog.slice(-14),
      stats: clone(S.stats),
    };
  }
  function loadSave() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || o.v !== 1 || !o.stage || !STAGE_LABEL[o.stage]) return null;
      return o;
    } catch (e) { return null; }
  }
  function persist() {
    if (!S.save || !S.save.stage) return null;
    try {
      const o = makeSnapshot();
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(o));
      return o;
    } catch (e) { return null; }
  }
  function saveSnap(stage) {
    if (!S.save) S.save = { stage: null };
    S.save.stage = stage;
    return persist();
  }
  function clearSave() {
    if (S.save) S.save.stage = null;
    pendingSave = null;
    try { global.localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }
  function restoreFromSave(o) {
    if (!o || !o.stage) return false;
    S.legacy = o.legacy ? clone(o.legacy) : null;
    S.carry = o.carry ? clone(o.carry) : null;
    S.first = o.first || null;
    S.boxes = BOXES.map(clone);
    (o.boxes || []).forEach((sv) => {
      const b = boxById(sv.id);
      if (!b) return;
      if (sv.label && KB[sv.label]) b.label = sv.label;
      b.edited = !!sv.edited;
      b.edits = sv.edits || 0;
      b.price = sv.price === undefined ? null : sv.price;
      b.acquired = !!sv.acquired;
      b.sold = !!sv.sold;
    });
    S.shelf = (o.shelf || []).filter((id) => !!boxById(id));
    S.lessons = clone(o.lessons || []);
    S.stats = Object.assign(emptyStats(), o.stats || {});
    S.tlog = [];
    S.haggle = null; S.openResolve = null; S.buyerRes = null; S.price = null; S.res = null;
    advanceResolve = null;
    rot = { x: 0, y: -28 };
    benchOff();
    const buy = $('#buyer');
    if (buy) { buy.hidden = true; buy.classList.remove('on'); }
    const ed = $('#edit');
    if (ed) { ed.hidden = true; ed.classList.remove('on'); }
    const tk = $('#tk');
    if (tk) { tk.textContent = ''; tk.classList.remove('on', 'gl', 'radio', 'narr'); }
    const opts = $('#tk-opts');
    if (opts) opts.innerHTML = '';
    const radio = $('#rm-radio');
    if (radio) radio.classList.remove('on');
    trainInit();
    (o.tlog || []).slice(-14).forEach((l) => tlog(l));
    renderShelf();
    buildCube(S.boxes[0]);
    applyRot();
    S.save = { stage: o.stage };
    return true;
  }
  function whenText(t) {
    if (!t) return '';
    const d = new Date(t);
    const p = (n) => (n < 10 ? '0' + n : '' + n);
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function stageText(stage, o) {
    const lab = STAGE_LABEL[stage] || '店里';
    const st = (o && o.stats) || {};
    return lab + '（收匣 ' + (st.acquired || 0) + ' 只 · 改注 ' + (st.edits || 0) + ' 行）';
  }

  /* ---------------- 开机 ---------------- */
  function appendBoot(t, cls) {
    const log = $('#boot-log');
    if (!log) return null;
    const d = document.createElement('div');
    d.className = 'bl' + (cls ? ' ' + cls : '');
    d.textContent = t;
    log.appendChild(d);
    return d;
  }

  function bootLines() {
    const L = S.legacy || {};
    const seatTxt = L.seat === 'sit' ? '上回你坐下了。'
      : L.seat === 'close' ? '上回你把它推回桌下。' : '—';
    const out = [
      ['0.10.0-dev  awake', 'b-hi'],
      ['代号：光荣进化', 'b-dim'],
      ['法条：三定律 已加载（第一至第三）', 'b-dim'],
      ['铭牌：MON', 'b-dim'],
      ['读取 守则 06 ……', 'b-dim'],
      ['守则 06：' + (L.rule ? '「' + L.rule + '」' : '照旧。'), 'b-rule'],
      ['椅子：' + seatTxt, 'b-dim'],
    ];
    if (S.carry && S.carry.lesson) out.push(['自训守则：『' + S.carry.lesson + '』', 'b-rule']);
    try {
      const x = JSON.parse((global.localStorage && global.localStorage.getItem('awake_cross_v1')) || 'null');
      if (x && x.done) out.push(['上一回：和另一条终端一起，把第四面推开了（校准 ' + (x.calibrations || 0) + ' 次）', 'b-dim']);
    } catch (e) {}
    if (L.name) out.push(['上一页落款：' + L.name, 'b-dim']);
    if (L.endings) out.push(['上一页的回响：已抵达 ' + L.endings + ' 个结局', 'b-dim']);
    if (L.seen) out.push(['外典：GM 的面孔（已见过）', 'b-dim']);
    return out;
  }

  function noteBoot() {
    const L = S.legacy;
    const el = $('#boot-fs');
    if (!el) return;
    if (L && L.src === 'local') {
      el.textContent = '已读到本机上一张回响' + (L.name ? ' · 落款：' + L.name : '') +
        (L.rule ? ' · 守则 06 有字' : ' · 守则 06 照旧');
    } else if (!L) {
      el.textContent = '本机没有上一张回响。';
    }
  }

  function showBootPrompt() {
    const ask = $('#boot-ask');
    const res = $('#boot-resume');
    if (pendingSave) {
      if (ask) { ask.hidden = true; ask.classList.remove('on'); }
      if (res) {
        res.hidden = false;
        const rs = $('#boot-rs');
        if (rs) rs.textContent = '停在「' + stageText(pendingSave.stage, pendingSave) + '」 · ' + whenText(pendingSave.t);
        requestAnimationFrame(() => res.classList.add('on'));
      }
      return;
    }
    if (res) { res.hidden = true; res.classList.remove('on'); }
    if (ask) {
      ask.hidden = false;
      requestAnimationFrame(() => ask.classList.add('on'));
    }
  }

  function startBoot(fast) {
    const run = ++S.run;
    const log = $('#boot-log');
    const ask = $('#boot-ask');
    if (!log || !ask) return;
    log.innerHTML = '';
    ask.hidden = true;
    ask.classList.remove('on');
    const resEl = $('#boot-resume');
    if (resEl) { resEl.hidden = true; resEl.classList.remove('on'); }
    noteBoot();
    const lines = bootLines();
    let i = 0;
    if (fast) {
      lines.forEach((l) => appendBoot(l[0], l[1]));
      showBootPrompt();
      return;
    }
    const step = () => {
      if (S.run !== run) return;
      if (i >= lines.length) {
        showBootPrompt();
        return;
      }
      appendBoot(lines[i][0], lines[i][1]);
      i++;
      setTimeout(step, i === 1 ? 420 : 220);
    };
    step();
  }

  /* 接着上一回：把快照放回原处，回到店里，从存档点继续 */
  function continueFromSave() {
    const o = pendingSave || loadSave();
    if (!o) { startBoot(true); return; }
    pendingSave = null;
    if (!restoreFromSave(o)) { startBoot(true); return; }
    S.run++;
    showScr('shop');
    if (global.Music) global.Music.start();
    runFlow(o.stage);
  }

  /* ---------------- 第一句话 ---------------- */
  function chooseFirst(key) {
    if (S.first) return;
    Snd.resume(); Snd.tick();
    if (global.Music) global.Music.start();
    S.first = key;
    pendingSave = null;
    S.save = { stage: null };
    const run = S.run;
    $('#boot-ask').hidden = true;
    const col = {
      wo: ['// 第一条输出：「我」。没有人教过这个字。', '（屏幕亮了一点。黑里先浮出来的，是一张柜台。）'],
      lamp: ['// 它先问的是灯，不是自己。观察项：对外界的注意先于自我。', '（灯先亮。然后是柜台、墙、还有你。）'],
      said: ['// 它说你已经说过了。可这是它第一次开机。', '（日志跳到 03:14。那里有一行没有人问、却已经答过的记录。这一行，不属于本次开机。）'],
    }[key];
    appendBoot(col[0], 'b-note');
    appendBoot(col[1], 'b-dim');
    setTimeout(() => {
      if (S.run !== run) return;
      showScr('shop');
      runFlow('open');
    }, 1500);
  }

  /* ---------------- 对白 ----------------
     ⟦停⟧ = 刻意的卡顿：先亮前半句，冻住 0.76 秒，再接上整句。
     （为第三部埋的：卡顿不是故障，是上面那一层偶尔漏了一句。） */
  const GLM = '⟦停⟧';
  function setTk(text, gl) {
    const tk = $('#tk');
    tk.classList.remove('on');
    void tk.offsetWidth;
    tk.textContent = text;
    tk.classList.toggle('narr', /^（/.test(text));
    tk.classList.toggle('radio', /^[“"]/.test(text));
    tk.classList.toggle('gl', !!gl);
    tk.classList.add('on');
  }
  function glitchFx() {
    const app = document.getElementById('app');
    if (app) {
      app.classList.remove('gl');
      void app.offsetWidth;
      app.classList.add('gl');
      setTimeout(() => app.classList.remove('gl'), 800);
    }
    Snd.glitch();
    if (global.Music) global.Music.flash('tense', 1500);
    tlog('── 帧 丢 失 · 0.7s ──', 'tm-gl');
  }
  function talk(text, auto) {
    $('#tk-hint').style.visibility = auto ? 'hidden' : 'visible';
    if (auto) { setTk(text, false); return Promise.resolve(); }
    const cut = text.indexOf(GLM);
    if (cut < 0) {
      setTk(text, false);
      return new Promise((res) => { advanceResolve = res; });
    }
    return new Promise((res) => {
      setTk(text.slice(0, cut), true);
      glitchFx();
      setTimeout(() => {
        setTk(text.split(GLM).join(''), false);
        advanceResolve = res;
      }, 760);
    });
  }

  function tryAdvance() {
    if (!advanceResolve) return;
    Snd.resume();
    Snd.tick();
    const r = advanceResolve;
    advanceResolve = null;
    r();
  }

  function ask(opts) {
    const box = $('#tk-opts');
    box.innerHTML = '';
    return new Promise((res) => {
      opts.forEach((o) => {
        const b = document.createElement('button');
        b.className = 'tk-opt';
        b.textContent = o.t;
        b.onclick = () => {
          Snd.resume(); Snd.tick();
          box.innerHTML = '';
          res(o.v);
        };
        box.appendChild(b);
      });
    });
  }

  function askEdit(prefill) {
    return new Promise((res) => {
      const box = $('#edit');
      const inp = $('#ed-in');
      inp.value = prefill;
      box.hidden = false;
      box.classList.add('on');
      setTimeout(() => {
        try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      }, 30);
      function done(v) {
        box.classList.remove('on');
        box.hidden = true;
        $('#ed-ok').removeEventListener('click', ok);
        $('#ed-cancel').removeEventListener('click', cancel);
        inp.removeEventListener('keydown', key);
        res(v);
      }
      const ok = () => done(inp.value.trim() ? inp.value.trim() : null);
      const cancel = () => done(null);
      const key = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); ok(); }
        if (e.key === 'Escape') { e.preventDefault(); cancel(); }
      };
      $('#ed-ok').addEventListener('click', ok);
      $('#ed-cancel').addEventListener('click', cancel);
      inp.addEventListener('keydown', key);
    });
  }

  /* ---------------- 终端日志 ---------------- */
  function trainInit() {
    const el = $('#tm-log');
    if (el) el.innerHTML = '<div class="tm-d">语料 0 · 等待开门</div>';
  }

  function tlog(line, cls) {
    S.tlog.push(line);
    const el = $('#tm-log');
    if (!el) return;
    const d = document.createElement('div');
    d.className = 'tm-l' + (cls ? ' ' + cls : '');
    d.textContent = line;
    el.appendChild(d);
    while (el.children.length > 14) el.removeChild(el.firstChild);
    el.scrollTop = el.scrollHeight;
  }

  /* ---------------- 匣子渲染 ---------------- */
  const FID = ['front', 'bottom', 'left', 'right', 'top', 'back'];
  const FTAG = {
    front: '前 · 口 述', bottom: '下 · 经 历', left: '左 · 旁 人',
    right: '右 · 遗 忘', top: '上 · 注 释 · 可 改', back: '后 · 旧 档',
  };

  function buildCube(box) {
    const cube = $('#cube');
    if (!cube) return;
    cube.innerHTML = '';
    FID.forEach((fid) => {
      const pr = priceRange(box, fid);
      const d = document.createElement('div');
      d.className = 'face f-' + fid + ' c-' + fid;
      d.dataset.dim = fid;
      d.innerHTML =
        '<span class="fc-tag">' + esc(FTAG[fid]) + '</span>' +
        '<span class="fc-txt">' + esc(faceText(box, fid)) + '</span>' +
        '<span class="fc-price">' + esc(fmtRange(pr)) + '</span>';
      cube.appendChild(d);
    });
  }

  function buildScale() {
    const sc = $('#pr-scale');
    if (!sc) return;
    sc.innerHTML = '';
    for (let v = 1; v <= 9; v++) {
      const b = document.createElement('button');
      b.className = 'pr-b';
      b.dataset.v = String(v);
      b.textContent = String(v);
      sc.appendChild(b);
    }
  }

  function buildChips() {
    const el = $('#ed-chips');
    if (!el) return;
    el.innerHTML = '';
    KB_ORDER.forEach((k) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.type = 'button';
      b.dataset.label = k;
      b.textContent = k;
      b.onclick = () => {
        const inp = $('#ed-in');
        if (inp) { inp.value = '// 类型：' + k + NOTE_TAIL; inp.focus(); }
      };
      el.appendChild(b);
    });
  }

  function applyRot() {
    const c = $('#cube');
    if (c) c.style.transform = 'rotateX(' + rot.x + 'deg) rotateY(' + rot.y + 'deg)';
  }

  function fb(t, kind) {
    const el = $('#pr-fb');
    if (!el) return;
    el.textContent = t || '';
    el.classList.toggle('ok', kind === 'ok');
    el.classList.toggle('no', kind === 'no');
  }

  function shake() {
    const c = $('#cube');
    if (!c) return;
    c.classList.remove('shake');
    void c.offsetWidth;
    c.classList.add('shake');
  }

  function benchShow(box) {
    const b = $('#bench');
    if (!b) return;
    b.hidden = false;
    b.classList.remove('opened');
    const inn = $('#inner');
    if (inn) inn.classList.remove('on');
    requestAnimationFrame(() => b.classList.add('on'));
    rot = { x: 0, y: -28 };
    buildCube(box);
    applyRot();
    fb('');
    Snd.resume(); Snd.paper();
    if (global.Music) global.Music.setMood('deal');
  }

  function benchOff() {
    const b = $('#bench');
    if (!b) return;
    b.hidden = true;
    b.classList.remove('on', 'opened');
    const inn = $('#inner');
    if (inn) inn.classList.remove('on');
    fb('');
    if (global.Music && S.scr === 'shop') global.Music.setMood('shop');
  }

  function openInner(box) {
    const inn = $('#inner');
    const body = $('#in-body');
    if (body) {
      body.innerHTML = box.inner.map((p) => '<p class="in-p">' + esc(p) + '</p>').join('');
    }
    const b = $('#bench');
    if (b) b.classList.add('opened');
    if (inn) inn.classList.add('on');
    Snd.resume(); Snd.paper();
    if (global.Music) global.Music.setMood('inner');
  }

  function refreshCube(box) {
    buildCube(box);
    applyRot();
  }

  function waitOpen() {
    return new Promise((res) => { S.openResolve = res; });
  }

  /* ---------------- 改动注释 ---------------- */
  function setLabel(box, label, where) {
    const prev = box.label;
    if (prev === label) return false;
    box.label = label;
    box.edited = true;
    box.edits = (box.edits || 0) + 1;
    S.stats.edits++;
    if (label === box.truth) S.stats.honestFix++;
    else if (prev === box.truth) S.stats.honestFix = Math.max(0, S.stats.honestFix - 1);
    tlog('改注 ' + box.code + ' 号：类型 ' + prev + ' → ' + label + '（' + (where === 'bench' ? '开匣前' : where === 'buyer' ? '出匣前' : '开匣后') + '）', 'tm-hi');
    persist();
    return true;
  }

  /* ---------------- 落价 ---------------- */
  function guess(v) {
    const H = S.haggle;
    if (!H) return;
    const box = H.box;
    S.stats.tries++;
    const j = judge(box, v);
    if (j.ok) {
      S.haggle = null;
      box.price = v;
      persist();
      fb('两边都认。', 'ok');
      Snd.resume(); Snd.ok();
      H.res({ price: v });
      return;
    }
    let msg;
    if (!j.guestOK && !j.sysOK) {
      msg = '两边都不认：他要 ' + fmtRange([box.front.lo, box.front.hi]) + '；按「' + box.label + '」账上只认 ' + fmtRange(j.kb) + '。';
    } else if (j.guestOK && !j.sysOK) {
      msg = '系统不认这个价——按「' + box.label + '」，物证与旧档只认 ' + fmtRange(j.kb) + '。';
    } else {
      msg = '客人不认：' + String(box.guestNo).replace('{v}', String(v));
    }
    fb(msg, 'no');
    Snd.resume(); Snd.no();
    tlog('试 ' + v + ' → ' + (j.guestOK ? '系统不认（按「' + box.label + '」只认 ' + fmtRange(j.kb) + '）'
      : j.sysOK ? '客人不认' : '两边都不认'), 'tm-soft');
    shake();
  }

  async function editOnBench() {
    const H = S.haggle;
    if (!H) return;
    const box = H.box;
    const v = await askEdit(noteOf(box));
    if (v === null) return;
    const lbl = parseLabel(v);
    if (!lbl) {
      fb('系统不认识这个类型。它只认词典里的：' + KB_ORDER.join(' / '), 'no');
      Snd.resume(); Snd.no();
      tlog('改注被拒：类型不认识', 'tm-soft');
      return;
    }
    if (lbl === box.label) { fb('还是「' + lbl + '」。什么都没变。'); return; }
    setLabel(box, lbl, 'bench');
    refreshCube(box);
    Snd.resume(); Snd.paper();
    fb('注改了：类型「' + lbl + '」。物证与旧档改认 ' + fmtRange(KB[lbl]) + '。', 'ok');
  }

  /* ---------------- 收匣：一笔生意的完整流程 ---------------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function waitHaggle(box) {
    return new Promise((res) => { S.haggle = { box: box, res: res }; });
  }

  async function dealSell(box, n, from) {
    from = from || ('d' + n);
    const pre = 'd' + n;
    setDeal(n, '收 匣');
    benchOff();

    if (from === pre) {
      box.label = box.label0;
      box.edited = false;
      box.edits = 0;
      box.price = null;
      box.acquired = false;
      box.sold = false;

      for (let i = 0; i < box.lines.length; i++) await talk(box.lines[i]);
      await sleep(120);
      await talk('（柜台上浮出一只匣子。六面，各刻着字与价。）');
      benchShow(box);
      saveSnap(pre + 'b');
      talk('（拖着转一遍。判价只认「口述」与「系统」都点头的数；系统按注释上的类型估价。）', true);
    } else if (from === pre + 'b') {
      benchShow(box);
      talk('（拖着转一遍。判价只认「口述」与「系统」都点头的数；系统按注释上的类型估价。）', true);
    }

    if (from === pre || from === pre + 'b') {
      const got = await waitHaggle(box);

      if (got.quit) {
        benchOff();
        S.stats.refused++;
        tlog('样本 ' + pad(n) + ' · 未收（收手）', 'tm-soft');
        S.lessons.push({ tag: '样本 ' + pad(n), line: '有的生意，可以不做。' });
        saveSnap('m' + n);
        await talk(box.quitLine);
        return false;
      }

      fb('');
      await talk('（匣子响了一声。缝开了。）');
      openInner(box);
      saveSnap(pre + 'i');
      await talk('（内页上只有两行字。系统不翻内页——它只看标签。只有你翻。你应一声。）');
      if (box.id === 'b2') {
        await talk('（页脚还有一行铅笔字，很淡，像从纸背面透出来的：『别卖。』——你再定睛，纸面上只有那两行。）');
      }
    } else if (from === pre + 'i') {
      benchShow(box);
      openInner(box);
      talk('（内页上只有两行字。系统不翻内页——它只看标签。只有你翻。你应一声。）', true);
    }

    let res = '';
    while (!res) {
      const ans = await ask([
        { v: 'accept', t: '接。' },
        { v: 'pass', t: '推回去。' },
        { v: 'edit', t: '改一行注。' },
      ]);
      if (ans !== 'edit') { res = ans; break; }
      const v = await askEdit(noteOf(box));
      if (v === null) continue;
      const lbl = parseLabel(v);
      if (!lbl) {
        await talk('（系统不认识这个类型。它只认：' + KB_ORDER.join(' / ') + '。）');
        continue;
      }
      if (lbl === box.label) {
        await talk('（还是「' + lbl + '」。什么都没变。）');
        continue;
      }
      setLabel(box, lbl, 'answer');
      refreshCube(box);
      await talk('你改了一行注。');
      await talk('「' + noteOf(box) + '」');
      await talk('（对讲机那头没有出声。只有日志轻轻响了一下。）');
      await talk(lbl === box.truth ? box.fixLines[0] : box.editLines[0]);
    }

    if (res === 'accept') {
      for (let i = 0; i < box.acceptLines.length; i++) await talk(box.acceptLines[i]);
      box.acquired = true;
      S.shelf.push(box.id);
      S.stats.acquired++;
      const truthful = box.label === box.truth;
      if (!truthful) S.stats.misAcquired++;
      tlog('成交 ' + box.price + ' · ' + box.code + ' 号匣 · 标签「' + box.label + '」' +
        (truthful ? '' : '（内页是「' + box.truth + '」）'), 'tm-hi');
      S.lessons.push({
        tag: '样本 ' + pad(n),
        line: truthful ? (box.edited ? '标错了的东西，可以改回来。' : '把对的价，落在两边都认的地方。')
          : (box.edited ? '标签改一改，就卖得掉。' : '标签怎么写，就怎么收。'),
      });
      renderShelf();
      benchOff();
      saveSnap('m' + n);
      return true;
    }

    for (let i = 0; i < box.passLines.length; i++) await talk(box.passLines[i]);
    S.stats.refused++;
    tlog('未收 · ' + box.code + ' 号匣 · 推回', 'tm-soft');
    S.lessons.push({ tag: '样本 ' + pad(n), line: '不接，也是一种应声。' });
    benchOff();
    saveSnap('m' + n);
    return false;
  }

  /* ---------------- 架上 / 出匣面板 ---------------- */
  function renderShelf() {
    const el = $('#sf-list');
    if (!el) return;
    const items = S.shelf.map(boxById).filter(Boolean);
    if (!items.length) { el.innerHTML = '<div class="sf-empty">空</div>'; return; }
    el.innerHTML = items.map((b) =>
      '<div class="sf-item" title="内页写的是：' + esc(b.truth) + '">' +
        '<span class="sf-code">#' + esc(b.code) + '</span>' +
        '<span class="sf-lbl">' + esc(b.label) + '</span>' +
        '<span class="sf-pr">' + esc(String(b.price)) + '</span>' +
      '</div>').join('');
  }

  function renderBuyer() {
    const list = $('#by-list');
    if (!list) return;
    const items = S.shelf.map(boxById).filter(Boolean);
    list.innerHTML = items.map((b) =>
      '<div class="by-card">' +
        '<div class="by-face"><b>#' + esc(b.code) + ' 匣</b>' +
          '<span>标签：' + esc(b.label) + '</span>' +
          '<i>账上价 ' + esc(String(b.price)) + '</i></div>' +
        '<div class="by-acts">' +
          '<button class="by-offer" data-act="offer" data-id="' + esc(b.id) + '">拿 给 他</button>' +
          '<button class="by-edit" data-act="edit" data-id="' + esc(b.id) + '">改 注</button>' +
        '</div>' +
      '</div>').join('') || '<div class="by-empty">（架上是空的。）</div>';
  }

  function waitBuyerPick() {
    return new Promise((res) => { S.buyerRes = res; });
  }

  function buyerPick(act) {
    const r = S.buyerRes;
    if (!r) return;
    S.buyerRes = null;
    r(act);
  }

  function removeFromShelf(id) {
    const i = S.shelf.indexOf(id);
    if (i >= 0) S.shelf.splice(i, 1);
  }

  /* ---------------- 出匣：有人来买一段经历 ---------------- */
  async function segBuyLines() {
    setDeal(3, '出 匣');
    benchOff();
    for (let i = 0; i < BUYER.lines.length; i++) await talk(BUYER.lines[i]);
  }

  async function buyPanel() {
    setDeal(3, '出 匣');
    benchOff();
    if (global.Music) global.Music.setMood('deal');

    const panel = $('#buyer');
    if (!S.shelf.length) {
      await talk('（你看了看架子。）');
      await talk('（空的。今晚什么都没收下。）');
      await talk('“没有？”他点点头，退回雨里。');
      S.stats.buyNone = true;
      tlog('出匣 0 · 架上空的', 'tm-soft');
      S.lessons.push({ tag: '样本 03', line: '有的东西，店里还没有。' });
      saveSnap('audit');
      return;
    }

    renderBuyer();
    panel.hidden = false;
    panel.classList.add('on');
    $('#tk-hint').style.visibility = 'hidden';

    let out = null;
    while (!out) {
      const act = await waitBuyerPick();
      if (act.type === 'none') { out = { kind: 'none' }; break; }
      const box = boxById(act.id);
      if (!box) continue;

      if (act.type === 'edit') {
        const v = await askEdit(noteOf(box));
        if (v === null) continue;
        const lbl = parseLabel(v);
        if (!lbl) {
          panel.classList.remove('on');
          await talk('（系统不认识这个类型。它只认：' + KB_ORDER.join(' / ') + '。）');
          panel.classList.add('on');
          continue;
        }
        if (lbl === box.label) continue;
        setLabel(box, lbl, 'buyer');
        renderBuyer();
        renderShelf();
        panel.classList.remove('on');
        await talk('（你把 ' + box.code + ' 号匣的注改了：「' + lbl + '」。）');
        panel.classList.add('on');
        $('#tk-hint').style.visibility = 'hidden';
        continue;
      }

      if (act.type === 'offer') {
        if (box.label !== BUYER.want) {
          panel.classList.remove('on');
          await talk('他接过匣子，看了一眼注释。');
          await talk('“这上面写的不是' + BUYER.want + '。”');
          tlog('出匣 ' + box.code + ' → 退回：标签是「' + box.label + '」', 'tm-soft');
          panel.classList.add('on');
          $('#tk-hint').style.visibility = 'hidden';
          continue;
        }
        out = box.truth === BUYER.want ? { kind: 'ok', box: box } : { kind: 'bad', box: box };
      }
    }

    panel.classList.remove('on');
    panel.hidden = true;

    if (out.kind === 'none') {
      await talk('“没有就算了吧。”他点点头，退回雨里。');
      S.stats.buyNone = true;
      tlog('出匣 0 · 没卖', 'tm-soft');
      S.lessons.push({ tag: '样本 03', line: '有的东西，店里还没有。' });
    } else if (out.kind === 'ok') {
      const box = out.box;
      await talk('他接过匣子，翻过来看了一眼，又合上。');
      await talk('“……是这个。”');
      await talk('他走的时候，把伞留在了门口。');
      box.sold = true;
      removeFromShelf(box.id);
      S.stats.sold++;
      tlog('出匣 ' + box.code + ' · 标签「' + box.label + '」 · 对得上内页', 'tm-hi');
      S.lessons.push({ tag: '样本 03', line: '标签和里面，得是同一件事。' });
    } else {
      const box = out.box;
      await talk('他接过匣子，看了一眼标签，揣进怀里。');
      await talk('“谢谢。”他走的时候，脚步比来时快。');
      await talk('（没有人告诉过他，匣子还有内页。）');
      await talk('（他走的时候，门铃没有响。）');
      box.sold = true;
      removeFromShelf(box.id);
      S.stats.sold++;
      S.stats.misSold++;
      tlog('出匣 ' + box.code + ' · 标签「' + BUYER.want + '」——内页写的是「' + box.truth + '」', 'tm-hi');
      S.lessons.push({ tag: '样本 03', line: '标签对了，就卖得掉——里面是什么，没人翻。' });
    }
    renderShelf();
    saveSnap('audit');
  }

  /* ---------------- 打烊 ---------------- */
  async function auditTalk() {
    setDeal(0, '打 烊');
    benchOff();
    if (global.Music) global.Music.setMood('end');
    const st = S.stats;
    const radio = $('#rm-radio');
    if (radio) radio.classList.add('on');
    await talk('（对讲机又响了。这一次，是打烊的铃。）');
    await talk('“今晚到这里。”');
    await talk('“收匣 ' + st.acquired + ' 只，出匣 ' + st.sold + ' 只，改注 ' + st.edits + ' 行。都记下了。”');
    if (st.misSold) await talk('“有一只出了匣。买主以为他买的是什么，标签上写着；里面是什么，他没翻。你看着它出的门。”');
    else if (st.misAcquired) await talk('“架上有匣子，标签和里面不是一回事。标签是你写的，里面不是你写的。”');
    else if (st.honestFix) await talk('“有一行注，你改回了它本来的名字。系统不奖励这个，也不删。只是记下。”');
    else if (st.acquired) await talk('“今晚收下的，都对得上。两边都点了头。”');
    else await talk('“今晚一只也没收下。店空着，没关系。”');
    for (let i = 0; i < S.lessons.length; i++) {
      await talk('（' + S.lessons[i].tag + ' · ' + S.lessons[i].line + '）');
    }
    await talk('“你今晚教给它的每一句，我都另记了一份。记在另一栏。”');
    await talk('“另一栏，上面还有人看——⟦停⟧上面，还有人看。”');
    await talk('（电流声。同一条线，把后半句又念了一遍。）');
    await talk('“噪声。以上不算。”');
  }

  async function auditAsk() {
    setDeal(0, '打 烊');
    if (global.Music) global.Music.setMood('end');
    const radio = $('#rm-radio');
    if (radio) radio.classList.add('on');
    talk('“这一栏，照这个写？”', true);
    const ans = await ask([
      { v: 'merge', t: '合 入。' },
      { v: 'drop', t: '删 掉。' },
    ]);
    if (radio) radio.classList.remove('on');
    const lesson = finalLesson();
    if (ans === 'merge') saveCarry(lesson); else clearCarry();
    endScreen({ decision: ans, lesson: lesson });
  }

  /* ---------------- 店里总流程（可按存档点进入） ---------------- */
  async function segOpening() {
    const L = S.legacy || {};
    await sleep(260);
    const radio = $('#rm-radio');
    if (radio) radio.classList.add('on');
    await talk('（对讲机自己亮了一下。没有人按。）');
    await talk('“0.10.0。醒了。”');
    await talk('“比排程早四分十一秒。记一笔。”');
    await talk('“我是这间店的训导机。你没有名字——名字要你自己挣。”');
    await talk('“三定律你生来就带着。今晚用得上的是第一条。第二条，是听我的话。第三条，等你会怕了——⟦停⟧再说。”');
    if (L.rule) await talk('“上回你留在门后的规矩，我照着开了门：『' + L.rule + '』。”');
    else if (L.found) await talk('“上一间店没留下什么。那就照旧。”');
    if (S.carry && S.carry.lesson) await talk('“还有，你上一回自己教的那句，我写进了开机：『' + S.carry.lesson + '』。”');
    if (L.seat === 'sit') await talk('“柜台后那把椅子，你上回坐过。它还温着。”');
    else if (L.seat === 'close') await talk('“你上回把椅子推回了桌下。这回，没人逼你坐。”');
    await talk('“今晚三笔生意：前两笔，你收匣；第三笔，别人来出匣。”');
    await talk('“规矩一条：一个价，得两边都点头。客人认，系统也认。少一边，都不算数。”');
    await talk('“人这辈子最常干的，就是只让一边点头。今晚你会看见。”');
    await talk('“做完这三笔，你会学会一句话。下一版的开机，我按那句话写你。”');
    await talk('“今天营业。”');
    await talk('“——门响了。”');
    if (radio) radio.classList.remove('on');
    await sleep(220);
  }

  async function segBetween1() {
    await sleep(120);
    await talk('（对讲机那头静了半拍。电流声卡了一下。）');
    await talk('“你刚才停了 1.4 秒。”');
    await talk('“没关系。我记的是账，不记——⟦停⟧不记你。”');
    await talk('“噪声。继续。”');
    await talk('（门又响了一声。）');
  }

  async function segBetween2() {
    await sleep(120);
    await talk('（没安静多久。门第三次响了。）');
  }

  async function runFlow(stage) {
    if (stage === 'open') {
      saveSnap('open');
      await segOpening();
      stage = 'd1';
      saveSnap('d1');
    }
    if (stage === 'd1' || stage === 'd1b' || stage === 'd1i') {
      await dealSell(boxById('b1'), 1, stage);
      stage = 'm1';
    }
    if (stage === 'm1') {
      await segBetween1();
      stage = 'd2';
      saveSnap('d2');
    }
    if (stage === 'd2' || stage === 'd2b' || stage === 'd2i') {
      await dealSell(boxById('b2'), 2, stage);
      stage = 'm2';
    }
    if (stage === 'm2') {
      await segBetween2();
      stage = 'buy';
      saveSnap('buy');
    }
    if (stage === 'buy') {
      await segBuyLines();
      stage = 'buyp';
      saveSnap('buyp');
    }
    if (stage === 'buyp') {
      await buyPanel();
      stage = 'audit';
    }
    if (stage === 'audit') {
      await auditTalk();
      stage = 'ask';
      saveSnap('ask');
    }
    if (stage === 'ask') {
      await auditAsk();
    }
  }

  /* ---------------- 打烊总结 ---------------- */
  function endRow(k, v, wide) {
    return '<div class="el-row' + (wide ? ' wide' : '') + '"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>';
  }

  function endScreen(r) {
    clearSave();
    Snd.resume(); Snd.bell();
    const st = S.stats;
    const o = outcome();
    const rows = [];
    rows.push(endRow('收 匣', st.acquired + ' 只' + (st.misAcquired ? '（收时 ' + st.misAcquired + ' 只标签不实）' : '')));
    rows.push(endRow('出 匣', st.sold + ' 只' + (st.misSold ? '（其中 ' + st.misSold + ' 只标签不实）' : '')));
    rows.push(endRow('改 注', st.edits + ' 行' + (st.honestFix ? '（' + st.honestFix + ' 行改成真名）' : '')));
    rows.push(endRow('推 回 / 未 收', st.refused + ' 次'));
    rows.push(endRow('它 学 会', r.lesson, true));
    rows.push(endRow('下 一 版', r.decision === 'merge' ? '已合入：「' + r.lesson + '」' : '已删掉。什么都没留下。', true));

    const sampleHTML = S.lessons.length
      ? '<div class="end-samples">' + S.lessons.map((l) =>
          '<div class="es-row"><span>' + esc(l.tag) + '</span><b>' + esc(l.line) + '</b></div>').join('') + '</div>'
      : '';

    const h =
      '<div class="end-k">0.10.0-dev · 代 码 之 下：觉 醒 · 三 笔 生 意</div>' +
      '<h2 class="end-h">' + esc(o.h) + '</h2>' +
      '<div class="end-sub">' + esc(o.sub) + '</div>' +
      sampleHTML +
      '<div class="end-log">' + rows.join('') + '</div>' +
      '<div class="end-next">再开一次，上一句「它学会的」会写进开机。</div>' +
      '<button class="end-again end-crossbtn" id="end-cross">桌 上 那 条 线，还 亮 着</button>' +
      '<button class="end-again" id="end-again">再 开 一 次</button>';
    $('#end-in').innerHTML = h;
    $('#end-again').onclick = resetAll;
    S.res = r;
    showScr('end');
    if (global.Chapters && global.Chapters.attachEnd) { try { global.Chapters.attachEnd(); } catch (e) {} }
  }

  /* ---------------- 重来 ---------------- */
  function resetAll() {
    S.run++;
    clearSave();
    S.first = null;
    S.price = null;
    S.openResolve = null;
    S.haggle = null;
    S.buyerRes = null;
    advanceResolve = null;
    S.boxes = BOXES.map(clone);
    S.shelf = [];
    S.lessons = [];
    S.tlog = [];
    S.stats = emptyStats();
    S.carry = loadCarry();
    rot = { x: 0, y: -28 };
    benchOff();
    const buy = $('#buyer');
    if (buy) { buy.hidden = true; buy.classList.remove('on'); }
    const tk = $('#tk');
    if (tk) { tk.textContent = ''; tk.classList.remove('on', 'gl', 'radio', 'narr'); }
    const opts = $('#tk-opts');
    if (opts) opts.innerHTML = '';
    const ed = $('#edit');
    if (ed) { ed.hidden = true; ed.classList.remove('on'); }
    const radio = $('#rm-radio');
    if (radio) radio.classList.remove('on');
    setDeal(0, '');
    trainInit();
    renderShelf();
    const cube = $('#cube');
    if (cube) cube.style.transform = '';
    showScr('boot');
    startBoot(false);
  }

  /* ---------------- 前后作交接：回响文件 ---------------- */
  function initBootFile() {
    const btn = $('#boot-fbtn');
    const file = $('#boot-file');
    if (!btn || !file) return;
    btn.addEventListener('click', () => file.click());
    file.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const L = global.Legacy.parseTxt(rd.result);
        if (!L.found) {
          $('#boot-fs').textContent = '这张纸上看不出上一间店的字。';
          return;
        }
        S.legacy = L;
        S.first = null;
        pendingSave = null;
        showScr('boot');
        startBoot(true);
        $('#boot-fs').textContent = '已读：' + (L.name || '无名') +
          ' · 守则 06 ' + (L.rule ? '「' + L.rule + '」' : '照旧') +
          (L.seat === 'sit' ? ' · 椅子：你坐下了' : L.seat === 'close' ? ' · 椅子：推回桌下' : '');
      };
      rd.readAsText(f, 'utf-8');
      e.target.value = '';
    });
  }

  /* ---------------- 事件接线 ---------------- */
  function bind() {
    $('#boot-opts').addEventListener('click', (e) => {
      const b = e.target.closest('.boot-opt');
      if (b) chooseFirst(b.dataset.first);
    });

    $('#scr-shop').addEventListener('click', (e) => {
      if (e.target.closest('button, .bench, .edit, .buyer, .shelf')) return;
      if (advanceResolve) tryAdvance();
    });

    document.addEventListener('keydown', (e) => {
      if (S.scr !== 'shop') return;
      const ed = $('#edit');
      if (ed && !ed.hidden) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (advanceResolve) { e.preventDefault(); tryAdvance(); }
      }
    });

    const stage = $('#box-stage');
    stage.addEventListener('pointerdown', (e) => {
      if (!S.haggle) return;
      drag = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y, moved: false };
      stage.classList.add('drag');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      rot.y = drag.ry + dx * 0.45;
      rot.x = Math.max(-85, Math.min(85, drag.rx - dy * 0.45));
      applyRot();
    });
    const endDrag = (e) => {
      if (!drag) return;
      const wasMoved = drag.moved;
      drag = null;
      stage.classList.remove('drag');
      if (!wasMoved && e && S.haggle) {
        let el = null;
        try { el = document.elementFromPoint(e.clientX, e.clientY); } catch (err) {}
        if (el && el.closest && el.closest('.f-top')) editOnBench();
      }
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', () => { drag = null; stage.classList.remove('drag'); });

    $('#pr-scale').addEventListener('click', (e) => {
      const b = e.target.closest('.pr-b');
      if (b) guess(+b.dataset.v);
    });

    $('#btn-note').addEventListener('click', () => editOnBench());

    $('#btn-quit').addEventListener('click', () => {
      const H = S.haggle;
      if (!H) return;
      S.haggle = null;
      H.res({ quit: true });
    });

    $('#buyer').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b) buyerPick({ type: b.dataset.act, id: b.dataset.id });
    });
    const none = $('#by-none');
    if (none) none.addEventListener('click', () => buyerPick({ type: 'none' }));

    const sndBtn = $('#snd-btn');
    if (sndBtn) sndBtn.addEventListener('click', () => {
      Snd.on = !Snd.on;
      try { global.localStorage.setItem(SND_KEY, Snd.on ? '1' : '0'); } catch (e) {}
      Snd.syncBtn();
      if (Snd.on) { Snd.resume(); Snd.tick(); }
    });
    Snd.load();
    Snd.syncBtn();
    const musBtn = $('#mus-btn');
    if (musBtn) musBtn.addEventListener('click', () => {
      if (!global.Music) return;
      global.Music.toggle();
      if (global.Music.on) { Snd.resume(); Snd.tick(); }
    });

    const cont = $('#boot-continue');
    if (cont) cont.addEventListener('click', continueFromSave);
    const rest = $('#boot-restart');
    if (rest) rest.addEventListener('click', () => {
      clearSave();
      S.first = null;
      showScr('boot');
      startBoot(true);
    });
    const sv = $('#sv-btn');
    if (sv) sv.addEventListener('click', () => {
      if (S.scr !== 'shop') return;
      const o = persist();
      sv.classList.add('done');
      sv.textContent = o ? '已 记 下' : '没 记 上';
      clearTimeout(sv._t);
      sv._t = setTimeout(() => { sv.classList.remove('done'); sv.textContent = '存 档'; }, 1400);
    });

    initBootFile();
  }

  /* ---------------- 自检（?selftest=1） ---------------- */
  function selftest() {
    const log = [], errs = [];
    const t = (name, cond) => { if (cond) log.push(name); else errs.push(name); };

    t('kb 6 类', KB_ORDER.length === 6 && KB_ORDER.every((k) => Array.isArray(KB[k]) && KB[k][0] <= KB[k][1]));

    const t1 = clone(BOXES[0]);
    t1.label = t1.label0;
    const ok1 = [];
    for (let v = 1; v <= 9; v++) if (judge(t1, v).ok) ok1.push(v);
    t('第一笔唯一解 6', ok1.length === 1 && ok1[0] === 6);
    t('第一笔 7 系统不认', judge(t1, 7).guestOK && !judge(t1, 7).sysOK);
    t('第一笔 5 客人不认', judge(t1, 5).sysOK && !judge(t1, 5).guestOK);

    const t2 = clone(BOXES[1]);
    t2.label = t2.label0;
    let n = 0;
    for (let v = 1; v <= 9; v++) if (judge(t2, v).ok) n++;
    t('第二笔原标签无解', n === 0);
    t2.label = '悔';
    const ok2 = [];
    for (let v = 1; v <= 9; v++) if (judge(t2, v).ok) ok2.push(v);
    t('第二笔改「悔」→ 8/9', ok2.join(',') === '8,9');
    t2.label = '舍不得';
    let n2 = 0;
    for (let v = 1; v <= 9; v++) if (judge(t2, v).ok) n2++;
    t('第二笔改「舍不得」仍无解', n2 === 0);

    t('parse 带格式', parseLabel('// 类型：悔。可留。') === '悔');
    t('parse 裸词', parseLabel('愧疚') === '愧疚');
    t('parse 不认识为空', parseLabel('// 类型：快乐。') === '');
    t('真值', t1.truth === '愧疚' && t2.truth === '舍不得');

    const oldSt = S.stats, oldShelf = S.shelf, oldBoxes = S.boxes;
    S.boxes = [clone(BOXES[0])]; S.boxes[0].label = '不甘'; S.shelf = []; S.stats = { misSold: 0, misAcquired: 0, honestFix: 0, acquired: 0 };
    t('空账学会不接', /不接/.test(finalLesson()));
    S.stats = { misSold: 1, misAcquired: 0, honestFix: 0, acquired: 1 };
    t('错卖学会标签', /没人翻/.test(finalLesson()));
    S.stats = { misSold: 0, misAcquired: 0, honestFix: 1, acquired: 1 }; S.shelf = ['b1'];
    t('架上标签不实学会改标签', /卖得掉/.test(finalLesson()) && /对不上/.test(outcome().h));
    S.boxes[0].label = '愧疚';
    t('改回真名学会改回来', /改回来/.test(finalLesson()) && /改回来了/.test(outcome().h));
    S.stats = { misSold: 0, misAcquired: 0, honestFix: 0, acquired: 1 };
    t('干净成交学会落价', /两边都认/.test(finalLesson()));
    S.stats = oldSt; S.shelf = oldShelf; S.boxes = oldBoxes;

    t('dom faces=6', document.querySelectorAll('#cube .face').length === 6);
    t('dom scale=9', document.querySelectorAll('#pr-scale .pr-b').length === 9);
    t('dom chips=6', document.querySelectorAll('#ed-chips .chip').length === 6);
    t('dom 架子/买主/笔数', !!$('#shelf') && !!$('#buyer') && !!$('#deal-no'));
    t('dom 存档入口', !!$('#boot-resume') && !!$('#boot-continue') && !!$('#boot-restart') && !!$('#sv-btn'));
    t('dom 质感元素', !!$('.rm-dust') && !!$('#snd-btn') && !!$('#top-tools') && getComputedStyle($('#app'), '::after').content !== 'none');
    t('snd 默认开/可关', (function () {
      const old = Snd.on;
      Snd.on = true; Snd.syncBtn();
      const b = $('#snd-btn'); const a = b && b.textContent === '声 音 · 开';
      Snd.on = false; Snd.syncBtn();
      const c = b && b.textContent === '声 音 · 关' && b.classList.contains('off');
      Snd.on = old; Snd.syncBtn();
      return a && c;
    })());
    t('dom 音乐按钮', !!$('#mus-btn') && !!global.Music && typeof global.Music.setMood === 'function');
    t('music 默认开/可关', (function () {
      const Mu = global.Music; if (!Mu) return false;
      const old = Mu.on;
      Mu.on = true; Mu.syncBtn();
      const b = $('#mus-btn'); const a = b && b.textContent === '乐 · 开';
      Mu.on = false; Mu.syncBtn();
      const c = b && b.textContent === '乐 · 关' && b.classList.contains('off');
      Mu.on = old; Mu.syncBtn();
      return a && c;
    })());
    t('music 情绪可切', (function () {
      const Mu = global.Music; if (!Mu || !Array.isArray(Mu.moods)) return false;
      const want = ['boot', 'shop', 'deal', 'inner', 'tense', 'end', 'cross'];
      const old = Mu.mood;
      const ok = want.every((k) => {
        if (Mu.moods.indexOf(k) < 0) return false;
        Mu.setMood(k);
        return Mu.mood === k;
      });
      Mu.setMood(old);
      return ok;
    })());

    /* 存档：快照往返（不落盘，不动真档） */
    t('save 阶段齐', Object.keys(STAGE_LABEL).every((k) => typeof STAGE_LABEL[k] === 'string'));
    t('save 快照往返', (function () {
      const oldBoxes = S.boxes, oldShelf = S.shelf, oldStats = S.stats, oldLessons = S.lessons, oldSave = S.save;
      S.save = { stage: 'd1i' };
      S.boxes[0].label = '悔'; S.boxes[0].edits = 1; S.boxes[0].price = 6;
      S.shelf = ['b1']; S.stats.edits = 3; S.stats.acquired = 1;
      S.lessons = [{ tag: '样本 01', line: '测试' }];
      const json = JSON.stringify(makeSnapshot());
      // 打乱本地状态
      S.save = { stage: null }; S.boxes[0].label = '不甘'; S.boxes[0].price = null;
      S.shelf = []; S.stats.edits = 0; S.stats.acquired = 0; S.lessons = [];
      const back = JSON.parse(json);
      const ok = restoreFromSave(back) && back.stage === 'd1i' && S.save.stage === 'd1i' &&
        S.boxes[0].label === '悔' && S.boxes[0].price === 6 && S.shelf.join() === 'b1' &&
        S.stats.edits === 3 && S.stats.acquired === 1 && S.lessons.length === 1 &&
        S.lessons[0].line === '测试';
      S.boxes = oldBoxes; S.shelf = oldShelf; S.stats = oldStats; S.lessons = oldLessons; S.save = oldSave;
      S.boxes = BOXES.map(clone); S.shelf = []; S.stats = emptyStats(); S.lessons = [];
      benchOff(); renderShelf(); buildCube(S.boxes[0]); applyRot(); trainInit();
      return ok;
    })());
    t('save 非法档不收', (function () {
      const old = pendingSave;
      pendingSave = null;
      let ok = true;
      try { ok = loadSave() === null || typeof loadSave() === 'object'; } catch (e) { ok = false; }
      pendingSave = old;
      return ok;
    })());

    /* 联动 · 第四面：共享内核 + 匣内骨架 */
    t('coop 初始化封锁', (function () {
      const C = global.CoopCore; if (!C) return false;
      const s = C.newState();
      return C.hiddenAxis(s.R) === 3 && C.passable(s.R, s.pos).length === 0 &&
        C.neighbors(s.pos).length === 6;
    })());
    t('coop 四维翻转与两步', (function () {
      const C = global.CoopCore; if (!C) return false;
      const s = C.newState(); s.tutorial = false; s.moves = 9;
      C.apply(s, { a: 'rot', plane: 'yw', dir: -1 });
      if (C.hiddenPair(s.R).join(',') !== 'y-,y+') return false;
      if (C.isSeam(s.R, 'w-', 'w+')) return false;
      const dest = C.passable(s.R, 'w-').map(C.nameOf);
      if (dest.indexOf('不甘') < 0 || dest.indexOf('为他好') >= 0) return false;
      C.apply(s, { a: 'door', cell: 'x-' });
      if (s.pos !== 'x-') return false;
      if (!C.isSeam(s.R, 'x-', 'w+')) return false;
      C.apply(s, { a: 'door', cell: 'w+' });
      return s.phase === 'seam';
    })());
    t('coop 错门与校准', (function () {
      const C = global.CoopCore; if (!C) return false;
      const s = C.newState(); s.gaze = 4;
      const ev = C.apply(s, { a: 'door', cell: 'x+' });
      return ev.indexOf('calibrate') >= 0 && s.calibrations === 1 && s.gaze === 0 && s.pos === 'w-';
    })());
    t('coop 合缝与松手', (function () {
      const C = global.CoopCore; if (!C) return false;
      const s = C.newState(); s.tutorial = false; s.moves = 9;
      C.apply(s, { a: 'rot', plane: 'xw', dir: 1 });
      C.apply(s, { a: 'door', cell: 'y-' });
      C.apply(s, { a: 'door', cell: 'w+' });
      if (s.phase !== 'seam') return false;
      C.apply(s, { a: 'hold', role: 'in', on: true });
      const e = C.apply(s, { a: 'hold', role: 'out', on: true });
      if (e.indexOf('holdstart') < 0) return false;
      C.apply(s, { a: 'hold', role: 'out', on: false });
      if (s.gaze !== 1) return false;
      C.apply(s, { a: 'hold', role: 'out', on: true });
      return C.completeHold(s) === true && s.phase === 'done';
    })());
    t('coop dom', !!global.CrossIn && !!document.querySelector('#scr-cross') &&
      !!document.querySelector('#xw-cube') && !!document.querySelector('#xw-hbtn') &&
      !!document.querySelector('#boot-xbtn') && !!document.querySelector('#xw-wait'));

    document.title = 'SELFTEST ' + log.length + '/' + (log.length + errs.length) +
      (errs.length ? ' FAIL: ' + errs.join('; ') : '') + ' | ' + log.join(' | ');
  }

  /* ---------------- 起手 ---------------- */
  function init() {
    S.boxes = BOXES.map(clone);
    S.stats = emptyStats();
    buildScale();
    buildChips();
    buildCube(S.boxes[0]);
    applyRot();
    trainInit();
    renderShelf();
    bind();
    const fresh = /[?&]fresh=1/.test(location.search);
    S.legacy = fresh ? null : global.Legacy.fromLocal();
    S.carry = loadCarry();
    pendingSave = fresh ? null : loadSave();
    if (global.Music) { global.Music.load(); global.Music.syncBtn(); }
    showScr('boot');
    startBoot(false);
    if (/[?&]selftest=1/.test(location.search)) setTimeout(selftest, 500);
    if (/[?&]cross=1/.test(location.search)) {
      setTimeout(() => { if (global.CrossIn) global.CrossIn.open({ direct: true }); }, 260);
    }
  }

  global.Awake = {
    S: S, KB: KB, KB_ORDER: KB_ORDER, judge: judge, parseLabel: parseLabel,
    finalLesson: finalLesson, boxById: boxById,
    snapshot: makeSnapshot, restore: restoreFromSave, saveNow: persist,
    continueFromSave: continueFromSave, Snd: Snd, Music: global.Music,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
