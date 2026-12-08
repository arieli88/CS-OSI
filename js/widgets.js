// כל ההדגמות האינטראקטיביות. כל פונקציה מקבלת אלמנט ריק וממלאת אותו.
(function () {
  const { md, h, s, txt, scene, ladder, anatomy, player, slider, tabs, tableEl, COL } = E, C = Calc, W = {};
  const bitBtn = (v, fn, cls) => h('button', { type: 'button', class: 'bit ' + (v === '1' || v === 1 ? 'one ' : '') + (cls || ''), onclick: fn }, String(v));

  // ================= יסודות =================
  W.bits = el => {
    const v = [0, 0, 0, 0, 0, 1, 0, 1], pw = [128, 64, 32, 16, 8, 4, 2, 1], row = h('div', { class: 'bits8', dir: 'ltr' }), out = h('div', { class: 'bigout' });
    const draw = () => {
      row.replaceChildren(...v.map((b, i) => h('div', {}, h('small', {}, pw[i]), bitBtn(b, () => { v[i] ^= 1; draw(); }))));
      const on = pw.filter((_, i) => v[i]), n = on.reduce((a, b) => a + b, 0);
      out.innerHTML = md(`${'`' + (on.join(' + ') || '0') + ' = ' + n + '`'}<br>בהקסדצימלי: ${'`0x' + C.hex(n) + '`'}`);
    };
    draw(); el.append(h('p', {}, 'לחץ על הביטים כדי להדליק ולכבות אותם.'), row, out);
  };
  W.analog = el => {
    const svg = s('svg', { viewBox: '0 0 700 200', class: 'scene' }), g = s('g'); svg.append(g);
    const y = x => 100 - 55 * Math.sin(x / 55) - 22 * Math.sin(x / 23);
    const draw = n => {
      g.replaceChildren(); let d = ''; for (let x = 10; x <= 690; x += 4) d += (d ? 'L' : 'M') + x + ' ' + y(x);
      let k = ''; const w = 680 / n; for (let i = 0; i < n; i++) { const yy = Math.round(y(10 + (i + .5) * w) / 20) * 20; k += (k ? 'L' : 'M') + (10 + i * w) + ' ' + yy + 'L' + (10 + (i + 1) * w) + ' ' + yy; }
      g.append(s('path', { d, fill: 'none', stroke: COL.app, 'stroke-width': 5 }), s('path', { d: k, fill: 'none', stroke: COL.phys, 'stroke-width': 4 }));
    };
    draw(16);
    el.append(h('div', { class: 'stage' }, svg), h('p', { class: 'legend', html: '<i style="--c:var(--app)"></i>אנלוגי: קו חלק ורציף <i style="--c:var(--phys)"></i>דיגיטלי: מדרגות בדידות' }), slider('כמה דגימות', 6, 80, 16, 1, draw));
  };
  W.ascii = el => {
    const out = h('div', { class: 'tw' });
    const draw = t => out.replaceChildren(tableEl({ head: ['תו', 'מספר', 'בינארי'], rows: [...t].slice(0, 8).map(c => ['`' + (c === '`' ? "'" : c) + '`', '`' + c.codePointAt(0) + '`', '`' + c.codePointAt(0).toString(2).padStart(8, '0') + '`']) }));
    draw('Hi!'); el.append(h('label', { class: 'fldl' }, 'הקלד משהו: ', h('input', { class: 'inp', value: 'Hi!', maxlength: 8, dir: 'auto', oninput: e => draw(e.target.value || ' ') })), out, h('p', { class: 'muted' }, 'תו עברי מקבל מספר גדול מ־127, ולכן ASCII לא מספיק וצריך Unicode.'));
  };
  W.pixels = el => {
    const p = '0011110001000010101001011000000110100101100110010100001000111100'.split(''), g = h('div', { class: 'pix', dir: 'ltr' }), out = h('div', { class: 'bigout small', dir: 'ltr' });
    const draw = () => { g.replaceChildren(...p.map((b, i) => h('button', { type: 'button', class: b === '1' ? 'on' : '', 'aria-label': 'פיקסל ' + (i + 1), onclick: () => { p[i] = b === '1' ? '0' : '1'; draw(); } }))); out.textContent = p.join('').match(/.{8}/g).join(' '); };
    draw(); el.append(h('p', {}, 'צייר: כל פיקסל הוא ביט אחד.'), h('div', { class: 'duo' }, g, out));
  };
  W.nettypes = el => {
    const T = [['PAN', 'אישית', 'כמה מטרים', 'אוזניות Bluetooth וטלפון'], ['LAN', 'מקומית', 'בית, בניין, קמפוס', 'Wi-Fi ביתי, מעבדת מחשבים'], ['MAN', 'עירונית', 'עיר', 'סיבים שמחברים מבני ממשל בעיר'], ['WAN', 'רחבה', 'מדינות, עולם', 'האינטרנט']];
    const svg = s('svg', { viewBox: '0 0 700 250', class: 'scene' }), cap = h('div', { class: 'cap' }), cols = ['phys', 'link', 'net', 'tr'];
    T.map((t, i) => [t, i]).reverse().forEach(([t, i]) => {
      const r = 46 + i * 62, g = s('g', { class: 'ring', tabindex: 0, role: 'button', 'aria-label': t[0] });
      g.append(s('ellipse', { cx: 350, cy: 190, rx: r * 1.35, ry: r * .78, fill: 'var(--panel)', stroke: COL[cols[i]], 'stroke-width': 7 }), txt(350, 190 - r * .78 + 30, t[0], { class: 'node-n' }));
      const f = () => cap.innerHTML = md(`**${t[0]}, רשת ${t[1]}.** טווח: ${t[2]}. דוגמה: ${t[3]}.`);
      g.addEventListener('click', f); g.addEventListener('keydown', e => e.key === 'Enter' && f()); svg.append(g);
    });
    cap.innerHTML = 'לחץ על טבעת. ככל שהטבעת גדולה, הרשת מכסה שטח גדול יותר.'; el.append(h('div', { class: 'stage' }, svg), cap);
  };
  W.csp2p = el => tabs(el, [
    ['לקוח-שרת', b => scene(b, { h: 270, nodes: [{ id: 's', x: 380, y: 70, k: 'server', n: 'שרת' }, { id: 'a', x: 140, y: 190, k: 'pc', n: 'לקוח 1' }, { id: 'b', x: 380, y: 200, k: 'phone', n: 'לקוח 2' }, { id: 'c', x: 620, y: 190, k: 'pc', n: 'לקוח 3' }], links: [['s', 'a'], ['s', 'b'], ['s', 'c']], steps: [{ t: 'לקוח 1 **מבקש** דף מהשרת.', pk: [{ f: 'a', t: 's', seg: [['app', 'GET']] }] }, { t: 'השרת **עונה**. לקוחות לא מדברים ביניהם, הכול עובר בשרת.', pk: [{ f: 's', t: 'a', seg: [['app', 'PAGE']] }] }, { t: 'אם השרת נופל, כולם נתקעים. זה החיסרון.', hi: ['s'] }] })],
    ['עמית לעמית (P2P)', b => scene(b, { h: 270, nodes: [{ id: 'a', x: 140, y: 70, k: 'pc', n: 'עמית 1' }, { id: 'b', x: 620, y: 70, k: 'pc', n: 'עמית 2' }, { id: 'c', x: 140, y: 200, k: 'phone', n: 'עמית 3' }, { id: 'd', x: 620, y: 200, k: 'pc', n: 'עמית 4' }], links: [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'd']], steps: [{ t: 'כל אחד גם מבקש וגם נותן. **אין שרת מרכזי**.', pk: [{ f: 'a', t: 'd', seg: [['app', 'חלק 1']] }, { f: 'b', t: 'c', seg: [['app', 'חלק 2']] }] }, { t: 'עמית אחד נופל? השאר ממשיכים. טוב לשיתוף קבצים ולשיחות וידאו.', hi: ['b'], pk: [{ f: 'c', t: 'a', seg: [['app', 'חלק 2']] }] }] })]
  ]);
  W.switching = el => {
    const N = 18, box = h('div'), stat = h('div', { class: 'cap' }), names = ['א', 'ב', 'ג'], cl = ['phys', 'net', 'tr'];
    const draw = () => {
      const use = names.map(() => { const a = Array(N).fill(0); let i = C.R(0, 4); while (i < N) { const l = C.R(1, 3); for (let j = 0; j < l && i + j < N; j++) a[i + j] = 1; i += l + C.R(2, 6); } return a; });
      const row = (lab, cells) => h('div', { class: 'tl' }, h('b', {}, lab), h('div', { class: 'tlc' }, cells.map(c => h('i', { style: c == null ? '' : `background:${COL[cl[c]]};border-color:var(--ink)` }))));
      const q = []; const out = []; for (let t = 0; t < N; t++) { use.forEach((u, k) => u[t] && q.push(k)); out.push(q.length ? q.shift() : null); }
      let tail = 0; while (q.length) { out.push(q.shift()); tail++; }
      const busy = use.flat().reduce((a, b) => a + b, 0);
      box.replaceChildren(h('h4', {}, 'מיתוג מעגלים: לכל משתמש ערוץ פרטי'), ...use.map((u, k) => row('משתמש ' + names[k], u.map(x => x ? k : null))), h('h4', {}, 'מיתוג מנות: כולם חולקים ערוץ אחד'), row('הקישור', out));
      stat.innerHTML = md(`במעגלים שמרנו **3 ערוצים**, ורק ${Math.round(busy / (3 * N) * 100)}% מהם נוצלו. במנות הספיק **ערוץ אחד**${tail ? `, עם תור קטן (${tail} משבצות איחור)` : ''}. זו הסיבה שהאינטרנט בחר במנות: התעבורה מגיעה בפרצים.`);
    };
    draw(); el.append(box, stat, h('div', { class: 'ctl' }, h('button', { class: 'btn', type: 'button', onclick: draw }, 'תעבורה חדשה')));
  };
  W.hops = el => scene(el, {
    h: 300, nodes: [{ id: 'h', x: 70, y: 150, k: 'pc', n: 'מקור' }, { id: 'a', x: 250, y: 150, k: 'router', n: 'נתב A' }, { id: 'b', x: 430, y: 70, k: 'router', n: 'נתב B' }, { id: 'c', x: 430, y: 230, k: 'router', n: 'נתב C' }, { id: 'd', x: 590, y: 150, k: 'router', n: 'נתב D' }, { id: 's', x: 710, y: 150, k: 'server', n: 'יעד' }],
    links: [['h', 'a'], ['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd'], ['d', 's']],
    steps: [{ t: 'ההודעה גדולה. מפרקים אותה ל־**מנות** 1, 2, 3. לכל מנה כותרת עם כתובת יעד.', hi: ['h'], tag: { h: '1 2 3' } },
    { t: 'מנה 1 יוצאת לנתב A. הוא מקבל את **כולה** ורק אז ממשיך. זה [[saf]].', pk: [{ f: 'h', t: 'a', seg: [['net', '1']] }] },
    { t: 'A מסתכל בטבלה ושולח דרך B. מנה 2 יוצאת בינתיים.', pk: [{ f: 'a', t: 'b', seg: [['net', '1']] }, { f: 'h', t: 'a', seg: [['net', '2']] }] },
    { t: 'B עמוס? מנה 2 הולכת דרך C. **מנות שונות יכולות ללכת במסלולים שונים.**', pk: [{ f: 'b', t: 'd', seg: [['net', '1']] }, { f: 'a', t: 'c', seg: [['net', '2']] }, { f: 'h', t: 'a', seg: [['net', '3']] }] },
    { t: 'בגלל זה הן עלולות להגיע **לא לפי הסדר**.', pk: [{ f: 'd', t: 's', seg: [['net', '1']] }, { f: 'c', t: 'd', seg: [['net', '2']] }, { f: 'a', t: 'b', seg: [['net', '3']] }] },
    { t: 'ביעד מרכיבים מחדש: 1, 2, 3. אף נתב לא הכיר את כל הדרך, רק את הצעד הבא.', hi: ['s'], tag: { s: '1 2 3' } }]
  });
  W.delay = el => {
    const st = { pr: 1, q: 5, L: 1500, R: 2, d: 600 }, bar = h('div', { class: 'stack' }), out = h('div', { class: 'cap' });
    const svg = s('svg', { viewBox: '0 0 700 70', class: 'scene' }), car = s('rect', { x: 60, y: 24, width: 10, height: 22, fill: COL.net, rx: 3 });
    svg.append(s('line', { x1: 60, y1: 35, x2: 640, y2: 35, class: 'lk' }), car, s('circle', { cx: 60, cy: 35, r: 14, class: 'stn' }), s('circle', { cx: 640, cy: 35, r: 14, class: 'stn' }));
    let tok = 0; const run = () => {
      const my = ++tok, tx = C.txMs(st.L, st.R), pp = C.propMs(st.d), k = 2200 / (tx + pp), t0 = performance.now();
      if (E.calm()) return;
      const f = n => { if (my !== tok || !svg.isConnected) return; const t = (n - t0) / k, head = Math.min(580, 580 * t / Math.max(pp, .01)), tail = t <= tx ? 0 : Math.min(580, 580 * (t - tx) / Math.max(pp, .01)); car.setAttribute('x', 60 + tail); car.setAttribute('width', Math.max(0, head - tail)); if (t < tx + pp) requestAnimationFrame(f); else car.setAttribute('width', 0); }; requestAnimationFrame(f);
    };
    const draw = () => {
      const p = [['עיבוד', st.pr, 'app'], ['תור', st.q, 'phys'], ['שידור', +C.txMs(st.L, st.R).toFixed(2), 'net'], ['התפשטות', +C.propMs(st.d).toFixed(2), 'tr']], sum = p.reduce((a, x) => a + x[1], 0);
      bar.replaceChildren(...p.map(x => h('div', { style: `flex:${Math.max(x[1], sum * .02)};background:${COL[x[2]]}`, title: x[0] }, x[1] / sum > .12 ? x[0] : '')));
      out.innerHTML = md(p.map(x => `${x[0]}: ${'`' + x[1] + ' ms`'}`).join(' , ') + `<br>סך הכול: ${'`' + sum.toFixed(2) + ' ms`'}. הגדול ביותר כרגע: **${p.slice().sort((a, b) => b[1] - a[1])[0][0]}**.`);
    };
    const on = k => v => { st[k] = v; draw(); };
    draw(); el.append(h('div', { class: 'stage' }, svg), h('p', { class: 'muted' }, 'ההדמיה: המנה יוצאת לקישור (שידור) ונוסעת עד הסוף (התפשטות).'), bar, out,
      slider('עיבוד (ms)', 0, 5, 1, .5, on('pr')), slider('תור (ms)', 0, 40, 5, 1, on('q')), slider('גודל המנה (בתים)', 100, 4000, 1500, 100, on('L')), slider('קצב הקישור (Mbps)', 1, 100, 2, 1, on('R')), slider('מרחק (ק"מ)', 10, 8000, 600, 10, on('d')),
      h('div', { class: 'ctl' }, h('button', { class: 'btn', type: 'button', onclick: run }, 'שלח מנה')));
  };
  W.bottleneck = el => {
    const v = [80, 20, 60], svg = s('svg', { viewBox: '0 0 700 170', class: 'scene' }), out = h('div', { class: 'cap' });
    const draw = () => {
      svg.replaceChildren(); const m = Math.min(...v);
      v.forEach((r, i) => { const hh = 14 + r * 1.2, x = 20 + i * 220; svg.append(s('rect', { x, y: 80 - hh / 2, width: 220, height: hh, fill: 'var(--panel)', stroke: r === m ? COL.bad : 'var(--ink)', 'stroke-width': r === m ? 5 : 3 }), s('rect', { x, y: 80 - (8 + m * 1.2) / 2, width: 220, height: 8 + m * 1.2, fill: COL.tr, opacity: .45 }), txt(x + 110, 85, r + ' Mbps', { class: 'node-n' })); });
      out.innerHTML = md('`throughput = min(' + v.join(', ') + ') = ' + m + ' Mbps`. הצינור הצר קובע, גם אם השאר ענקיים.');
    };
    draw(); el.append(h('div', { class: 'stage' }, svg), out, ...v.map((x, i) => slider('קישור ' + (i + 1), 5, 100, x, 5, n => { v[i] = n; draw(); })));
  };

  // ================= מודל השכבות =================
  const LAY = [
    ['7', 'יישום', 'Application', 'app', 'שירותים למשתמש: דפדפן, דואר. פרוטוקולים: HTTP, SMTP, DNS.', 'Data / Message', 'פורט יישום'],
    ['6', 'הצגה', 'Presentation', 'app', 'ייצוג הנתונים: פורמט, דחיסה, הצפנה. המתרגם.', 'Data', ''],
    ['5', 'שיחה', 'Session', 'app', 'פתיחה, ניהול וסגירה של שיחה.', 'Data', ''],
    ['4', 'תעבורה', 'Transport', 'tr', 'מקצה לקצה בין **יישומים**. TCP ו־UDP. כתובת: פורט.', 'Segment', 'פורט'],
    ['3', 'רשת', 'Network', 'net', 'בין **רשתות**: כתובות לוגיות וניתוב. IP. ההתקן: נתב.', 'Packet', 'IP'],
    ['2', 'קו / קישור נתונים', 'Data Link', 'link', 'בין **שכנים** באותו קישור. Ethernet, מתג, כתובת MAC.', 'Frame', 'MAC'],
    ['1', 'פיזית', 'Physical', 'phys', 'ביטים כאותות: חשמל, אור, רדיו. כבלים.', 'Bits', '']
  ];
  W.layers = el => {
    const cap = h('div', { class: 'cap', html: 'לחץ על שכבה. הצבעים האלה ילוו אותך בכל האתר.' });
    const mk = (l, label) => h('button', { type: 'button', class: 'lay', style: `--c:${COL[l[3]]};--t:${E.inkOn(l[3])}`, onclick: () => cap.innerHTML = md(`**שכבה ${label}: ${l[1]} (${l[2]})**<br>${l[4]}<br>יחידת המידע: ${'`' + l[5] + '`'}${l[6] ? `. כתובת: **${l[6]}**` : ''}`) }, h('b', {}, label), h('span', {}, l[1]), h('i', { dir: 'ltr' }, l[2]));
    const osi = h('div', { class: 'tower' }, h('h4', {}, 'OSI: 7 שכבות'), LAY.map(l => mk(l, l[0])));
    const five = h('div', { class: 'tower five' }, h('h4', {}, 'TCP/IP: 5 שכבות'), [LAY[0], ...LAY.slice(3)].map((l, i) => { const b = mk(l, String(5 - i)); if (!i) b.classList.add('tall'); return b; }));
    el.append(h('div', { class: 'duo tp' }, osi, five), cap);
  };
  W.encaps = el => {
    const SEG = { D: ['app', 'DATA'], T: ['tr', 'TCP'], I: ['net', 'IP'], M: ['link', 'MAC'], F: ['link', 'FCS'] };
    const st = [['app', 'D', 'היישום יוצר הודעה: "תן לי את הדף". זה **המטען**.', 'Data', 'שולח'], ['tr', 'TD', 'שכבת התעבורה מוסיפה כותרת TCP עם **פורטים** ומספר רצף. עכשיו זה **Segment**.', 'Segment', 'שולח'], ['net', 'ITD', 'שכבת הרשת מוסיפה כותרת IP עם **כתובות IP**. עכשיו זה **Packet**.', 'Packet', 'שולח'], ['link', 'MITDF', 'שכבת הקו מוסיפה כותרת MAC **וגם סיומת FCS**. עכשיו זה **Frame**. רק היא מוסיפה משני הצדדים.', 'Frame', 'שולח'], ['phys', 'B', 'השכבה הפיזית הופכת הכול ל**ביטים** ולאותות. היא לא מוסיפה כותרת.', 'Bits', 'בדרך'], ['link', 'MITDF', 'המקבל: בודקים FCS ומורידים את מעטפת ה־MAC. זה **פירוק** (Decapsulation).', 'Frame', 'מקבל'], ['net', 'ITD', 'בודקים שכתובת ה־IP שלי ומורידים את כותרת ה־IP.', 'Packet', 'מקבל'], ['tr', 'TD', 'לפי **הפורט** יודעים לאיזה יישום למסור. מורידים TCP.', 'Segment', 'מקבל'], ['app', 'D', 'היישום קיבל בדיוק את מה שנשלח. כל שכבה דיברה עם השכבה **המקבילה** לה בצד השני.', 'Data', 'מקבל']];
    const head = h('div', { class: 'enc-h' }), row = h('div', { class: 'enc', dir: 'ltr' }); el.append(head, row);
    player(el, st.length, i => {
      const [c, seg, t, name, who] = st[i]; head.innerHTML = `<b style="--c:${COL[c]};--t:${E.inkOn(c)}">${name}</b> ${who}`;
      row.replaceChildren(...(seg === 'B' ? [h('div', { class: 'enc-bits' }, '01001101 01000001 01000011 10110100 11100101')] : [...seg].map(k => h('div', { class: 'enc-s' + (k === 'D' ? ' big' : ''), style: `background:${COL[SEG[k][0]]};color:${E.inkOn(SEG[k][0])}` }, SEG[k][1])))); return t;
    });
  };

  // ================= פיזית =================
  W.signal = el => {
    let bits = '10110', kind = 0, noise = 0; const svg = s('svg', { viewBox: '0 0 700 190', class: 'scene' }), cap = h('div', { class: 'cap' });
    const draw = () => {
      svg.replaceChildren(); const n = bits.length, w = 660 / n; let d = ''; const amp = x => noise * (Math.sin(x * 1.7) + Math.sin(x * .61 + 2) * 1.3) * .42;
      [...bits].forEach((b, i) => {
        const x0 = 20 + i * w; svg.append(txt(x0 + w / 2, 24, b, { class: 'node-n' }), s('line', { x1: x0, y1: 34, x2: x0, y2: 170, class: 'grid' }));
        if (kind === 1) svg.append(s('rect', { x: x0 + 3, y: 60, width: w - 6, height: 80, rx: 10, fill: b === '1' ? '#ffd84d' : 'var(--ink)', opacity: Math.max(.25, 1 - noise / 160) }));
        for (let x = x0; x <= x0 + w; x += 3) {
          const ph = (x - x0), lvl = b === '1' ? 1 : -1; let y = kind === 2 ? 100 - (b === '1' ? 48 : 14) * Math.sin(ph / 5) : 100 - lvl * 42;
          const e = amp(x); if (kind !== 1) y += e; d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
       
      });
      if (kind !== 1) svg.append(s('path', { d, fill: 'none', stroke: [COL.phys, '', COL.tr][kind], 'stroke-width': 4 }));
      cap.innerHTML = md(['נחושת: מתח גבוה = 1, מתח נמוך = 0.', 'סיב: יש אור = 1, אין אור = 0. **הפרעה חשמלית כמעט לא מזיקה לאור**.', 'רדיו: גל חזק = 1, גל חלש = 0.'][kind] + (noise > 25 && kind !== 1 ? ' הרעש מעוות את האות, והמקבל עלול לטעות בביט. לכן צריך **גילוי שגיאות** בשכבת הקו.' : ''));
    };
    const tb = h('div', { class: 'tabs' }, ['חשמל (נחושת)', 'אור (סיב)', 'רדיו (אלחוט)'].map((n, i) => h('button', { type: 'button', 'aria-selected': i === 0, onclick: e => { kind = i; [...tb.children].forEach(b => b.setAttribute('aria-selected', b === e.target)); draw(); } }, n)));
    draw(); el.append(tb, h('div', { class: 'stage' }, svg), cap, h('label', { class: 'fldl' }, 'הביטים: ', h('input', { class: 'inp', dir: 'ltr', value: bits, maxlength: 10, oninput: e => { const v = e.target.value.replace(/[^01]/g, ''); e.target.value = v; bits = v || '0'; draw(); } })), slider('רעש', 0, 100, 0, 5, v => { noise = v; draw(); }));
  };
  W.media = el => {
    const draw = [
      g => { for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { let d = ''; for (let x = 60; x <= 640; x += 4) d += (d ? 'L' : 'M') + x + ' ' + (60 + k * 60 + 16 * Math.sin(x / 22 + j * Math.PI)); g.append(s('path', { d, fill: 'none', stroke: [['var(--phys)', 'var(--link)'], ['var(--net)', 'var(--tr)']][k][j], 'stroke-width': 8, 'stroke-linecap': 'round' })); } },
      g => { [[78, 'var(--ink)', 'מעטה'], [62, '#9aa7b5', 'סיכוך'], [46, '#fff', 'בידוד'], [16, 'var(--link)', 'מוליך']].forEach(([r, f, t], i) => { g.append(s('circle', { cx: 220, cy: 90, r, fill: f, stroke: 'var(--ink)', 'stroke-width': 2 }), s('line', { x1: 220 + r - 4, y1: 30 + i * 40, x2: 430, y2: 30 + i * 40, class: 'grid' }), txt(490, 36 + i * 40, t, { class: 'node-n' })); }); },
      g => { g.append(s('rect', { x: 60, y: 50, width: 580, height: 80, rx: 40, fill: 'none', stroke: 'var(--tr)', 'stroke-width': 8 })); let d = 'M70 90'; for (let i = 0; i < 8; i++) d += 'L' + (110 + i * 70) + ' ' + (i % 2 ? 122 : 58); g.append(s('path', { d, fill: 'none', stroke: '#e8a800', 'stroke-width': 6, 'stroke-linejoin': 'round', class: 'flow' })); },
      g => { for (let i = 1; i < 6; i++) g.append(s('path', { d: `M${200 + i * 60} ${90 - i * 13}Q${215 + i * 66} 90 ${200 + i * 60} ${90 + i * 13}`, fill: 'none', stroke: 'var(--app)', 'stroke-width': 7 - i, 'stroke-linecap': 'round', opacity: 1 - i * .14 })); g.append(s('path', { d: 'M180 140L200 60L220 140M188 110H212', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 5 })); }
    ];
    const T = ['יש 4 זוגות שזורים בכבל Ethernet רגיל. **השזירה** מבטלת הפרעות. זול וקל, אבל רגיש להפרעות ומוגבל במרחק.', 'ארבע שכבות מבפנים החוצה: **מוליך, בידוד, סיכוך מתכתי, מעטה**. הסיכוך מגן מפני רעש. טלוויזיה בכבלים, ובעבר `10BASE2`.', 'האור קופץ בתוך הזכוכית. **מהיר, רחוק, חסין להפרעות**. יקר להתקנה, לכן בעיקר בליבה ובין מבנים.', 'גלי רדיו באוויר. **ניידות** ופריסה מהירה, אבל האות נחלש במרחק ובקירות, יש הפרעות, וחייבים הצפנה.'];
    tabs(el, ['זוג שזור', 'קואקסיאלי', 'סיב אופטי', 'אלחוטי'].map((n, i) => [n, b => { const svg = s('svg', { viewBox: '0 0 700 180', class: 'scene' }), g = s('g'); svg.append(g); draw[i](g); b.append(h('div', { class: 'stage' }, svg), h('div', { class: 'cap', html: md(T[i]) })); }]));
  };
  W.pipe = el => {
    const st = { cap: 100, load: 40, loss: 10 }, svg = s('svg', { viewBox: '0 0 700 140', class: 'scene' }), out = h('div', { class: 'cap' });
    const draw = () => {
      const rate = Math.min(st.cap, st.load), th = +(rate * (1 - st.loss / 100)).toFixed(1), H = v => 10 + v * .9;
      svg.replaceChildren(s('rect', { x: 20, y: 70 - H(st.cap) / 2, width: 660, height: H(st.cap), fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 4 }), s('rect', { x: 20, y: 70 - H(rate) / 2, width: 660, height: H(rate), fill: COL.link, opacity: .6 }), s('rect', { x: 20, y: 70 - H(th) / 2, width: 660, height: H(th), fill: COL.net, opacity: .85 }));
      out.innerHTML = md(`קיבולת (קוטר הצינור): ${'`' + st.cap + ' Mbps`'}. קצב נתונים (מה שזורם): ${'`' + rate + '`'}. תפוקה (מה שהגיע תקין ומועיל): ${'`' + th + '`'}.<br>תמיד מתקיים: **Throughput ≤ Data Rate ≤ Capacity**.`);
    };
    draw(); el.append(h('div', { class: 'stage' }, svg), out, slider('קיבולת', 10, 120, 100, 10, v => { st.cap = v; draw(); }), slider('כמה המשתמשים שולחים', 5, 120, 40, 5, v => { st.load = v; draw(); }), slider('הפרעות ותקורה (%)', 0, 60, 10, 5, v => { st.loss = v; draw(); }));
  };

  // ================= קו =================
  W.frame = el => anatomy(el, { rows: [[{ n: 'Header', w: 3, z: 'כותרת', c: 'link', d: 'כתובת מקור, כתובת יעד ומידע בקרה. עונה על: מי שלח ולמי.' }, { n: 'Payload', w: 6, z: 'מטען', c: 'net', d: 'המידע שהגיע מהשכבה שמעל, בדרך כלל חבילת IP.' }, { n: 'Trailer', w: 2, z: 'סיומת', c: 'link', d: 'ערך לבדיקת שגיאות, למשל CRC.' }]] });
  W.ethframe = el => anatomy(el, {
    rows: [[{ n: 'Preamble', w: 3, z: '7 בתים', c: 'phys', d: 'רצף פתיחה שמעיר את המקבל ומסנכרן את השעון.' }, { n: 'SFD', w: 1.6, z: 'בית 1', c: 'phys', d: 'Start Frame Delimiter: "כאן מתחילה המסגרת".' }, { n: 'Dst MAC', w: 3, z: '6 בתים', c: 'link', d: 'MAC **יעד**. ראשון כדי שהמתג יוכל להחליט מהר לאן להעביר.' }, { n: 'Src MAC', w: 3, z: '6 בתים', c: 'link', d: 'MAC **מקור**. ממנו המתג **לומד** באיזה פורט נמצא השולח.' }, { n: 'Type', w: 2, z: '2 בתים', c: 'link', d: 'סוג או אורך: איזה פרוטוקול במטען. למשל `0x0800` הוא IPv4, `0x0806` הוא ARP.' }, { n: 'Payload', w: 5, z: '46-1500 בתים', c: 'net', d: 'המטען, בדרך כלל חבילת IP. המקסימום 1500 הוא ה־[[mtu]] של Ethernet.' }, { n: 'FCS', w: 2, z: '4 בתים', c: 'link', d: 'ערך [[crc]]. לא תואם? המסגרת נזרקת.' }]],
    hint: 'לחץ על שדה. במצגת מודגשים חמישה: MAC יעד, MAC מקור, סוג/אורך, מטען, FCS.'
  });
  W.parity = el => {
    const d = '10110101'.split(''), flip = new Set(); let even = true; const A = h('div', { class: 'bitrow', dir: 'ltr' }), B = h('div', { class: 'bitrow', dir: 'ltr' }), cap = h('div', { class: 'cap' });
    const draw = () => {
      const p = C.parity(d.join(''), even), tx = [...d, p], rx = tx.map((b, i) => flip.has(i) ? (b === '1' ? '0' : '1') : b), n = C.ones(rx.join('')), bad = (n % 2 === 0) !== even;
      A.replaceChildren(...d.map((b, i) => bitBtn(b, () => { d[i] = b === '1' ? '0' : '1'; draw(); })), h('span', { class: 'bit pb' }, p));
      B.replaceChildren(...rx.map((b, i) => bitBtn(b, () => { flip.has(i) ? flip.delete(i) : flip.add(i); draw(); }, (flip.has(i) ? 'flip ' : '') + (i === 8 ? 'pb' : ''))));
      cap.innerHTML = md(`אצל השולח ${C.ones(d.join(''))} פעמים 1, לכן ביט הזוגיות ${'`' + p + '`'}. אצל המקבל ${n} פעמים 1: **${bad ? 'התגלתה שגיאה' : flip.size ? `${flip.size} ביטים התהפכו והשיטה פספסה!` : 'תקין'}**.${flip.size && flip.size % 2 === 0 ? ' מספר **זוגי** של היפוכים מבטל את עצמו.' : ''}`); cap.classList.toggle('badc', bad);
    };
    draw(); el.append(h('h4', {}, 'השולח (הביט הצבוע הוא ביט הזוגיות)'), A, h('h4', {}, 'המקבל: לחץ על ביט כדי להפוך אותו בדרך'), B, cap, h('div', { class: 'ctl' }, h('button', { class: 'btn ghost', type: 'button', onclick: e => { even = !even; e.target.textContent = even ? 'עבור לזוגיות אי־זוגית' : 'עבור לזוגיות זוגית'; draw(); } }, 'עבור לזוגיות אי־זוגית'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { flip.clear(); draw(); } }, 'נקה שגיאות')));
  };
  W.parity2d = el => {
    const D = ['1010', '1111', '0110', '0010'].map(r => r.split('')), flip = new Set(), g = h('div', { class: 'g2d', dir: 'ltr' }), cap = h('div', { class: 'cap' });
    const full = D.map(r => [...r, C.parity(r.join(''))]); full.push([0, 1, 2, 3, 4].map(c => C.parity(full.map(r => r[c]).join(''))));
    const draw = () => {
      const rx = full.map((r, i) => r.map((b, j) => flip.has(i + '-' + j) ? (b === '1' ? '0' : '1') : b));
      const br = rx.map(r => C.ones(r.join('')) % 2), bc = [0, 1, 2, 3, 4].map(c => C.ones(rx.map(r => r[c]).join('')) % 2), nr = br.filter(Boolean).length, nc = bc.filter(Boolean).length;
      g.replaceChildren(...rx.flatMap((r, i) => r.map((b, j) => bitBtn(b, () => { const k = i + '-' + j; flip.has(k) ? flip.delete(k) : flip.add(k); draw(); }, (i === 4 || j === 4 ? 'pb ' : '') + (br[i] && bc[j] && nr === 1 && nc === 1 ? 'cross ' : br[i] || bc[j] ? 'warn ' : '') + (flip.has(i + '-' + j) ? 'flip' : '')))));
      cap.innerHTML = md(!flip.size ? 'הכול תקין. לחץ על ביט כדי להפוך אותו.' : nr === 1 && nc === 1 && flip.size === 1 ? 'שורה אחת ועמודה אחת נשברו. **המפגש שלהן הוא הביט השגוי**, והופכים אותו בחזרה: תיקון!' : nr || nc ? 'התגלתה שגיאה, אבל יש יותר משגיאה אחת, אז **אי אפשר לדעת בוודאות איפה**.' : 'לא התגלה כלום! 4 שגיאות בפינות מלבן: בכל שורה ועמודה התהפכו שניים.');
    };
    draw(); el.append(g, cap, h('div', { class: 'ctl' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { flip.clear(); draw(); } }, 'נקה'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { flip.clear(); ['1-1', '1-3', '3-1', '3-3'].forEach(x => flip.add(x)); draw(); } }, 'הראה את המלבן הערמומי')));
  };
  W.checksum = el => {
    let a = '0110', b = '1011'; const box = h('div');
    const draw = () => {
      box.replaceChildren(); const k = C.checksum([a, b], 4), l = k.log[0], chk = C.checksum([a, b, k.check], 4);
      const st = [`שני בלוקים: ${'`' + a + '`'} ו־${'`' + b + '`'}. מחברים אותם בבינארי.`, `${'`' + a + ' + ' + b + ' = ' + l.raw + '`'}${l.carry ? ' . יצאו 5 ביטים: יש **נשא**.' : ' . אין נשא.'}`, l.carry ? `**גלגול הנשא**: לוקחים את ה־1 השמאלי ומוסיפים אותו מימין: ${'`' + l.raw.slice(1) + ' + 0001 = ' + l.s + '`'}.` : `בלי נשא הסכום נשאר ${'`' + l.s + '`'}.`, `**משלים ל־1**: הופכים כל ביט. ${'`' + k.sum + '`'} הופך ל־${'`' + k.check + '`'}. זה ה־Checksum.`, `משדרים: ${'`' + a + ' ' + b + ' ' + k.check + '`'}.`, `המקבל מחבר הכול (עם גלגול) ומקבל ${'`' + chk.sum + '`'}. **הכול 1? תקין.** כל תוצאה אחרת היא שגיאה.`];
      player(box, st.length, i => st[i]);
    };
    const inp = (v, f) => h('input', { class: 'inp', dir: 'ltr', value: v, maxlength: 4, 'aria-label': 'בלוק', oninput: e => { e.target.value = e.target.value.replace(/[^01]/g, ''); if (e.target.value.length === 4) { f(e.target.value); draw(); } } });
    draw(); el.append(h('label', { class: 'fldl' }, 'נסה בלוקים משלך (4 ביטים): ', inp(a, v => a = v), inp(b, v => b = v)), box);
  };
  W.crc = el => {
    const D = '1101011', G = '1011', k = C.crc(D, G), r = G.length - 1, st = [`הנתונים ${'`' + D + '`'}, הפולינום ${'`' + G + '`'}. הפולינום באורך ${G.length}, לכן מוסיפים ${r} אפסים: ${'`' + D + '0'.repeat(r) + '`'}.`, ...k.log.map(x => `מיישרים את הפולינום ל־1 הבא (מיקום ${x.i + 1}) ועושים **XOR** (שונה = 1, זהה = 0): ${'`' + x.before + ' XOR ' + G + ' = ' + x.after + '`'}.`), `נשארה שארית ${'`' + k.rem + '`'}. **זה ה־CRC.** משדרים ${'`' + D + k.rem + '`'}.`, 'המקבל מחלק שוב. שארית 0? כנראה תקין. אחרת, שגיאה.'];
    player(el, st.length, i => st[i]);
  };
  W.macview = el => {
    let m = [0xA4, 0xC3, 0xF0, 0x85, 0xAC, 0x2D]; const row = h('div', { class: 'macrow', dir: 'ltr' }), cap = h('div', { class: 'cap' });
    const draw = () => { row.replaceChildren(...m.map((x, i) => h('button', { type: 'button', class: 'macb', style: `--c:${i < 3 ? COL.link : COL.net};--t:${i < 3 ? 'var(--ink)' : '#fff'}`, onclick: () => cap.innerHTML = md(`${'`' + C.hex(x) + ' = ' + C.bin(x >> 4, 4) + ' ' + C.bin(x & 15, 4) + '`'} (${x} בעשרוני). 2 ספרות הקס = 8 ביטים = בית.`) }, C.hex(x)))); };
    cap.innerHTML = md('צהוב: [[oui]] של היצרן (24 ביטים). ירוק: מספר ההתקן (24 ביטים). לחץ על קבוצה כדי לראות ביטים.');
    draw(); el.append(row, cap, h('div', { class: 'ctl' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { m = m.map(() => C.R(0, 255)); m[0] &= 0xFC; draw(); } }, 'כתובת אחרת')));
  };
  W.csma = el => scene(el, {
    h: 250, nodes: [{ id: 'a', x: 130, y: 80, k: 'pc', n: 'A' }, { id: 'b', x: 380, y: 80, k: 'pc', n: 'B' }, { id: 'c', x: 630, y: 80, k: 'pc', n: 'C' }, { id: '1', x: 130, y: 200, k: 'bus' }, { id: '2', x: 380, y: 200, k: 'bus' }, { id: '3', x: 630, y: 200, k: 'bus' }],
    links: [['a', '1'], ['b', '2'], ['c', '3'], ['1', '2'], ['2', '3']],
    steps: [{ t: 'A, B ו־C חולקים כבל אחד. כמו חדר שיחה עם כולם.', hi: ['1', '2', '3'] }, { t: '**Carrier Sense**: A מקשיב. שקט? אפשר לדבר.', hi: ['a'], tag: { a: 'שקט?' } }, { t: 'A משדר. B רוצה גם, אבל שומע שהקו תפוס ו**ממתין**.', pk: [{ f: '1', t: '3', via: ['2'], seg: [['link', 'A']], dy: 0 }], tag: { b: 'ממתין' } }, { t: 'עכשיו A ו־C מתחילים **באותו רגע**. שניהם שמעו שקט.', pk: [{ f: '1', t: '2', seg: [['link', 'A']], dy: 0 }, { f: '3', t: '2', seg: [['app', 'C']], dy: 0 }] }, { t: '**Collision Detection**: האותות התנגשו. שניהם מזהים ומפסיקים מיד.', hi: ['a', 'c'], tag: { b: 'התנגשות!' } }, { t: '**Backoff**: כל אחד מגריל זמן המתנה אחר. A הגריל 2, C הגריל 5.', tag: { a: 'ממתין 2', c: 'ממתין 5' } }, { t: 'A מסיים ראשון, מקשיב ומשדר בהצלחה. היום, עם מתג וקישור ייעודי לכל מחשב, אין התנגשויות.', pk: [{ f: '1', t: '3', via: ['2'], seg: [['link', 'A']], dy: 0 }] }]
  });
  W.switchlearn = el => {
    const T = (rows, hi) => ({ title: 'טבלת MAC של המתג', head: ['MAC', 'פורט'], rows: rows.map((r, i) => ({ c: r, hi: i === hi })) }), A = ['`AA`', '1'], B = ['`BB`', '2'], CC = ['`CC`', '3'];
    scene(el, {
      h: 290, nodes: [{ id: 'sw', x: 380, y: 140, k: 'switch', n: 'מתג' }, { id: 'a', x: 110, y: 60, k: 'pc', n: 'A', s: 'MAC AA' }, { id: 'b', x: 650, y: 60, k: 'pc', n: 'B', s: 'MAC BB' }, { id: 'c', x: 110, y: 210, k: 'pc', n: 'C', s: 'MAC CC' }, { id: 'd', x: 650, y: 210, k: 'pc', n: 'D', s: 'MAC DD' }],
      links: [['a', 'sw', 'port 1'], ['b', 'sw', 'port 2'], ['c', 'sw', 'port 3'], ['d', 'sw', 'port 4']],
      steps: [{ t: 'המתג נדלק. הטבלה **ריקה**. אף אחד לא הגדיר לו כלום.', table: T([['אין', 'אין']]) },
      { t: 'A שולח ל־B. המסגרת נכנסת בפורט 1.', pk: [{ f: 'a', t: 'sw', seg: [['link', 'AA→BB']] }], table: T([['אין', 'אין']]) },
      { t: '**לומד מהמקור**: כתובת `AA` הגיעה מפורט 1, רושם. **בודק את היעד**: `BB` לא בטבלה.', hi: ['sw'], table: T([A], 0) },
      { t: 'יעד לא ידוע? **Flooding**: לכל הפורטים חוץ מפורט הכניסה. C ו־D יתעלמו.', pk: [{ f: 'sw', t: 'b', seg: [['link', 'AA→BB']] }, { f: 'sw', t: 'c', seg: [['link', 'AA→BB']] }, { f: 'sw', t: 'd', seg: [['link', 'AA→BB']] }], table: T([A]) },
      { t: 'B עונה ל־A. המתג **לומד** ש־`BB` בפורט 2.', pk: [{ f: 'b', t: 'sw', seg: [['link', 'BB→AA']] }], table: T([A, B], 1) },
      { t: 'היעד `AA` **ידוע**: שולחים רק לפורט 1. בלי הצפה.', pk: [{ f: 'sw', t: 'a', seg: [['link', 'BB→AA']] }], table: T([A, B], 0) },
      { t: 'C שולח ל־A: לומדים `CC` בפורט 3 ומעבירים רק לפורט 1.', pk: [{ f: 'c', t: 'a', via: ['sw'], seg: [['link', 'CC→AA']] }], table: T([A, B, CC], 2) },
      { t: 'הכלל: **לומדים מהמקור, מעבירים לפי היעד, מציפים אם לא יודעים.** רשומות מתיישנות ונמחקות אחרי זמן.', hi: ['sw'], table: T([A, B, CC]) }]
    });
  };

  // ================= רשת =================
  W.besteffort = el => {
    const box = h('div', { class: 'duo tp' }), cap = h('div', { class: 'cap', html: 'שלח 8 חבילות וראה מה IP עלול לעשות להן.' });
    const run = () => {
      let a = [1, 2, 3, 4, 5, 6, 7, 8], r = []; a.forEach(x => { if (Math.random() < .15) return; r.push(x); if (Math.random() < .12) r.push(x); }); for (let i = 1; i < r.length; i++) if (Math.random() < .3) [r[i - 1], r[i]] = [r[i], r[i - 1]];
      const lost = a.filter(x => !r.includes(x)), dup = a.filter(x => r.filter(y => y === x).length > 1), ord = r.some((x, i) => i && x < r[i - 1]);
      const row = (t, x) => h('div', {}, h('h4', {}, t), h('div', { class: 'bitrow', dir: 'ltr' }, x.map(n => h('span', { class: 'bit pk' + (dup.includes(n) && t !== 'נשלחו' ? ' flip' : '') }, n))));
      box.replaceChildren(row('נשלחו', a), row('הגיעו', r)); cap.innerHTML = md(`אבדו: ${lost.length ? '`' + lost.join(', ') + '`' : 'אין'}. כפולות: ${dup.length ? '`' + dup.join(', ') + '`' : 'אין'}. סדר: **${ord ? 'התבלבל' : 'נשמר הפעם, במקרה'}**. IP לא מתקן. מי שצריך סדר ואמינות משתמש ב־TCP.`);
    };
    el.append(box, cap, h('div', { class: 'ctl' }, h('button', { class: 'btn', type: 'button', onclick: run }, 'שלח 8 חבילות')));
  };
  W.iphdr = el => anatomy(el, {
    rows: [
      [{ n: 'Version', b: 4, d: 'גרסת IP. ב־IPv4 הערך `4`.' }, { n: 'IHL', b: 4, d: 'אורך הכותרת ב**מילים של 32 ביטים** (4 בתים). מינימום `5`, כלומר 20 בתים. מקסימום `15`, כלומר 60.' }, { n: 'TOS', b: 8, d: 'סוג שירות. לא מפורט במצגת.', c: 'base' }, { n: 'Total Length', b: 16, d: 'אורך החבילה כולה בבתים. לא מפורט במצגת.', c: 'base' }],
      [{ n: 'Identification', b: 16, d: 'מספר שמזהה חלקים של אותה חבילה בפיצול.', c: 'base' }, { n: 'Flags', b: 3, d: 'כאן נמצא [[df|DF]]: אל תפצל.', c: 'base' }, { n: 'Fragment Offset', b: 13, d: 'איפה החלק הזה בחבילה המקורית.', c: 'base' }],
      [{ n: 'TTL', b: 8, d: '[[ttl]]: יורד ב־1 **בכל נתב**. ב־0 נזרקת. מונע לולאות אינסופיות.' }, { n: 'Protocol', b: 8, d: 'מי בשכבה מעל: `6` הוא TCP, `17` הוא UDP.' }, { n: 'Header Checksum', b: 16, d: 'בדיקת שגיאות **של הכותרת בלבד**. מחושב מחדש בכל נתב, כי ה־TTL השתנה.' }],
      [{ n: 'Source IP', b: 32, d: 'כתובת המקור. **לא משתנה בדרך**, חוץ מאשר ב־NAT.' }], [{ n: 'Destination IP', b: 32, d: 'כתובת היעד. לפיה כל נתב מחליט.' }], [{ n: 'Payload', b: 32, z: 'מטען', c: 'tr', d: 'המקטע של TCP או UDP. שכבת הרשת לא נוגעת בו.' }]],
    hint: 'כל שורה היא 32 ביטים (4 בתים). לחץ על שדה. ירוק: שדות מהמצגת.'
  });
  W.ttl = el => scene(el, {
    h: 250, nodes: [{ id: 'h', x: 80, y: 130, k: 'pc', n: 'שולח' }, { id: 'a', x: 280, y: 130, k: 'router', n: 'R1' }, { id: 'b', x: 480, y: 60, k: 'router', n: 'R2' }, { id: 'c', x: 480, y: 190, k: 'router', n: 'R3' }, { id: 's', x: 690, y: 130, k: 'server', n: 'יעד' }], links: [['h', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'a'], ['b', 's']],
    steps: [{ t: 'יש תקלה בטבלאות: הנתבים שולחים בעיגול. החבילה יוצאת עם `TTL=4`.', hi: ['h'], tag: { h: 'TTL=4' } }, { t: 'R1 מוריד: `TTL=3`.', pk: [{ f: 'h', t: 'a', seg: [['net', 'TTL 4']] }], hi: ['a'] }, { t: 'R2 מוריד: `TTL=2`.', pk: [{ f: 'a', t: 'b', seg: [['net', 'TTL 3']] }] }, { t: 'R3 מוריד: `TTL=1`. החבילה חוזרת אחורה!', pk: [{ f: 'b', t: 'c', seg: [['net', 'TTL 2']] }] }, { t: 'R1 מוריד ל־`0` ו**זורק**. בלי TTL היא הייתה מסתובבת לנצח.', pk: [{ f: 'c', t: 'a', seg: [['bad', 'TTL 1']] }], tag: { a: 'TTL=0' } }]
  });
  const bitsRow = (n, p, cls) => h('div', { class: 'b32', dir: 'ltr' }, [...C.bin(n, 32)].map((b, i) => h('i', { class: (i < p ? 'n' : 'h') + (i % 8 === 7 ? ' gap' : '') + (b === '1' ? ' one' : '') + (cls || '') }, b)));
  W.andmask = el => {
    let a = C.parseIP('192.168.1.45'), p = 24; const box = h('div'), cap = h('div', { class: 'cap' });
    const line = (t, n) => h('div', { class: 'bl' }, h('b', {}, t), h('code', { dir: 'ltr' }, C.ip(n)), bitsRow(n, p));
    const draw = () => { const m = C.mask(p), n = (a & m) >>> 0; box.replaceChildren(line('כתובת', a), line('מסכה', m), h('div', { class: 'andl' }, 'AND: רק 1 עם 1 נותן 1'), line('רשת', n)); cap.innerHTML = md(`ירוק: ${p} ביטי **רשת**. אפור: ${32 - p} ביטי **מארח**. המסכה שומרת את הירוקים ומאפסת את האפורים. כתובת הרשת: ${'`' + C.ip(n) + '/' + p + '`'}.`); };
    draw(); el.append(h('label', { class: 'fldl' }, 'כתובת IP: ', h('input', { class: 'inp', dir: 'ltr', value: C.ip(a), oninput: e => { const v = C.parseIP(e.target.value); e.target.setAttribute('aria-invalid', v === null); if (v !== null) { a = v; draw(); } } })), slider('קידומת', 8, 30, 24, 1, v => { p = v; draw(); }, v => '/' + v), box, cap);
  };
  W.classes = el => {
    const out = h('div', { class: 'cap' }), bar = h('div', { class: 'stack', dir: 'ltr' }, [['A', 126, 'phys'], ['B', 64, 'link'], ['C', 32, 'net'], ['D', 16, 'tr'], ['E', 16, 'app']].map(([n, w, c]) => h('div', { style: `flex:${w};background:${COL[c]};color:${E.inkOn(c)}` }, n)));
    const M = { A: '`255.0.0.0` כלומר `/8`. רשתות ענק.', B: '`255.255.0.0` כלומר `/16`. רשתות בינוניות.', C: '`255.255.255.0` כלומר `/24`. רשתות קטנות.', D: 'אין מסכה. Multicast.', E: 'אין מסכה. שמור וניסיוני.' };
    const f = v => { const k = C.klass(v); out.innerHTML = md(k ? `${'`' + v + '.x.x.x`'} שייך למחלקה **${k}**. ${M[k]}${v === 10 ? ' וגם: 10 הוא טווח **פרטי**.' : v === 172 ? ' וגם: `172.16` עד `172.31` הם **פרטיים**.' : v === 192 ? ' וגם: `192.168` הוא **פרטי**.' : ''}` : v === 127 ? '`127.x.x.x` הוא **Loopback**: המחשב מדבר עם עצמו. לכן A נגמר ב־126.' : '`0` שמור.'); };
    f(192); el.append(bar, out, slider('אוקטט ראשון', 0, 255, 192, 1, f));
  };
  W.slicer = el => {
    const bar = h('div', { class: 'slice', dir: 'ltr' }), tb = h('div'), cap = h('div', { class: 'cap' });
    const f = n => { const k = 2 ** n, p = 24 + n, sz = 256 / k, cl = ['net', 'tr', 'app', 'phys']; bar.replaceChildren(...Array.from({ length: k }, (_, i) => h('div', { style: `background:${COL[cl[i % 4]]}` }, k <= 8 ? '.' + i * sz : ''))); cap.innerHTML = md(`שאלנו ${n} ביטים: ${'`2^' + n + ' = ' + k + '`'} תת־רשתות, כל אחת ${'`/' + p + '`'}. בכל אחת ${'`2^' + (32 - p) + ' = ' + sz + '`'} כתובות ו־${'`' + (sz - 2) + '`'} מארחים. מסכה: ${'`' + C.ip(C.mask(p)) + '`'}, גודל בלוק: ${'`256 - ' + (C.mask(p) & 255) + ' = ' + sz + '`'}.`); tb.replaceChildren(tableEl({ head: ['#', 'רשת', 'מארחים', 'Broadcast'], rows: Array.from({ length: Math.min(k, 8) }, (_, i) => [String(i + 1), '`192.168.10.' + i * sz + '/' + p + '`', '`.' + (i * sz + 1) + ' - .' + (i * sz + sz - 2) + '`', '`.' + (i * sz + sz - 1) + '`']) }), k > 8 ? h('p', { class: 'muted' }, `מוצגות 8 מתוך ${k}.`) : ''); };
    f(2); el.append(h('p', { html: md('חותכים את `192.168.10.0/24` כמו פיצה:') }), bar, slider('ביטים לשאול', 0, 5, 2, 1, f), cap, tb);
  };
  W.subcalc = el => {
    const out = h('div'), ip = h('input', { class: 'inp', dir: 'ltr', value: '192.168.10.77', 'aria-label': 'כתובת IP' }), pf = h('input', { class: 'inp short', dir: 'ltr', value: '26', 'aria-label': 'קידומת' });
    const f = () => {
      const a = C.parseIP(ip.value), p = +pf.value.replace('/', ''); ip.setAttribute('aria-invalid', a === null); if (a === null || !(p >= 1 && p <= 32)) { out.replaceChildren(h('p', { class: 'muted' }, 'הקלד כתובת תקינה (ארבעה מספרים 0 עד 255) וקידומת 1 עד 32.')); return; }
      const r = C.subnet(a, p), oc = Math.min(3, Math.floor((p - 1) / 8)), sh = 24 - oc * 8, mo = (r.mask >>> sh) & 255, v = (a >>> sh) & 255, bl = 256 - mo, q = x => '`' + x + '`';
      out.replaceChildren(tableEl({ head: ['מה', 'תשובה', 'איך'], rows: [['מסכה', q(C.ip(r.mask)), `${p} אחדות ו־${32 - p} אפסים`], ['גודל בלוק', q(bl), q(`256 - ${mo}`) + ` (אוקטט ${oc + 1})`], ['כתובת רשת', q(C.ip(r.net)), `הכפולה של ${bl} שלפני ${v}: ${q(Math.floor(v / bl) * bl)}`], ['Broadcast', q(C.ip(r.bc)), 'אחת לפני הרשת הבאה'], ['מארח ראשון', q(C.ip(r.first)), p <= 30 ? 'רשת + 1' : 'חריג'], ['מארח אחרון', q(C.ip(r.last)), p <= 30 ? 'Broadcast - 1' : 'חריג'], ['כתובות', q(r.size), q('2^' + (32 - p))], ['מארחים', q(r.hosts), p <= 30 ? q(`2^${32 - p} - 2`) : 'חריג של /31 ו־/32'], ['סוג', C.isPrivate(a) ? 'פרטית' : 'לא בטווח פרטי', 'RFC 1918'], ['מחלקה', C.klass(a >>> 24) || 'אין', 'לפי האוקטט הראשון']] }), h('div', { class: 'bl' }, bitsRow(a, p)));
    };
    ip.oninput = pf.oninput = f; f(); el.append(h('div', { class: 'fldl' }, ip, ' / ', pf), out);
  };
  W.dora = el => scene(el, {
    h: 250, nodes: [{ id: 'c', x: 120, y: 120, k: 'phone', n: 'לקוח חדש', s: 'port 68' }, { id: 'sw', x: 380, y: 120, k: 'switch', n: 'רשת מקומית' }, { id: 's', x: 640, y: 120, k: 'server', n: 'שרת DHCP', s: 'port 67' }], links: [['c', 'sw'], ['sw', 's']],
    steps: [{ t: 'הטלפון הצטרף לרשת. **אין לו כתובת IP** והוא לא יודע מי השרת.', tag: { c: '0.0.0.0' } }, { t: '**D - Discover**: צועק לכולם (Broadcast) "יש פה שרת DHCP?"', pk: [{ f: 'c', t: 's', via: ['sw'], seg: [['app', 'DISCOVER']] }] }, { t: '**O - Offer**: השרת מציע: "קח `192.168.1.20`".', pk: [{ f: 's', t: 'c', via: ['sw'], seg: [['app', 'OFFER .20']] }] }, { t: '**R - Request**: הלקוח מבקש רשמית את הכתובת. גם זה לכולם, כדי ששרתים אחרים ידעו שההצעה שלהם נדחתה.', pk: [{ f: 'c', t: 's', via: ['sw'], seg: [['app', 'REQUEST .20']] }] }, { t: '**A - ACK**: אושר. הלקוח מקבל IP, מסכה, שער ברירת מחדל, DNS וזמן חכירה.', pk: [{ f: 's', t: 'c', via: ['sw'], seg: [['app', 'ACK']] }] }, { t: 'מוכן לגלוש. לפני שהחכירה נגמרת הלקוח ינסה **לחדש** אותה.', tag: { c: '192.168.1.20' }, hi: ['c'] }]
  });
  W.lpm = el => {
    const R = [{ net: '192.168.1.0', p: 24, via: 'Direct', i: 'eth0' }, { net: '192.168.1.0', p: 26, via: '192.168.1.2', i: 'eth0' }, { net: '10.0.0.0', p: 8, via: '10.1.1.1', i: 'eth1' }, { net: '172.16.5.0', p: 28, via: '10.1.1.254', i: 'eth1' }, { net: '0.0.0.0', p: 0, via: '203.0.113.1', i: 'eth2' }], out = h('div'), cap = h('div', { class: 'cap' });
    const inp = h('input', { class: 'inp', dir: 'ltr', value: '192.168.1.50', 'aria-label': 'כתובת יעד', oninput: () => f() });
    const f = () => { const a = C.parseIP(inp.value); inp.setAttribute('aria-invalid', a === null); if (a === null) return; const b = C.lpm(a, R); out.replaceChildren(tableEl({ head: ['רשת יעד', 'קידומת', 'הנתב הבא', 'ממשק', 'מתאים?'], rows: R.map(r => ({ hi: r === b, c: ['`' + r.net + '`', '`/' + r.p + '`', '`' + r.via + '`', '`' + r.i + '`', C.lpm(a, [r]) ? (r === b ? '**כן, מנצח**' : 'כן') : 'לא'] })) })); cap.innerHTML = md(`מתאימות ${R.filter(r => C.lpm(a, [r])).length} שורות. הקידומת הארוכה ביותר היא ${'`/' + b.p + '`'}, לכן יוצאים מ־${'`' + b.i + '`'}${b.p === 0 ? ' (ברירת מחדל: לא נמצא משהו טוב יותר)' : ''}.`); };
    f(); el.append(h('label', { class: 'fldl' }, 'כתובת יעד: ', inp), h('div', { class: 'chips' }, ['192.168.1.50', '192.168.1.200', '10.9.9.9', '172.16.5.14', '172.16.5.16', '8.8.8.8'].map(x => h('button', { type: 'button', class: 'chip', dir: 'ltr', onclick: () => { inp.value = x; f(); } }, x))), out, cap);
  };
  W.hopmac = el => {
    const f = (a, b, ttl) => [['link', a + '→' + b], ['net', 'IP A→B  TTL ' + ttl]];
    scene(el, {
      w: 860, h: 240, nodes: [{ id: 'a', x: 90, y: 130, k: 'pc', n: 'A', s: '10.0.1.5|MAC: aa' }, { id: 'r', x: 320, y: 130, k: 'router', n: 'R1', s: 'MAC: r1 / r2' }, { id: 't', x: 560, y: 130, k: 'router', n: 'R2', s: 'MAC: t1 / t2' }, { id: 'b', x: 780, y: 130, k: 'server', n: 'B', s: '10.0.9.7|MAC: bb' }], links: [['a', 'r'], ['r', 't'], ['t', 'b']],
      steps: [{ t: 'A רוצה לשלוח ל־B. B ברשת אחרת, לכן A פונה ל**נתב** שלו.', hi: ['a', 'r'] }, { t: 'קפיצה 1: **MAC יעד הוא הנתב** (`r1`), אבל **IP יעד הוא B**. שים לב להבדל!', pk: [{ f: 'a', t: 'r', seg: f('aa', 'r1', 64) }] }, { t: 'R1 מוריד את המסגרת הישנה, קורא IP, מפחית TTL, ובונה **מסגרת חדשה**: `r2` אל `t1`.', hi: ['r'], pk: [{ f: 'r', t: 't', seg: f('r2', 't1', 63) }] }, { t: 'R2 עושה אותו דבר. עכשיו B שכן שלו, ולכן MAC יעד הוא `bb`.', hi: ['t'], pk: [{ f: 't', t: 'b', seg: f('t2', 'bb', 62) }] }, { t: 'הגיע. **MAC התחלף בכל קפיצה, IP נשאר זהה כל הדרך.** זו שאלת מבחן קלאסית.', hi: ['b'] }]
    });
  };
  W.dijk = el => {
    const P = { R1: [90, 150], R2: [350, 45], R5: [350, 150], R3: [610, 150], R4: [350, 265] }, Ed = [['R1', 'R2', 2], ['R1', 'R5', 4], ['R1', 'R4', 7], ['R2', 'R5', 1], ['R2', 'R3', 3], ['R5', 'R3', 2], ['R5', 'R4', 3], ['R3', 'R4', 1]], N = ['R1', 'R2', 'R3', 'R4', 'R5'], k = C.dijkstra(N, Ed, 'R1');
    const svg = s('svg', { viewBox: '0 0 700 310', class: 'scene' }), side = h('div', { class: 'side' }); el.append(h('div', { class: 'stage' }, svg), side);
    const T = ['**אתחול**: המרחק לעצמי 0, לכל השאר אינסוף.', '**R1** מאושר. מעדכנים שכנים ישירים: `R2=2`, `R5=4`, `R4=7`. ל־R3 אין קישור ישיר.', 'הזול ביותר שלא טופל: **R2** (2). דרכו: `R5 = 2+1 = 3` (עדיף על 4), `R3 = 2+3 = 5`.', 'הזול הבא: **R5** (3). דרכו: `R4 = 3+3 = 6` (עדיף על 7), `R3 = 3+2 = 5` (אותו דבר, לא משנים).', 'הבא: **R3** (5). דרכו ל־R4: `5+1 = 6`, שווה, לא משנים.', 'אחרון: **R4** (6). סיימנו. הקווים העבים הם [[spt]]. אל R3 יוצאים דרך R2.'];
    player(el, k.rows.length, i => {
      const r = k.rows[i]; svg.replaceChildren();
      Ed.forEach(([a, b, w]) => { const on = (r.prev[a] === b && r.done.includes(a)) || (r.prev[b] === a && r.done.includes(b)), [x1, y1] = P[a], [x2, y2] = P[b]; svg.append(s('line', { x1, y1, x2, y2, class: 'lk', style: on ? 'stroke:var(--net);stroke-width:8' : '' }), s('circle', { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, r: 14, class: 'stn' }), txt((x1 + x2) / 2, (y1 + y2) / 2 + 6, String(w), { class: 'node-n' })); });
      N.forEach(n => { const [x, y] = P[n], d = r.d[n]; svg.append(s('circle', { cx: x, cy: y, r: 25, fill: n === r.pick ? COL.link : r.done.includes(n) ? COL.net : 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 4 }), txt(x, y + 6, n, { class: 'node-n', style: r.done.includes(n) && n !== r.pick ? 'fill:#fff' : '' }), txt(x + (n === 'R5' ? 38 : 0), y + (n === 'R2' ? -32 : n === 'R5' ? 34 : 46), i === 0 && n !== 'R1' ? '∞' : d === Infinity ? (n === 'R1' ? '0' : '∞') : String(d), { class: 'node-s' })); });
      side.replaceChildren(tableEl({ head: ['צעד', 'נבחר', 'R2', 'R3', 'R4', 'R5'], rows: k.rows.slice(0, i + 1).map((x, j) => ({ hi: j === i, c: [String(j), x.pick || 'אתחול', ...['R2', 'R3', 'R4', 'R5'].map(n => '`' + (x.d[n] === Infinity ? '∞' : x.d[n]) + '`')] })) }));
      return T[i];
    });
  };
  W.arp = el => tabs(el, [['אותה רשת', b => {
    const T = r => ({ title: 'מטמון ARP של A', head: ['IP', 'MAC'], rows: [r] }), no = ['`192.168.1.20`', 'לא ידוע'], yes = ['`192.168.1.20`', '`AA:BB:CC:DD:EE:FF`'];
    scene(b, { h: 280, nodes: [{ id: 'a', x: 110, y: 80, k: 'pc', n: 'A', s: '192.168.1.10' }, { id: 'sw', x: 380, y: 140, k: 'switch', n: 'מתג' }, { id: 'b', x: 650, y: 60, k: 'pc', n: 'B', s: '192.168.1.20' }, { id: 'c', x: 650, y: 200, k: 'pc', n: 'C', s: '192.168.1.30' }], links: [['a', 'sw'], ['b', 'sw'], ['c', 'sw']], steps: [{ t: 'A יודע את ה־**IP** של B, אבל כדי לבנות מסגרת הוא צריך **MAC**.', hi: ['a'], table: T(no) }, { t: '**ARP Request ב־Broadcast**: "למי יש `192.168.1.20`? השיבו ל־`192.168.1.10`". MAC יעד: `FF:FF:FF:FF:FF:FF`.', pk: [{ f: 'a', t: 'b', via: ['sw'], seg: [['link', 'WHO HAS .20?']] }, { f: 'a', t: 'c', via: ['sw'], seg: [['link', 'WHO HAS .20?']] }], table: T(no) }, { t: 'C רואה שזה לא הוא ומתעלם. B מזהה את עצמו.', hi: ['b'], tag: { c: 'לא אני' , b: 'זה אני!' }, table: T(no) }, { t: '**ARP Reply ב־Unicast**: B עונה רק ל־A עם ה־MAC שלו.', pk: [{ f: 'b', t: 'a', via: ['sw'], seg: [['link', 'AA:BB:CC...']] }], table: T(no) }, { t: 'A שומר ב**מטמון ARP** כדי לא לשאול שוב. הרשומה תפוג אחרי זמן.', hi: ['a'], table: T(yes) }, { t: 'עכשיו אפשר לשלוח את המסגרת.', pk: [{ f: 'a', t: 'b', via: ['sw'], seg: [['link', 'MAC B'], ['net', 'IP B']] }], table: T(yes) }] });
  }], ['רשת אחרת', b => scene(b, { h: 240, nodes: [{ id: 'a', x: 90, y: 120, k: 'pc', n: 'A', s: '192.168.1.10' }, { id: 'r', x: 380, y: 120, k: 'router', n: 'Gateway', s: '192.168.1.1' }, { id: 's', x: 670, y: 120, k: 'server', n: 'שרת', s: '8.8.8.8' }], links: [['a', 'r'], ['r', 's']], steps: [{ t: 'A רוצה את `8.8.8.8`. הוא עושה AND עם המסכה ורואה: **רשת אחרת**.', hi: ['a'] }, { t: 'לכן הוא שואל ARP על **הנתב**, לא על היעד: "למי יש `192.168.1.1`?"', pk: [{ f: 'a', t: 'r', seg: [['link', 'WHO HAS .1?']] }] }, { t: 'הנתב עונה עם ה־MAC שלו.', pk: [{ f: 'r', t: 'a', seg: [['link', 'MAC R']] }] }, { t: 'המסגרת: **MAC יעד = נתב, IP יעד = 8.8.8.8**.', pk: [{ f: 'a', t: 'r', seg: [['link', 'MAC R'], ['net', '8.8.8.8']] }] }, { t: 'הנתב ממשיך, ועושה ARP משלו בקישור הבא. **ARP לא עובר נתבים.**', pk: [{ f: 'r', t: 's', seg: [['link', 'MAC ?'], ['net', '8.8.8.8']] }] }] })]]);
  W.nat = el => {
    const T = n => ({ title: 'טבלת NAT', head: ['פנימי', 'ציבורי', 'יעד'], rows: n ? [['`192.168.1.5:3000`', '`203.0.113.1:40001`', '`93.184.216.34:80`']] : [['ריקה', '', '']] });
    scene(el, { w: 860, h: 250, nodes: [{ id: 'a', x: 100, y: 130, k: 'pc', n: 'מחשב בבית', s: '192.168.1.5' }, { id: 'r', x: 400, y: 130, k: 'router', n: 'נתב NAT', s: '203.0.113.1' }, { id: 's', x: 740, y: 130, k: 'server', n: 'שרת', s: '93.184.216.34' }], links: [['a', 'r', 'פרטי'], ['r', 's', 'אינטרנט ציבורי']], steps: [{ t: '**1.** המחשב שולח בקשה מהכתובת הפרטית שלו, פורט 3000.', pk: [{ f: 'a', t: 'r', seg: [['net', '192.168.1.5'], ['tr', ':3000']] }], table: T(0) }, { t: '**2.** כתובת פרטית לא מנותבת באינטרנט. הנתב **מחליף את המקור** לכתובת הציבורית ולפורט חדש, ורושם בטבלה.', hi: ['r'], table: T(1) }, { t: 'השרת רואה רק את `203.0.113.1:40001`. הוא לא יודע מי בפנים.', pk: [{ f: 'r', t: 's', seg: [['net', '203.0.113.1'], ['tr', ':40001']] }], table: T(1) }, { t: '**3.** השרת עונה לכתובת הציבורית ולפורט 40001.', pk: [{ f: 's', t: 'r', seg: [['net', '→203.0.113.1'], ['tr', ':40001']] }], table: T(1) }, { t: '**4.** הנתב מחפש 40001 בטבלה ו**מחליף את היעד** בחזרה ל־`192.168.1.5:3000`.', pk: [{ f: 'r', t: 'a', seg: [['net', '→192.168.1.5'], ['tr', ':3000']] }], table: T(1) }, { t: 'מישהו מבחוץ יוזם חיבור? **אין שורה בטבלה, אז אין לאן למסור.** לכן P2P מסתבך וצריך [[portfwd]].', hi: ['r'], pk: [{ f: 's', t: 'r', seg: [['bad', ':5555 ?']], drop: 1 }], table: T(1) }] });
  };

  // ================= תעבורה =================
  W.demux = el => {
    const apps = [['דפדפן', 443], ['דואר', 25], ['DNS', 53], ['SSH', 22], ['אתר לא מוצפן', 80], ['קבצים FTP', 21]]; let cur, ok = 0, n = 0;
    const pk = h('div', { class: 'demux-p', dir: 'ltr' }), cap = h('div', { class: 'cap' }), g = h('div', { class: 'demux' });
    const next = () => { cur = C.pick(apps); pk.innerHTML = `IP <b>192.168.1.5</b> &nbsp; Dst port <b>${cur[1]}</b>`; };
    apps.forEach(a => g.append(h('button', { type: 'button', class: 'btn ghost', onclick: () => { n++; const y = a === cur; ok += y; cap.innerHTML = md(`${y ? 'נכון!' : `לא. פורט ${'`' + cur[1] + '`'} שייך ל־**${cur[0]}**.`} ניקוד: ${ok} מתוך ${n}.`); cap.classList.toggle('badc', !y); next(); } }, a[0])));
    next(); cap.innerHTML = 'אתה שכבת התעבורה. הגיע מקטע: לאיזה יישום למסור?'; el.append(pk, g, cap);
  };
  W.udphdr = el => anatomy(el, { rows: [[{ n: 'Source Port', b: 16, c: 'tr', d: 'פורט היישום השולח.' }, { n: 'Dest Port', b: 16, c: 'tr', d: 'פורט היישום המקבל.' }], [{ n: 'Length', b: 16, c: 'tr', d: 'אורך הדטגרם: כותרת ונתונים.' }, { n: 'Checksum', b: 16, c: 'tr', d: 'גילוי שגיאות. אופציונלי ב־IPv4, וחובה ככלל ב־IPv6.' }], [{ n: 'Data', b: 32, z: 'נתונים', c: 'app', d: 'נתוני היישום.' }]], hint: 'כל הכותרת: 4 שדות של 16 ביטים = 64 ביטים = **8 בתים**. זהו.' });
  W.tcphdr = el => anatomy(el, {
    rows: [[{ n: 'Source Port', b: 16, c: 'tr', d: 'פורט היישום השולח.' }, { n: 'Dest Port', b: 16, c: 'tr', d: 'פורט היישום המקבל.' }], [{ n: 'Sequence Number', b: 32, c: 'tr', d: 'מיקום **הבית הראשון** של המקטע בזרם.' }], [{ n: 'Acknowledgement Number', b: 32, c: 'tr', d: 'הבית **הבא** שאני מצפה לו.' }], [{ n: 'Offset', b: 4, c: 'base', d: 'אורך הכותרת. לא מופיע בטבלת המצגת.' }, { n: 'Res', b: 6, c: 'base', d: 'שמור.' }, { n: 'Flags', b: 6, c: 'tr', d: '`SYN` פתיחה, `ACK` אישור, `FIN` סגירה, `RST` ניתוק. יש גם `PSH` ו־`URG`. לפי המצגת: 6 ביטים.' }, { n: 'Window Size', b: 16, c: 'tr', d: 'כמה מקום פנוי בחוצץ שלי: [[rwnd]]. לבקרת זרימה.' }], [{ n: 'Checksum', b: 16, c: 'tr', d: 'גילוי שגיאות ב**כותרת ובנתונים** (בניגוד ל־IP, שבודק רק כותרת).' }, { n: 'Urgent Ptr', b: 16, c: 'base', d: 'מצביע דחוף. לא מופיע בטבלת המצגת.' }], [{ n: 'Data', b: 32, z: 'נתונים', c: 'app', d: 'נתוני היישום.' }]],
    hint: 'חמש שורות של 4 בתים = **20 בתים לפחות**. כחול: שדות מהמצגת.'
  });
  W.hs = el => ladder(el, { l: 'לקוח', r: 'שרת', msgs: [{ d: 1, l: 'SYN   SEQ=1025', t: '**צעד 1, SYN**: "אני רוצה להתחבר. אני מתחיל לספור מ־1025". זה ה־[[isn]] של הלקוח (X).' }, { d: -1, l: 'SYN-ACK   SEQ=5000  ACK=1026', t: '**צעד 2, SYN-ACK**: "קיבלתי (`ACK = X+1 = 1026`). אני מתחיל מ־5000" (Y). SYN צורך מספר רצף אחד, לכן +1.' }, { d: 1, l: 'ACK   SEQ=1026  ACK=5001', t: '**צעד 3, ACK**: "קיבלתי גם אני (`ACK = Y+1 = 5001`)". החיבור הוקם! המקטע הזה כבר יכול לשאת נתונים.' }, { d: 1, l: 'DATA', c: 'app', t: 'עכשיו נתונים זורמים בשני הכיוונים (Full-Duplex).' }] });
  W.seq = el => ladder(el, { l: 'שולח', r: 'מקבל', msgs: [{ d: 1, l: 'SEQ=1   (500 bytes)', t: 'מקטע ראשון: בתים 1 עד 500.' }, { d: -1, l: 'ACK=501', c: 'net', t: '`ACK=501`: "קיבלתי הכול עד 500, **תן לי את 501**".' }, { d: 1, l: 'SEQ=501   (500 bytes)', t: 'בתים 501 עד 1000.' }, { d: 1, l: 'SEQ=1001  (500 bytes)', t: 'בלי לחכות, שולחים עוד: 1001 עד 1500.' }, { d: -1, l: 'ACK=1501', c: 'net', t: '**אישור מצטבר**: ACK אחד מאשר את שני המקטעים. הבית הבא: 1501.' }] });
  W.loss = el => tabs(el, [['3 ACK כפולים', b => ladder(b, { l: 'שולח', r: 'מקבל', gap: 46, msgs: [{ d: 1, l: 'SEQ=1', t: 'בתים 1 עד 100.' }, { d: -1, l: 'ACK=101', c: 'net', t: 'התקבל. מצפים ל־101.' }, { d: 1, l: 'SEQ=101', lost: 1, t: 'המקטע הזה **אבד**.' }, { d: 1, l: 'SEQ=201', t: 'הבא הגיע, אבל יש **חור**.' }, { d: -1, l: 'ACK=101 (כפול 1)', c: 'net', t: 'המקבל עדיין מבקש 101. זה ACK כפול ראשון.' }, { d: 1, l: 'SEQ=301', t: 'עוד מקטע אחרי החור.' }, { d: -1, l: 'ACK=101 (כפול 2)', c: 'net', t: 'כפול שני.' }, { d: 1, l: 'SEQ=401', t: 'ועוד אחד.' }, { d: -1, l: 'ACK=101 (כפול 3)', c: 'net', t: 'כפול **שלישי**! סימן לאובדן.' }, { d: 1, l: 'SEQ=101 (שידור חוזר)', c: 'phys', t: '**Fast Retransmit**: משדרים שוב **בלי לחכות** לטיימר.' }, { d: -1, l: 'ACK=501', c: 'net', t: 'החור נסגר. המקבל כבר שמר את 201-500 בחוצץ, ולכן קופץ ישר ל־501.' }] })], ['Timeout', b => ladder(b, { l: 'שולח', r: 'מקבל', msgs: [{ d: 1, l: 'SEQ=1', lost: 1, t: 'המקטע אבד. השולח הפעיל טיימר, ה־[[rto]].' }, { d: 1, note: 'ממתין RTO = 1s', t: 'אין ACK. הטיימר רץ.' }, { d: 1, l: 'SEQ=1 (שידור חוזר)', lost: 1, c: 'phys', t: 'הטיימר פקע: משדרים שוב. גם זה אבד.' }, { d: 1, note: 'ממתין RTO = 2s', t: '**מכפילים את ה־RTO**: נסיגה מעריכית. לא מציפים רשת בצרות.' }, { d: 1, l: 'SEQ=1 (שידור חוזר)', c: 'phys', t: 'ניסיון נוסף מצליח.' }, { d: -1, l: 'ACK=101', c: 'net', t: 'אושר. ממשיכים.' }] })]]);
  W.tcpudp = el => tabs(el, [['TCP', b => ladder(b, { l: 'לקוח', r: 'שרת', gap: 44, msgs: [{ d: 1, l: 'SYN', t: 'קודם פותחים חיבור.' }, { d: -1, l: 'SYN-ACK', t: 'השרת מסכים.' }, { d: 1, l: 'ACK', t: 'מחוברים.' }, { d: 1, l: 'DATA 1', c: 'app', t: 'נתונים.' }, { d: 1, l: 'DATA 2', lost: 1, t: 'אבד!' }, { d: -1, l: 'ACK 1', c: 'net', t: 'השרת מאשר רק את 1.' }, { d: 1, l: 'DATA 2 (שוב)', c: 'phys', t: 'TCP שולח שוב. הכול יגיע, אבל לאט יותר.' }, { d: -1, l: 'ACK 2', c: 'net', t: 'הכול הגיע ובסדר. **אמין, עם תקורה.**' }] })], ['UDP', b => ladder(b, { l: 'לקוח', r: 'שרת', gap: 44, msgs: [{ d: 1, l: 'DATA 1', c: 'app', t: 'בלי לחיצת יד. פשוט שולחים.' }, { d: 1, l: 'DATA 2', lost: 1, t: 'אבד. UDP לא יודע ולא מתעניין.' }, { d: 1, l: 'DATA 3', c: 'app', t: 'ממשיכים הלאה.' }, { d: 1, l: 'DATA 4', c: 'app', t: 'בשיחת וידאו עדיף לפספס רגע מאשר לעצור. **מהיר, בלי הבטחות.**' }] })]]);
  W.sliding = el => {
    let base = 0, nxt = 0, rw = 4; const N = 14, row = h('div', { class: 'win', dir: 'ltr' }), cap = h('div', { class: 'cap' });
    const draw = m => { row.replaceChildren(...Array.from({ length: N }, (_, i) => h('i', { class: i < base ? 'ak' : i < nxt ? 'fl' : i < base + rw ? 'can' : '' }, i + 1))); const left = Math.max(0, base + rw - nxt); cap.innerHTML = md((m || '') + ` בדרך: **${nxt - base}**, מותר לשלוח עוד: **${Math.min(left, N - nxt)}**. ${rw === 0 ? '`rwnd = 0`: השולח **עוצר** ושולח רק בדיקות חלון (Probe) עד שייפתח.' : ''}`); };
    draw('לחץ "שלח".');
    el.append(h('p', { class: 'legend', html: '<i style="--c:var(--ok)"></i>אושר <i style="--c:var(--link)"></i>בדרך <i style="--c:var(--tr)"></i>מותר לשלוח <i style="--c:var(--panel)"></i>מחוץ לחלון' }), row, cap, slider('rwnd (כמה המקבל מוכן לקבל)', 0, 8, 4, 1, v => { rw = v; draw(); }), h('div', { class: 'ctl' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (nxt < Math.min(N, base + rw)) { nxt++; draw(`נשלח מקטע ${nxt}.`); } else draw(nxt >= N ? 'הכול נשלח.' : '**החלון מלא**. צריך לחכות ל־ACK.'); } }, 'שלח מקטע'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (base < nxt) { base++; draw(`הגיע ACK על ${base}. **החלון החליק** צעד ימינה.`); } else draw('אין מה לאשר.'); } }, 'הגיע ACK'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { base = nxt; draw('ACK מצטבר: הכול אושר בבת אחת.'); } }, 'ACK מצטבר'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { base = nxt = 0; draw('מתחילים.'); } }, 'מהתחלה')));
  };
  W.cwnd = el => {
    let st, log; const svg = s('svg', { viewBox: '0 0 700 280', class: 'scene' }), cap = h('div', { class: 'cap' });
    const reset = () => { st = { cwnd: 1, ssthresh: 16 }; log = [{ ...st, ev: 'start' }]; draw('מתחילים: `cwnd = 1`, `ssthresh = 16`. שלב: **Slow Start**.'); };
    const draw = m => {
      svg.replaceChildren(); const L = log.slice(-18), X = i => 50 + i * 36, Y = v => 250 - v * 220 / 26;
      [0, 8, 16, 24].forEach(v => svg.append(s('line', { x1: 45, x2: 690, y1: Y(v), y2: Y(v), class: 'grid' }), txt(28, Y(v) + 5, String(v), { class: 'node-s' })));
      svg.append(s('path', { d: L.map((p, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(p.ssthresh)).join(''), fill: 'none', stroke: COL.app, 'stroke-width': 3, 'stroke-dasharray': '8 6' }), s('path', { d: L.map((p, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(p.cwnd)).join(''), fill: 'none', stroke: COL.tr, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
      L.forEach((p, i) => svg.append(s('circle', { cx: X(i), cy: Y(p.cwnd), r: 7, fill: p.ev === 'timeout' ? COL.bad : p.ev === 'dup' ? COL.link : COL.tr, stroke: 'var(--ink)', 'stroke-width': 2 }))); cap.innerHTML = md(m);
    };
    const ev = e => { const o = st; st = C.reno(st, e); if (st.cwnd > 26) st = { ...st, cwnd: 26 }; log.push({ ...st, ev: e }); draw(e === 'ok' ? (o.cwnd < o.ssthresh ? `**Slow Start**: הכפלה${o.cwnd * 2 > o.ssthresh ? " (נעצרת ב־ssthresh)" : ""}. ${'`' + o.cwnd + ' → ' + st.cwnd + '`'}.` : `**Congestion Avoidance**: ועוד 1. ${'`' + o.cwnd + ' → ' + st.cwnd + '`'}.`) : e === 'dup' ? `**3 ACK כפולים**: משהו אבד אבל הרשת זורמת. חותכים לחצי: ${'`cwnd = ssthresh = ' + st.cwnd + '`'}.` : `**Timeout**: גודש חמור. ${'`ssthresh = ' + st.ssthresh + '`'}, וחוזרים ל־${'`cwnd = 1`'}.`); };
    reset(); el.append(h('p', { class: 'legend', html: '<i style="--c:var(--tr)"></i>cwnd (ב־MSS) <i style="--c:var(--app)"></i>ssthresh. הציר האופקי: RTT' }), h('div', { class: 'stage' }, svg), cap, h('div', { class: 'ctl' }, h('button', { class: 'btn', type: 'button', onclick: () => ev('ok') }, 'RTT תקין'), h('button', { class: 'btn ghost', type: 'button', onclick: () => ev('dup') }, '3 ACK כפולים'), h('button', { class: 'btn ghost', type: 'button', onclick: () => ev('timeout') }, 'Timeout'), h('button', { class: 'btn ghost', type: 'button', onclick: reset }, 'מהתחלה')));
  };
  W.httpreq = el => ladder(el, { l: 'דפדפן (לקוח)', r: 'שרת', msgs: [{ d: 1, l: 'GET /index.html HTTP/1.1', c: 'app', t: '**שורת בקשה**: שיטה `GET`, יעד `/index.html` וגרסה. אחריה כותרות, כמו `Host: www.biu.ac.il` (חובה), ושורה ריקה.' }, { d: 1, note: 'השרת מאתר את המשאב', t: '**עיבוד בשרת**: מאתר את המשאב ומפעיל את לוגיקת היישום.' }, { d: -1, l: 'HTTP/1.1 200 OK', c: 'net', t: '**שורת מצב**: `200 OK`. אחריה `Content-Type`, `Content-Length`, שורה ריקה, ו**גוף** HTML.' }, { d: 1, l: 'GET /missing.html HTTP/1.1', c: 'app', t: 'בקשה נוספת. HTTP **חסר מצב**: השרת מטפל בה בלי לזכור את הבקשה הקודמת.' }, { d: -1, l: 'HTTP/1.1 404 Not Found', c: 'phys', t: '`404`: המשאב לא נמצא. **4xx** = הבעיה בבקשה של הלקוח.' }] });
  W.rtt = el => tabs(el, [['לא מתמשך', b => ladder(b, { l: 'לקוח', r: 'שרת', gap: 40, msgs: [{ d: 1, l: 'SYN', t: '**חיבור 1** ל־HTML: לחיצת יד.' }, { d: -1, l: 'SYN-ACK', t: 'זה **RTT 1**.' }, { d: 1, l: 'ACK + GET index.html', c: 'app', t: 'הבקשה יוצאת יחד עם סוף לחיצת היד.' }, { d: -1, l: '200 OK (HTML)', c: 'net', t: '**RTT 2**: ה־HTML הגיע, ו**החיבור נסגר**. אובייקט אחד = 2 RTT.' }, { d: 1, l: 'SYN', t: 'תמונה 1: **חיבור חדש**, שוב לחיצת יד.' }, { d: -1, l: 'SYN-ACK', t: 'RTT 3.' }, { d: 1, l: 'ACK + GET img1', c: 'app', t: 'בקשה לתמונה.' }, { d: -1, l: '200 OK (img1)', c: 'net', t: 'RTT 4. ועוד 9 תמונות כאלה: `11 × 2 = 22 RTT`.' }] })], ['מתמשך + Pipelining', b => ladder(b, { l: 'לקוח', r: 'שרת', gap: 44, msgs: [{ d: 1, l: 'SYN', t: 'לחיצת יד **פעם אחת בלבד**.' }, { d: -1, l: 'SYN-ACK', t: '**RTT 1**.' }, { d: 1, l: 'ACK + GET index.html', c: 'app', t: 'מבקשים את ה־HTML.' }, { d: -1, l: '200 OK (HTML)', c: 'net', t: '**RTT 2**: ה־HTML הגיע. **החיבור נשאר פתוח.**' }, { d: 1, l: 'GET img1 ... img10', c: 'app', t: 'כל 10 הבקשות יוצאות **ברצף**, בלי לחכות לתשובות.' }, { d: -1, l: '200 OK × 10', c: 'net', t: '**RTT 3**: התשובות חוזרות **לפי סדר הבקשות**. סך הכול 3 RTT.' }] })]]);
  W.cookie = el => ladder(el, { l: 'דפדפן', r: 'שרת', msgs: [{ d: 1, l: 'GET /shop', c: 'app', t: '**בקשה ראשונה**: עדיין אין עוגיית שיחה. מבחינת HTTP זו סתם בקשה.' }, { d: -1, l: '200 OK   Set-Cookie: sid=8f3a', c: 'net', t: '**Set-Cookie**: השרת יוצר שיחה, שומר את המצב **אצלו**, ושולח רק **מזהה**.' }, { d: 1, note: 'הדפדפן שומר sid=8f3a', t: 'הדפדפן שומר את העוגייה, אם המדיניות מתירה.' }, { d: 1, l: 'POST /cart   Cookie: sid=8f3a', c: 'app', t: '**בקשה בהמשך**: הדפדפן מצרף את העוגייה. השרת מוצא את השיחה ומוסיף לעגלה.' }, { d: -1, l: '200 OK', c: 'net', t: 'HTTP עצמו עדיין חסר מצב. **היישום** הוא שקישר בין הבקשות בעזרת המזהה.' }, { d: 1, l: 'POST /logout   Cookie: sid=8f3a', c: 'app', t: '**יציאה**.' }, { d: -1, l: 'Set-Cookie: sid=; Max-Age=0', c: 'phys', t: 'השרת מבטל את השיחה ושולח `Max-Age=0`: הדפדפן מוחק את העוגייה.' }] });
  W.cdn = el => scene(el, { h: 260, nodes: [{ id: 'u', x: 90, y: 150, k: 'pc', n: 'משתמש' }, { id: 'd', x: 300, y: 50, k: 'server', n: 'DNS', s: 'מחזיר כתובת CDN' }, { id: 'e', x: 360, y: 190, k: 'server', n: 'שרת קצה (PoP)', s: 'מטמון' }, { id: 'o', x: 650, y: 150, k: 'server', n: 'שרת מקור', s: 'רחוק' }], links: [['u', 'd'], ['u', 'e'], ['e', 'o']], steps: [{ t: 'המשתמש מבקש תמונה מאתר. השרת המקורי **רחוק**: 10,000 ק"מ הם בערך 100 ms הלוך־חזור.', hi: ['u', 'o'] }, { t: '**פתרון DNS**: ה־DNS של ה־CDN מחזיר כתובת של **שרת קצה** מתאים.', pk: [{ f: 'u', t: 'd', seg: [['app', 'cdn.site?']] }, { f: 'd', t: 'u', seg: [['net', 'IP של קצה']] }] }, { t: 'הבקשה מגיעה לשרת הקצה. **אין עותק** (cache miss), ולכן הוא פונה לשרת המקור.', pk: [{ f: 'u', t: 'e', seg: [['app', 'GET img']] }, { f: 'e', t: 'o', seg: [['app', 'GET img']] }] }, { t: 'המקור עונה עם `Cache-Control: max-age=86400`. הקצה **שומר עותק** ליום ומוסר למשתמש.', pk: [{ f: 'o', t: 'e', seg: [['net', 'img']] }, { f: 'e', t: 'u', seg: [['net', 'img']] }] }, { t: 'משתמש נוסף באזור מבקש את אותה תמונה: **cache hit**. הקצה עונה מיד, והמקור לא שומע על זה בכלל.', pk: [{ f: 'u', t: 'e', seg: [['app', 'GET img']] }, { f: 'e', t: 'u', seg: [['net', 'img']] }] }] });
  W.teardown = el => ladder(el, { l: 'לקוח', r: 'שרת', msgs: [{ d: 1, l: 'FIN', t: '**1.** הלקוח: "אין לי יותר מה לשלוח". הכיוון שלו נסגר.' }, { d: -1, l: 'ACK', c: 'net', t: '**2.** השרת: "הבנתי". אבל לשרת עדיין מותר לשלוח נתונים שנשארו.' }, { d: -1, l: 'FIN', t: '**3.** השרת: "גם אני סיימתי".' }, { d: 1, l: 'ACK', c: 'net', t: '**4.** הלקוח מאשר.' }, { d: 1, note: 'TIME_WAIT = 2×MSL', t: 'הלקוח ממתין `2×MSL`: אם ה־ACK האחרון אבד, השרת ישלח שוב FIN והלקוח יוכל לאשר. וגם מקטעים ישנים ימותו בינתיים.' }] });

  // ================= יישום =================
  W.dns = el => scene(el, { h: 250, nodes: [{ id: 'c', x: 110, y: 120, k: 'pc', n: 'הדפדפן' }, { id: 'd', x: 380, y: 60, k: 'server', n: 'שרת DNS', s: 'UDP 53' }, { id: 'w', x: 650, y: 150, k: 'server', n: 'האתר', s: '93.184.216.34' }], links: [['c', 'd'], ['c', 'w']], steps: [{ t: 'הקלדת `example.com`. המחשב צריך **IP**, לא שם.', hi: ['c'] }, { t: 'שואלים DNS (UDP, פורט 53): "מה ה־IP של example.com?"', pk: [{ f: 'c', t: 'd', seg: [['app', 'example.com?']] }] }, { t: 'תשובה קטנה, בהודעה אחת. לכן UDP: **בלי לחיצת יד**, מהיר. נאבד? שואלים שוב.', pk: [{ f: 'd', t: 'c', seg: [['app', '93.184.216.34']] }] }, { t: 'עכשיו אפשר להתחבר לאתר לפי ה־IP.', pk: [{ f: 'c', t: 'w', seg: [['tr', 'SYN']] }] }] });
  W.e2e = el => scene(el, {
    w: 900, h: 290, nodes: [{ id: 'p', x: 80, y: 150, k: 'pc', n: 'המחשב שלך', s: '192.168.1.5' }, { id: 'sw', x: 240, y: 150, k: 'switch', n: 'מתג' }, { id: 'r', x: 410, y: 150, k: 'router', n: 'נתב + NAT', s: '192.168.1.1' }, { id: 'n', x: 600, y: 150, k: 'cloud', n: 'אינטרנט' }, { id: 'w', x: 820, y: 80, k: 'server', n: 'אתר' }, { id: 'd', x: 820, y: 220, k: 'server', n: 'DNS' }], links: [['p', 'sw'], ['sw', 'r'], ['r', 'n'], ['n', 'w'], ['n', 'd']],
    steps: [
      { t: '**1. DHCP.** התחברת ל־Wi-Fi. בתהליך DORA קיבלת IP, מסכה, שער ו־DNS.', pk: [{ f: 'p', t: 'r', via: ['sw'], seg: [['app', 'DHCP']], ms: 700 }] },
      { t: '**2. מסכה.** שרת ה־DNS ברשת אחרת (AND עם המסכה). צריך לצאת דרך השער.', hi: ['p'] },
      { t: '**3. ARP.** "למי יש `192.168.1.1`?" מקבלים את ה־MAC של הנתב.', pk: [{ f: 'p', t: 'r', via: ['sw'], seg: [['link', 'ARP?']], ms: 700 }] },
      { t: '**4. DNS.** שאלה ב־UDP פורט 53: מה ה־IP של האתר?', pk: [{ f: 'p', t: 'd', via: ['sw', 'r', 'n'], seg: [['link', 'MAC'], ['net', 'IP'], ['tr', 'UDP 53']], ms: 600 }] },
      { t: 'התשובה חוזרת: כתובת ה־IP של האתר.', pk: [{ f: 'd', t: 'p', via: ['n', 'r', 'sw'], seg: [['app', 'DNS']], ms: 600 }] },
      { t: '**5. TCP.** לחיצת יד משולשת לפורט 443: SYN.', pk: [{ f: 'p', t: 'w', via: ['sw', 'r', 'n'], seg: [['net', 'IP'], ['tr', 'SYN']], ms: 600 }] },
      { t: 'SYN-ACK בחזרה, ואז ACK. **מחוברים.**', pk: [{ f: 'w', t: 'p', via: ['n', 'r', 'sw'], seg: [['net', 'IP'], ['tr', 'SYN-ACK']], ms: 600 }] },
      { t: '**6. TLS ו־HTTP.** מצפינים ושולחים `GET /`. כימוס מלא: נתונים, TCP, IP, MAC.', pk: [{ f: 'p', t: 'sw', seg: [['link', 'MAC'], ['net', 'IP'], ['tr', 'TCP'], ['app', 'GET'], ['link', 'FCS']] }] },
      { t: '**7. מתג.** בודק MAC יעד בטבלה ומעביר לפורט של הנתב.', hi: ['sw'], pk: [{ f: 'sw', t: 'r', seg: [['link', 'MAC'], ['net', 'IP'], ['tr', 'TCP'], ['app', 'GET']] }] },
      { t: '**8. נתב.** מוריד MAC, מפחית TTL, Longest Prefix Match, **NAT** מחליף מקור, ובונה מסגרת חדשה.', hi: ['r'] },
      { t: '**9. קפיצה אחר קפיצה** בליבת האינטרנט עד השרת.', pk: [{ f: 'r', t: 'w', via: ['n'], seg: [['net', 'IP'], ['tr', 'TCP'], ['app', 'GET']] }] },
      { t: '**10. תשובה.** הדף מגיע במקטעים ממוספרים. ACK-ים, חלון הזזה, Slow Start. מה שאבד משודר שוב.', pk: [{ f: 'w', t: 'p', via: ['n', 'r', 'sw'], seg: [['net', 'IP'], ['tr', 'SEQ'], ['app', 'HTML']], ms: 700 }] },
      { t: '**11. פורטים.** המחשב מוסר את הנתונים לדפדפן לפי פורט היעד. הדף מוצג!', hi: ['p'], tag: { p: 'הדף מוצג' } },
      { t: '**12. סגירה.** FIN, ACK, FIN, ACK. עכשיו אתה מכיר את כל הסיפור.', pk: [{ f: 'p', t: 'w', via: ['sw', 'r', 'n'], seg: [['tr', 'FIN']], ms: 500 }] }]
  });
  window.W = W;
})();
