import * as THREE from '../lib/three.module.min.js';
import { SHOTS, STYLES, TOUCH, clamp, shape } from './strokes.js';
import { MOVES, along } from './moves.js';
import { Recorder } from './record.js';
import { Studio } from './studio.js';
import { Tracker } from './tracker.js';
import { PhoneBat } from './phonebat.js';
import { Host } from './relay.js';
import { Link } from './link.js';
import { drawCode, loadReader, readCode } from './qr.js';
import { Player, loadBodies, kitMaterial, setShadows, mix, smooth } from './players.js';
import { Batsman, REST } from './batsman.js';
import { choose, swingLine } from './pro.js';
import { makeBat, disposeBat, ballMaterial, haloTexture, batThumb, ballThumb, BATS, STICKERS, BALLS, COLOURS, SIZES, DEFAULT_KIT, loadPhoto, photoOf } from './kit.js';
import { buildStadium } from './stadium.js';
import { Glow, Particles, Ribbon } from './fx.js';
import * as M from './match.js';
import { sfx, unlock, mute, bus, duck } from './audio.js';
import * as vox from './voice.js';

const $ = q => document.querySelector(q), on = (q, f) => $(q).addEventListener('click', f);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('shadow-innings.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('shadow-innings.' + k, JSON.stringify(v)); } catch {} } };
const show = (q, v) => { $(q).hidden = !v; };
const coarse = matchMedia('(pointer:coarse)').matches;
const cfg = { players: '1', hand0: 'right', hand1: 'right', n0: '', n1: '', mode: 'nets', overs: 2, level: 'easy', voice: 'on', running: 'jog', track: 'auto', gfx: 'auto', ball: 'white', spot: '#d8331a', spotOn: 'on', ringOn: 'on', time: 'night', ballSize: 'big', hold: 'air', copy: 'pro', lineOn: 'on', style: 'all', kit0: DEFAULT_KIT[0], kit1: DEFAULT_KIT[1], ...store.get('cfg2', {}) }; if (!cfg.v5) { cfg.v5 = 1; cfg.copy = 'pro'; }          // new in this version: Pro shots is offered first, once
if (cfg.mode === 'over' || cfg.mode === 'chase') { cfg.overs = cfg.mode === 'over' ? 1 : 3; cfg.mode = 'match'; }          // names from the first version
const boot = p => { $('#boot i').style.width = p * 100 + '%'; };

/* ---------- scene ---------- */
const high = cfg.gfx === 'high' || (cfg.gfx === 'auto' && !coarse);
const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: !high, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06;
let ratio = Math.min(devicePixelRatio || 1, high ? 2 : 1.6);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .15, 900); cam.layers.enable(1);
const BAT = { shirt: '#e5431f', trim: '#ffd24a', dark: '#7d1d10', pants: '#c93716', ink: '#fff7e6', pad: '#f3f0e6' };
const BOWL = { shirt: '#1d54b8', trim: '#8fe0ff', dark: '#0f2c66', pants: '#17469c', ink: '#ffffff', pad: '#f3f0e6' };
const UMP = { shirt: '#f1ede2', trim: '#2a2d35', dark: '#22252c', pants: '#2a2d35', ink: '#22252c' };
let loaded = 0; const tick = () => boot(++loaded / 7);
await Promise.all([loadBodies(tick), Promise.race([Promise.all([document.fonts.load('700 40px Teko'), document.fonts.load('500 20px Mukta')]), new Promise(r => setTimeout(r, 2500))])]); tick();
for (const k of [cfg.kit0, cfg.kit1]) if (k.photo) await loadPhoto(k.photo);
const world = buildStadium(scene, renderer, !high, cfg.time); world.pale(cfg.ball !== 'red'); setShadows(cfg.time); tick();
let glow = high ? new Glow(renderer) : null;
const parts = new Particles(scene, high ? 1500 : 700);

kitMaterial.faces = high;
const two = () => cfg.players === '2';
const names = i => (cfg['n' + i].trim() || 'Player ' + (i + 1)).toUpperCase();
const shirt = i => kitMaterial(BAT, names(i), ['31', '7'][i], i ? 3 : 1, !high);
const bats = [0, 1].map(i => new Batsman(scene, shirt(i), cfg['kit' + i]));
const fk = [7, 10, 18, 23].map((n, i) => kitMaterial(BOWL, ['VOLT', 'STORM', 'BLAZE', 'FROST'][i], n, i, true));
const field = M.FIELD.map((f, i) => { const p = new Player(scene, 'fielder', fk[i % 4]); p.def = f; return p; });
const bowler = new Player(scene, 'bowler', kitMaterial(BOWL, 'EXPRESS', '99', 2, true)); bowler.def = { name: 'bowler', bowler: true, x: .7, z: -17 };
const keeper = new Player(scene, 'keeper', kitMaterial({ ...BOWL, pad: '#d8452a' }, 'KEEPER', '1', 3, true)); keeper.def = { name: 'keeper', keeper: true, x: .45, z: 9.5 };
const umpire = new Player(scene, 'fielder', kitMaterial(UMP, 'UMPIRE', '', 3, true)); umpire.anim = 'stand';
const men = [...field, bowler, keeper];
let side = 1;                                            // -1 mirrors the field for a left-handed striker

const BR = .055, ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 28, 20), ballMaterial(cfg.ball)); ball.castShadow = true; scene.add(ball);
const sprite = (m, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, ...o })); s.visible = false; s.layers.set(1); scene.add(s); return s; };
const halo = sprite(haloTexture(cfg.ball)); halo.renderOrder = 5;
// closes in on the ball as it arrives: swing when the ring meets it
const ring = sprite((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const [w, f] of [[26, 'rgba(8,30,22,.55)'], [14, '#fff']]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); } return new THREE.CanvasTexture(c); })()); ring.renderOrder = 4;
function useBall(id) { cfg.ball = id; world.pale(id !== 'red'); ball.material = ballMaterial(id); halo.material.map.dispose(); halo.material.map = haloTexture(id); halo.material.needsUpdate = true; if (show3d.ball) show3d.ball.material = ballMaterial(id); }
// the kit room's display: a big bat and ball that turn slowly
const show3d = { g: new THREE.Group(), bat: null, ball: new THREE.Mesh(new THREE.SphereGeometry(.17, 32, 24), ballMaterial(cfg.ball)) }; show3d.g.position.set(0, 0, -6); show3d.g.visible = false; show3d.g.add(show3d.ball); scene.add(show3d.g);
const bshadow = new THREE.Mesh(new THREE.CircleGeometry(.09, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#06180a', transparent: true, opacity: .45, depthWrite: false })); scene.add(bshadow);
// red circle on the pitch: where the ball will land
const spot = new THREE.Group(), decal = (w, map) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); spot.add(m); return m; };
const spotArt = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = 512; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; });
function paintSpot(col) {                                // a target: glow, bold ring with a white edge, four pointers and a centre
  const g = spotArt[0].image.getContext('2d'), p = spotArt[1].image.getContext('2d'), arc = (x, r, w, f) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }; g.clearRect(0, 0, 512, 512); p.clearRect(0, 0, 512, 512);
  const q = g.createRadialGradient(256, 256, 60, 256, 256, 256); q.addColorStop(0, col + 'b0'); q.addColorStop(.62, col + '66'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  arc(g, 178, 46, 'rgba(12,10,8,.55)'); arc(g, 178, 36, col); arc(g, 200, 7, '#fff'); arc(g, 156, 5, '#fff');
  for (let i = 0; i < 4; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -78); g.lineTo(-27, -132); g.lineTo(27, -132); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = col; g.stroke(); g.restore(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(256, 256, 37, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(256, 256, 25, 0, 7); g.fill(); arc(p, 236, 22, col); arc(p, 236, 7, '#fff'); for (const t of spotArt) t.needsUpdate = true;
}
paintSpot(cfg.spot); const target = decal(1.12, spotArt[0]), pulse = decal(1.12, spotArt[1]); target.renderOrder = 1; pulse.renderOrder = 1.1; spot.position.y = .034; scene.add(spot);
const tail = new Ribbon(scene, 28, [1, .95, .85]), sweep = new Ribbon(scene, 13, [1.6, 1.35, .9]); sweep.soft = true;

// name plates over the two batters
const tags = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 84; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false, toneMapped: false })); s.renderOrder = 9; s.visible = false; s.layers.set(1); scene.add(s); s.userData = { c, t }; return s; });
function paintTags() { tags.forEach((s, i) => { const { c, t } = s.userData, g = c.getContext('2d'), a = G?.on === i; g.clearRect(0, 0, 320, 84); g.font = '700 58px Teko,sans-serif'; const w = Math.min(300, g.measureText(names(i)).width + 40); g.fillStyle = a ? '#ffc933' : '#9fd8ff'; g.beginPath(); g.roundRect(160 - w / 2, 6, w, 62, 12); g.fill(); g.beginPath(); g.moveTo(148, 66); g.lineTo(172, 66); g.lineTo(160, 82); g.fill(); g.fillStyle = '#1b1405'; g.textAlign = 'center'; g.fillText(names(i), 160, 56, 270); t.needsUpdate = true; }); }

function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); glow?.size(Math.round(w * ratio), Math.round(h * ratio)); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- input ---------- */
const tracker = new Tracker($('#vid')), hands = [{ ...REST }, { ...REST }];
let useCam = false, demo = null, latency = store.get('latency', .09), lastTrail = null;
let fake = null; const secs = () => fake ?? performance.now() / 1000;
const body = i => tracker.bodies[i], who = i => two() ? i : 0, reader = () => phone() ? pb : body(who(G?.on ?? 0)).reader;   // one person can play both batters
tracker.onPose = (b, i) => {
  const s = b.state; if (!s.ok) return; const f = s.feet, l = b.reader.last;
  Object.assign(hands[i], { x: s.x, y: s.y, fx: s.fx, fy: s.fy, crouch: s.crouch, lean: s.lean, tilt: s.tilt, bend: s.bend, vx: l?.vx || 0, vy: l?.vy || 0, lift0: f ? f[0][1] : 0, lift1: f ? f[1][1] : 0, step0: f ? Math.abs(f[0][0]) - .28 : 0, step1: f ? Math.abs(f[1][0]) - .28 : 0, real: s.real, fz: s.fz, spin: s.spin });
  if ((state === 'play' && !paused) || state === 'train') b.reader.push({ t: s.t, x: s.x, y: s.y, crouch: s.crouch, spin: s.real > .5 ? s.spin : null, bh: s.real > .6 ? Math.abs(s.fx) : null });
};
tracker.bodies.forEach((b, i) => {
  b.reader.onStroke = c => {
    if (phone()) return; if (state !== 'play' || c.id === 'defend' || i !== who(G.on)) return;                    // settling into the stance looks like a block; real blocks are read as the ball arrives
    c.trail = c.path.map(p => ({ x: p[0], y: p[1] })); takeStroke(c, c.tHit - latency);
  };
  b.reader.onSwing = (id, t) => { if (phone()) return; if (state === 'play' && !paused && pro() && i === who(G.on)) begin(id, t - latency); };
  b.reader.onImpact = t => { if (phone()) return; if (state === 'play' && !paused && i === who(G.on)) impact(t - latency); };
  b.reader.onSegment = (pts, crouch, c) => { if (state === 'train') caught(i, pts, crouch, c); };
});

// Swipes and keys: play the example hand path so the batsman moves the same way.
const LIKE = { square: 'cut', on: 'flick', uppercut: 'cut', punch: 'cover' }, FAM = { whirl: 'loft', flick: 'flick', pull: 'pull', cut: 'cut', sweep: 'sweep', reverse: 'reverse', switch: 'reverse', scoop: 'scoop', drive: 'cover' };
const move = id => MOVES.find(k => k.id === id) || MOVES.find(k => k.id === (LIKE[id] || FAM[SHOTS[id].family]));
function demoStroke(id, power = .8) {
  if (complete() && D && ph === 'fly') { const s = choose({ id, az: SHOTS[id].az }, { ...D, style: 'all' }); if (s.id === D.cue && (SHOTS[D.cue].sig || D.only)) id = D.cue; }      // the shot you were asked for, if you swiped its way
  const m = move(id); demo = { m, t: .5 }; takeStroke({ id, az: SHOTS[id].az + M.rnd(-8, 8), power, peak: 4 + power * 9, trail: m.pts.map(p => ({ x: p[1], y: p[2] })) }, secs());
}
let drag = null;
$('#gl').addEventListener('pointerdown', e => { if (state === 'play' && !useCam) drag = { x: e.clientX, y: e.clientY, t: secs(), id: e.pointerId }; });
const swipeEnd = (e, force) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = (e.clientX - drag.x) * side, dy = drag.y - e.clientY, L = Math.hypot(dx, dy), u = Math.min(innerWidth, innerHeight), dt = Math.max(.03, secs() - drag.t);
  if (!force && L < u * .3) return;
  drag = null; if (L < u * .05) return demoStroke('defend', .1);
  const a = Math.atan2(dx, dy) * 180 / Math.PI, h = D?.length === 'short' || D?.length === 'bouncer', p = clamp(L / dt / u / 3.2, .4, 1), good = h || D?.length === 'good';
  demoStroke(Math.abs(a) > 150 ? 'scoop' : a > 112 ? 'reverse' : a > 62 ? (good ? 'cut' : 'square') : a > 20 ? (h ? 'uppercut' : 'cover') : a > -20 ? (p > .68 ? 'loft' : 'straight') : a > -62 ? (h ? 'hook' : 'flick') : a > -112 ? (good ? 'pull' : 'sweep') : 'sweep', p);
};
addEventListener('pointermove', e => swipeEnd(e, false)); addEventListener('pointerup', e => swipeEnd(e, true)); addEventListener('pointercancel', () => { drag = null; });
const KEYS = { KeyW: 'straight', KeyE: 'cover', KeyD: 'cut', KeyA: 'pull', KeyQ: 'flick', KeyS: 'sweep', KeyX: 'scoop', KeyF: 'reverse', KeyR: 'uppercut', KeyZ: 'hook', Space: 'loft', KeyC: 'defend' };
addEventListener('keydown', e => {
  if (e.target.classList?.contains('nm')) return;
  if (studio.on) { if (e.code === 'Escape') studio.close(); return; }
  if (e.code === 'Escape' && state === 'play') return pause(!paused);
  if (state === 'play' && !paused && KEYS[e.code] && !e.repeat) { e.preventDefault(); demoStroke(KEYS[e.code], .85); }
});

