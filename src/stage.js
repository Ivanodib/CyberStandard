// Palcoscenico 3D condiviso: un solo renderer, una scena alla volta.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOV = 26;
const rad = THREE.MathUtils.degToRad;

export class Stage {
  constructor(host) {
    this.host = host;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.maxRatio = Math.min(devicePixelRatio || 1, 2);
    this.ratio = this.maxRatio;
    host.append(this.renderer.domElement);
    this.renderer.domElement.setAttribute('aria-hidden', 'true');

    this.css = new CSS2DRenderer();
    this.css.domElement.className = 'labels';
    host.append(this.css.domElement);

    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#b9b4a8', 0.7));
    this.sun = new THREE.DirectionalLight('#fff3df', 2.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.sun.shadow.radius = 5;
    this.scene.add(this.sun, this.sun.target);

    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.24 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minPolarAngle: rad(12), maxPolarAngle: rad(84), rotateSpeed: 0.6, zoomSpeed: 0.7 });

    this.view = { t: [0, 0, 0], r: 12, az: 0, el: 35 };
    this.current = null;
    this.hovered = null;
    this.ray = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.timer = performance.now();
    this.time = 0;
    this.slow = 0;
    this.token = 0;

    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.bindPointer();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h);
    this.css.setSize(w, h);
    this.camera.aspect = w / h;
    if (this.inset) this.camera.setViewOffset(w, h, 0, this.inset / 2, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    if (this.current) this.place(this.view);
  }

  // Spazio coperto dalla barra dei passi: la scena si sposta un po' in alto.
  setInset(px) { if (px === this.inset) return; this.inset = px; const w = this.host.clientWidth, h = this.host.clientHeight; if (px) this.camera.setViewOffset(w, h, 0, px / 2, w, h); else this.camera.clearViewOffset(); }

  // Una vista è descritta da bersaglio, raggio da inquadrare, azimut ed elevazione: funziona a ogni formato.
  camPos(v) {
    const half = rad(FOV / 2), hh = Math.atan(Math.tan(half) * this.camera.aspect);
    const d = Math.max(v.r * 0.72 / Math.sin(half), v.r / Math.sin(hh)) * (v.zoom || 1);
    const a = rad(v.az || 0), e = rad(v.el ?? 35);
    return new THREE.Vector3(v.t[0] + d * Math.sin(a) * Math.cos(e), v.t[1] + d * Math.sin(e), v.t[2] + d * Math.cos(a) * Math.cos(e));
  }

  place(v) {
    gsap.killTweensOf([this.camera.position, this.controls.target]);
    this.view = v;
    this.camera.position.copy(this.camPos(v));
    this.controls.target.set(...v.t);
    this.limits(v);
  }

  limits(v) {
    const d = this.camPos(v).distanceTo(new THREE.Vector3(...v.t));
    this.controls.minDistance = d * 0.35;
    this.controls.maxDistance = d * 1.7;
    this.sun.position.set(v.t[0] - 16, 34, v.t[2] + 18);
    this.sun.target.position.set(...v.t);
    const s = Math.min(Math.max(v.r * 1.7, 12), 42), c = this.sun.shadow.camera;
    if (c.right !== s) { Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 110 }); c.updateProjectionMatrix(); }
  }

  flyTo(v, dur = 1.6) {
    if (REDUCED) return this.place(v);
    this.view = v;
    this.controls.minDistance = 0; this.controls.maxDistance = Infinity;
    const p = this.camPos(v);
    gsap.killTweensOf([this.camera.position, this.controls.target]);
    gsap.to(this.controls.target, { x: v.t[0], y: v.t[1], z: v.t[2], duration: dur, ease: 'power3.inOut' });
    gsap.to(this.camera.position, { x: p.x, y: p.y, z: p.z, duration: dur, ease: 'power3.inOut', onComplete: () => this.limits(v) });
    this.sun.target.position.set(...v.t);
    this.sun.position.set(v.t[0] - 16, 34, v.t[2] + 18);
  }

  // Cambia scena: la vecchia si ritira, la nuova "spunta" pezzo per pezzo.
  async show(make) {
    const token = ++this.token, old = this.current;
    this.hover(null);
    this.css.domElement.classList.add('off');
    if (old) {
      this.current = null;
      if (!REDUCED) await gsap.to(old.root.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.32, ease: 'power2.in' });
      this.scene.remove(old.root);
      old.root.traverse(o => o.isCSS2DObject && o.element.remove());
      old.kit.dispose();
    }
    if (token !== this.token) return null;
    const api = make();
    this.current = api;
    this.scene.add(api.root);
    const v = api.view;
    if (REDUCED) this.place(v);
    else {
      this.place({ ...v, az: (v.az || 0) - 38, el: Math.min(70, (v.el ?? 35) + 18), zoom: 1.35 });
      this.flyTo(v, 1.9);
      api.root.children.filter(c => !c.isCSS2DObject && !c.userData.noPop).forEach((c, i) => {
        const s = c.scale.clone();
        c.scale.setScalar(0.001);
        gsap.to(c.scale, { x: s.x, y: s.y, z: s.z, duration: 0.75, delay: 0.15 + Math.min(i * 0.035, 0.9), ease: 'back.out(1.5)' });
      });
    }
    gsap.delayedCall(REDUCED ? 0 : 0.8, () => token === this.token && this.css.domElement.classList.remove('off'));
    return api;
  }

  bindPointer() {
    const el = this.renderer.domElement;
    let down = null;
    const pick = e => {
      if (!this.current) return null;
      const r = el.getBoundingClientRect();
      this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.mouse, this.camera);
      for (const hit of this.ray.intersectObject(this.current.root, true)) {
        let o = hit.object;
        while (o && !o.userData.hot) o = o.parent;
        if (o) return { ...o.userData.hot, obj: o, hit };
      }
      return null;
    };
    el.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    el.addEventListener('pointermove', e => { if (!e.buttons && e.pointerType === 'mouse') this.hover(pick(e), e); });
    el.addEventListener('pointerleave', () => this.hover(null));
    el.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const h = pick(e);
      if (h) h.click?.(h.hit);
    });
  }

  hover(h, e) {
    const el = this.renderer.domElement;
    if (h?.move) h.move(h.hit, e);
    const obj = h?.obj || null;
    if (obj === this.hovered) return;
    if (this.hovered) { this.hoverOut?.(); const o = this.hovered; if (!o.userData.hot.still) gsap.to(o.position, { y: o.userData.hy, duration: 0.3 }); }
    this.hovered = obj;
    this.hoverOut = h?.out;
    el.style.cursor = obj ? 'pointer' : 'grab';
    if (obj && !obj.userData.hot.still) { obj.userData.hy ??= obj.position.y; gsap.to(obj.position, { y: obj.userData.hy + 0.35, duration: 0.35, ease: 'back.out(2)' }); }
  }

  frame() {
    const now = performance.now(), raw = (now - this.timer) / 1000;
    this.timer = now;
    if (document.hidden) return;
    const dt = Math.min(raw, 0.05);
    this.time += REDUCED ? 0 : dt;
    if (this.current) for (const f of this.current.kit.ticks) f(this.time, dt);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.css.render(this.scene, this.camera);
    // Qualità adattiva: se il dispositivo fatica, cala la risoluzione interna.
    if (raw > 0.034 && raw < 0.5) this.slow++; else this.slow = Math.max(0, this.slow - 0.5);
    if (this.slow > 50 && this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.5); this.slow = 0; this.renderer.setPixelRatio(this.ratio); }
  }
}

export { CSS2DObject };
