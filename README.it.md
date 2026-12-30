# Cybersecurity in 3D

[English](README.md) | Italiano

Plastico 3D interattivo per studiare ISO/IEC 27001, IEC 62443, CRA e GDPR, con due risk assessment guidati: uno completo su un impianto di segnalamento ferroviario e uno costruito da zero, passo per passo.

## Aprirlo

- **Online:** https://ivanodib.github.io/CyberStandard/
- **Senza installare nulla:** doppio clic su `dist/index.html`. È un file unico, funziona anche senza Internet e si può inviare così com'è.
- **Attenzione:** `index.html` nella cartella principale è il sorgente. Senza Vite passa da solo a `dist/index.html`.
- **In sviluppo:** `npm install`, poi `npm run dev`.
- **Dopo una modifica:** `npm run build` rigenera `dist/index.html`.

## Dove modificare i contenuti

| File | Contenuto |
| --- | --- |
| `src/worlds/ssdlc.js` | IEC 62443-4-1, ciclo di sviluppo sicuro |
| `src/worlds/iec.js` | Serie 62443, livelli SL, 3-3 zone e condotti, 4-2 |
| `src/worlds/iso.js` | ISO 27001 e i suoi processi |
| `src/worlds/eu.js` | CRA e GDPR |
| `src/worlds/risk.js` | Risk assessment ferroviario: scenari e punteggi in `SCEN` |
| `src/worlds/riskbuild.js` | Scelta dello scenario e risk assessment da zero: scale in `PF` e `IF`, rischi di esempio in `RISKS` |
| `src/worlds/register.js` | Registro dei rischi in stile Excel: colonne e formule in `SH`, contromisure in `MIS` |
| `src/content/stories.js` | Spiegazione, esempio ed errore tipico di ogni passo; racconto degli scenari R1-R7 |
| `src/content/details.js` | Spiegazione ed esempio degli oggetti cliccabili e dei 93 controlli dell'Annex A |
| `src/content/glossary.js` | Acronimi |
| `src/content/quiz.js` | Domande del quiz |
| `src/content/sr33.js` | Requisiti della 3-3 e SL minimo |

## Da sapere

- Contenuti verificati a dicembre 2026. Date e proposte UE possono cambiare.
- La mappa requisiti → SL della 3-3 è ricostruita da fonti pubbliche: per un progetto fa fede l'Allegato B della norma.
- Azienda, punteggi di rischio, SL-T e tempi di intervento sono esempi didattici.
- I progressi restano solo nel browser di chi studia.
