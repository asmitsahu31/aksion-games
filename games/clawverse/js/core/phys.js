// Small rigid-ball physics: weight, bounce, friction and real spin. Used by the capsule machines.
// Balls live on layers so the globe, the glass run and the tray never interfere with each other.
export class Balls {
  constructor(g = 1700) { this.g = g; this.b = []; this.seg = []; this.ring = null; this.arm = null; this.hit = null; }
  ball(o) { const b = { x: 0, y: 0, vx: 0, vy: 0, a: Math.random() * 6.28, w: 0, r: 30, L: 0, ...o }; this.b.push(b); return b; }
  wall(x1, y1, x2, y2, L = 0, e = .3) { this.seg.push({ x1, y1, x2, y2, L, e }); }
  near(b, s) { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, t = Math.max(0, Math.min(1, ((b.x - s.x1) * dx + (b.y - s.y1) * dy) / (dx * dx + dy * dy || 1))); return [s.x1 + dx * t, s.y1 + dy * t]; }
  step(dt, sub = 4) {
    const h = dt / sub, B = this.b.filter(b => !b.kin), C = [];
    for (let s = 0; s < sub; s++) {
      for (const b of B) { b.vy += this.g * h; b.vx *= 1 - .12 * h; b.w *= 1 - .5 * h; b.n = 0; } C.length = 0;
      const add = (a, b, nx, ny, d, sx, sy, e) => { const v = (b.vx - (a ? a.vx : sx)) * nx + (b.vy - (a ? a.vy : sy)) * ny; b.n++; if (a) a.n++; C.push({ a, b, nx, ny, d, sx, sy, to: v < -110 ? -v * e : 0, j: 0 }); if (v < -70 && this.hit) this.hit(-v, b); };
      for (let i = 0; i < B.length; i++) { const p = B[i];
        for (let j = i + 1; j < B.length; j++) { const q = B[j]; if (p.L !== q.L) continue; const dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > .01) { const d = Math.sqrt(d2); add(p, q, dx / d, dy / d, m - d, 0, 0, .34); } }
        if (this.ring && p.L === 0) { const R = this.ring, dx = p.x - R.x, dy = p.y - R.y, d = Math.hypot(dx, dy); if (d > R.r - p.r) add(null, p, -dx / d, -dy / d, d - R.r + p.r, 0, 0, .36); }
        for (const w of this.seg) { if (w.L !== p.L) continue; const [X, Y] = this.near(p, w), dx = p.x - X, dy = p.y - Y, d = Math.hypot(dx, dy); if (d < p.r && d > .01) add(null, p, dx / d, dy / d, p.r - d, 0, 0, w.e); }
        if (this.arm && p.L === 0) for (const w of this.arm.seg) { const [X, Y] = this.near(p, w), dx = p.x - X, dy = p.y - Y, d = Math.hypot(dx, dy), m = p.r + this.arm.t; if (d < m && d > .01) add(null, p, dx / d, dy / d, m - d, -this.arm.w * (Y - this.arm.y), this.arm.w * (X - this.arm.x), .1); } }
      for (let it = 0; it < 6; it++) for (const c of C) { const { a, b, nx, ny } = c, tx = -ny, ty = nx, ax = a ? a.vx : c.sx, ay = a ? a.vy : c.sy, v = (b.vx - ax) * nx + (b.vy - ay) * ny; let j = (c.to - v) * (a ? .5 : 1); const j0 = c.j; c.j = Math.max(0, j0 + j); j = c.j - j0; b.vx += nx * j; b.vy += ny * j; if (a) { a.vx -= nx * j; a.vy -= ny * j; }
        const vt = (b.vx - (a ? a.vx : c.sx)) * tx + (b.vy - (a ? a.vy : c.sy)) * ty - b.w * b.r - (a ? a.w * a.r : 0), lim = .32 * c.j; let k = -vt / (a ? 6 : 3); const k0 = c.k || 0; c.k = Math.max(-lim, Math.min(lim, k0 + k)); k = c.k - k0; b.vx += tx * k; b.vy += ty * k; b.w -= 2 * k / b.r; if (a) { a.vx -= tx * k; a.vy -= ty * k; a.w -= 2 * k / a.r; } }
      for (const b of B) { if (b.n > 1 && Math.abs(b.vx) + Math.abs(b.vy) < 9) { b.vx *= .7; b.vy *= .7; b.w *= .8; } b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; }
      for (const c of C) { const e = Math.min(1.1, Math.max(0, c.d - .4) * .3); if (!e) continue; if (c.a) { c.b.x += c.nx * e / 2; c.b.y += c.ny * e / 2; c.a.x -= c.nx * e / 2; c.a.y -= c.ny * e / 2; } else { c.b.x += c.nx * e; c.b.y += c.ny * e; } }
      if (this.ring) for (const b of B) if (b.L === 0) { const R = this.ring, dx = b.x - R.x, dy = b.y - R.y, d = Math.hypot(dx, dy), m = R.r - b.r + 2; if (d > m) { b.x = R.x + dx / d * m; b.y = R.y + dy / d * m; } }
    }
  }
}
