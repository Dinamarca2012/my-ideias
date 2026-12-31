// Guarda o app no aparelho para abrir sem internet. A versão nova é baixada em segundo plano.
const V='my-ideias-240690be76',F=["css/app.css", "icons/folha-180-escuro.png", "icons/folha-180.png", "icons/folha-192.png", "icons/folha-512.png", "index.html", "js/app.js", "js/core/icon.js", "js/core/install.js", "js/core/router.js", "js/core/store.js", "js/core/theme.js", "js/core/ui.js", "js/core/widgets.js", "js/modules/calendar.js", "js/modules/finance.js", "js/modules/home.js", "js/modules/ideas.js", "js/modules/import.js", "js/modules/projects.js", "js/modules/refs.js", "js/modules/study.js", "js/modules/wardrobe.js", "manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('my-ideias-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // tudo sai da mesma versão guardada; a versão nova entra na próxima abertura
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
