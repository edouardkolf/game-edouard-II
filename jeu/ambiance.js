// La bande son : rien d'enregistré, tout est calculé.
// Tant qu'un lieu dort au crayon, on n'y entend que le vent et les vagues. Les oiseaux, les bêtes, les feuilles et les ruisseaux
// n'existent que là où la couleur est revenue : c'est la vie qui reprend. Aucun de ces sons n'est un indice.
const PI=Math.PI,sin=Math.sin,cos=Math.cos,max=Math.max,min=Math.min,TE=24000; // TE : échantillons par seconde des chants
const R=Math.random,entre=(a,b)=>a+(b-a)*R(),tire=n=>Math.floor(R()*n);
const lisse=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// les oiseaux chantent à peu près dans la gamme des énigmes : do, ré, mi, sol, la
const ton=n=>[523.3,587.3,659.3,784,880][n%5]*2**(n/5|0);

// ---- les voix ---------------------------------------------------------------------
// Chaque son se calcule par petits bouts (un « yield » après chaque syllabe) : on peut s'arrêter entre deux images, et la marche ne trébuche pas.
const voie=s=>new Float32Array(Math.ceil(s*TE));
// une syllabe sifflée. l : [moment de 0 à 1, hauteur]… ; trille : [fois par seconde, écart] ; timbre : ce qu'il y a au-dessus de la note
function siffle(d,t,dur,l,v,{att=.012,ret=.35,trille,timbre=[.06,.02]}={}){
  const n0=t*TE|0,n=dur*TE|0,a=min(.5,att/dur);let ph=R()*6,tremble=0,f=0;
  for(let i=0,k=0;i<n&&n0+i<d.length;i++){const u=i/n;
    if(i%8===0){while(k<l.length-2&&u>l[k+1][0])k++;const[p,fa]=l[k],[q,fb]=l[k+1];tremble+=(R()-.5)*.0016-tremble*.04;f=fa*(fb/fa)**lisse(p,q,u)*(1+tremble);if(trille)f*=1+trille[1]*sin(2*PI*trille[0]*i/TE)}
    ph+=2*PI*f/TE;const e=(u<a?sin(PI/2*u/a)**2:1)*(u>1-ret?cos(PI/2*(u-1+ret)/ret)**2:1);
    d[n0+i]+=v*e*(sin(ph)+timbre[0]*sin(2*ph)+timbre[1]*sin(3*ph))}
  return t+dur}
