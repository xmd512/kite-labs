// Keeps all of Kite on the phone. Online, pages come from the network and the
// saved copy is the fallback; offline, or on a bad signal, the saved copy answers.
const PREFIX = "kite-";
const DONE = "/offline.json"; // Stored last, so its presence means the copy is complete.
const PATIENCE_MS = 4000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  if (event.data === "save") event.waitUntil(save());
});

let saving;
function save() {
  saving ??= saveAll()
    .catch((error) => console.warn("Kite could not save itself for offline use", error))
    .finally(() => (saving = undefined));
  return saving;
}

async function saveAll() {
  const list = await fetch(DONE, { cache: "no-store" });
  if (!list.ok) throw new Error(`The page list answered ${list.status}`);
  const { version, pages } = await list.clone().json();
  const name = PREFIX + version;
  const cache = await caches.open(name);
  if (await cache.match(DONE)) return forgetOthers(name);

  const assets = new Set();
  await inBatches(pages, async (page) => {
    const response = await fetch(page, { headers: { Accept: "text/html" } });
    if (!response.ok) throw new Error(`${page} answered ${response.status}`);
    const html = await response.clone().text();
    for (const [asset] of html.matchAll(/\/_next\/static\/[\w./~-]+\.(?:js|css|woff2)(?:\?dpl=[\w-]+)?/g)) assets.add(asset);
    await cache.put(page, response);
  });
  await inBatches([...assets], (asset) => cache.add(asset));
  await cache.put(DONE, list);
  await forgetOthers(name);
}

/** Older copies would answer first. Also run when nothing is new, in case the last clean-up was cut short. */
async function forgetOthers(name) {
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX) && key !== name) await caches.delete(key);
  }
}

async function inBatches(items, work, size = 6) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(work));
}

// Pages vary by Accept so that agents can ask for Markdown. Here it is always a browser.
const saved = (request) => caches.match(request, { ignoreVary: true });

/** Shared links pick up extra parameters, so fall back to the address the page was saved under. */
async function savedPage(request) {
  const { pathname, searchParams } = new URL(request.url);
  let plain = pathname;
  if (pathname.startsWith("/tonight/")) {
    const set = searchParams.get("set");
    plain += `?phone=${searchParams.get("phone") ?? "any"}${set ? `&set=${set}` : ""}`; // As tonightPath writes it.
  }
  return (await saved(request)) ?? (await saved(plain));
}

/** Resolves to nothing if the network has not answered in time. */
function inTime(network) {
  network.catch(() => {}); // The caller handles it; this stops a late failure being reported twice.
  return Promise.race([network, new Promise((resolve) => setTimeout(resolve, PATIENCE_MS))]);
}

async function page(request) {
  const network = fetch(request);
  try {
    const quick = await inTime(network);
    return quick ?? (await savedPage(request)) ?? (await network);
  } catch {
    return (await savedPage(request)) ?? (await saved("/offline")) ?? Response.error();
  }
}

/**
 * Links inside Kite fetch page data instead of navigating. When that stalls and
 * the page is saved, fail the fetch: Next.js then navigates, and page() answers.
 */
async function pageData(request) {
  const network = fetch(request);
  const quick = await inTime(network);
  if (quick) return quick;
  return (await savedPage(request)) ? Response.error() : network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(page(request));
  else if (request.headers.get("RSC")) event.respondWith(pageData(request));
  else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(saved(request).then((hit) => hit ?? fetch(request)));
  }
});
