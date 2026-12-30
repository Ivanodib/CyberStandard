import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow/latin-700.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import './style.css';
import { Stage, REDUCED } from './stage.js';
import { Kit } from './kit.js';
import { GLOSSARY, GMAP } from './content/glossary.js';
import { QUIZ } from './content/quiz.js';
import { STORY } from './content/stories.js';
import { DETAIL } from './content/details.js';
import { tell } from './html.js';
import hub from './worlds/hub.js';
import iec from './worlds/iec.js';
import iso from './worlds/iso.js';
import eu from './worlds/eu.js';
import risk from './worlds/risk.js';
import { home as riskHome, build as riskBuild } from './worlds/riskbuild.js';

const $ = s => document.querySelector(s);
const ROUTES = [...hub, ...iso, ...iec, ...eu, riskHome, risk, riskBuild], RMAP = new Map(ROUTES.map(r => [r.id, r]));
const WORLDS = ['iso', 'iec', 'cra', 'gdpr', 'risk'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Progressi: solo su questo dispositivo */
const KEY = 'cyber3d-v1';
let seen = {}; try { seen = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
const mark = id => { seen[id] = 1; try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { } };
const branch = w => ROUTES.filter(r => r.id === w || r.id.startsWith(w + '/'));
const done = w => { const b = branch(w); return [b.filter(r => seen[r.id]).length, b.length]; };

let stage = null, route = null, api = null, step = -1, auto = false, autoT = null, loading = 0;

const ui = {
  go: id => { location.hash = id ? '/' + id : '/'; },
  step: i => setStep(i),
  info: (t, h) => { stopAuto(); renderInfo(t, h); },
  win: (t, h, mount, closed) => { stopAuto(); openDlg(t, h); dlg.classList.add('wide'); mount?.(dlg); if (closed) dlg.addEventListener('close', closed, { once: true }); },
  calm: REDUCED,
  tip: t => { const e = $('#tip'); e.hidden = !t; e.textContent = t; },
};

/* ---------- Pannello ---------- */
function linkAcronyms(root) {
  const used = new Set(), keys = [...GMAP.keys()].sort((a, b) => b.length - a.length).map(k => k.replace('/', '\\/'));
  const re = new RegExp(`(?<![\\p{L}\\p{N}-])(${keys.join('|')})(?![\\p{L}\\p{N}-])`, 'gu');
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,.acr,pre,code,h1,h2,a,select,summary,.mx,.score,label') ? 2 : 1 }), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const parts = n.data.split(re); if (parts.length < 2) continue;
    const f = document.createDocumentFragment();
    parts.forEach((p, i) => { if (i % 2 && !used.has(p)) { used.add(p); const b = document.createElement('span'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.className = 'acr'; b.dataset.acr = p; b.textContent = p; f.append(b); } else f.append(p); });
    n.replaceWith(f);
  }
}
function fill(html) { const s = $('#scroll'); s.innerHTML = html; linkAcronyms(s); s.scrollTop = 0; hidePop(); }
function childList(r) {
  const ch = ROUTES.filter(x => x.parent === r.id && r.id); if (!ch.length) return '';
  return `<h3>${r.kids || 'Scene da esplorare'}</h3><div class="links">${ch.map(c => `<button type="button" class="lk" data-go="${c.id}"><b>${c.title}</b><span>${seen[c.id] ? 'Vista' : c.time}</span></button>`).join('')}</div>`;
}
function renderIntro() {
  const r = route, pat = r.id === '';
  fill(`${r.top || ''}<h1>${r.title}</h1><p class="sum">${r.summary}</p>${r.steps ? `<button type="button" class="cta" data-step="0">Inizia il percorso <span>${r.steps.length} passi</span></button>` : ''}${r.id && !r.steps ? childList(r) : ''}${r.html}${r.id && r.steps ? childList(r) : ''}${next(r)}`);
  if (pat) $('#path').innerHTML = `<h3>Il percorso di studio</h3><div class="links">${WORLDS.map(w => { const x = RMAP.get(w), [a, b] = done(w); return `<button type="button" class="lk w" style="--w:${x.color}" data-go="${w}"><b>${x.title}</b><span>${a ? `${a} di ${b}` : `${b} ${b > 1 ? 'scene' : 'scena'}`}</span><i style="width:${a / b * 100}%"></i></button>`; }).join('')}</div>`;
}
function next(r) { if (!r.id) return ''; const i = ROUTES.indexOf(r), n = ROUTES[i + 1]; return n ? `<div class="after"><button type="button" class="lk" data-go="${n.id}"><b>Prossima scena: ${n.title}</b><span>${n.time}</span></button></div>` : ''; }
function renderStep() {
  const s = route.steps[step], n = route.steps.length;
  const d = api?.steps?.[step] || s;
  fill(`<p class="cnt">Passo ${step + 1} di ${n}</p><h2>${d.title}</h2>${tell(d.html || '', STORY[route.id]?.[step])}${step === n - 1 ? `<div class="after"><button type="button" class="lk" data-step="-1"><b>Torna alla panoramica</b><span></span></button></div>${next(route)}` : ''}`);
  (s.mount || d.mount)?.($('#scroll'), api, ui);
}
function renderInfo(t, h) { fill(`<button type="button" class="back" data-back="1">Torna alla spiegazione</button><h2>${t}</h2>${tell(h, DETAIL[t] || DETAIL[t.split(' · ')[0]])}`); $('#scroll').focus({ preventScroll: true }); }

/* ---------- Passi ---------- */
function setStep(i, fromAuto) {
  if (!route?.steps) return; if (!fromAuto) stopAuto();
  step = Math.max(-1, Math.min(route.steps.length - 1, i));
  $('#stage').classList.toggle('focus', step >= 0);
  if (step < 0) { renderIntro(); api?.overview?.(); if (api) stage.flyTo(api.view); }
  else { if (api) { stage.flyTo(api.steps[step].view, 1.5); api.play?.(step); } renderStep(); if (step === route.steps.length - 1) mark(route.id); }
  drawBar();
}
function drawBar() {
  const b = $('#bar'), n = route.steps?.length; b.hidden = !n; stage?.setInset(n && innerWidth > 900 ? 76 : 0); if (!n) return;
  const L = $('#line'); if (L.childElementCount !== n || L.dataset.r !== route.id) { L.dataset.r = route.id; L.innerHTML = route.steps.map((s, i) => `<li><button type="button" data-step="${i}"></button></li>`).join(''); }
  [...L.children].forEach((li, i) => { const x = li.firstChild; li.className = i < step ? 'past' : i === step ? 'now' : ''; const t = `Passo ${i + 1}: ${api?.steps?.[i]?.title || route.steps[i].title || route.steps[i].t}`; x.title = t; x.setAttribute('aria-label', t); i === step ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); });
  $('#b-prev').disabled = step < 0; $('#b-next').disabled = step >= n - 1;
  const p = $('#b-play'); p.setAttribute('aria-pressed', auto); p.innerHTML = auto ? '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg><span>Pausa</span>' : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg><span>Play</span>';
}
function stopAuto() { auto = false; clearTimeout(autoT); if (route?.steps) drawBar(); }
function tickAuto() {
  clearTimeout(autoT); if (!auto) return;
  const words = $('#scroll').innerText.split(/\s+/).length; // il tempo segue la lunghezza del testo
  autoT = setTimeout(() => { if (step >= route.steps.length - 1) return stopAuto(); setStep(step + 1, true); tickAuto(); }, Math.min(90000, Math.max(9000, words * 260)));
}
function toggleAuto() { if (auto) return stopAuto(); auto = true; setStep(step >= route.steps.length - 1 ? 0 : step + 1, true); tickAuto(); }

/* ---------- Navigazione ---------- */
async function open() {
  const id = decodeURIComponent(location.hash.replace(/^#\/?/, '')), r = RMAP.get(id) || RMAP.get(''); if (r === route) return;
  stopAuto(); route = r; step = -1; api = null; const my = ++loading; ui.tip('');
  $('#stage').classList.remove('focus');
  document.documentElement.style.setProperty('--world', r.color); document.body.classList.toggle('dark', !r.light);
  document.title = r.id ? `${r.title} · Cybersecurity in 3D` : 'Cybersecurity in 3D';
  const trail = []; for (let x = r; x; x = x.parent === null ? null : RMAP.get(x.parent)) trail.unshift(x);
  $('#crumbs').innerHTML = trail.map((x, i) => i === trail.length - 1 ? `<span aria-current="page">${x.short}</span>` : `<button type="button" data-go="${x.id}">${x.short}</button>`).join('<i aria-hidden="true">›</i>');
  renderIntro(); drawBar(); if (r.id && !r.steps) mark(r.id);
  if (!stage) return;
  const k = new Kit(); let a = null;
  try { a = await stage.show(() => r.build(k, ui)); } catch (e) { console.error(e); $('#load').hidden = false; $('#load').textContent = 'Questa scena non si è caricata. La spiegazione a lato resta disponibile.'; return; }
  if (!a || my !== loading) return; api = a; $('#load').hidden = true;
  if (step >= 0) { const s = step; setStep(s); } else api.overview?.();
}

/* ---------- Finestre: indice, acronimi, quiz ---------- */
const dlg = $('#dlg');
function openDlg(title, html) { dlg.className = ''; $('#dlg-in').innerHTML = `<header><h2 id="dlg-t">${title}</h2><button type="button" class="x" data-close aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="dbody">${html}</div>`; hidePop(); if (!dlg.open) dlg.showModal(); }
function menu() { openDlg('Indice', `<div class="idx">${WORLDS.map(w => `<section style="--w:${RMAP.get(w).color}">${branch(w).map((r, i) => `<button type="button" data-go="${r.id}" class="${i ? '' : 'h'}">${r.title}${seen[r.id] ? '<span>Vista</span>' : ''}</button>`).join('')}</section>`).join('')}</div>`); }
function glossary(q = '') {
  openDlg('Acronimi', `<label class="fld" for="g-q">Cerca una sigla o una parola</label><input id="g-q" type="search" autocomplete="off" value="${esc(q)}"><p class="small" id="g-n" role="status"></p><div id="g-l"></div>`);
  const inp = $('#g-q'), draw = () => {
    const s = inp.value.trim().toLowerCase(), r = GLOSSARY.filter(g => !s || g.slice(0, 3).some(x => x.toLowerCase().includes(s))).sort((a, b) => s ? (b[0].toLowerCase() === s) - (a[0].toLowerCase() === s) || b[0].toLowerCase().startsWith(s) - a[0].toLowerCase().startsWith(s) : 0);
    $('#g-n').textContent = r.length ? `${r.length} voci` : 'Nessun risultato. Prova con una parola italiana, per esempio “backup”.';
    $('#g-l').innerHTML = (s ? [['', r]] : [...new Set(r.map(g => g[3]))].map(a => [a, r.filter(g => g[3] === a)])).map(([a, l]) => `${a ? `<h3>${a}</h3>` : ''}<dl class="gl">${l.map(g => `<dt>${g[0]}</dt><dd><i>${g[1]}</i>${g[2]}</dd>`).join('')}</dl>`).join('');
  }; inp.addEventListener('input', draw); draw(); inp.focus();
}
function quiz() {
  const cur = route.id.split('/')[0];
  openDlg('Quiz', `<p>Scegli un argomento. Dopo ogni risposta trovi la spiegazione.</p><div class="links">${[['', 'Tutti gli argomenti'], ...WORLDS.map(w => [w, RMAP.get(w).title])].map(([w, t]) => `<button type="button" class="lk" data-quiz="${w}"><b>${t}</b><span>${w && w === cur ? 'sei qui · ' : ''}${QUIZ.filter(q => !w || q[0] === w).length} domande</span></button>`).join('')}</div>`);
}
function runQuiz(w) {
  const Q = QUIZ.filter(q => !w || q[0] === w).map(q => [q, Math.random()]).sort((a, b) => a[1] - b[1]).map(x => x[0]); let i = 0, ok = 0; const wrong = [];
  const ask = () => {
    if (i === Q.length) { openDlg('Quiz', `<p class="big"><b>${ok}</b> <span>su</span> <b>${Q.length}</b></p>${wrong.length ? `<h3>Da ripassare</h3>${wrong.map(q => `<div class="rev"><p><b>${q[1]}</b></p><p>${q[2][q[3]]}. ${q[4]}</p><button type="button" class="btn" data-go="${q[0]}">Apri ${RMAP.get(q[0]).short}</button></div>`).join('')}` : '<p>Tutte corrette.</p>'}<button type="button" class="cta" data-quiz="${w}">Rifai il quiz</button>`); return; }
    const q = Q[i]; openDlg('Quiz', `<p class="cnt">Domanda ${i + 1} di ${Q.length}</p><p class="qq">${q[1]}</p><div class="ans">${q[2].map((a, j) => `<button type="button" data-a="${j}">${a}</button>`).join('')}</div><div id="fb" role="status"></div>`);
    document.querySelectorAll('.ans button').forEach(b => (b.onclick = () => {
      const j = +b.dataset.a, good = j === q[3]; if (good) ok++; else wrong.push(q);
      document.querySelectorAll('.ans button').forEach((x, n) => { x.disabled = true; if (n === q[3]) x.classList.add('ok'); else if (n === j) x.classList.add('ko'); });
      $('#fb').innerHTML = `<p><b>${good ? 'Corretto.' : 'Non è questa.'}</b> ${q[4]}</p><button type="button" class="cta" id="q-next">${i === Q.length - 1 ? 'Vedi il risultato' : 'Prossima domanda'}</button>`; $('#q-next').onclick = () => { i++; ask(); }; $('#q-next').focus();
    }));
  }; ask();
}

/* ---------- Spiegazione al volo degli acronimi ---------- */
const pop = $('#pop'); let popFor = null;
function showPop(b) { const g = GMAP.get(b.dataset.acr); if (!g) return; popFor = b; pop.innerHTML = `<b>${g[0]}</b><i>${g[1]}</i><p>${g[2]}</p>`; pop.hidden = false; const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; pop.style.top = (r.top - h - 10 > 8 ? r.top - h - 10 : r.bottom + 10) + 'px'; }
function hidePop() { pop.hidden = true; popFor = null; }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const a = e.target.closest?.('.acr'); if (a) showPop(a); else if (popFor && !e.target.closest?.('#pop')) hidePop(); });
$('#scroll').addEventListener('scroll', hidePop, { passive: true });
$('#scroll').addEventListener('focusin', e => { const a = e.target.closest('.acr'); a ? showPop(a) : hidePop(); });

document.addEventListener('click', e => {
  const t = e.target.closest('button,.acr'); if (e.target === dlg) return dlg.close();
  if (!t) { if (!e.target.closest('#pop')) hidePop(); return; } const d = t.dataset;
  if (d.acr) return showPop(t);
  if (d.go !== undefined) { if (dlg.open) dlg.close(); if (route.id === d.go) setStep(-1); return ui.go(d.go); }
  if (d.step !== undefined) return setStep(+d.step);
  if (d.back) return step >= 0 ? renderStep() : renderIntro();
  if (d.close !== undefined) return dlg.close();
  if (d.quiz !== undefined) return runQuiz(d.quiz);
});
$('#b-menu').onclick = menu; $('#b-glos').onclick = () => glossary(); $('#b-quiz').onclick = quiz;
$('#b-prev').onclick = () => setStep(step - 1); $('#b-next').onclick = () => setStep(step + 1); $('#b-play').onclick = toggleAuto;
addEventListener('keydown', e => {
  if (e.key === 'Escape') hidePop();
  if (dlg.open || e.target.matches('input,select,textarea') || !route?.steps || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight') setStep(step + 1); else if (e.key === 'ArrowLeft') setStep(step - 1);
});
addEventListener('hashchange', open);

/* ---------- Avvio ---------- */
(async () => {
  await Promise.race([Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('600 20px "Barlow Condensed"'), document.fonts.load('500 20px "Barlow"')]), new Promise(r => setTimeout(r, 2500))]);
  try { stage = new Stage($('#stage')); } catch (e) { console.error(e); $('#load').textContent = 'Il 3D non è disponibile su questo dispositivo (serve WebGL). Testi, acronimi e quiz funzionano comunque.'; }
  window.__app = { get stage() { return stage; }, get api() { return api; }, ROUTES, STORY, DETAIL, info: ui.info, setStep, get step() { return step; }, REDUCED };
  open();
})();
