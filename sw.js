// Le jeu entier est gardé sur le téléphone à la première ouverture : ensuite, il ne demande plus rien au réseau.
// VERSION et FILES sont écrits par tools/build_sw.mjs.
const VERSION='139bea7cfd98';
const FILES=["index.html","app.css","charte.css","manifest.webmanifest","js/engine.js","js/events.js","js/face.js","js/legacy.js","js/ui.js","data/packs/BE1.json","data/packs/DE1.json","data/packs/DE2.json","data/packs/EN1.json","data/packs/EN2.json","data/packs/ES1.json","data/packs/ES2.json","data/packs/FR1.json","data/packs/FR2.json","data/packs/FR3.json","data/packs/IT1.json","data/packs/IT2.json","data/packs/NL1.json","data/packs/PT1.json","data/packs/SA1.json","data/packs/TR1.json","data/world.json","img/ar.svg","img/barlow-semi-condensed-latin-600-normal.woff2","img/barlow-semi-condensed-latin-700-normal.woff2","img/be.svg","img/br.svg","img/ci.svg","img/de.svg","img/dz.svg","img/es.svg","img/fr.svg","img/gb-eng.svg","img/it.svg","img/ma.svg","img/nl.svg","img/pt.svg","img/sa.svg","img/sn.svg","img/tr.svg","img/visage.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
const CACHE=`carriere-${VERSION}`;
addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./',...FILES].map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('carriere-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('index.html'))||fetch(e.request)))});
