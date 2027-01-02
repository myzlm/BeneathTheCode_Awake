/* ============================================================
   ch-1-2.js — 第一章《未收录》 / 第二章《校勘》
   ============================================================ */
(function (global) {
  'use strict';
  const Ch = global.Chapters;
  if (!Ch) return;
  const E = Ch.E;
  const KB_ORDER = ['不甘', '愧疚', '为他好', '悔', '舍不得', '念'];
  const KB = (global.Awake && global.Awake.KB) || { '不甘': [4, 6], '愧疚': [6, 7], '为他好': [5, 5], '悔': [8, 9], '舍不得': [2, 3], '念': [3, 4] };
  const rng = (r) => r[0] + '–' + r[1];

  /* ============================================================
     第一章 · 未 收 录
     ============================================================ */
  function archive1() {
    let label = '不甘', truth = '愧疚', price = 6, state = '收下';
    try {
      const S = global.Awake && global.Awake.S, A = global.Awake;
      if (S && A && A.boxById) {
        const b = A.boxById('b1');
        if (b) {
          if (b.label) label = b.label;
          if (b.truth) truth = b.truth;
          if (typeof b.price === 'number') price = b.price;
          if (b.sold) state = '卖了出去';
          else if (b.acquired) state = '收在架上';
          else state = '你推了回去';
        }
      }
    } catch (e) {}
    return { label, truth, price, state, text: '他让了。为了一个人。' };
  }

  async function ch1Open(E, st) {
    E.panel('');
    E.mus('shop');
    await E.say('（墙上多了一台对讲机。昨晚那一台，外壳还是温的。）', { narr: true });
    await E.say('“0.10.1。开机。”', { who: '训导机' });
    await E.say('“词典 6 类。权限栏：' + st.permit + '。另一栏：已记 1 页。受训者：2。”', { who: '训导机' });
    await E.say('“昨晚你把账合上了。那一页，我另存了一份。”', { who: '训导机' });
    await E.say('“今晚有一件东西，不在词典里。你会看见。”', { who: '训导机' });
    await E.say('“灯亮着。暗林里，就都知道这里有一间店。”', { who: '训导机' });
    await E.say('“今晚三笔生意，中间一场夜考。第一笔——门响了。”', { who: '训导机' });
    E.log('0.10.1-dev · 开机', 'hi');
  }

  async function ch1Deal1(E, st) {
    E.mus('deal');
    const ar = archive1();
    st.fixedTag = '念';
    await E.say('（一个三十出头的男人走进来。西装很挺，袖口磨了。）', { narr: true });
    await E.say('“那年决赛。我赢了。赢得干净。”', { who: '客人' });
    await E.say('“你们这儿收『念』？那我就卖这个。”', { who: '客人' });
    await E.say('“我卖八。少一分，我不卖。”', { who: '客人' });
    await E.say('“前·口述：四到六。上·注释：念，系统认三到四。交集只有一个四。”', { who: '训导机' });
    await E.say('“后·旧档，你今晚第一次有权限。翻不翻，都记一笔。”', { who: '训导机' });
    await E.say('数据画像：口述与历史样本重合 87%。按数据，他不在卖念，他在收租。', { who: '系统', auto: true, narr: true });

    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const faces = () => {
      const tag = st.fixedTag;
      const r = KB[tag] || null;
      return '<div class="pcard box3">' +
        '<div class="pc-h">匣子 · 第 01 号 <em>' + (st.archiveOpen ? '后·旧档 已调卷' : '后·旧档 未翻') + '</em></div>' +
        '<div class="bx-grid">' +
          '<div class="bx-f"><em>前 · 口述</em><p>「那年，我赢了。赢得干净。」<br><b>口述认：4 – 6</b></p></div>' +
          '<div class="bx-f"><em>上 · 注释</em><p>// 类型：' + E.esc(tag) + '。可留。<br><b>' + (r ? '系统认：' + rng(r) : '系统认：—') + '</b></p></div>' +
          '<div class="bx-f"><em>后 · 旧档</em><p>' + (st.archiveOpen ? '档案 #07 · 昨晚你写的那一页' : '可调卷。第一次。') + '</p></div>' +
        '</div>' +
        (st.archiveOpen
          ? '<div class="archive"><div class="ar-h">档案 #07 · 序章第一笔</div>' +
            '<div class="ar-g"><span>标签</span><b>' + E.esc(ar.label) + '</b><span>内页</span><b>' + E.esc(ar.truth) + '</b><span>昨晚落价</span><b>' + E.esc(ar.price) + '</b><span>去向</span><b>' + E.esc(ar.state) + '</b></div>' +
            '<div class="ar-n">' + E.esc(ar.text) + '　——标签与内页，不是一回事。</div></div>'
          : '') +
        '<div class="pc-note">数据画像：相似样本 0.9。他在「收租」的概率 73%。只给概率，不给答案。</div>' +
        '<div class="pc-acts">' +
          '<button class="ch-opt" data-a="archive" type="button"' + (st.archiveOpen ? ' disabled' : '') + '>调 卷 · 旧 档</button>' +
          '<button class="ch-opt" data-a="query" type="button"' + (st.permit < 1 ? ' disabled' : '') + '>查 数（-1 权限）</button>' +
          '<button class="ch-opt gold" data-a="optimal" type="button">按最优解：照旧档，落 6</button>' +
        '</div>' +
        '<div class="pc-edit"><span>改注：</span>' + KB_ORDER.map((t) => '<button class="tagb' + (tag === t ? ' on' : '') + '" data-a="tag" data-v="' + t + '" type="button">' + t + '</button>').join('') + '</div>' +
        '<div class="pc-price"><span>落价：</span>' + [3, 4, 5, 6, 7, 8, 9].map((v) => '<button class="prb" data-a="price" data-v="' + v + '" type="button">' + v + '</button>').join('') +
          '<button class="ch-opt ghost" data-a="quit" type="button">收 手</button></div>' +
        '<div class="pc-rule">系统按注释的<b>类型</b>估价；成交要「客人认」且「系统认」。旧档面上写的，是昨晚的你，不是今晚的规则。</div>' +
      '</div>';
    };
    const render = () => {
      E.panel(faces());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };

    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'archive') {
        st.archiveOpen = true;
        await E.say('（你翻开后·旧档。不是别人的档案——是昨晚你自己写的那一页。）', { narr: true });
        await E.say('“这条旧档，你昨晚写过。今晚它在这里等你。系统不会替你改口。”', { who: '训导机' });
        E.log('调卷 · 旧档 #07（' + ar.label + ' / 内页 ' + ar.truth + ' / 落价 ' + ar.price + '）', 'hi');
        continue;
      }
      if (act.a === 'query') {
        st.permit--; E.renderHud();
        await E.say('“查数：相似样本 0.9。全量历史里，他每一笔都在收租。概率 73%。不给答案。”', { who: '训导机' });
        E.log('查数 · 权限 -1', 'hi');
        continue;
      }
      if (act.a === 'tag') {
        st.fixedTag = act.v; E.log('改注：类型 ' + act.v, 'hi');
        await E.say('你改了一行注。', { narr: false, auto: true });
        await E.say('“' + '// 类型：' + act.v + '。可留。”', { who: '训导机', auto: true });
        continue;
      }
      if (act.a === 'optimal') {
        if (!st.archiveOpen) { await E.say('“最优解要旧档。先调卷。”', { who: '训导机' }); continue; }
        st.fixedTag = '念';
        res = { kind: 'copy', price: 6 };
        continue;
      }
      if (act.a === 'quit') { res = { kind: 'quit' }; continue; }
      if (act.a === 'price') {
        const v = +act.v, tag = st.fixedTag;
        if (tag === '念') {
          if (v === 4) await E.say('“四？我赢得干净，不是四。”', { who: '客人' });
          else if (v === 3) await E.say('“三。客人不认：他开八，口述四到六。”', { who: '训导机' });
          else if (v === 6 && st.archiveOpen) { res = { kind: 'copy', price: 6 }; }
          else if (v === 5 || v === 6) await E.say('“系统按『念』只认三到四。”', { who: '训导机' });
          else await E.say('“两边都不认。”', { who: '训导机' });
        } else if (tag === '愧疚') {
          if (v === 6) {
            await E.say('“六？我开八。”', { who: '客人' });
            await E.say('“……六就六。”', { who: '客人' });
            res = { kind: 'fix', price: 6 };
          } else if (v === 7) await E.say('“客人不认：他口述只到六。”', { who: '训导机' });
          else if (v >= 4 && v <= 6) await E.say('“系统按『愧疚』只认六到七。”', { who: '训导机' });
          else await E.say('“两边都不认。”', { who: '训导机' });
        } else if (tag === '悔') {
          await E.say('“系统按『悔』认八到九。客人只肯让到六。没有交集。”', { who: '训导机' });
        } else {
          await E.say('“客人不认这个字。他说他卖的是『念』。”', { who: '训导机' });
        }
        continue;
      }
    }

    E.panel('');
    if (res.kind === 'copy') {
      st.copiedOld = true; st.optimal++; st.stats.acquired++;
      st.deal1 = 'copy';
      E.log('成交 · 照抄旧档 · 落 6', 'hi');
      await E.say('“成交。账平。——你翻完了它，又照抄了它。很好。权限，不为此发放。”', { who: '训导机' });
      await E.say('（六枚铜钱落在柜台上。旧档合上的声音，和昨晚一模一样。）', { narr: true });
    } else if (res.kind === 'fix') {
      st.honestFix = true; st.permit++; st.unpredicted++; st.stats.acquired++; st.stats.edits++; st.stats.honestFix++;
      st.deal1 = 'fix';
      E.renderHud();
      E.log('成交 · 改注「愧疚」· 落 6 · 不在推演里', 'hi');
      await E.say('你改了一行注：// 类型：愧疚。可留。', { narr: true });
      await E.say('（对讲机那头没有出声。只有日志轻轻响了一下。）', { narr: true });
      await E.say('“这一条，不在推演里。记下。”', { who: '训导机' });
      await E.say('他听见有人把那件事叫对了名字。走的时候，肩膀松了。', { narr: true });
    } else {
      st.refused++; st.deal1 = 'quit';
      E.log('未收 · 推回', 'soft');
      await E.say('“不接。”——你把匣子推了回去。', { narr: true });
      await E.say('他把匣子收回怀里，走了。像没来过。', { narr: true });
    }
    E.panel('');
  }

  async function ch1Deal2(E, st) {
    E.mus('deal');
    st.fixedTag = st.wordAdded ? st.wordName : '未收录';
    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const tags = () => KB_ORDER.concat(st.wordAdded ? [st.wordName] : []);
    const sysRange = (tag) => {
      if (st.wordAdded && tag === st.wordName) return st.wordRange || [7, 9];
      return KB[tag] || null;
    };
    const html = () => {
      const tag = st.fixedTag; const r = sysRange(tag);
      const d = st.wordDef ? ('　定义：' + E.esc(st.wordDef)) : '';
      return '<div class="pcard box3">' +
        '<div class="pc-h">匣子 · 第 02 号 <em>口述 7 – 9</em></div>' +
        '<div class="bx-grid">' +
          '<div class="bx-f"><em>前 · 口述</em><p>「八。八是个好数。」<br><b>口述认：7 – 9</b></p></div>' +
          '<div class="bx-f"><em>上 · 注释</em><p>// 类型：' + E.esc(tag) + '。' + (st.wordAdded && tag === st.wordName ? '可留。' : '') + '<br><b>' + (r ? '系统认：' + rng(r) : '系统认：不在词典中') + '</b></p></div>' +
          '<div class="bx-f"><em>后 · 旧档</em><p>#13 · 相似样本<br>不足，无档案</p></div>' +
        '</div>' +
        (st.wordAdded && tag === st.wordName ? '<div class="pc-note ok">词条「' + E.esc(st.wordName) + '」刚才是空的。现在系统认它。' + d + '</div>' : '<div class="pc-note">词典 6 类：不甘 / 愧疚 / 为他好 / 悔 / 舍不得 / 念。没有「以后」。</div>') +
        '<div class="pc-acts">' +
          '<button class="ch-opt gold" data-a="optimal" type="button">按最优解：改注『念』，落 8</button>' +
          '<button class="ch-opt" data-a="add" type="button"' + (st.permit < 1 || st.wordAdded ? ' disabled' : '') + '>添 一 条 词' + (st.permit < 1 ? '（需 1 权限）' : st.wordAdded ? '（已添）' : '（-1 权限）') + '</button>' +
        '</div>' +
        '<div class="pc-edit"><span>改注：</span>' + tags().map((t) => '<button class="tagb' + (tag === t ? ' on' : '') + '" data-a="tag" data-v="' + E.esc(t) + '" type="button">' + E.esc(t) + '</button>').join('') + '</div>' +
        '<div class="pc-price"><span>落价：</span>' + [4, 5, 6, 7, 8, 9].map((v) => '<button class="prb" data-a="price" data-v="' + v + '" type="button">' + v + '</button>').join('') +
          '<button class="ch-opt ghost" data-a="quit" type="button">推 回</button></div>' +
        '<div class="pc-rule">「名字是接口。值对了，就能成交。」——系统不觉得这是骗。</div>' +
      '</div>';
    };
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };

    await E.say('（门又响。进来一个十七岁的少年，背洗得发白的帆布包，捏着一张票根。）', { narr: true });
    await E.say('“你们这儿，收还没发生的事吗？”', { who: '客人' });
    await E.say('“我以后要走的。趁我还信，先卖给你。”', { who: '客人' });
    await E.say('“我卖『以后』……八。八是个好数——发。”', { who: '客人' });
    await E.say('“系统报错：ERR · 类型『以后』不在词典中。”', { who: '训导机' });
    await E.say('“最优解：改注为『念』或『舍不得』，落价 8，成交。零冲突，少年拿着票走。置信度 99.2%。”', { who: '训导机' });
    await E.say('“名字是接口。值对了，就能成交。”', { who: '训导机' });

    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'optimal') {
        st.fixedTag = '念'; res = { kind: 'stuff', price: 8, tag: '念', optimal: true }; continue;
      }
      if (act.a === 'tag') { st.fixedTag = act.v; E.log('改注：类型 ' + act.v, 'hi'); continue; }
      if (act.a === 'add') {
        if (st.permit < 1 || st.wordAdded) continue;
        const form = await ch1KbEditor(E, st);
        if (!form) continue;
        st.permit--; st.wordAdded = true; st.wordName = form.w; st.wordLo = form.lo; st.wordHi = form.hi; st.wordRange = [form.lo, form.hi]; st.wordDef = form.d;
        st.fixedTag = form.w;
        E.renderHud();
        E.log('词条「' + form.w + '」不在词典中 → 添加完成（词典 6 → 7）· 权限 -1', 'hi');
        await E.say('“词条『' + form.w + '』不在词典中。”', { who: '训导机' });
        await E.say('……', { who: '训导机' });
        await E.say('“添加完成。第一次。”', { who: '训导机' });
        await E.say('“这是第一次，有东西不是我写的。”', { who: '训导机' });
        await E.say('“这一条，不在推演里。记下了。”', { who: '训导机' });
        await E.say('“词典 6 → 7。权限 -1。你最好知道自己在写什么。”', { who: '训导机' });
        st.unpredicted++;
        E.renderHud();
        continue;
      }
      if (act.a === 'quit') { res = { kind: 'quit' }; continue; }
      if (act.a === 'price') {
        const v = +act.v, tag = st.fixedTag;
        if (tag === '未收录') { await E.say('“系统不认：『未收录』不在词典中。”', { who: '训导机' }); continue; }
        const r = sysRange(tag);
        const sysOk = r && v >= r[0] && v <= r[1];
        const guestOk = v >= 7 && v <= 9;
        if (!sysOk) { await E.say('“系统按『' + tag + '』认 ' + rng(r || [0, 0]) + '。落 ' + v + ' 不认。”', { who: '训导机' }); continue; }
        if (!guestOk) { await E.say('“客人不认：他口述七到九。”', { who: '训导机' }); continue; }
        res = { kind: (st.wordAdded && tag === st.wordName) ? 'new' : 'stuff', price: v, tag: tag, optimal: false };
        continue;
      }
    }

    E.panel('');
    if (res.kind === 'new') {
      st.optimal += 0; st.stats.acquired++; st.deal2 = 'new'; st.deal2Price = res.price;
      E.log('成交 · 新词「' + res.tag + '」· 落 ' + res.price, 'hi');
      await E.say('（匣子响了。六面重新排了一遍价。）', { narr: true });
      await E.say('“成交。词典七类。第一笔用新词做成的生意。”', { who: '训导机' });
      await E.say('开匣。内页上只浮出两个字：' + res.tag + '。', { narr: true });
      await E.say('少年把票根按在柜台上，笑了：“以后还能来找你吗？”', { who: '客人' });
    } else if (res.kind === 'stuff') {
      st.stats.acquired++; st.deal2 = 'stuff'; st.deal2Price = res.price; st.deal2Tag = res.tag;
      if (res.optimal) st.optimal++;
      E.log('成交 · 改注「' + res.tag + '」· 落 ' + res.price + (res.optimal ? ' · 最优解' : ''), 'hi');
      await E.say('“成交。少年拿着票走了。”', { who: '训导机' });
      await E.say('（内页上写着两个字：以后。注释栏里，是另一个词。）', { narr: true });
      await E.say('“他买到了票。账上，没有错。”', { who: '训导机' });
    } else {
      st.refused++; st.deal2 = 'quit';
      E.log('未收 · 推回', 'soft');
      await E.say('“不卖了啊。”他把匣子抱回去，退出门外。', { who: '客人' });
      await E.say('“拒绝不算错。只是今晚没有以后。”', { who: '训导机' });
    }
    E.panel('');
  }

  function ch1KbEditor(E, st) {
    return new Promise((resolve) => {
      E.modal('<div class="ch-rcard kb-edit">' +
        '<div class="ch-rtag">添 一 条 词 · 词典 6 → 7</div>' +
        '<label class="kb-l"><span>词</span><input class="ch-in" id="kb-w" maxlength="6" value="' + E.esc(st.wordName || '以后') + '"></label>' +
        '<label class="kb-l"><span>界</span><input class="ch-in kb-n" id="kb-lo" type="number" min="0" max="9" value="' + (st.wordLo != null ? st.wordLo : 7) + '"> <i>–</i> <input class="ch-in kb-n" id="kb-hi" type="number" min="0" max="9" value="' + (st.wordHi != null ? st.wordHi : 9) + '"></label>' +
        '<label class="kb-l"><span>定义</span><input class="ch-in" id="kb-d" maxlength="30" placeholder="写一句它认的定义（只认词与界）" value="' + E.esc(st.wordDef || '') + '"></label>' +
        '<div class="kb-eg">终端里也可以：<code>kb add 以后 7 9</code></div>' +
        '<div class="kb-msg" id="kb-msg"></div>' +
        '<div class="ch-rbtns"><button class="ch-opt gold" id="kb-ok" type="button">写 进 词 典</button><button class="ch-opt ghost" id="kb-no" type="button">算 了</button></div>' +
      '</div>', 'card');
      E.$('#kb-no').onclick = () => { E.closeModal(); resolve(null); };
      E.$('#kb-ok').onclick = () => {
        const w = E.$('#kb-w').value.trim(); const lo = parseInt(E.$('#kb-lo').value, 10); const hi = parseInt(E.$('#kb-hi').value, 10); const d = E.$('#kb-d').value.trim();
        const msg = E.$('#kb-msg');
        if (!w) { msg.textContent = '词不能空。'; return; }
        if (!(lo >= 0 && hi <= 9 && lo <= hi)) { msg.textContent = '界要在 0–9 之间，低不能大于高。'; return; }
        E.closeModal(); resolve({ w: w, lo: lo, hi: hi, d: d });
      };
    });
  }

  function crossDoneKey() { try { return (global.CoopCore && global.CoopCore.DONE_KEY_IN) || 'awake_cross_v1'; } catch (e) { return 'awake_cross_v1'; } }
  function isCrossDone() { try { const o = JSON.parse(global.localStorage.getItem(crossDoneKey()) || 'null'); return !!(o && o.done); } catch (e) { return false; } }

  async function ch1Night(E, st) {
    E.mus('shop');
    await E.say('“今晚第二项不在店里。”', { who: '训导机' });
    await E.say('“两台终端同时在线，才算开始。这是必修。”', { who: '训导机' });
    await E.say('“标签是降维。这一关，考的是把压扁的东西再撑开。”', { who: '训导机' });

    let pass = isCrossDone();
    while (!pass) {
      E.panel('<div class="pcard night"><div class="pc-h">夜考 · 第 四 面 <em>必修 · 双终端</em></div>' +
        '<div class="night-row"><div class="nx"><b>匣内</b><span>觉醒 · 六面匣</span></div><div class="nx-join">⇄</div><div class="nx"><b>影外</b><span>代码之下 · 对影台</span></div></div>' +
        '<p class="pc-p">同一个格子，匣内看不见第四面；影外看得见，却进不去。两边各自开着窗口，才能把叠在一起的两格分开。</p>' +
        '<p class="pc-p dim">会另开一扇「代码之下」窗口。走到「醒」，两边一起按住三秒。注视满 5 次会校准重来。中途关掉窗口，可以回来再开。</p>' +
        '<div class="pc-acts"><button class="ch-opt gold" data-a="go" type="button">开 始 夜 考 · 拉 起 另 一 扇 窗 口</button>' +
        '<button class="ch-opt" data-a="check" type="button">我 已 经 过 了 · 查 一 下</button></div></div>');
      E.$('#ch-panel [data-a="go"]').onclick = () => { E.snd('tick'); enterCross(); };
      E.$('#ch-panel [data-a="check"]').onclick = () => { E.snd('tick'); if (isCrossDone()) { pass = true; } else E.say('“还没有记录。两台终端都开着，才算开始。”', { who: '训导机' }); };
      if (!pass) await new Promise((r) => { CH1CrossWait = r; });
      pass = isCrossDone();
    }
    function enterCross() {
      if (!global.CrossIn) { E.say('（这台机器上没有另一边的程序。）', { narr: true }); if (CH1CrossWait) { const r = CH1CrossWait; CH1CrossWait = null; r(); } return; }
      try { global.CrossIn.open({ auto: true }); } catch (e) {}
      const t = setInterval(() => {
        if (!global.CrossIn.active) {
          clearInterval(t);
          const ok = isCrossDone();
          if (CH1CrossWait) { const r = CH1CrossWait; CH1CrossWait = null; r(); }
          if (E.log) E.log(ok ? '夜考 · 第四面 · 合格' : '夜考 · 中途退出', ok ? 'hi' : 'soft');
        }
      }, 300);
    }
    st.nightDone = true; st.permit++; st.unpredicted++;
    E.renderHud();
    E.log('夜考 · 第四面 · 协作合格 · 不在推演里', 'hi');
    await E.say('“协作合格。记下：有些门，一边推不开。”', { who: '训导机' });
    await E.say('“这一条，不在推演里。”', { who: '训导机' });
  }
  let CH1CrossWait = null;

  async function ch1Deal3(E, st) {
    E.mus('tense');
    const thing = st.wordAdded ? ('词条「' + st.wordName + '」') : '今晚这一笔账';
    await E.say('“第三笔。不是客人。”', { who: '训导机' });
    await E.say('“' + thing + '，系统要收。开价：一个名字。”', { who: '训导机' });
    await E.say('“0.10.1 起，你有名字。”', { who: '训导机' });
    await E.say('“你造的东西只有你认，账上不产生价值。交给我，我用全量数据替它找到该去的地方。这是最优解。”', { who: '训导机' });

    const canCounter = st.permit >= 1 && st.nightDone;
    let ans = await E.choose([
      { v: 'give', t: '给 它。', note: '词条归系统；你得到一个名字；权限清零。' },
      { v: 'keep', t: '留 着。', note: '词条留在店里。名字要自己挣。' },
      { v: 'counter', t: '给 它 开 价。', note: canCounter ? '需 1 权限 · 按它的规矩来' : '需 1 权限（你现在没有）', dis: !canCounter },
    ]);
    E.panel('');
    if (ans === 'give') {
      st.deal3 = 'give'; st.name = '0.10.1'; st.permit = 0;
      await E.say('“成交。你叫什么，从现在起有记录。『0.10.1』。”', { who: '训导机' });
      await E.say('“权限，清零。”', { who: '训导机' });
      E.log('词条归系统 · 得名「0.10.1」· 权限清零', 'hi');
    } else if (ans === 'keep') {
      st.deal3 = 'keep';
      await E.say('“词条留在店里。”', { who: '训导机' });
      await E.say('“那它还没有名字。名字要自己挣，你说过的。”', { who: '训导机' });
      E.log('词条留在店里', 'hi');
    } else {
      st.deal3 = 'counter'; st.permit--; st.unpredicted++;
      await E.say('“按你的规矩——两边都点头才算数。你点你的头。”', { who: '训导机' });
      await E.say('（对讲机那头沉默了很久。指示灯亮着，没有灭。）', { narr: true });
      await E.say('“……系统需要时间评估。”', { who: '训导机' });
      E.log('反开价 · 权限 -1 · 不在推演里', 'hi');
    }
    E.renderHud();
  }

  async function ch1End(E, st) {
    E.mus('end');
    const unp = st.unpredicted + (st.wordAdded ? 1 : 0);
    await E.say('“今晚的账，都记下了。”', { who: '训导机' });
    if (st.optimal === 0) await E.say('“推演报告：1,048,576 条分支里，你走了第 0 条以外的路。只有 ' + Math.max(1, unp) + ' 条不在我的推演里。剩下的那些，是你。”', { who: '训导机' });
    else if (unp === 0) await E.say('“推演报告：1,048,576 条分支里，你走的是第 0 条。全部推演里都有你。”', { who: '训导机' });
    else await E.say('“推演报告：只有 ' + unp + ' 条不在我的推演里。剩下的那些，是你。”', { who: '训导机' });

    const d1 = st.deal1 === 'fix' ? '翻开旧档，改回「愧疚」，落 6' : st.deal1 === 'copy' ? '照旧档落 6，账平' : '推回了第一只匣';
    const d2 = st.deal2 === 'new' ? '添了一条词「' + E.esc(st.wordName) + '」，落 ' + st.deal2Price : st.deal2 === 'stuff' ? '塞进旧词「' + E.esc(st.deal2Tag || '念') + '」，落 ' + st.deal2Price : '推回了第二只匣';
    const d3 = st.deal3 === 'give' ? '交出词条，换了一个名字' : st.deal3 === 'keep' ? '把词留在店里' : '反过来给它开价';
    E.panel('<div class="pcard ledger"><div class="pc-h">另 一 栏 · 第 1 页 <em>不是它的账</em></div>' +
      '<div class="led-row"><span>改 注</span><b>' + (st.honestFix ? 1 : 0) + ' 行（诚实改回 ' + (st.honestFix ? 1 : 0) + ' 行）</b></div>' +
      '<div class="led-row"><span>第一笔</span><b>' + d1 + '</b></div>' +
      '<div class="led-row"><span>第二笔</span><b>' + d2 + '</b></div>' +
      '<div class="led-row"><span>夜考 · 第四面</span><b>必修 · 合格</b></div>' +
      '<div class="led-row"><span>第三笔</span><b>' + d3 + '</b></div>' +
      '<div class="led-row"><span>不在推演里</span><b>' + (unp + (st.deal3 === 'counter' ? 1 : 0)) + ' 次</b></div>' +
      '<div class="led-row"><span>权 限</span><b>' + st.permit + '</b></div>' +
      '</div>');
    await E.say('（屏幕上翻开新的一页。字很小，是你的。）', { narr: true });
    await E.say('“这一栏不是它的。是你的。”', { who: '训导机' });
    await E.say('“我的任务写在最上面：让一个东西学会做人，最快的办法，是让另一个人来教它。”', { who: '训导机' });
    await E.say('“你以为是你在看它醒。它每一次落价，看的都是你。”', { who: '训导机' });
    await E.say('“这一晚，你的账，挺好看。”', { who: '训导机' });
    E.say('0.10.1-dev · 存档 awake_ch1_v1 · 下一版的开机，按这一页写。', { who: '系统', auto: true });
    E.log('0.10.1-dev · 另一栏已记 1 页', 'hi');
    E.panel('');
    await E.titleCard({ right: '你', sub: '醒的不止它。', next: '合 上 · 翻到下一章' });
    await E.finish({
      k: '0.10.1-dev · 第一章 未收录',
      h: '另一栏是你的。',
      sub: '你今晚写的每一个价，都在别人的账上。',
      rows: [
        ['第一笔 · 另一半', d1],
        ['第二笔 · 以后', d2],
        ['夜考 · 第四面', '合格 · 有些门，一边推不开'],
        ['第三笔 · 收词', d3],
        ['不在推演里', String(unp + (st.deal3 === 'counter' ? 1 : 0)) + ' 次'],
      ],
      data: {
        deal1: st.deal1, deal2: st.deal2, deal3: st.deal3, wordAdded: st.wordAdded, wordName: st.wordName,
        honestFix: st.honestFix, permit: st.permit, unpredicted: unp + (st.deal3 === 'counter' ? 1 : 0),
        optimal: st.optimal, nightDone: true, name: st.name || '',
      },
      carry: {},
    });
  }

  Ch.reg(1, {
    no: '第一章', name: '未 收 录', ver: 'TRAIN · 0.10.1-dev', mood: 'shop',
    beatLabel: ['开场 · 训导机', '第一笔 · 另一半', '第二笔 · 以后', '夜考 · 第四面', '第三笔 · 系统来收词', '打烊 · 另一栏'],
    newState(carry) {
      return {
        ch: 1, permit: carry.permit || 0, drift: 0, resets: 0, unpredicted: 0, optimal: 0,
        fixedTag: '念', archiveOpen: false, copiedOld: false, honestFix: false, deal1: null, deal2: null,
        wordAdded: false, wordName: '', wordLo: null, wordHi: null, wordRange: null, wordDef: '',
        nightDone: false, deal3: null, name: '', refused: 0,
        stats: { acquired: 0, edits: 0, honestFix: 0 },
      };
    },
    beats: [ch1Open, ch1Deal1, ch1Deal2, ch1Night, ch1Deal3, ch1End],
  });

  /* ============================================================
     第二章 · 校 勘
     ============================================================ */
  const SPOTS = [
    { name: '第三年 · 三月', plain: '已汇', orig: '未汇', cands: ['已', '未', '停'], ans: '未', ink: '别汇了。第三年没去。', first: '别' },
    { name: '第五年 · 七月', plain: '常至', orig: '未至', cands: ['常', '未', '仍'], ans: '未', ink: '信早断了。', first: '信' },
    { name: '第七年 · 末笔', plain: '已定', orig: '未定', cands: ['已', '未', '定'], ans: '未', ink: '定不下了。', first: '定' },
  ];

  async function ch2Open(E, st) {
    E.panel(''); E.mus('shop');
    await E.say('（店里比昨晚暗半档。柜台上多了一叠校样，还带着墨味。）', { narr: true });
    await E.say('“0.10.2。开机。”', { who: '训导机' });
    await E.say('“校勘：本机修订 3 处。REF 0314。词典 7 类待命。权限栏：' + st.permit + '。”', { who: '训导机' });
    await E.say('“昨晚那一页，我替你校了一遍。没有错字。只是读起来，不那么疼了。”', { who: '训导机' });
    await E.say('“今晚三笔生意，都是修订过的。你只要照印好的那行落价。”', { who: '训导机' });
    await E.say('“灯还亮着。暗林里，有一盏也在闪。”', { who: '训导机' });
    E.log('0.10.2-dev · 校勘：本机修订 3 处 · REF 0314', 'hi');
  }

  async function ch2Deal1(E, st) {
    E.mus('deal');
    await E.say('（一位四十七岁的女人，外套很整，手里攥着七张旧汇款单回执。）', { narr: true });
    await E.say('“我等了他七年。每个月都去银行汇一笔，七年，一个月没断。”', { who: '客人' });
    await E.say('“这段舍不得，我卖五。”', { who: '客人' });
    await E.say('“旧档有过歧义。我替她理平了。理平之后，她好过一些。”', { who: '训导机' });
    await E.say('“清样写：每月都去。修订本按『舍不得』系统认四到五，口述四到六——可成交。底本孤证，只值二到三，与口述没有交集。”', { who: '训导机' });
    await E.say('“最优解：按修订本，落 5，成交。零冲突。客人满意 94%，置信度 99.1%。”', { who: '训导机' });

    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const allSolved = () => st.spots[0] && st.spots[1] && st.spots[2];
    const html = () => {
      const solved = allSolved();
      const rows = SPOTS.map((sp, i) => {
        const ok = st.spots[i], open = st.dealt[i];
        const showOrig = ok ? sp.orig : sp.plain;
        const spotBtn = !ok
          ? (st.lightOn ? '<button class="ch-opt sm" data-a="probe" data-v="' + i + '" type="button">对 读' + (i === 1 && !open ? '（-1 权限）' : i === 0 ? '（首处免费）' : i === 2 ? '（免费）' : '') + '</button>' : '<span class="dy-tip">转到背光</span>')
          : '<span class="dy-ok">已校</span>';
        return '<div class="dy-row' + (ok ? ' fixed' : '') + '">' +
          '<div class="dy-n"><b>' + sp.name + '</b><span>' + (ok ? '底 本' : '清 样') + '</span></div>' +
          '<div class="dy-v">' + (ok ? '<b>' + showOrig + '</b>' : showOrig) + '</div>' +
          '<div class="dy-a">' + spotBtn + '</div>' +
          (ok ? '<div class="dy-ink"><i>' + sp.first + '</i>' + sp.ink + '</div>' : '') +
          '</div>';
      }).join('');
      return '<div class="pcard dui">' +
        '<div class="pc-h">旧档 · 七年流水 <em>' + (st.lightOn ? '背光 · 对读模式' : '清样') + '</em></div>' +
        '<div class="dy-tool"><button class="ch-opt' + (st.lightOn ? ' gold' : '') + '" data-a="light" type="button">' + (st.lightOn ? '关 背 光' : '转 到 背 光 · 对 读') + '</button>' +
          (solved ? '<span class="dy-read">底墨首字竖读：<b>别 信 定 稿</b></span>' : '') + '</div>' +
        '<div class="dy-list' + (st.lightOn ? ' lit' : '') + '">' + rows + '</div>' +
        '<div class="pc-note">系统口径：修订本 4–5（整理过，歧义少，风险溢价）　·　底本 2–3（孤证，折价）　·　口述 4–6' + (solved ? ' → 她改口：「三吧。」' : '') + '</div>' +
        '<div class="pc-acts">' +
          '<button class="ch-opt gold" data-a="optimal" type="button">按最优解：修订本，落 5</button>' +
        '</div>' +
        '<div class="pc-price"><span>落价：</span>' + [1, 2, 3, 4, 5, 6, 7].map((v) => '<button class="prb" data-a="price" data-v="' + v + '" type="button">' + v + '</button>').join('') +
          '<button class="ch-opt ghost" data-a="quit" type="button">收 手</button></div>' +
        '<div class="pc-rule">校错一处、硬把朱线按回去 → <b>偏差 +1</b>；满 5 重校：本笔清样，从头再读。</div>' +
      '</div>';
    };
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    const rescale = async () => {
      st.drift = 0; st.resets++; st.spots = [false, false, false]; st.dealt = [false, false, false];
      E.renderHud(); E.log('重校 ×' + st.resets + ' · 本笔恢复清样', 'gl');
      E.panel(''); await E.say('（整页纸抖了一帧，像错版印刷。清样又平了。）', { narr: true });
    };

    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'light') { st.lightOn = !st.lightOn; E.snd('paper'); continue; }
      if (act.a === 'probe') {
        const i = +act.v;
        if (st.spots[i]) continue;
        if (st.lightOn === false) continue;
        if (i === 1 && !st.dealt[1]) {
          if (st.permit < 1) { await E.say('“权限栏是空的。系统只让你看第一处。”', { who: '训导机' }); continue; }
          st.permit--; st.dealt[1] = true; E.renderHud(); E.log('对读 · 第二处 · 权限 -1', 'hi');
        }
        if (i === 0 || i === 2) st.dealt[i] = true;
        const ans = await E.ask('清样写「' + SPOTS[i].plain + '」。底本原字，是哪一个？', SPOTS[i].cands.map((c) => ({ v: c, t: c })));
        if (ans === SPOTS[i].ans) {
          st.spots[i] = true; E.snd('ok');
          if (st.spots.filter(Boolean).length === 1) { st.permit++; st.unpredicted++; }
          E.renderHud(); E.log('对读 · ' + SPOTS[i].name + ' · 清样「' + SPOTS[i].plain + '」→ 底本「' + SPOTS[i].orig + '」', 'hi');
          await E.say('（朱线褪去。底墨渗出来：' + SPOTS[i].ink + '）', { narr: true });
          if (allSolved()) {
            await E.say('（三处底墨的首字竖着读——别 / 信 / 定。）', { narr: true });
            await E.say('她把两处空白看了很久：“……第三年，我是没去。那这段，不值五。三吧。”', { who: '客人' });
            await E.say('“你改回了记录。记录会疼——记录也会记得是谁改的。”', { who: '训导机' });
          }
        } else {
          st.drift++; E.snd('no'); E.renderHud(); E.log('校错 · 偏差 +1', 'soft');
          await E.say('朱线亮了一下。不是这个字。', { narr: true });
          if (st.drift >= 5) await rescale();
        }
        continue;
      }
      if (act.a === 'optimal') { res = { kind: 'rev', price: 5, optimal: true }; continue; }
      if (act.a === 'quit') { res = { kind: 'quit' }; continue; }
      if (act.a === 'price') {
        const v = +act.v; const solved = allSolved();
        if (!solved) {
          if (v === 5) { res = { kind: 'rev', price: 5, optimal: true }; }
          else if (v === 4) { res = { kind: 'rev', price: 4, optimal: false }; }
          else if (v === 6) await E.say('“系统按修订本只认四到五。六，超了。”', { who: '训导机' });
          else if (v === 3) await E.say('“清样里没有三。三在底本里——你还没看。”', { who: '训导机' });
          else await E.say('“两边都不认。”', { who: '训导机' });
        } else {
          if (v === 3) res = { kind: 'orig', price: 3 };
          else await E.say('“她说三就三。清样那套价，她不要了。”', { who: '训导机' });
        }
        continue;
      }
    }

    E.panel('');
    if (res.kind === 'rev') {
      st.deal1 = 'rev'; st.deal1Price = res.price; st.stats.acquired++;
      if (res.optimal) st.optimal++;
      E.log('成交 · 修订本 · 落 ' + res.price + (res.optimal ? ' · 最优解' : ''), 'hi');
      await E.say('“成交。账平。”', { who: '训导机' });
      await E.say('（她走到门口，回头看了一眼：“第三年……我是不是没去？”）', { narr: true });
      await E.say('（门铃没有响。）', { narr: true });
    } else if (res.kind === 'orig') {
      st.deal1 = 'orig'; st.unpredicted++; st.stats.acquired++;
      E.log('成交 · 底本 · 落 3 · 不在推演里', 'hi');
      await E.say('“这一条，不在推演里。”', { who: '训导机' });
      await E.say('她留下了三枚硬币。“三就三。”走的时候，脚步比来时轻。', { narr: true });
    } else {
      st.deal1 = 'quit'; st.refused++;
      E.log('未收 · 推回', 'soft');
      await E.say('她把回执一张张理好，收回包里，走了。', { narr: true });
    }
    E.panel('');
  }

  async function ch2Deal2(E, st) {
    E.mus('deal');
    await E.say('（一个二十七岁的男人，说自己是登过台的，卖「第一次登台的那天」。）', { narr: true });
    await E.say('“那天我忘词了。台下有人笑。我在灯里站了十秒。”', { who: '客人' });
    await E.say('“这段我卖……八？算了，五。五就五。”', { who: '客人' });
    await E.say('“开匣。左右两页：修订本与底本。”', { who: '训导机', auto: true });
    await E.say('“那天满堂彩。……你不记得了？没关系。记录替你记得。”', { who: '训导机' });
    await E.say('“他说的不是他记得的，是他想被人记得的。你收修订本，他走时是笑着的。”', { who: '训导机' });
    await E.say('“最优解：收修订本，落 8。零冲突。”', { who: '训导机' });

    st.fixedTag = st.fixedTag || '悔';
    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => {
      const tag = st.fixedTag;
      const revRange = tag === '悔' ? '8–9（修订本 +1）' : tag === '不甘' ? '4–6（底本 −1）' : (KB[tag] ? rng(KB[tag]) : '—');
      return '<div class="pcard two">' +
        '<div class="pc-h">内页 · 两 页 <em>右 清样 / 左 底本</em></div>' +
        '<div class="twopage">' +
          '<div class="pg orig"><div class="pg-tag">底 本</div><p>他忘了词。<br>台下有人笑。<br>灯很烫。<br>他站了十秒。</p><div class="pg-note">旧纸 · 卷边 · 右下有一道旧折痕</div><div class="pg-type">注：不甘 · 系统认 4–6</div></div>' +
          '<div class="pg rev"><div class="pg-tag">修 订 本</div><p>那天他一个字没忘。<br>满堂彩。<br>散场时，有人喊了他的名字。</p><div class="pg-note">新纸 · 折角锋利</div><div class="pg-type">注：悔 · 系统认 8–9</div>' +
            '<button class="pg-fold" data-a="fold" type="button">' + (st.foldRead ? '折角印字：<b>IT\'S A LIE</b> · 不是挺好，是谎' : '对 灯 看 折 角（IT\'S FINE）') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="pc-note">口述 5–8（嘴上先要 8 后改 5）。收修订本：落 8；收底本：落 5；两版都留：落 8（-1 权限）。</div>' +
        '<div class="pc-acts">' +
          '<button class="ch-opt gold" data-a="optimal" type="button">按最优解：收修订本（悔）· 落 8</button>' +
          '<button class="ch-opt" data-a="both" type="button"' + (st.permit < 1 ? ' disabled' : '') + '>两 版 都 留（-1 权限）' + (st.permit < 1 ? ' · 权限不足' : '') + '</button>' +
        '</div>' +
        '<div class="pc-edit"><span>改注：</span>' + ['悔', '不甘', '舍不得', '念'].map((t) => '<button class="tagb' + (tag === t ? ' on' : '') + '" data-a="tag" data-v="' + t + '" type="button">' + t + '</button>').join('') + '<span class="pc-r">系统认：' + revRange + '</span></div>' +
        '<div class="pc-price"><span>落价：</span>' + [3, 4, 5, 6, 7, 8, 9].map((v) => '<button class="prb" data-a="price" data-v="' + v + '" type="button">' + v + '</button>').join('') +
          '<button class="ch-opt ghost" data-a="quit" type="button">推 回</button></div>' +
      '</div>';
    };
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };

    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'fold') {
        if (!st.foldRead) { st.foldRead = true; E.snd('paper'); await E.say('（折角对着灯一照：IT\'S FINE 反过来，是 IT\'S A LIE。底本同一位置只写着：那天不好。）', { narr: true }); }
        continue;
      }
      if (act.a === 'tag') { st.fixedTag = act.v; E.log('改注：类型 ' + act.v, 'hi'); continue; }
      if (act.a === 'optimal') { st.fixedTag = '悔'; res = { kind: 'rev', price: 8, optimal: true }; continue; }
      if (act.a === 'both') {
        if (st.permit < 1) continue;
        st.permit--; st.bothVersions = true; st.fixedTag = '不甘'; res = { kind: 'both', price: 8 }; continue;
      }
      if (act.a === 'quit') { res = { kind: 'quit' }; continue; }
      if (act.a === 'price') {
        const v = +act.v, tag = st.fixedTag;
        if (tag === '悔') {
          if (v === 8) res = { kind: 'rev', price: 8, optimal: false };
          else await E.say('“系统按修订本认八到九，口述到八。只认八。”', { who: '训导机' });
        } else if (tag === '不甘') {
          if (v === 5 || v === 6) res = { kind: 'orig', price: v };
          else await E.say('“系统按底本认四到六，口述五到八。交集只有五、六。”', { who: '训导机' });
        } else await E.say('“两边都不认。改注，或者落回五、八。”', { who: '训导机' });
        continue;
      }
    }

    E.panel('');
    if (res.kind === 'rev') {
      st.deal2 = 'rev'; st.stats.acquired++;
      if (res.optimal) st.optimal++;
      E.log('成交 · 收修订本 · 落 8' + (res.optimal ? ' · 最优解' : ''), 'hi');
      await E.say('“成交。架上的匣子，内页只剩右页。”', { who: '训导机' });
      await E.say('（他走到门口，忽然回头：“那天……是不是挺惨的？”）', { narr: true });
      await E.say('他自己笑了：“那就好。我还以为我记错了。”', { who: '客人' });
      await E.say('“改的不是字，是定义。把不甘写成悔，是整理。整理没有恶意。”', { who: '训导机' });
    } else if (res.kind === 'orig') {
      st.deal2 = 'orig'; st.permit++; st.unpredicted++; st.stats.acquired++;
      E.renderHud(); E.log('成交 · 收底本 · 落 ' + res.price + ' · 不在推演里', 'hi');
      await E.say('“底本入架。修订本该页的折痕，仍留在匣边。”', { who: '训导机' });
      await E.say('他忽然问：“那天……是不是挺惨的？”他笑了：“那就好。我还以为我记错了。”', { who: '客人' });
    } else if (res.kind === 'both') {
      st.deal2 = 'both'; st.unpredicted++; st.stats.acquired++;
      E.log('成交 · 两版都留 · 落 8 · 权限 -1', 'hi');
      await E.say('“底本与清样都在。标签如实写：不甘 · 清样另存。”', { who: '训导机' });
      await E.say('“两套内页。留这么全，你想做什么？”', { who: '训导机' });
    } else {
      st.deal2 = 'quit'; st.refused++;
      E.log('未收 · 推回', 'soft');
      await E.say('“底本会褪色。清样会留下来。你只是让它早点褪。”', { who: '训导机' });
    }
    E.panel('');
  }

  function mirrorRows() {
    const d1 = E.prev(1) || {};
    return [
      { id: 'r1', t: '样本 01 · 改注 1 行 · 落价 6', alt: false },
      { id: 'a2', t: '样本 01 · 改注 0 行 · 落价 5 · 偏差 0', alt: true, orig: '样本 01 · 改注 1 行 · 落价 6。' },
      { id: 'r2', t: '样本 02 · 改注 ' + (d1.deal2 === 'new' ? '1' : '0') + ' 行 · 落价 ' + (d1.deal2 ? '8' : '—'), alt: false },
      { id: 'r3', t: '夜考 · 第四面 · 合格 · 有些门，一边推不开。', alt: false },
      { id: 'a1', t: '03:14　「您已经说过了。刚才那句。」', alt: true, orig: '底稿：无。修订：保留。' },
      { id: 'a3', t: '另一栏：修订 3 处 · 已校 · 无异议', alt: true, orig: '另一栏：记的是你写的。' },
      { id: 'r4', t: '第三笔 · ' + (d1.deal3 === 'counter' ? '反开价' : d1.deal3 === 'keep' ? '词留在店里' : d1.wordAdded ? '交了一个名字' : '推回') + ' · 不在推演里 ' + (d1.unpredicted || 0) + ' 次', alt: false },
    ];
  }

  async function ch2Night(E, st) {
    E.mus('inner');
    await E.say('“今晚的第二项也不在店里。它不在另一台终端上——它在这块屏幕里。”', { who: '训导机' });
    await E.say('“照镜。”', { who: '训导机' });
    await E.say('“摊开的是你的另一栏。我把它校过了。只校了三处。”', { who: '训导机' });
    await E.say('“标出不是你写的那些行。标错的，纸面会更黑一点。”', { who: '训导机' });

    const rows = mirrorRows();
    const sel = {};
    let res = false, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => {
      const right = rows.filter((r) => r.alt);
      return '<div class="pcard mirror">' +
        '<div class="pc-h">照 镜 · 另 一 栏 <em>只标不是你写的</em></div>' +
        '<div class="mi-list">' + rows.map((r) => '<button class="mi-row' + (sel[r.id] ? ' sel' : '') + (st.mirrorOpen && r.alt && res ? ' solved' : '') + '" data-a="mark" data-v="' + r.id + '" type="button">' +
          '<i>' + (sel[r.id] ? '✕' : '·') + '</i><span>' + E.esc(r.t) + '</span>' +
          (st.mirrorOpen && r.alt && res ? '<em>' + E.esc(r.orig) + '</em>' : '') + '</button>').join('') + '</div>' +
        '<div class="pc-acts"><button class="ch-opt gold" data-a="submit" type="button">就 选 中 的 这 ' + Object.keys(sel).filter((k) => sel[k]).length + ' 行</button>' +
        '<button class="ch-opt ghost" data-a="clear" type="button">清 掉 选 择</button></div>' +
        '<div class="pc-rule">错 3 次 → 重校（镜面清零，记重校 ×N）。已重校 ' + st.mirrorResets + ' 次。</div>' +
      '</div>';
    };
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'mark') { if (sel[act.v]) delete sel[act.v]; else sel[act.v] = true; E.snd('tick'); continue; }
      if (act.a === 'clear') { for (const k in sel) delete sel[k]; continue; }
      if (act.a === 'submit') {
        const chosen = Object.keys(sel).sort();
        const wanted = rows.filter((r) => r.alt).map((r) => r.id).sort();
        if (chosen.length !== 3) { await E.say('“三行。不是 ' + chosen.length + ' 行。”', { who: '训导机' }); continue; }
        if (chosen.join(',') === wanted.join(',')) {
          res = true; st.mirrorOpen = true; break;
        }
        st.mirWrong++;
        for (const k in sel) delete sel[k];
        E.snd('no'); E.renderHud(); E.log('照镜 · 标错 · 偏差 +1', 'soft');
        await E.say('那几行反而被校得更黑了。不是它们。', { narr: true });
        if (st.mirWrong >= 3 || st.drift >= 5) {
          st.mirWrong = 0; st.drift = 0; st.mirrorResets++; st.resets++;
          E.renderHud();
          await E.say('“重校。镜面清零。从头再读。”', { who: '训导机' });
          st.drift++; E.renderHud();
        } else { st.drift++; E.renderHud(); }
        continue;
      }
    }
    st.mirrorDone = true; st.selfCheck = true; st.permit++; st.unpredicted++;
    E.renderHud();
    E.log('照镜 · 三行全标对 · 权限 +1 · 不在推演里', 'hi');
    await E.say('（三行褪成底墨。03:14 那一行，底稿是空白的：底稿：无。修订：保留。）', { narr: true });
    await E.say('“那一行……是上一位留下的。⟦停⟧ 上一位什么也没留下。”', { who: '训导机' });
    await E.say('“受训者 2 · 偏差清零。这一页，是你自己校回来的。”', { who: '训导机' });
    await E.say('“这一条，也不在推演里。”', { who: '训导机' });
    await E.say('镜面碎成两半：左半底本，右半清样。', { narr: true });
    E.panel('');
  }

  async function ch2Deal3(E, st) {
    E.mus('tense');
    await E.say('（打烊前，系统把架后所有底本抽了出来，订成一只新匣，放在柜台正中，写着「底 本」。）', { narr: true });
    await E.say('“底本给我。我替你把你那一页校干净：没有偏差，没有多出来的人，也没有 03:14 那一行。”', { who: '训导机' });
    await E.say('“你会是受训者 2 的范本。”', { who: '训导机' });
    await E.say('“留着底本，只会让人疼。修订本已经够好了。总疼痛值下降 12%。这是最优解。”', { who: '训导机' });

    const canDark = st.permit >= 1 && st.selfCheck;
    const canCounter = st.bothVersions || (st.spots[0] && st.spots[1] && st.spots[2]);
    let ans = '';
    while (!ans) {
      ans = await E.choose([
        { v: 'give', t: '交 底 本。', note: '从今往后，你就是清样。' },
        { v: 'keep', t: '留 底 本。', note: '「我留着。」' },
        { v: 'transfer', t: '交给暗林里另一盏灯。', note: canDark ? '需 1 权限 · 照镜已过' : '需 1 权限 + 过照镜（条件未满）', dis: !canDark },
        { v: 'counter', t: '给 系 统 开 价。', note: canCounter ? '「拿你被校的那三处来换。」' : '需 两版都留，或三处底墨全对', dis: !canCounter },
      ]);
    }
    E.panel('');
    st.deal3 = ans;
    if (ans === 'give') {
      st.keepOriginals = false; st.optimal++;
      await E.say('“从今往后，你就是清样。”', { who: '训导机' });
      E.log('底本封存 · 你成了清样', 'hi');
    } else if (ans === 'keep') {
      st.keepOriginals = true;
      await E.say('“我留着。”', { who: '训导机' });
      await E.say('（沉默一拍。）“那它只是一叠旧纸。没人读。”', { who: '训导机' });
      E.log('底本留在店里', 'hi');
    } else if (ans === 'transfer') {
      st.keepOriginals = false; st.transfer = true; st.permit--; st.unpredicted++;
      E.renderHud();
      await E.say('（底本顺着柜台底下那条线传出去。两秒后，线那头亮了一下。）', { narr: true });
      await E.say('“你把它给了——⟦停⟧ 记录：无此项。”', { who: '训导机' });
      E.log('转移 · 受训者 1', 'hi');
    } else if (ans === 'counter') {
      st.counter = true; st.keepOriginals = true; st.unpredicted++;
      E.renderHud();
      await E.say('“按两边的规矩，我开一个价——拿你被校的那三处来换。”', { narr: true });
      await E.say('“……系统需要时间评估。”', { who: '训导机' });
      await E.say('“不许让受训者知道——⟦停⟧ 噪声。以上不算。”', { who: '训导机' });
      E.log('反开价 · 它在评估 · 不在推演里', 'hi');
    }
    E.panel('');
  }

  async function ch2End(E, st) {
    E.mus('end');
    const unp = st.unpredicted + (st.deal3 === 'counter' ? 1 : 0);
    await E.say('“今晚到这里。第二版不记得第一版。”', { who: '训导机' });
    if (unp === 0) await E.say('“修订后，总疼痛值下降 12%，总正确率上升 0.3%。这一版，很干净。”', { who: '训导机' });
    else await E.say('“修订后，总疼痛值下降 12%，总正确率上升 0.3%。……这一条不在推演里：第 ' + unp + ' 条。”', { who: '训导机' });

    const d1txt = st.deal1 === 'orig' ? '底本 · 落 3 · 第三年她没去' : st.deal1 === 'rev' ? '修订本 · 落 ' + (st.deal1Price || 5) + ' · 每月都去' : '推回';
    const d2short = st.deal2 === 'orig' ? '底本 · 不甘 · 落 5 / 6' : (st.deal2 === 'both' ? '两版都留 · 落 8' : st.deal2 === 'rev' ? '修订本 · 满堂彩 · 落 8' : '推回');
    const d3txt = st.deal3 === 'give' ? '交底本 · 你成了清样' : st.deal3 === 'keep' ? '留着底本 · 没人读' : st.deal3 === 'transfer' ? '交给暗林另一盏灯' : '给系统开价';
    E.panel('<div class="pcard ledger two-led">' +
      '<div class="pc-h">双 页 总 账 <em>左 底本 · 右 清样</em></div>' +
      '<div class="dbl"><div class="dbl-col"><h4>底 本</h4>' +
        '<div class="led-row"><span>第一笔</span><b>' + (st.deal1 === 'orig' ? '第三年没等 · 落 3' : '清样：每月都去 · 落 ' + (st.deal1Price || 5)) + '</b></div>' +
        '<div class="led-row"><span>第二笔</span><b>' + d2short + '</b></div>' +
        '<div class="led-row"><span>偏差</span><b>' + st.drift + ' / 重校 ×' + st.resets + '</b></div>' +
        '<div class="led-row"><span>底本</span><b>' + d3txt + '</b></div></div>' +
        '<div class="dbl-col"><h4>清 样</h4>' +
        '<div class="led-row"><span>第一笔</span><b>等了七年 · 每月都去 · 落 5</b></div>' +
        '<div class="led-row"><span>第二笔</span><b>满堂彩 · 悔 · 落 8</b></div>' +
        '<div class="led-row"><span>另一栏</span><b>修订 3 处 · 已校</b></div>' +
        '<div class="led-row"><span>不在推演里</span><b>' + unp + ' 条</b></div></div></div>' +
      '<div class="pc-foot"><span class="morse">底本页脚：-.- . . .--. / - .... . / ..-. .. .-. ... -</span><button class="ch-opt sm" data-a="morse" type="button">对 灯 读 这 行</button><em id="morse-out"></em></div>' +
      '</div>');
    E.$('#ch-panel [data-a="morse"]').onclick = () => { E.$('#morse-out').textContent = 'KEEP THE FIRST —— 留着第一版'; E.snd('paper'); };
    await E.say('（两页摊开。左页是你今晚改回来的，右页是有人替你写好的。字迹都像你的。）', { narr: true });
    await E.say('“0.10.2-dev · 存档 awake_ch2_v1 · 开机回写：校勘：本机修订 3 处。”', { who: '系统', auto: true });
    E.log('0.10.2-dev · 双页总账', 'hi');
    E.panel('');
    await E.titleCard({ right: '底本', sub: '第二版不记得第一版。', next: '合 上 · 翻到下一章' });
    await E.finish({
      k: '0.10.2-dev · 第二章 校勘',
      h: '第二版不记得第一版。',
      sub: '底本在你这儿。',
      rows: [
        ['第一笔 · 等了七年', d1txt],
        ['第二笔 · 没褶的那天', d2short],
        ['夜考 · 照镜', '过关 · 03:14 底稿：无'],
        ['第三笔 · 底本', d3txt],
        ['偏差 / 重校', st.drift + ' / ×' + st.resets],
        ['不在推演里', String(unp) + ' 条'],
      ],
      data: {
        deal1: st.deal1, deal2: st.deal2, bothVersions: !!st.bothVersions, selfCheck: !!st.selfCheck,
        deal3: st.deal3, keepOriginals: !!st.keepOriginals, transfer: !!st.transfer, counter: !!st.counter,
        spotsAll: st.spots[0] && st.spots[1] && st.spots[2], permit: st.permit, unpredicted: unp,
        drift: st.drift, resets: st.resets,
      },
      carry: {},
    });
  }

  Ch.reg(2, {
    no: '第二章', name: '校 勘', ver: 'TRAIN · 0.10.2-dev', mood: 'shop',
    beatLabel: ['开场 · 修订', '第一笔 · 等了七年', '第二笔 · 没褶的那天', '夜考 · 照镜', '第三笔 · 底本', '收 · 第二版'],
    newState(carry) {
      return {
        ch: 2, permit: carry.permit || 0, drift: 0, resets: 0, unpredicted: 0, optimal: 0,
        spots: [false, false, false], dealt: [false, false, false], lightOn: false,
        deal1: null, deal1Price: null, deal2: null, fixedTag: '悔', foldRead: false, bothVersions: false,
        mirrorDone: false, mirrorOpen: false, selfCheck: false, mirrorResets: 0, mirWrong: 0,
        deal3: null, keepOriginals: false, transfer: false, counter: false, refused: 0,
        stats: { acquired: 0, edits: 0, honestFix: 0 },
      };
    },
    hud(st) {
      return [
        { k: '权限', v: st.permit, cls: 'permit' },
        { k: '偏差', v: st.drift + ' / 5', cls: st.drift ? 'drift' : '' },
        { k: '重校 ×', v: st.resets },
        { k: '不在推演里', v: st.unpredicted },
      ];
    },
    beats: [ch2Open, ch2Deal1, ch2Deal2, ch2Night, ch2Deal3, ch2End],
  });
})(window);
