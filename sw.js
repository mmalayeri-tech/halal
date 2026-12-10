// Service Worker: App-Dateien offline verfügbar, Daten immer frisch versuchen.
const CACHE = "halal-wien-v15";
const CORE = ["./", "index.html", "style.css", "app.js", "mapstyle.js", "reviews.js", "config.js", "data.js", "manifest.webmanifest",
  "assets/icons/logo.svg", "assets/icons/category/reines-gold.svg", "assets/icons/category/halal-hafen.svg", "assets/icons/category/gruene-oase.svg", "assets/icons/category/supermarkt.svg", "assets/icons/category/vegan.png", "assets/icon-192.png", "assets/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return; // Overpass-POST nie cachen
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.includes("unpkg.com"))) {
        const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
