// Les formes : outils de modelage, puis plantes et pierres. De la géométrie pure, qui ne sait rien de l'île.
// Chaque plante existe en deux versions : détaillée de près, légère de loin.
import * as T from './lib/three.module.min.js';

// ---- outils --------------------------------------------------------------------
const {sin,cos,abs,min,max,hypot,sqrt,floor,PI}=Math,TAU=PI*2;
export function alea(s){return()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296)}
export const lisse=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const M4=(p=[0,0,0],r=[0,0,0],s=1)=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
export const boule=(r=1,w=14,h=10)=>new T.SphereGeometry(r,w,h);
export const cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
export const tube=(pts,r,n=20,k=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,k);
export const teinte=c=>c.isColor?c:new T.Color(c);
export const mele=(a,b,t)=>teinte(a).clone().lerp(teinte(b),min(1,max(0,t)));
const palette=(l,t)=>{t=min(.9999,max(0,t))*(l.length-1);return mele(l[floor(t)],l[floor(t)+1],t%1)};

// fond([forme, couleur, position, rotation, taille], …) : une seule géométrie, sommets partagés.
// couleur : '#…' unie, ['#bas','#haut'] en dégradé sur la hauteur du morceau, ou null pour garder celles de la forme
export function fond(l){
  let nv=0,ni=0;for(const[g]of l){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint32Array(ni);let v=0,i=0;
  for(const[g0,c,p,r,s]of l){const n=g0.attributes.position.count,g=g0.clone().applyMatrix4(M4(p,r,s));P.set(g.attributes.position.array,v*3);N.set(g.attributes.normal.array,v*3);
    if(c===null)C.set(g0.attributes.color.array,v*3);
    else if(Array.isArray(c)){const y=g0.attributes.position;let a=1e9,b=-1e9;for(let k=0;k<n;k++){a=min(a,y.getY(k));b=max(b,y.getY(k))}for(let k=0;k<n;k++)palette(c,(y.getY(k)-a)/(b-a||1)).toArray(C,(v+k)*3)}
    else{const k=teinte(c);for(let q=0;q<n;q++)k.toArray(C,(v+q)*3)}
    if(g0.index)for(let k=0;k<g0.index.count;k++)I[i++]=g0.index.array[k]+v;else for(let k=0;k<n;k++)I[i++]=v+k;v+=n}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(nv<65536?new Uint16Array(I):I,1));return g}

// petits vecteurs
const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],scal=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// un modeleur : on pose des points (place, orientation, couleur), on tend des facettes
export function modele(){const P=[],N=[],C=[],I=[];return{
  pt(p,n,c){P.push(...p);N.push(...n);const k=teinte(c);C.push(k.r,k.g,k.b);return P.length/3-1},
  tri(...i){I.push(...i)},quad(a,b,c,d){I.push(a,b,c,a,c,d)},
  // feuille en losange plié : pied o, direction d, face n
  feuille(o,d,n,long,large,c0,c1,{creux=.16,chute=0,ventre=.5}={}){const s=unit(croix(d,n)),m=plus(plus(o,d,long*ventre),n,-creux*large),b=plus(plus(o,d,long),[0,-1,0],chute*long),mi=mele(c0,c1,.55);
    const g=plus(plus(plus(o,d,long*ventre),s,-large/2),[0,-1,0],chute*long*.3),r=plus(plus(plus(o,d,long*ventre),s,large/2),[0,-1,0],chute*long*.3),A=this.pt(o,n,c0),G=this.pt(g,unit(plus(n,s,-.35)),mi),D=this.pt(r,unit(plus(n,s,.35)),mi),B=this.pt(b,n,c1),M=this.pt(m,n,mele(c0,c1,.3));
    this.tri(A,M,G);this.tri(M,B,G);this.tri(A,D,M);this.tri(M,D,B)},
  // la même en deux facettes, pour les feuillages
  touche(o,d,n,long,large,c0,c1,chute=.2){const s=unit(croix(d,n)),v=.56,mi=mele(c0,c1,.5),b=plus(plus(o,d,long),[0,-1,0],chute*long),g=plus(plus(plus(o,d,long*v),s,-large/2),n,-.12*large),r=plus(plus(plus(o,d,long*v),s,large/2),n,-.12*large);
    const A=this.pt(o,n,c0),B=this.pt(b,n,c1),G=this.pt(g,unit(plus(n,s,-.4)),mi),D=this.pt(r,unit(plus(n,s,.4)),mi);this.tri(A,B,G);this.tri(A,D,B)},
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}}}
const base=d=>{const a=unit(croix(d,abs(d[1])>.9?[1,0,0]:[0,1,0]));return[a,croix(d,a)]};
const spirale=(n,f)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,q=sqrt(1-y*y),a=i*2.39996;f([q*cos(a),y,q*sin(a)],i)}};
// boule basse et teintée selon la hauteur, avec des orientations rondes
function pelote(m,[x,y,z,r],tons,det=1,h=[0,1]){const g=new T.IcosahedronGeometry(1,det).attributes.position,vus={};for(let i=0;i<g.count;i++){const d=[g.getX(i),g.getY(i),g.getZ(i)],k=d.map(v=>v.toFixed(3)).join();vus[k]??=m.pt([x+d[0]*r,y+d[1]*r,z+d[2]*r],d,palette(tons,h[0]+(h[1]-h[0])*(.5+.5*d[1])));if(i%3===2)m.tri(...[2,1,0].map(q=>{const j=i-q;return vus[[g.getX(j),g.getY(j),g.getZ(j)].map(v=>v.toFixed(3)).join()]}))}}

