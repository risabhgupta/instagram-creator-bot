// Animated scenes. Each builder gets (cue, opt) and returns draw(t, d) => { s, c, over, blur }.
//   t, d  seconds since the scene's first word, and the scene's length
//   cue(name)         when something happens, in seconds; names and defaults are in catalog.mjs
//   opt(name, value)  text or setting from the project file
import * as T from 'three';
import { RED, ON_RED, INK, PAPER, LED, cl, mix, ss, eo, V, hash, M, mesh, box, cyl, canvasTex, stage, cam, look, lerp3, hand, POINT, pen, phone, alpha, rr, keypad, page, folder, ccam, lips, mouth, tile, wsm, writer, OV } from './kit.js';

export const S = {};
const BLACK = 0x1a1a1c, SOFT = { size: 175, y: .6 };
const brackets = (t, k = 1) => (g, W, H) => OV.brackets(g, W, H, t, k);

// ---------- writing
async function desk() {
  const s = stage(), c = cam(), w = await writer(), p = page(1.6, 1.5), f = folder(2.5, .64), cc = ccam();
  p.position.set(0, .01, 0); p.tex.draw('', 0); f.position.set(-.05, 0, 1); f.rotation.y = .05;
  cc.position.set(-1.55, 0, -1.9); cc.rotation.y = .5; cc.scale.setScalar(.8); s.add(w, p, f, cc);
  return { s, c, w, cc };
}
const deskCam = (c, k, x) => look(c, lerp3([.75 + x * .4, 1.95, 7], [.5 + x * .4, 1.75, 5.9], k), lerp3([.36 + x * .4, 1.22, 0], [.4 + x * .4, 1.12, 0], k), 30);

/** A hand writes behind a folder. As the last shot, `"ends": "loop"` lands on the first frame of the Reel. */
S['pen-hidden'] = async (cue, opt) => {
  const o = await desk(), loop = opt('ends', '') === 'loop';
  return (t, d) => {
    const r = loop ? t - d : t, blink = loop ? r + 20 / 1.2 : r; // 1.2 blinks a second, so 20 is a whole cycle
    o.s.userData.tick(r + 3); o.w.go(r + .25); o.cc.led((blink * 1.2) % 1 < .62 ? 1 : .15);
    if (loop) o.w.position.y += (1 - ss(0, .75, t)) * .5;
    deskCam(o.c, loop ? -.55 * (1 - ss(0, d, t)) : t / d, wsm(r + .25));
    return { s: o.s, c: o.c, over: brackets(blink, loop ? ss(.2, .7, t) : 1) };
  };
};

/** Writing in plain sight, then a folder slides in. Cue: cover. Text: text. */
S['pen-covered'] = async (cue, opt) => {
  const s = stage(), c = cam(), w = await writer(), p = page(1.6, 1.5), f = folder(2.5, .64), at = cue('cover');
  p.position.set(0, .01, 0); s.add(w, p, f);
  return (t, d) => {
    s.userData.tick(t + 1); w.go(t + .4, { sp: .9 });
    p.tex.draw(opt('text', 'meet me at nine'), cl((((t + .4) * .378) % 1 + 1) % 1 / .93));
    const k = eo(at - .05, at + .75, t), X = wsm(t + .4, .9) * .45;
    f.position.set(mix(3.6, -.05, k), 0, 1); f.rotation.y = mix(-.7, .05, k);
    look(c, lerp3([1.3 + X, 3, 5.9], [.45 + X, 1.75, 5.7], ss(0, d * .9, t)), lerp3([.3 + X, .5, 0], [.38 + X, .85, 0], ss(0, d * .8, t)), 30);
    return { s, c, over: brackets(t, ss(at + .4, at + .8, t)) };
  };
};

