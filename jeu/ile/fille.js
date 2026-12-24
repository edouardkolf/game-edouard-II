// L'héroïne : trois propositions (peintre, exploratrice, navigatrice) sur le même corps.
// Vue de haut et de loin : grosse tête un peu levée, visage dégagé, une forme forte par personnage.
import * as T from './lib/three.module.min.js';
import {mat,fond,boule,cyl,tube,ombre} from './monde.js';
const V={vc:1},S=Math.sin,C=Math.cos;

// ---- formes ------------------------------------------------------------------
// Boudin à rayon variable (mèches, nattes, manches). pl : écrasement
function boudin(pts,rs,pl=1,n=18,k=10){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(n),P=[],I=[],v=new T.Vector3();
  for(let i=0;i<=n;i++){const t=i/n,q=t*(rs.length-1),a=Math.min(rs.length-2,q|0),r=Math.max(.002,rs[a]+(rs[a+1]-rs[a])*(q-a)),o=c.getPoint(t);
    for(let j=0;j<k;j++){const w=j/k*Math.PI*2;v.copy(o).addScaledVector(f.normals[i],C(w)*r*pl).addScaledVector(f.binormals[i],S(w)*r);P.push(v.x,v.y,v.z);if(i<n){const A=i*k+j,B=i*k+(j+1)%k;I.push(A,B,A+k,B,B+k,A+k)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
// Vêtement tourné, avec un ourlet qui ondule
function cloche(prof,ond=0,n=40){
  prof=[...prof].reverse(); // de bas en haut, pour que l'étoffe regarde vers l'extérieur
  const g=new T.LatheGeometry(new T.CatmullRomCurve3(prof.map(([r,y])=>new T.Vector3(r,y,0))).getPoints(18).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),n),p=g.attributes.position,y0=Math.min(...prof.map(q=>q[1])),y1=Math.max(...prof.map(q=>q[1]));
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+ond*S(Math.atan2(z,x)*7)*((y1-p.getY(i))/(y1-y0))**2;p.setX(i,x*k);p.setZ(i,z*k)}
  g.computeVertexNormals();return g}
// Calotte de cheveux : une sphère dont on retire la fenêtre du visage
function calotte(r,front,cote){
  const g=new T.SphereGeometry(r,72,48).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,P=[],N=[];
  for(let i=0;i<p.count;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=p.getX(i+j)/3/r;y+=p.getY(i+j)/3/r;z+=p.getZ(i+j)/3/r}
    const az=Math.abs(Math.atan2(x,z));if((az<cote&&y<front-.10*az*az)||y<-.80)continue;
    for(let j=0;j<3;j++){P.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j));N.push(n.getX(i+j),n.getY(i+j),n.getZ(i+j))}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));return o}

// Visage éclairé comme un aplat : l'ombre ne mange plus les joues
const eclaire=g=>{const n=g.attributes.normal,v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i);v.y+=.62;v.z+=.55;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};

// ---- visage : dessiné à plat, posé sur la tête, redessiné quand l'humeur change --------
function visage(R,yeux,joue,levre){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const g=new T.SphereGeometry(R*1.012,32,24,Math.PI/2-1.15,2.3,.75,1.65),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/(2*R),.5+p.getY(i)/(2*R));
  eclaire(g);let vu='';
  const dessine=(h,gx,gy)=>{const cle=h+Math.round(gx*4)+Math.round(gy*4);if(cle===vu)return;vu=cle;gx=Math.round(gx*4)/4;gy=Math.round(gy*4)/4;x.clearRect(0,0,256,256);x.lineCap='round';
    for(const s of[-1,1]){
      x.fillStyle=joue;x.beginPath();x.ellipse(128+s*74,166,17,11,0,0,7);x.fill();
      const X=128+s*44,Y=134;x.strokeStyle=x.fillStyle=yeux;
      if(h==='joie'||h==='ferme'){x.lineWidth=9;x.beginPath();h==='joie'?x.arc(X,Y+12,19,Math.PI*1.1,Math.PI*1.9):x.arc(X,Y-6,19,Math.PI*.12,Math.PI*.88);x.stroke()}
      else{const a=h==='surprise'?1.12:h==='effort'?.62:1;x.beginPath();x.ellipse(X+gx*7,Y+gy*4,17,27*a,0,0,7);x.fill();
        x.fillStyle='#fff';x.beginPath();x.arc(X+gx*7+6,Y+gy*4-11*a,6.5,0,7);x.fill();x.beginPath();x.arc(X+gx*7-6,Y+gy*4+11*a,3.2,0,7);x.fill();
        x.lineWidth=7;x.beginPath();x.moveTo(X+s*14,Y-20*a);x.lineTo(X+s*27,Y-27*a);x.stroke()}
      x.lineWidth=7;x.beginPath();const b=h==='non'?-6:h==='effort'?9:0,m=h==='surprise'||h==='joie'?-9:0;x.moveTo(X-s*17,Y-42+b+m);x.quadraticCurveTo(X,Y-50+m,X+s*18,Y-42-b*.5+m);x.stroke()}
    x.strokeStyle=levre;x.lineWidth=7;x.beginPath();
    if(h==='joie'){x.fillStyle='#b8373a';x.moveTo(108,176);x.quadraticCurveTo(128,182,148,176);x.quadraticCurveTo(144,206,128,206);x.quadraticCurveTo(112,206,108,176);x.fill();x.lineWidth=4;x.stroke()}
    else if(h==='surprise'){x.ellipse(128,188,7,9,0,0,7);x.stroke()}else if(h==='non'){x.moveTo(114,190);x.quadraticCurveTo(128,180,142,190);x.stroke()}
    else if(h==='effort'){x.moveTo(116,186);x.lineTo(140,186);x.stroke()}else{x.moveTo(112,182);x.quadraticCurveTo(128,196,144,182);x.stroke()}
    t.needsUpdate=true};
  dessine('calme',0,0);return{m:new T.Mesh(g,mat('#fff',{map:t})),dessine}}

