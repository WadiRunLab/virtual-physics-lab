/* Lab 19. A mass spectrometer that sorts isotopes, then the decay of a radioactive sample. */
(function (PL) {
  'use strict';
  const F = PL.frac, B0 = .3, U = 1.66054e-27, QE = 1.60218e-19;
  const IONS = [['C', '^{12}C', 12], ['Ne', '^{20}Ne', 19.992], ['Ar', '^{40}Ar', 39.962], ['Kr', '^{84}Kr', 83.912], ['Xe', '^{132}Xe', 131.904]];
  /* elements with two stable isotopes: name, protons, atomic mass, [mass, share in %] of both. The two without isotopes are only there to choose from. */
  const EL = [['Chlorine', 17, 35.45, [34.969, 75.8], [36.966, 24.2]], ['Potassium', 19, 39.10], ['Copper', 29, 63.55, [62.930, 69.2], [64.928, 30.8]], ['Zinc', 30, 65.38], ['Gallium', 31, 69.72, [68.926, 60.1], [70.925, 39.9]], ['Bromine', 35, 79.90, [78.918, 50.7], [80.916, 49.3]], ['Rubidium', 37, 85.47, [84.912, 72.2], [86.909, 27.8]], ['Silver', 47, 107.87, [106.905, 51.8], [108.905, 48.2]]];
  const ISO = [['Oxygen-15', 2.04], ['Barium-137m', 2.55], ['Vanadium-52', 3.74], ['Copper-66', 5.12], ['Nitrogen-13', 9.97], ['Carbon-11', 20.4]];      /* half-lives in minutes */
  const kay = eq => 2 * eq.V * 1000 * U / (QE * B0 * B0) * 1e4, wide = (m, eq) => 2 * Math.sqrt(kay(eq) * m);       /* r2 per mass unit in cm2, and the width of the half circle in cm */
  const line = (m, eq, rnd) => PL.noisy(wide(m, eq), 0, .015, rnd), part = (s, rnd) => PL.noisy(s, 0, .25, rnd);
  const mean = (t, eq) => eq.bg + eq.N * Math.pow(.5, t / ISO[eq.T][1]), count = (m, rnd) => rnd ? Math.round(m + Math.sqrt(m) * PL.gauss(rnd)) : m;
  const best = (list, x, k) => list.reduce((a, q, i) => Math.abs(q[k] - x) < Math.abs(list[a][k] - x) ? i : a, 0), un = (c, i) => EL[c.eq.E][3 + i];
  const mass = (c, i) => { const f = c.fit('A', 'm', 'r2', true), d = c.setup('A', 'd' + i); return f && d ? d * d / 4 / f.m : null; };

  PL.define({
    n: 19, id: 'nuclear', title: 'Isotopes and nuclear physics',
    find: 'Weigh atoms with a magnetic field to identify an element, then find the half-life of a radioactive sample.',
    stage: 'A mass spectrometer: ions come out of a slit and a magnetic field bends them into half circles',
    goal: 'Weigh the isotopes of an unknown element with a mass spectrometer and identify it. Then measure how fast a radioactive sample decays and find its half-life.',
    background: `<p>The nucleus of an atom is made of protons and neutrons. The number of protons *Z* decides which element it is. Atoms of one element can have different numbers of neutrons, and these are called isotopes. The mass number *A* counts protons and neutrons together: carbon-14 has 6 protons and 8 neutrons.</p>
      <p>A mass spectrometer sorts ions by their mass. All ions carry the charge *e* and pass through the same voltage *V*. Then a magnetic field *B* bends their path into a half circle with radius *r*. Heavier ions make larger circles:</p>
      <div class="eq">*r*^{2} = ${F('2*V*', '*eB*^{2}')} *m*</div>
      <p>Masses of atoms are given in atomic mass units, u. The mass in the periodic table is the average over the natural mix of isotopes.</p>
      <p>Some nuclei are unstable. They decay at random and send out radiation. After one half-life *T*_{1/2}, half of the nuclei are left, and the number of counts in a detector drops in the same way:</p>
      <div class="eq">*N* = *N*_{0}e^{−*λt*} &nbsp; <small>so</small> &nbsp; ln *N* = ln *N*_{0} − *λt* &nbsp; <small>and</small> &nbsp; *T*_{1/2} = ${F('0.693', '*λ*')}</div>`,
    equipmentList: ['Mass spectrometer with a magnetic field of 0.300 T', 'Five known gases to calibrate it, and an unknown element', 'Detector that shows where the ions land and how many of them', 'Radioactive samples that all start with the same number of nuclei', 'Radiation counter with a clock'],
    equipment: pick => ({ V: pick(1.5, 2, .1), E: pick.from([0, 2, 4, 5, 6, 7]), T: pick.from([0, 1, 2, 3, 4]), N: pick(8000, 12000, 500), bg: pick(60, 100, 5) }),
    model: { wide, mean, EL, ISO, kay },
    thumb: [28, 62, 540], thumbValues: { s: 'X' },

    parts: [{
      id: 'A', name: 'Weighing isotopes',
      intro: 'You shoot ions through a slit into a magnetic field. They turn around in a half circle and land on the detector. First you use gases with known masses, and then an unknown element.',
      steps: [
        'Choose the first <b>sample</b> in the table and press <b>Shoot the ions</b>. Record the distance *d* from the slit to the line on the detector.',
        'Repeat for all five gases.',
        'The distance is the full width of the half circle. Calculate the radius *r* = *d*/2, and then *r*^{2}.'
      ],
      setup: [
        { k: 'd1', name: 'Line 1 *d*_{1}', u: 'cm', late: true, measure: (c, rnd) => line(un(c, 0)[0], c.eq, rnd), rel: 0, abs: .06, hint: 'Choose the sample Unknown, shoot the ions, and copy the distance of the first line.' },
        { k: 'd2', name: 'Line 2 *d*_{2}', u: 'cm', late: true, measure: (c, rnd) => line(un(c, 1)[0], c.eq, rnd), rel: 0, abs: .06, hint: 'Choose the sample Unknown, shoot the ions, and copy the distance of the second line.' },
        { k: 's1', name: 'Share of line 1', u: '%', late: true, measure: (c, rnd) => part(un(c, 0)[1], rnd), rel: 0, abs: 1, hint: 'Copy the share of line 1 from the instruments.' },
        { k: 's2', name: 'Share of line 2', u: '%', late: true, measure: (c, rnd) => part(un(c, 1)[1], rnd), rel: 0, abs: 1, hint: 'Copy the share of line 2 from the instruments.' }
      ],
      late: { title: 'The unknown element', hint: 'Now choose the sample <b>Unknown</b> and shoot the ions. You get two lines, because this element has two isotopes.' },
      table: {
        caption: 'Gases with known masses', rows: IONS.map(q => ({ ion: q[1], m: q[2] })), again: 'Check that the sample matches the row, and shoot the ions again.',
        cols: [
          { k: 'ion', h: 'Sample', kind: 'given', label: true },
          { k: 'm', h: '*m*', p: 'mass m', u: 'u', kind: 'given', dec: 2 },
          { k: 'd', h: '*d*', p: 'distance d', u: 'cm', kind: 'read', measure: (r, c, rnd) => line(r.m, c.eq, rnd), rel: 0, abs: .06, dec: 2 },
          { k: 'r', h: '*r*', p: 'radius r', u: 'cm', kind: 'calc', calc: r => r.d ? r.d / 2 : null, rel: .003, dec: 2 },
          { k: 'r2', h: '*r*^{2}', u: 'cm^{2}', kind: 'calc', calc: r => r.d ? r.d * r.d / 4 : null, rel: .006, dec: 1 }
        ]
      },
      graphs: [{ id: 'A1', x: 'm', y: 'r2', fit: 'zero', slopeUnit: 'cm^{2}/u', hint: 'Plot *r*^{2} (vertical) against *m* (horizontal). An ion with no mass would have no radius, so choose the straight line through (0, 0).' }],
      questions: [
        { id: 'A1', kind: 'num', u: 'cm^{2}/u', q: 'What is the slope of your graph?', expect: c => { const f = c.fit('A', 'm', 'r2', true); return f ? f.m : null; }, rel: .006, hint: 'Read the slope under your graph. *r*^{2} should be on the vertical axis, *m* on the horizontal axis, and the line should go through (0, 0).' },
        { id: 'A2', kind: 'num', u: 'u', q: 'Use the slope to find the mass of the isotope that makes line 1.', expect: c => mass(c, 1), rel: .006, wait: 'Fill in the table and the values of the unknown element first.', hint: '*m* = *r*^{2} ÷ slope, and *r* is half of *d*_{1}.' },
        { id: 'A3', kind: 'num', u: 'u', q: 'Find the mass of the isotope that makes line 2.', expect: c => mass(c, 2), rel: .006, wait: 'Fill in the table and the values of the unknown element first.', hint: '*m* = *r*^{2} ÷ slope, and *r* is half of *d*_{2}.' },
        { id: 'A4', kind: 'num', u: 'u', q: 'What is the average atomic mass of the element?', expect: c => { const a = c.ans('A2'), b = c.ans('A3'), s = c.setup('A', 's1'), t = c.setup('A', 's2'); return a && b && s && t ? (a * s + b * t) / 100 : null; }, rel: .004, wait: 'Answer questions 2 and 3 first.', hint: 'Multiply each mass by its share (75.0% is 0.750) and add the two results.' },
        { id: 'A5', kind: 'choice', q: 'Which element is it?', options: EL.map(e => e[0] + ', *Z* = ' + e[1] + ', ' + e[2].toFixed(2) + ' u'), answer: c => { const m = c.ans('A4'); return m ? best(EL, m, 2) : c.eq.E; }, why: 'The average mass is the one you find in the periodic table.', hint: 'Look for the atomic mass that is closest to your average.' },
        { id: 'A6', kind: 'num', u: 'neutrons', q: 'Round the mass of the lighter isotope to a whole number. This is its mass number *A*. How many neutrons does its nucleus have?', expect: c => Math.round(un(c, 0)[0]) - EL[c.eq.E][1], rel: 0, abs: .1, hint: 'Neutrons = *A* − *Z*. You find *Z*, the number of protons, in question 5.' },
        { id: 'A7', kind: 'choice', q: 'What do the two isotopes have in common?', options: ['The same number of neutrons', 'The same number of protons', 'The same mass', 'The same mass number'], answer: 1, why: 'That is why they are the same element and behave the same way in chemistry.', hint: 'Which number decides what element an atom is?' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Shoot the ions', primary: true },
          { k: 's', type: 'choice', name: 'Sample', def: 'C', options: IONS.map(q => [q[0], q[1]]).concat([['X', 'Unknown']]) }
        ],
        meters: [{ k: 'd1', name: 'Line 1: distance *d*', u: 'cm', dec: 2 }, { k: 's1', name: 'Share of line 1', u: '%', dec: 1 }, { k: 'd2', name: 'Line 2: distance *d*', u: 'cm', dec: 2 }, { k: 's2', name: 'Share of line 2', u: '%', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Radioactive decay',
      intro: 'The lab makes a fresh radioactive sample for every count, always with the same number of nuclei. You wait for some minutes and then count the radiation for 20 seconds.',
      steps: [
        'First measure the background. Set the sample to <b>Taken away</b>, press <b>Count for 20 s</b> and record the counts. They come from the room, not from the sample.',
        'Put the sample <b>in place</b>. Set the <b>waiting time</b> *t* to the first value in the table, press <b>Count for 20 s</b> and record *N*. Repeat for every time. The clock runs fast while you wait.',
        'Subtract the background from every count to get *N*_{s}, the counts from the sample. Then calculate ln *N*_{s} with the ln key of your calculator.'
      ],
      setup: [{ k: 'bg', name: 'Background in 20 s', u: 'counts', measure: (c, rnd) => count(c.eq.bg, rnd), rel: 0, abs: 26, hint: 'Take the sample away and count again. The number should be much smaller than your first count with the sample.' }],
      table: {
        caption: 'Counts in 20 seconds', rows: [0, 2, 4, 6, 8, 10, 12].map(t => ({ t })), again: 'Check that the sample is in place and that the waiting time matches the row, and count again.',
        cols: [
          { k: 't', h: '*t*', p: 'time t', u: 'min', kind: 'given', dec: 0 },
          { k: 'N', h: '*N*', p: 'counts N', kind: 'read', measure: (r, c, rnd) => count(mean(r.t, c.eq), rnd), rel: .04, abs: 100, dec: 0 },
          { k: 'S', h: '*N*_{s}', p: 'counts from the sample', kind: 'calc', calc: (r, c) => { const g = c.setup('B', 'bg'); return r.N != null && g != null ? r.N - g : null; }, rel: .002, abs: 1, dec: 0 },
          { k: 'ln', h: 'ln *N*_{s}', kind: 'calc', calc: r => r.S > 0 ? Math.log(r.S) : null, rel: .001, abs: .006, dec: 2 }
        ]
      },
      graphs: [{ id: 'B1', x: 't', y: 'ln', fit: 'line', slopeUnit: '1/min', hint: 'Plot ln *N*_{s} (vertical) against *t* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: '1/min', q: 'What is the slope of your graph? It equals −*λ*, so it is negative.', expect: c => c.slope('B', 't', 'ln'), rel: .015, abs: .001, hint: 'Read the slope under your graph, and do not forget its sign. ln *N*_{s} should be on the vertical axis.' },
        { id: 'B2', kind: 'num', u: 'min', q: 'What is the half-life of the sample?', expect: c => { const s = c.ans('B1'); return s ? Math.LN2 / Math.abs(s) : null; }, rel: .015, wait: 'Answer question 1 first.', hint: '*T*_{1/2} = 0.693/*λ*, and *λ* is your slope without the minus sign.' },
        { id: 'B3', kind: 'choice', q: 'Which isotope is in the sample?', options: ISO.map(q => q[0] + ', *T*_{1/2} = ' + q[1] + ' min'), answer: c => { const T = c.ans('B2'); return T ? ISO.reduce((a, q, i) => Math.abs(Math.log(q[1] / T)) < Math.abs(Math.log(ISO[a][1] / T)) ? i : a, 0) : c.eq.T; }, why: 'Every radioactive isotope has its own half-life, and nothing you do to the sample changes it.', hint: 'Look for the half-life that is closest to yours.' },
        { id: 'B4', kind: 'predict', u: 'counts', q: 'Predict what the counter will show after 5.0 min. Add the background to your result. Then test it.', expect: c => { const f = c.fit('B', 't', 'ln'), g = c.setup('B', 'bg'); return f && g != null ? Math.exp(f.b + 5 * f.m) + g : null; }, rel: .02, abs: 5, truth: c => mean(5, c.eq), mrel: .04, mabs: 100, hint: 'First find ln *N*_{s} = intercept + slope × 5.0. Then *N*_{s} = e^{ln *N*_{s}}, and add the background.', again: 'That count does not fit 5.0 min. Put the sample in place, check the waiting time and count again.' },
        { id: 'B5', kind: 'choice', q: 'What part of the nuclei is left after three half-lives?', options: ['One third', 'One sixth', 'One eighth', 'None'], answer: 2, why: 'One half of one half of one half is one eighth.', hint: 'Half are left after the first half-life. What happens to those during the next one?' },
        { id: 'B6', kind: 'choice', q: 'Count twice with the same waiting time. The two numbers are a little different. Why?', options: ['The counter is broken', 'Decay is random, so only the average can be predicted', 'The half-life changes from minute to minute', 'The nuclei get tired'], answer: 1, why: 'Nobody can tell when one certain nucleus will decay. For *N* counts, a scatter of about √*N* is normal.', hint: 'Watch the picture of the nuclei. Is there an order in which they decay?' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Count for 20 s', primary: true },
          { k: 'src', type: 'choice', half: true, name: 'Sample', def: 'in', options: [['in', 'In place'], ['out', 'Taken away']] },
          { k: 't', name: 'Waiting time *t*', u: 'min', min: 0, max: 20, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'N', name: 'Counts in 20 s', dec: 0 }, { k: 't', name: 'Clock', u: 'min', dec: 1 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'Which element is the unknown? Give the masses and the shares of its isotopes, and explain why the mass in the periodic table is not a whole number.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'Give the half-life of your sample with its unit, and the isotope. Look up how it decays and write the reaction. What stays the same in this reaction?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'Hospitals use fluorine-18, which has a half-life of 110 minutes, to make pictures of the body. Why do they have to make it on the same day? Why is a short half-life good for the patient?', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, A = () => b.pid === 'A', SX = 84, DY = 330, Q = 10.6, COL = ['#d1480f', '#1f5fae'];                  /* slit, detector, units per cm */
      let phase = 'ready', t = 0, lines = [], shots = [], clock = 0, N = 0, shown = 0, die = [], streaks = []; const seen = [];
      const now = () => A() ? (b.v.s === 'X' ? [un(b, 0), un(b, 1)] : [[IONS.find(q => q[0] === b.v.s)[2], 100]]) : [];
      const fresh = r => { die = []; for (let i = 0; i < 400; i++) die.push(-Math.log(Math.max(1e-9, r())) * ISO[b.eq.T][1] / Math.LN2); };
      const blank = () => { phase = 'ready'; t = 0; if (A()) { lines = []; ['d1', 's1', 'd2', 's2'].forEach(k => b.read(k, null)); } else { clock = 0; shown = 0; streaks = []; b.read('N', null); b.read('t', 0); } };
      const shoot = () => { lines = now().map(q => ({ d: line(q[0], b.eq, b.rnd), s: q[1] })); if (lines.length > 1) { const s = part(lines[0].s, b.rnd); lines[0].s = +s.toFixed(1); lines[1].s = +(100 - lines[0].s).toFixed(1); } };
      const path = 116, along = (s, R) => s < path ? [SX, DY + path - s] : (() => { const w = Math.min(Math.PI, (s - path) / R); return [SX + R - R * Math.cos(w), DY - R * Math.sin(w)]; })();
      return {
        part() { b.stop(); if (!die.length) fresh(b.rnd || PL.rng(5)); if (A()) blank(); else { if (b.v.src) b.hide('t', b.v.src === 'out'); blank(); } },
        change(k) { b.stop(); if (k === 'src') b.hide('t', b.v.src === 'out'); blank(); },
        pose() { if (A()) { shoot(); phase = 'done'; } },
        press() {
          b.stop(); blank(); b.logRun();
          if (A()) { shoot(); shots = []; for (let i = 0; i < 46; i++) shots.push([i * .034, b.rnd() * 100 < lines[0].s ? 0 : lines.length - 1]); phase = 'go'; b.read('d1', null, '…'); b.read('s1', null, '…'); b.run(); return; }
          fresh(b.rnd); N = count(b.v.src === 'in' ? mean(b.v.t, b.eq) : b.eq.bg, b.rnd); phase = b.v.src === 'in' && b.v.t ? 'wait' : 'count'; b.read('N', null, '…'); b.run();
        },
        update(dt) {
          t += dt;
          if (A()) { if (t < 3) return true; phase = 'done'; b.read('d1', lines[0].d); b.read('s1', lines[0].s); if (lines[1]) { b.read('d2', lines[1].d); b.read('s2', lines[1].s); } b.say(lines.map((q, i) => 'Line ' + (i + 1) + ' at ' + q.d.toFixed(2) + ' centimeters').join(', ')); return false; }
          if (phase === 'wait') { clock = Math.min(b.v.t, clock + dt * Math.max(4, b.v.t / 1.8)); b.read('t', clock); if (clock >= b.v.t) { phase = 'count'; t = 0; } return true; }
          shown = Math.round(N * Math.min(1, t / 1.5)); b.read('N', null, String(shown)); const rate = Math.min(9, N / 700); streaks = streaks.filter(s => (s[2] += dt) < .16); if (b.rnd() < rate * dt * 14) streaks.push([b.rnd() * 2 - 1, b.rnd(), 0]);
          if (t < 1.5) return true; phase = 'done'; streaks = []; b.read('N', N); if (b.v.src === 'in') { const i = seen.findIndex(p => p[0] === b.v.t); if (i < 0) seen.push([b.v.t, N]); else seen[i][1] = N; } b.say(N + ' counts'); return false;
        },
        draw(c) {
          D.top(c); const sm = b.k < .5;
          if (A()) {
            const X1 = 696; D.box(c, 30, 62, X1 - 30, DY - 62, 10, 'rgba(60,120,190,.11)', 'rgba(38,96,170,.5)', 1.3); for (let x = 60; x < X1 - 10; x += 45) for (let y = 88; y < DY - 12; y += 45) { D.dot(c, x, y, 6.5, null, 'rgba(20,63,120,.38)', 1.2); D.dot(c, x, y, 1.9, 'rgba(20,63,120,.5)'); }
            /* source and plates that speed the ions up */
            D.shadow(c, SX, 492, 60, 7, .35); D.box(c, SX - 48, 450, 96, 40, 7, D.lin(c, 0, 450, 0, 490, ['#56636b', '#272f35']), '#12181b', 1.3); D.text(c, b, 'source', SX, 471, { size: 12.5, color: '#dfe9ea', max: 90, least: .5 }); [[438, D.C.red], [384, D.C.blue]].forEach(([y, q]) => [-1, 1].forEach(s => D.box(c, s < 0 ? SX - 46 : SX + 6, y, 40, 7, 2, D.lin(c, 0, y, 0, y + 7, q), q[2], .8)));
            D.text(c, b, (b.eq.V * 1000).toFixed(0) + ' V', SX + 58, 416, { size: 14, weight: 700, align: 'left', color: '#a3271a' });
            /* paths */
            const trail = phase === 'done' ? .95 : phase === 'go' ? .28 : 0;
            if (trail) { D.seg(c, SX, DY + path, SX, DY, 'rgba(209,72,15,' + trail + ')', 2.4); lines.forEach((q, i) => { const R = q.d / 2 * Q; c.globalAlpha = trail; c.beginPath(); c.arc(SX + R, DY, R, Math.PI, 0); c.strokeStyle = COL[i]; c.lineWidth = 2.6; c.stroke(); c.globalAlpha = 1; }); }
            if (phase === 'go') shots.forEach(([at, i]) => { const R = lines[i].d / 2 * Q, L = path + Math.PI * R, s = (t - at) / 1.4 * L; if (s > 0 && s < L) { const p = along(s, R); D.dot(c, p[0], p[1], Math.max(4.6, 2 / b.k), COL[i], '#fff', 1.1); } });
            /* detector with its scale; the slit is at zero */
            [[30, SX - 5], [SX + 5, X1]].forEach(([p, q]) => D.box(c, p, DY - 2, q - p, 13, 1.5, D.lin(c, 0, DY - 2, 0, DY + 11, ['#6c7a82', '#39464d', '#222b30']), '#12181b', 1)); D.tape(c, b, { x: SX + 5, y: DY + 12, per: Q, from: 5 / Q, to: 57, h: 24, every: 10 }); D.text(c, b, 'distance from the slit, in cm', 430, DY + (sm ? 56 : 52), { size: 12.5, color: D.C.soft, max: 480 });
            if (phase === 'done') lines.forEach((q, i) => { const x = SX + q.d * Q; D.box(c, x - 2.6, DY - 9, 5.2, 14, 1.5, COL[i], '#fff', 1); }); if (b.thumb) return;
            { const s = sm ? 'B = 0.300 T, toward you' : 'magnetic field B = 0.300 T, toward you', f = D.fs(b, 12.5); D.text(c, b, s, X1, 444, { size: 12.5, align: 'right', color: '#143f78' }); const x = X1 - c.measureText(s).width - f * 1.1, q = f * .5; D.dot(c, x, 444, q, null, '#143f78', q * .2); D.dot(c, x, 444, q * .3, '#143f78'); }
            D.screen(c, b, 712, 58, 272, 424, sm ? '' : 'Detector'); const mid = phase === 'done' ? lines.reduce((a, q) => a + q.d, 0) / lines.length : null, w0 = mid == null ? 0 : Math.round(mid * 2) / 2 - 1.5, g = { x: 772, y: sm ? 96 : 112, w: sm ? 174 : 188, h: sm ? 296 : 304, t: 3, from: w0, xstep: 1, lo: 0, hi: 100, step: 20, dec: 0, below: true, ylab: sm ? '%' : 'share (%)', xlab: 'd (cm)', traces: [] };
            if (mid == null) { D.text(c, b, phase === 'go' ? 'ions on their way' : 'no ions yet', 848, 270, { size: 14, color: '#8fa9ab', max: 230 }); return; }
            const pts = []; for (let i = 0; i <= 240; i++) { const x = i / 80; pts.push([x, lines.reduce((a, q) => a + q.s * Math.exp(-.5 * ((x + w0 - q.d) / .045) ** 2), 0)]); } g.traces = [{ pts, col: D.C.amber, live: false }]; D.plot(c, b, g);
            if (!sm) lines.forEach((q, i) => D.text(c, b, String(i + 1), g.x + g.w * (q.d - w0) / 3, g.y + g.h * (1 - q.s / 100) - 11, { size: 13, weight: 700, color: '#fff' })); return;
          }
          const on = b.v.src === 'in';
          /* counter tube over the sample */
          D.shadow(c, 150, 470, 118, 12, .4); D.box(c, 42, 440, 216, 26, 4, D.lin(c, 0, 440, 0, 466, ['#8c989e', '#56636b', '#39464d']), '#222b30', 1.2); D.box(c, 52, 96, 10, 346, 2, D.lin(c, 52, 0, 62, 0, D.C.steel), '#4a565d', .9); D.box(c, 46, 196, 82, 12, 3, D.lin(c, 0, 196, 0, 208, D.C.steel), '#4a565d', .9);
          D.wire(c, [[150, 128], [150, 104], [206, 104], [206, 66], [272, 66]], '#2b363d', 4); D.box(c, 112, 128, 76, 194, 9, D.lin(c, 112, 0, 188, 0, ['#5d6a72', '#dfe6e8', '#a9b5bb', '#4c585f']), '#39464d', 1.3); D.box(c, 110, 304, 80, 22, 4, D.lin(c, 110, 0, 190, 0, ['#2b343a', '#6c7a82', '#222b30']), '#12181b', 1.1); D.text(c, b, 'counter', 150, 226, { size: 13, color: '#26343b', max: 72, least: .5 });
          if (on) { streaks.forEach(s => { const x = 150 + s[0] * 62, y = 330 + s[1] * 20; D.seg(c, 150 + s[0] * 12, 418, x, y, 'rgba(240,150,20,.85)', 2.2, 'round'); }); D.dot(c, 150, 424, 30, D.rad(c, 150, 424, 3, 150, 424, 30, ['rgba(140,230,110,.6)', 'rgba(140,230,110,0)'])); D.box(c, 116, 426, 68, 14, 4, D.lin(c, 0, 426, 0, 440, ['#f4f7f8', '#b9c5ca']), '#5d6e76', 1.1); D.box(c, 130, 421, 40, 7, 2.5, '#7fbf5f', '#3f7a2a', 1); } else D.text(c, b, 'no sample', 150, 412, { size: 13, color: D.C.soft, max: 190 });
          /* the nuclei */
          D.card(c, b, 282, 58, 414, 424, b.thumb ? '' : 'Nuclei in the sample'); const at = on ? clock : 0;
          for (let i = 0; i < 400; i++) { const x = 304 + (i % 20) * 19.4, y = 104 + Math.floor(i / 20) * 16.4, gone = die[i] <= at, just = gone && phase === 'wait' && at - die[i] < .35; if (!on) { D.dot(c, x, y, 5.6, null, '#d5dede', 1.2); continue; } if (just) D.dot(c, x, y, 9, 'rgba(255,170,30,.55)'); D.dot(c, x, y, 5.8, gone ? '#e3e9ea' : '#2f8f6b', gone ? '#b3c1c5' : '#17543d', 1); }
          if (b.thumb) return; const ly = 453; if (on) { D.dot(c, 306, ly, 7, '#2f8f6b', '#17543d', 1); D.text(c, b, 'not decayed yet', 320, ly, { size: 12.5, align: 'left', color: D.C.soft, max: 190, least: .5 }); D.dot(c, 536, ly, 7, '#e3e9ea', '#b3c1c5', 1); D.text(c, b, 'decayed', 550, ly, { size: 12.5, align: 'left', color: D.C.soft, max: 130, least: .5 }); }
          D.meter(c, b, 712, 58, 272, 100, 'Counts in 20 s', phase === 'count' || phase === 'done' ? String(phase === 'done' ? N : shown) : phase === 'wait' ? '…' : '–', { size: 32 }); D.meter(c, b, 712, 168, 272, 82, 'Clock', PL.fixed(clock, 1) + ' min', { size: 25 });
          D.screen(c, b, 712, 262, 272, 220, sm ? '' : 'Your readings'); const top = 14000, g = { x: sm ? 802 : 784, y: sm ? 290 : 306, w: sm ? 158 : 178, h: sm ? 108 : 122, t: 20, xstep: 5, lo: 0, hi: top, step: 2000, dec: 0, below: true, ylab: 'N', xlab: 't (min)', traces: [] }; D.plot(c, b, g); seen.forEach(p => D.dot(c, g.x + g.w * p[0] / g.t, g.y + g.h * (1 - p[1] / top), Math.max(4.2, 2 / b.k), D.C.amber, '#0d1a1c', 1.2));
        }
      };
    }
  });
})(globalThis.PL);
