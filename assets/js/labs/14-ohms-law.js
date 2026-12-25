/* Lab 14. Voltage and current for a resistor and for a lamp, then resistors in series and in parallel. */
(function (PL) {
  'use strict';
  const F = PL.frac, VB = 6, LIST = [82, 100, 120, 150, 180, 220, 270, 330];                      /* labeled values in ohms */
  const real = eq => eq.R * (1 + eq.tol), lamp = (V, eq) => 1000 * eq.a * Math.pow(V, .55);         /* lamp current in mA at V volts */
  const amp = (i, rnd) => i ? PL.noisy(i, .002, .05, rnd) : 0, one = (V, eq) => V / real(eq) * 1000;
  const total = (how, n, eq) => how === 's' ? n * eq.r : how === 'p' ? eq.r / n : 1.5 * eq.r, sum = (how, n, eq) => VB / total(how, n, eq) * 1000;
  const pct = (a, x) => a != null && x ? PL.percentDiff(a, x) : null;

  PL.define({
    n: 14, id: 'ohms-law', title: 'Ohm’s law',
    find: 'Measure a resistor and a lamp, then find the rules for resistors in series and in parallel.',
    stage: 'An electric circuit with a power supply, an ammeter, a voltmeter and a resistor with colored bands',
    goal: 'Find out how current depends on voltage for a resistor and for a lamp, and find the rules for the total resistance of resistors in series and in parallel.',
    background: `<p>A voltage *V* across a part of a circuit drives a current *I* through it. The resistance *R* tells how hard it is to push the current through:</p>
      <div class="eq">*R* = ${F('*V*', '*I*')}</div>
      <p>For many materials the resistance stays the same at any voltage. They follow Ohm’s law, *V* = *IR*, and a graph of *V* against *I* is a straight line through zero with slope *R*. Resistance is measured in ohms (1 Ω = 1 V/A).</p>
      <p>In series, the same current goes through one resistor after another. In parallel, the current splits, and every resistor gets the full voltage. The rules for the total resistance are</p>
      <div class="eq"><small>series</small> *R* = *R*_{1} + *R*_{2} + … &nbsp;&nbsp; <small>parallel</small> ${F('1', '*R*')} = ${F('1', '*R*_{1}')} + ${F('1', '*R*_{2}')} + …</div>
      <p>The electrical power that turns into heat or light is *P* = *IV*.</p>`,
    equipmentList: ['Power supply from 0 to 12 V', 'Ammeter in line with the part you test, and a voltmeter across it', 'Resistor with colored bands that give its labeled value', 'Small lamp with a metal filament', 'Board with five equal resistors that can be wired in series or in parallel'],
    equipment: pick => ({ R: pick.from(LIST), tol: pick(-.04, .04, .005), a: pick(.022, .028, .001), r: pick(92, 109, 1) }),
    model: { real, lamp, total },
    thumb: [26, 58, 664], thumbValues: { V: 9, part: 'L' },

    parts: [{
      id: 'A', name: 'A resistor and a lamp',
      intro: 'You raise the voltage step by step and watch the current, first for a resistor and then for a lamp.',
      steps: [
        'Leave the <b>part</b> on Resistor. Set the <b>voltage</b> to the first value in the table and record the current *I*_{R}. Repeat for every voltage.',
        'Change the part to Lamp. Record the current *I*_{L} for the same voltages.',
        'Calculate the resistance *V*/*I* in every row. The current is in milliamperes, so *R* = 1000 × *V*/*I*.'
      ],
      table: {
        caption: 'Current through the resistor and the lamp', more: 'Resistance', rows: [2, 4, 6, 8, 10, 12].map(V => ({ V })), again: 'Check the voltage, and that the right part is in the circuit.',
        cols: [
          { k: 'V', h: '*V*', p: 'voltage V', u: 'V', kind: 'given', dec: 1, pin: true },
          { k: 'I1', h: '*I*_{R}', p: 'current, resistor', u: 'mA', kind: 'read', measure: (r, c, rnd) => amp(one(r.V, c.eq), rnd), rel: .012, abs: .2, dec: 1 },
          { k: 'I2', h: '*I*_{L}', p: 'current, lamp', u: 'mA', kind: 'read', measure: (r, c, rnd) => amp(lamp(r.V, c.eq), rnd), rel: .012, abs: .2, dec: 1 },
          { k: 'R1', h: '*R* of the resistor', p: 'R of the resistor', u: 'Ω', kind: 'calc', calc: r => r.I1 ? 1000 * r.V / r.I1 : null, rel: .012, dec: 1, block: 2 },
          { k: 'R2', h: '*R* of the lamp', p: 'R of the lamp', u: 'Ω', kind: 'calc', calc: r => r.I2 ? 1000 * r.V / r.I2 : null, rel: .012, dec: 1, block: 2 }
        ]
      },
      graphs: [
        { id: 'A1', x: 'I1', y: 'V', fit: 'line', slopeUnit: 'V/mA', hint: 'The resistor: plot *V* (vertical) against *I*_{R} (horizontal), and add a straight line of best fit.' },
        { id: 'A2', x: 'I2', y: 'V', fit: 'parabola', hint: 'The lamp: plot *V* (vertical) against *I*_{L} (horizontal), and add a curve.' }
      ],
      questions: [
        { id: 'A1', kind: 'num', u: 'V/mA', q: 'What is the slope of the graph for the resistor?', expect: c => c.slope('A', 'I1', 'V'), rel: .015, hint: 'Read the slope under the first graph. *V* should be on the vertical axis and *I*_{R} on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'Ω', q: 'The slope is the resistance. What is it in ohms?', expect: c => { const s = c.slope('A', 'I1', 'V'); return s ? s * 1000 : null; }, rel: .015, hint: '1 V/mA is 1000 V/A, and 1 V/A is 1 Ω.' },
        { id: 'A3', kind: 'num', u: 'Ω', q: 'Read the colored bands of the resistor. The first two bands are digits, and the third band is the number of zeros that follow. What is the labeled value?', expect: c => c.eq.R, rel: .001, hint: 'Use the color code on the bench. For example, yellow, violet, brown means 4, 7 and one zero: 470 Ω.' },
        { id: 'A4', kind: 'num', u: '%', q: 'What is the percent difference between your resistance and the labeled value? The gold band promises 5% or less.', expect: c => pct(c.ans('A2'), c.eq.R), abs: .2, rel: .08, wait: 'Answer question 2 first.', hint: 'Percent difference = |your *R* − labeled *R*| ÷ labeled *R* × 100.' },
        { id: 'A5', kind: 'choice', q: 'Look at the last column of your table and at the second graph. What do they show about the lamp?', options: ['It follows Ohm’s law, because the current grows with the voltage', 'It does not follow Ohm’s law, because its resistance grows as the filament gets hotter', 'It does not follow Ohm’s law, because its resistance drops as the filament gets hotter', 'It has no resistance, because it gives light'], answer: 1, why: 'In a hot metal the electrons bump into the vibrating atoms more often.', hint: 'Is the resistance of the lamp the same in every row? Which way does it change?' },
        { id: 'A6', kind: 'num', u: 'W', q: 'How much electrical power does the resistor turn into heat at 12.0 V?', expect: c => { const r = c.row('A', 5); return r.I1 ? r.I1 * 12 / 1000 : null; }, rel: .015, hint: '*P* = *IV*, with the current from the last row in amperes. Divide the milliamperes by 1000.' }
      ],
      bench: {
        controls: [
          { k: 'part', type: 'choice', name: 'Part', def: 'R', options: [['R', 'Resistor'], ['L', 'Lamp']] },
          { k: 'V', name: 'Voltage of the supply', u: 'V', min: 0, max: 12, step: .5, dec: 1, def: 0 }
        ],
        meters: [{ k: 'V', name: 'Voltmeter *V*', u: 'V', dec: 2 }, { k: 'I', name: 'Ammeter *I*', u: 'mA', dec: 1 }]
      }
    }, {
      id: 'B', name: 'Series and parallel',
      intro: 'The board holds five equal resistors. You wire one, two, three, four or all five of them, and measure the total current at 6.00 V.',
      steps: [
        'Leave the <b>wiring</b> on Series. Record the current *I*_{s} for 1 to 5 resistors.',
        'Change the wiring to Parallel. Record the current *I*_{p} for 1 to 5 resistors.',
        'Calculate the total resistance, *R* = 1000 × 6.00 V ÷ *I*, for both, and then 1/*R*_{p}.'
      ],
      table: {
        caption: 'Total current at 6.00 V', more: 'Total resistance', rows: [1, 2, 3, 4, 5].map(n => ({ n })), again: 'Check the number of resistors and the wiring.',
        cols: [
          { k: 'n', h: 'Resistors *n*', p: 'resistors n', kind: 'given', dec: 0, pin: true },
          { k: 'Is', h: '*I*_{s}', p: 'current, series', u: 'mA', kind: 'read', measure: (r, c, rnd) => amp(sum('s', r.n, c.eq), rnd), rel: .012, abs: .2, dec: 1 },
          { k: 'Ip', h: '*I*_{p}', p: 'current, parallel', u: 'mA', kind: 'read', measure: (r, c, rnd) => amp(sum('p', r.n, c.eq), rnd), rel: .012, abs: .2, dec: 1 },
          { k: 'Rs', h: '*R*_{s}', p: 'R in series', u: 'Ω', kind: 'calc', calc: r => r.Is ? 1000 * VB / r.Is : null, rel: .012, dec: 1, block: 2 },
          { k: 'Rp', h: '*R*_{p}', p: 'R in parallel', u: 'Ω', kind: 'calc', calc: r => r.Ip ? 1000 * VB / r.Ip : null, rel: .012, dec: 1, block: 2 },
          { k: 'inv', h: '1/*R*_{p}', u: '1/Ω', kind: 'calc', calc: r => r.Ip ? r.Ip / (1000 * VB) : null, rel: .02, dec: 4, block: 2 }
        ]
      },
      graphs: [
        { id: 'B1', x: 'n', y: 'Rs', fit: 'line', slopeUnit: 'Ω', hint: 'Series: plot *R*_{s} (vertical) against *n* (horizontal), and add a straight line of best fit.' },
        { id: 'B2', x: 'n', y: 'inv', fit: 'line', slopeUnit: '1/Ω', hint: 'Parallel: plot 1/*R*_{p} (vertical) against *n* (horizontal), and add a straight line of best fit.' }
      ],
      questions: [
        { id: 'B1', kind: 'num', u: 'Ω', q: 'In series, each new resistor adds its own resistance, so the slope of the first graph is the resistance of one resistor. What is it?', expect: c => c.slope('B', 'n', 'Rs'), rel: .015, hint: 'Read the slope under the first graph. *R*_{s} should be on the vertical axis and *n* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'Ω', q: 'In parallel, each new resistor adds 1/*R*, so the slope of the second graph is 1/*R* of one resistor. What resistance does it give?', expect: c => { const s = c.slope('B', 'n', 'inv'); return s ? 1 / s : null; }, rel: .02, hint: 'Divide 1 by the slope of the second graph.' },
        { id: 'B3', kind: 'num', u: '%', q: 'What is the percent difference between these two values? Use the one from the series graph as the reference.', expect: c => pct(c.ans('B2'), c.ans('B1')), abs: .2, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |parallel value − series value| ÷ series value × 100.' },
        { id: 'B4', kind: 'choice', q: 'You add one more resistor in parallel. The total resistance', options: ['gets larger, because there is one more resistor', 'gets smaller, because the current has one more path', 'stays the same, because the resistors are equal', 'drops to zero'], answer: 1, why: 'More paths carry more current at the same voltage.', hint: 'Look at the column for *R*_{p}. What happens as *n* grows?' },
        { id: 'B5', kind: 'predict', u: 'mA', q: 'With the wiring on Mixed, resistor 1 is in series with a pair, and the two resistors of the pair are in parallel. Predict the current at 6.00 V. Then test it.', expect: c => { const s = c.slope('B', 'n', 'Rs'); return s ? 1000 * VB / (1.5 * s) : null; }, rel: .02, truth: c => sum('m', 3, c.eq), mrel: .012, mabs: .2, hint: 'Two equal resistors in parallel have half the resistance of one. Add the resistance of resistor 1. Then *I* = *V*/*R*.', again: 'That is not the current with the wiring on Mixed. Check the wiring and read it again.' },
        { id: 'B6', kind: 'choice', q: 'Why are the outlets in a house wired in parallel?', options: ['So that the same current flows through every appliance', 'So that every appliance gets the full voltage and works on its own', 'So that the total resistance is as large as possible', 'So that the current is used up by the first appliance'], answer: 1, why: 'In series, one switch would turn off everything, and the appliances would have to share the voltage.', hint: 'What do all branches of a parallel circuit have in common?' }
      ],
      bench: {
        controls: [
          { k: 'how', type: 'choice', name: 'Wiring', def: 's', options: [['s', 'Series'], ['p', 'Parallel'], ['m', 'Mixed']] },
          { k: 'n', type: 'choice', name: 'Number of resistors', def: '1', options: [1, 2, 3, 4, 5].map(n => [String(n), String(n)]) }
        ],
        meters: [{ k: 'I', name: 'Ammeter *I*', u: 'mA', dec: 1 }, { k: 'V', name: 'Power supply', u: 'V', dec: 2 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'Which of the two parts follows Ohm’s law, and which one does not? Use your graphs and your resistance columns as evidence.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'State the rule for the total resistance in series and in parallel in your own words, with the resistance you found for one resistor.', rows: 4 },
      { id: 'C3', kind: 'text', q: 'One lamp in an old string of holiday lights burns out and all the lamps go dark. How are they wired, and what would you change?', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, RED = '#b8321f', BLK = '#2b363d', X1 = 118, X2 = 612, Y1 = 118, Y2 = 412, CODE = ['#1d2023', '#7a4a21', '#c8402f', '#e8862d', '#f0c930', '#3a9050', '#2f6fc0', '#7b4bb0', '#8c979c', '#ffffff'];
      let I = 0, Vm = 0; const ph = {}, seen = { R: [], L: [], s: [], p: [] }, A = () => b.pid === 'A', n = () => b.v.how === 'm' ? 3 : +b.v.n;
      const now = () => A() ? (b.v.part === 'R' ? one(b.v.V, b.eq) : lamp(b.v.V, b.eq)) : sum(b.v.how, n(), b.eq);
      const take = () => {
        I = amp(now(), b.rnd); Vm = A() ? (b.v.V ? PL.noisy(b.v.V, 0, .006, b.rnd) : 0) : VB; b.read('I', I); b.read('V', Vm);
        const s = seen[A() ? b.v.part : b.v.how], x = A() ? b.v.V : n(); if (!s) return; const i = s.findIndex(p => p[0] === x); if (i < 0) s.push([x, I]); else s[i][1] = I;
      };
      const push = (k, dt) => { const go = (key, cur) => { ph[key] = ((ph[key] || 0) + cur * dt * .85) % 34; }; if (A()) return go('main', k); const m = n(); go('main', k); if (b.v.how === 'p') { for (let i = 1; i <= m; i++) go('t' + i, k * i / m); } if (b.v.how === 'm') go('half', k / 2); go('one', b.v.how === 'p' ? k / m : k); };
      /* charges moving along a wire; key names the current they belong to */
      const flow = (c, pts, key) => {
        if (b.thumb) return; let s = ph[key] || 0; const r = Math.max(3.1, 1.7 / b.k); c.fillStyle = '#ffd76a'; c.strokeStyle = 'rgba(70,45,0,.75)'; c.lineWidth = .9;
        for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], L = Math.hypot(x2 - x1, y2 - y1); while (s < L) { c.beginPath(); c.arc(x1 + (x2 - x1) * s / L, y1 + (y2 - y1) * s / L, r, 0, 7); c.fill(); c.stroke(); s += 34; } s -= L; }
      };
      const bands = R => { const s = String(R); return [+s[0], +s[1], s.length - 2]; };
      /* a resistor: middle x, y, length, thickness, upright or lying */
      const resistor = (c, x, y, L, T, up, R, off) => {
        c.save(); c.translate(x, y); if (up) c.rotate(Math.PI / 2); if (off) c.globalAlpha = .22; D.seg(c, -L / 2 - 14, 0, L / 2 + 14, 0, '#8b979d', 3);
        const e = T * .62, body = () => { c.beginPath(); c.moveTo(-L / 2 + 6, -T / 2); c.lineTo(-L / 2 + e, -T / 2); c.quadraticCurveTo(-L / 2 + e + 5, -T * .4, -L / 2 + e + 10, -T * .4); c.lineTo(L / 2 - e - 10, -T * .4); c.quadraticCurveTo(L / 2 - e - 5, -T * .4, L / 2 - e, -T / 2); c.lineTo(L / 2 - 6, -T / 2); c.quadraticCurveTo(L / 2, -T / 2, L / 2, 0); c.quadraticCurveTo(L / 2, T / 2, L / 2 - 6, T / 2); c.lineTo(L / 2 - e, T / 2); c.quadraticCurveTo(L / 2 - e - 5, T * .4, L / 2 - e - 10, T * .4); c.lineTo(-L / 2 + e + 10, T * .4); c.quadraticCurveTo(-L / 2 + e + 5, T * .4, -L / 2 + e, T / 2); c.lineTo(-L / 2 + 6, T / 2); c.quadraticCurveTo(-L / 2, T / 2, -L / 2, 0); c.quadraticCurveTo(-L / 2, -T / 2, -L / 2 + 6, -T / 2); c.closePath(); };
        body(); c.fillStyle = D.lin(c, 0, -T / 2, 0, T / 2, ['#f3e3c0', '#e2c994', '#b8955a']); c.fill(); c.save(); body(); c.clip(); const w = Math.max(5, L * .085); [...bands(R).map(d => CODE[d]), '#c9a227'].forEach((col, i) => { const q = [-L * .30, -L * .13, L * .04, L * .28][i]; c.fillStyle = col; c.fillRect(q - w / 2, -T / 2, w, T); }); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-L / 2, -T * .34, L, T * .16); c.restore(); body(); c.strokeStyle = '#7c5f2e'; c.lineWidth = 1.1; c.stroke(); c.restore();
      };
      const supply = (c, V, knob) => {
        D.shadow(c, X1, 366, 106, 9, .3); D.box(c, 28, 176, 180, 186, 12, D.lin(c, 0, 176, 0, 362, ['#4a565e', '#2b363d', '#1c2429']), '#11171a', 1.4); D.text(c, b, 'Power supply', 44, 197, { size: 12.5, align: 'left', color: '#d5e2e3', max: 152, least: .5 }); D.box(c, 42, 212, 152, 54, 6, '#0d1a1c', '#060c0d', 1.2); D.text(c, b, PL.fixed(V, 1) + ' V', 118, 240, { size: 28, weight: 700, color: D.C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT, max: 140, least: .4 });
        const q = -2.3 + 4.6 * knob; D.dot(c, 118, 314, 24, D.rad(c, 112, 306, 2, 118, 314, 24, ['#8c989e', '#4d5961', '#2a343a']), '#12181b', 1.4); D.seg(c, 118 + 9 * Math.sin(q), 314 - 9 * Math.cos(q), 118 + 20 * Math.sin(q), 314 - 20 * Math.cos(q), '#f4f7f8', 3, 'round');
        D.dot(c, X1, 176, 8, '#d9695a', '#7e2115', 1.4); D.dot(c, X1, 362, 8, '#56636b', '#12181b', 1.4); D.text(c, b, '+', X1 + 20, 160, { size: 18, weight: 800, color: RED }); D.text(c, b, '−', X1 + 20, 379, { size: 18, weight: 800, color: BLK });
      };
      const bulb = (c, x, y, V) => {
        const w = Math.min(1, V / 12), g = w * w; if (V > .5) D.dot(c, x, y - 12, 40 + 95 * w, D.rad(c, x, y - 12, 10, x, y - 12, 40 + 95 * w, ['rgba(255,214,110,' + (.12 + .6 * g).toFixed(3) + ')', 'rgba(255,214,110,0)']));
        D.box(c, x - 19, y + 28, 38, 36, 4, D.lin(c, x - 19, 0, x + 19, 0, D.C.brass), '#6b4d15', 1.2); for (let i = 0; i < 3; i++) D.seg(c, x - 19, y + 37 + i * 9, x + 19, y + 34 + i * 9, 'rgba(90,62,12,.75)', 1.5);
        D.dot(c, x, y - 12, 46, D.rad(c, x - 12, y - 28, 4, x, y - 12, 46, ['rgba(255,255,255,.95)', g > .02 ? 'rgba(255,240,196,' + (.35 + .55 * w).toFixed(2) + ')' : 'rgba(228,238,242,.7)', 'rgba(196,212,219,.75)']), '#7b8a91', 1.6); c.strokeStyle = '#6d7a82'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, y + 28); c.lineTo(x - 17, y - 16); c.moveTo(x + 9, y + 28); c.lineTo(x + 17, y - 16); c.stroke();
        const zig = () => { c.beginPath(); c.moveTo(x - 17, y - 16); for (let i = 1; i <= 8; i++) c.lineTo(x - 17 + i * 34 / 8, y - 16 + (i % 2 ? -7 : 4) * (i < 8 ? 1 : 0)); }; c.lineJoin = 'round'; if (g > .02) { zig(); c.strokeStyle = 'rgba(255,170,40,' + (.8 * w).toFixed(2) + ')'; c.lineWidth = 7; c.stroke(); } zig(); c.strokeStyle = V < 1 ? '#5a666d' : V < 4 ? '#d9581f' : V < 8 ? '#ffb347' : '#fff3cf'; c.lineWidth = 2.6; c.stroke();
      };
      return {
        part() { b.hide('n', b.v.how === 'm'); take(); if (!b.calm) b.run(); },
        change() { b.hide('n', b.v.how === 'm'); take(); b.logRun(); if (!b.running && !b.calm) b.run(); },
        update(dt) { push(now(), dt); return true; },
        handles() { return A() ? [{ x: X1, y: 314, r: 26, cursor: 'ew-resize', down(x) { this.x0 = x; this.v0 = b.v.V; }, move(x) { if (this.x0 != null) b.set('V', this.v0 + (x - this.x0) / 14); } }] : []; },
        draw(c) {
          D.top(c); const wire = pts => D.wire(c, pts, '#c0573a', 5), back = pts => D.wire(c, pts, BLK, 5);
          if (A()) {
            const V = b.v.V, cy = 264; wire([[X1, 172], [X1, Y1], [X2, Y1], [X2, cy - 78]]); back([[X2, cy + 78], [X2, Y2], [X1, Y2], [X1, 366]]); D.wire(c, [[X2, 170], [404, 170], [404, 214]], '#c0573a', 3); D.wire(c, [[X2, 358], [404, 358], [404, 314]], BLK, 3);
            flow(c, [[X1, 160], [X1, Y1], [X2, Y1], [X2, cy - 78]], 'main'); flow(c, [[X2, cy + 78], [X2, Y2], [X1, Y2], [X1, 380]], 'main'); [170, 358].forEach(y => D.dot(c, X2, y, 6, '#5a666d', '#1f282d', 1.2));
            supply(c, V, V / 12); if (b.v.part === 'R') { D.seg(c, X2, cy - 80, X2, cy + 80, '#8b979d', 4); resistor(c, X2, cy, 118, 44, true, b.eq.R); } else { D.seg(c, X2, cy - 80, X2, cy - 50, '#8b979d', 4); D.seg(c, X2, cy + 60, X2, cy + 80, '#8b979d', 4); bulb(c, X2, cy, V); }
            D.meter(c, b, 262, 66, 184, 88, 'Ammeter', PL.fixed(I, 1) + ' mA', { size: 25 }); D.meter(c, b, 312, 214, 184, 100, 'Voltmeter', PL.fixed(Vm, 2) + ' V', { size: 27 }); if (b.thumb) return;
            D.text(c, b, 'current', 528, 78, { size: 12.5, color: '#8a5a00' }); D.arrow(c, b, 496, 98, 562, 98, '#8a5a00', { lw: 2, head: 9 });
            /* color code */
            D.card(c, b, 716, 58, 268, 178, 'Color code'); const tall = b.k < .5 ? 66 : 30; CODE.forEach((k, i) => { const x = 730 + i * 24; D.box(c, x, 100, 21, tall, 3, k, i === 9 ? '#8c979c' : 'rgba(0,0,0,.35)', 1); D.text(c, b, String(i), x + 10.5, 100 + tall + (b.k < .5 ? 24 : 18), { size: 14, weight: 700 }); });
            D.lines(c, b, b.k < .5 ? [] : ['Bands 1 and 2 are digits.', 'Band 3 is the number of zeros.'], 732, 184, 24, { size: 13, max: 240 });
            const key = [[b.k < .5 ? 'R' : 'resistor', D.C.amber], ['lamp', D.C.mint]]; D.screen(c, b, 716, 250, 268, 232, 'Your readings', key, 11.5); const q = { x: 768, y: b.k < .5 ? 306 : 294, w: 192, h: b.k < .5 ? 96 : 128, t: 160, xstep: 40, lo: 0, hi: 12, step: 4, dec: 0, below: true, ylab: b.k < .5 ? 'V' : 'V (V)', xlab: 'I (mA)', traces: [] }; D.plot(c, b, q);
            [['R', D.C.amber], ['L', D.C.mint]].forEach(([k, col]) => seen[k].forEach(p => D.dot(c, q.x + q.w * Math.min(1, p[1] / q.t), q.y + q.h * (1 - p[0] / q.hi), Math.max(4.4, 2.1 / b.k), col, '#0d1a1c', 1.2))); D.legend(c, b, 970, b.k < .5 ? 278 : 270, key, 11.5);
            return;
          }
          const how = b.v.how, m = n(), T = 132, B = 396, R3 = 100; D.box(c, 300, 64, 392, 398, 14, D.lin(c, 0, 64, 0, 462, ['#e7d3ad', '#d3b885']), '#a48549', 1.4); wire([[X1, 172], [X1, T], [320, T]]); back([[320, B], [X1, B], [X1, 366]]); flow(c, [[X1, 160], [X1, T], [320, T]], 'main');
          if (how === 's') {
            const slot = [[388, T], [506, T], [624, T], [566, B], [448, B]]; wire([[320, T], [672, T], [672, 264]]); back([[672, 264], [672, B], [320, B]]); flow(c, [[320, T], [672, T], [672, B], [320, B]], 'main'); slot.forEach(([x, y], i) => { if (i < m) D.box(c, x - 46, y - 20, 92, 40, 4, i < 3 ? '#e4cfa7' : '#d5bb89'); resistor(c, x, y, 78, 30, false, R3, i >= m); D.text(c, b, String(i + 1), x, y - 32, { size: 13, weight: 700, color: i < m ? D.C.ink : '#9a8558' }); });
          } else {
            const xs = how === 'm' ? [500, 620] : [348, 424, 500, 576, 652].slice(0, m), last = xs[xs.length - 1]; wire([[320, T], [last, T]]); back([[last, B], [320, B]]);
            if (how === 'p') { let from = 320; xs.forEach((x, i) => { flow(c, [[from, T], [x, T]], 't' + (m - i)); flow(c, [[x, B], [from, B]], 't' + (m - i)); from = x; }); } else { flow(c, [[320, T], [500, T]], 'main'); flow(c, [[500, T], [620, T]], 'half'); flow(c, [[500, B], [320, B]], 'main'); flow(c, [[620, B], [500, B]], 'half'); D.box(c, 364, T - 20, 92, 40, 4, '#e4cfa7'); resistor(c, 410, T, 78, 30, false, R3); D.text(c, b, '1', 410, T - 32, { size: 13, weight: 700 }); }
            xs.forEach((x, i) => { wire([[x, T], [x, 214]]); back([[x, 314], [x, B]]); flow(c, [[x, T], [x, B]], how === 'm' ? 'half' : 'one'); D.box(c, x - 20, 216, 40, 96, 4, '#ddc597'); resistor(c, x, 264, 78, 30, true, R3); D.text(c, b, String(how === 'm' ? i + 2 : i + 1), x + 27, 236, { size: 13, weight: 700 }); D.dot(c, x, T, 5.5, '#5a666d', '#1f282d', 1.2); D.dot(c, x, B, 5.5, '#5a666d', '#1f282d', 1.2); });
            if (how === 'p') [348, 424, 500, 576, 652].slice(m).forEach((x, i) => { resistor(c, x, 264, 78, 30, true, R3, true); D.text(c, b, String(m + i + 1), x + 27, 236, { size: 13, weight: 700, color: '#9a8558' }); });
          }
          supply(c, VB, .5); D.meter(c, b, 158, 66, 134, 90, 'Ammeter', PL.fixed(I, 1) + (b.k < .5 ? '' : ' mA'), { size: 25 }); if (b.thumb) return;
          D.card(c, b, 712, 58, 272, 150, how === 's' ? 'Series' : how === 'p' ? 'Parallel' : 'Mixed'); D.lines(c, b, how === 's' ? ['One path. The same current', 'goes through every resistor,', 'one after another.'] : how === 'p' ? ['Several paths. Every resistor', 'gets the full 6.00 V, and the', 'currents add up.'] : ['Resistor 1 comes first. Then', 'the current splits between', 'resistors 2 and 3.'], 730, 112, 27, { size: 13.5, max: 240 });
          const key = b.k < .5 ? [['ser.', D.C.amber], ['par.', D.C.mint]] : [['series', D.C.amber], ['parallel', D.C.mint]]; D.screen(c, b, 712, 222, 272, 260, 'Your readings', key, 11.5); const q = { x: 768, y: b.k < .5 ? 282 : 268, w: 190, h: b.k < .5 ? 118 : 150, t: 5, xstep: 1, lo: 0, hi: 400, step: 100, dec: 0, below: true, ylab: 'I (mA)', xlab: 'resistors', traces: [] }; D.plot(c, b, q);
          [['s', D.C.amber], ['p', D.C.mint]].forEach(([k, col]) => seen[k].forEach(p => D.dot(c, q.x + q.w * p[0] / q.t, q.y + q.h * (1 - Math.min(1, p[1] / q.hi)), Math.max(4.4, 2.1 / b.k), col, '#0d1a1c', 1.2))); D.legend(c, b, 970, b.k < .5 ? 250 : 243, key, 11.5);
        }
      };
    }
  });
})(globalThis.PL);
