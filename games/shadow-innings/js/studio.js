// The shot library and "Watch my batting": one batter in close-up, playing any stroke in slow motion, beside your own swing.
import * as THREE from '../lib/three.module.min.js';
import { Batsman } from './batsman.js';
import { SHOTS, signatures, STYLES, suits, clamp } from './strokes.js';
import { finishOf } from './pro.js';
import { study, drawMe } from './record.js';
import { ballFor, bowl, ballAt } from './match.js';
import { V, mix, smooth } from './players.js';
const $ = q => document.querySelector(q), rad = Math.PI / 180, show = (q, v) => { $(q).hidden = !v; };
export const GROUPS = [
  ['Drives', ['straight', 'cover', 'square', 'on', 'punch', 'kneedrive', 'insideout']],
  ['Leg side', ['flick', 'glance', 'pull', 'hook', 'shortarm', 'oneleg', 'sweep', 'paddle']],
  ['Off side', ['cut', 'latecut', 'uppercut', 'reverse', 'switchhit']],
  ['Big hits', ['loft', 'charge', 'helicopter', 'whip', 'slog', 'slogsweep', 'smash']],
  ['Behind the keeper', ['scoop', 'ramp', 'revscoop']], ['Defence', ['defend']]];
const LEN = { yorker: 'yorkers', full: 'full balls', good: 'good length balls', short: 'short balls', bouncer: 'bouncers' };
const BASE = { straight: 'yorker full good', cover: 'full good', square: 'full', on: 'full good', loft: 'full good', flick: 'yorker full good', pull: 'short', hook: 'bouncer', cut: 'short good', uppercut: 'bouncer', punch: 'short', defend: 'good' };
const where = id => { const a = SHOTS[id].az, b = Math.abs(a), s = a > 0 ? 'off side' : 'leg side'; return id === 'defend' ? 'at your feet' : b < 12 ? 'straight past the bowler' : b > 160 ? 'over the keeper' : b > 125 ? `fine, behind you on the ${s}` : b > 75 ? `square on the ${s}` : `in front of you on the ${s}`; };

