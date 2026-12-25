/* Lab 9. A heavy disk on a low-friction axle: spun up by a falling mass, then loaded with a ring while it spins. */
(function (PL) {
  'use strict';
  const G = PL.g, F = PL.frac, TAU = Math.PI * 2, RD = .02, FALL = .4, R1 = .0535, R2 = .0638;
  const Idisk = eq => .5 * eq.M * eq.R * eq.R, Iring = eq => .5 * eq.Mr * (R1 * R1 + R2 * R2), keep = eq => Idisk(eq) / (Idisk(eq) + Iring(eq));
  const alpha = (m, eq) => (m * G * RD - eq.tf) / (Idisk(eq) + m * RD * RD);
  const time = (m, eq, rnd) => PL.noisy(Math.sqrt(2 * FALL / (RD * alpha(m, eq))), .002, .003, rnd);
  const spin = (m, eq, rnd) => PL.noisy(Math.sqrt(2 * alpha(m, eq) * FALL / RD), .004, .01, rnd);
  const aa = r => r.a != null ? r.a : r.t && r.w != null ? r.w / r.t : null;

  PL.define({
    n: 9, id: 'rotation', title: 'Torque and angular momentum',
    find: 'Spin a disk with a known torque to find its moment of inertia, then drop a ring on it.',
    stage: 'A heavy disk on a low-friction axle, turned by a string that runs from a small drum over a pulley to a falling mass, with a rotary motion sensor',
    goal: 'Apply different torques to a disk and use its angular acceleration to find its moment of inertia. Then drop a ring on the spinning disk and test whether angular momentum is conserved.',
    background: `<p>Torque does for rotation what force does for motion along a line. A force *F* that pulls at a right angle to the radius, a distance *r* from the axis, gives the torque *τ* = *rF*. Newton’s second law for rotation is</p>
      <div class="eq">*τ*_{net} = *I* *α*</div>
      <p>where *α* is the angular acceleration. The moment of inertia *I* depends on the mass and on how far from the axis it lies. For a solid disk, and for a ring with inner radius *R*_{1} and outer radius *R*_{2}:</p>
      <div class="eq">*I*_{disk} = ${F('1', '2')} *M* *R*^{2} &nbsp;&nbsp; *I*_{ring} = ${F('1', '2')} *M* (*R*_{1}^{2} + *R*_{2}^{2})</div>
      <p>In Part A the mass falls slowly, so the string pulls with very nearly its weight, and *τ* = *mgr*, where *r* is the radius of the drum.</p>
      <p>A spinning object has angular momentum *L* = *Iω*. If no outside torque acts, the total angular momentum stays the same.</p>`,
    equipmentList: ['Heavy disk on a low-friction axle, with a small drum under it', 'String that runs from the drum over a pulley to a hanging mass', 'Rotary motion sensor with a timer. The timer runs from the release until the mass lands', 'Metal ring that can be dropped on the disk', 'A label with the masses and radii, under the bench top'],
    equipment: pick => ({ M: pick(1.4, 1.6, .02), R: pick(.12, .13, .0025), tf: pick(.0012, .0024, .0003), Mr: pick(1.3, 1.5, .02) }),
    model: { Idisk, Iring, alpha, keep },
    thumb: [196, 24, 440],

    parts: [{
      id: 'A', name: 'Torque and angular acceleration',
      intro: 'The falling mass turns the disk through a string wound on the drum. A larger mass means a larger torque.',
      steps: [
        'Set the <b>hanging mass</b> to 100 g and press <b>Release</b>. The timer stops when the mass lands.',
        'Record the time *t* and the angular velocity *ω* the disk reached.',
        'Repeat for every mass in the table.',
        'The disk starts from rest, so *α* = *ω*/*t*. Calculate it, and the torque *τ* = *mgr*. The drum radius *r* is on the label.'
      ],
      table: {
        caption: 'Disk spun up from rest', rows: [.1, .15, .2, .25, .3, .35].map(m => ({ m })), again: 'Check that the hanging mass matches the row.',
        cols: [
          { k: 'm', h: '*m*', p: 'hanging mass', u: 'kg', kind: 'given', dec: 3 },
          { k: 't', h: '*t*', u: 's', kind: 'read', measure: (r, c, rnd) => time(r.m, c.eq, rnd), rel: .03, dec: 3 },
          { k: 'w', h: '*ω*', u: 'rad/s', kind: 'read', measure: (r, c, rnd) => spin(r.m, c.eq, rnd), rel: .035, dec: 2 },
          { k: 'a', h: '*α*', u: 'rad/s^{2}', kind: 'calc', calc: r => r.t && r.w != null ? r.w / r.t : null, dec: 2 },
          { k: 'tau', h: '*τ*', u: 'N·m', kind: 'calc', calc: r => r.m * G * RD, rel: .015, dec: 4 }
        ]
      },
      graphs: [{ id: 'A1', x: 'a', y: 'tau', fit: 'line', slopeUnit: 'kg·m^{2}', hint: 'Plot *τ* (vertical) against *α* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'kg·m^{2}', q: 'What is the slope of your graph? This is the moment of inertia of the disk.', expect: c => c.slope('A', 'a', 'tau'), hint: 'Read the slope under your graph. *τ* should be on the vertical axis and *α* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'kg·m^{2}', q: 'Now calculate the moment of inertia from the label: *I* = ½*MR*^{2}.', expect: c => Idisk(c.eq), rel: .015, hint: 'Use the mass and the radius of the disk from the label. Square the radius first.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent difference between the two values?', expect: c => { const a = c.ans('A1'), b = c.ans('A2'); return a && b ? PL.percentDiff(a, b) : null; }, abs: .3, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |slope − ½*MR*^{2}| ÷ ½*MR*^{2} × 100.' },
        { id: 'A4', kind: 'choice', q: 'A thin ring has the same mass and the same outer radius as the disk. The same torque gives the ring', options: ['the same angular acceleration, because the masses are equal', 'a larger angular acceleration, because the ring is hollow', 'a smaller angular acceleration, because its mass is farther from the axis', 'no angular acceleration'], answer: 2, why: 'All the mass of a thin ring sits at the full radius, so *I* = *MR*^{2}, twice that of the disk.', hint: 'Which of the two has more of its mass far from the axis? What does that do to *I*?' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Release', primary: true },
          { k: 'm', name: 'Hanging mass', u: 'g', min: 100, max: 350, step: 50, dec: 0, def: 200 }
        ],
        meters: [{ k: 't', name: 'Timer *t*', u: 's', dec: 3, idle: '0.000' }, { k: 'w', name: 'Angular velocity *ω*', u: 'rad/s', dec: 2, idle: '0.00' }, { k: 'm', name: 'Hanging mass', u: 'kg', dec: 3 }]
      }
    }, {
      id: 'B', name: 'Drop a ring on the disk',
      intro: 'The string is gone. A motor spins the disk and lets go, and then a ring that is not turning falls onto it.',
      steps: [
        'Use the label to calculate the moment of inertia of the disk and of the ring. Write them above the table.',
        'Set the <b>spin</b> to the first value in the table and press <b>Spin and drop</b>.',
        'Record *ω*_{1}, just before the ring lands, and *ω*_{2}, when both turn together. Repeat for every row.',
        'Calculate *L*_{1} = *I*_{disk}*ω*_{1} and *L*_{2} = (*I*_{disk} + *I*_{ring})*ω*_{2}.'
      ],
      setup: [
        { k: 'Id', name: '*I*_{disk}', u: 'kg·m^{2}', calc: c => Idisk(c.eq), rel: .015, hint: '*I*_{disk} = ½*MR*^{2}, with *M* and *R* from the label.' },
        { k: 'Ir', name: '*I*_{ring}', u: 'kg·m^{2}', calc: c => Iring(c.eq), rel: .02, hint: '*I*_{ring} = ½*M*(*R*_{1}^{2} + *R*_{2}^{2}). Square each radius before you add.' }
      ],
      table: {
        caption: 'Before and after the ring lands', rows: [6, 9, 12, 15, 18].map(s => ({ s })), again: 'Check that the spin setting matches the row.',
        cols: [
          { k: 's', h: 'Spin', p: 'spin setting', u: 'rad/s', kind: 'given', dec: 0 },
          { k: 'w1', h: '*ω*_{1}', u: 'rad/s', kind: 'read', measure: r => r.s, rel: .045, dec: 2 },
          { k: 'w2', h: '*ω*_{2}', u: 'rad/s', kind: 'read', measure: (r, c) => (r.w1 || r.s) * keep(c.eq), rel: .03, dec: 2 },
          { k: 'L1', h: '*L*_{1}', u: 'kg·m^{2}/s', kind: 'calc', calc: (r, c) => { const I = c.setup('B', 'Id'); return I && r.w1 != null ? I * r.w1 : null; }, dec: 3 },
          { k: 'L2', h: '*L*_{2}', u: 'kg·m^{2}/s', kind: 'calc', calc: (r, c) => { const I = c.setup('B', 'Id'), J = c.setup('B', 'Ir'); return I && J && r.w2 != null ? (I + J) * r.w2 : null; }, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 'L1', y: 'L2', fit: 'line', slopeUnit: '', hint: 'Plot *L*_{2} (vertical) against *L*_{1} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: '', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'L1', 'L2'), hint: 'Read the slope under your graph. *L*_{2} should be on the vertical axis and *L*_{1} on the horizontal axis.' },
        { id: 'B2', kind: 'choice', q: 'The disk slowed down. Why is the total angular momentum still the same?', options: ['The ring pushed on the disk with no torque at all', 'The torques of the ring and the disk on each other are equal and opposite, and no outside torque acts', 'The kinetic energy stayed the same', 'The ring is lighter than the disk'], answer: 1, why: 'What the disk loses the ring gains.', hint: 'The ring certainly slowed the disk. What did the disk do to the ring?' },
        { id: 'B3', kind: 'num', u: '%', q: 'In the last row, what percentage of the kinetic energy was lost? Use KE = ½*Iω*^{2} before and after.', expect: c => { const r = c.row('B', 4), I = c.setup('B', 'Id'), J = c.setup('B', 'Ir'); return r.w1 && r.w2 != null && I && J ? (1 - (I + J) * r.w2 ** 2 / (I * r.w1 ** 2)) * 100 : null; }, rel: .04, abs: .6, hint: 'Before: ½*I*_{disk}*ω*_{1}^{2}. After: ½(*I*_{disk} + *I*_{ring})*ω*_{2}^{2}. Then (before − after) ÷ before × 100.' },
        { id: 'B4', kind: 'predict', u: 'rad/s', q: 'The disk spins at 10.0 rad/s when the ring lands. Predict the angular velocity afterward, then test it.', expect: c => { const I = c.setup('B', 'Id'), J = c.setup('B', 'Ir'); return I && J ? 10 * I / (I + J) : null; }, truth: c => 10 * keep(c.eq), hint: 'Set *I*_{disk} × 10.0 rad/s equal to (*I*_{disk} + *I*_{ring})*ω*_{2}.', again: 'That does not fit a spin of 10 rad/s. Check the setting and drop the ring again.' },
        { id: 'B5', kind: 'choice', q: 'A skater spins with arms out and then pulls them in. Which statement is right?', options: ['Her angular momentum and her kinetic energy both stay the same', 'Her angular momentum grows and her kinetic energy stays the same', 'Her angular momentum stays the same and her kinetic energy grows', 'Her angular momentum and her kinetic energy both grow'], answer: 2, why: 'Her moment of inertia falls, so *ω* rises to keep *Iω* the same. Her muscles do the work that adds kinetic energy.', hint: 'Is there an outside torque on her? Then compare ½*Iω*^{2} when *I* gets smaller and *Iω* stays the same.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Spin and drop', primary: true },
          { k: 's', name: 'Spin', u: 'rad/s', min: 6, max: 18, step: 1, dec: 0, def: 12 }
        ],
        meters: [{ k: 'w1', name: 'Before *ω*_{1}', u: 'rad/s', dec: 2, idle: '0.00' }, { k: 'w2', name: 'After *ω*_{2}', u: 'rad/s', dec: 2, idle: '0.00' }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'How does the angular acceleration of the disk depend on the torque? Give the moment of inertia you found in two ways, with units.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'What stayed the same when the ring landed, and what did not? Support your answer with numbers.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'Compare this lab with the collisions of carts that stick together. Which quantities play the parts of mass, velocity and momentum?', rows: 4 }
    ],

    sim(b) {
      const D = PL.draw, CX = 404, Q = .285, K = 1408, TOP = 282, EDGE = 642;
      let phi = .4, w = 0, t = 0, phase = 'ready', a = 0, tm = 0, wf = 0, trace = [], tr2 = [], ring = { y: 0, w: 0, phi: 1 }, w1 = 0, w2 = 0;
      const A = () => b.pid === 'A', drop = () => phase === 'go' ? Math.min(FALL, .5 * a * t * t * RD) : phase === 'land' ? FALL : 0, HOLD = -82;
      const ready = () => { t = 0; w = 0; phase = 'ready'; trace = []; tr2 = []; ring = { y: HOLD, w: 0, phi: 1 }; ['t', 'w', 'w1', 'w2'].forEach(k => b.read(k, null)); if (A()) b.read('m', b.v.m / 1000); };
      return {
        part() { ready(); },
        change() { b.stop(); ready(); },
        pose() { phase = 'pose'; phi = .5; },
        press() {
          b.stop(); ready(); b.logRun();
          if (A()) { const m = b.v.m / 1000; tm = time(m, b.eq, b.rnd); wf = spin(m, b.eq, b.rnd); a = 2 * FALL / (RD * tm * tm); phase = 'go'; }
          else { w1 = PL.noisy(b.v.s, .008, 0, b.rnd); w2 = w1 * keep(b.eq); phase = 'spin'; }
          b.run();
        },
        update(dt) {
          t += dt;
          if (A()) {
            if (phase === 'go') { w = a * t; b.read('t', Math.min(t, tm)); b.read('w', w); if (t >= tm) { phase = 'land'; b.read('t', tm); b.read('w', wf); b.say('Time ' + tm.toFixed(3) + ' seconds, angular velocity ' + wf.toFixed(2) + ' radians per second'); } }
            else w = Math.max(0, w - b.eq.tf / Idisk(b.eq) * dt);
            phi += w * dt; trace.push([t, w]); return !(phase === 'land' && t > tm + 1.3);
          }
          const s = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
          if (t < 1) w = w1 * s(t); else if (t < 1.8) w = w1; else if (t < 2.05) { w = w1; ring.y = HOLD * (1 - ((t - 1.8) / .25) ** 2); }
          else { ring.y = 0; const m = s((t - 2.05) / .3); w = w1 + (w2 - w1) * m; ring.w = w2 * m; }
          if (t >= 1.2 && b.last.w1 == null) b.read('w1', PL.noisy(w1, .002, .005, b.rnd));
          if (t >= 2.6 && b.last.w2 == null) { b.read('w2', PL.noisy(w2, .002, .005, b.rnd)); b.say('Before ' + b.last.w1.toFixed(2) + ', after ' + b.last.w2.toFixed(2) + ' radians per second'); }
          phi += w * dt; ring.phi += ring.w * dt; trace.push([t, w]); if (t > 1.8) tr2.push([t, ring.w]);
          return t < 4.6;
        },
        draw(c) {
          const YD = A() ? 132 : 154, RX = b.eq.R * K, RY = RX * Q, rx = RD * K, SY = 196, metal = ['#8d9aa1', '#f0f4f5', '#c3cdd2', '#7d8a92'];
          if (A()) D.desk(c, TOP, EDGE); else D.desk(c, TOP);
          /* sensor base, axle and drum */
          D.shadow(c, CX, TOP + 1, 96, 8, .4); D.box(c, CX - 62, 236, 124, 46, 7, D.lin(c, 0, 236, 0, 282, ['#2f7d72', '#17645a', '#0f4a42']), '#0c3b35', 1.2); D.text(c, b, 'rotary sensor', CX, 260, { size: 10.5, color: '#d6ebe6', weight: 500, max: 114 });
          D.box(c, CX - 6, YD, 12, 240 - YD, 1, D.lin(c, CX - 6, 0, CX + 6, 0, D.C.steel), '#4a565d', .8);
          D.cyl(c, CX, SY - 14, rx + 5, (rx + 5) * Q, 4, D.lin(c, CX - rx, 0, CX + rx, 0, D.C.brass), D.lin(c, CX - rx, 0, CX + rx, 0, ['#d8b157', '#f6e2a8', '#a87d28']), '#6b4d15');
          D.cyl(c, CX, SY - 10, rx, rx * Q, 20, D.lin(c, CX - rx, 0, CX + rx, 0, ['#a87d28', '#f6e2a8', '#d8b157', '#73531a']), null, '#6b4d15');
          if (A()) { c.strokeStyle = '#39474f'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(CX, SY - 5 + i * 3.4, rx, rx * Q, 0, 0, Math.PI); c.stroke(); } }
          D.cyl(c, CX, SY + 10, rx + 5, (rx + 5) * Q, 4, D.lin(c, CX - rx, 0, CX + rx, 0, D.C.brass), null, '#6b4d15');
          if (A()) {
            const px = 660, r = 14, top = 226 + drop() * 480, gr = b.v.m; D.box(c, EDGE - 26, SY + 8, 12, TOP - SY - 4, 2, D.lin(c, EDGE - 26, 0, EDGE - 14, 0, D.C.steel), '#4a565d', .8); D.box(c, EDGE - 26, SY + 9, px - EDGE + 30, 9, 2, D.lin(c, 0, SY + 9, 0, SY + 18, D.C.steel), '#4a565d', .8);
            D.seg(c, CX + rx, SY, px, SY, '#39474f', 1.7); D.seg(c, px + r, SY + r, px + r, top, '#39474f', 1.7); D.pulley(c, px, SY + r, r, drop() * 480 / r);
            D.shadow(c, px + r, 486, 40, 5, .25); D.box(c, px + r - 34, 474, 68, 11, 4, D.lin(c, 0, 474, 0, 485, ['#7d95b8', '#506a90']), '#3a4d6d', 1);
            D.hanger(c, b, { x: px + r, y: top, grams: gr, h: 6 + gr * .085, rod: 40, w: 32 }); D.tag(c, b, gr + ' g', px + r + 26, Math.max(262 + D.fs(b, 12.5) * .875, Math.min(458, top + 32)), { align: 'left' });
          }
          /* disk */
          D.cyl(c, CX, YD, RX, RY, 15, D.lin(c, CX - RX, 0, CX + RX, 0, metal), D.lin(c, CX - RX, YD - RY, CX + RX, YD + RY, ['#ffffff', '#d9e1e5', '#b4c0c6', '#dfe6e9']), '#5f6d75');
          c.save(); c.translate(CX, YD); c.scale(1, Q); c.strokeStyle = 'rgba(70,90,100,.28)'; c.lineWidth = 1.4; [.36, .64, .94].forEach(f => { c.beginPath(); c.arc(0, 0, RX * f, 0, TAU); c.stroke(); });
          c.rotate(phi); c.fillStyle = 'rgba(23,100,90,.82)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, RX * .94, -.17, .17); c.closePath(); c.fill(); c.fillStyle = 'rgba(70,90,100,.2)'; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, RX * .94, i * TAU / 4 - .05, i * TAU / 4 + .05); c.closePath(); c.fill(); } c.restore();
          if (!A()) {
            const y = YD - 24 + ring.y, ro = R2 * K, ri = R1 * K, h = 24; if (ring.y < 0) { [-.7, .7].forEach(q => D.seg(c, CX, 8, CX + ro * q, y - ro * Q * .7, '#5d6e76', 1.4)); D.box(c, CX - 14, -4, 28, 13, 3, '#3a464d', '#1c2429', 1); }
            D.cyl(c, CX, y, ro, ro * Q, h, D.lin(c, CX - ro, 0, CX + ro, 0, ['#4c6fa1', '#a9c3e6', '#5f86bd', '#34527c']), null, '#27415f');
            c.save(); c.beginPath(); c.ellipse(CX, y, ri, ri * Q, 0, 0, TAU); c.clip(); c.beginPath(); c.rect(CX - ro, y - ro, 2 * ro, 2 * ro); c.ellipse(CX, y + h, ri, ri * Q, 0, 0, TAU); c.fillStyle = D.lin(c, CX - ri, 0, CX + ri, 0, ['#2b4566', '#56779f', '#2b4566']); c.fill('evenodd'); c.restore();
            c.beginPath(); c.ellipse(CX, y, ro, ro * Q, 0, 0, TAU); c.moveTo(CX + ri, y); c.ellipse(CX, y, ri, ri * Q, 0, 0, TAU); c.fillStyle = D.lin(c, CX - ro, 0, CX + ro, 0, ['#d5e3f5', '#8fb0da', '#c0d4ee']); c.fill('evenodd'); c.strokeStyle = '#27415f'; c.lineWidth = 1; c.stroke();
            const rm = (ro + ri) / 2; [0, Math.PI].forEach((q, i) => { c.beginPath(); c.ellipse(CX + rm * Math.cos(ring.phi + q), y + rm * Q * Math.sin(ring.phi + q), 6.5, 3.2, 0, 0, TAU); c.fillStyle = i ? 'rgba(20,45,80,.45)' : '#c8402f'; c.fill(); });
          }
          D.cyl(c, CX, YD - 9, 9, 9 * Q, 9, D.lin(c, CX - 9, 0, CX + 9, 0, D.C.steel), '#e8eef0', '#4a565d');
          if (b.thumb) return;
          /* sensor screen */
          D.screen(c, b, 704, 18, 282, 236, A() || b.k > .62 ? 'Rotary motion sensor' : '');
          D.plot(c, b, { x: 748, y: 62, w: 222, h: 150, t: A() ? 8 : 5, xstep: A() ? 2 : 1, lo: 0, hi: 20, step: 5, ylab: 'ω (rad/s)', xlab: 't (s)', traces: [{ pts: tr2, col: D.C.sky }, { pts: trace, col: D.C.amber }] });
          if (!A()) D.legend(c, b, 968, 39, [['disk', D.C.amber], ['ring', D.C.sky]], 11.5);
          /* label */
          const g = (x, y, r, inner, col) => { D.dot(c, x, y, r, col, '#5f6d75', 1.2); if (inner) D.dot(c, x, y, inner, '#fff', '#5f6d75', 1.2); D.dot(c, x, y, 2.4, D.C.ink); };
          const arrow = (x, y, r, q, n, k) => { const ex = x + r * Math.cos(q), ey = y + r * Math.sin(q); D.arrow(c, b, x, y, ex, ey, D.C.ink, { lw: 1.6, head: 8, halo: false }); D.text(c, b, n, x + r * (k || .55) * Math.cos(q) - 9 * Math.sin(q), y + r * (k || .55) * Math.sin(q) - 9 * Math.cos(q), { size: 12, halo: '#fff' }); };
          D.card(c, b, 44, 314, A() ? 570 : 912, 172, 'Label: masses and radii');
          const lines = (x, a) => a.forEach((s, i) => D.text(c, b, s, x, 382 + i * 25, { f: Math.min(D.fs(b, i ? 14 : 13), 24), align: 'left', weight: i ? 600 : 500, color: i ? D.C.ink : D.C.soft }));
          const ax = A() ? 116 : 172; g(ax, 410, 54, 0, '#dfe6e9'); arrow(ax, 410, 54, -.5, 'R', .42); lines(ax + 74, ['Disk (solid)', 'M = ' + b.eq.M.toFixed(2) + ' kg', 'R = ' + b.eq.R.toFixed(4) + ' m']);
          if (A()) { g(402, 410, 30, 0, '#ecd596'); arrow(402, 410, 30, -.5, 'r', .3); lines(452, ['Drum', 'r = ' + RD.toFixed(4) + ' m']); }
          else { g(574, 410, 54, 45, '#a9c3e6'); arrow(574, 410, 45, Math.PI + .5, 'R₁', .5); arrow(574, 410, 54, -.5, 'R₂', .45); lines(648, ['Ring', 'M = ' + b.eq.Mr.toFixed(2) + ' kg', 'R₁ = ' + R1.toFixed(4) + ' m', 'R₂ = ' + R2.toFixed(4) + ' m']); }
        }
      };
    }
  });
})(globalThis.PL);