/* ---------- phone bat ---------- */
const pb = new PhoneBat(); let link = null, latP = store.get('latencyP', .02);
pb.onSwing = (id, t) => { if (state === 'play' && !paused && phone()) { const b = bats[G.on], k = id === 'straight' ? D.cue : id; if (ph === 'fly' && !act) begin(id, t - latP); if (!b.pro) b.strike(swingAt(k, SHOTS[k].az, .7), .1); } };
pb.onImpact = t => { if (state === 'play' && !paused && phone()) impact(t - latP); };
pb.onStroke = c => { if (state === 'play' && !paused && phone()) takeStroke(c, c.tHit - latP); };
pb.onCentre = () => { link?.send({ say: 'Swing!', more: 'If the bat on screen points the wrong way, hold “Set straight” and stand still.', mode: 'bat', button: 'Set straight', buzz: 60 }); if (state === 'pair') { sfx.tick(1); useCam = true; newInnings(); } else say('Bat is straight again', 1.2); };
pb.onBadHold = why => link?.send({ say: 'Not quite', more: why === 'down' ? 'Point the top of the phone at the floor, like the toe of a bat.' : 'Turn the screen to face the laptop.', buzz: 200 });

/* ---------- stepping across ---------- */
// Metres from your usual spot, + towards the off side. The batsman moves with you, and the ball is judged from where you now stand.
let slide = 0; const place = () => { const b = body(who(G.on)); return useCam && !full() && tracker.live && b.state.ok ? b.state.slide || 0 : 0; };
const seenFrom = () => { const x = D.xh - slide; return { ...D, line: Math.abs(slide) < .08 ? D.line : x > .2 ? 'off' : x < -.1 ? 'leg' : 'middle' }; };

/* ---------- game ---------- */
let state = 'menu', paused = false, G = null, D = null, ph = 'idle', pt = 0, tau = 0, clock = [], hold = 0, act = null, wants = 0, armsUp = 0, capT = 0;
const full = () => cfg.copy === 'full', STILL = { crouch: 0, lean: 0, tilt: 0, bend: 0, lift0: 0, lift1: 0, step0: 0, step1: 0 };   // bat swing only: the body is the game's
const pro = () => cfg.copy === 'pro' || cfg.copy === 'phone', phone = () => useCam && cfg.copy === 'phone', complete = () => !useCam || pro();      // complete strokes: in Pro shots, and for swipes and keys
const jogging = () => useCam && !phone() && cfg.running === 'jog' && (full() || two());   // one player copying only the bat: runs are taken for you

function ends() {                                        // put both batters where they belong for the next ball
  const s = G ? G.on : 0, hd = i => cfg['hand' + who(i)] === 'left' ? -1 : 1; side = hd(s);
  bats.forEach((b, i) => { b.side = hd(i); body(i).side = hd(i); const st = i === s; b.setMode(st ? 'bat' : 'non'); b.fade = 0; b.shot = null; b.pro = null; b.ready = 0; b.plan = null; b.proOn = i === s && complete(); b.shape(null); b.g.rotation.y = st ? 0 : Math.PI; b.g.position.set(st ? 0 : -1.6 * side, 0, st ? 0 : -19.5); });
  men.forEach(p => { p.home = { x: p.def.x * side, z: p.def.z }; });
}
function newInnings() {
  if (studio.on) studio.close(); drillTag(); pend = null;
  const m = M.innings(cfg.mode, cfg.overs, cfg.level);
  G = { mode: cfg.mode, runs: 0, wkts: 0, balls: 0, on: 0, next: null, log: [], clean: 0, target: m.target, max: m.balls, maxW: m.wickets, P: [0, 1].map(() => ({ runs: 0, balls: 0, fours: 0, sixes: 0 })) };
  tracker.bodies.forEach((b, i) => { b.reader.reset(); b.reader.learned = store.get('learned.' + i, null); }); demo = null; lastTrail = null; T = null;
  swings = []; report(); state = 'play'; paused = false; show('#pair', false); for (const q of ['#menu', '#setup', '#end', '#paused', '#err', '#swap']) show(q, false);
  show('#hud', true); show('#pip', useCam); $('#pip').classList.toggle('big', pro()); $('#hud').classList.toggle('pro', pro() && useCam); $('#pn').textContent = two() ? 'Stay on your side' : 'Your swing'; nextBall(); sound(); wake();
  if (G.target) say(`Chase ${G.target} in ${cfg.overs} over${cfg.overs === 1 ? '' : 's'}`, 2.6); vox.call(two() ? 'welcome2' : 'welcome1', 3, .5);
}
function sound() { unlock(); const { ac, master } = bus(); if (ac && !sound.done) { sound.done = 1; vox.voiceInit(ac, master, { duck }); vox.preload(['four', 'six', 'bowled', 'caught', 'one', 'strike', 'dot', 'run']); } vox.setVoice(cfg.voice === 'on'); }
vox.captions(t => { $('#cap').textContent = t; show('#cap', !!t && state === 'play'); capT = t ? Math.max(2.2, t.length * .055) : 0; });
function placeField() {
  for (const p of men) { p.pos.set(p.home.x, 0, p.home.z); p.head2 = Math.atan2(-p.pos.x, p.pos.z + .5); p.anim = p === keeper ? 'crouch' : 'ready'; p.goal = null; p.u = 0; }
  umpire.pos.set(-.25 * side, 0, -22.6); umpire.head2 = Math.PI; umpire.anim = 'stand'; bowler.pos.set(.62 * side, 0, -33); bowler.head2 = Math.PI; bowler.anim = 'stand';
}
function nextBall() {
  D = M.bowl(cfg.level, drill ? M.ballFor(drill) : {}); if (drill) { D.cue = drill; D.only = true; } else if (complete()) D.cue = M.cueFor(D, cfg.style); D.style = cfg.style; line = null; pend = null; ph = 'wait'; pt = 0; tau = 0; clock = []; hold = 0; act = null; wants = 0; struck = 0; tail.clear(); world.reset(); ends(); placeField(); paintTags(); score(); $('#hud').classList.toggle('lh', side < 0);
  ball.visible = spot.visible = false; for (const q of ['#cue', '#shot', '#runbar']) show(q, false);
  if (G.max - G.balls === 1) vox.call('lastball', 3, .3); else if (G.target && G.target - G.runs <= 6 && G.max - G.balls <= 4 && Math.random() < .5) vox.call('close', 1, .3);
}
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function score() {
  $('#runs').textContent = G.mode === 'nets' ? G.runs : `${G.runs}/${G.wkts}`; const left = G.max - G.balls, need = G.target - G.runs;
  const ov = `${Math.floor(G.balls / 6)}.${G.balls % 6}`, t = G.mode === 'nets' ? ['Nets', `Overs ${ov}`] : [need > 0 ? `Need ${need} off ${left}` : 'Target reached', `Overs ${ov} of ${cfg.overs}`]; $('#info').innerHTML = `<b>${t[0]}</b><span>${t[1]}</span>`;
  $('#last').innerHTML = G.log.slice(-6).map(r => `<b class="${r === 4 ? 'f' : r === 6 ? 's' : r === 'W' ? 'w' : ''}">${r}</b>`).join('');
  const chip = (i, a) => `<div class="${a ? 'on' : ''}"><small>${a ? 'Batting' : 'Runner'}</small><span>${esc(names(i))}<em>${G.P[i].runs} (${G.P[i].balls})</em></span></div>`;
  $('#crease').innerHTML = chip(G.on, 1) + chip(1 - G.on, 0);
}
let msgT = 0; function say(t, d = 1.6) { $('#msg').textContent = t; show('#msg', true); msgT = d; }
const pop = el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
function flash(name, res, err) {
  $('#shot').classList.remove('mini');
  const b = $('#shot .big'); b.textContent = name; $('#shot .res').textContent = res || ''; show('#shot', true); pop(b);
  const lim = M.LEVELS[cfg.level].limit, has = err != null; show('#tim', has); show('#tl', has);
  if (has) { $('#tim i').style.left = clamp(50 + err / (lim * 1.25) * 50, 1, 99) + '%'; $('#tw').textContent = act?.j.word === 'Perfect' ? 'Perfect' : ''; }
}

// A stroke came in. tReal is when the bat was at the bottom of the swing.
function takeStroke(c, tReal) {
  if (state !== 'play' || paused) return;
  const label = () => { lastTrail = { pts: c.trail, until: secs() + 2.6 }; $('#pn').textContent = SHOTS[c.id].name; sfx.whoosh(c.power); };
  if (ph !== 'fly' || act) { if ((ph === 'wait' && pt > 1) || ph === 'run') label(); return; }
  if (useCam && !phone() && pro() && ['reverse', 'switchhit', 'revscoop'].includes(D.cue) && ['pull', 'hook', 'flick', 'sweep'].includes(c.id) && D.T - tau > .2) return;                       // taking the bat to the leg side first is how these strokes begin
  let err;
  if (hold && tReal > hold.t0) err = (tReal - hold.t0) * .8;
  else { let g = tau; for (let i = clock.length - 1; i >= 0; i--) if (clock[i][0] <= tReal) { g = clock[i][1]; break; } err = Math.min(0, g - D.T); }
  const lim = M.LEVELS[cfg.level].limit; label();
  if (err < -(lim + .12)) { if (tau > .15) say('Too early. Wait for the ball', .9); return; }
  if (bats[G.on].proOn && !demo) { const s = choose(c, seenFrom()); c = { ...c, id: s.id, az: s.az, pro: true, deep: s.deep }; } else if (demo) c.deep = !SHOTS[c.id].sig && (D.length === 'short' || D.length === 'bouncer');
  if (useCam && TOUCH.includes(c.id)) err *= .5;           // ramps, glances and late cuts only have to be there when the ball arrives
  $('#pn').textContent = SHOTS[c.id].name; const j = M.judge(D, c, err, cfg.level), lead = Math.max(.07, D.T - tau);
  if (useCam && j.kind !== 'miss' && c.id !== 'defend') { if (phone()) { latP = clamp(latP + err * .1, 0, .12); store.set('latencyP', +latP.toFixed(3)); } else { latency = clamp(latency + err * .12, 0, .28); store.set('latency', +latency.toFixed(3)); } }
  if (useCam && (c.pts || c.phone)) { measure(c, err); keepSwing(c); } if (c.phone) link?.send({ say: SHOTS[c.id].name, more: `${c.kph} km/h, ${swings.at(-1).time.toLowerCase()}`, speed: c.kph }); act = { c, j, err, lead }; const at = M.ballAt(D, D.T); sweep.clear();
  if (bats[G.on].proOn) { const b = bats[G.on], at2 = M.ballAt(D, D.T), P = { id: c.id, az: c.az, deep: c.deep, power: c.power, missed: j.kind === 'miss', at: V(at2.x - slide, at2.y, at2.z) }; if (b.pro && (phone() || b.pro.t < .45)) b.adjust(P); else b.strike(P, demo ? clamp(lead, .1, .24) : Math.min(lead, .12)); }
  else if (useCam && !demo) bats[G.on].shape(SHOTS[c.id].family); else bats[G.on].play(c.id, c.az, lead, at, j.kind === 'miss', false); if (tau >= D.T - .07) { ph = 'meet'; pt = 0; }
}

