/* Physics Lab: the notebook. Instructions, data tables, graphs, questions, checks and the report. */
(function () {
  'use strict';
  const PL = window.PL, el = PL.el, H = PL.html;
  const has = v => v != null && String(v).trim() !== '';
  const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const REDO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2v5.2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="8" cy="12.2" r="1.6" fill="currentColor"/></svg>';
  const head = col => H(col.h) + (col.u ? ' <span class="u">(' + H(col.u) + ')</span>' : '');
  const name = PL.colName, live = PL.open;
  const DO = { given: 'set', read: 'measure', calc: 'calculate' };

  PL.Notebook = class {
    constructor(host, lab, o) {
      this.host = host; this.lab = lab; this.o = o; this.work = o.work; this.student = o.student;
      this.pages = {}; this.graphs = {};
      this.ids = ['overview', ...lab.parts.map(p => p.id), 'conclusion', 'report'];
      this.names = { overview: 'Overview', conclusion: 'Conclusion', report: 'Report' };
      lab.parts.forEach(p => { this.names[p.id] = 'Part ' + p.id; });
      this.build();
    }
    get c() { return PL.context(this.lab, this.work); }
    touched() {
      const now = Date.now(); if (!this.work.first) this.work.first = now; this.work.last = now;
      this.o.save(); this.marks();
    }

    /* ---- frame ---- */
    build() {
      this.tabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Lab sections' });
      this.tab = {};
      this.ids.forEach(id => {
        const t = el('button', { type: 'button', role: 'tab', id: 'tab-' + id, 'aria-controls': 'page-' + id, onclick: () => this.go(id), onkeydown: e => {
          const i = this.ids.indexOf(id), j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
          if (j >= 0 && j < this.ids.length) { e.preventDefault(); this.go(this.ids[j]); this.tab[this.ids[j]].focus(); }
        } }, el('span', { class: 'mark', 'aria-hidden': 'true' }), this.names[id]);
        this.tab[id] = t; this.tabs.append(t);
      });
      this.body = el('div', { class: 'pages' });
      this.host.append(this.tabs, this.body);
      this.ids.forEach(id => {
        const pg = el('section', { class: 'page', id: 'page-' + id, role: 'tabpanel', 'aria-labelledby': 'tab-' + id, hidden: true });
        this.pages[id] = pg; this.body.append(pg);
      });
      this.body.append(el('footer', { class: 'owner no-print' }, el('a', { class: 'front-link', href: 'https://wadirunlab.github.io/', 'aria-label': 'Front page of WadiRunLab' }, el('img', { src: '../assets/logo.svg', alt: '', width: 48, height: 48 })), el('span', { text: PL.owner })));
      this.overview(this.pages.overview);
      this.lab.parts.forEach(p => this.part(this.pages[p.id], p));
      this.conclusion(this.pages.conclusion);
      this.marks();
    }
    go(id, quiet) {
      if (!this.pages[id]) id = 'overview';
      if (id === 'report') this.report();
      this.at = id;
      this.ids.forEach(k => { const on = k === id; this.pages[k].hidden = !on; this.tab[k].setAttribute('aria-selected', on); this.tab[k].tabIndex = on ? 0 : -1; });
      this.body.scrollTop = 0; if (!quiet) window.scrollTo(0, 0);
      const t = this.tab[id]; if (t.scrollIntoView && this.tabs.scrollWidth > this.tabs.clientWidth) this.tabs.scrollLeft = t.offsetLeft - 40;
      Object.values(this.graphs).forEach(g => { if (g.page === id) g.draw(); });
      this.o.onPage(id);
    }
    marks() {
      this.ids.forEach(id => {
        let d = 0, t = 0;
        if (id === 'overview') { t = 1; d = has(this.student.name) ? 1 : 0; }
        else if (id === 'conclusion') [d, t] = PL.progressQuestions(this.lab.conclusion, this.work);
        else if (id === 'report') return;
        else [d, t] = PL.progress(this.lab, this.work, id);
        const m = this.tab[id].firstChild, full = d === t;
        m.className = 'mark ' + (full ? 'full' : d ? 'some' : 'none'); m.innerHTML = full ? TICK : '';
        m.style.setProperty('--part', Math.round(d / t * 100) + '%');
        this.tab[id].title = id === 'overview' ? '' : d + ' of ' + t + ' filled in';
      });
    }
    next(id) {
      const n = this.ids[this.ids.indexOf(id) + 1];
      const label = n === 'conclusion' ? 'Write the conclusion' : n === 'report' ? 'Go to the report' : (id === 'overview' ? 'Start Part ' : 'Go to Part ') + n;
      return el('div', { class: 'next' }, el('button', { type: 'button', class: 'btn solid', onclick: () => this.go(n) }, label));
    }

    /* ---- overview ---- */
    overview(pg) {
      const L = this.lab, s = this.student;
      const field = (k, label, ph, extra) => el('label', { class: 'field ' + (extra || '') }, el('span', { text: label }), el('input', { type: 'text', value: s[k], placeholder: ph || null, autocomplete: k === 'name' ? 'name' : 'off', oninput: e => { s[k] = e.target.value; PL.store.set('student', s); this.marks(); } }));
      const st = el('select', { onchange: () => this.o.station(+st.value, st) }, Array.from({ length: PL.STATIONS }, (_, i) => el('option', { value: i + 1, text: String(i + 1) })));
      st.value = this.work.station; this.stationSelect = st;
      pg.append(
        el('h1', { text: L.title }),
        el('p', { class: 'goal', html: L.goal }),
        el('form', { class: 'checkin', onsubmit: e => e.preventDefault() },
          el('h2', { text: 'Your details' }),
          el('div', { class: 'fields' },
            field('name', 'Name'), field('course', 'Class or section'), field('partners', 'Lab partners', 'optional'),
            el('label', { class: 'field station' }, el('span', { text: 'Station number' }), st)),
          el('p', { class: 'note', text: 'Each station has slightly different equipment, so your numbers will not match another station\u2019s. Partners who work together should pick the same number.' })),
        el('h2', { text: 'What you need to know' }), el('div', { class: 'prose', html: L.background }),
        el('h2', { text: 'On the bench' }), el('ul', { class: 'kit' }, L.equipmentList.map(x => el('li', { html: x }))),
        el('p', { class: 'note', html: 'Use <i class="v">g</i> = 9.80 m/s<sup>2</sup>. Your work is saved in this browser as you type, so you can stop after Part A and come back later on the same computer.' }),
        this.next('overview'));
    }

    /* ---- a part ---- */
    part(pg, p) {
      pg.append(el('h1', { html: '<span class="pn">Part ' + p.id + '</span>' + PL.esc(p.name) }));
      if (p.intro) pg.append(el('p', { class: 'goal', html: p.intro }));
      pg.append(el('h2', { text: 'Procedure' }), el('ol', { class: 'steps' }, p.steps.map(s => el('li', { html: s }))));
      pg.append(el('h2', { text: 'Data' }), el('p', { class: 'note under', text: 'Copy readings exactly as the instrument shows them. Write calculated values and answers with at least three significant figures.' }));
      if (p.setup && p.setup.some(f => !f.late)) pg.append(this.setup(p, p.setup.filter(f => !f.late)));
      pg.append(this.table(p));
      if (p.graphs && p.graphs.length) {
        pg.append(el('h2', { text: p.graphs.length > 1 ? 'Graphs' : 'Graph' }));
        p.graphs.forEach(g => { const card = new Graph(this, p, g); this.graphs[g.id] = card; pg.append(card.node); });
      }
      if (p.late) pg.append(el('h2', { text: p.late.title }), el('p', { html: p.late.hint }), this.setup(p, p.setup.filter(f => f.late)));
      if (p.questions && p.questions.length) pg.append(el('h2', { text: 'Analysis' }), ...p.questions.map((q, i) => this.question(q, i + 1)));
      pg.append(this.next(p.id));
    }
    setup(p, list) {
      const wrap = el('div', { class: 'setup' }), msg = el('p', { class: 'msg', 'aria-live': 'polite' });
      list.forEach(f => {
        const inp = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: (this.work.setup[p.id] || {})[f.k] || '', 'data-setup': p.id + '.' + f.k,
          oninput: () => { (this.work.setup[p.id] = this.work.setup[p.id] || {})[f.k] = inp.value; row.className = 'setup-row'; msg.textContent = ''; this.touched(); this.redraw(p.id); },
          onblur: () => { const s = PL.checkSetup(this.c, p.id, f); row.className = 'setup-row' + (s === 'ok' ? ' ok' : s === 'off' || s === 'bad' ? ' off' : ''); msg.innerHTML = s === 'off' || s === 'bad' ? (f.hint || 'Look at that value again.') : ''; } });
        const row = el('label', { class: 'setup-row' }, el('span', { class: 'setup-name', html: H(f.name) }), inp, f.u ? el('span', { class: 'unit', html: H(f.u) }) : null);
        wrap.append(row);
      });
      wrap.append(msg); return wrap;
    }
    table(p) {
      const t = p.table, wrap = el('div', { class: 'data' }), blocks = [...new Set(t.cols.map(k => k.block || 1))];
      const store = i => { const a = this.work.cells[p.id] = this.work.cells[p.id] || []; return a[i] = a[i] || {}; };
      const cells = {}, rows = t.rows.map((_, i) => PL.rawRow(t, i, this.c.eq));
      const msg = el('div', { class: 'msg', 'aria-live': 'polite' });
      const clear = n => { n.classList.remove('ok', 'off'); };
      const write = (i, col, v) => { store(i)[col.k] = v; clear(cells[i + col.k].parentNode); };
      blocks.forEach((bk, bi) => {
        const cols = t.cols.filter(k => (k.block || 1) === bk || (bi && k.pin));
        const typed = cols.filter(k => k.kind !== 'given');
        const tb = el('table', { class: 'grid' }, bi === 0 ? el('caption', { text: t.caption }) : el('caption', { class: 'more', text: t.more || 'Calculations' }));
        tb.append(el('thead', {}, el('tr', {}, cols.map(k => el('th', { scope: 'col', class: k.kind, html: head(k) + '<span class="do">' + (k.do || DO[k.kind]) + '</span>' })))));
        const body = el('tbody');
        rows.forEach((r, i) => {
          const tr = el('tr');
          cols.forEach((k, ci) => {
            if (k.kind === 'given' || r[k.k] != null) { tr.append(el(ci === 0 ? 'th' : 'td', { class: 'given', scope: ci === 0 ? 'row' : null, html: r[k.k] == null ? '' : typeof r[k.k] === 'string' ? H(r[k.k]) : PL.fixed(r[k.k], k.dec || 0) })); return; }
            if (!live(k, r)) { tr.append(el('td', { class: 'none' })); return; }
            const inp = el('input', { type: 'text', inputmode: k.neg ? 'text' : 'decimal', autocomplete: 'off', spellcheck: 'false', value: (((this.work.cells[p.id] || [])[i]) || {})[k.k] || '', 'data-cell': p.id + '.' + i + '.' + k.k, 'aria-label': name(k) + ', row ' + (i + 1),
              oninput: () => { write(i, k, inp.value); this.touched(); this.redraw(p.id); },
              onkeydown: e => {
                const d = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
                let j = i + d; while (j >= 0 && j < rows.length && !cells[j + k.k]) j += d;
                if (cells[j + k.k]) { e.preventDefault(); cells[j + k.k].focus(); cells[j + k.k].select(); }
              },
              onpaste: e => {
                const s = (e.clipboardData || { getData: () => '' }).getData('text'); if (!/[\t\n\r]/.test(s.trim())) return;
                e.preventDefault(); const at = typed.indexOf(k);
                s.trim().split(/\r?\n/).forEach((line, a) => line.split('\t').forEach((v, b) => { const q = typed[at + b], n = q && cells[(i + a) + q.k]; if (n) { n.value = v.trim(); write(i + a, q, n.value); } }));
                this.touched(); this.redraw(p.id);
              } });
            cells[i + k.k] = inp;
            tr.append(el('td', { class: k.kind }, inp, el('span', { class: 'flag', 'aria-hidden': 'true' })));
          });
          body.append(tr);
        });
        tb.append(body); wrap.append(el('div', { class: 'scroll' }, tb));
      });
      const check = () => {
        const c = this.c, bad = { read: [], calc: [], bad: [] }; let filled = 0, total = 0, waiting = 0;
        rows.forEach((r, i) => t.cols.forEach(k => {
          if (!live(k, r)) return; total++;
          const s = PL.checkCell(c, p.id, i, k), td = cells[i + k.k].parentNode; clear(td);
          if (s !== 'empty') filled++; if (s === 'wait') waiting++;
          if (s === 'ok') td.classList.add('ok');
          td.lastChild.innerHTML = s === 'ok' ? TICK : s === 'off' || s === 'bad' ? REDO : '';
          if (s === 'off' || s === 'bad') { td.classList.add('off'); bad[s === 'bad' ? 'bad' : k.kind].push([i, k]); }
        }));
        const list = a => { const by = {}; a.forEach(([i, k]) => { (by[k.k] = by[k.k] || { k, r: [] }).r.push(i + 1); }); return Object.values(by).map(q => H(q.k.h) + ' in row' + (q.r.length > 1 ? 's ' : ' ') + q.r.join(', ')).join('; '); };
        msg.textContent = '';
        const say = (cls, html) => msg.append(el('p', { class: cls, html }));
        if (!filled) return say('', 'The table is empty. Take some readings first.');
        if (bad.bad.length) say('off', '<b>Not a number:</b> ' + list(bad.bad) + '.');
        if (bad.read.length) say('off', '<b>Measure again:</b> ' + list(bad.read) + '. ' + (t.again || 'Check that the settings on the bench match the row.'));
        if (bad.calc.length) say('off', '<b>Calculate again:</b> ' + list(bad.calc) + '.');
        const n = bad.read.length + bad.calc.length + bad.bad.length;
        if (!n) say('ok', filled === total ? 'Everything in the table agrees with your measurements.' : 'So far so good. ' + (total - filled) + ' cell' + (total - filled > 1 ? 's are' : ' is') + ' still empty.');
        this.work.marks['T' + p.id] = { ok: filled - n - waiting, of: total }; this.o.save();
      };
      wrap.append(el('div', { class: 'row-actions' }, el('button', { type: 'button', class: 'btn', onclick: check, 'data-check': 'T' + p.id }, 'Check my table'), el('button', { type: 'button', class: 'btn quiet', onclick: () => this.csv(p) }, 'Download for Excel')), msg);
      this.cells = this.cells || {}; this.cells[p.id] = cells;
      return wrap;
    }
    csv(p) {
      const q = s => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s, c = this.c;
      const lines = [p.table.cols.map(k => q(name(k))).join(',')];
      p.table.rows.forEach((_, _i) => { const r = c.row(p.id, _i), raw = (this.work.cells[p.id] || [])[_i] || {}; lines.push(p.table.cols.map(k => q(!PL.open(k, PL.rawRow(p.table, _i, c.eq)) ? (r[k.k] == null ? '' : typeof r[k.k] === 'string' ? PL.plain(r[k.k]) : r[k.k].toFixed(k.dec || 0)) : String(raw[k.k] || ''))).join(',')); });
      PL.download('Lab ' + this.lab.n + ' Part ' + p.id + ' data.csv', '\ufeff' + lines.join('\r\n'), 'text/csv');
    }
    redraw(pid) { Object.values(this.graphs).forEach(g => { if (g.p.id === pid) g.draw(); }); }

    /* ---- questions ---- */
    question(q, n) {
      const W = this.work, box = el('div', { class: 'q', id: 'q-' + q.id }), msg = el('p', { class: 'msg', 'aria-live': 'polite' });
      const set = (k, v) => { W.ans[k] = v; delete W.marks[q.id]; box.classList.remove('ok', 'off'); msg.textContent = ''; this.touched(); };
      const mark = (ok, html) => { const m = W.marks[q.id] || { tries: 0 }; m.tries++; m.ok = ok; W.marks[q.id] = m; box.classList.remove('ok', 'off'); box.classList.add(ok ? 'ok' : 'off'); msg.innerHTML = html; this.o.save(); };
      const input = (k, label, unit) => el('span', { class: 'num' }, el('input', { type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', value: W.ans[k] || '', 'data-ans': k, 'aria-label': label, oninput: e => set(k, e.target.value), onkeydown: e => { if (e.key === 'Enter') box.querySelector('[data-check]').click(); } }), unit ? el('span', { class: 'unit', html: H(unit) }) : null);
      box.append(el('p', { class: 'ask', html: '<b class="qn">' + n + '</b>' + q.q }));
      const plainWait = 'This answer comes from your own data. Fill in the table first.';
      if (q.kind === 'num') {
        box.append(el('div', { class: 'answer' }, input(q.id, 'Answer to question ' + n, q.u), el('button', { type: 'button', class: 'btn', 'data-check': q.id, onclick: () => {
          const s = PL.checkNumber(this.c, q, W.ans[q.id]);
          if (s === 'empty') { msg.textContent = 'Type your answer first.'; return; }
          if (s === 'wait') { msg.textContent = q.wait || plainWait; return; }
          if (s === 'bad') { mark(false, 'That is not a number.'); return; }
          mark(s === 'ok', s === 'ok' ? 'Yes, this agrees with your data.' : q.hint);
        } }, 'Check')));
      } else if (q.kind === 'choice') {
        const set2 = el('div', { class: 'choices', role: 'radiogroup', 'aria-label': 'Question ' + n });
        q.options.forEach((o, i) => { const r = el('input', { type: 'radio', name: 'q-' + this.lab.id + q.id, value: i, 'data-ans': q.id + '=' + i, onchange: () => set(q.id, String(i)) }); r.checked = W.ans[q.id] === String(i); set2.append(el('label', {}, r, el('span', { html: o }))); });
        box.append(set2, el('div', { class: 'answer' }, el('button', { type: 'button', class: 'btn', 'data-check': q.id, onclick: () => {
          if (!has(W.ans[q.id])) { msg.textContent = 'Choose an answer first.'; return; }
          const want = typeof q.answer === 'function' ? q.answer(this.c) : q.answer, ok = +W.ans[q.id] === want; mark(ok, ok ? 'Correct. ' + q.why : q.hint);
        } }, 'Check')));
      } else if (q.kind === 'predict') {
        const row = (k, label, u) => el('div', { class: 'pred' }, el('span', { html: label }), input(q.id + '.' + k, PL.plain(label) + ', question ' + n, u));
        box.append(el('div', { class: 'preds' }, row('p', 'My prediction', q.u), row('m', 'Measured on the bench', q.u), row('d', 'Percent difference', '%')), el('div', { class: 'answer' }, el('button', { type: 'button', class: 'btn', 'data-check': q.id, onclick: () => {
          const c = this.c, p = PL.num(W.ans[q.id + '.p']), m = PL.num(W.ans[q.id + '.m']), d = PL.num(W.ans[q.id + '.d']);
          if (p == null) { msg.textContent = 'Write your prediction first, before you test it.'; return; }
          const s = PL.checkNumber(c, q, W.ans[q.id + '.p']);
          if (s === 'wait') { msg.textContent = plainWait; return; }
          if (s === 'off') return mark(false, q.hint);
          if (m == null) { msg.textContent = 'Good prediction. Now test it on the bench and write what you measure.'; return; }
          if (!PL.checkTest(c, q, m)) return mark(false, q.again || 'That reading does not fit these settings. Check the bench and measure again.');
          if (d == null) { msg.textContent = 'Now find the percent difference: |measured \u2212 predicted| \u00f7 measured \u00d7 100.'; return; }
          const pd = PL.percentDiff(p, m);
          if (!PL.checkDiff({ p: W.ans[q.id + '.p'], m: W.ans[q.id + '.m'], d: W.ans[q.id + '.d'] })) return mark(false, 'Check the percent difference: |measured \u2212 predicted| \u00f7 measured \u00d7 100.');
          mark(true, pd < 5 ? 'Your model predicted the result to within ' + PL.sig(Math.max(pd, .1), 2) + '%.' : 'All three numbers are consistent.');
        } }, 'Check')));
      } else {
        const ta = el('textarea', { rows: q.rows || 3, 'data-ans': q.id, 'aria-label': 'Answer to question ' + n, oninput: () => { set(q.id, ta.value); grow(); } });
        const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 2, 0) + 'px'; };
        ta.value = W.ans[q.id] || ''; box.append(ta); if (has(ta.value)) requestAnimationFrame(grow);
      }
      box.append(msg);
      const m = W.marks[q.id]; if (m && m.ok) box.classList.add('ok');
      return box;
    }
    conclusion(pg) {
      pg.append(el('h1', { text: 'Conclusion' }), el('p', { class: 'goal', text: 'Write in full sentences and use your own numbers, with units.' }), ...this.lab.conclusion.map((q, i) => this.question(q, i + 1)), this.next('conclusion'));
    }

    /* ---- report ---- */
    report() {
      const pg = this.pages.report; pg.textContent = '';
      const L = this.lab, W = this.work, todo = [];
      if (!has(this.student.name)) todo.push(['overview', 'Your name is missing']);
      L.parts.forEach(p => { const [d, t] = PL.progress(L, W, p.id); if (d < t) todo.push([p.id, 'Part ' + p.id + ': ' + (t - d) + ' of ' + t + ' entries still empty']);
        (p.graphs || []).forEach((g, i) => { const s = W.graphs[g.id]; if (s && s.x && s.y && !has(s.title)) todo.push([p.id, 'Part ' + p.id + ': ' + (p.graphs.length > 1 ? 'graph ' + (i + 1) : 'the graph') + ' has no title']); }); });
      const [cd, ct] = PL.progressQuestions(L.conclusion, W); if (cd < ct) todo.push(['conclusion', 'Conclusion: ' + (ct - cd) + ' of ' + ct + ' answers still empty']);
      const print = () => { const t = document.title; document.title = 'Lab ' + L.n + ' ' + L.title.replace(/[^\w ]+/g, '') + (this.student.name ? ' - ' + this.student.name : ''); window.print(); setTimeout(() => { document.title = t; }, 800); };
      pg.append(el('div', { class: 'no-print' }, el('h1', { text: 'Lab report' }),
        todo.length ? el('div', { class: 'todo' }, el('p', {}, 'Before you hand it in:'), el('ul', {}, todo.map(([id, s]) => el('li', {}, el('button', { type: 'button', class: 'link', onclick: () => this.go(id) }, s))))) : el('p', { class: 'goal', text: 'Everything is filled in. Save the report and hand it in.' }),
        el('div', { class: 'row-actions' }, el('button', { type: 'button', class: 'btn solid', onclick: print }, 'Save report as PDF')),
        el('p', { class: 'note', text: 'In the print window, choose \u201cSave as PDF\u201d. On an iPad or iPhone, tap the share button there and choose \u201cSave to Files\u201d. Then upload the file where your instructor asks for it.' })));
      pg.append(PL.reportSheet(L, W, this.student));
    }
  };

  /* ---------- one graph: choose the axes, add the line ---------- */
  class Graph {
    constructor(nb, p, g) {
      this.nb = nb; this.p = p; this.g = g; this.page = p.id;
      const s = this.s = nb.work.graphs[g.id] = nb.work.graphs[g.id] || { x: '', y: '', fit: 'none', title: '' };
      const cols = p.table.cols.filter(k => !k.label), up = () => { nb.touched(); this.draw(); };
      const pick = (key, label) => { const sel = el('select', { 'data-graph': g.id + '.' + key, onchange: () => { s[key] = sel.value; up(); } }, el('option', { value: '', text: 'Choose\u2026' }), cols.map(k => el('option', { value: k.k, text: name(k) }))); sel.value = s[key] || ''; return el('label', { class: 'field' }, el('span', { text: label }), sel); };
      const fit = el('select', { 'data-graph': g.id + '.fit', onchange: () => { s.fit = fit.value; up(); } }, PL.FITS.map(([v, t]) => el('option', { value: v, text: t }))); fit.value = s.fit;
      const title = el('input', { type: 'text', value: s.title, 'data-graph': g.id + '.title', autocomplete: 'off', oninput: () => { s.title = title.value; nb.touched(); } });
      this.paper = el('div', { class: 'paper' }); this.tip = el('div', { class: 'tip', hidden: true }); this.out = el('dl', { class: 'fit' });
      this.save = el('button', { type: 'button', class: 'btn quiet', onclick: () => this.image() }, 'Save graph as image');
      this.node = el('div', { class: 'graph' }, el('p', { class: 'hint', html: g.hint }),
        el('div', { class: 'fields' }, pick('y', 'Vertical axis'), pick('x', 'Horizontal axis'), el('label', { class: 'field' }, el('span', { text: 'Line of best fit' }), fit), el('label', { class: 'field' }, el('span', { text: 'Graph title' }), title)),
        el('div', { class: 'paper-wrap' }, this.paper, this.tip), this.out, el('div', { class: 'row-actions' }, this.save));
      this.paper.tabIndex = -1;
      this.paper.addEventListener('pointermove', e => this.hover(e)); this.paper.addEventListener('pointerleave', () => this.show(-1));
      this.paper.addEventListener('keydown', e => { if (!this.pts || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault(); const n = this.pts.length; this.show(((this.i == null || this.i < 0 ? (e.key === 'ArrowRight' ? -1 : 0) : this.i) + (e.key === 'ArrowRight' ? 1 : -1) + n) % n); });
      this.paper.addEventListener('blur', () => this.show(-1));
      let t = 0; new ResizeObserver(() => { const w = this.paper.clientWidth; if (w && w !== t) { t = w; this.draw(); } }).observe(this.paper);
    }
    col(k) { return this.p.table.cols.find(c => c.k === k); }
    data() {
      const { x, y } = this.s; if (!x || !y) return [];
      return this.nb.c.pts(this.p.id, x, y).sort((a, b) => a[0] - b[0]);
    }
    draw() {
      const s = this.s, w = this.paper.clientWidth; if (!w) return;
      this.out.textContent = ''; this.show(-1); this.pts = null; this.save.hidden = true; this.paper.classList.add('empty'); this.paper.tabIndex = -1;
      const blank = t => { this.paper.textContent = ''; this.paper.append(el('p', { text: t })); };
      if (!s.x || !s.y) return blank('Choose what goes on each axis.');
      const pts = this.data(); if (pts.length < 2) return blank('Fill in at least two rows of the table to see points here.');
      const cx = this.col(s.x), cy = this.col(s.y), h = Math.round(Math.max(270, Math.min(420, w * .68)));
      this.g_ = PL.graphSVG({ pts, xl: this.label(cx), yl: this.label(cy), fit: s.fit, w, h, id: 'gr' + this.g.id, label: (cy.p || PL.plain(cy.h)) + ' against ' + (cx.p || PL.plain(cx.h)) + ', ' + pts.length + ' points' });
      this.pts = pts; this.paper.classList.remove('empty'); this.paper.innerHTML = this.g_.svg; this.paper.tabIndex = 0; this.save.hidden = false;
      const asked = s.x === this.g.x && s.y === this.g.y;
      PL.fitNumbers(this.g_.fit, s.fit, cy.u || '', cx.u || '', asked ? this.g.slopeUnit : null).forEach(([n, v, u]) => this.out.append(el('div', {}, el('dt', { text: n }), el('dd', { html: PL.esc(v) + (u ? ' <span class="unit">' + H(u) + '</span>' : '') }))));
      if (s.fit === 'parabola' && this.g_.fit) this.out.append(el('p', { class: 'note', html: 'y = A<i class="v">x</i><sup>2</sup> + B<i class="v">x</i> + C' }));
      if (!asked) this.out.append(el('p', { class: 'note', html: 'The instructions ask for ' + H(this.col(this.g.y).h) + ' on the vertical axis and ' + H(this.col(this.g.x).h) + ' on the horizontal axis.' }));
    }
    label(c) { return c.h + (c.u ? ' (' + c.u + ')' : ''); }
    hover(e) {
      if (!this.pts) return; const r = this.paper.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = -1, d = 26; this.pts.forEach((_, i) => { const [a, b] = this.g_.at(i), q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = i; } }); this.show(best);
    }
    show(i) {
      if (i === this.i) return; this.i = i; this.paper.querySelectorAll('.mark').forEach((n, j) => n.setAttribute('r', j === i ? 7 : 5));
      if (i < 0 || !this.pts) { this.tip.hidden = true; return; }
      const [x, y] = this.g_.at(i), p = this.pts[i], cx = this.col(this.s.x), cy = this.col(this.s.y), unit = c => PL.unit(c.u);
      this.tip.innerHTML = '<b>' + PL.esc(PL.sig(p[1], 4)) + unit(cy) + '</b> <span>' + H(cy.h) + '</span><br><b>' + PL.esc(PL.sig(p[0], 4)) + unit(cx) + '</b> <span>' + H(cx.h) + '</span><br><span>row ' + (p[2] + 1) + '</span>';
      this.tip.hidden = false; const w = this.tip.offsetWidth, W = this.paper.clientWidth;
      this.tip.style.left = Math.max(4, Math.min(W - w - 4, x - w / 2)) + 'px'; this.tip.style.top = (y > 110 ? y - this.tip.offsetHeight - 14 : y + 16) + 'px';
    }
    image() {
      const s = this.s, r = PL.graphSVG({ pts: this.pts, xl: this.label(this.col(s.x)), yl: this.label(this.col(s.y)), fit: s.fit, w: 760, h: 500, title: s.title, id: 'im' });
      const img = new Image(); img.onload = () => { const c = el('canvas', { width: 1520, height: 1000 }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1520, 1000); x.drawImage(img, 0, 0, 1520, 1000); c.toBlob(b => PL.download('Lab ' + this.nb.lab.n + ' graph ' + this.g.id + '.png', b)); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.svg);
    }
  }

  PL.download = (file, data, type) => {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: (type || 'text/plain') + ';charset=utf-8' }));
    const a = el('a', { href: url, download: file }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
})();
