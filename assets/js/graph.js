/* Physics Lab: graph paper. Points, a best-fit line and its numbers, drawn as SVG so it prints sharply. */
(function () {
  'use strict';
  const PL = window.PL;
  const INK = '#14262e', SOFT = '#4a5d66', POINT = '#1f5fae', FIT = '#c8402f';

  PL.niceStep = (span, n) => {
    const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1.0001 ? 1 : f <= 2.0001 ? 2 : f <= 5.0001 ? 5 : 10) * p;
  };
  const axis = (lo, hi, n) => {
    lo = Math.min(0, lo); hi = Math.max(0, hi); if (hi - lo < 1e-12) hi = lo + 1;
    const pad = (hi - lo) * .03, s = PL.niceStep((hi - lo) + 2 * pad, n);
    const a = lo < 0 ? Math.floor((lo - pad) / s) * s : 0, b = hi > 0 ? Math.ceil((hi + pad) / s) * s : 0;
    const lead = Math.round(s / Math.pow(10, Math.floor(Math.log10(s) + 1e-9)));
    return { a, b, s, minor: s / (lead === 2 ? 4 : 5), dec: Math.max(0, -Math.floor(Math.log10(s) + 1e-9)) };
  };
  const each = (a, b, s, f) => { for (let i = Math.ceil(a / s - 1e-6); i * s <= b + s * 1e-6; i++) f(i * s, i); };

  PL.unitDiv = (y, x) => {
    if (!x) return y || ''; if (y === x) return '';
    if (!y) return x.startsWith('1/') ? x.slice(2) : '1/' + (/[\/·]/.test(x) ? '(' + x + ')' : x);
    if (x.startsWith('1/')) return y + '\u00b7' + x.slice(2);
    return (/\//.test(y) ? '(' + y + ')' : y) + '/' + (/[\/·]/.test(x) ? '(' + x + ')' : x);
  };

  /* o: pts [[x, y, row]], xl, yl (labels in markup), fit none|line|zero|parabola, w, h, title, id, still (for print) */
  PL.graphSVG = o => {
    const w = o.w, h = o.h, top = o.title ? 40 : 16, box = { l: 68, r: 20, t: top, b: 56 };
    const pw = w - box.l - box.r, ph = h - box.t - box.b;
    const xs = o.pts.map(p => p[0]), ys = o.pts.map(p => p[1]);
    const ax = axis(Math.min(...xs), Math.max(...xs), Math.max(3, pw / 78)), ay = axis(Math.min(...ys), Math.max(...ys), Math.max(3, ph / 48));
    const X = v => box.l + pw * (v - ax.a) / (ax.b - ax.a), Y = v => box.t + ph * (1 - (v - ay.a) / (ay.b - ay.a));
    const f1 = v => v.toFixed(1), s = [], id = o.id || 'g';
    let minor = '', major = '';
    each(ax.a, ax.b, ax.minor, v => { minor += 'M' + f1(X(v)) + ' ' + box.t + 'V' + (box.t + ph); });
    each(ay.a, ay.b, ay.minor, v => { minor += 'M' + box.l + ' ' + f1(Y(v)) + 'H' + (box.l + pw); });
    each(ax.a, ax.b, ax.s, v => { major += 'M' + f1(X(v)) + ' ' + box.t + 'V' + (box.t + ph); });
    each(ay.a, ay.b, ay.s, v => { major += 'M' + box.l + ' ' + f1(Y(v)) + 'H' + (box.l + pw); });
    s.push('<rect x="' + box.l + '" y="' + box.t + '" width="' + pw + '" height="' + ph + '" fill="#fbfdfc"/>');
    s.push('<path d="' + minor + '" stroke="#e3efeb" stroke-width="1" fill="none"/><path d="' + major + '" stroke="#bcd8d0" stroke-width="1" fill="none"/>');
    s.push('<path d="M' + f1(X(0)) + ' ' + box.t + 'V' + (box.t + ph) + 'M' + box.l + ' ' + f1(Y(0)) + 'H' + (box.l + pw) + '" stroke="' + INK + '" stroke-width="1.4" fill="none"/>');
    const every = (a, room) => { let k = 1; while (a.s * k / (a.b - a.a) * room < 38) k++; return k; };
    const ex = every(ax, pw);
    each(ax.a, ax.b, ax.s, (v, i) => { if (i % ex === 0) s.push('<text x="' + f1(X(v)) + '" y="' + (box.t + ph + 18) + '" text-anchor="middle" class="tick">' + PL.fixed(v, ax.dec) + '</text>'); });
    each(ay.a, ay.b, ay.s, v => s.push('<text x="' + (box.l - 8) + '" y="' + f1(Y(v) + 4.5) + '" text-anchor="end" class="tick">' + PL.fixed(v, ay.dec) + '</text>'));
    s.push('<text x="' + (box.l + pw / 2) + '" y="' + (h - 12) + '" text-anchor="middle" class="axis">' + PL.svg(o.xl) + '</text>');
    s.push('<text transform="translate(17 ' + (box.t + ph / 2) + ') rotate(-90)" text-anchor="middle" class="axis">' + PL.svg(o.yl) + '</text>');
    if (o.title) s.push('<text x="' + (box.l + pw / 2) + '" y="22" text-anchor="middle" class="title">' + PL.esc(o.title) + '</text>');
    const fit = PL.fitFor(o.pts, o.fit);
    if (fit) {
      let d = '';
      const N = o.fit === 'parabola' ? 60 : 1;
      for (let i = 0; i <= N; i++) { const x = ax.a + (ax.b - ax.a) * i / N, y = fit.A != null ? fit.A * x * x + fit.B * x + fit.C : fit.m * x + fit.b; d += (i ? 'L' : 'M') + f1(X(x)) + ' ' + f1(Math.max(-4000, Math.min(4000, Y(y)))); }
      s.push('<clipPath id="' + id + 'c"><rect x="' + box.l + '" y="' + box.t + '" width="' + pw + '" height="' + ph + '"/></clipPath>');
      s.push('<path d="' + d + '" clip-path="url(#' + id + 'c)" stroke="' + FIT + '" stroke-width="2" fill="none" stroke-linecap="round"/>');
    }
    o.pts.forEach((p, i) => s.push('<g class="pt" data-i="' + i + '"><circle cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="14" fill="transparent"/><circle class="mark" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="5" fill="' + POINT + '" stroke="#fff" stroke-width="2"/></g>'));
    const style = '<style>text{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;fill:' + SOFT + '}.tick{font-size:12.5px;font-variant-numeric:tabular-nums}.axis{font-size:14px;font-weight:600;fill:' + INK + '}.title{font-size:15px;font-weight:700;fill:' + INK + '}</style>';
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"' + (o.still ? '' : ' width="' + w + '" height="' + h + '"') + ' role="img" aria-label="' + PL.esc(o.label || '') + '">' + style + s.join('') + '</svg>', at: i => [X(o.pts[i][0]), Y(o.pts[i][1])], fit };
  };
  PL.fitFor = (pts, kind) => kind === 'line' ? PL.fitLine(pts) : kind === 'zero' ? PL.fitLine(pts, true) : kind === 'parabola' ? PL.fitParabola(pts) : null;
  PL.FITS = [['none', 'No line'], ['line', 'Straight line'], ['zero', 'Straight line through (0, 0)'], ['parabola', 'Curve (parabola)']];

  /* The numbers under a graph, as [name, value, unit in markup]. */
  PL.fitNumbers = (fit, kind, yu, xu, slopeUnit) => {
    if (!fit) return [];
    if (kind === 'parabola') return [['A', PL.sig(fit.A, 4), ''], ['B', PL.sig(fit.B, 4), ''], ['C', PL.sig(fit.C, 3), yu]];
    const rows = [['Slope', PL.sig(fit.m, 4), slopeUnit != null ? slopeUnit : PL.unitDiv(yu, xu)]];
    if (kind === 'line') rows.push(['Intercept', PL.sig(fit.b, 3), yu]);
    return rows;
  };
})();
