// Regolamenti europei: CRA e GDPR
import { THREE, C, at, box, cyl, sph, grp, gsap } from '../kit.js';
import { arcScene, P } from '../arc.js';
import { scan } from './ssdlc.js';
import { card, ul, tip, ex, tbl, kv } from '../html.js';

const ppl = (k, g, ...l) => l.forEach(([x, z, ry, o], i) => g.add(at(k.person({ seed: i * 2.1 + x + 6, ...o }), x, 0, z, ry)));
const isle = (k, ui, x, z, id, name, slab, b, r = 2.1) => { const g = at(grp(cyl(r, r + 0.1, 0.3, slab)), x, 0, z), inn = at(grp(), 0, 0.3, 0); b(inn); g.add(inn, k.label(name, 0, 3.5, 0, { cls: 'foc', click: () => ui.go(id) })); k.hot(g, () => ui.go(id)); return g; };

/* =============== CRA =============== */
const V = '#5d3a78', VS = '#efe8f4';
const TIERS = [
  ['Predefinita', C.green, 'La grande maggioranza dei prodotti', 'Tutti i prodotti con elementi digitali che non compaiono negli Allegati III e IV: un’app di gestione documenti, un videogioco, un sensore generico.', 'Autovalutazione del produttore (<b>Modulo A</b>).'],
  ['Importante · Classe I', C.yellow, 'Allegato III, classe I', 'Gestori di password, browser, VPN, antimalware, SIEM, sistemi operativi, router, modem e switch, gestione di identità e accessi, dispositivi per la casa intelligente con funzioni di sicurezza.', 'Autovalutazione solo se si applicano per intero norme armonizzate, specifiche comuni o uno schema europeo di certificazione idoneo. Altrimenti un <b>organismo notificato</b> (Modulo B+C oppure H).'],
  ['Importante · Classe II', C.orange, 'Allegato III, classe II', 'Firewall, IDS e IPS, hypervisor e ambienti di esecuzione per container, microprocessori e microcontrollori resistenti alla manomissione.', 'Serve sempre un <b>terzo indipendente</b>: Modulo B+C, Modulo H, oppure uno schema europeo di certificazione idoneo.'],
  ['Critica', C.red, 'Allegato IV', 'Dispositivi hardware con cassetta di sicurezza, gateway per contatori intelligenti, smartcard ed elementi sicuri.', 'Certificazione europea se un atto delegato la impone; altrimenti le procedure della classe II.'],
];
const cra = {
  id: 'cra', parent: '', title: 'Cyber Resilience Act', short: 'CRA', color: V, accent: C.violet, time: '10 min',
  summary: 'La legge europea che porta la cybersicurezza dentro la marcatura CE. La piramide mostra le quattro classi di prodotto: più sali, più severa è la verifica.',
  html: `<p>Il <b>CRA</b> è il <b>Regolamento (UE) 2024/2847</b>. Essendo un regolamento vale direttamente in tutta l’UE. Riguarda i <b>PDE</b>, i prodotti con elementi digitali, hardware e software.</p>
  <h3>Le date</h3>${tbl(['Data', 'Che cosa succede'], [['10 dicembre 2024', 'Entrata in vigore'], ['11 giugno 2026', 'Regole sugli organismi di valutazione della conformità'], ['<b>11 settembre 2026</b>', '<b>Obbligo di segnalazione già attivo</b>'], ['<b>11 dicembre 2027</b>', 'Piena applicazione: senza conformità non si vende nell’UE']])}
  <h3>Chi ha obblighi</h3>${ul('<b>Fabbricante</b>: progetta o fa progettare il prodotto e lo vende con il suo nome. Ha quasi tutti gli obblighi', '<b>Importatore</b>: verifica che il prodotto extra-UE sia conforme', '<b>Distributore</b>: controlla marcatura e documenti', '<b>Gestore di software open source</b> (<i>steward</i>): obblighi più leggeri')}
  <h3>Che cosa resta fuori</h3><p>Per esempio dispositivi medici, veicoli omologati, aviazione certificata, equipaggiamento marittimo, difesa: hanno norme proprie. I servizi cloud puri seguono la NIS2, a meno che non siano necessari al funzionamento del prodotto.</p>
  ${ex('I sistemi di segnalamento non compaiono tra le esclusioni esplicite. Un produttore ferroviario deve quindi analizzare ogni prodotto: rientra nel CRA? In quale classe?')}
  <h3>Sanzioni massime</h3>${tbl(['Violazione', 'Fino a'], [['Requisiti essenziali e obblighi del fabbricante', '15 milioni di € o 2,5% del fatturato mondiale'], ['Altri obblighi', '10 milioni di € o 2%'], ['Informazioni false alle autorità', '5 milioni di € o 1%']])}<p class="small">Si applica l’importo più alto. Clicca un gradino della piramide per vedere gli esempi di prodotto.</p>`,
  build(k, ui) {
    const root = grp(), pyr = at(grp(), 0, 0, 1.5); root.add(pyr);
    TIERS.forEach(([n, c, s, e, m], i) => {
      const w = 9 - i * 2.1, g = at(grp(box(w, 1.15, w * 0.78, c, 0, 0, 0, 0.14)), 0, i * 1.2, 0), click = () => ui.info(n, `<p class="small">${s}</p><h3>Esempi</h3><p>${e}</p><h3>Come si dimostra la conformità</h3><p>${m}</p>`);
      g.add(at(k.plate(n, { w: Math.min(w * 0.8, 4.2), h: 0.62, bg: c, fg: i === 1 ? C.ink : '#fff', size: 0.5, both: false, depth: 0.02 }), 0, 0.6, w * 0.39 + 0.02));
      if (i < 3) { const y = 1.15, o = [[() => k.monitor('chart'), () => k.crate(C.blue, 0.6), () => k.crate(C.wood, 0.5), () => k.cloud(C.white, 0.7)], [() => k.key(C.gold, 1), () => k.switchbox(C.blue), () => k.monitor('check')], [() => { const f = k.firewall(0.9, 0.7); return f; }, () => k.rack({ h: 0.9 })]][i]; const L = w / 2 - 0.55; o.forEach((f, j) => { const sd = j % 2 ? 1 : -1; g.add(at(f(), sd * L * 0.94, y + (i === 1 && j === 0 ? 0.3 : 0), j < 2 ? 0.8 : -1.2, j * 0.4)); }); }
      else g.add(at(k.shield(C.white, 1.1, false), 0, 2, 0), at(k.lock(C.gold, 0.9), 0, 1.75, 0.25));
      k.hot(g, click); pyr.add(g);
    });
    root.add(isle(k, ui, -9.2, 0.5, 'cra/ciclo', 'Gli obblighi', VS, g => { const p = at(k.plate('CE', { w: 1.7, h: 1.2, bg: C.white, size: 1.1 }), 0, 1.6, 0); g.add(P.spin(k, p), cyl(0.07, 0.07, 1, C.dark)); }));
    root.add(isle(k, ui, 9.2, 0.5, 'cra/segnalazione', 'La segnalazione', VS, g => { g.add(at(k.clock(1.1), 0, 1.6, 0), at(k.bell(), 1.2, 0, 0.6)); }));
    return { root, kit: k, view: { t: [0, 1.8, 0.6], r: 12, az: 10, el: 27 } };
  },
};

