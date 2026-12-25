/* Lab 12. Two charged spheres, one of them on a balance: the force against distance, then against charge. */
(function (PL) {
  'use strict';
  const F = PL.frac, K = 8.99e9, E0 = 1.602e-19, R0 = .10;                       /* R0: distance in Part B, m */
  const push = (q1, q2, r) => K * q1 * q2 * 1e-18 / (r * r) * 1000;              /* q in nC, r in m, force in mN */
  const scale = (f, rnd) => PL.noisy(f, .003, .0015, rnd);
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 12, id: 'coulomb', title: 'Coulomb’s law',
    find: 'Weigh the force between two charged spheres and measure Coulomb’s constant.',
    stage: 'A charged sphere on an electronic balance, with a second charged sphere held above it on an insulating rod',
    goal: 'Find out how the electric force between two charges depends on their distance and on their size, measure Coulomb’s constant, and use it to find an unknown charge.',
    background: `<p>Two charges push or pull on each other along the line between them. For two small charges *q*_{1} and *q*_{2} a distance *r* apart, the size of the force is given by Coulomb’s law:</p>
      <div class="eq">*F* = *k* ${F('*q*_{1}*q*_{2}', '*r*^{2}')} &nbsp;&nbsp; *k* = 8.99 × 10^{9} N·m^{2}/C^{2}</div>
      <p>Charges with the same sign repel. Charges with opposite signs attract. The two forces are always equal and opposite.</p>
      <p>Here one sphere stands on a balance that shows force instead of mass. It was set to zero with the sphere on it, so it shows only the electric force. The reading is positive when the sphere is pushed down and negative when it is pulled up.</p>
      <p>The charges are a few nanocoulombs (1 nC = 10^{−9} C), and the forces are a few millinewtons (1 mN = 10^{−3} N) or less.</p>`,
    equipmentList: ['Two metal spheres, 2.0 cm across, on insulating rods', 'Balance that shows the force on the lower sphere to 0.001 mN', 'Stand that holds the upper sphere, with a ruler for the distance between the centers', 'Charger that puts a known charge on a sphere', 'The spheres are small compared with their distance, so they act like point charges'],
    equipment: pick => ({ q1: pick(22, 29, .5), q2: pick(22, 29, .5), qx: pick(12, 28, .5) }),
    model: { push, K },
    thumb: [330, 240, 380],

    parts: [{
      id: 'A', name: 'Force and distance',
      intro: 'Both charges stay the same. You change only the distance between the spheres.',
      steps: [
        'Record the two charges *q*_{1} and *q*_{2} from the instruments.',
        'Set the <b>distance</b> to the first value in the table and record the force *F*. Repeat for every distance.',
        'Calculate 1/*r*^{2} in each row, with *r* in meters.'
      ],
      setup: [
        { k: 'q1', name: 'Lower sphere *q*_{1}', u: 'nC', measure: c => c.eq.q1, rel: .002, hint: 'Copy *q*_{1} from the instruments under the bench.' },
        { k: 'q2', name: 'Upper sphere *q*_{2}', u: 'nC', measure: c => c.eq.q2, rel: .002, hint: 'Copy *q*_{2} from the instruments under the bench.' }
      ],
      table: {
        caption: 'Both charges positive', rows: [.08, .1, .12, .15, .2, .3].map(r => ({ r })), again: 'Check that the distance matches the row and that both charges are positive.',
        cols: [
          { k: 'r', h: '*r*', p: 'distance r', u: 'm', kind: 'given', dec: 2 },
          { k: 'F', h: '*F*', p: 'force F', u: 'mN', kind: 'read', measure: (r, c, rnd) => scale(push(c.eq.q1, c.eq.q2, r.r), rnd), rel: .015, abs: .006, dec: 3 },
          { k: 'inv', h: '1/*r*^{2}', u: '1/m^{2}', kind: 'calc', calc: r => 1 / (r.r * r.r), rel: .01, dec: 1 }
        ]
      },
      graphs: [{ id: 'A1', x: 'inv', y: 'F', fit: 'line', slopeUnit: 'mN·m^{2}', hint: 'Plot *F* (vertical) against 1/*r*^{2} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'mN·m^{2}', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'inv', 'F'), rel: .015, hint: 'Read the slope under your graph. *F* should be on the vertical axis and 1/*r*^{2} on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'N·m^{2}/C^{2}', q: 'The slope equals *kq*_{1}*q*_{2}. Change it to N·m^{2} and the charges to coulombs. What value of *k* do you get? (Type 8.5 × 10^{9} as 8.5e9.)', expect: c => { const s = c.slope('A', 'inv', 'F'), a = c.setup('A', 'q1'), z = c.setup('A', 'q2'); return s && a && z ? s * 1e-3 / (a * z * 1e-18) : null; }, rel: .015, wait: 'Fill in the two charges and the table first.', hint: '*k* = slope × 10^{−3} ÷ (*q*_{1} × 10^{−9} × *q*_{2} × 10^{−9}). It should be close to 10^{10}.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent error of your *k*, compared with 8.99 × 10^{9} N·m^{2}/C^{2}?', expect: c => pct(c.ans('A2'), K), abs: .2, rel: .1, wait: 'Answer question 2 first.', hint: 'Percent error = |your *k* − 8.99 × 10^{9}| ÷ 8.99 × 10^{9} × 100.' },
        { id: 'A4', kind: 'choice', q: 'Compare the rows for 0.10 m and 0.20 m. When the distance doubles, the force becomes', options: ['twice as large', 'half as large', 'one fourth as large', 'one eighth as large'], answer: 2, why: 'The force follows 1/*r*^{2}, and 1/2^{2} is 1/4.', hint: 'Divide the force at 0.20 m by the force at 0.10 m.' },
        { id: 'A5', kind: 'choice', q: '<b>Predict first.</b> You change *q*_{2} to the same amount of negative charge. The balance will show', options: ['the same reading', 'zero', 'a negative reading of the same size', 'a negative reading, but smaller'], answer: 2, why: 'Opposite charges attract, so the lower sphere is pulled up just as hard as it was pushed down. Switch the sign and see.', hint: 'Which way is the lower sphere pulled now? Does the size of *kq*_{1}*q*_{2}/*r*^{2} change?' },
        { id: 'A6', kind: 'choice', q: 'Sphere 1 has three times as much charge as sphere 2. The force on sphere 1 is', options: ['three times the force on sphere 2', 'one third of the force on sphere 2', 'the same size as the force on sphere 2', 'nine times the force on sphere 2'], answer: 2, why: 'The two forces are a pair of Newton’s third law. They are equal and opposite.', hint: 'Both charges appear in the same formula. Think of Newton’s third law.' }
      ],
      bench: {
        controls: [
          { k: 'r', name: 'Distance *r*', u: 'cm', min: 8, max: 30, step: .5, dec: 1, def: 15 },
          { k: 'neg', type: 'choice', name: 'Sign of *q*_{2}', def: 'p', options: [['p', 'Positive'], ['n', 'Negative']] }
        ],
        meters: [{ k: 'F', name: 'Force on the balance *F*', u: 'mN', dec: 3 }, { k: 'r', name: 'Distance *r*', u: 'm', dec: 3 }, { k: 'q1', name: 'Charge *q*_{1}', u: 'nC', dec: 1 }, { k: 'q2', name: 'Charge *q*_{2}', u: 'nC', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Force and charge',
      intro: 'The lower sphere now carries an unknown charge. The distance stays at 0.100 m, and you change the charge on the upper sphere.',
      steps: [
        'Leave the <b>distance</b> at 10.0 cm.',
        'Set the <b>charge</b> *q*_{2} to the first value in the table and record the force *F*. Repeat for every charge.'
      ],
      table: {
        caption: 'Distance 0.100 m', rows: [5, 10, 15, 20, 25, 30].map(q => ({ q })), again: 'Check that *q*_{2} matches the row and that the distance is 10.0 cm.',
        cols: [
          { k: 'q', h: '*q*_{2}', p: 'charge q2', u: 'nC', kind: 'given', dec: 1 },
          { k: 'F', h: '*F*', p: 'force F', u: 'mN', kind: 'read', measure: (r, c, rnd) => scale(push(c.eq.qx, r.q, R0), rnd), rel: .015, abs: .006, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 'q', y: 'F', fit: 'line', slopeUnit: 'mN/nC', hint: 'Plot *F* (vertical) against *q*_{2} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'mN/nC', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'q', 'F'), rel: .015, hint: 'Read the slope under your graph. *F* should be on the vertical axis and *q*_{2} on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'N/C', q: 'Force per charge is the electric field *E* of the lower sphere at this distance. What is it in N/C?', expect: c => { const s = c.slope('B', 'q', 'F'); return s ? s * 1e6 : null; }, rel: .015, hint: '1 mN/nC = 10^{−3} N ÷ 10^{−9} C = 10^{6} N/C.' },
        { id: 'B3', kind: 'num', u: 'nC', q: 'For a point charge *E* = *kq*_{1}/*r*^{2}. How large is the unknown charge *q*_{1}?', expect: c => { const s = c.slope('B', 'q', 'F'); return s ? s * 1e6 * R0 * R0 / K * 1e9 : null; }, rel: .015, hint: '*q*_{1} = *Er*^{2} ÷ *k*, with *r* = 0.100 m. The answer comes out in coulombs. Multiply by 10^{9} to get nC.' },
        { id: 'B4', kind: 'predict', u: 'mN', q: 'Use your *q*_{1} to predict the force when *q*_{2} = 20 nC and the distance is 0.150 m. Then test it.', expect: c => { const s = c.slope('B', 'q', 'F'); return s ? s * 20 * (R0 / .15) ** 2 : null; }, rel: .02, abs: .001, truth: c => push(c.eq.qx, 20, .15), mrel: .02, mabs: .006, hint: '*F* = *kq*_{1}*q*_{2}/*r*^{2} with both charges in coulombs and *r* = 0.150 m. Multiply by 1000 to get mN.', again: 'That is not the force for 20 nC at 15.0 cm. Check both settings.' },
        { id: 'B5', kind: 'num', u: 'electrons', q: 'The unknown charge is positive because electrons were taken off the sphere. How many? One electron carries 1.60 × 10^{−19} C.', expect: c => { const q = c.ans('B3'); return q ? q * 1e-9 / E0 : null; }, rel: .02, wait: 'Answer question 3 first.', hint: 'Divide the charge in coulombs by 1.60 × 10^{−19} C. The number is around 10^{11}.' },
        { id: 'B6', kind: 'choice', q: 'Both charges are doubled and the distance is doubled too. The force', options: ['stays the same', 'becomes twice as large', 'becomes four times as large', 'becomes half as large'], answer: 0, why: 'The product of the charges is four times as large, and so is *r*^{2}.', hint: 'By what factor does *q*_{1}*q*_{2} change? By what factor does *r*^{2} change?' }
      ],
      bench: {
        controls: [
          { k: 'q', name: 'Charge *q*_{2}', u: 'nC', min: 0, max: 30, step: 1, dec: 0, def: 5 },
          { k: 'r', name: 'Distance *r*', u: 'cm', min: 8, max: 30, step: .5, dec: 1, def: 10 }
        ],
        meters: [{ k: 'F', name: 'Force on the balance *F*', u: 'mN', dec: 3 }, { k: 'q2', name: 'Charge *q*_{2}', u: 'nC', dec: 1 }, { k: 'r', name: 'Distance *r*', u: 'm', dec: 3 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'How does the electric force depend on the distance and on the charges? Give the evidence from both graphs, and your value of *k* with its unit.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'State the unknown charge with its unit. Was your prediction good? Give the percent difference.', rows: 3 },
      { id: 'C3', kind: 'text', q: 'Compare Coulomb’s law with Newton’s law of gravity. Name one thing that is the same and one thing that is different.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, P = 9.2, CX = 508, Y1 = 366, PAN = 398, BASE = 480, RED = ['#f3a090', '#c8402f', '#7e2115'], BLU = ['#9cc4f2', '#1f5fae', '#123a6e'], SR = 9.2;   /* units per cm, middle, lower sphere */
      let r = 15, f = 0, seen = { A: [], B: [] };
      const A = () => b.pid === 'A', q1 = () => A() ? b.eq.q1 : b.eq.qx, q2 = () => A() ? (b.v.neg === 'n' ? -1 : 1) * b.eq.q2 : b.v.q, truth = d => push(q1(), q2(), d / 100);
      const show = () => { b.read('F', f); b.read('r', b.v.r / 100); b.read('q2', q2()); if (A()) b.read('q1', b.eq.q1); };
      const mark = () => { const s = seen[b.pid], x = A() ? b.v.r : b.v.q; if (!A() && b.v.r !== 10) return; if (A() && q2() < 0) return; const i = s.findIndex(p => p[0] === x); if (i < 0) s.push([x, f]); else s[i][1] = f; };
      const take = () => { f = scale(truth(b.v.r), b.rnd); if (Math.abs(f) < .0005) f = 0; };
      return {
        part() { r = b.v.r; take(); mark(); show(); },
        change(k) { take(); b.logRun(); b.read('F', null, '…'); b.read('r', b.v.r / 100); b.read('q2', q2()); b.run(); },
        pose() { r = 9; },
        update(dt) { r += Math.max(-26 * dt, Math.min(26 * dt, b.v.r - r)); if (Math.abs(r - b.v.r) < .01) { r = b.v.r; mark(); show(); b.say('Force ' + f.toFixed(3) + ' millinewtons'); return false; } return true; },
        handles() { const y = Y1 - b.v.r * P; let g = 0; return [{ x: CX, y, r: 34, down: (_, q) => { g = q - y; }, move: (_, q) => b.set('r', (Y1 - q + g) / P) }]; },
        draw(c) {
          D.room(c, BASE); const y2 = Y1 - r * P, a = q1(), z = q2(), now = truth(r);
          const ball = (x, y, q, hide) => { const col = q < 0 ? BLU : q > 0 ? RED : ['#ffffff', '#c3cdd2', '#7e8a91']; if (q) D.dot(c, x, y, 24, D.rad(c, x, y, 6, x, y, 24, [q < 0 ? 'rgba(31,95,174,.36)' : 'rgba(200,64,47,.34)', 'rgba(200,64,47,0)'])); D.dot(c, x, y, SR + 1.4, D.rad(c, x - 3, y - 4, 1, x, y, SR + 1.4, col), col[2], 1); };
          /* stand with the upper sphere, balance with the lower one */
          D.stand(c, 712, 14, BASE + 1, 128); D.clamp(c, 712, y2, -(712 - CX - 68)); D.box(c, CX + 8, y2 - 3.5, 62, 7, 3, D.lin(c, 0, y2 - 4, 0, y2 + 4, ['#f6e8cc', '#d9bd86', '#a8854a']), '#7c5f2e', .9);
          D.balance(c, b, CX, PAN, 236, 64, (b.running ? '…' : PL.fixed(f, 3) + ' mN')); D.box(c, CX - 3.5, Y1 + 8, 7, PAN - Y1 - 8, 2, D.lin(c, CX - 4, 0, CX + 4, 0, ['#f6e8cc', '#d9bd86', '#a8854a']), '#7c5f2e', .9);
          D.ruler(c, b, { x: 340, y: Y1, per: P, from: 0, to: 33, w: 22, every: 5, up: true }); if (!b.thumb) D.text(c, b, 'cm', 336, Y1 - 33 * P - 16, { size: 11, align: 'right', color: D.C.soft });
          c.save(); c.setLineDash([5, 5]); D.seg(c, 363, Y1, CX - 14, Y1, 'rgba(93,110,118,.8)', 1.2); D.seg(c, 363, y2, CX - 14, y2, 'rgba(200,64,47,.85)', 1.5); c.restore();
          ball(CX, Y1, a); ball(CX, y2, z);
          if (b.thumb) return;
          D.text(c, b, 'q_2', CX + 26, y2 - 22, { size: 15, weight: 700, color: z < 0 ? BLU[1] : z ? RED[1] : D.C.soft, halo: '#f1f5f5' }); D.text(c, b, 'q_1', CX + 30, Y1 + 2, { size: 15, weight: 700, color: RED[1], halo: '#f1f5f5' });
          D.arrow(c, b, CX - 60, (Y1 + y2) / 2, CX - 60, y2 + 2, '#17645a', { lw: 1.8, head: 8 }); D.arrow(c, b, CX - 60, (Y1 + y2) / 2, CX - 60, Y1 - 2, '#17645a', { lw: 1.8, head: 8 }); D.text(c, b, 'r', CX - 74, (Y1 + y2) / 2, { size: 17, weight: 700, style: 'italic', font: 'Georgia,serif', color: '#17645a', halo: '#f1f5f5' });
          /* the pair of forces */
          D.card(c, b, 16, 58, 262, 372, 'Forces on the spheres'); const ox = 147, up = 196, dn = 310, L = Math.min(84, Math.abs(now) * 96), s = now < 0 ? -1 : 1; D.seg(c, ox, up + 14, ox, dn - 14, 'rgba(93,110,118,.4)', 1.2);
          ball(ox, up, z); ball(ox, dn, a); if (L > 1.5) { D.arrow(c, b, ox, up - s * 12, ox, up - s * (12 + L), D.C.force, { head: 13 }); D.arrow(c, b, ox, dn + s * 12, ox, dn + s * (12 + L), D.C.force, { head: 13 }); } D.text(c, b, 'q_2', ox - 32, up, { size: 15, weight: 700, color: z < 0 ? BLU[1] : z ? RED[1] : D.C.soft }); D.text(c, b, 'q_1', ox - 32, dn, { size: 15, weight: 700, color: RED[1] });
          D.text(c, b, !z ? 'No charge, no force' : now < 0 ? 'Equal and opposite: attraction' : 'Equal and opposite: repulsion', ox, 412, { size: 12.5, weight: 500, color: D.C.soft, max: 240, least: .5 });
          /* readings so far */
          D.screen(c, b, 754, 58, 234, 372, 'Your readings'); const pts = seen[b.pid].slice().sort((p, q) => p[0] - q[0]), o = A() ? { t: 30, xstep: 10, hi: 1.2, step: .2, xlab: 'r (cm)' } : { t: 30, xstep: 10, hi: .8, step: .2, xlab: 'q_2 (nC)' }; const g = Object.assign({ x: 802, y: 106, w: 166, h: b.k < .5 ? 226 : 252, lo: 0, dec: 1, below: true, ylab: 'F (mN)', traces: [] }, o); D.plot(c, b, g);
          pts.forEach(p => { if (p[1] <= g.hi * 1.02) D.dot(c, g.x + g.w * p[0] / g.t, g.y + g.h * (1 - p[1] / g.hi), Math.max(4.6, 2.2 / b.k), D.C.amber, '#0d1a1c', 1.2); });
        }
      };
    }
  });
})(globalThis.PL);
