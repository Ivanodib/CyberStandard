// ISO/IEC 27001:2022: sistema di gestione, Annex A e processi
import { THREE, C, at, box, cyl, sph, tor, grp, gsap } from '../kit.js';
import { arcScene, P } from '../arc.js';
import { scan, bugOut } from './ssdlc.js';
import { card, ul, tip, ex, tbl, kv } from '../html.js';
import { THEMES } from '../content/annexa.js';

const BG = '#a8432f', SL = '#f7ece6', SEC = C.orange, IT = C.blue, MG = C.dark, USR = C.teal, BAD = C.ink;
const proc = (id, title, time, summary, html, cfg) => ({ id: 'iso/' + id, parent: 'iso', title, short: title, color: BG, accent: cfg.accent || C.orange, time, summary, html, steps: cfg.steps, build: arcScene({ slab: SL, ...cfg }) });
const ppl = (k, g, ...l) => l.forEach(([x, z, ry, o], i) => g.add(at(k.person({ seed: i * 2.1 + x + 6, ...o }), x, 0, z, ry)));

/* ---------- Panoramica: PDCA e processi ---------- */
const CL = [
  ['PLAN', C.blue, 'Pianificare · clausole 4, 5, 6, 7', ul('<b>4 Contesto</b>: chi siamo, chi ha aspettative su di noi, qual è il perimetro', '<b>5 Leadership</b>: la direzione si impegna, approva la politica, assegna i ruoli', '<b>6 Pianificazione</b>: valutazione e trattamento del rischio, SoA, obiettivi', '<b>7 Supporto</b>: risorse, competenze, consapevolezza, documenti')],
  ['DO', C.green, 'Attuare · clausola 8', ul('<b>8 Attività operative</b>: si eseguono i processi, si rifà la valutazione del rischio a intervalli stabiliti, si applica il piano di trattamento')],
  ['CHECK', C.yellow, 'Verificare · clausola 9', ul('<b>9.1</b> monitoraggio e misurazione (KPI)', '<b>9.2</b> audit interno', '<b>9.3</b> riesame di direzione')],
  ['ACT', C.red, 'Correggere · clausola 10', ul('<b>10.1</b> miglioramento continuo', '<b>10.2</b> non conformità e azioni correttive')],
];
const PROC = [
  ['iso/risk', 'Rischio', (k, g) => { const cs = [C.green, C.green, C.yellow, C.green, C.yellow, C.red, C.yellow, C.red, C.red]; cs.forEach((c, i) => g.add(box(0.72, 0.2 + (i % 3 + Math.floor(i / 3)) * 0.22, 0.72, c, (i % 3 - 1) * 0.8, 0, (1 - Math.floor(i / 3)) * 0.8))); }],
  ['iso/incident', 'Incidenti', (k, g) => { g.add(at(k.desk({ screen: 'alert', shirt: C.red }), 0, 0, 0), at(k.bell(), 1.2, 0, 0.8)); }],
  ['iso/vuln', 'Vulnerabilità', (k, g) => { g.add(at(k.bug(C.red, 2), 0, 0, 0.2), at(k.magnifier(1.6), 0.2, 1.8, 0.5)); }],
  ['iso/bcm', 'Continuità', (k, g) => { const a = at(k.building({ w: 1.3, h: 2, d: 1.2 }), -0.8, 0, 0), b = at(k.building({ w: 1.3, h: 2, d: 1.2, color: C.teal }), 0.9, 0, 0); g.add(a, b, k.flow([[-0.8, 2.4, 0], [0.05, 3, 0], [0.9, 2.4, 0]], { n: 4, color: C.green })); }],
  ['iso/ssdlc', 'SSDLC', (k, g) => { g.add(at(k.desk({ screen: 'code', shirt: C.blue }), -0.3, 0, 0), at(k.crate(C.blue, 0.6), 1.2, 0, 0.5)); }],
  ['iso/access', 'Accessi', (k, g) => { g.add(at(k.lock(C.gold, 2.4), 0, 0.3, 0)); }],
  ['iso/supplier', 'Fornitori', (k, g) => { g.add(at(k.factory({ roof: C.orange }), 0, 0, 0)); g.children.at(-1).scale.setScalar(0.72); }],
  ['iso/change', 'Cambiamenti', (k, g) => { P.meeting(k, g, { shirts: [C.blue, C.orange, C.dark] }); }],
  ['iso/audit', 'Audit', (k, g) => { g.add(at(k.board(['Requisito', 'Evidenza', 'Esito'], { w: 1.8, h: 1.2, color: C.green }), -0.4, 0, -0.4), at(k.person({ shirt: C.dark, pose: 'point' }), 1.1, 0, 0.4)); }],
];
const main = {
  id: 'iso', parent: '', title: 'ISO/IEC 27001', short: 'ISO 27001', color: BG, accent: C.orange, time: '12 min',
  summary: 'La norma per gestire la sicurezza delle informazioni di un’organizzazione. Al centro gira il ciclo PDCA, intorno i processi che lo tengono vivo.',
  html: `<p>La <b>ISO/IEC 27001:2022</b> non elenca tecnologie da comprare: chiede di costruire un <b>ISMS</b>, un sistema di gestione che decide, misura e migliora.</p>
  <h3>Com’è fatta</h3>${tbl(['Parte', 'Contenuto', 'Obbligatoria?'], [['Clausole 4-10', 'Come governare l’ISMS', 'Sì, tutte'], ['Annex A', '93 controlli in 4 temi', 'Si scelgono in base al rischio; le esclusioni si motivano nella SoA']])}
  <h3>E i livelli di sicurezza?</h3><p>La ISO 27001 <b>non ha livelli</b> come gli SL della IEC 62443. È l’azienda a definire le proprie scale:</p>${ul('<b>classificazione</b> delle informazioni, per esempio Pubblico, Interno, Riservato, Segreto', '<b>livelli di rischio</b> e soglia di accettazione', '<b>gravità</b> degli incidenti, per esempio da P1 a P4')}
  <h3>La famiglia 27000</h3>${tbl(['Norma', 'A che cosa serve'], [['27000', 'Vocabolario'], ['27002', 'Guida pratica ai 93 controlli'], ['27005', 'Gestione del rischio'], ['27035', 'Gestione degli incidenti'], ['27701', 'Estende il tema alla privacy'], ['22301', 'Continuità operativa (norma separata)']])}
  ${tip('Certificabile è la <b>27001</b>. La 27002 è una guida: nessuno si certifica 27002.')}`,
  build(k, ui) {
    const root = grp(), ring = grp();
    CL.forEach(([n, c, t, h], i) => {
      const sh = new THREE.Shape(), a0 = i * Math.PI / 2 + 0.09, a1 = a0 + Math.PI / 2 - 0.3; sh.absarc(0, 0, 4, a0, a1); sh.lineTo(Math.cos(a1 + 0.16) * 3.2, Math.sin(a1 + 0.16) * 3.2); sh.absarc(0, 0, 2.3, a1, a0, true);
      const m = new THREE.Mesh(k.own(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, curveSegments: 24 })), k.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }))); m.rotation.x = Math.PI / 2; m.position.y = 0.95; m.castShadow = m.receiveShadow = true; const g = grp(m);
      const am = (a0 + a1) / 2, l = k.label(n, Math.cos(am) * 3.2, 1.5, Math.sin(am) * 3.2, { cls: 'foc', click: () => ui.info(t, h) }); g.add(l); k.hot(g, () => ui.info(t, h)); ring.add(g);
    });
    k.tick((t, dt) => (ring.rotation.y -= dt * 0.12)); root.add(ring);
    const hub = at(k.plate('ISMS', { w: 2.4, h: 1, bg: C.white, fg: BG, size: 0.8 }), 0, 1.9, 0); k.tick(t => (hub.rotation.y = Math.sin(t * 0.5) * 0.4)); root.add(cyl(1.7, 1.8, 0.5, C.white), box(0.16, 1.3, 0.16, C.dark, 0, 0.4, 0), hub);
    const n = PROC.length + 1; PROC.forEach(([id, name, b], i) => { const a = -Math.PI / 2 + (i + 1) / n * Math.PI * 2, g = at(grp(cyl(1.95, 2.05, 0.3, SL)), Math.cos(a) * 9.4, 0, Math.sin(a) * 8.4), inn = at(grp(), 0, 0.3, 0); b(k, inn); g.add(inn, k.label(name, 0, 3.5, 0, { cls: 'foc', click: () => ui.go(id) })); k.hot(g, () => ui.go(id)); root.add(g); });
    // Parete dell'Annex A
    const w = at(grp(k.slab(7, 2, SL)), 0, 0, -9.2); let q = 0; THEMES.forEach(t => t.items.forEach(() => { w.add(box(0.36, 0.36, 0.36, t.color, -3 + (q % 16) * 0.4, 0.3 + Math.floor(q / 16) * 0.4, -0.1, 0.04)); q++; })); k.hot(w, () => ui.go('iso/annexa')); w.add(k.label('Annex A · 93 controlli', 0, 3.6, 0, { cls: 'foc', click: () => ui.go('iso/annexa') })); root.add(w);
    return { root, kit: k, view: { t: [0, 0.4, -0.3], r: 12.6, az: 8, el: 42 } };
  },
};

