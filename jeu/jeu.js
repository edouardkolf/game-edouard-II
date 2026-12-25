// Les règles : se déplacer, ramasser, combiner, utiliser.
import * as T from './lib/three.module.min.js';
import {monde,eveil,NOMS,sol,marcheY,dansLeau,salee,rive,HAUT,TABLEAUX,U,LIEUX,lisse,mat,fond,boule,cyl,tube,ombre} from './monde.js';
import {fille,objet} from './fille.js';
import {TETES} from './objets.js';
import {lieux} from './lieux.js';
import {decors,COULEURS} from './decors.js';
import {epreuves} from './epreuves.js';
import {peintre} from './peinture.js';
import {trajets} from './trajets.js';
import {ambiance} from './ambiance.js';
import {musique} from './musique.js';
import {accueilDecor,PLACES} from './accueil.js';
import {etiquette} from './papier.js';
import {fin} from './fin.js';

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
  fleur:S('<g fill="#ff8a6a"><circle cx="30" cy="13" r="8"/><circle cx="42" cy="22" r="8"/><circle cx="37" cy="35" r="8"/><circle cx="23" cy="35" r="8"/><circle cx="18" cy="22" r="8"/></g><circle cx="30" cy="25" r="7" fill="#ffd34d"/><path d="M30 42v14"/>'),
  heure:S('<circle cx="30" cy="30" r="22" fill="#fffaf0"/><circle cx="30" cy="13" r="3" fill="#e2473d"/><path d="M30 30V18M30 30l9 6" stroke-width="4"/>'),
  cloche:S('<path d="M12 44q6-5 6-18a12 12 0 0 1 24 0q0 13 6 18z" fill="#ffd34d"/><path d="M30 14V8"/><circle cx="30" cy="49" r="4" fill="#e2473d"/>'),
  vent:S('<path d="M8 24h28q9 0 9-7t-7-7M8 34h38q8 0 8 7t-7 7M8 44h18" stroke="#3f8fae" stroke-width="4"/>'),
  musique:S('<path d="M4 32Q30 3 56 32Q30 57 4 32z" fill="#fffaf0"/><circle cx="30" cy="31" r="11.5" fill="#5cc3dc"/><circle cx="30" cy="31" r="5.5" fill="#4a4250"/><path d="M26 26h.1" stroke="#fff" stroke-width="4.5"/><path d="M12 15l-4-5M30 9V3M48 15l4-5" stroke-width="2.6"/>'),
  tourne:S('<path d="M46 20A19 19 0 1 0 49 34" stroke-width="5" stroke="#e8604c"/><path d="M48 9v13H35" stroke-width="5" stroke="#e8604c"/>'),
  saute:S('<path d="M10 46Q28 2 48 34" stroke-width="5" stroke="#5fb544"/><path d="M50 20v16H34" stroke-width="5" stroke="#5fb544"/>'),
  graine:S('<path d="M30 10Q48 26 40 44Q30 54 20 44Q12 26 30 10z" fill="#a8623c"/><path d="M30 18q6 12 2 26" stroke="#fff0cf"/>'),
  drap:S('<path d="M10 14q20 6 40 0v32q-10 6-20 0t-20 0z" fill="#8fc9e8"/><path d="M10 38q10-6 20 0t20 0" stroke="#fff" stroke-width="4"/><path d="M15 9v9M45 9v9" stroke="#e8604c" stroke-width="4"/>'),
  farine:S('<path d="M20 18Q4 40 14 52h32Q56 40 40 18z" fill="#f4e3c4"/><path d="M20 18q-6-8-2-10q12 5 24 0q4 2-2 10z" fill="#f4e3c4"/><path d="M19 19h22" stroke="#e8604c" stroke-width="4"/><path d="M30 46V31M30 36q-6 0-7-6M30 36q6 0 7-6M30 43q-6 0-7-6M30 43q6 0 7-6" stroke="#c98d3c"/>'),
  pate:S('<path d="M8 44Q6 26 22 26Q24 14 34 18Q42 20 40 28Q54 28 52 44Q30 54 8 44z" fill="#fbe6c0"/><path d="M20 34q4-4 9-3" />'),
  pain:S('<path d="M6 38Q6 20 30 20T54 38Q54 46 46 46H14Q6 46 6 38z" fill="#d98d3f"/><path d="M19 26l5 9M29 24l5 9M39 26l5 8" stroke="#ffe0a8" stroke-width="4"/>'),
  plume:S('<path d="M12 52Q14 18 46 8Q52 34 22 42" fill="#fff"/><path d="M46 8Q51 20 45 28Q38 22 36 13z" fill="#3f9a72"/><path d="M10 55Q22 30 42 14"/>'),
  perle:S('<circle cx="30" cy="31" r="18" fill="#efe0fb"/><path d="M20 28q3-8 10-9" stroke="#fff" stroke-width="4"/>'),
  etoile:S('<path d="M30 7l7 15 16 2-12 11 3 17-14-8-14 8 3-17L7 24l16-2z" fill="#ffd34d"/>'),
  lanterne:S('<path d="M18 22h24v26H18z" fill="#c4d6dc"/><path d="M14 22L30 11l16 11z" fill="#8f5a70"/><path d="M15 48h30v5H15z" fill="#8f5a70"/><circle cx="30" cy="8" r="4"/>'),
  lampe:S('<path d="M18 22h24v26H18z" fill="#ffe27a"/><path d="M30 28q7 8 0 15q-7-7 0-15z" fill="#ff9a4d"/><path d="M14 22L30 11l16 11z" fill="#8f5a70"/><path d="M15 48h30v5H15z" fill="#8f5a70"/><circle cx="30" cy="8" r="4"/><path d="M8 30l-4-2M8 40l-4 2M52 30l4-2M52 40l4 2" stroke="#ff9a4d" stroke-width="3"/>'),
  oeuf:S('<path d="M30 8Q48 28 44 40a14 13 0 0 1-28 0Q12 28 30 8z" fill="#8fd3e0"/><path d="M24 30h.1M35 25h.1M34 42h.1M23 42h.1" stroke="#4b8dc0" stroke-width="5"/>'),
  carte:S('<path d="M7 16l15-6 16 6 15-6v34l-15 6-16-6-15 6z" fill="#fff"/><path d="M22 10v34M38 16v34"/><path d="M10 40q6-10 10-6M25 20q8-2 10 6" stroke="#5fb544" stroke-width="4"/><path d="M41 24q6-4 9 2" stroke="#e8604c" stroke-width="4"/>'),
  soleil:S('<path d="M30 3v8M30 49v8M3 30h8M49 30h8M11 11l6 6M43 43l6 6M49 11l-6 6M17 43l-6 6" stroke="#ff9a4d" stroke-width="5"/><circle cx="30" cy="30" r="12" fill="#ffd34d"/>'),
  question:S('<path d="M17 21q1-13 14-13q13 0 13 11q0 8-8 12q-6 3-6 10" stroke-width="6.5"/><path d="M30 52v.1" stroke-width="8.5"/>'),
  plus:'<svg viewBox="0 0 20 60" style="width:16px" stroke="#4a4250" stroke-width="3" stroke-linecap="round"><path d="M3 30h14M10 23v14"/></svg>'};
const NOM={verreR:'Verre rouge',verreJ:'Verre jaune',verreB:'Verre bleu',lentille:'Lentille',pomme:'Pomme',cerfvolant:'Cerf-volant',volant:'Cerf-volant et sa ficelle',prisme:'Prisme',meche:'Mèche',miroir:'Miroir',cristal:'Cristal',lucioles:'Fiole de lucioles',ligne:'Fil et hameçon',manivelle:'Manivelle',toile:'Toile',aiguille:'Aiguille',pelote:'Pelote de laine',ble1:'Un épi de blé',ble2:'Deux épis de blé',ble:'Gerbe de blé',seaudoux:"Seau d'eau douce",miel:'Miel',cire:'Bougie de cire',chapeau:'Chapeau',cle:'Clé rouillée',clef:'Clé huilée',huile:'Huile',marteau:'Marteau',scie:'Scie',pot:'Pot de terre',bocal:'Bocal vide',resine:'Bocal de résine',roseau:'Roseau',bois:'Bois sec',poisson:'Poisson',rame:'Rame',roue:'Roue à eau',planche:'Planche',boussole:'Boussole',
  baton:'Bâton',corde:'Corde',canne:'Canne avec une corde',seau:'Seau vide',seauplein:"Seau plein d'eau",graine:'Graine',drap:'Drap',farine:'Sac de farine',pate:'Pâte à pain',pain:'Pain',plume:'Plume',perle:'Perle',etoile:'Étoile',lanterne:'Lanterne éteinte',lampe:'Lanterne allumée',oeuf:'Œuf'};

// ---- son -----------------------------------------------------------------------
let ac=null,sortie=null,amb=null,zik=null,muet=false;const SILENCE='ile-au-crayon-silence';try{muet=!!localStorage.getItem(SILENCE)}catch{} // le silence se retient d'une fois sur l'autre
// deux réglages, de 0 à 1 : la musique et les sons du jeu. À leur valeur de départ, chacun joue à la force prévue ; il reste de quoi monter
const VOLUMES='ile-au-crayon-volumes',DEPART={musique:.5,sons:.8},volumes={...DEPART},force=n=>(volumes[n]/DEPART[n])**2;try{const v=JSON.parse(localStorage.getItem(VOLUMES));for(const n in DEPART)if(v?.[n]>=0&&v[n]<=1)volumes[n]=v[n]}catch{}
function reveilSon(){if(ac||muet)return;try{ac=new AudioContext();sortie=ac.createGain();sortie.gain.value=.5*force('sons');sortie.connect(ac.destination);zik=musique(ac,ac.destination)}catch{ac=null;return}
  try{amb=ambiance(ac,sortie,{lieux:TABLEAUX,salee:(x,z)=>dansLeau(x,z)&&salee(x,z),douce:(x,z)=>dansLeau(x,z)&&!salee(x,z),cascade:LIEUX.source,moulin:LIEUX.moulin})}catch(e){console.warn(e)}}
// la bande son suit ce que l'on regarde : le lieu, le rivage, la hauteur, le soir ; elle s'efface quand une énigme joue ses notes
const PLAGE={x:LIEUX.depart[0],y:0,z:LIEUX.depart[1]};
function sonne(dt){if(!amb||muet||ac.state!=='running')return;const o=debut?PLAGE:accord?.ou||cam.vers||f,large=debut?0:cam.large;
  amb.suit(dt,{x:o.x,z:o.z,y:o.y,large,soir:U.soir.value,ailes:fait.moulin?moulinA:null,fort:jeuSuite||accord?.attend?.4:1,voile:arr?cle(arr.t,REVEIL.voile):0,
    vie:n=>{const[a,b]=TABLEAUX[n];return debut||!eveille(n)?0:(vifs[n]||0)*Math.max(large,lisse(0,4,U.vies.value[NOMS.indexOf(n)]-Math.hypot(o.x-a,o.z-b)))}});
  zik.suit(dt,{vol:force('musique'),eveil:debut?1:amb.vie(),voile:arr?cle(arr.t,REVEIL.voile):0,jeu:!!(jeuSuite||accord?.attend)})}
// l'iPhone n'accorde le son qu'une fois le doigt levé, et le coupe après un appel : chaque appui le relance s'il dort
for(const e of['pointerup','touchend','click'])addEventListener(e,()=>{if(ac&&!muet&&ac.state!=='running')ac.resume().catch(()=>{})},true);
function note(f,t=0,v=.16,l=1.3){if(!ac||muet)return;const a=ac.currentTime+t;for(const[k,q]of[[1,1],[2.01,.35],[3.98,.12]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*q,a+.012);g.gain.exponentialRampToValueAtTime(.0004,a+l/k**.5);o.connect(g).connect(sortie);if(amb)g.connect(amb.air);o.start(a);o.stop(a+l+.1)}if(v>.08)zik?.cede(t+.5*l)}
const G=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880];
const SON={pas:()=>note(110+30*Math.random(),0,.035,.09),pris:()=>[3,5,7].forEach((i,k)=>note(G[i],k*.07)),uni:()=>[2,4,5,8].forEach((i,k)=>note(G[i],k*.09)),non:()=>{note(174,0,.10,.25);note(155,.13,.10,.3)},eau:()=>[8,6,7,5,6,4].forEach((i,k)=>note(G[i]*1.5,k*.06,.06,.4)),
  vie:()=>[0,2,3,4,5,6,7,8,9].forEach((i,k)=>note(G[i],k*.2,.13,2)),fin:()=>[[5,0],[7,.4],[8,.8],[7,1.4],[9,1.8],[8,2.4],[5,3],[3,3],[0,3]].forEach(([i,t])=>note(G[i],t,.15,2.6))};

// ---- scène ---------------------------------------------------------------------
const rendu=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});rendu.shadowMap.enabled=true;rendu.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,4,1600),art=peintre(rendu,camera),W=monde(scene),P=lieux(scene,W);decors(scene,W,P);epreuves(scene,W,P);
const F=fille();scene.add(F.g);

// objets posés dans le décor : toujours peints, c'est ce qui les désigne au joueur
const O={};for(const id of['baton','corde','seau','drap','lanterne','toile','ligne','manivelle','pot','bocal','roseau','bois']){O[id]=objet(id);scene.add(O[id])}
for(const id of['ligne','manivelle','pot','bocal','roseau','bois']){O[id].position.copy(v3(...LIEUX[id],.06));O[id].scale.setScalar(1.5)}
O.baton.position.copy(v3(...LIEUX.baton,.09));O.baton.rotation.y=.5;
{const[x,z]=LIEUX.linge;O.drap.position.copy(v3(x-.62,z+.16,1.25));O.drap.rotation.y=.25;O.drap.scale.setScalar(.78);O.toile.position.copy(v3(x+.62,z-.13,.92));O.toile.rotation.set(0,.25,Math.PI/2-.72);O.toile.scale.setScalar(.95)}O.lanterne.scale.setScalar(1.5);
{const[x,z]=LIEUX.corde,p=new T.Mesh(fond([[cyl(.11,.13,1.05,10),'#a8714a',[0,.45,0]],[cyl(.13,.13,.07,10),'#fff4e2',[0,.95,0]]]),mat('#fff',{vc:1,vie:1}));p.position.copy(v3(x,z));ombre(p);scene.add(p);W.obstacles.push([x,z,.2]);O.corde.position.copy(v3(x,z,.42))}
const main={};for(const id of Object.keys(NOM)){const m=main[id]=objet(id);m.visible=false;m.renderOrder=2;if(id==='drap'){m.scale.setScalar(.55);m.position.y=-.2}else if(/toile|planche|rame|scie|lentille/.test(id)){m.scale.setScalar(.75);m.position.y=-.2}else if(id!=='canne')m.position.y=/seau|lan|lam/.test(id)?-.36:-.08;F.main.add(m)}
const TEINTE={plage:'#f2b65a',prairie:'#ff7d6b',moulins:'#e8c53a',hameau:'#e8604c',lac:'#3aa6c4',crique:'#f08f86',pierres:'#a070c8',foret:'#4fa33a',verger:'#f28fb0',jardin:'#3fb08a',cap:'#ff9a4d'};
const teintes=()=>Object.keys(fait).filter(n=>n[0]==='@').map(n=>TEINTE[n.slice(1)]).slice(-3);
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
// la pousse grandit un peu à chaque lieu réveillé
const germeA=()=>germe.scale.setScalar(1+.14*(10-reste()));
function tigeA(k){tige.visible=k>0;germe.visible=k<=.02;tigeM.geometry.setDrawRange(0,Math.floor(nT*k/6)*6);const el=(t)=>{const q=Math.min(1,Math.max(0,(k-t)/.13));return q<=0?.0001:1+1.9*(q-1)**3+.9*(q-1)**2};for(const[o,t,s]of feuilles)o.scale.setScalar(s*el(t));fleur.scale.setScalar(1.1*el(.86))}

const{chemin,praticable,barre}=trajets(W.obstacles);

// ---- état ------------------------------------------------------------------------
let sac=[],choisi=null,fait={},pris={},occupe=false,jeton=0,temps=0,repos=0,echecs=0;
const f={x:LIEUX.depart[0],z:LIEUX.depart[1],y:0,cap:.35,capV:.35,route:[],reste:0,arrive:null,monte:0,marche:0,vite:0,geste:0,joie:0,pose:()=>SON.pas()};
// sa hauteur, moyennée le long du pas : ni marche ni ressaut
const hauteur=()=>{const a=.42*Math.sin(f.cap),b=.42*Math.cos(f.cap);return(marcheY(f.x-a,f.z-b)+2*marcheY(f.x,f.z)+marcheY(f.x+a,f.z+b))/4};
f.y=marcheY(f.x,f.z);
const haut=()=>f.y>5.5;
const anims=new Set();
const tween=(d,fn)=>new Promise(ok=>{const a={t:0,d,fn,ok};fn(0);anims.add(a)});
const pause=d=>tween(d,()=>{});
const versCap=(x,z)=>{f.capV=Math.atan2(x-f.x,z-f.z)};
addEventListener('visibilitychange',()=>{if(document.hidden){if(!occupe)sauve();ac?.suspend()}else if(!muet)ac?.resume()}); // en arrière-plan, la mer se tait
const PIED=()=>new T.Vector2(P0.x-.15,P0.z+.65);
function marche(x,z){f.arrive?.(false);const l=f.route=chemin(f.x,f.z,x,z,f.vite>1.6?f.cap:null);f.reste=l.reduce((s,p,i)=>s+Math.hypot(p.x-(i?l[i-1].x:f.x),p.y-(i?l[i-1].y:f.z)),0);
  if(l[0]&&Math.cos(Math.atan2(l[0].x-f.x,l[0].y-f.z)-f.cap)<-.35)f.vite*=.3; // demi-tour : elle freine avant de repartir
  return new Promise(ok=>{f.arrive=ok;if(!l.length){f.arrive=null;ok(true)}})}
async function grimpe(monter){
  occupe=true;const A=v3(PIED().x,PIED().y),n=60,B=v3(P0.x-.3,zb-1.2);
  const c=t=>{if(t<.08)return A.clone().lerp(courbe.getPoint(.06).add(new T.Vector3(0,-.25,.34)),t/.08);if(t>.86)return courbe.getPoint(.80).add(new T.Vector3(0,-.25,.34)).lerp(B,(t-.86)/.14);return courbe.getPoint(.06+.74*(t-.08)/.78).add(new T.Vector3(0,-.25,.34))};
  f.monte=1;f.capV=Math.PI;await tween(2.6,k=>{const p=c(monter?k:1-k);f.x=p.x;f.y=p.y;f.z=p.z});f.monte=0;f.y=marcheY(f.x,f.z);occupe=false;
}
async function va(x,z){
  if(saut>=0){++jeton;await retour()}if(perche){++jeton;await descend()}if(enMer){++jeton;await accoste()}const j=++jeton,h=sol(x,z)>5.5;
  if(h!==haut()&&fait.tige){const p=h?PIED():new T.Vector2(P0.x-.3,zb-1.2);if(!await marche(p.x,p.y)||j!==jeton)return false;await grimpe(h);if(j!==jeton)return false}
  return await marche(x,z)&&j===jeton;
}

// ---- le sac -----------------------------------------------------------------------
const etale=l=>{const s=$('sac');for(const b of[...s.children])if(!l.includes(b))b.remove();l.forEach((b,i)=>{if(s.children[i]!==b)s.insertBefore(b,s.children[i]||null)})};
function montreSac(){
  if(accord){const l=VERRES.map((id,i)=>{let b=[...$('sac').children].find(e=>e.dataset.verre===id);if(!b){b=document.createElement('button');b.dataset.verre=id;b.innerHTML=ICONE[id];b.setAttribute('aria-label',NOM[id]);b.onclick=()=>{reveilSon();verre(i)}}const o=!!(accord.v>>i&1);b.classList.toggle('pris',o);b.setAttribute('aria-pressed',o);return b});etale(l);$('sac').classList.remove('plein');return}
  etale(sac.map(id=>{let b=[...$('sac').children].find(e=>e.dataset.id===id);if(!b){b=document.createElement('button');b.dataset.id=id;b.innerHTML=ICONE[id];b.setAttribute('aria-label',NOM[id]);brancher(b,id)}b.classList.toggle('pris',choisi===id);b.setAttribute('aria-pressed',choisi===id);return b}));$('sac').classList.toggle('plein',sac.length>4)}
const gagne=(...ids)=>{sac.push(...ids);montreSac()},perd=(...ids)=>{sac=sac.filter(i=>!ids.includes(i));if(ids.includes(choisi))choisi=null;montreSac()};
const secoue=id=>{const b=[...$('sac').children].find(e=>e.dataset.id===id);if(b){b.classList.remove('non');void b.offsetWidth;b.classList.add('non')}SON.non()};
// ce qui s'assemble dans le sac
const RECETTES={canne:['baton','ligne'],pate:['farine','seaudoux'],clef:['cle','huile'],lampe:['etoile','lanterne'],volant:['cerfvolant','pelote']};
function combine(a,b){
  const l=[a,b].sort().join(),c=Object.keys(RECETTES).find(k=>[...RECETTES[k]].sort().join()===l);
  if(c){perd(...[a,b].filter(x=>/^seau/.test(x)||!sert(x,null,c)));if(l.includes('seaudoux'))gagne('seau');gagne(c);SON.uni();repos=0;sauve();return}
  choisi=null;montreSac();secoue(a);secoue(b);if(l==='farine,seauplein')refuse('salee','seaudoux')}
