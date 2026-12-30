// Risk assessment: scelta dello scenario e scenario 2, "costruirlo da zero" (metodo in stile ISO/IEC 27005)
import { THREE, C, at, box, cyl, grp, gsap } from '../kit.js';
import { arcScene, P } from '../arc.js';
import { card, ul, tip, tbl } from '../html.js';
import { col, nm, grid, pick } from './risk.js';
import { register } from './register.js';

/* ---------- Le scale: ogni numero ha un significato scritto ---------- */
export const PF = [
  { n: 'Esposizione', q: 'Da dove si può raggiungere?', l: ['Isolato, serve la presenza fisica', 'Solo da una rete separata e controllata', 'Da tutta la rete interna', 'Da remoto, ma con un filtro: partner o dispositivi autorizzati', 'Da chiunque su Internet'] },
  { n: 'Facilità', q: 'Quanto è facile riuscirci?', l: ['Bisogna superare più difese indipendenti', 'Difese solide: due fattori, sistemi aggiornati', 'Una sola difesa, con debolezze note', 'Basta un passaggio: una password o un clic', 'Nessuna difesa, o attacco già pronto in rete'] },
  { n: 'Attaccante', q: 'A chi interessa, e con quali mezzi?', l: ['Nessuno ci guadagna', 'Curiosi occasionali', 'Opportunisti con strumenti comuni', 'Gruppi organizzati che colpiscono il settore', 'Una campagna in corso contro di noi'] },
  { n: 'Storia', q: 'È già successo?', l: ['Mai visto nel settore', 'Casi rari nel settore', 'Successo ad aziende simili negli ultimi 3 anni', 'Tentativi contro di noi nell’ultimo anno', 'Riuscito da noi nell’ultimo anno'] },
];
export const IF = [
  { n: 'Economico', q: 'Quanto costa?', l: ['Meno di 10.000 €', 'Da 10.000 a 50.000 €', 'Da 50.000 a 250.000 €', 'Da 250.000 a 1 milione di €', 'Oltre 1 milione di €'] },
  { n: 'Operativo', q: 'Per quanto ci si ferma?', l: ['Meno di 4 ore', 'Fino a 1 giorno', 'Da 1 a 3 giorni', 'Da 3 a 10 giorni', 'Più di 10 giorni'] },
  { n: 'Legale', q: 'Quali obblighi scattano?', l: ['Nessuno', 'Solo annotazione interna', 'Notifica a un’autorità o a un cliente', 'Penali contrattuali o avviso alle persone colpite', 'Sanzione grave o perdita di una certificazione'] },
  { n: 'Persone', q: 'Qualcuno può farsi male?', l: ['Nessun effetto', 'Disagio, nessun ferito', 'Possibili feriti lievi', 'Possibili feriti gravi', 'Possibile perdita di vite'] },
];
const FREQ = ['Meno di una volta ogni 20 anni', 'Una volta ogni 5-20 anni', 'Una volta ogni 2-5 anni', 'Una volta ogni 1-2 anni', 'Più volte all’anno'];

/* ---------- I tre rischi dell'esempio: p/i prima, p2/i2 dopo ---------- */
export const RISKS = [
  { id: 'A', t: 'Ransomware entrato dalla VPN', who: 'Criminalità organizzata', vuln: 'La VPN chiede solo la password', eff: 'Disegni cifrati, progettazione ferma per 5 giorni',
    p: [5, 4, 4, 3], pw: ['La VPN risponde a chiunque su Internet. Fonte: scansione dall’esterno.', 'C’è solo una password, senza secondo fattore. Fonte: configurazione della VPN.', 'Gruppi criminali colpiscono spesso le aziende manifatturiere. Fonte: bollettini di threat intelligence.', 'Due aziende simili colpite negli ultimi 3 anni, da noi mai. Fonte: associazione di settore e registro incidenti.'],
    i: [3, 4, 3, 1], iw: ['232.000 € stimati, vedi il conto al passo 6. Fonte: controllo di gestione.', '5 giorni per ripartire. Fonte: tempo misurato nell’ultima prova di ripristino.', 'Sul server ci sono anche dati personali: può servire la notifica al Garante. Fonte: registro dei trattamenti.', 'Il server non è collegato agli impianti in esercizio. Fonte: schema di rete.'],
    m: ['Secondo fattore (MFA) sulla VPN', 'VPN solo da computer aziendali con certificato', 'Backup scollegato, ripristino provato in un giorno', 'Dati personali spostati in un archivio separato e cifrato'], p2: [4, 2, 4, 3], i2: [2, 2, 2, 1] },
  { id: 'B', t: 'Disegni rubati con l’account di un fornitore', who: 'Concorrente sleale o criminali', vuln: 'Account condiviso, vede tutti i progetti', eff: 'Disegni riservati fuori controllo, contratto violato',
    p: [4, 4, 3, 2], pw: ['I fornitori entrano da remoto, da indirizzi autorizzati.', 'Una sola password, usata da più persone.', 'I disegni hanno un valore, ma solo per pochi.', 'Un caso noto nel settore, diversi anni fa.'],
    i: [4, 1, 4, 1], iw: ['Circa 400.000 € se il cliente non rinnova il contratto.', 'Il lavoro continua.', 'Il contratto prevede penali per la perdita di riservatezza.', 'Nessun effetto diretto.'],
    m: ['Account personali con MFA e scadenza', 'Portale dedicato ai fornitori, separato dal server', 'Ogni fornitore vede solo il proprio progetto'], p2: [2, 2, 3, 2], i2: [3, 1, 3, 1] },
  { id: 'C', t: 'Cartella cancellata per errore', who: 'Una persona distratta', vuln: 'Permessi di cancellazione troppo ampi', eff: 'Si recupera la copia della notte, 3 ore di lavoro perse',
    p: [3, 4, null, 5], pw: ['Tutti gli uffici vedono la cartella.', 'Bastano un clic e una conferma.', 'Non si applica: nessuno lo fa apposta.', 'È successo da noi quattro mesi fa.'],
    i: [1, 1, 1, 1], iw: ['6 persone ferme 3 ore: circa 800 €.', 'La copia notturna si ripristina in 3 ore.', 'Nessun obbligo.', 'Nessun effetto.'], m: [] },
];
export const prob = p => { const v = p.filter(x => x !== null); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); }; // .5 si arrotonda per eccesso, per prudenza
export const imp = i => Math.max(...i);
const mean = p => { const v = p.filter(x => x !== null); return (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2).replace('.', ',').replace(/,?0+$/, ''); };
const A = RISKS[0], pill = v => `<i class="pill ${col(v)}">${v}</i>`, pin = (r, s) => ({ id: r.id, l: prob(s && r.p2 || r.p), i: imp(s && r.i2 || r.i) });
const scale = f => `<details><summary>${f.n}<span>${f.q}</span></summary><ol class="sc">${f.l.map(x => `<li>${x}</li>`).join('')}</ol></details>`;
const why = (F, v, w) => tbl(['Fattore', 'Voto', 'In base a che cosa'], F.map((f, j) => [`<b>${f.n}</b>`, `<b>${v[j] ?? '—'}</b>`, w[j]]));

