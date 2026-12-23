/* Reelwish circle: the people closest to you (who invited you, who you invited, friends, people you follow, followers, Reelwish staff).
   - credits the person whose invite link you used
   - "Kevia did this challenge" on Home and on the challenge page
   - their answers feed the suggestions (rec.js) and their challenges rank higher in the community feed (get_feed)
   Only people who left "Show my activity to my circle" on appear here. Minors never do. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function RWc() { return window.RW || {}; }
  function sb() { return RWc().sb && RWc().sb(); }
  function me() { return RWc().user && RWc().user(); }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  /* ---------- invite links: ?ref=<inviter> ---------- */
  try { var ref = new URLSearchParams(location.search).get('ref'); if (ref && (UUID.test(ref) || /^[0-9a-zA-Z]{8}$/.test(ref))) localStorage.setItem('rw_ref', ref); } catch (x) { }
  function claim() {
    var c = sb(), u = me(), r = null; if (!c || !u) return;
    try { r = localStorage.getItem('rw_ref'); } catch (x) { } if (!r) return;
    (UUID.test(r) ? c.rpc('claim_invite', { p_ref: r }) : c.rpc('claim_invite_code', { p_code: r })).then(function (x) { if (!x.error) { try { localStorage.removeItem('rw_ref'); } catch (e) { } if (x.data) T('invite_claimed'); } });
  }
  document.addEventListener('rw:signedin', function () { setTimeout(claim, 600); });
  setTimeout(claim, 2500);
  var _cl = window.chLink; if (typeof _cl === 'function') window.chLink = function (c) { var u = _cl(c), m = me(); return m ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'ref=' + m.id : u; };

  /* ---------- sharing my activity ---------- */
  window.rwCircle = {
    shareActivity: function (on) {
      try { if (on === undefined) return localStorage.getItem('rw_share_act') !== '0'; localStorage.setItem('rw_share_act', on ? '1' : '0'); } catch (x) { }
      var c = sb(), u = me(); if (c && u) c.from('profiles').update({ share_activity: !!on }).eq('id', u.id).then(function () { }, function () { });
      return on;
    },
    done: function (title, answers) {
      var c = sb(), u = me(); if (!c || !u || !this.shareActivity()) return;
      c.rpc('record_done', { p_challenge: String(title || '').slice(0, 40), p_answers: (answers || []).map(function (v) { return String(v || '').trim().slice(0, 30); }) }).then(function () { cacheAt = 0; }, function () { });
    },
    answers: function (title, q) {
      var c = sb(), u = me(); if (!c || !u) return Promise.resolve([]);
      return c.rpc('circle_answers', { p_challenge: String(title || '').slice(0, 40), p_q: q }).then(function (r) { return r.error ? [] : (r.data || []); }, function () { return []; });
    }
  };

  /* ---------- who + why ---------- */
  function who(a) { return a.display_name || a.handle || 'A friend'; }
  function relText(r) { return { 'invited you': 'invited you', 'you invited': 'you invited them', friend: 'friend', following: 'you follow', 'follows you': 'follows you', staff: 'Reelwish team' }[r] || 'in your circle'; }
  window.rwCircleLabel = relText; window.rwCircleWho = who;
  var cache = [], cacheAt = 0;
  function activity() {
    var c = sb(), u = me(); if (!c || !u) return Promise.resolve([]);
    if (Date.now() - cacheAt < 90000) return Promise.resolve(cache);
    return c.rpc('circle_activity', { p_challenge: null, p_limit: 12 }).then(function (r) { cache = r.error ? [] : (r.data || []); cacheAt = Date.now(); return cache; }, function () { return []; });
  }
  function byTitle(t) { return (window.CHS || []).filter(function (c) { return c.n.toLowerCase() === String(t).toLowerCase(); })[0]; }
  function av(a, s) { return "<img class='cav2' alt='' width='" + s + "' height='" + s + "' src='" + (a.avatar_url ? E(a.avatar_url) : (window.rwAvatar ? window.rwAvatar(a.user_id || a.handle, s * 2) : '')) + "'>"; }

  function drawHome() {
    var home = $('home'); if (!home) return; var box = $('circ');
    activity().then(function (rows) {
      rows = rows.filter(function (a) { return byTitle(a.challenge); }).slice(0, 6);
      if (!rows.length) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('div'); box.id = 'circ'; var anchor = $('vibeh') || $('cats'); anchor ? home.insertBefore(box, anchor) : home.appendChild(box); }
      box.innerHTML = "<div class='sh'><h3>From your circle</h3></div><div class='crow'>" + rows.map(function (a, i) {
        return "<button class='cc' data-cc='" + i + "'>" + av(a, 44) + "<span><b>" + E(who(a)) + "</b> did <b>" + E(a.challenge) + "</b><small>" + E(relText(a.rel)) + " · Try it too →</small></span></button>";
      }).join('') + '</div>';
      box._rows = rows;
    });
  }
  var _rh = window.rHome; if (_rh) window.rHome = function () { _rh(); drawHome(); };

  function drawDetail() {
    var c = window.st && st.ch, cv = $('dcov'); if (!c || !cv || !sb() || !me()) return;
    var old = $('circban'); if (old) old.remove();
    sb().rpc('circle_activity', { p_challenge: c.n, p_limit: 6 }).then(function (r) {
      var rows = (r.data || []); if (!rows.length || !window.st || st.ch !== c) return;
      var ban = document.createElement('div'); ban.id = 'circban'; ban.className = 'circban';
      var first = rows[0], more = rows.length - 1;
      ban.innerHTML = "<span class='cstack'>" + rows.slice(0, 3).map(function (a) { return av(a, 30); }).join('') + "</span><span><b>Your " + (first.rel === 'staff' ? 'Reelwish team' : 'friend ' + E(who(first))) + "</b> did this challenge" + (more > 0 ? " <small>+ " + more + " more in your circle</small>" : '') + "<small>" + E(who(first)) + ' · ' + E(relText(first.rel)) + "</small></span>";
      cv.insertAdjacentElement('afterend', ban);
    });
  }
  var _rd = window.rDet; if (_rd) window.rDet = function () { _rd(); setTimeout(drawDetail, 0); };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cc]'); if (!b) return;
    var box = $('circ'), a = box && box._rows && box._rows[+b.dataset.cc], c = a && byTitle(a.challenge); if (c) { T('circle_open'); window.openCh(c); }
  });

  var css = document.createElement('style');
  css.textContent = ".crow{display:flex;flex-direction:column;gap:8px;margin-bottom:6px}.cc{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:10px 12px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(255,47,146,.12),rgba(124,92,255,.12));color:var(--ink);font:inherit;cursor:pointer}.cc b{font-weight:700}.cc small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.cav2{flex:none;border-radius:50%;object-fit:cover;background:var(--card)}" +
    ".circban{display:flex;align-items:center;gap:12px;margin:12px 0;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,rgba(255,47,146,.16),rgba(124,92,255,.16));border:1px solid var(--line);font-size:14px}.circban small{display:block;color:var(--mut);font-size:12px}.crel{font-style:normal;color:#f0b020;font-size:11.5px;font-weight:700}.cstack{display:flex}.cstack .cav2{margin-left:-10px;border:2px solid var(--bg)}.cstack .cav2:first-child{margin-left:0}";
  document.head.appendChild(css);
})();
