// La fin. L'île entière revit, sauf une chose restée au crayon : en haut du phare dort son vieux gardien, un peintre.
// Élodie lui rend ses couleurs, ils construisent ensemble sa barque, il lui laisse sa casquette, et il part réveiller l'île d'en face.
import * as T from './lib/three.module.min.js';
import {mat,fond,boule,cyl,tube,ombre,lisse,sol,sommeil,U} from './monde.js';
import {alea,cone,mele,modele} from './formes.js';
import {toitPointu} from './bati.js';
import {fille,objet} from './fille.js';

const {sin,cos,PI,abs,max,min,hypot,atan2,tan}=Math,TAU=PI*2;
const bloc=(a,b,c)=>new T.BoxGeometry(a,b,c),tore=(R,r,n=20,arc=TAU)=>new T.TorusGeometry(R,r,8,n,arc);
const V3=(...a)=>new T.Vector3(...a);

// ---- ce que le doigt a peint : une petite image, sur un plan face à nous ; la couleur s'y étale d'elle-même -------------
function buvard(dort,n=120,m=120){
  const but=new Float32Array(n*m),la=new Float32Array(n*m),d=new Uint8Array(n*m),avant=new Float32Array(n*m),t=new T.DataTexture(d,n,m,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;dort.t.value=t;
  const o=V3(),x=V3(),y=V3(),z=V3(),p=V3(),r=new T.Ray();let l=1,h=1,pas=0,change=true;
  const B={retenue:.10, // retenue : ce que la couleur perd en s'étalant d'une case ; 0, elle gagne tout
    // le plan passe par c, face à la caméra, large de L et haut de H
    place(c,L,H,camera){l=L;h=H;camera.matrixWorld.extractBasis(x,y,z);o.copy(c).addScaledVector(x,-l/2).addScaledVector(y,-h/2);dort.o.value.copy(o);dort.x.value.copy(x).divideScalar(l);dort.y.value.copy(y).divideScalar(h)},
    vide(){but.fill(0);la.fill(0);d.fill(0);t.needsUpdate=true;B.retenue=.10;dort.tout.value=0},
    // le point du plan sous (a, b), en parts d'écran de -1 à 1
    vise(a,b,camera){r.origin.copy(camera.position);r.direction.set(a,b,.5).unproject(camera).sub(camera.position).normalize();const k=p.copy(o).sub(r.origin).dot(z)/r.direction.dot(z);return r.at(k,V3())},
    ou(q){p.copy(q).sub(o);return[p.dot(x)/l*n,p.dot(y)/h*m]},
    touche(q,R){const[a,b]=B.ou(q),ra=R/l*n,rb=R/h*m;for(let j=max(0,Math.floor(b-rb));j<=min(m-1,b+rb);j++)for(let i=max(0,Math.floor(a-ra));i<=min(n-1,a+ra);i++){const e=hypot((i+.5-a)/ra,(j+.5-b)/rb),v=lisse(1,.5,e),k=j*n+i;if(v>but[k])but[k]=v}change=true},
    // la part déjà peinte d'une forme, donnée par ses cases
    part:cases=>{let s=0;for(const k of cases)s+=but[k]>.5;return s/(cases.length||1)},
    // une case encore au crayon, vers le milieu de la forme
    reste(cases){const l=cases.filter(k=>but[k]<.4);if(!l.length)return null;const k=l[Math.floor(Math.random()*l.length)];return p.copy(o).addScaledVector(x,(k%n+.5)/n*l_()).addScaledVector(y,(Math.floor(k/n)+.5)/m*h).clone()},
    // les cases que couvre un objet, vu de face
    silhouette(g){const s=new Set(),v=V3();g.updateWorldMatrix(true,true);g.traverse(q=>{if(!q.isMesh||!q.visible||q.material.transparent||q.renderOrder===1)return;const P=q.geometry.attributes.position;for(let i=0;i<P.count;i++){const[a,b]=B.ou(v.fromBufferAttribute(P,i).applyMatrix4(q.matrixWorld));if(a>=0&&b>=0&&a<n&&b<m)s.add(Math.floor(b)*n+Math.floor(a))}});return[...s]},
    avance(dt){if((pas+=dt)>.05){pas=0;avant.set(but);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=j*n+i;if(avant[k]>=1)continue;const v=max(i?avant[k-1]:0,i<n-1?avant[k+1]:0,j?avant[k-n]:0,j<m-1?avant[k+n]:0)-B.retenue;if(v>but[k]){but[k]=v;change=true}}}
      if(!change)return;let s=0;const q=1-Math.exp(-dt*7);for(let k=0;k<but.length;k++){const e=but[k]-la[k];if(e>.002){la[k]+=e*q;d[k]=255*la[k];s++}}t.needsUpdate=true;if(!s)change=false}};
  const l_=()=>l;return B}