// ---- feuillages ------------------------------------------------------------------
// blocs : [x, y, z, rayon]. Un cœur sombre, et par-dessus des touches de pinceau qui se recouvrent en descendant.
// pistil : les touches s'ouvrent en fleurs ; baies : quelques fruits
export function feuillage(blocs,tons,{par=24,taille=.30,large=.56,graine=1,pistil=null,baies=null}={}){
  const r=alea(graine),m=modele(),c=blocs.reduce((s,b)=>plus(s,b,1/blocs.length),[0,0,0]),y0=min(...blocs.map(b=>b[1]-b[3])),y1=max(...blocs.map(b=>b[1]+b[3]));
  for(const b of blocs)pelote(m,[b[0],b[1],b[2],b[3]*.92],tons,1,[.02,.46]);
  for(const b of blocs)spirale(Math.round(par*b[3]*b[3]/.3),d=>{
    if(d[1]<-.70)return;d=unit(plus(d,[r()-.5,r()-.5,r()-.5],.32));const p=plus(b,d,b[3]*.95);if(blocs.some(q=>q!==b&&hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<q[3]*.88))return;
    const n=unit(plus(d,unit(plus(p,c,-1)),.8)),[u,v]=base(d),t=.20+.60*(p[1]-y0)/(y1-y0)+.14*d[1]+(r()-.5)*.36,k=taille*(.8+.45*r());
    const autour=a=>plus(plus([0,0,0],u,cos(a)),v,sin(a));
    if(pistil&&r()<.62){const a0=r()*TAU;for(let i=0;i<5;i++)m.touche(plus(p,d,.03),unit(plus(autour(a0+i*TAU/5),d,.30)),n,k*.72,k*.62,palette(tons,t-.08),palette(tons,t+.22),0);
      const o=plus(p,d,.03+k*.15),l=[0,1,2,3].map(i=>m.pt(plus(plus(o,autour(i*TAU/4),k*.17),d,-k*.05),n,pistil)),O=m.pt(o,n,pistil);l.forEach((q,i)=>m.tri(O,q,l[(i+1)%4]));return}
    // vers le bas quand on est sur le côté, en étoile au sommet
    const bas=unit(plus([0,-1,0],d,d[1])),a0=d[1]>.86?r()*TAU:Math.atan2(scal(bas,v),scal(bas,u))+(r()-.5)*.9,nb=d[1]>.86?5:3,ec=d[1]>.86?TAU/5:.80;
    for(let i=0;i<nb;i++){const e=unit(plus(autour(a0+(i-(nb-1)/2)*ec+(r()-.5)*.3),d,.42)),q=(r()-.5)*.20;m.touche(p,e,n,k*(.85+.35*r()),k*large*(.9+.3*r()),palette(tons,t-.18+q),palette(tons,t+.12+q))}
    if(baies&&r()<.34)pelote(m,[...plus(p,d,.05),.07],baies,0)});
  return m.geo()}
export const masse=(blocs,tons)=>{const m=modele();for(const b of blocs)pelote(m,b,tons,1,[.12,.85]);return m.geo()};
const ARBRE=[[0,1.62,0,.62],[.50,1.36,.10,.46],[-.47,1.42,.05,.45],[.10,2.12,.03,.44],[-.05,1.32,.42,.40],[.05,1.45,-.42,.42]];
export const VERTS=['#2a6a3a','#4a9c3a','#6fb944','#a9d65c'],ROSES=['#c9567f','#ec86a8','#ffb3c8','#ffe3e6'];
export const arbre=()=>[feuillage(ARBRE,VERTS,{graine:3}),masse(ARBRE,VERTS)];
export const cerisier=()=>[feuillage(ARBRE,ROSES,{graine:8,par:26,taille:.26,large:.72,pistil:'#ffd95a'}),masse(ARBRE,ROSES)];
export function tronc(){const m=[];const e=['#5f3a2c','#8a5a40','#a8714a'];m.push([cone([[0,-.1,0],[.03,.35,.01],[.05,.8,.02],[-.03,1.25,0]],[.24,.125,.10,.085],9),e]);
  for(let i=0;i<4;i++){const a=i*1.57+.5;m.push([cone([[0,.16,0],[.15*cos(a),.05,.15*sin(a)],[.32*cos(a),-.08,.32*sin(a)]],[.09,.07,.03],5,4),'#6b4432'])}
  m.push([cone([[.03,.72,0],[.22,1.0,.07],[.42,1.28,.10]],[.06,.05,.035],5,5),'#7a4e38'],[cone([[0,.86,0],[-.2,1.1,.02],[-.40,1.34,.04]],[.055,.045,.03],5,5),'#7a4e38']);return fond(m)}
