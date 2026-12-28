// Version 1: the first 2D game, kept as it was. Start-up, the main loop, screen changes and automatic graphics level.
import { G, clamp, emit, on, lerp } from './core/base.js'; import { I, initInput, poll, clearInput, unlock, hit } from './core/input.js'; import { UI, begin, end, toasts, drawFade, text, fadeTo, btn, INK } from './core/ui.js'; import { icon } from './core/icons.js';
import { initAudio, tickAudio, music, ambience, hush, volumes } from './core/audio.js'; import { load, loadSet, save, fresh, hasSave, saveSet, fix } from './core/store.js'; import { initRigs, need } from './core/puppet.js'; import { drawTalk, setArt, T } from './core/talk.js'; import { ST } from './core/stage.js'; import { artChar } from './two/props.js';
import * as SC from './ui/screens.js'; import './two/levels.js'; import * as PR from './core/progress.js'; import { BUILT } from './data/maps.js'; import { APP, mine, register, openVersion } from '../js/switch.js'; import { TREASURES, GEAR, ACH } from './data/items.js'; import { PLAYABLE, CHARS } from './data/characters.js';
G.img = {}; G.frame = 0; G.K = 1; const cv = G.cv = document.getElementById('c2'), c = cv.getContext('2d'); const perf = G.perf = { ms: 16, fps: 60, q: 'high', t: 0, bad: 0 };
/** The picture can be turned: when the player picked landscape and the phone is upright (or the other way round), it is drawn a quarter turn round. On a computer, portrait is a tall frame in the middle. */
const turned = () => { const dw = innerWidth || 800, dh = innerHeight || 450, t = G.S?.set.turn, V = G.view = { rot: 0, w: dw, h: dh, x: 0, y: 0, dw }; if (t === 'land' && dh > dw && G.touch) { V.rot = 1; V.w = dh; V.h = dw; } else if (t === 'port' && dw > dh) { if (G.touch) { V.rot = 1; V.w = dh; V.h = dw; } else { V.w = Math.round(Math.min(dw, dh * .6)); V.x = Math.round((dw - V.w) / 2); } } return V; };
const place = (el, V) => { const s = el.style; s.width = V.w + 'px'; s.height = V.h + 'px'; s.left = V.x + 'px'; s.top = V.y + 'px'; s.transformOrigin = '0 0'; s.transform = V.rot ? `translate(${V.dw}px, 0px) rotate(90deg)` : 'none'; };
/** From a place on the glass to a place in the picture. */
G.toView = (x, y) => { const V = G.view; return V.rot ? [y, V.dw - x] : [x - V.x, y - V.y]; };
/** Pick 'land' or 'port'. On a phone this also tries to turn the screen for real, and falls back to drawing sideways. */
G.setTurn = async t => { G.S.set.turn = t; saveSet(); resize(); if (!G.touch || !t) return; try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) await d.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock(t === 'land' ? 'landscape' : 'portrait'); } catch (e) { } setTimeout(resize, 300); };
export function resize() { if (APP.on !== 'v1') return; const V = turned(), w = V.w, h = V.h, S = G.S?.set || {}; let u = Math.min(w, h) / 440; if (Math.max(w, h) / u < 640) u = Math.max(w, h) / 640; const q = G.play || G.in3d ? G.gq || 1 : 1; const px = Math.min(devicePixelRatio || 1, 2) * q; G.K = u; G.W = w / u; G.H = h / u; G.dpr = px; cv.width = Math.round(w * px); cv.height = Math.round(h * px); place(cv, V); G.px = u * px; icon.dpr = G.px; if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) G.touch = false; G.screen?.resize?.(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
/** Graphics level: 'auto' watches the frame time and steps the picture sharpness of the 2D mode down or up. */
G.applyQuality = () => { const s = G.S.set.quality, m = { min: .5, low: .66, mid: .85, high: 1 }; G.gq = s === 'auto' ? perf.auto ?? 1 : m[s] || 1; resize(); G.screen?.quality?.(s); };
function watch(dt) { perf.fps = lerp(perf.fps, 1 / Math.max(.001, dt), .05); if (G.S?.set.quality !== 'auto' || !G.play || G.in3d || document.visibilityState === 'hidden') return; perf.t += dt; if (perf.t < 2.5) return; perf.t = 0; const a = perf.auto ?? 1; if (perf.fps < 42 && a > .5) { perf.auto = Math.max(.5, a - .17); G.gq = perf.auto; resize(); } }
G.go = (s, o) => { const p = G.screen; if (p?.leave) p.leave(s); G.screen = s; UI.foc = null; UI.nav = false; if (s.name !== '2d' && s.name !== '3d') { I.zones = []; G.play = false; G.lookOn = false; unlock(); } s.enter && s.enter(o); };
for (let i = 1; i <= 12; i++) BUILT.three[i] = 1; // the 3D island holds all twelve jungle places
G.start3D = o => openVersion('v2', { d3: o || {} }); // the 3D world is shared with Version 2
on('shop3', () => SC.openPart('shop', G.screen));
G.sheet = null; G.openSettings = cb => { G.sheet = SC.settingsSheet(cb); }; G.extra = () => { SC.openExtra(); }; G.home = m => G.go(SC.mapScreen, { at: m });
const loadImg = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i.img || i); i.onerror = () => j(new Error('picture ' + u)); i.src = u; }); G.loadImg = loadImg;
/** The first time Version 1 opens, it starts from a copy of the progress made so far. After that each version keeps its own. */
function seed() {
  let o = null; try { o = JSON.parse(localStorage.getItem('stickman-treasure-hunt:save')); } catch (e) { } if (!o || !o.started) return false; const keep = (q, f) => Object.fromEntries(Object.entries(q || {}).filter(([k]) => f(k)));
  const c = { ...o, hero: PLAYABLE.includes(o.hero) ? o.hero : 'aman', maps: keep(o.maps, k => +k <= 12), quests: keep(o.quests, k => k[0] !== 's' || +k.slice(1) <= 12), treasures: keep(o.treasures, k => TREASURES[k]), gear: keep(o.gear, k => GEAR[k] || k === 'backpack'), chars: { ...keep(o.chars, k => CHARS[k]), aman: 1 }, outfit: keep(o.outfit, k => CHARS[k]), ach: keep(o.ach, k => ACH.some(a => a[0] === k)), p3: null };
  delete c.p3d; delete c.shot; delete c.buddy; G.S = fix(c); save(true); return true;
}
export async function boot() {
  const j = u => fetch(u).then(r => r.json()), [rig, fac] = await Promise.all([j('assets/c2/rigs.json'), j('assets/c2/faces.json')]); await initRigs(rig, fac, loadImg); [G.img.logo, G.img.chest] = await Promise.all([loadImg('assets/logo.webp'), loadImg('assets/chest.webp')]); await Promise.all(['aman_side', 'aman_front', 'aman_back', 'emma', 'bruno', 'ben'].map(need));
  if (!load() && !seed()) { G.S = fresh(); G.S.set = loadSet(); } for (const k of ['ishu', 'kukku', 'guguli']) G.S.chars[k] = 1; setArt(artChar); ST.artF = artChar; initInput(cv); G.touch = matchMedia('(pointer: coarse)').matches;
}
const wake = () => { initAudio(); }; on('gesture', wake); on('key', wake); addEventListener('visibilitychange', () => { if (APP.on !== 'v1') return; const h = document.visibilityState === 'hidden'; hush(h); if (h) { clearInput(); save(true); G.screen?.pause?.(); } }); addEventListener('pagehide', () => APP.on === 'v1' && save(true));
let last = 0, err = 0; export function frame(now) {
  requestAnimationFrame(frame); if (APP.on !== 'v1' || !G.screen) { last = 0; return; } let dt = last ? (now - last) / 1000 : .016; last = now; watch(dt); dt = clamp(dt, .001, .05); G.dt = dt; G.time += dt; G.frame++; if (G.S?.started) G.S.stats.time += dt; poll(); c.setTransform(G.px, 0, 0, G.px, 0, 0); begin(c); UI.block = !!(G.sheet || T.on);
  try { if (G.screen.name !== '3d') { c.fillStyle = '#170d08'; c.fillRect(0, 0, G.W, G.H); } else c.clearRect(0, 0, G.W, G.H); G.screen.draw(c, dt); drawTalk(dt); if (G.sheet) { UI.block = 0; if (G.sheet(c, dt)) { G.sheet = null; save(true); } } toasts(dt); drawFade(dt); if (G.S.set.fps) { const s = Math.round(perf.fps) + ' fps'; text(s, G.W - 8, G.H - 12, { size: 14, align: 'right', col: '#fff', line: INK, lw: 4, bold: 1 }); } } catch (e) { if (err++ < 5) console.error(e); if (globalThis.THROW) throw e; }
  end(); tickAudio(dt);
}
/** Switching versions: leave puts this one to sleep, enter wakes it on the title or on a map. */
register('v1', {
  leave() { G.screen?.pause?.(); music(''); ambience('none'); hush(true); clearInput(); save(true); G.play = false; I.zones = []; }, turn: () => G.S.set.turn,
  touch: () => G.touch, enter(to, turn) { if (APP.touch !== undefined) G.touch = APP.touch; G.S.set.turn = turn ?? G.S.set.turn; saveSet(); clearInput(); initAudio(); hush(false); resize(); G.applyQuality(); G.sheet = null; if (to?.map) G.home(to.map); else G.go(SC.titleScreen); },
});
export const ready = boot().then(() => { requestAnimationFrame(frame); });
