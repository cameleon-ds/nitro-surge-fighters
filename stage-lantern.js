/* NITRO SURGE FIGHTERS : lanternes suspendues du DOJO (image de Nizar, stage-dojo-lantern.webp, incluse telle quelle).
   Chaque lanterne tourne autour de son point d'attache, tout en haut, poussée par un vent aléatoire. */
(function () {
  'use strict';
  var IMAGE = 'data:image/webp;base64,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';
  var BOX = [25, 3, 36, 78], PIVOT = 18;   // lanterne dans l'image : x, y, largeur, hauteur ; attache : milieu du haut
  var image = new Image(), SIZES = { large: 1, medium: .74 }, cache = {};
  function sprite(name) {
    if (cache[name]) return cache[name];
    var k = SIZES[name], w = Math.round(BOX[2] * k), h = Math.round(BOX[3] * k), c = document.createElement('canvas'), g; c.width = w; c.height = h;
    g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(image, BOX[0], BOX[1], BOX[2], BOX[3], 0, 0, w, h);
    return cache[name] = { img: c, px: PIVOT * k, frames: null };
  }

  function rotated(sp, a) {   // une image par cran d'angle, préparée une seule fois
    var w = sp.img.width, h = sp.img.height, pad = Math.ceil(h * Math.abs(Math.sin(a)) + w) + 2, padY = Math.ceil(w * Math.abs(Math.sin(a))) + 2;
    var c = document.createElement('canvas'); c.width = pad * 2; c.height = h + padY * 2;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(pad, padY); g.rotate(a); g.drawImage(sp.img, -sp.px, 0);
    return { img: c, ox: pad, oy: padY };
  }

  var MAX = 22 * Math.PI / 180;            // inclinaison maximale
  function Lantern(x, y, sp) {
    this.x = x; this.y = y; this.sp = sp; this.a = 0; this.v = 0; this.gust = 0; this.goal = 0; this.next = 0;
    this.k = .13 / sp.img.height * (.85 + Math.random() * .3);   // un fil long balance plus lentement ; rythme propre à chaque lanterne
    this.step = 1 / sp.img.height;            // un cran d'angle = environ un demi-pixel en bas de la lanterne
    this.n = Math.ceil(MAX / this.step);
    if (!sp.frames) { sp.frames = []; for (var i = -this.n; i <= this.n; i++) sp.frames.push(rotated(sp, i * this.step)); }   // partagé entre les lanternes de même taille
    this.frames = sp.frames;
  }
  Lantern.prototype.update = function (wind) {
    if (--this.next <= 0) { this.goal = (Math.random() - .5) * 1.5; this.next = 18 + Math.random() * 80; }   // tourbillons propres à chaque lanterne
    this.gust += (this.goal - this.gust) * .08;
    this.v += this.k * ((wind + this.gust) * MAX * .43 - this.a); this.v *= .985;
    var r = Math.abs(this.a) / MAX; if (r > .75 && this.a * this.v > 0) this.v *= 1 - (r - .75) * .5;   // freine en douceur près du maximum
    this.a += this.v; if (Math.abs(this.a) > MAX) { this.a = this.a > 0 ? MAX : -MAX; this.v = 0; }
  };
  Lantern.prototype.draw = function (g, ox, oy, still) {
    var f = this.frames[this.n + (still ? 0 : Math.round(-this.a / this.step))];   // angle positif = vers la droite, dans le sens du vent
    g.drawImage(f.img, ox + this.x - f.ox, oy + this.y - f.oy);
  };

  // Vent général : rafales de force et de durée aléatoires, avec des accalmies. Il entre par la porte ouverte (à gauche)
  // et traverse la salle : chaque lanterne le reçoit un peu après la précédente.
  function Scene(list) { this.list = list; this.wind = 0; this.target = 0; this.t = 0; this.past = []; for (var i = 0; i < 128; i++) this.past.push(0); this.n = 0; }
  Scene.prototype.update = function () {
    if (--this.t <= 0) {
      var r = Math.random();
      if (r < .15) { this.target = .1; this.t = 30 + Math.random() * 60; }                                  // accalmie
      else if (r < .6) { this.target = 1 + Math.random() * .9; this.t = 22 + Math.random() * 45; }           // rafale
      else { this.target = Math.random() * 1.6 - .7; this.t = 30 + Math.random() * 70; }                   // brise changeante
    }
    this.wind += (this.target - this.wind) * (this.target > this.wind ? .1 : .045);   // une rafale arrive vite et retombe lentement
    this.past[this.n = (this.n + 1) & 127] = this.wind;
    for (var i = 0; i < this.list.length; i++) this.list[i].update(this.past[(this.n - Math.round(this.list[i].x * .1375) + 128) & 127]);
  };
  Scene.prototype.draw = function (g, ox, oy, still) { for (var i = 0; i < this.list.length; i++) this.list[i].draw(g, ox, oy, still); };

  Scene.prototype.key = function () { return this.list.map(function (l) { return Math.round(l.a / l.step); }).join(); };   // change seulement quand une lanterne change d'image

  image.onload = function () {
    window.LANTERN = {
      dojo: function () {   // positions de l'attache dans le décor de 800 x 437
        return new Scene([
          new Lantern(146, 53, sprite('large')), new Lantern(285, 126, sprite('medium')),
          new Lantern(555, 99, sprite('medium')), new Lantern(717, 54, sprite('large'))
        ]);
      }
    };
  };
  image.src = IMAGE;
})();
