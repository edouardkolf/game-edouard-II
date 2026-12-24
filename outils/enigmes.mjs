// Le réseau d'énigmes de l'île. Vérifie qu'il se résout sans impasse, et estime sa durée. Lancer : node outils/enigmes.mjs
// [id, lieu, nom, type, besoins, dons] ; type : O objet, C combinaison, M mécanisme, V observation faite ailleurs
export const E=[
['pl1','plage','Repêcher le seau','O',['bâton'],['seau']],
['pl2','plage',"Arroser l'étoile de mer (fin du tuto)",'O',['seau'],['rivage']],
['pl3','plage','Suivre les traces des crabes','V',['boussole'],['air des coquillages']],
['pl4','plage','Réparer la barque','C',['rivage','planche','résine','marteau'],['barque']],
['ha1','hameau','Remettre le puits en marche','C',['corde','manivelle'],[]],
['ha2','hameau','Cuire le pain','C',['farine','eau douce','bois sec'],['pain']],
['ha3','hameau',"Régler l'horloge",'V',['heure du cadran'],['chapeau','clocher']],
['ha4','hameau','Faire descendre le chat','O',['poisson'],['pelote']],
['ha5','hameau',"Ouvrir l'atelier",'C',['clé rouillée','huile'],['marteau','scie']],
['pr1','prairie','Redresser la fleur géante','O',['eau douce'],['graine']],
['pr2','prairie','Rejouer la danse des abeilles','M',['graine'],['miel','cire']],
['pr3','prairie',"Rhabiller l'épouvantail",'C',['chapeau','drap'],['clé rouillée']],
['pr4','prairie','Moissonner le blé','O',[],['blé']],
['mo1','moulins',"Recoudre l'aile",'C',['toile','aiguille','pelote'],['moulin qui tourne']],
['mo2','moulins','Remonter les engrenages','M',['moulin qui tourne','blé'],['farine']],
['mo3','moulins','Orienter les trois moulins','V',['sens du vent','moulin qui tourne'],['cerf-volant']],
['mo4','moulins',"Presser l'huile",'C',['farine','graine'],['huile']],
['la1','lac','Réveiller le canard','O',['pain'],['plume']],
['la2','lac','Pêcher au bord du lac','C',['bâton','ligne'],['lanterne','poisson']],
['la3','lac','Traverser par les nénuphars','M',[],['rame']],
['la4','lac',"Ouvrir l'écluse",'M',['manivelle','rame'],['roue à eau']],
['cr1','crique','Chatouiller le grand coquillage','O',['plume'],['perle']],
['cr2','crique',"Jouer l'air des coquillages",'V',['air des coquillages'],['grotte']],
['cr3','crique','Éclairer la grotte','O',['grotte','lampe'],['constellation','miroir']],
['cr4','crique',"Reloger le bernard-l'ermite",'O',['pot'],['boussole']],
['cr5','crique',"Ramer jusqu'à l'îlot",'M',['barque','rame'],['lentille']],
['fo1','foret','Rassurer la chouette','O',['lampe'],['œuf','chant de la chouette']],
['fo2','foret','Rejouer son chant sur les champignons','M',['chant de la chouette'],['clairière']],
['fo3','foret','Récolter la résine','C',['pot vide','miel'],['résine']],
['fo4','foret','Suivre les lucioles dans la brume','M',['clairière'],['fiole de lucioles']],
['pi1','pierres',"Poser la perle sur l'autel",'O',['perle'],['étoile']],
['pi2','pierres','Planter le cadran solaire','V',['roseau'],['heure du cadran']],
['pi3','pierres','Tourner les pierres comme les étoiles','V',['constellation','étoile'],['cristal']],
['pi4','pierres',"Faire sonner l'écho",'M',['clocher'],['sens du vent']],
['ve1','verger',"Rendre l'œuf à son nid",'O',['œuf'],['oiseau guide']],
['ve2','verger','Faire mûrir le pommier','C',['eau douce','fiole de lucioles'],['pomme']],
['ve3','verger','Réparer la roue de la cascade','C',['roue à eau','scie'],['planche']],
['ve4','verger','Réveiller le hérisson','O',['pomme'],['chemin du jardin']],
['ja1','jardin','Faire pousser la liane','C',['graine','eau douce','chemin du jardin'],['liane']],
['ja2','jardin','Équilibrer les rochers flottants','M',['liane'],['rocher haut']],
['ja3','jardin','Décrocher le prisme au cerf-volant','C',['cerf-volant','pelote','rocher haut'],['prisme']],
['ja4','jardin','Renvoyer la lumière avec le miroir','M',['miroir','liane'],['mèche']],
['ca1','cap','Faire pousser la grande tige','O',['@dix lieux','eau douce'],['tige']],
['ca2','cap','Monter la lentille du phare','M',['tige','lentille','cristal'],['optique']],
['ca3','cap','Allumer la flamme','C',['tige','huile','mèche','cire'],['flamme']],
['ca4','cap',"Accorder les couleurs de l'île",'V',['optique','flamme','prisme','oiseau guide'],['fin']],
];
// objets simplement posés dans le décor
export const POSES={'bois sec':'crique',corde:'hameau',drap:'hameau',toile:'hameau',manivelle:'moulins',pot:'hameau','pot vide':'hameau',ligne:'plage',roseau:'lac',bâton:'plage',aiguille:'prairie'};
// objets nés d'un assemblage dans le sac ; le seau se remplit au lac, aux rivières, à la cascade ou au puits (la mer ne donne que de l'eau salée)
const ASSEMBLES={lampe:['lanterne','étoile'],'eau douce':['seau']};
const POS={plage:[0,73],prairie:[37,52],crique:[-45,57],moulins:[60,18],hameau:[27,13],lac:[-12,30],foret:[-55,10],verger:[1,-22],pierres:[-46,-35],jardin:[51,-30],cap:[19,-40]};
const S={O:[60,150],C:[90,210],M:[150,330],V:[140,330]}; // secondes de réflexion et de gestes : joueur rapide, joueur qui découvre (HYPOTHÈSE à caler par un vrai test)
const id=Object.fromEntries(E.map(e=>[e[0],e])),src={};for(const e of E)for(const d of e[5])src[d]=e;
let faux=0;for(const e of E)for(const b of e[4])if(!b.startsWith('@')&&!src[b]&&!POSES[b]&&!ASSEMBLES[b])console.log('SANS SOURCE',e[0],b),faux++;
const joue=(k)=>{const a=new Set(Object.keys(POSES)),fait=new Set();let t=0,marche=0,p=POS.plage,front=[],ordre=[];
  while(fait.size<E.length){for(const[o,l]of Object.entries(ASSEMBLES))if(l.every(x=>a.has(x)))a.add(o);
    const ok=E.filter(e=>!fait.has(e[0])&&e[4].every(b=>b[0]==='@'?E.filter(x=>x[1]!=='cap').every(x=>fait.has(x[0])):a.has(b)));if(!ok.length)return{bloque:E.filter(e=>!fait.has(e[0])).map(e=>e[0]+':'+e[4].filter(b=>!a.has(b)))};
    front.push(ok.length);const d=e=>Math.hypot(POS[e[1]][0]-p[0],POS[e[1]][1]-p[1]);ok.sort((x,y)=>d(x)-d(y));const e=ok[0],m=(d(e)*1.3+22)/6.8*(k?2.2:1.25);t+=m+S[e[3]][k];marche+=m;p=POS[e[1]];fait.add(e[0]);e[5].forEach(x=>a.add(x));ordre.push(e[0])}
  return{minutes:Math.round(t/60),marche:Math.round(marche/60),front,ordre:ordre.join(' ')}};
