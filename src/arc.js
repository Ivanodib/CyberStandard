// Motore "linea ferroviaria": stazioni lungo un anello o un arco, un convoglio che le attraversa,
// deliverable che si accumulano e segnali che fanno da security gate.
import { THREE, gsap, box, at, grp, C } from './kit.js';

const D = Math.PI / 180;
class ArcCurve extends THREE.Curve {
  constructor(R, a0, a1) { super(); Object.assign(this, { R, a0, a1 }); }
  getPoint(t, o = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return o.set(Math.cos(a) * this.R, 0, Math.sin(a) * this.R); }
}

export function arcScene(cfg) {
  return (k, ui) => {
    const { stations, steps, closed = false, path = 'rail', slab = '#ffffff', accent = C.blue } = cfg;
    const N = stations.length, root = grp();
    const span = closed ? Math.PI * 2 : Math.min(205, 58 * (N - 1)) * D;
    const Rs = Math.max(closed ? 11 : 9.5, N * (closed ? 9.7 : 8.6) / (closed ? span : span * N / (N - 1 || 1)));
    const R = Rs - 3.5, first = closed ? -150 * D : -90 * D - span / 2;
    const ang = i => first + (closed ? i * span / N : N > 1 ? i * span / (N - 1) : 0);
    const ext = closed ? 0 : 7 / R, a0 = closed ? first - 0.3 : first - ext, a1 = closed ? a0 + Math.PI * 2 : first + span + ext;
    const curve = new ArcCurve(R, a0, a1), len = curve.getLength();
    const U = i => (ang(i) - a0) / (a1 - a0) + 1.1 / len;

    if (path === 'rail') root.add(k.track(curve, closed));
    else if (path === 'road') root.add(k.road(curve));

    const S = stations.map((s, i) => {
      const a = ang(i), th = Math.atan2(-Math.cos(a), -Math.sin(a));
      const g = at(grp(), Math.cos(a) * Rs, 0, Math.sin(a) * Rs, th);
      g.add(k.slab(s.w || 7, 4.4, s.color || slab));
      const props = at(grp(), 0, 0.28, 0); g.add(props);
      const sign = at(k.sign(s.name, { bg: accent, fg: '#fff', w: Math.max(2.6, s.name.length * 0.27) }), 0, 0, -1.95); props.add(sign);
      const refs = s.build?.(k, props) || {};
      const idx = steps.findIndex(x => x.st === i);
      k.hot(g, () => ui.step(idx));
      const lab = k.label(`<b>${idx + 1}</b>${s.label || s.name}`, 0, 4, 0, { cls: 'st', click: () => ui.step(idx) }); g.add(lab);
      root.add(g);
      const inward = th / D;
      return { g, props, refs, a, view: { t: [Math.cos(a) * (Rs - 0.9), 1.85, Math.sin(a) * (Rs - 0.9)], r: 5.35, az: inward + (s.az ?? 20), el: 21 } };
    });

    // Un segnale dopo ogni passo che ha un gate
    const signals = steps.map((s, j) => {
      if (!s.gate) return null;
      const next = closed ? (s.st + 1) : Math.min(s.st + 1, N - 1), a = s.st === N - 1 && !closed ? ang(s.st) + 4.4 / Rs : (ang(s.st) + ang(next)) / 2;
      const twin = steps.slice(0, j).findIndex(x => x.gate && x.st === s.st);
      if (twin >= 0) return { twin };
      const g = at(k.signal('red'), Math.cos(a) * (R + 1.5), 0, Math.sin(a) * (R + 1.5), Math.atan2(-Math.cos(a), -Math.sin(a)));
      g.add(at(k.plate(s.gateId || 'G' + (steps.slice(0, j + 1).filter(x => x.gate).length), { w: 0.62, h: 0.42, bg: C.ink, fg: '#fff', size: 0.36 }), 0, 1.6, 0.1));
      k.hot(g, () => ui.step(j)); root.add(g); return g;
    });
    const sig = j => { const g = signals[j]; return g?.twin !== undefined ? signals[g.twin] : g; };

    let train = null, cargo = [];
    if (path) {
      const cars = cfg.token ? [cfg.token(k)] : [k.loco(cfg.train || accent), k.wagon(C.white)];
      train = k.train(curve, cars, { closed, y: path === 'rail' ? 0.25 : 0.1 }); root.add(train);
      if (!cfg.token) for (let i = 0; i < 14; i++) { const b = box(0.78, 0.075, 0.62, [C.blue, C.yellow, C.green, C.orange, C.violet, C.teal][i % 6], 0, 0.54 + Math.floor(i / 2) * 0.085, i % 2 ? 0.37 : -0.37, 0.02); b.visible = false; cargo.push(b); cars[1].add(b); }
    }
    cfg.center?.(k, root, { R, Rs, ui });

    let tl = null, floats = [], idle = null, active = -1;
    const clear = () => { tl?.kill(); idle?.kill(); floats.forEach(f => f.removeFromParent()); floats = []; };
    const ctx = { float: o => floats.push(o), k, S, root, train, U, sig, R, Rs, curve, burst: (st, x = 0, y = 2.2, z = 0.6, c) => k.burst(S[st].props, x, y, z, c) };

    const api = {
      root, kit: k, S,
      view: cfg.view || (closed ? { t: [0, 0, 0.5], r: Rs + 4.4, az: 0, el: 44 } : { t: [0, 0.6, -Rs * 0.42], r: Rs + 3.2, az: 0, el: 36 }),
      steps: steps.map(s => ({ ...s, view: s.view || S[s.st].view })),
      overview() {
        clear(); S.forEach(s => s.g.position.y && gsap.to(s.g.position, { y: 0, duration: 0.4 }));
        steps.forEach((_, j) => signals[j]?.userData?.set('red')); active = -1;
        cargo.forEach((c, i) => (c.visible = i < 4));
        cfg.reset?.(ctx);
        if (train) { train.userData.set(U(0)); idle = k.tw(gsap.to(train.userData.st, { u: closed ? '+=1' : U(N - 1), duration: N * 4.5, ease: closed ? 'none' : 'sine.inOut', repeat: -1, yoyo: !closed, onUpdate: train.userData.put })); }
      },
      play(i) {
        clear(); cfg.reset?.(ctx);
        const s = steps[i], prev = steps[i - 1], st = S[s.st];
        S.forEach((x, j) => gsap.to(x.g.position, { y: j === s.st ? 0.22 : 0, duration: 0.5 })); active = s.st;
        steps.forEach((x, j) => { if (x.gate && signals[j]?.userData) signals[j].userData.set('red'); });
        steps.forEach((x, j) => { if (x.gate && j < i) sig(j).userData.set(x.fail ? 'red' : 'green'); });
        const n = steps.slice(0, i).reduce((q, x) => q + (x.docs?.length || 0), 0); cargo.forEach((c, j) => (c.visible = j < n));
        tl = k.tw(gsap.timeline());
        if (train) {
          let from = prev ? U(prev.st) : U(0) - 5 / len, to = U(s.st);
          if (closed && to < from - 1e-4 && !s.back) to += 1;
          train.userData.set(from);
          tl.to(train.userData.st, { u: to, duration: prev && prev.st === s.st ? 0.01 : 1.7, ease: 'power2.inOut', onUpdate: train.userData.put }, 0.2);
        } else tl.to({}, { duration: 0.7 });
        (s.docs || []).forEach((d, j, all) => {
          const f = k.doc(d, s.docColor || [C.blue, C.teal, C.violet, C.orange][j % 4]), x = (j - (all.length - 1) / 2) * 1.32, sc = f.scale.clone();
          f.position.set(0, 1.4, 0); f.scale.set(0.001, 0.001, 1); st.props.add(f); floats.push(f);
          tl.to(f.position, { x, y: 4.25 + (j % 2) * 0.12, z: 0.7, duration: 0.8, ease: 'back.out(1.4)' }, 1.5 + j * 0.28).to(f.scale, { x: sc.x, y: sc.y, duration: 0.8, ease: 'back.out(1.6)' }, '<');
        });
        s.fx?.(tl, { ...ctx, g: st.props, refs: st.refs, step: s });
        if (s.gate) tl.call(() => { const g = sig(i); g.userData.set(s.fail ? 'red' : 'yellow', true); }, null, '+=0.3').call(() => { const g = sig(i); if (s.fail) return; g.userData.set('green', true); k.burst(root, g.position.x, 3.4, g.position.z); }, null, '+=0.9');
      },
    };
    return api;
  };
}

