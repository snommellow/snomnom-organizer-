/* Keeps the tool working offline and makes it open fast. The page's own files
   (css/, js/) are saved once per version and served from the saved copy, since
   each version has its own address (?v=...). The page itself is fetched fresh
   when online (so updates show right away), but if the network is slow or gone
   the saved copy opens instead.
   Fonts and libraries from other sites are served from the saved copy and
   refreshed in the background. Relay answers are never saved here. */
const CACHE = "snomnom-4f65682ff6";
const ASSETS = ["./js/store.js?v=29376b9867", "./js/themes.js?v=62a687c1a8", "./js/theme-kit.js?v=edecd07c46", "./js/frame.js?v=dc992a1c43", "./css/base.css?v=2548fd37f2", "./css/main.css?v=ea5f5f7a0c", "./css/scan.css?v=1f963310f7", "./js/den.js?v=c91e1f967c", "./css/den.css?v=ca2945d819", "./css/popups.css?v=130a4ff44d", "./css/themes.css?v=f0c0da52f8", "./js/core.js?v=3ab5c65122", "./js/toolbar-cards.js?v=cc38acae8d", "./js/app.js?v=3e90b73284", "./js/card.js?v=af00f06711", "./js/timer.js?v=4b9c2fb29d", "./js/bookmarks.js?v=2be10986a7", "./js/scan.js?v=824eacb531", "./js/recall.js?v=67253a763b", "./js/playlist.js?v=c873cea9f4", "./css/workspace.css?v=eec0285bbc", "./js/workspace.js?v=5df60bafdb", "./js/resize-quiet.js?v=0a817c8682", "./js/cursor.js?v=e5c635dbdf", "./js/table-fit.js?v=a893eba012", "./js/color.js?v=3bf9c95391", "./js/folders.js?v=a64828d299", "./css/folders.css?v=cb9a34ec3d", "./css/show.css?v=e27de2d395", "./js/type-guard.js?v=e810dbea82", "./js/datafile.js?v=7cf8aadf5f", "./js/switches.js?v=0ad1ddbc57", "./js/frame-once.js?v=7df3975e16", "./js/touch-hover.js?v=ca8ef229a3", "./js/offline.js?v=ea561668f2", "./js/bookmark-sources.js?v=b7e4a80d14", "./css/file.css?v=2b027ef485", "./js/xlsx.js?v=8987b6ecdd", "./js/xlsx-fill.js?v=4404857c97", "./js/xlsx-read.js?v=9fc9bc6ad8", "./js/import.js?v=ec0207a2e2", "./js/file.js?v=573dbb6657", "./js/goals.js?v=e766dc1922", "./js/show.js?v=bcc01b834f", "./css/settings-cards.css?v=14817c7f9e", "./css/settings-keys.css?v=880a169ae8", "./css/settings-more.css?v=cbc1e9fd22", "./js/settings-cards.js?v=e3adb5eb04", "./js/settings-more.js?v=46cd75dffe", "./js/settings-keys.js?v=60811960f0", "./css/strips.css?v=c13cbe9976", "./js/strips.js?v=c3be40999b", "./css/gallery.css?v=6a25dbc9e2", "./js/gallery.js?v=0a4d4e399f", "./js/theme-maker.js?v=faa35e6c0e", "./js/sync.js?v=13a01fb3ce", "./js/update-notice.js?v=b676aa0c50", "./js/share-in.js?v=fa8fcebf60", "./js/online.js?v=ee400ae8a2", "./js/theme-counts.js?v=1d1f82b8b5", "./js/fetch.js?v=d9851054b7", "./js/pinch.js?v=2c41b4605f"];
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
