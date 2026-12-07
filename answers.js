/* Reelwish: answer suggestions. Shows what you answered last time and what other people picked for this challenge. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var KEY = 'rw_ans', SHARE = 'rw_share_ans';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (x) { return {}; } }
  function store(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (x) { } }
  function sharing() { try { return localStorage.getItem(SHARE) !== '0'; } catch (x) { return true; } }
  window.rwShareAnswers = function (on) { try { if (on === undefined) return sharing(); localStorage.setItem(SHARE, on ? '1' : '0'); } catch (x) { } return sharing(); };
  function R() { return window.RW || {}; }
  var crowd = {}, crowdFor = '';

  function key() { return (window.st && st.ch && st.ch.n) || ''; }

  // remember what the person answered (newest first, up to 4 per question) and, if allowed, share it anonymously
  function remember() {
    var k = key(), a = st.ans || []; if (!k || a.length !== 5) return;
    var o = load(), rec = o[k] || {};
    a.forEach(function (v, i) {
      v = String(v || '').trim(); if (!v) return;
      var l = (rec[i] || []).filter(function (x) { return x.toLowerCase() !== v.toLowerCase(); }); l.unshift(v); rec[i] = l.slice(0, 4);
    });
    o[k] = rec; store(o);
    var c = R().sb && R().sb(), u = R().user && R().user();
    if (c && u && sharing()) c.rpc('submit_answers', { p_challenge: k, p_answers: a.map(function (v) { return String(v || '').trim().slice(0, 30); }) }).then(function () { }, function () { });
  }

  function fetchCrowd(k) {
    if (crowdFor === k) return; crowdFor = k; crowd = {};
    var c = R().sb && R().sb(); if (!c) return;
    [0, 1, 2, 3, 4].forEach(function (q) {
      c.rpc('top_answers', { p_challenge: k, p_q: q }).then(function (r) {
        if (r.error || !r.data || crowdFor !== k) return; crowd[q] = r.data.map(function (x) { return x.answer; });
        if (window.cur === 'ask' && st.i === q) paint();
      }, function () { });
    });
  }

  function chip(x) { return "<button class='opt' data-s='" + E(x) + "'>" + E(x) + "</button>"; }
  function paint() {
    var box = $('asg'); if (!box || !window.st || !st.ch) return;
    var q = st.i, k = key(), mine = (load()[k] || {})[q] || [], seen = {}, out = '';
    function uniq(l) { return l.filter(function (x) { var u = String(x).toLowerCase(); if (seen[u]) return false; seen[u] = 1; return true; }); }
    var defaults = [].map.call(box.querySelectorAll('[data-sd]'), function (b) { return b.dataset.sd; });
    var m = uniq(mine), c = uniq(crowd[q] || []), d = uniq(defaults);
    if (m.length) out += "<span class='asl'>↺ Your answers last time</span>" + m.map(chip).join('');
    if (c.length) out += "<span class='asl'>✦ Popular with people who did this</span>" + c.map(chip).join('');
    if (d.length) out += ((m.length || c.length) ? "<span class='asl'>More ideas</span>" : '') + d.map(chip).join('');
    box.innerHTML = out;
    // keep the "Or choose a suggestion" caption meaningful
    var cap = box.previousElementSibling; if (cap && cap.tagName === 'P') cap.textContent = (m.length || c.length) ? 'Quick picks:' : 'Or choose a suggestion:';
  }

  var _q2 = window.showQ2;
  if (_q2) window.showQ2 = function () {
    _q2.apply(this, arguments);
    var box = $('asg'); if (!box) return;
    // stash the stock suggestions so paint() can re-order them
    box.innerHTML = [].map.call(box.querySelectorAll('[data-s]'), function (b) { return "<button class='opt' data-sd='" + E(b.dataset.s) + "' data-s='" + E(b.dataset.s) + "'>" + E(b.dataset.s) + "</button>"; }).join('');
    var k = key(); if (k) fetchCrowd(k);
    paint();
  };

  var _show = window.show;
  window.show = function (n, bk) { if (n === 'tsel' && window.cur === 'ask') remember(); return _show.apply(this, arguments); };

  var s = document.createElement('style');
  s.textContent = '.asl{flex-basis:100%;font:700 12px Inter,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin:8px 2px 0}.asl:first-child{margin-top:0}';
  document.head.appendChild(s);
})();