// ---- la terrasse, en haut du phare ----------------------------------------------------------------------------
// Vue de près, le phare a grandi : un plancher rond, sa lanterne, la mer tout autour, et le coin du gardien.
export const HAUT_PHARE=V3(5,22,-74);
function terrasse(scene,W,dort){
  const g=new T.Group();g.position.copy(HAUT_PHARE);scene.add(g);const r=alea(23),BOIS=['#6b4432','#a8714a','#cf9a68'],FER='#6d3a4c',CREME='#fff4e2',R=3.55;
  const uni=()=>mat('#fff',{vc:1}),croquis=()=>mat('#fff',{vc:1,vie:1,dort}),piece=(l,p=g,m=uni())=>{const o=ombre(new T.Mesh(fond(l),m));p.add(o);return o};
  // la tour sous nos pieds, ses bandes rouges et crème
  const ray=h=>2.45+.045*(-1.2-h),bande=(a,b,c)=>[cone([0,1,2].map(i=>[0,a+(b-a)*i/2,0]),[0,1,2].map(i=>ray(a+(b-a)*i/2)),36,4),c];
  piece([[cone([[0,-1.2,0],[0,-.75,0],[0,-.35,0],[0,-.06,0]],[2.46,2.66,3.2,3.56],44,8),['#7a3f48','#a8606a']],bande(-3.6,-1.2,['#c23a3c','#ee6450']),bande(-6,-3.6,['#e6d3cd','#fff8ea']),bande(-8.4,-6,['#c23a3c','#ee6450']),bande(-14.2,-8.4,['#e6d3cd','#fff8ea']),
    ...[-1.2,-3.6,-6].map(h=>[tore(ray(h)+.02,.06,40),CREME,[0,h,0],[PI/2,0,0]]),[tore(3.56,.10,48),'#8a4a52',[0,-.02,0],[PI/2,0,0]],[cyl(3.55,3.55,.10,48),'#8f5f40',[0,-.05,0]]]);
  // le plancher : des lames, chacune de son ton
  piece(Array.from({length:14},(_,i)=>{const z=-R+(i+.5)*2*R/14,l=2*Math.sqrt(max(.1,R*R-(abs(z)+.10)**2));return[bloc(l,.05,2*R/14-.035),mele('#b07a4c','#dcab76',.15+.7*r()),[0,.012+.006*r(),z]]}));
  // la rambarde, ouverte de notre côté
  const A0=.98,arc=(h,q)=>[tube(Array.from({length:30},(_,i)=>{const a=A0+(TAU-2*A0)*i/29;return[3.42*sin(a),h,3.42*cos(a)]}),q,90,7),FER];
  piece([arc(1.02,.050),arc(.56,.026),arc(.20,.026),...Array.from({length:19},(_,i)=>{const a=A0+(TAU-2*A0)*i/18;return[cyl(.034,.040,1.02,7),FER,[3.42*sin(a),.51,3.42*cos(a)]]}),...[A0,TAU-A0].flatMap(a=>[[cyl(.06,.07,1.10,9),FER,[3.42*sin(a),.55,3.42*cos(a)]],[boule(.095,12,8),'#ffd34d',[3.42*sin(a),1.16,3.42*cos(a)]]])]);
  // la lanterne
  const la=new T.Group();la.position.set(-1.45,0,-1.45);g.add(la);
  piece([[cyl(1.02,1.10,.72,28),['#c23a3c','#ee6450'],[0,.36,0]],[tore(1.04,.06,30),CREME,[0,.73,0],[PI/2,0,0]],[tore(1.10,.06,30),CREME,[0,.05,0],[PI/2,0,0]],...Array.from({length:8},(_,i)=>[cyl(.035,.035,2.3,6),FER,[.90*cos(i*PI/4+.39),1.88,.90*sin(i*PI/4+.39)]]),...[1.50,2.26].map(h=>[tore(.90,.025,32),FER,[0,h,0],[PI/2,0,0]]),[tore(.98,.08,30),FER,[0,3.02,0],[PI/2,0,0]],
    ...toitPointu({n:8,R:1.36,h:1.35,y:3.06,rangs:5,tons:['#c23a3c','#ee6450'],large:.24,graine:4})],la,mat('#fff',{vc:1,double:1}));
  const verre=new T.Mesh(cyl(.84,.84,2.28,24),new T.MeshBasicMaterial({color:'#ffe9a0'}));verre.position.y=1.88;la.add(verre);
  const coeur=new T.Mesh(boule(.42,18,14),new T.MeshBasicMaterial({color:'#fffdf0'}));coeur.scale.set(1,1.5,1);coeur.position.set(.18,1.88,.52);la.add(coeur);
  // le coin du gardien : tout y dort encore au crayon
  const ber=new T.Group();ber.position.set(.42,0,.05);ber.rotation.y=-.18;g.add(ber); // le fauteuil à bascule
  const X=.70,dos=(y)=>-.60-.22*(y-.5);
  piece([...[-1,1].flatMap(s=>[[tube([[s*X,.20,-1.10],[s*X,.075,-.55],[s*X,.045,0],[s*X,.075,.52],[s*X,.19,.98]],.050,20,8),BOIS],[cyl(.045,.050,.92,9),BOIS,[s*X,.53,.50],[.04,0,0]],[tube([[s*X,.06,-.42],[s*X,.60,-.60],[s*X,1.5,dos(1.5)],[s*X,2.42,dos(2.42)]],.052,18,8),BOIS],[boule(.085,12,8),'#ffd34d',[s*X,2.50,dos(2.52)]],
     [bloc(.17,.07,1.28),['#8a5a3c','#d09a68'],[s*X,1.02,-.10],[.05,0,0]],[boule(.10,10,8),'#d09a68',[s*X,.99,.55],[0,0,0],[.95,.5,.8]]]),
    [bloc(1.42,.09,1.12),BOIS,[0,.44,-.03],[-.10,0,0]],[cyl(.035,.035,1.4,7),BOIS,[0,.24,.50],[0,0,PI/2]],[cyl(.035,.035,1.4,7),BOIS,[0,.24,-.50],[0,0,PI/2]],
    ...[-.44,-.22,0,.22,.44].map(x=>[tube([[x,.55,dos(.55)+.02],[x*1.02,1.4,dos(1.4)-.02],[x*1.05,2.2,dos(2.2)]],.040,10,7),BOIS]),[tube([[-X,2.20,dos(2.2)],[-.3,2.42,dos(2.42)],[.3,2.42,dos(2.42)],[X,2.20,dos(2.2)]],.075,16,8),BOIS],[tube([[-X,1.10,dos(1.1)],[X,1.10,dos(1.1)]],.045,6,7),BOIS],
    [boule(.62,20,10),['#b8405a','#e8707c'],[0,.52,-.02],[-.10,0,0],[1.02,.20,.90]],...[-.36,0,.36].map(x=>[boule(.045,8,6),'#ffd34d',[x,.645,.10]])],ber,croquis());
  // le chevalet : sa toile n'a plus de couleurs
  const ch=new T.Group();ch.position.set(1.98,0,-.78);ch.rotation.y=-.40;g.add(ch);const pied=x=>cone([[x*1.35,0,.34],[x*1.05,.62,.20],[x*.72,1.5,.02],[x*.30,2.65,-.16]],[.052,.048,.045,.038],9,8);
  piece([[pied(-.62),BOIS],[pied(.62),BOIS],[cone([[0,0,-1.05],[0,1.2,-.62],[0,2.62,-.18]],[.052,.046,.038],9,8),BOIS],[bloc(.46,.10,.09),BOIS,[0,2.60,-.13]],[bloc(1.40,.09,.22),['#8a5a3c','#d09a68'],[0,.78,.22]]],ch,croquis());
  const cadre=new T.Group();cadre.position.set(0,.83,.17);cadre.rotation.x=-.13;ch.add(cadre);piece([[bloc(1.46,1.52,.07),['#e9dcc4','#fffaf0'],[0,.76,0]]],cadre,croquis());
  // ses pots, ses pinceaux, une pile de toiles
  const pots=new T.Group();g.add(pots);const pot=(x,z,k,c)=>[[cyl(.15*k,.12*k,.26*k,16),['#8fa0ac','#d3dee4'],[x,.13*k,z]],[cyl(.158*k,.158*k,.035*k,16),'#eef4f6',[x,.25*k,z]],[cyl(.132*k,.132*k,.012,16),c,[x,.258*k,z]],[boule(.05*k,8,6),c,[x+.11*k,.19*k,z+.09*k],[0,0,0],[.7,1.8,.5]]];
  piece([...pot(1.28,.92,1.15,'#e8453c'),...pot(1.70,1.10,1.0,'#ffc93a'),...pot(1.50,.62,.9,'#2f9fd0'),[cyl(.17,.14,.34,16),['#3f7fb5','#7fb8dc'],[2.35,.17,.62]],[cyl(.178,.178,.04,16),CREME,[2.35,.33,.62]],
    ...[[-.05,.02,-.26,.06,'#4fae45'],[.05,-.03,.18,-.14,'#ff8a2e'],[.02,.06,.04,.24,'#8a5ac0'],[.0,-.05,-.08,-.10,'#e8453c']].flatMap(([x,z,a,b,c])=>{const d=[sin(a),cos(a)*cos(b),sin(b)],p=h=>[2.35+x+d[0]*h,.14+d[1]*h,.62+z+d[2]*h];return[[tube([p(0),p(.35),p(.62)],.020,3,6),'#c98d5c'],[tube([p(.60),p(.70)],.028,2,7),'#c9d3da'],[cone([p(.68),p(.78),p(.90)],[.032,.046,.005],8,6),c]]})],pots,croquis());
  piece([[-.02,.0,0],[.10,-.10,.05],[.20,-.20,-.04]].flatMap(([x,z,a])=>[[bloc(1.0,.80,.05),['#e9dcc4','#fffaf0'],[-2.36+x,.44,-.02+z],[-.24,.62+a,0]]]),pots,croquis());
  return{g,la,verre,coeur,ber,ch,cadre,pots}}

