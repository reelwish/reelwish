// Recommendation engine: understands the question, picks the right source, verifies, personalises, labels.
// Rules that are never broken here:
//  * every music suggestion comes from provider data (a chart row or an iTunes/Apple record). Nothing is invented.
//  * "chart" = a ranking published by the named provider. "recommended" = our algorithm. "editorial" = our curated pools.
//  * names are de-duplicated on a normalised key, and answers already chosen in this challenge are never offered again.
import { admin } from './util.ts';
import { artistSongs, COUNTRY_NAMES, itunesSearch, norm, primaryArtist, STORES } from './providers.ts';

export type Aff = { artists?: Record<string, number>; genres?: Record<string, number>; tags?: Record<string, number>; rej?: Record<string, number>; skips?: number };
export type Req = { op: string; category?: string; title?: string; question?: string; qIndex?: number; answers?: string[]; country?: string; query?: string; exclude?: string[]; aff?: Aff; limit?: number };
type Item = { text: string; title: string; sub?: string; badge?: string; key: string; artist?: string; genre?: string | null; release?: string | null; url?: string | null; tags?: string[] };
type Section = { id: string; label: 'chart' | 'recommended' | 'editorial' | 'community' | 'search'; title: string; note: string; items: Item[] };

const WORDS: Record<string, { n: string[]; d: string[] }> = {
  KE: { n: ['kenya'], d: ['kenyan'] }, NG: { n: ['nigeria'], d: ['nigerian'] }, ZA: { n: ['south africa'], d: ['south african'] }, GH: { n: ['ghana'], d: ['ghanaian'] },
  TZ: { n: ['tanzania'], d: ['tanzanian'] }, UG: { n: ['uganda'], d: ['ugandan'] }, EG: { n: ['egypt'], d: ['egyptian'] }, US: { n: ['usa', 'united states', 'america'], d: ['american'] },
  GB: { n: ['uk', 'united kingdom', 'england', 'britain'], d: ['british'] }, CA: { n: ['canada'], d: ['canadian'] }, AU: { n: ['australia'], d: ['australian'] }, IN: { n: ['india'], d: ['indian'] },
  BR: { n: ['brazil'], d: ['brazilian'] }, MX: { n: ['mexico'], d: ['mexican'] }, DE: { n: ['germany'], d: ['german'] }, FR: { n: ['france'], d: ['french'] }, JP: { n: ['japan'], d: ['japanese'] }, KR: { n: ['korea', 'south korea'], d: ['korean'] },
};
function countryIn(s: string): { cc: string; demonym: boolean } | null {
  for (const [cc, w] of Object.entries(WORDS)) {
    for (const d of w.d) if (new RegExp('\\b' + d + '\\b').test(s)) return { cc, demonym: true };
    for (const n of w.n) if (new RegExp('\\b' + n + '\\b').test(s)) return { cc, demonym: false };
  }
  return null;
}
const validCC = (c?: string) => { const u = String(c || '').toUpperCase(); return /^[A-Z]{2}$/.test(u) ? u : 'GLOBAL'; };
const clip = (s: unknown, n: number) => String(s ?? '').replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, n);

export type Ctx = { domain: 'music' | 'text'; kind: 'song' | 'artist' | 'album' | 'genre' | 'text'; scope: 'local' | 'country' | 'global'; cc: string; userCC: string; note: string };
export function understand(r: Req): Ctx {
  const cat = clip(r.category, 20), q = clip(r.question, 120).toLowerCase(), t = clip(r.title, 60).toLowerCase(), both = q + ' ' + t;
  const userCC = validCC(r.country);
  if (cat !== 'Music') return { domain: 'text', kind: 'text', scope: 'country', cc: userCC, userCC, note: '' };
  const kind = /\bgenres?\b/.test(q) ? 'genre' : (/\bartists?\b/.test(q) || /\bartists\b/.test(t)) ? 'artist' : /\balbums?\b/.test(q) ? 'album' : 'song';
  const ex = countryIn(both); const global = /\b(global|worldwide|international|world)\b/.test(both); const localWord = /\b(local|homegrown|home grown)\b/.test(both);
  if (global && !ex) return { domain: 'music', kind, scope: 'global', cc: userCC, userCC, note: '' };
  if (ex) return { domain: 'music', kind, scope: (kind === 'artist' || ex.demonym || /\bfrom\b/.test(both) || localWord) ? 'local' : 'country', cc: ex.cc, userCC, note: '' };
  if (localWord) return { domain: 'music', kind, scope: 'local', cc: userCC, userCC, note: '' };
  return { domain: 'music', kind, scope: 'country', cc: userCC, userCC, note: '' };
}

