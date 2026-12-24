// L'héroïne et ses mimiques. Trois versions de la peintre sur le même squelette.
// Vue de haut et de loin : grosse tête un peu levée, visage dégagé, une forme forte par version.
import * as T from './lib/three.module.min.js';
import {FORMES} from './objets.js';
import {mat,fond,boule,cyl,tube,ombre,lisse} from './monde.js';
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

// Chevelure à bord net : lim(a) donne l'angle où elle s'arrête depuis le sommet, a = 0 devant ; ra creuse les mèches
function chevelure(r,lim,ra){
  const n=120,m=22,P=[],I=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI,l=lim(a);for(let j=0;j<=m;j++){const t=j/m*l,q=r*ra(a,j/m)*(j===m?.93:1);P.push(q*S(t)*S(a),q*C(t),q*S(t)*C(a));if(i<n&&j<m){const b=i*(m+1)+j;I.push(b,b+1,b+m+1,b+1,b+m+2,b+m+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
// Étoffe peinte : une image à plat enroulée sur le vêtement, le devant au milieu
function etoffe(prof,ond,dessin){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const g=cloche(prof,ond,56).rotateY(Math.PI);const refaire=l=>{x.setTransform(1,0,0,1,0,0);dessin(x,l);t.needsUpdate=true};refaire([]);return{m:new T.Mesh(g,mat('#fff',{map:t})),refaire}}
// Tache de peinture : un cœur, des éclaboussures, parfois une coulure
function tache(x,X,Y,R,c,coule=0){x.fillStyle=x.strokeStyle=c;x.beginPath();for(let i=0;i<=22;i++){const a=i/22*Math.PI*2,q=R*(1+.24*S(a*3+X)+.14*S(a*5+Y));x.lineTo(X+C(a)*q,Y+S(a)*q*1.15)}x.fill();for(let i=0;i<5;i++){const a=i*1.9+X,q=R*(1.5+.35*S(i*7+Y));x.beginPath();x.arc(X+C(a)*q,Y+S(a)*q,R*(.13+.05*(i%3)),0,7);x.fill()}
  if(coule){x.lineCap='round';x.lineWidth=R*.42;x.beginPath();x.moveTo(X+R*.3,Y);x.lineTo(X+R*.3,Y+coule);x.stroke();x.beginPath();x.arc(X+R*.3,Y+coule,R*.29,0,7);x.fill()}}

// Visage éclairé comme un aplat : l'ombre ne mange plus les joues
const eclaire=g=>{const n=g.attributes.normal,v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i);v.y+=.62;v.z+=.55;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};

// ---- visage : dessiné à plat, posé sur la tête, redessiné quand l'humeur change --------
function visage(R,yeux,joue,levre,o={}){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const g=new T.SphereGeometry(R*1.012,32,24,Math.PI/2-1.15,2.3,.75,1.65),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/(2*R),.5+p.getY(i)/(2*R));
  eclaire(g);let vu='';
  const dessine=(h,gx,gy)=>{const cle=h+Math.round(gx*4)+Math.round(gy*4);if(cle===vu)return;vu=cle;gx=Math.round(gx*4)/4;gy=Math.round(gy*4)/4;x.clearRect(0,0,256,256);x.lineCap='round';
    for(const s of[-1,1]){
      x.fillStyle=joue;x.beginPath();x.ellipse(128+s*74,166,17,11,0,0,7);x.fill();
      const X=128+s*44,Y=134;x.strokeStyle=x.fillStyle=yeux;
      if(h==='beurk'){x.lineWidth=9;x.lineJoin='round';x.beginPath();x.moveTo(X+s*15,Y-13);x.lineTo(X-s*12,Y);x.lineTo(X+s*15,Y+13);x.stroke()}
      else if(h==='joie'||h==='ferme'){x.lineWidth=9;x.beginPath();h==='joie'?x.arc(X,Y+12,19,Math.PI*1.1,Math.PI*1.9):x.arc(X,Y-6,19,Math.PI*.12,Math.PI*.88);x.stroke()}
      else{const a=h==='surprise'?1.12:h==='effort'?.62:1;x.beginPath();x.ellipse(X+gx*7,Y+gy*4,17,27*a,0,0,7);x.fill();
        x.fillStyle='#fff';x.beginPath();x.arc(X+gx*7+6,Y+gy*4-11*a,6.5,0,7);x.fill();x.beginPath();x.arc(X+gx*7-6,Y+gy*4+11*a,3.2,0,7);x.fill();
        if(!o.sansCils){x.lineWidth=7;x.beginPath();x.moveTo(X+s*14,Y-20*a);x.lineTo(X+s*27,Y-27*a);x.stroke()}}
      x.lineWidth=o.sourcil||7;x.beginPath();const b=h==='non'?-6:h==='effort'?9:h==='doute'?s*5:0,m=h==='surprise'||h==='joie'?-9:h==='doute'?(s<0?-13:3):0;x.moveTo(X-s*17,Y-42+b+m);x.quadraticCurveTo(X,Y-50+m,X+s*18,Y-42-b*.5+m);x.stroke()}
    if(o.taches){x.fillStyle=o.taches;for(const[a,b]of[[-88,152],[-74,146],[-62,155],[88,152],[74,146],[62,155]]){x.beginPath();x.arc(128+a,b,3.4,0,7);x.fill()}}
    if(o.trace){x.strokeStyle=o.trace;x.lineWidth=10;x.beginPath();x.moveTo(186,150);x.lineTo(212,158);x.moveTo(184,168);x.lineTo(204,175);x.stroke()}
    x.strokeStyle=levre;x.lineWidth=7;x.beginPath();
    if(h==='joie'){x.fillStyle='#b8373a';x.moveTo(108,176);x.quadraticCurveTo(128,182,148,176);x.quadraticCurveTo(144,206,128,206);x.quadraticCurveTo(112,206,108,176);x.fill();x.lineWidth=4;x.stroke()}
    else if(h==='surprise'){x.ellipse(128,188,7,9,0,0,7);x.stroke()}else if(h==='non'){x.moveTo(114,190);x.quadraticCurveTo(128,180,142,190);x.stroke()}
    else if(h==='effort'){x.moveTo(116,186);x.lineTo(140,186);x.stroke()}else if(h==='beurk'){x.moveTo(108,183);x.quadraticCurveTo(119,174,130,181);x.quadraticCurveTo(140,187,149,178);x.stroke();x.fillStyle='#f08a97';x.lineWidth=4;x.beginPath();x.moveTo(121,181);x.quadraticCurveTo(119,207,131,207);x.quadraticCurveTo(143,207,140,184);x.fill();x.stroke()}else if(h==='doute'){x.moveTo(112,191);x.quadraticCurveTo(121,181,130,187);x.quadraticCurveTo(138,192,146,182);x.stroke()}else{x.moveTo(112,182);x.quadraticCurveTo(128,196,144,182);x.stroke()}
    t.needsUpdate=true};
  dessine('calme',0,0);return{m:new T.Mesh(g,mat('#fff',{map:t})),dessine}}

// ---- la foulée ------------------------------------------------------------------
// Trajet de la cheville sur un cycle : [moment, avant, hauteur au-dessus du sol, inclinaison du pied (+ : talon levé)].
// Pose du talon, appui, poussée, talon qui remonte, passage, jambe qui s'étend. c : part du cycle où le pied touche le sol.
const HANCHE=.46,CUISSE=.205,TIBIA=.17,CHEVILLE=HANCHE-CUISSE-TIBIA;
const CLES=c=>[[0,.20,.012,-.24],[c*.42,.015,0,0],[c,-.235,.055,.62],[c+.15,-.31,.185,1.15],[c+.38,-.03,.20,.66],[c+.60,.225,.105,.0]];
function foulee(u,c){const K=CLES(c),n=K.length;u-=Math.floor(u);let i=n-1;while(K[i][0]>u)i--;
  const p=k=>{const q=((k%n)+n)%n,o=Math.floor(k/n);return[K[q][0]+o,...K[q].slice(1)]},a=p(i-1),b=p(i),d=p(i+1),e=p(i+2),h=d[0]-b[0],t=(u-b[0])/h,t2=t*t,t3=t2*t;
  return[1,2,3].map(k=>{const m0=(d[k]-a[k])/(d[0]-a[0])*h,m1=(e[k]-b[k])/(e[0]-b[0])*h;return(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(3*t2-2*t3)*d[k]+(t3-t2)*m1})}

// ---- personnages -----------------------------------------------------------------
export const HEROINES={peintre:'La peintre',atelier:"La peintre d'atelier",voyage:'La peintre au grand pinceau'};
export function fille(type='voyage'){
  let peint=null,pointe=null;const g=new T.Group(),corps=new T.Group(),tete=new T.Group(),souple=[];g.add(corps);
  const groupe=(l,p,parent=corps)=>{const o=new T.Mesh(fond(l),mat('#fff',V));o.position.set(...p);parent.add(o);return o};
  const mou=(l,p,parent,k=1)=>{const o=groupe(l,p,parent);souple.push([o,k]);return o};
  const D={
    peintre:{peau:'#f8cda6',chev:'#4a2a3c',haut:'#f0503f',manche:'#f0503f',poignet:'#fff4e2',bas:'#35507e',botte:'#f2b134',joue:'#f39a84'},
    atelier:{peau:'#f6c79e',chev:'#4a2a3c',haut:'#fff3dc',manche:'#fff3dc',poignet:'#ffffff',bas:'#f6c79e',botte:'#e8453c',joue:'#f08f78'},
    voyage:{peau:'#f8cda6',chev:'#4a2a3c',haut:'#e8453c',manche:'#e8453c',poignet:'#b8322f',bas:'#35507e',botte:'#f2b134',joue:'#f39a84'}}[type];
  const R=.34;
  // jambes articulées : hanche, genou, cheville. La botte est d'une pièce avec le tibia, son pied pivote.
  const jambe=x=>{const cu=new T.Group(),ti=new T.Group(),pi=new T.Group();cu.position.set(x,HANCHE,0);ti.position.y=-CUISSE;pi.position.y=-TIBIA;cu.add(ti);ti.add(pi);corps.add(cu);const semelle=type==='peintre'?D.botte:'#6b3f33';
    groupe([[cyl(.072,.066,CUISSE,12),D.bas,[0,-CUISSE/2,0]],[boule(.068,12,8),D.bas,[0,-CUISSE,0]]],[0,0,0],cu);
    groupe([[cyl(.066,.066,.06,12),D.bas,[0,-.01,0]],[cyl(.094,.080,.17,16),D.botte,[0,-.085,0]],[cyl(.105,.105,.045,16),{atelier:'#b8322f',voyage:'#d18f1f'}[type]||D.botte,[0,-.008,0]],[boule(.080,14,8),D.botte,[0,-TIBIA,0]]],[0,0,0],ti);
    groupe([[boule(.094,16,10),D.botte,[0,-.022,.045],[0,0,0],[.98,.66,1.5]],[cyl(.10,.104,.03,16),semelle,[0,-.070,.005]],[boule(.105,16,6),semelle,[0,-.075,.05],[0,0,0],[.98,.20,1.5]]],[0,0,0],pi);
    return{cu,ti,pi}};
  const jg=jambe(-.115),jd=jambe(.115);
  const bottes=new T.Group();for(const[J,x]of[[jg,-.14],[jd,.14]]){const c=J.cu.clone();c.position.set(x,0,0);bottes.add(c)} // ses jambes vues par elle-même, à l'arrivée
  // buste
  if(type==='peintre'){
    groupe([[cloche([[0,.64],[.10,.635],[.165,.56],[.20,.38],[.29,.12],[.36,-.02],[.355,-.05]],.05),D.haut],
      [cloche([[.07,.68],[.16,.64],[.215,.575],[.20,.56]],.10),'#fff4e2'],                                   // grand col
      [boule(.075,10,8),'#d63f33',[-.17,.15,.245],[-.3,-.6,0],[1,1.05,.35]],[boule(.075,10,8),'#d63f33',[.17,.15,.245],[-.3,.6,0],[1,1.05,.35]],
      ...[[.02,.30,.225,.035,'#2f9fb0'],[.09,.23,.245,.022,'#ffd34d'],[-.05,.10,.30,.028,'#ffd34d'],[.03,.05,.325,.018,'#2f9fb0'],[-.09,.33,.20,.016,'#fff4e2']].map(([x,y,z,r,c])=>[boule(r,8,6),c,[x,y,z],[-.35,0,0],[1.1,1,.4]])],[0,.43,0]);
    // rouleau de papier dans le dos
    groupe([[cyl(.075,.075,.62,14),'#fff4e2',[0,0,0]],[cyl(.079,.079,.06,14),'#2f9fb0',[0,.14,0]],[cyl(.079,.079,.06,14),'#2f9fb0',[0,-.14,0]],[cyl(.045,.045,.625,10),'#cdb896',[0,.002,0]]],[.02,.80,-.27]).rotation.z=-.75;
  }else if(type==='atelier'){
    // chemise d'adulte trop grande : une toile blanche que l'aventure vient tacher
    peint=etoffe([[0,.655],[.10,.65],[.175,.58],[.215,.42],[.265,.24],[.325,.10],[.335,.05],[.325,.04]],.045,(x,l)=>{
      x.fillStyle=D.haut;x.fillRect(0,0,1024,512);x.lineCap='round';x.strokeStyle='#c9a987';x.lineWidth=7;x.beginPath();x.moveTo(512,512);x.lineTo(512,60);x.stroke();
      x.fillStyle='#e8453c';for(const y of[150,255,360]){x.beginPath();x.arc(535,y,11,0,7);x.fill()}
      x.lineWidth=6;x.strokeRect(588,245,92,100);x.beginPath();x.moveTo(588,268);x.lineTo(680,268);x.stroke();x.fillStyle='#e0a458';x.save();x.translate(622,262);x.rotate(-.15);x.fillRect(0,-52,11,50);x.fillRect(24,-40,11,38);x.restore();
      tache(x,425,215,20,'#f2b134');tache(x,398,300,13,'#2f9fb0');tache(x,455,345,11,'#e8453c');tache(x,150,260,26,'#2f9fb0');
      if(l[0])tache(x,430,150,40,l[0],105),tache(x,880,220,46,l[0],60);if(l[1])tache(x,640,130,34,l[1],70);
      x.fillStyle='#ecd6b4';x.fillRect(0,498,1024,14)});peint.m.position.y=.43;corps.add(peint.m);
    groupe([[cyl(.235,.225,.14,20),'#35507e',[0,.05,0]],[cyl(.118,.11,.16,14),'#35507e',[-.113,-.03,0]],[cyl(.118,.11,.16,14),'#35507e',[.113,-.03,0]]],[0,.45,0]);
    // foulard rouge, noué devant
    groupe([[boudin([[0,.64,.17],[-.16,.655,.09],[-.17,.67,-.08],[0,.68,-.15],[.17,.67,-.08],[.16,.655,.09],[0,.64,.17]],[.05,.055,.05],1,28,9),'#e8453c'],[boule(.052,10,8),'#d63a33',[.03,.60,.20],[0,0,0],[1,.9,.7]]],[0,.43,0]);
    mou([[boudin([[0,0,0],[-.05,-.09,.03],[-.09,-.19,.03]],[.03,.062,.008],.4),'#e8453c'],[boudin([[0,0,0],[.05,-.07,.03],[.10,-.13,.02]],[.03,.055,.008],.4),'#d63a33']],[.03,1.02,.205],corps,.5);
  }else{
    // manteau de voyage : ourlet foncé, couture, éclaboussures en bas
    peint=etoffe([[0,.65],[.10,.645],[.165,.57],[.195,.40],[.265,.17],[.345,.015],[.345,-.035],[.33,-.04]],.05,(x,l)=>{
      x.fillStyle=D.haut;x.fillRect(0,0,1024,512);x.fillStyle='#b8322f';x.fillRect(0,440,1024,72);x.fillStyle='#f2b134';x.fillRect(0,430,1024,9);x.lineCap='round';x.strokeStyle='#a82a2a';x.lineWidth=8;x.beginPath();x.moveTo(512,60);x.lineTo(512,430);x.stroke();
      x.fillStyle='#fff3dc';for(const y of[165,245,325]){x.beginPath();x.roundRect(486,y-8,52,16,8);x.fill()}
      x.lineWidth=7;for(const X of[378,586]){x.beginPath();x.moveTo(X,300);x.quadraticCurveTo(X+30,316,X+62,300);x.moveTo(X,300);x.lineTo(X+3,372);x.quadraticCurveTo(X+31,390,X+59,372);x.lineTo(X+62,300);x.stroke()}
      if(l[0])tache(x,440,400,30,l[0]),tache(x,690,410,24,l[0]),tache(x,60,390,36,l[0]);if(l[1])tache(x,575,215,24,l[1],50),tache(x,860,395,30,l[1])});peint.m.position.y=.43;corps.add(peint.m);
    // écharpe sarcelle, deux pans qui volent
    groupe([[boudin([[0,.625,.18],[-.17,.64,.09],[-.18,.66,-.08],[0,.675,-.16],[.18,.66,-.08],[.17,.64,.09],[0,.625,.18]],[.062,.068,.062],1,28,9),'#2f9fb0'],[boudin([[-.12,.665,.13],[.02,.60,.20],[.15,.64,.12]],[.02,.045,.02]),'#3fb5c2']],[0,.43,0]);
    mou([[boudin([[0,0,0],[-.05,-.16,-.06],[-.09,-.36,-.07],[-.10,-.48,-.03]],[.045,.07,.078,.07],.32),'#2f9fb0'],[boudin([[0,0,0],[.05,-.14,-.07],[.08,-.31,-.10]],[.045,.066,.07],.32),'#3fb5c2']],[-.13,1.07,-.16],corps,1);
    // le grand pinceau, porté en bandoulière
    const gp=groupe([[cyl(.026,.036,1.12,10),'#e0a458',[0,-.12,0]],[boule(.036,10,8),'#e8453c',[0,-.68,0]],[cyl(.062,.040,.17,14),'#c9d3da',[0,.52,0]],[cyl(.066,.066,.022,14),'#8fa0ac',[0,.56,0]]],[.20,.97,-.31]);gp.rotation.z=-.52;
    pointe=new T.Mesh(boudin([[0,.58,0],[0,.69,0],[.005,.80,0],[.03,.90,0]],[.062,.088,.062,.004],1,14,14),mat('#fff1dc'));gp.add(pointe);
    groupe([[boudin([[-.15,.60,-.1],[-.13,.62,.06],[-.02,.46,.20],[.13,.28,.27],[.27,.13,.08],[.20,.12,-.22]],[.02,.02],1,28,7),'#7a4a33']],[0,.43,0]);
  }
  // bras articulés : épaule, coude, main. `rotation` dit où pend le bras, `but` où va la main ; chaque tronçon s'étire au besoin.
  const bras=s=>{const at=type==='atelier',vo=type==='voyage',[e,c]=at?[.085,.100]:vo?[.080,.084]:[.075,.086];
    const haut=groupe([[boudin([[0,0,0],[0,-BRAS/2,0],[0,-BRAS,0]],[e,(e+c)/2,c]),D.manche]],[0,0,0]),epaule=groupe([[boule(e+.002,12,8),D.manche,[0,-.01,0]]],[0,0,0]),coude=groupe([[boule(c+.001,12,8),D.manche,[0,0,0]]],[0,0,0]),
      avant=groupe([[boudin([[0,0,0],[0,-.06,0],[0,-.125,0]],[c-.002,at?.098:c+.001,at?.112:.097]),D.manche],[cyl(at?.118:vo?.105:.092,at?.106:vo?.101:.082,at?.07:.05,14),D.poignet,[0,-.135,0]],[boudin([[0,-.10,0],[0,-.17,0],[0,-AVANT,0]],[.045,.043,.045]),D.peau]],[0,0,0]),
      paume=groupe([[boule(.062,12,8),D.peau,[0,0,0],[0,0,0],type==='peintre'?1:[.85,1.12,1]],...(type==='peintre'?[]:[[boudin([[-s*.023,.025,.025],[-s*.048,0,.06],[-s*.043,-.035,.065]],[.028,.026,.016]),D.peau]])],[0,0,0]);
    return{s,epaule,haut,coude,avant,paume,rotation:new T.Euler(),but:new T.Vector3()}};
  const BRAS=.18,AVANT=.245,bg=bras(-1),bd=bras(1);

  // tête
  tete.position.set(0,1.06,0);corps.add(tete);
  const crane=new T.Group();crane.position.y=.30;tete.add(crane);
  groupe([[cyl(.06,.07,.14,10),D.peau,[0,.02,-.01]]],[0,0,0],tete);
  groupe([[eclaire(boule(R,28,20)),D.peau,[0,0,0],[0,0,0],[1,.93,.97]],...(type==='peintre'?[-1,1].map(s=>[boule(.055,10,8),D.peau,[s*R*.985,-.05,-.01],[0,0,0],[.55,1.1,1]]):[]),[eclaire(boule(.024,8,6)),D.peau,[0,-.075,R*.97]]],[0,0,0],crane);
  const face=visage(R,'#2e1a2a',D.joue,'#a8443c',{peintre:{},atelier:{sansCils:1,taches:'#d98a62',sourcil:9},voyage:{trace:'#2f9fb0',sourcil:10}}[type]);face.m.scale.set(1,.93,.97);crane.add(face.m);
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
  }else{
    const at=type==='atelier',m=(a,b,x)=>lisse(a,b,x),pli=(a,k)=>Math.abs(S(a*k));
    // frange : raie de côté (atelier) ou grande mèche balayée (voyage) ; côtés et nuque descendent en pointes
    const lim=a=>{const c=Math.abs(a),fr=at?1.14-.30*Math.exp(-(((a+.28)/.20)**2))+.10*pli(a+.28,5):1.02+.26*m(-.9,.8,a)+.09*pli(a,4.5),ba=1.98+.10*pli(a,4)+.16*m(2.2,3.1,c);return fr+(ba-fr)*m(1.00,1.22,c)};
    const ra=(a,t)=>1.09+.035*pli(a,4.5)*m(.12,.5,t)+.035*m(.6,1,t)-.02*m(.85,1,t);
    groupe([[chevelure(R,lim,ra),K,[0,.0,-.012]],
      ...(at?[[[-.30,.10,.14],[-.365,-.06,.13],[-.355,-.24,.07],1],[[.30,.10,.14],[.37,-.08,.12],[.33,-.27,.10],1.05]]:[[[-.29,.12,.14],[-.36,-.05,.15],[-.40,-.22,.10],.95],[[.27,.14,.17],[.36,-.03,.17],[.33,-.24,.16],1.25]]).map(([a,b,c,k])=>[boudin([a,b,c],[.045*k,.072*k,.004],.6),'#573349']),
      ...[-.6,0,.6].map(q=>[boudin([[S(q)*.30,-.06,-C(q)*.31],[S(q)*.35,-.24,-C(q)*.35],[S(q)*.42,-.36,-C(q)*.36]],[.07,.075,.004],.6),K])],[0,0,0],crane);
    const meche=(p,w)=>[boudin(p,[w,w*.85,.004]),K];
    if(at){
      // chignon lâche, enroulé, qui penche ; le pinceau le tient
      mou([[boule(.155,18,12),K,[0,.12,0],[0,0,0],[1.12,.85,1.05]],[boudin([[.15,.05,.09],[-.02,.05,.17],[-.17,.09,.06],[-.13,.17,-.1],[.06,.21,-.1],[.14,.2,.03],[.02,.24,.07]],[.05,.068,.066,.055,.03],1,34,10),'#573349'],[boudin([[.13,0,0],[0,-.01,.14],[-.13,0,0],[0,.01,-.14],[.13,0,0]],[.03,.03],1,24,8),'#e8453c'],
        meche([[.08,.2,0],[.19,.27,0],[.27,.22,.02]],.045),meche([[-.1,.2,-.02],[-.16,.31,-.03],[-.25,.33,0]],.04),meche([[0,.22,-.08],[.05,.34,-.1],[.02,.42,-.08]],.036),
        [cyl(.016,.023,.66,8),'#e0a458',[.03,.13,.11],[.1,0,1.12]],[cyl(.03,.026,.08,10),'#c9d3da',[-.29,.284,.11],[.1,0,1.12]]],[.04,.315,-.05],crane,.6);
      pointe=new T.Mesh(boudin([[0,0,0],[0,.06,0],[0,.12,0],[.012,.175,0]],[.03,.044,.030,.003],1,12,12),mat('#fff1dc'));pointe.position.set(-.322,.300,.11);pointe.rotation.set(.1,0,1.12);souple[souple.length-1][0].add(pointe);
    }else{
      // petit chignon de côté, serré par un ruban
      mou([[boule(.135,18,12),K,[0,.10,0],[0,0,0],[1.05,.95,1]],[boudin([[.12,.04,.06],[-.03,.06,.14],[-.13,.12,.02],[-.03,.19,-.06],[.06,.18,.02]],[.04,.058,.052,.03],1,28,10),'#573349'],[boudin([[.10,0,0],[0,-.005,.11],[-.10,0,0],[0,.005,-.11],[.10,0,0]],[.032,.032],1,24,8),'#f2b134'],
        meche([[-.04,.18,0],[-.12,.29,-.01],[-.21,.28,0]],.04),meche([[.05,.18,-.02],[.09,.30,-.04],[.18,.34,-.03]],.04)],[-.13,.295,-.06],crane,.6).rotation.z=.36;
    }
  }
  const main=new T.Group();corps.add(main);
  ombre(g);tete.traverse(o=>o.receiveShadow=false); // les cheveux n'assombrissent pas le visage
  g.scale.setScalar(1.22);
  // Cachée par le décor, elle reste devinée : une ombre transparente (hachurée tant que rien n'est peint).
  // Le décor est dessiné d'abord, puis l'ombre là où il passe devant, puis l'héroïne.
  const om=new T.MeshBasicMaterial({color:'#2b1c4a',depthFunc:T.GreaterDepth,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ConstantAlphaFactor,blendDst:T.OneMinusConstantAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendAlpha:.62,
    stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp});
  const corpsEntier=[];g.traverse(o=>{if(o.isMesh)corpsEntier.push(o)});
  for(const o of corpsEntier){o.renderOrder=2;if(o===face.m)continue;const q=new T.Mesh(o.geometry,om);q.renderOrder=1;o.add(q)}

  // Mimiques : ce qu'elle cherche, joué avec tout le corps. g, d : où vont ses mains (au visage si gv, dv) ; c : vers où pointent les coudes ;
  // tx ty tz : la tête ; bx bz : le buste ; saut ; ep : les épaules montent ; h : l'humeur. Elle est à l'échelle : épaules à 1, milieu du visage à 1.36.
  const MIMES={
    eau(t){const k=lisse(-.55,.15,S(t*3-1));return{dv:1,g:[-.36,.80,.10],d:[.11-.06*k,-.42+.25*k,.36+.05*k],c:[1,-.1,-.1],tx:.08-.42*k+.03*k*S(t*15),tz:-.05*k,h:k>.6?'ferme':'joie'}},     // boit à longs traits, soupire d'aise
    beurk(t){const b=lisse(.05,.3,t)*(1-lisse(.8,1,t)),n=lisse(.8,1.05,t);return{dv:1,g:[-.36+.12*n,.80+.18*n,.10+.34*n],d:[.11-.06*b+.10*n,-.42+.25*b+.06*n,.36+.05*b+.10*n],c:[1,-.2,-.1],tx:-.30*b+.05*n,ty:.30*n*S(t*11),bz:.05*n*S(t*11),h:t>.85?'beurk':'ferme'}}, // goûte, grimace : de l'eau salée
    faim(t){return{g:[-.36,.80,.10],d:[.02+.09*C(t*5.5),.77+.07*S(t*5.5),.36],tx:.10,bz:.08*S(t*2.7),h:S(t*1.9)>.1?'joie':'non'}},                                                   // se frotte le ventre
    noir(t){const o=lisse(.55,.9,S(t*1.9-.6));return{gv:1,dv:1,g:[-.125-.13*o,.01,.375],d:[.125+.13*o,.01,.375],c:[1,-.7,0],tx:.20,bz:.03*S(t*34),h:o>.5?'surprise':'ferme'}},       // se cache les yeux, ose regarder
    chatouille(t){return{g:[-.31+.04*S(t*17),.84+.03*C(t*15),.17],d:[.31+.04*S(t*17),.84-.03*C(t*15),.17],tx:-.08,bz:.16*S(t*13),saut:.4,h:'joie'}},                                    // se tortille de rire
    vent(t){const a=1.0*S(t*3.4);return{g:[-.16-.48*C(a),1.02+.48*S(a),.12],d:[.16+.48*C(a),1.02-.48*S(a),.12],bz:-.16*S(t*3.4),tx:-.06,h:'surprise'}},                                // ses bras battent comme des ailes de moulin
    lune(t){const a=.62+(1-C(t*2.2))*1.24,x=.02+.50*S(a),y=1.17+.50*C(a),z=.20+.14*lisse(.6,1.8,a);return{g:[-x,y,z],d:[x,y,z],tx:-.12,h:'surprise'}},                                      // dessine un grand rond autour d'elle
    berce(t){const b=S(t*2.4);return{g:[.09+.07*b,.93,.33],d:[-.05+.07*b,.84,.37],tx:.26,tz:.10*b,bz:.10*b,h:'ferme'}},                                                              // berce quelque chose de petit
    seme(t){const w=Math.max(0,S(t*4.2))**.7;return{g:[-.09,.84,.34],d:[.06+.46*w,.88+.16*w,.36-.10*w],tx:.12-.06*w,ty:.30*w,bz:-.08*w,h:'calme'}},                                  // sème à la volée
    cherche(t){const a=S(t*2.2);return{dv:1,g:[-.36,.80,.06],d:[.25,.17,.27],tx:-.04,ty:.65*a,bz:.05*a,h:'surprise'}},                                                                // main en visière, regarde partout
    attrape(t){const a=S(t*7);return{g:[-.19,1.10+.05*a,.56+.07*a],d:[.19,1.10-.05*a,.56-.07*a],c:[1,-.8,0],tx:-.28,bx:.20,saut:.15,h:'effort'}},                                         // tend les bras, trop court
    haut(t){return{g:[-.47,1.50,.12],d:[.47,1.54+.05*S(t*8),.12],tx:-.34,saut:.9,h:'surprise'}},                                                                                     // saute vers le haut
    tourne(t){const a=t*6;return{g:[-.12,.84,.34],d:[.20+.13*C(a),1.0+.15*S(a),.42],bx:.08,bz:.05*S(a),tx:.06,h:'effort'}},                                                              // tourne une manivelle
    tape(t){const p=t*1.6%1,q=p<.62?lisse(0,.55,p):1-lisse(.62,.75,p);return{g:[-.06,.80,.37],d:[.08+.36*q,.84+.62*q,.46-.36*q],c:[1,-.2,-.5],tx:.16-.12*q,bz:-.07*q,bx:.11*(1-q),h:'effort'}}, // donne des coups de marteau
    danse(t){const a=S(t*7);return{g:[-.43,1.12+.24*a,.16],d:[.43,1.12-.24*a,.16],tz:-.10*a,bz:.15*a,saut:.5,h:'joie'}},                                                              // danse en écoutant
    doute(t){const q=lisse(.05,.30,t)*(1-lisse(1.5,1.8,t))+.8*lisse(2.0,2.2,t)*(1-lisse(2.9,3.2,t));return{g:[-.30-.14*q,.82+.22*q,.17+.08*q],d:[.30+.14*q,.82+.22*q,.17+.08*q],c:[.25,-1,-.3],ep:.075*q,tx:-.02,tz:.15*q,h:'doute'}}}; // hausse les épaules : elle ne sait pas
  // La main va à son but, le coude se place tout seul, et rien ne traverse la tête : ce qui y entrerait glisse à sa surface.
  const COUDE=[1,-.35,-.25],BAS=new T.Vector3(0,-1,0),[nez,vB,vE,vS,vV,vU,vW,vN]=Array.from({length:8},()=>new T.Vector3());
  const contourne=(p,r)=>{const l=vN.copy(p).sub(nez).length();if(l<r)p.addScaledVector(vN,(r-l)/Math.max(l,.01))};
  const troncon=(o,a,b,L)=>{const l=vN.copy(b).sub(a).length(),k=l/L,e=1/Math.sqrt(Math.max(.8,k));o.position.copy(a);o.quaternion.setFromUnitVectors(BAS,vN.multiplyScalar(1/l));o.scale.set(e,k,e)};
  function pose(b,ep,c,pres){const H=b.but;vS.set(b.s*.155,1+ep,0);contourne(H,.425-.05*pres);
    let d=vV.copy(H).sub(vS).length();const l=BRAS+AVANT,e=Math.max(1,Math.min(1.6,d/l/.97)),max=l*e*.985;if(d>max){vV.multiplyScalar(max/d);H.copy(vS).add(vV);d=max}
    const a=((BRAS*BRAS-AVANT*AVANT)*e*e+d*d)/(2*d),h=Math.sqrt(Math.max(0,BRAS*BRAS*e*e-a*a));vU.copy(vV).multiplyScalar(1/d);vW.set(b.s*c[0],c[1],c[2]);vW.addScaledVector(vU,-vW.dot(vU)).normalize();
    vE.copy(vS).addScaledVector(vU,a).addScaledVector(vW,h);contourne(vE,.44);
    const m=vN.copy(vE).add(H).multiplyScalar(.5).sub(nez).length();if(m<.42)vE.addScaledVector(vN,2*(.42-m)/m); // le milieu de l'avant-bras aussi
    b.epaule.position.copy(vS);b.coude.position.copy(vE);troncon(b.haut,vS,vE,BRAS);troncon(b.avant,vE,H,AVANT);b.paume.position.copy(H);b.paume.quaternion.copy(b.avant.quaternion)}
  let mi=null,miT=0,miK=0;
  let ph=0,cl=2,non=0,t=0,vx=0,px=0,vy=0,py=0,capA=null,ty=0;const rx0=souple.map(([o])=>o.rotation.x);
  // couleurs trouvées en chemin : elles tachent l'étoffe et chargent le pinceau
  const peins=l=>{peint?.refaire(l);pointe?.material.color.set(l[l.length-1]||'#fff1dc')};
  return{g,main,face,peins,bottes,MIMES,essai:{bras:[bg,bd],crane},
    non(){non=1},
    mime(n,retard=0){mi=MIMES[n]||MIMES.doute;miT=-retard},
    get joue(){return miK}, // 0-1 : elle est en train de mimer
    // e : marche (0-1), monte, geste (0-1), joie (0-1), regard (angle vers l'objet qui compte),
    //     assise (1 : assise dans le sable, 0 : debout), frotte (0-1 : elle se frotte un œil), humeur (visage imposé)
    anime(dt,e){
      const m=e.marche||0,v=e.vite||0,ge=e.geste||0,jo=e.joie||0,mo=e.monte?1:0,as=e.assise||0,bas=lisse(0,.72,as),pf=lisse(.30,1,as),fr=e.frotte||0,r=S((t+=dt)*2.1),TAU=Math.PI*2;
      // cadence et longueur de foulée suivent la vitesse réelle : le pied posé ne glisse pas
      const am=m*Math.min(1,.45+v/9),cad=mo?1.2:1.25+.165*v,av=ph;ph+=dt*cad*(mo||m>.01?1:0);const co=Math.max(.2,Math.min(.42,.69*am*cad/Math.max(1.5,v)));
      if(m>.35&&!mo&&Math.floor(ph*2)!==Math.floor(av*2))e.pose?.();
      const w=TAU*(ph-.94),bal=C(w)*am,reb=-C(2*TAU*(ph-co*.5)); // bal : bras et épaules ; reb : -1 à l'appui, 1 en l'air
      const lean=(.10+.014*v)*am+ge*.34-.10*pf+1.9*as*(1-as),sa=Math.abs(S(t*7))*jo,eY=1+.030*reb*am+sa*.04+r*.008*(1-m),bY=(-.028+.036*reb)*am+sa*.24-.335*bas;
      corps.position.y=bY;corps.scale.set(1-.020*reb*am,eY,1-.020*reb*am);corps.rotation.set(lean,.15*bal,.045*S(w)*am);
      // jambes : la cheville suit sa trajectoire, le genou se place tout seul
      for(const[J,d]of[[jg,0],[jd,.5]]){let[z,y,p]=foulee(ph+d,co);z*=am;y*=am;p*=am;if(mo){const k=S(TAU*(ph+d));z=.13;y=.10+.10*k;p=.35}else if(sa){y+=sa*.05;p+=sa*.5}if(as){z+=(d?.36:.33)*pf;y+=.02*pf;p-=(d?1.05:.85)*pf}
        const Y=(y+CHEVILLE-bY),cl=C(lean),sl=S(lean),zz=z*cl-Y*sl,yy=(z*sl+Y*cl)/eY-HANCHE,D=Math.min(CUISSE+TIBIA-.0005,Math.hypot(zz,yy)),al=Math.atan2(zz,-yy)+Math.acos(Math.max(-1,Math.min(1,(CUISSE*CUISSE+D*D-TIBIA*TIBIA)/(2*CUISSE*D)))),
          kz=CUISSE*S(al),ky=-CUISSE*C(al),be=Math.atan2(zz-kz,ky-yy);J.cu.rotation.x=-al;J.ti.rotation.x=al-be;J.pi.rotation.x=p-lean+be;J.cu.rotation.z=(d?-1:1)*-.05*am}
      bg.rotation.set(.92*bal,0,-.10-.20*am-r*.02);bd.rotation.set(-.92*bal-ge*1.45,0,.10+.20*am+r*.02);
      if(as){bg.rotation.x+=.34*pf-2.6*as*(1-as);bg.rotation.z-=.38*bas;bd.rotation.x+=.34*pf-2.6*as*(1-as);bd.rotation.z+=.38*bas}
      non=Math.max(0,non-dt*.8);const reg=m>.05||mo||ge||mi?0:(e.regard||0);ty+=(reg-ty)*(1-Math.exp(-dt*5));
      tete.rotation.set(-.16-lean*.45-mo*.3-jo*.12+ge*.04-.035*C(2*TAU*(ph-co*.5-.10))*am,ty-.11*bal+S(non*20)*.45*Math.min(1,non*3),r*.025-.03*S(w)*am);
      // cheveux, écharpe et bas du manteau suivent avec un temps de retard
      const cap=g.rotation.y,tour=capA===null?0:S(cap-capA)/Math.max(dt,.001);capA=cap;const but=.42*reb*am+sa*.6-.22*am;vx+=((but-px)*150-vx*15)*dt;px+=vx*dt;vy+=((Math.max(-6,Math.min(6,tour))-py)*90-vy*13)*dt;py+=vy*dt;
      souple.forEach(([o,k],i)=>{const e=k===1?am*(.62+.10*S(t*8.5)+.05*S(t*13.1)):0;o.rotation.x=rx0[i]+px*.5*k+e;o.rotation.z=(-py*.035-.10*bal+(k===1?.06*S(t*7.3)*am:0))*k});
      if(peint){peint.m.rotation.set(-lean*.35+px*.05,-.13*bal,-py*.012);const q=1+.018*C(2*TAU*(ph-.05))*am;peint.m.scale.set((1+.13*bas)/q,1-.05*bas,q*(1+.13*bas))}
      let humeur='',q=null,k=0,ep=0;miK=mi&&miT>-.3?1:0;
      if(mi){miT+=dt;if(miT>3.4||m>.25||ge||jo||mo)mi=null;else if(miT>0){q=mi(miT);k=Math.min(1,miT*5,(3.4-miT)*4);ep=(q.ep||0)*k;if(k>.5)humeur=q.h;
        tete.rotation.x+=(q.tx||0)*k;tete.rotation.y+=(q.ty||0)*k;tete.rotation.z+=((q.tz||0)+.5*(q.bz||0))*k;corps.rotation.x+=(q.bx||0)*k;corps.rotation.z+=(q.bz||0)*k;corps.position.y+=(q.saut||0)*.3*k*Math.abs(S(miT*7))}}
      if(fr){tete.rotation.x+=.16*fr;tete.rotation.z-=.10*fr}
      tete.position.y=1.06-.45*ep;nez.set(0,.30,0).applyEuler(tete.rotation).add(tete.position);
      for(const b of[bg,bd]){const d=b.s>0,H=b.but.set(b.s*.143,-.385,.075).applyEuler(b.rotation);H.x+=b.s*.155;H.y+=1+ep;let pres=0;
        if(mo)H.set(b.s*.12,1.26+(d?-.17:.17)*S(TAU*ph),.40);if(jo)H.lerp(vB.set(b.s*.47,1.50,.12),jo);
        if(q){vB.set(...(d?q.d:q.g));if(d?q.dv:q.gv){vB.applyEuler(tete.rotation).add(nez);pres=k}H.lerp(vB,k)}
        if(fr&&d){H.lerp(vB.set(.13+.02*S(t*14),.02+.02*C(t*14),.36).applyEuler(tete.rotation).add(nez),fr);pres=fr}
        pose(b,ep,q&&q.c||COUDE,pres);b.paume.scale.setScalar(1+.16*k)}
      main.quaternion.setFromEuler(bd.rotation);main.position.set(0,-.015,.015).applyEuler(bd.rotation).add(bd.but);
      cl-=dt;if(cl<0)cl=1.8+Math.random()*3;
      face.dessine(humeur||e.humeur||(jo>.2?'joie':non>.05?'non':ge>.35||mo?'effort':cl<.13?'ferme':'calme'),humeur==='doute'?-1:Math.max(-1,Math.min(1,(reg-ty)*2+ty*.8)),humeur==='doute'?-1.5:0);
    }};
}
// Les objets, en petit modèle 3D (dans le décor et dans la main)
export function objet(id){
  const l={
    baton:[[tube([[-.75,0,0],[-.2,.05,.04],[.35,0,-.03],[.8,.07,0]],.06,14,7),'#8a5a3c'],[tube([[.2,.02,0],[.38,.18,.1]],.035,5,6),'#8a5a3c']],
    corde:[[new T.TorusGeometry(.24,.05,7,22),'#fff0cf',[0,0,0],[1.57,0,0]],[new T.TorusGeometry(.22,.05,7,22),'#e9cf9c',[.02,.08,.01],[1.5,.1,0]],[new T.TorusGeometry(.24,.05,7,22),'#fff0cf',[-.01,.16,0],[1.62,0,0]]],
    canne:[[tube([[0,-.2,0],[.02,.7,.1],[0,1.5,.4]],.045,12,7),'#8a5a3c'],[tube([[0,1.5,.4],[0,.9,.75],[0,.35,.8]],.018,8,5),'#fff0cf']],
    seau:[[cyl(.25,.19,.36,18),'#3f7fb5',[0,.18,0]],[cyl(.262,.262,.05,18),'#fff4e2',[0,.35,0]],[cyl(.215,.215,.02,18),'#23405c',[0,.372,0]],[new T.TorusGeometry(.24,.018,6,18,Math.PI),'#fff4e2',[0,.36,0],[.4,0,0]]]};
  Object.assign(l,FORMES,{
    graine:[[boule(.17,14,10),'#a8623c',[0,.1,0],[0,0,.3],[.8,1.15,.7]],[boule(.06,8,6),'#fff0cf',[.03,.24,.05]]],
    drap:[[new T.BoxGeometry(1.15,.85,.05,6,1,1),'#8fc9e8',[0,0,0]],[new T.BoxGeometry(1.15,.12,.06),'#fff4e2',[0,-.26,0]],[boule(.05,6,5),'#e8604c',[-.45,.42,0]],[boule(.05,6,5),'#e8604c',[.45,.42,0]]],
    farine:[[boule(.27,16,10),'#f4e3c4',[0,.24,0],[0,0,0],[1,1.05,.85]],[boule(.13,10,8),'#f4e3c4',[0,.52,0],[0,0,0],[1.2,.6,1]],[new T.TorusGeometry(.10,.03,6,14),'#e8604c',[0,.46,0],[1.57,0,0]]],
    pate:[[boule(.27,16,10),'#fbe6c0',[0,.15,0],[0,0,0],[1.2,.7,1]],[boule(.13,10,8),'#fff2d8',[.06,.3,.02]]],
    pain:[[boule(.25,16,10),'#d98d3f',[0,.15,0],[0,0,0],[1.5,.75,.9]],...[-.18,0,.18].map(x=>[boule(.06,8,6),'#ffe0a8',[x,.32-.4*x*x,.02],[0,.5,0],[.5,.5,2]])],
    plume:[[boule(.12,12,8),'#fff',[0,.36,0],[0,0,-.1],[.95,2.7,.22]],[tube([[0,-.05,0],[.01,.3,.02],[.05,.62,.02]],.014,8,5),'#e0a458'],[boule(.08,10,8),'#3f9a72',[.03,.6,0],[0,0,-.2],[.9,1.6,.3]]],
    perle:[[boule(.17,18,14),'#f4e6ff',[0,.15,0]],[boule(.05,8,6),'#ffffff',[-.06,.24,.11]]],
    etoile:[[boule(.13,12,10),'#ffd34d',[0,.2,0]],...[0,1,2,3,4].map(i=>[new T.ConeGeometry(.10,.24,8),'#ffd34d',[-.18*Math.sin(i*1.257),.2+.18*Math.cos(i*1.257),0],[0,0,i*1.257],[1,1,.6]])],
    oeuf:[[boule(.17,16,12),'#8fd3e0',[0,.18,0],[0,0,0],[.85,1.18,.85]],[boule(.03,6,5),'#4b8dc0',[.06,.24,.12]],[boule(.03,6,5),'#4b8dc0',[-.05,.13,.13]]]});
  const lampe=c=>[[cyl(.19,.21,.07,14),'#6d3a4c',[0,.04,0]],[cyl(.15,.15,.30,14),c,[0,.22,0]],...[0,1,2,3].map(i=>[cyl(.017,.017,.32,5),'#6d3a4c',[.16*Math.cos(i*1.57+.78),.22,.16*Math.sin(i*1.57+.78)]]),[cyl(.03,.2,.13,14),'#6d3a4c',[0,.44,0]],[new T.TorusGeometry(.09,.018,6,14),'#6d3a4c',[0,.56,0]]];
  l.lanterne=lampe('#a9c3cc');l.lampe=lampe('#ffe27a');
  l.seauplein=[...l.seau.filter((_,i)=>i!==2),[cyl(.22,.22,.02,18),'#3fc3cf',[0,.375,0]],...[[-.10,.06],[-.02,.11],[.06,.08]].map(([x,z])=>[boule(.05,8,6),'#ffffff',[x,.385,z],[0,0,0],[1.3,.5,1]]),...[-.5,-.25,0,.25,.5].map(a=>[boule(.05,8,6),a?'#ffb8a0':'#ff8f7a',[.09+.09*Math.sin(a),.40+.09*Math.cos(a),-.05],[0,0,-a],[.55,1.7,.5]])]; // de l'écume et un coquillage : l'eau de la mer
  return ombre(new T.Mesh(fond(l[id]),mat('#fff',V)));
}
