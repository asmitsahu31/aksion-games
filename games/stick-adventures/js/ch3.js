/* Chapter 3: The Dangerous Pursuit
   Seth Tijori tells the police his diamond was stolen and sends his Gold Chain Gang after Bunty and Golu.
   Inspector Khadoos, the drone squad and a dozen bikers chase them across the whole city. */
(function(){
'use strict';
const AK=window.AK;
const {man,prop,rm,walkTo,arc,jitter,spin,shake,flash,freeze,camTo,burst,smoke,word,notes,impact,flop,land,say,sfx,wait,tw,anim,E,D,ICON,BG,HOLDY,KIND,rr,ci,el,pl,ln,tx,star,sky,fill,cloud,at,PI,W,H,INK}=AK;
const A=AK.A,F=AK.F;
const c=()=>AK.ctx();

Object.assign(AK.VO,{
  insp:{n:'Inspector Khadoos',c:'#e9c46a',p:.6,r:.95},
  gang:{n:'Gold Chain Gang',c:'#ffd23f',p:.5,r:1.05},
  bhaiya:{n:'Rickshaw bhaiya',c:'#7bd88f',p:.9,r:1.1},
  shop:{n:'Shopkeeper',c:'#ffb3d1',p:1.2,r:1}
});
AK.addAch([
  {id:'c3_done',t:'Unstoppable',d:'Finish Chapter 3.'},
  {id:'c3_ends',t:'All Roads',d:'Find all 3 endings of Chapter 3.'},
  {id:'c3_fails',t:'Crash Test Dummy',d:'Find every fail in Chapter 3.'},
  {id:'c3_drone',t:'Say Cheese',d:'Tap the police drone.',secret:1},
  {id:'c3_clothes',t:'Laundry Day',d:'Tap the clothes on the line.',secret:1},
  {id:'c3_ghat',t:'Diya Lighter',d:'Tap a floating diya at the river.',secret:1}
]);

/* ---------------- looks ---------------- */
function cap(col,brim){const x=c();x.beginPath();x.arc(0,-3,12.5,PI,PI*2);x.closePath();AK.paint(col,INK,2);rr(2,-6,15,4,2,brim,INK,1.5)}
Object.assign(KIND,{
  insp:{torso(a,g){pl([g.sh[0]-7,g.sh[1]-1,g.sh[0]+8,g.sh[1]-1,10,g.hy+6,-9,g.hy+6],'#c2a35a',INK,2);ln([g.sh[0]-6,g.hy-4,g.sh[0]+8,g.hy-4],'#6d4c41',3)},head(a){cap('#c2a35a','#6d4c41');at(7,4,.6,()=>D.stache())}},
  cop:{torso(a,g){pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,8,g.hy+3,-7,g.hy+3],'#c2a35a',INK,2)},head(a){cap('#c2a35a','#6d4c41')}},
  gang:{torso(a,g){pl([g.sh[0]-7,g.sh[1]-1,g.sh[0]+8,g.sh[1]-1,9,g.hy+4,-8,g.hy+4],'#222',INK,2);const x=c();x.beginPath();x.arc(g.sh[0]+1,g.sh[1]+3,7,.2,PI-.2);x.strokeStyle='#ffd23f';x.lineWidth=2.5;x.stroke()},head(a){rr(0,-6,14,5,2,INK);ln([-9,-10,-2,-14,4,-12],INK,3)}}
});

