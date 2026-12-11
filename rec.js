/* Reelwish: adaptive answer suggestions (client).
   Talks to the `rec` edge function (verified charts, search, editorial, community) and learns from the person's own choices.
   Everything it learns stays on this device (localStorage "rw_rec") and can be switched off or reset at any time. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function N(s) { return String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function C() { return window.RW_CONFIG || {}; }
  function RWc() { return window.RW || {}; }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }

  /* ---------- country ---------- */
  var NAMES = { KE: 'Kenya', NG: 'Nigeria', ZA: 'South Africa', GH: 'Ghana', TZ: 'Tanzania', UG: 'Uganda', EG: 'Egypt', US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia', IN: 'India', BR: 'Brazil', MX: 'Mexico', DE: 'Germany', FR: 'France', JP: 'Japan', KR: 'South Korea' };
  var BYNAME = { 'united arab emirates': 'AE' }; Object.keys(NAMES).forEach(function (k) { BYNAME[NAMES[k].toLowerCase()] = k; });
  var TZC = { 'Africa/Nairobi': 'KE', 'Africa/Lagos': 'NG', 'Africa/Johannesburg': 'ZA', 'Africa/Accra': 'GH', 'Africa/Dar_es_Salaam': 'TZ', 'Africa/Kampala': 'UG', 'Africa/Cairo': 'EG', 'Europe/London': 'GB', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Asia/Kolkata': 'IN', 'America/Sao_Paulo': 'BR', 'America/Mexico_City': 'MX', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR' };
  function flag(cc) { return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : '🌍'; }
  function profCountry() { try { var p = JSON.parse(localStorage.getItem('rw_prof') || '{}'); return BYNAME[String(p.country || '').toLowerCase()] || ''; } catch (x) { return ''; } }
  function userCC() {
    if (R.country) return R.country;
    var p = profCountry(); if (p) return p;
    try { var tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZC[tz]) return TZC[tz]; if (/^America\//.test(tz) && !/Sao_Paulo|Mexico|Toronto|Vancouver/.test(tz)) return 'US'; } catch (x) { }
    var m = /-([A-Z]{2})\b/.exec((navigator.language || '')); if (m && (NAMES[m[1]] || m[1] === 'US')) return m[1];
    return 'GLOBAL';
  }

  /* ---------- what the app has learned about this person (on-device) ---------- */
  var KEY = 'rw_rec', ONK = 'rw_rec_on';
  function fresh() { return { v: 1, n: 0, country: '', art: {}, gen: {}, tag: {}, rej: {}, typed: [], q: [], skips: 0 }; }
  var R; try { R = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (x) { R = fresh(); }
  function persist() { R.n++; try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (x) { } }
  function personalised() { try { return localStorage.getItem(ONK) !== '0'; } catch (x) { return true; } }
  function bump(map, k, d, cap) {
    if (!k) return; k = String(k).slice(0, 60); map[k] = Math.max(-5, Math.min(cap || 30, (map[k] || 0) + d));
    var ks = Object.keys(map); if (ks.length > 60) { ks.sort(function (a, b) { return Math.abs(map[a]) - Math.abs(map[b]); }); for (var i = 0; i < ks.length - 60; i++) delete map[ks[i]]; }
  }
  function top(map, n, min) { return Object.keys(map).filter(function (k) { return map[k] >= (min == null ? 0.5 : min); }).sort(function (a, b) { return map[b] - map[a]; }).slice(0, n).reduce(function (o, k) { o[k] = Math.round(map[k] * 10) / 10; return o; }, {}); }
  function affinity() {
    if (!personalised()) return {};
    var rej = {}; Object.keys(R.rej).forEach(function (k) { if (R.rej[k] >= 0.5) rej[k] = R.rej[k]; });
    return { artists: top(R.art, 20), genres: top(R.gen, 12), tags: top(R.tag, 15), rej: rej, skips: R.skips };
  }
  window.rwRec = {
    reset: function () { R = fresh(); try { localStorage.removeItem(KEY); localStorage.removeItem('rw_ans'); localStorage.removeItem('rw_rec_c'); } catch (x) { } cache = {}; toast('Suggestions reset ✓'); },
    personalise: function (on) { try { if (on === undefined) return personalised(); localStorage.setItem(ONK, on ? '1' : '0'); } catch (x) { } return personalised(); },
    shareAnswers: function (on) { try { if (on === undefined) return localStorage.getItem('rw_share_ans') !== '0'; localStorage.setItem('rw_share_ans', on ? '1' : '0'); } catch (x) { } return localStorage.getItem('rw_share_ans') !== '0'; },
    country: function (c) { if (c !== undefined) { R.country = c; persist(); } return userCC(); }
  };

  /* ---------- own previous answers (device) and anonymous sharing ---------- */
  function ansStore() { try { return JSON.parse(localStorage.getItem('rw_ans')) || {}; } catch (x) { return {}; } }
  function remember() {
    var k = st.ch && st.ch.n, a = st.ans || []; if (!k || a.length !== 5) return;
    var o = ansStore(), rec = o[k] || {};
    a.forEach(function (v, i) { v = String(v || '').trim(); if (!v) return; var l = (rec[i] || []).filter(function (x) { return x.toLowerCase() !== v.toLowerCase(); }); l.unshift(v); rec[i] = l.slice(0, 4); });
    o[k] = rec; try { localStorage.setItem('rw_ans', JSON.stringify(o)); } catch (x) { }
    if (window.rwCircle) window.rwCircle.done(k, a);
    var c = RWc().sb && RWc().sb(), u = RWc().user && RWc().user();
    if (c && u && window.rwRec.shareAnswers()) c.rpc('submit_answers', { p_challenge: k, p_answers: a.map(function (v) { return String(v || '').trim().slice(0, 30); }) }).then(function () { }, function () { });
  }

  /* ---------- network ---------- */
  var cache = {}, S = { seq: 0, items: {}, shown: [], rounds: 0, resp: null, defaults: [], q: '', hits: null };
  try { cache = JSON.parse(localStorage.getItem('rw_rec_c') || '{}'); } catch (x) { cache = {}; }
  function saveCache() { try { var ks = Object.keys(cache).sort(function (a, b) { return cache[b].t - cache[a].t; }).slice(0, 25), o = {}; ks.forEach(function (k) { o[k] = cache[k]; }); cache = o; localStorage.setItem('rw_rec_c', JSON.stringify(o)); } catch (x) { } }
  function call(body, ms) {
    var base = C().supabaseUrl; if (!base) return Promise.reject(new Error('no backend'));
    var ac = window.AbortController ? new AbortController() : null, t = setTimeout(function () { ac && ac.abort(); }, ms || 6500);
    return fetch(base.replace(/\/$/, '') + '/functions/v1/rec', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C().supabaseAnonKey || '' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  function ctxBody(extra) {
    var q = st.ch.qs[st.i][0], answers = (st.ans || []).filter(function (v, i) { return v && i !== st.i; });
    return Object.assign({ category: st.ch.cat, title: st.ch.n, question: q, qIndex: st.i, answers: answers, country: userCC(), aff: affinity() }, extra || {});
  }
  function keyOf(b) { return [b.op, b.category, b.title, b.question, b.country, (b.answers || []).join('~'), (b.exclude || []).length, R.n, b.query || ''].join('|'); }
  function fetchSuggest(extra) {
    var b = ctxBody(Object.assign({ op: 'suggest' }, extra || {})), k = keyOf(b), hit = cache[k];
    if (hit && Date.now() - hit.t < 20 * 60e3) return Promise.resolve(hit.r);
    return call(b).then(function (r) { if (r && r.ok) { cache[k] = { t: Date.now(), r: r }; saveCache(); } return r; }).catch(function (e) {
      // offline / provider down: reuse any older copy for this question
      var stale = null; Object.keys(cache).forEach(function (kk) { var c = cache[kk]; if (kk.indexOf(['suggest', b.category, b.title, b.question, b.country].join('|')) === 0 && (!stale || c.t > stale.t) && Date.now() - c.t < 7 * 864e5) stale = c; });
      if (stale) return Object.assign({}, stale.r, { fromCache: true });
      throw e;
    });
  }

  /* ---------- rendering ---------- */
  var LAB = { chart: 'Official chart', recommended: 'Recommended', editorial: 'Editorial', community: 'Community', search: 'Search', history: 'Yours', circle: 'Your circle' };
  function chip(it, sec) {
    var k = it.key || ('x:' + N(it.text)); S.items[k] = { it: it, sec: sec };
    var one = !it.sub && !it.badge;
    return "<button class='opt rc" + (one ? ' one' : '') + "' data-s='" + E(it.text) + "' data-k='" + E(k) + "'><span class='rt'>" + E(it.title || it.text) + "</span>" + (it.sub ? "<small>" + E(it.sub) + "</small>" : '') + (it.badge ? "<em>" + E(it.badge) + "</em>" : '') + "</button>";
  }
  function secHtml(sec) {
    var rows = sec.items.map(function (it) { return chip(it, sec); }).join('');
    return "<span class='asl' title='" + E(sec.note || '') + "'><b class='rb rb-" + sec.label + "'>" + (LAB[sec.label] || sec.label) + "</b>" + E(sec.title) + "</span>" + rows;
  }
  function ownSection() {
    var l = (ansStore()[st.ch.n] || {})[st.i] || []; if (!l.length) return null;
    return { id: 'mine', label: 'history', title: 'Your answers last time', note: 'From earlier videos you made on this device.', items: l.map(function (x) { return { text: x, title: x, key: 'own:' + N(x) }; }) };
  }
  function allShownTexts() { return Object.keys(S.items).map(function (k) { return S.items[k].it.text; }); }
  function paint(resp, opts) {
    var box = $('asg'); if (!box || !st.ch) return; opts = opts || {};
    S.items = {}; var out = '', secs = (resp && resp.sections) || [];
    if (S.hits) secs = S.hits.concat(secs.filter(function (s) { return s.id !== 'search'; }));
    var have = {}, used = {}; (st.ans || []).forEach(function (v, i) { if (v && i !== st.i) used[N(v)] = 1; });
    if (S.circ && S.circ.length && personalised() !== null) {
      var seenC = {}, ci = S.circ.filter(function (r) { var k = N(r.answer); if (!k || used[k] || seenC[k]) return false; seenC[k] = 1; return true; }).slice(0, 4).map(function (r) { var nm = r.display_name || r.handle || 'A friend'; return { text: r.answer, title: r.answer, key: 'cc:' + N(r.answer), badge: nm + ' · ' + (window.rwCircleLabel ? window.rwCircleLabel(r.rel) : 'in your circle') }; });
      if (ci.length) secs = [{ id: 'circle', label: 'circle', title: 'People close to you answered', note: 'Answers from friends, people you invited, people you follow and the Reelwish team. Only people who share their activity appear.', items: ci }].concat(secs);
    }
    var own = ownSection();
    secs.forEach(function (s) { s.items.forEach(function (i) { have[N(i.text)] = 1; }); });
    if (own) { own.items = own.items.filter(function (i) { return !have[N(i.text)]; }); if (own.items.length) secs = [own].concat(secs); }
    var shownK = {}; secs.forEach(function (s) { s.items = s.items.filter(function (i) { var k = N(i.text); if (shownK[k]) return false; shownK[k] = 1; return true; }); if (s.items.length) out += secHtml(s); });
    var degraded = !resp || resp.error || !secs.some(function (s) { return s.id !== 'mine'; });
    if (degraded && S.defaults.length) {
      var d = S.defaults.filter(function (x) { return !have[N(x)]; });
      out += "<span class='asl'><b class='rb rb-editorial'>Ideas</b>" + (resp === null ? 'Live suggestions are unavailable right now' : 'Quick ideas') + "</span>" + d.map(function (x) { return chip({ text: x, title: x, key: 'def:' + N(x) }, { label: 'editorial' }); }).join('');
    }
    var any = Object.keys(S.items).length > 0;
    if (any) out += "<button class='opt rc-none' id='rcn'>✕ None of these</button>";
    if (opts.note) out += "<p class='rcn'>" + E(opts.note) + "</p>";
    box.innerHTML = out; box.classList.remove('rc-load');
    foot(resp);
  }
  function foot(resp) {
    var f = $('rcf'); if (!f) return; var c = resp && resp.ctx || {}, bits = [];
    if (c.domain === 'music') { bits.push('Chart data: Apple Music'); if (c.scope === 'local') bits.push('artist origin: MusicBrainz'); if (c.updated) bits.push('updated ' + ago(c.updated)); if (c.stale) bits.push('may be out of date'); }
    else if (c.domain === 'text') bits.push('Ideas curated by Reelwish');
    if (resp && resp.fromCache) bits.push('saved copy');
    f.innerHTML = (bits.length ? E(bits.join(' · ')) + ' · ' : '') + "<a href='#' data-rcinfo>How suggestions work</a>";
  }
  function ago(iso) { var m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; }
  function bar(resp) {
    var b = $('rcb'); if (!b) return; var cc = userCC(), c = resp && resp.ctx || {}, show = c.country && c.scope === 'local' ? c.country : (c.scopeUsed && c.scopeUsed !== 'GLOBAL' ? c.scopeUsed : cc);
    b.innerHTML = "<span>" + flag(show) + " Showing for <b>" + E(NAMES[show] || (show === 'GLOBAL' ? 'Global' : show)) + "</b></span><button type='button' data-rcc>Change</button>";
  }
  function skeleton() { var b = $('asg'); if (b) { b.classList.add('rc-load'); b.innerHTML = "<i class='sk'></i><i class='sk w2'></i><i class='sk'></i><i class='sk w3'></i><i class='sk w2'></i>"; } }

  /* ---------- the ask screen ---------- */
  function ensureUi() {
    if ($('rcb')) return; var asg = $('asg'); if (!asg) return;
    var cap = asg.previousElementSibling; if (cap && cap.tagName === 'P') cap.style.display = 'none';
    var b = document.createElement('div'); b.id = 'rcb'; b.className = 'rcb'; asg.parentNode.insertBefore(b, asg);
    var f = document.createElement('p'); f.id = 'rcf'; f.className = 'rcf'; asg.parentNode.insertBefore(f, asg.nextSibling);
    var inp = $('ain'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('enterkeyhint', 'next'); inp.placeholder = inp.placeholder.replace('...', '… or search');
  }
  var _q2 = window.showQ2;
  window.showQ2 = function () {
    _q2.apply(this, arguments); ensureUi();
    S.seq++; S.rounds = 0; S.hits = null; S.q = ''; S.exclude = [];
    S.defaults = [].map.call(($('asg') || document).querySelectorAll('[data-s]'), function (b) { return b.dataset.s; });
    S.circ = []; var qi = st.i, tt = st.ch.n; if (window.rwCircle) window.rwCircle.answers(tt, qi).then(function (rows) { if (st.ch && st.ch.n === tt && st.i === qi) { S.circ = rows; if (S.resp) paint(S.resp); } });
    skeleton(); bar(null); load();
  };
  function load(extra) {
    var my = ++S.seq;
    fetchSuggest(extra).then(function (r) { if (my !== S.seq) return; S.resp = r; bar(r); paint(r, { note: r.notes && r.notes[0] }); })
      .catch(function () { if (my !== S.seq) return; S.resp = null; bar(null); paint(null, { note: 'You can always type your own answer above.' }); });
  }

  // search / manual entry: instant local filter, then verified search from the server
  var deb = null;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'ain' || !window.st || !st.ch) return;
    var v = e.target.value.trim(); clearTimeout(deb);
    if (v.length < 2) { if (S.hits) { S.hits = null; paint(S.resp); } return; }
    deb = setTimeout(function () {
      var my = ++S.seq, b = ctxBody({ op: 'search', query: v.slice(0, 60), exclude: [] });
      call(b, 5500).then(function (r) { if (my !== S.seq || $('ain').value.trim() !== v) return; S.hits = (r && r.sections) || []; S.q = v; paint(S.resp, { note: r.notes && r.notes[0] }); T('rec_search', { len: v.length }); })
        .catch(function () { /* search offline: manual entry still works */ });
    }, 380);
  });

  // learning ---------------------------------------------------
  function accept(rec) {
    if (!personalised() || !rec) return; var it = rec.it;
    if (it.artist) bump(R.art, it.artist, rec.sec.label === 'chart' ? 3 : 2);
    if (it.genre) bump(R.gen, it.genre, 1.5);
    (it.tags || []).forEach(function (t) { bump(R.tag, t, 1); });
    if (R.rej[it.key]) delete R.rej[it.key];
    persist();
  }
  function rejectShown(strong) {
    if (!personalised()) return;
    Object.keys(S.items).forEach(function (k) { var r = S.items[k]; if (k.indexOf('own:') === 0 || k.indexOf('def:') === 0) return; bump(R.rej, k, strong ? 1 : 0.25, 5); if (r.it.genre) bump(R.gen, r.it.genre, strong ? -0.3 : 0, 30); });
    persist();
  }
  function learnTyped(v) {
    if (!personalised() || !v) return; R.typed = [v].concat(R.typed.filter(function (x) { return N(x) !== N(v); })).slice(0, 30);
    if (S.q && N(S.q).indexOf(N(v).slice(0, 3)) === 0) R.q = [S.q].concat(R.q.filter(function (x) { return x !== S.q; })).slice(0, 30);
    persist();
    if (st.ch.cat === 'Music') {   // resolve what they typed against a real record so it can shape later suggestions
      call(Object.assign(ctxBody({ op: 'search', query: v.slice(0, 60), exclude: [] }), {}), 5000).then(function (r) {
        var it = r && r.sections && r.sections[0] && r.sections[0].items && r.sections[0].items[0];
        if (it && (N(it.title) === N(v) || N(it.artist) === N(v))) { if (it.artist) bump(R.art, it.artist, 2); if (it.genre) bump(R.gen, it.genre, 1); persist(); }
      }).catch(function () { });
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if (b = t.closest && t.closest('#asg [data-k]')) { var rec = S.items[b.dataset.k]; if (rec) { accept(rec); T('rec_accept', { src: rec.sec.label }); S.picked = b.dataset.k; } return; }
    if (t.closest && t.closest('#rcn')) {
      e.preventDefault(); rejectShown(true); S.rounds++; T('rec_reject_all', { round: S.rounds });
      var ex = allShownTexts().concat((S.exclude || [])); S.exclude = ex.slice(-40);
      if (S.rounds >= 3) { paint({ sections: [] }, { note: 'No more verified ideas here. Type your own answer above, it is always welcome.' }); $('asg').innerHTML = "<p class='rcn'>No more verified ideas here. Type your own answer above, it is always welcome.</p>"; var i = $('ain'); i && i.focus(); return; }
      skeleton(); var my = ++S.seq;
      fetchSuggest({ exclude: S.exclude }).then(function (r) { if (my !== S.seq) return; S.resp = r; paint(r, { note: (r.sections || []).length ? '' : 'Nothing else we can verify. Type your own answer above.' }); })
        .catch(function () { if (my !== S.seq) return; paint(null, { note: 'Type your own answer above.' }); });
      return;
    }
    if (t.closest && t.closest('[data-rcc]')) { e.preventDefault(); return countrySheet(); }
    if (b = t.closest && t.closest('[data-rcinfo]')) { e.preventDefault(); return infoSheet(); }
    // Next / Back on the question screen feed the skip + manual-entry signals
    if (window.cur === 'ask' && t.closest) {
      var inp = $('ain'), v = inp ? inp.value.trim() : '';
      if (t.closest('#an')) { if (!v) { R.skips++; persist(); T('rec_skip'); } else { var matched = Object.keys(S.items).some(function (k) { return N(S.items[k].it.text) === N(v); }); if (!matched) { rejectShown(false); learnTyped(v); T('rec_typed'); } } }
      else if (t.closest('#ab') || t.closest('#ab2')) { if (!v && personalised()) { R.skips++; persist(); T('rec_skip'); } }
    }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ain' && window.cur === 'ask') { var v = e.target.value.trim(); if (v) { var m = Object.keys(S.items).some(function (k) { return N(S.items[k].it.text) === N(v); }); if (!m) { rejectShown(false); learnTyped(v); } } }
  }, true);

  /* ---------- sheets ---------- */
  function countrySheet() {
    var cur = userCC(), codes = Object.keys(NAMES);
    var d = window.rwSheet("<div class='pv'><h3 class='pn'>Suggestions for…</h3><p class='mu c'>Charts and ideas follow the country you pick.</p><div class='rcl'>" +
      "<button data-cc='' class='" + (!R.country ? 'on' : '') + "'>📍 Automatic<small>" + E(NAMES[userCC()] || 'Global') + "</small></button><button data-cc='GLOBAL' class='" + (cur === 'GLOBAL' && R.country ? 'on' : '') + "'>🌍 Global</button>" +
      codes.map(function (c) { return "<button data-cc='" + c + "' class='" + (R.country === c ? 'on' : '') + "'>" + flag(c) + ' ' + NAMES[c] + "</button>"; }).join('') + "</div></div>");
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-cc]'); if (!b) return; R.country = b.dataset.cc; persist(); d._close(); T('rec_country', { c: R.country || 'auto' }); if (window.cur === 'ask') { skeleton(); S.hits = null; load(); } });
  }
  function infoSheet() {
    var d = window.rwSheet("<div class='pv fq'><h3 class='pn'>How suggestions work</h3>" +
      "<div class='nw'><b class='rb rb-chart'>Official chart</b><span><small>A ranking published by the named source (Apple Music's most played chart for a country). We never reorder or invent chart positions.</small></span></div>" +
      "<div class='nw'><b class='rb rb-recommended'>Recommended</b><span><small>Our own algorithm, based on what you picked before (for example songs by an artist you chose). The records are still verified on Apple Music.</small></span></div>" +
      "<div class='nw'><b class='rb rb-editorial'>Editorial</b><span><small>Ideas curated by Reelwish for questions that have no chart. Ordered for your country.</small></span></div>" +
      "<div class='nw'><b class='rb rb-circle'>Your circle</b><span><small>Answers from friends, people you invited, people you follow and the Reelwish team. They appear only if they share their activity, and never for under-18 accounts.</small></span></div>" +
      "<div class='nw'><b class='rb rb-community'>Community</b><span><small>Answers at least three different Reelwish users gave. Anonymous.</small></span></div>" +
      "<p class='mu' style='font-size:12px'>Artist origin (for example \"Kenyan artists\") comes from MusicBrainz community data and can occasionally be wrong or missing. Type your own answer any time.</p>" +
      "<label class='pe-sw'><input type='checkbox' id='rc-p'" + (personalised() ? ' checked' : '') + "><span>Personalise suggestions on this device</span></label>" +
      "<label class='pe-sw'><input type='checkbox' id='rc-s'" + (window.rwRec.shareAnswers() ? ' checked' : '') + "><span>Share my answers anonymously to help popular suggestions</span></label>" +
      "<label class='pe-sw'><input type='checkbox' id='rc-a'" + (window.rwCircle && window.rwCircle.shareActivity() ? ' checked' : '') + "><span>Show my activity to my circle (\"Kevia did this challenge\")</span></label>" +
      "<button class='btn alt' id='rc-r'>Reset what Reelwish learned</button></div>");
    d.querySelector('#rc-p').onchange = function () { window.rwRec.personalise(this.checked); };
    d.querySelector('#rc-s').onchange = function () { window.rwRec.shareAnswers(this.checked); };
    d.querySelector('#rc-a').onchange = function () { window.rwCircle && window.rwCircle.shareActivity(this.checked); };
    d.querySelector('#rc-r').onclick = function () { window.rwRec.reset(); d._close(); };
  }

  window.rwRecInfo = infoSheet;
  var _show = window.show;
  window.show = function (n) { if (n === 'tsel' && window.cur === 'ask') remember(); return _show.apply(this, arguments); };
  // warm the first question while the challenge screen is open
  var _open = window.openCh;
  if (_open) window.openCh = function (c) { var r = _open.apply(this, arguments); try { var b = { op: 'suggest', category: c.cat, title: c.n, question: c.qs[0][0], qIndex: 0, answers: [], country: userCC(), aff: affinity() }; var k = keyOf(b); if (!cache[k]) call(b, 6000).then(function (x) { if (x && x.ok) { cache[k] = { t: Date.now(), r: x }; saveCache(); } }).catch(function () { }); } catch (x) { } return r; };

  var css = document.createElement('style');
  css.textContent = ".rcb{display:flex;align-items:center;justify-content:space-between;margin:16px 2px 8px;font-size:13px;color:var(--mut)}.rcb b{color:var(--ink)}.rcb button{background:none;border:0;color:var(--lav);font:700 13px Inter,system-ui,sans-serif;cursor:pointer;padding:4px 2px}" +
    ".asl{display:flex!important;align-items:center;gap:6px;flex-basis:100%;font:700 12px Inter,system-ui,sans-serif;letter-spacing:.03em;color:var(--mut);margin:10px 2px 0}.asl:first-child{margin-top:0}" +
    ".rb{display:inline-block;border-radius:99px;padding:2px 8px;font:800 10px Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}.rb-chart{background:rgba(23,178,106,.16);color:#17b26a}.rb-recommended{background:rgba(124,92,255,.18);color:#8b6bff}.rb-editorial{background:rgba(255,159,28,.18);color:#f59a0c}.rb-community{background:rgba(255,47,146,.16);color:#ff2f92}.rb-search{background:rgba(74,163,255,.18);color:#3d93f0}.rb-circle{background:rgba(255,196,46,.2);color:#f0b020}.rb-history{background:rgba(150,150,170,.2);color:var(--mut)}" +
    ".opt.rc{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:1px;border-radius:16px;padding:8px 13px;max-width:100%}.opt.rc.one{flex-direction:row}.rc .rt{font-weight:700;font-size:14px;line-height:1.25}.rc small{color:var(--mut);font-size:12px;font-weight:500}.rc em{font-style:normal;font-size:10.5px;font-weight:600;color:var(--lav);line-height:1.3}" +
    ".rc-none{border-style:dashed!important;color:var(--mut)!important;margin-top:6px}.rcn{flex-basis:100%;color:var(--mut);font-size:13px;margin:8px 2px 0}.rcf{color:var(--mut);font-size:11.5px;line-height:1.5;margin:14px 2px 0}.rcf a{color:var(--lav);font-weight:700;text-decoration:none}" +
    ".sk{display:block;height:36px;width:120px;border-radius:99px;background:linear-gradient(90deg,var(--card),rgba(124,92,255,.18),var(--card));background-size:200% 100%;animation:rcsk 1.2s linear infinite}.sk.w2{width:160px}.sk.w3{width:90px}@keyframes rcsk{to{background-position:-200% 0}}" +
    ".rcl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;max-height:55vh;overflow:auto}.rcl button{background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:11px 10px;color:var(--ink);font:600 14px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.rcl button.on{border-color:var(--lav);background:rgba(124,92,255,.14)}.rcl small{display:block;color:var(--mut);font-size:11px;font-weight:500}" +
    ".fq .nw{align-items:flex-start;gap:10px}.fq .nw .rb{flex:none;margin-top:2px}";
  document.head.appendChild(css);
})();
