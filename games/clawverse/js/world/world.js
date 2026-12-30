// The walkable city: camera, player, rival AI, doors, interactions.
import { Pen, INK, TAU, clamp, lerp, rnd, pick, glow, alpha, Particles, canvas, tint } from '../core/draw.js';
import { S, on, emit, stat, touch, event } from '../core/state.js';
import { input, pollInput, panels, toast, controls, setHandler, $, icon, isTouch, h } from '../core/ui.js';
import { sfx, music } from '../core/audio.js';
import { ROOM, ROOMS, doorsOf, route } from './rooms.js';
import { drawMachine, drawProp, bakeRoom, dropBake, isFlat, HARD, SIZE, cfgOf } from './scenery.js';
import { CAST, NPC, STAFF, person, frame } from '../data/people.js';
import { npcEvent, befriend, remember, npc } from '../data/npcs.js';
import { parse, RAR } from '../data/items.js';
import { sprite } from '../data/itemart.js';

const CELL = 36;
export const W = { room: null, r: null, ms: [], doors: [], cam: { x: 0, y: 0, z: 1 }, p: { x: 0, y: 0, dir: 'd', t: 0, walk: false, act: '', mood: '' }, actors: [], t: 0, near: null, path: null, want: null, fx: new Particles(), busy: false };
let grid, gw, gh, api = {}, wx = [], glowC = {};
export const setApi = o => { api = o; };
export const unlocked = r => S.sandbox || (S.lvl >= r.lvl && (!r.secret || S.secrets[r.id]));
export const HOMEITEMS = { plant: ['Potted plant', 60], sofa: ['Red sofa', 180, '#ff5a78'], tv: ['Retro TV', 260], lamp2: ['Floor lamp', 80], balloons: ['Balloon bunch', 90], jukebox: ['Jukebox', 900], statue: ['Golden claw statue', 1800], crystals: ['Crystal cluster', 700], shelf: ['Bookshelf', 220], snack: ['Snack machine', 650], plushpile: ['Plush pile', 400], candles: ['Candles', 120], fire: ['Fireplace', 1200], fountain: ['Indoor fountain', 2400] };
export const HOMESLOTS = [[330, 640], [560, 640], [860, 640], [1090, 640], [330, 830], [560, 830], [860, 830], [1090, 830]];
export const MINESLOTS = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) MINESLOTS.push([290 + i * 225, 470 + j * 250]);
export const DENSLOTS = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) DENSLOTS.push([250 + i * 200, 400 + j * 300]);

export function machinesOf(r) {
  const o = r.m.map(([kind, id, x, y]) => ({ kind, id, x, y, busy: 0 }));
  if (r.mine && S.biz.own) S.biz.m.forEach((m, i) => { const [x, y] = MINESLOTS[m.s]; o.push({ kind: m.k, id: m.id, x, y, busy: 0, own: i }); }); if (r.den) S.home.den.forEach((m, i) => { const [x, y] = DENSLOTS[m.s]; o.push({ kind: m.k, id: m.id, x, y, busy: 0, den: i }); }); return o;
}
function propsOf(r) { const p = [...r.p]; if (r.home) for (const s in S.home.items) { const k = S.home.items[s], [x, y] = HOMESLOTS[s]; p.push([k, x, y, HOMEITEMS[k][2]].filter(q => q !== undefined)); } if (r.mine) for (const k in S.biz.deco) if (S.biz.deco[k]) p.push(...{ plants: [['plant', 80, 620], ['plant', 1620, 620], ['plant', 80, 980]], snack: [['snack', 1590, 860]], music: [['jukebox', 110, 480]], lights: [['bunting', 0, 0]], statue: [['statue', 850, 590]] }[k] || []); return p; }

