// Schermata iniziale: cinque isole collegate da una linea ferroviaria
import { THREE, C, at, box, cyl, grp } from '../kit.js';
import { ul, tbl, tip } from '../html.js';

export default [{
  id: '', parent: null, title: 'Cybersecurity in 3D', short: 'Inizio', color: '#f3f1ea', light: true, accent: C.red,
  summary: 'Cinque isole, un treno. Clicca un’isola per entrare nella norma e guardarla funzionare.',
  html: '<div id="path"></div>' + `<h3>Come si parlano le norme</h3>${tbl(['Norma', 'Protegge', 'È'], [['<b>ISO 27001</b>', 'Le informazioni dell’azienda', 'Volontaria, certificabile'], ['<b>IEC 62443</b>', 'Impianti e prodotti industriali', 'Volontaria, spesso richiesta nei contratti'], ['<b>CRA</b>', 'Chi compra prodotti digitali', 'Legge UE'], ['<b>GDPR</b>', 'Le persone e i loro dati', 'Legge UE']])}
  ${tip('Un produttore di segnalamento ferroviario le incontra tutte: gestisce l’azienda con la ISO 27001, sviluppa con la 62443-4-1, vende secondo il CRA, tratta i dati dei dipendenti secondo il GDPR.')}
  <h3>Come usare il plastico</h3>${ul('Trascina per ruotare, rotella o pizzico per avvicinarti', 'Clicca gli oggetti e le etichette', 'Nelle scene con un percorso usa Avanti, Indietro e Play, oppure le frecce della tastiera', 'Gli acronimi sottolineati si spiegano con un clic')}`,
  build(k, ui) {
    const root = grp(), pts = [[-10.4, -1.2], [-6.4, -5], [0, -5.6], [6.4, -5], [10.4, -1.2], [8.6, 4.2], [3.6, 3.4], [0, 1.4], [-3.6, 3.4], [-8.6, 4.2]].map(([x, z]) => new THREE.Vector3(x, 0, z)), curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.6);
    root.add(k.track(curve, true, { bed: '#dcd6c6' }));
    const tr = k.train(curve, [k.loco(C.red), k.coach(C.red), k.coach(C.white, C.red)], { closed: true, y: 0.25, gap: 2.6 }); root.add(tr); k.tick(t => tr.userData.set(t * 0.028));
    const isl = (x, z, id, name, sub, color, r, b) => { const g = at(grp(cyl(r, r + 0.18, 0.55, color, 0, 0, 0, 56), cyl(r - 0.18, r - 0.18, 0.06, new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.16).getStyle(), 0, 0.53, 0, 56)), x, 0, z), inn = at(grp(), 0, 0.58, 0); b(inn); const go = () => ui.go(id); g.add(inn, k.label(`<b>${name}</b><span>${sub}</span>`, 0, 4.6, 0, { cls: 'hub', click: go })); k.hot(g, go); root.add(g); };
    isl(-11.6, -6.6, 'iso', 'ISO 27001', 'Gestire la sicurezza', '#a8432f', 3.1, g => { g.add(at(k.building({ w: 2.2, h: 3, d: 1.8 }), 0, 0, -0.7)); ['#2f6fde', '#1fa35c', '#f5b81c', '#e0362c'].forEach((c, i) => { const m = box(0.95, 0.24, 0.95, c, 0, 0, 0, 0.06); g.add(m); k.tick(t => { const a = t * 0.4 + i * Math.PI / 2; m.position.set(Math.cos(a) * 2.2, 0.2, Math.sin(a) * 2.2); m.rotation.y = -a; }); }); });
    isl(0, -10, 'iec', 'IEC 62443', 'Proteggere gli impianti', '#17616b', 3.4, g => { g.add(at(k.factory({ roof: C.teal }), -0.5, 0, -0.9), at(k.cabinet(C.steel, 'ACC'), -1.8, 0, 1.2), at(k.signal('green', 1.6), 2.3, 0, 0.8)); const s = at(k.shield(C.green, 1.3), 0.6, 1, 1.6); g.add(s); k.tick(t => (s.rotation.y = Math.sin(t) * 0.5)); });
    isl(11.6, -6.6, 'cra', 'CRA', 'Vendere prodotti sicuri', '#5d3a78', 3.1, g => { [[2.6, C.green], [1.9, C.yellow], [1.2, C.orange]].forEach(([w, c], i) => g.add(box(w, 0.55, w, c, 0, i * 0.55, 0, 0.08))); const p = at(k.plate('CE', { w: 1.5, h: 1.05, size: 0.95 }), 0, 2.4, 0); g.add(p); k.tick(t => (p.rotation.y = Math.sin(t * 0.8) * 0.6)); });
    isl(13.4, 5.4, 'gdpr', 'GDPR', 'Proteggere le persone', '#23469f', 3, g => { g.add(at(k.person({ shirt: C.orange, pose: 'talk' }), 0, 0, 0)); g.children[0].scale.setScalar(1.35); const s = grp(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, o = k.star(C.gold, 0.26); o.position.set(Math.cos(a) * 1.9, 1.1, Math.sin(a) * 1.9); o.rotation.y = -a + Math.PI / 2; s.add(o); } g.add(s); k.tick(t => (s.rotation.y = t * 0.3)); });
    isl(-13.4, 5.4, 'risk', 'Risk assessment', 'Un caso ferroviario', '#3f6d3c', 3, g => { for (let i = 0; i < 25; i++) { const x = i % 5, y = Math.floor(i / 5), v = (x + 1) * (y + 1); g.add(box(0.68, 0.14 + v * 0.06, 0.68, v > 12 ? C.red : v > 6 ? C.yellow : C.green, (x - 2) * 0.74, 0, (2 - y) * 0.74, 0.05)); } });
    [[-5.6, -8.6], [5.8, -8.8], [-7, 0.2], [7, 0], [0, 5.6], [3.4, -1.6], [-3.6, -1.4], [-6.4, 7.6], [6.6, 7.4]].forEach(([x, z], i) => root.add(at(k.tree(0.7 + (i % 3) * 0.22), x, 0, z)));
    root.add(at(k.sign('Partenza', { bg: C.red, fg: '#fff', w: 2.6 }), 0, 0, -2.9)); [C.blue, C.orange, C.teal].forEach((c, i) => root.add(at(k.person({ shirt: c, pose: i ? 'talk' : 'stand', seed: i * 3 }), -1.2 + i * 1.1, 0, -2)));
    return { root, kit: k, view: { t: [0, 0.6, -0.6], r: 18.6, az: 0, el: 36 } };
  },
}];
