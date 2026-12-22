/* Reelwish free day: every template, including premium ones, is free for 24 hours from first launch.
   The start time is kept on the device. For signed-in people it is also stored on the server (profiles.trial_started_at, set once)
   and the earlier of the two wins, so reinstalling or switching phones does not restart it.
   Only templates are covered. Sounds, your own photos, Full HD and the no-tag export stay Plus. Videos already saved are files on the phone and are never touched. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var KEY = 'rw_trial', DAY = 864e5, t0 = 0, timer = 0, synced = false;
  function ld() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function sv(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }
  function RWc() { return window.RW || {}; }
  var S = ld(), now = Date.now();
  if (S.t0 > 0 && S.t0 <= now + 3e5) t0 = S.t0; else { t0 = now; S = { t0: t0 }; sv(S); T('trial_start', { hours: 24 }); }

  function end() { return t0 + DAY; }
  function active() { return Date.now() < end(); }
  function left() { return Math.max(0, end() - Date.now()); }
  function fmt(ms) { var m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); m = m % 60; return h > 0 ? h + 'h ' + (m < 10 ? '0' : '') + m + 'm' : m + ' min'; }
  window.rwTrial = { active: active, left: left, fmt: fmt, start: function () { return t0; } };

  function repaint() {
    var cur = window.cur;
    try { if (window.tb) window.tb(); } catch (e) { }
    try { if (cur === 'tsel' && window.drawT) window.drawT(); } catch (e) { }
    bars();
  }
  function bars() {
    var on = active(), txt = on ? 'All templates are free today · ' + fmt(left()) + ' left' : '';
    var home = $('home'), g = $('greet'), b = $('trbar');
    if (home && g) {
      if (!on) { if (b) b.remove(); }
      else { if (!b) { b = document.createElement('button'); b.id = 'trbar'; b.className = 'trbar'; b.type = 'button'; g.insertAdjacentElement('afterend', b); b.onclick = function () { window.show && window.show('tsel'); }; } b.innerHTML = "<i>\uD83C\uDF81</i><span>" + txt + "</span><b>Try them \u2192</b>"; }
    }
    var ts = $('tsel'), p = ts && ts.querySelector('p.mu'), b2 = $('trbar2');
    if (ts && p) {
      if (!on) { if (b2) b2.remove(); }
      else { if (!b2) { b2 = document.createElement('div'); b2.id = 'trbar2'; b2.className = 'trbar'; p.insertAdjacentElement('afterend', b2); } b2.innerHTML = "<i>\uD83C\uDF81</i><span>" + txt + "</span>"; }
    }
  }
  function expire() {
    if (!ld().exp) { var o = ld(); o.exp = Date.now(); sv(o); T('trial_expired', { hours: 24 }); }
    // a premium template that was open during the trial is not allowed any more: fall back to a free one
    try {
      var plus = window.pm && window.pm();
      if (window.st && window.TM && !plus && TM[st.tpl] && TM[st.tpl].p) { st.tpl = 3; window.selT = 3; if (window.play) window.play(); }
    } catch (e) { }
    repaint();
    if (window.toast && !(window.pm && window.pm())) window.toast('Your free day has ended. Premium templates are part of Plus.');
  }
  function arm() {
    clearTimeout(timer);
    if (!active()) { if (!ld().exp) expire(); else repaint(); return; }
    timer = setTimeout(function () { arm(); }, Math.min(left() + 500, 6e4));
  }

  /* server copy for signed-in people */
  function sync() {
    var c = RWc().sb && RWc().sb(), u = RWc().user && RWc().user(); if (!c || !u || synced) return;
    synced = true;
    c.rpc('start_trial', { p_at: new Date(t0).toISOString() }).then(function (r) {
      if (r.error || !r.data) { synced = false; return; }
      var srv = new Date(r.data).getTime();
      if (srv > 0 && srv < t0) { t0 = srv; var o = ld(); o.t0 = t0; sv(o); }
      arm(); repaint();
    }, function () { synced = false; });
  }
  document.addEventListener('rw:signedin', function () { synced = false; setTimeout(sync, 400); });
  document.addEventListener('rw:signedout', function () { synced = false; });
  setTimeout(sync, 2500);

  var _rh = window.rHome; if (_rh) window.rHome = function () { _rh(); bars(); };
  var _sh = window.show; if (_sh) window.show = function (n, bk) { _sh(n, bk); if (n === 'tsel') setTimeout(bars, 0); };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') arm(); });
  var css = document.createElement('style');
  css.textContent = ".trbar{display:flex;align-items:center;gap:10px;width:100%;margin:10px 0 2px;padding:10px 14px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(255,47,146,.18),rgba(124,92,255,.18));color:var(--ink);font:600 13.5px/1.2 inherit;text-align:left;cursor:pointer}.trbar i{font-style:normal;font-size:18px}.trbar span{flex:1}.trbar b{font-weight:700;color:var(--lav)}div.trbar{cursor:default}.free-today{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:99px;background:rgba(43,217,122,.18);color:#2bd97a;font-size:10.5px;font-weight:800;vertical-align:middle}";
  document.head.appendChild(css);
  arm(); setTimeout(bars, 600);
})();
