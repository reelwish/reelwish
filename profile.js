/* Reelwish: Profile screen, Edit profile, public profile sheet, hamburger menu drawer. */
(function () {
  'use strict';
  var VERSION = '2026.12.7';
  function $(i) { return document.getElementById(i); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T(e, p) { try { window.rwTrack && window.rwTrack(e, p); } catch (x) { } }
  function cfg() { return window.RW_CONFIG || {}; }
  function RWc() { return window.RW || {}; }
  function sb() { return RWc().sb && RWc().sb(); }
  function me() { return RWc().user && RWc().user(); }

  /* ---------- icons ---------- */
  var P = {
    home: 'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4', bookmark: 'M6 3h12v18l-6-4-6 4z', heart: 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z',
    bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0', users: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6',
    flame: 'M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-4-2-7-4-9 0 4-4 6-4 12 0 4 3 8 7 8z', user: 'M20 21v-1a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h0', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h0', mail: 'M4 4h16v16H4zM4 6l8 7 8-7',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5', share: 'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14', dl: 'M12 3v12M7 10l5 5 5-5M4 21h16', out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z', sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z', shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', doc: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h8',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', cam: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', pin: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    chev: 'M9 6l6 6-6 6', eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', check: 'M5 12l5 5 9-10', bulb: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z'
  };
  function ic(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[n] || P.info) + '"/></svg>'; }
  window.rwProfIcon = ic;

  /* ---------- social networks ---------- */
  var NET = [
    { k: 'facebook', n: 'Facebook', h: 'facebook.com/', c: '#1877f2', ph: 'your.name or full link', d: ['facebook.com', 'fb.com', 'fb.me', 'm.facebook.com', 'web.facebook.com'], g: 'f' },
    { k: 'instagram', n: 'Instagram', h: 'instagram.com/', c: '#e1306c', ph: 'username', d: ['instagram.com'], g: 'IG' },
    { k: 'tiktok', n: 'TikTok', h: 'tiktok.com/@', c: '#111', ph: 'username', d: ['tiktok.com'], g: '♪' },
    { k: 'xnet', n: 'X (Twitter)', h: 'x.com/', c: '#111', ph: 'username', d: ['x.com', 'twitter.com'], g: 'X' },
    { k: 'youtube', n: 'YouTube', h: 'youtube.com/@', c: '#ff0000', ph: 'channel handle', d: ['youtube.com', 'youtu.be'], g: '▶' },
    { k: 'snapchat', n: 'Snapchat', h: 'snapchat.com/add/', c: '#f7c600', ph: 'username', d: ['snapchat.com'], g: '👻' },
    { k: 'website', n: 'Website', h: '', c: '#7c5cff', ph: 'https://yoursite.com', d: null, g: '🌐' }
  ];
  function netBy(k) { for (var i = 0; i < NET.length; i++) if (NET[i].k === k) return NET[i]; }
  // Turns whatever the person typed (handle, @handle, link) into a safe https URL or ''.
  function linkUrl(n, v) {
    v = String(v || '').trim(); if (!v) return '';
    if (/^(javascript|data|vbscript):/i.test(v)) return '';
    var low = v.toLowerCase().replace(/^(www\.|m\.|web\.)/, ''), looksLink = /^https?:\/\//i.test(v) || (n.d ? n.d.some(function (d) { return low.indexOf(d) === 0; }) : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v));
    if (looksLink) {
      var u = /^https?:\/\//i.test(v) ? v : 'https://' + v, host;
      try { host = new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch (x) { return ''; }
      if (n.d && !n.d.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) return '';
      return u.slice(0, 200);
    }
    if (!n.d) return '';
    v = v.replace(/^@/, '');
    if (!/^[A-Za-z0-9_.\-]{1,60}$/.test(v)) return '';
    return 'https://' + n.h + v;
  }
  function netChip(k, url) {
    var n = netBy(k); if (!n || !url) return '';
    return '<a class="pnet" href="' + E(url) + '" target="_blank" rel="noopener noreferrer nofollow" aria-label="' + E(n.n) + '" style="background:' + n.c + '"><b>' + n.g + '</b></a>';
  }

  /* ---------- local-first profile store ---------- */
  var KEY = 'rw_prof';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (x) { return {}; } }
  var prof = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prof)); } catch (x) { } }
  function streak() { try { return window.rwStreakNow ? window.rwStreakNow() : 0; } catch (x) { return 0; } }
  function nm() { return (prof.dn || (window.st && st.name) || 'you'); }
  window.rwMyName = function () { return (window.RW && RW.user && RW.user() && prof.dn) ? prof.dn : ''; };
  function avHtml(cls, big) {
    var src = prof.avUrl || prof.av;
    if (src) return '<img class="' + cls + '" src="' + E(src) + '" alt="" width="' + big + '" height="' + big + '" style="object-fit:cover">';
    if (window.rwAvatar) return '<img class="' + cls + '" src="' + window.rwAvatar((me() && me().id) || nm(), 120) + '" alt="" width="' + big + '" height="' + big + '" style="object-fit:cover">';
    return '<span class="' + cls + '">' + E((nm().charAt(0) || 'Y').toUpperCase()) + '</span>';
  }
  var counts = { followers: null, following: null }, plusOn = false;
  function pullRemote() {
    var c = sb(), u = me(); if (!c || !u) return;
    c.from('profiles').select('handle,display_name,bio,country,avatar_url,links,show_links,plus_until').eq('id', u.id).maybeSingle().then(function (r) {
      if (r.error || !r.data) return; var d = r.data;
      if (d.handle) { window.st && (st.name = d.handle); prof.handle = d.handle; }
      prof.dn = d.display_name || prof.dn || ''; prof.bio = d.bio || prof.bio || ''; prof.country = d.country || prof.country || '';
      if (d.avatar_url) prof.avUrl = d.avatar_url; if (d.links && typeof d.links === 'object') prof.links = d.links;
      if (typeof d.show_links === 'boolean') prof.showLinks = d.show_links; plusOn = !!(d.plus_until && new Date(d.plus_until) > new Date());
      save(); paintHeader(); if (window.cur === 'prof' || (typeof cur !== 'undefined' && cur === 'prof')) window.rProf(); drawerRefresh();
    });
    c.rpc('follow_counts', { uid: u.id }).then(function (r) { var d = r.data && (Array.isArray(r.data) ? r.data[0] : r.data); if (d) { counts.followers = +d.followers; counts.following = +d.following; if (typeof cur !== 'undefined' && cur === 'prof') window.rProf(); } });
  }
  document.addEventListener('rw:signedin', pullRemote);

  /* ---------- profile screen ---------- */
  var COUNTRIES = 'Kenya,Uganda,Tanzania,Rwanda,Nigeria,Ghana,South Africa,Ethiopia,Egypt,Morocco,Senegal,Cameroon,Zambia,Zimbabwe,United States,Canada,United Kingdom,Ireland,France,Germany,Spain,Italy,Netherlands,Portugal,Sweden,Poland,Turkey,United Arab Emirates,Saudi Arabia,India,Pakistan,Bangladesh,Indonesia,Philippines,Vietnam,Thailand,Japan,South Korea,China,Australia,New Zealand,Brazil,Mexico,Argentina,Colombia,Chile,Peru,Other'.split(',');
  function pct() {
    var l = prof.links || {}, any = Object.keys(l).some(function (k) { return l[k]; });
    var it = [!!(prof.avUrl || prof.av), !!(prof.dn), !!(prof.bio), !!(prof.country), any, !!(me() && me().email), !!(window.st && st.name && st.name !== 'you')];
    return Math.round(it.filter(Boolean).length / it.length * 100);
  }
  function coverArt() { try { return window.rwScene ? 'url(' + window.rwScene('cover' + nm(), 'Community', 640, 220) + ')' : window.rwPaint ? 'url(' + window.rwPaint('cover' + nm(), 3, 640, 220) + ')' : 'linear-gradient(135deg,#ff2f92,#8b5cf6)'; } catch (x) { return 'linear-gradient(135deg,#ff2f92,#8b5cf6)'; } }
  function linkIcons(show) {
    var l = prof.links || {}, h = NET.map(function (n) { return netChip(n.k, linkUrl(n, l[n.k])); }).join('');
    return h ? '<div class="pnets">' + h + '</div>' : '';
  }
  function plusActive() { try { return plusOn || (window.pm && pm()) || localStorage.getItem('rw_plus'); } catch (x) { return plusOn; } }
  window.rProf = function () {
    var s = $('prof'); if (!s) return; var u = me(), done = pct();
    var mineN = (typeof mine !== 'undefined') ? mine.length : 0, savedN = (typeof saved !== 'undefined') ? saved.length : 0, sk = streak();
    s.innerHTML =
      "<div class='pcov' style='background-image:" + coverArt() + "'><button class='ib pc-b' id='gear' aria-label='Settings'>" + ic('gear', 20) + "</button><button class='ib pc-b pc-l' id='pmenu' aria-label='Menu'>" + ic('grid', 20) + "</button></div>" +
      "<div class='pwrap'><div class='pavw'><div class='pavr' style='--p:" + done + "'>" + avHtml('pavi', 92) + "</div><button class='pcam' id='pcam' aria-label='Change photo'>" + ic('cam', 15) + "</button></div>" +
      "<h2 class='pn' id='pnm'>" + E(prof.dn || nm()) + (plusActive() ? " <span class='pplus'>" + ic('crown', 14) + " Plus</span>" : '') + "</h2>" +
      "<p class='ph' id='phd'>@" + E(nm().replace(/\s+/g, '').toLowerCase()) + (prof.country ? ' · ' + E(prof.country) : '') + "</p>" +
      (prof.bio ? "<p class='pb2'>" + E(prof.bio) + "</p>" : "<p class='pb2 mu'>Add a short bio so people know who you are.</p>") + linkIcons() +
      "<div class='pbtns'><button class='btn' id='pedit'>" + ic('edit', 16) + " Edit profile</button><button class='btn alt' id='pprev'>" + ic('eye', 16) + " Preview</button><button class='btn alt pshr' id='pshr' aria-label='Share profile'>" + ic('share', 16) + "</button></div>" +
      "<div class='pstats'><div><b id='pcr'>" + mineN + "</b>Creations</div><div><b>" + (counts.followers == null ? '—' : counts.followers) + "</b>Followers</div><div><b>" + (counts.following == null ? '—' : counts.following) + "</b>Following</div><div><b>" + (sk ? '🔥' + sk : '0') + "</b>Streak</div></div>" +
      (done < 100 ? "<button class='pcomp' id='pcomp'><span>" + ic('sparkle', 18) + "</span><span><b>Your profile is " + done + "% complete</b><small>Finish it to look great on the community feed</small></span>" + ic('chev', 16) + "</button>" : '') +
      "<div class='mem' id='pplus'>" + ic('crown', 22) + "<span><b>Reelwish Plus</b><small id='pmem'>" + (plusActive() ? 'Active' : 'Not active · remove watermark, more templates') + "</small></span></div>" +
      "<div class='pbadges'>" + [['🎬', 'First video', mineN > 0], ['🔥', '3-day streak', sk >= 3], ['🎞️', '5 videos', mineN >= 5], ['🔖', 'Collector', savedN >= 3], ['✨', 'Complete', done === 100]].map(function (b) { return "<span class='pbd" + (b[2] ? ' on' : '') + "' title='" + b[1] + "'><i>" + b[0] + "</i><small>" + b[1] + "</small></span>"; }).join('') + "</div>" +
      "<div id='pmn'>" + [['creations', 'film', 'My Creations', mineN], ['saved', 'bookmark', 'Saved Challenges', savedN], ['fav', 'heart', 'Favorites', ''], ['set', 'gear', 'Settings & account', ''], ['help', 'help', 'Help & Support', ''], ['about', 'info', 'About Reelwish', '']].map(function (m) {
        return "<button class='row2 prow' data-p='" + m[0] + "'><span class='pri'>" + ic(m[1], 18) + "</span><span>" + m[2] + "</span><span class='prc'>" + (m[3] !== '' ? m[3] : '') + ic('chev', 14) + "</span></button>";
      }).join('') + "</div><p class='note' id='pnote'>" + (u ? 'Signed in as ' + E(u.email || u.phone || 'your account') : 'Not signed in. Your profile is saved on this device. Sign in to keep it everywhere.') + "</p></div>";
    paintHeader();
  };
  function paintHeader() {
    var h = $('hav'); if (!h) return; var src = prof.avUrl || prof.av;
    h.innerHTML = src ? '<img src="' + E(src) + '" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : E((nm().charAt(0) || 'Y').toUpperCase());
    h.style.overflow = 'hidden'; h.style.padding = '0';
  }

  /* ---------- Edit profile ---------- */
  var pendingAv = null;
  function resizeImg(file, max, cb) {
    var fr = new FileReader(); fr.onload = function () {
      var im = new Image(); im.onload = function () {
        var s = Math.min(max / im.width, max / im.height, 1), w = Math.round(im.width * s), h = Math.round(im.height * s);
        var sq = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = max; var g = c.getContext('2d');
        g.drawImage(im, (im.width - sq) / 2, (im.height - sq) / 2, sq, sq, 0, 0, max, max);
        c.toBlob(function (b) { cb(b, c.toDataURL('image/jpeg', 0.85)); }, 'image/jpeg', 0.85);
      }; im.onerror = function () { toast('That image could not be read.'); }; im.src = fr.result;
    }; fr.readAsDataURL(file);
  }
  function openEdit() {
    var u = me(), l = prof.links || {}; pendingAv = null; T('profile_edit_open');
    var pg = $('pg'); if (!pg) return;
    window.show('pg'); $('pgt').textContent = 'Edit profile';
    $('pgb').innerHTML =
      "<div class='pe'><div class='pe-av'><div class='pavr' style='--p:100'>" + avHtml('pavi', 92) + "</div><button class='btn alt' id='pe-ph' type='button'>" + ic('cam', 16) + " Change photo</button><button class='lnk' id='pe-rm' type='button'>Remove photo</button><input type='file' id='pe-f' accept='image/*' hidden></div>" +
      "<h4 class='pe-h'>About you</h4>" +
      fld('pe-dn', 'Full name', "<input id='pe-dn' maxlength='30' autocomplete='name' value='" + E(prof.dn || '') + "' placeholder='Your name'>") +
      fld('pe-hd', 'Username (shown on your challenges)', "<input id='pe-hd' maxlength='20' autocomplete='username' value='" + E(window.st ? st.name : '') + "' placeholder='yourname'><small class='pe-n'>2 to 20 letters, numbers, spaces, . _ -</small>") +
      fld('pe-bio', 'Bio', "<textarea id='pe-bio' maxlength='160' rows='3' placeholder='Tell people what you create'>" + E(prof.bio || '') + "</textarea><small class='pe-n' id='pe-bc'>0 / 160</small>") +
      fld('pe-co', 'Country', "<select id='pe-co'><option value=''>Prefer not to say</option>" + COUNTRIES.map(function (c) { return "<option" + (c === prof.country ? ' selected' : '') + ">" + c + "</option>"; }).join('') + "</select>") +
      "<h4 class='pe-h'>Contact &amp; sign-in</h4>" +
      (u ? fld('pe-em', 'Email', "<input id='pe-em' type='email' autocomplete='email' value='" + E(u.email || '') + "' placeholder='you@example.com'><small class='pe-n'>Changing it sends a confirmation link to the new address. It only switches once you tap that link.</small>") +
        fld('pe-ph2', 'Phone', "<input id='pe-ph2' value='" + E(u.phone ? '+' + String(u.phone).replace(/^\+/, '') : 'Not added') + "' disabled><small class='pe-n'>Phone sign-in is not available yet.</small>")
        : "<div class='pe-si'><p>Sign in to add or change your email and keep your profile on every device.</p><button class='btn' id='pe-in' type='button'>Sign in</button></div>") +
      "<h4 class='pe-h'>Social links</h4>" +
      NET.map(function (n) { return fld('pe-l-' + n.k, n.n, "<div class='pe-lk'><i style='background:" + n.c + "'>" + n.g + "</i><input id='pe-l-" + n.k + "' maxlength='120' autocapitalize='off' autocomplete='off' value='" + E(l[n.k] || '') + "' placeholder='" + E(n.ph) + "'></div>"); }).join('') +
      "<label class='pe-sw'><input type='checkbox' id='pe-sl'" + (prof.showLinks !== false ? ' checked' : '') + "><span>Show my social links on my public profile</span></label>" +
      "<p class='pe-err' id='pe-err' role='alert'></p><div class='pe-bar'><button class='btn' id='pe-save' type='button'>Save changes</button></div>" +
      "<h4 class='pe-h'>Danger zone</h4><button class='btn alt pe-dz' id='pe-del' type='button'>" + ic('trash', 16) + " Delete account &amp; data</button></div>";
    var bio = $('pe-bio'), bc = $('pe-bc'); function cnt() { bc.textContent = bio.value.length + ' / 160'; } bio.oninput = cnt; cnt();
    $('pe-ph').onclick = function () { $('pe-f').click(); };
    $('pe-f').onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) return toast('Choose an image file.');
      resizeImg(f, 320, function (blob, url) { pendingAv = { blob: blob, url: url }; document.querySelector('.pe-av .pavr').innerHTML = '<img class="pavi" src="' + url + '" alt="" width="92" height="92" style="object-fit:cover">'; });
    };
    $('pe-rm').onclick = function () { pendingAv = { remove: true }; document.querySelector('.pe-av .pavr').innerHTML = '<span class="pavi">' + E((nm().charAt(0) || 'Y').toUpperCase()) + '</span>'; };
    if ($('pe-in')) $('pe-in').onclick = function () { var b = document.querySelector('#hbg'); window.show('prof'); if (window.menu) menu('set'); };
    $('pe-save').onclick = saveEdit;
    $('pe-del').onclick = function () { if (window.menu) menu('set'); setTimeout(function () { var c = $('sclr'); c && c.scrollIntoView({ block: 'center' }); }, 200); };
  }
  function fld(id, label, inner) { return "<div class='pe-f'><label for='" + id + "'>" + label + "</label>" + inner + "</div>"; }
  function err(m) { var e = $('pe-err'); if (e) { e.textContent = m || ''; if (m) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  function saveEdit() {
    err(''); var dn = clean($('pe-dn').value, 30), hd = clean($('pe-hd').value, 20), bio = clean($('pe-bio').value, 160), co = $('pe-co').value;
    if (!/^[A-Za-z0-9_ .-]{2,20}$/.test(hd)) return err('Username must be 2 to 20 characters: letters, numbers, spaces, . _ -');
    var links = {}, bad = '';
    NET.forEach(function (n) { var v = $('pe-l-' + n.k).value.trim(); if (!v) return; var u = linkUrl(n, v); if (!u) { bad = bad || n.n; return; } links[n.k] = v; });
    if (bad) return err('Check your ' + bad + ' link. Use your username or the full address.');
    var u = me(), em = $('pe-em') ? $('pe-em').value.trim().toLowerCase() : '';
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return err('That email address does not look right.');
    var btn = $('pe-save'); btn.disabled = true; btn.textContent = 'Saving…';
    function done(msg) {
      prof.dn = dn; prof.bio = bio; prof.country = co; prof.links = links; prof.showLinks = $('pe-sl').checked;
      if (window.st) st.name = hd; try { localStorage.setItem('rw', JSON.stringify({ name: hd })); } catch (x) { }
      if (pendingAv) { if (pendingAv.remove) { delete prof.av; delete prof.avUrl; } else if (pendingAv.url && !prof.avUrl) prof.av = pendingAv.url; }
      save(); paintHeader(); drawerRefresh(); T('profile_saved', { bio: !!bio, links: Object.keys(links).length, country: !!co });
      toast(msg || 'Profile saved ✓'); window.show('prof', true); window.rProf();
    }
    var c = sb(); if (!c || !u) return done('Saved on this device ✓');
    var row = { handle: hd, display_name: dn || null, bio: bio || null, country: co || null, links: links, show_links: $('pe-sl').checked };
    function upload() {
      if (!pendingAv) return Promise.resolve();
      if (pendingAv.remove) { row.avatar_url = null; return Promise.resolve(); }
      var path = u.id + '/avatar.jpg';
      return c.storage.from('avatars').upload(path, pendingAv.blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '3600' }).then(function (r) {
        if (r.error) throw r.error; var pu = c.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now(); row.avatar_url = pu; prof.avUrl = pu;
      });
    }
    upload().then(function () { return c.from('profiles').update(row).eq('id', u.id); }).then(function (r) {
      if (r.error) throw r.error;
      var changed = em && em !== String(u.email || '').toLowerCase();
      if (!changed) return done();
      return c.auth.updateUser({ email: em }).then(function (x) { if (x.error) { done(); throw x.error; } done('Saved ✓ Check ' + em + ' for a confirmation link.'); });
    }).catch(function (e) {
      btn.disabled = false; btn.textContent = 'Save changes'; var m = (e && e.message) || '';
      err(/duplicate|unique/i.test(m) ? 'That username is taken. Try another one.' : /email/i.test(m) ? 'We could not change your email: ' + m : /bucket|storage|row-level/i.test(m) ? 'Your photo could not be uploaded. Try a smaller image.' : 'Could not save right now. Check your connection and try again.');
    });
  }

  /* ---------- public profile sheet ---------- */
  function viewProfile(uid) {
    var c = sb(); if (!c || !uid) return; T('profile_view');
    var d = window.rwSheet("<div class='pv'><div class='pv-l'>Loading…</div></div>");
    c.rpc('public_profile', { uid: uid }).then(function (r) {
      var p = r.data && (Array.isArray(r.data) ? r.data[0] : r.data), box = d.querySelector('.pv'); if (!box) return;
      if (!p) { box.innerHTML = "<p class='mu c'>This profile is not available.</p>"; return; }
      var nets = p.links && typeof p.links === 'object' ? NET.map(function (n) { return netChip(n.k, linkUrl(n, p.links[n.k])); }).join('') : '';
      var av = p.avatar_url ? "<img class='pavi' src='" + E(p.avatar_url) + "' alt='' width='84' height='84' style='object-fit:cover'>" : (window.rwAvatar ? "<img class='pavi' src='" + window.rwAvatar(uid || p.handle || 'r', 120) + "' alt='' width='84' height='84' style='object-fit:cover'>" : "<span class='pavi'>" + E(((p.handle || 'R').charAt(0)).toUpperCase()) + "</span>");
      var mineId = me() && me().id === uid;
      box.innerHTML = "<div class='pavr' style='--p:100;margin:0 auto 8px'>" + av + "</div><h3 class='pn'>" + E(p.display_name || p.handle || 'Creator') + (p.is_plus ? " <span class='pplus'>" + ic('crown', 12) + " Plus</span>" : '') + "</h3><p class='ph'>@" + E(String(p.handle || '').replace(/\s+/g, '').toLowerCase()) + (p.country ? ' · ' + E(p.country) : '') + "</p>" +
        (p.bio ? "<p class='pb2'>" + E(p.bio) + "</p>" : '') + (nets ? "<div class='pnets'>" + nets + "</div>" : '') +
        "<div class='pstats'><div><b>" + (p.challenges || 0) + "</b>Challenges</div><div><b id='pv-fl'>" + (p.followers || 0) + "</b>Followers</div><div><b>" + (p.following || 0) + "</b>Following</div></div>" +
        (mineId ? '' : "<button class='btn' id='pv-f'>＋ Follow</button>");
      if (!mineId && me()) c.from('follows').select('followee').eq('follower', me().id).eq('followee', uid).maybeSingle().then(function (x) { if (x.data && $('pv-f')) { $('pv-f').textContent = '✓ Following'; $('pv-f').dataset.on = 1; } });
      var f = $('pv-f'); if (f) f.onclick = function () {
        if (!me()) { toast('Sign in to follow creators.'); return; } var on = f.dataset.on === '1', n = $('pv-fl');
        (on ? c.from('follows').delete().eq('follower', me().id).eq('followee', uid) : c.from('follows').insert({ follower: me().id, followee: uid })).then(function (x) {
          if (x.error) return toast('Could not update. Try again.'); f.dataset.on = on ? '0' : '1'; f.textContent = on ? '＋ Follow' : '✓ Following'; n.textContent = Math.max(0, +n.textContent + (on ? -1 : 1));
        });
      };
    });
  }
  window.rwViewProfile = viewProfile;

  function shareProfile() {
    var url = (cfg().siteUrl && cfg().siteUrl.indexOf('__') < 0 ? cfg().siteUrl : location.origin + location.pathname) + (me() ? '?ref=' + me().id : ''), t = 'Join me on Reelwish: ' + nm() + ' is making challenge videos.';
    T('profile_share');
    if (navigator.share) navigator.share({ title: 'Reelwish', text: t, url: url }).catch(function () { });
    else if (navigator.clipboard) navigator.clipboard.writeText(t + ' ' + url).then(function () { toast('Link copied ✓'); }); else toast(url);
  }

  /* ---------- hamburger drawer ---------- */
  var FAQ = [
    ['How do I make a challenge video?', 'Tap the + button, pick a challenge, add a video (or a colour background), answer five short prompts, choose a template and export.'],
    ['Where is my video saved?', 'Videos are saved to your device when you export. Reelwish keeps the history and a poster in My Creations, but not the video file itself, so keep the download.'],
    ['What does Plus unlock?', 'Plus removes the watermark and unlocks more templates and higher quality.'],
    ['How do I sign in?', 'Enter your email in Settings and tap the magic link we send. No password needed.'],
    ['How do I change my email?', 'Open Profile, tap Edit profile, change the email and save. We send a confirmation link to the new address.'],
    ['How do I delete my account?', 'Settings has a Delete everything button. It removes your account, creations and uploaded photos.']
  ];
  var NEWS = [['🧑‍🎤', 'Full profiles', 'Photo, bio, country, email and social links including Facebook.'], ['☰', 'Menu', 'Everything in one place from the home screen.'], ['🎞️', 'My Creations gallery', 'Real posters, stats and a detail sheet.'], ['📚', 'Library', 'Illustrated shelves, Surprise me and live template previews.'], ['🔥', 'Streaks & social', 'Likes, comments, reposts, bookmarks and share cards.']];
  function row(a, icn, label, extra) { return "<button class='dr-r' data-a='" + a + "'><span class='dr-i'>" + ic(icn, 18) + "</span><span class='dr-t'>" + label + "</span>" + (extra || '') + "<span class='dr-c'>" + ic('chev', 14) + "</span></button>"; }
  function badge(n) { return n ? "<em class='dr-b'>" + n + "</em>" : ''; }
  function drawerHtml() {
    var u = me(), mineN = (typeof mine !== 'undefined') ? mine.length : 0, sk = streak(), unread = (document.querySelector('#bell .nb2,#bell i,#bell b') || {}).textContent || '';
    return "<div class='dr-bk' id='drbk'></div><aside class='dr-p' role='dialog' aria-modal='true' aria-label='Menu'><div class='dr-hd'>" +
      (u || prof.dn || prof.avUrl ? "<button class='dr-me' data-a='profile'>" + "<span class='pavr' style='--p:" + pct() + ";width:62px;height:62px'>" + avHtml('pavi', 56) + "</span><span class='dr-n'><b>" + E(prof.dn || nm()) + "</b><small>" + E(u ? (u.email || u.phone || '') : 'Local profile') + "</small><small class='dr-v'>View &amp; edit profile ›</small></span></button>"
        : "<div class='dr-cta'><b>Welcome to Reelwish ✦</b><small>Sign in to keep your creations and profile on every device.</small><button class='btn' data-a='signin'>Sign in or create account</button></div>") +
      "<button class='dr-x' id='drx' aria-label='Close menu'>✕</button></div>" +
      (sk ? "<div class='dr-st'>🔥 <b>" + sk + "-day streak</b><small>Make a video today to keep it going</small></div>" : '') +
      "<div class='dr-sc'><h5>Explore</h5>" + row('home', 'home', 'Home') + row('chal', 'grid', 'Challenges library') + row('mine', 'film', 'My Creations', badge(mineN)) + row('saved', 'bookmark', 'Saved challenges') + row('fav', 'heart', 'Favorites') +
      "<h5>Community</h5>" + row('feed', 'users', 'Community feed') + row('notif', 'bell', 'Notifications') + row('streak', 'flame', 'My streak') + row('invite', 'share', 'Invite friends') +
      "<h5>Account</h5>" + row('profile', 'user', 'My profile') + row('edit', 'edit', 'Edit profile') + row('plus', 'crown', 'Reelwish Plus', plusActive() ? "<em class='dr-b ok'>Active</em>" : "<em class='dr-b'>Upgrade</em>") + row('set', 'gear', 'Settings') + row('recs', 'sparkle', 'Suggestions & privacy') +
      (window.rwCanInstall && rwCanInstall() ? row('install', 'dl', 'Install the app') : '') +
      "<h5>Help</h5>" + row('faq', 'help', 'Help & FAQ') + row('contact', 'mail', 'Contact support') + row('report', 'flag', 'Report a problem') + row('new', 'bulb', "What's new") +
      "<h5>About</h5>" + row('about', 'info', 'About Reelwish') + row('privacy', 'shield', 'Privacy policy') + row('terms', 'doc', 'Terms of use') +
      (u ? "<button class='dr-r dr-out' data-a='out'><span class='dr-i'>" + ic('out', 18) + "</span><span class='dr-t'>Sign out</span></button>" : '') +
      "<p class='dr-ft'>Reelwish ✦ v" + VERSION + "<br>Made for creators</p></div></aside>";
  }
  var drawer;
  function openDrawer() {
    closeDrawer(true); drawer = document.createElement('div'); drawer.id = 'drw'; drawer.innerHTML = drawerHtml(); document.body.appendChild(drawer);
    requestAnimationFrame(function () { drawer.classList.add('open'); }); T('menu_open');
    var h = $('hbg'); h && h.setAttribute('aria-expanded', 'true');
    var sx = null; drawer.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    drawer.addEventListener('touchend', function (e) { if (sx != null && e.changedTouches[0].clientX - sx < -60) closeDrawer(); sx = null; }, { passive: true });
    var f = drawer.querySelector('.dr-x'); f && f.focus();
  }
  function closeDrawer(now) { var d = drawer; if (!d) return; drawer = null; d.classList.remove('open'); var h = $('hbg'); h && h.setAttribute('aria-expanded', 'false'); if (now) d.remove(); else setTimeout(function () { d.remove(); }, 260); }
  function drawerRefresh() { if (drawer) { var p = drawer.querySelector('.dr-sc'); } }
  function go(fn) { closeDrawer(); setTimeout(fn, 120); }
  function supportMail(subject) {
    var to = cfg().supportEmail;
    if (to) { location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent('\n\n---\nReelwish v' + VERSION + '\n' + navigator.userAgent); return; }
    var d = window.rwSheet("<div class='pv'><h3 class='pn'>" + E(subject) + "</h3><p class='mu c'>Tell us what happened or what you would love to see.</p><textarea id='fb-t' rows='5' maxlength='800' class='fbt' placeholder='Your message'></textarea><button class='btn' id='fb-s'>Send</button></div>");
    d.querySelector('#fb-s').onclick = function () { var v = clean(d.querySelector('#fb-t').value, 800); if (v.length < 5) return toast('Write a little more first.'); T('feedback', { kind: subject, msg: v, v: VERSION }); toast('Thanks! We read every message ✓'); d._close(); };
  }
  function faqSheet() {
    window.rwSheet("<div class='pv fq'><h3 class='pn'>Help &amp; FAQ</h3>" + FAQ.map(function (q) { return "<details><summary>" + E(q[0]) + "</summary><p>" + E(q[1]) + "</p></details>"; }).join('') + "<button class='btn alt' id='fq-c'>Still stuck? Contact support</button></div>").querySelector('#fq-c').onclick = function () { supportMail('Reelwish help'); };
  }
  function newsSheet() { window.rwSheet("<div class='pv fq'><h3 class='pn'>What's new ✦</h3><p class='mu c'>Version " + VERSION + "</p>" + NEWS.map(function (n) { return "<div class='nw'><i>" + n[0] + "</i><span><b>" + E(n[1]) + "</b><small>" + E(n[2]) + "</small></span></div>"; }).join('') + "</div>"); }
  function aboutSheet() { window.rwSheet("<div class='pv fq'><h3 class='pn'>Reelwish ✦</h3><p class='mu c'>Turn one video and five answers into a challenge you can share. Version " + VERSION + ".</p><p class='mu c'>Made for creators. Your videos stay on your device unless you choose to publish.</p></div>"); }
  function openLegal(f) { window.open('./' + f, '_blank', 'noopener'); }
  var ACT = {
    home: function () { tab('home'); }, chal: function () { $('cht') && ($('cht').textContent = 'Challenges'); tab('chal'); }, mine: function () { tab('mine'); },
    saved: function () { menu('saved'); }, fav: function () { menu('fav'); }, set: function () { menu('set'); },
    feed: function () { tab('home'); setTimeout(function () { var c = $('comm'); c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); },
    notif: function () { tab('home'); setTimeout(function () { var b = $('bell'); if (b) b.click(); else toast('Sign in to see notifications.'); }, 250); },
    streak: function () { tab('home'); setTimeout(function () { var b = $('strk'); if (b) b.click(); else toast('Make a video to start your streak.'); }, 250); },
    invite: shareProfile, profile: function () { tab('prof'); }, edit: function () { openEdit(); },
    plus: function () { tab('prof'); setTimeout(function () { var p = $('pplus'); p && p.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (p) { p.classList.add('flash'); setTimeout(function () { p.classList.remove('flash'); }, 1400); } }, 250); },
    recs: function () { window.rwRecInfo ? rwRecInfo() : menu('set'); },
    install: function () { window.rwInstallOpen ? rwInstallOpen() : menu('set'); }, signin: function () { menu('set'); },
    faq: faqSheet, contact: function () { supportMail('Reelwish support'); }, report: function () { supportMail('Reelwish problem report'); }, new: newsSheet, about: aboutSheet,
    privacy: function () { openLegal('privacy.html'); }, terms: function () { openLegal('terms.html'); },
    out: function () { var c = sb(); if (c) c.auth.signOut().then(function () { toast('Signed out'); window.rProf(); }); }
  };

  /* ---------- ask guests to sign in ---------- */
  var asked = false, REASONS = {
    like: 'Sign in to like, comment, repost and save challenges.', publish: 'Sign in to publish your challenge to the community.', follow: 'Sign in to follow creators and see their new challenges.',
    notif: 'Sign in to see who liked and commented on your challenges.', save: 'Sign in to keep your creations and streak safe on every device.', visit: 'Sign in to sync your creations and join the community.', plus: 'Sign in so Plus is tied to your account.'
  };
  window.rwAskSignIn = function (why, force) {
    if (me() || !RWc().enabled) return false;
    if (window.exporting && !force) return false;
    var u = $('socs'); if (u && !force) return false;
    asked = true; try { localStorage.setItem('rw_ask', String(Date.now())); } catch (x) { }
    var d = window.rwSheet("<div class='pv ask'><div class='ask-i'>" + ic('user', 26) + "</div><h3 class='pn'>Want to sign in?</h3><p class='mu c'>" + E(REASONS[why] || REASONS.visit) + "</p><button class='btn' id='ask-in'>Sign in or create account</button><button class='lnk' id='ask-no'>Not now</button></div>");
    d.querySelector('#ask-in').onclick = function () { d._close(); setTimeout(function () { window.show('auth'); }, 230); };
    d.querySelector('#ask-no').onclick = function () { d._close(); };
    T('signin_ask', { why: why || 'visit' }); return true;
  };
  function guestTimer() {
    if (me() || !RWc().enabled) return;
    var last = 0; try { last = +localStorage.getItem('rw_ask') || 0; } catch (x) { }
    if (asked || Date.now() - last < 3 * 864e5) return;
    var w = setInterval(function () {
      if (me()) return clearInterval(w);
      var inst = $('inst'); if (typeof cur !== 'undefined' && cur === 'home' && !document.querySelector('.gate') && !(inst && !inst.classList.contains('hide'))) { clearInterval(w); window.rwAskSignIn('visit'); }
    }, 3000); setTimeout(function () { clearInterval(w); }, 90000);
  }
  if (window.rwTrack) { var _tr = window.rwTrack; window.rwTrack = function (e, p) { _tr(e, p); if (e === 'export_done' && !me() && !asked) setTimeout(function () { if (!document.querySelector('#socs')) window.rwAskSignIn('save'); }, 3500); }; }
  setTimeout(function () { RWc().ready && RWc().ready.then(function () { setTimeout(guestTimer, 9000); }); }, 500);

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if (t.closest('#hbg')) return openDrawer();
    if (t.closest('#drbk') || t.closest('#drx')) return closeDrawer();
    if (b = t.closest('#drw [data-a]')) { var a = ACT[b.dataset.a]; if (a) go(a); return; }
    if (t.closest('#pedit') || t.closest('#pcomp')) return openEdit();
    if (t.closest('#pcam')) return openEdit();
    if (t.closest('#pprev')) { var u = me(); if (u) return viewProfile(u.id); return toast('Sign in to preview your public profile.'); }
    if (t.closest('#pshr')) return shareProfile();
    if (t.closest('#pmenu')) return openDrawer();
    if (b = t.closest('[data-u]')) { var id = b.dataset.u; if (id) return viewProfile(id); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer) closeDrawer(); });

  // legacy settings "Your name" field must keep the profile store in step
  var _menu = window.menu;
  /* ---------- install hamburger + styles ---------- */
  function mountBtn() {
    var hd = document.querySelector('#home .hd'); if (!hd || $('hbg')) return;
    var b = document.createElement('button'); b.id = 'hbg'; b.className = 'hbg'; b.setAttribute('aria-label', 'Open menu'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h11M4 17h16"/></svg>'; hd.insertBefore(b, hd.firstChild);
  }
  var css = ".aperks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0 12px}.aperks>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 8px;text-align:center}.aperks i{display:grid;place-items:center;width:36px;height:36px;margin:0 auto 6px;border-radius:12px;background:rgba(124,92,255,.15);color:var(--lav)}.aperks b{display:block;font-size:14px}.aperks small{display:block;color:var(--mut);font-size:11px;line-height:1.3;margin-top:2px}#askip{display:block;width:100%;margin:6px 0 0}.afoot{text-align:center;color:var(--mut);font-size:12px;margin:12px 0 4px}.ask-i{width:56px;height:56px;border-radius:18px;margin:0 auto 8px;display:grid;place-items:center;background:linear-gradient(135deg,#ff2f92,#7c5cff);color:#fff}.ask .lnk{display:block;margin:10px auto 0}#home .hd{display:flex;align-items:center;gap:8px;padding-top:4px}#home .hd .logo{font-size:30px;line-height:1;margin-right:auto;white-space:nowrap}#home .hd .logo i{font-size:13px}#home .hd .bell,#home .hd .strk{margin:0;height:38px;min-width:38px;border-radius:13px;background:var(--card);border:1px solid var(--line);color:var(--ink);display:inline-grid;place-items:center;padding:0;transition:transform .15s,background .2s}#home .hd .bell:active,#home .hd .strk:active{transform:scale(.92)}#home .hd .bell.has{color:var(--pink);border-color:var(--pink)}#home .hd .bell span{top:-5px;right:-5px;min-width:17px;height:17px;font-size:10px}#home .hd .strk{display:inline-flex;gap:5px;padding:0 11px;font:800 14px Inter,system-ui,sans-serif;color:var(--mut)}#home .hd .strk svg .fl{fill:var(--line)}#home .hd .strk.on{background:linear-gradient(135deg,rgba(255,122,69,.2),rgba(255,47,109,.2));border-color:#ff7a45;color:var(--ink)}#home .hd .strk.on svg .fl{fill:url(#fgr)}#home .hd .strk.on:not(.done) svg{animation:fpulse 1.8s ease-in-out infinite}@keyframes fpulse{50%{transform:scale(1.18)}}.hbg{width:40px;height:40px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;margin-right:10px;flex:none;transition:transform .15s}.hbg:active{transform:scale(.92)}#home .hd{align-items:center}#home .hd .logo{margin-right:auto}" +
    ".pcov{height:150px;background-size:cover;background-position:center;position:relative;border-radius:0 0 28px 28px;margin:-8px -16px 0}.pcov:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,0) 40%,rgba(0,0,0,.2))}.pc-b{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:14px;z-index:2;background:rgba(0,0,0,.35)!important;color:#fff!important;border:0!important;border-radius:14px;width:40px;height:40px;display:grid;place-items:center;backdrop-filter:blur(8px)}.pc-l{right:auto;left:14px}" +
    ".pwrap{text-align:center;margin-top:-52px;position:relative;z-index:3}.pavw{position:relative;width:104px;margin:0 auto}.pavr{--p:0;display:inline-grid;place-items:center;width:104px;height:104px;border-radius:50%;padding:4px;background:conic-gradient(#ff2f92 calc(var(--p)*1%),var(--line) 0);box-sizing:border-box}.pavr .pavi{width:100%;height:100%;border-radius:50%;border:3px solid var(--bg);box-sizing:border-box;object-fit:cover;display:grid;place-items:center;background:linear-gradient(135deg,#ff2f92,#8b5cf6);color:#fff;font:800 34px Inter,system-ui,sans-serif}" +
    ".pcam{position:absolute;right:0;bottom:2px;width:32px;height:32px;border-radius:50%;border:3px solid var(--bg);background:var(--lav);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}" +
    ".pn{margin:8px 0 0;font-size:22px}.pplus{display:inline-flex;align-items:center;gap:3px;font-size:11px;background:linear-gradient(135deg,#ffb020,#ff4f87);color:#fff;padding:2px 8px;border-radius:99px;vertical-align:middle}.ph{margin:2px 0 0;color:var(--mut);font-size:14px}.pb2{margin:10px auto 0;max-width:320px;font-size:14px;line-height:1.4}.pb2.mu{color:var(--mut)}" +
    ".pnets{display:flex;gap:8px;justify-content:center;margin:12px 0 0;flex-wrap:wrap}.pnet{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:#fff;text-decoration:none;font:800 14px Inter,system-ui,sans-serif;transition:transform .15s}.pnet:active{transform:scale(.9)}.pnet b{font-weight:800}" +
    ".pbtns{display:flex;gap:8px;margin:16px 0 0}.pbtns .btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;margin:0;padding:12px 8px}.pbtns .pshr{flex:0 0 48px}" +
    ".pstats{display:flex;gap:6px;margin:16px 0}.pstats>div{flex:1;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 4px;font-size:11px;color:var(--mut)}.pstats b{display:block;font-size:18px;color:var(--ink)}" +
    ".pcomp{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:linear-gradient(135deg,rgba(255,47,146,.14),rgba(124,92,255,.16));border:1px solid var(--line);border-radius:18px;padding:12px 14px;margin-bottom:10px;color:var(--ink);font:inherit;cursor:pointer}.pcomp span:nth-child(2){flex:1}.pcomp small{display:block;color:var(--mut);font-size:12px}" +
    ".mem.flash{animation:pflash .7s 2}@keyframes pflash{50%{transform:scale(1.03);box-shadow:0 0 0 4px rgba(255,79,135,.4)}}" +
    ".pbadges{display:flex;gap:8px;overflow-x:auto;margin:10px 0 16px;padding-bottom:4px;scrollbar-width:none}.pbd{flex:0 0 72px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:8px 4px;opacity:.45;filter:grayscale(1)}.pbd.on{opacity:1;filter:none}.pbd i{display:block;font-style:normal;font-size:24px}.pbd small{font-size:10px;color:var(--mut)}" +
    ".prow{color:var(--ink)!important}.prow .pri{width:34px;height:34px;border-radius:11px;background:rgba(124,92,255,.14);color:var(--lav);display:grid;place-items:center;flex:none}.prow .prc{display:flex;align-items:center;gap:6px;color:var(--mut);margin-left:auto}" +
    ".pe{padding:4px 0 90px}.pe-av{text-align:center;margin-bottom:8px}.pe-av .pavr{margin-bottom:8px}.pe-av .btn{display:inline-flex;gap:6px;align-items:center;margin:0 4px}.pe-h{margin:20px 0 8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}.pe-f{margin-bottom:12px}.pe-f label{display:block;font-size:13px;font-weight:700;margin-bottom:5px}" +
    ".pe-f input:not([type=checkbox]),.pe-f textarea,.pe-f select{width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;font:500 15px Inter,system-ui,sans-serif}.pe-f input:disabled{opacity:.6}.pe-f textarea{resize:none}.pe-n{display:block;color:var(--mut);font-size:12px;margin-top:4px}" +
    ".pe-lk{display:flex;gap:8px;align-items:center}.pe-lk i{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;font:800 13px Inter,system-ui,sans-serif;font-style:normal}.pe-sw{display:flex;gap:10px;align-items:center;font-size:14px;margin:8px 0}.pe-err{color:#e5334d;font-weight:700;font-size:14px;min-height:20px}.pe-bar{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:5}.pe-bar .btn{width:100%;box-shadow:0 8px 24px rgba(0,0,0,.25)}.pe-dz{width:100%;color:#e5334d;display:flex;gap:6px;align-items:center;justify-content:center}.pe-si{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;text-align:center}" +
    ".pv{padding:6px 2px 10px;text-align:center}.pv .btn{width:100%;margin-top:12px}.pv-l{padding:30px;color:var(--mut)}.fbt{width:100%;box-sizing:border-box;background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:14px;padding:12px;font:500 15px Inter,system-ui,sans-serif;resize:none}.fq{text-align:left}.fq .pn,.fq .mu{text-align:center}.fq details{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-top:8px}.fq summary{font-weight:700;cursor:pointer}.fq details p{margin:8px 0 0;color:var(--mut);font-size:14px;line-height:1.45}.nw{display:flex;gap:12px;align-items:flex-start;margin-top:12px}.nw i{font-style:normal;font-size:24px;width:40px;height:40px;border-radius:12px;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;flex:none}.nw small{display:block;color:var(--mut);font-size:13px}" +
    "#drw{position:fixed;inset:0;z-index:950}.dr-bk{position:absolute;inset:0;background:rgba(10,0,20,.55);opacity:0;transition:opacity .25s;backdrop-filter:blur(2px)}#drw.open .dr-bk{opacity:1}.dr-p{position:absolute;top:0;bottom:0;left:0;width:min(86vw,360px);background:var(--bg);color:var(--ink);transform:translateX(-102%);transition:transform .28s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;box-shadow:12px 0 40px rgba(0,0,0,.35);border-radius:0 26px 26px 0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}#drw.open .dr-p{transform:none}" +
    ".dr-hd{position:relative;padding:18px 16px 14px;background:linear-gradient(135deg,rgba(255,47,146,.2),rgba(124,92,255,.22));border-radius:0 26px 0 0}.dr-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.18);color:var(--ink);cursor:pointer}.dr-me{display:flex;align-items:center;gap:12px;background:none;border:0;color:var(--ink);text-align:left;font:inherit;cursor:pointer;padding:0;max-width:calc(100% - 40px)}.dr-n{display:flex;flex-direction:column;min-width:0}.dr-n b{font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-n small{color:var(--mut);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-v{color:var(--lav)!important;font-weight:700;margin-top:2px}" +
    ".dr-cta{padding-right:36px}.dr-cta b{font-size:17px}.dr-cta small{display:block;color:var(--mut);margin:4px 0 10px;font-size:13px}.dr-cta .btn{width:100%;margin:0}.dr-st{margin:12px 14px 0;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,#ff8a3d,#ff2f92);color:#fff;font-size:14px}.dr-st small{display:block;opacity:.9;font-size:12px}" +
    ".dr-sc{flex:1;overflow-y:auto;padding:4px 10px 18px;-webkit-overflow-scrolling:touch}.dr-sc h5{margin:16px 8px 6px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut)}.dr-r{display:flex;align-items:center;gap:12px;width:100%;background:none;border:0;border-radius:14px;padding:9px 8px;color:var(--ink);font:600 15px Inter,system-ui,sans-serif;text-align:left;cursor:pointer;transition:background .15s}.dr-r:hover,.dr-r:active{background:var(--card)}.dr-i{width:34px;height:34px;border-radius:11px;background:rgba(124,92,255,.13);color:var(--lav);display:grid;place-items:center;flex:none}.dr-t{flex:1}.dr-c{color:var(--mut);display:flex}.dr-b{font-style:normal;font-size:11px;font-weight:800;background:var(--pink);color:#fff;border-radius:99px;padding:2px 8px}.dr-b.ok{background:#17b26a}.dr-out .dr-i{background:rgba(229,51,77,.12);color:#e5334d}.dr-out{margin-top:10px;color:#e5334d}.dr-ft{text-align:center;color:var(--mut);font-size:12px;margin:18px 0 0;line-height:1.5}" +
    "@media (prefers-reduced-motion:reduce){.dr-p,.dr-bk{transition:none}}";
  function init() {
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    mountBtn(); paintHeader();
    var rh = window.rHome; if (rh && !rh._p) { window.rHome = function () { var r = rh.apply(this, arguments); mountBtn(); paintHeader(); return r; }; window.rHome._p = 1; }
    RWc().ready && RWc().ready.then(function () { window.rwDrawBell && rwDrawBell(); });
  if (me()) pullRemote();
    if (prof.dn && window.st && st.name === 'you' && prof.handle) st.name = prof.handle;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
