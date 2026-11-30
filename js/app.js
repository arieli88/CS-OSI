// ניתוב בין מסכים, שיעורים, בחנים, תרגול ושמירת התקדמות
(function () {
  const { md, h, tableEl, COL, inkOn } = E, main = document.getElementById('main');
  const KEY = 'netline-v1', PASS = 70;
  let store = { done: {}, q: {}, exam: '', last: '' };
  try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* אחסון חסום: ממשיכים בלי שמירה */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* כנ"ל */ } };
  const byId = {}; LESSONS.forEach((l, i) => { byId[l.id] = l; l.i = i; l.q = l.q.map((q, k) => ({ ...(Array.isArray(q) ? { q: q[0], o: q[1], why: q[2] } : q), id: l.id + '#' + k, topic: l.id })); });
  const lineOf = id => LINES.find(x => x.id === id), isDone = id => (store.done[id] || 0) >= PASS;
  const allQ = LESSONS.flatMap(l => l.q), missed = () => allQ.filter(q => store.q[q.id] === 0);
  const genQ = g => { const x = g.make(); return { ...x, topic: g.topic, why: '', gen: g.id }; };
  const nextLesson = () => LESSONS.find(l => !isDone(l.id));
  const btn = (t, fn, cls) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, t);
  const linkBtn = (t, href, cls) => h('a', { class: 'btn ' + (cls || ''), href }, t);
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

  // ================= בוחן =================
  const seqHtml = a => a.map(x => `<bdi>${x}</bdi>`).join(' ← ');
  function showAnswer(q) { return q.order ? seqHtml(q.order) : q.o ? q.o[0] : String(q.fill[0]); }
  function quiz(el, qs, opt = {}) {
    let i = 0; const res = []; const t0 = Date.now(); let timer;
    const box = h('div', { class: 'quiz' }); el.replaceChildren(box);
    const finish = () => { clearInterval(timer); document.onkeydown = null; opt.done(res, box, Math.round((Date.now() - t0) / 1000)); window.FX && FX.score(box); };
    const clock = h('span', { class: 'clock', dir: 'ltr' });
    if (opt.minutes) {
      const tick = () => { if (!box.isConnected) { clearInterval(timer); return; } const left = opt.minutes * 60 - Math.round((Date.now() - t0) / 1000); clock.textContent = `${Math.max(0, Math.floor(left / 60))}:${String(Math.max(0, left % 60)).padStart(2, '0')}`; if (left <= 0) { while (res.length < qs.length) res.push({ q: qs[res.length], ok: false, skip: true }); finish(); } };
      timer = setInterval(tick, 1000); tick();
    }
    function ask() {
      const q = qs[i]; let answered = false;
      const body = h('div', { class: 'qbody' }), fb = h('div', { class: 'fb', 'aria-live': 'polite' }), nextB = btn(i === qs.length - 1 ? 'סיום' : 'הבאה', () => { i++; i < qs.length ? ask() : finish(); }, 'nextb');
      const judge = (ok, said) => {
        if (answered) return; answered = true; res.push({ q, ok, said });
        if (q.id) { store.q[q.id] = ok ? 1 : 0; save(); }
        if (opt.silent) { i++; i < qs.length ? ask() : finish(); return; }
        fb.className = 'fb ' + (ok ? 'good' : 'bad');
        fb.innerHTML = `<b>${ok ? 'נכון!' : 'לא מדויק.'}</b> ${ok ? '' : 'התשובה: ' + md(q.o ? q.o[0] : q.order ? showAnswer(q) : '`' + showAnswer(q) + '`') + '. '}${md(q.why || '')}${q.steps ? `<ol class="steps">${q.steps.map(x => `<li>${md(x)}</li>`).join('')}</ol>` : ''}`;
        box.append(h('div', { class: 'ctl' }, nextB)); nextB.focus({ preventScroll: true }); window.FX && FX.judge(box, ok);
      };
      if (q.o) {
        const opts = Calc.shuffle(q.o); const bs = opts.map((o, k) => h('button', { type: 'button', class: 'opt', html: `<kbd>${k + 1}</kbd><span>${md(o)}</span>`, onclick: () => { if (answered) return; if (!opt.silent) bs.forEach((b, j) => { b.disabled = true; if (opts[j] === q.o[0]) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); }); judge(o === q.o[0], o); } }));
        body.append(...bs); document.onkeydown = e => { if (!box.isConnected) return; const r = box.getBoundingClientRect(); if (e.target.matches('input,textarea,select') || e.ctrlKey || e.altKey || e.metaKey || r.top > innerHeight - 120 || r.bottom < 120) return; const k = +e.key - 1; if (!answered && bs[k]) bs[k].click(); };
      } else if (q.order) {
        document.onkeydown = null; let picked = []; const pool = Calc.shuffle(q.order), a = h('div', { class: 'ord pick' }), o = h('div', { class: 'ord' });
        const draw = () => { a.replaceChildren(...picked.map((x, k) => h('button', { type: 'button', class: 'chip on', onclick: () => { if (answered) return; picked.splice(k, 1); draw(); } }, `${k + 1}. ${x}`))); if (!picked.length) a.append(h('span', { class: 'muted' }, 'לחץ לפי הסדר. לחיצה כאן מחזירה.')); o.replaceChildren(...pool.filter(x => !picked.includes(x)).map(x => h('button', { type: 'button', class: 'chip', onclick: () => { picked.push(x); draw(); } }, x))); if (picked.length === pool.length && !answered) o.append(btn('בדוק', () => judge(picked.every((x, k) => x === q.order[k]), seqHtml(picked)))); };
        draw(); body.append(a, o);
      } else {
        document.onkeydown = null; const inp = h('input', { class: 'inp ans', dir: 'ltr', autocomplete: 'off', 'aria-label': 'תשובה' });
        body.append(h('form', { class: 'fill', onsubmit: e => { e.preventDefault(); if (!inp.value.trim() || answered) return; inp.disabled = true; judge(Calc.same(inp.value, q.fill), inp.value); } }, inp, h('button', { class: 'btn' }, 'בדוק'))); if (!opt.nofocus || i) setTimeout(() => inp.focus({ preventScroll: true }));
      }
      box.replaceChildren(h('div', { class: 'qtop' }, h('span', {}, `שאלה ${i + 1} מתוך ${qs.length}`), clock), h('div', { class: 'qbar' }, h('i', { style: `width:${pct(i, qs.length)}%` })), h('p', { class: 'qq', html: md(q.q) }), ...(q.table ? [tableEl({ head: q.table[0], rows: q.table.slice(1) })] : []), body, fb); window.FX && FX.ask(box);
    }
    if (!qs.length) { box.append(h('p', {}, 'אין כאן שאלות כרגע.')); return; }
    ask();
  }
  const review = res => h('div', { class: 'rev' }, res.filter(r => !r.ok).map(r => h('div', { class: 'revi' }, h('p', { html: md(r.q.q) }), h('p', { class: 'muted', html: `${r.skip ? 'לא ענית' : 'ענית: ' + md(r.q.fill ? '`' + String(r.said).replace(/`/g, '') + '`' : r.said)}. נכון: <b>${md(r.q.o ? r.q.o[0] : r.q.order ? showAnswer(r.q) : '`' + showAnswer(r.q) + '`')}</b>. ${md(r.q.why || '')}` }), r.q.steps ? h('ol', { class: 'steps', html: r.q.steps.map(x => `<li>${md(x)}</li>`).join('') }) : null, byId[r.q.topic] ? h('a', { href: '#/l/' + r.q.topic }, 'חזור לשיעור: ' + byId[r.q.topic].t) : null)));
  const scoreHead = (ok, n, sub) => h('div', { class: 'score' }, h('strong', {}, pct(ok, n) + ''), h('span', {}, `${ok} מתוך ${n} נכונות. ${sub || ''}`));

  // ================= בית: מפת הקווים =================
  function home() {
    const nx = nextLesson(), cur = byId[store.last] && !isDone(store.last) ? byId[store.last] : nx, n = LESSONS.filter(l => isDone(l.id)).length;
    const days = store.exam ? Math.ceil((new Date(store.exam + 'T00:00') - new Date(new Date().toDateString())) / 864e5) : null, left = LESSONS.length - n;
    const plan = h('p', { class: 'planline' });
    plan.textContent = days == null ? 'קבע תאריך מבחן ותקבל קצב יומי.' : days < 0 ? 'התאריך עבר. עדכן אותו.' : left === 0 ? `נשארו ${days} ימים. סיימת את כל התחנות, עכשיו מבחנים ותרגול.` : `נשארו ${days} ימים ו־${left} תחנות: ${Math.ceil(left / Math.max(1, days - Math.min(7, Math.floor(days / 4))))} ביום, והימים האחרונים לחזרות.`;
    const map = h('div', { class: 'map' });
    LINES.forEach((ln, r) => {
      const ls = LESSONS.filter(l => l.line === ln.id), d = ls.filter(l => isDone(l.id)).length, nxL = LINES[r + 1];
      map.append(h('section', { class: 'line ' + (r % 2 ? 'ltrline' : 'rtlline'), style: `--c:var(--${ln.c});--nc:var(--${nxL ? nxL.c : ln.c});--t:${inkOn(ln.c)}` },
        h('header', {}, h('b', { class: 'badge' }, String(r)), h('h2', {}, ln.n), h('span', {}, ln.d), h('em', {}, `${d}/${ls.length}`)),
        h('div', { class: 'track' + (nxL ? '' : ' end') }, h('div', { class: 'sts' }, ls.map(l => h('a', { href: '#/l/' + l.id, class: 'st' + (isDone(l.id) ? ' done' : '') + (cur && l.id === cur.id ? ' here' : '') }, h('i'), h('span', {}, l.t)))))));
    });
    main.replaceChildren(h('div', { class: 'home' },
      h('div', { class: 'hero' }, h('div', {}, h('h1', {}, 'תקשורת מחשבים, מאפס ועד המבחן'), h('p', {}, `${LESSONS.length} תחנות קצרות. בכל תחנה סיפור, הדגמה שזזה ובוחן. התחל בביט אחד וסיים במסע המלא של דף אינטרנט.`), h('div', { class: 'ctl' }, linkBtn(cur ? (n || store.last ? 'המשך: ' : 'התחל: ') + cur.t : 'למבחן מסכם', cur ? '#/l/' + cur.id : '#/exam', 'big'), linkBtn('סיור בשכבות, בתלת־ממד', '#/tour', 'ghost'), linkBtn('שאלות פתוחות מהמצגות', '#/review', 'ghost'), missed().length ? linkBtn(`חזור על ${missed().length} טעויות`, '#/exam/missed', 'ghost') : null)),
        h('div', { class: 'planbox' }, h('label', {}, 'תאריך המבחן ', h('input', { type: 'date', class: 'inp', value: store.exam, onchange: e => { store.exam = e.target.value; save(); home(); } })), plan, h('div', { class: 'qbar', role: 'img', 'aria-label': `${n} מתוך ${LESSONS.length} תחנות` }, h('i', { style: `width:${pct(n, LESSONS.length)}%` })), h('p', { class: 'muted' }, `${n} מתוך ${LESSONS.length} תחנות הושלמו (ציון ${PASS} ומעלה בבוחן).`))),
      map));
  }

  // ================= שיעור =================
  // טעינה עצלה: הדגמה נבנית רק כשהיא מתקרבת למסך, כדי שעמוד ארוך ייפתח מיד
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const f = e.target._init; e.target._init = null; f && f(); }), { rootMargin: '500px 0px' }) : null;
  const lazy = (el, f) => { if (!io) return f(); el._init = f; io.observe(el); };
  // שאלה פתוחה מהמצגת: קודם חושבים, אחר כך פותחים את התשובה
  const revItem = ([deck, sl, lid, q, a]) => h('details', { class: 'oq' }, h('summary', { html: md(q) }), h('div', { class: 'oa' }, ...a.split('\n').filter(Boolean).map(x => h('p', { html: md(x) })), h('p', { class: 'muted' }, `מתוך מצגת ${deck}, ${sl}. `, byId[lid] ? h('a', { href: '#/l/' + lid }, 'לשיעור: ' + byId[lid].t) : null)));
  const block = {
    S: b => h('div', { class: 'story', html: md(b.x) }), H: b => h('h2', { html: md(b.x) }), P: b => h('p', { html: md(b.x) }), N: b => h('div', { class: 'note', html: md(b.x) }),
    L: b => h('ol', { class: 'lst', html: b.x.map(x => `<li>${md(x)}</li>`).join('') }), D: b => h('dl', { class: 'defs' }, b.x.map(([a, c]) => h('div', {}, h('dt', { html: md(a) }), h('dd', { html: md(c) })))),
    T: b => h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, b.head.map(x => h('th', { scope: 'col', html: md(x) })))), h('tbody', {}, b.rows.map(r => h('tr', {}, r.map((x, i) => h(i ? 'td' : 'th', { scope: i ? null : 'row', html: md(x) }))))))),
    F: b => h('div', { class: 'formula' }, h('code', { dir: 'ltr' }, b.f), h('span', { html: md(b.x) })),
    X: b => h('aside', { class: 'ticket' }, h('h3', {}, 'לזכור למבחן'), h('ul', { html: b.x.map(x => `<li>${md(x)}</li>`).join('') })),
    EX: b => { const ol = h('ol', { class: 'steps' }); let i = 0; const B1 = btn('הצעד הבא', () => { ol.append(h('li', { html: md(b.a[i++]) })); if (i >= b.a.length) { B1.remove(); B2.remove(); } }), B2 = btn('הצג הכול', () => { while (i < b.a.length) ol.append(h('li', { html: md(b.a[i++]) })); B1.remove(); B2.remove(); }, 'ghost'); return h('div', { class: 'ex' }, h('h3', { html: 'דוגמה: ' + md(b.q) }), h('p', { class: 'muted' }, 'נסה לבד ואז חשוף צעד אחר צעד.'), ol, h('div', { class: 'ctl' }, B1, B2)); },
    V: b => { const w = h('div', { class: 'wbody' }), fig = h('figure', { class: 'widget' }, h('figcaption', {}, b.x), w); lazy(fig, () => { try { W[b.w](w); } catch (e) { w.append('ההדגמה לא נטענה: ' + e.message); console.error(b.w, e); } }); return fig; }
  };
  function lesson(id) {
    const l = byId[id]; if (!l) return home(); const ln = lineOf(l.line), prev = LESSONS[l.i - 1], next = LESSONS[l.i + 1]; store.last = id; save();
    const qz = h('div'), gens = Gens.filter(g => g.topic === id);
    const startQuiz = () => quiz(qz, Calc.shuffle(l.q), { nofocus: true, done: (res, box) => { const ok = res.filter(r => r.ok).length, p = pct(ok, res.length); store.done[id] = Math.max(store.done[id] || 0, p); save(); side.replaceWith(side = sideBar()); box.replaceChildren(scoreHead(ok, res.length, p >= PASS ? 'התחנה הושלמה!' : `צריך ${PASS} כדי להשלים. עבור על הטעויות ונסה שוב.`), review(res), h('div', { class: 'ctl' }, btn('שוב', startQuiz, 'ghost'), next ? linkBtn('לתחנה הבאה: ' + next.t, '#/l/' + next.id) : linkBtn('למבחן מסכם', '#/exam'))); } });
    const sideBar = () => h('nav', { class: 'sidebar', 'aria-label': 'תחנות בקו' }, h('b', {}, ln.n), h('div', { class: 'sv' }, LESSONS.filter(x => x.line === l.line).map(x => h('a', { href: '#/l/' + x.id, class: 'st' + (isDone(x.id) ? ' done' : '') + (x.id === id ? ' here' : ''), 'aria-current': x.id === id ? 'page' : null }, h('i'), h('span', {}, x.t)))));
    let side = sideBar();
    const blocks = []; l.b.forEach(b => blocks.push(block[b.k](b)));
    main.replaceChildren(h('div', { class: 'lesson', style: `--c:var(--${ln.c});--t:${inkOn(ln.c)}` }, side,
      h('article', {}, h('header', { class: 'sign' }, h('b', { class: 'badge' }, String(LINES.indexOf(ln))), h('div', {}, h('h1', {}, l.t), h('p', {}, `קו ${ln.n}, בערך ${l.m} דקות`))), ...blocks,
        REVIEW.some(r => r[2] === id) ? h('section', { class: 'oqs' }, h('h2', {}, 'שאלות פתוחות מהמצגת'), h('p', { class: 'muted' }, 'כך שואלים במצגת עצמה. ענה בקול או בכתב, ורק אז פתח.'), REVIEW.filter(r => r[2] === id).map(revItem)) : null,
        h('section', { class: 'lq' }, h('h2', {}, 'בוחן התחנה'), qz),
        gens.length ? h('section', {}, h('h2', {}, 'תרגול חישובים בנושא'), h('p', {}, 'תרגילים חדשים בכל פעם, עם פתרון מלא:'), h('div', { class: 'chips' }, gens.map(g => h('a', { class: 'chip', href: '#/practice/' + g.id }, g.name)))) : null,
        h('nav', { class: 'pn', 'aria-label': 'ניווט בין תחנות' }, prev ? h('a', { href: '#/l/' + prev.id }, 'התחנה הקודמת: ' + prev.t) : h('span'), next ? h('a', { href: '#/l/' + next.id }, 'התחנה הבאה: ' + next.t) : h('span')))));
    startQuiz();
  }

  // ================= תרגול =================
  function practice(id) {
    const area = h('div'), g0 = Gens.find(g => g.id === id);
    const run = g => { let ok = 0, n = 0; const one = () => quiz(area, [genQ(g || Calc.pick(Gens))], { done: r => { n++; ok += r[0].ok; one(); area.prepend(h('p', { class: 'muted' }, `ניקוד: ${ok} מתוך ${n}`)); } }); one(); };
    const groups = LINES.map(ln => [ln, Gens.filter(g => byId[g.topic].line === ln.id)]).filter(x => x[1].length);
    main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'תרגול חישובים'), h('p', {}, 'תרגילים אינסופיים. כל פעם מספרים חדשים, ופתרון צעד אחר צעד אחרי כל תשובה.'),
      h('div', { class: 'gens' }, h('a', { class: 'chip' + (id ? '' : ' on'), href: '#/practice' }, 'הכול מעורבב'), groups.map(([ln, gs]) => h('div', { class: 'gg', style: `--c:var(--${ln.c})` }, h('b', {}, ln.n), gs.map(g => h('a', { class: 'chip' + (g.id === id ? ' on' : ''), href: '#/practice/' + g.id }, g.name))))),
      h('h2', {}, g0 ? g0.name : 'הכול מעורבב'), area, h('p', {}, g0 ? h('a', { href: '#/l/' + g0.topic }, 'לא ברור? לשיעור ' + byId[g0.topic].t) : ''), h('h2', {}, 'מחשבון תת־רשתות'), block.V({ w: 'subcalc', x: 'הקלד כתובת וראה איך מחשבים' })));
    run(g0);
  }

  // ================= מבחנים =================
  function exam(mode) {
    const pg = h('div', { class: 'page' }); main.replaceChildren(pg);
    const go = (qs, minutes, silent) => quiz(pg, qs, { minutes, silent, done: (res, box, sec) => { const ok = res.filter(r => r.ok).length, by = {}; res.forEach(r => { const k = byId[r.q.topic].line; (by[k] = by[k] || [0, 0])[1]++; if (r.ok) by[k][0]++; }); box.replaceChildren(scoreHead(ok, res.length, `זמן: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`), h('div', { class: 'bars' }, LINES.filter(x => by[x.id]).map(x => h('div', { style: `--c:var(--${x.c})` }, h('span', {}, x.n), h('div', { class: 'qbar' }, h('i', { style: `width:${pct(...by[x.id])}%` })), h('b', {}, by[x.id].join('/'))))), res.some(r => !r.ok) ? h('h2', {}, 'מה לתקן') : null, review(res), h('div', { class: 'ctl' }, btn('חזרה למבחנים', () => { location.hash = '#/exam'; exam(); }))); } });
    const mix = (n, gens) => { const q = Calc.shuffle(allQ).slice(0, n - gens); for (let i = 0; i < gens; i++) q.push(genQ(Calc.pick(Gens.filter(g => g.id !== 'crc')))); return Calc.shuffle(q); };
    if (mode === 'missed') { const m = missed(); if (m.length) { go(Calc.shuffle(m), 0, false); return; } }
    const card = (t, d, fn) => h('button', { type: 'button', class: 'ecard', onclick: fn }, h('b', {}, t), h('span', {}, d));
    pg.replaceChildren(h('h1', {}, 'מבחנים'), h('p', {}, `${allQ.length} שאלות במאגר, ועוד תרגילי חישוב שנוצרים מחדש בכל פעם.`),
      h('div', { class: 'ecards' }, card('בוחן קצר', '10 שאלות, משוב מיד', () => go(mix(10, 3), 0, false)), card('מבחן מלא', '30 שאלות, 45 דקות, משוב בסוף', () => go(mix(30, 8), 45, true)), card('הטעויות שלי', missed().length ? `${missed().length} שאלות שטעית בהן` : 'אין טעויות כרגע', () => missed().length && go(Calc.shuffle(missed()), 0, false)), card('שאלות פתוחות מהמצגות', `${REVIEW.length} שאלות מהשקפים, עם תשובה מלאה`, () => { location.hash = '#/review'; })),
      h('h2', {}, 'לפי קו'), h('div', { class: 'ecards' }, LINES.map(ln => { const qs = LESSONS.filter(l => l.line === ln.id).flatMap(l => l.q), gs = Gens.filter(g => byId[g.topic].line === ln.id && g.id !== 'crc'); const b = card(ln.n, `${Math.min(15, qs.length)} שאלות${gs.length ? ' ו־3 חישובים' : ''}`, () => go(Calc.shuffle([...Calc.shuffle(qs).slice(0, 15), ...(gs.length ? [1, 2, 3].map(() => genQ(Calc.pick(gs))) : [])]), 0, false)); b.style.setProperty('--c', `var(--${ln.c})`); return b; })));
  }

  // ================= מילון =================
  function gloss() {
    const list = h('div', { class: 'gl' }), all = Object.entries(GLOSSARY), inp = h('input', { class: 'inp', placeholder: 'חפש מונח בעברית או באנגלית', 'aria-label': 'חיפוש מונח', oninput: () => draw() });
    const sel = h('select', { class: 'inp', 'aria-label': 'סינון לפי קו', onchange: () => draw() }, h('option', { value: '' }, 'כל הקווים'), LINES.map(x => h('option', { value: x.id }, x.n)));
    const hit = () => { const q = inp.value.trim().toLowerCase(); return all.filter(([, g]) => (!sel.value || byId[g[3]].line === sel.value) && (!q || g.join(' ').toLowerCase().includes(q))); };
    const draw = () => { const r = hit(); list.replaceChildren(...r.map(([, g]) => h('div', { class: 'gi', style: `--c:var(--${lineOf(byId[g[3]].line).c})` }, h('b', {}, g[0]), h('bdi', { dir: 'ltr' }, g[1]), h('p', {}, g[2]), h('a', { href: '#/l/' + g[3] }, byId[g[3]].t)))); if (!r.length) list.append(h('p', {}, 'לא נמצא מונח כזה. נסה מילה אחרת או בטל את הסינון.')); };
    const cards = () => { let deck = Calc.shuffle(hit()); const total = deck.length; const show = () => { if (!deck.length) { list.replaceChildren(h('div', { class: 'score' }, h('strong', {}, String(total)), h('span', {}, 'מונחים, כולם ידועים!')), btn('חזרה לרשימה', draw)); return; } const [, g] = deck[0]; let open = false; const c = h('button', { type: 'button', class: 'flash', onclick: () => { open = !open; window.FX && FX.flip(c); c.replaceChildren(...(open ? [h('p', {}, g[2]), h('small', {}, g[0])] : [h('b', {}, g[0]), h('bdi', { dir: 'ltr' }, g[1])])); } }, h('b', {}, g[0]), h('bdi', { dir: 'ltr' }, g[1])); list.replaceChildren(h('div', { class: 'flashw' }, h('p', { class: 'muted' }, `נשארו ${deck.length} מתוך ${total}. לחץ על הכרטיס כדי להפוך.`), c, h('div', { class: 'ctl' }, btn('ידעתי', () => { deck.shift(); show(); }), btn('עוד לא', () => { deck.push(deck.shift()); show(); }, 'ghost'), btn('חזרה לרשימה', draw, 'ghost')))); }; show(); };
    draw(); main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'מילון מושגים'), h('p', {}, `${all.length} מונחים, בעברית ובאנגלית.`), h('div', { class: 'fldl' }, inp, sel, btn('כרטיסיות', cards)), list));
  }
  const reviewPage = () => main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'שאלות פתוחות מהמצגות'), h('p', {}, `${REVIEW.length} השאלות שמופיעות בשקפים עצמם, עם תשובה מלאה לפי המצגות. ענה בקול או בכתב, ורק אז פתח את התשובה.`), [...new Set(REVIEW.map(r => r[0]))].map(d => h('section', {}, h('h2', {}, 'מצגת ' + d), REVIEW.filter(r => r[0] === d).map(revItem)))));
  const diff = () => main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'הבדלים שאסור לבלבל'), h('div', { class: 'cmp' }, COMPARE.map(([t, hd, rows]) => h('section', {}, h('h2', {}, t), block.T({ head: hd, rows }))))));
  const sheet = () => main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'דף נוסחאות'), h('div', { class: 'ctl noprint' }, btn('הדפס', () => print())), FORMULAS.map(([t, f]) => h('section', {}, h('h2', {}, t), f.map(([a, b]) => block.F({ f: a, x: b })))), h('h2', {}, 'מספרים לזכור'), h('div', { class: 'nums' }, NUMBERS.map(([n, t]) => h('div', {}, h('b', { dir: 'ltr' }, n), h('span', {}, t)))), h('h2', {}, 'ערכי מסכה'), block.T(byId.ipaddr.b.filter(b => b.k === 'T').pop()), h('h2', {}, 'CIDR'), block.T(byId.cidr.b.find(b => b.k === 'T')), h('h2', {}, 'פורטים'), block.T(byId.ports.b.filter(b => b.k === 'T').pop())));

  // ================= חלון מונח =================
  const pop = document.getElementById('pop');
  document.addEventListener('click', e => {
    const t = e.target.closest('.term'); if (!t) { if (!e.target.closest('#pop')) pop.hidden = true; return; }
    e.preventDefault(); const g = GLOSSARY[t.dataset.term]; if (!g) return;
    pop.replaceChildren(h('b', {}, g[0]), h('bdi', { dir: 'ltr' }, g[1]), h('p', {}, g[2])); pop.hidden = false;
    const r = t.getBoundingClientRect(), w = pop.offsetWidth; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    pop.style.top = (r.bottom + pop.offsetHeight + 12 > innerHeight ? r.top - pop.offsetHeight - 8 : r.bottom + 8) + 'px';
  });
  addEventListener('scroll', () => pop.hidden = true, { passive: true });
  addEventListener('keydown', e => e.key === 'Escape' && (pop.hidden = true));

  function route() {
    window.Tour && Tour.stop(); document.body.classList.toggle('touring', location.hash.startsWith('#/tour'));
    document.onkeydown = null; pop.hidden = true; io && io.disconnect(); const [, a, b] = location.hash.split('/');
    ({ l: () => lesson(b), practice: () => practice(b), exam: () => exam(b), tour: () => Tour.open(main), review: reviewPage, gloss, diff, sheet }[a] || home)();
    window.FX && FX.page(main, a || '');
    document.querySelectorAll('.top nav a').forEach(x => x.toggleAttribute('aria-current', x.hash === '#/' + (a || '') || (!a && x.hash === '#/')));
    document.title = (main.querySelector('h1')?.textContent || 'קו הרשת') + ' | קו הרשת'; scrollTo(0, 0);
  }
  addEventListener('hashchange', route); route();
})();