/* ---------------- props ---------------- */
Object.assign(D,{
  jeep(o){rr(-50,-46,96,34,5,'#e9e9e9',INK,3);rr(-34,-64,54,20,4,'#e9e9e9',INK,2.5);rr(-28,-60,20,14,2,'#bde4ff',INK,1.5);rr(-4,-60,20,14,2,'#bde4ff',INK,1.5);
    const on=Math.floor(AK.now/200)%2;rr(-12,-72,10,8,2,on?'#ff2d55':'#7a1c2c',INK,1.5);rr(0,-72,10,8,2,on?'#3a46ff':'#1c2a7a',INK,1.5);tx('POLICE',-2,-26,12,'#1d3557');ci(-30,-10,10,'#222');ci(28,-10,10,'#222')},
  bike(o){ci(-22,-10,11,'#222');ci(24,-10,11,'#222');pl([-22,-12,-6,-30,16,-30,24,-12],'#e63946',INK,2.5);rr(-14,-36,22,7,3,'#222',INK,1.5);ln([16,-30,22,-44,28,-44],INK,3);if(o.go)for(let i=0;i<3;i++)ln([-36-i*8,-16+i*5,-48-i*8,-16+i*5],'rgba(255,255,255,.8)',2)},
  barricade(){rr(-40,-34,80,14,2,'#fff',INK,2.5);for(let i=0;i<4;i++)pl([-36+i*20,-34,-26+i*20,-34,-30+i*20,-20,-40+i*20,-20],'#e63946');ln([-32,-20,-32,0],INK,3);ln([32,-20,32,0],INK,3)},
  gali(){rr(-8,-22,16,44,2,'#c68b4f',INK,2.5);rr(-22,-22,10,44,1,'#e76f51',INK,2);rr(12,-22,10,44,1,'#2a9d8f',INK,2);ln([0,-14,0,14],'#fff',2);pl([-4,10,0,16,4,10],'#fff')},
  flyover(){pl([-26,18,-10,-6,10,-6,26,18],'#9aa5b1',INK,2.5);rr(-26,-12,52,6,2,'#6c757d',INK,2);ln([-16,6,-16,18],INK,2);ln([16,6,16,18],INK,2)},
  smash(){rr(-12,-14,24,26,5,'#fff',INK,2.5);ln([-4,-14,-4,-6],INK,1.5);ln([4,-14,4,-6],INK,1.5);for(let i=0;i<5;i++){const a=i*1.25;ln([Math.cos(a)*18,Math.sin(a)*18,Math.cos(a)*26,Math.sin(a)*26],'#ff3b5c',2.5)}},
  whiteFlag(){ln([-10,22,-10,-22],INK,3);pl([-10,-22,16,-16,-10,-6],'#fff',INK,2)},
  ladder(){ln([-10,22,-10,-22],'#8a5a2b',4);ln([10,22,10,-22],'#8a5a2b',4);for(let i=0;i<5;i++)ln([-10,-16+i*9,10,-16+i*9],'#8a5a2b',3)},
  ghee(){rr(-12,-10,24,24,4,'#ffd23f',INK,2.5);rr(-10,-16,20,7,2,'#e63946',INK,2);tx('GHEE',0,4,9,'#7a5a00')},
  gap(){rr(-26,4,18,18,0,'#6c757d',INK,2);rr(8,4,18,18,0,'#6c757d',INK,2);const x=c();x.beginPath();x.moveTo(-16,0);x.quadraticCurveTo(0,-30,16,0);x.setLineDash([4,3]);x.strokeStyle=INK;x.lineWidth=2.5;x.stroke();x.setLineDash([])},
  zipline(){ln([-24,-16,24,10],INK,2.5);[[-12,-10,'#e63946'],[0,-3,'#3a86ff'],[12,4,'#ffd23f']].forEach(([x,y,col])=>rr(x-4,y,8,12,2,col,INK,1.5))},
  tank(){rr(-18,-20,36,36,4,'#222',INK,2.5);el(0,-20,18,5,'#333',INK,2);tx('H2O',0,0,10,'#7cc4ff')},
  mask(){el(0,0,18,22,'#ffd23f',INK,2.5);ci(-6,-4,3,INK);ci(6,-4,3,INK);const x=c();x.beginPath();x.arc(0,6,6,0,PI);x.strokeStyle=INK;x.lineWidth=2;x.stroke();pl([-18,-6,-28,-14,-18,4],'#e63946',INK,1.5)},
  rickshaw(o){ci(-24,-10,11,'#222');ci(26,-10,11,'#222');ln([-24,-10,0,-24,26,-10],INK,3);rr(-26,-50,30,24,4,'#2a9d48',INK,2.5);rr(-28,-54,34,6,3,'#ffd23f',INK,2)},
  mannequin(){ci(0,-18,7,'#f2d3b0',INK,2);ln([0,-11,0,10],'#f2d3b0',4);ln([0,-6,-10,4],'#f2d3b0',3);ln([0,-6,10,-2],'#f2d3b0',3);ln([-8,22,0,10,8,22],'#f2d3b0',3)},
  chapati(){el(0,0,20,14,'#e9c46a',INK,2.5);ci(-6,-3,2.5,'#a0522d');ci(6,3,3,'#a0522d');for(let i=0;i<3;i++)ln([-30-i*6,-6+i*6,-22-i*6,-6+i*6],'#999',2)},
  swerve(){const x=c();x.beginPath();x.moveTo(-20,18);x.bezierCurveTo(-20,-4,20,4,20,-18);x.strokeStyle=INK;x.lineWidth=4;x.stroke();pl([14,-20,22,-24,22,-12],INK)},
  turbo(){ci(0,0,16,'#e63946',INK,3);ci(0,0,10,'#ff6b6b');tx('GO',0,1,12,'#fff')},
  drone(o){rr(-16,-6,32,12,4,'#333',INK,2);ln([-16,-2,-28,-8],INK,2);ln([16,-2,28,-8],INK,2);const s=Math.sin(AK.now/20)*8;ln([-28-s,-10,-28+s,-10],INK,2);ln([28-s,-10,28+s,-10],INK,2);ci(0,6,4,'#ff2d55',INK,1.5);if(o.net){ln([0,10,-14,40],'#ddd',1);ln([0,10,14,40],'#ddd',1)}},
  net(){for(let i=0;i<5;i++){ln([-30+i*15,-30,-30+i*15,0],'#ddd',1.5);ln([-30,-30+i*7.5,30,-30+i*7.5],'#ddd',1.5)}},
  coins(){[[-8,6],[6,4],[-2,-4],[8,-8],[-10,-8]].forEach(([x,y])=>{el(x,y,8,5,'#ffd23f',INK,2)});tx('Rs',-2,-4,9,'#7a5a00')},
  ramp(){pl([-28,14,28,14,28,-14],'#c68b4f',INK,3);ln([-14,7,14,-4],'#8a5a2b',2)},
  weddingCar(){rr(-40,-30,80,22,6,'#fff',INK,2.5);rr(-24,-44,44,16,5,'#fff',INK,2);ci(-24,-6,8,'#222');ci(24,-6,8,'#222');for(let i=0;i<5;i++)ci(-30+i*15,-34,4,['#ff4d6d','#ffd23f'][i%2],INK,1)},
  boat(o){pl([-46,-20,46,-20,34,0,-34,0],'#c68b4f',INK,3);ln([-40,-12,40,-12],'#8a5a2b',2)},
  swim(){const x=c();for(let i=0;i<3;i++){x.beginPath();x.moveTo(-22,6+i*8);for(let j=0;j<4;j++)x.quadraticCurveTo(-16+j*12,i*8,-10+j*12,6+i*8);x.strokeStyle='#3a86ff';x.lineWidth=2.5;x.stroke()}ci(0,-10,7,'#fff',INK,2)},
  priest(){pl([-14,20,14,20,8,-6,-8,-6],'#ff9f1c',INK,2.5);ci(0,-14,9,'#fff',INK,2);ln([-5,-20,5,-20],'#e63946',2);ln([-4,-17,4,-17],'#ffd23f',1.5)},
  train(o){const x0=0;for(let i=0;i<4;i++){const x=x0+i*150;rr(x,-90,144,80,8,i?'#3a86ff':'#2a9d48',INK,3);for(let j=0;j<3;j++)rr(x+14+j*42,-74,28,22,3,'#ffe08a',INK,2);ci(x+26,-6,9,'#222');ci(x+118,-6,9,'#222')}},
  trainIcon(){rr(-22,-16,44,28,6,'#3a86ff',INK,2.5);rr(-14,-10,12,10,2,'#ffe08a',INK,1.5);rr(4,-10,12,10,2,'#ffe08a',INK,1.5);ci(-12,14,5,'#222');ci(12,14,5,'#222')},
  balloon(o){const sw=Math.sin(AK.now/600)*2;el(0,-70,40,48,'#ff4d6d',INK,3);for(let i=-1;i<=1;i++)ln([i*14,-110,i*20,-26],'#ffd23f',3);ln([-24,-30,-14,0],INK,1.5);ln([24,-30,14,0],INK,1.5);rr(-18,0,36,24,3,'#8a5a2b',INK,2.5)},
  handover(){ci(-8,-2,9,'#f1c27d',INK,2);D.diamond({});pl([10,-10,24,-2,10,6],'#fff',INK,2)},
  bridgeHide(){ln([-24,-10,24,-10],INK,4);for(let i=0;i<4;i++)ln([-18+i*12,-10,-18+i*12,10],INK,2.5);ci(0,16,6,'#fff',INK,2)},
  diya(o){el(0,0,10,5,'#c0392b',INK,1.5);const f=Math.sin(AK.now/90+(o.ph||0))*2;pl([-3,-3,0,-13+f,3,-3],'#ffb703')}
});
Object.assign(ICON,{jeep:[.55,26],bike:[.8,16],barricade:[.8,12],rickshaw:[.75,22],weddingCar:[.75,14],boat:[.7,8],balloon:[.42,40],dupli:[1,0]});

