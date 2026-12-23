/* Reelwish "My Creations": a personal gallery. Real video posters, stats, Videos / Saved tabs,
   date groups, a detail sheet (preview, save again, share, remake, delete) and a friendly empty state. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var tab = 'videos';
  var ic = function (c, s) { return window.rwIcon ? window.rwIcon(c, s) : ''; };
  var catOf = function (t) { var c = CHS.filter(function (x) { return x.n === t; })[0]; return c ? c.cat : 'Personality'; };
  function ago(ts) {
    if (!ts) return '';
    var d = Math.floor((Date.now() - ts) / 86400000);
    if (d < 1) { var h = Math.floor((Date.now() - ts) / 3600000); return h < 1 ? 'Just now' : h + 'h ago'; }
    return d === 1 ? 'Yesterday' : d < 7 ? d + ' days ago' : new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function group(m) { if (!m.ts) return 'Earlier'; var d = (Date.now() - m.ts) / 86400000; return d < 1 ? 'Today' : d < 7 ? 'This week' : 'Earlier'; }
  function poster(m) { return m.img || window.rwPeopleArt(m.t, m.c || catOf(m.t), 300, 400); }
  function count(el, to) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !to) { el.textContent = to; return; }
    var t0 = performance.now(); (function f(n) { var p = Math.min(1, (n - t0) / 700); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  }

  function render() {
    var box = $('mnl'); if (!box) return;
    var vids = mine.length, svd = saved.length, sk = window.rwStreakNow ? rwStreakNow() : 0;
    var html = "<div class='mstats rv'>" +
      "<div class='ms'><b data-n='" + vids + "'>0</b><small>Videos</small></div>" +
      "<div class='ms hot'><b data-n='" + sk + "'>0</b><small>Day streak</small></div>" +
      "<div class='ms'><b data-n='" + svd + "'>0</b><small>Saved</small></div></div>" +
      "<div class='seg rv' style='--d:.06s' role='tablist'><i class='sp' style='transform:translateX(" + (tab === 'videos' ? 0 : 100) + "%)'></i>" +
      "<button role='tab' class='" + (tab === 'videos' ? 'on' : '') + "' data-mt='videos'>Videos</button><button role='tab' class='" + (tab === 'saved' ? 'on' : '') + "' data-mt='saved'>Saved</button></div>";
    if (tab === 'videos') {
      if (!vids) html += empty('videos');
      else {
        var order = ['Today', 'This week', 'Earlier'], groups = {};
        mine.forEach(function (m, i) { (groups[group(m)] = groups[group(m)] || []).push([m, i]); });
        order.forEach(function (g) {
          if (!groups[g]) return;
          html += "<h3 class='gh rv'>" + g + "<small>" + groups[g].length + "</small></h3><div class='vgrid'>" + groups[g].map(function (p, n) { return card(p[0], p[1], n); }).join('') + '</div>';
        });
        html += "<p class='note'>Tip: your video is saved to your phone when you export. This list is your history.</p>";
      }
    } else {
      var a = CHS.filter(function (c) { return saved.indexOf(c.id) > -1; });
      html += a.length ? "<div class='bgrid mg'>" + a.map(window.rwBook).join('') + '</div>' : empty('saved');
    }
    box.innerHTML = html;
    [].forEach.call(box.querySelectorAll('[data-n]'), function (el) { count(el, +el.dataset.n); });
    if (window.rwLazy) rwLazy(box);
  }
  function card(m, i, n) {
    var live = window.rwBlobs && window.rwBlobs[m.ts];
    return "<button class='vc' data-vid='" + i + "' style='--i:" + n + "'><span class='vp' style=\"background-image:url('" + poster(m) + "')\"></span><span class='vplay'><svg width='20' height='20' viewBox='0 0 24 24' fill='#fff'><path d='M8 5v14l11-7z'/></svg></span>" +
      "<span class='vdur'>0:" + ('0' + (m.sec || 13)).slice(-2) + "</span>" + (live ? "<span class='vnow'>On this device</span>" : '') +
      "<span class='vt'>" + esc(m.t) + "<small>" + esc(m.tp) + ' · ' + esc(ago(m.ts) || m.d) + '</small></span></button>';
  }
  function empty(kind) {
    var v = kind === 'videos';
    return "<div class='mempty rv'><div class='mep' style=\"background-image:url('" + window.rwPeopleArt(v ? 'first video' : 'saved picks', v ? 'Memories' : 'Love', 300, 400) + "')\"></div><h3>" + (v ? 'Your first video starts here' : 'Nothing saved yet') + "</h3><p class='mu'>" + (v ? 'Pick a challenge, answer five questions and share it in minutes.' : 'Tap the ♡ on any challenge cover in the Library to keep it here.') + "</p><button class='btn main' id='mcta'>" + (v ? 'Make a video' : 'Browse the Library') + '</button></div>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-mt]'); if (t) { tab = t.dataset.mt; render(); return; }
    if (e.target.closest('#mcta')) { if (tab === 'videos') $('crb').click(); else show('chal'); return; }
    var v = e.target.closest('[data-vid]'); if (v) open(+v.dataset.vid);
  });

  function open(i) {
    var m = mine[i]; if (!m) return; var live = window.rwBlobs && window.rwBlobs[m.ts], url = live ? URL.createObjectURL(live.blob) : '';
    var media = live ? "<video class='mv' controls playsinline src='" + url + "'></video>" : "<img class='mv' alt='' src='" + poster(m) + "'>";
    var s = rwSheet("<h3>" + esc(m.t) + "</h3><p class='mu'>" + esc(m.tp) + ' · ' + esc(ago(m.ts) || m.d) + "</p>" + media +
      (live ? "<div class='scrow'><a class='btn main' id='mvsave' download='" + esc(live.file.name) + "' href='" + url + "'>⬇ Save to phone</a><button class='btn alt' id='mvshare'>Share</button></div>" : "<p class='note'>This video is no longer in the app (it lives in your phone’s downloads). Remake it any time.</p>") +
      "<div class='scrow'><button class='btn " + (live ? 'alt' : 'main') + "' id='mvre'>↻ Remake</button><button class='btn alt danger' id='mvdel'>Delete</button></div>", function () { if (url) URL.revokeObjectURL(url); });
    s.addEventListener('click', function (e) {
      if (e.target.closest('#mvshare') && live && window.rwShare) { return window.rwShare.open({ ch: (window.byT && byT(m.t)) || { n: m.t }, file: live.file, blob: live.blob }); }
      if (e.target.closest('#mvshare') && live) { var d = { files: [live.file], title: 'Reelwish', text: m.t }; if (navigator.canShare && navigator.canShare(d)) navigator.share(d).catch(function () {}); else toast('Use Save to phone, then post it.'); }
      if (e.target.closest('#mvre')) { var c = CHS.filter(function (x) { return x.n === m.t; })[0]; s._close(); if (!c) return toast('That challenge is not available any more.'); var ti = TM.map(function (x) { return x.n; }).indexOf(m.tp); if (ti > -1) selT = ti; openCh(c); window.rwTrack && rwTrack('remake'); }
      if (e.target.closest('#mvdel')) { var b = $('mvdel'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; } if (window.rwBlobs) delete window.rwBlobs[m.ts]; mine.splice(i, 1); sv(); s._close(); render(); toast('Deleted'); }
    });
  }

  var _show = window.show;
  window.show = function (n, bk) { _show(n, bk); if (n === 'mine') render(); };
  if (window.cur === 'mine') render();

  var css = document.createElement('style');
  css.textContent =
    ".mstats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0 16px}.ms{padding:14px 8px;border-radius:20px;text-align:center;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid var(--line)}.ms b{display:block;font-size:30px;letter-spacing:-1px}.ms small{color:var(--mut);font-size:12px}.ms.hot{background:linear-gradient(160deg,rgba(255,122,69,.28),rgba(255,47,146,.2));border-color:rgba(255,122,69,.5)}" +
    ".seg{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid var(--line);margin-bottom:6px}.seg .sp{position:absolute;left:4px;top:4px;bottom:4px;width:calc(50% - 4px);border-radius:14px;background:linear-gradient(135deg,#ff2f92,#b94dff);box-shadow:0 6px 18px rgba(255,47,146,.35);transition:transform .35s cubic-bezier(.3,1.3,.5,1)}.seg button{position:relative;z-index:1;border:0;background:none;color:var(--mut);font:700 14px Inter,system-ui,sans-serif;padding:10px;cursor:pointer;transition:color .2s}.seg button.on{color:#fff}" +
    ".gh{display:flex;align-items:center;gap:8px;margin:20px 0 10px;font-size:17px}.gh small{color:var(--mut);background:rgba(255,255,255,.08);padding:2px 9px;border-radius:10px;font-size:12px}" +
    ".vgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vc{position:relative;aspect-ratio:9/16;border:0;padding:0;border-radius:22px;overflow:hidden;background:#1a0f2a;color:#fff;text-align:left;cursor:pointer;box-shadow:0 12px 26px rgba(0,0,0,.4);animation:vcIn .55s cubic-bezier(.22,.8,.3,1) both;animation-delay:calc(var(--i)*.07s)}@keyframes vcIn{from{opacity:0;transform:translateY(24px) scale(.94)}to{opacity:1;transform:none}}.vc:active{transform:scale(.95)}.vp{position:absolute;inset:0;background-size:cover;background-position:center;transition:transform .5s}.vc:hover .vp{transform:scale(1.06)}.vc:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(10,4,24,.88))}" +
    ".vplay{position:absolute;left:50%;top:44%;z-index:2;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.4);transition:transform .2s}.vc:hover .vplay{transform:scale(1.12)}.vdur{position:absolute;right:10px;top:10px;z-index:2;padding:3px 8px;border-radius:9px;background:rgba(0,0,0,.5);font:700 11px Inter,system-ui,sans-serif}.vnow{position:absolute;left:10px;top:10px;z-index:2;padding:3px 8px;border-radius:9px;background:#2bd97a;color:#06281a;font:800 10px Inter,system-ui,sans-serif}.vt{position:absolute;left:12px;right:10px;bottom:12px;z-index:2;font:800 14px/1.2 Inter,system-ui,sans-serif}.vt small{display:block;margin-top:3px;font:600 11px Inter,system-ui,sans-serif;opacity:.8}" +
    ".mempty{text-align:center;padding:26px 6px}.mep{width:150px;aspect-ratio:3/4;margin:0 auto 18px;border-radius:26px;background-size:cover;background-position:center;box-shadow:0 20px 44px rgba(255,47,146,.3);transform:rotate(-4deg);animation:bob 4s ease-in-out infinite}.mempty h3{margin:0 0 6px;font-size:22px}.mempty .btn{max-width:260px;margin:14px auto 0}" +
    ".mg{padding-top:14px}.mv{display:block;width:62%;max-width:250px;aspect-ratio:9/16;object-fit:cover;margin:12px auto;border-radius:18px;background:#000;box-shadow:0 14px 36px rgba(0,0,0,.5)}.danger{color:#ff6b86;border-color:rgba(255,107,134,.4)}" +
    "@media (prefers-reduced-motion:reduce){.vc,.mep{animation:none!important}.seg .sp{transition:none}}";
  document.head.appendChild(css);
})();