function toucheObjet(id){repos=0;if(occupe)return;if(!choisi)choisi=id;else if(choisi===id)choisi=null;else{combine(choisi,id);return}note(G[4],0,.07,.3);montreSac()}
function brancher(b,id){
  let d=null,g=null;
  b.onpointerdown=e=>{reveilSon();d=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(!d)return;if(!g&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>9){g=document.createElement('div');g.id='fantome';g.innerHTML=ICONE[id];document.body.append(g);b.classList.add('tire')}if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}};
  b.onpointerup=e=>{if(!d)return;d=null;if(!g){toucheObjet(id);return}g.remove();g=null;b.classList.remove('tire');if(occupe)return;
    const o=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.id&&x!==b);if(o){combine(id,o.dataset.id);return}
    const l=[24,0].map(d=>vise(e.clientX,e.clientY-d,id)),h=l.find(q=>attend(q,id))||l[0]||l[1]||(SEAUX.includes(id)&&eauA(terre(e.clientX,e.clientY),id));if(h){choisi=id;montreSac();agir(h)}};
  b.onpointercancel=()=>{d=null;g?.remove();g=null;b.classList.remove('tire')};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toucheObjet(id)}}}

// ---- bulle de pensée ------------------------------------------------------------------
// petits : la bulle montre l'objet cherché ; grands : elle hausse les épaules, un « ? » au-dessus de la tête, et ne mime ce qu'il faut que si l'on insiste
let mode='petits';
const MIME={lentille:'longuevue','@optique':'vitrail','@barque':'proue',pomme:'cueille','@herisson':'dort',cerfvolant:'vole',volant:'vole',prisme:'arc',meche:'meche','@rochers':'balance','@vase':'germe',soleil:'soleil',salee:'beurk',goutte:'eau',seaudoux:'eau',seauplein:'eau',musique:'cherche','@terriers':'cherche','@conques':'cherche','@creux':'chouette','@grotte':'etoiles',constellation:'etoiles','@lucioles':'mouches',lucioles:'mouches',miroir:'coquette',cristal:'admire',perle:'admire',ligne:'peche',canne:'peche',corde:'corde',manivelle:'tourne',tourne:'tourne',toile:'vent',vent:'vent',drap:'secoue',aiguille:'aiguille',pelote:'jongle',
  ble:'fauche',pate:'petrit',farine:'petrit',pain:'mange',miel:'abeilles',cire:'bougie',chapeau:'salue',cle:'porte',clef:'porte',huile:'rouille',marteau:'tape',scie:'scie',pot:'cache',bocal:'recueille',resine:'colle',roseau:'piquet',bois:'fend',poisson:'poisson',rame:'rame',roue:'roue',planche:'planche',boussole:'boussole',lanterne:'noir',lampe:'noir',heure:'heure',cloche:'cloche',etoile:'etoile',plume:'chatouille',oeuf:'poule',graine:'germe',fleur:'sent',carte:'carte',seau:'lourd',baton:'attrape',pousse:'haut'};
// le petit bruit de chaque mimique : [moment, note, force, durée]
const suiteB=(n,t,d,f,v,l)=>Array.from({length:n},(_,i)=>[t+i*d,f.length?f[i%f.length]:f,v,l]);
const BRUIT={dort:[[.25,131,.06,.8],[1.05,196,.03,.6],[1.75,131,.06,.8],[2.55,196,.03,.6]],balance:suiteB(4,.05,.85,[262,330,294,392],.05,.4),cueille:[...suiteB(3,.12,.48,[440,494,554],.05,.12),[1.75,1175,.03,.05],[2.2,1047,.03,.05]],longuevue:[...suiteB(3,.2,.12,[1319,1175,1319],.035,.08),...suiteB(3,1.7,.12,[1175,1319,1568],.035,.08)],vitrail:[...suiteB(6,.02,.435,[523,659,784,659,523,440],.05,.10),[1047,2.75,.12,.5]],proue:suiteB(4,.15,.8,[196,262,220,294],.06,.7),soleil:suiteB(7,.5,.16,[392,494,587,659,784,988,1175],.05,.7),vole:suiteB(6,.1,.45,[523,587,659,784,659,880],.04,.35),arc:suiteB(6,.2,.4,[523,587,659,698,784,880],.05,.7),meche:suiteB(7,.1,.4,[659,698],.025,.12),doute:[[.15,247,.06,.16],[.36,311,.06,.32]],tape:[...suiteB(3,.47,.645,196,.12,.12),[2.06,784,.07,.12],[2.2,622,.07,.3]],porte:suiteB(3,.09,.37,[131,131,147],.14,.10),heure:suiteB(8,.02,.417,[988,740],.05,.06),cloche:suiteB(3,.42,1.15,392,.14,1.6),poule:[...suiteB(3,.15,.16,[466,466,587],.06,.09),...suiteB(3,.95,.16,[466,466,587],.06,.09),[1.75,523,.06,.1],[1.9,698,.07,.4]],
  chouette:[[.35,330,.08,.25],[.68,294,.08,.6],[1.75,330,.08,.25],[2.08,294,.08,.6]],danse:suiteB(10,.1,.3,[523,659,784,659,880,784],.05,.3),roue:[...suiteB(6,.25,.16,[392,440,523,587,659,784],.05,.25),...suiteB(6,1.85,.16,[784,659,587,523,440,392],.05,.25)],planche:[[.9,73,.2,.3],[1.04,65,.12,.25]],mouches:suiteB(4,.36,.8,[1175,988,1047,1319],.07,.10),
  rouille:suiteB(13,0,.238,[208,233,196,220],.05,.08),etoiles:suiteB(5,.28,.6,[784,1047,880,1175,988],.07,.8),etoiles3:suiteB(3,.47,1,[784,1175,988],.07,.9),jongle:suiteB(5,.05,.7,[440,523],.06,.15),colle:[[2.02,740,.09,.10],[2.1,988,.05,.2]],aiguille:[[2.26,784,.08,.12],[2.4,622,.07,.3]],fend:suiteB(3,.74,1.12,[110,104,117],.16,.14),scie:suiteB(8,.05,.419,[277,247],.05,.16),abeilles:suiteB(26,0,.085,[233,247,220],.035,.09),
  corde:suiteB(5,.1,.667,[147,165],.05,.14),etoile:suiteB(3,.1,1.013,[659,784,880],.07,.3),peche:[[.66,880,.04,.2],[2.12,392,.08,.15],[2.24,587,.08,.3]],vent:suiteB(4,.2,.92,[349,294],.04,.5),germe:suiteB(6,.7,.22,[262,330,392,494,587,784],.05,.4),salue:[[.95,392,.05,.2],[1.2,523,.06,.4]]};
const mime=(n,retard=0)=>{F.mime(n,retard);for(const[t,g,v,l]of BRUIT[n]||[])note(g,Math.max(0,retard)+t,v,l)};
let bulleT=0;function bulle(genre,html,d){$('bulle').className=genre;$('bulle').innerHTML=html;$('bulle').style.opacity=1;bulleT=d}
let doutes={}; // grands : ce qu'on lui a déjà demandé
function pense(...i){aide(i,0)}
function aide(i,retard){f.capV=.12;const g=mode==='grands'&&!tuto(),c=cible||i[0],n=doutes[c]=(doutes[c]||0)+1,k=g&&i[0]!=='salee'?n-2:n-1; // s'il manque plusieurs choses, elle les mime tour à tour
  const m=k<0?'doute':MIME[i[k%i.length]]||'doute';mime(m==='etoiles'&&trio()?'etoiles3':m,retard);if(!g)montre(...i);else if(k<0)bulle('quoi seul',ICONE.question,2.8+retard)}
// toucher une cible dessine l'énigme (petits, et tout le monde pendant la première leçon) : la chose, et ce qui doit lui arriver
let cible=null;const CIBLE=id=>{const k=id&&id.replace(/\d+$/,'');return DESSIN[id]||DESSIN[{cordon:'horloge',vent:'moulin',pad:'nenuphars',vase:'vase'}[k]||k]},DESSIN={};
const GOUTTES='<svg class="pluie" viewBox="0 0 60 60" fill="#5cc3dc" stroke="#4a4250" stroke-width="1.6">'+[[12,0],[26,.35],[40,.15],[52,.5],[19,.6],[33,.8],[46,.75]].map(([x,t])=>`<path style="animation-delay:-${t}s" d="M${x} 4q5 8 2.5 11q-2.5 2.5-5 0q-2.5-3 2.5-11z"/>`).join('')+'</svg>';
function montre(...i){const d=CIBLE(cible),l=i.filter(k=>k!=='goutte'&&k!=='plus'&&k!=='@'+cible);
  $('bulle').className=d?'scene':'';$('bulle').innerHTML=d?`<div class="cible${l.length||i.includes('goutte')?'':' seule'}">${d}</div>`+(i.includes('goutte')?GOUTTES:'')+`<div class="apports">${l.map((k,n)=>`<span style="animation-delay:${-n*.25}s">${ICONE[k]}</span>`).join('')}</div>`:i.map(k=>ICONE[k]).join('');$('bulle').style.opacity=1;bulleT=cible?4.2:2.8}
const TUTO=['baton','seau','vagues','etoileMer'];const tuto=()=>!fait.etoileMer; // la première leçon : indices pour petits et grands
function refuse(...i){F.non();SON.non();echecs++;if(i.length)aide(i,.8)}

// ---- ce que l'on peut toucher -----------------------------------------------------------
async function geste(milieu,d=.75){f.geste=0;let ok=false;await tween(d,k=>{f.geste=Math.sin(k*Math.PI);if(k>.5&&!ok){ok=true;milieu?.()}});f.geste=0}
const prendre=id=>async()=>{await geste(()=>{O[id].visible=false;pris[id]=1;gagne(id);SON.pris()})};
// ---- les énigmes ----------------------------------------------------------------------------
// Un lieu se réveille quand toutes ses énigmes sont résolues : la couleur s'y répand, le vent se lève, ses habitants arrivent.
const DU={plage:['seau','etoileMer','terriers','barque'],hameau:['puits','four','horloge','chat','atelier'],prairie:['ble','fleur','ruche','epouvantail'],moulins:['moulin','engrenages','presse','vent'],lac:['canard','lanterne','poisson','nenuphars','ecluse'],
  crique:['bernard','coquille','conques','grotte','ilot'],pierres:['cadran','echo','cercle','etoiles'],foret:['creux','resine','champis','lucioles'],verger:['nid','roue','pommier','herisson'],jardin:['vase','rochers','prisme','miroirs'],cap:['pousse','optique','phare','couleurs']};
const LIEU=Object.fromEntries(Object.entries(DU).flatMap(([n,l])=>l.map(i=>[i,n])));
const eveille=n=>!!fait['@'+n],LIEUX_AVANT=NOMS.filter(n=>n!=='cap'),reste=()=>LIEUX_AVANT.filter(n=>!eveille(n)).length;
const vifs={}; // 0 endormi, 1 réveillé
// ce que chaque énigme demande d'apporter ; un objet reste dans le sac tant qu'une autre énigme en a besoin
const BESOINS={puits:['corde','manivelle'],four:['bois','pate'],atelier:['clef'],chat:['poisson'],fleur:['seaudoux'],epouvantail:['chapeau','drap'],moulin:['toile','aiguille','pelote'],engrenages:['ble'],presse:['graine'],canard:['pain'],lanterne:['canne'],poisson:['canne'],ecluse:['manivelle','rame'],
  bernard:['pot'],coquille:['plume'],ilot:['rame'],grotte:['lampe'],terriers:['boussole'],barque:['planche','resine','marteau'],cadran:['roseau'],cercle:['perle'],creux:['lampe'],resine:['miel','bocal'],nid:['oeuf'],pommier:['seaudoux','lucioles'],herisson:['pomme'],roue:['roue','scie'],vase:['graine','seaudoux'],prisme:['volant'],miroirs:['miroir'],optique:['lentille','cristal'],phare:['huile','cire','meche'],couleurs:['prisme'],pousse:['seaudoux'],seau:['baton'],etoileMer:['seauplein']};
const donnes=id=>(BESOINS[id]||[]).filter(o=>fait[id+':'+o]),manque=id=>(BESOINS[id]||[]).filter(o=>!fait[id+':'+o]);
// un objet sert encore si une énigme le demande, seul ou assemblé à un autre. sans : l'assemblage qu'on vient de faire
const sert=(o,sauf,sans)=>Object.keys(BESOINS).some(k=>k!==sauf&&!fait[k]&&manque(k).some(i=>i===o||(i!==sans&&RECETTES[i]?.includes(o)&&!sac.includes(i))));
async function fini(id,recul){
  fait[id]=1;const n=LIEU[id];if(DU[n].some(i=>!fait[i])){
    SON.uni();f.capV=.3;const rivage=id==='etoileMer';if(rivage)SON.vie();await Promise.all([tween(1.2,k=>f.joie=k<1?Math.min(1,k*6):0),rivage?tween(3,k=>{eveil('plage',16*k);vifs.plage=.4*k}):0]);return}
  fait['@'+n]=1;F.peins(teintes());f.capV=.3;SON.vie();const v0=vifs[n]||0;
  tween(2.4,k=>f.joie=k<1?Math.min(1,k*6):0);const r=recul||.13;
  await Promise.all([tween(6,k=>{eveil(n,(v0?16:0)+62*k**1.7);vifs[n]=Math.max(v0,lisse(.15,.9,k))}),tween(6.4,k=>cam.large=r*lisse(0,.3,k)*(1-lisse(.76,1,k)))]);eveil(n,99);germeA()}
// tendre un objet : on le voit dans la main, puis il change de place
async function donne(id,pour,milieu,d=1.1){enMain(id);await geste(()=>{enMain(null);if(/^seau./.test(id)){perd(id);SON.eau();gagne('seau')}else{if(!sert(id,pour)||(BESOINS[pour]||[]).length&&!sert(id,pour))perd(id);SON.uni()}milieu?.()},d)}
const recoit=async(...l)=>{for(const id of l){await geste(()=>{enMain(id);SON.pris()},.8);await pause(.25);enMain(null);gagne(id)}};
// ramener vers soi un objet qui flotte
async function peche(o,avec){enMain(avec);await tween(.5,k=>f.geste=k);const a=o.position.clone(),b=v3(f.x,f.z,.25);SON.eau();
  await tween(1.3,k=>{o.position.lerpVectors(a,b,lisse(0,1,k));o.position.y+=.5*Math.sin(k*Math.PI);f.geste=1-k});enMain(null);o.visible=false;f.geste=0}
// la toile du moulin, et la laine rouge qui la recoud
const coud=l=>{W.toile.visible=l.includes('toile');W.couture.visible=l.includes('pelote')&&l.includes('aiguille')};
const devant=(n,d=1.3,x=0)=>[LIEUX[n][0]+x,LIEUX[n][1]+d];
const signeDe=o=>o==='seaudoux'?'goutte':o==='seauplein'?'goutte':o;
// apporter un ou plusieurs objets, dans n'importe quel ordre. op.pret : ce qui doit être vrai avant ; op.montre : l'état visible
const apporte=(id,h,ou,suite,op={})=>({id,ou,p:op.p||(()=>v3(...LIEUX[op.la||id],h)),si:()=>!fait[id]&&(op.si?op.si():true)&&(manque(id).length>0||!op.puis),
  veut:()=>op.pret&&!op.pret()?null:manque(id).find(possible)||manque(id)[0],voeu:()=>op.pret&&!op.pret()?op.sinon:manque(id).slice(0,3).map(signeDe),
  async agir(o){if(op.pret&&!op.pret())return pense(...op.sinon);
    if(!o||!manque(id).includes(o)){const v=o==='seauplein'&&manque(id).includes('seaudoux')?['salee','seaudoux']:this.voeu();if(o)refuse(...v);else pense(...v);return}
    await donne(o,id,null,/^seau/.test(o)?1.4:1.1);fait[id+':'+o]=1;await op.montre?.(donnes(id),o);if(!manque(id).length)await suite();else{await pause(.3);pense(...this.voeu())}}});
const ramasse=(id,ou=devant(id,.8),si=()=>true)=>({id,ou,p:()=>O[id].position,si:()=>!pris[id]&&si(),agir:prendre(id)});
// l'eau : la mer donne de l'eau salée ; le lac, les rivières, la cascade et le puits de l'eau douce
const SEAUX=['seau','seauplein','seaudoux'],leSeau=()=>SEAUX.find(i=>sac.includes(i));
const eauLa=(id,p,ou,sale,si=()=>true)=>({id,ou,eau:1,sale,p,si,async agir(o){
  const s=leSeau(),but=sale?'seauplein':'seaudoux';if(!s)return pense('seau');if(o&&o!==s)return refuse(s);if(s===but)return pense(but);
  enMain('seau');await geste(()=>{enMain(but);SON.eau();perd(s);gagne(but)},1.2);enMain(null);note(G[7],.1)}});
// toucher l'eau n'importe où : elle va au bord et remplit son seau vide. Un seau d'eau douce n'est jamais gâché, sauf si c'est lui qu'on a choisi.
function eauA(t,o=choisi){if(!t||saut>=0||(o&&!SEAUX.includes(o))||!dansLeau(...t))return null;const s=leSeau(),sale=salee(...t);
  return s&&(o||s==='seau'||(s==='seauplein'&&!sale))?eauLa('eau',()=>new T.Vector3(t[0],0,t[1]),t,sale):null}
// l'eau la plus proche d'elle, pour les indices
const bordMer=()=>{const x=Math.max(-12,Math.min(16,f.x));return[x,rive(x)]};
const BERGES=[];for(let x=-86;x<86;x+=2.5)for(let z=-60;z<76;z+=2.5)if(dansLeau(x,z)&&!salee(x,z)&&[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([a,b])=>praticable(x+a,z+b)))BERGES.push([x,z]);
const berge=()=>BERGES.reduce((m,b)=>{const d=Math.hypot(b[0]-f.x,b[1]-f.z);return d<m[0]?[d,b]:m},[1e9,BERGES[0]])[1];