/* ---------- Annex A ---------- */
const HELP = { '8.8': 'iso/vuln', '5.24': 'iso/incident', '5.25': 'iso/incident', '5.26': 'iso/incident', '5.27': 'iso/incident', '5.29': 'iso/bcm', '5.30': 'iso/bcm', '8.25': 'iso/ssdlc', '8.28': 'iso/ssdlc', '8.29': 'iso/ssdlc', '8.31': 'iso/ssdlc', '8.32': 'iso/change', '5.15': 'iso/access', '5.18': 'iso/access', '5.19': 'iso/supplier', '5.21': 'iso/supplier', '5.35': 'iso/audit' };
const annexa = {
  id: 'iso/annexa', parent: 'iso', title: 'Annex A: i 93 controlli', short: 'Annex A', color: BG, accent: C.blue, time: '10 min',
  summary: 'Ogni cubo è un controllo. Passaci sopra per leggerne il nome, cliccalo per il dettaglio. I cubi d’oro sono gli 11 introdotti nel 2022.',
  html: `${tbl(['Tema', 'Numeri', 'Quanti'], THEMES.map(t => [`<b>${t.name}</b>`, `${t.n}.1 - ${t.n}.${t.items.length}`, t.items.length]))}<p>Totale: <b>93</b>. L’edizione 2013 ne aveva 114, in 14 gruppi.</p>
  <h3>Come si usano</h3><p>Per ogni rischio si scelgono le misure, poi si confrontano con l’Annex A per non dimenticare nulla. Il risultato è la <b>SoA</b>:</p>${tbl(['Controllo', 'Si applica?', 'Motivo', 'Stato'], [['8.8 Vulnerabilità', 'Sì', 'Rischio R5', 'Attuato'], ['8.30 Sviluppo esternalizzato', 'No', 'Tutto lo sviluppo è interno', '—']])}
  <h3>Elenco completo</h3>${THEMES.map(t => `<details><summary><i style="background:${t.color}"></i>${t.name} <span>${t.items.length}</span></summary><ul class="sr">${t.items.map(c => `<li><b>${c.id}</b> ${c.name}${c.isNew ? ' <em>nuovo</em>' : ''}</li>`).join('')}</ul></details>`).join('')}`,
  build(k, ui) {
    const root = grp(), all = [], pos = [[-6, -4, 7], [5.5, -4.6, 4], [5.5, 0.6, 5], [-5.5, 5.4, 7]];
    THEMES.forEach((t, ti) => {
      const cols = [8, 4, 5, 9][ti], rows = Math.ceil(t.items.length / cols), s = 1.12, [px, pz] = [[-4.8, -3.6], [5, -5.2], [5.2, -0.6], [-0.2, 4.8]][ti], g = at(grp(k.slab(cols * s + 0.6, rows * s + 0.6, SL)), px, 0, pz);
      const cv = document.createElement('canvas'); cv.width = cols * 96; cv.height = rows * 96; const x = cv.getContext('2d'); x.font = '700 42px "Barlow Condensed"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
      t.items.forEach((c, i) => { x.fillStyle = c.isNew ? '#1b2228' : '#fff'; x.fillText(c.id, (i % cols) * 96 + 48, Math.floor(i / cols) * 96 + 50); });
      const tex = k.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const tm = k.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
      t.items.forEach((c, i) => {
        const cx = i % cols, cy = Math.floor(i / cols), b = grp(box(0.98, 0.7, 0.98, c.isNew ? C.gold : t.color, 0, 0, 0, 0.1)), pg = k.own(new THREE.PlaneGeometry(0.9, 0.9)), uv = pg.attributes.uv;
        for (let v = 0; v < 4; v++) uv.setXY(v, (cx + uv.getX(v)) / cols, 1 - (cy + 1 - uv.getY(v)) / rows);
        const f = new THREE.Mesh(pg, tm); f.rotation.x = -Math.PI / 2; f.position.y = 0.712; b.add(f); at(b, (cx - (cols - 1) / 2) * s, 0.28, (cy - (rows - 1) / 2) * s);
        k.hot(b, () => ui.info(`${c.id} · ${c.name}`, `<p class="lead">Tema: ${t.name}.${c.isNew ? ' Introdotto con l’edizione 2022.' : ''}</p>${HELP[c.id] ? `<p><button type="button" class="btn" data-go="${HELP[c.id]}">Guarda il processo animato</button></p>` : ''}<p class="small">Indicazioni complete: ISO/IEC 27002:2022, paragrafo ${c.id}.</p>`), { move: () => ui.tip(`${c.id} · ${c.name}`), out: () => ui.tip('') });
        g.add(b); all.push([b.children[0], f, px + b.position.x, pz + b.position.z]);
      });
      g.add(k.label(`${t.name} · ${t.items.length}`, 0, 1.9, -rows * s / 2 - 0.4, { cls: 'foc', click: () => ui.info(`${t.n} · Controlli ${t.name.toLowerCase()}`, ul(...t.items.map(c => `<b>${c.id}</b> ${c.name}`))) })); root.add(g);
    });
    k.tick(t => all.forEach(([b, f, x, z]) => { const y = Math.max(0, Math.sin(t * 1.1 - Math.hypot(x, z) * 0.55)) * 0.16; b.position.y = 0.35 + y; f.position.y = 0.712 + y; }));
    return { root, kit: k, view: { t: [0, 0, 0], r: 10.4, az: 10, el: 55 } };
  },
};

