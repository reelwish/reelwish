/* Reelwish share sheet: one place to share a finished video or a challenge link.
   Nothing here uploads media. Links carry only the challenge, the sender's display name and a source tag (?s=wa).
   Websites cannot post video straight into Instagram, TikTok, Snapchat or WhatsApp Status, so for those we hand the file
   to the phone's own share sheet (which lists those apps) or save it and say what to do next. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }
  function toastIt(m, ms) { if (window.toast) window.toast(m, ms); }
  var SRC = { wa: 'wa', tg: 'tg', x: 'x', fb: 'fb', copy: 'copy', more: 'sys', ig: 'ig', tt: 'tt', sc: 'sc', st: 'st' };

  /* ---------- link and messages ---------- */
  function link(c, src) {
    var u = typeof window.chLink === 'function' ? window.chLink(c) : location.origin + location.pathname;
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 's=' + (SRC[src] || 'sys');
  }
  function msg(p, o) {
    var n = o.ch.n, video = !!o.file, L = '[LINK]';
    if (p === 'wa') return video ? '👀 I just completed the \u201c' + n + '\u201d challenge on Reelwish!\n\nThink you can do better?\n\nTake the challenge here:\n' + L
      : '👀 Try the \u201c' + n + '\u201d challenge on Reelwish.\n\nFive questions, one video. Think you can do better?\n\n' + L;
    if (p === 'tg') return 'I just tried this Reelwish challenge 😂\n\nYour turn!\n\n' + L;
    if (p === 'x') return '5 questions. 1 video. My answers.\n\nTry the \u201c' + n + '\u201d challenge on Reelwish 👀\n\n' + L;
    if (p === 'fb') return 'I made a video with the \u201c' + n + '\u201d challenge on Reelwish. Try it and show me yours! ' + L;
    if (p === 'tt') return 'My answers to \u201c' + n + '\u201d 👀 Make yours on Reelwish (link in bio) #reelwish #challenge';
    return 'Try the \u201c' + n + '\u201d challenge on Reelwish: ' + L;
  }
  function fill(t, u) { return t.indexOf('[LINK]') > -1 ? t.replace('[LINK]', u) : (t.indexOf(u.split('?')[0]) > -1 ? t : t + '\n' + u); }

  /* ---------- Instagram story asset: the share card on a 1080x1920 canvas ---------- */
  function storyBlob(o, cb) {
    if (typeof window.rwMakeCard !== 'function') return cb(null);
    try {
      var card = window.rwMakeCard({ key: o.ch.cloudId || o.ch.n, title: o.ch.n, sub: 'Answer 5 questions and make your own video.', link: link(o.ch, 'ig'), cta: 'Make yours on Reelwish' });
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1920; var g = c.getContext('2d');
      g.fillStyle = '#14081f'; g.fillRect(0, 0, 1080, 1920);
      try { g.filter = 'blur(48px) brightness(.7)'; g.drawImage(card, -300, 0, 1680, 2100); g.filter = 'none'; } catch (e) { }
      g.drawImage(card, 0, 285);
      c.toBlob(cb, 'image/png');
    } catch (e) { cb(null); }
  }

  /* ---------- the sheet ---------- */
  var cur = null;
  var IC = {
    wa: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.100c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.7-.1l.9-1.100c.2-.3.400-.2.700-.1l2 1c.3.1.5.2.5.3.1.100.1.700-.100 1.300z"/></svg>',
    tg: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M21.5 3.3 2.7 10.600c-.9.4-.9 1.100-.2 1.300l4.800 1.500 1.800 5.600c.2.600.4.800.8.800.4 0 .6-.2.900-.4l2.300-2.200 4.700 3.500c.9.500 1.500.2 1.700-.800L22.900 4.700c.3-1.200-.5-1.800-1.400-1.400zM9 13.500l9.100-5.700c.4-.3.800-.1.500.2l-7.400 6.700-.3 3.100z"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17.700 3h3.100l-6.800 7.700L22 21h-6.200l-4.900-6.300L5.300 21H2.200l7.300-8.300L2 3h6.400l4.400 5.800zm-1.100 16.200h1.700L7.500 4.700H5.700z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M14 8V6.200c0-.8.200-1.200 1.400-1.200H17V2h-2.600C11.400 2 10 3.600 10 6v2H7.500v3H10v11h4V11h2.800l.4-3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r="1" fill="currentColor"/></svg>',
    tt: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M16.600 2h-3.100v13.300a2.800 2.800 0 1 1-2.800-2.800c.3 0 .6 0 .8.100V9.500a6 6 0 1 0 5.100 5.900V8.800a7.300 7.300 0 0 0 4.200 1.300V7a4.300 4.300 0 0 1-4.200-5z"/></svg>',
    sc: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c3 0 4.500 2.200 4.500 5v2c.8.300 2 .6 3 .5-.3 1-1.500 1.500-2.500 1.800.3 1 1.500 2.200 3 2.500-1 1-2 1-3 1-.5.800-1.200 1.700-2.500 1.700-1 0-1.500-.7-2.500-.7s-1.500.7-2.500.7c-1.300 0-2-.9-2.500-1.700-1 0-2 0-3-1 1.500-.3 2.700-1.500 3-2.500-1-.3-2.200-.8-2.500-1.800 1 .1 2.200-.2 3-.5V8c0-2.800 1.500-5 4.500-5z"/></svg>',
    st: '',
    copy: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></svg>',
    save: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
  };
  function tile(id, label, sub, col) {
    return "<button class='rwt' data-sp='" + id + "'><i style='background:" + col + "'>" + IC[id] + "</i><b>" + label + "</b>" + (sub ? '<small>' + sub + '</small>' : '') + '</button>';
  }

  function open(o) {
    if (!o || !o.ch) return;
    cur = { ch: o.ch, file: o.file || null, blob: o.blob || null, edited: false, story: null, vurl: '' };
    var vid = !!cur.file; if (vid && cur.blob) cur.vurl = URL.createObjectURL(cur.blob);
    var canFile = !!(vid && navigator.canShare && navigator.canShare({ files: [cur.file] }));
    cur.canFile = canFile;
    var html = "<div class='rwsh'><h3>Share" + (vid ? ' your video' : ' this challenge') + "</h3>" +
      (vid ? "<video class='rwpv' muted playsinline controls src='" + cur.vurl + "'></video>" : "<p class='mu c'>\u201c" + E(o.ch.n) + "\u201d</p>") +
      "<label class='rwl' for='rwmsg'>Message <span>(edit it if you like)</span></label><textarea id='rwmsg' rows='3' maxlength='400'></textarea>" +
      "<div class='rwg'>" + tile('wa', 'WhatsApp', '', '#25d366') + tile('tg', 'Telegram', '', '#2aabee') + tile('x', 'X', '', '#111') + tile('fb', 'Facebook', '', '#1877f2') + '</div>' +
      (vid ? "<div class='rwh'>Post the video itself</div><div class='rwg'>" + tile('ig', 'Instagram', 'Stories', 'linear-gradient(45deg,#f9a03c,#e1306c,#833ab4)') + tile('tt', 'TikTok', '', '#010101') + tile('sc', 'Snapchat', '', '#f7d400;color:#111') + tile('st', 'WA Status', '', '#128c7e') + '</div>' +
        "<p class='note rwn' id='rwnote'>" + (canFile ? 'These open your phone\u2019s share sheet with the video attached. Pick the app there.' : 'This browser cannot attach files. We will save the video, then you add it in the app.') + '</p>'
        : "<div class='rwh'>Story image</div><div class='rwg'>" + tile('ig', 'Instagram', 'Story image', 'linear-gradient(45deg,#f9a03c,#e1306c,#833ab4)') + '</div>') +
      "<div class='rwg r3'>" + tile('copy', 'Copy link', '', '#5b3d8f') + (vid ? tile('save', 'Save video', '', '#5b3d8f') : '') + tile('more', 'More…', '', '#5b3d8f') + '</div></div>';
    IC.st = IC.wa;
    var d = window.rwSheet(html, function () { if (cur && cur.vurl) URL.revokeObjectURL(cur.vurl); cur = null; });
    cur.sheet = d; var ta = d.querySelector('#rwmsg'); ta.value = msg('wa', cur); ta.addEventListener('input', function () { cur.edited = true; });
    /* prepare the story image now so the tap that shares it stays a direct tap */
    storyBlob(cur, function (b) { if (cur) cur.story = b; });
    T('share_open', { kind: vid ? 'video' : 'challenge', ch: o.ch.n, canfile: canFile });
  }

  function text(p) {
    var ta = $('rwmsg'), u = link(cur.ch, p);
    var base = cur.edited && ta ? ta.value.replace(/\[LINK\]/g, u) : msg(p, cur);
    return fill(base, u);
  }
  function fileShare(p, guide) {
    var f = cur.file, cap = text(p);
    T('share_platform', { platform: p, kind: 'video', mode: cur.canFile ? 'native' : 'save' });
    if (cur.canFile) {
      navigator.share({ files: [f], title: 'Reelwish', text: cap }).then(function () { T('share_native_closed', { platform: p }); }, function (er) { if (er && er.name !== 'AbortError') toastIt('Sharing did not work here. Use Save video.'); });
      return;
    }
    try { navigator.clipboard && navigator.clipboard.writeText(cap); } catch (e) { }
    save(true); toastIt(guide + ' Your caption is copied.', 7000);
  }
  function save(quiet) {
    if (!cur || !cur.file) return;
    var a = document.createElement('a'); a.href = cur.vurl || URL.createObjectURL(cur.file); a.download = cur.file.name; document.body.appendChild(a); a.click(); a.remove();
    if (!quiet) toastIt('Saving\u2026 check your Downloads or Photos'); T('video_save', { via: 'share_sheet' });
  }
  function copyLink() {
    var u = link(cur.ch, 'copy');
    function ok() { toastIt('Link copied'); T('link_copy', { ch: cur.ch.n }); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { window.prompt('Copy this link', u); });
    else window.prompt('Copy this link', u);
  }
  function go(url) { window.open(url, '_blank', 'noopener'); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sp]'); if (!b || !cur) return;
    var p = b.dataset.sp, u, t;
    if (p === 'wa') { t = text('wa'); T('share_platform', { platform: 'wa', kind: cur.file ? 'video' : 'challenge', mode: 'link' }); T('wa_share', { ch: cur.ch.n, kind: 'sheet' }); return go('https://wa.me/?text=' + encodeURIComponent(t)); }
    if (p === 'tg') { u = link(cur.ch, 'tg'); t = text('tg').replace(u, '').trim(); T('share_platform', { platform: 'tg', kind: cur.file ? 'video' : 'challenge', mode: 'link' }); return go('https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t)); }
    if (p === 'x') { u = link(cur.ch, 'x'); t = text('x').replace(u, '').trim(); T('share_platform', { platform: 'x', kind: cur.file ? 'video' : 'challenge', mode: 'link' }); return go('https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(u)); }
    if (p === 'fb') { u = link(cur.ch, 'fb'); T('share_platform', { platform: 'fb', kind: cur.file ? 'video' : 'challenge', mode: 'link' }); return go('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u)); }
    if (p === 'copy') return copyLink();
    if (p === 'save') return save();
    if (p === 'more') {
      t = text('more'); T('share_platform', { platform: 'more', kind: cur.file ? 'video' : 'challenge', mode: 'native' });
      if (cur.canFile) return navigator.share({ files: [cur.file], title: 'Reelwish', text: t }).then(function () { T('share_native_closed', { platform: 'more' }); }, function (er) { if (er && er.name !== 'AbortError') toastIt('Sharing did not work here.'); });
      if (navigator.share) return navigator.share({ title: 'Reelwish', text: t.replace(link(cur.ch, 'more'), '').trim(), url: link(cur.ch, 'more') }).catch(function () { });
      return copyLink();
    }
    if (cur.file) {
      if (p === 'ig') return fileShare('ig', 'Saved. Open Instagram, start a Story and pick the video from your gallery.');
      if (p === 'tt') return fileShare('tt', 'Saved. Open TikTok, tap + and upload the video.');
      if (p === 'sc') return fileShare('sc', 'Saved. Open Snapchat and add the video from Memories or your camera roll.');
      if (p === 'st') return fileShare('wa', 'Saved. Open WhatsApp, go to Updates and add the video as a Status.');
    } else if (p === 'ig') {   // challenge without a video: share the story image
      var sb = cur.story; if (!sb) return toastIt('Preparing the image\u2026 tap again in a second.');
      var f = new File([sb], 'reelwish-story.png', { type: 'image/png' }); T('share_platform', { platform: 'ig', kind: 'story_image', mode: 'native' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: 'Reelwish', text: link(cur.ch, 'ig') }).catch(function () { });
      var a = document.createElement('a'); a.href = URL.createObjectURL(sb); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); toastIt('Saved. Add it to your Instagram Story.', 6000);
    }
  });

  window.rwShare = { open: open, link: link };

  /* challenge page buttons now open the sheet (replaces the old one-line share) */
  function rebind() { ['dsh2', 'shc'].forEach(function (id) { var b = $(id); if (b) b.onclick = function () { if (window.st && st.ch) open({ ch: st.ch }); }; }); }
  rebind();

  var css = document.createElement('style');
  css.textContent = ".rwsh h3{margin:0 0 10px;text-align:center}.rwpv{display:block;height:24vh;max-height:220px;aspect-ratio:9/16;margin:0 auto 12px;border-radius:14px;background:#000;object-fit:contain}" +
    ".rwl{display:block;font-weight:700;font-size:13px;margin:6px 0 4px}.rwl span{font-weight:400;opacity:.7}#rwmsg{width:100%;box-sizing:border-box;background:rgba(255,255,255,.06);color:inherit;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:14px;resize:vertical}" +
    ".rwh{font-weight:700;font-size:13px;margin:14px 0 6px;opacity:.85}.rwg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rwg.r3{grid-template-columns:repeat(3,1fr);margin-top:14px}" +
    ".rwt{display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;color:inherit;padding:6px 0;font:inherit;cursor:pointer;min-height:76px}.rwt i{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;font-style:normal}.rwt b{font-size:12px;font-weight:600}.rwt small{font-size:10px;opacity:.7;margin-top:-4px}" +
    ".rwn{margin:8px 0 0;text-align:center}@media (max-height:640px){.rwpv{height:20vh}}";
  document.head.appendChild(css);
})();

/* ---------- short links: /s/<code> with real previews (Vercel only). Old long links keep working. ---------- */
(function () {
  'use strict';
  var _cl = window.chLink; if (typeof _cl !== 'function') return;
  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
  function on() { var C = window.RW_CONFIG || {}; return C.shortLinks === true || (C.shortLinks !== false && /\.vercel\.app$/.test(location.hostname)); }
  function myCode() { try { return localStorage.getItem('rw_sc') || ''; } catch (e) { return ''; } }
  window.chLink = function (c) {
    var u = _cl(c); if (!on()) return u;
    try {
      var x = new URL(u), q = x.searchParams, code = '';
      if (q.get('o')) code = slug(q.get('o')); else if (q.get('p') && /^[0-9a-f]{8}-/i.test(q.get('p'))) code = q.get('p').slice(0, 8).toLowerCase();
      if (!code) return u;   // custom challenges that were never published keep the long link
      var r = q.get('ref'), sc = myCode(); if (r && sc && /^[0-9a-f]{8}-/i.test(r)) q.set('ref', sc);
      q.delete('o'); q.delete('p');
      var qs = q.toString(); return x.origin + x.pathname.replace(/[^/]*$/, '') + 's/' + code + (qs ? '?' + qs : '');
    } catch (e) { return u; }
  };
  /* fetch my own short referral code once after sign-in */
  function getCode() {
    try { if (myCode() || !window.RW || !RW.sb || !RW.user || !RW.user()) return; var c = RW.sb(); if (!c) return;
      c.rpc('my_share_code').then(function (x) { if (x && x.data) try { localStorage.setItem('rw_sc', x.data); } catch (e) { } });
    } catch (e) { }
  }
  document.addEventListener('rw:signedin', function () { setTimeout(getCode, 800); }); setTimeout(getCode, 3000);
})();