// Écouter puis rejouer : cinq choses se répondent, la suite s'allonge à chaque tour. Trois notes, puis quatre, puis cinq ; chez les petits, deux, puis trois
const alea1=(g,i)=>{const x=Math.sin(g*127.1+i*311.7)*43758.5;return x-Math.floor(x)},brasse=(l,g)=>{for(let i=l.length-1;i;i--){const j=Math.floor(alea1(g,i)*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}; // brasse : mélange, toujours de la même façon pour une partie
let jeuSuite=null,moulinA=0;
const suiteDe=id=>{const g=(fait.tirage||1)+id.length*7,p=mode==='petits',l=[];if(p&&id==='champis')return brasse([0,2,4],g); // la chouette des petits : un petit rond, un moyen, un grand
  for(let i=0;l.length<5;i++){const v=Math.floor(alea1(g,i)*5);if(v!==l[l.length-1])l.push(v)}return p?l.slice(0,3):l};
const debute=(id,gain,x,z)=>{const suite=suiteDe(id);jeuSuite={id,suite,tour:(suite.length+1)/2,fait:0,gain,x,z};return montreSuite(jeuSuite)};
const INSTRUMENT={terriers:P.terriers,ruche:P.ronde,echo:P.echos,conques:P.conques,champis:P.chant.note}; // la chouette chante ; les champignons, on saute dessus
const joueUn=(id,i,d=.5)=>{note(G[[0,2,4,5,7][id==='champis'?4-i:i]]*(id==='champis'?1:1.5),0,.16,.9);const q=INSTRUMENT[id][i];return tween(d,k=>{q.joue(k<1?k:0);if(q.p)P.tache(q.p,i,k)})};
async function montreSuite(j){occupe=true;await pause(.5);for(const i of j.suite.slice(0,j.tour)){j.cible=i;await joueUn(j.id,i,.62);await pause(.12)}j.cible=null;j.fait=0;occupe=false}
const ecoute=(id,ou,h,pret,sinon,gain)=>({id,ou,si:()=>!fait[id]&&jeuSuite?.id!==id,p:()=>v3(LIEUX[id][0],LIEUX[id][1]-(id==='ruche'?1.2:0),h),pret,veut:()=>pret()?undefined:null,voeu:()=>pret()?['musique']:sinon(),icone:'musique',
  async agir(){if(!pret())return pense(...sinon());f.capV=/echo|champis/.test(id)?Math.PI:0;await debute(id,gain,...LIEUX[id])}});
// rang : la note que donne chaque chose ; joue, rate : ce qui se passe quand elle la touche, et quand elle se trompe
const notes=(id,liste,{rang=i=>i,joue=i=>joueUn(id,i,.36),rate}={})=>liste.map((q,i)=>({id:id+i,direct:1,p:()=>q.p,si:()=>jeuSuite?.id===id&&rang(i)>=0,veut:()=>jeuSuite.suite[jeuSuite.fait]===rang(i)?undefined:null,icone:'musique',async agir(){
  const j=jeuSuite;occupe=true;await joue(i);if(jeuSuite!==j){occupe=false;return}
  if(rang(i)!==j.suite[j.fait]){F.non();SON.non();await rate?.();await pause(.7);await montreSuite(j);return}
  if(++j.fait<j.tour){occupe=false;return}
  if(j.tour<j.suite.length){j.tour++;SON.uni();await montreSuite(j);return}
  jeuSuite=null;await j.gain();occupe=false;sauve()}}));

// Mécanismes couplés : toucher une pièce en entraîne d'autres ; tout doit revenir à zéro. liens[i] : [pièce, de combien]
const mecanisme=(id,pieces,mod,liens,depart,tourne,pret,sinon,ou,gain)=>{
  const val=()=>fait[id+'#']??=[...depart],pose=()=>val().forEach((v,i)=>tourne(i,v));P['pose_'+id]=pose;
  // pour l'œil des petits : combien de fois toucher chaque pièce, au plus court
  let vu='',cle_=[];const cle=()=>{const v=val(),n=v.length;if(vu===v.join())return cle_;vu=v.join();let m=1e9;for(let q=0;q<mod**n;q++){const c=v.map((_,i)=>Math.floor(q/mod**i)%mod),t=c.reduce((a,b)=>a+b);if(t<m){const b=[...v];c.forEach((k,i)=>liens[i].forEach(([j,d])=>b[j]+=k*d));if(b.every(x=>x%mod===0)){m=t;cle_=c}}}return cle_};
  return pieces.map((q,i)=>({id:id+i,rang:i,mec:id,ou:typeof ou==='function'?ou(i):ou,p:()=>q.p,si:()=>!fait[id],pret,veut:()=>pret()&&cle()[i]?undefined:null,voeu:()=>pret()?['tourne']:sinon(),icone:'tourne',async agir(){
    if(!pret())return pense(...sinon());const a=val().slice(),b=a.slice();for(const[j,d]of liens[i])b[j]+=d;note(196,0,.09,.2);note(147,.1,.09,.2);f.geste=0;
    await tween(.55,k=>{f.geste=Math.sin(k*Math.PI);b.forEach((v,j)=>tourne(j,a[j]+(v-a[j])*lisse(0,1,k)))});f.geste=0;fait[id+'#']=b.map(v=>((v%mod)+mod)%mod);pose();
    if(fait[id+'#'].every(v=>!v)){await gain()}}}))};

// Les nénuphars qui portent : l'encoche de chaque feuille solide pointe vers la suivante
let saut=-1;const voie=()=>{const g=(fait.tirage||1)+40,l=[Math.floor(alea1(g,0)*3)];for(let i=1;i<5;i++){const o=[0,1,2].filter(c=>Math.abs(c-l[i-1])<=1&&(i<2||c!==l[i-1]||l[i-1]!==l[i-2]));l.push(o[Math.floor(alea1(g,i)*o.length)])}return l};
const bondit=async(q,d=.5)=>{const a=new T.Vector3(f.x,f.y,f.z);versCap(q.x,q.z);await tween(d,k=>{f.x=a.x+(q.x-a.x)*k;f.z=a.z+(q.z-a.z)*k;f.y=a.y+(q.y-a.y)*k+1.1*Math.sin(k*Math.PI)})};
async function retour(){const[x,z]=LIEUX.nenuphars;occupe=true;while(saut>0){saut--;const q=P.pads[saut*3+voie()[saut]];await bondit({x:q.p.x,y:.1,z:q.p.z},.32)}await bondit(v3(x,z+.9),.45);saut=-1;f.y=marcheY(f.x,f.z);occupe=false}
const pads=P.pads.map((q,n)=>({id:'pad'+n,direct:()=>saut>=0,ou:devant('nenuphars',.75),p:()=>q.p,si:()=>!fait.nenuphars&&q.r===saut+1&&(saut>=0||Math.hypot(f.x-LIEUX.nenuphars[0],f.z-LIEUX.nenuphars[1])<5),veut:()=>voie()[q.r]===q.c?undefined:null,icone:'saute',async agir(){
  occupe=true;await bondit({x:q.p.x,y:.1,z:q.p.z});
  if(voie()[q.r]===q.c){saut=q.r;note(G[q.r+2]*1.5,0,.1,.5);if(q.r===4){await bondit(P.ilot);P.rame.visible=false;await recoit('rame');saut=4;await bondit({x:q.p.x,y:.1,z:q.p.z});await retour();await fini('nenuphars')}occupe=false;sauve();return}
  SON.eau();SON.non();await tween(.9,k=>{q.g.position.y=.07-.9*Math.sin(k*Math.PI);f.y=.1-1.3*Math.sin(Math.min(1,k*1.4)*Math.PI/2)});const p=v3(LIEUX.nenuphars[0],LIEUX.nenuphars[1]+.9);f.y=-.8;await bondit(p,.6);saut=-1;f.y=marcheY(f.x,f.z);F.non();occupe=false}}));

// Sauter de champignon en champignon : le gros est grave, le petit est aigu, comme les ronds que chante la chouette
let perche=false;const auPied=()=>v3(LIEUX.champis[0]+.2,LIEUX.champis[1]+3.1);
async function descend(){occupe=true;await bondit(auPied(),.45);f.y=marcheY(f.x,f.z);perche=false;occupe=false}
async function rebondit(i){const q=P.champis[i],y=sol(q.x,q.z)+q.haut-.10;await bondit({x:q.x,y,z:q.z},.42);perche=true;note(G[[0,2,4,5,7][4-q.r]],0,.18,.8);await tween(.45,k=>{q.joue(k<1?k:0);f.y=y+.38*Math.sin(k*Math.PI)});f.capV=.2}

// Quelque chose se passe loin d'elle : la feuille redevient blanche, l'autre endroit s'y peint, puis on revient
async function page(change){const M=Math.min(L,H)/2/K+45,blanc=k=>art.regard(k>0?{ouvre:1,voile:0,sans:0,marge:-M*k}:null);await tween(.6,k=>blanc(lisse(0,1,k)));change();cadre(0,true);await tween(.8,k=>blanc(1-lisse(0,1,k)))}
async function ailleurs(x,z,pendant,avant=.5,apres=.9){await page(()=>cam.vers={x,z,y:marcheY(x,z)});await pause(avant);await pendant();await pause(apres);await page(()=>cam.vers=null)}
// Regarder de plus près, sans bouger
async function contemple(x,z,y,d,pendant){cam.vers={x,z,y};cam.loupe=.86;await pause(.9);await pendant?.();await pause(d);cam.vers=null;cam.loupe=0;await pause(.5)}
const pres=(n,d)=>Math.hypot(f.x-LIEUX[n][0],f.z-LIEUX[n][1])<d;

// L'air des crabes, appris sur la plage, se rejoue de mémoire sur les conques. Petits : une fausse note s'entend tout de suite ; grands : seulement au bout
let air=[];
// elle s'arrête un peu de côté, pour n'en cacher aucune
const conques=P.conques.map((q,i)=>({id:'conques'+i,direct:()=>pres('conques',4.5),ou:devant('conques',1.95,.8),p:()=>q.p,si:()=>!fait.conques,veut:()=>fait.terriers&&suiteDe('terriers')[air.length]===i?undefined:null,voeu:()=>[fait.terriers?'musique':'@terriers'],icone:'musique',async agir(){
  const s=suiteDe('terriers');occupe=true;versCap(q.p.x,q.p.z);cible='conques';await joueUn('conques',i,.45);
  if(!fait.terriers)pense('@terriers');
  else{air.push(i);const faux=air.some((v,k)=>v!==s[k]);
    if(faux&&(mode==='petits'||air.length>=s.length)){air=[];await pause(.2);refuse()}
    else if(air.length>=s.length){air=[];SON.uni();await tween(1.6,k=>P.conques.forEach((c,j)=>c.joue(k<1?Math.max(0,Math.min(1,k*1.8-j*.18)):0)));
      await ailleurs(LIEUX.grotte[0],LIEUX.grotte[1]+2.4,()=>{note(98,0,.3,1.6);note(73,.4,.3,1.6);return tween(1.9,k=>P.grotte(lisse(0,1,k)))});await fini('conques');sauve()}}
  cible=null;occupe=false}}));

// La grotte garde un ciel : cinq étoiles, chacune à sa hauteur. Les pierres levées attendent le même dessin
// Chez les petits, trois étoiles : une en haut, une au milieu, une en bas. Une fois résolu, le dessin reste celui qu'on a trouvé, même si l'on change de difficulté
const trio=()=>fait.etoiles?!!fait['etoiles#3']:mode==='petits',CRANS=()=>trio()?'etoiles#3':'etoiles#';
const ciel=()=>{if(trio())return brasse([0,1,2],(fait.tirage||1)+300);for(let g=(fait.tirage||1)+300;;g+=17){const l=[];for(let i=0;l.length<5;i++){const v=Math.floor(alea1(g,i)*4);if(v!==l[l.length-1])l.push(v)}if(new Set(l).size>2)return l}};
// le dessin de sa constellation, pour la bulle des petits
Object.defineProperty(ICONE,'constellation',{get(){const l=ciel(),trois=l.length===3,p=l.map((v,i)=>trois?[14+16*i,45-15*v]:[9+i*10.5,45-v*10.5]);return S(`<rect x="3" y="5" width="54" height="50" rx="10" fill="#34468f"/><path d="M${p.map(q=>q.join(' ')).join('L')}" stroke="#cfe0ff"/>`+p.map(([x,y])=>`<path transform="translate(${x} ${y}) scale(${trois?1.35:1})" d="M0-6.5l1.9 4.2 4.5.5-3.4 3 1 4.5-4-2.4-4 2.4 1-4.5-3.4-3 4.5-.5z" fill="#ffd34d" stroke-width="1.2"/>`).join(''))}});
const cran=()=>fait[CRANS()]||ciel().map(()=>0),voute=d=>contemple(LIEUX.grotte[0],LIEUX.grotte[1]+1.6,marcheY(...LIEUX.grotte)-.2,d);
const etoiles=P.etoiles.map((q,i)=>({id:'etoiles'+i,mec:'etoiles',direct:()=>pres('etoiles',5),ou:()=>devant('etoiles',2.2,trio()?1.18:.82),p:()=>q.p,si:()=>!fait.etoiles&&i<ciel().length,veut:()=>fait.grotte&&cran()[i]!==ciel()[i]?undefined:null,voeu:()=>[fait.grotte?'constellation':'@grotte'],icone:'constellation',async agir(){
  occupe=true;versCap(q.p.x,q.p.z);cible='etoiles';const l=[...cran()],a=l[i],b=(a+1)%(trio()?3:4);note(G[1+2*b],0,.12,.6);f.geste=0;await tween(.32,k=>{f.geste=Math.sin(k*Math.PI);q.pose(a+(b-a)*lisse(0,1,k));P.constelle()});f.geste=0;l[i]=b;fait[CRANS()]=l;
  if(fait.grotte&&l.every((v,k)=>v===ciel()[k])){if(!trio())delete fait['etoiles#3'];SON.vie();await tween(2.4,k=>P.constelle(k<1?k:0));await recoit('cristal');await fini('etoiles')}
  else if(!fait.grotte)pense('@grotte');
  cible=null;occupe=false;sauve()}}));

// Les lucioles se cachent dans les fleurs, les fleurs se croisent : où sont-elles ? [fleurs, lucioles, échanges, durée d'un échange]
const MANCHES={petits:[[5,1,3,.95],[6,1,4,.85],[7,2,4,.80]],grands:[[5,1,5,.56],[6,2,6,.48],[7,3,7,.43]]};let ronde=null;
const placeF=(i,n)=>{const[x,z]=LIEUX.lucioles;return[x+(i-(n-1)/2)*1.12,z+(i%2?.62:-.55)]},poseF=(q,x,z)=>{q.g.position.set(x,sol(x,z)-.05,z);q.p.set(x,q.g.position.y+1.62,z)};
function reposeF(n=7){P.bouquet.forEach((q,i)=>{q.g.scale.setScalar(i<n&&fait.champis?1:.01);q.co.visible=false;q.ouvre(0);poseF(q,...placeF(i,Math.max(n,i+1)))});for(const o of P.lucioles)o.visible=false}
async function manche(j){const[n,l,e,d]=MANCHES[mode][j.tour];occupe=true;j.choix=false;reposeF(n);const F=P.bouquet.slice(0,n),place=F.map((_,i)=>i),tas=F.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,l);j.ou=new Set(tas);j.vu=new Set();
  // elles arrivent, chacune se pose dans une fleur ouverte
  await tween(1.3,k=>{F.forEach(q=>q.ouvre(Math.min(1,k*2.2)));tas.forEach((t,m)=>{const o=P.lucioles[m],q=F[t].p,u=lisse(.15,1,k);o.visible=true;o.scale.setScalar(1.6);o.position.set(q.x+(1-u)*(3*Math.sin(m*2+4*u)),q.y+(1-u)*2.4+.1,q.z+(1-u)*2*Math.cos(m+5*u))})});
  tas.forEach((t,m)=>{F[t].co.visible=true;P.lucioles[m].visible=false;note(G[6+m],m*.1,.10,.6)});await pause(mode==='petits'?1.1:.7);await tween(.4,k=>F.forEach(q=>q.ouvre(1-k)));F.forEach(q=>q.co.visible=false);await pause(.25);
  for(let c=0,av=-1;c<e;c++){let a,b;do{a=Math.floor(Math.random()*n);b=Math.max(0,Math.min(n-1,a+(Math.random()<.5?-1:1)*(1+Math.floor(Math.random()*2.4))))}while(a===b||a*9+b===av||b*9+a===av||(c%2===0&&!j.ou.has(place[a])&&!j.ou.has(place[b])));av=a*9+b; // une fois sur deux au moins, une luciole voyage
    const A=placeF(a,n),B=placeF(b,n),p=F[place[a]],q=F[place[b]];note(330,0,.05,.12);await tween(d,k=>{const u=lisse(0,1,k),c=Math.cos(u*Math.PI),s=Math.sin(u*Math.PI),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,dx=(A[0]-B[0])/2,dz=(A[1]-B[1])/2;poseF(p,x+dx*c,z+dz*c+1.05*s);poseF(q,x-dx*c,z-dz*c-1.05*s)});[place[a],place[b]]=[place[b],place[a]]}
  j.choix=true;occupe=false}
const lucioles=[{id:'lucioles',ou:devant('lucioles',3.4),p:()=>v3(...LIEUX.lucioles,.9),si:()=>!fait.lucioles&&!ronde,veut:()=>fait.champis?undefined:null,voeu:()=>[fait.champis?'@lucioles':'@creux'],icone:'@lucioles',async agir(){if(!fait.champis)return pense('@creux');f.capV=Math.PI;ronde={tour:0};await manche(ronde)}},
 ...P.bouquet.map((q,i)=>({id:'lucioles'+i,direct:1,p:()=>q.p,si:()=>!!ronde?.choix&&i<MANCHES[mode][ronde.tour][0]&&!ronde.vu.has(i),veut:()=>ronde.ou.has(i)?undefined:null,icone:'@lucioles',async agir(){
  const j=ronde;occupe=true;versCap(q.p.x,q.p.z);const la=j.ou.has(i);q.co.visible=la;await tween(.35,k=>q.ouvre(k));
  if(!la){F.non();SON.non();await pause(.3);j.ou.forEach(t=>P.bouquet[t].co.visible=true);await tween(.4,k=>j.ou.forEach(t=>P.bouquet[t].ouvre(j.vu.has(t)?1:k)));await pause(1);await tween(.4,k=>P.bouquet.forEach((b,t)=>{if(t===i||j.ou.has(t))b.ouvre(1-k)}));await manche(j);return}
  j.vu.add(i);note(G[6+j.vu.size],0,.16,.8);if(j.vu.size<j.ou.size){occupe=false;return}
  if(++j.tour<3){SON.uni();await pause(.7);await tween(.4,k=>j.ou.forEach(t=>P.bouquet[t].ouvre(1-k)));await manche(j);return}
  // toutes trouvées : elles tournent autour d'elle, puis entrent dans la fiole
  SON.vie();await tween(2.6,k=>P.lucioles.forEach((o,m)=>{const u=lisse(0,1,k),a=m*.7+k*9,r=(1.9-1.5*u)*(1+.2*Math.sin(m));o.visible=k<1;o.scale.setScalar(1.5);o.position.set(f.x+r*Math.cos(a),f.y+1.1+.5*Math.sin(m*2+k*7),f.z+r*Math.sin(a))}));
  ronde=null;reposeF();await recoit('lucioles');await fini('lucioles');occupe=false;sauve()}}))];

// Le hérisson : une pomme le réveille, il l'emporte sur son dos jusqu'au jardin et écarte les ronces de la vasque
const TERRIER=[LIEUX.vase[0]-1.95,LIEUX.vase[1]+.85],ronce=()=>!['herisson','vase','vase:graine','vase:seaudoux'].some(i=>fait[i]);let trot=false;
async function trotte(d,...pts){trot=true;const l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));let cap=P.herisson.g.rotation.y;
  await tween(d,k=>{const u=k*l.at(-1);let i=1;while(i<pts.length-1&&l[i]<u)i++;const q=(u-l[i-1])/(l[i]-l[i-1]||1),[a,b]=pts[i-1],[c,e]=pts[i],v=Math.atan2(c-a,e-b)-cap;cap+=Math.atan2(Math.sin(v),Math.cos(v))*.16;P.herisson.va(a+(c-a)*q,b+(e-b)*q,cap);P.herisson.vit(1,k<1?temps:0);if(k<1&&Math.floor(temps*7)!==Math.floor((temps-.034)*7))note(300+60*Math.random(),0,.02,.05)})}
async function reveilHerisson(){const h=P.herisson,[x,z]=LIEUX.herisson,[a,b]=LIEUX.vase;trot=true;
  await tween(1.5,k=>h.vit(lisse(.2,1,k)));note(784,0,.08,.15);note(988,.14,.08,.3);await tween(.5,k=>{h.vit(1);h.g.position.y=sol(x,z)+.02+.45*Math.sin(k*Math.PI);if(k>.5)h.porte(true)});SON.pris();await pause(.35);
  await trotte(2.7,[x,z],[x+.6,z-3],[x+.4,z-6.6],[x+2.4,z-9.2]);
  await ailleurs(a-.4,b+1.6,async()=>{await trotte(1.7,[a-6.2,b+4.6],[a-3.4,b+2.7],[a-1.9,b+2.1]);SON.pas();barre(a,b,1.95,false);await tween(1.7,k=>{h.vit(1);P.roncier(k)});await trotte(.8,[a-1.9,b+2.1],TERRIER);await tween(.5,k=>{h.vit(1);h.g.rotation.y+=(.45-h.g.rotation.y)*.2})},.2,.5);trot=false}

// La balance : cinq pierres, chacune au sol, à gauche ou à droite. L'aiguille dit de combien ça penche ; il n'y a qu'une façon de tout poser d'aplomb
const POIDS=[[1,2,3,4,6],[1,2,3,5,7],[1,2,4,5,8],[1,2,4,7,10],[1,2,5,7,9]],plateaux=()=>fait['rochers#']??=[0,0,0,0,0];
const poids=()=>{const g=(fait.tirage||1)+500;return brasse([...POIDS[Math.floor(alea1(g,0)*POIDS.length)]],g)};
const penche=(e,w=poids())=>e.reduce((s,v,i)=>s+[0,-w[i],w[i]][v],0);
const aplomb=()=>{const e=plateaux(),w=poids();let m=9,l=e;for(let k=0;k<32;k++){const q=e.map((_,i)=>1+(k>>i&1)),d=q.filter((v,i)=>v!==e[i]).length;if(d<m&&!penche(q,w)){m=d;l=q}}return l}; // la bonne pose la plus proche, pour l'œil des petits
// le modèle à recopier, pour la bulle des petits
Object.defineProperty(ICONE,'@rochers',{get(){const q=aplomb(),w=poids(),plat=c=>{const x=c===1?15:45,l=w.map((v,i)=>i).filter(i=>q[i]===c).sort((i,j)=>w[j]-w[i]);return l.map((i,n)=>`<circle cx="${x+[-6,6,0][n]}" cy="${[27,27,16][n]}" r="${4+.3*w[i]}" fill="${COULEURS[i]}"/>`).join('')+`<path d="M${x-13} 29q2 9 13 9t13-9z" fill="#cf9a90"/>`};return S(plat(1)+plat(2)+'<path d="M15 41h30" stroke-width="5"/><path d="M30 41l-9 14h18z" fill="#5fb99a"/><path d="M30 41V27" stroke="#e2473d" stroke-width="3.4"/>')}});
Object.defineProperty(DESSIN,'rochers',{get:()=>ICONE['@rochers'],set(){}});
const SOUS_LE_PRISME=devant('rochers',2.9,1.3),DEVANT_BALANCE=devant('rochers',2.7,-3.3);
const balance=P.rochers.p.map((p,i)=>({id:'rochers'+i,mec:'rochers',direct:()=>pres('rochers',5.2),ou:DEVANT_BALANCE,p:()=>p,si:()=>!fait.rochers,veut:()=>aplomb()[i]!==plateaux()[i]?undefined:null,icone:'@rochers',async agir(){
  occupe=true;versCap(p.x,p.z);const w=poids(),a=plateaux(),b=[...a];b[i]=(a[i]+1)%3;note(520/(1+.16*w[i]),0,.12,.4);
  await tween(.7,k=>{f.geste=Math.sin(k*Math.PI);P.rochers.pose(a,b,k)});f.geste=0;note(b[i]?98:131,0,.14,.25);fait['rochers#']=b;
  if(b.every(v=>v)&&!penche(b,w)){SON.uni();await pause(.5);P.rochers.finale=b;SON.vie();await tween(3.4,k=>P.rochers.monte(k*.999));await fini('rochers')}
  occupe=false;sauve()}}));
