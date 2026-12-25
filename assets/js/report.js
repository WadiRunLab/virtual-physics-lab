/* Physics Lab: the printed report, and the code that starts a lab page. */
(function () {
  'use strict';
  const PL = window.PL, el = PL.el, H = PL.html;
  const has = v => v != null && String(v).trim() !== '';
  /* what the student typed, followed by its unit, unless they typed one themselves */
  const typed = (raw, u) => {
    if (!has(raw)) return '\u2013' + PL.unit(u);
    const s = String(raw).trim(), rest = s.replace(/[\d.,\s]+(e[-+]?\d+|[x\u00d7*]\s*10\s*\^?[-+\u2212(]*\d+\)?)?/i, '');
    return PL.esc(s).replace(/^-(?=[.\d])/, '\u2212') + (/[a-z%\u00b0\u00b5\u03bc\u03a9\u2126]/i.test(rest) ? '' : PL.unit(u));
  };
  const when = t => new Date(t).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  PL.reportSheet = (lab, work, student) => {
    const c = PL.context(lab, work), sheet = el('article', { class: 'sheet' });
    const row = (k, v) => el('div', {}, el('dt', { text: k }), el('dd', { text: v || '\u2013' }));
    sheet.append(el('p', { class: 'sheet-top', text: 'Physics Lab, experiment ' + lab.n }), el('h1', { text: lab.title }),
      el('dl', { class: 'who' }, row('Name', student.name), row('Class', student.course), row('Partners', student.partners), row('Station', String(work.station)), row('Date', new Date(work.last || Date.now()).toLocaleDateString('en-US', { dateStyle: 'long' }))));
    sheet.append(el('h2', { text: 'Goal' }), el('p', { html: lab.goal }));
    const answers = (qs, box) => qs.forEach((q, i) => {
      const m = work.marks[q.id], tail = m && m.ok ? (q.kind === 'choice' && m.tries > 1 ? 'correct on try ' + m.tries : q.kind === 'choice' ? 'correct' : q.kind === 'predict' ? 'checked' : 'agrees with the data') : '';
      const a = el('div', { class: 'ra' }); let v;
      if (q.kind === 'choice') v = has(work.ans[q.id]) ? q.options[+work.ans[q.id]] : '';
      else if (q.kind === 'predict') { const g = (k, u) => typed(work.ans[q.id + k], u); v = 'Predicted ' + g('.p', q.u) + ', measured ' + g('.m', q.u) + ', difference ' + g('.d', '%'); }
      else if (q.kind === 'num') v = has(work.ans[q.id]) ? typed(work.ans[q.id], q.u) : '';
      else v = PL.esc(work.ans[q.id] || '').trim().replace(/\n/g, '<br>');
      a.append(el('p', { class: 'ask', html: '<b>' + (i + 1) + '.</b> ' + q.q }), el('p', { class: 'given' + (v ? '' : ' blank'), html: (v || 'No answer') + (tail ? ' <span class="tail">' + tail + '</span>' : '') }));
      box.append(a);
    });
    lab.parts.forEach(p => {
      /* keep: a heading and what comes right after it stay on one sheet of paper, also in Safari */
      const sec = el('section'), keep = el('div', { class: 'keep' }, el('h2', { text: 'Part ' + p.id + ': ' + p.name })); sec.append(keep);
      const values = late => { const list = (p.setup || []).filter(f => !!f.late === late); if (list.length) (late ? sec : keep).append(el('p', { html: (late ? p.late.title + ': ' : '') + list.map(f => H(f.name) + ' = ' + typed((work.setup[p.id] || {})[f.k], f.u)).join(' &nbsp; ') })); };
      values(false);
      const cols = p.table.cols, tb = el('table', { class: 'grid' }, el('thead', {}, el('tr', {}, cols.map(k => el('th', { html: H(k.h) + (k.u ? '<br>(' + H(k.u) + ')' : '') })))));
      const body = el('tbody');
      p.table.rows.forEach((_, i) => {
        const r = c.row(p.id, i), raw = (work.cells[p.id] || [])[i] || {};
        body.append(el('tr', {}, cols.map(k => el('td', { html: !PL.open(k, PL.rawRow(p.table, i, c.eq)) ? (r[k.k] == null ? '' : typeof r[k.k] === 'string' ? H(r[k.k]) : PL.fixed(r[k.k], k.dec || 0)) : typed(raw[k.k]) }))));
      });
      tb.append(body); keep.append(tb);
      const figs = el('div', { class: 'figs' });
      (p.graphs || []).forEach(g => {
        const s = work.graphs[g.id] || {}, cx = cols.find(k => k.k === s.x), cy = cols.find(k => k.k === s.y), pts = cx && cy ? c.pts(p.id, s.x, s.y).sort((a, b) => a[0] - b[0]) : [];
        const fig = el('figure');
        if (pts.length >= 2) {
          /* only the student's own title: a missing one is for them to add and for the instructor to see */
          const L = k => k.h + (k.u ? ' (' + k.u + ')' : ''), title = (s.title || '').trim(), gr = PL.graphSVG({ pts, xl: L(cx), yl: L(cy), fit: s.fit, w: 640, h: 400, title, id: 'rp' + g.id, still: true, label: title || PL.plain(cy.h + ' against ' + cx.h) });
          fig.innerHTML = gr.svg; const nums = PL.fitNumbers(gr.fit, s.fit, cy.u || '', cx.u || '', s.x === g.x && s.y === g.y ? g.slopeUnit : null);
          if (nums.length) fig.append(el('figcaption', { html: nums.map(([n, v, u]) => n + ' = ' + PL.esc(v) + PL.unit(u)).join(' &nbsp;&nbsp; ') }));
        } else fig.append(el('p', { class: 'blank', text: 'Graph not made yet' }));
        figs.append(fig);
      });
      if (figs.children.length) sec.append(figs);
      values(true);
      if (p.questions) answers(p.questions, sec);
      sheet.append(sec);
    });
    const end = el('section'); answers(lab.conclusion, end); end.prepend(el('div', { class: 'keep' }, el('h2', { text: 'Conclusion' }), end.firstChild)); sheet.append(end);
    const runs = lab.parts.map(p => 'Part ' + p.id + ' ' + (work.runs[p.id] || 0)).join(', ');
    const checks = lab.parts.filter(p => work.marks['T' + p.id]).map(p => 'Table ' + p.id + ' ' + work.marks['T' + p.id].ok + ' of ' + work.marks['T' + p.id].of).join(', ');
    sheet.append(el('footer', { class: 'log' }, el('p', { text: 'Data source: simulated experiment, station ' + work.station + '. Bench runs: ' + runs + '.' + (work.first ? ' First entry ' + when(work.first) + ', last entry ' + when(work.last) + '.' : '') + (checks ? ' Entries that passed the last table check: ' + checks + '.' : '') })));
    return sheet;
  };

  /* ---------- dialogs ---------- */
  PL.ask = (title, text, yes, no) => new Promise(done => {
    const d = el('dialog', { class: 'dialog' }, el('h2', { text: title }), el('p', { text }), el('div', { class: 'row-actions' }, el('button', { type: 'button', class: 'btn solid', onclick: () => { d.close('yes'); } }, yes), no ? el('button', { type: 'button', class: 'btn', onclick: () => d.close('no') }, no) : null));
    d.addEventListener('close', () => { done(d.returnValue === 'yes'); d.remove(); }); document.body.append(d); d.showModal();
  });

  /* ---------- a lab page ---------- */
  PL.startLab = id => {
    const lab = PL.lab(id), student = PL.student(), app = document.getElementById('app'), key = 'work.' + id;
    let work = PL.store.get(key); const asked = +new URLSearchParams(location.search).get('station');
    if (asked >= 1 && asked <= PL.STATIONS && !(work && work.first)) { student.station = asked; PL.store.set('student', student); work = null; }
    if (!work || work.v !== 1) work = PL.newWork(lab, student.station);
    work = Object.assign(PL.newWork(lab, student.station), work);
    let timer = 0; const saved = el('span', { class: 'saved', role: 'status' });
    const write = () => { clearTimeout(timer); timer = 0; const ok = PL.store.set(key, work); saved.textContent = ok ? 'Saved' : 'Not saved: this browser is blocking storage'; saved.classList.toggle('bad', !ok); };
    const save = () => { if (!timer) saved.textContent = 'Saving\u2026'; clearTimeout(timer); timer = setTimeout(write, 350); };
    window.addEventListener('pagehide', () => { if (timer) write(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && timer) write(); });

    /* top bar */
    const chip = el('span', { class: 'chip', text: 'Station ' + work.station });
    const open = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
      const f = open.files[0]; open.value = ''; if (!f) return;
      let w = null; try { w = JSON.parse(await f.text()); } catch (e) { /* handled below */ }
      if (!w || w.kind !== 'physics-lab-work' || !PL.lab(w.work && w.work.lab)) { PL.ask('That file could not be opened', 'Choose a file that was saved with \u201cSave a copy of my work\u201d.', 'OK'); return; }
      if (work.first && !(await PL.ask('Replace the work on this page?', 'Opening the file replaces what is saved in this browser for Lab ' + PL.lab(w.work.lab).n + '.', 'Open the file', 'Cancel'))) return;
      clearTimeout(timer); timer = 0; PL.store.set('work.' + w.work.lab, w.work); if (w.student) PL.store.set('student', w.student);
      if (w.work.lab === id) location.reload(); else location.href = w.work.lab + '.html';
    } });
    const menu = el('details', { class: 'menu' }, el('summary', { 'aria-label': 'More' }, el('span', { html: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="16" cy="10" r="1.8"/></svg>' })), el('div', {},
      el('button', { type: 'button', onclick: () => { menu.open = false; write(); PL.download('Lab ' + lab.n + ' work' + (student.name ? ' - ' + student.name : '') + '.json', JSON.stringify({ kind: 'physics-lab-work', student, work }), 'application/json'); } }, 'Save a copy of my work'),
      el('button', { type: 'button', onclick: () => { menu.open = false; open.click(); } }, 'Open a saved copy'),
      el('button', { type: 'button', onclick: async () => { menu.open = false; if (await PL.ask('Start Lab ' + lab.n + ' over?', 'This clears your tables, graphs and answers for this lab. It cannot be undone.', 'Clear this lab', 'Keep my work')) { clearTimeout(timer); timer = 0; PL.store.remove(key); location.reload(); } } }, 'Start this lab over')));
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
    const bar = el('header', { class: 'bar' }, el('a', { class: 'home', href: '../index.html', html: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>All labs</span>' }),
      el('p', { class: 'bar-title' }, el('b', { text: 'Lab ' + lab.n }), el('span', { text: lab.title })), saved, chip, menu, open);

    /* bench and notebook */
    const benchBox = el('section', { class: 'bench', 'aria-label': 'Bench' }), book = el('section', { class: 'notebook', 'aria-label': 'Notebook' });
    const swap = el('div', { class: 'swap', role: 'group', 'aria-label': 'Show' }, ...['bench', 'notebook'].map(k => el('button', { type: 'button', 'data-k': k, onclick: () => show(k) }, k === 'bench' ? 'Bench' : 'Notebook')));
    const show = k => { app.dataset.show = k; swap.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); if (k === 'bench') requestAnimationFrame(() => bench.resize()); else requestAnimationFrame(() => nb.go(nb.at, true)); };
    app.textContent = ''; app.append(bar, el('main', { class: 'desk' }, benchBox, book), swap);
    let bench, nb;
    const makeBench = () => {
      benchBox.textContent = '';
      bench = new PL.Bench(benchBox, lab, { station: work.station, seed: PL.seed, onRun: pid => { work.runs[pid] = (work.runs[pid] || 0) + 1; save(); } });
      const label = el('p', { class: 'stage-name', 'aria-live': 'polite' }); bench.stage.append(label); bench.label = label; PL.bench = bench;
    };
    const place = pid => { if (bench.pid !== pid) bench.setPart(pid); const p = lab.parts.find(q => q.id === pid); bench.label.textContent = 'Part ' + p.id + ': ' + p.name; };
    makeBench();
    nb = new PL.Notebook(book, lab, { work, student, save,
      onPage: pid => { place(lab.parts.some(p => p.id === pid) ? pid : bench.pid || lab.parts[0].id); try { history.replaceState(null, '', location.pathname + location.search + (pid === 'overview' ? '' : '#' + pid)); } catch (e) { /* opened as a file */ } },
      station: async (n, sel) => {
        if (work.first && !(await PL.ask('Change to station ' + n + '?', 'Station ' + n + ' has different equipment, so the readings you already took will not match it. They stay in your tables until you change them.', 'Change station', 'Stay at station ' + work.station))) { sel.value = work.station; return; }
        work.station = student.station = n; PL.store.set('student', student); chip.textContent = 'Station ' + n; write(); makeBench(); place(lab.parts[0].id);
      } });
    PL.nb = nb; show(window.matchMedia('(max-width: 959px)').matches ? 'notebook' : 'both'); nb.go(location.hash.slice(1) || 'overview', true);
    window.addEventListener('hashchange', () => nb.go(location.hash.slice(1) || 'overview', true));
    if (work.first) saved.textContent = 'Saved';
  };
})();
