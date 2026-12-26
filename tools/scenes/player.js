// Draws one frame of one scene. Driven by tools/scenes.mjs.
import { R } from './kit.js';
import { S } from './library.js';
const out = document.createElement('canvas'), g = out.getContext('2d'); let id, draw;
window.SCENES = Object.keys(S);
window.frame = async (clip, t, w, h) => {
  if (clip.id !== id) {
    if (!S[clip.scene]) throw Error(`unknown scene "${clip.scene}"`);
    draw = await S[clip.scene](n => clip.cues[n], (n, v) => clip.options?.[n] ?? v); id = clip.id;
  }
  if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
  R.setSize(w, h, false);
  const { s, c, over, blur } = draw(t, clip.d, w > h * .8);
  c.aspect = w / h; c.updateProjectionMatrix(); R.render(s, c);
  g.filter = blur ? `blur(${blur * w / 1080}px)` : 'none'; g.drawImage(R.domElement, 0, 0, w, h); g.filter = 'none';
  const v = g.createRadialGradient(w / 2, h * .45, h * .28, w / 2, h * .5, h * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = v; g.fillRect(0, 0, w, h); over?.(g, w, h);
  return out.toDataURL('image/jpeg', .95);
};
/** The same frame centred on a fixed-size tile, for preview sheets. */
window.thumb = async (clip, t, w, h) => {
  const [cw, ch] = clip.size, k = Math.min(w / cw, h / ch), tw = Math.round(cw * k), th = Math.round(ch * k), c = document.createElement('canvas');
  await window.frame(clip, t, tw, th); c.width = w; c.height = h;
  c.getContext('2d').drawImage(out, (w - tw) / 2, (h - th) / 2); return c.toDataURL('image/jpeg', .92);
};
window.ready = true;
