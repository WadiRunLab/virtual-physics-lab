/* Physics Lab: shared helpers. Random numbers, statistics, numbers and text, saved work, checking.
   Nothing in this file touches the page, so the lab definitions can be tested without a browser. */
(function (root) {
  'use strict';
  const PL = root.PL = root.PL || {};

  PL.g = 9.80;
  PL.STATIONS = 30;
  PL.owner = 'Physics Lab is owned and run by Prof.\u00a0Mahmoud\u00a0Hammouri.';   /* the line under every lab; index.html and 404.html have it too */
  PL.labs = [];
  /* Lab text is written with *x* for a variable, ^{2} raised and _{1} lowered; it is turned into HTML once, here. */
  PL.mk = s => s.replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\*([^*]+)\*/g, '<i class="v">$1</i>');
  PL.frac = (a, b) => '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';
  PL.root_ = a => '<span class="root">\u221a<span>' + a + '</span></span>';
  const TEXT = ['goal', 'background', 'intro', 'hint', 'q', 'why', 'again', 'wait'], LISTS = ['steps', 'equipmentList'];
  const dress = o => {
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (TEXT.includes(k) && typeof v === 'string') o[k] = PL.mk(v);
      else if (LISTS.includes(k) || (k === 'options' && typeof v[0] === 'string')) o[k] = v.map(PL.mk);
      else if (['parts', 'questions', 'conclusion', 'graphs', 'setup'].includes(k)) v.forEach(dress);
      else if (k === 'table' || k === 'late') dress(v);
    }
  };
  PL.define = lab => { dress(lab); PL.labs.push(lab); PL.labs.sort((a, b) => a.n - b.n); return lab; };
  PL.lab = id => PL.labs.find(l => l.id === id);

  /* ---------- random numbers ---------- */
  PL.rng = seed => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  PL.hash = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  /* One normal deviate, held inside +-2 so that nobody gets a wild reading. */
  PL.gauss = rnd => {
    if (!rnd) return 0;
    const u = Math.max(1e-9, rnd()), v = rnd();
    return Math.max(-2, Math.min(2, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)));
  };
  /* A reading: the true value with a relative and an absolute measurement error. */
  PL.noisy = (x, rel, abs, rnd) => x * (1 + rel * PL.gauss(rnd)) + abs * PL.gauss(rnd);

  /* Each station's apparatus is slightly different, and always the same for that station. */
  PL.equipment = (lab, station) => {
    const r = PL.rng(PL.hash(lab.id + '#' + station));
    for (let i = 0; i < 6; i++) r();
    const pick = (lo, hi, step) => {
      const n = Math.round((hi - lo) / step);
      return +(lo + step * Math.floor(r() * (n + 1))).toFixed(6);
    };
    pick.from = list => list[Math.floor(r() * list.length)];
    return lab.equipment ? lab.equipment(pick, station) : {};
  };

  /* ---------- statistics ---------- */
  PL.fitLine = (pts, throughZero) => {
    const n = pts.length;
    if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; }
    let m, b;
    if (throughZero) {
      if (!sxx) return null;
      m = sxy / sxx; b = 0;
    } else {
      const d = n * sxx - sx * sx;
      if (Math.abs(d) < 1e-12 * Math.max(1, n * sxx)) return null;
      m = (n * sxy - sx * sy) / d; b = (sy - m * sx) / n;
    }
    const ym = sy / n;
    let res = 0, tot = 0;
    for (const [x, y] of pts) { res += (y - m * x - b) ** 2; tot += (y - ym) ** 2; }
    return { m, b, r2: tot > 0 ? Math.max(0, 1 - res / tot) : 1, n };
  };
  PL.fitParabola = pts => {
    if (pts.length < 3) return null;
    const s = [0, 0, 0, 0, 0], t = [0, 0, 0];
    for (const [x, y] of pts) {
      let p = 1;
      for (let k = 0; k < 5; k++) { s[k] += p; if (k < 3) t[k] += p * y; p *= x; }
    }
    const M = [[s[4], s[3], s[2], t[2]], [s[3], s[2], s[1], t[1]], [s[2], s[1], s[0], t[0]]];
    for (let i = 0; i < 3; i++) {
      let p = i;
      for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
      if (Math.abs(M[p][i]) < 1e-14) return null;
      [M[i], M[p]] = [M[p], M[i]];
      for (let r = 0; r < 3; r++) {
        if (r === i) continue;
        const f = M[r][i] / M[i][i];
        for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c];
      }
    }
    const A = M[0][3] / M[0][0], B = M[1][3] / M[1][1], C = M[2][3] / M[2][2];
    const ym = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    let res = 0, tot = 0;
    for (const [x, y] of pts) { res += (y - A * x * x - B * x - C) ** 2; tot += (y - ym) ** 2; }
    return { A, B, C, r2: tot > 0 ? Math.max(0, 1 - res / tot) : 1, n: pts.length };
  };

  /* ---------- numbers ---------- */
  /* What a student typed -> a number, or null. Takes 1.23, 1,23, 1,960, 1.2e-3, 1.2 x 10^-3, "0.52 m/s", "3 %". */
  PL.num = s => {
    if (typeof s === 'number') return isFinite(s) ? s : null;
    if (s == null) return null;
    let t = String(s).trim().replace(/[\u2212\u2012\u2013\u2014]/g, '-').replace(/\s+/g, '');
    if (!t) return null;
    t = t.replace(/[x\u00d7*]10\^?\(?([-+]?\d+)\)?/i, 'e$1');
    if (/^[-+]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?(?!\d)/.test(t)) t = t.replace(/,/g, '');
    else if ((t.match(/,/g) || []).length === 1 && !t.includes('.')) t = t.replace(',', '.');
    const m = /^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(?:$|[a-z\u00b0%\u00b5\u03a9].*$)/i.exec(t);
    if (!m) return null;
    const v = Number(m[1]);
    return isFinite(v) ? v : null;
  };
  const minus = s => s.replace(/-/g, '\u2212');
  PL.fixed = (x, dec) => {
    if (x == null || !isFinite(x)) return '\u2013';
    let s = x.toFixed(dec);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    return minus(s);
  };
  /* Significant figures, without an exponent for ordinary sizes. */
  PL.sig = (x, n) => {
    n = n || 3;
    if (x == null || !isFinite(x)) return '\u2013';
    if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e < -4 || e > 5) {
      const p = x.toExponential(n - 1).split('e');
      return minus(p[0]) + ' \u00d7 10' + PL.supers(String(+p[1]));
    }
    return minus(x.toFixed(Math.max(0, Math.min(8, n - 1 - e))));
  };
  const SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '-': '\u207b', '+': '\u207a' };
  const SUB = { '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084', '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089' };
  PL.supers = s => s.replace(/[-+0-9]/g, c => SUP[c]);

  /* ---------- text ----------
     Labels are written once in a small markup: *x* italic, ^{2} raised, _{1} lowered.
     html() is for the page, plain() for menus, file headers and screen readers, svg() for graph labels. */
  PL.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  PL.html = s => PL.esc(s)
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/\*([^*]+)\*/g, '<i class="v">$1</i>');
  /* a unit as it follows a number: 12.0 cm, but 50% and 30\u00b0 */
  PL.unit = u => !u ? '' : (u === '%' || u === '\u00b0' ? '' : ' ') + PL.html(u);
  PL.plain = s => String(s == null ? '' : s)
    .replace(/\^\{([^}]*)\}/g, (_, a) => /^[-+0-9]+$/.test(a) ? PL.supers(a) : '^' + a)
    .replace(/_\{([^}]*)\}/g, (_, a) => /^[0-9]+$/.test(a) ? a.replace(/\d/g, d => SUB[d]) : ' ' + a)
    .replace(/\*([^*]+)\*/g, '$1');
  PL.svg = s => PL.esc(s)
    .replace(/\^\{([^}]*)\}/g, (_, a) => /^[-+0-9]+$/.test(a) ? PL.supers(a) : '<tspan dy="-0.4em" font-size="75%">' + a + '</tspan><tspan dy="0.3em">\u200b</tspan>')
    .replace(/_\{([^}]*)\}/g, '<tspan dy="0.28em" font-size="75%">$1</tspan><tspan dy="-0.21em">\u200b</tspan>')
    .replace(/\*([^*]+)\*/g, '<tspan font-style="italic" font-family="STIX Two Text,Cambria,Times New Roman,serif" font-size="108%">$1</tspan>');

  /* ---------- saved work (stays in this browser) ---------- */
  const PRE = 'physicslab.v1.';
  PL.store = {
    ok: true,
    get(k) { try { return JSON.parse(root.localStorage.getItem(PRE + k)); } catch (e) { return null; } },
    set(k, v) { try { root.localStorage.setItem(PRE + k, JSON.stringify(v)); this.ok = true; } catch (e) { this.ok = false; } return this.ok; },
    remove(k) { try { root.localStorage.removeItem(PRE + k); } catch (e) { /* nothing saved */ } },
    clearAll() {
      try { Object.keys(root.localStorage).filter(k => k.startsWith(PRE)).forEach(k => root.localStorage.removeItem(k)); } catch (e) { /* nothing saved */ }
    }
  };
  PL.newStudent = () => ({ name: '', course: '', partners: '', station: 1 + Math.floor(Math.random() * PL.STATIONS) });
  PL.student = () => {
    let s = PL.store.get('student');
    if (!s || !(s.station >= 1 && s.station <= PL.STATIONS)) { s = Object.assign(PL.newStudent(), s || {}); if (!(s.station >= 1 && s.station <= PL.STATIONS)) s.station = 1; PL.store.set('student', s); }
    return s;
  };
  PL.newWork = (lab, station) => ({ v: 1, lab: lab.id, station, cells: {}, setup: {}, graphs: {}, ans: {}, marks: {}, runs: {}, first: null, last: null });

  /* ---------- table cells ----------
     A cell is open when the student fills it in: not a set value, not given in that row, not blank. */
  PL.rawRow = (t, i, eq) => Object.assign({}, typeof t.rows[i] === 'function' ? t.rows[i](eq) : t.rows[i]);
  PL.open = (col, raw) => col.kind !== 'given' && raw[col.k] == null && !(col.skip && col.skip(raw));
  PL.colName = col => (col.p || PL.plain(col.h)) + (col.u ? ' (' + PL.plain(col.u) + ')' : '');

  /* ---------- reading a student's work as numbers ---------- */
  PL.context = (lab, work) => {
    const eq = PL.equipment(lab, work.station);
    const part = pid => lab.parts.find(p => p.id === pid);
    const c = {
      g: PL.g, eq, work, lab,
      row(pid, i) {
        const t = part(pid).table, r = PL.rawRow(t, i, eq), typed = (work.cells[pid] || [])[i] || {};
        for (const col of t.cols) if (PL.open(col, r)) r[col.k] = PL.num(typed[col.k]);
        r.i = i;
        return r;
      },
      rows(pid) { return part(pid).table.rows.map((_, i) => c.row(pid, i)); },
      pts(pid, xk, yk) { return c.rows(pid).filter(r => r[xk] != null && r[yk] != null && typeof r[xk] === 'number' && typeof r[yk] === 'number').map(r => [r[xk], r[yk], r.i]); },
      fit(pid, xk, yk, zero) { const p = c.pts(pid, xk, yk); return p.length >= 3 ? PL.fitLine(p, zero) : null; },
      slope(pid, xk, yk) { const f = c.fit(pid, xk, yk); return f ? f.m : null; },
      setup(pid, k) { return PL.num((work.setup[pid] || {})[k]); },
      ans(id) { return PL.num(work.ans[id]); }
    };
    return c;
  };

  /* ---------- checking ---------- */
  const near = (v, want, rel, abs) => Math.abs(v - want) <= Math.abs(want) * rel + abs;
  PL.near = near;
  /* Rounding is never a mistake. Students write about three figures, and many keep more of them in the calculator. slack() is how far
     that can move a result: half a unit in the last figure written (the third at least) of every value it is worked out from, and half
     a unit in its own third figure. f(c, r) works the result out, r is a table row and typed holds its other calculated columns. */
  const figures = raw => {
    const t = String(raw == null ? '' : raw).replace(/[a-z\u00d7*\u00b0%\u00b5\u03bc\u03a9].*$/i, '').replace(/[^\d.]/g, '');
    return Math.max(3, (t.includes('.') ? t : t.replace(/0+$/, '')).replace(/^[0.]+/, '').replace('.', '').length);
  };
  const half = (v, raw) => v ? .5 * Math.pow(10, Math.floor(Math.log10(Math.abs(v)) + 1e-9) + 1 - figures(raw)) : 0;
  const slack = (f, want, c, r, typed) => {
    const used = new Set(); let now = '', way = 1;
    const move = (key, v, raw) => { if (!v) return v; used.add(key); return key === now ? v + way * half(v, raw) : v; };
    const number = id => c.lab.parts.some(p => (p.questions || []).some(q => q.id === id && q.kind === 'num'));
    const worked = (pid, k) => c.lab.parts.some(p => p.id === pid && (p.setup || []).some(s => s.k === k && s.calc));
    const spy = Object.assign({}, c, {
      ans: id => number(id) ? move('ans ' + id, c.ans(id), c.work.ans[id]) : c.ans(id),
      setup: (pid, k) => worked(pid, k) ? move('setup ' + pid + k, c.setup(pid, k), (c.work.setup[pid] || {})[k]) : c.setup(pid, k),
      slope: (pid, x, y) => move('slope ' + pid + x + y, c.slope(pid, x, y)),
      fit(pid, x, y, zero) { const l = c.fit(pid, x, y, zero); return l && Object.assign({}, l, { m: move('m ' + pid + x + y, l.m), b: move('b ' + pid + x + y, l.b) }); }
    });
    const again = () => { const q = Object.assign({}, r); Object.keys(typed || {}).forEach(k => { q[k] = move('cell ' + k, q[k], typed[k]); }); return f(spy, q); };
    let sum = half(want); again();
    for (const key of used) { now = key; sum += Math.max(...[1, -1].map(s => { way = s; const y = again(); return y != null && isFinite(y) ? Math.abs(y - want) : 0; })); }
    return sum;
  };
  /* empty: nothing typed. wait: cannot be judged yet. ok / off: agrees or not. bad: not a number. */
  PL.checkCell = (c, pid, i, col) => {
    const raw = ((c.work.cells[pid] || [])[i] || {})[col.k];
    if (raw == null || String(raw).trim() === '') return 'empty';
    const v = PL.num(raw);
    if (v == null) return 'bad';
    const r = c.row(pid, i), read = col.kind === 'read';
    const want = read ? (col.measure ? col.measure(r, c, null) : null) : col.calc(r, c);
    if (want == null || !isFinite(want)) return 'wait';
    const rel = col.rel != null ? col.rel : (read ? 0.06 : 0.025), typed = {};
    if (!read) c.lab.parts.find(p => p.id === pid).table.cols.forEach(k => { if (k.kind === 'calc' && k !== col) typed[k.k] = c.work.cells[pid][i][k.k]; });
    return near(v, want, rel, (col.abs || 0) + (read ? 0 : slack((C, R) => col.calc(R, C), want, c, r, typed))) ? 'ok' : 'off';
  };
  PL.checkSetup = (c, pid, f) => {
    const raw = (c.work.setup[pid] || {})[f.k];
    if (raw == null || String(raw).trim() === '') return 'empty';
    const v = PL.num(raw);
    if (v == null) return 'bad';
    const want = f.measure ? f.measure(c, null) : f.calc ? f.calc(c) : null;
    if (want == null || !isFinite(want)) return 'wait';
    return near(v, want, f.rel != null ? f.rel : 0.03, (f.abs || 0) + (f.measure ? 0 : slack(f.calc, want, c))) ? 'ok' : 'off';
  };
  /* A number question or a prediction: what the student's own data says it should be. */
  PL.checkNumber = (c, q, raw) => {
    if (raw == null || String(raw).trim() === '') return 'empty';
    const v = PL.num(raw);
    if (v == null) return 'bad';
    const want = q.expect(c);
    if (want == null || !isFinite(want)) return 'wait';
    return near(v, want, q.rel != null ? q.rel : q.kind === 'predict' ? 0.05 : 0.03, (q.abs || 0) + slack(q.expect, want, c)) ? 'ok' : 'off';
  };
  /* The test of a prediction: does the reading fit the equipment, and is the percent difference right? raw holds p, m and d as typed. */
  PL.checkTest = (c, q, m) => near(m, q.truth(c), q.mrel != null ? q.mrel : 0.06, q.mabs || 0);
  PL.checkDiff = raw => {
    const p = PL.num(raw.p), m = PL.num(raw.m), want = PL.percentDiff(p, m);
    return Math.abs(PL.num(raw.d) - want) <= Math.max(.4, want * .08) + 100 * half(p, raw.p) / Math.abs(m);
  };
  PL.percentDiff = (a, ref) => Math.abs((a - ref) / ref) * 100;

  /* How much of a part is filled in: [done, total]. */
  PL.progress = (lab, work, pid) => {
    const p = lab.parts.find(q => q.id === pid);
    const has = v => v != null && String(v).trim() !== '';
    let done = 0, total = 0;
    (p.setup || []).forEach(f => { total++; if (has((work.setup[pid] || {})[f.k])) done++; });
    const eq = PL.equipment(lab, work.station);
    p.table.rows.forEach((_, i) => p.table.cols.forEach(col => {
      if (!PL.open(col, PL.rawRow(p.table, i, eq))) return;
      total++; if (has(((work.cells[pid] || [])[i] || {})[col.k])) done++;
    }));
    (p.graphs || []).forEach(g => { total++; const s = work.graphs[g.id]; if (s && s.x && s.y && s.fit && s.fit !== 'none') done++; });
    (p.questions || []).forEach(q => PL.answerKeys(q).forEach(k => { total++; if (has(work.ans[k])) done++; }));
    return [done, total];
  };
  PL.answerKeys = q => q.kind === 'predict' ? [q.id + '.p', q.id + '.m', q.id + '.d'] : [q.id];
  PL.progressQuestions = (qs, work) => {
    let done = 0, total = 0;
    qs.forEach(q => PL.answerKeys(q).forEach(k => { total++; const v = work.ans[k]; if (v != null && String(v).trim() !== '') done++; }));
    return [done, total];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PL;
})(typeof window !== 'undefined' ? window : globalThis);
