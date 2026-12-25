/* Lab 18. Light that bends at the flat side of a half-round block, then the images of a lens. */
(function (PL) {
  'use strict';
  const F = PL.frac, RAD = Math.PI / 180, WIDE = 5, LIGHT = 3e8;                              /* WIDE: width of the light cone at the lens, cm */
  const MAT = [['Ice', 1.31], ['Fluorite', 1.43], ['Crown glass', 1.52], ['Flint glass', 1.66], ['Zircon', 1.92], ['Diamond', 2.42]];
  const image = (d, f) => 1 / (1 / f - 1 / d), len = eq => 100 / eq.P, fifth = x => Math.round(5 * x) / 5;      /* image distance and focal length in cm */
  const bend = (a, eq) => Math.asin(Math.sin(a * RAD) / MAT[eq.m][1]) / RAD, edge = eq => Math.asin(1 / MAT[eq.m][1]) / RAD;
  const deg = (x, rnd) => PL.noisy(x, 0, .15, rnd), focus = (d, eq, rnd) => rnd ? fifth(PL.noisy(image(d, len(eq)), .004, 0, rnd)) : image(d, len(eq));
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null, nearest = n => MAT.reduce((best, q, i) => Math.abs(q[1] - n) < Math.abs(MAT[best][1] - n) ? i : best, 0);

  PL.define({
    n: 18, id: 'lenses', title: 'Lenses and refraction',
    find: 'Bend a laser beam in a clear block, find out what the block is made of, then make images with a lens.',
    stage: 'A laser beam that enters a half-round clear block and bends, with a scale in degrees around it',
    goal: 'Measure how much light bends when it enters a clear block and use it to identify the material. Then find the focal length of a lens from the images it makes.',
    background: `<p>Light travels more slowly in glass than in air, and this makes a beam bend at the surface. The index of refraction *n* tells how much slower it is: *v* = *c*/*n*. Snell’s law connects the two angles, both measured from the normal. For light that goes from air into a material with index *n*, it says</p>
      <div class="eq">sin *θ*_{1} = *n* sin *θ*_{2}</div>
      <p>Light that comes from inside the material bends away from the normal when it leaves. At the critical angle *θ*_{c}, the beam that leaves runs along the surface. Beyond it, all of the light is reflected back inside:</p>
      <div class="eq">sin *θ*_{c} = ${F('1', '*n*')}</div>
      <p>A lens uses refraction to bring light together. A converging lens is thicker in the middle. Its focal length *f*, the distance of the object *d*_{o} and the distance of the image *d*_{i} follow the thin lens equation:</p>
      <div class="eq">${F('1', '*d*_{o}')} + ${F('1', '*d*_{i}')} = ${F('1', '*f*')}</div>
      <p>Opticians label a lens with its power *P* = 1/*f*, with *f* in meters. The unit is the diopter: 1 D = 1 m^{−1}. A diverging lens is thinner in the middle, spreads light apart and has a negative power.</p>`,
    equipmentList: ['Laser on an arm that swings around a fixed scale in degrees', 'Half-round block of an unknown clear material', 'Optical bench with a lit arrow, a lens and a screen', 'Converging lens and diverging lens with their power on the label', 'Sensor that tells how sharp the image is'],
    equipment: pick => ({ m: pick.from([1, 2, 3, 4]), P: pick(6.25, 10, .25), h: pick(1.6, 2.4, .1) }),
    model: { image, bend, edge, MAT },
    thumb: [130, 84, 470], thumbValues: { a: 48 },

    parts: [{
      id: 'A', name: 'Refraction',
      intro: 'A laser beam hits the middle of the flat side of a half-round block. It bends there. It leaves through the round side without bending, because it meets that side straight on.',
      steps: [
        'Leave the block with its <b>flat side first</b>. Set the <b>angle of incidence</b> *θ*_{1} to the first value in the table and record the angle of refraction *θ*_{2}. Repeat for every value.',
        'Calculate the sine of both angles. Your calculator has to be in degree mode.'
      ],
      table: {
        caption: 'From air into the block', rows: [10, 20, 30, 40, 50, 60].map(a1 => ({ a1 })), again: 'Check that the flat side comes first and that the angle of incidence matches the row.',
        cols: [
          { k: 'a1', h: '*θ*_{1}', p: 'angle of incidence', u: '°', kind: 'given', dec: 0 },
          { k: 'a2', h: '*θ*_{2}', p: 'angle of refraction', u: '°', kind: 'read', measure: (r, c, rnd) => deg(bend(r.a1, c.eq), rnd), rel: 0, abs: .7, dec: 1 },
          { k: 's1', h: 'sin *θ*_{1}', kind: 'calc', calc: r => Math.sin(r.a1 * RAD), rel: .006, abs: .001, dec: 3 },
          { k: 's2', h: 'sin *θ*_{2}', kind: 'calc', calc: r => r.a2 != null ? Math.sin(r.a2 * RAD) : null, rel: .008, abs: .001, dec: 3 }
        ]
      },
      graphs: [{ id: 'A1', x: 's2', y: 's1', fit: 'line', slopeUnit: '', hint: 'Plot sin *θ*_{1} (vertical) against sin *θ*_{2} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', q: 'The slope of your graph is the index of refraction *n* of the block. What is it?', expect: c => c.slope('A', 's2', 's1'), rel: .01, hint: 'Read the slope under your graph. sin *θ*_{1} should be on the vertical axis and sin *θ*_{2} on the horizontal axis.' },
        { id: 'A2', kind: 'choice', q: 'What is the block made of?', options: MAT.map(m => m[0] + ', *n* = ' + m[1].toFixed(2)), answer: c => { const n = c.ans('A1') || c.slope('A', 's2', 's1'); return n ? nearest(n) : c.eq.m; }, why: 'The index of refraction is a fingerprint of a clear material.', hint: 'Look for the index that is closest to your slope.' },
        { id: 'A3', kind: 'num', u: 'm/s', q: 'How fast does light travel in the block? Use *c* = 3.00 × 10^{8} m/s. (Type 1.5 × 10^{8} as 1.5e8.)', expect: c => { const n = c.ans('A1'); return n ? LIGHT / n : null; }, rel: .012, wait: 'Answer question 1 first.', hint: '*v* = *c*/*n*, with your value of *n*. The answer has to be less than *c*.' },
        { id: 'A4', kind: 'choice', q: 'When the beam goes from air into the block, it bends', options: ['toward the normal, because light is slower in the block', 'toward the normal, because light is faster in the block', 'away from the normal, because light is slower in the block', 'not at all, because the block is clear'], answer: 0, why: 'When light leaves the block, it is the other way around: it bends away from the normal.', hint: 'Compare *θ*_{2} with *θ*_{1} in your table. Which one is smaller?' },
        { id: 'A5', kind: 'predict', u: '°', q: 'Now turn the block so that its <b>round side comes first</b>. The beam meets the flat side from the inside. Use your *n* to predict the critical angle. Then turn up the angle until the beam behind the block is gone, and record that angle.', expect: c => { const n = c.ans('A1'); return n > 1 ? Math.asin(1 / n) / RAD : null; }, rel: .012, abs: .2, truth: c => edge(c.eq), mrel: 0, mabs: 1, hint: 'sin *θ*_{c} = 1/*n*. Use the inverse sine on your calculator.', again: 'The beam does not disappear at that angle. Start at a small angle and go up in small steps until there is no refracted beam.' },
        { id: 'A6', kind: 'choice', q: 'Light can travel many kilometers inside a thin glass fiber. Why does it not leak out through the side?', options: ['The fiber is painted black on the outside', 'The light hits the side at more than the critical angle, so all of it is reflected', 'The light is too fast to turn', 'The glass absorbs the light that tries to leave'], answer: 1, why: 'This is total internal reflection. It carries internet traffic and lets doctors look inside the body.', hint: 'What happened to the beam in question 5 beyond the critical angle?' }
      ],
      bench: {
        controls: [
          { k: 'side', type: 'choice', name: 'Block', def: 'flat', options: [['flat', 'Flat side first'], ['round', 'Round side first']] },
          { k: 'a', name: 'Angle of incidence *θ*_{1}', u: '°', min: 0, max: 80, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'a2', name: 'Angle of refraction *θ*_{2}', u: '°', dec: 1 }, { k: 'a1', name: 'Angle of incidence *θ*_{1}', u: '°', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Images of a lens',
      intro: 'The lens stands still in the middle of the bench. You place the lit arrow on one side and look for its sharp image on the other side.',
      steps: [
        'Use the <b>converging</b> lens. Set the <b>object distance</b> to the first value in the table. Move the <b>screen</b> until the image is as sharp as possible, and record the screen distance as the image distance *d*_{i}.',
        'Repeat for every object distance.',
        'Calculate 1/*d*_{o} and 1/*d*_{i}.'
      ],
      table: {
        caption: 'Sharp images of the converging lens', rows: [24, 30, 40, 50, 60, 80].map(dO => ({ dO })), again: 'Use the converging lens, set the object distance of the row, and move the screen until the sharpness is as high as possible.',
        cols: [
          { k: 'dO', h: '*d*_{o}', p: 'object distance', u: 'cm', kind: 'given', dec: 0 },
          { k: 'dI', h: '*d*_{i}', p: 'image distance', u: 'cm', kind: 'read', measure: (r, c, rnd) => focus(r.dO, c.eq, rnd), rel: .018, abs: .3, dec: 1 },
          { k: 'x', h: '1/*d*_{o}', u: '1/cm', kind: 'calc', calc: r => 1 / r.dO, rel: .01, dec: 4 },
          { k: 'y', h: '1/*d*_{i}', u: '1/cm', kind: 'calc', calc: r => r.dI ? 1 / r.dI : null, rel: .01, dec: 4 }
        ]
      },
      graphs: [{ id: 'B1', x: 'x', y: 'y', fit: 'line', slopeUnit: '', hint: 'Plot 1/*d*_{i} (vertical) against 1/*d*_{o} (horizontal), and add a straight line of best fit. Look at the slope and at the intercept.' }],
      questions: [
        { id: 'B1', kind: 'num', q: 'What is the slope of your graph? The thin lens equation says it should be −1.', expect: c => c.slope('B', 'x', 'y'), rel: .015, abs: .003, hint: 'Read the slope under your graph, and do not forget its sign. 1/*d*_{i} should be on the vertical axis.' },
        { id: 'B2', kind: 'num', u: '1/cm', q: 'What is the intercept, the place where your line meets the vertical axis?', expect: c => { const f = c.fit('B', 'x', 'y'); return f ? f.b : null; }, rel: .012, hint: 'Read the intercept under your graph. It should be larger than any of your values of 1/*d*_{i}.' },
        { id: 'B3', kind: 'num', u: 'cm', q: 'At the intercept, 1/*d*_{o} is zero, so 1/*d*_{i} = 1/*f*. What is the focal length of the lens?', expect: c => { const y = c.ans('B2'); return y ? 1 / y : null; }, rel: .012, wait: 'Answer question 2 first.', hint: 'Divide 1 by the intercept.' },
        { id: 'B4', kind: 'num', u: '%', q: 'The label on the lens gives its power *P* in diopters. What is the percent difference between your focal length and the one from the label?', expect: c => pct(c.ans('B3'), len(c.eq)), abs: .25, rel: .1, wait: 'Answer question 3 first.', hint: 'First find *f* = 1/*P* from the label. It comes out in meters, so multiply by 100 to get centimeters.' },
        { id: 'B5', kind: 'predict', u: 'cm', q: 'Use your focal length to predict the image distance for *d*_{o} = 35 cm. Then find the sharp image on the bench.', expect: c => { const f = c.ans('B3'); return f ? image(35, f) : null; }, rel: .015, truth: c => image(35, len(c.eq)), mrel: .018, mabs: .3, hint: '1/*d*_{i} = 1/*f* − 1/*d*_{o}. Calculate the right side first, and then take 1 divided by the result.', again: 'The image is not sharpest there. Use the converging lens, set the object to 35 cm and look for the highest sharpness.' },
        { id: 'B6', kind: 'choice', q: 'Change to the <b>diverging</b> lens and slide the screen along the bench. What do you find?', options: ['The image is sharp at the same place as before', 'The image is sharp, but upright', 'There is no sharp image anywhere, because this lens spreads the light apart', 'The image is sharp only when the screen touches the lens'], answer: 2, why: 'A diverging lens makes a virtual image of a real object. You see it when you look through the lens. Glasses for nearsighted people use such lenses.', hint: 'Switch on the rays. Do they ever meet on the side of the screen?' }
      ],
      bench: {
        controls: [
          { k: 'rays', type: 'toggle', name: 'Show rays', def: false },
          { k: 'kind', type: 'choice', name: 'Lens', def: 'c', options: [['c', 'Converging'], ['d', 'Diverging']] },
          { k: 'dO', name: 'Object distance *d*_{o}', u: 'cm', min: 5, max: 80, step: 1, dec: 0, def: 70 },
          { k: 'dI', name: 'Screen distance', u: 'cm', min: 8, max: 70, step: .2, dec: 1, def: 50 }
        ],
        meters: [{ k: 'sharp', name: 'Sharpness', u: '%', dec: 0 }, { k: 'dI', name: 'Screen distance', u: 'cm', dec: 1 }, { k: 'dO', name: 'Object distance *d*_{o}', u: 'cm', dec: 0 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'What is the block made of? Give the index of refraction from your graph, and tell how the critical angle supports your answer.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Give the focal length of the lens with its unit. How well does it agree with the label? How does the image move when the object comes closer to the lens?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A magnifying glass is a converging lens. How far from a stamp do you have to hold it to see a large upright image? Try it with the rays on the bench, and explain.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, A = () => b.pid === 'A', CX = 350, CY = 257, R = 212, RB = 106, X0 = 382, P = 4.3, AX = 206, V = 22, RY = 368, H = 122;   /* A: table; B: lens, units per cm along the bench and up, height of the axis and of the rail */
      let a = 0, out = 0, shift = 1, patch = 0, sharp = 0; const seen = [], RAY = ['#d1480f', '#17645a', '#1f5fae'], n = () => MAT[b.eq.m][1];
      const after = t => { const s = Math.sin(t * RAD) * (b.v.side === 'flat' ? 1 / n() : n()); return s >= 1 ? null : Math.asin(s) / RAD; };
      const read = () => { const t = after(b.v.a); out = t == null ? null : b.v.a ? deg(t, b.rnd) : 0; }, inv = () => ((b.v.kind === 'c' ? 1 : -1) / len(b.eq) - 1 / b.v.dO) / shift;
      const look = () => { patch = WIDE * Math.abs(1 - b.v.dI * inv()); sharp = 100 / (1 + (patch / .2) ** 2); };
      const show = () => { if (A()) { b.read('a2', out, out == null ? 'none' : null); b.read('a1', b.v.a); return; } b.read('sharp', sharp); b.read('dI', b.v.dI); b.read('dO', b.v.dO); };
      const mark = () => { if (b.v.side !== 'flat' || out == null) return; const i = seen.findIndex(p => p[0] === b.v.a); if (i < 0) seen.push([b.v.a, out]); else seen[i][1] = out; };
      return {
        part() { if (A()) { a = b.v.a; read(); } else look(); show(); },
        change(k) {
          if (A()) { read(); b.logRun(); b.read('a2', null, '…'); b.read('a1', b.v.a); b.run(); return; }
          if (k === 'rays') return; if (k === 'dO' || k === 'kind') shift = 1 + .004 * PL.gauss(b.rnd); look(); b.logRun(); show();
        },
        pose() { a = b.v.a; },
        update(dt) { const d = b.v.a - a, s = 75 * dt; if (Math.abs(d) > s) { a += Math.sign(d) * s; return true; } a = b.v.a; if (a) mark(); show(); b.say(out == null ? 'No refracted beam' : 'Angle of refraction ' + out.toFixed(1) + ' degrees'); return false; },
        handles() {
          if (A()) return [{ x: CX - 162 * Math.cos(a * RAD), y: CY - 162 * Math.sin(a * RAD), r: 40, move(x, y) { b.set('a', Math.atan2(CY - y, Math.max(1, CX - x)) / RAD); } }];
          const xo = X0 - b.v.dO * P, xs = X0 + b.v.dI * P; let g = 0;
          return [{ box: [xo - 28, AX - 90, xo + 28, RY + 26], down: p => { g = p - xo; }, move: p => b.set('dO', (X0 - p + g) / P) }, { box: [xs - 28, AX - 60, xs + 28, RY + 26], down: p => { g = p - xs; }, move: p => b.set('dI', (p - g - X0) / P) }];
        },
        draw(c) {
          if (A()) {
            D.top(c); const sm = b.k < .5, flat = b.v.side === 'flat', at = (side, q, r) => [CX + side * r * Math.cos(q * RAD), CY + side * r * Math.sin(q * RAD)];   /* side -1: up on the left, side 1: down on the right */
            const beam = (p, q, light) => { D.seg(c, p[0], p[1], q[0], q[1], 'rgba(230,45,30,' + (.22 * light).toFixed(3) + ')', 9, 'round'); D.seg(c, p[0], p[1], q[0], q[1], 'rgba(223,42,28,' + light.toFixed(3) + ')', 2.8, 'round'); };
            D.dot(c, CX, CY, R - 24, D.rad(c, CX - 70, CY - 90, 20, CX, CY, R, ['#f7fafa', '#e2e9ea', '#c4d0d3']), null); c.beginPath(); c.arc(CX, CY, R, 0, 7); c.arc(CX, CY, R - 26, 7, 0, true); c.closePath(); c.fillStyle = D.C.tape; c.fill(); [R, R - 26].forEach(r => D.dot(c, CX, CY, r, null, 'rgba(90,70,10,.5)', 1));
            if (!b.thumb) { c.strokeStyle = '#3b3313'; c.lineWidth = Math.max(.8, .6 / b.k); c.beginPath(); for (let q = 0; q < 360; q += sm ? 10 : 2) { const x = Math.cos(q * RAD), y = Math.sin(q * RAD), r = R - (q % 10 ? 8 : 14); c.moveTo(CX + (R - 1) * x, CY + (R - 1) * y); c.lineTo(CX + r * x, CY + r * y); } c.stroke(); const st = sm ? 30 : 10; for (let q = 0; q < 360; q += st) { const w = q % 180, v = Math.min(w, 180 - w), r = R + (sm ? 20 : 13); if (sm && v === 90) continue; D.text(c, b, String(v), CX + r * Math.cos(q * RAD), CY + r * Math.sin(q * RAD), { size: 11.5, color: D.C.soft }); } }
            const glass = () => { c.beginPath(); c.arc(CX, CY, RB, flat ? -Math.PI / 2 : Math.PI / 2, flat ? Math.PI / 2 : Math.PI * 1.5); c.closePath(); }; glass(); c.fillStyle = D.lin(c, CX - RB, CY - RB, CX + RB, CY + RB, ['rgba(196,232,243,.92)', 'rgba(138,198,219,.85)', 'rgba(170,216,232,.9)']); c.fill(); c.strokeStyle = '#4a8296'; c.lineWidth = 1.8; c.stroke();
            c.save(); c.setLineDash([7, 6]); D.seg(c, CX - 178, CY, CX + 178, CY, '#5d6e76', 1.7); c.restore();
            const t2 = after(a), c1 = Math.cos(a * RAD) * (flat ? 1 : n()), c2 = t2 == null ? 0 : Math.cos(t2 * RAD) * (flat ? n() : 1), back = t2 == null ? 1 : ((c1 - c2) / (c1 + c2)) ** 2, O = [CX, CY], up = [CX - (R - 27) * Math.cos(a * RAD), CY + (R - 27) * Math.sin(a * RAD)];
            if (a > 1) beam(O, up, Math.max(.16, back)); beam(at(-1, a, 134), O, 1); if (t2 != null) { const e = at(1, t2, R - 13); beam(O, e, Math.max(.3, 1 - back)); D.dot(c, e[0], e[1], 13, D.rad(c, e[0], e[1], 1, e[0], e[1], 13, ['rgba(255,60,40,.8)', 'rgba(255,60,40,0)'])); D.dot(c, e[0], e[1], 4.4, '#fff', '#df2a1c', 2.3); }
            c.lineWidth = 3; if (a > 2) { c.strokeStyle = D.C.blue[1]; c.beginPath(); c.arc(CX, CY, 50, Math.PI, Math.PI + a * RAD); c.stroke(); } if (t2 > 2) { c.strokeStyle = D.C.green[1]; c.beginPath(); c.arc(CX, CY, 50, 0, t2 * RAD); c.stroke(); }
            [[a, -1, 'θ_1', D.C.blue[1]], [t2, 1, 'θ_2', D.C.green[1]]].forEach(([q, side, s, col]) => { if (!(q > 2)) return; const r = Math.max(74, D.fs(b, 15) * 1.2 / (q * RAD)); if (r < 172) { const p = at(side, q / 2, r); D.text(c, b, s, p[0], p[1], { size: 16, weight: 700, color: col, halo: '#e6f0f3' }); } });
            c.save(); c.translate(CX, CY); c.rotate(a * RAD); D.box(c, -190, -14, 58, 28, 5, D.lin(c, 0, -14, 0, 14, ['#566169', '#2b343a', '#1c2429']), '#11171a', 1.2); D.box(c, -134, -6, 8, 12, 2, '#b8c3c8', '#4a565d', .9); c.restore(); if (b.thumb) return;
            if (t2 == null) D.tag(c, b, 'all light is reflected', 520, 76, { size: 13, color: '#a3271a', align: 'left', lo: 420 }); D.text(c, b, 'normal', CX + 140, CY - 13, { size: 12.5, color: D.C.soft, halo: '#e6edee' });
            D.meter(c, b, 716, 58, 268, 104, 'Refracted beam', b.running ? '…' : out == null ? 'none' : PL.fixed(out, 1) + '°', { size: 33 });
            D.screen(c, b, 716, 174, 268, 212, sm ? '' : 'Your readings'); const g = { x: 772, y: sm ? 200 : 218, w: 190, h: sm ? 98 : 116, t: 80, xstep: 20, lo: 0, hi: 60, step: 20, dec: 0, below: true, ylab: 'θ_2 (°)', xlab: 'θ_1 (°)', traces: [] }; D.plot(c, b, g); seen.forEach(s => D.dot(c, g.x + g.w * s[0] / g.t, g.y + g.h * (1 - s[1] / g.hi), Math.max(4.4, 2.1 / b.k), D.C.amber, '#0d1a1c', 1.2));
            D.card(c, b, 716, 398, 268, 84, sm ? '' : 'Block'); D.text(c, b, sm ? 'n = ?' : 'unknown clear material', 850, sm ? 440 : 452, { size: 16, weight: 700, color: '#17645a', max: 236 }); return;
          }
          /* optical bench from the side */
          D.room(c, 432); const v = b.v, xo = X0 - v.dO * P, xs = X0 + v.dI * P, yo = b.eq.h * V, q = inv(), con = v.kind === 'c', f = (con ? 1 : -1) * len(b.eq);
          [70, 640].forEach(x => D.foot(c, x, RY + 22, 44)); D.box(c, 26, RY, 666, 26, 3, D.lin(c, 0, RY, 0, RY + 26, ['#f1f5f6', '#bcc7cc', '#87949b']), '#56636b', 1); D.tape(c, b, { x: X0 - 81 * P, y: RY + 4, per: P, from: -81, to: 71, h: 20, every: 10, fmt: s => String(Math.abs(s)) }); D.text(c, b, 'distance from the lens, in cm', 356, 462, { size: 12.5, color: '#c9d6d9', max: 560 });
          c.save(); c.setLineDash([9, 6]); D.seg(c, 34, AX, 690, AX, 'rgba(38,52,59,.42)', 1.3); c.restore();
          if (v.rays) {
            const far = 688 - X0, meet = q > 0 ? P / q : 0;
            [-yo, 0, yo * f / (v.dO - f)].forEach((m, i) => { if (!(Math.abs(m) < H - 4)) return; const s = (yo / v.dO - m * q) / P, L1 = v.dI * P, y1 = m + s * L1, stop = y1 >= -52 && y1 <= 124; let L = stop ? L1 : meet && meet < far ? Math.min(far, meet + 70) : far; if (Math.abs(m + s * L) > 190) L = (190 * Math.sign(s) - m) / s; D.ray(c, xo, AX - yo, X0, AX + m, RAY[i], 2.2, .4); D.ray(c, X0, AX + m, X0 + L, AX + m + s * L, RAY[i], 2.2, .5); if (q < 0 && i < 2) { const vx = P / q; c.save(); c.setLineDash([5, 5]); D.seg(c, X0, AX + m, X0 + vx, AX + m + s * vx, RAY[i], 1.3); c.restore(); } });
            [-1, 1].forEach(s => { const x = X0 + s * Math.abs(f) * P; D.dot(c, x, AX, 4.5, '#26343b'); D.text(c, b, 'F', x, AX - 17, { size: 15, weight: 700, halo: '#f1f5f5' }); });
          }
          D.rider(c, X0, RY, AX + H - 6); c.beginPath(); if (con) { c.moveTo(X0, AX - H); c.quadraticCurveTo(X0 + 34, AX, X0, AX + H); c.quadraticCurveTo(X0 - 34, AX, X0, AX - H); } else { c.moveTo(X0 - 15, AX - H); c.lineTo(X0 + 15, AX - H); c.quadraticCurveTo(X0 - 7, AX, X0 + 15, AX + H); c.lineTo(X0 - 15, AX + H); c.quadraticCurveTo(X0 + 7, AX, X0 - 15, AX - H); } c.closePath(); c.fillStyle = D.lin(c, X0 - 17, 0, X0 + 17, 0, ['rgba(150,210,230,.75)', 'rgba(226,245,251,.72)', 'rgba(120,186,210,.8)']); c.fill(); c.strokeStyle = '#3f7c92'; c.lineWidth = 1.8; c.stroke();
          D.rider(c, xo, RY, AX); D.dot(c, xo, AX - yo / 2, 58, D.rad(c, xo, AX - yo / 2, 14, xo, AX - yo / 2, 58, ['rgba(255,205,90,.5)', 'rgba(255,205,90,0)'])); D.box(c, xo - 18, AX - yo - 10, 36, yo + 14, 4, '#222b30', '#0e1315', 1.2); D.lit(c, xo, AX, yo, 0);
          D.rider(c, xs, RY, AX + 120); D.box(c, xs - 19, AX - 52, 38, 177, 3, D.lin(c, xs - 19, 0, xs + 19, 0, ['#46535a', '#303b41']), '#12181b', 1.2); c.save(); c.beginPath(); c.rect(xs - 18, AX - 51, 36, 175); c.clip(); D.lit(c, xs, AX, -b.eq.h * v.dI / v.dO * V, patch / 4 * V); c.restore(); if (b.thumb) return;
          D.text(c, b, 'object', xo, AX - yo - 24, { size: 12.5, color: D.C.soft, halo: '#f3f7f7' }); D.text(c, b, 'screen', xs, AX - 68, { size: 12.5, color: D.C.soft, halo: '#f3f7f7' });
          D.focus(c, b, 712, 58, 272, 250, { h: b.eq.h * v.dI / v.dO, blur: patch / 4 }); D.card(c, b, 712, 318, 272, 68); D.text(c, b, 'Sharpness', 730, 341, { size: 13, align: 'left', max: 150 }); D.text(c, b, PL.fixed(sharp, 0) + '%', 966, 341, { size: 17, weight: 700, align: 'right', color: '#17645a' }); D.box(c, 730, 361, 236, 12, 6, '#dfe7e7'); if (sharp > 3) D.box(c, 730, 361, 236 * sharp / 100, 12, 6, '#17645a');
          D.card(c, b, 712, 396, 272, 88, b.k < .5 ? '' : 'Label of the lens'); const y = b.k < .5 ? [421, 459] : [443, 467]; D.text(c, b, 'P = ' + (con ? '+' : '−') + b.eq.P.toFixed(2) + ' D', 730, y[0], { size: 16, weight: 700, align: 'left', color: '#17645a', max: 236 }); D.text(c, b, con ? 'converging' : 'diverging', 730, y[1], { size: 14, align: 'left', color: D.C.soft, max: 236 });
        }
      };
    }
  });
})(globalThis.PL);
