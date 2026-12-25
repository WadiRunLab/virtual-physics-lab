/* Lab 17. A laser beam on a flat mirror that turns, then the images of a concave mirror. */
(function (PL) {
  'use strict';
  const F = PL.frac, RAD = Math.PI / 180, WIDE = 6;                                          /* WIDE: width of the light cone at the mirror, cm */
  const image = (d, f) => 1 / (1 / f - 1 / d), half = x => Math.round(2 * x) / 2;             /* image distance in cm */
  const spot = (a, rnd) => PL.noisy(2 * a, 0, .25, rnd), focus = (d, eq, rnd) => rnd ? half(PL.noisy(image(d, eq.f), .005, 0, rnd)) : image(d, eq.f);
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 17, id: 'mirrors', title: 'Mirrors',
    find: 'Follow a laser beam off a flat mirror, then find the focal length of a curved mirror from its images.',
    stage: 'A laser beam that hits a mirror on a turning table, with a scale in degrees around it',
    goal: 'Find the rule for reflection with a laser beam. Then measure the focal length of a concave mirror from the images it makes on a screen.',
    background: `<p>In optics, angles are measured from the normal, the line at a right angle to the surface. The law of reflection says that light leaves a mirror at the same angle at which it arrives:</p>
      <div class="eq">*θ*_{r} = *θ*_{i}</div>
      <p>A concave mirror curves inward like the inside of a spoon. It brings parallel light together at its focal point. The focal length *f* is half the radius of curvature *R* of the mirror, *f* = *R*/2. The distance of the object *d*_{o} and the distance of its image *d*_{i}, both measured from the mirror, follow the mirror equation:</p>
      <div class="eq">${F('1', '*f*')} = ${F('1', '*d*_{o}')} + ${F('1', '*d*_{i}')} &nbsp; <small>which is the same as</small> &nbsp; *d*_{o}*d*_{i} = *f* (*d*_{o} + *d*_{i})</div>
      <p>The magnification compares the height of the image with the height of the object. Its size is</p>
      <div class="eq">${F('*h*_{i}', '*h*_{o}')} = ${F('*d*_{i}', '*d*_{o}')}</div>
      <p>When light really comes together at the image, it is called a real image, and you can catch it on a screen.</p>`,
    equipmentList: ['Laser', 'Flat mirror on a turning table, with a fixed scale in degrees around it', 'Concave mirror at the end of an optical bench', 'Dark plate with a lit opening in the shape of an arrow, which is the object', 'Screen that slides along the bench, and a sensor that tells how sharp the image is'],
    equipment: pick => ({ f: pick(15, 25, .5), h: pick(2, 3, .1), D: pick(3, 6, .5) }),
    model: { image },
    thumb: [92, 66, 560], thumbValues: { a: 34 },

    parts: [{
      id: 'A', name: 'A flat mirror',
      intro: 'A laser beam hits a flat mirror on a turning table. You turn the mirror and read where the reflected beam lands on the scale.',
      steps: [
        'Look at the bench with the mirror at 0°. The mirror faces the laser, and the beam goes straight back.',
        'Set the <b>turn of the mirror</b> to the first value in the table. The normal turns with the mirror, so this is also the angle of incidence *θ*_{i}. Record the angle *β* where the reflected beam lands on the scale. Repeat for every value.',
        'Calculate the angle of reflection, *θ*_{r} = *β* − *θ*_{i}. It is the angle between the normal and the reflected beam.'
      ],
      table: {
        caption: 'Reflected beam for different positions of the mirror', rows: [10, 20, 30, 40, 50, 60].map(a => ({ a })), again: 'Check that the turn of the mirror matches the row.',
        cols: [
          { k: 'a', h: '*θ*_{i}', p: 'angle of incidence', u: '°', kind: 'given', dec: 0 },
          { k: 'b', h: '*β*', p: 'spot on the scale', u: '°', kind: 'read', measure: (r, c, rnd) => spot(r.a, rnd), rel: 0, abs: 1, dec: 1 },
          { k: 'r', h: '*θ*_{r}', p: 'angle of reflection', u: '°', kind: 'calc', calc: r => r.b != null ? r.b - r.a : null, rel: .005, abs: .1, dec: 1 }
        ]
      },
      graphs: [{ id: 'A1', x: 'a', y: 'b', fit: 'line', slopeUnit: '', hint: 'Plot *β* (vertical) against *θ*_{i} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', q: 'What is the slope of your graph? It has no unit, because degrees are divided by degrees.', expect: c => c.slope('A', 'a', 'b'), rel: .012, hint: 'Read the slope under your graph. *β* should be on the vertical axis and *θ*_{i} on the horizontal axis.' },
        { id: 'A2', kind: 'choice', q: 'Compare *θ*_{r} with *θ*_{i} in every row. What do your data show?', options: ['*θ*_{r} is twice as large as *θ*_{i}', '*θ*_{r} and *θ*_{i} are equal, within the uncertainty', '*θ*_{r} stays the same when *θ*_{i} changes', '*θ*_{r} and *θ*_{i} always add up to 90°'], answer: 1, why: 'This is the law of reflection.', hint: 'Look at the first and the last column of your table.' },
        { id: 'A3', kind: 'predict', u: '°', q: 'Predict where the beam lands when the mirror is turned by 25°. Then test it.', expect: c => { const f = c.fit('A', 'a', 'b'); return f ? f.m * 25 + f.b : null; }, rel: .01, abs: .3, truth: () => 50, mrel: 0, mabs: 1, hint: 'Multiply your slope by 25° and add the intercept, if your line has one.', again: 'That is not where the beam lands at 25°. Check the turn of the mirror.' },
        { id: 'A4', kind: 'choice', q: 'Why does the reflected beam turn twice as far as the mirror?', options: ['The mirror has a front and a back side', 'The mirror makes the light move faster', 'When the normal turns by some angle, the angle of incidence and the angle of reflection both grow by that angle', 'The beam travels to the mirror and back, so its path is twice as long'], answer: 2, why: 'The beam from the laser stays where it is, and *β* = *θ*_{i} + *θ*_{r}.', hint: 'The angle *β* has two parts. What happens to each part when you turn the mirror?' },
        { id: 'A5', kind: 'num', u: 'm', q: 'A laser scanner uses a small turning mirror. The beam falls on a wall at the distance *D* on the station card. The mirror turns by 1.0°. How far does the spot on the wall move?', expect: c => { const s = c.slope('A', 'a', 'b'); return s ? c.eq.D * s * RAD : null; }, rel: .025, hint: 'The beam turns by twice the angle. For a small angle, the distance is *D* × the angle in radians, and 1° = 0.01745 rad.' },
        { id: 'A6', kind: 'choice', q: 'A lamp stands 1.5 m in front of a flat mirror. Where is its image?', options: ['On the surface of the mirror', '1.5 m behind the mirror', '3.0 m behind the mirror', '0.75 m behind the mirror'], answer: 1, why: 'All reflected rays seem to come from that point. No light is really there, so the image is virtual.', hint: 'Think of your own image. When you step back from a mirror, what does the image do?' }
      ],
      bench: {
        controls: [{ k: 'a', name: 'Turn of the mirror', u: '°', min: 0, max: 70, step: 1, dec: 0, def: 0 }],
        meters: [{ k: 'b', name: 'Spot on the scale *β*', u: '°', dec: 1 }, { k: 'a', name: 'Turn of the mirror', u: '°', dec: 0 }]
      }
    }, {
      id: 'B', name: 'A concave mirror',
      intro: 'Now you make images. The lit arrow stands in front of a concave mirror, and the mirror throws an image of it onto a screen.',
      steps: [
        'Record the height *h*_{o} of the arrow from the station card.',
        'Set the <b>object distance</b> to the first value in the table. Move the <b>screen</b> until the image is as sharp as possible. Record the screen distance as the image distance *d*_{i}, and record the image height *h*_{i}.',
        'Repeat for every object distance.',
        'Calculate the sum and the product of the two distances, and the magnification *h*_{i}/*h*_{o}.'
      ],
      setup: [{ k: 'ho', name: 'Height of the arrow *h*_{o}', u: 'cm', measure: c => c.eq.h, rel: .005, hint: 'Copy *h*_{o} from the station card on the bench.' }],
      table: {
        caption: 'Sharp images on the screen', more: 'Calculations', rows: [40, 50, 60, 70, 80, 100].map(dO => ({ dO })), again: 'Set the object distance of the row, and move the screen until the sharpness is as high as possible.',
        cols: [
          { k: 'dO', h: '*d*_{o}', p: 'object distance', u: 'cm', kind: 'given', dec: 0, pin: true },
          { k: 'dI', h: '*d*_{i}', p: 'image distance', u: 'cm', kind: 'read', measure: (r, c, rnd) => focus(r.dO, c.eq, rnd), rel: .022, abs: .6, dec: 1 },
          { k: 'hi', h: '*h*_{i}', p: 'image height', u: 'cm', kind: 'read', measure: (r, c, rnd) => PL.noisy(c.eq.h * (r.dI || image(r.dO, c.eq.f)) / r.dO, .004, .008, rnd), rel: .03, abs: .06, dec: 2 },
          { k: 's', h: '*d*_{o} + *d*_{i}', p: 'sum of the distances', u: 'cm', kind: 'calc', calc: r => r.dI ? r.dO + r.dI : null, rel: .006, dec: 1, block: 2 },
          { k: 'p', h: '*d*_{o} · *d*_{i}', p: 'product of the distances', u: 'cm^{2}', kind: 'calc', calc: r => r.dI ? r.dO * r.dI : null, rel: .008, dec: 0, block: 2 },
          { k: 'm', h: '*h*_{i}/*h*_{o}', p: 'magnification', kind: 'calc', calc: (r, c) => { const h = c.setup('B', 'ho'); return r.hi != null && h ? r.hi / h : null; }, rel: .02, abs: .006, dec: 3, block: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 's', y: 'p', fit: 'zero', slopeUnit: 'cm', hint: 'Plot the product *d*_{o} · *d*_{i} (vertical) against the sum *d*_{o} + *d*_{i} (horizontal). The equation has no extra term, so choose the straight line through (0, 0).' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'cm', q: 'The mirror equation says *d*_{o}*d*_{i} = *f* (*d*_{o} + *d*_{i}), so the slope of your graph is the focal length. What is it?', expect: c => { const f = c.fit('B', 's', 'p', true); return f ? f.m : null; }, rel: .012, hint: 'Read the slope under your graph. The product should be on the vertical axis, the sum on the horizontal axis, and the line should go through (0, 0).' },
        { id: 'B2', kind: 'num', u: '%', q: 'The station card gives the radius of curvature *R*, and *f* should be *R*/2. What is the percent difference between your focal length and *R*/2?', expect: c => pct(c.ans('B1'), c.eq.f), abs: .25, rel: .1, wait: 'Answer question 1 first.', hint: 'Percent difference = |your *f* − *R*/2| ÷ (*R*/2) × 100.' },
        { id: 'B3', kind: 'num', q: 'Calculate *d*_{i}/*d*_{o} for the first row. Compare it with *h*_{i}/*h*_{o} in the same row.', expect: c => { const r = c.row('B', 0); return r.dI ? r.dI / r.dO : null; }, rel: .01, hint: 'Divide the image distance by the object distance, 40 cm. The two ratios should be nearly the same.' },
        { id: 'B4', kind: 'predict', u: 'cm', q: 'Use your focal length to predict the image distance for *d*_{o} = 45 cm. Then find the sharp image on the bench.', expect: c => { const f = c.ans('B1'); return f ? image(45, f) : null; }, rel: .015, truth: c => image(45, c.eq.f), mrel: .022, mabs: .6, hint: '1/*d*_{i} = 1/*f* − 1/*d*_{o}. Calculate the right side first, and then take 1 divided by the result.', again: 'The image is not sharpest there. Set the object to 45 cm and look for the highest sharpness.' },
        { id: 'B5', kind: 'choice', q: 'Look at the image on the screen. It is', options: ['real and upright', 'real and upside down', 'virtual and upright', 'virtual and upside down'], answer: 1, why: 'The light really meets on the screen, and the rays from the top of the arrow cross to the bottom.', hint: 'Which way does the arrow on the screen point? Could you catch a virtual image on a screen?' },
        { id: 'B6', kind: 'choice', q: 'Move the arrow to *d*_{o} = 10 cm, which is closer than the focal length, and slide the screen. What do you find?', options: ['The image is sharp at every distance', 'The image is sharp very close to the mirror', 'There is no sharp image anywhere, because the reflected rays spread apart', 'There is no light on the screen, because the arrow blocks it'], answer: 2, why: 'If you look into the mirror, you see a large upright image behind it. This is how a makeup mirror works.', hint: 'Switch on the rays. Do they ever meet in front of the mirror?' }
      ],
      bench: {
        controls: [
          { k: 'rays', type: 'toggle', name: 'Show rays', def: false },
          { k: 'dO', name: 'Object distance *d*_{o}', u: 'cm', min: 10, max: 110, step: 1, dec: 0, def: 110 },
          { k: 'dI', name: 'Screen distance', u: 'cm', min: 10, max: 110, step: .5, dec: 1, def: 85 }
        ],
        meters: [{ k: 'sharp', name: 'Sharpness', u: '%', dec: 0 }, { k: 'dI', name: 'Screen distance', u: 'cm', dec: 1 }, { k: 'hi', name: 'Image height *h*_{i}', u: 'cm', dec: 2 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State the law of reflection in your own words, and explain how your table and your slope support it.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Give the focal length of the concave mirror with its unit. How well does it agree with *R*/2? What limits how well you can find the sharp image?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'Telescopes use a large concave mirror. Where does it make the image of a star, which is very far away? Use the mirror equation in your answer.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, A = () => b.pid === 'A', CX = 352, CY = 300, R = 214, X0 = 664, P = 5.6, AX = 206, V = 22, RY = 368, H = 128;   /* A: table; B: mirror, units per cm along the bench and up, height of the axis and of the rail */
      let a = 0, beta = 0, shift = 1, patch = 0, sharp = 0, hi = 0; const seen = [], RAY = ['#d1480f', '#17645a', '#1f5fae'];
      const inv = () => (1 / b.eq.f - 1 / b.v.dO) / shift;
      const look = () => { patch = WIDE * Math.abs(1 - b.v.dI * inv()); sharp = 100 / (1 + (patch / .22) ** 2); hi = PL.noisy(b.eq.h * b.v.dI / b.v.dO, .004, .008, b.rnd); };
      const show = () => { if (A()) { b.read('b', beta); b.read('a', b.v.a); return; } const ok = sharp > 35; b.read('sharp', sharp); b.read('dI', b.v.dI); b.read('hi', ok ? hi : null, ok ? null : 'blurred'); };
      const mark = () => { const i = seen.findIndex(p => p[0] === b.v.a); if (i < 0) seen.push([b.v.a, beta]); else seen[i][1] = beta; }, turned = (x, y) => Math.atan2(y - CY, x - CX) / RAD;
      return {
        part() { if (A()) { a = b.v.a; beta = b.v.a ? spot(b.v.a, b.rnd) : 0; } else look(); show(); },
        change(k) {
          if (A()) { beta = b.v.a ? spot(b.v.a, b.rnd) : 0; b.logRun(); b.read('b', null, '…'); b.read('a', b.v.a); b.run(); return; }
          if (k === 'rays') return; if (k === 'dO') shift = 1 + .005 * PL.gauss(b.rnd); look(); b.logRun(); show();
        },
        pose() { a = b.v.a; },
        update(dt) { const d = b.v.a - a, s = 75 * dt; if (Math.abs(d) > s) { a += Math.sign(d) * s; return true; } a = b.v.a; if (a) mark(); show(); b.say('The beam lands at ' + beta.toFixed(1) + ' degrees'); return false; },
        handles() {
          if (A()) return [{ x: CX, y: CY, r: 158, down(x, y) { this.t = turned(x, y); this.v = b.v.a; }, move(x, y) { if (this.t == null) return; let d = turned(x, y) - this.t; d -= 360 * Math.round(d / 360); b.set('a', this.v + d); } }];
          const xo = X0 - b.v.dO * P, xs = X0 - b.v.dI * P; let g = 0; const slide = (k, x) => ({ down: p => { g = p - x; }, move: p => b.set(k, (X0 - p + g) / P) });
          return [Object.assign({ box: [xo - 28, AX - 96, xo + 28, AX] }, slide('dO', xo)), Object.assign({ box: [xs - 28, AX, xs + 28, RY + 26] }, slide('dI', xs)), Object.assign({ box: [xo - 28, AX, xo + 28, RY + 26] }, slide('dO', xo))];
        },
        draw(c) {
          if (A()) {
            D.top(c); const at = (q, r) => [CX - r * Math.cos(q * RAD), CY - r * Math.sin(q * RAD)], sm = b.k < .5, beam = (x1, y1, x2, y2) => { D.seg(c, x1, y1, x2, y2, 'rgba(230,45,30,.22)', 9, 'round'); D.seg(c, x1, y1, x2, y2, '#df2a1c', 2.8, 'round'); };
            D.dot(c, CX, CY, 162, D.rad(c, CX - 60, CY - 70, 20, CX, CY, 162, ['#f6f9f9', '#d6dfe1', '#b3c1c5']), '#8397a0', 1.4);
            c.beginPath(); c.arc(CX, CY, R, Math.PI, 0); c.arc(CX, CY, R - 27, 0, Math.PI, true); c.closePath(); c.fillStyle = D.C.tape; c.fill(); c.strokeStyle = 'rgba(90,70,10,.5)'; c.lineWidth = 1; c.stroke();
            if (!b.thumb) { c.strokeStyle = '#3b3313'; c.lineWidth = Math.max(.8, .6 / b.k); c.beginPath(); for (let q = 0; q <= 180; q += sm ? 10 : 2) { const p = at(q, R - 1), r = at(q, R - (q % 10 ? 8 : 14)); c.moveTo(p[0], p[1]); c.lineTo(r[0], r[1]); } c.stroke(); for (let q = sm ? 30 : 10; q <= (sm ? 150 : 180); q += sm ? 30 : 10) { const p = at(q, R + (sm ? 20 : 13)); D.text(c, b, String(q), p[0], p[1], { size: 11.5, color: D.C.soft }); } }
            const n1 = at(a, 180), n2 = at(a, -112), e = at(2 * a, R - 14); c.save(); c.setLineDash([7, 6]); D.seg(c, n1[0], n1[1], n2[0], n2[1], '#5d6e76', 1.8); c.restore();
            if (a > 1) { c.lineWidth = 3; c.strokeStyle = D.C.blue[1]; c.beginPath(); c.arc(CX, CY, 56, Math.PI, Math.PI + a * RAD); c.stroke(); c.strokeStyle = D.C.green[1]; c.beginPath(); c.arc(CX, CY, 68, Math.PI + a * RAD, Math.PI + 2 * a * RAD); c.stroke(); const r = Math.max(90, D.fs(b, 15) * 1.2 / (a * RAD)); if (r < 158) { const p = at(a / 2, r), q = at(1.5 * a, r); D.text(c, b, 'θ_i', p[0], p[1], { size: 16, weight: 700, color: D.C.blue[1], halo: '#e6edee' }); D.text(c, b, 'θ_r', q[0], q[1], { size: 16, weight: 700, color: D.C.green[1], halo: '#e6edee' }); } }
            beam(118, CY, CX, CY); beam(CX, CY, e[0], e[1]); D.dot(c, e[0], e[1], 15, D.rad(c, e[0], e[1], 1, e[0], e[1], 15, ['rgba(255,60,40,.85)', 'rgba(255,60,40,0)'])); D.dot(c, e[0], e[1], 4.6, '#fff', '#df2a1c', 2.4);
            c.save(); c.translate(CX, CY); c.rotate(a * RAD); D.box(c, 0, -84, 13, 168, 2.5, D.lin(c, 0, 0, 13, 0, ['#8d9aa1', '#4b575f', '#262f35']), '#171e22', 1); D.seg(c, -.5, -83, -.5, 83, '#e4f6ff', 4); D.seg(c, -2.8, -83, -2.8, 83, '#6b8794', 1.1); D.dot(c, 6.5, 0, 5, '#c9d2d6', '#39474f', 1); c.restore();
            D.box(c, 14, CY - 19, 106, 38, 6, D.lin(c, 0, CY - 19, 0, CY + 19, ['#566169', '#2b343a', '#1c2429']), '#11171a', 1.2); D.box(c, 116, CY - 8, 9, 16, 2, '#b8c3c8', '#4a565d', .9); D.text(c, b, 'laser', 66, CY, { size: 13, color: '#e3ecee' }); if (b.thumb) return;
            const p = at(a, -134); D.text(c, b, 'normal', p[0], p[1], { size: 12.5, color: D.C.soft, halo: '#e6edee' });
            D.meter(c, b, 716, 58, 268, 104, 'Spot on the scale', b.running ? '…' : PL.fixed(beta, 1) + '°', { size: 33 });
            D.screen(c, b, 716, 174, 268, 212, sm ? '' : 'Your readings'); const g = { x: sm ? 784 : 772, y: sm ? 200 : 218, w: sm ? 176 : 190, h: sm ? 98 : 116, t: 80, xstep: 20, lo: 0, hi: 160, step: 40, dec: 0, below: true, ylab: 'β (°)', xlab: 'turn (°)', traces: [] }; D.plot(c, b, g); seen.forEach(s => D.dot(c, g.x + g.w * s[0] / g.t, g.y + g.h * (1 - s[1] / g.hi), Math.max(4.4, 2.1 / b.k), D.C.amber, '#0d1a1c', 1.2));
            D.card(c, b, 716, 398, 268, 84, sm ? '' : 'Station card'); D.text(c, b, 'Wall at D = ' + b.eq.D.toFixed(1) + ' m', 850, sm ? 440 : 452, { size: 19, weight: 700, color: '#17645a', max: 236 }); return;
          }
          /* optical bench from the side: the image lies below the axis, so half a screen is enough and the light passes above it */
          D.room(c, 432); const v = b.v, xo = X0 - v.dO * P, xs = X0 - v.dI * P, yo = b.eq.h * V, q = inv(), face = y => X0 - 11 * (y / H) ** 2;
          [70, 640].forEach(x => D.foot(c, x, RY + 22, 44)); D.box(c, 26, RY, 666, 26, 3, D.lin(c, 0, RY, 0, RY + 26, ['#f1f5f6', '#bcc7cc', '#87949b']), '#56636b', 1); D.tape(c, b, { x: X0 - 112 * P, y: RY + 4, per: P, from: -112, to: 0, h: 20, every: 10, fmt: s => String(-s) }); D.text(c, b, 'distance from the mirror, in cm', 356, 462, { size: 12.5, color: '#c9d6d9', max: 560 });
          c.save(); c.setLineDash([9, 6]); D.seg(c, 34, AX, X0, AX, 'rgba(38,52,59,.42)', 1.3); c.restore();
          if (v.rays) {
            const far = X0 - 34, meet = q > 0 ? P / q : 0, F1 = X0 - b.eq.f * P;
            [-yo, 0, yo * b.eq.f / (v.dO - b.eq.f)].forEach((m, i) => { if (!(Math.abs(m) < H - 4)) return; const s = (yo / v.dO - m * q) / P, L1 = v.dI * P, y1 = m + s * L1, stop = y1 >= 0 && y1 <= 124; let L = stop ? L1 : meet && meet < far ? Math.min(far, meet + 70) : far; const x1 = face(m); if (Math.abs(m + s * L) > 190) L = (190 * Math.sign(s) - m) / s; D.ray(c, xo, AX - yo, x1, AX + m, RAY[i], 2.2, .4); D.ray(c, x1, AX + m, X0 - L, AX + m + s * L, RAY[i], 2.2, .5); });
            D.dot(c, F1, AX, 4.5, '#26343b'); D.text(c, b, 'F', F1, AX - 17, { size: 15, weight: 700, halo: '#f1f5f5' });
          }
          D.rider(c, X0 + 7, RY, AX + H - 8); c.beginPath(); c.moveTo(X0 - 11, AX - H); c.quadraticCurveTo(X0 + 11, AX, X0 - 11, AX + H); c.lineTo(X0 + 6, AX + H); c.quadraticCurveTo(X0 + 26, AX, X0 + 6, AX - H); c.closePath(); c.fillStyle = D.lin(c, X0 - 11, 0, X0 + 18, 0, ['#a9b6bd', '#56636b', '#262f35']); c.fill(); c.strokeStyle = '#171e22'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(X0 - 11, AX - H); c.quadraticCurveTo(X0 + 11, AX, X0 - 11, AX + H); c.strokeStyle = '#e4f6ff'; c.lineWidth = 4; c.stroke();
          D.rider(c, xo, RY, AX); D.dot(c, xo, AX - yo / 2, 62, D.rad(c, xo, AX - yo / 2, 14, xo, AX - yo / 2, 62, ['rgba(255,205,90,.5)', 'rgba(255,205,90,0)'])); D.box(c, xo - 19, AX - yo - 10, 38, yo + 14, 4, '#222b30', '#0e1315', 1.2); D.lit(c, xo, AX, yo, 0);
          D.rider(c, xs, RY, AX + 120); D.box(c, xs - 19, AX - 1, 38, 126, 3, D.lin(c, xs - 19, 0, xs + 19, 0, ['#46535a', '#303b41']), '#12181b', 1.2); c.save(); c.beginPath(); c.rect(xs - 18, AX, 36, 124); c.clip(); D.lit(c, xs, AX, -b.eq.h * v.dI / v.dO * V, patch / 4 * V); c.restore(); if (b.thumb) return;
          D.text(c, b, 'object', xo, AX - yo - 24, { size: 12.5, color: D.C.soft, halo: '#f3f7f7' }); D.text(c, b, 'screen', xs + (xs < 90 ? 34 : -28), AX + 108, { size: 12.5, color: D.C.soft, halo: '#eef3f3', align: xs < 90 ? 'left' : 'right' });
          D.focus(c, b, 712, 58, 272, 250, { h: b.eq.h * v.dI / v.dO, blur: patch / 4 }); D.card(c, b, 712, 318, 272, 68); D.text(c, b, 'Sharpness', 730, 341, { size: 13, align: 'left', max: 150 }); D.text(c, b, PL.fixed(sharp, 0) + '%', 966, 341, { size: 17, weight: 700, align: 'right', color: '#17645a' }); D.box(c, 730, 361, 236, 12, 6, '#dfe7e7'); if (sharp > 3) D.box(c, 730, 361, 236 * sharp / 100, 12, 6, '#17645a');
          D.card(c, b, 712, 396, 272, 88, b.k < .5 ? '' : 'Station card'); const y = b.k < .5 ? [421, 459] : [443, 467]; D.text(c, b, 'R = ' + (2 * b.eq.f).toFixed(1) + ' cm', 730, y[0], { size: 16, weight: 700, align: 'left', color: '#17645a', max: 236 }); D.text(c, b, 'h_o = ' + b.eq.h.toFixed(1) + ' cm', 730, y[1], { size: 16, weight: 700, align: 'left', color: '#17645a', max: 236 });
        }
      };
    }
  });
})(globalThis.PL);
