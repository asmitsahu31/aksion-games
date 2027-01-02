// A direct link between the laptop and the phone (WebRTC data channel) with no server in between.
// Each side squeezes its connection details into a QR code small enough to scan from a screen.
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }], FULL = [...ICE, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];   // the second set also helps when the phone is on mobile data
const b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

// SDP -> bytes: [version, name length, name, password length, password, 32 fingerprint bytes, then addresses]
export function pack(sdp) {
  const get = r => (sdp.match(r) || [])[1] || '', enc = new TextEncoder(), u = enc.encode(get(/a=ice-ufrag:(\S+)/)), p = enc.encode(get(/a=ice-pwd:(\S+)/)), f = get(/a=fingerprint:sha-256 (\S+)/i).split(':').map(h => parseInt(h, 16)), out = [1, u.length, ...u, p.length, ...p, ...f], seen = new Set(), list = [];
  for (const m of sdp.matchAll(/a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)/gi)) {
    const [, , ip, port, typ] = m, key = ip + port; if (seen.has(key)) continue; seen.add(key); const t = typ === 'srflx' ? 1 : 0; let k, b;
    if (/\.local$/.test(ip)) { const h = ip.slice(0, -6).replace(/-/g, ''); if (h.length !== 32) continue; k = 2; b = h.match(/../g).map(x => parseInt(x, 16)); }
    else if (ip.includes(':')) { const [a, z = ''] = ip.split('::'), A = a ? a.split(':') : [], Z = z ? z.split(':') : [], full = ip.includes('::') ? [...A, ...Array(8 - A.length - Z.length).fill('0'), ...Z] : A; if (full.length !== 8 || /^fe80/i.test(ip)) continue; k = 1; b = full.flatMap(x => { const n = parseInt(x, 16); return [n >> 8, n & 255]; }); }
    else { k = 0; b = ip.split('.').map(Number); if (b[0] === 127) continue; }
    list.push([k, [k | t << 2, ...b, port >> 8, port & 255]]);
  }
  list.sort((a, b) => a[0] - b[0] || a[1][0] - b[1][0]).slice(0, 5).forEach(c => out.push(...c[1])); return b64(Uint8Array.from(out));
}
export function unpack(code, type) {
  const d = un64(code.trim()); let i = 1; if (d[0] !== 1) throw new Error('code'); const txt = () => { const n = d[i++]; i += n; return new TextDecoder().decode(d.slice(i - n, i)); }, u = txt(), p = txt(), f = [...d.slice(i, i + 32)].map(x => x.toString(16).padStart(2, '0').toUpperCase()).join(':'); i += 32; if (u.length < 4 || p.length < 22 || f.length !== 95) throw new Error('code');
  const c = []; while (i < d.length) { const h = d[i++], k = h & 3, n = [4, 16, 16][k], b = [...d.slice(i, i + n)]; i += n; const port = d[i] << 8 | d[i + 1]; i += 2; const x = b.map(v => v.toString(16).padStart(2, '0')).join(''); const ip = k === 0 ? b.join('.') : k === 1 ? x.match(/.{4}/g).join(':') : `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}.local`; c.push(`a=candidate:${c.length + 1} 1 udp ${h >> 2 ? 1677729535 - c.length : 2122260223 - c.length} ${ip} ${port} typ ${h >> 2 ? 'srflx raddr 0.0.0.0 rport 0' : 'host'}`); }
  return { type, sdp: ['v=0', 'o=- 4611731400430051336 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', 'a=ice-ufrag:' + u, 'a=ice-pwd:' + p, 'a=fingerprint:sha-256 ' + f, 'a=setup:' + (type === 'offer' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ...c, ''].join('\r\n') };
}
const gathered = (pc, ms = 2600) => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, ms); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });

// Both ends. onData(ArrayBuffer | object), onState('open' | 'closed')
export class Link {
  constructor(full) { this.pc = new RTCPeerConnection({ iceServers: full ? FULL : ICE }); this.open = false; this.pc.addEventListener('connectionstatechange', () => { const s = this.pc.connectionState; if (s === 'failed' || s === 'closed') this.down(s); }); }
  wire(ch, fast) {
    ch.binaryType = 'arraybuffer'; if (fast) this.fast = ch; else this.sure = ch;
    ch.onmessage = e => this.onData?.(typeof e.data === 'string' ? JSON.parse(e.data) : e.data); ch.onclose = () => this.down('closed');
    ch.onopen = () => { if (this.fast?.readyState === 'open' && this.sure?.readyState === 'open' && !this.open) { this.open = true; this.onState?.('open'); } };
  }
  down(why) { if (this.dead) return; this.dead = true; this.open = false; this.onState?.('closed', why); }
  async offer() { this.channels(); await this.pc.setLocalDescription(await this.pc.createOffer()); await gathered(this.pc); return pack(this.pc.localDescription.sdp); }
  async accept(code) { await this.pc.setRemoteDescription(unpack(code, 'answer')); }
  async answer(code) { this.pc.ondatachannel = e => this.wire(e.channel, e.channel.label === 'f'); await this.pc.setRemoteDescription(unpack(code, 'offer')); await this.pc.setLocalDescription(await this.pc.createAnswer()); await gathered(this.pc); return pack(this.pc.localDescription.sdp); }
  channels() { this.wire(this.pc.createDataChannel('s'), false); this.wire(this.pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 }), true); }
  async offerFull() { this.channels(); await this.pc.setLocalDescription(await this.pc.createOffer()); await gathered(this.pc, 1500); return this.pc.localDescription.sdp; }
  async answerFull(sdp) { this.pc.ondatachannel = e => this.wire(e.channel, e.channel.label === 'f'); await this.pc.setRemoteDescription({ type: 'offer', sdp }); await this.pc.setLocalDescription(await this.pc.createAnswer()); await gathered(this.pc, 1500); return this.pc.localDescription.sdp; }
  send(o) { if (this.sure?.readyState === 'open') this.sure.send(JSON.stringify(o)); }
  sendFast(buf) { const f = this.fast; if (f?.readyState === 'open' && f.bufferedAmount < 2000) f.send(buf); }
  close() { this.dead = true; this.open = false; this.pc.close(); }
}
