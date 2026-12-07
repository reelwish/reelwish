/* Reelwish "Library": the Challenges screen as shelves of illustrated covers, animated template previews,
   a Surprise-me shuffle, and smoother directional screen transitions across the whole app. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var CATS = ['Music', 'Personality', 'Friendship', 'Memories', 'Funny', 'Love', 'Goals', 'Holiday'];
  var BLURB = { Music: 'Your sound, five songs deep', Personality: 'Honest truths about you', Friendship: 'Your people, your jokes', Memories: 'Moments worth keeping', Funny: 'Chaos, but make it a challenge', Love: 'For the romantics', Goals: 'Dream big, say it out loud', Holiday: 'Festive and fun' };
  var ic = function (c, s) { return window.rwIcon ? window.rwIcon(c, s) : ''; };

  /* ---------- illustrated people (placeholder portraits drawn in code) ---------- */
  var SK = ['#f7d9c4', '#efc3a3', '#e0a57f', '#c68a62', '#a56a45', '#7a4a2e', '#573220'];
  var HR = ['#1b1320', '#3a2216', '#6b3d1e', '#b97a35', '#e2bd68', '#8c2f46', '#2c3470', '#ff5fa2'];
  var CLO = ['#ff4f87', '#7c5cff', '#2fd4ff', '#ffb02e', '#2bd97a', '#f4f0ff', '#2a2540', '#ff7a45'];
  var STY = ['long', 'short', 'afro', 'bun', 'bob', 'short', 'long'];
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rngf(seed) { var a = seed || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function heart(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(0, .9); g.bezierCurveTo(-1.4, -.1, -.8, -1, 0, -.35); g.bezierCurveTo(.8, -1, 1.4, -.1, 0, .9); g.fill(); g.restore(); }
  function star(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  function person(g, cx, by, s, o) {
    var hy = by - s * 3.2, ty = hy + s * 1.3, bottom = by + s * 4;
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = s * .4; g.shadowOffsetY = s * .1;
    // back hair
    g.fillStyle = o.hair;
    if (o.sty === 'long') { rr(g, cx - s * 1.12, hy - s * 1.0, s * 2.24, s * 3.5, s * 1.0); g.fill(); }
    if (o.sty === 'bob') { rr(g, cx - s * 1.1, hy - s * 1.0, s * 2.2, s * 2.1, s * .9); g.fill(); }
    if (o.sty === 'afro') { g.beginPath(); g.arc(cx, hy - s * .2, s * 1.5, 0, 7); g.fill(); }
    if (o.sty === 'bun') { g.beginPath(); g.arc(cx, hy - s * 1.2, s * .5, 0, 7); g.fill(); }
    // torso
    g.shadowColor = 'transparent'; g.fillStyle = o.top; g.beginPath(); g.moveTo(cx - s * 2.4, bottom); g.lineTo(cx - s * 2.4, ty + s * 1.2); g.quadraticCurveTo(cx - s * 2.4, ty, cx - s * 1.1, ty); g.lineTo(cx + s * 1.1, ty); g.quadraticCurveTo(cx + s * 2.4, ty, cx + s * 2.4, ty + s * 1.2); g.lineTo(cx + s * 2.4, bottom); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(cx - s * 2.4, ty + s * 1.7, s * 4.8, s * .22);
    // neck + collar
    g.fillStyle = o.skin; g.fillRect(cx - s * .38, hy + s * .7, s * .76, s * .8);
    g.beginPath(); g.moveTo(cx - s * .7, ty); g.lineTo(cx + s * .7, ty); g.lineTo(cx, ty + s * .75); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(cx - s * .38, hy + s * .7, s * .76, s * .3);
    // ears + head
    g.fillStyle = o.skin; g.beginPath(); g.arc(cx - s * .93, hy + s * .1, s * .2, 0, 7); g.arc(cx + s * .93, hy + s * .1, s * .2, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, hy, s * .92, s, 0, 0, 7); g.fill();
    // front hair
    g.fillStyle = o.hair; g.beginPath(); g.ellipse(cx, hy - s * .05, s * 1.0, s * 1.02, 0, Math.PI, 2 * Math.PI); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx - s * 1.0, hy - s * .05); g.bezierCurveTo(cx - s * .6, hy - s * .1, cx + s * .1, hy - s * .75, cx + s * .5, hy - s * .5); g.bezierCurveTo(cx + s * .8, hy - s * .3, cx + s * .95, hy - s * .1, cx + s * 1.0, hy - s * .05); g.lineTo(cx + s * 1.0, hy - s * .9); g.lineTo(cx - s * 1.0, hy - s * .9); g.closePath(); g.fill();
    // face
    g.fillStyle = '#241530'; g.beginPath(); g.ellipse(cx - s * .36, hy + s * .12, s * .1, s * .14, 0, 0, 7); g.ellipse(cx + s * .36, hy + s * .12, s * .1, s * .14, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - s * .33, hy + s * .07, s * .04, 0, 7); g.arc(cx + s * .39, hy + s * .07, s * .04, 0, 7); g.fill();
    g.strokeStyle = o.hair; g.lineWidth = s * .06; g.lineCap = 'round'; g.beginPath(); g.arc(cx - s * .36, hy - s * .12, s * .16, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(cx + s * .52, hy - s * .12); g.arc(cx + s * .36, hy - s * .12, s * .16, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = 'rgba(255,90,130,.28)'; g.beginPath(); g.arc(cx - s * .62, hy + s * .42, s * .2, 0, 7); g.arc(cx + s * .62, hy + s * .42, s * .2, 0, 7); g.fill();
    if (o.open) { g.fillStyle = '#4a1a2e'; g.beginPath(); g.ellipse(cx, hy + s * .5, s * .3, s * .26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#ff7a98'; g.beginPath(); g.ellipse(cx, hy + s * .66, s * .15, s * .09, 0, 0, 7); g.fill(); }
    else { g.strokeStyle = '#7a2d48'; g.lineWidth = s * .07; g.beginPath(); g.arc(cx, hy + s * .36, s * .28, Math.PI * .15, Math.PI * .85); g.stroke(); }
    // props
    if (o.cat === 'Music') { g.strokeStyle = o.acc; g.lineWidth = s * .16; g.beginPath(); g.arc(cx, hy, s * 1.1, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.fillStyle = o.acc; rr(g, cx - s * 1.28, hy - s * .25, s * .42, s * .8, s * .18); g.fill(); rr(g, cx + s * .86, hy - s * .25, s * .42, s * .8, s * .18); g.fill(); }
    if (o.cat === 'Memories') { g.fillStyle = '#231a33'; rr(g, cx - s * .95, ty + s * 1.1, s * 1.9, s * 1.2, s * .2); g.fill(); g.fillStyle = '#d7d2e8'; g.beginPath(); g.arc(cx, ty + s * 1.7, s * .42, 0, 7); g.fill(); g.fillStyle = '#4f9dff'; g.beginPath(); g.arc(cx, ty + s * 1.7, s * .28, 0, 7); g.fill(); g.fillStyle = '#ffd36a'; g.fillRect(cx + s * .5, ty + s * 1.2, s * .3, s * .16); }
    if (o.cat === 'Holiday') { g.fillStyle = '#e8294e'; g.beginPath(); g.moveTo(cx - s * 1.0, hy - s * .5); g.quadraticCurveTo(cx - s * .2, hy - s * 2.2, cx + s * 1.2, hy - s * 1.3); g.lineTo(cx + s * 1.0, hy - s * .5); g.closePath(); g.fill(); g.fillStyle = '#fff'; rr(g, cx - s * 1.1, hy - s * .65, s * 2.2, s * .3, s * .15); g.fill(); g.beginPath(); g.arc(cx + s * 1.2, hy - s * 1.3, s * .22, 0, 7); g.fill(); }
    if (o.cat === 'Goals') { star(g, cx, hy - s * 1.7, s * .55, '#ffd36a'); }
    if (o.cat === 'Personality') { g.strokeStyle = '#f4f0ff'; g.lineWidth = s * .09; g.beginPath(); g.moveTo(cx + s * 2.0, ty + s * 1.8); g.lineTo(cx + s * 2.0, hy - s * 1.2); g.stroke(); g.fillStyle = o.acc; g.beginPath(); g.moveTo(cx + s * 2.0, hy - s * 1.2); g.lineTo(cx + s * 3.1, hy - s * .9); g.lineTo(cx + s * 2.0, hy - s * .55); g.closePath(); g.fill(); }
    if (o.cat === 'Funny') { g.fillStyle = '#7fd6ff'; [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(cx + d * s * 1.25, hy + s * .1); g.quadraticCurveTo(cx + d * s * 1.55, hy + s * .5, cx + d * s * 1.3, hy + s * .6); g.quadraticCurveTo(cx + d * s * 1.05, hy + s * .45, cx + d * s * 1.25, hy + s * .1); g.fill(); }); }
    g.restore();
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var cache = {};
  window.rwPeopleArt = function (key, cat, w, h) {
    var id = 'pa|' + key + '|' + cat + '|' + w + 'x' + h; if (cache[id]) return cache[id];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), seed = hash(key), r = rngf(seed + 7);
    var pal = Math.max(0, CATS.indexOf(cat)), P = window.rwPal ? window.rwPal(pal) : ['#ff2f92', '#b94dff'];
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, P[0]); bg.addColorStop(1, P[1]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 5; i++) { var x = r() * w, y = r() * h, rad = (.2 + r() * .4) * Math.max(w, h), rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, 'rgba(255,255,255,' + (.14 + r() * .16) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = Math.max(2, w / 120); for (i = 0; i < 3; i++) { g.beginPath(); g.arc(r() * w, r() * h * .7, (.12 + r() * .25) * w, 0, 7); g.stroke(); }
    function opts(k, extra) { var rr2 = rngf(hash(key) + k * 977); var o = { skin: SK[Math.floor(rr2() * SK.length)], hair: HR[Math.floor(rr2() * HR.length)], top: CLO[Math.floor(rr2() * CLO.length)], sty: STY[Math.floor(rr2() * STY.length)], acc: CLO[Math.floor(rr2() * 5)], cat: cat, open: cat === 'Funny' }; for (var k2 in extra) o[k2] = extra[k2]; return o; }
    var by = h * .9;
    if (cat === 'Friendship') { var s = w * .105; person(g, w * .24, by - s * .6, s * .9, opts(1, { cat: '' })); person(g, w * .76, by - s * .6, s * .9, opts(2, { cat: '' })); person(g, w * .5, by + s * .2, s, opts(3, { cat: '' })); heart(g, w * .5, h * .2, w * .06, '#fff'); }
    else if (cat === 'Love') { var s2 = w * .125; person(g, w * .34, by + s2 * .1, s2, opts(1, { cat: '' })); person(g, w * .66, by + s2 * .1, s2, opts(2, { cat: '' })); heart(g, w * .5, h * .22, w * .1, '#fff'); heart(g, w * .22, h * .34, w * .04, 'rgba(255,255,255,.7)'); heart(g, w * .8, h * .3, w * .05, 'rgba(255,255,255,.7)'); }
    else { person(g, w * .5, by + w * .02, w * .19, opts(1)); if (cat === 'Music') { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = Math.round(w * .13) + 'px system-ui'; g.fillText('♪', w * .12, h * .3); g.fillText('♫', w * .8, h * .22); } if (cat === 'Funny') { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '800 ' + Math.round(w * .1) + 'px system-ui'; g.fillText('HA!', w * .1, h * .25); g.fillText('HA!', w * .66, h * .34); } if (cat === 'Memories') { star(g, w * .15, h * .3, w * .04, '#fff'); star(g, w * .85, h * .2, w * .03, '#fff'); } }
    for (i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(r() * w, r() * h * .6, 1 + r() * w / 110, 0, 7); g.fill(); }
    var vg = g.createLinearGradient(0, h * .55, 0, h); vg.addColorStop(0, 'rgba(10,4,24,0)'); vg.addColorStop(1, 'rgba(10,4,24,.82)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    return (cache[id] = c.toDataURL('image/jpeg', .86));
  };

  /* ---------- library screen ---------- */
  var obs = null;
  function lazy(root) {
    if (!('IntersectionObserver' in window)) { [].forEach.call(root.querySelectorAll('[data-art]'), paintArt); return; }
    obs = obs || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { paintArt(e.target); obs.unobserve(e.target); } }); }, { rootMargin: '200px' });
    [].forEach.call(root.querySelectorAll('[data-art]'), function (el) { obs.observe(el); });
  }
  function paintArt(el) { var p = el.dataset.art.split('|'), ph = window.rwPhoto({ n: p[1], cat: p[0] }); el.style.backgroundImage = "url('" + (ph || window.rwPeopleArt(p[1], p[0], 300, 400)) + "')"; if (ph) el.classList.add('photo'); el.classList.add('ld'); }
  function tagOf(c) { var h = hash(c.n) % 9; return h < 2 ? 'HOT' : h === 2 ? 'NEW' : ''; }
  function book(c, i) {
    var sv = window.saved && saved.indexOf(c.id) > -1, tg = tagOf(c), tilt = ((hash(c.n) % 5) - 2) * .6;
    return "<button class='bk' data-o='" + c.id + "' style='--i:" + i + ";--tilt:" + tilt + "deg'><span class='bkc' data-art='" + esc(c.cat) + '|' + esc(c.n) + "'></span><span class='bki'>" + ic(c.cat, 16) + '</span>' + (tg ? "<span class='bkt " + tg + "'>" + tg + '</span>' : '') +
      "<span class='bkh" + (sv ? ' on' : '') + "' role='button' tabindex='0' data-hs='" + c.id + "' aria-label='Save'>" + (sv ? '♥' : '♡') + "</span><span class='bkn'>" + esc(c.n) + '<small>5 questions</small></span></button>';
  }
  window.rwBook = book; window.rwLazy = lazy;
  /* real photos: drop files into img/covers/ (named after the challenge slug or the category); build.sh lists them in manifest.json */
  var MAN = null;
  function slug(s) { return String(s).toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  window.rwPhoto = function (c) { if (!MAN) return ''; return MAN[slug(c.n)] || MAN[c.cat.toLowerCase()] || ''; };
  try { fetch('./img/covers/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!a || !a.length) return; MAN = {}; a.forEach(function (f) { MAN[f.replace(/\.[a-z]+$/, '')] = './img/covers/' + f; }); if (window.cur === 'chal') rChal(); if (window.cur === 'home' && window.rHome) rHome(); }).catch(function () {}); } catch (e) {}
  var _prev = window.rChal;
  window.rChal = function () {
    _prev(); var l = $('clist'), feed = $('cfeed'); if (feed) feed.remove();
    var q = ($('srch').value || '').toLowerCase().trim(), cat = window.cat || 'All', html = '';
    var all = CHS.filter(function (c) { return c.n.toLowerCase().indexOf(q) > -1 || c.cat.toLowerCase().indexOf(q) > -1; });
    if (cat === 'Community') html = '';
    else if (cat === 'All' && !q) {
      html = CATS.map(function (k, si) { var a = CHS.filter(function (c) { return c.cat === k; }); if (!a.length) return '';
        return "<div class='shelf' style='--s:" + si + "'><div class='shh'><span class='shi'>" + ic(k, 20) + "</span><div><b>" + k + "</b><small>" + BLURB[k] + "</small></div><button class='lnk' data-c='" + k + "'>" + a.length + " ›</button></div><div class='shr'>" + a.map(book).join('') + "<i class='shp'></i></div><div class='plank'></div></div>"; }).join('');
    } else {
      var a2 = cat === 'All' ? all : all.filter(function (c) { return c.cat === cat; });
      html = a2.length ? "<div class='bgrid'>" + a2.map(book).join('') + '</div>' : "<div class='empty'><div class='em'>" + ic('Funny', 44) + "</div><b>No matches</b><p class='mu'>Try another word, or make your own challenge.</p></div>";
    }
    l.innerHTML = html; if (feed) l.appendChild(feed); lazy(l);
    $('cchips').innerHTML = ['All'].concat(CATS, ['Community']).map(function (c) { return "<button class='opt" + (c === cat ? ' sel' : '') + "' data-c='" + c + "'>" + ic(c, 15) + c + '</button>'; }).join('');
    var n = $('lcount'); if (n) n.textContent = CHS.length + ' challenges · ' + CATS.length + ' collections';
    var sel = $('cchips').querySelector('.sel'); if (sel && sel.scrollIntoView) { try { sel.parentNode.scrollTo({ left: sel.offsetLeft - 20, behavior: 'smooth' }); } catch (e) {} }
  };
  $('srch').oninput = function () { window.rChal(); }; $('srch').placeholder = 'Search songs, flags, wishes…'; $('srch').setAttribute('aria-label', 'Search challenges');
  (function setup() {
    var s = $('chal'), t = $('cht'); t.textContent = 'Library'; t.classList.add('libt');
    var sub = document.createElement('p'); sub.id = 'lcount'; sub.className = 'lsub'; t.insertAdjacentElement('afterend', sub);
    var shuf = document.createElement('button'); shuf.id = 'shuf'; shuf.className = 'shufb'; shuf.innerHTML = "<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='4'/><circle cx='8.5' cy='8.5' r='1.2'/><circle cx='15.5' cy='15.5' r='1.2'/><circle cx='12' cy='12' r='1.2'/></svg>Surprise me"; t.insertAdjacentElement('afterend', shuf);
    var row = s.querySelector('.row'); row.classList.add('libact'); $('newc').innerHTML = "<span class='ai'>+</span>Create your own<small>Write 5 questions</small>"; $('impc').innerHTML = "<span class='ai'>#</span>Add a code<small>From a friend</small>";
    var wrap = document.createElement('div'); wrap.className = 'stick'; s.insertBefore(wrap, $('srch')); wrap.appendChild($('srch')); wrap.appendChild($('cchips')); $('cchips').classList.add('hs');
  })();

  /* heart on a cover (capture phase so it never opens the challenge) */
  document.addEventListener('click', function (e) {
    var h = e.target.closest('[data-hs]'); if (!h) return; e.stopPropagation(); e.preventDefault();
    var id = +h.dataset.hs, i = saved.indexOf(id); if (i > -1) saved.splice(i, 1); else saved.push(id);
    h.classList.toggle('on', i < 0); h.textContent = i < 0 ? '♥' : '♡'; h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); try { sv(); } catch (x) {}
    window.rwTrack && rwTrack('lib_save', { on: i < 0 });
  }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-hs]')) { e.preventDefault(); e.target.click(); } });

  /* Surprise me */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#shuf')) return;
    var o = document.createElement('div'); o.id = 'shov'; o.innerHTML = "<div class='shc'><span class='shimg'></span><b class='shn'></b><small>Finding your challenge…</small></div>"; document.body.appendChild(o); requestAnimationFrame(function () { o.classList.add('in'); });
    var n = 0, pick = CHS[Math.floor(Math.random() * CHS.length)], img = o.querySelector('.shimg'), nm = o.querySelector('.shn');
    var iv = setInterval(function () { var c = n++ < 11 ? CHS[Math.floor(Math.random() * CHS.length)] : pick; img.style.backgroundImage = "url('" + window.rwPeopleArt(c.n, c.cat, 300, 400) + "')"; nm.textContent = c.n; img.classList.remove('flip'); void img.offsetWidth; img.classList.add('flip');
      if (c === pick && n > 11) { clearInterval(iv); o.querySelector('small').textContent = 'Let’s go!'; o.classList.add('done'); window.rwTrack && rwTrack('lib_surprise'); setTimeout(function () { o.classList.remove('in'); setTimeout(function () { o.remove(); }, 250); openCh(pick); }, 700); } }, 110);
  });

  /* ---------- animated template previews (live "GIFs") ---------- */
  var vis = new Set(), tio = null, taRaf = 0, lastT = 0;
  var SAMPLE = ['Blinding Lights', 'Levitating', 'As It Was', 'Flowers', 'Espresso'], BGI = {};
  function bgFor(i) {
    if (BGI[i]) return BGI[i].complete && BGI[i].naturalWidth ? BGI[i] : null;
    var im = new Image(); BGI[i] = im; try { im.src = window.rwPaint ? window.rwPaint('tplbg' + i, i * 3 + 1, 270, 480) : ''; } catch (e) { }
    return null;
  }
  var _cover = window.cover, pvBg = null;
  if (_cover) window.cover = function (c, v, w, h) {
    if (!pvBg) return _cover(c, v, w, h);
    var s = Math.max(w / pvBg.naturalWidth, h / pvBg.naturalHeight); c.drawImage(pvBg, (w - pvBg.naturalWidth * s) / 2, (h - pvBg.naturalHeight * s) / 2, pvBg.naturalWidth * s, pvBg.naturalHeight * s);
  };
  function thumbT(cv, i, t) {
    if (cv.width !== 216) { cv.width = 216; cv.height = 384; }
    var c = cv.getContext('2d'), sa = st.ans, sc = st.ch, s0 = st.tpl, T0 = TOT, l0 = lt, c0 = code, h0 = st.hasV, n0 = st.name;
    st.ans = SAMPLE; st.ch = CHS[0]; st.tpl = i; st.name = 'You'; TOT = RT + 5 * SP + OT; code = 'REEL'; lt = 0;
    pvBg = bgFor(i); if (pvBg) st.hasV = true;
    c.save(); c.scale(.4, .4); try { frame(c, t); } catch (e) { } c.restore();
    pvBg = null; st.hasV = h0; st.name = n0; st.ans = sa; st.ch = sc; st.tpl = s0; TOT = T0; lt = l0; code = c0;
  }
  window.thumb = function (cv, i) { thumbT(cv, i, 11); };
  function loop(now) {
    taRaf = requestAnimationFrame(loop); if (window.cur !== 'tsel' || document.hidden) return;
    if (now - lastT < 90) return; lastT = now;
    var span = RT + 5 * SP + OT, t = ((now / 1000) * 1.5) % (span + 1.2);
    vis.forEach(function (cv) { thumbT(cv, +cv.dataset.i, Math.min(t, span - .2)); });
  }
  function watch() {
    vis.clear(); if (tio) tio.disconnect();
    if (!('IntersectionObserver' in window)) return;
    tio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); }, { rootMargin: '60px' });
    [].forEach.call($('tg').querySelectorAll('canvas'), function (cv) { tio.observe(cv); });
    if (!taRaf) taRaf = requestAnimationFrame(loop);
  }
  var _drawT = window.drawT; if (_drawT) window.drawT = function () { _drawT(); watch(); };

  /* ---------- transitions: direction-aware screens, springy press, sheets ---------- */
  var ORDER = { home: 0, chal: 1, mine: 3, prof: 4 };
  var _show = window.show;
  window.show = function (n, bk) {
    var from = window.cur, d = bk ? 'back' : 'fwd';
    if (!bk && n in ORDER && from in ORDER) d = ORDER[n] < ORDER[from] ? 'back' : 'fwd';
    document.body.setAttribute('data-dir', d); _show(n, bk);
    if (n === 'tsel') setTimeout(watch, 60);
    var m = $(n); if (m) { m.scrollTop = 0; window.scrollTo(0, 0); }
  };

  var css = document.createElement('style');
  css.textContent =
    "@keyframes inR{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}@keyframes inL{from{opacity:0;transform:translateX(-26px)}to{opacity:1;transform:none}}@keyframes sheetUp{from{transform:translateY(100%)}to{transform:none}}@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes popH{0%{transform:scale(1)}40%{transform:scale(1.5)}100%{transform:scale(1)}}@keyframes flipIn{from{transform:scale(.85) rotate(-4deg);opacity:.4}to{transform:none;opacity:1}}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes blink{50%{opacity:.3}}@keyframes bkIn{from{opacity:0;transform:translateY(26px) scale(.92) rotate(var(--tilt,0deg))}to{opacity:1;transform:rotate(var(--tilt,0deg))}}" +
    "body[data-dir=fwd] .scr.on{animation:inR .34s cubic-bezier(.22,.8,.3,1) both}body[data-dir=back] .scr.on{animation:inL .34s cubic-bezier(.22,.8,.3,1) both}#home.on{animation:fadeIn .3s both!important}" +
    "#sheet:not(.hide){animation:fadeIn .2s both}#sheet:not(.hide) .sbox{animation:sheetUp .32s cubic-bezier(.22,.8,.3,1) both}.gate>div{animation:flipIn .3s both}" +
    ".btn,.opt,.row2,.bk,.tc,.pill,.nb,.ib{transition:transform .16s cubic-bezier(.3,1.5,.5,1),background .2s,border-color .2s,box-shadow .2s}.btn:active,.opt:active,.row2:active,.tc:active,.ib:active{transform:scale(.95)}.tc.sel{box-shadow:0 0 0 2px var(--pink),0 12px 30px rgba(255,47,146,.35);transform:translateY(-2px)}" +
    "input[type=text]:focus,textarea:focus{outline:0;border-color:var(--pink)!important;box-shadow:0 0 0 4px rgba(255,47,146,.18)}input[type=text],textarea{transition:border-color .2s,box-shadow .2s}" +
    ".row2{animation:fadeUp .4s both}.qi{animation:fadeUp .4s both}.qi:nth-child(2){animation-delay:.05s}.qi:nth-child(3){animation-delay:.1s}.qi:nth-child(4){animation-delay:.15s}.qi:nth-child(5){animation-delay:.2s}" +
    /* library */
    ".libt{font-size:34px;letter-spacing:-.8px;margin:6px 0 0;display:inline-block}.lsub{margin:2px 0 14px;color:var(--mut);font-size:14px}.shufb{float:right;margin-top:10px;display:inline-flex;align-items:center;gap:7px;padding:10px 14px;border-radius:20px;border:0;background:linear-gradient(135deg,#ffb02e,#ff2f92);color:#fff;font:800 13px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(255,120,60,.35);transition:transform .15s}.shufb:active{transform:scale(.92)}.shufb svg{animation:bob 2s ease-in-out infinite}" +
    ".libact{gap:10px}.libact .btn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px 14px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(160deg,rgba(255,47,146,.12),rgba(124,92,255,.12));font-weight:800}.libact .btn small{font:500 12px Inter,system-ui,sans-serif;color:var(--mut)}.libact .ai{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#ff2f92,#7c5cff);font-size:18px;margin-bottom:4px}" +
    ".stick{position:sticky;top:0;z-index:5;margin:0 -16px;padding:8px 16px 4px;background:linear-gradient(180deg,rgba(11,8,18,.96) 70%,rgba(11,8,18,0));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}#srch{margin:0;padding-left:16px;border-radius:18px}.hs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:10px -16px 4px;padding:0 16px 4px}.hs::-webkit-scrollbar{display:none}.hs .opt{flex:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.hs .opt.sel{background:linear-gradient(135deg,#ff2f92,#b94dff);border-color:transparent;color:#fff;box-shadow:0 6px 18px rgba(255,47,146,.35)}" +
    ".shelf{margin:18px 0 6px;animation:fadeUp .6s both;animation-delay:calc(var(--s)*.07s)}.shh{display:flex;align-items:center;gap:12px;margin-bottom:12px}.shh>div{flex:1}.shh b{display:block;font-size:19px}.shh small{color:var(--mut)}.shi{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(255,47,146,.3),rgba(124,92,255,.3));border:1px solid var(--line)}" +
    ".shr{display:flex;gap:14px;overflow-x:auto;padding:6px 4px 14px;scroll-snap-type:x proximity;scrollbar-width:none;margin:0 -16px;padding-left:16px}.shr::-webkit-scrollbar{display:none}.shp{flex:none;width:6px}.plank{height:8px;border-radius:4px;margin:-8px -16px 0;background:linear-gradient(180deg,#3a2a52,#1b1228);box-shadow:0 8px 14px rgba(0,0,0,.4)}" +
    ".bk{position:relative;flex:none;width:132px;aspect-ratio:3/4;border:0;padding:0;border-radius:12px 18px 18px 12px;overflow:hidden;background:#1a0f2a;cursor:pointer;color:#fff;text-align:left;scroll-snap-align:start;transform:rotate(var(--tilt,0deg));animation:bkIn .6s cubic-bezier(.22,.8,.3,1) both;animation-delay:calc(var(--i)*.06s + .1s);box-shadow:0 10px 22px rgba(0,0,0,.45)}.bk:before{content:'';position:absolute;left:0;top:0;bottom:0;width:7px;z-index:2;background:linear-gradient(90deg,rgba(255,255,255,.35),rgba(255,255,255,.04))}.bk:active{transform:scale(.95) rotate(0)}@media (hover:hover){.bk:hover{transform:translateY(-6px) rotate(0);box-shadow:0 16px 30px rgba(255,47,146,.3)}}" +
    ".bkc{position:absolute;inset:0;background:linear-gradient(110deg,#1b1228 25%,#2b1c40 50%,#1b1228 75%) 0 0/200% 100%;background-size:cover;animation:shim 1.2s linear infinite;transition:opacity .4s}.bkc.ld{animation:none;background-size:cover;background-position:center}.bki{position:absolute;left:14px;top:10px;z-index:2;width:28px;height:28px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.2);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}" +
    ".bkh{position:absolute;right:8px;top:8px;z-index:3;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.35);backdrop-filter:blur(8px);font-size:16px;cursor:pointer}.bkh.on{color:#ff4f87;background:rgba(255,255,255,.9)}.bkh.pop{animation:popH .35s}.bkn{position:absolute;left:14px;right:8px;bottom:10px;z-index:2;font:800 14px/1.2 Inter,system-ui,sans-serif;text-shadow:0 2px 10px rgba(0,0,0,.5)}.bkn small{display:block;font:600 11px Inter,system-ui,sans-serif;opacity:.8;margin-top:3px}" +
    ".bkt{position:absolute;left:14px;top:44px;z-index:2;padding:3px 8px;border-radius:8px;font:800 10px Inter,system-ui,sans-serif;letter-spacing:.5px}.bkt.HOT{background:#ff4f2f}.bkt.NEW{background:#2bd97a;color:#06281a}.bgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:10px 0}.bgrid .bk{width:100%}.empty{text-align:center;padding:40px 10px}.empty .em{display:inline-grid;place-items:center;width:84px;height:84px;border-radius:28px;background:rgba(255,255,255,.07);margin-bottom:10px;animation:bob 3s ease-in-out infinite}" +
    "#shov{position:fixed;inset:0;z-index:960;display:grid;place-items:center;background:rgba(8,4,16,.88);backdrop-filter:blur(8px);opacity:0;transition:opacity .25s}#shov.in{opacity:1}.shc{text-align:center;color:#fff}.shimg{display:block;width:170px;aspect-ratio:3/4;border-radius:22px;margin:0 auto 14px;background:#2b1c40 center/cover;box-shadow:0 20px 50px rgba(255,47,146,.35)}.shimg.flip{animation:flipIn .12s both}.shn{display:block;font-size:20px;min-height:26px}.shc small{color:#cdbfe0}#shov.done .shimg{box-shadow:0 0 0 4px #fff,0 20px 60px rgba(255,47,146,.7)}" +
    ".live{display:none!important}.tc{overflow:hidden}.live{position:absolute;left:8px;top:8px;z-index:2;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:9px;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);font:800 10px Inter,system-ui,sans-serif;letter-spacing:.6px;color:#fff}.live i{width:6px;height:6px;border-radius:50%;background:#ff4f2f;animation:blink 1.2s infinite}" +
    "@media (prefers-reduced-motion:reduce){body[data-dir] .scr.on,.shelf,.bk,.row2,.qi,.shufb svg,.empty .em,.live i{animation:none!important}}";
  document.head.appendChild(css);
  if (window.cur === 'chal') rChal();
})();
