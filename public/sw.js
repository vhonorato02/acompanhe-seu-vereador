const VERSION = "v4";
const STATIC = `acompanhe-static-${VERSION}`;
const PAGES = `acompanhe-pages-${VERSION}`;
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/icones/icone-192.png", "/icon.png", "/marca/emblema.png", "/marca/logo-osb.png"];
const START_PAGES = ["/", "/vereadores", "/bairros", "/como-funciona"];
const SAVED_AT = "x-acompanhe-salvo-em";
const TITLE = "x-acompanhe-titulo";
const PAGE_LIMIT = 60;
const STATIC_LIMIT = 600;
const ASSET_PATTERN = /\/(?:_next\/static|fotos|marca|icones)\/[^"'\s()<>\\]+/g;

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/fotos/") ||
    url.pathname.startsWith("/icones/") ||
    url.pathname.startsWith("/marca/") ||
    url.pathname === "/icon.png" ||
    url.pathname === "/apple-icon.png"
  );
}

function isSavablePage(url) {
  return !url.pathname.startsWith("/api/") && !url.pathname.startsWith("/dados/") && url.pathname !== OFFLINE;
}

async function trim(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map((key) => cache.delete(key)));
}

async function saveAssets(html) {
  const cache = await caches.open(STATIC);
  const urls = [...new Set(html.replaceAll("&amp;", "&").match(ASSET_PATTERN) ?? [])];
  await Promise.all(
    urls.map(async (path) => {
      if (await cache.match(path)) return;
      try {
        const res = await fetch(path);
        if (res.ok) await cache.put(path, res);
      } catch {
        return;
      }
    }),
  );
  await trim(STATIC, STATIC_LIMIT);
}

async function savePage(url, response) {
  const html = await response.text();
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
  const headers = new Headers(response.headers);
  headers.set(SAVED_AT, new Date().toISOString());
  headers.set(TITLE, encodeURIComponent(title));
  const cache = await caches.open(PAGES);
  await cache.put(url, new Response(html, { status: response.status, statusText: response.statusText, headers }));
  await trim(PAGES, PAGE_LIMIT);
  await saveAssets(html);
}

function canSave(response) {
  return response.ok && response.type === "basic" && !response.redirected && (response.headers.get("content-type") ?? "").includes("text/html");
}

async function warmStartPages() {
  await Promise.allSettled(
    START_PAGES.map(async (path) => {
      const url = new URL(path, self.location.origin).href;
      const res = await fetch(url, { cache: "no-store" });
      if (canSave(res)) await savePage(url, res);
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => warmStartPages())
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((n) => n.startsWith("acompanhe-") && n !== STATIC && n !== PAGES).map((n) => caches.delete(n))),
      )
      .then(() => self.clients.claim()),
  );
});

async function navigate(event, url) {
  try {
    const res = await fetch(event.request, { cache: "no-store" });
    if (isSavablePage(url) && canSave(res)) event.waitUntil(savePage(url.href, res.clone()));
    return res;
  } catch {
    const cache = await caches.open(PAGES);
    const saved = await cache.match(url.href, { ignoreVary: true });
    return saved ?? (await caches.match(OFFLINE)) ?? Response.error();
  }
}

async function staticAsset(event) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(event.request);
  const refresh = fetch(event.request).then(async (res) => {
    if (res.ok) {
      await cache.put(event.request, res.clone());
      await trim(STATIC, STATIC_LIMIT);
    }
    return res;
  });
  if (hit) {
    if (new URL(event.request.url).pathname.startsWith("/fotos/")) event.waitUntil(refresh.catch(() => undefined));
    return hit;
  }
  return refresh;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(navigate(event, url));
    return;
  }

  if (isStaticAsset(url)) event.respondWith(staticAsset(event));
});
