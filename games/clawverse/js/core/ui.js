// DOM layer: comic panels, dialogs, toasts, HUD, on-screen controls, prize reveals.
import { sfx } from './audio.js';
import { S, on, xpNeed, title, fmt, st, save, touch, emit } from './state.js';
import { RAR, RCOL, parse, nameOf, valOf, FAMS, VAR, VARS } from '../data/items.js';
import { sprite } from '../data/itemart.js';
import { portrait } from '../data/people.js';
import { Particles, rays, glow, TAU, backOut, easeOut, clamp } from './draw.js';

// Conditional children (cond && node) are dropped here too, the same way h() drops them.
const swapKids = Element.prototype.replaceChildren;
Element.prototype.replaceChildren = function (...k) { return swapKids.apply(this, k.flat(3).filter(c => c !== false && c !== true && c !== null && c !== undefined)); };
export const $ = s => document.querySelector(s);
export function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const k in props || {}) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') { for (const s in v) s.startsWith('--') ? e.style.setProperty(s, v[s]) : e.style[s] = v[s]; } else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e;
}
const P = { // icon paths, 24 box
  t: '<path d="M2 8V6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4z" fill="#ff7a5c"/><path d="m12 8 1.3 2.6 2.9.3-2.1 2 .6 2.8L12 14.300l-2.700 1.400.6-2.800-2.100-2 2.900-.3z" fill="#fff3d6" stroke="none"/>', c: '<circle cx="12" cy="12" r="9.500" fill="#ffc933"/><circle cx="12" cy="12" r="5.500" fill="#ffe08a"/>', g: '<path d="M6 4h12l4 6-10 11L2 10z" fill="#3df0d8"/><path d="M2 10h20M9 10l3 10 3-10-3-6z" fill="none" stroke-width="1.400"/>',
  map: '<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3z" fill="#8fe0b0"/><path d="M9 3v15M15 6v15"/>', bag: '<path d="M4 8h16l1 13H3z" fill="#ff9a1f"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none"/>', book: '<path d="M3 4h8l1 1 1-1h8v16h-8l-1 1-1-1H3z" fill="#fff3d6"/><path d="M12 5v15M6 9h3M6 13h3M15 9h3M15 13h3"/>', list: '<rect x="4" y="3" width="16" height="19" rx="2" fill="#fff3d6"/><path d="m7 9 1.500 1.500L11 8M13 9h4M7 15l1.500 1.500L11 14M13 15h4" fill="none"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16" stroke-width="3.500"/>', back: '<path d="M15 4 7 12l8 8" fill="none" stroke-width="4"/>', x: '<path d="m5 5 14 14M19 5 5 19" stroke-width="4"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4.500"/>', play: '<path d="M7 4v16l13-8z" fill="#fff"/>', trade: '<path d="M3 8h14l-4-5M21 16H7l4 5" fill="none" stroke-width="3"/>', shop: '<path d="M3 9 5 3h14l2 6v2H3z" fill="#ff5a78"/><path d="M5 11v10h14V11" fill="#fff3d6"/><path d="M10 21v-6h4v6"/>', cup: '<path d="M7 3h10v7a5 5 0 0 1-10 0z" fill="#ffc933"/><path d="M7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 15v4M7 21h10" fill="none"/>', rank: '<path d="M3 21v-8h6v8zM9 21V6h6v15zM15 21v-6h6v6z" fill="#ffc933"/>', user: '<circle cx="12" cy="8" r="5" fill="#ffd2ad"/><path d="M3 22c0-9 18-9 18 0z" fill="#3a9be8"/>', gear: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke-width="3.500"/><circle cx="12" cy="12" r="5" fill="#fff3d6"/>', home: '<path d="M3 11 12 3l9 8v10H3z" fill="#ffc933"/><path d="M10 21v-6h4v6" fill="#fff"/>', lock: '<rect x="4" y="10" width="16" height="11" rx="2" fill="#ffc933"/><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none"/>', star: '<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="#ffc933"/>', save: '<path d="M4 3h13l4 4v14H4z" fill="#3a9be8"/><path d="M8 3v6h7V3M8 21v-7h9v7" fill="#fff"/>', full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke-width="3"/>', emote: '<circle cx="12" cy="12" r="9.500" fill="#ffc933"/><path d="M8 9v2M16 9v2M7 14c2 4 8 4 10 0" fill="none"/>', claw: '<path d="M12 2v5M8 7h8v3H8z" fill="#fff"/><path d="M9 10 4 15l3 6M15 10l5 5-3 6M12 10v8" fill="none"/>', card: '<rect x="3" y="4" width="11" height="16" rx="2" fill="#8f6bff"/><rect x="10" y="4" width="11" height="16" rx="2" fill="#fff3d6"/><path d="m15.500 9 1.200 2.500L19 12l-2.300.7-1.200 2.500-1.200-2.500L12 12l2.300-.5z" fill="#ff4d5e" stroke="none"/>', race: '<path d="M4 2v20" stroke-width="3"/><path d="M4 3h16v11H4z" fill="#fff"/><path d="M4 3h5v4H4zM14 3h6v4h-6zM9 7h5v3H9zM4 10h5v4H4zM14 10h6v4h-6z" fill="#1d1333" stroke="none"/>', eye: '<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0z" fill="#fff"/><circle cx="12" cy="12" r="3.500" fill="#1d1333"/>', key: '<circle cx="8" cy="8" r="5" fill="#ffc933"/><path d="m12 12 9 9M17 17l3-3" fill="none" stroke-width="3"/>', search: '<circle cx="10" cy="10" r="6.500" fill="#fff"/><path d="m15 15 6 6" stroke-width="4"/>'
};
export const icon = (n, s = 22) => { const w = h('i.ic'); w.style.width = w.style.height = s + 'px'; w.innerHTML = `<svg viewBox="0 0 24 24" stroke="#1d1333" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[n] || P.star}</svg>`; return w; };
export const money = o => { const e = h('span.money'); for (const k of ['t', 'c', 'g']) if (o && o[k]) e.append(h('b', {}, icon(k, 18), fmt(o[k]))); if (o && o.medal) e.append(h('b', {}, icon('cup', 18), o.medal)); if (!e.children.length) e.append(h('b', {}, 'Free')); return e; };
export function btn(label, fn, cls = '', o = {}) { return h('button.btn' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', ...o, onclick: e => { sfx(cls.includes('ghost') ? 'back' : 'tap'); fn && fn(e); } }, label); }

// ---- stacked panels ----
const stack = []; export const panels = () => stack.length;
export function panel(titleTxt, body, { cls = '', close = true, onclose, foot, ic } = {}) {
  const el = h('div.scrim' + (cls ? '.' + cls : '')), p = { el, close() { const i = stack.indexOf(p); if (i < 0) return; stack.splice(i, 1); el.classList.add('out'); setTimeout(() => el.remove(), 170); onclose && onclose(); emit('panel'); } };
  const bd = h('div.body', {}, body);
  el.append(h('section.panel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titleTxt }, titleTxt && h('header', {}, ic && icon(ic, 26), h('h2', {}, titleTxt), close && h('button.xbtn', { type: 'button', 'aria-label': 'Close', onclick: () => { sfx('back'); p.close(); } }, icon('x', 20))), bd, foot && h('footer', {}, foot)));
  if (close) el.addEventListener('pointerdown', e => { if (e.target === el) { sfx('back'); p.close(); } });
  p.body = bd; p.esc = close; $('#ui').append(el); stack.push(p); sfx('open', 60); emit('panel'); return p;
}
export function closeTop() { const p = stack[stack.length - 1]; if (p && p.esc) { p.close(); return true; } return !!p; }
export const closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };
export function ask(t, body, yes = 'Yes', no = 'Cancel', cls = '') { return new Promise(r => { let done = false; const fin = v => { if (done) return; done = true; p.close(); r(v); }; const p = panel(t, h('div.pad', {}, body), { cls: 'small', foot: [no && btn(no, () => fin(false), 'ghost'), btn(yes, () => fin(true), cls)], onclose: () => fin(false) }); }); }
export function tabs(list, cur, fn) { const w = h('div.tabs', { role: 'tablist' }); list.forEach(([k, l]) => w.append(h('button.tab' + (k === cur ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': String(k === cur), onclick: () => { sfx('tap'); w.querySelectorAll('.tab').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); }); event.currentTarget.classList.add('on'); event.currentTarget.setAttribute('aria-selected', 'true'); fn(k); } }, l))); return w; }
export const bar = (v, col = '#5ac46a', txt) => h('div.bar', {}, h('i', { style: { width: clamp(v * 100, 0, 100) + '%', background: col } }), txt && h('span', {}, txt));

const tq = []; let tb = 0;
export function toast(msg, o = {}) { const e = h('div.toast' + (o.cls ? '.' + o.cls : ''), {}, o.pic || (o.ic && icon(o.ic, 26)), h('div', {}, h('b', {}, msg), o.sub && h('small', {}, o.sub))); $('#toasts').append(e); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 250); }, o.ms || 2600); }

// ---- item bits ----
export function pic(k, size = 72, unknown) { const c = document.createElement('canvas'), d = Math.min(3, devicePixelRatio || 1); c.width = c.height = size * d; c.style.width = c.style.height = size + 'px'; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(sprite(k, size * d > 100 ? 192 : 96), 0, 0, size * d, size * d); if (unknown) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#b9a68c'; x.fillRect(0, 0, 999, 999); } return c; }
export function itemCard(k, o = {}) { const { it, v } = parse(k); const e = h('button.item', { type: 'button', style: { '--r': RCOL[it.r] }, title: nameOf(k), onclick: o.onclick || (() => { sfx('tap'); inspect(k); }) }, pic(k, o.size || 68, o.unknown), h('span.nm', {}, o.unknown ? '???' : nameOf(k)), o.n > 1 && h('em.cnt', {}, 'x' + o.n), o.fresh && h('em.new', {}, 'NEW'), v !== 'n' && h('em.var', {}, VAR[v].n), o.sub && h('small', {}, o.sub)); return e; }
export const rarTag = r => h('span.rar' + (r === 9 ? '.sec' : ''), { style: { background: RCOL[r] } }, RAR[r]);
export let inspect = () => { }; export const setInspect = f => { inspect = f; };
export const face = (look, s = 64, mood, bg) => { const c = portrait(look, s * 2, mood, bg); c.style.width = c.style.height = s + 'px'; c.className = 'face'; return c; };
export function oddsList(o) { return h('div.odds', {}, o.map((p, r) => p > 0 && h('div', {}, rarTag(r), h('span', {}, p < .001 ? (p * 100).toFixed(2) + '%' : (p * 100).toFixed(1) + '%')))); }

// ---- prize reveal: every tier from Epic up has its own scene ----
const FX = {
  4: { bg: ['#4a1f8a', '#2a1050'], n: 14 }, 5: { bg: ['#ff9a1f', '#8a3a10'], n: 18 }, 6: { bg: ['#ff5a4d', '#5a1020'], n: 22 }, 7: { bg: ['#ff4fa8', '#3a0f4a'], n: 26 }, 8: { bg: ['#ffe26a', '#b8741a'], n: 32 }, 9: { bg: ['#0f3a3a', '#05050f'], n: 12 }
};
let shK = '', shC = null; // dark silhouette shown before the reveal
function shade(k) { if (shK === k) return shC; shK = k; shC = document.createElement('canvas'); shC.width = shC.height = 192; const x = shC.getContext('2d'); x.drawImage(sprite(k, 192), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1d1333'; x.fillRect(0, 0, 192, 192); return shC; }
export function reveal(keys, o = {}) {
  keys = [].concat(keys); if (!keys.length) return Promise.resolve(); return new Promise(done => {
    let i = 0, t0 = 0, raf, fx = new Particles(), last = 0; const cv = h('canvas'), nm = h('div.rvname'), el = h('div.reveal', { role: 'dialog', 'aria-label': 'Prize reveal' }, cv, nm); $('#ui').append(el); const x = cv.getContext('2d'), d = Math.min(3, devicePixelRatio || 1);
    const size = () => { cv.width = innerWidth * d; cv.height = innerHeight * d; }; size(); addEventListener('resize', size); const dummy = { el, close() { }, esc: false }; stack.push(dummy);
    const start = () => { t0 = performance.now(); fx.a = []; const { it, v } = parse(keys[i].k || keys[i]); hit = false; nm.replaceChildren(); el.dataset.r = it.r; sfx(it.r >= 4 ? 'reveal' : 'open'); };
    let hit = false; const T = r => [.45, .5, .6, .75, 1.3, 1.5, 1.7, 2, 2.3, 2.8][r];
    const loop = now => {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; const W = innerWidth, H = innerHeight, ent = keys[i], k = ent.k || ent, { it, v } = parse(k), t = (now - t0) / 1000, tt = T(it.r), f = FX[it.r], cx = W / 2, cy = H * .42, S0 = Math.min(W * .62, H * .42, 300);
      x.setTransform(d, 0, 0, d, 0, 0); const g = x.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * .7); g.addColorStop(0, f ? f.bg[0] : '#fff3d6'); g.addColorStop(1, f ? f.bg[1] : RCOL[it.r]); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const p = clamp(t / tt, 0, 1);
      if (it.r === 9) { x.fillStyle = 'rgba(61,240,224,.12)'; for (let q = 0; q < 26; q++) x.fillRect(0, (q * 53 + t * 190) % H, W, 2 + (q % 4) * 2); if (p < 1 && Math.random() < .4) { x.fillStyle = 'rgba(61,240,224,.35)'; x.fillRect(Math.random() * W, Math.random() * H, 160, 6); } }
      else if (it.r === 7) { for (let q = 0; q < 5; q++) { x.strokeStyle = `rgba(255,190,230,${.5 - q * .08})`; x.lineWidth = 10; x.beginPath(); for (let a = 0; a < 40; a++) x.lineTo(a / 39 * W, cy + Math.sin(a * .3 + t * 2 + q) * 60 * (q + 1) * .6); x.stroke(); } }
      else if (it.r === 6) { for (let q = 0; q < 9; q++) { x.strokeStyle = 'rgba(255,216,140,.35)'; x.lineWidth = 6; x.strokeRect(cx - S0 * (.6 + q * .22) + Math.sin(t + q) * 6, cy - S0 * (.6 + q * .22), S0 * (1.2 + q * .44), S0 * (1.2 + q * .44)); } } else rays(x, cx, cy, Math.max(W, H), f ? f.n : 14, 'rgba(255,255,255,.14)', t * .3);
      if (it.r === 8) { rays(x, cx, cy, Math.max(W, H), 12, 'rgba(255,255,255,.22)', -t * .5); x.lineWidth = 12; x.strokeStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(cx, cy, S0 * .68, 0, TAU * p); x.stroke(); }
      if (p < 1) { const s = S0 * (.55 + p * .3), sh = Math.sin(t * 46) * p * 12; x.save(); x.translate(cx + sh, cy); x.rotate(sh * .012); x.drawImage(shade(k), -s / 2, -s / 2, s, s); x.restore(); if (it.r >= 4) { glow(x, cx, cy, S0 * p, '#ffffff', p * .7); if (Math.random() < .5) fx.add({ x: cx + (Math.random() - .5) * S0 * 2.4, y: cy + (Math.random() - .5) * S0 * 2.4, r: 6, life: .5, k: 's', col: RCOL[it.r === 9 ? 8 : it.r] }); } }
      else {
        if (!hit) { hit = true; sfx(it.r >= 7 ? 'mythic' : it.r >= 4 ? 'jackpot' : it.r >= 2 ? 'prize' : 'pop'); fx.burst(cx, cy, 14 + it.r * 9, { v: 320 + it.r * 40, cols: [RCOL[it.r === 9 ? 0 : it.r], '#fff', '#ffc933'] }); if (it.r >= 5) fx.confetti(W, 60 + it.r * 8); label(ent, it, v, k); }
        const q = backOut(clamp((t - tt) / .4, 0, 1)), s = S0 * q, bob = Math.sin(t * 2.4) * 6; if (it.r >= 3) glow(x, cx, cy, S0 * .85, it.r === 9 ? '#3df0e0' : RCOL[it.r], .6); x.save(); x.translate(cx, cy + bob); x.rotate(Math.sin(t * 1.6) * .05); x.imageSmoothingQuality = 'high'; x.drawImage(sprite(k, 384), -s / 2, -s / 2, s, s); x.restore();
        if (t - tt < .16) { x.fillStyle = `rgba(255,255,255,${1 - (t - tt) / .16})`; x.fillRect(0, 0, W, H); }
      }
      fx.update(dt); fx.draw(x);
    };
    const label = (ent, it, v, k) => nm.replaceChildren(rarTag(it.r), h('h2', {}, nameOf(k)), h('p', {}, FAMS[it.fam].n + ' · value ' + fmt(valOf(k)) + (v !== 'n' ? ' · ' + VAR[v].n + ' variant' : '')), (ent.isNew !== undefined ? ent.isNew : o.isNew) && h('em.new', {}, 'New discovery'), h('small', {}, keys.length > 1 ? `${i + 1} of ${keys.length}. Tap to continue` : 'Tap to continue'));
    const next = () => { if (i >= keys.length) return; const { it } = parse(keys[i].k || keys[i]); const t = (performance.now() - t0) / 1000; if (t < T(it.r)) { t0 = performance.now() - T(it.r) * 1000; return; } if (t < T(it.r) + .35) return; if (++i < keys.length) start(); else { cancelAnimationFrame(raf); removeEventListener('resize', size); stack.splice(stack.indexOf(dummy), 1); removeEventListener('keydown', kd); el.remove(); emit('panel'); done(); } };
    const kd = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); next(); } }; addEventListener('keydown', kd, true); el.addEventListener('pointerdown', next); emit('panel'); start(); raf = requestAnimationFrame(loop);
  });
}

// ---- HUD ----
export function hud() {
  const el = $('#hud'); if (!S.started) return; const cur = k => h('b.cur.' + k, { title: { t: 'Tickets', c: 'Coins', g: 'Gems' }[k] }, icon(k, 20), h('span', {}, fmt(S.cur[k]))); const need = xpNeed(S.lvl);
  el.querySelector('.lvl').replaceChildren(h('span.n', { style: { '--p': S.lvl >= 50 ? 1 : S.xp / need } }, h('i', {}, S.lvl)), h('span.who', {}, h('strong', {}, S.name), h('small', {}, title()))); el.querySelector('.curs').replaceChildren(cur('t'), cur('c'), cur('g'));
}
on('cur', hud); on('level', hud);

// ---- on-screen controls ----
export const input = { ax: 0, ay: 0, btn: {}, keys: {} }; let handler = null;
export const setHandler = f => { handler = f; };
const fire = (k, d) => { if (!!input.btn[k] === d) return; input.btn[k] = d; handler && handler(k, d); };
export const press = fire;
export function controls(spec) { // {stick:'xy'|'x', btns:[[key,label,color]]}
  const c = $('#ctl'); c.replaceChildren(); input.ax = input.ay = 0; input.btn = {}; input.sx = input.sy = 0; if (!spec) { c.hidden = true; return; } c.hidden = false; const L = h('div.cl'), R = h('div.cr');
  if (spec.stick) { const nub = h('i'), s = h('div.stick', { 'aria-hidden': 'true' }, nub); let id = null, ox = 0, oy = 0; const mv = e => { const r = s.getBoundingClientRect(), R0 = r.width / 2; let x = (e.clientX - r.left - R0 - ox) / (R0 * .7), y = (e.clientY - r.top - R0 - oy) / (R0 * .7); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } input.sx = Math.abs(x) < .14 ? 0 : x; input.sy = spec.stick === 'x' || Math.abs(y) < .14 ? 0 : y; nub.style.transform = `translate(${x * R0 * .62}px,${(spec.stick === 'x' ? 0 : y) * R0 * .62}px)`; }; const up = () => { id = null; input.sx = input.sy = 0; nub.style.transform = ''; }; s.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { s.setPointerCapture(id); } catch { } const r = s.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; ox = oy = 0; if (Math.hypot(dx, dy) > r.width / 2) { ox = dx; oy = dy; } mv(e); e.preventDefault(); }); s.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); s.addEventListener('pointerup', e => { if (e.pointerId === id) up(); }); s.addEventListener('pointercancel', e => { if (e.pointerId === id) up(); }); L.append(s); }
  (spec.btns || []).forEach(([k, l, col, side]) => { const b = h('button.cbtn', { type: 'button', style: { '--k': col || '#ff4d5e' } }, l); b.dataset.k = k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('dn'); fire(k, true); }); const up = () => { b.classList.remove('dn'); fire(k, false); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', e => e.preventDefault()); (side === 'l' ? L : R).append(b); }); c.append(L, R);
}
const KEY = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ' ': 'a', Enter: 'a', j: 'a', x: 'b', k: 'b', Shift: 'b', c: 'c', l: 'c' };
let keyExtra = null; export const setKeyExtra = f => { keyExtra = f; };
addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input,textarea,select')) return; if (e.key === 'Tab') return; const k = KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (e.key === 'Escape') { if (closeTop()) { sfx('back'); return; } keyExtra && keyExtra('esc'); return; } if (stack.length) return; if (e.target.matches && e.target.matches('button,a') && (e.key === 'Enter' || e.key === ' ') && !document.body.classList.contains('playing')) return; if (k) { e.preventDefault(); if (e.repeat) return; input.keys[k] = true; if (['a', 'b', 'c'].includes(k)) fire(k, true); else handler && handler(k, true); } else if (!e.repeat) keyExtra && keyExtra(e.key.toLowerCase()); });
addEventListener('keyup', e => { const k = KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { input.keys[k] = false; if (['a', 'b', 'c'].includes(k)) fire(k, false); else handler && handler(k, false); } });
addEventListener('blur', () => { input.keys = {}; for (const k in input.btn) fire(k, false); });
export function pollInput() { const K = input.keys; input.ax = clamp((input.sx || 0) + (K.right ? 1 : 0) - (K.left ? 1 : 0), -1, 1); input.ay = clamp((input.sy || 0) + (K.down ? 1 : 0) - (K.up ? 1 : 0), -1, 1); if (stack.length) input.ax = input.ay = 0; }
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
