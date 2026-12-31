/* historique, classement et tournoi */
const LV=['Ordi débutant','Ordi confirmé','Ordi expert'];
function record(w,pts,kind,end){const n=NAMES(),hist=load('bg.hist',[]);
 hist.unshift({d:Date.now(),ai:G.cfg.mode==='ai',n:[n[0],n[1]],w,pts,kind,len:G.cfg.len,score:G.score.slice(),end});save('bg.hist',hist.slice(0,200));
 if(end&&G.cfg.tour!==undefined)tourResult(G.cfg.tour,w,G.score)}
let statTab='rank';
function showStats(){const hist=load('bg.hist',[]),done=hist.filter(h=>h.end),t={tab:statTab};
 let body=seg('tab',[['rank','Classement'],['ai','Contre l’ordi'],['list','Historique']],statTab);
 const table=(head,rows)=>rows.length?`<table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`:'<p class="lab">Rien pour l’instant : terminez une partie.</p>';
 if(statTab==='rank'){const m=new Map();for(const h of done.filter(h=>!h.ai))for(const q of[0,1]){const r=m.get(h.n[q])||{v:0,d:0,p:0};h.w===q?r.v++:r.d++;r.p+=h.score[q]-h.score[1-q];m.set(h.n[q],r)}
  body+='<p class="lab">Parties à deux et tournois, match par match.</p>'+table(['Joueur','V','D','Écart'],[...m].sort((a,b)=>b[1].v-a[1].v||b[1].p-a[1].p).map(([k,r],i)=>[`${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(k)}`,r.v,r.d,(r.p>0?'+':'')+r.p]))}
 else if(statTab==='ai'){body+=table(['Niveau','V','D','Réussite'],LV.map(l=>{const x=done.filter(h=>h.ai&&h.n[1]===l),v=x.filter(h=>h.w===0).length;return x.length?[l.replace('Ordi ',''),v,x.length-v,Math.round(v/x.length*100)+' %']:null}).filter(Boolean))}
 else body+=table(['Date','Vainqueur','Contre','Pts'],hist.slice(0,60).map(h=>[new Date(h.d).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}),esc(h.n[h.w]),esc(h.n[1-h.w]),h.pts+(h.kind==='Partie'?'':' · '+h.kind)]));
 if(hist.length)body+='<button id="mClear">Effacer l’historique</button>';
 modal('Historique et classement',body);wire(t,()=>{statTab=t.tab;showStats()});
 if(hist.length){let armed=false;$('mClear').onclick=e=>{if(!armed){armed=true;e.target.textContent='Toucher encore pour tout effacer';return}save('bg.hist',[]);showStats()}}}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function addRound(T,players){const round=(T.matches.at(-1)?.r||0)+1;
 for(let i=0;i+1<players.length;i+=2)T.matches.push({a:players[i],b:players[i+1],r:round,w:null});
 T.bye=players.length%2?players.at(-1):null}
function makeTour(names,type,len,clock=0,v='bg'){const T={id:Date.now(),names,type,len,clock,v,matches:[],bye:null};
 if(type==='ko')addRound(T,shuffle(names.map((_,i)=>i)));
 else{for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)T.matches.push({a:i,b:j,r:1,w:null});shuffle(T.matches)}
 return T}
function tourResult(ref,w,score){const T=load('bg.tour',null);if(!T||T.id!==ref.id)return;const m=T.matches[ref.i];if(!m||m.w!==null)return;
 m.w=w===0?m.a:m.b;m.sa=score[0];m.sb=score[1];
 if(T.type==='ko'){const r=m.r,round=T.matches.filter(x=>x.r===r);
  if(round.every(x=>x.w!==null)){const next=round.map(x=>x.w);if(T.bye!==null)next.unshift(T.bye);if(next.length>1)addRound(T,next);else T.champion=next[0]}}
 else if(T.matches.every(x=>x.w!==null))T.champion=standings(T)[0].i;
 save('bg.tour',T)}
function standings(T){const r=T.names.map((n,i)=>({i,n,v:0,d:0,p:0}));for(const m of T.matches)if(m.w!==null){const l=m.w===m.a?m.b:m.a,diff=Math.abs(m.sa-m.sb);r[m.w].v++;r[m.w].p+=diff;r[l].d++;r[l].p-=diff}
 return r.sort((a,b)=>b.v-a.v||b.p-a.p)}
