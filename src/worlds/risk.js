// Risk assessment in un'azienda (fittizia) che produce sistemi di segnalamento: IEC 62443-3-2
import { THREE, C, at, box, cyl, grp, glass, gsap } from '../kit.js';
import { card, ul, tip, ex, tbl, kv } from '../html.js';
import { SCENE_RISK } from '../content/stories.js';

// l/i = probabilità e impatto prima, l2/i2 = dopo le contromisure
export const SCEN = [
  { id: 'R1', t: 'Ransomware dagli uffici al posto centrale', z: 'Z1', from: 'off', to: 'dco', who: 'Criminalità organizzata', vuln: 'Rete uffici e posto centrale non separate', eff: 'Operatori senza monitor: circolazione fortemente rallentata', l: 4, i: 4, m: ['DMZ e firewall sul condotto C1', 'Solo programmi autorizzati sulle postazioni HMI', 'Backup scollegati e provati'], l2: 2, i2: 3, fr: 'FR3, FR5, FR7' },
  { id: 'R2', t: 'Software falso caricato sull’ACC', z: 'Z2', from: 'van', to: 'acc', who: 'Attaccante specializzato', vuln: 'Portatile di manutenzione infetto, software senza firma', eff: 'Logica di interlocking alterata: possibile effetto sulla safety', l: 3, i: 5, m: ['Software firmato e avvio sicuro', 'Doppia approvazione per il caricamento', 'Portatili di manutenzione dedicati e controllati'], l2: 1, i2: 5, fr: 'FR1, FR2, FR3' },
  { id: 'R3', t: 'Messaggi falsi tra ACC e apparati di linea', z: 'Z3', from: 'track', to: 'pt', who: 'Attaccante specializzato', vuln: 'Protocollo senza autenticazione crittografica', eff: 'Comando errato a un deviatoio', l: 3, i: 5, m: ['Protocollo sicuro con codice crittografico (EN 50159)', 'Numeri di sequenza e scadenza contro la ripetizione', 'Porte di rete inutilizzate spente'], l2: 1, i2: 5, fr: 'FR3, FR5' },
  { id: 'R4', t: 'DoS contro l’RBC', z: 'Z2', from: 'off', to: 'rbc', who: 'Attivisti, vandali', vuln: 'Nessun limite al traffico verso l’RBC', eff: 'I treni si fermano in sicurezza: linea bloccata', l: 3, i: 4, m: ['Limite di traffico sul condotto', 'RBC ridondato', 'Monitoraggio della rete'], l2: 2, i2: 3, fr: 'FR6, FR7' },
  { id: 'R5', t: 'Libreria di terzi vulnerabile nel prodotto', z: 'Z4', from: 'fab', to: 'van', who: 'Qualsiasi attaccante con exploit pubblico', vuln: 'Nessun controllo sui componenti di terzi', eff: 'Falla presente in tutti gli impianti venduti', l: 4, i: 3, m: ['SCA a ogni build e SBOM', 'PSIRT e processo di patch', 'Valutazione dei fornitori'], l2: 2, i2: 3, fr: '4-1: SM-9, DM, SUM' },
  { id: 'R6', t: 'Accesso fisico all’armadio di linea', z: 'Z3', from: 'track', to: 'cab', who: 'Ladro di rame, vandalo, attaccante', vuln: 'Serratura semplice, porta di rete attiva', eff: 'Ingresso nella rete di linea', l: 4, i: 3, m: ['Sensore di apertura e serratura robusta', 'Autenticazione dei dispositivi in rete', 'Segmentazione per tratta'], l2: 2, i2: 3, fr: 'FR1, FR5, FR6' },
  { id: 'R7', t: 'Credenziali di teleassistenza rubate', z: 'Z4', from: 'off', to: 'van', who: 'Criminalità organizzata', vuln: 'VPN con sola password, account condiviso', eff: 'Controllo della rete di manutenzione, passaggio alle altre zone', l: 4, i: 5, m: ['MFA e account personali', 'Accesso su richiesta, a tempo e registrato', 'Passaggio obbligato in DMZ'], l2: 2, i2: 4, fr: 'FR1, FR2, FR5' },
];
export const col = v => v > 12 ? 'hi' : v > 6 ? 'md' : 'lo', nm = v => v > 12 ? 'Inaccettabile' : v > 6 ? 'Da trattare' : 'Accettabile';

