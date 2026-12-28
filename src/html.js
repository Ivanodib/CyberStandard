// Piccoli aiutanti per scrivere i contenuti del pannello
export const ul = (...i) => `<ul>${i.map(x => `<li>${x}</li>`).join('')}</ul>`;
export const ol = (...i) => `<ol>${i.map(x => `<li>${x}</li>`).join('')}</ol>`;
export const tbl = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const tip = (t, title = 'Da ricordare') => `<aside class="tip"><strong>${title}</strong><p>${t}</p></aside>`;
export const ex = (t, title = 'Esempio ferroviario') => `<aside class="ex"><strong>${title}</strong><p>${t}</p></aside>`;
export const kv = o => `<dl>${Object.entries(o).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
// Scheda di un passo di processo
export const card = ({ what, who, req, docs, gate, more = '' }) => `<p class="lead">${what}</p>${more}${kv({ ...(who && { 'Chi': who }), ...(docs && { 'Deliverable': docs }), ...(gate && { 'Security gate': gate }), ...(req && { 'Riferimenti': req }) })}`;
// Racconto: spiegazione, esempio e (se c'è) errore tipico, inseriti subito dopo la frase introduttiva
export const tell = (html, s) => {
  if (!s) return html;
  const t = `<p>${s[0]}</p><aside class="story"><strong>Esempio</strong><p>${s[1]}</p></aside>${s[2] ? `<p class="err"><strong>Errore tipico.</strong> ${s[2]}</p>` : ''}`, k = html.indexOf('<p class="lead">'), e = k < 0 ? -1 : html.indexOf('</p>', k) + 4;
  return e < 0 ? t + html : html.slice(0, e) + t + html.slice(e);
};
