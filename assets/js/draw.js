/* Physics Lab: the drawing toolkit. Every piece of apparatus on every bench is drawn here or from these parts.
   The stage is 1000 x 500 units; b is the bench (b.k = screen pixels per unit, b.thumb = drawing a small picture). */
(function () {
  'use strict';
  const PL = window.PL, D = PL.draw = {}, TAU = Math.PI * 2;

  const C = D.C = {
    ink: '#26343b', soft: '#5d6e76', line: '#39474f', bench: '#1f262b',
    red: ['#e67a6b', '#c8402f', '#8f281c'], blue: ['#5f9be0', '#1f5fae', '#143f78'], green: ['#58b39f', '#17645a', '#0d443d'],
    alu: ['#f4f7f8', '#d3dade', '#a9b4ba', '#75828a'], brass: ['#f6e2a8', '#d8b157', '#a87d28', '#73531a'], steel: ['#e3e8ea', '#aeb8be', '#7d8990', '#4e5a61'],
    tape: '#f5e6a9', force: '#d1480f', velocity: '#0b8a57', accel: '#7a3db8',
    mint: '#9af0cf', amber: '#ffc861', rose: '#ff8f7d', sky: '#86c5ff'
  };
  D.FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

  /* ---------- small helpers ---------- */
  const lin = D.lin = (c, x0, y0, x1, y1, stops) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  const rad = D.rad = (c, x, y, r0, x1, y1, r1, stops) => {
    const g = c.createRadialGradient(x, y, r0, x1, y1, r1);
    stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  const rr = D.rr = (c, x, y, w, h, r) => {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  D.box = (c, x, y, w, h, r, fill, stroke, lw) => {
    rr(c, x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  };
  D.seg = (c, x1, y1, x2, y2, col, lw, cap) => {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = col; c.lineWidth = lw || 1; c.lineCap = cap || 'butt'; c.stroke();
  };
  D.dot = (c, x, y, r, fill, stroke, lw) => {
    c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  };
  D.shadow = (c, x, y, rx, ry, a) => {
    c.save(); c.translate(x, y); c.scale(1, (ry || rx * .12) / rx);
    c.fillStyle = rad(c, 0, 0, 0, 0, 0, rx, ['rgba(8,16,20,' + (a || .38) + ')', 'rgba(8,16,20,0)']);
    c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  };

  /* Text never drops below a readable size on a small screen; pictures on the front page carry no text. */
  D.fs = (b, size) => Math.max(size, 10.5 / b.k);
  D.text = (c, b, s, x, y, o) => {
    if (b.thumb) return;
    o = o || {};
    let f = o.f || D.fs(b, o.size || 13);
    const face = q => (o.style || '') + ' ' + (o.weight || 600) + ' ' + q + 'px ' + (o.font || D.FONT);
    c.font = face(f);
    /* max: shrink to this width. Text that would become too small to read is left out. */
    if (o.max) { const w = c.measureText(s).width; if (w > o.max) { if (o.max / w < (o.least || .7)) return; f *= o.max / w; c.font = face(f); } }
    c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    const put = (q, px, py) => { if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = f * .32; c.lineJoin = 'round'; c.strokeText(q, px, py); } c.fillStyle = o.color || C.ink; c.fillText(q, px, py); };
    const m = /^(.*)_(\w+)(.*)$/.exec(s);
    if (!m) { put(s, x, y); return; }
    /* F_b: the part after the underscore is set small and low */
    const font = c.font, small = font.replace(/[\d.]+px/, (f * .72) + 'px'), w1 = c.measureText(m[1]).width, w3 = c.measureText(m[3]).width; c.font = small; const w2 = c.measureText(m[2]).width + f * .06;
    let l = c.textAlign === 'left' ? x : c.textAlign === 'right' ? x - w1 - w2 - w3 : x - (w1 + w2 + w3) / 2; c.textAlign = 'left';
    put(m[2], l + w1 + f * .04, y + f * .3); c.font = font; put(m[1], l, y); if (m[3]) put(m[3], l + w1 + w2, y);
  };
  /* A short paragraph, one size for all its lines. */
  D.lines = (c, b, list, x, y, lead, o) => {
    if (b.thumb || !list.length) return;
    const f0 = D.fs(b, o.size || 12.5); c.font = (o.weight || 500) + ' ' + f0 + 'px ' + D.FONT;
    const f = Math.min(f0, lead * .98, f0 * o.max / Math.max(...list.map(s => c.measureText(s).width)));
    if (f / f0 >= .7) list.forEach((s, i) => D.text(c, b, s, x, y + i * lead, { weight: 500, color: C.soft, align: 'left', f }));
  };
  D.tag = (c, b, s, x, y, o) => {
    if (b.thumb) return;
    o = o || {};
    const f = D.fs(b, o.size || 12.5);
    c.font = '600 ' + f + 'px ' + D.FONT;
    const w = c.measureText(s).width + f * 1.1, h = f * 1.75;
    const left = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    const l = Math.max(o.lo || 4, Math.min(996 - w, left));
    D.box(c, l, y - h / 2, w, h, h * .28, o.fill || 'rgba(255,255,255,.94)', o.stroke || 'rgba(38,52,59,.22)', 1);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.color || C.ink;
    c.fillText(s, l + w / 2, y + f * .04);
  };

  /* ---------- the room ---------- */
  D.room = (c, y) => {
    c.fillStyle = lin(c, 0, 0, 0, y, ['#f9fbfb', '#e6eded']); c.fillRect(0, 0, 1000, y);
    c.fillStyle = lin(c, 0, y - 34, 0, y, ['rgba(20,38,44,0)', 'rgba(20,38,44,.11)']); c.fillRect(0, y - 34, 1000, 34);
    c.fillStyle = lin(c, 0, y, 0, 500, [[0, '#46525a'], [.1, '#333d44'], [1, C.bench]]); c.fillRect(0, y, 1000, 500 - y);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, y, 1000, 1.4);
  };
  /* A desk with a dark top at height y and a cabinet under it, ending at x = edge. Its front carries the screens. */
  D.desk = (c, y, edge) => {
    const e = edge || 1040;
    c.fillStyle = lin(c, 0, 0, 0, e < 1000 ? 500 : y, ['#f9fbfb', '#e1e9e9']); c.fillRect(0, 0, 1000, 500);
    if (e < 1000) { c.fillStyle = lin(c, 0, 474, 0, 500, ['#c9d4d4', '#aebcbd']); c.fillRect(0, 484, 1000, 16); }
    D.box(c, -10, y + 15, e - 6, 500, 0, lin(c, 0, y, 0, 500, ['#c6d2d3', '#dde6e6', '#d2dddd']), '#9fb0b2', 1);
    c.fillStyle = lin(c, 0, y + 15, 0, y + 44, ['rgba(16,32,38,.3)', 'rgba(16,32,38,0)']); c.fillRect(0, y + 15, e - 16, 29);
    D.box(c, -10, y, e + 10, 16, 2, lin(c, 0, y, 0, y + 16, ['#4d5962', '#262f35']), '#12181b', 1);
  };
  /* A white card on the desk front, with a title. */
  D.card = (c, b, x, y, w, h, title) => { D.box(c, x, y, w, h, 10, '#fff', '#b3c3c5', 1); if (title) D.text(c, b, title, x + 18, y + 22, { size: 13, align: 'left', max: w - 26, least: .5 }); };
  /* A surface seen from straight above. */
  D.top = c => {
    c.fillStyle = rad(c, 420, 210, 40, 500, 250, 640, ['#f8fafa', '#dfe7e7']); c.fillRect(0, 0, 1000, 500);
  };

  /* ---------- measuring tape: along +x from (x, y), per = units on stage per cm ---------- */
  D.tape = (c, b, o) => {
    const h = o.h || 20, L = (o.to - o.from) * o.per, X = v => o.x + (v - o.from) * o.per;
    D.box(c, o.x, o.y, L, h, 1.5, o.fill || C.tape, 'rgba(90,70,10,.45)', .8);
    if (b.thumb) return;
    const px = o.per * b.k, minor = px >= 3.4 ? 1 : px >= 1.4 ? 2 : 5, f = Math.min(h * .78, D.fs(b, o.size || 10.5));
    let every = o.every || 10;
    while (every * o.per < f * 2.5) every += o.every || 10;
    c.strokeStyle = '#3b3313'; c.lineWidth = Math.max(.7, .6 / b.k); c.beginPath();
    for (let v = Math.ceil(o.from); v <= o.to + 1e-6; v++) {
      if (v % minor) continue;
      const t = v % 10 === 0 ? h * .34 : v % 5 === 0 ? h * .27 : h * .18;
      c.moveTo(X(v), o.y); c.lineTo(X(v), o.y + t);
    }
    c.stroke();
    c.fillStyle = '#2f290f'; c.font = '600 ' + f + 'px ' + D.FONT; c.textBaseline = 'alphabetic';
    for (let v = Math.ceil(o.from / every) * every; v <= o.to + 1e-6; v += every) {
      const edge = v === o.from ? 'left' : v === o.to ? 'right' : 'center';
      c.textAlign = edge; c.fillText(o.fmt ? o.fmt(v) : String(v), X(v) + (edge === 'left' ? 2 : edge === 'right' ? -2 : 0), o.y + h - 2);
    }
  };
  /* Upright ruler: zero at the bottom (o.up) or the top. */
  D.ruler = (c, b, o) => {
    const w = o.w || 18, L = (o.to - o.from) * o.per, Y = v => o.up ? o.y - (v - o.from) * o.per : o.y + (v - o.from) * o.per;
    D.box(c, o.x, o.up ? o.y - L - 4 : o.y - 4, w, L + 8, 2, lin(c, o.x, 0, o.x + w, 0, ['#fbf2cd', '#efdc97']), 'rgba(90,70,10,.5)', .8);
    if (b.thumb) return;
    const px = o.per * b.k, minor = px >= 3 ? 1 : px >= 1.4 ? 2 : 5, f = D.fs(b, 10);
    let every = o.every || 10; while (every * o.per < f * 1.25) every *= 2;
    c.strokeStyle = '#3b3313'; c.lineWidth = .8; c.beginPath();
    for (let v = Math.ceil(o.from); v <= o.to + 1e-6; v++) {
      if (v % minor) continue;
      const t = v % 10 === 0 ? w * .5 : v % 5 === 0 ? w * .36 : w * .22;
      if (o.side === 'left') { c.moveTo(o.x, Y(v)); c.lineTo(o.x + t, Y(v)); } else { c.moveTo(o.x + w, Y(v)); c.lineTo(o.x + w - t, Y(v)); }
    }
    c.stroke();
    for (let v = Math.ceil(o.from / every) * every; v <= o.to + 1e-6; v += every)
      D.text(c, b, String(v), o.side === 'left' ? o.x + w + 4 : o.x - 4, Y(v), { size: 11, align: o.side === 'left' ? 'left' : 'right', color: C.soft });
  };

  /* ---------- track: origin at the left end of the running surface ---------- */
  D.TRACK = 30;
  D.track = (c, b, o) => {
    const L = o.len, h = D.TRACK;
    D.box(c, 0, 0, L, h, 2.5, lin(c, 0, 0, 0, h, [[0, '#f6f8f9'], [.1, '#d5dce0'], [.18, '#bcc6cb'], [.8, '#a6b1b8'], [1, '#77848c']]), 'rgba(40,52,58,.55)', .9);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(1, .8, L - 2, 1.3);
    if (o.scale !== false) D.tape(c, b, { x: o.zero, y: 5.5, per: o.per, from: o.from, to: o.to, h: 20, every: o.every });
    [0, L].forEach((x, i) => (o.stops || 'both') !== (i ? 'left' : 'right') && D.box(c, i ? x : x - 6, -14, 6, h + 14, 1.5, lin(c, 0, -13, 0, h, ['#56636b', '#2f393f']), '#222b30', .8));
  };
  D.foot = (c, x, y, h) => {
    D.box(c, x - 4, y, 8, h, 1, lin(c, x - 4, 0, x + 4, 0, C.steel), '#3f4a50', .7);
    D.box(c, x - 13, y + h - 7, 26, 7, 2.5, '#2b343a', '#1a2125', .8);
  };

  /* ---------- cart: (x, y) is the point of the track under its middle ---------- */
  D.cart = (c, b, o) => {
    const w = o.w || 88, hw = w / 2, col = C[o.color || 'red'];
    c.save(); c.translate(o.x, o.y); c.rotate(o.ang || 0);
    if (o.flag) {
      const fw = o.flag === true ? 12 : o.flag;
      D.box(c, -fw / 2, -78, fw, 48, 1.5, lin(c, -fw / 2, 0, fw / 2, 0, ['#3a464d', '#1c2429']), '#141b1f', .8);
      c.fillStyle = '#ffffff'; c.fillRect(-1.1, -76, 2.2, 42);
    }
    c.fillStyle = 'rgba(15,25,30,.2)'; c.beginPath(); c.ellipse(0, .6, hw * .92, 2.4, 0, 0, TAU); c.fill();
    if (o.ends) {
      [-1, 1].forEach(s => {
        const kind = o.ends;
        if (kind === 'magnet') D.box(c, s > 0 ? hw - 1 : -hw - 5, -27, 6, 13, 1.5, lin(c, 0, -27, 0, -14, ['#f2f5f6', '#8f9ba2']), '#4e5a61', .7);
        else { c.fillStyle = '#20282d'; c.fillRect(s > 0 ? hw - 1 : -hw - 3, -27, 4, 13); c.strokeStyle = '#77848c'; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < 4; i++) { const yy = -25.5 + i * 3.2; c.moveTo(s > 0 ? hw + 3 : -hw - 3, yy); c.lineTo(s > 0 ? hw + 5.5 : -hw - 5.5, yy + 1); } c.stroke(); }
      });
    }
    c.beginPath();
    c.moveTo(-hw, -11); c.lineTo(-hw, -27); c.quadraticCurveTo(-hw, -33, -hw + 6, -33);
    c.lineTo(hw - 6, -33); c.quadraticCurveTo(hw, -33, hw, -27); c.lineTo(hw, -11); c.quadraticCurveTo(hw, -8, hw - 3, -8);
    c.lineTo(-hw + 3, -8); c.quadraticCurveTo(-hw, -8, -hw, -11); c.closePath();
    c.fillStyle = lin(c, 0, -33, 0, -8, [[0, col[0]], [.28, col[1]], [.8, col[1]], [1, col[2]]]); c.fill();
    c.strokeStyle = col[2]; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-hw + 6, -32, w - 12, 1.2);
    const bars = Math.round((o.bars || 0));
    for (let i = 0; i < bars; i++) {
      const y = -33 - (i + 1) * 8.5;
      D.box(c, -27, y, 54, 8, 1.4, lin(c, 0, y, 0, y + 8, ['#dfe5e8', '#97a3aa', '#6f7c84']), '#465259', .8);
      c.fillStyle = 'rgba(30,42,48,.55)'; c.fillRect(-3, y + 2.4, 6, 3.2);
    }
    const n = o.small || 0;
    for (let i = 0; i < n; i++) {
      const x = -hw + 14 + i * 10;
      D.box(c, x - 4, -40, 8, 7, 1, lin(c, x - 4, 0, x + 4, 0, C.brass), '#6b4d15', .7);
    }
    [-1, 1].forEach(s => {
      const x = s * hw * .62;
      D.dot(c, x, -8, 8, lin(c, 0, -16, 0, 0, ['#46535a', '#1a2125']), '#12181b', .8);
      D.dot(c, x, -8, 4.4, lin(c, 0, -12, 0, -4, ['#f0f4f5', '#9ca8ae']), '#5b676e', .6);
      c.save(); c.translate(x, -8); c.rotate((o.roll || 0) / 8); c.strokeStyle = '#5b676e'; c.lineWidth = 1; c.beginPath();
      for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(4 * Math.cos(i * TAU / 3), 4 * Math.sin(i * TAU / 3)); } c.stroke(); c.restore();
    });
    if (o.tag && !b.thumb) {
      const f = Math.min(13, D.fs(b, 11.5));
      c.font = '700 ' + f + 'px ' + D.FONT; const tw = c.measureText(o.tag).width + 10;
      D.box(c, -tw / 2, -29, tw, 15, 2.5, 'rgba(255,255,255,.94)', 'rgba(0,0,0,.25)', .6);
      c.fillStyle = col[2]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.tag, 0, -21);
    }
    c.restore();
  };

  /* ---------- photogate: straddles the track at x; surface = height of the running surface there ---------- */
  D.photogateBack = (c, o) => {
    const top = o.surface - 104;
    D.box(c, o.x - 4 + (o.dx || 16), top + 6, 7, o.base - top - 8, 1.5, lin(c, o.x + 12, 0, o.x + 20, 0, C.steel), '#48545b', .7);
    D.box(c, o.x - 16 + (o.dx || 16), o.base - 8, 32, 8, 3, lin(c, 0, o.base - 8, 0, o.base, ['#4b575f', '#242d32']), '#171e22', .8);
  };
  D.photogateFront = (c, b, o) => {
    const top = o.surface - 104, x = o.x;
    D.box(c, x - 16, top, 44, 17, 4, lin(c, 0, top, 0, top + 17, ['#434f57', '#1f272c']), '#11171a', .9);
    D.box(c, x - 7, top + 9, 14, 64, 3, lin(c, x - 7, 0, x + 7, 0, ['#4a565e', '#252e33', '#1c2428']), '#11171a', .9);
    D.dot(c, x + 19, top + 8.5, 3.4, o.blocked ? '#ff4a35' : '#36d18f', 'rgba(0,0,0,.5)', .8);
    D.dot(c, x, top + 64, 2.8, o.blocked ? '#ff4a35' : '#7c1f17', 'rgba(255,255,255,.35)', .7);
    c.save(); c.setLineDash([3, 3]); D.seg(c, x, top + 74, x, o.surface + 5, 'rgba(200,40,25,.65)', 1); c.restore();
    c.fillStyle = '#c8402f'; c.beginPath(); c.moveTo(x, o.surface + 6); c.lineTo(x - 4.5, o.surface - 1); c.lineTo(x + 4.5, o.surface - 1); c.closePath(); c.fill();
  };

  /* An upright cylinder: (x, y) is the middle of its top face. */
  D.cyl = (c, x, y, rx, ry, h, side, top, stroke) => {
    c.beginPath(); c.moveTo(x - rx, y); c.lineTo(x - rx, y + h); c.ellipse(x, y + h, rx, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = side; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
    if (top) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = top; c.fill(); if (stroke) c.stroke(); }
  };

  /* ---------- pulley, string, slotted masses ---------- */
  D.pulley = (c, x, y, r, rot) => {
    D.dot(c, x, y, r, rad(c, x - r * .3, y - r * .4, 1, x, y, r, ['#f2f5f6', '#a7b2b8', '#6d7a82']), '#3f4a51', 1);
    D.dot(c, x, y, r * .74, null, 'rgba(50,62,68,.6)', 1);
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.strokeStyle = '#4e5a61'; c.lineWidth = Math.max(1.2, r * .13); c.beginPath();
    for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(r * .72 * Math.cos(i * TAU / 3), r * .72 * Math.sin(i * TAU / 3)); }
    c.stroke(); c.restore();
    D.dot(c, x, y, r * .2, '#2c363c');
  };
  /* (x, y) is where the string holds the hanger. The stack grows with the mass. */
  D.hanger = (c, b, o) => {
    const h = o.h != null ? o.h : 6 + o.grams * (o.per || .26), w = o.w || 30, x = o.x, y = o.y, rod = Math.max(o.rod || 26, h + 9);
    c.strokeStyle = '#6b4d15'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + 4.5, 4, Math.PI * 1.45, Math.PI * .75); c.stroke();
    D.box(c, x - 1.6, y + 8, 3.2, rod - 6, .8, lin(c, x - 2, 0, x + 2, 0, C.brass), null);
    const base = y + rod + 5, n = Math.max(1, Math.round(h / 8)), t = h / n;
    for (let i = 0; i < n; i++) {
      const yy = base - (i + 1) * t;
      D.box(c, x - w / 2, yy, w, t - .6, 1.6, lin(c, x - w / 2, 0, x + w / 2, 0, [[0, '#a67b27'], [.22, '#f4dc97'], [.55, '#d3aa4e'], [1, '#8a6420']]), '#6b4d15', .8);
    }
    D.box(c, x - w / 2 - 2, base, w + 4, 4, 1.6, lin(c, x - w / 2, 0, x + w / 2, 0, ['#8a6420', '#e6c675', '#7c5a1c']), '#5e430f', .8);
    return base + 4;
  };

  /* ---------- spring between two points ---------- */
  D.spring = (c, x1, y1, x2, y2, o) => {
    o = o || {};
    const n = o.coils || 12, a = o.amp || 11, L = Math.hypot(x2 - x1, y2 - y1), lead = o.lead != null ? o.lead : 8, lw = o.lw || 2.6;
    c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    const s = (L - 2 * lead) / n; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#5a666d'; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.lineTo(lead, 0); c.moveTo(L - lead, 0); c.lineTo(L, 0); c.stroke();
    c.strokeStyle = '#66737b'; c.lineWidth = lw * .92; c.beginPath();
    for (let i = 0; i < n; i++) { const x = lead + i * s; c.moveTo(x + s * .55, a); c.bezierCurveTo(x + s * .75, a * .7, x + s * .95, -a * .7, x + s * 1.02, -a); }
    c.stroke();
    for (const [col, k] of [['#3f4b52', 1.35], ['#c9d2d6', .72]]) {
      c.strokeStyle = col; c.lineWidth = lw * k; c.beginPath();
      for (let i = 0; i < n; i++) { const x = lead + i * s; c.moveTo(x + (i ? s * .02 : 0), i ? -a : 0); c.bezierCurveTo(x + s * .18, -a * .85, x + s * .38, a * .8, x + s * .55, a); }
      c.stroke();
    }
    c.restore();
  };

  /* ---------- arrows for vectors ---------- */
  D.arrow = (c, b, x1, y1, x2, y2, col, o) => {
    o = o || {};
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
    const lw = o.lw || 4.2, hl = Math.min(o.head || 15, L * .75), hw = hl * .46, ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * hl, by = y2 - uy * hl;
    const path = () => {
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(bx + ux, by + uy); c.stroke();
      c.beginPath(); c.moveTo(x2, y2); c.lineTo(bx - uy * hw, by + ux * hw); c.lineTo(bx + uy * hw, by - ux * hw); c.closePath();
    };
    c.lineCap = 'butt'; c.lineJoin = 'round';
    if (o.halo !== false) { c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = lw + 4; path(); c.lineWidth = 4; c.stroke(); }
    c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; path(); c.fill();
    if (o.label) {
      const off = o.off || 15, sx = o.side === 'left' ? uy : -uy, sy = o.side === 'left' ? -ux : ux;
      const at = o.at == null ? 1 : o.at, px = x1 + (x2 - x1) * at + (at === 1 ? ux * off : sx * off), py = y1 + (y2 - y1) * at + (at === 1 ? uy * off : sy * off);
      D.text(c, b, o.label, px, py, { size: o.size || 14, weight: 700, color: col, halo: 'rgba(255,255,255,.92)' });
    }
  };

  /* ---------- a lab stand: rod from (x, y0) down to the bench ---------- */
  D.stand = (c, x, y0, base, w) => {
    D.shadow(c, x, base + 1, (w || 90) * .72, 7, .5);
    D.box(c, x - 4, y0, 8, base - y0 - 6, 2, lin(c, x - 4, 0, x + 4, 0, [[0, '#8a969d'], [.35, '#f0f3f4'], [1, '#66737b']]), '#4a565d', .8);
    D.box(c, x - (w || 90) / 2, base - 10, w || 90, 10, 3, lin(c, 0, base - 10, 0, base, ['#56636b', '#272f35']), '#171e22', .9);
  };
  D.clamp = (c, x, y, len) => {
    D.box(c, Math.min(x, x + len), y - 3.5, Math.abs(len), 7, 2, lin(c, 0, y - 4, 0, y + 4, C.steel), '#4a565d', .8);
    D.box(c, x - 8, y - 9, 16, 18, 3, lin(c, x - 8, 0, x + 8, 0, ['#5a666e', '#2a3338']), '#171e22', .9);
  };

  D.ball = (c, x, y, r, col) => {
    col = col || ['#ffe39a', '#e8a917', '#9a6a06'];
    D.dot(c, x, y, r, rad(c, x - r * .35, y - r * .4, r * .1, x, y, r, col), col[2], .8);
  };

  /* ---------- instruments ---------- */
  /* A green instrument with a dark display. o: size (of the digits), note (a line under the display), color. */
  D.meter = (c, b, x, y, w, h, title, val, o) => {
    o = o || {}; const top = title ? 32 : 12, low = o.note ? 26 : 12;
    D.box(c, x, y, w, h, 12, lin(c, 0, y, 0, y + h, ['#2f7d72', '#17645a', '#0f4a42']), '#0c3b35', 1.4);
    if (title) D.text(c, b, title, x + 15, y + 18, { size: 12.5, align: 'left', color: '#d6ebe6', max: w - 26, least: .5 });
    D.box(c, x + 12, y + top, w - 24, h - top - low, 6, '#0d1a1c', '#0a2a26', 1.2);
    D.text(c, b, val, x + w / 2, y + top + (h - top - low) / 2 + 1, { size: o.size || 30, weight: 700, color: o.color || C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT, max: w - 40, least: .4 });
    if (o.note) D.text(c, b, o.note, x + w / 2, y + h - 13, { size: 11.5, color: '#cfe6e1', weight: 500, max: w - 24, least: .5 });
  };
  /* An electronic balance from the front: (x, y) is the middle of its pan, h the height of its body. */
  D.balance = (c, b, x, y, w, h, val) => {
    D.shadow(c, x, y + 18 + h, w * .62, 9, .4);
    D.box(c, x - 15, y + 5, 30, 16, 2, lin(c, x - 15, 0, x + 15, 0, C.steel), '#4a565d', .9);
    c.beginPath(); c.moveTo(x - w * .43, y + 19); c.lineTo(x + w * .43, y + 19); c.lineTo(x + w / 2, y + 17 + h); c.lineTo(x - w / 2, y + 17 + h); c.closePath();
    c.fillStyle = lin(c, 0, y + 18, 0, y + 18 + h, ['#eef3f3', '#cdd8d9', '#a9b8ba']); c.fill(); c.strokeStyle = '#73858a'; c.lineWidth = 1.2; c.stroke();
    D.box(c, x - w * .42, y - 1, w * .84, 8, 3.5, lin(c, x - w * .42, 0, x + w * .42, 0, ['#8d999f', '#f4f7f8', '#c5ced2', '#7b878d']), '#4a565d', 1);
    D.box(c, x - w * .3, y + 32, w * .6, h - 32, 6, '#0d1a1c', '#0a2a26', 1.2);
    D.text(c, b, val, x, y + 33 + (h - 32) / 2, { size: 27, weight: 700, color: C.mint, font: '"DIN Alternate",Bahnschrift,' + D.FONT, max: w * .56, least: .4 });
  };
  D.wire = (c, pts, col, lw) => {
    c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.strokeStyle = 'rgba(12,24,28,.45)'; c.lineWidth = (lw || 4) + 1.8; c.stroke(); c.strokeStyle = col; c.lineWidth = lw || 4; c.stroke();
  };
  /* A small compass. The red end of the needle points along ang (0 = right, turning clockwise on the screen). */
  D.compass = (c, x, y, r, ang) => {
    D.dot(c, x, y, r, rad(c, x - r * .3, y - r * .3, 1, x, y, r, ['#ffffff', '#e3eaeb']), '#5d6e76', Math.max(1, r * .1));
    c.save(); c.translate(x, y); c.rotate(ang);
    [['#c8402f', 1], ['#7d8a90', -1]].forEach(([col, s]) => { c.fillStyle = col; c.beginPath(); c.moveTo(s * r * .8, 0); c.lineTo(0, r * .24); c.lineTo(0, -r * .24); c.closePath(); c.fill(); });
    c.restore(); D.dot(c, x, y, r * .1, '#26343b');
  };
  /* A ray of light with an arrowhead part of the way along it (at: 0 to 1, null for none). */
  D.ray = (c, x1, y1, x2, y2, col, lw, at) => {
    D.seg(c, x1, y1, x2, y2, col, lw || 2.2); if (at === null) return;
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 14) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, q = at == null ? .55 : at, x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q, s = (lw || 2.2) * 2.6 + 2;
    c.fillStyle = col; c.beginPath(); c.moveTo(x + ux * s, y + uy * s); c.lineTo(x - ux * s * .5 - uy * s * .62, y - uy * s * .5 + ux * s * .62); c.lineTo(x - ux * s * .5 + uy * s * .62, y - uy * s * .5 - ux * s * .62); c.closePath(); c.fill();
  };

  /* ---------- optics ---------- */
  /* An arrow of light with its foot at (x, y): h > 0 stands up, h < 0 hangs down. blur: how far it is out of focus. */
  D.lit = (c, x, y, h, blur) => {
    const a = Math.abs(h), s = h < 0 ? 1 : -1, w = a * .22, t = a * .085, col = '#ffd36b';
    const path = q => { c.beginPath(); c.moveTo(q - t, y); c.lineTo(q - t, y + s * a * .6); c.lineTo(q - w, y + s * a * .6); c.lineTo(q, y + s * a); c.lineTo(q + w, y + s * a * .6); c.lineTo(q + t, y + s * a * .6); c.lineTo(q + t, y); c.closePath(); };
    if (!(blur > .3)) { path(x); c.fillStyle = col; c.fill(); return; }
    /* Only the shadow of an arrow far off the stage is seen: every browser can blur a shadow. */
    const k = c.getTransform().a; c.save(); c.shadowColor = col; c.shadowBlur = 2 * blur * k; c.shadowOffsetX = 3000 * k; c.fillStyle = '#000'; path(x - 3000); c.fill(); c.restore();
  };
  /* A holder that slides on an optical bench: y = top of the rail, top = where its post ends. */
  D.rider = (c, x, y, top) => {
    D.box(c, x - 3.5, top, 7, y - top, 1.5, lin(c, x - 4, 0, x + 4, 0, C.steel), '#4a565d', .8);
    D.box(c, x - 18, y - 12, 36, 17, 3, lin(c, 0, y - 12, 0, y + 5, ['#56636b', '#272f35']), '#171e22', .9); D.seg(c, x, y - 11, x, y + 5, '#fff', 1.8);
  };
  /* What the screen of an optical bench shows, on lines 1 cm apart. o: h = image height in cm, blur in cm */
  D.focus = (c, b, x, y, w, h, o) => {
    D.screen(c, b, x, y, w, h, b.k < .5 ? '' : 'What the screen shows'); const y0 = y + 42, q = (h - 60) / 5.2, f = D.fs(b, 11), ev = q < f * 1.2 ? 2 : 1, x0 = x + f * 1.1 + 22;
    for (let v = 0; v <= 5; v++) { D.seg(c, x0, y0 + v * q, x + w - 16, y0 + v * q, v ? '#24484a' : '#5b7c7e', v ? 1 : 1.4); if (v % ev === 0) D.text(c, b, String(v), x0 - 7, y0 + v * q, { size: 11, weight: 500, align: 'right', color: '#8fa9ab' }); }
    D.text(c, b, 'cm', x + w - 18, y0 - f * .8, { size: 11, align: 'right', weight: 500, color: '#8fa9ab' });
    c.save(); rr(c, x + 8, y + 8, w - 16, h - 16, 4); c.clip(); D.lit(c, (x0 + x + w - 16) / 2, y0, -o.h * q, o.blur * q); c.restore();
  };

  /* ---------- the data logger: a dark screen with live traces ---------- */
  /* items: the legend that shares the line with the title. When both do not fit, the title is left out. */
  D.screen = (c, b, x, y, w, h, title, items, size) => {
    D.box(c, x + 2, y + 5, w, h, 9, 'rgba(15,28,33,.16)');
    D.box(c, x, y, w, h, 9, lin(c, 0, y, 0, y + h, ['#39454c', '#20282d']), '#141a1d', 1);
    D.box(c, x + 7, y + 7, w - 14, h - 14, 4, '#0d1a1c', '#060c0d', 1);
    if (title && !b.thumb) D.text(c, b, title, x + 17, y + 20, { size: 12, align: 'left', color: '#a9bdbf', max: w - 30 - (items ? D.legendWidth(c, b, items, size) + 14 : 0), least: items ? .9 : .5 });
  };
  D.legendWidth = (c, b, items, size) => { const f = D.fs(b, size || 12); c.font = '600 ' + f + 'px ' + D.FONT; return items.reduce((a, [n]) => a + c.measureText(n).width + f * .45 + Math.max(14, f * 1.1), 0) + f * 1.1 * (items.length - 1); };
  /* Names of the traces, laid out from the right edge so they never run into each other. items: [[name, colour]] */
  D.legend = (c, b, right, y, items, size) => {
    if (b.thumb) return;
    const f = D.fs(b, size || 12), dash = Math.max(14, f * 1.1); let x = right;
    c.save(); c.font = '600 ' + f + 'px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    items.slice().reverse().forEach(([n, col]) => { const w = c.measureText(n).width; D.text(c, b, n, x - w, y, { size: size || 12, align: 'left', color: '#d5e6e6' }); D.seg(c, x - w - f * .45 - dash, y, x - w - f * .45, y, col, Math.max(3.4, f * .22), 'round'); x -= w + f * .45 + dash + f * 1.1; });
    c.restore();
  };
  /* One set of axes inside a screen. o: x y w h, t (axis max), from (what the first number on the axis says), lo hi, ylab, xlab (below: under the numbers), traces [{pts, col}], step xstep */
  D.plot = (c, b, o) => {
    const X = t => o.x + o.w * t / o.t, Y = v => o.y + o.h - o.h * (v - o.lo) / (o.hi - o.lo);
    c.strokeStyle = '#1f3a3c'; c.lineWidth = 1; c.beginPath();
    for (let t = 0; t <= o.t + 1e-9; t += o.xstep) { c.moveTo(X(t), o.y); c.lineTo(X(t), o.y + o.h); }
    for (let v = Math.ceil(o.lo / o.step - 1e-9) * o.step; v <= o.hi + 1e-9; v += o.step) { c.moveTo(o.x, Y(v)); c.lineTo(o.x + o.w, Y(v)); }
    c.stroke();
    const zero = Math.max(o.lo, Math.min(o.hi, 0));
    D.seg(c, o.x, Y(zero), o.x + o.w, Y(zero), '#5b7c7e', 1.2); D.seg(c, o.x, o.y, o.x, o.y + o.h, '#5b7c7e', 1.2);
    if (!b.thumb) {
      const f = D.fs(b, 10.5), dec = o.dec == null ? (o.step < 1 ? 1 : 0) : o.dec;
      const ev = Math.max(1, Math.ceil(f * 1.35 / (o.h * o.step / (o.hi - o.lo)))), ex = Math.max(1, Math.ceil(f * 2.2 / (o.w * o.xstep / o.t)));
      let i = 0;
      for (let v = Math.ceil(o.lo / o.step - 1e-9) * o.step; v <= o.hi + 1e-9; v += o.step, i++) if (i % ev === 0) D.text(c, b, PL.fixed(v, dec), o.x - 5, Y(v), { size: 10.5, weight: 500, align: 'right', color: '#8fa9ab' });
      i = 0;
      for (let t = 0; t <= o.t + 1e-9; t += o.xstep, i++) if (i % ex === 0) D.text(c, b, String(+((o.from || 0) + t).toFixed(2)), X(t), o.y + o.h + f * .95, { size: 10.5, weight: 500, color: '#8fa9ab' });
      if (o.ylab) D.text(c, b, o.ylab, o.x + 5, o.y + f * .35, { size: 11, align: 'left', color: '#d5e6e6', halo: '#0d1a1c' });
      if (o.xlab) D.text(c, b, o.xlab, o.x + o.w, o.y + o.h + (o.below ? f * 2.3 : -f * .8), { size: 11, align: 'right', color: '#d5e6e6', halo: '#0d1a1c' });
    }
    c.save(); c.beginPath(); c.rect(o.x, o.y - 2, o.w + 2, o.h + 4); c.clip();
    for (const tr of o.traces) {
      if (!tr.pts.length) continue;
      c.strokeStyle = tr.col; c.lineWidth = Math.max(2.2, 1.6 / b.k); c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
      tr.pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke();
      const e = tr.pts[tr.pts.length - 1]; if (tr.live !== false) D.dot(c, X(e[0]), Y(e[1]), 3.4, tr.col);
    }
    c.restore();
  };
})();
