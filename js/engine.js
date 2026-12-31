/* Moteur : chaque camp compte dans son propre sens. 0 = sorti, 1..24 = flèches, 25 = barre. La flèche k d'un camp est la 25-k de l'autre. */
const clone=s=>[s[0].slice(),s[1].slice()];
function canOff(a){for(let i=7;i<=25;i++)if(a[i])return false;return true}
function single(s,p,from,d){const me=s[p],op=s[1-p];if(!me[from])return null;if(me[25]&&from!==25)return null;
 let to=from-d;if(to<=0){if(!canOff(me))return null;if(to<0){for(let i=from+1;i<=6;i++)if(me[i])return null}to=0}
 else if(op[oth(to)]>=(V().hit?2:1))return null;
 if(!V().hit&&!allowed(s,p,from,to))return null;return{from,to,die:d,hit:to>0&&V().hit&&op[oth(to)]===1}}
/* interdits des jeux sans frappe : tête, premier pion (postillon), murs */
function allowed(s,p,from,to){const v=V(),me=s[p],op=s[1-p];
 if(v.head&&from===24&&!me[26])return false;
 if(v.runner){let gone=me[0]>0;for(let i=1;i<=v.runner&&!gone;i++)if(me[i])gone=true;if(!gone&&from===24&&me[24]<15)return false}
 if(v.prime&&to>0){const has=i=>i===to||(me[i]-(i===from?1:0))>0;
  if(v.home&&[19,20,21,22,23,24].every(has))return false;
  const mine=new Array(25).fill(false);for(let i=1;i<=24;i++)if(has(i))mine[oth(i)]=true;
  let run=0;for(let k=1;k<=24;k++){run=mine[k]?run+1:0;if(run>=6){let past=op[0]>0;for(let q=1;q<=k-run&&!past;q++)if(op[q])past=true;
    /* jacquet : un postillon arrivé peut être enfermé */
    if(!past&&!(v.runner===6&&(op[0]>0||op.slice(1,7).some(n=>n))))return false}}}
 return true}
function apply(s,p,m){const n=clone(s);n[p][m.from]--;n[p][m.to]++;if(V().head&&m.from===24)n[p][26]--;if(V().hit&&m.to>0&&n[1-p][oth(m.to)]===1){n[1-p][oth(m.to)]=0;n[1-p][25]++}return n}
function movesFor(s,p,d){const r=[];for(let f=25;f>=1;f--){const m=single(s,p,f,d);if(m)r.push(m)}return r}
function without(dice,d){const r=dice.slice();r.splice(r.indexOf(d),1);return r}
const skey=s=>s[0].join()+'|'+s[1].join();
function depth(s,p,dice,memo){if(!dice.length)return 0;const k=skey(s)+dice.join('');let v=memo.get(k);if(v!==undefined)return v;v=0;
 for(const d of new Set(dice)){for(const m of movesFor(s,p,d)){v=Math.max(v,1+depth(apply(s,p,m),p,without(dice,d),memo));if(v===dice.length)break}if(v===dice.length)break}
 memo.set(k,v);return v}
/* coups autorisés maintenant : on doit jouer le maximum de dés, et le plus fort si un seul est jouable */
function legal(s,p,dice,atStart){const memo=new Map(),max=depth(s,p,dice,memo),r=[];if(!max)return r;
 for(const d of new Set(dice))for(const m of movesFor(s,p,d))if(1+depth(apply(s,p,m),p,without(dice,d),memo)===max)r.push(m);
 if(atStart&&max===1&&dice.length===2&&dice[0]!==dice[1]){const hi=Math.max(...dice);if(r.some(m=>m.die===hi))return r.filter(m=>m.die===hi)}
 return r}
/* toutes les positions finales possibles d'un tour */
function turns(s,p,dice){s=fresh(s,p,dice);const out=new Map(),seen=new Set();let max=0;
 (function go(st,left,path){const k=skey(st)+left.join('');if(seen.has(k))return;seen.add(k);let any=false;
  for(const d of new Set(left))for(const m of movesFor(st,p,d)){any=true;go(apply(st,p,m),without(left,d),path.concat(m))}
  if(!any||!left.length){if(path.length>max){max=path.length;out.clear()}if(path.length===max){const f=skey(st);if(!out.has(f))out.set(f,{state:st,moves:path})}}})(s,dice,[]);
 let r=[...out.values()];
 if(max===1&&dice.length===2&&dice[0]!==dice[1]){const hi=Math.max(...dice),h=r.filter(t=>t.moves[0].die===hi);if(h.length)r=h}
 return r}