/* ---------- Gestione del rischio ---------- */
const risk = proc('risk', 'Gestione del rischio', '8 min', 'Il motore dell’ISMS: dalle informazioni da proteggere alle decisioni della direzione.', `<p>Clausole <b>6.1.2</b>, <b>6.1.3</b>, <b>8.2</b> e <b>8.3</b>. Il metodo lo sceglie l’azienda, ma dev’essere <b>ripetibile</b>. La guida è la ISO/IEC 27005.</p><h3>La formula</h3><p class="q">Rischio = probabilità × impatto</p>${tbl(['Termine', 'Significato'], [['Minaccia', 'Chi o cosa può causare danno'], ['Vulnerabilità', 'La debolezza che lo permette'], ['Rischio inerente', 'Prima delle contromisure'], ['Rischio residuo', 'Dopo le contromisure']])}<h3>Guardalo in pratica</h3><div class="links"><button type="button" class="lk" data-go="risk/costruire"><b>Costruire un risk assessment da zero</b></button><button type="button" class="lk" data-go="risk/impianto"><b>L’esempio di un impianto ferroviario</b></button></div>`, {
  accent: C.blue, path: 'road', token: k => at(k.crate(C.gold, 0.7), 0, 0, 0),
  stations: [
    { name: 'Criteri', build(k, g) { P.meeting(k, g, { shirts: [MG, SEC, IT, C.violet] }); g.add(at(k.board(['Scala probabilità', 'Scala impatto', 'Soglia: 6'], { w: 2, color: C.blue }), 2.3, 0, -1, -0.2)); } },
    { name: 'Identifica', build(k, g) { g.add(at(k.db(C.teal), -2.2, 0, 0), at(k.rack(), -1, 0, -0.3), at(k.magnifier(1.5), 0.6, 1.7, 0.4)); ppl(k, g, [2, 0.2, -0.6, { shirt: SEC, pose: 'talk' }], [1, 0.4, 0.6, { shirt: IT }]); } },
    { name: 'Analizza', build(k, g) { for (let i = 0; i < 25; i++) { const x = i % 5, y = Math.floor(i / 5), v = (x + 1) * (y + 1); g.add(box(0.6, 0.12 + v * 0.05, 0.6, v > 12 ? C.red : v > 6 ? C.yellow : C.green, -1.3 + x * 0.66, 0, 1.2 - y * 0.6, 0.04)); } ppl(k, g, [2.6, 0.2, -1, { shirt: SEC, pose: 'point' }]); } },
    { name: 'Tratta', build(k, g) { ['Riduci', 'Trasferisci', 'Evita', 'Accetta'].forEach((t, i) => g.add(at(k.plate(t, { w: 1.5, h: 0.6, bg: [C.green, C.blue, C.violet, C.yellow][i], fg: i === 3 ? C.ink : '#fff', size: 0.42 }), -2.4 + i * 1.6, 1.2, 0.2), cyl(0.05, 0.05, 0.9, C.dark, -2.4 + i * 1.6, 0, 0.1))); } },
    { name: 'Accetta e riesamina', label: 'Accetta', build(k, g) { ppl(k, g, [-1.2, 0.2, 0.5, { shirt: MG, pose: 'talk' }], [1.4, 0.2, -0.5, { shirt: SEC }]); g.add(at(k.table(C.white, 0.8), 0.1, 0, 0.3), at(k.clock(0.9), 2.5, 1.6, -0.8)); } }],
  steps: [
    { st: 0, title: 'Stabilire i criteri', docs: ['Metodologia rischio'], html: card({ what: 'Prima di valutare si fissano le regole: scale di probabilità e impatto, soglia sotto la quale il rischio è accettabile.', who: 'CISO e direzione', docs: 'Metodologia di gestione del rischio', req: '6.1.2 a)' }) },
    { st: 1, title: 'Identificare i rischi', docs: ['Inventario asset', 'Elenco rischi'], html: card({ what: 'Che cosa può compromettere riservatezza, integrità e disponibilità (CIA)? A ogni rischio si assegna un <b>proprietario</b>.', who: 'Responsabili dei processi con il CISO', docs: 'Inventario degli asset, registro dei rischi', req: '6.1.2 c), A 5.9' }) },
    { st: 2, title: 'Analizzare e ponderare', docs: ['Matrice rischi'], html: card({ what: 'Si stimano probabilità e impatto, si confronta il risultato con la soglia e si ordinano le priorità.', docs: 'Matrice e registro compilato', req: '6.1.2 d), e)' }) },
    { st: 3, title: 'Scegliere il trattamento', docs: ['Piano trattamento', 'SoA'], html: card({ what: 'Quattro strade per ogni rischio sopra soglia.', docs: 'Piano di trattamento (RTP), Dichiarazione di Applicabilità (SoA)', req: '6.1.3', more: ul('<b>Riduci</b>: applichi controlli', '<b>Trasferisci o condividi</b>: assicurazione, fornitore', '<b>Evita</b>: smetti di fare l’attività rischiosa', '<b>Accetta</b>: con firma del proprietario') }) },
    { st: 4, title: 'Accettare il residuo e ricominciare', docs: ['Accettazione firmata'], html: card({ what: 'Il proprietario del rischio approva il piano e firma il rischio residuo. Si rivaluta a intervalli pianificati e a ogni cambiamento importante.', who: 'Proprietari dei rischi, direzione', docs: 'Approvazione del piano e accettazione del rischio residuo', req: '6.1.3 f), 8.2, 8.3' }) }],
});

