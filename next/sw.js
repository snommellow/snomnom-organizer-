/* Keeps the tool working offline and makes it open fast. The page's own files
   (css/, js/) are saved once per version and served from the saved copy, since
   each version has its own address (?v=...). The page itself is fetched fresh
   when online (so updates show right away), but if the network is slow or gone
   the saved copy opens instead.
   Fonts and libraries from other sites are served from the saved copy and
   refreshed in the background. Relay answers are never saved here. */
const CACHE = "snomnom-27f6d311a4";
const ASSETS = ["./js/store.js?v=29376b9867", "./js/frame.js?v=824273f4e3", "./css/base.css?v=d447d35a02", "./css/main.css?v=d575265804", "./css/popups.css?v=b27175c4fb", "./js/core.js?v=43f341f98a", "./js/toolbar-cards.js?v=cc38acae8d", "./js/app.js?v=fb88fc127e", "./js/card.js?v=294d5cc445", "./js/timer.js?v=9763409b9e", "./js/bookmarks.js?v=e82a1463b4", "./js/recall.js?v=b8f1c49636", "./js/playlist.js?v=053d7360d0", "./css/workspace.css?v=7c20d4a6a7", "./js/workspace.js?v=68c9abdc6b", "./js/resize-quiet.js?v=0a817c8682", "./js/cursor.js?v=e5c635dbdf", "./js/table-fit.js?v=a893eba012", "./js/color.js?v=a47ba94cd3", "./js/folders.js?v=f5c063e72e", "./css/folders.css?v=c3bf322b2f", "./css/show.css?v=249c5cabcf", "./js/type-guard.js?v=e810dbea82", "./js/datafile.js?v=96474589e9", "./js/switches.js?v=0ad1ddbc57", "./js/frame-once.js?v=7df3975e16", "./js/touch-hover.js?v=246ac7c8c1", "./js/offline.js?v=ea561668f2", "./js/bookmark-sources.js?v=ccd97b2aef", "./js/goals.js?v=2203568710", "./js/show.js?v=1f1278f68f", "./js/sync.js?v=d063b0ee31", "./js/update-notice.js?v=b676aa0c50", "./js/share-in.js?v=fa8fcebf60", "./js/online.js?v=ee400ae8a2", "./js/fetch.js?v=0c56a6c041", "./js/pinch.js?v=2c41b4605f"];
const CORE = ["./", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"].concat(ASSETS);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== "snomnom-share").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // Shared from the phone's Share menu: keep what was shared, then open the page to pick it up
  if (req.method === "POST" && url.origin === location.origin && url.pathname.endsWith("/share")) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData(), c = await caches.open("snomnom-share");
        const meta = { title: fd.get("title") || "", text: fd.get("text") || "", url: fd.get("url") || "", files: [] };
        const files = fd.getAll("files").filter(f => f && typeof f !== "string");
        for (let i = 0; i < files.length; i++) {
          const f = files[i], k = "./shared-file-" + Date.now() + "-" + i;
          await c.put(k, new Response(f, { headers: { "content-type": f.type || "application/octet-stream", "x-name": encodeURIComponent(f.name || "shared") } }));
          meta.files.push(k);
        }
        await c.put("./shared-meta", new Response(JSON.stringify(meta), { headers: { "content-type": "application/json" } }));
      } catch (err) {}
      return Response.redirect("./?shared=1", 303);
    })());
    return;
  }
  if (req.method !== "GET") return;
  // Only web requests (a browser extension's own requests can't be saved)
  if (url.protocol !== "https:" && url.protocol !== "http:") return;
  // Fetch's relay always goes to the network: a saved answer would hide new stage info
  if (/\.workers\.dev$/.test(url.hostname)) return;
  // Sign-in and Drive calls always go to the network
  if (/(^|\.)googleapis\.com$|accounts\.google\.com$/.test(url.hostname) && !/fonts\.googleapis\.com$/.test(url.hostname)) return;

  if (req.mode === "navigate" || (url.origin === location.origin && url.pathname.endsWith("/"))) {
    // fresh from the network, but a slow network doesn't hold the page up: after 2.5 s the saved copy opens
    e.respondWith((async () => {
      // ask the server every time (a quick check when nothing changed), so a new version is never held back by the browser's own short-term copy
      const net = fetch(new Request(req.url, { cache: "no-cache", credentials: "same-origin" })).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./", copy)); } return res; });
      const saved = await caches.match("./");
      if (!saved) return net;
      return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2500))]);
    })());
    return;
  }
  // the page's own files: one address per version, so the saved copy is always right
  if (url.origin === location.origin && /\/(css|js)\/[^/]+\.(css|js)$/.test(url.pathname) && url.searchParams.has("v")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
