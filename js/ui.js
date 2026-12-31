const VERSION='2.1';let BUILD='';
const $=id=>document.getElementById(id);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const plug=n=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins[n];
const save=(k,v)=>{const j=JSON.stringify(v);try{localStorage.setItem(k,j)}catch{}const P=plug('Preferences');if(P)P.set({key:k,value:j}).catch(()=>{})};
const haptic=style=>{const H=plug('Haptics');if(set.vib!==false&&H)H.impact({style}).catch(()=>{})};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let set=Object.assign({theme:'ispahan',colors:{...THEMES.ispahan},sound:true,vib:true,dests:true,coach:false,speed:1},load('bg.set2',{}));
if(!THEMES[set.theme]){set.theme='ispahan';set.colors={...THEMES.ispahan}}
let G,sel=null,gen=0,busy=false,dragging=null,hintMoves=[],coachHtml='';
const isNet=()=>!!G&&G.cfg.mode==='net';
const netPaused=()=>isNet()&&typeof Net!=='undefined'&&!!Net.paused();
const vp=()=>isNet()?G.cfg.me:0;
const ctrl=p=>!isAI(p)&&(!isNet()||p===G.cfg.me);
const NAMES=()=>G.cfg.mode==='ai'?['Vous',['Ordi débutant','Ordi confirmé','Ordi expert'][G.cfg.level]]:(G.cfg.names||['Clair','Foncé']);
const isAI=p=>G.cfg.mode==='ai'&&p===1;
const rnd=()=>{const u=new Uint32Array(1);do crypto.getRandomValues(u);while(u[0]>=4294967292);return 1+u[0]%6};
const wait=ms=>new Promise(r=>setTimeout(r,ms*set.speed));
let ac;function click(f=900,dur=.04,vol=.25,delay=0){if(!set.sound)return;try{ac=ac||new AudioContext();const t=ac.currentTime+delay,b=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.value=f;g.gain.value=vol*3;s.connect(fl).connect(g).connect(ac.destination);s.start(t)}catch{}}
const rattle=()=>{for(let i=0;i<7;i++)click(1800+Math.random()*1500,.03,.18,i*.055+Math.random()*.02)};

/* géométrie : le plateau prend la forme de la place disponible */
let W,H,M=16,TOP,BOT,CW,R,TRAY,BARX,OFFX;
function geom(w,h){W=w;H=h;TOP=36;BOT=H-36;CW=(W-2*M+10)/14;TRAY=M+13*CW+10;BARX=M+6*CW+CW/2;OFFX=TRAY+(CW-10)/2;R=Math.min(29,CW/2-3,(H-2*TOP-56)/20)}
geom(832,760);
const colX=c=>M+c*CW+(c>5?CW:0);
function fit(){const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;const asp=r.width/r.height,clamp=(v,a,b)=>Math.round(Math.min(b,Math.max(a,v)));
 if(asp>1.26)geom(clamp(660*asp,832,1300),660);else geom(832,clamp(832/asp,660,1160));
 const w=Math.min(r.width,r.height*W/H),b=$('box');b.style.width=w+'px';b.style.height=w*H/W+'px';$('board').setAttribute('viewBox',`0 0 ${W} ${H}`)}
function pointGeo(abs){const top=abs>12,c=top?abs-13:12-abs;return{x:colX(c)+CW/2,top,left:colX(c)}}
const toAbs=(p,i)=>p===vp()?i:oth(i);
function pos(p,i,k,n){
 if(i===0)return{x:OFFX,y:p===vp()?BOT-9-k*18:TOP+9+k*18};
 if(i===25)return{x:BARX,y:p===vp()?H/2-66-Math.min(k,4)*30:H/2+66+Math.min(k,4)*30};
 const g=pointGeo(toAbs(p,i)),step=n>5?(R*8)/(n-1):R*2;
 return{x:g.x,y:g.top?TOP+R+2+k*step:BOT-R-2-k*step}}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
let art={key:'',bkey:''};
function atelier(){const C=set.colors,t=THEMES[set.theme],key=set.theme+Object.values(C).join();
 if(art.key!==key){art.key=key;art.ck=[0,1].map(q=>[0,1,2,3].map(v=>paintChecker(t,C['c'+q],C['c'+(1-q)],v+q*4)));
  art.die=[0,1].map(q=>{const n=parseInt(C['c'+q].slice(1),16),light=(n>>16)+(n>>8&255)+(n&255)>420;return[1,2,3,4,5,6].map(v=>paintDie(v,C['c'+q],light?'#2a1508':'#f8e6b0'))})}
 const bkey=key+W+'x'+H;if(art.bkey!==bkey){art.bkey=bkey;paintBoard($('wood'),t,C)}}
