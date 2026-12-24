// Le bâti : toits d'écailles, maisons, moulins, ponts. Géométrie pure, comme les plantes.
import * as T from './lib/three.module.min.js';
import {alea,fond,boule,cyl,tube,cone,modele,mele,pierre,ROCHE} from './formes.js';
const {sin,cos,PI,max,min,round,hypot}=Math,TAU=PI*2;
const bloc=(a,b,c)=>new T.BoxGeometry(a,b,c),tore=(R,r,n=16,arc=TAU,k=7)=>new T.TorusGeometry(R,r,k,n,arc),unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)};
const BOIS=['#6b4432','#8f6042'],PLANCHE='#c98d5c',CREME='#fff4e2';

// une rangée d'écailles sur un pan : du haut (a, b) vers le bas (c, d) ; n : vers le dehors
function rangee(m,r,[a,b],[c,d],n,tons,large){const l=hypot(d[0]-c[0],d[1]-c[1],d[2]-c[2]),k=max(1,round(l/large)),e=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  for(let i=0;i<k;i++){const t0=i/k,t1=(i+1)/k,c0=mele(tons[0],tons[1],r()),c1=mele(c0,'#ffffff',.10+.10*r()),c2=mele(c0,'#3a1c2e',.22),A=e(a,b,t0),B=e(a,b,t1),C=e(c,d,t0+.04/k),D=e(c,d,t1-.04/k),s=.035+.03*r(),bas=.10,vers=(H,P,q)=>P.map((v,j)=>v+(v-H[j])*q+n[j]*s);
    const o=m.pt(A,n,c2),p=m.pt(B,n,c2),q=m.pt(vers(A,C,-.06),n,c1),v=m.pt(vers(B,D,-.06),n,c1),w=m.pt(vers(e(A,B,.5),e(C,D,.5),bas),n,c1);m.tri(o,q,w);m.tri(o,w,p);m.tri(p,w,v)}}
// toit en pointe sur un polygone à n côtés, un peu creusé, avec ses arêtes et son épi de faîtage
export function toitPointu({n=4,R=1.62,h=1.55,y=1.62,rangs=6,tons,large=.30,creux=.28,graine=1,epi='#ffd95a',arete=null}){
  const m=modele(),r=alea(graine),a0=n===4?PI/4:0,ray=t=>.05+(R-.05)*(1-t)**(1+creux),P=(i,t)=>{const a=a0+i*TAU/n;return[ray(t)*sin(a),y+h*t,ray(t)*cos(a)]};
  for(let i=0;i<n;i++){const a=a0+(i+.5)*TAU/n;for(let k=rangs-1;k>=0;k--){const t0=k/rangs,t1=(k+1)/rangs,pe=(ray(t0)-ray(t1))*cos(PI/n)/(h/rangs),N=unit([sin(a),pe,cos(a)]);rangee(m,r,[P(i,min(1,t1+.03)),P(i+1,min(1,t1+.03))],[P(i,t0),P(i+1,t0)],N,tons,large)}
    const o=m.pt([0,y,0],[0,-1,0],mele(tons[0],'#2a1428',.6)),A=m.pt(P(i,0),[0,-1,0],mele(tons[0],'#2a1428',.5)),B=m.pt(P(i+1,0),[0,-1,0],mele(tons[0],'#2a1428',.5));m.tri(o,B,A)}
  const f=[[m.geo(),null]];if(n<8)for(let i=0;i<n;i++)f.push([cone([0,.3,.65,1].map(t=>{const p=P(i,t);return[p[0]*1.02,p[1]+.03,p[2]*1.02]}),[.065,.055,.05,.045],6,8),arete||mele(tons[0],'#ffffff',.18)]);
  if(epi)f.push([cyl(.02,.06,.26,8),arete||tons[0],[0,y+h+.08,0]],[boule(.075,10,8),epi,[0,y+h+.24,0]]);return f}
