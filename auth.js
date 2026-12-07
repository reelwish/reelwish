/* Reelwish sign-in / create-account page. Passwordless: email link, phone code, or Google.
   Needs cloud.js (window.RW). Without cloud config this page is never reachable. */
(function () {
  'use strict';
  var R = window.RW; if (!R || !R.enabled) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'in', meth = 'email', pending = null, cdT = null, busy = false, nextMode = null;

  function msg(t, kind) { var m = $('amsg'); m.textContent = t || ''; m.className = 'note' + (kind ? ' ' + kind : ''); }
  function setBusy(b, btn, label) { busy = b; if (btn) { btn.disabled = b; if (label) btn.textContent = label; } }

  function setMode(m) {
    mode = m;
    $('tabIn').classList.toggle('on', m === 'in'); $('tabUp').classList.toggle('on', m === 'up');
    $('tabIn').setAttribute('aria-selected', m === 'in'); $('tabUp').setAttribute('aria-selected', m === 'up');
    $('aterms').classList.toggle('hide', m !== 'up');
    var minor = R.age() && R.age().minor;
    $('aminor').classList.toggle('hide', !(m === 'up' && minor));
    $('acont').textContent = m === 'up' ? 'Create my account' : 'Continue';
    msg('');
  }
  function setMeth(x) {
    meth = x;
    [].forEach.call(document.querySelectorAll('[data-ameth]'), function (b) { b.classList.toggle('sel', b.dataset.ameth === x); });
    var i = $('aid');
    if (x === 'email') { $('alab').textContent = 'Email address'; i.placeholder = 'you@example.com'; i.setAttribute('inputmode', 'email'); i.setAttribute('autocomplete', 'email'); }
    else { $('alab').textContent = 'Phone number'; i.placeholder = '0712 345 678 or +254…'; i.setAttribute('inputmode', 'tel'); i.setAttribute('autocomplete', 'tel'); }
    i.value = ''; msg('');
  }
  function phone(v) {
    v = v.replace(/[\s()-]/g, '');
    if (/^\+\d{9,15}$/.test(v)) return v;
    if (/^0\d{9}$/.test(v)) return '+254' + v.slice(1);
    if (/^[17]\d{8}$/.test(v)) return '+254' + v;
    if (/^254\d{9}$/.test(v)) return '+' + v;
    return null;
  }
  function friendly(err) {
    var t = (err && (err.message || '')) + '', s = err && err.status;
    if (/signups? not allowed|user not found|not allowed for otp/i.test(t)) return 'We could not find an account for that. Tap “Create account” to join.';
    if (s === 429 || /rate limit|security purposes|too many|after \d+ seconds/i.test(t)) return 'Too many tries. Please wait a minute, then try again.';
    if (/sms|provider|twilio|phone.*(not|disabled)|unsupported phone/i.test(t)) return 'Phone sign-in is not available yet. Please use email or Google.';
    if (/invalid.*email|email.*invalid/i.test(t)) return 'That email does not look right.';
    if (/network|fetch/i.test(t)) return 'No internet connection. Check it and try again.';
    return 'Something went wrong. Please try again.';
  }

  function startCooldown(sec) {
    var b = $('ares'); clearInterval(cdT); b.disabled = true;
    (function tick() { b.textContent = sec > 0 ? 'Resend in ' + sec + 's' : 'Resend link'; if (sec <= 0) { b.disabled = false; clearInterval(cdT); } sec--; })();
    cdT = setInterval(function () { var left = parseInt(($('ares').textContent.match(/\d+/) || [0])[0], 10) - 1; if (left <= 0) { b.textContent = 'Resend link'; b.disabled = false; clearInterval(cdT); } else b.textContent = 'Resend in ' + left + 's'; }, 1000);
  }

  function send(isResend) {
    if (busy) return;
    var raw = $('aid').value.trim(), id = null;
    if (pending && isResend) id = pending.id; else if (meth === 'email') { id = raw.toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(id)) return msg('Enter a valid email address.', 'err'); }
    else { id = phone(raw); if (!id) return msg('Enter a valid phone number, e.g. 0712 345 678.', 'err'); }
    var minor = R.age() && R.age().minor;
    if (mode === 'up' && !isResend) {
      if (minor && !$('acon').checked) return msg('A parent or guardian needs to agree first.', 'err');
      if (!$('aagree').checked) return msg('Please agree to the Terms and Privacy Policy.', 'err');
    }
    var sb = R.sb(); if (!sb) return msg('Still connecting… try again in a moment.', 'err');
    var opts = { shouldCreateUser: mode === 'up', data: { is_minor: !!minor, parent_consent: !!(minor && $('acon').checked) } };
    if (meth === 'email') opts.emailRedirectTo = R.base();
    var btn = isResend ? $('ares') : $('acont'); setBusy(true, btn, 'Sending…'); msg('');
    (meth === 'email' ? sb.auth.signInWithOtp({ email: id, options: opts }) : sb.auth.signInWithOtp({ phone: id, options: opts })).then(function (r) {
      setBusy(false, btn, mode === 'up' ? 'Create my account' : 'Continue');
      if (r.error) { if (isResend) startCooldown(0); return msg(friendly(r.error), 'err'); }
      pending = { id: id, meth: meth };
      $('astep1').classList.add('hide'); $('astep2').classList.remove('hide');
      var em = meth === 'email';
      $('asent').innerHTML = em ? '📬 <b>Check your email</b><br>We sent a sign-in link to <b></b>.<br>Tap <b>Confirm</b> in that email and you will be signed in here automatically.' : 'We texted a code to ' + id + '.';
      if (em) $('asent').querySelectorAll('b')[1].textContent = id;
      ['acode', 'aver'].forEach(function (k) { $(k).classList.toggle('hide', em); });
      var cl = document.querySelector('label[for=acode]'); if (cl) cl.classList.toggle('hide', em);
      startCooldown(30); msg(isResend ? (em ? 'New link sent.' : 'New code sent.') : (em ? 'Also check Spam or Promotions.' : ''), 'ok');
      if (em) watchLink(); else setTimeout(function () { $('acode').focus(); }, 50);
      window.rwTrack && rwTrack('auth_code_sent', { mode: mode, method: meth });
    }).catch(function (e) { setBusy(false, btn, 'Continue'); msg(friendly(e), 'err'); });
  }

  function verify() {
    if (busy || !pending) return;
    var code = $('acode').value.replace(/\s/g, ''); if (code.length < 6) return msg('Enter the full code.', 'err');
    var o = pending.meth === 'email' ? { email: pending.id, token: code, type: 'email' } : { phone: pending.id, token: code, type: 'sms' };
    setBusy(true, $('aver'), 'Checking…'); msg('');
    R.sb().auth.verifyOtp(o).then(function (r) {
      setBusy(false, $('aver'), 'Verify & continue');
      if (r.error) return msg('That code did not work or has expired. Check it or tap Resend.', 'err');
      done();
    }).catch(function (e) { setBusy(false, $('aver'), 'Verify & continue'); msg(friendly(e), 'err'); });
  }

  var linkT;
  function watchLink() {
    clearInterval(linkT);
    linkT = setInterval(function () {
      if (!pending || pending.meth !== 'email') return clearInterval(linkT);
      var sb = R.sb(); if (!sb) return;
      sb.auth.getSession().then(function (r) { if (r.data && r.data.session && pending) { clearInterval(linkT); done(); } });
    }, 2000);
  }

  function done() {
    msg('You are in ✓ Welcome to Reelwish', 'ok'); R.LS.set('rw_auth_skip', null);
    window.rwTrack && rwTrack('auth_done', { mode: mode, method: pending ? pending.meth : 'oauth' });
    setTimeout(function () { reset(); if (cur === 'auth') back(); }, 700);
  }
  function reset() { pending = null; clearInterval(cdT); clearInterval(linkT); $('astep1').classList.remove('hide'); $('astep2').classList.add('hide'); $('acode').value = ''; $('aid').value = ''; msg(''); setBusy(false); $('acont').disabled = false; $('acont').textContent = mode === 'up' ? 'Create my account' : 'Continue'; }
  function close() { R.LS.set('rw_auth_skip', Date.now()); reset(); back(); }

  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-am]'))) return setMode(b.dataset.am);
    if ((b = t.closest('[data-ameth]'))) return setMeth(b.dataset.ameth);
    if (t.closest('#acont')) return send(false);
    if (t.closest('#aver')) return verify();
    if (t.closest('#ares')) return send(true);
    if (t.closest('#aback')) return reset();
    if (t.closest('#authx') || t.closest('#askip')) return close();
    if (t.closest('#agoo')) {
      var minor = R.age() && R.age().minor;
      if (mode === 'up') { if (minor && !$('acon').checked) return msg('A parent or guardian needs to agree first.', 'err'); if (!$('aagree').checked) return msg('Please agree to the Terms and Privacy Policy.', 'err'); }
      window.rwTrack && rwTrack('auth_google_click');
      R.sb().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: R.base() } }).then(function (r) { if (r && r.error) msg('Google sign-in is not available yet. Please use email.', 'err'); });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (cur !== 'auth') return;
    if (e.key === 'Enter') { if (e.target.id === 'acode') verify(); else if (e.target.id === 'aid') send(false); }
    if (e.key === 'Escape') close();
  });
  $('acode').addEventListener('input', function () { this.value = this.value.replace(/\D/g, ''); });

  // reset to a clean state each time the page opens
  var _show = window.show;
  window.show = function (n, bk) { var was = cur; _show(n, bk); if (n === 'auth' && was !== 'auth') { reset(); setMode(nextMode || 'in'); nextMode = null; setMeth('email'); setTimeout(function () { if (cur === 'auth') $('aid').focus(); }, 80); window.rwTrack && rwTrack('auth_open'); } };

  // sign-in success from other routes (Google redirect, magic link): leave the page
  document.addEventListener('rw:signedin', function () { if (cur === 'auth') done(); });

  // welcome screen on first run (after the age gate), never blocking: always skippable
  function maybeWelcome() {
    if (document.querySelector('.gate') || !(R.age() && R.age().ok)) return;
    R.ready.then(function () {
      if (R.user() || R.LS.get('rw_auth_skip') || cur !== 'home') return;
      nextMode = 'up'; show('auth');
    });
  }
  document.addEventListener('rw:age', maybeWelcome);
  maybeWelcome();
})();

// Hide sign-in methods that are not enabled yet, so nobody taps something that cannot work.
(function () {
  function fix() {
    var C = window.RW_CONFIG || {}, g = document.getElementById('agoo'), m = document.querySelector('.mth'), or = document.querySelector('#astep1 .or');
    if (!C.googleAuth) { if (g) g.style.display = 'none'; if (or) or.style.display = 'none'; }
    if (!C.phoneAuth && m) m.style.display = 'none';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();
