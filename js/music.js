/* ============================================================
   music.js — 《代码之下：觉醒》配乐（现场合成，不加载音频文件）
   ------------------------------------------------------------
   四层声景：
     1. 空气（极低的房间底噪，像旧磁带与灯丝）
     2. 低音持续音（D2，不变的踏板；四和弦都踩在它上面）
     3. 暖垫（Dm9 → B♭maj7 → Fmaj9 → Gm9，一个和弦八拍）
     4. 触键稀疏的动机（A4–F4–G4–E4：问句，落在二级，不解决）
   另有一层「玻璃/不安」：D5 与 E♭5 的极小二度，很轻，只在开机、
   内页、出匣、夜考与第四面抬起头。
   情绪由游戏状态切换：boot / shop / deal / inner / tense / end / cross
   音效在 awake.js 的 Snd 里，与这里的「乐」分开开关。
   ============================================================ */
(function (global) {
  'use strict';

  const KEY = 'awake_music_v1';
  const BEAT = 1.16;                  /* ≈ 51.7 BPM，慢过心跳 */
  const MOODS = ['boot', 'shop', 'deal', 'inner', 'tense', 'end', 'cross', 'rehearsal', 'dark', 'repair', 'net', 'last5', 'colophon', 'other', 'dead'];

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* 四和弦，共用 D 踏板（D 小调 / 多利亚的夜色） */
  const CHORDS = [
    { root: 50, notes: [50, 53, 57, 60, 64] },   /* Dm9 */
    { root: 46, notes: [46, 50, 53, 57, 60] },   /* B♭maj7 */
    { root: 53, notes: [53, 57, 60, 64, 67] },   /* Fmaj9 */
    { root: 55, notes: [55, 58, 62, 65, 69] },   /* Gm9 */
  ];

  /* 主题动机：问句（不解决） */
  const MOTIF = [
    { m: 69, b: 0.0, v: 0.078 },
    { m: 65, b: 1.0, v: 0.062 },
    { m: 67, b: 1.5, v: 0.068 },
    { m: 64, b: 2.5, v: 0.072 },
  ];
  /* 收束变体：同样四个音，倒着问回去（E–G–F–A） */
  const MOTIF_END = [
    { m: 64, b: 0.0, v: 0.07 },
    { m: 67, b: 0.9, v: 0.058 },
    { m: 65, b: 1.6, v: 0.062 },
    { m: 69, b: 2.6, v: 0.07 },
  ];

  const MOOD_CFG = {
    boot:  { air: 0.85, sub: 0.75, pad: 0.45, pulse: 0.00, tense: 0.50, notes: 0.55 },
    shop:  { air: 0.70, sub: 0.80, pad: 1.00, pulse: 0.12, tense: 0.00, notes: 1.00 },
    deal:  { air: 0.60, sub: 0.90, pad: 0.90, pulse: 0.50, tense: 0.15, notes: 0.72 },
    inner: { air: 0.80, sub: 0.70, pad: 0.68, pulse: 0.10, tense: 0.32, notes: 0.90 },
    tense: { air: 0.65, sub: 0.95, pad: 0.78, pulse: 0.78, tense: 1.00, notes: 0.40 },
    end:   { air: 0.70, sub: 0.90, pad: 1.05, pulse: 0.08, tense: 0.00, notes: 1.00 },
    cross: { air: 0.50, sub: 1.00, pad: 0.82, pulse: 0.85, tense: 0.62, notes: 0.45 },
    rehearsal: { air: 0.70, sub: 0.80, pad: 0.75, pulse: 0.28, tense: 0.22, notes: 0.62 },
    dark:      { air: 0.90, sub: 0.90, pad: 0.24, pulse: 0.05, tense: 0.32, notes: 0.14 },
    repair:    { air: 0.60, sub: 0.70, pad: 0.52, pulse: 0.52, tense: 0.12, notes: 0.36 },
    net:       { air: 0.50, sub: 0.95, pad: 0.44, pulse: 0.86, tense: 0.70, notes: 0.40 },
    last5:     { air: 0.80, sub: 1.00, pad: 0.46, pulse: 0.10, tense: 0.20, notes: 0.50 },
    colophon:  { air: 0.75, sub: 0.85, pad: 0.42, pulse: 0.06, tense: 0.00, notes: 1.00 },
    other:     { air: 0.65, sub: 0.70, pad: 0.55, pulse: 0.05, tense: 0.35, notes: 0.45 },
    dead:      { air: 0.08, sub: 0.04, pad: 0.04, pulse: 0.00, tense: 0.06, notes: 0.00 },
  };
  const BASE = { air: 0.22, sub: 0.06, pad: 0.42, pulse: 0.30, tense: 0.045, notes: 0.92 };
  const BUS_NAMES = ['air', 'sub', 'pad', 'pulse', 'tense', 'notes'];

  const M = {
    on: true,
    ctx: null,
    started: false,
    mood: 'boot',
    beat: 0,
    chordIdx: 0,
    nextT: 0,
    timer: 0,
    _flashT: 0,
    _fadeT: 0,
    _playedMotif: false,
    out: null,
    convolver: null,
    bus: {},

    /* ---------------- 开关 ---------------- */
    load() {
      try { if (global.localStorage.getItem(KEY) === '0') this.on = false; } catch (e) {}
    },
    syncBtn() {
      const b = document.getElementById('mus-btn');
      if (b) {
        b.classList.toggle('off', !this.on);
        b.textContent = this.on ? '乐 · 开' : '乐 · 关';
      }
    },
    setOn(v) {
      this.on = !!v;
      try { global.localStorage.setItem(KEY, this.on ? '1' : '0'); } catch (e) {}
      this.syncBtn();
      if (this.on) this.start(); else this.stop();
    },
    toggle() { this.setOn(!this.on); },

    canPlay() {
      try {
        if (global.navigator && navigator.userActivation) return !!navigator.userActivation.hasBeenActive;
      } catch (e) {}
      return true;
    },

    /* ---------------- 情绪 ---------------- */
    applyMood(tau) {
      if (!this.ctx) return;
      const c = MOOD_CFG[this.mood] || MOOD_CFG.shop;
      const t = this.ctx.currentTime;
      const k = tau || 0.9;
      for (let i = 0; i < BUS_NAMES.length; i++) {
        const name = BUS_NAMES[i];
        const g = this.bus[name];
        if (!g) continue;
        const v = (BASE[name] || 0) * (c[name] || 0);
        try {
          g.gain.cancelScheduledValues(t);
          g.gain.setTargetAtTime(v, t, k);
        } catch (e) {}
      }
    },
    setMood(name) {
      if (MOODS.indexOf(name) < 0) return;
      clearTimeout(this._flashT);
      if (this.mood === name) return;
      this.mood = name;
      this.applyMood();
    },
    flash(name, ms) {
      if (MOODS.indexOf(name) < 0) return;
      const prev = this.mood;
      this.mood = name;
      this.applyMood(0.16);
      clearTimeout(this._flashT);
      this._flashT = setTimeout(() => {
        if (this.mood === name) { this.mood = prev; this.applyMood(); }
      }, ms || 1400);
    },

    /* ---------------- 起止 ---------------- */
    start() {
      if (!this.on || this.started) return;
      if (!this.canPlay()) return;
      try {
        if (!this.ctx) this.build();
        if (!this.ctx) return;
        const ctx = this.ctx;
        if (ctx.state === 'suspended') {
          const p = ctx.resume();
          if (p && p.catch) p.catch(() => {});
        }
        this.started = true;
        this.beat = 0;
        this.chordIdx = 0;
        this.nextT = ctx.currentTime + 0.12;
        try {
          this.out.gain.cancelScheduledValues(ctx.currentTime);
          this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), ctx.currentTime);
          this.out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.4);
        } catch (e) {}
        this.applyMood(1.2);
        clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), 180);
      } catch (e) {}
    },
    stop() {
      this.started = false;
      clearInterval(this.timer);
      this.timer = 0;
      clearTimeout(this._fadeT);
      try {
        if (this.ctx && this.out) {
          const t = this.ctx.currentTime;
          this.out.gain.cancelScheduledValues(t);
          this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), t);
          this.out.gain.linearRampToValueAtTime(0.0001, t + 0.35);
          this._fadeT = setTimeout(() => {
            try {
              if (!this.on && this.ctx && this.ctx.state === 'running') {
                const p = this.ctx.suspend();
                if (p && p.catch) p.catch(() => {});
              }
            } catch (e) {}
          }, 520);
        }
      } catch (e) {}
    },

    /* ---------------- 建图 ---------------- */
    build() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      const ctx = this.ctx = new AC();

      /* 主链路：总音量 → 压缩 → 输出 */
      const out = this.out = ctx.createGain();
      out.gain.value = 0.0001;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 18;
      comp.ratio.value = 2.4;
      comp.attack.value = 0.02;
      comp.release.value = 0.35;
      out.connect(comp);
      comp.connect(ctx.destination);

      /* 六条分轨 */
      for (let i = 0; i < BUS_NAMES.length; i++) {
        const name = BUS_NAMES[i];
        const g = ctx.createGain();
        g.gain.value = 0;
        this.bus[name] = g;
      }

      /* 暖垫先过低通，再进总音量；其余直入 */
      try {
        const padLP = ctx.createBiquadFilter();
        padLP.type = 'lowpass';
        padLP.frequency.value = 760;
        padLP.Q.value = 0.35;
        this.bus.pad.connect(padLP);
        padLP.connect(out);
      } catch (e) {
        try { this.bus.pad.connect(out); } catch (e2) {}
      }
      ['air', 'sub', 'pulse', 'tense', 'notes'].forEach((n) => {
        try { this.bus[n].connect(out); } catch (e) {}
      });

      /* 混响：一段生成的长厅脉冲 */
      try {
        const len = Math.floor(ctx.sampleRate * 3.4);
        const ir = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            const x = i / len;
            d[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, 2.4) * (i < 500 ? i / 500 : 1);
          }
        }
        const conv = ctx.createConvolver();
        conv.buffer = ir;
        const convLP = ctx.createBiquadFilter();
        convLP.type = 'lowpass';
        convLP.frequency.value = 2800;
        const revOut = ctx.createGain();
        revOut.gain.value = 0.55;
        conv.connect(convLP);
        convLP.connect(revOut);
        revOut.connect(out);
        this.convolver = conv;
      } catch (e) { this.convolver = null; }

      /* 1. 空气：棕噪声循环 → 带通 → 低通 */
      try {
        const sec = 4;
        const len = Math.floor(ctx.sampleRate * sec);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.018 * w) / 1.018;
          d[i] = last * 3.2;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 0.45;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2400;
        src.connect(bp); bp.connect(lp); lp.connect(this.bus.air);
        src.start();
      } catch (e) {}

      /* 2. 低音持续音：D2 + 一点 D3 */
      try {
        const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = hz(38);
        const g1 = ctx.createGain(); g1.gain.value = 0.7;
        o1.connect(g1); g1.connect(this.bus.sub); o1.start();
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = hz(50);
        const g2 = ctx.createGain(); g2.gain.value = 0.25;
        o2.connect(g2); g2.connect(this.bus.sub); o2.start();
      } catch (e) {}

      /* 5. 玻璃/不安：D5 与 E♭5 的极小二度（很轻） */
      try {
        [[74, 0.34], [75, 0.3], [86, 0.12]].forEach(([m, a]) => {
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = hz(m);
          const g = ctx.createGain();
          g.gain.value = a;
          o.connect(g); g.connect(this.bus.tense);
          o.start();
        });
      } catch (e) {}

      this.applyMood(0.05);
    },

    /* ---------------- 调度 ---------------- */
    tick() {
      try {
        const ctx = this.ctx;
        if (!ctx || !this.started) return;
        const now = ctx.currentTime;
        if (this.nextT < now - 0.05) this.nextT = now + 0.06;
        const horizon = now + 0.42;
        let guard = 0;
        while (this.nextT < horizon && guard++ < 12) {
          this.scheduleBeat(this.beat, this.nextT);
          this.beat++;
          this.nextT += BEAT;
        }
      } catch (e) {}
    },

    scheduleBeat(b, t) {
      const pos = b % 8;
      const m = this.mood;
      if (pos === 0) {
        const ch = CHORDS[this.chordIdx % CHORDS.length];
        this.chordIdx++;
        this.padChord(ch, t, 8 * BEAT);
        this._playedMotif = false;
        if (m === 'boot') {
          if (this.chordIdx % 2 === 0) this.note(74, t + 0.02, 0.042, 2100);
        } else if (m === 'shop' || m === 'end') {
          if (Math.random() < 0.62) {
            this.playMotif(m === 'end' ? MOTIF_END : MOTIF, t + 0.05);
            this._playedMotif = true;
          }
        } else if (m === 'cross' || m === 'tense') {
          if (Math.random() < 0.5) this.note(ch.root + 12, t + 0.02, 0.045, 1000);
        }
      }
      if (pos % 2 === 0 && (m === 'deal' || m === 'tense' || m === 'cross' || m === 'shop')) this.thump(t);
      if (pos === 4) {
        const cur = CHORDS[(this.chordIdx - 1 + CHORDS.length) % CHORDS.length];
        if (m === 'shop' || m === 'end') {
          if (!this._playedMotif && Math.random() < 0.4) this.note(cur.notes[3] + 12, t + 0.02, 0.05, 1900);
        } else if (m === 'inner' && Math.random() < 0.55) {
          this.note(cur.notes[4] + 12, t + 0.03, 0.05, 2000);
        } else if (m === 'boot' && Math.random() < 0.3) {
          this.note(cur.notes[4] + 12, t + 0.03, 0.04, 2100);
        }
      }
    },

    /* 八拍一个和弦：慢起、慢收，与下一和弦叠着换气 */
    padChord(ch, t, dur) {
      const ctx = this.ctx;
      if (!ctx) return;
      try {
        const att = 2.8;
        const rel = 3.4;
        ch.notes.forEach((midi, i) => {
          const f = hz(midi);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(1, t + att + i * 0.14);
          env.gain.setValueAtTime(1, Math.max(t + att + 0.2, t + dur - 0.5));
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
          let node = env;
          try {
            if (ctx.createStereoPanner) {
              const pan = ctx.createStereoPanner();
              pan.pan.value = (i % 2 ? -1 : 1) * (0.22 + i * 0.05);
              env.connect(pan);
              node = pan;
            }
          } catch (e) {}
          node.connect(this.bus.pad);

          const mk = (type, freq, amp, detune) => {
            const o = ctx.createOscillator();
            o.type = type;
            o.frequency.value = freq;
            if (detune) o.detune.value = detune;
            const g = ctx.createGain();
            g.gain.value = amp;
            o.connect(g); g.connect(env);
            o.start(t);
            o.stop(t + dur + rel + 0.2);
          };
          mk('sawtooth', f, 0.026, -5);
          mk('sawtooth', f, 0.026, 5);
          mk('triangle', f, 0.036, 0);
          if (i === 0) mk('sine', f / 2, 0.02, 0);
        });
      } catch (e) {}
    },

    /* 一枚软的、带毡感的音：基音 + 很轻的第二泛音 + 低八度琴身 */
    note(midi, when, vel, bright) {
      const ctx = this.ctx;
      if (!ctx) return;
      try {
        const f = hz(midi);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(vel, when + 0.016);
        env.gain.exponentialRampToValueAtTime(0.0001, when + 4.8);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = bright || 1900;
        lp.Q.value = 0.25;
        const parts = [
          [f, 'sine', 1],
          [f * 2.002, 'triangle', 0.12],
          [f * 0.5, 'sine', 0.2],
        ];
        parts.forEach(([fr, type, amp]) => {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.value = fr;
          const g = ctx.createGain();
          g.gain.value = amp;
          o.connect(g); g.connect(lp);
          o.start(when);
          o.stop(when + 5);
        });
        lp.connect(env);
        env.connect(this.bus.notes);
        if (this.convolver) {
          const wet = ctx.createGain();
          wet.gain.value = 0.55;
          env.connect(wet);
          wet.connect(this.convolver);
        }
      } catch (e) {}
    },

    playMotif(list, t0) {
      list.forEach((n) => this.note(n.m, t0 + n.b * BEAT + (Math.random() - 0.5) * 0.014, n.v, 1950 + n.m * 6));
    },

    /* 两级心跳：很低，只在落价、不安与夜考里抬起头 */
    thump(t) {
      const ctx = this.ctx;
      if (!ctx) return;
      try {
        const mk = (f0, f1, type, amp, dur) => {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.exponentialRampToValueAtTime(f1, t + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.014);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(this.bus.pulse);
          o.start(t); o.stop(t + dur + 0.05);
        };
        mk(58, 40, 'sine', 1, 0.42);
        mk(116, 82, 'triangle', 0.16, 0.3);
      } catch (e) {}
    },
  };

  /* 任意一次真实操作后起乐（浏览器要求先有手势） */
  const kick = () => { try { if (M.on) M.start(); } catch (e) {} };
  try {
    global.addEventListener('pointerdown', kick, { passive: true });
    global.addEventListener('keydown', kick, { passive: true });
  } catch (e) {}

  global.Music = M;
  M.moods = MOODS;
})(window);
