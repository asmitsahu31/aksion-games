// Player state, saving (3 slots, autosave, optional cloud copy), currencies, XP and events.
import { clamp } from './draw.js';

export const S = {};                    // live state, filled by newGame / loadSlot
let slot = 0, cloud = null, cloudReady = false, dirty = false;
const KEY = i => 'clawverse.slot' + i;
const subs = {};
export const on = (e, f) => { (subs[e] = subs[e] || []).push(f); };
export const emit = (e, d) => { (subs[e] || []).forEach(f => f(d)); };

const DEFAULT = () => ({
  v: 2, name: 'Player', started: true, savedAt: 0, sec: 0, lvl: 1, xp: 0,
  cur: { t: 60, c: 400, g: 5 }, log: [],
  inv: {}, seen: {}, fresh: {}, fav: {}, vseen: {},
  stats: {}, best: {}, medals: {}, ups: {}, keys: { wood: 1 },
  look: { skin: '#e8a874', hair: 'messy', hairC: '#2b1a3d', top: 'hoodie', topC: '#ff4d5e', leg: '#2f3a6b', shoe: '#ffffff', hat: '', glass: '', bag: '', walk: 'bounce', eye: '#7a4524', build: 'norm' },
  cos: { 'hair:messy': 1, 'hair:short': 1, 'hair:bob': 1, 'hair:pony': 1, 'hair:curly': 1, 'top:hoodie': 1, 'top:tee': 1, 'top:jacket': 1, 'walk:bounce': 1, 'emote:wave': 1, 'emote:cheer': 1, 'skin:classic': 1 },
  clawSkin: 'classic', attach: '',
  miss: { day: '', daily: [], week: '', weekly: [], ev: '', event: [], done: {} }, ach: {},
  npc: {}, tour: { won: {}, played: {}, cur: null }, trades: [], auctions: [], aucDay: '',
  set: { music: .5, sfx: .8, mute: false, shake: true, quality: 'high' },
  room: 'entrance', x: 700, y: 420, found: { entrance: 1 }, secrets: {},
  deck: [], daily: { last: '', streak: 0, week: '' }, spin: { day: '' }, stock: { day: '', sold: {} },
  home: { lvl: 1, floor: 0, wall: 0, items: {}, disp: [], den: [] },
  car: { v: 'arcade', col: '#ff4d5e', decal: 'stripe', up: { spd: 0, grip: 0, nitro: 0 }, own: { arcade: 1 } },
  biz: { own: false, lvl: 1, rep: 50, sat: 70, floor: 0, m: [], staff: {}, day: '', bank: 0, last: 0, hist: [], deco: {} },
  sandbox: false, dc: { day: '', streak: 0, last: 0, n: 0 }, boss: {}, album: []
});

export const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const dayNum = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const week = () => 'w' + Math.floor((dayNum() + 3) / 7);

// ---- save ----
const merge = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]); else a[k] = b[k]; } return a; };
function put(o) { for (const k in S) delete S[k]; Object.assign(S, merge(DEFAULT(), o)); }
export function peek(i) { try { const s = localStorage.getItem(KEY(i)); return s ? JSON.parse(s) : mem[i] || null; } catch { return mem[i] || null; } }
const mem = {};
export function newGame(i, name) { slot = i; put({ name: name || 'Player' }); save(true); }
export function loadSlot(i) { const o = peek(i); if (!o) return false; slot = i; put(o); return true; }
export function lastSlot() { let b = -1, t = -1; for (let i = 0; i < 3; i++) { const o = peek(i); if (o && o.savedAt > t) { t = o.savedAt; b = i; } } return b; }
export const curSlot = () => slot;
export function delSlot(i) { try { localStorage.removeItem(KEY(i)); } catch { } delete mem[i]; if (cloud && cloudReady) cloud(i).delete().catch(() => { }); }
export function save(now) {
  if (!S.started) return; S.savedAt = Date.now(); const s = JSON.stringify(S); mem[slot] = JSON.parse(s);
  let ok = true; try { localStorage.setItem(KEY(slot), s); } catch { ok = false; }
  dirty = false; if (now) pushCloud(s); else cloudDue = true; emit('saved', ok); return ok;
}
export const touch = () => { dirty = true; };
let cloudDue = false, pushing = false;
function pushCloud(s) { cloudDue = false; if (!cloud || !cloudReady || pushing) return; pushing = true; cloud(slot).set({ s, at: S.savedAt }).catch(() => { }).finally(() => { pushing = false; }); }
setInterval(() => { if (S.started && dirty) save(); }, 8000);
setInterval(() => { if (cloudDue && S.started) pushCloud(JSON.stringify(S)); }, 45000);
addEventListener('pagehide', () => S.started && save()); document.addEventListener('visibilitychange', () => document.hidden && S.started && save(true));

