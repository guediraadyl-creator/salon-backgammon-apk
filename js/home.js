/* page d'accueil (le plateau reste en fond), arrêt de partie, sortie, lien pour les amis, affichage compatible */
let pending=null;
const playing=()=>!!G&&G.phase!=='over'&&(isNet()||G.phase!=='open'||G.score.some(x=>x));
function hideHome(){$('home').hidden=true}
function showHome(){close();if(!held&&!coachKeep){coachHtml=''}
 const items=[playing()&&['resume','Reprendre la partie',1],['new','Nouvelle partie',!playing()],['world','Jeux du monde'],shelf().length&&['shelf',`Parties mises de côté (${shelf().length})`],['net','Jouer en ligne'],['tour','Tournoi sur ce téléphone'],['sets','Coffrets et options'],['music','Ambiance musicale'],['hist','Historique et classement'],['rules','Règles'],['gloss','Lexique'],typeof DEPOT!=='undefined'&&['share','Lien pour les amis'],newer&&['upd','Nouvelle version : mettre à jour',1]].filter(Boolean);
 $('homeList').innerHTML=items.map(([a,t,go])=>`<button data-a="${a}"${go?' class="go"':''}>${t}</button>`).join('');
 $('homeVer').textContent=versionText();$('home').hidden=false}
function resume(){hideHome();if(pending){const f=pending;pending=null;f()}}
/* remet la partie enregistrée ; renvoie ce qu'il reste à relancer */
function restore(saved){gen++;busy=false;dropHold();G=saved;asking=null;say('Partie reprise.');const g=()=>gen;let after=null;
 if(G.phase==='move'){G.legal=legal(G.s,G.turn,G.left,!G.hist.length);
  if(isAI(G.turn)){G.s=G.start;G.left=faces(...G.roll);G.hist=[];after=aiMove}else after=autoPass}
 else if(G.phase==='roll'&&isAI(G.turn))after=aiTurn;
 ui();if(after){const mine=g();pending=()=>{if(mine===gen)after()}}else pending=null}
function ask(title,text,yes,fn){modal(title,`<p>${text}</p><div class="seg"><button class="go" id="mYes">${yes}</button><button id="mNo">Annuler</button></div>`);$('mYes').onclick=()=>{close();fn()};$('mNo').onclick=close}
function stopGame(){const net=isNet();
 ask('Arrêter la partie ?',net?'La partie reste dans le salon : vous pourrez la reprendre.':'La partie en cours sera effacée et ne comptera pas au classement.','Arrêter',()=>{
  gen++;busy=false;pending=null;
  if(net){Net.detach();const s=load('bg.game',null);if(s&&s.s)restore(s);else newMatch(load('bg.cfg',{mode:'ai',level:1,len:3}))}
  else{const c={...G.cfg};delete c.tour;delete c.i;newMatch(c)}
  showHome()})}
const confirmQuit=()=>ask('Quitter l’application ?','Votre partie contre l’ordinateur ou à deux reste enregistrée.','Quitter',()=>plug('App')?.exitApp());
function back(){if(!$('veil').hidden){if($('veil').dataset.c)close();return}
 if(!$('intro').hidden)confirmQuit();else if($('home').hidden)showHome();else confirmQuit()}
const webLink=()=>{const [o,r]=DEPOT.split('/');return`https://${o.toLowerCase()}.github.io/${r}/`};
function share(){const link=apkLink();
 modal('Lien pour les amis',`<button class="go" id="mCopy">Copier le lien à envoyer par message</button><p class="lab">Ou votre ami scanne ce code avec l’appareil photo de son téléphone :</p><canvas id="qr" role="img" aria-label="QR code du lien de téléchargement"></canvas><p class="lab link">${esc(link)}</p><div class="lab">iPhone, iPad ou ordinateur : la version web, sans installation</div><button id="mWeb">Copier le lien de la version web</button><p class="lab link">${esc(webLink())}</p>`);
 $('mWeb').onclick=e=>{const b=e.currentTarget;(navigator.clipboard?.writeText(webLink())||Promise.reject()).then(()=>b.textContent='Lien web copié').catch(()=>b.textContent='Touchez longuement le lien ci-dessous')};
 const m=QR(link),n=m.length,s=8,c=$('qr'),x=c.getContext('2d');c.width=c.height=(n+8)*s;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
 m.forEach((r,j)=>r.forEach((v,i)=>{if(v)x.fillRect((i+4)*s,(j+4)*s,s,s)}));
 $('mCopy').onclick=e=>{const b=e.currentTarget;(navigator.clipboard?.writeText(link)||Promise.reject()).then(()=>b.textContent='Lien copié : collez-le dans un message').catch(()=>b.textContent='Touchez longuement le lien ci-dessous')}}
function compat(){const set1=async v=>{const P=plug('Preferences');if(P)await P.set({key:'bg.compat',value:v});
  modal('Affichage compatible','<p>Réglage enregistré. Fermez l’application puis rouvrez-la.</p><button class="go" id="mQuit">Fermer l’application</button>');$('mQuit').onclick=()=>plug('App')?.exitApp()};
 modal('Affichage compatible','<p>À activer seulement si l’écran clignote, se répète ou se découpe. L’application est alors un peu moins rapide.</p><div class="seg"><button class="go" id="mOn">Activer</button><button id="mOff">Désactiver</button></div>');
 $('mOn').onclick=()=>set1('1');$('mOff').onclick=()=>set1('0')}
const ACTIONS={resume,new:()=>showNew(),world:showWorld,gloss:showGloss,net:()=>Net.lobby(),tour:()=>showTour(),sets:showSets,music:()=>Music.menu(),hist:()=>showStats(),rules:showRules,share,upd:()=>{location.href=apkLink()},home:showHome,stop:stopGame,shelf:showShelf,aside:setAside,chat:()=>Net.chat(),pause:()=>Net.pause()};
$('homeList').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a)ACTIONS[a]()};
$('bMenu').onclick=()=>{modal('Menu',`${playing()&&!isNet()?'<button data-a="aside">Mettre la partie de côté</button>':''}${isNet()?`<button data-a="pause">${netPaused()?'Reprendre (fin de la pause)':'Mettre en pause'}</button><button data-a="chat">Messages</button>`:''}${playing()?'<button data-a="stop">Arrêter la partie</button>':''}<button data-a="home" class="go">Retour à l’accueil</button><button data-a="sets">Coffrets et options</button><button data-a="music">Ambiance musicale</button><button data-a="rules">Règles</button><button data-a="gloss">Lexique</button><p class="lab ver">Salon Backgammon · ${versionText()}</p>`);
 $('body').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>ACTIONS[b.dataset.a]())};