// boudin dont le rayon varie
export function cone(pts,rs,k=8,n=10){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(n),P=[],I=[],v=new T.Vector3();
  for(let i=0;i<=n;i++){const t=i/n,q=t*(rs.length-1),a=min(rs.length-2,floor(q)),r=max(.002,rs[a]+(rs[a+1]-rs[a])*(q-a)),o=c.getPoint(t);for(let j=0;j<k;j++){const w=j/k*TAU;v.copy(o).addScaledVector(f.normals[i],cos(w)*r).addScaledVector(f.binormals[i],sin(w)*r);P.push(v.x,v.y,v.z);if(i<n){const A=i*k+j,B=i*k+(j+1)%k;I.push(A,B,A+k,B,B+k,A+k)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}

// ---- sapins : des étages de branches qui retombent, plus clairs à la pointe ------------------
export function sapin(etages=6,pointes=11,graine=5){const r=alea(graine),m=modele(),h0=.42,H=2.35;
  for(let e=0;e<etages;e++){const t=e/(etages-1),R=.86*(1-t)**.85+.16,y=h0+(H-h0)*t**.92,dy=.62*(1-.35*t),a0=r()*TAU,ox=.03*sin(e*2.1),n=max(7,pointes-floor(e*.8)),som=[ox,y+dy,0],S=m.pt(som,[0,1,0],'#2c6e50'),bas=m.pt([ox,y+dy*.42,0],[0,-1,0],'#17463a');
    const an=[];for(let i=0;i<n*2;i++){const a=a0+i*PI/n,p=i%2===0,q=(p?1:.70)*R*(1+.10*(r()-.5)),dr=p?.10+.05*r():.0,nn=unit([cos(a),.75,sin(a)]);
      an.push([m.pt([ox+q*.52*cos(a),y+dy*(.52-(p?0:.03)),q*.52*sin(a)],nn,p?'#358660':'#2a6c50'),m.pt([ox+q*cos(a),y-dr,q*sin(a)],unit([cos(a),.45,sin(a)]),p?'#7cc48a':'#347f5c'),m.pt([ox+q*.96*cos(a),y-dr-.015,q*.96*sin(a)],[0,-1,0],'#1d5243')])}
    an.forEach((A,i)=>{const B=an[(i+1)%an.length];m.tri(S,B[0],A[0]);m.quad(A[0],B[0],B[1],A[1]);m.tri(bas,A[2],B[2])})}
  const g=m.geo();return fond([[g,null],[cone([[0,-.1,0],[.02,.3,0],[0,.8,0]],[.20,.12,.07],8,5),['#5a3a2e','#8a5a40']],...[0,1,2].map(i=>[cone([[0,.1,0],[.16*cos(i*2.1),.02,.16*sin(i*2.1)],[.28*cos(i*2.1),-.08,.28*sin(i*2.1)]],[.07,.05,.02],5,3),'#5a3a2e'])])}
export const sapinLoin=()=>fond([[cyl(.09,.13,.6,5),'#7a4a35',[0,.25,0]],[new T.ConeGeometry(.80,1.1,8),['#2a6c50','#3b8a63'],[0,.95,0]],[new T.ConeGeometry(.62,1.0,8),['#2f7656','#45976d'],[.02,1.55,0]],[new T.ConeGeometry(.42,.95,7),['#358660','#5fb07d'],[0,2.2,0]]]);

// ---- palmiers : un stipe annelé, trois étages de palmes découpées, des noix ------------------
const STIPE=[[0,-.1,0],[.06,.7,0],[.26,1.65,0],[.62,2.55,0],[.86,3.05,0]];
// une palme : la nervure part à l'angle e et retombe, les folioles pendent de chaque côté
function palme(m,o,az,e,long,chute,tons,r,n=10){
  const F=[cos(az),0,sin(az)],L=[-sin(az),0,cos(az)],pas=16,N=[];let p=[...o],a=e;for(let i=0;i<=pas;i++){const d=[F[0]*cos(a),sin(a),F[2]*cos(a)];N.push([p,d]);p=plus(p,d,long/pas);a-=chute/pas*(.35+1.5*i/pas)}
  const en=s=>{const q=s*pas,i=min(pas-1,floor(q)),k=q-i;return[plus(N[i][0].map(v=>v*(1-k)),N[i+1][0],k),N[i][1]]};
  // la nervure, claire
  let av=null;for(let i=0;i<=8;i++){const[q,d]=en(i/8),w=.034*(1-i/9),h=unit(croix(L,d)).map(v=>-v),c=mele('#d9c46a',tons[1],i/8),b=[m.pt(plus(q,L,-w),[0,1,0],c),m.pt(plus(q,L,w),[0,1,0],c)];if(av)m.quad(av[0],av[1],b[1],b[0]);av=b}
  for(const s of[-1,1])for(let i=0;i<n;i++){const t=.13+.87*(i+.35*(s>0))/n,[q,d]=en(min(.995,t)),l=long*(.40*sin(PI*min(1,.16+.80*t))**.8+.05)*(.92+.16*r()),av=.42+.75*t; // de plus en plus couchées vers la pointe
    const cote=[L[0]*s,0,L[2]*s],dir=unit(plus(plus(plus([0,0,0],cote,1),d,av),[0,-1,0],.10+.42*t)),large=long*.128*(1-.35*t),n0=unit(plus([0,1,0],cote,-.25)),k=.5+.5*r();
    const b0=plus(q,d,-large*.5),b1=plus(q,d,large*.5),mi=plus(plus(q,dir,l*.5),[0,-1,0],.02*l),bo=plus(plus(q,dir,l),[0,-1,0],.22*l),g=plus(mi,d,-large*.52),h=plus(mi,d,large*.52),nn=unit(plus(plus([0,1,0],cote,.55),F,.45)),c0=mele(tons[0],tons[1],k*.5),c1=mele(tons[1],tons[2],.25+.5*k);
    const A=m.pt(b0,n0,c0),B=m.pt(b1,n0,c0),G=m.pt(g,nn,mele(c0,c1,.55)),H=m.pt(h,nn,mele(c0,c1,.7)),X=m.pt(bo,nn,c1);m.quad(A,B,H,G);m.tri(G,H,X)}}
export function palmier(graine=1){const r=alea(graine),m=modele(),som=STIPE.at(-1),T0=['#1f6b45','#3d9a45','#7cc653'],T1=['#2f8a45','#5cb84a','#a8dc62'],T2=['#5aa843','#93d056','#d6ee86'],SEC=['#8a6238','#b98a4a','#dcb56a'];
  const et=(n,e,l,c,t,dec,var_=.16)=>{for(let i=0;i<n;i++)palme(m,plus(som,[0,.02,0]),dec+i*TAU/n+(r()-.5)*.3,e+(r()-.5)*var_,l*(.92+.16*r()),c,t,r)};
  et(6,.02,1.75,1.45,T0,.3);et(6,.66,2.0,2.05,T1,.8);et(3,1.12,1.45,1.75,T2,.2);
  palme(m,plus(som,[0,-.06,0]),r()*TAU,-.75,1.15,.75,SEC,r,8);
  const f=[[m.geo(),null]];
  // cœur, noix et gaines
  f.push([boule(.15,10,8),['#6b4a2c','#9a7a3c'],[som[0],som[1]-.03,0],[0,0,0],[1,1.15,1]]);for(const[a,y]of[[.5,-.16],[1.7,-.2],[2.9,-.14],[4.4,-.2]])f.push([boule(.125,10,8),['#5a3420','#8a5530','#b57f4a'],[som[0]+.17*cos(a),som[1]+y,.17*sin(a)],[0,0,0],[1,1.12,1]]);
  return fond(f)}
export function stipe(){const c=new T.CatmullRomCurve3(STIPE.map(p=>new T.Vector3(...p))),m=modele(),k=9,anneaux=13,l=[];
  for(let i=0;i<anneaux;i++)for(const[u,g,t]of[[0,-.055,0],[.80,.115,1],[.97,.10,.55]])l.push([(i+u)/anneaux,g,t]);
  const f=c.computeFrenetFrames(60),v=new T.Vector3();let av=null;for(const[t,g,to]of l){const o=c.getPoint(min(1,t)),i=min(60,Math.round(t*60)),r0=(.115+.13*(1-lisse(0,.17,t))+.03*(1-t))*(1+g*(1.2-.3*t)),rang=[];for(let j=0;j<k;j++){const a=j/k*TAU,d=new T.Vector3().addScaledVector(f.normals[i],cos(a)).addScaledVector(f.binormals[i],sin(a));v.copy(o).addScaledVector(d,r0);rang.push(m.pt(v.toArray(),unit([d.x,d.y+(g>0?.25:-.2),d.z]),palette(['#6b4430','#a8764a','#d3a873'],to*(.75+.25*sin(j*2.3+t*40)))))}
    if(av)for(let j=0;j<k;j++)m.quad(av[j],av[(j+1)%k],rang[(j+1)%k],rang[j]);av=rang}
  // touffe au pied
  const r=alea(9);for(let i=0;i<9;i++){const a=i*TAU/9+r()*.4,h=.30+.30*r();m.feuille([.20*cos(a),-.04,.20*sin(a)],unit([cos(a)*.65,1,sin(a)*.65]),unit([cos(a),.6,sin(a)]),h,.09,'#5a9a3c','#b9d86a',{chute:.1})}
  return m.geo()}
export function palmierLoin(){const m=modele(),som=STIPE.at(-1);for(const[n,e,l,c,t0,t1,dec]of[[6,-.02,1.7,1.5,'#1f6b45','#3d9a45',.3],[7,.52,1.85,2,'#2f8a45','#7cc653',.75],[3,1.05,1.4,1.9,'#5aa843','#b5e070',.1]])for(let i=0;i<n;i++){const az=dec+i*TAU/n,F=[cos(az),0,sin(az)],L=[-sin(az),0,cos(az)];let p=[...som],a=e,av=null;for(let k=0;k<=5;k++){const w=l*.24*sin(PI*min(1,.12+.85*k/5))+.01,d=[F[0]*cos(a),sin(a),F[2]*cos(a)],co=mele(t0,t1,k/5),q=[m.pt(plus(plus(p,L,-w),[0,-1,0],w*.6),unit(plus([0,1,0],plus(F,L,-1),.5)),co),m.pt(p,unit(plus([0,1,0],F,.4)),co),m.pt(plus(plus(p,L,w),[0,-1,0],w*.6),unit(plus([0,1,0],plus(F,L,1),.5)),co)];if(av){m.quad(av[0],av[1],q[1],q[0]);m.quad(av[1],av[2],q[2],q[1])}av=q;p=plus(p,d,l/5);a-=c/5*(.35+1.5*k/5)}}
  return fond([[m.geo(),null],[boule(.2,6,5),'#7a5230',[som[0],som[1]-.1,0]]])}
export const stipeLoin=()=>fond([[cone(STIPE,[.26,.15,.13,.12,.11],6,8),['#8a5c3c','#b98a5c']]]);

// ---- pierres taillées : l'enveloppe d'un nuage de points, donc de vraies facettes ---------------------
export function enveloppe(pts){const n=pts.length,F=[],c=pts.reduce((s,p)=>plus(s,p,1/n),[0,0,0]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){let N=croix(plus(pts[j],pts[i],-1),plus(pts[k],pts[i],-1));if(hypot(...N)<1e-7)continue;N=unit(N);const h=scal(N,pts[i]);let s=0,ok=true;for(let q=0;q<n&&ok;q++){if(q===i||q===j||q===k)continue;const d=scal(N,pts[q])-h;if(abs(d)<1e-7)continue;if(!s)s=Math.sign(d);else if(Math.sign(d)!==s)ok=false}
    if(ok){if(s>0)N=N.map(v=>-v);F.push([scal(croix(plus(pts[j],pts[i],-1),plus(pts[k],pts[i],-1)),N)>0?[i,j,k]:[i,k,j],N])}}
  return F}
// tons : du pied au sommet ; mousse : teinte qui coule depuis le haut
export const ROCHE=['#6e4650','#a4685f','#cf937f','#f0cfb6'],LANDE=['#5d4f78','#8d78a4','#b8a4c6','#e2d6e6'],MOUSSE='#86b04c';
export function pierre(graine,{n=22,tons=ROCHE,mousse=null,forme=d=>d,dur=.55}={}){
  const r=alea(graine),pts=[];spirale(n,d=>{const q=.82+.26*r();pts.push(forme(unit(plus(d,[r()-.5,r()-.5,r()-.5],dur)).map(v=>v*q)))});
  const m=modele(),y=pts.map(p=>p[1]),y0=min(...y),y1=max(...y),vert=pts.map(p=>mousse?lisse(.52,.92,(p[1]-y0)/(y1-y0)+(r()-.5)*.36):0);
  for(const[t,N]of enveloppe(pts)){const k=.06+.40*(.5+.5*N[1])+(r()-.5)*.42;m.tri(...t.map(i=>{const h=(pts[i][1]-y0)/(y1-y0),c=palette(tons,k+.40*h);return m.pt(pts[i],N,vert[i]*max(0,N[1]+.35)>.05?mele(c,mele(mousse,'#dff0a0',max(0,k-.4)),min(1,vert[i]*max(0,N[1]+.35)*1.3)):c)}))}
  return m.geo()}
export const rochers=(tons=ROCHE,mousse=MOUSSE)=>[11,23,37].map(g=>{const f=[[pierre(g,{tons,mousse,forme:([x,y,z])=>[x*1.04,y*.80,z*.90]}),null],[pierre(g+4,{n:13,tons,forme:([x,y,z])=>[x*.40+.92,y*.38+.02,z*.40+.34]}),null],[pierre(g+8,{n:11,tons,forme:([x,y,z])=>[x*.27-.86,y*.26+.0,z*.27+.48]}),null]];
  const r=alea(g),h=modele();for(let i=0;i<9;i++){const a=r()*TAU,q=1.0+.12*r();h.touche([q*cos(a),-.02,q*.88*sin(a)],unit([cos(a)*.5,1,sin(a)*.5]),unit([cos(a),.6,sin(a)]),.34+.22*r(),.10,'#3f8a36','#a9d65c',.05)}return fond([...f,[h.geo(),null]])});
export const menhirs=(tons=LANDE,mousse='#8fb06a')=>[5,17,29].map(g=>pierre(g,{n:24,tons,mousse,forme:([x,y,z])=>{const v=max(-.8,min(.62+.12*x,y))/.76,h=v*.5+.5;return[x*(1.06-.22*h)+.10*h,v,z*(.96-.24*h)]}}));

// ---- herbes et fleurettes ----------------------------------------------------------------------
export function touffe(tons=['#2f7a30','#56ad3c','#b5de68'],graine=2,n=8){const r=alea(graine),m=modele(),up=[0,1,0];for(let i=0;i<n;i++){const a=i*2.4+r(),R=.02+.055*sqrt(i),h=.30+.26*r(),pe=.10+.26*r(),w=.034+.012*r(),o=[R*cos(a),-.03,R*sin(a)],d=[cos(a)*pe,0,sin(a)*pe],s=[-sin(a+.6),0,cos(a+.6)];
    const p=k=>[o[0]+d[0]*k*k,h*k*(1-.14*k),o[2]+d[2]*k*k],b=.8+.4*r();const A=m.pt(plus(p(0),s,-w),up,tons[0]),B=m.pt(plus(p(0),s,w),up,tons[0]),C=m.pt(plus(p(.55),s,-w*.8),up,mele(tons[1],tons[2],b-.7)),D=m.pt(plus(p(.55),s,w*.8),up,mele(tons[1],tons[2],b-.8)),E=m.pt(p(1.05),up,palette(tons,.55*b+.45));m.quad(A,B,D,C);m.tri(C,D,E)}return m.geo()}
export const touffeLoin=(tons=['#2f7a30','#56ad3c','#b5de68'])=>{const m=modele(),up=[0,1,0];for(let i=0;i<4;i++){const a=i*1.57+.4,A=m.pt([.05*cos(a)-.05,-.03,.05*sin(a)],up,tons[0]),B=m.pt([.05*cos(a)+.05,-.03,.05*sin(a)],up,tons[0]),C=m.pt([.20*cos(a),.38+.06*(i%2),.20*sin(a)],up,tons[2]);m.tri(A,B,C)}return m.geo()};
const tige=(m,h,c='#4c9a3c',w=.013,dx=0)=>{for(let i=0;i<3;i++){const a=i*2.09,b=a+2.09,n=[cos(a+1),0,sin(a+1)],p=(q,y,x=0)=>[w*cos(q)+x,y,w*sin(q)];m.quad(m.pt(p(a,-.03),n,'#3a7a30'),m.pt(p(b,-.03),n,'#3a7a30'),m.pt(p(b,h,dx),n,c),m.pt(p(a,h,dx),n,c))}};
// marguerite, coquelicot, clochettes
export function fleurette(sorte,c0,c1,coeur){const m=modele(),r=alea(4),up=[0,1,0];
  if(sorte===2){tige(m,.26);const a0=[],a1=[],a2=[];for(let i=0;i<10;i++){const a=i*TAU/10,n=unit([cos(a),.35,sin(a)]),c=i%2?mele(c0,c1,.5):c0;a0.push(m.pt([.022*cos(a),.25,.022*sin(a)],n,mele(c0,'#5a9a3c',.4)));a1.push(m.pt([.074*cos(a),.315,.074*sin(a)],n,c));a2.push(m.pt([(i%2?.058:.066)*cos(a),i%2?.355:.42,(i%2?.058:.066)*sin(a)],n,c1))} // tulipe
    const o=m.pt([0,.35,0],up,mele(c0,'#2a1030',.35));for(let i=0;i<10;i++){const k=(i+1)%10;m.quad(a0[i],a1[i],a1[k],a0[k]);m.quad(a1[i],a2[i],a2[k],a1[k]);m.tri(o,a2[k],a2[i])}}
  else{const h=.27;tige(m,h);const n=sorte?5:9;for(let i=0;i<n;i++){const a=i*TAU/n+.2,d=unit([cos(a),(sorte?.50:.22)-.55*sin(a),sin(a)]);m.feuille([0,h,0],d,unit([-cos(a)*(sorte?.5:.15),1,-sin(a)*(sorte?.5:.15)]),sorte?.115:.13,sorte?.125:.062,c0,c1,{creux:.1,ventre:.62})}
    const o=m.pt([0,h+.05,.03],up,mele(coeur,'#ffffff',.25)),q=[0,1,2,3,4].map(i=>m.pt([.042*cos(i*1.257),h+.02-.022*sin(i*1.257),.042*sin(i*1.257)],up,coeur));q.forEach((v,i)=>m.tri(o,q[(i+1)%5],v))}
  for(const a of[.6,2.9,4.6])m.feuille([0,.0,0],unit([cos(a),.55,sin(a)]),unit([-cos(a)*.4,1,-sin(a)*.4]),.15,.055,'#3a7a30','#74b84a',{chute:.1});return m.geo()}

// ---- fleurs géantes : trois espèces, plus hautes que l'héroïne ---------------------------------------
// un pétale en coupe, sur une grille : u de la base à la pointe, v d'un bord à l'autre
// bout : 1 arrondi, plus grand pointu
const galbe=(t,bout)=>t<.55?sin(t/.55*PI/2)**.7*.86+.14:max(.02,1-((t-.55)/.45)**2)**(bout*.5);
export function petale(m,o,az,{long,large,leve,creux,c0,c1,c2=null,ax=[0,1,0],bout=1,n=5}){const[u,v]=base(ax),D=[u[0]*cos(az)+v[0]*sin(az),u[1]*cos(az)+v[1]*sin(az),u[2]*cos(az)+v[2]*sin(az)],S=unit(croix(ax,D)),G=[];
  for(let i=0;i<=n;i++){const t=sin(i/n*PI/2),w=large*galbe(t,bout),a=leve*(1-.9*t),l=long*t,hh=long*(sin(leve)*t-sin(leve)*.62*t*t)+0,c=c2&&t<.34?mele(c2,c0,t/.34):mele(c0,c1,t*t);G.push([-1,-.5,0,.5,1].map(q=>{const p=plus(plus(plus(o,D,l*cos(leve*.6)),ax,hh+creux*large*q*q*(.35+.65*t)),S,w*q*.5);return m.pt(p,unit(plus(plus(ax,D,-sin(a)*.8),S,-q*.45)),abs(q)<.3?mele(c,c0,.35):c)}))}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++)m.quad(G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j])}
// grande feuille à nervure
export function limbe(m,o,az,long,large,leve,c0='#3a8a38',c1='#7cc653'){const F=[cos(az),0,sin(az)],S=[-sin(az),0,cos(az)],G=[];for(let i=0;i<=6;i++){const t=i/6,w=large*sin(PI*min(1,.06+.92*t))**.8*.5,y=long*(sin(leve)*t-.85*sin(leve)*t*t*1.15),p=plus(plus(o,F,long*t*cos(leve*.7)),[0,1,0],y),c=mele(c0,c1,.2+.7*t);G.push([m.pt(plus(plus(p,S,-w),[0,1,0],w*.35),unit([S[0]*.5,1,S[2]*.5]),c),m.pt(p,unit([S[0]*.4,1,S[2]*.4]),mele(c,'#d6ee86',.35)),m.pt(p,unit([-S[0]*.4,1,-S[2]*.4]),mele(c,c0,.35)),m.pt(plus(plus(p,S,w),[0,1,0],w*.35),unit([-S[0]*.5,1,-S[2]*.5]),mele(c,c0,.3))])}
  for(let i=0;i<6;i++){m.quad(G[i][0],G[i][1],G[i+1][1],G[i+1][0]);m.quad(G[i][2],G[i][3],G[i+1][3],G[i+1][2])}}
export function geante(sorte,[c0,c1,c2]){const m=modele(),r=alea(sorte+3),ax=unit([.05,.62,.78]),o=[.05,2.24,.22];
  if(sorte===0){ // grande marguerite : deux rangs de pétales étroits
    for(let i=0;i<12;i++)petale(m,plus(o,ax,-.03),i*TAU/12,{bout:1.7,long:.74,large:.22,leve:.10,creux:.18,c0:mele(c0,c1,.1),c1:mele(c0,c1,.55),ax});for(let i=0;i<12;i++)petale(m,plus(o,ax,.03),(i+.5)*TAU/12,{bout:1.7,long:.58,large:.19,leve:.42,creux:.2,c0,c1,ax})}
  else if(sorte===1)for(const[n,l,le,dec]of[[5,.62,.30,0],[4,.48,.75,.5]])for(let i=0;i<n;i++)petale(m,plus(o,ax,.02+.03*dec),(i+dec)*TAU/n,{long:l,large:.62,leve:le,creux:.24,c0,c1,c2:'#5a2436',ax,bout:.7}); // coquelicot froissé
  else for(const[n,l,le,la,dec]of[[6,.70,1.15,.42,0],[6,.62,.62,.34,.5]])for(let i=0;i<n;i++)petale(m,plus(o,ax,-.06),(i+dec)*TAU/n,{long:l,large:la,leve:le,creux:.34,c0,c1,ax,bout:1.5}); // nénuphar des prés
  const[u,v]=base(ax),f=[[m.geo(),null]],q=p=>[...p];
  const oeil=sorte===0?.24:sorte===1?.15:.13;f.push([boule(oeil,14,8),[mele(c2,'#6b3a1a',.35),c2,mele(c2,'#ffd27a',.45)],plus(o,ax,.05),[.67,0,0],[1,.62,1]]);
  if(sorte)for(let i=0;i<9;i++){const a=i*TAU/9;f.push([boule(.038,6,4),sorte===1?'#2e1a2a':'#fff4d0',plus(plus(plus(o,ax,.17),u,.20*cos(a)),v,.20*sin(a))])}else for(let i=0;i<10;i++){const a=i*2.4,d=.05*sqrt(i);f.push([boule(.026,5,4),'#ffe9a0',plus(plus(plus(o,ax,.19-.25*d),u,d*cos(a)),v,d*sin(a))])}
  // tige, calice et feuilles
  const t=modele();limbe(t,[.02,.62,.02],.35,.86,.40,.85);limbe(t,[0,1.05,.02],3.45,.74,.34,.9);limbe(t,[-.02,.26,.02],2.1,.66,.36,.7);
  f.push([t.geo(),null],[cone([[0,-.08,0],[.08,.8,0],[-.04,1.6,.03],[.04,2.18,.16]],[.075,.055,.045,.05],7,12),['#357a34','#5fae42','#86c74f']],[cone([plus(o,ax,-.16),plus(o,ax,-.05),plus(o,ax,.01)],[.04,.13,.17],8,3),'#5fae42']);return fond(f)}
export function geanteLoin(sorte,[c0,c1,c2]){const m=modele(),ax=unit([.05,.62,.78]),o=[.05,2.24,.22],n=sorte?6:9;for(let i=0;i<n;i++)petale(m,o,i*TAU/n,{long:sorte===1?.6:.66,large:sorte?.5:.34,leve:sorte===2?.9:.25,creux:.2,c0,c1,ax,n:2});const t=modele();limbe(t,[.02,.62,.02],.35,.86,.40,.85);limbe(t,[0,1.05,.02],3.45,.74,.34,.9);return fond([[m.geo(),null],[t.geo(),null],[boule(sorte?.15:.24,7,5),c2,plus(o,ax,.05),[0,0,0],[1,.8,1]],[cone([[0,-.08,0],[.08,.8,0],[-.04,1.6,.03],[.04,2.18,.16]],[.07,.05,.045,.05],4,5),'#5fae42']])}

// ---- champignons : lamelles, anneau, chapeau dégradé ------------------------------------------------
export function champignon(sorte,[c0,c1,pois],pres=true){const k=pres?26:12,tour=(p,n=k)=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n),f=[],r=alea(sorte*7+2);
  const prof=sorte?[[.0,1.98],[.10,1.90],[.20,1.68],[.32,1.42],[.50,1.18],[.66,1.02],[.70,.97],[.67,.94]]:[[0,1.70],[.22,1.67],[.45,1.56],[.65,1.37],[.77,1.16],[.80,1.07],[.77,1.03]];
  f.push([tour(prof.slice().reverse()),[mele(c0,'#3a1a3a',.12),c0,c1]]);
  const R=sorte?.67:.77,yb=sorte?.94:1.03,m=modele(),n=pres?30:10;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,c=i%2?'#fff0dc':'#d9b49c',q=[0,-1,0],A=m.pt([.12*cos(a),yb+.10,.12*sin(a)],q,'#c99a86'),B=m.pt([.12*cos(b),yb+.10,.12*sin(b)],q,'#c99a86');m.quad(A,B,m.pt([R*cos(b),yb,R*sin(b)],q,c),m.pt([R*cos(a),yb,R*sin(a)],q,c))}f.push([m.geo(),null]);
  f.push([cone(sorte?[[0,-.08,0],[.03,.35,0],[-.02,.8,0],[0,1.15,0]]:[[0,-.08,0],[.04,.3,0],[.03,.7,0],[0,1.18,0]],sorte?[.17,.105,.09,.10]:[.26,.19,.145,.15],pres?12:7,8),['#e6c9a8','#fff4e2','#f3dcc4']]);
  if(!pres)return fond(f);
  f.push([tour([[.13,.80],[.25,.70],[.29,.62],[.25,.655],[.14,.74]],20),['#e0bfa4','#fff8ec']]); // anneau
  if(sorte)for(let i=0;i<9;i++){const a=i*2.4,y=1.75-.085*i,x=.17+.055*i;f.push([boule(.05+.022*(i%3),8,5),pois,[x*cos(a),y,x*sin(a)],[0,-a,-.9],[1,.35,1]])}
  else for(const[a,d,s]of[[.4,.14,.15],[1.7,.42,.13],[3.0,.40,.10],[4.1,.45,.14],[5.3,.38,.11],[.7,.62,.10],[2.4,.66,.12],[3.7,.68,.09],[4.9,.66,.11],[5.9,.62,.08]]){const y=1.70-.10*d-.62*d*d*d*1.25;f.push([boule(s,9,6),pois,[d*cos(a),y,d*sin(a)],[d*.95*sin(a),0,-d*.95*cos(a)],[1,.36,1]])}
  // un petit au pied, et de la mousse
  f.push([cone([[.34,-.08,.16],[.36,.14,.17],[.35,.32,.17]],[.07,.05,.045],7,4),'#fff0dc'],[tour([[.20,.0],[.21,.03],[.16,.13],[.08,.19],[0,.205]],14),[c0,c1],[.35,.29,.17]]);
  const h=modele();for(let i=0;i<8;i++){const a=i*TAU/8+.2;h.feuille([.2*cos(a),-.06,.2*sin(a)],unit([cos(a)*.8,.8,sin(a)*.8]),unit([cos(a)*.3,1,sin(a)*.3]),.22+.1*r(),.10,'#2f7a4c','#6fc07a',{chute:.15})}f.push([h.geo(),null]);return fond(f)}

