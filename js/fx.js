// אפקטי תנועה לכל האתר (GSAP + ScrollTrigger). נטען ברקע אחרי שהאתר כבר עובד.
// בלי חיבור או עם "הפחתת תנועה" במערכת: הכול פשוט מופיע, בלי אנימציה.
(function () {
  const { calm, load, GSAP, h } = E;
  let g = null, ST = null, own = [], last = { root: null, a: '', at: 0 };
  const off = () => !g || calm();
  const ready = (async () => { for (const s of GSAP) await load(s); g = gsap; ST = ScrollTrigger; g.registerPlugin(ST); })()
    .then(() => { if (last.root && last.root.isConnected && Date.now() - last.at < 900) run(last.root, last.a); }) // העמוד הראשון: מנפישים רק אם הספרייה הגיעה מהר
    .catch(() => { /* אין רשת: האתר עובד בלי אפקטים */ });
  const $$ = (root, sel) => [...root.querySelectorAll(sel)];
  const below = el => el.getBoundingClientRect().top > innerHeight * .92;

  // חשיפה בגלילה: מה שמתחת למסך מוסתר ונכנס כשמגיעים אליו; מה שכבר על המסך לא נעלם
  function reveal(items, extra) {
    if (!items.length) return;
    g.set(items.filter(below), { opacity: 0, y: 46 });
    own.push(...ST.batch(items, {
      start: 'top 90%', once: true,
      onEnter: batch => { g.to(batch, { opacity: 1, y: 0, stagger: .09, duration: .7, ease: 'power3.out', overwrite: true, clearProps: 'transform' }); extra && batch.forEach(extra); }
    }));
  }
  // תנועה נוספת לפי סוג הבלוק
  function flavor(el) {
    if (el.matches('.ticket')) g.from(el, { rotationX: -75, transformOrigin: '50% 0', transformPerspective: 700, duration: .9, ease: 'back.out(1.6)', clearProps: 'transform' });
    else if (el.matches('.note')) g.from(el, { x: 60, duration: .7, ease: 'power3.out', clearProps: 'transform' });
    else if (el.matches('.formula')) g.from(el, { scale: .85, duration: .6, ease: 'back.out(2.2)', clearProps: 'transform' });
    else if (el.matches('.story')) g.from(el, { rotation: -1.5, scale: .96, duration: .8, ease: 'elastic.out(1, .6)', clearProps: 'transform' });
    else if (el.matches('h2')) g.from(el, { clipPath: 'inset(0 0 0 100%)', duration: .7, ease: 'power2.out', clearProps: 'clipPath' });
    const rows = $$(el, 'tbody tr, .defs > div, .lst li');
    if (rows.length) g.from(rows, { opacity: 0, x: -24, stagger: .06, duration: .45, delay: .15, ease: 'power2.out', clearProps: 'all' });
  }

  function lessonFx(root) {
    g.from(root.querySelector('.sign'), { x: 80, opacity: 0, duration: .8, ease: 'back.out(1.7)', clearProps: 'all' });
    g.from($$(root, '.sidebar .st'), { scale: 0, opacity: 0, stagger: .05, duration: .45, delay: .2, ease: 'back.out(2.5)', clearProps: 'all' });
    reveal($$(root, 'article > *:not(.sign)'), flavor);
    // פס התקדמות בראש העמוד: כמה מהשיעור כבר קראת
    const bar = h('div', { class: 'fxbar', 'aria-hidden': 'true' }); root.append(bar);
    own.push(ST.create({ start: 0, end: 'max', onUpdate: s => g.set(bar, { scaleX: s.progress }) }));
  }
  function homeFx(root) {
    g.from($$(root, '.hero h1, .hero p, .hero .ctl > *, .planbox'), { opacity: 0, y: 30, stagger: .08, duration: .7, ease: 'power3.out', clearProps: 'all' });
    $$(root, '.line').forEach((ln, i) => {
      const sts = $$(ln, '.st'), head = ln.querySelector('header');
      const tl = g.timeline({ paused: true });
      tl.from(head, { x: i % 2 ? -70 : 70, opacity: 0, duration: .6, ease: 'power3.out', clearProps: 'all' })
        .from(sts, { scale: 0, opacity: 0, stagger: .06, duration: .5, ease: 'back.out(2.6)', clearProps: 'all' }, '-=.3');
      if (below(ln)) { g.set([head, ...sts], { opacity: 0 }); own.push(ST.create({ trigger: ln, start: 'top 85%', once: true, onEnter: () => tl.play() })); } else tl.play();
    });
  }
  function listFx(root) {
    const page = root.querySelector('.page') || root;
    g.from($$(page, ':scope > h1, :scope > p'), { opacity: 0, y: 24, stagger: .07, duration: .55, ease: 'power3.out', clearProps: 'all' });
    reveal($$(page, '.ecard, .gens .gg, .cmp > section, :scope > section, details.oq, .gi, .nums > div, .formula').slice(0, 80));
  }

  function run(root, a) {
    own.forEach(t => t.kill()); own = [];
    if (off() || a === 'tour') return;
    a === 'l' ? lessonFx(root) : !a ? homeFx(root) : listFx(root);
    ST.refresh();
  }
  const page = (root, a) => { last = { root, a, at: Date.now() }; if (g) run(root, a); };

  // ---- בוחן ----
  const ask = box => { if (off()) return; g.from($$(box, '.qq, .opt, .ord .chip, .fill, .tw'), { opacity: 0, y: 16, stagger: .045, duration: .38, ease: 'power2.out', clearProps: 'all' }); };
  function burst(from) {
    const r = from.getBoundingClientRect(), cols = ['#d93830', '#f5a81c', '#12834c', '#1b66c9', '#8338c9'];
    for (let i = 0; i < 16; i++) {
      const p = h('i', { class: 'fxbit', style: `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${cols[i % 5]}` }); document.body.append(p);
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90;
      g.to(p, { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, rotation: Math.random() * 360, opacity: 0, duration: .9 + Math.random() * .4, ease: 'power3.out', onComplete: () => p.remove() });
    }
  }
  function judge(box, ok) {
    if (off()) return;
    const right = box.querySelector('.opt.right'), wrong = box.querySelector('.opt.wrong'), fb = box.querySelector('.fb');
    if (right) g.fromTo(right, { scale: 1 }, { scale: 1.05, duration: .16, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' });
    if (wrong) g.fromTo(wrong, { x: 0 }, { keyframes: { x: [0, -10, 10, -7, 7, -3, 0] }, duration: .45, ease: 'none', clearProps: 'transform' });
    if (fb) g.from(fb, { opacity: 0, y: -10, duration: .35, ease: 'power2.out', clearProps: 'all' });
    if (ok) burst(right || fb || box);
  }
  function score(box) {
    if (off()) return;
    const n = box.querySelector('.score strong');
    if (n && /^\d+$/.test(n.textContent)) { const end = +n.textContent, o = { v: 0 }; g.to(o, { v: end, duration: 1.1, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v) }); g.from(n, { scale: .4, duration: .8, ease: 'elastic.out(1, .5)', clearProps: 'transform' }); }
    $$(box, '.qbar i').forEach(i => g.from(i, { width: 0, duration: 1, delay: .2, ease: 'power3.out' }));
    g.from($$(box, '.revi, .bars > div'), { opacity: 0, x: 30, stagger: .07, duration: .45, delay: .3, ease: 'power2.out', clearProps: 'all' });
  }
  const flip = el => { if (!off()) g.from(el, { rotationY: 90, transformPerspective: 800, duration: .45, ease: 'back.out(1.7)', clearProps: 'transform' }); };

  window.FX = { page, ask, judge, score, flip, ready };
})();