/* ---------- helpers ---------- */
const db = () => admin();
async function chartRow(scope: string, kind: string) {
  const { data } = await db().from('rec_chart').select('items,fetched_at').eq('provider', 'apple').eq('scope', scope).eq('kind', kind).maybeSingle();
  return data as { items: any[]; fetched_at: string } | null;
}
async function origins(names: string[]) {
  const keys = [...new Set(names.map((n) => 'artist:' + norm(primaryArtist(n))))]; const m = new Map<string, string | null>();
  for (let i = 0; i < keys.length; i += 150) { const { data } = await db().from('rec_entity').select('key,origin_country').in('key', keys.slice(i, i + 150)); for (const r of data || []) m.set(r.key, r.origin_country); }
  return (n: string) => m.get('artist:' + norm(primaryArtist(n))) ?? null;
}
const yr = (d?: string | null) => (d ? String(d).slice(0, 4) : '');
const cname = (cc: string) => COUNTRY_NAMES[cc] || cc;
function fmtAnswer(kind: string, name: string, artist?: string) {
  if (kind === 'song' && artist) { const full = `${name} - ${primaryArtist(artist)}`; return full.length <= 40 ? full : name.slice(0, 40); }
  return name.slice(0, 40);
}
function parseUsed(answers: string[] = [], exclude: string[] = []) {
  const s = new Set<string>();
  for (const a of [...answers, ...exclude]) { const v = clip(a, 80); if (!v) continue; s.add(norm(v)); const p = v.split(' - '); if (p.length > 1) { s.add(norm(p[0])); s.add(norm(p[p.length - 1])); } }
  return s;
}
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };

