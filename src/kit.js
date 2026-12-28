// Scatola di costruzioni: tutti i modelli del plastico sono generati da codice.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { CSS2DObject } from './stage.js';

export const C = {
  white: '#fbfaf6', paper: '#ffffff', ink: '#1b2228', steel: '#8d979e', dark: '#333d45', mid: '#5b6870',
  red: '#e0362c', yellow: '#f5b81c', green: '#1fa35c', blue: '#2f6fde', orange: '#ec7a2b', violet: '#8656b8',
  teal: '#1f8d95', pink: '#e58aa5', wood: '#c98f55', grass: '#6fa35a', leaf: '#3f8a4c', sand: '#e2cfa6', gold: '#f2c230', glass: '#a9d8e8',
};
const SKIN = ['#f1c7a3', '#c98d62', '#8a5a3b', '#e6b48c', '#6b4430'];
const HAIR = ['#2b211c', '#6a4327', '#b9803f', '#1a1a1f', '#8b8b8b'];

const geo = new Map(), mats = new Map();
const G = (key, make) => { if (!geo.has(key)) geo.set(key, make()); return geo.get(key); };
export const mat = (color, o = {}) => {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...o }));
  return mats.get(key);
};
const mesh = (g, m, x, y, z) => { const o = new THREE.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

// Tutte le primitive poggiano sul piano: y è la quota della base (tranne sph, che usa il centro).
export const box = (w, h, d, c, x = 0, y = 0, z = 0, r = 0.06) => mesh(G(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), c, x, y + h / 2, z);
export const cyl = (a, b, h, c, x = 0, y = 0, z = 0, s = 28) => mesh(G(`c${a},${b},${h},${s}`, () => new THREE.CylinderGeometry(a, b, h, s)), c, x, y + h / 2, z);
export const sph = (r, c, x = 0, y = 0, z = 0) => mesh(G(`s${r}`, () => new THREE.SphereGeometry(r, 18, 12)), c, x, y, z);
export const cap = (r, l, c, x = 0, y = 0, z = 0) => mesh(G(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 4, 10)), c, x, y + l / 2 + r, z);
export const tor = (r, t, c, x = 0, y = 0, z = 0, arc = Math.PI * 2) => mesh(G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, 32, arc)), c, x, y, z);
export const grp = (...ch) => { const g = new THREE.Group(), l = ch.filter(Boolean); if (l.length) g.add(...l); return g; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const glass = (color, opacity = 0.25) => mat(color, { transparent: true, opacity, roughness: 0.15, depthWrite: false });

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export function wrap(ctx, text, max) {
  const out = []; let line = '';
  for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  out.push(line); return out;
}

const screens = {};
function screen(kind) {
  return screens[kind] ??= canvas(256, 256, (x, w, h) => {
    const f = (c, a, b, d, e) => { x.fillStyle = c; x.fillRect(a, b, d, e); };
    if (kind === 'code') { f('#1c2530', 0, 0, w, h); const cs = ['#7cc4ff', '#ffd479', '#8ee0a4', '#f2f2f2', '#ff9d8a']; for (let i = 0; i < 16; i++) { let px = 12 + (i * 7 % 4) * 18; for (let j = 0; j < 3; j++) { const l = 22 + ((i * 37 + j * 53) % 60); f(cs[(i + j * 2) % 5], px, i * 16 + 5, l, 7); px += l + 9; } } }
    else if (kind === 'alert') { f('#8f1d18', 0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 40); x.lineTo(220, 200); x.lineTo(36, 200); x.fill(); f('#8f1d18', 119, 92, 18, 60); f('#8f1d18', 119, 164, 18, 18); }
    else if (kind === 'chart') { f('#f4f7f8', 0, 0, w, h);[80, 130, 60, 170, 110, 190].forEach((v, i) => f(['#1f8d95', '#f5b81c'][i % 2], 22 + i * 37, 226 - v, 25, v)); }
    else if (kind === 'check') { f('#1fa35c', 0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(62, 134); x.lineTo(110, 182); x.lineTo(196, 78); x.stroke(); }
    else if (kind === 'rail') { f('#12212b', 0, 0, w, h); x.strokeStyle = '#e8f0f2'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 90); x.lineTo(256, 90); x.moveTo(0, 170); x.lineTo(256, 170); x.moveTo(80, 90); x.lineTo(150, 170); x.stroke(); x.strokeStyle = '#ff5b4d'; x.beginPath(); x.moveTo(150, 90); x.lineTo(220, 90); x.stroke(); f('#33d17a', 40, 60, 16, 16); f('#ff5b4d', 190, 190, 16, 16); }
    else if (kind === 'log') { f('#10242a', 0, 0, w, h); for (let i = 0; i < 14; i++) f(i % 5 === 3 ? '#ff7a66' : '#6fd3c0', 12, 10 + i * 17, 90 + (i * 61) % 130, 6); }
    else { f('#e9eef0', 0, 0, w, h); for (let i = 0; i < 9; i++) f(i ? '#a3adb3' : '#1b2228', 24, 24 + i * 24, i ? 130 + (i * 43) % 80 : 130, i ? 8 : 12); }
  });
}

export class Kit {
  constructor() { this.ticks = []; this.trash = []; this.tweens = []; }
  tick(f) { this.ticks.push(f); return f; }
  own(...o) { this.trash.push(...o); return o[0]; }
  dispose() { this.trash.forEach(o => o.dispose?.()); this.tweens.forEach(t => t.kill()); this.ticks.length = 0; }
  tw(t) { this.tweens.push(t); return t; }

  // Etichetta HTML ancorata nello spazio 3D
  label(html, x, y, z, { cls = '', click } = {}) {
    const el = document.createElement(click ? 'button' : 'div');
    el.className = 'lab ' + cls; el.innerHTML = html;
    if (click) { el.type = 'button'; el.addEventListener('click', click); el.addEventListener('pointerdown', e => e.stopPropagation()); }
    const o = new CSS2DObject(el); o.position.set(x, y, z); return o;
  }

  // Cartello con testo, leggibile sui due lati
  plate(text, { w = 3, h = 0.8, bg = C.white, fg = C.ink, size = 0.5, sub, both = true, depth = 0.1 } = {}) {
    const px = 128, tex = this.own(canvas(Math.round(w * px), Math.round(h * px), (x, W, H) => {
      x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      let s = sub ? Math.min(size * px, H * 0.56) : size * px; const lines = String(text).split('\n');
      do { x.font = `700 ${s}px "Barlow Condensed", sans-serif`; if (Math.max(...lines.map(l => x.measureText(l).width)) < W - px * 0.24) break; s -= 2; } while (s > 10);
      const lh = s * 1.05, top = (sub ? H * 0.36 : H / 2) - (lines.length - 1) * lh / 2;
      lines.forEach((l, i) => x.fillText(l, W / 2, top + i * lh + s * 0.04));
      if (sub) { let t = Math.min(s * 0.52, H * 0.26); do { x.font = `500 ${t}px "Barlow", sans-serif`; if (x.measureText(sub).width < W - px * 0.24) break; t -= 1; } while (t > 8); x.fillText(sub, W / 2, H * 0.8); }
    }));
    const m = this.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    const g = grp(box(w + 0.12, h + 0.12, depth, bg, 0, -(h + 0.12) / 2, 0, 0.04));
    const pg = this.own(new THREE.PlaneGeometry(w, h));
    const f = new THREE.Mesh(pg, m); f.position.z = depth / 2 + 0.006; g.add(f);
    if (both) { const b = f.clone(); b.position.z *= -1; b.rotation.y = Math.PI; g.add(b); }
    return g;
  }
  sign(text, o = {}) {
    const w = o.w ?? Math.max(1.7, text.length * 0.27), h = o.h ?? 0.62, y = o.y ?? 2.5;
    const p = this.plate(text, { size: 0.46, ...o, w, h }); p.position.y = y;
    return grp(p, cyl(0.045, 0.045, y, C.dark, -w * 0.38, 0, -0.02), cyl(0.045, 0.045, y, C.dark, w * 0.38, 0, -0.02));
  }

  // Foglio "deliverable": sempre rivolto verso chi guarda
  doc(title, color = C.blue) {
    const tex = this.own(canvas(256, 330, (x, w, h) => {
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 16); x.fill();
      x.fillStyle = color; x.beginPath(); x.roundRect(4, 4, w - 8, 44, [16, 16, 0, 0]); x.fill();
      x.fillStyle = '#1b2228'; let s = 40, l; do { x.font = `700 ${s}px "Barlow Condensed", sans-serif`; l = wrap(x, title, w - 40); s -= 2; } while ((l.length > 4 || l.some(t => x.measureText(t).width > w - 36)) && s > 18);
      s += 2; l.forEach((t, i) => x.fillText(t, 20, 92 + i * s * 1.04));
      x.fillStyle = '#c9d0d3'; for (let y = 100 + l.length * s * 1.04, i = 0; y < h - 26; y += 22, i++) x.fillRect(20, y, [200, 170, 190, 120][i % 4], 8);
    }));
    const s = new THREE.Sprite(this.own(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false })));
    s.scale.set(1.18, 1.52, 1); return s;
  }

  person({ shirt = C.blue, pants = C.dark, pose = 'stand', hat, hood, skin, hair, seed = Math.random() * 10 } = {}) {
    const i = Math.floor(seed * 7.3), sk = skin || SKIN[i % 5];
    const legL = grp(cap(0.1, 0.32, pants, 0, -0.52, 0)), legR = grp(cap(0.1, 0.32, pants, 0, -0.52, 0));
    legL.position.set(-0.12, 0.54, 0); legR.position.set(0.12, 0.54, 0);
    const arm = () => { const a = grp(cap(0.075, 0.34, shirt, 0, -0.47, 0), sph(0.085, sk, 0, -0.5, 0)); return a; };
    const aL = arm(), aR = arm(); aL.position.set(-0.3, 1.03, 0); aR.position.set(0.3, 1.03, 0);
    const head = grp(sph(0.25, sk, 0, 0.2, 0));
    if (hood) { head.add(sph(0.29, hood, 0, 0.22, -0.06)); head.add(sph(0.2, '#14181b', 0, 0.2, 0.1)); }
    else {
      const h = mesh(G('hair', () => new THREE.SphereGeometry(0.268, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)), hair || HAIR[i % 5], 0, 0.215, -0.025); h.rotation.x = -0.28; head.add(h);
      head.add(sph(0.026, '#1b2228', -0.085, 0.2, 0.235), sph(0.026, '#1b2228', 0.085, 0.2, 0.235));
      if (hat) { const d = mesh(G('hat', () => new THREE.SphereGeometry(0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), hat, 0, 0.24, 0); head.add(d, cyl(0.34, 0.34, 0.04, hat, 0, 0.23, 0.03)); }
    }
    head.position.y = 1.18;
    const body = grp(cap(0.215, 0.32, shirt, 0, 0.45, 0), head, aL, aR), g = grp(legL, legR, body);
    g.userData.pose = pose; g.userData.busy = 1;
    aL.rotation.z = -0.1; aR.rotation.z = 0.1;
    this.tick(t => {
      const s = t + seed, p = g.userData.pose;
      body.position.y = Math.sin(s * 2.1) * 0.012; head.rotation.y = Math.sin(s * 0.7) * 0.25; head.rotation.x = 0;
      if (p === 'type') { aL.rotation.x = -1.15 + Math.sin(s * 13) * 0.11; aR.rotation.x = -1.15 + Math.cos(s * 11.5) * 0.11; head.rotation.y *= 0.4; head.rotation.x = 0.12; }
      else if (p === 'point') { aR.rotation.x = -1.9 + Math.sin(s * 2.2) * 0.2; aL.rotation.x = -0.1; }
      else if (p === 'walk') { const w = Math.sin(s * 7) * 0.6; legL.rotation.x = w; legR.rotation.x = -w; aL.rotation.x = -w; aR.rotation.x = w; body.position.y = Math.abs(Math.cos(s * 7)) * 0.04; }
      else if (p === 'cheer') { aL.rotation.x = aR.rotation.x = -2.8 + Math.sin(s * 8) * 0.2; body.position.y = Math.abs(Math.sin(s * 5)) * 0.1; }
      else if (p === 'talk') { aL.rotation.x = -0.6 + Math.sin(s * 3) * 0.3; aR.rotation.x = -0.6 + Math.cos(s * 2.4) * 0.35; }
      else { aL.rotation.x = Math.sin(s * 1.3) * 0.06; aR.rotation.x = -Math.sin(s * 1.3) * 0.06; }
      if (p !== 'walk') legL.rotation.x = legR.rotation.x = 0;
    });
    return g;
  }

  screenMesh(kind, w, h) {
    let tex = screen(kind);
    if (kind === 'code' || kind === 'log') { tex = this.own(tex.clone()); tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true; const v = 0.05 + Math.random() * 0.06; this.tick((t, dt) => (tex.offset.y -= v * dt)); }
    const m = this.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    const o = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w, h)), m);
    o.userData.set = k => { m.map = screen(k); };
    return o;
  }
  monitor(kind = 'code', w = 0.9, h = 0.56) {
    const s = this.screenMesh(kind, w - 0.08, h - 0.08); s.position.set(0, 0.2 + h / 2, 0.036);
    const g = grp(box(w, h, 0.06, C.ink, 0, 0.2, 0, 0.03), box(0.1, 0.22, 0.05, C.steel, 0, 0, -0.03), box(0.4, 0.03, 0.24, C.steel), s);
    g.userData.set = s.userData.set; return g;
  }
  // Scrivania: la persona guarda verso +z, lo schermo guarda la persona.
  desk({ screen: s = 'code', shirt, person = true, color = C.white, ...p } = {}) {
    const m = this.monitor(s); at(m, 0, 0.78, 0.2, Math.PI);
    const g = grp(box(1.7, 0.08, 0.85, color, 0, 0.7, 0), box(0.08, 0.7, 0.75, C.steel, -0.74), box(0.08, 0.7, 0.75, C.steel, 0.74), box(0.55, 0.03, 0.18, C.dark, 0, 0.78, -0.2), m);
    if (person) { const q = this.person({ shirt, pose: 'type', ...p }); at(q, 0, 0, -0.72); g.add(q); }
    // Lo schermo è mostrato anche a chi guarda dal davanti
    const back = this.screenMesh(s, 0.82, 0.48); back.position.set(0, 0.78 + 0.2 + 0.28, 0.2 + 0.036); g.add(back);
    g.userData.set = k => { m.userData.set(k); back.userData.set(k); };
    return g;
  }
  bigScreen(kind, w = 2.6, h = 1.5, y = 0.9) {
    const s = this.screenMesh(kind, w - 0.14, h - 0.14); s.position.set(0, y + h / 2, 0.056);
    const g = grp(box(w, h, 0.1, C.ink, 0, y, 0, 0.05), s, cyl(0.05, 0.05, y, C.steel, -w * 0.3), cyl(0.05, 0.05, y, C.steel, w * 0.3)); g.userData.set = s.userData.set; return g;
  }
  board(lines, { w = 2.6, h = 1.6, y = 0.7, color = C.blue } = {}) {
    const tex = this.own(canvas(w * 128, h * 128, (x, W, H) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = color; x.fillRect(0, 0, W, 10); x.fillStyle = '#1b2228';
      const s = Math.min(40, (H - 40) / lines.length * 0.82); x.font = `600 ${s}px "Barlow Condensed", sans-serif`;
      lines.forEach((l, i) => { const Y = 34 + s * 0.8 + i * (H - 40) / lines.length; x.fillStyle = [C.red, C.yellow, C.green, C.blue, C.violet, C.orange][i % 6]; x.beginPath(); x.arc(34, Y - s * 0.3, s * 0.24, 0, 7); x.fill(); x.fillStyle = '#1b2228'; x.fillText(l, 62, Y, W - 74); });
    }));
    const f = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w, h)), this.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }))); f.position.set(0, y + h / 2, 0.046);
    return grp(box(w + 0.12, h + 0.12, 0.08, C.steel, 0, y - 0.06, 0, 0.03), f, cyl(0.04, 0.04, y, C.steel, -w * 0.38), cyl(0.04, 0.04, y, C.steel, w * 0.38));
  }
  rack({ color = C.dark, led = C.green, h = 1.9 } = {}) {
    const g = grp(box(0.8, h, 0.8, color)), ls = [];
    for (let y = 0.25; y < h - 0.2; y += 0.28) { g.add(box(0.64, 0.18, 0.04, '#4b5760', 0, y, 0.4, 0.02)); const m = this.own(new THREE.MeshStandardMaterial({ color: led, emissive: led, emissiveIntensity: 1 })); ls.push(m); const o = mesh(G('led', () => new THREE.SphereGeometry(0.035, 8, 6)), m, 0.22, y + 0.09, 0.43); o.castShadow = false; g.add(o); }
    const off = Math.random() * 9;
    this.tick(t => ls.forEach((m, i) => (m.emissiveIntensity = Math.sin(t * (3 + i) + off + i * 2) > -0.3 ? 1.3 : 0.1)));
    g.userData.led = c => ls.forEach(m => { m.color.set(c); m.emissive.set(c); });
    return g;
  }
  // Segnale ferroviario = security gate
  signal(start = 'red', h = 2.5) {
    const L = {}, g = grp(cyl(0.24, 0.3, 0.14, C.mid), cyl(0.065, 0.075, h, C.white), box(0.56, 1.42, 0.2, C.ink, 0, h - 0.1, 0.02, 0.2));
    [['green', 0], ['yellow', 1], ['red', 2]].forEach(([c, i]) => {
      const m = this.own(new THREE.MeshStandardMaterial({ color: C[c], emissive: C[c], emissiveIntensity: 0 })); L[c] = m;
      const y = h + 0.18 + i * 0.42;
      const o = mesh(G('lamp', () => new THREE.SphereGeometry(0.15, 18, 12)), m, 0, y, 0.12); o.scale.z = 0.5; g.add(o);
      const o2 = o.clone(); o2.position.z = -0.08; g.add(o2);
      g.add(at(tor(0.17, 0.025, C.ink), 0, y, 0.14));
    });
    g.userData.set = (c, pulse) => {
      for (const k in L) { L[k].color.set(k === c ? C[k] : '#2b3137'); L[k].emissiveIntensity = k === c ? 1.5 : 0; }
      if (pulse) this.tw(gsap.fromTo(g.scale, { x: 1.3, y: 1.18, z: 1.3 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'elastic.out(1,.4)' }));
    };
    g.userData.set(start); return g;
  }
  // Portale di scansione: attraversa il binario
  scanner(name, color = C.teal, w = 2.5) {
    const beam = mesh(G('beam' + w, () => new THREE.PlaneGeometry(w - 0.4, 0.09)), this.own(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: 2, toneMapped: false })), 0, 1, 0); beam.castShadow = false;
    const veil = mesh(G('veil' + w, () => new THREE.PlaneGeometry(w - 0.4, 2.1)), this.own(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.14, side: 2, depthWrite: false })), 0, 1.08, 0); veil.castShadow = veil.receiveShadow = false;
    const p = this.plate(name, { w: w * 0.8, h: 0.5, bg: color, fg: '#fff', size: 0.42 }); p.position.set(0, 2.6, 0);
    const g = grp(box(0.26, 2.3, 0.5, C.white, -w / 2 + 0.1), box(0.26, 2.3, 0.5, C.white, w / 2 - 0.1), box(w + 0.1, 0.26, 0.55, C.white, 0, 2.15), p, beam, veil);
    const off = Math.random() * 6; this.tick(t => (beam.position.y = 1.1 + Math.sin(t * 2.6 + off) * 0.9));
    return g;
  }
  shield(color = C.green, s = 1, mark = true) {
    const sh = G('shieldS', () => { const p = new THREE.Shape(); p.moveTo(0, 0.62); p.quadraticCurveTo(0.26, 0.5, 0.5, 0.46); p.quadraticCurveTo(0.54, -0.3, 0, -0.66); p.quadraticCurveTo(-0.54, -0.3, -0.5, 0.46); p.quadraticCurveTo(-0.26, 0.5, 0, 0.62); return new THREE.ExtrudeGeometry(p, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }); });
    const g = grp(mesh(sh, color, 0, 0, -0.06));
    if (mark) { const a = box(0.1, 0.24, 0.05, C.white, 0, 0, 0, 0.03); a.position.set(-0.15, -0.06, 0.13); a.rotation.z = 0.8; const b = box(0.1, 0.48, 0.05, C.white, 0, 0, 0, 0.03); b.position.set(0.08, 0.03, 0.13); b.rotation.z = -0.65; g.add(a, b); }
    g.scale.setScalar(s); return g;
  }
  lock(color = C.gold, s = 1) { const a = tor(0.2, 0.055, C.steel, 0, 0.42, 0, Math.PI); const g = grp(box(0.6, 0.48, 0.26, color, 0, -0.06, 0, 0.09), a, cyl(0.055, 0.055, 0.02, C.ink, 0, 0, 0)); g.children[2].rotation.x = Math.PI / 2; g.children[2].position.set(0, 0.2, 0.13); g.scale.setScalar(s); return g; }
  key(color = C.gold, s = 1) { const g = grp(tor(0.18, 0.06, color), box(0.6, 0.09, 0.08, color, 0.45, -0.045, 0, 0.02), box(0.08, 0.2, 0.08, color, 0.6, -0.2, 0, 0.02), box(0.08, 0.16, 0.08, color, 0.72, -0.17, 0, 0.02)); g.scale.setScalar(s); return g; }
  bug(color = C.red, s = 1) {
    const b = sph(0.26, color, 0, 0.2, 0); b.scale.set(0.85, 0.7, 1.15); const g = grp(b, sph(0.14, C.ink, 0, 0.2, 0.32)); const legs = [];
    for (const x of [-1, 1]) for (const z of [-0.16, 0, 0.16]) { const l = cap(0.022, 0.24, C.ink, 0, 0, 0); l.rotation.z = x * 1.1; l.position.set(x * 0.25, 0.12, z); g.add(l); legs.push([l, x, z]); }
    this.tick(t => legs.forEach(([l, x, z]) => (l.rotation.x = Math.sin(t * 14 + z * 20 + x) * 0.35)));
    g.scale.setScalar(s); return g;
  }
  crate(color = C.wood, s = 0.7) { return grp(box(s, s, s, color, 0, 0, 0, 0.05), box(s * 1.03, s * 0.16, s * 1.03, C.white, 0, s * 0.42, 0, 0.02)); }
  db(color = C.teal, s = 1) { const g = grp(); for (let i = 0; i < 3; i++) g.add(cyl(0.45, 0.45, 0.32, color, 0, i * 0.38, 0), cyl(0.46, 0.46, 0.05, C.white, 0, i * 0.38 + 0.32, 0)); g.scale.setScalar(s); return g; }
  cloud(color = C.white, s = 1) { const g = grp(sph(0.5, color, 0, 0.1, 0), sph(0.38, color, 0.5, 0, 0.05), sph(0.36, color, -0.5, 0, 0), sph(0.33, color, 0.18, 0.3, -0.1)); g.scale.setScalar(s); this.tick(t => (g.children[0].position.y = 0.1 + Math.sin(t) * 0.03)); return g; }
  tree(s = 1) { const g = grp(cyl(0.08, 0.12, 0.6, C.wood), sph(0.5, C.leaf, 0, 1, 0), sph(0.36, C.grass, 0.18, 1.4, 0.1)); g.scale.setScalar(s); return g; }
  building({ w = 2.4, h = 3, d = 2, color = C.white, roof = C.steel, win = '#7fb4c9', name } = {}) {
    const g = grp(box(w, h, d, color, 0, 0, 0, 0.08), box(w + 0.14, 0.14, d + 0.14, roof, 0, h, 0, 0.05), box(0.5, 0.75, 0.06, C.dark, 0, 0, d / 2, 0.02));
    const n = Math.max(2, Math.floor(w / 0.75)), geoW = G('win', () => new THREE.BoxGeometry(0.4, 0.42, 0.05)), pts = [];
    for (let y = 1.05; y < h - 0.4; y += 0.72) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); pts.push([x, y, d / 2], [x, y, -d / 2]); }
    const im = new THREE.InstancedMesh(geoW, mat(win, { roughness: 0.2 }), pts.length), M = new THREE.Matrix4(); pts.forEach((p, i) => im.setMatrixAt(i, M.makeTranslation(p[0], p[1] + 0.2, p[2]))); g.add(im); this.own(im);
    if (name) g.add(at(this.plate(name, { w: w * 0.92, h: 0.44, bg: C.ink, fg: '#fff', size: 0.34 }), 0, h + 0.42, d / 2 - 0.15));
    return g;
  }
  factory({ color = C.white, roof = C.teal } = {}) {
    const g = grp(box(3, 1.4, 2, color)); for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(0, 0.7); const m = mesh(G('saw', () => new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false })), roof, -1.5 + i, 1.4, -1); g.add(m); }
    g.add(cyl(0.18, 0.22, 2.6, C.orange, 1.1, 0, -0.6), box(0.7, 0.9, 0.06, C.dark, -0.7, 0, 1)); return g;
  }
  cabinet(color = C.steel, name) { const g = grp(box(1.1, 1.5, 0.7, color), box(0.48, 1.3, 0.04, '#aab3b8', -0.26, 0.1, 0.35, 0.02), box(0.48, 1.3, 0.04, '#aab3b8', 0.26, 0.1, 0.35, 0.02), box(1.2, 0.1, 0.8, C.dark, 0, 1.5, 0)); if (name) g.add(at(this.plate(name, { w: 1, h: 0.4, bg: C.ink, fg: '#fff', size: 0.32 }), 0, 1.86, 0)); return g; }
  antenna(h = 4) { const g = grp(cyl(0.05, 0.14, h, C.steel), box(0.14, 0.7, 0.1, C.white, 0.2, h - 0.8, 0.1), box(0.14, 0.7, 0.1, C.white, -0.2, h - 0.8, 0.1)); const w = [0, 1, 2].map(i => { const r = tor(0.5, 0.025, this.own(new THREE.MeshBasicMaterial({ color: C.white, transparent: true })), 0, h - 0.3, 0); r.rotation.x = Math.PI / 2; r.castShadow = false; g.add(r); return r; }); this.tick(t => w.forEach((r, i) => { const p = (t * 0.45 + i / 3) % 1; r.scale.setScalar(0.4 + p * 3); r.material.opacity = (1 - p) * 0.7; })); return g; }
  switchbox(color = C.blue) { const g = grp(box(1.3, 0.3, 0.7, color)); for (let i = 0; i < 6; i++) g.add(box(0.12, 0.1, 0.04, C.ink, -0.5 + i * 0.2, 0.09, 0.35, 0.01)); return g; }
  firewall(w = 1.6, h = 1.1) { const g = grp(), im = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const bw = w / 4; g.add(box(bw - 0.04, h / 4 - 0.04, 0.3, r % 2 ? '#d9583b' : '#c84a30', -w / 2 + bw / 2 + i * bw + (r % 2 ? bw / 4 : -bw / 4), r * h / 4, 0, 0.02)); } return g; }
  magnifier(s = 1) { const h = cyl(0.06, 0.07, 0.7, C.wood, 0, 0, 0); h.rotation.z = -0.8; h.position.set(0.55, -0.5, 0); const l = cyl(0.36, 0.36, 0.04, glass(C.glass, 0.4), 0, 0, 0); l.rotation.x = Math.PI / 2; l.position.set(0, 0, 0); const g = grp(tor(0.4, 0.06, C.ink), l, h); g.scale.setScalar(s); return g; }
  bell(color = C.red) { const l = this.own(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1 })), d = mesh(G('bell', () => new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), l, 0, 0.1, 0); const g = grp(cyl(0.34, 0.36, 0.1, C.ink), d); this.tick(t => (l.emissiveIntensity = 0.5 + Math.abs(Math.sin(t * 5)) * 1.6)); return g; }
  clock(s = 1) { const a = box(0.05, 0.42, 0.03, C.ink), b = box(0.035, 0.6, 0.03, C.red); const pa = grp(a), pb = grp(b); pa.position.z = 0.08; pb.position.z = 0.1; const f = cyl(0.8, 0.8, 0.12, C.white, 0, 0, 0); f.rotation.x = Math.PI / 2; f.position.set(0, 0, 0); const g = grp(f, tor(0.8, 0.07, C.ink), pa, pb); for (let i = 0; i < 12; i++) { const m = sph(0.035, C.ink, Math.sin(i * Math.PI / 6) * 0.64, Math.cos(i * Math.PI / 6) * 0.64, 0.07); g.add(m); } this.tick(t => { pb.rotation.z = -t * 1.6; pa.rotation.z = -t * 0.13; }); g.scale.setScalar(s); return g; }
  star(color = C.gold, r = 0.3) { const g = G('star', () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? 0.42 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); }); const m = mesh(g, color, 0, 0, 0); m.scale.setScalar(r); return m; }
  table(color = C.white, r = 1) { return grp(cyl(r, r, 0.08, color, 0, 0.7), cyl(0.09, 0.09, 0.7, C.steel), cyl(r * 0.45, r * 0.5, 0.05, C.steel)); }
  slab(w, d, color, h = 0.28, r = 0.14) { return box(w, h, d, color, 0, 0, 0, r); }

  // Binario lungo una curva
  track(curve, closed, { gauge = 0.95, y = 0.12, bed = '#cfc6b4' } = {}) {
    const len = curve.getLength(), n = Math.round(len / 0.55), g = grp(), P = new THREE.Vector3(), T = new THREE.Vector3(), L = [[], []], pos = [], idx = [];
    const im = this.own(new THREE.InstancedMesh(G('sleeper', () => new THREE.BoxGeometry(1.6, 0.09, 0.22)), mat('#7a5c43'), n + 1)), M = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= n; i++) {
      const u = i / n; curve.getPointAt(u, P); curve.getTangentAt(u, T); const nx = -T.z, nz = T.x;
      M.makeRotationY(Math.atan2(T.x, T.z)); M.setPosition(P.x, y + 0.03, P.z); im.setMatrixAt(i, M);
      L[0].push(new THREE.Vector3(P.x + nx * gauge / 2, y + 0.13, P.z + nz * gauge / 2)); L[1].push(new THREE.Vector3(P.x - nx * gauge / 2, y + 0.13, P.z - nz * gauge / 2));
      pos.push(P.x + nx * 1.05, 0.045, P.z + nz * 1.05, P.x - nx * 1.05, 0.045, P.z - nz * 1.05);
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    im.receiveShadow = true; g.add(im);
    const bg = this.own(new THREE.BufferGeometry()); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    const bm = new THREE.Mesh(bg, mat(bed, { side: 2, roughness: 0.95 })); bm.receiveShadow = true; g.add(bm);
    for (const l of L) { if (closed) l.pop(); const c = new THREE.CatmullRomCurve3(l, closed); const m = mesh(this.own(new THREE.TubeGeometry(c, n * 2, 0.05, 5, closed)), mat('#9aa4aa', { metalness: 0.5, roughness: 0.35 }), 0, 0, 0); g.add(m); }
    g.userData.noPop = false; return g;
  }
  road(curve, color = C.white, w = 1.1) {
    const n = 90, pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, P); curve.getTangentAt(i / n, T); pos.push(P.x - T.z * w / 2, 0.05, P.z + T.x * w / 2, P.x + T.z * w / 2, 0.05, P.z - T.x * w / 2); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = this.own(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, this.own(new THREE.MeshStandardMaterial({ color, side: 2, transparent: true, opacity: 0.55, roughness: 0.9 }))); m.receiveShadow = true;
    const dots = [], o = grp(m); for (let i = 0; i < 26; i++) { const d = cyl(0.11, 0.11, 0.04, C.white, 0, 0.06, 0); d.castShadow = false; dots.push(d); o.add(d); }
    this.tick(t => dots.forEach((d, i) => { curve.getPointAt((i / 26 + t * 0.012) % 1, P); d.position.x = P.x; d.position.z = P.z; }));
    return o;
  }
  loco(color = C.red) {
    const g = grp(box(1.05, 0.22, 2, C.ink, 0, 0.3), box(0.95, 0.75, 1.15, color, 0, 0.5, 0.35, 0.16), box(1, 1.15, 0.75, color, 0, 0.5, -0.55, 0.12), box(0.86, 0.4, 0.04, C.glass, 0, 1.08, -0.16, 0.02), box(1.08, 0.12, 0.86, C.white, 0, 1.62, -0.55), box(0.97, 0.12, 1.17, C.white, 0, 0.72, 0.35, 0.03), sph(0.09, mat('#fff6cf', { emissive: '#ffe28a', emissiveIntensity: 1.4 }), -0.28, 0.62, 0.95), sph(0.09, mat('#fff6cf', { emissive: '#ffe28a', emissiveIntensity: 1.4 }), 0.28, 0.62, 0.95));
    for (const z of [-0.6, 0.1, 0.65]) for (const x of [-0.47, 0.47]) { const w = cyl(0.2, 0.2, 0.1, C.steel, 0, 0, 0); w.rotation.z = Math.PI / 2; w.position.set(x, 0.24, z); g.add(w); } return g;
  }
  wagon(color = C.white) {
    const g = grp(box(1.05, 0.2, 1.8, C.ink, 0, 0.32), box(1.1, 0.42, 0.08, color, 0, 0.5, 0.86), box(1.1, 0.42, 0.08, color, 0, 0.5, -0.86), box(0.08, 0.42, 1.76, color, 0.52, 0.5, 0), box(0.08, 0.42, 1.76, color, -0.52, 0.5, 0));
    for (const z of [-0.55, 0.55]) for (const x of [-0.47, 0.47]) { const w = cyl(0.2, 0.2, 0.1, C.steel, 0, 0, 0); w.rotation.z = Math.PI / 2; w.position.set(x, 0.24, z); g.add(w); } return g;
  }
  coach(color = C.red, stripe = C.white) {
    const g = grp(box(1.1, 1.15, 2.9, color, 0, 0.32, 0, 0.2), box(1.13, 0.34, 2.5, '#22303a', 0, 0.85, 0, 0.04), box(1.12, 0.1, 2.88, stripe, 0, 0.62, 0, 0.02), box(0.9, 0.08, 2.6, C.steel, 0, 1.45, 0));
    for (const z of [-0.95, 0.95]) for (const x of [-0.47, 0.47]) { const w = cyl(0.2, 0.2, 0.1, C.steel, 0, 0, 0); w.rotation.z = Math.PI / 2; w.position.set(x, 0.24, z); g.add(w); } return g;
  }
  // Convoglio: posizione s = ascissa curvilinea della testa
  train(curve, cars, { closed = false, y = 0.12, gap = 2.15 } = {}) {
    const len = curve.getLength(), g = grp(...cars), P = new THREE.Vector3(), T = new THREE.Vector3(), st = { u: 0 };
    const put = () => cars.forEach((c, i) => { let u = st.u - i * gap / len; u = closed ? ((u % 1) + 1) % 1 : Math.min(1, Math.max(0, u)); curve.getPointAt(u, P); curve.getTangentAt(u, T); c.position.set(P.x, y, P.z); c.rotation.y = Math.atan2(T.x, T.z); });
    put(); g.userData = { st, put, set: u => { st.u = u; put(); } }; return g;
  }
  // Pacchetti che scorrono su una polilinea (condotti, flussi di dati)
  flow(points, { color = C.white, n = 5, speed = 0.18, size = 0.12, pipe, pipeR = 0.16, both, shape } = {}) {
    const pts = points.map(p => new THREE.Vector3(...p)), path = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
    const g = grp(), P = new THREE.Vector3(), m = this.own(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 })), ps = [];
    if (pipe) for (let i = 1; i < pts.length; i++) { const d = pts[i].clone().sub(pts[i - 1]), l = d.length(), q = new THREE.Mesh(this.own(new THREE.CylinderGeometry(pipeR, pipeR, l, 14)), glass(pipe, 0.38)); q.position.copy(pts[i - 1]).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(q, sph(pipeR * 1.25, pipe, pts[i].x, pts[i].y, pts[i].z)); }
    for (let i = 0; i < n; i++) { const s = shape ? shape() : mesh(G('pk' + size, () => new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5)), m, 0, 0, 0); s.castShadow = false; ps.push(s); g.add(s); }
    const st = { on: true, stop: 1, speed };
    this.tick(t => ps.forEach((p, i) => { p.visible = st.on; if (!st.on) return; let u = ((i / n + t * st.speed) % 1 + 1) % 1; if (both && i % 2) u = 1 - u; path.getPointAt(u * st.stop, P); p.position.copy(P); }));
    g.userData = { st, color: c => { m.color.set(c); m.emissive.set(c); }, path }; return g;
  }
  // Esplosione di coriandoli (gate superato, obiettivo raggiunto)
  burst(parent, x, y, z, color = C.green, n = 14) {
    for (let i = 0; i < n; i++) { const p = box(0.12, 0.12, 0.12, i % 3 ? color : C.white, 0, 0, 0, 0.02); p.position.set(x, y, z); p.castShadow = false; parent.add(p); const a = i / n * 6.28, r = 0.8 + Math.random() * 1.2; this.tw(gsap.to(p.position, { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, y: y + 0.5 + Math.random() * 1.4, duration: 0.6, ease: 'power2.out' })); this.tw(gsap.to(p.scale, { x: 0.001, y: 0.001, z: 0.001, delay: 0.45, duration: 0.5, onComplete: () => p.removeFromParent() })); }
  }
  hot(obj, click, extra = {}) { obj.userData.hot = { click, ...extra }; return obj; }
}
export { THREE, gsap };
