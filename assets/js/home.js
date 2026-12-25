/* Physics Lab: the front page. */
(function () {
  'use strict';
  const PL = window.PL, D = PL.draw, el = PL.el, list = document.getElementById('labs');
  const has = v => v != null && String(v).trim() !== '';

  /* Two columns of topics: the name of a topic and the number of its last lab. */
  const TOPICS = [[['Measurement', 1], ['Mechanics', 9]], [['Fluids and waves', 11], ['Electricity and magnetism', 16], ['Light', 18], ['Nuclear physics', 19]]];

  /* How far a lab is, from the work saved in this browser. */
  const progress = lab => {
    const w = PL.store.get('work.' + lab.id); if (!w || !w.first) return null;
    let done = 0, total = 0; const work = Object.assign(PL.newWork(lab, w.station), w);
    lab.parts.forEach(p => { const [d, t] = PL.progress(lab, work, p.id); done += d; total += t; });
    const [d, t] = PL.progressQuestions(lab.conclusion, work); done += d; total += t;
    return { part: done / total, full: done === total, last: w.last || 0 };
  };
  const pictures = [];
  const fill = () => {
    list.textContent = ''; pictures.length = 0; let recent = null, from = 0;
    const card = lab => {
      const p = progress(lab), pic = el('canvas', { 'aria-hidden': 'true' });
      if (p && !p.full && (!recent || p.last > recent.last)) recent = { lab, last: p.last };
      const state = !p ? 'Not started' : p.full ? 'All filled in' : Math.max(1, Math.floor(p.part * 100)) + '% filled in';
      const bar = p ? el('span', { class: 'meterbar', 'aria-hidden': 'true' }, el('i', { style: 'width:' + Math.max(2, Math.round(p.part * 100)) + '%' })) : null;
      pictures.push([pic, lab]);
      return el('li', {}, el('a', { href: 'labs/' + lab.id + '.html' }, el('span', { class: 'lab-pic' }, pic), el('span', { class: 'lab-info' }, el('b', {}, el('span', { text: String(lab.n) }), lab.title), el('span', { class: 'lab-find', html: PL.html(lab.find) }), el('span', { class: 'lab-state' + (p ? ' on' : '') }, state, bar))));
    };
    TOPICS.forEach(column => list.append(el('div', {}, column.map(([name, to]) => {
      const labs = PL.labs.filter(l => l.n > from && l.n <= to); from = to;
      return el('section', {}, el('h3', { text: name }), el('ul', { class: 'lab-list' }, labs.map(card)));
    }))));
    const r = document.getElementById('resume'); r.hidden = !recent; r.textContent = '';
    if (recent) r.append(el('a', { class: 'btn solid', href: 'labs/' + recent.lab.id + '.html' }, 'Continue Lab ' + recent.lab.n));
    paint();
  };
  const paint = () => pictures.forEach(([c, lab]) => { if (c.clientWidth) PL.thumbnail(c, lab); });

  /* ---------- the bench at the top: a pendulum, a cart on a track, a mass on a spring ---------- */
  const hero = document.getElementById('hero'), still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pic = t => {
    const w = hero.clientWidth; if (!w) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(w * dpr / 2); if (hero.width !== W || hero.height !== H) { hero.width = W; hero.height = H; }
    const c = hero.getContext('2d'), b = { k: w / 1000, thumb: false }, s = W / 1000; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 1000, 500);
    /* pendulum: 10 degrees, period 2.2 s */
    const q = .21 * Math.cos(t * 2 * Math.PI / 2.2), L = 268, px = 270 - L * Math.sin(q), py = 34 + L * Math.cos(q);
    D.stand(c, 118, 12, 500, 120); D.clamp(c, 118, 28, 152); D.seg(c, 270, 30, px, py, '#39474f', 2); D.ball(c, px, py, 21, D.C.brass.slice(0, 3));
    /* mass on a spring, period 1.25 s */
    const y = 190 + 24 * Math.cos(t * 2 * Math.PI / 1.25); D.stand(c, 892, 12, 500, 120); D.clamp(c, 892, 28, -150); D.spring(c, 742, 32, 742, y, { coils: 13, amp: 15, lead: 9, lw: 3.4 }); D.hanger(c, b, { x: 742, y, grams: 200, h: 34, w: 40, rod: 40 });
    /* cart that glides between two bumpers */
    const span = 640, u = (t * 165) % (2 * span), d = u < span ? u : 2 * span - u, x = 180 + d, YS = 430, gate = 520;
    D.photogateBack(c, { x: gate, surface: YS, base: 500 }); D.foot(c, 170, YS + 28, 42); D.foot(c, 830, YS + 28, 42);
    c.save(); c.translate(110, YS); D.track(c, b, { len: 780, zero: 0, per: 7.8, from: 0, to: 100, every: 10 }); c.restore();
    D.cart(c, b, { x, y: YS, color: 'red', flag: true, roll: x }); D.photogateFront(c, b, { x: gate, surface: YS, blocked: Math.abs(x - gate) < 7 });
  };
  let on = true; const tick = ms => { if (!on) return; pic(ms / 1000); if (!still.matches) requestAnimationFrame(tick); };
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(tick); }).observe(hero);

  document.getElementById('clear').addEventListener('click', async () => {
    const any = PL.labs.some(l => PL.store.get('work.' + l.id)) || has((PL.store.get('student') || {}).name);
    if (!any) { PL.ask('Nothing to clear', 'No lab work is saved in this browser.', 'OK'); return; }
    if (await PL.ask('Clear all your lab work?', 'This removes your name, tables, graphs and answers for every lab from this browser. It cannot be undone. Save your reports first.', 'Clear everything', 'Keep my work')) { PL.store.clearAll(); fill(); }
  });
  let wait = 0; window.addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { paint(); if (still.matches) pic(.4); }, 120); });
  window.addEventListener('pageshow', e => { if (e.persisted) fill(); });
  fill(); if (still.matches) pic(.4); else requestAnimationFrame(tick);
})();