/** A machine writes the hidden note, the folder lifts, then more copies land. Cues: reveal, more. Text: texts [3]. */
S['notes-copied'] = async (cue, opt) => {
  const s = stage({ kt: [0, 0, .2], kp: [-4, 8, 3.4] }), c = cam(), texts = opt('texts', ['meet me at nine', 'the red door', 'call me after six']);
  const add = () => { const p = page(1.75, 1.1); s.add(p); return p; }, orig = add(), P = [add(), add(), add()];
  orig.position.set(0, .02, -1.02); orig.tex.draw(texts[0], 1, SOFT);
  const f = box(2.1, .06, 1.45, .02, M(BLACK, .8), [0, .1, -1.02], s); box(.5, .014, .2, .004, M(RED, .6), [.6, .035, .45], f);
  const nib = cyl(.05, .012, .34, M(RED, .35), [0, .2, 0], s), rail = box(2.6, .09, .1, .03, M(BLACK, .45, .4), [0, .42, .5], s), car = box(.28, .2, .24, .04, M(PAPER, .45), [0, .42, .5], s);
  const show = cue('reveal'), more = Math.max(show + .6, cue('more'));
  return (t, d) => {
    s.userData.tick(t);
    const k = ss(.05, show - .1, t), out = ss(show - .1, show + .35, t), nx = mix(-.62, .62, k) + out * 3;
    P[0].position.set(0, .02, .55); P[0].tex.draw(texts[0], k, SOFT);
    nib.position.set(nx, .19 + .03 * Math.sin(t * 30) * (1 - out), .62 + .05 * Math.sin(t * 23)); car.position.set(nx, .42, .56); rail.position.set(out * 3.4, .42, .5);
    f.position.set(-3.6 * eo(show, show + .65, t), .1 + .25 * Math.sin(Math.PI * cl((t - show) / .6)), -1.02); f.rotation.y = .5 * eo(show, show + .6, t);
    for (const i of [1, 2]) {
      const a = more + (i - 1) * .32, q = eo(a, a + .4, t); P[i].visible = q > 0;
      P[i].position.set((i === 1 ? -.06 : .08) * q, mix(2.2, .02, q), mix(1.2, .55, q) + i * 1.22); P[i].rotation.y = (i === 1 ? .09 : -.07) * q; P[i].tex.draw(texts[i] ?? texts[0], 1, SOFT);
    }
    const u = ss(more - .35, more + .55, t); look(c, [mix(.5, 0, ss(0, d, t)), mix(7.4, 11.6, u), mix(3.2, 4.6, u)], [0, 0, mix(-.35, .95, u)], 27);
    return { s, c };
  };
};

/** A tall labelled folder rises to hide everything. Cue: hide. Text: label. */
S['folder-cover'] = async (cue, opt) => {
  const s = stage(), c = cam(), w = await writer(), p = page(1.6, 1.5), lo = folder(2.5, .62), hi = folder(2.9, 1.78), h = cue('hide');
  p.position.set(0, .01, 0); p.tex.draw('', 0); lo.position.set(0, 0, 1); hi.children[2].visible = false; s.add(w, p, lo, hi);
  const lb = canvasTex(640, 260, g => { g.fillStyle = RED; g.fillRect(0, 0, 640, 260); g.fillStyle = ON_RED; g.font = '600 190px Hand, Fallback'; g.textAlign = 'center'; g.fillText(opt('label', 'private'), 320, 185, 580); }); lb.draw();
  mesh(new T.PlaneGeometry(1.25, .51), new T.MeshStandardMaterial({ map: lb.t, roughness: .7 }), [.1, .95, .031], hi);
  return (t, d) => {
    s.userData.tick(t + 2); w.go(t + 1.1);
    const k = eo(h - .05, h + .6, t), X = wsm(t + 1.1) * .4 * (1 - k);
    hi.position.set(.05, mix(-2.1, 0, k), 1.35); hi.rotation.x = -.05 * Math.sin(Math.PI * k); hi.rotation.z = (t > h ? .035 * Math.exp(-(t - h) * 4) * Math.sin((t - h) * 18) : 0) + .004 * Math.sin(t * 2);
    look(c, lerp3([-.6 + X, 2.15, 7.2], [.5, 2, 7.4], ss(0, d, t)), [.32 + X, 1.05, 0], 31);
    return { s, c, over: brackets(t, 1 - ss(h + .5, h + .9, t)) };
  };
};

