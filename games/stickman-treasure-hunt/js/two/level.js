// Level builder: maps are written as a walk from left to right, one stretch of ground after another.
export const TS = 48;
export const E = 0, SOLID = 1, ONE = 2, SLR = 3, SLL = 4, BRK = 5, SPK = 6;
export class Level {
  /** o: {w, h (tiles), y0 (first ground row), ceil (indoor: rows of headroom), theme, scene, music, amb, dark} */
  constructor(o) { this.W = o.w; this.H = o.h; this.o = o; this.g = new Uint8Array(o.w * o.h); this.ents = []; this.water = []; this.zones = []; this.x = 0; this.y = o.y0; this.x0 = 0; this.ceilH = o.ceil || 0; this.start = [3, o.y0]; this.lad = []; this.deco = []; if (o.ceil) this.g.fill(SOLID); this.top = new Int16Array(o.w).fill(-1); }
  get(x, y) { return x < 0 || x >= this.W ? SOLID : y < 0 ? (this.o.ceil ? SOLID : E) : y >= this.H ? E : this.g[y * this.W + x]; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.g[y * this.W + x] = v; return this; }
  box(x, y, w, h, v = SOLID) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v); return this; }
  col(x, y, floor = true) { for (let j = 0; j < this.H; j++) { const up = this.ceilH && j < y - this.ceilH; this.set(x, j, floor && j >= y ? SOLID : up ? SOLID : E); } this.top[x] = floor ? y : -1; }
  flat(n) { this.x0 = this.x; for (let i = 0; i < n; i++) this.col(this.x++, this.y); return this; }
  up(n = 1) { this.y -= n; return this; } down(n = 1) { this.y += n; return this; }
  rise(n) { this.x0 = this.x; for (let i = 0; i < n; i++) { this.y--; this.col(this.x, this.y + 1); this.set(this.x, this.y, SLR); this.top[this.x] = this.y; this.x++; } return this; }
  fall(n) { this.x0 = this.x; for (let i = 0; i < n; i++) { this.col(this.x, this.y + 1); this.set(this.x, this.y, SLL); this.top[this.x] = this.y; this.y++; this.x++; } return this; }
  /** kinds: void, spike (d deep), water (d deep), mud, thorn */
  gap(n, kind = 'void', d = 4) { this.x0 = this.x; for (let i = 0; i < n; i++) { if (kind === 'void') this.col(this.x, this.y, false); else { const c = this.ceilH; this.ceilH = c ? c + d : 0; this.col(this.x, this.y + d); this.ceilH = c; if (kind === 'spike') this.set(this.x, this.y + d - 1, SPK); } this.x++; } if (kind === 'water' || kind === 'mud') this.water.push({ x: this.x0 * TS, y: (this.y + .35) * TS, w: n * TS, h: (d - .35) * TS, kind }); return this; }
  pool(n, d, o = {}) { this.gap(n, 'water', d); Object.assign(this.water[this.water.length - 1], o); return this; }
  /** The whole map lies under the sea from row y down (x = where it starts). */
  sea(y = 0, x = -9) { this.water.push({ x: x * TS, y: y * TS, w: (this.W + 40) * TS, h: (this.H - y + 2) * TS, kind: 'water', sea: 1 }); return this; }
  /** Air under the sea, as a box: dx tiles along, w wide, h high, standing on the ground there. */
  air(dx, w, h, o = {}) { (this.dry ||= []).push({ x: (this.x0 + dx) * TS, y: (this.y - h - (o.dy || 0)) * TS, w: w * TS, h: h * TS, ...o }); return this; }
  // things placed relative to the start of the last stretch: dx tiles along, dy tiles above the ground there
  put(t, dx, dy = 0, o = {}) { this.ents.push({ t, x: (this.x0 + dx + .5) * TS, y: (this.y - dy) * TS, ...o }); return this; }
  abs(t, x, y, o = {}) { this.ents.push({ t, x: (x + .5) * TS, y: y * TS, ...o }); return this; }
  plat(dx, dy, w, v = ONE) { for (let i = 0; i < w; i++) this.set(this.x0 + dx + i, this.y - dy, v); return this; }
  wall(dx, w, h, v = SOLID) { return this.box(this.x0 + dx, this.y - h, w, h, v); }
  roof(dx, w, clear) { const y = this.y - clear; for (let i = 0; i < w; i++) for (let j = 0; j < y; j++) this.set(this.x0 + dx + i, j, SOLID); return this; }
  hang(dx, w, clear, h) { return this.box(this.x0 + dx, this.y - clear - h, w, h); }
  carve(dx, dy, w, h) { return this.box(this.x0 + dx, this.y - dy - h, w, h, E); }
  coins(dx, dy, n, arc = 0, st = 1) { for (let i = 0; i < n; i++) this.put('coin', dx + i * st, dy + .5 + (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0)); return this; }
  ladder(dx, dy, h, kind = 'vine') { this.lad.push({ x: (this.x0 + dx + .5) * TS, y: (this.y - dy - h) * TS, h: h * TS, kind }); return this; }
  zone(kind, dx, w, dy, h, o = {}) { this.zones.push({ kind, x: (this.x0 + dx) * TS, y: (this.y - dy - h) * TS, w: w * TS, h: h * TS, ...o }); return this; }
  trig(id, dx, o = {}) { const { w = 1.2, h = 9, ...r } = o; this.zones.push({ kind: 'trig', id, x: (this.x0 + dx) * TS, y: (this.y - h) * TS, w: w * TS, h: (h + 1) * TS, ...r }); return this; }
  /** Cut the map to the width that was really built. */
  fit() { const W = this.x; if (W > this.W) throw new Error('map too narrow: needs ' + W); if (W === this.W) return this; const g = new Uint8Array(W * this.H); for (let y = 0; y < this.H; y++) for (let x = 0; x < W; x++) g[y * W + x] = this.g[y * this.W + x]; this.g = g; this.W = W; this.top = this.top.slice(0, W); return this; }
}
