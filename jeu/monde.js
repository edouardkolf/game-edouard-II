// Le décor : une grande île, ses lieux et ses plantes. Tout est calculé, aucune image.
import * as T from './lib/three.module.min.js';

import {alea,lisse,M4,fond,boule,cyl,tube,cone,mele,arbre,cerisier,tronc,sapin,sapinLoin,palmier,palmierLoin,stipe,stipeLoin,feuillage,masse,VERTS,rochers,menhirs,pierre,ROCHE,LANDE,touffe,touffeLoin,modele,MOUSSE,fleurette,geante,geanteLoin,champignon,feuilleEau,lotus,peigne,conque,ileVolante,arche,frange,teinter} from './formes.js';
import {maison,moulin,aile,voile,pont as ponton,porte,fenetre,toitPointu} from './bati.js';
export {alea,lisse,fond,boule,cyl,tube};

// ---- outils ---------------------------------------------------------------
const sin=Math.sin,cos=Math.cos;
const bruit=(x,z)=>sin(x*1.3+1.7)*sin(z*1.1+.4)*.5+sin(x*2.7+z*1.9)*.25+sin(z*3.3-x*2.1+2)*.25;
const souple=(l,n=6)=>new T.CatmullRomCurve3(l.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(l.length*n).map(p=>[p.x,p.z]);
const bosse=(x,z,a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/(r*r));

// ---- plan de l'île (x vers la droite, z vers nous) -----------------------------
// Onze tableaux, chacun d'au moins cinq écrans de téléphone. Le centre et le rayon servent au décor, à la caméra et aux essais.
const E=1.22,ech=l=>l.map(v=>v*E),plan=l=>l.map(ech); // le plan est dessiné à l'échelle 1, l'île est E fois plus grande
export const TABLEAUX=Object.fromEntries(Object.entries({plage:[0,60,15],prairie:[30,43,17],crique:[-37,47,16],moulins:[49,15,15],hameau:[22,11,14],lac:[-10,13,16],foret:[-45,8,18],verger:[1,-18,15],pierres:[-38,-29,17],jardin:[42,-25,17],cap:[4,-53,20]}).map(([n,l])=>[n,ech(l)]));
const dans=(n,x,z,k=1)=>{const[a,b,q]=TABLEAUX[n];return bosse(x,z,a,b,q*k)};
export const HAUT=8;
// la falaise du cap : <1 à l'intérieur
const capD=(x,z)=>Math.hypot((x/E-4)/29,(z/E+54)/20)+bruit(x*.8+4,z*.8)*.018;
const pied=x=>{let z=-15;while(capD(x,z)>1.0)z-=.1;return z};
const CASCADE=[0,pied(0)+1.1],TIGE=[19.5,pied(19.5)+1.0];
const RIVIERES=[souple([CASCADE,...plan([[-3,-25],[2,-15],[-5,-5],[-8,6]])],10),souple(plan([[-20,16],[-27,24],[-39,28],[-53,27],[-78,33]]),10)];
// ponts : un point de rivière, traversé d'équerre
const PONTS=[[0,.44],[1,.21],[1,.52]].map(([q,t])=>{const l=RIVIERES[q],i=Math.round(t*(l.length-1)),a=l[i-1],b=l[i+1];return[l[i][0],l[i][1],Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,6.2]});
const rivage=([a,b,o,l],s)=>[a+s*Math.cos(o)*(l/2+.7),b+s*Math.sin(o)*(l/2+.7)];
const parPont=(q,av,ap)=>{const d=p=>Math.hypot(p[0]-av[0],p[1]-av[1]),A=rivage(q,-1),B=rivage(q,1);return d(A)<d(B)?[av,A,B,ap]:[av,B,A,ap]};
const C=ech([4,37]);
const CHEMINS=[[[0,80.5],[2.4,63.4],C],[C,[22,52.5],[37.8,51.2],[52.5,40.3],[57.3,25.6]],[C,[15.9,34.2],[25.6,20.1]],[[57.3,25.6],[43.9,20.7],[25.6,20.1]],[C,[-9.8,39],[-24.4,46.4],[-40.3,54.9],[-54.9,57.3]],
  parPont(PONTS[1],[-24.4,46.4],[-39,15.9]),[[-39,15.9],[-53.7,8.5],[-56.1,-9.8],[-46.4,-26.8]],parPont(PONTS[2],[-54.9,57.3],[-53.7,8.5]),[[-46.4,-26.8],[-34.2,-28.1],[-15.9,-20.7]],parPont(PONTS[0],[-15.9,-20.7],[11,-23.2]),[[11,-23.2],[18.3,-32.9],[TIGE[0]-.4,TIGE[1]+1.6]],
  [[25.6,20.1],[32.9,1.2],[41.5,-15.9],[50,-28.1]],[[50,-28.1],[35.4,-30.5],[18.3,-32.9]],[[TIGE[0],TIGE[1]-4.5],[19.5,-54.9],[9.8,-63.4],[4.9,-70.8]]].map(l=>souple(l));

// Le relief est calculé une fois sur une grille ; tout le reste s'en sert.
export const G={x0:-89,z0:-100,p:.33,nx:540,nz:600};
// distance à des lignes, seulement jusqu'à R (rapide)
function distances(lignes,R){const d=new Float32Array(G.nx*G.nz).fill(99);for(const l of lignes)for(let n=1;n<l.length;n++){const[ax,az]=l[n-1],[bx,bz]=l[n],dx=bx-ax,dz=bz-az,q=dx*dx+dz*dz||1e-9;
    const i0=Math.max(0,Math.floor((Math.min(ax,bx)-R-G.x0)/G.p)),i1=Math.min(G.nx-1,Math.ceil((Math.max(ax,bx)+R-G.x0)/G.p)),j0=Math.max(0,Math.floor((Math.min(az,bz)-R-G.z0)/G.p)),j1=Math.min(G.nz-1,Math.ceil((Math.max(az,bz)+R-G.z0)/G.p));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=G.x0+i*G.p-ax,z=G.z0+j*G.p-az,t=Math.min(1,Math.max(0,(x*dx+z*dz)/q)),e=Math.hypot(x-t*dx,z-t*dz),k=j*G.nx+i;if(e<d[k])d[k]=e}}return d}
