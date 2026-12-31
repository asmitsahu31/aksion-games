// All sound is synthesised live with Web Audio: no audio files, nothing borrowed.
let ac, master, musicBus, sfxBus, noiseBuf, timer, nextT = 0, step = 0, track = null, conf = { music: .5, sfx: .8, mute: false };

export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    ac = new AC(); master = ac.createGain(); musicBus = ac.createGain(); sfxBus = ac.createGain();
    const comp = ac.createDynamicsCompressor(); musicBus.connect(master); sfxBus.connect(master); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setVolumes(conf); timer = setInterval(schedule, 90);
  } catch { ac = null; }
}
export function setVolumes(c) { conf = { ...conf, ...c }; if (!ac) return; master.gain.value = conf.mute ? 0 : 1; musicBus.gain.value = conf.music * .34; sfxBus.gain.value = conf.sfx * .6; }
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });

function tone(f, t = 0, d = .12, type = 'square', v = .3, f2, bus) {
  if (!ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g); g.connect(bus || sfxBus); o.start(s); o.stop(s + d + .02);
}
function noise(t = 0, d = .1, v = .3, freq = 2000, type = 'bandpass', bus) {
  if (!ac || ac.state !== 'running') return; const s = ac.currentTime + t, b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  b.buffer = noiseBuf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  b.connect(f); f.connect(g); g.connect(bus || sfxBus); b.start(s, Math.random() * .5); b.stop(s + d + .02);
}
const arp = (n, gap, type = 'square', v = .22, d = .14) => n.forEach((f, i) => tone(f, i * gap, d, type, v));

