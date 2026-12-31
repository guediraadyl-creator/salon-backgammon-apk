/* ===== Atelier : tout est peint ici (bois, marqueterie, nacre, pierres) ===== */
const THEMES={
 ispahan:{n:'Ispahan',pt:'flame',ck:'stone',field:'ebony',med:'none',frame:'#43180f',felt:'#171216',p1:'#d9ae52',p2:'#1c8f96',c0:'#19b8c4',c1:'#1f3a9e'},
 nacre:{n:'Nacre',pt:'nacre',ck:'shell',field:'wood',med:'none',frame:'#3a2012',felt:'#5a3521',p1:'#e9e4d8',p2:'#2a2b31',c0:'#e8dfc6',c1:'#14564a'},
 orient:{n:'Orient',pt:'marquetry',ck:'turned',field:'wood',med:'rosette',frame:'#4a220e',felt:'#83461f',p1:'#f0c98a',p2:'#4a2110',c0:'#e9c890',c1:'#3b1c0f'},
 rubis:{n:'Rubis',pt:'facet',ck:'lacquer',field:'ebony',med:'diamond',frame:'#2b2730',felt:'#121015',p1:'#c5162e',p2:'#a9a7b0',c0:'#f3ead8',c1:'#8c0f24'},
 jade:{n:'Jade',pt:'jade',ck:'turned',field:'wood',med:'rosette',frame:'#a9672f',felt:'#d79d5c',p1:'#1f7a66',p2:'#12574d',c0:'#f3e2bd',c1:'#0f5a4c'},
 atlas:{n:'Atlas',pt:'marquetry',ck:'marble',field:'wood',med:'atlas',frame:'#3a1a0a',felt:'#6a3414',p1:'#ecc993',p2:'#2c1206',c0:'#f4ecd8',c1:'#241a16'},
 riviera:{n:'Riviera',pt:'facet',ck:'marble',field:'velvet',med:'star',frame:'#5a2f17',felt:'#1b1a19',p1:'#e8953c',p2:'#3f7347',c0:'#f0e4b8',c1:'#d9382b'}};
