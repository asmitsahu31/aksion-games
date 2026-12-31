// Commentary: recorded lines, picked by what just happened, with captions.
import { LINES } from './lines.js';
let ac, out, src, busyUntil = 0, rank = 0, onCaption = null, enabled = true, duck = null; const cache = {}, last = {};
export function voiceInit(ctx, dest, opt) { ac = ctx; out = ac.createGain(); out.gain.value = 1; out.connect(dest); duck = opt.duck; }
export const has = k => !!LINES[k];
export const captions = f => { onCaption = f; };
export function setVoice(v) { enabled = v; if (!v) stopVoice(); }
export function stopVoice() { try { src?.stop(); } catch {} src = null; busyUntil = 0; rank = 0; onCaption?.(''); }
let file; const all = () => file ||= fetch(new URL('../voice/commentary.mp3', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
const load = n => cache[n] ||= all().then(b => { const [c, i] = n.split('-'), l = LINES[c][i]; return ac.decodeAudioData(b.slice(l[2], l[2] + l[3])); }).catch(() => { delete cache[n]; file = null; return null; });
export function preload(cats) { if (ac && enabled) for (const c of cats) LINES[c]?.forEach((_, i) => load(c + '-' + i)); }
// level: a louder event cuts off a quieter one. delay: seconds.
export async function call(cat, level = 1, delay = 0) {
  if (!enabled || !LINES[cat]) return; const now = performance.now() / 1000; if (now < busyUntil && level <= rank) return;
  const L = LINES[cat]; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === last[cat]) i = (i + 1) % L.length; last[cat] = i; const [text, len] = L[i];
  busyUntil = now + delay + len; rank = level; const id = call.id = (call.id || 0) + 1;
  const buf = ac ? await load(cat + '-' + i) : null; if (call.id !== id || !enabled) return;
  const wait = Math.max(0, delay - (performance.now() / 1000 - now));
  setTimeout(() => { if (call.id !== id || !enabled) return; onCaption?.(text, len); if (buf) { try { src?.stop(); } catch {} src = ac.createBufferSource(); src.buffer = buf; src.connect(out); src.start(); duck?.(len); } }, wait * 1000);
}