/* ---------- Incidenti ---------- */
const incident = proc('incident', 'Gestione degli incidenti', '8 min', 'Un allarme percorre la linea: dalla preparazione alla lezione imparata.', `<p>Controlli <b>A 5.24 - 5.28</b> e <b>A 6.8</b>. La guida è la ISO/IEC 27035.</p>${tbl(['Parola', 'Significato'], [['<b>Evento</b>', 'Qualcosa di rilevante è successo: un accesso fallito'], ['<b>Incidente</b>', 'Uno o più eventi che compromettono o minacciano davvero l’azienda']])}<h3>Livelli di gravità (esempio)</h3>${tbl(['Livello', 'Esempio', 'Presa in carico'], [['P1 Critico', 'Ransomware in corso', '15 minuti'], ['P2 Alto', 'Account amministratore violato', '1 ora'], ['P3 Medio', 'Malware su un solo PC', '4 ore'], ['P4 Basso', 'E-mail di phishing non aperta', '1 giorno']])}<p class="small">Tempi di esempio: li stabilisce l’azienda.</p>`, {
  accent: C.red, path: 'road', token: k => { const g = grp(k.bell()); g.children[0].scale.setScalar(1.5); return g; },
  stations: [
    { name: 'Prepara', build(k, g) { P.team(k, g, { x: 1.3, z: 0.3, shirts: [SEC, IT, MG] }); g.add(at(k.board(['Ruoli', 'Contatti', 'Procedure', 'Esercitazioni'], { color: C.red }), -1.8, 0, -0.6, 0.15)); } },
    { name: 'Rileva', build(k, g) { P.desks(k, g, { x: -1.4, n: 2, screen: 'log', shirt: SEC }); g.add(at(k.bigScreen('alert', 2, 1.3, 1), 2.1, 0, -0.8, -0.2)); ppl(k, g, [2.4, 0.7, -2.4, { shirt: USR, pose: 'talk' }]); } },
    { name: 'Valuta', build(k, g) { P.meeting(k, g, { x: -1, shirts: [SEC, IT, MG] }); ['P1', 'P2', 'P3', 'P4'].forEach((p, i) => g.add(at(k.plate(p, { w: 0.9, h: 0.5, bg: [C.red, C.orange, C.yellow, C.green][i], fg: i === 2 ? C.ink : '#fff', size: 0.42 }), 2.2, 2.05 - i * 0.55, 0))); } },
    { name: 'Contieni', build(k, g) { const r = at(k.rack({ led: C.red }), 0, 0, -0.1), w = at(k.firewall(2, 1), 0, 0, 1.1); g.add(r, w, at(k.bug(C.red, 1.2), 0.9, 0, 0.2)); ppl(k, g, [-2, 0.2, 1.2, { shirt: SEC, pose: 'point' }], [2.4, 0.2, -1.2, { shirt: IT }]); return { r, w }; } },
    { name: 'Ripristina', build(k, g) { g.add(at(k.db(C.green), -1.6, 0, -0.1), at(k.rack({ led: C.green }), 1, 0, -0.2), k.flow([[-1.6, 1.4, 0], [-0.3, 2, 0], [1, 1.6, 0.2]], { color: C.green, n: 5 })); ppl(k, g, [2.3, 0.3, -0.8, { shirt: IT, pose: 'cheer' }]); } },
    { name: 'Impara', build(k, g) { g.add(at(k.board(['Che cosa è successo', 'Perché', 'Che cosa cambia'], { color: C.green }), -1.2, 0, -0.7)); P.team(k, g, { x: -1.2, z: 0.8, ry: Math.PI, shirts: [SEC, IT, USR] }); } }],
  steps: [
    { st: 0, title: 'Preparare', docs: ['Piano incidenti', 'Lista contatti'], html: card({ what: 'L’incidente si vince prima: ruoli, contatti delle autorità, procedure scritte, esercitazioni.', docs: 'Piano di risposta, lista contatti, procedure operative', req: 'A 5.24, A 5.5' }) },
    { st: 1, title: 'Rilevare e segnalare', docs: ['Ticket evento'], html: card({ what: 'Il SIEM genera un allarme, oppure un dipendente segnala un’e-mail strana. Segnalare dev’essere facile e senza paura di punizioni.', who: 'SOC e tutti i dipendenti', docs: 'Ticket dell’evento con data e ora', req: 'A 6.8, A 8.15, A 8.16' }) },
    { st: 2, title: 'Valutare e classificare', docs: ['Classificazione', 'Notifiche'], html: card({ what: 'È davvero un incidente? Quanto è grave? Chi va avvisato?', docs: 'Classificazione, decisione sulle notifiche', req: 'A 5.25', more: tbl(['Norma', 'A chi', 'Entro'], [['<b>GDPR</b>', 'Garante, se ci sono dati personali e un rischio', '72 ore'], ['<b>NIS2</b>', 'CSIRT Italia, se l’incidente è significativo', '24 ore preallarme, 72 ore notifica, 1 mese relazione'], ['<b>CRA</b>', 'CSIRT ed ENISA, se riguarda un prodotto', '24 ore, 72 ore, poi relazione finale']]) }) },
    { st: 3, title: 'Contenere ed eliminare', docs: ['Prove raccolte', 'Diario azioni'], fx(tl, c) { tl.fromTo(c.refs.w.scale, { y: 0.01 }, { y: 1, duration: 0.8, ease: 'bounce.out' }, 2).call(() => c.refs.r.userData.led(C.yellow), null, 3).call(() => c.refs.r.userData.led(C.green), null, 4.5); }, html: card({ what: 'Si isola il sistema colpito, si conservano le prove, poi si elimina la causa.', who: 'Squadra di risposta, sistemisti', docs: 'Prove con catena di custodia, diario delle azioni', req: 'A 5.26, A 5.28', more: tip('Non spegnere subito il computer infetto: la memoria contiene prove. Prima scollegalo dalla rete.') }) },
    { st: 4, title: 'Ripristinare', docs: ['Verbale ripristino'], html: card({ what: 'Si riparte da backup verificati e si sorveglia il sistema: gli attaccanti a volte ritornano.', docs: 'Verbale di ripristino', req: 'A 8.13, A 5.29' }) },
    { st: 5, title: 'Imparare', docs: ['Rapporto finale', 'Azioni correttive'], html: card({ what: 'Riunione senza colpevoli: che cosa è successo, perché, che cosa cambiamo? Si aggiornano rischi, controlli e formazione.', docs: 'Rapporto finale, azioni correttive', req: 'A 5.27, clausola 10.2' }) }],
});

/* ---------- Vulnerabilità ---------- */
const vuln = proc('vuln', 'Gestione delle vulnerabilità', '7 min', 'Un ciclo che non finisce mai: ogni giorno escono nuove falle.', `<p>Controllo <b>A 8.8</b>. Il ciclo gira di continuo.</p><h3>Gravità CVSS 3.1 e 4.0</h3>${tbl(['Punteggio', 'Livello', 'Tempo di correzione (esempio)'], [['9,0 - 10', 'Critica', '7 giorni'], ['7,0 - 8,9', 'Alta', '30 giorni'], ['4,0 - 6,9', 'Media', '90 giorni'], ['0,1 - 3,9', 'Bassa', 'Prossimo aggiornamento']])}${tip('Il CVSS da solo non basta. Una falla “alta” già sfruttata (catalogo KEV) su un server esposto viene prima di una “critica” su un sistema isolato.')}`, {
  closed: true, accent: C.violet, path: 'road', token: k => k.bug(C.red, 2),
  stations: [
    { name: 'Inventario', build(k, g) { [0, 1, 2].forEach(i => g.add(at(k.rack(), -2.4 + i, 0, -0.4))); g.add(at(k.switchbox(), 1.4, 0, 0)); ppl(k, g, [2.5, 0.3, -0.7, { shirt: IT, pose: 'point' }]); } },
    { name: 'Scoperta', build(k, g) { g.add(at(k.rack({ led: C.red }), -1.2, 0, -0.2), at(k.magnifier(1.8), -1.1, 1.6, 0.7), at(k.desk({ screen: 'log', shirt: SEC }), 1.4, 0, 0)); } },
    { name: 'Priorità', build(k, g) { ['9,8', '7,5', '5,3', '2,1'].forEach((t, i) => { const h = 2.1 - i * 0.5; g.add(box(0.9, h, 0.7, [C.red, C.orange, C.yellow, C.green][i], -2.2 + i * 1.1, 0, 0)); g.add(at(k.plate(t, { w: 0.8, h: 0.42, bg: C.white, size: 0.36 }), -2.2 + i * 1.1, h + 0.3, 0)); }); ppl(k, g, [2.5, 0.2, -0.8, { shirt: SEC, pose: 'talk' }]); } },
    { name: 'Correzione', build(k, g) { P.desks(k, g, { n: 2, screen: 'check', shirt: IT, x: -0.8 }); g.add(at(k.shield(C.green, 1.2), 2.3, 1.2, 0)); } },
    { name: 'Verifica', build(k, g) { g.add(at(k.bigScreen('check', 2.2, 1.4), -0.8, 0, -0.5)); ppl(k, g, [1.7, 0.2, -0.7, { shirt: SEC, pose: 'cheer' }]); } }],
  steps: [
    { st: 0, title: 'Sapere che cosa si ha', docs: ['Inventario asset', 'SBOM'], html: card({ what: 'Non puoi correggere quello che non sai di avere. Per il software serve anche la SBOM.', docs: 'Inventario di hardware e software', req: 'A 5.9, A 8.8' }) },
    { st: 1, title: 'Scoprire', docs: ['Report scansione'], html: card({ what: 'Scansioni VA, avvisi dei fornitori, banche dati CVE, segnalazioni esterne.', docs: 'Report delle scansioni', req: 'A 8.8, A 5.7', more: ex('Sulle reti di segnalamento le scansioni attive possono bloccare apparati vecchi: si preferisce l’ascolto passivo o un ambiente di prova.') }) },
    { st: 2, title: 'Dare priorità', docs: ['Lista priorità'], html: card({ what: 'Gravità (CVSS), probabilità di sfruttamento (EPSS, KEV), esposizione e importanza dell’asset.', docs: 'Elenco ordinato con scadenze e responsabili' }) },
    { st: 3, title: 'Correggere o mitigare', gate: true, docs: ['Change request'], html: card({ what: 'Si applica la patch attraverso la gestione dei cambiamenti. Se non si può, si mitiga: segmentazione, servizio disattivato.', docs: 'Richiesta di cambiamento, registro delle eccezioni approvate', gate: 'Patch provata in ambiente di test prima della produzione', req: 'A 8.32' }) },
    { st: 4, title: 'Verificare e misurare', gate: true, docs: ['Scansione pulita', 'KPI'], html: card({ what: 'Si ripete la scansione. Si misura il tempo medio di correzione e quante scadenze sono rispettate.', docs: 'Scansione di conferma, KPI mensili', gate: 'La vulnerabilità non compare più', req: 'clausola 9.1' }) }],
});

