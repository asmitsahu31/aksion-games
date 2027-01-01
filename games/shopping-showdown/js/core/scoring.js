// Scoring table from the design brief, plus bonuses. Pure functions: used by the server too.
export function basePoints(diff){return diff===0?100:diff<=25?90:diff<=50?80:diff<=100?65:diff<=200?45:diff<=500?25:5}
// One answer on its own (solo play). ms = time taken, limit = time allowed.
export function scoreSolo({diff,tol=0,strict=false,ms=9e9,limit=20000,streak=0}){
  const within=diff<=tol;let base=basePoints(diff);if(strict&&!within)base=0;
  const fast=within||diff<=50?Math.round(Math.max(0,1-ms/limit)*20):0;const exact=diff===0?25:0;const str=streak>=2?Math.min(50,streak*5):0;
  return{base,fast,exact,streak:str,total:base+fast+exact+str,within}}
// A whole round. guesses: {pid:{v,ms}}; returns per-player breakdown and the winner(s).
export function scoreRound({price,guesses,tol=0,strict=false,limit=20000,streaks={},doubles={}}){
  const rows=[];for(const pid in guesses){const g=guesses[pid];if(g==null||g.v==null){rows.push({pid,v:null,diff:null,base:0,fast:0,exact:0,streak:0,win:0,total:0});continue}
    const diff=Math.abs(g.v-price);rows.push({pid,v:g.v,ms:g.ms,diff,...scoreSolo({diff,tol,strict,ms:g.ms,limit,streak:streaks[pid]||0}),win:0})}
  const v=rows.filter(r=>r.v!=null);const best=v.length?Math.min(...v.map(r=>r.diff)):null;
  const top=v.filter(r=>r.diff===best);const inside=best!=null&&best<=tol;
  const winners=(strict&&!inside)?[]:top.map(r=>r.pid);
  for(const r of rows){if(winners.includes(r.pid)){r.win=inside?30:12;if(winners.length>1)r.win=Math.round(r.win/2)}else if(r.v!=null&&rows.length>1)r.base=Math.round(r.base*.6);
    r.total=(r.base||0)+(r.fast||0)+(r.exact||0)+(r.streak||0)+r.win;if(doubles[r.pid])r.total*=2;r.double=!!doubles[r.pid]}
  return{rows,winners,tie:winners.length>1,inside,best}}
export const RANKS=['Beginner Shopper','Smart Shopper','Price Detective','Shopping Expert','Memory Master','Retail Champion','Price Genius','Shopping Legend','Ultimate Shopper','Price Master'];
export const RANK_XP=[0,400,1100,2200,4000,6500,10000,15000,22000,32000];
export const rankOf=xp=>{let r=0;while(r<9&&xp>=RANK_XP[r+1])r++;return r};