/* ---------- music ---------- */
async function musicSections(r: Req, c: Ctx): Promise<{ sections: Section[]; updated: string | null; stale: boolean; scopeUsed: string; notes: string[] }> {
  const aff = r.aff || {}, used = parseUsed(r.answers, r.exclude), rej = aff.rej || {};
  const kindRow = c.kind === 'genre' ? 'songs' : c.kind === 'artist' ? 'artists' : c.kind === 'album' ? 'albums' : 'songs';
  const homeCC = c.cc; const notes: string[] = [];
  let scopeUsed = c.scope === 'global' || !STORES.includes(homeCC.toLowerCase()) ? 'GLOBAL' : homeCC;
  if (scopeUsed === 'GLOBAL' && c.scope !== 'global') notes.push(`No Apple Music chart for ${cname(homeCC)} yet, showing the global chart.`);
  let home = await chartRow(scopeUsed, kindRow);
  if (!home && scopeUsed !== 'GLOBAL') { scopeUsed = 'GLOBAL'; home = await chartRow('GLOBAL', kindRow); notes.push(`${cname(homeCC)} chart unavailable right now, showing the global chart.`); }
  if (!home) return { sections: [], updated: null, stale: true, scopeUsed, notes };

  // candidate pool
  type Cand = { name: string; artist: string; genres: string[]; rank: number; release: string | null; url: string | null; from: string; key: string };
  let pool: Cand[] = [];
  const asCand = (it: any, from: string): Cand => ({
    name: it.name, artist: c.kind === 'artist' ? it.name : it.artist, genres: it.genres || [], rank: it.rank, release: it.release || null, url: it.url || null, from,
    key: c.kind === 'artist' ? 'artist:' + norm(it.name) : `${c.kind}:${norm(it.name)}|${norm(primaryArtist(it.artist || ''))}`,
  });
  if (c.scope === 'local') {
    const order = [...new Set([scopeUsed, homeCC, 'KE', 'TZ', 'UG', 'NG', 'ZA', 'GH', 'EG', 'GLOBAL', 'US', 'GB'])].filter((s) => s === 'GLOBAL' || STORES.includes(s.toLowerCase()));
    const rows: { scope: string; items: any[] }[] = [];
    for (const s of order) { const row = s === scopeUsed ? home : await chartRow(s, kindRow); if (row) rows.push({ scope: s, items: row.items }); }
    const all = rows.flatMap((x) => x.items.map((i: any) => (c.kind === 'artist' ? i.name : i.artist)));
    const originOf = await origins(all);
    const seen = new Set<string>();
    for (const x of rows) for (const it of x.items) {
      const who = c.kind === 'artist' ? it.name : it.artist; if (originOf(who) !== homeCC) continue;
      const cand = asCand(it, x.scope); if (seen.has(cand.key)) continue; seen.add(cand.key);
      if (x.scope !== scopeUsed) cand.rank = 100 + it.rank; // charting elsewhere: rank below the home chart
      pool.push(cand);
    }
    if (!pool.length) notes.push(`We are still verifying which chart artists are from ${cname(homeCC)}. Try again in a few minutes.`);
  } else pool = home.items.map((it) => asCand(it, scopeUsed));

  // personalisation signals (all optional)
  const gAff = aff.genres || {}, aAff = aff.artists || {};
  const seeds = Object.entries(aAff).filter(([, w]) => w >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
  const answerArtists = (r.answers || []).map((a) => clip(a, 80)).filter(Boolean);
  const personal: Item[] = [];

  if (c.kind === 'genre') {
    const tally = new Map<string, number>();
    for (const p of pool) for (const g of p.genres) tally.set(g, (tally.get(g) || 0) + Math.max(1, 51 - p.rank));
    pool = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([g], i) => ({ name: g, artist: '', genres: [g], rank: i + 1, release: null, url: null, from: scopeUsed, key: 'genre:' + norm(g) }));
    for (const [g, w] of Object.entries(gAff).sort((a, b) => b[1] - a[1]).slice(0, 3)) if (w >= 2 && pool.some((p) => norm(p.name) === norm(g)) && !used.has(norm(g)))
      personal.push({ text: g.slice(0, 40), title: g, badge: 'Based on your picks', key: 'genre:' + norm(g), genre: g });
  } else if (c.kind === 'song') {
    for (const seed of seeds.slice(0, 2)) {
      try {
        const hits = await itunesSearch(seed, c.cc, 'musicArtist', 3); const h = hits.find((x) => norm(x.artist) === norm(seed)); if (!h?.artistId) continue;
        for (const s of (await artistSongs(h.artistId, c.cc, 4))) {
          const key = `song:${norm(s.name)}|${norm(primaryArtist(s.artist))}`; if (used.has(norm(s.name)) || personal.some((p) => p.key === key)) continue;
          personal.push({ text: fmtAnswer('song', s.name, s.artist), title: s.name, sub: `${primaryArtist(s.artist)}${s.release ? ' · ' + yr(s.release) : ''}`, badge: `Because you picked ${h.artist}`, key, artist: primaryArtist(s.artist), genre: s.genre, release: s.release, url: s.url });
        }
      } catch (_) { /* provider unavailable: skip personal block */ }
    }
  } else if (c.kind === 'artist') {
    const genreOf = async (n: string) => { try { const h = (await itunesSearch(n, c.cc, 'musicArtist', 3)).find((x) => norm(x.artist) === norm(n)); return h?.genre || null; } catch (_) { return null; } };
    const seedNames = [...answerArtists, ...seeds].filter((x, i, a) => a.findIndex((y) => norm(y) === norm(x)) === i).slice(0, 2);
    for (const sn of seedNames) {
      const g = await genreOf(sn); if (!g) continue;
      for (const p of pool.filter((x) => x.genres.includes(g) && norm(x.name) !== norm(sn) && !used.has(norm(x.name))).slice(0, 3))
        if (!personal.some((q) => q.key === p.key)) personal.push({ text: p.name.slice(0, 40), title: p.name, sub: g, badge: `Similar to ${sn}`, key: p.key, artist: p.name, genre: g });
    }
  }

  // score + filter chart pool
  const scored = pool.filter((p) => !used.has(norm(p.name)) && (rej[p.key] || 0) < 2).map((p) => {
    let s = 60 - Math.min(p.rank, 100) + (c.kind === 'genre' ? 0 : 0);
    for (const g of p.genres) s += (gAff[g] || 0) * 3; s += (aAff[p.artist] || 0) * 4; s -= (rej[p.key] || 0) * 18; s += hash(p.key + new Date().toISOString().slice(0, 10)) * 2;
    return { p, s };
  }).sort((a, b) => b.s - a.s);
  const personalKeys = new Set(personal.map((x) => x.key));
  const limit = Math.min(14, Math.max(4, r.limit || 10));
  const label = c.scope === 'global' || scopeUsed === 'GLOBAL' ? 'Global' : cname(scopeUsed);
  const chartItems: Item[] = scored.filter((x) => !personalKeys.has(x.p.key)).slice(0, limit).map(({ p }) => {
    const onHome = p.from === scopeUsed && p.rank <= 100;
    const badge = c.kind === 'genre' ? `Most played · Apple Music ${label}` : onHome ? `Apple Music ${label} chart · #${p.rank}` : `Charting on Apple Music ${cname(p.from)}`;
    return { text: fmtAnswer(c.kind, p.name, p.artist), title: p.name, sub: c.kind === 'song' || c.kind === 'album' ? `${primaryArtist(p.artist)}${p.release ? ' · ' + yr(p.release) : ''}` : (p.genres[0] || ''), badge, key: p.key, artist: primaryArtist(p.artist), genre: p.genres[0] || null, release: p.release, url: p.url };
  });
  const noun = c.kind === 'artist' ? 'artists' : c.kind === 'album' ? 'albums' : c.kind === 'genre' ? 'genres' : 'songs';
  const title = c.scope === 'local' ? `Top ${WORDS[homeCC]?.d[0] ? WORDS[homeCC].d[0].replace(/^./, (x) => x.toUpperCase()) : cname(homeCC)} ${noun}` : c.scope === 'global' || scopeUsed === 'GLOBAL' ? `Trending ${noun} worldwide` : `Trending ${noun} in ${label}`;
  const note = c.scope === 'local'
    ? `Official Apple Music ${cname(homeCC)} chart, limited to artists verified as from ${cname(homeCC)} (MusicBrainz). Ranked by chart position.`
    : scopeUsed === 'GLOBAL' ? 'Apple Music charts combined across 18 storefronts. Ranked by chart position.' : `Official Apple Music "most played" chart for ${label}.`;
  const sections: Section[] = [];
  if (personal.length) sections.push({ id: 'personal', label: 'recommended', title: 'Picked for you', note: 'Our algorithm, based on what you chose before. Items are verified Apple Music records.', items: personal.slice(0, 6) });
  if (chartItems.length) sections.push({ id: 'chart', label: 'chart', title, note, items: chartItems });
  const stale = Date.now() - Date.parse(home.fetched_at) > 36 * 3600e3;
  return { sections, updated: home.fetched_at, stale, scopeUsed, notes };
}

