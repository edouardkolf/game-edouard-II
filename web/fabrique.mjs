// Fabrique la version web à installer, pour iPhone, Android et ordinateur : le dossier jeu/, une icône, le plein écran, et tout gardé sur l'appareil.
// Usage : node web/fabrique.mjs dossier/   (le dossier est à servir tel quel, à n'importe quelle adresse https)
import{cpSync,mkdirSync,readFileSync,writeFileSync,readdirSync,statSync}from'node:fs';
import{createHash}from'node:crypto';
import{dirname,join,relative,resolve}from'node:path';
import{fileURLToPath}from'node:url';
const ici=dirname(fileURLToPath(import.meta.url)),but=process.argv[2]&&resolve(process.argv[2]);
if(!but)throw new Error('Usage : node web/fabrique.mjs dossier/');
mkdirSync(but,{recursive:true});cpSync(join(ici,'../jeu'),but,{recursive:true});cpSync(join(ici,'icones'),join(but,'icones'),{recursive:true});

const papier='#fbf6ec',icone=(src,sizes,purpose)=>({src:`icones/${src}.png`,sizes,type:'image/png',purpose});
writeFileSync(join(but,'manifest.webmanifest'),JSON.stringify({name:"Élodie et l'île endormie",short_name:'Élodie',description:"Élodie, une petite peintre, réveille une île dessinée au crayon en lui rendant ses couleurs.",lang:'fr',id:'./',start_url:'./',scope:'./',
  display:'fullscreen',display_override:['fullscreen','standalone'],background_color:papier,theme_color:papier,categories:['games','kids'],icons:[icone('192','192x192','any'),icone('512','512x512','any'),icone('masque','512x512','maskable')]},null,1));

const tete=`<link rel="icon" type="image/png" href="icones/192.png">
<link rel="apple-touch-icon" href="icones/180.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="${papier}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Élodie">
<meta name="apple-mobile-web-app-status-bar-style" content="default">`;
// une version plus récente : si elle attendait depuis la dernière fois, ou si elle arrive avant qu'on ait touché à l'accueil, on passe dessus tout de suite ; jamais en pleine partie
const suite=`<script>
if('serviceWorker'in navigator){const s=navigator.serviceWorker,deja=!!s.controller;let vu=false,touche=false;addEventListener('pointerdown',()=>{touche=true},{once:true,capture:true});
  s.addEventListener('controllerchange',()=>{if(deja&&!vu){vu=true;location.reload()}});const passe=w=>w?.postMessage('prends la suite');
  s.register('hors-ligne.js').then(r=>{passe(r.waiting);if(deja)r.onupdatefound=()=>{const w=r.installing;w.onstatechange=()=>{if(w.state==='installed'&&!touche)passe(w)}};return r.update()}).catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
</script>`;
const page=join(but,'index.html');let h=readFileSync(page,'utf8');const change=(a,b)=>{if(h.split(a).length!==2)throw new Error('introuvable dans index.html : '+a);h=h.replace(a,()=>b)};
h=h.replace(/<meta name="claude:search"[^>]*>\n/,()=>'');change('<link rel="icon" href="data:,">',tete);change('<script type="module"',suite+'\n<script type="module"');writeFileSync(page,h);

const tous=d=>readdirSync(d).flatMap(n=>{const f=join(d,n);return n[0]==='.'||n==='hors-ligne.js'?[]:statSync(f).isDirectory()?tous(f):[relative(but,f).replaceAll('\\','/')]});
const liste=tous(but).filter(f=>/\.(html|js|webmanifest|woff2|mp3)$|icones\/192\.png$/.test(f)).sort(),marque=createHash('sha256');for(const f of liste)marque.update(f).update(readFileSync(join(but,f)));
const version='ile-'+marque.digest('hex').slice(0,10);
writeFileSync(join(but,'hors-ligne.js'),readFileSync(join(ici,'hors-ligne.js'),'utf8').replace('@VERSION@',version).replace('/*@FICHIERS@*/',()=>["'./'",...liste.filter(f=>f!=='index.html').map(f=>`'${f}'`)].join(',')));
console.log(version,liste.length,'fichiers gardés,',Math.round(liste.reduce((s,f)=>s+statSync(join(but,f)).size,0)/1024),'ko');