const ciclo = {
  id: 'cra/ciclo', parent: 'cra', title: 'CRA: dal progetto al supporto', short: 'Obblighi CRA', color: V, accent: C.violet, time: '8 min',
  summary: 'Il fabbricante accompagna il prodotto dalla prima analisi del rischio fino alla fine del supporto.',
  html: `<p>Gli obblighi del fabbricante stanno soprattutto negli <b>articoli 13 e 14</b> e nell’<b>Allegato I</b>.</p>${tbl(['Allegato I', 'Contenuto'], [['<b>Parte I</b>', 'Come dev’essere il prodotto'], ['<b>Parte II</b>', 'Come si gestiscono le vulnerabilità']])}${tip('Chi applica già IEC 62443-4-1 e 4-2 parte avvantaggiato: molti requisiti coincidono. La presunzione di conformità al CRA, però, nasce solo da <b>norme armonizzate</b> citate nella Gazzetta ufficiale dell’UE.')}`,
  steps: [
    { st: 0, title: 'Valutare il rischio del prodotto', gate: true, docs: ['Risk assessment', 'Classe prodotto'], html: card({ what: 'Si analizzano uso previsto, uso ragionevolmente prevedibile e ambiente. Si stabilisce la classe del prodotto.', who: 'Fabbricante', docs: 'Valutazione dei rischi di cybersicurezza, da tenere aggiornata per tutto il supporto', req: 'art. 13, par. 2 e 3' }) },
    { st: 1, title: 'Progettare secondo l’Allegato I, parte I', gate: true, docs: ['Requisiti Allegato I'], html: card({ what: 'Il prodotto si mette sul mercato <b>senza vulnerabilità sfruttabili note</b> e con configurazione sicura di fabbrica.', docs: 'Matrice requisito → soluzione → prova', req: 'Allegato I, parte I', more: ul('Aggiornamenti di sicurezza, automatici dove applicabile', 'Protezione dagli accessi non autorizzati', 'Riservatezza e integrità dei dati, anche cifrati', 'Solo i dati necessari (minimizzazione)', 'Disponibilità delle funzioni essenziali, resistenza al DoS', 'Superficie d’attacco ridotta', 'Registrazione degli eventi rilevanti', 'Cancellazione sicura dei dati') }) },
    { st: 2, title: 'Conoscere i componenti', gate: true, docs: ['SBOM', 'Policy CVD'], html: card({ what: 'Si redige la SBOM, almeno con le dipendenze di primo livello, e si pubblica un contatto per ricevere segnalazioni.', docs: 'SBOM in formato leggibile da programmi, policy di divulgazione coordinata (CVD)', req: 'Allegato I, parte II; art. 13, par. 5' }) },
    { st: 3, title: 'Valutare la conformità', gate: true, docs: ['Fascicolo tecnico', 'Esito valutazione'], html: card({ what: 'Il percorso dipende dalla classe del prodotto.', docs: 'Documentazione tecnica (Allegato VII), da conservare almeno 10 anni o per il periodo di supporto se più lungo', req: 'art. 31, art. 32, Allegato VIII', more: tbl(['Modulo', 'Che cos’è'], [['<b>A</b>', 'Controllo interno: autovalutazione'], ['<b>B + C</b>', 'Esame del tipo da un organismo notificato, poi conformità al tipo'], ['<b>H</b>', 'Garanzia di qualità totale, sorvegliata da un organismo notificato']]) }) },
    { st: 4, title: 'Marcatura CE', gate: true, docs: ['Dichiarazione UE', 'Istruzioni utente'], html: card({ what: 'Il fabbricante firma la dichiarazione di conformità UE (DoC) e appone il marchio CE. Ora il prodotto può essere venduto.', docs: 'DoC, istruzioni di sicurezza, data di fine supporto ben visibile', req: 'art. 28, art. 30, Allegati II e V' }) },
    { st: 5, title: 'Supportare per almeno 5 anni', docs: ['Patch gratuite', 'Avvisi sicurezza'], html: card({ what: 'Vulnerabilità gestite e aggiornamenti di sicurezza gratuiti per tutto il <b>periodo di supporto</b>: almeno 5 anni, meno solo se il prodotto è destinato a durare meno.', docs: 'Aggiornamenti, avvisi di sicurezza', req: 'art. 13, par. 8 e 9; Allegato I, parte II', more: ex('Un interlocking resta in servizio per decenni. Il periodo di supporto deve riflettere la durata d’uso prevista: 5 anni è il minimo, non l’obiettivo.') }) }],
};
ciclo.build = arcScene({ accent: V, slab: VS, train: C.violet, steps: ciclo.steps, stations: [
  { name: 'Rischio', build(k, g) { P.meeting(k, g, { x: -1.2, shirts: [C.orange, C.blue, C.dark] }); g.add(at(k.board(['Uso previsto', 'Minacce', 'Classe'], { w: 2, color: V }), 1.9, 0, -0.6, -0.1)); } },
  { name: 'Progetto', build(k, g) { P.desks(k, g, { n: 2, x: -1.2, shirt: C.blue }); g.add(at(k.shield(C.green, 1.3), 2, 1.3, 0)); } },
  { name: 'SBOM', w: 7.4, build(k, g) { [C.blue, C.wood, C.green, C.yellow, C.red].forEach((c, i) => g.add(at(k.crate(c, 0.62), -2.4 + (i % 3) * 0.8, i > 2 ? 0.62 : 0, -0.2))); P.desks(k, g, { n: 1, x: 1.6, shirt: C.orange, screen: 'doc' }); scan(k, g, 0, 'SCA', C.violet); } },
  { name: 'Conformità', build(k, g) { ['A', 'B+C', 'H'].forEach((t, i) => g.add(at(k.plate(t, { w: 1.2, h: 0.8, bg: [C.green, C.orange, C.red][i], fg: '#fff', size: 0.6 }), -2.2 + i * 1.5, 1.4, 0), cyl(0.05, 0.05, 1, C.dark, -2.2 + i * 1.5))); ppl(k, g, [2.4, 0.2, -0.7, { shirt: C.green, pose: 'point' }]); } },
  { name: 'Marcatura CE', build(k, g) { const p = at(k.plate('CE', { w: 2.2, h: 1.5, size: 1.4 }), 0, 1.9, -0.2); g.add(P.spin(k, p), at(k.crate(C.blue, 0.9), 0, 0, 0.4)); ppl(k, g, [-2, 0.2, 0.5, { shirt: C.dark, pose: 'cheer' }], [2, 0.2, -0.5, { shirt: C.blue, pose: 'cheer' }]); } },
  { name: 'Supporto', build(k, g) { P.desks(k, g, { n: 1, x: -1.6, shirt: C.red, screen: 'alert' }); g.add(at(k.cloud(C.white, 1), 0.4, 2, 0), at(k.cabinet(C.steel, 'ACC'), 2.3, 0, 0), k.flow([[0.4, 1.9, 0], [2.3, 1.5, 0]], { color: C.green, n: 4 })); } }] });