/* ---------------- backgrounds ---------------- */
function city(sk1,sk2,sc){sky(sk1,sk2);const s=sc||0;for(let i=0;i<8;i++){const w=[70,56,82,60,74,66,58,80][i],h=[160,200,130,180,150,210,170,140][i],x=((i*90-s*.5)%720+720)%720-120;rr(x,400-h,w,h,0,['#e76f51','#2a9d8f','#f4a261','#457b9d','#e9c46a','#8e7dbe','#e07a5f','#81b29a'][i],INK,2);for(let wy=400-h+14;wy<380;wy+=28)rr(x+10,wy,12,14,2,'rgba(255,255,255,.4)')}}
function road(s){rr(-80,394,W+160,8,0,'#c8c4d4');rr(-80,402,W+160,160,0,'#3d3d4e');for(let i=0;i<10;i++){const x=((i*70-(s||0))%700+700)%700-100;rr(x,438,36,5,2,'#e8e8f0')}}
Object.assign(BG,{
  chowk(){city('#7cc4ff','#e0f4ff');road(0);rr(130,402,100,160,0,'#4a4a5c');for(let x=136;x<226;x+=16)rr(x,410,10,60,0,'#e8e8f0')},
  chase(){city('#ff9a5a','#ffd6a0',F.scroll);road(F.scroll)},
  gali(){fill('#f4d58d');rr(-80,0,150,H+80,0,'#e76f51',INK,3);rr(290,0,150,H+80,0,'#2a9d8f',INK,3);
    for(let y=40;y<380;y+=70){rr(10,y,40,44,3,'#7a3b2a',INK,2);rr(310,y,40,44,3,'#1d6e66',INK,2)}
    for(let i=0;i<5;i++)ln([70,60+i*14,290,80+i*14],'#333',1.2);
    rr(-80,400,W+160,160,0,'#b8a07a');ln([70,400,70,H],INK,2);ln([290,400,290,H],INK,2)},
  rooftops(){sky('#ff9a5a','#ffd6a0');for(let i=0;i<6;i++)rr(i*70-20,280+(i%2)*30,60,200,0,'#c9a66b');
    rr(-80,330,170,200,0,'#d9a066',INK,3);rr(190,330,250,200,0,'#d9a066',INK,3);rr(-80,322,170,10,0,'#b5793f',INK,2);rr(190,322,250,10,0,'#b5793f',INK,2);
    at(40,330,1,()=>D.tank());ln([60,220,330,250],'#333',1.5);[[110,225,'#e63946'],[150,229,'#3a86ff'],[200,235,'#ffd23f'],[250,240,'#2a9d48']].forEach(([x,y,col])=>rr(x-8,y,16,26,2,col,INK,1.5));
    ln([60,220,60,330],INK,3);ln([330,250,330,330],INK,3)},
  market(){sky('#ffcf9a','#ffe8c4');
    [[0,'#e63946','COSTUMES'],[130,'#3a86ff','BANGLES'],[250,'#2a9d48','SWEETS']].forEach(([x,col,t])=>{rr(x,180,110,220,0,'#f4ecd8',INK,3);pl([x-6,180,x+116,180,x+106,150,x+4,150],col,INK,2.5);tx(t,x+55,166,14,'#fff')});
    rr(20,230,70,170,3,'#3a2a1a',INK,2);for(let i=0;i<3;i++)at(150+i*30,340,1.6,()=>D.mannequin());
    rr(-80,400,W+160,160,0,'#c9b27a')},
  toll(){city('#ff9a5a','#ffd6a0',0);road(0);rr(110,250,200,30,3,'#2a9d8f',INK,3);tx('TOLL PLAZA',210,265,16,'#fff');ln([140,280,140,400],INK,5);ln([280,280,280,400],INK,5);
    rr(150,320,40,80,3,'#e9e9e9',INK,2);const o=F.bar||0;at(196,350,1,()=>{rr(0,-4,90,8,2,'#fff',INK,2);for(let i=0;i<4;i++)rr(6+i*22,-4,10,8,0,'#e63946')},-o*1.3)},
  ghat(){sky('#2b1055','#ff8a5c');ci(290,120,24,'#ffd9a0');
    for(let i=0;i<5;i++)rr(-80,300+i*20,220-i*20,20,0,'#c9a66b',INK,1.5);
    rr(-80,400,W+160,160,0,'#2a4d7a');for(let i=0;i<8;i++){const x=((i*60+AK.now/40)%480)-60;ln([x,420+(i%3)*14,x+30,420+(i%3)*14],'rgba(255,255,255,.35)',2)}
    for(let i=0;i<4;i++)at(200+i*40,412,1,()=>D.diya({ph:i}))},
  bridge(){sky('#2b1055','#ff8a5c');rr(-80,250,W+160,20,0,'#555',INK,3);for(let x=-60;x<W+60;x+=50){ln([x,270,x+25,330],'#555',4);ln([x+50,270,x+25,330],'#555',4)}
    rr(-80,330,W+160,12,0,'#555',INK,2);rr(-80,342,W+160,200,0,'#2a4d7a');at(F.trainX||0,250,1,()=>D.train({}));
    rr(-80,400,140,160,0,'#6c757d',INK,3)}
});

