// QR codes: drawing one, and reading one from a video.
import qrcode from '../lib/qr/qrcode.js';
export function drawCode(cv, text) { const q = qrcode(0, 'L'); q.addData(text); q.make(); const n = q.getModuleCount(), g = cv.getContext('2d'), k = Math.floor(cv.width / (n + 8)), o = Math.floor((cv.width - k * n) / 2); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(o + x * k, o + y * k, k, k); }
let reader = null; const base = new URL('../lib/qr/jsqr.js', import.meta.url).href;
export async function loadReader() { if (reader) return; if (!window.jsQR) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = base; s.onload = ok; s.onerror = () => no(new Error('reader')); document.head.append(s); }); reader = window.jsQR; }
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
export function readCode(src, w, h) { const k = Math.min(1, 720 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cx.drawImage(src, 0, 0, cv.width, cv.height); const d = cx.getImageData(0, 0, cv.width, cv.height); return reader?.(d.data, cv.width, cv.height)?.data || null; }
