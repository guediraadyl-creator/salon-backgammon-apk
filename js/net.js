/* jeu en ligne : un salon = un code. Les téléphones lisent et écrivent dans une base Firebase (API REST et flux temps réel). */
const Net=(()=>{
const LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',TITLE='Jouer en ligne';
const rand=n=>{const u=new Uint32Array(n);crypto.getRandomValues(u);return[...u].map(x=>LETTERS[x%32]).join('')};
let pid=load('bg.pid',null);if(!pid){pid=rand(12);save('bg.pid',pid)}
const LOBBY='PRESE0';
let hall=null,hes=null,beat=null,asked=0,code=null,room=null,es=null,mi=null,synced='',rev=0,chain=Promise.resolve(),queue=[],applying=false,online=true,error='',joined=false,auto=false,draft={v:'bg',len:3,tlen:1,type:'rr',clock:0};
const server=()=>(SERVEUR||load('bg.srv','')).replace(/\/+$/,'');
const valid=u=>/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(u);
const url=path=>`${server()}/salons/${path}.json`;
async function api(method,path,body){
 let r;try{r=await fetch(url(path),{method,body:body===undefined?undefined:JSON.stringify(body)})}catch{throw new Error('Serveur injoignable. Vérifiez la connexion Internet et l’adresse.')}
 if(r.status===401||r.status===403)throw new Error('Accès refusé par la base : vérifiez ses règles.');
 if(!r.ok)throw new Error('Le serveur a répondu '+r.status+'. Vérifiez l’adresse.');
 return r.json()}
const forget=key=>{localStorage.removeItem(key);const P=plug('Preferences');if(P)P.remove({key}).catch(()=>{})};

/* copie locale du salon, tenue à jour par le flux */
function setAt(path,data,merge){const k=path.split('/').filter(Boolean);
 if(!k.length){if(merge){room=room||{};for(const [p,v] of Object.entries(data))setAt(p,v)}else room=data;return}
 room=room||{};let o=room;for(const x of k.slice(0,-1))o=o[x]=o[x]||{};const last=k.at(-1);
 if(merge){o[last]=o[last]||{};Object.assign(o[last],data)}else if(data===null)delete o[last];else o[last]=data}
function listen(){stop();if(!code)return;es=new EventSource(url(code));
 const on=merge=>e=>{const m=JSON.parse(e.data);online=true;setAt(m.path,m.data,merge);changed()};
 es.addEventListener('put',on(false));es.addEventListener('patch',on(true));
 es.addEventListener('cancel',()=>{error='Accès refusé par la base : vérifiez ses règles.';refresh()});
 es.onopen=()=>{if(!online){online=true;if(isNet())say('Connexion rétablie.')}};
 es.onerror=()=>{online=false;if(isNet())say('Connexion perdue, nouvel essai…');if(es&&es.readyState===2)setTimeout(listen,3000)}}
function stop(){if(es){es.close();es=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code)listen()});

const nameOf=id=>room.players?.[id]?.n||'Joueur';
const order=()=>room?.order?JSON.parse(room.order):null;
const game=i=>{const j=room?.games?.['m'+i];return j?JSON.parse(j):null};
const result=i=>{const g=game(i);return g&&g.phase==='over'&&Math.max(...g.score)>=room.info.len?{w:g.score[0]>g.score[1]?0:1,s:g.score}:null};
/* le tableau du tournoi se déduit du tirage et des résultats : tous les téléphones trouvent le même */
function table(){const o=order();if(!o)return null;const {type,len}=room.info,names=o.map(nameOf),seen={};
 const T={type,len,names:names.map(n=>seen[n]?`${n} ${++seen[n]}`:(seen[n]=1,n)),matches:[],bye:null};
 const ids=o.map((_,i)=>i);
 if(type==='ko')addRound(T,ids);else for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)T.matches.push({a:i,b:j,r:1,w:null});
 for(let k=0;k<T.matches.length;k++){const m=T.matches[k],r=result(k);if(r){m.w=r.w===0?m.a:m.b;m.sa=r.s[0];m.sb=r.s[1]}
  if(type==='ko'){const round=T.matches.filter(x=>x.r===m.r);if(round.at(-1)===m&&round.every(x=>x.w!==null)){const next=round.map(x=>x.w);if(T.bye!==null)next.unshift(T.bye);T.bye=null;if(next.length>1)addRound(T,next);else T.champion=next[0]}}}
 if(type==='rr'&&T.matches.every(x=>x.w!==null))T.champion=standings(T)[0].i;
 return T}