// Les pierres de la balance sont devenues des marches : elle monte, lance le cerf-volant et décroche le prisme
async function decroche(){const c=P.cerf.o,q=P.prisme,A=new T.Vector3(),but=q.p.clone().add(new T.Vector3(.25,1.25,.45)),tient=()=>{F.main.getWorldPosition(A);P.ficelle.visible=true;P.ficelle.tend(A,c.position)};
  for(const[i,m]of P.marches.entries()){await bondit(m,.40);note(G[[0,2,4,5,7][i]],0,.14,.6)}await bondit(P.perchoir,.5);versCap(q.p.x,q.p.z);await pause(.2);
  c.visible=true;perd('volant');f.geste=.9;note(392,0,.05,.6);note(587,.4,.05,.6);note(784,.9,.05,.8);
  await tween(2.8,k=>{const u=lisse(0,1,k);F.main.getWorldPosition(A);c.position.lerpVectors(A,but,u);c.position.x+=1.1*Math.sin(k*7)*(1-u)*u*2.4;c.position.y+=1.6*Math.sin(u*Math.PI)+.10*Math.sin(k*17);c.rotation.set(-.25,.3*Math.sin(k*6),.35*Math.sin(k*8));tient()});
  q.coupe();SON.uni();const a=c.position.clone();
  await tween(1.7,k=>{const u=lisse(0,1,k);F.main.getWorldPosition(A);A.y+=1.15;A.x-=.35;c.position.lerpVectors(a,A,u);c.position.y+=.5*Math.sin(u*Math.PI);c.rotation.z=.3*Math.sin(k*9);q.g.position.copy(c.position).y-=1.15;tient()});
  c.visible=P.ficelle.visible=false;q.la(false);f.geste=0;f.capV=.2;await recoit('prisme');for(const m of[...P.marches].reverse())await bondit(m,.30);await bondit(v3(...SOUS_LE_PRISME),.4);f.y=marcheY(f.x,f.z)}
// Le cerf-volant accroché au moulin s'envole quand les trois moulins font face au vent, et vient à elle
async function envole(){const o=P.cerf.o,a=P.cerf.p,part=()=>{for(const[i,n]of[349,440,523,698].entries())note(n,i*.3,.06,.5);return tween(1.9,k=>{const u=lisse(0,1,k);o.position.set(a.x+2.6*u+1.1*Math.sin(k*6)*u,a.y+4.6*u+.4*Math.sin(k*9)*u,a.z+1.4*u);o.rotation.set(-.62+.4*u,.35+.5*Math.sin(k*6)*u,.55-1.0*u+.35*Math.sin(k*8)*u)})};
  if(pres('moulin2',8))await part();else await ailleurs(LIEUX.moulin2[0],LIEUX.moulin2[1]+2.2,part,.3,.1);
  const b=v3(f.x+.35,f.z+.4,1.3),d=b.clone().add(new T.Vector3(6.5,8,-3.5));f.capV=.9;await tween(2.1,k=>{const u=lisse(0,1,k);o.position.lerpVectors(d,b,u);o.position.x+=1.5*Math.sin(k*9)*(1-u);o.position.y+=.5*Math.sin(k*13)*(1-u);o.rotation.set(-.25,.3*Math.sin(k*7),.6*Math.sin(k*8)*(1-u))});o.visible=false;await recoit('cerfvolant')}
// Les miroirs : chacun renvoie le rayon d'un côté ou de l'autre. Il faut toucher les trois gouttes et finir sur la fleur. m : neuf bits ; sans : le socle encore vide
const rebonds=(m,sans)=>{let r=1,c=0,x=1,z=0;const v=[[1,-1]],a=[];for(let i=0;i<30;i++){v.push([r,c]);if(r<0||c<0||r>2||c>2)break;if(r*3+c!==sans)[x,z]=m>>(r*3+c)&1?[z,x]:[-z,-x];a.push([r,c,r+z,c+x]);r+=z;c+=x}return{v,a,fin:[r,c]}};
const arete=([r,c,s,d])=>r*3+c<s*3+d?`${r}${c}${s}${d}`:`${s}${d}${r}${c}`,bits=x=>{let n=0;for(;x;x>>=1)n+=x&1;return n};
let grille_=null;function grille(){const t=fait.tirage||1;if(grille_?.t===t)return grille_;
  for(let g=t*3+500,e=0;;e++){const T=rebonds(Math.floor(alea1(g,e*7)*512)),l=T.a.filter(([,,s,d])=>s>=0&&d>=0&&s<3&&d<3),[r,c]=T.fin,n=l.length;if(n<7||c<0||r>2)continue; // la fleur : derrière, ou du côté opposé au soleil
    const gouttes=[1,n>>1,n-1].map(i=>l[i]),K=gouttes.map(arete);if(new Set(K).size<3)continue;
    const touche=m=>{const q=rebonds(m),s=new Set(q.a.map(arete)),ok=q.fin[0]===r&&q.fin[1]===c;return{q,ok,vu:K.map(k=>s.has(k))}},sols=[];for(let m=0;m<512;m++){const q=touche(m);if(q.ok&&q.vu.every(v=>v))sols.push(m)}
    let depart=0,b=0;for(let i=0;i<60;i++){const m=Math.floor(alea1(g+9,e*61+i)*512),q=Math.min(...sols.map(s=>bits(s^m)));if(q>b){b=q;depart=m}}
    if(sols.length<=8&&b>=4)return grille_={t,gouttes,fleur:[r,c],touche,sols,depart}}}
const glaces=()=>fait['miroirs#']??=grille().depart,poseMiroir=()=>!!fait['miroirs:miroir'],eclaire=(ouvre=0)=>{const q=poseMiroir()?grille().touche(glaces()):{q:rebonds(glaces(),3),vu:[]};P.miroirs.rayon(q.q.v,q.vu,ouvre,q.ok);return q.ok&&q.vu.every(v=>v)};
const angle=(i,m)=>P.miroirs.tourne(i,(m>>i&1?-1:1)*Math.PI/4);
const miroirs=P.miroirs.p.map((p,i)=>({id:'miroirs'+i,mec:'miroirs',direct:()=>pres('miroirs',6),ou:devant('miroirs',4.7),p:()=>p,si:()=>!fait.miroirs&&poseMiroir(),veut:()=>{const m=glaces(),s=grille().sols.reduce((a,b)=>bits(b^m)<bits(a^m)?b:a);return(s^m)>>i&1?undefined:null},icone:'tourne',async agir(){
  occupe=true;versCap(p.x,p.z);const a=glaces(),b=a^1<<i,A=(a>>i&1?-1:1)*Math.PI/4;note(587,0,.07,.2);note(740,.09,.07,.3);await tween(.38,k=>{f.geste=Math.sin(k*Math.PI);P.miroirs.tourne(i,A+(k<1?Math.PI/2*lisse(0,1,k):0));if(k>.55)P.miroirs.rayon([],[],0)});f.geste=0;fait['miroirs#']=b;angle(i,b);
  if(eclaire()){SON.uni();await pause(.6);SON.vie();await tween(1.8,k=>eclaire(k));await pause(.4);await geste(()=>{P.miroirs.vide(true);enMain('meche');SON.pris()},.8);await pause(.25);enMain(null);gagne('meche');await fini('miroirs')}
  occupe=false;sauve()}}));

// La baie : la barque glisse tout droit jusqu'à ce que la plage, un récif ou l'îlot l'arrête. À gauche et en bas, c'est le large : une vague la ramène.
// Six cases sur six, numérotées de 0 à 35 ; la barque part de la case 1, l'îlot est en 32
let enMer=null;const bat={x:0,z:0,cap:0},SENS=[[1,0],[-1,0],[0,1],[0,-1]],QUAI=1,ILOT=32;
const glisse=(k,[x,z],s)=>{const v=[k];for(let c=k%6,r=k/6|0;;){const n=(r+z)*6+c+x;if(c+x>5||r+z<0||s.has(n))return{v,fin:v.at(-1)};if(c+x<0||r+z>5)return{v,large:1};if(n===ILOT)return{v,ilot:1,fin:v.at(-1)};c+=x;r+=z;v.push(n)}};
// le plus court chemin jusqu'à l'îlot : premier coup, où il mène, et combien il en faut
const routeB=(k0,s)=>{const vu=new Map([[k0,{n:0}]]),file=[k0];for(const k of file){const a=vu.get(k);for(const d of SENS){const g=glisse(k,d,s);if(g.large)continue;const q={n:a.n+1,d:a.d||d,fin:a.d?a.fin:g.fin,vu};if(g.ilot)return q;if(!vu.has(g.fin)){vu.set(g.fin,q);file.push(g.fin)}}}return null};
const atteints=s=>{const l=[QUAI];for(const k of l)for(const d of SENS){const g=glisse(k,d,s);if(!g.large&&!l.includes(g.fin))l.push(g.fin)}return l};
let baie_=null;function baie(){const t=fait.tirage||1;if(baie_?.t===t)return baie_.s;
  for(let g=t*5+900,e=0;;e++){const s=new Set();for(let i=0;s.size<9;i++){const k=Math.floor(alea1(g,e*37+i)*36);if(k!==QUAI&&k!==ILOT&&k)s.add(k)}const q=routeB(QUAI,s);if(q&&q.n>=7&&q.n<=11&&atteints(s).every(k=>routeB(k,s))){baie_={t,s};return s}}}
const auQuai=()=>{const q=P.baie.V(QUAI,0);Object.assign(bat,{x:q.x,z:q.z,cap:.15})};
async function embarque(){occupe=true;SON.uni();await bondit({x:bat.x,y:.34,z:bat.z},.55);enMer={k:QUAI};note(196,0,.12,.4);occupe=false}
async function accoste(){occupe=true;const sec=()=>{enMer=null;f.y=marcheY(f.x,f.z)};if(enMer.k<6&&praticable(bat.x,LIEUX.ponton[1])){enMer.saute=1;await bondit(v3(bat.x,LIEUX.ponton[1]),.5);sec()}else await page(()=>{[f.x,f.z]=LIEUX.ponton;sec();auQuai()});
  const a=bat.x,b=P.baie.V(QUAI,0).x;if(a!==b)await tween(.9,k=>bat.x=a+(b-a)*lisse(0,1,k));auQuai();occupe=false}
async function vogue([x,z]){if(z<0&&enMer.k<6)return accoste();const g=glisse(enMer.k,[x,z],baie()),n=g.v.length-1+(g.large?2.6:0),A=bat.x,B=bat.z;occupe=true;f.capV=Math.atan2(x,z);
  {const a=bat.cap;let c=Math.atan2(-z,x)-a;c-=Math.PI*Math.round(c/Math.PI);if(Math.abs(c)>.02)await tween(.24,k=>bat.cap=a+c*lisse(0,1,k))}
  if(n){enMain('rame');let av=0;await tween(.30+.23*n,k=>{const u=g.large?k*k*(1.6-.6*k):1-(1-k)**1.5,d=u*n;bat.x=A+2.3*x*d;bat.z=B+2.2*z*d;f.geste=k<1?.45+.40*Math.sin(temps*9):0;if(Math.floor(d+.5)>av){av=Math.floor(d+.5);note(1175+90*(av%3),0,.03,.22);note(988,.05,.02,.2)}})}enMain(null);f.geste=0;
  if(g.large){SON.eau();await page(()=>{auQuai();enMer.k=QUAI});F.non();occupe=false;return}
  const C=bat.x,D=bat.z;note(110,0,.12,.18);await tween(.22,k=>{const q=.16*Math.sin(k*Math.PI);bat.x=C+x*q;bat.z=D+z*q});enMer.k=g.fin;
  if(g.ilot){SON.uni();enMer.saute=1;const p=P.baie.p;await bondit({x:p.x+.05,y:P.baie.haut,z:p.z+.55},.6);f.capV=.2;await geste(()=>{P.baie.lentille(false);enMain('lentille');SON.pris()},.9);await pause(.4);enMain(null);gagne('lentille');
    await page(()=>{[f.x,f.z]=LIEUX.ponton;f.y=marcheY(f.x,f.z);enMer=null;auQuai()});await fini('ilot')}
  occupe=false;sauve()}