// What the camera saw of this swing: speed, timing and direction. A torso is taken as half a metre and a bat as 72 cm from hands to toe.
let swings = [], drill = null, startDrill = null, pend = null; const clips = [], rec = tracker.rec = new Recorder();
// The camera pictures (or the phone's readings) around this swing are kept for "Watch my batting": the last six.
function keepSwing(c) {
  const w = swings.at(-1), at = M.ballAt(D, D.T), hit = c.phone ? c.tHit : c.tHit; if (c.id === 'defend') return;
  pend = { until: secs() + .42, hit, id: c.id, az: c.az, deep: c.deep, name: SHOTS[c.id].name, kph: w.kph, bat: w.bat, ms: w.ms, early: w.early, time: w.time, side, who: who(G.on), two: two(), D: { ...D }, at: { x: at.x - slide, y: at.y, z: at.z }, was: c.phone };
}
function clipSwing() {
  const p = pend, a = p.hit - .8, b = p.hit + .5; pend = null; p.frames = rec.cut(a, b).map(f => ({ t: f.t - p.hit, cv: f.cv, P: f.P?.[p.who] || null })); if (p.was) p.phone = pb.hist.filter(q => q.t > a && q.t < b).map(q => ({ t: q.t - p.hit, d: q.d, n: q.n }));
  if (!p.was && p.frames.filter(f => f.P).length < 8) return rec.give(p); clips.unshift(p); while (clips.length > 6) rec.give(clips.pop()); show('#pw', true); show('#wb', true); show('#wb2', true);
}
function measure(c, err) {
  let hand = 0, tip = c.phone ? c.kph / 3.6 : 0; for (const p of c.pts || []) { const v = (p.v || 0) * .5; hand = Math.max(hand, v); if (p.spin != null) tip = Math.max(tip, v + Math.min(38, Math.abs(p.spin)) * .72); }
  const az = Math.round(Math.abs(c.az)), w = { name: SHOTS[c.id].name, bat: tip > 0, kph: Math.round((tip || hand) * 3.6), ms: Math.round(Math.abs(err) * 100) * 10, early: err < 0, side: az < 8 ? 'Straight' : az > 150 ? 'Behind' : `${az}° ${c.az > 0 ? 'off' : 'leg'} side` };
  w.time = Math.abs(err) <= Math.max(.03, M.LEVELS[cfg.level].perfect) ? 'On time' : `${w.ms} ms ${w.early ? 'early' : 'late'}`; swings.push(w); report();
}
function report() {
  const w = swings.at(-1); show('#pa', !!w); if (w) $('#pa').innerHTML = `<span><b>${w.kph}</b> km/h ${w.bat ? 'bat' : 'hands'}</span><span><b>${w.time}</b></span><span><b>${w.side}</b></span>`;
  show('#rep', !!swings.length); if (!swings.length) return; const top = Math.max(...swings.map(s => s.kph)), ok = swings.filter(s => s.time === 'On time').length;
  const last5 = swings.slice(-5), mean = last5.reduce((a, s) => a + (s.early ? -s.ms : s.ms), 0) / last5.length, tip = last5.length < 3 ? '' : mean < -70 ? `You swing about ${Math.round(-mean / 10) * 10} ms early. Wait for the ball a little longer.` : mean > 70 ? `You swing about ${Math.round(mean / 10) * 10} ms late. Start your swing sooner.` : 'Your timing is good. Now swing faster for more power.';
  $('#rep').innerHTML = `<h3>Your swings</h3><table><thead><tr><th>Shot</th><th>${swings.some(s => s.bat) ? 'Bat' : 'Hand'} speed</th><th>Timing</th><th>Direction</th></tr></thead><tbody>${swings.slice(-5).reverse().map(s => `<tr><td>${s.name}</td><td>${s.kph} km/h</td><td>${s.time}</td><td>${s.side}</td></tr>`).join('')}</tbody></table>${tip ? `<p><strong>${tip}</strong></p>` : ''}<p>Fastest ${top} km/h. ${ok} of ${swings.length} on time. Speeds are estimates from the camera.</p>`;
}

// Pro shots: your downswing has started, so the batsman's stroke starts now, without waiting to see how it ends.
const swingAt = (id, az, power, missed) => { const s = choose({ id, az }, seenFrom()), at = M.ballAt(D, D.T); return { ...s, power, missed, at: V(at.x - slide, at.y, at.z) }; };
function begin(id, tReal) {
  const b = bats[G.on]; if (ph !== 'fly' || act || (b.pro && !phone() && b.pro.t < .5) || D.T - tau > .75) return;
  if (id === 'straight') id = D.cue; const cue = SHOTS[id].az, lead = clamp(.17 - (secs() - tReal) * .35, .07, .15); b.strike(swingAt(id, cue, .7), lead); sfx.whoosh(.5);
}
// The bat has gone through the ball. Sound, sparks and a held breath now; the stroke is named a moment later.
let struck = 0;
function errorAt(tReal) { if (hold && tReal > hold.t0) return (tReal - hold.t0) * .8; let g = tau; for (let i = clock.length - 1; i >= 0; i--) if (clock[i][0] <= tReal) { g = clock[i][1]; break; } return Math.min(0, g - D.T); }
function impact(tReal) {
  if (ph !== 'fly' || act || struck) return; if (Math.abs(errorAt(tReal)) > M.LEVELS[cfg.level].limit * .85 || D.T - tau > .16) return;
  struck = secs(); const at = M.ballAt(D, D.T), p = V(at.x * side, at.y, at.z); const b = bats[G.on]; if (b.proOn) { if (!b.pro) b.strike(swingAt('straight', 0, .7), .05); else if (b.pro.t < 0 && !phone()) { b.pro.lead = Math.min(b.pro.lead, .05); b.pro.t = Math.max(b.pro.t, -.02); } } else b.meet(p.clone().sub(b.g.position)); sfx.bat(.75); if (phone()) link?.send({ hit: clamp(pb.speed / 7, .2, 1) }); parts.sparks(p, 1); shake = .03;
}
function contact() {
  const { c, j, err } = act, at = M.ballAt(D, D.T), W = j.word === 'Early' ? 'early' : j.word === 'Late' ? 'late' : 'wrong';
  if (j.kind === 'miss') { act.gone = true; ph = 'past'; pt = 0; tau = D.T; flash(SHOTS[c.id].name, j.word === 'Perfect' ? 'Missed: wrong shot for that ball' : `Missed: too ${j.word.toLowerCase()}`, err); if (!M.hitsStumps(D)) vox.call(W, 1, .5); return; }
  const R = M.playShot(D, c, j, err, men.map(p => p.def), cfg.level); act.L = R.L; act.fl = R.fl; act.out = R.out; act.f = 0; ph = 'hit'; pt = 0; spot.visible = false; show('#cue', false);
  const o = act.out, p = V(at.x * side, at.y, at.z);
  if (j.kind === 'edge') { sfx.edge(); if (!o.wicket) vox.call('edge', 2, .3); } else if (!struck) { if (useCam && !demo && !bats[G.on].proOn) bats[G.on].meet(p.clone().sub(bats[G.on].g.position)); sfx.bat(j.kind === 'block' ? .15 : c.power * j.q); parts.sparks(p, j.kind === 'block' ? .3 : .5 + j.q); }
  if (j.kind === 'hit') { G.clean++; if (j.word === 'Perfect' && !o.boundary && Math.random() < .3) vox.call('perfect', 1, .4); }
  tail.clear(); shake = j.kind === 'hit' ? .05 * c.power * j.q : 0; flash(j.kind === 'edge' ? 'Edged!' : SHOTS[c.id].name, '', c.id === 'defend' ? null : err);
  // running: jog on the spot, or let the game take the runs that are there
  const back = o.back + (jogging() ? .55 : .1); act.R = { can: !o.boundary && !o.wicket && j.kind !== 'block' && (jogging() || o.runs > 0), jog: jogging(), p: 0, done: 0, moving: false, pace: 0, back, fl: Math.hypot(o.at?.x || 0, (o.at?.z || 0) + 10) / 27 };
  if (o.by != null) { const q = men[o.by]; q.goal = { x: o.at.x * side, z: o.at.z, t: Math.max(.2, o.end / 60), x0: q.pos.x, z0: q.pos.z, main: true, high: o.at.y > .9 }; }
  const e = act.fl.pts[Math.min(o.end, act.fl.pts.length - 1)];
  men.filter(q => q !== keeper && !q.goal).map(q => [q, Math.hypot(q.pos.x - e.x * side, q.pos.z - e.z)]).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([q]) => { const x = mix(q.pos.x, e.x * side, .6), z = mix(q.pos.z, e.z, .6), d = Math.hypot(x - q.pos.x, z - q.pos.z); q.goal = { x, z, t: Math.max(.3, d / 6), x0: q.pos.x, z0: q.pos.z }; });
}

const LX = [1.25, -1.35];                                // lanes: striker, runner (off side is +)
function running(dt) {
  const R = act.R; if (!R?.can) return; const s = G.on, l0 = body(who(s)).jog, l1 = body(who(1 - s)).jog;
  if (R.jog) {
    const go = Math.max(l0, l1) > .42 && pt > .5, left = R.back - pt;
    // people can't stop dead, so nobody sets off for a run that is plainly not there
    const need = M.PITCH_RUN / M.runSpeed(Math.max(l0, .6), Math.max(l1, .6), cfg.level), there = left > need * { easy: .95, medium: .8, hard: .66 }[cfg.level];
    if (!R.moving && go && there) { R.moving = true; if (R.done === 0 && Math.random() < .5) vox.call('run', 2); }
    if (R.moving) { R.pace = mix(R.pace, 1, Math.min(1, dt * 8)); R.p += M.runSpeed(l0, l1, cfg.level) * dt / M.PITCH_RUN; if (R.p >= R.done + 1) { R.done++; sfx.tick(1); R.moving = go && there; if (!R.moving) R.p = R.done; } } else R.pace = mix(R.pace, 0, Math.min(1, dt * 7));
    const b = $('#runbar'), hot = !there; show('#runbar', pt > .35); $('#shot').classList.toggle('mini', pt > .9); b.querySelector('u').style.width = clamp(left / R.back, 0, 1) * 100 + '%'; b.classList.toggle('hot', hot);
    const t = R.done ? `${R.done} run${R.done > 1 ? 's' : ''}${R.moving ? '...' : hot ? '. Stay!' : '. Again?'}` : R.moving ? 'Run!' : hot ? 'Stay!' : 'Run on the spot!', k = b.querySelector('b'); if (k.textContent !== t) k.textContent = t;
  } else { const n = act.out.runs, u = clamp((pt - .35) / (R.back - .5), 0, 1); R.p = n * u; R.done = Math.floor(R.p + .001); R.moving = u > 0 && u < 1; R.pace = mix(R.pace, R.moving ? 1 : 0, Math.min(1, dt * 8)); }
  if (R.p > 0 || R.moving) lanes(R, R.jog ? l0 : 1, R.jog ? l1 : 1);
}
function lanes(R, l0, l1) {
  const dt = 1 / 60, s = G.on;
  [s, 1 - s].forEach((i, k) => {
    const b = bats[i], odd = Math.floor(R.p + 1e-6) % 2, u = R.p - Math.floor(R.p + 1e-6), out = (odd === 0) === (k === 0), z = out ? mix(-.5, -19.5, u) : mix(-19.5, -.5, u);
    if (b.mode !== 'run') { b.setMode('run'); b.x0 = k ? -1.6 : -.44; } b.pace = Math.max(.12, R.pace * (.55 + .45 * (k ? l1 : l0)));
    b.g.position.set(mix(b.x0, LX[k], smooth(Math.min(1, R.p / .14))) * side, 0, z); b.g.rotation.y = out ? 0 : Math.PI;
    if (R.moving && Math.random() < dt * 9) parts.dust(V(b.g.position.x, 0, z), .12);
  });
}
function finishRun(R, dt) {                              // walk the batters to their creases once the ball is dead
  R.end ??= Math.round(R.p - R.done > .5 && R.made ? R.done + 1 : R.done); R.p += clamp(R.end - R.p, -dt * .45, dt * .45); if (Math.abs(R.end - R.p) < .002) R.p = R.end; R.pace = R.p === R.end ? 0 : .7; lanes(R, 1, 1);
}
function ballHome() {                                    // the throw has come in
  const R = act.R; show('#runbar', false); let n = R.jog ? R.done : act.out.runs, out = null;
  if (R.jog && R.moving) { const v = M.atTheCrease(R.p - R.done, cfg.level); if (v === 'made') { n++; R.made = true; } else if (v === 'out') out = 'Run out'; }
  if (out) { sfx.stumps(); world.break(act.out.at.z < -10 ? 1 : 0); vox.call(two() && Math.random() < .35 ? 'mixup' : 'runout', 4, .1); } else sfx.glove();
  settle(n, out);
}