/* ---------------- cast ---------------- */
const bun=o=>man('bun',Object.assign({kind:'bun'},o));
const gol=o=>man('gol',Object.assign({kind:'gol'},o));
const insp=o=>man('insp',Object.assign({kind:'insp',face:'angry'},o));
const gang=(id,o)=>man(id,Object.assign({kind:'gang',face:'smug'},o));
function ride(v,who,dx,dy){who.pose='ride';who.att={to:v,dx,dy:dy||-8};who.z=v.z+1}
async function nab(by,b,line,who){by.pose='lift';await tw(b,{y:b.y-60},300,E.out);b.pose='splat';b.face='cry';if(line)await say(who||'insp',line)}
async function slow(){const b=A.bun;if(!b)return;b.att=null;b.face='sleep';b.zz=1;
  await say('nar','In the middle of a chase, Bunty stopped to think. The chase did not stop.');sfx('whistle');
  await say('insp','Thank you for waiting, beta. Very polite.')}
function van(x,y){const v=prop('van',{x,y,s:1,z:8,id:'van'});ride(v,gol({}),46,-20);ride(v,bun({}),20,-20);A.bun.z=7;A.gol.z=7;return v}

/* ---------------- scenes ---------------- */
const S={};
S.intro={bg:'chase',music:'chase',next:'p1',
  set(){F.speed=.6},
  async play(){const v=van(-120,420);v.exhaust=1;await tw(v,{x:200},1200,E.out);
    await say('nar','The next morning. Seth Tijori told the whole city his diamond was stolen.');
    await say('nar','Now the police want it. His Gold Chain Gang wants it. Everybody wants it.');
    sfx('whistle');const j=prop('jeep',{x:-120,y:420,z:6,exhaust:1});await tw(j,{x:40},900,E.out);
    await say('insp','Stop the van! In the name of the law! And also my lunch break!');
    await say('gol','Bunty, the diamond is safe with Dadaji. But they think WE still have it!');
    await say('bun','Then we lead them on the longest chase of their lives. Floor it, Golu!')}};

S.p1={bg:'chowk',music:'chase',q:'Police block the road!',hero:'bun',
  set(){const v=van(110,420);prop('barricade',{x:280,y:420,s:1.2,z:9});insp({x:300,y:420,f:-1,pose:'point'})},
  async play(){const v=A.van;v.x=-100;await tw(v,{x:110},800,E.out);sfx('skid');smoke(60,410,8);
    await say('insp','Barricade! Nobody passes Inspector Khadoos!')},
  opts:[
    {l:'Turn into the gali',ic:'gali',next:'l1',async run(){const v=A.van;sfx('skid');await say('gol','Left! Into the gali!');await tw(v,{rot:-.15},200);await tw(v,{x:-200,y:400},900,E.in)}},
    {l:'Take the flyover',ic:'flyover',next:'f1',async run(){const v=A.van;await say('bun','Flyover! Up and over!');sfx('vroom');v.exhaust=1;await Promise.all([tw(v,{x:480,y:300},1200,E.in),tw(v,{rot:-.25},300)])}},
    {l:'Smash through',ic:'smash',fail:['smash','Barricade Bounce','The barricade was having a good day.'],async run(){const v=A.van;
      sfx('vroom');await tw(v,{x:220},400,E.in);impact(240,360,'BOING!');sfx('boing');await Promise.all([tw(v,{x:40,rot:-.3},500,E.out)]);v.rot=0;
      A.bun.face='dizzy';A.gol.face='dizzy';A.bun.dizzy=1;A.gol.dizzy=1;await say('insp','Rubber barricade. Imported. Very expensive.');
      await walkTo(A.insp,130,600);A.bun.att=null;A.bun.y=400;await nab(A.insp,A.bun)}},
    {l:'Surrender sweetly',ic:'whiteFlag',fail:['surrender','Too Sweet','The inspector is diabetic.'],async run(){const b=A.bun;
      b.att=null;b.y=400;b.x=150;b.pose='cheer';b.hold='whiteFlag';b.holdS=.6;b.face='happy';
      await say('bun','We surrender! Have a kaju katli, sir!');await walkTo(A.insp,200,500);
      await say('insp','I am diabetic, beta. Now that is bribery AND attempted murder.');await nab(A.insp,b)}}
  ]};

