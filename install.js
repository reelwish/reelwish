/* "Get the app" popup: Install / Maybe later / Don't ask again.
   Android + desktop Chrome/Edge: native install prompt. iPhone/iPad Safari: Add to Home Screen steps.
   Optional store badges via RW_CONFIG.storeLinks = { android: 'https://play.google.com/...', ios: 'https://apps.apple.com/...' }. */
(function () {
  'use strict';
  var C = window.RW_CONFIG || {}, $ = function (id) { return document.getElementById(id); };
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var S = LS.get('rw_inst') || { visits: 0, later: 0, snoozeUntil: 0, never: false, installed: false };
  S.visits++; LS.set('rw_inst', S);
  var DAY = 864e5, deferred = null;
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|opios|chrome|android/i.test(ua);
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var stores = C.storeLinks || {};
  var hasStore = !!(stores.android || stores.ios);
  function save() { LS.set('rw_inst', S); }
  function track(e, p) { window.rwTrack && rwTrack(e, p); }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refreshRow(); schedule(); });
  window.addEventListener('appinstalled', function () { S.installed = true; save(); hide(); deferred = null; track('app_installed'); toast('Reelwish installed 🎉'); refreshRow(); });

  function canInstall() { return !standalone && !S.installed && (!!deferred || (isIOS && isSafari) || hasStore); }
  function snoozed() { return S.never || Date.now() < S.snoozeUntil; }

  function body() {
    var h = '';
    if (hasStore) {
      h += "<div class='stores'>" + (stores.android ? "<a href='" + esc(stores.android) + "' rel='noopener'>▶ Get it on Google Play</a>" : '') + (stores.ios ? "<a href='" + esc(stores.ios) + "' rel='noopener'>  Download on the App Store</a>" : '') + "</div>";
    }
    if (!deferred && isIOS && isSafari) h += "<ol class='isteps'><li>Tap the <kbd>Share ⎙</kbd> button at the bottom of Safari</li><li>Scroll and tap <kbd>Add to Home Screen</kbd></li><li>Tap <kbd>Add</kbd>. Done!</li></ol>";
    $('ibody').innerHTML = h;
    $('iyes').classList.toggle('hide', !deferred);
    $('iyes').textContent = 'Install app';
    $('ilater').textContent = (!deferred && isIOS && isSafari) ? 'Got it' : 'Maybe later';
  }
  var lastFocus = null;
  function open(manual) {
    if (!canInstall() || $('inst') && !$('inst').classList.contains('hide')) return;
    if (!manual && (snoozed() || document.querySelector('.gate'))) return;
    body(); lastFocus = document.activeElement; $('inst').classList.remove('hide');
    setTimeout(function () { ($('iyes').classList.contains('hide') ? $('ilater') : $('iyes')).focus(); }, 60);
    track('install_prompt_shown', { manual: !!manual, ios: isIOS });
  }
  function hide() { $('inst').classList.add('hide'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }

  $('iyes').onclick = function () {
    if (!deferred) return;
    var d = deferred; deferred = null; hide();
    d.prompt(); d.userChoice.then(function (r) {
      track('install_choice', { outcome: r.outcome });
      if (r.outcome !== 'accepted') { S.later++; S.snoozeUntil = Date.now() + 3 * DAY; save(); }
      refreshRow();
    });
  };
  $('ilater').onclick = function () { S.later++; S.snoozeUntil = Date.now() + (S.later >= 3 ? 30 : 3) * DAY; save(); track('install_later', { n: S.later }); hide(); };
  $('inever').onclick = function () { S.never = true; save(); track('install_never'); hide(); toast('OK. You can install anytime from Settings.'); };
  $('inst').addEventListener('click', function (e) { if (e.target === $('inst')) $('ilater').click(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('inst').classList.contains('hide')) $('ilater').click(); });

  window.rwInstallOpen = function () { open(true); }; window.rwCanInstall = function () { return canInstall(); };
  // Manual entry in Settings: always works, ignores snooze
  window.rwInstallRow = function (host) {
    if (!host || !canInstall()) return;
    host.insertAdjacentHTML('beforeend', "<button class='btn alt' id='sinst' style='margin-bottom:16px'>📲 Install the Reelwish app</button>");
    $('sinst').onclick = function () { open(true); };
  };
  function refreshRow() { if (cur === 'pg' && $('sinst') == null && window.rwRenderAcct && $('acct')) window.rwRenderAcct(); }

  // When to nudge: 2nd visit onwards (after a few seconds on a main screen), or right after the first export
  var timer = null;
  function schedule() {
    if (timer || !canInstall() || snoozed()) return;
    timer = setTimeout(function () { timer = null; if (['home', 'chal', 'mine', 'prof'].indexOf(cur) > -1) open(false); else schedule(); }, 2200);
  }
  if (window.rwTrack) { var _t = window.rwTrack; window.rwTrack = function (e, p) { _t(e, p); if (e === 'export_done' && !S.afterExport) { S.afterExport = 1; save(); setTimeout(function () { if (canInstall() && !snoozed()) { var w = setInterval(function () { if (['home', 'chal', 'mine', 'prof'].indexOf(cur) > -1) { clearInterval(w); open(false); } }, 2000); setTimeout(function () { clearInterval(w); }, 120000); } }, 4000); } }; }
  schedule();
  // iOS never fires beforeinstallprompt, so schedule is driven by canInstall() above
})();