/* messages entre les joueurs du salon, et pause partagée */
let got=null;
const msgs=()=>Object.entries(room?.chat||{}).filter(([k,v])=>v&&typeof v.m==='string').sort((a,b)=>a[0]<b[0]?-1:1).slice(-60);
const readAt=()=>load('bg.read',{})[code]||'';
const unread=()=>msgs().filter(([k,v])=>v.id!==pid&&k>readAt()).length;
const markRead=()=>{const l=msgs();if(!l.length||!code)return;const r=load('bg.read',{});r[code]=l.at(-1)[0];save('bg.read',r)};
const chatOpen=()=>!$('veil').hidden&&$('sheet').dataset.t==='Messages';
const chatList=()=>msgs().map(([k,v])=>`<p class="msgc${v.id===pid?' me':''}"><b>${v.id===pid?'Vous':esc(String(v.n).slice(0,14))}</b> ${esc(v.m.slice(0,200))}</p>`).join('')||'<p class="lab">Aucun message. Prévenez votre adversaire ici.</p>';
function badge(){const el=$('bChat');el.hidden=!(isNet()&&code&&mi!==null);const u=unread();el.textContent=u?`💬${u}`:'💬';el.classList.toggle('new',!!u)}
function chatDraw(){const el=$('chat');if(!el)return;el.innerHTML=chatList();el.scrollTop=el.scrollHeight;markRead();badge()}
async function send(text){const m=text.trim().slice(0,200);if(!m||!code)return;const k=Date.now()+pid.slice(0,4),v={id:pid,n:me2()||'Joueur',m,t:Date.now()};
 room=room||{};room.chat={...room.chat,[k]:v};chatDraw();try{await api('PUT',`${code}/chat/${k}`,v)}catch(e){fail(e)}}
function chat(){if(!code)return;modal('Messages',`<div id="chat"></div><div class="seg quick">${['Pause ?','Je dois arrêter, on reprend plus tard ?','Je reviens','Bien joué !'].map(t=>`<button data-q="${t}">${t}</button>`).join('')}</div><input id="cText" maxlength="200" placeholder="Votre message" aria-label="Votre message"><button class="go" id="cSend">Envoyer</button>`);
 chatDraw();const go=()=>{send($('cText').value);$('cText').value=''};$('cSend').onclick=go;$('cText').onkeydown=e=>{if(e.key==='Enter')go()};
 $('body').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>send(b.dataset.q))}
const paused=()=>mi!==null?room?.pause?.['m'+mi]||null:null;
let wasPaused=false;
function pauseChanged(){const p=paused();if(!!p===wasPaused)return;wasPaused=!!p;if(!isNet())return;ui();
 if(p)say(p.by===pid?'Vous avez mis la partie en pause.':`${String(p.n).slice(0,14)} a mis la partie en pause.`);else status()}
async function pause(){if(mi===null)return;const v=paused()?null:{by:pid,n:me2()||'Joueur',t:Date.now()},key='m'+mi;close();
 room.pause={...room.pause};if(v)room.pause[key]=v;else delete room.pause[key];pauseChanged();
 try{await api('PATCH',code+'/pause',{[key]:v})}catch(e){fail(e)}}