const variant=(x,y)=>Math.abs(Math.round(x/CW)+Math.round(y/50))%4;
function checker(p,x,y,v=variant(x,y)){return `<g transform="translate(${x} ${y})"><ellipse cx="2" cy="5" rx="${R}" ry="${R-1}" fill="#000" opacity=".45"/><image href="${art.ck[p][v]}" x="${-R}" y="${-R}" width="${R*2}" height="${R*2}"/></g>`}
function die(v,x,y,p,used,rot){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1.12)" opacity="${used?.4:1}"><ellipse cx="4" cy="14" rx="30" ry="22" fill="#000" opacity=".4"/><image href="${art.die[p][v-1]}" x="-27" y="-29" width="54" height="59"/></g>`}
function draw(hide){
 atelier();
 const C=set.colors,s=G.s,p=G.turn,view=G.cfg.mode==='two'?p:0,me=vp();let h='';
 for(let a=1;a<=24;a++){const g=pointGeo(a);h+=`<text x="${g.x}" y="${g.top?TOP-10:BOT+24}" font-size="19" font-family="'Cormorant Garamond',serif" font-weight="700" fill="#f1d68e" text-anchor="middle">${view===0?a:oth(a)}</text>`}
 for(let q=0;q<2;q++)for(let i=0;i<=25;i++){let n=s[q][i];if(hide&&hide.p===q&&hide.i===i)n--;
  if(i===0){for(let k=0;k<n;k++){const c=pos(q,0,k,n),w=CW-16;h+=`<rect x="${c.x-w/2}" y="${c.y-8}" width="${w}" height="15" rx="6" fill="${C['c'+q]}" stroke="#e8c675" stroke-width="1.2"/><rect x="${c.x-w/2+3}" y="${c.y-5}" width="${w-6}" height="3" rx="1.5" fill="#fff" opacity=".35"/>`}continue}
  const show=i===25?Math.min(n,5):n;
  for(let k=0;k<show;k++){const c=pos(q,i,k,show);h+=checker(q,c.x,c.y,(i+k*3+q)%4);
   if(k===show-1&&(i===25&&n>1||n>6))h+=`<text x="${c.x}" y="${c.y+7}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${n}</text>`}}
 if(G.cfg.len>1&&V().cube){const y=G.owner===null?H/2:G.owner===me?BOT-30:TOP+30;h+=`<g transform="translate(${BARX} ${y})"><rect x="-21" y="-17" width="44" height="44" rx="9" fill="#000" opacity=".5"/><rect x="-22" y="-22" width="44" height="44" rx="9" fill="#2a1710" stroke="#e8c675" stroke-width="2.5"/><text y="8" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-size="25" font-weight="700" fill="#f6dc93">${G.cube===1?64:G.cube}</text></g>`}
 if(G.phase==='open'){if(G.open)h+=die(G.open[me],colX(9),H/2,me,0,-9)+die(G.open[1-me],colX(3),H/2,1-me,0,11)}
 else if(G.roll){const [a,b]=G.roll,left=G.left.slice(),use=v=>{const k=left.indexOf(v);if(k<0)return true;left.splice(k,1);return false};
  const cx=p===me?colX(9):colX(3),list=faces(a,b),sp=list.length>2?66:82;
  list.forEach((v,k)=>h+=die(v,cx+(k-(list.length-1)/2)*sp,H/2,p,use(v),busy&&ctrl(p)?Math.random()*60-30:(k%2?9:-7)))}
 if(ctrl(p)&&G.phase==='move'&&!busy){
  const src=new Set(G.legal.map(m=>m.from));
  if(sel===null&&set.dests)for(const i of src){const n=s[p][i],show=i===25?Math.min(n,5):n,c=pos(p,i,show-1,show);h+=`<circle class="glow" cx="${c.x}" cy="${c.y}" r="${R+2}" fill="none" stroke="#ffe08a" stroke-width="3.5"/>`}
  if(sel!==null){const n=s[p][sel],show=sel===25?Math.min(n,5):n;if(n){const c=pos(p,sel,show-1,show);h+=`<circle cx="${c.x}" cy="${c.y}" r="${R+4}" fill="none" stroke="#fff4c4" stroke-width="5" style="filter:drop-shadow(0 0 8px #ffc94d)"/>`}
   if(set.dests)for(const to of reach(sel).keys()){const k=s[p][to],c=pos(p,to,to===0?k:Math.min(k,4),Math.min(k+1,5));h+=to===0?`<rect class="glow" x="${TRAY}" y="${p===me?H/2+8:TOP}" width="${CW-10}" height="${H/2-TOP-8}" fill="#ffd36b55" stroke="#ffe08a" stroke-width="3"/>`:`<circle class="glow" cx="${c.x}" cy="${c.y}" r="${R-3}" fill="#ffd36b66" stroke="#fff4c4" stroke-width="3"/>`}}}
 for(const m of hintMoves){const a=pos(p,m.from,0,1),b=pos(p,m.to,0,1);if(m.to===0)b.y=p===me?BOT-120:TOP+120;const d=`M${a.x} ${a.y}Q${(a.x+b.x)/2} ${H/2} ${b.x} ${b.y}`;h+=`<path d="${d}" fill="none" stroke="#000a" stroke-width="10" stroke-linecap="round"/><path class="glow" d="${d}" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 12"/><circle cx="${b.x}" cy="${b.y}" r="12" fill="#ffe08a" stroke="#4a2c05" stroke-width="3"/>`}
 $('board').innerHTML=h;
}
function reach(from){const out=new Map();(function go(s,at,left,path){const ls=path.length?legal(s,G.turn,left,false):G.legal;
 for(const m of ls)if(m.from===at){const pa=path.concat(m);if(!out.has(m.to)||out.get(m.to).length>pa.length)out.set(m.to,pa);if(m.to>0)go(apply(s,G.turn,m),m.to,without(left,m.die),pa)}})(G.s,from,G.left,[]);return out}

