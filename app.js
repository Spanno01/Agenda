'use strict';

/* ---------- Configurazione: qui si aggiungono metriche e sezioni ---------- */
const METRICS = [
  { id: 'peso', name: 'Peso', color: 'violet', unit: 'kg', dec: 1, min: 20, max: 400 },
  { id: 'sonno', name: 'Sonno', color: 'blue', unit: 'ore', dec: 1, min: 0, max: 24, zero: true },
  { id: 'umore', name: 'Umore', color: 'pink', unit: 'su 10', dec: 0, min: 1, max: 10, zero: true },
  { id: 'passi', name: 'Passi', color: 'orange', unit: 'passi', dec: 0, min: 0, max: 200000, zero: true, bar: true },
  { id: 'spese', name: 'Spese', color: 'green', unit: '€', dec: 2, min: 0, max: 1000000, zero: true, bar: true, sum: true, tx: true }
];
const DAILY = METRICS.filter(m => !m.tx); // le spese sono un elenco a parte, con categoria
const NOTE = ['note', 'Note', 'area'];
const SECTIONS = [
  { id: 'profilo', name: 'Profilo', color: 'blue', single: true, fields: [
    ['nome', 'Nome'], ['cognome', 'Cognome'], ['nascita', 'Data di nascita', 'date'], ['luogo', 'Luogo di nascita'],
    ['telefono', 'Telefono', 'tel'], ['email', 'Email', 'email'], ['indirizzo', 'Indirizzo'],
    ['altezza', 'Altezza (cm)', 'num'], ['sangue', 'Gruppo sanguigno', ['', '0+', '0-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']],
    ['taglia', 'Taglia vestiti'], ['scarpe', 'Numero di scarpe'], ['emergenza', 'Contatto di emergenza'],
    ['preferenze', 'Cosa mi piace', 'area'], NOTE] },
  { id: 'salute', name: 'Salute', color: 'red', fields: [
    ['titolo', 'Nome'], ['tipo', 'Tipo', ['Visita', 'Farmaco', 'Allergia', 'Vaccino', 'Patologia', 'Referto', 'Altro']],
    ['data', 'Data', 'date'], ['scadenza', 'Prossimo controllo', 'date'], NOTE] },
  { id: 'documenti', name: 'Documenti', color: 'orange', fields: [
    ['titolo', 'Documento'], ['numero', 'Numero (facoltativo)'], ['scadenza', 'Scadenza', 'date'], ['tipo', 'Dove si trova'], NOTE] },
  { id: 'persone', name: 'Persone', color: 'green', fields: [
    ['titolo', 'Nome'], ['tipo', 'Relazione'], ['compleanno', 'Compleanno', 'date'], ['telefono', 'Telefono', 'tel'],
    ['regali', 'Idee regalo', 'area'], NOTE] },
  { id: 'casa', name: 'Casa e auto', color: 'teal', fields: [
    ['titolo', 'Nome'], ['tipo', 'Tipo', ['Contratto', 'Assicurazione', 'Manutenzione', 'Garanzia', 'Altro']],
    ['scadenza', 'Scadenza', 'date'], ['importo', 'Costo (€)', 'num'], NOTE] },
  { id: 'abbonamenti', name: 'Spese fisse', color: 'violet', fields: [
    ['titolo', 'Nome'], ['importo', 'Importo (€)', 'num'], ['tipo', 'Frequenza', ['Mensile', 'Trimestrale', 'Annuale']],
    ['scadenza', 'Prossimo rinnovo', 'date'], NOTE] },
  { id: 'lavoro', name: 'Lavoro e studi', color: 'gray', fields: [
    ['titolo', 'Ruolo, corso o certificato'], ['tipo', 'Azienda o ente'], ['data', 'Inizio', 'date'], ['fine', 'Fine', 'date'], NOTE] },
  { id: 'obiettivi', name: 'Obiettivi', color: 'pink', fields: [
    ['titolo', 'Obiettivo'], ['progresso', 'Avanzamento (0-100)', 'num'], ['scadenza', 'Entro il', 'date'], NOTE] },
  { id: 'diario', name: 'Diario', color: 'yellow', fields: [
    ['titolo', 'Titolo'], ['data', 'Data', 'date'], NOTE] }
];

/* Icone disegnate su griglia 24x24 */
const ICONS = {
  peso: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 11a5 5 0 0 1 8 0M12 11l1.5-2.5"/>',
  sonno: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z"/>',
  umore: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01"/>',
  passi: '<circle cx="13" cy="4.5" r="1.8"/><path d="M12.5 9l-2 5 3 2.5 1 4.5M10.5 14l-1 3L7 20.5M12.5 9l-4 2-.5 3M12.5 9l2 3 3 1"/>',
  spese: '<path d="M17 7a6.5 6.5 0 1 0 0 10M4.5 10.5h8M4.5 13.5h8"/>',
  profilo: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  salute: '<path d="M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 6-8.5 11-8.5 11z"/>',
  documenti: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>',
  persone: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.8 3-5.5 6.5-5.5s5.9 1.7 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 15c2 .8 3.1 2.4 3.5 5"/>',
  casa: '<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  abbonamenti: '<path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5"/>',
  lavoro: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3 12.5h18"/>',
  obiettivi: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  diario: '<path d="M12 6.5C10 5 7 4.5 3.5 4.5V18c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  regalo: '<path d="M4.5 11v9h15v-9M3 7.5h18V11H3zM12 7.5V20M12 7.5C10 3 6 4 7.5 7.5M12 7.5C14 3 18 4 16.5 7.5"/>',
  backup: '<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  campana: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 21h4"/>',
  altro: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  meno: '<path d="M5 12h14"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cerca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20.5 20.5"/>',
  settimana: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  piu: '<path d="M12 5v14M5 12h14"/>', indietro: '<path d="M15 5l-7 7 7 7"/>', avanti: '<path d="M9 5l7 7-7 7"/>'
};
const glyph = n => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const badge = (n, color, big) => `<span class="ic${big ? ' big' : ''}" style="--c:var(--${color})" aria-hidden="true">${glyph(n)}</span>`;