/* ---------- lanes route ---------- */
S.l1={bg:'gali',music:'chase',q:'The van is stuck!',hero:'bun',
  set(){const v=van(180,420);v.sx=.9;prop('cow',{x:-40,y:394,s:1.1,f:1,z:12,id:'cow'})},
  async play(){const v=A.van;v.y=600;await tw(v,{y:420},600,E.out);sfx('crash');shake(300,5);word(180,300,'SQUEEEK!','#fff');
    await say('nar','The gali got narrower. And narrower. Now the van is a very expensive cork.');
    sfx('whistle');await say('insp','They are stuck in the gali! Surround them!')},
  opts:[
    {l:'Climb to the roofs',ic:'ladder',next:'l2',async run(){const b=A.bun,g=A.gol;b.att=null;g.att=null;
      b.y=g.y=400;await Promise.all([arc(b,180,330,60,400),arc(g,200,330,60,400)]);b.pose=g.pose='climb';
      await Promise.all([tw(b,{x:300,y:60},1200),tw(g,{x:320,y:60},1300)]);await say('gol','I hate heights. I hate heights. I hate heights.')}},
    {l:'Butter the van',ic:'ghee',fail:['ghee','Ghee Slide','Slippery van, slippery slope.'],async run(){const b=A.bun,v=A.van;b.att=null;b.y=400;b.x=120;b.hold='ghee';b.holdS=.6;
      await say('bun','A whole tin of Dadi\'s ghee. Make it slippery!');for(let i=0;i<10;i++)burst(180,380,'#ffd23f',2,2);
      v.go=1;sfx('slide');await tw(v,{y:620},800,E.in);await wait(300);sfx('crash');word(180,320,'WHEEEE!','#ffd23f');
      await say('insp','Your van just slid backwards into my jeep. Gift wrapped. Thank you.');b.face='cry';await nab(insp({x:-30}),b)}},
    {l:'Honk at the cow',ic:'horn',fail:['cowhonk','Cow Does Not Care','The cow has right of way. Always.'],async run(){const cw=A.cow;
      for(let i=0;i<3;i++){sfx('honk');word(200,260,'PEEP!','#fff',22);await wait(350)}
      cw.walk=1;await tw(cw,{x:120},1200);cw.walk=0;sfx('moo');word(120,320,'MOOO.','#fff');
      await say('nar','The cow sat down in front of the van. Permanently.');const i=insp({x:-40});await walkTo(i,60,700,2);await say('insp','Thank you, cow. Good cow. Government cow.')}}
  ]};

S.l2={bg:'rooftops',music:'chase',q:'Get across the rooftops!',hero:'bun',
  set(){bun({x:60,y:330});gol({x:30,y:330});gang('g1',{x:-40,y:330})},
  hot:[{x:180,y:240,r:40,run(){sfx('swoosh');word(180,200,'FRESH!','#fff',20);AK.unlock('c3_clothes')}}],
  async play(){const b=A.bun,g=A.gol,gg=A.g1;b.y=g.y=400;b.x=60;g.x=30;await Promise.all([arc(b,60,330,60,400),arc(g,30,330,60,400)]);
    await walkTo(gg,-10,600,2);await say('gang','Oi! Seth bhai wants his diamond! Get them!');
    await say('nar','Between the roofs: a gap. Below the gap: a long fall.')},
  opts:[
    {l:'Jump the gap',ic:'gap',fail:['gap','Mind the Gap','He minded the gap. The gap did not mind him.'],async run(){const b=A.bun;
      await walkTo(b,90,300,2.2);b.pose='jump';await arc(b,180,360,40,500);b.pose='hang';b.x=184;b.y=370;b.face='shock';
      await say('bun','Almost... almost...');await wait(400);b.pose='fall';await tw(b,{y:600},500,E.in);sfx('crash');
      await say('nar','He landed on a pile of Diwali rangoli. The aunties were not happy.')}},
    {l:'Clothesline zipline',ic:'zipline',next:'l3',async run(){const b=A.bun,g=A.gol;
      await say('bun','Grab a kurta, Golu!');b.pose='hang';g.pose='hang';sfx('swoosh');
      await Promise.all([anim(1100,p=>{b.x=60+p*270;b.y=300+p*30-20}),anim(1300,p=>{g.x=40+p*270;g.y=300+p*30-20})]);
      b.pose=g.pose='stand';b.y=g.y=330;word(300,240,'WHEEE!','#ffd23f');await walkTo(b,420,500,2);await walkTo(g,440,500,2)}},
    {l:'Hide in the tank',ic:'tank',fail:['tank','Tank You Very Much','It was full. Of very cold water.'],async run(){const b=A.bun,gg=A.g1;
      await walkTo(b,40,300);await arc(b,40,300,40,400);b.a=0;sfx('splat');burst(40,300,'#4cc9f0',16,3);word(40,260,'GLUG!','#4cc9f0');
      await wait(600);b.a=1;b.y=330;b.face='cry';b.spiky=1;await say('bun','C-c-cold... s-s-so cold...');await nab(gg,b,'Fresh and chilled. Seth bhai will love it.','gang')}}
  ]};

