/* parties mises de côté : contre l'ordinateur ou à deux ; on les reprend quand on veut */
const shelf=()=>load('bg.saved',[]);
const label=g=>{const n=g.cfg.mode==='ai'?['Vous',['Ordi débutant','Ordi confirmé','Ordi expert'][g.cfg.level]]:g.cfg.names;
 return`${g.cfg.v&&g.cfg.v!=='bg'?VARIANTS[g.cfg.v].n.split(' ·')[0]+' · ':''}${n[0]} – ${n[1]} · ${g.score[0]}-${g.score[1]} en ${g.cfg.len}${g.cfg.tour?' · tournoi':''}`};
function keep(){if(!playing()||isNet())return false;save('bg.saved',[{id:Date.now(),t:label(G),G:JSON.parse(JSON.stringify(G))},...shelf()].slice(0,20));return true}
function setAside(){if(!keep())return;gen++;busy=false;pending=null;dropHold();const c={...G.cfg};delete c.tour;newMatch(c);showHome()}
function showShelf(){const l=shelf();
 modal('Parties mises de côté',l.length?l.map(x=>`<div class="trk"><button class="go wide" data-r="${x.id}">${esc(x.t)}<small>${new Date(x.id).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></button><button data-x="${x.id}" aria-label="Supprimer">✕</button></div>`).join(''):'<p class="lab">Aucune. Pendant une partie : ☰ puis « Mettre la partie de côté ».</p>');
 $('body').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const x=shelf().find(y=>y.id===+b.dataset.r);if(!x)return;keep();save('bg.saved',shelf().filter(y=>y.id!==x.id));
  close();Net.detach();pending=null;restore(x.G);hideHome();resume()});
 let armed=null;$('body').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(armed!==b){armed=b;b.textContent='Sûr ?';return}save('bg.saved',shelf().filter(y=>y.id!==+b.dataset.x));showShelf();if(!$('home').hidden){showHome();showShelf()}})}
