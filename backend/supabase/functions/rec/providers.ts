// Data providers. Every music fact the app shows comes from one of these:
//  - Apple Music charts via Apple's public Marketing Tools RSS feed (official chart: "most played" per storefront)
//  - Apple iTunes Search / Lookup API (verified song / artist / album records, release dates)
//  - MusicBrainz (open data, CC0) to verify where an artist is from, so "Kenyan artists" really are Kenyan
// Spotify, YouTube Music and Chartmetric are NOT used: see backend/README.md for why (terms / licensing / no public chart API).
import { admin } from './util.ts';

const UA = 'Reelwish/1.0 (https://reelwish-nine.vercel.app)';
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Apple storefronts we keep charts for
export const STORES = ['ke', 'ng', 'za', 'gh', 'tz', 'ug', 'eg', 'us', 'gb', 'ca', 'au', 'in', 'br', 'mx', 'de', 'fr', 'jp', 'kr'];
export const COUNTRY_NAMES: Record<string, string> = {
  KE: 'Kenya', NG: 'Nigeria', ZA: 'South Africa', GH: 'Ghana', TZ: 'Tanzania', UG: 'Uganda', EG: 'Egypt', US: 'United States', GB: 'United Kingdom',
  CA: 'Canada', AU: 'Australia', IN: 'India', BR: 'Brazil', MX: 'Mexico', DE: 'Germany', FR: 'France', JP: 'Japan', KR: 'South Korea', GLOBAL: 'Global',
};
const FRESH_MS = 6 * 3600e3;

export const norm = (s: string) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
export const artistParts = (a: string) => String(a || '').split(/\s*(?:,|&|\bfeat\.?\b|\bft\.?\b|\bx\b|\bwith\b)\s*/i).map((x) => x.trim()).filter(Boolean);
export const primaryArtist = (a: string) => artistParts(a)[0] || String(a || '').trim();

async function getJSON(url: string, headers: Record<string, string> = {}, tries = 3, timeoutMs = 9000): Promise<any> {
  let last: unknown = null;
  for (let i = 0; i < tries; i++) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json', ...headers }, signal: ac.signal });
      const txt = await r.text(); clearTimeout(t);
      if (r.ok) return JSON.parse(txt);
      last = new Error('HTTP ' + r.status);
      if (r.status !== 429 && r.status < 500) break;
    } catch (e) { clearTimeout(t); last = e; }
    await sleep(900 * (i + 1));
  }
  throw last;
}

export type ChartItem = { rank: number; id: string; name: string; artist: string; artistId: string | null; release: string | null; genres: string[]; url: string | null };

export async function appleChart(cc: string, kind: 'songs' | 'albums', limit: number): Promise<ChartItem[]> {
  const j = await getJSON(`https://rss.marketingtools.apple.com/api/v2/${cc}/music/most-played/${limit}/${kind}.json`);
  const rs = j?.feed?.results; if (!Array.isArray(rs) || !rs.length) throw new Error('chart shape');
  return rs.map((r: any, i: number) => ({
    rank: i + 1, id: String(r.id), name: String(r.name || '').trim(), artist: String(r.artistName || '').trim(), artistId: r.artistId ? String(r.artistId) : null,
    release: r.releaseDate || null, genres: (r.genres || []).map((g: any) => g?.name).filter((g: string) => g && g !== 'Music'), url: r.url || null,
  })).filter((x: ChartItem) => x.name && x.artist);
}

// Artists are derived from the songs chart: points = 51 - rank for each song, summed per primary artist
export function artistsFromSongs(songs: ChartItem[], max = 40) {
  const m = new Map<string, any>();
  for (const s of songs) {
    const name = primaryArtist(s.artist), k = norm(name); if (!k) continue;
    const e = m.get(k) || { name, key: k, artistId: s.artistId, score: 0, songs: [] as string[], genres: new Map<string, number>(), bestRank: s.rank };
    e.score += Math.max(1, 51 - s.rank); e.bestRank = Math.min(e.bestRank, s.rank);
    if (e.songs.length < 3) e.songs.push(s.name);
    for (const g of s.genres) e.genres.set(g, (e.genres.get(g) || 0) + 1);
    m.set(k, e);
  }
  return [...m.values()].sort((a, b) => b.score - a.score).slice(0, max).map((e, i) => ({
    rank: i + 1, name: e.name, key: e.key, artistId: e.artistId, songs: e.songs, genres: [...e.genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]),
  }));
}

