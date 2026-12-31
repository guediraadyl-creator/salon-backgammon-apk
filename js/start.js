/* démarrage */
function relayout(){if(G&&!busy&&$('app').classList.contains('duo')!==duoNow())ui();fit();if(G)draw()}
$('ver').textContent=versionText();
const App=plug('App');if(App){App.addListener('backButton',back);
 App.getInfo().then(i=>{BUILD=i.build;$('ver').textContent=$('homeVer').textContent=versionText();checkUpdate()}).catch(()=>{})}
$('bOpen').onclick=()=>{rattle();click(300,.2,.3);showHome();$('intro').classList.add('open');setTimeout(()=>$('intro').hidden=true,1100)};
/* l'icône reste à l'écran pendant que le plateau se prépare : le bouton du coffret répond ensuite tout de suite */
const born=Date.now();
setTimeout(()=>{fit();const saved=load('bg.game',null);
 if(saved&&saved.s)restore(saved);else newMatch(load('bg.cfg',{mode:'ai',level:1,len:3}));
 new ResizeObserver(()=>relayout()).observe($('stage'));
 document.fonts&&document.fonts.ready.then(()=>G&&draw());
 setTimeout(()=>{$('splash').classList.add('out');setTimeout(()=>$('splash').remove(),400)},Math.max(0,1200-(Date.now()-born)))},80);

/* mise à jour : on compare avec la dernière version publiée */
let newer=0;
const apkLink=()=>`https://github.com/${DEPOT}/releases/latest/download/salon-backgammon.apk`;
async function checkUpdate(){if(typeof DEPOT==='undefined'||!BUILD)return;
 try{const r=await fetch(`https://api.github.com/repos/${DEPOT}/releases/latest`);if(!r.ok)return;
  const n=+(/^v1\.0\.(\d+)/.exec((await r.json()).tag_name)||[])[1];if(!(n>+BUILD))return;newer=n;showUpdate()}catch{}}
function showUpdate(){$('bMenu').classList.add('new');if(!$('home').hidden)showHome();
 const b=document.createElement('button');b.id='bUpd';b.textContent='Nouvelle version : mettre à jour';b.onclick=()=>{location.href=apkLink()};$('ver').before(b)}
