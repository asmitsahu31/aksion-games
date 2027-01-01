// One online room. The same class runs on the Node server and in the host's browser (peer-to-peer play).
// Clients only send intentions; every rule is checked here.
import {Match} from './match.js';
import {uid} from './util.js';
export const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode=(n=5)=>Array.from({length:n},()=>CODE[Math.floor(Math.random()*CODE.length)]).join('');
const cleanLook=l=>{if(!l||typeof l!=='object')return null;const o={};for(const k of['base','top','bottom','shoes','hair','skin','height','build','hat','hatC','glasses','bag','bagC','watch','phones','cartoon','face'])if(['string','number','boolean'].includes(typeof l[k]))o[k]=typeof l[k]==='string'?l[k].slice(0,40):l[k];return o};
export class Room{
  constructor({code,settings={},send}){this.code=code;this.raw=send;this.tokens=new Map();this.rate=new Map();this.host=null;this.pos=new Map();this.m=new Match({settings,send:(pid,msg)=>{if(pid)this.raw(pid,msg);else for(const p of this.m.players)if(p.online)this.raw(p.id,msg)}});this.born=Date.now()}
  get size(){return this.m.players.filter(p=>p.online).length}
  join({name,look,role,token}){if(token&&this.tokens.has(token)){const id=this.tokens.get(token);if(this.m.back(id)){this.raw(id,{t:'welcome',id,code:this.code,host:this.host,token});this.raw(id,this.m.snapshot(id));return id}}
    if(this.size>=24)return null;const id=uid(),tk=uid()+uid();this.tokens.set(tk,id);this.host??=id;const p=this.m.add({id,name,look:cleanLook(look),role:role==='spectator'?'spectator':'player'});this.raw(id,{t:'welcome',id,code:this.code,host:this.host,token:tk,role:p.role});this.raw(id,this.m.snapshot(id));this.sys(`${p.name} joined${p.role==='spectator'?' as a spectator':''}.`);return id}
  sys(text){this.m.out(null,{t:'sys',text})}
  leave(id){const p=this.m.get(id);if(!p)return;this.m.drop(id);this.pos.delete(id);this.m.out(null,{t:'gone',id});this.sys(`${p.name} left.`);if(this.host===id){const n=this.m.players.find(x=>x.online&&x.id!==id);this.host=n?.id||null;if(n){this.m.out(null,{t:'host',id:n.id});this.sys(`${n.name} is now the host.`)}}}
  handle(id,msg){const p=this.m.get(id);if(!p||!msg||typeof msg.t!=='string')return;const now=Date.now(),r=this.rate.get(id)||{n:0,t:now};if(now-r.t>1000){r.n=0;r.t=now}if(++r.n>40)return;this.rate.set(id,r);const host=id===this.host;const err=e=>{if(e)this.raw(id,{t:'error',text:e})};
    switch(msg.t){case'ready':this.m.ready(id,msg.v!==false);break;case'team':this.m.team(id,msg.v);break;
      case'settings':host?this.m.setSettings(msg.s||{}):err('Only the host can change the match.');break;
      case'start':if(!host)return err('Only the host can start.');{const wait=this.m.active.filter(x=>x.id!==id&&x.online&&!x.ready);if(wait.length&&!msg.force)return err('Waiting for: '+wait.map(x=>x.name).join(', '));err(this.m.start())}break;
      case'again':if(host)this.m.again();break;case'done':this.m.finishMemory(id);break;
      case'guess':err(this.m.guess(id,msg.v));break;case'power':err(this.m.power(id,String(msg.k)));break;
      case'pos':if([msg.x,msg.z,msg.h].every(Number.isFinite)){for(const q of this.m.players)if(q.id!==id&&q.online)this.raw(q.id,{t:'pos',id,x:+msg.x.toFixed(2),z:+msg.z.toFixed(2),h:+msg.h.toFixed(2)})}break;
      case'chat':{const k=String(msg.k||'').slice(0,40);if(QUICK.includes(k))this.m.out(null,{t:'chat',id,name:p.name,k})}break;case'sync':this.raw(id,this.m.snapshot(id));break}}
  close(){this.m.clear()}}
// Only set phrases can be sent, so public rooms need no moderation.
export const QUICK=['Hello!','Good luck','Nice guess','So close','What a price!','Ready when you are','One more?','Good game'];
