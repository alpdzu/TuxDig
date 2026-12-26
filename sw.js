// Offline copy of the game. Pages come from the network first, so an update shows at once; files with this version in their address come from the copy.
const V=new URL(location.href).searchParams.get("v")||"0",CACHE="tuxdig-"+V,FONTS="tuxdig-fonts";
const JS=["config","data","days","sfx","dig","api","achievements","shopdata","shop","game"].map(f=>`/${f}.js?v=${V}`);
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["/","/icon.svg","/favicon-32.png","/manifest.webmanifest",...JS].map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("tuxdig-")&&k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function page(req,key){
  const c=await caches.open(CACHE);
  try{const r=await fetch(req);if(r.ok)c.put(key,r.clone());return r}catch(err){const hit=await c.match(key);if(hit)return hit;throw err}}
async function kept(req,name){
  const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com")return e.respondWith(kept(r,FONTS));
  if(u.origin!==location.origin)return;
  if(r.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/updates/"))return e.respondWith(page(r,u.pathname));
  if(u.searchParams.get("v")===V||/^\/(icon\.svg|favicon-32\.png|manifest\.webmanifest)$/.test(u.pathname))e.respondWith(kept(r,CACHE))});