const duoNow=()=>!!G&&G.cfg.mode==='two'&&!matchMedia('(orientation:landscape)').matches;
function zones(){const app=$('app'),duo=duoNow(),two=!!G&&G.cfg.mode==='two',top1=two&&G.turn===1&&G.phase!=='open'&&G.phase!=='over';
 app.classList.toggle('duo',duo);app.classList.toggle('two',two);app.classList.toggle('turn1',top1);app.classList.toggle('face',set.face!==false);
 if(duo){$('zone1').prepend($('pl1'));$('bottom').prepend($('pl0'))}else{$('top').prepend($('pl0'));$('top').append($('score'),$('pl1'))}
 $('zone1').hidden=!duo}
function actionList(){const p=G.turn,l=[],add=(t,fn,go,dis)=>l.push({t,fn,go,dis});
 if(netPaused()&&G.phase!=='over')add('Reprendre',()=>Net.pause(),1);
 else if(G.phase==='open'){if(ctrl(0))add('Lancer',openingRoll,1,busy)}
 else if(G.phase==='over'){if(Math.max(...G.score)<G.cfg.len){if(ctrl(0))add('Suivante',nextGame,1)}else if(isNet())add('Salon',()=>Net.lobby(),1);else if(G.cfg.tour!==undefined)add('Tournoi',showTour,1);else add('Rejouer',()=>newMatch(G.cfg),1);add('Accueil',showHome)}
 else if(ctrl(p)){
  if(G.phase==='roll'&&!(isNet()&&G.offer!=null)){add('Lancer',doRoll,1,busy);if(canDouble(p))add(`Doubler ×${G.cube*2}`,offerDouble,0,busy)}
  if(G.phase==='move'){add('Valider',endTurn,1,busy||G.legal.length>0);add('Annuler',undo,0,busy||!G.hist.length);add('Conseil',hint,0,busy||G.legal.length>0||!G.hist.length)}
 }
 return l}
function fill(el,list){el.innerHTML='';for(const x of list){const b=document.createElement('button');b.textContent=x.t;if(x.go)b.className='go';b.disabled=!!x.dis;b.onclick=x.fn;el.appendChild(b)}}
function ui(){
 const n=NAMES(),p=G.turn,me=vp(),duo=duoNow();atelier();zones();
 for(const k of [0,1]){const q=k?1-me:me,e=$('pl'+k);e.className='pl'+(q===p&&G.phase!=='over'?' act':'');e.innerHTML=`<img alt="" src="${art.ck[q][0]}"><span><b>${esc(n[q])}</b><small>${duo&&G.cfg.len>1?G.score[q]+'/'+G.cfg.len+' · ':''}${pips(G.s[q])} pips</small>${clockOn()&&!isAI(q)?`<em class="clk" data-p="${q}"></em>`:''}</span>`}
 $('score').innerHTML=`${G.score[me]}–${G.score[1-me]}<small>${G.cfg.len===1?'1 partie':'en '+G.cfg.len}${G.crawford&&V().cube?' · Crawford':''}${vid()==='bg'?'':'<br>'+V().n.split(' ·')[0]}</small>`;
 const list=actionList(),shared=G.phase==='open'||G.phase==='over';
 fill($('actions'),!duo||shared||p===0?list:[]);fill($('actions1'),duo&&(shared||p===1)?list:[]);
 $('coach').hidden=!coachHtml;$('coach').innerHTML=coachHtml?`<button class="x" aria-label="Fermer le conseil">✕</button>`+coachHtml:'';
 if(coachHtml){$('coach').querySelector('.x').onclick=()=>{coachHtml='';hintMoves=[];coachKeep=false;if(held)dropHold();else ui()};if($('mTry'))$('mTry').onclick=coachTry}
 clockInit();if(clockOn())clockShow();
 if(typeof Net!=='undefined')Net.badge();
 draw();persist();
}
const say=t=>{$('msg').textContent=t;$('msg1').textContent=t};
const persist=()=>{if(!G||busy)return;if(isNet())Net.publish();else save('bg.game',G)};
function newMatch(cfg){hideHome();pending=null;if(cfg.mode!=='net')Net.detach();gen++;busy=false;G={cfg,score:[0,0],crawfordDone:false,crawford:false};nextGame()}
function nextGame(){gen++;busy=false;coachKeep=false;dropHold();G.gn=(G.gn||0)+1;G.tn=(G.tn||0)+1;G.moves=[];G.offer=null;G.end=null;
 if(G.cfg.len>1&&!G.crawfordDone&&G.score.some(x=>x===G.cfg.len-1)){G.crawford=true;G.crawfordDone=true}else G.crawford=false;
 asking=null;clockInit();
 Object.assign(G,{s:[V().start(),V().start()],turn:0,cube:1,owner:null,phase:'open',roll:null,left:[],hist:[],legal:[],open:null,start:null});
 sel=null;hintMoves=[];coachHtml='';say('Chacun lance un dé : le plus fort commence.');ui()}
