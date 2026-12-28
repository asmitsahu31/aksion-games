// Two versions of the 2D game live side by side: Version 1 (the first one, in v1/) and Version 2 (js/). Only one of them listens and draws at a time.
export const APP = { on: 'v2', api: {}, busy: false };
/** Wrap a listener so that it only hears things while its own version is on. */
export const mine = (who, f) => e => { if (APP.on === who) return f(e); };
export const register = (who, api) => { APP.api[who] = api; };
const LOAD = { v1: () => import('../v1/main.js').then(m => m.ready) };
/** Change to a version. to: where to go there (nothing = its title). */
export async function openVersion(who, to) {
  if (APP.busy) return false; APP.busy = true;
  try { if (!APP.api[who]) await LOAD[who](); const from = APP.api[APP.on]; if (from?.touch) APP.touch = from.touch(); if (APP.on !== who) from?.leave(); const turn = from?.turn?.() ?? ''; APP.on = who; APP.api.v2?.remember?.(who); APP.api[who].enter(to, turn); return true; } catch (e) { console.error(e); return false; } finally { APP.busy = false; }
}