// ---- la barque du gardien ---------------------------------------------------------------------------------------
// Il l'a dessinée au crayon sur le sable. Quatre morceaux lui donnent corps : des planches dépareillées, un grand pinceau pour mât,
// une palette pour gouvernail, et une toile. D : le sommeil de chacun ; la proue est vers x.
const BORDS=['#6fb84c','#ffc93a','#fff4e2','#e2473d','#ff8a2e','#3b8f9e'],MAT=.55;
function barque(scene,D,image){
  const g=new T.Group();scene.add(g);const r=alea(12),bois=['#7a4a30','#c98d5e'],clair=['#b98048','#efc78c'],X=2.75;
  const piece=(l,k,o={},p=g)=>{const q=ombre(new T.Mesh(fond(l),mat('#fff',{vc:1,vie:1,double:1,dort:D[k],...o})));q.frustumCulled=false;p.add(q);return q};
  const w=u=>1.08*Math.pow(max(0,1-abs(u)**2.6),.60),pt=(u,v)=>{const a=v*PI/2;return[X*u,1.20-1.12*cos(a)*(1-.45*u*u)+.42*u*u,w(u)*sin(a)]};
  // les bordés, à clins : chaque planche passe un peu sur celle du dessus
  const m=modele(),N=5,n=26;for(let j=-N;j<N;j++){const q=j<0?-j-1:j,c=BORDS[(q*5+(j<0?2:0))%6],L=[j/N,(j+1)/N].map(v=>Array.from({length:n+1},(_,i)=>{const u=(i/n*2-1)*.995,a=v*PI/2,p=pt(u,v),e=abs(v)<(q+.5)/N?.045:0;return m.pt([p[0],p[1]-e*cos(a),p[2]+e*sin(a)],[u*.6,-cos(a),sin(a)],mele(c,i%2?'#ffffff':'#7a4a50',.05+.10*r()))}));for(let i=0;i<n;i++)m.quad(L[0][i],L[0][i+1],L[1][i+1],L[1][i])}
  const lisseB=s=>tube(Array.from({length:15},(_,i)=>{const p=pt((i/14*2-1)*.995,s);return[p[0],p[1]+.02,p[2]]}),.075,34,7),quille=tube(Array.from({length:13},(_,i)=>{const u=(i/12*2-1),p=pt(u,0);return[p[0]*1.012,p[1]-.035,0]}),.065,30,7);
  piece([[m.geo(),null],[lisseB(1),clair],[lisseB(-1),clair],[quille,bois],[tube([[2.70,1.25,0],[2.86,1.60,0],[2.98,2.02,0]],.075,8,8),bois],[boule(.12,12,9),'#ffd34d',[3.0,2.10,0]],[tube([[-2.72,1.3,0],[-2.84,1.62,0],[-2.86,1.86,0]],.07,8,8),bois],[boule(.10,12,9),'#ffd34d',[-2.86,1.92,0]],
    // le pont, assez haut pour que la mer n'y entre pas
    ...Array.from({length:17},(_,i)=>{const x=-2.32+i*.29;return[bloc(.27,.05,2*.90*w(x/X)*Math.pow(max(0,1-((.62-1.20-.42*(x/X)**2)/(1.12*(1-.45*(x/X)**2)))**2),.5)),mele('#a8693e','#dca86c',r()),[x,.62,0]]}),
    [bloc(.30,.07,1.75),bois,[-.55,.95,0]],[cyl(.16,.13,.34,14),['#3f7fb5','#7fb8dc'],[1.62,.82,.22]],...[[-.05,.02,-.2,'#4fae45'],[.05,-.02,.16,'#ffc93a'],[.0,.05,.02,'#8a5ac0']].flatMap(([x,z,a,c])=>[[tube([[1.62+x,.85,.22+z],[1.62+x+.55*sin(a),1.42,.22+z]],.02,3,6),'#c98d5c'],[boule(.045,8,6),c,[1.62+x+.60*sin(a),1.48,.22+z],[0,0,-a],[.8,1.7,.8]]])],0);
  // le mât : un pinceau pour géant ; ses deux vergues
  piece([[cone([[MAT,.35,0],[MAT,1.6,0],[MAT,3.4,0],[MAT,5.30,0]],[.095,.105,.085,.075],12,12),['#b8322f','#ee6450']],...[1.15,1.30,4.92].map(h=>[tore(.098,.022,16),'#ffd34d',[MAT,h,0],[PI/2,0,0]]),[cyl(.10,.088,.46,14),['#8fa0ac','#e6eef2'],[MAT,5.50,0]],...[5.36,5.64].map(h=>[tore(.10,.014,16),'#7c8c98',[MAT,h,0],[PI/2,0,0]]),[cone([[MAT,5.70,0],[MAT,5.95,0],[MAT+.02,6.30,0],[MAT+.10,6.78,0]],[.10,.185,.150,.012],14,12),['#1f6fa0','#6fd0e8']],
    [tube([[-1.10,4.98,.10],[.5,5.04,.12],[2.12,5.12,.10]],.048,10,7),clair],[tube([[-1.05,1.98,.10],[.5,1.96,.12],[2.05,1.98,.10]],.044,10,7),clair],[tube([[MAT,5.1,0],[1.9,3.4,-.02],[2.92,1.95,0]],.014,10,5),'#e9cf9c'],[tube([[MAT,5.1,0],[-1.2,3.5,-.05],[-2.80,1.85,0]],.014,10,5),'#e9cf9c']],1);
  // le gouvernail : une palette, et un pinceau pour barre
  const go=new T.Group();go.position.set(-3.02,.98,0);g.add(go);{const q=objet('palette');q.material=mat('#fff',{vc:1,vie:1,dort:D[2]});q.scale.setScalar(1.45);q.position.y=-.62;q.rotation.z=.12;q.frustumCulled=false;go.add(q);piece([[tube([[-.02,.45,0],[.5,.70,0],[1.15,.86,.02]],.036,8,7),'#c98d5c'],[cone([[1.12,.85,.02],[1.24,.88,.02],[1.40,.93,.02]],[.045,.062,.006],8,6),'#ff8a2e']],2,{},go)}
  // la voile : une toile de peintre, que le vent gonfle
  const nv=14,vo=modele(),G=[];for(let i=0;i<=nv;i++)G.push(Array.from({length:nv+1},(_,j)=>{const u=i/nv,v=j/nv,b=sin(PI*u)*sin(PI*(.08+.84*v)),x=-.98+2.96*u;return vo.pt([x,2.03+(2.94+.10*u)*v-.05*sin(PI*u)*(1-v),.14+.46*b],[-.5*cos(PI*u),-.35*cos(PI*v),1],'#ffffff')}));for(let i=0;i<nv;i++)for(let j=0;j<nv;j++)vo.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]);
  const gv=vo.geo(),uv=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nv;j++)uv.push(i/nv,j/nv);gv.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const voile=ombre(new T.Mesh(gv,mat('#fff',{map:image,double:1,vie:1,dort:D[3]})));voile.frustumCulled=false;g.add(voile);
  // les rondins, sous la coque, tant qu'elle est à terre
  const cale=ombre(new T.Mesh(fond([-1.35,1.25].map(x=>[cyl(.17,.17,2.3,12),['#6b4432','#b57a4c'],[x,.02,0],[PI/2,0,0]])),mat('#fff',{vc:1})));g.add(cale);
  return{g,voile,go,cale,hausse:k=>{voile.visible=k>0;voile.scale.y=max(.02,k);voile.position.y=5.0*(1-max(.02,k))}}}
// ce qu'Élodie va chercher sur le sable, toujours en couleur
function morceaux(scene){const uni=l=>{const g=new T.Group(),o=ombre(new T.Mesh(fond(l),mat('#fff',{vc:1})));o.frustumCulled=false;g.add(o);scene.add(g);return g};
  const pal=new T.Group(),q=objet('palette');q.scale.setScalar(1.45);q.position.set(0,.10,.55);q.rotation.x=-PI/2+.12;q.frustumCulled=false;pal.add(q);scene.add(pal);
  return[uni([[bloc(1.75,.08,.27),'#e2473d',[0,.05,.16],[0,.10,0]],[bloc(1.75,.08,.27),'#3b8f9e',[.05,.05,-.17],[0,-.06,0]],[bloc(1.75,.08,.27),'#ffc93a',[0,.13,0],[0,.22,0]]]),
    uni([[cone([[-1.75,.12,0],[-.6,.12,0],[.7,.12,0]],[.085,.10,.075],12,10),['#b8322f','#ee6450']],[cyl(.10,.085,.40,14),['#8fa0ac','#e6eef2'],[.88,.12,0],[0,0,-PI/2]],...[-1.15,.58].map(x=>[tore(.10,.022,16),'#ffd34d',[x,.12,0],[0,PI/2,0]]),[cone([[1.06,.12,0],[1.28,.12,0],[1.55,.13,0],[1.95,.15,.02]],[.10,.18,.14,.012],14,12),['#1f6fa0','#6fd0e8']]]),
    pal,uni([[cyl(.19,.19,2.2,18),['#e9dcc4','#fffaf0'],[0,.19,0],[0,0,PI/2]],...[-1.11,1.11].map(x=>[tore(.10,.022,18),'#d9c4a4',[x,.19,0],[0,PI/2,0]]),...[-.5,.5].map(x=>[tore(.20,.030,18),'#e2473d',[x,.19,0],[0,PI/2,0]])])]}