async function openingRoll(){const g=gen;busy=true;ui();rattle();let a,b;
 do{a=rnd();b=rnd();G.open=[a,b];draw();if(a===b){say(`Égalité ${a}-${b}, on relance.`);await wait(900);if(g!==gen)return;rattle()}}while(a===b);
 say(`${NAMES()[0]} : ${a} · ${NAMES()[1]} : ${b}`);await wait(1100);if(g!==gen)return;
 G.turn=a>b?0:1;busy=false;
 if(!V().reroll){startMoves([a,b]);return}
 G.phase='roll';G.hist=[];if(isAI(G.turn)){say(`${NAMES()[1]} commence.`);ui();aiTurn()}else{say(G.cfg.mode==='ai'?'Vous commencez : lancez les deux dés.':`${NAMES()[G.turn]} commence.`);ui()}}
async function doRoll(){const g=gen;busy=true;coachHtml='';coachKeep=false;ui();rattle();haptic('MEDIUM');G.phase='move';
 for(let i=0;i<8;i++){G.roll=[rnd(),rnd()];G.left=faces(...G.roll);draw();await wait(60);if(g!==gen)return}
 busy=false;startMoves([rnd(),rnd()])}
function startMoves([a,b]){G.phase='move';G.roll=[a,b];G.left=faces(a,b);G.s=fresh(G.s,G.turn,G.left);G.hist=[];G.moves=[];G.start=clone(G.s);sel=null;hintMoves=[];
 G.legal=legal(G.s,G.turn,G.left,true);
 const who=NAMES()[G.turn],txt=a===b?`double ${a}`:`${a}-${b}`;
 if(isAI(G.turn)){say(`${who} joue ${txt}…`);ui();aiMove();return}
 say(`${who} : ${txt}`);ui();autoPass()}
async function autoPass(){if(G.phase!=='move'||G.legal.length||G.moves?.length||!ctrl(G.turn))return;
 const g=gen,who=NAMES()[G.turn],txt=G.roll[0]===G.roll[1]?`double ${G.roll[0]}`:G.roll.join('-');
 busy=true;ui();say(`${who} : ${txt}, aucun coup possible. Le tour passe.`);await new Promise(r=>setTimeout(r,2200));if(g!==gen)return;
 busy=false;endTurn();say(`${who} ne pouvait pas jouer (${txt}). ${G.cfg.mode==='ai'?'':'Au tour de '+NAMES()[G.turn]+'.'}`)}
async function animate(p,m){const n=G.s[p][m.from],a=pos(p,m.from,(m.from===25?Math.min(n,5):n)-1,m.from===25?Math.min(n,5):n),k=G.s[p][m.to],b=pos(p,m.to,m.to===0?k:(m.hit?0:k),m.hit?1:k+1);
 const g=gen;draw({p,i:m.from});const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=checker(p,0,0);$('board').appendChild(el);
 const dur=(matchMedia('(prefers-reduced-motion:reduce)').matches?1:320*set.speed),t0=performance.now();
 await new Promise(res=>{const f=t=>{const u=Math.min(1,(t-t0)/dur),e=u*u*(3-2*u);el.setAttribute('transform',`translate(${a.x+(b.x-a.x)*e} ${a.y+(b.y-a.y)*e}) scale(${1+Math.sin(u*Math.PI)*.2})`);u<1&&g===gen?requestAnimationFrame(f):res()};requestAnimationFrame(f);setTimeout(res,dur+400)});
 click(m.hit?500:1100,.06,.3);haptic(m.hit?'HEAVY':'LIGHT')}
async function play(path,anim=true){const g=gen;busy=true;hintMoves=[];sel=null;
 for(const m of path){if(anim)await animate(G.turn,m);else{click(m.hit?500:1100,.06,.3);haptic(m.hit?'HEAVY':'LIGHT')}if(g!==gen)return;
  G.hist.push({s:clone(G.s),left:G.left.slice()});G.s=apply(G.s,G.turn,m);G.left=without(G.left,m.die);G.moves.push(m);draw();if(isNet())Net.publish(true)}
 G.legal=legal(G.s,G.turn,G.left,false);busy=false;
 if(G.s[G.turn][0]===15){finish(G.turn);return}
 if(ctrl(G.turn)){if(!G.legal.length)say('Coup terminé : validez ou annulez.');ui()}}
function undo(){const h=G.hist.shift();if(!h)return;G.s=h.s;G.left=h.left;G.hist=[];G.moves=[];sel=null;G.legal=legal(G.s,G.turn,G.left,true);coachHtml='';ui()}
async function endTurn(){if(held||netPaused())return;coachHtml='';hintMoves=[];
 if(set.coach&&!isAI(G.turn)&&G.moves.length){review();
  if(isNet())coachKeep=true;
  else{const g=gen;busy=true;say('Lisez l’avis du coach, puis fermez la bulle.');ui();await new Promise(ok=>held=ok);if(g!==gen)return;busy=false;coachHtml=''}}
 G.turn=1-G.turn;G.tn=(G.tn||0)+1;G.moves=[];G.phase='roll';G.hist=[];sel=null;hintMoves=[];
 if(isAI(G.turn)){ui();aiTurn()}else{say(G.cfg.mode!=='ai'?`Au tour de ${NAMES()[G.turn]}.`:'À vous de lancer.');ui()}}
async function aiTurn(){const g=gen;await wait(500);if(g!==gen)return;
 if(canDouble(1)&&G.cfg.level>0){const w=winProb(G.s,1);if(w>.7&&w<(G.score[0]+G.cube*2>=G.cfg.len?.9:.83)){offerDouble();return}}
 doRoll()}
