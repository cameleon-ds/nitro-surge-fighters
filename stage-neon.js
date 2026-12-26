/* NITRO SURGE FIGHTERS : néons animés des décors en pixels, façon arcade.
   Le décor est dessiné tout allumé ; pour éteindre une partie, on assombrit ses pixels ;
   une partie allumée ajoute sa lueur autour d'elle. Chaque partie est préparée une seule fois. */
(function () {
  'use strict';
  var GLOW = .34;   // force de la lueur autour des néons allumés (0 = aucune)

  // rects : zones [x, y, largeur, hauteur] ; not : zones à laisser ; tint : ne garder que cette teinte (lueur sur le mur, reflet au sol)
  var TINT = {
    pink: function (c) { return c[2] > 50 && c[2] > c[1] * 1.12 && c[0] > c[1] * 1.04; },
    blue: function (c) { return c[2] > 90 && c[2] > c[0] * 1.35; }
  };
  function Neon(pix) {
    this.pix = pix; this.parts = {}; this.t = 0; this.prog = []; this.last = '';
    var cache = {};
    this.offColor = function (r, g, b, glow) {   // couleur éteinte : même teinte, assombrie
      var id = (r << 16 | g << 8 | b) + (glow ? 'g' : ''); if (cache[id]) return cache[id];
      if (!glow && Math.max(r, g, b) < 95) return cache[id] = [r, g, b];   // fond du panneau : ne change pas
      var m = Math.max(r, g, b), f = glow ? .5 : 1 - .68 * Math.max(0, Math.min(1, (m - 95) / 60)), avg = (r + g + b) / 3, out;
      var q = [r, g, b].map(function (v) { return (v * .9 + avg * .1) * f + (glow ? 2 : 0); });
      out = q.map(Math.round);
      return cache[id] = out;
    };
    var c = pix.paint(); this.src = c.getContext('2d').getImageData(0, 0, c.width, c.height); this.used = new Uint8Array(c.width * c.height);
  }
  Neon.prototype.part = function (name, rects, o) {
    o = o || {}; var W = this.src.width, s = this.src.data, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, me = this, L = [];
    rects.forEach(function (r) {
      for (var y = r[1]; y < r[1] + r[3]; y++) for (var x = r[0]; x < r[0] + r[2]; x++) {
        var p = y * W + x, i = p * 4, c = [s[i], s[i + 1], s[i + 2]];
        if (me.used[p] || (o.tint && !TINT[o.tint](c))) continue;
        me.used[p] = 1; L.push([x, y, me.offColor(c[0], c[1], c[2], o.glow)]); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    });
    var c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; var g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
    L.forEach(function (q) { var i = ((q[1] - y0) * c.width + q[0] - x0) * 4; im.data[i] = q[2][0]; im.data[i + 1] = q[2][1]; im.data[i + 2] = q[2][2]; im.data[i + 3] = 255; });
    g.putImageData(im, 0, 0); this.parts[name] = { img: c, x: x0, y: y0, on: true, halo: o.glow ? null : this.halo(rects, x0, y0, x1, y1) };
  };
  // Lueur d'un tube allumé : calculée une fois autour de ses pixels vifs
  Neon.prototype.halo = function (rects, x0, y0, x1, y1) {
    var R = 21, W = this.src.width, s = this.src.data, w = x1 - x0 + 1 + R * 2, h = y1 - y0 + 1 + R * 2, a = [new Float32Array(w * h), new Float32Array(w * h), new Float32Array(w * h)], k, x, y, i, m = 0, n = 0, hot = new Uint8Array(w * h);
    rects.forEach(function (r) {
      for (var y = r[1]; y < r[1] + r[3]; y++) for (var x = r[0]; x < r[0] + r[2]; x++) {
        var i = (y * W + x) * 4, v = Math.max(s[i], s[i + 1], s[i + 2]), j = (y - y0 + R) * w + x - x0 + R;
        if (v > 120 && x >= x0 && x <= x1 && y >= y0 && y <= y1) { hot[j] = 1; for (var k = 0; k < 3; k++) a[k][j] = s[i + k]; }
      }
    });
    function blur(A, d) {   // flou en deux passes
      var B = new Float32Array(w * h), C = new Float32Array(w * h), x, y, t, v, q = 2 * d + 1;
      for (y = 0; y < h; y++) for (v = 0, x = -d; x < w; x++) { v += (x + d < w ? A[y * w + x + d] : 0) - (x - d - 1 >= 0 ? A[y * w + x - d - 1] : 0); if (x >= 0) B[y * w + x] = v / q; }
      for (x = 0; x < w; x++) for (v = 0, y = -d; y < h; y++) { v += (y + d < h ? B[(y + d) * w + x] : 0) - (y - d - 1 >= 0 ? B[(y - d - 1) * w + x] : 0); if (y >= 0) C[y * w + x] = v / q; }
      return C;
    }
    a = a.map(function (A) { return blur(blur(A, 5), 5); });
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (i = 0; i < w * h; i++) { k = Math.max(a[0][i], a[1][i], a[2][i]); if (k > m) m = k; }
    for (i = 0; i < w * h; i++) {
      k = Math.max(a[0][i], a[1][i], a[2][i]); n = Math.min(1, k / m * 1.1) - .04; if (n <= 0) continue;
      d[i * 4] = a[0][i] / k * 255; d[i * 4 + 1] = a[1][i] / k * 255; d[i * 4 + 2] = a[2][i] / k * 255; d[i * 4 + 3] = n * GLOW * 255 * (hot[i] ? .3 : 1);   // le tube garde sa couleur, la lueur est autour
    }
    g.putImageData(im, 0, 0); return { img: c, x: x0 - R, y: y0 - R };
  };
  Neon.prototype.set = function (names, on) { for (var i = 0, n = names.split(' '); i < n.length; i++) this.parts[n[i]].on = !!on; };
  // Séquence en boucle : [[durée en images (60 = 1 s), fonction], ...]
  Neon.prototype.loop = function (steps, start) { this.prog.push({ s: steps, i: -1, t: start || 0 }); };
  Neon.prototype.update = function () {
    for (var i = 0; i < this.prog.length; i++) {
      var p = this.prog[i]; if (--p.t > 0) continue;
      p.i = (p.i + 1) % p.s.length; var q = p.s[p.i]; p.t = typeof q[0] === 'function' ? q[0]() : q[0]; q[1].call(this);
    }
    if (this.lamps) this.lamps.update();
  };
  Neon.prototype.key = function () { var k = '', n; for (n in this.parts) k += this.parts[n].on ? 1 : 0; return this.lamps ? k + '|' + this.lamps.step : k; };
  Neon.prototype.draw = function (g, ox, oy) { for (var n in this.parts) { var p = this.parts[n]; if (!p.on) g.drawImage(p.img, ox + p.x, oy + p.y); }
    g.globalCompositeOperation = 'lighter';
    for (n in this.parts) { p = this.parts[n]; if (p.on && p.halo) g.drawImage(p.halo.img, ox + p.halo.x, oy + p.halo.y); }
    g.globalCompositeOperation = 'source-over'; if (this.lamps) this.lamps.draw(g, ox, oy);
  };

  // ---- Lampadaires : lumière qui descend et tremble parfois, moustiques autour de l'ampoule
  // [x, y de l'ampoule, demi-largeur de l'ampoule, y du sol, demi-largeur au sol, nombre de moustiques]
  var LAMPS = [[328, 82, 11, 331, 66, 5], [559, 111, 10, 333, 58, 6], [665, 155, 8, 327, 46, 5], [739, 187, 6, 324, 34, 4]];
  var LIGHT = [255, 200, 112], HAZE = .21, LIT = 2.6;   // couleur ; brume visible dans le faisceau ; force de l'éclairage sur le décor
  function Lamps(src) {
    var W = src.width, s = src.data;
    this.t = 0; this.step = 0; this.wait = 90;
    this.list = LAMPS.map(function (q) {
      var x0 = q[0] - q[4] - 14, y0 = q[1] - 16, w = (q[4] + 14) * 2, h = q[3] - y0 + 20, c = document.createElement('canvas'), g, im, x, y, i, k, v, m, d, e, f, z;
      c.width = w; c.height = h; g = c.getContext('2d'); im = g.createImageData(w, h);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        if (x + x0 < 0 || x + x0 >= W) continue;
        i = ((y + y0) * W + x + x0) * 4; k = (y * w + x) * 4; z = (y + y0 - q[1]) / (q[3] - q[1]); d = Math.abs(x + x0 - q[0]); m = 0;
        if (z > 0) {   // faisceau : bords doux, plus faible en descendant, arrondi au sol
          e = q[2] + (q[4] - q[2]) * Math.min(1, z); f = Math.max(0, Math.min(1, (e - d) / (3 + e * .45))); m = f * f * (3 - 2 * f) * (.6 + .4 * Math.pow(1 - Math.min(1, z), 1.3));
          if (z > .94) m *= Math.max(0, 1 - Math.pow((z - .94) / .13, 2) - Math.pow(d / q[4], 2) * .25);
        }
        v = Math.hypot(d / 1.5, y + y0 - q[1]); v = .75 * Math.exp(-v * v / 45);   // halo de l'ampoule
        m = Math.max(0, m + ((x + y & 1) - .5) * .02 * (m > .02 ? 1 : 0));   // tramage léger
        for (e = 0; e < 3; e++) im.data[k + e] = Math.min(255, LIGHT[e] * (m * HAZE + v) + s[i + e] * LIGHT[e] / 255 * m * LIT);
        im.data[k + 3] = m + v > .004 ? s[i + 3] : 0;   // le ciel transparent reste transparent
      }
      g.putImageData(im, 0, 0);
      var o = { img: c, x: x0, y: y0, q: q, on: 1, left: 0, bugs: [] };
      for (i = 0; i < q[5]; i++) o.bugs.push({ a: Math.random() * 6.3, s: (.10 + Math.random() * .12) * (i & 1 ? -1 : 1), r: 5 + Math.random() * 9, p: Math.random() * 6.3, x: 0, y: 0 });
      return o;
    });
  }
  Lamps.prototype.update = function () {
    var me = this; this.t++;
    if (--this.wait <= 0) { this.list[Math.random() * this.list.length | 0].left = 24 + Math.random() * 40 | 0; this.wait = 150 + Math.random() * 260; }   // un lampadaire tremble toutes les 2,5 à 7 s
    if (this.t % 5) return;   // 12 poses par seconde : façon pixel art, et léger
    this.step++;
    this.list.forEach(function (o) {
      o.on = 1; if (o.left > 0) { o.left -= 5; o.on = o.left > 0 ? [.35, .6, .85, 1, .5][Math.random() * 5 | 0] : 1; }
      o.bugs.forEach(function (b) {   // moustiques : petits tours irréguliers sous l'ampoule
        b.a += b.s * (1 + Math.random()); b.p += .21; if (Math.random() < .05) b.s = -b.s;
        b.x = Math.round(o.q[0] + Math.cos(b.a) * b.r * 1.5 + Math.random() * 2 - 1); b.y = Math.round(o.q[1] + 6 + Math.sin(b.a * 1.3 + b.p) * b.r * .75 + Math.random() * 2 - 1);
      });
    });
  };
  Lamps.prototype.draw = function (g, ox, oy) {
    g.globalCompositeOperation = 'lighter'; this.list.forEach(function (o) { g.globalAlpha = o.on; g.drawImage(o.img, ox + o.x, oy + o.y); });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    this.list.forEach(function (o) { o.bugs.forEach(function (b, i) { g.fillStyle = o.on < .5 ? '#6d6250' : i % 3 ? '#fff3c8' : '#c9b27a'; if (b.x) g.fillRect(ox + b.x, oy + b.y, 1, 1); }); });
  };

  // Zones à redessiner depuis le dernier dessin : null = tout le décor (un néon a changé), sinon le tour des ampoules, plus le faisceau qui tremble
  Neon.prototype.zones = function () {
    var k = '', n, full, Z = []; if (!this.lamps) return null;
    for (n in this.parts) k += this.parts[n].on ? 1 : 0;
    full = k !== this.last; this.last = k;
    this.lamps.list.forEach(function (o) { Z.push(o.was !== o.on ? [o.x, o.y, o.img.width, o.img.height] : [o.q[0] - 25, o.q[1] - 8, 50, 29]); o.was = o.on; });
    return full ? null : Z;
  };

  function rnd(a, b) { return function () { return a + Math.random() * (b - a) | 0; }; }
  function city(pix) {
    var N = new Neon(pix), on = function (s) { return function () { this.set(s, 1); }; }, off = function (s) { return function () { this.set(s, 0); }; }, i, L;
    // Seules NIGHT CLUB, ARCADE et RAMEN clignotent (choix de Nizar) ; les reflets au sol ne sont pas animés ; les autres enseignes restent allumées.
    // ---- parties (coordonnées dans le décor de 800 x 437) : [x, y, largeur, hauteur]
    N.part('night', [[39, 61, 23, 33], [64, 59, 10, 33], [74, 57, 24, 34], [99, 55, 23, 35], [122, 53, 24, 35]]);
    N.part('club', [[40, 95, 25, 34], [66, 94, 21, 34], [87, 92, 25, 33], [113, 90, 25, 35]]);
    N.part('danceB', [[145, 49, 37, 77]], { tint: 'blue' }); N.part('danceR', [[145, 49, 37, 77]]);
    N.part('ncFrame', [[26, 40, 168, 102]]);
    [65, 80, 94, 108, 123, 137].forEach(function (x, k, a) { N.part('arc' + k, [[x, 162, (a[k + 1] || 152) - x, 31]]); });
    N.part('joyL', [[35, 164, 27, 31]]); N.part('joyR', [[155, 159, 28, 33]]);
    [525, 538, 551, 566, 578].forEach(function (x, k, a) { N.part('ram' + k, [[x, 180, (a[k + 1] || 592) - x, 24]]); });
    N.part('steam0', [[598, 172, 6, 16]]); N.part('steam1', [[604, 172, 5, 16]]); N.part('steam2', [[609, 172, 7, 16]]);

    // ---- NIGHT CLUB : NIGHT, puis CLUB, deux clignotements avec le cadre en alternance, puis longue pause allumée
    N.loop([[36, off('night club')], [34, on('night')], [40, on('club')],
      [24, function () { this.set('night club', 0); this.set('ncFrame', 1); }], [24, function () { this.set('night club', 1); this.set('ncFrame', 0); }],
      [24, function () { this.set('night club', 0); this.set('ncFrame', 1); }], [rnd(200, 340), on('night club')]], 150);
    N.loop([[44, on('danceR danceB')], [22, off('danceB')], [44, on('danceB')], [22, off('danceR')]]);   // danseuse : les deux tubes alternent
    // ---- ARCADE : les lettres s'allument une par une, clignotent, puis une lettre éteinte court dans les deux sens
    L = [[26, off('arc0 arc1 arc2 arc3 arc4 arc5')]];
    for (i = 0; i < 6; i++) L.push([i < 5 ? 9 : 70, on('arc' + i)]);
    L.push([18, off('arc0 arc1 arc2 arc3 arc4 arc5')], [22, on('arc0 arc1 arc2 arc3 arc4 arc5')], [18, off('arc0 arc1 arc2 arc3 arc4 arc5')], [90, on('arc0 arc1 arc2 arc3 arc4 arc5')]);
    [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0].forEach(function (k) { L.push([7, function () { for (var j = 0; j < 6; j++) this.parts['arc' + j].on = j !== k; }]); });
    L.push([rnd(80, 160), on('arc0 arc1 arc2 arc3 arc4 arc5')]); N.loop(L, 40);
    N.loop([[32, function () { this.set('joyL', 1); this.set('joyR', 0); }], [32, function () { this.set('joyL', 0); this.set('joyR', 1); }]]);
    // ---- RAMEN : vapeur animée ; deux clignotements, puis le M grésille comme un tube usé
    N.loop([0, 1, 2].map(function (k) { return [14, function () { for (var j = 0; j < 3; j++) this.parts['steam' + j].on = j !== k; }]; }));
    N.loop([[rnd(150, 260), on('ram0 ram1 ram2 ram3 ram4')], [26, off('ram0 ram1 ram2 ram3 ram4')], [26, on('ram0 ram1 ram2 ram3 ram4')], [26, off('ram0 ram1 ram2 ram3 ram4')], [90, on('ram0 ram1 ram2 ram3 ram4')],
      [4, off('ram2')], [6, on('ram2')], [3, off('ram2')], [rnd(8, 40), on('ram2')], [rnd(5, 50), off('ram2')]], 90);
    N.lamps = new Lamps(N.src);
    return N;
  }
  window.NEON = { city: city };
})();