// Arredi pronti per comporre le stazioni in poche righe
export const P = {
  team: (k, g, { x = 0, z = -0.5, n = 3, shirts = [C.blue, C.orange, C.teal], pose = 'talk', gap = 0.95, ry = 0 } = {}) => { const r = []; for (let i = 0; i < n; i++) { const p = k.person({ shirt: shirts[i % shirts.length], pose: i === 0 ? pose : i % 2 ? 'stand' : pose, seed: i * 1.7 + x + 5 }); at(p, x + (i - (n - 1) / 2) * gap, 0, z, ry + (i - (n - 1) / 2) * -0.35); g.add(p); r.push(p); } return r; },
  desks: (k, g, { x = 0, z = 0.2, n = 2, screen = 'code', shirt = C.blue, gap = 2 } = {}) => { const r = []; for (let i = 0; i < n; i++) { const d = at(k.desk({ screen, shirt: Array.isArray(shirt) ? shirt[i % shirt.length] : shirt, seed: i * 2.3 + x }), x + (i - (n - 1) / 2) * gap, 0, z); g.add(d); r.push(d); } return r; },
  meeting: (k, g, { x = 0, z = 0, shirts = [C.blue, C.orange, C.teal, C.violet] } = {}) => { g.add(at(k.table(C.white, 0.95), x, 0, z)); shirts.forEach((s, i) => { const a = i / shirts.length * 6.28 + 0.6; g.add(at(k.person({ shirt: s, pose: i % 2 ? 'talk' : 'stand', seed: i * 3 + x }), x + Math.cos(a) * 1.4, 0, z + Math.sin(a) * 1.15, Math.atan2(-Math.cos(a), -Math.sin(a)))); }); },
  spin: (k, o, sp = 0.8, bob = 0.08) => { const y = o.position.y; k.tick(t => { o.rotation.y = Math.sin(t * sp) * 0.6; o.position.y = y + Math.sin(t * 1.7) * bob; }); return o; },
};
