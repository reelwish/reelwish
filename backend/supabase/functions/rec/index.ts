// `rec`: Reelwish recommendation engine. verify_jwt is OFF on purpose (anonymous visitors get suggestions too);
// abuse is bounded by input limits, provider caching and idempotent, time-throttled background jobs.
import { admin, cors, json } from './util.ts';
import { enrich, syncCharts, STORES } from './providers.ts';
import { suggest, search, type Req } from './engine.ts';
import { INTENTS, POOLS, SEED_VERSION } from './editorial.ts';

async function seed() {
  const db = admin();
  const { data } = await db.from('rec_cache').select('payload').eq('key', 'seed:v').maybeSingle();
  if (data?.payload?.v === SEED_VERSION) return { seeded: false };
  await db.from('rec_intent').upsert(INTENTS.map(([id, pattern, category, priority]) => ({ id, pattern, category, priority })));
  const rows = POOLS.flatMap(([intent, country, tags, items]) => items.map((text) => ({ intent, text, country, tags })));
  for (let i = 0; i < rows.length; i += 100) await db.from('rec_editorial').upsert(rows.slice(i, i + 100), { onConflict: 'intent,text,country' });
  await db.from('rec_cache').upsert({ key: 'seed:v', payload: { v: SEED_VERSION }, expires_at: '2999-01-01T00:00:00Z' });
  return { seeded: true, intents: INTENTS.length, rows: rows.length };
}

// throttle so that a public caller cannot make the server hammer providers
async function due(key: string, minMs: number) {
  const db = admin(); const { data } = await db.from('rec_cache').select('payload').eq('key', key).maybeSingle();
  if (data && Date.now() - (data.payload?.at || 0) < minMs) return false;
  await db.from('rec_cache').upsert({ key, payload: { at: Date.now() }, expires_at: '2999-01-01T00:00:00Z' }); return true;
}

function clean(b: any): Req {
  const s = (v: unknown, n: number) => String(v ?? '').slice(0, n);
  const arr = (v: unknown, n: number, l: number) => (Array.isArray(v) ? v.slice(0, n).map((x) => s(x, l)) : []);
  const map = (v: any, n: number) => { const o: Record<string, number> = {}; if (v && typeof v === 'object') for (const [k, x] of Object.entries(v).slice(0, n)) if (typeof x === 'number' && isFinite(x)) o[s(k, 60)] = Math.max(-20, Math.min(50, x)); return o; };
  const a = b.aff || {};
  return { op: s(b.op, 12), category: s(b.category, 20), title: s(b.title, 60), question: s(b.question, 120), qIndex: Number.isInteger(b.qIndex) ? b.qIndex : 0, answers: arr(b.answers, 5, 80), country: s(b.country, 2), query: s(b.query, 60), exclude: arr(b.exclude, 40, 80), limit: Number(b.limit) || 10, aff: { artists: map(a.artists, 30), genres: map(a.genres, 30), tags: map(a.tags, 30), rej: map(a.rej, 60), skips: Number(a.skips) || 0 } };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  try {
    const raw = req.method === 'POST' ? await req.text() : '{}';
    if (raw.length > 12000) return json(req, { ok: false, error: 'too_large' }, 413);
    const body = clean(JSON.parse(raw || '{}'));
    switch (body.op) {
      case 'suggest': return json(req, await suggest(body));
      case 'search': return json(req, await search(body));
      case 'seed': return json(req, await seed());
      case 'tick': { // called by pg_cron every 15 minutes
        const sd = await seed();
        const sync = await due('job:sync', 4 * 60e3) ? await syncCharts(5) : { skipped: true };
        const en = await due('job:enrich', 8 * 60e3) ? await enrich(14) : { skipped: true };
        return json(req, { ok: true, seed: sd, sync, enrich: en });
      }
      case 'status': {
        const { data } = await admin().from('rec_chart').select('scope,kind,fetched_at').eq('provider', 'apple');
        const { count } = await admin().from('rec_entity').select('key', { count: 'exact', head: true });
        return json(req, { ok: true, stores: STORES.length, charts: (data || []).length, entities: count, newest: (data || []).map((x) => x.fetched_at).sort().pop() });
      }
      default: return json(req, { ok: false, error: 'unknown_op' }, 400);
    }
  } catch (e) {
    return json(req, { ok: false, error: 'server', detail: String((e as Error)?.message || e).slice(0, 120) }, 500);
  }
});
