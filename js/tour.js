// סיור בגלילה: מחשב סגור שנפתח ל־7 לוחות אלקטרוניים, לוח לכל שכבת OSI (Three.js + GSAP ScrollTrigger)
(function () {
  const { h, md } = E;
  const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', ...E.GSAP], load = E.load;
  // מלמעלה למטה. idx = מיקום הלוח מלמטה (פיזית 0 ... יישום 6)
  const LAYERS = [
    { k: 'app', n: 7, idx: 6, hex: 0x8338c9, c: 'var(--app)', he: 'יישום', en: 'Application', q: 'מה המשתמש רוצה?', pdu: 'Data', addr: 'אין', dev: 'דפדפן, שרת', who: 'הכותב של המכתב', what: 'כאן חיים היישומים: גלישה, דואר, שמות אתרים. זו השכבה היחידה שאתה רואה.', ex: '`GET /index.html` ב־HTTP, שאלת `DNS` על שם אתר.', p: 'HTTP, HTTPS, DNS, SMTP, FTP, SSH', note: 'ב־**TCP/IP** זו שכבה 5, והיא כוללת גם את ההצגה והשיחה.', go: 'app' },
    { k: 'pres', n: 6, idx: 5, hex: 0xc2417f, c: '#c2417f', he: 'הצגה', en: 'Presentation', q: 'באיזה פורמט המידע?', pdu: 'Data', addr: 'אין', dev: 'תוכנה במחשב', who: 'המתרגם', what: 'דואגת ששני הצדדים יבינו את המידע באותה צורה: **קידוד**, **דחיסה** ו**הצפנה**.', ex: 'טקסט ב־`UTF-8`, תמונה ב־`JPEG`, הצפנה ב־`TLS`.', p: 'TLS/SSL, JPEG, ASCII, UTF-8', note: 'קיימת רק ב־**OSI**. ב־TCP/IP היא חלק משכבת היישום.', go: 'layers' },
    { k: 'sess', n: 5, idx: 4, hex: 0x0e8f9e, c: '#0e8f9e', he: 'שיחה', en: 'Session', q: 'מי מדבר עם מי, ומתי?', pdu: 'Data', addr: 'אין', dev: 'תוכנה במחשב', who: 'המזכירה שמנהלת פגישות', what: 'פותחת, מנהלת וסוגרת **שיחות** בין יישומים. אם השיחה נקטעה, ממשיכה מנקודת ביקורת.', ex: 'חיבור לחשבון שנשמר בין דפים. הורדה שממשיכה מהאמצע.', p: 'NetBIOS, RPC, PPTP', note: 'קיימת רק ב־**OSI**. ב־TCP/IP היא חלק משכבת היישום.', go: 'layers' },
    { k: 'tr', n: 4, idx: 3, hex: 0x1b66c9, c: 'var(--tr)', he: 'תעבורה', en: 'Transport', q: 'לאיזה יישום? ובאמינות?', pdu: 'Segment', addr: 'פורט', dev: 'המחשבים בקצוות', who: 'השוער שמחלק לדירות', what: 'מעבירה בין **יישומים**, לא רק בין מחשבים. TCP מבטיח שהכול יגיע ובסדר. UDP פשוט זורק ומהר.', ex: 'פורט `443` הולך לדפדפן, פורט `53` ל־DNS.', p: 'TCP, UDP', go: 'ports' },
    { k: 'net', n: 3, idx: 2, hex: 0x12834c, c: 'var(--net)', he: 'רשת', en: 'Network', q: 'לאיזה מחשב בעולם?', pdu: 'Packet', addr: 'IP', dev: 'נתב', who: 'הדוור שבוחר מסלול בין ערים', what: 'מעבירה **בין רשתות** בעזרת כתובות IP. כל נתב בוחר רק את הצעד הבא. בלי הבטחות: Best-Effort.', ex: 'חבילה אל `8.8.8.8` קופצת מנתב לנתב, וה־TTL יורד בכל קפיצה.', p: 'IP, ARP, DHCP, NAT', go: 'ip' },
    { k: 'link', n: 2, idx: 1, hex: 0xf5a81c, c: 'var(--link)', he: 'קו', en: 'Data Link', q: 'לאיזה שכן?', pdu: 'Frame', addr: 'MAC', dev: 'מתג', who: 'הדוור של השכונה', what: 'אורזת ביטים ל**מסגרות** ומעבירה לשכן הקרוב באותו קישור. בודקת שגיאות עם FCS.', ex: 'מסגרת אל `AA:BB:CC:DD:EE:FF`. המתג יודע באיזה פורט הוא.', p: 'Ethernet, Wi-Fi, CSMA/CD', go: 'framing' },
    { k: 'phys', n: 1, idx: 0, hex: 0xd93830, c: 'var(--phys)', he: 'פיזית', en: 'Physical', q: 'איך נראה ביט?', pdu: 'Bits', addr: 'אין', dev: 'כבל, סיב, אנטנה', who: 'הכביש עצמו', what: 'הופכת 0 ו־1 לחשמל, לאור או לגלי רדיו. היא לא מבינה כתובות ולא תוכן.', ex: 'מתח גבוה = `1`, מתח נמוך = `0`. בסיב: אור דולק או כבוי.', p: 'נחושת, סיב אופטי, רדיו', go: 'phys' }
  ];
  let stop = () => { }, gen = 0;

  function page(main) {
    const stage = h('div', { class: 'tour-stage' }), labels = h('div', { class: 'tour-labels' }), canvasBox = h('div', { class: 'tour-canvas' }), now = h('div', { class: 'tour-now', 'aria-live': 'polite' });
    stage.append(canvasBox, labels, now);
    const card = (k, ...kids) => h('section', { class: 'tour-sec' + (k ? ' ' + k : '') }, h('div', { class: 'tour-card' }, ...kids));
    const btn = (t, href) => h('a', { class: 'btn', href }, t), replay = k => h('button', { type: 'button', class: 'btn ghost replay', 'data-leg': k }, '▶ נגן שוב');
    const secs = [
      card('hero', h('h1', {}, 'מה יש בתוך הרשת?'), h('p', {}, 'תחשוב על הרשת כמו על מחשב סגור. גלול, והוא ייפתח ל־7 לוחות אלקטרוניים: לוח לכל שכבה.'), h('p', { class: 'muted' }, 'גלול למטה')),
      card('', h('h2', {}, 'שבעה לוחות: מודל OSI'), h('p', { html: md('כל לוח הוא **שכבה** עם תפקיד אחד. הוא מדבר רק עם הלוח שמעליו והלוח שמתחתיו. החשמל שזורם ביניהם הוא המידע. לחץ על לוח או על השם שלו כדי לקפוץ אליו.') }), h('p', { class: 'muted' }, 'זוכרים מלמטה: פק"ר תשה"י. פיזית, קו, רשת, תעבורה, שיחה, הצגה, יישום.')),
      card('', h('h2', {}, 'ובמודל TCP/IP? חמש'), h('p', { html: md('באינטרנט בפועל עובדים עם **TCP/IP**. שם **הצגה** ו**שיחה** מתמזגות לתוך **היישום**, ונשארות 5 שכבות. תראה איך שלושת הלוחות העליונים נצמדים ללוח אחד.') })),
      ...LAYERS.map(L => card('lay', h('div', { class: 'tour-num', style: `--c:${L.c}` }, String(L.n)), h('h2', {}, `שכבת ה${L.he}`), h('bdi', { class: 'tour-en', dir: 'ltr' }, L.en + ' Layer'), h('p', { class: 'tour-q' }, L.q), h('p', { html: md(L.what) }), L.note ? h('p', { class: 'muted', html: md(L.note) }) : null, h('dl', { class: 'tour-facts' }, ...[['יחידת מידע', L.pdu], ['כתובת', L.addr], ['התקן', L.dev], ['פרוטוקולים', L.p]].flatMap(([a, b]) => [h('dt', {}, a), h('dd', { dir: 'auto' }, b)])), h('p', { class: 'story', style: `--c:${L.c}`, html: md(`כמו **${L.who}**. ${L.ex}`) }), btn('להסבר המלא על השכבה', '#/l/' + L.go))),
      card('fin', h('h2', {}, 'המסע: יורדים ועוטפים'), h('p', { html: md('הודעה יוצאת מהיישום ויורדת לוח אחרי לוח. בדרך מוסיפים לה **כותרות**: TCP, אחר כך IP, ואז MAC עם **FCS** בסוף. זה **כימוס**.') }), replay(0)),
      card('fin', h('h2', {}, 'ביטים על החוט'), h('p', { html: md('בלוח הפיזי הכול הופך לזרם של **ביטים**: חשמל שנוסע בכבל אל המחשב של המקבל.') }), replay(1)),
      card('fin', h('h2', {}, 'עולים ופותחים'), h('p', { html: md('אצל המקבל הכול הפוך: כל לוח **מוריד** את הכותרת שלו ומעביר למעלה, עד שהיישום מקבל בדיוק את מה שנשלח.') }), replay(2)),
      card('end', h('h2', {}, 'עכשיו אתה מכיר את המחשב מבפנים'), h('p', {}, 'כל שיעור באתר הוא לוח אחד מתוך השבעה. בחר מאיפה להמשיך.'), h('div', { class: 'ctl' }, btn('למפת השיעורים', '#/'), h('a', { class: 'btn ghost', href: '#/l/encaps' }, 'שיעור הכימוס'), h('a', { class: 'btn ghost', href: '#/exam' }, 'לבחנים')))
    ];
    const steps = h('div', { class: 'tour-steps' }, secs);
    main.replaceChildren(h('div', { class: 'tour' }, stage, steps));
    return { canvasBox, labels, secs, stage, now };
  }

  function fallback(main, msg) {
    main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'שבע השכבות'), h('p', { class: 'note' }, msg), ...LAYERS.map(L => h('a', { class: 'tour-flat', href: '#/l/' + L.go, style: `--c:${L.c}` }, h('b', {}, `${L.n}. ${L.he}`), h('span', {}, L.q)))));
  }

  // מסלולי נחושת אקראיים (קבועים לכל לוח) בקואורדינטות הלוח: x בין -3 ל־3, z בין -2 ל־2
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  function traceSet(seed) {
    const r = rnd(seed), out = [], cl = (v, m) => Math.max(-m, Math.min(m, v));
    for (let i = 0; i < 34; i++) {
      let x = -2.75 + r() * 5.5, z = -1.8 + r() * 3.6, dir = Math.floor(r() * 4) * Math.PI / 2; const pts = [[x, z]];
      for (let s = 0, n = 2 + Math.floor(r() * 3); s < n; s++) {
        const len = .3 + r() * 1.5; x = cl(x + Math.cos(dir) * len, 2.85); z = cl(z + Math.sin(dir) * len, 1.88); pts.push([x, z]);
        dir += (r() < .5 ? 1 : -1) * Math.PI / 4 * (r() < .5 ? 1 : 2);
      }
      const lens = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]));
      out.push({ pts, lens, total: lens.reduce((a, b) => a + b, 0) });
    }
    return out;
  }
  const along = (t, u) => { let d = u * t.total, i = 0; while (i < t.lens.length - 1 && d > t.lens[i]) d -= t.lens[i++]; const a = t.pts[i], b = t.pts[i + 1], k = t.lens[i] ? Math.min(1, d / t.lens[i]) : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const frac = x => ((x % 1) + 1) % 1;

  async function open(main) {
    stop(); const my = ++gen; // פתיחה כפולה: רק האחרונה ממשיכה
    main.replaceChildren(h('div', { class: 'page' }, h('p', { class: 'muted' }, 'טוען את הסיור...')));
    try { for (const s of LIBS) await load(s); } catch { fallback(main, 'הסיור בתלת־ממד צריך חיבור לאינטרנט כדי לטעון את הספריות. בינתיים, הנה השכבות:'); return; }
    if (my !== gen || !location.hash.startsWith('#/tour')) return; // עבר עמוד או נפתח שוב בזמן הטעינה
    const T = THREE; gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); // בטלפון שורת הכתובת שמופיעה ונעלמת לא תחשב מחדש את כל הגלילה
    const ui = page(main), calm = E.calm();
    let renderer; try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { fallback(main, 'הדפדפן לא תומך בתלת־ממד (WebGL). הנה השכבות:'); return; }
    let pr = Math.min(1.5, devicePixelRatio); renderer.setPixelRatio(pr); ui.canvasBox.append(renderer.domElement); // 2x על מסך חד = פי 4 פיקסלים, וזה מה שתוקע
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 300);
    scene.add(new T.HemisphereLight(0xd6e4ff, 0x0b1430, 1)); const sun = new T.DirectionalLight(0xffffff, .9); sun.position.set(6, 14, 9); scene.add(sun);
    const rim = new T.DirectionalLight(0x5fd4ff, .6); rim.position.set(-8, 4, -6); scene.add(rim);
    const grid = new T.GridHelper(80, 80, 0x2a6fa8, 0x15304f); grid.position.y = -8; grid.material.transparent = true; grid.material.opacity = .5; scene.add(grid);
    await document.fonts.ready; if (my !== gen) { renderer.dispose(); return; }

    // ---- טקסטורות מצוירות ----
    const cv = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); x.direction = 'ltr'; draw(x, w, hh); const t = new T.CanvasTexture(c); t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
    const rr = (x, a, b, w, hh, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, hh, r) : x.rect(a, b, w, hh); };
    const hexs = c => '#' + c.toString(16).padStart(6, '0');
    const glowTex = cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    const TR = {}, BT = {}, CT = {};
    LAYERS.forEach(L => {
      const tr = TR[L.k] = traceSet(L.idx * 7919 + 13);
      BT[L.k] = cv(768, 512, (x, W, H) => {
        const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#11583d'); g.addColorStop(1, '#073020'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const P = ([a, b]) => [(a + 3) / 6 * W, (b + 2) / 4 * H]; x.lineCap = x.lineJoin = 'round';
        tr.forEach((t, i) => {
          x.strokeStyle = i % 5 ? 'rgba(214,178,94,.7)' : 'rgba(245,210,125,.95)'; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); t.pts.forEach((p, j) => x[j ? 'lineTo' : 'moveTo'](...P(p))); x.stroke();
          [t.pts[0], t.pts[t.pts.length - 1]].forEach(p => { const [a, b] = P(p); x.fillStyle = '#e8c97f'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.fillStyle = '#062016'; x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); });
        });
        [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].forEach(([a, b]) => { x.fillStyle = '#d9b96a'; x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); x.fillStyle = '#0b0d10'; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); });
        x.fillStyle = hexs(L.hex); rr(x, 48, 34, 26, 26, 5); x.fill();
        x.fillStyle = '#f4f7fb'; x.font = '600 30px Fredoka, Arial'; x.textBaseline = 'middle'; x.fillText(`L${L.n}  ${L.en.toUpperCase()}`, 86, 48);
        x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; x.setLineDash([10, 6]); x.strokeRect(W / 2 - 160, H / 2 - 120, 320, 240);
      });
    });
    const chipTex = (lb, w, d) => CT[lb] || (CT[lb] = cv(256, Math.round(256 * d / w), (x, W, H) => { x.fillStyle = '#16181d'; x.fillRect(0, 0, W, H); x.fillStyle = '#262a32'; x.fillRect(8, 8, W - 16, H - 16); x.fillStyle = '#c9d1df'; x.font = `600 ${Math.min(60, W * 1.5 / lb.length)}px Fredoka, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lb, W / 2, H / 2); x.fillStyle = '#4a4f5a'; x.beginPath(); x.arc(24, 24, 9, 0, 7); x.fill(); }));
    const webTex = cv(512, 310, (x, W, H) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#8338c9'; x.fillRect(0, 0, W, 44);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(22 + i * 22, 22, 7, 0, 7); x.fill(); });
      x.fillStyle = '#fff'; rr(x, 92, 10, 400, 24, 12); x.fill(); x.fillStyle = '#555'; x.font = '500 16px "IBM Plex Mono", monospace'; x.textBaseline = 'middle'; x.fillText('https://www.site.co.il', 106, 23);
      x.fillStyle = '#14213d'; x.font = '600 34px Fredoka, Arial'; x.fillText('GET /index.html', 28, 86);
      x.fillStyle = '#d9cdf0'; rr(x, 28, 120, 180, 150, 10); x.fill();
      x.fillStyle = '#c4cad6'; for (let i = 0; i < 6; i++) { rr(x, 230, 124 + i * 25, 250 - (i % 3) * 50, 12, 6); x.fill(); }
    });
    const caseTex = cv(512, 450, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a465e'); g.addColorStop(1, '#1b2232'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#10151f'; for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { rr(x, 40 + c * 50, 50 + r * 30, 38, 10, 5); x.fill(); }
      x.fillStyle = '#9fb4d8'; x.font = '600 40px Fredoka, Arial'; x.fillText('NET·BOX', 40, 360);
      x.strokeStyle = '#3dff8a'; x.lineWidth = 6; x.beginPath(); x.arc(430, 390, 26, 0, 7); x.stroke();
    });
    const label = (text, w, fg, bg, ms) => { const m = new T.SpriteMaterial({ map: cv(256, 128, x => { x.fillStyle = bg; rr(x, 4, 14, 248, 100, 24); x.fill(); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(); x.fillStyle = fg; x.font = `600 ${text.length > 5 ? 38 : 56}px Fredoka, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 66); }), transparent: true }); ms.push(m); const s = new T.Sprite(m); s.scale.set(w, w / 2, 1); return s; };

    // ---- לוח אחד לכל שכבה, ומגדל של 7 לוחות ----
    const G = { box: new T.BoxGeometry(1, 1, 1), plane: new T.PlaneGeometry(1, 1), cyl: new T.CylinderGeometry(.5, .5, 1, 18), rod: new T.CylinderGeometry(.06, .06, 1, 10), torus: new T.TorusGeometry(.55, .045, 8, 40), arc: new T.TorusGeometry(.17, .05, 10, 20, Math.PI) };
    const BW = 6, BD = 4, BH = .14, TOP = BH / 2;
    const glowMat = color => { const m = new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true }); m.userData.glow = 1; return m; };

    // מיזוג רכיבים קבועים לפי חומר: מאות ציורים בכל פריים הופכים לעשרות
    function mergeStatic(s, P, list) {
      const by = new Map();
      list.forEach(o => { const root = o.parent === s ? s : P, key = root.id + ':' + o.material.uuid; if (!by.has(key)) by.set(key, { root, m: o.material, os: [] }); by.get(key).os.push(o); });
      by.forEach(({ root, m, os }) => {
        if (os.length < 2) return;
        const geos = os.map(o => { o.updateMatrix(); const mx = o.matrix.clone(); if (o.parent !== root) { o.parent.updateMatrix(); mx.premultiply(o.parent.matrix); } const g = o.geometry.toNonIndexed(); g.applyMatrix4(mx); return g; });
        const out = new T.BufferGeometry();
        ['position', 'normal', 'uv'].forEach(a => { const buf = new Float32Array(geos.reduce((n, g) => n + g.attributes[a].array.length, 0)); let off = 0; geos.forEach(g => { buf.set(g.attributes[a].array, off); off += g.attributes[a].array.length; }); out.setAttribute(a, new T.BufferAttribute(buf, geos[0].attributes[a].itemSize)); });
        geos.forEach(g => g.dispose()); os.forEach(o => o.parent.remove(o)); root.add(new T.Mesh(out, m));
      });
    }
    function makeBoard(L, anim) {
      const s = new T.Group(), ms = [], col = new T.Color(L.hex), light = col.clone().lerp(new T.Color(0xffffff), .5);
      const std = o => { const m = new T.MeshStandardMaterial({ roughness: .5, metalness: .1, ...o }); ms.push(m); return m; };
      const M = { side: std({ color: 0x0b4430 }), chip: std({ color: 0x1b1d22, roughness: .35 }), metal: std({ color: 0xc9ced8, metalness: .85, roughness: .3 }), gold: std({ color: 0xd8b45a, metalness: .9, roughness: .3 }), cap: std({ color: 0x23409a }), res: std({ color: 0xd9c49c }), dark: std({ color: 0x0a0c10 }), cable: std({ color: 0x2f7fe0, roughness: .6 }), ring: std({ color: L.hex, emissive: L.hex, emissiveIntensity: .7 }) };
      const led = new T.MeshBasicMaterial({ color: L.hex }), glow = glowMat(light); ms.push(led, glow);
      const statics = [], mesh = (geo, m, sx, sy, sz, x, y, z, P) => { const o = new T.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); P.add(o); if (P === s || P.userData.fixed) statics.push(o); return o; };
      mesh(G.box, M.side, BW, BH, BD, 0, 0, 0, s);
      const top = new T.Mesh(G.plane, std({ map: BT[L.k], roughness: .6 })); top.rotation.x = -Math.PI / 2; top.scale.set(BW, BD, 1); top.position.y = TOP + .002; s.add(top);
      mesh(G.box, led, BW, .05, .06, 0, 0, BD / 2 + .02, s); mesh(G.box, led, .06, .05, BD, BW / 2 + .02, 0, 0, s); // פס לד בצבע השכבה
      const P = new T.Group(); P.position.y = TOP; P.userData.fixed = 1; s.add(P);
      const chipAt = (x, z, w, d, lb, hh = .16) => { mesh(G.box, M.metal, w + .14, .035, d + .14, x, .018, z, P); mesh(G.box, M.chip, w, hh, d, x, hh / 2 + .03, z, P); const tp = new T.Mesh(G.plane, std({ map: chipTex(lb, w, d), roughness: .4 })); tp.rotation.x = -Math.PI / 2; tp.scale.set(w, d, 1); tp.position.set(x, hh + .032, z); P.add(tp); };
      const capAt = (x, z) => { mesh(G.cyl, M.cap, .16, .28, .16, x, .14, z, P); mesh(G.cyl, M.metal, .16, .02, .16, x, .29, z, P); };
      const jackAt = (x, z, ry = 0) => { const j = new T.Group(); j.position.set(x, 0, z); j.rotation.y = ry; j.userData.fixed = 1; P.add(j); mesh(G.box, M.metal, .55, .42, .6, 0, .21, 0, j); mesh(G.box, M.dark, .36, .26, .05, 0, .2, .3, j); return j; };
      const tag = (text, x, y, z, w = 1) => { const sp = label(text, w, '#fff', hexs(L.hex), ms); sp.position.set(x, y, z); P.add(sp); return sp; };
      const bob = (o, y, sp = 2, ph = 0) => anim.push(t => o.position.y = y + Math.sin(t * sp + ph) * .1);
      // רכיבים קטנים מפוזרים, מחוץ לאזור המרכזי ולשם הלוח
      const r = rnd(L.idx * 131 + 7); let nC = 0, nR = 0;
      for (let tries = 0; (nC < 5 || nR < 7) && tries < 300; tries++) {
        const x = -2.6 + r() * 5.2, z = -1.65 + r() * 3.3;
        if ((Math.abs(x) < 1.8 && z > -1.25) || (x < .2 && z < -1.3) || (x > 2 && Math.abs(z) < .7)) continue;
        if (nC < 5) { capAt(x, z); nC++; } else { mesh(G.box, M.res, .22, .07, .08, x, .05, z, P).rotation.y = r() < .5 ? 0 : Math.PI / 2; nR++; }
      }
      // רכיב מייצג לכל שכבה
      if (L.k === 'phys') {
        chipAt(0, 0, 1.1, 1.1, 'PHY'); mesh(G.cyl, M.metal, .22, .5, .22, -1.2, .12, .3, P).rotation.z = Math.PI / 2; jackAt(2.45, 0, Math.PI / 2);
        const curve = new T.CatmullRomCurve3([[2.75, .2, 0], [3.5, .2, .1], [4.3, .05, .6], [5.3, -.3, 1.1]].map(p => new T.Vector3(...p)));
        P.add(new T.Mesh(new T.TubeGeometry(curve, 40, .08, 8), M.cable));
        const zero = new T.MeshBasicMaterial({ color: 0x14213d }); ms.push(zero);
        const bits = [...Array(8)].map((_, i) => { const b = new T.Mesh(G.box, i % 2 ? M.metal : zero); if (i % 2) { const g = new T.Sprite(glow); g.scale.setScalar(3); b.add(g); } b.scale.setScalar(.16); P.add(b); return b; });
        anim.push(t => bits.forEach((b, i) => { b.position.copy(curve.getPointAt(frac(t * .18 + i / 8))); b.position.y += .14; b.rotation.y = t * 2; }));
      }
      if (L.k === 'link') { chipAt(0, -.2, 1.3, 1, 'MAC'); [-1.2, -.4, .4, 1.2].forEach(x => jackAt(x, 1.45)); const m = tag('AA:BB:CC', 0, 1.15, -.2, 1.5); bob(m, 1.15); }
      if (L.k === 'net') {
        chipAt(0, 0, 1.4, 1.4, 'ROUTER', .12); mesh(G.box, M.metal, 1.3, .06, 1.3, 0, .2, 0, P);
        for (let i = 0; i < 7; i++) mesh(G.box, M.metal, .05, .3, 1.24, -.54 + i * .18, .38, 0, P);
        const fan = new T.Group(); fan.position.y = .62; P.add(fan); const ring = new T.Mesh(G.torus, M.chip); ring.rotation.x = Math.PI / 2; fan.add(ring);
        const blades = new T.Group(); fan.add(blades); mesh(G.cyl, M.chip, .22, .1, .22, 0, 0, 0, blades);
        for (let i = 0; i < 5; i++) { const b = mesh(G.box, M.ring, .48, .02, .14, Math.cos(i * 1.257) * .27, 0, Math.sin(i * 1.257) * .27, blades); b.rotation.set(.4, -i * 1.257, 0); }
        anim.push(t => blades.rotation.y = t * 9); const ip = tag('IP', 1.95, 1.05, 0, .9); bob(ip, 1.05, 1.6);
      }
      if (L.k === 'tr') { chipAt(0, -.2, 1.4, .9, 'TCP/UDP'); ['80', '443', '53'].forEach((n, i) => { jackAt(-1.1 + i * 1.1, 1.45); bob(tag(n, -1.1 + i * 1.1, 1.05, 1.45, .8), 1.05, 2.4, i); }); }
      if (L.k === 'sess') {
        chipAt(0, 0, 1.3, 1, 'SESSION'); mesh(G.cyl, M.metal, .22, .5, .22, 1.3, .12, -.6, P).rotation.z = Math.PI / 2;
        const ring = new T.Mesh(G.torus, M.ring); ring.position.y = .8; P.add(ring); const ring2 = new T.Mesh(G.torus, M.ring); ring2.scale.setScalar(.7); ring2.position.y = .8; P.add(ring2);
        anim.push(t => { ring.rotation.set(t * 1.1, t * .7, 0); ring2.rotation.set(-t * .9, 0, t * 1.3); });
      }
      if (L.k === 'pres') {
        chipAt(-1, 0, 1, 1, 'UTF-8'); chipAt(.9, .5, .8, .6, 'JPEG', .12);
        const lock = new T.Group(); lock.position.set(.9, 0, -.6); P.add(lock); mesh(G.box, M.gold, .55, .42, .22, 0, .5, 0, lock); const sh = new T.Mesh(G.arc, M.metal); sh.position.y = .71; lock.add(sh);
        anim.push(t => lock.rotation.y = t * 1.2); bob(tag('TLS', .9, 1.3, -.6, .8), 1.3);
      }
      if (L.k === 'app') {
        const scr = new T.Group(); scr.position.z = -.4; P.add(scr); mesh(G.box, M.metal, .14, .55, .14, 0, .27, 0, scr); mesh(G.box, M.chip, 2.4, 1.5, .08, 0, 1.2, 0, scr);
        const face = new T.Mesh(G.plane, new T.MeshBasicMaterial({ map: webTex })); ms.push(face.material); face.scale.set(2.25, 1.36, 1); face.position.set(0, 1.2, .045); scr.add(face);
        anim.push(t => { scr.rotation.y = Math.sin(t * .8) * .25; scr.position.y = Math.sin(t * 1.6) * .06; });
      }
      // זרם: נקודות אור שרצות על מסלולי הנחושת
      const pulses = TR[L.k].filter(t => t.total > 1.4).slice(0, 8).map((t, i) => { const sp = new T.Sprite(glow); sp.scale.setScalar(.34); P.add(sp); return { sp, t, o: i / 8, v: .22 + (i % 3) * .08 }; });
      anim.push(t => { pulses.forEach(p => { const [x, z] = along(p.t, frac(t * p.v + p.o)); p.sp.position.set(x, .05, z); }); led.color.copy(col).multiplyScalar(.8 + .35 * Math.sin(t * 3 + L.idx)); });
      mergeStatic(s, P, statics);
      s.userData = { L, ms, P };
      return s;
    }

    function makeTower(withCase) {
      const g = new T.Group(), slabs = [], anim = [];
      LAYERS.forEach(L => { const s = makeBoard(L, anim); g.add(s); slabs[L.idx] = s; });
      const rodM = new T.MeshStandardMaterial({ color: 0xaab3c2, metalness: .8, roughness: .3, transparent: true }), busM = new T.MeshBasicMaterial({ color: 0x46dcff, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), sparkM = glowMat(0x8af0ff);
      const rods = [[2.81, -1.81], [-2.81, 1.81], [2.81, 1.81], [-2.81, -1.81]].map(([x, z], i) => { const o = new T.Mesh(G.rod, i === 3 ? busM : rodM); o.position.set(x, 0, z); g.add(o); return o; });
      const sparks = [...Array(7)].map(() => { const sp = new T.Sprite(sparkM); sp.scale.setScalar(.5); sp.position.set(-2.81, 0, -1.81); g.add(sp); return sp; });
      const boltM = new T.MeshBasicMaterial({ color: 0xc4f8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), bolt = new T.Mesh(new T.BufferGeometry(), boltM); g.add(bolt);
      let kase = null;
      if (withCase) {
        const cm = new T.MeshStandardMaterial({ color: 0x2a3344, metalness: .7, roughness: .35, transparent: true }), front = new T.MeshStandardMaterial({ map: caseTex, metalness: .5, roughness: .45, transparent: true }), pwM = glowMat(0x3dff8a);
        const shell = new T.Mesh(G.box, [cm, cm, cm, cm, front, cm]); shell.scale.set(BW + .5, 5.7, BD + .5); shell.position.y = .3;
        const lid = new T.Mesh(G.box, cm); lid.scale.set(BW + .7, .16, BD + .7);
        const pw = new T.Sprite(pwM); pw.scale.setScalar(.9); pw.position.set(BW / 2 - .95, -1.9, BD / 2 + .27);
        g.add(shell, lid, pw); kase = { shell, lid, pw, mats: [cm, front], pwM };
      }
      // מסגרת סגולה: שלושת הלוחות העליונים כשכבה אחת ב־TCP/IP
      const frameM = new T.LineBasicMaterial({ color: 0xc08bff, transparent: true }), frame = new T.LineSegments(new T.EdgesGeometry(G.box), frameM); g.add(frame);
      return { g, slabs, anim, rods, rodM, busM, sparks, sparkM, bolt, boltM, boltT: 0, kase, frame, frameM };
    }
    const A = makeTower(true), B = makeTower(false); scene.add(A.g, B.g);
    const wire = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 10), new T.MeshStandardMaterial({ color: 0x2f7fe0, roughness: .5 })); wire.rotation.z = Math.PI / 2; scene.add(wire);

    // ---- חבילה ----
    const INK = 0x14213d;
    const pbox = (w, c) => { const m = new T.Mesh(new T.BoxGeometry(w, .6, .6), new T.MeshStandardMaterial({ color: c, roughness: .5 })); m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: INK }))); return m; };
    const PK = [['MAC', 0xf5a81c, .7], ['IP', 0x12834c, .7], ['TCP', 0x1b66c9, .8], ['DATA', 0x8338c9, 1.3], ['FCS', 0xf5a81c, .55]].map(([t, c, w]) => { const m = pbox(w, c), l = label(t, .9, '#fff', '#14213d', []); l.position.set(0, .7, 0); m.add(l); m.userData.w = w; return m; });
    const pkg = new T.Group(); PK.forEach(m => pkg.add(m)); scene.add(pkg);
    const bitGlow = glowMat(0x9ff3ff), bits = [...Array(14)].map((_, i) => { const b = new T.Mesh(G.box, new T.MeshBasicMaterial({ color: i % 3 ? 0xffffff : 0x46dcff })); b.add(new T.Sprite(bitGlow)); b.children[0].scale.setScalar(3); scene.add(b); return b; });

    // ---- מצב שה־GSAP מזיז ----
    const st = { c: 1, e: 0, grp: 0, fa: 0, fi: 0, dist: 16, el: .38, ang: .7, spin: 1, t2: 0, pv: 0, pk: 0 };
    const clamp = x => Math.max(0, Math.min(1, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
    const ys = () => { const gap = lerp(.8, 1.75, st.e), w = [1, 1, 1, 1, 1 - .75 * st.grp, 1 - .75 * st.grp]; let acc = 0; const y = [0]; w.forEach(x => y.push(acc += x * gap)); return y.map(v => v - acc / 2); };
    const focusIdx = () => { const a = LAYERS[Math.floor(st.fi)], b = LAYERS[Math.min(6, Math.ceil(st.fi))]; return [a.idx, b.idx, st.fi - Math.floor(st.fi)]; };

    // ---- תוויות HTML שעוקבות אחרי הלוחות ----
    const goTo = L => ui.secs[3 + LAYERS.indexOf(L)].scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    const tags = LAYERS.map(L => { const num = h('b', {}, String(L.n)), name = h('span', {}, L.he), b = h('button', { type: 'button', class: 'tour-tag', style: `--c:${hexs(L.hex)}`, onclick: () => goTo(L) }, num, name); ui.labels.append(b); return { L, b, num, name }; });
    const ray = new T.Raycaster(), mouse = new T.Vector2();
    renderer.domElement.addEventListener('click', e => {
      const r = renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, cam);
      let o = (ray.intersectObjects(A.slabs, true)[0] || {}).object; while (o && !(o.userData && o.userData.L)) o = o.parent;
      if (o && st.e > .5 && st.t2 < .5) goTo(o.userData.L);
    });

    // ---- ברק בין שני לוחות סמוכים ----
    const zap = (TW, y) => {
      const i = Math.floor(Math.random() * 6), a = new T.Vector3(-2 + Math.random() * 4, y[i] + .1, -1.2 + Math.random() * 2.4), b = new T.Vector3(a.x + (Math.random() - .5) * 1.2, y[i + 1] - .08, a.z + (Math.random() - .5) * .8), pts = [];
      for (let k = 0; k <= 8; k++) { const p = a.clone().lerp(b, k / 8); if (k && k < 8) p.add(new T.Vector3((Math.random() - .5) * .4, 0, (Math.random() - .5) * .4)); pts.push(p); }
      const path = new T.CurvePath(); for (let k = 0; k < 8; k++) path.add(new T.LineCurve3(pts[k], pts[k + 1]));
      TW.bolt.geometry.dispose(); TW.bolt.geometry = new T.TubeGeometry(path, 32, .03, 5);
    };

    // ---- המסע: באיזה מחשב ובאיזה לוח החבילה עכשיו ----
    const STEP = [
      ['יישום: נוצרים הנתונים (DATA)', 'הצגה: הנתונים מקבלים פורמט, ואם צריך גם הצפנה', 'שיחה: מנהלים את השיחה בין היישומים', 'תעבורה: נוספת כותרת TCP עם פורטים. עכשיו זה Segment', 'רשת: נוספת כותרת IP עם כתובות IP. עכשיו זה Packet', 'קו: נוספות כותרת MAC וסיומת FCS. עכשיו זה Frame', 'פיזית: הכול הופך לביטים'],
      ['יישום: הנתונים הגיעו בדיוק כמו שנשלחו', 'הצגה: מפענחים את הפורמט', 'שיחה: השיחה ממשיכה', 'תעבורה: מורידים את TCP ומעבירים ליישום לפי הפורט', 'רשת: מורידים את כותרת IP', 'קו: בודקים FCS ומורידים את MAC', 'פיזית: הביטים נקלטים מהכבל'],
      ['ביטים נוסעים בכבל אל המחשב של המקבל']
    ];
    const journey = () => { const p = st.pk; if (st.pv < .01) return null; if (p < .4) return { side: 0, li: Math.min(6, Math.floor(p / .4 * 7)) }; if (p < .6) return { side: 2, li: 6 }; return { side: 1, li: 6 - Math.min(6, Math.floor((p - .6) / .4 * 7)) }; };

    // ---- ציור ----
    const v = new T.Vector3(); let alive = true, raf, t0 = performance.now(), last = 0, rot = 0;
    let SW = 1, SH = 1, slow = 0, frames = 0;
    const size = () => { const w = SW = ui.stage.clientWidth, hh = SH = ui.stage.clientHeight; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.fov = w < 700 ? 52 : 40; cam.updateProjectionMatrix(); tags.forEach(x => x.b._w = 0); };
    addEventListener('resize', size); size();
    function frame(now) {
      if (!alive) return; if (!renderer.domElement.isConnected) { kill(); return; }
      const t = Math.max(0, (now - t0) / 1000), dt = Math.min(.1, t - last); last = t;
      if (pr > 1 && dt > .028 && ++slow > 40) { pr = 1; renderer.setPixelRatio(1); size(); } // מכשיר איטי: יורדים לרזולוציה רגילה // זמן ה־rAF יכול להקדים את t0; זמן שלילי שבר את העקומות
      const jr = journey(), y = ys(), [fa, fb, fk] = focusIdx(), narrow = SW < 700, sx = narrow ? 0 : -2.1; // במחשב המגדל משמאל, הכרטיס מימין
      rot = (rot + Math.max(0, dt) * .3) % (Math.PI * 2);
      A.g.rotation.y = (rot > Math.PI ? rot - Math.PI * 2 : rot) * st.spin;
      A.g.position.x = lerp(sx, -4.8, ease(st.t2)); B.g.position.x = lerp(sx + 12, 4.8, ease(st.t2));
      const gsA = narrow ? lerp(.72, .55, st.t2) : 1; A.g.scale.setScalar(gsA); B.g.scale.setScalar(Math.max(.001, ease(st.t2)) * gsA);
      const warm = ++frames < 4; // בפריימים הראשונים מציירים הכול (מאחורי הקופסה) כדי שהטקסטורות יעלו לכרטיס המסך מראש ולא בזמן הגלילה
      B.g.visible = st.t2 > .01 || warm; // המחשב השני מצויר רק כשהוא על המסך
      [A, B].forEach((TW, ti) => {
        if (!TW.g.visible) return;
        const top = ti ? 1 : 1 - st.fa * .75, inside = ti || st.c < .98 || warm; // מחשב סגור: הלוחות מוסתרים בתוך הקופסה
        TW.slabs.forEach((s, i) => {
          s.visible = inside; if (!inside) return; s.position.y = y[i];
          const hl = ti ? 0 : st.fa * ((i === fa ? 1 - fk : 0) + (i === fb && fa !== fb ? fk : 0)), op = ti ? 1 : 1 - st.fa * .85 * (1 - hl);
          const jb = jr && jr.side === ti && LAYERS[jr.li].idx === i ? 1 : 0; s.scale.setScalar(1 + hl * .12 + jb * (.1 + .02 * Math.sin(t * 6))); s.rotation.y = hl * Math.sin(t * 1.2) * .14; s.userData.P.scale.y = lerp(.3, 1, ease(st.e));
          if (s.userData.op !== op) { s.userData.op = op; s.userData.ms.forEach(m => { m.opacity = op; m.transparent = op < .999 || !!m.userData.glow; }); }
        });
        const lo = y[0] - .3, hi = y[6] + .6, on = clamp(st.e * 2) * top;
        TW.rods.forEach(o => { o.position.y = (lo + hi) / 2; o.scale.y = hi - lo; });
        TW.rodM.opacity = top; TW.busM.opacity = .85 * on; TW.sparkM.opacity = on;
        TW.sparks.forEach((sp, k) => sp.position.y = lerp(hi, lo, frac(t * .35 + k / TW.sparks.length)));
        if (inside) TW.anim.forEach(f => f(t));
        if (!calm && on > .3 && t - TW.boltT > .12) { TW.boltT = t; zap(TW, y); }
        TW.boltM.opacity = calm || Math.random() < .3 ? 0 : clamp((st.e - .3) * 2) * top * (.5 + Math.random() * .5);
        const fm = ti ? 0 : st.grp; TW.frame.visible = fm > .01; TW.frameM.opacity = fm; TW.frame.position.y = (y[4] + y[6]) / 2 + .45; TW.frame.scale.set(BW + .5, y[6] - y[4] + 1.5, BD + .5);
      });
      if (A.kase) {
        const { shell, lid, pw, mats, pwM } = A.kase, c = st.c, on = c > .01;
        mats.forEach(m => m.opacity = c); pwM.opacity = c * (.6 + .4 * Math.sin(t * 3)); shell.visible = lid.visible = pw.visible = on;
        lid.position.y = 3.23 + (1 - c) * 8; lid.rotation.x = (1 - c) * .9;
      }
      const ty = (st.fa * lerp(y[fa], y[fb], fk) * (1 - st.t2)) * gsA - (narrow ? 2.4 : 0), dist = st.dist * (narrow ? 1.1 + .3 * st.fa : 1); // בטלפון המגדל למעלה והכרטיס למטה
      const tx = lerp(narrow ? 0 : 1.1 + st.fa * .5, 0, st.t2);
      cam.position.set(tx + dist * Math.sin(st.ang) * Math.cos(st.el), ty + dist * Math.sin(st.el), dist * Math.cos(st.ang) * Math.cos(st.el));
      cam.lookAt(tx, ty, 0);
      // החבילה: יורדת במגדל השולח, נוסעת בכבל, עולה במגדל המקבל
      const p = st.pk, yIdx = k => { const f = Math.max(0, Math.min(6, k)), a = LAYERS[Math.floor(f)].idx, b = LAYERS[Math.ceil(f)].idx; return lerp(y[a], y[b], f - Math.floor(f)); };
      let u, side, hdr, bitsOn;
      if (p < .4) { u = p / .4 * 7; side = 0; hdr = [clamp(u - 5), clamp(u - 4), clamp(u - 3), 1, clamp(u - 5)]; bitsOn = clamp(u - 6); }
      else if (p < .6) { u = 6; side = 2; hdr = [1, 1, 1, 1, 1]; bitsOn = 1; }
      else { const w = (p - .6) / .4 * 7; u = 6 - Math.min(6, w); side = 1; hdr = [1 - clamp(w - 1), 1 - clamp(w - 2), 1 - clamp(w - 3), 1, 1 - clamp(w - 1)]; bitsOn = 1 - clamp(w); }
      const yy = yIdx(u) + .95, gx = side === 1 ? B.g.position.x : A.g.position.x;
      let x = 0; const ws = PK.map((m, i) => m.userData.w * Math.max(.001, hdr[i])), total = ws.reduce((a, b) => a + b, 0);
      PK.forEach((m, i) => { m.scale.setScalar(Math.max(.001, hdr[i]) * (1 - bitsOn * .999)); m.position.x = x + ws[i] / 2 - total / 2; x += ws[i]; });
      pkg.visible = st.pv > .01 && bitsOn < 1; pkg.position.set(gx, yy * gsA, 2.6 * gsA); pkg.rotation.y = Math.sin(t * 2) * .15; pkg.scale.setScalar(gsA * 1.5 * (1 + Math.sin(t * 5) * .04));
      const wy = (y[0] + .4) * gsA, x1 = A.g.position.x, x2 = B.g.position.x, trip = side === 2 ? (p - .4) / .2 : side === 1 ? 1 : 0;
      wire.position.set((x1 + x2) / 2, wy, 2.6 * gsA); wire.scale.set(1, Math.max(.001, x2 - x1), 1); wire.visible = st.t2 > .05;
      bits.forEach((b, i) => { const k = i / bits.length, bx = lerp(x1, x2, clamp(trip * 1.4 - k * .4)); b.visible = st.pv > .01 && bitsOn > .01; b.position.set(side === 0 && trip === 0 ? lerp(gx, gx + (k - .5) * 3, bitsOn) : bx, wy + .3 * gsA + Math.sin(t * 6 + i) * .12, 2.6 * gsA); b.scale.setScalar(gsA * .3 * Math.max(.001, bitsOn)); b.rotation.set(t * 2 + i, t * 3, 0); });
      renderer.render(scene, cam);
      const on = jr && st.t2 > .5 && st.pv > .5, txt = on ? STEP[jr.side][jr.side === 2 ? 0 : jr.li] : '';
      if (ui.now.dataset.t !== txt) { ui.now.dataset.t = txt; ui.now.textContent = txt; ui.now.style.setProperty('--c', on ? hexs(LAYERS[jr.li].hex) : '#fff'); ui.now.classList.toggle('on', !!txt); }
      // תוויות
      const W = SW, H = SH;
      tags.forEach(({ L, b, num, name }) => {
        v.set(3.2, 0, 2).applyMatrix4(A.slabs[L.idx].matrixWorld).project(cam);
        const merged = st.grp > .5, osiOnly = L.k === 'pres' || L.k === 'sess';
        const vis = clamp((st.e - .45) * 3) * (1 - st.t2) * (1 - st.fa * (L.idx === fa || L.idx === fb ? 0 : 1)) * (osiOnly ? 1 - st.grp : 1);
        if (L.k === 'app') { const n = merged ? '5' : '7', s = merged ? 'יישום ב־TCP/IP' : L.he; if (num.textContent !== n) { num.textContent = n; name.textContent = s; } }
        if (!b._w || b._n !== num.textContent) { b._w = b.offsetWidth; b._n = num.textContent; } // מודדים רק כשהטקסט משתנה: מדידה בכל פריים מכריחה חישוב פריסה
        b.style.transform = `translate(${Math.min(W - b._w - 6, (v.x + 1) / 2 * W)}px, ${(1 - v.y) / 2 * H}px) translate(0, -50%)`; b.style.opacity = vis; b.style.pointerEvents = vis > .3 ? 'auto' : 'none'; b.tabIndex = vis > .3 ? 0 : -1;
      });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    // ---- ציר הזמן לפי גלילה: יחידה = מסך אחד ----
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    const at = (k, props) => tl.to(st, { ...props, duration: .55 }, k - .65); // מגיעים למצב של מקטע k כשהכרטיס שלו נכנס
    tl.set(st, {}, 0);
    at(1, { c: 0, e: 1, spin: 0, ang: -.35, el: .26, dist: 22 });
    at(2, { grp: 1, ang: .4 });
    LAYERS.forEach((L, i) => at(3 + i, { grp: 0, fa: 1, fi: i, dist: 13.5, el: .32, ang: i % 2 ? .55 : -.55 }));
    at(10, { fa: 0, t2: 1, pv: 1, dist: 25, el: .18, ang: 0, e: .5 });
    at(13, { t2: 0, pv: 0, e: 0, c: 1, dist: 16, el: .38, ang: .7, spin: 1 });
    const trig = ScrollTrigger.create({ trigger: '.tour-steps', start: 'top top', end: 'bottom bottom', scrub: calm ? true : .7, animation: tl });
    // כרטיסים נכנסים בתנועה מוגזמת
    const cards = ui.secs.map(s => s.querySelector('.tour-card'));
    const cardTw = calm ? [] : cards.slice(1).map(c => gsap.from(c, { y: 120, rotate: -4, scale: .85, opacity: 0, duration: .9, ease: 'back.out(1.8)', scrollTrigger: { trigger: c, start: 'top bottom-=40', toggleActions: 'play none none reverse' } }));
    // המסע מתנגן לפי זמן כשמגיעים למסך שלו: גלילה מהירה לא מריצה אותו מהר
    const LEGS = [[0, .399, 9], [.4, .599, 6], [.6, 1, 9]]; let pkTw = null; // עוצרים רגע לפני הגבול כדי שהכיתוב לא יקפוץ לשלב הבא
    const playLeg = k => { pkTw && pkTw.kill(); const [a, b, d] = LEGS[k]; st.pk = a; pkTw = gsap.to(st, { pk: b, duration: calm ? .01 : d, ease: 'none' }); };
    const legTrig = LEGS.map((_, k) => ScrollTrigger.create({ trigger: ui.secs[10 + k], start: 'top 60%', end: 'bottom 40%', onEnter: () => playLeg(k), onEnterBack: () => playLeg(k) }));
    legTrig.push(ScrollTrigger.create({ trigger: ui.secs[10], start: 'top 60%', onLeaveBack: () => { pkTw && pkTw.kill(); st.pk = 0; } }));
    ui.secs.forEach(sec => sec.querySelectorAll('.replay').forEach(b => b.onclick = () => playLeg(+b.dataset.leg)));
    const kill = () => { alive = false; pkTw && pkTw.kill(); legTrig.forEach(x => x.kill()); cancelAnimationFrame(raf); removeEventListener('resize', size); trig.kill(); tl.kill(); cardTw.forEach(x => { x.scrollTrigger && x.scrollTrigger.kill(); x.kill(); }); renderer.dispose(); };
    stop = () => { kill(); stop = () => { }; };
  }
  window.Tour = { open: main => open(main), stop: () => stop() };
})();