/* ---------- text (non-music) ---------- */
let intentCache: { at: number; rows: any[] } | null = null;
async function intents() {
  if (intentCache && Date.now() - intentCache.at < 300e3) return intentCache.rows;
  const { data } = await db().from('rec_intent').select('id,pattern,category,priority').order('priority'); intentCache = { at: Date.now(), rows: data || [] }; return intentCache.rows;
}
async function textSections(r: Req, c: Ctx): Promise<Section[]> {
  const cat = clip(r.category, 20), q = clip(r.question, 120).toLowerCase(), aff = r.aff || {}, used = parseUsed(r.answers, r.exclude), rej = aff.rej || {};
  const rows = await intents(); let intent = 'generic.' + cat;
  for (const row of rows) { if (row.category && row.category !== cat) continue; try { if (new RegExp(row.pattern, 'i').test(q)) { intent = row.id; break; } } catch (_) { /* bad pattern */ } }
  const ids = intent === 'generic.' + cat ? [intent] : [intent, 'generic.' + cat];
  const { data } = await db().from('rec_editorial').select('intent,text,country,tags').in('intent', ids).in('country', ['*', c.cc]).eq('active', true).limit(120);
  const tagAff = aff.tags || {}; const day = new Date().toISOString().slice(0, 10);
  const ranked = (data || []).filter((x: any) => !used.has(norm(x.text)) && (rej['ed:' + norm(x.text)] || 0) < 2).map((x: any) => {
    let s = (x.intent === intent ? 10 : 0) + (x.country === c.cc ? 12 : 0);
    for (const t of x.tags || []) s += (tagAff[t] || 0) * 3; s -= (rej['ed:' + norm(x.text)] || 0) * 14; s += hash(x.text + day) * 4; return { x, s };
  }).sort((a: any, b: any) => b.s - a.s);
  const seen = new Set<string>(); const items: Item[] = [];
  for (const { x } of ranked) { const k = norm(x.text); if (seen.has(k)) continue; seen.add(k); items.push({ text: x.text, title: x.text, key: 'ed:' + k, badge: x.country === c.cc && c.cc !== 'GLOBAL' ? `Editorial · ${cname(c.cc)}` : 'Editorial', tags: x.tags }); if (items.length >= Math.min(12, r.limit || 10)) break; }
  const out: Section[] = [];
  // what other Reelwish users answered (shown only once 3+ different people gave the same answer)
  try {
    const { data: cr } = await db().rpc('top_answers', { p_challenge: clip(r.title, 40), p_q: Math.max(0, Math.min(4, r.qIndex ?? 0)) });
    const ci: Item[] = (cr || []).filter((x: any) => !used.has(norm(x.answer))).slice(0, 4).map((x: any) => ({ text: x.answer, title: x.answer, key: 'cm:' + norm(x.answer), badge: 'Popular with Reelwish users' }));
    if (ci.length) out.push({ id: 'community', label: 'community', title: 'Popular with people who did this', note: 'Answers at least 3 different Reelwish users gave. Anonymous.', items: ci });
  } catch (_) { /* optional */ }
  if (items.length) out.push({ id: 'editorial', label: 'editorial', title: c.cc !== 'GLOBAL' && ranked.some(({ x }: any) => x.country === c.cc) ? `Ideas for ${cname(c.cc)}` : 'Ideas', note: 'Curated by Reelwish, ordered by your country and what you tend to pick. Not chart data.', items });
  return out;
}