// Accorder les couleurs. La lumière du phare est blanche : elle a lavé toute l'île. Trois verres la colorent, rouge, jaune et bleu, et se mélangent comme la peinture.
// Chaque lieu redevient lui-même sous sa couleur ; l'orange du cap est celle du soir
const VERRES=['verreR','verreJ','verreB'],ACCORDS=[['hameau',1],['moulins',2],['lac',4],['foret',6],['pierres',5]],MELANGE=['#fff0b8','#e2473d','#ffc93a','#ff8a2e','#2f7fd6','#8a4fd0','#43a047','#7a5a48'].map(c=>new T.Color(c));
let accord=null;const teinteL=new T.Color(),lieuxAccord=()=>[...ACCORDS.map((q,i)=>[alea1((fait.tirage||1)+700,i),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),['cap',3]];
function verre(i){if(!accord?.attend)return;accord.v^=1<<i;accord.t=0;repos=0;montreSac();[0,1,2].forEach(k=>accord.v>>k&1&&note([523,659,784][k],0,.10,.7));if(!accord.v)note(196,0,.06,.3)}
// petits : le verre à toucher se secoue
function souffle(){if(!accord?.attend)return;const d=accord.v^accord.but,i=[0,1,2].find(k=>d>>k&1);if(i==null)return;const b=$('sac').children[i];b.classList.remove('non');void b.offsetWidth;b.classList.add('non');const r=b.getBoundingClientRect();rond(r.left+r.width/2,r.top+r.height/2)}
// la lumière suit son lieu et sa couleur ; assez longtemps la bonne, et le lieu s'éveille
function suisAccord(dt){if(!accord)return;const c=MELANGE[accord.v];teinteL.lerp(c,1-Math.exp(-dt*7));const[x,z,r]=TABLEAUX[accord.lieu],b=v3(x,z,.4);accord.ou.lerp(b,1-Math.exp(-dt*3));P.faisceau(accord.ou,teinteL,.74*accord.f);
  U.tache.value.set(accord.ou.x,accord.ou.z,r*(.55+.35*lisse(0,1,accord.v?1:0)));const s=.86*accord.f;U.lavis.value.set(teinteL.r,teinteL.g,teinteL.b,s);
  if(!accord.attend)return;accord.t+=dt;if(accord.v===accord.but&&accord.t>.65){accord.attend=false;accord.ok();return}
  if(mode==='petits'&&accord.t>6){accord.t=0;if(accord.v!==accord.but)souffle()}}
async function accorde(){
  occupe=true;f.capV=.2;$('carte').hidden=true;SON.vie();const vers=n=>{const[x,z]=TABLEAUX[n];cam.vers={x,z,y:sol(x,z)}};
  // la lampe s'allume, blanche, et les couleurs se retirent
  await tween(1.6,k=>{W.feu(.55+.45*k);f.joie=k<1?Math.min(1,k*6):0});tween(1.6,k=>cam.large=lisse(0,1,k));await pause(.9);[8,6,5,3,2,0].forEach((i,k)=>note(G[i],k*.26,.10,1.2));
  await tween(3,k=>{const v=46*(1-lisse(.05,1,k));for(const n of NOMS){eveil(n,n==='cap'?0:v);vifs[n]=n==='cap'?0:Math.min(vifs[n],1-k)}});await pause(.6);
  const l=lieuxAccord();teinteL.copy(MELANGE[0]);accord={v:0,but:l[0][1],lieu:l[0][0],f:0,t:0,ou:v3(...TABLEAUX[l[0][0]],.4),attend:false};montreSac();
  for(const[n,but]of l){accord.lieu=n;accord.but=but;vers(n);tween(1.5,k=>{cam.large=Math.min(cam.large,.14+.86*(1-lisse(0,1,k)));accord.f=lisse(.2,1,k)});await pause(1.1);
    accord.t=0;await new Promise(ok=>{accord.ok=ok;accord.attend=true});
    SON.uni();const[x,z]=TABLEAUX[n];await tween(2.3,k=>{eveil(n,46*k**1.5);vifs[n]=lisse(.2,.9,k);accord.f=1-lisse(.35,.95,k)});eveil(n,99)}
  // toute l'île d'un coup : la couleur part du phare et descend jusqu'à la plage
  accord=null;U.lavis.value.w=0;montreSac();$('sac').hidden=true;Object.assign(fait,{couleurs:1,'@cap':1,fin:1});sauve();oeil();P.faisceau(null,null,0);SON.fin();F.peins(teintes());
  cam.vers={x:0,z:-12,y:1};await tween(2.2,k=>cam.large=.14+.86*lisse(0,1,k));
  const reste=NOMS.filter(n=>!l.some(q=>q[0]===n)).map(n=>[n,(TABLEAUX[n][1]+60)/140]);SON.vie();await tween(4.2,k=>{for(const[n,d]of reste){const u=Math.max(0,Math.min(1,(k-.42*d)/.55));eveil(n,48*u**1.4);vifs[n]=lisse(.1,.9,u)}W.tourneFeux(k*6.283)});for(const n of NOMS)eveil(n,99);
  tween(2.4,k=>f.joie=k<1?Math.min(1,k*6):0);await pause(1.6);cam.vers=null;f.capV=.2;await tween(2.4,k=>cam.large=1-lisse(0,1,k));$('carte').hidden=false;
  // le soir tombe, le phare éclaire l'île suivante
  tween(4,k=>f.joie=k<1&&k>.2?1:0);SON.fin();
  await tween(6,k=>{const s=lisse(0,.8,k);W.soir(s);W.teinteNuages(s);W.feu(1);W.loin(lisse(.5,1,k)*.8);cam.fin=lisse(.1,1,k)});occupe=false;E.joue(0)} // tout en haut du phare, quelqu'un dort encore

// La barque réparée retourne à la mer, et la marée la porte jusqu'à la baie
async function aLEau(){const[x,z]=LIEUX.barque;SON.pas();await tween(1.9,k=>{bat.z=z+7.5*k*k;bat.x=x-.8*k*k});barre(x,z,1.27,false);SON.eau();const q=P.baie.V(QUAI,0);
  await ailleurs(q.x+1.6,q.z+3.2,()=>tween(2.6,k=>{const u=1-(1-k)**2;bat.x=q.x-9*(1-u);bat.z=q.z+.6*Math.sin(u*3)*(1-u);bat.cap=.15}),.1,1.2);auQuai()}

const heure=()=>1+Math.floor(alea1(fait.tirage||1,99)*11),aiguille=()=>fait.aiguille||0;
const LX=[
 ramasse('baton',[LIEUX.baton[0]+.7,LIEUX.baton[1]+.5]),ramasse('corde',[LIEUX.corde[0]+.2,LIEUX.corde[1]+.75]),ramasse('drap',devant('linge',.95,-.5)),ramasse('toile',devant('linge',.8,.4)),
 ramasse('ligne'),ramasse('manivelle'),ramasse('pot'),ramasse('bocal'),ramasse('roseau'),ramasse('bois'),
 // plage
 {id:'seau',p:()=>O.seau.position,ou:[.6,LIEUX.seau[1]-2.1],si:()=>!fait.seau,veut:()=>'baton',voeu:()=>['baton'],async agir(o){
   if(o!=='baton'){await geste(null,.9);return refuse('baton')}
   await peche(O.seau,'baton');pris.seau=1;gagne('seau');SON.pris();await fini('seau')}},
 eauLa('vagues',()=>{const[x,z]=bordMer();return new T.Vector3(x,.1,z+.7)},()=>{const[x,z]=bordMer();return[x,z-.7]},1,()=>!!pris.seau&&tuto()),
 {id:'etoileMer',ou:devant('etoileMer',1.1,-.3),p:()=>v3(...LIEUX.etoileMer,.3),si:()=>!fait.etoileMer,veut:()=>sac.includes('seaudoux')?'seaudoux':'seauplein',voeu:()=>['goutte'],async agir(o){
   if(o!==this.veut()){if(o)refuse('goutte');else pense('goutte');return}await donne(o,'etoileMer',null,1.4);tween(1.5,P.etoileMer);await fini('etoileMer')}},
 {...ecoute('terriers',[LIEUX.terriers[0],LIEUX.terriers[1]-.9],.4,()=>!!fait['terriers:boussole'],()=>['boussole'],()=>fini('terriers')),veut:()=>fait['terriers:boussole']?undefined:'boussole',async agir(o){
   if(!fait['terriers:boussole']){if(o!=='boussole'){if(o)refuse('boussole');else pense('boussole');return}await donne('boussole','terriers');fait['terriers:boussole']=1}
   f.capV=0;await debute('terriers',()=>fini('terriers'),f.x,f.z)}},
 ...notes('terriers',P.terriers),
 apporte('barque',.6,[LIEUX.barque[0]+1.0,LIEUX.barque[1]+1.3],async()=>{await fini('barque');occupe=true;await aLEau()},{montre:P.barque,si:()=>!!fait.etoileMer}),
 // hameau
 apporte('puits',1.1,devant('puits',1.2),async()=>{await tween(2,k=>P.puits(['corde','manivelle'],k*14));SON.eau();await fini('puits')},{montre:l=>P.puits(l)}),
 eauLa('eauPuits',()=>v3(...LIEUX.puits,.9),devant('puits',1.2),0,()=>!!fait.puits),eauLa('source',()=>v3(...LIEUX.source,.3),[LIEUX.source[0]+3.0,LIEUX.source[1]+1.6]),
 {...eauLa('berge',()=>new T.Vector3(berge()[0],.05,berge()[1]),berge),guide:1},
 apporte('four',.8,devant('four',1.9),async()=>{P.painCuit(true);await pause(.6);await geste(()=>{P.painCuit(false);enMain('pain');SON.pris()},.8);await pause(.25);enMain(null);gagne('pain');await fini('four')},{montre:l=>P.four(+l.includes('bois'))}),
 {id:'horloge',ou:devant('horloge',2.2,.3),p:()=>P.cadranV,si:()=>!fait.horloge,veut:()=>fait.cadran&&aiguille()!==heure()?undefined:null,voeu:()=>['heure'],icone:'heure',async agir(){const a=aiguille();note(523,0,.07,.15);await tween(.35,k=>P.horloge(a+lisse(0,1,k)));fait.aiguille=(a+1)%12;P.horloge(fait.aiguille)}},
 {id:'cordon',ou:devant('horloge',2.2,.3),p:()=>P.cordeV,si:()=>!fait.horloge,veut:()=>fait.cadran&&aiguille()===heure()?undefined:null,icone:'cloche',async agir(){
   for(let i=0;i<2;i++)note(392,i*.5,.2,2);await Promise.all([geste(null,1),tween(1.4,P.cloche)]);if(aiguille()===heure()){await recoit('chapeau');await fini('horloge')}else{const a=aiguille();await tween(.6,k=>P.horloge(a*(1-k)));fait.aiguille=0;refuse('heure')}}},
 apporte('chat',0,devant('atelier',2.2,-.75),async()=>{await Promise.all([tween(1.25,k=>P.chat(lisse(0,1,k))),tween(1.5,k=>P.pelote(Math.max(0,(k-.3)/.7)))]);await recoit('pelote');await fini('chat')},{p:P.chatP}),
 apporte('atelier',.9,devant('atelier',2.2,-.2),async()=>{await tween(.9,P.atelier);await recoit('marteau','scie');await fini('atelier')}),
 // prairie
 ...['ble1','ble2','ble3'].map((n,i)=>({id:n,ou:devant(n,.85),p:()=>v3(...LIEUX[n],.7),si:()=>!pris[n],agir:async()=>{await geste(()=>{pris[n]=1;P.ble[i].visible=false;const k=['ble1','ble2','ble3'].filter(q=>pris[q]).length;perd('ble1','ble2');gagne(['','ble1','ble2','ble'][k]);SON.pris()},.9);if(['ble1','ble2','ble3'].every(q=>pris[q]))await fini('ble')}})),
 {id:'foin',ou:devant('foin',1.7),p:()=>v3(...LIEUX.foin,.9),si:()=>!pris.aiguille,voeu:()=>['aiguille'],async agir(){const n=fait.foin=(fait.foin||0)+1;SON.pas();await Promise.all([geste(null,.9),tween(.8,k=>P.foin(k,n>3))]);if(n>3){P.foin(0,false);pris.aiguille=1;await recoit('aiguille')}else if(n===1)pense('aiguille')}},
 apporte('fleur',1.2,devant('fleur',1.1,-.5),async()=>{tween(2.2,P.fleur);await fini('fleur');await recoit('graine')}),
 ecoute('ruche',[LIEUX.ruche[0],LIEUX.ruche[1]+.5],.9,()=>!!fait.fleur,()=>['fleur'],async()=>{await recoit('miel','cire');await fini('ruche')}),...notes('ruche',P.ronde),
 apporte('epouvantail',1.5,devant('epouvantail',1.1),async()=>{SON.non();await tween(2,k=>P.epouvantail(['chapeau','drap'],k,true));P.epouvantail(['chapeau','drap'],1,false);await recoit('cle');await fini('epouvantail')},{montre:l=>P.epouvantail(l,0,true)}),
 // moulins
 apporte('moulin',2.2,devant('moulin',2.7,-1.1),async()=>{coud(BESOINS.moulin);await fini('moulin')},{montre:coud}),
 {...apporte('engrenages',2.9,devant('engrenages',1.5,-1.4),async()=>{P.grain(true);SON.uni()},{pret:()=>!!fait.moulin,sinon:['vent']}),si:()=>!fait['engrenages:ble']},
 ...mecanisme('engrenages',P.roues,4,[[[0,1],[1,-1]],[[0,-1],[1,1],[2,-1]],[[1,-1],[2,1],[3,-1]],[[2,-1],[3,1]]],[1,2,3,1],(i,v)=>P.roues[i].o.rotation.z=-v*Math.PI/2,()=>!!fait['engrenages:ble'],()=>['ble'],i=>[P.roues[i].p.x,LIEUX.engrenages[1]+1.5],async()=>{await tween(1.6,k=>P.roues.forEach((q,i)=>q.o.rotation.z=(i%2?1:-1)*k*Math.PI*2));P.grain(false);await recoit('farine');await fini('engrenages')}),
 apporte('presse',.8,devant('presse',1.8),async()=>{await tween(2.4,k=>P.presse(k*9,true));P.presse(0,false);await recoit('huile');await fini('presse')},{pret:()=>!!fait.engrenages,sinon:['vent']}),
 ...mecanisme('vent',W.moulins.map((g,i)=>({p:g.position.clone().add(new T.Vector3(0,2.4,0))})),8,[[[0,1]],[[1,1]],[[2,1]]],[7,4,2],(i,v)=>W.moulins[i].rotation.y=Math.PI/4+v*Math.PI/4,()=>!!fait.echo&&!!fait.moulin,()=>['vent'],i=>[W.moulins[i].position.x,W.moulins[i].position.z+2.7],async()=>{await envole();await fini('vent')}),
 {id:'cerf',ou:devant('moulin2',2.7,.4),p:()=>P.cerf.p,si:()=>!fait.vent,veut:()=>null,async agir(){pense('vent')}},
 // lac
 apporte('canard',.6,devant('canard',1.1,.3),async()=>{await tween(1,k=>P.canard(k*.999));await recoit('plume');await fini('canard')}),
 apporte('lanterne',0,[6.2,17],async()=>{await peche(O.lanterne,'canne');pris.lanterne=1;gagne('lanterne');SON.pris();await fini('lanterne')},{p:()=>O.lanterne.position}),
 apporte('poisson',.1,[6.2,17],async()=>{const m=main.poisson.clone();scene.add(m);m.visible=true;m.position.copy(v3(1.2,17,.2));m.position.y=0;await peche(m,'canne');scene.remove(m);await recoit('poisson');await fini('poisson')},{si:()=>!!fait.lanterne,la:'lanterne'}),
 ...pads,{id:'nenuphars',ou:devant('nenuphars',.75),p:()=>P.ilot,si:()=>!fait.nenuphars&&saut<0&&Math.hypot(f.x-LIEUX.nenuphars[0],f.z-LIEUX.nenuphars[1])>=5,voeu:()=>['rame'],icone:'rame',async agir(){pense('rame')}},
 {...apporte('ecluse',1.6,devant('ecluse',1.4),async()=>{SON.uni()},{montre:P.ecluse}),si:()=>manque('ecluse').length>0},
 ...mecanisme('ecluse',P.vannes,3,[[[0,1],[1,2]],[[1,1],[2,2]],[[2,1],[0,1]]],[2,1,1],(i,v)=>P.vannes[i].o.position.y=.5*v,()=>!manque('ecluse').length,()=>manque('ecluse'),devant('ecluse',1.4),async()=>{SON.eau();await pause(.5);await recoit('roue');await fini('ecluse')}),
 // crique, pierres, forêt, verger, jardin
 apporte('bernard',.4,devant('bernard',1.3),async()=>{P.bernard(true);await recoit('boussole');await fini('bernard')}),
 {...apporte('coquille',.6,devant('coquille',1.75),null),async agir(o){if(o!=='plume'){if(o)refuse('plume');else pense('plume');return}enMain('plume');tween(1.6,k=>P.coquille(0,k<1?k:0));SON.eau();await geste(null,1.6);enMain(null);perd('plume');await tween(.9,k=>P.coquille(k));await geste(()=>{P.perle(false);enMain('perle');SON.pris()},.8);enMain(null);gagne('perle');await fini('coquille')}},
 ...conques,{id:'air',ou:[LIEUX.terriers[0],LIEUX.terriers[1]-.9],p:()=>v3(...LIEUX.terriers,.4),si:()=>!!fait.terriers&&!fait.conques&&!jeuSuite,veut:()=>null,async agir(){f.capV=0;for(const i of suiteDe('terriers')){await joueUn('terriers',i,.62);await pause(.12)}}}, // les crabes redonnent leur air à qui l'a oublié
 apporte('grotte',1.5,devant('grotte',3.3,-2.2),async()=>{await contemple(LIEUX.grotte[0],LIEUX.grotte[1]+1.6,marcheY(...LIEUX.grotte)-.2,1.6,()=>{SON.vie();return tween(3.4,k=>P.grotte(1,k))});await recoit('miroir');await fini('grotte')},{pret:()=>!!fait.conques,sinon:['@conques']}),
 {id:'voute',ou:devant('grotte',3.3,-2.2),p:()=>v3(...LIEUX.grotte,1.5),si:()=>!!fait.grotte&&!fait.etoiles,veut:()=>null,agir:()=>voute(2.6)},
 {id:'ilot',ou:LIEUX.ponton,p:()=>P.baie.V(QUAI,0).setY(.6),si:()=>!!fait.barque&&!fait.ilot&&!enMer,veut:()=>fait['ilot:rame']?undefined:'rame',voeu:()=>['rame'],icone:'rame',async agir(o){
   if(!fait['ilot:rame']){if(o!=='rame'){if(o)refuse('rame');else pense('rame');return}await donne('rame','ilot',null,.9);fait['ilot:rame']=1}await embarque()}},
 {id:'recif',ou:LIEUX.ponton,p:()=>P.baie.p,touche:(x,y)=>{const t=terre(x,y);return !!t&&[...baie(),ILOT].some(k=>{const q=P.baie.V(k%6,k/6|0);return Math.hypot(t[0]-q.x,t[1]-q.z)<1.15})},si:()=>!fait.ilot&&!enMer,veut:()=>null,async agir(){if(fait['ilot:rame'])await embarque();else pense(fait.barque?'rame':'@barque')}},
 {id:'cap',direct:1,p:()=>{const k=routeB(enMer.k,baie()).fin;return P.baie.V(k%6,k/6|0)},si:()=>!!enMer,veut:()=>undefined,icone:'rame',agir:()=>vogue(routeB(enMer.k,baie()).d)},
 ...etoiles,
 apporte('cadran',.8,devant('cadran',1.7),async()=>{await tween(1.6,k=>P.cadran(true,heure()*lisse(0,1,k)));await fini('cadran')}),
 ecoute('echo',devant('echo',2.2,.8),1.2,()=>!!fait.horloge,()=>['cloche'],async()=>{P.girouette(true);await fini('echo')}),...notes('echo',P.echos),
 apporte('cercle',.5,devant('cercle',1.75),async()=>{tween(3,P.autel);await fini('cercle');await recoit('etoile')}),
 apporte('creux',1.7,devant('creux',1.9,.2),async()=>{await tween(1.1,k=>P.creux(k));await recoit('oeuf');await fini('creux')}),
 ecoute('champis',[auPied().x,auPied().z],.6,()=>!!fait.creux,()=>['@creux'],async()=>{await descend();occupe=true;await ailleurs(LIEUX.lucioles[0],LIEUX.lucioles[1]+1,()=>{SON.pas();barre(...LIEUX.lucioles,3.4,false);return tween(2,k=>P.ronces(k))});await fini('champis')}),
 ...notes('champis',P.champis,{rang:i=>P.champis[i].r,joue:rebondit}),
 {id:'chouette',ou:[auPied().x,auPied().z],p:()=>v3(LIEUX.creux[0],LIEUX.creux[1]+.6,1.9),si:()=>!!fait.creux&&!fait.champis&&!jeuSuite,veut:()=>null,agir:()=>LX.find(h=>h.id==='champis').agir()},
 ...lucioles,
 apporte('resine',1.4,devant('resine',1.5),async()=>{await pause(.6);P.resine(['miel','bocal'],true);await recoit('resine');await fini('resine')},{montre:l=>P.resine(l,false)}),
 apporte('pommier',1.9,devant('pommier',1.35,-1.35),async()=>{await geste(()=>{P.pommier(1,1,true);enMain('pomme');SON.pris()},.9);await pause(.3);enMain(null);gagne('pomme');await fini('pommier')},{montre:(l,o)=>{const e=+l.includes('seaudoux'),u=+l.includes('lucioles');if(o==='lucioles')SON.uni();return tween(2.4,k=>P.pommier(o==='seaudoux'?k:e,o==='lucioles'?k:u))}}),
 apporte('herisson',.6,devant('herisson',.85,-1.25),async()=>{await reveilHerisson();await fini('herisson')},{p:()=>P.herisson.p}),
 apporte('nid',1.3,devant('nid',1.0),async()=>{P.nid(1);await fini('nid')}),
 apporte('roue',1.2,devant('roue',1.9),async()=>{await tween(2.2,k=>P.roue(['roue','scie'],k*9));await recoit('planche');await fini('roue')},{montre:l=>P.roue(l,0)}),
 {...apporte('vase',1.1,devant('vase',1.4),async()=>{tween(3,P.vase);await fini('vase')},{pret:()=>!ronce(),sinon:['@herisson']}),veut:()=>ronce()?null:manque('vase')[0]},
 ...balance,{id:'rochers',ou:DEVANT_BALANCE,p:()=>v3(...LIEUX.rochers,1.5),si:()=>!fait.rochers,veut:()=>null,async agir(){pense('@rochers')}},
 {id:'prisme',ou:SOUS_LE_PRISME,p:()=>P.prisme.p,si:()=>!fait.prisme,veut:()=>fait.rochers?'volant':null,voeu:()=>[fait.rochers?'volant':'@rochers'],async agir(o){if(!fait.rochers||o!=='volant'){if(o)refuse(...this.voeu());else pense(...this.voeu());return}await decroche();await fini('prisme')}},
 {...apporte('miroirs',1.2,devant('miroirs',4.7),async()=>{P.miroirs.pose(true);eclaire();await pause(.3)},{p:()=>P.miroirs.p[3]}),si:()=>!fait.miroirs&&!poseMiroir()},...miroirs,
 {id:'coton',ou:devant('miroirs',4.7),p:()=>P.miroirs.fleurP,si:()=>!fait.miroirs,veut:()=>null,async agir(){pense(poseMiroir()?'soleil':'miroir')}},
 // cap
 {id:'pousse',p:()=>P0.clone().add(new T.Vector3(.1,.25,0)),ou:[P0.x-.8,P0.z+.75],si:()=>!fait.tige,veut:()=>reste()?null:'seaudoux',voeu:()=>[reste()?'carte':'goutte'],async agir(o){
   if(reste())return pense('carte'); // elle attend que toute l'île soit réveillée
   if(o!=='seaudoux'){if(o==='seauplein')refuse('salee','seaudoux');else if(o)refuse('goutte');else pense('goutte');return}
   await donne('seaudoux','pousse',null,1.4);f.capV=.5;SON.vie();fait.tige=fait.pousse=1;
   tween(2.4,k=>f.joie=k<1?Math.min(1,k*6):0);
   await Promise.all([tween(5,k=>cam.large=.07*lisse(0,.25,k)*(1-lisse(.75,1,k))),tween(3.4,k=>tigeA(lisse(0,1,k)))]);}},
 {...apporte('optique',2.6,[LIEUX.optique[0]-2.7,LIEUX.optique[1]+1.0],async()=>{SON.vie();await tween(1.2,k=>P.optique.garni(['lentille','cristal'],k))},{montre:l=>P.optique.garni(l,0),pret:()=>!!fait.tige,sinon:['pousse']}),si:()=>manque('optique').length>0},
 ...mecanisme('optique',P.optique.p.map(p=>({p})),8,[[[0,1],[1,1]],[[1,1],[2,-1]],[[2,1]]],[6,3,7],(i,v)=>P.optique.pose(i,v),()=>!manque('optique').length,()=>manque('optique'),[LIEUX.optique[0]-2.7,LIEUX.optique[1]+1.0],async()=>{SON.vie();await pause(.7);cam.vers={x:LIEUX.optique[0]-2.2,y:sol(...LIEUX.optique)+3.2,z:LIEUX.optique[1]};await tween(3,k=>{P.optique.jet(k);if(k>=.8)W.verre(1)});cam.vers=null;await fini('optique')}).map((h,i)=>({...h,touche:(x,y)=>anneau(x,y)===i})),
 apporte('phare',0,[LIEUX.phare[0],LIEUX.phare[1]+2.9],async()=>{SON.vie();await tween(1.8,k=>W.feu(.55*lisse(0,1,k)));await fini('phare')},{p:()=>v3(LIEUX.phare[0],LIEUX.phare[1]+1.7,1.1),pret:()=>!!fait.tige,sinon:['pousse']}),
 apporte('couleurs',0,[LIEUX.phare[0],LIEUX.phare[1]+2.9],accorde,{p:()=>v3(LIEUX.phare[0],LIEUX.phare[1]+1.7,1.1),si:()=>!!fait.phare,pret:()=>!!fait.optique,sinon:['@optique']})];
// ce qui change avec la difficulté : le nombre d'étoiles et de champignons
let clos=[];
function regle(){for(const c of clos)barre(...c,false);clos=[...P.pierres(ciel().length),...P.pousse(mode==='petits'?3:5)];for(const c of clos)barre(...c,true);
  P.ciel(ciel());cran().forEach((v,i)=>P.etoiles[i].pose(v));P.constelle()}
// remet tout le décor dans l'état de la partie
function dresse(){
  const o=i=>+!!fait[i];P.etoileMer(o('etoileMer'));P.fleur(o('fleur'));coud(fait.moulin?BESOINS.moulin:donnes('moulin'));P.four(+!!fait['four:bois']);P.painCuit(false);P.canard(o('canard'));P.coquille(o('coquille'));P.perle(!fait.coquille);P.autel(o('cercle'));P.creux(o('creux'));P.nid(o('nid'));P.pommier(o('pommier:seaudoux'),o('pommier:lucioles'),!!fait.pommier);P.herisson.porte(!!fait.herisson);P.herisson.va(...(fait.herisson?TERRIER:LIEUX.herisson),fait.herisson?.45:.35);P.herisson.vit(o('herisson'));trot=false;P.roncier(ronce()?0:1);barre(...LIEUX.vase,1.95,ronce());P.vase(o('vase'));
  P.rochers.mesure(poids());if(fait.rochers){P.rochers.finale=plateaux();P.rochers.monte(1)}else P.rochers.pose(plateaux());enMer=null;barre(...LIEUX.barque,1.27,!fait.barque);if(fait.barque)auQuai();else Object.assign(bat,{x:LIEUX.barque[0],z:LIEUX.barque[1],cap:-.3});P.bateau(bat.x,bat.z,bat.cap);P.baie.place([...baie()]);P.baie.lentille(!fait.ilot);P.cerf.o.visible=!fait.vent;if(!fait.vent)P.cerf.perche();P.prisme.la(!fait.prisme);P.ficelle.visible=false;
  P.miroirs.plante(grille().gouttes,grille().fleur);P.miroirs.pose(poseMiroir());for(let i=0;i<9;i++)angle(i,glaces());P.miroirs.vide(!!fait.miroirs);eclaire(o('miroirs'));
  P.barque(donnes('barque'));P.puits(donnes('puits'));P.horloge(fait.horloge?heure():aiguille());P.chat(o('chat'));P.pelote(o('chat'));P.atelier(o('atelier'));P.ble.forEach((g,i)=>g.visible=!pris['ble'+(i+1)]);P.foin(0,false);P.epouvantail(donnes('epouvantail'),o('epouvantail'),!fait.epouvantail);P.grain(!!fait['engrenages:ble']&&!fait.engrenages);P.presse(0,false);
  P.pose_engrenages();P.pose_vent();P.pose_ecluse();P.pose_optique();P.optique.garni(donnes('optique'));P.optique.jet(0);W.verre(fait.optique);P.ecluse(donnes('ecluse'));P.padsOriente(voie());P.rame.visible=!fait.nenuphars;P.bernard(!!fait.bernard);P.cadran(!!fait.cadran,heure());P.girouette(!!fait.echo);P.resine(donnes('resine'),!!fait.resine);P.roue(donnes('roue'),0);
  regle();P.grotte(o('conques'),o('grotte'));P.ronces(o('champis'));barre(...LIEUX.lucioles,3.4,!fait.champis);reposeF();P.chant.montre(false);
  germeA();tigeA(fait.tige?1:0)}
// ce qui bouge tout le temps
const appat=main.poisson.clone();appat.scale.setScalar(1.5);appat.visible=false;scene.add(appat);
function anime(dt){const l=n=>eveille(n)&&!occupe;moulinA+=dt*.55*(vifs.moulins||0);if(fait.moulin)W.moulin(moulinA);
  if(fait.etoileMer&&!occupe)P.etoileMer(1);if(fait.canard&&!occupe)P.canard(1,dt);if(fait.creux&&!occupe)P.creux(1);if(fait['four:bois']&&!occupe)P.four(1);if(fait.cercle&&!occupe)P.autel(1);if(fait.vase&&!occupe)P.vase(1);if(!occupe)P.pommier(+!!fait['pommier:seaudoux'],+!!fait['pommier:lucioles'],!!fait.pommier);if(!trot)P.herisson.vit(+!!fait.herisson);P.baie.vit();P.bateau(bat.x,bat.z,bat.cap);if(enMer&&!enMer.saute){f.x=bat.x;f.z=bat.z;f.y=W.barque.position.y+.44}if(!fait.vent&&!occupe)P.cerf.perche();if(!fait.prisme&&!occupe)P.prisme.la(true);if(fait.rochers)P.rochers.monte(1);if(!occupe)P.chat(+!!fait.chat);P.bernard(!!fait.bernard);if(fait.echo)P.girouette(true);if(l('verger'))P.roue(['roue','scie'],temps*1.4);
  // le poisson du lac saute là où on peut le pêcher
  {const k=(temps%3)/.9;appat.visible=!!fait.lanterne&&!fait.poisson&&!occupe&&k<1;if(appat.visible){const[x,z]=LIEUX.lanterne;appat.position.set(x-1.1+2.2*k,-.35+5.2*k*(1-k),z);appat.rotation.set(0,0,1.1-2.2*k)}}
  if(fait.grotte&&!occupe)P.grotte(1,1);if(ronde&&!occupe&&!pres('lucioles',7)){ronde=null;reposeF()}
  const j=jeuSuite;P.chant.montre(j?.id==='champis');P.abeille(j?.id==='ruche'&&j.cible!=null?P.ronde[j.cible].p:null);if(j&&!occupe&&Math.hypot(f.x-j.x,f.z-j.z)>5.6)jeuSuite=null}
async function agir(h){
  if(occupe||carte)return;repos=0;if(bulleT>0)bulleT=.01;const o=choisi;
  if(typeof h.direct==='function'?h.direct():h.direct){await h.agir();return}
  if(jeuSuite&&!h.direct)jeuSuite=null;
  const ok=await va(...(typeof h.ou==='function'?h.ou():h.ou));if(!ok)return;
  if(h.direct){await h.agir();return}
  const p=h.p();versCap(p.x,p.z);occupe=true;await pause(.18);cible=h.id;await h.agir(o);cible=null;occupe=false;choisi=null;montreSac();sauve()}
// ce qui fait avancer maintenant : un objet à prendre, ou un lieu dont on a déjà l'objet
const attendEau=h=>h.sale?tuto():!fait.fleur||(!fait.four&&sac.includes('farine'))||(fait['vase:graine']&&!fait.vase)||(!fait.pommier&&!fait['pommier:seaudoux'])||(!reste()&&!fait.tige);
const possible=id=>sac.includes(id)||(RECETTES[id]||[]).length>0&&RECETTES[id].every(i=>sac.includes(i));
const dispo=()=>LX.filter(h=>{if(!h.si()||(tuto()&&!TUTO.includes(h.id)))return false;if(h.eau)return(sac.includes('seau')||(!h.sale&&sac.includes('seauplein')))&&attendEau(h);if(!h.veut)return true;const v=h.veut();return v===undefined||(v!==null&&possible(v))}).sort((a,b)=>loin(a)-loin(b)),loin=h=>Math.hypot(h.p().x-f.x,h.p().z-f.z);
// l'œil montre ce qui est à l'écran, sinon la direction de la piste la plus proche ; sur la carte, toutes les pistes
function indique(){const l=dispo(),vu=l.filter(h=>{const[a,b]=ecran(h.p());return a>20&&a<L-20&&b>85&&b<H-110&&(cam.large>.6||loin(h)<24)});for(const h of cam.large>.6||vu.length?vu:mode==='petits'?l.slice(0,1):[]){const[a,b]=ecran(h.p());rond(a,b,'',signe(h))}}
// ce qui représente une piste : l'objet à prendre, l'eau, ou l'objet à y apporter
const signe=h=>h.icone||(h.eau?'goutte':ICONE[h.id]&&h.id!=='pousse'?h.id:h.veut?signeDe(h.veut()):h.voeu?h.voeu()[0]:h.id);
const V=new T.Vector3();
const ecran=p=>{V.copy(p).project(camera);return[(V.x+1)/2*L,(1-V.y)/2*H]};
// viser du doigt : ce qui se voit répond, là où ça se voit. Un jeu étalé au sol répond aussi sur toute sa surface
const MODELE={},ETENDUE={terriers:3.7,air:3.7,ruche:3.7,echo:3.7,ecluse:2.4,engrenages:2.6,champis:3.9,lucioles:3.9,rochers:3.0,miroirs:3.9};
function mesure(){Object.assign(MODELE,O,P.modeles,{puits:W.puits,eauPuits:W.puits,moulin:W.moulins[0],phare:W.phare,couleurs:W.phare,barque:W.barque,ilot:W.barque,cercle:W.autel,cordon:P.corde,chouette:P.modeles.creux,voute:P.modeles.grotte,pousse:germe});
  for(const[id,l]of Object.entries({vent:W.moulins,ble:[null,...P.ble],etoiles:P.etoiles,champis:P.champis,pad:P.pads,ecluse:P.vannes,engrenages:P.roues,lucioles:P.bouquet}))l.forEach((q,i)=>{if(q)MODELE[id+i]=q.isObject3D?q:q.g||q.o})}
// de combien de pixels le doigt passe à côté du dessin d'un objet (0 : il est dessus), à quelle profondeur, et la demi-taille de ce dessin. Une pièce qui manque encore compte : on touche sa place
const VUE3=new T.Matrix4(),PIECE=new T.Matrix4(),CADRE=new T.Box3();let points=new Float32Array(3e4);
function ecart(g,x,y,portee){const l=[],q={px:1e9,w:1e9,demi:0};let a=1e9,A=-1e9,b=1e9,B=-1e9;g.updateWorldMatrix(true,true);
  g.traverse(o=>{if(!o.isMesh||o.material.transparent)return;const G=o.geometry;if(!G.boundingBox)G.computeBoundingBox();l.push(o);CADRE.copy(G.boundingBox).applyMatrix4(o.matrixWorld);
    for(let i=0;i<8;i++){const[u,v]=ecran(V.set(CADRE[i&1?'max':'min'].x,CADRE[i&2?'max':'min'].y,CADRE[i&4?'max':'min'].z));a=Math.min(a,u);A=Math.max(A,u);b=Math.min(b,v);B=Math.max(B,v)}});
  q.demi=Math.min(A-a,B-b)/2;if(x<a-portee||x>A+portee||y<b-portee||y>B+portee)return q;
  for(const o of l){const G=o.geometry,p=G.attributes.position,I=G.index,n=p.count,N=I?I.count:n,e=PIECE.multiplyMatrices(VUE3,o.matrixWorld).elements;if(points.length<n*3)points=new Float32Array(n*3);
    for(let i=0;i<n;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),w=e[3]*X+e[7]*Y+e[11]*Z+e[15];points[3*i]=((e[0]*X+e[4]*Y+e[8]*Z+e[12])/w+1)/2*L-x;points[3*i+1]=(1-(e[1]*X+e[5]*Y+e[9]*Z+e[13])/w)/2*H-y;points[3*i+2]=w}
    for(let i=0;i<N;i+=3){const k=3*(I?I.getX(i):i),m=3*(I?I.getX(i+1):i+1),r=3*(I?I.getX(i+2):i+2),x0=points[k],y0=points[k+1],x1=points[m],y1=points[m+1],x2=points[r],y2=points[r+1],d=q.px;
      if((x0>d&&x1>d&&x2>d)||(x0<-d&&x1<-d&&x2<-d)||(y0>d&&y1>d&&y2>d)||(y0<-d&&y1<-d&&y2<-d))continue;
      const s=x0*y1-x1*y0,t=x1*y2-x2*y1,u=x2*y0-x0*y2,S=s+t+u;
      if(S&&t/S>-.01&&u/S>-.01&&s/S>-.01){q.px=0;q.w=Math.min(q.w,(t*points[k+2]+u*points[m+2]+s*points[r+2])/S)}
      else if(d)q.px=Math.min(d,bord(x0,y0,x1,y1),bord(x1,y1,x2,y2),bord(x2,y2,x0,y0))}}
  return q}