/* ---------- Utilità ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const shift = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((day(a) - day(b)) / 864e5);
const fmt = (n, dec = 0) => n.toLocaleString('it-IT', { maximumFractionDigits: dec, useGrouping: 'always' });
const fdate = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }) => day(s).toLocaleDateString('it-IT', o);
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(day(s)) === s;
const num = s => { const t = String(s).trim().replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let toastTimer;
function toast(t, undo) { const e = $('#toast'); e.textContent = t; if (undo) { const b = document.createElement('button'); b.textContent = 'Annulla'; b.onclick = () => { b.disabled = true; undo(); }; e.append(b); } e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.classList.remove('on'); e.textContent = ''; }, undo ? 7000 : 2800); }

/* ---------- Archivio locale (IndexedDB) ---------- */
const empty = () => ({ v: 1, profilo: {}, items: {}, days: {}, spese: [], prefs: { alert: 3, voice: 'auto', goals: { passi: 8000, sonno: 7, umore: null, spese: null }, budget: { total: null, cats: {} } }, demo: false, lastBackup: null });
let S = empty();
let db;
const openDb = () => new Promise((ok, ko) => {
  const r = indexedDB.open('agenda-personale', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
const load = () => new Promise((ok, ko) => {
  const r = db.transaction('kv').objectStore('kv').get('state');
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
const put = state => new Promise((ok, ko) => {
  const t = db.transaction('kv', 'readwrite');
  t.objectStore('kv').put(state, 'state');
  t.oncomplete = ok; t.onerror = t.onabort = () => ko(t.error);
});
/* Applica la modifica a una copia: la memoria cambia solo se il salvataggio riesce. */
let queue = Promise.resolve();
const commit = change => (queue = queue.then(() => apply(change)));
async function apply(change) {
  const next = structuredClone(S);
  change(next);
  try { await put(next); S = next; return true; }
  catch (e) { toast('Salvataggio non riuscito: i dati non sono stati modificati'); return false; }
}
/* Versioni precedenti: una sola cifra di spesa al giorno */
function migrate(s) {
  let changed = false;
  for (const [d, v] of Object.entries(s.days)) {
    if (v.spese === undefined) continue;
    if (v.spese > 0) s.spese.push({ id: uid(), d, importo: v.spese, cat: 'Altro', nota: '' });
    delete v.spese; if (!Object.keys(v).length) delete s.days[d];
    changed = true;
  }
  return changed;
}
/* Accetta solo dati con la forma prevista (i backup sono file esterni). */
function clean(raw) {
  if (!raw || raw.v !== 1 || typeof raw.items !== 'object' || typeof raw.days !== 'object') throw new Error('formato');
  const out = empty();
  const pick = (sec, src) => { const o = {}; for (const [k, , t] of sec.fields) { const v = src?.[k]; if (typeof v === 'string' && v && (t !== 'date' || isDate(v))) o[k] = v; } return o; };
  for (const sec of SECTIONS) {
    if (sec.single) out[sec.id] = pick(sec, raw[sec.id]);
    else out.items[sec.id] = (Array.isArray(raw.items[sec.id]) ? raw.items[sec.id] : []).map(x => ({ ...pick(sec, x), id: uid() })).filter(x => x.titolo);
  }
  for (const [d, vals] of Object.entries(raw.days)) {
    if (!isDate(d)) continue;
    const o = {};
    for (const m of METRICS) if (Number.isFinite(vals?.[m.id])) o[m.id] = vals[m.id];
    if (Object.keys(o).length) out.days[d] = o;
  }
  for (const x of Array.isArray(raw.spese) ? raw.spese : []) if (isDate(x?.d) && Number.isFinite(x.importo) && x.importo > 0) out.spese.push({ id: uid(), d: x.d, importo: x.importo, cat: Object.hasOwn(CATS, x.cat) ? x.cat : 'Altro', nota: typeof x.nota === 'string' ? x.nota : '' });
  if (ALERTS.some(a => a[0] === raw.prefs?.alert)) out.prefs.alert = raw.prefs.alert;
  if (raw.prefs?.voice === 'tastiera') out.prefs.voice = 'tastiera';
  cleanGoals(raw.prefs, out.prefs);
  migrate(out);
  out.demo = raw.demo === true;
  return out;
}

/* ---------- Calcoli ---------- */
const ALERTS = [[1, '1 giorno'], [2, '2 giorni'], [3, '3 giorni'], [5, '5 giorni'], [7, '1 settimana'], [14, '2 settimane'], [0, 'Mai']];
function spending() {
  const t = {};
  for (const x of S.spese) t[x.d] = (t[x.d] || 0) + x.importo;
  return Object.keys(t).sort().map(d => ({ d, v: Math.round(t[d] * 100) / 100 }));
}
/* Dati già usati almeno una volta ma non più aggiornati */
function stale() {
  if (!S.prefs.alert) return [];
  return METRICS.map(m => ({ m, last: series(m.id).filter(p => p.d <= today()).pop() }))
    .filter(x => x.last && diff(today(), x.last.d) >= S.prefs.alert).map(x => ({ m: x.m, n: diff(today(), x.last.d) }));
}
const series = id => id === 'spese' ? spending() : Object.keys(S.days).filter(d => S.days[d][id] !== undefined).sort().map(d => ({ d, v: S.days[d][id] }));
function week(m, from, to) {
  const v = series(m.id).filter(p => p.d >= from && p.d <= to).map(p => p.v);
  if (!v.length) return null;
  const s = v.reduce((a, b) => a + b, 0);
  return m.sum ? s : s / v.length;
}
function trend(m) {
  const t = today(), a = week(m, shift(t, -6), t), b = week(m, shift(t, -13), shift(t, -7));
  if (a === null || b === null) return 'Servono 2 settimane di dati';
  const x = Number((a - b).toFixed(m.dec));
  return x === 0 ? '= stabile sui 7 giorni prima' : `${x > 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(x), m.dec)} sui 7 giorni prima`;
}
function deadlines() {
  const t = today(), out = [];
  for (const sec of SECTIONS) for (const it of S.items[sec.id] || []) {
    if (it.scadenza && !(sec.id === 'obiettivi' && num(it.progresso) >= 100)) out.push({ sec, it, d: it.scadenza });
    if (it.compleanno) {
      const b = day(it.compleanno), y = day(t).getFullYear();
      let n = iso(new Date(y, b.getMonth(), b.getDate()));
      if (n < t) n = iso(new Date(y + 1, b.getMonth(), b.getDate()));
      out.push({ sec, it, d: n, bday: true });
    }
  }
  return out.filter(x => diff(x.d, t) <= 60).sort((a, b) => a.d.localeCompare(b.d));
}
function when(d) {
  const n = diff(d, today());
  if (n === 0) return 'Oggi';
  if (n === 1) return 'Domani';
  if (n > 0) return `tra ${n} giorni`;
  return n === -1 ? '⚠ da ieri' : `⚠ da ${-n} giorni`;
}

/* ---------- Grafici ---------- */
const wash = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".2"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>`;
function spark(m) {
  const t = today(), from = shift(t, -29), p = series(m.id).filter(x => x.d >= from && x.d <= t);
  if (p.length < 2) return '';
  const vs = p.map(x => x.v), lo = m.bar ? 0 : Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
  const X = d => 3 + diff(d, from) / 29 * 134, Y = v => 30 - (v - lo) / span * 26;
  if (m.bar) return `<svg viewBox="0 0 140 34" preserveAspectRatio="none" aria-hidden="true">${p.map(x => `<rect x="${X(x.d) - 1.3}" y="${Y(x.v)}" width="2.6" height="${30 - Y(x.v)}" fill="var(--accent)"/>`).join('')}</svg>`;
  return `<svg viewBox="0 0 140 34" preserveAspectRatio="none" aria-hidden="true">${wash('s-' + m.id)}<path d="M${X(p[0].d)},34L${p.map(x => `${X(x.d)},${Y(x.v)}`).join(' ')}L${X(p[p.length - 1].d)},34z" fill="url(#s-${m.id})"/><polyline points="${p.map(x => `${X(x.d)},${Y(x.v)}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function ticks(lo, hi) {
  if (lo === hi) { lo -= 1; hi += 1; }
  const raw = (hi - lo) / 3, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw);
  const a = [];
  for (let i = Math.floor(lo / step); ; i++) { a.push(Number((i * step).toFixed(6))); if (i * step >= hi - 1e-9) break; }
  return a;
}
let plotted = [];
function chart(m, pts, from, to) {
  const W = 360, H = 210, L = 46, R = 14, T = 12, B = 28;
  const vs = pts.map(p => p.v), tk = ticks(m.zero ? 0 : Math.min(...vs), Math.max(...vs, m.zero ? 1 : -Infinity));
  const lo = tk[0], hi = tk[tk.length - 1], n = Math.max(1, diff(to, from));
  const pad = m.bar ? 8 : 2;
  const X = d => L + pad + diff(d, from) / n * (W - L - R - 2 * pad), Y = v => H - B - (v - lo) / (hi - lo) * (H - T - B);
  plotted = pts.map(p => ({ ...p, x: X(p.d), y: Y(p.v) }));
  const base = H - B;
  let g = tk.map(t => `<line x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === lo ? 'var(--axis)' : 'var(--line)'}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, 2)}</text>`).join('');
  const o = n > 330 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' };
  g += `<text x="${L}" y="${H - 8}">${esc(fdate(from, o))}</text><text x="${W - R}" y="${H - 8}" text-anchor="end">${esc(fdate(to, o))}</text>`;
  if (m.bar) {
    const w = Math.max(1, Math.min(24, (W - L - R) / (n + 1) - 2)), r = Math.min(4, w / 2);
    g += plotted.map(p => { const h = base - p.y, k = Math.min(r, h); return h <= 0 ? '' : `<path d="M${p.x - w / 2},${base}V${p.y + k}q0,${-k} ${k},${-k}h${w - 2 * k}q${k},0 ${k},${k}V${base}z" fill="var(--accent)"/>`; }).join('');
  } else {
    const e = plotted[plotted.length - 1];
    g += `${wash('area')}<path d="M${plotted[0].x},${base}L${plotted.map(p => `${p.x},${p.y}`).join(' ')}L${e.x},${base}z" fill="url(#area)"/><polyline points="${plotted.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e.x}" cy="${e.y}" r="4" fill="var(--accent)" stroke="var(--card)" stroke-width="2"/>`;
  }
  g += `<g id="cross" visibility="hidden"><line y1="${T}" y2="${base}" stroke="var(--ink2)"/><circle r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="2"/></g>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento ${esc(m.name)}; i valori sono elencati sotto">${g}</svg>`;
}
function bindChart(m) {
  const svg = $('.chart'); if (!svg) return;
  const show = e => {
    const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 360;
    const p = plotted.reduce((a, c) => Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a);
    const c = $('#cross'); c.setAttribute('visibility', 'visible');
    c.firstChild.setAttribute('x1', p.x); c.firstChild.setAttribute('x2', p.x);
    c.lastChild.setAttribute('cx', p.x); c.lastChild.setAttribute('cy', p.y);
    $('.readout').innerHTML = `${esc(fdate(p.d))}: <b>${fmt(p.v, m.dec)} ${m.unit}</b>`;
  };
  svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show);
}

/* ---------- Pagine ---------- */
const head = (title, sub, icon = '') => `<nav class="nav" aria-label="Indietro"><a class="back" href="#/" aria-label="Torna alla home">${glyph('indietro')}</a></nav><header class="head">${icon}<div><h1>${esc(title)}</h1>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}</div></header>`;
const isEmpty = () => !Object.keys(S.profilo).length && !Object.keys(S.days).length && !S.spese.length && !Object.values(S.items).some(a => a.length);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function home() {
  const p = S.profilo, h = new Date().getHours(), hi = h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const ini = ((p.nome || '')[0] || '') + ((p.cognome || '')[0] || '');
  const facts = [];
  if (p.nascita) { const b = day(p.nascita), n = new Date(); facts.push(`${n.getFullYear() - b.getFullYear() - (n < new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0)} anni`); }
  if (p.altezza) facts.push(`${p.altezza} cm`);
  if (p.sangue) facts.push(`Gruppo ${p.sangue}`);
  let o = `<header class="head"><div><p class="over">${fdate(today(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${hi}${p.nome ? ', ' + esc(p.nome) : ''}</h1>${facts.length ? `<p class="muted">${esc(facts.join(' · '))}</p>` : ''}</div><a class="back" href="#/cerca" aria-label="Cerca">${glyph('cerca')}</a><a class="avatar" href="#/s/profilo" aria-label="Apri il profilo">${esc(ini.toUpperCase()) || glyph('profilo')}</a></header>`;
  if (/iPhone|iPad/.test(navigator.userAgent) && !standalone()) o += '<div class="card"><b>Installa l’app prima di inserire dati</b><p class="muted">In Safari tocca Condividi, poi “Aggiungi alla schermata Home”. L’app installata ha un archivio separato da quello di Safari.</p></div>';
  if (S.demo) o += '<div class="card"><b>Stai vedendo dati di esempio</b><button class="btn" data-act="wipe">Cancella e inizia con i miei</button></div>';
  else if (isEmpty()) o += '<div class="card"><b>L’agenda è vuota</b><p class="muted">Compila il profilo o registra la giornata di oggi. Vuoi prima vedere come diventa?</p><a class="btn" href="#/s/profilo">Compila il profilo</a><button class="btn alt" data-act="demo">Prova con dati di esempio</button></div>';
  else if (!S.lastBackup || diff(today(), S.lastBackup) >= 30) o += '<a class="card" style="display:block" href="#/backup"><b>È ora di fare un backup</b><p class="muted">I dati esistono solo su questo dispositivo.</p></a>';

  if (!isEmpty()) o += weekCard();
  o += '<h2>I miei obiettivi</h2>' + goalsCard();
  o += '<h2>I miei trend</h2><div class="grid2">' + METRICS.map(m => {
    const s = series(m.id).filter(x => x.d <= today()), last = s[s.length - 1];
    const v = m.sum ? week(m, shift(today(), -6), today()) : last?.v;
    return `<a class="tile" style="--accent:var(--${m.color})" href="#/m/${m.id}"><span class="lab">${badge(m.id, m.color)}${m.name}</span><div class="val">${v == null ? '–' : fmt(v, m.dec)} <small>${m.unit}</small></div><div class="muted">${m.sum ? 'ultimi 7 giorni' : last ? (last.d === today() ? 'oggi' : fdate(last.d, { day: 'numeric', month: 'short' })) : 'nessun dato'}</div>${spark(m)}</a>`;
  }).join('') + '</div>';

  const old = stale();
  if (old.length) o += `<h2>Da aggiornare</h2><div class="list">${old.map(({ m, n }) => `<button type="button" class="row" data-act="${m.tx ? 'addtx' : 'today'}">${badge(m.id, m.color)}<span class="mid">${m.name}<br><span class="muted">Nessun dato da ${n === 1 ? '1 giorno' : n + ' giorni'}</span></span><span class="end">Aggiungi</span>${glyph('avanti')}</button>`).join('')}</div>`;
  if (!isEmpty()) o += budgetCard();
  const due = deadlines();
  o += '<h2>In arrivo</h2>' + (due.length ? '<div class="list">' + due.slice(0, 5).map(x => `<a class="row" href="#/s/${x.sec.id}">${x.bday ? badge('regalo', 'pink') : badge(x.sec.id, x.sec.color)}<span class="mid">${esc(x.it.titolo)}<br><span class="muted">${fdate(x.d)}</span></span><span class="end ${x.d < today() ? 'late' : ''}">${when(x.d)}</span>${glyph('avanti')}</a>`).join('') + '</div>' : '<p class="muted">Nessuna scadenza o compleanno nei prossimi 60 giorni.</p>');

  o += '<h2>Tutto su di me</h2><div class="grid3">' + SECTIONS.map(s => {
    const n = (S.items[s.id] || []).length;
    return `<a class="sec" href="#/s/${s.id}">${badge(s.id, s.color, true)}${s.name}<span class="n">${s.single ? 'i miei dati' : n === 1 ? '1 voce' : n + ' voci'}</span></a>`;
  }).join('') + '</div>';
  return o + quickCard();
}

let range = 30;
function metric(m) {
  const t = today(), all = series(m.id), upto = all.filter(p => p.d <= t);
  const from = range ? shift(t, 1 - range) : upto[0]?.d || t;
  const pts = upto.filter(p => p.d >= from), last = upto[upto.length - 1];
  const vs = pts.map(p => p.v), sum = vs.reduce((a, b) => a + b, 0);
  let o = head(m.name, last ? `Ultimo dato: ${fdate(last.d)}` : '', badge(m.id, m.color, true));
  o += `<div style="--accent:var(--${m.color})"><div class="card"><div class="hero">${last ? fmt(last.v, m.dec) : '–'} <small>${m.unit}</small></div><p class="muted">${trend(m)}${m.sum ? ' (totale)' : ' (media)'}</p></div>`;
  o += '<div class="ranges" role="group" aria-label="Periodo">' + [[7, '7 g'], [30, '30 g'], [90, '90 g'], [365, '1 anno'], [0, 'Tutto']].map(([r, l]) => `<button type="button" data-range="${r}" aria-pressed="${r === range}">${l}</button>`).join('') + '</div>';
  o += '<div class="card">' + (pts.length ? `<div class="readout">Tocca il grafico per leggere un giorno</div>${chart(m, pts, from, t)}` : '<p class="muted">Nessun dato in questo periodo.</p>') + '</div></div>';
  if (pts.length) o += `<div class="grid3">${[[m.sum ? 'Totale' : 'Media', m.sum ? sum : sum / vs.length], ['Minimo', Math.min(...vs)], ['Massimo', Math.max(...vs)]].map(([l, v]) => `<div class="tile"><span class="lab">${l}</span><div class="num">${fmt(v, m.dec)}</div></div>`).join('')}</div>`;
  if (m.tx) return o + txPage(from, t);
  o += '<button class="btn" data-act="today">Registra un giorno</button>';
  if (all.length) o += '<h2>Registrazioni</h2><p class="muted">Tocca una riga per correggerla.</p><div class="list">' + all.slice().reverse().map(p => `<button type="button" class="row" data-day="${p.d}"><span class="mid">${fdate(p.d)}</span><span class="end">${fmt(p.v, m.dec)} ${m.unit}</span>${glyph('avanti')}</button>`).join('') + '</div>';
  return o;
}

const txList = list => `<div class="list">${list.map(x => `<button type="button" class="row" data-tx="${esc(x.id)}"><span class="mid">${esc(x.nota || x.cat)}<br><span class="muted">${x.nota ? x.cat + ' · ' : ''}${fdate(x.d)}</span></span><span class="end">${fmt(x.importo, 2)} €</span>${glyph('avanti')}</button>`).join('')}</div>`;
function txPage(from, to) {
  const list = S.spese.filter(x => x.d >= from && x.d <= to).sort((a, b) => b.d.localeCompare(a.d)), c = byCat(list);
  return '<button class="btn" data-act="addtx">Aggiungi una spesa</button><a class="btn alt" href="#/budget">Budget mensile</a>' + (c.length ? `<h2>Per categoria</h2>${catBars(c)}<h2>Movimenti</h2>${txList(list)}` : '');
}

function section(sec) {
  if (sec.single) return head(sec.name, '', badge(sec.id, sec.color, true)) + `<form data-form="single" data-sec="${sec.id}" novalidate>${fields(sec, S[sec.id])}<button class="btn">Salva</button></form>`;
  const items = (S.items[sec.id] || []).slice();
  if (sec.id === 'diario' || sec.id === 'lavoro') items.sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  else items.sort((a, b) => (a.scadenza || '9').localeCompare(b.scadenza || '9') || a.titolo.localeCompare(b.titolo, 'it'));
  let sub = '';
  if (sec.id === 'abbonamenti' && items.length) {
    const div = { Mensile: 1, Trimestrale: 3, Annuale: 12 };
    sub = `In media ${fmt(items.reduce((a, i) => a + (num(i.importo) || 0) / (div[i.tipo] || 1), 0), 2)} € al mese`;
  }
  let o = head(sec.name, sub, badge(sec.id, sec.color, true)) + '<button class="btn" data-act="add" style="margin:0 0 18px">Aggiungi</button>';
  if (!items.length) return o + '<p class="muted">Ancora nessuna voce.</p>';
  return o + '<div class="list">' + items.map(i => {
    const d = i.scadenza || i.compleanno || i.data;
    const info = [i.tipo, i.importo && `${i.importo} €`, i.telefono].filter(Boolean).join(' · ');
    const pr = Math.max(0, Math.min(100, num(i.progresso) || 0));
    return `<button type="button" class="row" data-item="${esc(i.id)}"><span class="mid">${esc(i.titolo)}${info ? `<br><span class="muted">${esc(info)}</span>` : ''}${i.note ? `<br><span class="muted note">${esc(i.note.length > 140 ? i.note.slice(0, 140) + '…' : i.note)}</span>` : ''}${sec.id === 'obiettivi' ? `<div class="meter"><i style="width:${pr}%"></i></div>` : ''}</span><span class="end">${d ? fdate(d) : ''}${sec.id === 'obiettivi' ? `${d ? '<br>' : ''}${fmt(pr)}%` : ''}</span>${glyph('avanti')}</button>`;
  }).join('') + '</div>';
}

function backup() {
  return head('Altro', 'Avvisi, voce e backup', badge('altro', 'gray', true)) +
    `<div class="list">${[['goals', 'Obiettivi del giorno', 'obiettivi', 'pink'], ['budget', 'Budget mensile', 'spese', 'green'], ['week', 'Riepilogo settimanale', 'settimana', 'violet'], ['cerca', 'Cerca', 'cerca', 'blue']].map(([h, l, i, c]) => `<a class="row" href="#/${h}">${badge(i, c)}<span class="mid">${l}</span>${glyph('avanti')}</a>`).join('')}</div><h2>Avvisi</h2><div class="group"><label>${badge('campana', 'red')}<span>Avvisami dopo</span><select data-pref="alert">${ALERTS.map(([v, l]) => `<option value="${v}" ${v === S.prefs.alert ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <p class="muted">Se un dato non viene aggiornato, l’avviso compare nella Home quando apri l’app. Per una notifica anche ad app chiusa, chiedi a Siri: “Ricordami ogni giorno alle 21 di aggiornare l’agenda”.</p>
    <h2>Voce</h2><div class="group"><label>${badge('mic', 'blue')}<span>Microfono</span><select data-pref="voice"><option value="auto">Diretto</option><option value="tastiera" ${S.prefs.voice === 'tastiera' ? 'selected' : ''}>Della tastiera</option></select></label></div>
    <p class="muted">Con “Diretto” l’audio può essere elaborato dai server di Apple o del browser. “Della tastiera” usa la dettatura dell’iPhone. La frase viene poi interpretata solo sul dispositivo.</p>
    <h2>Backup</h2><p class="muted">${S.lastBackup ? `Ultimo backup: ${fdate(S.lastBackup)}` : 'Nessun backup ancora fatto'}</p><form class="card" data-form="export" novalidate><b>Salva una copia</b><p class="muted">Crea un file cifrato da tenere sul PC o in File. Senza la password il file non si può recuperare: conservala nell’app Password.</p>
    <div class="group"><label><span>Password</span><input type="password" name="pw" placeholder="almeno 10 caratteri" autocomplete="new-password"></label><label><span>Ripeti</span><input type="password" name="pw2" placeholder="stessa password" autocomplete="new-password"></label></div><button class="btn">Crea backup</button></form>
    <form class="card" data-form="import" novalidate><b>Ripristina una copia</b><p class="muted">Sostituisce tutti i dati presenti su questo dispositivo.</p>
    <div class="group"><label class="file"><span>File di backup</span><input type="file" name="file"></label><label><span>Password</span><input type="password" name="pw" placeholder="del backup" autocomplete="off"></label></div><button class="btn alt">Ripristina</button></form>
    <div class="card"><b>Dove sono i miei dati</b><p class="muted">Solo nell’archivio di questa app, su questo dispositivo. I dati salvati non vengono inviati online. L’archivio non ha un PIN proprio: chi apre il telefono sbloccato può leggerlo, quindi non salvarci password, PIN o dati delle carte.</p><p class="muted">Eliminando l’app dalla schermata Home si perdono anche i dati.</p><button class="btn del" data-act="wipe">Cancella tutti i dati</button></div>`;
}

/* ---------- Moduli ---------- */
function fields(sec, v = {}) {
  return '<div class="group">' + sec.fields.map(([k, l, t]) => {
    const x = esc(v[k]);
    if (Array.isArray(t)) return `<label><span>${l}</span><select name="${k}">${t.map(q => `<option value="${q}" ${q === (v[k] ?? t[0]) ? 'selected' : ''}>${q || 'Non indicato'}</option>`).join('')}</select></label>`;
    if (t === 'area') return `<label class="area"><span>${l}</span><textarea name="${k}">${x}</textarea></label>`;
    return `<label><span>${l}</span><input name="${k}" value="${x}" autocomplete="off" ${t === 'num' ? 'inputmode="decimal"' : `type="${t || 'text'}"`}></label>`;
  }).join('') + '</div>';
}
function readFields(sec, form) {
  const o = {};
  for (const [k, l, t] of sec.fields) {
    const v = form.elements[k].value.trim();
    if (!v) continue;
    if (t === 'num' && !(num(v) >= 0)) { toast(`Controlla il campo “${l}”: serve un numero`); return null; }
    o[k] = v;
  }
  if (!sec.single && !o.titolo) { toast(`Compila il campo “${sec.fields[0][1]}”`); return null; }
  return o;
}
const sheet = $('#sheet');
function openSheet(html) { sheet.innerHTML = html.replace('<h2>', '<h2 tabindex="-1" autofocus>'); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function itemSheet(sec, it) {
  openSheet(`<h2>${it ? 'Modifica' : 'Aggiungi'}: ${sec.name}</h2><form data-form="item" data-sec="${sec.id}" data-id="${esc(it?.id)}" novalidate>${fields(sec, it || (sec.id === 'diario' ? { data: today() } : {}))}<button class="btn">Salva</button><button type="button" class="btn alt" data-act="close">Annulla</button>${it ? '<button type="button" class="btn del" data-act="delitem">Elimina</button>' : ''}</form>`);
}
function daySheet(d) {
  const v = S.days[d] || {};
  openSheet(`<h2>Come è andata?</h2><form data-form="day" novalidate><div class="group"><label><span>Giorno</span><input type="date" name="giorno" value="${d}" max="${today()}"></label></div><div class="group">${DAILY.map(m => `<label>${badge(m.id, m.color)}<span>${m.name} <small>${m.unit}</small></span><input aria-label="${m.name} (${m.unit})" placeholder="–" name="${m.id}" inputmode="decimal" autocomplete="off" value="${v[m.id] === undefined ? '' : String(v[m.id]).replace('.', ',')}"></label>`).join('')}</div><p class="muted">Compila solo quello che vuoi. Un campo vuoto non viene registrato.</p><button class="btn">Salva</button><button type="button" class="btn alt" data-act="close">Annulla</button></form>`);
}

const catOptions = c => Object.keys(CATS).map(k => `<option ${k === c ? 'selected' : ''}>${k}</option>`).join('');
const comma = n => n == null ? '' : String(n).replace('.', ',');
function txSheet(x) {
  openSheet(`<h2>${x ? 'Modifica spesa' : 'Nuova spesa'}</h2><form data-form="tx" data-id="${esc(x?.id)}" novalidate><div class="group"><label><span>Importo <small>€</small></span><input name="importo" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${comma(x?.importo)}"></label><label><span>Categoria</span><select name="cat">${catOptions(x?.cat || 'Altro')}</select></label><label><span>Descrizione</span><input name="nota" autocomplete="off" value="${esc(x?.nota)}"></label><label><span>Giorno</span><input type="date" name="quando" max="${today()}" value="${x?.d || today()}"></label></div><button class="btn">Salva</button><button type="button" class="btn alt" data-act="close">Annulla</button>${x ? '<button type="button" class="btn del" data-act="deltx">Elimina</button>' : ''}</form>`);
}
const amount = v => { const n = num(v); return n > 0 && n <= 1e6 ? Math.round(n * 100) / 100 : null; };

/* ---------- Inserimento a voce ---------- */
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
let rec = null;
function voiceSheet() {
  openSheet(`<h2>Dimmi tutto</h2><p class="muted" id="vstate"></p><textarea id="vtext" class="say" rows="3" aria-label="Frase da interpretare" placeholder="Spesa 3 euro quaderno, categoria hobby"></textarea>${Rec ? `<button type="button" class="btn alt listen" data-act="listen">${glyph('mic')}<span>Ascolta</span></button>` : ''}<div id="preview"></div><button type="button" class="btn alt" data-act="close">Annulla</button>`);
  preview();
  if (Rec && S.prefs.voice === 'auto') listen(); else keyboard();
}
function keyboard() {
  $('#vstate').textContent = 'Tocca il microfono della tastiera e parla, oppure scrivi.';
  $('#vtext').focus();
}
function listen() {
  if (rec) { rec.stop(); return; }
  const r = rec = new Rec(), mine = () => rec === r && $('#vtext');
  const label = t => { const b = $('.listen'); if (b) { b.querySelector('span').textContent = t; b.classList.toggle('on', t === 'Fine'); } };
  let failed = false;
  r.lang = 'it-IT'; r.interimResults = true; r.continuous = false;
  r.onresult = e => { if (!mine()) return; $('#vtext').value = [...e.results].map(x => x[0].transcript).join(' ').trim(); preview(); };
  r.onerror = e => {
    if (!mine() || e.error === 'aborted') return;
    failed = true;
    if (e.error === 'no-speech') $('#vstate').textContent = 'Non ho sentito nulla. Tocca Ascolta per riprovare.';
    else {
      if (e.error === 'service-not-allowed') commit(s => { s.prefs.voice = 'tastiera'; });
      $('#vstate').textContent = e.error === 'not-allowed' ? 'Microfono non autorizzato. Tocca il campo e usa il microfono della tastiera.' : 'Ascolto diretto non disponibile. Tocca il campo e usa il microfono della tastiera.';
    }
  };
  r.onend = () => { if (!mine()) return; rec = null; label('Ascolta'); if (!failed) $('#vstate').textContent = $('#vtext').value ? 'Controlla e salva.' : 'Tocca Ascolta per parlare.'; };
  $('#vstate').textContent = 'Ti ascolto…'; label('Fine');
  try { r.start(); } catch (e) { rec = null; label('Ascolta'); keyboard(); }
}
function preview() {
  const text = $('#vtext').value, box = $('#preview');
  if (!text.trim()) { box.innerHTML = '<p class="muted">Puoi dire, per esempio:</p><ul class="muted ex"><li>“Ho comprato un quaderno a 3 euro, categoria hobby”</li><li>“Ho dormito 7 ore e mezza, umore 8”</li><li>“Ieri 8000 passi e peso 74 e 5”</li><li>“Diario: oggi giornata splendida”</li></ul>'; return; }
  const { date, entries } = parseSpeech(text);
  if (!entries.length) { box.innerHTML = '<p class="muted">Non ho riconosciuto dati. Di’ prima la categoria e poi il valore, per esempio “umore 7”.</p>'; return; }
  box.innerHTML = `<form data-form="voice" novalidate><div class="group"><label><span>Giorno</span><input type="date" name="quando" max="${today()}" value="${date || ''}"></label></div>${entries.map((e, i) => {
    if (e.id === 'diario') return `<div class="group" data-entry="diario"><label class="area">${badge('diario', 'yellow')}<textarea name="n${i}" aria-label="Testo del diario">${esc(e.note)}</textarea></label></div>`;
    const m = METRICS.find(x => x.id === e.id), old = !m.tx && S.days[date]?.[m.id];
    return `<div class="group" data-entry="${m.id}"><label>${badge(m.id, m.color)}<span>${m.name} <small>${m.unit}</small></span><input name="v${i}" inputmode="decimal" autocomplete="off" placeholder="manca il valore" value="${comma(e.value)}"></label>${m.tx ? `<label><span>Categoria</span><select name="c${i}">${catOptions(e.cat)}</select></label><label><span>Descrizione</span><input name="n${i}" autocomplete="off" value="${esc(e.note)}"></label>` : old !== undefined && old !== false ? `<p class="muted repl">Sostituisce il valore attuale: ${fmt(old, m.dec)}</p>` : ''}</div>`;
  }).join('')}<button class="btn">Salva</button></form>`;
}
async function saveVoice(f) {
  const d = f.elements.quando.value, day = {}, tx = [], notes = [];
  if (!isDate(d) || d > today()) return toast('Scegli un giorno valido, non futuro');
  for (const [i, g] of [...f.querySelectorAll('[data-entry]')].entries()) {
    const id = g.dataset.entry, note = f.elements['n' + i]?.value.trim() || '';
    if (id === 'diario') { if (note) notes.push(note); continue; }
    const m = METRICS.find(x => x.id === id), raw = f.elements['v' + i].value;
    if (m.tx) {
      const v = amount(raw); if (v === null) return toast('Controlla l’importo della spesa');
      tx.push({ id: uid(), d, importo: v, cat: f.elements['c' + i].value, nota: note });
    } else {
      const n = num(raw); if (!(n >= m.min && n <= m.max)) return toast(`${m.name}: serve un numero tra ${fmt(m.min)} e ${fmt(m.max)}`);
      day[id] = n;
    }
  }
  const ok = await commit(s => {
    if (Object.keys(day).length) s.days[d] = { ...s.days[d], ...day };
    s.spese.push(...tx);
    if (notes.length) (s.items.diario ||= []).push(...notes.map(note => ({ id: uid(), titolo: note.length > 40 ? note.slice(0, 40) + '…' : note, data: d, note })));
  });
  if (ok) { sheet.close(); render(); toast('Salvato'); }
}

/* ---------- Backup cifrato (AES-GCM, chiave PBKDF2) ---------- */
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function key(pw, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encrypt(state, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt), new TextEncoder().encode(JSON.stringify(state)));
  return JSON.stringify({ app: 'agenda-personale', v: 1, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(c)) });
}
async function decrypt(text, pw) {
  const f = JSON.parse(text);
  if (f.app !== 'agenda-personale' || f.v !== 1) throw new Error('formato');
  const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(f.iv) }, await key(pw, un64(f.salt)), un64(f.data));
  return clean(JSON.parse(new TextDecoder().decode(p)));
}
let readyFile = null;