const pips=a=>a.reduce((t,n,i)=>i>25?t:t+n*i,0);
function contact(s){let mx=0,oMx=0;for(let i=1;i<=25;i++){if(s[0][i])mx=i;if(s[1][i])oMx=i}return mx+oMx>25}
/* probabilité (sur 36) qu'au moins un pion isolé de p soit frappé au prochain lancer */
function hitChance(s,p){const me=s[p],op=s[1-p],blots=[];for(let i=1;i<=24;i++)if(me[i]===1)blots.push(oth(i));if(!blots.length)return 0;
 const src=op[25]?[25]:[];if(!V().hit)return 0;if(!op[25])for(let i=1;i<=24;i++)if(op[i])src.push(i);
 const open=t=>t>0&&me[oth(t)]<2;let tot=0;
 for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){let hit=false;
  outer:for(const t of blots)for(const f of src){const x=f-t;if(x<=0)continue;
   if(x===a||x===b){hit=true;break outer}
   if(a===b){for(let n=2;n<=4;n++){if(x===n*a){let ok=true;for(let j=1;j<n;j++)if(!open(f-j*a))ok=false;if(ok){hit=true;break outer}}}}
   else if(x===a+b&&(open(f-a)||open(f-b))){hit=true;break outer}}
  if(hit)tot+=a===b?1:2}
 return tot/36}
const PV=[0,1,2,3,7,10,9,8,4,3,2,1,1,1,1,1,1,1,3,5,7,6,4,3,2];
/* évaluation du point de vue de p, l'adversaire ayant la main */
function evaluate(s,p){const me=s[p],op=s[1-p];
 if(me[0]===15)return 1000+(op[0]===0?500:0);
 if(!V().hit)return evalRun(s,p);
 const pm=pips(me),po=pips(op);
 if(!contact(s)){let v=(po-pm)+me[0]*5-op[0]*5;for(let i=7;i<=24;i++)v-=me[i]*(i-6)*.35+me[i]*1.5;
  for(let i=1;i<=3;i++)v-=Math.max(0,me[i]-2)*1.2;for(let i=4;i<=6;i++)if(!me[i])v-=1;return v-4}
 let v=(po-pm)*.45,run=0,best=0,home=0;
 for(let i=1;i<=24;i++){if(me[i]>=2){v+=PV[i]*1.7;run++;if(run>best)best=run;if(i<=6)home++}else run=0;if(me[i]>3)v-=(me[i]-3)*2}
 for(let i=1;i<=24;i++)if(op[i]>=2&&i<=6)v-=PV[i]*.7;
 if(best>=3)v+=(best-2)*(best-2)*4;
 let risk=0;for(let i=1;i<=24;i++)if(me[i]===1)risk+=6+(25-i)*.55;
 const oh=op.slice(1,7).filter(n=>n>=2).length;
 v-=hitChance(s,p)*risk*(1+oh*.28);
 v+=op[25]*(8+home*5);v-=me[25]*(8+oh*5);
 v+=op[0]*-3+me[0]*3;
 return v}
const ROLLS=[];for(let a=1;a<=6;a++)for(let b=a;b<=6;b++)ROLLS.push([a,b,a===b?1:2]);
/* jeux sans frappe : avancer, occuper beaucoup de flèches devant l'adversaire, vider le départ */
function evalRun(s,p){const me=s[p],op=s[1-p];let v=(pips(op)-pips(me))*.35+me[0]*6-op[0]*6;
 const mine=new Array(25).fill(0);for(let i=1;i<=24;i++)if(me[i])mine[oth(i)]=1;
 /* part des pions adverses encore derrière la flèche k (numérotation adverse) */
 const behind=new Array(26).fill(0);for(let k=23;k>=0;k--)behind[k]=behind[k+1]+op[k+1]/15;
 let run=0;for(let k=1;k<=24;k++){if(mine[k]){run++;const b=behind[k];v+=b*(1.6+Math.min(run,5)*1.4)}else run=0}
 v-=Math.max(0,me[24]-1)*1.1;
 for(let i=1;i<24;i++){if(me[i]>3)v-=(me[i]-3)*.7;if(me[i]&&i>12)v+=.3}
 for(let i=1;i<=3;i++)v-=Math.max(0,me[i]-2)*.8;
 return v}
function rank(s,p,dice){return turns(s,p,dice).map(t=>({...t,score:evaluate(t.state,p)})).sort((a,b)=>b.score-a.score)}
/* 2 demi-coups : pour les meilleurs candidats, moyenne de la meilleure réponse adverse */
function rankDeep(s,p,dice,width=7){const r=rank(s,p,dice).slice(0,width);
 for(const c of r){if(c.state[p][0]===15){c.deep=c.score;continue}let sum=0;
  for(const [a,b,w] of ROLLS){let bs=-1e9,bst=c.state;const q=1-p;for(const t of turns(c.state,q,faces(a,b))){const e=evaluate(t.state,q);if(e>bs){bs=e;bst=t.state}}
   sum+=w*(bst[q][0]===15?-1000:evaluate(bst,p)+hitChance(bst,q)*6)}
  c.deep=sum/36*.6+c.score*.4}
 return r.sort((a,b)=>b.deep-a.deep)}
/* estimation grossière des chances de gain de p, qui a la main */
function winProb(s,p){const me=s[p],op=s[1-p];
 if(!V().hit||!contact(s)){const adj=a=>pips(a)+Math.max(0,a[1]-1)*2+Math.max(0,a[2]-1)+Math.max(0,a[3]-3)+(a[4]?0:1)+(a[5]?0:1)+(a[6]?0:1);
  const A=adj(me),B=adj(op);const z=(B-A+4)/Math.sqrt(Math.max(8,A+B))*2.1;return 1/(1+Math.exp(-z*1.3))}
 return 1/(1+Math.exp(-(evaluate(s,p)-evaluate(s,1-p))/55))}
