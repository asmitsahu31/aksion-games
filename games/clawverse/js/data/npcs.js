// Rival state: wallets, collections, memory of you, trade valuation and tournament strength.
import { S, touch, stat, emit, day, dayNum } from '../core/state.js';
import { seeded, pick, rnd, clamp } from '../core/draw.js';
import { CAST, NPC } from './people.js';
import { ITEMS, BYFAM, FAMS, parse, keyOf, tradeOf, roll, RAR, rollVar, nameOf } from './items.js';
import { GAMES, GAME } from './machines.js';

export function npc(id) { // created on first use, then saved with the player
  if (S.npc[id]) return S.npc[id]; const c = NPC[id], R = seeded(CAST.indexOf(c) * 131 + 7), inv = {}, pool = c.fams.flatMap(f => BYFAM[FAMS.findIndex(z => z.id === f)] || []);
  const n = 16 + Math.floor(c.skill * 26); for (let i = 0; i < n; i++) { const src = i % 4 === 3 ? ITEMS : pool, cap = i < 3 ? 2 + Math.floor(c.skill * 5.6) : 4; const a = src.filter(x => !x.ev && x.r <= cap); const it = a[Math.floor(R() * a.length * (i % 3 === 0 ? 1 : .7))]; const k = keyOf(it, R() < .06 ? 's' : 'n'); inv[k] = (inv[k] || 0) + (R() < .3 ? 2 : 1); }
  S.npc[id] = { f: 0, met: 0, w: 0, l: 0, c: 150 + Math.floor(R() * 500 * c.skill * 2), t: 80 + Math.floor(R() * 700), inv, mem: [], acc: 0, rej: 0, talk: '' }; touch(); return S.npc[id];
}
export const hearts = id => clamp(Math.floor(npc(id).f / 20), 0, 5);
export function befriend(id, n) { const s = npc(id), a = hearts(id); s.f = clamp(s.f + n, 0, 100); touch(); if (hearts(id) > a) { stat('heart'); emit('heart', id); } }
export function remember(id, k, d) { const s = npc(id); s.mem.unshift([dayNum(), k, d]); s.mem.length = Math.min(s.mem.length, 8); touch(); }
const ago = d => { const n = dayNum() - d; return n <= 0 ? 'earlier today' : n === 1 ? 'yesterday' : n + ' days ago'; };
export function greet(id) {
  const s = npc(id), c = NPC[id], first = !s.met; s.met++; if (first) { stat('met'); return `I'm ${c.name}. ${pick(c.lines)}`; }
  const m = s.mem[0]; if (m && Math.random() < .55) {
    const L = { trade: () => `That ${m[2]} you traded me ${ago(m[0])}? Best spot on my shelf.`, reject: () => `Still thinking about that trade you offered ${ago(m[0])}. Still no.`, win: () => `You beat me at ${m[2]} ${ago(m[0])}. I have been practising.`, lose: () => `Remember ${m[2]} ${ago(m[0])}? I do. I won.`, rare: () => `I still can't believe you pulled ${m[2]} ${ago(m[0])}.`, gift: () => `Thanks again for the ${m[2]}. You did not have to do that.`, emote: () => 'Nice moves the other day.' }[m[1]]; if (L) return L();
  }
  return pick(c.lines);
}
export const gameFor = id => { const g = NPC[id].game; return GAME[g] ? g : { cards: 'cards', race: 'race', claw: 'claw' }[g] || pick(['hockey', 'tennis', 'fight', 'water']); };
export const VS = ['hockey', 'tennis', 'fight', 'water', 'race', 'cards', 'claw', 'skee', 'hoops', 'darts', 'mole', 'bowl'];
export const favVs = id => { const g = gameFor(id); return VS.includes(g) ? g : VS[(id.charCodeAt(0) * 3 + id.length) % 8]; };
// score a rival would post on a score-based game
export function simScore(gid, skill) { const m = GAME[gid].m, q = clamp(skill + rnd(-.22, .16), .05, 1.05); const p = q * 4, i = Math.min(3, Math.floor(p)), lo = i ? m[i - 1] : m[0] * .4; return Math.round((lo + (m[i] - lo) * (p - i)) / 5) * 5; }

