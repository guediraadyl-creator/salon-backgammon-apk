/* ambiances jouées par l'application (aucun droit d'auteur) et morceaux choisis sur le téléphone */
const Music=(()=>{
const STYLES=[['off','Aucune'],['reggae','Reggae'],['jazz','Jazz'],['classique','Classique'],['folk','Folk'],['perso','Mes morceaux']];
let ctx,out,timer,next=0,step=0,started=false,audio=null,list=[],at=0;
const hz=m=>440*2**((m-69)/12),vol=()=>[.25,.55,1][(set.vol||2)-1];
function tone(m,t,d,v,type='triangle',cut=2400){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=cut;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(f).connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
let noise;function hit(t,d,v,freq,type='highpass'){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.5,d)}
const BACH=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],[60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],[57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71]];
/* chaque style : durée d'une case (s), et ce qu'on joue à la case n */
const PLAY={
 reggae:[.2,(n,t)=>{const bar=(n>>3)%4,i=n%8,ch=[[57,60,64],[57,60,64],[55,59,62],[53,57,60]][bar],root=[45,45,43,41][bar];
  if(i%2===1)ch.forEach(m=>tone(m+12,t,.13,.07,'square',1800));
  const b=[0,null,null,0,7,null,3,5][i];if(b!==null)tone(root+b-12,t,.34,.34,'sine',700);
  if(i===4){tone(36,t,.22,.45,'sine',300);hit(t,.08,.16,1700,'bandpass')}hit(t,.04,i%2?.05:.09,7000)}],
 jazz:[.18,(n,t)=>{const bar=(n>>3)%4,i=n%8,sw=i%2?.06:0,ch=[[53,57,60,64],[53,59,64,69],[52,55,59,62],[55,61,64,70]][bar];
  if(i%2===0)tone([[38,41,45,44],[43,47,50,49],[48,52,55,44],[45,49,52,39]][bar][i/2],t,.42,.3,'triangle',900);
  if(i===0||i===3)ch.forEach(m=>{tone(m,t+sw,i?.3:.7,.055,'sine');tone(m+12,t+sw,.2,.014,'sine')});
  if([0,2,3,4,6,7].includes(i))hit(t+sw,i%2?.05:.14,.05,8000)}],
 classique:[.2,(n,t)=>{const ch=BACH[(n>>4)%BACH.length],i=n%8,m=ch[[0,1,2,3,4,2,3,4][i]];tone(m,t,i<2?1.3:.55,.17,'triangle',3000);tone(m+12,t,.25,.025,'sine')}],
 folk:[.27,(n,t)=>{const bar=(n>>3)%4,i=n%8,ch=[[43,55,59,62,67],[48,55,60,64,67],[50,57,62,66,69],[40,55,59,64,67]][bar];
  const k=[0,3,1,4,0,2,1,3][i];tone(ch[k],t,k?.9:1.2,k?.14:.24,'sawtooth',k?1500:700);
  if(i===0&&bar%2===0)tone(ch[4]+12,t+.02,1.4,.05,'sine')}]};
function ready(){if(ctx)return;ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function halt(){clearInterval(timer);timer=null;if(audio){audio.pause();if(audio.src)URL.revokeObjectURL(audio.src);audio=null}if(ctx)ctx.suspend()}
function apply(){halt();const s=set.music;if(!started||!s||s==='off'||document.hidden)return;
 if(s==='perso'){playFile();return}
 ready();ctx.resume();out.gain.value=vol()*.6;const [len,fn]=PLAY[s];step=0;next=ctx.currentTime+.1;
 timer=setInterval(()=>{if(next<ctx.currentTime)next=ctx.currentTime+.05;while(next<ctx.currentTime+.6){fn(step++,next);next+=len}},150)}
/* morceaux du téléphone, gardés dans l'application */
const db=()=>new Promise((ok,ko)=>{const r=indexedDB.open('bg-musique',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=ko});
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,ko)=>{const t=d.transaction('m',mode),r=fn(t.objectStore('m'));t.oncomplete=()=>ok(r&&r.result);t.onerror=ko})};
const files=async()=>{try{const keys=await tx('readonly',s=>s.getAllKeys()),all=await tx('readonly',s=>s.getAll());return all.map((f,i)=>({...f,k:keys[i]}))}catch{return[]}};
const remove=k=>tx('readwrite',s=>s.delete(k));
const current=()=>audio&&list.length?list[(at-1)%list.length].k:null;
/* liens vers les applications de musique : la musique continue pendant la partie */
const APPS=[['Spotify','https://open.spotify.com/'],['Deezer','https://www.deezer.com/'],['YouTube Music','https://music.youtube.com/']];
function external(u){set.music='off';save('bg.set2',set);apply();location.href=u}
async function add(fl){for(const f of fl)await tx('readwrite',s=>s.add({name:f.name,blob:f}))}
const clear=()=>tx('readwrite',s=>s.clear());
async function playFile(){list=await files();if(!list.length||set.music!=='perso'||audio)return;audio=new Audio();audio.volume=vol();
 const go=()=>{const f=list[at++%list.length];if(audio.src)URL.revokeObjectURL(audio.src);audio.src=URL.createObjectURL(f.blob);audio.play().catch(()=>{})};audio.onended=go;go()}
document.addEventListener('pointerdown',()=>{if(!started){started=true;apply()}},{capture:true});
document.addEventListener('visibilitychange',()=>apply());
async function menu(){const mine=await files();
 modal('Ambiance musicale',`<div class="lab">Choisissez selon votre humeur</div>${seg('music',STYLES,set.music||'off')}<div class="lab">Volume</div>${seg('vol',[[1,'Doux'],[2,'Moyen'],[3,'Fort']],set.vol||2)}
  <div class="lab">Mes morceaux (${mine.length})</div>${mine.map(f=>`<div class="trk lab"><span>${esc(f.name)}</span><button data-del="${f.k}" aria-label="Retirer ${esc(f.name)}">✕</button></div>`).join('')}<label class="opt">Ajouter des fichiers audio<input type="file" id="mFiles" accept="audio/*" multiple></label>${mine.length>1?'<button id="mWipe">Tout retirer</button>':''}
  <div class="lab">Spotify, Deezer, YouTube</div><p class="lab">La musique se lance dans leur application, avec votre compte. Lancez-la, puis revenez au jeu.</p><div class="seg">${APPS.map(([t,u])=>`<button data-app="${u}">${t}</button>`).join('')}</div>
  
  <label class="opt">Sons des dés et des pions<input type="checkbox" id="mSnd" ${set.sound?'checked':''}></label>`);
 wire(set,()=>{save('bg.set2',set);started=true;apply()});
 $('mFiles').onchange=async e=>{await add([...e.target.files]);set.music='perso';save('bg.set2',set);apply();menu()};
 let armed=false;if($('mWipe'))$('mWipe').onclick=async e=>{if(!armed){armed=true;e.target.textContent='Toucher encore pour tout retirer';return}await clear();if(set.music==='perso')set.music='off';save('bg.set2',set);apply();menu()};
 $('body').querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{b.disabled=true;const k=+b.dataset.del,now=current();await remove(k);const left=await files();
  if(!left.length&&set.music==='perso'){set.music='off';save('bg.set2',set);apply()}else if(now===k)apply();else if(now!==null){list=left;at=left.findIndex(f=>f.k===now)+1}menu()});
 $('body').querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>external(b.dataset.app));

 $('mSnd').onchange=e=>{set.sound=e.target.checked;save('bg.set2',set)}}
return{menu,apply,state:()=>({playing:!!timer||!!audio,state:ctx&&ctx.state})}})();
