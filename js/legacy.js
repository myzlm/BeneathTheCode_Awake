/* ============================================================
   legacy.js — 把上一间店留下的东西认出来
   ------------------------------------------------------------
   两种来路：
     1. 同源 localStorage（前作《代码之下》的存档）
     2. 玩家把「回响_xxx.txt」放到桌上（文件）
   只读几样：守则 06、椅子、落款、外典有没有见过。
   ============================================================ */
(function (global) {
  'use strict';

  const SAVE_KEY = 'code_echo_save_v1';
  const END_KEY = 'code_echo_endings_v1';

  /* 本机同源存档里上一次留下的东西 */
  function fromLocal() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      const S = o && o.state;
      if (!S) return null;
      const sys = S.sys || {};
      let endings = 0;
      try {
        const e = JSON.parse((global.localStorage && global.localStorage.getItem(END_KEY)) || '[]');
        endings = Array.isArray(e) ? e.length : 0;
      } catch (err) {}
      return {
        src: 'local',
        name: S.playerName || o.name || '',
        rule: sys.gmRule || '',
        seat: sys.gmSeat || '',
        gm: !!sys.gmFace,
        seen: !!sys.gmSeen,
        endings: endings,
        found: true,
      };
    } catch (e) {
      return null;
    }
  }

  /* 解析一份「回响_xxx.txt」 */
  function parseTxt(txt) {
    const t = String(txt || '');
    const mRule = t.match(/留给下一间店的一条规矩：『([^』]*)』/);
    const mSeat = t.match(/椅子：(你坐下了|你把它推回桌下|—)/);
    const mName = t.match(/名字：([^\r\n]+)/);
    const mEnd = t.match(/结局：([^\r\n]+)/);
    const seen = /外典：GM 的面孔（已见过）/.test(t);

    const name = mName ? mName[1].trim() : '';
    const rule = mRule ? mRule[1].trim() : '';
    const seat = mSeat
      ? (mSeat[1] === '你坐下了' ? 'sit' : mSeat[1] === '你把它推回桌下' ? 'close' : '')
      : '';

    return {
      src: 'file',
      name: name === '未登记' ? '' : name,
      rule: rule,
      seat: seat,
      gm: seen,
      seen: seen,
      endings: 0,
      ending: mEnd ? mEnd[1].trim() : '',
      found: !!(mRule || mSeat || mName || seen),
    };
  }

  global.Legacy = { fromLocal: fromLocal, parseTxt: parseTxt };
})(window);
