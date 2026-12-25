/* Lab 8. Two carts collide on a level track: magnets make them bounce, hook-and-loop pads make them stick. */
(function (PL) {
  'use strict';
  const F = PL.frac, E = .98;
  const RUNS = { A: [[.5, .5, .6, 0], [1, .5, .5, 0], [.5, 1, .8, 0], [.5, .5, .5, -.3], [1, .5, .7, -.1]], B: [[.5, .5, .6, 0], [1, .5, .6, 0], [.5, 1, .8, 0], [.5, .5, .6, -.4], [1, .5, .4, .2], [.5, 0, .7, 0]] };
  const after = (m1, m2, u1, u2, e) => { const V = (m1 * u1 + m2 * u2) / (m1 + m2), d = e * (u1 - u2) / (m1 + m2); return [V - m2 * d, V + m1 * d]; };
  /* One run at this station: masses, then velocities before and after. */
  const run = (pid, i, eq) => { const [m1, m, a, z] = RUNS[pid][i], m2 = m || eq.mx, u1 = a * eq.s, u2 = z * eq.s; return [m1, m2, u1, u2, ...after(m1, m2, u1, u2, pid === 'A' ? E : 0)]; };
  const sense = (v, rnd) => v ? PL.noisy(v, .003, .001, rnd) : 0;
  const see = (pid, k) => (r, c, rnd) => sense(run(pid, r.i, c.eq)[k], rnd);
  const v = (k, name, pid, i) => ({ k, h: name, p: { v1i: 'v₁ before', v2i: 'v₂ before', v1f: 'v₁ after', v2f: 'v₂ after', vf: 'v after' }[k], u: 'm/s', kind: 'read', neg: true, measure: see(pid, i), rel: .03, abs: .012, dec: 3 });
  const sum = (f, ...ks) => r => ks.every(k => r[k] != null) && typeof r.m2 === 'number' ? f(r) : null;
  const more = (stick) => [
    { k: 'pi', h: '*p*_{i}', p: 'p before', u: 'kg·m/s', kind: 'calc', neg: true, calc: sum(r => r.m1 * r.v1i + r.m2 * r.v2i, 'v1i', 'v2i'), rel: .02, abs: .006, dec: 3, block: 2, skip: r => r.x },
    { k: 'pf', h: '*p*_{f}', p: 'p after', u: 'kg·m/s', kind: 'calc', neg: true, calc: stick ? sum(r => (r.m1 + r.m2) * r.vf, 'vf') : sum(r => r.m1 * r.v1f + r.m2 * r.v2f, 'v1f', 'v2f'), rel: .02, abs: .006, dec: 3, block: 2, skip: r => r.x },
    { k: 'Ki', h: 'KE_{i}', p: 'KE before', u: 'J', kind: 'calc', calc: sum(r => .5 * r.m1 * r.v1i ** 2 + .5 * r.m2 * r.v2i ** 2, 'v1i', 'v2i'), rel: .03, abs: .002, dec: 4, block: 2, skip: r => r.x },
    { k: 'Kf', h: 'KE_{f}', p: 'KE after', u: 'J', kind: 'calc', calc: stick ? sum(r => .5 * (r.m1 + r.m2) * r.vf ** 2, 'vf') : sum(r => .5 * r.m1 * r.v1f ** 2 + .5 * r.m2 * r.v2f ** 2, 'v1f', 'v2f'), rel: .03, abs: .002, dec: 4, block: 2, skip: r => r.x }
  ];
  const given = [{ k: 'n', h: 'Run', kind: 'given', label: true, pin: true, do: ' ' }, { k: 'm1', h: '*m*_{1}', u: 'kg', kind: 'given', dec: 2 }, { k: 'm2', h: '*m*_{2}', u: 'kg', kind: 'given', dec: 2 }];
  const own = [
    { k: 'm1', name: 'Cart 1 mass', u: 'kg', min: .5, max: 2, step: .25, dec: 2, def: .5 }, { k: 'm2', name: 'Cart 2 mass', u: 'kg', min: .5, max: 2, step: .25, dec: 2, def: .5 },
    { k: 'u1', name: 'Cart 1 launch velocity', u: 'm/s', min: .2, max: 1, step: .05, dec: 2, def: .6 }, { k: 'u2', name: 'Cart 2 launch velocity', u: 'm/s', min: -.6, max: 0, step: .05, dec: 2, def: 0 }
  ];

  PL.define({
    n: 8, id: 'momentum-1d', title: 'Momentum in one dimension',
    find: 'Collide two carts that bounce or stick, and find out what a collision leaves unchanged.',
    stage: 'Two carts on a level track with a motion sensor at each end, and a screen that shows both velocities',
    goal: 'Measure the velocities of two carts before and after they collide. Find out which quantity a collision leaves unchanged, and use it to measure an unknown mass.',
    background: `<p>The momentum of an object is its mass times its velocity, *p* = *mv*. It has a direction. On this track velocities to the right are positive and velocities to the left are negative.</p>
      <p>When two carts collide, each pushes on the other with forces that are equal and opposite. If no outside force acts along the track, the total momentum stays the same:</p>
      <div class="eq">*m*_{1}*v*_{1i} + *m*_{2}*v*_{2i} = *m*_{1}*v*_{1f} + *m*_{2}*v*_{2f}</div>
      <p>Kinetic energy, KE = ½*mv*^{2}, is a different matter. In an <b>elastic</b> collision the total kinetic energy stays the same. In an <b>inelastic</b> collision some of it changes into other forms.</p>`,
    equipmentList: ['Level track with very little friction', 'Cart 1 (red) and cart 2 (blue), each with a launcher', 'Steel bars that change the mass of a cart', 'Magnets that make the carts bounce, or hook-and-loop pads that make them stick', 'A motion sensor at each end of the track'],
    equipment: pick => ({ s: pick(.9, 1.1, .02), mx: pick(.64, 1.1, .02) }),
    model: { run, after },
    thumb: [250, 14, 420],

    parts: [{
      id: 'A', name: 'Carts that bounce',
      intro: 'Magnets on the carts push them apart, so they bounce without touching.',
      steps: [
        'Choose <b>Run</b> 1 and press <b>Launch</b>. The masses are set for you and match the table.',
        'Record the velocity of each cart before and after the collision. Keep the minus signs.',
        'Repeat for every run.',
        'In the second table, calculate the total momentum and the total kinetic energy before and after.'
      ],
      table: {
        caption: 'Velocities', more: 'Momentum and energy', rows: RUNS.A.map((r, i) => ({ i, n: String(i + 1), m1: r[0], m2: r[1] })), again: 'Choose that run again and check the signs of the velocities.',
        cols: [...given, v('v1i', '*v*_{1i}', 'A', 2), v('v2i', '*v*_{2i}', 'A', 3), v('v1f', '*v*_{1f}', 'A', 4), v('v2f', '*v*_{2f}', 'A', 5), ...more(false)]
      },
      graphs: [{ id: 'A1', x: 'pi', y: 'pf', fit: 'line', slopeUnit: '', hint: 'Plot the momentum after the collision (vertical) against the momentum before it (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: '', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'pi', 'pf'), hint: 'Read the slope under your graph. *p*_{f} should be on the vertical axis and *p*_{i} on the horizontal axis.' },
        { id: 'A2', kind: 'choice', q: 'What does your graph say about the total momentum in a collision?', options: ['It is the same before and after', 'It always grows a little', 'It is shared equally between the carts', 'It is the same only when the masses are equal'], answer: 0, why: 'A slope of 1 through zero means *p*_{f} = *p*_{i} in every run, whatever the masses.', hint: 'If the slope is 1 and the line passes through zero, how are *p*_{f} and *p*_{i} related?' },
        { id: 'A3', kind: 'num', u: '%', q: 'In run 2, what percentage of the kinetic energy is still there after the collision?', expect: c => { const r = c.row('A', 1); return r.Ki && r.Kf != null ? r.Kf / r.Ki * 100 : null; }, rel: .02, hint: 'Divide KE_{f} by KE_{i} for run 2 and multiply by 100.' },
        { id: 'A4', kind: 'choice', q: 'In run 3 a light cart hits a heavy cart at rest. Compare the changes in momentum of the two carts.', options: ['The light cart changes more, because it bounces back', 'The heavy cart changes more, because it has more mass', 'They are equal in size and opposite in direction', 'Both are zero, because momentum is conserved'], answer: 2, why: 'What one cart loses the other gains. The forces are a Newton’s third law pair and act for the same time.', hint: 'Work out *m*(*v*_{f} − *v*_{i}) for each cart in run 3.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch', primary: true },
          { k: 'arrows', type: 'toggle', name: 'Show momentum arrows', def: false },
          { k: 'run', type: 'choice', name: 'Run', def: '1', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['own', 'Your own']] }, ...own
        ],
        meters: [{ k: 'v1i', name: 'Cart 1 before', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'v2i', name: 'Cart 2 before', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'v1f', name: 'Cart 1 after', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'v2f', name: 'Cart 2 after', u: 'm/s', dec: 3, idle: '0.000' }]
      }
    }, {
      id: 'B', name: 'Carts that stick',
      intro: 'Now the carts carry hook-and-loop pads. They stick together and move with one velocity *v*_{f}.',
      steps: [
        'Choose <b>Run</b> 1 and press <b>Launch</b>. Record both velocities before the collision and the velocity of the joined carts after it.',
        'Repeat for every run. In run 6 cart 2 carries a sealed box, so its mass is unknown.',
        'In the second table, calculate the momentum and the kinetic energy before and after for runs 1 to 5. After the collision the moving mass is *m*_{1} + *m*_{2}.'
      ],
      table: {
        caption: 'Velocities', more: 'Momentum and energy', rows: RUNS.B.map((r, i) => r[1] ? { i, n: String(i + 1), m1: r[0], m2: r[1] } : { i, n: String(i + 1), m1: r[0], m2: '?', x: true }), again: 'Choose that run again and check the signs of the velocities.',
        cols: [...given, v('v1i', '*v*_{1i}', 'B', 2), v('v2i', '*v*_{2i}', 'B', 3), v('vf', '*v*_{f}', 'B', 4), ...more(true)]
      },
      graphs: [{ id: 'B1', x: 'pi', y: 'pf', fit: 'line', slopeUnit: '', hint: 'Plot the momentum after the collision (vertical) against the momentum before it (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: '', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'pi', 'pf'), hint: 'Read the slope under your graph. *p*_{f} should be on the vertical axis and *p*_{i} on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: '%', q: 'In run 1, what percentage of the kinetic energy was lost?', expect: c => { const r = c.row('B', 0); return r.Ki && r.Kf != null ? (r.Ki - r.Kf) / r.Ki * 100 : null; }, rel: .03, abs: .5, hint: 'Percentage lost = (KE_{i} − KE_{f}) ÷ KE_{i} × 100.' },
        { id: 'B3', kind: 'choice', q: 'Where did that kinetic energy go?', options: ['It turned into momentum', 'It was destroyed, because the collision was not elastic', 'It is stored in the carts and comes back when they are pulled apart', 'Mostly into thermal energy and a little sound as the pads bent and gripped'], answer: 3, why: 'Total energy is conserved. Kinetic energy alone is not.', hint: 'Energy cannot be destroyed, and momentum is not a form of energy.' },
        { id: 'B4', kind: 'num', u: 'kg', q: 'Use run 6 to find the mass of cart 2 with the box. Momentum conservation gives *m*_{2} = *m*_{1}(*v*_{1i} − *v*_{f}) ÷ *v*_{f}.', expect: c => { const r = c.row('B', 5); return r.v1i && r.vf ? .5 * (r.v1i - r.vf) / r.vf : null; }, hint: 'Take *v*_{1i} and *v*_{f} from run 6. *m*_{1} is 0.50 kg.' },
        { id: 'B5', kind: 'num', u: '%', q: 'Press <b>Weigh cart 2 of run 6</b>. What is the percent difference between your mass and the balance?', expect: c => { const m = c.ans('B4'); return m ? PL.percentDiff(m, c.eq.mx) : null; }, abs: .3, rel: .1, wait: 'Answer question 4 first.', hint: 'Percent difference = |your mass − balance| ÷ balance × 100.' },
        { id: 'B6', kind: 'predict', u: 'm/s', q: 'A 1.50 kg cart moving at 0.60 m/s hits a 1.00 kg cart at rest, and they stick. Predict their velocity. Then choose <b>Your own</b> run and test it.', expect: () => .36, truth: () => .36, hint: 'The momentum before is 1.50 kg × 0.60 m/s. After the collision the same momentum belongs to 2.50 kg.', again: 'That velocity does not fit 1.50 kg at 0.60 m/s and 1.00 kg at rest. Check the four settings.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch', primary: true },
          { k: 'weigh', type: 'button', name: 'Weigh cart 2 of run 6' },
          { k: 'arrows', type: 'toggle', name: 'Show momentum arrows', def: false },
          { k: 'run', type: 'choice', name: 'Run', def: '1', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['own', 'Your own']] }, ...own
        ],
        meters: [{ k: 'v1i', name: 'Cart 1 before', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'v2i', name: 'Cart 2 before', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'vf', name: 'Both after', u: 'm/s', dec: 3, idle: '0.000' }, { k: 'bal', name: 'Balance', u: 'kg', dec: 3, idle: 'not used' }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'Compare the two kinds of collision. What stayed the same in both, and what stayed the same in only one of them? Support your answer with numbers from your tables.', rows: 5 },
      { id: 'C2', kind: 'text', q: 'What mass did you find for cart 2 with the box? How well does it agree with the balance?', rows: 3 },
      { id: 'C3', kind: 'text', q: 'A person standing still on smooth ice throws a heavy ball to the right. What happens to the person, and why? Use the word momentum.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, P = 400, X0 = 40, YS = 128, TOP = 180, HALF = .11;
      let t = 0, phase = 'ready', trace = [[], []], bal = null, q, x1, x2, tc, w1, w2, r1 = 0, r2 = 0, shown = 0;
      const stick = () => b.pid === 'B', gap = () => stick() ? 2 * HALF + .012 : 2 * HALF + .05;
      const setup = () => {
        q = b.v.run === 'own' ? [b.v.m1, b.v.m2, b.v.u1, b.v.u2, ...after(b.v.m1, b.v.m2, b.v.u1, b.v.u2, stick() ? 0 : E)] : run(b.pid, +b.v.run - 1, b.eq);
        x1 = .3; x2 = q[3] < 0 ? 1.9 : q[3] > 0 ? .78 : 1.2; w1 = q[2]; w2 = q[3]; tc = (x2 - x1 - gap()) / (q[2] - q[3]); t = 0; r1 = r2 = 0; shown = 0; trace = [[], []]; phase = 'ready';
        ['v1i', 'v2i', 'v1f', 'v2f', 'vf'].forEach(k => b.read(k, null)); b.read('bal', bal);
        ['m1', 'm2', 'u1', 'u2'].forEach(k => b.hide(k, b.v.run !== 'own'));
      };
      const panel = (c, x, y, w, h) => {
        D.card(c, b, x, y, w, h, 'Total momentum, arrow by arrow'); const k = Math.min(230, (w - 90) / 2 / Math.max(.2, ...[[2, 3], [4, 5]].map(([i, j]) => Math.abs(q[0] * q[i]) + Math.abs(q[1] * q[j])))) , zx = x + w / 2 - 60 * Math.sign(q[0] * q[2] + q[1] * q[3]);
        [['Before', 2, 3, phase !== 'ready'], ['After', 4, 5, shown === 2]].forEach(([name, i, j, on], n) => {
          const yy = y + 62 + n * 98; D.text(c, b, name, x + 18, yy, { size: 12.5, align: 'left', color: D.C.soft }); D.seg(c, zx, yy + 8, zx, yy + 66, '#c3d0d1', 1.2); if (!on) return;
          const p1 = q[0] * q[i] * k, p2 = q[1] * q[j] * k; D.arrow(c, b, zx, yy + 20, zx + p1, yy + 20, D.C.red[1], { lw: 5 }); D.arrow(c, b, zx + p1, yy + 36, zx + p1 + p2, yy + 36, D.C.blue[1], { lw: 5 }); D.arrow(c, b, zx, yy + 56, zx + p1 + p2, yy + 56, D.C.ink, { lw: 6.5, label: 'total', off: 24, size: 12.5 });
        });
      };
      return {
        part() { bal = null; setup(); },
        change(k) { if (k === 'arrows') return; b.stop(); setup(); },
        pose() { b.v.run = '2'; setup(); x1 = .82; x2 = 1.13; phase = 'go'; },
        press(k) {
          if (k === 'weigh') { bal = b.eq.mx; b.read('bal', bal); b.say('Balance ' + bal.toFixed(3) + ' kilograms'); return; }
          b.stop(); setup(); b.logRun(); phase = 'go'; b.run();
        },
        update(dt) {
          const mix = tt => { const s = Math.max(0, Math.min(1, (tt - tc) / (stick() ? .03 : .09) + .5)); return s * s * (3 - 2 * s); };
          t += dt; const m = mix(t); w1 = q[2] + (q[4] - q[2]) * m; w2 = q[3] + (q[5] - q[3]) * m; x1 += w1 * dt; x2 += w2 * dt; r1 += w1 * dt * P; r2 += w2 * dt * P; trace[0].push([t, w1]); trace[1].push([t, w2]);
          if (!shown && t > .25) { shown = 1; b.read('v1i', sense(q[2], b.rnd)); b.read('v2i', sense(q[3], b.rnd)); }
          if (shown === 1 && t > tc + .3) {
            shown = 2; if (stick()) b.read('vf', sense(q[4], b.rnd)); else { b.read('v1f', sense(q[4], b.rnd)); b.read('v2f', sense(q[5], b.rnd)); }
            b.say('Before: ' + ['v1i', 'v2i'].map(k => PL.fixed(b.last[k], 3)).join(' and ') + '. After: ' + (stick() ? ['vf'] : ['v1f', 'v2f']).map(k => PL.fixed(b.last[k], 3)).join(' and ') + ' meters per second');
          }
          return !(shown === 2 && (x1 < .14 || x2 > 2.16 || t > tc + 2.2));
        },
        draw(c) {
          D.desk(c, TOP); D.foot(c, X0 + 40, YS + 28, TOP - YS - 27); D.foot(c, X0 + 880, YS + 28, TOP - YS - 27);
          c.save(); c.translate(X0, YS); D.track(c, b, { len: 920, zero: 0, per: P / 100, from: 0, to: 230, every: 20 }); c.restore();
          [[X0 - 32, 1], [X0 + 928, -1]].forEach(([x, d]) => { D.box(c, x, YS - 44, 24, 72, 4, D.lin(c, x, 0, x + 24, 0, ['#2f7d72', '#17645a']), '#0c3b35', 1); D.dot(c, x + (d > 0 ? 19 : 5), YS - 24, 7, '#0d1a1c', '#8fb8b0', 1.2); });
          const X = x => X0 + x * P, bars = m => Math.round((m - .5) / .25), ends = stick() ? 'velcro' : 'magnet', mystery = stick() && b.v.run === '6';
          D.cart(c, b, { x: X(x1), y: YS, color: 'red', ends, bars: bars(q[0]), roll: r1, tag: '1' }); D.cart(c, b, { x: X(x2), y: YS, color: 'blue', ends, bars: mystery ? 0 : bars(q[1]), roll: r2, tag: '2' });
          if (mystery) { D.box(c, X(x2) - 28, YS - 63, 56, 30, 3, D.lin(c, 0, YS - 63, 0, YS - 33, ['#c99a5b', '#9a6d33']), '#6a4718', 1); D.seg(c, X(x2), YS - 63, X(x2), YS - 33, '#e6cfa6', 5); D.text(c, b, '?', X(x2) - 14, YS - 47, { size: 17, weight: 800, color: '#3d2708' }); }
          if (b.thumb) return;
          const lift = m => YS - 50 - bars(m) * 8.5; D.tag(c, b, PL.fixed(q[0], 2) + ' kg', X(x1), Math.max(56, lift(q[0]))); D.tag(c, b, mystery ? '? kg' : PL.fixed(q[1], 2) + ' kg', X(x2), mystery ? YS - 78 : Math.max(56, lift(q[1])));
          D.arrow(c, b, 846, 22, 906, 22, D.C.ink, { lw: 2.4, head: 11 }); D.text(c, b, '+ direction', 838, 22, { size: 12, align: 'right', color: D.C.soft });
          const wide = !b.v.arrows, W = wide ? 912 : 500; D.screen(c, b, 44, 212, W, 270, 'Motion sensors');
          D.plot(c, b, { x: 96, y: 258, w: W - 74, h: 180, t: 5, xstep: .5, lo: -.8, hi: 1.2, step: .4, ylab: 'v (m/s)', xlab: 't (s)', traces: [{ pts: trace[1], col: D.C.sky }, { pts: trace[0], col: D.C.rose }] });
          D.legend(c, b, 44 + W - 20, 232, [['cart 1', D.C.rose], ['cart 2', D.C.sky]]);
          if (!wide) panel(c, 560, 212, 396, 270);
        }
      };
    }
  });
})(globalThis.PL);
