/* Lab 2. A cart on a track: constant velocity, then constant acceleration. */
(function (PL) {
  'use strict';
  const G = PL.g, RAD = Math.PI / 180, F = PL.frac, X0 = 20;
  const accel = tilt => G * Math.sin(tilt * RAD);
  /* Time from the start line to the photogate. */
  const time = (pid, x, tilt, eq, rnd) => {
    const d = (x - X0) / 100;
    return pid === 'A' ? PL.noisy(d / eq.v0, .004, .001, rnd) : PL.noisy(Math.sqrt(2 * d / accel(tilt)), .004, .002, rnd);
  };

  PL.define({
    n: 2, id: 'motion-1d', title: 'Motion in one dimension',
    find: 'Time a cart along a track, find its velocity and acceleration from graphs, and measure *g*.',
    stage: 'A cart on a track with a centimeter scale, a movable photogate and a motion sensor screen',
    goal: 'Measure how a cart moves at constant velocity and at constant acceleration, and get each one from the slope of a graph. Then use the acceleration to find *g*.',
    background: `<p>Displacement is the change in position, Δ*x* = *x* − *x*_{0}. How it grows with time tells you what kind of motion you have.</p>
      <div class="eq">Δ*x* = *v* *t* <small>constant velocity</small></div>
      <p>A graph of Δ*x* against *t* is a straight line, and its slope is the velocity.</p>
      <div class="eq">Δ*x* = ${F('1', '2')} *a* *t*^{2} <small>constant acceleration, starting from rest</small></div>
      <p>Now Δ*x* against *t* is a curve, but Δ*x* against *t*^{2} is a straight line with slope *a*/2. On a track with no friction, tilted by an angle *θ*, the acceleration is <span style="white-space:nowrap">*a* = *g* sin *θ*.</span></p>`,
    equipmentList: ['Low-friction track with a centimeter scale, and a tilt screw at the left end', 'Cart with a flag. Its position is read at the white line on the flag', 'Photogate you can slide along the track, wired to a timer that reads to 0.001 s', 'Motion sensor that draws position and velocity against time'],
    equipment: pick => ({ v0: pick(.42, .66, .02) }),
    model: { time, accel },
    thumb: [372, 232, 420],

    parts: [{
      id: 'A', name: 'Constant velocity',
      intro: 'The track is level. A spring launcher gives the cart the same push every time.',
      steps: [
        'Set the <b>photogate position</b> to 40.0 cm. You can also drag the gate along the track.',
        'Press <b>Launch cart</b>. The timer starts when the flag passes the start line at *x*_{0} = 20.0 cm and stops at the photogate.',
        'Type the time in the table. Repeat for every position in the first column.',
        'For each row, calculate the displacement Δ*x* = *x* − *x*_{0} in meters.'
      ],
      table: {
        caption: 'Level track, x₀ = 20.0 cm', rows: [40, 60, 80, 100, 120, 140].map(x => ({ x })),
        cols: [
          { k: 'x', h: '*x*', u: 'cm', kind: 'given', dec: 1 },
          { k: 't', h: '*t*', u: 's', kind: 'read', measure: (r, c, rnd) => time('A', r.x, 0, c.eq, rnd), dec: 3 },
          { k: 'dx', h: 'Δ*x*', u: 'm', kind: 'calc', calc: r => (r.x - X0) / 100, rel: .01, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 't', y: 'dx', fit: 'line', slopeUnit: 'm/s', hint: 'Plot Δ*x* on the vertical axis against *t* on the horizontal axis, and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'm/s', q: 'What is the slope of your graph? This is the velocity of the cart.', expect: c => c.slope('A', 't', 'dx'), hint: 'Read the slope under your graph. Δ*x* should be on the vertical axis and *t* on the horizontal axis.' },
        { id: 'A2', kind: 'text', q: 'What intercept does your line have, and what should it be? Explain by saying where the cart was when the timer started.' },
        { id: 'A3', kind: 'predict', u: 's', q: 'Use your velocity to predict the time from the start line to a photogate at 130.0 cm. Then set the gate there, launch the cart and see.', expect: c => { const m = c.slope('A', 't', 'dx'); return m ? 1.1 / m : null; }, truth: c => 1.1 / c.eq.v0, hint: 'The displacement is 130.0 − 20.0 = 110.0 cm = 1.100 m. Divide it by your velocity.', again: 'That time does not fit a gate at 130.0 cm. Check the gate position and launch again.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch cart', primary: true },
          { k: 'gate', name: 'Photogate position', u: 'cm', min: 25, max: 145, step: 1, dec: 1, def: 80 }
        ],
        meters: [{ k: 'timer', name: 'Photogate timer', u: 's', dec: 3, idle: '0.000' }, { k: 'pos', name: 'Photogate position', u: 'cm', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Constant acceleration',
      intro: 'The track is tilted and the cart starts from rest at the start line, so it speeds up all the way down.',
      steps: [
        'Set the <b>track tilt</b> to 3.0° and leave it there.',
        'Set the <b>photogate position</b> to the first value in the table and press <b>Release cart</b>. The timer starts when the cart is released.',
        'Type the time as *t*_{1}. Release the cart again for *t*_{2}, then go on to the next position.',
        'Calculate the average time *t*_{av}, its square, and the displacement Δ*x*.'
      ],
      table: {
        caption: 'Track tilted 3.0°, starting from rest at x₀ = 20.0 cm', rows: [30, 40, 60, 80, 110, 140].map(x => ({ x })),
        again: 'Check that the tilt is 3.0° and the photogate matches the row.',
        cols: [
          { k: 'x', h: '*x*', u: 'cm', kind: 'given', dec: 1 },
          { k: 't1', h: '*t*_{1}', u: 's', kind: 'read', measure: (r, c, rnd) => time('B', r.x, 3, c.eq, rnd), dec: 3 },
          { k: 't2', h: '*t*_{2}', u: 's', kind: 'read', measure: (r, c, rnd) => time('B', r.x, 3, c.eq, rnd), dec: 3 },
          { k: 'tav', h: '*t*_{av}', p: 'average t', u: 's', kind: 'calc', calc: r => r.t1 != null && r.t2 != null ? (r.t1 + r.t2) / 2 : null, rel: .01, dec: 3 },
          { k: 'tsq', h: '*t*_{av}^{2}', p: 'average t, squared', u: 's^{2}', kind: 'calc', calc: r => r.tav != null ? r.tav * r.tav : r.t1 != null && r.t2 != null ? ((r.t1 + r.t2) / 2) ** 2 : null, dec: 3 },
          { k: 'dx', h: 'Δ*x*', u: 'm', kind: 'calc', calc: r => (r.x - X0) / 100, rel: .01, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'tsq', y: 'dx', fit: 'line', slopeUnit: 'm/s^{2}', hint: 'Plot Δ*x* (vertical) against *t*_{av}^{2} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'm/s^{2}', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'tsq', 'dx'), hint: 'Read the slope under your graph. Δ*x* should be on the vertical axis and *t*_{av}^{2} on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'm/s^{2}', q: 'Because Δ*x* = ½ *a* *t*^{2}, the slope equals *a*/2. What is the acceleration of the cart?', expect: c => { const m = c.slope('B', 'tsq', 'dx'); return m ? 2 * m : null; }, hint: 'Multiply your slope by 2.' },
        { id: 'B3', kind: 'num', u: 'm/s^{2}', q: 'Use *a* = *g* sin *θ* with *θ* = 3.0° to find *g*.', expect: c => { const m = c.slope('B', 'tsq', 'dx'); return m ? 2 * m / Math.sin(3 * RAD) : null; }, rel: .04, hint: 'Divide your acceleration by sin 3.0°, which is 0.0523. If you got something very different, check that your calculator is in degrees.' },
        { id: 'B4', kind: 'num', u: '%', q: 'What is the percent error of your *g* compared with 9.80 m/s^{2}?', expect: c => { const g = c.ans('B3'); return g ? PL.percentDiff(g, G) : null; }, abs: .3, rel: .06, wait: 'Answer question 3 first.', hint: 'Percent error = |your value − 9.80| ÷ 9.80 × 100.' },
        { id: 'B5', kind: 'text', q: 'Compare the motion sensor screen for a run in Part A and a run in Part B. How are the position and velocity graphs different, and what does that tell you about the two motions?', rows: 4 }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Release cart', primary: true },
          { k: 'tilt', name: 'Track tilt', u: '°', min: .5, max: 5, step: .5, dec: 1, def: 1 },
          { k: 'gate', name: 'Photogate position', u: 'cm', min: 25, max: 145, step: 1, dec: 1, def: 80 }
        ],
        meters: [{ k: 'timer', name: 'Photogate timer', u: 's', dec: 3, idle: '0.000' }, { k: 'pos', name: 'Photogate position', u: 'cm', dec: 1 }, { k: 'tilt', name: 'Track tilt', u: '°', dec: 1 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State your two results, the velocity from Part A and *g* from Part B, with units. Does your *g* agree with 9.80 m/s^{2}? Use your percent error to decide.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Name one source of uncertainty in this experiment. Would it push your *g* in one direction, or only make your readings scatter? Explain.', rows: 4 }
    ],

    sim(b) {
      const D = PL.draw, per = 5.4, xr = 932, ys = 352, HALF = 8.2;
      let s = 12, t = 0, clock = 0, phase = 'ready', tm = 0, speed = 0, a = 0, trace = [];
      const th = () => (b.pid === 'B' ? b.v.tilt : 0) * RAD;
      const P = v => [xr + (v - 160) * per * Math.cos(th()), ys + (v - 160) * per * Math.sin(th())];
      const ready = () => { s = b.pid === 'A' ? 12 : X0; t = clock = 0; phase = 'ready'; trace = []; b.read('timer', null); b.read('pos', b.v.gate); b.read('tilt', b.v.tilt); };
      return {
        part: ready,
        change() { b.stop(); ready(); },
        pose() { s = 82; b.v.gate = 104; trace = []; },
        press() {
          ready(); b.logRun();
          tm = time(b.pid, b.v.gate, b.v.tilt, b.eq, b.rnd);
          const d = (b.v.gate - X0) / 100;
          if (b.pid === 'A') { speed = d / tm; a = speed * speed / .12; phase = 'push'; } else { a = 2 * d / (tm * tm); speed = 0; phase = 'timing'; }
          b.run();
        },
        update(dt) {
          t += dt;
          if (phase === 'push') { s = 12 + 50 * a * t * t; if (s >= 18) { phase = 'coast'; t = 0; } return true; }
          if (phase === 'coast') { s = 18 + 100 * speed * t; if (s >= X0) { phase = 'timing'; t = (s - X0) / (100 * speed); } else return true; }
          s = b.pid === 'A' ? X0 + 100 * speed * t : X0 + 50 * a * t * t;
          const v = b.pid === 'A' ? speed : a * t;
          if (s < 160 - HALF) trace.push([t, s / 100, v]);
          if (phase === 'timing') { if (t >= tm) { phase = 'done'; b.read('timer', tm); b.say('Photogate timer ' + tm.toFixed(3) + ' seconds'); } else b.read('timer', t); }
          if (s >= 160 - HALF) { s = 160 - HALF; return false; }
          return true;
        },
        handles: () => { const [x, y] = P(b.v.gate); return [{ x, y: y - 74, r: 34, cursor: 'ew-resize', move: mx => b.set('gate', Math.round(160 + (mx - xr) / (per * Math.cos(th())))) }]; },
        draw(c) {
          const ang = th(), [x0, y0] = P(0), [gx, gy] = P(b.v.gate), [cx, cy] = P(s);
          D.room(c, 432);
          if (!b.thumb) {
            D.screen(c, b, 548, 16, 434, 198, 'Motion sensor');
            const T = b.pid === 'A' ? 3.5 : 4, vmax = b.pid === 'A' ? 1 : 1.6;
            D.plot(c, b, { x: 594, y: 62, w: 158, h: 114, t: T, xstep: 1, lo: 0, hi: 1.6, step: .4, ylab: 'x (m)', xlab: 't (s)', traces: [{ pts: trace.map(p => [p[0], p[1]]), col: D.C.mint }] });
            D.plot(c, b, { x: 806, y: 62, w: 158, h: 114, t: T, xstep: 1, lo: 0, hi: vmax, step: vmax / 4, dec: b.pid === 'A' ? 2 : 1, ylab: 'v (m/s)', xlab: 't (s)', traces: [{ pts: trace.map(p => [p[0], p[2]]), col: D.C.amber }] });
          }
          /* feet and tilt */
          const [f1, g1] = P(7), [f2, g2] = P(153);
          D.shadow(c, 500, 434, 440, 9, .5);
          D.foot(c, f1, g1 + 28, 433 - g1 - 28); D.foot(c, f2, g2 + 28, 433 - g2 - 28);
          if (b.pid === 'B' && !b.thumb) {
            const yb = ys + D.TRACK;
            c.save(); c.setLineDash([6, 5]); D.seg(c, 96, yb + 1, xr, yb + 1, 'rgba(38,52,59,.5)', 1.2); c.restore();
            c.strokeStyle = D.C.ink; c.lineWidth = 1.4; c.beginPath(); c.arc(xr, yb, 560, Math.PI, Math.PI + ang); c.stroke();
            D.tag(c, b, 'tilt ' + PL.fixed(b.v.tilt, 1) + '°', xr - 560, yb + 17);
          }
          D.photogateBack(c, { x: gx, surface: gy, base: 433 });
          c.save(); c.translate(x0, y0); c.rotate(ang); D.track(c, b, { len: 160 * per, zero: 0, per, from: 0, to: 160 });
          /* start line */
          D.seg(c, X0 * per, -3, X0 * per, 27, '#17645a', 2.4);
          if (b.pid === 'A') { const reach = Math.min(s, 18) - HALF; D.box(c, 2, -32, 16, 32, 2, D.lin(c, 0, -32, 0, 0, ['#5a666e', '#2a3338']), '#171e22', .9); if (reach * per > 24) D.spring(c, 19, -19, Math.max(24, reach * per - 3), -19, { coils: 5, amp: 6, lw: 1.8, lead: 2 }); }
          else { D.box(c, (X0 - HALF) * per - 25, -33, 20, 33, 2.5, D.lin(c, 0, -33, 0, 0, ['#5a666e', '#2a3338']), '#171e22', .9); D.box(c, (X0 - HALF) * per - 6, -25, 4, 13, 1, '#b9c4c9', '#4e5a61', .7); }
          c.restore();
          if (!b.thumb) { const [lx, ly] = P(X0); D.tag(c, b, 'start line 20.0 cm', lx, ly + 48, { fill: '#e6f1ee', stroke: '#17645a' }); }
          D.cart(c, b, { x: cx, y: cy, ang, color: 'red', flag: true, roll: s * per });
          D.photogateFront(c, b, { x: gx, surface: gy, blocked: Math.abs(cx - gx) < 7 });
          D.tag(c, b, PL.fixed(b.v.gate, 1) + ' cm', gx, gy - 119);
        }
      };
    }
  });
})(globalThis.PL);