// Matrice 5 × 5 con i segnaposto [{ id, l, i }]
export function grid(pins, sel) {
  let h = '<div class="mx" role="img" aria-label="Matrice 5 per 5: probabilità in orizzontale, impatto in verticale"><span class="ay">Impatto</span><div class="gr">';
  for (let i = 5; i > 0; i--) for (let l = 1; l < 6; l++) { h += `<div class="c ${col(l * i)}"><small>${l * i}</small>${pins.filter(p => p.l === l && p.i === i).map(p => `<b class="${p.id === sel ? 'on' : ''}">${p.id}</b>`).join('')}</div>`; }
  return h + '</div><span class="ax">Probabilità</span></div>';
}
const matrix = (after, sel) => grid(SCEN.map(s => ({ id: s.id, l: after ? s.l2 : s.l, i: after ? s.i2 : s.i })), sel);
// Selettore in cima ai due scenari
export const pick = id => `<div class="seg top" role="group" aria-label="Scenario">${[['risk/impianto', '1 · Impianto ferroviario'], ['risk/costruire', '2 · Da zero']].map(([r, t]) => `<button type="button" data-go="${r}" aria-pressed="${r === id}">${t}</button>`).join('')}</div>`;
// Componente interattivo: scenario + prima/dopo
function lab(el, api, { after = false } = {}) {
  const box = el.querySelector('#risk-lab'); let sel = 0, aft = after;
  const draw = () => {
    const s = SCEN[sel], a = s.l * s.i, b = s.l2 * s.i2;
    box.innerHTML = `<label class="fld" for="risk-sel">Scenario</label><select id="risk-sel">${SCEN.map((x, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${x.id} · ${x.t}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Stato delle contromisure"><button type="button" id="risk-pre" aria-pressed="${!aft}">Prima</button><button type="button" id="risk-post" aria-pressed="${aft}">Dopo le contromisure</button></div>
      <p class="score ${col(aft ? b : a)}"><span>${aft ? s.l2 : s.l} × ${aft ? s.i2 : s.i}</span> = <b>${aft ? b : a}</b> <em>${nm(aft ? b : a)}</em></p><aside class="story"><strong>${aft ? 'Lo stesso attacco, con le contromisure' : 'Come si svolge l’attacco'}</strong><p>${SCENE_RISK[s.id][+aft]}</p></aside>${matrix(aft, s.id)}
      ${kv({ 'Minaccia': s.who, 'Vulnerabilità': s.vuln, 'Conseguenza': s.eff })}${aft ? '<h3>Contromisure</h3>' + ul(...s.m) + `<p class="small">Requisiti: ${s.fr}</p>` : ''}`;
    box.querySelector('#risk-sel').onchange = e => { sel = +e.target.value; draw(); box.querySelector('#risk-sel').focus(); };
    box.querySelector('#risk-pre').onclick = () => { aft = false; draw(); box.querySelector('#risk-pre').focus(); }; box.querySelector('#risk-post').onclick = () => { aft = true; draw(); box.querySelector('#risk-post').focus(); };
    api?.attack?.(s, aft);
  }; draw();
}
const register = `<div class="tw"><table class="reg"><thead><tr><th>ID</th><th>Scenario</th><th>Prima</th><th>Dopo</th></tr></thead><tbody>${SCEN.map(s => `<tr><td><b>${s.id}</b></td><td>${s.t}</td><td><i class="pill ${col(s.l * s.i)}">${s.l * s.i}</i></td><td><i class="pill ${col(s.l2 * s.i2)}">${s.l2 * s.i2}</i></td></tr>`).join('')}</tbody></table></div>`;