export function enter(id, x, y, quiet) {
  const r = ROOM[id]; W.room = id; W.r = r; W.ms = machinesOf(r); W.props = propsOf(r); W.doors = doorsOf(id); W.path = W.want = null; W.near = null; W.fx.a = [];
  W.staff = r.staff.filter(s => STAFF[s[0]]).map(([k, sx, sy]) => ({ staff: k, look: STAFF[k].look, x: sx, y: sy, t: rnd(1) }));
  W.p.x = x === undefined ? r.w / 2 : x; W.p.y = y === undefined ? r.h - 90 : y; mkGrid(r); const f = free(W.p.x, W.p.y); W.p.x = f[0]; W.p.y = f[1];
  S.room = id; S.found[id] = 1; stat('room:' + id, S.stats['room:' + id] ? 0 : 1); touch(); music(r.mus); setLoc(); snap(); wx = [];
  for (const a of W.actors) if (a.room === id) { const q = free(rnd(200, r.w - 200), rnd(r.wall + 150, r.h - 120)); a.x = q[0]; a.y = q[1]; a.path = null; a.st = 'idle'; a.w = rnd(1, 3); }
  if (r.dark) toast('It is very quiet down here.', { ic: 'key' });
}
export const refresh = () => { const { x, y } = W.p; dropBake(); enter(W.room, x, y); };
function setLoc() { const l = $('#loc'); l.textContent = W.r.n; }
function mkGrid(r) {
  gw = Math.ceil(r.w / CELL); gh = Math.ceil(r.h / CELL); grid = new Uint8Array(gw * gh); W.solid = [];
  for (const m of W.ms) { const w = SIZE[m.kind][0] * .92; W.solid.push([m.x - w / 2, m.y - 38, w, 42]); } for (const p of W.props) { if (isFlat(p[0]) || !HARD[p[0]]) continue; const w = HARD[p[0]], hh = p[0] === 'fountain' ? 80 : p[0] === 'carousel' ? 60 : 30; W.solid.push([p[1] - w / 2, p[2] - hh, w, hh + 4]); } for (const s of W.staff) W.solid.push([s.x - 22, s.y - 18, 44, 22]);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (hits(i * CELL + CELL / 2, j * CELL + CELL / 2, 14)) grid[j * gw + i] = 1;
}
function hits(x, y, m = 12) { const r = W.r; if (y < r.wall + 14 || y > r.h - 16 || x < 20 || x > r.w - 20) return true; for (const s of W.solid) if (x > s[0] - m && x < s[0] + s[2] + m && y > s[1] - m * .5 && y < s[1] + s[3] + m * .7) return true; return false; }
function free(x, y) { if (!hits(x, y)) return [x, y]; for (let d = 1; d < 16; d++) for (let a = 0; a < 12; a++) { const X = x + Math.cos(a * TAU / 12) * d * 20, Y = y + Math.sin(a * TAU / 12) * d * 20; if (!hits(X, Y)) return [X, Y]; } return [x, y]; }
export function findPath(x0, y0, x1, y1) {
  const c = (x, y) => clamp(Math.floor(y / CELL), 0, gh - 1) * gw + clamp(Math.floor(x / CELL), 0, gw - 1); let a = c(x0, y0), b = c(x1, y1); const from = new Int32Array(gw * gh).fill(-1), q = [a]; from[a] = a; let best = a, bd = 1e9; const bx = b % gw, byy = Math.floor(b / gw);
  for (let i = 0; i < q.length; i++) { const n = q[i]; const nx = n % gw, ny = Math.floor(n / gw), d = Math.hypot(nx - bx, ny - byy); if (d < bd) { bd = d; best = n; } if (n === b) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = nx + dx, Y = ny + dy, k = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gh || from[k] >= 0 || grid[k]) continue; if (dx && dy && (grid[ny * gw + X] || grid[Y * gw + nx])) continue; from[k] = n; q.push(k); } }
  const out = []; let n = best; while (n !== a && out.length < 400) { out.unshift([n % gw * CELL + CELL / 2, Math.floor(n / gw) * CELL + CELL / 2]); n = from[n]; } if (best === b) out.push([x1, y1]); return out;
}
const spot = m => [m.x, m.y + 34];

