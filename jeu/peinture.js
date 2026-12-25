// La pâte : l'image 3D est repeinte à l'aquarelle sur du papier.
// L'alpha de l'image dit où l'eau est passée : 0 = croquis au crayon, 1 = peinture.
import * as T from './lib/three.module.min.js';
import {alea} from './monde.js';

// Bruit qui se répète : R taches larges, G grain du papier, B taches moyennes, A trait
function bruits(n=512){
  const r=alea(5),grille=(q)=>{const g=Float32Array.from({length:q*q},r);return(x,y)=>{x*=q/n;y*=q/n;const i=x|0,j=y|0,f=x-i,h=y-j,a=f*f*(3-2*f),b=h*h*(3-2*h),k=(i,j)=>g[(j%q)*q+i%q];return(k(i,j)*(1-a)+k(i+1,j)*a)*(1-b)+(k(i,j+1)*(1-a)+k(i+1,j+1)*a)*b}};
  const fbm=(q,o)=>{const l=Array.from({length:o},(_,i)=>grille(q<<i));return(x,y)=>{let s=0,p=.5,t=0;for(const f of l){s+=p*f(x,y);t+=p;p*=.55}return s/t}};
  const c=[fbm(4,6),fbm(128,3),fbm(16,4),fbm(32,3)],d=new Uint8Array(n*n*4);
  c.forEach((f,k)=>{const v=new Float32Array(n*n);let a=9,b=-9;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=v[y*n+x]=f(x,y);a=Math.min(a,q);b=Math.max(b,q)}for(let i=0;i<n*n;i++)d[i*4+k]=255*(v[i]-a)/(b-a)});
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const PLEIN=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function peintre(rendu,camera){
  // ce que la carte graphique sait faire : sans couleurs fines ou sans lissage, l'île s'affiche quand même
  const gl=rendu.getContext(),fin=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  const opt={type:fin?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter},lissage=gl.getInternalformatParameter(gl.RENDERBUFFER,fin?gl.RGBA16F:gl.RGBA8,gl.SAMPLES);
  const A=new T.WebGLRenderTarget(4,4,{...opt,samples:Math.min(4,lissage?.[0]||0),stencilBuffer:true}),B=new T.WebGLRenderTarget(4,4,{...opt,depthBuffer:false}),C=B.clone();
  A.depthTexture=new T.DepthTexture(4,4,T.UnsignedInt248Type);A.depthTexture.format=T.DepthStencilFormat;
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();quad.frustumCulled=false;sc.add(quad);
  const flou=new T.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:PLEIN,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,u)*.227;c+=(texture2D(t,u+d*1.38)+texture2D(t,u-d*1.38))*.316;c+=(texture2D(t,u+d*3.23)+texture2D(t,u-d*3.23))*.0703;gl_FragColor=c;}`});
  const pate=new T.ShaderMaterial({depthTest:false,uniforms:{tC:{value:A.texture},tB:{value:B.texture},tD:{value:A.depthTexture},tN:{value:bruits()},R:{value:new T.Vector2()},pp:{value:new T.Vector2()},bas:{value:96},k:{value:1},zl:{value:38},glisse:{value:new T.Vector2()},ouvre:{value:1},voile:{value:0},sans:{value:0},oeil:{value:new T.Matrix3()},marge:{value:0},net:{value:0}},vertexShader:PLEIN,fragmentShader:`
    precision highp float;varying vec2 u;uniform sampler2D tC,tB,tD,tN;uniform vec2 R,pp,glisse;uniform float bas,k,zl,ouvre,voile,sans,marge,net;uniform mat3 oeil;
    vec3 enS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
    float prof(vec2 q){float z=texture2D(tD,q).r*2.-1.;return 2.*pp.x*pp.y/(pp.y+pp.x-z*(pp.y-pp.x));}
    vec3 lit(vec2 q){return enS(texture2D(tC,q).rgb);}
    // densité de pigment : >1 fonce sans salir, <1 délave
    vec3 dose(vec3 c,float d){return clamp(c-(c-c*c)*(d-1.),0.,1.);}
    void main(){
      vec2 p=u*R/k,w=p-glisse;                         // k : grossit la pâte sur grand écran ; w : la pâte suit le sol quand on marche, seul le papier reste fixe
      vec4 n1=texture2D(tN,w/760.),n2=texture2D(tN,w/300.+.37),n3=texture2D(tN,w/256.);
      float grain=texture2D(tN,p/256.).g-.5,tache=n1.r-.5,moy=n2.b-.5;
      vec2 px=k/R;
      vec2 q=u+((n1.ba-.5)*3.4+(n2.ab-.5)*1.8)*px;     // la main tremble un peu
      vec4 c0=texture2D(tC,q);vec3 c=enS(c0.rgb);
      float vo=smoothstep(0.,.5,voile);vec2 dbl=vec2(.05,.008)*voile;
      if(net>0.){vo*=smoothstep(net,net*1.3,prof(u));dbl=vec2(0.);} // à l'accueil, la toile tenue devant nous reste nette, tout le reste fond
      vec4 b0=voile>0.?(texture2D(tB,q+dbl)+texture2D(tB,q-dbl))*.5:texture2D(tB,q);vec3 b=enS(b0.rgb); // mal réveillé, on voit double
      float vie=clamp(mix(c0.a,b0.a,max(.5,vo)),0.,1.);
      vie=max(vie,.86*smoothstep(.93,1.,c0.a)*(1.-vo)); // ce qui a toujours ses couleurs les garde même tout petit, au milieu du crayon
      if(sans>0.)vie*=1.-sans*smoothstep(.32,-.22,normalize(oeil*vec3(u*2.-1.,1.)).z)*smoothstep(2.4,3.2,prof(q)); // à l'arrivée : la mer a ses couleurs, l'île les a perdues
      // traits : ruptures de profondeur et de couleur
      vec2 e=px*.95;float z=prof(q),zx=prof(q+vec2(e.x,0.)),zX=prof(q-vec2(e.x,0.)),zy=prof(q+vec2(0.,e.y)),zY=prof(q-vec2(0.,e.y));
      float tz=smoothstep(.10,.42,(abs(zx+zX-2.*z)+abs(zy+zY-2.*z))/max(1.,z/27.))*smoothstep(zl*1.3,zl,z);
      vec3 gx=lit(q+vec2(e.x,0.))-lit(q-vec2(e.x,0.)),gy=lit(q+vec2(0.,e.y))-lit(q-vec2(0.,e.y));
      float tc=smoothstep(.12,.46,length(gx)+length(gy))*smoothstep(zl*1.25,zl*.95,z);
      float mine=smoothstep(.20,.62,n3.g+.35*(n2.a-.5)+.18);
      float trait=max(tz,tc*.55)*mine*(1.-vo);
      vec3 papier=vec3(.985,.965,.925)*(1.+grain*.075);
      // croquis : le trait, des hachures dans l'ombre, croisées dans le plus sombre
      float l=dot(c,vec3(.3,.59,.11));
      float hach=smoothstep(.15,.75,sin((w.x*.80+w.y*.95+n1.b*26.)*1.25)*.5+.5)*smoothstep(.60,.40,l)+.7*smoothstep(.25,.8,sin((w.x*.95-w.y*.62+n1.a*22.)*1.25)*.5+.5)*smoothstep(.34,.20,l);hach*=step(z,900.)*(1.-vo);
      vec3 croquis=papier*(1.-.62*trait*vec3(.86,.94,1.))-hach*mine*vec3(.20,.20,.17);
      croquis=mix(croquis,croquis*mix(vec3(1.),c,.5),.16);  // un soupçon de lavis
      croquis=mix(croquis,papier*(1.-vec3(.42,.43,.38)*smoothstep(.95,.10,dot(b,vec3(.3,.59,.11)))*step(z,900.)),vo); // flou : la mine estompée au doigt
      // aquarelle : fondu mouillé, taches de pigment, coups de brosse, bords plus chargés
      float fuse=smoothstep(.10,.30,moy+.06)*.55;
      vec3 a=mix(c,b,max(fuse,vo));
      float bord=smoothstep(.03,.30,length(c-b))*(1.-vo);
      float brosse=texture2D(tN,vec2(w.x*.0021+w.y*.0009,w.y*.0115-w.x*.0016)).b-.5;
      a*=1.+vec3(.075,.0,-.085)*(n1.g-.5+n2.r-.5);          // le pigment n'est jamais tout à fait le même : plus chaud ici, plus froid là
      a=mix(a,vec3(1.),.10+.16*smoothstep(0.,.35,tache));
      float d=1.+tache*1.35+moy*.62+brosse*.50+grain*.62+bord*.66*(1.-fuse);
      a=dose(a,d);
      float reserve=smoothstep(.25,.6,tz)*smoothstep(.52,.70,n2.r)*smoothstep(.25,.5,dot(b,vec3(.33)))*smoothstep(zl*.80,zl*.52,z)*(1.-vo);  // blancs laissés entre deux couleurs, seulement de près
      a=mix(a,vec3(1.),reserve*.42);
      a*=papier;a*=1.-.20*trait*(1.-reserve);
      // l'eau avance : front irrégulier, pigment qui s'accumule au bord
      float f=vie+(n2.b-.5)*.55*step(.02,vie)*step(vie,.98)+grain*.12*step(vie,.98);
      float m=mix(smoothstep(.44,.52,f),vie,vo);
      float front=exp(-pow((f-.56)/.07,2.))*step(vie,.97)*(1.-vo);
      croquis=mix(croquis,mix(a,papier*(.42+.62*dot(a,vec3(.3,.59,.11))),.82),smoothstep(zl*.95,zl*1.4,z)*step(z,900.)); // au loin, le crayon se fond dans une encre très diluée : la couleur est partie
      vec3 o=mix(croquis,dose(a,1.+1.1*front),m);
      // marge de papier : la peinture s'arrête avant le bord de la feuille (elle ne bouge pas avec le sol)
      vec2 s=p;vec2 S=R/k;
      float mg=min(min(s.x,S.x-s.x)-5.,min(S.y-s.y-7.,s.y-bas))+marge;
      if(mg<26.){mg+=(textureLod(tN,p/760.,0.).b-.5)*26.+(textureLod(tN,p/300.+.37,0.).a-.5)*15.+grain*5.;
        float dans=smoothstep(0.,1.6,mg);o=mix(papier,dose(o,1.+.55*exp(-pow(max(mg,0.)/3.,2.))*m),dans);}
      // ses paupières : un lavis sombre qui se retire, plus chargé au bord
      if(ouvre<1.){vec2 y=u*2.-1.;float xm=min(1.15,R.x/R.y),A=1.25/(1.-.55*xm*xm),am=A*pow(ouvre,log(A/.41)/1.204)*(1.-.55*y.x*y.x*xm*xm), // même ouverture en portrait et en paysage
          dl=min(1.05*am-.06-y.y,y.y+.06+.95*am)+((texture2D(tN,p/760.).r-.5)*.08+(texture2D(tN,p/300.+.37).b-.5)*.03)*smoothstep(0.,.12,ouvre),fl=.010+.09*voile;
        float lueur=exp(-pow((dl+.02)/.16,2.));
        vec3 pau=mix(vec3(.17,.11,.17),vec3(.50,.27,.25),lueur*.62)*(1.+grain*.40+tache*.34+brosse*.30);pau*=1.-.42*exp(-pow((dl+fl)/.022,2.))*(1.-voile);
        o=mix(pau,dose(o,1.+1.1*smoothstep(.22,.0,dl)),smoothstep(-fl,fl,dl));}
      gl_FragColor=vec4(o,1.);
    }`});
  const passe=(m,cible)=>{quad.material=m;rendu.setRenderTarget(cible);rendu.render(sc,cam)};
  return{
    taille(w,h,dpr,bas,k){A.setSize(w*dpr,h*dpr);const a=Math.max(2,w/3/k|0),b=Math.max(2,h/3/k|0);B.setSize(a,b);C.setSize(a,b);pate.uniforms.R.value.set(w,h);pate.uniforms.bas.value=bas/k;pate.uniforms.k.value=k},
    portee(z){pate.uniforms.zl.value=z},
    glisse(x,y){pate.uniforms.glisse.value.set(x,y)},
    bas(b){pate.uniforms.bas.value=b/pate.uniforms.k.value}, // la marge de papier du bas, où se range le sac
    // le regard de l'héroïne : ouverture des yeux, flou du réveil (à partir de net mètres), couleurs perdues côté île (null : la vue normale)
    regard(e){const U=pate.uniforms;U.ouvre.value=e?e.ouvre:1;U.voile.value=e?e.voile:0;U.sans.value=e?e.sans:0;U.net.value=e?.net||0;U.marge.value=e?e.marge??200:0;
      if(e?.sans){const m=camera.matrixWorld.elements,h=Math.tan(camera.fov*Math.PI/360),l=h*camera.aspect;U.oeil.value.set(m[0]*l,m[4]*h,-m[8],m[1]*l,m[5]*h,-m[9],m[2]*l,m[6]*h,-m[10])}},
    peindre(scene){
      rendu.setRenderTarget(A);rendu.clear();rendu.render(scene,camera);
      pate.uniforms.pp.value.set(camera.near,camera.far);
      flou.uniforms.t.value=A.texture;flou.uniforms.d.value.set(1/C.width,0);passe(flou,C);
      flou.uniforms.t.value=C.texture;flou.uniforms.d.value.set(0,1/B.height);passe(flou,B);
      const v=pate.uniforms.voile.value;if(v>0)for(let i=0,q=1.6*v;i<4;i++,q*=1.7){flou.uniforms.t.value=B.texture;flou.uniforms.d.value.set(q/C.width,0);passe(flou,C);flou.uniforms.t.value=C.texture;flou.uniforms.d.value.set(0,q/B.height);passe(flou,B)}
      passe(pate,null);
    }};
}
