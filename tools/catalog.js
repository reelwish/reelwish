// Writes api/_catalog.json (slug, title, category of every built-in challenge) from index.html, so the /s/<slug> function can name them.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/var CL=\[([\s\S]*?)\];/);
if (!m) { console.error('CL not found'); process.exit(1); }
const list = new Function('return [' + m[1] + ']')();
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const out = list.map((s) => { const a = s.split('|'); return { s: slug(a[1]), t: a[1], c: a[0] }; });
const seen = new Set(); out.forEach((o) => { if (seen.has(o.s)) throw new Error('duplicate slug ' + o.s); seen.add(o.s); });
fs.writeFileSync(path.join(__dirname, '..', 'api', '_catalog.json'), JSON.stringify(out));
console.log('catalog:', out.length, 'challenges');