// ------------------------------------------------ rivals
const GOALROOMS = { claw: ['claw', 'premium'], cards: ['cards'], race: ['race'], capsule: ['capsule'], box: ['box'], wheel: ['spin'], pusher: ['carnival'], dance: ['classic', 'retro'] };
export function initActors() { W.actors = CAST.map((c, i) => ({ id: c.id, c, look: c.look, room: pick(['reception', 'claw', 'classic', 'carnival', 'plaza', 'prize', 'entrance', 'capsule', 'skill', 'market', 'retro', 'grounds', 'cards', 'race', 'museum', 'expo']), x: 400, y: 500, dir: 'd', t: rnd(1), st: 'idle', w: rnd(0, 5), sp: 88 + c.skill * 46, off: rnd(2, 12), bub: null })); }
function goal(a) {
  const c = a.c, q = Math.random(); let room; const g = GOALROOMS[c.game]; const home = ROOMS.find(r => r.m.some(m => m[1] === c.game));
  if (q < .34) room = g ? pick(g) : home ? home.id : 'claw'; else if (q < .46) room = 'market'; else if (q < .56) room = 'prize'; else if (q < .68) room = pick(['plaza', 'grounds', 'entrance']); else if (q < .76 && S.biz.own && S.biz.m.length) room = 'mine'; else if (q < .8 && hearts4(c.id)) room = 'home'; else room = pick(['claw', 'classic', 'carnival', 'capsule', 'skill', 'spin', 'museum', 'expo', 'retro', 'cards', 'box', 'race', 'reception']); if (c.id === 'sable' && q < .6) room = 'under'; if (S.tour.cur) room = q < .4 ? 'reception' : room; a.goal = room;
}
const hearts4 = id => S.npc[id] && S.npc[id].f >= 60;
function say(a, s, ms = 3, item) { a.bub = { s, t: ms, item }; }
function step(a, dt) {
  a.t += dt * 1.15; if (a.bub && (a.bub.t -= dt) < 0) a.bub = null; if (a.st === 'idle') { a.walk = false; a.act = a.act === 'play' ? '' : a.act; if ((a.w -= dt) < 0) { a.act = ''; a.mood = ''; plan(a); } return; }
  if (a.st === 'play') { a.w -= dt; if (a.m) a.m.busy = .2; if (a.w < 0) { const e = npcEvent(a.id, a.m ? a.m.kind : 'cab'); a.act = e[1] === 'happy' || e[1] === 'wow' ? 'cheer' : ''; a.mood = e[1]; a.dir = 'd'; say(a, e[0], 2.8, e[2]); if (e[2] && parse(e[2]).it.r >= 4) react(a, `Nice one, ${a.c.name}!`); a.m = null; a.st = 'idle'; a.w = rnd(2, 4.5); emit('npcplay', a); } return; }
  if (a.st === 'walk') { const n = a.path && a.path[0]; if (!n) { arrive(a); return; } const dx = n[0] - a.x, dy = n[1] - a.y, d = Math.hypot(dx, dy), v = a.sp * dt; a.walk = true; if (d < v + 2) { a.path.shift(); if (!a.path.length) arrive(a); return; } a.x += dx / d * v; a.y += dy / d * v; a.dir = Math.abs(dx) > Math.abs(dy) * 1.1 ? 's' : dy < 0 ? 'u' : 'd'; a.flip = dx < 0; a.stuck = (a.stuck || 0) + dt; if (a.stuck > 25) { a.st = 'idle'; a.w = 1; a.stuck = 0; } }
}
function plan(a) {
  a.stuck = 0; const rm = ROOM[a.room], bored = Math.random();
  if (a.goal && a.goal !== a.room) { const r = route(a.room, a.goal), next = r[1], d = W.doors.find(d => d.to === next); if (d) { a.next = d; walkTo(a, d.x, d.side === 'n' ? d.y + 20 : d.side === 's' ? d.y - 6 : d.y); return; } a.goal = null; }
  if (bored < .52) { const L = W.ms.filter(m => !m.busy && !['homeobj', 'exhibit', 'desk'].includes(m.kind) && !W.actors.some(o => o !== a && o.m === m)); const m = L.length && pick(L); if (m) { a.m = m; walkTo(a, m.x + rnd(-14, 14), m.y + 32); return; } }
  if (bored < .68) { goal(a); if (a.goal !== a.room) return plan(a); } if (bored < .8) { say(a, pick(a.c.lines), 3.6); a.st = 'idle'; a.w = 4; a.act = pick(['wave', 'think', '', 'dance']); return; }
  a.m = null; walkTo(a, rnd(120, rm.w - 120), rnd(rm.wall + 130, rm.h - 100));
}
function walkTo(a, x, y) { a.path = findPath(a.x, a.y, x, y); a.st = 'walk'; a.act = ''; }
function arrive(a) { a.walk = false; a.stuck = 0; if (a.next) { const d = a.next; a.next = null; if (Math.hypot(a.x - d.x, a.y - d.y) < 130) { a.room = d.to; a.x = d.tx; a.y = d.ty; a.off = rnd(2, 6); a.st = 'idle'; a.w = .2; return; } } if (a.m) { a.st = 'play'; a.act = 'play'; a.dir = 'u'; a.w = rnd(4, 8); a.x = a.m.x; return; } a.st = 'idle'; a.w = rnd(1, 4); }
function offstage(a, dt) { if ((a.off -= dt) > 0) return; a.off = rnd(5, 13); if (a.goal && a.goal !== a.room) { const r = route(a.room, a.goal); a.room = r[1] || a.room; if (a.room === W.room) { const d = W.doors.find(d => d.to === r[0]); if (d) { a.x = d.x + (d.side === 'w' ? 60 : d.side === 'e' ? -60 : 0); a.y = d.y + (d.side === 'n' ? 60 : d.side === 's' ? -40 : 0); } a.st = 'idle'; a.w = .1; } return; } if (Math.random() < .5) { const k = pick(ROOM[a.room].m.map(m => m[0]).concat('cab')); npcEvent(a.id, k); if (a.room === 'mine') emit('npcplay', a); } else goal(a); }
function react(src, line) { W.actors.filter(a => a !== src && a.room === W.room && a.st !== 'play').slice(0, 3).forEach((a, i) => { a.mood = 'wow'; a.act = 'cheer'; a.st = 'idle'; a.w = 2.5; a.dir = 'd'; if (i === 0) say(a, line, 2.6); }); }
on('item', ({ it, k }) => { if (!W.r) return; if (it.r >= 4) { react(null, it.r >= 7 ? `A ${RAR[it.r]}?! Everybody look!` : `Whoa, a ${RAR[it.r]}!`); W.actors.filter(a => a.room === W.room).forEach(a => { if (S.npc[a.id]) remember(a.id, 'rare', it.n); }); } });