function settle(r, wicket) {                             // the ball is dead
  ph = 'dead'; pt = 0; G.balls++; show('#runbar', false); const P = G.P[G.on], o = act?.out, was = P.runs, id = act?.c.id; P.balls++; G.runs += r; P.runs += r;
  if (wicket) {
    G.wkts++; G.log.push('W'); $('#shot .res').textContent = wicket === 'Bowled' && !act ? '' : G.mode === 'nets' ? wicket : `Out! ${wicket}`; if (wicket === 'Run out') flash('Run out!', r ? `${r} run${r > 1 ? 's' : ''} counted` : '');
    sfx.groan(); world.want = .5; umpire.anim = 'signalOut'; men.forEach(p => { if (p.pos.distanceTo(cam.position) > 4) { p.goal = null; p.anim = 'cheer'; } });
    if (wicket !== 'Run out') vox.call(wicket === 'Bowled' ? 'bowled' : wicket === 'Caught behind' ? 'behind' : 'caught', 4, .15);
  } else {
    G.log.push(r); const six = r === 6 && o?.boundary, four = r === 4 && o?.boundary; if (four) P.fours++; if (six) P.sixes++;
    $('#shot .res').textContent = six ? 'SIX' : four ? 'FOUR' : o?.dropped ? `Dropped! ${r} run${r === 1 ? '' : 's'}` : r ? `${r} run${r === 1 ? '' : 's'}` : act?.gone || !act ? $('#shot .res').textContent : 'No run';
    if (six || four) {
      sfx.cheer(six ? 1 : .75); world.want = six ? 1.6 : 1; umpire.anim = six ? 'signal6' : 'signal4'; if (six) for (let i = 0; i < 7; i++) fire.push(i * .28 + Math.random() * .1);
      const k = `${six ? 'six' : 'four'}_${id === 'hook' ? 'pull' : id}`; vox.call(vox.has(k) && Math.random() < .5 ? k : six ? 'six' : 'four', 3, .1);
    } else if (r) { sfx.cheer(.2); vox.call(o?.dropped ? 'dropped' : r >= 3 ? 'three' : r === 2 ? 'two' : Math.random() < .5 ? 'strike' : 'one', 2, .1); }
    else if (o && !o.dropped) vox.call(act.j.kind === 'block' ? 'block' : 'dot', 1, .3);
    if (was < 50 && P.runs >= 50) vox.call('fifty', 5, 1.6);
  }
  // strike: odd runs swap the batters, and so does the end of an over
  { const odd = r % 2 === 1, over = G.balls % 6 === 0; if (odd !== over) { G.next = 1 - G.on; G.why = odd ? (r === 1 ? 'One run, strike changes' : 'Three runs, strike changes') : 'End of the over, strike changes'; } }
  score();
}
function after() {
  if (G.target && (G.runs >= G.target || G.balls >= G.max || G.wkts >= G.maxW)) return finish();
  if (G.next == null) return nextBall();
  G.on = G.next; G.next = null; ph = 'swap'; pt = 0; show('#shot', false); const b = $('#swap'); b.querySelector('b').textContent = `${names(G.on)} to bat`; b.querySelector('span').textContent = G.why; show('#swap', true); pop(b); sfx.tick(1); score(); paintTags(); if (G.why.startsWith('End')) vox.call('overup', 2, .1);
}
function finish() {
  const won = G.runs >= G.target, tie = G.runs === G.target - 1, k = `match${cfg.overs}.${cfg.level}${two() ? '.2p' : ''}`, best = store.get('best.' + k, 0); if (G.runs > best) store.set('best.' + k, G.runs);
  state = 'end'; show('#cap', false); $('#et').textContent = won ? 'You won!' : tie ? 'Tied' : G.target - G.runs > 6 ? 'You lost' : 'So close';
  const left = G.max - G.balls, P = G.P, s = (n, w, e = 's') => `${n} ${w}${n === 1 ? '' : e}`; $('#ed').textContent = won ? `Chased ${G.target} with ${s(left, 'ball')} left` : `${G.runs} made, target was ${G.target}`; $('#ed').textContent += `. Best score: ${Math.max(best, G.runs)}`;
  $('#es').innerHTML = P.map((p, i) => `<span class="pl"><strong>${esc(names(i))}</strong><b>${p.runs}</b>${s(p.balls, 'ball')}, ${s(p.fours, 'four')}, ${s(p.sixes, 'six', 'es')}</span>`).join(''); $('#es').classList.add('duo');
  show('#eh', useCam && !phone()); if (phone()) link?.send({ say: 'Innings over', more: 'Tap to bat again.', button: 'Bat again' }); show('#end', true); armsUp = 0; vox.call(won ? 'win' : tie ? 'tie' : 'lose', 5, .2); if (won) { sfx.cheer(1); world.want = 2; for (let i = 0; i < 16; i++) fire.push(i * .35); parts.confetti(cam.position); }
}

function step(dt) {
  pt += dt; if ((ph === 'hit' || ph === 'past' || ph === 'dead') && pt > .9) bats[G.on].shape(null); const real = secs(), rd = reader();
  if (useCam && tracker.batMode === 'on') { batLost = body(who(G.on)).real < .25 ? batLost + dt : 0; if (batLost > 9 && !G.told) { G.told = 1; say('I can’t follow your bat. Pause and scan it again', 3.5); } }
  pb.side = side; if (D) pb.hint = D.cue === 'square' || SHOTS[D.cue].family === 'cut' || (D.line === 'off' && D.length !== 'full') ? 'cut' : 'pull';
  if (ph === 'wait' && !G.balls) for (const b of tracker.bodies) b.spots = 0;                   // until the first ball, wherever you stand is your spot
  if (!act || !act.fl) { const to = ph === 'swap' ? 0 : place(); slide += (to - slide) * (1 - Math.exp(-dt * 14)); bats[G.on].g.position.x = slide * side; }
  { const b = bats[G.on]; b.proOn = complete(); b.ready = b.proOn && ((ph === 'run' && pt > 1.45) || (ph === 'fly' && !act)) ? .45 + .4 * clamp(ph === 'fly' ? tau / D.T : 0, 0, 1) : 0; if (b.proOn && D && !b.plan) b.plan = choose({ id: D.cue, az: SHOTS[D.cue].az }, D); }
  if (pend && secs() > pend.until) clipSwing();
  if (ph === 'wait') {
    const B = tracker.active(), lost = phone() ? (pb.age > 1 ? 0 : -1) : useCam ? B.findIndex(b => real * 1000 - b.seen > 600) : -1, calm = rd.speed < 1.8 || !useCam; wants = lost < 0 && calm ? wants + dt : 0;
    if (lost >= 0 && pt > 1) { $('#msg').textContent = phone() ? (link?.open ? 'Waiting for the phone. Is its screen on?' : 'Phone connection lost. Pause, then connect it again') : two() ? `${names(lost)}, step back into view` : 'Step back so I can see your hands'; show('#msg', true); msgT = .3; }
    if (pt > (G.balls ? .8 : 2.2) && wants > .35) { ph = 'run'; pt = 0; spot.position.set(D.bx * side, .034, D.bz); spot.visible = cfg.spotOn === 'on'; }
  } else if (ph === 'swap') { if (pt > 1.9) { show('#swap', false); nextBall(); } }
  else if (ph === 'run') {
    const RUN = 1.7, u = pt - RUN; bowler.pos.z = mix(-33, -18.9, Math.min(1, pt / RUN)); bowler.head2 = Math.PI;
    if (u < -.34) bowler.anim = 'run'; else { bowler.anim = 'bowl'; bowler.u = u; }
    if (u >= 0) { ph = 'fly'; tau = 0; pt = 0; ball.visible = true; tail.clear(); if (cfg.level === 'easy' || drill || (complete() && SHOTS[D.cue].sig)) { $('#cue').innerHTML = `<small>${D.name}, ${{ off: 'off side', middle: 'on the stumps', leg: 'leg side' }[D.line]}</small>${SHOTS[D.cue].name}`; show('#cue', true); } }
  } else if (ph === 'fly') {
    bowler.u = pt; const slow = M.LEVELS[cfg.level].slow, x = D.T - tau, moving = useCam && (rd.swinging || rd.speed > 2.4 || (struck && real - struck < .45)); let rate = 1;
    if (!act) {
      if (x <= 0) { hold ||= { t0: real }; const h = real - hold.t0; rate = (moving && h < .5) || h < (useCam ? .2 : .16) ? .03 : 9; }
      else if (struck) rate = .25;
      else if (x < .26) rate = slow + (1 - slow) * x / .26;
    }
    if (rate === 9) {
      if (useCam && pro() && TOUCH.includes(D.cue) && rd.stirred(real)) { takeStroke({ id: D.cue, az: SHOTS[D.cue].az, power: .45, trail: rd.trail.slice() }, hold.t0); if (act) return; }
      if (useCam && rd.blocking(real)) { takeStroke({ id: 'defend', az: 0, power: .1, trail: rd.trail.slice() }, hold.t0); if (act) return; }
      act = null; ph = 'past'; pt = 0; return;
    }
    if (useCam && !demo && !act && tau > D.T * .3) bats[G.on].shape(D.length === 'short' || D.length === 'bouncer' ? (D.line === 'off' ? 'cut' : 'pull') : 'drive');   // forward to a full ball, back to a short one
    const before = tau; tau += dt * rate; clock.push([real, tau]); if (clock.length > 90) clock.shift();
    if (tau > D.t1 + .12) spot.visible = false;
    if (before < D.t1 && tau >= D.t1) { sfx.bounce(); parts.dust(V(D.bx * side, 0, D.bz), 1.2); }
    if (act && tau >= D.T) { tau = D.T; contact(); }
  } else if (ph === 'meet') { if (pt >= act.lead) contact(); }
  else if (ph === 'past') {
    tau += dt; const b = M.ballAt(D, tau); spot.visible = false; if (!act && $('#shot').hidden) flash('Left alone', '', null);
    if (M.hitsStumps(D) && b.z >= M.STUMPS_Z && !D.done) { D.done = true; sfx.stumps(); world.break(); if (!act) flash('Bowled', '', null); settle(0, 'Bowled'); return; }
    if (b.z > 8.6) { sfx.glove(); keeper.anim = 'catch'; ball.visible = false; if (!act) vox.call('leave', 1, .2); settle(0); }
  } else if (ph === 'hit') {
    act.f += dt * 60; running(dt); const o = act.out, R = act.R, q = o.by != null ? men[o.by] : null;
    if (act.f < o.end) return;
    if (o.boundary) { settle(o.runs); ph = 'roll'; return; }
    if (!act.got) { act.got = pt; if (q) { q.goal = null; q.anim = o.wicket || o.at.y > .9 ? 'catch' : 'pick'; if (!o.wicket) sfx.glove(); } if (o.wicket) return settle(0, o.wicket); if (o.dropped) vox.call('dropped', 3, .1); }
    if (!R.can) { if (pt > act.got + .25) settle(0); return; }
    const rel = Math.max(act.got + .3, R.back - R.fl); if (q && pt > rel - .24 && !act.thrown) { act.thrown = rel; q.anim = 'throw'; q.u = 0; q.head2 = Math.atan2(-q.pos.x, q.pos.z + 10); }
    if (R.jog && !R.moving && !R.done && pt > act.got + 1.1 && pt > 2) return ballHome();
    if (pt >= R.back) ballHome();
  } else if (ph === 'roll') { act.f = Math.min(act.f + dt * 60, act.fl.pts.length - 1); if (pt > 2.5) after(); }
  else if (ph === 'dead') { const Q = act?.R; if (Q?.can && Q.p !== Q.end) finishRun(Q, dt); if (pt > (G.log.at(-1) === 'W' ? 2.6 : 1.7)) after(); }
}

