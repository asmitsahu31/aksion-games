// Original packaging art, drawn on canvas: brand mark, layout style, illustration, size, barcode panel.
import {rng} from '../core/util.js';
import {shade,LABEL_ASPECT} from './shapes.js';
const FONT='"Baloo 2","Mukta","Noto Sans",system-ui,sans-serif';
const lum=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
const ink=c=>lum(c)>.58?'#1d1a22':'#ffffff';
const P=(x,pts,f)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=f;x.fill()};
const E=(x,a,b,r,s,f,t=0)=>{x.beginPath();x.ellipse(a,b,r,s,t,0,6.3);x.fillStyle=f;x.fill()};
const leafS=(x,a,b,r,t,f)=>{x.save();x.translate(a,b);x.rotate(t);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(r*.5,-r*.5,r,0);x.quadraticCurveTo(r*.5,r*.5,0,0);x.fillStyle=f;x.fill();x.restore()};
const star=(x,a,b,r,f,n=5,k=.45)=>P(x,Array.from({length:n*2},(_,i)=>{const t=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;return[a+Math.cos(t)*q,b+Math.sin(t)*q]}),f);
// Illustrations live in a -1..1 box.
const ART={
fruit(x,c,l='#4f9a34'){E(x,0,.12,.72,.7,c);E(x,-.25,-.15,.2,.14,'rgba(255,255,255,.45)',-.5);x.strokeStyle='#5a3a1e';x.lineWidth=.07;x.beginPath();x.moveTo(0,-.5);x.lineTo(.06,-.82);x.stroke();leafS(x,.06,-.72,.5,-.35,l)},
apple:x=>ART.fruit(x,'#d8342b'),tomato:x=>{ART.fruit(x,'#e0372a');star(x,0,-.5,.34,'#3f8a35',5,.3)},mango:x=>{x.save();x.rotate(.5);E(x,0,.05,.62,.82,'#f7a823');E(x,.2,-.2,.34,.5,'#e8622b');E(x,-.1,.1,.5,.66,'#fbbd35');x.restore();leafS(x,0,-.7,.6,-.5,'#3f8a35')},
citrus(x,c,d){E(x,0,0,.8,.8,c);E(x,0,0,.68,.68,'#fff6e0');for(let i=0;i<8;i++){const a=i*.785;P(x,[[Math.cos(a+.06)*.1,Math.sin(a+.06)*.1],[Math.cos(a+.1)*.6,Math.sin(a+.1)*.6],[Math.cos(a+.39)*.64,Math.sin(a+.39)*.64],[Math.cos(a+.68)*.6,Math.sin(a+.68)*.6],[Math.cos(a+.72)*.1,Math.sin(a+.72)*.1]],d)}},orange:x=>ART.citrus(x,'#f28a1e','#fbab3c'),lemon:x=>ART.citrus(x,'#e9d52b','#f7ea6a'),
banana:x=>{x.beginPath();x.moveTo(-.7,-.4);x.quadraticCurveTo(-.3,.7,.75,.35);x.quadraticCurveTo(.1,.35,-.5,-.55);x.fillStyle='#f6cf35';x.fill()},grapes:x=>{for(let r=0;r<4;r++)for(let i=0;i<4-r;i++)E(x,(i-(3-r)/2)*.38,-.3+r*.32,.2,.2,i%2?'#7a3f9a':'#8f52b0');leafS(x,0,-.45,.6,-.6,'#4f9a34')},
berry:x=>{for(const[a,b,c]of[[-.35,.1,'#c9283c'],[.32,.15,'#7a2a5a'],[0,-.25,'#e0453f']]){E(x,a,b,.38,.38,c);E(x,a-.1,b-.12,.09,.07,'rgba(255,255,255,.5)')}leafS(x,0,-.6,.5,-.3,'#4f9a34');leafS(x,0,-.6,.5,-2.8,'#4f9a34')},
onion:x=>{ART.fruit(x,'#a8456a')},olive:x=>{E(x,-.3,.15,.36,.46,'#7a8a35',.3);E(x,.35,.1,.34,.44,'#4a3f45',-.3);leafS(x,0,-.3,.8,-.5,'#5f8a45');leafS(x,0,-.3,.8,-2.6,'#5f8a45')},
leaf:x=>{leafS(x,-.1,.7,1.5,-1.2,'#4f9a34');leafS(x,-.1,.7,1.2,-2.2,'#7fbf4a');x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=.04;x.beginPath();x.moveTo(-.1,.7);x.lineTo(.4,-.6);x.stroke()},
tea:x=>{for(const a of[-.8,-1.57,-2.35])leafS(x,0,.65,1.35,a,a===-1.57?'#8fc04f':'#4f8a34')},
cow:x=>{E(x,0,.1,.6,.62,'#fff');E(x,-.34,-.1,.26,.34,'#2a2a2e',.3);E(x,0,.46,.42,.28,'#f2b8a8');E(x,-.16,.46,.05,.07,'#7a4a40');E(x,.16,.46,.05,.07,'#7a4a40');E(x,-.24,.02,.06,.08,'#111');E(x,.24,.02,.06,.08,'#111');E(x,-.7,-.2,.24,.13,'#2a2a2e',.5);E(x,.7,-.2,.24,.13,'#fff',-.5);P(x,[[-.35,-.45],[-.5,-.85],[-.2,-.52]],'#e6cf9a');P(x,[[.35,-.45],[.5,-.85],[.2,-.52]],'#e6cf9a')},
cheese:x=>{P(x,[[-.85,.1],[.5,-.55],[.85,.1]],'#ffdf70');P(x,[[-.85,.1],[.85,.1],[.85,.6],[-.85,.6]],'#f7b92c');for(const[a,b,r]of[[-.4,.35,.13],[.2,.4,.1],[.55,.25,.12],[.3,-.15,.08]])E(x,a,b,r,r*.85,'#d9921b')},
cocoa:x=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++){x.save();x.translate(-.62+i*.44+j*.12,-.35+j*.44-i*.06);x.rotate(-.12);x.fillStyle='#4a2414';x.fillRect(0,0,.4,.4);x.fillStyle='#6b3a22';x.fillRect(.05,.05,.3,.3);x.fillStyle='#7d492d';x.fillRect(.05,.05,.3,.07);x.restore()}E(x,.55,.5,.2,.14,'#8a5230',.5)},
candy:x=>{for(const[a,b,c,t]of[[-.3,-.2,'#e8447a',.4],[.35,.25,'#3fa5d6',-.4]]){x.save();x.translate(a,b);x.rotate(t);P(x,[[-.3,0],[-.6,-.22],[-.6,.22]],c);P(x,[[.3,0],[.6,-.22],[.6,.22]],c);E(x,0,0,.34,.27,c);E(x,0,0,.14,.27,'rgba(255,255,255,.7)',.3);x.restore()}},
wheat:x=>{x.strokeStyle='#b5842a';x.lineWidth=.05;for(const a of[-.3,0,.3]){x.save();x.translate(0,.8);x.rotate(a);x.beginPath();x.moveTo(0,0);x.lineTo(0,-1.5);x.stroke();for(let i=0;i<5;i++){leafS(x,0,-.75-i*.16,.3,-.6,'#e8b23a');leafS(x,0,-.75-i*.16,.3,-2.54,'#f2c65a')}x.restore()}},
cookie:x=>{E(x,0,0,.75,.75,'#c98a45');E(x,0,-.03,.68,.67,'#dba25c');for(const[a,b]of[[-.3,-.3],[.2,-.35],[.4,.1],[-.05,.1],[-.4,.25],[.15,.45]])E(x,a,b,.1,.085,'#4a2414')},
bread:x=>{x.beginPath();x.moveTo(-.65,.6);x.lineTo(-.65,-.05);x.bezierCurveTo(-1,-.6,-.3,-.75,0,-.68);x.bezierCurveTo(.3,-.75,1,-.6,.65,-.05);x.lineTo(.65,.6);x.fillStyle='#b5722b';x.fill();x.save();x.scale(.85,.85);x.beginPath();x.moveTo(-.65,.6);x.lineTo(-.65,-.05);x.bezierCurveTo(-1,-.6,-.3,-.75,0,-.68);x.bezierCurveTo(.3,-.75,1,-.6,.65,-.05);x.lineTo(.65,.6);x.fillStyle='#f6ddae';x.fill();x.restore()},
chip:x=>{for(const[a,b,t]of[[-.35,-.15,.3],[.35,-.05,-.5],[0,.35,.1]]){E(x,a,b,.46,.34,'#e8a92f',t);E(x,a,b-.02,.38,.26,'#f9d45e',t);E(x,a-.1,b,.04,.03,'#c0562b');E(x,a+.12,b-.06,.03,.03,'#5a8a35')}},
nacho:x=>{P(x,[[-.8,.3],[0,-.7],[.3,.4]],'#f2a92f');P(x,[[-.1,.5],[.45,-.45],[.85,.5]],'#f7c34c');for(const[a,b]of[[-.3,0],[.4,.2],[0,.1]])E(x,a,b,.05,.05,'#c0372b')},
fries:x=>{for(let i=0;i<7;i++){x.fillStyle=i%2?'#f7cf52':'#f2bd35';x.save();x.translate(-.5+i*.16,-.1);x.rotate((i-3)*.07);x.fillRect(0,-.65+(i*3%4)*.08,.13,1);x.restore()}P(x,[[-.65,-.05],[.65,-.05],[.48,.8],[-.48,.8]],'#d1262b');E(x,0,.36,.2,.2,'#fff')},
noodle:x=>{x.strokeStyle='#f5cf62';x.lineWidth=.09;for(let i=0;i<5;i++){x.beginPath();x.moveTo(-.7,-.15+i*.06);x.bezierCurveTo(-.3,-.7+i*.1,.2,.3-i*.1,.7,-.25+i*.07);x.stroke()}x.beginPath();x.arc(0,.05,.8,0,Math.PI);x.fillStyle='#c0272d';x.fill();x.fillStyle='#fff';x.fillRect(-.8,.03,1.6,.08);x.strokeStyle='#7a4a2b';x.lineWidth=.06;x.beginPath();x.moveTo(.1,0);x.lineTo(.75,-.85);x.moveTo(.25,0);x.lineTo(.9,-.75);x.stroke()},
popcorn:x=>{for(const[a,b,r]of[[-.4,0,.3],[0,-.3,.36],[.42,0,.3],[0,.25,.34]]){E(x,a,b,r,r,'#fff3d0');E(x,a+.08,b+.1,r*.5,r*.4,'#f2c855');E(x,a-.1,b-.1,r*.4,r*.35,'#fffdf2')}},
nut:x=>{for(const[a,b,t]of[[-.35,-.2,.5],[.35,-.1,-.5],[0,.4,1.6]]){E(x,a,b,.44,.24,'#b5762f',t);E(x,a,b,.34,.15,'#d9a05a',t)}},
fizz:x=>{for(const[a,b,r]of[[-.4,.4,.28],[.3,.5,.2],[0,0,.34],[.5,-.1,.18],[-.45,-.25,.15],[.2,-.6,.16],[-.1,-.55,.1]]){E(x,a,b,r,r,'#3fa5d6');E(x,a+r*.1,b+r*.1,r*.78,r*.78,'#9adcf7');E(x,a-r*.3,b-r*.35,r*.25,r*.18,'#fff',-.6)}},
bolt:x=>{P(x,[[.15,-.95],[-.55,.12],[-.05,.12],[-.2,.95],[.55,-.2],[.05,-.2]],'#ffd21f');P(x,[[.15,-.95],[-.55,.12],[-.3,.12]],'rgba(255,255,255,.35)')},
drop:x=>{x.beginPath();x.moveTo(0,-.9);x.bezierCurveTo(.9,.1,.6,.85,0,.85);x.bezierCurveTo(-.6,.85,-.9,.1,0,-.9);x.fillStyle='#3fa5e0';x.fill();E(x,-.22,.3,.1,.24,'rgba(255,255,255,.7)',.3)},
bubble:x=>{for(const[a,b,r,c]of[[-.25,.1,.55,'#7fd0f2'],[.45,-.3,.32,'#b8e6fa'],[.4,.45,.24,'#5ab8e6'],[-.5,-.6,.2,'#d6f2fd']]){E(x,a,b,r,r,c);E(x,a-r*.3,b-r*.35,r*.25,r*.16,'#fff',-.6)}},
flower:x=>{for(let i=0;i<6;i++){const a=i*1.047;E(x,Math.cos(a)*.42,Math.sin(a)*.42,.36,.22,i%2?'#f2a0c0':'#f7bcd2',a)}E(x,0,0,.22,.22,'#f7c62f')},
bee:x=>{E(x,-.2,-.35,.26,.4,'rgba(255,255,255,.85)',-.4);E(x,.2,-.35,.26,.4,'rgba(255,255,255,.85)',.4);E(x,0,.15,.62,.42,'#f6bd27');x.fillStyle='#2a1f18';for(const a of[-.25,.05,.33])x.fillRect(a,-.22,.13,.74);E(x,-.55,.1,.2,.22,'#2a1f18')},
chilli:x=>{x.beginPath();x.moveTo(-.5,-.55);x.bezierCurveTo(-.3,.6,.4,.7,.85,.4);x.bezierCurveTo(.4,.4,.1,0,-.1,-.6);x.fillStyle='#d8261f';x.fill();x.strokeStyle='#3f8a35';x.lineWidth=.14;x.beginPath();x.moveTo(-.32,-.55);x.lineTo(-.45,-.9);x.stroke()},
coffee:x=>{for(const[a,b,t]of[[-.32,0,.5],[.35,.1,-.4]]){E(x,a,b,.34,.52,'#6b3a20',t);x.save();x.translate(a,b);x.rotate(t);x.strokeStyle='#2f170c';x.lineWidth=.07;x.beginPath();x.moveTo(0,-.48);x.bezierCurveTo(.2,-.1,-.2,.1,0,.48);x.stroke();x.restore()}},
cake:x=>{P(x,[[-.8,.5],[.8,.5],[.8,-.05],[-.8,-.05]],'#f2d6a0');x.fillStyle='#c9304a';x.fillRect(-.8,.16,1.6,.12);x.beginPath();x.moveTo(-.85,-.05);for(let i=0;i<5;i++)x.quadraticCurveTo(-.68+i*.34,.22,-.51+i*.34,-.05);x.lineTo(.85,-.3);x.lineTo(-.85,-.3);x.fillStyle='#fff';x.fill();E(x,0,-.46,.17,.17,'#d8261f')},
scoop:x=>{P(x,[[-.42,.1],[.42,.1],[0,.95]],'#d9a050');E(x,-.24,-.05,.38,.36,'#f7a8be');E(x,.26,-.05,.38,.36,'#fff3d6');E(x,0,-.45,.38,.36,'#8a5230')},
fish:x=>{E(x,-.1,0,.65,.36,'#5ab0d8');P(x,[[.4,0],[.9,-.4],[.9,.4]],'#3f8fc0');E(x,-.45,-.08,.07,.07,'#111')},
pizza:x=>{E(x,0,0,.85,.85,'#d99a45');E(x,0,0,.74,.74,'#f7cf5a');for(const[a,b]of[[-.3,-.3],[.3,-.25],[0,.1],[-.35,.35],[.38,.35]])E(x,a,b,.16,.16,'#c9322b');for(const[a,b]of[[0,-.5],[.1,.5],[-.55,0],[.6,.02]])E(x,a,b,.09,.05,'#4f8a34',a)},
dumpling:x=>{for(const[a,b]of[[-.35,.1],[.35,.1],[0,-.3]]){E(x,a,b,.36,.3,'#fdf3df');x.strokeStyle='#d9bd90';x.lineWidth=.035;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(a,b-.28);x.lineTo(a+i*.13,b+.05);x.stroke()}}},
tooth:x=>{x.beginPath();x.moveTo(-.55,-.5);x.bezierCurveTo(-.3,-.8,-.1,-.5,0,-.5);x.bezierCurveTo(.1,-.5,.3,-.8,.55,-.5);x.bezierCurveTo(.75,0,.45,.8,.3,.8);x.bezierCurveTo(.15,.8,.15,.25,0,.25);x.bezierCurveTo(-.15,.25,-.15,.8,-.3,.8);x.bezierCurveTo(-.45,.8,-.75,0,-.55,-.5);x.fillStyle='#fff';x.fill();x.strokeStyle='#9cd0e6';x.lineWidth=.05;x.stroke();star(x,.5,-.55,.22,'#ffe14a',4,.3)},
sun:x=>{star(x,0,0,.95,'#ffc21f',12,.68);E(x,0,0,.5,.5,'#ffdf5a')},note:x=>{E(x,-.35,.5,.25,.19,'#e8447a',-.3);E(x,.4,.35,.25,.19,'#e8447a',-.3);x.strokeStyle='#e8447a';x.lineWidth=.1;x.beginPath();x.moveTo(-.14,.45);x.lineTo(-.14,-.55);x.lineTo(.61,-.7);x.lineTo(.61,.3);x.stroke()},
heart:x=>{x.beginPath();x.moveTo(0,.75);x.bezierCurveTo(-1.2,-.1,-.5,-.95,0,-.35);x.bezierCurveTo(.5,-.95,1.2,-.1,0,.75);x.fillStyle='#e8385a';x.fill();E(x,-.38,-.3,.14,.1,'rgba(255,255,255,.6)',-.6)},
paw:x=>{E(x,0,.3,.42,.36,'#7a4a2b');for(const[a,b]of[[-.5,-.1],[-.19,-.45],[.19,-.45],[.5,-.1]])E(x,a,b,.17,.22,'#7a4a2b',a*.6)},
pencil:x=>{x.save();x.rotate(.7);x.fillStyle='#f7b82b';x.fillRect(-.16,-.7,.32,1.05);x.fillStyle='#e8788a';x.fillRect(-.16,-.9,.32,.2);P(x,[[-.16,.35],[.16,.35],[0,.8]],'#f2d9a8');P(x,[[-.06,.63],[.06,.63],[0,.8]],'#26262b');x.restore()},
gamepad:x=>{x.beginPath();x.roundRect(-.8,-.4,1.6,.8,.38);x.fillStyle='#5b2bbf';x.fill();x.fillStyle='#fff';x.fillRect(-.58,-.06,.36,.12);x.fillRect(-.46,-.18,.12,.36);E(x,.34,.08,.1,.1,'#e0322b');E(x,.56,-.1,.1,.1,'#2f78d0')},
flowerS:x=>ART.flower(x),star:x=>{star(x,0,0,.85,'#ffcf2b');star(x,0,0,.5,'#fff0a8')}};
function fit(x,t,max,size,w=800){let s=size;x.font=`${w} ${s}px ${FONT}`;const m=x.measureText(t).width;if(m>max){s=s*max/m;x.font=`${w} ${s}px ${FONT}`}return s}
function lines(x,t,max,size){x.font=`800 ${size}px ${FONT}`;const w=t.split(' ');const L=[];let c='';for(const k of w){if(c&&x.measureText(c+' '+k).width>max){L.push(c);c=k}else c=c?c+' '+k:k}L.push(c);return L}
const WRAP=new Set(['petbottle','soda','glassbottle','oilbottle','can','slimcan','tub','jar','tin','bucket','aerosol','flask','pillbottle','candle','cooker','bowl']);
const SCREENS={phone:1,laptop:1,tv:1,watch:2};
function screen(x,p,W,H,r){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,shade(p.c1,.25));g.addColorStop(.5,['#e8557f','#3fa5d6','#f2a51f','#7a5ab8'][p.seed%4]);g.addColorStop(1,'#1a1a2e');x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<4;i++)E(x,r()*W,H*(.55+r()*.4),W*.4,H*.16,`rgba(255,255,255,${.05+i*.02})`,r());x.fillStyle='#fff';x.textAlign='center';const s=Math.min(W,H);x.font=`700 ${s*.3}px ${FONT}`;x.fillText('10:09',W/2,H*(p.arch==='watch'?.5:.3));if(p.arch!=='watch'){x.font=`600 ${s*.1}px ${FONT}`;x.fillText(p.brand,W/2,H*.3+s*.14);const n=p.arch==='phone'?4:8,k=W/(n+1.5);for(let i=0;i<n;i++){x.fillStyle=['#f2c11f','#e8447a','#3fa557','#2f78d0','#fff','#f08a1d','#8a5ac0','#26c0b0'][i];x.beginPath();x.roundRect(k*(.95+i),H*.84,k*.7,k*.7,k*.18);x.fill()}}else{x.strokeStyle='#ff5a7a';x.lineWidth=5;x.beginPath();x.arc(W/2,H*.74,W*.14,-1.5,2.6);x.stroke()}}
// Draw the front panel into a W x 100 logical box.
function front(x,p,W,o){const H=100,r=rng(p.seed);if(SCREENS[p.arch])return screen(x,p,W,H,r);const a=p.c1,b=p.c2,st=p.style;const wide=W/H>1.5;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,shade(a,.1));g.addColorStop(1,shade(a,-.14));x.fillStyle=g;x.fillRect(0,0,W,H);
  if(st===0){P(x,[[0,62],[W,44],[W,H],[0,H]],shade(a,-.3));P(x,[[0,60],[W,42],[W,46],[0,65]],b)}
  else if(st===1){x.fillStyle=shade(b,lum(b)>.5?-.02:.1);x.beginPath();x.ellipse(W*.5,H*1.04,W*.78,H*.5,0,0,6.3);x.fill()}
  else if(st===2){x.globalAlpha=.16;x.fillStyle=ink(a);for(let i=-4;i<14;i++){x.save();x.translate(i*W*.12,0);x.transform(1,0,-.5,1,0,0);x.fillRect(0,0,W*.05,H);x.restore()}x.globalAlpha=1}
  else if(st===3){x.fillStyle=b;x.fillRect(0,H*.36,W,H*.34)}
  else if(st===4){x.globalAlpha=.14;for(let i=0;i<14;i++){x.save();x.translate(r()*W,r()*H);x.scale(8,8);x.rotate(r()*6);(ART[p.art]||ART.star)(x);x.restore()}x.globalAlpha=1;x.strokeStyle=b;x.lineWidth=1.6;x.strokeRect(3.5,3.5,W-7,H-7)}
  else if(st===5){x.fillStyle=b;x.beginPath();x.moveTo(0,H*.4);x.bezierCurveTo(W*.3,H*.2,W*.6,H*.62,W,H*.38);x.lineTo(W,0);x.lineTo(0,0);x.fill()}
  else if(st===6){x.fillStyle=shade(a,.82);x.beginPath();x.roundRect(W*.06,H*.24,W*.88,H*.7,6);x.fill()}
  else if(st===7){x.globalAlpha=.2;star(x,W*.5,H*.62,Math.max(W,H),b,18,.25);x.globalAlpha=1}
  else{x.fillStyle=b;x.fillRect(0,0,W*.16,H)}
  const at=(y)=>{if(st===0)return y<55?a:shade(a,-.3);if(st===1)return y>62?b:a;if(st===3)return y>36&&y<70?b:a;if(st===5)return y<33?b:a;if(st===6)return y>26?shade(a,.82):a;return a};
  // illustration
  const S=wide?Math.min(H*.34,W*.13):Math.min(W*.34,H*.21),ix=wide?W*(WRAP.has(p.arch)?.73:.8):W*.5,iy=wide?H*.52:H*.69;x.save();x.translate(ix,iy);if(st===2||st===0||st===7){E(x,0,0,S*1.18,S*1.18,shade(b,lum(b)<.3?.75:.1))}else if(st===8||st===4){E(x,0,0,S*1.16,S*1.16,'rgba(255,255,255,.9)')}x.scale(S,S);(ART[p.art]||ART.star)(x);x.restore();
  // brand plate
  x.textAlign='center';x.textBaseline='middle';const wr=WRAP.has(p.arch),cx=wide?W*(wr?.42:.38):W*(st===8?.56:.5),mw=wide?W*(wr?.4:.56):W*(wr?.66:st===8?.74:.86);
  if(!o.noBrand){const by=wide?H*.17:H*.085;const bs=fit(x,p.brand,mw*.8,wide?H*.17:Math.min(8.5,W*.13),800);const bw=x.measureText(p.brand).width;const plate=st%2?ink(at(by)):b;const pc=plate===a?ink(a):plate;x.fillStyle=pc;x.beginPath();x.roundRect(cx-bw/2-bs*.45,by-bs*.68,bw+bs*.9,bs*1.36,st%3===0?bs*.7:bs*.2);x.fill();x.fillStyle=ink(pc);if(lum(pc)>.5)x.fillStyle=lum(a)<.5?a:'#1d1a22';x.fillText(p.brand,cx,by+bs*.06)}
  else{x.fillStyle='rgba(20,20,25,.85)';x.fillRect(cx-mw*.35,H*.05,mw*.7,H*.12)}
  // product name
  if(!o.noName){const t=p.name.replace(p.variant==='Original'?'Original ':'','');let s=wide?H*.27:Math.min(13,W*.2);let L=lines(x,t,mw,s);let k=0;while((L.length>(wide?2:3)||L.some(l=>x.measureText(l).width>mw))&&k++<12){s*=.9;L=lines(x,t,mw,s)}const y0=wide?H*.53:H*(L.length>2?.335:.325);const lh=s*.96;L.forEach((l,i)=>{const y=y0+(i-(L.length-1)/2)*lh+(wide?0:lh*.15);const c=ink(at(y));x.font=`800 ${s}px ${FONT}`;if(c==='#ffffff'){x.lineWidth=s*.16;x.strokeStyle='rgba(0,0,0,.28)';x.lineJoin='round';x.strokeText(l,cx,y)}x.fillStyle=c;x.fillText(l,cx,y)})}
  // size + badge
  if(!o.noSize){const sy=wide?H*.86:H*.945,ss=wide?H*.13:Math.min(7.5,W*.1);x.font=`700 ${ss}px ${FONT}`;x.fillStyle=ink(at(sy));x.textAlign=wide?'center':'left';x.fillText(p.size,wide?cx:W*(st===8?.2:.07),sy)}
  if(p.cat!=='electronics'&&p.cat!=='books'&&!wide&&['dairy','biscuits','snacks','staples','frozen','chocolates','juices'].includes(p.cat)){const q=Math.min(5.5,W*.08),vx=W*.93-q,vy=H*.945-q/2;const nv=p.art==='fish';x.fillStyle='#fff';x.fillRect(vx-1,vy-1,q+2,q+2);x.strokeStyle=nv?'#a8322b':'#1f8a3a';x.lineWidth=.8;x.strokeRect(vx,vy,q,q);E(x,vx+q/2,vy+q/2,q*.28,q*.28,nv?'#a8322b':'#1f8a3a')}
  if(p.seed%4===0&&!wide){const t=['NEW','+20%','TOP','PLUS'][p.seed>>3&3];x.save();x.translate(W*.83,H*.46);x.rotate(.2);star(x,0,0,Math.min(10,W*.15),'#ffdf2b',11,.8);x.fillStyle='#b3151f';x.textAlign='center';x.font=`800 ${Math.min(5,W*.075)}px ${FONT}`;x.fillText(t,0,.3);x.restore()}}