/* ---------- SSDLC ---------- */
const ssdlc = proc('ssdlc', 'SSDLC secondo ISO 27001', '9 min', 'Il codice attraversa tre ambienti separati: sviluppo, test, produzione. Tra uno e l’altro, un gate.', `<p>La ISO 27001 non descrive un ciclo in 8 pratiche come la 62443-4-1: fissa <b>controlli</b> che l’azienda organizza nel proprio SSDLC.</p>${tbl(['Controllo', 'Tema'], [['A 8.25', 'Ciclo di vita dello sviluppo sicuro'], ['A 8.26', 'Requisiti di sicurezza delle applicazioni'], ['A 8.27', 'Architettura e principi di ingegneria sicura'], ['A 8.28', 'Codifica sicura (nuovo nel 2022)'], ['A 8.29', 'Test di sicurezza'], ['A 8.30', 'Sviluppo esternalizzato'], ['A 8.31', 'Separazione degli ambienti'], ['A 8.32', 'Gestione dei cambiamenti'], ['A 8.33', 'Dati di test'], ['A 8.4', 'Accesso al codice sorgente']])}<h3>Differenza con la 4-1</h3>${tbl(['', 'ISO 27001', 'IEC 62443-4-1'], [['Protegge', 'Le informazioni dell’azienda', 'Il prodotto venduto'], ['Dettaglio', 'Obiettivi da adattare', '47 requisiti di processo'], ['Maturità', 'Non prevista', 'ML 1-4']])}`, {
  accent: C.blue, train: C.blue,
  stations: [
    { name: 'Requisiti', build(k, g) { P.meeting(k, g, { x: -1.3, shirts: [USR, IT, SEC] }); g.add(at(k.board(['Dati trattati', 'Accessi', 'Obblighi di legge'], { w: 2.1, color: C.blue }), 1.8, 0, -0.7, -0.15)); } },
    { name: 'Progetto', build(k, g) { g.add(at(k.db(C.teal, 0.8), -2, 0, 0), at(k.firewall(1.1, 0.9), -0.4, 0, 0), at(k.building({ w: 1.4, h: 1.7, d: 1 }), 1.2, 0, -0.2)); ppl(k, g, [2.7, 0.4, -0.9, { shirt: SEC, pose: 'point' }]); } },
    { name: 'Sviluppo', color: '#dce8fb', w: 8, build(k, g) { P.desks(k, g, { n: 3, shirt: IT, x: -0.3, gap: 2.1 }); scan(k, g, -1.6, 'SAST', C.teal); scan(k, g, 1.7, 'SCA', C.violet); } },
    { name: 'Test', color: '#fdf0cc', w: 8, build(k, g) { P.desks(k, g, { n: 2, shirt: C.violet, screen: 'log', x: -1.4 }); ppl(k, g, [2.4, 0.3, -0.7, { shirt: BAD, hood: BAD, pose: 'type' }]); scan(k, g, -1.6, 'DAST', C.blue); scan(k, g, 1.7, 'PT', C.red); } },
    { name: 'Produzione', color: '#d6efdf', build(k, g) { [0, 1, 2].forEach(i => g.add(at(k.rack({ led: C.green }), -1.8 + i, 0, -0.3))); ppl(k, g, [2, 0.3, -0.7, { shirt: IT, pose: 'cheer' }]); } },
    { name: 'Esercizio', build(k, g) { P.desks(k, g, { n: 2, screen: 'chart', shirt: SEC, x: -0.8 }); g.add(at(k.bell(C.yellow), 2, 0, 0.4)); } }],
  steps: [
    { st: 0, title: 'Requisiti di sicurezza', gate: true, docs: ['Requisiti sicurezza', 'Esame privacy'], html: card({ what: 'Che dati tratta l’applicazione? Chi vi accede? Quali leggi si applicano? Le risposte diventano requisiti.', who: 'Utente interno, analista, cybersecurity', docs: 'Requisiti di sicurezza; se ci sono dati personali, esame privacy ed eventuale DPIA', gate: 'Requisiti approvati', req: 'A 8.26, A 5.8, A 5.34' }) },
    { st: 1, title: 'Architettura sicura', gate: true, docs: ['Architettura', 'Threat model'], html: card({ what: 'Si applicano principi noti: minimo privilegio, difesa in profondità, niente fiducia implicita.', docs: 'Documento di architettura, threat model', gate: 'Design review superata', req: 'A 8.27' }) },
    { st: 2, title: 'Sviluppo: codifica sicura', gate: true, docs: ['Code review', 'SAST e SCA'], fx(tl, c) { bugOut(c, tl, -1.6, 0.4); }, html: card({ what: 'Ambiente di sviluppo separato. Il codice è rivisto da un collega e analizzato in automatico.', who: 'Sviluppatori, con strumenti gestiti dalla cybersecurity', docs: 'Code review, report SAST e SCA, SBOM', gate: 'Nessun difetto critico, review approvata', req: 'A 8.28, A 8.4, A 8.31' }) },
    { st: 3, title: 'Test con dati finti', gate: true, docs: ['Report DAST', 'Report PT'], fx(tl, c) { bugOut(c, tl, 1.7, 0.6, C.yellow); }, html: card({ what: 'Ambiente di test separato, <b>senza dati reali</b> dei clienti: si usano dati sintetici o mascherati.', who: 'Tester, penetration tester', docs: 'Report DAST e penetration test, accettazione dell’utente', gate: 'Vulnerabilità alte corrette, accettazione firmata', req: 'A 8.29, A 8.33, A 8.11' }) },
    { st: 4, title: 'Rilascio in produzione', gate: true, docs: ['Change approvato'], html: card({ what: 'Lo sviluppatore non pubblica da solo: serve l’approvazione del cambiamento e un piano per tornare indietro.', docs: 'Richiesta di cambiamento, piano di ritorno', gate: 'Approvazione del CAB', req: 'A 8.32, A 5.3, A 8.19' }) },
    { st: 5, title: 'Esercizio e dismissione', docs: ['Log', 'Piano patch'], html: card({ what: 'Si raccolgono log, si applicano patch, si cancellano i dati quando non servono più.', docs: 'Registri, piano di aggiornamento, prova di cancellazione', req: 'A 8.8, A 8.15, A 8.10' }) }],
});