export async function syncCharts(maxStores = 6, force = false) {
  const db = admin();
  const { data: rows } = await db.from('rec_chart').select('scope,kind,fetched_at').eq('provider', 'apple');
  const age = new Map<string, number>(); for (const r of rows || []) age.set(r.scope + ':' + r.kind, Date.parse(r.fetched_at));
  const order = STORES.map((s) => ({ s, t: Math.min(age.get(s.toUpperCase() + ':songs') ?? 0, age.get(s.toUpperCase() + ':albums') ?? 0) })).sort((a, b) => a.t - b.t);
  const todo = order.filter((o) => force || Date.now() - o.t > FRESH_MS).slice(0, maxStores);
  const done: string[] = [], failed: string[] = [];
  for (const { s } of todo) {
    const scope = s.toUpperCase();
    try {
      const songs = await appleChart(s, 'songs', 50);
      await db.from('rec_chart').upsert({ provider: 'apple', scope, kind: 'songs', items: songs, fetched_at: new Date().toISOString() });
      await db.from('rec_chart').upsert({ provider: 'apple', scope, kind: 'artists', items: artistsFromSongs(songs), fetched_at: new Date().toISOString() });
      await sleep(500);
      try { const al = await appleChart(s, 'albums', 25); await db.from('rec_chart').upsert({ provider: 'apple', scope, kind: 'albums', items: al, fetched_at: new Date().toISOString() }); } catch (_) { /* albums optional */ }
      done.push(scope);
    } catch (_) { failed.push(scope); }
    await sleep(700);
  }
  if (done.length) await rebuildGlobal();
  return { done, failed, remaining: Math.max(0, order.filter((o) => force || Date.now() - o.t > FRESH_MS).length - todo.length) };
}

// GLOBAL = rank aggregation across every synced storefront (honestly labelled as such in the UI)
export async function rebuildGlobal() {
  const db = admin();
  const { data } = await db.from('rec_chart').select('scope,kind,items').eq('provider', 'apple').neq('scope', 'GLOBAL');
  const songs = new Map<string, any>(), albums = new Map<string, any>();
  const stores = new Set<string>();
  for (const r of data || []) {
    const into = r.kind === 'songs' ? songs : r.kind === 'albums' ? albums : null; if (!into) continue; stores.add(r.scope);
    const top = r.kind === 'songs' ? 50 : 25;
    for (const it of r.items as ChartItem[]) {
      const k = norm(it.name) + '|' + norm(primaryArtist(it.artist)); const e = into.get(k) || { ...it, score: 0, stores: 0 };
      e.score += top + 1 - it.rank; e.stores += 1; into.set(k, e);
    }
  }
  const rank = (m: Map<string, any>, n: number) => [...m.values()].sort((a, b) => b.score - a.score).slice(0, n).map((e, i) => ({ ...e, rank: i + 1, score: undefined, stores: e.stores }));
  const gs = rank(songs, 50), ga = rank(albums, 25);
  const now = new Date().toISOString();
  if (gs.length) {
    await db.from('rec_chart').upsert({ provider: 'apple', scope: 'GLOBAL', kind: 'songs', items: gs, fetched_at: now });
    await db.from('rec_chart').upsert({ provider: 'apple', scope: 'GLOBAL', kind: 'artists', items: artistsFromSongs(gs), fetched_at: now });
  }
  if (ga.length) await db.from('rec_chart').upsert({ provider: 'apple', scope: 'GLOBAL', kind: 'albums', items: ga, fetched_at: now });
  return stores.size;
}