S.l3={bg:'market',music:'chase',q:'Lose them in the market!',hero:'bun',
  set(){bun({x:100});gol({x:70});prop('rickshaw',{x:300,y:400,z:6,id:'rk'})},
  async play(){const b=A.bun,g=A.gol;b.x=-30;g.x=-60;await Promise.all([walkTo(b,100,700,2),walkTo(g,70,700,2)]);
    await say('nar','Down a pipe, into the market. The gang and the police are right behind.');
    sfx('whistle');await say('insp','Check every shop!')},
  opts:[
    {l:'Costume shop',ic:'mask',next:'p3',async run(){const b=A.bun,g=A.gol;await Promise.all([walkTo(b,55,400),walkTo(g,55,400)]);b.a=g.a=0;await wait(400);
      smoke(55,330,10,'rgba(255,220,240,.9)');b.a=g.a=1;b.dis=1;b.face='smug';g.kind='plain';g.pose='stand';b.hold='cane';b.holdS=.5;
      await Promise.all([walkTo(b,40,10),walkTo(g,70,10)]);
      const i=insp({x:420,f:-1});await walkTo(i,200,800,1.6);await say('insp','Excuse me, uncles. Seen two boys with a diamond?');
      await say('bun','No, no. Only two respectable old professors here.');await walkTo(i,-60,900,1.6);
      await Promise.all([walkTo(b,420,1000,1.6),walkTo(g,450,1000,1.6)])}},
    {l:'Rickshaw ride',ic:'rickshaw',fail:['rickshaw','Pedal Power','Rickshaw bhaiya takes his breaks seriously.'],async run(){const b=A.bun,rk=A.rk;
      await walkTo(b,290,600,2);b.pose='sit';b.att={to:rk,dx:-12,dy:-30};await say('bun','Bhaiya, follow nobody! Fast!');
      await say('bhaiya','Fast? Lunch time, beta. Wait thirty minutes.');b.face='cry';
      const i=insp({x:-40});await walkTo(i,250,800,2);b.att=null;b.y=400;await nab(i,b,'I can wait thirty minutes too.')}},
    {l:'Pose like mannequins',ic:'mannequin',fail:['mannequin','Model Behaviour','Mannequins do not sweat. Or blink.'],async run(){const b=A.bun,g=A.gol;
      await Promise.all([walkTo(b,230,500),walkTo(g,260,500)]);b.pose='cheer';g.pose='point';b.f=g.f=-1;b.sweat=1;
      const i=insp({x:-40});await walkTo(i,150,800,1.6);i.pose='think';await say('insp','Hmm. This mannequin has a moustache sweat.');
      await say('gol','Achoo!');await nab(i,b,'Mannequins do not sneeze, beta.')}}
  ]};

/* ---------- highway route ---------- */
S.f1={bg:'chase',music:'chase',q:'A drone is chasing you!',hero:'bun',
  set(){F.speed=1;const v=van(190,420);v.exhaust=1;prop('drone',{x:150,y:180,s:1.2,z:12,id:'dr'});anim(9e9,()=>{v.jy=Math.abs(Math.sin(AK.now/80))*2;const d=A.dr;if(d){d.jy=Math.sin(AK.now/300)*8}})},
  hot:[{x:150,y:180,r:30,run(){sfx('pop');flash('#fff',.5);word(150,140,'CHEESE!','#fff',22);AK.unlock('c3_drone')}}],
  async play(){await say('nar','On the flyover. Above them: the police drone, Bhunbhuna One.');sfx('beep');await say('insp','Drone, drop the net!')},
  opts:[
    {l:'Swerve',ic:'swerve',fail:['swerve','Swerve Nerve','The drone saw that coming.'],async run(){const v=A.van,d=A.dr;
      sfx('skid');await tw(v,{rot:-.2,x:150},300);await tw(v,{rot:.2,x:230},300);v.rot=0;
      d.net=1;const n=prop('net',{x:d.x,y:d.y+20,s:1.8,z:14});await tw(n,{x:v.x,y:v.y-20},600,E.in);sfx('thud');word(v.x,300,'FWUMP!','#fff');F.speed=0;v.exhaust=0;
      await say('gol','We are... a fish now.')}},
    {l:'Throw a chapati',ic:'chapati',next:'f2',async run(){const b=A.bun,d=A.dr;
      await say('bun','Golu\'s Mummy\'s chapatis are the hardest in India.');const ch=prop('chapati',{x:b.x,y:b.y-60,s:.9,z:14});sfx('swoosh');
      await Promise.all([arc(ch,d.x,d.y,30,500),spin(ch,500,2)]);rm(ch);impact(d.x,d.y,'CLONK!');d.rot=.8;
      await Promise.all([tw(d,{y:520,x:60},900,E.in),spin(d,900,2)]);sfx('crash');await say('insp','My drone! It cost more than my jeep!')}},
    {l:'Turbo button',ic:'turbo',fail:['turbo','Not a Turbo','It was the musical horn. It played a wedding song.'],async run(){const v=A.van;
      await say('gol','Turbo button! I installed it myself!');sfx('click2');for(let i=0;i<6;i++){sfx('drum');notes(v.x,v.y-60);await wait(200)}
      await say('nar','It was not a turbo button. It was a musical horn. It played a wedding song.');
      const d=A.dr;d.net=1;const n=prop('net',{x:d.x,y:d.y+20,s:1.8,z:14});await tw(n,{x:v.x,y:v.y-20},600,E.in);F.speed=0;sfx('thud')}}
  ]};

