/* Les jeux de tables du monde. Chaque camp compte dans son propre sens : 24 = départ lointain, 1 = dernière flèche, 0 = sorti, 25 = barre.
   par : les deux camps tournent dans le même sens (la flèche k de l'un est la k±12 de l'autre), sinon ils se croisent (25-k). */
const mk=o=>()=>{const a=new Array(26).fill(0);for(const [i,n] of Object.entries(o))a[i]=n;return a};
const STD={24:2,13:5,8:3,6:5};
const VARIANTS={
 bg:{n:'Backgammon',from:'Angleterre, XVIIe siècle · joué dans le monde entier',short:'La course avec frappe et videau.',start:mk(STD),dbl:4,hit:true,cube:true,gam:2,triple:true,
  rules:['<b>But.</b> Ramener ses 15 pions dans son jan intérieur (flèches 1 à 6), puis les sortir avant l’adversaire.','<b>Dés.</b> Un double se joue quatre fois. Il faut jouer les deux dés si possible, sinon le plus fort.','<b>Frapper.</b> Un pion seul peut être frappé et part sur la barre. Deux pions ou plus ferment la flèche.','<b>Points.</b> Gammon (le perdant n’a rien sorti) : double. Backgammon (en plus, un pion sur la barre ou chez vous) : triple.','<b>Videau.</b> Avant de lancer, vous pouvez proposer de doubler. Partie Crawford : pas de videau quand un joueur arrive à un point du match.']},
 tavla:{n:'Tavla',from:'Turquie · le jeu des cafés',short:'Comme le backgammon, sans videau ni triple.',start:mk(STD),dbl:4,hit:true,cube:false,gam:2,triple:false,reroll:true,
  rules:['<b>Placement et marche</b> : ceux du backgammon.','<b>Ouverture.</b> Chacun lance un dé ; le plus fort commence et relance les deux dés.','<b>Points.</b> Partie : 1. Mars (le perdant n’a rien sorti) : 2. Pas de victoire triple, pas de videau.']},
 irish:{n:'Irlandais · Toutes Tables',from:'Europe médiévale · ancêtre du backgammon',short:'Le double ne se joue qu’une fois.',start:mk(STD),dbl:2,hit:true,cube:false,gam:1,triple:false,
  rules:['<b>Ancêtre du backgammon</b> (Irish), proche des « Todas Tablas » du livre d’Alphonse X (1283).','<b>Doubles.</b> Chaque dé se joue une seule fois, même sur un double.','<b>Frapper</b> et rentrer : comme au backgammon.','<b>Points.</b> Le premier à tout sortir gagne 1 point. Pas de gammon.']},
 nard:{n:'Nard ancien',from:'Perse, VIe siècle · reconstitution',short:'L’ancêtre persan, avec un autre placement.',start:mk({24:2,13:3,8:3,7:2,6:3,3:2}),dbl:4,hit:true,cube:false,gam:1,triple:false,
  rules:['<b>Reconstitution</b> d’après le récit attribué à Bozorgmehr. Les textes sont incomplets : le double joué quatre fois est un choix de cette application.','<b>Frapper.</b> Un pion seul est frappé et doit rentrer dans le premier quart avant tout autre coup.','<b>Points.</b> Le premier à tout sortir gagne 1 point.']},
 long:{n:'Nardy long',from:'Russie et Caucase',short:'Pas de frappe : les deux camps tournent dans le même sens.',start:mk({24:15}),dbl:4,hit:false,par:true,head:true,prime:true,gam:2,reroll:true,
  rules:['<b>Départ.</b> Les 15 pions sont empilés sur la « tête ». Les deux camps tournent dans le même sens.','<b>Pas de frappe.</b> Un seul pion suffit à fermer une flèche.','<b>La tête.</b> Un seul pion peut la quitter par tour. Au premier tour, deux sur un double 3, 4 ou 6.','<b>Mur de six.</b> Interdit d’enfermer les 15 pions adverses derrière six flèches de suite : l’un d’eux doit être passé devant.','<b>Points.</b> 1 point ; Mars (l’adversaire n’a rien sorti) : 2.']},
 fevga:{n:'Fevga · Moultezim',from:'Grèce et Turquie',short:'Le premier pion doit s’échapper avant les autres.',start:mk({24:15}),dbl:4,hit:false,par:true,runner:11,prime:true,home:true,gam:2,reroll:true,
  rules:['<b>Départ.</b> Les 15 pions dans le coin opposé. Les deux camps tournent dans le même sens.','<b>Premier pion.</b> Il doit dépasser le point de départ adverse avant qu’un autre pion ne bouge.','<b>Pas de frappe.</b> Un seul pion tient une flèche.','<b>Murs.</b> Interdit d’occuper les six flèches de son quart de départ, ou d’enfermer les 15 pions adverses derrière six flèches de suite.','<b>Points.</b> 1 point ; 2 si l’adversaire n’a rien sorti.']},
 jacquet:{n:'Jacquet',from:'France, XIXe siècle',short:'Envoyez d’abord le postillon.',start:mk({24:15}),dbl:4,hit:false,par:true,runner:6,prime:true,gam:2,reroll:true,
  rules:['<b>Départ.</b> Les 15 pions au talon. Les deux camps tournent dans le même sens.','<b>Postillon.</b> Un premier pion doit atteindre le dernier quart avant qu’un autre ne bouge.','<b>Pas de frappe.</b> Un seul pion tient une flèche.','<b>Bouchon.</b> Six flèches de suite bloquent l’adversaire. Dans cette application, on ne peut pas y enfermer un postillon non arrivé.','<b>Points.</b> 1 point ; 2 si l’adversaire n’a rien sorti.']}
};
const vid=()=>(typeof G!=='undefined'&&G&&G.cfg&&VARIANTS[G.cfg.v])?G.cfg.v:'bg';
const V=()=>VARIANTS[vid()];
/* flèche de l'adversaire qui correspond à ma flèche k (la correspondance marche dans les deux sens) */
const oth=k=>V().par?(k>12?k-12:k+12):25-k;
const faces=(a,b)=>a===b?new Array(V().dbl).fill(a):[a,b];
/* règle de la tête : l'indice 26 garde le nombre de pions qu'on peut encore en retirer ce tour */
function fresh(s,p,dice){const n=[s[0].slice(),s[1].slice()];if(V().head)n[p][26]=(n[p][24]===15&&dice.length===4&&[3,4,6].includes(dice[0]))?2:1;return n}