// du doigt (à l'origine) au bord d'un triangle
const bord=(a,b,c,d)=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,-(a*u+b*v)/(u*u+v*v||1)));return Math.hypot(a+u*t,b+v*t)};
// l'anneau du vitrail sous le doigt
const anneau=(x,y)=>{const{c,r}=P.optique,[a,b]=ecran(c),u=ecran(c.clone().setX(c.x+r[3])),v=ecran(c.clone().setY(c.y+r[3])),d=Math.hypot((x-a)/((u[0]-a)||1),(y-b)/((v[1]-b)||1))*r[3];return d>r[3]+.15?-1:d<r[1]?0:d<r[2]?1:2};
const enFace=p=>V.copy(p).applyMatrix4(camera.matrixWorldInverse).z<-2; // un point derrière la caméra se projette n'importe où
// Le doigt est sur deux dessins : celui de devant, ou le plus petit s'ils se touchent. Un petit objet passe avant le grand, même si le doigt déborde un peu.
// Ce que l'on tient va d'abord à ce qui l'attend. Et si le doigt tombe juste à côté de tout, le plus proche répond encore.
const attend=(h,o)=>!!h&&!!o&&(manque(h.id).includes(o)||h.veut?.()===o);
const avant=(a,b)=>a.sur&&b.sur?(Math.abs(a.w-b.w)<1.5?a.demi<b.demi:a.w<b.w):a.d<b.d;
function vise(x,y,tenu=choisi){let b={d:2};const t=terre(x,y);VUE3.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  for(const h of LX){if(!h.si()||h.guide)continue;const p=h.p();if(!enFace(p))continue;const r=44*K*Math.max(.4,Math.min(1,32/camera.position.distanceTo(p))),c=Math.hypot(...ecran(p).map((v,i)=>v-(i?y:x)))/r,g=MODELE[h.id],e={h,d:c<1?1+c:9};
    if(g){const q=ecart(g,x,y,r),large=Math.max(10*K,27*K-q.demi),loin=Math.max(24*K,r-q.demi);
      if(q.px<=large){e.d=q.demi<24*K?.4*q.px/large+.04*Math.min(1,c):q.px?.6+.1*q.px/large:.5;if(!q.px)Object.assign(e,{sur:1,w:q.w,demi:q.demi})}else if(q.px<loin)e.d=Math.min(e.d,1+q.px/loin)}
    else if(c<.5)e.d=.8*c;
    if(h.touche?.(x,y))e.d=Math.min(e.d,.3);
    if(ETENDUE[h.id]&&t&&Math.hypot(t[0]-p.x,t[1]-p.z)<ETENDUE[h.id])e.d=Math.min(e.d,1.95);
    if(e.d<2&&attend(h,tenu)){e.d*=.3;e.sur=0}
    if(avant(e,b))b=e}return b.h||null}
const ray=new T.Raycaster();
function terre(x,y){ray.setFromCamera(new T.Vector2(x/L*2-1,1-y/H*2),camera);const{origin:o,direction:d}=ray.ray;const sous=t=>{const X=o.x+d.x*t,Z=o.z+d.z*t;return o.y+d.y*t<Math.max(0,marcheY(X,Z))};
  for(let t=5;t<200;t+=.4)if(sous(t)){let a=t-.4,b=t;for(let i=0;i<6;i++){const m=(a+b)/2;if(sous(m))b=m;else a=m}return[o.x+d.x*b,o.z+d.z*b]}return null}
// un cercle à l'écran ; hors de l'écran, une étiquette au bord avec le dessin de ce qui attend là-bas (seulement si on donne ce dessin)
function rond(x,y,c,dessin){const X=Math.max(44,Math.min(L-44,x)),Y=Math.max(130,Math.min(H-150,y)),e=document.createElement('div');
  if(dessin&&(x<20||x>L-20||y<30||y>H-110)){e.className='piste';e.innerHTML=`<i style="rotate:${Math.atan2(y-Y,x-X)}rad"></i><span>${ICONE[dessin]}</span>`;e.style.left=X+'px';e.style.top=Y+'px';document.body.append(e);setTimeout(()=>e.remove(),3400);return}
  e.className='rond';e.style.left=x+'px';e.style.top=y+'px';if(c)e.style.borderColor=c;document.body.append(e);setTimeout(()=>e.remove(),1700)}
cv.onpointerdown=e=>{reveilSon();if(E.actif){E.pose(e.clientX,e.clientY);return}if(arr){passe();return}if(debut)return;if(carte){fait.adieu?revoit(false):ouvreCarte(false);return}if(occupe||fait.fin||accord)return;
  if(enMer){const p=terre(e.clientX,e.clientY);if(!p)return;const x=p[0]-f.x,z=p[1]-f.z;rond(e.clientX,e.clientY,'#4a4250');repos=0;if(Math.hypot(x,z)>.9)vogue(Math.abs(x)>Math.abs(z)?[Math.sign(x),0]:[0,Math.sign(z)]);return} // en barque, on montre où aller
  const h=vise(e.clientX,e.clientY);if(h){const[a,b]=ecran(h.p());rond(a,b);agir(h);return}
  const p=terre(e.clientX,e.clientY);if(!p)return;const w=choisi==='canne'&&dansLeau(...p)&&!salee(...p)?LX.find(h=>/^(lanterne|poisson)$/.test(h.id)&&h.si()):eauA(p);if(w){rond(e.clientX,e.clientY);agir(w);return}
  repos=0;choisi=null;montreSac();rond(e.clientX,e.clientY,'#4a4250');va(...p);tenu={x:e.clientX,y:e.clientY,t:0}};
// garder le doigt posé : elle continue vers lui
let tenu=null;cv.onpointermove=e=>{if(E.actif){E.traine(e.clientX,e.clientY);return}if(tenu){tenu.x=e.clientX;tenu.y=e.clientY}};cv.onpointerup=cv.onpointercancel=()=>{tenu=null;E.leve()};
function suisDoigt(dt){if(!tenu||occupe)return;tenu.t+=dt;repos=0;if(tenu.t>.35){tenu.t=.22;const p=terre(tenu.x,tenu.y);if(p)va(...p)}}
// la carte : la caméra recule jusqu'à voir toute l'île, un repère montre l'héroïne
let carte=false,carteK=0;function ouvreCarte(o){if(occupe&&o)return;carte=o;repos=0;if(bulleT>0)bulleT=.001;for(const e of document.querySelectorAll('.piste,.rond'))e.remove();va0();propose(o);$('carte').setAttribute('aria-pressed',o)}
const pips=Object.entries(DU).map(([n,l])=>{const e=document.createElement('div');e.className='pips';e.hidden=true;e.innerHTML='<i></i>'.repeat(l.length);document.body.append(e);return[n,l,e]});
const va0=()=>{jeton++;f.route=[];f.arrive=null;tenu=null};
$('carte').onclick=()=>{reveilSon();if(fait.adieu)revoit(!carte);else ouvreCarte(!carte)};
// l'histoire finie, la carte montre toujours l'île entière ; en la refermant, on remonte au phare
async function revoit(o){if(occupe)return;occupe=true;await page(()=>{occupe=false;$('encore').hidden=o;if(o){E.quitte();carteK=cam.large=1}ouvreCarte(o);if(!o){carteK=cam.large=0;$('repere').style.opacity=0;for(const[,,e]of pips)e.hidden=true;E.repose()}occupe=true});occupe=false}
function suisCarte(dt){if(carteK!==+carte||carteK>0){carteK=Math.max(0,Math.min(1,carteK+(carte?dt:-dt)/1.5));if(!occupe)cam.large=lisse(0,1,carteK)}
  const s=$('repere').style;s.opacity=carteK>0&&cam.large>.6?1:0;if(cam.large>.6){const[x,y]=ecran(V.set(f.x,f.y,f.z).clone());s.transform=`translate(${x-17}px,${y-42}px)`}
  for(const[n,l,e]of pips){const o=cam.large>.85&&carte;e.hidden=!o;if(o){const[a,b]=TABLEAUX[n],[x,y]=ecran(new T.Vector3(a,sol(a,b)+3,b));e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;const k=l.filter(i=>fait[i]).length;[...e.children].forEach((q,i)=>q.className=i<k?'ok':'')}}}
$('aide').onclick=()=>{reveilSon();repos=0;if(accord)souffle();else indique()};
// le volume : un carton sous le haut-parleur, un trait pour la musique, un pour les sons du jeu, et de quoi tout couper
const traits=[...$('reglages').querySelectorAll('input')];
function montreSon(){$('son').classList.toggle('muet',muet||!volumes.musique&&!volumes.sons);$('reglages').classList.toggle('muet',muet);$('coupe').lastElementChild.textContent=muet?'Remettre le son':'Tout couper';
  for(const t of traits){const v=volumes[t.name];t.value=100*v;t.style.setProperty('--p',v)}}
function silence(oui){muet=oui;try{muet?localStorage.setItem(SILENCE,'1'):localStorage.removeItem(SILENCE)}catch{}if(muet)ac?.suspend();else if(ac)ac.resume();else reveilSon();montreSon()}
function reglages(ouvre){$('reglages').hidden=!ouvre;$('son').setAttribute('aria-expanded',ouvre)}
let dernier=0;for(const t of traits){t.oninput=()=>{const n=t.name,v=volumes[n]=t.value/100;try{localStorage.setItem(VOLUMES,JSON.stringify(volumes))}catch{}if(muet)silence(false);else{reveilSon();montreSon()}if(!ac)return;
    if(n==='musique')zik.reviens();else{sortie.gain.setTargetAtTime(.5*force(n),ac.currentTime,.03);const k=Math.round(9*v);if(k!==dernier)note(G[dernier=k],0,.10,.5)}}} // on entend ce que l'on règle
$('coupe').onclick=()=>{silence(!muet);if(!muet)note(G[5],0,.1,.6)};
let dehors=false;$('reglages').onpointerdown=e=>{dehors=e.target===e.currentTarget};$('reglages').onclick=e=>{if(dehors&&e.target===e.currentTarget)reglages(false)};addEventListener('keydown',e=>{if(e.key==='Escape')reglages(false)});montreSon();
$('son').onclick=()=>{reveilSon();reglages($('reglages').hidden)};
// choix de la difficulté, au départ et sur la carte
let debut=false;const oeil=()=>$('aide').hidden=debut||mode!=='petits'||!!fait.fin;
// en changer au milieu d'une énigme : elle se remet en place pour ce niveau, et l'on réécoute
function relance(){jeuSuite=null;air=[];if(ronde){ronde=null;reposeF()}regle();if(debut||enMer||saut>=0)return;
  if(perche){const q=auPied();f.x=q.x;f.z=q.z;perche=false}if(!praticable(f.x,f.z)){const q=chemin(f.x,f.z,f.x,f.z).at(-1);f.x=q.x;f.z=q.y}f.y=marcheY(f.x,f.z)}
function choisit(m){if(m!==mode){mode=m;relance()}oeil();for(const b of $('choix').children)b.setAttribute('aria-pressed',b.dataset.mode===m)}
function propose(o){$('choix').hidden=!o;$('sac').hidden=o||!!fait.fin}
for(const b of $('choix').children)b.onclick=()=>{reveilSon();note(G[5],0,.1,.6);if(debut){commence(b.dataset.mode);return}choisit(b.dataset.mode);bulleT=.01;fait.adieu?revoit(false):ouvreCarte(false);repos=mode==='petits'?4.5:0;sauve()};

// ---- l'accueil : un chevalet par joueur, face à l'île (le décor est dans accueil.js) -------------
// Sur le même appareil, chacun a sa bête, sa partie et sa difficulté. On entre dans son tableau, on en ressort ;
// une toile blanche commence une partie, la poubelle au pied d'un tableau l'efface.
const TETE={},NOM_TETE={chat:'Chat',lapin:'Lapin',renard:'Renard',ours:'Ours',grenouille:'Grenouille',hibou:'Hibou',canard:'Canard',crabe:'Crabe'},VIDE={sac:[],pris:{},fait:{}};
let joueurs=[],moi=null,tete='chat',ou='',place=0,grande=null,ile=null; // ou : ce que montre l'accueil ('' toute la dune, 'tete' et 'age' une nouvelle partie, 'efface', 'part' : ça bouge) ; place et grande : la toile tenue devant nous ; ile : à qui est l'île au fond
const peints=j=>NOMS.filter(n=>j.fait['@'+n]).length,elan=k=>lisse(0,1,k),A=accueilDecor(scene);
// chacun garde sa place, même quand un autre s'en va
function installe(){const libre=j=>{let p=0;while(joueurs.some(k=>k!==j&&k.place===p))p++;return p};
  for(const j of[...joueurs].sort((a,b)=>a.id-b.id))if(!(j.place>=0)||joueurs.some(k=>k!==j&&k.place===j.place)||(j.place>=PLACES&&libre(j)<PLACES))j.place=libre(j)}
// l'île d'un joueur, vue de haut, telle qu'il l'a repeinte. Deux points de l'île servent à la recaler sur la vraie quand on entre dans le tableau
const AXE=()=>[-70,70].map(x=>ecran(v3(x,0)));let surToile=null;
function vignette(j){taille(680,590,1.5,1);art.taille(680,590,1.5,-60,1);peuple(j);cam.large=1;cadre(0,true);image();
  const c=document.createElement('canvas'),x=c.getContext('2d'),[a,b,l,h]=[78,108,530,397.5],q=cv.width/680;c.width=640;c.height=480;x.imageSmoothingQuality='high';x.drawImage(cv,a*q,b*q,l*q,h*q,0,0,640,480);surToile??=AXE().map(([u,v])=>A.surToile((u-a)/l,(v-b)/h));return c}
function accueil(){if(!occupe)sauve();E.quitte();jeton++;anims.clear();occupe=false;const q=moi;debut=true;moi=grande=null;ou='';carte=false;carteK=0;bulleT=0;$('bulle').style.opacity=$('repere').style.opacity=0;
  installe();const dernier=[...joueurs].sort((a,b)=>(b.quand||0)-(a.quand||0))[0];
  for(const j of joueurs)if(!j.vue||j===q)j.vue=vignette(j);if(!dernier||ile!==dernier)peuple(dernier||VIDE); // au fond, l'île telle que l'a laissée le dernier qui a joué
  const n=joueurs.some(j=>j.place>=PLACES)?PLACES+1:PLACES;A.G.visible=true;A.garnis(Array.from({length:n},(_,i)=>joueurs.find(j=>j.place===i)||null));taille();cadreAccueil();
  propose(false);for(const i of['aide','carte','maison','encore','sac'])$(i).hidden=true;for(const[,,e]of pips)e.hidden=true;$('son').hidden=false;$('son').classList.add('accueil');document.body.classList.remove('cine');montreAccueil();salut=.6}