// toit à deux pans, faîte selon x
export function toitPans({L=1.05,l=1.15,h=1.15,y=1.5,rangs=5,tons,large=.30,graine=2,creux=.18}){const m=modele(),r=alea(graine),z=t=>l*(1-t)**(1+creux);
  for(const s of[1,-1])for(let k=rangs-1;k>=0;k--){const t0=k/rangs,t1=(k+1)/rangs,N=unit([0,(z(t0)-z(t1))/(h/rangs),s]),p=(x,t)=>[x*L*s,y+h*t,s*z(t)];rangee(m,r,[p(-1,min(1,t1+.03)),p(1,min(1,t1+.03))],[p(-1,t0),p(1,t0)],N,tons,large)}
  const c=mele(tons[0],'#2a1428',.5),n=[0,-1,0];for(const s of[1,-1]){const q=[[-L,y,s*l],[L,y,s*l],[L,y+h,0],[-L,y+h,0]].map(p=>m.pt([p[0],p[1]-.05,p[2]],n,c));s>0?m.quad(q[0],q[3],q[2],q[1]):m.quad(q[0],q[1],q[2],q[3])}
  const f=[[m.geo(),null],[cone([[-L-.05,y+h+.03,0],[0,y+h+.0,0],[L+.05,y+h+.03,0]],[.07,.065,.07],7,6),mele(tons[0],'#ffffff',.18)]];
  for(const e of[-1,1])for(const s of[-1,1])f.push([cone([0,.35,.7,1].map(t=>[e*(L+.01),y+h*t-.03,s*z(t)]),[.05,.045,.045,.045],5,6),'#8f6042']);return f}

// ---- petites pièces ---------------------------------------------------------------
export const porte=(x,y,z,k=1,c='#8a5236')=>[[cyl(.27,.27,.74,16),['#5a3426',c],[x,y+.37*k,z],[0,0,0],[k,k,.20*k]],[boule(.27,16,8),c,[x,y+.74*k,z],[0,0,0],[k,.95*k,.20*k]],...[-.13,0,.13].map(d=>[bloc(.014,.82,.02),'#4a2a20',[x+d*k,y+.42*k,z+.052*k],[0,0,0],k]),
  ...[-1,1].map(s=>[bloc(.09,.80,.11),'#d9b49c',[x+s*.315*k,y+.38*k,z+.01],[0,0,0],k]),[tore(.315,.055,12,PI,6),'#d9b49c',[x,y+.76*k,z+.01],[0,0,0],k],[bloc(.8,.09,.34),'#cbb0a4',[x,y+.0,z+.14*k],[0,.04,0],k],[boule(.035,8,6),'#ffd95a',[x+.15*k,y+.42*k,z+.075*k]],[bloc(.10,.12,.02),'#ffe9a8',[x,y+.74*k,z+.06*k],[0,0,.78],k]];
export const fenetre=(x,y,z,k=1,volet='#4f9a8a',fleurs=true)=>{const f=[[bloc(.34,.42,.05),['#3f6484','#8fb8cf'],[x,y,z],[0,0,0],k],[bloc(.045,.42,.07),CREME,[x,y,z+.01],[0,0,0],k],[bloc(.34,.04,.07),CREME,[x,y+.02,z+.01],[0,0,0],k],[bloc(.46,.06,.10),CREME,[x,y+.23*k,z+.01],[0,0,0],k],[bloc(.05,.44,.08),CREME,[x-.19*k,y,z+.01],[0,0,0],k],[bloc(.05,.44,.08),CREME,[x+.19*k,y,z+.01],[0,0,0],k]];
  if(volet)for(const s of[-1,1])f.push([bloc(.17,.46,.035),volet,[x+s*.31*k,y,z+.035*k],[0,s*-.28,0],k],[bloc(.13,.03,.05),mele(volet,'#ffffff',.3),[x+s*.31*k,y+.12*k,z+.04*k],[0,s*-.28,0],k],[bloc(.13,.03,.05),mele(volet,'#ffffff',.3),[x+s*.31*k,y-.12*k,z+.04*k],[0,s*-.28,0],k]);
  f.push([bloc(.50,.12,.17),'#a8714a',[x,y-.28*k,z+.08*k],[0,0,0],k]);if(fleurs)for(let i=0;i<6;i++){const a=(i/5-.5)*.40*k;f.push([boule(.055,7,5),['#ff7d6b','#ffd95a','#fff4e2'][i%3],[x+a,y-.17*k+.02*(i%2),z+(.10+.03*(i%2))*k]],[boule(.05,6,4),'#5fb045',[x+a+.03,y-.215*k,z+.13*k],[0,0,0],[1.3,.6,1]])}return f};
