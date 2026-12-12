/* Reelwish photography layer.
   Real photos (AI renders or licensed images, produced with tools/photos.py into img/photos/) are used wherever a slot has one:
   challenge covers, hero cards, community covers, avatars, empty states. Different challenges in a category get different photos,
   and one photo is never used for two categories. Any slot without a photo keeps the illustration from art.js, so nothing is ever blank.
   Photos are optimised WebP at 480/960 px, cached by the service worker, and each card has a fixed size so nothing shifts while loading. */
(function () {
  'use strict';
  var SL = null, BASE = './img/photos/';
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function slug(s) { return String(s).toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function url(e, w) { return BASE + e.f + '-' + ((w || 480) > 480 && e.w.indexOf(960) > -1 ? 960 : 480) + '.webp'; }
  function pool(k) { return SL && SL[k] && SL[k].length ? SL[k] : null; }
  function from(k, seed, w) { var p = pool(k); return p ? url(p[hash(seed) % p.length], w) : ''; }
  var prevPhoto = window.rwPhoto, prevAvatar = window.rwAvatar, prevArt = window.rwArt, prevScene = window.rwScene;
  /* cover for a challenge: its own photo, else a photo from its category (varied per challenge) */
  window.rwPhoto = function (c, w) {
    if (SL) { var one = pool('c-' + slug(c.n)); if (one) return url(one[0], w); var cat = from(String(c.cat || '').toLowerCase(), c.n, w); if (cat) return cat; }
    return prevPhoto ? prevPhoto(c) : '';
  };
  window.rwHeroPhoto = function (c, w) { return (SL && (from('hero-' + String(c.cat || '').toLowerCase(), c.n, w))) || ''; };
  window.rwEmptyPhoto = function (name, w) { return from('empty-' + name, name, w) || ''; };
  window.rwAvatar = function (key, size) { var u = from('avatar', key, size > 120 ? 960 : 480); return u || (prevAvatar ? prevAvatar(key, size) : ''); };
  /* community covers (no cover chosen by the creator) */
  window.rwArt = function (key, w, h) { var u = from('community', key, w) || from(['music', 'friendship', 'funny', 'love', 'memories', 'goals'][hash(key) % 6], key, w); return u || (prevArt ? prevArt(key, w, h) : ''); };
  window.rwScene = function (key, cat, w, h) { var wide = w > h * 1.25, u = wide ? (from('hero-' + String(cat || '').toLowerCase(), key, w) || '') : from(String(cat || '').toLowerCase(), key, w); return u || (prevScene ? prevScene(key, cat, w, h) : ''); };
  window.rwPeopleArt = function (key, cat, w, h) { return window.rwScene(key, cat, w || 300, h || 400); };
  try {
    fetch(BASE + 'manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
      if (!m || !m.slots || !Object.keys(m.slots).length) return; SL = m.slots;
      try { if (window.cur === 'home' && window.rHome) window.rHome(); else if (window.cur === 'chal' && window.rChal) window.rChal(); else if (window.cur === 'prof' && window.rProf) window.rProf(); } catch (e) { }
    }).catch(function () { });
  } catch (e) { }
})();
