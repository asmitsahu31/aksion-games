// One scan is enough: a tiny post box on the free PeerJS server passes the two connection notes between laptop and phone.
// The service only carries real offers and answers in the PeerJS format, so the phone sends its offer first and the laptop answers.
// Nothing else goes through it. Once they have found each other, phone and laptop talk directly (link.js).
import { Link } from './link.js';
const q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), BOX = local && q.get('box') ? `ws://${q.get('box')}/peerjs` : 'wss://0.peerjs.com/peerjs';
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
export const newRoom = () => 'shinbat-' + rnd(14);
class Box {
  constructor(id) { this.id = id; this.dead = false; }
  open(ms = 6000) {
    return new Promise((ok, no) => { const t = setTimeout(() => { no(new Error('slow')); this.ws?.close(); }, ms), w = this.ws = new WebSocket(`${BOX}?key=peerjs&id=${this.id}&token=${rnd(10)}&version=1.5.4`); w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'OPEN') { clearTimeout(t); this.beat = setInterval(() => { if (w.readyState === 1) w.send('{"type":"HEARTBEAT"}'); }, 5000); ok(this); } else if (m.type === 'ID-TAKEN' || m.type === 'ERROR') { clearTimeout(t); no(new Error(m.type)); } else if (m.type === 'EXPIRE') this.onNobody?.(); else if (m.type === 'LEAVE') this.onLeave?.(m.src); else if (m.payload?.sdp?.sdp) this.onNote?.(m.src, m.payload); }; w.onerror = () => { clearTimeout(t); no(new Error('box')); }; w.onclose = () => { clearInterval(this.beat); if (!this.dead) { this.dead = true; this.onClose?.(); } }; });
  }
  post(type, to, payload) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(payload ? { type, dst: to, payload } : { type, dst: to })); }
  offer(to, id, sdp) { this.post('OFFER', to, { sdp: { type: 'offer', sdp }, type: 'data', connectionId: id, label: id, reliable: true, serialization: 'raw', browser: 'chrome' }); }
  answer(to, id, sdp) { this.post('ANSWER', to, { sdp: { type: 'answer', sdp }, type: 'data', connectionId: id, browser: 'chrome' }); }
  close() { this.dead = true; clearInterval(this.beat); this.ws?.close(); }
}
// Laptop side. Keeps the same code alive, so a phone that drops out can come straight back.
export class Host {
  constructor() { this.room = newRoom(); this.link = null; this.box = null; this.off = false; }
  get open() { return !!this.link?.open; }
  async listen() {
    const b = this.box = new Box(this.room); b.onNote = (src, m) => this.note(src, m); b.onClose = () => { if (!this.off) setTimeout(() => this.again(), 2500); }; await b.open(); if (this.off) b.close();
  }
  async again() { if (this.off) return; try { await this.listen(); } catch { setTimeout(() => this.again(), 6000); } }
  async note(src, m) {
    if (m.sdp.type !== 'offer') return; if (this.open && this.phone !== src) return this.box.post('LEAVE', src);
    const old = this.link, L = this.link = new Link(true); this.phone = src; if (old) { old.onState = null; old.close(); } L.onData = d => this.onData?.(d); L.onState = s => { if (L === this.link) this.onState?.(s); }; this.onState?.('found');
    try { this.box.answer(src, m.connectionId, await L.answerFull(m.sdp.sdp)); } catch { this.onState?.('failed'); }
  }
  send(o) { this.link?.send(o); }
  close() { this.off = true; this.box?.close(); const L = this.link; this.link = null; if (L) { L.onState = null; L.close(); } }
}
// Phone side
export class Guest {
  constructor(room) { this.room = room; this.me = 'shinphone-' + rnd(14); this.link = null; }
  get open() { return !!this.link?.open; }
  async join() {
    if (!this.box || this.box.dead) { const b = this.box = new Box(this.me); b.onNote = (s, m) => { if (s === this.room) this.note(m); }; b.onNobody = () => { if (!this.open) this.onState?.('nobody'); }; b.onLeave = s => { if (s === this.room && !this.open) { clearTimeout(this.wait); this.onState?.('busy'); } }; await b.open(); }
    const old = this.link, L = this.link = new Link(true), id = this.id = 'dc_' + rnd(11); if (old) { old.onState = null; old.close(); }
    L.onData = d => this.onData?.(d); L.onState = s => { if (L === this.link) { if (s === 'open') clearTimeout(this.wait); this.onState?.(s); } };
    clearTimeout(this.wait); this.wait = setTimeout(() => { if (!this.open && !this.off && L === this.link) this.onState?.('slow'); }, 11000);
    const sdp = await L.offerFull(); if (L === this.link) this.box.offer(this.room, id, sdp);
  }
  async note(m) { if (m.sdp.type !== 'answer' || m.connectionId !== this.id) return; try { await this.link.pc.setRemoteDescription(m.sdp); } catch { this.onState?.('slow'); } }
  send(o) { this.link?.send(o); } sendFast(b) { this.link?.sendFast(b); }
}
