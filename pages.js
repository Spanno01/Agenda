'use strict';
/* Obiettivi del giorno, valori rapidi, ricerca, settimana e budget. Usa le funzioni di app.js. */

/* ---------- Obiettivi del giorno ---------- */
const GOALS = [
  { id: 'passi', label: 'Passi', hint: 'almeno' },
  { id: 'sonno', label: 'Sonno', hint: 'almeno' },
  { id: 'umore', label: 'Umore', hint: 'almeno' },
  { id: 'spese', label: 'Spese', hint: 'al massimo', max: true }
];
const metricOf = id => METRICS.find(m => m.id === id);
const monday = d => shift(d, -((day(d).getDay() + 6) % 7));
const plural = (n, a, b) => `${fmt(n)} ${n === 1 ? a : b}`;

/* Fotografia dei dati usata da una singola schermata */
function goalData() {
  const spent = new Map(spending().map(p => [p.d, p.v])), t = today();
  const active = GOALS.filter(g => S.prefs.goals[g.id] != null);
  const has = d => !!S.days[d] || spent.has(d);
  const value = (g, d) => g.max ? (has(d) ? spent.get(d) || 0 : undefined) : S.days[d]?.[g.id];
  const met = (g, d) => { const v = value(g, d); return v !== undefined && (g.max ? v <= S.prefs.goals[g.id] : v >= S.prefs.goals[g.id]); };
  const hit = d => active.length > 0 && active.every(g => met(g, d));
  // Oggi è ancora in corso: se manca qualcosa la serie resta quella fino a ieri
  const streak = f => { let d = f(t) ? t : shift(t, -1), n = 0; while (f(d)) { n++; d = shift(d, -1); } return n; };
  const record = f => {
    const days = [...new Set([...Object.keys(S.days), ...spent.keys()])].filter(d => d <= t).sort();
    let best = 0, n = 0, prev = null;
    for (const d of days) { n = f(d) ? (prev && diff(d, prev) === 1 ? n + 1 : 1) : 0; prev = d; if (n > best) best = n; }
    return best;
  };
  const progress = g => {
    const v = value(g, t), target = S.prefs.goals[g.id];
    if (g.max) return Math.max(0, 1 - (v || 0) / target); // si svuota man mano che spendi
    return Math.min(1, (v || 0) / target);
  };
  return { active, has, value, met, hit, streak, record, progress, t };
}
function rings(G) {
  return `<svg class="rings" viewBox="0 0 120 120" aria-hidden="true">${G.active.map((g, i) => {
    const r = 53 - i * 13, C = 2 * Math.PI * r, p = G.progress(g), c = `var(--${metricOf(g.id).color})`;
    return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-opacity=".18" stroke-width="10"/>${p > 0 ? `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 60 60)"/>` : ''}`;
  }).join('')}</svg>`;
}
function goalStatus(G, g) {
  const m = metricOf(g.id), v = G.value(g, G.t), x = S.prefs.goals[g.id];
  if (g.max) return (v || 0) > x ? `oltre di ${fmt(v - x, 2)} €` : `restano ${fmt(x - (v || 0), 2)} €`;
  return `${v === undefined ? '–' : fmt(v, m.dec)} / ${fmt(x, m.dec)}`;
}
const goalRows = G => G.active.map(g => `<div class="grow">${badge(g.id, metricOf(g.id).color)}<span>${g.label}</span><span class="end">${goalStatus(G, g)}${G.met(g, G.t) ? `<span class="ok">${glyph('ok')}</span>` : ''}</span></div>`).join('');
function strip(G, from) {
  return `<div class="strip">${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = shift(from, i), h = d <= G.t && G.hit(d), state = d > G.t ? 'futuro' : h ? 'centrato' : d === G.t ? 'in corso' : G.has(d) ? 'non centrato' : 'senza dati';
    return `<div class="${h ? 'hit' : ''}${d === G.t ? ' now' : ''}" role="img" aria-label="${fdate(d, { weekday: 'long', day: 'numeric' })}: ${state}"><i>${h ? glyph('ok') : day(d).getDate()}</i>${fdate(d, { weekday: 'narrow' })}</div>`;
  }).join('')}</div>`;
}
function goalsCard() {
  const G = goalData();
  if (!G.active.length) return `<a class="card link" href="#/goals"><b>Obiettivi del giorno</b><p class="muted">Scegli i tuoi obiettivi e segui i giorni di fila.</p></a>`;
  const n = G.streak(G.hit), done = G.active.filter(g => G.met(g, G.t)).length;
  return `<a class="card link goals" href="#/goals"><div class="gtop">${rings(G)}<div><p class="over">Obiettivi di oggi</p><div class="hero">${fmt(n)}</div><b>${n === 1 ? 'giorno' : 'giorni'} di fila</b><p class="muted">${done === G.active.length ? 'Oggi tutti centrati' : `Oggi ${done} su ${G.active.length}`} · Record ${fmt(G.record(G.hit))}</p></div></div>${goalRows(G)}${strip(G, shift(G.t, -6))}</a>`;
}
function goalsPage() {
  const G = goalData(), start = shift(monday(G.t), -21);
  let o = head('Obiettivi del giorno', 'Un giorno conta se li centri tutti', badge('obiettivi', 'pink', true));
  if (G.active.length) {
    o += `<div class="grid2"><div class="tile"><span class="lab">Di fila</span><div class="val">${fmt(G.streak(G.hit))} <small>giorni</small></div></div><div class="tile"><span class="lab">Record</span><div class="val">${fmt(G.record(G.hit))} <small>giorni</small></div></div></div>`;
    o += `<h2>Ultime 4 settimane</h2><div class="card">${[0, 7, 14, 21].map(k => strip(G, shift(start, k))).join('')}</div>`;
    o += `<h2>Serie per obiettivo</h2><div class="list">${G.active.map(g => { const f = d => G.met(g, d); return `<a class="row" href="#/m/${g.id}">${badge(g.id, metricOf(g.id).color)}<span class="mid">${g.label}<br><span class="muted">Record ${plural(G.record(f), 'giorno', 'giorni')}</span></span><span class="end">${plural(G.streak(f), 'giorno', 'giorni')} di fila</span>${glyph('avanti')}</a>`; }).join('')}</div>`;
  }
  return o + `<h2>Imposta</h2><form data-form="goals" novalidate><div class="group">${GOALS.map(g => { const m = metricOf(g.id); return `<label>${badge(g.id, m.color)}<span>${g.label} <small>${g.hint}, ${m.unit}</small></span><input name="${g.id}" inputmode="decimal" autocomplete="off" placeholder="nessuno" value="${comma(S.prefs.goals[g.id])}"></label>`; }).join('')}</div><p class="muted">Lascia vuoto per non seguire un obiettivo. Se cambi un valore, serie e record vengono ricalcolati anche sui giorni passati.</p><button class="btn">Salva obiettivi</button></form>`;
}

/* ---------- Valori rapidi ---------- */
const FACES = [
  [2, 'Pessimo', 'M8 16.8c1-2.2 2.4-3 4-3s3 .8 4 3'], [4, 'Basso', 'M8.5 16c1-1.1 2.2-1.5 3.5-1.5s2.5.4 3.5 1.5'],
  [6, 'Così così', 'M8.5 15h7'], [8, 'Buono', 'M8.5 14.2c1 1.3 2.2 1.8 3.5 1.8s2.5-.5 3.5-1.8'], [10, 'Ottimo', 'M7.5 13.5c.8 2.6 2.4 3.8 4.5 3.8s3.7-1.2 4.5-3.8z']
];
/* Spese ripetute almeno 2 volte negli ultimi 60 giorni, con l'importo più recente */
function favs() {
  const from = shift(today(), -60), by = new Map();
  for (const x of [...S.spese].sort((a, b) => a.d.localeCompare(b.d))) {
    if (x.d < from || x.d > today() || !x.nota) continue;
    const k = x.cat + '|' + x.nota.toLowerCase(), o = by.get(k) || { n: 0 };
    by.set(k, { n: o.n + 1, cat: x.cat, nota: x.nota, importo: x.importo });
  }
  return [...by.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 6);
}
function quickCard() {
  const v = S.days[today()] || {}, sel = v.umore === undefined ? null : Math.min(10, Math.max(2, Math.round(v.umore / 2) * 2)), f = favs();
  return `<h2>Registra in un tocco</h2><div class="card quick">
    <div class="ql">${badge('umore', 'pink')}<span>Umore</span><span class="end">${v.umore === undefined ? '' : fmt(v.umore) + ' su 10'}</span></div>
    <div class="faces" role="group" aria-label="Umore di oggi">${FACES.map(([n, l, p]) => `<button type="button" data-q="umore:${n}" aria-label="${l}" aria-pressed="${sel === n}"><svg class="g" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9 9.5h.01M15 9.5h.01${p}"/></svg></button>`).join('')}</div>
    <div class="ql">${badge('sonno', 'blue')}<span>Sonno</span><span class="step"><button type="button" data-q="sonno:-" aria-label="Mezz’ora in meno">${glyph('meno')}</button><b>${v.sonno === undefined ? '–' : fmt(v.sonno, 1) + ' h'}</b><button type="button" data-q="sonno:+" aria-label="Mezz’ora in più">${glyph('piu')}</button></span></div>
    ${f.length ? `<div class="ql">${badge('spese', 'green')}<span>Spese frequenti</span></div><div class="chips">${f.map((x, i) => `<button type="button" data-q="fav:${i}">${esc(x.nota)} <b>${fmt(x.importo, 2)} €</b></button>`).join('')}</div>` : ''}
    <button type="button" class="btn alt" data-act="today">Passi, peso e altri giorni</button></div>`;
}
async function quick(b) {
  const key = b.dataset.q, [k, x] = key.split(':'), t = today();
  if (k === 'fav') {
    const f = favs()[Number(x)]; if (!f) return;
    const id = uid();
    if (await commit(s => { s.spese.push({ id, d: t, importo: f.importo, cat: f.cat, nota: f.nota }); })) {
      render();
      toast(`${f.nota}, ${fmt(f.importo, 2)} € aggiunta`, async () => { if (await commit(s => { s.spese = s.spese.filter(y => y.id !== id); })) { render(); toast('Spesa annullata'); } });
    }
    return;
  }
  const base = series('sonno').filter(p => p.d < t).pop()?.v ?? S.prefs.goals.sonno ?? 7;
  const ok = await commit(s => {
    const o = s.days[t] ||= {};
    if (k === 'umore') { if (o.umore === Number(x)) delete o.umore; else o.umore = Number(x); }
    else if (o.sonno === undefined) o.sonno = base; // il primo tocco propone l'ultimo valore
    else o.sonno = Math.min(24, Math.max(0, o.sonno + (x === '+' ? .5 : -.5)));
    if (!Object.keys(o).length) delete s.days[t];
  });
  if (ok) { render(); document.querySelector(`[data-q="${key}"]`)?.focus({ preventScroll: true }); }
}

/* ---------- Ricerca ---------- */
let query = '';
function searchPage() {
  return head('Cerca') + `<label class="search">${glyph('cerca')}<input type="search" id="q" value="${esc(query)}" placeholder="Dentista, quaderno, assicurazione…" aria-label="Cerca in tutta l’agenda" autocomplete="off" enterkeyhint="search"></label><div id="results" aria-live="polite">${results()}</div>`;
}
function results() {
  const words = fold(query.toLowerCase()).split(/\s+/).filter(Boolean);
  if (!words.length) return '<p class="muted">Cerca tra documenti, persone, spese, diario e tutto il resto.</p>';
  const match = (...p) => { const t = fold(p.filter(Boolean).join(' ').toLowerCase()); return words.every(w => t.includes(w)); };
  let o = '';
  const pages = [...METRICS.map(m => ['m', m]), ...SECTIONS.map(s => ['s', s])].filter(([, x]) => match(x.name));
  if (pages.length) o += `<h2>Sezioni</h2><div class="list">${pages.map(([k, x]) => `<a class="row" href="#/${k}/${x.id}">${badge(x.id, x.color)}<span class="mid">${x.name}</span>${glyph('avanti')}</a>`).join('')}</div>`;
  const prof = SECTIONS[0].fields.filter(([k, l]) => S.profilo[k] && match(l, S.profilo[k]));
  const items = SECTIONS.flatMap(sec => (S.items[sec.id] || []).filter(it => match(sec.name, ...sec.fields.map(([k, , t]) => t === 'date' && it[k] ? fdate(it[k], { day: 'numeric', month: 'long', year: 'numeric' }) : it[k]))).map(it => ({ sec, it })));
  if (prof.length || items.length) o += `<h2>Voci</h2><div class="list">${prof.map(([k, l]) => `<a class="row" href="#/s/profilo">${badge('profilo', 'blue')}<span class="mid">${esc(S.profilo[k])}<br><span class="muted">${l}</span></span>${glyph('avanti')}</a>`).join('')}${items.slice(0, 50).map(({ sec, it }) => { const d = it.scadenza || it.compleanno || it.data; return `<button type="button" class="row" data-item="${esc(it.id)}" data-sec="${sec.id}">${badge(sec.id, sec.color)}<span class="mid">${esc(it.titolo)}<br><span class="muted">${sec.name}${d ? ' · ' + fdate(d) : ''}</span></span>${glyph('avanti')}</button>`; }).join('')}</div>${items.length > 50 ? `<p class="muted">Mostro le prime 50 voci su ${items.length}.</p>` : ''}`;
  const tx = S.spese.filter(x => match(x.nota, x.cat, 'spesa', comma(x.importo), fdate(x.d, { day: 'numeric', month: 'long', year: 'numeric' }))).sort((a, b) => b.d.localeCompare(a.d));
  if (tx.length) o += `<h2>Spese</h2><p class="muted">${plural(tx.length, 'movimento', 'movimenti')}, ${fmt(tx.reduce((a, x) => a + x.importo, 0), 2)} € in tutto${tx.length > 50 ? '. Mostro i 50 più recenti' : ''}</p>${txList(tx.slice(0, 50))}`;
  return o || '<p class="muted">Nessun risultato.</p>';
}

/* ---------- Riepilogo settimanale ---------- */
let weekOff = 0;
function weekInfo(off) {
  const t = today(), from = shift(monday(t), off * 7), end = shift(from, 6), to = end < t ? end : t;
  return { from, end, to, pf: shift(from, -7), pt: shift(to, -7), partial: end > t };
}
function weekCard() {
  const W = weekInfo(0), G = goalData();
  const n = [0, 1, 2, 3, 4, 5, 6].filter(i => shift(W.from, i) <= G.t && G.hit(shift(W.from, i))).length;
  const cell = (l, v) => `<div><b>${v}</b><span class="muted">${l}</span></div>`, sl = week(metricOf('sonno'), W.from, W.to);
  return `<h2>La tua settimana</h2><a class="card link facts" href="#/week">${G.active.length ? cell('giorni centrati', n) : cell('passi al giorno', fmt(week(metricOf('passi'), W.from, W.to) ?? 0))}${cell('sonno medio', sl === null ? '–' : fmt(sl, 1) + ' h')}${cell('spesi', fmt(week(metricOf('spese'), W.from, W.to) || 0) + ' €')}${glyph('avanti')}</a>`;
}
function weekPage() {
  const W = weekInfo(weekOff), G = goalData(), o2 = { day: 'numeric', month: 'short' };
  let o = head('Settimana', `${fdate(W.from, o2)} – ${fdate(W.end, o2)}`, badge('settimana', 'violet', true));
  o += `<div class="ranges"><button type="button" data-week="-1">Precedente</button><button type="button" data-week="1" ${weekOff === 0 ? 'disabled' : ''}>Successiva</button></div>`;
  if (G.active.length) o += `<h2>Obiettivi</h2><div class="card">${strip(G, W.from)}</div>`;
  o += `<h2>Andamento</h2><div class="list">${METRICS.map(m => {
    const a = week(m, W.from, W.to), b = week(m, W.pf, W.pt);
    const x = a === null || b === null ? null : Number((a - b).toFixed(m.dec));
    return `<a class="row" href="#/m/${m.id}">${badge(m.id, m.color)}<span class="mid">${m.name}<br><span class="muted">${x === null ? 'Nessun confronto' : x === 0 ? '= stabile' : `${x > 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(x), m.dec)}`}</span></span><span class="end">${a === null ? '–' : fmt(a, m.dec)} ${m.unit}<br>${m.sum ? 'totale' : 'media'}</span>${glyph('avanti')}</a>`;
  }).join('')}</div><p class="muted">Confronto con ${W.partial ? 'gli stessi giorni della' : 'la'} settimana prima.</p>`;
  const c = byCat(S.spese.filter(x => x.d >= W.from && x.d <= W.to));
  return o + (c.length ? `<h2>Spese per categoria</h2>${catBars(c)}` : '');
}
const byCat = list => { const t = {}; for (const x of list) t[x.cat] = (t[x.cat] || 0) + x.importo; return Object.entries(t).sort((a, b) => b[1] - a[1]); };
const catBars = c => `<div class="card" style="--accent:var(--green)">${c.map(([n, v]) => `<div class="cat"><span>${n}</span><span>${fmt(v, 2)} €</span><i style="width:${v / c[0][1] * 100}%"></i></div>`).join('')}</div>`;

/* ---------- Budget mensile ---------- */
function budgetData() {
  const t = today(), mon = t.slice(0, 7), list = S.spese.filter(x => x.d.startsWith(mon) && x.d <= t), B = S.prefs.budget;
  const spent = Object.fromEntries(byCat(list)), cats = Object.entries(B.cats);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const limit = B.total ?? (cats.length ? sum(cats.map(c => c[1])) : null);
  const used = B.total != null ? sum(Object.values(spent)) : sum(cats.map(([c]) => spent[c] || 0));
  const d = day(t), left = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
  return { spent, cats, limit, used, left, onlyCats: B.total == null, name: d.toLocaleDateString('it-IT', { month: 'long' }) };
}
function meter(used, limit) {
  const p = used / limit, k = p > 1 ? 'over' : p >= .8 ? 'near' : '';
  return `<div class="meter ${k}"><i style="width:${Math.min(100, p * 100)}%"></i></div><p class="muted">${p > 1 ? `⚠ Superato di ${fmt(used - limit, 2)} €` : `${p >= .8 ? '⚠ ' : ''}Restano ${fmt(limit - used, 2)} €`} · ${fmt(p * 100)}% usato</p>`;
}
function budgetCard() {
  const b = budgetData();
  if (b.limit === null) return `<a class="card link" href="#/budget"><b>Budget mensile</b><p class="muted">Imposta un limite e vedi quanto ti resta.</p></a>`;
  const over = b.used > b.limit;
  return `<h2>Budget di ${b.name}</h2><a class="card link" href="#/budget"><div class="hero mid">${fmt(Math.abs(b.limit - b.used), 2)} <small>€ ${over ? 'oltre il budget' : 'ancora da spendere'}</small></div>${meter(b.used, b.limit)}${over ? '' : `<p class="muted">Circa ${fmt((b.limit - b.used) / b.left, 2)} € al giorno per ${plural(b.left, 'giorno', 'giorni')}</p>`}</a>`;
}
function budgetPage() {
  const b = budgetData();
  let o = head('Budget', `Spese di ${b.name}`, badge('spese', 'green', true));
  if (b.limit !== null) o += `<div class="card"><b>${b.onlyCats ? 'Totale delle categorie' : 'Totale'}</b><div class="hero mid">${fmt(b.used, 2)} <small>di ${fmt(b.limit, 2)} €</small></div>${meter(b.used, b.limit)}</div>`;
  if (b.cats.length) o += `<h2>Per categoria</h2><div class="card">${b.cats.map(([c, l]) => `<div class="bcat"><div class="ql"><span>${c}</span><span class="end">${fmt(b.spent[c] || 0, 2)} di ${fmt(l, 2)} €</span></div>${meter(b.spent[c] || 0, l)}</div>`).join('')}</div>`;
  const inp = (n, l, v) => `<label><span>${l}</span><input name="${n}" inputmode="decimal" autocomplete="off" placeholder="nessun limite" value="${comma(v)}"></label>`;
  return o + `<h2>Imposta i limiti</h2><form data-form="budget" novalidate><div class="group">${inp('total', '<b>Totale mensile</b>', S.prefs.budget.total)}</div><div class="group">${Object.keys(CATS).map(c => inp(c, c, S.prefs.budget.cats[c])).join('')}</div><p class="muted">Importi in euro. Il conteggio riparte il primo di ogni mese e usa le spese registrate: quelle in “Spese fisse” non vengono sommate da sole.</p><button class="btn">Salva budget</button></form>`;
}

/* ---------- Salvataggio di obiettivi e budget ---------- */
async function savePrefs(kind, f) {
  const read = (n, l, max) => { const t = f.elements[n].value.trim(); if (!t) return null; const v = num(t); if (!(v > 0 && v <= max)) throw new Error(`${l}: inserisci un numero tra 0 e ${fmt(max)}, zero escluso`); return v; };
  let change;
  try {
    if (kind === 'goals') { const g = {}; for (const x of GOALS) g[x.id] = read(x.id, x.label, metricOf(x.id).max); change = s => { s.prefs.goals = g; }; }
    else {
      const b = { total: read('total', 'Totale', 1e6), cats: {} };
      for (const c of Object.keys(CATS)) { const v = read(c, c, 1e6); if (v !== null) b.cats[c] = v; }
      change = s => { s.prefs.budget = b; };
    }
  } catch (e) { return toast(e.message); }
  if (await commit(change)) { render(true); toast('Salvato'); }
}
/* Controlla le preferenze lette da un backup */
function cleanGoals(raw, out) {
  const good = (v, max) => Number.isFinite(v) && v > 0 && v <= max;
  if (raw?.goals && typeof raw.goals === 'object') for (const g of GOALS) out.goals[g.id] = good(raw.goals[g.id], metricOf(g.id).max) ? raw.goals[g.id] : null;
  if (good(raw?.budget?.total, 1e6)) out.budget.total = raw.budget.total;
  for (const c of Object.keys(CATS)) if (good(raw?.budget?.cats?.[c], 1e6)) out.budget.cats[c] = raw.budget.cats[c];
}
