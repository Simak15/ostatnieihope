const V='planer-v14';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./smiles-drawer.min.js','./pdf.min.js','./pdf.worker.min.js'];
/* doczytywane w tle po instalacji (dźwięki, listy słówek, kreski) – aplikacja działa bez nich, ale po pobraniu także offline */
const EXTRA=['burza','deszcz','fale','kawiarnia','las','miasto','noc','ognisko','rozowy','strumien','szum','wiatr'].map(n=>'./snd/'+n+'.ogg')
  .concat(['hsk1','hsk2','hsk3','jlpt5','jlpt4','topikA','kana','strokes','decomp','cedict'].map(n=>'./data/'+n+'.json'))
  .concat(['./lib/hanzi-writer.min.js','./lib/jsw.js','./lib/sqlw.js','./lib/sql-wasm.js','./lib/sql-wasm.wasm','./lib/cppw.js','./lib/jscpp.min.js']);
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>{caches.open(V).then(async c=>{for(const u of EXTRA){try{if(!await c.match(u))await c.add(u)}catch(err){}}})}))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  /* czcionki, dane kresek i plansze KanjiVG – najpierw z pamięci */
  if(u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com')||(u.hostname==='cdn.jsdelivr.net'&&u.pathname.includes('hanzi-writer-data'))||(u.hostname==='raw.githubusercontent.com'&&u.pathname.includes('kanjivg'))){e.respondWith(caches.open(V).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>h))));return}
  if(u.origin!==location.origin)return;
  /* pyodide i duże biblioteki – z pamięci, bez odświeżania w tle */
  if(u.pathname.includes('/lib/')||u.pathname.includes('/snd/')||u.pathname.includes('/data/')){e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  /* strona główna – najpierw z sieci, żeby poprawki działały od razu po aktualizacji */
  if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')||u.pathname.endsWith('sw.js')){e.respondWith(fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x}).catch(()=>caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||c.match('./index.html')))));return}
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(h=>{const n=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>h||c.match('./index.html'));return h||n})));
});