export const VOIX={
  // le merle : trois à six notes flûtées, puis un petit grelot aigu
  *merle(){const d=voie(3);let t=.02,n=9+tire(3);
    for(let i=0,N=3+tire(4);i<N&&t<2.3;i++){const q=entre(.14,.32),a=ton(n),g=R();n=max(8,min(13,n+[-2,-1,1,2,3][tire(5)]));const b=ton(n);
      t=g<.45?siffle(d,t,q,[[0,a*.965],[.22,a],[.8,a],[1,a*1.012]],.5):g<.82?siffle(d,t,q*1.25,[[0,a*.98],[.35,a],[.62,b],[1,b]],.5):siffle(d,t,q*1.4,[[0,a],[1,b]],.42,{trille:[entre(13,20),.032]});t+=entre(.03,.10);yield}
    for(let i=0,N=3+tire(5);i<N&&t<2.9;i++){const f=entre(3700,5600);t=siffle(d,t,entre(.03,.07),[[0,f],[1,f*entre(.8,1.2)]],entre(.05,.12))+entre(.01,.04)}return d},
  // le coucou : une tierce qui descend
  *coucou(){const d=voie(.75);siffle(d,.01,.17,[[0,ton(2)*.97],[.25,ton(2)],[1,ton(2)*.99]],.5,{att:.03,ret:.5,timbre:[.10,.03]});yield;siffle(d,.36,.30,[[0,ton(0)*1.01],[.3,ton(0)],[1,ton(0)*.985]],.46,{att:.035,ret:.6,timbre:[.10,.03]});return d},
  // la tourterelle : cou-COUOU-cou
  *tourterelle(){const d=voie(1.4),t={att:.05,ret:.5,timbre:[.09,.03]};siffle(d,.01,.25,[[0,500],[.4,523],[1,512]],.34,t);yield;siffle(d,.35,.54,[[0,566],[.3,592],[.8,586],[1,560]],.5,t);yield;siffle(d,1.02,.30,[[0,505],[.5,518],[1,494]],.30,t);return d},
  // la mésange : ti-tu, ti-tu, ti-tu
  *mesange(){const N=3+tire(4),d=voie(.3*N+.2),b=ton(13)*entre(.97,1.03),a=b*4/3;let t=.02;for(let i=0;i<N;i++){siffle(d,t,.085,[[0,a*1.03],[.5,a],[1,a*.97]],.34);siffle(d,t+.115,.13,[[0,b*.99],[.5,b*1.01],[1,b*.98]],.38);t+=.30;yield}return d},
  // le rouge-gorge : une cascade fine, jamais deux fois la même
  *rougegorge(){const d=voie(2.8);let t=.02;for(let i=0,N=4+tire(3);i<N&&t<2.3;i++){const g=R(),f=entre(3000,4600);
      if(g<.4)for(let k=0,M=4+tire(4),h=f*1.25;k<M;k++,h*=.92)t=siffle(d,t,.045,[[0,h*1.06],[1,h*.94]],.22)+.012;else if(g<.75)t=siffle(d,t,entre(.16,.32),[[0,f],[.5,f*entre(.92,1.1)],[1,f*entre(.9,1.05)]],.24);else t=siffle(d,t,entre(.22,.36),[[0,f*.95],[1,f*.85]],.2,{trille:[entre(24,32),.09]});
      t+=entre(.03,.13);yield}return d},
  // le pinson : il dévale, de plus en plus vite, et finit d'une pirouette
  *pinson(){const d=voie(2.2);let t=.02,p=.17,f=4300;for(let i=0;i<10;i++){siffle(d,t,min(.09,p*.7),[[0,f*1.14],[.3,f],[1,f*.82]],.2+.012*i);t+=p;p=max(.085,p*.9);f*=.965;if(i&1)yield}t=siffle(d,t+.02,.08,[[0,3000],[1,4300]],.3);siffle(d,t+.02,.17,[[0,4500],[.5,2900],[1,3500]],.3);return d},
  *moineau(){const d=voie(.42),f=entre(2700,3300);let t=siffle(d,.01,.085,[[0,f],[.35,f*1.42],[1,f*1.05]],.3,{timbre:[.2,.08]});if(R()<.45)siffle(d,t+entre(.05,.13),.075,[[0,f*1.05],[.4,f*1.35],[1,f*.95]],.24,{timbre:[.2,.08]});return d},
  // l'alouette : un ruban de petites syllabes répétées, très haut
  *alouette(){const d=voie(3.4);let t=.02;while(t<2.9){const f=entre(2900,4700),p=entre(.06,.095),g=entre(.82,1.22);for(let k=0,N=4+tire(6);k<N&&t<3.2;k++,t+=p)siffle(d,t,p*.72,[[0,f],[1,f*g]],.15*lisse(0,.4,t)*lisse(3.4,2.6,t));yield}return d},
  // la mouette, de loin : un cri qui casse et retombe
  *mouette(){const N=2+tire(3),d=voie(.62*N+.3);for(let j=0,t=.02;j<N;j++,t+=entre(.46,.60)){const n0=t*TE|0,q=entre(.34,.46),n=q*TE|0,f0=entre(.94,1.06)*(1-.03*j),v=.42*(1-.13*j);let ph=0;
      for(let i=0;i<n&&n0+i<d.length;i++){const u=i/n,f=f0*(u<.2?880+470*lisse(0,.2,u):1350-480*lisse(.25,1,u)),e=lisse(0,.12,u)*lisse(1,.55,u)*(1-.16*(.5+.5*sin(2*PI*58*i/TE)));ph+=2*PI*f/TE;let s=0;for(let k=1;k<6;k++)s+=sin(k*ph)*(.10/k+.34*Math.exp(-(((k*f-2300)/1000)**2)));d[n0+i]+=v*e*s}yield}return d},
  // l'alyte, petit crapaud des mares : une seule note de flûte
  *alyte(){const d=voie(.3),f=ton([5,6,7,7][tire(4)]);siffle(d,.01,.2,[[0,f*.985],[.2,f],[1,f*.994]],.4,{att:.022,ret:.7,timbre:[.03,.01]});return d},
  // le pic : un roulement sur du bois creux
  *pic(){const d=voie(1.1);let t=.01,p=.058;for(let i=0;i<14;i++){const v=.5*(1-.045*i)*entre(.85,1.1);for(let k=0,n0=t*TE|0;k<1300&&n0+k<d.length;k++){const s=k/TE;d[n0+k]+=v*(Math.exp(-s*190)*sin(2*PI*1040*s)+.5*Math.exp(-s*260)*sin(2*PI*1720*s)+.35*(R()*2-1)*Math.exp(-s*900))*min(1,k/14)}t+=p;p*=.975;if(i&1)yield}return d},
  // la chouette, le soir
  *chouette(){const d=voie(3.3),t={att:.09,ret:.4,timbre:[.05,.02]};siffle(d,.02,.62,[[0,760],[.4,800],[1,770]],.4,t);yield;siffle(d,1.5,.18,[[0,760],[1,775]],.2,t);yield;siffle(d,1.95,1.1,[[0,770],[.3,808],[1,755]],.4,{...t,trille:[7.5,.012]});return d}};