const RIV=distances(RIVIERES,3);
function relief(X,Z,riv){
  const x=X/E,z=Z/E,n=bruit(X,Z),g=sin(x*.11+1)*sin(z*.09+2)+.5*sin(x*.23-z*.17);
  const d=Math.hypot(x/67,(z+2)/75)+g*.045+n*.004+.13*bosse(x,z,-68,-8,11)+.11*bosse(x,z,68,-3,10)+.10*bosse(x,z,-14,74,9)+.10*bosse(x,z,-60,56,10),e=1-d;
  // la baie de la crique, ouverte sur le large : la barque y glisse entre les récifs
  const baie=lisse(62.6,64,Z)*lisse(82,79,Z)*lisse(-43.4,-44.8,X)*lisse(-62,-59.5,X),creuse=v=>v+Math.min(0,-1.2-v)*baie;
  if(e<0)return creuse(Math.max(-3,e*45));
  let h=.78*(1-Math.exp(-e*(z>36?17:28)))+n*.05*lisse(0,.06,e);
  const t=lisse(.03,.13,e);
  h+=t*(2.0*bosse(x,z,-47,6,15)+3.0*bosse(x,z,50,14,12)+.9*dans('hameau',X,Z,.8)+1.6*bosse(x,z,-39,-31,11)+1.5*bosse(x,z,-30,-44,9)+1.8*bosse(x,z,44,-30,13)+.8*bosse(x,z,30,44,12)+.45*g);
  // lac, lagon et rivières : creusés sous le niveau de la mer, l'eau s'y met toute seule
  h+=(-1.7-h)*lisse(1.06,.86,Math.hypot((x+10)/14,(z-13)/10)+n*.03);
  h+=(-1.0-h)*lisse(1.10,.76,Math.hypot((x+41)/8,(z-56)/5.5)+n*.04);
  h+=(-.65-h)*lisse(2.3,.75,riv+n*.12);
  h+=(-.6-h)*lisse(2.2,1.2,Math.hypot(X-CASCADE[0],Z-CASCADE[1]));
  return creuse(h+(HAUT+n*.10+.5*bosse(x,z,4,-62,8)+.4*g-h)*lisse(1.0,.945,capD(X,Z)));
}
G.h=new Float32Array(G.nx*G.nz);for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++){const k=j*G.nx+i;G.h[k]=relief(G.x0+i*G.p,G.z0+j*G.p,RIV[k])}
export function sol(x,z){const a=(x-G.x0)/G.p,b=(z-G.z0)/G.p;if(a<0||b<0||a>=G.nx-1||b>=G.nz-1)return-3;const i=a|0,j=b|0,u=a-i,v=b-j,k=j*G.nx+i,h=G.h;return(h[k]*(1-u)+h[k+1]*u)*(1-v)+(h[k+G.nx]*(1-u)+h[k+G.nx+1]*u)*v}
export function pente(x,z){const e=.18;return Math.hypot(sol(x+e,z)-sol(x-e,z),sol(x,z+e)-sol(x,z-e))/(2*e)}
const pont=(x,z,m=.62)=>{for(const[a,b,o,l]of PONTS){const dx=x-a,dz=z-b;if(Math.abs(dx)+Math.abs(dz)>8)continue;const u=dx*cos(o)+dz*sin(o),v=-dx*sin(o)+dz*cos(o);if(Math.abs(v)<m&&Math.abs(u)<l/2)return .72+.5*(1-(2*u/l)**2)}return null};
export const surPont=(x,z)=>pont(x,z)!==null;
// la mer : toute l'eau reliée au large sans remonter une rivière. Le lac, les rivières et le bassin de la cascade sont de l'eau douce.
const MER=(()=>{const n=G.nx*G.nz,m=new Uint8Array(n),pile=[0];m[0]=1;while(pile.length){const k=pile.pop(),i=k%G.nx;for(const[d,ok]of[[1,i<G.nx-1],[-1,i>0],[G.nx,k+G.nx<n],[-G.nx,k>=G.nx]])if(ok&&!m[k+d]&&G.h[k+d]<.02&&RIV[k+d]>2.4){m[k+d]=1;pile.push(k+d)}}return m})();
export const dansLeau=(x,z)=>sol(x,z)<-.02&&!surPont(x,z);
export const salee=(x,z)=>Math.hypot(x/E/67,(z/E+2)/75)>.94||!!MER[Math.round((z-G.z0)/G.p)*G.nx+Math.round((x-G.x0)/G.p)];
export const marcheY=(x,z)=>Math.max(sol(x,z),pont(x,z)??-9);
G.chemin=distances(CHEMINS,3);
const foret=(x,z)=>Math.max(dans('foret',x,z),  .9*bosse(x,z,-63,-7,11)),prairie=(x,z)=>Math.max(dans('prairie',x,z,.9),.8*dans('moulins',x,z,.8)),lande=(x,z)=>dans('pierres',x,z),jardin=(x,z)=>dans('jardin',x,z),verger=(x,z)=>dans('verger',x,z,.95);
const CARTE=(()=>{const d=new Uint8Array(G.nx*G.nz*4);for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++){const k=j*G.nx+i;if(G.h[k]<.2)continue;const x=G.x0+i*G.p,z=G.z0+j*G.p;d[4*k]=255*Math.max(0,1-G.chemin[k]/1.4);d[4*k+1]=255*foret(x,z);d[4*k+2]=255*prairie(x,z);d[4*k+3]=255*lande(x,z)}
  const t=new T.DataTexture(d,G.nx,G.nz);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const loinChemin=(x,z)=>G.chemin[Math.round((z-G.z0)/G.p)*G.nx+Math.round((x-G.x0)/G.p)]??9;

// ---- lieux importants (x, z) ---------------------------------------------------
export const rive=x=>{let z=95;while(sol(x,z)<.02)z-=.1;return z};
export const RIVE=rive(3);
export const LIEUX={depart:[0,rive(0)-4.4],barque:[-2.6,rive(-2.6)-1.9],baton:[-2.9,rive(-2.9)-5.4],etoileMer:[2.5,rive(2.5)-3.3],vagues:[.4,rive(.4)+.7],corde:[22.6,22.6],seau:[1.4,rive(1.4)+1.4],source:CASCADE,pousse:TIGE,phare:[5,-74],moulin:[58.5,17],moulin2:[69.5,24.4],moulin3:[50,9.8],puits:[27,16.5],cercle:[-46.4,-34.2],
  fleur:[33,46.5],linge:[19.5,25.5],four:[35,25],canard:[-8,30.6],coquille:[-42,59.5],creux:[-59.5,1],clairiere:[-59.3,4.6],lanterne:[1.2,17],
  terriers:[-14,rive(-14)-6],ligne:[12,rive(12)-4.5],horloge:[13,23.5],atelier:[33,31.5],pot:[16.5,28.5],bocal:[36.4,33.2],
  ble1:[44,57],ble2:[29,58],ble3:[41.5,45],foin:[46.5,50.5],ruche:[37,62.5],epouvantail:[25.5,51.5],
  engrenages:[52,21.5],presse:[63.5,12],manivelle:[56,28],nenuphars:[-17,(()=>{let z=22;while(sol(-17,z)<.14)z+=.1;return z})()],ecluse:[-26,27.5],roseau:[1.5,28.5],
  bois:[-37,63],bernard:[-49.5,54],cadran:[-36.5,-32],echo:[-55.5,-27],resine:[-46.5,8],roue:[-6.5,-32.5],nid:[9.5,-19],pres:[10,-16.4],vase:[52,-35],
  conques:[-48.8,59.6],grotte:[-59.2,50.4],etoiles:[-38,-43.5],champis:[-61,5.4],lucioles:[-51,2.6],
  pommier:[5.5,-29.5],herisson:[6,-13.5],rochers:[56.5,-21.5],miroirs:[46,-41],ponton:[-54.4,61.6],ilot:[-52.1,75.2],optique:[9.7,-70.4]};

// ---- matières : deux tons à bord net, et la « vie » qui se répand ------------
export const U={temps:{value:0},zones:{value:Object.values(TABLEAUX).map(([x,z,r])=>new T.Vector3(x,z,1/(r*r)))},vies:{value:new Float32Array(11)},soir:{value:0},loin:{value:new T.Vector2(45,110)},brume:{value:new T.Color('#d9f0e4')},carte:{value:CARTE},lavis:{value:new T.Vector4(1,1,1,0)},tache:{value:new T.Vector3(0,0,1)}};
const rampe=(()=>{const n=64,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=255*lisse(.53,.57,i/(n-1));const t=new T.DataTexture(a,n,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
export const NOMS=Object.keys(TABLEAUX);
const PEINT={value:1};export const marque=()=>PEINT; // tout ce qui sert aux énigmes reste en couleur, même quand le lieu dort
export const eveil=(n,v)=>{U.vies.value[NOMS.indexOf(n)]=v}; // jusqu'où la couleur s'est répandue dans ce lieu
// chaque point de l'île appartient au lieu le plus proche ; la couleur y part du centre
const VIVANT=`uniform vec3 uZ[11];uniform float uV[11];
float vivant(vec2 p){vec2 w=p+vec2(sin(p.y*.55)+.4*sin(p.y*1.9+p.x),sin(p.x*.5+2.)+.4*sin(p.x*1.7-p.y))*.9;float m=1e9,d=0.,v=0.;
  for(int i=0;i<11;i++){vec2 e=w-uZ[i].xy;float q=dot(e,e),n=q*uZ[i].z;if(n<m){m=n;d=q;v=uV[i];}}
  return 1.-smoothstep(v-1.1,v,sqrt(d)+.5*sin(p.x*1.9)*sin(p.y*1.7)+.9*sin(p.x*.5)*sin(p.y*.43)+1.5);}
// la lumière du phare : un lavis d'une seule couleur (uLv : rouge, vert, bleu, force) posé sur le crayon autour d'un point (uTa : x, z, rayon)
uniform vec4 uLv;uniform vec3 uTa;
void lavis(vec2 p,inout vec3 c,inout float v){if(uLv.a<=0.)return;float t=uLv.a*(1.-v)*smoothstep(uTa.z,uTa.z-1.6,distance(p,uTa.xy)+.6*sin(p.x*1.3)*sin(p.y*1.1)+1.1*sin(p.x*.41+1.)*sin(p.y*.37));
  c=mix(c,uLv.rgb*(.62+.50*clamp(dot(c,vec3(.3,.59,.11)),0.,1.)),t);v=max(v,t);}
`;
const GLSL=VIVANT+`uniform float uT,uSoir;uniform vec2 uLoin;uniform vec3 uBrume;uniform sampler2D uCarte;varying vec3 vM;varying float vL;
vec2 hs(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i).x,hs(i+vec2(1.,0.)).x,f.x),mix(hs(i+vec2(0.,1.)).x,hs(i+1.).x,f.x),f.y);}
float br(vec2 p){return sin(p.x*1.7+1.)*sin(p.y*1.9)+.5*sin(p.x*4.1+p.y*3.2)+.25*sin(p.x*9.-p.y*7.);}
`;
// o : vie (croquis au crayon tant que l'eau n'est pas passée ; la « vie » voyage dans l'alpha), vent, pousse (0 : ne change pas, sinon taille à sec),
//     sol (peint le relief), flotte (monte et descend), dort (un sommeil : resté au crayon dans un lieu éveillé, jusqu'à ce qu'on le peigne du doigt),
//     horizon (0-1 : posé à l'horizon, hors de la brume)
// ce qui ne prend pas la lumière (le vitrail du phare) pâlit quand même avec la distance, comme tout le reste
export const palit=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uLoin:U.loin,uBrume:U.brume});
  s.vertexShader='varying float vBr;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBr=-mvPosition.z;');
  s.fragmentShader='varying float vBr;uniform vec2 uLoin;uniform vec3 uBrume;\n'+s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uBrume,.8*smoothstep(uLoin.x,uLoin.y,vBr));')};return m};