export const cheminee=(x,y,z,c='#b9786a')=>[[bloc(.30,.85,.30),[mele(c,'#5a3040',.35),c],[x,y,z],[0,.1,-.04]],...[[.02,.18,.155],[-.06,-.06,.155],[.07,.30,.155]].map(([a,b,d])=>[bloc(.12,.07,.03),mele(c,'#ffffff',.28),[x+a,y+b,z+d],[0,.1,0]]),[bloc(.40,.10,.40),mele(c,'#ffffff',.2),[x,y+.45,z],[0,.1,-.04]],[cyl(.09,.11,.16,8),'#8f5a50',[x,y+.56,z]]];
// une plante grimpante le long d'un angle
export function lierre(x,z,h,graine,fleur='#ffd0dc'){const m=modele(),r=alea(graine);for(let i=0;i<70;i++){const t=i/70,l=.34*(1-.5*t)*(r()-.5)*2,y=t*h,s=Math.sign(x)||1,n=unit([s*.7,.3,.7]);const p=l>0?[x-s*l,y,z+.03]:[x+.03*s,y,z+l];m.touche(p,unit([(r()-.5),-.8+r()*.6,(r()-.3)]),n,.15+.08*r(),.12,'#2f7a3c',r()<.14?fleur:'#7cc653',.1)}return[m.geo(),null]}
export const pierres=(r,l,z,y,n,k=.17)=>Array.from({length:n},(_,i)=>[boule(k,7,5),mele('#a88a8c','#dcc6bc',r()),[-l+2*l*(i+.5)/n+.04*(r()-.5),y,z],[r(),r(),0],[1.15,.62,.55]]);