/* ---------- Accessi, fornitori, cambiamenti, audit ---------- */
const access = proc('access', 'Gestione degli accessi', '6 min', 'La vita di un account: entra, cambia ruolo, esce.', `<p>Controlli <b>A 5.15 - 5.18</b>, <b>A 8.2 - 8.5</b>. Il ciclo si chiama <b>Joiner, Mover, Leaver</b>: chi arriva, chi si sposta, chi se ne va.</p>${ul('<b>Minimo privilegio</b>: solo i permessi che servono', '<b>Need to know</b>: solo le informazioni che servono', '<b>Separazione dei compiti</b>: chi chiede non approva')}`, {
  accent: C.gold, path: 'road', token: k => k.person({ shirt: USR, pose: 'walk', seed: 1 }),
  stations: [
    { name: 'Arrivo', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: MG }), -1.4, 0, 0), at(k.key(C.gold, 1.3), 1, 1.6, 0.3)); ppl(k, g, [2.4, 0.2, -0.8, { shirt: IT, pose: 'talk' }]); } },
    { name: 'Accesso', build(k, g) { g.add(at(k.lock(C.gold, 2), -1.3, 0.2, 0), at(k.plate('MFA', { w: 1.4, h: 0.7, bg: C.green, fg: '#fff', size: 0.55 }), 1.2, 1.5, 0), at(k.desk({ person: false, screen: 'check' }), 1.2, 0, -0.4)); } },
    { name: 'Cambio ruolo', build(k, g) { ppl(k, g, [-1.8, 0, 0.6, { shirt: USR }], [1.8, 0, -0.6, { shirt: C.violet }]); g.add(k.flow([[-1.4, 1.6, 0], [0, 2.2, 0], [1.4, 1.6, 0]], { color: C.gold, n: 4 })); } },
    { name: 'Riesame', build(k, g) { g.add(at(k.board(['Serve ancora?', 'Chi ha approvato?', 'Account inattivi'], { color: C.orange }), -1, 0, -0.5)); ppl(k, g, [1.6, 0.2, -0.8, { shirt: MG, pose: 'point' }], [2.6, 0.1, -0.8, { shirt: SEC }]); } },
    { name: 'Uscita', build(k, g) { g.add(at(box(1.3, 2.2, 0.12, C.wood), -0.9, 0, -0.5), at(k.lock(C.red, 1.4), 1.2, 0.3, 0)); ppl(k, g, [2.6, 0.2, -0.8, { shirt: IT, pose: 'talk' }]); } }],
  steps: [
    { st: 0, title: 'Joiner: la persona arriva', docs: ['Richiesta accesso'], html: card({ what: 'Le risorse umane comunicano l’assunzione. Il responsabile chiede solo gli accessi previsti dal ruolo.', docs: 'Richiesta approvata', req: 'A 5.16, A 6.1' }) },
    { st: 1, title: 'Autenticarsi', docs: ['Policy password'], html: card({ what: 'Password robusta più secondo fattore. Gli account amministrativi sono separati e gestiti con un PAM.', docs: 'Policy di autenticazione', req: 'A 8.5, A 5.17, A 8.2' }) },
    { st: 2, title: 'Mover: cambia ruolo', docs: ['Modifica permessi'], html: card({ what: 'Si aggiungono i permessi nuovi e si <b>tolgono</b> i vecchi. Chi dimentica il secondo passo crea utenti con troppi poteri.', docs: 'Registro delle modifiche', req: 'A 5.18' }) },
    { st: 3, title: 'Riesame periodico', docs: ['Verbale riesame'], html: card({ what: 'A intervalli regolari i responsabili confermano o revocano ogni accesso.', docs: 'Verbale di riesame firmato', req: 'A 5.18' }) },
    { st: 4, title: 'Leaver: la persona esce', docs: ['Revoca accessi'], html: card({ what: 'Accessi disattivati entro la data di uscita, badge e portatile restituiti.', docs: 'Lista di controllo di uscita', req: 'A 5.11, A 5.18, A 6.5' }) }],
});
const supplier = proc('supplier', 'Sicurezza dei fornitori', '5 min', 'La catena è forte quanto il suo anello più debole, anche se sta fuori dall’azienda.', `<p>Controlli <b>A 5.19 - 5.23</b>. Vale per chi fornisce componenti, software, cloud, manutenzione.</p>${tip('Molti attacchi arrivano da un fornitore fidato: un aggiornamento compromesso o un accesso remoto rubato.')}`, {
  accent: C.orange, path: 'road', token: k => k.crate(C.wood, 0.9),
  stations: [
    { name: 'Classifica', build(k, g) { [C.red, C.yellow, C.green].forEach((c, i) => { const f = at(k.factory({ roof: c }), -2.2 + i * 2.2, 0, -0.2); f.scale.setScalar(0.55); g.add(f); }); } },
    { name: 'Valuta', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: SEC }), -1, 0, 0), at(k.magnifier(1.5), 1.6, 1.4, 0.3)); } },
    { name: 'Contratto', build(k, g) { g.add(at(k.table(C.white, 0.9), 0, 0, 0)); ppl(k, g, [-1.4, 0, 1.4, { shirt: MG, pose: 'talk' }], [1.4, 0, -1.4, { shirt: C.orange, pose: 'talk' }]); } },
    { name: 'Controlla', build(k, g) { g.add(at(k.bigScreen('chart', 2.4, 1.5), -0.6, 0, -0.5)); ppl(k, g, [1.8, 0.3, -0.8, { shirt: SEC, pose: 'point' }]); } },
    { name: 'Chiudi', build(k, g) { g.add(at(k.lock(C.red, 1.7), -0.8, 0.2, 0), at(k.db(C.steel, 0.7), 1.4, 0, 0)); } }],
  steps: [
    { st: 0, title: 'Classificare per criticità', docs: ['Elenco fornitori'], html: card({ what: 'Non tutti i fornitori sono uguali: chi scrive firmware conta più di chi porta la carta.', docs: 'Elenco dei fornitori con livello di criticità', req: 'A 5.19' }) },
    { st: 1, title: 'Valutare prima di firmare', docs: ['Questionario', 'Certificati'], html: card({ what: 'Questionario, certificazioni (ISO 27001, IEC 62443-4-1), eventuale audit.', docs: 'Valutazione del fornitore', req: 'A 5.19, A 5.21' }) },
    { st: 2, title: 'Mettere la sicurezza nel contratto', gate: true, docs: ['Clausole sicurezza', 'SBOM richiesta'], html: card({ what: 'Obblighi chiari: notifica degli incidenti, SBOM, tempi delle patch, diritto di audit.', docs: 'Contratto con clausole di sicurezza; se tratta dati personali, anche il DPA', gate: 'Nessun accesso o dato prima della firma', req: 'A 5.20' }) },
    { st: 3, title: 'Controllare nel tempo', docs: ['Riesame annuale'], html: card({ what: 'Si verificano livelli di servizio, incidenti e cambiamenti del fornitore.', docs: 'Riesame periodico', req: 'A 5.22' }) },
    { st: 4, title: 'Chiudere bene il rapporto', docs: ['Dati restituiti'], html: card({ what: 'Accessi revocati, dati restituiti o cancellati con prova.', docs: 'Verbale di chiusura', req: 'A 5.20, A 5.11' }) }],
});
const change = proc('change', 'Gestione dei cambiamenti', '5 min', 'Molti disservizi nascono da una modifica fatta di fretta. Il processo serve a evitarlo.', `<p>Controllo <b>A 8.32</b>.</p>${tbl(['Tipo', 'Esempio', 'Approvazione'], [['Standard', 'Cambio di un monitor', 'Già approvato'], ['Normale', 'Nuova regola firewall', 'CAB'], ['Di emergenza', 'Patch per una falla sfruttata', 'Rapida, poi documentata']])}`, {
  accent: C.teal, path: 'road', token: k => k.crate(C.blue, 0.9),
  stations: [
    { name: 'Richiesta', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: IT }), 0, 0, 0)); } },
    { name: 'CAB', build(k, g) { P.meeting(k, g, { shirts: [MG, SEC, IT, C.violet] }); } },
    { name: 'Prova', build(k, g) { g.add(at(k.rack({ led: C.yellow }), -1, 0, -0.2), at(k.desk({ screen: 'log', shirt: C.violet }), 1.2, 0, 0)); } },
    { name: 'Rilascio', build(k, g) { g.add(at(k.rack({ led: C.green }), -1.2, 0, -0.2), at(k.rack({ led: C.green }), -0.2, 0, -0.2)); ppl(k, g, [1.7, 0.2, -0.6, { shirt: IT, pose: 'cheer' }]); } }],
  steps: [
    { st: 0, title: 'Chiedere', docs: ['Change request'], html: card({ what: 'Che cosa cambia, perché, quali sistemi tocca, che rischio porta.', docs: 'Richiesta di cambiamento' }) },
    { st: 1, title: 'Valutare e approvare', gate: true, docs: ['Verbale CAB'], html: card({ what: 'Il CAB valuta l’impatto su sicurezza e servizio.', gate: 'Approvazione formale: chi chiede non approva', docs: 'Verbale' }) },
    { st: 2, title: 'Provare', gate: true, docs: ['Esito test', 'Piano rollback'], html: card({ what: 'Test in ambiente separato e piano per tornare indietro.', docs: 'Esito dei test, piano di ritorno', gate: 'Test superati', req: 'A 8.31' }) },
    { st: 3, title: 'Rilasciare e verificare', docs: ['Verifica finale'], html: card({ what: 'Si rilascia nella finestra concordata, si controlla, si aggiorna l’inventario.', docs: 'Verifica post-rilascio, documentazione aggiornata' }) }],
});
const audit = proc('audit', 'Audit e certificazione', '7 min', 'Dal controllo interno al certificato, e poi ancora ogni anno.', `<p>Clausole <b>9.2</b> (audit interno), <b>9.3</b> (riesame di direzione), <b>10.2</b> (non conformità).</p>${tbl(['Esito', 'Significato'], [['Conforme', 'Il requisito è rispettato, con evidenza'], ['Osservazione', 'Va bene, ma si può migliorare'], ['NC minore', 'Mancanza isolata'], ['NC maggiore', 'Il requisito manca del tutto: niente certificato finché non è chiusa']])}${tip('L’auditor chiede <b>evidenze</b>: “lo facciamo sempre” non basta, serve il documento o il registro.')}`, {
  accent: C.green, train: C.green,
  stations: [
    { name: 'Audit interno', build(k, g) { g.add(at(k.desk({ screen: 'doc', shirt: IT }), -1.2, 0, 0)); ppl(k, g, [1, 0.3, -1, { shirt: MG, pose: 'point' }]); g.add(at(k.magnifier(1.3), 2.3, 1.4, 0)); } },
    { name: 'Riesame', build(k, g) { P.meeting(k, g, { shirts: [MG, MG, SEC, C.violet] }); } },
    { name: 'Stage 1', build(k, g) { g.add(at(k.table(), 0, 0, 0)); ppl(k, g, [-1.3, 0, 1.4, { shirt: C.green, pose: 'talk' }], [1.3, 0, -1.4, { shirt: SEC }]); } },
    { name: 'Stage 2', build(k, g) { g.add(at(k.rack(), -2, 0, -0.3), at(k.desk({ screen: 'chart', shirt: IT }), 0.2, 0, 0)); ppl(k, g, [2.2, 0.3, -1, { shirt: C.green, pose: 'point' }]); } },
    { name: 'Certificato', build(k, g) { const s = at(k.star(C.gold, 0.7), 0, 2.1, 0); g.add(P.spin(k, s), at(k.plate('ISO/IEC 27001', { w: 2.6, h: 0.7, bg: C.white, size: 0.45, sub: 'valido 3 anni' }), 0, 0.8, 0.3)); ppl(k, g, [-2.2, 0.2, 0.5, { shirt: MG, pose: 'cheer' }], [2.2, 0.2, -0.5, { shirt: SEC, pose: 'cheer' }]); } }],
  steps: [
    { st: 0, title: 'Audit interno', docs: ['Piano audit', 'Rapporto audit'], html: card({ what: 'Persone indipendenti dall’area controllata verificano se l’ISMS funziona.', docs: 'Programma e rapporto di audit', req: '9.2' }) },
    { st: 1, title: 'Riesame di direzione', docs: ['Verbale riesame'], html: card({ what: 'La direzione guarda risultati, incidenti, rischi e decide risorse e miglioramenti.', docs: 'Verbale con decisioni', req: '9.3' }) },
    { st: 2, title: 'Stage 1: i documenti', gate: true, docs: ['Rapporto stage 1'], html: card({ what: 'L’organismo di certificazione accreditato controlla che l’ISMS sia pronto: perimetro, politica, rischi, SoA.', gate: 'Pronti per lo stage 2' }) },
    { st: 3, title: 'Stage 2: la realtà', gate: true, docs: ['Rapporto stage 2'], html: card({ what: 'Interviste, visite, campioni. Si verifica che quanto è scritto venga fatto davvero.', gate: 'Nessuna non conformità maggiore aperta' }) },
    { st: 4, title: 'Certificato e sorveglianza', docs: ['Certificato'], html: card({ what: 'Il certificato vale <b>tre anni</b>, con sorveglianza ogni anno e rinnovo completo alla fine.', docs: 'Certificato con il perimetro dichiarato', more: tip('Leggi sempre il <b>perimetro</b>: un certificato può coprire una sola sede o un solo servizio.') }) }],
});

