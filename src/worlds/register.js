// Il registro dei rischi come cartella di lavoro: cinque fogli collegati, formule visibili, voti e stati modificabili.
// from = passo in cui un foglio o una colonna entra nel file: serve a mostrarlo mentre si costruisce
import { col, nm } from './risk.js';

const low = s => s[0].toLowerCase() + s.slice(1), L = n => String.fromCharCode(65 + n);
// Una riga per ogni contromisura. f = voti che abbassa
const MIS = [
  { r: 'A', f: ['Facilità'], who: 'IT', by: '29/01/2027', s: 2, ok: 'Accesso con la sola password provato e respinto' },
  { r: 'A', f: ['Esposizione'], who: 'IT', by: '10/02/2027', s: 1, ok: '' },
  { r: 'A', f: ['Operativo', 'Economico'], who: 'IT', by: '05/02/2027', s: 2, ok: 'Verbale: server ripristinato in un giorno' },
  { r: 'A', f: ['Legale'], who: 'Ufficio legale', by: '10/02/2027', s: 0, ok: '' },
  { r: 'B', f: ['Facilità'], who: 'IT', by: '26/02/2027', s: 1, ok: '' },
  { r: 'B', f: ['Esposizione'], who: 'IT', by: '09/04/2027', s: 0, ok: '' },
  { r: 'B', f: ['Economico', 'Legale'], who: 'Progettazione', by: '19/03/2027', s: 0, ok: '' },
];
const ST = ['Da fare', 'In corso', 'Fatto'], SIGN = ['In attesa', 'Firmato'];
const OWN = ['Responsabile progettazione', 'Responsabile acquisti', 'Responsabile progettazione'];
const ASSET = [
  { t: 'Server dei progetti', own: 'Responsabile progettazione', v: [4, 5, 4], w: ['I contratti con i clienti vietano di diffondere i disegni.', 'Un disegno alterato può portare un errore nel prodotto.', '40 persone non possono lavorare.'], go: 'Subito' },
  { t: 'Posta elettronica', own: 'Responsabile IT', v: [4, 3, 3], w: ['Contiene offerte e dati personali.', 'Un messaggio strano si può verificare con una telefonata.', 'Per qualche giorno si lavora con il telefono.'], go: 'Dopo' },
  { t: 'Sito web', own: 'Responsabile marketing', v: [1, 3, 2], w: ['È pubblico, non c’è nulla da nascondere.', 'Una pagina modificata danneggia l’immagine.', 'Un giorno di fermo non blocca il lavoro.'], go: 'Dopo' },
];
const G = { v: ['Valore', '#fde3c8'], id: ['Il rischio', '#d7e5fb'], p: ['Probabilità', '#fde3c8'], i: ['Impatto', '#e6dcfa'], r: ['Risultato', '#fbd9d6'], g: ['Gestione', '#d2eedc'] };

