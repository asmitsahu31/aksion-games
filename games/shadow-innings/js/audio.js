// All sound is made in the browser: bat, ball, stumps and crowd.
let ac, master, crowdGain, noise, on = true;
export function unlock() {
  if (ac) { ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); master = ac.createGain(); master.gain.value = on ? .9 : 0; master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noise.getChannelData(0); let l = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = l * .6 + w * .4; d[i] = l; }
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5;
  crowdGain = ac.createGain(); crowdGain.gain.value = .07; s.connect(f).connect(crowdGain).connect(master); s.start();
}
export const bus = () => ({ ac, master });
export function duck(sec) { if (!ac) return; const g = crowdGain.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.045, t, .12); g.setTargetAtTime(.08, t + sec, .5); }
export function mute(m) { on = !m; if (master) master.gain.value = on ? .9 : 0; }
const burst = (t, dur, freq, q, vol, type = 'bandpass') => {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 2, dur + .05);
};
const tone = (t, dur, f0, f1, vol, type = 'sine') => {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + .02);
};
const now = () => ac.currentTime + .001;
export const sfx = {
  bat(p) { if (!ac) return; const t = now(); burst(t, .05, 2600, 1.2, 1.6 * (.4 + p)); burst(t, .11, 900, 2, 1.4 * (.4 + p)); tone(t, .09, 520, 210, .55 * (.4 + p), 'triangle'); burst(t + .02, .3, 420, .8, .25 * p); },
  edge() { if (!ac) return; const t = now(); burst(t, .04, 3800, 3, .9); tone(t, .04, 1400, 900, .15, 'square'); },
  bounce() { if (!ac) return; const t = now(); tone(t, .08, 170, 70, .4); burst(t, .05, 700, 1, .2); },
  whoosh(p = .5) { if (!ac) return; const t = now(), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(1900, t + .12); f.frequency.exponentialRampToValueAtTime(500, t + .26); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.4 * p + .1, t + .1); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.connect(f).connect(g).connect(master); s.start(t, 0, .32); },
  stumps() { if (!ac) return; const t = now(); for (const [d, f] of [[0, 1250], [.045, 1720], [.1, 980], [.17, 1500]]) { tone(t + d, .1, f, f * .7, .35, 'triangle'); burst(t + d, .05, f * 1.6, 3, .7); } },
  glove() { if (!ac) return; burst(now(), .09, 480, 1, .9); },
  tick(hi) { if (!ac) return; tone(now(), .12, hi ? 990 : 660, hi ? 980 : 650, .18, 'triangle'); },
  cheer(k) { if (!ac) return; const t = now(), g = crowdGain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.07 + .42 * k, t + .25); g.setTargetAtTime(.07, t + .8 + 1.6 * k, .9);
    if (k > .6) for (let i = 0; i < 9; i++) { const u = t + .1 + Math.random() * 1.6; tone(u, .25, 900 + Math.random() * 900, 1500 + Math.random() * 900, .018); } },
  groan() { if (!ac) return; const t = now(); for (let i = 0; i < 6; i++) tone(t + Math.random() * .15, .9, 230 + Math.random() * 90, 120 + Math.random() * 40, .035, 'sawtooth'); },
};
