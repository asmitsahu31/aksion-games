// The four friends take turns. Nobody follows anybody: one plays, the others rest at the camp and get their hearts and energy back.
import { G, clamp } from '../core/base.js'; import { CHARS } from '../data/characters.js';
export const FRIENDS = ['aman', 'ishu', 'kukku', 'guguli'];
/** What each of them is good at, in a few words. */
export const GOOD = { aman: 'All-rounder, sees buried treasure from far away', ishu: 'Strong arm: throws stones fast, even without a slingshot', kukku: 'Fastest runner, and coins fly over from further away', guguli: 'Calm: stands still for a moment and heals, jumps high' };
/** Said when somebody takes over. */
export const TURN = { aman: ['I am back. Fresh as a mango.', 'My turn again!'], ishu: ['My turn! I am full of snacks.', 'Stand back. I have stones.'], kukku: ['Finally! Let us go, let us go!', 'Try to keep up!'], guguli: ['All right, all right. I was only napping.', 'Fine. But I am walking slowly.'] };
/** The hero picked for this mission comes first, then the others. */
export const makeTeam = (hero, hp, en) => { const ids = [hero, ...FRIENDS.filter(f => f !== hero)]; return Object.fromEntries(ids.map(id => [id, { id, hp, en }])); };
/** Resting: full energy in about five seconds, half a heart every eight. */
export const rest = (team, on, max, maxEn, dt) => { for (const k in team) if (k !== on) { const m = team[k]; m.en = Math.min(maxEn, m.en + maxEn * dt / 5); m.hp = Math.min(max, m.hp + dt / 8); } };
export const tired = (hp, en, maxEn) => hp <= 3 || en < maxEn * .14;
/** Who has the most hearts left, for the quick button. */
export const fittest = (team, on) => Object.values(team).filter(m => m.id !== on).sort((a, b) => Math.floor(b.hp) - Math.floor(a.hp))[0];