let draft={v:'bg',type:'rr',len:3,clock:0,names:['','','','']};
function showTour(){const T=load('bg.tour',null);if(!T){
  const d=draft,show=()=>{modal('Nouveau tournoi',`<p class="lab">De 3 à 8 joueurs, chacun son tour sur ce téléphone.</p>${d.names.map((n,i)=>`<input data-i="${i}" maxlength="14" placeholder="Joueur ${i+1}" value="${esc(n)}">`).join('')}
   <div class="seg"><button id="less" ${d.names.length<=3?'disabled':''}>− Joueur</button><button id="more" ${d.names.length>=8?'disabled':''}>+ Joueur</button></div>
   <div class="lab">Jeu</div>${variantPick(d.v)}<div class="lab">Formule</div>${seg('type',[['rr','Championnat'],['ko','Élimination']],d.type)}<div class="lab">Points par match</div>${wheel('len',d.len)}<div class="lab">Horloge</div>${seg('clock',CLOCK_OPTS,d.clock)}<p class="lab" id="ch">${clockHelp(d.clock,d.len)}</p><button class="go" id="mGo">Tirer au sort</button>`);
   wire(d,show);wireWheels(d,()=>$('ch').textContent=clockHelp(d.clock,d.len));$('body').querySelectorAll('input').forEach(e=>e.oninput=()=>d.names[+e.dataset.i]=e.value);
   $('less').onclick=()=>{d.names.pop();show()};$('more').onclick=()=>{d.names.push('');show()};
   $('mGo').onclick=()=>{const names=d.names.map((n,i)=>n.trim()||'Joueur '+(i+1));const seen={};const uniq=names.map(n=>seen[n]?`${n} ${++seen[n]}`:(seen[n]=1,n));save('bg.tour',makeTour(uniq,d.type,d.len,d.clock,d.v));showTour()}};
  show();return}
 const next=T.matches.findIndex(m=>m.w===null),N=i=>esc(T.names[i]);
 let h=T.champion!==undefined?`<p class="champ">🏆 ${N(T.champion)} remporte le tournoi !</p>`:'';
 if(next>=0){const m=T.matches[next];h+=`<button class="go" id="mPlay">Jouer : ${N(m.a)} contre ${N(m.b)}</button>`}
 if(T.type==='rr')h+=`<table><tr><th>Joueur</th><th>V</th><th>D</th><th>Écart</th></tr>${standings(T).map((r,k)=>`<tr><td>${k+1}. ${esc(r.n)}</td><td>${r.v}</td><td>${r.d}</td><td>${r.p>0?'+':''}${r.p}</td></tr>`).join('')}</table>`;
 h+=`<table><tr><th>${T.type==='ko'?'Tour':'N°'}</th><th>Match</th><th>Score</th></tr>${T.matches.map((m,k)=>`<tr><td>${T.type==='ko'?m.r:k+1}</td><td>${m.w===m.a?'<b>'+N(m.a)+'</b>':N(m.a)} – ${m.w===m.b?'<b>'+N(m.b)+'</b>':N(m.b)}</td><td>${m.w===null?'à jouer':m.sa+'-'+m.sb}</td></tr>`).join('')}</table>`;
 if(T.bye!==null&&T.champion===undefined)h+=`<p class="lab">${N(T.bye)} est exempté de ce tour.</p>`;
 h+='<button id="mEnd">Terminer ce tournoi</button>';
 if(T.v&&T.v!=='bg')h=`<p class="lab">Jeu : ${VARIANTS[T.v].n}</p>`+h;
 modal('Tournoi',h);
 if(next>=0)$('mPlay').onclick=()=>{const m=T.matches[next],g=load('bg.game',null);close();
  if(G.cfg.tour&&G.cfg.tour.id===T.id&&G.cfg.tour.i===next&&Math.max(...G.score)<G.cfg.len){ui();return}
  newMatch({mode:'two',v:T.v||'bg',len:T.len,clock:T.clock||0,names:[T.names[m.a],T.names[m.b]],tour:{id:T.id,i:next}})};
 let armed=false;$('mEnd').onclick=e=>{if(!armed&&T.champion===undefined){armed=true;e.target.textContent='Toucher encore pour abandonner le tournoi';return}localStorage.removeItem('bg.tour');const P=plug('Preferences');if(P)P.remove({key:'bg.tour'}).catch(()=>{});showTour()}}
