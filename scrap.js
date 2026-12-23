/* Reelwish collage templates ("Moodboard" and its siblings).
   Everything is drawn in code on the device: torn paper, grid paper, tape, flowers, hearts, frames. No image files, no downloads,
   so it works offline and nothing is copied from anyone's artwork. The creator's own video plays inside the frames.
   To add a look: add a theme to TH and a TM/DR entry at the bottom (see "Moodboard"). */
(function () {
  'use strict';
  if (typeof TM === 'undefined' || typeof DR === 'undefined') return;

  /* ---------- tiny helpers ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var HAND = (typeof CV !== 'undefined' ? CV : 'Caveat,Segoe Script,cursive'), SANS = 'Bricolage Grotesque, system-ui, sans-serif';

  /* a torn-edged rectangle path: ragged top/bottom, slightly wobbly sides */
  function tornPath(c, x, y, w, h, R, amp) {
    c.beginPath(); var xx, yy, s = 9;
    c.moveTo(x, y + (R() - .5) * amp);
    for (xx = x + s; xx < x + w; xx += s + R() * 8) c.lineTo(xx, y + (R() - .5) * amp);
    c.lineTo(x + w, y + (R() - .5) * amp * .6);
    for (yy = y + s; yy < y + h; yy += s * 2 + R() * 10) c.lineTo(x + w + (R() - .5) * amp * .5, yy);
    c.lineTo(x + w, y + h + (R() - .5) * amp);
    for (xx = x + w - s; xx > x; xx -= s + R() * 8) c.lineTo(xx, y + h + (R() - .5) * amp);
    c.lineTo(x, y + h + (R() - .5) * amp * .6);
    for (yy = y + h - s; yy > y; yy -= s * 2 + R() * 10) c.lineTo(x + (R() - .5) * amp * .5, yy);
    c.closePath();
  }
  /* torn paper: a pale ragged edge underneath, the paper on top, a soft shadow */
  function paper(c, x, y, w, h, seed, col, o) {
    o = o || {}; var R = rng(seed), amp = o.amp || 7;
    c.save();
    if (!o.flat) { c.shadowColor = 'rgba(70,45,25,.28)'; c.shadowBlur = 9; c.shadowOffsetY = 3; }
    tornPath(c, x - 2, y - 2, w + 4, h + 4, R, amp + 2); c.fillStyle = o.edge || '#fffaf0'; c.fill();
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    tornPath(c, x, y, w, h, R, amp); c.fillStyle = col; c.fill();
    if (o.grid) { c.save(); c.clip(); c.strokeStyle = o.gridCol || 'rgba(120,90,70,.16)'; c.lineWidth = 1; for (var gx = x - (x % 18); gx < x + w; gx += 18) { c.beginPath(); c.moveTo(gx, y - 6); c.lineTo(gx, y + h + 6); c.stroke(); } for (var gy = y - (y % 18); gy < y + h; gy += 18) { c.beginPath(); c.moveTo(x - 6, gy); c.lineTo(x + w + 6, gy); c.stroke(); } c.restore(); }
    c.restore();
  }
  function tape(c, x, y, w, h, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col || 'rgba(235,205,150,.82)';
    c.beginPath(); c.moveTo(-w / 2, -h / 2); for (var i = 0; i <= 4; i++) c.lineTo(-w / 2 - 3 + (i % 2) * 6, -h / 2 + h * i / 4); c.lineTo(w / 2, h / 2);
    for (i = 4; i >= 0; i--) c.lineTo(w / 2 + 3 - (i % 2) * 6, -h / 2 + h * i / 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w / 2 + 4, -h / 2 + 3, w - 8, 3); c.restore();
  }
  function heart(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-18, -4, -10, -18, 0, -8); c.bezierCurveTo(10, -18, 18, -4, 0, 8); c.closePath(); c.restore();
  }
  function stickerHeart(c, x, y, s, rot) { c.save(); heart(c, x, y, s, rot); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 4; c.fill(); c.shadowBlur = 0; c.lineWidth = 2.4; c.strokeStyle = '#2a211c'; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  function flower(c, x, y, r, petal, mid, n) {
    c.save(); c.translate(x, y); n = n || 6; for (var i = 0; i < n; i++) { c.save(); c.rotate(i / n * Math.PI * 2); c.beginPath(); c.ellipse(0, -r * .62, r * .34, r * .62, 0, 0, 7); c.fillStyle = petal; c.globalAlpha = .93; c.fill(); c.restore(); }
    c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, r * .26, 0, 7); c.fillStyle = mid; c.fill(); c.restore();
  }
  function sprig(c, x, y, len, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -len / 2, 0, -len); c.stroke();
    for (var i = 1; i < 8; i++) { var yy = -len * i / 8.5, s = 1 - i / 11; [-1, 1].forEach(function (d) { c.save(); c.translate(0, yy); c.rotate(d * 0.9); c.beginPath(); c.ellipse(d * 9 * s, 0, 11 * s, 4.2 * s, 0, 0, 7); c.fillStyle = col; c.globalAlpha = .9; c.fill(); c.restore(); }); }
    c.restore();
  }
  function clip(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = '#9a9a9a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -18); c.arc(6, -18, 6, Math.PI, 0); c.lineTo(12, 22); c.arc(18, 22, 6, Math.PI, 0, true); c.lineTo(24, -26); c.stroke(); c.restore(); }
  function sparkle(c, x, y, r, col) { c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(0, 0, r, 0); c.quadraticCurveTo(0, 0, 0, r); c.quadraticCurveTo(0, 0, -r, 0); c.quadraticCurveTo(0, 0, 0, -r); c.fill(); c.restore(); }
  function speckle(c, w, h, seed, n) { var R = rng(seed); for (var i = 0; i < n; i++) { c.fillStyle = R() < .5 ? 'rgba(90,60,30,.05)' : 'rgba(255,255,255,.07)'; var s = 1 + R() * 1.6; c.fillRect(R() * w, R() * h, s, s); } }
  function news(c, x, y, w, h, seed) { var R = rng(seed); c.fillStyle = 'rgba(70,55,45,.30)'; for (var yy = y; yy < y + h; yy += 7) { var xx = x; while (xx < x + w - 10) { var l = 8 + R() * 26; c.fillRect(xx, yy, Math.min(l, x + w - xx), 2); xx += l + 4; } } }

  /* ---------- the video windows ---------- */
  function videoIn(c, w, h, zoom, fx, fy) {   // draws the creator's video (or a soft fallback) filling a w x h window centred on 0,0
    c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
    var el = window.V, ok = window.st && st.hasV && el && el.videoWidth;
    if (ok) { var vw = el.videoWidth, vh = el.videoHeight, s = Math.max(w / vw, h / vh) * (zoom || 1); c.drawImage(el, -vw * s / 2 + (fx || 0) * w, -vh * s / 2 + (fy || 0) * h, vw * s, vh * s); }
    else { var g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#d9b99b'); g.addColorStop(1, '#8c6a52'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
  }
  function heartClip(c, w, h) { c.beginPath(); c.moveTo(0, h * .46); c.bezierCurveTo(-w * .62, -h * .08, -w * .36, -h * .62, 0, -h * .26); c.bezierCurveTo(w * .36, -h * .62, w * .62, -h * .08, 0, h * .46); c.closePath(); }

  /* ---------- themes: only colours and which doodles appear ---------- */
  var TH = {
    mood: { bg: '#e9dac6', grid: 'rgba(150,110,80,.20)', sheets: ['#fbf8f2', '#c9a574', '#bdbab3', '#fbf8f2'], note: '#fdfcf8', ink: '#352a22', soft: '#8a6a52', tape: ['rgba(235,205,150,.85)', 'rgba(244,190,190,.8)', 'rgba(190,215,200,.85)'], petal: ['#e6a92e', '#dcc6ea'], leaf: '#587a48', card: ['#fdfcf8', '#e9d3ad', '#fdfcf8', '#f1e3cf', '#fdfcf8'] }
  };
  var CACHE = {};
  /* the static paper layers are drawn once at 2x and reused every frame */
  function layers(th) {
    var key = th.bg; if (CACHE[key]) return CACHE[key];
    var S = 2, base = document.createElement('canvas'), top = document.createElement('canvas'), desk = document.createElement('canvas'); base.width = top.width = desk.width = 540 * S; base.height = top.height = desk.height = 960 * S;
    var b = base.getContext('2d'), t = top.getContext('2d'), d = desk.getContext('2d'); b.scale(S, S); t.scale(S, S); d.scale(S, S);
    /* base: grid desk, torn sheets, newspaper corner */
    d.fillStyle = th.bg; d.fillRect(0, 0, 540, 960);
    d.strokeStyle = th.grid; d.lineWidth = 1; for (var gx = 0; gx < 540; gx += 26) { d.beginPath(); d.moveTo(gx + .5, 0); d.lineTo(gx + .5, 960); d.stroke(); } for (var gy = 0; gy < 960; gy += 26) { d.beginPath(); d.moveTo(0, gy + .5); d.lineTo(540, gy + .5); d.stroke(); } speckle(d, 540, 960, 9, 1800);
    paper(b, -20, 150, 330, 190, 11, th.sheets[0], { amp: 12, flat: true }); paper(b, 250, 80, 330, 130, 12, th.sheets[3], { amp: 12 });
    paper(b, 40, 300, 460, 150, 13, th.sheets[2], { amp: 10 }); paper(b, 330, 330, 240, 250, 14, th.sheets[1], { amp: 9 });
    paper(b, -30, 470, 570, 520, 15, th.sheets[0], { amp: 14 });
    news(b, 400, 6, 140, 62, 5); b.fillStyle = 'rgba(70,55,45,.25)'; b.fillRect(400, 12, 90, 5);
    speckle(b, 540, 960, 21, 1200);
    /* top: frames (with transparent windows), tape, stickers */
    FRAMES.forEach(function (f) {
      t.save(); t.translate(f.x, f.y); t.rotate(f.r);
      t.shadowColor = 'rgba(60,40,25,.35)'; t.shadowBlur = 12; t.shadowOffsetY = 5; t.fillStyle = '#fffdf8';
      t.beginPath(); t.rect(-f.w / 2, -f.h / 2, f.w, f.h);
      if (f.heart) { /* kraft backing with a heart-shaped window */ t.fillStyle = '#d4b27d'; t.fill(); t.shadowColor = 'transparent'; t.shadowBlur = 0; t.shadowOffsetY = 0; }
      else { t.rect(f.wx - f.ww / 2, f.wy - f.wh / 2, f.ww, f.wh); t.fill('evenodd'); t.shadowColor = 'transparent'; t.shadowBlur = 0; t.shadowOffsetY = 0; }
      if (f.heart) { /* punch the heart out: draw the paper with destination-out */ t.save(); t.globalCompositeOperation = 'destination-out'; t.translate(f.wx, f.wy); heartClip(t, f.ww, f.wh); t.fill(); t.restore(); t.save(); t.translate(f.wx, f.wy); heartClip(t, f.ww, f.wh); t.lineWidth = 3; t.strokeStyle = 'rgba(255,250,235,.9)'; t.stroke(); t.restore(); }
      t.restore();
    });
    tape(t, 150, 168, 70, 22, -.35, th.tape[0]); tape(t, 400, 190, 64, 20, .5, th.tape[1]); tape(t, 396, 372, 60, 20, -.4, th.tape[2]);
    stickerHeart(t, 262, 196, 1.1, -.2); stickerHeart(t, 292, 168, .8, .3); stickerHeart(t, 240, 168, .65, -.4);
    flower(t, 280, 510, 24, th.petal[0], '#7a4a1a', 7); flower(t, 14, 480, 22, th.petal[1], '#e6c34a', 6);
    sprig(t, 40, 560, 70, -.3, th.leaf); sprig(t, 518, 590, 54, .4, th.leaf);
    sparkle(t, 500, 150, 11, '#fff'); sparkle(t, 30, 190, 8, '#fff');
    speckle(t, 540, 960, 33, 900);
    return (CACHE[key] = { base: base, top: top, desk: desk });
  }
  /* position of the frames on a 540x960 canvas: x,y = centre; w,h = outer; wx,wy,ww,wh = window (relative to centre) */
  var FRAMES = [
    { x: 152, y: 352, w: 250, h: 332, r: -.05, wx: 0, wy: -14, ww: 226, wh: 276, z: 1, fx: 0, fy: 0 },
    { x: 400, y: 260, w: 206, h: 150, r: .07, wx: 0, wy: 0, ww: 188, wh: 132, z: 1.5, fx: 0, fy: -.04 },
    { x: 404, y: 440, w: 196, h: 190, r: -.06, wx: 0, wy: 0, ww: 150, wh: 140, heart: 1, z: 1.9, fx: 0, fy: .02 }
  ];
  function drawFrames(c, p) {
    FRAMES.forEach(function (f, k) {
      var a = Math.min(1, Math.max(0, (p - k * .12) / .5)); if (a <= 0) return; var e = 1 - Math.pow(1 - a, 3);
      c.save(); c.globalAlpha = a; c.translate(f.x, f.y - (1 - e) * 30); c.rotate(f.r + (1 - e) * (k % 2 ? .08 : -.08)); c.scale(.94 + .06 * e, .94 + .06 * e); c.translate(f.wx, f.wy);
      if (f.heart) { heartClip(c, f.ww, f.wh); c.clip(); }
      videoIn(c, f.ww, f.wh, f.z, f.fx, f.fy); c.restore();
    });
  }

  /* ---------- the template ---------- */
  var CARDW = 468, CARDX = 36, CARDY0 = 548, CARDEND = 934;
  function eo3(x) { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); }
  function scrap(th) {
    return function (c, i, r, n) {
      var L = layers(th);
      if (i === 0) {   // collage assembles once, then stays
        var p = eo3(r / .6), zz = window.rwZ || 1; c.save(); c.globalAlpha = Math.min(1, r / .35);
        c.save(); c.translate(W / 2, H * .46); c.scale(1 / zz, 1 / zz); c.translate(-W / 2, -H * .46); c.drawImage(L.desk, 0, 0, 540, 960); c.restore();   // the desk always fills the whole screen
        c.drawImage(L.base, 0, 0, 540, 960); c.restore(); drawFrames(c, r / .6);
        c.save(); c.globalAlpha = p; c.drawImage(L.top, 0, 0, 540, 960); c.restore();
        /* title note: grid paper, punched holes, paper clip */
        var tp = eo3((r - .15) / .5); c.save(); c.globalAlpha = tp; c.translate(270, 82 - (1 - tp) * 24); c.rotate(-.025);
        paper(c, -236, -52, 472, 104, 77, th.note, { grid: 1, amp: 5 });
        c.fillStyle = th.bg; [-24, 0, 24].forEach(function (d) { c.beginPath(); c.arc(-212, d, 6, 0, 7); c.fill(); });
        clip(c, 190, -52, .15);
        c.textAlign = 'left'; c.fillStyle = th.ink; var t = st.ch.n; var s = 50; do { c.font = '700 ' + s + 'px ' + HAND; s -= 2; } while (c.measureText(t).width > 380 && s > 24);
        c.fillText(t, -190, 6);
        c.font = '800 18px ' + SANS; c.fillStyle = th.soft; c.fillText(('by ' + st.name).toUpperCase(), -188, 34);
        c.restore();
      }
      /* an answer slip */
      var gap = 8, h = Math.min(78, (CARDEND - CARDY0 - gap * (n - 1)) / n), y = CARDY0 + i * (h + gap), p2 = eo3(r / .5), a = st.ans[i], q = st.ch.qs[i][0];
      var rot = (i % 2 ? .012 : -.014) + (1 - p2) * (i % 2 ? .06 : -.06), dir = i % 2 ? 1 : -1;
      c.save(); c.globalAlpha = Math.min(1, r / .2); c.translate(CARDX + CARDW / 2 + dir * 46 * (1 - p2), y + h / 2); c.rotate(rot); var sc = .96 + .04 * p2; c.scale(sc, sc);
      paper(c, -CARDW / 2, -h / 2, CARDW, h, 100 + i * 7, th.card[i % th.card.length], { amp: 5, grid: i % 3 === 2 });
      c.textAlign = 'left'; c.fillStyle = th.soft; c.font = '800 12px ' + SANS; c.fillText(String(q).toUpperCase().slice(0, 44), -CARDW / 2 + 22, -h / 2 + 22);
      c.fillStyle = th.ink; var s2 = 38; do { c.font = '700 ' + s2 + 'px ' + HAND; s2 -= 2; } while (c.measureText(a).width > CARDW - 60 && s2 > 18); c.fillText(a, -CARDW / 2 + 22, h / 2 - 15);
      tape(c, dir * (CARDW / 2 - 52), -h / 2 + 2, 52, 17, dir * .5, th.tape[i % 3]);
      c.restore();
    };
  }

  /* ---------- register ---------- */
  var IDX = TM.length; TM.push({ n: 'Moodboard', p: 1, s: 1, img: 0 }); DR[IDX] = scrap(TH.mood);
  if (typeof TG !== 'undefined') TG[IDX] = 'Torn-paper collage';
  if (typeof TO !== 'undefined') TO.splice(1, 0, IDX);
  window.rwScrapIdx = IDX;
  var _ok = window.tOk; if (typeof _ok === 'function') window.tOk = function (i) { if (i === IDX && (window.tf === 'Photo' || window.tf === 'Girly')) return true; return _ok(i); };
})();
