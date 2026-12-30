'use strict';
/* Trasforma una frase italiana in dati. Tutto avviene sul dispositivo. */

/* Categorie di spesa: "names" sono i nomi che si possono dire, "words" gli indizi usati se la categoria non viene detta. */
const CATS = {
  Cibo: { names: ['cibo', 'alimentari', 'mangiare'], words: ['supermercato', 'pane', 'latte', 'pizza', 'ristorante', 'pranzo', 'cena', 'colazione', 'caffe', 'bar', 'gelato', 'frutta', 'verdura', 'panino'] },
  Casa: { names: ['casa'], words: ['affitto', 'bolletta', 'bollette', 'luce', 'gas', 'mobili', 'detersivo'] },
  Trasporti: { names: ['trasporti', 'trasporto', 'auto', 'macchina'], words: ['benzina', 'diesel', 'treno', 'autobus', 'metro', 'taxi', 'parcheggio', 'autostrada', 'biglietto'] },
  Lavoro: { names: ['lavoro', 'ufficio'], words: [] },
  Studio: { names: ['studio', 'scuola', 'universita'], words: ['libro', 'libri', 'corso', 'quaderno', 'penna'] },
  Hobby: { names: ['hobby'], words: [] },
  Svago: { names: ['svago', 'divertimento'], words: ['cinema', 'concerto', 'gioco', 'viaggio', 'teatro'] },
  Salute: { names: ['salute'], words: ['farmacia', 'medicina', 'medicine', 'dentista', 'medico', 'visita', 'palestra'] },
  Vestiti: { names: ['vestiti', 'abbigliamento'], words: ['scarpe', 'maglia', 'maglietta', 'pantaloni', 'giacca'] },
  Regali: { names: ['regali', 'regalo'], words: [] },
  Altro: { names: ['altro'], words: [] }
};
const KEYS = {};
for (const [id, list] of Object.entries({
  peso: 'peso pesato pesavo bilancia', sonno: 'sonno dormito dormo', umore: 'umore', passi: 'passi',
  spese: 'spesa spese speso comprato comprata comprati comprate acquistato pagato costato'
})) for (const w of list.split(' ')) KEYS[w] = id;

const MONTHS = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' ');
const WEEK = 'domenica lunedi martedi mercoledi giovedi venerdi sabato'.split(' ');
const EDGE = new Set('ho hai abbiamo un uno una a per di da del della dello al alla il lo la i gli le e in con su mi è sono era stato stata oggi circa che ne nel nella come'.split(' '));
const fold = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const isNum = w => /^\d+(\.\d+)?$/.test(w);
const r2 = n => String(Math.round(n * 100) / 100);

/* Numeri scritti a parole: "ventitré", "ottomilacinquecento" */
const WORDS = new Map();
(() => {
  const u = ',uno,due,tre,quattro,cinque,sei,sette,otto,nove,dieci,undici,dodici,tredici,quattordici,quindici,sedici,diciassette,diciotto,diciannove'.split(',');
  const t = ',,venti,trenta,quaranta,cinquanta,sessanta,settanta,ottanta,novanta'.split(',');
  const small = n => n < 20 ? u[n] : ((n % 10 === 1 || n % 10 === 8) ? t[Math.floor(n / 10)].slice(0, -1) : t[Math.floor(n / 10)]) + u[n % 10];
  WORDS.set('zero', 0);
  for (let n = 1; n < 1000; n++) {
    const h = Math.floor(n / 100), r = n % 100, s = small(r);
    WORDS.set((h ? (h > 1 ? u[h] : '') + 'cento' : '') + s, n);
    if (h && /^o/.test(s)) WORDS.set((h > 1 ? u[h] : '') + 'cent' + s, n);
  }
  WORDS.delete('uno'); // quasi sempre è un articolo
})();
function wordNum(w) {
  w = fold(w);
  if (WORDS.has(w)) return WORDS.get(w);
  const m = /^(?:mille|(.+)mila)(.*)$/.exec(w);
  if (!m) return null;
  const a = m[1] ? WORDS.get(m[1]) : 1, b = m[2] ? WORDS.get(m[2]) : 0;
  return a === undefined || b === undefined ? null : a * 1000 + b;
}