// ---- nénuphars -------------------------------------------------------------------------------------
export function feuilleEau(R=.5,tons=['#2f8a55','#4fa85a','#8fd070'],n=22){const m=modele(),a0=.3,ar=5.7,o=m.pt([0,.012,0],[0,1,0],tons[2]),G=[];for(let i=0;i<=n;i++){const a=a0+ar*i/n,c=i%3===0?tons[2]:i%3===1?tons[1]:mele(tons[0],tons[1],.6),q=1+.02*sin(i*2.1);G.push([m.pt([R*.55*cos(a),.004,-R*.55*sin(a)],[0,1,0],mele(c,tons[1],.3)),m.pt([R*.95*q*cos(a),.0,-R*.95*q*sin(a)],[0,1,0],mele(tons[1],tons[0],.35)),m.pt([R*q*cos(a),.045,-R*q*sin(a)],unit([-cos(a)*.5,1,sin(a)*.5]),tons[2])])}
  for(let i=0;i<n;i++){m.tri(o,G[i][0],G[i+1][0]);m.quad(G[i][0],G[i][1],G[i+1][1],G[i+1][0]);m.quad(G[i][1],G[i][2],G[i+1][2],G[i+1][1])}return m.geo()}
export function lotus(c0='#ff9ab8',c1='#fff4f4'){const m=modele();for(const[n,l,le,dec]of[[8,.26,.45,0],[7,.23,.95,.5],[5,.17,1.25,.2]])for(let i=0;i<n;i++)petale(m,[0,.03,0],(i+dec)*TAU/n,{long:l,large:.12,leve:le,creux:.3,c0,c1,n:4,bout:1.8});return fond([[m.geo(),null],[boule(.055,8,6),['#e8a52a','#ffe27a'],[0,.09,0]]])}

