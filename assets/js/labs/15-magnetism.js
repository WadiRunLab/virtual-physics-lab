/* Lab 15. A magnetic field sensor near a long straight wire, then inside a solenoid. */
(function (PL) {
  'use strict';
  const F = PL.frac, MU = 4e-7 * Math.PI, EARTH = 20, LEN = .3, RAD = .02;                          /* EARTH: horizontal field in uT. LEN, RAD: solenoid, m */
  const wire = (I, r) => MU * I / (2 * Math.PI * r) * 1e6;                                         /* uT */
  const coil = (I, x, eq) => { const p = x + LEN / 2, q = x - LEN / 2; return MU * eq.N / LEN * I / 2 * (p / Math.hypot(p, RAD) - q / Math.hypot(q, RAD)) * 1000; };   /* mT on the axis, x from the middle */
  const uT = (v, rnd) => PL.noisy(v, .004, .12, rnd), mT = (v, rnd) => PL.noisy(v, .003, .004, rnd);
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 15, id: 'magnetism', title: 'Magnetism and Ampère’s law',
    find: 'Measure the magnetic field around a wire and inside a coil, and test Ampère’s law.',
    stage: 'A long straight wire seen from the end, with compasses around it and a magnetic field sensor on a ruler',
    goal: 'Find out how the magnetic field of a straight wire depends on the distance, use Ampère’s law to measure the constant *μ*_{0}, and count the turns of a coil by its magnetic field.',
    background: `<p>An electric current makes a magnetic field. Around a long straight wire, the field lines are circles. Ampère’s law says: the field along a closed circle, multiplied by the length of the circle, equals *μ*_{0} times the current that passes through the circle:</p>
      <div class="eq">*B* · 2π*r* = *μ*_{0}*I* &nbsp; <small>so</small> &nbsp; *B* = ${F('*μ*_{0}*I*', '2π*r*')}</div>
      <p>The constant is *μ*_{0} = 4π × 10^{−7} T·m/A, which is 1.257 × 10^{−6} T·m/A. The direction follows the right-hand rule: point your right thumb along the current, and your fingers curl the way the field goes.</p>
      <p>A solenoid is a long coil with many turns. Inside it the fields of all the turns add up. With *n* turns per meter, Ampère’s law gives</p>
      <div class="eq">*B* = *μ*_{0}*nI*</div>
      <p>Magnetic fields are measured in teslas (T). The fields here are microteslas (1 μT = 10^{−6} T) and milliteslas (1 mT = 10^{−3} T). The field of the Earth is about 50 μT.</p>`,
    equipmentList: ['Long straight wire that carries up to 20 A', 'Magnetic field sensor on a ruler. It was set to zero with the current off, so it leaves out the field of the Earth', 'Small compasses that show the direction of the field', 'Solenoid 0.300 m long with an unknown number of turns', 'Power supply for each part'],
    equipment: pick => ({ I: pick(9, 16, .5), N: pick(320, 600, 10) }),
    model: { wire, coil, MU },
    thumb: [44, 96, 600], thumbValues: { I: 16, r: 3.6, lines: true },

    parts: [{
      id: 'A', name: 'Around a straight wire',
      intro: 'You look at the end of a long wire. The current comes straight toward you. The sensor slides along a ruler, away from the wire.',
      steps: [
        'Set the <b>current</b> to the value on the station card and record it.',
        'Set the <b>distance</b> from the center of the wire to the first value in the table and record the field *B*. Repeat for every distance.',
        'Calculate 1/*r* in each row. Then multiply *B* by the length of the circle, 2π*r*.'
      ],
      setup: [{ k: 'I', name: 'Current *I*', u: 'A', measure: c => c.eq.I, rel: .002, hint: 'Use the current from the station card on the bench.' }],
      table: {
        caption: 'Field at different distances from the wire', rows: [.01, .015, .02, .03, .04, .06].map(r => ({ r })), again: 'Check the distance, and that the current is the one on the station card.',
        cols: [
          { k: 'r', h: '*r*', p: 'distance r', u: 'm', kind: 'given', dec: 3 },
          { k: 'B', h: '*B*', p: 'field B', u: 'μT', kind: 'read', measure: (r, c, rnd) => uT(wire(c.eq.I, r.r), rnd), rel: .02, abs: .5, dec: 1 },
          { k: 'inv', h: '1/*r*', u: '1/m', kind: 'calc', calc: r => 1 / r.r, rel: .01, dec: 1 },
          { k: 'amp', h: '*B* · 2π*r*', p: 'B × circle', u: 'μT·m', kind: 'calc', calc: r => r.B != null ? r.B * 2 * Math.PI * r.r : null, rel: .015, dec: 1 }
        ]
      },
      graphs: [{ id: 'A1', x: 'inv', y: 'B', fit: 'line', slopeUnit: 'μT·m', hint: 'Plot *B* (vertical) against 1/*r* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'μT·m', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'inv', 'B'), rel: .015, hint: 'Read the slope under your graph. *B* should be on the vertical axis and 1/*r* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'T·m/A', q: 'The slope equals *μ*_{0}*I*/2π. What value of *μ*_{0} do you get? (Type 1.5 × 10^{−6} as 1.5e-6.)', expect: c => { const s = c.slope('A', 'inv', 'B'), I = c.setup('A', 'I'); return s && I ? 2 * Math.PI * s * 1e-6 / I : null; }, rel: .015, wait: 'Fill in the current and the table first.', hint: '*μ*_{0} = 2π × slope ÷ *I*. Change the slope to T·m first: 1 μT is 10^{−6} T.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent error of your *μ*_{0}, compared with 1.257 × 10^{−6} T·m/A?', expect: c => pct(c.ans('A2'), MU), abs: .2, rel: .1, wait: 'Answer question 2 first.', hint: 'Percent error = |your *μ*_{0} − 1.257 × 10^{−6}| ÷ 1.257 × 10^{−6} × 100.' },
        { id: 'A4', kind: 'choice', q: 'Look at the last column, *B* · 2π*r*. What do you notice?', options: ['It grows with the distance', 'It gets smaller with the distance', 'It is nearly the same in every row', 'It is close to zero in every row'], answer: 2, why: 'That is Ampère’s law. Every circle has the same current passing through it, so the product is always *μ*_{0}*I*.', hint: 'Compare the first and the last number in that column.' },
        { id: 'A5', kind: 'predict', u: 'μT', q: 'Predict the field at *r* = 0.025 m when the current is 20.0 A. Then test it.', expect: c => { const s = c.slope('A', 'inv', 'B'), I = c.setup('A', 'I'); return s && I ? s * 20 / I / .025 : null; }, rel: .02, truth: () => wire(20, .025), mrel: .02, mabs: .5, hint: '*B* = *μ*_{0}*I*/(2π*r*) with your *μ*_{0}. Your slope only fits the current on the station card.', again: 'That is not the field for 20.0 A at 2.5 cm. Check both settings.' },
        { id: 'A6', kind: 'choice', q: 'The current comes straight toward you. Which way does the field go around the wire? The red end of a compass needle points along the field.', options: ['Clockwise', 'Counterclockwise', 'Straight away from the wire', 'Straight toward the wire'], answer: 1, why: 'Point your right thumb toward yourself, and your fingers curl counterclockwise.', hint: 'Turn the current up and look at the red ends of the needles.' }
      ],
      bench: {
        controls: [
          { k: 'lines', type: 'toggle', name: 'Field lines', def: false },
          { k: 'I', name: 'Current *I*', u: 'A', min: 0, max: 20, step: .5, dec: 1, def: 0 },
          { k: 'r', name: 'Distance *r*', u: 'cm', min: 1, max: 8, step: .1, dec: 1, def: 4 }
        ],
        meters: [{ k: 'B', name: 'Magnetic field *B*', u: 'μT', dec: 1 }, { k: 'I', name: 'Current *I*', u: 'A', dec: 1 }, { k: 'r', name: 'Distance *r*', u: 'm', dec: 3 }]
      }
    }, {
      id: 'B', name: 'Inside a solenoid',
      intro: 'The sensor now sits on the axis of a long coil. Nobody has told you how many turns of wire it has.',
      steps: [
        'Leave the <b>sensor</b> at 0, the middle of the coil. Set the <b>current</b> to the first value in the table and record the field *B*.',
        'Repeat for every current.'
      ],
      table: {
        caption: 'Field in the middle of the coil', rows: [.5, 1, 1.5, 2, 2.5, 3].map(I => ({ I })), again: 'Check the current, and that the sensor is in the middle of the coil.',
        cols: [
          { k: 'I', h: '*I*', p: 'current I', u: 'A', kind: 'given', dec: 1 },
          { k: 'B', h: '*B*', p: 'field B', u: 'mT', kind: 'read', measure: (r, c, rnd) => mT(coil(r.I, 0, c.eq), rnd), rel: .015, abs: .02, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'I', y: 'B', fit: 'line', slopeUnit: 'mT/A', hint: 'Plot *B* (vertical) against *I* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'mT/A', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'I', 'B'), rel: .015, hint: 'Read the slope under your graph. *B* should be on the vertical axis and *I* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'turns/m', q: 'The slope equals *μ*_{0}*n*. How many turns per meter does the coil have? Use *μ*_{0} = 1.257 × 10^{−6} T·m/A.', expect: c => { const s = c.slope('B', 'I', 'B'); return s ? s * 1e-3 / MU : null; }, rel: .015, hint: 'Change the slope to T/A first: 1 mT is 10^{−3} T. Then divide it by *μ*_{0}.' },
        { id: 'B3', kind: 'num', u: 'turns', q: 'The coil is 0.300 m long. How many turns does it have?', expect: c => { const n = c.ans('B2'); return n ? n * LEN : null; }, rel: .01, wait: 'Answer question 2 first.', hint: 'Multiply the turns per meter by 0.300 m.' },
        { id: 'B4', kind: 'num', u: '%', q: 'Now switch on <b>Show the label</b>. What is the percent difference between your number of turns and the label?', expect: c => pct(c.ans('B3'), c.eq.N), abs: .2, rel: .1, wait: 'Answer question 3 first.', hint: 'Percent difference = |your number − label| ÷ label × 100.' },
        { id: 'B5', kind: 'choice', q: '<b>Predict first.</b> You move the sensor from the middle to one end of the coil, at 15 cm. The field there is', options: ['the same as in the middle', 'about half as large', 'zero', 'about twice as large'], answer: 1, why: 'At the end, there are turns on one side of the sensor only. Move the sensor and see.', hint: 'In the middle there are turns on both sides of the sensor. What about the end?' },
        { id: 'B6', kind: 'choice', q: 'You pull the coil apart to twice its length. The number of turns and the current stay the same. The field in the middle becomes', options: ['twice as large', 'half as large', 'one fourth as large', 'the same as before'], answer: 1, why: 'The field depends on the turns per meter, and there are now half as many.', hint: 'What happens to *n*, the number of turns per meter?' }
      ],
      bench: {
        controls: [
          { k: 'lines', type: 'toggle', name: 'Field lines', def: false },
          { k: 'label', type: 'toggle', name: 'Show the label', def: false },
          { k: 'I', name: 'Current *I*', u: 'A', min: 0, max: 3, step: .1, dec: 1, def: 0 },
          { k: 'x', name: 'Sensor, from the middle', u: 'cm', min: -20, max: 20, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'B', name: 'Magnetic field *B*', u: 'mT', dec: 2 }, { k: 'I', name: 'Current *I*', u: 'A', dec: 1 }, { k: 'x', name: 'Sensor position', u: 'cm', dec: 1 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'How does the field of a straight wire depend on the distance? Give the evidence from your graph, and your value of *μ*_{0} with its unit.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Explain Ampère’s law in your own words. Use the last column of your first table and the result for the coil.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A power line carries 500 A at a height of 20 m. Calculate its magnetic field on the ground and compare it with the field of the Earth, about 50 μT.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, WX = 296, WY = 262, P = 43, CX = 350, CY = 232, Q = 13.4, H = 46, FLD = '#17645a';      /* A: wire and units per cm; B: middle of the coil, units per cm, drawn radius */
      let r = 4, x = 0, B = 0; const seen = { A: [], B: [] }, A = () => b.pid === 'A', truth = () => A() ? wire(b.v.I, b.v.r / 100) : coil(b.v.I, b.v.x / 100, b.eq);
      const take = () => { B = b.v.I ? (A() ? uT : mT)(truth(), b.rnd) : 0; }, show = () => { b.read('B', B); b.read('I', b.v.I); if (A()) b.read('r', b.v.r / 100); else b.read('x', b.v.x); };
      const mark = () => { if (!b.v.I) return; if (A() ? b.v.I !== b.eq.I : b.v.x) return; const s = seen[b.pid], k = A() ? b.v.r : b.v.I, i = s.findIndex(p => p[0] === k); if (i < 0) s.push([k, B]); else s[i][1] = B; };
      return {
        part() { r = b.v.r; x = b.v.x; take(); mark(); show(); },
        change(k) { if (k === 'lines' || k === 'label') return; take(); b.logRun(); if (k === 'I') { mark(); show(); return; } b.read('B', null, '…'); if (A()) b.read('r', b.v.r / 100); else b.read('x', b.v.x); b.run(); },
        pose() { r = b.v.r; },
        update(dt) { const go = (v, to, s) => { const d = to - v; return Math.abs(d) <= s * dt ? to : v + Math.sign(d) * s * dt; }; if (A()) { r = go(r, b.v.r, 13); if (r !== b.v.r) return true; } else { x = go(x, b.v.x, 42); if (x !== b.v.x) return true; } mark(); show(); b.say('Field ' + B.toFixed(A() ? 1 : 2) + (A() ? ' microteslas' : ' milliteslas')); return false; },
        handles() { let g = 0; if (A()) { const u = WX + b.v.r * P; return [{ box: [u - 26, WY - 34, u + 190, WY + 34], down: p => { g = p - u; }, move: p => b.set('r', (p - g - WX) / P) }]; } const u = CX + b.v.x * Q; return [{ box: [Math.max(u - 26, 60), CY - 40, Math.max(u + 60, 690), CY + 40], down: p => { g = p - u; }, move: p => b.set('x', (p - g - CX) / Q) }]; },
        draw(c) {
          D.top(c); const I = b.v.I;
          const sensor = (tx, y, x2) => { D.wire(c, [[x2, y], [x2 + 26, y], [x2 + 30, 116], [716, 116]].filter(p => p[0] <= 716), '#2b363d', 4); D.box(c, tx, y - 6, x2 - tx - 56, 12, 2, D.lin(c, 0, y - 6, 0, y + 6, ['#f3f6f7', '#c2ccd0', '#8b979d']), '#4a565d', 1); D.box(c, tx, y - 6, 15, 12, 2, '#c8402f', '#7e2115', 1); D.box(c, x2 - 62, y - 14, 64, 28, 6, D.lin(c, 0, y - 14, 0, y + 14, ['#4a565e', '#1f272c']), '#11171a', 1.2); };
          const side = (u, g) => {
            D.meter(c, b, 716, 58, 268, 104, 'Magnetic field sensor', b.running ? '…' : PL.fixed(B, A() ? 1 : 2) + ' ' + u, { size: 33 }); D.meter(c, b, 716, 172, 268, 86, 'Power supply', PL.fixed(I, 1) + ' A', { size: 26 });
            D.screen(c, b, 716, 270, 268, 212, b.k < .5 ? '' : 'Your readings'); const q = Object.assign({ x: 770, y: b.k < .5 ? 296 : 316, w: 192, h: b.k < .5 ? 98 : 110, lo: 0, below: true, traces: [] }, g); D.plot(c, b, q); seen[b.pid].forEach(p => { if (p[1] <= q.hi * 1.02 && p[0] <= q.t) D.dot(c, q.x + q.w * p[0] / q.t, q.y + q.h * (1 - p[1] / q.hi), Math.max(4.4, 2.1 / b.k), D.C.amber, '#0d1a1c', 1.2); });
          };
          if (A()) {
            if (b.v.lines && I) [1, 1.6, 2.4, 3.6, 5.2, 7.2].forEach((q, i) => { const R = q * P; c.save(); c.beginPath(); c.rect(0, 0, 706, 500); c.clip(); D.dot(c, WX, WY, R, null, FLD, Math.max(1, 3 - i * .4)); [2.2, 5.3].forEach(w => { const s = 6, px = WX + R * Math.cos(w), py = WY - R * Math.sin(w), tx = -Math.sin(w), ty = -Math.cos(w); c.fillStyle = FLD; c.beginPath(); c.moveTo(px + tx * s * 1.6, py + ty * s * 1.6); c.lineTo(px - tx * s - ty * s, py - ty * s + tx * s); c.lineTo(px - tx * s + ty * s, py - ty * s - tx * s); c.closePath(); c.fill(); }); c.restore(); });
            /* compasses feel the wire and the Earth */
            for (let k = 0; k < 8; k++) { const w = Math.PI * (k / 4 + .125), R = 3.35 * P, f = wire(I, .0335), bx = -Math.sin(w) * f, by = Math.cos(w) * f + EARTH; D.compass(c, WX + R * Math.cos(w), WY - R * Math.sin(w), 24, Math.atan2(-by, bx)); }
            D.dot(c, WX, WY, 17, D.rad(c, WX - 5, WY - 6, 2, WX, WY, 17, ['#f7c9a3', '#c97a43', '#8a4a20']), '#5c2f12', 1.4); if (I) D.dot(c, WX, WY, 5, '#2b1a0e'); const tip = WX + r * P; sensor(tip, WY, Math.min(690, tip + 196)); if (b.thumb) return;
            c.save(); c.setLineDash([5, 5]); D.seg(c, WX, WY + 18, WX, 444, 'rgba(38,52,59,.55)', 1.2); D.seg(c, tip + 1, WY + 8, tip + 1, 444, 'rgba(200,64,47,.75)', 1.4); c.restore(); D.tape(c, b, { x: WX, y: 444, per: P / 10, from: 0, to: 90, h: 24, every: 10, fmt: v => String(v / 10) }); D.text(c, b, 'cm', WX - 8, 457, { size: 12, align: 'right', color: D.C.soft });
            D.text(c, b, I ? 'current toward you' : 'no current', WX, b.k < .5 ? 60 : WY + 34, { size: 12.5, color: '#7a3d17', halo: '#f1f5f5', weight: 700 }); D.card(c, b, 22, 396, 176, 84, 'Station card'); D.text(c, b, 'I = ' + b.eq.I.toFixed(1) + ' A', 110, 452, { size: 22, weight: 700, color: '#17645a', max: 154 });
            side('μT', { t: 8, xstep: 2, hi: 350, step: 100, dec: 0, ylab: 'B (μT)', xlab: 'r (cm)' });
            return;
          }
          const x0 = CX - 15 * Q, N = 34, tip = CX + x * Q, turn = i => x0 + (i + .5) * 30 * Q / N;
          if (b.v.lines && I) { c.save(); c.beginPath(); c.rect(0, 0, 708, 500); c.clip(); c.strokeStyle = FLD; c.lineWidth = 1.8; [-1, 1].forEach(s => [[12, 64, 30], [26, 108, 66], [38, 150, 116]].forEach(([d, up, out]) => { c.beginPath(); c.moveTo(x0, CY + s * d); c.bezierCurveTo(x0 - out, CY + s * d, x0 - out, CY + s * (H + up), CX, CY + s * (H + up)); c.bezierCurveTo(x0 + 30 * Q + out, CY + s * (H + up), x0 + 30 * Q + out, CY + s * d, x0 + 30 * Q, CY + s * d); c.stroke(); D.ray(c, CX + 20, CY + s * (H + up), CX - 20, CY + s * (H + up), FLD, 1.8, .5); })); c.restore(); }
          const half = (i, front) => { const u = turn(i); c.beginPath(); c.ellipse(u, CY, 9, H, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); c.strokeStyle = front ? '#5c2f12' : '#6b4327'; c.lineWidth = 8; c.stroke(); c.strokeStyle = front ? D.lin(c, 0, CY - H, 0, CY + H, ['#f3bd92', '#d08349', '#f0b083', '#a65f2e']) : '#a87448'; c.lineWidth = 6; c.stroke(); };
          for (let i = 0; i < N; i++) half(i, false); if (b.v.lines && I) [-26, 0, 26].forEach(d => { D.ray(c, x0, CY + d, x0 + 30 * Q, CY + d, FLD, 2, .3); D.ray(c, x0 + 20 * Q, CY + d, x0 + 22 * Q, CY + d, FLD, 2, .8); }); sensor(tip, CY, 690); for (let i = 0; i < N; i++) half(i, true);
          D.wire(c, [[turn(0), CY + H], [turn(0), 372], [560, 372], [560, 400]], '#c0573a', 5); D.wire(c, [[turn(N - 1), CY + H], [turn(N - 1), 352], [592, 352], [592, 400]], '#2b363d', 5); D.box(c, 528, 396, 96, 52, 7, D.lin(c, 0, 396, 0, 448, ['#4a565e', '#1f272c']), '#11171a', 1.3); if (b.thumb) return; D.text(c, b, 'to supply', 576, 422, { size: 12.5, color: '#d5e2e3', max: 86, least: .5 });
          if (I) [6, 17, 28].forEach(i => D.arrow(c, b, turn(i) + 9, CY - 15, turn(i) + 9, CY + 17, '#fff', { lw: 2.6, head: 10, halo: false }));
          D.tape(c, b, { x: CX - 21 * Q, y: 312, per: Q, from: -21, to: 21, h: 22, every: 5 }); D.text(c, b, 'cm', CX + 21 * Q + 5, 323, { size: 12, align: 'left', color: D.C.soft, halo: '#eef2f2' }); c.save(); c.setLineDash([5, 5]); D.seg(c, tip + 1, CY + 8, tip + 1, 312, 'rgba(200,64,47,.9)', 1.5); c.restore();
          const LW = b.k < .5 ? 450 : 330; D.card(c, b, 60, 396, LW, 84, 'Label of the coil'); D.text(c, b, b.v.label ? 'N = ' + b.eq.N + ' turns' : 'N = ?', 78, 450, { size: 19, weight: 700, align: 'left', color: b.v.label ? '#17645a' : D.C.soft, max: LW / 2 - 5 }); D.text(c, b, 'L = 0.300 m', 42 + LW, 450, { size: 17, weight: 700, align: 'right', max: LW / 2 - 25 });
          side('mT', { t: 3, xstep: 1, hi: 8, step: 2, dec: 0, ylab: 'B (mT)', xlab: 'I (A)' });
        }
      };
    }
  });
})(globalThis.PL);
