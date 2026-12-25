/* Lab 3. A projectile launcher: one flight image by image, then range against angle. */
(function (PL) {
  'use strict';
  const G = PL.g, RAD = Math.PI / 180, F = PL.frac, H0 = 1;
  const range = (th, v) => v * v * Math.sin(2 * th * RAD) / G;
  const ALL = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45];

  PL.define({
    n: 3, id: 'motion-2d', title: 'Motion in two dimensions',
    find: 'Follow a launched ball image by image, then find how its range depends on the launch angle.',
    stage: 'A ball launcher, the path of the ball in front of a grid, and a measuring tape along the landing surface',
    goal: 'Show that the horizontal and vertical motions of a projectile are independent of each other. Then find how the range depends on the launch angle, and use it to get the launch speed.',
    background: `<p>Once a projectile leaves the launcher, gravity is the only force on it (we ignore air resistance). Its horizontal velocity never changes, while its vertical motion is free fall.</p>
      <div class="eq">*x* = *v*_{0} *t* <small>horizontal distance</small><br>*d* = ${F('1', '2')} *g* *t*^{2} <small>distance fallen, for a horizontal launch</small></div>
      <p>If the ball is launched at an angle *θ* and lands at the height it started from, its range is</p>
      <div class="eq">*R* = ${F('*v*_{0}^{2}', '*g*')} sin 2*θ*</div>
      <p>so a graph of *R* against sin 2*θ* is a straight line with slope *v*_{0}^{2}/*g*.</p>`,
    equipmentList: ['Spring launcher that gives the ball the same speed every time', 'Strobe camera that takes an image every 0.05 s, in front of a 10 cm grid', 'Measuring tape along the landing surface, which marks where the ball lands'],
    equipment: pick => ({ v0: pick(4.2, 5, .05) }),
    model: { range },
    thumb: [52, 236, 520], thumbPart: 'B',

    parts: [{
      id: 'A', name: 'One flight, image by image',
      intro: 'The launcher is horizontal and 1.00 m above the landing surface.',
      steps: [
        'Press <b>Launch ball</b>. The strobe camera leaves an image of the ball every 0.05 s.',
        'Choose an image with the <b>strobe image</b> slider, or click a ball on the screen. The instruments show its horizontal distance *x* and the distance *d* it has fallen.',
        'Record *x* and *d* for every time in the table, all from the same launch.',
        'Calculate *t*^{2} for each row.'
      ],
      table: {
        caption: 'Horizontal launch from 1.00 m', rows: [.1, .15, .2, .25, .3, .35, .4].map(t => ({ t })),
        again: 'Check that the strobe image matches the time in that row.',
        cols: [
          { k: 't', h: '*t*', u: 's', kind: 'given', dec: 2 },
          { k: 'x', h: '*x*', u: 'm', kind: 'read', measure: (r, c, rnd) => PL.noisy(c.eq.v0 * r.t, 0, .002, rnd), rel: .03, abs: .012, dec: 3 },
          { k: 'd', h: '*d*', u: 'm', kind: 'read', measure: (r, c, rnd) => PL.noisy(G * r.t * r.t / 2, 0, .002, rnd), rel: .03, abs: .012, dec: 3 },
          { k: 'tsq', h: '*t*^{2}', u: 's^{2}', kind: 'calc', calc: r => r.t * r.t, rel: .02, abs: .0006, dec: 4 }
        ]
      },
      graphs: [
        { id: 'A1', x: 't', y: 'x', fit: 'line', slopeUnit: 'm/s', hint: '<b>Horizontal motion.</b> Plot *x* (vertical axis) against *t* (horizontal axis) with a straight line of best fit.' },
        { id: 'A2', x: 'tsq', y: 'd', fit: 'line', slopeUnit: 'm/s^{2}', hint: '<b>Vertical motion.</b> Plot *d* (vertical axis) against *t*^{2} (horizontal axis) with a straight line of best fit.' }
      ],
      questions: [
        { id: 'A1', kind: 'num', u: 'm/s', q: 'What horizontal velocity does your first graph give? For a horizontal launch this is the launch speed *v*_{0}.', expect: c => c.slope('A', 't', 'x'), hint: 'It is the slope of *x* against *t*.' },
        { id: 'A2', kind: 'num', u: 'm/s^{2}', q: 'Because *d* = ½ *g* *t*^{2}, the slope of your second graph is *g*/2. What value of *g* do you get?', expect: c => { const m = c.slope('A', 'tsq', 'd'); return m ? 2 * m : null; }, hint: 'Multiply the slope of *d* against *t*^{2} by 2.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent error of that *g* compared with 9.80 m/s^{2}?', expect: c => { const g = c.ans('A2'); return g ? PL.percentDiff(g, G) : null; }, abs: .3, rel: .06, wait: 'Answer question 2 first.', hint: 'Percent error = |your value − 9.80| ÷ 9.80 × 100.' },
        { id: 'A4', kind: 'text', q: 'Turn on <b>Drop a second ball</b> and launch again. The second ball is dropped from the same height at the same instant. What do the images show about the vertical motion of the two balls, and why?', rows: 4 }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch ball', primary: true },
          { k: 'drop', type: 'toggle', name: 'Drop a second ball', def: false },
          { k: 'vec', type: 'toggle', name: 'Show velocity arrows', def: false },
          { k: 'img', name: 'Strobe image', u: 's', min: 0, max: .45, step: .05, dec: 2, def: 0 }
        ],
        meters: [{ k: 't', name: 'Time of this image', u: 's', dec: 2 }, { k: 'x', name: 'Horizontal distance *x*', u: 'm', dec: 3 }, { k: 'd', name: 'Distance fallen *d*', u: 'm', dec: 3 }]
      }
    }, {
      id: 'B', name: 'Range and launch angle',
      intro: 'The launcher is now clamped to the edge of the table, so the ball lands at the height it started from. The launch speed is the same as in Part A.',
      steps: [
        'Set the <b>launch angle</b> to 15° and press <b>Launch ball</b>.',
        'Read the range from the tape instrument and record it as *R*_{1}. Launch again for *R*_{2}.',
        'Repeat for every angle in the table. The old paths stay on the screen so you can compare them.',
        'Calculate the average range and sin 2*θ*. Work in degrees.'
      ],
      table: {
        caption: 'Ball lands at launch height', rows: [15, 25, 35, 45, 55, 65, 75].map(th => ({ th })),
        again: 'Check that the launch angle matches the row.',
        cols: [
          { k: 'th', h: '*θ*', u: '°', kind: 'given', dec: 0 },
          { k: 'R1', h: '*R*_{1}', u: 'm', kind: 'read', measure: (r, c, rnd) => PL.noisy(range(r.th, c.eq.v0), .008, .003, rnd), rel: .05, dec: 3 },
          { k: 'R2', h: '*R*_{2}', u: 'm', kind: 'read', measure: (r, c, rnd) => PL.noisy(range(r.th, c.eq.v0), .008, .003, rnd), rel: .05, dec: 3 },
          { k: 'R', h: '*R*_{av}', p: 'average R', u: 'm', kind: 'calc', calc: r => r.R1 != null && r.R2 != null ? (r.R1 + r.R2) / 2 : null, rel: .01, dec: 3 },
          { k: 's2', h: 'sin 2*θ*', u: '', kind: 'calc', calc: r => Math.sin(2 * r.th * RAD), rel: .01, abs: .003, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 's2', y: 'R', fit: 'line', slopeUnit: 'm', hint: 'Plot *R*_{av} (vertical) against sin 2*θ* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'm', q: 'What is the slope of your graph?', expect: c => c.slope('B', 's2', 'R'), hint: 'Read the slope under your graph. *R*_{av} should be on the vertical axis and sin 2*θ* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'm/s', q: 'The slope equals *v*_{0}^{2}/*g*. What launch speed does it give?', expect: c => { const m = c.slope('B', 's2', 'R'); return m > 0 ? Math.sqrt(m * G) : null; }, hint: 'Multiply your slope by 9.80 m/s^{2}, then take the square root.' },
        { id: 'B3', kind: 'num', u: '%', q: 'Compare this speed with the one you found in Part A. What is the percent difference?', expect: c => { const a = c.ans('A1'), v = c.ans('B2'); return a && v ? PL.percentDiff(v, a) : null; }, abs: .3, rel: .08, wait: 'You need your launch speeds from Part A (question 1) and from question 2 above.', hint: 'Percent difference = |*v*_{0} from Part B − *v*_{0} from Part A| ÷ *v*_{0} from Part A × 100.' },
        { id: 'B4', kind: 'choice', q: 'Look at your ranges. Which pairs of angles land the ball in nearly the same place?', options: ['Pairs that add up to 90°, such as 25° and 65°', 'Pairs that add up to 180°', 'Pairs that differ by 10°', 'No two angles give the same range'], answer: 0, why: 'sin 2*θ* has the same value for *θ* and 90° − *θ*. The steeper shot stays up longer but moves forward more slowly.', hint: 'Look for two rows of your table with nearly equal *R*_{av}, and add their angles.' },
        { id: 'B5', kind: 'predict', u: 'm', q: 'Use your slope to predict the range at 30°. Then set the launcher to 30° and test it.', expect: c => { const m = c.slope('B', 's2', 'R'); return m ? m * Math.sin(60 * RAD) : null; }, truth: c => range(30, c.eq.v0), hint: 'Multiply your slope by sin 60°, which is 0.866.', again: 'That range does not fit a 30° launch. Check the angle and launch again.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Launch ball', primary: true },
          { k: 'clear', type: 'button', name: 'Clear old paths' },
          { k: 'vec', type: 'toggle', name: 'Show velocity arrows', def: false },
          { k: 'th', name: 'Launch angle', u: '°', min: 10, max: 80, step: 1, dec: 0, def: 40 }
        ],
        meters: [{ k: 'R', name: 'Range on the tape', u: 'm', dec: 3 }, { k: 'th', name: 'Launch angle', u: '°', dec: 0 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State your value of *g* and the launch speed from both parts, with units. Do the two launch speeds agree?', rows: 4 },
      { id: 'C2', kind: 'text', q: 'What is your evidence that the horizontal and vertical motions are independent? Refer to your graphs from Part A.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A real ball feels some air resistance. How would that change the ranges you measured?', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, S = 340, OX = 92, FLOOR = 440, R = 8.5;
      let t = 0, state = 'ready', shot = null, paths = [];
      const oy = () => b.pid === 'A' ? FLOOR - R - H0 * S : FLOOR - R;
      const pos = (q, s) => [OX + s.v * Math.cos(s.th) * q * S, oy() - (s.v * Math.sin(s.th) * q - G * q * q / 2) * S];
      const show = () => {
        if (b.pid === 'A') { const i = Math.round(b.v.img / .05), ok = shot && t >= b.v.img - 1e-6; b.read('t', b.v.img); b.read('x', ok ? shot.read[i][0] : null); b.read('d', ok ? shot.read[i][1] : null); }
        else { b.read('th', b.v.th); }
      };
      const fire = () => {
        const v = b.eq.v0 * (1 + .003 * PL.gauss(b.rnd));
        if (b.pid === 'A') { shot = { v, th: 0, T: Math.sqrt(2 * H0 / G), read: ALL.map(q => q ? [PL.noisy(v * q, 0, .002, b.rnd), PL.noisy(G * q * q / 2, 0, .002, b.rnd)] : [0, 0]) }; }
        else { const R0 = PL.noisy(range(b.v.th, b.eq.v0), .008, .003, b.rnd), th = b.v.th * RAD, v2 = Math.sqrt(R0 * G / Math.sin(2 * th)); shot = { v: v2, th, T: 2 * v2 * Math.sin(th) / G, R: R0, deg: b.v.th }; }
        t = 0; state = 'fly';
      };
      const arrows = (c, q, s) => {
        const [x, y] = pos(q, s), vx = s.v * Math.cos(s.th), vy = s.v * Math.sin(s.th) - G * q, k = 17;
        D.arrow(c, b, x, y, x + vx * k, y, D.C.velocity, { label: 'v_x', lw: 3.6, head: 12, off: 13 });
        if (Math.abs(vy) > .5) D.arrow(c, b, x, y, x, y - vy * k, D.C.accel, { label: 'v_y', lw: 3.6, head: 12, off: 13 });
      };
      return {
        part() { state = 'ready'; shot = null; t = 0; paths = []; b.read('R', null); show(); },
        change(k) {
          if (k === 'img' || k === 'vec') { show(); return; }
          if (k === 'drop') { return; }
          if (k === 'th') { b.stop(); if (shot && state === 'done') paths.push(shot); shot = null; state = 'ready'; b.read('R', null); show(); }
        },
        pose() { paths = [30, 60, 75].map(d => ({ v: 3.9, th: d * RAD, T: 2 * 3.9 * Math.sin(d * RAD) / G, deg: d })); b.v.th = 45; shot = { v: 3.9, th: 45 * RAD, T: 2 * 3.9 * Math.sin(45 * RAD) / G, deg: 45 }; t = shot.T * .74; state = 'fly'; },
        press(k) {
          if (k === 'clear') { paths = []; if (state !== 'fly') { shot = null; state = 'ready'; b.read('R', null); } b.draw(); return; }
          if (shot && state === 'done' && b.pid === 'B') { paths.push(shot); if (paths.length > 14) paths.shift(); }
          b.logRun(); if (b.pid === 'B') b.read('R', null); fire(); show(); b.run();
        },
        update(dt) {
          t += dt / 2;   /* half speed, so the flight can be followed */
          if (t >= shot.T) {
            t = shot.T; state = 'done';
            if (b.pid === 'B') { b.read('R', shot.R); b.say('Range ' + shot.R.toFixed(3) + ' meters'); }
            show(); return false;
          }
          if (b.pid === 'A') show();
          return true;
        },
        handles() {
          if (b.pid === 'A') return shot ? ALL.filter(q => q <= t).map(q => { const [x, y] = pos(q, shot); return { x, y, r: 15, cursor: 'pointer', move: () => b.set('img', q) }; }) : [];
          const a = b.v.th * RAD; return [{ x: OX - 40 * Math.cos(a), y: oy() + 40 * Math.sin(a), r: 34, move: (x, y) => b.set('th', Math.round(Math.atan2(y - oy(), OX - x) / RAD)) }];
        },
        draw(c) {
          const y0 = oy();
          D.room(c, FLOOR);
          /* grid board, 10 cm squares */
          const gx = OX, gw = 2.6 * S, top = FLOOR - R - 1.2 * S;
          c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(gx, top, gw, FLOOR - top - (b.pid === 'A' ? 0 : 0));
          for (let pass = 0; pass < 2; pass++) {
            c.strokeStyle = pass ? '#b3cbc6' : '#dbe7e4'; c.lineWidth = 1; c.beginPath();
            for (let i = 0; i <= 26; i++) if ((i % 5 === 0) === !!pass) { c.moveTo(gx + i * S / 10, top); c.lineTo(gx + i * S / 10, FLOOR); }
            for (let j = 0; j <= 12; j++) if ((b.pid === 'A' ? (j - 2) % 5 === 0 : (12 - j) % 5 === 0) === !!pass) { c.moveTo(gx, top + j * S / 10); c.lineTo(gx + gw, top + j * S / 10); }
            c.stroke();
          }
          D.tape(c, b, { x: OX, y: FLOOR + 5, per: S / 100, from: 0, to: 260, every: 50, h: 22, size: 13, fmt: v => (v / 100).toFixed(1) + ' m' });
          if (b.pid === 'A') { [.25, .5, .75].forEach(v => { D.seg(c, OX - 7, y0 + v * S, OX, y0 + v * S, '#7e9a94', 1.2); D.text(c, b, v.toFixed(2) + (b.k < .62 ? '' : ' m'), OX - 9, y0 + v * S, { size: 11.5, align: 'right', color: D.C.soft, max: 44 }); }); }

          /* launcher */
          const barrel = (x, y, a) => {
            c.save(); c.translate(x, y); c.rotate(-a);
            D.box(c, -74, -13, 72, 26, 5, D.lin(c, 0, -13, 0, 13, D.C.blue), '#0f2f5f', 1);
            D.box(c, -10, -15.5, 12, 31, 3, D.lin(c, 0, -15, 0, 15, ['#5a666e', '#232c31']), '#12181b', .9);
            D.box(c, -82, -8, 10, 16, 2, D.lin(c, 0, -8, 0, 8, D.C.steel), '#48545b', .8);
            c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-68, -9.5, 54, 2); c.restore();
          };
          if (b.pid === 'A') { D.stand(c, 31, y0, FLOOR, 56); }
          else {
            /* angle scale behind the barrel */
            c.save(); c.beginPath(); c.moveTo(OX, y0); c.arc(OX, y0, 64, Math.PI / 2, Math.PI); c.closePath(); c.fillStyle = 'rgba(240,246,246,.92)'; c.fill(); c.strokeStyle = '#7d8990'; c.lineWidth = 1; c.stroke();
            c.strokeStyle = '#4e5a61'; c.beginPath(); for (let a = 0; a <= 90; a += 5) { const q = Math.PI - a * RAD, l = a % 15 ? 5 : 9; c.moveTo(OX + 64 * Math.cos(q), y0 + 64 * Math.sin(q)); c.lineTo(OX + (64 - l) * Math.cos(q), y0 + (64 - l) * Math.sin(q)); } c.stroke(); c.restore();
          }
          const path = (s, upto, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash([2, 6]); c.lineCap = 'round'; c.beginPath(); for (let q = 0; q <= upto + 1e-6; q += s.T / 60) { const [x, y] = pos(Math.min(q, upto), s); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); };
          const mark = (s, live) => { const [x] = pos(s.T, s); D.seg(c, x - 5, FLOOR - 4, x + 5, FLOOR + 5, live ? '#c8402f' : '#7e8d94', 2.2); D.seg(c, x + 5, FLOOR - 4, x - 5, FLOOR + 5, live ? '#c8402f' : '#7e8d94', 2.2); };
          paths.forEach(s => { path(s, s.T, 'rgba(70,95,105,.5)', 2); mark(s); });
          if (!shot || state === 'ready') { barrel(OX, y0, b.pid === 'A' ? 0 : b.v.th * RAD); }
          else {
            if (b.pid === 'A') {
              const seen = ALL.filter(q => q <= t + 1e-6);
              if (b.v.drop) seen.forEach(q => { const [x, y] = pos(q, shot); if (q) D.seg(c, OX + 26, y, x, y, 'rgba(31,95,174,.35)', 1.2); D.ball(c, OX + 26, y, R, ['#a9cdf5', '#2f74c4', '#143f78']); });
              seen.forEach(q => { const [x, y] = pos(q, shot); c.globalAlpha = Math.abs(q - b.v.img) < .01 ? 1 : .62; D.ball(c, x, y, R); c.globalAlpha = 1; });
              if (t < shot.T) { const [x, y] = pos(t, shot); D.ball(c, x, y, R); }
              if (t >= b.v.img - 1e-6 && !b.thumb) {
                const [x, y] = pos(b.v.img, shot); c.strokeStyle = '#c8402f'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R + 5, 0, 7); c.stroke();
                if (b.v.img > 0) { c.save(); c.setLineDash([4, 4]); D.seg(c, x, y + R + 5, x, FLOOR, 'rgba(200,64,47,.7)', 1.3); D.seg(c, OX, y, x - R - 5, y, 'rgba(200,64,47,.7)', 1.3); c.restore(); }
                if (b.v.vec) arrows(c, b.v.img, shot);
              }
            } else {
              path(shot, t, 'rgba(200,64,47,.85)', 2.4); if (state === 'done') { mark(shot, true); D.tag(c, b, shot.deg + '°', pos(shot.T, shot)[0], FLOOR - 24); }
              const [x, y] = pos(t, shot); if (b.v.vec) arrows(c, Math.min(t, shot.T * .999), shot); D.ball(c, x, y, R);
            }
            barrel(OX, y0, shot.th);
          }
          if (b.pid === 'B' && !b.thumb) D.tag(c, b, 'θ = ' + b.v.th + '°', 12, FLOOR - 92, { align: 'left' });
          if (b.pid === 'A') D.box(c, 23, y0 - 17, 16, 34, 3, D.lin(c, 23, 0, 39, 0, ['#5a666e', '#232c31']), '#12181b', .9);
          D.text(c, b, 'playback at half speed', 986, 22, { size: 12, align: 'right', color: D.C.soft, weight: 500 });
        }
      };
    }
  });
})(globalThis.PL);