// ---- les maisons : chaumine carrée, longère à pignon, tour ronde -----------------------------------
export function maison(type,mur,toit,graine){const r=alea(graine*13+5),clair=mele(mur,'#ffffff',.35),ombre=mele(mur,'#b98a86',.45),tons=[mele(toit,'#3a1c2e',.10),mele(toit,'#ffe0b8',.16)],volet=mele(toit,'#4f9a8a',.55),f=[],b=PI/4;
  if(type===0){f.push([new T.CylinderGeometry(1.32,1.18,1.7,4,1),[ombre,mur,clair],[0,.8,0],[0,b,0]],[new T.CylinderGeometry(1.27,1.26,.20,4,1),'#b08a88',[0,.06,0],[0,b,0]],...pierres(r,.86,.87,.16,6),...pierres(r,.82,.86,.02,5,.19).map(([g,c,p,q,s])=>[g,c,[p[2],p[1]+.1,p[0]],q,[.55,.62,1.15]]),
      ...[-1,1].flatMap(s=>[[bloc(.11,1.62,.11),BOIS,[s*.90,.82,.90],[-.055,0,s*-.055]],[bloc(.11,1.62,.11),BOIS,[s*.90,.82,-.90],[.055,0,s*-.055]],[bloc(.07,.09,1.75),'#7a5038',[s*.925,1.5,0]],[bloc(.06,.09,1.3),'#7a5038',[s*.90,.95,-.05],[.72,0,0]]]),[bloc(1.75,.09,.07),'#7a5038',[0,1.5,.925]],
      ...toitPointu({R:1.68,h:1.62,y:1.60,rangs:6,tons,graine}),...porte(-.28,.04,.87,.98),...fenetre(.46,.96,.905,.92,volet),...cheminee(.62,2.35,-.35),
      [tore(.17,.045,14),CREME,[0,2.02,.86],[-.72,0,0]],[boule(.16,12,6),'#5b7f9c',[0,2.02,.855],[-.72,0,0],[1,1,.25]],lierre(-.95,.95,1.55,graine))}
  else if(type===1){f.push([bloc(1.86,1.5,1.66),[ombre,mur,clair],[0,.72,0]],[bloc(1.96,.20,1.76),'#b08a88',[0,.06,0]],...pierres(r,.92,.87,.15,7));
      // pignons et colombages
      const m=modele();for(const s of[1,-1]){const n=[s,0,0],q=[[s*.93,1.46,-.83],[s*.93,1.46,.83],[s*.93,2.62,0]].map(p=>m.pt(p,n,clair));s>0?m.tri(q[0],q[2],q[1]):m.tri(q[0],q[1],q[2])}f.push([m.geo(),null]);
      for(const s of[-1,1])f.push([bloc(.05,.09,1.7),'#7a5038',[s*.945,1.44,0]],[bloc(.05,1.1,.09),'#7a5038',[s*.945,1.98,0]],...[-1,1].map(t=>[bloc(.05,1.05,.08),'#7a5038',[s*.945,.95,t*.42],[t*.62,0,0]]),[bloc(.11,1.5,.11),BOIS,[s*.92,.75,.82]],[bloc(.11,1.5,.11),BOIS,[s*.92,.75,-.82]]);
      f.push([bloc(1.86,.09,.06),'#7a5038',[0,1.44,.84]],...toitPans({L:1.18,l:1.12,h:1.22,y:1.42,rangs:5,tons,graine}),...porte(.0,.04,.84,1.0),...fenetre(-.60,.90,.845,.80,volet),...fenetre(.60,.90,.845,.80,volet),...cheminee(-.55,2.45,-.30),
      // lucarne
      [bloc(.46,.42,.5),mur,[.05,1.95,.60]],...toitPans({L:.32,l:.30,h:.30,y:2.12,rangs:2,tons,graine:graine+3,large:.2}).map(([g,c])=>[g,c,[.05,0,.62],[0,PI/2,0]]),[boule(.12,12,6),'#5b7f9c',[.05,1.97,.85],[0,0,0],[1,1.1,.2]],[tore(.125,.03,12),CREME,[.05,1.97,.855]],lierre(.95,.86,1.3,graine,'#ffe27a'))}
  else{f.push([cyl(1.06,1.16,1.95,26),[ombre,mur,clair],[0,.92,0]],[cyl(1.20,1.26,.22,22),'#b08a88',[0,.08,0]],...Array.from({length:13},(_,i)=>{const a=i*TAU/13;return[boule(.18,7,5),mele('#a88a8c','#dcc6bc',r()),[1.19*sin(a),.20,1.19*cos(a)],[0,a,0],[1.2,.62,.5]]}),[tore(1.085,.05,30),'#7a5038',[0,1.80,0],[PI/2,0,0]],[tore(1.12,.04,30),'#7a5038',[0,1.18,0],[PI/2,0,0]],
      ...toitPointu({n:18,R:1.52,h:2.0,y:1.82,rangs:7,tons,graine,creux:.34,large:.26}),...porte(-.22,.04,1.10,1.0),...fenetre(.50,1.42,.93,.72,volet).map(q=>q),...cheminee(.70,2.62,-.42),[bloc(.34,.34,.3),mur,[-.30,2.42,.86]],[boule(.12,12,6),'#5b7f9c',[-.30,2.44,1.02],[0,0,0],[1,1.1,.2]],[tore(.125,.03,12),CREME,[-.30,2.44,1.02]],...toitPans({L:.25,l:.24,h:.24,y:2.56,rangs:2,tons,graine:graine+3,large:.18}).map(([g,c])=>[g,c,[-.30,0,.86],[0,PI/2,0]]),lierre(-.86,.80,1.5,graine))}
  // au pied du mur : tonneau, pots ou bûches
  const X=[1.15,1.18,-1.05][type],Z=[.55,.45,.72][type];if(graine%3===0)f.push([cyl(.17,.17,.44,12),['#7a4a35','#b57a4c'],[X,.22,Z]],[cyl(.20,.20,.14,12),'#a8714a',[X,.22,Z]],[cyl(.185,.185,.03,12),'#6b7f8c',[X,.36,Z]],[cyl(.185,.185,.03,12),'#6b7f8c',[X,.08,Z]],[cyl(.14,.14,.02,12),'#4b8dc0',[X,.445,Z]]);
  else if(graine%3===1)for(let i=0;i<6;i++)f.push([cyl(.09,.09,.42,8),'#a8714a',[X+[0,.18,.36,.09,.27,.18][i]*-.8,.08+[0,0,0,.155,.155,.31][i],Z],[PI/2,0,0]],[cyl(.075,.075,.43,8),'#ecc99a',[X+[0,.18,.36,.09,.27,.18][i]*-.8,.08+[0,0,0,.155,.155,.31][i],Z],[PI/2,0,0]]);
  else for(const[a,k,c]of[[0,1,'#ff7d6b'],[-.28,.75,'#ffd95a']])f.push([cyl(.13*k,.09*k,.2*k,10),['#a85a3c','#d9805a'],[X+a,.1*k,Z+.1]],[boule(.13*k,8,6),['#3f8a36','#7cc653'],[X+a,.26*k,Z+.1]],...[0,1,2,3].map(i=>[boule(.045*k,6,4),c,[X+a+.09*k*cos(i*1.6),.31*k+.02*(i%2),Z+.1+.09*k*sin(i*1.6)]]));
  return fond(f)}