export function register({ PF, IF, RISKS, prob, imp }, ro = false) { // ro = sola lettura, con le misure ancora da iniziare
  let D; // i dati restano gli stessi tra pannello e finestra grande
  const reset = () => { D = { p: RISKS.map(r => [...r.p]), i: RISKS.map(r => [...r.i]), p2: RISKS.map(r => [...(r.p2 || r.p)]), i2: RISKS.map(r => [...(r.i2 || r.i)]), s: MIS.map(m => ro ? 0 : m.s), sig: [0, 0, 1] }; };
  reset();
  const names = MIS.map((m, n) => RISKS.find(r => r.id === m.r).m[MIS.slice(0, n).filter(x => x.r === m.r).length]);
  // Un voto dopo le misure è un valore se una misura lo tocca, altrimenti è un collegamento al voto di prima
  const linked = (r, t, j) => { const a = RISKS[r][t + '2']; return !a || a[j] === RISKS[r][t][j]; };
  const after = (r, t) => D[t + '2'][r].map((v, j) => linked(r, t, j) ? D[t][r][j] : v);
  const todo = r => MIS.filter((m, n) => m.r === RISKS[r].id && D.s[n] < 2).length;
  const R0 = r => prob(D.p[r]) * imp(D.i[r]), R2 = r => prob(after(r, 'p')) * imp(after(r, 'i'));
  const state = r => R2(r) <= 6 && !todo(r) && D.sig[r] ? 'Chiuso' : 'Aperto';
  const lev = q => `=SE(${q}<=6;"Accettabile";SE(${q}<=12;"Da trattare";"Inaccettabile"))`;
  const F = { p: PF, i: IF }, rng = (r, a, b) => Array.from({ length: b - a + 1 }, (_, n) => [r + 1, a + n]);

  const vote = (r, t, j) => { const v = D[t][r][j], f = F[t][j], o = RISKS[r][t][j], w = RISKS[r][t + 'w'][j];
    return v === null ? { v: 'n.a.', c: 'num', note: w + ' Un testo non entra nella media.' } : { v, c: 'num', opt: [1, 2, 3, 4, 5], set: x => (D[t][r][j] = x), cur: v, say: `<b>${v}</b> vuol dire: ${low(f.l[v - 1])}.`, note: v === o ? w : `Hai cambiato il voto: nell’esempio era ${o}. In un registro vero qui scriveresti la nuova prova.` }; };
  const voteAfter = (r, t, j, c0) => { const v = after(r, t)[j], f = F[t][j]; if (linked(r, t, j)) return { v: v === null ? 'n.a.' : v, c: 'num', f: `=Registro!${L(c0)}${r + 2}`, note: 'Nessuna misura lo abbassa: il voto è collegato a quello di prima.' };
    const m = MIS.findIndex(x => x.r === RISKS[r].id && x.f.includes(f.n)); return { v, c: 'num', opt: [1, 2, 3, 4, 5], set: x => (D[t + '2'][r][j] = x), cur: v, say: `<b>${v}</b> vuol dire: ${low(f.l[v - 1])}.`, note: `Lo abbassa la misura “${names[m]}”.` }; };
  const vh = (t, w, from) => F[t].map(f => ({ h: f.n, g: t, w: 88, from, d: f.q + ' Voto da 1 a 5, letto sul foglio Scale. La prova va nella nota della cella.', who: w }));

  const SH = {
    Asset: {
      from: 2, intro: 'Una riga per ogni cosa da proteggere. Dice da dove cominciare.',
      cols: [
        { h: 'Asset', g: 'id', w: 110, d: 'Che cosa vogliamo proteggere: un sistema, un archivio, un servizio.', who: 'CISO' },
        { h: 'Proprietario', g: 'id', w: 130, d: 'Chi ne risponde e può dire quanto vale.', who: 'Direzione' },
        ...[['Riservatezza', 'E se lo legge un estraneo?', 98], ['Integrità', 'E se qualcuno lo modifica?', 78], ['Disponibilità', 'E se non è raggiungibile?', 98]].map(([h, d, w]) => ({ h, g: 'v', w, d: d + ' Voto da 1 a 5.', who: 'Proprietario' })),
        { h: 'Valore', g: 'r', w: 70, d: 'Il voto più alto dei tre. Non entra nel calcolo del rischio, serve solo a dare la precedenza.', who: 'Formula' },
        { h: 'Si analizza', g: 'g', w: 90, d: 'L’ordine di lavoro. In questo esempio si parte dal server, gli altri due arrivano dopo.', who: 'CISO' },
      ],
      rows: () => ASSET.map((a, r) => [{ v: a.t }, { v: a.own }, ...a.v.map((v, j) => ({ v, c: 'num', note: a.w[j] })), { v: Math.max(...a.v), c: 'num fx', f: `=MAX(C${r + 2}:E${r + 2})`, dep: rng(r, 2, 4) }, { v: a.go }]),
    },
    Scale: null, // riempito sotto, qui solo per l'ordine delle schede
    Registro: {
      from: 3,
      intro: 'Una riga per ogni rischio. È il foglio che si guarda in riunione.',
      cols: [
        { h: 'ID', g: 'id', w: 40, d: 'Un codice che non cambia mai. Serve a collegare gli altri fogli.', who: 'CISO' },
        { h: 'Asset', g: 'id', w: 110, d: 'Che cosa vogliamo proteggere.', who: 'CISO' },
        { h: 'Minaccia', g: 'id', w: 130, d: 'Chi o che cosa può causare il danno.', who: 'CISO e IT' },
        { h: 'Debolezza', g: 'id', w: 150, d: 'Che cosa permette alla minaccia di riuscire. È ciò che le misure correggono.', who: 'IT' },
        { h: 'Danno', g: 'id', w: 175, d: 'Che cosa succede all’azienda, in parole semplici.', who: 'Chi usa l’asset' },
        { h: 'Proprietario', g: 'id', w: 130, d: 'La persona che risponde del rischio e può accettarlo. Un ruolo solo, mai “tutti”.', who: 'Direzione' },
        ...vh('p', 'IT e cybersecurity', 5), { h: 'Probabilità', from: 5, g: 'p', w: 92, d: 'La media dei quattro voti, arrotondata.', who: 'Formula' },
        ...vh('i', 'Chi subisce il danno', 6), { h: 'Impatto', from: 6, g: 'i', w: 78, d: 'Il voto più alto tra i quattro danni.', who: 'Formula' },
        { h: 'Rischio', from: 7, g: 'r', w: 74, d: 'Probabilità × impatto. Ordina il foglio su questa colonna, dal più alto al più basso.', who: 'Formula' },
        { h: 'Livello', from: 7, g: 'r', w: 110, d: 'Confronta il punteggio con le soglie: fino a 6 accettabile, fino a 12 da trattare, oltre inaccettabile.', who: 'Formula' },
        { h: 'Decisione', from: 8, g: 'g', w: 92, d: 'Ridurre, accettare, trasferire oppure evitare.', who: 'Proprietario' },
        { h: 'Residuo', from: 9, g: 'g', w: 78, d: 'Il punteggio previsto quando tutte le misure saranno in funzione. Arriva dal foglio Residuo.', who: 'Formula' },
        { h: 'Misure aperte', from: 10, g: 'g', w: 78, d: 'Conta le misure di questo rischio non ancora finite, nel foglio Misure.', who: 'Formula' },
        { h: 'Stato', from: 10, g: 'g', w: 78, d: 'Diventa Chiuso solo con tre condizioni: residuo fino a 6, nessuna misura aperta, firma del proprietario. Chiuso non vuol dire dimenticato: resta la data di riesame.', who: 'Formula' },
        { h: 'Riesame', from: 10, g: 'g', w: 98, d: 'Quando si rifà la valutazione. Al massimo dopo un anno, prima se cambia qualcosa.', who: 'CISO' },
      ],
      // fino al passo 6 si vota solo il rischio A, B e C arrivano al passo 7
      rows: k => RISKS.map((x, r) => { const n = r + 2, a = R0(r), t = R2(r); return [
        { v: x.id, c: 'num key' }, { v: 'Server dei progetti', f: '=Asset!A2' }, { v: x.who }, { v: x.vuln }, { v: x.eff }, { v: OWN[r] },
        ...PF.map((_, j) => vote(r, 'p', j)), { v: prob(D.p[r]), c: 'num fx', f: `=ARROTONDA(MEDIA(G${n}:J${n});0)`, dep: rng(r, 6, 9) },
        ...IF.map((_, j) => vote(r, 'i', j)), { v: imp(D.i[r]), c: 'num fx', f: `=MAX(L${n}:O${n})`, dep: rng(r, 11, 14) },
        { v: a, c: 'num ' + col(a), f: `=K${n}*P${n}`, dep: [[r + 1, 10], [r + 1, 15]] }, { v: nm(a), c: col(a), f: lev('Q' + n), dep: [[r + 1, 16]] },
        { v: r === 2 ? 'Accettare' : 'Ridurre' }, { v: t, c: 'num ' + col(t), f: `=Residuo!L${n}` }, { v: todo(r), c: 'num fx', f: `=CONTA.PIÙ.SE(Misure!A:A;A${n};Misure!F:F;"<>Fatto")` },
        { v: state(r), c: state(r) === 'Chiuso' ? 'lo' : '', f: `=SE(E(T${n}<=6;U${n}=0;Residuo!N${n}="Firmato");"Chiuso";"Aperto")`, dep: [[r + 1, 19], [r + 1, 20]] }, { v: '11/01/2028', c: 'num' }].map((e, c) => k < 7 && r && c > 5 ? { v: '' } : e); }),
    },
    Misure: {
      from: 8,
      intro: 'Una riga per ogni contromisura, perché ognuna ha un responsabile e una data. È il piano di trattamento.',
      cols: [
        { h: 'Rischio', g: 'id', w: 66, d: 'Lo stesso ID del foglio Registro. Un rischio può avere molte misure.', who: 'CISO' },
        { h: 'Contromisura', g: 'id', w: 215, d: 'Che cosa si fa, in concreto.', who: 'IT propone' },
        { h: 'Voto che abbassa', g: 'r', w: 120, d: 'Se questa cella resta vuota, la misura non serve per questo rischio.', who: 'CISO' },
        { h: 'Responsabile', g: 'g', w: 120, d: 'Chi la realizza. Può essere diverso dal proprietario del rischio.', who: 'Proprietario' },
        { h: 'Scadenza', g: 'g', w: 98, d: 'Una data vera, così Excel può segnalare i ritardi.', who: 'Responsabile' },
        { h: 'Stato', g: 'g', w: 86, d: 'Da fare, In corso o Fatto. Si sceglie da un elenco, così il conteggio funziona.', who: 'Responsabile' },
        { h: 'Prova che funziona', from: 10, g: 'g', w: 210, d: 'Senza una prova, “Fatto” è solo una promessa. L’auditor guarda questa colonna.', who: 'Responsabile' },
      ],
      rows: st => MIS.map((m, n) => { const r = RISKS.findIndex(x => x.id === m.r), k = todo(r); return [{ v: m.r, c: 'num key' }, { v: names[n] }, { v: m.f.join(', ') }, { v: m.who }, { v: m.by, c: 'num' },
        { v: ST[D.s[n]], c: ['', 'md', 'lo'][D.s[n]], opt: ST, cur: ST[D.s[n]], set: x => (D.s[n] = ST.indexOf(x)), say: st < 10 ? '' : `Sul foglio Registro il rischio ${m.r} ha ora <b>${k}</b> ${k === 1 ? 'misura aperta' : 'misure aperte'}: stato <b>${state(r)}</b>.${!k && state(r) === 'Aperto' ? (R2(r) > 6 ? ' Il residuo è ancora sopra 6.' : ' Manca la firma, nel foglio Residuo.') : ''}` },
        { v: D.s[n] === 2 ? m.ok || 'Prova da allegare' : '' }]; }),
    },
    Residuo: {
      from: 9,
      intro: 'Gli stessi voti, con le misure in funzione. In fondo c’è la firma del proprietario.',
      cols: [
        { h: 'ID', g: 'id', w: 40, d: 'Lo stesso ID del foglio Registro.', who: 'CISO' },
        ...vh('p', 'IT e cybersecurity').map(c => ({ ...c, d: 'Il voto con le misure in funzione. Cambia solo se una misura lo giustifica.' })), { h: 'Probabilità', g: 'p', w: 92, d: 'La stessa formula del foglio Registro.', who: 'Formula' },
        ...vh('i', 'Chi subisce il danno').map(c => ({ ...c, d: 'Il voto con le misure in funzione. Cambia solo se una misura lo giustifica.' })), { h: 'Impatto', g: 'i', w: 78, d: 'La stessa formula del foglio Registro.', who: 'Formula' },
        { h: 'Residuo', g: 'r', w: 78, d: 'Il rischio che resta. Il foglio Registro legge questa cella.', who: 'Formula' },
        { h: 'Livello', g: 'r', w: 110, d: 'Se non è “Accettabile” servono altre misure, oppure una decisione della direzione.', who: 'Formula' },
        { h: 'Firma', from: 10, g: 'g', w: 92, d: 'Il proprietario accetta per iscritto il rischio che resta. In azienda qui si collega il documento firmato.', who: 'Proprietario' },
      ],
      rows: () => RISKS.map((x, r) => { const n = r + 2, p = after(r, 'p'), i = after(r, 'i'), t = R2(r); return [{ v: x.id, c: 'num key' },
        ...PF.map((_, j) => voteAfter(r, 'p', j, 6 + j)), { v: prob(p), c: 'num fx', f: `=ARROTONDA(MEDIA(B${n}:E${n});0)`, dep: rng(r, 1, 4) },
        ...IF.map((_, j) => voteAfter(r, 'i', j, 11 + j)), { v: imp(i), c: 'num fx', f: `=MAX(G${n}:J${n})`, dep: rng(r, 6, 9) },
        { v: t, c: 'num ' + col(t), f: `=F${n}*K${n}`, dep: [[r + 1, 5], [r + 1, 10]] }, { v: nm(t), c: col(t), f: lev('L' + n), dep: [[r + 1, 11]] },
        { v: SIGN[D.sig[r]], c: D.sig[r] ? 'lo' : '', opt: SIGN, cur: SIGN[D.sig[r]], set: v => (D.sig[r] = SIGN.indexOf(v)), say: `Stato del rischio ${x.id} sul foglio Registro: <b>${state(r)}</b>.` }]; }),
    },
  };
  SH.Scale = {
      from: 4, intro: 'Il significato di ogni voto. Chi compila il registro lo tiene aperto accanto.',
      cols: [{ h: 'Voto', g: 'r', w: 52, d: 'Da 1 a 5. Queste definizioni si approvano prima di dare i voti.', who: 'Direzione' }, ...['p', 'i'].flatMap(t => F[t].map(f => ({ h: f.n, g: t, w: 165, d: f.q, who: 'Direzione' })))],
      rows: () => [1, 2, 3, 4, 5].map(v => [{ v, c: 'num key' }, ...[...PF, ...IF].map(f => ({ v: f.l[v - 1] }))]),
  };

  // n = passo a cui è arrivato il file, start = foglio da aprire
  return function mount(host, ui, { big = false, n = 99, start = 'Registro' } = {}) {
    let tab = start, sel = [1, 2], data;
    const cols = () => SH[tab].cols.filter(c => (c.from || 0) <= n), fresh = c => ro && (c.from || SH[tab].from) === n;
    host.innerHTML = `<div class="xl ${big ? 'big-xl' : ''}"><div class="xt" role="group" aria-label="Fogli">${Object.keys(SH).map(t => `<button type="button" data-t="${t}" ${SH[t].from > n ? 'disabled title="Arriva più avanti"' : ''}>${t}</button>`).join('')}</div>
      <p class="small xi"></p><div class="xg" role="group" aria-label="Vai a un gruppo di colonne"></div>
      <div class="xf"><b class="xn"></b><span class="xv"></span></div><div class="xw"></div>
      <div class="xe" role="status"></div><div class="xb">${big ? '' : '<button type="button" class="btn" data-big>Apri la tabella in grande</button>'}${ro ? '' : '<button type="button" class="btn" data-reset>Ripristina l’esempio</button>'}</div></div>`;
    const $ = q => host.querySelector(q), td = (r, c) => $(`[data-c="${r},${c}"]`);
    const at = () => (sel[0] ? data[sel[0] - 1][sel[1]] : { v: cols()[sel[1]].h });
    const paint = first => {
      const old = data, C = cols(); data = SH[tab].rows(n).map(r => r.slice(0, C.length));
      if (ro) data.forEach(r => r.forEach(x => delete x.opt));
      data.forEach((row, r) => row.forEach((x, c) => { const e = td(r + 1, c); e.className = x.c || ''; if (x.opt) e.classList.add('ed'); if (x.note) e.classList.add('nt'); e.textContent = x.v; if (first ? fresh(C[c]) || (ro && n === 7 && tab === 'Registro' && r && c > 5) : old[r][c].v !== x.v) e.classList.add('chg'); }));
      bar();
    };
    const bar = () => {
      const x = at(), k = cols()[sel[1]];
      host.querySelectorAll('.on,.dep').forEach(e => e.classList.remove('on', 'dep')); host.querySelectorAll('[tabindex="0"][data-c]').forEach(e => (e.tabIndex = -1));
      const e = td(...sel); e.classList.add('on'); e.tabIndex = 0; (x.dep || []).forEach(d => td(...d).classList.add('dep'));
      $('.xn').textContent = L(sel[1]) + (sel[0] + 1); $('.xv').textContent = x.f || x.v;
      $('.xe').innerHTML = `<p><b>${k.h}</b> · ${k.who === 'Formula' ? 'la calcola Excel' : 'compila: ' + k.who}</p><p>${k.d}</p>${sel[0] && x.say ? `<p>${x.say}</p>` : ''}${x.opt ? `<div class="xo" role="group" aria-label="Cambia il valore di ${L(sel[1])}${sel[0] + 1}">${x.opt.map(o => `<button type="button" data-o="${o}" aria-pressed="${o === x.cur}">${o}</button>`).join('')}</div>` : ''}${x.note ? `<p class="xnote"><b>Nota della cella.</b> ${x.note}</p>` : ''}`;
    };
    const choose = (r, c, focus) => { sel = [r, c]; bar(); const e = td(r, c); if (focus) e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
    const edit = (x, v) => { x.set(v); paint(); };
    const show = (t, s) => {
      tab = t; sel = s; const { intro } = SH[t], C = cols(), gs = [...new Set(C.map(c => c.g))];
      host.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); $('.xi').textContent = intro;
      $('.xg').innerHTML = C.length < 10 ? '' : gs.map(g => `<button type="button" data-g="${C.findIndex(c => c.g === g)}" style="--g:${G[g][1]}">${G[g][0]}</button>`).join('');
      $('.xw').innerHTML = `<table role="grid" aria-label="Foglio ${t}" style="width:${C.reduce((a, c) => a + c.w, 34)}px"><colgroup><col style="width:34px">${C.map(c => `<col style="width:${c.w}px">`).join('')}</colgroup><thead><tr aria-hidden="true"><th></th>${C.map((_, c) => `<th>${L(c)}</th>`).join('')}</tr></thead><tbody><tr><th>1</th>${C.map((c, j) => `<td class="hd${fresh(c) ? ' new' : ''}" role="columnheader" data-c="0,${j}" tabindex="-1" style="--g:${G[c.g][1]}">${c.h}</td>`).join('')}</tr>${SH[t].rows(n).map((_, r) => `<tr><th>${r + 2}</th>${C.map((_, c) => `<td role="gridcell" data-c="${r + 1},${c}" tabindex="-1"></td>`).join('')}</tr>`).join('')}</tbody></table>`;
      paint(true);
      const w = $('.xw'), f = C.findIndex(fresh); w.scrollLeft = f > 1 ? td(0, f).offsetLeft - 34 - C[0].w : 0; // il foglio si apre sulle colonne nuove
    };
    host.onclick = e => {
      const b = e.target.closest('button'), c = e.target.closest('[data-c]');
      if (c) return choose(...c.dataset.c.split(',').map(Number), true);
      if (!b) return; const d = b.dataset;
      if (d.t) { tab = d.t; show(d.t, [1, Math.max(0, cols().findIndex(fresh))]); }
      else if (d.g) { const w = $('.xw'), h = td(0, +d.g); w.scrollTo({ left: h.offsetLeft - 34 - (+d.g ? cols()[0].w : 0), behavior: ui.calm ? 'auto' : 'smooth' }); sel = [0, +d.g]; bar(); }
      else if (d.o) { const x = at(); edit(x, typeof x.opt[0] === 'number' ? +d.o : d.o); $(`[data-o="${d.o}"]`).focus(); }
      else if ('reset' in d) { reset(); paint(); }
      else if ('big' in d) ui.win('Registro dei rischi', '<div id="xl2"></div>', el => mount(el.querySelector('#xl2'), ui, { big: true, n, start: tab }), () => host.isConnected && mount(host, ui, { n, start: tab }));
    };
    host.onkeydown = e => {
      if (!e.target.closest('[data-c]') || e.ctrlKey || e.metaKey || e.altKey) return; const m = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key], x = at();
      if (m) { e.preventDefault(); e.stopPropagation(); choose(Math.max(0, Math.min(data.length, sel[0] + m[0])), Math.max(0, Math.min(cols().length - 1, sel[1] + m[1])), true); }
      else if (/^[1-5]$/.test(e.key) && x.opt?.length === 5) { e.preventDefault(); edit(x, +e.key); }
    };
    const f = cols().findIndex(fresh); show(tab, [1, f > 0 ? f : ro ? 0 : 2]);
  };
}