const ZN = [
  { id: 'Z0', n: 'Z0 Uffici e fabbrica', x: -9.3, z: -5.5, w: 7.4, d: 5, c: C.steel, t: 'fuori dal SuC' },
  { id: 'Z1', n: 'Z1 Posto centrale', x: -0.6, z: -5.5, w: 5.4, d: 5, c: C.blue, t: 'SL-T 2' },
  { id: 'Z2', n: 'Z2 Vitale: ACC e RBC', x: 7.6, z: -5.5, w: 7, d: 5, c: C.orange, t: 'SL-T 3' },
  { id: 'Z3', n: 'Z3 Linea', x: 1.6, z: 4, w: 19, d: 5.6, c: C.green, t: 'SL-T 3' },
  { id: 'Z4', n: 'Z4 Manutenzione', x: -11.4, z: 4, w: 5, d: 5.6, c: C.violet, t: 'SL-T 2' },
];
const ALL = { t: [-1.7, 0.4, -0.2], r: 15.6, az: 4, el: 42 };
const steps = [
  { title: 'Prima di partire: quale analisi serve?', view: ALL, html: card({ what: 'La stessa azienda fa più valutazioni del rischio. Oggetto e scopo sono diversi.', more: tbl(['Analisi', 'Oggetto', 'Norma'], [['Rischio aziendale', 'Informazioni e uffici', 'ISO 27001 cl. 6.1'], ['Threat model', 'Il prodotto durante lo sviluppo', 'IEC 62443-4-1, SR-2'], ['<b>Rischio di sistema</b>', '<b>L’impianto con zone e condotti</b>', '<b>IEC 62443-3-2</b>'], ['Rischio del prodotto', 'Il prodotto da marcare CE', 'CRA art. 13'], ['DPIA', 'Le persone', 'GDPR art. 35']]) + '<p>Qui seguiamo la terza. In ferrovia la 62443 si applica attraverso la <b>CLC/TS 50701:2023</b>. La futura <b>IEC 63452</b>, destinata a sostituirla, a dicembre 2026 è in fase di approvazione.</p>' }) },
  { title: 'ZCR 1 · Definire il sistema in esame', view: ALL, html: card({ what: 'Si traccia il confine del <b>SuC</b>: che cosa è dentro, che cosa è fuori, quali sono tutti i punti di accesso.', who: 'Produttore, integratore, gestore dell’infrastruttura', docs: 'Architettura, inventario degli asset, elenco dei punti di accesso', more: tbl(['Asset', 'Che cosa fa'], [['<b>ACC</b>', 'Interlocking: autorizza gli itinerari'], ['<b>RBC</b>', 'Invia ai treni l’autorizzazione al movimento'], ['<b>Posto centrale</b>', 'Gli operatori regolano la circolazione'], ['<b>Apparati di linea</b>', 'Segnali, deviatoi, boe, conta-assi'], ['<b>Manutenzione</b>', 'Portatili e accesso remoto']]) }) },
  { title: 'ZCR 2 · Prima valutazione', view: { t: [7.6, 1, -5], r: 6, az: 14, el: 26 }, html: card({ what: 'Una stima rapida del <b>caso peggiore</b>: se l’attacco riesce, che cosa succede? Serve a capire dove concentrarsi.', docs: 'Valutazione iniziale del rischio', more: '<h3>Scala dell’impatto</h3>' + tbl(['', 'Impatto', 'Esempio'], [['1', 'Trascurabile', 'Ritardo di pochi minuti'], ['2', 'Limitato', 'Un binario fermo per un’ora'], ['3', 'Serio', 'Stazione bloccata mezza giornata'], ['4', 'Grave', 'Linea ferma per giorni'], ['5', 'Catastrofico', 'Possibile perdita di vite umane']]) + ex('Il progetto è <b>fail-safe</b>: davanti a un guasto il segnale va a rosso. Ma un attaccante intelligente non è un guasto casuale: può provare ad aggirare proprio quella logica.', 'Safety e security') }) },
  { title: 'ZCR 3 · Dividere in zone e condotti', view: ALL, html: card({ what: 'Si raggruppano gli asset con esigenze simili. I sistemi vitali stanno in una zona propria.', docs: 'Disegno di zone e condotti', more: tbl(['Zona', 'Contenuto'], [['Z0', 'Uffici e fabbrica, fuori dal SuC'], ['Z1', 'Posto centrale'], ['Z2', 'ACC e RBC'], ['Z3', 'Apparati di linea'], ['Z4', 'Manutenzione e teleassistenza']]) }) },
  { title: 'ZCR 4 · Il rischio è tollerabile?', view: ALL, html: card({ what: 'Si confronta il rischio iniziale con la soglia decisa dall’azienda. Se la supera, si passa all’analisi di dettaglio.', more: `<p>In questo esempio, su una scala da 1 a 25:</p><ul class="who"><li style="--c:${C.green}">1-6 accettabile</li><li style="--c:${C.yellow}">7-12 da trattare</li><li style="--c:${C.red}">13-25 inaccettabile</li></ul>${tip('La soglia è una decisione della direzione e del gestore, non del tecnico. Va scritta <b>prima</b> di calcolare i rischi.')}` }) },
  { title: 'ZCR 5 · Analisi di dettaglio: gli attacchi', view: ALL, lab: true, html: '<p class="lead">Per ogni zona: chi attacca, da dove passa, che danno fa. Scegli uno scenario e guardalo sul plastico.</p><div id="risk-lab"></div>', mount: (el, api) => lab(el, api) },
  { title: 'ZCR 5 · Assegnare l’SL-T', view: ALL, html: card({ what: 'Dal rischio si ricava il livello di sicurezza che ogni zona deve raggiungere.', docs: 'SL-T per zona e condotto', more: tbl(['Zona', 'SL-T', 'Perché'], [['Z1 Posto centrale', '2', 'Danno al servizio, non alla safety'], ['Z2 Vitale', '3', 'Possibile effetto sulla safety, attaccanti specializzati'], ['Z3 Linea', '3', 'Come Z2, e in più è esposta fisicamente'], ['Z4 Manutenzione', '2', 'Porta verso le altre zone']]) + '<p>L’SL-T si può scrivere come vettore sui 7 FR. Per Z2, in questo esempio: <code>{3 3 3 1 3 2 3}</code></p>' + tip('La 62443-3-2 non impone una formula unica per passare dal rischio all’SL-T: il metodo va scelto e documentato.') }) },
  { title: 'ZCR 5 · Trattare: prima e dopo', view: ALL, lab: true, html: '<p class="lead">Le contromisure abbassano la probabilità, l’impatto o entrambi. Prova il confronto.</p><div id="risk-lab"></div><h3>Registro dei rischi</h3>' + register + tip('<b>R7</b> resta a 8, sopra la soglia di 6. Non si nasconde: si aggiungono misure, oppure la direzione lo accetta per iscritto, con una data di riesame.', 'Guarda bene'), mount: (el, api) => lab(el, api, { after: true }) },
  { title: 'ZCR 6 · Scrivere la specifica', view: { t: [-0.6, 1, -5], r: 6, az: -12, el: 26 }, html: card({ what: 'Tutto confluisce nella <b>CRS</b>, il documento da cui partono progettisti e fornitori.', docs: 'Cybersecurity Requirements Specification', more: ul('Descrizione del SuC e disegni di zone e condotti', 'Caratteristiche e SL-T di ogni zona', 'Ambiente operativo e ipotesi (per esempio: “locale chiuso a chiave”)', 'Minacce considerate', 'Requisiti di sicurezza e rischio tollerabile', 'Obblighi di legge') + '<p>Il produttore passa al cliente anche le <b>SecRAC</b>: le condizioni da rispettare perché il sistema resti sicuro.</p>' }) },
  { title: 'ZCR 7 · Approvare e mantenere', view: ALL, html: card({ what: 'Il gestore (asset owner) approva i risultati. L’analisi resta viva: si rivede quando cambiano minacce, architettura o prodotti.', who: 'Asset owner, con produttore e integratore', docs: 'Approvazione formale, piano di riesame', more: '<h3>Security e safety si parlano</h3>' + tbl(['Safety', 'Security'], [['EN 50126, EN 50129, EN 50716', 'IEC 62443, CLC/TS 50701'], ['Guasti ed errori', 'Attacchi intenzionali'], ['SIL 1-4', 'SL 1-4'], ['Cambia di rado', 'Cambia ogni settimana']]) + '<p>Regola pratica: una misura di security non deve compromettere una funzione di safety. Per questo i due gruppi riesaminano insieme ogni modifica.</p>' }) },
];

