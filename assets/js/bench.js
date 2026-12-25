/* Physics Lab: the bench. Holds the stage (canvas), the instruments, the controls and the clock. */
(function () {
  'use strict';
  const PL = window.PL;
  const el = PL.el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(x => x != null && n.append(x));
    return n;
  };
  PL.speed = 1;   /* the tests run the clock faster */

  PL.Bench = class {
    constructor(host, lab, o) {
      this.lab = lab; this.o = o || {}; this.eq = PL.equipment(lab, this.o.station || 1);
      this.rnd = PL.rng(this.o.seed != null ? this.o.seed : (Math.random() * 4294967296) >>> 0);
      this.k = 1; this.W = 1000; this.H = 500; this.values = {}; this.last = {}; this.running = false; this.thumb = false; this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.canvas = el('canvas', { role: 'img', 'aria-label': lab.stage || lab.title });
      this.c = this.canvas.getContext('2d');
      this.stage = el('div', { class: 'stage' }, this.canvas);
      this.meters = el('div', { class: 'meters', role: 'group', 'aria-label': 'Instruments' });
      this.panel = el('div', { class: 'panel', role: 'group', 'aria-label': 'Controls' });
      this.live = el('div', { class: 'sr', 'aria-live': 'polite' });
      host.append(this.stage, this.meters, this.panel, this.live);
      this.sim = lab.sim(this);
      this.pointer();
      new ResizeObserver(() => this.resize()).observe(this.stage);
      this.frame = this.frame.bind(this);
    }

    /* ---- parts ---- */
    setPart(pid) {
      this.stop();
      const p = this.lab.parts.find(q => q.id === pid) || this.lab.parts[0];
      this.part = p; this.pid = p.id;
      const first = !this.values[p.id];
      if (first) { this.values[p.id] = {}; p.bench.controls.forEach(k => { if (k.type !== 'button') this.values[p.id][k.k] = k.def; }); }
      this.v = this.values[p.id];
      this.buildMeters(); this.buildPanel();
      if (this.sim.part) this.sim.part(p.id);
      this.resize(); this.draw();
    }
    buildMeters() {
      this.meters.textContent = ''; this.out = {};
      this.part.bench.meters.forEach(m => {
        const val = el('output', { class: 'meter-val' });
        const unit = m.u && m.u !== '\u00b0' ? el('span', { class: 'meter-unit', html: PL.html(m.u) }) : null;
        const box = el('div', { class: 'meter' + (m.wide ? ' wide' : '') }, el('span', { class: 'meter-name', html: PL.html(m.name) }), el('span', { class: 'meter-row' }, val, unit));
        this.out[m.k] = { m, val, box, unit }; this.meters.append(box);
        this.read(m.k, null);
      });
    }
    buildPanel() {
      this.panel.textContent = ''; this.ctl = {};
      const buttons = el('div', { class: 'ctl-buttons' }), grid = el('div', { class: 'ctl-grid' });
      this.part.bench.controls.forEach(k => {
        const id = 'c-' + this.pid + '-' + k.k;
        if (k.type === 'button') {
          const btn = el('button', { type: 'button', class: k.primary ? 'btn go' : 'btn', id, onclick: () => this.press(k.k) }, k.name);
          this.ctl[k.k] = { k, btn }; buttons.append(btn);
        } else if (k.type === 'toggle') {
          const box = el('input', { type: 'checkbox', id, onchange: () => { this.v[k.k] = box.checked; if (this.sim.change) this.sim.change(k.k, box.checked); this.draw(); } });
          box.checked = !!this.v[k.k];
          this.ctl[k.k] = { k, box }; buttons.append(el('label', { class: 'ctl-toggle', for: id }, box, k.name));
        } else if (k.type === 'choice') {
          const set = el('fieldset', { class: 'ctl ctl-choice' + (k.half ? ' half' : '') }, el('legend', { html: PL.html(k.name) }));
          const row = el('div', { class: 'seg' }); const radios = {};
          k.options.forEach(([v, name]) => {
            const r = el('input', { type: 'radio', name: id, id: id + '-' + v, value: v, onchange: () => this.set(k.k, v) });
            r.checked = this.v[k.k] === v; radios[v] = r;
            row.append(r, el('label', { for: id + '-' + v, html: PL.html(name) }));
          });
          set.append(row); this.ctl[k.k] = { k, radios }; grid.append(set);
        } else {
          const range = el('input', { type: 'range', id, min: k.min, max: k.max, step: k.step, oninput: () => this.set(k.k, +range.value, range) });
          const num = el('input', { type: 'text', inputmode: 'decimal', class: 'ctl-num', 'aria-label': PL.plain(k.name) + (k.u ? ', ' + k.u : ''), onchange: () => { const n = PL.num(num.value); this.set(k.k, n == null ? this.v[k.k] : n); }, onkeydown: e => { if (e.key === 'Enter') num.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); this.set(k.k, this.v[k.k] + (e.key === 'ArrowUp' ? 1 : -1) * k.step); } } });
          const step = d => el('button', { type: 'button', class: 'step', tabindex: '-1', 'aria-hidden': 'true', onclick: () => this.set(k.k, this.v[k.k] + d * k.step) }, d < 0 ? '\u2212' : '+');
          const box = el('div', { class: 'ctl' },
            el('div', { class: 'ctl-head' }, el('label', { for: id, html: PL.html(k.name) }), el('span', { class: 'ctl-value' }, num, k.u ? el('span', { class: 'ctl-unit', html: PL.html(k.u) }) : null)),
            el('div', { class: 'ctl-row' }, step(-1), range, step(1)));
          this.ctl[k.k] = { k, range, num, box }; grid.append(box);
          this.show(k.k);
        }
      });
      if (buttons.children.length) this.panel.append(buttons);
      if (grid.children.length) this.panel.append(grid);
    }
    show(key) {
      const c = this.ctl[key], v = this.v[key];
      if (!c || !c.range) return;
      c.range.value = v; c.num.value = v.toFixed(c.k.dec || 0);
      c.range.style.setProperty('--at', ((v - c.k.min) / (c.k.max - c.k.min) * 100) + '%');
    }
    set(key, val) {
      const c = this.ctl[key]; if (!c) return;
      if (c.range) {
        const k = c.k; val = Math.max(k.min, Math.min(k.max, Math.round((val - k.min) / k.step) * k.step + k.min)); val = +val.toFixed(6);
      } else if (c.radios) Object.keys(c.radios).forEach(r => { c.radios[r].checked = r === String(val); });
      else if (c.box && c.box.type === 'checkbox') c.box.checked = !!val;
      const changed = this.v[key] !== val; this.v[key] = val; this.show(key);
      if (changed) { if (this.sim.change) this.sim.change(key, val); if (!this.running) this.draw(); }
    }
    press(key) {
      const c = this.ctl[key]; if (!c || (c.btn && c.btn.disabled)) return;
      this.sim.press(key);
    }
    button(key, name, off) {
      const c = this.ctl[key]; if (!c || !c.btn) return;
      if (name != null && c.btn.textContent !== name) c.btn.textContent = name;
      if (off != null) c.btn.disabled = !!off;
    }
    hide(key, on) { const c = this.ctl[key], n = c && (c.radios ? Object.values(c.radios)[0].closest('.ctl') : c.box && c.box.closest ? c.box.closest('.ctl,.ctl-toggle') : c.btn); if (n) n.hidden = !!on; }

    /* ---- instruments ---- */
    read(key, v, text) {
      const o = this.out && this.out[key]; if (!o) return;
      this.last[key] = v;
      let s = text != null ? text : v == null ? (o.m.idle != null ? o.m.idle : (0).toFixed(o.m.dec || 0).replace(/\d/g, '-')) : typeof v === 'string' ? v : PL.fixed(v, o.m.dec || 0);
      if (o.m.u === '\u00b0' && typeof v === 'number') s += '\u00b0';
      if (o.val.textContent !== s) o.val.textContent = s;
      o.box.classList.toggle('idle', v == null && text == null);
      if (o.unit) o.unit.hidden = !/[\d-]/.test(s);
    }
    say(s) { this.live.textContent = s; }
    /* One run = the bench was set and left alone for a moment. Dragging a slider is not a hundred runs. */
    logRun() { if (!this.o.onRun) return; const pid = this.pid; clearTimeout(this.lr); this.lr = setTimeout(() => this.o.onRun(pid), 350); }

    /* ---- clock ---- */
    run() { if (this.thumb) return; if (!this.running) { this.running = true; this.t0 = null; requestAnimationFrame(this.frame); } }
    stop() { this.running = false; }
    frame(ts) {
      if (!this.running) return;
      if (this.t0 == null) this.t0 = ts;
      let dt = Math.min(.05, (ts - this.t0) / 1000) * PL.speed; this.t0 = ts;
      let going = true;
      while (dt > 1e-9 && going) { const h = Math.min(dt, 1 / 60); going = this.sim.update(h) !== false; dt -= h; }
      this.draw();
      if (going) requestAnimationFrame(this.frame); else { this.running = false; this.draw(); }
    }

    /* ---- stage ---- */
    resize() {
      const w = this.stage.clientWidth; if (!w) return;
      const dpr = Math.min(2.5, window.devicePixelRatio || 1), h = w * this.H / this.W;
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
      this.k = w / this.W; this.px = pw / this.W; if (this.part) this.draw();
    }
    draw() {
      const c = this.c; if (!this.px || !this.part) return;
      c.setTransform(this.px, 0, 0, this.px, 0, 0); c.clearRect(0, 0, this.W, this.H);
      c.save(); this.sim.draw(c); c.restore();
    }
    pointer() {
      let held = null;
      const at = e => { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; };
      const find = (x, y, touch) => {
        let best = null, d = Infinity;
        for (const h of (this.sim.handles ? this.sim.handles() : [])) {
          const q = h.box ? (x >= h.box[0] && x <= h.box[2] && y >= h.box[1] && y <= h.box[3] ? 0 : Infinity) : Math.hypot(x - h.x, y - h.y) - (h.r || 22) - (touch ? 14 : 0);
          if (q <= 0 && q < d) { d = q; best = h; }
        }
        return best;
      };
      this.canvas.addEventListener('pointerdown', e => {
        const [x, y] = at(e), h = find(x, y, e.pointerType === 'touch'); if (!h) return;
        e.preventDefault(); held = h; try { this.canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine without */ }
        this.canvas.style.cursor = 'grabbing'; if (h.down) h.down(x, y); h.move(x, y);
      });
      this.canvas.addEventListener('pointermove', e => {
        const [x, y] = at(e);
        if (held) { held.move(x, y); return; }
        const h = find(x, y, false); this.canvas.style.cursor = h ? (h.cursor || 'grab') : '';
      });
      const up = e => { if (!held) return; const h = held; held = null; this.canvas.style.cursor = ''; if (h.up) h.up(...at(e)); };
      this.canvas.addEventListener('pointerup', up); this.canvas.addEventListener('pointercancel', up);
      this.canvas.addEventListener('touchstart', e => { const t = e.touches[0], r = this.canvas.getBoundingClientRect(); if (find((t.clientX - r.left) * this.W / r.width, (t.clientY - r.top) * this.H / r.height, true)) e.preventDefault(); }, { passive: false });
    }
  };

  /* A still picture of a lab's apparatus for the front page: crop = [x, y, w] of the stage (always 2:1). */
  PL.thumbnail = (canvas, lab) => {
    const crop = lab.thumb || [0, 0, 1000], w = Math.max(canvas.clientWidth, canvas.clientHeight * 2), dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(w / 2 * dpr);
    const part = lab.parts.find(p => p.id === lab.thumbPart) || lab.parts[0], pid = part.id, vals = {};
    part.bench.controls.forEach(k => { if (k.type !== 'button') vals[k.k] = k.def; });
    const b = { thumb: true, k: w / crop[2], v: Object.assign(vals, lab.thumbValues || {}), eq: PL.equipment(lab, 1), pid, part, rnd: null, last: {}, W: 1000, H: 500,
      read() {}, say() {}, run() {}, stop() {}, draw() {}, button() {}, set(k, v) { b.v[k] = v; }, hide() {}, logRun() {} };
    const sim = lab.sim(b); if (sim.part) sim.part(pid); if (sim.pose) sim.pose();
    const c = canvas.getContext('2d'), s = canvas.width / crop[2];
    c.setTransform(s, 0, 0, s, -crop[0] * s, -crop[1] * s); sim.draw(c);
  };
})();
