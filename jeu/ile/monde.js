// Le décor : relief, mer, plantes, phare. Tout est calculé, aucune image.
import * as T from './lib/three.module.min.js';

// ---- outils ---------------------------------------------------------------
export function alea(s){return()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296)}
export const lisse=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const sin=Math.sin;
const bruit=(x,z)=>sin(x*1.3+1.7)*sin(z*1.1+.4)*.5+sin(x*2.7+z*1.9)*.25+sin(z*3.3-x*2.1+2)*.25;

// ---- relief ---------------------------------------------------------------
// Une plage devant, un plateau derrière, une falaise entre les deux. La mer est à y = 0.
export const HAUT=4;
export function sol(x,z){
  const n=bruit(x,z);
  const d=Math.hypot(x/6.3,(z+.2)/9.2)+n*.035;
  const plage=d>1?Math.max(-3,(1-d)*7):.75*(1-Math.exp(-(1-d)*5))+n*.05*lisse(1,.8,d);
  const d2=Math.hypot(x/5.7,(z+4.2)/5.1)+bruit(x*1.6+4,z*1.6)*.045;
  const m=lisse(1.02,.88,d2);
  return plage+(HAUT+n*.12-plage)*m;
}
export function pente(x,z){const e=.12;return Math.hypot(sol(x+e,z)-sol(x-e,z),sol(x,z+e)-sol(x,z-e))/(2*e)}

// ---- matières : deux tons à bord net, et la « vie » qui se répand ------------
export const U={temps:{value:0},vie:{value:0},foyer:{value:new T.Vector2(2.35,1.75)},soir:{value:0}};
const rampe=(()=>{const n=64,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=255*lisse(.53,.57,i/(n-1));const t=new T.DataTexture(a,n,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const GLSL=`uniform float uT,uVie,uSoir;uniform vec2 uF;varying vec3 vM;varying float vL;
float vivant(vec2 p){return 1.-smoothstep(uVie-.9,uVie,distance(p,uF)+.35*sin(p.x*3.)*sin(p.y*2.6));}
float br(vec2 p){return sin(p.x*1.7+1.)*sin(p.y*1.9)+.5*sin(p.x*4.1+p.y*3.2)+.25*sin(p.x*9.-p.y*7.);}
`;
// o : vie (croquis au crayon tant que l'eau n'est pas passée ; la « vie » voyage dans l'alpha), vent, pousse (0 : ne change pas, sinon taille à sec), sol (peint le relief)
export function mat(couleur,o={}){
  const m=new T.MeshToonMaterial({color:couleur,gradientMap:rampe,vertexColors:!!o.vc,side:o.double?T.DoubleSide:T.FrontSide,emissive:o.lueur||0});
  if(o.map){m.map=o.map;m.alphaTest=.5}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uT:U.temps,uVie:U.vie,uF:U.foyer,uSoir:U.soir});
    s.vertexShader=GLSL+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=modelMatrix*instanceMatrix;
      #endif
      vec2 pied=mm[3].xz; vL=vivant(pied);
      ${o.pousse!==undefined?`transformed*=mix(${o.pousse.toFixed(2)},1.,vL*(1.+.25*sin(vL*3.1416)));`:''}
      ${o.vent?`{float hh=max(0.,position.y);float a=sin(uT*1.7+pied.x*.9+pied.y*.6)+.4*sin(uT*3.9+pied.x*2.);transformed.x+=a*hh*hh*${o.vent.toFixed(3)};}`:''}
      vM=(mm*vec4(transformed,1.)).xyz;`);
    s.fragmentShader=GLSL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float lv=${o.pied?'vL':'vivant(vM.xz+vec2(.35,-.5)*max(0.,vM.y-.8)*sin(vM.y*2.1+vM.x*1.3+1.))'};
      ${o.sol?SOL:''}
`)
      .replace('#include <opaque_fragment>',`#include <opaque_fragment>
      gl_FragColor.a=${o.vie||o.sol?'lv':'1.'};`);
  };
  m.customProgramCacheKey=()=>JSON.stringify([o.vie,o.vent,o.pousse,o.pied,o.sol,!!o.map]);
  return m;
}
const SOL=`
  vec3 Ng=normalize(cross(dFdx(vM),dFdy(vM)));float plat=abs(Ng.y);
  float b=br(vM.xz*1.1);
  vec3 sable=mix(vec3(.93,.74,.46),vec3(.98,.84,.58),step(-.15,br(vM.xz*.8+4.)));
  sable=mix(vec3(.74,.53,.33),sable,smoothstep(.10,.13,vM.y+.03*sin(vM.x*2.+uT*.8)));
  float strate=step(.0,sin(vM.y*5.2+br(vM.xz*.9)*.9));
  vec3 roche=mix(vec3(.62,.33,.27),vec3(.76,.44,.33),strate);
  vec3 herbe=mix(vec3(.24,.56,.20),vec3(.36,.68,.22),step(.05,b));
  float frange=3.62-.32*abs(sin(vM.x*4.3+vM.z*2.7))-.16*abs(sin(vM.x*9.1-vM.z*5.));
  vec3 c=sable;
  float pres=smoothstep(.0,.04,b*.10+ (vM.y-.50));
  c=mix(c,herbe,pres*step(vM.y,1.));
  c=mix(c,roche,step(plat,.70)*step(.62,vM.y));
  c=mix(c,roche,step(1.,vM.y));
  c=mix(c,herbe*.78,step(frange-.13,vM.y));
  c=mix(c,herbe,step(frange,vM.y));
  float allee=distance(vM.xz,vec2(1.1+.5*sin(vM.z*1.3),vM.z));
  if(vM.y>3.7&&vM.z<-.4&&vM.z>-4.6)c=mix(c,vec3(.90,.72,.47),step(allee,.36+.08*b));
  diffuseColor.rgb=c;`;

