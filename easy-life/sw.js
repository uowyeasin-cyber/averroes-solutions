const cacheName = "easy-life-v3";
const launch = "/easy-life/";
const files = [launch, launch + "app.js", launch + "style.css", launch + "manifest.webmanifest", launch + "icon.svg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith("easy-life-") && name !== cacheName).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = event.request.mode === "navigate" && url.pathname === launch ? launch : url.pathname;
  if (!files.includes(path)) return;
  event.respondWith(caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(path);
    return cached || fetch(event.request);
  }));
});