function news(){const l=msgs(),last=l.at(-1)?.[0]||'';if(got!==null&&last>got){const v=l.at(-1)[1];if(v.id!==pid){click(1500,.08,.25);if(isNet()&&!chatOpen())say(`💬 ${String(v.n).slice(0,14)} : ${v.m.slice(0,90)}`)}}got=last;if(chatOpen())chatDraw();else badge()}
/* salons déjà fréquentés, pour y revenir */
function remember(){if(!code||!room?.info)return;const names=Object.entries(room.players||{}).filter(([id])=>id!==pid).map(([,p])=>p.n).join(', '),l=load('bg.rooms',[]),old=l.find(x=>x.c===code),t=`${room.info.kind==='duel'?'Duel':'Tournoi'}${names?' avec '+names:''}`;
 if(old&&old.t===t)return;save('bg.rooms',[{c:code,t,d:old?.d||Date.now()},...l.filter(x=>x.c!==code)].slice(0,8))}
function changed(){
 if(!room?.info){if(joined){error='Ce salon n’existe plus.';}refresh();return}
 remember();news();pauseChanged();
 const o=order(),count=Object.keys(room.players||{}).length,duel=room.info.kind==='duel';
 if(duel&&!o&&room.info.host===pid&&count>=2){const other=Object.keys(room.players).find(x=>x!==pid);const j=JSON.stringify([pid,other]);room.order=j;api('PATCH',code,{order:j}).catch(fail)}
 if(duel&&auto&&order()){auto=false;if(order().includes(pid)){close();open(0);return}}
 if(mi!==null&&isNet()){const g=room.games?.['m'+mi];if(g){const st=JSON.parse(g);if(st.rev>rev){rev=st.rev;queue.push(st);drain()}}}
 refresh()}
const fail=e=>{error=e.message;if(isNet())say(error);refresh()};
const refresh=()=>{if(!$('veil').hidden&&$('sheet').dataset.t===TITLE&&!$('body').querySelector('input'))lobby()};

/* partie en cours */
const KEYS=['gn','tn','s','turn','cube','owner','phase','roll','left','moves','score','crawford','crawfordDone','open','offer','end','start','clk'];
const shared=()=>JSON.stringify(KEYS.map(k=>G[k]??null));
function publish(){if(!code||mi===null||!isNet()||applying||G.cfg.code!==code||G.cfg.mi!==mi)return;
 if(!rev&&G.cfg.me===1&&G.phase==='open')return;
 const j=shared();if(j===synced)return;synced=j;
 const st={rev:++rev};for(const k of KEYS)st[k]=G[k]??null;
 const body=JSON.stringify(st),path=`${code}/games`,key='m'+mi;room.games=room.games||{};room.games[key]=body;
 chain=chain.then(async()=>{for(let t=0;;t++){try{await api('PATCH',path,{[key]:body});return}catch(e){if(t>4){fail(e);return}await new Promise(r=>setTimeout(r,1500*(t+1)))}}})}
const seenKey=()=>`${G.cfg.code}/${G.cfg.mi}/${G.gn}`;
function seen(){const l=load('bg.seen',[]);l.push(seenKey());save('bg.seen',l.slice(-100))}
function status(){const n=NAMES(),me=G.cfg.me,p=G.turn,r=G.roll?(G.roll[0]===G.roll[1]?'double '+G.roll[0]:G.roll.join('-')):'';
 if(G.phase==='open')say(me===0?'Lancez : le plus fort commence.':`En attente du lancer de ${n[0]}…`);
 else if(G.phase==='over'){const e=G.end||{w:0,pts:0,kind:'Partie'},fin=Math.max(...G.score)>=G.cfg.len;say(`${e.dropped?'Double refusé. ':''}${e.kind==='Temps écoulé'?'Temps écoulé. Victoire : '+n[e.w]:`${e.kind} pour ${n[e.w]} : ${e.pts} pt`}.${fin?' Match terminé.':me===1?` En attente de ${n[0]}…`:''}`)}
 else if(G.offer!=null)say(G.offer===me?`${n[1-me]} réfléchit au double…`:`${n[G.offer]} propose de doubler.`);
 else if(G.phase==='roll')say(p===me?'À vous de lancer.':`${n[p]} va lancer.`);
 else say(p===me?`À vous : ${r}${G.legal.length||G.moves.length?'':', aucun coup. Validez.'}`:`${n[p]} joue ${r}…`)}
