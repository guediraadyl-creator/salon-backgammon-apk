/* horloge : réserve par joueur (minutes x points du match) et délai gratuit à chaque coup, comme en concours.
   En ligne, chaque téléphone ne décompte que le temps de son propre joueur. */
const CLOCKS=[null,{min:2,d:12},{min:1,d:8}];
const CLOCK_OPTS=[[0,'Sans'],[1,'Tournoi'],[2,'Rapide']];
const clockHelp=(c,len)=>CLOCKS[c]?`${CLOCKS[c].min*len} min de réserve par joueur, plus ${CLOCKS[c].d} s gratuites à chaque coup. Temps épuisé : match perdu.`:'Jouez sans limite de temps.';
let asking=null,clkLast=Date.now(),clkSaved=0,clkBeep=0,clkSeen={o:null,k:'',t:0};
const clockOn=()=>!!G&&!!CLOCKS[G.cfg.clock];
const clockKey=()=>`${G.gn}/${G.tn}/${G.offer}/${asking}`;
const clockPlay=()=>G.phase==='roll'||G.phase==='move';
const runner=()=>asking??(G.offer!=null?1-G.offer:G.turn);
function clockInit(){if(clockOn()&&!G.clk){const T=CLOCKS[G.cfg.clock].min*60000*G.cfg.len;G.clk={r:[T,T],k:'',d:0}}}
/* hors ligne, la pendule s'arrête dès qu'on quitte le plateau */
const clockHeld=()=>!isNet()&&(document.hidden||!$('home').hidden||!$('intro').hidden||(!$('veil').hidden&&asking===null)||!!pending||!!held);
function clockTick(){const now=Date.now();let dt=now-clkLast;clkLast=now;if(!clockOn())return;clockInit();
 const c=G.clk,q=runner();
 if(clockPlay()&&ctrl(q)&&!clockHeld()&&!held&&!netPaused()){
  if(!isNet())dt=Math.min(dt,1000);
  const k=clockKey();if(c.k!==k){c.k=k;c.d=CLOCKS[G.cfg.clock].d*1000;dt=0}
  const free=Math.min(c.d,dt);c.d-=free;c.r[q]=Math.max(0,c.r[q]-(dt-free));
  if(c.r[q]<=0){timeUp(q);return}
  const s=Math.ceil(c.r[q]/1000);if(s<=10&&s!==clkBeep){clkBeep=s;click(2400,.05,.15)}
  if(!isNet()&&!busy&&now-clkSaved>3000){clkSaved=now;save('bg.game',G)}
 }
 clockShow()}
const clockText=ms=>{const s=Math.ceil(ms/1000);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
function clockShow(){const c=G.clk;if(!c)return;document.querySelectorAll('.clk').forEach(e=>{const q=+e.dataset.p;let r=c.r[q],d=0;
 if(q===runner()&&clockPlay()){const k=clockKey();
  if(ctrl(q)||netPaused()){d=c.k===k?c.d:0;clkSeen.o=null}
  else{if(clkSeen.o!==c||clkSeen.k!==k)clkSeen={o:c,k,t:Date.now()};const base=c.k===k?c.d:CLOCKS[G.cfg.clock].d*1000,gone=Date.now()-clkSeen.t;d=Math.max(0,base-gone);r=Math.max(0,r-Math.max(0,gone-base))}}
 e.textContent=`⏱ ${clockText(r)}${d>0?' +'+Math.ceil(d/1000):''}`;e.classList.toggle('low',r<30000)})}
function timeUp(l){const w=1-l,pts=G.cfg.len-G.score[w];gen++;busy=false;asking=null;pending=null;dragging=null;close();
 G.score[w]=G.cfg.len;G.phase='over';G.offer=null;sel=null;hintMoves=[];coachHtml='';G.end={w,pts,kind:'Temps écoulé',dropped:false};
 if(isNet())Net.seen();record(w,pts,'Temps écoulé',true);
 say(`Temps écoulé (${NAMES()[l]}). Victoire : ${NAMES()[w]}.`);if(ctrl(w))sparks();ui()}
setInterval(clockTick,250);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clockOn()&&!isNet()&&!busy)save('bg.game',G)});