const SFX = {
  tap: () => { tone(620, 0, .05, 'triangle', .3); tone(930, .03, .05, 'triangle', .2); },
  back: () => { tone(620, 0, .05, 'triangle', .25); tone(420, .04, .07, 'triangle', .2); },
  open: () => { tone(300, 0, .1, 'triangle', .2, 700); },
  no: () => { tone(190, 0, .12, 'square', .18); tone(150, .1, .16, 'square', .18); },
  coin: () => { tone(988, 0, .07, 'square', .2); tone(1319, .07, .25, 'square', .2); noise(.02, .08, .12, 5000); },
  ticket: () => { for (let i = 0; i < 7; i++) { noise(i * .055, .035, .28, 2600 + i * 120); tone(420 + i * 22, i * .055, .03, 'square', .07); } },
  motor: () => { tone(92, 0, .09, 'sawtooth', .08, 98); },
  drop: () => { tone(320, 0, .6, 'sawtooth', .07, 90); },
  grab: () => { noise(0, .06, .35, 1200); tone(180, .02, .1, 'square', .25, 120); tone(260, .09, .06, 'square', .18); },
  slip: () => tone(500, 0, .22, 'triangle', .25, 180),
  thud: () => { tone(120, 0, .16, 'sine', .6, 50); noise(0, .07, .2, 500); },
  prize: () => { arp([523, 659, 784, 1047], .08); noise(.02, .2, .1, 6000); },
  capsule: () => { tone(240, 0, .1, 'triangle', .3, 480); noise(.12, .05, .4, 2400); tone(900, .16, .2, 'sine', .3, 1500); },
  crank: () => { for (let i = 0; i < 5; i++) noise(i * .07, .04, .3, 900 + i * 90); },
  jackpot: () => { const n = [523, 659, 784, 1047, 1319, 1568]; for (let k = 0; k < 3; k++) n.forEach((f, i) => { tone(f, k * .42 + i * .07, .16, 'square', .16); tone(f / 2, k * .42 + i * .07, .16, 'triangle', .16); }); for (let i = 0; i < 12; i++) noise(i * .1, .06, .12, 7000); },
  trade: () => { tone(440, 0, .12, 'triangle', .3); tone(554, .1, .12, 'triangle', .3); tone(880, .22, .3, 'triangle', .3); },
  level: () => arp([392, 523, 659, 784, 1047, 1319], .09, 'square', .2, .24),
  win: () => arp([523, 523, 523, 698, 880], .1, 'square', .2, .2),
  lose: () => arp([392, 349, 311, 262], .15, 'triangle', .28, .24),
  hit: () => { noise(0, .08, .5, 900); tone(200, 0, .09, 'square', .25, 80); },
  punch: () => { noise(0, .06, .6, 600); tone(150, 0, .1, 'sine', .6, 60); },
  block: () => { noise(0, .05, .3, 3000); tone(700, 0, .05, 'square', .15); },
  pop: () => { noise(0, .06, .6, 1800); tone(700, 0, .06, 'sine', .4, 200); },
  zap: () => tone(1200, 0, .11, 'square', .12, 260),
  scratch: () => noise(0, .06, .2, 3200 + Math.random() * 2200),
  ratchet: () => { noise(0, .018, .34, 3600); tone(1500, 0, .02, 'square', .07, 900); tone(240, .004, .03, 'triangle', .16); },
  flap: () => { noise(0, .05, .4, 1500); tone(420, 0, .09, 'triangle', .3, 260); noise(.11, .04, .2, 1700); noise(.2, .03, .1, 1900); },
  popcap: () => { noise(0, .05, .7, 1500); tone(420, 0, .12, 'sine', .55, 1100); arp([784, 988, 1175, 1568], .055, 'triangle', .2, .3); },
  pew: () => tone(900, 0, .07, 'triangle', .1, 380),
  boom: () => { noise(0, .35, .6, 300, 'lowpass'); tone(110, 0, .3, 'sine', .5, 36); },
  bounce: () => tone(300, 0, .06, 'triangle', .35, 420),
  brick: () => tone(700 + Math.random() * 300, 0, .07, 'square', .16),
  swish: () => { noise(0, .18, .25, 3500); tone(880, .05, .14, 'triangle', .2); },
  rim: () => { tone(820, 0, .12, 'triangle', .3); tone(1230, 0, .08, 'triangle', .15); },
  throw: () => noise(0, .16, .2, 1200),
  glass: () => { noise(0, .16, .4, 5200, 'highpass'); tone(2100, 0, .1, 'triangle', .15); tone(1500, .05, .12, 'triangle', .12); },
  tick: () => tone(1400, 0, .025, 'square', .14),
  water: () => noise(0, .07, .1, 1600),
  pins: () => { for (let i = 0; i < 6; i++) { noise(i * .03, .06, .35, 1100 + Math.random() * 1500); tone(500 + Math.random() * 500, i * .03, .05, 'triangle', .14); } },
  roll: () => noise(0, .12, .06, 240),
  puck: () => { tone(900, 0, .05, 'square', .2, 500); noise(0, .03, .3, 3000); },
  bell: () => { tone(1568, 0, .8, 'sine', .4); tone(3136, 0, .5, 'sine', .14); tone(2093, .02, .7, 'sine', .2); },
  card: () => noise(0, .09, .25, 3800),
  reveal: () => { tone(200, 0, .7, 'sawtooth', .08, 1400); noise(0, .7, .06, 4000); },
  mythic: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => { tone(f, i * .1, 1.3 - i * .1, 'triangle', .2); tone(f * 2.01, i * .1, .9, 'sine', .08); }); noise(.5, .9, .08, 7000); },
  engine: () => tone(70, 0, .1, 'sawtooth', .05, 76),
  nitro: () => { noise(0, .6, .25, 900); tone(160, 0, .6, 'sawtooth', .1, 600); },
  count: () => tone(523, 0, .14, 'square', .22),
  go: () => tone(1047, 0, .4, 'square', .22),
  chat: () => { for (let i = 0; i < 3; i++) tone(360 + Math.random() * 260, i * .06, .05, 'triangle', .16); }
};
const last = {};
export function sfx(n, gap = 0) { if (!ac || !SFX[n]) return; const t = performance.now(); if (gap && t - (last[n] || 0) < gap) return; last[n] = t; SFX[n](); }