function side(x,p,W,H){x.fillStyle=shade(p.c1,-.08);x.fillRect(0,0,W,H);const c=ink(p.c1);x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';fit(x,p.brand,W*.84,W*.2);x.fillText(p.brand,W/2,H*.09);x.globalAlpha=.55;const r=rng(p.seed+7);for(let i=0;i<9;i++)x.fillRect(W*.1,H*(.18+i*.042),W*(.5+r()*.3),H*.012);x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(W*.1,H*.64,W*.8,H*.24);x.fillStyle='#111';let q=W*.15;while(q<W*.83){const w=W*(.01+r()*.025);x.fillRect(q,H*.66,w,H*.17);q+=w+W*(.012+r()*.02)}x.font=`600 ${H*.035}px ${FONT}`;x.fillText(String(8900000000000+p.id*7919).slice(0,13),W/2,H*.857)}
// Print one product into a square cell: 70% front, 30% side panel.
export function paintCell(x,p,X,Y,S,o={}){const asp=LABEL_ASPECT[p.arch]||.7;x.save();x.beginPath();x.rect(X,Y,S,S);x.clip();x.save();x.translate(X,Y);x.scale(S*.7/(asp*100),S/100);x.beginPath();x.rect(0,0,asp*100+.5,100);x.clip();front(x,p,asp*100,o);x.restore();x.save();x.translate(X+S*.7,Y);x.scale(S*.3/50,S/100);side(x,p,50,100);x.restore();x.restore()}
export {ART};
