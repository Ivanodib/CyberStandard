// IEC 62443: la serie, i livelli di sicurezza, zone e condotti (3-3), componenti (4-2)
import { THREE, C, at, box, cyl, sph, grp, glass, gsap } from '../kit.js';
import { arcScene, P } from '../arc.js';
import { card, ul, ol, tip, ex, tbl, kv } from '../html.js';
import { FR, SRS } from '../content/sr33.js';
import ssdlc from './ssdlc.js';

const BG = '#17616b';

/* ---------- La serie ---------- */
const PARTS = [
  { row: 'Generale', color: C.blue, y: 3, items: [
    ['1-1', 'Concetti e modelli', 'TS 2009', 'Definisce il vocabolario comune: IACS, zone, condotti, livelli di sicurezza, i 7 FR.'],
    ['1-5', 'Profili di sicurezza', 'TS 2023', 'Regole per scrivere profili 62443 di settore, cioè selezioni di requisiti adatte a un ambito.'],
    ['1-6', 'IIoT', 'PAS 2025', 'Come applicare la serie all’Internet of Things industriale (IIoT).']] },
  { row: 'Policy e procedure', color: C.orange, y: 2, items: [
    ['2-1', 'Programma dell’asset owner', '2024 · Ed. 2', 'Il programma di sicurezza di chi possiede e gestisce l’impianto. È l’equivalente industriale dell’ISMS e si affianca alla ISO 27001.'],
    ['2-2', 'Schema di protezione', 'PAS 2025', 'Come valutare insieme misure tecniche e organizzative di un impianto in esercizio.'],
    ['2-3', 'Gestione delle patch', 'TR 2015', 'Come produttori e gestori si scambiano informazioni sulle patch e le applicano senza fermare l’impianto.'],
    ['2-4', 'Fornitori di servizi', '2023 · Ed. 2', 'Requisiti per integratori e manutentori: per esempio come si collegano da remoto. Usa i Maturity Level.']] },
  { row: 'Sistema', color: C.violet, y: 1, items: [
    ['3-1', 'Tecnologie', 'TR 2009', 'Panoramica delle tecnologie di sicurezza per l’IACS.'],
    ['3-2', 'Valutazione del rischio', '2020', 'Dal sistema in esame (SuC) a zone, condotti e SL-T. Sette passi, da ZCR 1 a ZCR 7.', 'risk/impianto'],
    ['3-3', 'Requisiti di sistema', '2013', '51 requisiti di sistema organizzati in 7 FR, con rafforzamenti per ogni SL.', 'iec/3-3']] },
  { row: 'Componente', color: C.teal, y: 0, items: [
    ['4-1', 'Sviluppo sicuro', '2018', '47 requisiti in 8 pratiche per il ciclo di sviluppo del produttore.', 'iec/4-1'],
    ['4-2', 'Requisiti dei componenti', '2019', 'I requisiti tecnici che ogni componente deve offrire, divisi per tipo di dispositivo.', 'iec/4-2']] },
  { row: 'Valutazione', color: C.mid, y: -1, items: [
    ['6-1', 'Valutare la 2-4', 'TS 2024', 'Metodo per valutare in modo ripetibile la conformità alla 2-4.'],
    ['6-2', 'Valutare la 4-2', 'TS 2025', 'Metodo per valutare in modo ripetibile la conformità alla 4-2.']] },
];

const SHORT = {"1-1":"Concetti","1-5":"Profili","1-6":"IIoT","2-1":"Asset owner","2-2":"Protezione","2-3":"Patch","2-4":"Fornitori","3-1":"Tecnologie","3-2":"Rischio","3-3":"Zone e condotti","4-1":"SSDLC","4-2":"Componenti","6-1":"Valutare la 2-4","6-2":"Valutare la 4-2"};