S.f2={bg:'toll',music:'chase',q:'Get past the toll plaza!',hero:'bun',
  set(){F.bar=0;const v=van(90,420);man('tollman',{kind:'cop',x:170,y:320,f:-1,z:5});prop('ramp',{x:300,y:420,s:0,id:'rp'})},
  async play(){const v=A.van;v.x=-120;await tw(v,{x:90},800,E.out);sfx('skid');
    await say('nar','A toll plaza. The barrier is down. The sirens are getting closer.');sfx('whistle')},
  opts:[
    {l:'Count the coins',ic:'coins',fail:['coins','Exact Change','Forty rupees in one-rupee coins.'],async run(){const b=A.bun;
      await say('bun','Forty rupees. One, two, three, four...');for(let i=0;i<8;i++){sfx('jingle');await wait(160)}
      const j=prop('jeep',{x:-120,y:420,z:6});await tw(j,{x:-20},700,E.out);await say('insp','...thirty-nine, forty. Thank you. You are under arrest.')}},
    {l:'Ramp off a truck',ic:'ramp',next:'p3',async run(){const v=A.van;
      const tr=prop('truck',{x:420,y:420,s:1,z:6,f:-1});await tw(tr,{x:250},700);await say('gol','That truck has a ramp! Hold on!');sfx('vroom');
      await tw(v,{x:150},400,E.in);AK.slowmo=.4;v.rot=-.3;camTo(220,260,1.2,300);word(220,170,'AIRBORNE!','#ffd23f',30);
      await arc(v,480,300,220,1100);AK.slowmo=1;await camTo(W/2,H/2,1,300)}},
    {l:'Borrow the wedding car',ic:'weddingCar',fail:['wedding','Wrong Car','It belonged to the groom. He was in it.'],async run(){const b=A.bun,g=A.gol;b.att=null;g.att=null;b.y=g.y=400;
      const wc=prop('weddingCar',{x:420,y:420,s:1.1,z:7,f:-1});await tw(wc,{x:240},700);await Promise.all([walkTo(b,220,500,2),walkTo(g,250,500,2)]);
      const gm=man('groom',{kind:'plain',x:250,y:400,f:-1,face:'angry',col2:'#e63946'});await say('nar','The groom was still inside. And his eleven uncles.');
      for(let i=0;i<4;i++)man('u'+i,{kind:'plain',x:420+i*30,y:400,f:-1,face:'angry'});await Promise.all([0,1,2,3].map(i=>walkTo(A['u'+i],260+i*14,600,2)));
      [b,g].forEach(x=>{x.a=0});prop('fight',{x:240,y:350,z:20});sfx('crash');shake(1000,5);await wait(1200)}}
  ]};
D.fight=function(){const t=AK.now/60;for(let i=0;i<7;i++){const a=i*.9+t;ci(Math.cos(a)*30,Math.sin(a*1.3)*18,24,'#e9e3f5',INK,2)}star(Math.cos(t)*30,-20,8,'#ffd23f');tx('DHISHOOM!',Math.sin(t*.7)*16,-10,18,'#ff3b5c','#000')};

/* ---------- merge ---------- */
S.p3={bg:'ghat',music:'tense',q:'Trapped at the river!',hero:'bun',
  set(){bun({x:150,y:320});gol({x:120,y:320});prop('boat',{x:300,y:416,s:1,z:6,id:'boat'});gang('g1',{x:-40,y:320});insp({x:-80,y:320})},
  hot:[{x:240,y:412,r:22,run(){sfx('magic');word(240,370,'SHUBH DIWALI!','#ffd23f',18);AK.unlock('c3_ghat')}}],
  async play(){const b=A.bun,g=A.gol;b.x=-20;g.x=-50;await Promise.all([walkTo(b,150,800,2),walkTo(g,120,800,2)]);
    await say('nar','The river ghats. Water in front. Everyone in the city behind.');
    await Promise.all([walkTo(A.g1,20,700,2),walkTo(A.insp,-20,700,2)]);await say('gang','Nowhere to run now, heroes!')},
  opts:[
    {l:'Steal a boat',ic:'boat',next:'p4',async run(){const b=A.bun,g=A.gol,bt=A.boat;
      await Promise.all([arc(b,300,396,50,500),arc(g,320,396,50,550)]);ride(bt,b,-14,-20);ride(bt,g,10,-20);b.pose=g.pose='sit';
      await say('bun','Borrowing! We will bring it back!');sfx('vroom');await tw(bt,{x:520},1500,E.in)}},
    {l:'Swim for it',ic:'swim',fail:['swim','Doggy Paddle','Golu can only swim in a bathtub.'],async run(){const b=A.bun,g=A.gol;
      await Promise.all([arc(b,220,430,40,500),arc(g,200,430,40,500)]);sfx('splat');burst(210,420,'#4cc9f0',20,3);
      await say('gol','Bunty! I can only swim in a bathtub!');g.face='cry';b.face='cry';await anim(1000,p=>{g.y=430+Math.sin(p*20)*6;b.y=430+Math.cos(p*20)*6});
      await say('insp','Rescue them. Then arrest them. In that order.')}},
    {l:'Pretend to be priests',ic:'priest',fail:['priest','Wrong Mantra','Bunty only knew the school anthem.'],async run(){const b=A.bun;b.hold='diya';b.holdS=.8;b.pose='hold';
      await say('bun','Om... shanti... um... jana gana mana...');await say('insp','That is the national anthem, beta.');
      A.insp.pose='salute';A.g1.pose='salute';await wait(800);A.insp.pose='stand';await walkTo(A.insp,130,600);await nab(A.insp,b,'Respect for the anthem. Then respect for the law.')}}
  ]};

