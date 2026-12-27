// The sixty people of Jugaadpur: where each one stands, and what they say when you stop to talk.
import {play,dur,prefetchLine} from './voice.js';
import {G,clamp,dist2,R} from './core.js';
import * as City from './city.js';
import {NPC,later} from './npc.js';
import {sfx,speak} from './audio.js';
import {M,lineTime,Film} from './mission.js';
import {cam,snapCam} from './player.js';
import {I} from './input.js';
const film=new Film({actors:{}});
import {ensure,ready} from './people.js';
// key: [x, z, which way they look, what they are doing, lines]. A line that starts with > is Aman's.
const L=k=>()=>!!(G.save&&G.save.done[k]);const N=k=>()=>!(G.save&&G.save.done[k]);
export const PEOPLE={
riya:[-290,-39.5,0,'phone',['Aman! Teri khidki ka taala maine khola tha. Hawa aane ke liye.','>Tune mera ghar khola?','Taala itna kamzor tha, khud thank you bola usne.'],['Teri chaabi kho jaye toh mujhe bulana. Na khoye toh bhi.']],
kabir:[-262,-59.5,Math.PI,'folded',['Gym jaata hai? Main jaata hoon. Phir gaadi theek karta hoon, usi haath se.','>Isliye gaadi seedhi ho jaati hai?','Darr ke maare, haan.'],['Badaam kha, badnaam mat ho.']],
neha:[-40,-280.5,0,'talk',['Jugaadpur darshan! Do ghante, teen jagah, chaar bahane.','>Bahane?','"Ye museum aaj band hai", "ye raasta kal khulega". Asli local experience.'],['Tourist ne poocha metro kahan hai. Maine kaha: 2050 mein aana.']],
dev:[-92,-79.5,0,'phone',['Bhaiya, wifi password "password" hai. Poore bazaar ka.','>Tujhe kaise pata?','Maine hi rakha hai. Mummy ke router se.'],['Main hacker nahi hoon. Main bas bahut curious hoon.']],
dadi:[-76.6,-182.0,0,null,['Khaana khaya? Jhooth mat bolna, chehra bata raha hai.','>Khaya, Dadi.','Vada pav khaana nahi hota. Baith.'],['Chai ke paise likh diye hain. Tere khaate mein. Woh mota wala register.'],['Shaadi kab kar raha hai? Achha achha, missions. Bahana accha hai.']],
sethi:[172,110,0,'phone',['Main accountant hoon. Do aur do kitne hote hain?','>Chaar.','Client pe depend karta hai. Isliye toh musibat mein hoon.'],['Seat ke neeche bahut shaanti hoti hai. Kabhi try karna.']],
kavya:[60,49,Math.PI,'folded',['Tumhari gaadi double parking mein hai.','>Meri gaadi hai hi nahi, madam.','Phir jiski bhi churayi hai, uski.'],['Main tumhe dekh nahi rahi hoon. Officially.']],
raghav:[-114,31.4,0,'folded',['Is jacket pe paanch patch hain. Paanch race jeeti.','>Aur haari kitni?','Uske liye pant chahiye hogi.'],['Raat gyarah baje aana. Din mein main bas mooch sambhalta hoon.']],
salim:[-349.5,-20.5,-1.57,'talk',['Salim Khan. Biryani meri, zimmedari teri.','>Teekhi hai?','Pichhle customer ne saat bhashaon mein maafi maangi.'],['Dhabe ka raaz? Pyaaz zyada, baatein kam.']],
tara:[46,49,Math.PI,'phone',['Tara Menon, vakil. Tumhara case main muft mein ladungi.','>Kaunsa case?','Abhi nahi hai? Do din ruk jao, chehre pe likha hai.'],['Objection! Sorry, aadat hai. Tum bolo.']],
arvind:[52,49.3,Math.PI,'folded',['Sheher mein ek hi imaandaar officer hai. Meri beti.','>Aur aap?','Main jo hoon, woh ek din pata chalega.'],['Commissioner ki kursi ghoomti hai. Isliye chakkar aata hai.']],
meera:[159,110.5,0,'phone',['Main yahan coffee banati hoon. Bas coffee.','>Aapke ID card pe "Detective" likha hai.','...Coffee detective. Beans pakadti hoon.'],['Deewaron ke kaan hote hain. Maine hi lagaye hain.']],
pawar:[12.5,50.5,1.57,'talk',['Pawar sahab ki duty hai. Teen se paanch chai, paanch se saat signal.','>Aur chor?','Woh bhi chai pe hi milte hain.'],['340 chai. Bas 340. Log aise bolte hain jaise 341 ho gayi.']],
rohan:[-41,149,Math.PI,'cower',['*sniff* Mujhe akela chhod do. Interval chal raha hai.','>Picture achhi hai?','Heroine ne train miss kar di. Dobara. *sniff*'],['Main ro nahi raha. Popcorn mein namak zyada hai.']],
zoya:[-214,251,0,'folded',['Zoya Mirza. Getaway driver. Kuch bhi lootna ho, bas time pe aana.','>Main lootta nahi.','Toh bas time pe aana.'],['Ponytail aur speedometer, dono hamesha upar.']],
harish:[-246,28.5,0,'talk',['Beta, garage mein engine ki awaaz sunke neend achhi aati hai.','>Chacha, teen mahine gaayon ke saath?','Gaayein kharrate nahi leti. Tu leta hai.'],['Udhaar? Kaunsa udhaar? Arre Gauri bula rahi hai...'],L('m14')],
nikhil:[-60,-247,0,'phone',['Meri 14 taxi hain. 15 driver. Ek hamesha ghar pe ghadi dekhta hai.','>Kyun?','Bharosa. Aur woh mera bhai hai.'],['Diet kal se. Ye "kal" pichhle saal se chal raha hai.']],
ananya:[172,148.8,Math.PI,'folded',['Ananya Kapoor. Club raat ko, function shaam ko, neend kabhi nahi.','>Guest list mein mera naam hai?','Haan. "Isse andar mat aane do" ke neeche.'],['Dress code: joote dono pair mein same hone chahiye.']],
farhan:[-234,29.5,0,'talk',['Main gaadi nahi banata, sapne banata hoon. Chaar pahiye wale.','>Teen pahiye wala bhi banaya tha.','Woh turbo auto tha! Woh sapna nahi, bukhaar tha.'],['Neon lights lagwa le. Khamba dikhe na dikhe, tu dikhega.']],
voss:[205,249.6,Math.PI,'folded',['Tumne mujhe nahi dekha.','>Aap toh saamne khade ho.','...Coat ka collar upar karna bhool gaya.'],['Har raat yahin khada hota hoon. Rahasya ke liye. Aur hawa acchi hai.']],
priya:[43.5,-9,0,'talk',['BP check karun?','>Main theek hoon.','Sab yahi bolte hain. Phir bill dekhte hain, tab asli BP aata hai.'],['Roz ek seb khao. Doctor ko bhi khilao.']],
daniel:[72,-11,0,'folded',['Paramedic Daniel. Main ambulance chalata hoon aur "side do" chillata hoon.','>Log side dete hain?','Ek gaay deti hai. Bas woh.'],['Haath theek hai ab. Darwaaza ICU mein hai.']],
simran:[-71,-80.5,0,'folded',['Captain Simran Gill. Aag, pani, aur teen bandar pedh se utaar chuki hoon aaj.','>Bandar khud nahi utarte?','Utarte hain. Par izzat se utarna chahte hain.'],['Sutli bomb ghar ke andar mat phodna. Bahar bhi mat phodna.']],
mahesh:[-30,-280.5,0,'talk',['Bus time pe chalti hai. Kaunsa time, ye mat poochna.','>420 number bus kab aayegi?','Main yahan khada hoon na? Toh nahi aayegi.'],['Darwaaze pe mat latko! ...Aap toh bus mein bhi nahi ho. Aadat hai.']],
ishita:[-55,-79.4,0,'talk',['Ye maroon jacket? Pichhle season ki hai.','>Mera poora career pichhle season ka hai.','Phir match karti hai. Mat badalna.'],['Size chhota nahi hai, aap khush zyada ho gaye ho.']],
joseph:[72,251,Math.PI,'talk',['Joseph ka Cafe. Coffee kaali, joke usse bhi kaala.','>Cappuccino?','Jhaag ke paise alag. Kahani muft.'],['Dadi ki chai se compare mat karna. Main jeetna nahi chahta, zinda rehna chahta hoon.']],
aditi:[62,249.4,0,'phone',['Aditi Bansal, press. Ek quote do.','>"No comment".','Headline: "Aman ne kaha NO COMMENT, sheher hila".'],['Sach likhti hoon. Isliye mera scooter teen baar chori hua.']],
gopal:[238,97,-1.57,'folded',['Building gira ke banate hain ya bana ke girate hain, ye madam batati hai.','>Helmet accha hai.','Ispe do eent giri hain. Eent toot gayi.'],['Cement check karna ho toh biscuit ki tarah chai mein dubao.']],
leena:[158,148.8,Math.PI,'talk',['Hotel mein check-in 12 baje, check-out aapki himmat pe.','>AC hai?','Khidki hai. Kholna aapko padega, AC ban jayegi.'],['Taulia ghar mat le jaana. 41 log le ja chuke hain.']],
yash:[-68,-178.5,0,'phone',['Bhaiya aapka order... aap Mr. Verma ho?','>Nahi.','Main bhi Verma hoon. Toh ye order mera hi hai kya?'],['Rating de dena. Paanch. Chaar mein ghar pe daant padti hai.']],
armaan:[-122,31.4,0,'folded',['Drift seekhni hai? Pehla step: brake bhool jao.','>Doosra step?','Hospital ka address yaad rakho.'],['Main seedha bhi chala sakta hoon. Bas mazaa nahi aata.']],
simmi:[-109.6,31.4,0,'folded',['Meri bike ka naam Bijuriya hai. Usko haath mat lagana.','>Dekh toh sakta hoon?','Usse poochh lo. Woh sharmati hai.'],['Helmet pehen. Baal kharab honge, sir nahi.']],
monty:[-129,31.4,0,'cheer',['Monty Gill! Race, mela, shaadi, sab organize karta hoon!','>Ek saath?','Ek baar baraat race jeet gayi thi. Dulha third aaya.'],['Entry fee muft. Bahar jaane ki fee alag.']],
ira:[-240.5,24.5,0,'folded',['Tune phir gaadi thoki?','>Khamba saamne aa gaya tha.','Khambe wahin khade hain 1987 se, hero.'],['Spanner number 12 de. Nahi, ye chammach hai.']],
ritvik:[268,-79.4,Math.PI,'phone',['Chaar saal ki degree, chhe saal mein. Value for money.','>Placement hua?','Canteen mein. Permanent seat.'],['Kal exam hai. Ya kal tha. Ek second...']],
maya:[47,259,Math.PI,'dance',['Gaana sunoge? Farmaish batao.','>Kuch romantic.','"Tere EMI ke pyaar mein". Mera apna gaana hai.'],['Sikka nahi hai toh taali chalegi. Taali se guitar ki string nahi aati, par chalegi.']],
prakash:[-44,-247,0,'talk',['Meter se chalunga. Mera meter, meri marzi.','>Station se bazaar kitna?','Baatein karoge toh pachaas. Chup rahoge toh sau.'],['Shortcut pata hai mujhe. Bas lamba hai thoda.']],
diya:[-33,129,0,'photo',['Ruko! Hilna mat! Light perfect hai!','>Meri photo?','Nahi, tumhare peeche ki gaay ki. Tum thoda left ho jao.'],['31 desh ghoom chuki hoon. Sabse accha samosa yahin mila.']],
ramesh:[128,257,0,'folded',['Do sau kilo ka crate ek haath se uthata hoon.','>Doosre haath se?','Chai.'],['Dock pe sab bhaari hai. Bas pagaar halki hai.']],
naina:[178,111,0,'talk',['Aap sun rahe hain Radio Jhakaas! Oh, aap toh saamne khade hain.','>Mera gaana baja do.','Bajaya toh "Aman ki farmaish pe" bolungi. Sheher teri pasand pe hansega.'],['Traffic update: ek gaay. Wapas studio.']],
adil:[-60,-115.5,1.57,'phone',['Phir se tu? Bhai main ab nahi bhaagunga. Ghutna gaya.','>Maine toh bas hello bola.','Woh din bhi hello se hi shuru hua tha.'],['UFO sach mein tha. Kasam se.'],L('m2')],
pooja:[160,-179.4,Math.PI,'talk',['Basti ki meeting shaam paanch baje. Teri kursi bhi hai.','>Agenda?','Pani, bijli, aur Sharma ji ka loud TV.'],['Dhai sau ghar, ek nal, zero jhagda. Accha, do jhagde.']],
karan:[-90.6,-160,1.57,'folded',['Ira ke garage mat ja. Main usse aadhe mein karunga.','>Aadhe paise mein?','Aadha kaam. Paise poore.'],['Mera spanner bhi angrezi bolta hai.']],
sana:[-14,30.2,0,'phone',['Main dekh rahi hoon ki tum dekh rahe ho ki main dekh rahi hoon.','>Main toh bas jaa raha tha.','Yahi toh ek suspect bolta hai.'],['Newspaper mein do chhed karke dekhti hoon. Purana tareeka, solid tareeka.']],
bunty:[-14,-82,3.14,'phone',['Main yahan khada nahi hoon. Main nazar rakh raha hoon.','>Kis pe?','...Ye toh poochha hi nahi. Subah se khada hoon.'],['Baalon mein do walkie talkie aur ek samosa hai.'],L('m2')],
reva:[66,49,Math.PI,'talk',['Main Mayor hoon. Road ki shikayat hai? Line mein lago.','>Line kahan hai?','Road pe hi. Gaddhe mein.'],['Metro 2050 mein aayegi. Main vaada karti hoon, tab main mayor nahi rahungi.']],
neil:[-37,114.5,0,'talk',['Haath mat lagana! Ye phat sakta hai!','>Ye toh tiffin hai.','Isme rajma hai. Isliye bola.'],['E = mc square. M matlab masala.']],
leila:[133,303,Math.PI,'folded',['Captain Leila Roy. Samundar se darr lagta hai?','>Mujhe tairna nahi aata.','Boat ko bhi nahi aata. Phir bhi chal rahi hai.'],['Lehron se ladte nahi, unhe chai offer karte hain.'],null,.35],
vivek:[377,143,Math.PI,'folded',['Pilot Vivek Rana. 2,000 ghante ki udaan.','>Aaj kahan ja rahe ho?','Kahin nahi. Gaay runway pe hai. 1,999 ghante yahi hua hai.'],['Aasman mein traffic nahi hota. Isliye bore ho jaata hoon.']],
tanya:[-36,-304,Math.PI,'folded',['Raat ko teesra khamba, doosri train, pehla dabba.','>Wahan kya hai?','Mera chhata. Kal bhool gayi thi.'],['Maine tumhe kuch nahi bataya. Kyunki mujhe kuch pata nahi.'],null,1.05],
ishan:[-78.4,-179.5,1.2,'phone',['Bhai! Mere teen sau rupaye!','>Do sau.','Tu naam ka Aman hai, hisaab mein jung hai.'],['Naya passport banwana hai? Is baar photo bhi teri hi lagaunga.']],
alisha:[-261,-180.5,Math.PI,'folded',['Alisha Verma. Meri toli mein aaja. Dental plan bhi hai.','>Kyun, daant tootte hain?','Isliye toh plan hai.'],['Rohan rota hai, main nahi. Main bas aankh mein dhool bolti hoon.']],
danish:[-279,-180.5,Math.PI,'phone',['Kiraye ka tempo lena hai? Bas ek baar chori hua hai.','>Kisne kiya?','...Agla sawaal.'],['Reverse mein bhi utna hi tez chalata hoon. Galti se.']],
kriti:[385,143,Math.PI,'phone',['Final call for flight 420 to Bhatinda!','>Passenger kahan hain?','Wahi toh dhoondh rahi hoon. Final call hai.'],['Hand luggage mein gaay allowed nahi hai. Do baar samjhana pada.']],
ritesh:[-344,52,1.57,'folded',['Pahaad pe chadhna hai? Main guide hoon.','>Jugaadpur mein pahaad kahan hai?','Kachre ka ek hai. View bahut accha hai.'],['Parka mat hasna. Neeche garmi hai, dil mein himalaya hai.']],
saira:[268,149.6,Math.PI,'talk',['Sea facing flat! Do crore! Samundar bas dhai kilometre door!','>Facing toh nahi hua.','Muh uski taraf karke khade ho jao. Facing.'],['EMI chaliis saal ki hai. Paanch peedhiyan khush rahengi.']],
omkar:[-268,-184,Math.PI,'talk',['Warehouse mein 4,212 dabbe hain. Subah 4,213 the.','>Ek kahan gaya?','Wahi poochh raha hoon. Tumhari jeb badi lag rahi hai.'],['Helmet pehno. Dabbe upar se bhi aate hain, neeche se bhi.']],
mira:[-24,30.2,0,'talk',['Ye patthar 900 saal purana hai.','>Aur ye wala?','Ye mera lunch hai. Haath mat lagao.'],['Museum mein sannata hota hai. Log nahi hote, isliye.']],
akash:[263,-98,1.57,'cheer',['Aur ye aaye AMAN! Khel shuru hone se pehle hi thake hue!','>Tum mic ke bina bhi itna zor se bolte ho?','Mic tha. Usne resign kar diya.'],['Aaj ka score: Jugaadpur 0, Gaddhe 14.']],
vera:[281,149.6,Math.PI,'folded',['Tum mere photo pe mooch banaane wale ho kya?','>Nahi. Mooch kisi aur ne banayi. Maine chashma lagaya.','Meri poori zameen pe khade ho. Kiraya do.'],['Main villain nahi hoon. Main visionary hoon jise log samajhte hain.'],N('m14')]};
PEOPLE.vera2=[-79.6,-183.6,.6,'cower',['1,212 bartan ho gaye. 628 baaki hain.','>Kinare pe bhi ragadna, Madam.','Ek din ye tapri bhi khareed lungi! ...Dadi mat batana.'],['Jhaag mein bhi mujhe tower dikhte hain.'],L('m14')];
export const TOTAL=60;
let live={},talkId=0;const kindOf=k=>k==='vera2'?'vera':k;
export const met=()=>Object.keys(G.save.met||{}).length;
function chat(k,n){const P=PEOPLE[k],key=kindOf(k),S=G.save,first=!(S.met||(S.met={}))[key];const ex=P.slice(5).filter(Array.isArray);const c=n.said=(n.said??(first?-1:0))+1;const lines=c===0?P[4]:ex.length?ex[(c-1)%ex.length]:P[4];const id=++talkId;let i=-1;n.busy=true;const old=P[3];
  G.gup=true;G.hudOff=G.noTouch=true;G.tap=()=>{G.nextGup&&G.nextGup()};n.bubT=0;let sd=.45;const next=()=>{if(talkId!==id)return;i++;if(i>=lines.length||n.stop||M.cur||n.gone||G.mode!=='play'||dist2(n,G.player)>9||G.player.dead){n.busy=false;n.stop=false;G.gup=false;G.hudOff=G.noTouch=false;G.tap=null;if(!M.cur){cam.fix=null;cam.yaw=G.player.p.yaw;cam.pitch=.15;snapCam();G.sub=null;G.talking=false}if(!n.gone)n.p.play(old==='cower'?'cower':old);G.nextGup=null;if(i>=lines.length&&first&&!M.cur){S.met[key]=1;const m=met();G.addMoney(40,true);G.toast(`Jaan pehchaan: ${m} / ${TOTAL}. +₹40`);sfx('good',null,.6);if(m===20){G.addMoney(1500);G.tip('20 log jaante hain tujhe! Mohalle ne ₹1,500 ka chanda diya.')}if(m===40){G.addMoney(3000);G.tip('40 log! Ab baal kaatne wala bhi muft mein salah dega. ₹3,000.')}if(m>=TOTAL){G.addMoney(10000);G.showCard('Sab Ka Aman','Poore sheher se jaan pehchaan, inaam ₹10,000',3.4)}G.doSave()}return}
    let t=lines[i],who=key;if(t[0]==='>'){who='aman';t=t.slice(1);G.player.p.talk=1.6}else{n.p.play(old==='cower'?'cower':'talk');n.p.talk=lineTime(t)*.9}sd=-sd;if(!G.player.car){const pp=G.player.p;if(i===0){pp.yaw=Math.atan2(n.x-pp.x,n.z-pp.z);if(!n.p.act||old!=='dance')n.p.yaw=pp.yaw+Math.PI}film.shot(who==='aman'?G.player:n,{side:sd,d:1.9,low:.12});cam.fix.fov=42;n.from=[pp.x,pp.z]}const vd=dur(who,t),T=vd?vd+.4:lineTime(t)+.35;G.sub={who,text:t,t:T+.2};G.talking=true;const vo=speak(who,t,T,play);(who==='aman'?G.player.p:n.p).vo=vo&&vo.level?vo:null;const at=i;later(T,()=>{if(at===i)next()});G.nextGup=next};next()}
