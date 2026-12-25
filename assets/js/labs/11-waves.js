/* Lab 11. A pendulum timed over ten swings, and standing waves on a string driven at one end. */
(function (PL) {
  'use strict';
  const G = PL.g, F = PL.frac, R = PL.root_, L0 = 1.5, MH = .2, FT = MH * PL.g, TAU = Math.PI * 2;
  const period = (L, deg) => TAU * Math.sqrt(L / G) * (1 + (deg * Math.PI / 180) ** 2 / 16);
  const ten = (L, deg, rnd) => PL.noisy(10 * period(L, deg), .0008, .004, rnd);
  const speed = eq => Math.sqrt(FT / (eq.mu / 1000)), tone = (n, eq) => n * speed(eq) / (2 * L0);
  /* Steady motion of a string driven at x = 0 and held at x = L0, with a little damping: amplitude and phase at x, in mm. */
  const LOSS = .045;
  const shape = (f, eq) => {
    const kL = TAU * f * L0 / speed(eq), a = 1.7 / Math.sqrt(1 + (f / 60) ** 2), dr = Math.sin(kL) * Math.cosh(LOSS), di = -Math.cos(kL) * Math.sinh(LOSS), q = dr * dr + di * di;
    return x => { const u = kL * (1 - x), s = LOSS * (1 - x), nr = Math.sin(u) * Math.cosh(s), ni = -Math.cos(u) * Math.sinh(s); return [a * (nr * dr + ni * di) / q, a * (ni * dr - nr * di) / q]; };
  };
  const biggest = (f, eq) => { const y = shape(f, eq); let m = 0; for (let i = 0; i <= 240; i++) { const [p, q] = y(i / 240); m = Math.max(m, Math.hypot(p, q)); } return m; };

  PL.define({
    n: 11, id: 'waves-oscillations', title: 'Oscillations and waves',
    find: 'Time a pendulum to measure *g*, then tune a string to its standing waves to find the wave speed.',
    stage: 'A string driven at one end and pulled tight by a hanging mass, vibrating in a standing wave',
    goal: 'Find out what sets the period of a pendulum and use it to measure *g*. Then find the standing waves of a string and use them to measure the speed of a wave.',
    background: `<p>A pendulum that swings through a small angle repeats its motion in the period</p>
      <div class="eq">*T* = 2π ${R(F('*L*', '*g*'))} <small>so</small> &nbsp; *T*^{2} = ${F('4π^{2}', '*g*')} *L*</div>
      <p>where *L* is measured from the pivot to the center of the bob.</p>
      <p>A wave of frequency *f* and wavelength *λ* moves at the speed *v* = *fλ*. On a string held at both ends, only certain wavelengths fit. They give standing waves with *n* loops:</p>
      <div class="eq">*λ* = ${F('2*L*', '*n*')} &nbsp;&nbsp; *n* = 1, 2, 3, …</div>
      <p>The speed itself depends only on the string, through its tension *F*_{T} and its mass per length *μ*:</p>
      <div class="eq">*v* = ${R(F('*F*_{T}', '*μ*'))}</div>`,
    equipmentList: ['Pendulum with a string of adjustable length and three different bobs', 'Photogate that times 10 complete swings', 'String 1.50 m long, held tight by a hanging mass of 0.200 kg', 'Vibrator that shakes one end of the string at any frequency you set', 'Sensor that shows the largest amplitude along the string'],
    equipment: pick => ({ mu: pick(1.6, 3.2, .1) }),
    model: { period, tone, speed },
    thumb: [8, 14, 552], thumbPart: 'B',

    parts: [{
      id: 'A', name: 'The pendulum',
      intro: 'One swing means there and back. Timing ten swings and dividing by ten makes the timing error ten times smaller.',
      steps: [
        'Set the <b>length</b> to 0.20 m. Leave the angle at 10° and the bob at 100 g.',
        'Press <b>Time 10 swings</b> and record the time *t*_{10}.',
        'Repeat for every length. <b>Fast clock</b> runs the experiment four times faster without changing the reading.',
        'Calculate the period *T* = *t*_{10}/10 and its square.'
      ],
      table: {
        caption: 'Release angle 10°', rows: [.2, .4, .6, .8, 1, 1.2].map(L => ({ L })), again: 'Check that the length matches the row, then time 10 swings again.',
        cols: [
          { k: 'L', h: '*L*', u: 'm', kind: 'given', dec: 2 },
          { k: 't10', h: '*t*_{10}', p: 'time for 10 swings', u: 's', kind: 'read', measure: (r, c, rnd) => ten(r.L, 10, rnd), rel: .012, dec: 2 },
          { k: 'T', h: '*T*', u: 's', kind: 'calc', calc: r => r.t10 != null ? r.t10 / 10 : null, rel: .01, dec: 3 },
          { k: 'T2', h: '*T*^{2}', u: 's^{2}', kind: 'calc', calc: r => { const T = r.T != null ? r.T : r.t10 != null ? r.t10 / 10 : null; return T != null ? T * T : null; }, rel: .015, dec: 3 }
        ]
      },
      graphs: [{ id: 'A1', x: 'L', y: 'T2', fit: 'line', slopeUnit: 's^{2}/m', hint: 'Plot *T*^{2} (vertical) against *L* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'A1', kind: 'num', u: 's^{2}/m', q: 'What is the slope of your graph?', expect: c => c.slope('A', 'L', 'T2'), rel: .015, hint: 'Read the slope under your graph. *T*^{2} should be on the vertical axis and *L* on the horizontal axis.' },
        { id: 'A2', kind: 'num', u: 'm/s^{2}', q: 'The slope equals 4π^{2}/*g*. What value of *g* does this give?', expect: c => { const s = c.slope('A', 'L', 'T2'); return s ? 4 * Math.PI ** 2 / s : null; }, rel: .015, hint: '*g* = 4π^{2} ÷ slope, and 4π^{2} is 39.48.' },
        { id: 'A3', kind: 'num', u: '%', q: 'What is the percent difference between your *g* and 9.80 m/s^{2}?', expect: c => { const g = c.ans('A2'); return g ? PL.percentDiff(g, G) : null; }, abs: .2, rel: .1, wait: 'Answer question 2 first.', hint: 'Percent difference = |your *g* − 9.80| ÷ 9.80 × 100.' },
        { id: 'A4', kind: 'predict', u: 's', q: 'Use your slope to predict the time for 10 swings with *L* = 0.50 m. Then test it.', expect: c => { const s = c.slope('A', 'L', 'T2'); return s > 0 ? 10 * Math.sqrt(s * .5) : null; }, rel: .02, truth: c => ten(.5, 10), mrel: .02, hint: '*T*^{2} = slope × 0.50 m. Take the square root to get *T*, then multiply by 10.', again: 'That time does not fit a length of 0.50 m. Check the length and time it again.' },
        { id: 'A5', kind: 'choice', q: '<b>Predict first.</b> You keep the length and change the bob from 100 g to 300 g. The period', options: ['becomes three times as long', 'becomes shorter, because the heavier bob falls faster', 'becomes a little longer, because the heavier bob is harder to move', 'does not change'], answer: 3, why: 'Gravity pulls harder on the heavier bob, but the bob is harder to accelerate by the same factor. Try it.', hint: 'Is there a mass in *T* = 2π√(*L*/*g*)?' }
      ],
      bench: {
        controls: [
          { k: 'go', type: 'button', name: 'Time 10 swings', primary: true },
          { k: 'fast', type: 'toggle', name: 'Fast clock', def: false },
          { k: 'bob', type: 'choice', name: 'Bob', def: '100', options: [['100', '100 g'], ['200', '200 g'], ['300', '300 g']] },
          { k: 'L', name: 'Length *L*', u: 'm', min: .2, max: 1.2, step: .05, dec: 2, def: .8 },
          { k: 'a', name: 'Release angle', u: '°', min: 5, max: 20, step: 1, dec: 0, def: 10 }
        ],
        meters: [{ k: 't', name: 'Timer', u: 's', dec: 2, idle: '0.00' }, { k: 'n', name: 'Complete swings', dec: 0, idle: '0' }, { k: 'L', name: 'Length *L*', u: 'm', dec: 2 }]
      }
    }, {
      id: 'B', name: 'Standing waves on a string',
      intro: 'A vibrator shakes one end of the string. At most frequencies little happens. At a few special ones the string swings in large, steady loops.',
      steps: [
        'Raise the <b>frequency</b> slowly from 5 Hz until the string makes one large loop. Then use the − and + buttons to find where the amplitude is largest.',
        'Record that frequency in the row for *n* = 1.',
        'Keep going up to find 2, 3, 4, 5 and 6 loops.',
        'Calculate the wavelength *λ* = 2*L*/*n*, with *L* = 1.50 m, and 1/*λ*.'
      ],
      table: {
        caption: 'Standing waves on a 1.50 m string', rows: [1, 2, 3, 4, 5, 6].map(n => ({ n })), again: 'Count the loops, then adjust the frequency in steps of 0.1 Hz until the amplitude is as large as it gets.',
        cols: [
          { k: 'n', h: 'Loops *n*', p: 'loops n', kind: 'given', dec: 0 },
          { k: 'f', h: '*f*', u: 'Hz', kind: 'read', measure: (r, c) => tone(r.n, c.eq), rel: .01, abs: .15, dec: 1 },
          { k: 'lam', h: '*λ*', u: 'm', kind: 'calc', calc: r => 2 * L0 / r.n, rel: .01, dec: 3 },
          { k: 'inv', h: '1/*λ*', u: '1/m', kind: 'calc', calc: r => r.n / (2 * L0), rel: .015, dec: 3 }
        ]
      },
      graphs: [{ id: 'B1', x: 'inv', y: 'f', fit: 'line', slopeUnit: 'm/s', hint: 'Plot *f* (vertical) against 1/*λ* (horizontal), and add a straight line of best fit.' }],
      questions: [
        { id: 'B1', kind: 'num', u: 'm/s', q: 'Because *f* = *v* × 1/*λ*, the slope is the speed of the wave. What is it?', expect: c => c.slope('B', 'inv', 'f'), rel: .015, hint: 'Read the slope under your graph. *f* should be on the vertical axis and 1/*λ* on the horizontal axis.' },
        { id: 'B2', kind: 'num', u: 'm/s', q: 'Now calculate the speed from the string itself. The tension is the weight of the hanging mass, *F*_{T} = *mg*, and *μ* is on the label under the string. What is √(*F*_{T}/*μ*)?', expect: c => speed(c.eq), rel: .015, hint: '*F*_{T} = 0.200 kg × 9.80 m/s^{2}. Divide by *μ* in kg/m, then take the square root.' },
        { id: 'B3', kind: 'num', u: '%', q: 'What is the percent difference between the two speeds?', expect: c => { const a = c.ans('B1'), v = c.ans('B2'); return a && v ? PL.percentDiff(a, v) : null; }, abs: .2, rel: .1, wait: 'Answer questions 1 and 2 first.', hint: 'Percent difference = |slope − √(*F*_{T}/*μ*)| ÷ √(*F*_{T}/*μ*) × 100.' },
        { id: 'B4', kind: 'predict', u: 'Hz', q: 'Predict the frequency that gives 7 loops, then find it on the bench.', expect: c => { const s = c.slope('B', 'inv', 'f'); return s ? s * 7 / (2 * L0) : null; }, rel: .02, truth: c => tone(7, c.eq), mrel: .012, hint: 'For *n* = 7, 1/*λ* = 7 ÷ 3.00 m. Multiply it by your slope.', again: 'Count the loops again and adjust in steps of 0.1 Hz.' },
        { id: 'B5', kind: 'choice', q: 'You go from 2 loops to 4 loops on the same string. What changes?', options: ['The frequency doubles, the wavelength is cut in half, and the speed stays the same', 'The frequency doubles, the wavelength stays the same, and the speed doubles', 'The frequency and the wavelength both double', 'Only the amplitude'], answer: 0, why: 'The speed is set by the tension and the string, so *f* and *λ* have to trade off.', hint: 'Compare rows 2 and 4 of your table, then multiply *f* by *λ* in each.' },
        { id: 'B6', kind: 'choice', q: 'The hanging mass is made four times as large. The speed of the wave', options: ['stays the same', 'becomes twice as large', 'becomes four times as large', 'is cut in half'], answer: 1, why: '*v* = √(*F*_{T}/*μ*), and the square root of 4 is 2. That is how a guitar is tuned.', hint: 'The tension is four times as large. What happens to its square root?' }
      ],
      bench: {
        controls: [{ k: 'f', name: 'Frequency', u: 'Hz', min: 5, max: 90, step: .1, dec: 1, def: 5 }],
        meters: [{ k: 'f', name: 'Frequency *f*', u: 'Hz', dec: 1 }, { k: 'amp', name: 'Largest amplitude', u: 'mm', dec: 1 }]
      }
    }],
    conclusion: [
      { id: 'C1', kind: 'text', q: 'What does the period of a pendulum depend on, and what does it not depend on? Give your evidence and your value of *g*.', rows: 4 },
      { id: 'C2', kind: 'text', q: 'State the wave speed you found in two ways, with units. Why did the string respond strongly at only a few frequencies?', rows: 4 },
      { id: 'C3', kind: 'text', q: 'A guitar player presses a string against the neck to make it shorter, and the note becomes higher. Explain why, using the wave speed and the wavelength.', rows: 3 }
    ],

    sim(b) {
      const D = PL.draw, S = 296, PX = 330, PY = 62, X0 = 92, P = 5, YS = 126, TOP = 226;
      let t = 0, T = 1, total = 0, phase = 'ready', trace = [], n = 0, ph = 0, amp = 0;
      const A = () => b.pid === 'A', th0 = () => b.v.a * Math.PI / 180;
      const ready = () => { t = 0; phase = 'ready'; trace = []; n = 0; b.read('t', null); b.read('n', null); b.read('L', b.v.L); };
      const tuned = () => { amp = biggest(b.v.f, b.eq); b.read('f', b.v.f); b.read('amp', amp); };
      return {
        part() { if (A()) ready(); else { tuned(); if (!b.calm) b.run(); } },
        change(k) { if (k === 'fast') return; if (A()) { b.stop(); ready(); } else { tuned(); b.logRun(); if (!b.running && !b.calm) b.run(); } },
        pose() { if (!A()) { b.v.f = tone(3, b.eq); ph = .25; } },
        press() { b.stop(); ready(); b.logRun(); T = period(b.v.L, b.v.a); total = ten(b.v.L, b.v.a, b.rnd); phase = 'go'; b.read('t', 0); b.read('n', 0); b.run(); },
        update(dt) {
          if (!A()) { ph = (ph + dt * 1.3) % 1; return true; }
          t += dt * (b.v.fast ? 4 : 1); trace.push([t, b.v.a * Math.cos(TAU * t / T)]);
          const run = t - T / 4; if (phase === 'go' && run > 0) { const k = Math.min(10, Math.floor(run / T)); if (k !== n) { n = k; b.read('n', n); } b.read('t', Math.min(run, total)); if (run >= 10 * T) { phase = 'done'; b.read('t', total); b.read('n', 10); n = 10; b.say('10 swings took ' + total.toFixed(2) + ' seconds'); } }
          if (phase === 'done' && t >= 10.5 * T) { t = 10.5 * T; return false; }
          return true;
        },
        handles() {
          if (!A() || phase === 'go') return [];
          const len = b.v.L * S, a = th0(), x = PX - len * Math.sin(a), y = PY + len * Math.cos(a); return [{ x, y, r: 30, move: (p, q) => { const L = Math.hypot(p - PX, q - PY) / S, g = Math.atan2(PX - p, q - PY) * 180 / Math.PI; b.set('L', L); b.set('a', g); } }];
        },
        draw(c) {
          if (A()) {
            D.room(c, 452); const len = b.v.L * S, q = phase === 'ready' ? th0() : th0() * Math.cos(TAU * t / T), x = PX - len * Math.sin(q), y = PY + len * Math.cos(q), r = { 100: 13, 200: 16, 300: 18.5 }[b.v.bob], yb = PY + len;
            D.stand(c, 520, 16, 453, 120); D.clamp(c, 520, PY - 12, PX - 520); D.box(c, PX - 13, PY - 17, 26, 13, 3, D.lin(c, 0, PY - 17, 0, PY - 4, ['#5a666e', '#2a3338']), '#171e22', 1);
            D.ruler(c, b, { x: 146, y: PY, per: S / 100, from: 0, to: 122, w: 20, every: 20 }); if (!b.thumb) D.text(c, b, 'cm', 142, PY + 1.22 * S + 13, { size: 11, align: 'right', color: D.C.soft });
            c.save(); c.setLineDash([5, 5]); D.seg(c, PX, PY, PX, yb + r + 6, 'rgba(93,110,118,.55)', 1.2); D.seg(c, 168, yb, PX - r - 4, yb, 'rgba(200,64,47,.7)', 1.4); D.seg(c, 168, PY, PX - 14, PY, 'rgba(93,110,118,.55)', 1.2); c.restore();
            if (phase === 'ready') { const ar = Math.min(len * .72, 90); c.beginPath(); c.arc(PX, PY, ar, Math.PI / 2, Math.PI / 2 + q); c.strokeStyle = '#17645a'; c.lineWidth = 2; c.stroke(); D.text(c, b, b.v.a + '°', PX - Math.sin(q / 2) * (ar + 16) - 2, PY + Math.cos(q / 2) * (ar + 16), { size: 13, color: '#17645a', halo: '#f1f5f5' }); }
            /* photogate under the lowest point */
            D.box(c, PX - 3.5, yb + r + 16, 7, 452 - yb - r - 16, 1, D.lin(c, PX - 4, 0, PX + 4, 0, D.C.steel), '#4a565d', .8); D.box(c, PX - 21, yb + r + 5, 42, 14, 4, D.lin(c, 0, yb + r + 5, 0, yb + r + 19, ['#434f57', '#1f272c']), '#11171a', .9); D.dot(c, PX + 13, yb + r + 12, 3, Math.abs(x - PX) < r ? '#ff4a35' : '#36d18f');
            D.seg(c, PX, PY - 5, x, y, '#39474f', 1.8); D.dot(c, PX, PY - 5, 3, '#222b30'); D.ball(c, x, y, r, D.C.brass.slice(0, 3)); D.dot(c, x, y, 1.8, '#5e430f');
            if (b.thumb) return;
            if (b.k > .62) D.tag(c, b, 'L = ' + PL.fixed(b.v.L, 2) + ' m', 62, yb);
            const span = [10, 15, 20, 30].find(s => s >= 10.8 * period(b.v.L, b.v.a)); D.screen(c, b, 592, 18, 394, 250, 'Angle of the string');
            D.plot(c, b, { x: 638, y: 62, w: 330, h: 162, t: span, xstep: span / 5, lo: -20, hi: 20, step: 10, dec: 0, ylab: 'θ (°)', xlab: 't (s)', traces: [{ pts: trace, col: D.C.amber }] });
            D.card(c, b, 592, 286, 394, 142, 'Complete swings, there and back'); for (let i = 0; i < 10; i++) { const on = i < n; D.dot(c, 626 + i * 36, 352, 13, on ? '#17645a' : '#edf2f2', on ? '#0d443d' : '#b9c9c7', 1.4); D.text(c, b, String(i + 1), 626 + i * 36, 352.5, { size: 12, color: on ? '#fff' : '#74868a' }); }
            D.text(c, b, phase === 'go' && t < T / 4 ? 'The timer starts at the lowest point.' : n === 10 ? 'Ten swings counted.' : 'The timer starts and stops at the lowest point.', 789, 398, { size: 12.5, weight: 500, color: D.C.soft, max: 376 });
            return;
          }
          D.desk(c, TOP); const X = u => X0 + u * L0 * 100 * P, xr = X(1), y = shape(b.v.f, b.eq), k = 1.25, N = 220, f = b.v.f;
          /* tape, vibrator, pulley and hanging mass */
          D.tape(c, b, { x: X0, y: TOP - 24, per: P, from: 0, to: 150, h: 20, every: 10 }); if (b.k > .62) D.text(c, b, 'cm', xr + 14, TOP - 13, { size: 11, color: D.C.soft });
          D.stand(c, xr + 62, YS - 10, TOP + 1, 62); D.clamp(c, xr + 62, YS + 13, -58); D.pulley(c, xr + 4, YS + 13, 13, 0); D.seg(c, xr + 17, YS + 13, xr + 17, YS + 24, '#39474f', 1.8); 
          c.save(); c.setLineDash([4, 6]); D.seg(c, X0, YS, xr, YS, 'rgba(93,110,118,.5)', 1); c.restore();
          /* blur of the fast motion, then the string itself in slow motion */
          c.beginPath(); for (let i = 0; i <= N; i++) { const [p, q] = y(i / N), h = Math.hypot(p, q) * k; i ? c.lineTo(X(i / N), YS - h) : c.moveTo(X(0), YS - h); } for (let i = N; i >= 0; i--) { const [p, q] = y(i / N); c.lineTo(X(i / N), YS + Math.hypot(p, q) * k); } c.closePath(); c.fillStyle = 'rgba(200,64,47,.14)'; c.fill();
          const at = (i, w) => { const [p, q] = y(i / N); return YS - (p * Math.cos(w) - q * Math.sin(w)) * k; }; [[.25, .16], [.5, .16], [0, 1]].forEach(([lag, op]) => { const w = TAU * (ph + lag); c.beginPath(); for (let i = 0; i <= N; i++) i ? c.lineTo(X(i / N), at(i, w)) : c.moveTo(X(0), at(0, w)); c.strokeStyle = op === 1 ? '#b3301f' : 'rgba(179,48,31,.3)'; c.lineWidth = op === 1 ? 3 : 1.6; c.lineJoin = 'round'; c.stroke(); });
          const vy = at(0, TAU * ph); D.box(c, X0 - 76, YS + 26, 68, TOP - YS - 26, 5, D.lin(c, 0, YS + 26, 0, TOP, ['#4a565e', '#1f272c']), '#11171a', 1.2); D.box(c, X0 - 16, YS + 30, 20, 8, 2, D.lin(c, 0, YS + 30, 0, YS + 38, D.C.steel), '#4a565d', .9); D.box(c, X0 - 4, vy, 8, YS + 38 - vy, 2, D.lin(c, X0 - 4, 0, X0 + 4, 0, D.C.steel), '#4a565d', .9); D.dot(c, X0, vy, 4.4, '#dfe6e9', '#4a565d', 1); D.text(c, b, 'vibrator', X0 - 42, YS + 62, { size: 11, color: '#dbe5e6', weight: 500, max: 62, least: .6 });
          D.hanger(c, b, { x: xr + 17, y: YS + 20, grams: 200, h: 30, w: 30, rod: 34 }); D.dot(c, xr + 4, YS, 3.6, '#2c363c');
          if (b.thumb) return; D.tag(c, b, '0.200 kg', xr + 76, YS + 50, { align: 'left' });
          D.text(c, b, 'The string is shown in slow motion. The pale band is what your eye would see.', 500, 26 + 28, { size: 12, weight: 500, color: D.C.soft });
          /* generator and label */
          D.box(c, 44, 262, 400, 214, 12, D.lin(c, 0, 262, 0, 476, ['#2f7d72', '#17645a', '#0f4a42']), '#0c3b35', 1.4); D.text(c, b, 'Frequency generator', 66, 286, { size: 13, align: 'left', color: '#d6ebe6' }); D.box(c, 66, 304, 356, 76, 7, '#0d1a1c', '#0a2a26', 1.2); D.text(c, b, PL.fixed(f, 1) + ' Hz', 244, 344, { size: 44, weight: 700, color: D.C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT });
          D.text(c, b, 'Amplitude', 66, 406, { size: 12.5, align: 'left', color: '#d6ebe6', weight: 500 }); D.box(c, 66, 420, 356, 22, 4, '#0d1a1c', '#0a2a26', 1); const w = 350 * Math.min(1, amp / 40); D.box(c, 69, 423, Math.max(2, w), 16, 2.5, D.lin(c, 69, 0, 419, 0, ['#2f9c84', '#9af0cf']));
          (b.k < .5 ? [0, 20, 40] : [0, 10, 20, 30, 40]).forEach(v => D.text(c, b, v + (v === 40 ? ' mm' : ''), 69 + 350 * v / 40, 456, { size: 10.5, color: '#a9d3c9', weight: 500, align: v === 40 ? 'right' : v ? 'center' : 'left' }));
          D.card(c, b, 470, 262, 486, 214, 'Label: the string'); [['Length', 'L = 1.50 m'], ['Mass per length', 'μ = ' + (b.eq.mu / 1000).toFixed(4) + ' kg/m'], ['Hanging mass', 'm = 0.200 kg']].forEach(([n, v], i) => { D.text(c, b, n, 494, 324 + i * 34, { size: 13.5, align: 'left', weight: 500, color: D.C.soft, max: 138 }); D.text(c, b, v, 640, 324 + i * 34, { size: 15, align: 'left', weight: 700 }); if (i) D.seg(c, 494, 307 + i * 34, 932, 307 + i * 34, '#e1e9e9', 1); });
          D.text(c, b, 'A loop is the part between two points that stay at rest.', 494, 446, { size: 12.5, align: 'left', weight: 500, color: D.C.soft, max: 436 });
        }
      };
    }
  });
})(globalThis.PL);