/* ---------- drawing ---------- */
const camP = V(2, 2.4, 6), camL = V(0, 1, -8), wantP = V(), wantL = V(), fire = []; let shake = 0, fov = 48;
const sinceHit = () => pt + (ph === 'dead' ? 9 : 0);
function camera(dt, t) {
  const tall = cam.aspect < 1, s = side, R = act?.R, live = act?.fl && (ph === 'hit' || ph === 'roll' || ph === 'dead'); let k = 5, f = tall ? 60 : 44;
  if (studio?.on) return studio.camera(cam, (p, l, f, k) => { const e = 1 - Math.exp(-dt * k); camP.lerp(p, e); camL.lerp(l, e); fov += (f - fov) * e; cam.position.copy(camP); cam.lookAt(camL); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); } });
  if (state === 'kit') { const d = tall ? 4.3 : 2.7, h = Math.tan(20 * Math.PI / 180) * d; f = 40; const w = $('#kpan').getBoundingClientRect(), dx = tall ? 0 : -h * cam.aspect * (w.width / innerWidth), dy = tall ? -h * (w.height / innerHeight) : 0; wantP.set(dx, 1.22 + dy, -6 + d); wantL.set(dx, 1.2 + dy, -8); k = 7; }
  else if (state === 'menu' || state === 'setup' || state === 'scan' || state === 'train') { const a = t * .06; wantP.set(tall ? .5 : 1.4 + Math.sin(a) * .5, 1.75 + Math.sin(a * 1.7) * .15, tall ? 3.9 : 3.5); wantL.set(tall ? -.35 : -1.5, tall ? .25 : 1.05, -2.2); }
  else if (live && R?.can && sinceHit() > .55) {         // both batters running, with the ball beyond them
    const e = act.out.at || act.fl.pts.at(-1), dx = e.x * s, dz = e.z + 10, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, far = tall ? 25 : 18; wantP.set(-ux * far, tall ? 13 : 8.5, -10 - uz * far); wantL.set(ux * 3.5, .4, -10 + uz * 3.5); k = 3; f = tall ? 58 : 46;
  } else if (live && (ph !== 'hit' || pt > .2)) {
    const p = act.fl.pts[Math.min(Math.floor(act.f), act.fl.pts.length - 1)], d = Math.hypot(p.x, p.z) || 1, q = smooth((pt + (ph === 'hit' ? 0 : 1) - .2) / .8);
    const ux = p.x * s / d, uz = p.z / d; wantP.set(mix(1 * s, -ux * 7, q) + p.x * s * .3, mix(2, 5.5 + d * .1, q), mix(4.6, -uz * 8, q) + p.z * .3); wantL.set(p.x * s, Math.max(.5, p.y * .85), p.z); k = 3.6; f = mix(f, tall ? 44 : 30, smooth((d - 8) / 50));
    if (ph === 'roll' && act.out.runs === 6) { wantL.set(p.x * s * 1.3, 27, -10 + (p.z + 10) * 1.3); k = 2.4; f = tall ? 66 : 54; }   // look up for the fireworks
  } else { wantP.set((tall ? .5 : .95) * s, tall ? 1.95 : 1.8, tall ? 4.3 : 3.7); wantL.set((tall ? -.08 : .1) * s, tall ? .85 : .98, -6); }
  const e = 1 - Math.exp(-dt * k); camP.lerp(wantP, e); camL.lerp(wantL, 1 - Math.exp(-dt * k * 1.6)); fov += (f - fov) * e;
  cam.position.copy(camP); if (shake > .001) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; shake *= Math.exp(-dt * 9); }
  cam.lookAt(camL); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
const bp = {}, tmp = V(), dir = V();
function drawBall(dt) {
  if (ph === 'fly' || ph === 'meet' || ph === 'past') { M.ballAt(D, ph === 'meet' ? D.T : tau, bp); ball.position.set(bp.x * side, bp.y, bp.z); }
  else if (act?.fl && (ph === 'hit' || ph === 'roll' || ph === 'dead')) {
    if (act.thrown && !act.out.wicket) { const p = act.out.at, u = clamp((sinceHit() - act.thrown) / Math.max(.2, act.R.back - act.thrown), 0, 1), z = p.z < -10 ? -20.9 : .95; ball.position.set(mix(p.x * side, 0, u), mix(1.5, .6, u) + Math.sin(u * Math.PI) * act.R.fl * 1.5, mix(p.z, z, u)); }
    else { const i = Math.min(act.f, act.out.boundary ? 1e9 : act.out.end, act.fl.pts.length - 1), a = act.fl.pts[Math.floor(i)], b = act.fl.pts[Math.ceil(i)], u = i % 1; ball.position.set(mix(a.x, b.x, u) * side, mix(a.y, b.y, u), mix(a.z, b.z, u)); }
  }
  const d = cam.position.distanceTo(ball.position), inAir = ph === 'fly' || ph === 'meet' || ph === 'past';
  // never smaller than the chosen size on screen, however far away it is
  const px = SIZES[cfg.ballSize] * (inAir ? 1 : .85), z = Math.max(1.15, px / 2 * 2 * d * Math.tan(cam.fov * Math.PI / 360) / innerHeight / BR); ball.scale.setScalar(z); ball.rotation.x -= dt * 14;
  halo.visible = ball.visible && state !== 'kit'; ball.layers.set(state === 'kit' ? 5 : 0); if (halo.visible) { halo.position.copy(ball.position); halo.scale.setScalar(BR * z * 4 * (1 + .06 * Math.sin(performance.now() / 70))); }
  const left = D ? D.T - tau : 9, aid = cfg.ringOn === 'on' && cfg.level !== 'hard' && (ph === 'fly' && !act && left < .75); ring.visible = aid;
  if (aid) { const u = clamp(left / .75, 0, 1), q = BR * z * 2.9; ring.position.set(D.xh * side, D.yh, M.HIT_Z); ring.scale.setScalar(mix(q, 1.9, u)); ring.material.opacity = clamp((.75 - left) * 6, 0, .95); ring.material.color.set(u < .16 ? '#7dff5a' : '#ffd23f'); }
  bshadow.visible = ball.visible; bshadow.position.set(ball.position.x, .025, ball.position.z); bshadow.scale.setScalar(z * 1.1);
  if (ball.visible && (ph === 'fly' || ph === 'hit' || ph === 'roll')) { const p = ball.position, q = tail.last ||= p.clone(); if (p.distanceTo(q) > .02) dir.subVectors(p, q); q.copy(p); tmp.subVectors(cam.position, p).cross(dir).normalize().multiplyScalar(BR * .85 * z); tail.edge(V().addVectors(p, tmp), V().subVectors(p, tmp)); } else tail.h.pop();
  tail.tint = BALLS[cfg.ball].trail; tail.draw(.8);
  const b = bats[G?.on ?? 0], S = b.shot; if (b.mid && ((S && S.t > -.08 && S.t < .3) || (useCam && ph !== 'idle' && reader().speed > 3))) sweep.edge(b.mid.clone().add(b.g.position), b.tip.clone().add(b.g.position)); else if (sweep.h.length) sweep.h.pop(); sweep.draw(.5, 1.4);
  for (let i = fire.length - 1; i >= 0; i--) if ((fire[i] -= dt) <= 0) { fire.splice(i, 1); tmp.copy(act?.fl && state === 'play' ? ball.position : camL).setY(0); tmp.z += 10; tmp.normalize(); const a = (Math.random() - .5) * .75, c = Math.cos(a), q = Math.sin(a); parts.firework((tmp.x * c - tmp.z * q) * 128, 40 + Math.random() * 22, -10 + (tmp.z * c + tmp.x * q) * 128); sfx.bounce(); }
  if (spot.visible) { const t = performance.now() / 1000, u = (t * 1.15) % 1; spot.scale.setScalar(Math.max(1, cam.position.distanceTo(spot.position) / (cam.aspect < 1 ? 8 : 10))); target.rotation.y = t * .7; pulse.scale.setScalar(2.1 - u * 1.25); pulse.material.opacity = u * .95; }
  parts.step(dt);
  const run = act?.R?.can && (ph === 'hit' || ph === 'dead') && sinceHit() > .6;
  tags.forEach((s, i) => { s.visible = state === 'play' && ph !== 'roll' && (run || i !== G.on); if (!s.visible) return; const p = bats[i].g.position, d = cam.position.distanceTo(p), k = d * Math.tan(cam.fov * Math.PI / 360) * (cam.aspect < 1 ? .16 : .13); s.position.set(p.x, 2.0 + k * .42, p.z); s.scale.set(k * 1.9, k * .5, 1); });
}
function moveMen(dt, t) {
  for (const p of men) {
    const g = p.goal;
    if (g) { const u = Math.min(1, Math.max(0, (g.u = (g.u || 0) + dt) - .12) / Math.max(.1, g.t - .12)); p.pos.x = mix(g.x0, g.x, u); p.pos.z = mix(g.z0, g.z, u); const d = Math.hypot(g.x - g.x0, g.z - g.z0); if (u < 1 && d > .4) { p.anim = 'run'; p.head2 = Math.atan2(g.x - g.x0, -(g.z - g.z0)); } else p.anim = g.main && g.high ? 'catch' : 'ready'; }
    else if (act?.fl && ph !== 'wait' && ph !== 'run' && p.anim !== 'throw') p.head2 = Math.atan2(ball.position.x - p.pos.x, -(ball.position.z - p.pos.z));
    if (p !== bowler || p.anim !== 'bowl') p.pos.y = 0;
    p.g.visible = p !== keeper || p.pos.distanceTo(cam.position) > 5 || ph === 'hit'; p.update(dt, t);
  }
  umpire.update(dt, t);
  show3d.g.visible = state === 'kit'; if (state === 'kit') { spot.visible = cfg.spotOn === 'on'; spot.position.set(cam.aspect < 1 ? .1 : .16, .034, -6.1); } else if (kitWas === 'kit' && ph !== 'run' && ph !== 'fly') spot.visible = false; else if (kitWas === 'kit' && D) spot.position.set(D.bx * side, .034, D.bz); kitWas = state; if (show3d.g.visible) { show3d.bat && (show3d.bat.rotation.y = Math.sin(t * .55) * 1.1 + (kitTurn += ((kitBack ? Math.PI : 0) - kitTurn) * Math.min(1, dt * 5))); show3d.ball.rotation.set(.5, t * .9, .25); }
}
let kitWas = '', batLost = 0, kitTurn = 0, kitBack = false;
// The red line: where the bat goes for this ball. It repeats while you wait, then keeps time with the ball, so the bat on the line meets it with you.
let line = null; const LOOP = 1.7;
function guideNow() {
  if (!pro() || state !== 'play' || !D || cfg.lineOn === 'off' || !['wait', 'run', 'fly'].includes(ph) || act) return null;
  if (!line || Math.abs(line.slide - slide) > .06) { const at = M.ballAt(D, D.T); const E = seenFrom(); line = swingLine(choose({ id: D.cue, az: SHOTS[D.cue].az }, E).id, E, V(at.x - slide, at.y, at.z)); line.slide = slide; }
  const t = ph === 'fly' ? tau - D.T : ((secs() % LOOP) / LOOP) * .9 - .42; return { pts: line, t, live: ph === 'fly' };
}
const pip = $('#pip canvas'), px = pip.getContext('2d'), COL = ['#ffc933', '#9fd8ff']; let scrT = 0;
function looks() {
  return [0, 1].map(i => {
    const play = state === 'play', a = !play || who(G.on) === i, tr = body(i).reader.trail.slice(-14);
    return { colour: a ? COL[0] : COL[1], name: two() ? names(i) : '', bat: a && state !== 'scan' && !phone(), phone: a && phone() ? pb.live() : null, guide: a ? guideNow() : null, trail: play ? (a ? (lastTrail && secs() < lastTrail.until ? lastTrail.pts : tr) : null) : state === 'train' ? tr : null };
  });
}
function drawVideo(t) {
  if (state === 'setup' || state === 'scan' || state === 'train') { const c = $('#cam'), r = Math.min(devicePixelRatio, 1.5), w = Math.round(innerWidth * r), h = Math.round(innerHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); if (tracker.live) tracker.draw(x, w, h, looks(), false, true); else { x.fillStyle = '#0a2a20'; x.fillRect(0, 0, w, h); } }
  if (phone() && state === 'play' && !(tracker.live && body(0).state.ok)) drawPhone(); else if (useCam && state === 'play') tracker.draw(px, pip.width, pip.height, looks(), true);
  if (t - scrT > .12) {
    scrT = t; const { ctx: g, canvas: c, tex } = world.screen, live = useCam && tracker.live, w = c.width, h = c.height;
    g.fillStyle = '#0f3d2e'; g.fillRect(0, 0, w, h); if (live) { const v = tracker.video; g.save(); g.beginPath(); g.rect(0, 0, 390, h); g.clip(); g.translate(390, 0); g.scale(-1, 1); const s = Math.max(390 / v.videoWidth, h / v.videoHeight); g.drawImage(v, (390 - v.videoWidth * s) / 2, (h - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s); g.restore(); }
    const cx = live ? 515 : 320, mw = live ? 230 : 600; g.textAlign = 'center'; g.fillStyle = '#ffc933'; g.font = '700 60px Teko,sans-serif'; g.fillText(G ? names(G.on) : 'AKSION', cx, 76, mw);
    g.fillStyle = '#fffaf0'; g.font = '700 150px Teko,sans-serif'; g.fillText(G ? (G.mode === 'nets' ? String(G.runs) : `${G.runs}/${G.wkts}`) : 'PLAY', cx, 204, mw); g.font = '500 46px Teko,sans-serif'; g.fillText(G ? (G.target ? `TARGET ${G.target}` : `${G.balls} BALL${G.balls === 1 ? '' : 'S'}`) : 'SHADOW INNINGS', cx, 272, mw); tex.needsUpdate = true;
  }
}
// No camera picture with the phone bat: a figure with your bat as the phone reports it, and the red line to follow.
function drawPhone() {
  const g = px, w = pip.width, h = pip.height, T = h * .205, S = [w / 2, h * .42], q = pb.live(), f = side, G2 = guideNow(), draw = (pts, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const p of pts) g.lineTo(S[0] + f * p[0] * T, S[1] - p[1] * T); g.stroke(); };
  g.fillStyle = '#123c2d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b5240'; g.fillRect(0, S[1] + T * 1.95, w, h); const hd = q ? [clamp(.1 + q.d[0] * .3, -.5, .6), clamp(-.62 + Math.max(0, q.d[1] + .6) * .42, -.7, .3)] : [.1, -.7];
  draw([[-.1, -1], [-.24, -1.9]], T * .17, '#7fae97'); draw([[.1, -1], [.24, -1.9]], T * .17, '#7fae97'); draw([[0, -.05], [0, -1]], T * .4, '#7fae97'); g.fillStyle = '#a9ccb9'; g.beginPath(); g.arc(S[0], S[1] - T * .42, T * .21, 0, 7); g.fill(); draw([[-.32, 0], hd], T * .13, '#a9ccb9'); draw([[.32, 0], hd], T * .13, '#a9ccb9');
  if (G2) tracker.guide(g, S, T, side, G2, Math.max(2.5, h * .012));
  if (q) { const b = [hd[0] + q.d[0] * 1.5, hd[1] + q.d[1] * 1.5], m = [hd[0] + q.d[0] * .45, hd[1] + q.d[1] * .45]; draw([hd, m], T * .09, '#1f9d55'); draw([m, b], T * .2, '#13261e'); draw([m, b], T * .15, '#ffd76a'); }
}
let last = performance.now(), slowF = 0, ft = 16;
function frame(n) {
  if (fake == null) requestAnimationFrame(frame);
  const raw = (n - last) / 1000; last = n; const dt = Math.min(.05, Math.max(.001, raw)), t = n / 1000;
  // Too slow for this device: contact shading and soft focus go first (sooner with the camera on, so tracking keeps its speed), then pixels, then the glow.
  ft += (raw * 1000 - ft) * .04; if (ft > (useCam && glow?.fine ? 21 : 27) && state === 'play') { if (++slowF > 70) { slowF = 0; ft = 18; if (glow?.fine) glow.fine = false; else if (ratio > 1) ratio = Math.max(1, ratio - .3); else if (glow) glow = null; else ratio = Math.max(.75, ratio - .15); resize(); } } else slowF = 0;
  if (studio?.on) { studio.step(dt); camera(dt, t); world.update(dt, t); }
  else if (!paused || state === 'kit') {
    if (state === 'play') step(dt);
    const s = G?.on ?? 0;
    if (demo) { demo.t += dt * 1.15; const p = along(demo.m, demo.t), q = along(demo.m, demo.t - .03); Object.assign(hands[s], REST, { x: p[0], y: p[1], crouch: demo.m.crouch || 0, fx: (p[0] - q[0]) * 6 + p[0], fy: p[1] < -.55 ? -1 : .8 }); if (demo.t > 1.1) { demo = null; Object.assign(hands[s], REST); } }
    else if (!useCam) Object.assign(hands[s], REST, { vx: 0, vy: 0 });
    bats.forEach((b, i) => { const h = two() ? i : i === s ? 0 : -1, mine = useCam && !phone() && h >= 0, d = demo && i === s; b.phone = phone() && i === s && state !== 'kit' ? pb.live() : null; b.watch = i === s && state === 'play' && ball.visible ? (b.watchV ||= V()).copy(ball.position).sub(b.g.position) : null; b.follow(d ? hands[i] : mine ? (full() ? hands[h] : { ...hands[h], ...STILL }) : REST, dt, !mine && !d, mine ? Math.max(0, performance.now() / 1000 - body(h).pt) : 0); b.step(dt, mine && full() && !demo && (b.mode !== 'run' || body(h).state.feet) ? body(h).pose(performance.now() / 1000) : null); });
    moveMen(dt, t); camera(dt, t); drawBall(dt); world.update(dt, t);
    if (msgT > 0 && (msgT -= dt) <= 0) show('#msg', false); if (capT > 0 && (capT -= dt) <= 0) show('#cap', false);
  }
  if (state === 'setup') setupStep(dt); if (state === 'scan') scanStep(dt); if (state === 'train') trainStep(dt);
  if (state === 'end' && useCam && !studio?.on) { armsUp = tracker.active().some(b => b.state.armsUp) ? armsUp + dt : 0; if (armsUp > 1) newInnings(); }
  drawVideo(t); if (!window.__si?.blind) { if (glow) { glow.soft += ((state === 'play' && ph !== 'hit' && ph !== 'roll' && ph !== 'dead' ? .85 : state === 'play' ? .25 : .8) - glow.soft) * Math.min(1, dt * 4); glow.render(scene, cam); } else renderer.render(scene, cam); if (studio?.rec) studio.after(renderer.domElement); }
}

