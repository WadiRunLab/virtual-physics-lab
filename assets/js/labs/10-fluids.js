/* Lab 10. An unknown liquid, weighed twice: by the push on a submerged block and by the pressure below its surface. */
(function (PL) {
  'use strict';
  const G = PL.g, W = 3.18, AREA = 12, TALL = 10, WOOD = 650;   /* block: weight in N, cross-section in cm2, height in cm */
  const LIQ = [['Ethanol', 789], ['Olive oil', 915], ['Fresh water', 998], ['Ethylene glycol', 1113], ['Glycerin', 1261]];
  const vol = d => AREA * Math.min(d, TALL);                       /* mL displaced at depth d (cm) */
  const rho = eq => LIQ[eq.liq][1], lift = (d, eq) => rho(eq) * G * vol(d) * 1e-6;
  const scale = (d, eq, rnd) => PL.noisy(W - lift(d, eq), 0, .004, rnd), spill = (d, eq, rnd) => d ? PL.noisy(vol(d), .002, .25, rnd) : 0, gauge = (h, eq, rnd) => h ? PL.noisy(rho(eq) * G * h, .002, 3, rnd) : 0;
  const dens = (c, id) => { const p = c.ans(id); return p || null; };

  PL.define({
    n: 10, id: 'fluids', title: 'Buoyancy and pressure in fluids',
    find: 'Identify a mystery liquid by its push on a block, and again by its pressure.',
    stage: 'A metal block on a spring scale, lowered into a can of liquid that overflows into a graduated cylinder',
    goal: 'Measure the density of an unknown liquid in two independent ways, from the buoyant force on a block and from the pressure at different depths, and identify the liquid.',
    background: `<p>A fluid pushes up on anything placed in it. Archimedes’ principle says that this buoyant force equals the weight of the fluid that is displaced:</p>
      <div class="eq">*F*_{b} = *ρ* *g* *V*</div>
      <p>Here *ρ* is the density of the fluid and *V* is the volume of the displaced fluid. A spring scale holding the object then reads less than its weight, so *F*_{b} = *W* − *F*_{s}.</p>
      <p>The push comes from pressure, which grows with depth. A gauge that reads zero at the surface shows, at a depth *h*,</p>
      <div class="eq">*P* = *ρ* *g* *h*</div>
      <p>Both equations contain the density, so the slopes of two very different graphs should lead to the same number.</p>`,
    equipmentList: ['Metal block, 10.0 cm tall, on a spring scale that can be lowered', 'Overflow can. It is filled to the spout again before every reading', 'Graduated cylinder that catches the displaced liquid', 'Tall tanks of the same liquid, and a pressure gauge on a probe', 'The liquid is colored, so you cannot tell what it is by looking'],
    equipment: pick => ({ liq: pick(0, LIQ.length - 1, 1) }),
    model: { rho, LIQ, W },
    thumb: [222, 62, 556],

    parts: [{
      id: 'A', name: 'The buoyant force',
      intro: 'You lower a metal block into a full can. Liquid flows out into the cylinder, and the spring scale reads less and less.',
      steps: [
        'With the <b>depth</b> at 0 the block hangs in air. Record the scale reading as the weight *W*.',
        'Lower the block to the first depth in the table. Record the volume *V* of the displaced liquid and the reading *F*_{s} of the scale.',
        'Repeat for every depth.',
        'Calculate the buoyant force *F*_{b} = *W* − *F*_{s} in each row.'
      ],
      setup: [{ k: 'W', name: 'Weight in air *W*', u: 'N', measure: () => W, rel: .006, hint: 'Set the depth to 0 and copy the reading of the spring scale.' }],
      table: {
        caption: 'Block lowered into the liquid', rows: [2, 4, 6, 8, 10].map(d => ({ d })), again: 'Check that the depth matches the row.',
        cols: [
          { k: 'd', h: 'Depth', p: 'depth', u: 'cm', kind: 'given', dec: 0 },
          { k: 'V', h: '*V*', p: 'volume V', u: 'mL', kind: 'read', measure: (r, c, rnd) => spill(r.d, c.eq, rnd), rel: .02, abs: .8, dec: 1 },
          { k: 'Fs', h: '*F*_{s}', p: 'scale reading', u: 'N', kind: 'read', measure: (r, c, rnd) => scale(r.d, c.eq, rnd), rel: .006, abs: .01, dec: 2 },
          { k: 'Fb', h: '*F*_{b}', p: 'buoyant force', u: 'N', kind: 'calc', calc: (r, c) => { const w = c.setup('A', 'W'); return w != null && r.Fs != null ? w - r.Fs : null; }, rel: .01, abs: .006, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 'V', y: 'Fb', fit: 'line', slopeUnit: 'N/mL', hint: 'Plot the buoyant force *F*_{b} (vertical) against the volume *V* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'N/mL', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'V', 'Fb'), hint: 'Read the slope under your graph. *F*_{b} should be on the vertical axis and *V* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'kg/m^{3}', q: 'The slope equals *ρg*. One mL is 10^{−6} m^{3}, so multiply your slope by 10^{6} to get N/m^{3}, then divide by *g*. What density does this give?', expect: c => { const s = c.slope('A', 'V', 'Fb'); return s ? s * 1e6 / G : null; }, rel: .015, hint: '*ρ* = slope × 10^{6} ÷ 9.80. Most liquids have a density between about 700 and 1400 kg/m^{3}.' },
        { id: 'A3', kind: 'choice', q: '<b>Predict first.</b> At a depth of 10 cm the block is completely under the liquid. If you lower it to 14 cm, the spring scale will read', options: ['less than at 10 cm, because the pressure is greater', 'the same as at 10 cm', 'more than at 10 cm, because there is more liquid above the block', 'zero'], answer: 1, why: 'The block displaces no more liquid, so the buoyant force stays the same. Lower it and see.', hint: 'Does the block displace any more liquid once it is completely under?' },
        { id: 'A4', kind: 'choice', q: 'A steel block and an aluminum block have the same size. Both are completely under water. The buoyant force on the steel block is', options: ['larger, because steel is denser', 'smaller, because steel sinks faster', 'the same', 'zero, because steel does not float'], answer: 2, why: 'They displace the same volume of water. The steel block has more weight, not more lift.', hint: 'Look at *F*_{b} = *ρgV*. Whose density is *ρ*?' }
      ],
      bench: {
        controls: [{ k: 'd', name: 'Depth of the block', u: 'cm', min: 0, max: 14, step: .5, dec: 1, def: 0 }],
        meters: [{ k: 'Fs', name: 'Spring scale', u: 'N', dec: 2 }, { k: 'V', name: 'Liquid in the cylinder', u: 'mL', dec: 1 }, { k: 'd', name: 'Depth', u: 'cm', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Pressure and depth',
      intro: 'Now a small probe goes down into a tank of the same liquid. The gauge shows how much the pressure rises above the pressure at the surface.',
      steps: [
        'Leave the <b>tank</b> on Wide. Set the <b>depth</b> to the first value in the table and record the gauge pressure.',
        'Repeat for every depth.'
      ],
      table: {
        caption: 'Pressure in the wide tank', rows: [0, .04, .08, .12, .16, .2].map(h => ({ h })), again: 'Check that the depth matches the row.',
        cols: [
          { k: 'h', h: '*h*', p: 'depth h', u: 'm', kind: 'given', dec: 3 },
          { k: 'P', h: '*P*', p: 'gauge pressure', u: 'Pa', kind: 'read', measure: (r, c, rnd) => gauge(r.h, c.eq, rnd), rel: .012, abs: 8, dec: 0 }
        ]
      },
      graphs: [{ id: 'B1', x: 'h', y: 'P', fit: 'line', slopeUnit: 'Pa/m', hint: 'Plot *P* (vertical) against *h* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'Pa/m', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'h', 'P'), rel: .015, hint: 'Read the slope under your graph. *P* should be on the vertical axis and *h* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'kg/m^{3}', q: 'The slope equals *ρg*. What density does this give?', expect: c => { const s = c.slope('B', 'h', 'P'); return s ? s / G : null; }, rel: .015, hint: 'Divide your slope by 9.80 m/s^{2}.' },
        { id: 'B3', kind: 'num', u: '%', q: 'What is the percent difference between your two densities? Use the value from Part B as the reference.', expect: c => { const a = dens(c, 'A2'), p = dens(c, 'B2'); return a && p ? PL.percentDiff(a, p) : null; }, abs: .3, rel: .1, wait: 'You need the density from Part A, question 2, and from question 2 here.', hint: 'Percent difference = |density A − density B| ÷ density B × 100.' },
        { id: 'B4', kind: 'choice', q: 'Which liquid is it?', options: LIQ.map(([n, r]) => n + ', ' + r + ' kg/m^{3}'), answer: c => c.eq.liq, why: 'Both of your densities point to it.', hint: 'Compare both of your densities with the list. Which one is closest?' },
        { id: 'B5', kind: 'choice', q: '<b>Predict first.</b> The probe is at the same depth in a narrow tank instead of the wide one. The gauge will read', options: ['less, because there is less liquid in the tank', 'more, because the liquid is squeezed', 'the same', 'zero'], answer: 2, why: 'Pressure depends on the depth and the density, not on the shape of the tank. Change the tank and see.', hint: 'Does *P* = *ρgh* contain the width of the tank?' },
        { id: 'B6', kind: 'num', u: '%', q: 'A block of wood with a density of 650 kg/m^{3} floats in your liquid. What percentage of its volume is under the surface?', expect: c => { const r = dens(c, 'B2'); return r ? WOOD / r * 100 : null; }, rel: .015, wait: 'Answer question 2 first.', hint: 'It floats when *ρ*_{liquid}*gV*_{under} = *ρ*_{wood}*gV*, so the fraction under the surface is *ρ*_{wood} ÷ *ρ*_{liquid}.' }
      ],
      bench: {
        controls: [
          { k: 'tank', type: 'choice', name: 'Tank', def: 'wide', options: [['wide', 'Wide'], ['narrow', 'Narrow'], ['cone', 'Sloping sides']] },
          { k: 'h', name: 'Depth of the probe', u: 'cm', min: 0, max: 20, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'P', name: 'Gauge pressure *P*', u: 'Pa', dec: 0 }, { k: 'h', name: 'Depth *h*', u: 'm', dec: 3 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State the density you found in Part A and in Part B, with units, and name the liquid. How sure are you, and why?', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Use the way pressure grows with depth to explain why a fluid pushes up on a block at all.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A ship made of steel floats, although steel is almost eight times as dense as water. Explain how.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, P = 9, YW = 280, BASE = 437, BX = 494, LIQC = 'rgba(38,128,160,.36)', TOPC = 'rgba(23,92,120,.75)', Y0 = 92, PB = 15, TX = 446;
      let d = 0, Fs = W, V = 0, vis = 0, flow = 0, seen = 0, h = 0, Pr = 0;
      const readA = () => { Fs = scale(b.v.d, b.eq, b.rnd); V = Math.max(0, spill(b.v.d, b.eq, b.rnd)); };
      const showA = () => { b.read('Fs', Fs); b.read('V', V); b.read('d', b.v.d); }, showB = () => { b.read('P', Pr); b.read('h', b.v.h / 100); };
      return {
        part() { if (b.pid === 'A') { d = b.v.d; readA(); vis = V; seen = Math.max(seen, d); showA(); } else { h = b.v.h; Pr = gauge(h / 100, b.eq, b.rnd); showB(); } },
        change(k) { if (b.pid === 'A') { readA(); b.logRun(); ['Fs', 'V'].forEach(q => b.read(q, null, '…')); b.read('d', b.v.d); b.run(); } else { if (k === 'tank') { Pr = gauge(b.v.h / 100, b.eq, b.rnd); showB(); return; } Pr = gauge(b.v.h / 100, b.eq, b.rnd); b.logRun(); b.read('P', null, '…'); b.read('h', b.v.h / 100); b.run(); } },
        pose() { b.v.d = d = 6; V = vis = vol(6); Fs = W - lift(6, b.eq); },
        update(dt) {
          if (b.pid === 'B') { h += Math.max(-22 * dt, Math.min(22 * dt, b.v.h - h)); if (Math.abs(h - b.v.h) < .01) { h = b.v.h; showB(); b.say('Gauge pressure ' + Pr.toFixed(0) + ' pascals'); return false; } return true; }
          const v0 = vis; d += Math.max(-9 * dt, Math.min(9 * dt, b.v.d - d)); seen = Math.max(seen, d);
          const goal = Math.abs(d - b.v.d) < .01 ? V : vol(d); vis += (goal - vis) * Math.min(1, dt * 7); flow = Math.max(0, Math.min(1, (vis - v0) / dt / 30));
          if (Math.abs(d - b.v.d) < .01 && Math.abs(vis - V) < .15) { d = b.v.d; vis = V; flow = 0; showA(); b.say('Spring scale ' + Fs.toFixed(2) + ' newtons, volume ' + V.toFixed(1) + ' milliliters'); return false; }
          return true;
        },
        handles() {
          if (b.pid === 'A') { const y = YW + b.v.d * P; let g = 0; return [{ box: [BX - 34, y - TALL * P - 50, BX + 34, y + 4], down: (_, q) => { g = q - y; }, move: (_, q) => b.set('d', (q - g - YW) / P) }]; }
          const y = Y0 + b.v.h * PB; let g = 0; return [{ x: TX, y, r: 34, down: (_, q) => { g = q - y; }, move: (_, q) => b.set('h', (q - g - Y0) / PB) }];
        },
        draw(c) {
          D.room(c, BASE); const glass = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = 'rgba(96,120,130,.95)'; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.stroke(); };
          if (b.pid === 'A') {
            const bot = YW + d * P, top = bot - TALL * P, hook = top - 46, x1 = BX - 74, x2 = BX + 74, gx = 604, gw = 44, gy = BASE - 9, ml = .9;
            D.stand(c, 330, 12, BASE + 1, 104); D.clamp(c, 330, hook - 131, BX - 330); D.box(c, BX - 4, hook - 135, 8, 16, 2, '#5a666e', '#2a3338', 1);
            /* spring scale */
            D.box(c, BX - 17, hook - 122, 34, 110, 6, D.lin(c, BX - 17, 0, BX + 17, 0, ['#e9eef0', '#ffffff', '#ccd5d9']), '#6d7a82', 1.2); c.strokeStyle = '#5d6e76'; c.lineWidth = 1; for (let i = 0; i <= 8; i++) D.seg(c, BX - 17, hook - 102 + i * 10, BX - 17 + (i % 2 ? 7 : 12), hook - 102 + i * 10, '#46535a', 1);
            [0, 1, 2, 3, 4].forEach(i => D.text(c, b, String(i), BX + 2, hook - 102 + i * 20, { f: Math.min(D.fs(b, 10), 18), weight: 600 })); const py = hook - 102 + Fs * 20; D.box(c, BX - 21, py - 1.6, 42, 3.2, 1, '#c8402f'); if (b.k > .62) D.text(c, b, 'N', BX, hook - 114, { size: 10, weight: 700, color: D.C.soft });
            D.seg(c, BX, hook - 12, BX, top, '#46535a', 1.8);
            /* can and liquid behind the block */
            c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x1, YW - 16, x2 - x1, BASE - 6 - YW + 16);
            D.box(c, BX - 26, top, 52, TALL * P, 3, D.lin(c, BX - 26, 0, BX + 26, 0, ['#8d9aa1', '#eef3f5', '#c0cace', '#6f7c84']), '#4e5a61', 1.2); for (let i = 1; i < 10; i++) D.seg(c, BX + 26, bot - i * P, BX + 26 - (i === 5 ? 13 : 8), bot - i * P, 'rgba(40,55,62,.7)', 1);
            c.fillStyle = LIQC; c.fillRect(x1 + 1, YW, x2 - x1 - 2, BASE - 7 - YW); D.seg(c, x1 + 1, YW, x2 - 1, YW, TOPC, 1.8);
            glass([[x1, YW - 18], [x1, BASE - 6], [x2, BASE - 6], [x2, YW + 9]]); glass([[x2, YW - 18], [x2, YW - 3]]);
            /* spout, stream, cylinder */
            c.fillStyle = LIQC; c.beginPath(); c.moveTo(x2 - 1, YW); c.lineTo(x2 + 30, YW + 9); c.lineTo(x2 + 30, YW + 15); c.lineTo(x2 - 1, YW + 8); c.closePath(); if (flow > .02) c.fill();
            glass([[x2, YW + 9], [x2 + 30, YW + 17]]); glass([[x2, YW - 3], [x2 + 32, YW + 6]]);
            const full = gy - vis * ml; if (flow > .02) { c.strokeStyle = 'rgba(38,128,160,.6)'; c.lineWidth = 2 + 4 * flow; c.lineCap = 'round'; c.beginPath(); c.moveTo(x2 + 30, YW + 12); c.quadraticCurveTo(gx + 14, YW + 16, gx + 17, Math.min(full, YW + 40)); c.lineTo(gx + 17, full); c.stroke(); }
            c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(gx, gy - 132, gw, 132); c.fillStyle = LIQC; c.fillRect(gx + 1, full, gw - 2, gy - full); if (vis > .5) D.seg(c, gx + 1, full, gx + gw - 1, full, TOPC, 1.8);
            glass([[gx, gy - 134], [gx, gy], [gx + gw, gy], [gx + gw, gy - 134]]); D.box(c, gx - 10, gy, gw + 20, 8, 3, '#b8c6cb', '#75828a', 1);
            for (let v = 0; v <= 140; v += 10) { const y = gy - v * ml, big = v % 50 === 0; D.seg(c, gx + gw - (big ? 16 : 9), y, gx + gw - 2, y, '#33515c', big ? 1.5 : 1); if (big && v) D.text(c, b, String(v), gx + gw + 5, y, { size: 11, align: 'left', color: D.C.soft }); } D.text(c, b, 'mL', gx + gw + 5, gy - 128, { size: 11, align: 'left', color: D.C.soft });
            if (b.thumb) return;
            if (d > 0) { D.arrow(c, b, BX - 48, YW, BX - 48, bot, '#17645a', { lw: 1.8, head: 8 }); D.seg(c, BX - 56, bot, BX - 26, bot, '#17645a', 1.4); }
            /* forces on the block */
            D.card(c, b, 16, 54, 252, 376, 'Forces on the block'); const k = 33, ox = 142, oy = 246, w = W * k, fb = lift(d, b.eq) * k, fs = w - fb;
            D.box(c, ox - 26, oy - 26, 52, 52, 3, D.lin(c, ox - 26, 0, ox + 26, 0, ['#8d9aa1', '#eef3f5', '#6f7c84']), '#4e5a61', 1.2);
            D.arrow(c, b, ox, oy + 26, ox, oy + 26 + w, D.C.accel, { label: 'W' }); D.arrow(c, b, ox - 15, oy - 26, ox - 15, oy - 26 - fs, D.C.force, { label: 'F_s' }); if (fb > 2) D.arrow(c, b, ox + 15, oy - 26, ox + 15, oy - 26 - fb, '#1f5fae', { label: 'F_b', head: 12 });
            /* the scale reading against depth */
            D.screen(c, b, 706, 54, 280, 376, 'Spring scale'); const q = { x: 750, y: 100, w: 218, h: 284, t: 14, xstep: 2, lo: 0, hi: 4, step: 1, dec: 0, ylab: 'F_s (N)', xlab: 'depth (cm)' }, line = [];
            for (let i = 0; i <= seen + 1e-6; i += .5) line.push([i, W - lift(i, b.eq)]); D.plot(c, b, Object.assign(q, { traces: [{ pts: line, col: D.C.amber, live: false }] })); D.dot(c, q.x + q.w * d / 14, q.y + q.h * (1 - (W - lift(d, b.eq)) / 4), 5, D.C.amber, '#0d1a1c', 1.5);
            return;
          }
          /* pressure tank */
          const half = b.v.tank === 'narrow' ? () => 52 : b.v.tank === 'cone' ? y => 190 - (y - Y0) * .36 : () => 160, YB = BASE - 8, l = y => TX - half(y), r = y => TX + half(y), yp = Y0 + h * PB;
          c.beginPath(); c.moveTo(l(Y0), Y0); c.lineTo(l(YB), YB); c.lineTo(r(YB), YB); c.lineTo(r(Y0), Y0); c.closePath(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.fillStyle = D.lin(c, 0, Y0, 0, YB, ['rgba(38,128,160,.26)', 'rgba(20,84,112,.62)']); c.fill(); D.seg(c, l(Y0), Y0, r(Y0), Y0, TOPC, 2);
          if (h > .3) { c.fillStyle = 'rgba(255,255,255,.26)'; c.fillRect(TX - 15, Y0, 30, yp - Y0 - 8); c.save(); c.setLineDash([5, 5]); [-15, 15].forEach(q => D.seg(c, TX + q, Y0, TX + q, yp - 8, 'rgba(255,255,255,.75)', 1.2)); c.restore(); }
          glass([[l(Y0 - 22), Y0 - 22], [l(YB), YB], [r(YB), YB], [r(Y0 - 22), Y0 - 22]]);
          D.ruler(c, b, { x: 218, y: Y0, per: PB, from: 0, to: 22, w: 22, every: 5 }); if (!b.thumb) { D.text(c, b, 'cm', 214, Y0 - 20, { size: 11, color: D.C.soft, align: 'right' }); c.save(); c.setLineDash([6, 5]); D.seg(c, 240, yp, TX - 16, yp, '#c8402f', 1.6); D.seg(c, 240, Y0, l(Y0), Y0, 'rgba(93,110,118,.8)', 1.2); c.restore(); }
          /* probe, tube and gauge */
          c.strokeStyle = '#2f3a41'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(TX, yp - 6); c.lineTo(TX, 40); c.quadraticCurveTo(TX, 22, TX + 24, 22); c.lineTo(672, 22); c.quadraticCurveTo(700, 22, 700, 50); c.lineTo(700, 118); c.lineTo(722, 118); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.4; c.stroke();
          D.box(c, TX - 15, yp - 9, 30, 18, 6, D.lin(c, TX - 15, 0, TX + 15, 0, D.C.brass), '#6b4d15', 1.2); D.dot(c, TX, yp, 3.6, '#c8402f', '#7a2116', .8);
          D.shadow(c, 846, 178, 120, 9, .25); D.box(c, 718, 62, 262, 112, 12, D.lin(c, 0, 62, 0, 174, ['#2f7d72', '#17645a', '#0f4a42']), '#0c3b35', 1.4); D.box(c, 734, 78, 230, 62, 6, '#0d1a1c', '#0a2a26', 1.2);
          if (b.thumb) return;
          D.text(c, b, Pr && b.running ? '…' : PL.fixed(Pr, 0) + ' Pa', 849, 111, { size: 36, weight: 700, color: D.C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT }); D.text(c, b, 'pressure gauge, zero at the surface', 849, 157, { size: 11.5, color: '#cfe6e1', weight: 500, max: 230 });
          D.card(c, b, 718, 200, 262, 226, 'What the gauge feels'); const zx = 772, zy = 246; D.box(c, zx, zy, 40, 128, 0, D.lin(c, 0, zy, 0, zy + 128, ['rgba(38,128,160,.3)', 'rgba(20,84,112,.7)']), 'rgba(23,92,120,.8)', 1); D.box(c, zx - 4, zy + 128, 48, 10, 3, D.lin(c, zx, 0, zx + 40, 0, D.C.brass), '#6b4d15', 1);
          [18, 58, 98].forEach(q => D.arrow(c, b, zx + 20, zy + q - 12, zx + 20, zy + q + 16, '#fff', { lw: 2.6, head: 10, halo: false })); D.arrow(c, b, zx - 16, zy + 64, zx - 16, zy + 126, D.C.ink, { lw: 1.4, head: 8, halo: false }); D.arrow(c, b, zx - 16, zy + 64, zx - 16, zy, D.C.ink, { lw: 1.4, head: 8, halo: false }); D.text(c, b, 'h', zx - 28, zy + 64, { size: 14, style: 'italic', font: 'Georgia,serif' });
          D.lines(c, b, ['The liquid straight', 'above the probe', 'presses on it with', 'all its weight.'], 828, 278, 21, { max: 146 }); D.text(c, b, 'Twice the depth, twice the weight.', 849, 408, { size: 12, weight: 600, max: 226 });
        }
      };
    }
  });
})(globalThis.PL);
