/* MediBridge service worker – lets the app open even without internet (after the first visit).
   Strategy: network first (so updates show up immediately), cache as backup when offline. */
var CACHE = "medibridge-v1";
var FILES = ["./", "index.html", "style.css", "script.js", "qrcode.js", "manifest.webmanifest",
             "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    /* add files one by one so one missing file cannot break the install */
    return Promise.all(FILES.map(function(f){ return c.add(f).catch(function(){}); }));
  }));
  self.skipWaiting();
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){ return hit || caches.match("index.html"); });
    })
  );
});