const series = {
  id: 'iec', parent: '', title: 'IEC 62443', short: 'IEC 62443', color: BG, accent: C.teal, time: '10 min',
  summary: 'La serie di norme per la cybersicurezza dei sistemi industriali, segnalamento ferroviario compreso. Ogni gradinata è un gruppo di parti, ogni blocco una norma.',
  html: `<p>La sigla: <b>IEC</b> è l’ente che pubblica la norma, <b>62443</b> il numero della serie. È sviluppata con ISA, per questo la trovi anche come <b>ISA/IEC 62443</b>. Protegge gli <b>IACS</b>.</p>
  <h3>Chi deve fare che cosa</h3>${tbl(['Ruolo', 'Chi è, in ferrovia', 'Parti'], [['<b>Asset owner</b>', 'Il gestore dell’infrastruttura', '2-1, 3-2'], ['<b>Integratore</b>', 'Chi progetta e installa l’impianto', '2-4, 3-2, 3-3'], ['<b>Manutentore</b>', 'Chi lo mantiene', '2-4'], ['<b>Produttore</b>', 'Chi costruisce ACC, RBC, boe', '4-1, 4-2']])}
  <h3>Due scale da non confondere</h3>${ul('<b>SL, Security Level (0-4)</b>: quanto è robusta la <i>tecnica</i>. Vale per 3-2, 3-3 e 4-2.', '<b>ML, Maturity Level (1-4)</b>: quanto è solido il <i>processo</i>. Vale per 4-1, 2-4 e 2-1.')}
  ${tip('Leggi un codice così: prima cifra = gruppo (1 generale, 2 policy, 3 sistema, 4 componente), seconda = parte.')}
  <p class="small">Stato delle parti verificato a dicembre 2026. TS, TR e PAS non sono norme piene: sono specifica tecnica, rapporto tecnico e specifica pubblica preliminare.</p>`,
  build(k, ui) {
    const root = grp();
    PARTS.forEach((p, r) => {
      const y = r === 4 ? 0 : p.y * 0.95, z = r === 4 ? 6.4 : 3.2 - p.y * 2.7, w = 14.6;
      const st = grp(box(w, 0.35 + y, 2.5, '#e8f0ee', 0, 0, 0, 0.1)); at(st, 0, 0, z); root.add(st);
      root.add(at(k.plate(p.row, { w: 2.7, h: 0.62, bg: p.color, fg: '#fff', size: 0.4, both: false }), -5.2, y + 0.75, z + 0.9));
      p.items.forEach(([code, name, ed, txt, go], i) => {
        const foc = code === '4-1' || code === '3-3', h = foc ? 1.75 : 1.25, b = grp(box(1.95, h, 0.8, foc ? C.gold : C.white, 0, 0, 0, 0.12));
        b.add(at(k.plate(code, { w: 1.6, h: 0.95, bg: foc ? C.gold : C.white, fg: C.ink, size: 0.6, sub: ed, both: false, depth: 0.02 }), 0, h * 0.54, 0.41));
        at(b, -2.2 + i * 2.75, y + 0.35, z - 0.35);
        k.hot(b, () => go ? ui.go(go) : ui.info(`${code} · ${name}`, `<p class="lead">${txt}</p>${kv({ Edizione: ed, Gruppo: p.row })}`));
        b.add(k.label(SHORT[code], 0, 0.02, 1.0, { cls: foc ? 'foc opt' : 'mini opt', click: b.userData.hot.click })); root.add(b);
      });
    });
    // Scala dei livelli, a lato
    const s = grp(k.slab(3.6, 4.6, '#2b7d87')); [C.steel, C.green, C.yellow, C.orange, C.red].forEach((c, i) => s.add(box(2.6, 0.35 + i * 0.42, 0.72, c, 0, 0.28, 1.6 - i * 0.78, 0.06)));
    s.add(at(k.person({ shirt: '#2a2f36', hood: '#2a2f36', pose: 'walk' }), 0, 2.3, -1.5)); at(s, 11, 0, 0.6, -0.25);
    k.hot(s, () => ui.go('iec/sl')); s.add(k.label('Livelli SL 0-4', 0, 4.6, -1, { cls: 'foc', click: () => ui.go('iec/sl') })); root.add(s);
    return { root, kit: k, view: { t: [1.8, 1.2, 0.8], r: 10.9, az: -4, el: 31 } };
  },
};

