/* Reelwish home redesign: greeting, animated featured carousel, category icons, trending cards with generated art,
   skeleton loading, staggered reveal animations, and a centred Create button in the bottom bar. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var ICON = {
    Music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    Personality: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z" transform="translate(-2 -3) scale(.9)"/>',
    Friendship: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.2c.6-.2 1.3-.2 2 0 2.2.5 4 2.4 4 5.8"/>',
    Memories: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-2.5h5L16 7"/>',
    Funny: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.8 2.5 2.5 4 2.5s3-.7 4-2.5M9 9.5h.01M15 9.5h.01"/>',
    Love: '<path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/>',
    Goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    All: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    Community: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    Holiday: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/>'
  };
  var CATS = ['Music', 'Personality', 'Friendship', 'Memories', 'Funny', 'Love', 'Goals', 'Holiday'];
  function svg(cat, s) { return "<svg class='ic' width='" + (s || 22) + "' height='" + (s || 22) + "' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + (ICON[cat] || ICON.Personality) + '</svg>'; }
  window.rwIcon = svg;
  function palSeed(cat) { var i = CATS.indexOf(cat); return i < 0 ? 0 : i; }
  function art(c, w, h) { var ph = (w > h * 1.25 && window.rwHeroPhoto && rwHeroPhoto(c, w)) || (window.rwPhoto && rwPhoto(c, w)); if (ph) return ph; return window.rwPeopleArt ? window.rwPeopleArt(c.n, c.cat, w, h) : (window.rwPaint ? window.rwPaint(c.n, palSeed(c.cat), w, h) : ''); }
  function plays(c) { var h = 0; for (var i = 0; i < c.n.length; i++) h = (h * 31 + c.n.charCodeAt(i)) >>> 0; return (2 + h % 90) / 10 + 'K'; }

  /* trending set: wider than the original 3 */
  function setup() {
    var by = function (t) { return CHS.filter(function (c) { return c.n === t; })[0]; };
    var f = ['My 2026 in five answers', 'My Top 5 Songs of 2026', 'My Red & Green Flags', 'My Christmas List', '2026 Recap', 'My Wishlist'].map(by).filter(Boolean);
    if (f.length >= 3) { FT.length = 0; f.forEach(function (c) { FT.push(c); }); }
    var seen = {}, t = [];
    FT.concat(CHS).forEach(function (c) { if (!seen[c.id] && t.length < 10) { seen[c.id] = 1; t.push(c); } });
    TR.length = 0; t.slice(1).forEach(function (c) { TR.push(c); });
    var home = $('home'), hero = home.querySelector('.hero'), tag = home.querySelector('.tag'); if (hero) hero.remove(); if (tag) tag.remove();
    var feat = $('feat');
    var hi = document.createElement('div'); hi.className = 'greet rv'; hi.id = 'greet'; home.insertBefore(hi, feat);
    feat.classList.add('rv'); feat.style.setProperty('--d', '.08s'); $('cdots').classList.add('rv'); $('cdots').style.setProperty('--d', '.14s');
    var cs = document.createElement('div'); cs.id = 'cats'; cs.className = 'cats rv'; cs.style.setProperty('--d', '.2s');
    var sh = home.querySelector('.sh'); sh.classList.add('rv'); sh.style.setProperty('--d', '.26s'); sh.querySelector('h3').textContent = 'Trending now';
    home.insertBefore(cs, sh);
    $('trow').classList.add('rv', 'tscroll'); $('trow').style.setProperty('--d', '.32s');
    home.insertBefore(Object.assign(document.createElement('h3'), { className: 'ch3 rv', textContent: 'Browse by vibe', id: 'vibeh' }), cs);
  }

  function greet() {
    var h = new Date().getHours(), g = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    var n = (window.st && st.name && st.name !== 'you') ? ', ' + st.name : '';
    $('greet').innerHTML = "<small>" + esc(g + n) + "</small><h1>What will you <span class='grad'>make today?</span></h1>";
  }

  var shown = false;
  function draw() {
    greet();
    var f = FT[fi], feat = $('feat');
    feat.style.background = '#1a0f2a';
    feat.innerHTML = "<div class='fbg' style=\"background-image:url('" + art(f, 540, 360) + "')\"></div><div class='orb o1'></div><div class='orb o2'></div>" +
      "<div class='fin'><span class='chip'>" + svg(f.cat, 14) + ' ' + esc(f.cat) + " · Trending</span><h2>" + esc(f.n) + "</h2><p>" + esc(ds(f)) + "</p><button class='pill glow' data-o='" + f.id + "'>Make yours <span>→</span></button></div>" +
      "<div class='fbadge' aria-hidden='true'>" + svg(f.cat, 54) + "</div><div class='fcount'><i></i> " + 'Five questions \u00b7 about a minute</div>';
    $('cdots').innerHTML = FT.map(function (_, i) { return "<i data-f='" + i + "' class='" + (i === fi ? 'on' : '') + "'><b></b></i>"; }).join('');
    $('cats').innerHTML = CATS.map(function (c, i) { return "<button class='vb' data-v='" + c + "' style='--i:" + i + "'><span class='vi' style='background-image:url(" + (window.rwPeopleArt ? window.rwPeopleArt('cat' + c, c, 96, 96) : (window.rwPaint ? window.rwPaint('cat' + c, palSeed(c), 96, 96) : '')) + ")'>" + svg(c, 24) + "</span>" + c + '</button>'; }).join('');
    var tr = $('trow');
    if (!shown) {
      tr.innerHTML = [0, 1, 2, 3].map(function () { return "<div class='mc sk'></div>"; }).join('');
      setTimeout(function () { shown = true; fill(); }, 420);
    } else fill();
    function fill() {
      tr.innerHTML = TR.map(function (c, i) { return "<button class='mc' data-o='" + c.id + "' style='--i:" + i + "'><img alt='' loading='lazy' decoding='async' src='" + art(c, 300, 400) + "'><span class='mic'>" + svg(c.cat, 20) + "</span><span class='mtx'>" + esc(c.n) + "<small>" + plays(c) + ' plays</small></span></button>'; }).join('');
    }
  }

  var _r = window.rHome;
  window.rHome = function () { _r(); if (!$('greet')) setup(); draw(); };

  document.addEventListener('click', function (e) {
    var v = e.target.closest('[data-v]'); if (!v) return;
    window.cat = v.dataset.v; show('chal'); try { rChal(); } catch (x) {}
  });

  /* auto-rotate featured card while the home screen is open */
  var pause = false, last = Date.now();
  document.addEventListener('click', function () { last = Date.now(); }, true);
  setInterval(function () { if (window.cur === 'home' && !document.hidden && Date.now() - last > 5800 && FT.length > 1) { last = Date.now(); window.fi = (fi + 1) % FT.length; var f = $('feat'); f && f.classList.add('swap'); setTimeout(function () { rHome(); f && f.classList.remove('swap'); }, 180); } }, 1000);

  /* bottom bar: modern icons, Create centred as a raised button */
  var NAV = { home: '<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>', chal: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>', mine: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>', prof: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>' };
  function ico(p) { return "<svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + p + '</svg>'; }
  var nav = $('nav');
  [].forEach.call(nav.querySelectorAll('.nb'), function (b) {
    var k = b.dataset.tab, label = (b.lastChild && b.lastChild.textContent || '').trim();
    if (b.id === 'crb') { b.classList.remove('cr'); b.classList.add('mid'); b.innerHTML = "<span class='fab'><svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#fff' stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg></span><em>Create</em>"; b.setAttribute('aria-label', 'Create a video'); }
    else if (NAV[k]) { b.innerHTML = ico(NAV[k]) + '<em>' + label + '</em>'; }
  });

  var css = document.createElement('style');
  css.textContent =
    "@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}@keyframes scrIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes floaty{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-10px) rotate(3deg)}}@keyframes pan{from{transform:scale(1.15) translate(-3%,-2%)}to{transform:scale(1.3) translate(3%,2%)}}@keyframes drift{0%,100%{transform:translate(0,0)}50%{transform:translate(18px,-14px)}}@keyframes shim{from{background-position:-200% 0}to{background-position:200% 0}}@keyframes ring{0%{box-shadow:0 8px 24px rgba(255,47,146,.5),0 0 0 0 rgba(255,47,146,.45)}70%,100%{box-shadow:0 8px 24px rgba(255,47,146,.5),0 0 0 16px rgba(255,47,146,0)}}@keyframes fill{from{width:0}to{width:100%}}@keyframes gshift{to{background-position:200% 0}}" +
    ".scr.on{animation:scrIn .35s ease both}.rv{animation:fadeUp .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0s)}" +
    ".greet{margin:2px 0 14px}.greet small{color:var(--mut);font-size:14px}.greet h1{margin:2px 0 0;font-size:30px;line-height:1.1;letter-spacing:-.5px}.grad{background:linear-gradient(90deg,#ff2f92,#b94dff,#4f9dff,#ff2f92);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gshift 6s linear infinite}" +
    ".feat{min-height:236px;padding:0;border:0;box-shadow:0 18px 44px rgba(120,40,200,.28);transition:opacity .18s}.feat.swap{opacity:0}.feat .fbg{position:absolute;inset:0;background-size:cover;background-position:center;animation:pan 16s ease-in-out infinite alternate}.feat .fbg:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,4,24,.05),rgba(10,4,24,.72))}.feat .fin{position:relative;padding:20px;display:flex;flex-direction:column;align-items:flex-start;min-height:236px;justify-content:flex-end}.feat h2{font-size:28px;margin:10px 0 4px;max-width:78%;text-shadow:0 2px 18px rgba(0,0,0,.4)}.feat p{max-width:78%;margin:0 0 14px;color:#f3e9fb}" +
    ".chip{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:14px;background:rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.25);font:700 12px Inter,system-ui,sans-serif}.chip .ic{opacity:.95}" +
    ".fbadge{position:absolute;right:18px;top:22px;width:92px;height:92px;border-radius:28px;display:grid;place-items:center;background:rgba(255,255,255,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.3);box-shadow:0 14px 34px rgba(0,0,0,.3);animation:floaty 5.5s ease-in-out infinite;color:#fff}" +
    ".orb{position:absolute;border-radius:50%;filter:blur(26px);opacity:.55;animation:drift 9s ease-in-out infinite}.o1{width:120px;height:120px;background:#ff2f92;left:-30px;top:-20px}.o2{width:110px;height:110px;background:#4f9dff;right:30px;bottom:20px;animation-delay:-4s}" +
    ".fcount{position:absolute;right:16px;bottom:18px;display:flex;align-items:center;gap:6px;font:700 12px Inter,system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.35);padding:6px 10px;border-radius:12px;backdrop-filter:blur(8px)}.fcount i{width:7px;height:7px;border-radius:50%;background:#42d6a2;animation:ring2 1.8s infinite}@keyframes ring2{50%{opacity:.35}}" +
    ".pill.glow{display:inline-flex;gap:8px;align-items:center;box-shadow:0 8px 24px rgba(255,255,255,.18);transition:transform .15s}.pill.glow:active{transform:scale(.94)}.pill.glow span{transition:transform .2s}.pill.glow:hover span{transform:translateX(4px)}" +
    ".cdots i{position:relative;overflow:hidden;transition:width .3s}.cdots i b{position:absolute;inset:0;display:block;width:0;background:var(--pink)}.cdots i.on{background:rgba(255,255,255,.15)}.cdots i.on b{animation:fill 6s linear forwards}" +
    ".ch3{margin:18px 0 10px;font-size:20px}.cats{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none;scroll-snap-type:x proximity}.cats::-webkit-scrollbar{display:none}.vb{flex:none;display:flex;flex-direction:column;align-items:center;gap:7px;background:none;border:0;color:var(--ink);font:600 12px Inter,system-ui,sans-serif;cursor:pointer;scroll-snap-align:start;animation:fadeUp .5s both;animation-delay:calc(var(--i)*.05s + .25s);transition:transform .15s}.vb:active{transform:scale(.92)}.vi{width:62px;height:62px;border-radius:20px;display:grid;place-items:center;color:#fff;background-size:cover;box-shadow:0 8px 20px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18)}" +
    ".tscroll{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 14px;margin:0 -2px;scrollbar-width:none}.tscroll::-webkit-scrollbar{display:none}.tscroll .mc{flex:none;width:44%;max-width:190px;aspect-ratio:3/4;padding:0;border:0;scroll-snap-align:start;background:#1a0f2a;animation:fadeUp .55s both;animation-delay:calc(var(--i)*.06s);transition:transform .18s}.tscroll .mc:active{transform:scale(.95)}.mc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.mc:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,4,24,0) 35%,rgba(10,4,24,.85))}.mic{position:absolute;left:10px;top:10px;z-index:1;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.28);color:#fff}.mtx{position:absolute;left:12px;right:10px;bottom:12px;z-index:1;font:800 15px/1.2 Inter,system-ui,sans-serif;color:#fff}.mtx small{display:block;font:600 11px Inter,system-ui,sans-serif;opacity:.8;margin-top:3px}" +
    ".mc.sk{background:linear-gradient(90deg,#1b1228 25%,#2b1c40 50%,#1b1228 75%);background-size:200% 100%;animation:shim 1.2s linear infinite}" +
    "#nav{background:rgba(14,9,22,.82);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding-top:6px}.nb{position:relative;gap:4px;padding:6px 0 2px;transition:color .2s,transform .15s}.nb:active{transform:scale(.9)}.nb em{font:600 11px Inter,system-ui,sans-serif;font-style:normal}.nb svg{transition:transform .25s cubic-bezier(.3,1.6,.5,1)}.nb.sel svg{transform:translateY(-2px) scale(1.12);filter:drop-shadow(0 4px 10px rgba(255,47,146,.55))}.nb.sel:after{content:'';position:absolute;bottom:-4px;width:5px;height:5px;border-radius:50%;background:var(--pink)}" +
    ".nb.mid{flex:0 0 74px;color:#fff;padding-top:0}.nb.mid .fab{width:60px;height:60px;border-radius:50%;margin-top:-30px;display:grid;place-items:center;background:linear-gradient(135deg,#ff2f92,#b94dff);border:4px solid #0b0812;animation:ring 2.6s ease-out infinite;transition:transform .2s}.nb.mid:active .fab{transform:scale(.88) rotate(90deg)}.nb.mid em{color:var(--pink);font-weight:700}.nb.mid.sel:after{display:none}" +
    "@media (prefers-reduced-motion:reduce){.rv,.scr.on,.vb,.tscroll .mc,.fbg,.fbadge,.orb,.grad,.nb.mid .fab,.mc.sk{animation:none!important}.cdots i.on b{animation:none;width:100%}}";
  document.head.appendChild(css);

  if (window.cur === 'home' || $('home').classList.contains('on')) rHome();
})();