S.p4={bg:'bridge',music:'chase',q:'The final getaway!',hero:'bun',
  set(){F.trainX=-700;bun({x:60,y:400});gol({x:30,y:400});prop('balloon',{x:250,y:330,s:1,z:5,id:'bal'});insp({x:-10});gang('g1',{x:-40})},
  async play(){const b=A.bun,g=A.gol,i=A.insp,gg=A.g1;i.x=-100;gg.x=-140;
    await say('nar','Under the railway bridge. A train is coming. A hot air balloon from the Diwali fair is right there.');
    await Promise.all([walkTo(i,-10,600,2),walkTo(gg,-40,600,2)]);
    await say('insp','Last chance, boys! Hand over the diamond!');
    tw(F,{trainX:-200},6000)},
  opts:[
    {l:'Jump on the train',ic:'trainIcon',next:'endA',async run(){const b=A.bun,g=A.gol;
      b.pose=g.pose='jump';await Promise.all([arc(b,140,250,120,700),arc(g,170,250,130,750)]);b.pose=g.pose='cheer';b.z=g.z=12;sfx('train');
      await say('bun','Next stop: anywhere but here!');await Promise.all([tw(b,{x:480},1500,E.in),tw(g,{x:510},1500,E.in)])}},
    {l:'Hot air balloon',ic:'balloon',next:'endB',async run(){const b=A.bun,g=A.gol,bl=A.bal;
      await Promise.all([walkTo(b,240,600,2),walkTo(g,262,600,2)]);ride(bl,b,-8,6);ride(bl,g,8,6);b.pose=g.pose='cheer';
      sfx('whoosh');smoke(250,260,10,'rgba(255,170,80,.8)');await tw(bl,{y:-200},2500,E.in)}},
    {l:'Tell the truth',ic:'handover',next:'endC',async run(){const b=A.bun,i=A.insp;
      await walkTo(b,90,600);b.pose='point';await say('bun','Sir, the diamond was never Seth\'s. He cheated Dadaji fifty years ago.');
      await say('bun','We have the old cards. Three aces of spades.');i.face='shock';
      await say('insp','Three aces? In one pack? That is... illegal.')}},
    {l:'Hide under the bridge',ic:'bridgeHide',fail:['hide','Echo Location','Bridges have echoes. Bunty has hiccups.'],async run(){const b=A.bun;
      await walkTo(b,200,400);b.pose='sneak';await say('bun','Hic! ...Hic!');word(200,280,'HIC! HIC! HIC!','#fff',20);
      await walkTo(A.insp,180,600,1.6);await nab(A.insp,b,'Bridges have echoes, beta. And I have ears.')}}
  ]};

/* ---------- endings ---------- */
S.endA={bg:'chase',music:'win',end:'A',set(){F.speed=1.5},
  async play(){const tr=prop('train',{x:-300,y:400,s:.9,z:5});const b=bun({x:80,y:322,pose:'cheer'}),g=gol({x:110,y:322,pose:'cheer'});b.face=g.face='happy';
    await say('nar','On the roof of the Diwali Express. Again. It is becoming a habit.');
    await say('gol','Bunty, do you have tickets this time?');b.face='shock';await say('bun','...Do roof seats need tickets?');
    sfx('win');await say('nar','Ending: Roof Riders.')}};
S.endB={bg:'ghat',music:'win',end:'B',set(){},
  async play(){const bl=prop('balloon',{x:180,y:600,s:1,z:5});const b=bun({}),g=gol({});ride(bl,b,-8,6);ride(bl,g,8,6);b.pose=g.pose='cheer';b.face=g.face='happy';
    await tw(bl,{y:300},2000,E.out);await say('gol','Where are we going?');await say('bun','No idea. That is the fun part.');
    const i=insp({x:120,y:320});i.pose='point';await say('insp','Come back! You still owe me a drone!');
    sfx('win');await say('nar','Ending: Up, Up and Away.')}};
S.endC={bg:'chowk',music:'win',end:'C',set(){},
  async play(){const j=prop('jeep',{x:200,y:420,z:6});const s=man('seth',{kind:'seth',x:260,y:400,f:-1,face:'cry',pose:'cry'});const i=insp({x:150,face:'smug'});
    const b=bun({x:60,face:'happy'}),g=gol({x:30,face:'happy'});
    await say('insp','Seth Tijori, you are under arrest for cheating at cards. For fifty years.');
    await say('seth','It was only one game! And maybe three hundred more!');
    s.att={to:j,dx:-10,dy:-30};s.pose='sit';sfx('whistle');j.exhaust=1;tw(j,{x:480},1500,E.in);
    await say('insp','Good work, boys. But next time, call the police first. Not the dinosaur.');
    sfx('win');await say('nar','Ending: Case Closed.')}};

AK.chapter({n:3,id:'ch3',title:'The Dangerous Pursuit',sub:'Outrun the police, the gang and the whole city',start:'intro',branch:'p1',music:'chase',
  scenes:S,slow,slowTitle:'Pause Button',achDone:'c3_done',achEnds:'c3_ends',achFails:'c3_fails',
  endings:[
    {id:'A',t:'Roof Riders',l:'Train roof. Again. No tickets. Again.',hint:'Reach the bridge, then catch a ride on rails'},
    {id:'B',t:'Up, Up and Away',l:'No plan. Great view.',hint:'Reach the bridge, then go up'},
    {id:'C',t:'Case Closed',l:'The truth was the best getaway.',hint:'Reach the bridge, then stop running'}
  ]});
})();
