// L'accueil se joue dans l'île : une dune face à elle, un chevalet par joueur planté dans le sable. Sur la toile, l'île
// telle que ce joueur l'a repeinte, sa bête par-dessus, une poubelle au pied. Une toile blanche attend un nouveau joueur.
import * as T from './lib/three.module.min.js';
import {mat,fond,boule,cyl,tube,ombre,lisse,alea} from './monde.js';
import {cone,touffe} from './formes.js';
import {objet} from './fille.js';

const {sin,cos,PI,hypot,min,max}=Math,bloc=(a,b,c)=>new T.BoxGeometry(a,b,c);
export const PLACES=5;
// l'œil, ce qu'il regarde, et la dune, trois mètres plus bas ; toutes les tailles d'écran se rangent à partir de là
const OEIL=new T.Vector3(1,16.5,104),VERS=new T.Vector3(1,4.7,50),CHAMP=46,TAN=Math.tan(CHAMP*PI/360),ZC=OEIL.z-3;
const haut=(x,z)=>{const u=x-OEIL.x,v=z-ZC,q=hypot(u/17,v/11.5);return OEIL.y-3.2-1.5*q*q*q-9*lisse(.92,1.25,q)+.05*sin(u*.9+v*.5)*cos(v*.8)};
const PATTE={chat:'#f2a04a',lapin:'#f6ecdf',renard:'#5a2f2a',ours:'#a5683f',grenouille:'#6dbb46',hibou:'#5a4aa0',canard:'#ffd040'}; // le crabe a déjà ses pinces
const TL=640,TH=480;