// ---- music: small original loops, 16 steps a bar, chords drive bass, lead and pads ----
const N = m => 440 * 2 ** ((m - 69) / 12);
const TRACKS = {
  zone: { bpm: 104, ch: [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 65]], lead: [0, -1, 2, -1, 3, -1, 2, 1, -1, 0, -1, 2, -1, 1, -1, -1, 3, -1, -1, 2, -1, 1, 2, -1, 0, -1, -1, -1, 1, -1, 2, -1], bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0], drum: 1, type: 'triangle' },
  menu: { bpm: 92, ch: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], lead: [3, -1, -1, 2, -1, -1, 1, -1, 2, -1, -1, -1, 0, -1, -1, -1, 1, -1, -1, 2, -1, -1, 3, -1, 2, -1, 1, -1, -1, -1, -1, -1], bass: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0], drum: .5, type: 'sine' },
  carnival: { bpm: 132, ch: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], lead: [0, -1, 1, -1, 2, -1, 3, -1, 2, -1, 1, -1, 2, -1, -1, -1, 3, -1, 2, -1, 1, -1, 2, -1, 0, -1, 1, -1, 0, -1, -1, -1], bass: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], drum: .7, type: 'square' },
  action: { bpm: 144, ch: [[52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62], [47, 50, 54, 59]], lead: [0, 2, 3, 2, 0, 2, 3, 2, 1, 2, 3, 2, 1, -1, 3, -1, 0, 2, 3, 2, 0, 2, 3, 2, 3, -1, 2, -1, 1, -1, 0, -1], bass: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1], drum: 1.2, type: 'square' },
  vip: { bpm: 84, ch: [[58, 62, 65, 69], [55, 58, 62, 65], [51, 55, 58, 62], [53, 57, 60, 63]], lead: [-1, -1, 3, -1, 2, -1, -1, 1, -1, -1, 2, -1, -1, -1, 0, -1, -1, -1, 2, -1, 3, -1, -1, 2, -1, -1, 1, -1, -1, -1, -1, -1], bass: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], drum: .5, type: 'sine' }
};
export function music(n) { if (track === n) return; track = n; step = 0; if (ac) nextT = ac.currentTime + .1; }
function schedule() {
  if (!ac || ac.state !== 'running' || !track || conf.mute || !conf.music) { if (ac) nextT = ac.currentTime + .1; return; }
  const T = TRACKS[track], sd = 60 / T.bpm / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .25) {
    const t = nextT - ac.currentTime, bar = Math.floor(step / 16) % 4, i = step % 16, ch = T.ch[bar], L = T.lead[step % 32];
    const verse = Math.floor(step / 64) % 4;
    if (i % 8 === 0) ch.forEach(m => tone(N(m), t, sd * 7, 'triangle', .05, 0, musicBus));
    if (T.bass[i]) tone(N(ch[0] - 24 + (i === 6 || i === 14 ? 7 : 0)), t, sd * 1.8, 'triangle', .3, 0, musicBus);
    if (L >= 0 && verse !== 3) tone(N(ch[L] + 12 + (verse === 2 ? 12 : 0)), t, sd * 1.7, T.type, T.type === 'square' ? .055 : .12, 0, musicBus);
    if (T.drum) { if (i % 8 === 0) tone(120, t, .13, 'sine', .4 * T.drum, 42, musicBus); if (i % 8 === 4) noise(t, .09, .16 * T.drum, 1800, 'bandpass', musicBus); if (i % 2 === 0) noise(t, .03, .06 * T.drum, 8000, 'highpass', musicBus); }
    step++; nextT += sd;
  }
}

// ---- the rhythm game drives these itself, so the song always matches the notes on screen ----
const SONG = [[57, 60, 64, 67], [53, 57, 60, 65], [60, 64, 67, 72], [55, 59, 62, 67]], SBASS = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
export function songStep(s, t, sd) { t = Math.max(0, t); const ch = SONG[Math.floor(s / 16) % 4], i = s % 16, full = s >= 64; if (i % 8 === 0) ch.forEach(m => tone(N(m), t, sd * 7, 'triangle', .06)); if (SBASS[i]) tone(N(ch[0] - 24), t, sd * 1.9, 'triangle', .3); if (i % 8 === 0 || (full && i === 10)) tone(130, t, .15, 'sine', .55, 42); if (i % 8 === 4) noise(t, .11, .24, 1900); if (i % 2 === 0 || (full && s % 32 > 24)) noise(t, .03, .08, 8500, 'highpass'); }
export function songLead(s, l) { const m = SONG[Math.floor(s / 16) % 4][l] + 12; tone(N(m), 0, .28, 'square', .13); tone(N(m + 12), 0, .16, 'triangle', .1); }
export function arpUp(n) { const b = 392 * 2 ** (Math.min(7, n) / 6); [1, 1.26, 1.5].forEach((k, i) => tone(b * k, i * .045, .13, 'triangle', .26)); }

let lastC = 0; // plastic on plastic: louder and lower the harder it lands
export function clack(v, glass) { const t = performance.now(); if (!ac || t - lastC < 26) return; lastC = t; const k = Math.min(1, v / 700); noise(0, .02 + k * .02, .05 + k * .3, glass ? 2600 : 1900 + Math.random() * 900); tone((glass ? 760 : 560) + Math.random() * 160, 0, .03 + k * .02, 'triangle', .04 + k * .16, 300); }
// one soft piano-like note, for the piano game
export function piano(m) { const f = N(m); tone(f, 0, .7, 'triangle', .34); tone(f * 2, 0, .35, 'sine', .12); tone(f * 3, 0, .16, 'sine', .05); }