// ---- personnages -----------------------------------------------------------------
export const HEROINES={peintre:'La peintre',exploratrice:"L'exploratrice",navigatrice:'La navigatrice'};
export function fille(type='peintre'){
  const g=new T.Group(),corps=new T.Group(),tete=new T.Group(),souple=[];g.add(corps);
  const groupe=(l,p,parent=corps)=>{const o=new T.Mesh(fond(l),mat('#fff',V));o.position.set(...p);parent.add(o);return o};
  const mou=(l,p,parent,k=1)=>{const o=groupe(l,p,parent);souple.push([o,k]);return o};
  const D={
    peintre:{peau:'#f8cda6',chev:'#4a2a3c',haut:'#f0503f',manche:'#f0503f',poignet:'#fff4e2',bas:'#35507e',botte:'#f2b134',joue:'#f39a84'},
    exploratrice:{peau:'#fbd5b0',chev:'#b8622f',haut:'#e8453c',manche:'#fff4e2',poignet:'#fff4e2',bas:'#fbd5b0',botte:'#7a4630',joue:'#f39a84'},
    navigatrice:{peau:'#a9663f',chev:'#33202b',haut:'#fff4e2',manche:'#fff4e2',poignet:'#2f4f86',bas:'#a9663f',botte:'#e8453c',joue:'#c8624a'}}[type];
  const R=.34;
  // jambes et bottes
  const jambe=x=>groupe([[cyl(.068,.06,.30,10),D.bas,[0,-.12,0]],[cyl(.092,.082,.2,14),D.botte,[0,-.31,0]],[cyl(.104,.104,.05,14),type==='navigatrice'?'#b8332f':D.botte,[0,-.21,0]],[boule(.094,14,10),D.botte,[0,-.395,.045],[0,0,0],[.98,.68,1.5]]],[x,.46,0]);
  const jg=jambe(-.115),jd=jambe(.115);
  // buste
  if(type==='peintre'){
    groupe([[cloche([[0,.64],[.10,.635],[.165,.56],[.20,.38],[.29,.12],[.36,-.02],[.355,-.05]],.05),D.haut],
      [cloche([[.07,.68],[.16,.64],[.215,.575],[.20,.56]],.10),'#fff4e2'],                                   // grand col
      [boule(.075,10,8),'#d63f33',[-.17,.15,.245],[-.3,-.6,0],[1,1.05,.35]],[boule(.075,10,8),'#d63f33',[.17,.15,.245],[-.3,.6,0],[1,1.05,.35]],
      ...[[.02,.30,.225,.035,'#2f9fb0'],[.09,.23,.245,.022,'#ffd34d'],[-.05,.10,.30,.028,'#ffd34d'],[.03,.05,.325,.018,'#2f9fb0'],[-.09,.33,.20,.016,'#fff4e2']].map(([x,y,z,r,c])=>[boule(r,8,6),c,[x,y,z],[-.35,0,0],[1.1,1,.4]])],[0,.43,0]);
    // rouleau de papier dans le dos
    groupe([[cyl(.075,.075,.62,14),'#fff4e2',[0,0,0]],[cyl(.079,.079,.06,14),'#2f9fb0',[0,.14,0]],[cyl(.079,.079,.06,14),'#2f9fb0',[0,-.14,0]],[cyl(.045,.045,.625,10),'#cdb896',[0,.002,0]]],[.02,.80,-.27]).rotation.z=-.75;
  }else if(type==='exploratrice'){
    groupe([[cloche([[0,.63],[.09,.625],[.15,.55],[.155,.40],[.25,.20],[.37,.02],[.385,-.03]],.075),D.haut],[cloche([[.375,.035],[.415,-.01],[.42,-.045]],.075),'#fff4e2'],
      [cloche([[.06,.665],[.14,.63],[.185,.575],[.17,.56]],.05),'#fff4e2'],[boule(.03,8,6),'#ffd34d',[0,.55,.165]],
      [boudin([[-.13,.60,-.05],[-.12,.615,.08],[-.03,.45,.185],[.12,.30,.235],[.27,.16,.13]],[.02,.02],1,24,7),'#8a5236'],[boudin([[-.13,.60,-.05],[-.05,.45,-.19],[.12,.28,-.24],[.27,.16,-.10]],[.02,.02],1,20,7),'#8a5236'],[boule(.13,14,10),'#a8643c',[.27,.13,.02],[0,1.4,0],[1,.95,.5]],[boule(.10,12,8),'#8a5236',[.30,.18,.02],[0,1.4,0],[1.1,.55,.5]]],[0,.43,0]);
  }else{
    groupe([...Array.from({length:5},(_,i)=>[cyl(.13+.012*i,.142+.012*i,.052,20),i%2?'#2f4f86':'#fff4e2',[0,.60-.05*i,0]]),[boule(.13,14,8),'#fff4e2',[0,.61,0],[0,0,0],[1,.35,1]],
      [cloche([[.185,.42],[.215,.36],[.23,.22],[.235,.10],[.16,.02],[0,.0]]),'#f2b134'],[cyl(.115,.095,.15,10),'#f2b134',[-.115,.0,0]],[cyl(.115,.095,.15,10),'#f2b134',[.115,.0,0]],
      [new T.BoxGeometry(.21,.19,.05),'#f2b134',[0,.45,.165],[-.12,0,0]],[boudin([[-.09,.50,.17],[-.11,.64,.06],[-.09,.55,-.15],[-.07,.40,-.19]],[.024,.024]),'#f2b134'],[boudin([[.09,.52,.17],[.11,.64,.06],[.09,.55,-.15],[.07,.40,-.19]],[.024,.024]),'#f2b134'],
      [boule(.02,8,6),'#e8453c',[-.075,.51,.195]],[boule(.02,8,6),'#e8453c',[.075,.51,.195]]],[0,.43,0]);
  }
  // bras
  const bras=s=>groupe([[boule(.082,12,8),D.manche,[0,-.01,0]],[boudin([[0,0,0],[s*.075,-.12,.01],[s*.12,-.25,.04]],type==='peintre'?[.075,.088,.098]:type==='exploratrice'?[.085,.10,.06]:[.075,.07,.066]),D.manche],
    [cyl(type==='peintre'?.092:.066,type==='peintre'?.082:.064,.045,12),D.poignet,[s*.127,-.265,.045],[-.1,0,s*.25]],[boudin([[s*.12,-.25,.04],[s*.135,-.31,.055],[s*.14,-.36,.07]],[.045,.043,.045]),D.peau],[boule(.062,12,8),D.peau,[s*.143,-.385,.075]]],[s*.155,1.0,0]);
  const bg=bras(-1),bd=bras(1);

  // tête
  tete.position.set(0,1.06,0);corps.add(tete);
  const crane=new T.Group();crane.position.y=.30;tete.add(crane);
  groupe([[cyl(.06,.07,.14,10),D.peau,[0,.02,-.01]]],[0,0,0],tete);
  groupe([[eclaire(boule(R,28,20)),D.peau,[0,0,0],[0,0,0],[1,.93,.97]],[boule(.055,10,8),D.peau,[-R*.985,-.05,-.01],[0,0,0],[.55,1.1,1]],[boule(.055,10,8),D.peau,[R*.985,-.05,-.01],[0,0,0],[.55,1.1,1]],[eclaire(boule(.024,8,6)),D.peau,[0,-.075,R*.97]]],[0,0,0],crane);
  const face=visage(R,type==='navigatrice'?'#1e0f17':'#2e1a2a',D.joue,type==='navigatrice'?'#5e2524':'#a8443c');face.m.scale.set(1,.93,.97);crane.add(face.m);
  const K=D.chev;
  // frange en mèches, du milieu vers les tempes
  const frange=(l)=>l.map(([x,b,w,dx])=>[boudin([[x*.45,R*1.02,.06],[x*.85,R*.86,R*.66],[x+dx,b,R*1.05*Math.sqrt(Math.max(.05,1-(x*x+b*b)/(R*R*1.12)))]],[w*.5,w,w*.9,.004],.45),K]);
  if(type==='peintre'){
    groupe([[calotte(R*1.075,.42,1.18),K,[0,.005,-.012]],...frange([[-.21,.085,.075,-.03],[-.11,.115,.075,-.015],[0,.10,.075,.02],[.11,.12,.075,.03],[.21,.08,.075,.035]]),
      [boudin([[-.28,.14,.13],[-.335,-.02,.12],[-.31,-.19,.10]],[.055,.07,.005],.6),K],[boudin([[.28,.14,.13],[.335,-.02,.12],[.32,-.17,.10]],[.055,.07,.005],.6),K]],[0,0,0],crane);
    // chignon en bataille, un pinceau planté dedans
    mou([[boule(.175,18,12),K,[0,.13,0],[0,0,0],[1.08,.92,1]],[new T.TorusGeometry(.095,.03,8,20),'#2f9fb0',[0,-.005,0],[1.57,0,0]],
      [boudin([[-.08,.18,.08],[-.2,.22,.06],[-.26,.15,.05]],[.05,.04,.004]),K],[boudin([[.05,.24,0],[.12,.33,-.02],[.21,.32,-.03]],[.05,.035,.004]),K],[boudin([[.0,.2,-.1],[-.05,.32,-.1],[-.13,.35,-.08]],[.05,.03,.004]),K],
      [cyl(.017,.024,.62,8),'#e0a458',[.03,.17,.06],[.12,0,1.02]],[cyl(.03,.027,.075,10),'#dfe6ea',[-.262,.33,.095],[.12,0,1.02]],[boule(.05,12,8),'#ffd34d',[-.335,.373,.10],[.12,0,1.02],[.72,1.5,.72]]],[0,.31,-.06],crane,.6);
  }else if(type==='exploratrice'){
    groupe([[calotte(R*1.07,.46,1.12),K,[0,.005,-.012]],...frange([[-.23,.05,.08,-.05],[-.14,.13,.08,-.05],[-.045,.19,.07,-.03],[.045,.19,.07,.03],[.14,.13,.08,.05],[.23,.05,.08,.05]])],[0,0,0],crane);
    for(const s of[-1,1])mou([...Array.from({length:5},(_,i)=>[boule(.078-.006*i,12,8),i%2?'#c9733a':K,[s*(.02*(i%2)+.012*i),-.085*i,.012*i],[0,0,0],[1,.8,1]]),[new T.TorusGeometry(.042,.02,6,14),'#2f8f8a',[s*.05,-.40,.055],[1.57,0,0]],[boudin([[s*.05,-.40,.055],[s*.06,-.47,.06],[s*.075,-.54,.05]],[.035,.055,.004]),K]],[s*.32,-.12,.05],crane,1);
    // chapeau de paille basculé en auréole : il encadre le visage au lieu de le cacher
    const ch=groupe([[cyl(.52,.55,.035,40),'#ffd672',[0,0,0]],[cyl(.24,.31,.16,24),'#ffd672',[0,.08,0]],[boule(.24,20,10),'#ffd672',[0,.16,0],[0,0,0],[1,.42,1]],[cyl(.305,.318,.07,24),'#2f8f8a',[0,.05,0]]],[0,.17,-.19],crane);ch.rotation.x=-.92;
  }else{
    const bo=[];for(let i=0;i<46;i++){const a=i*2.4,y=.42-1.15*i/46,q=Math.sqrt(Math.max(0,1-y*y)),x=S(a)*q,z=C(a)*q;if(z>.42&&y<.40&&Math.abs(x)<.80)continue;bo.push([boule(.115+.02*S(i*3),10,8),i%3?K:'#472d3a',[x*R*1.10,y*R*1.05,z*R*1.05-.03]])}
    groupe([[calotte(R*1.06,.44,1.2),K,[0,0,-.012]],...bo,...[-.2,-.1,0,.1,.2].map((x,i)=>[boule(.068,10,8),i%2?'#472d3a':K,[x,.20-Math.abs(x)*.35,R*.93-Math.abs(x)*.4]])],[0,0,0],crane);
    mou([[cloche([[0,.27],[.12,.255],[.24,.17],[.315,.03],[.325,-.02]]),'#2f8f8a'],[new T.TorusGeometry(.315,.05,10,32),'#54b3a6',[0,-.02,0],[1.57,0,0]],[boule(.085,14,10),'#f2b134',[0,.33,0]]],[0,.215,-.05],crane,.12).rotation.x=-.22;
  }
  const main=new T.Group();main.position.set(.143,-.40,.09);bd.add(main);
  ombre(g);tete.traverse(o=>o.receiveShadow=false); // les cheveux n'assombrissent pas le visage
  g.scale.setScalar(1.22);

  let ph=0,cl=2,non=0,t=0,vx=0,px=0,capA=null,ty=0;const rx0=souple.map(([o])=>o.rotation.x);
  return{g,main,face,
    non(){non=1},
    // e : marche (0-1), monte, geste (0-1), joie (0-1), regard (angle vers l'objet qui compte)
    anime(dt,e){
      t+=dt;ph+=dt*9.5*(e.monte?.8:1);const s=S(ph),m=e.marche||0,r=S(t*2.1),ge=e.geste||0,jo=e.joie||0,mo=e.monte?1:0;
      jg.rotation.x=s*.8*m;jd.rotation.x=-s*.8*m;
      bg.rotation.set(-s*.85*m-mo*(2.3+s*.5)-jo*2.6,0,-.10-.10*m-jo*.45-r*.02);bd.rotation.set(s*.85*m-mo*(2.3-s*.5)-ge*1.45-jo*2.6,0,.10+.10*m+jo*.45+r*.02);
      const b=Math.abs(C(ph))*m,sa=Math.abs(S(t*7))*jo;corps.position.y=b*.10+sa*.24;corps.scale.set(1-b*.045,1+b*.06+sa*.04+r*.008*(1-m),1-b*.045);
      corps.rotation.set(.12*m+ge*.34,0,s*.05*m);
      non=Math.max(0,non-dt*.8);const reg=m||mo||ge?0:(e.regard||0);ty+=(reg-ty)*(1-Math.exp(-dt*5));
      tete.rotation.set(-.16-mo*.3-jo*.12-ge*.12+b*.04,ty+S(non*20)*.45*Math.min(1,non*3),r*.025-s*.04*m);
      // cheveux et bonnet suivent avec un temps de retard
      const cap=g.rotation.y,w=capA===null?0:S(cap-capA)/Math.max(dt,.001);capA=cap;const but=b*.5+sa*.6-.22*m;vx+=((but-px)*160-vx*13)*dt;px+=vx*dt;
      souple.forEach(([o,k],i)=>{o.rotation.x=rx0[i]+px*.55*k;o.rotation.z=(-Math.max(-6,Math.min(6,w))*.035+s*.07*m)*k});
      cl-=dt;if(cl<0)cl=1.8+Math.random()*3;
      face.dessine(jo>.2?'joie':non>.05?'non':ge>.35||mo?'effort':cl<.13?'ferme':'calme',Math.max(-1,Math.min(1,(reg-ty)*2+ty*.8)),0);
    }};
}
// Les objets, en petit modèle 3D (dans le décor et dans la main)
export function objet(id){
  const l={
    baton:[[tube([[-.75,0,0],[-.2,.05,.04],[.35,0,-.03],[.8,.07,0]],.06,14,7),'#8a5a3c'],[tube([[.2,.02,0],[.38,.18,.1]],.035,5,6),'#8a5a3c']],
    corde:[[new T.TorusGeometry(.24,.05,7,22),'#fff0cf',[0,0,0],[1.57,0,0]],[new T.TorusGeometry(.22,.05,7,22),'#e9cf9c',[.02,.08,.01],[1.5,.1,0]],[new T.TorusGeometry(.24,.05,7,22),'#fff0cf',[-.01,.16,0],[1.62,0,0]]],
    canne:[[tube([[0,-.2,0],[.02,.7,.1],[0,1.5,.4]],.045,12,7),'#8a5a3c'],[tube([[0,1.5,.4],[0,.9,.75],[0,.35,.8]],.018,8,5),'#fff0cf']],
    seau:[[cyl(.25,.19,.36,18),'#3f7fb5',[0,.18,0]],[cyl(.262,.262,.05,18),'#fff4e2',[0,.35,0]],[cyl(.215,.215,.02,18),'#23405c',[0,.372,0]],[new T.TorusGeometry(.24,.018,6,18,Math.PI),'#fff4e2',[0,.36,0],[.4,0,0]]]};
  l.seauplein=[...l.seau.filter((_,i)=>i!==2),[cyl(.22,.22,.02,18),'#7fe3ea',[0,.375,0]]];
  return ombre(new T.Mesh(fond(l[id]),mat('#fff',V)));
}