// un sommeil : t dit ce qui est déjà peint, sur un plan face à nous (o : son coin, x et y : ses côtés) ; tout : 1, plus rien ne dort
export const sommeil=()=>({t:{value:null},o:{value:new T.Vector3()},x:{value:new T.Vector3()},y:{value:new T.Vector3()},tout:{value:1}});
export function mat(couleur,o={}){
  const m=new T.MeshToonMaterial({color:couleur,gradientMap:rampe,vertexColors:!!o.vc,side:o.double?T.DoubleSide:T.FrontSide,emissive:o.lueur||0});
  if(o.map){m.map=o.map;m.alphaTest=.5}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uT:U.temps,uZ:U.zones,uV:U.vies,uSoir:U.soir,uLoin:U.loin,uBrume:U.brume,uCarte:U.carte,uLv:U.lavis,uTa:U.tache,uP:o.marque||{value:0}});if(o.dort)Object.assign(s.uniforms,{uDt:o.dort.t,uDo:o.dort.o,uDx:o.dort.x,uDy:o.dort.y,uDk:o.dort.tout});if(o.horizon)s.uniforms.uHz=o.horizon;
    s.vertexShader=GLSL+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=modelMatrix*instanceMatrix;
      #endif
      vec2 pied=mm[3].xz; vL=vivant(pied);
      ${o.pousse!==undefined?`transformed*=mix(${o.pousse.toFixed(2)},1.,vL*(1.+.25*sin(vL*3.1416)));`:''}
      ${o.vent?`{float hh=max(0.,position.y);float a=sin(uT*1.7+pied.x*.9+pied.y*.6)+.4*sin(uT*3.9+pied.x*2.);transformed.x+=vL*a*hh*hh*${o.vent.toFixed(3)};}`:''}
      ${o.flotte?`transformed.y+=vL*(${o.flotte===2?'.45+':''}.28*sin(uT*.6+pied.x));`:''}
      vM=(mm*vec4(transformed,1.)).xyz;`);
    s.fragmentShader='uniform float uP;'+(o.dort?'uniform sampler2D uDt;uniform vec3 uDo,uDx,uDy;uniform float uDk;':'')+(o.horizon?'uniform float uHz;':'')+GLSL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float lv=${o.dort?'max(uDk,texture2D(uDt,vec2(dot(vM-uDo,uDx),dot(vM-uDo,uDy))).r)':o.pied?'vL':'vivant(vM.xz+vec2(.35,-.5)*max(0.,vM.y-.8)*sin(vM.y*2.1+vM.x*1.3+1.))'};${o.marque?'lv=max(lv,uP);':''}
      ${o.sol?SOL:''}
`)
      .replace('#include <normal_fragment_begin>',o.brin?'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;':'#include <normal_fragment_begin>')
      .replace('#include <opaque_fragment>',`#include <opaque_fragment>
      float bru=smoothstep(uLoin.x,uLoin.y,vViewPosition.z);
      ${o.horizon?'gl_FragColor.rgb=mix(uBrume,gl_FragColor.rgb,uHz);':'gl_FragColor.rgb=mix(gl_FragColor.rgb,uBrume,min(.86,bru*.80+(1.-lv)*smoothstep(uLoin.x*.8,uLoin.x*1.15,vViewPosition.z)*.62));'} // au loin : un lavis pâle tant que rien n'est peint
      ${o.vie||o.sol?'lavis(vM.xz,gl_FragColor.rgb,lv);':''}
      gl_FragColor.a=${o.vie||o.sol?'lv':'1.'};`);
  };
  m.customProgramCacheKey=()=>JSON.stringify([o.vie,o.vent,o.pousse,o.pied,o.sol,!!o.map,o.flotte,o.brin,!!o.marque,!!o.dort,!!o.horizon]);
  return m;
}
const SOL=`
  vec3 Ng=normalize(cross(dFdx(vM),dFdy(vM)));float plat=abs(Ng.y);
  vec4 ct=texture2D(uCarte,(vM.xz-vec2(ORIG))/vec2(TAILLE));   // R chemin, G sous-bois, B prairie
  float b=br(vM.xz*.9)+.6*sin(vM.x*.31+1.)*sin(vM.z*.27);
  // des lavis larges et doux, et de près de petites touches de pinceau couchées dans l'herbe
  float large=vn(vM.xz*.16+3.),moyen=vn(vM.xz*.55+vec2(large*2.,7.)),lav=clamp(.5+1.15*(large*.55+moyen*.45-.5)+.10*smoothstep(-.05,.12,b),0.,1.);
  float pres=smoothstep(uLoin.x*.95,uLoin.x*.45,vViewPosition.z),brins=0.;
  if(pres>0.)for(int i=0;i<2;i++){vec2 g=vM.xz*vec2(2.3,1.35)+float(i)*vec2(.47,.61),ce=floor(g),h=hs(ce+float(i)*17.),q=fract(g)-.5-(h-.5)*.45;q.x+=q.y*(h.x-.5)*.9;
    brins+=(h.y>.5?1.:-1.)*step(h.x,.62)*smoothstep(1.,.55,length(q*vec2(11.-4.*q.y,2.9)));}
  brins*=pres;
  // sable : doré, mouillé au bord de l'eau, ridé par le vent, semé de grains
  vec3 sable=mix(vec3(.93,.75,.49),vec3(.99,.87,.64),lav);
  float ride=sin(vM.z*7.+3.2*vn(vM.xz*.6)*3.14+vM.x*1.1);
  sable*=1.-pres*.055*smoothstep(.55,.95,ride)*smoothstep(.35,.7,vn(vM.xz*.33+9.));
  {vec2 g=vM.xz*3.1,h=hs(floor(g));float d=length(fract(g)-.2-.6*h);sable=mix(sable,h.x>.5?vec3(1.,.95,.85):vec3(.72,.50,.36),pres*.7*step(.90,h.y)*smoothstep(.13,.09,d));}
  float mouille=vM.y+.035*sin(vM.x*2.+uT*.8)+.03*(moyen-.5);
  sable=mix(mix(vec3(.70,.52,.36),vec3(.78,.60,.42),lav),sable,smoothstep(.09,.17,mouille));
  sable=mix(sable,vec3(.90,.76,.56),.5*smoothstep(.02,.0,abs(mouille-.19)));
  // herbe : chaque lieu a la sienne
  vec3 herbe=mix(vec3(.23,.53,.20),vec3(.42,.72,.25),lav);
  herbe=mix(herbe,mix(vec3(.12,.40,.27),vec3(.23,.55,.28),lav),smoothstep(.40,.55,ct.g+.06*b));
  herbe=mix(herbe,mix(vec3(.47,.34,.61),vec3(.68,.51,.74),lav),smoothstep(.40,.55,ct.a+.06*b));
  float zj=exp(-dot(vM.xz-vec2(51.2,-30.5),vM.xz-vec2(51.2,-30.5))/372.),zv=exp(-dot(vM.xz-vec2(1.2,-22.),vM.xz-vec2(1.2,-22.))/253.);
  herbe=mix(herbe,mix(vec3(.15,.51,.45),vec3(.35,.71,.57),lav),smoothstep(.40,.55,zj+.06*b));
  herbe=mix(herbe,mix(vec3(.53,.76,.35),vec3(.84,.86,.30),lav),smoothstep(.40,.55,ct.b+.06*b)*.75);
  herbe*=1.+brins*vec3(.13,.10,.12);
  {vec2 g=vM.xz*2.7,h=hs(floor(g)+5.);float d=length((fract(g)-.25-.5*h)*vec2(1.,1.25));herbe=mix(herbe,mix(vec3(.96,.62,.72),vec3(1.,.85,.87),h.x),smoothstep(.45,.6,zv+.06*b)*step(vM.y,4.)*step(.45,h.y)*smoothstep(.17,.13,d));} // pétales tombés sous les cerisiers
  float lis=b*.08+(vM.y-.50)+brins*.05;
  vec3 c=mix(sable,herbe,smoothstep(.0,.04,lis));
  c*=1.-.16*smoothstep(.0,.03,lis)*smoothstep(.13,.03,lis);
  // chemin : terre claire, bords foncés et mangés par l'herbe, cailloux
  float ch=ct.r+.045*b+brins*.05;
  vec3 terreC=mix(vec3(.85,.67,.45),vec3(.96,.83,.61),lav);
  {vec2 g=vM.xz*vec2(2.1,2.6),h=hs(floor(g)+31.);float d=length((fract(g)-.3-.4*h)*vec2(1.,1.4));terreC=mix(terreC,h.x>.4?vec3(.99,.92,.78):vec3(.70,.51,.38),pres*step(.80,h.y)*smoothstep(.24,.19,d));}
  terreC*=1.-.17*smoothstep(.64,.52,ch);
  c=mix(c,terreC,smoothstep(.49,.53,ch)*step(.4,vM.y));
  // falaise : de grands pans verticaux, fendus, plus chauds en haut, moussus au pied
  float frange=HAUTEUR-.55-.34*abs(sin(vM.x*3.3+vM.z*2.1))-.18*abs(sin(vM.x*7.1-vM.z*4.));
  float falaise=max(step(plat,.45)*step(.62,vM.y),step(4.8,vM.y)*step(vM.y,frange)*step(plat,.9));
  if(falaise>0.){
    float su=(abs(Ng.z)>abs(Ng.x)?vM.x:vM.z)+.55*(vn(vec2(vM.y*.8,vM.x*.2))-.5),co=su*.82+.35*sin(su*1.3),ic=floor(co),fc=fract(co);
    float hy=vM.y*.42+hs(vec2(ic,3.)).x*4.+.35*(fc-.5),iy=floor(hy),fy=fract(hy);vec2 h=hs(vec2(ic,iy));
    float ton=.30+.45*h.x+.25*smoothstep(1.,8.,vM.y)-.30*step(fc,.30+.18*h.y);
    vec3 roche=mix(vec3(.50,.29,.33),vec3(.90,.65,.52),clamp(ton+.35*(moyen-.5),0.,1.));
    float fente=max(smoothstep(.055,.02,min(fc,1.-fc)),.7*smoothstep(.07,.02,min(fy,1.-fy))*step(.35,h.y));
    roche=mix(roche,vec3(.36,.20,.27),fente*.75);
    roche=mix(roche,mix(vec3(.30,.48,.22),vec3(.52,.68,.30),lav),smoothstep(2.6,.8,vM.y+1.6*moyen)*.75);
    c=mix(c,roche,falaise*step(vM.y,frange));
    c=mix(c,herbe*.72,falaise*step(frange-.2,vM.y)*step(vM.y,frange));}
  diffuseColor.rgb=c;`
  .replace('ORIG',`${G.x0.toFixed(1)},${G.z0.toFixed(1)}`).replace('TAILLE',`${((G.nx-1)*G.p).toFixed(3)},${((G.nz-1)*G.p).toFixed(3)}`).replace('HAUTEUR',HAUT.toFixed(2));

