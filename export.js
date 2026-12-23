/* Reelwish exporter: quality options, progress + cancel, wake lock, a result screen with real Save / Share taps,
   and the "Made with Reelwish" tag (removed with Plus). Loaded after the main script and cloud.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  if (!$('exp') || !$('exslot')) return;

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = '.qrow{display:flex;gap:8px;margin:0 0 10px}.qrow .qb{flex:1;font:inherit;border:1.5px solid var(--line);background:transparent;color:var(--ink);border-radius:16px;padding:9px 6px;cursor:pointer;text-align:center;font-weight:800;font-size:14px;line-height:1.2}.qrow .qb small{display:block;font-weight:500;color:var(--mut);font-size:12px}.qrow .qb.sel{border-color:var(--pink);background:rgba(255,79,135,.16)}' +
    '.rdy{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px;margin-top:14px;text-align:center}.rdy b{font-size:18px}.rdy video{display:block;width:100%;max-width:260px;aspect-ratio:9/16;margin:12px auto;border-radius:16px;background:#000}.rdy .meta{color:var(--mut);font-size:13px;margin:0 0 10px}.rdy .cvp{margin:0}.rdy .note{margin:10px 0 0}';
  document.head.appendChild(css);

  /* ---------- quality ---------- */
  var Q = [
    { id: 'std', label: 'Standard', sub: '540×960', k: 1, bps: 6e6 },
    { id: 'hd', label: 'HD', sub: '720×1280', k: 4 / 3, bps: 9e6 },
    { id: 'fhd', label: 'Full HD 👑', sub: '1080×1920', k: 2, bps: 14e6, plus: true }
  ];
  var qi = 0; try { qi = Math.max(0, Math.min(2, parseInt(localStorage.getItem('rw_q'), 10) || 0)); } catch (e) {}
  var qrow = document.createElement('div'); qrow.className = 'qrow'; qrow.id = 'qrow'; qrow.setAttribute('role', 'group'); qrow.setAttribute('aria-label', 'Video quality');
  $('exslot').insertBefore(qrow, $('exp'));
  function drawQ() {
    qrow.innerHTML = Q.map(function (q, i) { return "<button class='qb" + (i === qi ? ' sel' : '') + "' data-q='" + i + "' aria-pressed='" + (i === qi) + "'>" + q.label + (q.plus && !pm() ? ' 🔒' : '') + '<small>' + q.sub + '</small></button>'; }).join('');
  }
  drawQ();
  /* content size: the templates were large and covered the video; "Fit" zooms them out so more of your clip shows */
  var ZS = [{ id: 'fit', label: 'Fit', z: 0.84 }, { id: 'cozy', label: 'Cozy', z: 0.92 }, { id: 'full', label: 'Full', z: 1 }];
  var zi = 0; try { var zs = localStorage.getItem('rw_z'); zi = Math.max(0, ZS.map(function (x) { return x.id; }).indexOf(zs)); } catch (e) {}
  window.rwZ = ZS[zi].z;
  var zrow = document.createElement('div'); zrow.className = 'qrow'; zrow.id = 'zrow'; zrow.setAttribute('role', 'group'); zrow.setAttribute('aria-label', 'Template size');
  $('exslot').insertBefore(zrow, $('exp'));
  function drawZ() { zrow.innerHTML = ZS.map(function (x, i) { return "<button class='qb" + (i === zi ? ' sel' : '') + "' data-z='" + i + "' aria-pressed='" + (i === zi) + "'>" + x.label + '<small>' + (i === 0 ? 'more video' : i === 2 ? 'big text' : 'balanced') + '</small></button>'; }).join(''); }
  drawZ();
  zrow.addEventListener('click', function (e) {
    var b = e.target.closest('[data-z]'); if (!b || exporting) return;
    zi = +b.dataset.z; window.rwZ = ZS[zi].z; try { localStorage.setItem('rw_z', ZS[zi].id); } catch (x) {} drawZ(); window.rwTrack && rwTrack('template_size', { size: ZS[zi].id });
  });
  qrow.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b || exporting) return;
    var i = +b.dataset.q;
    if (Q[i].plus && !pm()) { toast('Full HD is part of Reelwish Plus'); show('plus'); return; }
    qi = i; try { localStorage.setItem('rw_q', i); } catch (x) {} drawQ();
  });
  $('prem').addEventListener('change', drawQ);

  /* ---------- "Made with Reelwish" tag for free exports ---------- */
  var _frame = window.frame;
  window.frame = function (c, t) {
    _frame(c, t);
    var o = t - (TOT - 2.6);
    if (o > 0 && tryLineOn()) {
      var al = Math.min(1, o / .5), host = siteHost(), ttl = 'Try this challenge', sub = host;
      c.save(); c.globalAlpha = al; c.textAlign = 'center';
      c.fillStyle = 'rgba(12,5,30,.72)'; c.beginPath(); if (c.roundRect) c.roundRect(40, H - 138, W - 80, 62, 31); else c.rect(40, H - 138, W - 80, 62); c.fill();
      c.fillStyle = '#ffd23a'; c.font = '800 21px Bricolage Grotesque, system-ui, sans-serif'; c.fillText(ttl + ' \u2192', W / 2, H - 109);
      c.fillStyle = '#fff'; c.font = '600 17px Bricolage Grotesque, system-ui, sans-serif'; c.fillText(sub, W / 2, H - 88); c.restore();
    }
    if (!pm()) {
      c.save(); c.globalAlpha = .72; c.textAlign = 'center'; c.fillStyle = '#fff';
      c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 6; c.font = '700 20px Bricolage Grotesque, system-ui, sans-serif';
      c.fillText('Made with Reelwish ✦', W / 2, H - 30); c.restore();
    }
  };

  function siteHost() { try { var u = (window.RW_CONFIG && RW_CONFIG.siteUrl && RW_CONFIG.siteUrl.indexOf('__') < 0) ? RW_CONFIG.siteUrl : location.href; return new URL(u).host; } catch (e) { return 'reelwish-nine.vercel.app'; } }
  function tryLineOn() { if (!pm()) return true; try { return localStorage.getItem('rw_outro') !== '0'; } catch (e) { return true; } }
  /* ---------- extra controls ---------- */
  var cancelBtn = document.createElement('button'); cancelBtn.className = 'btn alt hide'; cancelBtn.id = 'xcancel'; cancelBtn.textContent = 'Cancel'; cancelBtn.style.marginTop = '8px';
  $('exslot').appendChild(cancelBtn);
  var rdy = document.createElement('div'); rdy.id = 'rdy'; rdy.className = 'hide'; $('exslot').appendChild(rdy);

  /* ---------- export ---------- */
  var cancelled = false, wl = null, url = null, tick = null, lastCancelMsg = '';
  function pickMime() {
    return ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(function (m) { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0];
  }
  function lock() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wl = l; }, function () {}); } catch (e) {} }
  function unlock() { try { if (wl) wl.release(); } catch (e) {} wl = null; }
  function resetCanvas() { pc.width = W; pc.height = H; px.setTransform(1, 0, 0, 1, 0, 0); }
  function ui(busy) {
    $('exp').disabled = busy; $('exp').textContent = busy ? 'Making your video… 0%' : 'Save video';
    $('bar').classList.toggle('hide', !busy); cancelBtn.classList.toggle('hide', !busy);
    qrow.style.opacity = busy ? .5 : 1; zrow.style.opacity = busy ? .5 : 1; clearInterval(tick);
    if (busy) tick = setInterval(function () { var w = parseFloat($('bi').style.width) || 0; $('exp').textContent = 'Making your video… ' + Math.round(w) + '%'; }, 250);
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'video'; }

  /* Smooth export: draw and capture exactly 30 evenly spaced frames per second instead of letting the
     recorder sample whatever the 60Hz screen loop happened to draw (the cause of judder and "scratchy" motion). */
  var poster = '';
  function grab() { try { var c = document.createElement('canvas'); c.width = 144; c.height = 256; c.getContext('2d').drawImage(pc, 0, 0, 144, 256); return c.toDataURL('image/jpeg', .6); } catch (x) { return ''; } }
  var vtrack = null, lastN = -1, STEP = 1000 / 30, _loop = window.loop;
  window.loop = function (now) {
    if (!exporting || !vtrack) return _loop(now);
    var n = Math.floor((now - t0 + 5) / STEP);
    if (n <= lastN) { raf = requestAnimationFrame(window.loop); return; }
    lastN = n; var t = n * STEP / 1000;
    if (t >= TOT) { finish(); return; }
    if (st.hasV && (V.currentTime > st.start + TOT || V.ended)) { V.currentTime = st.start; V.play().catch(function () {}); }
    frame(px, t); try { vtrack.requestFrame(); } catch (e) {}
    if (!poster && t >= 8) poster = grab();
    $('bi').style.width = (t / TOT * 100) + '%'; raf = requestAnimationFrame(window.loop);
  };

  function start() {
    if (exporting) return;
    var mt = pickMime();
    if (!mt) { $('enote').textContent = 'This browser can’t save video. Try Chrome on Android or desktop, or Safari on iPhone (iOS 14.3+).'; return; }
    var q = Q[qi]; if (q.plus && !pm()) { qi = 1; q = Q[1]; drawQ(); }
    if (url) { try { URL.revokeObjectURL(url); } catch (e) {} url = null; }
    rdy.classList.add('hide'); rdy.innerHTML = ''; cancelled = false; lastCancelMsg = ''; poster = '';
    pc.width = Math.round(W * q.k); pc.height = Math.round(H * q.k); px.setTransform(q.k, 0, 0, q.k, 0, 0);
    var chunks = [], stream;
    try {
      stream = pc.captureStream(0); vtrack = stream.getVideoTracks()[0];           // we push each frame ourselves, evenly spaced
      if (!vtrack || typeof vtrack.requestFrame !== 'function') { vtrack = null; stream = pc.captureStream(30); }
      lastN = -1; rec = new MediaRecorder(stream, { mimeType: mt, videoBitsPerSecond: q.bps });
    }
    catch (e) { resetCanvas(); $('enote').textContent = 'Could not start recording on this device. Try Standard quality.'; return; }
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      var ok = !cancelled && chunks.length;
      var w = pc.width, h = pc.height;
      resetCanvas(); unlock(); ui(false); exporting = false;
      if (!ok) { if (lastCancelMsg) toast(lastCancelMsg, 6000); play(); return; }
      var type = mt.split(';')[0], ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
      var blob = new Blob(chunks, { type: type }), file = new File([blob], 'reelwish-' + slug(st.ch.n) + '.' + ext, { type: type });
      window.rwTrack && rwTrack('export_done', { template: TM[st.tpl].n, ext: ext, quality: q.id, mb: +(blob.size / 1048576).toFixed(1), plus: !!TM[st.tpl].p });
      var ts = Date.now(); mine.unshift({ id: ts, ts: ts, t: st.ch.n, c: st.ch.cat, tp: TM[st.tpl].n, d: new Date().toLocaleDateString(), q: q.id, sec: 13, img: poster || '' });
      mine = mine.slice(0, 50); mine.forEach(function (m, i) { if (i >= 30) m.img = ''; }); sv();
      window.rwBlobs = window.rwBlobs || {}; window.rwBlobs[ts] = { blob: blob, file: file, ext: ext };
      showResult(blob, file, ext, w, h);
    };
    ui(true); exporting = true; lock();
    window.rwTrack && rwTrack('export_start', { quality: q.id, template: TM[st.tpl].n });
    rec.start(1000); play();
  }
  function stopWith(msg) { if (!exporting) return; cancelled = true; lastCancelMsg = msg || ''; exporting = false; try { rec.stop(); } catch (e) { resetCanvas(); unlock(); ui(false); } }

  function showResult(blob, file, ext, w, h) {
    url = URL.createObjectURL(blob); stopP();
    var mb = (blob.size / 1048576).toFixed(1) + ' MB';
    rdy.innerHTML = "<b>✅ Your video is ready</b><video controls playsinline src='" + url + "'></video><p class='meta'>" + esc(file.name) + ' · ' + mb + ' · ' + w + '×' + h + ' · ' + ext.toUpperCase() + "</p>" +
      "<div class='cvp'><button class='btn main' id='rsave'>⬇ Save to phone</button><button class='btn alt' id='rshare'>Share</button></div>" +
      "<p class='note'>If nothing downloads, press and hold the video and choose Save.</p>" +
      (ext === 'webm' ? "<p class='note'>This browser makes WebM files. If TikTok or Instagram rejects it, export again in the latest Chrome on Android or Safari on iPhone to get an MP4.</p>" : '') +
      (!pm() ? "<p class='note'>Want no “Made with Reelwish” tag and Full HD? <button class='lnk2' id='rplus'>Get Plus ♛</button></p>" : '');
    if (window.rwGrowth) { window.rwGrowth.done(st.ch); rdy.insertAdjacentHTML('beforeend', window.rwGrowth.resultHtml(st.ch)); }
    if (pm()) { rdy.insertAdjacentHTML('beforeend', "<label class='note' style='display:flex;gap:8px;align-items:center;margin-top:10px'><input type='checkbox' id='rtry'" + (tryLineOn() ? ' checked' : '') + "> Show the \u201cTry this challenge\u201d line on my next video</label>"); }
    rdy.classList.remove('hide');
    rdy._file = file; rdy._blob = blob;
    $('enote').textContent = 'Ready. Tap Save to keep it, or Share to post.';
    setTimeout(function () { rdy.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 100);
  }

  /* real taps = real permissions: this is what makes Save and Share work reliably */
  rdy.addEventListener('click', function (e) {
    var f = rdy._file; if (!f) return;
    if (e.target.closest('#rsave')) {
      var a = document.createElement('a'); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
      toast('Saving… check your Downloads or Photos'); window.rwTrack && rwTrack('export_save');
    }
    if (e.target.closest('#rshare')) {
      if (window.rwShare) { window.rwTrack && rwTrack('export_share'); return window.rwShare.open({ ch: st.ch, file: f, blob: rdy._blob }); }
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: 'Reelwish' }).then(function () { window.rwTrack && rwTrack('export_share'); }, function (err) { if (err && err.name !== 'AbortError') toast('Sharing did not work here. Use Save instead.'); });
      } else toast('Sharing files is not supported in this browser. Use Save instead.');
    }
    if (e.target.closest('#rplus')) show('plus');
    if (e.target.id === 'rtry') { try { localStorage.setItem('rw_outro', e.target.checked ? '1' : '0'); } catch (x) { } }
  });

  $('exp').onclick = start;
  cancelBtn.onclick = function () { window.rwTrack && rwTrack('export_cancel'); stopWith('Export cancelled.'); };
  /* a hidden tab throttles drawing, which would freeze the video: stop cleanly instead */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') stopWith('Export stopped because you left the app. Stay on this screen while it records.'); });
  window.addEventListener('pagehide', function () { stopWith(''); });
  /* start over / new challenge clears an old result */
  var _show = window.show;
  window.show = function (n, bk) { _show(n, bk); if (n !== 'prv' && !exporting) { rdy.classList.add('hide'); } };
})();
