// כלי בסיס: יצירת אלמנטים, עיצוב טקסט, ושלושה מנועי אנימציה: scene, ladder, anatomy
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // `קוד`  **מודגש**  [[מפתח]] או [[מפתח|טקסט]] למונח מהמילון
  const md = s => String(s)
    .replace(/`([^`]+)`/g, (_, x) => `<code dir="ltr">${esc(x)}</code>`)
    .replace(/(^|[ (־>*])((?:[/+×])[0-9]{1,2})(?![0-9])/g, '$1<bdi dir="ltr">$2</bdi>')
    .replace(/[*][*]([^*]+)[*][*]/g, '<strong>$1</strong>')
    .replace(/[[][[]([a-z0-9]+)(?:[|]([^\]]+))?[\]][\]]/g, (_, k, t) => `<button type="button" class="term" data-term="${k}">${t || (GLOSSARY[k] || [k])[0]}</button>`);
  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const k in props || {}) {
      const v = props[k];
      if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.style.cssText = v;
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => c != null && el.append(c));
    return el;
  };
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, props, ...kids) => {
    const el = document.createElementNS(NS, tag);
    for (const k in props || {}) el.setAttribute(k, props[k]);
    kids.flat().forEach(c => c != null && el.append(c));
    return el;
  };
  const heb = t => /[א-ת]/.test(t);
  const txt = (x, y, t, props) => { const e = s('text', { x, y, 'text-anchor': 'middle', direction: heb(t) ? 'rtl' : 'ltr', ...props }); e.textContent = t; return e; };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SLOW = 1.5; // כל המנות בהדגמות נעות לאט יותר, כדי שיהיה זמן לעקוב
  const COL = { base: 'var(--base)', phys: 'var(--phys)', link: 'var(--link)', net: 'var(--net)', tr: 'var(--tr)', app: 'var(--app)', bad: 'var(--bad)', ok: 'var(--ok)', ink: 'var(--ink)' };
  const inkOn = c => c === 'link' ? 'var(--ink)' : '#fff';

  // ---- ציורי התקנים ----
  const ICON = {
    pc: '<rect x="-26" y="-22" width="52" height="34" rx="4"/><path d="M-10 20h20M0 12v8" fill="none"/>',
    phone: '<rect x="-13" y="-24" width="26" height="46" rx="5"/><path d="M-4 16h8" fill="none"/>',
    server: '<rect x="-20" y="-24" width="40" height="14" rx="3"/><rect x="-20" y="-8" width="40" height="14" rx="3"/><rect x="-20" y="8" width="40" height="14" rx="3"/><path d="M-12 -17h2M-12 -1h2M-12 15h2" fill="none"/>',
    router: '<ellipse cx="0" cy="0" rx="28" ry="18"/><path d="M-14 -6h10M-8 -10l5 4-5 4M14 6H4M8 2l-5 4 5 4" fill="none"/>',
    switch: '<rect x="-30" y="-14" width="60" height="28" rx="4"/><path d="M-20 6v-4M-10 6v-4M0 6v-4M10 6v-4M20 6v-4M-20 -5h40" fill="none"/>',
    cloud: '<path d="M-26 14a13 13 0 0 1 2-25 18 18 0 0 1 34-4 14 14 0 0 1 16 14 10 10 0 0 1-4 15z"/>',
    dot: '<circle r="20"/>',
    bus: '<rect x="-6" y="-6" width="12" height="12" rx="3"/>'
  };
  const device = n => {
    const g = s('g', { transform: `translate(${n.x},${n.y})`, class: 'node', 'data-id': n.id });
    const i = s('g', { class: 'node-ic' }); i.innerHTML = ICON[n.k] || ICON.dot; g.append(i);
    if (n.k === 'dot') g.append(txt(0, 6, n.n, { class: 'node-in' }));
    else if (n.n) g.append(txt(0, 42, n.n, { class: 'node-n' }));
    if (n.s) n.s.split('|').forEach((t, j) => g.append(txt(0, (n.k === 'dot' ? 40 : 60) + j * 16, t, { class: 'node-s' })));
    return g;
  };
  const packet = segs => {
    const g = s('g', { class: 'pkt' }); let x = 0; const parts = [];
    segs.forEach(([c, t]) => { const w = Math.max(26, t.length * 8.2 + 14); parts.push([c, t, x, w]); x += w; });
    parts.forEach(([c, t, px, w]) => {
      g.append(s('rect', { x: px - x / 2, y: -14, width: w, height: 28, fill: COL[c] || c, stroke: 'var(--ink)', 'stroke-width': 2, rx: 3 }));
      g.append(txt(px - x / 2 + w / 2, 5, t, { class: 'pkt-t', style: 'fill:' + inkOn(c) }));
    });
    return g;
  };
  const tableEl = t => h('div', { class: 'tw' }, h('table', { class: 'mini' }, t.title ? h('caption', { html: md(t.title) }) : null,
    h('thead', {}, h('tr', {}, t.head.map(x => h('th', { html: md(x) })))),
    h('tbody', {}, t.rows.map(r => h('tr', { class: r.hi ? 'hi' : null }, (r.c || r).map(x => h('td', { html: md(x) })))))));

  // ---- נגן צעדים משותף ----
  function player(el, n, show, opts = {}) {
    let i = -1, timer = null, token = 0;
    const cap = h('div', { class: 'cap', 'aria-live': 'polite' });
    const prev = h('button', { class: 'btn ghost', type: 'button', onclick: () => { stop(); go(i - 1); } }, 'הקודם');
    const next = h('button', { class: 'btn', type: 'button', onclick: () => { stop(); go(i + 1 >= n ? 0 : i + 1); } }, 'הבא');
    const play = h('button', { class: 'btn ghost', type: 'button', onclick: () => timer ? stop() : start() }, 'נגן הכול');
    const cnt = h('span', { class: 'cnt' });
    function stop() { clearTimeout(timer); timer = null; play.textContent = 'נגן הכול'; }
    function start() { play.textContent = 'עצור'; if (i >= n - 1) go(0); else go(i + 1); tick(); }
    function tick() { timer = setTimeout(() => { if (!el.isConnected) return; if (i < n - 1) { go(i + 1); tick(); } else stop(); }, 3400 + cap.textContent.length * 45); }
    function go(k) {
      if (k < 0 || k >= n) return;
      i = k; token++; const my = token;
      cnt.textContent = `צעד ${i + 1} מתוך ${n}`;
      prev.disabled = i === 0; next.textContent = i === n - 1 ? 'מהתחלה' : 'הבא';
      cap.innerHTML = md(show(i, () => my === token) || '');
      if (!calm() && cap.animate) cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    el.append(cap, h('div', { class: 'ctl' }, prev, next, play, cnt));
    go(opts.at || 0);
  }

  // ---- scene: רשת עם מנות שזזות ----
  function scene(el, o) {
    const W = o.w || 760, H = o.h || 320, at = {}; o.nodes.forEach(n => at[n.id] = n);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': o.label || 'אנימציה' });
    (o.links || []).forEach(([a, b, t]) => {
      svg.append(s('line', { x1: at[a].x, y1: at[a].y, x2: at[b].x, y2: at[b].y, class: 'lk' }));
      if (t) svg.append(txt((at[a].x + at[b].x) / 2, (at[a].y + at[b].y) / 2 - 10, t, { class: 'lk-t' }));
    });
    const ns = {}; o.nodes.forEach(n => svg.append(ns[n.id] = device(n)));
    const layer = s('g'); svg.append(layer);
    const side = h('div', { class: 'side' });
    const stage = h('div', { class: 'stage', dir: 'ltr' }, svg); el.append(stage, side);
    const follow = x => { if (stage.scrollWidth > stage.clientWidth) stage.scrollLeft = x / W * stage.scrollWidth - stage.clientWidth / 2; }; // בטלפון הגלילה עוקבת אחרי המנה
    player(el, o.steps.length, (i, alive) => {
      const st = o.steps[i], fx = (st.pk || [])[0] ? st.pk[0].f : (st.hi || Object.keys(st.tag || {}))[0]; layer.replaceChildren(); if (fx) follow(at[fx].x);
      for (const id in ns) ns[id].classList.toggle('hi', (st.hi || []).includes(id));
      side.replaceChildren(); if (st.table) side.append(tableEl(st.table));
      Object.entries(st.tag || {}).forEach(([id, t]) => {
        const g = s('g', { transform: `translate(${at[id].x},${at[id].y - 46})` }), w = t.length * 8 + 20;
        g.append(s('rect', { x: -w / 2, y: -15, width: w, height: 26, rx: 13, class: 'tag' }), txt(0, 4, t, { class: 'tag-t' })); layer.append(g);
      });
      (st.pk || []).forEach((p, pi) => {
        const path = [p.f, ...(p.via || []), p.t].map(id => at[id]), g = packet(p.seg || [['ink', p.l || '']]);
        layer.append(g);
        const put = (x, y, op) => { g.setAttribute('transform', `translate(${x},${y - (p.dy == null ? 42 : p.dy)})`); if (op != null) g.setAttribute('opacity', op); if (!pi) follow(x); };
        const end = path[path.length - 1];
        const col = COL[(p.seg || [['ink']])[0][0]] || 'var(--app)', dy = p.dy == null ? 42 : p.dy;
        const arrive = () => { if (calm()) return; const r = s('circle', { cx: end.x, cy: end.y, r: 30, class: 'ring', stroke: col }); layer.append(r); setTimeout(() => r.remove(), 1000); const nd = ns[end.id]; if (nd) { nd.classList.remove('got'); void nd.getBBox(); nd.classList.add('got'); } };
        const fin = () => { if (p.drop) { put((path[0].x + end.x) / 2, (path[0].y + end.y) / 2, 1); layer.append(txt((path[0].x + end.x) / 2, (path[0].y + end.y) / 2 + 12, '✕', { class: 'boom' })); } else { put(end.x, end.y); arrive(); } };
        if (calm() || path.length < 2 || p.f === p.t) { fin(); return; }
        const hot = s('line', { class: 'lk-on flow', stroke: col }), trail = s('polyline', { class: 'trail', stroke: col }), pts = []; let cur = -1;
        layer.prepend(hot); layer.insertBefore(trail, g);
        const dur = (p.ms || 1300) * SLOW * (path.length - 1), t0 = performance.now();
        const frame = now => {
          if (!alive() || !svg.isConnected) return;
          let k = Math.min(1, Math.max(0, (now - t0) / dur)); const stopAt = p.drop ? .5 : 1; if (k >= stopAt) { hot.remove(); trail.remove(); fin(); return; }
          const leg = Math.min(path.length - 2, Math.floor(k * (path.length - 1))), u = k * (path.length - 1) - leg, e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
          if (leg !== cur) { cur = leg; hot.setAttribute('x1', path[leg].x); hot.setAttribute('y1', path[leg].y); hot.setAttribute('x2', path[leg + 1].x); hot.setAttribute('y2', path[leg + 1].y); }
          const x = path[leg].x + (path[leg + 1].x - path[leg].x) * e, y = path[leg].y + (path[leg + 1].y - path[leg].y) * e;
          put(x, y); pts.push(x.toFixed(1) + ',' + (y - dy).toFixed(1)); if (pts.length > 18) pts.shift(); trail.setAttribute('points', pts.join(' '));
          requestAnimationFrame(frame);
        };
        put(path[0].x, path[0].y); requestAnimationFrame(frame);
      });
      return st.t;
    });
  }

  // ---- ladder: תרשים סולם בין שני צדדים ----
  function ladder(el, o) {
    const W = 640, step = o.gap || 56, H = 70 + o.msgs.length * step + 20, X = [110, 530];
    const svg = s('svg', { viewBox: `40 0 560 ${H}`, class: 'scene ladder', role: 'img', 'aria-label': o.label || 'תרשים הודעות' });
    X.forEach((x, k) => { svg.append(s('line', { x1: x, y1: 46, x2: x, y2: H - 8, class: 'life' }), s('rect', { x: x - 62, y: 8, width: 124, height: 34, rx: 6, class: 'who' }), txt(x, 31, k ? o.r : o.l, { class: 'who-t' })); });
    const layer = s('g'); svg.append(layer); el.append(h('div', { class: 'stage' }, svg));
    player(el, o.msgs.length, i => {
      layer.replaceChildren();
      o.msgs.slice(0, i + 1).forEach((m, k) => {
        const y = 78 + k * step, on = k === i, c = COL[m.c || 'tr'];
        if (m.note) { const x = m.d > 0 ? X[0] : X[1]; layer.append(txt(x, y + 8, m.note, { class: 'lad-note' + (on ? ' on' : '') })); return; }
        const a = m.d > 0 ? X[0] : X[1], b = m.d > 0 ? X[1] : X[0], ex = m.lost ? (a + b) / 2 : b, ey = y + (m.lost ? 11 : 22);
        const g = s('g', { class: on ? 'lad on' : 'lad' });
        const ln = s('line', { x1: a, y1: y, x2: ex, y2: ey, stroke: m.lost ? COL.bad : c, 'stroke-width': on ? 5 : 3, 'stroke-linecap': 'round' });
        if (on && !calm()) { ln.setAttribute('pathLength', 1); ln.setAttribute('class', 'draw'); }
        g.append(ln);
        if (m.lost) g.append(txt(ex, ey + 9, '✕', { class: 'boom' }));
        else { const dir = m.d > 0 ? -1 : 1; g.append(s('path', { d: `M${ex} ${ey}l${dir * 13} -8v14z`, fill: c })); }
        g.append(txt(320, y - 1, m.l, { class: 'lad-t' }));
        layer.append(g);
        if (on && !calm()) { const dot = s('circle', { r: 9, fill: m.lost ? COL.bad : c, class: 'ldot' }); g.append(dot); const t0 = performance.now(), D = 1100; const f = now => { if (!dot.isConnected) return; const q = Math.min(1, (now - t0) / D), e = 1 - (1 - q) ** 3; dot.setAttribute('cx', a + (ex - a) * e); dot.setAttribute('cy', y + (ey - y) * e); if (q < 1) requestAnimationFrame(f); else dot.remove(); }; requestAnimationFrame(f); }
      });
      return o.msgs[i].t;
    });
  }

  // ---- anatomy: שדות של כותרת, לחיצה מסבירה ----
  function anatomy(el, o) {
    const info = h('div', { class: 'cap', 'aria-live': 'polite', html: md(o.hint || 'לחץ על שדה כדי לראות מה הוא עושה.') });
    const btns = [];
    const wrap = h('div', { class: 'anat' }, o.rows.map(r => h('div', { class: 'anat-r', dir: 'ltr', style: `grid-template-columns:${r.map(f => `minmax(0,${f.w || f.b}fr)`).join(' ')}` },
      r.map(f => { const b = h('button', { type: 'button', class: 'fld', style: `--c:${COL[f.c || 'net']};--t:${inkOn(f.c || 'net')}`, onclick: () => { btns.forEach(x => x.classList.toggle('on', x === b)); info.innerHTML = `<strong>${f.n}</strong> <span class="sz">${f.z || f.b + ' ביטים'}</span><br>${md(f.d)}`; } }, h('span', {}, f.n), h('small', {}, f.z || f.b + ' bit')); btns.push(b); return b; }))));
    el.append(wrap, info);
  }

  // ---- עזרי ממשק ----
  const slider = (label, min, max, val, step, fn, fmt) => {
    const out = h('output', { dir: 'ltr' }, fmt ? fmt(val) : val);
    const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label, oninput: e => { out.textContent = fmt ? fmt(+e.target.value) : e.target.value; fn(+e.target.value); } });
    return h('label', { class: 'sl' }, h('span', {}, label), inp, out);
  };
  const tabs = (el, items) => {
    const body = h('div', { class: 'tabbody' }), bar = h('div', { class: 'tabs', role: 'tablist' });
    const open = k => { [...bar.children].forEach((b, j) => b.setAttribute('aria-selected', j === k)); body.replaceChildren(); items[k][1](body); };
    items.forEach(([n], k) => bar.append(h('button', { type: 'button', role: 'tab', onclick: () => open(k) }, n)));
    el.append(bar, body); open(0);
  };
  // טעינת ספרייה חיצונית פעם אחת בלבד, גם אם כמה חלקים באתר מבקשים אותה במקביל
  const loading = {};
  const load = src => loading[src] || (loading[src] = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => { s.remove(); delete loading[src]; bad(src); }; document.head.append(s); }));
  const GSAP = ['https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js'];
  window.E = { esc, md, h, s, txt, scene, ladder, anatomy, player, slider, tabs, tableEl, COL, inkOn, calm, device, load, GSAP };
})();