/* ---------- Dati di esempio ---------- */
function demo() {
  const s = empty(), t = today(); s.demo = true;
  s.profilo = { nome: 'Alex', cognome: 'Esempio', nascita: '1990-05-14', altezza: '175', sangue: '0+' };
  for (let i = 89; i >= 0; i--) {
    const w = Math.sin(i / 5), r = Math.sin(i * 12.9898) * 0.5;
    s.days[shift(t, -i)] = { peso: +(74 + i * 0.03 + r * 0.6).toFixed(1), sonno: +(7 + w * 0.6 + r).toFixed(1), umore: Math.round(7 + w + r * 2), passi: Math.round(7500 + w * 1500 + r * 4000) };
    if (i < 4) delete s.days[shift(t, -i)].umore; // mostra come funziona l'avviso
    const [cat, nota] = [['Cibo', 'Supermercato'], ['Trasporti', 'Benzina'], ['Hobby', 'Quaderno'], ['Cibo', 'Pizza'], ['Svago', 'Cinema']][i % 5];
    s.spese.push({ id: uid(), d: shift(t, -i), importo: +(22 + r * 30 + (i % 7 === 0 ? 35 : 0)).toFixed(2), cat, nota });
  }
  s.prefs.goals = { passi: 6000, sonno: 6.5, umore: null, spese: 60 };
  s.prefs.budget = { total: 1000, cats: { Cibo: 350, Svago: 200 } };
  const add = (k, a) => { s.items[k] = a.map(x => ({ id: uid(), ...x })); };
  add('documenti', [{ titolo: 'Carta d’identità', scadenza: shift(t, 40), tipo: 'Portafoglio' }]);
  add('salute', [{ titolo: 'Controllo dentista', tipo: 'Visita', scadenza: shift(t, 12) }]);
  add('persone', [{ titolo: 'Sam', tipo: 'Amicizia', compleanno: '1992' + shift(t, 5).slice(4), regali: 'Un libro' }]);
  add('abbonamenti', [{ titolo: 'Palestra', importo: '35', tipo: 'Mensile', scadenza: shift(t, 9) }, { titolo: 'Musica', importo: '120', tipo: 'Annuale', scadenza: shift(t, 100) }]);
  add('obiettivi', [{ titolo: 'Leggere 12 libri', progresso: '60', scadenza: shift(t, 90) }]);
  add('diario', [{ titolo: 'Una bella giornata', data: t, note: 'Passeggiata al parco e cena in compagnia.' }]);
  return s;
}

