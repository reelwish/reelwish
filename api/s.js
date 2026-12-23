// /s/<code>: a short link that carries real link-preview tags for crawlers (WhatsApp, Telegram, X, Facebook...) and sends people into the app.
import { resolve } from './_lib.js';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, n) => String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, n);
export default async function handler(req, res) {
  const q = req.query || {}, code = String(q.code || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const host = req.headers['x-forwarded-host'] || req.headers.host, origin = 'https://' + host;
  const r = code ? await resolve(code) : null;
  if (!r) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  // keep the sender's name, referral code and source tag; the app understands all of them
  const p = new URLSearchParams(); p.set(r.kind, r.ref);
  const f = clean(q.f, 20), ref = String(q.ref || '').replace(/[^0-9a-zA-Z-]/g, '').slice(0, 36), s = String(q.s || '').replace(/[^a-z]/g, '').slice(0, 6);
  if (f) p.set('f', f); if (ref) p.set('ref', ref); if (s) p.set('s', s);
  const dest = '/?' + p.toString(), canon = origin + '/s/' + code;
  const who = f || r.creator;
  const title = r.title + ' · Reelwish challenge';
  const desc = (who ? who + ' did the \u201c' + r.title + '\u201d challenge. ' : '') + 'Answer five questions, add your video and get a ready-to-post challenge video. Takes about a minute.';
  const img = origin + '/api/og?code=' + encodeURIComponent(code);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
  res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + esc(canon) + '">' +
    '<meta property="og:site_name" content="Reelwish"><meta property="og:type" content="website"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:url" content="' + esc(canon) + '"><meta property="og:image" content="' + esc(img) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="' + esc(r.title) + ' on Reelwish">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">' +
    '<meta name="theme-color" content="#14081f"><meta http-equiv="refresh" content="0;url=' + esc(dest) + '"></head><body style="background:#14081f;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:40px">' +
    '<p>Opening \u201c' + esc(r.title) + '\u201d\u2026</p><p><a style="color:#ff8fe0" href="' + esc(dest) + '">Tap here if nothing happens</a></p><script>location.replace(' + JSON.stringify(dest) + ')</script></body></html>');
}
