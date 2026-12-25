/* Lab 4. A puck on a string, driven round by a motor on an air table. Seen from above. */
(function (PL) {
  'use strict';
  const G = PL.g, TAU = Math.PI * 2, F = PL.frac, RA = .4, VB = 5;
  const omega = (V, eq) => eq.kv * V;
  const t10 = (V, eq, rnd) => PL.noisy(10 * TAU / omega(V, eq), .0015, .004, rnd);
  const force = (V, r, eq, rnd) => PL.noisy(eq.m * omega(V, eq) ** 2 * r, .007, .01, rnd);

  PL.define({
    n: 4, id: 'circular-motion', title: 'Circular motion',
    find: 'Measure the force that keeps a puck moving in a circle, and see how it depends on speed and radius.',
    stage: 'A puck circling on an air table, held by a string to a force sensor at the center, seen from above',
    goal: 'Find how the force that keeps an object moving in a circle depends on its speed and on the radius of the circle. Then use your graph to find the mass of the object.',
    background: `<p>An object that goes round a circle of radius *r* once every period *T* has speed</p>
      <div class="eq">*v* = ${F('2π*r*', '*T*')}</div>
      <p>Even at constant speed its velocity keeps changing direction, so it is accelerating toward the center. The net force, called the centripetal force, points toward the center too:</p>
      <div class="eq">*a* = ${F('*v*^{2}', '*r*')} <small>so</small> &nbsp; *F* = ${F('*m* *v*^{2}', '*r*')}</div>
      <p>If you use *T* instead of *v*, the same law reads *F* = 4π^{2}*m* *r*/*T*^{2}. Here the string supplies the force, and a sensor at the center measures it.</p>`,
    equipmentList: ['Air table, so the puck slides with almost no friction', 'Motor that swings the puck round on a string. A higher voltage turns it faster', 'Force sensor at the center that reads the pull of the string', 'Light beam and timer that measure the time for 10 full turns', 'Balance for weighing the puck'],
    equipment: pick => ({ m: pick(.15, .25, .005), kv: pick(1.34, 1.46, .02) }),
    model: { omega, t10, force },
    thumb: [120, 88, 640],

    parts: [{
      id: 'A', name: 'Force and speed',
      intro: 'The string keeps the puck at a fixed radius, *r* = 0.400 m. You change how fast it goes round.',
      steps: [
        'Set the <b>motor voltage</b> to 3.0 V and press <b>Start motor</b>.',
        'Press <b>Time 10 turns</b> and wait for the timer to stop. Record the time and the reading of the force sensor.',
        'Repeat for every voltage in the table.',
        'Calculate the period *T* (the time for one turn), the speed *v* = 2π*r*/*T*, and *v*^{2}.'
      ],
      table: {
        caption: 'Radius r = 0.400 m', rows: [3, 4, 5, 6, 7, 8].map(V => ({ V })),
        again: 'Check that the motor voltage matches the row, and let the timer finish all 10 turns.',
        cols: [
          { k: 'V', h: 'Motor', p: 'motor voltage', u: 'V', kind: 'given', dec: 1 },
          { k: 't10', h: '10 turns', p: 'time for 10 turns', u: 's', kind: 'read', measure: (r, c, rnd) => t10(r.V, c.eq, rnd), rel: .03, dec: 3 },
          { k: 'F', h: '*F*', u: 'N', kind: 'read', measure: (r, c, rnd) => force(r.V, RA, c.eq, rnd), rel: .05, abs: .02, dec: 2 },
          { k: 'T', h: '*T*', u: 's', kind: 'calc', calc: r => r.t10 != null ? r.t10 / 10 : null, rel: .01, dec: 4 },
          { k: 'v', h: '*v*', u: 'm/s', kind: 'calc', calc: r => { const T = r.T != null ? r.T : r.t10 != null ? r.t10 / 10 : null; return T ? TAU * RA / T : null; }, rel: .02, dec: 2 },
          { k: 'v2', h: '*v*^{2}', u: 'm^{2}/s^{2}', kind: 'calc', calc: r => { const v = r.v != null ? r.v : r.t10 != null ? TAU * RA / (r.t10 / 10) : null; return v != null ? v * v : null; }, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 'v2', y: 'F', fit: 'line', slopeUnit: 'kg/m', hint: 'Plot *F* (vertical) against *v*^{2} (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'kg/m', q: 'What is the slope of your graph? (1 N ÷ 1 m^{2}/s^{2} is the same as 1 kg/m.)', expect: c => c.slope('A', 'v2', 'F'), hint: 'Read the slope under your graph. *F* should be on the vertical axis and *v*^{2} on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'kg', q: 'Because *F* = *m* *v*^{2}/*r*, the slope equals *m*/*r*. What is the mass of the puck?', expect: c => { const s = c.slope('A', 'v2', 'F'); return s ? s * RA : null; }, hint: 'Multiply your slope by the radius, 0.400 m.' },
        { id: 'A3', kind: 'num', u: 'kg', q: 'Stop the motor and press <b>Weigh the puck</b>. What does the balance read?', expect: c => c.eq.m, rel: .004, hint: 'Read the puck’s mass from the balance on the screen, in kilograms.' },
        { id: 'A4', kind: 'num', u: '%', q: 'What is the percent difference between your mass from the graph and the balance?', expect: c => { const a = c.ans('A2'), m = c.ans('A3'); return a && m ? PL.percentDiff(a, m) : null; }, abs: .3, rel: .08, wait: 'Answer questions 2 and 3 first.', hint: 'Percent difference = |mass from graph − balance| ÷ balance × 100.' },
        { id: 'A5', kind: 'choice', q: 'The puck’s speed doubles while the radius stays the same. The force on it must become', options: ['twice as large', 'four times as large', 'half as large', 'the same, because the radius has not changed'], answer: 1, why: 'The force depends on *v*^{2}, and 2^{2} = 4. This is why a car needs so much more grip to take a curve fast.', hint: 'Your straight line was *F* against *v*^{2}, not against *v*. What happens to *v*^{2} when *v* doubles?' }
      ],
      bench: {
        controls: [
          { k: 'motor', type: 'button', name: 'Start motor' },
          { k: 'time', type: 'button', name: 'Time 10 turns', primary: true },
          { k: 'weigh', type: 'button', name: 'Weigh the puck' },
          { k: 'vec', type: 'toggle', name: 'Show arrows', def: true },
          { k: 'V', name: 'Motor voltage', u: 'V', min: 2, max: 8, step: .5, dec: 1, def: 2 }
        ],
        meters: [{ k: 'timer', name: 'Time for 10 turns', u: 's', dec: 3, idle: '0.000' }, { k: 'F', name: 'Force sensor', u: 'N', dec: 2, idle: '0.00' }, { k: 'turns', name: 'Turns counted', dec: 0, idle: '0' }]
      }
    }, {
      id: 'B', name: 'Force and radius',
      intro: 'Now the motor stays at 5.0 V, so the puck always takes the same time for one turn. You change the radius.',
      steps: [
        'Press <b>Start motor</b>, then <b>Time 10 turns</b>. Record the time below the instructions and calculate the period.',
        'Set the <b>radius</b> to the first value in the table and record the reading of the force sensor. Repeat for every radius.',
        'Calculate the speed *v* = 2π*r*/*T* in each row.'
      ],
      setup: [
        { k: 't10', name: 'Time for 10 turns at 5.0 V', u: 's', measure: (c, rnd) => t10(VB, c.eq, rnd), rel: .02, hint: 'That time does not fit 10 turns at 5.0 V. Time it again.' },
        { k: 'T', name: 'Period *T*', u: 's', calc: c => { const t = c.setup('B', 't10'); return t ? t / 10 : null; }, rel: .01, hint: 'Divide the time for 10 turns by 10.' }
      ],
      table: {
        caption: 'Motor at 5.0 V, same period throughout', rows: [.15, .2, .25, .3, .35, .4, .45].map(r => ({ r })),
        again: 'Check that the radius matches the row and the motor is running.',
        cols: [
          { k: 'r', h: '*r*', u: 'm', kind: 'given', dec: 3 },
          { k: 'F', h: '*F*', u: 'N', kind: 'read', measure: (r, c, rnd) => force(VB, r.r, c.eq, rnd), rel: .05, abs: .03, dec: 2 },
          { k: 'v', h: '*v*', u: 'm/s', kind: 'calc', calc: (r, c) => { const T = c.setup('B', 'T'); return T ? TAU * r.r / T : null; }, rel: .02, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'r', y: 'F', fit: 'line', slopeUnit: 'N/m', hint: 'Plot *F* (vertical) against *r* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'N/m', q: 'What is the slope of your graph?', expect: c => c.slope('B', 'r', 'F'), hint: 'Read the slope under your graph. *F* should be on the vertical axis and *r* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'kg', q: 'With the period fixed, *F* = 4π^{2}*m* *r*/*T*^{2}, so the slope equals 4π^{2}*m*/*T*^{2}. What mass does this give?', expect: c => { const s = c.slope('B', 'r', 'F'), T = c.setup('B', 'T'); return s && T ? s * T * T / (4 * Math.PI ** 2) : null; }, rel: .04, wait: 'You need the table and the period above it first.', hint: '*m* = slope × *T*^{2} ÷ (4π^{2}). 4π^{2} is 39.48.' },
        { id: 'B3', kind: 'choice', q: 'Two children of equal mass ride a merry-go-round. One sits twice as far from the center as the other. Compared with the inner child, the outer child needs', options: ['half the centripetal force', 'the same centripetal force', 'twice the centripetal force', 'four times the centripetal force'], answer: 2, why: 'They share the same period, so the force grows in proportion to the radius, as in your graph.', hint: 'Both children have the same period. Which of your two graphs describes that situation?' },
        { id: 'B4', kind: 'choice', q: '<b>Predict first.</b> The string is cut just as the puck passes the light beam, at the far right of its circle, moving counterclockwise. Seen from above, the puck then moves', options: ['to the right, straight out from the center', 'up the screen, in a straight line along the direction it was moving', 'on round in a curve that slowly opens out', 'inward, toward the center'], answer: 1, why: 'With no force on it the puck keeps the velocity it had at that instant, along the tangent. No force ever pushed it outward.', hint: 'Which way was the puck moving at that instant? With the string gone, is there any force left to change its velocity?' },
        { id: 'B5', kind: 'text', q: 'Now press <b>Cut the string</b> and watch. Describe the path, and explain it with Newton’s first law.', rows: 3 }
      ],
      bench: {
        controls: [
          { k: 'motor', type: 'button', name: 'Start motor' },
          { k: 'time', type: 'button', name: 'Time 10 turns', primary: true },
          { k: 'cut', type: 'button', name: 'Cut the string' },
          { k: 'vec', type: 'toggle', name: 'Show arrows', def: false },
          { k: 'r', name: 'Radius', u: 'm', min: .1, max: .45, step: .01, dec: 3, def: .3 }
        ],
        meters: [{ k: 'timer', name: 'Time for 10 turns', u: 's', dec: 3, idle: '0.000' }, { k: 'F', name: 'Force sensor', u: 'N', dec: 2, idle: '0.00' }, { k: 'V', name: 'Motor voltage', u: 'V', dec: 1 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'State the mass you found in Part A and in Part B, and the balance reading, with units. Do they agree?', rows: 4 },
      { id: 'C2', kind: 'text', q: 'In Part A the force grew with *v*^{2}. In Part B it grew with *r*. Someone says “the formula *mv*^{2}/*r* means a bigger circle needs less force.” When is that true, and when is it false?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'Why did you time 10 turns instead of one?', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, CX = 322, CY = 252, S = 480;
      let phi = .6, w = 0, on = false, count = null, turns = 0, t = 0, total = 0, Fr = 0, free = null, cutting = false, weighed = false;
      const V = () => b.pid === 'A' ? b.v.V : VB, r = () => b.pid === 'A' ? RA : b.v.r, target = () => on ? omega(V(), b.eq) : 0;
      const label = () => { b.button('motor', on ? 'Stop motor' : 'Start motor'); b.button('time', null, !!free); b.button('weigh', null, on || w > .05); b.button('cut', free ? 'Attach a new string' : 'Cut the string', cutting); };
      const newForce = () => { Fr = force(V(), r(), b.eq, b.rnd); };
      const start = () => { on = true; weighed = false; newForce(); b.run(); label(); };
      return {
        part() { on = false; w = 0; count = null; turns = 0; free = null; cutting = false; weighed = false; phi = .6; b.read('timer', null); b.read('F', null); b.read('turns', null); b.read('V', VB); label(); },
        pose() { phi = .55; },
        change(k) { if (k === 'vec') return; count = null; turns = 0; b.read('timer', null); b.read('turns', null); if (free) { free = null; } if (on) newForce(); label(); },
        press(k) {
          if (k === 'motor') { if (on) { on = false; count = null; b.read('F', null); b.run(); } else { free = null; start(); } label(); }
          if (k === 'time') { if (!on) start(); b.logRun(); count = 'wait'; turns = 0; t = 0; total = t10(V(), b.eq, b.rnd); b.read('timer', 0); b.read('turns', 0); }
          if (k === 'weigh') { weighed = true; b.say('The balance reads ' + b.eq.m.toFixed(3) + ' kilograms'); b.draw(); }
          if (k === 'cut') { if (free) { free = null; phi = 0; label(); b.read('F', null); b.draw(); return; } if (!on) start(); cutting = true; count = null; b.logRun(); label(); }
        },
        update(dt) {
          if (free) { free.d += free.v * dt / 5; if (free.d > .75) { free.d = .75; return false; } return true; }
          const g = target(); w += (g - w) * Math.min(1, dt * 5); if (Math.abs(g - w) < .004 * Math.max(1, g)) w = g;
          const p0 = phi; phi += w * dt;
          const cross = Math.floor(phi / TAU) > Math.floor(p0 / TAU), steady = on && w === g;
          if (steady) b.read('F', Fr);
          if (count === 'run') { t += dt; b.read('timer', Math.min(t, total)); }
          if (cross && steady) {
            if (cutting) { cutting = false; on = false; free = { v: w * r(), d: 0, r: r() }; phi = 0; w = 0; b.read('F', 0); label(); return true; }
            if (count === 'wait') { count = 'run'; t = (phi % TAU) / w; }
            else if (count === 'run') { turns++; b.read('turns', turns); if (turns === 10) { count = null; b.read('timer', total); b.say('10 turns took ' + total.toFixed(3) + ' seconds, force ' + Fr.toFixed(2) + ' newtons'); } }
          }
          if (!on && w < .06) { w = 0; b.read('F', null); label(); return false; }
          return true;
        },
        draw(c) {
          D.top(c); const R = r() * S;
          /* air table */
          D.box(c, 66, 6, 512, 490, 22, 'rgba(20,40,46,.10)'); D.box(c, 62, 2, 512, 490, 22, D.rad(c, 260, 160, 30, CX, CY, 380, ['#ffffff', '#dfe8ea']), '#9fb0b6', 1.4);
          c.fillStyle = 'rgba(90,115,125,.3)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 15; j++) { c.beginPath(); c.arc(82 + i * 31.5, 22 + j * 32, 1.3, 0, TAU); c.fill(); }
          [.1, .2, .3, .4].forEach(q => { c.strokeStyle = 'rgba(70,100,110,.42)'; c.lineWidth = 1; c.beginPath(); c.arc(CX, CY, q * S, 0, TAU); c.stroke(); D.text(c, b, q.toFixed(1) + ' m', CX - q * S * .707, CY + q * S * .707, { size: 11, color: D.C.soft, halo: '#eef3f4', weight: 500 }); });
          c.strokeStyle = 'rgba(200,64,47,.55)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.arc(CX, CY, R, 0, TAU); c.stroke(); c.setLineDash([]);
          /* light beam */
          const lit = !free && Math.abs(Math.sin(phi)) * R < 17 && Math.cos(phi) > 0;
          D.seg(c, CX + 26, CY, 558, CY, lit ? 'rgba(255,60,40,.25)' : 'rgba(255,60,40,.6)', 1.6);
          D.box(c, 548, CY - 17, 26, 34, 4, D.lin(c, 548, 0, 574, 0, ['#4a565e', '#1f272c']), '#11171a', .9); D.dot(c, 561, CY - 9, 3.4, lit ? '#ff4a35' : '#36d18f'); D.text(c, b, 'timer beam', 566, CY + 30, { size: 11, color: D.C.soft, weight: 500, align: 'right' });
          const px = free ? CX + free.r * S : CX + R * Math.cos(phi), py = free ? CY - free.d * S : CY - R * Math.sin(phi);
          if (free) { c.save(); c.setLineDash([3, 6]); D.seg(c, CX + free.r * S, CY, px, py, '#c8402f', 2.4); c.restore(); D.seg(c, CX, CY, CX + 34, CY - 8, '#39474f', 2); }
          else if (!weighed) D.seg(c, CX, CY, px, py, '#39474f', 2);
          /* motor hub and sensor */
          D.dot(c, CX, CY, 27, D.rad(c, CX - 8, CY - 9, 2, CX, CY, 27, ['#7b8890', '#2b343a']), '#151b1f', 1.2);
          c.save(); c.translate(CX, CY); c.rotate(-phi); D.box(c, -5, -5, 26, 10, 3, '#d7dee1', '#4e5a61', .8); c.restore(); D.dot(c, CX, CY, 6, '#1b2227');
          if (!weighed) { D.shadow(c, px + 3, py + 5, 22, 20, .3); D.dot(c, px, py, 18, D.rad(c, px - 6, py - 7, 2, px, py, 18, D.C.red), '#7a2116', 1.2); D.dot(c, px, py, 8.5, null, 'rgba(255,255,255,.55)', 1.6); }
          if (b.v.vec && !b.thumb && (w > .3 || free)) {
            const v = free ? free.v : w * r(), L = 24 + v * 22, a = free ? 0 : phi;
            D.arrow(c, b, px, py, px - Math.sin(a) * L, py - Math.cos(a) * L, D.C.velocity, { label: 'v' });
            if (!free) { const q = Math.min(R - 34, 18 + b.eq.m * w * w * r() * 11); if (q > 20) D.arrow(c, b, px, py, px - Math.cos(phi) * q, py + Math.sin(phi) * q, D.C.force, { label: 'F', at: .62, off: 17 }); }
          }
          if (b.thumb) return;
          /* the same bench from the side */
          D.box(c, 606, 16, 378, 196, 10, '#fff', '#c4d1d4', 1); D.text(c, b, 'Side view', 622, 36, { size: 12.5, align: 'left', color: D.C.soft });
          const sx = 790, sy = 140, sc = .33, X = q => sx + q * S * sc;
          D.box(c, 634, sy, 312, 11, 3, D.lin(c, 0, sy, 0, sy + 11, ['#f4f7f8', '#a9b4ba']), '#75828a', 1); [660, 920].forEach(x => D.box(c, x - 4, sy + 11, 8, 46, 1, D.lin(c, x - 4, 0, x + 4, 0, D.C.steel), '#4e5a61', .8));
          D.box(c, sx - 24, sy + 11, 48, 30, 4, D.lin(c, 0, sy, 0, sy + 41, ['#56636b', '#252e33']), '#171e22', 1); D.box(c, sx - 4, sy - 32, 8, 32, 1, D.lin(c, sx - 4, 0, sx + 4, 0, D.C.steel), '#4e5a61', .8); D.box(c, sx - 11, sy - 30, 22, 14, 3, D.lin(c, 0, sy - 30, 0, sy - 16, ['#56636b', '#252e33']), '#171e22', 1);
          const qx = free ? free.r : weighed ? null : r() * Math.cos(phi);
          if (qx != null) { if (!free) D.seg(c, X(0), sy - 9, X(qx), sy - 9, '#39474f', 1.6); D.box(c, X(qx) - 9, sy - 15, 18, 13, 3, D.lin(c, 0, sy - 15, 0, sy - 2, D.C.red), '#7a2116', 1); }
          D.text(c, b, 'motor', sx + 32, sy + 28, { size: 11.5, align: 'left', color: D.C.soft, weight: 500 }); D.text(c, b, 'force sensor', sx, sy - 45, { size: 11.5, color: D.C.soft, weight: 500 });
          /* balance */
          D.shadow(c, 795, 478, 130, 9, .4); D.box(c, 690, 420, 210, 58, 9, D.lin(c, 0, 420, 0, 478, ['#eef2f3', '#b9c4c9']), '#75828a', 1.2); D.box(c, 716, 402, 158, 12, 4, D.lin(c, 0, 402, 0, 414, ['#f7f9fa', '#a9b4ba']), '#75828a', 1); D.box(c, 786, 412, 18, 10, 1, '#8b979e');
          D.box(c, 734, 434, 122, 32, 4, '#0d1a1c', '#3a464d', 1); D.text(c, b, weighed ? b.eq.m.toFixed(3) + ' kg' : '0.000 kg', 795, 451, { size: 20, weight: 700, color: weighed ? D.C.mint : '#5f7a76', font: '"DIN Alternate",Bahnschrift,' + D.FONT });
          if (weighed) { D.box(c, 768, 374, 54, 28, 7, D.lin(c, 0, 374, 0, 402, D.C.red), '#7a2116', 1.2); D.box(c, 774, 378, 42, 4, 2, 'rgba(255,255,255,.4)'); }
          D.text(c, b, 'Balance', 795, 354, { size: 12.5, color: D.C.soft });
        }
      };
    }
  });
})(globalThis.PL);