/* ---------- camera setup ---------- */
let good = 0, setupGo = 0, then = null;
const CHECKS = () => two() ? [['p0', `${names(0)} on the left`], ['p1', `${names(1)} on the right`], ['body', full() ? 'Both of you, head to hips' : 'Both of you, head to waist'], ['grip', 'Hands together']] : [['body', full() ? 'Head to hips, better to your feet' : 'Head and both hands in view'], ['mid', 'Standing in the middle'], ['grip', 'Hands together, like holding a bat']];
function setupStep(dt) {
  if (!tracker.live || !tracker.ready) return;
  const S = tracker.active().map(b => b.state), every = f => S.every(s => s.ok && f(s)), c = { p0: S[0].ok, p1: S[1]?.ok, body: every(s => full() ? s.hipsIn && s.headroom > .01 : s.headroom > -.02 && s.size < .5), mid: every(s => s.inFrame), grip: every(s => s.together) };
  document.querySelectorAll('#checks li').forEach(l => l.classList.toggle('ok', !!c[l.dataset.k]));
  const all = c.body && c.grip && (two() || c.mid); good = clamp(good + (all ? dt : -dt * 2), 0, 2); $('#prog i').style.width = good / 2 * 100 + '%';
  const no = S.findIndex(s => !s.ok); $('#sbig').textContent = all ? 'Hold it there' : no >= 0 ? (two() ? (coarse && innerHeight > innerWidth ? 'Turn the phone sideways to fit you both' : `Where is ${names(no)}?`) : 'Stand where I can see you') : !c.body ? 'Step back a little' : !c.mid && !two() ? 'Move to the middle' : 'Hold your bat';
  if (Math.floor(good * 2) !== setupGo) { setupGo = Math.floor(good * 2); if (all) sfx.tick(good >= 2); }
  if (good >= 2) { good = 0; tracker.bodies.forEach(b => { b.baseY = b.baseX = null; }); if (cfg.hold !== 'real' || then === startTraining) then(); else if (rescan || !models().some(Boolean)) startScan(); else { tracker.bat('on', models()); newInnings(); } }
}
async function startCamera(next) {
  sound(); readForm(); then = next; for (const q of ['#menu', '#err', '#checks', '#tcard', '#skip']) show(q, false); tracker.bat('off'); show('#setup', true); state = 'setup'; good = 0; $('#sbig').textContent = 'Allow the camera'; $('#prog i').style.width = '0';
  if (coarse && canFS && !isFS()) goFS(true);
  try {
    tracker.people = two() ? 2 : 1; tracker.locked = cfg.track === 'precise'; await tracker.openCamera(); if (state !== 'setup') return tracker.close();
    const q = cfg.track === 'auto' ? (coarse ? 'fast' : 'precise') : cfg.track;
    $('#sbig').textContent = 'Getting ready to watch your swing'; await tracker.loadModel(q, p => { if (state === 'setup') $('#prog i').style.width = p * 100 + '%'; });
    if (state !== 'setup') return; useCam = true; tracker.bodies.forEach((b, i) => { b.side = cfg['hand' + i] === 'left' ? -1 : 1; }); $('#checks').innerHTML = CHECKS().map(c => `<li data-k="${c[0]}">${esc(c[1])}</li>`).join(''); show('#checks', true);
  } catch (e) {
    console.warn(e); tracker.close(); useCam = false; if (state !== 'setup') return; state = 'menu'; show('#setup', false);
    const m = { NotAllowedError: ['Camera is blocked', 'Allow the camera for this site in your browser settings, then try again. If you opened this link inside another app, open it in Chrome or Safari.'], NotFoundError: ['No camera found', 'Connect a webcam, or open the game on a phone or laptop that has one.'], NotReadableError: ['Camera is busy', 'Another app is using it. Close that app and try again.'], Unsupported: ['No camera here', 'This browser can’t reach the camera. Open the game in Chrome or Safari.'] }[e.name] || ['Tracking didn’t start', 'Check your connection and try again. An up-to-date Chrome, Edge or Safari works best.'];
    $('#xt').textContent = m[0]; $('#xd').textContent = m[1]; show('#err', true);
  }
}

/* ---------- connecting the phone ---------- */
let scanOn = 0, helper = false; const pairStep = n => { document.querySelectorAll('#pair li').forEach((l, i) => { l.className = i < n ? 'done' : i === n ? 'now' : ''; }); show('#pqr', n === 0); show('#pcam', n === 1); show('#ppaste', n === 1); show('#ptip', n === 2); };
function stopScan() { scanOn = 0; const v = $('#pvid'); v.srcObject?.getTracks().forEach(t => t.stop()); v.srcObject = null; }
// The laptop camera stays on as a helper: the phone is the bat, the camera only sees you step across.
async function helpCam() { try { tracker.people = 1; tracker.locked = true; tracker.bat('off'); await tracker.openCamera(); await tracker.loadModel('fast'); } catch (e) { console.warn(e); tracker.close(); } if (!['pair', 'play'].includes(state)) tracker.close(); }
function linkUp() { stopScan(); show('#pnext', false); pairStep(2); $('#pt').textContent = 'Phone connected'; $('#ps').textContent = 'Hold it like a bat: top of the phone at the floor, screen facing this laptop. Stand still for a moment.'; sfx.tick(1); if (helper) helpCam(); pb.quiet = 0; pb.wantCentre = true; beats(link); }
function beats(L) { let n = 0; pb.gap = Infinity; const beat = () => { if (!L.open) return; L.send({ ping: performance.now() }); setTimeout(beat, ++n < 12 ? 120 : 2500); }; beat(); }
async function takeAnswer(code) { try { await link.accept(code); $('#ps').textContent = 'Code read. Connecting'; stopScan(); clearTimeout(link.wait); link.wait = setTimeout(() => { if (state === 'pair' && !link?.open) pairFail('The phone and the laptop could not reach each other. Put both on the same Wi-Fi, or join the phone’s hotspot, then try again.'); }, 14000); return true; } catch { return false; } }
function pairFail(t) { stopScan(); $('#pt').textContent = 'Not connected yet'; $('#ps').textContent = t; for (const q of ['#pqr', '#pcam', '#ppaste', '#pnext']) show(q, false); show('#pagain', true); }
async function startPhone() {
  sound(); readForm(); if (link?.open && pb.heading != null) { useCam = true; if (helper) helpCam(); return newInnings(); }
  state = 'pair'; for (const q of ['#menu', '#err', '#pagain', '#pnext']) show(q, false); show('#pair', true); tracker.close(); useCam = false; if (link?.open) return linkUp();
  if (coarse) return pairFail('Open this game on a laptop. Your phone becomes the bat, so it can’t be the screen too.');
  link?.close(); pb.heading = null; pb.gap = Infinity; pb.reset(); $('#pt').textContent = 'Connect your phone'; $('#ps').textContent = 'Getting a code'; pairStep(0);
  const wired = L => {
  L.onState = s => { if (L !== link) return; if (s === 'open') { if (state === 'pair') linkUp(); else if (['play', 'end'].includes(state)) { say('Phone is back', 1.5); beats(L); pause(false); } } else if (s === 'found') { if (state === 'pair') $('#ps').textContent = 'Phone found. Connecting'; } else if (s === 'failed' || s === 'closed') { if (state === 'play') { pause(true); say('Phone connection lost', 2); } else if (state === 'pair') L.one ? ($('#ps').textContent = 'That did not connect. Tap Connect on the phone again.') : pairFail('The connection dropped. Try again.'); } };
  L.onData = m => { if (m instanceof ArrayBuffer) return pb.packet(new Float32Array(m)); if (m.pong != null) return pb.sync(m.pong / 1000, performance.now() / 1000, m.t); if (m.pause) return pause(!paused); if (m.tap) { if (state === 'end') return newInnings(); if (paused) return pause(false); pb.quiet = 0; pb.wantCentre = true; L.send({ say: 'Stand still', more: 'Top of the phone at the floor, screen facing the laptop.' }); } };
  };
  try {
    if (/claude/.test(location.hostname)) return pairFail('Phone bat needs the game on its own website, because the phone has to open a page from it. It will work once the game is on GitHub Pages.');
    const page = new URL('../phone.html', import.meta.url), H = link = new Host(); H.one = true; wired(H);
    try { await H.listen(); if (H !== link || state !== 'pair') return H.close(); window.__room = H.room; drawCode($('#pqr'), page.href + '#r=' + H.room); $('#ps').textContent = 'Scan this with your phone’s camera, open the link and tap Connect.'; return; } catch { H.close(); if (link !== H || state !== 'pair') return; }
    // the connection service is out of reach: two codes do the same job without it
    const L = link = new Link(); wired(L); $('#ps').textContent = 'Scan this with your phone’s camera and open the link.'; const code = await L.offer(); if (L !== link || state !== 'pair') return; window.__offer = code; drawCode($('#pqr'), page.href + '#' + code); show('#pnext', true);
  } catch (e) { console.warn(e); pairFail('This browser can’t make a direct connection. Use an up-to-date Chrome, Edge or Safari.'); }
}
async function scanPhone() {
  pairStep(1); show('#pnext', false); $('#pt').textContent = 'Show the phone’s code'; $('#ps').textContent = 'Tap Connect on the phone, then hold its code up to this laptop’s camera.';
  try { await loadReader(); const v = $('#pvid'); v.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } }); await v.play(); helper = true; const me = scanOn = performance.now(); const look = async () => { if (scanOn !== me || state !== 'pair') return; if (v.videoWidth) { const c = readCode(v, v.videoWidth, v.videoHeight); if (c && await takeAnswer(c)) return; } setTimeout(look, 90); }; look(); }
  catch (e) { console.warn(e); $('#ps').textContent = 'No camera here. On the phone tap “Copy the code as text”, send it to this laptop and paste it below.'; show('#pcam', false); }
}
on('#pnext', scanPhone); on('#pagain', startPhone); on('#pback', () => { stopScan(); home(); }); $('#ppaste').addEventListener('input', async e => { const t = e.target.value.trim(); if (t.length > 80 && !await takeAnswer(t)) $('#ps').textContent = 'That is not the full code. Copy it again on the phone.'; });

