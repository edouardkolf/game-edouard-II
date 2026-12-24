// La petite fille : une silhouette lisible de loin (grand chapeau, robe corail), pas de gros plan.
import * as T from './lib/three.module.min.js';
import {mat,fond,boule,cyl,tube,ombre} from './monde.js';
const V={vc:1};
export function fille(){
  const g=new T.Group(),corps=new T.Group(),tete=new T.Group();g.add(corps);
  const piece=(l,p,parent=corps)=>{const o=new T.Mesh(fond(l),mat('#fff',V));o.position.set(...p);parent.add(o);return o};
  const peau='#f6c39c',robe='#ee4f45',chev='#3a2334',paille='#ffd672';
  piece([[cyl(.13,.36,.62,18),robe,[0,.02,0]],[boule(.14,14,10),robe,[0,.32,0]],[cyl(.365,.37,.05,18),'#fff1dc',[0,-.28,0]],[boule(.2,12,8),'#2f8f8a',[0,.12,-.2],[0,0,0],[.85,1,.6]],[cyl(.05,.05,.12,8),'#c98a4a',[0,.33,-.24],[0,0,1.57]]],[0,.76,0]);
  const jambe=x=>piece([[cyl(.062,.055,.32,8),peau,[0,-.13,0]],[cyl(.085,.08,.16,10),'#2f5f8a',[0,-.33,0]],[boule(.09,10,8),'#2f5f8a',[0,-.39,.05],[0,0,0],[.95,.7,1.35]]],[x,.48,0]);
  const bras=x=>piece([[boule(.085,10,8),robe,[0,0,0]],[tube([[0,0,0],[x*.25,-.2,.02],[x*.35,-.38,.05]],.048,8,7),peau],[boule(.062,8,6),peau,[x*.36,-.4,.05]]],[x,1.05,0]);
  const jg=jambe(-.12),jd=jambe(.12),bg=bras(-.16),bd=bras(.16);
  tete.position.y=1.18;corps.add(tete);
  piece([[boule(.3,20,14),peau,[0,.2,.02],[0,0,0],[1,.94,.95]],[boule(.335,20,14),chev,[0,.24,-.10],[0,0,0],[1.03,1,.9]],[boule(.3,18,10),chev,[0,.40,.03],[.2,0,0],[1,.4,.93]],[boule(.12,10,8),chev,[-.29,.08,-.04],[0,0,0],[.7,1.3,1]],[boule(.12,10,8),chev,[.29,.08,-.04],[0,0,0],[.7,1.3,1]],
    [boule(.05,8,6),'#ef8f7c',[-.17,.1,.27],[0,0,0],[1,.6,.4]],[boule(.05,8,6),'#ef8f7c',[.17,.1,.27],[0,0,0],[1,.6,.4]]],[0,0,0],tete);
  const oeil=x=>piece([[boule(.054,10,8),'#2a1626',[0,0,0],[0,0,0],[.85,1.35,.5]],[boule(.014,6,5),'#ffffff',[.012,.025,.02]]],[x,.145,.293],tete);const og=oeil(-.105),od=oeil(.105);
  const chapeau=piece([[cyl(.6,.63,.035,32),paille,[0,0,0]],[cyl(.25,.33,.2,24),paille,[0,.1,0]],[boule(.25,20,10),paille,[0,.2,0],[0,0,0],[1,.45,1]],[cyl(.325,.338,.075,24),'#2f8f8a',[0,.055,0]],[tube([[0,.04,-.33],[.1,-.05,-.55],[.06,-.2,-.72]],.035,8,6),'#2f8f8a']],[0,.40,-.07],tete);chapeau.rotation.x=-.44;
  const main=new T.Group();main.position.set(.06,-.42,.08);bd.add(main);
  ombre(g);tete.traverse(o=>o.receiveShadow=false); // le chapeau n'assombrit pas le visage
  g.scale.setScalar(1.12);
  let ph=0,cl=2,non=0,t=0;
  return{g,main,
    non(){non=1},
    // e : marche (0-1), monte, geste (0-1), joie (0-1), regard
    anime(dt,e){
      t+=dt;ph+=dt*9.5*(e.monte?.8:1);const s=Math.sin(ph),m=e.marche||0,r=Math.sin(t*2.1);
      jg.rotation.x=s*.75*m;jd.rotation.x=-s*.75*m;
      const ge=e.geste||0,jo=e.joie||0;
      bg.rotation.set(-s*.8*m-(e.monte?2.3+s*.5:0)-jo*2.7,0,-.08-jo*.35);bd.rotation.set(s*.8*m-(e.monte?2.3-s*.5:0)-ge*1.45-jo*2.7,0,.08+jo*.35);
      const b=Math.abs(Math.cos(ph))*m;corps.position.y=b*.09+Math.abs(Math.sin(t*7))*.22*jo;corps.scale.set(1-b*.04,1+b*.06+r*.008*(1-m),1-b*.04);
      corps.rotation.set(.1*m+ge*.32,0,s*.045*m);
      non=Math.max(0,non-dt*1.1);tete.rotation.set(-(e.monte?.35:0)-jo*.25-ge*.1,Math.sin(non*20)*.5*Math.min(1,non*3),r*.025-s*.03*m);
      chapeau.position.y=.40+b*.03;
      cl-=dt;if(cl<0)cl=1.6+Math.random()*3;const c=cl<.12?.1:1;og.scale.y=od.scale.y=c;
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