// ---- celui qui dort laisse monter des « z » : en haut du phare dès le début du jeu, puis de tout près -------------------
export function ronfleur(){const g=new T.Group(),m=new T.MeshBasicMaterial(),a=new T.Color('#4f63b8'),b=new T.Color('#fff0d8'),Z=[0,1,2].map(()=>{const o=new T.Mesh(fond([[bloc(.24,.055,.04),'#fff',[0,.12,0]],[bloc(.24,.055,.04),'#fff',[0,-.12,0]],[bloc(.31,.055,.04),'#fff',[0,0,0],[0,0,.78]]]),m);g.add(o);return o});
  return{g,vit(t){m.color.lerpColors(a,b,U.soir.value);Z.forEach((o,i)=>{const k=(t*.26+i/3)%1;o.position.set(.75*k+.10*sin(k*9),1.5*k,0);o.scale.setScalar((.45+.95*k)*lisse(0,.10,k)*(1-lisse(.80,1,k)));o.rotation.z=.25*sin(k*8+i)})}}}

export function fin(J){
  const{scene,camera,art,W,F,P}=J,D1=sommeil(),D2=[0,1,2,3].map(sommeil),FOV=46,CAP=HAUT_PHARE;
  let R=null,V=null,S=null,actif=false,vue=null,t=0,doigt=null,peinture=null,choix=null,berce=1,lieu='',fini_=false;const tete=V3(0,3.7,0);
  const Z=ronfleur();Z.g.position.copy(W.lampe).add(V3(1.35,.6,0));scene.add(Z.g);
  // tout se construit la première fois qu'on en a besoin
  function monte(){if(R)return;R=terrasse(scene,W,D1);V=fille('gardien',{vie:1,dort:D1});V.devinee(false);scene.add(V.g);R.papier=buvard(D1);lui.P=V;lui.p=V.g.position;R.z=ronfleur();R.g.add(R.z.g);
    // sur son chevalet, plus tard, ce qu'elle aura peint : les deux barques
    R.tableau=toile();R.peinte=new T.Mesh(new T.PlaneGeometry(1.38,1.38),mat('#fff',{map:R.tableau}));R.peinte.position.set(0,.76,.038);R.peinte.receiveShadow=true;R.peinte.visible=false;R.cadre.add(R.peinte)}

  // la plage : la barque du gardien, ses morceaux, et ceux qu'elle a aidés, venus dire au revoir
  const BX=-.75,BZ=80.2,toile=()=>{const c=document.createElement('canvas');c.width=c.height=640;const p=c.getContext('2d');p.fillStyle='#fffaf0';p.fillRect(0,0,640,640);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x};
  function greve(){if(S)return;const vide=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);vide.needsUpdate=true;for(const d of D2){d.t.value=vide;d.tout.value=0}
    const image=toile();S={image,B:barque(scene,D2,image),M:morceaux(scene),amis:{},papier:buvard(D2[3]),porte:null,reste:[],calme:0,mer:false,x:BX,z:BZ,cap:0,marteau:objet('marteau')};S.marteau.position.y=-.10;S.marteau.visible=false;V.main.add(S.marteau);
    for(const[n,o]of Object.entries({chat:P.modeles.chat,herisson:P.herisson.g,canard:P.modeles.canard,chouette:P.chouette})){const g=o.clone(true);g.scale.copy(o.getWorldScale(V3())).multiplyScalar(n==='chat'?.70:.92);g.traverse(q=>{q.frustumCulled=false});g.visible=false;scene.add(g);S.amis[n]={g,ph:n.length*1.3,saut:0}}}
  const ami=(n,x,z,cap,y)=>{const a=S.amis[n];a.g.visible=x!=null;if(x!=null){a.y=y??J.sol(x,z);a.g.position.set(x,a.y,z);a.g.rotation.set(0,cap,0);a.cap=cap}};

  // ---- les acteurs : où ils sont, où ils vont, ce qu'ils miment ----
  const acteur=(P,vite,pas)=>({P,p:P?.g.position,e:{pose:pas},cap:0,capV:0,v:0,vite,but:null,pose:null,saut:0,sol:null}),elle=acteur(F,3.4,()=>J.SON.pas()),lui=acteur(null,2.6,()=>J.note(82+14*Math.random(),0,.045,.10));
  const face=(b=.5)=>{vers(elle,lui.p.x,lui.p.z,b);vers(lui,elle.p.x,elle.p.z,b)}; // l'un en face de l'autre
  const va=(a,x,z)=>new Promise(ok=>{a.but=[x,z];a.ok=ok}),vers=(a,x,z,b=0)=>{const c=atan2(x-a.p.x,z-a.p.z);a.capV=c-b*Math.sign(sin(c))}, // b : de trois quarts, un peu tourné vers nous
    place=(a,x,z,cap)=>{a.p.set(x,a.sol?a.sol(x,z):a.p.y,z);a.cap=a.capV=cap;a.but=null;a.v=0};
  // prendre une pose, passer de l'une à l'autre, la quitter (null)
  const prend=(a,n,d=4)=>{const o=a.pose;a.pose=n?{n,t:0,K:0,d,n0:o&&!o.part?o.n:null,t0:o?.t}:o&&{...o,n0:null,part:true,d}};
  function bouge(a,dt){const e=a.e,q=a.pose;
    if(a.but){const dx=a.but[0]-a.p.x,dz=a.but[1]-a.p.z,d=hypot(dx,dz);a.v+=(min(a.vite,.7+Math.sqrt(9*d))-a.v)*(1-Math.exp(-dt*6));const m=a.v*dt;if(d<=m+.01){a.p.x=a.but[0];a.p.z=a.but[1];a.but=null;a.ok()}else{a.p.x+=dx/d*m;a.p.z+=dz/d*m;if(d>.12)a.capV=atan2(dx,dz)}}else a.v*=Math.exp(-dt*12);
    e.vite=a.v;e.marche=lisse(0,2.6,a.v);
    if(q){q.t+=dt;q.t0+=dt;q.K=min(1,max(0,q.K+(q.part?-dt:dt)*q.d));if(q.part&&!q.K)a.pose=e.tenue=null;else e.tenue=[q.n,q.t,lisse(0,1,q.K),q.n0,q.t0]}
    if(!a.assis){a.cap+=atan2(sin(a.capV-a.cap),cos(a.capV-a.cap))*(1-Math.exp(-dt*7));a.P.g.rotation.y=a.cap;if(a.sol)a.p.y=a.sol(a.p.x,a.p.z);if(a.saut)a.p.y+=a.saut}
    a.P.anime(dt,e)}

  // ---- la caméra : ce que l'on regarde (x, y, z), la demi-largeur et la demi-hauteur à montrer (l, h), la plongée p, le tour a ----
  const CADRE=['x','y','z','l','h','p','a','bas','leve'],debout=()=>J.L()<J.H();
  // l'île d'en face : plus grande quand l'écran est couché, où tout est plus petit
  const enFace=(x,b,t,xl=x)=>debout()?W.autre.place(x,b,t):W.autre.place(xl,b,t*1.55);
  const plan=(v,o={})=>({bas:12,leve:0,a:0,p:.12,...v,...(debout()?0:v.large),...o}),coupe=v=>{mouvement++;vue=plan(v)};let mouvement=0; // un nouveau plan arrête le mouvement en cours
  const glisse=(v,d=1.6)=>{const a={...vue},b=plan(v),moi=++mouvement;return J.tween(J.doux?.01:d,k=>{if(moi!==mouvement)return;const q=lisse(0,1,k);for(const n of CADRE)vue[n]=a[n]+(b[n]-a[n])*q})};
  function cadre(){if(!vue)return;const L=J.L(),H=J.H(),v=vue,vf=FOV*PI/360,h=H-v.leve,hf=Math.atan(tan(vf)*L/h),d=max(v.l/tan(hf),v.h/tan(vf)),a=v.a+(J.doux?0:.012*sin(t*.31)),p=v.p+(J.doux?0:.006*sin(t*.43)),c=camera;
    c.near=min(1,d*.08);c.fov=FOV;c.aspect=L/H;c.position.set(v.x+d*sin(a)*cos(p),v.y+d*sin(p),v.z+d*cos(a)*cos(p));c.lookAt(v.x,v.y,v.z);c.setViewOffset(L,h,0,0,L,H);c.updateMatrixWorld();
    art.bas(v.bas);art.glisse(0,0);art.portee(max(60,d*1.6));U.loin.value.set(95,340);W.ciel.position.copy(c.position).setY(0);
    if(lieu==='haut'){W.suit(CAP.x+13.2,CAP.z-13.2,.42);W.tri(v.x,v.z-20*cos(a),v.vaste||1,c.position.x,c.position.z,v.vaste||2)}else{W.suit(v.x,v.z-4,1);W.tri(v.x,v.z,1,c.position.x,c.position.z,4)}}

  // ---- peindre du doigt : la couleur naît sous lui et s'étale ; le grand pinceau d'Élodie le suit ----
  // Sans le doigt, elle peint seule, un peu plus lentement : on ne peut pas rester bloqué.
  const bout=V3(),vise=V3();
  function peins(papier,cases,R0,assez=.66){return new Promise(ok=>{peinture={papier,cases,R:R0,assez,calme:-1.4,part:0,ok};vise.copy(bout)})}
  function touche(q,R0=peinture.R){const m=peinture;m.papier.touche(q,R0);vise.copy(q);const n=m.papier.part(m.cases);if(n-m.part>.018){J.note(J.G[2+Math.floor(7*min(1,max(0,m.papier.ou(q)[1]/120)))],0,.055,.9);m.part=n}if(n>=m.assez)fini()}
  function fini(){const m=peinture;peinture=null;doigt=null;m.papier.retenue=0;m.ok()}
  function suisPinceau(dt){bout.lerp(vise,1-Math.exp(-dt*11));const q=F.g.worldToLocal(V3().copy(bout));F.cible[0]=q.x;F.cible[1]=q.y;F.cible[2]=q.z;const m=peinture;if(!m||doigt)return;
    if((m.calme+=dt)>1.9){m.calme=.75;const c=m.papier.reste(m.cases);if(!c)return fini();const[x,y]=J.ecran(c);J.rond(x,y);J.tween(.35,k=>{if(k===1&&peinture===m)touche(c,m.R*1.25)});vise.copy(c)}}
  // le doigt : il peint, ou il choisit ce qu'on apporte
  const parts=(x,y)=>[x/J.L()*2-1,1-y/J.H()*2];
  function pose(x,y){if(fini_)salut();else if(peinture){doigt=[x,y];peinture.calme=0;touche(peinture.papier.vise(...parts(x,y),camera))}else if(choix)choix(x,y)}
  function traine(x,y){if(!doigt||!peinture)return;const[a,b]=doigt,n=min(12,Math.ceil(hypot(x-a,y-b)/14));doigt=[x,y];for(let i=1;i<=n&&peinture;i++)touche(peinture.papier.vise(...parts(a+(x-a)*i/n,b+(y-b)*i/n),camera));if(peinture)peinture.calme=0}
  const leve=()=>{doigt=null};

  // ---- le décor de chaque scène ----
  const cote=(x,z)=>[CAP.x+x,CAP.z+z]; // un point de la terrasse
  function decor(n){lieu=n;monte();R.g.visible=n==='haut';if(S){S.B.g.visible=n==='greve';for(const m of S.M)m.visible=false;for(const k in S.amis)S.amis[k].g.visible=false}W.phare.visible=n!=='haut';W.autre.vue(n==='greve'?0:1);V.g.visible=n!=='cap';Z.g.visible=n==='cap'&&!J.fait().gardien;const h=()=>CAP.y+.03;elle.sol=lui.sol=n==='haut'?h:J.sol;for(const a of[elle,lui])if(a.sol&&!a.assis)a.p.y=a.sol(a.p.x,a.p.z)}
  // assis dans le fauteuil à bascule, ou debout
  function assieds(a){R.ber.add(a.P.g);a.P.g.position.set(0,0,.05);a.P.g.rotation.set(0,0,0);a.assis=true;a.e.chaise=1}
  async function releve(a,x,z){const g=a.P.g;a.assis=false;scene.attach(g);const s=g.scale.x;g.rotation.set(0,g.rotation.y,0);g.scale.setScalar(s);a.cap=a.capV=g.rotation.y;const p=a.p.clone(),[X,Z0]=cote(x,z);await J.tween(.85,k=>{const q=lisse(0,1,k);a.e.chaise=1-lisse(.05,.75,k);a.p.x=p.x+(X-p.x)*q;a.p.z=p.z+(Z0-p.z)*q})}

  const HAUT={ // les plans de la terrasse
    large:{x:CAP.x+.10,y:CAP.y+2.30,z:CAP.z,l:2.75,h:2.5},
    peint:{x:CAP.x+.04,y:CAP.y+1.75,z:CAP.z+.2,l:2.08,h:1.95,p:.10,large:{x:CAP.x+.2}},
    visage:{x:CAP.x+.42,y:CAP.y+2.25,z:CAP.z+.3,l:1.45,h:1.35,p:.04},
    ile:{x:CAP.x-.1,y:CAP.y+1.95,z:CAP.z+2.3,l:1.95,h:2.2,p:.16,a:PI+.22,vaste:5},toute:{x:CAP.x-3,y:13,z:CAP.z+27,l:10.5,h:12,p:.60,a:PI-.10,vaste:5,large:{l:26,h:13}},
    dos:{x:CAP.x+.80,y:CAP.y+2.55,z:CAP.z-1.7,l:1.95,h:2.1,p:.25},
    fin:{x:CAP.x+.50,y:CAP.y+2.05,z:CAP.z,l:2.5,h:2.35,p:.20}};

  // ---- premier acte : le dormeur ----
  async function reveil(){
    await J.pause(.9);prend(elle,'cherche');elle.capV=PI;await glisse({x:5.4,y:17.6,z:-74,l:3.6,h:4.2,p:-.02},4.2);await J.pause(1.1);
    await J.page(()=>{prend(elle,null,99);decor('haut');D1.tout.value=0;R.papier.vide();enFace(.115,.105,.085,.40);assieds(lui);prend(lui,'ronfle',99);lui.pose.K=1;elle.vite=2.2;place(elle,...cote(-3.0,-.35),1.2);R.z.g.visible=true;coupe(HAUT.large)});
    await J.pause(.9);elle.e.humeur='surprise';await va(elle,...cote(-1.42,.55));vers(elle,...cote(.42,.2),.25);await J.pause(.5);
    // elle le salue : il dort trop bien
    prend(elle,'adieu');await J.pause(1.5);prend(elle,null);elle.e.humeur='';await J.pause(.4);
    glisse(HAUT.peint,1.8);await J.pause(1.0);vers(elle,...cote(.42,.2));berce=.12;
    // elle donne la première touche ; la suite est au doigt
    bout.set(...cote(-.4,1.0)).setY(CAP.y+1.2);const z=V3(cote(.42,.5)[0],CAP.y+.55,cote(.42,.5)[1]);z.x=CAP.x+.30;vise.copy(bout);prend(elle,'peint',3);await J.pause(.9);cadre();R.papier.place(V3(CAP.x+.9,CAP.y+1.75,CAP.z+.3),5.2,4.4,camera);
    const cases=R.papier.silhouette(V.g);vise.copy(z);await J.pause(.45);R.papier.touche(z,.42);J.note(J.G[4],0,.07,.9);await J.pause(.7);
    await peins(R.papier,cases,.31);
    // la couleur gagne tout : lui, son fauteuil, sa toile
    J.SON.vie();await J.pause(1.0);await J.tween(.9,k=>{D1.tout.value=k});prend(elle,null);Object.assign(J.fait(),{gardien:1});J.sauve();
    R.z.g.visible=false;await glisse(HAUT.visage,1.0);prend(lui,'baille',2.6);J.note(196,.1,.05,.9);J.note(262,.5,.05,1.0);J.note(233,1.0,.05,1.1);await J.pause(2.5);
    prend(lui,'mains',3);await J.pause(2.3);prend(lui,null,3);glisse(HAUT.large,1.6);vers(elle,...cote(.72,1.0),.2);lui.e.humeur='surprise';await J.pause(.6);J.SON.uni();
    berce=0;await releve(lui,.72,1.30);lui.e.humeur='';face(.45);prend(lui,'merci',3);elle.e.joie=1;J.note(523,0,.08,.5);J.note(659,.15,.08,.5);J.note(784,.3,.08,.9);await J.pause(1.5);elle.e.joie=0;prend(lui,null);await J.pause(.3)}

  // de là-haut, toute l'île vit ; en face, une autre dort encore
  async function regard(){
    const seuls=(v,la=true)=>{R.ber.visible=R.ch.visible=R.pots.visible=!v;R.la.visible=la};
    await J.page(()=>{seuls(true,false);W.autre.vue(0);prend(lui,null,99);prend(elle,null,99);place(elle,...cote(-.80,2.45),0);place(lui,...cote(.62,2.30),0);coupe(HAUT.ile)});J.SON.vie();
    await J.pause(1.2);elle.e.joie=.9;await J.pause(.9);glisse(HAUT.toute,4.6);await J.pause(.8);elle.e.joie=0;await J.pause(5.2);
    await J.page(()=>{seuls(true);W.autre.vue(1);prend(lui,null,99);place(elle,...cote(.12,-2.30),PI);place(lui,...cote(1.50,-2.20),PI);enFace(-.05,.105,.095,-.02);coupe(HAUT.dos);tete.set(.55,5.0,0)});
    await J.pause(.7);prend(lui,'montre',3);elle.capV=PI-.35;await J.pause(1.3);J.bulle('',J.dessinIle()+J.ICONE['@barque'],3.2);J.note(392,0,.06,.7);J.note(523,.25,.06,1.1);await J.pause(2.9);
    face(.7);prend(lui,null);elle.e.joie=.8;J.SON.uni();await J.pause(1.5);elle.e.joie=0;seuls(false)}

  // ---- deuxième acte : sa barque ----
  const GREVE={large:{x:-.95,y:3.3,z:81,l:4.3,h:3.9,p:.15,large:{y:2.55,h:3.9}},voile:{x:BX+.45,y:3.25,z:BZ+.3,l:2.2,h:2.05,p:.07,large:{y:2.85,h:2.95}},cadeau:{x:2.10,y:1.95,z:82.1,l:1.75,h:1.75,p:.09,large:{y:1.8,h:1.95}}},
    ICI=[[-3.55,82.5,.2],[2.85,81.5,0],[1.35,82.7,-.35],[-1.05,82.8,-.10]],LA=[[BX-1.1,1.1],[BX+MAT,3.0],[BX-3.0,1.1],[BX+.5,3.5]],POSTE=[[BX+.55,BZ+1.75],[BX+1.9,BZ+1.6],[BX-2.0,BZ+1.7],[BX+2.3,BZ+1.6]];
  const dessus=a=>V3(a.p.x,a.p.y+1.92*a.P.g.scale.x,a.p.z);
  // la photo d'un endroit de l'île, sur une toile
  function peinture_(tex,v){coupe({bas:12,...v});J.cliche(tex.image,cadre);tex.needsUpdate=true}
  async function construit(){
    await J.page(()=>{greve();prend(elle,null,99);prend(lui,null,99);
      // sur la voile : Élodie au pied du phare, un jour de grand soleil
      decor('cap');V.g.visible=false;place(elle,1.95,-72.0,.20);prend(elle,'adieu',99);for(let i=0;i<8;i++)bouge(elle,.05);P.optique.g.visible=false;W.soir(0);W.teinteNuages(0);W.loin(0);peinture_(S.image,{x:4.7,y:12.4,z:-74,l:6.4,h:6.4,p:.02});W.soir(1);W.teinteNuages(1);W.loin(.8);P.optique.g.visible=true;prend(elle,null,99);bouge(elle,.05);
      decor('greve');for(const d of D2)d.tout.value=0;S.papier.vide();S.mer=false;S.x=BX;S.z=BZ;S.cap=0;S.B.cale.visible=true;S.B.hausse(0);S.reste=[0,1,2,3];S.M.forEach((m,k)=>{const[x,z,c]=ICI[k];m.visible=true;m.position.set(x,J.sol(x,z),z);m.rotation.set(0,c,0);m.scale.setScalar(1);if(k===1){m.rotation.z=PI/2-.14;m.position.y+=1.45}});
      ami('chat',2.55,79.9,.1);ami('herisson',-4.6,81.6,.7);ami('canard',.6,85.4,-.5,-.12);elle.vite=4.2;lui.vite=3.4;place(elle,.35,81.9,.1);place(lui,-1.5,82.0,.3);coupe(GREVE.large)});
    await J.pause(.8);vers(lui,BX+2,BZ-1);prend(lui,'montre',3);await J.pause(1.5);prend(lui,null);elle.e.joie=.8;await J.pause(1.0);elle.e.joie=0;S.calme=3.2;
    // quatre morceaux, dans l'ordre qu'on veut ; sans rien toucher, elle s'en charge toute seule
    let veut=null,ok=null;choix=(x,y)=>{const q=S.reste.filter(k=>k!==S.porte).map(k=>{const[a,b]=J.ecran(S.M[k].position);return[hypot(a-x,b-y),k]}).sort((a,b)=>a[0]-b[0])[0];if(q){veut=q[1];ok?.()}};S.propose=()=>{veut=S.reste.map(k=>[hypot(ICI[k][0]-elle.p.x,ICI[k][1]-elle.p.z),k]).sort((a,b)=>a[0]-b[0])[0][1];ok?.()};
    while(S.reste.length){if(veut===null||!S.reste.includes(veut)){veut=null;S.attend=true;await new Promise(o=>ok=o);S.attend=false}const k=veut;veut=null;await apporte(k);S.reste=S.reste.filter(q=>q!==k);S.calme=0}
    choix=null;S.propose=null;
    // la voile : c'est au doigt, encore, que l'image prend ses couleurs
    va(lui,BX+3.1,BZ+1.5).then(()=>vers(lui,BX,BZ+1));await Promise.all([glisse(GREVE.voile,1.8),va(elle,BX-1.15,BZ+1.95)]);vers(elle,BX+.6,BZ+.2);await J.pause(.3);bout.set(BX-.3,2.4,BZ+1);vise.copy(bout);prend(elle,'peint',3);await J.pause(.8);cadre();
    S.papier.place(V3(BX+.5,3.5,BZ+.4),3.7,3.7,camera);const cases=S.papier.silhouette(S.B.voile);await peins(S.papier,cases,.27);J.SON.vie();await J.pause(.9);await J.tween(.8,k=>{D2[3].tout.value=k});prend(elle,null);await J.pause(.9)}
  // elle va chercher un morceau, le porte à bout de bras ; il le fixe en deux coups de marteau, et le dessin prend ses couleurs
  async function apporte(k){const o=S.M[k],[x,z]=ICI[k],[X,Y]=LA[k],[a,b]=POSTE[k];va(lui,a,b).then(()=>vers(lui,X,BZ));
    await va(elle,x+(elle.p.x<x?-.3:.3),z+.5);vers(elle,x,z-1);prend(elle,'souleve',5);const p0=o.position.clone(),r0=o.rotation.y,z0=o.rotation.z;J.SON.pris();
    await J.tween(.42,q=>{const u=lisse(0,1,q);o.position.lerpVectors(p0,dessus(elle),u);o.rotation.set(0,r0*(1-u),z0*(1-u))});S.porte=k;await va(elle,X+(a>X?-.8:.8),BZ+2.0);vers(elle,X,BZ);await J.pause(.12);S.porte=null;
    const h=o.position.clone(),y=J.sol(BX,BZ)+.16+Y;await J.tween(.42,q=>{const u=lisse(0,1,q);o.position.set(h.x+(X-h.x)*u,h.y+(y-h.y)*u+.5*sin(u*PI),h.z+(BZ+1.15-h.z)*u);o.scale.setScalar(1-.2*u)});prend(elle,null,5);
    S.marteau.visible=true;prend(lui,'tape',7);await J.pause(.47);J.note(196,0,.13,.12);J.note(392,0,.05,.10);await J.pause(.64);J.note(196,0,.13,.12);J.note(440,0,.05,.10);await J.pause(.10);o.visible=false;const n=4-S.reste.length;[0,2,4].forEach((i,j)=>J.note(J.G[n+i],j*.09,.10,1));
    if(k===3)await J.tween(.8,q=>S.B.hausse(1-(1-q)**3));else await J.tween(.55,q=>{D2[k].tout.value=q});prend(lui,null,6);S.marteau.visible=false}

  // ---- il lui laisse sa casquette, bien trop grande ----
  // o : 0, elle lui tombe sur les yeux ; 1, elle est relevée
  const enfonce=o=>{const c=V.casquette;c.position.set(0,-.10+.075*o,.03-.05*o);c.rotation.set(.30-.42*o,0,-.05*o);c.scale.setScalar(1.22)};
  const origine=()=>{const c=V.casquette;V.crane.add(c);c.position.set(0,.045,-.02);c.rotation.set(-.12,0,0);c.scale.setScalar(1);F.chignon.visible=true};
  const coiffe=o=>{if(!V)return;if(o){F.crane.add(V.casquette);enfonce(1);F.chignon.visible=false}else origine()};
  async function cadeau(){
    await Promise.all([glisse(GREVE.cadeau,1.7),va(lui,BX+3.75,BZ+1.95),va(elle,BX+2.12,BZ+2.05)]);face(.55);await J.pause(.4);prend(lui,'merci',3);await J.pause(1.3);
    vers(lui,elle.p.x,elle.p.z,1.05);prend(lui,'ote',3);await J.pause(.78);const c=V.casquette;V.main.attach(c);J.note(659,0,.06,.4);await J.pause(1.15);vers(lui,elle.p.x,elle.p.z,.45);prend(lui,'offre',2.6);await J.pause(.6);
    // de sa main à sa tête à elle
    scene.attach(c);const p0=c.position.clone(),q0=c.quaternion.clone(),s0=c.scale.x;F.crane.add(c);enfonce(0);F.crane.updateWorldMatrix(true,true);scene.attach(c);const p1=c.position.clone(),q1=c.quaternion.clone(),s1=c.scale.x;
    await J.tween(.55,k=>{const q=lisse(0,1,k);c.position.lerpVectors(p0,p1,q);c.position.y+=.45*sin(q*PI);c.quaternion.slerpQuaternions(q0,q1,q);c.scale.setScalar(s0+(s1-s0)*q);if(q>.72)F.chignon.visible=false});
    F.crane.add(c);enfonce(0);elle.e.humeur='surprise';J.note(330,0,.08,.3);prend(lui,null,3);await J.pause(.85);
    prend(elle,'salue',6);J.note(523,.12,.07,.4);await J.tween(.45,k=>enfonce(lisse(.2,1,k)));elle.e.humeur='';await J.pause(.9);prend(elle,null);elle.e.joie=1;lui.e.joie=.55;J.SON.uni();await J.pause(1.5);elle.e.joie=lui.e.joie=0;await J.pause(.3)}

  // ---- troisième acte : il part ----
  const DEPART={x:.02,y:2.25,z:82.4,l:2.75,h:2.45,p:.19,a:PI,large:{y:2.75,h:2.95}},LARGUE={x:0,y:3.0,z:112,l:3.5,h:3.6,p:.24,a:-.15,large:{y:3.1,h:3.15,a:-.30}};
  const monteABord=a=>{S.B.g.add(a.P.g);a.P.g.position.set(-1.72,.64,0);a.P.g.rotation.set(0,PI/2,0);a.assis=true;a.e.vite=a.e.marche=a.v=0};
  const cap=(x,z)=>atan2(-z,x); // la proue vers (x, z)
  function rive(){ // Élodie, sa barque à elle, et ses amis, le long de l'eau
    S.mer=true;S.B.cale.visible=false;S.B.hausse(1);for(const d of D2)d.tout.value=1;coiffe(true);elle.assis=false;elle.e.chaise=0;place(elle,.10,82.4,0);J.barque(-1.85,82.55,.22);ami('chat',1.45,82.0,-.35);ami('herisson',2.35,82.5,-.5);ami('chouette',-1.95,82.45,.2,1.02);ami('canard',1.6,87,-.6,-.12)}
  async function depart(){
    await J.page(()=>{greve();decor('greve');prend(elle,null,99);prend(lui,null,99);rive();monteABord(lui);S.x=1.95;S.z=87.5;S.cap=cap(-.62,.78);V.g.rotation.y=PI-S.cap;coupe(DEPART)});J.SON.eau();
    prend(lui,'adieu',3);const x0=S.x,z0=S.z;J.tween(13,k=>{const u=k*(.35+.65*k);S.x=x0-4.0*u;S.z=z0+21*u;S.amis.canard.g.position.set(x0-1.7-3*u,S.amis.canard.y,z0-1.4+13*u)});
    await J.pause(1.1);prend(elle,'signe',3);for(const n of['chat','herisson'])S.amis[n].saut=.55;J.SON.fin();await J.pause(6.6);
    // au large, l'île derrière lui
    await J.page(()=>{for(const n in S.amis)S.amis[n].saut=0;prend(elle,null,99);peindre();S.x=-6.5;S.z=112;S.cap=0;V.g.rotation.y=PI;lui.pose=null;prend(lui,'adieu',99);coupe({...LARGUE,x:-5.2})});
    J.tween(9,k=>{S.x=-6.5+13*k});glisse({...LARGUE,x:5.4},9);await J.pause(3.4);prend(lui,null,2);await J.tween(1.1,k=>{V.g.rotation.y=PI-PI/2*lisse(0,1,k)});lui.e.humeur='joie';await J.pause(2.2)}

  // ---- la dernière image : Élodie, gardienne ; en face, l'autre île s'éveille, et les deux phares se répondent ----
  function gardienne(){decor('haut');V.g.visible=false;D1.tout.value=1;R.z.g.visible=false;R.ber.visible=R.ch.visible=R.pots.visible=R.la.visible=true;R.peinte.visible=true;R.ber.rotation.y=.42;coiffe(true);berce=.55;elle.pose=null;Object.assign(elle.e,{tenue:null,joie:0,humeur:''});assieds(elle);F.g.position.set(0,.20,.32);
    ami('chat',...cote(-.75,1.25),.45,CAP.y+.05);ami('chouette',...cote(1.95,-.96),-.25,CAP.y+2.68);enFace(.115,.100,.115,.42)}
  async function reste(){
    await J.page(()=>{gardienne();W.autre.eveille(0);W.autre.feu(0);W.autre.voile(.0);coupe(HAUT.fin)});elle.e.regard=.75;await J.tween(3.2,k=>W.autre.voile(.55*k));
    // il touche terre : la couleur part de la plage
    J.SON.vie();await J.tween(4.6,k=>{W.autre.voile(.55+.45*min(1,k*2.2));W.autre.eveille(lisse(.12,.92,k))});await J.pause(.3);J.note(784,0,.10,1.6);J.note(1175,.12,.07,1.8);await J.tween(.9,k=>W.autre.feu(lisse(0,1,k)));
    await repond();Object.assign(J.fait(),{adieu:1});J.sauve();J.SON.fin();elle.e.regard=0;prend(elle,'adieu',3);await J.pause(2.6);prend(elle,null);J.encore()}
  // un éclat ici, un éclat là-bas
  let eclat=0;async function repond(){for(let i=0;i<2;i++){J.note(523,0,.09,1.2);await J.tween(.9,k=>eclat=sin(k*PI));await J.pause(.1);J.note(784,0,.08,1.4);await J.tween(.9,k=>W.autre.feu(1+.9*sin(k*PI)))}}

  // une fois l'histoire finie : elle veille, et l'on peut encore faire se répondre les deux phares
  let parle=false;async function salut(){if(parle)return;parle=true;elle.e.regard=.75;await J.pause(.4);await repond();elle.e.regard=0;parle=false}
  async function veillee(){fini_=true;document.body.classList.add('gardienne');for(;;){await J.pause(8+7*Math.random());if(parle)continue;const q=Math.random();if(q<.4)await salut();else{prend(elle,q<.7?'adieu':'salue',3);S.amis.chat.saut=.25;await J.pause(2.6);prend(elle,null);S.amis.chat.saut=0}}}
  // l'image de fin, telle quelle : pour une partie déjà finie
  function repose(){debut();greve();if(!R.peint){decor('greve');rive();monteABord(lui);prend(lui,'adieu',99);for(let i=0;i<9;i++)bouge(lui,.05);peindre()}
    gardienne();W.autre.eveille(1);W.autre.feu(1);W.autre.voile(1);coupe(HAUT.fin);veillee()}
  // la toile d'Élodie : les deux barques, la sienne sur le sable, celle du gardien qui s'en va, peintes comme en plein jour
  function peindre(){const vus=[F.g,...Object.values(S.amis).map(a=>a.g)].map(o=>[o,o.visible]);for(const[o]of vus)o.visible=false;S.x=1.5;S.z=92;S.cap=cap(-.72,.69);V.g.rotation.y=PI-S.cap;plage(0);J.auPort();W.soir(0);W.teinteNuages(0);
    J.cliche(R.tableau.image,()=>{coupe({x:-.55,y:1.75,z:82.4,l:2.65,h:2.65,p:.17,a:PI});cadre()});R.tableau.needsUpdate=true;R.peint=true;W.soir(1);W.teinteNuages(1);for(const[o,v]of vus)o.visible=v}

  function debut(){if(actif)quitte();monte();actif=true;t=0;document.body.classList.add('epilogue');F.devinee(false);elle.p=F.g.position;elle.p.set(J.f.x,J.f.y,J.f.z);F.g.rotation.set(0,J.f.cap,0);Object.assign(elle.e,{tenue:null,joie:0,humeur:'',chaise:0,geste:0,assise:0,regard:0});Object.assign(lui.e,{tenue:null,joie:0,humeur:'',chaise:0});elle.pose=lui.pose=null;elle.cap=elle.capV=F.g.rotation.y;decor('cap');vue={...plan({}),...J.vue()};W.autre.place(-.145,.078,.105)}
  // n : 0, toute la fin ; 1, à partir de la barque ; 2, du départ
  async function joue(n=0){debut();J.zik();if(n<1){await reveil();await regard()}if(n<2){await construit();await cadeau()}if(n<3)await depart();if(n<4){await reste();veillee()}}
  function quitte(){if(!actif)return;actif=fini_=parle=false;vue=doigt=peinture=choix=null;eclat=0;document.body.classList.remove('epilogue','gardienne');J.tais();
    for(const a of[elle,lui]){a.assis=false;if(a.P.g.parent!==scene)scene.add(a.P.g)}origine();V.g.visible=R.g.visible=false;R.ber.rotation.y=-.18;R.peinte.visible=false;
    if(S){S.B.g.visible=S.marteau.visible=false;S.attend=false;for(const m of S.M)m.visible=false;for(const k in S.amis){S.amis[k].g.visible=false;S.amis[k].saut=0}}
    F.devinee(true);W.phare.visible=true;W.autre.voile(null);W.autre.place(-.145,.078,.105);camera.near=4;camera.fov=FOV;camera.updateProjectionMatrix()}
  function avance(dt){t+=dt;for(const a of[elle,lui])if(a.P&&a.P.g.visible)bouge(a,dt);
    if(lieu==='haut'){const b=berce*.045*sin(t*1.9);R.ber.rotation.x=b;R.ber.position.z=.05+b*.4;R.papier.avance(dt);if(R.z.g.visible){R.z.g.position.set(.95,2.95,.25);R.z.vit(t)}R.coeur.position.set(.55*sin(t*.5),1.88,.55*cos(t*.5));R.coeur.scale.set(1+.9*eclat,1.5+.6*eclat,1+.9*eclat);W.autre.tourne(t*.5);suisPinceau(dt)}
    if(lieu==='greve')plage(dt);J.placeBulle(V3().copy(V.g.position).add(tete),dt)}
  function plage(dt){const g=S.B.g,h=J.sol(S.x,S.z);if(S.mer){g.position.set(S.x,-.36+.07*sin(t*1.5),S.z);g.rotation.set(.035*sin(t*1.1),S.cap,.03*sin(t*1.7+1),'YXZ')}else{g.position.set(S.x,h+.16,S.z);g.rotation.set(0,S.cap,0)}
    if(S.porte!==null&&S.porte>=0){const o=S.M[S.porte];o.position.copy(dessus(elle));o.rotation.y=elle.cap-PI/2+PI/2}
    S.papier.avance(dt);suisPinceau(dt);
    if(S.attend){S.calme+=dt;if(S.calme>3.4&&S.calme-dt<=3.4)for(const k of S.reste){const[x,y]=J.ecran(S.M[k].position);J.rond(x,y)}if(S.calme>8){S.calme=0;S.propose()}}
    for(const n in S.amis){const a=S.amis[n];if(!a.g.visible)continue;const b=abs(sin(t*(a.saut?6.5:1.6)+a.ph));a.g.position.y=a.y+(a.saut?.34*b*a.saut:n==='canard'?.03*sin(t*2+a.ph):0);a.g.rotation.y=a.cap+.16*sin(t*.7+a.ph)}}
  return{monte,greve,repose,get fini(){return fini_},joue,quitte,avance,cadre,pose,traine,leve,elle,lui,decor,coupe,HAUT,get actif(){return actif},get vue(){return vue},get ou(){return vue},get R(){return R},get V(){return V},get attend(){return!!peinture},get choisit(){return!!choix},get S(){return S},GREVE,D2,coiffe,gardienne,rive,DEPART,LARGUE,D1,
    // en haut du phare, au loin, quelqu'un dort : depuis le début
    veille(t,k){Z.g.visible=k&&!(actif&&lieu!=='cap');if(Z.g.visible){Z.g.scale.setScalar(1.55);Z.vit(t)}}}}
