// Shared state, small maths helpers and a tiny event bus.
export const G = { S: null, screen: null, time: 0, dt: 0, W: 800, H: 450, K: 1, dpr: 1, touch: false, overlay: [], rnd: Math.random };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), sign = v => v < 0 ? -1 : v > 0 ? 1 : 0, dist = (x, y) => Math.hypot(x, y);
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, outBack = t => { t = clamp(t) - 1; return t * t * (2.7 * t + 1.7) + 1; }, outCubic = t => 1 - (1 - clamp(t)) ** 3, inCubic = t => clamp(t) ** 3, outElastic = t => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1;
/** Repeatable random numbers from a seed. */
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f(); f(); f.r = (a, b) => a + f() * (b - a); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.pick = a => a[Math.floor(f() * a.length)]; f.ch = p => f() < p; return f; }
export const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const H = {}; export const on = (e, f) => { (H[e] ||= []).push(f); return () => { H[e] = H[e].filter(x => x !== f); }; }; export const emit = (e, d) => { for (const f of [...(H[e] || [])]) f(d); };
export const fmt = n => Math.round(n).toLocaleString('en-IN'), mmss = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
export const mix = (a, b, t) => { if (!a || !b) return a; const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