async function aiMove(){const g=gen;await wait(550);if(g!==gen)return;
 const lv=G.cfg.level,dice=G.left;let choice;
 if(lv===2)choice=rankDeep(G.s,1,dice)[0];
 else{const noise=lv===0?38:6;choice=rank(G.s,1,dice).map(c=>({...c,v:c.score+(Math.random()-.5)*noise*2})).sort((a,b)=>b.v-a.v)[0]}
 if(!choice||!choice.moves.length){say(`${NAMES()[1]} ne peut pas jouer. À vous.`)}
 else{await play(choice.moves);if(g!==gen||G.phase==='over')return;say(`${G.roll.join('-')} : ${notation(G.start,1,choice.moves)}. À vous.`);await wait(250)}
 if(g!==gen)return;G.turn=0;G.phase='roll';G.hist=[];ui()}
function canDouble(p){return !!V().cube&&G.offer==null&&G.cfg.len>1&&!G.crawford&&(G.owner===null||G.owner===p)&&G.score[p]+G.cube<G.cfg.len&&G.cube<64}
function offerDouble(){const p=G.turn,q=1-p,v=G.cube*2;
 const take=()=>{asking=null;G.cube=v;G.owner=q;close();say(`Double accepté : la partie vaut ${v}.`);ui();if(isAI(p))doRoll()};
 const drop=()=>{asking=null;close();finish(p,true)};
 if(isAI(q)){if(winProb(G.s,p)<.76)take();else drop();return}
 if(isNet()){G.offer=p;say(`Vous proposez de doubler. ${NAMES()[q]} réfléchit…`);ui();return}
 asking=q;
 modal(`${esc(NAMES()[p])} propose de doubler`,`<p>La partie passerait à ${v} points. Refuser fait perdre ${G.cube} point${G.cube>1?'s':''}.</p>`+(set.coach?`<p class="lab">Vos chances estimées : environ ${Math.round((1-winProb(G.s,p))*100)} %. Sous 25 %, refusez en général.</p>`:'')+`<div class="seg"><button id="mT" class="go">Accepter</button><button id="mD">Refuser</button></div>`,false);
 if(q===1&&G.cfg.mode==='two'&&set.face!==false)$('sheet').style.transform='rotate(180deg)';
 $('mT').onclick=take;$('mD').onclick=drop}
function finish(w,dropped){gen++;busy=false;const l=1-w,s=G.s;let mult=1,kind='Partie';
 if(!dropped&&V().gam>1&&s[l][0]===0){mult=2;kind=vid()==='bg'?'Gammon':'Mars';if(V().triple&&(s[l][25]||s[l].slice(19,25).some(x=>x))){mult=3;kind='Backgammon'}}
 const pts=mult*G.cube;G.score[w]+=pts;G.phase='over';sel=null;hintMoves=[];coachHtml='';
 const end=G.score[w]>=G.cfg.len;
 G.offer=null;G.end={w,pts,kind,dropped:!!dropped};if(isNet())Net.seen();
 record(w,pts,kind,end);
 say(`${dropped?'Double refusé. ':''}${kind} pour ${NAMES()[w]} : ${pts} point${pts>1?'s':''}.${end&&G.cfg.len>1?' Match gagné !':''}`);
 [0,1,2].forEach(i=>click(700+i*350,.12,.25,i*.12));if(ctrl(w))sparks();ui()}
function notation(start,p,moves){const c=[];let s=start;for(const m of moves){c.push({f:m.from,t:m.to,hit:m.to>0&&V().hit&&s[1-p][oth(m.to)]===1});s=apply(s,p,m)}
 for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)if(c[i].t===c[j].f&&!c[i].hit){c[i].t=c[j].t;c[i].hit=c[j].hit;c.splice(j,1);j=i}
 const m=new Map();for(const x of c){const k=(x.f===25?'barre':x.f)+'/'+(x.t===0?'sorti':x.t)+(x.hit?'*':'');m.set(k,(m.get(k)||0)+1)}
 return[...m].map(([k,n])=>n>1?`${k}(${n})`:k).join(' ')}
function why(before,p,t){const a=before[p],b=t.state[p],r=[];
 const made=[];for(let i=1;i<=24;i++)if(b[i]>=2&&a[i]<2)made.push(i);
 if(made.length)r.push('construit la flèche '+made.join(' et '));
 if(t.state[1-p][25]>before[1-p][25])r.push('frappe un pion adverse');
 if(b[0]>a[0])r.push(`sort ${b[0]-a[0]} pion${b[0]-a[0]>1?'s':''}`);
 if(!V().hit){if(b[24]<a[24])r.push('libère la case de départ');if(!r.length)r.push('garde des flèches devant l’adversaire');return r.join(', ')}
 const back=x=>x.slice(19,26).reduce((q,v)=>q+v,0);if(back(b)<back(a))r.push('fait avancer vos pions arrière');
 if(contact(t.state)){const h=hitChance(t.state,p);r.push(h===0?'ne laisse aucun pion exposé':`laisse environ ${Math.round(h*100)} % de risque d’être frappé`)}
 else r.push('répartit au mieux vos pions pour la course');
 return r.join(', ')}