// ------------------------------------------------ player
export function emote(k) { W.p.act = k === 'heart' ? 'cheer' : k; W.p.emT = 2.2; W.p.mood = 'happy'; if (k === 'heart') W.fx.burst(W.p.x, W.p.y - 100, 10, { cols: ['#ff5a78', '#ff8fc0'], k: 'c' }); stat('emote'); W.actors.filter(a => a.room === W.room && Math.hypot(a.x - W.p.x, a.y - W.p.y) < 230 && a.st !== 'play').forEach(a => { a.act = k === 'think' ? 'think' : k === 'heart' ? 'cheer' : k; a.mood = 'happy'; a.st = 'idle'; a.w = 2.2; a.dir = 'd'; if (npc(a.id).em !== new Date().toDateString()) { npc(a.id).em = new Date().toDateString(); befriend(a.id, 2); remember(a.id, 'emote', ''); } }); }
export function walkPlayer(x, y, want) { W.path = findPath(W.p.x, W.p.y, x, y); W.want = want || null; if (!W.path.length && want) act(); }
function go(d) {
  const r = ROOM[d.to]; if (W.busy) return; if (d.secret && !S.secrets.under) return;
  if (!unlocked(r)) { if (!W.lockT || W.t - W.lockT > 2) { W.lockT = W.t; sfx('no'); toast(r.n + ' is locked', { ic: 'lock', sub: 'Opens at level ' + r.lvl }); } W.path = null; W.p.x += d.side === 'w' ? 26 : d.side === 'e' ? -26 : 0; W.p.y += d.side === 'n' ? 26 : d.side === 's' ? -26 : 0; return; }
  if (r.mine && !S.biz.own) { W.p.y += 40; W.path = null; api.buyBiz(); return; } wipe(() => enter(d.to, d.tx, d.ty));
}
export function wipe(fn) { W.busy = true; const w = $('#wipe'), a = w.animate([{ clipPath: 'circle(0 at 50% 50%)' }, { clipPath: 'circle(150% at 50% 50%)' }], { duration: 230, fill: 'forwards', easing: 'ease-in' }); a.onfinish = () => { fn(); const b = w.animate([{ clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0 at 50% 50%)' }], { duration: 300, fill: 'forwards', easing: 'ease-out' }); a.cancel(); b.onfinish = () => { b.cancel(); }; W.busy = false; }; }
export function act() {
  const n = W.near; if (!n || W.busy || panels()) return; W.path = null; sfx('tap');
  if (n.sec) { S.secrets.under = 1; stat('secret'); sfx('mythic'); W.fx.burst(n.x, n.y, 30); dropBake(); toast('The panel swings open', { cls: 'gold', ic: 'key', sub: 'Secret Underground Arcade found' }); touch(); W.near = null; return; }
  if (n.a) { const a = n.a; if (a.st === 'play') { a.st = 'idle'; a.m = null; } a.st = 'idle'; a.w = 6; a.dir = 'd'; a.walk = false; a.act = 'wave'; api.talk(a); return; } if (n.staff) { api.staff(n.staff); return; } api.use(n.m);
}
function findNear() {
  const p = W.p; let b = null, bd = 1e9; for (const m of W.ms) { const w = SIZE[m.kind][0] / 2, d = Math.hypot(Math.max(0, Math.abs(p.x - m.x) - w * .55), p.y - m.y - 26); if (d < 62 && p.y > m.y - 8 && d < bd) { bd = d; b = { m, x: m.x, y: m.y, key: m.kind + m.id }; } }
  for (const a of W.actors) if (a.room === W.room) { const d = Math.hypot(p.x - a.x, p.y - a.y) + 8; if (d < 74 && d < bd) { bd = d; b = { a, x: a.x, y: a.y, key: a.id }; } } for (const s of W.staff) { const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < 100 && d < bd) { bd = d; b = { staff: s.staff, x: s.x, y: s.y, key: s.staff }; } }
  if (W.room === 'retro' && !S.secrets.under) { const d = W.doors.find(d => d.secret); if (Math.hypot(p.x - d.x, p.y - d.y) < 95) b = { sec: 1, x: d.x, y: d.y, key: 'sec' }; }
  const k = b ? b.key : ''; if (k !== (W.near ? W.near.key : '')) { W.near = b; showAct(b); } else if (b) W.near = b;
}
function showAct(b) { const e = $('#act'); if (!b) { e.hidden = true; return; } const [t, s] = b.sec ? ['Loose panel', 'Push it'] : b.a ? [b.a.c.name, b.a.chal ? 'Wants to challenge you' : b.a.offer ? 'Has a trade for you' : 'Talk'] : b.staff ? [STAFF[b.staff].name, 'Talk'] : api.describe(b.m); e.replaceChildren(h('kbd', {}, isTouch() ? 'GO' : 'E'), h('span', {}, t, h('small', {}, s))); e.hidden = false; }
export const relabel = () => { const n = W.near; W.near = null; $('#act').hidden = true; if (n) findNear(); };

let vg = null, vgk = '';
export const scene = {
  smooth: true,
  enter() { document.body.classList.remove('playing'); $('#hud').hidden = $('#side').hidden = $('#loc').hidden = false; $('#quest').hidden = false; const G = [['games', 'GAMES', '#ff4d5e']]; controls(isTouch() ? { stick: 'xy', btns: G } : { btns: G }); setHandler((k, d) => { if (k === 'a' && d) act(); if (k === 'games' && !d && !panels() && !W.busy) emit('quick'); }); music(W.r.mus); W.near = null; $('#act').hidden = true; api.hud(); },
  exit() { $('#hud').hidden = $('#side').hidden = $('#loc').hidden = $('#act').hidden = $('#quest').hidden = true; W.path = null; },
  key(k) { if (k === 'e') act(); else api.key(k); },
  pointer(type, x, y) { if (type !== 'down' || panels() || W.busy) return; const c = W.cam, X = (x - W.sw / 2) / c.z + c.x, Y = (y - W.sh / 2) / c.z + c.y;
    for (const a of W.actors) if (a.room === W.room && Math.abs(X - a.x) < 28 && Y < a.y + 8 && Y > a.y - 100) { if (Math.hypot(a.x - W.p.x, a.y - W.p.y) < 80) { W.near = { a, key: a.id }; return act(); } a.st = 'idle'; a.w = 5; a.m = null; walkPlayer(a.x + (W.p.x < a.x ? -50 : 50), a.y + 6, a.id); return; }
    const hit = W.ms.filter(m => Math.abs(X - m.x) < SIZE[m.kind][0] / 2 && Y < m.y + 8 && Y > m.y - SIZE[m.kind][1]).sort((a, b) => b.y - a.y)[0]; if (hit) { if (W.near && W.near.m === hit) return act(); const [sx, sy] = spot(hit); return walkPlayer(sx, sy, hit.kind + hit.id); }
    const d = W.doors.find(d => Math.hypot(X - d.x, Y - d.y + (d.side === 'n' ? 60 : 0)) < 80); if (d) { if (d.secret && !S.secrets.under) return walkPlayer(d.x, d.y + 40, 'sec'); return walkPlayer(d.x, d.y, null); } W.fx.add({ x: X, y: Y, k: 'o', r: 4, life: .4, col: '#fff' }); walkPlayer(X, Y); },
  update(dt) {
    W.t += dt; pollInput(); const p = W.p, r = W.r; let vx = input.ax, vy = input.ay; if (W.busy) vx = vy = 0; if (vx || vy) { W.path = null; W.want = null; }
    else if (W.path && W.path.length && !panels()) { const n = W.path[0], dx = n[0] - p.x, dy = n[1] - p.y, d = Math.hypot(dx, dy); if (d < 9) { W.path.shift(); if (!W.path.length && W.want) { findNear(); if (W.near && W.near.key === W.want) act(); W.want = null; } } else { vx = dx / d; vy = dy / d; } }
    const m = Math.hypot(vx, vy); p.walk = m > .1; const sp = (185 + (S.ups.shoes || 0) * 28) * Math.min(1, m); if (p.walk) { p.act = ''; p.mood = ''; const ux = vx / m, uy = vy / m; const nx = p.x + ux * sp * dt, ny = p.y + uy * sp * dt; if (!hits(nx, p.y)) p.x = nx; if (!hits(p.x, ny)) p.y = ny; p.dir = Math.abs(vx) > Math.abs(vy) * 1.05 ? 's' : vy < 0 ? 'u' : 'd'; p.flip = vx < 0; p.dist = (p.dist || 0) + sp * dt; if (p.dist > 400) { stat('walk', 4); p.dist = 0; } }
    p.t += dt * (p.walk ? 1.35 : .35); if (p.emT) { p.emT -= dt; if (p.emT <= 0) { p.emT = 0; p.act = p.mood = ''; } }
    for (const a of W.actors) a.room === W.room ? step(a, dt) : offstage(a, dt); for (const m of W.ms) if (m.busy > 0) m.busy -= dt; for (const s of W.staff) s.t += dt * .3;
    if (!W.busy && !panels()) for (const d of W.doors) { const nx = d.side === 'n' || d.side === 's'; if (nx ? Math.abs(p.x - d.x) < 48 && (d.side === 'n' ? p.y < r.wall + 34 : p.y > r.h - 42) : Math.abs(p.y - d.y) < 60 && (d.side === 'w' ? p.x < 42 : p.x > r.w - 42)) { if (d.secret && !S.secrets.under) continue; go(d); break; } }
    findNear(); W.fx.update(dt); flavour(dt); const c = W.cam; const k = 1 - Math.exp(-dt * 7); c.x = lerp(c.x, W.tx(), k); c.y = lerp(c.y, W.ty(), k);
  },
  draw(ctx, w, hh) {
    if (W.sw !== w || W.sh !== hh) { W.sw = w; W.sh = hh; snap(); } const c = W.cam, r = W.r, p = new Pen(ctx, 3); ctx.fillStyle = r.light || '#1d1333'; ctx.fillRect(0, 0, w, hh); ctx.save(); ctx.translate(w / 2, hh / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); if (r.out) { ctx.fillStyle = '#1a1440'; ctx.fillRect(-400, -500, r.w + 800, 502); }
    ctx.drawImage(bakeRoom(r, W.doors, c.z * (window.devicePixelRatio || 1)), 0, 0, r.w, r.h); const x0 = c.x - w / 2 / c.z - 150, x1 = c.x + w / 2 / c.z + 150, y0 = c.y - hh / 2 / c.z - 60, y1 = c.y + hh / 2 / c.z + 260, vis = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
    for (const m of W.ms) if (vis(m.x, m.y)) { const col = (cfgOf(m.kind, m.id) || {}).col || '#ffc933'; ctx.globalAlpha = r.dark ? .8 : r.light ? .62 : .3; ctx.drawImage(gl(col), m.x - 130, m.y - 50, 260, 110); ctx.globalAlpha = 1; }
    const L = []; for (const m of W.ms) if (vis(m.x, m.y)) L.push([m.y, 0, m]); for (const q of W.props) if (!isFlat(q[0]) && (vis(q[1], q[2]) || q[0] === 'beltline' || q[0] === 'ferris')) L.push([q[2], 1, q]); for (const a of W.actors) if (a.room === W.room && vis(a.x, a.y)) L.push([a.y, 2, a]); for (const s of W.staff) if (vis(s.x, s.y)) L.push([s.y, 2, s]); L.push([W.p.y, 3, W.p]); L.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of L) { if (k === 0) { drawMachine(ctx, o, W.t); if (o.kind === 'expo') ctx.drawImage(sprite(api.expo(+o.id), 192), o.x - 44, o.y - 136 + Math.sin(W.t * 2 + +o.id) * 3, 88, 88); } else if (k === 1) drawProp(ctx, o, W.t); else { const lift = o.walk ? 1 - Math.abs(Math.sin((o.t || 0) * TAU)) * .16 : 1; ctx.fillStyle = 'rgba(14,6,36,.16)'; ctx.beginPath(); ctx.ellipse(o.x - 9, o.y + 5, 34, 10, .16, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(14,6,36,.32)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, 21 * lift, 7 * lift, 0, 0, TAU); ctx.fill(); person(ctx, k === 3 ? S.look : o.look, o.x, o.y, { dir: o.dir || 'd', t: o.t % 1, walk: o.walk, act: o.act, mood: o.mood, flip: o.dir === 's' && o.flip }); if (r.den || r.home) continue; } }
    for (const d of W.doors) if (!(d.secret && !S.secrets.under) && vis(d.x, d.y)) { const to = ROOM[d.to], lk = !unlocked(to), s = lk ? `${to.n}  LV ${to.lvl}` : to.n; if (d.side === 'n') { const L = ['']; for (const q of s.split(' ').filter(Boolean)) { if ((L[L.length - 1] + q).length > 9 && L[L.length - 1]) L.push(''); L[L.length - 1] += q + ' '; } L.forEach((l, i) => p.t(l.trim(), d.x, 88 + (i - (L.length - 1) / 2) * 20, 18, lk ? '#ffb3b3' : '#ffe9a0', { lw: 0, max: 90 })); continue; } const [x, y, al] = d.side === 's' ? [d.x, r.h - 52, 'center'] : d.side === 'w' ? [44, d.y - 82, 'left'] : [r.w - 44, d.y - 82, 'right']; p.t(s, x, y + 2, 19, lk ? '#ffb3b3' : '#fff', { align: al }); }
    if (W.near) { const n = W.near, y = (n.m ? n.y - SIZE[n.m.kind][1] : n.y - 112) - 16 + Math.sin(W.t * 6) * 5; p.p([n.x - 13, y - 14, n.x + 13, y - 14, n.x, y + 4], '#ffc933'); }
    for (const a of W.actors) if (a.room === W.room && vis(a.x, a.y)) { if (a.chal && !a.bub) p.t('!', a.x, a.y - 122 + Math.sin(W.t * 7) * 4, 32, '#ff4d5e'); else if (a.offer && !a.bub) { p.c(a.x, a.y - 122, 14, '#fff'); p.t('?', a.x, a.y - 121, 19, '#19a59b', { lw: 0 }); } if (a.bub) bubble(p, a); }
    // dust hanging in the lamplight
    if (!r.out) for (let i = 0; i < 30; i++) { const X = x0 + (((i * 211 + W.t * (6 + i % 7)) % (x1 - x0)) + (x1 - x0)) % (x1 - x0), Y = y0 + (((i * 97 - W.t * (7 + i % 6) + Math.sin(W.t * .7 + i) * 12) % (y1 - y0)) + (y1 - y0)) % (y1 - y0); ctx.fillStyle = `rgba(255,244,210,${.1 + .16 * Math.abs(Math.sin(W.t * .9 + i * 1.7))})`; ctx.beginPath(); ctx.arc(X, Y, 1.3 + i % 3 * .7, 0, TAU); ctx.fill(); }
    W.fx.draw(ctx); ctx.restore(); if (!vg || vgk !== w + 'x' + hh) { vgk = w + 'x' + hh; vg = ctx.createRadialGradient(w / 2, hh * .5, Math.min(w, hh) * .45, w / 2, hh * .5, Math.hypot(w, hh) * .56); vg.addColorStop(0, 'rgba(16,6,40,0)'); vg.addColorStop(1, 'rgba(16,6,40,.34)'); } ctx.fillStyle = vg; ctx.fillRect(0, 0, w, hh); if (r.dark) { const px = (W.p.x - c.x) * c.z + w / 2, py = (W.p.y - 50 - c.y) * c.z + hh / 2, g = ctx.createRadialGradient(px, py, 60, px, py, 420); g.addColorStop(0, 'rgba(8,4,24,0)'); g.addColorStop(1, `rgba(8,4,24,${r.dark})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh); } weather(ctx, w, hh);
  }
};
function bubble(p, a) { const s = a.bub.s, x = p.x; x.font = '600 15px "Baloo 2", sans-serif'; const words = s.split(' '), L = ['']; for (const q of words) { if (x.measureText(L[L.length - 1] + q).width > 170) L.push(''); L[L.length - 1] += q + ' '; } const w = Math.max(...L.map(l => x.measureText(l).width)) + 18, hh = L.length * 18 + 12, it = a.bub.item ? 42 : 0, bx = a.x - w / 2, y = a.y - 122 - hh - it; p.r(bx, y, w, hh + it, 11, '#fff', null, 2.6); p.p([a.x - 7, y + hh + it - 1.5, a.x + 7, y + hh + it - 1.5, a.x, y + hh + it + 9], '#fff', null, 2.6); x.fillStyle = '#fff'; x.fillRect(a.x - 6, y + hh + it - 4, 12, 4); if (it) x.drawImage(sprite(a.bub.item, 96), a.x - 21, y + 3, 42, 42); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l.trim(), a.x, y + it + 15 + i * 18)); }
function gl(col) { if (!glowC[col]) { const c = glowC[col] = canvas(130, 64), x = c.getContext('2d'); x.scale(1, .49); glow(x, 65, 65, 65, tint(col, 12), .9); } return glowC[col]; }
let flT = 6; function flavour(dt) { if ((flT -= dt) > 0) return; flT = rnd(7, 14); const near = W.actors.filter(a => a.room === W.room && a.st !== 'play' && Math.hypot(a.x - W.p.x, a.y - W.p.y) < 420); for (const a of W.actors) { a.chal = false; a.offer = false; } const a = near.length && pick(near); if (!a) return; if (['comp', 'champ', 'pro'].includes(a.c.kind) && Math.random() < .6) { a.chal = true; say(a, pick(['Hey! You and me. One game.', 'Think you can beat me?', 'I have been looking for a rival.']), 4); } else if (['trade', 'coll', 'friend'].includes(a.c.kind) && Object.keys(S.inv).length > 3) { a.offer = true; say(a, pick(['Got a second? I have a trade for you.', 'I think you own something I want.']), 4); } }
function snap() { const r = W.r; if (!r) return; if (!W.sw) { W.sw = innerWidth; W.sh = innerHeight; } const c = W.cam; c.z = clamp(Math.max(W.sw / 1280, Math.min(W.sh / 860, W.sw / 500)), .5, 1.7); const vw = W.sw / c.z, vh = W.sh / c.z, sky = r.out ? 60 : 24; W.tx = () => r.w < vw ? r.w / 2 : clamp(W.p.x, vw / 2 - 10, r.w - vw / 2 + 10); W.ty = () => { const T = 90 / c.z + 10, B = isTouch() && W.sh > W.sw ? 120 : 10; return r.h + T + B < vh ? r.h / 2 - T / 2 + B / 2 : clamp(W.p.y - 60, vh / 2 - T, r.h - vh / 2 + B); }; c.x = W.tx(); c.y = W.ty(); }
function weather(ctx, w, hh) { if (!W.r.out || S.set.quality === 'low') return; const e = event(), n = 46; if (!wx.length) for (let i = 0; i < n; i++) wx.push([Math.random(), Math.random(), rnd(.5, 1.2), rnd(TAU)]); for (const q of wx) { const s = q[2], y = ((q[1] + W.t * .06 * s) % 1) * hh, x = ((q[0] + Math.sin(W.t * .5 + q[3]) * .02 + 1) % 1) * w; ctx.fillStyle = e.part === 'snow' ? 'rgba(255,255,255,.85)' : alpha(e.col[Math.floor(q[3]) % 2], .85); if (e.part === 'snow') { ctx.beginPath(); ctx.arc(x, y, 2.6 * s, 0, TAU); ctx.fill(); } else { ctx.save(); ctx.translate(x, y); ctx.rotate(W.t * s + q[3]); ctx.fillRect(-4 * s, -2.4 * s, 8 * s, 5 * s); ctx.restore(); } } }
on('level', () => { dropBake(); });
export function minimap(c) { const x = c.getContext('2d'), r = W.r; if (!r) return; const k = Math.min(c.width / r.w, c.height / r.h), ox = (c.width - r.w * k) / 2, oy = (c.height - r.h * k) / 2; x.fillStyle = '#1d1333'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = tint(r.floor[1], 0); x.fillRect(ox, oy + r.wall * k, r.w * k, (r.h - r.wall) * k); x.fillStyle = r.wallS[1]; x.fillRect(ox, oy, r.w * k, r.wall * k); for (const m of W.ms) { x.fillStyle = '#ffc933'; x.fillRect(ox + m.x * k - 3, oy + m.y * k - 4, 6, 5); } x.fillStyle = '#fff'; for (const d of W.doors) if (!d.secret || S.secrets.under) x.fillRect(ox + d.x * k - 4, oy + d.y * k - 3, 8, 6); for (const a of W.actors) if (a.room === W.room) { x.fillStyle = a.chal ? '#ff4d5e' : '#19c7c0'; x.beginPath(); x.arc(ox + a.x * k, oy + a.y * k, 3, 0, TAU); x.fill(); } x.fillStyle = '#ff4d5e'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(ox + W.p.x * k, oy + W.p.y * k, 5, 0, TAU); x.fill(); x.stroke(); }