/** A note folds into a paper plane and flies off. Cue: fold. Text: lines [2]. */
S['paper-plane'] = async (cue, opt) => {
  const s = stage(), c = cam(), lines = opt('lines', ['send this', 'to a friend']), at = cue('fold');
  const tx = canvasTex(1024, 1400, g => {
    g.fillStyle = PAPER; g.fillRect(0, 0, 1024, 1400); g.strokeStyle = 'rgba(20,20,20,.13)'; g.lineWidth = 4;
    for (let y = 240; y < 1360; y += 130) { g.beginPath(); g.moveTo(60, y); g.lineTo(964, y); g.stroke(); }
    g.fillStyle = RED; g.font = '600 190px Hand, Fallback'; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, 512, 610 + i * 270, 900));
  }); tx.draw();
  // Flat sheet to dart: panels either side of the centre crease.
  const col = [-1, -.18, 0, .18, 1], row = [0, .33, .66, 1], w = .74, h = 2.03, uv = [], idx = [], P = new Float32Array(60), geo = new T.BufferGeometry();
  row.forEach(r => col.forEach(q => uv.push(q / 2 + .5, r)));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const a = r * 5 + i; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
  geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx);
  const m = mesh(geo, new T.MeshStandardMaterial({ map: tx.t, roughness: .9, side: T.DoubleSide, flatShading: true }), [0, 0, 0], s); m.frustumCulled = false;
  return (t, d) => {
    s.userData.tick(t); let n = 0;
    const k = ss(at - .35, at + .45, t), fl = cl((t - at - .4) / Math.max(.3, d - at - .4)), ff = fl * fl;
    row.forEach(r => col.forEach(q => {
      const nr = 1 - r, wing = Math.abs(q) > .5, A = [q * w, (r - .5) * h, .03 * Math.sin(q * 3 + t * 3) * (1 - k)];
      const D = [Math.sign(q) * (wing ? .72 : .05) * nr, (r - .5) * h, q === 0 ? -.34 * nr : wing ? .05 : 0];
      for (let j = 0; j < 3; j++) P[n++] = mix(A[j], D[j], k);
    }));
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    m.position.set(1.4 * ff + .05 * Math.sin(t * 2), 1.55 + .05 * Math.sin(t * 2.6) + ff * 1.9, -3.6 * ff + fl * .3);
    m.rotation.set(mix(-.12, -1.05, k), .1 * Math.sin(t * 1.8) * (1 - k), mix(.05 * Math.sin(t * 2), -.35, k * fl));
    look(c, lerp3([-.7, 1.9, 6.6], [-.2, 1.9, 5.9], ss(0, d, t)), [.15 * fl, 1.45 + fl * .3, 0], 31);
    return { s, c };
  };
};

// ---------- phone
async function phoneScene(o = {}) {
  const s = stage(o), c = cam(), p = phone(), h = await hand(); h.pose(POINT);
  p.position.set(0, .98, 0); p.rotation.x = -.2; box(.9, .16, .6, .04, M(RED, .5), [0, .08, .08], s); s.add(p, h);
  p.show = fn => { const { g, t } = p.screen; g.clearRect(0, 0, 468, 980); fn(g); t.needsUpdate = true; };
  h.touch = (v, yaw) => { p.updateWorldMatrix(true, false); p.localToWorld(v); h.rotation.set(.62, yaw, 0, 'YXZ'); h.position.set(0, 0, 0); const tip = h.tip('index-finger-tip'); h.position.copy(v).sub(tip); };
  const key = i => [0, 4, 8, 2, 10, 3, 7, 5, 1, 6][((i % 10) + 10) % 10], at = i => { const q = key(i); return V((-.2 + (q % 3) * .2) * .99, .14 - (q / 3 | 0) * .205, .05); };
  const tap = (t, rate) => {
    const n = Math.floor(t * rate), f = t * rate - n, v = at(n - 1).lerp(at(n), ss(0, .55, f)), press = ss(.55, .72, f) * (1 - ss(.8, 1, f));
    v.z += .015 + .16 * (1 - press); h.touch(v, .1); p.position.z = -.012 * press;
    p.show(g => keypad(g, { dots: ((n % 5) + 5) % 5, hit: key(n), glow: press }));
  };
  return { s, c, p, h, tap };
}
const digit = (x, t, i, sp) => { const v = t * sp + i * 3, n = Math.floor(v), f = v - n; x.tex.draw(String(Math.floor(hash(n + i * 31) * 10)), false); x.rotation.x = (f < .5 ? f : f - 1) * .85; };
const tiles = (s, z, flip) => [0, 1, 2, 3].map(i => { const x = tile(); x.scale.setScalar(.72); x.position.set((i - 1.5) * .5 * flip, 2.35, z); if (flip < 0) x.rotation.y = Math.PI; s.add(x); return x; });

