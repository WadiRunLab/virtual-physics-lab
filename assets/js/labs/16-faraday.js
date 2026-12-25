/* Lab 16. A coil in a field that changes at a steady rate, then a coil that turns between two magnets. */
(function (PL) {
  'use strict';
  const F = PL.frac, TAU = Math.PI * 2, NA = 200, NB = 150, AB = 24e-4;                        /* turns in Part A, turns and area (m2) of the generator coil */
  const area = eq => Math.PI * (eq.d / 100) ** 2 / 4, volts = (N, dt, eq) => N * eq.B0 * area(eq) / dt * 1000;      /* mV */
  const peak = (f, eq) => TAU * f * NB * eq.B * AB;                                            /* V */
  const mV = (v, rnd) => PL.noisy(v, .004, .15, rnd), top = (v, rnd) => v ? PL.noisy(v, .004, .003, rnd) : 0;
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 16, id: 'faraday', title: 'Faraday’s law of induction',
    find: 'Make a voltage with a changing magnetic field, then turn a coil to build a generator.',
    stage: 'A flat coil in the field of an electromagnet, connected to a voltmeter and a data logger',
    goal: 'Show that a changing magnetic flux makes a voltage, test Faraday’s law with numbers, and use it to find the field inside a generator.',
    background: `<p>The magnetic flux through a coil measures how much field passes through it. When the field *B* goes straight through a coil with area *A*, the flux is</p>
      <div class="eq">*Φ* = *BA*</div>
      <p>Faraday’s law says that a voltage appears in the coil whenever the flux changes. For a coil with *N* turns, its size is</p>
      <div class="eq">*V* = *N* ${F('Δ*Φ*', 'Δ*t*')}</div>
      <p>A constant flux makes no voltage, however strong the field is. Lenz’s law gives the direction: the induced current makes a field of its own that works against the change.</p>
      <p>In a generator the field stays the same, but the coil turns. The flux goes up and down, and so does the voltage. A coil that turns *f* times per second gives a peak voltage</p>
      <div class="eq">*V*_{peak} = 2π*f* *NBA*</div>
      <p>Flux is measured in webers, and 1 Wb is the same as 1 V·s.</p>`,
    equipmentList: ['Electromagnet whose field can fall or rise at a steady rate', 'Three flat coils with 100, 200 and 400 turns and the same diameter', 'Voltmeter that shows the average voltage during the change', 'Data logger that draws the field and the voltage', 'Generator: a coil with 150 turns and an area of 24.0 cm^{2} that turns between two magnets'],
    equipment: pick => ({ B0: pick(.3, .6, .02), d: pick(3, 4.2, .1), B: pick(.08, .2, .005) }),
    model: { volts, peak, area },
    thumb: [20, 66, 480], thumbPart: 'B', thumbValues: { f: 6 },

    parts: [{
      id: 'A', name: 'A changing field',
      intro: 'A flat coil sits between the poles of an electromagnet. The field goes straight into the screen. You switch it off slowly or quickly and record the voltage in the coil.',
      steps: [
        'Record the field *B*_{0} from the field sensor. Read the diameter *d* of the coil from its label and calculate the area *A* = π*d*^{2}/4.',
        'Leave the coil at 200 turns. Set the <b>ramp time</b> to the first value in the table and press <b>Start the ramp</b>. Record the voltage *V*.',
        'Repeat for every ramp time, and calculate 1/Δ*t*.'
      ],
      setup: [
        { k: 'B0', name: 'Field before the ramp *B*_{0}', u: 'T', measure: c => c.eq.B0, rel: .005, hint: 'Set the field to “Falls to zero” and copy the field sensor before you start the ramp.' },
        { k: 'A', name: 'Area of the coil *A*', u: 'cm^{2}', calc: c => area(c.eq) * 1e4, rel: .012, hint: '*A* = π*d*^{2}/4, with the diameter in cm from the label.' }
      ],
      table: {
        caption: '200 turns, field falls to zero', rows: [.4, .5, .8, 1, 2, 4].map(dt => ({ dt })), again: 'Check the ramp time and the 200 turns, then start the ramp again.',
        cols: [
          { k: 'dt', h: 'Δ*t*', p: 'ramp time', u: 's', kind: 'given', dec: 1 },
          { k: 'V', h: '*V*', p: 'voltage V', u: 'mV', kind: 'read', measure: (r, c, rnd) => mV(volts(NA, r.dt, c.eq), rnd), rel: .018, abs: .5, dec: 1 },
          { k: 'inv', h: '1/Δ*t*', u: '1/s', kind: 'calc', calc: r => 1 / r.dt, rel: .01, dec: 2 }
        ]
      },
      graphs: [{ id: 'A1', x: 'inv', y: 'V', fit: 'line', slopeUnit: 'mV·s', hint: 'Plot *V* (vertical) against 1/Δ*t* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'mV·s', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'inv', 'V'), rel: .015, hint: 'Read the slope under your graph. *V* should be on the vertical axis and 1/Δ*t* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'mV·s', q: 'Faraday’s law says that the slope is *N* Δ*Φ*. The flux drops from *B*_{0}*A* to zero. Calculate *N* *B*_{0}*A* with *N* = 200.', expect: c => { const B = c.setup('A', 'B0'), a = c.setup('A', 'A'); return B && a ? NA * B * a * 1e-4 * 1000 : null; }, rel: .012, wait: 'Fill in *B*_{0} and *A* above the table first.', hint: 'Change the area to m^{2} first: 1 cm^{2} is 10^{−4} m^{2}. The result is in V·s. Multiply by 1000 to get mV·s.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent difference between the two?', expect: c => pct(c.ans('A1'), c.ans('A2')), abs: .15, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |slope − *NB*_{0}*A*| ÷ *NB*_{0}*A* × 100.' },
        { id: 'A4', kind: 'choice', q: 'Look at the coil before you start the ramp. The field is at its full strength, but the voltage is zero. Why?', options: ['The field is too weak to make a voltage', 'The flux through the coil is not changing', 'The coil has no resistance', 'The voltmeter only measures negative voltages'], answer: 1, why: 'Only a change of the flux makes a voltage.', hint: 'Which quantity is on the right side of Faraday’s law?' },
        { id: 'A5', kind: 'choice', q: '<b>Predict first.</b> You let the field rise from zero instead of fall to zero, in the same time. The voltage', options: ['is the same as before', 'has the same size but the opposite sign', 'is zero', 'is twice as large'], answer: 1, why: 'The flux changes at the same rate, but the other way. The induced current turns around too, as Lenz’s law says. Try it.', hint: 'Is the change of the flux as fast as before? Is it in the same direction?' },
        { id: 'A6', kind: 'predict', u: 'mV', q: 'Predict the voltage for the coil with 400 turns and a ramp time of 1.0 s, with the field falling to zero. Then test it.', expect: c => { const s = c.slope('A', 'inv', 'V'); return s ? 2 * s : null; }, rel: .015, truth: c => volts(400, 1, c.eq), mrel: .018, mabs: .5, hint: 'Your slope belongs to 200 turns. Twice as many turns give twice the voltage.', again: 'That is not the voltage for 400 turns and 1.0 s. Check both settings and start the ramp again.' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Start the ramp', primary: true },
          { k: 'dir', type: 'choice', half: true, name: 'Field', def: 'down', options: [['down', 'Falls to zero'], ['up', 'Rises from zero']] },
          { k: 'N', type: 'choice', half: true, name: 'Turns of the coil', def: '200', options: [['100', '100'], ['200', '200'], ['400', '400']] },
          { k: 'dt', name: 'Ramp time Δ*t*', u: 's', min: .2, max: 4, step: .1, dec: 1, def: 1 }
        ],
        meters: [{ k: 'V', name: 'Voltage *V*', u: 'mV', dec: 1 }, { k: 'B', name: 'Field sensor', u: 'T', dec: 2 }]
      }
    }, {
      id: 'B', name: 'A generator',
      intro: 'Now the field stays the same and the coil turns. You turn it faster and faster and record the peak voltage.',
      steps: [
        'Set the <b>turns per second</b> to the first value in the table and record the peak voltage *V*_{peak}.',
        'Repeat for every value. The turning is shown 12 times slower than it really is.'
      ],
      table: {
        caption: 'Coil with 150 turns and an area of 24.0 cm²', rows: [2, 4, 6, 8, 10, 12].map(f => ({ f })), again: 'Check that the turns per second match the row.',
        cols: [
          { k: 'f', h: '*f*', p: 'turns per second f', u: 'Hz', kind: 'given', dec: 1 },
          { k: 'V', h: '*V*_{peak}', p: 'peak voltage', u: 'V', kind: 'read', measure: (r, c, rnd) => top(peak(r.f, c.eq), rnd), rel: .015, abs: .01, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 'f', y: 'V', fit: 'line', slopeUnit: 'V·s', hint: 'Plot *V*_{peak} (vertical) against *f* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'V·s', q: 'What is the slope of your graph? One V/Hz is the same as one V·s.', expect: c => c.slope('B', 'f', 'V'), rel: .015, hint: 'Read the slope under your graph. *V*_{peak} should be on the vertical axis and *f* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'T', q: 'The slope equals 2π*NBA*. How strong is the field *B* between the magnets?', expect: c => { const s = c.slope('B', 'f', 'V'); return s ? s / (TAU * NB * AB) : null; }, rel: .015, hint: '*B* = slope ÷ (2π × 150 × *A*), with *A* = 24.0 × 10^{−4} m^{2}.' },
        { id: 'B3', kind: 'num', u: '%', q: 'Now switch on the <b>Field sensor</b>. What is the percent difference between your field and the sensor?', expect: c => pct(c.ans('B2'), c.eq.B), abs: .3, rel: .1, wait: 'Answer question 2 first.', hint: 'Percent difference = |your *B* − sensor| ÷ sensor × 100.' },
        { id: 'B4', kind: 'predict', u: 'V', q: 'Use your slope to predict the peak voltage at 15 turns per second. Then test it.', expect: c => { const s = c.slope('B', 'f', 'V'); return s ? s * 15 : null; }, rel: .015, truth: c => peak(15, c.eq), mrel: .015, mabs: .01, hint: 'Multiply your slope by 15 Hz.', again: 'That is not the peak voltage at 15 turns per second. Check the setting.' },
        { id: 'B5', kind: 'choice', q: 'Watch the coil and the two curves. At which moment is the voltage largest?', options: ['When the most field passes through the coil', 'When no field passes through the coil, because then the flux changes the fastest', 'When the coil stands still for a moment', 'The voltage is the same all the time'], answer: 1, why: 'The voltage depends on how fast the flux changes, not on how large it is.', hint: 'Where is the flux curve when the voltage curve is at its top? Where is the flux curve the steepest?' },
        { id: 'B6', kind: 'choice', q: 'You connect a lamp to the generator, and the coil gets harder to turn. Why?', options: ['The lamp makes the coil heavier', 'The magnets get stronger', 'The current in the coil feels a force from the magnets that works against the turning', 'The friction grows because of the light'], answer: 2, why: 'This is Lenz’s law. The work you do against this force becomes the energy of the light.', hint: 'Where does the energy of the light come from? Think of Lenz’s law.' }
      ],
      bench: {
        controls: [
          { k: 'probe', type: 'toggle', name: 'Field sensor', def: false },
          { k: 'f', name: 'Turns per second *f*', u: 'Hz', min: 0, max: 16, step: .5, dec: 1, def: 1 }
        ],
        meters: [{ k: 'V', name: 'Peak voltage *V*_{peak}', u: 'V', dec: 2 }, { k: 'f', name: 'Turns per second *f*', u: 'Hz', dec: 1 }, { k: 'B', name: 'Field sensor', u: 'T', dec: 3 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'What has to happen to make a voltage in a coil? How does its size depend on the time and on the number of turns? Use your own numbers.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'State the field of the generator in teslas, and how well it agrees with the sensor. Name two ways to get a higher voltage from the same magnets.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A phone charges on a wireless pad with no metal contact. There is a coil in the pad and a coil in the phone. Explain how the energy gets across, and why a steady current in the pad would not work.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, CX = 262, CY = 236, RP = 158, GX = 250, GY = 214, RED = '#c0573a', BLK = '#2b363d', LEAD = .4;    /* A: middle and radius of the pole; B: middle of the turning coil */
      let phase = 'ready', t = 0, E = 0, tB = [], tV = [], ph = .06, Vp = 0, run = 0;
      const A = () => b.pid === 'A', full = () => LEAD * 2 + b.v.dt, down = () => b.v.dir === 'down', sign = () => down() ? 1 : -1;
      const field = s => { const q = Math.max(0, Math.min(1, (s - LEAD) / b.v.dt)); return b.eq.B0 * (down() ? 1 - q : q); }, now = () => phase === 'ready' ? field(0) : field(t);
      const ready = () => { phase = 'ready'; t = 0; tB = []; tV = []; b.read('V', 0); b.read('B', field(0)); };
      const spin = () => { Vp = top(peak(b.v.f, b.eq), b.rnd); b.read('V', Vp); b.read('f', b.v.f); b.read('B', b.v.probe ? b.eq.B : null, b.v.probe ? null : 'off'); };
      return {
        part() { if (A()) ready(); else { spin(); if (!b.calm) b.run(); } },
        change(k) { if (A()) { b.stop(); ready(); } else { spin(); if (k === 'f') b.logRun(); if (!b.running && !b.calm) b.run(); } },
        pose() { ph = .07; },
        press() { b.stop(); ready(); b.logRun(); E = sign() * mV(volts(+b.v.N, b.v.dt, b.eq), b.rnd); phase = 'go'; b.read('V', null, '…'); b.run(); },
        update(dt) {
          if (!A()) { ph = (ph + dt * b.v.f / 12) % 1; return true; }
          t = Math.min(full(), t + dt); const on = t > LEAD && t < LEAD + b.v.dt, v = on ? E * (1 + .012 * PL.gauss(b.rnd)) : .4 * PL.gauss(b.rnd); tB.push([t, field(t)]);
          if (on && !run) { tV.push([LEAD, 0], [LEAD, E]); } if (!on && run) tV.push([LEAD + b.v.dt, E], [LEAD + b.v.dt, 0]); run = on; tV.push([t, v]); b.read('B', field(t));
          if (t >= full()) { phase = 'done'; run = 0; b.read('V', E); b.say('Average voltage ' + E.toFixed(1) + ' millivolts'); return false; } return true;
        },
        draw(c) {
          D.top(c);
          if (A()) {
            const Bn = now(), w = Bn / b.eq.B0, on = phase === 'go' && t > LEAD && t < LEAD + b.v.dt, R = b.eq.d / 2 * 46;
            /* pole of the magnet with the field going into the screen */
            D.shadow(c, CX, CY + RP + 4, RP * 1.05, 14, .35); D.dot(c, CX, CY, RP + 8, D.rad(c, CX - 60, CY - 70, 20, CX, CY, RP + 8, ['#8e9aa1', '#5a666d', '#3a454b']), '#222b30', 1.6); D.dot(c, CX, CY, RP, D.rad(c, CX - 50, CY - 60, 20, CX, CY, RP, ['#e6ecee', '#cbd5d9', '#a9b6bb']), '#5a666d', 1);
            if (w > .02) { D.dot(c, CX, CY, RP, 'rgba(38,96,170,' + (.26 * w).toFixed(3) + ')'); c.strokeStyle = 'rgba(20,63,120,' + (.2 + .75 * w).toFixed(3) + ')'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); const s = 3 + 5 * w; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = CX + i * 43, y = CY + j * 43; if (Math.hypot(x - CX, y - CY) > RP - 14) continue; c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); } c.stroke(); }
            /* the coil and its leads */
            D.wire(c, [[CX + R - 4, CY - 9], [CX + RP + 28, CY - 9], [CX + RP + 28, 414]], RED, 4); D.wire(c, [[CX + R - 4, CY + 9], [CX + RP + 14, CY + 9], [CX + RP + 14, 414]], BLK, 4); const loops = { 100: 3, 200: 5, 400: 8 }[b.v.N]; for (let i = 0; i < loops; i++) { D.dot(c, CX, CY, R - i * 3.1, null, '#5c2f12', 3.4); D.dot(c, CX, CY, R - i * 3.1, null, i % 2 ? '#c97a43' : '#e39b66', 2.2); }
            if (on) { const d = down() ? 1 : -1, r = R - loops * 1.5; for (let k = 0; k < 6; k++) { const q = k * TAU / 6 + d * (t * 2.2 % TAU), x = CX + r * Math.cos(q), y = CY + r * Math.sin(q), tx = -d * Math.sin(q), ty = d * Math.cos(q), s = 11; c.fillStyle = '#ffd76a'; c.strokeStyle = '#5a3a00'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + tx * s, y + ty * s); c.lineTo(x - tx * s * .6 - ty * s * .75, y - ty * s * .6 + tx * s * .75); c.lineTo(x - tx * s * .6 + ty * s * .75, y - ty * s * .6 - tx * s * .75); c.closePath(); c.fill(); c.stroke(); } }
            if (b.thumb) return;
            D.tag(c, b, on ? 'induced current' : w > .02 ? 'field into the screen' : 'no field', CX, CY - RP + 24, { size: 13 }); D.tag(c, b, b.v.N + ' turns, d = ' + b.eq.d.toFixed(1) + ' cm', CX, CY + RP - 24, { size: 13 });
            D.meter(c, b, 24, 406, 246, 80, 'Field sensor', PL.fixed(Bn, 2) + ' T', { size: 24 }); D.meter(c, b, 284, 406, 246, 80, 'Average voltage', phase === 'go' ? '…' : phase === 'done' ? PL.fixed(E, 1) + ' mV' : '0.0 mV', { size: 24 });
            /* data logger: the field on top, the voltage below */
            const sm = b.k < .5; D.screen(c, b, 552, 58, 434, 428, sm ? '' : 'Data logger'); const T = full(), xs = [.2, .5, 1].find(s => T / s <= 7) || 1, vm = Math.max(50, volts(+b.v.N, b.v.dt, b.eq)), hi = [50, 100, 200, 400, 800, 1600].find(h => h >= vm * 1.1) || 3200, base = { x: 620, w: 348, t: T, xstep: xs };
            D.plot(c, b, Object.assign({ y: sm ? 84 : 102, h: sm ? 116 : 128, lo: 0, hi: .8, step: .2, dec: 1, ylab: 'B (T)', traces: [{ pts: tB, col: D.C.sky, live: phase === 'go' }] }, base)); D.plot(c, b, Object.assign({ y: sm ? 250 : 274, h: sm ? 142 : 152, lo: -hi, hi, step: hi / 2, dec: 0, ylab: sm ? 'mV' : 'V (mV)', xlab: 't (s)', below: true, traces: [{ pts: tV, col: D.C.amber, live: phase === 'go' }] }, base));
            return;
          }
          /* generator: two magnets, a coil that turns about an upright axle, slip rings and a motor */
          const a = ph * TAU, W2 = 88, H2 = 96, f = b.v.f, mag = (x, w, col, s) => { D.shadow(c, x + w / 2, GY + 122, w * .7, 9, .35); D.box(c, x, GY - 112, w, 228, 7, D.lin(c, x, 0, x + w, 0, s < 0 ? [col[2], col[1], col[0]] : [col[0], col[1], col[2]]), col[2], 1.5); D.text(c, b, s < 0 ? 'N' : 'S', x + w / 2, GY, { f: 44, weight: 800, color: 'rgba(255,255,255,.95)' }); };
          mag(24, 92, D.C.red, -1); mag(384, 92, D.C.blue, 1); for (let i = -4; i <= 4; i++) D.ray(c, 120, GY + i * 24, 380, GY + i * 24, 'rgba(23,100,90,.42)', 1.7, .9);
          const at = (u, v) => { const x = u * Math.cos(a), z = u * Math.sin(a), s = 1 / (1 - z / 760); return [GX + x * s, GY + v * s, z]; }, side = (s, front) => { for (let k = 0; k < 5; k++) { const u = s * (W2 - k * 4), v = H2 - k * 4, p = [at(0, -v), at(u, -v), at(u, v), at(0, v)]; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineJoin = 'round'; c.strokeStyle = '#5c2f12'; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = front ? '#eda873' : '#a86a3d'; c.lineWidth = 2.8; c.stroke(); } };
          const right = Math.sin(a) >= 0 ? 1 : -1; side(-right, false); D.box(c, GX - 5, GY - 126, 10, 296, 2, D.lin(c, GX - 5, 0, GX + 5, 0, D.C.steel), '#4a565d', 1); side(right, true);
          [342, 362].forEach((y, i) => { D.box(c, GX - 17, y, 34, 11, 3, D.lin(c, GX - 17, 0, GX + 17, 0, D.C.brass), '#6b4d15', 1.1); D.wire(c, [[GX + 20, y + 5], [420, y + 5], [420 + i * 14, y + 5], [420 + i * 14, 300 + 0], [496, 300 + 0]].slice(0, 3).concat([[420 + i * 14, 462 - i * 14], [500, 462 - i * 14]]), i ? BLK : RED, 3.6); D.box(c, GX + 15, y + 1, 12, 9, 1.5, '#2f3a40', '#12181b', .8); });
          D.box(c, GX - 72, 386, 144, 84, 10, D.lin(c, 0, 386, 0, 470, ['#4a565e', '#1f272c']), '#11171a', 1.4); D.shadow(c, GX, 474, 96, 9, .4); if (b.thumb) return; D.text(c, b, 'motor', GX, 412, { size: 12.5, color: '#d5e2e3' }); D.text(c, b, PL.fixed(f, 1) + ' Hz', GX, 443, { size: 21, weight: 700, color: D.C.mint, max: 130 });
          D.meter(c, b, 500, 58, 236, 104, 'Peak voltage', PL.fixed(Vp, 2) + ' V', { size: 32 }); D.meter(c, b, 750, 58, 236, 104, 'Field sensor', b.v.probe ? PL.fixed(b.eq.B, 3) + ' T' : 'off', { size: 28, color: b.v.probe ? D.C.mint : '#54706f' });
          const key = [['voltage', D.C.amber], [b.k < .5 ? 'flux' : 'flux (own scale)', D.C.sky]]; D.screen(c, b, 500, 176, 486, 306, 'Voltage and flux during 1 second', key, 12); const P0 = peak(f, b.eq), hi = [1, 2, 3, 4, 6, 8].find(h => h >= P0 * 1.2) || 10, vt = [], ft = [], n = 400; for (let i = 0; i <= n; i++) { const s = i / n; vt.push([s, P0 * Math.cos(TAU * f * s)]); ft.push([s, hi * .55 * Math.sin(TAU * f * s)]); }
          const q = { x: 552, y: b.k < .5 ? 226 : 222, w: 416, h: b.k < .5 ? 168 : 196, t: 1, xstep: .2, lo: -hi, hi, step: hi === 3 ? 1 : hi === 6 ? 2 : hi / 2, dec: hi < 2 ? 1 : 0, below: true, ylab: 'V (V)', xlab: 't (s)' }; D.plot(c, b, Object.assign(q, { traces: f ? [{ pts: ft, col: D.C.sky, live: false }, { pts: vt, col: D.C.amber, live: false }] : [] })); D.legend(c, b, 972, b.k < .5 ? 200 : 197, key, 12);
          if (f) { const s = ph / f; [[D.C.amber, P0 * Math.cos(a)], [D.C.sky, hi * .55 * Math.sin(a)]].forEach(([col, v]) => D.dot(c, q.x + q.w * s, q.y + q.h / 2 * (1 - v / hi), Math.max(6, 2.6 / b.k), col, '#0d1a1c', 1.6)); }
        }
      };
    }
  });
})(globalThis.PL);
