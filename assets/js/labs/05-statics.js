/* Lab 5. The force table: three pulls on a ring that stays at rest. Seen from above. */
(function (PL) {
  'use strict';
  const G = PL.g, RAD = Math.PI / 180, TAU = Math.PI * 2, F = PL.frac;
  /* The mass and angle on string 3 that balance strings 1 and 2. */
  const balance = eq => {
    const x = eq.m1 * Math.cos(eq.th1 * RAD) + eq.m2 * Math.cos(eq.th2 * RAD), y = eq.m1 * Math.sin(eq.th1 * RAD) + eq.m2 * Math.sin(eq.th2 * RAD);
    return { m: Math.hypot(x, y), th: (Math.atan2(-y, -x) / RAD + 360) % 360 };
  };
  const side = (th, eq) => 2 * eq.mb * Math.cos(th * RAD);
  const force = r => r.m != null ? r.m * G : null, comp = f => (r, c) => {
    if (r.sum) { const a = c.rows('A').slice(0, 3).map(q => q[f === Math.cos ? 'Fx' : 'Fy']); return a.every(v => v != null) ? a[0] + a[1] + a[2] : null; }
    const N = r.F != null ? r.F : force(r); return N != null && r.th != null ? N * f(r.th * RAD) : null;
  };

  PL.define({
    n: 5, id: 'newton-static', title: 'Newton’s second law: statics',
    find: 'Balance three forces on a ring, add their components, and use equilibrium to weigh an unknown mass.',
    stage: 'A force table seen from above: a ring at the center pulled by three strings that run over pulleys to hanging masses',
    goal: 'Balance three forces on a ring so that it stays at rest, and show that their components add to zero. Then use equilibrium to find an unknown mass.',
    background: `<p>Newton’s second law says that the net force on an object equals its mass times its acceleration. If the object stays at rest its acceleration is zero, so the forces on it must cancel in every direction.</p>
      <div class="eq">Σ*F*_{x} = 0 &nbsp; and &nbsp; Σ*F*_{y} = 0 <small>object in equilibrium</small></div>
      <p>Each string pulls on the ring with a force equal to the weight hanging from it, *F* = *mg*, in the direction of the string. To add the forces, split each one into components, using the angle *θ* measured counterclockwise from the 0° mark.</p>
      <div class="eq">*F*_{x} = *F* cos *θ* &nbsp;&nbsp; *F*_{y} = *F* sin *θ*</div>`,
    equipmentList: ['Force table: a round table with a degree scale, seen from above', 'Ring around a center pin, pulled by three strings that pass over pulleys to hanging masses', 'Masses you can set to the nearest gram', 'Balance for checking the unmarked masses'],
    equipment: pick => ({ m1: pick(.12, .25, .01), th1: pick(20, 40, 5), m2: pick(.12, .25, .01), th2: pick(100, 140, 5), mb: pick(.15, .24, .005) }),
    model: { balance, side },
    thumb: [462, 118, 500],

    parts: [{
      id: 'A', name: 'Three forces in balance',
      intro: 'Strings 1 and 2 pull the ring off center. Your job is to find the third force that brings it back.',
      steps: [
        'Strings 1 and 2 are already set up. Their masses and angles are in the table.',
        'Adjust the <b>string 3 mass</b> and the <b>string 3 angle</b> until the ring is centered on the pin. You can also drag pulley 3 around the rim. The panel on the left adds the forces head to tail. When the arrows close, the forces balance.',
        'Record the mass and the angle of string 3.',
        'Calculate *F* = *mg* and its two components for each string. Keep the signs. Then add each column of components for the last row.'
      ],
      table: {
        caption: 'Forces on the ring', again: 'Adjust string 3 until the instrument says the ring is centered.',
        rows: [eq => ({ s: 'String 1', m: eq.m1, th: eq.th1 }), eq => ({ s: 'String 2', m: eq.m2, th: eq.th2 }), { s: 'String 3' }, { s: 'Sum', sum: true }],
        cols: [
          { k: 's', h: 'Force', kind: 'given', label: true, do: ' ' },
          { k: 'm', h: '*m*', u: 'kg', kind: 'read', skip: r => r.sum, measure: (r, c) => balance(c.eq).m, rel: .02, abs: .003, dec: 3 },
          { k: 'th', h: '*θ*', u: '°', kind: 'read', skip: r => r.sum, measure: (r, c) => balance(c.eq).th, rel: 0, abs: 2, dec: 1 },
          { k: 'F', h: '*F*', u: 'N', kind: 'calc', skip: r => r.sum, calc: force, rel: .015, dec: 3 },
          { k: 'Fx', h: '*F*_{x}', p: 'x component of F', u: 'N', kind: 'calc', neg: true, calc: comp(Math.cos), rel: .02, abs: .02, dec: 3 },
          { k: 'Fy', h: '*F*_{y}', p: 'y component of F', u: 'N', kind: 'calc', neg: true, calc: comp(Math.sin), rel: .02, abs: .02, dec: 3 }
        ]
      },
      questions: [
        { id: 'A1', kind: 'num', u: 'N', q: 'How large is the net force that is left over? Use your sums: *F*_{net} = √((Σ*F*_{x})^{2} + (Σ*F*_{y})^{2}).', expect: c => { const r = c.row('A', 3); return r.Fx != null && r.Fy != null ? Math.hypot(r.Fx, r.Fy) : null; }, abs: .012, rel: .05, hint: 'Square the two sums in the last row, add them, and take the square root.' },
        { id: 'A2', kind: 'choice', q: 'Compared with the resultant of forces 1 and 2, force 3 is', options: ['equal in size and opposite in direction', 'equal in size and in the same direction', 'as large as *F*_{1} and *F*_{2} added as plain numbers', 'larger, because it has to hold back two forces'], answer: 0, why: 'That is what it takes to bring the net force to zero.', hint: 'Look at the head-to-tail panel. Where does force 3 start, and where does it have to end?' },
        { id: 'A3', kind: 'choice', q: 'You hold the ring at the center, hang extra mass on string 3, and let go. At that instant the ring', options: ['moves toward string 3 at constant velocity', 'accelerates toward string 3', 'stays at rest, because all the strings are tight', 'accelerates away from string 3'], answer: 1, why: 'The net force is no longer zero. It points along string 3, so the acceleration does too.', hint: 'Is the net force still zero? What does Newton’s second law say happens when it is not?' },
        { id: 'A4', kind: 'text', q: 'Your sums are probably not exactly zero. Give two reasons, and say how you decide whether a leftover force is small enough to ignore.', rows: 4 }
      ],
      bench: {
        controls: [
          { k: 'm', name: 'String 3 mass', u: 'g', min: 0, max: 500, step: 1, dec: 0, def: 100 },
          { k: 'th', name: 'String 3 angle', u: '°', min: 0, max: 359.5, step: .5, dec: 1, def: 330 }
        ],
        meters: [{ k: 'm', name: 'String 3 mass', u: 'kg', dec: 3 }, { k: 'th', name: 'String 3 angle', u: '°', dec: 1 }, { k: 'ring', name: 'Ring', idle: 'off center' }]
      }
    }, {
      id: 'B', name: 'Weighing with equilibrium',
      intro: 'Strings 1 and 2 now carry two identical masses with no marking. They pull at the same angle *θ* on either side of the 0° line, and string 3 pulls straight back along 180°.',
      steps: [
        'Set the <b>side angle</b> *θ* to 10°.',
        'Adjust the <b>string 3 mass</b> until the ring is centered, and record it.',
        'Repeat for every angle in the table.',
        'Calculate the force *F*_{3} = *m*_{3}*g* and cos *θ*.'
      ],
      table: {
        caption: 'Two equal side masses at ±θ, string 3 at 180°', rows: [10, 20, 30, 40, 50, 60, 70].map(a => ({ a })),
        again: 'Check that the side angle matches the row and that the ring is centered.',
        cols: [
          { k: 'a', h: '*θ*', u: '°', kind: 'given', dec: 0 },
          { k: 'm3', h: '*m*_{3}', u: 'kg', kind: 'read', measure: (r, c) => side(r.a, c.eq), rel: .02, abs: .004, dec: 3 },
          { k: 'F3', h: '*F*_{3}', u: 'N', kind: 'calc', calc: r => r.m3 != null ? r.m3 * G : null, rel: .015, dec: 3 },
          { k: 'cos', h: 'cos *θ*', u: '', kind: 'calc', calc: r => Math.cos(r.a * RAD), rel: .01, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 'cos', y: 'F3', fit: 'line', slopeUnit: 'N', hint: 'Plot *F*_{3} (vertical) against cos *θ* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'N', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'cos', 'F3'), hint: 'Read the slope under your graph. *F*_{3} should be on the vertical axis and cos *θ* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'kg', q: 'Along the 0° to 180° line the forces cancel when *F*_{3} = 2*F* cos *θ*, where *F* is the pull of one side string. So the slope is 2*F* = 2*mg*. What is the mass on each side string?', expect: c => { const s = c.slope('B', 'cos', 'F3'); return s ? s / (2 * G) : null; }, hint: 'Divide your slope by 2 to get *F*, then by 9.80 m/s^{2} to get *m*.' },
        { id: 'B3', kind: 'num', u: '%', q: 'Press <b>Weigh a side mass</b>. What is the percent difference between your mass and the balance?', expect: c => { const m = c.ans('B2'); return m ? PL.percentDiff(m, c.eq.mb) : null; }, abs: .3, rel: .1, wait: 'Answer question 2 first.', hint: 'Percent difference = |your mass − balance| ÷ balance × 100.' },
        { id: 'B4', kind: 'predict', u: 'kg', q: 'Use your slope to predict the mass that string 3 needs at *θ* = 45°. Then test it on the bench.', expect: c => { const s = c.slope('B', 'cos', 'F3'); return s ? s * Math.cos(45 * RAD) / G : null; }, truth: c => side(45, c.eq), hint: 'Multiply your slope by cos 45° = 0.707 to get *F*_{3}, then divide by 9.80 m/s^{2}.', again: 'The ring is not balanced by that mass at 45°. Check the angle and adjust string 3 again.' },
        { id: 'B5', kind: 'choice', q: 'A traffic light hangs from two identical cables, one to each side. The pull in the cables is smallest when the cables are', options: ['nearly horizontal', 'at 45°', 'nearly vertical', 'at any angle, because the light weighs the same'], answer: 2, why: 'Only the vertical components hold the light up. Flat cables have small vertical components, so their pull must be very large.', hint: 'In your table, string 3 has to balance the side strings. At which angle do the side strings pull most directly against it?' }
      ],
      bench: {
        controls: [
          { k: 'weigh', type: 'button', name: 'Weigh a side mass' },
          { k: 'a', name: 'Side angle *θ*', u: '°', min: 0, max: 80, step: 1, dec: 0, def: 25 },
          { k: 'm', name: 'String 3 mass', u: 'g', min: 0, max: 500, step: 1, dec: 0, def: 100 }
        ],
        meters: [{ k: 'm', name: 'String 3 mass', u: 'kg', dec: 3 }, { k: 'ring', name: 'Ring', idle: 'off center' }, { k: 'side', name: 'Side mass on balance', u: 'kg', dec: 3, idle: 'not weighed' }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'In your own words, what must be true of the forces on an object that stays at rest? Support it with your numbers from the force table.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'What unknown mass did you find, and how well does it agree with the balance?', rows: 3 },
      { id: 'C3', kind: 'text', q: 'Hikers hang a food bag from the middle of a rope tied between two trees. Explain why they can never pull the rope perfectly straight.', rows: 4 }
    ],

    sim(b) {
      const D = PL.draw, CX = 712, CY = 251, R = 186, COL = ['#1f5fae', '#0b8a57', '#d1480f'];
      let ox = 0, oy = 0, vx = 0, vy = 0, was = false, weighed = false;
      const pulls = () => b.pid === 'A' ? [[b.eq.m1, b.eq.th1], [b.eq.m2, b.eq.th2], [b.v.m / 1000, b.v.th]] : [[b.eq.mb, b.v.a], [b.eq.mb, 360 - b.v.a], [b.v.m / 1000, 180]];
      const net = () => pulls().reduce((s, [m, a]) => [s[0] + m * G * Math.cos(a * RAD), s[1] + m * G * Math.sin(a * RAD)], [0, 0]);
      const aim = () => { const [x, y] = net(), f = Math.hypot(x, y); if (f < 1e-9) return [0, 0, 0]; const d = Math.min(13, f * 62); return [x / f * d, y / f * d, f]; };
      const show = () => { const [, , f] = aim(), ok = f < .03; b.read('m', b.v.m / 1000); b.read('th', b.v.th); b.read('ring', ok ? 'centered' : null); b.read('side', weighed ? b.eq.mb : null); if (ok && !was) { b.logRun(); b.say('The ring is centered.'); } was = ok; };
      return {
        part() { weighed = false; was = false; const [x, y] = aim(); ox = x; oy = y; vx = vy = 0; show(); },
        pose() { b.v.m = Math.round(balance(b.eq).m * 1000); b.v.th = Math.round(balance(b.eq).th); ox = oy = 0; },
        change() { show(); b.run(); },
        press() { weighed = true; show(); b.logRun(); },
        update(dt) {
          const [x, y] = aim(), h = dt / 4;
          for (let i = 0; i < 4; i++) { vx += ((x - ox) * 420 - vx * 13) * h; vy += ((y - oy) * 420 - vy * 13) * h; ox += vx * h; oy += vy * h; const d = Math.hypot(ox, oy); if (d > 14) { ox *= 14 / d; oy *= 14 / d; vx *= -.2; vy *= -.2; } }
          if (Math.hypot(x - ox, y - oy) < .05 && Math.hypot(vx, vy) < .8) { ox = x; oy = y; return false; }
          return true;
        },
        handles() {
          const at = a => [CX + (R + 16) * Math.cos(a * RAD), CY - (R + 16) * Math.sin(a * RAD)], ang = (x, y) => (Math.atan2(CY - y, x - CX) / RAD + 360) % 360;
          if (b.pid === 'A') { const [x, y] = at(b.v.th); return [{ x, y, r: 34, move: (p, q) => b.set('th', Math.round(ang(p, q) * 2) / 2 % 360) }]; }
          return [b.v.a, -b.v.a].map(a => { const [x, y] = at(a); return { x, y, r: 34, move: (p, q) => { const t = ang(p, q); b.set('a', Math.round(t > 180 ? 360 - t : t)); } }; });
        },
        draw(c) {
          D.top(c);
          /* table */
          D.dot(c, CX + 4, CY + 8, R + 8, 'rgba(18,36,42,.18)');
          D.dot(c, CX, CY, R + 7, D.lin(c, CX - R, CY - R, CX + R, CY + R, ['#f4f7f8', '#aab6bc', '#87949b']), '#5f6d75', 1.2);
          D.dot(c, CX, CY, R - 1, D.rad(c, CX - 60, CY - 70, 10, CX, CY, R, ['#ffffff', '#e9efef']), '#8d9aa1', 1);
          c.strokeStyle = '#3c4a51'; c.lineWidth = .9; c.beginPath();
          for (let a = 0; a < 360; a += b.k < .5 ? 5 : 2) { if (a % 10 && b.thumb) continue; const l = a % 10 === 0 ? 13 : 6, q = a * RAD; c.moveTo(CX + (R - 3) * Math.cos(q), CY - (R - 3) * Math.sin(q)); c.lineTo(CX + (R - 3 - l) * Math.cos(q), CY - (R - 3 - l) * Math.sin(q)); }
          c.stroke();
          for (let a = 0; a < 360; a += 30) D.text(c, b, a + '°', CX + (R - 32) * Math.cos(a * RAD), CY - (R - 32) * Math.sin(a * RAD), { size: 12, color: '#4e5d65', weight: 600 });
          D.seg(c, CX - R + 48, CY, CX + R - 48, CY, 'rgba(60,85,95,.18)', 1); D.seg(c, CX, CY - R + 48, CX, CY + R - 48, 'rgba(60,85,95,.18)', 1);
          const P = pulls(), rx = CX + ox, ry = CY - oy;
          P.forEach(([m, a], i) => {
            const q = a * RAD, ux = Math.cos(q), uy = -Math.sin(q);
            D.seg(c, rx + ux * 15, ry + uy * 15, CX + ux * (R + 18), CY + uy * (R + 18), '#46535a', 1.8);
            c.save(); c.translate(CX + ux * (R + 4), CY + uy * (R + 4)); c.rotate(-q);
            D.box(c, -13, -12, 21, 24, 3, D.lin(c, 0, -12, 0, 12, ['#5a666e', '#242d32']), '#141a1d', 1); D.box(c, 2, -4, 20, 8, 3, D.lin(c, 0, -4, 0, 4, ['#eef2f3', '#8f9ba2']), '#3f4a51', .9); D.seg(c, -12, 0, 20, 0, '#2a3338', 1.4); c.restore();
            const w = m > 0 ? 8 + Math.sqrt(m) * 20 : 6, mx = CX + ux * (R + 34), my = CY + uy * (R + 34);
            D.dot(c, mx + 2, my + 3, w, 'rgba(18,36,42,.22)'); D.dot(c, mx, my, w, D.rad(c, mx - w * .4, my - w * .4, 1, mx, my, w, ['#fbe9b4', '#d3aa4e', '#8a6420']), '#6b4d15', 1); D.dot(c, mx, my, 2.2, '#5e430f');
            if (!b.thumb) { const f = m * G * 30; if (f > 9) D.arrow(c, b, rx + ux * 15, ry + uy * 15, rx + ux * (15 + f), ry + uy * (15 + f), COL[i], { lw: 4 }); }
          });
          D.dot(c, CX, CY, 4.5, D.rad(c, CX - 1, CY - 2, 0, CX, CY, 4.5, ['#fff', '#59666d']), '#2a3338', .8);
          D.dot(c, rx, ry, 15, null, '#2d383e', 5.4); D.dot(c, rx, ry, 15, null, '#c9d2d6', 2.6);
          if (b.thumb) return;
          P.forEach(([m, a], i) => {
            const q = a * RAD, off = R + 34, side = Math.cos(q), y = CY - off * Math.sin(q);
            const s = (i + 1) + ': ' + (b.pid === 'B' && i < 2 && !weighed ? '? g' : Math.round(m * 1000) + ' g'), vert = Math.abs(side) < .35;
            D.tag(c, b, s, CX + off * side + (vert ? 26 : side > 0 ? 18 : -18), Math.max(14, Math.min(486, y + (vert ? 0 : (Math.sin(q) >= 0 ? -1 : 1) * (Math.abs(Math.sin(q)) < .35 ? 22 + Math.sqrt(m) * 20 : 21)))), { align: vert ? 'left' : side > 0 ? 'left' : 'right', color: COL[i], lo: 446 });
          });
          /* head to tail */
          const X0 = 16, Y0 = 52, W = 424, Hh = 432; D.box(c, X0, Y0, W, Hh, 10, '#fff', '#c4d1d4', 1);
          D.text(c, b, 'The forces, added head to tail', X0 + 18, Y0 + 24, { size: 13.5, align: 'left' });
          const pts = [[0, 0]]; P.forEach(([m, a]) => { const l = pts[pts.length - 1]; pts.push([l[0] + m * G * Math.cos(a * RAD), l[1] + m * G * Math.sin(a * RAD)]); });
          const lo = [0, 1].map(i => Math.min(...pts.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...pts.map(p => p[i])));
          const sc = Math.min(118, 326 / Math.max(.4, hi[0] - lo[0]), 290 / Math.max(.4, hi[1] - lo[1]));
          const ax = X0 + W / 2 - sc * (lo[0] + hi[0]) / 2, ay = Y0 + 212 + sc * (lo[1] + hi[1]) / 2, at = p => [ax + p[0] * sc, ay - p[1] * sc];
          c.strokeStyle = '#e3ebea'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 11; i++) { c.moveTo(X0 + i * W / 11, Y0 + 46); c.lineTo(X0 + i * W / 11, Y0 + Hh - 54); } for (let j = 0; j <= 8; j++) { c.moveTo(X0 + 8, Y0 + 46 + j * 41.5); c.lineTo(X0 + W - 8, Y0 + 46 + j * 41.5); } c.stroke();
          const mid = [0, 1].map(k => pts.reduce((t, p) => t + at(p)[k], 0) / 4);
          const lift = b.pid === 'B' && Math.abs(Math.sin(b.v.a * RAD)) < .08 ? 7 : 0;
          P.forEach(([m], i) => { if (m * G * sc < 3) return; const [x1, y1] = at(pts[i]), [x2, y2] = at(pts[i + 1]), dy = (i - 1) * lift; const f = i === 1 ? .28 : .5, px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f, out = (px - mid[0]) * (y2 - y1) - (py - mid[1]) * (x2 - x1); D.arrow(c, b, x1, y1 + dy, x2, y2 + dy, COL[i], { lw: 4.4, label: 'F' + '₁₂₃'[i], at: f, off: 17, side: out > 0 ? 'left' : 'right' }); });
          const [, , f] = aim(), [sx, sy] = at(pts[0]), [ex, ey] = at(pts[3]);
          D.dot(c, sx, sy, 5, '#14262e', '#fff', 1.5);
          if (f * sc > 9) { c.save(); c.setLineDash([6, 5]); D.seg(c, sx, sy, ex, ey, '#14262e', 2); c.restore(); D.text(c, b, 'net force', (sx + ex) / 2, (sy + ey) / 2, { size: 12.5, halo: '#fff' }); }
          D.text(c, b, f < .03 ? 'The arrows close, so the net force is zero.' : 'There is a gap, so the net force is not zero.', X0 + W / 2, Y0 + Hh - 26, { size: 13.5, max: W - 20, least: .5, color: f < .03 ? '#17645a' : '#8f3a12' });
        }
      };
    }
  });
})(globalThis.PL);
