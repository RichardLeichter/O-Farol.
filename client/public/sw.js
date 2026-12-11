// Service worker de "A Maré que Sussurra" (versão pública).
//
// Objetivos:
// - O jogo abre offline depois da primeira visita (saves já são locais).
// - Uma versão nova NUNCA fica presa atrás de cache velho: o HTML é
//   network-first (rede primeiro, cache só como reserva offline) e os
//   caches são versionados — ao ativar uma versão nova, os caches
//   antigos são apagados.
// - Assets com hash no nome (/assets/*) são imutáveis: cache-first.
// - Imagens visitadas ficam num cache próprio com teto de entradas,
//   para o aparelho não encher de placas antigas.
//
// Ao publicar uma versão nova do jogo, aumente VERSION abaixo.

const VERSION = "10.0.2";
const SHELL_CACHE = `mare-shell-${VERSION}`;
const ASSET_CACHE = `mare-assets-${VERSION}`;
const IMAGE_CACHE = `mare-images-${VERSION}`;
const KNOWN_CACHES = [SHELL_CACHE, ASSET_CACHE, IMAGE_CACHE];
const MAX_IMAGE_ENTRIES = 160;

async function precacheShell() {
  const shellCache = await caches.open(SHELL_CACHE);
  const assetCache = await caches.open(ASSET_CACHE);
  const indexRequest = new Request("/index.html", { cache: "reload" });
  const indexResponse = await fetch(indexRequest);
  if (!indexResponse || !indexResponse.ok) return;

  await shellCache.put("/index.html", indexResponse.clone());
  const html = await indexResponse.text();
  const assetUrls = new Set();
  const attributePattern = /(?:src|href)=["']([^"']+)["']/g;
  let match;
  while ((match = attributePattern.exec(html)) !== null) {
    try {
      const assetUrl = new URL(match[1], self.location.origin);
      if (
        assetUrl.origin === self.location.origin &&
        assetUrl.pathname.startsWith("/assets/") &&
        /\.(js|css|woff2?|ttf|otf)$/i.test(assetUrl.pathname)
      ) {
        assetUrls.add(assetUrl.href);
      }
    } catch {
      // Ignore malformed or non-URL attributes in the generated HTML.
    }
  }

  await Promise.allSettled(
    [...assetUrls].map(async (assetUrl) => {
      const response = await fetch(new Request(assetUrl, { cache: "reload" }));
      if (response && response.ok) {
        await assetCache.put(assetUrl, response.clone());
      }
    }),
  );
}

self.addEventListener("install", (event) => {
  // Precache the HTML and its hashed JS/CSS during installation. The
  // registration happens on window load, so relying only on fetch events
  // could miss the first visit's shell if the player closes the game
  // before reloading. Images remain on-demand in their capped cache.
  // A precache failure must not prevent this worker from activating.
  event.waitUntil(
    precacheShell()
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => !KNOWN_CACHES.includes(name))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const excess = keys.length - maxEntries;
  for (let i = 0; i < excess; i++) {
    await cache.delete(keys[i]);
  }
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached =
      (await cache.match(request)) || (await cache.match("/index.html"));
    if (cached) return cached;
    throw new Error("offline-sem-cache");
  }
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
    if (maxEntries) await trimCache(cacheName, maxEntries);
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navegação e HTML: rede primeiro (versão nova sempre vence), cache
  // só para abrir offline.
  if (
    request.mode === "navigate" ||
    url.pathname === "/" ||
    url.pathname.endsWith(".html")
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Imagens: cache-first com teto (placas e retratos com hash no nome).
  if (/\.(webp|png|jpe?g|gif|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, MAX_IMAGE_ENTRIES));
    return;
  }

  // JS/CSS/fontes com hash: imutáveis, cache-first.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});
