// Runs any mini-game: intro card, coin, countdown, stage scaling, pause, medals, rewards, records.
import { Pen, Particles, INK, TAU, clamp, tint, alpha, rays, canvas, rnd, pick, seeded } from '../core/draw.js';
import { S, stat, earn, spend, can, addXP, up, event, touch, emit } from '../core/state.js';
import { panel, btn, h, icon, money, controls, setHandler, pollInput, input, toast, $, isTouch, panels, face, setKeyExtra, bar } from '../core/ui.js';
import { sfx, music } from '../core/audio.js';
import { NPC, person } from '../data/people.js';
import { befriend, remember, npc } from '../data/npcs.js';
import { plate, grad, soft } from './lux.js';

export const SW = 720, SH = 960, MEDAL = ['None', 'Bronze', 'Silver', 'Gold', 'Diamond'], MCOL = ['#cdbb94', '#d98a4a', '#c3cfdd', '#ffc933', '#6fe3f2'];
export class Game {
  constructor(def, o) { this.def = def; this.o = o; this.t = 0; this.score = 0; this.fx = new Particles(); this.sh = 0; this.diff = o.diff || 1; this.opp = o.opp ? NPC[o.opp] : null; this.sk = this.opp ? clamp(this.opp.skill * (.55 + this.diff * .45), .1, 1) : .35 + this.diff * .22; this.done = false; this.count = 1; this.btn = input.btn; this.in = input; }
  init() { } tick() { } paint() { } down() { } move() { } up() { } press() { }
  get spec() { return null; } // on-screen controls; tspec replaces it on touch screens (null: play straight on the screen)
  get tspec() { return undefined; } get tip() { return ''; } get smooth() { return false; } get cover() { return 0; } get tipY() { return 590; }
  add(n, x, y, col) { this.score += n; if (x !== undefined) this.fx.text(x, y, (n > 0 ? '+' : '') + Math.round(n), col || (n > 0 ? '#ffc933' : '#ff4d5e')); }
  shake(n = 8) { if (S.set.shake) this.sh = Math.max(this.sh, n); }
  over(r = {}) { if (this.done) return; this.done = true; this.res = { score: Math.max(0, Math.round(this.score)), ...r }; this.endT = this.endWait === undefined ? 1 : this.endWait; }
  hud(p, l, m, r) {
    const x = p.x, D = this.def.m, n = typeof l === 'number' && D && !this.def.custom; x.beginPath(); x.roundRect(12, 12, 696, 62, 18); x.fillStyle = grad(x, 0, 12, 0, 74, [[0, '#34265e'], [.5, '#1d1333'], [1, '#120a26']]); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.22)'; x.stroke();
    if (n) { // the thin bar fills up to the next medal
      if (this.$p !== undefined && l > this.$p) this.$b = 1; this.$p = l; this.$b = Math.max(0, (this.$b || 0) - .07); const k = medalOf(this.def, l); if (this.$k === undefined) this.$k = 0; if (k > this.$k && k <= 4) { this.$k = k; this.$m = { k, t: this.t }; sfx('prize'); } const a = k ? D[k - 1] : 0, q = k > 3 ? 1 : clamp((l - a) / (D[k] - a), 0, 1); this.$q = (this.$q || 0) + (q - (this.$q || 0)) * .14;
      x.beginPath(); x.roundRect(28, 63, 664, 6, 3); x.fillStyle = 'rgba(255,255,255,.13)'; x.fill(); if (this.$q > .008) { x.beginPath(); x.roundRect(28, 63, 664 * this.$q, 6, 3); x.fillStyle = MCOL[Math.min(4, k + 1)]; x.fill(); } }
    const y = n ? 38 : 45; if (l !== undefined) p.t(n ? Math.round(l).toLocaleString() : l, 30, y, 30 + (this.$b || 0) * 7, this.$b > .1 ? '#ffe26a' : '#fff', { align: 'left', lw: 0 });
    const s = parseInt(m), low = this.left > 0 && this.left <= 5.4 && (typeof m === 'number' || /^\d+s?$/.test(m)); if (low && this.$l !== s && !this.done) { this.$l = s; sfx('count'); } if (m !== undefined) p.t(m, 360, y, low ? 40 + (this.left % 1) * 9 : 35, low ? '#ff5a6e' : '#ffc933', { lw: 0 }); if (r !== undefined) p.t(r, 690, y, 30, '#fff', { align: 'right', lw: 0 }); }
  set(p, k, f) { const c = this.plateOf(k, f); p.x.drawImage(c, 0, 0, SW, SH); }
  plateOf(k, f) { let c = plates.get(k); if (!c) { c = plate((x, q) => { x.save(); f(x, q); x.restore(); }); plates.set(k, c); if (plates.size > 3) { const o = plates.keys().next().value; if (o !== k) plates.delete(o); } } return c; }
  bgFill(p, a, b) { const g = p.x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, a); g.addColorStop(1, b); p.x.fillStyle = g; p.x.fillRect(0, 0, SW, SH); }
  who(p, L, x, y, o, s) { person(p.x, L, x, y, o, s); }
}
const plates = new Map(); export const reg = {}; export const register = (k, c) => { reg[k] = c; }; export const has = k => !!reg[k];
let cur = null, app = null; export const setApp = a => { app = a; };
let view = { s: 1, x: 0, y: 0 }, bgc = null, bgk = '', vig = null;
const ctlOf = g => { const t = isTouch() || g.showBtns, s = t && g.tspec !== undefined ? g.tspec : g.spec; return !s ? null : t ? s : s.btns ? { btns: s.btns } : null; };
// cover: how many pixels of the bottom of the stage are only scenery, so the controls may sit over them
function layout(w, hh) { const C = cur.ctl, t = 58, side = w > hh * 1.15, bot = C && !side ? (C.stick ? (hh < 700 ? 122 : 150) : 94) : 8, aw = side && C ? w - 306 : w - 16, lap = C && !side ? cur.g.cover : 0, s = Math.min(aw / SW, (hh - t - bot) / (SH - lap), (hh - t - 6) / SH); view = { s, x: (w - SW * s) / 2, y: t + Math.max(0, (hh - t - bot - (SH - lap) * s) / 2) }; }
const x2 = (c, a) => { c.globalAlpha = a; };
const scene = {
  get smooth() { return !!cur && cur.g.smooth; },
  enter() { }, exit() { },
  pointer(type, x, y, id, pt) { if (!cur || panels() || !cur.run || cur.g.done) return; const X = (x - view.x) / view.s, Y = (y - view.y) / view.s; if (cur.cd > 0) return; cur.g[type] && cur.g[type](X, Y, id, pt); },
  update(dt) {
    if (!cur) return; const g = cur.g; pollInput(); if (g.freeze > 0) { g.freeze -= dt; g.fx.update(dt); return; } if (cur.fin) g.fx.update(dt); if (panels()) return; if (!cur.run) { g.t += dt; g.idle && g.idle(dt); return; }
    if (cur.cd > 0) { const a = Math.ceil(cur.cd); cur.cd -= dt * 1.35; const b = Math.ceil(cur.cd); if (a !== b) sfx(b > 0 ? 'count' : 'go'); return; }
    g.fx.update(dt); g.sh = Math.max(0, g.sh - dt * 30); if (g.done) { g.t += dt; g.outro && g.outro(dt); if ((g.endT -= dt) < 0 && !cur.fin) { cur.fin = true; finish(); } return; } g.t += dt; g.tick(dt);
  },
  draw(ctx, w, hh) {
    if (!cur) return; layout(w, hh); const g = cur.g, col = g.def.col || '#ff4d5e'; const k = [w, hh, col].join(); if (bgk !== k) { bgk = k; const D = Math.min(2, window.devicePixelRatio || 1); bgc = canvas(w * D, hh * D); const x = bgc.getContext('2d'); x.scale(D, D); const R = Math.hypot(w, hh) * .62, g1 = x.createRadialGradient(w / 2, hh * .42, 0, w / 2, hh * .45, R); g1.addColorStop(0, tint(col, 4)); g1.addColorStop(.5, tint(col, -14)); g1.addColorStop(1, tint(col, -34)); x.fillStyle = g1; x.fillRect(0, 0, w, hh); rays(x, w / 2, hh * .45, Math.max(w, hh), 18, 'rgba(255,255,255,.05)'); for (let j = 0; j < hh; j += 18) for (let i = 0; i < w; i += 18) { const d = Math.abs(i - w / 2) / w * 2; x.fillStyle = `rgba(255,255,255,${.1 * d})`; x.beginPath(); x.arc(i + (j / 18 % 2) * 9, j, 4.5 * d, 0, TAU); x.fill(); } const g2 = x.createLinearGradient(0, 0, 0, 90); g2.addColorStop(0, 'rgba(12,5,30,.55)'); g2.addColorStop(1, 'rgba(12,5,30,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, 90); }
    ctx.drawImage(bgc, 0, 0, w, hh); const now = performance.now(), pop = Math.min(1, (now - (g.born = g.born || now)) / 260), ez = 1 - (1 - pop) ** 3; ctx.save(); if (ez < 1) { ctx.translate(w / 2, hh / 2); ctx.scale(.94 + ez * .06, .94 + ez * .06); ctx.translate(-w / 2, -hh / 2); } ctx.translate(view.x + (g.sh ? rnd(-g.sh, g.sh) * view.s : 0), view.y + (g.sh ? rnd(-g.sh, g.sh) * view.s : 0)); ctx.scale(view.s, view.s); ctx.fillStyle = 'rgba(8,3,24,.45)'; ctx.beginPath(); ctx.roundRect(-14, 4, SW + 28, SH + 22, 36); ctx.fill(); ctx.beginPath(); ctx.roundRect(-13, -12, SW + 26, SH + 24, 34); ctx.fillStyle = grad(ctx, 0, -12, SW, SH + 12, [[0, tint(col, 26)], [.25, tint(col, 4)], [.5, tint(col, 20)], [.75, tint(col, -6)], [1, tint(col, 14)]]); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, SW, SH, 22); ctx.clip(); const p = new Pen(ctx, 3.5); g.paint(p, ctx); g.fx.draw(ctx); if (!vig) { vig = ctx.createRadialGradient(360, 440, 380, 360, 480, 760); vig.addColorStop(0, 'rgba(20,10,45,0)'); vig.addColorStop(1, 'rgba(20,10,45,.3)'); } ctx.fillStyle = vig; ctx.fillRect(0, 0, SW, SH);
    if (cur.run && cur.cd > 0) { const n = Math.ceil(cur.cd), q = 1 - (cur.cd % 1); ctx.fillStyle = 'rgba(29,19,51,.35)'; ctx.fillRect(0, 0, SW, SH); p.t(n > 3 ? '3' : String(n), 360, 400, 220 * (1.25 - q * .3), '#ffc933'); } if (cur.run && !g.done && g.tip && g.t < 2.6) { x2(ctx, Math.min(1, (2.6 - g.t) * 3)); const T = g.tip; ctx.font = '34px "Lilita One"'; const W = Math.min(660, ctx.measureText(T).width + 60); p.r(360 - W / 2, g.tipY, W, 70, 20, alpha(INK, .86), null, 0); p.t(T, 360, g.tipY + 36, 34, '#fff', { lw: 0, max: W - 40 }); ctx.globalAlpha = 1; }
    if (g.$m && g.t - g.$m.t < 1.7 && !g.done) { const q = g.t - g.$m.t, e = Math.min(1, q * 5), o = Math.min(1, (1.7 - q) * 4), Y = 118 - (1 - e) * 70; ctx.globalAlpha = o; p.r(230, Y - 27, 260, 54, 27, MCOL[g.$m.k]); soft(ctx, 360, Y - 15, 104, 8, 0, .8); p.star(268, Y, 17 + Math.sin(q * 9) * 2, '#fff', 5, .5, -1.57, 2.6); p.t(MEDAL[g.$m.k] + '!', 376, Y + 1, 32, '#fff'); ctx.globalAlpha = 1; }
    if (g.done && !g.def.custom && g.res && g.res.win === undefined && !cur.fin) { const q = Math.min(1, (1 - g.endT) * 5); ctx.fillStyle = `rgba(20,10,45,${.42 * q})`; ctx.fillRect(0, 0, SW, SH); const W = 1.5 - q * .5; ctx.save(); ctx.translate(360, 430); ctx.rotate(-.05); ctx.scale(W, W); ctx.beginPath(); ctx.moveTo(-390, -74); ctx.lineTo(390, -74); ctx.lineTo(390, 74); ctx.lineTo(-390, 74); ctx.fillStyle = grad(ctx, 0, -74, 0, 74, [[0, tint(col, 14)], [1, tint(col, -14)]]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-390, -74, 780, 6); ctx.fillRect(-390, 68, 780, 6); p.t(g.left !== undefined && g.left <= 0 ? 'TIME!' : 'FINISH!', 0, 4, 108, '#fff'); ctx.restore(); }
    ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(0, 0, SW, SH, 22); ctx.stroke(); ctx.restore();
  }
};
export const playing = () => !!cur;
export function play(def, o = {}) { // resolves with the last result, or null when the player leaves before starting
  return new Promise(res => {
    document.body.classList.add('playing'); const start = { def, o, res, last: null }; open(start, true); app.set(scene); $('#top').hidden = false; $('#top .ttl').textContent = def.n; music(o.mus || (def.custom ? 'carnival' : 'action')); setKeyExtra(k => { if (k === 'esc' || k === 'p') pause(); });
  });
}
function mk(c) { plates.clear(); c.g = new reg[c.def.eng](c.def, c.o); c.g.host = c; c.g.init(); c.ctl = ctlOf(c.g); controls(null); setHandler((k, d) => { if (cur && cur.run && !panels() && !(cur.cd > 0) && !cur.g.done) cur.g.press(k, d); }); }
function open(c, first) { cur = c; c.run = false; c.fin = false; c.cd = 0; mk(c); if (c.def.custom) { begin(c); return; } intro(c); }
function intro(c) {
  const { def, o } = c, best = S.best[def.id] || 0, m = medalOf(def, best); let go = false; const fee = o.free || o.tour ? {} : def.cost; const dif = [[.8, 'Easy', '80% tickets'], [1, 'Normal', ''], [1.3, 'Hard', '+40% tickets']];
  const dw = h('div.opts', {}, dif.map(([v, n, s]) => h('button.opt' + (v === (c.o.diff || 1) ? '.on' : ''), { type: 'button', onclick: e => { sfx('tap'); c.o.diff = v; dw.querySelectorAll('.opt').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); mk(c); } }, n, s && h('small', {}, s))));
  const opp = o.opp && NPC[o.opp]; const pn = panel(def.n, h('div.pad', {}, opp && h('div.row', {}, face(S.look, 60, 'happy'), h('h3', {}, 'vs'), face(opp.look, 60, 'angry', '#ff8fa0'), h('b', {}, opp.name)), h('p', {}, def.how), !o.tour && dw, h('div.medals', {}, def.m.map((v, i) => h('div' + (m > i ? '.got' : ''), { style: { background: m > i ? MCOL[i + 1] : '' } }, MEDAL[i + 1], h('small', {}, v.toLocaleString())))), h('p.dim', {}, best ? 'Your best: ' + best.toLocaleString() : 'No score yet.', o.free ? ' Practice machine: no rewards.' : '')), { cls: 'small auto', foot: [btn('Leave', () => pn.close(), 'ghost'), btn(h('span.row', {}, 'Start', !(o.free || o.tour) && money(fee)), () => { if (!spend(fee, def.n)) { sfx('no'); toast('Not enough coins', { ic: 'c', sub: 'The front desk swaps tickets for coins.' }); return; } go = true; sfx('coin'); pn.close(); begin(c); }, 'red')], onclose: () => { if (!go) leave(); } });
}
function begin(c) { c.run = true; c.cd = c.g.count && !c.def.custom ? 3 : 0; if (c.cd) sfx('count'); controls(c.ctl = ctlOf(c.g)); if (!c.def.custom) { stat('play'); stat('play:' + c.def.id); stat('zone:' + (c.o.zone || 'classic')); S.stats['uniq:' + c.def.id] = 1; } c.g.t = 0; c.g.begin && c.g.begin(); }
export function recontrol() { if (cur) controls(cur.ctl = ctlOf(cur.g)); }
export const game = () => cur && cur.g; export const touchUI = isTouch;
document.addEventListener('visibilitychange', () => { if (document.hidden && cur && cur.run && !cur.g.done) pause(); });
export const medalOf = (d, s) => d.m ? d.m.filter(v => s >= v).length : 0;
function finish() {
  const c = cur, { def, o } = c, r = c.g.res; c.last = r; controls(null); if (def.custom) { if (r.leave) leave(); else if (c.g.after) c.g.after(r); else leave(); return; }
  const med = medalOf(def, r.score); r.medal = med; const old = S.best[def.id] || 0, rec = r.score > old, om = S.medals[def.id] || 0; let gain = null, xp = 0;
  if (!o.free) {
    if (rec) S.best[def.id] = r.score; if (med > om) S.medals[def.id] = med; const df = { .8: .8, 1: 1, 1.3: 1.4 }[o.diff || 1] || 1, ev = event().fx; const t = Math.max(2, def.tk * Math.min(2.2, (r.score / def.m[2]) ** .85) * df * (1 + up('ticket') * .08) * (ev.tickets || 1)), cn = def.cost.c * [.4, .9, 1.5, 2.2, 3.2][med] * (ev.coins || 1) + (r.win ? 8 : 0);
    gain = { t: Math.round(t), c: Math.round(cn), g: med > om ? (med >= 4 ? 3 : med === 3 ? 1 : 0) : 0 }; earn(gain, def.n); xp = addXP(14 + med * 12 + (r.win ? 18 : 0) + (rec ? 6 : 0)); for (let i = 1; i <= med; i++) stat('medal:' + i); if (med >= 3) stat('gold:' + (o.zone || 'classic')); if (rec && old) stat('record'); stat('win:' + def.id, r.win || med >= 2 ? 1 : 0);
    if (o.opp) { const n = npc(o.opp); if (r.win) { n.l++; stat('beat'); stat('beat:' + o.opp); remember(o.opp, 'win', def.n); befriend(o.opp, 4); } else { n.w++; remember(o.opp, 'lose', def.n); befriend(o.opp, 3); } } touch(); sfx('ticket');
  }
  emit('played', { def, r, o }); sfx(med >= 3 || r.win ? 'win' : med ? 'prize' : 'lose'); if (med || r.win) c.g.fx.confetti(720, 50 + med * 40); let again = false;
  const opp = o.opp && NPC[o.opp]; const pn = panel(r.win === true ? 'You win!' : r.win === false ? (opp ? opp.name + ' wins' : 'Beaten!') : med ? MEDAL[med] + ' medal!' : 'Game over', h('div.pad.center', {}, opp && h('div.row', {}, face(S.look, 60, r.win ? 'happy' : 'sad'), face(opp.look, 60, r.win ? 'sad' : 'happy', '#ff8fa0')), (() => { const e = h('div.score', {}, '0'), t0 = performance.now(), f = () => { const q = Math.min(1, (performance.now() - t0) / 750); e.textContent = Math.round(r.score * (1 - (1 - q) ** 3)).toLocaleString(); if (q < 1) requestAnimationFrame(f); }; f(); return e; })(), rec && old > 0 && h('b', {}, 'New personal best'), r.note && h('p', {}, r.note), h('div.medals', { style: { width: '100%' } }, def.m.map((v, i) => h('div' + (med > i ? '.got.won' : ''), { style: { background: med > i ? MCOL[i + 1] : '', animationDelay: .25 + i * .16 + 's' } }, MEDAL[i + 1], h('small', {}, v.toLocaleString())))), gain && h('div.row', {}, money(gain), h('b', {}, '+' + xp + ' XP'))), { cls: 'small auto', close: false, foot: o.tour ? [btn('Continue', () => pn.close(), 'red')] : [btn('Done', () => pn.close(), 'ghost'), btn(h('span.row', {}, 'Again', !o.free && money(def.cost)), () => { again = true; pn.close(); }, 'red')], onclose: () => { if (again) { if (!o.free && !spend(def.cost, def.n)) { sfx('no'); toast('Not enough coins', { ic: 'c' }); leave(); return; } sfx('coin'); cur = c; c.fin = false; mk(c); begin(c); } else leave(); } });
}
export function pause() { if (!cur || panels() || cur.fin) return; const c = cur, pn = panel('Paused', h('div.pad', {}, c.def.how && h('p', {}, c.def.how), h('p.dim', {}, 'Keyboard: arrows or WASD to move, Space for the main button, X and C for the others.')), { cls: 'small auto', foot: [btn('Quit', () => { pn.close(); quit(); }, 'ghost'), btn('Resume', () => pn.close(), 'red')], onclose: () => { if (cur === c && c.run && c.g.count && !c.def.custom && !c.g.done && !(c.cd > 0)) { c.cd = 1.98; sfx('count'); } } }); }
function quit() { const c = cur; if (!c) return; if (c.g.canQuit && !c.g.canQuit()) { toast('Finish this turn first'); return; } c.fin = true; if (c.o.tour) c.last = c.last || { score: 0, win: false, quit: true }; leave(); }
export function leave() { const c = cur; if (!c) return; cur = null; controls(null); setHandler(null); $('#top').hidden = true; document.body.classList.remove('playing'); c.res(c.last); }
export { clamp, rnd, pick, TAU, INK, tint, alpha, rays, sfx, S, seeded, Pen, Particles, canvas };