/** A finger types on a blank keypad. */
S['phone-typing'] = async () => {
  const o = await phoneScene();
  return (t, d, wide) => {
    o.s.userData.tick(t); o.tap(t, 3.4);
    if (wide) look(o.c, [1, 1.7, 2.9], [0, 1, 0], 30); else look(o.c, lerp3([1.5, 2.2, 4.6], [1.05, 1.95, 3.7], t / d), [.05, .95, 0], 30);
    return { s: o.s, c: o.c };
  };
};

/** The phone from behind while four digits spin: guessing. */
S['digits-spin'] = async () => {
  const o = await phoneScene({ kp: [-4, 7, -5.5], rim: 120, key: 240 }), ti = tiles(o.s, .1, -1), pl = new T.PointLight(0xffffff, 9, 9, 1.6); pl.position.set(1, 2.6, -3.4); o.s.add(pl);
  return (t, d) => {
    o.s.userData.tick(t); o.tap(t, 2.4); ti.forEach((x, i) => { digit(x, t, i, 9 - i); x.position.y = 2.35 + .03 * Math.sin(t * 3 + i); });
    const a = mix(-.42, .34, ss(0, d, t)); look(o.c, [Math.sin(a) * -6.4, 1.95, -Math.cos(a) * 6.4], [0, 1.5, 0], 31);
    return { s: o.s, c: o.c, over: brackets(t) };
  };
};

/** Digits lock with ticks, then wobble. Cue: shake. Setting: hits (0-4). */
S['digits-lock'] = async (cue, opt) => {
  const o = await phoneScene(), ti = tiles(o.s, -.1, 1), hits = opt('hits', 3), sh = cue('shake');
  return (t, d) => {
    o.s.userData.tick(t); o.tap(t, 2.4);
    const k = ss(sh - .1, sh + .15, t) * (1 - .75 * ss(sh + .9, sh + 1.6, t));
    ti.forEach((x, i) => {
      const at = .7 + i * .55, on = i < hits && t > at, u = t - at;
      if (on) { x.tex.draw('✓', true); x.rotation.x = 0; } else digit(x, t, i, 9);
      x.rotation.z = k * .13 * Math.sin(t * 34 + i * 2); x.position.x = (i - 1.5) * .5 + k * .025 * Math.sin(t * 41 + i); x.position.y = 2.35 + (on ? .05 * Math.exp(-u * 6) * Math.sin(u * 30) : 0);
    });
    look(o.c, lerp3([1.7, 2.1, 6.4], [.35, 1.95, 5.6], ss(0, d, t)), [0, 1.52, 0], 31);
    return { s: o.s, c: o.c };
  };
};

function lockScreen(g, k, ok) {
  g.fillStyle = PAPER; rr(g, 0, 0, 468, 980, 54); g.fill(); g.fillStyle = '#121212'; rr(g, 170, 26, 128, 30, 15); g.fill();
  const u = ok * 34; g.lineCap = 'round'; g.strokeStyle = '#121212'; g.lineWidth = 20; g.beginPath(); g.arc(234, 250 - u, 52, Math.PI, 0); g.moveTo(182, 250 - u); g.lineTo(182, 300); g.moveTo(286, 250 - u); g.lineTo(286, ok > .3 ? 270 - u : 300); g.stroke();
  g.fillStyle = ok > .5 ? RED : '#121212'; rr(g, 150, 290, 168, 130, 24); g.fill(); g.lineWidth = 8;
  for (let i = 0; i < 6; i++) {
    const r = 18 + i * 17, a0 = Math.PI * (1.06 - .03 * i), a1 = Math.PI * (1.94 + .03 * i + (i % 2) * .18);
    g.strokeStyle = 'rgba(18,18,18,.35)'; g.beginPath(); g.arc(234, 620, r, a0, a1); g.stroke();
    if (k > 0) { g.strokeStyle = RED; g.beginPath(); g.arc(234, 620, r, a0, mix(a0, a1, cl(k * 1.5 - i * .08))); g.stroke(); }
  }
  if (k > 0 && ok < 1) { g.strokeStyle = alpha(RED, 1 - k); g.beginPath(); g.arc(234, 620, 110 + k * 70, 0, 7); g.stroke(); }
}
/** A fingertip unlocks the phone. Cue: touch. */
S.fingerprint = async cue => {
  const o = await phoneScene(), at = Math.max(.4, cue('touch') - .35);
  return (t, d) => {
    o.s.userData.tick(t); const press = ss(at - .35, at, t) * (1 - ss(at + .75, at + 1.1, t)), up = 1 - press;
    o.p.show(g => lockScreen(g, ss(at, at + .45, t), ss(at + .45, at + .7, t)));
    o.h.touch(V(.25 * up, -.205 - (.12 + .02 * Math.sin(t * 2.4)) * up, .055 + .5 * up), .18);
    look(o.c, lerp3([-1.7, 2, 5.4], [.5, 1.95, 4.5], ss(0, d, t)), [0, 1.34, 0], 30);
    return { s: o.s, c: o.c };
  };
};