/* ---------- Livelli di sicurezza ---------- */
const LV = [
  { n: 0, c: C.steel, t: 'SL 0 · Nessuna protezione specifica', who: 'Nessuno in particolare', h: 0, p: 'Non sono richieste misure di sicurezza.', m: '—' },
  { n: 1, c: C.green, t: 'SL 1 · Errori e casualità', who: 'Un dipendente distratto', h: 0.7, p: 'Protegge da violazioni <b>casuali o accidentali</b>: qualcuno sbaglia comando o collega la chiavetta sbagliata.', m: 'Password, account, backup, antivirus' },
  { n: 2, c: C.yellow, t: 'SL 2 · Attaccante con mezzi semplici', who: 'Un curioso, un criminale opportunista', h: 1.3, p: 'Violazione <b>intenzionale</b> con mezzi <b>semplici</b>, poche risorse, competenze generiche e bassa motivazione.', m: 'Utenti univoci, permessi per ruolo, “nega tutto salvo eccezioni”' },
  { n: 3, c: C.orange, t: 'SL 3 · Attaccante specializzato', who: 'Un gruppo che conosce gli impianti industriali', h: 1.9, p: 'Mezzi <b>sofisticati</b>, risorse moderate, competenze <b>specifiche sugli IACS</b>, motivazione moderata.', m: 'MFA da reti non fidate, integrità crittografica, log centralizzati, modalità isola' },
  { n: 4, c: C.red, t: 'SL 4 · Attaccante con grandi risorse', who: 'Un gruppo sostenuto da uno Stato', h: 2.6, p: 'Mezzi sofisticati, <b>risorse estese</b>, competenze specifiche sugli IACS e <b>alta motivazione</b>.', m: 'MFA ovunque, doppia approvazione, reti critiche isolate' },
];
const sl = {
  id: 'iec/sl', parent: 'iec', title: 'Livelli di sicurezza', short: 'SL 0-4', color: BG, accent: C.teal, time: '8 min',
  summary: 'Più sali, più l’attaccante è capace e più il muro dev’essere alto. Un livello descrive da chi ti difendi.',
  html: `<p>Il <b>Security Level</b> non misura quanto è “buono” un prodotto: dice <b>contro quale attaccante</b> regge.</p>
  <h3>Tre lettere cambiano il significato</h3>${tbl(['Sigla', 'Domanda', 'Chi lo stabilisce'], [['<b>SL-T</b> target', 'Quanto mi serve?', 'La valutazione del rischio (3-2)'], ['<b>SL-C</b> capability', 'Quanto può dare il prodotto?', 'Il produttore (3-3, 4-2)'], ['<b>SL-A</b> achieved', 'Quanto ho davvero raggiunto?', 'La misura sull’impianto installato']])}
  <p>L’obiettivo è <b>SL-A ≥ SL-T</b>. Se il prodotto ha un SL-C insufficiente, servono contromisure compensative.</p>
  <h3>Un livello per ogni FR</h3><p>Un solo numero non basta: si usa un <b>vettore</b> di sette valori, uno per FR.</p><pre>SL-T(zona vitale) = { 3 3 3 1 3 2 3 }
                    IAC UC SI DC RDF TRE RA</pre><p>Nell’esempio la riservatezza (DC) vale 1: conoscere lo stato di un segnale è poco grave, falsificarlo lo è moltissimo.</p>
  ${tip('<b>SL non è SIL.</b> Il SIL (safety, EN 50129) riguarda guasti casuali ed errori sistematici. L’SL (security) riguarda attacchi intenzionali. Un sistema SIL 4 può avere SL 1: sicuro contro i guasti, vulnerabile a un hacker.', 'Errore classico')}`,
  steps: LV,
  build(k, ui) {
    const root = grp(), G = [], walls = [];
    LV.forEach((l, i) => {
      const x = -8 + i * 4, h = 0.3 + i * 0.75, g = at(grp(box(3.8, h, 5.4, l.c, 0, 0, 0, 0.1)), x, 0, 0);
      g.add(at(k.plate('SL ' + l.n, { w: 1.7, h: 0.8, bg: C.ink, fg: '#fff', size: 0.6, both: false }), 0, Math.max(h * 0.5, 0.45) + (i ? 0 : 0.3), 2.76));
      const top = at(grp(), 0, h, 0); g.add(top);
      top.add(at(k.cabinet(C.white), 0, 0, -1.6));
      const wl = grp(); if (l.h) { const w = k.firewall(2.8, l.h); wl.add(at(w, 0, 0, -0.1)); if (i > 2) wl.add(at(k.lock(C.gold, 0.9), 0, l.h + 0.1, -0.1)); } top.add(wl); walls.push(wl);
      if (i === 1) { top.add(at(k.person({ shirt: C.blue, pose: 'stand' }), 0, 0, 1.3, Math.PI), at(box(0.16, 0.1, 0.4, C.red), 0.6, 0.02, 1.3)); }
      if (i === 2) top.add(at(k.person({ shirt: '#59636b', hood: '#59636b', pose: 'type' }), 0, 0, 1.3, Math.PI));
      if (i === 3) [-0.8, 0, 0.8].forEach((q, j) => top.add(at(k.person({ shirt: '#3a434a', hood: '#3a434a', pose: j === 1 ? 'point' : 'type', seed: j }), q, 0, 1.4, Math.PI)));
      if (i === 4) { [-1.2, -0.4, 0.4, 1.2].forEach((q, j) => top.add(at(k.person({ shirt: C.ink, hood: C.ink, pose: 'type', seed: j }), q, 0, 1.0, Math.PI))); top.add(at(k.building({ w: 2.6, h: 1.6, d: 0.7, color: '#454f57', roof: C.ink, win: '#f2c230' }), 0, 0, 2.1, Math.PI)); }
      if (i === 0) top.add(at(k.person({ shirt: C.leaf, pose: 'walk' }), 0, 0, 0.8, 0.6));
      k.hot(g, () => ui.step(i)); g.add(k.label(l.t.split(' · ')[1], 0, h + 3.6, 0, { cls: 'st', click: () => ui.step(i) })); root.add(g); G.push(g);
    });
    return { root, kit: k, view: { t: [0, 1.6, 0], r: 10.8, az: -16, el: 25 },
      steps: LV.map((l, i) => ({ title: l.t, view: { t: [-8 + i * 4, 1.6 + i * 0.75, 0], r: 4.8, az: -26, el: 20 }, html: card({ what: l.p }) + kv({ 'Attaccante tipo': l.who, 'Misure tipiche': l.m }) + (i === 4 ? tip('Salire di livello costa: lo si fa solo dove il rischio lo giustifica, zona per zona.') : '') })),
      overview() { }, play(i) { const w = walls[i]; gsap.fromTo(w.scale, { y: 0.01 }, { y: 1, duration: 1, delay: 0.7, ease: 'bounce.out' }); } };
  },
};

/* ---------- 3-3: zone e condotti ---------- */
const Z = [
  { id: 'ent', n: 'Rete aziendale', x: -6.2, z: -7.2, w: 7, d: 4, c: C.steel, slt: '—', d1: 'Uffici, posta, ERP. È fuori dal sistema di controllo e viene considerata non fidata.' },
  { id: 'dmz', n: 'DMZ industriale', x: 3.4, z: -7.2, w: 6, d: 4, c: C.yellow, slt: 'SL-T 2', d1: 'Zona cuscinetto: copia dei dati, server di aggiornamento, accesso remoto dei fornitori. Nessuna connessione la attraversa da parte a parte.' },
  { id: 'ops', n: 'Posto centrale', x: -6.2, z: -0.8, w: 7, d: 4.4, c: C.blue, slt: 'SL-T 2', d1: 'HMI degli operatori che regolano la circolazione.' },
  { id: 'mnt', n: 'Diagnostica e manutenzione', x: 3.4, z: -0.8, w: 6, d: 4.4, c: C.violet, slt: 'SL-T 2', d1: 'Workstation di manutenzione, raccolta dei log, backup.' },
  { id: 'vit', n: 'Zona vitale', x: -6.2, z: 6, w: 7, d: 4.6, c: C.orange, slt: 'SL-T 3', d1: 'Interlocking (ACC) e RBC: decidono se un treno può muoversi. Separata perché legata alla safety.' },
  { id: 'fld', n: 'Campo', x: 3.4, z: 6, w: 6, d: 4.6, c: C.green, slt: 'SL-T 3', d1: 'Segnali, deviatoi, boe, conta-assi e i loro controllori lungo linea.' },
];
const ZM = Object.fromEntries(Z.map(z => [z.id, z]));
const CONDUITS = [['ent', 'dmz', 'C1'], ['dmz', 'mnt', 'C2'], ['mnt', 'ops', 'C3'], ['ops', 'vit', 'C4'], ['vit', 'fld', 'C5']];
const zv = (id, r = 5.4) => ({ t: [ZM[id].x, 1, ZM[id].z], r, az: 18, el: 32 });
const frList = i => `<details><summary>I requisiti di ${FR[i][0]}</summary>${ul(...SRS.filter(s => s[0].startsWith(i + 1 + '.')).map(s => `<b>SR ${s[0]}</b> ${s[1]}`))}</details>`;

