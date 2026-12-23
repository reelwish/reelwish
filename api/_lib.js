// Shared by /api/s and /api/og. Everything here is public: the Supabase URL and publishable key already ship in config.js.
import CAT from './_catalog.json' with { type: 'json' };
export const SB = process.env.SUPABASE_URL || 'https://tpaowtdgcefxbnretsle.supabase.co';
export const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_W3tNjrADHC0lwSm3qvqpUA_pP8PhJnf';
export function catalog() { return CAT; }
/* code -> { title, creator, cover, kind: 'o'|'p', ref } or null */
export async function resolve(code) {
  code = String(code || '').toLowerCase();
  if (/^[0-9a-f]{8}$/.test(code)) {
    try {
      const r = await fetch(SB + '/rest/v1/rpc/share_meta', { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_code: code }), signal: AbortSignal.timeout(4000) });
      const j = r.ok ? await r.json() : [];
      if (j && j[0]) return { title: j[0].title, creator: j[0].creator || '', cover: j[0].cover_url || '', kind: 'p', ref: j[0].id };
    } catch (e) { }
  }
  const b = catalog().find((x) => x.s === code);
  return b ? { title: b.t, creator: '', cover: '', kind: 'o', ref: b.t, cat: b.c } : null;
}
