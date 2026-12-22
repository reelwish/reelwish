/* Reelwish cloud layer: age gate, analytics, error tracking, accounts, sync, Plus, community.
   Loaded after the main app script. With an empty config.js it does nothing except the age gate,
   so the app keeps working fully offline/local exactly as before. All keys here are public by design. */
(function () {
  'use strict';
  var C = window.RW_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var cloudOn = !!(C.supabaseUrl && C.supabaseAnonKey);
  var sb = null, user = null, profile = null, plusUntil = 0;
  var readyRes; var ready = new Promise(function (r) { readyRes = r; });
  var base = function () { return (C.siteUrl && C.siteUrl.indexOf('__') < 0) ? C.siteUrl : location.origin + location.pathname; };

  /* ---------------- analytics (PostHog capture API, no SDK) ---------------- */
  var AN = LS.get('rw_an') || { id: (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()), on: true };
  LS.set('rw_an', AN);
  var errCount = 0;
  window.rwTrack = function (event, props) {
    if (!AN.on || !C.posthogKey) return;
    try {
      fetch((C.posthogHost || 'https://us.i.posthog.com').replace(/\/$/, '') + '/i/v0/e/', {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: C.posthogKey, event: event, distinct_id: AN.id, properties: Object.assign({ app: 'reelwish', $process_person_profile: false }, props || {}) })
      }).catch(function () {});
    } catch (e) {}
  };
  if (AN.on && C.sentryLoaderUrl) { var ss = document.createElement('script'); ss.src = C.sentryLoaderUrl; ss.crossOrigin = 'anonymous'; ss.async = true; document.head.appendChild(ss); }
  window.addEventListener('error', function (e) { if (errCount++ < 5) rwTrack('error', { msg: String(e.message).slice(0, 200), src: String(e.filename || '').split('/').pop(), line: e.lineno }); });
  window.addEventListener('unhandledrejection', function (e) { if (errCount++ < 5) rwTrack('error', { msg: String(e.reason && e.reason.message || e.reason).slice(0, 200) }); });
  rwTrack('app_open', { standalone: matchMedia('(display-mode: standalone)').matches });

  /* Vercel Speed Insights (static-site snippet; no npm needed). Only loads when the site is hosted on Vercel
     with Speed Insights enabled, and only when the visitor has not turned off usage stats. Cookieless. */
  if (AN.on && !/^(localhost|127\.|\[::1\])/.test(location.hostname)) {
    window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
    var vs = document.createElement('script'); vs.defer = true; vs.src = '/_vercel/speed-insights/script.js'; vs.onerror = function () {}; document.head.appendChild(vs);
  }

  /* ---------------- age gate (13+; minors need a parent for accounts) ---------------- */
  var AGE = LS.get('rw_age');
  function ageGate() {
    if (AGE && AGE.ok) return;
    var g = document.createElement('div'); g.className = 'gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true');
    g.innerHTML = "<div><div class='exr'><canvas id='exreel' width='224' height='400' aria-label='Example video'></canvas><small>EXAMPLE · what you will make</small></div><h2 style='margin:0 0 6px'>Welcome to Reelwish ✦</h2><p class='mu'>Reelwish is for people aged " + (C.minAge || 13) + " and over. How old are you?</p><div class='grid'><button class='btn main' data-age='adult'>18 or older</button><button class='btn alt' data-age='minor'>" + (C.minAge || 13) + " to 17</button><button class='btn alt' data-age='kid'>Under " + (C.minAge || 13) + "</button></div><p class='note' id='agn'></p><p class='note'>We only store your answer on this device. <a class='lnk2' href='./privacy.html'>Privacy</a> · <a class='lnk2' href='./terms.html'>Terms</a></p></div>";
    document.body.appendChild(g);
    g.addEventListener('click', function (e) {
      var b = e.target.closest('[data-age]'); if (!b) return;
      if (b.dataset.age === 'kid') { g.querySelector('#agn').textContent = 'Sorry, Reelwish is not available for your age yet. Ask a parent to help you find something else to enjoy!'; return; }
      AGE = { ok: true, minor: b.dataset.age === 'minor' }; LS.set('rw_age', AGE); g.remove(); document.dispatchEvent(new Event('rw:age'));
    });
  }
  ageGate();

  /* ---------------- local data export / delete ---------------- */
  window.rwExportData = function () {
    return {
      exportedAt: new Date().toISOString(), app: 'Reelwish', handle: st.name,
      savedChallenges: saved.map(function (i) { return CHS[i] && CHS[i].n; }).filter(Boolean),
      creations: mine, customChallenges: CU,
      account: user ? { id: user.id, email: user.email || null, phone: user.phone || null, plusUntil: plusUntil ? new Date(plusUntil).toISOString() : null } : null,
      note: 'Videos, photos and music are never uploaded, so they are not part of this export.'
    };
  };
  window.rwDeleteAll = function () {
    if (!(sb && user)) return Promise.resolve();
    return sb.functions.invoke('delete-account').then(function (r) {
      if (r.error) { toast('Could not delete your account right now. Check your connection and try again.'); return Promise.reject(r.error); }
      return sb.auth.signOut();
    });
  };

  /* ---------------- Supabase bootstrap ---------------- */
  function loadSupabase() {
    return new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
      s.onload = res; s.onerror = function () { rej(new Error('offline')); };
      document.head.appendChild(s);
    });
  }
  function initCloud() {
    if (!cloudOn) { readyRes(); return; }
    loadSupabase().then(function () {
      sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      sb.auth.onAuthStateChange(function (ev, session) {
        var was = user; user = session ? session.user : null;
        if (user && (!was || was.id !== user.id)) { onSignedIn(ev); } else if (!user && was) { onSignedOut(); }
        renderAcct();
      });
      return sb.auth.getSession();
    }).then(function (r) {
      if (r && r.data && r.data.session) { user = r.data.session.user; onSignedIn('INIT'); renderAcct(); }
      var q = new URLSearchParams(location.search);
      if (q.get('paid')) { history.replaceState(null, '', location.pathname); toast('Confirming your payment…'); pollPlus(10); }
      if (window.rwPending) { openCloud(window.rwPending); window.rwPending = null; }
      readyRes();
    }).catch(function () { readyRes(); /* offline: app keeps working locally */ });
  }

  function onSignedIn(ev) {
    if (ev === 'SIGNED_IN') { rwTrack('signin'); document.dispatchEvent(new Event('rw:signedin')); }
    loadProfile().then(function () { loadPlus(); pullSync(); });
  }
  function onSignedOut() { profile = null; setPlus(false); LS.set('rw_plus', null); if (cur === 'prof') rProf(); }

  function loadProfile() {
    if (!user) return Promise.resolve(null);
    return sb.from('profiles').select('handle,plus_until,is_minor,parent_consent').eq('id', user.id).maybeSingle().then(function (r) {
      profile = r.data || null;
      if (profile && profile.plus_until) plusUntil = new Date(profile.plus_until).getTime();
      return profile;
    });
  }

  /* ---------------- sync: saved / creations / custom challenges ---------------- */
  var syncT = null;
  function localBlob() {
    return { v: 1, name: st.name, saved: saved.map(function (i) { return CHS[i] && CHS[i].n; }).filter(Boolean), mine: mine, custom: CU };
  }
  window.rwSync = function () {
    if (!(sb && user)) return;
    clearTimeout(syncT);
    syncT = setTimeout(function () {
      var u = user; if (!u) return;
      sb.from('user_data').upsert({ user_id: u.id, data: localBlob(), updated_at: new Date().toISOString() }).then(function (r) {
        if (!r.error) LS.set('rw_cache', { uid: u.id, lastSync: Date.now() });
      });
    }, 1500);
  };
  function pullSync() {
    if (!user) return;
    sb.from('user_data').select('data,updated_at').eq('user_id', user.id).maybeSingle().then(function (r) {
      if (!user) return;
      var cache = LS.get('rw_cache') || {}, remote = r.data && r.data.data, rt = r.data ? new Date(r.data.updated_at).getTime() : 0;
      if (!remote) { window.rwSync(); return; }
      // custom challenges: always union (they can't be deleted in the app)
      (remote.custom || []).forEach(function (o) {
        if (!o || !o.n || !Array.isArray(o.q) || o.q.length !== 5) return;
        if (!CHS.some(function (c) { return c.mine && c.n === clean(o.n, 40); })) { CU.push(o); addC(o); }
      });
      var first = cache.uid !== user.id;
      if (first) {                       // first time on this device: union everything
        (remote.saved || []).forEach(function (t) { var c = byT(t); if (c && saved.indexOf(c.id) < 0) saved.push(c.id); });
        var seen = {}; mine.forEach(function (m) { seen[m.t + m.tp + m.d] = 1; });
        (remote.mine || []).forEach(function (m) { if (m && !seen[m.t + m.tp + m.d]) mine.push(m); });
        mine = mine.slice(0, 50);
        if (remote.name && st.name === 'you') st.name = clean(remote.name, 20) || 'you';
      } else if (rt > (cache.lastSync || 0) + 2000) {   // another device wrote later: take its lists
        saved = (remote.saved || []).map(function (t) { var c = byT(t); return c && c.id; }).filter(function (x) { return x != null; });
        mine = (remote.mine || []).slice(0, 50);
      }
      try { localStorage.setItem('rw_s', JSON.stringify(saved)); localStorage.setItem('rw_m', JSON.stringify(mine)); localStorage.setItem('rw_c', JSON.stringify(CU)); localStorage.setItem('rw', JSON.stringify({ name: st.name })); } catch (e) {}
      LS.set('rw_cache', { uid: user.id, lastSync: Date.now() });
      window.rwSync();
      if (cur === 'home') rHome();
    });
  }

  /* ---------------- Plus entitlement + payments ---------------- */
  var prem = $('prem');
  if (cloudOn && !C.demoUnlock && prem) prem.parentNode.style.display = 'none';
  function setPlus(on) {
    if (!prem || prem.checked === !!on) return;
    prem.checked = !!on; prem.dispatchEvent(new Event('change'));
    var pl = $('pln'); if (pl && cloudOn && !C.demoUnlock) pl.textContent = on ? 'Reelwish Plus is active. Enjoy!' : '';
  }
  function loadPlus() {
    if (!user) return Promise.resolve(false);
    return sb.from('profiles').select('plus_until').eq('id', user.id).maybeSingle().then(function (r) {
      plusUntil = r.data && r.data.plus_until ? new Date(r.data.plus_until).getTime() : 0;
      var on = plusUntil > Date.now();
      LS.set('rw_plus', on ? { uid: user.id, until: plusUntil } : null);
      setPlus(on || (C.demoUnlock && prem.checked));
      if (cur === 'prof') rProf();
      return on;
    });
  }
  function pollPlus(n) {
    if (!(sb && user) || n <= 0) return;
    loadPlus().then(function (on) { if (on) { toast('Reelwish Plus is active ♛'); rwTrack('plus_active'); } else setTimeout(function () { pollPlus(n - 1); }, 5000); });
  }
  // offline start: trust the last verified entitlement until it expires (this is a convenience, not security)
  (function () { var c = LS.get('rw_plus'); if (cloudOn && c && c.until > Date.now()) { plusUntil = c.until; setPlus(true); } })();

  var _rProf = window.rProf;
  window.rProf = function () {
    _rProf();
    if (cloudOn) {
      var on = plusUntil > Date.now();
      if (on) $('pmem').textContent = 'Active until ' + new Date(plusUntil).toLocaleDateString();
      else if (!C.demoUnlock) $('pmem').textContent = 'Not active';
      if (user && profile && profile.handle && st.name === 'you') $('pnm').textContent = profile.handle;
      var sbs = document.querySelectorAll('#prof .st b');
      if (sb && user && sbs.length > 2) sb.rpc('follow_counts', { uid: user.id }).then(function (r) { var d = r.data && r.data[0]; if (d) { sbs[1].textContent = d.followers; sbs[2].textContent = d.following; } });
      var note = $('pnote'); if (note) note.textContent = user ? 'Signed in as ' + (user.email || user.phone || 'you') + '.' : '';
      var pb = $('pauth'); if (!user && !pb) { $('pmn').insertAdjacentHTML('beforebegin', "<button class='btn main' id='pauth' style='margin:0 0 14px'>Sign in or create account</button>"); $('pauth').onclick = function () { show('auth'); }; } else if (user && pb) pb.remove();
    }
  };

  if (cloudOn) {
    $('sub').onclick = function () {
      rwTrack('subscribe_click', { plan: (document.querySelector('.pcd.sel') || {}).dataset ? document.querySelector('.pcd.sel').dataset.pl : '' });
      if (C.paymentsLive === false) { $('pln').textContent = 'Payments open very soon. Sign in so we can unlock Plus on your account when they do.'; if (!user) show('auth'); return; }
      if (!sb) { $('pln').textContent = 'Connecting… try again in a moment.'; return; }
      if (!user) { $('pln').textContent = 'Please sign in first.'; toast('Sign in to continue'); show('auth'); return; }
      var plan = document.querySelector('.pcd.sel').dataset.pl;
      $('pln').textContent = 'Starting checkout…';
      if (C.paymentProvider === 'mpesa') {
        var ph = ($('mph') && $('mph').value) || '';
        if (!$('mph')) { $('sub').insertAdjacentHTML('beforebegin', "<input type='text' id='mph' inputmode='tel' placeholder='M-Pesa number, e.g. 0712345678' style='margin-bottom:10px'>"); $('pln').textContent = 'Enter your M-Pesa number, then tap Subscribe again.'; return; }
        sb.functions.invoke('mpesa-stk', { body: { plan: plan, phone: ph } }).then(function (r) {
          var msg = r.error ? 'Could not start M-Pesa.' : (r.data && r.data.error);
          if (msg || r.error) { $('pln').textContent = msg || 'Could not start M-Pesa.'; return; }
          $('pln').textContent = 'Check your phone and enter your M-Pesa PIN. This page will update when payment is received.'; pollPlus(24);
        });
      } else {
        sb.functions.invoke('create-checkout', { body: { plan: plan } }).then(function (r) {
          if (r.error || !r.data || !r.data.url) { $('pln').textContent = (r.data && r.data.error) || 'Could not start checkout. Make sure you signed in with an email address.'; return; }
          location.href = r.data.url;
        });
      }
    };
    $('rst').onclick = function () {
      if (!user) { toast('Sign in to restore your purchase'); show('auth'); return; }
      loadPlus().then(function (on) { $('pln').textContent = on ? 'Welcome back! Plus restored.' : 'No active Plus subscription found for this account.'; });
    };
    if (!C.demoUnlock) { var _showP = window.show; window.show = function (n, bk) { _showP(n, bk); if (n === 'plus' && !(plusUntil > Date.now())) { rwTrack('plus_gate'); var p = $('pln'); if (p && !p.textContent) p.textContent = 'Plus templates and sounds need Reelwish Plus.'; } }; }
  }

  /* ---------------- account card (Settings) + profile button; the sign-in page itself lives in auth.js ---------------- */
  function renderAcct() {
    var a = $('acct'); if (!a) return;
    if (!cloudOn) { a.innerHTML = "<p class='note'>Accounts are not enabled in this build. Everything is saved on this device.</p>"; if (window.rwInstallRow) rwInstallRow(a); return; }
    if (!sb) { a.innerHTML = "<p class='note'>Connecting…</p>"; return; }
    if (user) {
      a.innerHTML = "<h3 style='margin:0 0 6px'>Account</h3><p class='mu' style='margin:0 0 8px'>Signed in as <b>" + esc(user.email || user.phone || 'you') + "</b>. Your saved items and challenges sync across devices.</p><button class='btn alt' id='aout'>Sign out</button><hr style='border:0;border-top:1px solid var(--line);margin:16px 0'>";
    } else {
      a.innerHTML = "<h3 style='margin:0 0 6px'>Account</h3><p class='mu' style='margin:0 0 8px'>Sign in to sync across devices, publish challenges and get Plus.</p><button class='btn main' id='aopen'>Sign in or create account</button><hr style='border:0;border-top:1px solid var(--line);margin:16px 0'>";
    }
    if (window.rwInstallRow) rwInstallRow(a);
  }
  window.rwRenderAcct = renderAcct;
  window.rwSettingsOpened = function () {
    renderAcct();
    var cb = $('san'); if (cb) { cb.checked = !!AN.on; cb.onchange = function () { AN.on = cb.checked; LS.set('rw_an', AN); }; }
  };
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#aopen')) { show('auth'); return; }
    if (t.closest('#aout')) { sb.auth.signOut().then(function () { toast('Signed out'); renderAcct(); }); }
    if (t.closest('#ssave') && sb && user) {
      var h = (typeof st !== 'undefined' ? st.name : '');
      sb.from('profiles').update({ handle: h }).eq('id', user.id).then(function (r) { if (r.error) toast(/duplicate|unique/i.test(r.error.message) ? 'That handle is taken on the community. Your device name was saved.' : 'Handles use letters, numbers, spaces, . _ -'); else { profile && (profile.handle = h); window.rwSync(); } });
    }
  });
  window.RW = {
    enabled: cloudOn, ready: ready, cfg: C, base: base, LS: LS,
    sb: function () { return sb; }, user: function () { return user; }, age: function () { return AGE; }
  };

  /* ---------------- community: feed, publish, report, block, follow ---------------- */
  var feed = [], feedAt = 0, feedSort = 'trending';
  function addCloud(row) {
    var ex = CHS.filter(function (c) { return c.cloudId === row.id; })[0] || CHS.filter(function (c) { return c.mine && c.n === clean(row.title, 40); })[0];
    if (ex) { ex.cloudId = ex.cloudId || row.id; ex.owner = ex.owner || row.owner; ex.handle = row.handle; if (row.cover_url) ex.cover = row.cover_url; return ex; }
    var o = { n: row.title, q: (row.questions || []).map(String), cloudId: row.id, owner: row.owner };
    if (!o.q || o.q.length !== 5) return null;
    CU.push(o); cu(); var c = addC(o); c.handle = row.handle; if (row.cover_url) c.cover = row.cover_url; return c;
  }
  function openCloud(id) {
    if (!sb) return;
    sb.from('challenges').select('id,title,questions,owner,plays,status,cover_url').eq('id', id).maybeSingle().then(function (r) {
      if (!r.data || r.data.status !== 'live') return toast('That challenge is no longer available.');
      var c = addCloud(r.data); if (c) openCh(c);
    });
  }
  window.rwOpenCloud = openCloud;

  function loadFeed(force) {
    if (!sb) return Promise.resolve([]);
    if (!force && Date.now() - feedAt < 60000 && feed._s === feedSort) return Promise.resolve(feed);
    if (feedSort === 'saved' || feedSort === 'reposts' || feedSort === 'liked') {
      if (!user) { feed = []; feed._s = feedSort; return Promise.resolve(feed); }
      return sb.rpc('my_collection', { p_kind: feedSort }).then(function (r) { feed = r.data || []; feed._s = feedSort; feedAt = Date.now(); return feed; });
    }
    return sb.rpc('get_feed', { p_sort: feedSort, p_limit: 20, p_offset: 0 }).then(function (r) { feed = r.data || []; feed._s = feedSort; feedAt = Date.now(); return feed; });
  }
  function drawFeed() {
    var box = $('cfeed'); if (!box) return;
    box.innerHTML = "<div class='sh' style='margin-top:18px'><h3>Community</h3></div><div class='cvp' style='margin:0 0 8px'><button class='opt" + (feedSort === 'trending' ? ' sel' : '') + "' data-fs='trending'>🔥 Trending</button><button class='opt" + (feedSort === 'new' ? ' sel' : '') + "' data-fs='new'>New</button><button class='opt" + (feedSort === 'following' ? ' sel' : '') + "' data-fs='following'>👥 Friends</button><button class='opt" + (feedSort === 'saved' ? ' sel' : '') + "' data-fs='saved'>🔖 Saved</button><button class='opt" + (feedSort === 'reposts' ? ' sel' : '') + "' data-fs='reposts'>🔁 Reposts</button></div><div id='cfl'><p class='mu'>Loading…</p></div>";
    loadFeed().then(function (rows) {
      var l = $('cfl'); if (!l) return;
      l.innerHTML = rows.length ? rows.map(function (r, i) { return "<button class='row2' data-cf='" + i + "'><span class='th'" + (window.rwArt || r.cover_url ? "><img alt='' loading='lazy' src='" + (r.cover_url ? esc(r.cover_url) : window.rwArt(r.id, 96, 96)) + "'>" : " style='background:linear-gradient(150deg,#7c5cff,#ff4f87)'>✦") + "</span><span><b>" + esc(r.title) + "</b><small>by " + esc(r.handle || 'someone') + " · ♥ " + (r.likes || 0) + " · 💬 " + (r.comments || 0) + " · ▷ " + r.plays + (r.reposted_by ? "<br>🔁 " + esc(r.reposted_by) + " reposted" : '') + (r.rel && window.rwCircleLabel ? "<br><em class='crel'>👥 " + esc(r.rel === 'staff' ? 'From the Reelwish team' : window.rwCircleLabel(r.rel)) + "</em>" : '') + "</small></span><span class='fl" + (r.liked ? ' on' : '') + "' role='button' tabindex='0' data-fl='" + i + "' aria-label='Like'>" + (r.liked ? '♥' : '♡') + "</span></button>"; }).join('') : "<p class='mu'>" + (feedSort === 'following' ? (user ? 'Challenges from friends, people you invited and people you follow show up here. Invite a friend or follow a creator to fill it.' : 'Sign in to see your friends.') : feedSort === 'saved' ? (user ? 'Nothing saved yet. Tap 🏷 Save on a challenge.' : 'Sign in to see what you saved.') : feedSort === 'reposts' ? (user ? 'No reposts yet.' : 'Sign in to see your reposts.') : 'No community challenges yet. Be the first: make your own and publish it!') + "</p>";
    }).catch(function () { var l = $('cfl'); if (l) l.innerHTML = "<p class='mu'>Could not load the community feed. Check your connection.</p>"; });
  }
  var _rChal = window.rChal;
  window.rChal = function () {
    _rChal();
    if (!cloudOn) return;
    var q = $('srch') && $('srch').value; if (q) return;
    if (cat === 'All' || cat === 'Community') { var l = $('clist'); l.insertAdjacentHTML('beforeend', "<div id='cfeed'></div>"); drawFeed(); }
  };
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-fs]'))) { feedSort = b.dataset.fs; feedAt = 0; drawFeed(); return; }
    if ((b = e.target.closest('[data-fl]'))) { e.stopPropagation(); window.rwFeedLike && rwFeedLike(feed[+b.dataset.fl], b); return; }
    if ((b = e.target.closest('[data-cf]'))) { var row = feed[+b.dataset.cf]; if (row) { var c = addCloud(row); if (c) openCh(c); } return; }
  });

  // detail screen actions
  var _rDet = window.rDet;
  window.rDet = function () {
    _rDet();
    var d = $('det'), box = $('cact');
    if (!box) { box = document.createElement('div'); box.id = 'cact'; box.style.cssText = 'margin-top:14px'; d.appendChild(box); }
    box.innerHTML = '';
    if (!cloudOn || !st.ch) return;
    var c = st.ch, h = '';
    if (c.mine && !c.cloudId) h += "<button class='btn alt' id='cpub'>🌍 Publish to community</button>";
    if (c.cloudId && user && c.owner === user.id) h += "<button class='btn alt' id='cunp'>Remove from community</button>";
    if (c.cloudId && c.owner && (!user || c.owner !== user.id)) h += "<div class='cvp'><button class='btn alt' id='cfol'>＋ Follow " + esc(c.handle || 'creator') + "</button><button class='btn alt' id='crep'>⚑ Report</button><button class='btn alt' id='cblk'>Block creator</button></div>";
    box.innerHTML = h;
    if (c.cloudId && sb && user && c.owner !== user.id) sb.from('follows').select('followee').eq('follower', user.id).eq('followee', c.owner).maybeSingle().then(function (r) { var f = $('cfol'); if (f && r.data) f.textContent = '✓ Following'; });
  };
  function needSignIn() { if (window.rwAskSignIn && window.rwAskSignIn('publish', true)) return; toast('Sign in to do that'); show('auth'); }
  var _openCh = window.openCh;
  window.openCh = function (c) { _openCh(c); if (c && c.cloudId && sb && user) sb.rpc('bump_play', { cid: c.cloudId }); };

  function doPublish(c, coverUrl, quiet) {
    if (!c || c.cloudId || !user) return;
    sb.from('challenges').insert({ owner: user.id, title: c.n, questions: c.qs.map(function (q) { return q[0]; }), cover_url: coverUrl || null }).select('id').single().then(function (r) {
      if (r.error) return quiet ? toast('Saved on your phone. Publish it from the challenge page to get likes.') : toast(/row-level|policy/i.test(r.error.message) ? 'A parent or guardian must agree to your account before you can publish.' : /limit/i.test(r.error.message) ? 'Daily publish limit reached.' : 'Could not publish. Try again.');
      c.cloudId = r.data.id; c.owner = user.id; var o = CU.filter(function (x) { return clean(x.n, 40) === c.n; })[0]; if (o) { o.cloudId = c.cloudId; o.owner = user.id; cu(); }
      c.cover = coverUrl || undefined; feedAt = 0; rwTrack('publish', { auto: !!quiet }); toast(quiet ? 'Published to the community 🌍 People can now like, comment and follow you.' : 'Published! Share the link to get it trending 🔥'); if (window.st && st.ch === c) rDet();
    });
  }
  // a new challenge is published to the community by default (switch off on the create screen)
  (function () {
    var mk = $('mkc'); if (!mk || $('cpubchk')) return; var b = $('csv'); if (!b) return;
    var l = document.createElement('label'); l.className = 'chk'; l.style.margin = '12px 0'; l.innerHTML = "<input type='checkbox' id='cpubchk' checked><span>Share it with the community so people can like, comment and follow me</span>"; b.parentNode.insertBefore(l, b);
    var sv = null; try { sv = localStorage.getItem('rw_autopub'); } catch (x) { } if (sv === '0') $('cpubchk').checked = false;
    $('cpubchk').onchange = function () { try { localStorage.setItem('rw_autopub', this.checked ? '1' : '0'); } catch (x) { } };
  })();
  document.addEventListener('click', function (e) {
    var sv = e.target.closest && e.target.closest('#csv'); if (!sv || !cloudOn) return;
    var chk = $('cpubchk'); if (chk && !chk.checked) return;
    setTimeout(function () {
      var c = window.st && st.ch; if (!c || !c.mine || c.cloudId || window.cur !== 'det') return;
      if (!user) { toast('Sign in to share it with the community and get likes.'); return; }
      doPublish(c, null, true);
    }, 700);
  });
  document.addEventListener('click', function (e) {
    var t = e.target, c = st.ch;
    if (t.closest('#cpub')) {
      if (!user) return needSignIn();
      var go = function (coverUrl) { sb.from('challenges').insert({ owner: user.id, title: c.n, questions: c.qs.map(function (q) { return q[0]; }), cover_url: coverUrl || null }).select('id').single().then(function (r) {
        if (r.error) return toast(/row-level|policy/i.test(r.error.message) ? 'A parent or guardian must agree to your account before you can publish.' : /limit/i.test(r.error.message) ? 'Daily publish limit reached.' : 'Could not publish. Try again.');
        c.cloudId = r.data.id; c.owner = user.id;
        var o = CU.filter(function (x) { return clean(x.n, 40) === c.n; })[0]; if (o) { o.cloudId = c.cloudId; o.owner = user.id; cu(); }
        c.cover = coverUrl || undefined; feedAt = 0; rwTrack('publish'); toast('Published! Share the link to get it trending 🔥'); rDet();
      }); };
      if (window.rwPickCover) rwPickCover(c, go); else go(null);
    }
    if (t.closest('#cunp')) { if (!confirm('Remove this challenge from the community?')) return; sb.from('challenges').delete().eq('id', c.cloudId).then(function (r) { if (r.error) return toast('Could not remove it.'); delete c.cloudId; delete c.owner; var o = CU.filter(function (x) { return clean(x.n, 40) === c.n; })[0]; if (o) { delete o.cloudId; delete o.owner; cu(); } feedAt = 0; toast('Removed from community'); rDet(); }); }
    if (t.closest('#cfol')) {
      if (!user) return needSignIn();
      var f = $('cfol'), on = /Following/.test(f.textContent);
      (on ? sb.from('follows').delete().eq('follower', user.id).eq('followee', c.owner) : sb.from('follows').insert({ follower: user.id, followee: c.owner })).then(function (r) { if (!r.error) f.textContent = on ? '＋ Follow ' + (c.handle || 'creator') : '✓ Following'; });
    }
    if (t.closest('#crep')) {
      if (!user) return needSignIn();
      var why = prompt('Why are you reporting this? Type one of: hateful, sexual, violent, spam, privacy, other', 'other'); if (!why) return;
      why = why.trim().toLowerCase(); if (['hateful', 'sexual', 'violent', 'spam', 'privacy', 'other'].indexOf(why) < 0) why = 'other';
      sb.from('reports').insert({ challenge_id: c.cloudId, reporter: user.id, reason: why }).then(function (r) { toast(r.error && !/duplicate/i.test(r.error.message) ? 'Could not send report.' : 'Thanks, we will review it.'); rwTrack('report', { reason: why }); });
    }
    if (t.closest('#cblk')) {
      if (!user) return needSignIn();
      if (!confirm('Block this creator? You will not see their challenges.')) return;
      sb.from('blocks').insert({ blocker: user.id, blocked: c.owner }).then(function (r) { if (r.error && !/duplicate/i.test(r.error.message)) return toast('Could not block.'); feedAt = 0; toast('Creator blocked'); back(); });
    }
  });

  /* ---------------- export hint (WebM) ---------------- */
  window.rwOfferMp4 = function () { toast('Saved as WebM. If TikTok or Instagram rejects it, export again in the latest Chrome (it saves MP4).', 7000); };

  initCloud();
})();
