// Network first, so updates arrive at once; the saved copy is used when offline or slow.
const CACHE = "b1-v1";
const FILES = ["/", "/app.css", "/app.js", "/logic.js", "/manifest.webmanifest", "/icon-180.png",
  ...["words", "grammar", "writing", "speaking", "reading", "listening"].map(n => `/content/${n}.js`)];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/coach")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const saved = () => cache.match(e.request, { ignoreSearch: true });
    try {
      return await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))]);
    } catch { return (await saved()) || net; }
  })());
});
