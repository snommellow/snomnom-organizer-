/* Snomnom relay: looks up one Miliastra Wonderland stage on miliastra.world (with the owner's OK)
   and returns the parts the Snomnom Organizer Tool uses. One page per request, each answer kept
   for a day, and only the Snomnom page may call it. */
const ALLOW = ["https://snommellow.github.io"];
const DAY = 86400;
const REG = { na: "na", us: "na", eu: "eu", asia: "asia", sar: "tw", tw: "tw" };

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOW.includes(origin) ? origin : ALLOW[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });

// the page carries its data as Next.js flight chunks: self.__next_f.push([1,"..."])
export function flight(html) {
  let out = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) {
    try { out += JSON.parse(m[1]); } catch (e) {}
  }
  return out;
}
function grab(t, i) {
  let d = 0, s = false, esc = false;
  for (let j = i; j < t.length; j++) {
    const c = t[j];
    if (s) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') s = false; continue; }
    if (c === '"') s = true;
    else if (c === "{" || c === "[") d++;
    else if (c === "}" || c === "]") { d--; if (!d) return t.slice(i, j + 1); }
  }
  return null;
}
function deref(f, v) { if (typeof v !== "string" || !/^\$[0-9a-f]+$/i.test(v)) return v; const key = v.slice(1), m = f.match(new RegExp("(?:^|[^0-9a-zA-Z])" + key + ":T([0-9a-f]+),")); if (!m) return ""; const start = m.index + m[0].length, len = parseInt(m[1], 16); let out = "", bytes = 0, i = start; const enc = new TextEncoder(); while (i < f.length && bytes < len) { const ch = f.codePointAt(i), s = String.fromCodePoint(ch); bytes += enc.encode(s).length; out += s; i += s.length; } return out; }
export function parse(html, id, region) {
  const f = flight(html);
  const a = f.indexOf('{"level":{"id":"' + id + '"');
  if (a < 0) return null;
  const raw = grab(f, a);
  if (!raw) return null;
  const o = JSON.parse(raw), L = o.level || {};
  const ids = {};
  ids[REG[region] || region] = String(id);
  (o.otherRegions || []).forEach(r => { const k = REG[r.region]; k && r.guid && !ids[k] && (ids[k] = String(r.guid)); });
  const players = (L.player_count || (o.recommendations || []).find(x => String(x.guid) === String(id))?.player_count || []).map(String);
  return {
    id: String(id), region: REG[region] || region,
    name: L.name || "", short: deref(f, L.short_description) || "", description: deref(f, L.description) || "",
    genre: L.category_name || "", tags: L.tags || [],
    players, avgTime: (L.stats && L.stats.average_time_elapsed) ?? L.average_time_elapsed ?? null,
    controls: L.control_types || [], languages: L.translated_languages || [],
    cover: (L.thumbnail && L.thumbnail.url) || L.thumbnail_url || "",
    screenshots: (L.screenshots || []).map(s => s.url).slice(0, 6),
    popularity: (L.stats && (L.stats.popularity_30d ?? L.stats.popularity)) ?? null,
    recommendation: (L.stats && L.stats.recommendation) ?? null,
    rank: L.rank || null,
    created: L.created_at || null, creator: (L.creator && typeof L.creator === "object" && String(L.creator.uid ?? L.creator.id ?? L.creator.user_id ?? "")) || null, creatorName: (L.creator && (L.creator.username || L.creator.nickname || L.creator.name)) || "", creatorAvatar: (L.creator && /^https:\/\//.test(L.creator.avatar_url || "") && L.creator.avatar_url) || "",
    seen: Object.fromEntries((o.recommendations || []).filter(x => x && x.guid && x.player_count && x.player_count.length).map(x => [String(x.guid), x.player_count.map(String)])), comments: ((o.initialComments && o.initialComments.data) || []).slice(0, 12).map(c => ({ u: (c.user && c.user.username) || "", av: (c.user && /^https:\/\//.test(c.user.avatar_url || "") && c.user.avatar_url) || "", t: String(c.content || "").slice(0, 600), r: !!c.is_recommended, l: +c.like_count || 0, at: c.created_at || "" })), commentsTotal: (o.initialComments && o.initialComments.total) || ((o.initialComments && o.initialComments.data) || []).length, ids, url: "https://miliastra.world/levels/" + id + "?region=" + region,
    checked: new Date().toISOString(),
  };
}

/* Theme counts: how often each built-in theme was switched to, and how many have it as a favorite.
   Needs a D1 database bound to this worker as DB; the table makes itself. Only a theme's name and two
   numbers are stored, nothing about who sent them. Without the database this answers 503. */
const THEMES_JS = "https://snommellow.github.io/snomnom-organizer-/next/js/themes.js";
let ready = null, known = null, knownAt = 0;
const hits = new Map();
// at most 40 changes a minute from one address; kept in memory only, never saved
function tooMany(ip) {
  const now = Date.now(), e = hits.get(ip);
  if (hits.size > 5000) hits.clear();
  if (!e || now - e.at > 60000) { hits.set(ip, { at: now, n: 1 }); return false; }
  return ++e.n > 40;
}
// only themes that are in the published app can be counted
async function isTheme(id) {
  if (!known || Date.now() - knownAt > 3600000) {
    const r = await fetch(THEMES_JS, { cf: { cacheTtl: 3600 } });
    const ids = r.ok ? [...(await r.text()).matchAll(/"id":"([a-z0-9]+)"/g)].map(m => m[1]) : [];
    if (ids.length) { known = new Set(ids); knownAt = Date.now(); }
  }
  return !!known && known.has(id);
}
async function themes(req, env, h) {
  if (!env || !env.DB) return json({ error: "Counts are not set up" }, 503, h);
  ready = ready || env.DB.prepare("CREATE TABLE IF NOT EXISTS themes (id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0, favs INTEGER NOT NULL DEFAULT 0)").run();
  try { await ready; } catch (e) { ready = null; return json({ error: "Counts are not available" }, 503, h); }
  const fresh = { ...h, "Cache-Control": "no-store" };
  if (req.method === "GET") {
    const { results } = await env.DB.prepare("SELECT id, views, favs FROM themes").all();
    return json({ counts: Object.fromEntries(results.map(r => [r.id, [r.views, r.favs]])) }, 200, fresh);
  }
  if (req.method !== "POST") return json({ error: "Use GET or POST" }, 405, h);
  if (!ALLOW.includes(req.headers.get("Origin") || "")) return json({ error: "Not allowed" }, 403, h);
  if (tooMany(req.headers.get("CF-Connecting-IP") || "")) return json({ error: "Too many at once" }, 429, h);
  let b; try { b = JSON.parse((await req.text()).slice(0, 200)); } catch (e) { b = null; }
  const add = b && new Map([["view", [1, 0]], ["fav", [0, 1]], ["unfav", [0, -1]]]).get(b.do);
  if (!add || typeof b.id !== "string" || !(await isTheme(b.id))) return json({ error: "Unknown theme or action" }, 400, h);
  const r = await env.DB.prepare("INSERT INTO themes (id, views, favs) VALUES (?1, ?2, MAX(0, ?3)) ON CONFLICT(id) DO UPDATE SET views = views + ?2, favs = MAX(0, favs + ?3) RETURNING views, favs").bind(b.id, add[0], add[1]).first();
  return json({ id: b.id, count: [r.views, r.favs] }, 200, fresh);
}

export function ranks(html) { const f = flight(html), out = {}; const re = /"guid":"?(\d+)/g; let m, last = null; const hits = []; while ((m = re.exec(f))) hits.push([m[1], m.index]); hits.forEach(([g, at], n) => { const end = n + 1 < hits.length ? hits[n + 1][1] : f.length; const pc = f.slice(at, end).match(/"player_count":\[([^\]]*)\]/); if (pc && !out[g]) { const v = (pc[1].match(/\d+/g) || []); v.length && (out[g] = v); } }); return out; } export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get("Origin") || "";
    const h = cors(origin);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    if (origin && !ALLOW.includes(origin)) return json({ error: "Not allowed" }, 403, h);
    const u = new URL(req.url);
    if (u.pathname === "/themes") return themes(req, env, h);
    const cm = u.pathname.match(/^\/creator\/(\d{3,14})$/); if (cm) { const pg = await fetch("https://miliastra.world/creators/" + cm[1], { headers: { "User-Agent": "SnomnomOrganizerRelay/1.0 (+https://snommellow.github.io/snomnom-organizer-/; one page per request, cached a week)", "Accept": "text/html" } }); if (pg.status === 404) return json({ seen: {} }, 200, h); if (!pg.ok) return json({ error: "miliastra.world answered " + pg.status }, 502, h); return json({ seen: ranks(await pg.text()), checked: new Date().toISOString() }, 200, h); } if (u.pathname === "/rankings") { const rg = (u.searchParams.get("region") || "na").toLowerCase().replace(/[^a-z]/g, "") || "na"; const pg = await fetch("https://miliastra.world/rankings/hot?region=" + rg, { headers: { "User-Agent": "SnomnomOrganizerRelay/1.0 (+https://snommellow.github.io/snomnom-organizer-/; one page per request, cached a day)", "Accept": "text/html" } }); if (!pg.ok) return json({ error: "miliastra.world answered " + pg.status }, 502, h); return json({ seen: ranks(await pg.text()), checked: new Date().toISOString() }, 200, { ...h, "Cache-Control": "public, max-age=" + DAY }); } const m = u.pathname.match(/^\/level\/(\d{6,14})$/);
    if (!m) return json({ error: "Use /level/<id>?region=na" }, 404, h);
    const region = (u.searchParams.get("region") || "na").toLowerCase().replace(/[^a-z]/g, "") || "na";
    const key = new Request("https://snomnom-relay.cache/v6/level/" + m[1] + "?region=" + region);
    const cache = caches.default;
    const hit = await cache.match(key);
    if (hit) { const r = new Response(hit.body, hit); Object.entries(h).forEach(([k, v]) => r.headers.set(k, v)); r.headers.set("x-cache", "hit"); return r; }
    const page = await fetch("https://miliastra.world/levels/" + m[1] + "?region=" + region, {
      headers: { "User-Agent": "SnomnomOrganizerRelay/1.0 (+https://snommellow.github.io/snomnom-organizer-/; one stage per request, cached a day)", "Accept": "text/html" },
    });
    if (page.status === 404) return json({ error: "Stage not found" }, 404, h);
    if (!page.ok) return json({ error: "miliastra.world answered " + page.status }, 502, h);
    const data = parse(await page.text(), m[1], region);
    if (!data) return json({ error: "Stage not found on the page" }, 404, h);
    const res = json(data, 200, { ...h, "Cache-Control": "public, max-age=" + DAY });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