export function accueilDecor(scene){
  const G=new T.Group();G.visible=false;scene.add(G);const r=alea(41),uni=()=>mat('#fff',{vc:1}),deux=()=>mat('#fff',{vc:1,double:1,brin:1});
  const piece=(l,g,m=uni())=>{const o=ombre(new T.Mesh(fond(l),m));o.frustumCulled=false;g.add(o);return o};
  let camera=null,L=1,H=1,F=1; // F : la taille à l'écran d'un mètre vu à un mètre

  // --- la dune : un dos de sable ridé par le vent, qui retombe derrière sa crête
  {const n=72,R=26,P=[],C=[],I=[],clair=new T.Color('#ffe3b0'),fonce=new T.Color('#eab67c'),ride=new T.Color('#fff3d6'),t=new T.Color();
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=OEIL.x+(i/n*2-1)*R,z=ZC+(j/n*2-1)*18-2,q=hypot((x-OEIL.x)/17,(z-ZC)/11.5),w=.5+.5*sin(x*.7+z*3.8+1.9*sin(x*.5)+1.2*sin(z*.7+x*.2));P.push(x,haut(x,z),z);
     t.copy(clair).lerp(fonce,.62*lisse(.55,1.05,q)+.10*r()).lerp(ride,.55*lisse(.62,1,w)).lerp(fonce,.32*lisse(.42,.10,w));C.push(t.r,t.g,t.b);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
   const o=new T.Mesh(g,uni());o.receiveShadow=true;o.frustumCulled=false;G.add(o)}
  // ce qui garnit le sable se range d'après l'écran : [x, y] en parts d'écran, taille, tour
  const herbe=touffe(['#4d7d3c','#7fae4a','#cfe08a'],5,13),mh=deux(),vent=[],garni=[];
  for(const[x,dy,q]of[[-.02,.004,1.5],[.035,.0,1.15],[.09,.002,.9],[.0,.030,1.6],[.06,.026,1.0],[1.02,.004,1.5],[.965,.0,1.2],[.91,.003,.9],[1.0,.030,1.6],[.94,.026,1.05],[.335,.003,.95],[.375,.0,1.1],[.655,.002,1.0],[.70,.0,.85],[.505,.002,.8]]){const o=ombre(new T.Mesh(herbe,mh));o.frustumCulled=false;o.rotation.y=r()*6;G.add(o);vent.push(o);garni.push({o,s:q*(.85+.3*r()),crete:[x,dy]})}
  const pose=(o,s,debout,couche,tour=0)=>{o.traverse(q=>{q.frustumCulled=false});o.rotation.y=tour;G.add(o);garni.push({o,s,debout,couche});return o};
  // un pot de pinceaux et la palette, aux pieds de la petite peintre
  {const g=new T.Group();piece([[cyl(.17,.13,.26,18),['#3f7fb5','#7fb8dc'],[0,.13,0]],[cyl(.178,.178,.035,18),'#fff4e2',[0,.25,0]],[cyl(.15,.15,.01,18),'#2c6a8a',[0,.262,0]],
     ...[[-.05,.02,-.22,.05,'#e8453c'],[.05,-.03,.16,-.12,'#ffc93a'],[.02,.06,.03,.22,'#22a3b8']].flatMap(([x,z,a,b,c])=>{const d=[sin(a),cos(a)*cos(b),sin(b)],p=h=>[x+d[0]*h,.10+d[1]*h,z+d[2]*h];return[[tube([p(0),p(.25),p(.46)],.014,3,6),'#c98d5c'],[tube([p(.44),p(.52)],.020,2,7),'#c9d3da'],[cone([p(.50),p(.57),p(.65)],[.022,.032,.004],7,6),c]]})],g);pose(g,1.0,[.425,.768],[.055,.955],.4)}
  {const g=new T.Group(),p=objet('palette');p.rotation.set(-PI/2+.10,0,.5);p.position.set(0,-.02,.34);g.add(p);pose(g,.60,[.535,.782],[.115,.972],.2)}
  // une étoile de mer et deux coquillages, au premier plan
  {const g=new T.Group();piece([[boule(.11,14,9),'#f5836a',[0,.035,0],[0,0,0],[1,.55,1]],...[0,1,2,3,4].flatMap(i=>{const a=i*1.257,p=(d,y)=>[d*sin(a),y,d*cos(a)];return[[cone([p(.04,.035),p(.15,.045),p(.27,.02)],[.082,.062,.022],9,6),'#f5836a'],[boule(.017,6,5),'#fff0cf',p(.11,.098)],[boule(.014,6,5),'#fff0cf',p(.18,.088)]]})],g);pose(g,.55,[.655,.752],[.335,.975],.3)}
  for(const[c,d,u,w,s]of[['#ffd9c4','#f2a98e',[.33,.782],[.655,.972],.42],['#fff4e2','#d9bfa8',[.695,.982],[.675,.982],.34]]){const g=new T.Group();piece([[boule(.16,14,9),[d,c],[0,.05,0],[.35,0,0],[1.15,.62,1]],...[-2,-1,0,1,2].map(i=>[tube([[.02*i,.04,.17],[.055*i,.145,.05],[.03*i,.10,-.12]],.011,6,5),d])],g);pose(g,s,u,w,s*7)}

  // --- un chevalet : la toile fait un mètre de large, l'origine est au pied ; les pieds continuent sous le sable
  const bois=['#6f4029','#c08a5a'],pied=(x,s=1)=>cone([[x*1.95*s,-1.9,.42],[x*s,-.10,.12],[x*.67*s,.5,.03],[x*.28*s,1.17,-.06]],[.030,.027,.026,.022],8,8);
  const toiles=Array.from({length:PLACES+1},(_,i)=>{const g=new T.Group(),v=.022*sin(i*7+1);G.add(g);
    piece([[pied(-.36),bois],[pied(.36),bois],[cone([[0,-1.9,-1.35],[0,-.10,-.52],[0,.5,-.26],[0,1.19,-.07]],[.03,.027,.026,.022],8,8),bois],[bloc(.26,.05,.05),bois,[0,1.13,-.05]],[bloc(.84,.05,.12),['#8a5a3c','#d09a68'],[0,.262,.10]],[bloc(.84,.022,.02),'#e0b080',[0,.292,.155]]],g);
    const cadre=new T.Group();cadre.position.set(0,.29,.085);g.add(cadre);piece([[bloc(1,.75,.045),['#e9dcc4','#fffaf0'],[0,.375,0]]],cadre);
    const c=document.createElement('canvas');c.width=TL;c.height=TH;const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const image=new T.Mesh(new T.PlaneGeometry(.985,.739),mat('#fff',{map:tex}));image.position.set(0,.375,.0245);image.receiveShadow=true;image.frustumCulled=false;cadre.add(image);
    const garde=new T.Group();garde.position.set(0,.77,-.055);cadre.add(garde);const pattes=new T.Group();cadre.add(pattes);
    // la poubelle, son couvercle à part
    const bac=new T.Group(),dessus=new T.Group();bac.position.set(.50,0,.20);bac.rotation.y=-.3;g.add(bac);
    piece([[cyl(.128,.100,.26,20),['#7195a5','#b4d0da'],[0,.13,0]],...Array.from({length:12},(_,k)=>{const a=k*PI/6+.26,s=q=>[q*sin(a),0,q*cos(a)];return[tube([[s(.103)[0],.02,s(.103)[2]],[s(.130)[0],.245,s(.130)[2]]],.0085,2,5),'#46697a']}),[new T.TorusGeometry(.131,.012,7,22),'#dcebf0',[0,.26,0],[PI/2,0,0]]],bac);
    dessus.position.set(0,.272,-.14);bac.add(dessus);piece([[cyl(.150,.150,.026,22),['#5b8092','#8fb1bf'],[0,.010,.14]],[boule(.135,18,9),['#86a9b8','#d3e5eb'],[0,.018,.14],[0,0,0],[1,.40,1]],[tube([[-.05,.058,.14],[-.045,.112,.14],[.045,.112,.14],[.05,.058,.14]],.014,8,6),'#46697a']],dessus);
    return{i,g,v,cadre,garde,pattes,bac,dessus,c,tex,image,ombre:true,tete:null,joueur:null,saut:0,haut:1,ouvre:0,appel:false,k:0}});

  // --- ce qui est peint sur les toiles : l'eau s'arrête avant le bord du papier
  const bords=(x,a,b,l,h,g,k=1)=>{const q=alea(g),n=26,p=[],cran=()=>((q()-.5)*9+(q()<.18?(q()-.5)*15:0))*k;for(let i=0;i<n;i++)p.push([a+l*i/n,b+cran()]);for(let i=0;i<n*.75;i++)p.push([a+l+cran(),b+h*i/(n*.75)]);for(let i=0;i<n;i++)p.push([a+l-l*i/n,b+h+cran()]);for(let i=0;i<n*.75;i++)p.push([a+cran(),b+h-h*i/(n*.75)]);
    x.beginPath();p.forEach(([X,Y],i)=>{const[u,v]=p[(i+1)%p.length];if(!i)x.moveTo((X+u)/2,(Y+v)/2);else x.quadraticCurveTo(X,Y,(X+u)/2,(Y+v)/2)});x.closePath()};
  const MX=26,MY=20,papier=x=>{x.fillStyle='#fffaf0';x.fillRect(0,0,TL,TH)};
  // reste : 1 toute la peinture, 0 plus rien (l'eau l'emporte, du bord vers le milieu)
  const peinte=(t,reste=1)=>{const x=t.c.getContext('2d'),l=(TL-2*MX)*reste,h=(TH-2*MY)*reste;papier(x);if(reste>.02){x.save();bords(x,(TL-l)/2,(TH-h)/2,l,h,t.i+3,1+5*(1-reste));x.clip();x.globalAlpha=lisse(0,.35,reste);x.drawImage(t.joueur.vue,MX,MY,TL-2*MX,TH-2*MY);x.restore()}t.tex.needsUpdate=true};
  const blanche=(t,signe=true)=>{const x=t.c.getContext('2d'),q=alea(t.i+9);papier(x);x.lineCap='round';
    if(signe)for(const[a,b,c,d]of[[320,150,320,330],[230,240,410,240]])for(let k=0;k<(t.appel?7:4);k++){const e=()=>(q()-.5)*(t.appel?16:11);x.strokeStyle=t.appel?`rgba(226,71,61,${.34+.2*q()})`:`rgba(74,66,80,${.40+.2*q()})`;x.lineWidth=(t.appel?22:11)+6*q();x.beginPath();x.moveTo(a+e(),b+e());x.quadraticCurveTo((a+c)/2+e(),(b+d)/2+e(),c+e(),d+e());x.stroke()}
    t.tex.needsUpdate=true};
  const coiffe=(t,n)=>{t.garde.clear();t.pattes.clear();t.tete=null;if(!n)return;const o=t.tete=objet('tete-'+n);o.traverse(q=>{q.frustumCulled=false});o.scale.setScalar(.80);t.garde.add(o);
    if(PATTE[n])piece([-.27,.27].flatMap(x=>[[boule(.062,12,8),PATTE[n],[x,.757,.012],[0,0,0],[1.05,.72,1]],...[-.036,0,.036].map(e=>[boule(.027,8,6),PATTE[n],[x+e,.738-.006*(e?0:1),.052+(e?0:.006)],[0,0,0],[.9,1.35,.9]])]),t.pattes);
    if(!t.ombre)for(const g of[t.garde,t.pattes])g.traverse(q=>{if(q.isMesh)q.castShadow=false})}; // tenue devant nous, sa bête ne lui fait pas d'ombre

  // --- les places : planté dans le sable (sous x, y de l'écran), ou tenu devant l'œil à la profondeur z
  const V=new T.Vector3(),D=new T.Vector3(),HAUT=new T.Vector3(0,1,0);
  const vise=(x,y)=>{D.set(x/L*2-1,1-y/H*2,.5).unproject(camera).sub(camera.position).normalize();let t=1;while(t<40&&V.copy(camera.position).addScaledVector(D,t).y>haut(V.x,V.z))t+=.05;for(let e=.025,i=0;i<6;i++,e/=2)t+=V.copy(camera.position).addScaledVector(D,t).y>haut(V.x,V.z)?e:-e;
    const p=V.copy(camera.position).addScaledVector(D,t).clone();return{p,loin:t>16,m:F/-V.applyMatrix4(camera.matrixWorldInverse).z}};
  const plante=(x,y,l,i)=>{const{p,m}=vise(x,y);return{p,s:l/m,q:new T.Quaternion().setFromAxisAngle(HAUT,Math.atan2(OEIL.x-p.x,OEIL.z-p.z)*.85+.05*sin(i*5+1)),f:0,x,y,l}};
  // la toile, bien à plat, au milieu (x, y) de l'écran et large de l points
  const tenue=(x,y,l,z)=>{const s=l*z/F,p=new T.Vector3((x-L/2)*z/F,-(y-H/2)*z/F-.665*s,-z-.1095*s).applyMatrix4(camera.matrixWorld);return{p,s,q:camera.quaternion.clone(),f:1,x,y,l}};
  const A={G,toiles,couche:0,places:[],elle:null,grandes:{},bouge:0,
    cadre(c,l,h){camera=c;L=l;H=h;F=H/2/TAN;c.clearViewOffset();c.near=.5;c.fov=CHAMP;c.aspect=L/H;c.position.copy(OEIL);c.lookAt(VERS);c.updateProjectionMatrix();c.updateMatrixWorld()},
    // n chevalets (cinq, ou six pour une ancienne famille) ; bord : encoches du téléphone. Un peu à gauche du milieu : la poubelle de droite reste à l'écran
    range(n,bord={g:0,d:0,b:0}){const debout=L<H*.95;A.couche=debout?0:1;const b=bord.b||0,h=H-b,q=[];
      if(debout){const l=min(.262*L,.182*H);for(let i=0;i<n;i++){const a=i<(n>5?3:2),b=[-.307,0,.307];q.push(a?[L*(n>5?.47+b[i]:[.175,.50][i]),.702*h,l*.96]:[L*(.47+b[i-(n>5?3:2)]),(.945+.010*(i%2))*h,l])}A.elle=n>5?null:[L*.835,.718*h,min(.27*H,.60*L)]}
      else{const l=min((L-bord.g-bord.d)/(n*1.13+1.42),.315*H),x0=(L+bord.g-bord.d)/2-l*(n*1.13+1.12)/2;for(let i=0;i<n;i++)q.push([x0+l*(1.68+1.13*i),(.915+.014*(i%2))*h,l]);A.elle=[x0+l*.55,.905*h,l*1.72]}
      A.places=q.map(([x,y,l],i)=>plante(x,y,l,i));
      // la crête à l'aplomb de x : là où le regard ne touche plus le sable
      const crete=x=>{let a=.45,b=.85;for(let i=0;i<9;i++){const m=(a+b)/2;if(vise(x*L,m*H).loin)a=m;else b=m}return b};
      for(const{o,s,crete:c,debout:u,couche:w}of garni){const[x,y]=c?[c[0],(crete(c[0])+c[1])*H/h]:debout?u:w,k=vise(x*L,y*h);o.position.copy(k.p);o.scale.setScalar(s*(debout?1:.9));if(vent.includes(o))o.position.y-=.05}
      if(A.elle){const[x,y,t]=A.elle,k=vise(x,y);A.elle={p:k.p,s:t/k.m/2.05,cap:Math.atan2(OEIL.x-k.p.x,OEIL.z-k.p.z),x,y,t}}
      toiles.forEach((t,i)=>{t.g.visible=i<n;if(i<n&&!t.k)A.pose(i,A.places[i],A.places[i],0)})},
    tenue,
    // (u, v) : un point de la peinture, en parts ; où il tombe sur la toile, depuis son milieu, en largeurs de toile
    surToile:(u,v)=>[((MX+u*(TL-2*MX))/TL-.5)*.985,((MY+v*(TH-2*MY))/TH-.5)*.739],
    pose(i,a,b,k){const t=toiles[i];t.g.position.lerpVectors(a.p,b.p,k);t.g.quaternion.slerpQuaternions(a.q,b.q,k);t.g.scale.setScalar(a.s+(b.s-a.s)*k);const f=t.k=a.f+(b.f-a.f)*k;t.cadre.rotation.set(-.10*(1-f),0,t.v*(1-f));t.bac.scale.setScalar(max(.001,t.joueur?1-lisse(0,.6,f):0));
      const o=f<.3;if(o!==t.ombre){t.ombre=o;t.g.traverse(q=>{if(q.isMesh&&q!==t.image)q.castShadow=o})}}, // tenue devant nous, elle ne met pas les autres à l'ombre
    // l : un joueur ou null par place
    garnis(l){const vide=l.every(j=>!j);toiles.forEach((t,i)=>{const j=l[i]||null;t.joueur=j;t.haut=1;t.k=0;t.appel=vide&&!i;coiffe(t,j?.tete);if(j)peinte(t);else blanche(t);t.bac.scale.setScalar(j?1:.001)})},
    peinte:(i,k)=>peinte(toiles[i],k),blanche:(i,s)=>blanche(toiles[i],s),coiffe:(i,n)=>coiffe(toiles[i],n),
    // ce que l'on touche : la toile et sa bête, puis la poubelle ; en points d'écran
    zone(i){const{x,y,l}=A.places[i],b=max(46,.40*l);return{toile:[x-.56*l,y-1.46*l,1.12*l,1.44*l],bac:[x+.50*l-b/2,y-.13*l-b/2,b,b]}},
    anime(t,dt){vent.forEach((o,i)=>{o.rotation.z=.07*sin(t*1.6+i*.9)+.03*sin(t*3.7+i)});
      toiles.forEach((q,i)=>{if(!q.g.visible)return;q.saut=max(0,q.saut-dt*2.2);q.dessus.rotation.x+=((q.ouvre?-1.15:0)-q.dessus.rotation.x)*(1-Math.exp(-dt*12));
        if(q.appel&&!q.k){const u=(t%2.6)/.9,s=u<1?Math.abs(sin(u*PI*2))*(1-u):0;q.cadre.position.y=.29+.07*s;q.cadre.rotation.z=q.v+.035*s*sin(t*20)}else q.cadre.position.y=.29;
        if(!q.tete)return;const s=sin(q.saut*PI),b=sin(t*1.5+i*1.7),c=A.couche*lisse(.2,1,q.k),y=.012*b+.24*s;
        // écran couché, toile tenue devant nous : il n'y a pas de place au-dessus, la bête se montre sur le côté
        q.tete.position.set(c*(.16+.55*q.haut),y-.03-.78*(1-q.haut)*(1-c)-.62*c,-.34*max(lisse(1,.75,q.haut),lisse(0,.3,c)));q.pattes.visible=q.haut>.75&&(c<.02||c>.98);q.pattes.rotation.z=c>.5?-PI/2:0;q.pattes.position.set(c>.5?-.25:0,c>.5?.40:0,0);q.tete.rotation.set(.04*b-.10*s,.24*sin(t*.55+i*2.3)*lisse(.2,.7,sin(t*.31+i))*(1-q.k),.05*sin(t*.8+i*1.3))})}};
  toiles.forEach(t=>blanche(t));
  return A}