// When the page runs as a Claude artifact, keep a private copy so the save follows the player.
export async function initCloud() {
  try {
    const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; cloud = i => db.doc('data/users/' + id + '/slot' + i);
    for (let i = 0; i < 3; i++) { const r = await cloud(i).get(); if (r.exists) { const d = r.data(), l = peek(i); if (d.s && (!l || d.at > l.savedAt)) { const o = JSON.parse(d.s); mem[i] = o; if (!(S.started && slot === i)) try { localStorage.setItem(KEY(i), d.s); } catch { } } } }
    cloudReady = true; emit('cloud');
  } catch { cloudReady = false; }
}
export const exportSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function importSave(t) { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!o || !o.cur || !o.inv) throw 0; put(o); save(true); }

// ---- stats and money ----
export const stat = (k, n = 1) => { S.stats[k] = (S.stats[k] || 0) + n; touch(); emit('stat', k); };
export const st = k => S.stats[k] || 0;
export function earn(o, why = '') {
  for (const k of ['t', 'c', 'g']) if (o[k]) { const n = Math.round(o[k]); S.cur[k] += n; if (n > 0) stat('earn:' + k, n); S.log.unshift([Date.now(), k, n, why]); }
  S.log.length = Math.min(S.log.length, 60); touch(); emit('cur');
}
export const can = o => ['t', 'c', 'g'].every(k => (o[k] || 0) <= S.cur[k]);
export function spend(o, why = '') { if (!can(o)) return false; for (const k of ['t', 'c', 'g']) if (o[k]) { S.cur[k] -= o[k]; stat('spend:' + k, o[k]); S.log.unshift([Date.now(), k, -o[k], why]); } S.log.length = Math.min(S.log.length, 60); touch(); emit('cur'); return true; }

export const xpNeed = l => Math.round((80 + l * 42 + l * l * 2) / 10) * 10;
export const TITLES = [[1, 'Beginner'], [5, 'Explorer'], [10, 'Collector'], [16, 'Arcade Pro'], [23, 'Champion'], [31, 'Master Collector'], [40, 'Legendary Player'], [50, 'Arcade Legend']];
export const title = (l = S.lvl) => TITLES.filter(t => t[0] <= l).pop()[1];
export function addXP(n) {
  n = Math.round(n * (1 + up('xp') * .1) * (event().fx.xp || 1)); S.xp += n; stat('xp', n);
  while (S.lvl < 50 && S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; const r = { c: 60 + S.lvl * 15, t: S.lvl * 10, g: S.lvl % 5 ? 2 : 10 }; earn(r, 'Level ' + S.lvl); emit('level', r); }
  if (S.lvl >= 50) S.xp = Math.min(S.xp, xpNeed(50)); emit('cur'); return n;
}

