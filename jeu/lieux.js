// Ce que chaque lieu attend (les objets des énigmes) et ce qui se met à y vivre une fois réveillé.
import * as T from './lib/three.module.min.js';
import {sol,LIEUX,TABLEAUX,mat,fond,boule,cyl,tube,ombre,pose,lisse,alea,marque,U} from './monde.js';
import {cone,mele,modele,petale,limbe,feuillage,VERTS,ROSES} from './formes.js';
import {pierres} from './bati.js';

const sin=Math.sin,cos=Math.cos,PI=Math.PI,peint=()=>mat('#fff',{vc:1,vie:1,pied:1,marque:marque(cur)}),fin=()=>mat('#fff',{vc:1,vie:1,pied:1,brin:1,double:1,marque:marque(cur)});let cur='';
const elan=k=>k<=0?0:k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2; // dépasse un peu, puis se pose

export function lieux(scene,W){
  const P={modeles:{}},bloc=(n,r)=>W.obstacles.push([...LIEUX[n],r]);
  const groupe=(n,dy=0)=>{cur=n;const[x,z]=LIEUX[n],g=new T.Group();g.position.set(x,sol(x,z)+dy,z);scene.add(g);P.modeles[n]=g;return g};
  const piece=(l,g,m=peint())=>{const o=ombre(new T.Mesh(fond(l),m));g.add(o);return o};

  // plage : une étoile de mer desséchée, qui se remet à danser
  {const g=groupe('etoileMer',.02),l=[[boule(.24,14,10),'#ff9a5c',[0,.10,0],[0,0,0],[1,.6,1]]],bras=[];bloc('etoileMer',.35);g.scale.setScalar(1.5);piece(l,g);
   for(let i=0;i<5;i++){const b=new T.Group();b.rotation.y=i*1.257;g.add(b);const c=new T.Group();b.add(c);piece([[boule(.17,12,8),'#ff8a4d',[0,.09,.30],[0,0,0],[.85,.55,1.7]],[boule(.035,6,5),'#fff0cf',[0,.18,.26]],[boule(.03,6,5),'#fff0cf',[0,.16,.42]]],c);bras.push(c)}
   const y=new T.Mesh(fond([[boule(.045,8,6),'#fff',[-.08,.24,.10]],[boule(.045,8,6),'#fff',[.08,.24,.10]]]),new T.MeshBasicMaterial({color:'#2e1a2a'}));g.add(y);const y0=g.position.y;
   P.etoileMer=k=>{const t=U.temps.value;y.visible=k>.5;bras.forEach((b,i)=>b.rotation.x=k*(-.28+.24*sin(t*4+i*1.3)));g.rotation.y=k*.35*sin(t*1.3);g.position.y=y0+k*.22*Math.abs(sin(t*4))}}

  // prairie : une fleur géante fanée, qui se redresse
  {const g=groupe('fleur',-.05);g.scale.setScalar(1.25);bloc('fleur',.35);piece([[boule(.34,14,8),'#8a5a3c',[0,0,0],[0,0,0],[1.5,.4,1.5]]],g);
   const a=new T.Group(),b=new T.Group(),c=new T.Group();g.add(a);a.add(b);b.position.y=1.1;b.add(c);c.position.y=1.1;
   const tige=(q,az,h)=>{const m=modele();limbe(m,[.02*q,h,.02],az,.80,.40,.8);return[[tube([[0,-.02,0],[.05*q,.6,0],[0,1.12,0]],.065,10,8),['#357a34','#7cc04a']],[m.geo(),null]]};piece(tige(1,.3,.42),a,fin());piece(tige(-1,3.4,.36),b,fin());
   {const m=modele(),ax=[0,0,1];for(const[n,l,le,d]of[[8,.86,.10,0],[7,.66,.55,.5]])for(let i=0;i<n;i++)petale(m,[0,0,.04*d],(i+d)*2*PI/n,{long:l,large:.46,leve:le,creux:.22,c0:'#f2604f',c1:'#ffb39a',ax,bout:1.1});
    piece([[m.geo(),null],[boule(.26,14,10),['#c98a1e','#ffd95a'],[0,0,.12],[0,0,0],[1,1,.6]],...Array.from({length:14},(_,i)=>{const e=i*2.4,q=.06*Math.sqrt(i);return[boule(.035,6,4),'#fff0a8',[q*cos(e),q*sin(e),.28-.35*q]]}),[boule(.16,10,6),'#5fae42',[0,0,-.06]]],c,fin())}
   P.fleur=k=>{const e=elan(k);a.rotation.z=.35*(1-e);b.rotation.z=.95*(1-e);c.rotation.set(.9-1.0*e,0,.9*(1-e));c.scale.setScalar(.62+.5*e)}}

  // hameau : la corde à linge et le four à pain
  {const g=groupe('linge',-.05);g.rotation.y=.25;piece([[cyl(.05,.07,1.9,8),'#8a5a3c',[-1.3,.95,0]],[cyl(.05,.07,1.9,8),'#8a5a3c',[1.3,.95,0]],[tube([[-1.3,1.8,0],[0,1.66,0],[1.3,1.8,0]],.02,14,5),'#fff0cf'],[new T.BoxGeometry(.3,.36,.04),'#e8604c',[.88,1.52,0],[0,0,.05]]],g);
   W.obstacles.push([LIEUX.linge[0]-1.26,LIEUX.linge[1]+.3,.1],[LIEUX.linge[0]+1.26,LIEUX.linge[1]-.3,.1]);}
  {const g=groupe('four',-.08);g.scale.setScalar(1.15);bloc('four',1.15);piece([[cyl(1.0,1.06,.55,20),'#9a706c',[0,.27,0]],...Array.from({length:34},(_,i)=>{const h=Math.floor(i/17),e=(i%17+.5*h)*.3696;return[boule(.21,7,5),mele('#a8786e','#e6c0ac',(i*7%11)/11),[1.03*sin(e),.13+.26*h,1.03*cos(e)],[0,e,0],[1.0,.66,.5]]}),[boule(.95,20,12),['#d99a80','#f2c8ac','#ffe6cc'],[0,.55,0],[0,0,0],[1,.92,1]],
     ...Array.from({length:9},(_,i)=>{const e=(i/8-.5)*2.7;return[new T.BoxGeometry(.17,.19,.16),i%2?'#c9785e':'#a85a4a',[.43*sin(e),.62+.43*cos(e),.84-.10*cos(e)],[0,0,-e]]}),...[[.55,1.15,.42],[-.62,1.05,.35],[-.35,1.32,.1]].map(p=>[boule(.11,7,5),'#c98a78',p,[0,0,.3],[1.2,.6,.8]]),[cyl(.16,.2,.8,10),'#b9786a',[.1,1.6,-.4]],[cyl(.22,.22,.1,10),'#8f5a50',[.1,2.0,-.4]],[boule(.35,14,10),'#3a2430',[0,.62,.70],[0,0,0],[1,1,.72]],[new T.BoxGeometry(1.0,.1,.4),'#b9786a',[0,.56,1.02]]],g);
   const feu=new T.Mesh(boule(.24,12,8),new T.MeshBasicMaterial({color:'#ff9a3d'}));feu.position.set(0,.62,.86);feu.scale.z=.5;g.add(feu);
   const pain=piece([[boule(.24,14,8),'#d98d3f',[0,.74,1.06],[0,0,0],[1.4,.7,.8]]],g,mat('#fff',{vc:1}));pain.visible=false;P.painCuit=v=>pain.visible=v;
   P.four=k=>{feu.visible=k>0;feu.scale.set(k,k*(1+.18*sin(U.temps.value*9)),.5)}}

  // lac : un canard endormi, qui repart nager
  {const g=groupe('canard',.02),corps=new T.Group(),tete=new T.Group();g.add(corps);corps.add(tete);tete.position.set(0,.55,.42);g.scale.setScalar(1.25);
   piece([[boule(.5,18,12),'#fff4e2',[0,.38,0],[0,0,0],[.82,.72,1.15]],[boule(.3,12,8),'#e8dcd0',[.34,.42,-.06],[0,0,0],[.35,.75,1.2]],[boule(.3,12,8),'#e8dcd0',[-.34,.42,-.06],[0,0,0],[.35,.75,1.2]],[boule(.18,10,8),'#fff4e2',[0,.58,-.56],[-.7,0,0],[.8,.5,1.3]]],corps,mat('#fff',{vc:1,vie:1,marque:marque(cur)}));
   piece([[boule(.28,16,12),'#3f9a72',[0,.3,.02]],[cyl(.17,.22,.34,12),'#3f9a72',[0,.06,0]],[cyl(.185,.2,.07,12),'#fff',[0,-.06,0]],[boule(.14,10,8),'#f2a33a',[0,.24,.3],[0,0,0],[.9,.42,1.2]]],tete,mat('#fff',{vc:1,vie:1,marque:marque(cur)}));
   const oe=new T.Mesh(fond([[boule(.04,8,6),'#2e1a2a',[.2,.36,.18]],[boule(.04,8,6),'#2e1a2a',[-.2,.36,.18]]]),new T.MeshBasicMaterial({color:'#2e1a2a'}));tete.add(oe);
   const[x0,z0]=LIEUX.canard,y0=g.position.y;let part=0;
   P.canard=(k,dt=0)=>{const e=elan(k);tete.rotation.set(.75*(1-e),2.5*(1-e),0);tete.position.y=.42+.13*e;oe.scale.y=k>.3?1:.15;
     if(k<1)part=0;else part+=dt;const s=Math.max(0,part-2),a=1.35-s*.09,l=lisse(0,7,s),x=x0+(-5.5+6.5*cos(a)-x0)*l,z=z0+(15+5.5*sin(a)-z0)*l,h=sol(x,z);
     if(s>0&&dt>0){const c=Math.atan2(x-g.position.x,z-g.position.z);let d=c-g.rotation.y;d=Math.atan2(sin(d),cos(d));g.rotation.y+=d*Math.min(1,dt*2)}else if(!s)g.rotation.y=.5;
     g.position.set(x,s>0?Math.max(h,-.18)+.03*sin(U.temps.value*2):y0,z);corps.rotation.z=.05*sin(U.temps.value*2.2)*(s>0?1:0)}}

  // crique : un grand coquillage fermé, chatouilleux
  {const g=groupe('coquille',-.05);g.scale.setScalar(1.3);g.rotation.y=.2;bloc('coquille',1.1);
   const valve=(s)=>{const l=[];for(let i=0;i<9;i++){const a=-1.2+i*.3;l.push([boule(.5,12,8),i%2?'#ffd0bd':'#f08f86',[.42*sin(a),.12*s,.42*cos(a)-.05],[0,a,0],[.34,.36,1.05]])}l.push([boule(.2,10,8),'#d9786f',[0,.05*s,-.5],[0,0,0],[1.6,.8,.8]],[cyl(.62,.62,.03,22),'#fff0e6',[0,.02*s,.25]]);return l};
   piece(valve(-1),g).position.y=.24;const h=new T.Group();h.position.set(0,.30,-.5);g.add(h);piece(valve(1),h).position.set(0,0,.5);
   const pe=new T.Mesh(boule(.2,16,12),mat('#f4e6ff'));pe.position.set(0,.45,.3);g.add(pe);
   P.perle=v=>pe.visible=v;P.coquille=(k,rire=0)=>{h.rotation.x=-1.05*elan(k)-.10*Math.abs(sin(rire*40))*(rire>0?1:0);g.rotation.z=.05*sin(rire*36)*(rire>0?1:0)}}

  // cercle de pierres : la perle posée sur l'autel
  {const g=groupe('cercle',.62),m=new T.Mesh(boule(.3,20,14),new T.MeshBasicMaterial({color:'#fff3c4'}));m.scale.setScalar(1.2);g.add(m);P.autel=k=>{m.visible=k>0;m.position.y=.1+1.5*lisse(0,1,k)+.12*sin(U.temps.value*1.3)*k}}

  // forêt : un arbre creux, une chouette dans le noir
  {const g=groupe('creux',-.1);g.scale.setScalar(1.2);bloc('creux',1.0);
   piece([[cone([[0,-.1,0],[.03,.5,0],[.06,1.3,0],[-.05,2.4,0],[.1,3.5,0]],[.86,.66,.62,.52,.40],16,16),['#5a3428','#8a5236','#a86f48']],...[0,1.3,2.5,3.8,5].map(a=>[cone([[.35*cos(a),.55,.35*sin(a)],[.8*cos(a),.16,.8*sin(a)],[1.3*cos(a),-.05,1.3*sin(a)]],[.24,.17,.05],8,7),['#5a3428','#8a5236']]),[cone([[.2,2.6,0],[.8,3.0,.1],[1.3,3.7,.1]],[.20,.15,.10],7,6),'#8a5236'],[cone([[-.2,2.7,0],[-.7,3.1,.1],[-1.0,3.6,.2]],[.18,.13,.09],7,6),'#8a5236'],
     ...Array.from({length:20},(_,i)=>{const a=i*2.4;return cos(a-1.57)>.55?null:[new T.BoxGeometry(.05,.7,.03),'#6b3f2c',[.60*cos(a),.7+.11*i,.60*sin(a)],[0,PI/2-a,.06*sin(i)]]}).filter(Boolean),[new T.TorusGeometry(.44,.075,7,20),['#7a4630','#b57a50'],[.02,1.55,.56],[-.05,0,0],[1,1.2,.8]],[boule(.42,16,12),'#38222c',[.02,1.55,.44],[0,0,0],[1,1.2,.5]],
     [feuillage([[0,3.9,0,1.1],[1.2,3.9,.2,.82],[-1.0,3.7,.2,.80],[.3,4.7,.1,.78],[-.5,4.4,-.2,.7],[.2,3.7,-.8,.8]],VERTS,{graine:12,par:9,taille:.46}),null]],g,fin());
   const c=new T.Group();c.position.set(.02,1.38,.62);g.add(c);P.chouette=c;piece([[boule(.27,16,12),'#c98d5c',[0,.05,0],[0,0,0],[1,1.15,.7]],[boule(.13,12,8),'#fff0dc',[-.1,.17,.13],[0,0,0],[1,1,.4]],[boule(.13,12,8),'#fff0dc',[.1,.17,.13],[0,0,0],[1,1,.4]],[cyl(.0,.05,.09,6),'#f2a33a',[0,.09,.21],[2.6,0,0]],[cyl(0,.07,.16,6),'#a86f45',[-.17,.36,0],[0,0,.35]],[cyl(0,.07,.16,6),'#a86f45',[.17,.36,0],[0,0,-.35]]],c,mat('#fff',{vc:1,vie:1,marque:marque(cur)}));
   const y=new T.Mesh(fond([[boule(.06,10,8),'#fff',[-.1,.17,.18],[0,0,0],[1,1,.4]],[boule(.06,10,8),'#fff',[.1,.17,.18],[0,0,0],[1,1,.4]]]),new T.MeshBasicMaterial({color:'#2e1a2a'}));c.add(y);
   P.creux=k=>{const t=U.temps.value,cl=k>=1&&t%4.3<.14;y.scale.y=k>.4&&!cl?1:.12;y.position.y=k>.4&&!cl?0:.15;c.position.z=.50+.2*elan(k);c.rotation.z=k>=1?.22*sin(t*.7):0}}

  // verger : un nid où il manque un œuf
  {const g=groupe('nid',-.08);bloc('nid',.5);g.scale.setScalar(1.2);piece([[tube([[0,0,0],[.04,.5,0],[0,1.0,0]],.2,10,10),'#8a5236'],[tube([[0,.8,0],[.45,1.15,0],[.6,1.7,-.1]],.08,8,7),'#8a5236'],[feuillage([[.62,1.98,-.12,.46],[1.0,1.78,0,.32],[.30,2.12,-.2,.30]],ROSES,{graine:5,taille:.24,large:.72,pistil:'#ffd95a'}),null],[cone([[0,-.1,0],[.02,.2,0],[.04,.6,0]],[.34,.24,.20],10,5),['#5a3428','#8a5236']],...Array.from({length:16},(_,i)=>[tube([[.30*cos(i*.39),1.08+.05*(i%3),.30*sin(i*.39)],[.40*cos(i*.39+.25),1.14+.05*(i%2),.40*sin(i*.39+.25)],[.36*cos(i*.39+.6),1.24,.36*sin(i*.39+.6)]],.018,4,4),i%2?'#8a5a3c':'#d9a066']),[new T.TorusGeometry(.32,.11,8,20),'#b57a4c',[0,1.12,0],[1.57,0,0]],[new T.TorusGeometry(.29,.09,8,20),'#c98d5c',[.01,1.2,.01],[1.6,.1,0]],[cyl(.3,.2,.1,14),'#8a5a3c',[0,1.06,0]],[boule(.12,12,10),'#bfe3e6',[-.11,1.19,-.04],[.3,0,.3],[.85,1.15,.85]],[boule(.12,12,10),'#bfe3e6',[.1,1.19,-.09],[.2,0,-.3],[.85,1.15,.85]]],g,fin());
   const o=new T.Mesh(boule(.12,12,10).scale(.85,1.15,.85),mat('#8fd3e0'));o.position.set(0,1.2,.11);g.add(o);P.nid=k=>o.visible=k>0}

  // jardin : une vasque de pierre, d'où part une liane en fleurs
  {const g=groupe('vase',-.05);g.scale.setScalar(1.2);bloc('vase',.75);piece([[cyl(.42,.55,.2,18),'#c98a86',[0,.1,0]],[cyl(.18,.3,.35,14),'#d9a09a',[0,.36,0]],[cyl(.68,.26,.45,20),'#c98a86',[0,.72,0]],[new T.TorusGeometry(.66,.07,8,24),'#e6b8b0',[0,.94,0],[1.57,0,0]],[cyl(.6,.6,.04,18),'#7a4a35',[0,.91,0]]],g);
   const v=new T.Group();v.position.y=.9;g.add(v);const L=[];for(let i=0;i<5;i++){const a=i*1.257+.3,p=[[0,0,0],[.3*cos(a),.9,.3*sin(a)],[.95*cos(a),1.5,.95*sin(a)],[1.5*cos(a+.3),1.1,1.5*sin(a+.3)],[1.6*cos(a+.5),.5,1.6*sin(a+.5)]];L.push([tube(p,.05,16,6),'#3f9a5a']);p.slice(1).forEach(([x,y,z],j)=>{L.push([boule(.17,10,7),['#ffb84d','#b98cff','#ff7d6b'][(i+j)%3],[x,y+.06,z],[0,j,0],[1.1,.6,1.1]],[boule(.07,8,6),'#fff4d0',[x,y+.16,z]],[boule(.17,8,6),'#5fb99a',[x+.14,y-.05,z+.1],[0,j,.3],[1.2,.2,.6]])})}
   piece(L,v,mat('#fff',{vc:1}));P.vase=k=>{v.visible=k>0;const e=Math.max(.01,elan(k));v.scale.set(e,e*(1+.02*sin(U.temps.value*1.5)),e);v.rotation.y=(1-k)*2}}

  // ---- les habitants : ils n'existent que là où la couleur est revenue ------------------------
  const r=alea(77),D=new T.Object3D(),bandes=[];
  const bande=(lieu,n,g,m,f,op={})=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!op.ombre;o.count=0;if(op.teintes)for(let i=0;i<n;i++)o.setColorAt(i,new T.Color(op.teintes[i%op.teintes.length]));scene.add(o);
    const S=Array.from({length:n},()=>[r(),r(),r(),r()]);bandes.push({lieu,n,o,f,S})};
  const plat=c=>new T.MeshBasicMaterial({color:c||'#fff',side:T.DoubleSide});
  // ce qui vole a la tête vers z ; les ailes battent dans le dessin, d'autant plus qu'on s'éloigne du corps, et chacun à son heure. plane : de longs moments sans un battement
  const battant=(ampleur,vitesse,plane)=>{const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.temps=U.temps;s.vertexShader='uniform float temps;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float numero=float(gl_InstanceID)*2.4,elan=${plane?"smoothstep(.1,.8,sin(temps*.6+numero*1.7))":'1.'},bat=sin(temps*${vitesse.toFixed(1)}+numero)*elan,bout=abs(position.x);
    transformed.y+=bout*bout*${ampleur.toFixed(2)}*bat;transformed.x*=1.-min(.6,bout*${(ampleur*.35).toFixed(3)}*abs(bat));`)};return m};
  // les ailes se décrivent d'un côté, de l'épaule à la pointe : [écart, hauteur, bord avant, bord arrière, couleur]
  const voilure=(m,l,k)=>{for(const s of[-1,1])l.map(([x,y,a,b,c])=>[a,b].map(z=>m.pt([s*x*k,y*k,z*k],[0,1,0],c))).forEach((q,i,t)=>i&&m.quad(t[i-1][0],t[i-1][1],q[1],q[0]));return m};
  const oiseau=(k,dos,bout,ventre,bec)=>{const m=voilure(modele(),[[.05,.06,.17,-.15,dos],[.30,.17,.25,-.11,dos],[.52,.21,.27,-.06,dos],[.82,.17,.13,-.09,dos],[.90,.15,.07,-.10,bout],[1.18,.09,-.20,-.23,bout]],k),q=(x,z)=>m.pt([x*k,.05*k,z*k],[0,1,0],ventre[1]);m.quad(q(-.04,-.18),q(-.12,-.46),q(.12,-.46),q(.04,-.18));
    return fond([[m.geo(),null],[boule(.105,10,8),ventre,[0,.04*k,0],[0,0,0],[k,.95*k,2.8*k]],[boule(.09,9,7),ventre,[0,.10*k,.27*k],[0,0,0],k],[cyl(.002,.035,.15,6),bec,[0,.085*k,.40*k],[1.65,0,0],k]])};
  const papillon=k=>{const m=voilure(modele(),[[.01,.02,.05,.0,'#fff'],[.10,.03,.21,.01,'#fff'],[.20,.04,.27,.03,'#fff'],[.27,.04,.24,.09,'#d9c8d0'],[.29,.04,.17,.14,'#d9c8d0']],k);voilure(m,[[.01,.01,.0,-.05,'#fff'],[.10,.02,.0,-.16,'#fff'],[.18,.02,-.02,-.17,'#ffe9c4'],[.21,.02,-.06,-.12,'#ffe9c4']],k);return fond([[m.geo(),null],[boule(.03,6,5),'#4a3440',[0,.02*k,.02*k],[0,0,0],[k*.8,k*.8,k*4]]])};
  // vole(centre, rayon, hauteur) : boucles souples, cap dans le sens du vol, penché dans les virages
  const vole=(cx,cz,R,h,v)=>(i,t,s)=>{const w=(.5+s[0]*.7)*v,a=t*w+s[1]*6.3,ra=R*(.25+.75*s[2]),X=a=>cx+ra*cos(a)+R*.28*sin(a*2.3+s[3]*6),Z=a=>cz+ra*.8*sin(a)+R*.28*cos(a*1.7+s[0]*6),x=X(a),z=Z(a),cap=a=>Math.atan2(X(a+.01)-X(a),Z(a+.01)-Z(a)),c=cap(a),vire=cap(a+.05)-c;
    D.position.set(x,Math.max(0,sol(x,z))+h*(.6+.7*s[3])+h*.18*sin(t*1.3+s[1]*9),z);D.rotation.set(0,c,-Math.max(-.6,Math.min(.6,6*sin(vire))));D.scale.setScalar(.8+.5*s[1])};
  const T0=n=>TABLEAUX[n];
  bande('prairie',26,papillon(1),battant(3.2,13,0),vole(...T0('prairie').slice(0,2),19,1.9,.35),{teintes:['#ffb84d','#fff4e2','#ff7d6b','#8fd3f0']});
  const mouette=()=>[oiseau(.95,'#c9d3df','#4d4858',['#c3cad8','#ffffff','#ffffff'],'#f2a03a'),battant(.42,7,1)];bande('plage',9,...mouette(),vole(0,80,17,6,.28));
  bande('cap',9,...mouette(),vole(5,-70,16,7,.28));
  bande('verger',16,oiseau(.46,'#ffffff','#a89aa8',['#e8d8d0','#fff6ea'],'#ffc85a'),battant(2.2,14,1),vole(...T0('verger').slice(0,2),15,3.0,.55),{teintes:['#3f8fd0','#e8604c','#ffd34d']});
  bande('verger',70,new T.CircleGeometry(.10,6).scale(1,.7,1),plat('#ffb0c4'),(i,t,s)=>{const q=(t*.10*(.7+s[2])+s[3])%1,x=T0('verger')[0]+(s[0]-.5)*40+3*q+.6*sin(t*1.4+i),z=T0('verger')[1]+(s[1]-.5)*28;D.position.set(x,Math.max(0,sol(x,z))+4.2*(1-q),z);D.rotation.set(t*1.7+i,t+i,0);D.scale.setScalar(sin(q*PI)**.4)});
  bande('jardin',60,new T.CircleGeometry(.11,6).scale(1,.7,1),plat('#c9a4ff'),(i,t,s)=>{const q=(t*.07*(.7+s[2])+s[3])%1,a=s[0]*6.3+q*3,R=3+17*s[1],x=T0('jardin')[0]+R*cos(a),z=T0('jardin')[1]+R*.8*sin(a);D.position.set(x,Math.max(0,sol(x,z))+.3+7*q,z);D.rotation.set(t+i,t*1.3+i,0);D.scale.setScalar(sin(q*PI)**.5)});
  for(const[n,c,k]of[['foret','#fff08a',46],['pierres','#ffe9a0',34]])bande(n,k,boule(.075,8,6),plat(c),(i,t,s)=>{const[a,b,q]=T0(n),x=a+(s[0]-.5)*q*1.9+1.3*sin(t*.5+i),z=b+(s[1]-.5)*q*1.7+1.3*cos(t*.43+i*2);D.position.set(x,Math.max(0,sol(x,z))+.6+2.1*s[2]+.5*sin(t*.8+i),z);D.rotation.set(0,0,0);D.scale.setScalar(.5+.9*Math.max(0,sin(t*1.6+i*1.7)))});
  // lac : les poissons sautent
  bande('lac',12,fond([[boule(.26,12,8),'#fff',[0,0,0],[0,0,0],[.45,.6,1.3]],[boule(.16,8,6),'#fff',[0,.02,-.40],[0,0,0],[.2,1.1,.6]]]),mat('#fff'),(i,t,s)=>{const q=((t*.16+s[3])%1)*4.2,a=s[0]*6.3+Math.floor(t*.16+s[3])*2.4,x=-12.2+(3+8*s[1])*cos(a),z=15.9+(2+5.5*s[2])*sin(a);if(q>1){D.scale.setScalar(0);return}D.scale.setScalar(1.15);const d=a+1;D.position.set(x+2.4*(q-.5)*sin(d),-.35+1.7*4*q*(1-q),z+2.4*(q-.5)*cos(d));D.rotation.set((q-.5)*2.4,d,0,'YXZ')},{ombre:1,teintes:['#ff8a4d','#ffb84d','#f25f4c']});
  // crique : les crabes vont de côté
  bande('crique',13,fond([[boule(.3,14,8),'#e8503f',[0,.22,0],[0,0,0],[1.25,.62,.85]],[boule(.12,10,8),'#ff7d6b',[.42,.32,.18],[0,0,0],[1,.8,1.2]],[boule(.12,10,8),'#ff7d6b',[-.42,.32,.18],[0,0,0],[1,.8,1.2]],[boule(.06,8,6),'#fff',[.1,.46,.16]],[boule(.06,8,6),'#fff',[-.1,.46,.16]],[boule(.03,6,5),'#2e1a2a',[.1,.47,.21]],[boule(.03,6,5),'#2e1a2a',[-.1,.47,.21]],...[-1,1].flatMap(c=>[-.12,.06].map(z=>[cyl(.03,.02,.3,5),'#c23f33',[c*.36,.1,z],[0,0,c*.7]]))]),mat('#fff',{vc:1}),(i,t,s)=>{const a=s[0]*6.3,q=5+7*s[1],b=2.2*sin(t*(.35+.3*s[2])+s[3]*6),x=-46+q*cos(a)+b,z=58+q*.7*sin(a);const h=sol(x,z);if(h<.12){D.scale.setScalar(0);return}D.position.set(x,h+.03*Math.abs(sin(t*9+i)),z);D.rotation.set(0,.25*sin(i),.07*sin(t*11+i));D.scale.setScalar(.8+.5*s[2])},{ombre:1});
  // hameau : la fumée des cheminées et du four
  {const c=[[26.2,15.6],[17.6,8.8],[21.6,6.2],[31.2,11.4]].map(([x,z])=>[x*1.22,z*1.22,3.5]);c.push([LIEUX.four[0]+.1,LIEUX.four[1]-.45,2.3]);bande('hameau',40,boule(.34,10,8),plat('#fff8ee'),(i,t,s)=>{const[x,z,h]=c[i%5],q=(t*.14+Math.floor(i/5)/8+s[0]*.05)%1;D.position.set(x+1.6*q*q+.18*sin(t+i),sol(x,z)+h+3.6*q,z);D.rotation.set(0,0,0);D.scale.setScalar(.25+1.3*sin(q*PI)*(.4+.6*q))})}
  // moulins : des cerfs-volants
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,.9,0,-.6,.1,0,.6,.1,0,0,-1.1,0,.6,.1,0,-.6,.1,0,0,-1.1,0,.22,-1.7,0,-.05,-1.5,0,.1,-1.7,0,-.18,-2.3,0,.22,-2.1,0],3));bande('moulins',7,g,plat(),(i,t,s)=>{const[a,b]=T0('moulins'),x=a+(s[0]-.5)*28+1.4*sin(t*.6+i),z=b+(s[1]-.5)*22;D.position.set(x,Math.max(0,sol(x,z))+5+2.5*s[2]+.7*sin(t*.9+i*2),z);D.rotation.set(-.35,.3*sin(t*.5+i),.35*sin(t*.8+i));D.scale.setScalar(.9+.5*s[3])},{teintes:['#e8503f','#ffd34d','#3f8fae','#b978ff']})}
  // k(lieu) : 0 endormi, 1 réveillé ; on n'anime que ce qui est assez près pour se voir
  W.habite=(t,k,x,z,oeil)=>{for(const b of bandes){const v=k(b.lieu),[a,c,q]=T0(b.lieu),n=v>0&&Math.hypot(a-x,c-z)<q+48?Math.ceil(b.n*Math.min(1,v)):0;b.o.count=n;b.o.visible=n>0;if(!n)continue;for(let i=0;i<n;i++){b.f(i,t,b.S[i]);D.scale.multiplyScalar(lisse(12.5,17,D.position.distanceTo(oeil))); /* pas d'aile en gros plan */D.updateMatrix();b.o.setMatrixAt(i,D.matrix)}b.o.instanceMatrix.needsUpdate=true}};
  return P;
}
