// Runs on the phone: reads the motion sensors and sends the direction of the "bat" to the laptop.
import { drawCode } from './qr.js';
import { Link } from './link.js';
const $ = q => document.querySelector(q), show = id => { for (const m of ['start', 'code', 'play']) $('#' + m).hidden = m !== id; }, note = t => { $('#note').textContent = t; };
const link = new Link(), code = location.hash.slice(1), R = Math.PI / 180, t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
let spin = 0, shake = 0, sent = 0, heard = false, ac = null, lock = null;

function turned(e) {
  if (e.beta == null) return; heard = true; const a = e.alpha * R, b = e.beta * R, c = e.gamma * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(c), sg = Math.sin(c);
  // the phone's top edge is the toe of the bat, its screen is the face
  link.sendFast(new Float32Array([now(), -sa * cb, ca * cb, sb, ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg, spin, shake]).buffer); sent++;
}
function moved(e) { const r = e.rotationRate; if (r) spin = Math.hypot(r.alpha || 0, r.beta || 0, r.gamma || 0) * R; const a = e.acceleration; if (a) shake = Math.hypot(a.x || 0, a.y || 0, a.z || 0); }
function crack(power) { if (!ac) return; const t = ac.currentTime, b = ac.createBuffer(1, 2400, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 2400; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 260); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8; g.gain.value = .5 + power; s.connect(f).connect(g).connect(ac.destination); s.start(t); }
async function awake() { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }

$('#go').addEventListener('click', async () => {
  if (!code) return note('Scan the code on the laptop first. It opens this page with the connection inside.');
  try {
    if (typeof DeviceOrientationEvent === 'undefined') throw new Error('sensor');
    for (const E of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) if (E?.requestPermission && await E.requestPermission() !== 'granted') throw new Error('denied');
    addEventListener('devicemotion', moved); addEventListener('deviceorientation', turned); ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); $('#go').disabled = true; note('Getting the code ready'); awake();
    const answer = await link.answer(code); if (!heard) { await new Promise(r => setTimeout(r, 700)); if (!heard) throw new Error('sensor'); }
    window.__answer = answer; drawCode($('#qr'), answer); $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(answer); $('#copy').textContent = 'Copied. Paste it on the laptop'; } catch { $('#copy').textContent = 'Copying is blocked here'; } }; if (!link.open) show('code');
  } catch (e) { $('#go').disabled = false; note(e.message === 'denied' ? 'Motion access was refused. Close this tab, scan the laptop code again and tap Allow.' : e.message === 'sensor' ? 'This browser is not sharing the motion sensors. Try Chrome on Android or Safari on iPhone.' : 'That code has expired. Go back to the laptop and scan the new one.'); }
});
let hold; link.onState = s => { if (s === 'open') { show('play'); navigator.vibrate?.(60); } else { show('play'); $('#big').textContent = 'Connection lost'; $('#small').textContent = 'Scan the code on the laptop again.'; $('#ready').hidden = true; } };
// Your hands are on the phone while you bat, so once playing the button needs a long press.
let press = 0; const btn = $('#ready'), needHold = () => /straight/.test(btn.textContent), tap = () => link.send({ tap: 1 });
btn.addEventListener('click', () => { if (!needHold()) tap(); }); btn.addEventListener('pointerdown', () => { if (needHold()) press = setTimeout(() => { press = 0; navigator.vibrate?.(40); tap(); }, 600); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(e, () => clearTimeout(press));
link.onData = m => {
  if (m.ping != null) return link.send({ pong: m.ping, t: now() });
  if (m.say) { $('#big').textContent = m.say; $('#small').textContent = m.more || ''; } if (m.button) $('#ready').textContent = m.button; if (m.buzz) navigator.vibrate?.(m.buzz);
  if (m.speed != null) $('#bar i').style.width = Math.min(100, m.speed) + '%';
  if (m.hit != null) { crack(m.hit); navigator.vibrate?.(Math.round(30 + m.hit * 70)); $('#zone').classList.add('hit'); clearTimeout(hold); hold = setTimeout(() => $('#zone').classList.remove('hit'), 160); }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && link.open) awake(); });
if (!code) note('Open Shadow Innings on a laptop, choose Phone bat, then scan its code with this phone.');
window.__phone = { link, turned, moved };
