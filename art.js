/* Reelwish illustration engine.
   Draws shaded, stylised portraits and category scenes as SVG so every cover, card and avatar has artwork with people in it
   (instead of plain colour blocks). Everything is generated on the device from a seed: no downloads, no third-party images.
   Real photos always win: files in img/covers/ are used first (see library.js rwPhoto). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function f(n) { return Math.round(n * 10) / 10; }

  var SKIN = [['#fbe0cd', '#efbf9f', '#d39a78'], ['#f6d2b4', '#e0a982', '#bd805c'], ['#e4b48a', '#c58e63', '#9d6944'], ['#c68a5e', '#a06a42', '#774a2b'], ['#9a6440', '#7a4a2c', '#583219'], ['#6b4128', '#51301b', '#37200f']];
  var HAIRC = ['#17110e', '#2a1b12', '#4b2f1c', '#7b4a27', '#b0793c', '#d8b56c', '#8c2c2c', '#3b2a63', '#202020'];
  var TOPS = [['#ff5fa2', '#c2266f'], ['#7c5cff', '#4527c7'], ['#2fd4ff', '#0d8fb8'], ['#ffb02e', '#d9780a'], ['#2bd97a', '#12935a'], ['#f2f0ff', '#b7b0d6'], ['#ff6a4d', '#b83a22'], ['#232038', '#0e0c1a']];
  var PALS = {
    Music: [['#ff2f92', '#6a1bd6'], ['#ff5fa2', '#3a1d8f']], Personality: [['#ff8a3d', '#e0267a'], ['#ffb02e', '#ff2f6d']], Friendship: [['#2fd4ff', '#6a3de8'], ['#38e0b8', '#2f6bff']],
    Memories: [['#2fd4ff', '#2b6bff'], ['#14c8a8', '#3a5bd8']], Funny: [['#ffd23a', '#ff4f6d'], ['#ff9a3a', '#e0267a']], Love: [['#ff3d7f', '#8a1fd6'], ['#ff6aa0', '#c0268f']],
    Goals: [['#ffb02e', '#e0267a'], ['#ff7a45', '#5a2bd0']], Holiday: [['#0f9d6a', '#0a3d52'], ['#e8294e', '#5a1030']], Community: [['#8e44ff', '#2fd4ff'], ['#ff5fa2', '#ffb86b']]
  };

  /* ---------- one person (local coords: head centre 0,0; shoulders below) ---------- */
  var uid = 0;
  function person(o) {
    var id = 'g' + (++uid), S = o.skin, hc = o.hair, T = o.top, h = '', defs = '', hs = o.hs;
    defs += "<radialGradient id='" + id + "s' cx='.38' cy='.32' r='.85'><stop offset='0' stop-color='" + S[0] + "'/><stop offset='.62' stop-color='" + S[1] + "'/><stop offset='1' stop-color='" + S[2] + "'/></radialGradient>" +
      "<linearGradient id='" + id + "t' x1='0' y1='0' x2='.8' y2='1'><stop offset='0' stop-color='" + T[0] + "'/><stop offset='1' stop-color='" + T[1] + "'/></linearGradient>" +
      "<linearGradient id='" + id + "h' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + lighten(hc, .22) + "'/><stop offset='.5' stop-color='" + hc + "'/><stop offset='1' stop-color='" + lighten(hc, -.25) + "'/></linearGradient>" +
      "<radialGradient id='" + id + "i' cx='.35' cy='.3' r='.9'><stop offset='0' stop-color='" + o.iris[0] + "'/><stop offset='1' stop-color='" + o.iris[1] + "'/></radialGradient>";
    var hair = "url(#" + id + "h)", skin = "url(#" + id + "s)", top = "url(#" + id + "t)";
    // back hair
    if (hs === 1) h += "<circle cx='0' cy='-24' r='78' fill='" + hair + "'/><circle cx='-48' cy='-8' r='36' fill='" + hair + "'/><circle cx='48' cy='-8' r='36' fill='" + hair + "'/>";
    if (hs === 2) h += "<path d='M-58,-8C-70,-84 70,-84 58,-8L74,170L-74,170Z' fill='" + hair + "'/>";
    if (hs === 3) h += "<path d='M-60,-6C-66,-80 66,-80 60,-6L66,52C40,66 -40,66 -66,52Z' fill='" + hair + "'/>";
    if (hs === 5) { for (var k = -3; k <= 3; k++) if (k) h += "<rect x='" + (k * 19 - 7) + "' y='-30' width='14' height='" + (150 + Math.abs(k) * 6) + "' rx='7' fill='" + hair + "'/>"; }
    // torso
    h += "<path d='M-112,230C-112,150 -80,112 -26,100L26,100C80,112 112,150 112,230Z' fill='" + top + "'/>";
    h += "<path d='M-112,230C-112,150 -80,112 -26,100L-18,104C-60,118 -88,150 -90,230Z' fill='#fff' opacity='.13'/><path d='M112,230C112,150 80,112 26,100L18,104C60,118 88,150 90,230Z' fill='#000' opacity='.16'/>";
    if (o.outfit === 'hood') h += "<path d='M-50,96C-56,128 -40,150 0,152C40,150 56,128 50,96C30,112 -30,112 -50,96Z' fill='#000' opacity='.2'/><path d='M-14,118L-18,170M14,118L18,170' stroke='#fff' stroke-opacity='.85' stroke-width='3' stroke-linecap='round'/>";
    else if (o.outfit === 'blazer') h += "<path d='M-26,100L0,150L-40,230L-70,150Z' fill='#000' opacity='.22'/><path d='M26,100L0,150L40,230L70,150Z' fill='#000' opacity='.22'/><path d='M-20,100L0,138L20,100Z' fill='#f8f6ff'/>";
    else if (o.outfit === 'knit') { for (var q = 0; q < 6; q++) h += "<path d='M-100," + (150 + q * 14) + "Q0," + (140 + q * 14) + " 100," + (150 + q * 14) + "' stroke='#fff' stroke-opacity='.4' stroke-width='5' fill='none'/>"; }
    else h += "<path d='M-30,100C-20,128 20,128 30,100C18,110 -18,110 -30,100Z' fill='#000' opacity='.22'/>";
    // neck
    h += "<path d='M-21,40L-21,108C-12,124 12,124 21,108L21,40Z' fill='" + skin + "'/><path d='M-21,86C-8,100 8,100 21,86L21,108C12,124 -12,124 -21,108Z' fill='#000' opacity='.16'/>";
    // ears + head
    h += "<ellipse cx='-49' cy='8' rx='8' ry='13' fill='" + skin + "'/><ellipse cx='49' cy='8' rx='8' ry='13' fill='" + skin + "'/><ellipse cx='-49' cy='9' rx='3' ry='7' fill='#000' opacity='.12'/><ellipse cx='49' cy='9' rx='3' ry='7' fill='#000' opacity='.12'/>";
    h += "<path d='M-48,-8C-48,-46 -28,-62 0,-62C28,-62 48,-46 48,-8C48,34 28,62 0,62C-28,62 -48,34 -48,-8Z' fill='" + skin + "'/>";
    h += "<path d='M30,-52C46,-30 46,22 22,56C40,40 52,10 46,-24C44,-38 38,-46 30,-52Z' fill='#000' opacity='.1'/>";
    // eyes
    [-1, 1].forEach(function (d) {
      var ex = d * 19;
      h += "<ellipse cx='" + ex + "' cy='-2' rx='10.5' ry='6.6' fill='#fff'/><circle cx='" + (ex + d * .8) + "' cy='-2' r='5.4' fill='url(#" + id + "i)'/><circle cx='" + (ex + d * .8) + "' cy='-2' r='2.5' fill='#0b0710'/><circle cx='" + (ex + d * .8 - 1.8) + "' cy='-4.2' r='1.5' fill='#fff'/>";
      h += "<path d='M" + (ex - 11) + ",-3C" + (ex - 6) + ",-11 " + (ex + 6) + ",-11 " + (ex + 11) + ",-3' stroke='#1c1218' stroke-width='2.6' fill='none' stroke-linecap='round'/>";
      if (o.lash) h += "<path d='M" + (ex + d * 10) + ",-4L" + (ex + d * 14) + ",-8' stroke='#1c1218' stroke-width='2' stroke-linecap='round'/>";
      h += "<path d='M" + (ex - 11) + "," + (-17 - (o.brow || 0)) + "Q" + ex + "," + (-23 - (o.brow || 0)) + " " + (ex + 11) + "," + (-16 - (o.brow || 0)) + "' stroke='" + lighten(hc, -.1) + "' stroke-width='3.8' fill='none' stroke-linecap='round'/>";
    });
    // nose + cheeks
    h += "<path d='M0,4Q-6,22 -7,26Q0,31 7,26' stroke='" + S[2] + "' stroke-width='2.4' fill='none' stroke-linecap='round' opacity='.55'/><ellipse cx='-2' cy='12' rx='2.5' ry='6' fill='#fff' opacity='.18'/>";
    h += "<circle cx='-29' cy='22' r='11' fill='#ff5f86' opacity='.22'/><circle cx='29' cy='22' r='11' fill='#ff5f86' opacity='.22'/>";
    // mouth
    var lip = o.lip;
    if (o.mouth === 'laugh') h += "<path d='M-19,31Q0,66 19,31Q0,38 -19,31Z' fill='#5a1626'/><path d='M-16,32.5Q0,39 16,32.5Q0,44 -16,32.5Z' fill='#fff'/><ellipse cx='0' cy='50' rx='8' ry='5' fill='#ff6f8c'/>";
    else if (o.mouth === 'grin') h += "<path d='M-17,32Q0,56 17,32Q0,38 -17,32Z' fill='#5a1626'/><path d='M-14,33.5Q0,40 14,33.5Q0,45 -14,33.5Z' fill='#fff'/>";
    else if (o.mouth === 'smirk') h += "<path d='M-12,37Q2,43 16,32' stroke='" + lip + "' stroke-width='4.2' fill='none' stroke-linecap='round'/>";
    else h += "<path d='M-14,34Q0,46 14,34Q0,39 -14,34Z' fill='" + lip + "'/><path d='M-9,40Q0,44 9,40' stroke='#fff' stroke-opacity='.35' stroke-width='2' fill='none' stroke-linecap='round'/>";
    if (o.stubble) h += "<path d='M-44,10C-40,52 -20,62 0,62C20,62 40,52 44,10C36,38 20,46 0,46C-20,46 -36,38 -44,10Z' fill='" + hc + "' opacity='.3'/>";
    // front hair
    if (hs === 0 || hs === 4 || hs === 6) h += "<path d='M-51,-6C-56,-52 -26,-72 0,-72C28,-72 56,-52 51,-6C46,-30 36,-42 18,-44C4,-34 -20,-36 -34,-30C-42,-24 -47,-14 -51,-6Z' fill='" + hair + "'/><path d='M-30,-60C-12,-70 14,-70 30,-58' stroke='#fff' stroke-opacity='.22' stroke-width='5' fill='none' stroke-linecap='round'/>";
    if (hs === 4) h += "<circle cx='0' cy='-86' r='21' fill='" + hair + "'/><ellipse cx='-6' cy='-92' rx='8' ry='5' fill='#fff' opacity='.2'/>";
    if (hs === 1) h += "<path d='M-48,-16C-44,-46 -22,-56 0,-56C22,-56 44,-46 48,-16C38,-32 24,-38 0,-38C-24,-38 -38,-32 -48,-16Z' fill='" + hair + "'/>";
    if (hs === 2) h += "<path d='M-52,2C-58,-56 -20,-74 12,-66C40,-58 58,-34 52,6C46,-24 30,-40 6,-42C-14,-30 -38,-24 -52,2Z' fill='" + hair + "'/><path d='M-26,-62C-8,-72 18,-68 34,-56' stroke='#fff' stroke-opacity='.25' stroke-width='5' fill='none' stroke-linecap='round'/>";
    if (hs === 3) h += "<path d='M-52,-2C-56,-58 -18,-76 14,-68C42,-60 58,-34 52,-2C44,-26 28,-38 4,-38C-18,-30 -40,-22 -52,-2Z' fill='" + hair + "'/>";
    if (hs === 5) h += "<path d='M-51,-6C-56,-52 -26,-72 0,-72C28,-72 56,-52 51,-6C46,-30 36,-42 18,-44C4,-34 -20,-36 -34,-30C-42,-24 -47,-14 -51,-6Z' fill='" + hair + "'/>";
    // accessories
    var a = o.acc || [];
    if (a.indexOf('glasses') > -1) h += "<g fill='rgba(255,255,255,.12)' stroke='#1d1624' stroke-width='3'><circle cx='-19' cy='-2' r='15'/><circle cx='19' cy='-2' r='15'/></g><path d='M-4,-3Q0,-6 4,-3M-34,-3L-48,-6M34,-3L48,-6' stroke='#1d1624' stroke-width='3' fill='none'/>";
    if (a.indexOf('shades') > -1) h += "<path d='M-36,-10H-2Q-2,12 -19,12Q-36,12 -36,-10ZM2,-10H36Q36,12 19,12Q2,12 2,-10Z' fill='#120d1c'/><path d='M-30,-6L-14,-6' stroke='#fff' stroke-opacity='.4' stroke-width='3' stroke-linecap='round'/><path d='M-4,-9H4M-36,-9L-48,-6M36,-9L48,-6' stroke='#120d1c' stroke-width='3'/>";
    if (a.indexOf('phones') > -1) h += "<path d='M-58,6C-62,-80 62,-80 58,6' stroke='" + o.acc2 + "' stroke-width='9' fill='none' stroke-linecap='round'/><rect x='-68' y='-6' width='18' height='38' rx='9' fill='" + o.acc2 + "'/><rect x='50' y='-6' width='18' height='38' rx='9' fill='" + o.acc2 + "'/><rect x='-64' y='0' width='6' height='26' rx='3' fill='#fff' opacity='.3'/><rect x='58' y='0' width='6' height='26' rx='3' fill='#000' opacity='.2'/>";
    if (a.indexOf('santa') > -1) h += "<path d='M-56,-34C-40,-90 20,-110 62,-70C40,-82 0,-70 -56,-34Z' fill='#e8294e'/><path d='M-58,-30C-20,-52 30,-56 56,-36L54,-26C26,-44 -20,-44 -56,-18Z' fill='#fff'/><circle cx='62' cy='-70' r='11' fill='#fff'/>";
    if (a.indexOf('beanie') > -1) h += "<path d='M-54,-24C-54,-76 54,-76 54,-24Z' fill='" + o.acc2 + "'/><rect x='-56' y='-30' width='112' height='20' rx='10' fill='" + lighten(o.acc2, -.18) + "'/><circle cx='0' cy='-76' r='9' fill='#fff'/>";
    if (a.indexOf('crown') > -1) { for (var c = -4; c <= 4; c++) h += "<circle cx='" + (c * 11) + "' cy='" + (-56 + Math.abs(c) * 3.2) + "' r='7' fill='" + ['#ff6aa0', '#ffd23a', '#fff', '#8bd3ff'][Math.abs(c) % 4] + "'/>"; }
    if (a.indexOf('earring') > -1) h += "<circle cx='-50' cy='24' r='4' fill='#ffd23a'/><circle cx='50' cy='24' r='4' fill='#ffd23a'/>";
    if (a.indexOf('hearts') > -1) h += "<path d='M-34,20c-6-6 3-12 6-5c3-7 12-1 6 5l-6 6z' fill='#ff2f6d'/><path d='M28,20c-6-6 3-12 6-5c3-7 12-1 6 5l-6 6z' fill='#ff2f6d' transform='translate(0,0)'/>";
    return "<defs>" + defs + "</defs>" + h;
  }
  function lighten(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(a >= 0 ? v + (255 - v) * a : v * (1 + a)))); }
    return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
  }
  function mkPerson(r, cat, extra) {
    var skin = SKIN[Math.floor(r() * SKIN.length)], dark = SKIN.indexOf(skin) >= 3;
    var o = { skin: skin, hair: pick(r, HAIRC), top: pick(r, TOPS), hs: Math.floor(r() * 7), iris: pick(r, [['#7a4a26', '#2c1a0d'], ['#3d6a8c', '#16293a'], ['#3d7a52', '#12301c'], ['#5a3d2b', '#1f130b']]), lip: pick(r, ['#d9506f', '#c0405c', '#e07a8a', '#a8344e']), outfit: pick(r, ['tee', 'hood', 'blazer', 'knit', 'tee']), mouth: pick(r, ['smile', 'smile', 'grin', 'smirk']), acc: [], acc2: pick(r, ['#ff2f92', '#2fd4ff', '#ffd23a', '#7c5cff', '#2bd97a']) };
    if (dark && o.hair === '#d8b56c') o.hair = '#17110e';
    o.lash = o.hs === 2 || o.hs === 3 || o.hs === 4 ? 1 : (r() < .3 ? 1 : 0); o.stubble = (o.hs === 0 || o.hs === 6) && r() < .45; if (o.hs === 6) o.hs = 0;
    if (cat === 'Music') o.acc.push('phones'); if (cat === 'Holiday') { o.acc.push('santa'); o.outfit = 'knit'; o.top = ['#e8294e', '#9c1230']; o.mouth = 'grin'; }
    if (cat === 'Funny') { o.mouth = 'laugh'; o.brow = 3; if (r() < .45) o.acc.push('shades'); } if (cat === 'Love') { o.mouth = 'smile'; o.acc.push('hearts'); } if (cat === 'Goals') o.mouth = 'grin';
    if (cat === 'Personality' && r() < .6) o.acc.push(r() < .5 ? 'glasses' : 'earring'); if (cat === 'Friendship') o.mouth = r() < .6 ? 'laugh' : 'grin'; if (cat === 'Memories' && r() < .5) o.acc.push('beanie');
    if (cat === 'Community' && r() < .4) o.acc.push('crown');
    if (o.hs === 1 && o.acc.indexOf('santa') > -1) o.hs = 0;
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  function place(o, x, y, s, flip) { return "<g transform='translate(" + f(x) + " " + f(y) + ") scale(" + (flip ? -s : s) + " " + s + ")'>" + person(o) + '</g>'; }

  /* ---------- backgrounds and props ---------- */
  function bokeh(r, w, h, n, warm) {
    var s = '';
    for (var i = 0; i < n; i++) { var rad = (.03 + r() * .09) * Math.max(w, h); s += "<circle cx='" + f(r() * w) + "' cy='" + f(r() * h * .85) + "' r='" + f(rad) + "' fill='" + (warm && r() < .6 ? '#ffe9a8' : '#fff') + "' opacity='" + f(.07 + r() * .2) + "' filter='url(#bk)'/>"; }
    return s;
  }
  function props(cat, r, w, h, u, cx) {
    var s = '', i, x, y;
    if (cat === 'Music') {
      s += "<g opacity='.28' fill='#fff'>"; for (i = 0; i < 16; i++) { var bh = (.12 + r() * .34) * h; s += "<rect x='" + f(i * w / 16 + 3) + "' y='" + f(h - bh) + "' width='" + f(w / 16 - 6) + "' height='" + f(bh) + "' rx='5'/>"; } s += '</g>';
      s += "<g transform='translate(" + f(w * .82) + " " + f(h * .3) + ")'><circle r='" + f(h * .17) + "' fill='#150b24' opacity='.85'/><circle r='" + f(h * .12) + "' fill='none' stroke='#fff' stroke-opacity='.14' stroke-width='2'/><circle r='" + f(h * .075) + "' fill='none' stroke='#fff' stroke-opacity='.14' stroke-width='2'/><circle r='" + f(h * .05) + "' fill='#ff2f92'/><circle r='" + f(h * .01) + "' fill='#150b24'/></g>";
      for (i = 0; i < 4; i++) s += "<text x='" + f(r() * w * .8 + w * .05) + "' y='" + f(h * (.15 + r() * .45)) + "' font-size='" + f(u * (26 + r() * 22)) + "' fill='#fff' opacity='.7' font-family='system-ui,sans-serif'>" + pick(r, ['\u266a', '\u266b', '\u266c']) + '</text>';
    } else if (cat === 'Personality') {
      for (i = 0; i < 6; i++) s += star(r() * w, r() * h * .6, u * (7 + r() * 12), r);
      s += "<g transform='translate(" + f(w * .14) + " " + f(h * .16) + ")'><rect width='" + f(u * 82) + "' height='" + f(u * 46) + "' rx='" + f(u * 16) + "' fill='#fff' opacity='.92'/><path d='M" + f(u * 20) + "," + f(u * 44) + "L" + f(u * 12) + "," + f(u * 60) + "L" + f(u * 38) + "," + f(u * 44) + "Z' fill='#fff' opacity='.92'/><text x='" + f(u * 41) + "' y='" + f(u * 32) + "' font-size='" + f(u * 26) + "' text-anchor='middle' fill='#e0267a' font-family='system-ui,sans-serif' font-weight='800'>\u2726 \u2726 \u2726</text></g>";
    } else if (cat === 'Friendship' || cat === 'Love') {
      for (i = 0; i < 7; i++) s += heart(r() * w, r() * h * .55, u * (9 + r() * 15), cat === 'Love' ? '#fff' : pick(r, ['#fff', '#ffd23a', '#ff6aa0']), .35 + r() * .45);
    } else if (cat === 'Memories') {
      for (i = 0; i < 3; i++) { x = w * (.12 + i * .34); y = h * (.1 + (i % 2) * .12); s += "<g transform='translate(" + f(x) + " " + f(y) + ") rotate(" + f((r() - .5) * 24) + ")'><rect width='" + f(u * 70) + "' height='" + f(u * 84) + "' rx='4' fill='#fff' opacity='.94'/><rect x='" + f(u * 6) + "' y='" + f(u * 6) + "' width='" + f(u * 58) + "' height='" + f(u * 58) + "' fill='" + pick(r, ['#ff8fb8', '#8bd3ff', '#ffd36a', '#b79bff']) + "' opacity='.9'/></g>"; }
      s += "<g fill='#fff' opacity='.5'>" + star(w * .85, h * .08, u * 14, r, 1) + '</g>';
    } else if (cat === 'Funny') {
      for (i = 0; i < 26; i++) s += "<rect x='" + f(r() * w) + "' y='" + f(r() * h * .8) + "' width='" + f(u * (5 + r() * 7)) + "' height='" + f(u * (10 + r() * 10)) + "' rx='2' fill='" + pick(r, ['#fff', '#ffd23a', '#2fd4ff', '#ff2f92', '#2bd97a']) + "' transform='rotate(" + f(r() * 180) + " " + f(r() * w) + " " + f(r() * h) + ")' opacity='.85'/>";
    } else if (cat === 'Goals') {
      s += "<circle cx='" + f(w * .5) + "' cy='" + f(h * .62) + "' r='" + f(h * .26) + "' fill='#ffe29a' opacity='.55' filter='url(#bk)'/><path d='M0," + f(h * .78) + " L" + f(w * .22) + "," + f(h * .58) + " L" + f(w * .4) + "," + f(h * .74) + " L" + f(w * .62) + "," + f(h * .5) + " L" + f(w * .84) + "," + f(h * .72) + " L" + w + "," + f(h * .62) + " L" + w + "," + h + " L0," + h + "Z' fill='#1a0b33' opacity='.55'/>";
      for (i = 0; i < 10; i++) s += "<circle cx='" + f(r() * w) + "' cy='" + f(r() * h * .4) + "' r='" + f(1 + r() * 2.2) + "' fill='#fff' opacity='.8'/>";
    } else if (cat === 'Holiday') {
      var tx = w * .8, ty = h * .38, tw = u * 70;
      s += "<g opacity='.95'>" + [0, 1, 2].map(function (k) { return "<path d='M" + f(tx) + "," + f(ty + k * tw * .5 - tw * .5) + " L" + f(tx + tw * (.5 + k * .22)) + "," + f(ty + k * tw * .5 + tw * .5) + " L" + f(tx - tw * (.5 + k * .22)) + "," + f(ty + k * tw * .5 + tw * .5) + "Z' fill='" + ['#14a56d', '#0e8b5a', '#0a7048'][k] + "'/>"; }).join('') + "<rect x='" + f(tx - tw * .08) + "' y='" + f(ty + tw * 1.5) + "' width='" + f(tw * .16) + "' height='" + f(tw * .3) + "' fill='#6a3d1f'/>" + star(tx, ty - tw * .62, tw * .22, r, 2) + '</g>';
      for (i = 0; i < 12; i++) s += "<circle cx='" + f(tx + (r() - .5) * tw * 1.6) + "' cy='" + f(ty + r() * tw * 1.4) + "' r='" + f(2 + r() * 2.5) + "' fill='" + pick(r, ['#ffd23a', '#ff6aa0', '#fff']) + "'/>";
      for (i = 0; i < 28; i++) s += "<circle cx='" + f(r() * w) + "' cy='" + f(r() * h) + "' r='" + f(1 + r() * 2.6) + "' fill='#fff' opacity='" + f(.5 + r() * .5) + "'/>";
    } else {
      for (i = 0; i < 6; i++) s += star(r() * w, r() * h * .6, u * (6 + r() * 10), r);
    }
    return s;
  }
  function star(x, y, s, r, kind) { return "<path transform='translate(" + f(x) + " " + f(y) + ") scale(" + f(s / 10) + ")' d='M0,-10L2.6,-2.6L10,0L2.6,2.6L0,10L-2.6,2.6L-10,0L-2.6,-2.6Z' fill='" + (kind === 2 ? '#ffd23a' : '#fff') + "' opacity='" + f(.5 + (r ? r() : .5) * .5) + "'/>"; }
  function heart(x, y, s, c, op) { return "<path transform='translate(" + f(x) + " " + f(y) + ") scale(" + f(s / 12) + ")' d='M0,10C-14,-1 -10,-12 -4,-10C-2,-9.5 0,-7 0,-6C0,-7 2,-9.5 4,-10C10,-12 14,-1 0,10Z' fill='" + c + "' opacity='" + f(op) + "'/>"; }

  /* ---------- scene ---------- */
  function q(x) { return encodeURIComponent(x).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29'); }
  var cache = {}, N = 0;
  function scene(key, cat, w, h) {
    cat = PALS[cat] ? cat : 'Community'; w = w || 300; h = h || 400;
    var id = key + '|' + cat + '|' + w + 'x' + h; if (cache[id]) return cache[id];
    var r = rng(hash(key) + 11), P = pick(r, PALS[cat]), wide = w > h * 1.25, u = wide ? h / 400 : Math.min(w, h * .75) / 300, body = '';
    var gid = 'bg' + (N++);
    body += "<defs><linearGradient id='" + gid + "' x1='0' y1='0' x2='.9' y2='1'><stop offset='0' stop-color='" + P[0] + "'/><stop offset='1' stop-color='" + P[1] + "'/></linearGradient><radialGradient id='" + gid + "v' cx='.5' cy='.35' r='.8'><stop offset='.45' stop-color='#0a0418' stop-opacity='0'/><stop offset='1' stop-color='#0a0418' stop-opacity='.7'/></radialGradient><radialGradient id='" + gid + "g' cx='.5' cy='.4' r='.5'><stop offset='0' stop-color='#fff' stop-opacity='.4'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient><filter id='bk' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='" + f(Math.max(w, h) / 90) + "'/></filter></defs>";
    body += "<rect width='" + w + "' height='" + h + "' fill='url(#" + gid + ")'/>" + bokeh(r, w, h, 12, cat === 'Love' || cat === 'Holiday');
    var cx = wide ? w * .74 : w * .5, scale = (wide ? h / 400 * 1.12 : Math.min(w / 300 * 1.45, h / 400 * 1.5)), by = wide ? h * .6 : h * .5;
    body += props(cat, r, w, h, u, cx);
    body += "<ellipse cx='" + f(cx) + "' cy='" + f(by - 20 * scale) + "' rx='" + f(w * (wide ? .3 : .6)) + "' ry='" + f(h * .42) + "' fill='url(#" + gid + "g)'/>";
    if (cat === 'Friendship') {
      body += place(mkPerson(rng(hash(key) + 21), cat), cx - (wide ? 100 : 80) * scale, by + 30 * scale, scale * .8, false) + place(mkPerson(rng(hash(key) + 22), cat), cx + (wide ? 100 : 80) * scale, by + 30 * scale, scale * .8, true) + place(mkPerson(rng(hash(key) + 23), cat), cx, by + 52 * scale, scale * .98, false);
    } else if (cat === 'Love') {
      body += place(mkPerson(rng(hash(key) + 31), cat), cx - 52 * scale, by + 34 * scale, scale * .92, false) + place(mkPerson(rng(hash(key) + 32), cat), cx + 52 * scale, by + 34 * scale, scale * .92, true);
    } else body += place(mkPerson(rng(hash(key) + 41), cat), cx, by, scale, r() < .3);
    if (cat === 'Memories') body += "<g transform='translate(" + f(cx + 40 * scale) + " " + f(by + 120 * scale) + ") rotate(-8)'><rect x='-46' y='-30' width='92' height='64' rx='10' fill='#1d1730'/><circle r='22' fill='#2b2347'/><circle r='15' fill='#3a8cff' opacity='.7'/><circle cx='-6' cy='-6' r='4' fill='#fff' opacity='.7'/><rect x='-34' y='-38' width='26' height='10' rx='3' fill='#1d1730'/></g>";
    body += "<rect width='" + w + "' height='" + h + "' fill='url(#" + gid + "v)'/><rect y='" + f(h * .55) + "' width='" + w + "' height='" + f(h * .45) + "' fill='#0a0418' opacity='.0'/>";
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + w + ' ' + h + "' width='" + w + "' height='" + h + "' preserveAspectRatio='xMidYMid slice'>" + body + '</svg>';
    return (cache[id] = 'data:image/svg+xml;charset=utf-8,' + q(svg));
  }
  var CATN = ['Music', 'Personality', 'Friendship', 'Memories', 'Funny', 'Love', 'Goals', 'Holiday'];
  function catFor(key) { return CATN[hash(key) % CATN.length]; }
  window.rwScene = scene;
  window.rwPeopleArt = function (key, cat, w, h) { return scene(key, cat, w || 300, h || 400); };
  /* avatar: a face for people who have no photo (replaces the initial-letter circle) */
  window.rwAvatar = function (key, size) {
    size = size || 96; var id = 'av|' + key + '|' + size; if (cache[id]) return cache[id]; var r = rng(hash(key) + 5), P = pick(r, PALS[CATN[hash(key) % 8]]), g = 'ag' + (N++);
    var o = mkPerson(r, 'Avatar'); o.mouth = pick(r, ['smile', 'grin']);
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='" + size + "' height='" + size + "'><defs><linearGradient id='" + g + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + P[0] + "'/><stop offset='1' stop-color='" + P[1] + "'/></linearGradient><clipPath id='" + g + "c'><circle cx='50' cy='50' r='50'/></clipPath></defs><g clip-path='url(#" + g + "c)'><rect width='100' height='100' fill='url(#" + g + ")'/><g transform='translate(50 52) scale(.5)'>" + person(o) + '</g></g></svg>';
    return (cache[id] = 'data:image/svg+xml;charset=utf-8,' + q(svg));
  };
  window.rwArt = function (key, w, h) { return scene(key, catFor(key), w || 400, h || 225); };   // community covers: scene instead of emoji on colour
  window.rwCatFor = catFor;
  var st_ = document.createElement('style'); st_.textContent = '.feat .fbadge{display:none}.feat .fbg:after{opacity:.55}.feat .fbg{background-position:right center;filter:brightness(1.3) saturate(1.1)}'; document.head.appendChild(st_);
  // scripts that painted before this one loaded get repainted with the new artwork
  try { if (window.cur === 'home' && window.rHome) window.rHome(); else if (window.cur === 'chal' && window.rChal) window.rChal(); } catch (e) { }
})();