function vueAccueil(){A.cadre(camera,L,H);P.optique.g.visible=!!fait.optique;W.loin(0);F.devinee(false);art.portee(260);art.glisse(0,0);U.loin.value.set(150,420);W.suit(9,88,.72);W.tri(1,40,1.6,1,104,6);W.ciel.position.copy(camera.position).setY(0)}
function cadreAccueil(){vueAccueil();const b=getComputedStyle($('accueil')),px=n=>parseFloat(b['padding'+n])||0;A.range(A.toiles.filter((t,i)=>i<PLACES||t.joueur).length,{g:px('Left'),d:px('Right'),b:px('Bottom')});
  const e=A.elle;F.g.visible=!!e;if(e){F.g.position.copy(e.p);F.g.scale.setScalar(e.s);F.g.rotation.y=e.cap}
  if(grande){grande=dePres(grande.quoi);A.pose(place,A.places[place],grande,1);montreAccueil()}
  zones()}
// ce que l'on touche, posé juste sur les toiles et les poubelles
function zones(){const l=[],z=(c,nom,[x,y,w,h],fn)=>{const b=document.createElement('button');b.className=c;b.setAttribute('aria-label',nom);b.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;b.onclick=()=>{if(debut&&!ou){reveilSon();fn()}};l.push(b);return b};
  A.toiles.forEach((t,i)=>{if(!t.g.visible)return;const j=t.joueur,q=A.zone(i),nom=j&&NOM_TETE[j.tete];if(!j){z('neuf','Nouveau joueur',q.toile,()=>creer(i));return}
    z('jouer',`${nom}, ${j.mode}, ${peints(j)} lieux repeints sur ${NOMS.length}`,q.toile,()=>entre(i));z('jette','Effacer la partie : '+nom,q.bac,()=>jette(i))});
  if(A.elle){const{x,y,t}=A.elle,b=z('elle','La petite peintre',[x-t*.24,y-t,t*.48,t],()=>mime(SALUTS[Math.random()*SALUTS.length|0]));b.tabIndex=-1}
  $('joueurs').replaceChildren(...l)}
function montreAccueil(){const s=$('accueil').style,g=grande,pose=(e,o)=>{for(const[k,v]of Object.entries(o))e.style.setProperty(k,v+'px')};$('accueil').className='pret'+(ou?' pres':'');$('joueurs').inert=!!ou;
  if(g)for(const e of[$('accueil'),$('choix')])pose(e,{'--x':g.x-g.l/2,'--y':g.y-.375*g.l,'--l':g.l,'--t':.75*g.l,'--u':g.l/380});
  $('tetes').hidden=ou!=='tete';$('choix').hidden=ou!=='age';$('choix').classList.toggle('toile',ou==='age');$('efface').hidden=ou!=='efface';$('retour').hidden=!/tete|age|efface/.test(ou)}
// la toile vient devant nous, le reste se fond dans l'eau
const dePres=quoi=>{const debout=L<H*.95,o=quoi==='efface'?(debout?A.tenue(L/2,.44*H,Math.min(.74*L,.42*H),3.4):A.tenue(L/2,.43*H,Math.min(.62*H,.4*L),3.4)):debout?A.tenue(L/2,.53*H,Math.min(.92*L,.56*H),3.4):A.tenue(L/2,.57*H,Math.min(.93*H,.7*L),3.4);return Object.assign(o,{quoi})};
const flou=(k,plus)=>art.regard(k>0?{ouvre:1,voile:.5*k,sans:0,marge:0,net:4.6,...plus}:null);
const glisseToile=(k)=>{A.pose(place,A.places[place],grande,k);flou(k)};
async function approche(i,quoi){ou='part';place=i;grande=dePres(quoi);montreAccueil();await tween(doux?.01:.7,k=>glisseToile(elan(k)))}
async function recule(){ou='part';montreAccueil();await tween(doux?.01:.55,k=>glisseToile(1-elan(k)));grande=null;ou='';montreAccueil()}
// une image s'efface sur la suivante, sans passer par le blanc
function fondu(change,d=.5){const c=$('fondu');image();c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);c.hidden=false;c.style.transition='none';c.style.opacity=1;change();image();c.getBoundingClientRect();c.style.transition=`opacity ${d}s`;c.style.opacity=0;setTimeout(()=>{c.hidden=true},d*1000+80)}
// la toile grandit jusqu'à ce que l'île peinte tombe juste sur l'île vue de haut (g : ses deux points à l'écran)
const plonge=g=>{const[a,b]=surToile,l=(g[1][0]-g[0][0])/(b[0]-a[0]);return A.tenue(g[0][0]-a[0]*l,g[0][1]-a[1]*l,l,3)};
async function entre(i){const j=A.toiles[i].joueur;note(G[5],0,.1,.6);note(G[7],.12,.08,.8);A.toiles[i].saut=1;ou='part';place=i;montreAccueil();
  if(!Object.keys(j.pris).length){grande=dePres('toile');await tween(doux?.01:.7,k=>glisseToile(elan(k)));await dors();charge(j);arrive();return} // rien de ramassé encore : l'histoire reprend du début
  if(!doux){Object.assign(f,{x:j.x??LIEUX.depart[0],z:j.z??LIEUX.depart[1]});f.y=marcheY(f.x,f.z);cam.large=1;cam.fin=+!!j.fait.fin;cadre(0,true);const g=AXE();vueAccueil();grande=plonge(g);await tween(.85,k=>glisseToile(k*elan(k)))}
  fondu(()=>{charge(j);if(!doux&&!E.actif){cam.large=carteK=1;cadre(0,true)}})}
// de la partie à l'accueil : on prend de la hauteur, et l'île redevient un tableau
async function rentre(){if(debut||!moi)return;reveilSon();const i=moi.place,saute=doux||(arr&&arr.t<VUE)||E.actif;if(!occupe)sauve();jeton++;anims.clear();occupe=true;va0();carte=false;carteK=0;propose(false);$('sac').hidden=true;$('bulle').style.opacity=0;bulleT=0;for(const e of document.querySelectorAll('.piste,.rond'))e.remove();document.body.classList.add('cine');
  if(!saute){art.regard(null);const g=cam.large;await tween(.7-.6*g,k=>cam.large=g+(1-g)*elan(k))}
  const g=AXE();fondu(()=>{accueil();if(!saute){ou='part';place=i;grande=plonge(g);montreAccueil();glisseToile(1)}});if(!saute)await recule()}
// une nouvelle partie : sa bête, puis sa difficulté ; elle ferme les yeux, et les rouvre sur l'île
async function creer(i){note(G[4],0,.08,.5);A.toiles[i].appel=false;A.blanche(i,false);await approche(i,'toile');choisitTete()}
function choisitTete(){const l=Object.keys(TETES);ou='tete';montreAccueil();$('tetes').replaceChildren($('tetes').firstElementChild,...l.map((n,k)=>{const b=document.createElement('button');b.innerHTML=TETE[n];b.setAttribute('aria-label',NOM_TETE[n]);b.style.setProperty('--k',k);b.disabled=joueurs.some(j=>j.tete===n);
  b.onclick=async()=>{if(ou!=='tete')return;reveilSon();note(G[3+k%5],0,.08,.4);note(G[5+k%5],.10,.08,.6);tete=n;ou='part';montreAccueil();const t=A.toiles[place];A.coiffe(place,n);t.haut=0;await tween(.4,k=>{t.haut=1-(1-k)**2*(1-2.4*k)});ou='age';choisit(null);montreAccueil()};return b}))}
const dors=()=>tween(doux?.01:.55,k=>flou(1,{ouvre:1.05*(1-elan(k))}));
async function commence(m){if(ou!=='age')return;ou='part';montreAccueil();A.toiles[place].saut=1;await dors();nouveau(m)}
function nouveau(m){const j={id:1+Math.max(0,...joueurs.map(j=>j.id)),place,tete,mode:m,sac:[],pris:{},fait:{}};joueurs.push(j);charge(j);sauve();arrive()}
// effacer une partie : on la regarde une dernière fois, puis l'eau l'emporte
async function jette(i){note(G[2],0,.08,.5);A.toiles[i].ouvre=1;await approche(i,'efface');ou='efface';montreAccueil();$('garde').focus({preventScroll:true})}
$('garde').onclick=async()=>{if(ou!=='efface')return;reveilSon();note(G[5],0,.1,.6);const t=A.toiles[place];t.saut=1;t.ouvre=0;await recule()};
$('oui').onclick=async()=>{if(ou!=='efface')return;reveilSon();SON.eau();const t=A.toiles[place],j=t.joueur;joueurs=joueurs.filter(k=>k!==j);range();ou='part';montreAccueil();t.ouvre=0;
  await tween(1.1,k=>{t.haut=1-lisse(0,.4,k);A.peinte(place,1-lisse(.1,1,k))});t.joueur=null;A.coiffe(place,null);A.blanche(place);await recule();if(ile===j||j.place>=PLACES||!joueurs.length)fondu(accueil,.8);else zones()};
$('retour').onclick=async()=>{reveilSon();if(ou==='efface')$('garde').click();else if(ou==='age'){ou='part';montreAccueil();const t=A.toiles[place];await tween(.25,k=>{t.haut=1-k});A.coiffe(place,null);choisitTete()}else if(ou==='tete'){A.toiles[place].appel=!joueurs.length;A.blanche(place);await recule()}};
$('maison').onclick=$('encore').onclick=()=>rentre();
// le bouton retour du téléphone : ce qui est ouvert se referme, puis l'accueil, puis on sort du jeu (faux : rien à fermer)
self.arriere=()=>{if(!$('reglages').hidden)reglages(false);else if(debut){if(!ou)return false;$('retour').click()}else if(carte)$('carte').click();else rentre();return true};
// l'accueil vit : le vent dans l'herbe, les bêtes qui regardent autour d'elles, la petite peintre qui s'occupe
const SALUTS=['salue','danse','admire','etoile','soleil','cherche','jongle'];let salut=0;
function veille(dt){if(!ou&&(salut-=dt)<0){F.mime(SALUTS[Math.random()*3|0]);salut=11+9*Math.random()}f.regard=.55*Math.sin(temps*.5)*lisse(.1,.6,Math.sin(temps*.23));F.anime(dt,f);A.anime(temps,dt);anime(dt);W.habite(temps,n=>vifs[n]||0,1,60,camera.position)}

// ---- caméra -------------------------------------------------------------------------------
let L=0,H=0,K=1,dpr=Math.min(2,devicePixelRatio||1);const cam={vx:0,vz:0,x:0,y:0,z:0,p:.4,v:0,fin:0,large:0,pres:0,vers:null,loupe:0,recul:0}; // recul : pour voir toute la baie ; vers : un autre endroit que l'héroïne ; loupe : de plus près
const derniere={x:0,y:0,z:0,d:1,p:0}; // le dernier cadrage du jeu : la fin reprend de là
let dprA=dpr; // l'accueil montre toute l'île : il a sa propre finesse
function taille(l=innerWidth,h=innerHeight,q=debut?dprA:dpr,k=Math.max(1,Math.min(1.7,Math.min(l,h)/420))){L=l;H=h;K=k;rendu.setPixelRatio(q);rendu.setSize(L,H,false);camera.aspect=L/H;art.taille(L,H,q,debut?12:92,K)}
const aVitrail=()=>!fait.optique&&!manque('optique').length&&pres('optique',3.6);
const aMiroirs=()=>!fait.miroirs&&poseMiroir()&&pres('miroirs',6);
const papier={x:0,y:0,a:0,b:0,c:0},plan=(n,dz=0)=>{const p=v3(LIEUX[n][0],LIEUX[n][1]+dz);return{x:p.x,y:p.y,z:p.z}},PLAN={champis:plan('champis',.6),lucioles:plan('lucioles',1.4),miroirs:plan('miroirs',1.5),rochers:plan('rochers',1.6),baie:{x:-50.9,y:0,z:70.6},optique:{x:LIEUX.optique[0],y:sol(...LIEUX.optique)+1.4,z:LIEUX.optique[1]+1.6}}; // un jeu étalé reste tout entier à l'écran, où qu'elle soit
function cadre(dt,sec){
  if(arr&&arr.t<VUE){sesYeux(arr.t);return}
  if(E.actif){E.cadre();return}
  // elle suit l'héroïne, monte un peu dans la forêt, et recule pour montrer toute l'île quand la couleur revient
const o=cam.vers||(enMer?PLAN.baie:jeuSuite?.id==='champis'?PLAN.champis:ronde?PLAN.lucioles:aMiroirs()?PLAN.miroirs:aVitrail()?PLAN.optique:!fait.rochers&&pres('rochers',4.9)?PLAN.rochers:f),k=sec?1:1-Math.exp(-dt*3.2),kv=sec?1:1-Math.exp(-dt*4),g=cam.large,fo=Math.exp(-((o.x+55)**2+(o.z-10)**2)/440);
  const co=f.route.length?f.vite*.46:0,c0=f.route[0],cd=c0?Math.hypot(c0.x-f.x,c0.y-f.z)||1:1;
  cam.vx+=((c0?(c0.x-f.x)/cd*co:0)-cam.vx)*kv;cam.vz+=((c0?(c0.y-f.z)/cd*co:0)-cam.vz)*kv; // devance la marche, pour voir où l'on va
  cam.x+=(o.x+cam.vx-cam.x)*k;cam.y+=(o.y+1.5-cam.y)*k;cam.z+=(o.z+cam.vz-1.6-cam.z)*k;const pr=haut()&&!cam.vers&&!aVitrail()?Math.exp(-((f.x-LIEUX.phare[0])**2+(f.z-LIEUX.phare[1])**2)/220):0;cam.v+=(pr-cam.v)*k;cam.p+=(.40+.20*fo-.17*pr+(aMiroirs()?.32:enMer?.45:0)-cam.p)*(sec?1:1-Math.exp(-dt*1.2));
  const vf=camera.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*L/(H-70)),d0=Math.max(5.35/Math.tan(hf/2)+2,14/2/Math.tan(vf/2)+1.5),dl=Math.max(89/Math.tan(hf/2),100/Math.tan(vf/2)),dn=(d0+(dl-d0)*g)*(1+cam.recul*(1-g)),d=dn*(1-.52*cam.pres);
  cam.recul+=((enMer&&!cam.vers?Math.max(0,(15/2/Math.tan(hf/2)+2)/d0-1):0)-cam.recul)*(sec?1:1-Math.exp(-dt*2.6));cam.pres+=((enMer?0:F.joue?mode==='grands'?1:.35:ronde?.42:aVitrail()?.78:cam.loupe)-cam.pres)*(sec?1:1-Math.exp(-dt*3));if(arr)cam.pres=cle(arr.t,REVEIL.pres); // elle mime : on s'approche pour bien la voir
  const p=cam.p-.12*cam.pres-.13*cam.fin+(.72-cam.p)*g,x=cam.x*(1-g),y=cam.y-.35*cam.pres+(cam.fin*2+cam.v*3.4*(1-.9*cam.pres)-cam.y*g*.6),z=cam.z+(-4-cam.z)*g;
  camera.position.set(x-1.1*(1-g),y+d*Math.sin(p),z+d*Math.cos(p));camera.lookAt(x,y,z);Object.assign(derniere,{x,y,z,d,p});
  camera.setViewOffset(L,H-70,0,0,L,H);camera.updateMatrixWorld();
  // la matière de la peinture suit le sol : on reporte à l'écran le déplacement de la caméra
  if(!sec){const F=(H-70)/2/Math.tan(vf/2)/d/K;papier.x-=(x-papier.a)*F;papier.y-=((y-papier.b)*Math.cos(p)-(z-papier.c)*Math.sin(p))*F}papier.a=x;papier.b=y;papier.c=z;art.glisse(papier.x,papier.y);
  art.portee(dn*1.55);U.loin.value.set(dn*1.55+(95-dn*1.55)*cam.fin*(1-g),dn*3.5+(340-dn*3.5)*cam.fin*(1-g));W.suit(o.x*(1-g)+0*g,(o.z-4)*(1-g)-2*g,1+4.3*g);W.tri(cam.x*(1-g),z,1+4*g,camera.position.x,camera.position.z);W.ciel.position.copy(camera.position).setY(0);}


// au repos, elle regarde l'objet utile le plus proche, puis se tourne vers nous
let calme=0;function regarde(dt){
  if(f.route.length||occupe||f.joie){calme=0;f.regard=0;return}calme+=dt;
  if(calme>2.2&&calme-dt<=2.2)f.capV=.15;
  let m=3.6,r=0;for(const h of LX)if(h.si()&&!h.eau&&!h.direct&&!h.mec&&(h.id!=='phare'||haut())){const p=h.p(),d=Math.hypot(p.x-f.x,p.z-f.z);if(d<m&&Math.abs(p.y-f.y)<2.5){m=d;const a=Math.atan2(p.x-f.x,p.z-f.z)-f.cap;r=Math.atan2(Math.sin(a),Math.cos(a))}}
  f.regard=Math.max(-.85,Math.min(.85,r))}