export default {
  id: 'risk/impianto', parent: 'risk', title: 'Risk assessment di un impianto ferroviario', short: 'Impianto', color: '#3f6d3c', accent: C.green, time: '20 min', top: pick('risk/impianto'),
  summary: 'Un’azienda fittizia produce sistemi di segnalamento. Seguiamo passo per passo la valutazione del rischio di un suo impianto, secondo la IEC 62443-3-2.',
  html: `<p>Il plastico mostra tutto l’impianto: gli uffici del produttore, il posto centrale, gli apparati vitali, la linea e la squadra di manutenzione.</p>
  <h3>I passi della 62443-3-2</h3>${tbl(['Passo', 'Domanda'], [['ZCR 1', 'Che cosa stiamo analizzando?'], ['ZCR 2', 'Qual è il danno peggiore?'], ['ZCR 3', 'Come lo dividiamo?'], ['ZCR 4', 'Il rischio è tollerabile?'], ['ZCR 5', 'Nel dettaglio: minacce, SL-T, misure'], ['ZCR 6', 'L’abbiamo scritto?'], ['ZCR 7', 'Chi lo approva?']])}
  ${tip('Azienda, punteggi e SL-T sono un esempio didattico. In un progetto reale si stabiliscono con gestore, integratore ed esperti di safety.')}<p>Clicca un elemento del plastico per scoprire a che cosa serve.</p>`,
  steps,
  build(k, ui) {
    const root = grp(), g0 = box(34, 0.3, 17, '#7fae6a', -0.6, -0.3, -0.6, 0.3); root.add(g0);
    const info = (o, t, h) => { k.hot(o, () => ui.info(t, `<p class="lead">${h}</p>`), { still: true }); root.add(o); return o; };
    // Uffici e fabbrica
    info(at(k.building({ w: 2.6, h: 3, d: 2, name: 'UFFICI' }), -11, 0, -6), 'Uffici', 'Rete aziendale del produttore: posta, ERP, progettazione. È esposta a Internet, quindi è la porta d’ingresso più probabile.');
    info(at(k.factory({ roof: C.orange }), -7.6, 0, -6), 'Fabbrica e laboratorio', 'Qui nascono hardware e software. Se l’ambiente di sviluppo è compromesso, lo sono tutti i prodotti: per questo esiste la IEC 62443-4-1.');
    // Posto centrale
    const dco = info(at(grp(box(4.4, 0.2, 3.4, C.white), at(k.bigScreen('rail', 3.6, 1.6, 0.9), 0, 0.2, -1.3), at(k.desk({ screen: 'rail', shirt: C.blue }), -1, 0.2, 0.3), at(k.desk({ screen: 'rail', shirt: C.blue, seed: 3 }), 1, 0.2, 0.3)), -0.6, 0, -5.6), 'Posto centrale', 'Da qui il DCO (dirigente centrale operativo) regola la circolazione. Invia richieste: è l’ACC a decidere se sono sicure.');
    // Vitale
    const acc = at(grp(box(3, 0.2, 2.8, C.white), at(k.rack({ color: C.orange }), -0.8, 0.2, 0), at(k.rack({ color: C.orange }), 0.2, 0.2, 0), at(k.plate('ACC', { w: 1.5, h: 0.55, bg: C.ink, fg: '#fff', size: 0.45 }), -0.3, 2.65, 0)), 6, 0, -5.6); info(acc, 'ACC: Apparato Centrale Computerizzato', 'L’interlocking. Concede un itinerario solo se i deviatoi sono in posizione, i binari liberi e nessun altro itinerario è in conflitto. È un sistema vitale, di solito SIL 4.');
    const rbc = info(at(grp(box(2.4, 0.2, 2.8, C.white), at(k.rack({ led: C.blue }), -0.4, 0.2, 0.2), at(k.antenna(4.2), 0.6, 0.2, -0.5), at(k.plate('RBC', { w: 1.3, h: 0.5, bg: C.ink, fg: '#fff', size: 0.42 }), -0.4, 2.6, 0.2)), 9.4, 0, -5.6), 'RBC: Radio Block Centre', 'Nell’ETCS livello 2 invia ai treni via radio l’autorizzazione al movimento: fin dove possono andare e a che velocità.');
    // Linea
    const L = new THREE.LineCurve3(new THREE.Vector3(-17, 0, 4.6), new THREE.Vector3(15.8, 0, 4.6)), S = new THREE.CatmullRomCurve3([[-3, 0, 4.6], [-1, 0, 4.2], [1, 0, 2.7], [3.4, 0, 2.3], [9, 0, 2.3], [15.8, 0, 2.3]].map(p => new THREE.Vector3(...p)));
    const t1 = k.track(L, false), t2 = k.track(S, false); root.add(t1, t2);
    const train = k.train(L, [k.coach(C.red), k.coach(C.white, C.red), k.coach(C.red)], { y: 0.25, gap: 3.05 }); root.add(train);
    const s1 = info(at(k.signal('green', 2), -4.4, 0, 6.4), 'Segnale', 'Dice al macchinista se può procedere. In caso di dubbio o guasto va a rosso: è il principio fail-safe.'), s2 = info(at(k.signal('red', 2), 4.6, 0, 6.4), 'Segnale', 'Protegge il tratto successivo. Diventa verde solo quando l’ACC conferma che la via è libera.');
    const pt = info(at(grp(box(1, 0.4, 0.6, C.yellow), box(0.1, 0.1, 1.2, C.dark, 0.3, 0.15, -0.6), at(k.plate('DEVIATOIO', { w: 1.5, h: 0.4, bg: C.ink, fg: '#fff', size: 0.3 }), 0, 0.85, 0.1)), -2, 0, 6.2), 'Cassa di manovra del deviatoio', 'Il motore che sposta gli aghi e indirizza il treno. Muoverlo sotto un treno sarebbe gravissimo: per questo l’ACC lo blocca.');
    const cab = info(at(k.cabinet(C.steel, 'LINEA'), 8.6, 0, 6.2, Math.PI * 0), 'Armadio di linea', 'Contiene i controllori di segnali e deviatoi. Sta all’aperto, spesso lontano da tutti: l’accesso fisico è un rischio reale.');
    const bal = info(box(0.7, 0.1, 0.5, C.yellow, 1.8, 0.24, 4.6, 0.04), 'Boa (Eurobalise)', 'Trasmette al treno in transito la sua posizione e altre informazioni.');
    // Manutenzione
    const van = info(at(grp(box(1.2, 0.95, 2.3, C.violet, 0, 0.3, 0, 0.15), box(1.1, 0.6, 1.3, C.white, 0, 1.2, -0.45, 0.12), box(1, 0.4, 0.05, C.glass, 0, 0.8, 1.14)), -13, 0, 1.8, 0.9), 'Furgone di manutenzione', 'I tecnici portano portatili e chiavette fino al cuore dell’impianto: comodi per loro e per un attaccante.');
    root.add(at(k.person({ shirt: C.violet, hat: C.yellow, pose: 'type' }), -11, 0, 2.3, 0.4), at(k.person({ shirt: C.orange, hat: C.yellow, pose: 'talk' }), -10, 0, 2, -0.6));
    [[-15.6, -7.5], [-14.4, -2.4], [12.8, -7.4], [14.4, -2.6], [3, -7.9], [14, 6.8], [-15.4, 6.8], [12.4, 0]].forEach(([x, z], i) => root.add(at(k.tree(0.8 + (i % 3) * 0.2), x, 0, z)));
    // Zone
    const zones = grp(), zz = {}; zones.userData.noPop = true; ZN.forEach(z => { const w = k.own(new THREE.MeshStandardMaterial({ color: z.c, transparent: true, opacity: 0.24, side: 2, depthWrite: false })), q = at(grp(), z.x, 0.04, z.z); [[z.w, 0.06, 0, z.d / 2], [z.w, 0.06, 0, -z.d / 2], [0.06, z.d, z.w / 2, 0], [0.06, z.d, -z.w / 2, 0]].forEach(([a, b, x, y]) => { const m = box(a, 1.1, b, w, x, 0, y, 0.02); m.castShadow = false; q.add(m, box(a + 0.08, 0.08, b + 0.08, z.c, x, 1.1, y, 0.02)); }); const l = k.label(z.n, -z.w / 2 + 1.2, 1.7, z.d / 2, { cls: 'mini' }), t = at(k.plate(z.t, { w: z.id === 'Z0' ? 2.4 : 1.7, h: 0.6, bg: z.c, fg: '#fff', size: 0.42 }), z.w / 2 - 1.2, 1.7, z.d / 2); q.add(l, t); zones.add(q); zz[z.id] = { q, t, l }; }); root.add(zones);
    const conduits = grp(); conduits.userData.noPop = true;[[[-5.6, 0.6, -5.5], [-3.3, 0.6, -5.5]], [[2.1, 0.6, -5.5], [4.1, 0.6, -5.5]], [[7.6, 0.6, -3], [7.6, 0.6, 1.2]], [[-8.9, 0.6, 4], [-7.9, 0.6, 4]], [[-11.4, 0.6, -3], [-11.4, 0.6, 1.2]]].forEach(p => conduits.add(k.flow(p, { n: 3, both: true, speed: 0.3, pipe: C.glass, pipeR: 0.24, color: C.green }))); root.add(conduits);
    const suc = grp(); suc.userData.noPop = true; const ring = [[-14.4, 7.3], [11.7, 7.3], [11.7, -8.4], [-4.2, -8.4], [-4.2, 0.6], [-14.4, 0.6], [-14.4, 7.3]]; for (let i = 1; i < ring.length; i++) { const [a, b] = ring[i - 1], [c, d] = ring[i], l = Math.hypot(c - a, d - b), n = Math.round(l / 0.9); for (let j = 0; j < n; j++) { const m = box(a === c ? 0.16 : 0.5, 0.14, a === c ? 0.5 : 0.16, C.white, a + (c - a) * (j + 0.5) / n, 0.05, b + (d - b) * (j + 0.5) / n, 0.03); m.castShadow = false; suc.add(m); } } suc.add(k.label('Confine del SuC', 3, 1, 7.4, { cls: 'foc' })); root.add(suc);
    // Attacco
    const PT = { off: [-11, 3.4, -5], fab: [-7.6, 2.2, -5], dco: [-0.6, 1.8, -5], acc: [5.7, 2, -5], rbc: [9, 2, -5], van: [-12.6, 1.7, 2], pt: [-2, 1, 6], cab: [8.6, 1.6, 6], track: [12.5, 1.2, 6.6] }, HK = { off: [-13.8, -4], van: [-14.4, 3.4], track: [12.6, 6.8], fab: [-7.6, -2.6] };
    const hk = k.person({ shirt: C.ink, hood: C.ink, pose: 'type' }); hk.userData.noPop = true; hk.scale.setScalar(1.35); root.add(hk); const hl = k.label('Attaccante', 0, 2, 0, { cls: 'mini bad' }); hk.add(hl);
    let atk = null, bell = at(k.bell(), 0, 0, 0); bell.userData.noPop = true; bell.scale.setScalar(1.6); root.add(bell); const sh = k.shield(C.green, 1.6); sh.userData.noPop = true; root.add(sh); k.tick(t => (sh.rotation.y = Math.sin(t * 1.5) * 0.5));
    const doc = k.doc('CRS Specifica requisiti', C.green), ok = k.doc('Approvato dal gestore', C.blue); [doc, ok].forEach(d => { d.userData.noPop = true; d.scale.multiplyScalar(1.5); root.add(d); }); doc.position.set(-0.6, 4.2, -4.4); ok.position.set(-1, 5.2, 0);
    let go = 1, u = 0; k.tick((t, dt) => { u += dt * 0.035 * go; if (u > 1.28) u = 0; train.userData.set(u); train.visible = u < 1.02; });
    const clear = () => { atk?.removeFromParent(); atk = null; hk.visible = hl.visible = bell.visible = sh.visible = false; go = 1; s1.userData.set('green'); s2.userData.set('red'); acc.children[1].userData.led(C.green); acc.children[2].userData.led(C.green); };
    const show = ({ z = false, t = false, c = false, s = false, d = false, o = false }) => { clear(); zones.visible = z; Object.values(zz).forEach(q => { q.t.visible = t; q.l.visible = z; }); conduits.visible = c; suc.visible = s; suc.children.at(-1).visible = s; doc.visible = d; ok.visible = o; };
    const api = { root, kit: k, view: ALL, steps, overview() { show({}); },
      play(i) {
        show([{}, { s: true }, {}, { z: true, c: true }, { z: true, c: true }, { z: true }, { z: true, t: true, c: true }, { z: true, c: true, t: true }, { z: true, t: true, c: true, d: true }, { z: true, t: true, c: true, o: true }][i]);
        if (i === 2) { bell.visible = true; bell.position.set(5.7, 3.3, -5.6); acc.children[1].userData.led(C.red); acc.children[2].userData.led(C.red); s1.userData.set('red', true); go = 0; }
        if (i === 3) ZN.forEach((z, j) => k.tw(gsap.fromTo(zz[z.id].q.scale, { y: 0.001 }, { y: 1, duration: 0.8, delay: 0.5 + j * 0.35, ease: 'back.out(1.5)' })));
        if (i === 6) ZN.forEach((z, j) => k.tw(gsap.fromTo(zz[z.id].t.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.7, delay: 0.5 + j * 0.3, ease: 'back.out(2)' })));
        [doc, ok].forEach(d => { if (d.visible) k.tw(gsap.fromTo(d.position, { y: 1.5 }, { y: d === doc ? 4.2 : 5.2, duration: 1.2, delay: 0.6, ease: 'back.out(1.6)' })); });
        if (i === 9) { s1.userData.set('green', true); s2.userData.set('green', true); k.tw(gsap.delayedCall(1.6, () => k.burst(root, -1, 5, 0, C.gold, 20))); }
      },
      attack(s, safe) {
        clear(); const A = PT[s.from], B = PT[s.to], h = HK[s.from]; hk.position.set(h[0], 0, h[1]); hk.rotation.y = Math.atan2(B[0] - h[0], B[2] - h[1]); hk.visible = hl.visible = true;
        const mid = [(A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 2.2, (A[2] + B[2]) / 2]; atk = k.flow([[h[0], 1.4, h[1]], A, mid, B], { color: C.red, n: 14, size: 0.17, speed: 0.22 }); atk.userData.st.stop = safe ? 0.6 : 1; root.add(atk);
        if (safe) { sh.visible = true; const p = atk.userData.path.getPointAt(0.63); sh.position.copy(p); k.tw(gsap.fromTo(sh.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1.6, y: 1.6, z: 1.6, duration: 0.7, ease: 'back.out(2)' })); }
        else { bell.visible = true; bell.position.set(B[0], B[1] + 0.9, B[2]); if (s.i >= 4) { go = 0; s1.userData.set('red', true); } if (s.to === 'acc') [1, 2].forEach(q => acc.children[q].userData.led(C.red)); }
      } };
    show({}); return api;
  },
};