/* ---------- Calcolatore ---------- */
function calc(el, api) {
  const root = el.querySelector('#rb'); let r = A, aft = false, p, i;
  const row = (f, t, j, v) => `<div class="lv"><p><b id="rb-${t}${j}">${f.n}</b> <span>${f.q}</span></p>${v === null ? '<p class="small">Non si applica: nessuno lo fa apposta. La media si fa sugli altri tre.</p>' : `<div class="lvb" role="group" aria-labelledby="rb-${t}${j}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-f="${t}${j}" data-v="${n}">${n}</button>`).join('')}</div><p class="small" id="rb-d${t}${j}"></p>`}</div>`;
  const upd = () => {
    const l = prob(p), m = imp(i), v = l * m, ex = [aft ? r.p2 : r.p, aft ? r.i2 : r.i], same = ex[0].every((x, j) => x === p[j]) && ex[1].every((x, j) => x === i[j]);
    root.querySelector('#rb-out').innerHTML = `<p class="score ${col(v)}"><span>${l} × ${m}</span> = <b>${v}</b> <em>${nm(v)}</em></p>`;
    root.querySelector('#rb-mx').innerHTML = grid([{ id: 'Tu', l, i: m }], 'Tu');
    root.querySelector('#rb-hp').textContent = `Probabilità: la media è ${mean(p)}, quindi ${l}`; root.querySelector('#rb-hi').textContent = `Impatto: conta il voto più alto, ${m}`;
    root.querySelectorAll('[data-f]').forEach(b => { const [t, j] = b.dataset.f, cur = (t === 'p' ? p : i)[j]; b.setAttribute('aria-pressed', +b.dataset.v === cur); });
    [['p', PF, p, ex[0]], ['i', IF, i, ex[1]]].forEach(([t, F, x, e]) => F.forEach((f, j) => { const d = root.querySelector(`#rb-d${t}${j}`); if (d) d.textContent = `${x[j]}: ${f.l[x[j] - 1]}.${x[j] !== e[j] ? ` Nell’esempio era ${e[j]}.` : ''}`; }));
    [['#rb-pre', !aft], ['#rb-post', aft]].forEach(([q, on]) => root.querySelector(q).setAttribute('aria-pressed', same && on));
    api?.you?.(l, m);
  };
  const load = () => { p = [...(aft ? r.p2 : r.p)]; i = [...(aft ? r.i2 : r.i)]; };
  const draw = () => {
    load(); root.innerHTML = `<label class="fld" for="rb-sel">Rischio di partenza</label><select id="rb-sel">${RISKS.map((x, n) => `<option value="${n}" ${x === r ? 'selected' : ''}>${x.id} · ${x.t}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Valori dell’esempio"><button type="button" id="rb-pre">Prima</button><button type="button" id="rb-post" ${r.p2 ? '' : 'disabled'}>${r.p2 ? 'Dopo le contromisure' : 'Accettato così'}</button></div>
      <div id="rb-out" role="status"></div><div id="rb-mx"></div>
      <h3 id="rb-hp"></h3>${PF.map((f, j) => row(f, 'p', j, p[j])).join('')}<h3 id="rb-hi"></h3>${IF.map((f, j) => row(f, 'i', j, i[j])).join('')}${r.m.length ? '<h3>Contromisure dell’esempio</h3>' + ul(...r.m) : ''}`;
    root.querySelector('#rb-sel').onchange = e => { r = RISKS[+e.target.value]; aft = false; draw(); root.querySelector('#rb-sel').focus(); };
    [['#rb-pre', false], ['#rb-post', true]].forEach(([q, v]) => (root.querySelector(q).onclick = () => { aft = v; load(); upd(); }));
    root.querySelectorAll('[data-f]').forEach(b => (b.onclick = () => { const [t, j] = b.dataset.f; (t === 'p' ? p : i)[j] = +b.dataset.v; upd(); }));
    upd();
  }; draw();
}

/* ---------- Registro in forma di foglio di calcolo ---------- */
const sheet = register({ PF, IF, RISKS, prob, imp }), draft = register({ PF, IF, RISKS, prob, imp }, true);
// Il file mentre nasce: passo -> [foglio da aprire, che cosa si aggiunge]
const FILE = {
  2: ['Asset', 'Il file nasce con il foglio <b>Asset</b>. Il server dei progetti ha il valore più alto, quindi si comincia da lì.'],
  3: ['Registro', 'Si apre il foglio <b>Registro</b>. Ogni pezzo della frase ha la sua colonna, da A a F. I voti mancano ancora.'],
  4: ['Scale', 'Si aggiunge il foglio <b>Scale</b>. Chi dà i voti lo tiene aperto accanto.'],
  5: ['Registro', 'Nel Registro arrivano le colonne da <b>G</b> a <b>K</b>. Si compila la riga del rischio A: quattro voti a mano, la media la fa Excel.'],
  6: ['Registro', 'Si aggiungono le colonne da <b>L</b> a <b>P</b>. Anche qui quattro voti a mano, poi Excel prende il più alto.'],
  7: ['Registro', 'Si votano allo stesso modo anche B e C. Le colonne <b>Q</b> e <b>R</b> sono solo formule: rischio e livello, con il colore.'],
  8: ['Misure', 'Nuovo foglio <b>Misure</b>, con una riga per ogni contromisura. Nel Registro si aggiunge la colonna <b>S</b>, Decisione.'],
  9: ['Residuo', 'Nuovo foglio <b>Residuo</b>: qui i voti sono quelli finali, dopo il secondo giro. Il risultato torna da solo nella colonna <b>T</b> del Registro.'],
  10: ['Registro', 'Ultime colonne del Registro, da <b>U</b> a <b>W</b>: misure aperte, stato, riesame. Nel foglio Residuo compare la firma, nel foglio Misure la prova.'],
};

/* ---------- Passi ---------- */
const steps = [
  { st: 0, title: 'Preparare il terreno', docs: ['Perimetro', 'Metodologia'], html: card({ what: 'Prima dei numeri servono quattro decisioni. Senza, ognuno valuterebbe una cosa diversa.', who: 'CISO, IT, progettazione, acquisti, legale. La direzione decide la soglia.', docs: 'Perimetro e metodologia di valutazione', req: 'ISO 27001 cl. 6.1.2 a), ISO/IEC 27005', more: tbl(['Decisione', 'Nel nostro esempio'], [['Che cosa valutiamo?', 'Il <b>server dei progetti</b> e chi vi accede'], ['Chi partecipa?', 'Chi lo usa, chi lo gestisce, chi risponde dei danni'], ['Con quale metodo?', 'Probabilità × impatto, voti da 1 a 5'], ['Quanto rischio accettiamo?', 'Fino a <b>6</b> su 25']]) }) },
  { st: 1, title: 'Scegliere l’asset e dargli un valore', docs: ['Inventario asset'], html: card({ what: 'L’asset è ciò che vogliamo proteggere. Il suo valore si misura con tre domande: riservatezza, integrità, disponibilità.', who: 'Il responsabile della progettazione, proprietario dell’asset', docs: 'Inventario degli asset con classificazione', req: 'A 5.9, A 5.12', more: tbl(['Domanda', 'Voto', 'In base a che cosa'], [['<b>Riservatezza</b><br>E se lo legge un estraneo?', '<b>4</b>', 'I contratti con i clienti vietano di diffondere i disegni'], ['<b>Integrità</b><br>E se qualcuno lo modifica?', '<b>5</b>', 'Un disegno alterato può portare un errore nel prodotto'], ['<b>Disponibilità</b><br>E se non è raggiungibile?', '<b>4</b>', '40 persone non possono lavorare']]) + tip('Questi voti <b>non entrano nella formula</b>. Servono a decidere quali asset analizzare per primi.') }) },
  { st: 2, title: 'Scrivere il rischio in una frase', docs: ['Elenco rischi'], html: card({ what: 'Un rischio ben scritto contiene sempre quattro pezzi. Se ne manca uno, non si riesce a dargli un voto.', docs: 'Elenco dei rischi, ognuno con un proprietario', req: 'ISO 27001 cl. 6.1.2 c)', more: '<p class="q">Qualcuno sfrutta una debolezza, colpisce un asset e causa un danno.</p>' + '<p>L’asset è sempre lo stesso: il server dei progetti. Seguiremo da vicino il rischio <b>A</b>.</p>' }) },
  { st: 3, title: 'Fissare le scale prima dei numeri', gate: true, docs: ['Scale approvate'], html: card({ what: 'Che cosa vuol dire “4”? Lo si scrive prima, così due persone diverse arrivano allo stesso voto.', docs: 'Scale di probabilità e impatto', gate: 'Scale approvate prima di calcolare il primo rischio', req: 'ISO 27001 cl. 6.1.2 b)', more: `<h3>Probabilità: quattro fattori</h3>${PF.map(scale).join('')}<p>Si fa la <b>media</b>, perché ogni fattore rende l’attacco un po’ più o un po’ meno probabile.</p><h3>Impatto: quattro tipi di danno</h3>${IF.map(scale).join('')}<p>Si prende il <b>voto più alto</b>. Con la media, un danno gravissimo sparirebbe in mezzo a tre danni lievi.</p>${tip('Le soglie in euro dipendono dall’azienda: 200.000 € pesano molto per una piccola impresa e poco per una multinazionale. Fattori, media e massimo sono una scelta di questo esempio: la ISO 27005 non impone una formula.')}` }) },
  { st: 4, title: 'Dare il voto alla probabilità', docs: ['Prove raccolte'], fx: (tl, c) => { tl.call(() => c.refs.t.pop(A.p, tl), null, 1.2).fromTo(c.refs.m.scale, { x: 0.001 }, { x: 1, duration: 0.9, ease: 'power2.out' }, 3.2); }, html: card({ what: 'Rischio A, ransomware dalla VPN. Per ogni fattore si cerca una prova, poi si legge il voto sulla scala.', who: 'IT e cybersecurity', docs: 'Voti con la fonte accanto', req: 'ISO 27001 cl. 6.1.2 d)', more: why(PF, A.p, A.pw) + `<p class="score hi"><span>(5 + 4 + 4 + 3) ÷ 4</span> = <b>4</b> <em>Probabilità</em></p><h3>La controprova</h3><p>Si traduce il voto in una frequenza e ci si chiede: è credibile?</p>${tbl(['Voto', 'Vuol dire circa'], FREQ.map((f, n) => [n === 3 ? '<b>4</b>' : n + 1, n === 3 ? `<b>${f}</b>` : f]))}` }) },
  { st: 5, title: 'Dare il voto all’impatto', docs: ['Stima dei danni'], fx: (tl, c) => { tl.call(() => c.refs.t.pop(A.i, tl), null, 1.2).fromTo(c.refs.s.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'back.out(2)' }, 3.2); }, html: card({ what: 'Stesso rischio, altra domanda: se succede davvero, quanto fa male? Si guarda il caso peggiore realistico.', who: 'Chi paga le conseguenze: progettazione, amministrazione, legale', docs: 'Stima dei danni', req: 'ISO 27001 cl. 6.1.2 d)', more: why(IF, A.i, A.iw) + `<p class="score hi"><span>Il più alto tra 3, 4, 3, 1</span> = <b>4</b> <em>Impatto</em></p><h3>Il conto dei 232.000 €</h3>${tbl(['Voce', 'Calcolo', 'Euro'], [['Persone ferme', '40 × 5 giorni × 8 ore × 45 €', '72.000'], ['Specialisti esterni', 'Preventivo', '60.000'], ['Penali per ritardo', 'Dal contratto', '100.000'], ['<b>Totale</b>', '', '<b>232.000</b>']])}` }) },
  { st: 6, title: 'Calcolare e confrontare con la soglia', docs: ['Matrice rischi'], fx: (tl, c) => c.refs.drop(tl), html: card({ what: 'Ora la moltiplicazione è la parte facile. Il risultato si confronta con la soglia decisa all’inizio.', docs: 'Matrice dei rischi, ordine di priorità', req: 'ISO 27001 cl. 6.1.2 e)', more: '<p class="q">Rischio A = 4 × 4 = 16</p>' + grid(RISKS.map(r => pin(r))) + tbl(['Rischio', 'P × I', 'Decisione'], [[`<b>A</b> Ransomware`, `4 × 4 = ${pill(16)}`, 'Inaccettabile: si agisce subito'], ['<b>B</b> Disegni rubati', `3 × 4 = ${pill(12)}`, 'Da trattare: si pianifica'], ['<b>C</b> Cartella cancellata', `4 × 1 = ${pill(4)}`, 'Accettabile: si registra']]) + `<h3>Da dove vengono i voti di B e C</h3>${RISKS.slice(1).map(r => `<details><summary>${r.id} · ${r.t}</summary>${why(PF, r.p, r.pw)}<p>Media ${mean(r.p)}, quindi probabilità <b>${prob(r.p)}</b>.</p>${why(IF, r.i, r.iw)}<p>Voto più alto: impatto <b>${imp(r.i)}</b>.</p></details>`).join('')}` }) },
  { st: 7, title: 'Scegliere le contromisure', docs: ['Piano trattamento', 'SoA'], html: card({ what: 'Si guarda quali voti pesano di più e si cerca una misura che abbassi proprio quelli.', who: 'IT propone, il proprietario del rischio decide', docs: 'Piano di trattamento, Dichiarazione di Applicabilità', req: 'ISO 27001 cl. 6.1.3', more: tbl(['Voto da abbassare', 'Contromisura', 'Annex A'], [['Facilità 4', 'Secondo fattore (MFA)', '8.5'], ['Esposizione 5', 'VPN solo da computer aziendali', '8.1, 8.20'], ['Operativo 4', 'Backup scollegato e provato', '8.13'], ['Attaccante 4', 'Nessuna: i criminali non dipendono da noi', '—'], ['Storia 3', 'Nessuna: il passato non cambia', '—']]) + `<h3>Conviene?</h3><p>La controprova in euro: danno stimato × volte all’anno.</p>${tbl(['', 'Calcolo', 'All’anno'], [['Oggi', '232.000 € × 0,5', '116.000 €'], ['Dopo', '34.400 € × 0,25', '8.600 €'], ['Costo delle misure', 'Licenze, backup, ore di lavoro', '35.000 €']])}<p>Si evitano circa 107.000 € di perdite attese spendendone 35.000. È un ordine di grandezza, non una previsione.</p>` }) },
  { st: 7, title: 'Ricalcolare: il rischio residuo', docs: ['Rischio residuo'], fx: (tl, c) => { tl.call(() => c.refs.t.set([3, 3]), null, 1.6).call(() => k0(c, C.yellow), null, 1.6).call(() => c.refs.t.set([3, 2]), null, 4.2).call(() => k0(c, C.green), null, 4.2); }, html: card({ what: 'Si rifanno gli stessi conti con le contromisure in funzione. Cambiano solo i voti che una misura tocca davvero.', docs: 'Rischio residuo', req: 'ISO 27001 cl. 6.1.3 f)', more: tbl(['Fattore', 'Prima', 'Dopo', 'Perché'], [['Esposizione', '5', '<b>4</b>', 'Entrano solo i computer aziendali'], ['Facilità', '4', '<b>2</b>', 'La password da sola non basta più'], ['Attaccante', '4', '4', 'Non cambia'], ['Storia', '3', '3', 'Non cambia'], ['<b>Probabilità</b>', '<b>4</b>', '<b>3</b>', 'Media 3,25'], ['Economico', '3', '<b>2</b>', '34.400 €: un giorno fermo più gli specialisti'], ['Operativo', '4', '<b>2</b>', 'Si riparte in un giorno, tempo provato'], ['Legale', '3', '3', 'I dati personali sono ancora lì'], ['Persone', '1', '1', 'Non cambia'], ['<b>Impatto</b>', '<b>4</b>', '<b>3</b>', 'Ora comanda il voto legale']]) + `<p class="score md"><span>3 × 3</span> = <b>9</b> <em>Ancora sopra 6</em></p><h3>Secondo giro</h3><p>Il voto che tiene alto l’impatto è quello <b>legale</b>. Si spostano i dati personali in un archivio separato e cifrato: il voto scende a 2, e con lui l’impatto.</p><p class="score lo"><span>3 × 2</span> = <b>6</b> <em>Accettabile</em></p><p class="small">Il furto dei disegni è un rischio diverso e si valuta a parte: è il rischio B.</p>` }) },
  { st: 8, title: 'Registrare, approvare, riesaminare', gate: true, docs: ['Registro rischi', 'Accettazione'], html: card({ what: 'Il registro raccoglie tutto: voti, prove, decisioni, responsabili e date. È il documento che l’auditor chiederà.', who: 'Il proprietario del rischio firma, il CISO tiene il registro', docs: 'Registro dei rischi, accettazione del rischio residuo', gate: 'Rischio residuo accettato per iscritto dal proprietario', req: 'ISO 27001 cl. 6.1.3 f), 8.2, 8.3', more: '<h3>Quando si rifà</h3>' + ul('Almeno una volta all’anno', 'Dopo un incidente', 'Quando cambia qualcosa: un nuovo fornitore, il passaggio al cloud', 'Quando cambia una prova: per esempio esce una falla della VPN') }) },
  { st: 8, title: 'Il file completo: usarlo ogni mese', docs: ['Registro.xlsx'], fx: (tl, c) => c.refs.table(tl), mount: (el, api, ui) => sheet(el.querySelector('#xl'), ui), html: '<p class="sum">È l’8 febbraio e alcune misure sono già finite. Ora puoi cambiare voti, stati e firme: il resto si ricalcola.</p><div id="xl"></div>' + card({ what: 'La valutazione si fa in riunione, ma vive in un file. Una riga per ogni rischio, una colonna per ogni informazione, e le formule fanno i conti.', who: 'Il CISO tiene il file, ogni proprietario aggiorna le proprie righe', docs: 'Registro dei rischi, piano di trattamento', req: 'ISO 27001 cl. 6.1.3, 7.5, 8.2, 8.3', more: '<h3>Come si usa</h3><ol><li><b>Rischio nuovo:</b> si aggiunge una riga con un nuovo ID.</li><li><b>Voti:</b> si scrivono gli otto numeri, con la prova nella nota della cella.</li><li><b>Priorità:</b> si ordina la colonna Rischio dal più alto al più basso.</li><li><b>Misure:</b> ognuna ha la sua riga nel foglio Misure, con responsabile e scadenza.</li><li><b>Riunione mensile:</b> si filtra Stato = Aperto e si guardano solo quelle righe.</li><li><b>Chiusura:</b> misure finite, residuo fino a 6 e firma del proprietario.</li></ol><h3>Quattro funzioni di Excel che evitano errori</h3>' + tbl(['Funzione', 'A che cosa serve'], [['<b>Convalida dati</b>', 'Nei voti si può scrivere solo un numero da 1 a 5, negli stati solo una voce dell’elenco'], ['<b>Formattazione condizionale</b>', 'Il punteggio diventa verde, giallo o rosso da solo'], ['<b>Proteggi foglio</b>', 'Nessuno cancella una formula per sbaglio'], ['<b>Blocca riquadri</b>', 'ID e intestazioni restano visibili mentre si scorre']]) + tip('Il registro elenca i punti deboli dell’azienda. Va tenuto in una cartella con <b>accesso limitato</b> e con lo storico delle versioni. Quando i rischi diventano centinaia, molte aziende passano a un software dedicato, chiamato GRC: le colonne restano quasi le stesse.') }) },
  { st: 6, title: 'Prova tu: cambia i voti', html: '<p class="lead">Scegli un rischio e modifica i voti. Il punteggio e il segnalino sul plastico si spostano subito.</p><div id="rb"></div>', mount: calc },
];
steps.forEach((s, j) => {
  const f = FILE[j + 1]; if (!f) return; const e = s.html.indexOf('</p>') + 4; // subito dopo la frase introduttiva
  s.html = `${s.html.slice(0, e)}<h3>Il file Excel a questo punto</h3><p>${f[1]}</p><div id="xl"></div>${s.html.slice(e)}`;
  s.mount = (el, api, ui) => draft(el.querySelector('#xl'), ui, { n: j + 1, start: f[0] });
});
const k0 = (c, color) => c.burst(7, 0, 2.6, 0.3, color);

/* ---------- Plastico ---------- */
// Torri di cubetti: tanti cubetti quanti sono i punti del voto
const LV = v => v > 3 ? C.red : v > 2 ? C.yellow : C.green;
function towers(k, g, names, vals, { gap = 1.6, x = 0, w = 0.95, z = 0 } = {}) {
  const T = names.map((n, j) => {
    const m = k.own(new THREE.MeshStandardMaterial({ roughness: 0.55 })), t = at(grp(cyl(0.05, 0.05, 2.35, C.steel)), x + (j - (names.length - 1) / 2) * gap, 0, z), b = [0, 1, 2, 3, 4].map(q => box(w, 0.4, w, m, 0, q * 0.45, 0, 0.07));
    t.add(...b, at(k.plate(n, { w: Math.min(gap - 0.1, 1.5), h: 0.42, bg: C.ink, fg: '#fff', size: 0.27 }), 0, 0.28, w / 2 + 0.32)); g.add(t); return { m, b };
  });
  const set = v => T.forEach(({ m, b }, j) => { m.color.set(LV(v[j])); b.forEach((q, n) => (q.visible = n < v[j])); });
  const pop = v => { set(v); T.forEach(({ b }, j) => b.forEach((q, n) => q.visible && k.tw(gsap.from(q.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, delay: j * 0.35 + n * 0.09, ease: 'back.out(2)' })))); };
  set(vals); return { set, pop };
}
const cell = (l, i) => [(l - 3) * 0.86, 0.12 + l * i * 0.045, (3 - i) * 0.68 + 0.15];
const token = (k, t, c) => grp(cyl(0.035, 0.035, 0.75, C.ink), at(k.plate(t, { w: 0.62, h: 0.52, bg: c, fg: '#fff', size: 0.42 }), 0, 0.95, 0));

const stations = [
  { name: 'Contesto', build(k, g) { P.meeting(k, g, { x: -1.1, shirts: [C.orange, C.blue, C.teal, C.dark] }); g.add(at(k.board(['Che cosa?', 'Chi?', 'Soglia: 6'], { w: 2, color: C.green }), 2, 0, -0.8, -0.15)); } },
  { name: 'Asset', build(k, g) { g.add(at(k.rack({ led: C.blue }), -0.5, 0, -0.3), at(k.rack({ led: C.blue }), 0.5, 0, -0.3), at(k.plate('SERVER DEI PROGETTI', { w: 2.6, h: 0.5, bg: C.white, size: 0.32 }), 0, 2.4, 0)); [['R 4', C.orange], ['I 5', C.red], ['D 4', C.orange]].forEach(([t, c], j) => g.add(at(k.plate(t, { w: 0.95, h: 0.6, bg: c, fg: '#fff', size: 0.44 }), -1.2 + j * 1.2, 0.45, 1.25))); g.add(at(k.person({ shirt: C.teal, pose: 'point', seed: 2 }), 2.3, 0, 0.2, -0.7)); } },
  { name: 'Scenario', build(k, g) { const r = at(k.rack({ led: C.red }), 2, 0, -0.2); g.add(at(k.desk({ screen: 'code', shirt: C.ink, hood: C.ink }), -2.1, 0, 0), at(k.lock(C.gold, 1.5), 0.1, 0.3, 0), at(k.plate('VPN', { w: 1.1, h: 0.45, bg: C.ink, fg: '#fff', size: 0.36 }), 0.1, 1.75, 0), r, k.flow([[-1.6, 1.5, 0.4], [0.1, 1.1, 0.8], [1.9, 1.3, 0.4]], { color: C.red, n: 6, speed: 0.3 })); } },
  { name: 'Scale', build(k, g) { ['Probabilità', 'Impatto'].forEach((t, s) => { const x = s ? 1.75 : -1.75; for (let j = 0; j < 5; j++) g.add(box(0.56, 0.3 + j * 0.36, 0.8, [C.green, '#8bbf4a', C.yellow, C.orange, C.red][j], x + (j - 2) * 0.6, 0, -0.2)); g.add(at(k.plate(t, { w: 2, h: 0.46, bg: C.ink, fg: '#fff', size: 0.34 }), x, 0.25, 0.75)); }); g.add(at(k.person({ shirt: C.green, pose: 'point', seed: 4 }), 0, 0, 1.2, 0)); } },
  { name: 'Probabilità', build(k, g) { const t = towers(k, g, PF.map(f => f.n), A.p), m = at(grp(box(6.4, 0.06, 0.06, C.ink, 0, 0, 0, 0.02), at(k.plate('MEDIA 4', { w: 1.3, h: 0.42, bg: C.ink, fg: '#fff', size: 0.32 }), 0, 0.32, 0)), 0, 1.78, 0.56); g.add(m); return { t, m }; } },
  { name: 'Impatto', build(k, g) { const t = towers(k, g, IF.map(f => f.n), A.i), s = at(grp(at(k.star(C.gold, 0.3), 0, 0, 0), at(k.plate('IL PIÙ ALTO: 4', { w: 1.9, h: 0.42, bg: C.ink, fg: '#fff', size: 0.3 }), -1.5, 0.05, 0)), -0.8, 2.2, 0); g.add(s); return { t, s }; } },
  { name: 'Matrice', build(k, g) {
    for (let l = 1; l < 6; l++) for (let i = 1; i < 6; i++) { const [x, h, z] = cell(l, i), v = l * i; g.add(box(0.8, h, 0.62, v > 12 ? C.red : v > 6 ? C.yellow : C.green, x, 0, z, 0.05)); }
    const T = RISKS.map(r => { const q = pin(r), t = token(k, r.id, C.ink); t.position.set(...cell(q.l, q.i)); g.add(t); return t; }), you = token(k, 'TU', C.blue); you.visible = false; you.scale.setScalar(1.25); g.add(you);
    return { T, you, drop: tl => T.forEach((t, j) => tl.from(t.position, { y: '+=3', duration: 0.7, ease: 'bounce.out' }, 1.6 + j * 0.45)) };
  } },
  { name: 'Trattamento', build(k, g) { const t = towers(k, g, ['Probabilità', 'Impatto'], [4, 4], { gap: 1.55 }); g.add(at(k.lock(C.gold, 1.5), -2.5, 0.3, 0), at(k.plate('MFA', { w: 1, h: 0.42, bg: C.green, fg: '#fff', size: 0.32 }), -2.5, 0.25, 0.8), at(k.db(C.teal, 1), 2.5, 0, 0), at(k.plate('BACKUP', { w: 1.2, h: 0.42, bg: C.green, fg: '#fff', size: 0.3 }), 2.5, 0.25, 0.8)); return { t }; } },
  { name: 'Registro', build(k, g) { const b = at(k.board(['A   16 → 6', 'B   12 → 6', 'C   4, accettato'], { w: 2.6, color: C.green }), -0.9, 0, -0.6), clock = at(k.clock(0.9), 2.4, 1.7, -0.7), T = at(grp(box(5, 2.25, 0.08, '#fff', 0, 0, 0, 0.04)), -0.95, 0.85, -0.65), Q = []; g.add(b, clock, T); T.visible = false;
    [['ID', 'P', 'I', 'Rischio', 'Residuo', 'Stato'], ...RISKS.map(r => { const v = prob(r.p) * imp(r.i), w = r.p2 ? prob(r.p2) * imp(r.i2) : v; return [r.id, prob(r.p), imp(r.i), v, w, r.p2 ? 'Aperto' : 'Chiuso']; })].forEach((row, y) => row.forEach((t, x) => { const hot = y && (x === 3 || x === 4), q = at(k.plate(String(t), { w: 0.75, h: 0.46, bg: !y ? '#187f48' : hot ? { hi: C.red, md: C.yellow, lo: C.green }[col(t)] : '#eef1f0', fg: !y || (hot && col(t) !== 'md') ? '#fff' : C.ink, size: y ? 0.27 : 0.2, both: false, depth: 0.05 }), -2.02 + x * 0.81, 1.9 - y * 0.52, 0.07); Q.push(q); T.add(q); })); ppl(k, g, [1.3, 0.3, -0.5, { shirt: C.teal, pose: 'talk' }], [2.4, 0.5, -0.9, { shirt: C.dark, pose: 'stand' }]);
    const swap = on => { T.visible = on; b.visible = clock.visible = g.children[0].visible = !on; }; return { swap, table: tl => { swap(true); Q.forEach((q, n) => tl.from(q.scale, { x: 0.001, y: 0.001, duration: 0.35, ease: 'back.out(1.8)' }, 0.5 + n * 0.09)); } }; } },
];
const ppl = (k, g, ...l) => l.forEach(([x, z, ry, o], i) => g.add(at(k.person({ seed: i * 2 + x + 4, ...o }), x, 0, z, ry)));
const scene = arcScene({ slab: '#eef3ea', accent: C.green, path: 'road', token: k => k.crate(C.gold, 0.85), view: { t: [0, 0.6, -6.6], r: 26.5, az: 0, el: 40 }, stations, steps, reset(c) { const M = c.S[6].refs; M.you.visible = false; M.T.forEach((t, j) => { const q = pin(RISKS[j]); t.visible = true; t.position.set(...cell(q.l, q.i)); }); c.S[7].refs.t.set([4, 4]); c.S[8].refs.swap(false); } });

const build = {
  id: 'risk/costruire', parent: 'risk', title: 'Costruire un risk assessment da zero', short: 'Da zero', color: '#3f6d3c', accent: C.green, time: '25 min', top: pick('risk/costruire'),
  summary: 'Un solo server, tre rischi. Passo dopo passo si vede da dove arriva ogni numero, fino alla firma finale.',
  html: `<p>L’azienda è la stessa dello scenario 1, inventata: 120 persone, produce sistemi di segnalamento. Qui però non si guarda l’impianto, ma il <b>server dove l’azienda conserva i disegni</b>.</p>
  <h3>In base a che cosa si danno i voti</h3><p>Un voto senza una prova è un’opinione. Ecco dove si cercano le prove:</p>${tbl(['Domanda', 'Dove si trova la risposta'], [['È raggiungibile?', 'Scansioni, schema di rete, inventario'], ['È facile da attaccare?', 'Report di vulnerabilità, configurazioni, penetration test'], ['A chi interessa?', 'Threat intelligence, CSIRT, associazioni di settore'], ['È già successo?', 'Registro degli incidenti, log, casi pubblici'], ['Quanto costa?', 'Amministrazione, contratti, BIA'], ['Quali obblighi?', 'Ufficio legale, registro dei trattamenti']])}
  <h3>Il metodo in tre righe</h3>${ul('<b>Probabilità</b>: media di quattro fattori', '<b>Impatto</b>: il più alto tra quattro tipi di danno', '<b>Rischio</b>: probabilità × impatto, da confrontare con la soglia')}
  ${tip('Metodo, voti e importi sono un esempio didattico. Ogni azienda sceglie i propri, purché siano scritti, motivati e ripetibili.')}`,
  steps,
  build(k, ui) {
    const a = scene(k, ui), R = a.S[6].refs;
    a.you = (l, i) => { const [x, y, z] = cell(l, i), first = !R.you.visible; R.T.forEach(t => (t.visible = false)); R.you.visible = true; if (first) R.you.position.set(x, y, z); else { k.tw(gsap.to(R.you.position, { x, z, duration: 0.6, ease: 'power2.inOut' })); k.tw(gsap.timeline().to(R.you.position, { y: y + 0.9, duration: 0.3, ease: 'power2.out' }).to(R.you.position, { y, duration: 0.3, ease: 'power2.in' })); } };
    return a;
  },
};

/* ---------- Scelta dello scenario ---------- */
const home = {
  id: 'risk', parent: '', title: 'Risk assessment', short: 'Risk assessment', color: '#3f6d3c', accent: C.green, time: '3 min', kids: 'Scegli lo scenario',
  summary: 'Due scenari guidati. Uno mostra un’analisi completa su un impianto, l’altro insegna a costruirne una partendo dal foglio bianco.',
  html: `<h3>Quale scegliere?</h3>${tbl(['', 'Impianto ferroviario', 'Da zero'], [['<b>Oggetto</b>', 'Un impianto con zone e condotti', 'Un server aziendale'], ['<b>Norma</b>', 'IEC 62443-3-2', 'ISO 27001 e ISO/IEC 27005'], ['<b>Risultato</b>', 'SL-T di ogni zona, specifica dei requisiti', 'Registro dei rischi, piano di trattamento'], ['<b>Che cosa impari</b>', 'Come si analizza un sistema intero', 'Come si assegna ogni voto']])}
  ${tip('Se è la prima volta, comincia da <b>Costruire un risk assessment da zero</b>: i numeri dello scenario ferroviario saranno più chiari.', 'Da dove partire')}`,
  build(k, ui) {
    const root = grp(), isl = (x, id, name, sub, b) => { const g = at(grp(cyl(4.3, 4.5, 0.55, '#5c8f57', 0, 0, 0, 64), cyl(4.1, 4.1, 0.06, '#7fae6a', 0, 0.53, 0, 64)), x, 0, 0), inn = at(grp(), 0, 0.58, 0), go = () => ui.go(id); b(inn); g.add(inn, k.label(`<b>${name}</b><span>${sub}</span>`, 0, 4.9, 0, { cls: 'hub', click: go })); k.hot(g, go); root.add(g); };
    isl(-5.4, 'risk/impianto', 'Impianto ferroviario', 'Scenario 1', g => {
      const L = new THREE.LineCurve3(new THREE.Vector3(-3.7, 0, 1.1), new THREE.Vector3(3.7, 0, 1.1)); g.add(k.track(L, false)); g.add(at(k.coach(C.red), 0, 0.25, 1.1, Math.PI / 2));
      g.add(at(k.building({ w: 1.9, h: 2.2, d: 1.5 }), -1.7, 0, -1.6), at(k.rack({ color: C.orange }), 0.5, 0, -1.4), at(k.antenna(3.2), 1.7, 0, -1.8), at(k.signal('green', 1.8), 2.4, 0, 2.3), at(k.tree(0.8), -2.6, 0, 2.4));
    });
    isl(5.4, 'risk/costruire', 'Da zero', 'Scenario 2', g => {
      for (let l = 1; l < 6; l++) for (let i = 1; i < 6; i++) { const v = l * i; g.add(box(0.7, 0.14 + v * 0.05, 0.7, v > 12 ? C.red : v > 6 ? C.yellow : C.green, (l - 3) * 0.76 - 0.5, 0, (3 - i) * 0.76 - 0.6, 0.05)); }
      const t = token(k, '?', C.ink); g.add(t); let n = -1; const S = [[4, 4], [3, 4], [4, 1], [3, 2]]; k.tick(q => { const m = Math.floor(q / 1.8) % 4; if (m === n) return; n = m; const [l, i] = S[m]; k.tw(gsap.to(t.position, { x: (l - 3) * 0.76 - 0.5, y: 0.14 + l * i * 0.05, z: (3 - i) * 0.76 - 0.6, duration: 0.7, ease: 'power2.inOut' })); });
      g.add(at(k.person({ shirt: C.orange, pose: 'point', seed: 1 }), 2.5, 0, 0.4, -1), at(k.person({ shirt: C.blue, pose: 'talk', seed: 5 }), 1.7, 0, 2.2, -2.4));
    });
    [[0, -3.4], [0.4, 3.6], [-10.8, 2.6], [10.9, -2]].forEach(([x, z], i) => root.add(at(k.tree(0.8 + (i % 2) * 0.25), x, 0, z)));
    return { root, kit: k, view: { t: [0, 1, 0], r: 11.4, az: 0, el: 32 } };
  },
};

export { home, build };