// ---- boucle -----------------------------------------------------------------------------------
function avance(dt){
  temps+=dt;U.temps.value=temps;repos+=dt;
  for(const a of[...anims]){a.t+=dt;const k=Math.min(1,a.t/a.d);a.fn(k);if(k>=1){anims.delete(a);a.ok(true)}}
  if(E.actif){const o=E.ou;E.avance(dt);cam.vers=o;anime(dt);W.habite(temps,n=>vifs[n]||0,o.x,o.z,camera.position);W.tourneFeux(-.12+.5*Math.sin(temps*.45));derive(dt);cadre(dt);E.veille(temps,!fait.gardien);sonne(dt);return}
  E.veille(temps,!fait.gardien&&!debut);
  if(debut){veille(dt);W.tourneFeux(-.12+.5*Math.sin(temps*.45));derive(dt);sonne(dt);return}
  if(f.route.length){
    // elle prend son élan, puis ralentit en arrivant ; le reste d'un pas continue sur le segment suivant
    const but=Math.min(6.6,1+Math.sqrt(18*Math.max(0,f.reste)));f.vite=but<f.vite?but:f.vite+(but-f.vite)*(1-Math.exp(-dt*5));let v=f.vite*dt;
    while(v>0&&f.route.length){const c=f.route[0],dx=c.x-f.x,dz=c.y-f.z,d=Math.hypot(dx,dz),p=Math.min(v,d);if(d>.004){f.capV=Math.atan2(dx,dz);f.x+=dx/d*p;f.z+=dz/d*p}v-=p;f.reste-=p;if(d-p<1e-4)f.route.shift()}
    f.y=hauteur();if(!f.route.length){const a=f.arrive;f.arrive=null;a?.(true)}}
  else f.vite*=Math.exp(-dt*14);
  f.marche+=(lisse(0,2.6,f.vite)-f.marche)*(1-Math.exp(-dt*14));
  let e=((f.capV-f.cap+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;f.cap+=e*(1-Math.exp(-dt*11));
  regarde(dt);if(arr)seReveille(dt);F.g.position.set(f.x,f.y,f.z);F.g.rotation.y=f.cap;F.anime(dt,f);
  if(!pris.seau&&!occupe){const[x,z]=LIEUX.seau;O.seau.position.set(x+.12*Math.sin(temps*.5),-.13+.05*Math.sin(temps*1.6),z);O.seau.rotation.set(.16*Math.sin(temps*1.2),temps*.15,.14*Math.sin(temps*1.5+1))}
  if(!fait.lanterne&&!occupe){const[x,z]=LIEUX.lanterne;O.lanterne.position.set(x+.1*Math.sin(temps*.4),-.12+.04*Math.sin(temps*1.4),z);O.lanterne.rotation.set(.2*Math.sin(temps),temps*.1,.22)}
  if(!occupe&&!carte&&!debut&&!ronde&&!fait.fin&&!f.route.length){ // petits : elle dit d'elle-même ce qu'elle cherche ; grands : une aide seulement pendant la plage
    if(mode==='grands'&&!tuto()&&repos>12){const h=LX.filter(h=>h.voeu&&h.si()&&loin(h)<7&&!h.direct).sort((a,b)=>loin(a)-loin(b))[0];if(h){repos=0;cible=h.id;pense(...h.voeu());cible=null}}
    if(tuto()?repos>3.4:mode==='petits'&&repos>6){const h=dispo()[0];repos=0;indique();if(h){const v=h.veut&&h.veut()&&!h.icone?[signeDe(h.veut())]:[signe(h)];cible=h.eau?'seau':h.id;montre(...v);cible=null}}}
  suisDoigt(dt);suisCarte(dt);suisAccord(dt);anime(dt);W.habite(temps,n=>vifs[n]||0,f.x,f.z,camera.position);W.tourneFeux(-.12+.5*Math.sin(temps*.45));derive(dt);
  cadre(dt);sonne(dt);
  if(bulleT>0){bulleT-=dt;if(bulleT<=0)$('bulle').style.opacity=0}
  if(bulleT>-.3){const[x,y]=ecran(V.set(f.x,f.y+2.6,f.z).clone()),w=$('bulle').offsetWidth;$('bulle').style.transform=`translate(${Math.max(8,Math.min(L-w-8,x-w/2))}px,${Math.max(82,y-$('bulle').offsetHeight-12)}px)`}
}
const derive=dt=>W.nuages.forEach((n,i)=>{n.position.x+=dt*(.25+.1*i);if(n.position.x>130)n.position.x=-130});
const image=()=>{W.autre.suit(camera);art.peindre(scene)};
// les dessins du sac et des bulles : chaque objet, peint à l'aquarelle par la même pâte que le décor, puis détouré
const POSE={};
function icones(){const n=288,s=new T.Scene(),l=new T.DirectionalLight('#fff1d2',2.6),B=new T.Box3(),S=new T.Sphere(),blanc=new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}),R=new T.WebGLRenderTarget(n,n),px=new Uint8Array(n*n*4);l.position.set(-2,4,4);s.add(l,new T.HemisphereLight('#dfe8ff','#d8b0b8',2));
  const toile=t=>{const c=document.createElement('canvas');c.width=c.height=t;return c.getContext('2d')},d=toile(n),forme=toile(n),im=d.createImageData(n,n);
  rendu.setPixelRatio(1);rendu.setSize(n,n,false);rendu.setClearColor(0xfbf6ec,1);art.taille(n,n,1,-60,1.7);art.portee(900);camera.clearViewOffset();camera.fov=28;camera.aspect=1;camera.updateProjectionMatrix();U.loin.value.set(900,1800);
  const photo=(o,z=4.9,haut=.30,t=144)=>{const g=new T.Group();g.add(o);s.add(g);B.setFromObject(g).getBoundingSphere(S);const e=2.4/S.radius,r=2.4*(z+1.5);g.scale.setScalar(e);S.center.multiplyScalar(e);camera.position.set(S.center.x+r*.18,S.center.y+r*haut,S.center.z+r*Math.sqrt(Math.max(.05,.97-haut*haut)));camera.lookAt(S.center);camera.updateMatrixWorld();art.peindre(s);
    d.globalCompositeOperation='copy';d.drawImage(cv,0,0,n,n);
    // la silhouette exacte, pour découper la feuille un peu plus large que l'objet
    s.overrideMaterial=blanc;rendu.setClearColor(0,0);rendu.setRenderTarget(R);rendu.clear();rendu.render(s,camera);rendu.readRenderTargetPixels(R,0,0,n,n,px);rendu.setRenderTarget(null);rendu.setClearColor(0xfbf6ec,1);s.overrideMaterial=null;s.remove(g);
    let g0=n,g1=0,h0=n,h1=0;for(let i=0;i<n*n;i++){const a=i%n,b=n-1-(i/n|0),v=px[i*4+3];im.data[(b*n+a)*4+3]=v;if(v){g0=Math.min(g0,a);g1=Math.max(g1,a);h0=Math.min(h0,b);h1=Math.max(h1,b)}}
    forme.putImageData(im,0,0);const w=Math.max(g1-g0,h1-h0,20)*1.12,bord=w*.035,m=toile(n);for(let a=0;a<16;a++)m.drawImage(forme.canvas,Math.cos(a*Math.PI/8)*bord,Math.sin(a*Math.PI/8)*bord);m.drawImage(forme.canvas,0,0);
    d.globalCompositeOperation='destination-in';d.drawImage(m.canvas,0,0);
    const c=toile(t);c.drawImage(d.canvas,(g0+g1-w)/2,(h0+h1-w)/2,w,w,0,0,t,t);return`<img alt="" draggable="false" src="${c.canvas.toDataURL()}">`};
  for(const id in NOM)ICONE[id]=photo(objet(id));ICONE.palette=photo(objet('palette'));for(const n in TETES)TETE[n]=photo(objet('tete-'+n),4.9,.10,220);
  // les deux façons de jouer : elle pense à ce qu'elle cherche, ou elle hausse les épaules
  for(const[m,n,t]of[['petits','cherche',.75],['grands','doute',1.1]]){F.mime(n);for(let i=0;i<t*30;i++)F.anime(1/30,f);F.g.position.set(0,0,0);F.g.rotation.y=m==='petits'?.35:.12;POSE[m]=photo(F.g,5.2,.10,288);scene.add(F.g)}F.mime(null);
  // les boutons : du papier cerné au crayon, et des lavis peints par la même pâte
  {const plat=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial()),lavis=(c,bord)=>{plat.material.color.set(c);s.add(plat);camera.position.set(0,0,9);camera.lookAt(0,0,0);camera.updateMatrixWorld();art.peindre(s);s.remove(plat);const t=toile(n);t.drawImage(cv,0,0,n,n);return Object.assign(t.canvas,{bord})},eau=lavis('#7fc6d6','#2f8aa6'),rouge=lavis('#d8453a','#8f1f1f'),pose=(n,...a)=>document.documentElement.style.setProperty('--'+n,etiquette(...a));
    pose('p-bouton',52,52,{graine:1});pose('p-bouton2',52,52,{graine:4});pose('p-appuye',52,52,{graine:4,lavis:eau});pose('p-garde',190,60,{graine:2,lavis:eau});pose('p-oui',190,60,{graine:7,lavis:rouge});pose('p-feuille',420,160,{graine:5,coins:.20,trait:2.2});pose('p-reglages',300,216,{graine:9,coins:.13,trait:2.2});pose('p-carton',196,190,{graine:3,coins:.15});pose('p-choisi',196,190,{graine:3,coins:.15,lavis:eau});plat.geometry.dispose();plat.material.dispose()}
  // les cibles, prises dans le décor lui-même
  const M={...P.modeles,puits:W.puits,moulin:W.moulins[0],seau:O.seau,lanterne:O.lanterne,pousse:germe,poisson:objet('poisson'),phare:W.phare,cercle:W.autel};
  P.terriers[0].joue(.5);P.creux(1);P.rochers.pose([1,0,0,0,0]);{const q=P.bouquet[3];q.ouvre(1);q.co.visible=q.g.visible=true;q.g.scale.setScalar(1);M.lucioles=q.g}
  const vies=U.vies.value.slice();U.vies.value.fill(99); // le phare, lui, dort encore : on le dessine en couleur
  M.ilot=W.barque;M.barque=new T.Group();for(const q of[W.barque,P.modeles.barque]){const k=q.clone(true);k.position.set(0,0,0);M.barque.add(k)}
  for(const id in M){const o=M[id].clone(true);o.position.set(0,0,0);const caches=[];o.traverse(q=>{q.frustumCulled=false;if(!q.visible)caches.push(q)});for(const q of caches)q.removeFromParent();DESSIN[id]=photo(o,id==='phare'?3.6:4.4,/etoileMer|terriers|nenuphars|cadran|barque|ilot|recif/.test(id)?.80:.30);}
  for(const id of['terriers','conques','creux','grotte','lucioles','herisson','vase','optique'])ICONE['@'+id]=DESSIN[id];ICONE['@barque']=DESSIN.ilot;
  P.terriers[0].joue(0);U.vies.value.set(vies);
  for(const b of $('choix').children)b.firstElementChild.innerHTML=POSE[b.dataset.mode]+`<i>${b.dataset.mode==='petits'?DESSIN.etoileMer:ICONE.question}</i>`;
  ICONE.salee=`<span class="barre">${ICONE.seauplein}</span>`;R.dispose();blanc.dispose();camera.fov=46;taille()}

// ---- l'arrivée ------------------------------------------------------------------------------
// Ses yeux s'ouvrent, flous, sur la barque échouée ; elle tourne la tête : l'île n'a plus de couleurs. Puis on la voit,
// assise dans le sable. Elle se frotte l'œil, regarde autour d'elle, se relève et se demande où elles sont passées.
// ---- la fin : le gardien du phare (fin.js) -----------------------------------------------------
const E=fin({scene,camera,art,W,F,f,P,doux,tween,pause,page,note,G,SON,ecran,rond,sauve,sol:marcheY,L:()=>L,H:()=>H,bulle,ICONE,
  // l'île d'en face, encore au crayon, pour une bulle
  dessinIle:()=>S('<path d="M5 45Q7 31 15 27Q20 14 27 25Q31 33 38 33Q48 32 55 45Q30 50 5 45z" fill="#fff"/><path d="M16 27V12h6v13M15 12l4-6 4 6M36 34q-3-7 3-8q6 1 3 8M46 37q-3-6 2-7q5 1 3 9M10 41q8-3 14-1M30 43q9-3 18 0" stroke-width="1.8"/>'),
  placeBulle(p,dt){if(bulleT<=0)return;bulleT-=dt;if(bulleT<=0){$('bulle').style.opacity=0;return}const[x,y]=ecran(p),w=$('bulle').offsetWidth;$('bulle').style.transform=`translate(${Math.max(8,Math.min(L-w-8,x-w/2))}px,${Math.max(82,y-$('bulle').offsetHeight-12)}px)`},
  tais(){bulleT=0;$('bulle').style.opacity=0},barque:(x,z,c)=>Object.assign(bat,{x,z,cap:c}),auPort:()=>P.bateau(bat.x,bat.z,bat.cap),encore:()=>{$('encore').hidden=false},
  // photographie une vue de l'île sur une toile carrée
  cliche(c,cadre){art.regard(null);taille(640,640,1,1);cadre();image();c.getContext('2d').drawImage(cv,0,0,c.width,c.height);taille()},fait:()=>fait,zik:()=>zik?.reviens(),
  vue:()=>{const v=derniere,vf=23*Math.PI/180,hf=Math.atan(Math.tan(vf)*L/(H-70));return{x:v.x,y:v.y,z:v.z,p:v.p,a:Math.atan2(-1.1,v.d*Math.cos(v.p)),l:v.d*Math.tan(hf),h:v.d*Math.tan(vf),bas:92,leve:70}}});

let arr=null,dejaVu=false; // arr : {t} tant que l'arrivée se joue
const cle=(t,K)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const[a,u]=K[i],[b,v]=K[i+1]||K[i];return b>a?u+(v-u)*lisse(a,b,t):u};
const VUE=7.6,DEBOUT=11.2; // on quitte ses yeux ; elle est debout
const REVEIL={ // [moment, valeur], adouci entre deux
  ouvre:[[.4,0],[1.1,.17],[1.5,.15],[1.7,0],[1.9,0],[2.6,.44],[2.9,.44],[3.02,.03],[3.1,.03],[3.8,1.05],[4.6,1.05],[4.95,.36],[5.4,1.05],[7.15,1.05],[7.35,0],[7.75,0],[8.35,1.05]],
  voile:[[1.1,1],[1.9,.8],[2.9,.38],[3.1,.42],[3.9,0],[4.5,0],[4.95,.25],[5.5,0]],
  cap:[[4.2,2.50],[5.6,-.02]],hausse:[[3.0,-.03],[4.2,.0],[5.0,-.05],[6.0,-.06],[7.2,.05]],roule:[[1.2,.42],[3.8,.10],[4.8,0]],
  x:[[4.2,.35],[5.4,2.6]],y:[[1.9,.40],[3.8,.62],[5.4,1.0]],z:[[4.2,78.5],[5.4,78]],champ:[[4.3,58],[5.5,50],[7.2,36]],
  pres:[[VUE,.95],[10.2,.80],[DEBOUT,.1],[11.6,0]],frotte:[[8.9,1],[9.2,0]],regard:[[9.1,0],[9.4,.8],[9.9,.8],[10.2,-.4],[10.6,0]],assise:[[10.2,1],[DEBOUT,0]],tour:[[10.1,1.4],[11.1,.25]]};
const bottes=F.bottes;bottes.visible=false;bottes.scale.setScalar(1.45);bottes.rotation.y=Math.PI;scene.add(bottes);
const EULER=new T.Euler();
function sesYeux(t){const r=n=>cle(t,REVEIL[n]),c=camera,x=r('x'),z=r('z'),e=lisse(4.4,5.4,t);
  c.clearViewOffset();c.near=.12;c.fov=r('champ');c.aspect=L/H;
  c.position.set(x,sol(x,z)+r('y')+.012*Math.sin(t*2.1),z);c.quaternion.setFromEuler(EULER.set(r('hausse')+.006*Math.sin(t*1.7),r('cap')+.010*Math.sin(t*1.1),r('roule'),'YXZ'));c.updateProjectionMatrix();c.updateMatrixWorld();
  bottes.visible=t>4.4;bottes.position.set(x,sol(x,z-1.6)+.20,z-1.0);bottes.children.forEach((o,i)=>{o.rotation.set(-1.60,0,(i?-1:1)*(.10+.07*Math.sin(t*7)));o.children[0].rotation.x=.05;o.children[0].children[0].rotation.x=-.10});
  art.regard({ouvre:r('ouvre'),voile:r('voile'),sans:1});art.portee(60+240*e);art.glisse(0,0);U.loin.value.set(60+190*e,140+360*e);W.suit(x,z-9*e,1+1.2*e);W.tri(x,z,1,x,z,1+5*e);W.ciel.position.copy(c.position).setY(0)}
function seReveille(dt){const a=arr.t,t=arr.t+=dt,r=n=>cle(t,REVEIL[n]);
  if(t<VUE){F.g.visible=false;return}
  if(a<VUE){F.g.visible=true;bottes.visible=false;f.assise=1;camera.near=4;camera.fov=46;camera.updateProjectionMatrix();cadre(0,true)}
  art.regard({ouvre:r('ouvre'),voile:0,sans:0,marge:0});f.assise=r('assise');f.frotte=r('frotte');f.regard=r('regard');f.cap=f.capV=r('tour');f.humeur=t<9.15?'ferme':t<13?'surprise':'';
  if(a<10.75&&t>=10.75){bulle('quoi',ICONE.palette+ICONE.question,4.6);note(G[4],0,.10,.5);note(G[7],.16,.10,.9)}
  if(t>=11.6)finArrivee()}
function arrive(){arr={t:doux?VUE-.001:0};occupe=true;f.regard=0;document.body.classList.add('cine');if(!doux)sesYeux(0)}
function passe(){if(!dejaVu)return;if(arr.t<VUE)arr.t=VUE-.001;else arr.t=Math.max(arr.t,10.2)}
function quitteArrivee(){arr=null;f.assise=f.frotte=0;f.humeur='';F.g.visible=true;bottes.visible=false;art.regard(null);camera.near=4;camera.fov=46;camera.updateProjectionMatrix();document.body.classList.remove('cine')}
function finArrivee(){quitteArrivee();dejaVu=true;occupe=false;repos=0;sauve()}

// ---- la partie est gardée sur l'appareil, et quand la page est mise à jour --------------------------
const CLE='ile-au-crayon-joueurs',AVANT='ile-au-crayon'; // AVANT : la partie unique des premières versions, reprise par le premier joueur
const lis=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},coffre=()=>({v:4,vu:dejaVu,moi:moi?.id,joueurs:joueurs.map(({vue,...j})=>j)});
function range(){const c=coffre();try{localStorage.setItem(CLE,JSON.stringify(c))}catch{}self.claude?.hot?.snapshot?.(coffre)}
function sauve(){if(debut||!moi)return;Object.assign(moi,{mode,sac:[...sac],pris:{...pris},fait:JSON.parse(JSON.stringify(fait)),x:enMer?LIEUX.ponton[0]:perche?auPied().x:saut<0?f.x:LIEUX.nenuphars[0],z:enMer?LIEUX.ponton[1]:perche?auPied().z:saut<0?f.z:LIEUX.nenuphars[1]+.9,quand:Date.now()});range()}
// d : ce que la page tenait quand elle a été mise à jour en cours de jeu ; sinon, ce que garde l'appareil
function retrouve(d){const seul=(g,m)=>({joueurs:[{...g,id:1,tete:'chat'}],moi:m}),a=lis(AVANT),c=d?.v===4?d:d?.v===3?seul(d,1):lis(CLE)||(a?.v===3?seul(a):{joueurs:[]});
  joueurs=c.joueurs.filter(j=>TETES[j.tete]&&j.fait&&j.sac);dejaVu=!!c.vu;return d&&joueurs.find(j=>j.id===c.moi)}
// une partie commencée avant que ces énigmes existent : elle retrouve ce qu'elle avait déjà donné
function rends(){if(fait.fin&&!fait.couleurs)delete fait.fin; // une partie finie avant les couleurs du phare : il reste à les accorder
  if(!fait.couleurs)delete fait['couleurs:prisme']; // quittées en chemin, les couleurs se reprennent du début
  for(const[o,id]of[['pelote','chat'],['cerfvolant','vent'],['rame','nenuphars'],['lentille','ilot'],['cristal','etoiles'],['prisme','prisme']])if(fait[id]&&!sac.includes(o)&&sert(o))sac.push(o);if(!sert('lampe'))sac=sac.filter(i=>i!=='lampe')}
// peuple : l'île et l'héroïne dans l'état de la partie ; charge : et on se met à jouer
function peuple(e){E.quitte();ile=e;A.G.visible=false;P.optique.g.visible=true;F.mime(null);F.devinee(true);F.g.scale.setScalar(F.TAILLE);quitteArrivee();jeton++;for(const e of document.querySelectorAll('.piste,.rond'))e.remove();anims.clear();f.arrive=null;f.route=[];Object.assign(f,{x:e.x??LIEUX.depart[0],z:e.z??LIEUX.depart[1],capV:.35,vite:0,monte:0,geste:0,joie:0});f.y=marcheY(f.x,f.z);occupe=false;echecs=0;repos=0;doutes={};
  sac=e.sac.filter(i=>NOM[i]);pris={...e.pris};fait={...e.fait};rends();F.peins(teintes());choisi=null;enMain(null);for(const k in O)O[k].visible=!pris[k];fait.tirage??=1+Math.floor(Math.random()*9973);jeuSuite=ronde=accord=null;U.lavis.value.w=0;P.faisceau(null,null,0);air=[];saut=-1;perche=false;cam.large=cam.loupe=0;cam.vers=null;for(const n of NOMS){const v=eveille(n)?1:0;vifs[n]=v;eveil(n,v?99:0)}if(fait.etoileMer&&!vifs.plage){vifs.plage=.4;eveil('plage',16)}
  dresse();const s=fait.fin?1:0;W.soir(s);W.teinteNuages(s);W.feu(s||(fait.phare?.55:0));W.loin(s*.8);W.autre.eveille(+!!fait.adieu);W.autre.feu(+!!fait.adieu);cam.fin=s;carte=false;carteK=0}
function charge(e){moi=joueurs.includes(e)?e:moi;if(debut){debut=false;ou='';grande=null;taille()}peuple(e);if(e.mode)choisit(e.mode);const s=!!fait.fin;$('encore').hidden=!fait.adieu;oeil();$('carte').hidden=false;$('carte').setAttribute('aria-pressed',false);$('choix').hidden=true;$('choix').classList.remove('toile');$('maison').hidden=$('son').hidden=false;$('son').classList.remove('accueil');$('accueil').className=$('accueil').classList.contains('pret')?'pret pres parti':'parti';$('sac').hidden=s;$('sac').replaceChildren();montreSac();cadre(0,true);if(fait.adieu)E.repose();else if(s)E.joue(+!!fait.gardien)} // une partie finie avant le gardien du phare voit la suite d'elle-même

function demarre(d){
  try{taille();fait={tirage:1};dresse();mesure();icones();
    arr={t:5.6};W.loin(1);cadre(0,true);image();W.loin(0);quitteArrivee(); // toute l'île passe une fois par la carte graphique : pas d'accroc quand elle tourne la tête
    moi=retrouve(d);if(moi)charge(moi);else accueil();addEventListener('resize',()=>{taille();debut?cadreAccueil():cadre(0,true)});avance(.001);image();
    self.essai={A,fondu,entre,rentre,creer,jette,commence,ou:()=>ou,taille,MIME,ICONE,DESSIN,avance,image,art,arrive,passe,arr:()=>arr,REVEIL,vise,scene,camera,W,va,f,agir,LX,combine,choisir:i=>{choisi=i;montreSac()},ecran,U,cam,TABLEAUX,chemin,rendu,terre,sol,eveil,vifs,NOMS,dispo,charge,F,choisit,pense,RECETTES,P,signe,voie,suite:()=>jeuSuite,manque,DU,etat:()=>({sac,pris,fait,occupe,mode,moi,joueurs}),accueil,nouveau,LIEUX,bat,vogue,baie,mer:()=>enMer,accord:()=>accord,verre,amb:()=>amb,zik:()=>zik,ac:()=>ac,sonne,E};
    let a=performance.now(),lent=0,n=0,la=debut;const b=T0=>{if(self.essaiFige)return;requestAnimationFrame(b);const dt=T0-a,calme=debut&&!anims.size;if(calme&&dt<29)return; // à l'accueil, trente images par seconde suffisent tant que rien ne se déplace
      a=T0;if(la!==debut){la=debut;n=lent=0}
      // l'appareil ne suit pas : on peint un peu moins fin
      if(dt<200){lent+=dt;if(++n===(debut?25:50)){const m=lent/n,q=debut?dprA:dpr;if(m>(calme?44:18.5)&&q>1){const v=Math.max(1,q-(m>(calme?60:26)?.5:.25));if(debut)dprA=v;else dpr=v;taille();if(debut)cadreAccueil()}n=lent=0}}
      avance(Math.min(.05,dt/1000));image()};requestAnimationFrame(b);
  }catch(e){$('accueil').className='';$('etat').textContent="L'île n'a pas pu s'afficher : ce navigateur ne gère peut-être pas la 3D (WebGL 2).";console.error(e)}}
const hot=self.claude?.hot;if(hot?.ready)hot.ready(demarre);else demarre(hot?.data);