/* ---------- your own bat ---------- */
let scanT = 0, scanDone = [0, 0], rescan = false; const models = () => [0, 1].map(i => store.get('batmodel.' + i, null));   // a scanned bat is remembered until you scan again
function startScan() { state = 'scan'; rescan = false; scanT = 0; scanDone = [0, 0]; tracker.bat('scan'); show('#checks', false); show('#tcard', true); show('#skip', true); $('#skip').textContent = 'Play without a bat'; $('#sbig').textContent = two() ? 'Show me your bats' : 'Show me your bat'; $('#prog i').style.width = '0';
  $('#tpic').innerHTML = '<svg viewBox="0 0 140 112" aria-hidden="true"><g fill="none" stroke="#a9b8ab" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="62" cy="36" r="8" fill="#a9b8ab" stroke="none"/><path d="M50 56H74M62 58V88M50 56L66 72L88 60M74 56L82 66L88 60"/></g><path d="M88 62V46" stroke="#1f9d55" stroke-width="5"/><rect x="82" y="5" width="12" height="42" rx="3" fill="#e0b873" stroke="#e03a1a" stroke-width="3"/></svg>'; $('#thow').textContent = 'Hold it straight up beside your head, flat side to the camera, and keep still.'; }
function scanStep(dt) {
  scanT += dt; const B = tracker.active(), need = B.length;
  B.forEach((b, i) => {
    const q = b.scan; if (!q?.fresh || scanDone[i]) return; scanDone[i] = 1; sfx.tick(1); if (q.model) store.set('batmodel.' + i, q.model);
    const photo = photoOf(tracker.video, q), g = q.grip; loadPhoto(photo).then(() => { const k = { ...cfg['kit' + i], bat: 'mine', photo, mygrip: g ? `rgb(${g.join(',')})` : null }; cfg['kit' + i] = k; bats[i].setKit(k); store.set('cfg2', cfg); $('#tpic').replaceChildren(batThumb(k, 70, 200)); });
  });
  const got = scanDone[0] + scanDone[1], p = B.reduce((a, b, i) => a + (scanDone[i] ? 1 : b.scan?.scan || 0), 0) / need; $('#prog i').style.width = p * 100 + '%';
  if (got >= need && !scanStep.end) { scanStep.end = scanT + 1.8; $('#sbig').textContent = 'Got it. That’s your bat'; $('#thow').textContent = 'It is in the game now. Keep space around you when you swing.'; show('#skip', false); sfx.cheer(.4); }
  if (scanStep.end) { if (scanT > scanStep.end) { scanStep.end = 0; tracker.bat('on'); newInnings(); } return; }
  const miss = B.findIndex((b, i) => !scanDone[i]), q = B[miss]?.scan;
  if (two() && got === 1) { $('#sbig').textContent = `${names(miss)}, show your bat`; $('#skip').textContent = 'We share one bat'; }
  else $('#sbig').textContent = !q ? 'Stand where I can see you' : q.far ? 'Step back so the whole bat shows' : q.found ? 'Hold it still' : two() ? 'Show me your bats' : 'Show me your bat';
}
function skipScan() { if (state !== 'scan') return; if (scanDone[0] + scanDone[1]) { const a = scanDone[0] ? 0 : 1, k = cfg['kit' + a]; cfg['kit' + (1 - a)] = { ...cfg['kit' + (1 - a)], bat: 'mine', photo: k.photo, mygrip: k.mygrip }; bats[1 - a].setKit(cfg['kit' + (1 - a)]); store.set('cfg2', cfg); tracker.bat('on'); } else tracker.bat('off'); scanStep.end = 0; newInnings(); }

/* ---------- teach it my shots ---------- */
const LESSON = ['straight', 'pull', 'cover', 'cut', 'loft', 'flick', 'sweep', 'hook']; let T = null;
function startTraining() { state = 'train'; T = { i: 0, take: 0, again: 0, t: 0, phase: 'show', beat: 0, got: [[], []], out: [{}, {}] }; show('#checks', false); show('#tcard', true); lesson(); }
function lesson() { const m = MOVES.find(k => k.id === LESSON[T.i]); $('#sbig').textContent = SHOTS[m.id].name; $('#tpic').innerHTML = picture(m); $('#thow').textContent = m.how; $('#prog i').style.width = (T.i * 2 + T.take) / (LESSON.length * 2) * 100 + '%'; T.phase = 'show'; T.t = 0; T.beat = 0; }
function caught(i, pts, crouch, c) { if (T?.phase === 'swing' && i < tracker.people) T.got[i].push({ s: shape(pts, crouch), peak: c.peak, lift: c.id === 'backlift' }); }
function trainStep(dt) {
  T.t += dt;
  if (T.phase === 'show') {                              // name the shot, count 3 2 1, then watch
    const n = T.take === 0 && !T.again ? 2.6 : 1.2, k = Math.floor((T.t - n) / .6) + 1;
    if (k >= 1 && k <= 3 && k !== T.beat) { T.beat = k; $('#sbig').textContent = 4 - k; sfx.tick(0); }
    if (T.t > n + 1.8) { T.phase = 'swing'; T.t = 0; T.got = [[], []]; $('#sbig').textContent = 'Swing!'; sfx.tick(1); tracker.bodies.forEach(b => b.reader.reset()); }
  } else if (T.phase === 'swing' && T.t > 1.9) {
    const id = LESSON[T.i], best = T.got.map(g => g.filter(x => !x.lift && x.peak > 1.9).sort((a, b) => b.peak - a.peak)[0]), need = tracker.active().length;
    if (best.slice(0, need).filter(Boolean).length < need && ++T.again < 3) { $('#sbig').textContent = 'Missed it. Once more'; T.phase = 'show'; T.t = 0; T.beat = 0; return; }
    best.forEach((b, i) => { if (b && i < need) (T.out[i][id] ||= []).push(b.s); }); T.again = 0; if (++T.take > 1) { T.take = 0; T.i++; }
    if (T.i < LESSON.length) return lesson();
    for (let i = 0; i < need; i++) store.set('learned.' + i, T.out[i]); T.phase = 'done'; T.t = 0; $('#prog i').style.width = '100%'; show('#tcard', false); $('#sbig').textContent = 'Learned. Now let’s bat'; sfx.cheer(.5);
  } else if (T.phase === 'done' && T.t > 1.8) newInnings();
}

/* ---------- buttons ---------- */
const RADIO = ['players', 'hand0', 'hand1', 'mode', 'level', 'voice', 'running', 'track', 'gfx', 'ballSize', 'hold', 'copy', 'spotOn', 'ringOn', 'time', 'lineOn', 'style'], radio = n => $(`input[name=${n}]:checked`).value;
let worn = JSON.stringify([cfg.players, cfg.n0, cfg.n1]);
function readForm() { for (const n of RADIO) cfg[n] = radio(n); cfg.n0 = $('#n0').value.trim(); cfg.n1 = $('#n1').value.trim(); store.set('cfg2', cfg); const w = JSON.stringify([cfg.players, cfg.n0, cfg.n1]); if (w !== worn) { worn = w; bats.forEach((b, i) => { b.mesh.material = shirt(i); }); } }
for (const n of RADIO) { const i = $(`input[name=${n}][value="${cfg[n]}"]`); if (i) i.checked = true; } $('#n0').value = cfg.n0; $('#n1').value = cfg.n1;
function form() {
  const d = radio('players') === '2', m = radio('mode') === 'match', w = M.innings('match', cfg.overs, 'easy').wickets; show('#h1', d); $('#p2').classList.toggle('solo', !d);
  $('#twohint').textContent = d ? 'Stand side by side: player 1 on the left of the screen, player 2 on the right.' : 'You play both batters. They swap ends when the strike changes.';
  $('#styleh').textContent = STYLES[radio('style')].note; show('#style', radio('copy') === 'pro' || radio('copy') === 'phone'); $('#play').textContent = radio('copy') === 'phone' ? 'Connect phone and bat' : 'Turn on camera and bat'; show('#batset', radio('copy') !== 'phone');
  $('#copyh').textContent = { phone: 'Hold your phone like a bat. Its motion sensors give the exact angle, speed and face of the bat. You need a laptop for the game and a phone, both on the same Wi-Fi.', pro: 'Swing and time it. Your direction and speed choose the shot, and the batsman plays it like a professional. Follow the red line in the camera picture.', swing: 'Your bat and hands are followed all the time. The game moves the feet and body.', full: 'The batsman copies your arms, legs and body. Stand 2 to 3 m back so your feet show.' }[radio('copy')] + (d || radio('copy') === 'full' ? '' : ' Runs are taken for you.');
  $('#holdh').textContent = radio('hold') === 'real' ? (d ? 'Hold your bats up once and they appear in the game. Stand well apart: one swing at a time, away from people and the phone.' : 'Hold it up once and it appears in the game, then moves as you move it. Swing in open space, away from people and the phone.') : 'Hold your hands together as if gripping a bat.';
  const mine = cfg.kit0.photo && models().some(Boolean); show('#mybat', radio('hold') === 'real' && !!mine); if (mine && radio('hold') === 'real') $('#mypic').replaceChildren(batThumb({ ...cfg.kit0, bat: 'mine' }, 30, 92)); if (radio('hold') === 'real' && mine) $('#holdh').textContent = 'Swing in open space, away from people and the phone.';
  show('#overs', m); $('#note').textContent = m ? `${cfg.overs} over${cfg.overs === 1 ? '' : 's'} to chase a target, ${w} wickets, about ${Math.max(1, Math.round(cfg.overs * 1.1))} minute${Math.round(cfg.overs * 1.1) > 1 ? 's' : ''}.` : 'Practice. No target and no limit.';
  $('#ovn').textContent = cfg.overs; document.querySelectorAll('#ovp button').forEach(b => b.setAttribute('aria-pressed', +b.textContent === cfg.overs));
  cfg.hand0 = radio('hand0'); cfg.hand1 = radio('hand1'); ends(); placeField();
}
const setOvers = n => { cfg.overs = clamp(Math.round(n), 1, 50); store.set('cfg2', cfg); form(); };
$('#ovp').innerHTML = [1, 2, 5, 10, 20].map(n => `<button type="button">${n}</button>`).join(''); document.querySelectorAll('#ovp button').forEach(b => b.addEventListener('click', () => setOvers(+b.textContent))); on('#ovl', () => setOvers(cfg.overs - 1)); on('#ovm', () => setOvers(cfg.overs + 1));

