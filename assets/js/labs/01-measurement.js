/* Lab 1. What is it made of? Cylinders measured with a vernier caliper, then scrap pieces lowered into water. */
(function (PL) {
  'use strict';
  const F = PL.frac, METALS = [['Aluminum', 2.70], ['Titanium', 4.51], ['Zinc', 7.14], ['Steel', 7.85], ['Brass', 8.50], ['Copper', 8.96], ['Lead', 11.34]];
  const HIGH = [1.24, 2.35, 3.46, 4.68, 5.79], VOL = [5.2, 9.4, 13.8, 18.6, 23.4, 16.2];      /* heights in cm, volumes of the scrap in cm3 */
  const high = (i, eq) => +(HIGH[i] + eq.h * (i % 2 ? 1 : -1)).toFixed(2), vol = (i, eq) => VOL[i] + eq.u * (i % 2 ? 1 : -1);
  const massA = (i, eq) => METALS[eq.a][1] * Math.PI * eq.D * eq.D / 4 * high(i, eq), massB = (i, eq) => METALS[eq.b][1] * vol(i, eq);
  const jaws = (x, rnd) => Math.round((x + .006 * PL.gauss(rnd)) * 100) / 100, weigh = (m, rnd) => PL.noisy(m, 0, .05, rnd), level = (i, eq, rnd) => PL.noisy(eq.v0 + vol(i, eq), 0, .1, rnd);

  PL.define({
    n: 1, id: 'measurement-density', title: 'Measurement and density',
    find: 'Read a caliper, a balance and a water level to find out what a piece of metal is made of.',
    stage: 'A painted metal cylinder in the jaws of a vernier caliper, with a magnified view of the scales and an electronic balance',
    goal: 'Measure length, mass and volume carefully, use a graph to find the density of an unknown metal, and decide whether some scrap pieces are made of the same metal.',
    background: `<p>The density of a material is its mass divided by its volume:</p>
      <div class="eq">*ρ* = ${F('*m*', '*V*')}</div>
      <p>It does not depend on the size or the shape of a piece, so it can tell you what the piece is made of. On a graph of mass against volume, all pieces of one metal lie on a straight line through zero. The slope of that line is the density.</p>
      <p>The volume of a cylinder with diameter *D* and height *H* is *V* = π*D*^{2}*H*/4. There is no such formula for an irregular piece. You lower it into water and see how far the level rises.</p>
      <p><b>Reading a vernier caliper.</b> The main scale gives the tenths of a centimeter: take the last line to the left of the vernier’s zero. The vernier gives the hundredths: find the vernier line that meets a line of the main scale. For example, 3.1 on the main scale and line 6 on the vernier make 3.16 cm.</p>`,
    equipmentList: ['Five cylinders cut from the same metal rod', 'Six irregular pieces of scrap metal', 'Vernier caliper that can be read to 0.01 cm', 'Electronic balance', 'Graduated cylinder with water, one line for each milliliter', 'All the metal is painted, so you cannot tell what it is by looking'],
    equipment: pick => { const a = pick(0, 6, 1), same = pick(0, 1, 1), q = pick(1, 6, 1); return { a, b: same ? a : (a + q) % 7, D: pick(1.84, 2.36, .02), h: pick(-.12, .12, .03), u: pick(-.6, .6, .2), v0: pick(37, 43, .2) }; },
    model: { METALS, high, vol, massA, massB },
    thumb: [58, 42, 460], thumbValues: { n: '3', at: 'H' },

    parts: [{
      id: 'A', name: 'Metal cylinders',
      intro: 'Five cylinders were cut from the same rod. You measure their size with a caliper and their mass with a balance.',
      steps: [
        'Choose <b>Cylinder</b> 3 and <b>Caliper, across</b>. The jaws close on the cylinder. Read its diameter from the magnified scales, to 0.01 cm.',
        'Press <b>Turn it and measure again</b> to get a second and a third reading. Record all three and their average *D*. The diameter is the same for all five cylinders.',
        'For each cylinder, choose <b>Caliper, along</b> and read the height *H*. Then choose <b>Balance</b> and record the mass *m*.',
        'Calculate the volume of each cylinder, *V* = π*D*^{2}*H*/4.'
      ],
      setup: [
        { k: 'D1', name: 'Diameter, reading 1', u: 'cm', measure: (c, rnd) => jaws(c.eq.D, rnd), rel: 0, abs: .025, hint: 'Read the diameter again. The main scale gives the tenths, and the vernier line that meets a line above it gives the hundredths.' },
        { k: 'D2', name: 'Diameter, reading 2', u: 'cm', measure: (c, rnd) => jaws(c.eq.D, rnd), rel: 0, abs: .025, hint: 'Read the diameter again. The main scale gives the tenths, and the vernier line that meets a line above it gives the hundredths.' },
        { k: 'D3', name: 'Diameter, reading 3', u: 'cm', measure: (c, rnd) => jaws(c.eq.D, rnd), rel: 0, abs: .025, hint: 'Read the diameter again. The main scale gives the tenths, and the vernier line that meets a line above it gives the hundredths.' },
        { k: 'D', name: 'Average diameter *D*', u: 'cm', calc: c => { const q = ['D1', 'D2', 'D3'].map(k => c.setup('A', k)); return q.every(v => v != null) ? (q[0] + q[1] + q[2]) / 3 : null; }, rel: .003, hint: 'Add the three readings and divide by 3.' }
      ],
      table: {
        caption: 'Five cylinders from the same rod', rows: [1, 2, 3, 4, 5].map((n, i) => ({ n: String(n), j: i })), again: 'Check the number of the cylinder, then read the scales again.',
        cols: [
          { k: 'n', h: 'Cylinder', kind: 'given', label: true, do: ' ' },
          { k: 'H', h: '*H*', p: 'height H', u: 'cm', kind: 'read', measure: (r, c, rnd) => jaws(high(r.j, c.eq), rnd), rel: 0, abs: .025, dec: 2 },
          { k: 'm', h: '*m*', p: 'mass m', u: 'g', kind: 'read', measure: (r, c, rnd) => weigh(massA(r.j, c.eq), rnd), rel: .003, abs: .15, dec: 1 },
          { k: 'V', h: '*V*', p: 'volume V', u: 'cm^{3}', kind: 'calc', calc: (r, c) => { const D = c.setup('A', 'D'); return D && r.H ? Math.PI * D * D / 4 * r.H : null; }, rel: .012, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 'V', y: 'm', fit: 'line', slopeUnit: 'g/cm^{3}', hint: 'Plot the mass *m* (vertical) against the volume *V* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'g/cm^{3}', q: 'The slope of your graph is the density of the metal. What is it?', expect: c => c.slope('A', 'V', 'm'), rel: .012, hint: 'Read the slope under your graph. *m* should be on the vertical axis and *V* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'kg/m^{3}', q: 'What is this density in kg/m^{3}?', expect: c => { const s = c.slope('A', 'V', 'm'); return s ? s * 1000 : null; }, rel: .012, hint: 'One gram is 10^{−3} kg and one cm^{3} is 10^{−6} m^{3}, so 1 g/cm^{3} is 1000 kg/m^{3}.' },
        { id: 'A3', kind: 'choice', q: 'Which metal is it?', options: METALS.map(([n, d]) => n + ', ' + d.toFixed(2) + ' g/cm^{3}'), answer: c => c.eq.a, why: 'Its density is the closest to yours.', hint: 'Compare your slope with the list. Which density is closest?' },
        { id: 'A4', kind: 'num', u: '%', q: 'What is the percent error of your density, compared with the value in the list?', expect: c => { const s = c.ans('A1'); return s ? PL.percentDiff(s, METALS[c.eq.a][1]) : null; }, abs: .15, rel: .1, wait: 'Answer question 1 first.', hint: 'Percent error = |your density − listed density| ÷ listed density × 100.' },
        { id: 'A5', kind: 'num', u: '%', q: 'The caliper can be read to 0.01 cm. What percentage of your average diameter is that?', expect: c => { const D = c.setup('A', 'D'); return D ? 1 / D : null; }, rel: .05, abs: .01, wait: 'Fill in the average diameter first.', hint: 'Divide 0.01 cm by *D* and multiply by 100.' },
        { id: 'A6', kind: 'choice', q: 'Your diameter is 1% too large and everything else is right. The density you calculate is then', options: ['1% too large', '2% too large', '1% too small', '2% too small'], answer: 3, why: 'The volume contains *D*^{2}, so it comes out 2% too large, and you divide by it.', hint: 'What happens to *D*^{2}, and is the volume above or below the line in *ρ* = *m*/*V*?' }
      ],
      bench: {
        controls: [
          { k: 'n', type: 'choice', name: 'Cylinder', def: '3', options: [1, 2, 3, 4, 5].map(n => [String(n), String(n)]) },
          { k: 'at', type: 'choice', name: 'Measure it with', def: 'D', options: [['D', 'Caliper, across'], ['H', 'Caliper, along'], ['m', 'Balance']] },
          { k: 'again', type: 'button', name: 'Turn it and measure again' }
        ],
        meters: [{ k: 'cal', name: 'Caliper', wide: true }, { k: 'm', name: 'Balance', u: 'g', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Irregular pieces',
      intro: 'These pieces have no simple shape. Each one pushes water out of its way, so the level rises by exactly its volume. One milliliter is one cubic centimeter.',
      steps: [
        'Leave the piece on the balance and read the water level *V*_{0}. Read the scale at the bottom of the curved surface, and estimate between the lines.',
        'For pieces 1 to 5, record the mass *m*. Then choose <b>In the water</b> and record the new level *V*_{1}.',
        'Calculate the volume of each piece, *V* = *V*_{1} − *V*_{0}.'
      ],
      setup: [{ k: 'V0', name: 'Water level before *V*_{0}', u: 'mL', measure: c => c.eq.v0, rel: 0, abs: .6, hint: 'Put the piece on the balance and read the level again, at the bottom of the curved surface.' }],
      table: {
        caption: 'Scrap pieces lowered into water', rows: [1, 2, 3, 4, 5].map((n, i) => ({ n: String(n), j: i })), again: 'Check the number of the piece. Read the level at the bottom of the curved surface.',
        cols: [
          { k: 'n', h: 'Piece', kind: 'given', label: true, do: ' ' },
          { k: 'm', h: '*m*', p: 'mass m', u: 'g', kind: 'read', measure: (r, c, rnd) => weigh(massB(r.j, c.eq), rnd), rel: .003, abs: .15, dec: 1 },
          { k: 'V1', h: '*V*_{1}', p: 'new level', u: 'mL', kind: 'read', measure: (r, c, rnd) => level(r.j, c.eq, rnd) + .12 * PL.gauss(rnd), rel: 0, abs: .7, dec: 1 },
          { k: 'V', h: '*V*', p: 'volume V', u: 'mL', kind: 'calc', calc: (r, c) => { const v = c.setup('B', 'V0'); return v != null && r.V1 != null ? r.V1 - v : null; }, rel: .01, abs: .06, dec: 1 }
        ]
      },
      graphs: [{ id: 'B1', x: 'V', y: 'm', fit: 'line', slopeUnit: 'g/mL', hint: 'Plot *m* (vertical) against *V* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'g/mL', q: 'What density do you get from the slope?', expect: c => c.slope('B', 'V', 'm'), rel: .012, hint: 'Read the slope under your graph. *m* should be on the vertical axis and *V* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: '%', q: 'What is the percent difference between this density and the one from Part A? Use Part A as the reference.', expect: c => { const a = c.ans('A1'), p = c.ans('B1'); return a && p ? PL.percentDiff(p, a) : null; }, abs: .3, rel: .06, wait: 'You need the density from Part A, question 1, and from question 1 here.', hint: 'Percent difference = |density B − density A| ÷ density A × 100.' },
        { id: 'B3', kind: 'choice', q: 'The density from Part A is good to about 1%, and this one to about 3%. Are the scrap pieces made of the same metal as the cylinders?', options: ['Yes, the two densities agree within these uncertainties', 'No, the difference is larger than these uncertainties can explain'], answer: c => c.eq.a === c.eq.b ? 0 : 1, why: 'The percent difference alone does not decide it. You have to compare it with the uncertainty.', hint: 'Is your percent difference smaller or larger than about 4%?' },
        { id: 'B4', kind: 'predict', u: 'mL', q: 'Put piece 6 on the balance. Use its mass and your slope to predict the water level with this piece in the cylinder. Then lower it in.', expect: c => { const s = c.slope('B', 'V', 'm'), v = c.setup('B', 'V0'); return s > 0 && v != null ? v + massB(5, c.eq) / s : null; }, rel: 0, abs: .4, truth: c => level(5, c.eq), mrel: 0, mabs: .7, hint: 'The volume is the mass divided by your slope. Add it to the level *V*_{0}.', again: 'That is not the level with piece 6 in the water. Check the piece and read the level again.' },
        { id: 'B5', kind: 'choice', q: 'An air bubble sticks to a piece under the water. The density you calculate is then', options: ['too large', 'too small', 'not affected', 'zero'], answer: 1, why: 'The bubble pushes water away too, so the volume comes out too large.', hint: 'Does the bubble make the level higher or lower? What does that do to *m*/*V*?' }
      ],
      bench: {
        controls: [
          { k: 'n', type: 'choice', name: 'Piece', def: '1', options: [1, 2, 3, 4, 5, 6].map(n => [String(n), String(n)]) },
          { k: 'at', type: 'choice', name: 'Where', def: 'm', options: [['m', 'On the balance'], ['w', 'In the water']] }
        ],
        meters: [{ k: 'm', name: 'Balance', u: 'g', dec: 1 }, { k: 'lev', name: 'Water level', wide: true }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State both densities with units and name the metal of the cylinders. Are the scrap pieces the same metal? Use your percent difference as evidence.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Which single measurement limited the accuracy of your result most in Part A, and which one in Part B? How could you improve each of them?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A ring is sold as pure gold, which has a density of 19.3 g/cm^{3}. Describe how you would test it without damaging it. Why does a small ring make the test difficult?', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, S = 44, X0 = 92, OFF = 26, BY = 80, WM = 4, CX = 240, BASE = 454, W0 = BASE - 12;   /* A: units per cm; B: units per mL, middle and bottom of the cylinder */
      const PAINT = ['#6f9fd8', '#2c67ad', '#173f72'], RUST = ['#e39a63', '#bb6531', '#743612'];
      let R = 0, gap = 5, m = 0, step = '', wait = 0, q = 112, L = 0, last = 0;
      const A = () => b.pid === 'A', i = () => +b.v.n - 1, long = V => V / .68;         /* height of a scrap piece, in mL marks */
      const water = () => { const V = vol(i(), b.eq), h = long(V), v = b.eq.v0; if (q >= v) return v; const s = (v - V * q / h) / (1 - V / h); return s < q + h ? s : v + V; };
      const done = () => {
        step = '';
        if (b.v.at === 'm') { b.read('m', m); b.say('The balance shows ' + m.toFixed(1) + ' grams'); } else b.read('m', 0);
        if (A()) { gap = b.v.at === 'm' ? 5 : R; if (b.v.at === 'm') b.read('cal', null, 'empty'); else { b.read('cal', R, 'read the scales'); b.say('The caliper reads ' + R.toFixed(2) + ' centimeters'); } }
        else { q = b.v.at === 'm' ? 112 : 0; L = b.v.at === 'm' ? b.eq.v0 : last; b.read('lev', +L.toFixed(1), 'read the scale'); b.say('The water level is ' + L.toFixed(1) + ' milliliters'); }
      };
      const start = quiet => {
        m = weigh(A() ? massA(i(), b.eq) : massB(i(), b.eq), b.rnd); if (A()) R = jaws(b.v.at === 'D' ? b.eq.D : high(i(), b.eq), b.rnd); else last = level(i(), b.eq, b.rnd);
        if (quiet) return done();
        b.logRun(); wait = .45; b.read('m', null, b.v.at === 'm' ? '…' : null); b.read(A() ? 'cal' : 'lev', null, '…'); step = A() ? 'open' : 'move'; if (!A()) { q = b.v.at === 'w' ? 112 : 0; } b.run();
      };
      const cylinder = (c, x, y, w, h, up) => { D.box(c, x, y, w, h, 3, up ? D.lin(c, x, 0, x + w, 0, [PAINT[2], PAINT[0], PAINT[1], PAINT[2]]) : D.lin(c, 0, y, 0, y + h, [PAINT[1], PAINT[0], PAINT[1], PAINT[2]]), '#122f55', 1.2); };
      /* a lump with a fixed outline for each piece; ang lays it on its side */
      const lump = (c, x, y, w, h, n, ang) => {
        const r = PL.rng(77 + n * 13), k = 11, P = []; for (let j = 0; j < k; j++) { const a = j / k * Math.PI * 2, g = .86 + .16 * r(); P.push([Math.cos(a) * w / 2 * g, Math.sin(a) * h / 2 * g]); }
        c.save(); c.translate(x, y); c.rotate(ang || 0); c.beginPath(); P.forEach((p, j) => { const n2 = P[(j + 1) % k], mx = (p[0] + n2[0]) / 2, my = (p[1] + n2[1]) / 2; if (!j) { const z = P[k - 1]; c.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], mx, my); }); c.closePath();
        c.fillStyle = D.lin(c, -w / 2, -h / 2, w / 2, h / 2, [RUST[0], RUST[1], RUST[2]]); c.fill(); c.strokeStyle = '#5a2a0d'; c.lineWidth = 1.2; c.stroke();
        c.clip(); c.strokeStyle = 'rgba(255,225,195,.34)'; c.lineWidth = 1.4; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-w * .4 + w * .3 * r(), -h * .42 + h * .3 * j); c.quadraticCurveTo(0, -h * .36 + h * .3 * j + 9 * r(), w * .36, -h * .3 + h * .3 * j - 8 * r()); c.stroke(); } c.restore();
      };
      return {
        part() { start(true); },
        change(k) { if (k === 'n' && !A() && b.v.at === 'w') q = 112; start(); },
        press() { if (b.v.at === 'm') b.set('at', 'D'); else start(); },
        pose() { gap = R = high(2, b.eq); },
        update(dt) {
          if (A()) {
            if (b.v.at === 'm') { gap += Math.min(12 * dt, Math.max(-12 * dt, 5 - gap)); wait -= dt; if (wait <= 0 && Math.abs(gap - 5) < .01) { done(); return false; } return true; }
            const top = Math.min(7.2, R + 1.1); if (step === 'open') { gap += Math.min(10 * dt, Math.max(-10 * dt, top - gap)); if (Math.abs(gap - top) < .01) step = 'close'; return true; }
            gap = Math.max(R, gap - Math.max(.5, Math.min(4, (gap - R) * 5)) * dt); if (gap - R < .002) { done(); return false; } return true;
          }
          if (b.v.at === 'w') { q = Math.max(0, q - 95 * dt); if (q <= 0) { done(); return false; } return true; }
          wait -= dt; q = Math.min(112, q + 260 * dt); if (wait <= 0 && q >= 112) { done(); return false; } return true;
        },
        handles() { const none = () => {}; return A() ? [{ box: [676, 60, 960, 282], cursor: 'pointer', down: () => b.set('at', 'm'), move: none }, { box: [30, 20, 620, 272], cursor: 'pointer', down: () => { if (b.v.at === 'm') b.set('at', 'D'); }, move: none }] : [{ box: [690, 180, 960, 460], cursor: 'pointer', down: () => b.set('at', 'm'), move: none }, { box: [170, 20, 310, 460], cursor: 'pointer', down: () => b.set('at', 'w'), move: none }]; },
        draw(c) {
          if (A()) {
            D.desk(c, 284); D.box(c, 22, 14, 612, 258, 10, '#e9f1ee', '#c2d2cd', 1.2); c.strokeStyle = 'rgba(23,100,90,.09)'; c.lineWidth = 1; c.beginPath(); for (let v = 50; v < 634; v += 28) { c.moveTo(v, 15); c.lineTo(v, 271); } for (let v = 42; v < 272; v += 28) { c.moveTo(23, v); c.lineTo(633, v); } c.stroke();
            const at = b.v.at, Z = X0 + OFF, x = v => Z + v * S, jx = X0 + gap * S, D_ = b.eq.D * S, H_ = high(i(), b.eq) * S, mid = 194;
            const metal = (y0, y1) => D.lin(c, 0, y0, 0, y1, ['#f7f9fa', '#d6dee1', '#b3bec3']);
            /* the piece between the jaws */
            if (at === 'D') { const sq = (gap - R) * S / 2; D.dot(c, X0 + D_ / 2 + sq, mid, D_ / 2, D.rad(c, X0 + D_ * .32 + sq, mid - D_ * .2, 2, X0 + D_ / 2 + sq, mid, D_ / 2, [PAINT[0], PAINT[1], PAINT[2]]), '#122f55', 1.2); D.dot(c, X0 + D_ / 2 + sq, mid, D_ / 2 - 7, null, 'rgba(255,255,255,.25)', 1.2); }
            if (at === 'H') cylinder(c, X0 + (gap - R) * S / 2, mid - D_ / 2, H_, D_);
            /* beam, main scale, jaws */
            const jaw = (f, s) => { c.beginPath(); c.moveTo(f, BY + 40); c.lineTo(f, 258); c.lineTo(f + s * 9, 262); c.lineTo(f + s * 34, 212); c.lineTo(f + s * 40, BY + 40); c.closePath(); c.fillStyle = D.lin(c, f, 0, f + s * 40, 0, ['#dfe6e9', '#b5c0c5', '#8b979d']); c.fill(); c.strokeStyle = '#59666d'; c.lineWidth = 1.2; c.stroke(); };
            const horn = (f, s) => { c.beginPath(); c.moveTo(f, 52); c.lineTo(f + s * 5, 52); c.lineTo(f + s * 26, BY); c.lineTo(f, BY); c.closePath(); c.fillStyle = metal(52, BY); c.fill(); c.strokeStyle = '#59666d'; c.lineWidth = 1.1; c.stroke(); };
            D.box(c, X0 - 40, BY, 548, 40, 3, metal(BY, BY + 40), '#59666d', 1.2); jaw(X0, -1); horn(X0 + 2, 1); D.box(c, X0 - 40, BY, 40, 42, 3, metal(BY, BY + 42), '#59666d', 1.2); c.fillStyle = metal(BY, BY + 42); c.fillRect(X0 - 38, BY + 2, 40, 37);
            jaw(jx, 1); horn(jx - 2, -1); D.box(c, jx, BY - 6, 124, 56, 4, D.lin(c, 0, BY - 6, 0, BY + 50, ['#eaf0f2', '#c4ced2', '#98a5ab']), '#59666d', 1.2); D.box(c, jx + 8, BY + 1, 108, 25, 1, '#eef3f4', '#8b979d', .8); D.box(c, jx + 90, BY + 50, 26, 12, 3, D.lin(c, 0, BY + 50, 0, BY + 62, D.C.brass), '#6b4d15', 1);
            const f = Math.min(D.fs(b, 11), 22), vis = v => v < jx - 1 || (v > jx + 9 && v < jx + 115) || v > jx + 125; c.strokeStyle = '#2b383f'; c.lineWidth = 1; c.beginPath(); for (let v = 0; v <= 80; v++) { const u = x(v / 10); if (!vis(u) || (b.k < .5 && v % 5)) continue; c.moveTo(u, BY + 26); c.lineTo(u, BY + 26 - (v % 10 ? v % 5 ? 6 : 9 : 13)); } c.stroke();
            for (let v = 0; v <= 8; v++) if (vis(x(v) - 5) && vis(x(v) + 5)) D.text(c, b, String(v), x(v), BY + 7, { f: f * .92, weight: 700, color: '#2b383f' });
            c.strokeStyle = '#17645a'; c.lineWidth = 1.3; c.beginPath(); for (let j = 0; j <= 10; j++) { const u = x(gap) + j * .09 * S; c.moveTo(u, BY + 27); c.lineTo(u, BY + 27 + (j % 5 ? 7 : 11)); } c.stroke();
            /* balance */
            D.balance(c, b, 806, 170, 262, 98, at === 'm' ? (step ? '…' : PL.fixed(m, 1) + ' g') : '0.0 g'); if (at === 'm') { D.shadow(c, 806, 170, H_ * .6, 5, .3); cylinder(c, 806 - H_ / 2, 169 - D_, H_, D_); }
            if (b.thumb) return;
            D.text(c, b, 'cylinder ' + b.v.n, at === 'm' ? 806 : 520, at === 'm' ? 150 - D_ : 246, { size: 13, color: '#173f72', weight: 700 });
            /* the magnified scales */
            const lx = 24, ly = 312, lw = 952, lh = 176, u = b.k < .5 ? 48 : 46, z = lx + 10.35 * u, r = gap * 10, px = v => z + (v - r) * u, line = ly + 95, t = Math.max(2.4, 1.15 / b.k); D.box(c, lx, ly, lw, lh, 12, '#fff', '#8fa3a8', 1.4); c.save(); D.rr(c, lx + 1, ly + 1, lw - 2, lh - 2, 11); c.clip();
            if (at === 'm') { c.fillStyle = '#eef3f3'; c.fillRect(lx, ly, lw, lh); D.text(c, b, 'The magnified scales appear here when the cylinder is in the caliper.', lx + lw / 2, ly + lh / 2, { size: 15, weight: 500, color: D.C.soft, max: lw - 40, least: .4 }); c.restore(); return; }
            c.fillStyle = D.lin(c, 0, ly, 0, line, ['#f7f9fa', '#dfe6e8']); c.fillRect(lx, ly, lw, line - ly); c.fillStyle = '#cfd9dc'; c.fillRect(lx, line, lw, ly + lh - line); D.box(c, z - 34, line, .9 * u * 10 + 68, 90, 0, D.lin(c, 0, line, 0, line + 84, ['#f1f8f6', '#d6e7e2']), '#7d9a94', 1.2); D.seg(c, lx, line, lx + lw, line, '#4d5a61', 1.4);
            c.strokeStyle = '#1b262b'; c.lineWidth = t; c.beginPath(); for (let v = Math.max(0, Math.ceil(r - 11)); v <= r + 11; v++) { c.moveTo(px(v), line); c.lineTo(px(v), line - (v % 10 ? v % 5 ? 26 : 36 : 46)); } c.stroke(); for (let v = Math.max(0, Math.ceil((r - 11) / 10) * 10); v <= r + 11; v += 10) D.text(c, b, String(v / 10), px(v), line - 64, { size: 25, weight: 700, color: '#1b262b' });
            c.strokeStyle = '#0f5a4f'; c.beginPath(); for (let j = 0; j <= 10; j++) { const w = z + j * .9 * u; c.moveTo(w, line); c.lineTo(w, line + (j % 5 ? 24 : 34)); } c.stroke(); for (let j = 0; j <= 10; j++) if (b.k > .5 || j % 2 === 0) D.text(c, b, String(j), z + j * .9 * u, line + 52, { size: j % 5 ? 17 : 21, weight: j % 5 ? 600 : 700, color: '#0f5a4f' });
            c.restore(); D.text(c, b, '↑ main scale (cm)', lx + 16, line + 26, { size: 14, align: 'left', color: '#33434b' }); D.text(c, b, 'vernier', z - 46, line + 26, { size: 14, align: 'right', color: '#0f5a4f' }); if (b.k > .5) D.text(c, b, '(0.01 cm)', z - 46, line + 46, { size: 12.5, align: 'right', color: '#0f5a4f', weight: 500 });
            return;
          }
          D.room(c, BASE); const at = b.v.at, n = i(), V = vol(n, b.eq), hh = long(V) * WM, now = step ? water() : L, y = v => W0 - v * WM, HW = 35, WAT = 'rgba(58,142,190,.34)', TOPC = 'rgba(28,98,140,.9)';
          /* graduated cylinder */
          D.shadow(c, CX, BASE + 1, 80, 8, .5); D.box(c, CX - 62, BASE - 12, 124, 12, 4, D.lin(c, 0, BASE - 12, 0, BASE, ['#c9d6da', '#8d9ea5']), '#6d7f86', 1); c.fillStyle = 'rgba(255,255,255,.42)'; c.fillRect(CX - HW, y(104), 2 * HW, W0 - y(104));
          if (at === 'w') { D.seg(c, CX, 0, CX, y(q) - hh + 4, '#6b7a81', 1.3); lump(c, CX, y(q) - hh / 2, 58, hh, n); }
          c.fillStyle = WAT; c.beginPath(); c.moveTo(CX - HW, W0); c.lineTo(CX - HW, y(now) - 4); c.quadraticCurveTo(CX - HW + 4, y(now), CX - HW + 16, y(now)); c.lineTo(CX + HW - 16, y(now)); c.quadraticCurveTo(CX + HW - 4, y(now), CX + HW, y(now) - 4); c.lineTo(CX + HW, W0); c.closePath(); c.fill(); D.seg(c, CX - HW + 9, y(now), CX + HW - 9, y(now), TOPC, 1.8);
          c.strokeStyle = 'rgba(96,120,130,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(CX - HW - 7, y(107)); c.lineTo(CX - HW, y(104)); c.lineTo(CX - HW, W0); c.lineTo(CX + HW, W0); c.lineTo(CX + HW, y(104)); c.lineTo(CX + HW + 4, y(107)); c.stroke();
          c.strokeStyle = '#33515c'; c.lineWidth = 1; c.beginPath(); for (let v = 2; v <= 100; v++) { const w = v % 10 ? v % 5 ? 10 : 16 : 24; c.moveTo(CX + HW - 2, y(v)); c.lineTo(CX + HW - 2 - w, y(v)); } c.stroke(); if (b.thumb) return; for (let v = b.k < .5 ? 20 : 10; v <= 100; v += b.k < .5 ? 20 : 10) D.text(c, b, String(v), CX + HW + 7, y(v), { size: 11, align: 'left', color: D.C.soft }); if (b.k > .5) D.text(c, b, 'mL', CX + HW + 7, y(107), { size: 11, align: 'left', color: D.C.soft });
          /* magnified level */
          const lx = 352, ly = 46, lw = 292, lh = 376, u = 29, my = ly + lh / 2, Y = v => my - (v - now) * u, gx = lx + 170, t = Math.max(2.2, 1.1 / b.k); c.save(); c.setLineDash([5, 5]); D.seg(c, CX + HW, y(now + 6.4), lx, ly + 14, 'rgba(93,110,118,.7)', 1.2); D.seg(c, CX + HW, y(now - 6.4), lx, ly + lh - 14, 'rgba(93,110,118,.7)', 1.2); c.restore();
          D.box(c, lx, ly, lw, lh, 14, '#f9fcfc', '#8fa3a8', 1.6); c.save(); D.rr(c, lx + 1.5, ly + 1.5, lw - 3, lh - 3, 13); c.clip(); c.fillStyle = 'rgba(58,142,190,.3)'; c.beginPath(); c.moveTo(lx, ly + lh); c.lineTo(lx, my); c.lineTo(gx - 80, my); c.bezierCurveTo(gx - 30, my, gx - 8, my - 12, gx, my - 40); c.lineTo(gx, ly + lh); c.closePath(); c.fill();
          c.strokeStyle = TOPC; c.lineWidth = Math.max(2.6, 1.3 / b.k); c.beginPath(); c.moveTo(lx, my); c.lineTo(gx - 80, my); c.bezierCurveTo(gx - 30, my, gx - 8, my - 12, gx, my - 40); c.stroke(); D.box(c, gx, ly - 6, 20, lh + 12, 0, 'rgba(150,175,184,.5)', '#7e959d', 1.4);
          c.strokeStyle = '#22404a'; c.lineWidth = t; c.beginPath(); for (let v = Math.ceil(now - 7); v <= now + 7; v++) { c.moveTo(gx - 1, Y(v)); c.lineTo(gx - 1 - (v % 10 ? v % 5 ? 62 : 86 : 108), Y(v)); } c.stroke(); for (let v = Math.ceil((now - 7) / 5) * 5; v <= now + 7; v += 5) if (Y(v) > ly + 48 && Y(v) < ly + lh - 14) D.text(c, b, String(v), gx + 34, Y(v), { size: 24, weight: 700, align: 'left', color: '#22404a' });
          c.restore(); D.text(c, b, 'mL', lx + lw - 18, ly + 22, { size: 15, align: 'right', color: '#22404a', halo: '#f9fcfc' }); if (b.k > .5) D.text(c, b, 'magnified', lx + 14, ly + 22, { size: 12.5, align: 'left', weight: 500, color: D.C.soft, halo: '#f9fcfc' });
          /* balance and the reminder */
          D.balance(c, b, 826, 338, 256, 98, at === 'm' ? (step ? '…' : PL.fixed(m, 1) + ' g') : '0.0 g'); if (at === 'm') { D.shadow(c, 826, 338, hh * .62, 5, .3); lump(c, 826, 338 - 27, 58, hh, n, Math.PI / 2); } D.text(c, b, 'piece ' + b.v.n, at === 'm' ? 826 : CX - HW - 12, at === 'm' ? 264 : Math.min(W0 - 24, y(q) - hh / 2), { size: 13, weight: 700, color: '#743612', align: at === 'm' ? 'center' : 'right', halo: '#f1f5f5' });
          D.card(c, b, 668, 46, 316, 150, 'Reading the level'); D.lines(c, b, ['Read the scale at the bottom of', 'the curved surface. Each line is', '1 mL. Estimate to 0.2 mL.'], 686, 100, 27, { size: 14, max: 282 });
        }
      };
    }
  });
})(globalThis.PL);