// ---- fabrique de formes ------------------------------------------------------
const M4=(p=[0,0,0],r=[0,0,0],s=1)=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
// fond([forme, couleur, position, rotation, taille], …) : une seule géométrie, une couleur par morceau
export function fond(l){
  const P=[],N=[],C=[],k=new T.Color();
  for(const[g0,c,p,r,s]of l){const g=(g0.index?g0.toNonIndexed():g0.clone()).applyMatrix4(M4(p,r,s));P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);k.set(c);for(let i=0;i<g.attributes.position.count;i++)C.push(k.r,k.g,k.b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g;
}
export const boule=(r=1,w=14,h=10)=>new T.SphereGeometry(r,w,h);
export const cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
export const tube=(pts,r,n=20,k=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,k);
function caillou(g){g=new T.IcosahedronGeometry(1,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*sin(x*3+1)*sin(y*3.4)+.1*sin(z*5+x*2);p.setXYZ(i,x*k,y*k*.8,z*k)}
  const n=p.array.map((v,i)=>v),a=g.attributes.normal;for(let i=0;i<p.count;i++){const l=Math.hypot(n[3*i],n[3*i+1]*1.4,n[3*i+2]);a.setXYZ(i,n[3*i]/l,n[3*i+1]*1.4/l,n[3*i+2]/l)}return g}
export const ombre=(o,r=true)=>{o.traverse?.(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=r}});return o};
export const pose=(g,m,p,r,s)=>{const o=new T.Mesh(g,m);o.applyMatrix4(M4(p,r,s));return ombre(o)};

