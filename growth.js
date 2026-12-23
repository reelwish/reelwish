/* Reelwish growth: links that open straight into a challenge, WhatsApp sharing, "answer back", and the example reel on the first screen.
   Nothing here uploads media. A link carries only the challenge and, if the sender is signed in with a name, that name (?f=). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }
  function cleanName(s) { return String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  var NY = 'My 2026 in five answers';

  /* ---------- the link ---------- */
  var _cl = window.chLink;
  if (typeof _cl === 'function') window.chLink = function (c) {
    var u = _cl(c), n = cleanName(window.rwMyName && window.rwMyName());
    return n ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'f=' + encodeURIComponent(n) : u;
  };
  function waUrl(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }
  window.rwWhatsApp = function (c, kind) {
    var u = window.chLink(c), from = window.rwLink && window.rwLink.f, t;
    if (kind === 'back' && from) t = 'Here is my answer to \u201c' + c.n + '\u201d. Your turn again: ' + u;
    else t = 'Try the \u201c' + c.n + '\u201d challenge on Reelwish. Five questions, one video: ' + u;
    T('wa_share', { ch: c.n, kind: kind || 'challenge' });
    window.open(waUrl(t), '_blank', 'noopener');
  };

  /* opened from a link: tell analytics once, then show who challenged you */
  var L = window.rwLink || null;
  if (L) { L.f = cleanName(L.f); T('link_open', { kind: L.k, named: !!L.f, src: L.s || 'direct' }); }
  function banner() {
    var det = $('det'), old = $('ansback'); if (old) old.remove();
    var c = window.st && st.ch; if (!det || !c) return;
    var wa = $('dwa'); if (!wa) { var s = $('shc'); if (s) { wa = document.createElement('button'); wa.id = 'dwa'; wa.className = 'btn wa'; wa.style.marginTop = '10px'; wa.innerHTML = '<span aria-hidden="true">\uD83D\uDCAC</span> Share on WhatsApp'; s.insertAdjacentElement('afterend', wa); } }
    if (!L || !L.f) return;
    var cv = $('dcov'); if (!cv) return;
    var b = document.createElement('div'); b.id = 'ansback'; b.className = 'ansback';
    b.innerHTML = "<span class='abi'>\uD83D\uDC4B</span><span><b>" + E(L.f) + "</b> challenged you<small>Answer the same five questions and make your own video.</small></span><button class='abtn' id='abgo'>Answer back \u2192</button>";
    cv.insertAdjacentElement('afterend', b);
  }
  var _rd = window.rDet; if (_rd) window.rDet = function () { _rd(); banner(); };
  document.addEventListener('click', function (e) {
    if (e.target.closest('#dwa')) window.rwWhatsApp(st.ch);
    if (e.target.closest('#abgo')) { T('answer_back_start', { ch: st.ch && st.ch.n }); var m = $('mk'); m && m.click(); }
    if (e.target.closest('#rwa')) window.rwWhatsApp(st.ch, 'back');
  });
  /* called by export.js when a video is finished */
  window.rwGrowth = {
    done: function (c) {
      if (L && L.f && c) { if (!L.done) { L.done = 1; T('answer_back', { ch: c.n }); } }
      return L && L.f ? L.f : '';
    },
    resultHtml: function (c) {
      var from = L && L.f;
      return "<div class='wabox'><b>" + (from ? 'Send it back to ' + E(from) : 'Challenge a friend') + "</b><p class='note' style='margin:2px 0 8px'>Share your video first, then send the challenge link so they can answer too.</p><button class='btn wa' id='rwa'><span aria-hidden='true'>\uD83D\uDCAC</span> " + (from ? 'Reply on WhatsApp' : 'Send the link on WhatsApp') + "</button></div>";
    }
  };

  /* the New Year challenge starts with its own template */
  var _oc = window.openCh; if (_oc) window.openCh = function (c) { _oc(c); try { if (c && c.n === NY && window.st) { st.tpl = 42; window.selT = 42; } } catch (e) { } };

  // a link opened the challenge before this script loaded: catch up
  try { if (window.cur === 'det') { banner(); if (window.st && st.ch && st.ch.n === NY) { st.tpl = 42; window.selT = 42; } } } catch (e) { }

  /* ---------- example reel on the first screen ---------- */
  var ANS = ['Beach day with the crew', 'Sunrise (Sauti Sol)', 'Rest is productive', 'My sister', 'Learn to surf'], QS = ['Best moment of 2026', 'Song that defined my 2026', 'Biggest lesson', 'Who made my year better', 'One wish for 2027'];
  function startExample() {
    var cv = $('exreel'); if (!cv || cv._on) return; cv._on = 1;
    var c = cv.getContext('2d'), W = cv.width, H = cv.height, t0 = performance.now(), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function draw(t) {
      var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a0f55'); g.addColorStop(1, '#ff2f92'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(10,4,30,.55)'; c.fillRect(0, 0, W, H);
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 17px system-ui,sans-serif'; c.fillText(NY, W / 2, 34);
      c.fillStyle = '#ffd1e0'; c.font = '600 10px system-ui,sans-serif'; c.fillText('your name', W / 2, 50);
      for (var i = 0; i < 5; i++) {
        var r = t - (.9 + i * 1.3); if (r < 0) continue; var p = Math.min(1, r / .45), y = 70 + i * 48, e = 1 - Math.pow(1 - p, 3);
        c.save(); c.globalAlpha = e; c.translate((1 - e) * 40, 0);
        c.fillStyle = 'rgba(255,255,255,.14)'; rr(14, y, W - 28, 40, 12); c.fill(); c.strokeStyle = 'rgba(255,210,58,.7)'; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(32, y + 20, 10, 0, 7); c.fill(); c.fillStyle = '#1b0f3a'; c.font = '800 12px system-ui,sans-serif'; c.fillText(i + 1, 32, y + 24);
        c.textAlign = 'left'; c.fillStyle = '#ffd98a'; c.font = '600 8.5px system-ui,sans-serif'; c.fillText(QS[i], 50, y + 15); c.fillStyle = '#fff'; c.font = '700 12px system-ui,sans-serif'; c.fillText(ANS[i], 50, y + 31); c.restore(); c.textAlign = 'center';
      }
      var o = t - 8; if (o > 0) { var a = Math.min(1, o / .5); c.globalAlpha = a; c.fillStyle = 'rgba(10,4,30,.7)'; rr(24, H - 70, W - 48, 34, 17); c.fill(); c.fillStyle = '#fff'; c.font = '700 11px system-ui,sans-serif'; c.fillText('Try this challenge on Reelwish', W / 2, H - 49); c.globalAlpha = 1; }
    }
    if (calm) { draw(11); return; }
    (function loop() { if (!document.body.contains(cv)) return; draw(((performance.now() - t0) / 1000) % 11); requestAnimationFrame(loop); })();
  }
  startExample(); document.addEventListener('rw:age', function () { }); setTimeout(startExample, 300);

  var css = document.createElement('style');
  css.textContent = ".btn.wa{background:#25d366;color:#06240f;border:0;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;width:100%}.ansback{display:flex;align-items:center;gap:12px;margin:12px 0;padding:12px;border-radius:18px;background:linear-gradient(135deg,rgba(255,47,146,.2),rgba(124,92,255,.2));border:1px solid var(--line);font-size:14px}.ansback small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.ansback .abi{font-size:24px}.abtn{margin-left:auto;flex:none;padding:9px 12px;border-radius:99px;border:0;background:#fff;color:#1b0f3a;font:800 12.5px inherit;cursor:pointer}.wabox{margin-top:12px;padding:12px;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.04)}" +
    ".exr{display:flex;flex-direction:column;align-items:center;margin:0 0 10px}.gate{overflow-y:auto}.gate>div{max-height:100%;overflow-y:auto}.exr canvas{aspect-ratio:9/16;height:200px;width:auto;border-radius:16px;box-shadow:0 8px 30px rgba(255,47,146,.35);background:#2a0f55}.exr small{margin-top:6px;color:var(--mut);font-size:11.5px;letter-spacing:.04em}";
  css.textContent += '@media (max-height:700px){.exr{float:left;margin:2px 14px 6px 0;align-items:center}.exr canvas{height:22vh}.exr small{font-size:9.5px;margin-top:4px;max-width:22vh;text-align:center}.gate .grid{clear:both}}@media (max-height:600px){.exr canvas{height:14vh}}';
  document.head.appendChild(css);
})();