async function drain(){if(applying)return;applying=true;const g=gen;
 while(queue.length&&g===gen){const st=queue.shift(),was=G.phase,mine=G.cfg.me;
  const prev=G.moves||[],more=st.moves||[],same=st.tn===G.tn&&st.gn===G.gn&&more.length>prev.length&&prev.every((m,i)=>m.from===more[i].from&&m.to===more[i].to);
  if(same&&st.turn!==mine){busy=true;G.roll=st.roll;G.phase='move';for(const m of more.slice(prev.length)){await animate(G.turn,m);if(g!==gen)break;G.s=apply(G.s,G.turn,m);G.moves=[...G.moves,m];draw()}busy=false;if(g!==gen)break}
  else if(st.phase==='move'&&st.tn!==G.tn&&st.turn!==mine&&!more.length){rattle()}
  const passed=was==='move'&&st.phase==='roll'&&st.turn===mine&&G.turn!==mine&&!G.moves?.length&&G.roll?G.roll.join('-'):'';
  for(const k of KEYS)G[k]=st[k]??(k==='left'||k==='moves'?[]:null);
  G.hist=[];sel=null;hintMoves=[];if(!coachKeep)coachHtml='';
  G.legal=G.phase==='move'&&G.turn===mine?legal(G.s,G.turn,G.left,!G.moves.length):[];
  synced=shared();
  if(G.phase==='over'&&was!=='over'&&G.end&&!load('bg.seen',[]).includes(seenKey())){seen();record(G.end.w,G.end.pts,G.end.kind,Math.max(...G.score)>=G.cfg.len);if(G.end.w===mine)sparks()}
  ui();status();if(passed)say(`${NAMES()[1-mine]} ne pouvait pas jouer (${passed}). À vous de lancer.`);offered()}
 applying=false;if(queue.length)drain()}
function offered(){if(G.offer==null||G.offer===G.cfg.me||G.phase!=='roll')return;const n=NAMES(),v=G.cube*2;
 modal(`${esc(n[G.offer])} propose de doubler`,`<p>La partie passerait à ${v} points. Refuser fait perdre ${G.cube} point${G.cube>1?'s':''}.</p><div class="seg"><button id="mT" class="go">Accepter</button><button id="mD">Refuser</button></div>`,false);
 $('mT').onclick=()=>{close();G.cube=v;G.owner=G.cfg.me;G.offer=null;ui();status()};
 $('mD').onclick=()=>{close();const p=G.offer;G.offer=null;finish(p,true)}}
function open(i){const o=order(),T=table(),m=T.matches[i],seats=[m.a,m.b],me=seats.indexOf(o.indexOf(pid));if(me<0)return;
 gen++;busy=false;dropHold();coachKeep=false;applying=false;queue=[];mi=i;wasPaused=!!paused();close();hideHome();
 G={cfg:{mode:'net',v:room.info.v||'bg',len:room.info.len,clock:room.info.clock||0,names:seats.map(x=>T.names[x]),me,code,mi:i},score:[0,0],crawfordDone:false,crawford:false};
 const g=game(i);
 if(!g){rev=0;synced='';nextGame();status();return}
 rev=g.rev;for(const k of KEYS)G[k]=g[k]??(k==='left'||k==='moves'?[]:null);G.hist=[];sel=null;hintMoves=[];coachHtml='';
 G.legal=G.phase==='move'&&G.turn===me?legal(G.s,G.turn,G.left,!G.moves.length):[];synced=shared();ui();if(wasPaused)say('Partie en pause. ☰ pour reprendre.');else{status();offered();autoPass()}}

