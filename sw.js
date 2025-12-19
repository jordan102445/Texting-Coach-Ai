const CACHE_NAME = "texting-coach-v14";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/static/style.css",
  "/manifest.webmanifest",
  "/static/js/helpers.js",
  "/static/js/app.js",
  "/static/manifest.webmanifest",
  "/static/icons/icon-192.png",
  "/static/icons/icon-512.png",
  "/favicon.ico"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

// Serve core assets offline and handle /reply gracefully when offline
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Runtime fallback for replies
  if (request.method !== "GET" && url.pathname === "/reply") {
    event.respondWith(networkReplyWithFallback(request));
    return;
  }

  // Cache-first for same-origin GET requests to core assets
  if (request.method === "GET" && url.origin === self.location.origin) {
    if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname.startsWith("/static") || url.pathname === "/favicon.ico") {
      event.respondWith(
        caches.match(request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, resClone));
            return res;
          });
        })
      );
      return;
    }

    // For navigation requests, fall back to cached offline page when offline
    if (request.mode === "navigate") {
      event.respondWith(
        fetch(request).catch(() => caches.match("/offline.html"))
      );
      return;
    }
  }
});

async function networkReplyWithFallback(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(request, { signal: controller.signal });
    clearTimeout(timeout);
    return res;
  } catch (err) {
    clearTimeout(timeout);
    const body = JSON.stringify({ text: "Offline: can't reach the server right now. Try again when you're online." });
    return new Response(body, {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
  }
}