// pour que toutes les voix aient la même force à l'oreille (mesurées au niveau pondéré A, à travers un haut-parleur de téléphone)
const FORCE={merle:.245,coucou:.41,tourterelle:.385,mesange:.37,rougegorge:.57,pinson:.43,moineau:.6,alouette:1.06,mouette:.54,alyte:.39,pic:1.27,chouette:.39};
const FIXES=/coucou|tourterelle|pic$|chouette/; // ceux-là disent toujours la même chose : un seul exemplaire suffit
// ce qui tourne en boucle sans couture : l'eau qui glougloute, les grillons, un souffle de bruit rose, l'écume
export const BOUCLES={
  *ruisseau(){const s=6,d=voie(s),n=d.length;for(let i=0;i<520;i++){const f=340*2**(2.5*R()**1.4),q=entre(.014,.045)*(700/f)**.35,m=q*TE*3|0,n0=tire(n),v=.16*R()**2.2,g=entre(.08,.34);let ph=0;for(let k=0;k<m;k++){const u=k/m;ph+=2*PI*f*(1+g*u)/TE;d[(n0+k)%n]+=v*sin(ph)*Math.exp(-3.6*u)*min(1,k/20)*(1-u)}if(i%4===0)yield}return d},
  *grillons(){const s=8,d=voie(s),n=d.length;for(const[f,p,v,o]of[[4430,.43,.20,0],[4710,.47,.13,.21],[4180,.52,.09,.33]]){const N=Math.round(s/p);for(let i=0;i<N;i++){const t=(i+o)*s/N+.012*sin(i*7.3),w=v*(.55+.45*sin(2*PI*i/N*2+f));for(let k=0;k<3;k++){const n0=((t+k*.034)*TE|0),m=.021*TE|0;for(let j=0;j<m;j++)d[(n0+j)%n]+=w*sin(2*PI*f*j/TE)*sin(PI*j/m)**2}if(i%3===0)yield}}return d},
  *souffle(){const s=8,x=.5,d=voie(s+x),n=s*TE;let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=R()*2-1;a=.99765*a+w*.0990460;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;d[i]=(a+b+c+w*.1848)*.11;if(i%4096===0)yield}for(let i=0;i<x*TE;i++){const u=i/x/TE;d[i]=d[i]*Math.sqrt(u)+d[n+i]*Math.sqrt(1-u)}return d.slice(0,n)},
  // l'écume : des bulles qui éclatent
  *ecume(){const s=5,d=voie(s),n=d.length;for(let i=0;i<5200;i++){const f=entre(2400,8200),n0=tire(n),m=entre(18,70)|0,v=.30*R()**3;for(let k=0;k<m;k++)d[(n0+k)%n]+=v*sin(2*PI*f*k/TE)*(1-k/m)**2;if(i%80===0)yield}return d}};

// ---- qui vit où -------------------------------------------------------------------
// [voix, combien de fois par minute, force, répétitions, une toutes les…] ; la première voix est celle qui salue quand on entre
const CHANTS={plage:[['mouette',3.4,.5]],crique:[['mouette',3.4,.5],['alyte',4,.35]],cap:[['mouette',5,.6]],prairie:[['mesange',6,.5],['alouette',3.6,.6]],moulins:[['pinson',5,.55],['alouette',3,.6]],
  hameau:[['moineau',11,.5],['tourterelle',2.8,.6,3,1.75]],lac:[['alyte',14,.5],['coucou',1.3,.5,4,1.35],['mesange',2.4,.35]],foret:[['merle',7,.7],['coucou',1.6,.55,5,1.35],['pic',2,.55],['rougegorge',2.6,.5]],
  verger:[['mesange',5,.5],['rougegorge',4,.55],['pinson',3,.5]],pierres:[['alouette',5,.6],['tourterelle',1.8,.5,3,1.75]],jardin:[['rougegorge',5,.55],['merle',3,.55],['mesange',2.6,.4]]};
