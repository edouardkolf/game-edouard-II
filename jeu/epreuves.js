// Le décor des énigmes, suite : la grotte aux étoiles et l'air des conques, les champignons de la chouette, les fleurs à lucioles, les pierres étoilées.
import * as T from './lib/three.module.min.js';
import {sol,LIEUX,mat,fond,boule,cyl,tube,ombre,lisse,U} from './monde.js';
import {alea,cone,mele,modele,menhirs,pierre,conque,champignon,petale,limbe,ROCHE,MOUSSE} from './formes.js';
import {COULEURS,etabli} from './decors.js';
import {objet} from './fille.js';
const {sin,cos,abs,PI,sqrt}=Math,H=[PI/2,0,0];
const tore=(R,r,n=20,arc=PI*2)=>new T.TorusGeometry(R,r,8,n,arc),bloc=(a,b,c)=>new T.BoxGeometry(a,b,c);
const elan=k=>k<=0?0:k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2;
const lueur=c=>new T.MeshBasicMaterial({color:c}); // brille de lui-même, toujours en couleur
// un trait tendu entre deux points : fil de lumière, corde, ficelle
const AXE=new T.Vector3(0,1,0),D=new T.Vector3();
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
   const place=(i,n)=>[-1.42+.71*i,.72+.50*n,-.04];P.ciel=l=>E.forEach((o,i)=>o.position.set(...place(i,l[i])));
   const lampe=objet('lampe');lampe.position.set(1.95,.55,.75);lampe.scale.setScalar(1.35);g.add(lampe);
   const rond=new T.Group();rond.position.set(0,1.42,.95);g.add(rond);piece([[pierre(91,{n:30,tons:['#7a5a52','#b08a78','#dcc0a4','#f6e6cc'],dur:.35}),null,[0,0,0],[0,0,0],[1.72,1.62,1.05]],...[0,1,2].map(i=>[tore(.42+.34*i,.05,26,5.2),'#8a5a50',[0,.05,.98-.10*i*i],[0,0,.6*i],[1,.95,.5]])],rond);
   const c0=new T.Color('#2a1c30'),c1=new T.Color('#2f3f86');
   // ouvre 0-1 : la pierre roule ; jour 0-1 : la lampe éclaire, les étoiles s'allument une à une
   P.grotte=(ouvre,jour=0)=>{rond.position.x=4.3*ouvre;rond.position.y=1.42-.10*ouvre;rond.position.z=.95+.35*ouvre;rond.rotation.z=-2.5*ouvre;const t=U.temps.value;nuit.material.color.lerpColors(c0,c1,lisse(0,.35,jour));lampe.visible=jour>0;pou.visible=jour>.3;
     E.forEach((o,i)=>{const k=elan(Math.min(1,Math.max(0,(jour-.30-.10*i)/.16)));o.visible=k>0;o.scale.setScalar(k*(1+.10*sin(t*2.4+i*1.7)));o.rotation.z=.10*sin(t*1.3+i)});
     F.forEach((o,i)=>{const k=Math.min(1,Math.max(0,(jour-.44-.10*i)/.12));o.visible=k>0;if(k>0){A.copy(E[i].position);B.copy(E[i+1].position);D.subVectors(B,A);const l=D.length();D.divideScalar(l);A.addScaledVector(D,.24);B.copy(A).addScaledVector(D.subVectors(E[i+1].position,E[i].position).divideScalar(l),(l-.48)*k);o.tend(A,B)}})}}

  // --- pierres : cinq pierres levées ; sur chacune une étoile, qui monte d'un cran quand on la touche
  {const[x,z]=LIEUX.etoiles,ME=menhirs(),A=new T.Vector3(),B=new T.Vector3(),fils=[0,1,2,3].map(()=>{const o=fil(.022,'#fff0b0');scene.add(o);return o});P.crans=[];
   P.etoiles=[-3.3,-1.65,0,1.65,3.3].map((a,i)=>{const b=-.12*sin(i*2),g=groupe('etoiles',x+a,z+b,-.1);bouche(x+a,z+b,.5);const h=new T.Group();g.add(h);piece([[ME[i%3],null,[0,1.42,0],[0,0,.03*(i-2)],[.60,1.82,.46]]],h,fin());
     piece([[bloc(.06,1.72,.05),'#6d5a86',[0,1.50,.43]],...[0,1,2,3].map(n=>[tore(.15,.040,18),'#ffe9b0',[0,.72+.52*n,.46]])],h,franc());
     const e=new T.Mesh(fond([[etoile(.25),['#f29a2e','#ffd34d','#fff0a0']]]),mat('#fff',{vc:1,lueur:'#6a4a10'}));e.castShadow=true;h.add(e);
     return{g,e,h,p:new T.Vector3(x+a,sol(x+a,z+b)+1.5,z+b+.4),pose(v){e.position.set(0,.72+.52*v,.56)}}});
   // joie 0-1 : les fils s'allument et les étoiles tournent
   P.constelle=(joie=0)=>{const l=P.etoiles.map(q=>q.e.getWorldPosition(new T.Vector3()));P.etoiles.forEach((q,i)=>{q.e.rotation.y=joie*PI*4;q.e.scale.setScalar(1+.35*sin(joie*PI))});fils.forEach((o,i)=>{o.tend(A.copy(l[i]),B.copy(l[i+1]));o.scale.x=o.scale.z=1+2.2*sin(joie*PI)})}}

  // --- forêt : les champignons de la chouette. Un rond large, un gros champignon ; un petit rond, un petit
  const RANGS=[2,0,4,1,3],TAILLES=[.44,.64,.86,1.10,1.36];
  {const[x,z]=LIEUX.champis,G=champignon(0,['#e2871f','#ffd05a','#fffaf0']);P.rangs=RANGS;P.champis=[[-3.2,-.5],[-1.75,.7],[.1,1.25],[1.95,.55],[3.3,-.7]].map(([a,b],i)=>{const k=TAILLES[RANGS[i]],g=groupe('champis',x+a,z+b,-.04);bouche(x+a,z+b,.28*k+.10);const h=new T.Group();g.add(h);const o=ombre(new T.Mesh(G,mat('#fff',{vc:1,double:1})));o.scale.setScalar(k);o.rotation.y=i*1.3;h.add(o);
     return{g,r:RANGS[i],haut:1.62*k,p:new T.Vector3(x+a,sol(x+a,z+b)+1.25*k,z+b),x:x+a,z:z+b,joue(q){const s=sin(q*PI*3)*(1-q)*(q>0?1:0);h.scale.set(1+.16*s,1-.30*s,1+.16*s)}}});
   // le chant : cinq ronds emboîtés autour de la chouette ; celui qui chante s'épaissit
   const g=new T.Group();g.position.set(LIEUX.creux[0]+.02,sol(...LIEUX.creux)+1.72,LIEUX.creux[1]+1.45);g.rotation.x=-.42;scene.add(g);g.visible=false;
   const R=[0,1,2,3,4].map(i=>{const f=new T.Mesh(tore(.30+.27*i,.018,40),lueur('#fff4d6')),o=new T.Mesh(tore(.30+.27*i,.075,40),lueur('#ffb43d'));g.add(f,o);o.visible=false;return o});
   P.chant={montre:v=>g.visible=v,note:R.map(o=>({joue(k){o.visible=k>0;const s=sin(Math.min(1,k*1.15)*PI);o.scale.set(1+.03*s,1+.03*s,.4+.9*s)}}))}}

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
  return P;
}
