// Runs body tracking off the main thread so the game stays smooth.
// Classic worker on purpose: the MediaPipe loader uses importScripts.
var exports = {}, module = { exports: exports };
importScripts('../lib/mediapipe/vision_bundle.js');
importScripts('battrack.js');
var api = module.exports.PoseLandmarker ? module.exports : exports, pose = null, lastT = 0, cfg = null;

// Real bats. mode: 'off', 'scan' (learning what the bat looks like) or 'on' (following it).
var mode = 'off', bats = [null, null], scan = [null, null], where = [null, null], small = null, sx = null, light = {};
function picture(bitmap) {
  var h = 240, w = Math.round(bitmap.width / bitmap.height * h); if (!small || small.width !== w) { small = new OffscreenCanvas(w, h); sx = small.getContext('2d', { willReadFrequently: true }); }
  sx.drawImage(bitmap, 0, 0, w, h); return BatVision.level(sx.getImageData(0, 0, w, h), light);
}
// Player 1 is on the left of the mirrored picture, so on the right of this one.
function players(people) {
  if (cfg.people < 2) { var big = 0, id = 0; people.forEach(function (l, i) { var T = Math.abs(l[11][1] - l[23][1]); if (T > big) { big = T; id = i; } }); return people.map(function (_, i) { return i === id ? 0 : -1; }); }
  if (people.length > 1) return people[0][11][0] + people[0][12][0] > people[1][11][0] + people[1][12][0] ? [0, 1] : [1, 0];
  var x = people[0][11][0], d = where.map(function (q) { return q == null ? 9 : Math.abs(q - x); }); return [d[0] === d[1] ? (x > 0.5 ? 0 : 1) : d[0] < d[1] ? 0 : 1];
}
function watch(bitmap, people, t) {
  if (mode === 'off' || !people.length || typeof OffscreenCanvas === 'undefined') return null;
  var im = picture(bitmap), id = players(people);
  return people.map(function (l, k) {
    var i = id[k]; if (i < 0) return null; where[i] = l[11][0]; var H = BatVision.hold(l, im.width, im.height);
    if (mode === 'on') return bats[i] ? bats[i].track(im, H, t / 1000) : null;
    var S = scan[i] || (scan[i] = { bat: new BatVision.Bat(), run: 0, last: null, done: null }); if (S.done) return { done: 1, scan: 1 };
    var q = S.bat.find(im, H), L = S.last, good = q && q.score > 175 && q.len > 0.95 && !q.cut, still = L && q && Math.abs(q.a - L.a) < 0.12 && Math.hypot(H.x - L.x, H.y - L.y) < H.T * 0.14; S.last = q && { a: q.a, x: H.x, y: H.y };
    if (good && still) { if (++S.run > 4) S.bat.learn(im, H, q); } else { S.run = 0; if (S.bat.n < 8 && S.bat.n) S.bat = new BatVision.Bat(); }
    var o = { scan: Math.min(1, S.bat.n / 14), found: !!good, far: !!(q && q.cut), a: q ? q.a : 0, len: q ? q.len : 0, hw: q ? q.hw : 0.1, x: H.x / im.width, y: H.y / im.height, T: H.T / im.height };
    if (S.bat.n >= 14) { S.bat.finish(); var m = S.bat.measure(im, H, q); S.done = bats[i] = S.bat; o.scan = 1; o.done = 1; o.hw = m.hw; o.start = m.start; o.grip = m.grip; o.len = S.bat.len; o.fresh = 1; o.model = S.bat.save(); }
    return o;
  });
}

function make(delegate) {
  return api.PoseLandmarker.createFromOptions(
    { wasmLoaderPath: cfg.loader, wasmBinaryPath: cfg.wasm },
    {
      baseOptions: { modelAssetBuffer: new Uint8Array(cfg.model.slice(0)), delegate: delegate },
      canvas: typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : undefined,
      runningMode: 'VIDEO', numPoses: cfg.people || 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5
    });
}

onmessage = async function (e) {
  var m = e.data;
  if (m.type === 'init') {
    try {
      if (pose) { pose.close(); pose = null; }
      cfg = Object.assign(cfg || {}, m); var used = cfg.delegate || 'GPU';
      try { pose = await make(used); } catch (err) { if (used === 'CPU') throw err; used = 'CPU'; pose = await make(used); }
      cfg.delegate = used; postMessage({ type: 'ready', delegate: used });
    } catch (err) { postMessage({ type: 'fail', message: String(err && err.message || err) }); }
    return;
  }
  if (m.type === 'people') { cfg.people = m.people; if (pose) await pose.setOptions({ numPoses: m.people }); return; }
  if (m.type === 'bat') {
    mode = m.mode; if (mode === 'scan') { scan = [null, null]; bats = [null, null]; }
    if (m.models) bats = m.models.map(function (o) { return o ? new BatVision.Bat().load(o) : null; });
    if (mode === 'on') [0, 1].forEach(function (i) { if (!bats[i] && bats[1 - i]) bats[i] = new BatVision.Bat().load(bats[1 - i].save()); });   // one bat between two players
    return;
  }
  if (m.type === 'frame') {
    var t0 = performance.now(), out = [], err = null, seen = null, deep = [];
    try {
      if (pose) {
        lastT = Math.max(lastT + 1, m.t);
        var r = pose.detectForVideo(m.bitmap, lastT);
        out = r.landmarks.map(function (l) { return l.map(function (p) { return [p.x, p.y, p.z, p.visibility]; }); });
        deep = (r.worldLandmarks || []).map(function (l) { return l.map(function (p) { return [p.x, p.y, p.z]; }); });
        try { seen = watch(m.bitmap, out, m.t); } catch (e3) { seen = null; }
      }
    } catch (e2) { err = String(e2 && e2.message || e2); }
    m.bitmap.close();
    postMessage({ type: 'pose', t: m.t, people: out, world: deep, bats: seen, ms: performance.now() - t0, error: err });
  }
};