export class Studio {
  // need: scene, camera, makeShirt, kit, ball, side, how(id), picture(id), hide(v), practise(id, swipes), clips, close
  constructor(need) { this.n = need; this.on = null; this.t = 0; this.rate = .3; this.view = 'front'; this.id = 'helicopter'; this.hold = false; this.k = 0; this.bind(); }
  batter() {
    if (!this.man) { this.man = new Batsman(this.n.scene, this.n.shirt(), this.n.kit()); this.ball = new THREE.Mesh(this.n.ball.geometry, this.n.ball.material); this.ball.scale.setScalar(.8); this.n.scene.add(this.ball); this.man.proOn = true; this.man.setMode('bat'); this.man.fade = 0; }
    return this.man;
  }
  open(what, id) {
    this.on = what; const m = this.batter(); m.mesh.material = this.n.shirt(); m.setKit(this.n.kit()); m.g.visible = this.ball.visible = true; this.ball.material = this.n.ball.material; this.n.hide(true); show('#lab', true); show('#lshots', what === 'shots'); show('#lrev', what === 'review'); this.jump = true;
    if (what === 'shots') { this.list(); this.pick(id || this.id); } else { this.k = 0; this.swings(); this.load(0); } $('#lpan').scrollTop = 0; this.speed(what === 'review' ? .25 : .3);
  }
  close() { this.on = null; this.stopSave(); this.man.g.visible = this.ball.visible = false; this.n.hide(false); show('#lab', false); this.n.close(); }
  bind() {
    const on = (q, f) => $(q).addEventListener('click', f); on('#ldone', () => this.close()); on('#lview', () => { this.view = { front: 'side', side: 'back', back: 'front' }[this.view]; this.label(); });
    on('#lspeed', () => this.speed(this.rate < .9 ? 1 : this.on === 'review' ? .25 : .3)); on('#lplay', () => { this.hold = !this.hold; this.label(); }); on('#lprac', () => this.n.practise(this.id, false)); on('#lprac2', () => this.n.practise(this.id, true)); on('#lsave', () => this.save());
    $('#lseek').addEventListener('input', e => { this.hold = true; this.t = +e.target.value / 1000; this.label(); });
  }
  label() { $('#lview').textContent = { front: 'Side view', side: 'Back view', back: 'Front view' }[this.view]; $('#lspeed').textContent = this.rate < .9 ? 'Full speed' : 'Slow motion'; $('#lplay').textContent = this.hold ? 'Play' : 'Pause'; }
  speed(r) { this.rate = r; this.hold = false; this.label(); }
  list() { $('#lgrp').innerHTML = GROUPS.map(([g, ids]) => `<h3>${g}</h3><div class="chips">${ids.map(i => `<button type="button" data-i="${i}">${SHOTS[i].name}</button>`).join('')}</div>`).join(''); $('#lgrp').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { this.pick(b.dataset.i); $('#lpan').scrollTo({ top: 0, behavior: 'smooth' }); })); }
  pick(id) {
    this.id = id; this.t = -.75; const b = ballFor(id), D = bowl('medium', b), at = ballAt(D, D.T), deep = ['short', 'bouncer'].includes(D.length) && !SHOTS[id].sig; this.P = { id, az: SHOTS[id].az, deep, power: .8, at: V(at.x, at.y, at.z) }; this.D = D; this.side = this.n.side();
    document.querySelectorAll('#lgrp button').forEach(x => x.setAttribute('aria-pressed', x.dataset.i === id)); $('#lname').textContent = SHOTS[id].name; $('#lhow').textContent = this.n.how(id); $('#lpic').innerHTML = this.n.picture(id);
    const len = SHOTS[id].sig?.len || BASE[id].split(' '); $('#lfor').textContent = `Best to ${len.map(l => LEN[l]).join(' and ')}. The ball goes ${where(id)}.`; const ok = this.n.canPractise(); show('#lprac', ok); show('#lprac2', ok === 'menu');
  }
  swings() {
    const C = this.n.clips; show('#lnone', !C.length); show('#lgot', !!C.length); show('#lctl', this.on === 'shots' || !!C.length); $('#lpick').innerHTML = C.map((c, i) => `<button type="button" data-i="${i}">${c.name}<small>${c.kph} km/h</small></button>`).join(''); show('#lpick', C.length > 1); $('#lpick').querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.load(+b.dataset.i)));
  }
  load(i) {
    const c = this.n.clips[i]; this.k = i; this.c = c; if (!c) { this.pick('straight'); return; } if (!c.rows) study(c); this.t = -.6; this.P = { id: c.id, az: c.az, deep: c.deep, power: .8, at: V(c.at.x, c.at.y, c.at.z) }; this.D = c.D; this.side = c.side;
    document.querySelectorAll('#lpick button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); $('#lsn').textContent = c.name; $('#lscore').textContent = `${c.score.toFixed(1)} out of 10`;
    $('#lrows').innerHTML = c.rows.map(r => `<div class="lr"><span>${r.name}</span><i><u style="width:${Math.max(4, r.score * 10)}%"></u></i><b>${r.text}</b></div>`).join(''); $('#ltips').innerHTML = c.tips.length ? `<h3>Work on this</h3>${c.tips.map(t => `<p>${t}</p>`).join('')}` : '<p>That is a very good swing. Try it again, faster.</p>';
  }
  get end() { return finishOf(this.P.id, this.P.deep) + (this.on === 'review' ? .1 : .35); }
  step(dt) {
    if (!this.hold) { this.t += dt * this.rate; if (this.t > this.end + .25 * this.rate + .05) { if (this.rec) this.stopSave(); else this.t = this.on === 'review' ? -.6 : -.75; } } const t = Math.min(this.t, this.end), m = this.man; m.side = this.side; m.g.rotation.y = 0; m.g.position.set(0, 0, 0); m.still = { P: this.P, t }; m.step(dt);
    // the ball comes in, and leaves the way the stroke sends it
    const b = this.ball.position, D = this.D, p = ballAt(D, D.T + Math.min(0, t)); if (t > 0) { const a = this.P.az * rad, e = Math.max(1, SHOTS[this.P.id].elev) * rad, v = this.P.id === 'defend' ? 3 : 19, r = v * t; p.x += Math.sin(a) * Math.cos(e) * r; p.z -= Math.cos(a) * Math.cos(e) * r; p.y = Math.max(.04, p.y + Math.sin(e) * r - 4.9 * t * t); } b.set(p.x * this.side, p.y, p.z);
    const s = $('#lseek'); s.max = Math.round(this.end * 1000); if (document.activeElement !== s || !this.hold) s.value = Math.round(t * 1000);
    if (this.on === 'review' && this.c) { const c = $('#lme'); drawMe(c.getContext('2d'), this.c, t, c.width, c.height, this.c.two); }
  }
  camera(cam, set) {
    // fit the batter into the part of the screen that the panel and the buttons leave free
    const s = this.side || 1, tall = cam.aspect < 1, f = 36, W = innerWidth, H = innerHeight, w = $('#lpan').getBoundingClientRect(), q = $('#lctl').getBoundingClientRect(), x0 = tall ? 0 : w.right, y1 = q.height ? q.top : tall ? w.top : H, h = Math.tan(f / 2 * rad), d = Math.max(2.5 * H / (2 * h * y1), 2.35 * W / (2 * h * cam.aspect * (W - x0)));
    const dir = { front: V(.42 * s, .1, -1), side: V(s, .1, -.12), back: V(.2 * s, .17, 1) }[this.view].normalize(), c = V(-.2 * s, 1.17, -.18);
    cam.setViewOffset(W, H, -x0 / 2, (H - y1) / 2, W, H);
    set(c.clone().addScaledVector(dir, d), c, f, this.jump ? 1e5 : 6); this.jump = false;
  }
  // Save the swing as a short video: you on the left, the pro on the right.
  save() {
    if (this.rec || !this.c) return; const cv = this.cv ||= document.createElement('canvas'); cv.width = 1280; cv.height = 720; const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], type = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t));
    if (!type || !cv.captureStream) { $('#lsave').textContent = 'This browser can’t save video'; return; }
    const r = this.rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 }), bits = []; r.ondataavailable = e => e.data.size && bits.push(e.data); r.onstop = () => { const a = document.createElement('a'); this.saved = new Blob(bits, { type }); a.href = URL.createObjectURL(this.saved); a.download = `my-batting.${type.includes('mp4') ? 'mp4' : 'webm'}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); $('#lsave').textContent = 'Saved to your downloads'; setTimeout(() => { $('#lsave').textContent = 'Save this swing as a video'; }, 3500); };
    this.rate = .25; this.hold = false; this.t = -.6; this.label(); $('#lsave').textContent = 'Saving. Wait a few seconds'; this.paint(); r.start(250);
  }
  stopSave() { const r = this.rec; this.rec = null; if (r && r.state !== 'inactive') r.stop(); }
  // called straight after the 3D picture is drawn
  after(gl) {
    if (!this.rec) return; this.paint(gl);
  }
  paint(gl) {
    const c = this.cv, g = c.getContext('2d'), me = $('#lme'), tall = innerWidth < innerHeight, p = $('#lpan').getBoundingClientRect(); g.fillStyle = '#0a2a20'; g.fillRect(0, 0, 1280, 720);
    const fit = (im, sx, sy, sw, sh, x, w) => { const k = Math.max(w / sw, 640 / sh), cw = w / k, ch = 640 / k; g.drawImage(im, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, x, 0, w, 640); }; fit(me, 0, 0, me.width, me.height, 0, 636);
    if (gl) { const kx = gl.width / innerWidth, ky = gl.height / innerHeight; if (tall) fit(gl, 0, 0, gl.width, p.top * ky, 644, 636); else fit(gl, p.right * kx, 0, gl.width - p.right * kx, gl.height, 644, 636); }
    g.fillStyle = '#fffaf0'; g.font = '700 46px Teko,sans-serif'; g.textAlign = 'left'; g.fillText('You', 24, 696); g.fillText(`Pro: ${this.c.name}`, 668, 696); g.textAlign = 'right'; g.fillStyle = '#ffc933'; g.fillText(`${this.c.kph} km/h, ${this.c.time.toLowerCase()}`, 612, 696);
  }
}
