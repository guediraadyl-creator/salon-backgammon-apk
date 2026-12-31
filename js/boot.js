/* restaure la sauvegarde native, attend les polices, puis lance le jeu */
(async()=>{
 const P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences;
 if(P)for(const key of ['bg.set2','bg.cfg','bg.game','bg.hist','bg.tour','bg.names','bg.srv','bg.pid','bg.me','bg.room','bg.avail','bg.seen','bg.saved','bg.boards','bg.rooms','bg.read'])try{const {value}=await P.get({key});if(value&&!localStorage.getItem(key))localStorage.setItem(key,value)}catch{}
 for(const n of ['config','variants','engine','art','ui','club','clock','music','net','qr','keep','gloss','home','start'])await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='js/'+n+'.js';s.onload=ok;s.onerror=ko;document.body.appendChild(s)});
})();