// ---- coquillages géants ------------------------------------------------------------------------------
export function peigne(tons=['#d9706c','#f29a8c','#ffd9c4']){const m=modele(),n=11,ou=1.02,G=[];for(let i=0;i<=n*4;i++){const s=i/(n*4),a=(s-.5)*2*ou,cr=.5-.5*cos(i/4*TAU),L=[];for(let j=0;j<=8;j++){const t=j/8,R=1.52*t*(1+.045*cr*t),bo=.34*sin(PI*min(1,t*.9))+.10*cr*t,c=palette(tons,(j%3===2?.42:.12)+.42*cr+.28*t);L.push(m.pt([R*sin(a),.06+R*cos(a)*.98,bo-.12*t],unit([sin(a)*.5+.55*sin(i/4*TAU)*t,cos(a)*.35+.1,1]),c))}G.push(L)}
  for(let i=0;i<n*4;i++)for(let j=0;j<8;j++)m.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]);return fond([[m.geo(),null],[boule(.20,12,8),[tons[0],tons[1]],[0,.08,.05],[0,0,0],[1.7,.75,.8]]])}
export function conque(tons=['#d9786c','#ffb8a0','#fff4e2'],pres=true){const f=[],[a,b]=pres?[9,20]:[5,10];for(let i=0;i<(pres?10:6);i++){const q=pres?.80:.70,k=.58*q**i,y=.30+1.62*(1-q**i);f.push([new T.TorusGeometry(k,k*.54,a,b),i%2?[tons[0],tons[1]]:[tons[1],tons[2]],[.09*i,y,0],[1.57,.10*i,0]])}
  // l'ouverture nacrée, à la lèvre retroussée
  if(pres)f.push([new T.TorusGeometry(.30,.085,8,20),[tons[1],tons[2]],[.14,.42,.80],[-.42,.18,.3],[.64,.95,.8]],[boule(.30,14,10),['#a8485a','#ff9a96'],[.14,.42,.79],[-.42,.18,.3],[.60,.92,.28]]);
  f.push([cyl(.01,pres?.05:.10,.34,7),tons[2],pres?[.86,1.84,0]:[.50,1.86,0],[0,0,-.35]]);return fond(f)}

