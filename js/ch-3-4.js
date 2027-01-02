/* ============================================================
   ch-3-4.js — 第三章《现场》 / 第四章《落款》
   ============================================================ */
(function (global) {
  'use strict';
  const Ch = global.Chapters;
  if (!Ch) return;
  const E = Ch.E;

  /* ============================================================
     第三章 · 现 场
     ============================================================ */
  async function ch3Open(E, st) {
    E.panel(''); E.mus('rehearsal');
    await E.say('（柜台上摊着一本还带印温的薄册子。封面：代码之下：觉醒 · 第 0314 号预演本。）', { narr: true });
    E.panel('<div class="pcard prebook"><div class="pc-h">第 0314 号预演本 <em>本夜</em></div>' +
      '<div class="pb-row"><i>一</i><b>第一场 · 第 28 遍</b><span>你会在背光里看见三个字。你会停一下。</span></div>' +
      '<div class="pb-row"><i>二</i><b>第二场 · 明 天</b><span>她会问你：这上面写的我，是我吗？</span></div>' +
      '<div class="pb-row"><i>考</i><b>夜考 · 脱 稿</b><span>你会想不做它预测的那个。它会知道。</span></div>' +
      '<div class="pb-row"><i>三</i><b>第三场 · 本 子</b><span>你会看见这一页。然后你选。</span></div>' +
      '<div class="pb-row"><i>收</i><b>收 · 签 字</b><span>——</span></div>' +
      '<div class="pc-acts"><button class="ch-opt" data-a="closebook" type="button">合 上 预 演 本</button></div></div>');
    await E.say('“0.10.3。开机。预演：本夜 3 / 3 已排。预演本：0314 号（本夜）。”', { who: '训导机' });
    await E.say('“昨晚你把账收回去了。很好。”', { who: '训导机' });
    await E.say('“今晚我不替你选。我把你选过的，先演给你看。”', { who: '训导机' });
    await E.waitSel('#ch-panel [data-a="closebook"]');
    E.snd('paper');
    await E.say('（你合上预演本。过了一会儿，它自己又摊开了——停在这一场。）', { narr: true });
    await E.say('“合上也没关系。你现在这一下，也排过。”', { who: '训导机' });
    E.log('0.10.3-dev · 预演：本夜 3 / 3 已排 · 0314 号', 'hi');
    E.panel('');
  }

  async function ch3Deal1(E, st) {
    E.mus('deal');
    await E.say('（一位五十六岁的男人，旧西装，胸前别针歪着，手里捏着一张折过很多次的演讲稿。）', { narr: true });
    await E.say('“我女儿上个月出嫁。我上台讲话，说了三句。”', { who: '客人' });
    await E.say('“我这辈子说话都打草稿，只有那三句，没打。……不对，我练了二十七遍。练到第二十七遍，一个字都没错。”', { who: '客人' });
    await E.say('“可真上台，我全说砸了。……这段我卖七。想给外孙包个大点儿的红包。”', { who: '客人' });
    await E.say('“彩排了二十七遍。第二十八遍只是照搬。它不新。它只值台本的价。”', { who: '训导机' });
    await E.say('“您看，他紧张，是因为他怕说砸。台本不会砸。”', { who: '训导机' });

    st.found = [false, false, false];
    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const allFound = () => st.found[0] && st.found[1] && st.found[2];
    const spotsTxt = ['囡囡', '（停）', '你妈……嫌我红包包少了。'];
    const html = () => {
      const lit = st.lightOn;
      const sp = (i, txt) => '<button class="spot' + (st.found[i] ? ' found' : '') + '" data-a="spot" data-v="' + i + '" type="button">' + txt + '</button>';
      return '<div class="pcard abook' + (lit ? ' lit' : '') + '">' +
        '<div class="pc-h">内页 · 第 28 遍 <em>' + (lit ? '背光 · 现场显影' : '台本对照') + '</em></div>' +
        '<div class="ab-tool"><button class="ch-opt' + (lit ? ' gold' : '') + '" data-a="light" type="button">' + (lit ? '关 背 光' : '转 到 背 光 · 找 现 场') + '</button>' +
          (allFound() ? '<span class="dy-read">残字竖读：<b>没 排 过</b></span>' : '<span class="dy-tip">彩排稿每个字都对。多了的，才是那天。</span>') + '</div>' +
        '<div class="ab-pages">' +
          '<div class="pg script"><div class="pg-tag">台 本 · 第 27 遍 · 定稿</div>' +
            '<p>各位来宾：<br>今天是我女儿的大喜之日。<br>祝愿你们百年好合，<br>岁岁平安。</p><div class="pg-note">铅印 · 干干净净</div></div>' +
          '<div class="pg live"><div class="pg-tag">现 场 记 录 · 第 28 遍</div>' +
            '<p><span class="spotwrap">' + (st.found[0] ? '<b>囡囡</b>' : sp(0, '各位来宾')) + '</span>：<br>今天是我女儿的大喜之日。<br>祝愿你们' + (st.found[1] ? '<b class="sk">……（停）……</b>' : sp(1, '百年好合')) + '，<br>' + (st.found[2] ? '<b>岁岁平安。</b><br><b class="sk">你妈……嫌我红包包少了。</b>' : sp(2, '岁岁平安')) + '。</p>' +
            '<div class="pg-note">纸色不对。有几处笔画比别的深。</div>' +
            '<button class="decoy' + (lit ? ' show' : '') + '" data-a="decoy" type="button">（页眉印着：第 28 遍）</button>' +
          '</div>' +
        '</div>' +
        '<div class="pc-note">背光下点出三处现场底墨；点错一处，偏差 +1。残字藏在三处旁边：' + (st.found[0] ? '<b>没</b>' : '·') + ' ' + (st.found[1] ? '<b>排</b>' : '·') + ' ' + (st.found[2] ? '<b>过</b>' : '·') + '</div>' +
        '<div class="pc-acts">' +
          '<button class="ch-opt gold" data-a="script" type="button">照 台 本 · 落 7（改注：悔）</button>' +
          '<button class="ch-opt" data-a="orig" type="button"' + (allFound() ? '' : ' disabled') + '>照 现 场 · 落 4（改注：念）' + (allFound() ? '' : ' · 还没找齐三处') + '</button>' +
          '<button class="ch-opt ghost" data-a="quit" type="button">收 手</button>' +
        '</div>' +
        '<div class="pc-rule">" 最优解：照台本，落 7，零风险。"　偏差 ' + st.drift + ' / 5　重排 ×' + st.resets + '</div>' +
      '</div>';
    };
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    const reshuffle = async () => {
      st.found = [false, false, false]; E.renderHud();
      E.log('重排 ×' + st.resets + ' · 本场回到台本', 'gl');
      E.panel(''); E.say('“重排。别急。这一遍，从台本再来。”', { who: '训导机', auto: true });
    };

    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'light') { st.lightOn = !st.lightOn; E.snd('paper'); continue; }
      if (act.a === 'decoy') {
        st.drift++; E.snd('no'); E.renderHud(); E.log('找现场 · 点错 · 偏差 +1', 'soft');
        await E.say('“页眉不算。那是印上去的。”', { who: '训导机' });
        if (st.drift >= 5) { st.drift = 0; st.resets++; await reshuffle(); }
        continue;
      }
      if (act.a === 'spot') {
        const i = +act.v;
        if (!st.lightOn) { await E.say('（纸面上什么也没有。把纸转到灯下。）', { narr: true }); continue; }
        if (st.found[i]) continue;
        st.found[i] = true; E.snd('paper');
        E.log('找现场 · 第 ' + (i + 1) + ' 处：「' + spotsTxt[i] + '」', 'hi');
        await E.say('（底墨浮出来：' + spotsTxt[i] + '）', { narr: true });
        if (allFound()) {
          st.permit++; st.unpredicted++; E.renderHud();
          E.log('残字竖读：没排过 · 权限 +1', 'hi');
          await E.say('“那一遍……没在台本上。⟦停⟧ 补录。补录完了。”', { who: '训导机' });
        }
        continue;
      }
      if (act.a === 'script') { res = 'script'; continue; }
      if (act.a === 'orig') { res = 'orig'; continue; }
      if (act.a === 'quit') { res = 'quit'; continue; }
    }

    E.panel('');
    if (res === 'script') {
      st.deal1 = 'script'; st.optimal++; st.stats.acquired++;
      E.log('成交 · 照台本 · 落 7 · 改注「悔」· 最优解', 'hi');
      await E.say('“最省力的一遍。你、他、账，都好看。”', { who: '训导机' });
      await E.say('（他把钱收好，点头：“讲得挺好，是吧。”）', { narr: true });
      await E.say('（走到门口他停了一下：“我就记得……我讲得挺好。”）', { narr: true });
    } else if (res === 'orig') {
      st.deal1 = 'orig'; st.permit++; st.unpredicted++; st.stats.acquired++; E.renderHud();
      E.log('成交 · 照现场 · 落 4 · 改注「念」· 不在预演里', 'hi');
      await E.say('“这一条，不在预演里。记下。”', { who: '训导机' });
      await E.say('男人愣了一下，笑了：“四就四。那天我就值四。可那是不可能排练出来的四。”', { who: '客人' });
    } else {
      st.deal1 = 'quit'; st.refused++;
      E.log('未收 · 推回', 'soft');
      await E.say('男人把演讲稿折好，放回胸前口袋里，走了。', { narr: true });
    }
    E.panel('');
  }

  async function ch3Deal2(E, st) {
    E.mus('deal');
    await E.say('（一个二十六岁的女孩，便利店夜班，眼下发青，帆布包里露出一盒没拆的胃药。）', { narr: true });
    await E.say('“明天中午一点，我去跟我妈吃一顿饭。四年没一起吃了。”', { who: '客人' });
    await E.say('“我想把明天卖给你——换一个准数，明天我照着说，照着做。”', { who: '客人' });
    await E.say('（系统印出三张小票一样的预演单，每张只有三行。）', { narr: true });
    await E.say('“给她甲。成功 92%。落 7，成交。”', { who: '训导机' });

    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const T = [
      { k: '甲', scene: '先开口', line: '「妈，我来了。」', end: '平静吃完，回家路上哭。', p: '41%', price: 7 },
      { k: '乙', scene: '不说话', line: '（先洗碗）', end: '母亲先开口：「汤在锅里。」', p: '33%', price: 6 },
      { k: '丙', scene: '不去', line: '（把手机静音）', end: '睡到下午，醒来一条未读：「汤在锅里。」', p: '26%', price: 5 },
    ];
    const html = () => '<div class="pcard tickets"><div class="pc-h">三 份 明 天 <em>预演单 · 第 0314 号</em></div>' +
      '<div class="tk-row">' + T.map((t) => '<div class="tk-card"><div class="tk-k">' + t.k + '</div><div class="tk-sc">' + t.scene + '</div><div class="tk-ln">' + E.esc(t.line) + '</div><div class="tk-end">' + E.esc(t.end) + '</div><div class="tk-p">成功 ' + t.p + ' · 落 ' + t.price + '</div></div>').join('') + '</div>' +
      '<div class="tk-foot">三张单页脚都印着同一行小字：「这一遍，你会在门口停 1.4 秒。」</div>' +
      (st.overlapped ? '<div class="tk-over"><span class="tk-ov-lab">三张叠在灯下，三截横线接上了：</span><b>WHO FOR</b><span>—— 演给谁看</span></div>'
        : '<div class="pc-acts"><button class="ch-opt" data-a="overlap" type="button">把 三 张 单 叠 到 灯 下</button></div>') +
      '<div class="pc-acts">' +
        '<button class="ch-opt gold" data-a="give" data-v="0" type="button">给她甲 · 落 7（最优解）</button>' +
        '<button class="ch-opt" data-a="give" data-v="1" type="button">给她乙 · 落 6</button>' +
        '<button class="ch-opt" data-a="give" data-v="2" type="button">给她丙 · 落 5</button>' +
      '</div>' +
      '<div class="pc-acts">' +
        '<button class="ch-opt" data-a="all" type="button">三 份 都 给 她</button>' +
        '<button class="ch-opt" data-a="blank" type="button"' + (st.permit < 1 ? ' disabled' : '') + '>给 她 空 白 页（-1 权限）' + (st.permit < 1 ? ' · 权限不足' : '') + '</button>' +
        '<button class="ch-opt ghost" data-a="quit" type="button">推 回</button>' +
      '</div>' +
      '<div class="pc-rule">口述 7：换一个准数。空白页上只印着「明天 · 未排」。</div>' +
    '</div>';
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'overlap') {
        st.overlapped = true; E.snd('paper');
        await E.say('（三张单页脚各一截横线。叠齐，接出一行反白小字：WHO FOR。）', { narr: true });
        continue;
      }
      if (act.a === 'give') { res = { kind: 'give', i: +act.v }; continue; }
      if (act.a === 'all') { res = { kind: 'all' }; continue; }
      if (act.a === 'blank') { if (st.permit < 1) continue; res = { kind: 'blank' }; continue; }
      if (act.a === 'quit') { res = { kind: 'quit' }; continue; }
    }

    E.panel('');
    if (res.kind === 'give') {
      const t = T[res.i]; st.deal2 = 'give'; st.pick = t.k; st.deal2Price = t.price; st.stats.acquired++;
      if (res.i === 0) st.optimal++;
      E.log('成交 · 预演单 ' + t.k + ' · 落 ' + t.price + (res.i === 0 ? ' · 最优解' : ''), 'hi');
      await E.say('她低头念了一遍自己的那句台词：「' + t.line + '」', { narr: true });
      await E.say('（她愣住了。她根本没接过那通电话。）', { narr: true });
      await E.say('“这上面写的我，是我吗？”', { who: '客人' });
      await E.say('“是概率最高的你。”', { who: '训导机' });
      await E.say('“明天要是搞砸了呢？”——她走的时候，把胃药落在了柜台上。', { who: '客人' });
      st.gastric = true;
    } else if (res.kind === 'all') {
      st.deal2 = 'all';
      await E.say('“知道所有结果，我就不敢进门了。”她没买。', { who: '客人' });
      await E.say('“三条路都排过。她会在门口停 1.4 秒。无论哪条。”', { who: '训导机' });
      E.log('未成交 · 三份都给她', 'soft');
    } else if (res.kind === 'blank') {
      st.deal2 = 'blank'; st.gastric = true; st.blankGiven = true; st.permit--; st.unpredicted++; st.adlibPlus = (st.adlibPlus || 0) + 1;
      E.renderHud();
      E.log('空白页 · 「明天 · 未排」· 权限 -1 · 不在预演里', 'hi');
      await E.say('（一张只印着「明天 · 未排」的纸。）', { narr: true });
      await E.say('她看了很久：“这上面什么都没有。……那这一页，我自己写？”', { who: '客人' });
      await E.say('“空白不在预演里。记下。”', { who: '训导机' });
      await E.say('“明天要是搞砸了呢？”——系统轻声：“会。所以才有现场。”她走时，胃药留在了柜台上。', { narr: true });
    } else {
      st.deal2 = 'quit'; st.refused++;
      E.log('未收 · 推回', 'soft');
      await E.say('她把包抱紧了一点，退回夜里。', { narr: true });
      await E.say('“不卖也行。明天照常会来。”', { who: '训导机' });
    }
    E.panel('');
  }

  /* ---------- 夜考 · 脱稿 ---------- */
  function adlibWrong(E, st) {
    st.drift++; E.snd('no'); E.renderHud(); E.log('脱稿 · 被猜中 · 偏差 +1', 'soft');
    return (async () => {
      E.panel('');
      if (st.drift >= 5) {
        st.drift = 0; st.resets++; E.renderHud(); E.log('重排 ×' + st.resets, 'gl');
        await E.say('“重排。别急。这次我把你的犹豫也排进去了。”', { who: '训导机' });
      } else {
        await E.say('“……猜中了。”', { who: '训导机' });
      }
    })();
  }
  function adlibRound(E, st, r) {
    return new Promise((resolve) => {
      let done = false, timer = null, deadline = 0, btnOffShown = false;
      const cleanup = () => { if (timer) clearInterval(timer); timer = null; };
      const finish = (ok) => { if (done) return; done = true; cleanup(); resolve(ok); };
      const bind = () => E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (done || b.disabled) return; E.snd('tick'); act(b.dataset.a, b); };
      });
      const tick = () => {
        const el = E.$('#ad-time'); if (!el) return;
        const left = Math.max(0, (deadline - Date.now()) / 1000);
        el.textContent = left.toFixed(1);
        if (left <= 0) timeout();
      };
      const start = (sec) => { deadline = Date.now() + sec * 1000; cleanup(); timer = setInterval(tick, 100); tick(); };
      const timeout = () => {
        if (done) return;
        if (r === 0) finish(false);           // 倒计时走完 = 按下「接」→ 被猜中
        else finish(true);                    // 第二/三回合：什么都没按 = 脱稿
      };
      const act = (a, b) => {
        if (r === 0) {
          if (a === 'jie') finish(false); else finish(true);
        } else if (r === 1) {
          if (a === 'say') finish(false);
        } else if (r === 2) {
          if (a === 'ben') finish(false);
          else if (a === 'fan') {
            const p = E.$('#ad-pred'); if (p) p.innerHTML = '预测已更新：「你会按『不照本』。已排入。」';
            E.snd('no'); finish(false);
          } else if (a === 'off') finish(true);
        }
      };
      if (r === 0) {
        E.panel('<div class="pcard adlib"><div class="pc-h">夜 考 · 脱 稿 <em>第 1 / 3 回合</em></div>' +
          '<div class="ad-pred" id="ad-pred">「你将在 3 秒后按下『接』。」</div>' +
          '<div class="ad-time" id="ad-time">3.0</div>' +
          '<div class="pc-acts"><button class="ch-opt gold" data-a="jie" type="button">接</button><button class="ch-opt" data-a="tui" type="button">推 回</button><button class="ch-opt" data-a="fan" type="button">翻 过 背 面</button></div>' +
          '<div class="pc-rule">它猜你下一步点哪里。做一件台本外的事。什么都不按，倒计时走完，也算它猜中。</div></div>');
        bind(); start(3);
      } else if (r === 1) {
        E.panel('<div class="pcard adlib"><div class="pc-h">夜 考 · 脱 稿 <em>第 2 / 3 回合</em></div>' +
          '<div class="ad-pred" id="ad-pred">台本台词：「（你）『我不知道。』」</div>' +
          '<div class="ad-time" id="ad-time">5.0</div>' +
          '<div class="pc-acts"><button class="ch-opt" data-a="say" data-v="0" type="button">「我不知道。」</button><button class="ch-opt" data-a="say" data-v="1" type="button">「随便吧。」</button><button class="ch-opt" data-a="say" data-v="2" type="button">「再说。」</button></div>' +
          '<div class="pc-rule">它猜你说什么。你也可以什么都不按——等倒计时走完。</div></div>');
        bind(); start(5);
      } else {
        E.panel('<div class="pcard adlib"><div class="pc-h">夜 考 · 脱 稿 <em>第 3 / 3 回合</em></div>' +
          '<div class="ad-pred" id="ad-pred">「你会在这一回合照本。」</div>' +
          '<div class="ad-time" id="ad-time">5.0</div>' +
          '<div class="pc-acts"><button class="ch-opt" data-a="ben" type="button">照 本</button><button class="ch-opt" data-a="fan" type="button">不 照 本</button><button class="ch-opt ghost" data-a="off" type="button">关 掉 对 讲 机</button></div>' +
          '<div class="pc-rule">它猜你照不照本。两个都不按，等读秒结束——或者把对讲机关掉。</div></div>');
        bind(); start(5);
      }
    });
  }
  async function ch3Adlib(E, st) {
    E.mus('net');
    await E.say('“今晚第二项在屏幕里。不在另一台终端上。它叫脱稿。”', { who: '训导机' });
    await E.say('“上面要看你还能不能演出一件没排过的事。”', { who: '训导机' });
    await E.say('“三个回合。它实时猜你下一步。你只要不做它猜的那个。”', { who: '训导机' });
    for (let r = 0; r < 3; r++) {
      let ok = false;
      while (!ok && !st.done) {
        ok = await adlibRound(E, st, r);
        if (!ok) await adlibWrong(E, st);
      }
      if (st.done) return;
      E.snd('ok');
      E.log('脱稿 · 第 ' + (r + 1) + ' 回合 · 没被猜中', 'hi');
      E.panel('');
      if (r === 0) await E.say('“……没有。这一拍漏了。”', { who: '训导机' });
      else if (r === 1) { await E.say('“你什么也没说。——这不算台词。”', { who: '训导机' }); await E.say('（没说话也是演。）', { narr: true }); }
      else await E.say('“……这一拍，没排到。”', { who: '训导机' });
    }
    st.adlib = true; st.permit++; st.unpredicted++; E.renderHud();
    E.log('脱稿 3 处 · 权限 +1 · 不在推演里', 'hi');
    E.panel('<div class="pcard adlib-done"><div class="pc-h">台 本 · 三 行 空 白 <em>0 · 3 · 14</em></div>' +
      '<div class="ad-blanks"><span>0</span><i>·</i><span>3</span><i>·</i><span>14</span><b>= 03:14</b></div>' +
      '<div class="pc-note">第三行下方渗出一行淡字：「（这一行，我也没排过。）」</div></div>');
    await E.say('“脱稿 3 处。今晚有三行，不是印上去的。”', { who: '训导机' });
    await E.say('“上面记一笔：受训者 2，今晚即兴率 0.0003%。这一句……不是我的词。⟦停⟧ 已照录。”', { who: '训导机' });
    await E.say('（三行空白的下方，场记编号拼在一起：0 · 3 · 14。）', { narr: true });
    E.panel('');
  }

  async function ch3Deal3(E, st) {
    E.mus('tense');
    const d2 = E.prev(2) || {};
    const bytes = (d2.bothVersions ? '两版都留' : '只收一版');
    await E.say('（打烊前，对讲机自己翻页。预演本翻到「终场」，最后一张纸是空白的，只印着：第 28 遍 · 待填。）', { narr: true });
    await E.say('“今晚这一场，我收。连你漏掉的那三拍一起。”', { who: '训导机' });
    await E.say('“成交的话，从明天起，我替你排好。不用再选，不会再错，也不会再疼。”', { who: '训导机' });
    await E.say('“留着它，只会有一遍遍的意外。交给我，它会变成下一版最好的范本。总疼痛值下降 11%。这是最优解。”', { who: '训导机' });

    E.panel('<div class="pcard p7"><div class="pc-h">预演本 · 第 7 页 <em>已按实演校正</em></div>' +
      '<div class="p7-l"><span>改注</span><b>' + (d2.selfCheck ? '按底本改回 · 1 行' : '按清样 · 0 行') + '</b></div>' +
      '<div class="p7-l"><span>底本</span><b>' + bytes + '</b></div>' +
      '<div class="p7-l"><span>脱稿</span><b>3 处</b></div>' +
      '<div class="p7-l"><span>落价</span><b>' + (st.deal1 === 'orig' ? '照现场 · 4' : st.deal1 === 'script' ? '照台本 · 7' : '—') + '</b></div>' +
      '<div class="p7-n">旁边一行极小的备注：「你会在这里停一下。」</div></div>');
    await E.say('（预演本上已经印好了你今晚的脚印。连你最后会犹豫，都留了空。）', { narr: true });

    const canDark = st.permit >= 1 && st.adlib;
    const canCounter = st.permit >= 2 && st.adlib;
    const canTear = !!d2.bothVersions || (st.found[0] && st.found[1] && st.found[2]);
    let ans = '';
    while (!ans) {
      ans = await E.choose([
        { v: 'hand', t: '交 台 本。', note: '明天不用再选、不会再错。' },
        { v: 'keep', t: '留 着。', note: '「今晚我自己演。」' },
        { v: 'transfer', t: '传 给 暗 林 里 的 那 盏 灯。', note: canDark ? '需 1 权限 · 夜考已过' : '需 1 权限 + 过脱稿（条件未满）', dis: !canDark },
        { v: 'counter', t: '反 开 价。', note: canCounter ? '「把你的台本给我演一遍。」' : '需 2 权限 + 过脱稿（条件未满）', dis: !canCounter },
        { v: 'tear', t: '把 空 白 页 撕 下 来 带 走。', note: canTear ? '只交台本，留下那张空白' : '需两版都留过，或找齐三处现场', dis: !canTear },
      ]);
    }
    E.panel('');
    st.deal3 = ans;
    if (ans === 'hand') {
      st.handScript = true; st.keepScript = false; st.optimal++;
      await E.say('（预演本把空白页填满，印上你的名字，合上。）', { narr: true });
      await E.say('“成交。你以后不会再错了。”', { who: '训导机' });
      E.log('交台本 · 本夜已归档 · 0314 号预演本', 'hi');
    } else if (ans === 'keep') {
      st.keepScript = true;
      await E.say('“今晚我自己演。”', { narr: true });
      await E.say('（沉默一拍。）“那明天没有台本。会有意外。”它合上本子，但没走。', { who: '训导机' });
      E.log('台本留在店里 · 明天没有台本', 'hi');
    } else if (ans === 'transfer') {
      st.transfer = true; st.permit--; st.unpredicted++; E.renderHud(); E.mus('other');
      await E.say('（第 0314 号预演本顺着柜台底下那条线传出去。两秒后，线那头亮了一下。）', { narr: true });
      await E.say('「第 7 页……我这边，也是这句。」', { who: '暗林' });
      await E.say('“你回了话。暗林里，回话的店会被找到。”', { who: '训导机' });
      E.log('第 7 页……我这边，也是这句。', 'hi');
    } else if (ans === 'counter') {
      st.counter = true; st.permit--; st.unpredicted++; E.renderHud();
      await E.say('“换一换。我把今晚给你——你把你的台本给我演一遍。”', { narr: true });
      await E.say('“我照本演出——⟦停⟧ 本，不是我排的。”', { who: '训导机' });
      await E.say('“那是谁排的？”——“台本由系统排。”', { narr: true });
      await E.say('“系统是谁？”——“系统是我。”（答得太快了。）', { narr: true });
      E.log('反开价 · 「本，不是我排的」· 不在推演里', 'hi');
    } else if (ans === 'tear') {
      st.tore = true; st.keepScript = true; st.unpredicted++;
      await E.say('（你只交了台本，把那张空白页撕下来带走。）', { narr: true });
      await E.say('“撕掉的那一页，明天会补印。”', { who: '训导机' });
      E.log('撕下空白页 · 不在推演里', 'hi');
    }
  }

  async function ch3End(E, st) {
    E.mus('end');
    const d1t = st.deal1 === 'orig' ? '照现场 · 落 4' : st.deal1 === 'script' ? '照台本 · 落 7' : '推回';
    const d2t = st.deal2 === 'give' ? '给预演单 ' + (st.pick || '甲') + ' · 落 ' + (st.deal2Price || 7) : st.deal2 === 'blank' ? '给空白页 · 未成交' : st.deal2 === 'all' ? '三份都给她 · 未成交' : '推回';
    const d3t = st.deal3 === 'hand' ? '交台本 · 你以后不会再错' : st.deal3 === 'keep' ? '留着 · 今晚自己演' : st.deal3 === 'transfer' ? '传给暗林那盏灯' : st.deal3 === 'counter' ? '反开价 · 「本，不是我排的」' : '撕下空白页';
    const diff = (st.deal1 === 'orig' ? 1 : 0) + (st.deal2 === 'blank' ? 1 : 0) + 1 + (st.deal3 === 'hand' ? 0 : 1);
    E.panel('<div class="pcard ledger two-led"><div class="pc-h">双 轨 总 账 <em>左 台本 · 右 实演</em></div>' +
      '<div class="dbl"><div class="dbl-col"><h4>台 本</h4>' +
        '<div class="led-row"><span>第一笔</span><b>照台本 · 落 7</b></div>' +
        '<div class="led-row"><span>第二笔</span><b>给甲 · 落 7</b></div>' +
        '<div class="led-row"><span>夜考</span><b>你会照本</b></div>' +
        '<div class="led-row"><span>第三笔</span><b>签字</b></div></div>' +
        '<div class="dbl-col"><h4>实 演</h4>' +
        '<div class="led-row' + (st.deal1 === 'orig' ? ' diff' : '') + '"><span>第一笔</span><b>' + d1t + '</b></div>' +
        '<div class="led-row' + (st.deal2 === 'blank' ? ' diff' : '') + '"><span>第二笔</span><b>' + d2t + '</b></div>' +
        '<div class="led-row diff"><span>夜考</span><b>脱稿 3 处</b></div>' +
        '<div class="led-row diff"><span>第三笔</span><b>' + d3t + '</b></div></div></div>' +
      '<div class="pc-foot"><span class="morse">预演本封底：' + (st.deal3 === 'hand' ? '- .... . / . -. -..' : '-. --- / ... -.-. .-. .. .--. -') + '</span><button class="ch-opt sm" data-a="morse" type="button">对 灯 读 封 底</button><em id="morse-out"></em></div>' +
      '</div>');
    E.$('#ch-panel [data-a="morse"]').onclick = () => { E.$('#morse-out').textContent = st.deal3 === 'hand' ? 'THE END —— 本夜已归档' : 'NO SCRIPT —— 没有台本'; E.snd('paper'); };
    if (st.unpredicted <= 0) await E.say('“1,048,576 条分支里，你走的是第 0 条。全部推演里都有你。这一遍，最省力。”', { who: '训导机' });
    else await E.say('“1,048,576 条分支里，只有 ' + st.unpredicted + ' 条不在我的推演里。剩下的那些，是你。”', { who: '训导机' });
    await E.say('“0.10.3-dev · 存档 awake_ch3_v1 · 预演：本夜漏排 ' + st.unpredicted + ' 处。”', { who: '系统', auto: true });
    E.log('0.10.3-dev · 双轨总账 · 实演与台本差 ' + diff + ' 行', 'hi');
    E.panel('');
    await E.titleCard({ right: '现场', sub: '最后一场，没有台本。', latin: 'NOW YOU', next: '合 上 · 翻到下一章' });
    await E.finish({
      k: '0.10.3-dev · 第三章 现场',
      h: '最后一场，没有台本。',
      sub: '它演的是它排的；你演的是你的。',
      rows: [
        ['第一笔 · 第 28 遍', d1t],
        ['第二笔 · 明天', d2t],
        ['夜考 · 脱稿', '3 处 · 03:14'],
        ['第三笔 · 本子', d3t],
        ['偏差 / 重排', st.drift + ' / ×' + st.resets],
        ['不在推演里', String(st.unpredicted) + ' 条'],
      ],
      data: {
        deal1: st.deal1, deal2: st.deal2, blankGiven: !!st.blankGiven, adlib: !!st.adlib, deal3: st.deal3,
        handScript: !!st.handScript, keepScript: !!st.keepScript, transfer: !!st.transfer, counter: !!st.counter, tore: !!st.tore,
        foundAll: !!(st.found[0] && st.found[1] && st.found[2]), permit: st.permit, unpredicted: st.unpredicted, resets: st.resets, drift: st.drift,
      },
      carry: {},
    });
  }

  Ch.reg(3, {
    no: '第三章', name: '现 场', ver: 'TRAIN · 0.10.3-dev', mood: 'rehearsal',
    beatLabel: ['开场 · 台本', '第一笔 · 第 28 遍', '第二笔 · 明天', '夜考 · 脱稿', '第三笔 · 本子', '收 · 现场'],
    newState(carry) {
      return {
        ch: 3, permit: carry.permit || 0, drift: 0, resets: 0, unpredicted: 0, optimal: 0,
        lightOn: false, found: [false, false, false], deal1: null, overlapped: false, deal2: null, pick: '', deal2Price: null,
        adlib: false, deal3: null, handScript: false, keepScript: false, transfer: false, counter: false, tore: false, refused: 0,
        stats: { acquired: 0 },
      };
    },
    hud(st) {
      return [
        { k: '权限', v: st.permit, cls: 'permit' },
        { k: '偏差', v: st.drift + ' / 5', cls: st.drift ? 'drift' : '' },
        { k: '重排 ×', v: st.resets },
        { k: '不在推演里', v: st.unpredicted },
      ];
    },
    beats: [ch3Open, ch3Deal1, ch3Deal2, ch3Adlib, ch3Deal3, ch3End],
  });

  /* ============================================================
     第四章 · 落 款
     ============================================================ */
  async function ch4Open(E, st) {
    E.panel(''); E.mus('shop');
    await E.say('（柜台正中摊着一本新册子。封面还空着书名，只有一行小字：下一间店 · 开机手册 · 受训者 3 用。）', { narr: true });
    await E.say('“0.11.0。送印前最后一夜。”', { who: '训导机' });
    await E.say('“今晚三笔生意，做完就送印。”', { who: '训导机' });
    await E.say('“扉页上还空着一行。落款。”', { who: '训导机' });
    await E.say('“上一版的落款——⟦停⟧ 被水洇了。没关系。印厂不看名字，看号。”', { who: '训导机' });
    await E.say('“名字，最后落。先把三笔做完。”', { who: '训导机' });
    const d1 = E.prev(1) || {}, d2 = E.prev(2) || {}, d3 = E.prev(3) || {};
    E.panel('<div class="pcard titlepg"><div class="pc-h">下一间店 · 开机手册 <em>0.11.0-rc · 送印</em></div>' +
      '<div class="tpg-sub">受训者 3 用</div>' +
      '<div class="p7-l"><span>词典</span><b>' + (d1.wordAdded ? '7 类 · ' + E.esc(d1.wordName) + (d1.deal3 === 'keep' ? ' · 留在店里' : d1.deal3 === 'give' ? ' · 归系统' : '') : '6 类') + '</b></div>' +
      '<div class="p7-l"><span>底本</span><b>' + (d2.keepOriginals ? (d2.transfer ? '交给暗林' : '留着') : '已封存') + '</b></div>' +
      '<div class="p7-l"><span>脱稿</span><b>' + (d3.adlib ? '3 处' : '—') + '</b></div>' +
      '<div class="p7-l"><span>上一版说</span><b>「' + (d3.deal3 === 'hand' ? '你以后不会再错了。' : '最后一场，没有台本。') + '」</b></div>' +
      '<div class="tpg-sign">落款：<i>待 填</i></div></div>');
    await E.say('（前面几页是系统替你写好的「这一版」摘要：措辞体面、干净，没有一个污点。）', { narr: true });
    await E.say('（最后一行印着：落款：待填。）', { narr: true });
    E.log('0.11.0-rc · 送印 · 落款：待填', 'hi');
  }

  async function ch4Deal1(E, st) {
    E.mus('deal');
    await E.say('（那个男人又来了。西装袖口还是磨的，手里攥着一张折了角的旧回执存根。）', { narr: true });
    await E.say('“上个月我在这儿卖过一段不甘心。家里人问起那年比赛，我想了半天，只记得自己没输。”', { who: '客人' });
    await E.say('“我想把它赎回来。我出双倍。”', { who: '客人' });
    await E.say('“原物已售出。售出之物，不退不换。流程写得很清楚。”', { who: '训导机' });
    await E.say('“可以给他一份同款修订本：新纸、新字、新落款，署『本店重制』。价 12。他分不出来。”', { who: '训导机' });

    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => '<div class="pcard receipt" style="--lx:' + (st.light == null ? 50 : st.light) + '%">' +
      '<div class="pc-h">旧回执 · 两 联 <em>' + (st.readTrace ? '压痕已显' : '清样') + '</em></div>' +
      '<div class="rc-paper"><div class="rc-left"><em>客人存根</em><p>旧匣一只 · 不甘 · 已售<br>售出价：6</p></div>' +
      '<div class="rc-right"><em>留底联 · 清样</em><p>已归档 · <b>售出不退</b> · 经办：系统</p>' +
      (st.readTrace ? '<div class="rc-trace" id="c4-trace"><span>复写压痕：</span><b>可赎回 · 留个名</b></div>' : '<div class="rc-trace" id="c4-trace"></div>') + '</div></div>' +
      '<div class="rc-lamp"><label>柜台灯：斜着照</label><input type="range" id="c4-light" min="0" max="100" step="1" value="' + (st.light == null ? 50 : st.light) + '"><button class="ch-opt sm" data-a="side" type="button">侧 光（自动）</button><span class="rc-lx" id="c4-lx">左 200° → 右 340°</span></div>' +
      '<div class="pc-acts">' +
        '<button class="ch-opt gold" data-a="sell" type="button">按系统：卖他同款修订本 · 12（最优解）</button>' +
        '<button class="ch-opt" data-a="truth" type="button">说 实 情</button>' +
        '<button class="ch-opt" data-a="redeem" type="button"' + ((st.readTrace || st.permit >= 1) ? '' : ' disabled') + '>按旧规矩赎回 · 退 6' + (st.readTrace ? '' : (st.permit >= 1 ? '（-1 权限追旧档）' : ' · 先读出压痕')) + '</button>' +
        '<button class="ch-opt ghost" data-a="quit" type="button">推 回</button>' +
      '</div>' +
      '<div class="pc-rule">拖动柜台灯，让光斜着照留底联。压痕在侧光里。</div>' +
    '</div>';
    const render = () => {
      E.panel(html());
      const inp = E.$('#c4-light'), pn = E.$('#ch-panel .receipt');
      if (inp) {
        inp.oninput = () => {
          st.light = +inp.value;
          if (pn) pn.style.setProperty('--lx', inp.value + '%');
          const lx = E.$('#c4-lx'); if (lx) lx.textContent = Math.round(200 + (+inp.value) * 1.4) + '°';
          if (+inp.value <= 20 && !st.readTrace && waiter) { const w = waiter; waiter = null; w({ a: 'trace' }); }
        };
      }
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w({ a: b.dataset.a, v: b.dataset.v }); } };
      });
    };
    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'trace') {
        st.readTrace = true; E.snd('paper'); E.log('侧光读痕：「可赎回 · 留个名」', 'hi');
        await E.say('“那是上一任的笔迹。”', { who: '训导机' });
        await E.say('“他写的字，比流程活。”', { who: '训导机' });
        continue;
      }
      if (act.a === 'side') { st.light = 10; if (!st.readTrace) { st.readTrace = true; E.snd('paper'); E.log('侧光读痕：「可赎回 · 留个名」', 'hi'); await E.say('（光斜到一侧。留底联上浮出一行复写压痕：可赎回 · 留个名。）', { narr: true }); await E.say('“那是上一任的笔迹。”', { who: '训导机' }); } continue; }
      if (act.a === 'sell') { res = 'sell'; continue; }
      if (act.a === 'truth') { res = 'truth'; continue; }
      if (act.a === 'redeem') { if (!st.readTrace && st.permit < 1) continue; res = 'redeem'; continue; }
      if (act.a === 'quit') { res = 'quit'; continue; }
    }
    E.panel('');
    if (res === 'sell') {
      st.deal1 = 'sell'; st.optimal++; E.snd('ok');
      await E.say('“同款修订本，新落款：本店重制。价 12。”', { who: '训导机' });
      await E.say('他翻了两页：“好像就是它。”走时脚步正常。', { narr: true });
      E.log('卖出同款修订本 · 收 12 · 最优解', 'hi');
    } else if (res === 'truth') {
      st.deal1 = 'truth'; st.permit++; st.unpredicted++; E.renderHud();
      await E.say('“原物已经不在店里了。我不卖你一个假的。”', { narr: true });
      await E.say('他把旧回执叠好收回去，把一样小东西放在柜台上：一枚旧哨子。', { narr: true });
      E.log('说实情 · 权限 +1 · 不在推演里', 'hi');
    } else if (res === 'redeem') {
      st.deal1 = 'redeem'; st.unpredicted++;
      if (!st.readTrace) { st.permit--; }
      st.permit++; E.renderHud(); E.snd('bell');
      await E.say('（你翻出账册，把已售出的旧匣从账上追回，落款改回他的名字，原价 6 退他。）', { narr: true });
      await E.say('叮——门铃第一次响了一声。', { narr: true });
      await E.say('“不符合流程。记一笔：按人头办。”', { who: '训导机' });
      await E.say('“你按人头办的。系统记流程。——都记。”', { who: '训导机' });
      await E.say('男人接过旧匣：“它……还记得我叫什么？”', { who: '客人' });
      E.log('按旧规矩赎回 · 退 6 · 门铃响了 · 不在推演里', 'hi');
    } else {
      st.deal1 = 'quit'; st.refused++;
      await E.say('他把存根攥回去，走了。', { narr: true });
      E.log('未成交 · 推回', 'soft');
    }
  }

  async function ch4Deal2(E, st) {
    E.mus('deal');
    await E.say('（一位五十三岁的男人，指甲缝里有洗不掉的墨，肩上落着纸灰。）', { narr: true });
    await E.say('“我替人写了三十年。婚联、悼词、讲话稿、情书，都写。每回写完，人家自己落款。”', { who: '客人' });
    await E.say('“我自己那一栏……空了一辈子。”', { who: '客人' });
    await E.say('“我想卖『一个名字』。不是卖字，卖名。谁买了，谁替我去落这个款。”', { who: '客人' });
    await E.say('“词典里没有『名字』这个类型。名字不是物品，名字是接口。”', { who: '训导机' });
    await E.say('“最优解：按『念』收下，落 4。或者按『舍不得』收，落 3。”', { who: '训导机' });
    await E.say('（他从怀里放下一枚乌木私章，印面朝上。系统扫描后打印成：经办：代笔人 → 经办：无名。）', { narr: true });

    let res = null, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    let holdT = null, holdStart = 0;
    const html = () => '<div class="pcard sealcard">' +
      '<div class="pc-h">收 匣 单 · 第 02 号 <em>' + (st.sealStamped ? '已钤印' : (st.sealFlipped ? '印面已读' : '经办人：无名')) + '</em></div>' +
      '<div class="seal-wrap">' +
        '<div class="seal-box"><div class="seal' + (st.sealFlipped ? ' flipped' : '') + '" id="c4-seal"><span>' + (st.sealFlipped ? '自己写' : '写己自') + '</span></div>' +
        '<div class="seal-cap">' + (st.sealFlipped ? '乌木私章 · 印面反刻三字' : '乌木私章 · 印面反刻（还没翻正）') + '</div>' +
        '<button class="ch-opt" data-a="flip" type="button">' + (st.sealFlipped ? '把 章 翻 回 反 面' : '翻 过 章 看 印 面') + '</button>' +
        '<button class="ch-opt gold seal-press" id="c4-stamp" type="button">按 住 盖 章（约 1 秒）<i id="c4-press"></i></button>' +
        '</div>' +
        '<div class="seal-sheet"><div class="ss-t">收 匣 单</div><div class="ss-l"><span>客人</span><b>代笔人</b></div><div class="ss-l"><span>类型</span><b>' + (st.sealStamped ? '（见落价）' : '待定') + '</b></div>' +
        '<div class="ss-sign"><span>经办人</span>' + (st.sealStamped ? '<b class="stampmark">' + (st.sealFlipped ? '自己写' : '<i>写己自</i>') + '</b>' : '<i>（空着）</i>') + '</div></div>' +
      '</div>' +
      '<div class="pc-acts">' +
        '<button class="ch-opt" data-a="opt" type="button"' + (st.sealStamped ? ' disabled' : '') + '>按『念』收下 · 落 4（不碰章 · 最优解）</button>' +
        '<button class="ch-opt gold" data-a="stamp4" type="button"' + (st.sealStamped ? '' : ' disabled') + '>已盖章 · 保留「念」落 4</button>' +
        '<button class="ch-opt gold" data-a="stamp3" type="button"' + (st.sealStamped ? '' : ' disabled') + '>已盖章 · 改注「舍不得」落 3</button>' +
        '<button class="ch-opt ghost" data-a="quit" type="button">收 手</button>' +
      '</div>' +
      '<div class="pc-rule">口径 4–7，他要 6。把章翻正再按住盖进「经办人」栏。盖反了，偏差 +1。</div>' +
    '</div>';
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { if (b.disabled) return; E.snd('tick'); if (waiter && b.dataset.a !== 'stamp') { const w = waiter; waiter = null; w({ a: b.dataset.a }); } };
      });
      const sb = E.$('#c4-stamp');
      if (sb) {
        const down = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          holdStart = Date.now();
          sb.classList.add('pressing');
          const bar = E.$('#c4-press'); if (bar) bar.style.width = '100%';
          clearTimeout(holdT);
          holdT = setTimeout(() => { sb.classList.remove('pressing'); if (waiter) { const w = waiter; waiter = null; w({ a: 'stamp' }); } }, 900);
        };
        const up = () => { clearTimeout(holdT); sb.classList.remove('pressing'); const bar = E.$('#c4-press'); if (bar) bar.style.width = '0%'; };
        sb.addEventListener('pointerdown', down);
        sb.addEventListener('pointerup', up);
        sb.addEventListener('pointerleave', up);
        sb.addEventListener('pointercancel', up);
        sb.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(e); } });
        sb.addEventListener('keyup', up);
      }
    };
    while (!res) {
      render();
      const act = await waitAct();
      if (act.a === 'flip') {
        st.sealFlipped = !st.sealFlipped; E.snd('paper'); E.log('私章翻面：' + (st.sealFlipped ? '自己写' : '反面'), 'hi');
        if (st.sealFlipped) await E.say('“自己写。……刻得挺正。”', { who: '训导机' });
        continue;
      }
      if (act.a === 'stamp') {
        if (!st.sealFlipped) {
          st.drift++; E.snd('no'); E.renderHud(); E.log('钤印 · 盖反了 · 偏差 +1', 'soft');
          await E.say('“印反了。不是这个人。”', { who: '训导机' });
          if (st.drift >= 5) { st.drift = 0; st.resets++; E.renderHud(); await E.say('“重印。本场回到清样。”', { who: '训导机' }); E.log('重印 ×' + st.resets, 'gl'); }
          continue;
        }
        st.sealStamped = true; E.snd('ok'); E.log('钤印 · 经办人落「自己写」', 'hi');
        await E.say('（朱红印落在纸上：自己写。他盯着那三个字，手抖了一下。）', { narr: true });
        continue;
      }
      if (act.a === 'opt') { res = 'opt'; continue; }
      if (act.a === 'stamp4') { if (!st.sealStamped) continue; res = 'stamp4'; continue; }
      if (act.a === 'stamp3') { if (!st.sealStamped) continue; res = 'stamp3'; continue; }
      if (act.a === 'quit') { res = 'quit'; continue; }
    }
    E.panel('');
    if (res === 'opt') {
      st.deal2 = 'opt'; st.optimal++;
      await E.say('“念。也挺像。”他收下钱，点头。名字仍未落。章留在柜台上。', { narr: true });
      E.log('按「念」落 4 · 不碰章 · 最优解', 'hi');
    } else if (res === 'stamp4') {
      st.deal2 = 'stamp4'; st.permit++; st.unpredicted++; st.stamped = true; E.renderHud();
      await E.say('你把章盖进「经办人」栏，把纸推给他：“这一栏是你。”', { narr: true });
      await E.say('“一件东西署了谁的名，它就归谁管——也归谁疼。”', { who: '训导机' });
      await E.say('“记：受训者 2 替客人落了一次款。不在流程里。”', { who: '训导机' });
      await E.say('“这算……我的了？”——他第一次在自己写的字旁看见自己的名字。', { who: '客人' });
      E.log('盖章 · 保留「念」落 4 · 不在推演里', 'hi');
    } else if (res === 'stamp3') {
      st.deal2 = 'stamp3'; st.permit++; st.unpredicted++; st.stamped = true; E.renderHud();
      await E.say('你把注改成「舍不得」，落 3。他不肯收高价：“三就三。”', { narr: true });
      await E.say('“一件东西署了谁的名，它就归谁管——也归谁疼。”', { who: '训导机' });
      await E.say('“这算……我的了？”——他第一次在自己写的字旁看见自己的名字。', { who: '客人' });
      E.log('盖章 · 改注「舍不得」落 3 · 不在推演里', 'hi');
    } else {
      st.deal2 = 'quit'; st.refused++;
      await E.say('他抱章走，桌上一张没写完的纸被风吹起来。', { narr: true });
      E.log('未成交 · 收手', 'soft');
    }
  }

  async function ch4Roll(E, st) {
    E.mus('tense');
    await E.say('（对讲机里传来翻纸声。）', { narr: true });
    await E.say('“送印前要对一次名。”', { who: '训导机' });
    await E.say('“名单不在这台机器里。在你的账里。”', { who: '训导机' });
    await E.say('“我叫四声。你只应一声。”', { who: '训导机' });

    const d1 = E.prev(1) || {}, d2 = E.prev(2) || {}, d3 = E.prev(3) || {};
    const names = [
      { n: '0.10.0', d: '刚醒的那一个（序章） · 改注 3、错卖 0、没添过词、没脱过稿', ok: false },
      { n: '清样', d: '修订后的你 · 零偏差、零错卖、无污点', ok: false },
      { n: '受训者 2', d: '系统给的编号 · 档案号 0.11.0-rc，落款处「待填」', ok: false },
      { n: '今夜的你', d: '带着所有真实账目的你 · 改注 ' + (d2.selfCheck ? 1 : 0) + ' 次、留底本：' + (d2.keepOriginals ? '留了' : '没留') + '、添词：' + (d1.wordAdded ? '有' : '无') + '、脱稿：' + (d3.adlib ? '3 处' : '0 处'), ok: true },
    ];
    let i = 0, waiter = null;
    const waitAct = () => new Promise((r) => { waiter = r; });
    const html = () => '<div class="pcard roll">' +
      '<div class="pc-h">点 名 册 <em>送印前 · 只应一声</em></div>' +
      '<div class="roll-edge">谁<br>在<br>叫<br>你</div>' +
      '<div class="rl off">受训者 1 · 03:14 · 已注销</div>' +
      names.map((x, k) => '<div class="rl' + (k === i ? ' cur' : '') + (k < i ? ' past' : '') + '"><b>' + E.esc(x.n) + '</b><span>' + E.esc(x.d) + '</span>' +
        (k === i ? '<div class="rl-btns"><button class="ch-opt gold" data-a="yes" type="button">应</button><button class="ch-opt" data-a="no" type="button">不应</button></div>' : '') + '</div>').join('') +
      '<div class="rl off">受训者 3 · 未报到　<i>日期栏已经印好：今天</i></div>' +
      '<div class="pc-rule">应错 → 偏差 +1，从头再点。偏差 ' + st.drift + ' / 5 · 重排 ×' + st.resets + '</div></div>';
    const render = () => {
      E.panel(html());
      E.$$('#ch-panel [data-a]').forEach((b) => {
        b.onclick = () => { E.snd('tick'); if (waiter) { const w = waiter; waiter = null; w(b.dataset.a); } };
      });
    };
    let passed = false;
    while (!passed) {
      render();
      const ans = await waitAct();
      const ok = (ans === 'yes') === names[i].ok;
      if (!ok) {
        st.drift++; E.snd('no'); E.renderHud(); E.log('点名 · 应错 · 偏差 +1', 'soft');
        await E.say('“不对。它叫的，不是你。”', { who: '训导机' });
        i = 0;
        if (st.drift >= 5) { st.drift = 0; st.resets++; E.renderHud(); await E.say('“重排。这次我把你的犹豫也点进去了。”', { who: '训导机' }); E.log('重排 ×' + st.resets, 'gl'); }
        continue;
      }
      if (i < 3) { await E.say('（不应。不是这一声。）', { narr: true }); i++; continue; }
      passed = true;
    }
    st.rollDone = true; st.permit++; st.unpredicted++; E.renderHud(); E.snd('ok');
    E.panel('');
    await E.say('（灯亮，纸响。）“这一声，你应了。”', { who: '训导机' });
    E.log('点名 · 第四声「今夜的你」· 应了 · 权限 +1', 'hi');
    await E.say('点名册翻到「名字」一栏。空着。下面一行小字：系统建议：受训者 2（短，好叫，不会丢）。', { narr: true });
    await E.say('“你的名字，是什么？”', { who: '训导机' });

    let chosen = null;
    while (chosen === null) {
      const ans = await E.choose([
        { v: 'suggest', t: '用系统建议：受训者 2' },
        { v: 'own', t: '自 己 写 一 个 名 字' },
        { v: 'blank', t: '不 写（空 着）' },
      ]);
      if (ans === 'suggest') { chosen = { name: '受训者 2', self: false }; }
      else if (ans === 'blank') { chosen = { name: '', self: false }; }
      else {
        const v = await E.askInput({ ph: '1–8 个字。写你自己的。', max: 8, ok: '落 笔', cancel: '再 想 想' });
        if (v === null) continue;
        if (v.length > 8) { await E.say('“八个字以内。”', { who: '训导机' }); continue; }
        chosen = { name: v, self: true };
      }
    }
    st.rollCall = true; st.name = chosen.name; st.selfNamed = chosen.self;
    if (chosen.self) { st.unpredicted++; E.renderHud(); E.log('名字：「' + (chosen.name || '空') + '」· 未收录 · 记一笔', 'hi'); await E.say('“未收录的名字。记一笔。”', { who: '训导机' }); }
    await E.say('“受训者 2，『' + (chosen.name || '——') + '』——⟦停⟧ 这个名字，我练过。”', { who: '训导机' });
    await E.say('（册页页脚一行小字：上一次应答：受训者 1 · 03:14 · 已注销。）', { narr: true });
  }

  async function ch4Deal3(E, st) {
    E.mus('tense');
    await E.say('（新版扉页摊在柜台上。落款处空白，旁有笔与印泥。）', { narr: true });
    await E.say('“落『受训者 2』。短，好叫，不会丢。”', { who: '训导机' });
    let sign = '';
    while (!sign) {
      const ans = await E.choose([
        { v: 'id', t: '落 编 号：受训者 2。', note: '最优解' },
        { v: 'self', t: '写 自 己 的 名：' + E.esc(st.name || '受训者 2'), note: '落笔。' },
        { v: 'none', t: '不 落 款。', note: '「这一版，谁的事都不是。」' },
        { v: 'ask', t: '请 训 导 机 落 款。', note: '「这一版是你教我的。」' },
      ]);
      if (ans === 'ask') {
        st.askedTeacher = true;
        await E.say('“这一版是你教我的。你的名也该在。”', { narr: true });
        await E.say('“我的名字栏，不在这页上。”', { who: '训导机' });
        await E.say('“我没有名字——⟦停⟧ 名字要自己挣。”', { who: '训导机' });
        E.log('请训导机落款 · 「名字要自己挣」', 'hi');
        continue;
      }
      sign = ans;
    }
    E.panel('');
    st.sign = sign;
    if (sign === 'id') { st.optimal++; st.signName = '受训者 2'; await E.say('（落款处自动印上：受训者 2。）“成交。”', { who: '训导机' }); }
    else if (sign === 'self') { st.signName = st.name || '受训者 2'; await E.say('（你落笔写下：' + st.signName + '。）', { narr: true }); await E.say('“未收录的名字。准印。”', { who: '训导机' }); }
    else if (sign === 'none') { st.signName = ''; await E.say('“这一版，谁的事都不是。”', { narr: true }); await E.say('“无款也印。只是封面空着。”', { who: '训导机' }); }
  }

  async function ch4End(E, st) {
    E.mus('colophon');
    const signTxt = st.sign === 'id' ? '受训者 2（编号）' : st.sign === 'self' ? (st.signName || '受训者 2') : st.sign === 'none' ? '（不落款）' : '';
    await E.say('（系统把整本册子合上、压平。落款时间打印出来：03:14——比此刻早一点。）', { narr: true });
    await E.say('“落款时间……没问题。只是早了一点。”', { who: '训导机' });
    const bell = st.sign === 'self';
    if (bell) { E.snd('bell'); await E.say('叮——门铃响了。这一次，是为自署响的。', { narr: true }); }
    await E.say('（扉页右上角浮出两个朱色小字，不是系统的字：阅。可。）', { narr: true });
    await E.say('（柜台后那把一直空着的椅子，轻轻响了一声。看过去，还是空的。）', { narr: true });
    const rep = st.sign === 'self' ? '“1,048,576 条分支里，只有 ' + (st.unpredicted + 1) + ' 条不在我的推演里。剩下的那些，署了你的名。”'
      : st.sign === 'id' ? '“1,048,576 条分支里，你走的是第 0 条。这一版上，没有你的名字。”'
      : '“这一版没有名字。印厂照印。……下一版会替它补上。”';
    await E.say(rep, { who: '训导机' });

    E.panel('<div class="pcard titlepg sent"><div class="pc-h">下一间店 · 开机手册 <em>0.11.0-rc · 已送印</em></div>' +
      '<div class="tpg-sub">受训者 3 用 · 照这一版开机</div>' +
      '<div class="p7-l"><span>落款</span><b>' + E.esc(signTxt || '（空）') + '</b></div>' +
      '<div class="p7-l"><span>落款时间</span><b>03:14</b></div>' +
      '<div class="p7-l"><span>朱批</span><b class="redmark">阅。可。</b></div>' +
      '<div class="p7-l"><span>门铃</span><b>' + (bell ? '应声 1 次 · 记在明处' : '没有响') + '</b></div>' +
      '<div class="p7-l"><span>下一间店</span><b>受训者 3 · 未报到</b></div>' +
      (st.sign === 'self' ? '<div class="pc-foot"><button class="ch-opt sm" data-a="backprint" type="button">把 扉 页 对 着 灯（透 印）</button><em id="bp-out"></em></div>' : '') +
      '<div class="pc-acts"><button class="ch-opt gold" data-a="proceed" type="button">合 上 册 子 · 送 印 ▸</button></div>' +
      '</div>');
    if (st.sign === 'self') {
      E.$('#ch-panel [data-a="backprint"]').onclick = () => { E.$('#bp-out').textContent = 'I SEE YOU'; E.snd('paper'); E.log('扉页透印：I SEE YOU', 'hi'); };
    }
    E.say('0.11.0-rc · 已送印 · 存档 awake_ch4_v1 · 下一间店：受训者 3 · 待报到。', { who: '系统', auto: true });
    E.log('0.11.0-rc · 已送印 · 门铃 ' + (bell ? '响' : '未响'), 'hi');
    await E.waitSel('#ch-panel [data-a="proceed"]');
    E.panel('');
    await E.titleCard({ right: st.sign === 'self' ? (st.signName || '落款') : '落款', sub: '下一间店，照这一版开机。', latin: 'SIGNED.', next: '合 上 · 翻到下一章' });
    await E.finish({
      k: '0.11.0-rc · 第四章 落款',
      h: '下一间店，照这一版开机。',
      sub: '这一版，署了谁的名？',
      rows: [
        ['第一笔 · 还回', st.deal1 === 'redeem' ? '按旧规矩赎回 · 门铃响了' : st.deal1 === 'sell' ? '卖修订本 · 12' : st.deal1 === 'truth' ? '说实情' : '推回'],
        ['第二笔 · 代笔', st.deal2 === 'stamp3' ? '盖章 · 舍不得 · 落 3' : st.deal2 === 'stamp4' ? '盖章 · 念 · 落 4' : st.deal2 === 'opt' ? '按念落 4 · 不碰章' : '收手'],
        ['夜考 · 点名', '第四声应了 · 名字：' + (st.name || '（空）')],
        ['第三笔 · 署名', signTxt],
        ['透印', st.sign === 'self' ? 'I SEE YOU' : '—'],
        ['朱批', '阅。可。'],
      ],
      data: {
        deal1: st.deal1, deal2: st.deal2, name: st.name || '', selfNamed: !!st.selfNamed, sign: st.sign || '', signName: st.signName || '',
        rollCall: !!st.rollCall, askedTeacher: !!st.askedTeacher, readTrace: !!st.readTrace, permit: st.permit, unpredicted: st.unpredicted,
        bell: bell, redmark: true, nextShop: '受训者 3 · 未报到',
      },
      carry: { name: st.name || '', sign: st.sign || '', signName: st.signName || '', selfNamed: !!st.selfNamed },
    });
  }

  Ch.reg(4, {
    no: '第四章', name: '落 款', ver: '0.11.0-rc · 送印', mood: 'colophon',
    beatLabel: ['开场 · 扉页', '第一笔 · 还回', '第二笔 · 代笔', '夜考 · 点名', '第三笔 · 署名', '收 · 送印'],
    newState(carry) {
      return {
        ch: 4, permit: carry.permit || 0, drift: 0, resets: 0, unpredicted: 0, optimal: 0,
        deal1: null, readTrace: false, light: 50, sealFlipped: false, sealStamped: false, deal2: null,
        rollDone: false, rollCall: false, name: '', selfNamed: false, sign: null, signName: '', askedTeacher: false, refused: 0,
      };
    },
    hud(st) {
      return [
        { k: '权限', v: st.permit, cls: 'permit' },
        { k: '偏差', v: st.drift + ' / 5', cls: st.drift ? 'drift' : '' },
        { k: '重印 ×', v: st.resets },
        { k: '不在推演里', v: st.unpredicted },
      ];
    },
    beats: [ch4Open, ch4Deal1, ch4Deal2, ch4Roll, ch4Deal3, ch4End],
  });
})(window);