let held=null,coachKeep=false;
const dropHold=()=>{if(held){const f=held;held=null;f()}};
/* compare le coup joué à celui du coach */
function judge(){const p=G.turn,r=rankDeep(G.start,p,faces(...G.roll),8),k=skey(G.s),best=r[0];
 const mine=r.find(c=>skey(c.state)===k),gap=mine?best.deep-mine.deep:Math.max(8,best.score-evaluate(G.s,p));
 return{p,best,gap,verdict:gap<1.5?'Excellent coup':gap<6?'Bon coup':gap<15?'Imprécision':'Erreur'}}
function advice(){const j=judge(),{p,best}=j;
 return{...j,html:`<h2>${j.verdict}</h2><p>Votre coup, ${notation(G.start,p,G.moves)} : il ${why(G.start,p,{state:G.s})}.</p>`+(j.gap<1.5?'<p>C’est ce que le coach aurait joué.</p>':`<p>Le coach préfère ${notation(G.start,p,best.moves)} : il ${why(G.start,p,best)}.</p>`)}}
function hint(){const a=advice();hintMoves=[];sel=null;coachHtml=a.html+(a.gap<1.5?'':'<button class="go" id="mTry">Reprendre et essayer ce coup</button>');
 coachTry=()=>{const t=notation(G.start,a.p,a.best.moves);undo();hintMoves=a.best.moves;coachHtml=`<h2>Essayez : ${t}</h2><p>Suivez les flèches.</p>`;ui()};ui()}
let coachTry=null;
function review(){coachHtml=advice().html+(isNet()?'':'<p class="lab">Fermez cette bulle (✕) pour passer la main.</p>')}

function hitZone(e){const r=$('board').getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,p=G.turn;
 if(x>=M+CW*13)return 0;if(x>=M+CW*6&&x<M+CW*7)return 25;
 const c=Math.floor((x-M)/CW),col=c>6?c-1:c;if(col<0||col>11)return null;const abs=y<H/2?13+col:12-col;return p===vp()?abs:oth(abs)}
function tryMove(to){const path=reach(sel).get(to);if(!path)return false;coachHtml='';$('coach').hidden=true;play(path,!dragging);return true}
$('board').addEventListener('pointerdown',e=>{if(!G||G.phase!=='move'||busy||!ctrl(G.turn)||netPaused())return;const z=hitZone(e);if(z===null)return;
 const isSrc=G.legal.some(m=>m.from===z);
 if(sel!==null&&z!==sel&&tryMove(z))return;
 if(isSrc){const again=sel===z;sel=z;hintMoves=[];dragging={x:e.clientX,y:e.clientY,again,el:null};draw();try{$('board').setPointerCapture(e.pointerId)}catch{}}
 else{sel=null;draw()}});
$('board').addEventListener('pointermove',e=>{if(!dragging||sel===null)return;if(!dragging.el){if(Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<8)return;draw({p:G.turn,i:sel});const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.innerHTML=checker(G.turn,0,0);$('board').appendChild(el);dragging.el=el}
 const r=$('board').getBoundingClientRect();dragging.el.setAttribute('transform',`translate(${(e.clientX-r.left)*W/r.width} ${(e.clientY-r.top)*H/r.height}) scale(1.3)`)});
$('board').addEventListener('pointerup',e=>{if(!dragging)return;const d=dragging;
 if(d.el){const z=hitZone(e);if(!(z!==null&&tryMove(z)))draw();dragging=null;return}
 dragging=null;
 if(d.again&&sel!==null){const m=G.legal.filter(m=>m.from===sel).sort((a,b)=>b.die-a.die)[0];if(m){coachHtml='';play([m])}}});
$('board').addEventListener('pointercancel',()=>{dragging=null;draw()});

/* fenêtres : « Fermer » reste en haut, loin des touches Android */
function modal(title,html,closable=true){$('sheet').style.transform='';const same=$('sheet').dataset.t===title&&!$('veil').hidden,y=$('body').scrollTop;
 $('sheet').dataset.t=title;$('mTitle').textContent=title;$('body').innerHTML=html;$('mX').hidden=!closable;$('veil').hidden=false;$('veil').dataset.c=closable?1:'';$('body').scrollTop=same?y:0}
function close(){$('veil').hidden=true}
$('mX').onclick=close;
$('veil').onclick=e=>{if(e.target===$('veil')&&$('veil').dataset.c)close()};
const seg=(name,opts,val)=>`<div class="seg" data-n="${name}">${opts.map(([v,t])=>`<button data-v="${v}" aria-pressed="${v==val}">${t}</button>`).join('')}</div>`;
const ODD=Array.from({length:13},(_,k)=>2*k+1),STEP=52;
const wheel=(name,val)=>`<div class="wheel" data-w="${name}" data-v="${val}"><button class="stp" data-s="-1" aria-label="Moins de points">−</button><div class="drum"><div class="track">${ODD.map(v=>`<button data-p="${v}">${v}</button>`).join('')}</div></div><button class="stp" data-s="1" aria-label="Plus de points">+</button></div>`;
function wireWheels(obj,after){$('body').querySelectorAll('[data-w]').forEach(el=>{const t=el.querySelector('.track'),items=[...t.children];let cur=Math.max(0,ODD.indexOf(+el.dataset.v));
 const mark=k=>items.forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
 const pick=k=>{if(k===cur)return;cur=k;obj[el.dataset.w]=ODD[k];mark(k);click(2600,.02,.08);after&&after()};
 const go=k=>{k=Math.max(0,Math.min(ODD.length-1,k));pick(k);t.scrollTo({left:k*STEP,behavior:'smooth'})};
 mark(cur);t.scrollLeft=cur*STEP;let hold=0;
 t.addEventListener('scroll',()=>{if(Date.now()<hold)return;pick(Math.max(0,Math.min(ODD.length-1,Math.round(t.scrollLeft/STEP))))});
 items.forEach((b,k)=>b.onclick=()=>{hold=Date.now()+500;go(k)});el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{hold=Date.now()+500;go(cur+ +b.dataset.s)})})}