/* ---------- kit room ---------- */
let kitWho = 0; const kitOf = () => cfg['kit' + kitWho];
let from = 'menu'; const back = () => { show(from === 'menu' ? '#menu' : '#paused', true); };
function openKit() { from = state === 'play' ? 'play' : 'menu'; if (from === 'menu') readForm(); show('#paused', false); show('#hud', false); state = 'kit'; kitBack = false; show('#menu', false); show('#kit', true); drawKit(); }
function closeKit() { store.set('cfg2', cfg); state = from; show('#kit', false); show('#hud', from === 'play'); back(); form(); }
const copyText = () => { document.querySelectorAll('#copyb button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === cfg.copy)); };
document.querySelectorAll('#copyb button').forEach(b => b.addEventListener('click', () => { const v = b.dataset.v; $(`input[name=copy][value=${v}]`).checked = true; cfg.copy = v; store.set('cfg2', cfg); bats.forEach(q => { q.shape(null); q.pro = null; q.proOn = false; }); $('#pip').classList.toggle('big', pro()); $('#hud').classList.toggle('pro', pro() && useCam); copyText(); }));
function openSet() { from = state === 'play' ? 'play' : 'menu'; show('#paused', false); show('#set', true); }
function closeSet() { apply(); show('#set', false); back(); }
// settings take effect straight away and are remembered
function apply() { if (cfg.time !== radio('time')) { world.setTime(radio('time'), cfg.ball !== 'red'); setShadows(radio('time')); } for (const n of ['voice', 'running', 'track', 'ballSize', 'spotOn', 'ringOn', 'time', 'lineOn']) cfg[n] = radio(n); store.set('cfg2', cfg); vox.setVoice(cfg.voice === 'on'); }
function wear() {   // put the chosen kit on the display and on the player
  const k = kitOf(); if (show3d.bat) disposeBat(show3d.bat); show3d.bat = makeBat(k); const holder = show3d.bat; holder.scale.setScalar(1.35); holder.position.set(-.14, 1.56, 0); show3d.g.add(holder); show3d.ball.position.set(.42, .92, .1); bats[kitWho].setKit(k); store.set('cfg2', cfg); }
function choices(box, items, now, pick) {                // items: [id, label, canvas or colour]
  const el = $(box), top = el.scrollLeft; el.replaceChildren(...items.map(([id, label, pic]) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', id === now); if (typeof pic === 'string') { b.style.background = pic; b.setAttribute('aria-label', label); b.className = 'sw'; } else { b.append(pic, label); } b.addEventListener('click', () => pick(id)); return b; })); el.scrollLeft = top;
}
const CN = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Black', 'White'];
function drawKit() {
  const k = kitOf(), set = o => { cfg['kit' + kitWho] = { ...kitOf(), ...o }; drawKit(); };
  $('#kwho').replaceChildren(...[0, 1].map(i => { const b = document.createElement('button'); b.type = 'button'; b.textContent = names(i); b.setAttribute('aria-pressed', i === kitWho); b.addEventListener('click', () => { kitWho = i; drawKit(); }); return b; }));
  choices('#kbat', [...(k.photo ? [['mine', 'My bat', batThumb({ ...k, bat: 'mine' })]] : []), ...Object.entries(BATS).map(([id, b]) => [id, b.name, batThumb({ ...k, bat: id })])], k.bat, id => set({ bat: id }));
  choices('#kstk', Object.entries(STICKERS).map(([id, n]) => [id, n, batThumb({ ...k, sticker: id })]), k.sticker, id => set({ sticker: id }));
  choices('#kcol', COLOURS.map((c, i) => [c, CN[i], c]), k.col, c => set({ col: c })); choices('#kgrip', COLOURS.map((c, i) => [c, CN[i], c]), k.grip, c => set({ grip: c }));
  choices('#kball', Object.entries(BALLS).map(([id, b]) => [id, b.name, ballThumb(id)]), cfg.ball, id => { useBall(id); store.set('cfg2', cfg); drawKit(); });
  choices('#kspot', COLOURS.map((c, i) => [c, CN[i], c]), cfg.spot, c => { cfg.spot = c; paintSpot(c); store.set('cfg2', cfg); drawKit(); });
  if (document.activeElement !== $('#ktext')) $('#ktext').value = k.text; wear();
}
let typing; $('#ktext').addEventListener('input', e => { clearTimeout(typing); cfg['kit' + kitWho] = { ...kitOf(), text: e.target.value.trim().slice(0, 9) }; typing = setTimeout(drawKit, 220); });
on('#kitb', openKit); on('#kitp', openKit); on('#setb', openSet); on('#setp', openSet); on('#setx', closeSet); on('#again2', () => { rescan = true; startCamera(newInnings); }); on('#skip', skipScan); on('#kdone', closeKit); on('#kflip', () => { kitBack = !kitBack; $('#kflip').textContent = kitBack ? 'See the front' : 'See the back'; });
document.querySelectorAll('#menu input[type=radio], #set input[type=radio], #kit input[type=radio]').forEach(i => i.addEventListener('change', () => { if (i.closest('#menu')) form(); else apply(); if (i.name === 'gfx') { readForm(); location.reload(); } }));
function home() { drill = null; drillTag(); rec.clear(); show('#pair', false); slide = 0; state = 'menu'; paused = false; G = null; act = null; T = null; ph = 'idle'; tracker.close(); useCam = false; ball.visible = spot.visible = false; tail.clear(); world.reset(); vox.stopVoice(); ends(); placeField(); for (const q of ['#hud', '#end', '#paused', '#err', '#setup', '#swap', '#kit', '#set']) show(q, false); show('#menu', true); form(); }
function pause(v) { if (state !== 'play') return; if (!v && studio.on) studio.close(); paused = v; show('#paused', v); if (v) { copyText(); show('#copyb', useCam && !phone()); if (phone()) link?.send({ say: 'Paused', more: '', button: 'Carry on' }); vox.stopVoice(); } else { last = performance.now(); if (ph === 'fly' || ph === 'run') nextBall(); } }
on('#play', () => { drill = startDrill; startDrill = null; return radio('copy') === 'phone' ? startPhone() : startCamera(newInnings); }); on('#retry', () => startCamera(then || newInnings)); on('#teach', () => startCamera(startTraining)); for (const q of ['#back', '#xb', '#quit', '#leave']) on(q, home);
const swipe = () => { drill = startDrill; startDrill = null; readForm(); tracker.close(); useCam = false; show('#err', false); newInnings(); say('Swipe the way you want to hit', 2.6); }; on('#swipe', swipe); on('#xs', swipe);
on('#again', () => newInnings()); on('#pause', () => pause(true)); on('#resume', () => pause(false)); 
let muted = store.get('mute', false); const snd = () => { mute(muted); $('#snd .w').style.display = muted ? 'none' : ''; $('#snd').setAttribute('aria-label', muted ? 'Sound is off' : 'Sound is on'); }; snd(); on('#snd', () => { muted = !muted; store.set('mute', muted); snd(); });
on('#how', () => openLab('shots')); on('#how2', () => openLab('shots', drill || D?.cue)); on('#wb', () => openLab('review')); on('#wb2', () => openLab('review')); on('#pw', () => { pause(true); openLab('review'); });
function picture(m) {
  const f = radio('hand0') === 'left' && !two() ? -1 : 1, X = x => 70 + x * f * 34, Y = y => 40 - y * 34, c = m.crouch ? 10 : 0, a = m.id === 'defend' || m.id === 'scoop' ? 0 : .5, e = m.pts.at(-1)[0]; let d = '';
  for (let i = 0; i <= 24; i++) { const p = along(m, a + (e - a) * i / 24); d += (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + (Y(p[1]) + c).toFixed(1); }
  const p = along(m, e), q = along(m, e - .16), g = Math.atan2(Y(p[1]) - Y(q[1]), X(p[0]) - X(q[0])) * 57.3, s = along(m, a);
  return `<svg viewBox="0 0 140 112" aria-hidden="true"><g fill="none" stroke="#a9b8ab" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="70" cy="${20 + c}" r="8" fill="#a9b8ab" stroke="none"/><path d="M58 ${40 + c}H82M70 ${42 + c}V${72 + c}M66 ${74 + c}L${c ? 50 : 60} ${c ? 92 : 90}L${c ? 56 : 58} 108M74 ${74 + c}L${c ? 90 : 80} ${c ? 92 : 90}L${c ? 84 : 82} 108"/></g><path d="${d}" fill="none" stroke="#e03a1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(s[0])}" cy="${Y(s[1]) + c}" r="5" fill="#13261e"/><path d="M-9 -8L6 0L-9 8Z" fill="#e03a1a" transform="translate(${X(p[0])} ${Y(p[1]) + c}) rotate(${g})"/></svg>`;
}
// the shot library and the replay of your own swings
const HOW = { square: 'Swing down, then push your hands out square to the off side.', on: 'Swing down and through, a little to the leg side.', uppercut: 'Same as the cut, but reach up and swing above your shoulders.', punch: 'Stay back and push the short ball through the covers with a straight bat.' };
const pathOf = id => { const m = MOVES.find(k => k.id === id); if (m) return m; const d = M.bowl('easy', M.ballFor(id)), a = M.ballAt(d, d.T), L = swingLine(id, d, V(a.x, a.y, a.z), 24); return { id, crouch: ['sweep', 'reverse'].includes(SHOTS[id].family) || id === 'kneedrive' ? .45 : 0, pts: [[0, ...L[0].h], [.5, ...L[0].h], ...L.slice(1).map(p => [.5 + p.t + .28, clamp(p.h[0], -1.3, 1.3), clamp(p.h[1], -1.1, .95)])] }; };
let labFrom = '', hid = []; const studio = new Studio({
  scene, clips, ball, shirt: () => shirt(G ? who(G.on) : 0), kit: () => cfg['kit' + (G ? who(G.on) : 0)], side: () => (cfg['hand' + (G ? who(G.on) : 0)] === 'left' ? -1 : 1), how: id => MOVES.find(k => k.id === id)?.how || SHOTS[id].how || HOW[id], picture: id => picture(pathOf(id)),
  hide(v) { if (v) { hid = [...bats.map(b => b.g), keeper.g, ball, spot, ring].map(o => [o, o.visible]); hid.forEach(([o]) => { o.visible = false; }); } else hid.forEach(([o, was]) => { o.visible = was; }); },
  canPractise: () => (state === 'menu' ? 'menu' : state === 'play' && G.mode === 'nets' ? 'nets' : false),
  practise(id, swipes) {
    const home = state === 'menu'; studio.close(); if (useCam || (home && !swipes)) if (!pro()) { $('input[name=copy][value=pro]').checked = true; cfg.copy = 'pro'; }
    if (home) { $('input[name=mode][value=nets]').checked = true; form(); startDrill = id; if (swipes) swipe(); else $('#play').click(); } else { drill = id; bats.forEach(b => { b.shape(null); b.pro = null; }); pause(false); copyText(); $('#pip').classList.toggle('big', pro()); $('#hud').classList.toggle('pro', pro() && useCam); if (ph === 'wait') nextBall(); } drillTag();
  },
  close() { cam.clearViewOffset(); show('#hud', state === 'play' || state === 'end'); show(labFrom, true); } });
function openLab(what, id) { labFrom = state === 'play' ? '#paused' : state === 'end' ? '#end' : '#menu'; show(labFrom, false); show('#hud', false); studio.open(what, SHOTS[id] ? id : undefined); }
function drillTag() { show('#drill', !!drill); if (drill) $('#drill').textContent = `Practising: ${SHOTS[drill].name}. Stop`; } on('#drill', () => { drill = null; drillTag(); if (ph === 'wait') nextBall(); });
// full screen, where the browser allows it
const FS = document.documentElement, canFS = !!(FS.requestFullscreen || FS.webkitRequestFullscreen) && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? false), isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const goFS = v => { try { const r = v ? (FS.requestFullscreen ? FS.requestFullscreen({ navigationUI: 'hide' }) : FS.webkitRequestFullscreen()) : (document.exitFullscreen || document.webkitExitFullscreen).call(document); r?.catch?.(() => {}); } catch {} };
const fsLabel = () => document.querySelectorAll('.fs').forEach(b => { b.hidden = !canFS; b.setAttribute('aria-label', isFS() ? 'Leave full screen' : 'Full screen'); b.querySelector('path').setAttribute('d', isFS() ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'); });
document.querySelectorAll('.fs').forEach(b => b.addEventListener('click', () => goFS(!isFS()))); for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { fsLabel(); resize(); }); fsLabel();
let lock; async function wake() { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play' && !paused) pause(true); } else if (state === 'play') wake(); });

form(); ball.visible = spot.visible = false; D = M.bowl('easy');
// test hook: run the game by hand, dt seconds at a time
const run = (time, dt = 1 / 60) => { fake ??= last / 1000; for (let e = fake + time - 1e-6; fake < e;) { fake += dt; frame(fake * 1000); } };
window.__si = { pb, studio, clips, rec, openLab, newInnings, get drill() { return drill; }, set drill(v) { drill = v; drillTag(); },  get link() { return link; }, get slide() { return slide; }, cfg, world, renderer, men, run, now: secs, set fakeCam(v) { useCam = v; tracker.people = two() ? 2 : 1; tracker.bodies.forEach(b => { b.seen = 1e15; }); }, get s() { return { state, ph, pt, tau, T: D?.T, G, D, act, latency, useCam, ft, ratio, glow: !!glow, lesson: T, tr: { fps: tracker.fps, ms: tracker.ms, work: tracker.work, del: tracker.delegate, q: tracker.quality, st: tracker.bodies.map(b => ({ ...b.state, jog: b.jog })) } }; }, tracker, bats, demoStroke, M, hands, takeStroke, cam, vox };
requestAnimationFrame(frame); boot(1); setTimeout(() => { $('#boot').style.opacity = 0; setTimeout(() => $('#boot').remove(), 450); }, 120);