// ---- pose ------------------------------------------------------------------
export const ombre=(o,r=true)=>{o.traverse?.(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=r}});return o};
export const pose=(g,m,p,r,s)=>{const o=new T.Mesh(g,m);o.applyMatrix4(M4(p,r,s));return ombre(o)};

// ---- la mer -----------------------------------------------------------------
const CIEL={hautJ:'#4fb4dc',basJ:'#d9f0e4',hautS:'#2b2a63',basS:'#ff9d6b',merJ:'#1186b4',coteJ:'#4fd3c4',merS:'#28347c',coteS:'#5d7fb8'};
const uC={};for(const k in CIEL)uC[k]={value:new T.Color(CIEL[k])};
function mer(){
  const hf=new Uint16Array(G.h.length).map((_,i)=>T.DataUtils.toHalfFloat(G.h[i]));
  const t=new T.DataTexture(hf,G.nx,G.nz,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  const m=new T.ShaderMaterial({uniforms:{...uC,uT0:U.temps,uSoir:U.soir,uH:{value:t},uLoin:U.loin,uZ:U.zones,uV:U.vies,uLv:U.lavis,uTa:U.tache},
    vertexShader:`varying vec3 v;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;vec4 c=viewMatrix*w;vD=-c.z;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`precision highp float;varying vec3 v;varying float vD;uniform float uT0,uSoir;float uT;${VIVANT}uniform sampler2D uH;uniform vec2 uLoin;uniform vec3 merJ,coteJ,merS,coteS,basJ,basS;
    vec2 ha(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
    float cel(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(uT*.7+6.28*ha(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
    void main(){
      // la mer vit toujours ; le lac et les rivières attendent leur lieu
      float bord=length((v.xz/1.22+vec2(0.,2.))/vec2(67.,75.)),large=smoothstep(.84,.90,bord);
      float vv=max(vivant(v.xz),smoothstep(.86,.92,bord));uT=uT0*step(.5,vv);
      vec2 q=(v.xz-vec2(${G.x0.toFixed(1)},${G.z0.toFixed(1)}))/vec2(${((G.nx-1)*G.p).toFixed(2)},${((G.nz-1)*G.p).toFixed(2)});
      float dans=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
      float prof=dans>0.?-texture2D(uH,q).r:3.;
      prof+=.05*sin(v.x*2.1+uT*.9)+.05*sin(v.z*2.6-uT*.7);
      vec3 mer=mix(merJ,merS,uSoir),cote=mix(coteJ,coteS,uSoir);
      vec3 c=mix(cote,mer,smoothstep(.25,2.3,prof));
      c=mix(cote*1.14,c,step(.42+.06*sin(v.x*3.+uT),prof));
      float loin=smoothstep(uLoin.x,uLoin.y*1.25,vD);
      float r=cel(v.xz*vec2(.62,1.25)+vec2(uT*.05,0.)+.35*sin(v.zx*1.7+uT*.4));
      c+=(1.-loin)*smoothstep(.16,.02,r)*mix(.10,.05,uSoir)*smoothstep(.3,1.2,prof+.55*(1.-large));
      vec3 ec=mix(vec3(1.,1.,.95),vec3(1.,.83,.78),uSoir);
      float vague=fract(uT*.16+.08*sin(v.x*.8+v.z*.5));
      c=mix(c,ec,step(prof,.09+.04*sin(v.x*6.+v.z*5.+uT*1.3)));
      float l=abs(prof-(.72-.62*vague));c=mix(c,ec,step(l,.055*(1.-vague)+.012)*.85*step(.05,vague)*large); // les vagues roulent sur la plage, pas dans le lac ni les rivières
      float s=step(.985,sin(v.x*1.4+uT*.6+sin(v.z*3.))*sin(v.z*5.2-uT*.9));c=mix(c,ec,s*(1.-loin)*.8*step(1.2,prof));
      c=mix(c,mix(basJ,basS,uSoir),loin);
      lavis(v.xz,c,vv);gl_FragColor=vec4(c,vv);
      #include <colorspace_fragment>
    }`});
  const o=new T.Mesh(new T.PlaneGeometry(1800,1800).rotateX(-Math.PI/2),m);o.position.z=-60;return o;
}
function ciel(){
  return new T.Mesh(new T.SphereGeometry(400,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...uC,uSoir:U.soir},
    vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform float uSoir;uniform vec3 hautJ,basJ,hautS,basS;void main(){float k=smoothstep(0.,.30,v.y);vec3 c=mix(mix(basJ,hautJ,k),mix(basS,hautS,smoothstep(0.,.24,v.y)),uSoir);
      vec2 g=floor(v.xy*160.);float e=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);c+=step(.990,e)*smoothstep(.46,.20,length(fract(v.xy*160.)-.5)*(1.+60.*(1.-e)))*uSoir*smoothstep(.09,.2,v.y);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));
}
const eau=(alpha,frag)=>new T.ShaderMaterial({transparent:alpha,side:T.DoubleSide,uniforms:{uT:U.temps,uSoir:U.soir,uLoin:U.loin,uBrume:U.brume},vertexShader:`varying vec2 u;varying float vD;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;varying float vD;uniform float uT,uSoir;uniform vec2 uLoin;uniform vec3 uBrume;void main(){${frag}
  c.rgb*=mix(vec3(1.),vec3(.55,.55,.85),uSoir);c.rgb=mix(c.rgb,uBrume,.9*smoothstep(uLoin.x,uLoin.y,vD));gl_FragColor=c;
  #include <colorspace_fragment>
}`});


export function monde(scene){
  const r=alea(11),W={obstacles:[]},blocs=[];
  const bloque=(l,k,c=0)=>l.forEach(o=>W.obstacles.push([o[0],o[1],o[2]*k+c]));

  // relief, découpé en dalles pour ne dessiner que ce qui se voit
  {const m=mat('#fff',{sol:1}),D=55;for(let J=0;J<G.nz-1;J+=D)for(let I=0;I<G.nx-1;I+=D){
    const w=Math.min(D,G.nx-1-I),q=Math.min(D,G.nz-1-J),P=[],N=[],X=[],h=(i,j)=>G.h[Math.min(G.nz-1,Math.max(0,j))*G.nx+Math.min(G.nx-1,Math.max(0,i))];let haut=-9;
    for(let j=0;j<=q;j++)for(let i=0;i<=w;i++){const a=I+i,b=J+j,y=h(a,b);haut=Math.max(haut,y);P.push(G.x0+a*G.p,y,G.z0+b*G.p);const nx=h(a-1,b)-h(a+1,b),nz=h(a,b-1)-h(a,b+1),l=Math.hypot(nx,2*G.p,nz);N.push(nx/l,2*G.p/l,nz/l);if(i<w&&j<q){const k=j*(w+1)+i;X.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2)}}
    if(haut<-.9)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(X);const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=haut>3;scene.add(o)}}
  scene.add(mer());W.ciel=ciel();scene.add(W.ciel);

  // lumière : l'ombre portée suit l'héroïne
  const soleil=new T.DirectionalLight('#fff1d2',2.5);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);
  Object.assign(soleil.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:75});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.06;soleil.shadow.radius=2;
  const ambiance=new T.HemisphereLight('#a9c4ff','#c98fb0',1.75);scene.add(soleil,soleil.target,ambiance);
  // calée sur sa propre grille, vue depuis le soleil : les bords d'ombre ne grouillent pas quand on marche
  const VS=new T.Vector3(-18,30,18),oZ=VS.clone().normalize(),oX=new T.Vector3(0,1,0).cross(oZ).normalize(),oY=oZ.clone().cross(oX),cible=new T.Vector3();
  W.suit=(x,z,k=1)=>{const p=38*k/2048;cible.set(x,0,z);const a=cible.dot(oX),b=cible.dot(oY);cible.addScaledVector(oX,Math.round(a/p)*p-a).addScaledVector(oY,Math.round(b/p)*p-b);
    if(k!==W.k){W.k=k;const s=19*k;Object.assign(soleil.shadow.camera,{left:-s,right:s,top:s,bottom:-s,far:75+90*(k-1)});soleil.shadow.camera.updateProjectionMatrix()}
    soleil.target.position.copy(cible);soleil.position.copy(cible).addScaledVector(VS,k>1?3:1)};
  const cyl2=(a,b,h)=>fond([[cyl(a,b,h,5),['#5f3a2c','#a8714a'],[0,h/2,0]]]);
  const J=['#fff1d2','#a9c4ff','#c98fb0'].map(c=>new T.Color(c)),S=['#ffb988','#9b9cf0','#c58ac0'].map(c=>new T.Color(c));
  W.soir=k=>{U.soir.value=k;U.brume.value.lerpColors(uC.basJ.value,uC.basS.value,k);soleil.color.lerpColors(J[0],S[0],k);soleil.intensity=2.5-.8*k;ambiance.color.lerpColors(J[1],S[1],k);ambiance.groundColor.lerpColors(J[2],S[2],k);ambiance.intensity=1.75-.1*k};

  // semis : une grille secouée, rangée par blocs de 16 pour ne dessiner que les alentours
  const sema=(pas,test,a,b)=>{const l=[];for(let z=-97;z<95;z+=pas)for(let x=-86;x<86;x+=pas){const X=x+r()*pas,Z=z+r()*pas,q=r(),t=r(),o=r()*6.3;if(sol(X,Z)>.12&&test(X,Z,q))l.push([X,Z,a+(b-a)*t,o])}return l};
  // g : la forme de près, ou [près, loin] ; de loin (et sur la carte) c'est la version légère qui sert
  const semer=(g,m,l,y=0,portee=true,vue=92,net=46)=>{const G=Array.isArray(g)?g:[g],c={};for(const o of l)(c[Math.floor(o[0]/16)+','+Math.floor(o[1]/16)]??=[]).push(o);
    for(const k in c){const q=c[k],M=q.map(e=>M4([e[0],(e[4]??sol(e[0],e[1]))+y,e[1]],[e[5]||0,e[3],e[6]||0],e[7]?[e[2],e[2]*e[7],e[2]]:e[2])),x=q.reduce((s,e)=>s+e[0],0)/q.length,z=q.reduce((s,e)=>s+e[1],0)/q.length;
      const O=G.map(h=>{const o=new T.InstancedMesh(h,m,q.length);M.forEach((e,i)=>o.setMatrixAt(i,e));o.computeBoundingSphere();o.boundingSphere.radius+=1;o.castShadow=portee;o.receiveShadow=true;scene.add(o);return o});blocs.push([O,x,z,vue,net])}};
  // (x, z) : ce que l'on regarde ; k : recul de la carte ; (a, b) : où est l'œil
  W.tri=(x,z,k,a=x,b=z+26,champ=k)=>{for(const[O,u,v,vue,net]of blocs){const d=Math.hypot(u-x,v-z),vu=vue<50?k<1.5&&d<vue:d<vue*champ,loin=O.length>1&&(k>1.3||Math.hypot(u-a,v-b)>net);O[0].visible=vu&&!loin;if(O[1])O[1].visible=vu&&loin}};
  const LARGE={terriers:2.6,ruche:3.8,echo:2.4,engrenages:1.8,horloge:1,atelier:1,ecluse:1.8,foin:.6,resine:.8,roue:.8,conques:2.6,grotte:2.4,etoiles:2.6,champis:2.6,lucioles:2.6,pommier:1.2,herisson:.4,rochers:2.8,miroirs:3.4,vase:1}; // place à laisser autour des grandes énigmes
  const libre=(x,z,m=1)=>Object.entries(LIEUX).every(([n,[a,b]])=>Math.hypot(a-x,b-z)>m+(LARGE[n]||0));
  const loinDe=(l,x,z,m)=>l.every(n=>Math.hypot(LIEUX[n][0]-x,LIEUX[n][1]-z)>m);
  const terre=(x,z,p=.55)=>sol(x,z)>.55&&pente(x,z)<p&&!surPont(x,z)&&PONTS.every(q=>Math.hypot(q[0]-x,q[1]-z)>4.2);
  const cap=(x,z)=>sol(x,z)>5;
  const maisons=[[18.2,14.8,.5,1.15,'#fff0d8','#e8604c'],[26.2,15.6,-.6,1.05,'#ffe1c4','#3f8fae'],[17.6,8.8,.75,1.0,'#f7e6f0','#8a6fc0'],[26.4,8.6,-.55,1.25,'#fff0d8','#e09a3a'],[21.6,6.2,.05,.95,'#e6f0e4','#d9566b'],[13.4,12.0,.6,.95,'#ffe9cf','#4f9a6a'],[31.2,11.4,-.7,1.1,'#fbeee0','#e8604c'],[15.4,2.8,.3,1.05,'#ffe1c4','#3f8fae'],[29.0,3.0,-.35,.9,'#f7e6f0','#e09a3a']].map(([x,z,...q])=>[x*E,z*E,...q]);
  const moulins=[LIEUX.moulin,LIEUX.moulin2,LIEUX.moulin3];
  const bati=(x,z,m)=>maisons.every(q=>Math.hypot(q[0]-x,q[1]-z)>m)&&moulins.every(q=>Math.hypot(q[0]-x,q[1]-z)>m);
  // rien de haut juste devant les grandes énigmes, arbre creux, pommier, balance… : on doit les voir, et l'héroïne aussi
  const cache=(x,z)=>[[...LIEUX.creux,2.7],[...LIEUX.resine,2.7],[...LIEUX.lucioles,4],[...LIEUX.pommier,2.6],[...LIEUX.herisson,2],[...LIEUX.rochers,3.4],[...LIEUX.miroirs,4],[...LIEUX.ruche,8,15]].some(([a,b,l,d=10])=>Math.abs(x-a)<l&&z>b-1&&z<b+d);
  const pousseLa=(x,z,c,m,b)=>terre(x,z)&&loinChemin(x,z)>c&&libre(x,z,m)&&bati(x,z,b)&&Math.hypot(x-LIEUX.cercle[0],z-LIEUX.cercle[1])>6.6;

  // arbres : ronds, en fleurs autour du lac, sapins au nord
  const pres=(x,z,a,b,d)=>Math.hypot(x-a,z-b)<d;
  const bois=sema(2.7,(x,z,q)=>!cache(x,z)&&foret(x,z)>.36&&pousseLa(x,z,1.15,2.3,3)&&!pres(x,z,-55,6.6,3.4)&&q<.9,1.3,2.3);
  const epars=sema(5,(x,z,q)=>{const v=verger(x,z);return!cache(x,z)&&foret(x,z)<.32&&prairie(x,z)<.5&&lande(x,z)<.45&&jardin(x,z)<.5&&z<66&&sol(x,z)>.72&&pousseLa(x,z,1.5,2.8,3.4)&&(v>.4?q<.95:q<.42)&&!(cap(x,z)&&z>-76&&Math.abs(x-5)<4.5)},1.2,2.0);
  const fl=epars.filter(o=>!cap(o[0],o[1])&&(verger(o[0],o[1])>.4||Math.hypot((o[0]+12.2)/23,(o[1]-15.9)/18)<1)),pin=epars.filter(o=>!fl.includes(o)&&(o[1]<-24||cap(o[0],o[1]))),rd=[...bois,...epars.filter(o=>!pin.includes(o)&&!fl.includes(o))];
  const tr={vc:1,vie:1,pied:1},fe={vc:1,vie:1,vent:.012,pousse:.74,pied:1,brin:1,double:1},plein={...tr,double:1};
  semer([tronc(),cyl2(.10,.13,1.3)],mat('#fff',tr),[...rd,...fl],-.06);semer(arbre(),mat('#fff',fe),rd,-.06,true,92,54);semer(cerisier(),mat('#fff',fe),fl,-.06,true,92,54);semer([sapin(),sapinLoin()],mat('#fff',{...plein,vent:.006,pousse:.74}),pin,-.05);
  bloque(rd,.18,.12);bloque(fl,.18,.12);bloque(pin,.3);
  // champignons géants dans la forêt
  const ch=sema(2.9,(x,z,q)=>!cache(x,z)&&foret(x,z)>.40&&pousseLa(x,z,.95,1.9,3)&&rd.every(o=>Math.hypot(o[0]-x,o[1]-z)>1.0)&&q<.62,.55,2.0);
  [['#e4574c','#ff9a80','#fff4e2'],['#7a5fc4','#c9a8f0','#ffe1f0']].forEach((c,k)=>semer([champignon(k,c),champignon(k,c,false)],mat('#fff',{...plein,pousse:.8}),ch.filter((_,i)=>i%2===k),0,true,92,38));bloque(ch,.2,.05);
  // fleurs géantes de la prairie, plus hautes que l'héroïne
  const gg=sema(2.2,(x,z,q)=>dans('prairie',x,z,.9)>.45&&pousseLa(x,z,1.05,1.8,2.9)&&q<.62,.75,1.35);
  [['#ff9a3d','#ffd27a','#7a4226'],['#e8453c','#ff9a7d','#ffd95a'],['#8a5be0','#d9bcff','#ffe27a']].forEach((c,k)=>semer([geante(k,c),geanteLoin(k,c)],mat('#fff',{vc:1,vie:1,vent:.02,pousse:.55,pied:1,brin:1,double:1}),gg.filter((_,i)=>i%3===k).map(o=>[o[0],o[1],o[2],(o[3]-3.15)*.22]),0,true,92,42));bloque(gg,0,.12);
  // palmiers des plages du sud
  const palm=sema(4.6,(x,z,q)=>!cache(x,z)&&(z>42&&sol(x,z)<.6||dans('crique',x,z)>.42)&&sol(x,z)>.28&&loinChemin(x,z)>1.6&&libre(x,z,2.8)&&q<.62,.95,1.35);
  semer([stipe(),stipeLoin()],mat('#fff',{vc:1,vent:.004,vie:1,pied:1,double:1}),palm,-.05);semer([palmier(),palmierLoin()],mat('#fff',{vc:1,vie:1,vent:.0045,double:1,pied:1,brin:1}),palm,-.05);bloque(palm,0,.24);
  // buissons, rochers, pitons en mer
  const bu=sema(3.1,(x,z,q)=>pousseLa(x,z,1.1,1.6,2.4)&&[...rd,...fl,...pin,...gg].every(o=>Math.hypot(o[0]-x,o[1]-z)>.95)&&q<.55,.26,.58);
  {const B=[[0,.34,0,.58],[.52,.22,.12,.44],[-.47,.24,.17,.42],[.10,.24,-.40,.40]],m=mat('#fff',{vc:1,vie:1,pousse:.62,vent:.02,pied:1,brin:1,double:1}),loin=masse(B,VERTS);
   [{graine:4},{graine:5,baies:['#c23f33','#ff7d6b']},{graine:6,pistil:'#ffd95a',tons:['#2f6a3a','#5aa843','#f7d6e6','#ffffff']}].forEach(({tons=VERTS,...o},k)=>semer([feuillage(B,tons,{par:20,taille:.27,...o}),loin],m,bu.filter((_,i)=>[0,0,1,0,2][i%5]===k),0,true,60,38))}bloque(bu,.95);
  // coquillages géants de la crique
  {   const co=sema(4.6,(x,z,q)=>dans('crique',x,z)>.40&&sol(x,z)>.15&&loinChemin(x,z)>1.3&&palm.every(o=>Math.hypot(o[0]-x,o[1]-z)>1.6)&&PONTS.every(p=>Math.hypot(p[0]-x,p[1]-z)>4)&&pente(x,z)<.5&&loinDe(['conques'],x,z,6)&&loinDe(['grotte'],x,z,5.2)&&q<.6,.7,1.7),m=mat('#fff',plein);
   semer([conque(),conque(undefined,false)],m,co.filter((_,i)=>i%2),-.05,true,92,38);semer(peigne(),m,co.filter((_,i)=>i%2===0).map(o=>[o[0],o[1],o[2],(o[3]-3.15)*.2]),-.05);bloque(co,.6,.1)}
  const RO=rochers(),mr=mat('#fff',plein),semerR=(R,l,y,m=mr)=>R.forEach((g,k)=>semer(g,m,l.filter((_,i)=>i%R.length===k),y));
  const ro=sema(3.6,(x,z,q)=>loinChemin(x,z)>1.3&&libre(x,z,1.8)&&bati(x,z,2.6)&&pente(x,z)<.7&&!surPont(x,z)&&Math.hypot(x-LIEUX.cercle[0],z-LIEUX.cercle[1])>6.4&&q<.17,.22,.6);semerR(RO,ro,.06);bloque(ro,.9);
  semerR([3,7,19].map(g=>pierre(g,{n:30,mousse:'#86b04c'})),[[-70,-14,2.4,1,.6,0,0,1.8],[-72,-4,1.4,2,.3,0,0,2],[69,-10,2.6,0,.6,0,0,1.9],[71,6,1.5,4,.3,0,0,1.6],[63,44,1.8,2,.3,0,0,1.7],[-28,74,1.6,3,.2,0,0,1.4],[-34,72,.9,1,0],[34,70,1.3,2,0,0,0,1.5],[46,-68,2.6,0,.6,0,0,2],[-34,-72,2.2,3,.5,0,0,2],[12,78,.8,2,0]].map(([x,z,...q])=>[x*E,z*E,...q]),0);
  // herbes et fleurs
  const pre=(x,z)=>pousseLa(x,z,.62,.9,1.7)&&sol(x,z)>.6;
  const he=v=>mat('#fff',{vc:1,vie:1,vent:v,pousse:.7,double:1,pied:1,brin:1}),herbe=[touffe(),touffeLoin()],bruyere=['#5a3a7a','#8f5fb8','#d9b0e6'],bru=[touffe(bruyere,7),touffeLoin(bruyere)];
  semer(herbe,he(.5),sema(.85,(x,z,q)=>pre(x,z)&&lande(x,z)<.45&&bruit(x*.8,z*.8)>-.05&&q<.55,.9,1.8),0,false,38);
  semer(bru,he(.4),sema(.8,(x,z,q)=>pre(x,z)&&lande(x,z)>.45&&bruit(x*.8,z*.8)>-.15&&q<.6,.9,1.6),0,false,38);
  const fs=sema(1.2,(x,z,q)=>pre(x,z)&&foret(x,z)<.6&&q<.24+.3*lisse(-.1,.4,bruit(x*.4+3,z*.4)),1,1.8);
  [[1,'#e8453c','#ff8a6b','#4a2436'],[0,'#fff0e0','#ffffff','#ffb92e'],[2,'#8a5fe0','#d9bcff','#fff']].forEach((c,n)=>semer(fleurette(...c),mat('#fff',{vc:1,pousse:0,vent:.4,pied:1,brin:1,double:1}),fs.filter((_,i)=>i%3===n),0,false,38));
  // nénuphars sur le lac
  {const l=[];for(let i=0;i<320&&l.length<64;i++){const x=-28+31*r(),z=4+24*r();if(sol(x,z)<-.55&&!(Math.abs(x-LIEUX.nenuphars[0])<3.6&&z>LIEUX.nenuphars[1]-13)&&l.every(o=>Math.hypot(o[0]-x,o[1]-z)>1.05))l.push([x,z,.6+.6*r(),r()*6.3,.05])}
   const m=mat('#fff',{vc:1,pied:1,vie:1,double:1,brin:1});semer(feuilleEau(),m,l,0,false);semer(lotus(),m,l.filter((_,i)=>i%2),0,false)}

  W.semis={palm,rd,fl,pin,ch,gg,bu,ro};
  // ponts de bois
  PONTS.forEach(([a,b,o,l],i)=>scene.add(pose(ponton(l,i+1),mat('#fff',{vc:1,vie:1,double:1}),[a,0,b],[0,-o,0])));

  // le hameau : maisons un peu de travers
  maisons.forEach(([x,z,a,k,mur,toit],i)=>{scene.add(pose(maison([0,1,2,0,1,2,1,0,2][i],mur,toit,i+1),mat('#fff',{vc:1,vie:1,double:1}),[x,sol(x,z)-.08,z],[0,a,0],k*1.12));W.obstacles.push([x,z,1.28*k])});
  // le puits, au milieu
  {const[x,z]=LIEUX.puits,r=alea(12);scene.add(W.puits=pose(fond([[cyl(.52,.58,.6,18),'#8f6f70',[0,.28,0]],...Array.from({length:27},(_,i)=>{const h=Math.floor(i/9),a=(i%9+.5*(h%2))*.698;return[boule(.19,7,5),mele('#b08a88','#ecd6cc',r()),[.52*sin(a),.12+.19*h,.52*cos(a)],[0,a,0],[1.05,.52,.55]]}),[new T.TorusGeometry(.54,.085,8,22),['#c9a49a','#f2dcd0'],[0,.62,0],[1.57,0,0]],[cyl(.46,.46,.02,18),'#2f6f92',[0,.5,0]],...[-1,1].map(s=>[cone([[s*.52,.5,0],[s*.5,1.1,0],[s*.5,1.72,0]],[.065,.05,.055],7,5),['#6b4432','#a8714a']]),[cyl(.045,.045,1.1,8),'#8a5a3c',[0,1.35,0],[0,0,1.57]],
    ...toitPointu({R:1.0,h:.72,y:1.62,rangs:3,tons:['#d9503f','#f2806a'],large:.24}).map(([g,c,p])=>[g,c,p,[0,0,0],[1.05,1,.85]])]),mat('#fff',{vc:1,vie:1,double:1,marque:marque()}),[x,sol(x,z)-.04,z],[0,.25,0]));W.obstacles.push([x,z,.62])}

  // le moulin sur la colline
  const ailes=[];W.moulins=[];W.moulin=a=>ailes.forEach((o,i)=>o.rotation.z=a*(1-.2*i)+i+.35);
  for(const[x,z]of moulins){const g=new T.Group();g.scale.setScalar(1.25);g.position.set(x,sol(x,z)-.1,z);const m=mat('#fff',{vc:1,vie:1,double:1,marque:marque()});
   g.add(pose(moulin(),m));
   // au premier moulin, une aile a perdu sa toile
   const L=[[boule(.16,10,8),['#c23f33','#ff8a7a']]],un=!ailes.length;for(let i=0;i<4;i++)L.push(...aile(i*1.571,!un||i!==3));if(un){W.toile=ombre(new T.Mesh(fond(voile(3*1.571,['#ffcf8a','#fff4e2'])),mat('#fff',{vc:1,pied:1,double:1})));
    // les points de laine rouge qui la tiennent
    W.couture=new T.Mesh(fond([...[0,1,2,3,4,5,6,7].flatMap(i=>[[.62+.2*i,.06],[.62+.2*i,.41]]),[.56,.24],[2.1,.24]].map(([u,v],i)=>[new T.BoxGeometry(.045,.12,.04),'#e2473d',[v,-u,.135],[0,0,i<16?Math.PI/2+.5:.5]])),mat('#fff',{vc:1}));W.toile.add(W.couture)}
   const ai=pose(fond(L),mat('#fff',{vc:1,vie:1,pied:1,double:1,marque:marque()}),[0,2.75,1.3]);if(!ailes.length)ai.add(W.toile);g.add(ai);ailes.push(ai);W.moulins.push(g);scene.add(g);W.obstacles.push([x,z,1.75])}

  // le cercle de pierres
  {const[x,z]=LIEUX.cercle,l=[];for(let i=0;i<9;i++){const a=.5+i*.66;if(Math.abs(a-1.57)<.4)continue;l.push([x+4.9*cos(a),z+4.4*sin(a),.60+.12*r(),a,undefined,.07*sin(i*5),.09*sin(i*3),2.9+.7*sin(i*2.3)])}
   const ME=menhirs();semerR(ME,l,1.0,mat('#fff',{...plein,flotte:2}));bloque(l,1);
   const q=sema(5.2,(X,Z,k)=>lande(X,Z)>.42&&Math.hypot(X-x,Z-z)>7.5&&loinDe(['etoiles'],X,Z,5)&&loinChemin(X,Z)>1.5&&terre(X,Z)&&k<.55,.3,.6).map((o,i)=>[...o,undefined,.1*sin(i*5),.12*sin(i*3),2.2+1.3*sin(i*2.3)]);semerR(ME,q,.5);bloque(q,1);
   scene.add(W.autel=pose(fond([[cyl(1.0,1.1,.26,24),'#b9a0c4',[0,.1,0]],[new T.TorusGeometry(.62,.045,6,30),'#ffd95a',[0,.24,0],[1.57,0,0]],[new T.TorusGeometry(.30,.045,6,24),'#ffd95a',[0,.24,0],[1.57,0,0]],[boule(.1,10,6),'#ffd95a',[0,.24,0]]]),mat('#fff',{vc:1,vie:1,marque:marque()}),[x,sol(x,z),z]));W.obstacles.push([x,z,1.15])}

  // rochers flottants, avec leur arbre et leurs racines
  {const f=[[29,-37,1.9,.4,8.4],[46,-34,2.3,2,9.4],[51,-24,1.6,1,6.6],[34,-20,1.3,4,6.2],[43,-17,1.0,3,5.4],[56,-32,1.2,5,8.2],[29,-30,1.0,2,8.6],[40,-41,1.5,.8,10.6],[-13,10,1.5,1.2,6.6],[-27,-40,1.4,2,8.4],[-52,-28,1.2,3,7.4],[-3,-8,1.1,.3,6.6]].map(([x,z,...q])=>[x*E,z*E,...q]);
   semer([ileVolante(),ileVolante(3,false)],mat('#fff',{vc:1,vie:1,pied:1,flotte:1,brin:1,double:1}),f)}

  // arches de pierre du jardin suspendu
  {const a=arche();
   for(const[x,z,o,k]of[[46.8,-25.4,-.62,1.15],[40.3,-32.5,1.2,1.0],[60,-33,-.5,1.5],[45.1,-17.7,.4,.95],[55,-41,.5,1.2]]){scene.add(pose(a,mat('#fff',{vc:1,vie:1,brin:1,double:1}),[x,sol(x,z)-.35,z],[0,o,0],k));for(const s of[-1,1])W.obstacles.push([x+s*3.1*k*cos(o),z-s*3.1*k*sin(o),.75*k])}}

  // cascade : de la falaise au bassin où naît la rivière
  {const[x,z]=LIEUX.source,pts=[];let zz=z-4;while(zz<z+.5){pts.push([Math.max(.02,sol(x,zz)),zz]);zz+=.1}
   const P=[],uv=[],I=[],n=6;let L=0;pts.forEach(([h,q],i)=>{if(i)L+=Math.hypot(h-pts[i-1][0],.1);const t=i/pts.length,w=1.05+.75*t;for(let j=0;j<=n;j++){const u=j/n*2-1;P.push(x+u*w,h+.10+.16*(1-u*u),q+.12+.30*(1-u*u));uv.push(j/n,L/1.4)}if(i)for(let j=0;j<n;j++){const b=(n+1)*i+j,a=b-n-1;I.push(a,b,a+1,a+1,b,b+1)}});
   const g=new T.BufferGeometry(),fin=(L/1.4).toFixed(2);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);
   scene.add(new T.Mesh(g,eau(false,`float w=u.x*9.+.35*sin(u.y*1.7+u.x*5.),f=sin(w*2.1+sin(u.y*.9-uT*2.2+floor(w)*1.7)*.9)*.5+.5*sin(u.y*(1.7+.4*sin(floor(w)*3.))-uT*6.+floor(w)*2.4);
      vec3 q=mix(vec3(.16,.55,.74),vec3(.44,.80,.88),smoothstep(-.5,.1,f));q=mix(q,vec3(.90,.98,1.),smoothstep(.22,.34,f));
      float b=abs(u.x-.5)*2.+.12*sin(u.y*5.-uT*5.);q=mix(q,vec3(.96,1.,1.),max(smoothstep(.80,.88,b),max(smoothstep(${fin}-1.3,${fin}-.6,u.y+.35*sin(u.x*17.+uT*3.)),smoothstep(1.9,1.2,u.y+.2*sin(u.x*23.)))));vec4 c=vec4(q,1.);`)));
   // l'écume bouillonne au pied
   {const e=[];for(let i=0;i<11;i++)e.push([x+(i/10-.5)*3.9,z+.35+.35*sin(i*2.3),.20+.13*r(),i,.03]);semer(boule(1,9,6),mat('#f2fbfa',{vie:1,pied:1,flotte:1}),e.map(o=>[...o,0,0,.7]),-.02,false)}
   const l=[];for(let i=0;i<9;i++){const a=-.35-i*.32;if(Math.abs(cos(a))<.42)continue;l.push([x+2.5*cos(a),z+1.6*sin(a)+.1,.42+.2*r(),a])}semerR(RO,l,.05);bloque(l,1)}

  // la falaise : contreforts et éboulis au pied, l'herbe qui retombe en haut
  {const pi=[],co=[],fr=[],ray=(t,c)=>{const u=sin(t)*29,v=cos(t)*20;let k=1.2;while(k>.6&&capD((4+u*k)*E,(-54+v*k)*E)>c)k-=.004;return[(4+u*k)*E,(-54+v*k)*E,Math.atan2(u/841,v/400)]};
   const ok=(x,z,m)=>Math.abs(x-CASCADE[0])>4.2&&Math.abs(x-TIGE[0])>3.4&&loinChemin(x,z)>m&&libre(x,z,1.9)&&sol(x,z)>.3;
   for(let t=-1.7;t<1.7;t+=.031){const[x,z,a]=ray(t,.957);if(Math.abs(x-CASCADE[0])>1.7&&Math.abs(x-TIGE[0])>1.3)fr.push([x,z,.95+.35*r(),a,sol(x,z)+.03,0,0,1+.8*r()])}
   for(let t=-1.6;t<1.6;t+=.052+.05*r()){const[x,z,a]=ray(t,1.0);if(!ok(x,z,1.7))continue;if(r()<.42)co.push([x-sin(a)*.5,z-cos(a)*.5,1.0+.5*r(),a+r()-.5,undefined,-.10,.1*(r()-.5),1.9+1.1*r()]);else pi.push([x+sin(a)*.5*r(),z+cos(a)*.5*r(),.45+.55*r(),r()*6])}
   semer(frange(),mat('#fff',{vc:1,vie:1,pied:1,double:1,brin:1}),fr,0,false);
   semerR([41,43].map(g=>pierre(g,{n:26,mousse:MOUSSE,forme:([x,y,z])=>[x*(.95-.2*y),y,z*.8]})),co,.9);bloque(co,1.0);
   semerR(RO,pi,.08);bloque(pi,.95)}

  // phare
  {const[x,z]=LIEUX.phare,y=sol(x,z)-.05,ph=new T.Group();ph.position.set(x,y,z);ph.scale.setScalar(1.6);
   const bl=['#e6d3cd','#fff8ea'],ru=['#c23a3c','#ee6450'],fer='#6d3a4c',q=alea(8),ray=h=>1.0-.105*(h-.35)+.10*Math.exp(-(h-.35)*2.2);
   const bande=(a,b,c)=>[cone(Array.from({length:4},(_,i)=>[0,a+(b-a)*i/3,0]),Array.from({length:4},(_,i)=>ray(a+(b-a)*i/3)),28,4),c];
   ph.add(pose(fond([bande(.3,1.6,bl),bande(1.6,2.72,ru),bande(2.72,3.85,bl),bande(3.85,4.7,ru),
     ...[1.6,2.72,3.85].map(h=>[new T.TorusGeometry(ray(h)+.005,.028,5,30),'#fff8ea',[0,h,0],[Math.PI/2,0,0]]),
     // socle de grosses pierres, quelques-unes montrent sous le crépi
     ...Array.from({length:30},(_,i)=>{const h=Math.floor(i/15),a=(i%15+.5*h)*.4189;return[boule(.26,7,5),mele('#a8706e','#eac0a6',q()),[1.12*sin(a),.10+.24*h,1.12*cos(a)],[0,a,0],[1.0,.62,.5]]}),
     ...[[.7,1.0],[-.6,1.15],[-.75,2.95],[.55,3.2],[.2,2.88],[1.6,3.4],[-1.7,1.2]].map(([a,h],i)=>[boule(.13,7,5),['#cda79b','#ecd0bd'],[(ray(h)-.03)*sin(a),h,(ray(h)-.03)*cos(a)],[0,a,.1*i],[1.25,.62,.45]]),
     ...porte(0,.42,1.03,1.0,'#8a5236'),...fenetre(0,2.18,ray(2.18)+.0,.85,'#fff8ea',false),...fenetre(0,3.36,ray(3.36)+.0,.75,'#c9544a',false),
     [boule(.5,14,6),['#a8706e','#eac0a6'],[0,.05,1.35],[0,0,0],[1,.35,.6]],
     [cyl(1.0,.66,.26,28),['#8a4a52',fer],[0,4.76,0]],[cyl(1.04,1.04,.06,28),'#8a5a5c',[0,4.90,0]],
     ...Array.from({length:14},(_,i)=>[cyl(.02,.024,.34,5),fer,[.96*cos(i*.4488),5.08,.96*sin(i*.4488)]]),...[5.24,5.10].map((h,i)=>[new T.TorusGeometry(.96,i?.013:.026,6,36),fer,[0,h,0],[Math.PI/2,0,0]]),
     ...Array.from({length:8},(_,i)=>[cyl(.022,.022,.8,5),fer,[.54*cos(i*.785+.39),5.3,.54*sin(i*.785+.39)]]),
     ...toitPointu({n:8,R:.80,h:.72,y:5.62,rangs:4,tons:['#c23a3c','#ee6450'],large:.17,graine:4})]),mat('#fff',{vc:1,vie:1,double:1})));
   const vm=new T.MeshBasicMaterial({color:'#6f97a8'});const verre=new T.Mesh(cyl(.52,.52,.8,20),vm);verre.position.y=5.25;ph.add(verre);
   const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:0},s:U.soir},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k,s;void main(){gl_FragColor=vec4(1.,.78,.42,k*s*.34*pow(u.y,1.6));}` /* de jour, on ne voit pas les faisceaux */});
   const feux=new T.Group();feux.position.y=5.25;for(const s of[1,-1]){const c=new T.Mesh(new T.ConeGeometry(2.3,20,24,1,true).translate(0,-10,0).rotateZ(s*Math.PI/2),fm);c.renderOrder=5;feux.add(c)}ph.add(feux);
   const halo=new T.Mesh(new T.PlaneGeometry(7,7),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fm.uniforms,vertexShader:`varying vec2 u;void main(){u=uv-.5;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;c.z+=1.2;gl_Position=projectionMatrix*c;}`,fragmentShader:`varying vec2 u;uniform float k;void main(){float d=max(0.,1.-length(u)*2.);gl_FragColor=vec4(1.,.75,.4,k*.75*d*d*d);}`}));halo.position.y=5.25;ph.add(halo);
   const a0=new T.Color('#6f97a8'),a1=new T.Color('#fff2b8');W.feu=k=>{fm.uniforms.k.value=k;vm.color.lerpColors(a0,a1,k);feux.visible=halo.visible=k>0};W.feu(0);W.verre=v=>{a0.set(v?'#c4eef8':'#6f97a8');W.feu(fm.uniforms.k.value)};W.lampe=new T.Vector3(x,y+5.25*1.6,z);W.tourneFeux=a=>feux.rotation.y=a;scene.add(ph);W.phare=ph}


  // l'île d'en face, à l'horizon, qui sort de la brume à la fin. Elle dort, sans couleurs, jusqu'à ce que le gardien y arrive
  {const g=new T.Group(),so=sommeil(),hz={value:0},HERBE=['#2f7a4a','#5fae52','#b5d95e'],r=alea(31),arb=[[-7.2,3.2],[-3.0,5.6],[-1.2,3.9],[.8,4.2],[2.6,3.9],[5.2,2.6],[7.6,2.5],[9.6,1.7]].map(([x,y],i)=>[boule(1,10,8),[['#2f7a4a','#7cc04f'],['#c95f86','#ffc2d0'],['#2a6a56','#58a878']][i%3],[x,y+.2,1.9+.5*r()],[0,0,0],[.9+.3*r(),1.1+.4*r(),.9]]);
   const corps=new T.Mesh(fond([[boule(1,30,12),['#d9b070','#f6dfa6'],[.8,-.5,1],[0,0,0],[13,1.7,5]],[boule(1,30,16),HERBE,[0,0,0],[0,0,0],[9,4.2,4]],[boule(1,26,16),HERBE,[-5,1,0],[0,0,0],[4,6.5,3]],[boule(1,24,12),HERBE,[7,0,0],[0,0,0],[5,2.4,3]],...arb,
     [cyl(.78,.92,1.7,14),'#fff8ea',[-5,8.0,0]],[cyl(.66,.78,1.5,14),'#e2473d',[-5,9.6,0]],[cyl(.56,.66,1.4,14),'#fff8ea',[-5,11.05,0]],[cyl(.95,.60,.35,14),'#8a4a52',[-5,11.9,0]],[cyl(.52,.52,1.1,12),'#ffe9a0',[-5,12.6,0]],[new T.ConeGeometry(.95,1.2,12),'#e2473d',[-5,13.7,0]]]),mat('#fff',{vc:1,vie:1,dort:so,horizon:hz}));corps.frustumCulled=false;g.add(corps);
   {const t=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);t.needsUpdate=true;so.t.value=t;so.tout.value=0}
   // sa lampe : une étincelle et deux faisceaux, quand elle se rallume
   const u={k:{value:0}},lampe=new T.Group();lampe.position.set(-5,12.6,0);g.add(lampe);
   const halo=new T.Mesh(new T.PlaneGeometry(13,13),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv-.5;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*length(modelMatrix[0].xyz);c.z+=6.;gl_Position=projectionMatrix*c;}`,fragmentShader:`varying vec2 u;uniform float k;void main(){float d=max(0.,1.-length(u)*2.);gl_FragColor=vec4(1.,.80,.46,k*(1.1*d*d*d+.8*smoothstep(.80,1.,d)));}`}));halo.renderOrder=5;lampe.add(halo);
   const jets=new T.Group();lampe.add(jets);const jm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k;void main(){gl_FragColor=vec4(1.,.80,.46,k*.36*pow(u.y,1.5));}`});for(const s of[1,-1]){const c=new T.Mesh(new T.ConeGeometry(2.2,17,18,1,true).translate(0,-8.5,0).rotateZ(s*Math.PI/2),jm);c.renderOrder=5;jets.add(c)}
   // la barque du gardien, toute petite, qui arrive (0 : au large ; 1 : à la plage)
   const nef=new T.Mesh(fond([[boule(1,14,8),'#c93a35',[0,.10,0],[0,0,0],[1.15,.42,.45]],[cyl(.05,.05,2.5,6),'#8a4a3a',[.1,1.4,0]],[new T.BoxGeometry(1.35,1.5,.06),'#fff6e4',[-.05,1.72,.06]]]),mat('#fff',{vc:1,horizon:hz}));nef.frustumCulled=false;nef.visible=false;g.add(nef);
   scene.add(g);let pl=[-.145,.078,.105];const D=new T.Vector3();
   // place : posée sur la mer, en tangentes de l'angle où on la voit : à droite de ce que l'on regarde, sous l'horizon, et sa demi-longueur
   W.autre={g,place(...l){pl=l},vue:k=>{g.visible=k>0;hz.value=k},eveille:k=>{so.tout.value=k},tourne:a=>jets.rotation.y=a,voile(k){nef.visible=k!=null;if(k!=null)nef.position.set(-15+10.5*k,.05+.10*Math.sin(k*30),7.5-2*k)},feu(k,a){u.k.value=k;lampe.visible=k>0;if(a!==undefined)jets.rotation.y=a},
     suit(c){if(!g.visible)return;c.getWorldDirection(D);const l=Math.hypot(D.x,D.z)||1,X=D.x/l,Z=D.z/l,d=Math.min(330,c.position.y/pl[1]),k=pl[2]*d/13;g.position.set(c.position.x+d*(X-Z*pl[0]),-.25*k,c.position.z+d*(Z+X*pl[0]));g.rotation.y=Math.atan2(c.position.x-g.position.x,c.position.z-g.position.z);g.scale.setScalar(k)}};
   W.loin=W.autre.vue;W.loin(0);W.autre.feu(0)}

  // nuages en volutes
  {const m=new T.MeshBasicMaterial({color:'#ffffff',fog:false}),g=fond([[boule(1),'#fff',[0,0,0],[0,0,0],[2.2,1,1]],[boule(1),'#fff',[1.6,-.2,0],[0,0,0],[1.5,.7,1]],[boule(1),'#fff',[-1.7,-.25,0],[0,0,0],[1.4,.62,1]],[boule(1),'#fff',[-.4,.7,0],[0,0,0],[1.1,.9,1]],[boule(1),'#fff',[.8,.55,0],[0,0,0],[.9,.75,1]]]);
   W.nuages=[[-40,46,-250,6],[18,58,-270,7],[70,42,-250,5],[-100,50,-260,6.5]].map(([x,y,z,s])=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);return o});
   const a=new T.Color('#ffffff'),b=new T.Color('#ff9fa0');W.teinteNuages=k=>m.color.lerpColors(a,b,k)}

  // une petite barque échouée, pour raconter l'arrivée
  {const m=modele(),n=18,k=9,G=[],tons=['#256a7e','#3b8f9e','#5fb4b8'],r=alea(3),b=new T.Group(),pt=(u,v)=>{const w=.52*Math.pow(1-Math.abs(u)**2.6,.62),a=v*Math.PI/2;return[1.18*u,.50-.44*cos(a)*(1-.45*u*u)+.16*u*u,w*sin(a)]};
   for(let i=0;i<=n;i++)G.push(Array.from({length:k+1},(_,j)=>{const u=(i/n*2-1)*.995,v=j/k*2-1,p=pt(u,v);return m.pt(p,[u*.6,-cos(v*1.5),sin(v*1.5)],mele(tons[j%3===1?1:j%3],'#e8f4ee',.12*r()))}));
   for(let i=0;i<n;i++)for(let j=0;j<k;j++)m.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]);
   const bord=s=>tube(Array.from({length:13},(_,i)=>pt((i/12*2-1)*.995,s)),.042,30,6),memb=u=>tube([-.98,-.6,0,.6,.98].map(v=>{const p=pt(u,v);return[p[0],p[1]+.02,p[2]*.95]}),.026,14,5),bois=['#8a5236','#c98d5e'];
   b.add(pose(fond([[m.geo(),null],[bord(1),'#fff4e2'],[bord(-1),'#fff4e2'],...[-.55,0,.55].map(u=>[memb(u),bois]),...[[-.42,.86],[.56,.80]].map(([u,w])=>[new T.BoxGeometry(.22,.045,w*1.0),bois,[u,.40,0],[0,.03,0]]),...[-1,1].map(s=>[boule(.07,8,6),'#ffd95a',[1.18*s,.70,0]])]),mat('#fff',{vc:1,double:1})));{const[x,z]=LIEUX.barque;b.position.set(x,sol(x,z)+.10,z)};b.rotation.set(.16,-.3,.06);scene.add(b);W.barque=b}

  for(const k of['pousse'])W.obstacles.push([...LIEUX[k],.35]);W.obstacles.push([...LIEUX.phare,2.1]);
  return W;
}