/* ---------- artist origin verification (MusicBrainz, CC0 data) ---------- */
export async function lookupOrigin(name: string): Promise<{ origin: string | null; mbid: string | null; status: string }> {
  const q = encodeURIComponent('artist:"' + name.replace(/["\\]/g, ' ') + '"');
  const j = await getJSON(`https://musicbrainz.org/ws/2/artist?query=${q}&fmt=json&limit=4`, {}, 2, 9000);
  const exact = (j?.artists || []).filter((a: any) => (a.score ?? 0) >= 90 && (norm(a.name) === norm(name) || (a.aliases || []).some((x: any) => norm(x.name) === norm(name))));
  if (exact.length !== 1) return { origin: null, mbid: null, status: exact.length ? 'ambiguous' : 'unmatched' };
  const a = exact[0]; let cc: string | null = a.country || a.area?.['iso-3166-1-codes']?.[0] || null; if (cc === 'XW' || cc === 'XE') cc = null;
  return { origin: cc, mbid: a.id || null, status: cc ? 'ok' : 'no-country' };
}

// Verify a few new chart artists per run (MusicBrainz asks for max 1 request/second)
export async function enrich(max = 14) {
  const db = admin();
  const { data: charts } = await db.from('rec_chart').select('scope,items').eq('provider', 'apple').eq('kind', 'artists');
  const want = new Map<string, { name: string; pri: number }>();
  const pri = (s: string) => ['KE', 'NG', 'ZA', 'GH', 'TZ', 'UG'].includes(s) ? 0 : s === 'GLOBAL' ? 3 : 1;
  for (const c of charts || []) for (const it of c.items || []) { const k = 'artist:' + it.key; const p = pri(c.scope) * 100 + it.rank; if (!want.has(k) || want.get(k)!.pri > p) want.set(k, { name: it.name, pri: p }); }
  const keys = [...want.keys()]; if (!keys.length) return { checked: 0, pending: 0 };
  const have = new Map<string, any>(); for (let i = 0; i < keys.length; i += 150) { const { data } = await db.from('rec_entity').select('key,origin_country,checked_at,locked').in('key', keys.slice(i, i + 150)); for (const r of data || []) have.set(r.key, r); }
  const due = keys.filter((k) => { const h = have.get(k); if (!h) return true; if (h.locked) return false; const age = Date.now() - Date.parse(h.checked_at); return h.origin_country ? age > 120 * 864e5 : age > 14 * 864e5; })
    .sort((a, b) => want.get(a)!.pri - want.get(b)!.pri);
  let checked = 0;
  for (const k of due.slice(0, max)) {
    const nm = want.get(k)!.name;
    try {
      const r = await lookupOrigin(nm);
      await db.from('rec_entity').upsert({ key: k, kind: 'artist', name: nm, origin_country: r.origin, mbid: r.mbid, source: r.status, checked_at: new Date().toISOString() });
      checked++;
    } catch (_) { break; /* MusicBrainz busy: stop and try again on the next tick */ }
    await sleep(1150);
  }
  return { checked, pending: Math.max(0, due.length - checked) };
}

/* ---------- Apple iTunes Search / Lookup (cached) ---------- */
async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T | null> {
  const db = admin();
  const { data } = await db.from('rec_cache').select('payload,expires_at').eq('key', key).maybeSingle();
  if (data && Date.parse(data.expires_at) > Date.now()) return data.payload as T;
  try {
    const v = await fn(); await db.from('rec_cache').upsert({ key, payload: v as any, expires_at: new Date(Date.now() + ttlMs).toISOString() }); return v;
  } catch (_) { return data ? (data.payload as T) : null; } // provider down: serve the stale copy
}
const store = (cc: string) => (STORES.includes(cc.toLowerCase()) ? cc.toLowerCase() : 'us');
export type Hit = { kind: 'song' | 'artist' | 'album'; name: string; artist: string; artistId: string | null; album?: string; release: string | null; genre: string | null; url: string | null };

export async function itunesSearch(term: string, cc: string, entity: 'song' | 'musicArtist' | 'album', limit = 8): Promise<Hit[]> {
  const t = term.trim().slice(0, 60); if (t.length < 2) return [];
  const key = `its:${store(cc)}:${entity}:${norm(t)}`;
  const r = await cached<Hit[]>(key, 12 * 3600e3, async () => {
    const j = await getJSON(`https://itunes.apple.com/search?term=${encodeURIComponent(t)}&country=${store(cc)}&entity=${entity}&limit=${limit}`, {}, 2, 8000);
    return (j.results || []).map((x: any): Hit | null => {
      if (entity === 'song' && x.trackName && x.artistName) return { kind: 'song', name: x.trackName, artist: x.artistName, artistId: x.artistId ? String(x.artistId) : null, album: x.collectionName, release: x.releaseDate ? String(x.releaseDate).slice(0, 10) : null, genre: x.primaryGenreName || null, url: x.trackViewUrl || null };
      if (entity === 'musicArtist' && x.artistName) return { kind: 'artist', name: x.artistName, artist: x.artistName, artistId: x.artistId ? String(x.artistId) : null, release: null, genre: x.primaryGenreName || null, url: x.artistLinkUrl || null };
      if (entity === 'album' && x.collectionName && x.artistName) return { kind: 'album', name: x.collectionName, artist: x.artistName, artistId: x.artistId ? String(x.artistId) : null, release: x.releaseDate ? String(x.releaseDate).slice(0, 10) : null, genre: x.primaryGenreName || null, url: x.collectionViewUrl || null };
      return null;
    }).filter(Boolean);
  });
  return r || [];
}

export async function artistSongs(artistId: string, cc: string, limit = 8): Promise<Hit[]> {
  if (!/^\d{3,12}$/.test(artistId)) return [];
  const r = await cached<Hit[]>(`itl:${store(cc)}:${artistId}`, 24 * 3600e3, async () => {
    const j = await getJSON(`https://itunes.apple.com/lookup?id=${artistId}&entity=song&limit=${limit + 6}&country=${store(cc)}`, {}, 2, 8000);
    return (j.results || []).filter((x: any) => x.kind === 'song' && x.trackName).map((x: any): Hit => ({ kind: 'song', name: x.trackName, artist: x.artistName, artistId, album: x.collectionName, release: x.releaseDate ? String(x.releaseDate).slice(0, 10) : null, genre: x.primaryGenreName || null, url: x.trackViewUrl || null }));
  });
  return (r || []).slice(0, limit);
}