function normalize(text) {
  let s = text.toLowerCase().replace(/[’']/g, ' ')
    .replace(/€\s*(\d+(?:[.,]\d+)*)/g, '$1 euro').replace(/€/g, ' euro ')
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => r2(+h + m / 60))
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/[,;:!?()"]|\.(?!\d)/g, ' ')
    .replace(/(\d)(?=\p{L})/gu, '$1 ');
  let t = s.split(/\s+/).filter(Boolean).map(w => { const n = wordNum(w); return n === null ? w : String(n); });
  t = t.map((w, i) => /^(un|uno)$/.test(w) && t[i + 1] === 'euro' ? '1' : w === 'uno' && ['umore', 'sonno'].includes(t[i - 1]) ? '1' : w);
  s = ' ' + t.join(' ') + ' ';
  const D = '(\\d+(?:\\.\\d+)?)', end = '(?= )';
  const R = (re, fn) => { s = s.replace(new RegExp(' ' + re + end, 'g'), (...a) => ' ' + fn(...a)); };
  R(D + ' mila', (_, a) => r2(a * 1000));
  R('(\\d+) virgola (\\d+)', (_, a, b) => `${a}.${b}`);
  R(D + '( ore| ora| euro| kg| chili| chilo)? e mezz[oa]', (_, a, u = '') => r2(+a + .5) + u);
  R('(\\d+) euro(?: e)? (\\d{1,2}) centesimi', (_, a, b) => `${a}.${b.padStart(2, '0')} euro`);
  R('(\\d+) euro(?: e)? (\\d{2})(?! euro)', (_, a, b) => `${a}.${b} euro`);
  R('(\\d+) e (\\d{2}) euro', (_, a, b) => `${a}.${b} euro`);
  R('(\\d{1,2}) centesimi', (_, a) => `${r2(a / 100)} euro`);
  R('(\\d+) or[ea] e (\\d{1,2})(?: minuti)?', (_, a, b) => r2(+a + b / 60) + ' ore');
  const kg = (_, a, u, b) => r2(+a + b / (b.length > 2 ? 1000 : b.length > 1 ? 100 : 10)) + ' kg';
  R('(\\d+) (kg|chili|chilo) e (\\d{1,3})(?: grammi| etti)?', kg);
  s = s.replace(/ (peso|pesato) (\d+) e (\d{1,3})(?= )/g, (_, k, a, b) => ` ${k} ${kg(0, a, 0, b)}`);
  return s;
}

/* Toglie dalla frase l'indicazione del giorno e la restituisce come data AAAA-MM-GG */
function takeDate(s, today) {
  const at = n => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - n); return d; };
  let d = at(0), m;
  if ((m = /( l)? altro ?ieri(?= )/.exec(s))) d = at(2);
  else if ((m = / ieri(?= )/.exec(s))) d = at(1);
  else if ((m = / oggi(?= )/.exec(s))) d = at(0);
  else if ((m = new RegExp(`( il)? (\\d{1,2}) (${MONTHS.join('|')})( \\d{4})?(?= )`).exec(s))) {
    const mo = MONTHS.indexOf(m[3]), y = m[4] ? +m[4] : today.getFullYear();
    d = new Date(y, mo, +m[2]);
    if (!m[4] && d > at(0)) d = new Date(y - 1, mo, +m[2]);
    if (d.getMonth() !== mo) d = null;
  } else {
    const w = s.split(' ').find(x => WEEK.includes(fold(x)));
    if (w) { m = new RegExp(` ${w}( scors[oa])?(?= )`).exec(s); d = at((today.getDay() - WEEK.indexOf(fold(w)) + 7) % 7 || 7); }
  }
  const p = n => String(n).padStart(2, '0');
  return { s: m ? s.replace(m[0], '') : s, date: d && `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` };
}