const segn = {
  id: 'cra/segnalazione', parent: 'cra', title: 'CRA: la segnalazione', short: 'Segnalazione CRA', color: V, accent: C.red, time: '5 min',
  summary: 'Il tempo parte quando il fabbricante viene a conoscenza del problema. Segui l’orologio lungo le scadenze.',
  html: `<p>Articolo <b>14</b>, in vigore dall’<b>11 settembre 2026</b>. Si segnala allo <b>CSIRT</b> coordinatore e a <b>ENISA</b> attraverso la piattaforma unica (<b>SRP</b>).</p><h3>Che cosa si segnala</h3>${ul('Una <b>vulnerabilità attivamente sfruttata</b> nel prodotto', 'Un <b>incidente grave</b> che incide sulla sicurezza del prodotto')}<p>L’obbligo vale anche per i prodotti già sul mercato prima di dicembre 2027.</p>${tip('Una vulnerabilità scoperta in laboratorio e mai sfruttata non fa scattare le 24 ore. Va comunque gestita.')}<p class="small">È in discussione nell’UE un punto unico di notifica per più leggi (Digital Omnibus). A dicembre 2026 è ancora una proposta.</p>`,
  steps: [
    { st: 0, title: 'Ora zero: ce ne accorgiamo', docs: ['Registro: data e ora'], html: card({ what: 'Un cliente avvisa: qualcuno sta sfruttando una falla del nostro prodotto. Il PSIRT annota data e ora: il conteggio parte qui.', who: 'PSIRT', docs: 'Registro con l’istante di conoscenza' }) },
    { st: 1, title: 'Entro 24 ore: preallarme', docs: ['Preallarme'], html: card({ what: 'Poche informazioni, ma subito: che prodotto è, che cosa succede, in quali Stati membri è venduto, se noto.', docs: 'Preallarme sulla piattaforma SRP', req: 'art. 14, par. 2 a) e 4 a)' }) },
    { st: 2, title: 'Entro 72 ore: notifica', docs: ['Notifica'], html: card({ what: 'Informazioni generali sulla falla e sul suo sfruttamento, misure già prese e misure che gli utenti possono adottare.', docs: 'Notifica completa', req: 'art. 14, par. 2 b) e 4 b)' }) },
    { st: 3, title: 'La correzione e gli utenti', docs: ['Patch', 'Avviso utenti'], html: card({ what: 'Si pubblica la correzione e si informano gli utenti colpiti, con le contromisure da adottare.', docs: 'Patch, avviso di sicurezza', req: 'art. 14, par. 8' }) },
    { st: 4, title: 'Relazione finale', docs: ['Relazione finale'], html: card({ what: 'Si descrivono gravità, impatto, causa e correzioni.', docs: 'Relazione finale', req: 'art. 14, par. 2 c) e 4 c)', more: tbl(['Caso', 'Scadenza'], [['Vulnerabilità sfruttata', '14 giorni da quando la correzione è disponibile'], ['Incidente grave', '1 mese dalla notifica delle 72 ore']]) }) }],
};
segn.build = arcScene({ accent: C.red, slab: VS, path: 'road', token: k => { const g = grp(); g.add(at(k.clock(0.9), 0, 1.2, 0, -Math.PI / 2)); return g; }, steps: segn.steps, stations: [
  { name: 'Ora 0', build(k, g) { P.desks(k, g, { n: 1, x: -1, screen: 'alert', shirt: C.red }); g.add(at(k.bug(C.red, 2), 1.6, 0, 0.3)); } },
  { name: '24 ore', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: C.red }), -1.6, 0, 0), at(k.building({ w: 2, h: 1.8, d: 1.2, name: 'CSIRT' }), 1.9, 0, -0.5), k.flow([[-1.6, 1.6, 0], [0, 2.6, 0], [1.9, 2, 0]], { color: C.red, n: 5 })); } },
  { name: '72 ore', build(k, g) { P.meeting(k, g, { x: -1, shirts: [C.red, C.blue, C.dark] }); g.add(at(k.bigScreen('chart', 1.8, 1.2), 2, 0, -0.6, -0.2)); } },
  { name: 'Correzione', build(k, g) { P.desks(k, g, { n: 2, x: -1, screen: 'code', shirt: C.blue }); g.add(at(k.shield(C.green, 1.3), 2.2, 1.3, 0)); } },
  { name: 'Relazione', build(k, g) { g.add(at(k.board(['Gravità e impatto', 'Causa', 'Correzioni'], { color: V }), -0.8, 0, -0.5)); ppl(k, g, [1.9, 0.2, -0.7, { shirt: C.red, pose: 'talk' }]); } }] });

