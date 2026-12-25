// Le décor des énigmes, suite : la grotte aux étoiles et l'air des conques, les champignons de la chouette, les fleurs à lucioles, les pierres étoilées,
// le pommier sous son nuage, le hérisson, et au jardin la balance de rochers, l'île au prisme et les miroirs.
import * as T from './lib/three.module.min.js';
import {sol,LIEUX,mat,palit,fond,boule,cyl,tube,ombre,lisse,U} from './monde.js';
import {alea,cone,mele,modele,menhirs,pierre,conque,champignon,petale,limbe,feuillage,ileVolante,palmier,stipe,ROCHE,MOUSSE,VERTS} from './formes.js';
import {COULEURS,etabli} from './decors.js';
import {objet} from './fille.js';
const {sin,cos,abs,PI,sqrt}=Math,H=[PI/2,0,0];
const tore=(R,r,n=20,arc=PI*2)=>new T.TorusGeometry(R,r,8,n,arc),bloc=(a,b,c)=>new T.BoxGeometry(a,b,c);
const elan=k=>k<=0?0:k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2,max0=v=>Math.max(0,v);
const lueur=c=>new T.MeshBasicMaterial({color:c}); // brille de lui-même, toujours en couleur
// un trait tendu entre deux points : fil de lumière, corde, ficelle
const AXE=new T.Vector3(0,1,0),D=new T.Vector3(),A1=new T.Vector3(),B1=new T.Vector3();
export const fil=(r,c)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,1,6),lueur(c));o.tend=(a,b)=>{D.subVectors(b,a);const l=D.length()||.001;o.position.copy(a).addScaledVector(D,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(AXE,D.divideScalar(l))};return o};
// une étoile à cinq branches, bombée
const etoile=(r=.2)=>{const f=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5,q=i%2?r*.46:r;f[i?'lineTo':'moveTo'](q*sin(a),q*cos(a))}return new T.ExtrudeGeometry(f,{depth:r*.18,bevelEnabled:true,bevelSize:r*.12,bevelThickness:r*.14,bevelSegments:2}).translate(0,0,-r*.09)};
// des ronces en dôme : des arceaux qui se croisent à toutes les hauteurs, des épines, des feuilles et des mûres
const ronces=(R,h,n,graine)=>{const r=alea(graine),l=[],m=modele(),P=['#43283e','#6d3f55','#94586a'];
  for(let i=0;i<n;i++){const a=i*2.4+r()*.5,o=(.35+1.05*r())*(i%2?1:-1),b=a+PI+o,q=R*(.72+.28*r()),y=h*(.50+.55*r()),c=(a+b)/2,e=R*.45*(r()-.5),p=[[q*cos(a),-.1,q*sin(a)],[q*.86*cos(a+o*.2),y*.62,q*.86*sin(a+o*.2)],[q*.42*cos(a+o*.45)+e*cos(c),y,q*.42*sin(a+o*.45)+e*sin(c)],[q*.42*cos(b-o*.35)+e*cos(c),y*(.86+.2*r()),q*.42*sin(b-o*.35)+e*sin(c)],[q*.88*cos(b-o*.1),y*.56,q*.88*sin(b-o*.1)],[q*cos(b),-.1,q*sin(b)]];
    l.push([cone(p,[.10,.085,.07,.06,.055,.05],6,22),P]);const cu=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)));
    for(let j=1;j<17;j++){const o=cu.getPoint(j/17.5),t=cu.getTangent(j/17.5),e=r()*6.3,d=new T.Vector3(cos(e),sin(e)*.8+.4,sin(e)).cross(t).normalize();
      if(j%3)l.push([new T.ConeGeometry(.045,.20,5).translate(0,.12,0),['#94586a','#ffe0c4'],o.toArray(),new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(AXE,d)).toArray().slice(0,3)]);
      else{for(const s of[-1,1])m.feuille(o.toArray(),d.clone().addScaledVector(t,s*.8).normalize().toArray(),[0,1,0],.42,.26,'#2f6a44','#8fbf5a');if(r()<.55)l.push([boule(.11,9,7),r()<.5?'#5a2a6e':'#a03a6a',o.clone().addScaledVector(d,-.13).toArray()])}}}
  return[...l,[m.geo(),null]]};