const zoneSteps = [
  { title: 'Prima: una rete piatta', view: { t: [-1.5, 0.5, -0.5], r: 12, az: 14, el: 44 }, html: card({ what: 'Tutto è collegato con tutto. Un impiegato apre un allegato e il malware arriva fino ai sistemi che comandano i deviatoi.', more: ul('Nessun confine, quindi nessun punto dove fermare l’attacco', 'Un sistema debole mette a rischio tutti gli altri', 'È la situazione da cui si parte in molti impianti datati') }) },
  { title: 'Le zone', view: { t: [-1.5, 0.5, -0.5], r: 12, az: -10, el: 48 }, html: card({ what: 'Una <b>zona</b> raggruppa asset con <b>gli stessi bisogni di sicurezza</b>. A ogni zona si assegna un SL-T.', more: '<h3>Come si divide</h3>' + ul('IACS separato dalla rete aziendale', 'Sistemi legati alla safety separati dagli altri', 'Dispositivi collegati solo ogni tanto, come i portatili di manutenzione, a parte', 'Wireless a parte', 'Dispositivi collegati da reti esterne a parte') + tbl(['Zona', 'SL-T'], Z.map(z => [z.n, z.slt])) + '<p class="small">SL-T di esempio. Nella realtà escono dalla valutazione del rischio.</p>' }) },
  { title: 'I condotti', view: { t: [-1.5, 0.5, -0.5], r: 12, az: 20, el: 40 }, html: card({ what: 'Un <b>condotto</b> è il canale di comunicazione tra due o più zone. Si controlla <b>un solo passaggio</b> invece di cento.', more: ul('Su ogni condotto: firewall o gateway, con l’elenco dei flussi ammessi', 'Tutto il resto è bloccato', 'Per flussi in una sola direzione si può usare un <b>data diode</b>') + tbl(['Condotto', 'Collega', 'Flusso ammesso (esempio)'], [['C1', 'Azienda → DMZ', 'Orario treni, accesso remoto'], ['C2', 'DMZ → Diagnostica', 'Aggiornamenti verificati'], ['C3', 'Diagnostica ↔ Posto centrale', 'Log, stato apparati'], ['C4', 'Posto centrale ↔ Vitale', 'Comandi e controlli'], ['C5', 'Vitale ↔ Campo', 'Protocollo sicuro EN 50159']]) }) },
  { title: 'Stesso attacco, risultato diverso', view: { t: [-2.4, 0.5, -4.4], r: 10.2, az: 12, el: 38 }, html: card({ what: 'Il malware infetta ancora la rete aziendale, ma si ferma al firewall del condotto C1. I treni continuano a circolare.', more: tip('La segmentazione non impedisce l’incidente: ne <b>limita il danno</b>. Servono anche gli altri sei FR.') }) },
  ...[
    ['ops', 'L’operatore dimostra chi è prima di toccare l’HMI. Anche software e dispositivi devono identificarsi.', 'Nel posto centrale ogni operatore ha un account personale: con “operatore1” condiviso non sapresti mai chi ha dato un comando. Se serve accesso immediato in emergenza, l’autenticazione non deve ostacolare le funzioni essenziali.'],
    ['mnt', 'Autenticarsi non basta: ognuno fa solo ciò che il suo ruolo prevede, e resta traccia.', 'Il manutentore legge la diagnostica ma non modifica la configurazione dell’ACC. Per quella servono due persone (SR 2.1 RE4).'],
    ['vit', 'Software, dati e comunicazioni non devono poter essere alterati senza che ce ne accorgiamo.', 'All’avvio l’interlocking verifica la firma del software. Se non torna, non parte e resta in stato sicuro (SR 3.4, SR 3.6).'],
    ['ops', 'Chi intercetta il traffico non deve capirne il contenuto. I pacchetti diventano lucchetti.', 'Credenziali e chiavi vanno sempre cifrate. Lo stato di un segnale, invece, è visibile a chiunque dal treno: qui la riservatezza pesa meno.'],
    ['vit', 'Zone, condotti e “nega tutto salvo eccezioni”. Il pacchetto non previsto viene scartato.', 'In caso di attacco grave si attiva la <b>modalità isola</b> (SR 5.2 RE2): la zona vitale si stacca e continua a funzionare da sola.'],
    ['mnt', 'I log di tutte le zone confluiscono in un punto unico. Un allarme parte in secondi, non in mesi.', 'Tre accessi falliti dal portatile di manutenzione alle 3 di notte: il SIEM avvisa il SOC.'],
    ['vit', 'Un server cade, il gemello subentra. Ci sono backup provati e alimentazione di emergenza.', 'Un attacco DoS all’RBC ferma i treni in sicurezza, ma li ferma: è un danno. Per questo la disponibilità è un requisito di sicurezza.'],
  ].map(([z, w, e], i) => ({ fr: i, z, title: `${FR[i][0]} · ${FR[i][2]}`, view: i === 3 ? { t: [-6.2, 1, 2.6], r: 5.2, az: 30, el: 30 } : i === 4 ? { t: [-6.2, 1, 3.4], r: 5.4, az: 34, el: 28 } : zv(z), html: `<p class="q">${FR[i][3]}</p>` + card({ what: w, more: ex(e) + frList(i) }) })),
  { title: 'Quanti requisiti per ogni SL?', view: { t: [-1.5, 0.5, -0.5], r: 12, az: 0, el: 52 }, sl: true, html: '<p class="lead">Scegli un livello: vedi quali requisiti di sistema (SR) e rafforzamenti (RE) servono.</p><div id="slx"></div>',
    mount(el) {
      const box = el.querySelector('#slx'); let lv = 2;
      const draw = () => {
        const on = SRS.filter(s => s[2] <= lv), re = SRS.reduce((n, s) => n + s[3].filter(x => x <= lv).length, 0);
        box.innerHTML = `<div class="seg" role="group" aria-label="Security Level">${[1, 2, 3, 4].map(n => `<button type="button" id="sl-${n}" aria-pressed="${n === lv}">SL ${n}</button>`).join('')}</div>
        <p class="big"><b>${on.length}</b> SR <span>+</span> <b>${re}</b> RE</p>${FR.map((f, i) => { const a = SRS.filter(s => s[0].startsWith(i + 1 + '.')); return `<details ${i === 4 ? 'open' : ''}><summary><i style="background:${f[4]}"></i>${f[0]} ${f[1]} <span>${a.filter(s => s[2] <= lv).length} di ${a.length}</span></summary><ul class="sr">${a.map(s => { const r = s[3].map((x, j) => x <= lv ? 'RE' + (j + 1) : 0).filter(Boolean); return `<li class="${s[2] <= lv ? '' : 'no'}"><b>${s[0]}</b> ${s[1]}${r.length ? ` <em>${r.join(' ')}</em>` : ''}${s[4] ? `<small>${s[4]}</small>` : ''}</li>`; }).join('')}</ul></details>`; }).join('')}<p class="small">Mappa di studio ricostruita da fonti pubbliche. Per un progetto reale fa fede l’Allegato B della norma.</p>`;
        box.querySelectorAll('.seg button').forEach((b, i) => (b.onclick = () => { lv = i + 1; draw(); box.querySelector('#sl-' + lv).focus(); }));
      }; draw();
    } },
];

