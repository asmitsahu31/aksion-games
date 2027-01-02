// Playing with your body or with a phone as the bat. Uses the trackers of the main game.
import { Tracker } from '../../js/tracker.js';
import { PhoneBat } from '../../js/phonebat.js';
import { Link } from '../../js/link.js';
import { Host } from '../../js/relay.js';
import { drawCode, loadReader, readCode } from '../../js/qr.js';
import { TOUCH, SHOTS } from '../../js/strokes.js';
import { clamp, TYPES } from './physics.js';
const sec = () => performance.now() / 1000;
// what this device can do, before anything is switched on
export async function able() {
  const o = { camera: false, phone: false, pad: false, why: {} }; if (!navigator.mediaDevices?.getUserMedia) o.why.camera = window.isSecureContext ? 'This browser has no camera access.' : 'The camera needs an https page.'; else { try { const d = await navigator.mediaDevices.enumerateDevices(); o.camera = d.some(x => x.kind === 'videoinput'); if (!o.camera) o.why.camera = 'No camera found on this device.'; } catch { o.camera = true; } }
  const small = matchMedia('(pointer:coarse)').matches; o.phone = !small && !!window.RTCPeerConnection && !/claude/.test(location.hostname); o.why.phone = small ? 'Open the game on a laptop. This phone then becomes the bat.' : !window.RTCPeerConnection ? 'This browser can’t link to a phone.' : /claude/.test(location.hostname) ? 'This works on the game’s own website.' : ''; o.pad = [...(navigator.getGamepads?.() || [])].some(Boolean); if (!o.pad) o.why.pad = 'No gamepad found. Connect one and press a button.'; return o;
}
export class Motion {
  constructor(game, S) { this.g = game; this.S = S; this.mode = null; this.tr = null; this.arm = {}; }
  get reader() { return this.mode === 'phone' ? this.pb : this.tr?.bodies[0].reader; } get body() { return this.tr?.bodies[0]; }
  hook(on) {
    const g = this.g; if (!on) { g.moving = g.slideBy = g.lateTouch = g.phoneBat = g.ready = g.onSpec = null; g.motionRuns = false; return; } const rd = this.reader, sens = () => this.S.swingSens || 1; g.motionRuns = this.S.runs !== 'me' || this.mode === 'camera';
    const my = () => g.m && g.userBats && !g.paused, T = t => g.time - (sec() - t) - g.latency[this.mode === 'phone' ? 'phone' : 'cam']; g.moving = () => rd.swinging || rd.speed > 2.4 * sens(); rd.onSwing = (id, t) => { if (my()) g.early(id === 'straight' ? 'straight' : id); }; rd.onImpact = () => { if (my()) { g.impact(); if (this.mode === 'phone') this.link?.send({ hit: clamp(this.pb.speed / 7, .2, 1) }); } };
    g.onSpec = d => { const c = d.D.cue; if (this.pb) this.pb.hint = c === 'square' || SHOTS[c].family === 'cut' || (d.line === 'off' && d.length !== 'full') ? 'cut' : 'pull'; }; rd.onStroke = c => { if (!my() || c.id === 'defend') return; this.last = c; if (g.swing({ id: c.id, az: c.az, power: clamp(c.power * (.8 + .2 * sens()), .3, 1), t: T(c.tHit), pro: true, soft: TOUCH.includes(c.id), kph: c.kph })) { const e = g.act?.err ?? 0, k = this.mode === 'phone' ? 'phone' : 'cam'; if (g.act.c.kind !== 'miss') g.latency[k] = clamp(g.latency[k] + e * .1, 0, .26); if (this.mode === 'phone') this.link?.send({ say: 'Hit', more: `${c.kph} km/h`, speed: c.kph }); } };
    g.lateTouch = () => { const t = sec(), cue = g.d?.D.cue; if (TOUCH.includes(cue) && rd.stirred(t)) return g.swing({ id: cue, power: .45, pro: true, soft: true }); if (rd.blocking(t)) return g.swing({ id: 'defend', power: .1 }); return false; }; if (this.body) g.slideBy = () => (this.body.state.ok ? (this.body.state.slide ?? this.body.slide ?? 0) * (this.mode === 'phone' ? 1 : 1) : null); g.phoneBat = this.mode === 'phone' ? () => this.pb.live() : null;
    g.ready = () => (g.userBats ? (this.mode === 'phone' ? this.pb.age < 1 : performance.now() - this.body.seen < 700) : true);
  }
  /* camera */
  async camera(video, step, quality) { this.stop(); const tr = this.tr = new Tracker(video); tr.people = 1; await tr.openCamera(); await tr.loadModel(quality || (matchMedia('(pointer:coarse)').matches ? 'fast' : 'precise'), step); this.mode = 'camera'; const b = tr.bodies[0]; b.side = this.S.hand === 'left' ? -1 : 1; tr.onPose = q => { const s = q.state; if (s.ok) q.reader.push({ t: s.t, x: s.x, y: s.y, crouch: s.crouch, spin: s.real > .5 ? s.spin : null, bh: s.real > .6 ? Math.abs(s.fx) : null }); this.bowlArm(q); }; tr.bat('off'); this.hook(true); return true; }
  side() { const s = this.S.hand === 'left' ? -1 : 1; if (this.body) this.body.side = s; if (this.pb) this.pb.side = s; }
  // Bowling: the arm goes over your head and comes down in front.
  bowlArm(b) {
    const g = this.g; if (g.phase !== 'aim' || !b.f[11] || !b.torso) return; const t = sec(), sh = (b.f[11].y + b.f[12].y) / 2; if (b.state.ok) { const cx = b.state.cx ?? .5; this.cx0 ??= cx; } for (const i of [15, 16]) { const w = b.f[i]; if (!w || w.v < .3) continue; const h = (w.y - sh) / b.torso, a = this.arm[i] ||= { up: 0, top: 0 }; if (h > .7) { a.up = t; a.top = Math.max(a.top, h); } else if (a.up && h < .2) { const dt = t - a.up; if (dt < .5) { const v = (a.top - h) / Math.max(.05, dt); a.up = 0; a.top = 0; this.arm = {}; this.cx0 = null; g.deliver(clamp(.35 + (v * (this.S.swingSens || 1) - 2) / 9, .35, 1), true); return; } a.up = 0; a.top = 0; } }
  }
  ok() { const s = this.body?.state; return this.mode === 'phone' ? this.link?.open && this.pb.heading != null : !!s?.ok; }
  draw(c, whole) { if (!this.tr?.live) return; const g = this.g, x = c.getContext('2d'); this.tr.draw(x, c.width, c.height, [{ colour: '#f2b01e', trail: this.reader?.trail?.slice(-14), phone: this.mode === 'phone' ? this.pb.live() : null }], !whole, whole); void g; }
  /* phone as the bat */
  async phone(ui) {                                        // ui: {qr, video, paste, say(step, text), fail(text)}
    this.stop(); const pb = this.pb = new PhoneBat(); pb.side = this.S.hand === 'left' ? -1 : 1; ui.say(0, 'Getting a code'); const page = new URL('../../phone.html', import.meta.url).href; return new Promise((ok, no) => {
      const wire = L => {
      const beat = n => { if (n === 0) pb.gap = Infinity; if (!L.open) return; L.send({ ping: performance.now() }); setTimeout(() => beat(n + 1), n < 12 ? 120 : 2500); }; pb.onCentre = () => { const first = this.mode !== 'phone'; this.mode = 'phone'; if (first) this.hook(true); L.send({ say: 'Swing!', more: 'If the bat on screen points the wrong way, hold “Set straight” and stand still.', mode: 'bat', buzz: 60 }); this.tell(this.g.phase); ok(true); }; pb.onBadHold = w => ui.say(2, w === 'down' ? 'Point the top of the phone at the floor.' : 'Turn the screen towards the laptop.');
      L.onState = s => { if (L !== this.link) return; if (s === 'found') return ui.say(1, 'Phone found. Connecting'); if (s === 'open') { beat(0); if (this.mode === 'phone') { this.tell(this.g.phase); return ui.back?.(); } ui.stop?.(); pb.quiet = 0; pb.wantCentre = true; ui.say(2, 'Connected. Hold it like a bat: top of the phone at the floor, screen facing the laptop. Stand still for a moment.'); } else if (this.mode === 'phone') ui.lost?.(); else if (L.one) ui.say(1, 'That did not connect. Tap Connect on the phone again.'); else { ui.fail('The connection dropped. Try again.'); no(new Error('dropped')); } }; L.onData = m => { if (m instanceof ArrayBuffer) { const F = new Float32Array(m); pb.packet(F); if (this.mode === 'phone') this.sense(F); return; } if (m.pong != null) return pb.sync(m.pong / 1000, performance.now() / 1000, m.t); if (m.go) return this.g.call(); if (m.back) return this.g.back(); if (m.throw != null) { this.g.inp.throwTo = m.throw; return; } if (m.ball) { if (this.g.aim) this.g.aim.type = m.ball; return ui.types?.(); } if (m.pause) return ui.pause?.(); if (m.tap) { pb.quiet = 0; pb.wantCentre = true; this.onTap?.(); L.send({ say: 'Stand still', more: 'Top of the phone at the floor, screen facing the laptop.' }); } };
      };
      const two = () => { const L = this.link = new Link(); wire(L); ui.say(0, 'Scan this with your phone’s camera and open the link.'); L.offer().then(code => { if (L !== this.link) return; drawCode(ui.qr, page + '#' + code); ui.ready?.(); }).catch(() => { ui.fail('This browser can’t make a direct connection.'); no(new Error('offer')); }); }, H = this.link = new Host(); H.one = true; wire(H);
      H.listen().then(() => { if (H !== this.link) return H.close(); window.__room = H.room; drawCode(ui.qr, page + '#r=' + H.room); ui.say(0, 'Scan this with your phone’s camera, open the link and tap Connect.'); }).catch(() => { H.close(); if (H === this.link) two(); }); this.answer = async c => { try { await this.link.accept(c); return true; } catch { return false; } };
    });
  }
  // the phone's screen follows the game
  tell(p) {
    if (this.mode !== 'phone' || !this.link?.open) return; const g = this.g, S = m => { const k = JSON.stringify(m); if (k !== this.told) { this.told = k; this.link.send(m); } };
    if (p === 'aim' && g.userBowls) S({ mode: 'bowl', say: 'Bowl', more: 'Point the phone at the pitch to aim. Then swing your arm over your head.', types: Object.entries(TYPES).map(([k, t]) => [k, t.name]), type: g.aim?.type });
    else if (p === 'live' && g.userBats) S({ mode: 'run', say: 'Run?', more: 'Tap Run, or shake the phone.' }); else if (p === 'live' && g.userBowls) S({ mode: 'field', say: 'Catch it', more: 'Shake the phone as the ball arrives. Then throw.' });
    else if (['ball', 'set', 'run', 'fly'].includes(p)) S(g.userBats ? { mode: 'bat', say: 'Get ready', more: 'Swing when the ball reaches you.' } : { mode: 'wait', say: 'Bowling', more: '' });
  }
  // every reading: pointing to aim, the arm coming over to bowl, shaking to run or to catch
  sense(F) {
    const g = this.g, s = this.pb.now, t = sec(), up = this.phoneUp ||= { up: 0, peak: 0, n: 0, last: 0 }; if (!g.m || g.paused || !s) return;
    if (g.phase === 'aim' && g.userBowls) {
      if (s.d[1] > .5) { up.up = t; up.peak = Math.max(up.peak * .9, s.w); } else if (up.up && t - up.up < .6) { up.peak = Math.max(up.peak, s.w); if (s.d[1] < .05 && s.w > 4.5) { const pace = clamp(.34 + (up.peak - 5) / 17, .36, 1); up.up = up.peak = 0; g.deliver(pace, true); this.link.send({ hit: .5 }); return; } }
      if (s.w < 1.6 && s.flat > .45 && s.d[2] < -.2 && s.d[1] < .35) { const k = .12, a = g.aim, x = clamp(s.phi * this.pb.side / 24, -1, 1) * 1.1 * -g.side, e = Math.asin(clamp(s.d[1], -1, 1)) * 57.3, z = clamp(-7.2 + (e + 48) / 42 * 6.2, -7.2, -1); a.x += (x - a.x) * k; a.z += (z - a.z) * k; }
    } else if (g.phase === 'live') {
      const jolt = F[8] || 0; if (jolt > 7 && t - up.last > .13 && g.pt > .5) { up.n = t - up.last < .6 ? up.n + 1 : 1; up.last = t; if (g.userBats && up.n >= 3) { up.n = 0; g.call(); } } if (g.userBowls && jolt > 11) g.inp.grab = g.time;
    } else up.n = 0;
  }
  async scan(video) { await loadReader(); const st = video.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } }); await video.play(); this.scanning = true; const look = async () => { if (!this.scanning) return st.getTracks().forEach(t => t.stop()); if (video.videoWidth) { const c = readCode(video, video.videoWidth, video.videoHeight); if (c && await this.answer(c)) { this.scanning = false; st.getTracks().forEach(t => t.stop()); return; } } setTimeout(look, 90); }; look(); }
  stop() { this.scanning = false; this.hook(false); this.mode = null; this.tr?.close(); this.tr = null; if (this.link) { const l = this.link; this.link = null; l.close?.(); } this.pb = null; }
}
