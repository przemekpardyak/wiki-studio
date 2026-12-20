/* Wiki Studio Service Worker (Option B: App-Shell Offline Cache, Network-First) */
const CACHE_NAME = "wiki-studio-shell-v1.17.7";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./explorer.css",
  "./explorer.js",
  "./group-maps-data.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(SHELL_ASSETS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Only cache same-origin app-shell assets (never intercept GitHub API or raw requests with tokens)
  if (url.origin !== self.location.origin) return;
  // Never intercept /beta/ preview channel so Stable and Beta remain strictly isolated
  if (/(?:^|\/)beta(?:\/|$)/.test(url.pathname)) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === "navigate") {
          const fallback = await caches.match("./index.html", { ignoreSearch: true })
            || await caches.match("./", { ignoreSearch: true });
          if (fallback) return fallback;
        }
        return new Response("Offline — cached app shell not available.", {
          status: 503,
          headers: { "Content-Type": "text/plain" },
        });
      })
  );
});