function wire(obj,after){$('body').querySelectorAll('.seg[data-n]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{obj[g.dataset.n]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));after&&after()}))}
const versionText=()=>`Version ${VERSION}${BUILD?' ('+BUILD+')':''}`;
const variantPick=val=>`<div class="seg quick" data-n="v">${Object.entries(VARIANTS).map(([k,x])=>`<button data-v="${k}" aria-pressed="${k===val}">${x.n}</button>`).join('')}</div><p class="lab">${VARIANTS[val].short} <i>${VARIANTS[val].from}.</i></p>`;
function showNew(pick){const c={v:typeof pick==='string'?pick:vid(),mode:isNet()?'ai':G.cfg.mode,level:G.cfg.level||0,len:G.cfg.len,clock:G.cfg.clock||0},names=load('bg.names',['Joueur 1','Joueur 2']);
 const show=()=>{modal('Nouvelle partie',`<div class="lab">Jeu</div>${variantPick(c.v)}<button id="mRules">Règles de ce jeu</button><div class="lab">Adversaire</div>${seg('mode',[['ai','Ordinateur'],['two','À deux']],c.mode)}`+
 (c.mode==='ai'?`<div class="lab">Niveau</div>${seg('level',[[0,'Débutant'],[1,'Confirmé'],[2,'Expert']],c.level)}`:`<input id="n0" maxlength="14" value="${esc(names[0])}" aria-label="Joueur 1"><input id="n1" maxlength="14" value="${esc(names[1])}" aria-label="Joueur 2">`)+
 `<div class="lab">Match en combien de points ?</div>${wheel('len',c.len)}<p class="lab">Faites tourner la molette (1 à 25). ${VARIANTS[c.v].cube?'Le videau (doubler) sert à partir de 3 points.':''}</p><div class="lab">Horloge</div>${seg('clock',CLOCK_OPTS,c.clock)}<p class="lab" id="ch">${clockHelp(c.clock,c.len)}</p><button class="go" id="mGo">Commencer</button>`);
 wire(c,show);wireWheels(c,()=>$('ch').textContent=clockHelp(c.clock,c.len));$('mRules').onclick=()=>{showRules(c.v);$('body').insertAdjacentHTML('afterbegin','<button class="go" id="mBack">Revenir à la nouvelle partie</button>');$('mBack').onclick=show};
 if(c.mode==='two')[0,1].forEach(i=>$('n'+i).oninput=e=>names[i]=e.target.value);
 $('mGo').onclick=()=>{close();if(c.mode==='two'){c.names=names.map((n,i)=>n.trim()||'Joueur '+(i+1));save('bg.names',c.names)}save('bg.cfg',c);const k=keep();newMatch(c);if(k)say('La partie précédente est mise de côté : vous la retrouverez à l’accueil.')}};show()}
function thumb(k,colors){const t={...THEMES[k],...colors},w=W,h=H,c=cv(208,190),x=c.getContext('2d');geom(832,760);const big=cv(10,10);paintBoard(big,t,t,.5);x.drawImage(big,0,0,208,190);
 const sc=208/832;for(const[q,a,n]of[[0,13,4],[1,12,4],[0,6,5],[1,19,5]]){const g=pointGeo(a),img=paintChecker(t,t['c'+q],t['c'+(1-q)],q,true);for(let i=0;i<n;i++)x.drawImage(img,(g.x-25)*sc,(g.top?TOP+2+i*50:BOT-52-i*50)*sc,50*sc,50*sc)}
 geom(w,h);return c.toDataURL('image/jpeg',.85)}
const thumbs=load('bg.thumbs1',{});
let thumbing=false;
function makeThumbs(){if(thumbing)return;const k=Object.keys(THEMES).find(k=>!thumbs[k]);if(!k){save('bg.thumbs1',thumbs);return}
 thumbing=true;setTimeout(()=>{thumbing=false;if(busy){makeThumbs();return}thumbs[k]=thumb(k);const e=document.querySelector(`[data-t="${k}"] img`);if(e)e.src=thumbs[k];makeThumbs()},120)}
function showSets(){const mine=load('bg.boards',[]);
 modal('Vos coffrets',`<div class="sets">${Object.entries(THEMES).map(([k,v])=>`<button data-t="${k}" aria-pressed="${!set.mine&&k===set.theme}"><img alt="" ${thumbs[k]?`src="${thumbs[k]}"`:''}>${v.n}</button>`).join('')}</div>`+
 (mine.length?`<div class="lab">Mes plateaux</div><div class="sets">${mine.map(b=>`<button data-u="${b.id}" aria-pressed="${set.mine===b.id}"><img alt="" src="${b.img}">${esc(b.n)}</button>`).join('')}</div>`:'')+
 (mine.some(b=>b.id===set.mine)?'<button id="mDel">Supprimer ce plateau enregistré</button>':'')+
 `<div class="lab">Retoucher les couleurs</div>`+[['frame','Bois du coffret'],['felt','Fond de jeu'],['p1','Flèches, teinte 1'],['p2','Flèches, teinte 2'],['c0','Pions clairs / les vôtres'],['c1','Pions adverses']].map(([k,t])=>`<label class="opt">${t}<input type="color" id="k_${k}" value="${set.colors[k]}"></label>`).join('')+
 `<p class="lab">Donnez un nom à vos retouches pour les retrouver.</p><input id="bName" maxlength="18" placeholder="Nom de mon plateau" aria-label="Nom de mon plateau"><button id="bSave">Enregistrer ce plateau</button><p class="err" id="bErr"></p>`+
 [['dests','Montrer les coups possibles'],['coach','Coach : commenter mes coups'],['sound','Sons'],['vib','Vibrations'],['face','À deux : face à face']].map(([k,t])=>`<label class="opt">${t}<input type="checkbox" id="o_${k}" ${set[k]||(k==='face'&&set[k]!==false)?'checked':''}></label>`).join('')+`<div class="lab">Vitesse</div>${seg('speed',[[1.7,'Posée'],[1,'Normale'],[.45,'Rapide']],set.speed)}`);
 const use=()=>{save('bg.set2',set);ui();showSets()};
 $('body').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;set.theme=k;set.mine=null;set.colors={...THEMES[k]};use()});
 $('body').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const p=mine.find(x=>x.id===+b.dataset.u);set.theme=p.theme;set.mine=p.id;set.colors={...p.colors};use()});
 $('bSave').onclick=()=>{const name=$('bName').value.trim();if(!name){$('bErr').textContent='Écrivez d’abord un nom.';return}
  const old=mine.find(x=>x.n.toLowerCase()===name.toLowerCase());if(!old&&mine.length>=12){$('bErr').textContent='12 plateaux au maximum : supprimez-en un.';return}
  const p={id:old?old.id:Date.now(),n:name,theme:set.theme,colors:{...set.colors},img:thumb(set.theme,set.colors)};
  save('bg.boards',old?mine.map(x=>x===old?p:x):[...mine,p]);set.mine=p.id;use()};
 if($('mDel')){let armed=false;$('mDel').onclick=e=>{if(!armed){armed=true;e.target.textContent='Toucher encore pour supprimer';return}save('bg.boards',mine.filter(x=>x.id!==set.mine));set.mine=null;use()}}
 wire(set,()=>{save('bg.set2',set);ui()});makeThumbs();
 if(window.Capacitor){$('body').insertAdjacentHTML('beforeend','<button id="mCompat">Affichage compatible (écran qui clignote)</button>');$('mCompat').onclick=compat}
 for(const k of ['frame','felt','p1','p2','c0','c1'])$('k_'+k).onchange=e=>{set.colors[k]=e.target.value;set.mine=null;save('bg.set2',set);ui();$('body').querySelectorAll('[data-t],[data-u]').forEach(x=>x.setAttribute('aria-pressed',false));$('mDel')&&$('mDel').remove()};
 for(const k of ['dests','coach','sound','vib','face'])$('o_'+k).onchange=e=>{set[k]=e.target.checked;save('bg.set2',set);ui()}}