/** A hand slides over the screen. */
S['screen-cover'] = async () => {
  const o = await phoneScene(), h = await hand({ left: true }), z = [0, 0, 0]; o.h.visible = false; o.s.add(h);
  h.pose({ index: [14, 16, 10], middle: [14, 16, 10], ring: [16, 18, 10], pinky: [20, 20, 12], thumb: [z, z, z] });
  return (t, d) => {
    o.s.userData.tick(t); o.p.show(g => keypad(g, { dots: cl(Math.floor(t * 4), 0, 4) }));
    const k = eo(.05, .6, t); h.position.set(mix(-3.6, -.2, k), mix(1.55, 1.02, k), .95 + .02 * Math.sin(t * 3)); h.rotation.set(Math.PI / 2 - .2, -Math.PI / 2 + .1, .05 * Math.sin(t * 3), 'XYZ');
    look(o.c, lerp3([.9, 2.1, 5.6], [.45, 2, 4.9], t / d), [0, 1.05, 0], 30);
    return { s: o.s, c: o.c };
  };
};

// ---------- cameras
/** One security camera looks around, close up. */
S['camera-eye'] = async () => {
  const s = stage({ key: 190 }), c = cam(), cc = ccam(); s.add(cc);
  return (t, d) => {
    s.userData.tick(t); cc.head.rotation.set(.12 * Math.sin(t * 2.1), .75 * Math.sin(t * 1.5 - .6), 0); cc.led((t * 1.2) % 1 < .62 ? 1 : .2);
    look(c, lerp3([1.3, 1.6, 4.6], [.2, 1.25, 3], ss(0, d, t)), [0, 1.12, .2], 31);
    return { s, c, over: brackets(t) };
  };
};
/** A camera slides in and three switch on. Cue: on. */
S['cameras-wake'] = async cue => {
  const s = stage({ key: 190 }), c = cam(), cc = ccam(), on = cue('on'), back = [-1.9, 1.9].map(x => { const q = ccam(); q.position.set(x, 0, -1.7); q.scale.setScalar(.85); s.add(q); return q; }); s.add(cc);
  return (t, d) => {
    s.userData.tick(t); cc.position.set(mix(-3.2, 0, eo(0, .9, t)), 0, .6);
    cc.head.rotation.set(.06 * Math.sin(t * 1.7), mix(1.3, .12, ss(.35, 1.05, t)) + .05 * Math.sin(t * 2), 0); cc.led(ss(on, on + .08, t) * (.75 + .25 * Math.sin(t * 9)));
    back.forEach((q, i) => { const a = on + .1 + i * .15; q.head.rotation.y = mix(i ? 1 : -1, i ? -.35 : .35, ss(a, a + .5, t)); q.led(ss(a + .15, a + .23, t)); });
    look(c, lerp3([-1.1, 1.5, 6.6], [.25, 1.35, 5.3], ss(0, d, t)), [0, 1.22, 0], 31);
    return { s, c };
  };
};

