#!/usr/bin/env python3
"""Turn raw photos into the optimised set Reelwish serves.

  python3 tools/photos.py            reads photos-src/*.jpg|png|webp  ->  img/photos/*.webp + img/photos/manifest.json

File name = slot. Examples (see tools/SHOTLIST.md for the full list and prompts):
  music-1.jpg  music-2.jpg ...        cover pool for the Music category (portrait 3:4); the app picks one per challenge so covers differ
  c-my-top-5-artists.jpg              one specific challenge (wins over its category)
  hero-music.jpg                      wide hero (16:9)
  avatar-1.jpg ... avatar-12.jpg      square faces used when a person has no profile photo
  empty-library.jpg, onboard-1.jpg    empty states / onboarding (4:3)
Each photo is cropped to its shape, saved as WebP at 480 and 960 px wide, with a tiny blurred preview and average colour for the loading state.
Only use photos you have the right to publish (your own AI renders, licensed images, or people who gave consent)."""
import base64, io, json, os, re, sys
from PIL import Image, ImageFilter, ImageStat, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'photos-src'), os.path.join(ROOT, 'img', 'photos')
SHAPES = {'hero': 16 / 9, 'avatar': 1, 'empty': 4 / 3, 'onboard': 4 / 3}
def shape(slot): return SHAPES.get(slot.split('-')[0], 3 / 4)
def crop(im, ar):
    w, h = im.size
    if w / h > ar: nw = round(h * ar); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = round(w / ar); y = max(0, round((h - nh) * 0.35)); return im.crop((0, y, w, y + nh))   # keep faces: bias the crop towards the top
def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.webp'): os.remove(os.path.join(OUT, f))
    man = {}
    for fn in sorted(os.listdir(SRC)) if os.path.isdir(SRC) else []:
        m = re.match(r'^(c-[a-z0-9-]+)()\.(jpe?g|png|webp)$', fn.lower()) or re.match(r'^([a-z0-9][a-z0-9-]*?)(?:-(\d+))?\.(jpe?g|png|webp)$', fn.lower())
        if not m: print('skip (name):', fn); continue
        slot = m.group(1) + ('-' + m.group(2) if m.group(2) and m.group(1).split('-')[0] in ('avatar',) else '')
        pool = m.group(1) if slot == m.group(1) else 'avatar'
        base = os.path.splitext(fn.lower())[0]
        im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, fn))).convert('RGB'); ar = shape(pool); im = crop(im, ar)
        if im.size[0] < 480: print('warning: small image', fn, im.size)
        sizes = []
        for w in (480, 960):
            if im.size[0] < w and w != 480: continue
            r = im.resize((w, round(w / ar)), Image.LANCZOS); r.save(os.path.join(OUT, f'{base}-{w}.webp'), 'WEBP', quality=80, method=6); sizes.append(w)
        t = im.resize((16, max(1, round(16 / ar)))).filter(ImageFilter.GaussianBlur(1)); buf = io.BytesIO(); t.save(buf, 'WEBP', quality=40)
        c = '#%02x%02x%02x' % tuple(int(v) for v in ImageStat.Stat(im.resize((8, 8))).mean[:3])
        man.setdefault(pool, []).append({'f': base, 'w': sizes, 'c': c, 'b': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()})
    json.dump({'v': 1, 'slots': man}, open(os.path.join(OUT, 'manifest.json'), 'w'), separators=(',', ':'))
    print('slots:', {k: len(v) for k, v in man.items()})
main()