// ---- la mer -----------------------------------------------------------------
const CIEL={hautJ:'#4fb4dc',basJ:'#d9f0e4',hautS:'#2b2a63',basS:'#ff9d6b',merJ:'#1186b4',coteJ:'#4fd3c4',merS:'#28347c',coteS:'#5d7fb8'};
const uC={};for(const k in CIEL)uC[k]={value:new T.Color(CIEL[k])};
function mer(){
  const n=160,h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=sol(-12+24*i/(n-1),-14+28*j/(n-1));
  const hf=new Uint16Array(n*n).map((_,i)=>T.DataUtils.toHalfFloat(h[i]));
  const t=new T.DataTexture(hf,n,n,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  const m=new T.ShaderMaterial({uniforms:{...uC,uT:U.temps,uSoir:U.soir,uH:{value:t}},
    vertexShader:`varying vec3 v;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;vec4 c=viewMatrix*w;vD=-c.z;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`precision highp float;varying vec3 v;varying float vD;uniform float uT,uSoir;uniform sampler2D uH;uniform vec3 merJ,coteJ,merS,coteS,basJ,basS;
    vec2 ha(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
    float cel(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(uT*.7+6.28*ha(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
    void main(){
      vec2 q=(v.xz+vec2(12.,14.))/vec2(24.,28.);
      float dans=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
      float prof=dans>0.?-texture2D(uH,q).r:3.;
      prof+=.05*sin(v.x*2.1+uT*.9)+.05*sin(v.z*2.6-uT*.7);
      vec3 mer=mix(merJ,merS,uSoir),cote=mix(coteJ,coteS,uSoir);
      vec3 c=mix(cote,mer,smoothstep(.25,2.3,prof));
      c=mix(cote*1.14,c,step(.42+.06*sin(v.x*3.+uT),prof));
      float loin=smoothstep(26.,110.,vD);
      float r=cel(v.xz*vec2(.62,1.25)+vec2(uT*.05,0.)+.35*sin(v.zx*1.7+uT*.4));
      c+=(1.-loin)*smoothstep(.16,.02,r)*mix(.10,.05,uSoir)*smoothstep(.3,1.2,prof);
      vec3 ec=mix(vec3(1.,1.,.95),vec3(1.,.83,.78),uSoir);
      float vague=fract(uT*.16+.08*sin(v.x*.8+v.z*.5));
      c=mix(c,ec,step(prof,.09+.04*sin(v.x*6.+v.z*5.+uT*1.3)));
      float l=abs(prof-(.72-.62*vague));c=mix(c,ec,step(l,.055*(1.-vague)+.012)*.85*step(.05,vague));
      float s=step(.985,sin(v.x*1.4+uT*.6+sin(v.z*3.))*sin(v.z*5.2-uT*.9));c=mix(c,ec,s*(1.-loin)*.8*step(1.2,prof));
      c=mix(c,mix(basJ,basS,uSoir),loin);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const o=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),m);o.position.z=-60;return o;
}
function ciel(){
  return new T.Mesh(new T.SphereGeometry(230,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...uC,uSoir:U.soir},
    vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform float uSoir;uniform vec3 hautJ,basJ,hautS,basS;void main(){float k=smoothstep(0.,.30,v.y);vec3 c=mix(mix(basJ,hautJ,k),mix(basS,hautS,smoothstep(0.,.24,v.y)),uSoir);
      vec2 g=floor(v.xy*160.);float e=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);c+=step(.994,e)*uSoir*smoothstep(.09,.2,v.y);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));
}
const eau=(alpha,frag)=>new T.ShaderMaterial({transparent:alpha,side:T.DoubleSide,uniforms:{uT:U.temps,uSoir:U.soir},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float uT,uSoir;void main(){${frag}
  c.rgb*=mix(vec3(1.),vec3(.55,.55,.85),uSoir);gl_FragColor=c;
  #include <colorspace_fragment>
}`});

// ---- lieux importants (x, z) ---------------------------------------------------
export const LIEUX={baton:[-3.1,6.3],corde:[3.75,4.5],seau:[1.5,10.1],source:[-2.75,2.55],pousse:[2.35,1.75],phare:[1.2,-5.6]};

export function monde(scene){
  const r=alea(11), W={};
  // relief
  {const g=new T.PlaneGeometry(17,25,150,220).rotateX(-Math.PI/2).translate(0,0,-.5),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3();
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=.07;p.setY(i,sol(x,z));v.set(sol(x-e,z)-sol(x+e,z),2*e,sol(x,z-e)-sol(x,z+e)).normalize();n.setXYZ(i,v.x,v.y,v.z)}
   const o=new T.Mesh(g,mat('#fff',{sol:1}));o.receiveShadow=o.castShadow=true;scene.add(o)}
  scene.add(mer(),ciel());

  // lumière
  const soleil=new T.DirectionalLight('#fff1d2',2.5);soleil.position.set(-9,15,9);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);
  Object.assign(soleil.shadow.camera,{left:-12,right:12,top:13,bottom:-13,near:1,far:45});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.05;soleil.shadow.radius=2;
  const ambiance=new T.HemisphereLight('#a9c4ff','#c98fb0',1.75);scene.add(soleil,soleil.target,ambiance);
  const J=['#fff1d2','#a9c4ff','#c98fb0'].map(c=>new T.Color(c)),S=['#ffb988','#9b9cf0','#c58ac0'].map(c=>new T.Color(c));
  W.soir=k=>{U.soir.value=k;soleil.color.lerpColors(J[0],S[0],k);soleil.intensity=2.5-.8*k;ambiance.color.lerpColors(J[1],S[1],k);ambiance.groundColor.lerpColors(J[2],S[2],k);ambiance.intensity=1.75-.1*k};

  // semis en nombre
  const place=(n,test,taille)=>{const l=[];let e=0;while(l.length<n&&e++<n*60){const x=-6+12*r(),z=-9.5+18.5*r();if(!test(x,z)||l.some(q=>Math.hypot(q[0]-x,q[1]-z)<taille[2]))continue;l.push([x,z,taille[0]+(taille[1]-taille[0])*r(),r()*6.3])}return l};
  const semer=(g,m,l,y=0,portee=true)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach(([x,z,s,a],i)=>o.setMatrixAt(i,M4([x,sol(x,z)+y,z],[0,a,0],s)));o.castShadow=portee;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
  const libre=(x,z,m=1)=>Object.values(LIEUX).every(([a,b])=>Math.hypot(a-x,b-z)>m);
  const allee=(x,z)=>z<.6&&z>-5&&Math.abs(x-1.1-.5*sin(z*1.3))<.62;
  const enHaut=(x,z)=>sol(x,z)>3.75&&pente(x,z)<.5, herbeux=(x,z)=>{const h=sol(x,z);return h>.52&&h<.95&&pente(x,z)<.35};

  // arbres ronds sur le plateau
  const arbres=[[-3.6,-3.3,1.15,.4],[-2.5,-6.2,1.35,2],[-4.3,-5.3,.95,4],[3.9,-4.9,1.1,1],[3.6,-2.6,.9,3],[-1.1,-7.4,1.05,5],[3.1,-7,1.2,.2],[-1.75,-3.9,.7,1.2]];
  const tronc=fond([[tube([[0,0,0],[.05,.5,.02],[-.03,1.1,0]],.11,8,7),'#8a5236'],[tube([[0,.6,0],[.25,.95,.1]],.06,5,6),'#8a5236']]);
  const feuillage=fond([[boule(.62),'#4fa33a',[0,1.65,0]],[boule(.46),'#5fb544',[.48,1.38,.12]],[boule(.44),'#439334',[-.46,1.42,.05]],[boule(.42),'#6cc24d',[.12,2.12,.05]],[boule(.4),'#57ab3f',[-.05,1.35,.42]]]);
  semer(tronc,mat('#fff',{vc:1,vie:1,pied:1}),arbres,-.06);semer(feuillage,mat('#fff',{vc:1,vie:1,vent:.012,pousse:.74,pied:1}),arbres,-.06);
  // palmiers sur la plage
  const palm=[[-4.55,3.5,1.1,.5],[4.55,2.2,1.05,3.4],[-4.2,4.6,.75,2.3]];
  const stipe=fond([[tube([[0,0,0],[.12,.9,0],[.42,1.9,0],[.6,2.6,0]],.1,12,7),'#a8714a']]);
  const pl=[];for(let i=0;i<8;i++){const a=i*.785+.2,g=new T.BufferGeometry(),P=[],I=[];for(let k=0;k<=8;k++){const t=k/8,q=1.35*t,y=.28*sin(t*2.2)-1.05*t*t,w=.24*sin(Math.PI*Math.min(1,t*.93+.07))+.01;P.push(q,y,-w,q,y+.09*(1-t),0,q,y,w);if(k<8){const b=k*3;I.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4)}}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();pl.push([g,i%2?'#4fae4a':'#3d9a45',[.6,2.6,0],[0,a,0]])}
  pl.push([boule(.12,8,6),'#7a4a2c',[.5,2.48,.1]],[boule(.12,8,6),'#7a4a2c',[.7,2.45,-.05]]);
  semer(stipe,mat('#fff',{vc:1,vent:.004,vie:1,pied:1}),palm,-.05);semer(fond(pl),mat('#fff',{vc:1,vie:1,vent:.004,double:1,pied:1}),palm,-.05);
  // buissons, rochers
  const bu=place(17,(x,z)=>(enHaut(x,z)||herbeux(x,z))&&libre(x,z,1.35)&&!allee(x,z),[.26,.5,.9]);
  semer(fond([[boule(.7,12,8),'#57ad42',[0,.35,0]],[boule(.5,12,8),'#469a3a',[.6,.22,.1]],[boule(.46,12,8),'#6cc04e',[-.5,.25,.2]]]),mat('#fff',{vc:1,vie:1,pousse:.62,vent:.02,pied:1}),bu);
  const ro=[[-5.3,1.9,.5,0],[5.2,3.2,.42,2],[-1.3,1.75,.34,1],[.3,1.75,.42,3],[4.6,5.9,.3,2],[-4.7,6.6,.36,4],[-6.6,5.2,.55,1],[6.7,6.6,.6,5],[-3.6,9.4,.62,.4],[-4.4,8.8,.36,2],[4.9,9,.5,1.5],[5.6,8.3,.3,3]];
  semer(caillou(),mat('#b9786a',{vie:1,pied:1}),ro,.08);
  // herbes et fleurs
  const brin=(()=>{const g=new T.BufferGeometry(),P=[],N=[],I=[];for(let i=0;i<5;i++){const a=i*1.257,x=Math.cos(a)*.05,z=sin(a)*.05,q=Math.cos(a)*.16,w=sin(a)*.16,b=P.length/3;P.push(x-.055,0,z,x+.055,0,z,q,.3+.09*(i%3),w);N.push(0,1,0,0,1,0,0,1,0);I.push(b,b+1,b+2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g})();
  const sec=(x,z)=>(enHaut(x,z)||herbeux(x,z))&&!allee(x,z)&&libre(x,z,.85);
  semer(brin,mat('#55b03a',{vie:1,vent:.5,pousse:.7,double:1,pied:1}),place(210,(x,z)=>sec(x,z)&&bruit(x*1.5,z*1.5)>-.12,[.8,1.5,.16]),0,false);
  const F=(c,k)=>fond([[cyl(.012,.012,.26,5),'#3f8f3a',[0,.13,0]],...[0,1,2,3,4].map(i=>[boule(.055,7,5),c,[.07*Math.cos(i*1.257),.27,.07*sin(i*1.257)],[0,0,0],[1,.5,1]]),[boule(.045,7,5),k,[0,.29,0]]]);
  for(const[c,k]of[['#ff6f61','#ffd95a'],['#fff6e6','#ffb92e'],['#b978ff','#ffe27a']])semer(F(c,k),mat('#fff',{vc:1,pousse:0,vent:.4,pied:1}),place(30,sec,[1,1.7,.34]),0,false);

  // source : filet d'eau dans la falaise, et son bassin
  {const[x,z]=LIEUX.source,y=sol(x,z),pts=[];let zz=-1.2;while(zz<z){pts.push([sol(x,zz),zz]);zz+=.05}
   const P=[],uv=[],I=[];pts.forEach(([h,q],i)=>{const w=.2+.12*i/pts.length;P.push(x-w,h+.07,q+.07,x+w,h+.07,q+.07);uv.push(0,i/14,1,i/14);if(i){const b=2*i;I.push(b-2,b,b-1,b-1,b,b+1)}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);
   scene.add(new T.Mesh(g,eau(false,`float b=step(.35,sin(u.x*16.+sin(u.y*3.)*1.2)*.5+.5*sin(u.y*9.-uT*7.+u.x*6.));vec4 c=vec4(mix(vec3(.22,.66,.80),vec3(.88,.98,1.),max(b,step(.42,abs(u.x-.5)))),1.);`)));
   const d=new T.Mesh(new T.CircleGeometry(.78,32).rotateX(-Math.PI/2),eau(false,`vec2 p=u-.5;float q=length(p);float o=sin(q*46.-uT*4.);vec4 c=vec4(mix(vec3(.16,.62,.76),vec3(.60,.90,.93),step(.82,o)*step(q,.42)),1.);c.rgb=mix(c.rgb,vec3(1.),step(.44+.012*sin(atan(p.y,p.x)*9.+uT*2.),q));`));d.position.set(x,y+.13,z);scene.add(d);
   const g2=caillou(),l=[];for(let i=0;i<11;i++){const a=.5+i*.571;if(a>1.05&&a<2.0)continue;l.push([x+.9*Math.cos(a),z+.86*sin(a),.17+.07*r(),a])}semer(g2,mat('#c98a78',{vie:1,pied:1}),l,.05)}

  // phare
  {const[x,z]=LIEUX.phare,y=sol(x,z)-.05,ph=new T.Group();ph.position.set(x,y,z);
   const bl='#fff4e2',ru='#e8503f';
   ph.add(pose(fond([[cyl(1.12,1.24,.35,28),'#c98a78',[0,.17,0]],[cyl(.93,1.02,1.25,28),bl,[0,.95,0]],[cyl(.83,.93,1.15,28),ru,[0,2.15,0]],[cyl(.74,.83,1.15,28),bl,[0,3.3,0]],[cyl(.67,.74,.8,28),ru,[0,4.27,0]],[cyl(.98,.8,.18,28),'#6d3a4c',[0,4.76,0]],
     ...Array.from({length:12},(_,i)=>[cyl(.022,.022,.34,5),'#6d3a4c',[.92*Math.cos(i*.5236),5,.92*sin(i*.5236)]]),[new T.TorusGeometry(.92,.026,6,36),'#6d3a4c',[0,5.17,0],[Math.PI/2,0,0]],
     [cyl(.04,.7,.62,24),ru,[0,5.96,0]],[boule(.1,10,8),'#ffd95a',[0,6.3,0]],[cyl(.33,.33,.8,20),'#7a4030',[0,.75,.93],[-.06,0,0],[1,1,.35]],[boule(.33,16,10),'#7a4030',[0,1.15,.90],[0,0,0],[1,1,.35]],[boule(.045,8,6),'#ffd95a',[.18,.78,1.07]],
     [boule(.17,12,8),'#5b7f9c',[0,2.2,.87],[0,0,0],[1,1.3,.4]],[boule(.15,12,8),'#5b7f9c',[0,3.45,.78],[0,0,0],[1,1.3,.4]]]),mat('#fff',{vc:1,vie:1})));
   const vm=new T.MeshBasicMaterial({color:'#6f97a8'});const verre=new T.Mesh(cyl(.52,.52,.8,20),vm);verre.position.y=5.25;ph.add(verre);
   const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k;void main(){gl_FragColor=vec4(1.,.78,.42,k*.34*pow(u.y,1.6));}`});
   const feux=new T.Group();feux.position.y=5.25;for(const s of[1,-1]){const c=new T.Mesh(new T.ConeGeometry(2.3,20,24,1,true).translate(0,-10,0).rotateZ(s*Math.PI/2),fm);c.renderOrder=5;feux.add(c)}ph.add(feux);
   const halo=new T.Mesh(new T.PlaneGeometry(7,7),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fm.uniforms,vertexShader:`varying vec2 u;void main(){u=uv-.5;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;c.z+=1.2;gl_Position=projectionMatrix*c;}`,fragmentShader:`varying vec2 u;uniform float k;void main(){float d=max(0.,1.-length(u)*2.);gl_FragColor=vec4(1.,.75,.4,k*.75*d*d*d);}`}));halo.position.y=5.25;ph.add(halo);
   const a0=new T.Color('#6f97a8'),a1=new T.Color('#fff2b8');W.feu=k=>{fm.uniforms.k.value=k;vm.color.lerpColors(a0,a1,k);feux.visible=halo.visible=k>0};W.feu(0);W.tourneFeux=a=>feux.rotation.y=a;scene.add(ph)}

  // l'île suivante, au loin, qui sort de la brume à la fin
  {const g=new T.Group(),m=new T.MeshBasicMaterial({color:'#8fc7d3',transparent:true,opacity:0});g.add(new T.Mesh(fond([[boule(1),'#fff',[0,0,0],[0,0,0],[9,4.2,4]],[boule(1),'#fff',[-5,1,0],[0,0,0],[4,6.5,3]],[boule(1),'#fff',[7,0,0],[0,0,0],[5,2.4,3]],[cyl(.5,.8,5),'#fff',[-5,9,0]],[boule(1),'#fff',[-5,12,0]]]),m));g.position.set(-14,-1,-85);scene.add(g);
   const c0=new T.Color('#a8d8dc'),c1=new T.Color('#6a4a8c');W.loin=k=>{m.opacity=k;m.color.lerpColors(c0,c1,U.soir.value)}}

  // nuages en volutes
  {const m=new T.MeshBasicMaterial({color:'#ffffff',fog:false}),g=fond([[boule(1),'#fff',[0,0,0],[0,0,0],[2.2,1,1]],[boule(1),'#fff',[1.6,-.2,0],[0,0,0],[1.5,.7,1]],[boule(1),'#fff',[-1.7,-.25,0],[0,0,0],[1.4,.62,1]],[boule(1),'#fff',[-.4,.7,0],[0,0,0],[1.1,.9,1]],[boule(1),'#fff',[.8,.55,0],[0,0,0],[.9,.75,1]]]);
   W.nuages=[[-24,25,-120,3],[10,31,-140,4],[36,24,-120,2.6],[-52,29,-130,3.6]].map(([x,y,z,s])=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);return o});
   const a=new T.Color('#ffffff'),b=new T.Color('#ff9fa0');W.teinteNuages=k=>m.color.lerpColors(a,b,k)}

  // une petite barque échouée, pour raconter l'arrivée
  {const P=[];for(let i=0;i<=10;i++){const t=i/10*2-1;P.push(t)}const g=new T.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2);const b=new T.Group();b.add(pose(g,mat('#3b8f9e',{double:1}),[0,.5,0],[0,0,0],[1.15,.52,.5]),pose(new T.TorusGeometry(1,.05,6,32),mat('#fff4e2'),[0,.5,0],[Math.PI/2,0,0],[1.15,.5,1]),pose(new T.BoxGeometry(.28,.05,.9),mat('#b57a4c'),[.1,.42,0]));b.position.set(-1.55,sol(-1.55,7.75)+.10,7.75);b.rotation.set(.16,.75,.06);scene.add(b)}
  W.obstacles=[...ro.map(o=>[o[0],o[1],o[2]*.9]),...palm.map(o=>[o[0],o[1],.2]),...arbres.map(o=>[o[0],o[1],.3]),...bu.map(o=>[o[0],o[1],o[2]]),[...LIEUX.source,1.05],[...LIEUX.phare,1.3],[...LIEUX.pousse,.35],[-1.55,7.75,.95]];
  return W;
}
