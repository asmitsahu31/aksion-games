// Small things many games share.
export const hyp = Math.hypot, C6 = ['#ff4d5e', '#ffc933', '#19c7c0', '#8f6bff', '#5ac46a', '#ff8fc0'];
export const hearts = (p, n, max = 3) => { for (let i = 0; i < max; i++) p.heart(682 - (max - 1 - i) * 36, 40, 14, i < n ? '#ff4d5e' : '#4a4460'); };
// the same person in a team shirt; give every shirt its own number so the picture cache can tell them apart
const ids = new Map(); let nx = 93000;
export const shirt = (L, c, o = {}) => { const k = [L._id || (L._id = nx++), L._v || 0, c, JSON.stringify(o)].join(); if (!ids.has(k)) ids.set(k, { ...L, top: 'jersey', topC: c, bag: '', ...o, _id: nx++, _v: 0 }); return ids.get(k); };
export const norm = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