/* ---------- Navigazione ed eventi ---------- */
const route = () => { const [, a, b] = location.hash.split('/'); return { a, sec: a === 's' && SECTIONS.find(s => s.id === b), m: a === 'm' && METRICS.find(m => m.id === b) }; };
const PAGES = { backup, goals: goalsPage, budget: budgetPage, week: weekPage, cerca: searchPage };
function render(top) {
  const r = route();
  $('#app').innerHTML = r.sec ? section(r.sec) : r.m ? metric(r.m) : PAGES[r.a] ? PAGES[r.a]() : home();
  if (r.m) bindChart(r.m);
  document.querySelectorAll('#tabs a').forEach(a => { if (a.getAttribute('href') === (location.hash || '#/')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (top) { scrollTo(0, 0); const a = $('#app'); a.classList.remove('enter'); void a.offsetWidth; a.classList.add('enter'); }
}
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); weekOff = 0; render(true); if (route().a === 'cerca') $('#q').focus(); });
$('#quick').addEventListener('click', () => daySheet(today()));
$('#voice').addEventListener('click', voiceSheet);
sheet.addEventListener('close', () => { const r = rec; rec = null; r?.abort(); });

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act],[data-range],[data-day],[data-item],[data-tx],[data-q],[data-week]');
  if (!b) return;
  if (b.dataset.range) { range = Number(b.dataset.range); return render(); }
  if (b.dataset.day) return daySheet(b.dataset.day);
  if (b.dataset.q) return quick(b);
  if (b.dataset.week) { weekOff = Math.min(0, weekOff + Number(b.dataset.week)); return render(); }
  if (b.dataset.tx) return txSheet(S.spese.find(x => x.id === b.dataset.tx));
  if (b.dataset.item) { const sec = SECTIONS.find(s => s.id === b.dataset.sec) || route().sec; return itemSheet(sec, S.items[sec.id].find(i => i.id === b.dataset.item)); }
  const act = b.dataset.act;
  if (act === 'close') sheet.close();
  if (act === 'today') daySheet(today());
  if (act === 'addtx') txSheet();
  if (act === 'listen') listen();
  if (act === 'deltx' && confirm('Eliminare questa spesa? Non si può annullare.')) {
    const { id } = b.closest('form').dataset;
    if (await commit(s => { s.spese = s.spese.filter(x => x.id !== id); })) { sheet.close(); render(); toast('Spesa eliminata'); }
  }
  if (act === 'add') itemSheet(route().sec);
  if (act === 'demo' && isEmpty()) { const d = demo(); if (await commit(s => Object.assign(s, d))) render(true); }
  if (act === 'wipe' && confirm(S.demo ? 'Cancellare tutto, compresi eventuali dati che hai aggiunto agli esempi?' : 'Cancellare definitivamente tutti i dati da questo dispositivo? Non si può annullare.')) {
    const n = empty(); if (await commit(s => Object.assign(s, n))) { location.hash = '#/'; render(true); toast('Dati cancellati'); }
  }
  if (act === 'delitem' && confirm('Eliminare questa voce? Non si può annullare.')) {
    const f = b.closest('form'), { sec, id } = f.dataset;
    if (await commit(s => { s.items[sec] = s.items[sec].filter(i => i.id !== id); })) { sheet.close(); render(); toast('Voce eliminata'); }
  }
  if (act === 'savefile' && readyFile) {
    try {
      if (navigator.canShare?.({ files: [readyFile] })) await navigator.share({ files: [readyFile] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(readyFile); a.download = readyFile.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    } catch (err) { return toast('Backup non salvato'); }
    if (await commit(s => { s.lastBackup = today(); })) { sheet.close(); render(); toast('Controlla che il file sia dove l’hai salvato'); }
  }
});