// ---- îles flottantes et arches ---------------------------------------------------------------------
export function ileVolante(graine=3,pres=true){const f=[],m=modele(),r=alea(graine),n=pres?20:10;
  // la roche en pointe, avec ses pendeloques
  const pic=(g,n,R,h)=>pierre(g,{n,tons:['#5a3844','#8f5650','#b87866','#d9a58a'],dur:.7,forme:([x,y,z])=>{const t=min(1,max(0,(1-y)/2));return[x*R*(1.08-t*.55),-h*t**.85,z*R*(1.08-t*.55)]}});
  f.push([pic(graine,pres?34:14,1.02,2.15),null,[0,-.02,0]],[pic(graine+1,14,.40,1.25),null,[.62,-.15,.30]],[pic(graine+2,14,.36,1.05),null,[-.64,-.12,.26]]);if(pres)f.push([pic(graine+5,12,.24,.8),null,[.10,-.5,.72]]);
  // le tapis d'herbe, qui déborde et retombe en franges
  const o=m.pt([0,.34,0],[0,1,0],'#9ed45a'),A=[],B=[];for(let i=0;i<n;i++){const a=i*TAU/n,q=1.16*(1+.06*sin(i*2.7));A.push(m.pt([q*.62*cos(a),.28,q*.62*sin(a)],[0,1,0],i%2?'#8ac650':'#7cbc48'));B.push([m.pt([q*cos(a),.08,q*sin(a)],unit([cos(a)*.6,1,sin(a)*.6]),'#6ab040'),m.pt([q*.97*cos(a),-.16,q*.97*sin(a)],unit([cos(a),.2,sin(a)]),'#4a8f36')])}
  for(let i=0;i<n;i++){const k=(i+1)%n;m.tri(o,A[k],A[i]);m.quad(A[i],A[k],B[k][0],B[i][0]);m.quad(B[i][0],B[k][0],B[k][1],B[i][1])}
  if(pres){for(let i=0;i<34;i++){const a=i*TAU/34+r()*.1,q=1.16;m.touche([q*cos(a),-.02,q*sin(a)],unit([cos(a)*.35,-1,sin(a)*.35]),unit([cos(a),.35,sin(a)]),.26+.26*r(),.15,'#5fa83e','#3f8a36',0)}
    for(let i=0;i<12;i++){const a=r()*TAU,q=.35+.6*r();m.touche([q*cos(a),.26,q*sin(a)],unit([r()-.5,1.4,r()-.5]),[0,1,0],.26,.08,'#4a9c3a','#c6e67a',.05)}
    for(const[x,z,l]of[[.35,.62,1.5],[-.38,.70,1.2],[.72,.40,1.0]])f.push([cone([[x,-.25,z],[x*1.25,-.25-l*.5,z*1.12],[x*1.05,-.25-l,z]],[.035,.028,.008],5,8),'#7a4a35'])}
  f.push([m.geo(),null]);const br=[[0,1.62,0,.56],[.44,1.40,.08,.42],[-.42,1.44,.05,.40],[.08,2.02,.02,.38]];
  f.push([cone([[0,.15,0],[.08,.6,.02],[-.02,1.2,0]],[.17,.10,.08],pres?7:5,6),['#6b4432','#a8714a']],[pres?feuillage(br,ROSES,{graine:graine+2,par:26,taille:.25,large:.72,pistil:'#ffd95a'}):masse(br,ROSES),null]);return fond(f)}