const GOLD=['#7a5318','#f7e2a0','#b98a35','#fff0bd','#8a5f1d'];
function rand(seed){let a=seed*2654435761>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mix(c,k){const n=parseInt(c.slice(1),16),t=k<0?0:255,p=Math.abs(k);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(t-v)*p).toString(16).padStart(2,'0')).join('')}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function lin(x,a,b,c,d,stops){const g=x.createLinearGradient(a,b,c,d);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
const gold=(x,a,b,c,d)=>lin(x,a,b,c,d,GOLD);
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function circle(x,a,b,r){x.beginPath();x.arc(a,b,r,0,7)}
function wood(x,X,Y,w,h,base,seed,vert=true){const R=rand(seed);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
 x.fillStyle=base;x.fillRect(X,Y,w,h);
 x.translate(X+w/2,Y+h/2);if(vert)x.rotate(Math.PI/2);const L=vert?h:w,T=vert?w:h;
 for(let i=0;i<T*.9;i++){const y=-T/2+R()*T,dark=R()<.6;x.strokeStyle=dark?'rgba(20,6,0,'+(.04+R()*.2)+')':'rgba(255,205,140,'+(.03+R()*.13)+')';
  x.lineWidth=.4+R()*R()*5;const a=2+R()*9,f=.004+R()*.012,ph=R()*7;x.beginPath();for(let u=-L/2;u<=L/2+10;u+=10){const v=y+Math.sin(u*f+ph)*a+Math.sin(u*.021+y*.03)*4;u===-L/2?x.moveTo(u,v):x.lineTo(u,v)}x.stroke()}
 for(let i=0;i<14;i++){const u=-L/2+R()*L,v=-T/2+R()*T,r=20+R()*70,g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,R()<.5?'rgba(255,190,110,.13)':'rgba(15,4,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2)}
 x.restore();
 x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();const Q=rand(seed+5);
 /* pores du bois */
 for(let i=0;i<w*h/110;i++){const u=X+Q()*w,v=Y+Q()*h,l=2+Q()*7;x.strokeStyle=Q()<.7?'rgba(18,5,0,.32)':'rgba(255,214,160,.2)';x.lineWidth=.6+Q()*.5;x.beginPath();x.moveTo(u,v);x.lineTo(u+(vert?Q()-.5:l),v+(vert?l:Q()-.5));x.stroke()}
 /* moirage (ronce) */
 for(let p=Q()*30;p<(vert?h:w);p+=14+Q()*34){const g=vert?lin(x,0,Y+p,0,Y+p+16,['#ffd59000','#ffd5900e','#ffd59000']):lin(x,X+p,0,X+p+16,0,['#ffd59000','#ffd5900e','#ffd59000']);x.fillStyle=g;if(vert)x.fillRect(X,Y+p,w,16);else x.fillRect(X+p,Y,16,h)}
 /* noeuds */
 for(let k=0;k<Math.max(1,w*h/220000);k++){const u=X+Q()*w,v=Y+Q()*h;for(let r=2;r<17;r+=2.6){x.strokeStyle='rgba(30,9,0,'+(.34-r*.017)+')';x.lineWidth=1.2;x.beginPath();x.ellipse(u,v,vert?r*.6:r*2.2,vert?r*2.2:r*.6,0,0,7);x.stroke()}}
 x.restore();grain(x,X,Y,w,h,seed,.05,Math.round(w*h/40))}
function grain(x,X,Y,w,h,seed,a,n){const R=rand(seed+9);for(let i=0;i<n;i++){x.fillStyle=R()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a*2.5})`;x.fillRect(X+R()*w,Y+R()*h,1,1.4)}}
/* mosaïque de coquille : éclats irisés */
function shards(x,X,Y,w,h,base,seed,size=9){const R=rand(seed),dark=parseInt(base.slice(1,3),16)<110;x.fillStyle=mix(base,dark?-.45:-.35);x.fillRect(X,Y,w,h);
 for(let gy=Y-size;gy<Y+h+size;gy+=size)for(let gx=X-size;gx<X+w+size;gx+=size){const cx=gx+R()*size*.7,cy=gy+R()*size*.7,n=4+(R()*3|0);x.beginPath();for(let k=0;k<n;k++){const a=k/n*6.283+R()*.6,r=size*(.45+R()*.3);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();
  const t=R()*(dark?.5:.6)-(dark?.1:.18);x.fillStyle=mix(base,t);x.fill();if(R()<.3){x.fillStyle=`hsla(${[165,200,310,45][R()*4|0]},70%,70%,${dark?.2:.3})`;x.fill()}}}
function triPath(x,cx,base,tip,w){x.beginPath();x.moveTo(cx-w/2,base);x.lineTo(cx,tip);x.lineTo(cx+w/2,base);x.closePath()}
function diamond(x,a,b,rx,ry){x.beginPath();x.moveTo(a,b-ry);x.lineTo(a+rx,b);x.lineTo(a,b+ry);x.lineTo(a-rx,b);x.closePath()}
function point(x,t,C,cx,base,d,alt,i){ /* d = sens (+1 depuis le haut) */
 const L=Math.min(440,(BOT-TOP)*.41),z=L/278,tip=base+d*L,col=alt?C.p1:C.p2,w=CW-8;x.save();
 if(t.pt==='marquetry'||t.pt==='jade'){
  const shape=()=>{x.beginPath();x.moveTo(cx-12,base);x.bezierCurveTo(cx-27,base+d*60*z,cx-10,base+d*150*z,cx,base+d*(L-30));x.bezierCurveTo(cx+10,base+d*150*z,cx+27,base+d*60*z,cx+12,base);x.closePath()};
  shape();x.shadowColor='#0009';x.shadowBlur=5;x.fillStyle=col;x.fill();x.shadowBlur=0;x.save();shape();x.clip();
  if(t.pt==='jade'){const R=rand(i+40);x.fillStyle=col;x.fillRect(cx-30,Math.min(base,tip),60,L);for(let k=0;k<26;k++){const u=cx-30+R()*60,v=base+d*R()*L;x.strokeStyle=R()<.5?mix(col,.28):mix(col,-.4);x.lineWidth=.8+R()*2.5;for(let r=3;r<22;r+=5){circle(x,u,v,r+R()*3);x.stroke()}}}
  else wood(x,cx-30,Math.min(base,tip),60,L,col,i+70);
  x.restore();shape();x.lineWidth=3.2;x.strokeStyle='#200b02';x.stroke();x.lineWidth=1;x.strokeStyle=mix(C.felt,.45);x.stroke();
  x.fillStyle=col;x.strokeStyle='#200b02';x.lineWidth=2;
  diamond(x,cx,base+d*(L-19),6,10);x.fill();x.stroke();circle(x,cx,base+d*(L-4),3.6);x.fill();x.stroke();
  for(const s of[-1,1]){circle(x,cx+s*9,base+d*(L-23),2.4);x.fill();x.stroke()}
 }else if(t.pt==='flame'){
  if(alt){triPath(x,cx,base,tip,22);x.shadowColor='#000';x.shadowBlur=6;x.fillStyle=gold(x,cx-12,0,cx+12,0);x.fill();x.shadowBlur=0;x.strokeStyle='#fff3c066';x.beginPath();x.moveTo(cx,base);x.lineTo(cx,tip);x.stroke()}
  else{triPath(x,cx,base,tip,w);x.save();x.clip();const cols=[C.p2,'#f0e6cf','#b5532a','#15204f',C.p2,'#d9ae52','#7a2418'];
   for(let k=-3;k<L/9.5+7;k++){x.fillStyle=cols[(k+70)%cols.length];x.beginPath();const y=base+d*k*9.5;x.moveTo(cx-30,y);for(let s=0;s<=10;s++)x.lineTo(cx-30+s*6,y+d*(s%2?13:0)+d*(30-Math.abs(s*6-30))*.45);for(let s=10;s>=0;s--)x.lineTo(cx-30+s*6,y+d*9.5+d*(s%2?13:0)+d*(30-Math.abs(s*6-30))*.45);x.fill()}
   grain(x,cx-30,Math.min(base,tip),60,L,i,.18,900);x.restore();triPath(x,cx,base,tip,w);x.strokeStyle=gold(x,cx-25,0,cx+25,0);x.lineWidth=1.6;x.stroke()}
 }else if(t.pt==='nacre'){
  triPath(x,cx,base,tip,w);x.save();x.shadowColor='#000b';x.shadowBlur=7;x.fillStyle=col;x.fill();x.shadowBlur=0;x.clip();shards(x,cx-28,Math.min(base,tip),56,L,col,i+5);
  const inv=alt?C.p2:C.p1;for(let k=0;k<3;k++){const y=base+d*(30+k*66)*z;x.fillStyle=mix(inv,0);if(i%2){circle(x,cx,y+d*8,8-k*2);x.fill()}else{for(const s of[-1,1]){x.beginPath();x.ellipse(cx+s*(8-k*2),y+d*12,6-k,19-k*4,s*.45*d,0,7);x.fill()}}circle(x,cx,y+d*40,3.2-k*.6);x.fill()}
  x.restore();triPath(x,cx,base,tip,w);x.strokeStyle=gold(x,cx-25,0,cx+25,0);x.lineWidth=2.2;x.stroke();
 }else{ /* facettes */
  for(const s of[-1,1]){x.beginPath();x.moveTo(cx,base);x.lineTo(cx+s*w/2,base);x.lineTo(cx,tip);x.closePath();x.fillStyle=lin(x,cx,base,cx,tip,[mix(col,s<0?.22:-.18),mix(col,s<0?-.05:-.42)]);x.fill()}
  const R=rand(i+3);triPath(x,cx,base,tip,w);x.save();x.clip();for(let k=0;k<70;k++){x.strokeStyle=R()<.5?'#ffffff14':'#00000022';x.lineWidth=R()*3;const u=cx-28+R()*56,v=base+d*R()*L;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+R()*10-5,v+d*20,u+R()*16-8,v+d*45);x.stroke()}x.restore();
  triPath(x,cx,base,tip,w);x.strokeStyle=gold(x,cx-25,0,cx+25,0);x.lineWidth=1.3;x.stroke()}
 x.restore()}
function petals(x,n,r0,r1,width){for(let k=0;k<n;k++){x.save();x.rotate(k/n*6.2832);x.beginPath();x.moveTo(0,-r0);x.quadraticCurveTo(width,-(r0+r1)/2,0,-r1);x.quadraticCurveTo(-width,-(r0+r1)/2,0,-r0);x.fill();x.stroke();x.restore()}}
function medallion(x,t,C,cx,cy){if(t.med==='none')return;x.save();x.translate(cx,cy);
 if(t.med==='atlas'){ /* gravure géométrique en gradins */
  const step=r=>{const q=r/4;x.beginPath();const pts=[[-q,-r],[q,-r],[q,-r+q],[2*q,-r+q],[2*q,-2*q],[3*q,-2*q],[3*q,-q],[r,-q],[r,q],[3*q,q],[3*q,2*q],[2*q,2*q],[2*q,3*q],[q,3*q],[q,r],[-q,r],[-q,3*q],[-2*q,3*q],[-2*q,2*q],[-3*q,2*q],[-3*q,q],[-r,q],[-r,-q],[-3*q,-q],[-3*q,-2*q],[-2*q,-2*q],[-2*q,-r+q],[-q,-r+q]];pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
  step(92);x.fillStyle='#e6bd84';x.fill();for(const[r,w]of[[92,4],[80,2],[66,4],[52,1.5]]){step(r);x.strokeStyle='#2b1004';x.lineWidth=w;x.stroke()}
  for(let k=0;k<4;k++){x.save();x.rotate(k*Math.PI/2);x.fillStyle='#2b1004';diamond(x,0,-32,8,13);x.fill();x.lineWidth=2.5;circle(x,14,-14,7);x.stroke();x.restore()}
  diamond(x,0,0,12,12);x.fillStyle='#2b1004';x.fill();x.restore();return}
 const hi=t.pt==='jade'?C.p1:'#f0c98a',lo='#2a0f04';x.shadowColor='#0007';x.shadowBlur=6;
 if(t.med==='rosette'){const R=76;x.fillStyle=hi;circle(x,0,0,R);x.fill();x.shadowBlur=0;wood(x,-R+6,-R+6,0,0,hi,1);x.save();circle(x,0,0,R-4);x.clip();wood(x,-R,-R,R*2,R*2,hi,33,false);x.restore();
  x.strokeStyle=lo;x.lineWidth=2.5;for(const r of[R,R-7,R-15]){circle(x,0,0,r);x.stroke()}
  x.fillStyle=lo;for(let k=0;k<44;k++){const a=k/44*6.283;circle(x,Math.cos(a)*(R-11),Math.sin(a)*(R-11),2);x.fill()}
  x.fillStyle=t.pt==='jade'?'#d79d5c':'#6d3214';x.lineWidth=1.5;petals(x,16,20,R-18,13);x.fillStyle=hi;petals(x,8,6,36,13);x.fillStyle=gold(x,-10,-10,10,10);circle(x,0,0,10);x.fill();x.stroke()}
 else if(t.med==='diamond'){for(const[a,b,c]of[[46,84,C.p1],[37,68,'#efe8da'],[29,53,'#121015'],[20,37,C.p1],[9,17,gold(x,-9,-17,9,17)]]){diamond(x,0,0,a,b);x.fillStyle=c;x.fill();x.shadowBlur=0;x.strokeStyle=gold(x,-a,-b,a,b);x.lineWidth=1.5;x.stroke()}
  for(const u of[-62,62]){diamond(x,u,0,9,15);x.fillStyle=C.p1;x.fill();x.stroke()}}
 else{x.lineWidth=1;x.strokeStyle='#0006';for(let k=0;k<8;k++){x.save();x.rotate(k*Math.PI/4);const L=k%2?48:78;for(const s of[-1,1]){x.beginPath();x.moveTo(0,0);x.lineTo(s*12,-18);x.lineTo(0,-L);x.closePath();x.fillStyle=s<0?gold(x,-12,-L,0,0):'#6b451b';x.fill();x.stroke()}x.restore()}x.fillStyle='#1b1a19';circle(x,0,0,7);x.fill()}
 x.restore()}
function rosetteSmall(x,a,b,r){x.save();x.translate(a,b);x.fillStyle=gold(x,-r,-r,r,r);x.strokeStyle='#3a2005';x.lineWidth=.8;petals(x,8,2,r,r*.42);circle(x,0,0,r*.3);x.fill();x.stroke();x.restore()}
function hinge(x,a,b){x.save();x.fillStyle=gold(x,a-13,b,a+13,b);x.shadowColor='#000';x.shadowBlur=4;rr(x,a-13,b-24,26,48,4);x.fill();x.shadowBlur=0;x.fillStyle='#5b3c10';x.fillRect(a-1,b-24,2,48);for(const[u,v]of[[-7,-15],[7,-15],[-7,15],[7,15]]){circle(x,a+u,b+v,2.4);x.fill()}x.restore()}
function paintBoard(canvas,t,C,S=2){canvas.width=W*S;canvas.height=H*S;const x=canvas.getContext('2d');x.scale(S,S);
 rr(x,0,0,W,H,24);x.clip();wood(x,0,0,W,H,C.frame,11,false);
 /* moulure extérieure et perlage */
 x.lineWidth=8;x.strokeStyle=lin(x,0,0,W,H,['#ffffff40','#00000000','#00000090']);rr(x,3,3,W-6,H-6,21);x.stroke();
 x.lineWidth=1.5;x.strokeStyle=gold(x,0,0,W,H);rr(x,10,10,W-20,H-20,16);x.stroke();
 const fields=[[M,CW*6],[M+CW*7,CW*6],[TRAY,CW-10]];
 for(const[X,w]of fields){const h=BOT-TOP;
  if(t.field==='wood')wood(x,X,TOP,w,h,C.felt,X+3);else{x.fillStyle=C.felt;x.fillRect(X,TOP,w,h);if(t.field==='ebony')wood(x,X,TOP,w,h,C.felt,X+5);grain(x,X,TOP,w,h,X,t.field==='velvet'?.09:.035,w*h/7)}}
 for(let a=1;a<=24;a++){const g=pointGeo(a);point(x,t,C,g.x,g.top?TOP:BOT,g.top?1:-1,(a+(g.top?1:0))%2===1,a)}
 for(const X of[M+CW*3,M+CW*10])medallion(x,t,C,X,H/2);
 /* profondeur des caissons + filets de laiton */
 for(const[X,w]of fields){const h=BOT-TOP;x.save();x.beginPath();x.rect(X,TOP,w,h);x.clip();x.shadowColor='#000';x.shadowBlur=18;x.lineWidth=16;x.strokeStyle='#000';x.strokeRect(X-8,TOP-8,w+16,h+16);x.restore();
  x.lineWidth=2;x.strokeStyle=gold(x,X,TOP,X+w,BOT);x.strokeRect(X-2,TOP-2,w+4,h+4);x.lineWidth=1;x.strokeStyle='#0009';x.strokeRect(X-5,TOP-5,w+10,h+10)}
 const gl=x.createRadialGradient(W*.3,H*.2,40,W*.4,H*.4,W*.8);gl.addColorStop(0,'#fff6e022');gl.addColorStop(.5,'#fff0');gl.addColorStop(1,'#0000004d');x.fillStyle=gl;x.fillRect(0,0,W,H);
 x.fillStyle=gold(x,0,0,0,H);for(const yy of[TOP-10,BOT+10])for(let u=M+4;u<TRAY+CW-12;u+=13){if(u>BARX-34&&u<BARX+28)continue;const col=(u-M)%CW;if(col>16&&col<40)continue;circle(x,u,yy,1.7);x.fill()}
 for(const[a,b]of[[13,13],[W-13,13],[13,H-13],[W-13,H-13]])rosetteSmall(x,a+(a<50?3:-3),b+(b<50?3:-3),13);
 x.fillStyle='#000a';x.fillRect(BARX-1,0,2,H);x.fillStyle='#ffffff22';x.fillRect(BARX+1,0,1,H);
 hinge(x,BARX,190);hinge(x,BARX,H-190)}
/* ----- pions ----- */
function paintChecker(t,color,other,variant,raw){const c=cv(150,150),x=c.getContext('2d'),R=rand(variant*31+parseInt(color.slice(1),16)%997);x.translate(75,75);
 const r=72;circle(x,0,0,r);x.fillStyle=color;x.fill();x.save();x.clip();
 if(t.ck==='stone'){for(let i=0;i<90;i++){const u=R()*150-75,v=R()*150-75,g=x.createRadialGradient(u,v,0,u,v,6+R()*26);g.addColorStop(0,mix(color,R()<.5?.3:-.45)+'bb');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(-75,-75,150,150)}
  for(let i=0;i<8;i++){x.strokeStyle=R()<.5?'#e8fbff55':'#04122a66';x.lineWidth=.6+R()*2;x.beginPath();let u=-75,v=R()*150-75;x.moveTo(u,v);while(u<75){u+=12+R()*18;v+=R()*36-18;x.lineTo(u,v)}x.stroke()}
  for(let i=0;i<60;i++){x.fillStyle='#ffe08a';x.fillRect(R()*140-70,R()*140-70,1+R()*2,1+R()*2)}}
 else if(t.ck==='marble'){for(let i=0;i<22;i++){x.strokeStyle=mix(color,R()<.55?.4:-.3)+'88';x.lineWidth=2+R()*11;x.beginPath();x.moveTo(R()*200-100,R()*200-100);x.bezierCurveTo(R()*200-100,R()*200-100,R()*200-100,R()*200-100,R()*200-100,R()*200-100);x.stroke()}}
 else if(t.ck==='turned'){wood(x,-75,-75,150,150,color,variant*7+2,false)}
 else if(t.ck==='shell'){shards(x,-75,-75,150,150,color,variant+60,13)}
 x.restore();
 const rim=(rad,w,style)=>{x.lineWidth=w;x.strokeStyle=style;circle(x,0,0,rad);x.stroke()};
 if(t.ck==='turned'){for(const[q,w]of[[54,7],[34,5],[13,4]]){rim(q,w,lin(x,-q,-q,q,q,['#00000099','#00000022','#ffffff77']));rim(q+w/2+1,1.5,'#0007')}rim(66,7,gold(x,-70,-70,70,70));rim(62,1.5,'#000a')}
 else if(t.ck==='shell'){rim(65,9,gold(x,-70,-70,70,70));rim(59,2,'#0008');for(let k=0;k<3;k++){const a=k*2.094-1.57+variant*.5,u=Math.cos(a)*27,v=Math.sin(a)*27;x.save();x.translate(u,v);circle(x,0,0,20);x.clip();shards(x,-22,-22,44,44,'#e6e9e2',k+variant*3,8);x.restore();x.lineWidth=2.5;x.strokeStyle=gold(x,u-20,v-20,u+20,v+20);circle(x,u,v,20);x.stroke()}}
 else if(t.ck==='stone'){rim(66,10,gold(x,-70,-70,70,70));rim(60,1.5,'#000a');rim(71,1.5,'#000a')}
 else if(t.ck==='lacquer'){rim(52,3,gold(x,-52,-52,52,52));rim(34,12,lin(x,-40,-40,40,40,['#00000070','#ffffff50']));rim(12,3,gold(x,-12,-12,12,12))}
 else rim(58,4,lin(x,-60,-60,60,60,['#00000050','#ffffff60']));
 for(let q=10;q<66;q+=7){rim(q,.7,q%2?'#ffffff12':'#00000018')}
 rim(r-2,4,lin(x,-60,-70,60,70,['#ffffffaa','#ffffff00','#000000aa']));
 let g=x.createRadialGradient(-26,-32,2,0,0,r);g.addColorStop(0,'#ffffff66');g.addColorStop(.45,'#ffffff08');g.addColorStop(1,'#00000066');x.fillStyle=g;circle(x,0,0,r);x.fill();
 x.fillStyle='#ffffff50';x.beginPath();x.ellipse(-22,-42,26,9,-.55,0,7);x.fill();
 return raw?c:c.toDataURL()}
function paintDie(v,body,pip){const c=cv(128,140),x=c.getContext('2d');rr(x,6,18,116,116,26);x.fillStyle=mix(body,-.45);x.fill();
 rr(x,6,6,116,116,26);x.fillStyle=lin(x,6,6,122,122,[mix(body,.45),body,mix(body,-.18)]);x.fill();x.lineWidth=3;x.strokeStyle=lin(x,0,0,128,128,['#fff9','#fff0','#0007']);x.stroke();
 for(const i of PIPS[v]){const u=64+(i%3-1)*33,w=64+((i/3|0)-1)*33;circle(x,u,w,12);x.fillStyle=pip;x.fill();x.lineWidth=2.5;x.strokeStyle=lin(x,u-12,w-12,u+12,w+12,['#000a','#fff8']);x.stroke()}
 return c.toDataURL()}
/* couvercle sculpté de l'écran d'accueil */
function paintLid(c){c.width=1100;c.height=900;const x=c.getContext('2d');rr(x,0,0,1100,900,60);x.clip();wood(x,0,0,1100,900,'#54270f',21,false);
 const carve=fn=>{x.save();x.translate(4,5);x.fillStyle=x.strokeStyle='#160601cc';fn();x.restore();x.save();x.translate(-3,-3);x.fillStyle=x.strokeStyle='#ffcf9066';fn();x.restore();x.save();x.fillStyle=x.strokeStyle='#7a3f1a';fn();x.restore()};
 const frame=(m,w)=>carve(()=>{x.lineWidth=w;rr(x,m,m,1100-2*m,900-2*m,50-m/3);x.stroke()});frame(28,14);frame(92,6);
 carve(()=>{for(let u=80;u<=1020;u+=36){circle(x,u,60,10);x.fill();circle(x,u,840,10);x.fill()}for(let v=96;v<=804;v+=36){circle(x,60,v,10);x.fill();circle(x,1040,v,10);x.fill()}});
 const scroll=(a,b,sx,sy)=>carve(()=>{x.save();x.translate(a,b);x.scale(sx,sy);x.lineCap='round';x.lineWidth=14;x.beginPath();x.moveTo(0,170);x.bezierCurveTo(-5,40,60,-5,170,0);x.bezierCurveTo(250,5,230,100,170,80);x.bezierCurveTo(140,68,150,35,180,40);x.stroke();x.lineWidth=9;x.beginPath();x.moveTo(12,100);x.bezierCurveTo(60,80,110,100,100,145);x.bezierCurveTo(92,175,55,160,68,135);x.stroke();for(const[u,v,r]of[[45,45,.8],[120,42,.2],[35,145,1.4]]){x.beginPath();x.ellipse(u,v,28,10,r,0,7);x.fill()}x.restore()});
 scroll(130,130,1,1);scroll(970,130,-1,1);scroll(130,770,1,-1);scroll(970,770,-1,-1);
 x.save();x.translate(550,450);x.shadowColor='#000';x.shadowBlur=30;x.fillStyle='#3a180a';circle(x,0,0,250);x.fill();x.shadowBlur=0;
 carve(()=>{x.lineWidth=12;circle(x,0,0,250);x.stroke();x.lineWidth=5;circle(x,0,0,225);x.stroke();for(let k=0;k<48;k++){const a=k/48*6.283;circle(x,Math.cos(a)*238,Math.sin(a)*238,6);x.fill()}});
 x.fillStyle='#b9793c';x.strokeStyle='#2a0f04';x.lineWidth=4;petals(x,24,120,212,34);x.fillStyle='#8a4a20';petals(x,12,70,170,54);x.fillStyle='#d9a05c';petals(x,8,20,110,44);
 x.fillStyle=gold(x,-55,-55,55,55);circle(x,0,0,52);x.fill();x.stroke();x.fillStyle='#4a220e';petals(x,8,5,42,17);x.restore();
 const g=x.createRadialGradient(350,230,30,550,450,700);g.addColorStop(0,'#ffe8c044');g.addColorStop(.5,'#0000');g.addColorStop(1,'#000a');x.fillStyle=g;x.fillRect(0,0,1100,900)}