// ---- upgrades ----
export const UPS = {
  grip: ['Stronger grip', 'Claws hold heavier toys and slip later.', 8, 150],
  speed: ['Faster motor', 'Claws travel faster along the rail.', 5, 120],
  aim: ['Steady cable', 'Less swing, and a longer guide light.', 5, 160],
  tries: ['Extra drop', 'One more drop on every claw credit.', 2, 900],
  luck: ['Lucky charm', 'Better rarity odds in every random prize. Odds screens show the change.', 6, 300],
  ticket: ['Ticket booster', '+8% tickets from every game.', 8, 200],
  xp: ['Fast learner', '+10% XP from everything.', 5, 260],
  shoes: ['Running shoes', 'Walk faster around the city.', 4, 90],
  dupe: ['Duplicate guard', 'Capsules re-roll once if you already own the toy. Can be switched off.', 1, 1500],
  bag: ['Bigger display shelf', '+6 display spots at home.', 4, 250]
};
export const up = k => S.ups[k] || 0;
export const upCost = k => Math.round(UPS[k][3] * 1.75 ** up(k) / 10) * 10;

// ---- festivals: seasonal ones sit on their real dates, the rest rotate weekly ----
export const EVENTS = [
  { id: 'winter', n: 'Winter Carnival', col: ['#dff4ff', '#4aa8e0'], fx: { xp: 1.25 }, d: 'Snow on every street and 25% more XP.', part: 'snow' },
  { id: 'spooky', n: 'Halloween Arcade', col: ['#ff8a1f', '#5a2d82'], fx: { box: 1.5 }, d: 'Lanterns everywhere, and mystery boxes get better luck.', part: 'leaf' },
  { id: 'summer', n: 'Summer Festival', col: ['#ffd23f', '#19c7c0'], fx: { tickets: 1.25 }, d: 'Sunshine and 25% more tickets.', part: 'petal' },
  { id: 'anniv', n: 'Anniversary Event', col: ['#ff4d5e', '#ffc933'], fx: { coins: 1.5 }, d: 'The city turns another year older: 50% more coins from games.', part: 'conf' },
  { id: 'golden', n: 'Golden Ticket Festival', col: ['#ffc933', '#b8741a'], fx: { tickets: 1.5 }, d: 'Golden tickets: 50% more from every game.', part: 'conf' },
  { id: 'mystery', n: 'Mystery Week', col: ['#8f6bff', '#19c7c0'], fx: { box: 1.4, cap: 1.3 }, d: 'Better luck in boxes and capsules.', part: 'star' },
  { id: 'legend', n: 'Legendary Collector Event', col: ['#ff7a3d', '#ffe08a'], fx: { luck: 1.35 }, d: 'High rarities turn up more often in every random prize.', part: 'star' },
  { id: 'robot', n: 'Robot Invasion', col: ['#7fd6e8', '#5b6b8c'], fx: { claw: 1.2 }, d: 'Robots took over the claws: every grip is 20% stronger.', part: 'bolt' },
  { id: 'toyexpo', n: 'Toy Exhibition', col: ['#ff8fc0', '#5ac46a'], fx: { prize: .8 }, d: 'The prize store takes 20% off everything.', part: 'petal' },
  { id: 'grand', n: 'Grand Arcade Championship', col: ['#e23b4e', '#2f3a6b'], fx: { tour: 2 }, d: 'Tournament prizes are doubled.', part: 'conf' }
];
export function event() {
  const d = new Date(), m = d.getMonth() + 1, q = d.getDate();
  if ((m === 12 && q >= 15) || (m === 1 && q <= 7)) return EVENTS[0];
  if ((m === 10 && q >= 18) || (m === 11 && q <= 2)) return EVENTS[1];
  if ((m === 5 && q >= 15) || (m === 6 && q <= 15)) return EVENTS[2];
  return EVENTS[3 + (Math.floor((dayNum() + 3) / 7) % 7)];
}
export const luck = kind => 1 + up('luck') * .12 + ((event().fx.luck || 1) - 1) + (kind ? (event().fx[kind] || 1) - 1 : 0);
export const pct = (a, b) => b ? clamp(Math.round(a / b * 100), 0, 100) : 0;
export const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : Math.round(n).toLocaleString('en-IN');