/* ---------- public entry points ---------- */
const NL = /\b(best|top|popular|trending|greatest|famous|hot|biggest)\b/;
export async function suggest(r: Req) {
  const c = understand(r);
  if (c.domain === 'music') {
    const m = await musicSections(r, c);
    return { ok: true, ctx: { domain: c.domain, kind: c.kind, scope: c.scope, country: c.cc, countryName: cname(c.cc), source: 'Apple Music', updated: m.updated, stale: m.stale, scopeUsed: m.scopeUsed }, sections: m.sections, notes: m.notes };
  }
  return { ok: true, ctx: { domain: 'text', kind: 'text', scope: 'country', country: c.cc, countryName: cname(c.cc), source: 'Reelwish editorial' }, sections: await textSections(r, c), notes: [] };
}

export async function search(r: Req) {
  const q = clip(r.query, 60); const c = understand(r); const used = parseUsed(r.answers, r.exclude);
  if (q.length < 2) return { ok: true, sections: [], ctx: {}, notes: [] };
  if (c.domain === 'music') {
    const ql = q.toLowerCase();
    // natural-language ask, e.g. "best musician in Kenya": answer it from the verified local chart, not as a literal search
    if (NL.test(ql) && /(musician|artist|singer|rapper|band|song|track|music)/.test(ql)) {
      const ex = countryIn(ql); const kind = /(song|track)/.test(ql) ? 'song' : 'artist';
      const c2: Ctx = { domain: 'music', kind, scope: ex ? (kind === 'artist' || ex.demonym || /\bfrom\b/.test(ql) ? 'local' : 'country') : /\bglobal|worldwide|world\b/.test(ql) ? 'global' : 'country', cc: ex?.cc || c.userCC, userCC: c.userCC, note: '' };
      const m = await musicSections({ ...r, answers: r.answers, limit: 10, aff: undefined }, c2);
      return { ok: true, ctx: { domain: 'music', kind, scope: c2.scope, country: c2.cc, countryName: cname(c2.cc), source: 'Apple Music', updated: m.updated, nl: true }, sections: m.sections.filter((s) => s.id === 'chart'), notes: m.notes };
    }
    const entity = c.kind === 'artist' ? 'musicArtist' : c.kind === 'album' ? 'album' : 'song';
    if (c.kind === 'genre') {
      const row = await chartRow(STORES.includes(c.cc.toLowerCase()) ? c.cc : 'GLOBAL', 'songs'); const g = new Set<string>(); for (const it of row?.items || []) for (const x of it.genres || []) if (norm(x).includes(norm(q))) g.add(x);
      return { ok: true, ctx: { domain: 'music', kind: 'genre' }, sections: g.size ? [{ id: 'search', label: 'search', title: 'Matching genres', note: 'Genres on the current Apple Music chart.', items: [...g].slice(0, 8).map((x) => ({ text: x.slice(0, 40), title: x, key: 'genre:' + norm(x), badge: 'Apple Music genre' })) }] : [], notes: [] };
    }
    let hits = []; try { hits = await itunesSearch(q, c.cc, entity as any, 8); } catch (_) { return { ok: false, error: 'search_unavailable', sections: [], notes: ['Search is unavailable right now. You can type your own answer.'] }; }
    const seen = new Set<string>(); const items: Item[] = [];
    for (const h of hits) {
      const key = `${h.kind}:${norm(h.name)}|${norm(primaryArtist(h.artist))}`; if (seen.has(key) || used.has(norm(h.name))) continue; seen.add(key);
      items.push({ text: fmtAnswer(h.kind, h.name, h.artist), title: h.name, sub: h.kind === 'artist' ? (h.genre || '') : `${primaryArtist(h.artist)}${h.release ? ' · ' + yr(h.release) : ''}`, badge: 'Verified on Apple Music', key, artist: primaryArtist(h.artist), genre: h.genre, release: h.release, url: h.url });
    }
    return { ok: true, ctx: { domain: 'music', kind: c.kind, source: 'Apple Music (iTunes Search)' }, sections: items.length ? [{ id: 'search', label: 'search', title: 'Matches', note: 'Verified records from Apple Music search. Release dates come from Apple.', items }] : [], notes: items.length ? [] : ['No verified match. Your own answer is perfectly fine.'] };
  }
  const { data } = await db().from('rec_editorial').select('text,country,tags').eq('active', true).in('country', ['*', c.cc]).ilike('text', `%${q.replace(/[%_]/g, ' ')}%`).limit(12);
  const seen = new Set<string>(); const items: Item[] = [];
  for (const x of data || []) { const k = norm(x.text); if (seen.has(k) || used.has(k)) continue; seen.add(k); items.push({ text: x.text, title: x.text, key: 'ed:' + k, badge: 'Editorial', tags: x.tags }); }
  return { ok: true, ctx: { domain: 'text' }, sections: items.length ? [{ id: 'search', label: 'search', title: 'Matches', note: 'From Reelwish editorial ideas.', items }] : [], notes: items.length ? [] : ['No match in our ideas. Your own answer is perfectly fine.'] };
}
