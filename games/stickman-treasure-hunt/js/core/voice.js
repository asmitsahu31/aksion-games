// Spoken voices. Every line was recorded ahead of time and packed per map; a line without a recording falls back to the babble sound.
import { G, on } from './base.js'; import { voiceIn, duck } from './audio.js'; import { CHARS } from '../data/characters.js'; import { SHOUT } from '../data/shouts.js';
const P = {}, buf = new Map(); let cur = null, order = [];
const key = (who, s) => { let h = 7; for (const c of who + '|' + s) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0; return h.toString(16); };
/** Fetch a pack: 'm1' to 'm23' for the 2D maps, 'w3' for the 3D world, 'shout' for short cries and friends. */
export function pack(n) { if (P[n]) return P[n].job; const p = P[n] = { i: null }; p.job = fetch('assets/v/' + n + '.json').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; const s = atob(j.b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); p.u = u; p.i = j.i; }).catch(() => { }); return p.job; }
/** Keep the packs of the current map, the shouts and the last map in memory. */
export function loadVoices(id) { pack('shout'); const n = 'm' + id; pack(n); order = [n, ...order.filter(q => q !== n)]; for (const o of order.splice(2)) { delete P[o]; } if (buf.size > 90) buf.clear(); } export const loadVoices3 = () => { pack('shout'); pack('w3'); };
on('gesture', () => pack('shout')); on('key', () => pack('shout'));
const live = () => (G.S?.set.voice ?? .7) > 0 && G.S?.set.speech !== false;
function find(who, s) { const k = key(who, s); for (const n in P) { const p = P[n]; if (p.i && p.i[k]) return { k, p, r: p.i[k] }; } return null; }
const pitch = id => id === 'aman' ? 1 : Math.min(1.32, Math.max(.76, ((CHARS[id]?.v.f || 300) / 300) ** .42));
function start(f, rate, vol, solo) { const A = voiceIn(); if (!A) return false; const go = b => { if (solo && cur !== tok) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol * (G.S?.set.voice ?? .7) * 1.5; s.connect(g); g.connect(A.out); s.start(); if (solo) { tok.s = s; tok.g = g; duck(.45); s.onended = () => { if (cur === tok) { cur = null; duck(1); } }; } }; const tok = {}; if (solo) { hushVoice(); cur = tok; } const b = buf.get(f.k); if (b) { go(b); return true; } const d = f.p.u.slice(f.r[0], f.r[0] + f.r[1]).buffer; try { const q = A.ctx.decodeAudioData(d, b => { buf.set(f.k, b); go(b); }, () => { }); q && q.catch && q.catch(() => { }); } catch (e) { return false; } return true; }
/** Say a line of dialogue. Returns its length in seconds, or 0 when there is no recording. me = the hero speaks (in the voice of whoever you play) */
export function speak(who, s, me) { if (!live()) return 0; const f = find(who, s) || (me ? find('aman', s) : null); if (!f) return 0; const rate = me && who !== 'aman' && !find(who, s) ? pitch(who) : 1; return start(f, rate, 1, true) ? f.r[1] / 3000 / rate : 0; }
export function hushVoice() { if (cur) { try { cur.s?.stop(); } catch (e) { } cur = null; duck(1); } } export const talking = () => !!cur;
let lastT = -9; /** A short cry or a friend's remark. n, s: a chosen line */
export function shout(id, k, n, s) { if (!live() || cur) return false; if (!s) { if (G.time - lastT < .5) return false; const L = (SHOUT[id] || SHOUT.aman)[k]; if (!L) return false; s = L[Math.floor(Math.random() * L.length)]; } const f = find(id, s) || find('aman', s); if (!f) return false; lastT = G.time; return start(f, find(id, s) ? 1 : pitch(id), n === undefined ? .8 : .9, false); }