/* ---------- Continuità operativa ---------- */
const bcSteps = [
  ['BIA: quanto possiamo stare fermi?', 'Per ogni processo si stima il danno nel tempo. Da qui nascono tre numeri.', { more: tbl(['Sigla', 'Domanda', 'Esempio: assistenza H24'], [['<b>MTPD</b>', 'Oltre quando il danno è inaccettabile?', '8 ore'], ['<b>RTO</b>', 'Entro quando ripartiamo?', '4 ore'], ['<b>RPO</b>', 'Quanti dati possiamo perdere?', '15 minuti']]) + tip('L’RTO dev’essere sempre più breve dell’MTPD.'), docs: 'Business Impact Analysis', req: 'A 5.30, ISO 22301 cl. 8.2' }, { t: [-6, 1.5, 0], r: 5.6, az: 18, el: 24 }],
  ['Strategia: replica e backup', 'Il sito secondario riceve una copia continua dei dati. In più ci sono i backup.', { more: '<h3>Regola 3-2-1</h3>' + ul('<b>3</b> copie dei dati', '<b>2</b> supporti diversi', '<b>1</b> copia fuori sede, meglio se scollegata: il ransomware cifra anche i backup in linea'), docs: 'Strategia di continuità, piano di backup', req: 'A 8.13, A 8.14' }, { t: [0, 1.5, 0], r: 9.4, az: 0, el: 28 }],
  ['Il disastro', 'Incendio nel data center principale. I servizi si fermano: parte il cronometro dell’RTO.', { more: ul('Si attiva il comitato di crisi', 'Prima le persone, poi i sistemi', 'Comunicazioni chiare a clienti e autorità'), docs: 'Dichiarazione di crisi, diario degli eventi', req: 'A 5.29' }, { t: [-4.4, 1.9, 0], r: 6.8, az: -10, el: 24 }],
  ['Failover: si passa al sito secondario', 'Gli utenti vengono spostati sul sito B. Si perde solo ciò che non era ancora replicato: è l’RPO.', { docs: 'Verbale di attivazione del DRP', req: 'A 5.30', more: ex('Il posto centrale di riserva subentra a quello principale. Durante il passaggio i treni si fermano o procedono con regole degradate, sempre in sicurezza.') }, { t: [0, 1.5, 0], r: 9.4, az: 10, el: 30 }],
  ['Rientro alla normalità', 'Il sito A è ricostruito, i dati tornano indietro e si verificano prima di riaccendere tutto.', { docs: 'Piano di rientro, verifica di integrità' }, { t: [0, 1.5, 0], r: 9.4, az: -8, el: 28 }],
  ['Provare, provare, provare', 'Un piano mai provato non è un piano. Si comincia a tavolino, si arriva alla simulazione completa.', { more: ul('Esercitazione a tavolino', 'Ripristino di un backup reale', 'Failover completo programmato'), docs: 'Rapporto dell’esercitazione, azioni di miglioramento', req: 'A 5.30, ISO 22301 cl. 8.5' }, { t: [6, 1.5, 0], r: 5.8, az: -16, el: 24 }],
].map(([title, what, o, view]) => ({ title, view, html: card({ what, ...o }) }));
const bcm = {
  id: 'iso/bcm', parent: 'iso', title: 'Business Continuity', short: 'Business Continuity', color: BG, accent: C.green, time: '8 min',
  summary: 'Due data center, un incendio, un cronometro. Guarda come l’azienda continua a lavorare.',
  html: `<p>Controlli <b>A 5.29</b>, <b>A 5.30</b>, <b>A 8.13</b>, <b>A 8.14</b>. La norma dedicata è la <b>ISO 22301</b>.</p>${tbl(['Piano', 'Risponde a'], [['<b>BCP</b>', 'Come continua a lavorare l’azienda?'], ['<b>DRP</b>', 'Come ripartono i sistemi informatici?']])}`, steps: bcSteps,
  build(k) {
    const root = grp(), site = (x, name, c) => { const g = at(grp(k.slab(6, 5.4, SL)), x, 0, 0), m = k.own(new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.6 })); const b = at(k.building({ w: 3.2, h: 2.6, d: 1.8, color: C.white, roof: c, name }), 0, 0.28, -1.3); b.children[0].material = m; const r = [0, 1, 2].map(i => { const q = at(k.rack({ h: 1.5 }), -1.6 + i * 0.95, 0.28, 0.6); g.add(q); return q; }), p = at(k.person({ shirt: IT, pose: 'stand' }), 1.9, 0.28, 0.9, -0.4); g.add(b, p); root.add(g); return { g, r, m, p }; };
    const A = site(-6, 'SITO A', C.blue), B = site(6, 'SITO B', C.green);
    const usr = at(grp(k.slab(6.4, 2.6, SL)), 0, 0, 6); P.desks(k, usr, { n: 3, x: 0, z: 0.1, screen: 'chart', shirt: USR, gap: 2 }).forEach(d => (d.position.y = 0.28)); root.add(usr);
    const rep = k.flow([[-6, 3.6, -1], [-3, 4.6, -1], [3, 4.6, -1], [6, 3.6, -1]], { color: C.green, n: 9, pipe: '#ffffff', pipeR: 0.06, speed: 0.14 }), ua = k.flow([[-1.4, 1.2, 5.4], [-4.8, 1.2, 2.2]], { color: C.blue, n: 4, both: true, speed: 0.35 }), ub = k.flow([[1.4, 1.2, 5.4], [4.8, 1.2, 2.2]], { color: C.blue, n: 4, both: true, speed: 0.35 }); root.add(rep, ua, ub);
    const tape = at(grp(k.slab(2.4, 2.2, SL), at(k.db(C.violet, 0.9), 0, 0.28, 0), k.label('Backup fuori sede', 0, 2.6, 0, { cls: 'mini' })), 0, 0, -3.6); root.add(tape);
    const fire = at(grp(), -6, 3, -1.2), fl = []; for (let i = 0; i < 16; i++) { const f = sph(0.26, k.own(new THREE.MeshStandardMaterial({ color: i % 3 ? '#ff8a2b' : '#ffd23d', emissive: '#ff5a1f', emissiveIntensity: 0.9 })), 0, 0, 0); f.castShadow = false; fl.push(f); fire.add(f); } k.tick(t => fl.forEach((f, i) => { const p = (t * 0.9 + i / 16) % 1, a = i * 2.4; f.position.set(Math.cos(a) * (1.1 - p * 0.7), p * 2, Math.sin(a) * 0.6 * (1 - p)); f.scale.setScalar((1 - p) * 1.5 + 0.01); })); root.add(fire); fire.userData.noPop = true;
    const clock = at(k.clock(0.9), 0, 1.7, 2); root.add(clock); const cl = k.label('RTO 00:00', 0, 3.1, 2, { cls: 'foc' }); root.add(cl); cl.element.style.minWidth = '7em';
    const v = { m: 0 }; let tl; const st = (a, b) => { A.r.forEach(r => r.userData.led(a)); B.r.forEach(r => r.userData.led(b)); };
    const base = () => { tl?.kill(); fire.visible = false; clock.visible = cl.visible = false; st(C.green, C.yellow); A.m.color.set(C.white); ua.userData.st.on = true; ub.userData.st.on = false; rep.userData.st.on = true; rep.userData.st.speed = 0.14; A.p.userData.pose = B.p.userData.pose = 'stand'; usr.children.forEach(d => d.userData.set?.('chart')); };
    const down = () => { fire.visible = true; st('#30363b', C.yellow); A.m.color.set('#6b5a52'); ua.userData.st.on = false; rep.userData.st.on = false; usr.children.forEach(d => d.userData.set?.('alert')); A.p.userData.pose = 'cheer'; };
    const run = (from, to, d) => { clock.visible = cl.visible = true; v.m = from; tl.to(v, { m: to, duration: d, ease: 'none', onUpdate: () => (cl.element.textContent = `RTO ${String(Math.floor(v.m / 60)).padStart(2, '0')}:${String(Math.floor(v.m % 60)).padStart(2, '0')}`) }, 1.8); };
    base();
    return { root, kit: k, view: { t: [0, 1.4, 0.6], r: 9.8, az: 12, el: 32 }, steps: bcSteps, overview: base, play(i) {
      base(); tl = k.tw(gsap.timeline());
      if (i === 1) rep.userData.st.speed = 0.28;
      if (i === 2) { tl.call(down, null, 1.4); run(0, 65, 6); }
      if (i === 3) { down(); run(65, 170, 3); tl.call(() => { st('#30363b', C.green); ub.userData.st.on = true; usr.children.forEach(d => d.userData.set?.('check')); B.p.userData.pose = 'cheer'; k.burst(root, 6, 3.4, 0); }, null, 4.8); }
      if (i === 4) { st(C.yellow, C.green); ua.userData.st.on = false; ub.userData.st.on = true; rep.userData.st.speed = -0.2; tl.call(() => { st(C.green, C.yellow); ua.userData.st.on = true; ub.userData.st.on = false; k.burst(root, -6, 3.4, 0); }, null, 4); }
      if (i === 5) { B.p.userData.pose = 'point'; run(0, 120, 4); tl.call(() => k.burst(root, 6, 3.6, 0, C.gold), null, 6); }
    } };
  },
};

export default [main, risk, incident, vuln, bcm, ssdlc, access, supplier, change, audit, annexa];
