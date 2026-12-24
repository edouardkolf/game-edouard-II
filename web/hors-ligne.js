// Garde tout le jeu sur l'appareil : il s'ouvre ensuite sans réseau.
// web/fabrique.mjs remplit la version et la liste des fichiers. Le cache d'une version est entier ou n'existe pas :
// jamais deux versions mélangées. La nouvelle s'installe pendant qu'on joue et sert à l'ouverture suivante.
const VERSION='@VERSION@',FICHIERS=[/*@FICHIERS@*/];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'}))))));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('ile-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('message',e=>{if(e.data==='prends la suite')skipWaiting()});
addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