const LITS={feuilles:{foret:1,verger:.6,jardin:.5,hameau:.36,plage:.3,lac:.3,prairie:.34,moulins:.2},vent:{cap:.62,moulins:.6,pierres:.5,prairie:.25,crique:.2},grillons:{prairie:.55,pierres:.7,moulins:.4,hameau:.12}};
// le vent des lieux endormis : le seul bruit, avec la mer, tant que la couleur n'est pas revenue
const NU={plage:.4,crique:.45,cap:.75,prairie:.5,moulins:.65,hameau:.4,lac:.42,foret:.45,verger:.42,pierres:.65,jardin:.42};
const NUIT={foret:[['chouette',1.6,.55]],verger:[['chouette',.8,.4]],lac:[['alyte',14,.45]],crique:[['alyte',8,.4]],jardin:[['alyte',5,.3]]};

/* ac, sortie : le son du jeu et l'endroit où le verser ; lieux : {nom: [x, z, rayon]} ; salee(x,z), douce(x,z) : quelle eau y a-t-il ici ? cascade : [x, z]
   suit(dt, o), à chaque image. o.x, o.z, o.y : l'endroit que l'on regarde, et sa hauteur ; o.vie(nom) : de 0 (au crayon) à 1 (en couleur) ;
   o.large : de 0 (tout près) à 1 (toute l'île) ; o.soir ; o.ailes : l'angle du moulin, s'il tourne ; o.fort : pour s'effacer derrière une énigme ; o.voile : mal réveillée, elle entend de loin */