function showRules(k){k=VARIANTS[k]?k:vid();const x=VARIANTS[k];modal('Règles',`<div class="seg quick" data-n="r">${Object.entries(VARIANTS).map(([i,y])=>`<button data-v="${i}" aria-pressed="${i===k}">${y.n}</button>`).join('')}</div><p class="champ">${x.n}</p><p class="lab ver">${x.from}</p>${x.rules.map(t=>`<p>${t}</p>`).join('')}
<p><b>Conseil.</b> Jouez d’abord vos pions, puis touchez « Conseil » : il compare votre coup au sien, et vous pouvez recommencer.</p>
<p><b>Jouer.</b> Touchez un pion puis sa destination, ou faites-le glisser. Toucher deux fois le même pion joue le plus grand dé.</p>
<p><b>Horloge</b> (au choix). Réserve de temps pour tout le match et court délai gratuit à chaque coup. La réserve épuisée fait perdre le match.</p>`);
 $('body').querySelectorAll('[data-n=r] button').forEach(b=>b.onclick=()=>showRules(b.dataset.v))}
function showWorld(){modal('Jeux du monde',`<p class="lab">Même plateau, mais chaque peuple a son placement et ses règles.</p>`+Object.entries(VARIANTS).map(([k,x])=>`<div class="trk"><button class="wide" data-g="${k}">${x.n}<small>${x.from}</small><small>${x.short}</small></button><button data-i="${k}" aria-label="Règles : ${x.n}">?</button></div>`).join(''));
 $('body').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>showNew(b.dataset.g));$('body').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>showRules(b.dataset.i))}
function sparks(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<60;i++){const d=document.createElement('i');d.className='spark';d.style.cssText=`left:${Math.random()*100}%;top:-14px;--dx:${Math.random()*120-60}px;animation-delay:${Math.random()*.9}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),3600)}}