// ---------- speech
function lipScene() { const s = stage({ wz: -3 }), c = cam(), l = lips(); l.position.set(0, 1.75, 0); s.add(l); box(1.1, .5, .7, .05, M(BLACK, .7), [0, .25, -.35], s); return { s, c, l }; }
/** Sculpted lips speak. Settings: view "front", "side" or "near"; blur (px). */
S.lips = async (cue, opt) => {
  const o = lipScene(), v = { front: [[.3, 1.9, 7.4], [0, 1.8, 6.4], 24], side: [[6.3, 2.2, 3.7], [5.5, 2.1, 4.3], 24], near: [[-1.7, 2.1, 6.6], [-.9, 1.95, 5.4], 30] }[opt('view', 'near')];
  if (!v) throw Error('lips: view must be front, side or near');
  return (t, d) => { o.s.userData.tick(t); o.l.set(...mouth(t)); look(o.c, lerp3(v[0], v[1], t / d), [0, 1.7, 0], v[2]); return { s: o.s, c: o.c, blur: opt('blur', 0) }; };
};
/** Lips speak while `hits` of `total` blocks light up. Cue: count. */
S['lips-score'] = async (cue, opt) => {
  const o = lipScene(), total = cl(opt('total', 4), 2, 5), hits = opt('hits', 3), t0 = cue('count'), off = new T.Color(PAPER), on = new T.Color(RED);
  const q = Array.from({ length: total }, (_, i) => box(.42, .3, .3, .06, M(PAPER, .55), [(i - (total - 1) / 2) * .51, .17, 1.05], o.s));
  return (t, d) => {
    o.s.userData.tick(t); o.l.set(...mouth(t + 2));
    q.forEach((x, i) => {
      const at = t0 + i * .17, hit = i < hits; x.position.y = .17 + (hit ? .26 * Math.sin(Math.PI * cl((t - at) / .42)) : 0);
      x.material.color.copy(off).lerp(on, hit ? eo(at, at + .3, t) : 0); x.rotation.z = hit ? 0 : .1 * Math.sin(t * 20) * ss(t0 + .5, t0 + .7, t) * (1 - ss(t0 + 1.1, t0 + 1.5, t));
    });
    look(o.c, lerp3([-.9, 2.4, 8.9], [.35, 2.2, 8], ss(0, d, t)), [0, 1.2, 0], 30);
    return { s: o.s, c: o.c };
  };
};

// ---------- paper
/** A note goes through a shredder. Text: text. */
S.shredder = async (cue, opt) => {
  const s = stage(), c = cam(), bx = box(2.1, .62, .8, .08, M(BLACK, .55), [0, 2.1, 0], s), N = 15;
  box(1.7, .05, .1, .02, M(0x050505, .9), [0, 2.42, 0], s); mesh(new T.SphereGeometry(.045, 16, 12), new T.MeshBasicMaterial({ color: LED }), [.85, 2.2, .41], s);
  for (const x of [-1.15, 1.15]) box(.14, 2.4, .7, .04, M(0x2a2a2d, .6), [x, 1.2, 0], s);
  const p = page(1.5, 1.5); p.rotation.x = Math.PI / 2; s.add(p); p.tex.draw(opt('text', 'keep this private'), 1, { size: 150, y: .4, col: '#121212' });
  const st = Array.from({ length: N }, (_, i) => mesh(new T.PlaneGeometry(.082, 1, 1, 24), M(i % 5 === 2 ? RED : PAPER, .9, 0, { side: T.DoubleSide }), [0, 0, 0], s)); st.forEach(m => { m.frustumCulled = false; });
  return (t, d, wide) => {
    s.userData.tick(t); const v = Math.max(0, t) * .62; p.position.set(0, 3.32 - v, 0); bx.position.x = .006 * Math.sin(t * 90);
    st.forEach((m, i) => {
      const L = .55 + v + .12 * hash(i), x = (i - (N - 1) / 2) * .1, a = m.geometry.attributes.position;
      for (let j = 0; j <= 24; j++) for (let e = 0; e < 2; e++) { const k = j / 24, q = k * k; a.setXYZ(j * 2 + e, x + (e - .5) * .082 + q * .13 * Math.sin(t * 3 + i * 1.7 + k * 3) + q * x * .25, Math.max(.03, 1.8 - L * k), q * .3 * Math.sin(t * 2.3 + i * 2.1 + k * 5) + .02); }
      a.needsUpdate = true; m.geometry.computeVertexNormals();
    });
    if (wide) look(c, [.8, 2, 5.2], [0, 1.75, 0], 30); else look(c, lerp3([1.6, 2.1, 7.4], [.7, 1.9, 6.3], t / d), [0, 1.75, 0], 30);
    return { s, c };
  };
};
