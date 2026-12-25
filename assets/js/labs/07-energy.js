/* Lab 7. A spring launches a cart through a photogate and up a ramp. Distances run along the track from the relaxed spring. */
(function (PL) {
  'use strict';
  const G = PL.g, F = PL.frac, FLAG = .05, RAMP = 25 * Math.PI / 180, GATE = .3, BEND = .62;
  const stored = (x, eq) => .5 * eq.k * x * x;
  const speed = (x, eq) => Math.sqrt(2 * (stored(x, eq) - eq.f * (GATE + x)) / eq.m);
  const blocked = (x, eq, rnd) => PL.noisy(FLAG / speed(x, eq), .004, 0, rnd);
  const rise = (x, eq, rnd) => PL.noisy((stored(x, eq) - eq.f * (BEND + x)) / (eq.m * G + eq.f / Math.sin(RAMP)), .003, .0004, rnd);
  const push = (x, eq, rnd) => PL.noisy(eq.k * x, .006, .04, rnd);
  const pes = (r, c) => { const k = c.setup('B', 'k'); return k ? .5 * k * r.x * r.x : null; };

  PL.define({
    n: 7, id: 'work-energy', title: 'Work and energy',
    find: 'Do work on a spring, launch a cart with it, and follow the energy up a ramp.',
    stage: 'A spring launcher on a track sends a cart through a photogate and up a ramp beside a height scale',
    goal: 'Find the work it takes to compress a spring. Then launch a cart with the spring and follow that energy as it becomes kinetic energy and gravitational potential energy.',
    background: `<p>A spring pushes back with a force in proportion to its compression, *F* = *kx*, where *k* is the spring constant. The force grows steadily from zero to *F*, so the work done on the spring is the average force times the distance. That work is stored as potential energy:</p>
      <div class="eq">*W* = ${F('1', '2')} *F* *x* = ${F('1', '2')} *k* *x*^{2} = PE_{s}</div>
      <p>When the spring launches a cart, the energy changes form but does not disappear. Kinetic energy and gravitational potential energy are</p>
      <div class="eq">KE = ${F('1', '2')} *m* *v*^{2} &nbsp;&nbsp; PE_{g} = *m* *g* *h*</div>
      <p>If friction does very little work, PE_{s} at the start, KE on the level track and PE_{g} at the highest point should all be nearly equal.</p>`,
    equipmentList: ['Spring launcher with a force sensor that holds the plate at any compression from 0 to 10 cm', 'Cart with a flag that is 5.0 cm wide', 'Photogate that measures how long the flag blocks its beam', 'Ramp with a height scale, and a catch that holds the cart at its highest point', 'Balance'],
    equipment: pick => ({ k: pick(140, 200, 5), m: pick(.45, .55, .01), f: pick(.03, .042, .003) }),
    model: { stored, speed, rise },
    thumb: [380, 4, 600], thumbPart: 'B',

    parts: [{
      id: 'A', name: 'Work to compress a spring',
      intro: 'A force sensor pushes the plate and shows how hard the spring pushes back. This is a close-up of the launcher.',
      steps: [
        'Set the <b>compression</b> to the first value in the table. You can also drag the sensor.',
        'Record the force *F* in the table. Repeat for every compression.',
        'Calculate the work done on the spring, *W* = ½*Fx*, in each row.'
      ],
      table: {
        caption: 'Force and work', rows: [.02, .04, .05, .06, .08, .1].map(x => ({ x })), again: 'Check that the compression matches the row.',
        cols: [
          { k: 'x', h: '*x*', p: 'compression', u: 'm', kind: 'given', dec: 3 },
          { k: 'F', h: '*F*', u: 'N', kind: 'read', measure: (r, c, rnd) => push(r.x, c.eq, rnd), rel: .03, abs: .12, dec: 2 },
          { k: 'W', h: '*W*', u: 'J', kind: 'calc', calc: r => r.F != null ? .5 * r.F * r.x : null, dec: 3 }
        ]
      },
      graphs: [{ id: 'A1', x: 'x', y: 'F', fit: 'line', slopeUnit: 'N/m', hint: 'Plot *F* (vertical) against *x* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'N/m', q: 'What is the slope of your graph? This is the spring constant *k*.', expect: c => c.slope('A', 'x', 'F'), hint: 'Read the slope under your graph. *F* should be on the vertical axis and *x* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'J', q: 'On a graph of force against distance, work is the area under the line. Find the area of the triangle from *x* = 0 to *x* = 0.090 m.', expect: c => { const k = c.slope('A', 'x', 'F'); return k ? .5 * k * .0081 : null; }, rel: .04, hint: 'The height of the triangle is the force at 0.090 m, which is slope × 0.090 m. The area is ½ × base × height.' },
        { id: 'A3', kind: 'choice', q: 'Compressing the spring twice as far takes', options: ['the same work', 'twice the work', 'three times the work', 'four times the work'], answer: 3, why: 'Both the distance and the average force double.', hint: 'Compare *W* for 0.040 m and 0.080 m in your table.' }
      ],
      bench: {
        controls: [{ k: 'x', name: 'Compression', u: 'cm', min: 0, max: 10, step: .5, dec: 1, def: 0 }],
        meters: [{ k: 'x', name: 'Compression *x*', u: 'm', dec: 3 }, { k: 'F', name: 'Force sensor', u: 'N', dec: 2 }]
      }
    }, {
      id: 'B', name: 'Follow the energy',
      intro: 'Now the same spring launches a cart. The bars on the desk show where the energy is at every moment.',
      steps: [
        'Press <b>Weigh the cart</b> and record its mass. Copy your spring constant from Part A.',
        'Set the <b>compression</b> and press <b>Launch</b>.',
        'Record Δ*t*, the time the flag blocks the photogate, and *h*, the greatest height of the cart. Repeat for every compression.',
        'In the second table, calculate the energy stored in the spring, the speed at the photogate *v* = 0.050 m ÷ Δ*t*, the kinetic energy there, and the potential energy at the highest point.'
      ],
      setup: [
        { k: 'm', name: 'Mass of the cart *m*', u: 'kg', measure: c => c.eq.m, rel: .004, hint: 'Press <b>Weigh the cart</b> and copy the reading.' },
        { k: 'k', name: 'Spring constant *k*', u: 'N/m', calc: c => c.ans('A1'), rel: .01, hint: 'Copy your answer to question 1 of Part A.' }
      ],
      table: {
        caption: 'Measurements', more: 'Energies', rows: [.05, .06, .07, .08, .09, .1].map(x => ({ x })), again: 'Check that the compression matches the row, then launch again.',
        cols: [
          { k: 'x', h: '*x*', p: 'compression', u: 'm', kind: 'given', dec: 3, pin: true },
          { k: 'dt', h: 'Δ*t*', u: 's', kind: 'read', measure: (r, c, rnd) => blocked(r.x, c.eq, rnd), rel: .04, dec: 4 },
          { k: 'h', h: '*h*', u: 'm', kind: 'read', measure: (r, c, rnd) => rise(r.x, c.eq, rnd), rel: .04, abs: .002, dec: 3 },
          { k: 'Es', h: 'PE_{s}', p: 'spring PE', u: 'J', kind: 'calc', calc: pes, dec: 3, block: 2 },
          { k: 'v', h: '*v*', u: 'm/s', kind: 'calc', calc: r => r.dt ? FLAG / r.dt : null, rel: .015, dec: 2, block: 2 },
          { k: 'K', h: 'KE', u: 'J', kind: 'calc', calc: (r, c) => { const m = c.setup('B', 'm'), v = r.v != null ? r.v : r.dt ? FLAG / r.dt : null; return m && v ? .5 * m * v * v : null; }, dec: 3, block: 2 },
          { k: 'Eg', h: 'PE_{g}', p: 'gravitational PE', u: 'J', kind: 'calc', calc: (r, c) => { const m = c.setup('B', 'm'); return m && r.h != null ? m * G * r.h : null; }, dec: 3, block: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'Es', y: 'K', fit: 'line', slopeUnit: '', hint: 'Plot KE (vertical) against PE_{s} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: '', q: 'What is the slope of your graph? It has no unit, because it is joules divided by joules.', expect: c => c.slope('B', 'Es', 'K'), hint: 'Read the slope under your graph. KE should be on the vertical axis and PE_{s} on the horizontal axis.' },
        { id: 'B2', kind: 'choice', q: 'A slope close to 1 tells you that', options: ['the spring force was constant', 'each extra joule stored in the spring gives the cart very nearly one extra joule of kinetic energy', 'the speed of the cart is equal to the compression', 'the cart has the same speed in every run'], answer: 1, why: 'The energy changed form, from the spring to the motion of the cart.', hint: 'The slope is the change in KE divided by the change in PE_{s}. What does it mean if those two are equal?' },
        { id: 'B3', kind: 'num', u: 'J', q: 'In the row for 0.100 m, how much energy is missing between the spring and the highest point? Calculate PE_{s} − PE_{g}.', expect: c => { const r = c.row('B', 5); return r.Es != null && r.Eg != null ? r.Es - r.Eg : null; }, abs: .004, hint: 'Take both numbers from the last row of the second table.' },
        { id: 'B4', kind: 'predict', u: 'm', q: 'Suppose no energy at all is lost. Predict how high the cart rises for a compression of 0.075 m, using ½*kx*^{2} = *mgh*. Then test it.', expect: c => { const k = c.setup('B', 'k'), m = c.setup('B', 'm'); return k && m ? .5 * k * .075 * .075 / (m * G) : null; }, rel: .03, truth: c => rise(.075, c.eq), hint: '*h* = ½*k*(0.075 m)^{2} ÷ (*m* × 9.80 m/s^{2}).', again: 'That height does not fit a compression of 7.5 cm. Check the setting and launch again.' },
        { id: 'B5', kind: 'text', q: 'Was the measured height above or below your prediction? Where did the missing energy go, and why does it not break the law of conservation of energy?', rows: 4 },
        { id: 'B6', kind: 'choice', q: 'You load the cart until its mass is doubled and compress the spring by the same amount. Without friction the cart would rise', options: ['twice as high', 'to the same height', 'half as high', 'one quarter as high'], answer: 2, why: 'The spring stores the same energy, so *mgh* is the same. Twice the mass means half the height.', hint: 'Does the energy in the spring depend on the cart? Set ½*kx*^{2} equal to *mgh*.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch', primary: true },
          { k: 'weigh', type: 'button', name: 'Weigh the cart' },
          { k: 'slow', type: 'toggle', name: 'Slow motion', def: true },
          { k: 'x', name: 'Compression', u: 'cm', min: 1, max: 10, step: .5, dec: 1, def: 5 }
        ],
        meters: [{ k: 'dt', name: 'Photogate Δ*t*', u: 's', dec: 4, idle: '0.0000' }, { k: 'h', name: 'Greatest height *h*', u: 'm', dec: 3, idle: '0.000' }, { k: 'm', name: 'Balance', u: 'kg', dec: 3, idle: 'not used' }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'Trace the energy from your push on the spring to the highest point of the cart. Name each form of energy and give your numbers for one run.', rows: 5 },
      { id: 'C2', kind: 'text', q: 'State your spring constant and the slope of your energy graph, with units where they are needed. What do they tell you?', rows: 3 },
      { id: 'C3', kind: 'text', q: 'The ramp is made steeper and the compression stays the same. Would the cart reach a different height? Would it travel a different distance along the ramp? Explain, ignoring friction.', rows: 4 }
    ],

    sim(b) {
      const D = PL.draw, P = 600, YS = 236, TOP = 288, X0 = 228, XB = X0 + BEND * P, COL = { s: '#1f5fae', k: '#0b8a57', g: '#7a3db8', t: '#c8402f' };
      let s = 0, v = 0, phase = 'ready', roll = 0, top = 0, bal = false, dtr = 0, lit = false, Fr = 0;
      const x = () => b.v.x / 100, ramp = q => q <= BEND ? 0 : (q - BEND) * Math.sin(RAMP);
      const spot = q => q <= BEND ? [X0 + q * P, YS] : [XB + (q - BEND) * P * Math.cos(RAMP), YS - (q - BEND) * P * Math.sin(RAMP)];
      const ready = () => { s = -x(); v = 0; roll = 0; phase = 'ready'; lit = false; b.read('dt', null); b.read('h', null); b.read('m', bal ? b.eq.m : null); };
      const sense = () => { Fr = x() ? Math.max(0, push(x(), b.eq, b.rnd)) : 0; b.read('x', x()); b.read('F', Fr); b.say('Force ' + Fr.toFixed(2) + ' newtons'); };
      return {
        part() { bal = false; if (b.pid === 'A') sense(); else ready(); },
        change(k) { if (k === 'slow') return; if (b.pid === 'A') { sense(); b.logRun(); } else { b.stop(); ready(); } },
        pose() { b.v.x = 9; s = BEND + .27; phase = 'top'; top = ramp(s); },
        press(k) {
          if (k === 'weigh') { bal = true; b.read('m', b.eq.m); b.say('Balance ' + b.eq.m.toFixed(3) + ' kilograms'); return; }
          b.stop(); ready(); b.logRun(); dtr = blocked(x(), b.eq, b.rnd); top = rise(x(), b.eq, b.rnd); phase = 'go'; b.run();
        },
        update(dt) {
          let left = dt * (b.v.slow ? .25 : 1);
          while (left > 0) {
            const h = Math.min(left, 1 / 2400); left -= h;
            v += h * ((s < 0 ? -b.eq.k * s : 0) - b.eq.f - (s > BEND ? b.eq.m * G * Math.sin(RAMP) : 0)) / b.eq.m; s += v * h; roll += v * h * P;
            const was = lit; lit = Math.abs(s - GATE) < FLAG / 2; if (was && !lit) { b.read('dt', dtr); b.say('Photogate ' + dtr.toFixed(4) + ' seconds'); }
            if ((s > BEND && ramp(s) >= top) || (v <= 0 && s > 0)) { s = BEND + top / Math.sin(RAMP); v = 0; phase = 'top'; b.read('h', top); b.say('Greatest height ' + top.toFixed(3) + ' meters'); return false; }
          }
          return true;
        },
        handles() {
          if (b.pid === 'A') { const xp = 640 - b.v.x * 24; let grab = 0; return [{ box: [xp - 10, 60, xp + 260, 200], down: q => { grab = q - xp; }, move: q => b.set('x', (640 - (q - grab)) / 24) }]; }
          if (phase !== 'ready') return [];
          const [cx] = spot(s); let grab = 0; return [{ box: [cx - 60, YS - 84, cx + 60, YS + 6], down: q => { grab = q - cx; }, move: q => b.set('x', (X0 - (q - grab)) / P * 100) }];
        },
        draw(c) {
          if (b.pid === 'A') {
            const per = 24, xr = 640, xp = xr - b.v.x * per, y = 128, base = 214;
            D.desk(c, 256);
            D.box(c, 40, base, 920, 14, 3, D.lin(c, 0, base, 0, base + 14, ['#eef2f3', '#a9b4ba']), '#75828a', 1); [90, 910].forEach(q => D.foot(c, q, base + 14, 28));
            D.box(c, 62, 56, 30, base - 56, 4, D.lin(c, 62, 0, 92, 0, ['#5a666e', '#2a3338']), '#171e22', 1); D.box(c, 50, base - 14, 74, 14, 3, '#2f393f', '#171e22', 1);
            D.spring(c, 92, y, xp, y, { coils: 13, amp: 34, lead: 14, lw: 6 });
            D.tape(c, b, { x: xr - 10 * per, y: base - 9, per, from: -10, to: 0, h: 22, every: 2, size: 12, fmt: q => String(-q) }); D.text(c, b, 'cm', xr + 9, base + 5, { size: 12, align: 'left' });
            c.save(); c.setLineDash([5, 5]); D.seg(c, xr, 62, xr, base - 9, 'rgba(23,100,90,.75)', 1.6); c.restore(); D.text(c, b, 'relaxed', xr, 50, { size: 12, color: '#17645a' });
            D.box(c, xp, y - 52, 9, base - y + 38, 2, D.lin(c, xp, 0, xp + 9, 0, D.C.steel), '#3f4a51', 1); D.seg(c, xp, base - 14, xp, base + 8, '#c8402f', 2.4);
            /* force sensor */
            D.box(c, xp + 9, y - 6, 56, 12, 2, D.lin(c, 0, y - 6, 0, y + 6, D.C.steel), '#4a565d', 1);
            D.box(c, xp + 128, y + 26, 26, base - y - 26, 2, D.lin(c, xp + 128, 0, xp + 154, 0, ['#6b7880', '#3a464d']), '#222b30', 1);
            D.box(c, xp + 65, y - 34, 152, 64, 8, D.lin(c, 0, y - 34, 0, y + 30, ['#2f7d72', '#17645a', '#0f4a42']), '#0c3b35', 1.2);
            D.box(c, xp + 77, y - 24, 128, 30, 4, '#0d1a1c', '#0a2a26', 1); D.text(c, b, PL.fixed(Fr, 2) + ' N', xp + 141, y - 8.5, { size: 19, weight: 700, color: D.C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT }); D.text(c, b, 'force sensor', xp + 141, y + 18, { size: 11.5, color: '#cfe6e1', weight: 500, max: 120 });
            /* force against compression, with the work shaded */
            D.screen(c, b, 60, 290, 470, 194, 'Force against compression'); const q = { x: 118, y: 334, w: 392, h: 114, t: 10, xstep: 2, lo: 0, hi: 24, step: 8, ylab: 'F (N)', xlab: 'x (cm)', traces: [] };
            D.plot(c, b, q); const ex = q.x + q.w * b.v.x / 10, ey = q.y + q.h * (1 - Fr / 24);
            c.beginPath(); c.moveTo(q.x, q.y + q.h); c.lineTo(ex, ey); c.lineTo(ex, q.y + q.h); c.closePath(); c.fillStyle = 'rgba(255,200,97,.36)'; c.fill(); D.seg(c, q.x, q.y + q.h, ex, ey, D.C.amber, 3, 'round'); D.dot(c, ex, ey, 4, D.C.amber);
            D.card(c, b, 552, 290, 392, 194, 'Work is the area under the line'); if (b.thumb) return;
            const tx = 590, ty = 452; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 140, ty - 92); c.lineTo(tx + 140, ty); c.closePath(); c.fillStyle = 'rgba(232,169,23,.3)'; c.fill(); c.strokeStyle = '#a87d28'; c.lineWidth = 2; c.stroke();
            D.text(c, b, 'x', tx + 70, ty + 15, { size: 15, style: 'italic', font: 'Georgia,serif' }); D.text(c, b, 'F', tx + 154, ty - 46, { size: 15, style: 'italic', font: 'Georgia,serif' });
            D.text(c, b, 'area = ½ × base × height', 772, 392, { size: 13, align: 'left', weight: 500, max: 154, least: .58 }); D.text(c, b, 'W = ½ F x', 772, 418, { size: 14, align: 'left', weight: 700 });
            return;
          }
          D.desk(c, TOP);
          /* ramp, its stand and the height scale */
          const [ex, ey] = spot(BEND + .575); D.stand(c, ex - 16, ey + 24, TOP + 1, 74);
          D.ruler(c, b, { x: 944, y: YS, per: P / 100, from: 0, to: 24, up: true, w: 20, every: 5, side: 'left' }); D.box(c, 940, YS + 4, 28, TOP - YS - 3, 2, '#2f393f', '#171e22', 1);
          c.save(); c.translate(XB, YS); c.rotate(-RAMP); D.track(c, b, { len: 354, zero: 0, per: P / 100, from: 0, to: 59, stops: 'right', scale: false }); c.restore();
          c.save(); c.translate(44, YS); D.track(c, b, { len: XB - 44, zero: 0, per: P / 100, from: 0, to: (XB - 44) / 6, stops: 'left', scale: false }); c.restore();
          D.foot(c, 80, YS + 28, TOP - YS - 27); D.foot(c, XB - 28, YS + 28, TOP - YS - 27);
          const gx = X0 + GATE * P; D.photogateBack(c, { x: gx, surface: YS, base: TOP + 1 });
          /* launcher */
          const [cx, cy] = spot(s), px = Math.min(X0, spot(Math.min(s, 0))[0]) - 44; D.box(c, 38, YS - 44, 18, 44, 3, D.lin(c, 38, 0, 56, 0, ['#5a666e', '#2a3338']), '#171e22', 1);
          D.spring(c, 56, YS - 21, px - 6, YS - 21, { coils: 11, amp: 10, lead: 5, lw: 2.8 }); D.box(c, px - 6, YS - 36, 6, 34, 1.5, D.lin(c, px - 6, 0, px, 0, D.C.steel), '#3f4a51', .9);
          /* cart: the two axles ride on the track, so it tips where the ramp begins */
          const r1 = spot(s - 27 / P), r2 = spot(s + 27 / P), ang = Math.atan2(r2[1] - r1[1], r2[0] - r1[0]);
          D.cart(c, b, { x: (r1[0] + r2[0]) / 2, y: (r1[1] + r2[1]) / 2, ang, color: 'red', flag: 30, roll });
          D.photogateFront(c, b, { x: gx, surface: YS, blocked: lit });
          if (phase === 'top') { c.save(); c.setLineDash([6, 5]); D.seg(c, cx, cy, 944, cy, '#c8402f', 1.8); D.seg(c, XB, YS, 944, YS, 'rgba(93,110,118,.8)', 1.2); c.restore(); c.fillStyle = '#c8402f'; c.beginPath(); c.moveTo(944, cy); c.lineTo(934, cy - 6); c.lineTo(934, cy + 6); c.closePath(); c.fill(); }
          if (b.thumb) return;
          if (phase === 'ready' && b.v.x) { c.save(); c.setLineDash([4, 4]); D.seg(c, X0 - 44, YS - 66, X0 - 44, YS - 2, '#17645a', 1.4); c.restore(); D.tag(c, b, 'x = ' + PL.fixed(b.v.x, 1) + ' cm', Math.max(74, X0 - 44 - b.v.x * 3), YS - 84); D.arrow(c, b, X0 - 44, YS - 60, px, YS - 60, '#17645a', { lw: 2, head: 9 }); }
          /* energy bars: each is a share of the energy the spring held at the start */
          D.card(c, b, 44, 312, 556, 172, 'Where the energy is now'); const E0 = stored(x(), b.eq), Es = s < 0 ? .5 * b.eq.k * s * s : 0, K = .5 * b.eq.m * v * v, Eg = b.eq.m * G * ramp(s), Et = Math.max(0, E0 - Es - K - Eg);
          [['Spring', Es, COL.s], ['Kinetic', K, COL.k], ['Gravitational', Eg, COL.g], ['Thermal', Et, COL.t]].forEach(([n, e, col], i) => { const y = 350 + i * 32, w = 420 * Math.max(0, Math.min(1, e / E0)); D.text(c, b, b.k < .5 && i === 2 ? 'Gravity' : n, 150, y + 10, { size: 12.5, align: 'right', weight: 500, max: 98 }); D.box(c, 160, y, 420, 20, 3, '#edf2f2', '#d3dddd', 1); if (w > .5) D.box(c, 160, y, w, 20, 3, col); });
          /* the flag, close up */
          D.card(c, b, 620, 312, 336, 172, 'The flag, close up'); const fx = 646, fy = 376; D.box(c, fx, fy, 74, 88, 2, D.lin(c, fx, 0, fx + 74, 0, ['#3a464d', '#1c2429']), '#141b1f', 1); D.seg(c, fx + 37, fy + 3, fx + 37, fy + 85, '#fff', 3);
          D.arrow(c, b, fx + 37, fy - 12, fx, fy - 12, D.C.ink, { lw: 1.6, head: 9, halo: false }); D.arrow(c, b, fx + 37, fy - 12, fx + 74, fy - 12, D.C.ink, { lw: 1.6, head: 9, halo: false }); if (b.k > .62) D.text(c, b, '5.0 cm', fx + 37, fy - 24, { size: 12, halo: '#fff' });
          D.lines(c, b, ['The photogate times how', 'long the flag blocks its', 'beam. The cart moves', '5.0 cm in that time.'], 744, 384, 22, { max: 198 });
        }
      };
    }
  });
})(globalThis.PL);