console.log('sources manquantes',faux,'énigmes',E.length);for(const k of[0,1])console.log(['rapide','découverte'][k],JSON.stringify(joue(k)));
const croise=E.filter(e=>e[4].some(b=>(ASSEMBLES[b]||[b]).some(x=>src[x]?src[x][1]!==e[1]:POSES[x]&&POSES[x]!==e[1])));console.log('dépendent d’un autre lieu',croise.length);
const utile=new Set(E.flatMap(e=>e[4]).flatMap(b=>ASSEMBLES[b]?[b,...ASSEMBLES[b]]:[b]));console.log('jamais utilisés',E.flatMap(e=>e[5]).filter(x=>!utile.has(x)));
const N={};E.forEach(e=>N[e[1]]=(N[e[1]]||0)+1);console.log(N);
const prof={};const pr=x=>prof[x]??=1+Math.max(0,...id[x][4].flatMap(b=>ASSEMBLES[b]||[b]).map(b=>src[b]?pr(src[b][0]):0));console.log('chaîne la plus longue',Math.max(...E.map(e=>pr(e[0]))));
// déjà dans le jeu (jeu/jeu.js) ; les autres attendent la suite
const A_FAIRE=['cr2','cr3','cr5','fo2','fo4','pi3','ve2','ve4','ja2','ja3','ja4','ca2','ca4'];
const la=E.filter(e=>!A_FAIRE.includes(e[0]));for(const k of[0,1])console.log('déjà jouables',la.length,['rapide','découverte'][k],Math.round(la.reduce((s,e)=>s+S[e[3]][k],0)/60+(k?14:7)),'min');
