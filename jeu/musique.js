// La musique de fond : un seul morceau, très bas. Il passe, se tait une minute pour laisser l'île respirer, puis revient.
// Dans un lieu endormi on l'entend de loin, comme derrière une fenêtre ; elle s'ouvre quand la couleur revient.
const FICHIER=new URL('./musique-1.mp3',import.meta.url),FORT=.17,{max,min,random}=Math; // un autre morceau : un autre nom de fichier, l'ancien reste gardé sur les appareils

/* ac, sortie : le son du jeu et l'endroit où la verser
   suit(dt, o), à chaque image. o.vol : le réglage du joueur, 0 pour couper ; o.eveil : de 0 (au crayon) à 1 (en couleur) ; o.voile : mal réveillée, elle entend de loin ; o.jeu : une énigme joue ses notes */
export function musique(ac,sortie){
  const fenetre=ac.createBiquadFilter(),fond=ac.createGain();fenetre.type='lowpass';fenetre.frequency.value=1600;fenetre.Q.value=.2;fond.gain.value=0;fond.connect(fenetre).connect(sortie);
  let morceau=null,charge=false,source=null,reprise=0,attente=0,calme=0,vif=0;const dits=new WeakMap;
  const vers=(p,v,k)=>{if(Math.abs(v-(dits.get(p)??-9))<=.01*max(.001,Math.abs(v)))return;dits.set(p,v);p.setTargetAtTime(v,ac.currentTime,k)};
  // déplié en 32 kHz : assez fin pour un fond doux, un tiers de mémoire en moins
  async function apporte(){charge=true;try{const r=await fetch(FICHIER);if(!r.ok)throw Error(r.status);const d=await r.arrayBuffer();morceau=await new OfflineAudioContext(2,1,32000).decodeAudioData(d)}catch(e){console.warn('musique',e);setTimeout(()=>charge=false,20000)}}
  function lance(){const s=source=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=morceau;s.connect(g).connect(fond);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+2.5);s.start();
    s.onended=()=>{g.disconnect();if(source===s){source=null;reprise=ac.currentTime+45+45*random()}}}
  function suit(dt,{vol,eveil=0,voile=0,jeu=false}){
    if((attente-=dt)>0)return;attente=.12;const t=ac.currentTime;
    if(!vol){if(source){vers(fond.gain,0,.15);const s=source;source=null;reprise=0;s.stop(t+1)}return}
    if(!morceau){if(!charge)apporte();return}if(!source&&t>=reprise)lance();
    // les notes du jeu passent devant : elle se retire, puis revient doucement
    const creux=jeu?.14:t<calme?.45:1,g=FORT*vol*(.75+.25*eveil)*creux;vers(fond.gain,g,t<vif?.06:g<(dits.get(fond.gain)??0)?.25:1.4);
    vers(fenetre.frequency,1600*(7500/1600)**eveil*(.25)**voile,.8)}
  // cede : laisse la place pendant n secondes ; reviens : on règle son volume, il faut l'entendre
  return{suit,cede:n=>{calme=max(calme,ac.currentTime+min(6,n))},reviens:()=>{reprise=attente=0;vif=ac.currentTime+1.5},etat:()=>({pret:!!morceau,joue:!!source,niveau:fond.gain.value,fenetre:fenetre.frequency.value,reprise})}}