export function epreuves(scene,W,P){
  const{bouche,pt,franc,fin,groupe,la,piece}=etabli(scene,W,P);

  // --- crique : cinq conques à la voix claire, et la grotte dont la voûte est un ciel
  {const[x,z]=LIEUX.conques;P.conques=[[-3.0,.5],[-1.6,-.6],[0,-1.0],[1.6,-.6],[3.0,.5]].map(([a,b],i)=>{const c=COULEURS[i],g=groupe('conques',x+a,z+b,-.03),h=new T.Group();g.add(h);g.rotation.y=-.10*a;bouche(x+a,z+b,.36);
     const o=piece([[conque([mele(c,'#4a2440',.30),c,mele(c,'#fffaf0',.72)]),null]],h,franc());o.scale.setScalar(.62);
     const s=[0,1,2].map(j=>{const q=new T.Mesh(tore(.16,.03,16),lueur(c));g.add(q);q.visible=false;return q}); // le son sort en ronds
     return{p:new T.Vector3(x+a,sol(x+a,z+b)+.65,z+b),joue(k){const v=k>0;h.scale.set(1-.10*sin(k*PI),1+.22*sin(k*PI),1-.10*sin(k*PI));h.rotation.z=.10*sin(k*18)*(1-k)*(v?1:0);s.forEach((q,j)=>{const t=k*1.5-j*.25;q.visible=v&&t>0&&t<1;q.position.set(.05,.30+1.0*t,.45+.35*t);q.scale.setScalar(.6+1.9*t);q.rotation.x=-.5})}}})}
  {const g=la('grotte',-.15),[x,z]=LIEUX.grotte,r=alea(31),L=2.35,HT=3.15;for(const[a,b,q]of[[0,-1.0,2.0],[-2.5,-.1,.95],[2.5,-.1,.95]])bouche(x+a,z+b,q);
   const roc=(graine,p,s,ro=0,n=22)=>[pierre(graine,{n,tons:ROCHE,mousse:MOUSSE,forme:([a,b,c])=>[a*s[0],b*s[1],c*s[2]]}),null,p,[0,ro,0]];
   // la masse de la roche derrière, puis l'arc de grosses pierres autour de l'entrée
   piece([roc(41,[0,1.5,-1.75],[3.2,2.75,1.6],0,34),roc(43,[-2.2,.9,-1.2],[1.5,1.7,1.4]),roc(47,[2.3,.8,-1.2],[1.5,1.6,1.4]),
     ...Array.from({length:11},(_,i)=>{const e=-1.72+i*.344,q=.62+.16*r();return roc(50+i,[(L+.38)*sin(e),.10+(HT+.34)*cos(e)*(cos(e)<0?.15:1),.05+.22*r()],[q*1.05,q*.92,q],i,16)}),
     roc(71,[-3.5,.2,.7],[.7,.55,.6]),roc(73,[3.45,.15,.8],[.6,.45,.5]),roc(75,[2.9,.1,1.35],[.36,.28,.3])],g);
   // le fond : une nuit bleue, d'abord toute noire
   const voute=new T.Shape();voute.absellipse(0,0,L+.25,HT+.2,0,PI);const nuit=new T.Mesh(new T.ShapeGeometry(voute,28),lueur('#2a1c30'));nuit.position.set(0,-.02,-.16);g.add(nuit);
   const lac=new T.Mesh(new T.CircleGeometry(L+.1,28),mat('#8f6a5c'));lac.rotation.x=-PI/2;lac.position.set(0,.16,.1);lac.scale.y=.55;g.add(lac);
   const poudre=[];for(let i=0;i<26;i++){const a=r()*PI,q=sqrt(r())*.94;poudre.push([boule(.014+.018*r(),6,5),'#fff',[q*L*cos(a),.16+q*(HT-.2)*sin(a),-.12]])}const pou=new T.Mesh(fond(poudre),lueur('#8fa6e8'));g.add(pou);
   const E=[0,1,2,3,4].map(i=>{const o=new T.Mesh(etoile(.21),lueur('#ffe27a'));g.add(o);return o}),F=[0,1,2,3].map(()=>{const o=fil(.020,'#cfe0ff');g.add(o);return o}),A=new T.Vector3(),B=new T.Vector3();
   let nb=5;P.ciel=l=>{nb=l.length;E.forEach((o,i)=>nb===3?o.position.set(1.15*(i-1),.78+.72*(l[i]||0),-.04):o.position.set(-1.42+.71*i,.72+.50*l[i],-.04))}; // trois étoiles, trois hauteurs chez les petits
   const lampe=objet('lampe');lampe.position.set(1.95,.55,.75);lampe.scale.setScalar(1.35);g.add(lampe);
   const rond=new T.Group();rond.position.set(0,1.42,.95);g.add(rond);piece([[pierre(91,{n:30,tons:['#7a5a52','#b08a78','#dcc0a4','#f6e6cc'],dur:.35}),null,[0,0,0],[0,0,0],[1.72,1.62,1.05]],...[0,1,2].map(i=>[tore(.42+.34*i,.05,26,5.2),'#8a5a50',[0,.05,.98-.10*i*i],[0,0,.6*i],[1,.95,.5]])],rond);
   const c0=new T.Color('#2a1c30'),c1=new T.Color('#2f3f86');
   // ouvre 0-1 : la pierre roule ; jour 0-1 : la lampe éclaire, les étoiles s'allument une à une
   P.grotte=(ouvre,jour=0)=>{rond.position.x=4.3*ouvre;rond.position.y=1.42-.10*ouvre;rond.position.z=.95+.35*ouvre;rond.rotation.z=-2.5*ouvre;const t=U.temps.value;nuit.material.color.lerpColors(c0,c1,lisse(0,.35,jour));lampe.visible=jour>0;pou.visible=jour>.3;
     const e=.4/(nb-1),q=nb===3?1.35:1,b=.24*q;
     E.forEach((o,i)=>{const k=i<nb?elan(Math.min(1,Math.max(0,(jour-.30-e*i)/.16))):0;o.visible=k>0;o.scale.setScalar(q*k*(1+.10*sin(t*2.4+i*1.7)));o.rotation.z=.10*sin(t*1.3+i)});
     F.forEach((o,i)=>{const k=i<nb-1?Math.min(1,Math.max(0,(jour-.44-e*i)/.12)):0;o.visible=k>0;if(k>0){A.copy(E[i].position);B.copy(E[i+1].position);D.subVectors(B,A);const l=D.length();D.divideScalar(l);A.addScaledVector(D,b);B.copy(A).addScaledVector(D.subVectors(E[i+1].position,E[i].position).divideScalar(l),(l-2*b)*k);o.tend(A,B)}})}}

  // --- pierres : des pierres levées ; sur chacune une étoile, qui monte d'un cran quand on la touche. Cinq pierres à quatre crans ; chez les petits, trois plus grandes à trois crans
  {const[x,z]=LIEUX.etoiles,ME=menhirs(),A=new T.Vector3(),B=new T.Vector3(),fils=[0,1,2,3].map(()=>{const o=fil(.022,'#fff0b0');scene.add(o);return o});let nb=5;
   const haut=(n,v)=>n===3?.74+.77*v:.72+.52*v,glissiere=(n,h)=>piece([[bloc(.06,1.72,.05),'#6d5a86',[0,1.50,.43]],...Array.from({length:n},(_,v)=>[tore(.15,.040,18),'#ffe9b0',[0,haut(n,v),.46]])],h,franc());
   P.etoiles=[0,1,2,3,4].map(i=>{const g=groupe('etoiles',x,z),h=new T.Group();g.add(h);piece([[ME[i%3],null,[0,1.42,0],[0,0,.03*(i-2)],[.60,1.82,.46]]],h,fin());const crans={3:glissiere(3,h),5:glissiere(4,h)};
     const e=new T.Mesh(fond([[etoile(.25),['#f29a2e','#ffd34d','#fff0a0']]]),mat('#fff',{vc:1,lueur:'#6a4a10'}));e.castShadow=true;h.add(e);
     return{g,e,h,crans,p:new T.Vector3(),pose(v){e.position.set(0,haut(nb,v),.56)}}});
   // n : combien de pierres ; rend la place qu'elles prennent au sol
   P.pierres=n=>{nb=n;const l=[],k=n===3?1.22:1;P.etoiles.forEach((q,i)=>{q.g.visible=i<n;if(i>=n)return;const a=x+(n===3?2.35*(i-1):1.65*(i-2)),b=z-.12*sin(i*2);q.g.position.set(a,sol(a,b)-.1,b);q.g.scale.setScalar(k);q.p.set(a,sol(a,b)+1.5*k,b+.4);for(const c in q.crans)q.crans[c].visible=+c===n;l.push([a,b,.72*k])});return l};
   // joie 0-1 : les fils s'allument et les étoiles tournent
   P.constelle=(joie=0)=>{const l=P.etoiles.map(q=>q.e.getWorldPosition(new T.Vector3())),r=nb===3?1.18:1;P.etoiles.forEach(q=>{q.e.rotation.y=joie*PI*4;q.e.scale.setScalar(r*(1+.35*sin(joie*PI)))});fils.forEach((o,i)=>{o.visible=i<nb-1;o.tend(A.copy(l[i]),B.copy(l[i+1]));o.scale.x=o.scale.z=1+2.2*sin(joie*PI)})}}

  // --- forêt : les champignons de la chouette. Un rond large, un gros champignon ; un petit rond, un petit. Cinq tailles ; chez les petits, trois : petit, moyen, gros
  const SEMIS={5:[[2,.86],[0,.44],[4,1.36],[1,.64],[3,1.10]],3:[0,[0,.50],[4,1.36],[2,.90],0]}; // pour chacun, le rond qui le chante et sa taille
  {const[x,z]=LIEUX.champis,G=champignon(0,['#e2871f','#ffd05a','#fffaf0']);P.champis=[[-3.2,-.5],[-1.75,.7],[.1,1.25],[1.95,.55],[3.3,-.7]].map(([a,b],i)=>{const g=groupe('champis',x+a,z+b,-.04),h=new T.Group();g.add(h);const o=ombre(new T.Mesh(G,mat('#fff',{vc:1,double:1})));o.rotation.y=i*1.3;h.add(o);
     return{g,o,r:0,haut:0,p:new T.Vector3(),x:x+a,z:z+b,joue(q){const s=sin(q*PI*3)*(1-q)*(q>0?1:0);h.scale.set(1+.16*s,1-.30*s,1+.16*s)}}});P.modeles.champis=P.champis[2].g;
   // le chant : des ronds emboîtés autour de la chouette, un par champignon ; celui qui chante s'épaissit
   const g=new T.Group();g.position.set(LIEUX.creux[0]+.02,sol(...LIEUX.creux)+1.72,LIEUX.creux[1]+1.45);g.rotation.x=-.42;scene.add(g);g.visible=false;
   const R=[0,1,2,3,4].map(i=>{const f=new T.Mesh(tore(.30+.27*i,.018,40),lueur('#fff4d6')),o=new T.Mesh(tore(.30+.27*i,.075,40),lueur('#ffb43d'));g.add(f,o);o.visible=false;return{f,o}});
   P.chant={montre:v=>g.visible=v,note:R.map(({o})=>({joue(k){o.visible=k>0;const s=sin(Math.min(1,k*1.15)*PI);o.scale.set(1+.03*s,1+.03*s,.4+.9*s)}}))};
   // n : combien de champignons ; rend la place qu'ils prennent au sol
   P.pousse=n=>{const l=[];R.forEach(q=>q.f.visible=false);P.champis.forEach((q,i)=>{const s=SEMIS[n][i];q.g.visible=!!s;q.r=s?s[0]:-1;if(!s)return;const k=s[1];R[q.r].f.visible=true;q.o.scale.setScalar(k);q.haut=1.62*k;q.p.set(q.x,sol(q.x,q.z)+1.25*k,q.z);l.push([q.x,q.z,.28*k+.32])});return l}}

  // --- forêt : sous les ronces, sept fleurs closes ; les lucioles s'y cachent
  {const[x,z]=LIEUX.lucioles,gr=groupe('lucioles',x,z,-.05),ro=piece(ronces(3.4,2.2,20,12),gr,fin());bouche(x,z,3.2);const clos=W.obstacles.at(-1);
   P.bouquet=[];const place=i=>[x-3.3+1.1*i,z+(i%2?.62:-.55)];P.placeFleur=place;
   for(let i=0;i<7;i++){const g=new T.Group();g.position.set(place(i)[0],0,place(i)[1]);scene.add(g);const pied=new T.Group();pied.scale.setScalar(1.2);g.add(pied);const m=modele();for(let j=0;j<3;j++)limbe(m,[0,.05,0],j*2.1+i,.62,.30,.75);
     piece([[tube([[0,-.05,0],[.05,.5,0],[-.03,.95,.02],[0,1.22,.05]],.045,12,7),['#2f6a44','#7cb85a']],[m.geo(),null]],pied,mat('#fff',{vc:1,brin:1,double:1}));
     const tete=new T.Group();tete.position.set(0,1.20,.05);pied.add(tete);const pet=[0,1,2,3,4,5].map(j=>{const b=new T.Group();b.rotation.y=j*PI/3+.3;tete.add(b);const c=new T.Group();b.add(c);const q=modele();petale(q,[0,0,0],0,{long:.62,large:.40,leve:0,creux:.30,c0:'#6f58c8',c1:'#d8c8ff',ax:[0,1,0],bout:1.05});const o=ombre(new T.Mesh(fond([[q.geo(),null]]),mat('#fff',{vc:1,brin:1,double:1})));c.add(o);return c});
     const co=new T.Mesh(fond([[boule(.22,14,10),'#fff3a0'],...Array.from({length:8},(_,j)=>[new T.ConeGeometry(.045,.22,5).translate(0,.33,0),'#ffc83a',[0,0,0],[j*PI/4,0,0]])]),new T.MeshBasicMaterial({vertexColors:true}));co.position.y=.24;co.rotation.y=PI/2;tete.add(co);const fu=new T.Mesh(boule(.12,10,8),mat('#f2c14e'));fu.position.y=.08;tete.add(fu);
     P.bouquet.push({g,tete,co,ouvre(k){const e=elan(k);for(const c of pet)c.rotation.x=1.40-1.15*e;tete.scale.setScalar(.86+.22*e)},p:new T.Vector3()})}
   // k 0-1 : les ronces se retirent
   P.ronces=k=>{ro.visible=k<1;ro.scale.set(1+.25*k,Math.max(.02,1-k),1+.25*k);ro.rotation.y=.9*k;clos[2]=k<1?3.2:0;P.bouquet.forEach((b,i)=>{b.g.visible=k>0;b.g.scale.setScalar(Math.max(.01,elan((k-.25)/.75)))})};
   const L=Array.from({length:9},(_,i)=>{const o=new T.Mesh(boule(.075,8,6),lueur('#fff08a'));scene.add(o);o.visible=false;return o});P.lucioles=L}

  // --- verger : un pommier sec, boudé par un petit nuage. Il lui faut de l'eau, puis de la lumière
  {const g=la('pommier',-.1),[x,z]=LIEUX.pommier;g.scale.setScalar(1.35);bouche(x,z,.5);const E=['#5a3a30','#8a6248','#b08a68'];
   const br=[[[.02,1.0,0],[.34,1.42,.10],[.66,1.62,.22],[.94,1.98,.20]],[[-.02,1.05,0],[-.34,1.38,.08],[-.60,1.72,.14],[-.92,1.86,.10]],[[0,1.2,0],[.06,1.70,.05],[-.06,2.14,.05],[.10,2.52,.02]],[[.44,1.48,.14],[.52,1.86,.10],[.42,2.2,.06]],[[-.40,1.44,.1],[-.36,1.86,.02],[-.56,2.2,.04]],[[0,1.1,0],[.10,1.40,.30],[.02,1.62,.56]]];
   piece([[cone([[0,-.1,0],[.06,.45,.02],[-.05,.9,0],[.02,1.3,0]],[.34,.19,.16,.13],10,10),E],...[.3,1.7,2.9,4.2,5.3].map(a=>[cone([[.12*cos(a),.22,.12*sin(a)],[.34*cos(a),.06,.34*sin(a)],[.60*cos(a),-.06,.60*sin(a)]],[.11,.08,.03],6,6),E]),...br.map((b,i)=>[cone(b,i<3?[.105,.075,.05,.018]:[.05,.034,.012],6,9),E])],g);
   const cime=new T.Group();cime.position.set(0,1.25,0);g.add(cime);const BL=[[0,.62,0,.56],[.62,.42,.14,.46],[-.62,.44,.10,.45],[.08,1.12,.02,.46],[-.02,.30,.46,.38],[.04,.44,-.40,.40]];piece([[feuillage(BL,VERTS,{graine:21,par:20,taille:.28}),null]],cime,fin());
   const AP=[[-.70,.36,.50],[.06,.06,.82],[.72,.50,.52],[-.24,.86,.55],[.42,1.06,.44],[-.78,.78,.34],[.62,.08,.46],[-.32,.10,.72],[.12,1.42,.36]],rouge=mat('#9cc63f'),V=new T.Color('#a9cf46'),R=new T.Color('#e5352f'),po=AP.map(([a,b,c],i)=>{const o=ombre(new T.Mesh(boule(.135,14,11).scale(1.06,1,1.06),rouge));o.position.set(a,b,c);cime.add(o);const t=new T.Mesh(fond([[cyl(.012,.018,.14,5),'#6b4432',[0,.17,0],[0,0,.3]],[boule(.05,8,6),'#5fae42',[.06,.20,0],[0,0,.4],[1.4,.35,.7]]]),mat('#fff',{vc:1}));o.add(t);return o});
   // le nuage : il boude, et garde le soleil pour lui
   const nu=new T.Group();g.add(nu);const gris=['#7d84a0','#b3b8cb','#e6e8f0'];piece([[boule(.52,18,12),gris,[0,0,0],[0,0,0],[1.15,.80,.85]],[boule(.42,16,11),gris,[.56,-.06,.04],[0,0,0],[1.05,.78,.85]],[boule(.40,16,11),gris,[-.56,-.07,.05],[0,0,0],[1.05,.76,.85]],[boule(.34,14,10),gris,[.22,.30,-.04]],[boule(.30,14,10),gris,[-.26,.26,-.02]],[boule(.24,12,9),gris,[.95,-.12,.02]],[boule(.23,12,9),gris,[-.94,-.13,.02]]],nu,franc());
   piece([...[-1,1].flatMap(s=>[[boule(.045,10,8),'#3a3450',[s*.17,.02,.43],[0,0,0],[1,1.2,.5]],[tube([[s*.27,.15,.40],[s*.19,.13,.43],[s*.10,.08,.44]],.018,6,5),'#3a3450'],[boule(.05,8,6),'#e8a0b0',[s*.31,-.06,.39],[0,s*.4,0],[1.2,.7,.4]]]),[tube([[-.08,-.13,.43],[0,-.09,.45],[.08,-.13,.43]],.018,8,5),'#3a3450']],nu,franc());
   const lu=[0,1,2,3,4,5,6].map(i=>{const o=new T.Mesh(boule(.05,8,6),lueur('#fff08a'));g.add(o);return o}),N=AP.length;
   // eau, lumiere : 0-1. La récolte n'a de rouge que ce qui a eu les deux
   P.pommier=(eau,lumiere,cueillie=false)=>{const t=U.temps.value,e=elan(eau),v=sin(t*1.5)*.012;cime.visible=eau>0;cime.scale.set(e*(1+v),Math.max(.01,e*(1-v)),e*(1+v));rouge.color.lerpColors(V,R,eau*lisse(.35,1,lumiere));
     po.forEach((o,i)=>{const k=elan(Math.min(1,Math.max(0,(eau-.45)*2.4-i*.05)));o.visible=k>0&&!(cueillie&&i===1);o.scale.setScalar(Math.max(.01,k*(.78+.22*lumiere)))});
     const n=1-lisse(.25,1,lumiere);nu.visible=n>0;nu.position.set(.05+3.4*(1-n),2.72+.05*sin(t*.9)+1.5*(1-n),.30);nu.scale.setScalar(Math.max(.01,.35+.65*n));nu.rotation.z=.05*sin(t*.7);
     lu.forEach((o,i)=>{o.visible=lumiere>0;const a=t*(.5+.09*i)+i*2.1,r=.75+.30*sin(i*3.1),k=lisse(0,.4,lumiere);o.position.set(r*cos(a)*1.25,(1.0+(i%4)*.42+.12*sin(t*1.7+i))*k+.6*(1-k),(.55+.45*r*sin(a))*k+1.3*(1-k));o.scale.setScalar(.8+.45*sin(t*3+i*1.9)**2)})}}

  // --- verger : un hérisson roulé en boule, qui ronfle. Il se réveille pour une pomme, et connaît un passage dans les ronces
  {const g=la('herisson',.02);g.scale.setScalar(1.25);const co=new T.Group();g.add(co);const E=['#4a2f2a','#8f6043','#ecd0a2'],l=[[boule(.44,18,13),['#c98f62','#eccba0'],[0,.36,0],[0,0,0],[1,.82,1.12]]],r=alea(19);
   for(let i=0;i<132;i++){const y=1-2*(i+.5)/132,q=sqrt(1-y*y),a=i*2.39996,d=[q*cos(a),y,q*sin(a)];if(d[1]<-.30||d[2]>.74-.34*d[1])continue;const D=new T.Vector3(d[0]*1.0,d[1]*.95+.12,d[2]-.42).normalize();l.push([new T.ConeGeometry(.052,.30+.06*r(),5).translate(0,.09,0),E,[d[0]*.41,.37+d[1]*.35,d[2]*.46],new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(AXE,D)).toArray().slice(0,3)])}
   piece(l,co,franc());
   const te=new T.Group();co.add(te);piece([[boule(.235,16,12),['#e2b98a','#f8e0b8'],[0,0,0],[0,0,0],[1,.92,1]],[new T.ConeGeometry(.13,.30,12),'#f4d8ac',[0,-.045,.24],[PI/2,0,0],[1,1,.9]],[boule(.055,10,8),'#2e1a2a',[0,-.035,.40]],...[-1,1].flatMap(s=>[[boule(.075,10,8),'#b5794e',[s*.17,.16,.02],[0,0,s*.3],[1,1.1,.5]],[boule(.05,8,6),'#f2a08a',[s*.15,-.07,.17],[0,s*.5,0],[1.1,.7,.4]]])],te,franc());
   const yo=new T.Mesh(fond([-1,1].flatMap(s=>[[boule(.042,10,8),'#2e1a2a',[s*.10,.045,.195],[0,0,0],[.9,1.2,.6]]])),lueur('#2e1a2a'));te.add(yo);const yf=new T.Mesh(fond([-1,1].map(s=>[tube([[s*.145,.045,.195],[s*.10,.025,.215],[s*.055,.045,.215]],.013,6,5),'#2e1a2a'])),lueur('#2e1a2a'));te.add(yf);
   const pa=[[-.20,.22],[.20,.22],[-.20,-.22],[.20,-.22]].map(([a,b])=>{const o=new T.Group();o.position.set(a,.10,b);g.add(o);piece([[boule(.085,10,8),'#c98f62',[0,-.02,.03],[0,0,0],[1,.8,1.3]]],o,franc());return o});
   const pomme=objet('pomme');pomme.scale.setScalar(.80);pomme.position.set(0,.66,-.06);co.add(pomme);
   const Z=[0,1,2].map(()=>{const o=new T.Mesh(fond([[bloc(.20,.05,.04),'#fff',[0,.10,0]],[bloc(.20,.05,.04),'#fff',[0,-.10,0]],[bloc(.26,.05,.04),'#fff',[0,0,0],[0,0,.78]]]),lueur('#4f63b8'));g.add(o);return o});
   // eveil 0-1 ; pas : temps de marche (0 : immobile)
   P.herisson={g,p:g.position.clone().add(new T.Vector3(0,.6,0)),porte:v=>pomme.visible=v,va(x,z,c){g.position.set(x,sol(x,z)+.02,z);g.rotation.y=c;P.herisson.p.set(x,g.position.y+.6,z)},
     vit(eveil,pas=0){const t=U.temps.value,e=elan(eveil),b=sin(t*1.9),h=pas?abs(sin(pas*11)):0;co.scale.set(1+.03*b*(1-eveil),(1-.03*b)*(.94+.06*e)+(1-eveil)*.05*b,1+.03*b*(1-eveil));co.position.y=-.10*(1-e)+.05*h;co.rotation.x=.16*(1-e)*(1-.3*b)-.04*h;co.rotation.z=pas?.06*sin(pas*11):0;
       te.position.set(0,.23+.11*e,.30+.16*e);te.rotation.x=.42*(1-e)+(eveil>=1&&!pas?.10*sin(t*2.6)*max0(sin(t*.7)):0);te.rotation.y=eveil>=1&&!pas?.35*sin(t*.55):0;te.scale.setScalar(.86+.14*e);const cl=t%3.7<.13;yo.visible=eveil>.5&&!cl;yf.visible=!yo.visible;
       pa.forEach((o,i)=>{o.visible=eveil>.2;o.position.y=.10*e;o.rotation.x=pas?.7*sin(pas*11+(i%3?0:PI)):0});
       Z.forEach((o,i)=>{const k=(t*.36+i/3)%1;o.visible=eveil<.05;o.position.set(.34+.55*k+.08*sin(k*9),.80+1.15*k,.15);o.scale.setScalar((.45+.95*k)*(1-lisse(.82,1,k)));o.rotation.z=.25*sin(k*8+i)})}}}
  // le passage : des ronces autour de la vasque du jardin
  {const[x,z]=LIEUX.vase,g=new T.Group();g.position.set(x,sol(x,z)-.05,z);scene.add(g);const ro=piece(ronces(1.95,1.55,15,27),g,fin());
   P.roncier=k=>{ro.visible=k<1;ro.scale.set(1+.25*k,Math.max(.02,1-k),1+.25*k);ro.rotation.y=.9*k}}

  // --- moulins : un cerf-volant accroché au toit du deuxième moulin ; le vent le rendra
  {const o=objet('cerfvolant'),[x,z]=LIEUX.moulin2,A=new T.Vector3(x+.55,sol(x,z)+4.15,z+1.25);o.scale.setScalar(1.7);scene.add(o);P.modeles.cerf=o;
   P.cerf={o,p:A,perche(){const t=U.temps.value;o.visible=true;o.position.copy(A);o.rotation.set(-.62+.05*sin(t*2.3),.35,.55+.09*sin(t*1.7))}}}

  P.ficelle=fil(.018,'#e8604c');scene.add(P.ficelle);P.ficelle.visible=false;

  // --- jardin : la balance de rochers. Cinq pierres, une seule façon de tout poser d'aplomb
  const TERRE=['#6e4a5a','#a8706e','#cf9a90','#f2d0c0'];
  {const g=la('rochers',-.08),[X,Z]=LIEUX.rochers,Y=g.position.y;bouche(X,Z,.95);const HF=1.22;
   piece([[pierre(101,{n:26,tons:TERRE,mousse:'#5fb99a',forme:([a,b,c])=>[a*1.15,b*.62+.18,c*.85]}),null],[pierre(103,{n:18,tons:TERRE,forme:([a,b,c])=>[a*.58*(1.1-.3*b),b*.55+.62,c*.52]}),null],[cyl(.10,.30,.42,9),TERRE,[0,1.02,0]]],g,fin());
   // le cadran derrière : l'aiguille dit de combien ça penche, et de quel côté
   const dem=new T.Shape();dem.absarc(0,0,1.02,0,PI);dem.lineTo(-1.02,-.16);dem.lineTo(1.02,-.16);piece([[new T.ExtrudeGeometry(dem,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:26}),'#fff1d8',[0,1.46,-.62]],...Array.from({length:13},(_,i)=>{const a=(i-6)*.2;return[boule(i===6?.095:.042,10,8),i===6?'#ffb52e':'#8a5a50',[.80*sin(a),1.46+.80*cos(a),-.46],[0,0,0],[1,1,.5]]}),[cyl(.10,.14,1.2,8),TERRE[1],[0,.9,-.56]]],g,franc());
   const ai=new T.Group();ai.position.set(0,1.46,-.40);g.add(ai);piece([[cone([[0,0,0],[0,.40,0],[0,.72,0]],[.055,.045,.012],7,4),'#e2473d'],[boule(.095,12,9),'#e2473d',[0,0,0],[0,0,0],[1,1,.7]]],ai,franc());
   const fl=new T.Group();fl.position.y=HF;g.add(fl);const coupe=new T.LatheGeometry([[0,.06],[.52,.08],[.80,.24],[.88,.40],[.96,.40],[.92,.18],[.58,-.06],[0,-.12]].map(q=>new T.Vector2(...q)),26);
   piece([[pierre(107,{n:34,tons:TERRE,mousse:'#5fb99a',dur:.3,forme:([a,b,c])=>[a*2.35,b*.15,c*.40]}),null],...[-1,1].flatMap(s=>[[coupe,['#a8706e','#cf9a90','#f2d0c0'],[s*2.05,0,0]],[tore(.93,.045,28),'#f2b632',[s*2.05,.40,0],H]])],fl,franc());
   const L=COULEURS.map((c,i)=>{const o=new T.Mesh(boule(.085,12,9),lueur(c));o.position.set(-.62+.31*i,.40+.05*(i%2),.80);g.add(o);const v=new T.Color(c),n=mele(c,'#4a3a48',.72);return a=>o.material.color.set(a?v:n)});
   const gris=[['#5a6478','#8c98ac','#c2cddb','#eef3f8'],['#6a5c60','#a08c8c','#cfbcb6','#f3e8e0']],R=[],S=COULEURS.map((c,i)=>{const o=new T.Group();g.add(o);piece([[pierre(111+i*2,{n:22,tons:gris[i%2],dur:.4}),null],[tore(.97,.115,26),c,[0,0,0],[PI/2-.25,.12*(i-2),0]]],o,franc());return o});
   const auSol=i=>{const a=-2.3+1.15*i,b=1.75+.30*(i%2);return new T.Vector3(a,sol(X+a,Z+b)-Y+R[i]*.72,b)},RONDE=[[],[[0,0]],[[-.37,0],[.37,0]],[[-.38,.20],[.38,.20],[0,-.36]]];
   // où est chaque pierre et de combien ça penche, pour un état : 0 au sol, 1 à gauche, 2 à droite
   const calcule=(e,w)=>{const d=e.reduce((s,v,i)=>s+(v===2?w[i]:v===1?-w[i]:0),0),a=-Math.max(-6,Math.min(6,d))/6*.21,p=e.map((v,i)=>v?null:auSol(i));
     for(const c of[1,2]){const l=e.map((v,i)=>i).filter(i=>e[i]===c).sort((i,j)=>R[j]-R[i]),b=RONDE[Math.min(3,l.length)];l.forEach((i,n)=>{const[u,v]=n<3?b[n]:[[-.14,.02],[.22,-.06]][n-3],y=n<3?.10+R[i]*.86:.16+R[l[0]]*1.45+R[i]*.62,x=(c===1?-1:1)*2.05+u;p[i]=new T.Vector3(x*cos(a)-y*sin(a),HF+x*sin(a)+y*cos(a),v)})}
     return{a,d:Math.max(-6.4,Math.min(6.4,d)),p}};
   const M=[[1.75,.62,1.35],[2.75,1.35,.55],[2.35,2.15,-.55],[3.05,2.95,-1.35],[2.75,3.72,-2.35]]; // les marches, une fois l'équilibre trouvé
   P.rochers={g,p:S.map(()=>new T.Vector3()),poids:null,mesure(w){P.rochers.poids=w;w.forEach((v,i)=>{R[i]=.25+.031*v;S[i].scale.setScalar(R[i])})},
     pose(e0,e1=e0,k=1){const w=P.rochers.poids,A=calcule(e0,w),B=calcule(e1,w),b=elan(k);fl.rotation.z=A.a+(B.a-A.a)*b;ai.rotation.z=-.2*(A.d+(B.d-A.d)*b);S.forEach((o,i)=>{const s=lisse(0,.8,k);o.position.lerpVectors(A.p[i],B.p[i],s);if(e0[i]!==e1[i])o.position.y+=(e1[i]===2?1.7:1.1)*sin(s*PI);o.scale.setScalar(R[i]);o.rotation.set(0,.5*i,e0[i]!==e1[i]?-3*(1-s):0);P.rochers.p[i].copy(o.position).add(g.position);L[i](e1[i]>0)})},
     // k 0-1 : les pierres s'envolent et deviennent des marches
     monte(k){const e=P.rochers.finale,w=P.rochers.poids,A=calcule(e,w),t=U.temps.value;fl.rotation.z=ai.rotation.z=0;S.forEach((o,i)=>{const s=lisse(i*.09,.64+i*.09,k),q=.58;o.position.lerpVectors(A.p[i],D.set(...M[i]),s);o.position.y+=1.2*sin(s*PI)+(k>=1?.05*sin(t*1.3+i*1.9):0);o.scale.set(R[i]+(q-R[i])*s,R[i]+(.34-R[i])*s,R[i]+(q-R[i])*s);o.rotation.set(0,.5*i+PI*2*s,0);P.rochers.p[i].copy(o.position).add(g.position);L[i](true)})},finale:[1,1,2,2,2]};
   P.marches=M.map(([a,b,c])=>({x:X+a,y:Y+b+.24,z:Z+c}));
   // l'île où elles mènent, et plus haut la petite île dont pend un prisme
   const ile=(gr,k,x,y,z)=>{const o=ombre(new T.Mesh(ileVolante(gr),fin()));o.scale.setScalar(k);o.position.set(x,y,z);o.rotation.y=gr;scene.add(o);return o},ix=X+4.1,iz=Z-4.3,iy=Y+4.05;ile(5,1.55,ix,iy,iz);P.perchoir={x:ix-1.15,y:iy+.30,z:iz+1.05};
   const hx=X+.75,hz=Z-5.4,hy=Y+7.15;ile(9,.82,hx,hy,hz);P.modeles.prisme=new T.Group();const pr=P.modeles.prisme,ob=objet('prisme');pr.position.set(hx,hy-2.55,hz+.35);ob.scale.setScalar(2.3);pr.add(ob);scene.add(pr);const li=fil(.025,'#6fae62');scene.add(li);
   P.prisme={g:pr,a:pr.position.clone(),p:pr.position.clone().add(new T.Vector3(0,.5,0)),la(v){pr.visible=li.visible=v;if(v){const t=U.temps.value;pr.position.copy(P.prisme.a);ob.rotation.y=.55*sin(t*.8);ob.rotation.z=.06*sin(t*1.3);li.tend(A1.set(hx,hy-1.1,hz+.05),B1.copy(pr.position).setY(pr.position.y+.86))}},coupe(){li.visible=false}}}

  // --- jardin : neuf miroirs, un rayon de soleil, trois gouttes de rosée et une fleur de coton
  {const[X,Z]=LIEUX.miroirs,pas=2.3,A=[0,1,2,3,4,5,6,7,8].map(i=>[X+(i%3-1)*pas,Z+((i/3|0)-1)*pas]),Y=Math.max(...A.map(q=>sol(...q)))+1.12,V=(r,c,y=Y)=>new T.Vector3(X+(c-1)*pas,y,Z+(r-1)*pas),G=new T.Group();scene.add(G);
   const pied=(x,z,h,g)=>{const y=sol(x,z);return[[pierre(121+g,{n:13,tons:TERRE,mousse:'#5fb99a',forme:([a,b,c])=>[a*.36,b*.20,c*.36]}),null,[x,y,z]],[cone([[x,y,z],[x,y+(h-y)*.5,z],[x,h,z]],[.10,.065,.055],8,5),['#8a5a34','#e8b52a','#ffe08a']]]};
   const socle=i=>{const[x,z]=A[i];return[...pied(x,z,Y-.50,i),[tore(.15,.045,14),'#e8b52a',[x,Y-.48,z],H]]};piece([0,1,2,4,5,6,7,8].flatMap(socle),G,franc());P.modeles.miroirs=new T.Group();G.add(P.modeles.miroirs);piece(socle(3),P.modeles.miroirs,franc());for(const[x,z]of A)bouche(x,z,.26);
   const cadres=A.map(([x,z],i)=>{const g=new T.Group();g.position.set(x,Y,z);G.add(g);piece([[cyl(.47,.47,.05,30),'#cfeaf5',[0,0,0],H],[tore(.485,.065,30),'#ffd34d'],...[1,-1].flatMap(s=>[[bloc(.10,.52,.012),'#ffffff',[-.13,.08,s*.032],[0,0,-.6]],[bloc(.05,.30,.012),'#ffffff',[.05,-.04,s*.032],[0,0,-.6]]]),[boule(.085,10,8),'#e2473d',[0,.57,0]],[cyl(.05,.05,.16,8),'#e8b52a',[0,-.52,0]],[bloc(1.25,.09,.17),'#e8604c',[0,sol(x,z)-Y+.24,0]],...[-1,1].map(s=>[boule(.115,10,8),'#fff4e2',[s*.62,sol(x,z)-Y+.25,0]])],g,franc());return g});
   // d'où vient la lumière : un anneau-soleil sur sa pierre levée
   const so=V(1,-1),gs=new T.Group();gs.position.copy(so);G.add(gs);piece([[tore(.40,.075,28),'#ffc93a',[0,0,0],[0,PI/2,0]],...Array.from({length:10},(_,i)=>{const a=i*PI/5;return[new T.ConeGeometry(.075,.24,7),i%2?'#ff9a3d':'#ffd34d',[0,.60*cos(a),.60*sin(a)],[a,0,0]]})],gs,franc());piece(pied(so.x,so.z,Y-.62,17),G,franc());bouche(so.x,so.z,.3);
   const R=Array.from({length:19},()=>{const o=fil(.050,'#ffd42e');G.add(o);return o}),ciel1=fil(.085,'#ffe27a');G.add(ciel1);ciel1.tend(so,so.clone().add(new T.Vector3(-3.2,6.2,-1.2)));
   // les gouttes, chacune au bout d'un brin d'herbe
   const go=[0,1,2].map(()=>{const g=new T.Group(),h=new T.Group();G.add(g);g.add(h);h.scale.setScalar(1.5);const b=piece([[boule(.17,14,11),['#2f8fc4','#7fd8f0','#e2fbff'],[0,0,0]],[new T.ConeGeometry(.115,.22,12),['#7fd8f0','#e2fbff'],[0,.20,0]],[boule(.04,8,6),'#fff',[-.06,.05,.14]]],h,franc()),l=new T.Mesh(fond([[boule(.17,14,11),'#fffbe0'],[new T.ConeGeometry(.115,.22,12),'#fffbe0',[0,.20,0]],...Array.from({length:8},(_,i)=>{const a=i*PI/4;return[bloc(.045,.17,.03),COULEURS[i%5],[.36*sin(a),.03+.36*cos(a),.02],[0,0,-a]]})]),new T.MeshBasicMaterial({vertexColors:true}));h.add(l);const br=piece([[cone([[0,0,0],[.05,.5,0],[0,1,0]],[.035,.028,.012],5,6),['#2f6a44','#7cb85a']]],g,franc());return{g,b,l,br}});
   // la fleur de coton, close
   const tache=new T.Mesh(new T.CircleGeometry(.42,22),lueur('#ffe88a'));tache.rotation.x=-PI/2;G.add(tache);const fl=P.modeles.coton=new T.Group();G.add(fl);const tg=piece([[cone([[0,0,0],[.07,.5,0],[0,1,0]],[.075,.055,.05],7,7),['#2f6a44','#7cb85a']]],fl,franc()),te=new T.Group();fl.add(te);const pe=[0,1,2,3,4].map(j=>{const b=new T.Group();b.rotation.y=j*PI*2/5;te.add(b);const c=new T.Group();b.add(c);const q=modele();petale(q,[0,0,0],0,{long:.66,large:.52,leve:0,creux:.34,c0:'#3f8f7a',c1:'#a6e0c4',ax:[0,1,0],bout:.95});c.add(ombre(new T.Mesh(fond([[q.geo(),null]]),mat('#fff',{vc:1,brin:1,double:1}))));return c}),
     ou=piece([[0,.24,0,.24],[.20,.18,.06,.19],[-.19,.18,.08,.19],[.02,.19,.22,.19],[0,.18,-.18,.18]].map(([a,b,c,r])=>[boule(r,14,10),['#e8dcd8','#ffffff'],[a,b,c]]),te,franc());bouche(-99,-99,.1);const ob=W.obstacles.at(-1);
   P.miroirs={g:G,p:A.map(([x,z])=>new T.Vector3(x,Y,z)),fleurP:new T.Vector3(),
     // gouttes : arêtes [r,c,r2,c2] ; fleur : la case où finit le bon rayon
     plante(gouttes,[r,c]){gouttes.forEach(([a,b,d,e],i)=>{const x=X+((b+e)/2-1)*pas,z=Z+((a+d)/2-1)*pas,h=Y-sol(x,z);go[i].g.position.set(x,Y,z);go[i].br.position.y=-h;go[i].br.scale.set(1,h-.15,1)});const v=V(r,c),h=Y-.12-sol(v.x,v.z);fl.position.set(v.x,sol(v.x,v.z),v.z);tg.scale.set(1,h,1);te.position.y=h;P.miroirs.fleurP.set(v.x,Y,v.z);ob[0]=v.x;ob[1]=v.z;ob[2]=.3},
     tourne(i,a){cadres[i].rotation.y=a},pose(v,i=3){cadres[i].visible=v},
     // pts : cases traversées [r,c] ; touchees : gouttes éclairées ; ouvre 0-1
     rayon(pts,touchees,ouvre=0,juste=true){const n=pts.length-1;tache.visible=n>0&&!juste;R.forEach((o,i)=>{o.visible=i<n;if(!o.visible)return;const a=V(...pts[i]),b=V(...pts[i+1]);if(i===n-1&&!juste){b.addScaledVector(D.subVectors(b,a),.35);b.y=sol(b.x,b.z)+.09;tache.position.copy(b)}o.tend(a,b)});go.forEach((q,i)=>{q.l.visible=touchees[i];q.b.visible=!touchees[i]});const e=elan(ouvre);for(const c of pe)c.rotation.x=1.32-1.05*e;ou.scale.setScalar(.30+.80*e);te.scale.setScalar(1.25+.30*e)},
     vide(v){ou.visible=!v}}}

  // --- crique : la barque réparée, à flot, et la baie. Neuf récifs, un îlot, une lentille
  {const [X,Z]=[LIEUX.ponton[0]-2.3,64.2],V=(c,r)=>new T.Vector3(X+2.3*c,0,Z+2.2*r),rond=(R,g)=>{const o=new T.Mesh(new T.TorusGeometry(R,.05,5,30).rotateX(PI/2).scale(1,.5,1),lueur('#f4fffb'));g.add(o);return o};
   const sill=rond(1,scene);
   // la barque en (x,z), la proue vers cap : à flot si l'eau est assez haute, sinon couchée sur le sable
   P.bateau=(x,z,cap)=>{const t=U.temps.value,h=sol(x,z)+.10,flot=h<-.10,q=flot?0:lisse(-.10,.12,h);for(const o of[W.barque,P.modeles.barque]){o.position.set(x,Math.max(h,-.10+.035*sin(t*1.7)),z);o.rotation.set(.16*q+.035*sin(t*1.3)*(1-q),cap,.06*q+.03*sin(t*1.9+1)*(1-q),q>.99?'XYZ':'YXZ')}
     sill.visible=flot;if(flot){const k=1+.05*sin(t*1.7);sill.position.set(x,.05,z);sill.rotation.y=cap;sill.scale.set(1.22*k,1,.62*k)}};
   const NUIT=['#3b3a5c','#6a6890','#a3a4c2','#dfe2ee'],R=Array.from({length:9},(_,i)=>{const g=new T.Group();scene.add(g);const r=alea(200+i),a=r()*6;
     piece([[pierre(130+i,{n:18,tons:NUIT,mousse:'#4fae7a',forme:([a,b,c])=>[a*.78,b*(.72+.25*r()),c*.66]}),null,[0,.06,0],[0,a,0]],[pierre(150+i,{n:12,tons:NUIT,forme:([a,b,c])=>[a*.40,b*.42,c*.38]}),null,[.62*cos(a),.0,.55*sin(a)]],[pierre(170+i,{n:11,tons:NUIT,mousse:'#4fae7a',forme:([a,b,c])=>[a*.30,b*.30,c*.30]}),null,[-.60*cos(a+.7),.0,-.58*sin(a+.7)]]],g,franc());
     const f=[rond(.98,g),rond(1.16,g)];f.forEach(o=>o.position.y=.05);return{g,f,i}});
   const g=new T.Group(),[ix,iz]=LIEUX.ilot;g.position.set(ix,0,iz);scene.add(g);P.modeles.recif=g;
   piece([[boule(1.16,26,12),['#c98f5e','#f2cf94','#fff0c8'],[0,-.10,0],[0,0,0],[1.02,.42,.96]],[pierre(191,{n:14,tons:NUIT,mousse:'#4fae7a',forme:([a,b,c])=>[a*.34,b*.32,c*.32]}),null,[-.95,.04,.42]],[boule(.10,10,8),'#ff8f7a',[.30,.36,.62],[0,.4,0],[1.3,.5,1]],[boule(.08,10,8),'#fff4e2',[-.18,.37,.66],[0,0,0],[1.2,.5,1]]],g,franc());
   const pa=new T.Group();pa.position.set(-.62,.24,-.02);pa.scale.setScalar(.36);g.add(pa);piece([[stipe(),null]],pa,franc());piece([[palmier(),null]],pa,mat('#fff',{vc:1,brin:1,double:1}));
   piece([[bloc(.56,.40,.46),'#a8714a',[.40,.52,.02],[0,-.25,0]],...[-.14,.06].map(y=>[bloc(.60,.06,.50),'#6b4432',[.40,.52+y,.02],[0,-.25,0]])],g,franc());
   const le=objet('lentille');le.position.set(.40,.74,.02);le.scale.setScalar(1.75);le.rotation.order='YXZ';le.rotation.x=-.38;g.add(le);const ec=new T.Mesh(etoile(.30),lueur('#fffdf0'));ec.position.set(.72,1.62,.10);g.add(ec);const fi=[rond(1.24,g),rond(1.46,g)];fi.forEach(o=>o.position.y=.05);
   P.baie={V,p:new T.Vector3(ix,.8,iz),haut:.42,
     place(cases){cases.forEach((k,i)=>{R[i].g.position.copy(V(k%6,k/6|0))})},lentille(v){le.visible=ec.visible=v},
     vit(){const t=U.temps.value;le.rotation.y=.35*sin(t*.9);ec.scale.setScalar(Math.max(.001,sin(t*2.1))**2);ec.rotation.set(-.6,0,t*.7);R.forEach(({f,i})=>f.forEach((o,j)=>{const k=1+.07*sin(t*1.5+i*1.7+j*2);o.scale.set(k,1,k*.92)}));fi.forEach((o,j)=>{const k=1+.05*sin(t*1.4+j*2);o.scale.set(k,1,k*.94)})}}}

  // --- cap : un vitrail rond, coupé en trois anneaux. La lentille vise le phare, le cristal allume le verre
  {const g=la('optique',-.06),[X,Z]=LIEUX.optique,RA=[.02,.70,1.30,1.90],cy=2.66,OR=['#8a4a2c','#d9933f','#ffd78a'],BOIS=['#6b4432','#a8714a','#cf9a68'];bouche(X,Z,1.0);bouche(X-1.6,Z,.55);bouche(X+1.6,Z,.55);
   // l'image du verre : l'île, son phare, un arc-en-ciel, une barque, un poisson. Elle n'a qu'un sens
   const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),TR='#3a2c4a',deg=(a,b,...l)=>{const d=x.createLinearGradient(0,a,0,b);l.forEach((v,i)=>d.addColorStop(i/(l.length-1),v));return d},tr=(w=6)=>{x.strokeStyle=TR;x.lineWidth=w;x.lineJoin=x.lineCap='round';x.stroke()},rond=(a,b,r,f)=>{x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=f;x.fill()},poly=(f,...l)=>{x.beginPath();l.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath();x.fillStyle=f;x.fill()};
   x.fillStyle=deg(0,340,'#3f9fd8','#9fdcee','#ffe9b8');x.fillRect(0,0,512,340);
   for(let i=0;i<9;i++){const a=i*.698+.2;poly('#ffd95a',[104+60*cos(a-.13),128+60*sin(a-.13)],[104+92*cos(a),128+92*sin(a)],[104+60*cos(a+.13),128+60*sin(a+.13)])}rond(104,128,46,'#ffc93a');tr();
   ['#ef5a4a','#ff9a3d','#ffd95a','#6cc25a','#4a9be0','#8a5be0'].forEach((f,i)=>{x.beginPath();x.arc(256,336,222-12*i,PI,0);x.lineWidth=13;x.lineCap='butt';x.strokeStyle=f;x.stroke()});for(const r of[229,155]){x.beginPath();x.arc(256,336,r,PI,0);tr(5)}
   for(const[a,b,k]of[[404,96,1],[430,210,.62]]){for(const[p,q,r]of[[-34,6,20],[0,-6,28],[34,6,20]])rond(a+p*k,b+q*k,r*k,'#fffdf4');x.beginPath();x.moveTo(a-52*k,b+22*k);x.lineTo(a+52*k,b+22*k);tr(5)}
   x.fillStyle=deg(336,512,'#4fc3cf','#1f7fae','#1c5a94');x.fillRect(0,336,512,176);x.beginPath();x.moveTo(0,336);x.lineTo(512,336);tr();
   for(const[a,b,w]of[[196,388,30],[300,410,34],[60,372,24],[250,452,40],[440,368,22],[160,470,28],[340,486,30]]){x.beginPath();x.arc(a-w/2,b,w/2,PI,0);x.arc(a+w/2,b,w/2,PI,0);x.strokeStyle='#d8f6f4';x.lineWidth=5;x.stroke()}
   x.beginPath();x.ellipse(256,342,86,18,0,0,7);x.fillStyle='#f6d79c';x.fill();tr();x.beginPath();x.ellipse(256,338,70,34,0,PI,0);x.fillStyle='#6fb84a';x.fill();tr();
   poly('#fffaf0',[232,312],[242,216],[270,216],[280,312]);for(const[a,b]of[[238,262],[286,310]].map(v=>v))poly('#e2473d',[256-13-(a-216)*.115,a],[256+13+(a-216)*.115,a],[256+13+(b-216)*.115,b],[256-13-(b-216)*.115,b]);x.beginPath();x.moveTo(232,312);x.lineTo(242,216);x.lineTo(270,216);x.lineTo(280,312);x.closePath();tr(5);
   poly('#ffe27a',[244,214],[244,194],[268,194],[268,214]);tr(5);poly('#c23a3c',[236,194],[256,172],[276,194]);tr(5);
   poly('#8a4a32',[344,398],[434,398],[416,426],[360,426]);tr();poly('#fffaf0',[388,392],[388,330],[430,384]);tr(5);poly('#e8604c',[380,392],[380,342],[350,386]);tr(5);
   x.beginPath();x.ellipse(118,414,32,17,-.5,0,7);x.fillStyle='#ff8a5a';x.fill();tr(5);poly('#ff8a5a',[92,428],[66,424],[78,452]);tr(5);rond(132,402,4,TR);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=palit(new T.MeshBasicMaterial({map:t})),terne=new T.Color('#8d8fa6'),clair=new T.Color('#ffffff');
   const an=[0,1,2].map(i=>{const q=new T.RingGeometry(i?RA[i]+.03:0,RA[i+1]-.03,56,1),p=q.attributes.position,u=q.attributes.uv;for(let j=0;j<p.count;j++)u.setXY(j,.5+p.getX(j)/3.84,.5+p.getY(j)/3.84);const o=new T.Group();o.position.set(0,cy,.02+.05*(2-i));g.add(o);o.add(new T.Mesh(q,m));
     // un repère par anneau : les trois en colonne, en haut, quand l'image est droite
     piece([[tore(RA[i+1]-.03,.045,44),OR,[0,0,0]],[boule(.10,12,9),COULEURS[[0,1,2][i]],[0,RA[i+1]-.05,.06]],[boule(.035,8,6),'#fffdf4',[-.03,RA[i+1]-.02,.14]]],o,franc());return o});
   const dos=new T.Mesh(new T.CircleGeometry(1.92,40).rotateY(PI),palit(new T.MeshBasicMaterial({color:'#5a4a66'})));dos.position.set(0,cy,-.04);g.add(dos);
   piece([[tore(2.02,.13,48),OR,[0,cy,0]],...Array.from({length:8},(_,i)=>[boule(i?.075:.0,10,8),'#ffe9b0',[2.02*sin(i*PI/4),cy+2.02*cos(i*PI/4),.12]]),[etoile(.24),'#ffd34d',[0,cy+2.04,.16]],
     ...[-1,1].flatMap(s=>[[cyl(.13,.17,3.3,9),BOIS,[s*2.16,1.55,-.02],[0,0,s*.03]],[cyl(.19,.15,.14,9),BOIS,[s*2.11,3.22,-.02]],[bloc(.36,.13,.16),BOIS,[s*2.02,cy,-.02]],[tube([[s*2.12,.35,.05],[s*1.7,.62,.10],[s*1.15,.62,.05]],.07,8,6),BOIS]]),[bloc(4.6,.20,.34),BOIS,[0,.42,0]],[bloc(4.3,.09,.40),'#8a5a3c',[0,.55,0]],
     // les deux supports qui attendent : une griffe en haut pour le cristal, une fourche à gauche pour la lentille
     [cyl(.17,.10,.16,10),OR,[0,cy+2.26,-.02]],...[0,1,2,3].map(i=>[tube([[.14*cos(i*1.571+.785),cy+2.30,-.02+.14*sin(i*1.571+.785)],[.25*cos(i*1.571+.785),cy+2.44,-.02+.25*sin(i*1.571+.785)],[.19*cos(i*1.571+.785),cy+2.60,-.02+.19*sin(i*1.571+.785)]],.030,7,5),OR]),
     [cyl(.05,.06,.62,8),OR,[-2.42,2.02,.02],[0,0,PI/2]],[cyl(.045,.055,.30,8),OR,[-2.72,2.17,.02]],[bloc(.80,.08,.24),OR,[-2.72,2.32,.02]]],g,franc());
   piece([[pierre(181,{n:18,mousse:'#5fb99a',forme:([a,b,d])=>[a*.62-2.2,b*.40+.06,d*.55]}),null],[pierre(182,{n:18,mousse:'#5fb99a',forme:([a,b,d])=>[a*.62+2.2,b*.40+.06,d*.55]}),null],[pierre(183,{n:14,mousse:'#5fb99a',forme:([a,b,d])=>[a*.95,b*.30,d*.45]}),null]],g,fin());
   const le=objet('lentille');le.scale.setScalar(1.25);le.position.set(-2.72,2.36,.04);le.rotation.y=-.30;g.add(le);const cr=objet('cristal');cr.scale.setScalar(1.35);cr.position.set(0,cy+2.34,-.02);g.add(cr);
   const jet=[fil(.075,'#fff3b8'),fil(.06,'#fff3b8')];jet.forEach(o=>{o.visible=false;scene.add(o)});const C=g.position.clone().add(new T.Vector3(0,cy,.1));
   P.optique={g,c:C,r:RA,p:[[0,0],[-.71,-.71],[1.14,-1.14]].map(([a,b])=>C.clone().add(new T.Vector3(a,b,0))),pose(i,v){an[i].rotation.z=-v*PI/4},garni(l,k=l.length>1?1:0){le.visible=l.includes('lentille');cr.visible=l.includes('cristal');m.color.lerpColors(terne,clair,k)},
     // la lumière part du cristal, traverse la lentille et monte au phare
     jet(k){const a=C.clone().add(new T.Vector3(0,2.1,-.1)),b=C.clone().add(new T.Vector3(-2.72,.17,0)),u=lisse(0,.3,k),v=lisse(.3,.8,k);jet[0].visible=u>0&&k<1;jet[1].visible=v>0&&k<1;if(u>0)jet[0].tend(a,a.clone().lerp(b,u));if(v>0)jet[1].tend(b,b.clone().lerp(W.lampe,v))}}}

  // --- le rayon du phare, du verre de la lampe jusqu'à un lieu
  {const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:'#fff'}),o=new T.Mesh(new T.CylinderGeometry(3.4,.30,1,18,1,true),m),D=new T.Vector3();o.visible=false;o.renderOrder=4;scene.add(o);
   P.faisceau=(b,c,force)=>{o.visible=force>0;if(!o.visible)return;const a=W.lampe;D.subVectors(b,a);const l=D.length();o.position.copy(a).addScaledVector(D,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(AXE,D.divideScalar(l));m.color.copy(c);m.opacity=force}}
  return P;
}