export function arche(graine=2,tons=['#6e4a5a','#a8706e','#cf9a90','#f2d0c0'],mousse='#5fb99a'){const f=[],r=alea(graine),m=modele(),N=11;
  const pt=t=>{const a=PI*t;return[3.1*cos(a),3.1*1.15*sin(a)]};
  for(let i=0;i<N;i++){const t=i/(N-1),[x,y]=pt(t),pied=abs(t-.5)*2,k=.62+.42*pied**2+.12*r();f.push([pierre(graine*10+i,{n:20,tons,mousse:y>1.6?mousse:null,forme:([a,b,c])=>[a*k*1.05,b*k*1.05,c*k*(1.0+.1*r())]}),null,[x,y,.10*sin(i*2.2)],[0,0,PI*t-PI/2]])}
  // touffes au sommet, lianes qui pendent dessous
  for(let i=0;i<46;i++){const t=.24+.52*r(),[x,y]=pt(t);m.touche([x*1.18,y*1.16+.06,(r()-.5)*1.0],unit([(r()-.5)*1.4,1,(r()-.5)*1.4]),[0,1,0],.42+.25*r(),.17,'#3f9a7c','#a6e0b4',.2)}
  for(const[t,z,l]of[[.36,.35,1.7],[.46,.42,1.15],[.55,.30,2.0],[.64,.40,1.3],[.41,-.1,1.0]]){const[x,y]=pt(t),X=x*.86,Y=y*.86,n=floor(l/.17);f.push([cone([[X,Y+.2,z],[X+.06,Y-l*.5,z+.05],[X,Y-l,z]],[.022,.018,.008],4,8),'#3f8a6a']);for(let i=0;i<n;i++)for(const s of[-1,1])m.touche([X+.06*sin(i*.5),Y-i*l/n,z],unit([s,-.7,.35*sin(i*2)]),unit([0,.4,1]),.20*(1-.35*i/n),.12,'#3f9a7c',i%4===3?'#ffd0dc':'#8fd8a8',.1)}
  f.push([m.geo(),null]);return fond(f)}
// une frange d'herbe qui pend au bord d'une falaise, tournée vers +z
export function frange(tons=['#7cbc48','#5fa83e','#3f8a36']){const m=modele(),r=alea(6);for(let i=0;i<13;i++){const x=(i/12-.5)*2.1;m.touche([x+.1*(r()-.5),.10+.05*r(),.05*r()],unit([(r()-.5)*.35,-1,.42]),unit([0,.45,1]),.42+.55*r(),.24,tons[0],r()<.5?tons[1]:tons[2],0);if(i%2)m.touche([x,.05,-.05],unit([(r()-.5)*.6,1,.45]),unit([0,1,.5]),.30+.18*r(),.10,tons[1],'#b9e070',.1)}return m.geo()}
export const teinter=(g,tons,h=[0,1])=>{const p=g.attributes.position;let a=1e9,b=-1e9;for(let i=0;i<p.count;i++){a=min(a,p.getY(i));b=max(b,p.getY(i))}const C=[];for(let i=0;i<p.count;i++)palette(tons,h[0]+(h[1]-h[0])*(p.getY(i)-a)/(b-a||1)).toArray(C,i*3);g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
