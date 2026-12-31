// Follows a real bat in the camera picture. Plain script: runs inside the tracking worker (and in the tests).
// Works on a small RGBA picture. Angles are in the unmirrored picture, y pointing down.
(function (root) {
  var Q = 16, N = Q * Q * Q;                              // colour table: 16 steps each of red, green, blue
  function cell(r, g, b) { return (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4); }

  // Where the hands are, and how big the player is, in pixels.
  function hold(lm, w, h) {
    function P(i) { return lm[i]; }
    var T = Math.hypot((P(11)[0] + P(12)[0] - P(23)[0] - P(24)[0]) / 2 * w, (P(11)[1] + P(12)[1] - P(23)[1] - P(24)[1]) / 2 * h), sw = Math.hypot((P(11)[0] - P(12)[0]) * w, (P(11)[1] - P(12)[1]) * h);
    T = Math.max(T, sw * 0.9, 8); var x = 0, y = 0, k = 0;
    [[15, 19], [16, 20]].forEach(function (p) { var v = Math.max(0.02, P(p[0])[3] - 0.2); v *= v; x += v * (P(p[0])[0] * 0.45 + P(p[1])[0] * 0.55) * w; y += v * (P(p[0])[1] * 0.45 + P(p[1])[1] * 0.55) * h; k += v; });
    var ex = (P(13)[0] + P(14)[0]) / 2 * w, ey = (P(13)[1] + P(14)[1]) / 2 * h;
    return { x: x / k, y: y / k, T: T, arm: Math.atan2(y / k - ey, x / k - ex) };
  }

  function Bat() { this.lut = null; this.len = 1.5; this.hw = 0.1; this.last = null; this.hb = new Float32Array(N); this.hg = new Float32Array(N); this.n = 0; }

  // Looks for a long straight thing standing up from the hands. Needs no colours yet.
  Bat.prototype.find = function (im, H) {
    var d = im.data, w = im.width, h = im.height, best = null, A, k;
    function px(x, y) { x = x | 0; y = y | 0; return x < 0 || y < 0 || x >= w || y >= h ? -1 : (y * w + x) * 4; }
    function diff(i, j) { return Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]); }
    for (A = -50; A <= 50; A += 2.5) for (k = 0; k < 4; k++) {
      var a = -Math.PI / 2 + A * Math.PI / 180, hw = [0.06, 0.085, 0.115, 0.15][k] * H.T, c = Math.cos(a), s = Math.sin(a), sum = 0, n = 0, rows = [], out = 0;
      for (var r = 0.36; r < 2.0; r += 0.05) {
        var x = H.x + c * r * H.T, y = H.y + s * r * H.T, m = px(x, y), i1 = px(x - s * hw * 0.62, y + c * hw * 0.62), i2 = px(x + s * hw * 0.62, y - c * hw * 0.62), o1 = px(x - s * hw * 1.75, y + c * hw * 1.75), o2 = px(x + s * hw * 1.75, y - c * hw * 1.75);
        if (m < 0 || i1 < 0 || i2 < 0 || o1 < 0 || o2 < 0) { out++; break; }
        rows.push(Math.min(diff(i1, o1), diff(i2, o2)) - 0.55 * Math.min(120, diff(i1, i2)));
      }
      // the longest run that clearly differs from both sides
      var acc = 0, top = 0, end = 0; for (var j = 0; j < rows.length; j++) { acc += Math.min(rows[j], 110) - 26; if (acc > top) { top = acc; end = j; } if (acc < top - 160) break; }
      var L = 0.36 + end * 0.05; if (L < 0.8) continue; var sc = top / Math.sqrt(rows.length ? end + 4 : 1) * (1 - Math.abs(A) / 160);
      if (!best || sc > best.score) best = { score: sc, a: a, len: L, hw: hw / H.T, cut: out > 0 && end > rows.length - 3 };
    }
    return best;
  };
  // Adds this view of the bat to its colour memory.
  Bat.prototype.learn = function (im, H, f) {
    var d = im.data, w = im.width, h = im.height, c = Math.cos(f.a), s = Math.sin(f.a), hw = f.hw * H.T;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var X = x - H.x, Y = y - H.y, r = (X * c + Y * s) / H.T, l = Math.abs(-X * s + Y * c), i = (y * w + x) * 4, k = cell(d[i], d[i + 1], d[i + 2]);
      if (r > 0.34 && r < f.len - 0.04 && l < hw * 0.85) this.hb[k]++; else if (!(r > -0.1 && r < f.len + 0.12 && l < hw * 1.7)) this.hg[k]++;
    }
    this.n++; this.len = this.len0 ? this.len0 * 0.7 + f.len * 0.3 : f.len; this.len0 = this.len; this.hw = f.hw;
  };
  Bat.prototype.finish = function () {
    function soft(a) { var o = new Float32Array(N), t = 0; for (var r = 0; r < Q; r++) for (var g = 0; g < Q; g++) for (var b = 0; b < Q; b++) { var v = a[r * 256 + g * 16 + b]; if (!v) continue; for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) for (var k = -1; k < 2; k++) { var R = r + i, G = g + j, B = b + k; if (R < 0 || G < 0 || B < 0 || R > 15 || G > 15 || B > 15) continue; var q = v / (1 << (Math.abs(i) + Math.abs(j) + Math.abs(k))) / 8; o[R * 256 + G * 16 + B] += q; t += q; } } for (i = 0; i < N; i++) o[i] /= t || 1; return o; }
    var pb = soft(this.hb), pg = soft(this.hg), L = this.lut = new Float32Array(N); for (var i = 0; i < N; i++) L[i] = pb[i] / (pb[i] + pg[i] * 1.6 + 2e-5);
    this.last = null; return this;
  };
  // After learning: how wide the bat really is, and where the blade starts.
  Bat.prototype.measure = function (im, H, f) {
    var d = im.data, w = im.width, h = im.height, lut = this.lut, c = Math.cos(f.a), s = Math.sin(f.a), T = H.T, prof = [], j, r;
    function p(x, y) { x = x | 0; y = y | 0; if (x < 0 || y < 0 || x >= w || y >= h) return 0; var i = (y * w + x) * 4; return lut[cell(d[i], d[i + 1], d[i + 2])]; }
    function at(r, l) { return p(H.x + (c * r - s * l) * T, H.y + (s * r + c * l) * T); }
    for (j = 0; j < 26; j++) { var v = 0, n = 0; for (r = 0.6; r < f.len - 0.15; r += 0.04) { v += at(r, j * 0.01) + at(r, -j * 0.01); n += 2; } prof.push(v / n); }
    var top = (prof[0] + prof[1] + prof[2]) / 3; for (j = 2; j < 26 && prof[j] > top * 0.5; j++); this.hw = Math.max(0.05, Math.min(0.17, j * 0.01));
    var run = 0, start = 0.4; for (r = 0.14; r < 0.8; r += 0.03) { if (Math.min(at(r, this.hw * 0.62), at(r, -this.hw * 0.62)) > 0.42) { if (++run > 3) { start = r - 0.08; break; } } else run = 0; }
    var g = [0, 0, 0], m = 0; for (r = 0.16; r < start - 0.04; r += 0.02) { var i = (((H.y + s * r * T) | 0) * w + ((H.x + c * r * T) | 0)) * 4; if (d[i] >= 0) { g[0] += d[i]; g[1] += d[i + 1]; g[2] += d[i + 2]; m++; } }
    return { hw: this.hw, start: start, grip: m > 2 ? g.map(function (q) { return Math.round(q / m); }) : null };
  };
  Bat.prototype.save = function () { return { lut: Array.from(this.lut, function (v) { return Math.round(v * 99); }), len: this.len, hw: this.hw }; };
  Bat.prototype.load = function (o) { this.lut = Float32Array.from(o.lut, function (v) { return v / 99; }); this.len = o.len; this.hw = o.hw; this.last = null; return this; };

  // Which way is the bat pointing now? t in seconds. Returns {a, len, c}: c is how sure it is, 0 to 1.
  Bat.prototype.track = function (im, H, t) {
    var self = this, d = im.data, w = im.width, h = im.height, lut = this.lut, prev = this.prev && this.prev.length === d.length ? this.prev : null, T = H.T, hw = Math.max(1.2, this.hw * T), R1 = Math.min(1.9, this.len * 1.04), L = this.last, dt = L ? t - L.t : 9, guess = L && dt < 0.35 ? L.a + L.w * dt : H.arm, span = L && dt < 0.35 ? 0.5 + Math.abs(L.w) * dt * 0.8 + dt * 5 : 9;
    function p(x, y) { x = x | 0; y = y | 0; if (x < 0 || y < 0 || x >= w || y >= h) return 0; var i = (y * w + x) * 4, v = lut[cell(d[i], d[i + 1], d[i + 2])]; if (prev) { var m = Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]); if (m > 60) v = Math.min(1, v * 1.25 + 0.08); } return v; }
    function score(a) {
      var c = Math.cos(a), s = Math.sin(a), acc = 0, top = 0, end = 0, n = 0;
      for (var r = 0.42; r <= R1; r += 0.055) {
        var x = H.x + c * r * T, y = H.y + s * r * T, u = hw * 0.55, o = hw * 2.3, v = (p(x, y) * 1.2 + p(x - s * u, y + c * u) + p(x + s * u, y - c * u)) / 3.2 - 0.32 * (p(x - s * o, y + c * o) + p(x + s * o, y - c * o));
        acc += v - 0.16; n++; if (acc > top) { top = acc; end = r; }
      }
      var g = Math.abs(((a - guess) % 6.28319 + 9.42478) % 6.28319 - 3.14159);
      return { a: a, s: top / n - 0.05 * Math.max(0, g - span), len: end, raw: top / n };
    }
    var all = [], best = null; for (var i = 0; i < 72; i++) { var q = score(i * Math.PI / 36); all.push(q); if (!best || q.s > best.s) best = q; }
    for (i = -4; i <= 4; i++) { if (i) { q = score(best.a + i * 0.0175); if (q.s > best.s) best = q; } }
    // sharpen: the middle of everything nearly as good
    var sx = 0, sy = 0; for (i = -6; i <= 6; i++) { q = score(best.a + i * 0.0175); var k = Math.max(0, q.raw - best.raw * 0.75); sx += Math.cos(q.a) * k; sy += Math.sin(q.a) * k; } if (sx || sy) best.a = Math.atan2(sy, sx);
    var second = 0; all.forEach(function (o) { var g = Math.abs(((o.a - best.a) % 6.28319 + 9.42478) % 6.28319 - 3.14159); if (g > 0.55) second = Math.max(second, o.raw); });
    var conf = Math.max(0, Math.min(1, (best.raw - 0.07) / 0.2)) * Math.max(0, Math.min(1, (best.raw - second * 0.75) / (best.raw * 0.45 + 0.01)));
    if (conf > 0.12) { var W = 0; if (L && dt < 0.35) { W = (((best.a - L.a) % 6.28319 + 9.42478) % 6.28319 - 3.14159) / dt; W = Math.max(-28, Math.min(28, W)) * 0.7 + L.w * 0.3; } this.last = { a: best.a, w: W, t: t }; }
    this.prev = null; self.prev = new Uint8ClampedArray(d);
    return { a: best.a, len: best.len / this.len, c: conf };
  };
  // Dark or bright room: bring every picture to the same brightness, and wipe off the grain a camera adds in poor light.
  function level(im, st) {
    var d = im.data, w = im.width, h = im.height, n = d.length, sum = 0, m = 0, i; for (i = 0; i < n; i += 148) { sum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; m++; }
    var want = Math.max(0.8, Math.min(4, 142 / (sum / m + 1))); st.g = st.g ? st.g + (want - st.g) * 0.12 : want; var g = st.g;
    if (g > 1.25) {
      var s = st.buf && st.buf.length === n ? st.buf : (st.buf = new Uint16Array(n)), y, x, c, row = w * 4;
      for (y = 0; y < h; y++) for (c = 0; c < 3; c++) { i = y * row + c; s[i] = d[i] * 4; for (x = 1, i += 4; x < w - 1; x++, i += 4) s[i] = d[i - 4] + d[i] * 2 + d[i + 4]; s[i] = d[i] * 4; }
      for (y = 0; y < h; y++) { var u = y ? -row : 0, v = y < h - 1 ? row : 0; for (i = y * row, x = i + row; i < x; i += 4) { d[i] = (s[i + u] + s[i] * 2 + s[i + v]) * g / 16; d[i + 1] = (s[i + 1 + u] + s[i + 1] * 2 + s[i + 1 + v]) * g / 16; d[i + 2] = (s[i + 2 + u] + s[i + 2] * 2 + s[i + 2 + v]) * g / 16; } }
    } else if (Math.abs(g - 1) > 0.02) for (i = 0; i < n; i += 4) { d[i] *= g; d[i + 1] *= g; d[i + 2] *= g; }
    return im;
  }
  root.BatVision = { Bat: Bat, hold: hold, level: level };
})(typeof self !== 'undefined' ? self : globalThis);