// ---- moulin : corps, puis ailes à part --------------------------------------------------------------
export function moulin(toit='#3f8fae',graine=1){const r=alea(graine),tons=[mele(toit,'#1c2a4a',.12),mele(toit,'#d9f0ee',.18)];return fond([[cyl(.85,1.25,2.9,26),['#d9b8a4','#fff0d8','#fffaf0'],[0,1.4,0]],[cyl(1.27,1.36,.26,24),'#b08a88',[0,.10,0]],...Array.from({length:17},(_,i)=>{const a=i*TAU/17,h=i%2;return[boule(.20,7,5),mele('#a88a8c','#dcc6bc',r()),[1.25*sin(a),.24+.16*h,1.25*cos(a)],[0,a,0],[1.15,.62,.45]]}),
    [tore(.875,.05,28),'#7a5038',[0,2.66,0],[PI/2,0,0]],[tore(1.02,.035,28),'#d9b49c',[0,1.72,0],[PI/2,0,0]],...toitPointu({n:18,R:1.06,h:1.25,y:2.80,rangs:6,tons,graine,creux:.05,large:.22}),
    ...porte(0,.08,1.17,1.05).map(([g,c,p,q=[0,0,0],s])=>[g,c,p,[q[0]-.10,q[1],q[2]],s]),...fenetre(0,2.02,.985,.62,'#e8604c',false),
    [cyl(.08,.08,.8,8),BOIS,[0,2.75,.95],[PI/2,0,0]],[boule(.17,10,8),'#7a5038',[0,2.75,.80],[0,0,0],[1,1,.8]],[cone([[-.95,.35,-.9],[-.4,1.4,-1.2],[-.1,2.7,-.95]],[.05,.045,.04],5,6),'#8f6042']])}
export function aile(a,toile=true){const c=cos(a),s=sin(a),R=[0,0,a],p=(u,v,w=0)=>[u*c-v*s,u*s+v*c,w],f=[[cone([p(.05,0),p(1.1,0),p(2.2,0)],[.055,.045,.028],6,4),BOIS[1]],[bloc(1.62,.035,.04),PLANCHE,p(1.33,.45,.02),R],[bloc(1.62,.03,.04),PLANCHE,p(1.33,.23,-.01),R]];for(let k=0;k<6;k++)f.push([bloc(.035,.50,.04),PLANCHE,p(.55+.31*k,.22,.0),R]);if(toile)f.push(...voile(a));return f}
// la toile d'une aile, bombée par le vent, avec ses lés
export function voile(a,tons=['#fff8ea','#f2dcc0']){const m=modele(),c=cos(a),s=sin(a),n=8,G=[];for(let i=0;i<=n;i++){const u=.56+1.56*i/n,L=[];for(let j=0;j<=2;j++){const v=.03+.41*j/2,b=.05+.075*sin(PI*i/n)*sin(PI*(j+.6)/3.2),k=mele(tons[i%2],'#e0bfa4',.16*j);L.push(m.pt([u*c-v*s,u*s+v*c,b],unit([-.3*s,.3*c,1]),k))}G.push(L)}for(let i=0;i<n;i++)for(let j=0;j<2;j++)m.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]);return[[m.geo(),null]]}

// ---- pont de bois : longerons, planches inégales, garde-corps ------------------------------------------
export function pont(l,graine=1){const r=alea(graine),n=round(l/.27),f=[],y=u=>.72+.5*(1-(2*u/l)**2);
  for(let i=0;i<=n;i++){const u=-l/2+l*i/n;f.push([bloc(.235,.075,1.34+.16*r()),mele('#a8714a','#dcab78',r()),[u,y(u)-.05+.012*(r()-.5),.03*(r()-.5)],[.02*(r()-.5),.05*(r()-.5),-2*u/l*.38]])}
  for(const s of[-1,1]){f.push([cone(Array.from({length:7},(_,i)=>{const u=-l/2+l*i/6;return[u,y(u)-.17,s*.48]}),[.085,.085],7,18),'#6b4432']);
    for(let i=0;i<=6;i++){const u=-l/2+.08+(l-.16)*i/6;f.push([cyl(.05,.065,.86,8),BOIS,[u,y(u)+.24,s*.67],[0,0,s*0]],[boule(.075,8,6),i%6?'#c98d5c':'#ffd95a',[u,y(u)+.70,s*.67]])}
    for(const[h,e]of[[.56,.035],[.30,.024]])f.push([tube(Array.from({length:13},(_,i)=>{const u=-l/2+.08+(l-.16)*i/12;return[u,y(u)+h-.045*Math.abs(sin(i*PI/2)),s*.67]}),e,36,6),h>.4?'#a8714a':'#d9c08a']);
    for(const e of[-1,1])f.push([pierre(graine*7+s+e*3+9,{n:12,tons:ROCHE,mousse:'#86b04c',forme:([x,y,z])=>[x*.34,y*.30,z*.30]}),null,[e*(l/2+.12),.52,s*.86]])}
  return fond(f)}