document.addEventListener('input', e => { if (e.target.id === 'vtext') preview(); if (e.target.id === 'q') { query = e.target.value; $('#results').innerHTML = results(); } });
document.addEventListener('change', async e => {
  const p = e.target.dataset.pref;
  if (p && await commit(s => { s.prefs[p] = p === 'alert' ? Number(e.target.value) : e.target.value; })) toast('Salvato');
  if (e.target.name === 'giorno' && isDate(e.target.value)) daySheet(e.target.value); });

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, kind = f.dataset.form, sec = SECTIONS.find(s => s.id === f.dataset.sec);
  if (kind === 'single') { const o = readFields(sec, f); if (o && await commit(s => { s[sec.id] = o; })) { toast('Salvato'); } }
  if (kind === 'item') {
    const o = readFields(sec, f); if (!o) return;
    const id = f.dataset.id;
    if (await commit(s => { const a = s.items[sec.id] ||= []; if (id) a[a.findIndex(i => i.id === id)] = { ...o, id }; else a.push({ ...o, id: uid() }); })) { sheet.close(); render(); toast('Salvato'); }
  }
  if (kind === 'voice') return saveVoice(f);
  if (kind === 'goals' || kind === 'budget') return savePrefs(kind, f);
  if (kind === 'tx') {
    const v = amount(f.elements.importo.value), d = f.elements.quando.value, id = f.dataset.id;
    if (v === null) return toast('Inserisci un importo maggiore di zero');
    if (!isDate(d) || d > today()) return toast('Scegli un giorno valido, non futuro');
    const x = { id: id || uid(), d, importo: v, cat: f.elements.cat.value, nota: f.elements.nota.value.trim() };
    if (await commit(s => { if (id) s.spese[s.spese.findIndex(y => y.id === id)] = x; else s.spese.push(x); })) { sheet.close(); render(); toast('Spesa salvata'); }
  }
  if (kind === 'day') {
    const d = f.elements.giorno.value, o = {};
    if (!isDate(d) || d > today()) return toast('Scegli un giorno valido, non futuro');
    for (const m of DAILY) {
      const v = f.elements[m.id].value.trim(); if (!v) continue;
      const n = num(v);
      if (!(n >= m.min && n <= m.max)) return toast(`${m.name}: inserisci un numero tra ${fmt(m.min)} e ${fmt(m.max)}`);
      o[m.id] = n;
    }
    if (await commit(s => { if (Object.keys(o).length) s.days[d] = o; else delete s.days[d]; })) { sheet.close(); render(); toast('Giornata salvata'); }
  }
  if (kind === 'export' || kind === 'import') {
    if (!globalThis.crypto?.subtle) return toast('Il backup richiede un indirizzo https');
    const pw = f.elements.pw.value, btn = f.querySelector('.btn');
    if (kind === 'export') {
      if (pw.length < 10) return toast('Usa almeno 10 caratteri');
      if (pw !== f.elements.pw2.value) return toast('Le due password non coincidono');
      btn.disabled = true;
      try {
        readyFile = new File([await encrypt(S, pw)], `agenda-backup-${today()}.json`, { type: 'application/json' });
        f.reset();
        openSheet('<h2>Backup pronto</h2><p class="muted">Salvalo in File, poi copialo anche sul PC.</p><button class="btn" data-act="savefile">Salva il file</button><button class="btn alt" data-act="close">Annulla</button>');
      } catch (err) { toast('Creazione del backup non riuscita'); }
      btn.disabled = false;
    } else {
      const file = f.elements.file.files[0]; if (!file) return toast('Scegli il file di backup');
      btn.disabled = true;
      try {
        const n = await decrypt(await file.text(), pw);
        if (confirm('Sostituire tutti i dati attuali con quelli del backup?')) { n.lastBackup = S.lastBackup; if (await commit(s => Object.assign(s, n))) { location.hash = '#/'; render(true); toast('Dati ripristinati'); } }
      } catch (err) { toast('Password errata o file non valido'); }
      btn.disabled = false;
    }
  }
});

(async () => {
  try {
    db = await openDb();
    const old = await load() || {};
    S = { ...empty(), ...old, prefs: { ...empty().prefs, ...old.prefs } };
    if (Object.values(S.days).some(v => v.spese !== undefined)) await commit(migrate);
    navigator.storage?.persist?.().catch(() => {});
    render();
  } catch (e) { $('#app').innerHTML = '<div class="card"><b>Archivio non disponibile</b><p>Se usi la navigazione privata, disattivala e riapri l’app.</p></div>'; $('#quick').disabled = $('#voice').disabled = true; }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