const zones = {
  id: 'iec/3-3', parent: 'iec', title: '3-3 · Zone e condotti', short: '62443-3-3', color: BG, accent: C.violet, time: '15 min',
  summary: 'Un impianto di segnalamento diviso in zone con pareti colorate, collegate da condotti sorvegliati. Lancia l’attacco e guarda dove si ferma.',
  html: `<p>La <b>IEC 62443-3-3:2013</b> elenca i <b>requisiti tecnici di sistema</b>: 51 SR, raggruppati nei 7 <b>FR</b>, i requisiti fondamentali.</p>
  ${tbl(['FR', 'Sigla', 'Domanda'], FR.map(f => [`<b>${f[0]}</b>`, f[1], f[3]]))}
  <p>Le zone e i condotti si progettano con la <b>3-2</b> (rischio) e si realizzano con la 3-3, soprattutto con FR5.</p>
  ${tip('“Zona” è un concetto logico: due apparati nello stesso armadio possono stare in zone diverse, due edifici lontani nella stessa zona.')}<p>Clicca una zona per sapere che cosa contiene.</p>`,
  steps: zoneSteps,
  build(k, ui) {
    const root = grp(), R = {}, tone = '#dfe8e6';
    Z.forEach(z => {
      const m = k.own(new THREE.MeshStandardMaterial({ color: tone, roughness: 0.7 })), g = at(grp(box(z.w, 0.3, z.d, m, 0, 0, 0, 0.12)), z.x, 0, z.z), inn = at(grp(), 0, 0.3, 0); g.add(inn);
      const wm = k.own(new THREE.MeshStandardMaterial({ color: z.c, transparent: true, opacity: 0.26, side: 2, depthWrite: false, roughness: 0.2 }));
      const wall = grp(); [[z.w, 0.05, 0, z.d / 2], [z.w, 0.05, 0, -z.d / 2], [0.05, z.d, z.w / 2, 0], [0.05, z.d, -z.w / 2, 0]].forEach(([w, d, x, y]) => { const b = box(w, 1.5, d, wm, x, 0, y, 0.02); b.castShadow = false; wall.add(b, box(w + 0.08, 0.09, d + 0.08, z.c, x, 1.5, y, 0.03)); }); inn.add(wall);
      const flag = at(k.plate(z.slt, { w: 1.7, h: 0.6, bg: z.c, fg: z.c === C.yellow ? C.ink : '#fff', size: 0.44 }), z.w / 2 - 1.1, 2.1, z.d / 2); if (z.slt !== '—') inn.add(flag); flag.visible = z.slt !== '—';
      k.hot(g, () => ui.info(z.n, `<p class="lead">${z.d1}</p>${kv({ 'Livello obiettivo': z.slt })}`), { still: true });
      g.add(k.label(z.n, -z.w / 2 + 1.6, 2.5, -z.d / 2 + 0.4, { cls: 'mini' }));
      root.add(g); R[z.id] = { g, inn, wall, m, flag };
    });
    const put = (id, o, x, z, ry = 0) => { R[id].inn.add(at(o, x, 0, z, ry)); return o; };
    put('ent', k.building({ w: 2, h: 2, d: 1.4 }), -2.3, -0.8); const pc = put('ent', k.desk({ screen: 'doc', shirt: C.steel }), 0.2, -0.2), pc2 = put('ent', k.desk({ screen: 'chart', shirt: C.pink }), 2.2, -0.2);
    const hk = at(k.person({ shirt: C.ink, hood: C.ink, pose: 'type' }), -12, 0, -7, 1.4); root.add(hk, k.label('Attaccante', -12, 2.5, -7, { cls: 'mini' }));
    put('dmz', k.rack({}), -1.7, -0.7); put('dmz', k.rack({ led: C.yellow }), -0.7, -0.7); put('dmz', k.switchbox(C.yellow), 1.4, 0.2);
    const op1 = put('ops', k.desk({ screen: 'rail', shirt: C.blue }), -1.6, 0.1); put('ops', k.desk({ screen: 'rail', shirt: C.blue }), 0.6, 0.1); put('ops', k.bigScreen('rail', 3.4, 1.3, 1.1), -0.5, -1.7);
    const mt = put('mnt', k.person({ shirt: C.violet, hat: C.yellow, pose: 'stand' }), 1.9, 0.9, -0.4); put('mnt', k.desk({ screen: 'log', shirt: C.violet }), -1.5, 0.2); put('mnt', k.db(C.violet, 0.8), 0.6, -1.2); const siem = put('mnt', k.bigScreen('log', 1.9, 1.1, 1), -1.6, -1.7);
    const a1 = put('vit', k.rack({ color: C.orange }), -1.4, -0.6), a2 = put('vit', k.rack({ color: C.orange }), -0.4, -0.6); put('vit', k.plate('ACC', { w: 1.6, h: 0.5, bg: C.ink, fg: '#fff', size: 0.4 }), -0.9, -0.2).position.y = 2.3; put('vit', k.antenna(2.8), 2.2, -0.6); put('vit', k.plate('RBC', { w: 1, h: 0.45, bg: C.ink, fg: '#fff', size: 0.36 }), 2.2, -0.4).position.y = 3.15;
    const tr = new THREE.LineCurve3(new THREE.Vector3(0.7, 0.3, 7.2), new THREE.Vector3(6.1, 0.3, 7.2)), rail = k.track(tr, false, { y: 0.33 }); rail.children[1].visible = false; root.add(rail);
    const coach = k.coach(C.red); coach.scale.setScalar(0.72); coach.position.set(3.4, 0.5, 7.2); coach.rotation.y = Math.PI / 2; root.add(coach);
    const sigs = [put('fld', k.signal('green', 1.2), -1.9, 0), put('fld', k.signal('red', 1.2), 1.9, 0)]; put('fld', k.cabinet(C.steel), 0, -1.4);
    let run = 1; k.tick(t => { coach.position.x = 3.4 + Math.sin(t * 0.55) * 1.5 * run; });

    // Rete piatta: cavi ovunque
    const flat = grp(), ids = Object.keys(ZM), wires = []; ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { const f = k.flow([[ZM[a].x, 0.42, ZM[a].z], [ZM[b].x, 0.42, ZM[b].z]], { n: 2, speed: 0.12, color: C.white, pipe: '#ffffff', pipeR: 0.035 }); wires.push(f); flat.add(f); })); flat.userData.noPop = true; root.add(flat);
    // Condotti
    const con = grp(), CF = {}, FW = {}; CONDUITS.forEach(([a, b, n]) => {
      const A = ZM[a], B = ZM[b], hz = A.z === B.z, s = hz ? Math.sign(B.x - A.x) : Math.sign(B.z - A.z);
      const p1 = hz ? [A.x + s * A.w / 2, 0.9, A.z] : [A.x, 0.9, A.z + s * A.d / 2], p2 = hz ? [B.x - s * B.w / 2, 0.9, B.z] : [B.x, 0.9, B.z - s * B.d / 2], mid = [(p1[0] + p2[0]) / 2, 0, (p1[2] + p2[2]) / 2];
      const f = k.flow([p1, p2], { n: 4, speed: 0.3, both: true, pipe: C.glass, pipeR: 0.3, color: C.green, size: 0.13 }), fw = at(k.firewall(1.1, 0.55), mid[0], 0, mid[2], hz ? Math.PI / 2 : 0);
      const locks = k.flow([p1, p2], { n: 3, speed: 0.22, shape: () => k.lock(C.gold, 0.5) }); locks.visible = false;
      con.add(f, fw, locks, k.label(n, mid[0], 1.6, mid[2], { cls: 'mini' })); CF[n] = { f, locks, mid }; FW[n] = fw; k.hot(fw, () => ui.step(2), { still: true });
    }); root.add(con);
    // Oggetti dei singoli FR
    const X = {}; const add = (n, zid, ...o) => { const g = at(grp(...o), ZM[zid].x, 0.3, ZM[zid].z); X[n] = g; g.visible = false; g.userData.noPop = true; root.add(g); };
    const fl = (o, s = 1.6) => { const y = o.position.y; k.tick(t => (o.position.y = y + Math.sin(t * s) * 0.1)); return o; };
    add(0, 'ops', fl(at(k.key(C.gold, 1.5), -2.1, 2.7, 0.6)), fl(at(k.plate('Mario R. ✓', { w: 1.8, h: 0.6, bg: C.green, fg: '#fff', size: 0.42 }), 0.7, 2.4, 0.9)));
    add(1, 'mnt', fl(at(k.plate('LEGGE ✓', { w: 1.6, h: 0.5, bg: C.green, fg: '#fff', size: 0.38 }), 1.7, 2.6, 0.9)), fl(at(k.plate('MODIFICA ✕', { w: 1.8, h: 0.5, bg: C.red, fg: '#fff', size: 0.38 }), 1.7, 3.2, 0.9)));
    add(2, 'vit', fl(at(k.shield(C.green, 1.3), -0.9, 3.6, 0)), at(k.plate('firma valida', { w: 1.6, h: 0.42, bg: C.white, size: 0.3 }), -0.9, 1, 0.1));
    add(3, 'ops'); add(4, 'vit', fl(at(k.plate('modalità isola', { w: 2, h: 0.5, bg: C.teal, fg: '#fff', size: 0.36 }), 1.7, 3.5, 0)));
    const logs = ['ops', 'vit', 'fld', 'dmz'].map(id => k.flow([[ZM[id].x - ZM.mnt.x, 1.8, ZM[id].z - ZM.mnt.z], [ZM[id].x - ZM.mnt.x, 3.6, ZM[id].z - ZM.mnt.z], [-1.6, 3.6, -1.7], [-1.6, 2, -1.7]], { color: C.yellow, n: 6, speed: 0.14 })); add(5, 'mnt', ...logs, at(k.bell(), 0.6, 1.1, -1.2));
    add(6, 'vit', fl(at(k.plate('failover', { w: 1.5, h: 0.5, bg: C.green, fg: '#fff', size: 0.38 }), -0.4, 3.1, -0.4)));
    const bad = k.flow([[-11.4, 1.2, -7], [ZM.ent.x, 0.9, ZM.ent.z], [-1.8, 0.9, -7.2]], { color: C.red, n: 8, speed: 0.22, size: 0.16 }); bad.visible = false; bad.userData.noPop = true; root.add(bad);

    let tl; const paint = (id, c, d = 0.5) => gsap.to(R[id].m.color, { ...new THREE.Color(c), duration: d });
    const state = ({ walls, conduits, attack = false }) => {
      tl?.kill(); run = 1; ids.forEach(i => paint(i, tone, 0.3)); Object.values(X).forEach(x => (x.visible = false)); bad.visible = attack; bad.userData.st.stop = 1; coach.rotation.z = 0;
      ids.forEach(i => { R[i].flag.scale.setScalar(walls ? 1 : 0.001); gsap.to(R[i].wall.scale, { y: walls ? 1 : 0.001, duration: 0.6 }); }); flat.visible = !conduits; con.visible = conduits; con.traverse(o => { if (o.isCSS2DObject) o.visible = conduits; });
      wires.forEach(w => w.userData.color(C.white)); Object.values(CF).forEach(c => { c.locks.visible = false; c.f.visible = true; c.f.userData.st.on = true; c.f.userData.color(C.green); }); a1.userData.led(C.green); a2.userData.led(C.green); pc.userData.set('doc'); pc2.userData.set('chart'); siem.userData.set('log'); sigs[0].userData.set('green'); sigs[1].userData.set('red'); mt.userData.pose = 'stand'; op1.userData.set('rail');
    };
    const infect = list => list.forEach(([id, at]) => tl.call(() => paint(id, '#d9483c'), null, at));
    return { root, kit: k, view: { t: [-1.5, 0.3, -0.5], r: 12.4, az: 12, el: 44 }, steps: zoneSteps,
      overview() { state({ walls: true, conduits: true }); },
      play(i) {
        const s = zoneSteps[i]; state({ walls: i !== 0, conduits: i > 1, attack: i === 0 || i === 3 }); tl = k.tw(gsap.timeline());
        if (i === 0) { infect([['ent', 1.6], ['dmz', 2.6], ['ops', 3.1], ['mnt', 3.5], ['vit', 4.2], ['fld', 4.8]]); tl.call(() => { pc.userData.set('alert'); pc2.userData.set('alert'); wires.forEach(w => w.userData.color(C.red)); }, null, 2).call(() => { op1.userData.set('alert'); a1.userData.led(C.red); a2.userData.led(C.red); }, null, 4.3).call(() => { sigs.forEach(q => q.userData.set('red', true)); run = 0; }, null, 5); }
        if (i === 1) { flat.visible = false; ids.forEach((id, j) => tl.fromTo(R[id].wall.scale, { y: 0.001 }, { y: 1, duration: 0.8, ease: 'back.out(1.6)' }, 0.8 + j * 0.45).fromTo(R[id].flag.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(2)' }, '<0.3')); }
        if (i === 2) CONDUITS.forEach(([, , n], j) => tl.fromTo(FW[n].scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'back.out(2)' }, 0.8 + j * 0.4));
        if (i === 3) { infect([['ent', 1.6]]); tl.call(() => { pc.userData.set('alert'); pc2.userData.set('alert'); CF.C1.f.visible = false; }, null, 1.8).fromTo(FW.C1.scale, { x: 1, y: 1, z: 1 }, { x: 1.3, y: 1.5, z: 1.3, duration: 0.3, yoyo: true, repeat: 7 }, 2.4); }
        if (s.fr !== undefined) {
          const f = s.fr; tl.call(() => { X[f].visible = true; }, null, 0.9).fromTo(X[f].scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'back.out(1.6)' }, 0.9); paint(s.z, '#ffffff');
          if (f === 1) mt.userData.pose = 'point';
          if (f === 3) Object.values(CF).forEach(c => { c.f.userData.st.on = false; c.locks.visible = true; });
          if (f === 4) tl.call(() => { CF.C4.f.userData.color(C.red); CF.C4.f.userData.st.stop = 0.42; }, null, 1.5).fromTo(FW.C4.scale, { x: 1, y: 1, z: 1 }, { x: 1.4, y: 1.7, z: 1.4, duration: 0.35, yoyo: true, repeat: 5 }, 2).call(() => { CF.C4.f.userData.st.on = false; }, null, 4.6);
          if (f === 5) tl.call(() => siem.userData.set('alert'), null, 3);
          if (f === 6) tl.call(() => a1.userData.led(C.red), null, 1.6).call(() => a1.userData.led('#30363b'), null, 2.8).call(() => { a2.userData.led(C.green); k.burst(R.vit.inn, -0.4, 2.4, -0.4); }, null, 3);
        }
        CF.C4.f.userData.st.stop = 1;
      } };
  },
};