export function ambiance(ac,sortie,{lieux,salee,douce,cascade,moulin}){
  const noms=Object.keys(lieux),borne=p=>max(-1,min(1,p)),gain=(v,vers)=>{const g=ac.createGain();g.gain.value=v;g.connect(vers);return g},filtre=(type,f,q,vers)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(vers);return b},
    cote=(p,vers)=>{if(!ac.createStereoPanner)return gain(1,vers);const c=ac.createStereoPanner();c.pan.value=borne(p);c.connect(vers);return c};
  // un réglage glisse vers sa valeur ; on ne le redit que s'il change
  const dits=new WeakMap,vers=(p,v,k=.6)=>{if(Math.abs(v-(dits.get(p)??-9))<=.015*max(.01,Math.abs(v)))return;dits.set(p,v);p.setTargetAtTime(v,ac.currentTime,k)};
  // ce qui se fabrique, un petit bout par image
  const prets={},file=[],tampon=d=>{const b=ac.createBuffer(1,d.length,TE);b.getChannelData(0).set(d);return b};
  const commande=(n,fais,fini=tampon)=>{if(!(n in prets)){prets[n]=null;file.push([n,fais(),fini])}return prets[n]};
  const travaille=ms=>{for(const t=performance.now();file.length&&performance.now()-t<ms;){const[n,g,fini]=file[0],r=g.next();if(r.done){file.shift();prets[n]=fini(r.value)}}};
  const boucle=n=>commande(n,BOUCLES[n]),chant=v=>{let l=[];for(let i=0;i<(FIXES.test(v)?1:4);i++){const b=commande(v+i,VOIX[v]);if(!b)break;l.push(b)}return l[tire(l.length)]};
  const joue=(n,vers,v=1)=>{const s=ac.createBufferSource(),b=prets[n];s.buffer=b;s.loop=true;s.playbackRate.value=v;s.connect(vers);s.start(0,R()*b.duration*.98);return s};

  const oreille=filtre('lowpass',18000,.1,sortie),tout=gain(0,oreille),oiseaux=gain(1,tout);
  // l'air autour : un écho doux et sourd, pour que les oiseaux soient loin dans les arbres
  const echo=ac.createConvolver(),air=gain(.20,echo);echo.connect(gain(.9,tout));
  commande('air',function*(){const n=ac.sampleRate*1.4|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c),pre=.022*ac.sampleRate|0;let y=0;for(let i=pre;i<n;i++){const t=i/ac.sampleRate;y+=(.75*Math.exp(-2.2*t)+.05)*((R()*2-1)-y);d[i]=y*Math.exp(-t/.3)*min(1,(i-pre)/300)*min(1,(n-i)/4000);if(i%4096===0)yield}}return b},b=>echo.buffer=b);
  // le rivage et l'eau douce, un point tous les deux pas
  const bord=[],ruis=[];
  commande('rivage',function*(){for(let x=-88;x<=88;x+=2){for(let z=-98;z<=96;z+=2)if(salee(x,z)){if([[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>!salee(x+a,z+b)))bord.push([x,z])}else if(douce(x,z))ruis.push([x,z]);yield}},()=>1);
  const proche=(l,x,z)=>{let m=99,p=0,s=.001;for(const[a,b]of l){const d=Math.hypot(a-x,b-z);if(d<m)m=d;if(d<34){const w=1/(1+d*d*.02);p+=w*(a-x)/(d+4);s+=w}}return[m,borne(p/s)]};
  for(const n of['souffle','ecume'])boucle(n);

  // ---- la mer : une vague toutes les douze secondes environ, le temps d'une longue respiration
  const plage=gain(0,tout),clair=filtre('lowpass',5000,.2,plage);
  const courbe=(p,t,d,f)=>{const c=new Float32Array(64);for(let i=0;i<64;i++)c[i]=f(i/63);p.setValueCurveAtTime(c,t,d)};
  // elle enfle sans jamais claquer, s'étale, puis se retire dans un murmure ; d'un côté un peu avant l'autre, comme si elle longeait la plage
  function lame(t,v,pan){const D=entre(14,17),haute=entre(1000,1450),sens=R()<.5?-1:1;
    for(const q of[-.5,.5]){const c=cote(pan+q,clair),h=.29+.05*q*sens,dos=u=>(u<h?lisse(0,h,u)**1.3:lisse(1,h,u)**1.5),bruit=q=>joue('souffle',q,entre(.86,1.02));
      const g=gain(0,c),f=filtre('lowpass',280,.3,g),s=bruit(filtre('highpass',90,.3,f));courbe(g.gain,t,D,u=>.165*v*dos(u));courbe(f.frequency,t,D,u=>280+(haute-280)*dos(u)**.8);
      // l'écume, à peine : un voile de soie qui vient après la crête et s'éteint avec elle
      const a=u=>lisse(h-.06,h+.10,u)*lisse(.92,h+.08,u)**1.6,w=gain(0,c),z=bruit(filtre('bandpass',2100,.35,w)),m=gain(0,c),e=joue('ecume',filtre('lowpass',4200,.2,m),entre(.7,.85));
      courbe(w.gain,t,D,u=>.038*v*a(u));courbe(m.gain,t,D,u=>.034*v*a(u));
      for(const o of[s,z,e])o.stop(t+D+.05);s.onended=()=>c.disconnect()}}

  // ---- les lits : ils ne tournent que tant qu'on les entend
  const lits={},lit=(n,avec,monte)=>lits[n]={avec,monte,src:null,fin:0};
  const regle=(n,v,t,k=.8)=>{const l=lits[n];if(v>.003){if(!l.src){if(l.avec.map(boucle).some(b=>!b))return;l.g=gain(0,tout);l.src=l.monte(l.g)}l.fin=t+6;vers(l.g.gain,v,k)}else if(l.src){vers(l.g.gain,0,k);if(t>l.fin){for(const s of l.src)s.stop();l.g.disconnect();l.src=null}}};
  let ventF=[];
  lit('large',['souffle'],g=>[-1,1].map(s=>joue('souffle',filtre('lowpass',620,.3,cote(.6*s,g)),.9+.05*s)));
  lit('feuilles',['souffle'],g=>[-1,1].map(s=>joue('souffle',filtre('bandpass',s>0?3300:2600,.45,cote(.65*s,g)),1+.07*s)));
  lit('vent',['souffle'],g=>{ventF=[];return[-1,1].map(s=>{const f=filtre('bandpass',430+60*s,.7,cote(.55*s,g));ventF.push(f.frequency);return joue('souffle',f,.8+.05*s)})});
  lit('eau',['ruisseau','souffle'],g=>{const q=filtre('lowpass',2600,.3,g);return[joue('ruisseau',cote(-.35,q)),joue('ruisseau',cote(.4,q),.87),joue('souffle',filtre('bandpass',820,.6,gain(.16,q)))]});
  lit('chute',['souffle'],g=>[-1,1].map(s=>joue('souffle',filtre('bandpass',1400+260*s,.35,cote(.4*s,g)))));
  lit('grillons',['grillons'],g=>[-1,1].map(s=>joue('grillons',cote(.6*s,g),1+.012*s)));
  lit('ailes',['souffle'],g=>[joue('souffle',filtre('bandpass',560,.7,g),.9)]);

  // ---- les oiseaux : chacun a ses perches dans le lieu, et chante de là
  const perches={},actifs=[],libre={};
  const perche=(n,v,o,pres)=>{const[a,b,r]=lieux[n],l=perches[n+v]??=[0,1,2].map(()=>{const t=6.283*R(),d=r*entre(.3,.85);return[a+d*cos(t),b+d*sin(t)]});return pres?l.reduce((p,q)=>Math.hypot(q[0]-o.x,q[1]-o.z)<Math.hypot(p[0]-o.x,p[1]-o.z)?q:p):l[tire(3)]};
  const situe=(a,o,k)=>{const g=o.large||0,dx=a.p[0]-o.x*(1-g),d=Math.hypot(dx,a.p[1]-o.z)*(1-.85*g)+5; // vue de haut, toute l'île est à portée d'oreille
    vers(a.g.gain,a.force*min(1,(o.poids[a.n]||0)*(1+.6*g))/(1+(d/15)**2)**.5,k);vers(a.f.frequency,1500+7500*Math.exp(-d/26),k);if(a.c.pan)vers(a.c.pan,borne(.95*dx/((d+3)*(1-g)+95*g)),k);vers(a.e.gain,.22+.45*min(1,d/34),k)};
  function chante(n,[v,,force,fois=1,tous=0],o,pres,quand=.05){
    const b=chant(v),t=ac.currentTime+quand;if(!b||actifs.length>=(o.large>.5?9:5)||libre[v]>t)return false;
    const c=cote(0,oiseaux),f=filtre('lowpass',6000,.1,c),g=gain(0,f),e=gain(.2,echo),h=entre(.985,1.015),N=fois>1?2+tire(fois-1):1,a={n,p:perche(n,v,o,pres),force:force*FORCE[v],c,f,g,e};f.connect(e);situe(a,o,.01);actifs.push(a);let s;
    for(let k=0;k<N;k++){s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=h;s.connect(g);s.start(t+k*tous)}
    s.onended=()=>{actifs.splice(actifs.indexOf(a),1);c.disconnect();e.disconnect()};libre[v]=t+(N-1)*tous+b.duration+entre(1.2,2.5);return true}

  let attente=0,avant=0,prochaine=0,grosse=0,bourrasque=.4,cible=.4,tourne=0,chez=null,elan=0,mesure=0,seuil=.5,autour=0;const agenda=[],vus={};
  function suit(dt,o){
    travaille(o.ms??1.6);if((attente-=dt)>0)return;attente=.12;
    const t=ac.currentTime,pas=min(.5,t-avant);avant=t;if(!prets.rivage||!prets.souffle||!prets.ecume||pas<=0)return;
    const{x,z,y=0,vie,large=0,soir=0,fort=1,voile=0}=o;
    // où est-on ? le même découpage que la peinture : le lieu le plus proche, compté en rayons
    let q0=1e9,s=0,eclos=0;const q={},p={},v={},w=o.poids={};for(const n of noms){const[a,b,r]=lieux[n];q0=min(q0,q[n]=Math.hypot(x-a,z-b)/r)}for(const n of noms)s+=p[n]=Math.exp(-4*(q[n]-q0));for(const n of noms)eclos+=(p[n]/=s)*(v[n]=vie(n));
    // la vie ne s'entend que chez elle : au bord d'un lieu endormi, il ne reste que le vent et la mer
    const ici=eclos?lisse(.5,.92,eclos)/eclos*(1-large):0;let vivant=0,la=null;for(const n of noms){vivant+=w[n]=v[n]*(p[n]*ici+.3*large);if(w[n]>.45)la=n;
      // la couleur vient d'arriver : un souffle dans les feuilles, un premier oiseau tout seul, puis un autre qui répond, puis les autres
      if(n in vus&&vus[n]<.25&&v[n]>=.25&&(p[n]>.3||large>.3)){elan=1;cible=1.5;tourne=t+2.6;chez=n;CHANTS[n].forEach((c,i)=>agenda.push([t+1.1+2.1*i+(large>.3?3*R():0),n,c]))}if(!(n in vus)||v[n]<.1||v[n]>=.25)vus[n]=v[n]}
    autour=vivant=min(1,vivant);elan*=Math.exp(-pas/9);
    if(la!==chez){chez=la;if(la&&t-(libre.salut||0)>4){agenda.push([t+entre(.3,1),la,CHANTS[la][0]]);libre.salut=t}}
    for(const n of noms)if(w[n]>.05){for(const c of CHANTS[n])chant(c[0]);if(soir>.3&&NUIT[n])chant(NUIT[n][0][0])}
    for(let i=agenda.length;i--;)if(t>=agenda[i][0]){const[k,n,c]=agenda[i];if(chante(n,c,o,true)||t>k+4)agenda.splice(i,1)}
    // un chef d'orchestre plutôt que le hasard pur : jamais une foule, jamais un long vide
    const choeur=[];let total=0;for(const n of noms)if(w[n]>.05)for(const[l,k]of[[CHANTS[n],1-.85*soir],[NUIT[n]||[],soir>.3?soir:0]])for(const c of l)if(k){choeur.push([c[1]*k*w[n],n,c]);total+=c[1]*k*w[n]}
    mesure+=total*(1+1.8*elan)*pas/60;if(mesure>seuil){let r=R()*total;const c=choeur.find(q=>(r-=q[0])<=0);if(c&&chante(c[1],c[2],o)){mesure=0;seuil=entre(.45,1.5)}}
    for(const a of actifs)situe(a,o,.12);

    // la mer
    const[d,cotem]=proche(bord,x,z),pres=(1-lisse(2,27,d))**1.5*(1-large)+.34*large,falaise=lisse(2.5,7,y)*(1-large);
    vers(plage.gain,1.4*pres*(1-.45*falaise));vers(clair.frequency,5000*(700/5000)**max(lisse(4,26,d)*(1-large),.75*falaise,.4*large));
    regle('large',.04+.03*pres+.02*falaise,t,1.5);
    if(t>prochaine){if(pres>.015){grosse=(grosse+1)%5;lame(t+.05,(grosse?entre(.62,.85):1)*(1-.25*soir),.7*cotem+entre(-.2,.2))}prochaine=t+entre(10.5,14)}
    // ce qui bouge quand la vie est là
    if(t>tourne){cible=entre(.12,1);tourne=t+entre(2.5,6.5)}bourrasque+=(cible-bourrasque)*(1-Math.exp(-pas/1.3));
    const part=l=>noms.reduce((s,n)=>s+(l[n]||0)*w[n],0),eau=vivant*(1-lisse(1.5,14,proche(ruis,x,z)[0]))*(1-.55*(w.lac||0))*(1-large);
    regle('feuilles',.10*part(LITS.feuilles)*(.18+.82*bourrasque)*(1-.4*soir),t);regle('vent',.30*(part(LITS.vent)+(1-vivant)*(1-large)*noms.reduce((s,n)=>s+NU[n]*p[n],0))*(.25+.75*bourrasque)*(1-.45*soir),t,1.2);
    for(const f of ventF)vers(f,(ventF.indexOf(f)?500:380)*(.8+.6*bourrasque),1);
    regle('eau',.34*eau,t);regle('chute',.20*vivant*(1-lisse(3,24,Math.hypot(x-cascade[0],z-cascade[1])))*(1-large),t);
    regle('grillons',.10*min(1,part(LITS.grillons)*(1-.3*soir)+.8*soir*vivant),t,1.5);
    regle('ailes',o.ailes==null?0:.22*(w.moulins||0)*(1-lisse(4,17,Math.hypot(x-moulin[0],z-moulin[1])))*(.12+.88*max(0,cos(4*o.ailes))**6),t,.10);
    vers(tout.gain,1.5*fort*(1-.25*large),.5);vers(oreille.frequency,18000*(420/18000)**voile,.35)}
  return{suit,air,vie:()=>autour,etat:()=>({vivant:chez,file:file.length,chantent:actifs.map(a=>a.n),lits:Object.keys(lits).filter(n=>lits[n].src),elan,bourrasque}),travaille}
}
