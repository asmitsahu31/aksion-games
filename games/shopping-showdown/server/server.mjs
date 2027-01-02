// Shopping Showdown game server: serves the game and runs authoritative online rooms over WebSocket.
//   npm install && npm start        (PORT defaults to 8787)
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {WebSocketServer} from 'ws';
import {Room,newCode} from '../js/core/room.js';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),PORT=+process.env.PORT||8787;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.bin':'application/octet-stream','.json':'application/json','.txt':'text/plain; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const rooms=new Map();
const srv=http.createServer((q,s)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]);if(u==='/health'){s.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});return s.end(JSON.stringify({ok:true,rooms:rooms.size,players:[...rooms.values()].reduce((a,r)=>a+r.size,0)}))}
  const f=path.normalize(path.join(ROOT,u==='/'?'index.html':u));if(!f.startsWith(ROOT+path.sep)||f.includes(path.sep+'server'+path.sep)||f.includes('node_modules')){s.writeHead(403);return s.end()}fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('Not found')}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});s.end(d)})});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:70000});
wss.on('connection',ws=>{let room=null,id=null;ws.alive=true;ws.on('pong',()=>ws.alive=true);const tell=m=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
  const attach=(r,m)=>{let pend=[];const got=(pid,msg)=>pend.push([pid,msg]);const real=r.raw;r.raw=(pid,msg)=>{const c=r.sock.get(pid);if(c)c(msg);else got(pid,msg)};id=r.join(m);if(!id){r.raw=real;return tell({t:'fail',text:'That room is full.'})}r.sock.set(id,tell);pend.filter(p=>p[0]===id).forEach(p=>tell(p[1]));r.raw=(pid,msg)=>r.sock.get(pid)?.(msg);room=r};
  const make=(m,pub)=>{let code;do code=newCode();while(rooms.has(code));const r=new Room({code,settings:{...(m.settings||{}),isPublic:!!pub},send:()=>{}});r.sock=new Map();rooms.set(code,r);attach(r,{...m,role:'player'})};
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(room)return room.handle(id,m);
    if(m.t==='create')return make(m,m.settings?.isPublic);if(m.t==='join'){const r=rooms.get(String(m.code||'').toUpperCase());return r?attach(r,m):tell({t:'fail',text:'No room has that code.'})}
    if(m.t==='quick'){const r=[...rooms.values()].find(x=>x.m.s.isPublic&&x.m.phase==='lobby'&&x.m.active.length<x.m.s.maxPlayers);return r?attach(r,m):make(m,true)}
    if(m.t==='list')return tell({t:'rooms',rooms:[...rooms.values()].filter(x=>x.m.s.isPublic&&x.size).slice(0,40).map(x=>({code:x.code,phase:x.m.phase,players:x.m.active.length,max:x.m.s.maxPlayers,store:x.m.s.store,mode:x.m.s.mode}))})});
  ws.on('close',()=>{if(room){if(room.sock.get(id)===tell)room.sock.delete(id);room.leave(id);if(!room.size){const r=room;setTimeout(()=>{if(!r.size){r.close();rooms.delete(r.code)}},60000).unref()}}})});
setInterval(()=>wss.clients.forEach(c=>{if(!c.alive)return c.terminate();c.alive=false;c.ping()}),25000).unref();
srv.listen(PORT,()=>console.log(`Shopping Showdown on http://localhost:${PORT}`));