/* ---------- 4-2: componenti ---------- */
const comp = [
  { name: 'SAR · Software', full: 'Software Application Requirement', b: (k, g) => { g.add(at(k.desk({ screen: 'rail', shirt: C.blue }), 0, 0, 0)); }, txt: 'Programmi che girano su un sistema altrui: il software HMI del posto centrale, un’applicazione di diagnostica.', r: ['Controlli sul codice mobile (SAR 2.4)', 'Protezione da codice malevolo: il produttore dice quali antivirus sono compatibili (SAR 3.2)'] },
  { name: 'EDR · Embedded', full: 'Embedded Device Requirement', b: (k, g) => { g.add(at(k.cabinet(C.steel, 'ACC'), 0, 0, -0.2), at(k.signal('green', 1.5), 1.5, 0, 0.4)); }, txt: 'Dispositivi con software dedicato che comandano il processo: PLC, schede dell’interlocking, controllori di deviatoio.', r: ['Avvio sicuro: parte solo software autentico (EDR 3.14)', 'Radice di fiducia del produttore (EDR 3.12)', 'Aggiornamenti autentici e integri (EDR 3.10)', 'Resistenza alla manomissione fisica (EDR 3.11)', 'Porte di diagnostica protette (EDR 2.13)'] },
  { name: 'HDR · Host', full: 'Host Device Requirement', b: (k, g) => { g.add(at(k.rack({}), -0.6, 0, -0.2), at(k.rack({ led: C.blue }), 0.4, 0, -0.2)); }, txt: 'Computer con sistema operativo generico: server, workstation, portatile di manutenzione.', r: ['Protezione da malware (HDR 3.2)', 'Avvio sicuro (HDR 3.14)', 'Supporto agli aggiornamenti (HDR 3.10)'] },
  { name: 'NDR · Rete', full: 'Network Device Requirement', b: (k, g) => { g.add(at(k.firewall(1.8, 1.2), 0, 0, -0.5), at(k.switchbox(C.blue), 0, 0, 0.6)); }, txt: 'Dispositivi che fanno passare o filtrano il traffico: switch, router, firewall, gateway.', r: ['Gestione degli accessi wireless (NDR 1.6)', 'Protezione del confine di zona (NDR 5.2)', 'Accesso da reti non fidate (NDR 1.13)'] },
];
const c42 = {
  id: 'iec/4-2', parent: 'iec', title: '4-2 · Componenti', short: '62443-4-2', color: BG, accent: C.blue, time: '6 min',
  summary: 'Quattro famiglie di prodotto, ognuna con i propri requisiti oltre a quelli comuni.',
  html: `<p>La <b>IEC 62443-4-2:2019</b> traduce i requisiti di sistema della 3-3 in <b>requisiti di componente (CR)</b>. Gli stessi 7 FR, gli stessi SL da 1 a 4.</p>
  ${tbl(['Norma', 'Riguarda', 'Esempio'], [['3-3', 'Il sistema intero', 'Tutto l’impianto di segnalamento'], ['4-2', 'Il singolo prodotto', 'La scheda che comanda un deviatoio'], ['4-1', 'Come lo si sviluppa', 'Il processo del produttore']])}
  <h3>Vincoli comuni (CCSC)</h3>${ul('<b>CCSC 1</b>: la sicurezza non deve bloccare le funzioni essenziali', '<b>CCSC 2</b>: se il componente non copre un requisito, si documenta la contromisura compensativa', '<b>CCSC 3</b>: minimo privilegio', '<b>CCSC 4</b>: il componente è sviluppato secondo la 4-1')}
  ${tip('Per dichiarare un SL-C con la 4-2, il componente va sviluppato con un processo conforme alla 4-1.')}
  <p>Certificazioni diffuse: <b>IECEE</b> e <b>ISASecure</b> (SDLA per il processo, CSA per i componenti, SSA per i sistemi).</p>`,
  steps: comp.map((c, i) => ({ st: i, title: c.name.replace(' · ', ' · '), html: `<p class="q">${c.full}</p>` + card({ what: c.txt, more: '<h3>Requisiti specifici</h3>' + ul(...c.r) }) })),
};
c42.build = arcScene({ path: null, accent: C.blue, slab: '#e8f0ee', steps: c42.steps, stations: comp.map(c => ({ name: c.name, w: 5.6, build: c.b })) });

export default [series, sl, zones, ssdlc, c42];
