/* Lab 13. A probe maps the electric potential: between two plates, then around a charged sphere. */
(function (PL) {
  'use strict';
  const K = 8.99e9, GAP = .16, QT = 2e-6;                                         /* plate distance in m, test charge in C */
  const plate = (x, eq, rnd) => PL.noisy(eq.V0 * x / GAP, .001, .015, rnd), point = (r, eq, rnd) => PL.noisy(K * eq.q * 1e-9 / r, .002, .6, rnd);
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 13, id: 'field-potential', title: 'Electric field and potential',
    find: 'Map the voltage between two plates and around a charge, and get the electric field from it.',
    stage: 'A shallow tray with two metal plates connected to a power supply, and a probe that measures the voltage at any point',
    goal: 'Measure the electric potential at different places, find the electric field from the way the potential changes, and use the potential of a sphere to find its charge.',
    background: `<p>The electric potential *V* tells how much potential energy each coulomb of charge has at a point. It is measured in volts. When the potential changes with position, there is an electric field. The field points toward lower potential, and its size is the change of the potential per meter:</p>
      <div class="eq">*E* = ${PL.frac('Δ*V*', 'Δ*x*')}</div>
      <p>So the electric field can be given in volts per meter, which is the same as newtons per coulomb. Between two parallel plates the field is the same everywhere, and *E* = Δ*V*/*d*, where *d* is the distance between the plates.</p>
      <p>Around a point charge or a charged sphere the potential and the field get weaker with the distance *r* from the center:</p>
      <div class="eq">*V* = ${PL.frac('*kq*', '*r*')} &nbsp;&nbsp;&nbsp; *E* = ${PL.frac('*kq*', '*r*^{2}')} &nbsp;&nbsp; <small>with</small> *k* = 8.99 × 10^{9} N·m^{2}/C^{2}</div>
      <p>Places with the same potential form equipotential lines. The field is always at right angles to them.</p>`,
    equipmentList: ['Tray with a thin layer of water and two long metal plates, 0.160 m apart', 'Power supply. The left plate is connected to its negative side, which is 0 V', 'Voltmeter with a probe that you can put anywhere in the tray', 'Metal sphere with an unknown positive charge', 'Meter for high voltage that shows the potential at the tip of its probe'],
    equipment: pick => ({ V0: pick(8, 15, .5), q: pick(9, 26, .5) }),
    model: { K, GAP },
    thumb: [60, 100, 640], thumbValues: { x: 10, lines: true, field: true },

    parts: [{
      id: 'A', name: 'Between two plates',
      intro: 'You move a probe through the water between two charged plates and read the voltage at each place.',
      steps: [
        'Leave <b>Up and down</b> at 0. Set the <b>distance from the left plate</b> to the first value in the table and record the voltage *V*.',
        'Repeat for every distance.'
      ],
      table: {
        caption: 'Voltage along the middle of the tray', rows: [.02, .04, .06, .08, .1, .12, .14].map(x => ({ x })), again: 'Check that the distance matches the row.',
        cols: [
          { k: 'x', h: '*x*', p: 'distance x', u: 'm', kind: 'given', dec: 2 },
          { k: 'V', h: '*V*', p: 'voltage V', u: 'V', kind: 'read', measure: (r, c, rnd) => plate(r.x, c.eq, rnd), rel: .015, abs: .05, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 'x', y: 'V', fit: 'line', slopeUnit: 'V/m', hint: 'Plot *V* (vertical) against *x* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'V/m', q: 'The slope of your graph is the size of the electric field between the plates. What is it?', expect: c => c.slope('A', 'x', 'V'), rel: .015, hint: 'Read the slope under your graph. *V* should be on the vertical axis and *x* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'V/m', q: 'Now calculate the field from the plates themselves: divide the voltage of the power supply by the distance between the plates, 0.160 m.', expect: c => c.eq.V0 / GAP, rel: .012, hint: '*E* = Δ*V*/*d*. The voltage of the supply is shown on the bench.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent difference between the two values?', expect: c => pct(c.ans('A1'), c.ans('A2')), abs: .15, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |slope − *E* from the plates| ÷ *E* from the plates × 100.' },
        { id: 'A4', kind: 'choice', q: '<b>Predict first.</b> You keep *x* the same and move the probe up or down, parallel to the plates. The voltage', options: ['gets larger', 'gets smaller', 'stays the same', 'drops to zero'], answer: 2, why: 'You move along an equipotential line. Try it, then switch on the equipotential lines.', hint: 'Does the distance from the plates change when you move the probe this way?' },
        { id: 'A5', kind: 'choice', q: 'Which way does the electric field between the plates point?', options: ['From the positive plate to the negative plate', 'From the negative plate to the positive plate', 'Parallel to the plates', 'It has no direction, because the voltage is a number'], answer: 0, why: 'The field points toward lower potential. That is the way a positive charge is pushed.', hint: 'Which way would a positive charge be pushed?' },
        { id: 'A6', kind: 'num', u: 'mN', q: 'How large is the force of this field on a charge of 2.0 μC?', expect: c => { const s = c.slope('A', 'x', 'V'); return s ? s * QT * 1000 : null; }, rel: .02, hint: '*F* = *qE* with *q* = 2.0 × 10^{−6} C gives newtons. Multiply by 1000 to get mN.' }
      ],
      bench: {
        controls: [
          { k: 'lines', type: 'toggle', name: 'Equipotential lines', def: false },
          { k: 'field', type: 'toggle', name: 'Field lines', def: false },
          { k: 'x', name: 'Distance from the left plate *x*', u: 'cm', min: 0, max: 16, step: .5, dec: 1, def: 8 },
          { k: 'y', name: 'Up and down', u: 'cm', min: -4.5, max: 4.5, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'V', name: 'Voltmeter *V*', u: 'V', dec: 2 }, { k: 'x', name: 'Distance *x*', u: 'm', dec: 3 }, { k: 'V0', name: 'Power supply', u: 'V', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Around a charged sphere',
      intro: 'A metal sphere carries an unknown positive charge. The potential is high near the sphere and falls as you move away.',
      steps: [
        'Leave the <b>direction</b> at 0°. Set the <b>distance</b> from the center of the sphere to the first value in the table and record the potential *V*.',
        'Repeat for every distance.',
        'Calculate 1/*r* in each row.'
      ],
      table: {
        caption: 'Potential compared with a point far away', rows: [.05, .06, .08, .1, .15, .25, .5].map(r => ({ r })), again: 'Check that the distance matches the row.',
        cols: [
          { k: 'r', h: '*r*', p: 'distance r', u: 'm', kind: 'given', dec: 3 },
          { k: 'V', h: '*V*', p: 'potential V', u: 'V', kind: 'read', measure: (r, c, rnd) => point(r.r, c.eq, rnd), rel: .012, abs: 3, dec: 0 },
          { k: 'inv', h: '1/*r*', u: '1/m', kind: 'calc', calc: r => 1 / r.r, rel: .01, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'inv', y: 'V', fit: 'line', slopeUnit: 'V·m', hint: 'Plot *V* (vertical) against 1/*r* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'V·m', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'inv', 'V'), rel: .012, hint: 'Read the slope under your graph. *V* should be on the vertical axis and 1/*r* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'nC', q: 'The slope equals *kq*. How large is the charge on the sphere?', expect: c => { const s = c.slope('B', 'inv', 'V'); return s ? s / K * 1e9 : null; }, rel: .015, hint: 'Divide the slope by 8.99 × 10^{9}. That gives coulombs. Multiply by 10^{9} to get nC.' },
        { id: 'B3', kind: 'predict', u: 'V', q: 'Use your slope to predict the potential at *r* = 0.200 m. Then test it.', expect: c => { const s = c.slope('B', 'inv', 'V'); return s ? s / .2 : null; }, rel: .015, truth: c => point(.2, c.eq), mrel: .012, mabs: 3, hint: '*V* = slope × 1/*r*, and 1 ÷ 0.200 m is 5.00 1/m.', again: 'That is not the potential at 20.0 cm. Check the distance and read it again.' },
        { id: 'B4', kind: 'predict', u: 'V/m', q: 'Predict the electric field at *r* = 0.200 m from your slope, *E* = slope/*r*^{2}. Then measure it: read *V* at 0.190 m and at 0.210 m, and divide the difference by 0.020 m.', expect: c => { const s = c.slope('B', 'inv', 'V'); return s ? s / .04 : null; }, rel: .015, truth: c => (point(.19, c.eq) - point(.21, c.eq)) / .02, mrel: .11, hint: 'Divide your slope by (0.200 m)^{2}, which is 0.0400 m^{2}.', again: 'Read *V* at 19.0 cm and at 21.0 cm again. The field is the difference divided by 0.020 m.' },
        { id: 'B5', kind: 'choice', q: 'You move to twice the distance from the sphere. Now', options: ['the potential and the field are both half as large', 'the potential is half as large and the field is one fourth as large', 'the potential is one fourth as large and the field is half as large', 'the potential and the field are both one fourth as large'], answer: 1, why: 'The potential follows 1/*r* and the field follows 1/*r*^{2}.', hint: 'Look at the two formulas: *V* = *kq*/*r* and *E* = *kq*/*r*^{2}.' },
        { id: 'B6', kind: 'choice', q: 'You carry a small charge once around the sphere, always at the same distance. The electric force does', options: ['positive work', 'negative work', 'no work', 'an amount of work that depends on the speed'], answer: 2, why: 'The potential is the same all the way, so the potential energy does not change. The force is always at right angles to your path.', hint: 'Does the potential change along this path? Change the direction on the bench and see.' }
      ],
      bench: {
        controls: [
          { k: 'lines', type: 'toggle', name: 'Equipotential lines', def: false },
          { k: 'field', type: 'toggle', name: 'Field lines', def: false },
          { k: 'r', name: 'Distance from the center *r*', u: 'cm', min: 4, max: 50, step: .5, dec: 1, def: 10 },
          { k: 'a', name: 'Direction', u: '°', min: -60, max: 60, step: 5, dec: 0, def: 0 }
        ],
        meters: [{ k: 'V', name: 'Potential *V*', u: 'V', dec: 0 }, { k: 'r', name: 'Distance *r*', u: 'm', dec: 3 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'What did the straight line in Part A tell you about the field between the plates? State both values of the field with units.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'State the charge of the sphere with its unit. How well did your two predictions work?', rows: 3 },
      { id: 'C3', kind: 'text', q: 'A bird can sit on a high-voltage power line without being hurt. Explain why, using the word potential.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, U = 30, X0 = 116, YM = 264, W = 10.4, SX = 128, SY = 250, SU = 10.2, VOLT = '#9c5a12', FLD = '#17645a';     /* A: units per cm and left plate; B: sphere and units per cm */
      let V = 0, px = 8, py = 0, r = 10, a = 0; const seen = { A: [], B: [] }, RAD = Math.PI / 180, A = () => b.pid === 'A';
      const take = () => { V = A() ? Math.max(0, b.v.x === 0 ? 0 : plate(b.v.x / 100, b.eq, b.rnd)) : point(b.v.r / 100, b.eq, b.rnd); };
      const show = () => { b.read('V', V); if (A()) { b.read('x', b.v.x / 100); b.read('V0', b.eq.V0); } else b.read('r', b.v.r / 100); };
      const mark = () => { const s = seen[b.pid], x = A() ? b.v.x : b.v.r, i = s.findIndex(p => p[0] === x); if (i < 0) s.push([x, V]); else s[i][1] = V; };
      return {
        part() { px = b.v.x; py = b.v.y; r = b.v.r; a = b.v.a; take(); mark(); show(); },
        change(k) { if (k === 'lines' || k === 'field') return; take(); b.logRun(); b.read('V', null, '…'); if (A()) b.read('x', b.v.x / 100); else b.read('r', b.v.r / 100); b.run(); },
        pose() { px = b.v.x; py = 0; },
        update(dt) {
          const go = (v, to, s) => { const d = to - v; return Math.abs(d) <= s * dt ? to : v + Math.sign(d) * s * dt; };
          if (A()) { px = go(px, b.v.x, 22); py = go(py, b.v.y, 22); if (px !== b.v.x || py !== b.v.y) return true; } else { r = go(r, b.v.r, 60); a = go(a, b.v.a, 260); if (r !== b.v.r || a !== b.v.a) return true; }
          mark(); show(); b.say('Potential ' + V.toFixed(A() ? 2 : 0) + ' volts'); return false;
        },
        handles() {
          if (A()) return [{ x: X0 + b.v.x * U, y: YM - b.v.y * U, r: 34, move: (p, q) => { b.set('x', (p - X0) / U); b.set('y', (YM - q) / U); } }];
          return [{ x: SX + b.v.r * SU * Math.cos(b.v.a * RAD), y: SY - b.v.r * SU * Math.sin(b.v.a * RAD), r: 34, move: (p, q) => { b.set('r', Math.hypot(p - SX, q - SY) / SU); b.set('a', Math.atan2(SY - q, p - SX) / RAD); } }];
        },
        draw(c) {
          D.top(c);
          const probe = (x, y, tx, ty) => { D.wire(c, [[x + 5, y - 6], [x + 30, y - 38], [tx, ty]], '#b8321f', 3.4); c.save(); c.translate(x, y); c.rotate(-.9); D.box(c, 4, -4, 38, 8, 3, D.lin(c, 0, -4, 0, 4, ['#e8776a', '#b8321f', '#7e2115']), '#5c160d', .9); D.box(c, 0, -1.4, 6, 2.8, 1, '#8b979d'); c.restore(); D.dot(c, x, y, 3.4, '#1b262b', '#fff', 1.2); };
          const side = (title, val, note, g) => {
            D.meter(c, b, 716, 60, 268, 118, title, val, { size: 36, note });
            D.screen(c, b, 716, 194, 268, 286, 'Your readings'); const q = Object.assign({ x: 770, y: 240, w: 192, h: b.k < .5 ? 146 : 172, lo: 0, below: true, traces: [] }, g); D.plot(c, b, q);
            seen[b.pid].forEach(p => { if (p[1] <= q.hi * 1.01 && p[0] <= q.t) D.dot(c, q.x + q.w * p[0] / q.t, q.y + q.h * (1 - p[1] / q.hi), Math.max(4.6, 2.2 / b.k), D.C.amber, '#0d1a1c', 1.2); });
          };
          if (A()) {
            const x1 = X0 + 16 * U, top = YM - 5.2 * U, bot = YM + 5.2 * U; D.shadow(c, 356, 456, 330, 16, .3); D.box(c, 44, 84, 640, 366, 16, '#d9e2e4', '#8c9ea4', 1.6); D.box(c, 56, 96, 616, 342, 10, D.lin(c, 56, 0, 672, 0, ['#cfe7f1', '#bcdcea', '#cfe7f1']), '#93b3bf', 1.2);
            if (b.v.lines) for (let k = 1; k < 8; k++) { const x = X0 + 16 * U * k / 8; c.save(); c.setLineDash([9, 6]); D.seg(c, x, top - 6, x, bot + 6, VOLT, 1.8); c.restore(); }
            if (b.v.field) for (let k = 0; k < 6; k++) { const y = top + 14 + k * (bot - top - 28) / 5; D.ray(c, x1 - 10, y, X0 + 12, y, FLD, 2.2, .5); }
            [[X0, -1], [x1, 1]].forEach(([x, s]) => { D.box(c, s < 0 ? x - 18 : x, top - 10, 18, bot - top + 20, 3, D.lin(c, s < 0 ? x - 18 : x, 0, s < 0 ? x : x + 18, 0, D.C.brass), '#6b4d15', 1.2); });
            D.wire(c, [[X0 - 9, top - 8], [X0 - 9, 62], [330, 62]], '#26343b', 4); D.wire(c, [[x1 + 9, top - 8], [x1 + 9, 62], [410, 62]], '#b8321f', 4); if (b.thumb) { probe(X0 + px * U, YM - py * U, 700, 30); return; }
            D.box(c, 316, 40, 108, 42, 7, D.lin(c, 0, 40, 0, 82, ['#4a565e', '#1f272c']), '#11171a', 1.2); D.text(c, b, PL.fixed(b.eq.V0, 1) + ' V', 370, 62, { size: 16, weight: 700, color: D.C.mint, max: 98 });
            [[X0 - 9, '−', '#26343b'], [x1 + 9, '+', '#b8321f']].forEach(([x, s, k]) => { for (let j = 0; j < 5; j++) D.text(c, b, s, x, top + 20 + j * (bot - top - 40) / 4, { f: 22, weight: 800, color: k }); });
            D.tape(c, b, { x: X0, y: bot + 16, per: U, from: 0, to: 16, h: 22, every: 2 }); D.text(c, b, 'cm', X0 + 16 * U + 24, bot + 27, { size: 12, color: D.C.soft, align: 'left', halo: '#eef2f2' });
            c.save(); c.setLineDash([5, 5]); D.seg(c, X0 + px * U, YM - py * U + 6, X0 + px * U, bot + 16, 'rgba(38,52,59,.6)', 1.3); c.restore();
            if (b.v.lines) for (let k = 2; k < 8; k += 2) D.text(c, b, PL.fixed(b.eq.V0 * k / 8, 1) + ' V', X0 + 16 * U * k / 8, top + 2, { size: 12, color: VOLT, halo: '#c9e3ee', weight: 700 });
            probe(X0 + px * U, YM - py * U, 716, 120); side('Voltmeter', b.running ? '…' : PL.fixed(V, 2) + ' V', 'probe compared with the left plate', { t: 16, xstep: 4, hi: 16, step: 4, dec: 0, ylab: 'V (V)', xlab: 'x (cm)' });
            return;
          }
          const kq = K * b.eq.q * 1e-9; c.save(); c.beginPath(); c.rect(0, 0, 704, 500); c.clip();
          if (b.v.lines) [3000, 2000, 1500, 1000, 750, 500, 400].forEach(v => { const R = kq / v * 100 * SU; if (R < 2.4 * SU) return; c.save(); c.setLineDash([9, 6]); D.dot(c, SX, SY, R, null, VOLT, 1.8); c.restore(); });
          if (b.v.field) for (let k = 0; k < 16; k++) { const q = k * Math.PI / 8 + .19; D.ray(c, SX + 26 * Math.cos(q), SY + 26 * Math.sin(q), SX + 620 * Math.cos(q), SY + 620 * Math.sin(q), FLD, 1.9, .2); }
          if (b.v.lines) [3000, 2000, 1000, 500].forEach(v => { const R = kq / v * 100 * SU, w = -1.02; if (R < 6 * SU || SY + R * Math.sin(w) < 24) { if (R >= 6 * SU) { const w2 = Math.asin(Math.max(-1, -(SY - 40) / R)); D.text(c, b, v + ' V', SX + R * Math.cos(w2), 40, { size: 12, weight: 700, color: VOLT, halo: '#f3f6f6' }); } return; } D.text(c, b, v + ' V', SX + R * Math.cos(w), SY + R * Math.sin(w), { size: 12, weight: 700, color: VOLT, halo: '#f3f6f6' }); });
          c.restore();
          D.shadow(c, SX + 4, SY + 24, 34, 9, .35); D.dot(c, SX, SY, 34, D.rad(c, SX, SY, 14, SX, SY, 34, ['rgba(200,64,47,.35)', 'rgba(200,64,47,0)'])); D.dot(c, SX, SY, 2 * SU, D.rad(c, SX - 7, SY - 8, 2, SX, SY, 2 * SU, ['#ffd9d2', '#d9695a', '#8f281c']), '#7e2115', 1.2); D.text(c, b, '+', SX, SY + 1, { f: 24, weight: 800, color: '#fff' });
          const x = SX + r * SU * Math.cos(a * RAD), y = SY - r * SU * Math.sin(a * RAD); D.tape(c, b, { x: SX, y: 448, per: SU, from: 0, to: 55, h: 22, every: 5 }); D.text(c, b, 'cm', SX - 12, 459, { size: 12, align: 'right', color: D.C.soft });
          c.save(); c.setLineDash([5, 5]); D.seg(c, SX, SY + 22, SX, 448, 'rgba(38,52,59,.5)', 1.2); if (Math.abs(a) < .5) D.seg(c, x, y + 6, x, 448, 'rgba(38,52,59,.6)', 1.3); c.restore();
          D.seg(c, SX, SY, x, y, '#17645a', 1.8); D.text(c, b, 'r', (SX + x) / 2 + (r < 12 ? 10 : 0), (SY + y) / 2 + 18, { size: 17, weight: 700, style: 'italic', font: 'Georgia,serif', color: '#17645a', halo: '#f3f6f6' });
          probe(x, y, 716, 120); side('Potential at the probe', b.running ? '…' : PL.fixed(V, 0) + ' V', 'compared with a point far away', { t: 50, xstep: 10, hi: 5000, step: 1000, dec: 0, ylab: 'V (V)', xlab: 'r (cm)' });
        }
      };
    }
  });
})(globalThis.PL);