/* salon */
function enter(c){got=null;wasPaused=false;code=c;room=null;mi=null;error='';joined=true;save('bg.room',c);listen()}
function detach(){if(mi!==null){mi=null;queue=[];wasPaused=false}}
function leave(){stop();code=null;room=null;mi=null;joined=false;auto=false;error='';forget('bg.room');if(isNet())newMatch(load('bg.cfg',{mode:'ai',level:1,len:3}))}
const myName=()=>{const n=($('nick')?.value||load('bg.me','')).trim().slice(0,14);if(!n)throw new Error('Écrivez d’abord votre nom.');save('bg.me',n);return n};
async function create(kind){const n=myName(),c=rand(6),info={kind,len:kind==='duel'?draft.len:draft.tlen,type:kind==='duel'?'rr':draft.type,host:pid,clock:draft.clock,v:draft.v,t:Date.now()};
 await api('PUT',c,{info,players:{[pid]:{n,t:Date.now()}}});auto=kind==='duel';enter(c);lobby()}
/* présence : qui a ouvert l'application et accepte de jouer */
const me2=()=>load('bg.me','');
const ping=()=>api('PATCH',LOBBY+'/here',{[pid]:{n:me2(),t:Date.now()}}).catch(()=>{});
function presence(){const on=load('bg.avail',false)&&me2()&&valid(server())&&!document.hidden;
 if(on&&!hes){ping();beat=setInterval(()=>{ping();drawHall();invited()},45000);hall={};hes=new EventSource(url(LOBBY));
  const h=merge=>e=>{const m=JSON.parse(e.data),keep=room;room=hall;setAt(m.path,m.data,merge);hall=room||{};room=keep;drawHall();invited()};
  hes.addEventListener('put',h(false));hes.addEventListener('patch',h(true))}
 else if(!on&&hes){hes.close();hes=null;clearInterval(beat);hall=null;api('PATCH',LOBBY+'/here',{[pid]:null}).catch(()=>{});drawHall()}}
document.addEventListener('visibilitychange',presence);
const present=()=>Object.entries(hall?.here||{}).filter(([id,p])=>id!==pid&&p&&Date.now()-p.t<150000);
function drawHall(){const el=$('here');if(!el)return;const on=load('bg.avail',false),l=present();
 el.innerHTML=!on?'<p class="lab">Activez pour voir qui est disponible et recevoir des défis.</p>':l.length?`<table>${l.map(([id,p])=>`<tr><td>🟢 ${esc(p.n)}</td><td><button class="go" data-d="${id}">Défier</button></td></tr>`).join('')}</table>`:'<p class="lab">Personne d’autre pour l’instant. La liste se met à jour toute seule.</p>';
 el.querySelectorAll('[data-d]').forEach(b=>b.onclick=guard(async()=>{const id=b.dataset.d;await create('duel');await api('PATCH',LOBBY+'/inv',{[id]:{code,n:me2(),len:draft.len,clock:draft.clock,v:draft.v,t:Date.now()}})}))}
function invited(){const v=hall?.inv?.[pid];if(!v||v.t<=asked||Date.now()-v.t>300000||v.code===code||(!$('veil').hidden&&$('sheet').dataset.t!==TITLE))return;asked=v.t;
 const done=()=>api('PATCH',LOBBY+'/inv',{[pid]:null}).catch(()=>{});
 modal(`${esc(v.n)} vous défie`,`<p>${esc(VARIANTS[v.v]?.n||'Backgammon')}. Partie en ${+v.len} point${v.len>1?'s':''}${v.clock?', avec horloge':''}.</p><div class="seg"><button class="go" id="mYes">Accepter</button><button id="mNo">Pas maintenant</button></div>`,false);
 $('mYes').onclick=guard(async()=>{done();close();await join(v.code)});$('mNo').onclick=()=>{done();close()}}
async function join(given){const n=myName(),c=(given||$('joinCode').value).toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6)throw new Error('Le code comporte 6 caractères.');
 const r=await api('GET',c);if(!r?.info)throw new Error('Aucun salon avec ce code.');
 const inside=!!r.players?.[pid],full=r.order?!JSON.parse(r.order).includes(pid):Object.keys(r.players||{}).length>=(r.info.kind==='duel'?2:8);
 if(!inside&&full)throw new Error(r.order&&r.info.kind==='tour'?'Le tournoi a déjà commencé.':'Ce salon est complet.');
 await api('PATCH',c+'/players',{[pid]:{n,t:r.players?.[pid]?.t||Date.now()}});auto=r.info.kind==='duel';enter(c);lobby()}