/* =============== GDPR =============== */
const E = '#23469f', ES = '#e6ecfa';
const PR = [
  ['Liceità, correttezza, trasparenza', 'Serve una base giuridica e le persone devono sapere che cosa fai con i loro dati.'],
  ['Limitazione della finalità', 'I dati raccolti per uno scopo non si riusano per altri scopi incompatibili.'],
  ['Minimizzazione', 'Solo i dati necessari, niente “per sicurezza chiediamo anche…”.'],
  ['Esattezza', 'I dati devono essere corretti e aggiornati.'],
  ['Limitazione della conservazione', 'Si conservano solo per il tempo necessario, poi si cancellano.'],
  ['Integrità e riservatezza', 'Protezione da accessi illeciti, perdita e distruzione: è il principio che collega GDPR e cybersecurity.'],
  ['Responsabilizzazione', 'Il titolare rispetta i principi e deve poterlo <b>dimostrare</b> (<i>accountability</i>).'],
];
const gdpr = {
  id: 'gdpr', parent: '', title: 'GDPR', short: 'GDPR', color: E, accent: C.blue, time: '10 min',
  summary: 'Il tempio dei dati personali: sette colonne reggono il tetto, e sotto c’è la persona da proteggere.',
  html: `<p>Il <b>GDPR</b> è il <b>Regolamento (UE) 2016/679</b>, applicabile dal 25 maggio 2018. In Italia si affianca al Codice Privacy (D.Lgs. 196/2003) e l’autorità è il <b>Garante per la protezione dei dati personali</b>.</p>
  ${tip('Il GDPR protegge le <b>persone</b>, non l’azienda. Il rischio si valuta dal punto di vista dell’interessato.')}
  <h3>Dato personale</h3>${ul('<b>Comune</b>: nome, e-mail, targa, indirizzo IP, numero di badge', '<b>Particolare</b> (art. 9): salute, biometria usata per identificare, religione, opinioni politiche, appartenenza sindacale. Vietato trattarlo, salvo eccezioni')}
  <h3>Le sei basi giuridiche (art. 6)</h3>${ul('Consenso', 'Contratto', 'Obbligo di legge', 'Interessi vitali', 'Interesse pubblico', 'Legittimo interesse')}
  <h3>Ha livelli di sicurezza?</h3><p>No. L’<b>articolo 32</b> chiede misure <b>adeguate al rischio</b>, per esempio cifratura, pseudonimizzazione, capacità di ripristino e verifiche regolari. I livelli compaiono in altro modo:</p>${tbl(['Rischio per le persone', 'Conseguenza'], [['Improbabile', 'La violazione si annota nel registro interno'], ['Presente', 'Notifica al Garante entro 72 ore'], ['Elevato', 'Si avvisano anche gli interessati; prima del trattamento serve la DPIA']])}
  <h3>Sanzioni: due fasce</h3>${tbl(['Fascia', 'Fino a', 'Esempi'], [['Prima', '10 milioni di € o 2% del fatturato mondiale', 'Sicurezza, registro, DPO'], ['Seconda', '20 milioni di € o 4%', 'Principi, diritti, trasferimenti']])}`,
  build(k, ui) {
    const root = grp(), T = at(grp(), 0, 0, 0); root.add(T); T.add(box(11, 0.35, 6, ES), box(10.2, 0.35, 5.2, C.white, 0, 0.35), box(10.6, 0.5, 5, C.white, 0, 4.6));
    const s = new THREE.Shape(); s.moveTo(-5.4, 0); s.lineTo(5.4, 0); s.lineTo(0, 1.7); const roof = new THREE.Mesh(k.own(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false })), new THREE.MeshStandardMaterial({ color: ES, roughness: 0.6 })); k.own(roof.material); roof.position.set(0, 5.1, -2.5); roof.castShadow = true; T.add(roof);
    PR.forEach(([n, t], i) => { const x = -4.5 + i * 1.5, g = at(grp(cyl(0.34, 0.38, 3.5, C.white, 0, 0.2), box(0.95, 0.2, 0.95, ES), box(0.95, 0.2, 0.95, ES, 0, 3.7)), x, 0.7, 2); const pl = at(k.plate(String(i + 1), { w: 0.42, h: 0.5, bg: E, fg: '#fff', size: 0.4, both: false }), 0, 1.9, 0.38); g.add(pl); const click = () => ui.info(`${i + 1} · ${n}`, `<p class="lead">${t}</p><p class="small">Articolo 5 del GDPR.</p>`); k.hot(g, click, { still: true }); g.add(k.label(n, 0, i % 2 ? 2.9 : 1.1, 0.5, { cls: 'mini wrap', click })); T.add(g); T.add(at(cyl(0.34, 0.38, 3.9, C.white), x, 0.7, -2)); });
    T.add(at(k.person({ shirt: C.orange, pose: 'stand' }), 0, 0.7, 0), at(k.db(C.blue, 0.8), 1.4, 0.7, 0), at(k.lock(C.gold, 1.1), -1.4, 0.8, 0));
    const st = at(grp(), 0, 8.1, 0); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, o = k.star(C.gold, 0.34); o.position.set(Math.cos(a) * 2.3, Math.sin(a) * 2.3 * 0.72, 0); st.add(o); } k.tick(t => { st.rotation.y = Math.sin(t * 0.35) * 0.7; }); root.add(st);
    root.add(isle(k, ui, -9, 3.6, 'gdpr/ruoli', 'I ruoli', ES, g => ppl(k, g, [-0.8, 0, 0.3, { shirt: C.orange }], [0, 0.3, 0, { shirt: C.blue, pose: 'talk' }], [0.8, 0, -0.3, { shirt: C.violet }])), isle(k, ui, 9, 3.6, 'gdpr/breach', 'Data breach: 72 ore', ES, g => { g.add(at(k.db(C.red, 0.9), -0.5, 0, 0), at(k.clock(0.7), 0.9, 1.4, 0.2)); }), isle(k, ui, -8.6, -3.6, 'gdpr/dpia', 'DPIA', ES, g => g.add(at(k.magnifier(1.8), 0, 1.7, 0))), isle(k, ui, 8.6, -3.6, 'gdpr/diritti', 'I diritti', ES, g => { g.add(at(k.board(['Accesso', 'Rettifica', 'Oblio'], { w: 2, h: 1.3, color: E }), 0, 0, 0)); }));
    return { root, kit: k, view: { t: [0, 3, 0.6], r: 11.6, az: 0, el: 19 } };
  },
};
const mk = (id, title, short, time, summary, html, cfg) => ({ id: 'gdpr/' + id, parent: 'gdpr', title, short, color: E, accent: cfg.accent || C.blue, time, summary, html, steps: cfg.steps, build: arcScene({ slab: ES, ...cfg }) });
const figure = (o, extra) => (k, g) => { g.add(cyl(1, 1.1, 0.4, C.white)); const p = at(k.person({ pose: 'talk', ...o }), 0, 0.4, 0); p.scale.setScalar(1.35); g.add(p); extra?.(k, g); };
const ruoli = mk('ruoli', 'I ruoli del GDPR', 'Ruoli', '6 min', 'Chi decide, chi esegue, chi controlla, chi va protetto.', `${tip('La domanda decisiva: <b>chi stabilisce perché e come</b> si usano i dati? Quello è il titolare.')}${ex('L’azienda ferroviaria affida le buste paga a uno studio esterno. L’azienda è titolare, lo studio è responsabile, i dipendenti sono gli interessati.', 'Esempio')}`, {
  path: null, stations: [['Interessato', { shirt: C.orange }], ['Titolare', { shirt: C.blue }, (k, g) => g.add(at(k.building({ w: 1.6, h: 2.2, d: 1 }), 2.3, 0, -0.6))], ['Responsabile', { shirt: C.violet }, (k, g) => g.add(at(k.rack(), 1.9, 0, -0.3))], ['DPO', { shirt: C.green }, (k, g) => g.add(at(k.magnifier(1.3), 1.9, 1.5, 0))], ['Garante', { shirt: C.dark }, (k, g) => g.add(at(k.shield(C.gold, 1.1), 1.9, 1.3, 0))]].map(([name, o, x]) => ({ name, w: 5.8, build: figure(o, x) })),
  steps: [
    ['Interessato', 'La persona a cui i dati si riferiscono: cliente, dipendente, visitatore. È il soggetto da proteggere.', 'art. 4, n. 1', ''],
    ['Titolare del trattamento', 'Chi decide finalità e mezzi: di solito l’azienda, non una persona al suo interno. In inglese <i>controller</i>. Se decidono in due, sono <b>contitolari</b> (art. 26).', 'art. 4, n. 7; art. 24', ''],
    ['Responsabile del trattamento', 'Chi tratta i dati <b>per conto</b> del titolare: fornitore cloud, consulente paghe. In inglese <i>processor</i>. Serve un contratto (DPA). Può nominare sub-responsabili solo se autorizzato.', 'art. 4, n. 8; art. 28', tip('Attenzione alle parole: il “responsabile del trattamento” è un fornitore esterno, non il capo ufficio privacy.')],
    ['DPO', 'Consiglia, sorveglia, fa da contatto con il Garante. È indipendente e non può avere conflitti di interesse.', 'artt. 37-39', '<h3>È obbligatorio per</h3>' + ul('autorità ed enti pubblici', 'monitoraggio regolare e sistematico su larga scala', 'dati particolari o penali su larga scala')],
    ['Garante', 'L’autorità di controllo italiana: riceve reclami e notifiche, ispeziona, sanziona.', 'artt. 51-59, 77', ''],
  ].map(([title, what, req, more], st) => ({ st, title, html: card({ what, req, more }) })),
});
const diritti = mk('diritti', 'I diritti delle persone', 'Diritti', '6 min', 'Che cosa può chiedere una persona, e quanto tempo hai per rispondere.', `<p>Si risponde <b>entro un mese</b>, prorogabile di altri due nei casi complessi. In genere è gratuito.</p>${tip('Prima di rispondere verifica l’identità di chi chiede: consegnare dati alla persona sbagliata è un data breach.')}`, {
  path: null, stations: [
    { name: 'Accesso', w: 5.8, build(k, g) { g.add(at(k.magnifier(1.6), -0.8, 1.6, 0)); ppl(k, g, [1.4, 0.2, -0.5, { shirt: C.orange }]); } },
    { name: 'Rettifica', w: 5.8, build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: C.blue }), 0, 0, 0)); } },
    { name: 'Oblio', w: 5.8, build(k, g) { const d = at(k.db(C.red, 0.9), 0, 0, 0); g.add(d); k.tick(t => d.scale.setScalar(0.5 + 0.4 * Math.abs(Math.sin(t * 0.7)))); } },
    { name: 'Limitazione', w: 5.8, build(k, g) { g.add(at(k.lock(C.gold, 2), 0, 0.2, 0)); } },
    { name: 'Portabilità', w: 5.8, build(k, g) { g.add(at(k.db(C.blue, 0.7), -1.6, 0, 0), at(k.db(C.green, 0.7), 1.6, 0, 0), k.flow([[-1.6, 1.2, 0], [0, 1.9, 0], [1.6, 1.2, 0]], { n: 5 })); } },
    { name: 'Opposizione', w: 5.8, build(k, g) { ppl(k, g, [-0.6, 0.2, 0.2, { shirt: C.orange, pose: 'point' }]); g.add(at(k.signal('red', 1.4), 1.2, 0, 0)); } }],
  steps: [['Accesso', 'Sapere se tratti i suoi dati, quali e perché, e averne copia.', 'art. 15'], ['Rettifica', 'Far correggere dati sbagliati o incompleti.', 'art. 16'], ['Cancellazione, o oblio', 'Far cancellare i dati quando non servono più. Non è assoluto: se la legge obbliga a conservarli, restano.', 'art. 17'], ['Limitazione', '“Congelare” i dati mentre si chiarisce una contestazione.', 'art. 18'], ['Portabilità', 'Ricevere i dati in un formato leggibile da programmi, o farli passare a un altro titolare.', 'art. 20'], ['Opposizione e decisioni automatizzate', 'Dire no al trattamento, sempre possibile per il marketing diretto. E non subire decisioni importanti prese solo da un algoritmo.', 'art. 21, art. 22']].map(([title, what, req], st) => ({ st, title, html: card({ what, req }) })),
});
const breach = mk('breach', 'Data breach: 72 ore', 'Data breach', '6 min', 'Un portatile rubato con i dati dei dipendenti. L’orologio parte adesso.', `<p>Una <b>violazione dei dati personali</b> riguarda la CIA: riservatezza (dati visti), integrità (dati alterati), disponibilità (dati persi).</p>${tbl(['Articolo', 'Obbligo'], [['<b>33</b>', 'Notifica al Garante entro 72 ore, salvo rischio improbabile'], ['<b>34</b>', 'Comunicazione agli interessati se il rischio è elevato'], ['<b>33, par. 5</b>', 'Registro interno di <b>tutte</b> le violazioni']])}<p class="small">Aggiornamento: nell’UE si discute di portare il termine a 96 ore e di limitare la notifica ai casi di rischio elevato (Digital Omnibus). A dicembre 2026 è una proposta: valgono le 72 ore.</p>`, {
  accent: C.red, path: 'road', token: k => { const g = grp(); g.add(at(k.clock(0.9), 0, 1.2, 0, -Math.PI / 2)); return g; },
  stations: [
    { name: 'Scoperta', build(k, g) { P.desks(k, g, { n: 1, x: -1.2, screen: 'alert', shirt: C.orange }); ppl(k, g, [1.6, 0.2, -0.6, { shirt: C.ink, hood: C.ink, pose: 'walk' }]); } },
    { name: 'Valutazione', build(k, g) { P.meeting(k, g, { x: -1, shirts: [C.green, C.orange, C.dark] }); g.add(at(k.board(['Quali dati?', 'Quante persone?', 'Quale danno?'], { w: 2, color: E }), 2, 0, -0.6, -0.1)); } },
    { name: 'Garante', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: C.green }), -1.6, 0, 0), at(k.building({ w: 2.2, h: 2, d: 1.2, name: 'GARANTE' }), 1.8, 0, -0.5), k.flow([[-1.6, 1.6, 0], [0, 2.6, 0], [1.8, 2.1, 0]], { color: C.gold, n: 5 })); } },
    { name: 'Interessati', build(k, g) { P.team(k, g, { n: 4, z: 0.2, shirts: [C.orange, C.teal, C.pink, C.violet], pose: 'talk' }); } },
    { name: 'Registro', build(k, g) { g.add(at(k.desk({ screen: 'chart', shirt: C.green }), -0.8, 0, 0), at(k.db(C.blue, 0.8), 1.7, 0, 0)); } }],
  steps: [
    { st: 0, title: 'Ora zero: la scoperta', docs: ['Segnalazione'], html: card({ what: 'Il tempo parte quando il titolare è <b>ragionevolmente certo</b> che dati personali siano coinvolti. Se se ne accorge il responsabile, avvisa il titolare senza ritardo.', req: 'art. 33, par. 1 e 2' }) },
    { st: 1, title: 'Valutare il rischio per le persone', docs: ['Valutazione rischio'], html: card({ what: 'Furto d’identità? Discriminazione? Danno economico? Se il disco era cifrato e la chiave è al sicuro, il rischio può essere improbabile.', who: 'Titolare con DPO e cybersecurity', docs: 'Valutazione motivata' }) },
    { st: 2, title: 'Entro 72 ore: il Garante', docs: ['Notifica Garante'], html: card({ what: 'Si notifica con le informazioni disponibili; il resto può arrivare a fasi. Se si supera il termine, il ritardo va motivato.', docs: 'Notifica tramite il servizio in linea del Garante', req: 'art. 33' }) },
    { st: 3, title: 'Rischio elevato: avvisare le persone', docs: ['Comunicazione chiara'], html: card({ what: 'Con parole semplici: che cosa è successo, che conseguenze può avere, che cosa fare per proteggersi.', docs: 'Comunicazione agli interessati', req: 'art. 34' }) },
    { st: 4, title: 'Registrare e migliorare', docs: ['Registro violazioni'], html: card({ what: 'Ogni violazione si annota, anche se non notificata. Poi si corregge: per esempio, cifratura su tutti i portatili.', docs: 'Registro delle violazioni, azioni correttive', req: 'art. 33, par. 5' }) }],
});
const dpia = mk('dpia', 'DPIA: valutazione d’impatto', 'DPIA', '6 min', 'Prima di un trattamento rischioso ci si ferma a valutare.', `<p>Articolo <b>35</b>. Serve quando il trattamento può presentare un <b>rischio elevato</b> per le persone.</p>${ex('L’azienda vuole installare telecamere con analisi video nei depositi e tracciare i veicoli dei manutentori. Prima serve la DPIA, e in Italia vanno rispettate anche le regole sul controllo a distanza dei lavoratori.')}<h3>Privacy by design e by default</h3><p>L’articolo <b>25</b> chiede di pensare alla protezione dei dati fin dal progetto, e di partire dalle impostazioni più riservate.</p>`, {
  accent: C.blue, path: 'road', token: k => k.db(C.gold, 0.6),
  stations: [
    { name: 'Serve?', build(k, g) { g.add(at(k.board(['Larga scala?', 'Dati particolari?', 'Sorveglianza?'], { color: E }), -0.8, 0, -0.5)); ppl(k, g, [1.8, 0.2, -0.7, { shirt: C.green, pose: 'point' }]); } },
    { name: 'Descrivi', build(k, g) { g.add(at(k.db(C.blue, 0.7), -1.8, 0, 0), at(k.rack(), 1.8, 0, 0), k.flow([[-1.8, 1.2, 0], [0, 1.8, 0], [1.8, 1.4, 0]], { n: 5 })); } },
    { name: 'Valuta', build(k, g) { P.meeting(k, g, { shirts: [C.green, C.orange, C.blue, C.dark] }); } },
    { name: 'Mitiga', build(k, g) { g.add(at(k.lock(C.gold, 1.8), -1.2, 0.2, 0), at(k.shield(C.green, 1.4), 1.2, 1.2, 0)); } },
    { name: 'Decidi', build(k, g) { g.add(at(k.signal('green', 1.5), -1.4, 0, 0)); ppl(k, g, [0.6, 0.2, 0.2, { shirt: C.dark, pose: 'talk' }], [1.8, 0.2, -0.4, { shirt: C.green }]); } }],
  steps: [
    { st: 0, title: 'Serve una DPIA?', docs: ['Esame preliminare'], html: card({ what: 'È obbligatoria per profilazione con effetti significativi, dati particolari su larga scala, sorveglianza sistematica di zone pubbliche. Il Garante pubblica un elenco di casi.', req: 'art. 35, par. 1, 3 e 4' }) },
    { st: 1, title: 'Descrivere il trattamento', docs: ['Mappa flussi dati'], html: card({ what: 'Quali dati, di chi, per quale scopo, dove vanno, per quanto tempo restano.', docs: 'Descrizione sistematica, collegata al registro dei trattamenti (RoPA)' }) },
    { st: 2, title: 'Valutare necessità e rischi', docs: ['Analisi rischi'], html: card({ what: 'È davvero necessario? C’è un modo meno invasivo? Che danni potrebbero subire le persone? Si chiede il parere del DPO.', req: 'art. 35, par. 2 e 7' }) },
    { st: 3, title: 'Ridurre il rischio', docs: ['Piano misure'], html: card({ what: 'Pseudonimizzazione, cifratura, tempi di conservazione brevi, accessi limitati.', req: 'art. 25, art. 32' }) },
    { st: 4, title: 'Decidere', docs: ['DPIA approvata'], html: card({ what: 'Se il rischio residuo resta elevato, prima di partire si <b>consulta il Garante</b>. Altrimenti si avvia e si riesamina quando qualcosa cambia.', req: 'art. 36' }) }],
});

export default [cra, ciclo, segn, gdpr, ruoli, diritti, breach, dpia];
