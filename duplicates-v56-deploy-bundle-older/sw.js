const CACHE="prism-static-v54";
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["index.html","manifest.webmanifest","icon-512.png","icon-192.png"])).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method==="POST"&&new URL(e.request.url).pathname.endsWith("/share-target")){
    e.respondWith((async()=>{
      const fd=await e.request.formData(),files=fd.getAll("media").filter(f=>f&&f.name),c=await caches.open("prism-share");
      await Promise.all(files.map((f,i)=>c.put(new URL("shared/"+i+"/"+encodeURIComponent(f.name),self.registration.scope).href,new Response(f,{headers:{"Content-Type":f.type||"application/octet-stream"}}))));
      return Response.redirect(new URL("./?shared=1",self.registration.scope).href,303);
    })());
    return;
  }
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  if(e.request.mode==="navigate"){
    e.respondWith(
      fetch(e.request).then(r=>{
        if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put("index.html",cp));}
        return r;
      }).catch(()=>caches.match("index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit=>{
      const net=fetch(e.request).then(r=>{
        if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}
        return r;
      }).catch(()=>hit);
      return hit||net;
    })
  );
});
