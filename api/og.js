// /api/og?code=<code>: the 1200x630 preview image for a challenge. Public; no sign-in needed.
import { ImageResponse } from '@vercel/og';
import { resolve } from './_lib.js';
export const config = { runtime: 'edge' };
const h = (type, style, ...children) => ({ type, props: { style, children: children.length === 1 ? children[0] : children } });
function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
const PAL = [['#7a1fa8', '#ff4f87'], ['#4a1fa8', '#c44fff'], ['#6a1fa8', '#ff3dbd'], ['#a81f6a', '#ff9a3d'], ['#3d1fa8', '#ff4f87'], ['#5b1fa8', '#ff6a3d']];
export default async function handler(req) {
  const code = new URL(req.url).searchParams.get('code') || '';
  const r = await resolve(code), title = r ? r.title : 'Make your own challenge video', who = r && r.creator;
  const [a, b] = PAL[hash(title) % PAL.length], size = title.length > 28 ? 72 : title.length > 18 ? 88 : 104;
  const img = h('div', { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 64px', color: '#fff', backgroundImage: 'linear-gradient(135deg,' + a + ',' + b + ')' },
    h('div', { display: 'flex', alignItems: 'center' }, h('div', { display: 'flex', background: 'rgba(255,255,255,.2)', borderRadius: 40, padding: '12px 28px', fontSize: 34, fontWeight: 700 }, 'Reelwish')),
    h('div', { display: 'flex', flexDirection: 'column' },
      h('div', { display: 'flex', fontSize: 34, opacity: 0.9, marginBottom: 14 }, who ? who + ' challenges you' : 'Challenge'),
      h('div', { display: 'flex', fontSize: size, fontWeight: 800, lineHeight: 1.05 }, title)),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
      h('div', { display: 'flex', fontSize: 32, opacity: 0.92 }, '5 questions \u00b7 1 video \u00b7 about a minute'),
      h('div', { display: 'flex', background: '#fff', color: '#7a1fa8', borderRadius: 50, padding: '16px 34px', fontSize: 34, fontWeight: 800 }, 'Make yours')));
  const res = new ImageResponse(img, { width: 1200, height: 630 });
  res.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return res;
}
