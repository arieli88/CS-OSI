// בדיקה עצמית: node test/check.js
const fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..');
global.window = global;
const C = require('../js/calc.js'), G = require('../js/generators.js');
const load = f => (0, eval)(fs.readFileSync(path.join(root, f), 'utf8'));
load('js/content/glossary.js'); [1, 2, 3].forEach(n => load(`js/content/lessons${n}.js`)); load('js/content/deep.js'); load('js/content/review.js');
const src = fs.readFileSync(path.join(root, 'js/widgets.js'), 'utf8');
const widgets = new Set([...src.matchAll(/^ {2}W[.]([a-z0-9A-Z]+) = /gm)].map(m => m[1]));
const ids = new Set(LESSONS.map(l => l.id)), lines = new Set(LINES.map(l => l.id)); let nq = 0;

// חישובים מול דוגמאות המצגות
const eq = assert.strictEqual, sub = (a, p) => C.subnet(C.parseIP(a), p);
eq(C.ip(sub('192.168.1.45', 24).net), '192.168.1.0'); eq(C.ip(sub('192.168.10.100', 26).net), '192.168.10.64'); eq(C.ip(sub('192.168.10.100', 26).bc), '192.168.10.127');
eq(sub('10.0.4.0', 22).hosts, 1022); eq(sub('172.16.5.0', 28).hosts, 14); eq(sub('10.0.0.0', 8).size, 16777216); eq(sub('1.2.3.4', 32).size, 1);
eq(C.checksum(['0110', '1011'], 4).check, '1101'); eq(C.parity('10110101'), '1'); eq(C.crc('110001', '1101').rem, '110'); eq(C.txMs(1500, 10), 1.2); eq(C.propMs(400), 2);
const dj = C.dijkstra(['R1', 'R2', 'R3', 'R4', 'R5'], [['R1', 'R2', 2], ['R1', 'R5', 4], ['R1', 'R4', 7], ['R2', 'R5', 1], ['R2', 'R3', 3], ['R5', 'R3', 2], ['R5', 'R4', 3], ['R3', 'R4', 1]], 'R1');
assert.deepStrictEqual(dj.d, { R1: 0, R2: 2, R3: 5, R4: 6, R5: 3 }); assert.deepStrictEqual(dj.rows.map(r => r.pick), [null, 'R1', 'R2', 'R5', 'R3', 'R4']);
eq(C.lpm(C.parseIP('172.16.4.55'), [{ net: '172.16.0.0', p: 16 }, { net: '172.16.4.0', p: 24 }, { net: '0.0.0.0', p: 0 }]).p, 24);
assert(C.isPrivate(C.parseIP('172.31.0.1')) && !C.isPrivate(C.parseIP('172.32.0.1'))); eq(C.parseIP('1.2.3.256'), null); eq(C.reno({ cwnd: 16, ssthresh: 16 }, 'dup').cwnd, 8);
assert(C.same('1,022', [1022]) && C.same(' 00000101', ['00000101']) && !C.same('101', ['0101']) && C.same('0.80', [0.8]) && C.same('/26', [26, '/26']));

// תוכן
const terms = (x, where) => { for (const m of JSON.stringify(x).matchAll(/[[][[]([a-z0-9]+)/g)) if (/[a-z]/.test(m[1])) assert(GLOSSARY[m[1]], `${where}: אין מונח ${m[1]}`); };
eq(ids.size, LESSONS.length);
for (const l of LESSONS) {
  assert(lines.has(l.line), l.id); terms(l.b, l.id); assert(l.q.length >= 5, `${l.id}: מעט שאלות`);
  l.b.filter(b => b.k === 'V').forEach(b => assert(widgets.has(b.w), `${l.id}: אין הדגמה ${b.w}`));
  l.b.filter(b => b.k === 'T').forEach(b => b.rows.forEach(r => eq(r.length, b.head.length, `${l.id}: טבלה ${b.head}`)));
  for (const q of l.q) {
    nq++; const o = Array.isArray(q) ? q[1] : q.o, all = o || q.order;
    if (all) { eq(new Set(all).size, all.length, `${l.id}: כפילות`); assert(all.length >= 2); } else assert(q.fill && q.fill.length, l.id);
    terms(q, l.id);
  }
}
for (const [k, g] of Object.entries(GLOSSARY)) { eq(g.length, 4, k); assert(ids.has(g[3]), `${k}: אין שיעור ${g[3]}`); }
COMPARE.forEach(([t, hd, rows]) => rows.forEach(r => eq(r.length, hd.length, t)));

// מחוללים
for (const g of G) {
  assert(ids.has(g.topic), g.id);
  for (let i = 0; i < 500; i++) {
    const x = g.make(), s = JSON.stringify(x); assert(x.q && x.steps.length && !/NaN|undefined|Infinity/.test(s), g.id + s);
    if (x.o) eq(new Set(x.o).size, x.o.length, g.id + s); else assert(C.same(String(x.fill[0]), x.fill), g.id);
  }
}
// שאלות פתוחות מהמצגות: מבנה תקין ושיעור קיים
for (const r of REVIEW) { if (r.length !== 5 || r.some(x => !x)) throw new Error('REVIEW לא תקין: ' + r[3]); if (!ids.has(r[2])) throw new Error('REVIEW: אין שיעור ' + r[2]); }
const used = new Set(LESSONS.flatMap(l => l.b.filter(b => b.k === 'V').map(b => b.w)));
console.log(`תקין: ${LESSONS.length} שיעורים, ${nq} שאלות, ${G.length} מחוללים, ${used.size} הדגמות, ${Object.keys(GLOSSARY).length} מונחים, ${REVIEW.length} שאלות פתוחות. לא בשימוש: ${[...widgets].filter(w => !used.has(w))}`);
