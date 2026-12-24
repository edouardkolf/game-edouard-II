// Les règles : se déplacer, ramasser, combiner, utiliser.
import * as T from './lib/three.module.min.js';
import {monde,sol,pente,marcheY,surPont,HAUT,TABLEAUX,RIVE,U,LIEUX,lisse,mat,fond,boule,cyl,tube,ombre} from './monde.js';
import {fille,objet} from './fille.js';
import {peintre} from './peinture.js';

const $=i=>document.getElementById(i),cv=$('c');
const v3=(x,z,y=0)=>new T.Vector3(x,sol(x,z)+y,z);
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- icônes --------------------------------------------------------------------
const S=(d)=>`<svg viewBox="0 0 60 60" fill="none" stroke="#4a4250" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SEAU=(e)=>`<path d="M13 24q17-30 34 0" /><path d="M12 24h36l-5 27q-13 6-26 0z" fill="#4b8dc0"/><path d="M14 33q16 6 32 0" stroke="#fff6e6" stroke-width="3"/><ellipse cx="30" cy="24" rx="18" ry="5.5" fill="${e}"/>`;
const ICONE={
  baton:S('<path d="M8 47Q26 36 51 11" stroke="#4a4250" stroke-width="8"/><path d="M8 47Q26 36 51 11" stroke="#b57a4c" stroke-width="4.6"/><path d="M31 31q8 0 10 6" stroke-width="3"/>'),
  corde:S('<g stroke-width="7"><ellipse cx="30" cy="38" rx="19" ry="9"/><ellipse cx="30" cy="31" rx="19" ry="9"/><ellipse cx="30" cy="24" rx="19" ry="9"/></g><g stroke="#f0d49a" stroke-width="3.8"><ellipse cx="30" cy="38" rx="19" ry="9"/><ellipse cx="30" cy="31" rx="19" ry="9"/><ellipse cx="30" cy="24" rx="19" ry="9"/></g>'),
  canne:S('<path d="M8 53Q18 26 46 8" stroke-width="7.5"/><path d="M8 53Q18 26 46 8" stroke="#b57a4c" stroke-width="4.2"/><path d="M46 8q6 14 1 30q-2 8-8 3" stroke-width="2.4"/>'),
  seau:S(SEAU('#2c4a63')),seauplein:S(SEAU('#8fe6ea')+'<path d="M22 24q4-3 8 0t8 0" stroke="#fff"/>'),
  goutte:S('<path d="M30 7Q50 34 42 45q-12 13-24 0Q10 34 30 7z" fill="#5cc3dc"/><path d="M22 38q2 7 8 8" stroke="#fff" stroke-width="3"/>'),
  pousse:S('<path d="M30 54V30M30 34Q12 34 10 18Q28 16 30 34M30 30Q32 12 50 12Q50 30 30 30" fill="#6fb94c"/>'),
  plus:'<svg viewBox="0 0 20 60" style="width:16px" stroke="#4a4250" stroke-width="3" stroke-linecap="round"><path d="M3 30h14M10 23v14"/></svg>'};
const NOM={baton:'Bâton',corde:'Corde',canne:'Canne avec une corde',seau:'Seau vide',seauplein:"Seau plein d'eau"};

// ---- son -----------------------------------------------------------------------
let ac=null,sortie=null,muet=false;
function reveilSon(){if(ac||muet)return;try{ac=new AudioContext();sortie=ac.createGain();sortie.gain.value=.5;sortie.connect(ac.destination);
  const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y+=.03*((Math.random()*2-1)-y);d[i]=y*5*Math.min(1,i/9e3,(d.length-i)/9e3)}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),q=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=700;g.gain.value=.10;o.frequency.value=.13;q.gain.value=.06;o.connect(q).connect(g.gain);s.connect(f).connect(g).connect(sortie);s.start();o.start()}catch{ac=null}}
function note(f,t=0,v=.16,l=1.3){if(!ac||muet)return;const a=ac.currentTime+t;for(const[k,q]of[[1,1],[2.01,.35],[3.98,.12]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*q,a+.012);g.gain.exponentialRampToValueAtTime(.0004,a+l/k**.5);o.connect(g).connect(sortie);o.start(a);o.stop(a+l+.1)}}
const G=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880];
const SON={pas:()=>note(110+30*Math.random(),0,.035,.09),pris:()=>[3,5,7].forEach((i,k)=>note(G[i],k*.07)),uni:()=>[2,4,5,8].forEach((i,k)=>note(G[i],k*.09)),non:()=>{note(174,0,.10,.25);note(155,.13,.10,.3)},eau:()=>[8,6,7,5,6,4].forEach((i,k)=>note(G[i]*1.5,k*.06,.06,.4)),
  vie:()=>[0,2,3,4,5,6,7,8,9].forEach((i,k)=>note(G[i],k*.2,.13,2)),fin:()=>[[5,0],[7,.4],[8,.8],[7,1.4],[9,1.8],[8,2.4],[5,3],[3,3],[0,3]].forEach(([i,t])=>note(G[i],t,.15,2.6))};

// ---- scène ---------------------------------------------------------------------
const rendu=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});rendu.shadowMap.enabled=true;rendu.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,4,1600),art=peintre(rendu,camera),W=monde(scene);
const F=fille();scene.add(F.g);

// objets posés dans le décor : toujours peints, c'est ce qui les désigne au joueur
const O={};for(const id of['baton','corde','seau']){O[id]=objet(id);scene.add(O[id])}
O.baton.position.copy(v3(...LIEUX.baton,.09));O.baton.rotation.y=.5;
{const[x,z]=LIEUX.corde,p=new T.Mesh(fond([[cyl(.11,.13,1.05,10),'#a8714a',[0,.45,0]],[cyl(.13,.13,.07,10),'#fff4e2',[0,.95,0]]]),mat('#fff',{vc:1,vie:1}));p.position.copy(v3(x,z));ombre(p);scene.add(p);W.obstacles.push([x,z,.2]);O.corde.position.copy(v3(x,z,.42))}
const main={};for(const id of['canne','seau','seauplein']){const m=main[id]=objet(id);m.visible=false;m.renderOrder=2;if(id!=='canne')m.position.y=-.36;F.main.add(m)}
const teintes=()=>[fait.tige&&'#5fb544',fait.fin&&'#ff9a4d'].filter(Boolean);
const enMain=id=>{for(const k in main)main[k].visible=k===id};

// la pousse, puis la grande tige
const P0=v3(...LIEUX.pousse),germe=ombre(new T.Mesh(fond([[tube([[0,-.05,0],[.02,.25,0],[.14,.42,.02],[.28,.34,.04]],.035,10,6),'#7fae4c'],[boule(.13,10,8),'#a9bf55',[.36,.26,.05],[0,0,-.9],[1.2,.35,.7]],[boule(.1,10,8),'#a9bf55',[-.1,.2,.02],[0,0,.7],[1.3,.35,.7]]]),mat('#fff',{vc:1,vent:.15})));germe.position.copy(P0);germe.scale.setScalar(1.5);scene.add(germe);
let zb=P0.z;while(sol(P0.x,zb)<HAUT-.35&&zb>P0.z-5)zb-=.05;
const TIGE=[[0,-.1,0],[.5,.9,.1],[-.2,1.9,.22],[.5,2.9,.38],[-.05,3.75,.5],[.1,4.45,1],[-.05,4.1,1.5]].map(([x,y,q])=>new T.Vector3(x,q>1?HAUT-P0.y+.1:y*(HAUT-P0.y)/4.05,(zb-P0.z)*q).add(P0));
const courbe=new T.CatmullRomCurve3(TIGE),tige=new T.Group();scene.add(tige);tige.visible=false;
const tigeM=ombre(new T.Mesh(new T.TubeGeometry(courbe,120,.15,9),mat('#5aa83e')));tige.add(tigeM);const nT=tigeM.geometry.index.count;
const gf=fond([[boule(.5,16,10),'#73c24c',[.46,0,0],[0,0,0],[1,.13,.62]],[boule(.42,12,8),'#4f9c39',[.46,-.035,0],[0,0,0],[1.1,.10,.7]]]),feuilles=[];
for(let i=0;i<11;i++){const t=.05+i*.082,o=ombre(new T.Mesh(gf,mat('#fff',{vc:1})));o.position.copy(courbe.getPoint(t));o.rotation.set(.1,(i%2?Math.PI:0)-.55+(i%3)*.35,.14);tige.add(o);feuilles.push([o,t,.8+.3*(i%3)/2])}
const fleur=ombre(new T.Mesh(fond([...Array.from({length:7},(_,i)=>[boule(.26,12,8),'#ff7d6b',[.36*Math.cos(i*.897),.36*Math.sin(i*.897),0],[0,0,0],[1,1,.35]]),[boule(.2,12,8),'#ffd95a',[0,0,.06],[0,0,0],[1,1,.6]]]),mat('#fff',{vc:1})));fleur.position.copy(courbe.getPoint(.80)).add(new T.Vector3(.75,.25,.1));fleur.rotation.x=-.25;tige.add(fleur);
function tigeA(k){tige.visible=k>0;germe.visible=k<=.02;tigeM.geometry.setDrawRange(0,Math.floor(nT*k/6)*6);const el=(t)=>{const q=Math.min(1,Math.max(0,(k-t)/.13));return q<=0?.0001:1+1.9*(q-1)**3+.9*(q-1)**2};for(const[o,t,s]of feuilles)o.scale.setScalar(s*el(t));fleur.scale.setScalar(1.1*el(.86))}

// ---- déplacements : chemin le plus court sur une grille ---------------------------
const PAS=.4,NX=440,NZ=490,X0=-88,Z0=-99,ouvert=new Uint8Array(NX*NZ);
const cx=i=>X0+(i%NX+.5)*PAS,cz=i=>Z0+((i/NX|0)+.5)*PAS;
for(let i=0;i<NX*NZ;i++){const x=cx(i),z=cz(i);ouvert[i]=surPont(x,z)||(sol(x,z)>.10&&pente(x,z)<.8)?1:0}
for(const[a,b,r]of W.obstacles){const q=r+.22,n=Math.ceil(q/PAS),i0=Math.floor((a-X0)/PAS),j0=Math.floor((b-Z0)/PAS);for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const i=i0+u,y=j0+v;if(i<0||y<0||i>=NX||y>=NZ)continue;const k=y*NX+i;if(Math.hypot(cx(k)-a,cz(k)-b)<q)ouvert[k]=0}}
const praticable=(x,z)=>{const i=Math.floor((x-X0)/PAS),y=Math.floor((z-Z0)/PAS);return i>=0&&y>=0&&i<NX&&y<NZ&&!!ouvert[y*NX+i]};
const droit=(a,b)=>{const n=Math.ceil(a.distanceTo(b)/.12);for(let i=1;i<n;i++)if(!praticable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
function chemin(x,z,tx,tz){
  let s=0,m=99;for(let i=0;i<NX*NZ;i++)if(ouvert[i]){const d=Math.hypot(cx(i)-x,cz(i)-z);if(d<m){m=d;s=i}}
  const D=new Float32Array(NX*NZ).fill(1e9),de=new Int32Array(NX*NZ).fill(-1),file=[s];D[s]=0;
  for(let q=0;q<file.length;q++){const i=file[q],a=i%NX;for(let dz=-1;dz<2;dz++)for(let dx=-1;dx<2;dx++){const j=i+dx+dz*NX;if((!dx&&!dz)||a+dx<0||a+dx>=NX||j<0||j>=NX*NZ||!ouvert[j])continue;if(dx&&dz&&(!ouvert[i+dx]||!ouvert[i+dz*NX]))continue;const d=D[i]+(dx&&dz?1.414:1);if(d<D[j]-1e-4){D[j]=d;de[j]=i;file.push(j)}}}
  let b=s;m=1e9;for(let i=0;i<NX*NZ;i++)if(D[i]<1e8){const d=Math.hypot(cx(i)-tx,cz(i)-tz)+D[i]*.0005;if(d<m){m=d;b=i}}
  const l=[];for(let i=b;i>=0;i=de[i])l.unshift(new T.Vector2(cx(i),cz(i)));
  const t=new T.Vector2(tx,tz);if(praticable(tx,tz)&&m<.4)l.push(t);
  const r=[];let a=new T.Vector2(x,z);while(l.length){let k=Math.min(l.length-1,45);while(k>0&&!droit(a,l[k]))k--;a=l[k];r.push(a);l.splice(0,k+1)}return r;
}

// ---- état ------------------------------------------------------------------------
let sac=[],choisi=null,fait={},pris={},occupe=false,jeton=0,temps=0,repos=0,echecs=0;
const f={x:LIEUX.depart[0],z:LIEUX.depart[1],y:0,cap:.35,capV:.35,route:[],arrive:null,monte:0,marche:0,vite:3,geste:0,joie:0,dy:0,pas:0};
f.y=marcheY(f.x,f.z);
const haut=()=>f.y>5.5;
const anims=new Set();
const tween=(d,fn)=>new Promise(ok=>{const a={t:0,d,fn,ok};fn(0);anims.add(a)});
const pause=d=>tween(d,()=>{});
const versCap=(x,z)=>{f.capV=Math.atan2(x-f.x,z-f.z)};
const PIED=()=>new T.Vector2(P0.x-.15,P0.z+.65);
function marche(x,z){f.arrive?.(false);f.route=chemin(f.x,f.z,x,z);return new Promise(ok=>{f.arrive=ok;if(!f.route.length){f.arrive=null;ok(true)}})}
async function grimpe(monter){
  occupe=true;const A=v3(PIED().x,PIED().y),n=60,B=v3(P0.x-.3,zb-1.2);
  const c=t=>{if(t<.08)return A.clone().lerp(courbe.getPoint(.06).add(new T.Vector3(0,-.25,.34)),t/.08);if(t>.86)return courbe.getPoint(.80).add(new T.Vector3(0,-.25,.34)).lerp(B,(t-.86)/.14);return courbe.getPoint(.06+.74*(t-.08)/.78).add(new T.Vector3(0,-.25,.34))};
  f.monte=1;f.capV=Math.PI;await tween(2.6,k=>{const p=c(monter?k:1-k);f.x=p.x;f.y=p.y;f.z=p.z});f.monte=0;f.y=marcheY(f.x,f.z);occupe=false;
}
async function va(x,z){
  const j=++jeton,h=sol(x,z)>5.5;
  if(h!==haut()&&fait.tige){const p=h?PIED():new T.Vector2(P0.x-.3,zb-1.2);if(!await marche(p.x,p.y)||j!==jeton)return false;await grimpe(h);if(j!==jeton)return false}
  return await marche(x,z)&&j===jeton;
}

// ---- le sac -----------------------------------------------------------------------
function montreSac(){
  $('sac').replaceChildren(...sac.map(id=>{let b=[...$('sac').children].find(e=>e.dataset.id===id);if(!b){b=document.createElement('button');b.dataset.id=id;b.innerHTML=ICONE[id];b.setAttribute('aria-label',NOM[id]);brancher(b,id)}b.classList.toggle('pris',choisi===id);b.setAttribute('aria-pressed',choisi===id);return b}))}
const gagne=(...ids)=>{sac.push(...ids);montreSac()},perd=(...ids)=>{sac=sac.filter(i=>!ids.includes(i));if(ids.includes(choisi))choisi=null;montreSac()};
const secoue=id=>{const b=[...$('sac').children].find(e=>e.dataset.id===id);if(b){b.classList.remove('non');void b.offsetWidth;b.classList.add('non')}SON.non()};
function combine(a,b){
  if([a,b].sort().join()==='baton,corde'){perd(a,b);gagne('canne');SON.uni();repos=0;return}
  choisi=null;montreSac();secoue(a);secoue(b)}
function toucheObjet(id){repos=0;if(occupe)return;if(!choisi)choisi=id;else if(choisi===id)choisi=null;else{combine(choisi,id);return}note(G[4],0,.07,.3);montreSac()}
function brancher(b,id){
  let d=null,g=null;
  b.onpointerdown=e=>{reveilSon();d=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(!d)return;if(!g&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>9){g=document.createElement('div');g.id='fantome';g.innerHTML=ICONE[id];document.body.append(g);b.classList.add('tire')}if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}};
  b.onpointerup=e=>{if(!d)return;d=null;if(!g){toucheObjet(id);return}g.remove();g=null;b.classList.remove('tire');if(occupe)return;
    const o=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.id&&x!==b);if(o){combine(id,o.dataset.id);return}
    const h=vise(e.clientX,e.clientY-24)||vise(e.clientX,e.clientY);if(h){choisi=id;montreSac();agir(h)}};
  b.onpointercancel=()=>{d=null;g?.remove();g=null;b.classList.remove('tire')};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toucheObjet(id)}}}

// ---- bulle de pensée ------------------------------------------------------------------
let bulleT=0;function pense(...i){$('bulle').innerHTML=i.map(k=>ICONE[k]).join('');$('bulle').style.opacity=1;bulleT=2.8}
function refuse(...i){F.non();SON.non();echecs++;if(i.length)pense(...i)}

// ---- ce que l'on peut toucher -----------------------------------------------------------
async function geste(milieu,d=.75){f.geste=0;let ok=false;await tween(d,k=>{f.geste=Math.sin(k*Math.PI);if(k>.5&&!ok){ok=true;milieu?.()}});f.geste=0}
const prendre=id=>async()=>{await geste(()=>{O[id].visible=false;pris[id]=1;gagne(id);SON.pris()})};
const LX=[
 {id:'baton',p:()=>O.baton.position,ou:[LIEUX.baton[0]+.7,LIEUX.baton[1]+.5],si:()=>!pris.baton,agir:prendre('baton')},
 {id:'corde',p:()=>O.corde.position,ou:[LIEUX.corde[0]+.2,LIEUX.corde[1]+.75],si:()=>!pris.corde,agir:prendre('corde')},
 {id:'seau',p:()=>O.seau.position,ou:[1.8,RIVE-.7],si:()=>!pris.seau,async agir(o){
   if(o!=='canne'){await geste(null,.9);return refuse(...(echecs>0?['baton','plus','corde']:[]))}
   enMain('canne');await tween(.5,k=>f.geste=k);const a=O.seau.position.clone(),b=v3(f.x,f.z,.25);SON.eau();
   await tween(1.3,k=>{O.seau.position.lerpVectors(a,b,lisse(0,1,k));O.seau.position.y+=.5*Math.sin(k*Math.PI);f.geste=1-k});
   pris.seau=1;enMain(null);O.seau.visible=false;f.geste=0;perd('canne');gagne('seau');SON.pris()}},
 {id:'source',p:()=>v3(...LIEUX.source,.3),ou:[LIEUX.source[0]+3.0,LIEUX.source[1]+1.6],si:()=>true,async agir(o){
   if(o!=='seau'){if(o)return refuse();return pense('goutte')}
   enMain('seau');await geste(()=>{enMain('seauplein');SON.eau();perd('seau');gagne('seauplein')},1.2);enMain(null);note(G[7],.1)}},
 {id:'pousse',p:()=>P0.clone().add(new T.Vector3(.1,.25,0)),ou:[P0.x-.8,P0.z+.75],si:()=>!fait.tige,async agir(o){
   if(o!=='seauplein'){if(o)refuse('goutte');else pense('goutte');return}
   enMain('seauplein');await geste(()=>{perd('seauplein');SON.eau()},1.4);enMain(null);f.capV=.5;SON.vie();fait.tige=1;F.peins(teintes());
   tween(2.4,k=>f.joie=k<1?Math.min(1,k*6):0);
   await Promise.all([tween(9,k=>U.vie.value=200*k**1.7),tween(11,k=>cam.large=lisse(.08,.32,k)*(1-lisse(.80,1,k))),tween(3.4,k=>tigeA(lisse(0,1,k)))]);}},
 {id:'phare',p:()=>v3(LIEUX.phare[0],LIEUX.phare[1]+1.7,1.1),ou:[LIEUX.phare[0],LIEUX.phare[1]+2.9],si:()=>!fait.fin,async agir(o){
   if(!haut())return pense('pousse');
   await geste(()=>SON.pris(),.9);fait.fin=1;F.peins(teintes());f.capV=.2;SON.fin();$('aide').hidden=true;
   tween(4,k=>f.joie=k<1&&k>.2?1:0);
   await tween(6,k=>{const s=lisse(0,.8,k);W.soir(s);W.teinteNuages(s);W.feu(lisse(.25,.6,k));W.loin(lisse(.5,1,k)*.8);cam.fin=lisse(.1,1,k)});$('encore').hidden=false}}];
async function agir(h){
  if(occupe||carte)return;repos=0;const o=choisi;
  const ok=await va(...h.ou);if(!ok)return;
  const p=h.p();versCap(p.x,p.z);occupe=true;await pause(.18);await h.agir(o);occupe=false;choisi=null;montreSac();sauve()}
const dispo=()=>LX.filter(h=>h.si()&&(h.id!=='phare'||fait.tige)&&!(h.id==='source'&&fait.tige));
const V=new T.Vector3();
const ecran=p=>{V.copy(p).project(camera);return[(V.x+1)/2*L,(1-V.y)/2*H]};
function vise(x,y){let b=null,m=46*K;for(const h of LX){if(!h.si())continue;const[a,c]=ecran(h.p()),d=Math.hypot(a-x,c-y);if(d<m){m=d;b=h}}return b}
const ray=new T.Raycaster();
function terre(x,y){ray.setFromCamera(new T.Vector2(x/L*2-1,1-y/H*2),camera);const{origin:o,direction:d}=ray.ray;for(let t=5;t<200;t+=.09){const X=o.x+d.x*t,Y=o.y+d.y*t,Z=o.z+d.z*t;if(Y<Math.max(0,marcheY(X,Z)))return[X,Z]}return null}
function rond(x,y,c){const X=Math.max(34,Math.min(L-34,x)),Y=Math.max(40,Math.min(H-130,y)),e=document.createElement('div');
  if(X!==x||Y!==y){e.className='fleche';e.style.rotate=Math.atan2(y-Y,x-X)+'rad';e.innerHTML='<svg viewBox="0 0 40 40"><path d="M6 20q12-3 24 0M21 10q3 7 11 10q-8 3-11 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';e.style.left=X+'px';e.style.top=Y+'px';document.body.append(e);setTimeout(()=>e.remove(),2600);return}
  e.className='rond';e.style.left=x+'px';e.style.top=y+'px';if(c)e.style.borderColor=c;document.body.append(e);setTimeout(()=>e.remove(),1700)}
cv.onpointerdown=e=>{reveilSon();if(carte){ouvreCarte(false);return}if(occupe||fait.fin)return;const h=vise(e.clientX,e.clientY);if(h){const[a,b]=ecran(h.p());rond(a,b);agir(h);return}
  const p=terre(e.clientX,e.clientY);if(p){repos=0;choisi=null;montreSac();rond(e.clientX,e.clientY,'#4a4250');va(...p);tenu={x:e.clientX,y:e.clientY,t:0}}};
// garder le doigt posé : elle continue vers lui
let tenu=null;cv.onpointermove=e=>{if(tenu){tenu.x=e.clientX;tenu.y=e.clientY}};cv.onpointerup=cv.onpointercancel=()=>tenu=null;
function suisDoigt(dt){if(!tenu||occupe)return;tenu.t+=dt;if(tenu.t>.4){tenu.t=.15;const p=terre(tenu.x,tenu.y);if(p)va(...p)}}
// la carte : la caméra recule jusqu'à voir toute l'île, un repère montre l'héroïne
let carte=false,carteK=0;function ouvreCarte(o){if(occupe&&o)return;carte=o;repos=0;va0();$('carte').setAttribute('aria-pressed',o)}
const va0=()=>{jeton++;f.route=[];f.arrive=null;tenu=null};
$('carte').onclick=()=>{reveilSon();ouvreCarte(!carte)};
function suisCarte(dt){if(carteK!==+carte||carteK>0){carteK=Math.max(0,Math.min(1,carteK+(carte?dt:-dt)/1.5));if(!occupe)cam.large=lisse(0,1,carteK)}
  const s=$('repere').style;s.opacity=cam.large>.6?1:0;if(cam.large>.6){const[x,y]=ecran(V.set(f.x,f.y,f.z).clone());s.transform=`translate(${x-17}px,${y-42}px)`}}
$('aide').onclick=()=>{reveilSon();repos=0;for(const h of dispo()){const[a,b]=ecran(h.p());rond(a,b)}};
$('son').onclick=()=>{muet=!muet;$('son').setAttribute('aria-pressed',!muet);if(muet)ac?.suspend();else if(ac)ac.resume();else reveilSon()};
$('encore').onclick=()=>{etat=null;self.claude?.hot?.snapshot?.(()=>null);charge({sac:[],pris:{},fait:{}})};

// ---- caméra -------------------------------------------------------------------------------
let L=0,H=0,K=1,dpr=Math.min(2,devicePixelRatio||1);const cam={vx:0,vz:0,x:0,y:0,z:0,p:.4,v:0,fin:0,large:0};
function taille(){L=innerWidth;H=innerHeight;K=Math.max(1,Math.min(1.7,Math.min(L,H)/420));rendu.setPixelRatio(dpr);rendu.setSize(L,H,false);camera.aspect=L/H;art.taille(L,H,dpr,92,K)}
function cadre(dt,sec){
  // elle suit l'héroïne, monte un peu dans la forêt, et recule pour montrer toute l'île quand la couleur revient
  const k=sec?1:1-Math.exp(-dt*3.2),kv=sec?1:1-Math.exp(-dt*4),g=cam.large,fo=Math.exp(-((f.x+55)**2+(f.z-10)**2)/440);
  const co=f.route.length?f.vite*.46:0,c0=f.route[0],cd=c0?Math.hypot(c0.x-f.x,c0.y-f.z)||1:1;
  cam.vx+=((c0?(c0.x-f.x)/cd*co:0)-cam.vx)*kv;cam.vz+=((c0?(c0.y-f.z)/cd*co:0)-cam.vz)*kv; // devance la marche, pour voir où l'on va
  cam.x+=(f.x+cam.vx-cam.x)*k;cam.y+=(f.y+1.5-cam.y)*k;cam.z+=(f.z+cam.vz-1.6-cam.z)*k;const pr=haut()?Math.exp(-((f.x-LIEUX.phare[0])**2+(f.z-LIEUX.phare[1])**2)/220):0;cam.v+=(pr-cam.v)*k;cam.p+=(.40+.20*fo-.17*pr-cam.p)*(sec?1:1-Math.exp(-dt*1.2));
  const vf=camera.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*L/(H-70)),d0=Math.max(5.35/Math.tan(hf/2)+2,14/2/Math.tan(vf/2)+1.5),dl=Math.max(89/Math.tan(hf/2),100/Math.tan(vf/2)),d=d0+(dl-d0)*g;
  const p=cam.p-.13*cam.fin+(.72-cam.p)*g,x=cam.x*(1-g),y=cam.y+(cam.fin*2+cam.v*3.4-cam.y*g*.6),z=cam.z+(-4-cam.z)*g;
  camera.position.set(x-1.1*(1-g),y+d*Math.sin(p),z+d*Math.cos(p));camera.lookAt(x,y,z);
  camera.setViewOffset(L,H-70,0,0,L,H);camera.updateMatrixWorld();
  art.portee(d*1.55);U.loin.value.set(d*1.55,d*3.5);W.suit(f.x*(1-g)+0*g,(f.z-4)*(1-g)-2*g,1+4.3*g);W.tri(cam.x*(1-g),z,1+4*g);W.ciel.position.copy(camera.position).setY(0);}


// au repos, elle regarde l'objet utile le plus proche, puis se tourne vers nous
let calme=0;function regarde(dt){
  if(f.route.length||occupe||f.joie){calme=0;f.regard=0;return}calme+=dt;
  if(calme>2.2&&calme-dt<=2.2)f.capV=.15;
  let m=3.6,r=0;for(const h of LX)if(h.si()&&h.id!=='source'&&(h.id!=='phare'||haut())){const p=h.p(),d=Math.hypot(p.x-f.x,p.z-f.z);if(d<m&&Math.abs(p.y-f.y)<2.5){m=d;const a=Math.atan2(p.x-f.x,p.z-f.z)-f.cap;r=Math.atan2(Math.sin(a),Math.cos(a))}}
  f.regard=Math.max(-.85,Math.min(.85,r))}

// ---- boucle -----------------------------------------------------------------------------------
function avance(dt){
  temps+=dt;U.temps.value=temps;repos+=dt;
  for(const a of[...anims]){a.t+=dt;const k=Math.min(1,a.t/a.d);a.fn(k);if(k>=1){anims.delete(a);a.ok(true)}}
  if(f.route.length){const c=f.route[0],dx=c.x-f.x,dz=c.y-f.z,d=Math.hypot(dx,dz),reste=f.route.length>1||d>7,v=(f.vite+=((reste?6.8:3.4)-f.vite)*Math.min(1,dt*3))*dt;
    if(d<=v){f.x=c.x;f.z=c.y;f.route.shift();if(!f.route.length){const a=f.arrive;f.arrive=null;a?.(true)}}else{f.x+=dx/d*v;f.z+=dz/d*v}
    if(d>.01)f.capV=Math.atan2(dx,dz);f.y=marcheY(f.x,f.z);f.marche=Math.min(1,f.marche+dt*7);f.pas+=dt;if(f.pas>.33){f.pas=0;SON.pas()}}
  else f.marche=Math.max(0,f.marche-dt*7);
  let e=((f.capV-f.cap+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;f.cap+=e*(1-Math.exp(-dt*12));
  regarde(dt);F.g.position.set(f.x,f.y,f.z);F.g.rotation.y=f.cap;F.anime(dt,f);
  if(!pris.seau&&!occupe){const[x,z]=LIEUX.seau;O.seau.position.set(x+.12*Math.sin(temps*.5),-.13+.05*Math.sin(temps*1.6),z);O.seau.rotation.set(.16*Math.sin(temps*1.2),temps*.15,.14*Math.sin(temps*1.5+1))}
  if(repos>16&&!occupe&&!fait.fin){repos=4;const l=dispo().filter(h=>h.id!=='source'||sac.includes('seau'));const h=l[Math.floor(temps)%l.length];if(h){const[a,b]=ecran(h.p());rond(a,b)}}
  suisDoigt(dt);suisCarte(dt);W.moulin(temps*.35);W.tourneFeux(-.12+.5*Math.sin(temps*.45));W.nuages.forEach((n,i)=>{n.position.x+=dt*(.25+.1*i);if(n.position.x>130)n.position.x=-130});
  cadre(dt);
  if(bulleT>0){bulleT-=dt;if(bulleT<=0)$('bulle').style.opacity=0}
  if(bulleT>-.3){const[x,y]=ecran(V.set(f.x,f.y+2.6,f.z).clone()),w=$('bulle').offsetWidth;$('bulle').style.transform=`translate(${Math.max(8,Math.min(L-w-8,x-w/2))}px,${y-78}px)`}
}
const image=()=>art.peindre(scene);

// ---- état gardé quand la page est mise à jour ------------------------------------------------------
let etat=null;function sauve(){etat={sac:[...sac],pris:{...pris},fait:{...fait},x:f.x,z:f.z};self.claude?.hot?.snapshot?.(()=>etat)}
function charge(e){jeton++;anims.clear();f.arrive=null;f.route=[];Object.assign(f,{x:e.x??LIEUX.depart[0],z:e.z??LIEUX.depart[1],capV:.35,monte:0,geste:0,joie:0});f.y=marcheY(f.x,f.z);occupe=false;echecs=0;repos=0;
  sac=e.sac.filter(i=>NOM[i]);pris={...e.pris};fait={...e.fait};F.peins(teintes());choisi=null;enMain(null);for(const k in O)O[k].visible=!pris[k];cam.large=0;U.vie.value=fait.tige?230:0;tigeA(fait.tige?1:0);const s=fait.fin?1:0;W.soir(s);W.teinteNuages(s);W.feu(s);W.loin(s*.8);cam.fin=s;carte=false;carteK=0;$('encore').hidden=!s;$('aide').hidden=!!s;montreSac();cadre(0,true)}

function demarre(d){
  try{taille();charge(d?.sac?d:{sac:[],pris:{},fait:{}});addEventListener('resize',()=>{taille();cadre(0,true)});avance(.001);image();$('attente').style.opacity=0;setTimeout(()=>$('attente').hidden=true,1000);
    self.essai={avance,image,f,agir,LX,combine,choisir:i=>{choisi=i;montreSac()},ecran,U,cam,TABLEAUX,chemin,rendu,terre,sol,etat:()=>({sac,pris,fait,occupe})};
    let a=performance.now(),lent=0,n=0;const b=T0=>{if(self.essaiFige)return;const dt=T0-a;a=T0;if(dt<200){lent+=dt;if(++n===70){if(lent/n>27&&dpr>1){dpr=Math.max(1,dpr-.35);taille()}n=lent=0}}avance(Math.min(.05,dt/1000));image();requestAnimationFrame(b)};requestAnimationFrame(b);
  }catch(e){$('attente').style.opacity=1;$('etat').textContent="L'île n'a pas pu s'afficher : ce navigateur ne gère peut-être pas la 3D (WebGL 2).";console.error(e)}}
const hot=self.claude?.hot;if(hot?.ready)hot.ready(demarre);else demarre(hot?.data);