const guard=fn=>async e=>{const b=e.currentTarget;b.disabled=true;try{await fn()}catch(x){const el=$('nerr');if(el)el.textContent=x.message;else fail(x)}b.disabled=false};
function copy(t,b){const done=()=>b.textContent='Code copié';(navigator.clipboard?.writeText(t)||Promise.reject()).then(done).catch(()=>b.textContent='Touchez longuement le code pour le copier')}
function lobby(){
 if(!code){const saved=load('bg.room',null);if(saved&&valid(server())){enter(saved);joined=true}}
 const err=`<p class="err" id="nerr">${esc(error)}</p>`;
 if(!valid(server())){modal(TITLE,`<p>Le jeu en ligne passe par une petite base gratuite (Firebase) à créer une fois. Collez son adresse ici.</p><input id="srv" placeholder="https://….firebasedatabase.app" value="${esc(load('bg.srv',''))}" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Adresse du serveur"><button class="go" id="mSrv">Enregistrer</button>${err}`);
  $('mSrv').onclick=()=>{const u=$('srv').value.trim().replace(/\/+$/,'').replace(/\.json$/,'');if(!valid(u)){$('nerr').textContent='L’adresse doit commencer par https:// et finir par firebaseio.com ou firebasedatabase.app';return}save('bg.srv',u);error='';lobby()};return}
 if(!code){const show=()=>{modal(TITLE,`<input id="nick" maxlength="14" placeholder="Votre nom" value="${esc(load('bg.me',''))}" aria-label="Votre nom">
   <label class="opt">Je suis disponible pour jouer<input type="checkbox" id="mAvail" ${load('bg.avail',false)?'checked':''}></label><div id="here"></div>
   ${load('bg.rooms',[]).length?`<div class="lab">Mes salons récents (pour reprendre une partie)</div>${load('bg.rooms',[]).map(x=>`<div class="trk"><button class="wide" data-room="${esc(x.c)}">${esc(x.t)}<small>Code ${esc(x.c)}</small></button><button data-f="${esc(x.c)}" aria-label="Oublier ce salon">✕</button></div>`).join('')}`:''}
   <div class="lab">Rejoindre avec un code</div><input id="joinCode" maxlength="7" placeholder="ABC123" autocapitalize="characters" autocomplete="off" aria-label="Code du salon"><button class="go" id="mJoin">Rejoindre</button>
   <div class="lab">Jeu de la partie que vous créez</div>${variantPick(draft.v)}<div class="lab">Horloge de la partie que vous créez</div>${seg('clock',CLOCK_OPTS,draft.clock)}
   <div class="lab">Ou créer une partie à deux</div><div class="lab">Points du duel</div>${wheel('len',draft.len)}<button id="mDuel">Créer le duel</button>
   <div class="lab">Ou créer un tournoi (3 à 8 joueurs)</div>${seg('type',[['rr','Championnat'],['ko','Élimination']],draft.type)}<div class="lab">Points par match</div>${wheel('tlen',draft.tlen)}<button id="mTour">Créer le tournoi</button>${err}${SERVEUR?'':'<button id="mAddr">Changer l’adresse du serveur</button>'}`);
   wire(draft,()=>{const nick=$('nick').value;save('bg.me',nick);show()});wireWheels(draft);
   $('mAvail').onchange=e=>{const nick=$('nick').value.trim().slice(0,14);if(nick)save('bg.me',nick);if(e.target.checked&&!me2()){e.target.checked=false;$('nerr').textContent='Écrivez d’abord votre nom.';return}save('bg.avail',e.target.checked);presence();drawHall()};
   presence();drawHall();
   $('body').querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{error='';enter(b.dataset.room);lobby()});
   let armed=null;$('body').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if(armed!==b){armed=b;b.textContent='Sûr ?';return}save('bg.rooms',load('bg.rooms',[]).filter(x=>x.c!==b.dataset.f));show()});
   $('mJoin').onclick=guard(join);$('mDuel').onclick=guard(()=>create('duel'));$('mTour').onclick=guard(()=>create('tour'));
   if($('mAddr'))$('mAddr').onclick=()=>{forget('bg.srv');error='';lobby()}};show();return}
 let h=`<div class="lab">Code du salon</div><div class="code">${esc(code)}</div>`;if(room?.info)h+=`<p class="lab ver">Jeu : ${esc(VARIANTS[room.info.v||'bg']?.n||'')}</p>`;
 if(!room?.info){h+=`<p class="lab">Connexion au salon…</p>${err}<button id="mLeave">Quitter</button>`;modal(TITLE,h);$('mLeave').onclick=()=>{leave();lobby()};return}
 const o=order(),host=room.info.host===pid,players=Object.entries(room.players||{}).sort((a,b)=>a[1].t-b[1].t);
 if(!o){h+=`<button id="mCopy">Copier le code</button><p>${room.info.kind==='duel'?'Envoyez ce code à votre adversaire. La partie commence dès qu’il rejoint le salon.':'Envoyez ce code aux joueurs. Le créateur lance le tirage quand tout le monde est là.'}</p>
  <table><tr><th>Joueurs présents (${players.length})</th></tr>${players.map(([id,p])=>`<tr><td>${esc(p.n)}${id===pid?' (vous)':''}</td></tr>`).join('')}</table>
  ${room.info.kind==='tour'&&host?`<button class="go" id="mDraw" ${players.length<3?'disabled':''}>Tirer au sort</button>`:''}`}
 else{const T=table(),N=i=>esc(T.names[i]),me=o.indexOf(pid);
  if(T.champion!==undefined&&room.info.kind==='tour')h+=`<p class="champ">🏆 ${N(T.champion)} remporte le tournoi !</p>`;
  if(room.info.kind==='tour'&&T.type==='rr')h+=`<table><tr><th>Joueur</th><th>V</th><th>D</th><th>Écart</th></tr>${standings(T).map((r,k)=>`<tr><td>${k+1}. ${esc(r.n)}</td><td>${r.v}</td><td>${r.d}</td><td>${r.p>0?'+':''}${r.p}</td></tr>`).join('')}</table>`;
  h+=`<table><tr><th>${T.type==='ko'?'Tour':'N°'}</th><th>Match</th><th></th></tr>${T.matches.map((m,k)=>{const g=game(k),mine=m.a===me||m.b===me;
   return`<tr><td>${T.type==='ko'?m.r:k+1}</td><td>${m.w===m.a?'<b>'+N(m.a)+'</b>':N(m.a)} – ${m.w===m.b?'<b>'+N(m.b)+'</b>':N(m.b)}</td><td>${m.w!==null?m.sa+'-'+m.sb:mine?`<button class="go" data-m="${k}">${g?'Reprendre':'Jouer'}</button>`:g?g.score.join('-')+' en cours':'à jouer'}</td></tr>`}).join('')}</table>`;
  if(T.bye!==null&&T.champion===undefined)h+=`<p class="lab">${N(T.bye)} est exempté de ce tour.</p>`;
  if(me<0)h+='<p class="lab">Vous n’êtes pas inscrit dans ce salon.</p>'}
 h+=`<button id="mChat">Messages${unread()?` (${unread()})`:''}</button>${err}<button id="mLeave">Quitter le salon</button>`;
 modal(TITLE,h);
 $('mChat').onclick=chat;
 if($('mCopy'))$('mCopy').onclick=e=>copy(code,e.currentTarget);
 if($('mDraw'))$('mDraw').onclick=guard(async()=>{const j=JSON.stringify(shuffle(players.map(x=>x[0])));room.order=j;await api('PATCH',code,{order:j});lobby()});
 $('body').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>open(+b.dataset.m));
 let armed=false;$('mLeave').onclick=e=>{if(!armed){armed=true;e.target.textContent='Toucher encore pour quitter';return}leave();lobby()}}
setTimeout(presence,1500);
$('bChat').onclick=chat;
return{lobby,publish,seen,detach,open,chat,pause,paused,badge,state:()=>({code,room,mi,pid})}})();
