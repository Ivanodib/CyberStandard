# CyberStandard

English | [Italiano](README.it.md)

An interactive 3D model world for learning cybersecurity standards and regulations: **ISO/IEC 27001**, **IEC 62443**, the **Cyber Resilience Act (CRA)** and the **GDPR**, plus a complete sample risk assessment for a railway signalling system.

**Open the app: https://ivanodib.github.io/CyberStandard/**

Nothing to install. You need a browser with WebGL. The app itself is in Italian.

## What's inside

- **ISO/IEC 27001:** the PDCA cycle, nine animated processes (risk, incidents, vulnerabilities, business continuity, SSDLC, access, suppliers, change, audit) and all 93 Annex A controls.
- **IEC 62443:** the whole series, with a focus on 4-1 (secure development lifecycle) and 3-3 (zones, conduits and security levels).
- **CRA and GDPR:** product classes, obligations, deadlines, data protection principles and breach notification.
- **Railway risk assessment:** seven attack scenarios, before and after countermeasures.
- **Study aids:** a plain-language explanation and a practical example for every step, a searchable list of acronyms and a quiz.

## Use it offline

Download [`dist/index.html`](dist/index.html) and double-click it. It is a single file that works without an internet connection.

The `index.html` in the root folder is the source page. If you open it without Vite, it redirects to `dist/index.html`.

## Development

Requires Node.js.

```
npm install
npm run dev
npm run build
```

`npm run build` regenerates `dist/index.html`. The website is served from the `gh-pages` branch, which holds a copy of that file.

Built with [Three.js](https://threejs.org/), [GSAP](https://gsap.com/) and [Vite](https://vite.dev/).

## Where to edit the content

| File | Content |
| --- | --- |
| `src/worlds/ssdlc.js` | IEC 62443-4-1, secure development lifecycle |
| `src/worlds/iec.js` | 62443 series, security levels, 3-3 zones and conduits, 4-2 |
| `src/worlds/iso.js` | ISO 27001 and its processes |
| `src/worlds/eu.js` | CRA and GDPR |
| `src/worlds/risk.js` | Railway risk assessment: scenarios and scores in `SCEN` |
| `src/content/stories.js` | Explanation, example and typical mistake for each step |
| `src/content/details.js` | Explanation and example for clickable objects and Annex A controls |
| `src/content/glossary.js` | Acronyms |
| `src/content/quiz.js` | Quiz questions |
| `src/content/sr33.js` | 3-3 requirements and minimum security level |

## Good to know

- Content was checked in December 2026. EU dates and proposals may change.
- This is study material. It does not replace the official standards or legal advice.
- The mapping from 3-3 requirements to security levels is rebuilt from public sources. For real projects, rely on Annex B of the standard.
- The company, risk scores, target security levels and response times are teaching examples.
- Study progress is stored only in your browser.