// ---- trading ----
const favs = id => NPC[id].fams.map(f => FAMS.findIndex(z => z.id === f));
export function worthTo(id, k, gaining) { // how a rival values an item
  const { it } = parse(k), s = npc(id); let v = tradeOf(k); if (favs(id).includes(it.fam)) v *= gaining ? 1.25 : 1.2; const have = Object.keys(s.inv).some(q => q.split(':')[0] === it.id); if (gaining && have) v *= .7; if (!gaining && (s.inv[k] || 0) > 1) v *= .82; if (!gaining && it.r >= 6) v *= 1.25; return v;
}
export function judge(id, give, get, tk = 0, co = 0) { // tk, co: tickets and coins the player adds (negative = asks for)
  const c = NPC[id], s = npc(id); const g = give.reduce((a, k) => a + worthTo(id, k, true), 0) + tk * .25 + co * .9, w = get.reduce((a, k) => a + worthTo(id, k, false), 0);
  const need = { friend: .92, rookie: .84, coll: 1.02, trade: 1.08, comp: 1.06, pro: 1.05, champ: 1.05 }[c.kind] - hearts(id) * .025; const ratio = w ? g / w : g ? 9 : 0; return { ratio, need, ok: ratio >= need, short: Math.max(0, Math.ceil(w * need - g)), g, w };
}
export function counter(id, give, get, tk, co) { // propose what would make it fair
  const s = npc(id), j = judge(id, give, get, tk, co); if (j.ok || !get.length) return null; const mine = Object.keys(S.inv).filter(k => S.inv[k] - give.filter(g => g === k).length > 0 && !S.fav[k]).map(k => [k, worthTo(id, k, true)]).filter(([k, v]) => v >= j.short && v < j.short * 1.7 + 25).sort((a, b) => a[1] - b[1]);
  if (mine.length && Math.random() < .7) { const k = mine[0][0]; return { give: [...give, k], get, tk, co, say: `Add your ${nameOf(k)} and we have a deal.` }; }
  const coins = Math.ceil(j.short / .9 / 5) * 5; if (S.cur.c - co >= coins && coins < 2500) return { give, get, tk, co: co + coins, say: `Put ${coins} coins on top and it's yours.` };
  if (get.length > 1) return { give, get: get.slice(0, -1), tk, co, say: 'Leave one of those with me, then yes.' }; return { say: `Not even close. I'd need about ${j.short} more in value.`, no: 1 };
}
export function commit(id, give, get, tk, co) {
  const s = npc(id); for (const k of give) { S.inv[k]--; if (!S.inv[k]) delete S.inv[k]; s.inv[k] = (s.inv[k] || 0) + 1; } for (const k of get) { s.inv[k]--; if (s.inv[k] <= 0) delete s.inv[k]; } s.t += tk; s.c += co; s.acc++; remember(id, 'trade', give.length ? nameOf(give[0]) : 'offer'); S.trades.unshift([Date.now(), id, give, get, tk, co]); S.trades.length = Math.min(S.trades.length, 40); stat('trade'); stat('trade:' + id); befriend(id, 5); touch();
}
export function makeOffer(id) { // rival-initiated offer: wants something you own, usually a spare or a gap in a favourite family
  const s = npc(id), F = favs(id), want = Object.keys(S.inv).filter(k => !S.fav[k] && (S.inv[k] > 1 || F.includes(parse(k).it.fam)) && !Object.keys(s.inv).some(q => q.split(':')[0] === k.split(':')[0])); if (!want.length) return null; const k = pick(want), v = worthTo(id, k, true); const their = Object.keys(s.inv).filter(q => { const w = worthTo(id, q, false); return w < v * 1.08 && w > v * .55; }).sort((a, b) => (S.seen[parse(a).it.id] ? 1 : 0) - (S.seen[parse(b).it.id] ? 1 : 0));
  if (their.length) return { give: [k], get: [their[0]], tk: 0, co: 0 }; const t = Math.floor(Math.min(s.t, v * 3.6)); return t > 20 ? { give: [k], get: [], tk: -t, co: 0 } : null;
}
// ---- what rivals do on their own ----
export function npcEvent(id, kind) { // called when a rival finishes using something. returns a line for a speech bubble
  const s = npc(id), c = NPC[id]; if (kind === 'claw' || kind === 'capsule' || kind === 'box') { if (s.c < 20) { s.c += 60; return ['Back to the coin desk.', 'sad']; } s.c -= 15; if (Math.random() < (kind === 'claw' ? .25 + c.skill * .5 : .85)) { const k = roll({ src: kind, lk: 1 + c.skill * .4 }), it = parse(k).it; s.inv[k] = (s.inv[k] || 0) + 1; trim(s); return [it.r >= 4 ? `${RAR[it.r]}! Look at this!` : pick(['Got one!', `A ${it.n}!`, 'Yes!']), it.r >= 4 ? 'wow' : 'happy', k]; } return [pick(['So close!', 'It slipped!', 'One more go.', 'That claw hates me.']), 'sad']; }
  if (kind === 'shop') { if (s.t > 120) { const k = roll({ src: 'prize', max: 4 }), p = parse(k).it.val * 4; if (p < s.t) { s.t -= p; s.inv[k] = (s.inv[k] || 0) + 1; trim(s); return ['Worth every ticket.', 'happy', k]; } } return ['Just looking.', '']; }
  if (kind === 'stall') { const o = pick(CAST).id; if (o !== id) { const a = npc(o), x = pick(Object.keys(a.inv)), y = pick(Object.keys(s.inv)); if (x && y && parse(x).it.r === parse(y).it.r) { a.inv[x]--; if (!a.inv[x]) delete a.inv[x]; s.inv[y]--; if (!s.inv[y]) delete s.inv[y]; a.inv[y] = (a.inv[y] || 0) + 1; s.inv[x] = (s.inv[x] || 0) + 1; return [`Traded with ${NPC[o].name}!`, 'happy', x]; } } return ['No deals today.', '']; }
  const win = Math.random() < c.skill; s.c += win ? 12 : -6; s.t += win ? 30 : 6; if (s.c < 0) s.c = 40; return win ? [pick(['New best!', 'Too easy.', 'Tickets!', 'Did you see that?']), 'happy'] : [pick(['Ugh. Again.', 'The button stuck!', 'Next time.']), 'sad'];
}
function trim(s) { const k = Object.keys(s.inv); if (k.length > 70) { const low = k.sort((a, b) => tradeOf(a) - tradeOf(b))[0]; delete s.inv[low]; } }
export const richest = () => CAST.map(c => { const s = npc(c.id); return { id: c.id, name: c.name, v: Object.entries(s.inv).reduce((a, [k, n]) => a + tradeOf(k) * n, 0), n: Object.keys(s.inv).length }; }).sort((a, b) => b.v - a.v);