function expense(tok) {
  let t = tok.filter(w => KEYS[fold(w)] !== 'spese');
  let i = t.findIndex((w, k) => isNum(w) && t[k + 1] === 'euro');
  if (i < 0) i = t.findLastIndex(isNum);
  const amount = i < 0 ? null : Number(t[i]);
  if (i >= 0) t.splice(i, t[i + 1] === 'euro' ? 2 : 1);
  let cat = null;
  const byName = w => Object.keys(CATS).find(c => CATS[c].names.includes(fold(w)));
  let c = t.indexOf('categoria');
  if (c >= 0 && t[c + 1] && byName(t[c + 1])) { cat = byName(t[c + 1]); t.splice(c, 2); }
  else if ((c = t.findLastIndex(byName)) >= 0) { cat = byName(t[c]); t.splice(c, 1); }
  else cat = Object.keys(CATS).find(k => t.some(w => CATS[k].words.includes(fold(w)))) || 'Altro';
  t = t.filter(w => w !== 'categoria' && w !== 'euro');
  while (t.length && EDGE.has(t[0])) t.shift();
  while (t.length && EDGE.has(t[t.length - 1])) t.pop();
  const note = t.join(' ');
  return { id: 'spese', value: amount, cat, note: note && note[0].toUpperCase() + note.slice(1) };
}
/* Più importi nella stessa frase: "pane 2 euro e latte 3 euro" */
function expenses(tok) {
  const t = tok.filter(w => KEYS[fold(w)] !== 'spese');
  const at = t.map((w, i) => isNum(w) && t[i + 1] === 'euro' ? i : -1).filter(i => i >= 0);
  if (at.length < 2) return [expense(tok)];
  const first = !t.slice(0, at[0]).some(w => !EDGE.has(w)); // prima l'importo, poi la descrizione
  const cuts = first ? [0, ...at.slice(1), t.length] : [0, ...at.slice(0, -1).map(i => i + 2), t.length];
  return cuts.slice(0, -1).map((a, i) => expense(t.slice(a, cuts[i + 1])));
}

/* Restituisce { date, entries: [{ id, value, cat?, note? }] }; value null = numero non capito */
function parseSpeech(text, now = new Date()) {
  const diary = /^\s*(?:diario|nota)\b[\s:,.]*(.+)/is.exec(text);
  const { s, date } = takeDate(normalize(text), now);
  if (diary) return { date: takeDate(normalize(''), now).date, entries: [{ id: 'diario', note: diary[1].trim()[0].toUpperCase() + diary[1].trim().slice(1) }] };
  let t = s.trim().split(' ').filter(Boolean);
  // "8000 passi" e "7 ore di sonno": la parola chiave va prima del numero
  for (let i = 1; i < t.length; i++) {
    const k = KEYS[t[i]];
    if ((k !== 'passi' && k !== 'sonno') || isNum(t[i + 1] ?? '')) continue;
    let j = i - 1;
    while (j >= 0 && ['di', 'ore', 'ora'].includes(t[j])) j--;
    if (j >= 0 && isNum(t[j]) && !(j > 0 && KEYS[t[j - 1]])) { const [w] = t.splice(i, 1); t.splice(j, 0, w); }
  }
  const kg = t.findIndex((w, i) => isNum(w) && ['kg', 'chili', 'chilo'].includes(t[i + 1]));
  if (kg >= 0 && !t.some(w => KEYS[w] === 'peso')) t.splice(kg, 0, 'peso');

  const seg = [{ id: null, tok: [] }];
  t.forEach((w, i) => {
    const id = KEYS[fold(w)], cur = seg[seg.length - 1];
    if (!id) return cur.tok.push(w);
    // "ho speso 3 euro per la spesa" è una spesa sola: unisce se uno dei due pezzi non ha importo
    let next = t.findIndex((x, k) => k > i && KEYS[fold(x)]); if (next < 0) next = t.length;
    if (id === 'spese' && (!cur.id || cur.id === 'spese') && (!cur.tok.some(isNum) || !t.slice(i + 1, next).some(isNum))) cur.id = 'spese';
    else seg.push({ id, tok: [] });
  });
  const entries = [];
  for (const { id, tok } of seg) {
    if (id === 'spese') entries.push(...expenses(tok));
    else if (!id) { if (tok.includes('euro')) entries.push(...expenses(tok)); }
    else {
      const i = tok.findIndex(isNum);
      entries.push({ id, value: i < 0 ? null : Number(tok[i]) });
      const rest = tok.slice(i + 1);
      if (rest.includes('euro')) entries.push(...expenses(rest.filter((w, k) => k || !['ore', 'ora', 'kg', 'chili'].includes(w))));
    }
  }
  return { date, entries };
}
