// חישובים טהורים (בלי DOM), נבדקים ב-test/check.js
(function (root) {
  const C = {};
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  C.R = R; C.pick = pick;
  C.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  C.bin = (n, w = 8) => (n >>> 0).toString(2).padStart(w, '0');
  C.hex = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, '0');

  // ---- IPv4 ----
  C.parseIP = s => {
    const p = String(s).trim().split('.');
    if (p.length !== 4 || p.some(x => !/^[0-9]{1,3}$/.test(x) || +x > 255)) return null;
    return p.reduce((a, x) => a * 256 + +x, 0);
  };
  C.ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
  C.ipBin = n => [24, 16, 8, 0].map(s => C.bin((n >>> s) & 255)).join('.');
  C.mask = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
  C.prefixOf = m => { for (let p = 0; p <= 32; p++) if (C.mask(p) === m) return p; return null; };
  C.subnet = (ip, p) => {
    const m = C.mask(p), net = (ip & m) >>> 0, size = 2 ** (32 - p), bc = net + size - 1;
    const plain = p <= 30;
    return { mask: m, net, size, bc, first: plain ? net + 1 : net, last: plain ? bc - 1 : bc, hosts: plain ? size - 2 : size };
  };
  C.isPrivate = n => [['10.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16]].some(([a, p]) => ((n & C.mask(p)) >>> 0) === C.parseIP(a));
  C.klass = o => o >= 1 && o <= 126 ? 'A' : o >= 128 && o <= 191 ? 'B' : o >= 192 && o <= 223 ? 'C' : o >= 224 && o <= 239 ? 'D' : o >= 240 ? 'E' : null;
  C.lpm = (ip, routes) => routes.filter(r => ((ip & C.mask(r.p)) >>> 0) === C.parseIP(r.net)).sort((a, b) => b.p - a.p)[0];

  // ---- שגיאות ----
  C.ones = s => s.split('').filter(c => c === '1').length;
  C.parity = (s, even = true) => String((C.ones(s) % 2) ^ (even ? 0 : 1));
  C.checksum = (blocks, w) => {
    const lim = 2 ** w; let sum = 0; const log = [];
    blocks.forEach((b, i) => {
      const raw = sum + parseInt(b, 2);
      const s = raw >= lim ? raw - lim + 1 : raw;
      if (i) log.push({ a: C.bin(sum, w), b, raw: raw.toString(2).padStart(w, '0'), carry: raw >= lim, s: C.bin(s, w) });
      sum = s;
    });
    return { sum: C.bin(sum, w), check: C.bin(lim - 1 - sum, w), log };
  };
  C.crc = (data, gen) => {
    const r = gen.length - 1, a = (data + '0'.repeat(r)).split(''), log = [];
    for (let i = 0; i < data.length; i++) if (a[i] === '1') {
      const before = a.slice(i, i + gen.length).join('');
      for (let j = 0; j < gen.length; j++) a[i + j] = a[i + j] === gen[j] ? '0' : '1';
      log.push({ i, before, after: a.slice(i, i + gen.length).join('') });
    }
    return { rem: a.slice(-r).join(''), log };
  };

  // ---- ביצועים ----
  C.txMs = (bytes, mbps) => bytes * 8 / (mbps * 1e6) * 1e3;
  C.propMs = km => km * 1e3 / 2e8 * 1e3;

  // ---- דייקסטרה ----
  C.dijkstra = (nodes, edges, src) => {
    const d = {}, prev = {}, done = []; nodes.forEach(n => d[n] = Infinity);
    const rows = [{ pick: null, d: { ...d }, done: [], prev: {} }];
    d[src] = 0;
    while (done.length < nodes.length) {
      const u = nodes.filter(n => !done.includes(n)).sort((a, b) => d[a] - d[b])[0];
      done.push(u);
      edges.forEach(([a, b, w]) => {
        const v = a === u ? b : b === u ? a : null;
        if (v && !done.includes(v) && d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; }
      });
      rows.push({ pick: u, d: { ...d }, done: done.slice(), prev: { ...prev } });
    }
    return { d, prev, rows };
  };

  // ---- TCP Reno כמו במצגת ----
  C.reno = (s, ev) => {
    let { cwnd, ssthresh } = s;
    if (ev === 'ok') cwnd = cwnd < ssthresh ? Math.min(cwnd * 2, ssthresh) : cwnd + 1;
    if (ev === 'dup') { ssthresh = Math.max(2, Math.floor(cwnd / 2)); cwnd = ssthresh; }
    if (ev === 'timeout') { ssthresh = Math.max(2, Math.floor(cwnd / 2)); cwnd = 1; }
    return { cwnd, ssthresh };
  };

  // השוואת תשובות: רווחים ופסיקים לא משנים; מספרים מושווים כמספרים, אבל רצף ביטים כמו 0010 מושווה כמחרוזת
  C.norm = s => String(s).trim().toLowerCase().replace(/[ ,]/g, '');
  const num = /^-?[0-9]+([.][0-9]+)?$/;
  C.same = (u, answers) => {
    const n = C.norm(u);
    return answers.some(a => {
      const m = C.norm(a);
      return m === n || (num.test(m) && num.test(n) && !/^[01]{3,}$/.test(m) && +m === +n);
    });
  };
  root.Calc = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
