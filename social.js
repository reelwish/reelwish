/* Reelwish social + growth layer: generated art, share cards, streaks, likes, comments, reposts, bookmarks.
   Works with Supabase (see backend/supabase/social.sql). Streaks and share cards also work signed-out. */
(function () {
  'use strict';
  var R = window.RW || {}, $ = function (i) { return document.getElementById(i); };
  function sb() { return R.sb && R.sb(); }
  function me() { return R.user && R.user(); }
  function cloudOn() { return !!(R.enabled && sb()); }
  function T(e, p) { window.rwTrack && window.rwTrack(e, p); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- generated art ---------- */
  var PAL = [['#ff2f92', '#b94dff'], ['#ff7a45', '#ff2f92'], ['#4f7bff', '#b94dff'], ['#14c8a8', '#4f7bff'], ['#ffb02e', '#ff4f6d'], ['#8e44ff', '#2fd4ff'], ['#ff5fa2', '#ffb86b'], ['#2fd4ff', '#2bd97a']];
  var EMO = ['✦', '🎧', '📸', '🎁', '🔥', '💜', '🌙', '🎬', '⭐', '🌈', '🦋', '🍿'];
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paint(g, w, h, seed, pal) {
    var r = rng(seed), p = PAL[(pal == null ? seed : pal) % PAL.length];
    var bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, p[0]); bg.addColorStop(1, p[1]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 6; i++) { var x = r() * w, y = r() * h, rad = (0.15 + r() * 0.4) * Math.max(w, h), rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, 'rgba(255,255,255,' + (0.12 + r() * 0.18) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = Math.max(2, w / 160);
    for (var j = 0; j < 4; j++) { g.beginPath(); g.arc(r() * w, r() * h, (0.1 + r() * 0.3) * w, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (var k = 0; k < 14; k++) { g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * w / 120, 0, 7); g.fill(); }
    var v = g.createLinearGradient(0, h * 0.45, 0, h); v.addColorStop(0, 'rgba(10,4,24,0)'); v.addColorStop(1, 'rgba(10,4,24,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
  window.rwPaint = function (key, pal, w, h) { var id = 'p|' + key + '|' + pal + '|' + w + 'x' + h; if (artCache[id]) return artCache[id]; var c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h, hash(key), pal); return (artCache[id] = c.toDataURL('image/jpeg', 0.85)); };
  window.rwPal = function (i) { return PAL[i % PAL.length]; };
  var artCache = {};
  window.rwArt = function (key, w, h, emoji) {
    var id = key + '|' + w + 'x' + h + '|' + (emoji || ''); if (artCache[id]) return artCache[id];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), seed = hash(key);
    paint(g, w, h, seed);
    var e = emoji || EMO[seed % EMO.length]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = Math.round(Math.min(w, h) * 0.5) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.fillText(e, w / 2, h / 2);
    return (artCache[id] = c.toDataURL('image/jpeg', 0.85));
  };

  /* ---------- share cards (shareable PNG made in the app) ---------- */
  function wrap(g, text, x, y, maxW, lh, maxLines) {
    var words = String(text).split(/\s+/), line = '', lines = [];
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '…'); }
    lines.forEach(function (l, i) { g.fillText(l, x, y + i * lh); }); return lines.length;
  }
  function makeCard(o) {
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'), seed = hash(o.key || o.title || 'reelwish');
    paint(g, W, H, seed);
    g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, 70, 70, 330, 84, 42); g.fill();
    g.fillStyle = '#fff'; g.font = '700 38px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('✦  Reelwish', 106, 113);
    g.textAlign = 'center';
    if (o.big) { g.font = '900 360px system-ui,sans-serif'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.fillText(o.big, W / 2, 470); g.shadowBlur = 0; g.font = '800 70px system-ui,sans-serif'; g.fillText(o.bigLabel || '', W / 2, 700); }
    else { g.font = '300px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.fillText(o.emoji || EMO[seed % EMO.length], W / 2, 480); }
    g.fillStyle = '#fff'; g.font = '900 88px system-ui,sans-serif'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24;
    var n = wrap(g, o.title, W / 2, o.big ? 850 : 820, 900, 100, 3); g.shadowBlur = 0;
    g.font = '500 44px system-ui,sans-serif'; g.fillStyle = 'rgba(255,255,255,.92)'; wrap(g, o.sub || '', W / 2, (o.big ? 850 : 820) + n * 100 + 20, 880, 56, 2);
    g.fillStyle = '#fff'; rr(g, 270, 1150, 540, 110, 55); g.fill(); g.fillStyle = '#7a1fa8'; g.font = '800 46px system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillText(o.cta || 'Make yours on Reelwish', W / 2, 1206);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '500 32px system-ui,sans-serif'; var disp = ''; try { disp = new URL(o.link || base()).host; } catch (e) {} g.fillText(disp, W / 2, 1300);
    return c;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var cardBlob = null, cardOpts = null;
  window.rwShareCard = function (o) {
    cardOpts = o; var c = makeCard(o);
    c.toBlob(function (b) {
      cardBlob = b; var url = URL.createObjectURL(b), s = sheet("<h3>Your share card</h3><img class='scimg' alt='Share card' src='" + url + "'><div class='scrow'><a class='btn main' id='scsave' download='reelwish-card.png' href='" + url + "'>⬇ Save image</a><button class='btn alt' id='scshare'>Share</button></div><p class='mu c'>Post it to your story. Friends tap the link to join in.</p>", function () { URL.revokeObjectURL(url); });
      T('card_open', { kind: o.big ? 'streak' : 'challenge' });
    }, 'image/png');
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest('#scsave')) { toast('Saving…'); T('card_save'); }
    if (e.target.closest('#scshare') && cardBlob) {
      var f = new File([cardBlob], 'reelwish-card.png', { type: 'image/png' }), d = { files: [f], title: 'Reelwish', text: (cardOpts.title || '') + ' ' + (cardOpts.link || '') };
      if (navigator.canShare && navigator.canShare(d) && navigator.share) navigator.share(d).then(function () { T('card_share'); }, function (er) { if (er && er.name !== 'AbortError') toast('Sharing did not work. Use Save image.'); });
      else if (navigator.share) navigator.share({ title: 'Reelwish', text: cardOpts.title, url: cardOpts.link || location.href }).catch(function () {});
      else toast('Use Save image, then post it.');
    }
  });

  /* ---------- bottom sheet ---------- */
  function sheet(html, onClose) {
    var old = $('socs'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'socs'; d.innerHTML = "<div class='sbk'></div><div class='sbd' role='dialog' aria-modal='true'><button class='sx' aria-label='Close'>✕</button>" + html + '</div>';
    document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('open'); });
    function close() { d.classList.remove('open'); setTimeout(function () { d.remove(); onClose && onClose(); }, 220); document.removeEventListener('keydown', esc); }
    function esc(ev) { if (ev.key === 'Escape') close(); }
    d.querySelector('.sbk').onclick = close; d.querySelector('.sx').onclick = close; document.addEventListener('keydown', esc); d._close = close; return d;
  }

  /* ---------- streaks ---------- */
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function yesterdayKey() { var d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
  function strk() { return ls('rw_streak') || { cur: 0, best: 0, total: 0, last: '' }; }
  function shownCur() { var s = strk(); return (s.last === dayKey() || s.last === yesterdayKey()) ? s.cur : 0; }
  var BELL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/></svg>';
  var FLAME = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="fgr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff2f6d"/><stop offset="1" stop-color="#ffb020"/></linearGradient></defs><path class="fl" d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-4-2-7-4-9 0 4-4 6-4 12 0 4 3 8 7 8z" fill="currentColor"/></svg>';
  function drawStreak() {
    var hd = document.querySelector('#home .hd'); if (!hd) return;
    var b = $('strk'); if (!b) { b = document.createElement('button'); b.id = 'strk'; b.className = 'strk'; hd.appendChild(b); }
    var n = shownCur(), done = strk().last === dayKey();
    b.className = 'strk' + (n ? ' on' : '') + (done ? ' done' : ''); b.innerHTML = FLAME + '<span>' + n + '</span>'; b.setAttribute('aria-label', n ? n + ' day streak' : 'Start a streak');
  }
  function milestone(n) { return { 1: 'Streak started!', 3: '3 days in a row!', 7: 'One full week! 🎉', 14: 'Two weeks strong!', 30: 'A whole month! Legend.', 100: '100 days. Unreal.' }[n] || n + '-day streak!'; }
  function touchStreak(why) {
    var s = strk(), today = dayKey();
    if (s.last === today) return;
    s.cur = s.last === yesterdayKey() ? s.cur + 1 : 1; s.best = Math.max(s.best, s.cur); s.total += 1; s.last = today; ls('rw_streak', s);
    drawStreak(); T('streak', { n: s.cur, why: why });
    if (me() && cloudOn()) sb().rpc('touch_streak', { p_day: today }).then(function (r) { var x = r.data && r.data[0]; if (x) { var l = strk(); l.cur = Math.max(l.cur, x.cur); l.best = Math.max(l.best, x.best); l.total = Math.max(l.total, x.total); ls('rw_streak', l); drawStreak(); } });
    setTimeout(function () {   // never cover the Save screen: show a tappable toast instead of a sheet
      toast('🔥 ' + s.cur + '-day streak! Tap to see it.', 6000);
      var tt = $('toast'); if (tt) { tt.style.pointerEvents = 'auto'; tt.onclick = function () { tt.onclick = null; streakSheet(true); }; }
    }, 900);
  }
  function streakSheet(celebrate) {
    var s = strk(), n = shownCur();
    var ms = [3, 7, 14, 30, 100].filter(function (m) { return m > n; })[0] || n + 10;
    var dots = ''; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var on = n > 0 && i < n; dots += "<span class='sd" + (on ? ' on' : '') + "'>" + 'SMTWTFS'[d.getDay()] + '</span>'; }
    sheet("<div class='sbig'>🔥</div><h2 class='c' style='margin:0'>" + n + "-day streak</h2><p class='mu c'>" + (celebrate ? milestone(n) + ' ' : '') + 'Make one video a day to keep it alive. Next goal: ' + ms + ' days.</p><div class="sdots">' + dots + "</div><p class='mu c'>Best: " + s.best + ' · Videos made: ' + s.total + "</p><div class='scrow'><button class='btn main' id='stshare'>Share my streak</button><button class='btn alt' id='stmake'>Make today's video</button></div>");
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#strk')) { streakSheet(false); }
    if (e.target.closest('#stshare')) { var n = shownCur(); window.rwShareCard({ key: 'streak' + n, title: n + '-day streak on Reelwish', sub: 'I have made a video ' + n + ' days in a row. Can you beat it?', big: '🔥 ' + n, bigLabel: 'DAY STREAK', link: base() }); }
    if (e.target.closest('#stmake')) { var s = $('socs'); s && s._close(); var cb = $('crb'); cb && cb.click(); }
  });
  function base() { return (R.base && R.base()) || location.origin + location.pathname; }
  var _t = window.rwTrack;
  window.rwTrack = function (ev, p) { _t && _t(ev, p); if (ev === 'export_done' || ev === 'publish') touchStreak(ev); };
  var _rh = window.rHome; if (_rh) window.rHome = function () { _rh(); drawStreak(); };
  function pullStreak() { if (!me() || !cloudOn()) return; sb().rpc('my_streak').then(function (r) { var x = r.data && r.data[0]; if (!x) return; var l = strk(), sl = x.last_day || ''; if (sl >= (l.last || '')) { l.cur = x.cur; l.last = sl; } l.best = Math.max(l.best, x.best); l.total = Math.max(l.total, x.total); ls('rw_streak', l); drawStreak(); }); }
  document.addEventListener('rw:signedin', pullStreak);

  /* ---------- challenge actions: like, comment, repost, save, share ---------- */
  var stats = null, cid = null;
  function fmt(n) { n = n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n); }
  function drawBar() {
    var box = $('soc'); if (!box) return; var s = stats || { likes: 0, comments: 0, reposts: 0, plays: 0 };
    box.innerHTML = "<button class='ab" + (s.liked ? ' on' : '') + "' data-a='like' aria-pressed='" + !!s.liked + "'><i>" + (s.liked ? '♥' : '♡') + '</i><b>' + fmt(s.likes) + "</b><small>Like</small></button><button class='ab' data-a='cm'><i>💬</i><b>" + fmt(s.comments) + "</b><small>Comment</small></button><button class='ab" + (s.reposted ? ' on' : '') + "' data-a='rp'><i>🔁</i><b>" + fmt(s.reposts) + "</b><small>" + (s.reposted ? 'Reposted' : 'Repost') + "</small></button><button class='ab" + (s.saved ? ' on' : '') + "' data-a='sv'><i>" + (s.saved ? '🔖' : '🏷') + "</i><b>&nbsp;</b><small>" + (s.saved ? 'Saved' : 'Save') + "</small></button><button class='ab' data-a='card'><i>🖼</i><b>&nbsp;</b><small>Card</small></button>";
  }
  function needIn(w) { if (window.rwAskSignIn && window.rwAskSignIn(w || 'like', true)) return; toast('Sign in to do that'); show('auth'); }
  var _rDet = window.rDet;
  window.rDet = function () {
    _rDet(); stats = null; cid = null;
    var c = window.st && st.ch; var d = $('det'); var box = $('soc'); if (box) box.remove();
    if (!c || !d) return;
    box = document.createElement('div'); box.id = 'soc'; box.className = 'socbar';
    var anchor = $('cact'); if (anchor) d.insertBefore(box, anchor); else d.appendChild(box);
    if (c.cloudId && cloudOn()) {
      cid = c.cloudId; drawBar();
      sb().rpc('challenge_stats', { cid: cid }).then(function (r) { if (cid !== c.cloudId) return; var x = r.data && r.data[0]; if (x) { stats = x; drawBar(); } });
    } else box.innerHTML = "<button class='ab' data-a='card'><i>🖼</i><b>&nbsp;</b><small>Share card</small></button>";
  };
  function card() {
    var c = st.ch; if (!c) return;
    window.rwShareCard({ key: c.cloudId || c.n, title: c.n, sub: 'Answer 5 questions and make your own video.', link: typeof chLink === 'function' ? chLink(c) : base() });
  }
  function toggle(table, on, rollback, countKey, flag) {
    var u = me(); if (!u) return needIn();
    if (!stats) stats = { likes: 0, comments: 0, reposts: 0 };
    var was = !!stats[flag]; stats[flag] = !was; if (countKey) stats[countKey] = Math.max(0, (stats[countKey] || 0) + (was ? -1 : 1)); drawBar();
    var q = was ? sb().from(table).delete().eq('challenge_id', cid).eq('user_id', u.id) : sb().from(table).insert({ challenge_id: cid, user_id: u.id });
    q.then(function (r) { if (r.error && !/duplicate/i.test(r.error.message)) { stats[flag] = was; if (countKey) stats[countKey] = Math.max(0, stats[countKey] + (was ? 1 : -1)); drawBar(); toast('Could not do that. Try again.'); } else T(on, { on: !was }); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#soc .ab'); if (!b) return; var a = b.dataset.a;
    if (a === 'card') return card();
    if (!cid || !cloudOn()) return;
    if (a === 'like') toggle('likes', 'like', 0, 'likes', 'liked');
    if (a === 'rp') toggle('reposts', 'repost', 0, 'reposts', 'reposted');
    if (a === 'sv') toggle('bookmarks', 'bookmark', 0, null, 'saved');
    if (a === 'cm') openComments();
  });

  /* ---------- comments ---------- */
  function ago(t) { var s = (Date.now() - new Date(t)) / 1000; return s < 60 ? 'now' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : Math.floor(s / 86400) + 'd'; }
  function openComments() {
    var id = cid, u = me(), owner = st.ch && st.ch.owner;
    var s = sheet("<h3>Comments</h3><div id='cml' class='cml'><p class='mu'>Loading…</p></div><div class='cmin'><input id='cmt' type='text' maxlength='280' placeholder='" + (u ? 'Add a comment…' : 'Sign in to comment') + "' " + (u ? '' : 'readonly') + "><button class='btn main' id='cmp'>Post</button></div><p class='note'>Be kind. Report anything that breaks the rules from the challenge page.</p>");
    function load() { sb().rpc('get_comments', { cid: id, p_limit: 40, p_offset: 0 }).then(function (r) { var l = $('cml'); if (!l) return; var rows = r.data || []; stats && (stats.comments = Math.max(stats.comments, rows.length)); l.innerHTML = rows.length ? rows.map(function (m) { var mine = u && (m.user_id === u.id || owner === u.id); return "<div class='cm'>" + (window.rwAvatar ? "<img class='cav' alt='' src='" + window.rwAvatar(m.user_id || m.handle, 68) + "'>" : "<span class='cav'>" + esc((m.handle || '?').charAt(0).toUpperCase()) + "</span>") + "<div><b>" + esc(m.handle || 'someone') + "</b> <small>" + ago(m.created_at) + "</small><p>" + esc(m.body) + "</p></div>" + (mine ? "<button class='cdel' data-d='" + esc(m.id) + "' aria-label='Delete'>🗑</button>" : '') + "</div>"; }).join('') : "<p class='mu c'>No comments yet. Say something nice 💬</p>"; drawBar(); }); }
    load();
    s.addEventListener('click', function (e) {
      if (e.target.closest('#cmp')) {
        if (!u) { s._close(); return needIn(); }
        var v = ($('cmt').value || '').replace(/[<>]/g, '').trim(); if (!v) return; var btn = $('cmp'); btn.disabled = true;
        sb().from('comments').insert({ challenge_id: id, user_id: u.id, body: v }).then(function (r) { btn.disabled = false; if (r.error) return toast(/limit/i.test(r.error.message) ? 'Slow down a little 🙂' : /row-level|policy/i.test(r.error.message) ? 'A parent or guardian must agree to your account first.' : 'Could not post. Try again.'); $('cmt').value = ''; if (stats) stats.comments++; T('comment'); load(); });
      }
      var d = e.target.closest('[data-d]'); if (d) sb().from('comments').delete().eq('id', d.dataset.d).then(function (r) { if (r.error) toast('Could not delete.'); else { if (stats) stats.comments = Math.max(0, stats.comments - 1); load(); } });
    });
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'cmt') $('cmp').click(); });
  }


  /* ---------- like from the feed ---------- */
  window.rwFeedLike = function (row, el) {
    var u = me(); if (!u) return needIn(); if (!row || !cloudOn()) return;
    var was = !!row.liked; row.liked = !was; row.likes = Math.max(0, (row.likes || 0) + (was ? -1 : 1));
    el.textContent = row.liked ? '♥' : '♡'; el.classList.toggle('on', row.liked);
    var small = el.parentNode && el.parentNode.querySelector('small'); if (small) small.innerHTML = small.innerHTML.replace(/♥ \d+/, '♥ ' + row.likes);
    var q = was ? sb().from('likes').delete().eq('challenge_id', row.id).eq('user_id', u.id) : sb().from('likes').insert({ challenge_id: row.id, user_id: u.id });
    q.then(function (r) { if (r.error && !/duplicate/i.test(r.error.message)) { row.liked = was; row.likes += was ? 1 : -1; el.textContent = was ? '♥' : '♡'; el.classList.toggle('on', was); toast('Could not like. Try again.'); } else T('like', { on: !was, from: 'feed' }); });
  };
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-fl]')) { e.preventDefault(); e.target.click(); } });

  /* ---------- notifications ---------- */
  function drawBell(n) {
    var hd = document.querySelector('#home .hd'); if (!hd || !cloudOn()) return;
    var b = $('bell'); if (!b) { b = document.createElement('button'); b.id = 'bell'; b.className = 'bell'; b.setAttribute('aria-label', 'Notifications'); hd.insertBefore(b, $('strk')); }
    b.innerHTML = BELL + (n > 0 ? '<span>' + (n > 9 ? '9+' : n) + '</span>' : ''); b.classList.toggle('has', n > 0);
  }
  window.rwDrawBell = function () { drawBell(0); };
  function pollBell() { if (!me() || !cloudOn()) return drawBell(0); sb().rpc('unread_count').then(function (r) { if (!r.error) drawBell(r.data || 0); }); }
  function nText(n) {
    var a = '<b>' + esc(n.actor_handle || 'Someone') + '</b>', t = n.title ? ' “' + esc(n.title) + '”' : '';
    return n.kind === 'like' ? a + ' liked' + t : n.kind === 'comment' ? a + ' commented on' + t + (n.body ? '<br><i>' + esc(n.body) + '</i>' : '') : n.kind === 'repost' ? a + ' reposted' + t : a + ' started following you';
  }
  var NI = { like: '♥', comment: '💬', repost: '🔁', follow: '👥' };
  function openBell() {
    if (!me()) return needIn('notif');
    var s = sheet("<h3>Notifications</h3><div id='nl' class='cml'><p class='mu'>Loading…</p></div>");
    sb().rpc('my_notifications').then(function (r) {
      var l = $('nl'); if (!l) return; var rows = r.data || [];
      l.innerHTML = rows.length ? rows.map(function (n, i) { return "<button class='nt" + (n.read ? '' : ' un') + "' data-n='" + i + "'><span class='ni'>" + (NI[n.kind] || '✦') + "</span><span>" + nText(n) + "<small>" + ago(n.created_at) + "</small></span></button>"; }).join('') : "<p class='mu c'>Nothing yet. Publish a challenge and share it to get the likes rolling 🔥</p>";
      s._rows = rows;
      if (rows.some(function (n) { return !n.read; })) sb().from('notifications').update({ read: true }).eq('user_id', me().id).eq('read', false).then(function () { drawBell(0); });
    });
    s.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (!b) return; var n = s._rows[+b.dataset.n]; s._close(); if (n && n.challenge_id && window.rwOpenCloud) window.rwOpenCloud(n.challenge_id); });
    T('bell_open');
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#bell')) openBell(); });
  document.addEventListener('rw:signedin', function () { setTimeout(pollBell, 800); });
  setInterval(function () { if (!document.hidden) pollBell(); }, 60000);
  setTimeout(pollBell, 2000);
  var _rh2 = window.rHome; if (_rh2) window.rHome = function () { _rh2(); drawBell(0); pollBell(); };

  /* ---------- cover photos ---------- */
  function shrink(file) {
    return new Promise(function (ok, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var W = 1000, H = 563, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
        var sc = Math.max(W / img.width, H / img.height), w = img.width * sc, h = img.height * sc; g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); URL.revokeObjectURL(url);
        c.toBlob(function (b) { b && b.size < 1000000 ? ok(b) : bad(new Error('too big')); }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); bad(new Error('bad image')); }; img.src = url;
    });
  }
  function upload(blob) {
    var u = me(), path = u.id + '/' + Date.now() + '.jpg';
    return sb().storage.from('covers').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }).then(function (r) {
      if (r.error) throw r.error; return sb().storage.from('covers').getPublicUrl(path).data.publicUrl;
    });
  }
  function coverSheet(title, prev, goLabel, onGo) {
    var blob = null;
    var s = sheet('<h3>' + title + "</h3><img id='cvp' class='cvimg' alt='Cover preview' src='" + prev + "'><input id='cvf' type='file' accept='image/*' hidden><div class='scrow'><button class='btn alt' id='cvpick'>📷 Choose photo</button><button class='btn main' id='cvgo'>" + goLabel + "</button></div><p class='mu c'>No photo? We make artwork for you.</p>");
    s.addEventListener('click', function (e) {
      if (e.target.closest('#cvpick')) $('cvf').click();
      if (e.target.closest('#cvgo')) onGo(blob, s, $('cvgo'));
    });
    s.addEventListener('change', function (e) { if (e.target.id !== 'cvf' || !e.target.files[0]) return; shrink(e.target.files[0]).then(function (b) { blob = b; $('cvp').src = URL.createObjectURL(b); }, function () { toast('That image would not load. Try a JPG or PNG.'); }); });
  }
  window.rwPickCover = function (c, go) {
    coverSheet('Add a cover (optional)', window.rwArt(c.cloudId || c.n, 400, 225), 'Publish', function (blob, s, btn) {
      btn.disabled = true; btn.textContent = 'Publishing…';
      (blob ? upload(blob) : Promise.resolve(null)).then(function (url) { s._close(); go(url); }, function () { btn.disabled = false; btn.textContent = 'Publish'; toast('Photo upload failed. Try another one or publish without it.'); });
    });
  };
  function changeCover(c) {
    coverSheet('Change cover', c.cover || window.rwArt(c.cloudId, 400, 225), 'Save', function (blob, s, btn) {
      if (!blob) return toast('Choose a photo first.');
      btn.disabled = true; btn.textContent = 'Saving…';
      upload(blob).then(function (url) { return sb().from('challenges').update({ cover_url: url }).eq('id', c.cloudId).then(function (r) { if (r.error) throw r.error; c.cover = url; s._close(); rDet(); toast('Cover updated'); T('cover_change'); }); }).catch(function () { btn.disabled = false; btn.textContent = 'Save'; toast('Could not save the cover.'); });
    });
  }
  var _rDet2 = window.rDet;
  window.rDet = function () {
    _rDet2(); var c = window.st && st.ch, cv = $('dcov'); if (!c || !cv) return;
    if (c.cover) cv.style.background = 'linear-gradient(180deg,rgba(10,4,24,.2),rgba(10,4,24,.78)),url("' + encodeURI(c.cover) + '") center/cover';
    var u = me(); if (c.cloudId && u && c.owner === u.id && $('soc')) { var b = document.createElement('button'); b.className = 'btn alt'; b.id = 'cchg'; b.style.marginTop = '8px'; b.textContent = '🖼 Change cover photo'; $('soc').insertAdjacentElement('afterend', b); }
  };
  document.addEventListener('click', function (e) { if (e.target.closest('#cchg') && st.ch) changeCover(st.ch); });

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = ".strk{display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 12px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--mut);font:700 15px Inter,system-ui,sans-serif;margin-left:auto;margin-right:10px;cursor:pointer}.strk i{font-style:normal;filter:grayscale(1);opacity:.6}.strk.on{color:#fff;border-color:#ff7a45}.strk.on i{filter:none;opacity:1}.strk.on:not(.done){animation:sPulse 1.8s ease-in-out infinite}@keyframes sPulse{50%{box-shadow:0 0 0 6px rgba(255,122,69,.2)}}#home .hd{display:flex;align-items:center}" +
    ".socbar{display:flex;gap:6px;margin:14px 0 4px}.ab{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:9px 2px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;min-width:0;transition:transform .12s}.ab:active{transform:scale(.92)}.ab i{font-style:normal;font-size:21px;line-height:1.1}.ab b{font-size:13px}.ab small{font-size:11px;color:var(--mut)}.ab.on{border-color:var(--pink);background:linear-gradient(160deg,rgba(255,47,146,.2),rgba(185,77,255,.2))}.ab.on i{animation:pop .3s}@keyframes pop{50%{transform:scale(1.35)}}" +
    "#socs{position:fixed;inset:0;z-index:900}#socs .sbk{position:absolute;inset:0;background:rgba(0,0,0,.55);opacity:0;transition:opacity .2s}#socs.open .sbk{opacity:1}#socs .sbd{position:absolute;left:0;right:0;bottom:0;max-width:440px;margin:0 auto;max-height:86vh;overflow:auto;background:var(--bg);border:1px solid var(--line);border-radius:24px 24px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));transform:translateY(100%);transition:transform .22s ease}#socs.open .sbd{transform:none}.sx{position:absolute;right:12px;top:10px;width:36px;height:36px;border-radius:18px;border:0;background:var(--card);color:var(--ink);font-size:16px;cursor:pointer}" +
    ".scimg{display:block;width:70%;max-width:280px;margin:8px auto 14px;border-radius:16px;box-shadow:0 12px 36px rgba(0,0,0,.45)}.scrow{display:flex;gap:10px;margin:14px 0 8px}.scrow .btn{flex:1;text-align:center;text-decoration:none}.sbig{font-size:72px;text-align:center;animation:pop .6s}.sdots{display:flex;justify-content:center;gap:8px;margin:14px 0}.sd{width:36px;height:36px;border-radius:18px;display:grid;place-items:center;background:var(--card);border:1px solid var(--line);color:var(--mut);font-size:13px;font-weight:700}.sd.on{background:linear-gradient(135deg,#ff7a45,#ff2f92);color:#fff;border:0}" +
    ".cml{max-height:46vh;overflow:auto;margin:10px 0}.cm{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.cm p{margin:2px 0 0;word-break:break-word}.cm small{color:var(--mut)}.cav{flex:none;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;background:linear-gradient(135deg,#ff2f92,#b94dff);color:#fff;font-weight:800}.cdel{margin-left:auto;background:none;border:0;cursor:pointer;opacity:.6}.cmin{display:flex;gap:8px}.cmin input{flex:1;margin:0}.cmin .btn{flex:none;width:auto;padding:0 20px}" +
    ".row2 .th img{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}.row2 .th{overflow:hidden}.bell{position:relative;width:38px;height:36px;border-radius:18px;border:1px solid var(--line);background:var(--card);cursor:pointer;margin-left:auto;margin-right:8px;font-size:17px}.bell+.strk{margin-left:0}.bell span{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#ff2f92;color:#fff;font:700 11px/18px Inter,system-ui,sans-serif;text-align:center;padding:0 4px}.bell.has{animation:sPulse 2s ease-in-out infinite}.nt{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;padding:11px 8px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font:inherit;cursor:pointer}.nt.un{background:rgba(255,47,146,.1)}.nt small{display:block;color:var(--mut)}.nt i{color:var(--mut)}.ni{flex:none;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;background:var(--card)}.cvimg{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin:10px 0}.fl{margin-left:auto;font-size:22px;padding:6px 4px;color:var(--mut);cursor:pointer}.fl.on{color:#ff2f92}@media (prefers-reduced-motion:reduce){.bell.has,.strk.on,.sbig,.ab.on i{animation:none}}";
  document.head.appendChild(css);


  /* ---------- "new version" banner ---------- */
  window.rwUpdateBanner = function () {
    if ($('upb')) return; var b = document.createElement('div'); b.id = 'upb'; b.setAttribute('role', 'status');
    b.innerHTML = "<span>✨ <b>New version ready</b><small>Reload to get the latest features.</small></span><button id='upgo'>Update</button><button id='upx' aria-label='Dismiss'>✕</button>";
    document.body.appendChild(b); requestAnimationFrame(function () { b.classList.add('in'); }); T('update_shown');
    $('upgo').onclick = function () { T('update_tap'); location.reload(); }; $('upx').onclick = function () { b.remove(); };
  };
  var ucss = document.createElement('style');
  ucss.textContent = "#upb{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));max-width:416px;margin:0 auto;z-index:950;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,#ff2f92,#b94dff);color:#fff;box-shadow:0 12px 34px rgba(0,0,0,.45);transform:translateY(-140%);transition:transform .35s ease}#upb.in{transform:none}#upb span{flex:1;font-size:15px}#upb small{display:block;opacity:.9;font-size:12px}#upb button{border:0;border-radius:14px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}#upgo{background:#fff;color:#7a1fa8;padding:9px 16px}#upx{background:rgba(255,255,255,.2);color:#fff;width:32px;height:32px}";
  document.head.appendChild(ucss);

  window.rwSheet = sheet; window.rwMakeCard = makeCard; window.rwStreakNow = shownCur;
  window.rwSocial = { art: window.rwArt, fmt: fmt };
  document.addEventListener('DOMContentLoaded', drawStreak); if (document.readyState !== 'loading') drawStreak();
  setTimeout(function () { drawStreak(); pullStreak(); }, 1500);
})();
