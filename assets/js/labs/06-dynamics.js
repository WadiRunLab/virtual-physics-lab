/* Lab 6. A cart pulled along a track by a hanging mass. */
(function (PL) {
  'use strict';
  const G = PL.g, F = PL.frac, DIST = .8, MB = .05;
  const accel = (mh, M, eq) => (mh * G - eq.f) / M;
  const time = (mh, M, eq, rnd) => PL.noisy(Math.sqrt(2 * DIST / accel(mh, M, eq)), .003, .002, rnd);
  const mean = r => r.t1 != null && r.t2 != null ? (r.t1 + r.t2) / 2 : null;

  PL.define({
    n: 6, id: 'newton-dynamic', title: 'Newton’s second law: dynamics',
    find: 'Pull a cart with a hanging mass and see how its acceleration depends on force and on mass.',
    stage: 'A cart on a track pulled by a string that runs over a pulley to a falling mass, with a photogate and a velocity screen',
    goal: 'Measure how the acceleration of a system depends on the net force and on its mass, and use the slope of each graph to test *F*_{net} = *Ma*.',
    background: `<p>A hanging mass *m*_{h} pulls a cart along a track. The string makes the cart and the hanging mass move together, so the mass being accelerated is the <b>total</b> mass *M* of everything that moves. The pull is the weight of the hanging mass, *F* = *m*_{h}*g*, and a small friction force *f* acts against the motion:</p>
      <div class="eq">*F* − *f* = *M* *a* <small>or</small> &nbsp; *F* = *M* *a* + *f*</div>
      <p>So a graph of *F* against *a* should be a straight line with slope *M* and intercept *f*.</p>
      <p>The system starts from rest, so timing it over a distance *d* gives its acceleration:</p>
      <div class="eq">*d* = ${F('1', '2')} *a* *t*^{2} <small>so</small> &nbsp; *a* = ${F('2*d*', '*t*^{2}')}</div>`,
    equipmentList: ['Track with a cart, a string and a pulley', 'Hanger with small 10 g masses. The ones not on the hanger ride on the cart', 'Photogate 80.0 cm from the starting point. The timer starts when the cart is released', 'Steel bars to load the cart, and a balance'],
    equipment: pick => ({ M: pick(.5, .62, .01), f: pick(.02, .045, .005) }),
    model: { accel, time },
    thumb: [262, 6, 600],

    parts: [{
      id: 'A', name: 'Change the force',
      intro: 'You move small masses from the cart to the hanger. That changes the pull, but the total moving mass *M* stays the same.',
      steps: [
        'Set the <b>hanging mass</b> to 10 g and press <b>Release cart</b>. The timer stops when the cart has moved *d* = 0.800 m.',
        'Record the time as *t*_{1}. Release again for *t*_{2}.',
        'Repeat for every hanging mass in the table.',
        'Calculate the pull *F* = *m*_{h}*g*, the average time, and the acceleration *a* = 2*d*/*t*_{av}^{2}.'
      ],
      table: {
        caption: 'Total mass constant, d = 0.800 m', rows: [.01, .02, .03, .04, .05, .06].map(m => ({ m })),
        again: 'Check that the hanging mass matches the row.',
        cols: [
          { k: 'm', h: '*m*_{h}', p: 'hanging mass', u: 'kg', kind: 'given', dec: 3 },
          { k: 't1', h: '*t*_{1}', u: 's', kind: 'read', measure: (r, c, rnd) => time(r.m, c.eq.M, c.eq, rnd), rel: .05, dec: 3 },
          { k: 't2', h: '*t*_{2}', u: 's', kind: 'read', measure: (r, c, rnd) => time(r.m, c.eq.M, c.eq, rnd), rel: .05, dec: 3 },
          { k: 'tav', h: '*t*_{av}', p: 'average t', u: 's', kind: 'calc', calc: mean, rel: .01, dec: 3 },
          { k: 'a', h: '*a*', u: 'm/s^{2}', kind: 'calc', calc: r => { const t = r.tav != null ? r.tav : mean(r); return t ? 2 * DIST / (t * t) : null; }, dec: 3 },
          { k: 'F', h: '*F*', u: 'N', kind: 'calc', calc: r => r.m * G, rel: .015, dec: 3 }
        ]
      },
      graphs: [{ id: 'A1', x: 'a', y: 'F', fit: 'line', slopeUnit: 'kg', hint: 'Plot *F* (vertical) against *a* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'kg', q: 'What is the slope of your graph? Its unit, N ÷ m/s^{2}, is the same as the kilogram.', expect: c => c.slope('A', 'a', 'F'), hint: 'Read the slope under your graph. *F* should be on the vertical axis and *a* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: '%', q: 'The slope should be the total moving mass. Press <b>Weigh everything that moves</b>. What is the percent difference between your slope and the balance?', expect: c => { const m = c.ans('A1'); return m ? PL.percentDiff(m, c.eq.M) : null; }, abs: .3, rel: .1, wait: 'Answer question 1 first.', hint: 'Percent difference = |slope − balance| ÷ balance × 100.' },
        { id: 'A3', kind: 'num', u: 'N', q: 'What is the intercept of your line?', expect: c => { const f = c.fit('A', 'a', 'F'); return f ? f.b : null; }, abs: .003, rel: .05, hint: 'Read the intercept under your graph. Choose <b>Straight line</b>, not the line through (0, 0).' },
        { id: 'A4', kind: 'choice', q: 'What does the intercept tell you?', options: ['The weight of the cart', 'The friction force, which the pull must overcome before the cart accelerates', 'That something went wrong, because the line has to pass through zero', 'The acceleration of the cart at the start'], answer: 1, why: 'When *a* = 0 the equation *F* = *Ma* + *f* leaves *F* = *f*.', hint: 'Put *a* = 0 in *F* = *Ma* + *f*. What is left?' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Release cart', primary: true },
          { k: 'weigh', type: 'button', name: 'Weigh everything that moves' },
          { k: 'vec', type: 'toggle', name: 'Show forces', def: true },
          { k: 'm', name: 'Hanging mass', u: 'g', min: 10, max: 60, step: 10, dec: 0, def: 30 }
        ],
        meters: [{ k: 'timer', name: 'Timer', u: 's', dec: 3, idle: '0.000' }, { k: 'm', name: 'Hanging mass', u: 'kg', dec: 3 }, { k: 'M', name: 'Balance', u: 'kg', dec: 3, idle: 'not used' }]
      }
    }, {
      id: 'B', name: 'Change the mass',
      intro: 'Now the hanging mass stays at 50 g, so the pull is always 0.490 N. You load the cart with steel bars.',
      steps: [
        'Press <b>Weigh everything that moves</b> with no mass added, and record the reading as *M*_{0}.',
        'Set the <b>added mass</b>, release the cart twice and record both times. Repeat for every row.',
        'Calculate the total mass *M* = *M*_{0} + added mass, the acceleration *a* = 2*d*/*t*_{av}^{2}, and 1/*M*.'
      ],
      setup: [{ k: 'M0', name: '*M*_{0}', u: 'kg', measure: c => c.eq.M, rel: .004, hint: 'Take the added mass off, press <b>Weigh everything that moves</b>, and copy the reading.' }],
      table: {
        caption: 'Hanging mass 0.050 kg, d = 0.800 m', rows: [0, .1, .2, .3, .4, .5].map(add => ({ add })),
        again: 'Check that the added mass matches the row.',
        cols: [
          { k: 'add', h: 'Added', p: 'added mass', u: 'kg', kind: 'given', dec: 3 },
          { k: 't1', h: '*t*_{1}', u: 's', kind: 'read', measure: (r, c, rnd) => time(MB, c.eq.M + r.add, c.eq, rnd), rel: .05, dec: 3 },
          { k: 't2', h: '*t*_{2}', u: 's', kind: 'read', measure: (r, c, rnd) => time(MB, c.eq.M + r.add, c.eq, rnd), rel: .05, dec: 3 },
          { k: 'a', h: '*a*', u: 'm/s^{2}', kind: 'calc', calc: r => { const t = mean(r); return t ? 2 * DIST / (t * t) : null; }, dec: 3 },
          { k: 'M', h: '*M*', u: 'kg', kind: 'calc', calc: (r, c) => { const m = c.setup('B', 'M0'); return m != null ? m + r.add : null; }, rel: .01, dec: 3 },
          { k: 'inv', h: '1/*M*', u: '1/kg', kind: 'calc', calc: (r, c) => { const m = r.M != null ? r.M : c.setup('B', 'M0') != null ? c.setup('B', 'M0') + r.add : null; return m ? 1 / m : null; }, rel: .015, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 'inv', y: 'a', fit: 'line', slopeUnit: 'N', hint: 'Plot *a* (vertical) against 1/*M* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'N', q: 'What is the slope of your graph? Its unit, m/s^{2} ÷ 1/kg, is the newton.', expect: c => c.slope('B', 'inv', 'a'), hint: 'Read the slope under your graph. *a* should be on the vertical axis and 1/*M* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'N', q: 'Because *a* = *F*_{net} × 1/*M*, the slope is the net force. Work out *F*_{net} another way: take the pull, 0.490 N, and subtract the friction you found in Part A.', expect: c => { const f = c.ans('A3'); return f != null ? .49 - f : null; }, rel: .01, abs: .002, wait: 'You need the intercept from Part A, question 3.', hint: 'Subtract the intercept of your Part A graph from 0.490 N.' },
        { id: 'B3', kind: 'num', u: '%', q: 'What is the percent difference between these two values of the net force?', expect: c => { const a = c.ans('B1'), n = c.ans('B2'); return a && n ? PL.percentDiff(a, n) : null; }, abs: .3, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |slope − *F*_{net} from question 2| ÷ *F*_{net} from question 2 × 100.' },
        { id: 'B4', kind: 'predict', u: 's', q: 'Predict the time the cart takes with 0.250 kg added. Use your slope to get the acceleration, then *t* = √(2*d*/*a*). Then test it.', expect: c => { const s = c.slope('B', 'inv', 'a'), m = c.setup('B', 'M0'); return s > 0 && m ? Math.sqrt(2 * DIST * (m + .25) / s) : null; }, truth: c => time(MB, c.eq.M + .25, c.eq, null), hint: 'First *M* = *M*_{0} + 0.250 kg. Then *a* = slope ÷ *M*, and *t* = √(1.600 ÷ *a*).', again: 'That time does not fit 0.250 kg of added mass. Check the setting and release again.' },
        { id: 'B5', kind: 'choice', q: 'The net force on a system is doubled, and so is its mass. Its acceleration', options: ['doubles', 'becomes four times as large', 'is cut in half', 'stays the same'], answer: 3, why: '*a* = *F*_{net}/*M*, and both are multiplied by 2.', hint: 'Write *a* = *F*_{net}/*M* and multiply the top and the bottom by 2.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Release cart', primary: true },
          { k: 'weigh', type: 'button', name: 'Weigh everything that moves' },
          { k: 'vec', type: 'toggle', name: 'Show forces', def: true },
          { k: 'add', name: 'Added mass', u: 'g', min: 0, max: 500, step: 50, dec: 0, def: 0 }
        ],
        meters: [{ k: 'timer', name: 'Timer', u: 's', dec: 3, idle: '0.000' }, { k: 'add', name: 'Added mass', u: 'kg', dec: 3 }, { k: 'M', name: 'Balance', u: 'kg', dec: 3, idle: 'not used' }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'How does acceleration depend on the net force, and how does it depend on the mass? Support each statement with one of your graphs and its slope.', rows: 5 },
      { id: 'C2', kind: 'text', q: 'The string breaks while the cart is halfway along the track. Ignoring friction, describe how the cart moves after that, and why.', rows: 3 },
      { id: 'C3', kind: 'text', q: 'Name one source of uncertainty in this experiment and say how you could reduce it.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, per = 3.6, X0 = 44, YS = 122, TOP = 174, EDGE = 776, S0 = 40, GATE = 120, HALF = 88 / per / 2, FALL = 84;
      let s = S0, t = 0, a = 0, tm = 0, v = 0, phase = 'ready', trace = [], bal = null;
      const mh = () => b.pid === 'A' ? b.v.m / 1000 : MB, M = () => b.eq.M + (b.pid === 'B' ? b.v.add / 1000 : 0);
      const ready = () => { s = S0; t = 0; v = 0; phase = 'ready'; trace = []; b.read('timer', null); b.read('m', mh()); b.read('add', b.pid === 'B' ? b.v.add / 1000 : null); b.read('M', bal); };
      return {
        part() { bal = null; ready(); },
        change(k) { if (k === 'vec') return; b.stop(); bal = null; ready(); },
        pose() { b.v.m = 40; s = 74; phase = 'go'; },
        press(k) {
          if (k === 'weigh') { b.stop(); ready(); bal = M(); b.read('M', bal); b.say('Balance ' + bal.toFixed(3) + ' kilograms'); b.draw(); return; }
          ready(); b.logRun(); tm = time(mh(), M(), b.eq, b.rnd); a = 2 * DIST / (tm * tm); phase = 'go'; b.run();
        },
        update(dt) {
          t += dt;
          if (phase === 'go' || phase === 'passed') {
            s = S0 + 50 * a * t * t; v = a * t;
            if (phase === 'go') { if (s >= GATE) { phase = 'passed'; b.read('timer', tm); b.say('Timer ' + tm.toFixed(3) + ' seconds'); } else b.read('timer', t); }
            if (s >= S0 + FALL) phase = 'coast';
          } else s += 100 * v * dt;
          if (t < 6) trace.push([t, v]);
          if (s >= 200 - HALF) { s = 200 - HALF; return false; }
          return true;
        },
        draw(c) {
          const x = X0 + s * per, gx = X0 + GATE * per, px = 806, r = 16, py = YS - 20 + r, drop = Math.min(FALL, s - S0) * per, hy = 128 + drop;
          D.desk(c, TOP, EDGE);
          D.foot(c, X0 + 30, YS + 28, TOP - YS - 27); D.foot(c, X0 + 690, YS + 28, TOP - YS - 27);
          D.photogateBack(c, { x: gx, surface: YS, base: TOP + 1 });
          /* pulley arm */
          D.box(c, X0 + 720, YS + 6, px - X0 - 720 + 4, 9, 2, D.lin(c, 0, YS + 6, 0, YS + 15, D.C.steel), '#48545b', .9);
          c.save(); c.translate(X0, YS); D.track(c, b, { len: 200 * per, zero: 0, per, from: 0, to: 200, every: 20 }); D.seg(c, S0 * per, -3, S0 * per, 27, '#17645a', 2.4); c.restore();
          /* string */
          const slack = phase === 'coast';
          if (!slack) D.seg(c, x + 44, YS - 20, px, YS - 20, '#39474f', 1.6);
          D.seg(c, px + r, py, px + r, hy, '#39474f', 1.6);
          D.pulley(c, px, py, r, (s - S0) * per / r);
          D.shadow(c, px + r, 486, 40, 5, .25);
          D.box(c, px + r - 34, 474, 68, 11, 4, D.lin(c, 0, 474, 0, 485, ['#7d95b8', '#506a90']), '#3a4d6d', 1);
          D.hanger(c, b, { x: px + r, y: hy, grams: mh() * 1000, h: 4 + mh() * 1000 * .42, rod: 38, w: 30 });
          D.cart(c, b, { x, y: YS, color: 'red', flag: true, roll: s * per, small: b.pid === 'A' ? 6 - Math.round(mh() * 100) : 1, bars: b.pid === 'B' ? b.v.add / 100 : 0 });
          D.photogateFront(c, b, { x: gx, surface: YS, blocked: Math.abs(x - gx) < 7 });
          D.tag(c, b, Math.round(mh() * 1000) + ' g', px + r + 24, Math.min(462, hy + 34), { align: 'left' });
          if (b.thumb) return;
          const dy = TOP - 11; D.seg(c, X0 + S0 * per, YS + 27, X0 + S0 * per, dy + 6, '#17645a', 1.4); D.seg(c, gx, YS + 31, gx, dy + 6, '#c8402f', 1.4);
          D.arrow(c, b, X0 + (S0 + GATE) / 2 * per, dy, gx, dy, D.C.ink, { lw: 1.6, head: 9, halo: false }); D.arrow(c, b, X0 + (S0 + GATE) / 2 * per, dy, X0 + S0 * per, dy, D.C.ink, { lw: 1.6, head: 9, halo: false });
          D.tag(c, b, 'd = 80.0 cm', X0 + (S0 + GATE) / 2 * per, dy, { size: 11.5 });
          D.screen(c, b, 34, 208, 356, 264, 'Motion sensor');
          D.plot(c, b, { x: 88, y: 258, w: 280, h: 172, t: 5, xstep: 1, lo: 0, hi: 1.5, step: .5, ylab: 'v (m/s)', xlab: 't (s)', traces: [{ pts: trace, col: D.C.amber }] });
          /* forces along the motion */
          D.card(c, b, 410, 208, 340, 264, 'Forces along the motion');
          const moving = phase === 'go' || phase === 'passed', k = 120, mg = mh() * G, T = phase === 'coast' ? 0 : moving ? mh() * (G - a) : mg, m0 = 336;
          D.box(c, 506, 318, 84, 34, 6, D.lin(c, 0, 318, 0, 352, D.C.red), '#8f281c', 1); D.text(c, b, 'cart', 548, 335, { size: 12.5, color: '#fff' });
          D.box(c, 690, m0 - 13, 32, 26, 3, D.lin(c, 690, 0, 722, 0, ['#a67b27', '#f4dc97', '#8a6420']), '#6b4d15', 1);
          if (b.v.vec) {
            if (T * k > 4) { D.arrow(c, b, 590, 335, 590 + T * k, 335, D.C.force, { label: 'T' }); D.arrow(c, b, 706, m0 - 13, 706, m0 - 13 - T * k, D.C.force, { label: 'T' }); }
            else D.arrow(c, b, 706, m0 - 13, 706, m0 - 13 - mg * k, '#1f5fae', { label: 'pad' });
            D.arrow(c, b, 706, m0 + 13, 706, m0 + 13 + mg * k, D.C.accel, { label: 'mg' });
            if (phase === 'ready') D.arrow(c, b, 506, 335, 506 - T * k, 335, '#1f5fae', { label: 'hand', at: .5, off: 17 });
            else D.arrow(c, b, 506, 335, 506 - Math.max(13, b.eq.f * k * 1.6), 335, '#1f5fae', { label: 'f', head: 10 });
          }
          D.text(c, b, phase === 'ready' ? 'Held at rest: the forces balance.' : phase === 'coast' ? 'The mass has landed and the string is slack.' : 'T is a little less than mg, so the mass speeds up.', 580, 456, { size: 12.5, color: D.C.soft, weight: 500, max: 324, least: .55 });
        }
      };
    }
  });
})(globalThis.PL);