let tick=0;export function update(dt){if(G.gup){G.prompt=null;const p=G.player;for(const k in live){const n=live[k];if(n.busy){n.bubT=0;if(I.hit.act&&G.nextGup){I.hit.act=false;G.nextGup();break}if(n.from&&Math.hypot(p.x-n.from[0],p.z-n.from[1])>.8||I.hit.enter){n.stop=true;G.nextGup&&G.nextGup();break}}}}if((tick-=dt)>0)return;tick=.35;const p=G.player;for(const k in PEOPLE){const P=PEOPLE[k],d=Math.hypot(p.x-P[0],p.z-P[1]);let n=live[k];const when=typeof P[6]==='function'?P[6]:typeof P[5]==='function'?P[5]:null;const kind=kindOf(k);const ok=!M.cur&&(!when||when())&&!G.giverWho(kind);
  if(n&&(n.gone||!ok||d>92)){n.pr&&n.pr.remove();n.gone||n.remove();delete live[k];continue}
  if(n&&d<16&&!n.pf){n.pf=1;for(const l of[P[4],...P.slice(5).filter(Array.isArray)])for(const t of l)prefetchLine(t[0]==='>'?'aman':kind,t[0]==='>'?t.slice(1):t)}
  if(n||!ok||d>64)continue;if(!ready(kind)){ensure([kind]);continue}
  const q={x:P[0],z:P[1],y:P[7]};const y=typeof P[7]==='number'?P[7]:null;n=new NPC(kind,P[0],P[1],{keep:true,state:'idle',yaw:P[2],y:y!=null?y+.4:undefined});if(P[3])n.p.play(P[3]);n.god=true;n.untouch=true;n.faceP=n.turnP=true;n.res=true;live[k]=n;n.pr=G.addPrompt({x:()=>n.x,z:()=>n.z,r:2.3,t:'Baat karo: '+(G.nameOf(kind)),i:'act',foot:true,free:true,when:()=>!n.busy||!!G.nextGup,fn:()=>{if(n.busy)G.nextGup&&G.nextGup();else chat(k,n)}})}}
export function clear(){if(G.gup){G.gup=false;G.hudOff=G.noTouch=false;G.tap=null;cam.fix=null;snapCam();G.sub=null;G.talking=false}for(const k in live){const n=live[k];n.pr&&n.pr.remove();n.gone||n.remove()}live={};talkId++;G.nextGup=null}
export const living=()=>live;
