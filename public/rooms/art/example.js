/* The Art room's example drawing, made by code: the common at dusk. It stands in on a studio's timeline until
 * the first real drawing is there, and it is always labelled as an example.
 * The way a drawing is built from code (the small "stroke" helper) follows the example in qrious-art
 * (public/js/demo.js, QriousArt by AJ, with thanks, 8 Dec 2026). The picture itself is the Commons' own. */
(function () {
  "use strict";
  var QA = window.QA = window.QA || {};

  QA.exampleDoc = function () {
    var d = QA.newDoc("landscape", "cream", "Example: the common at dusk", "");
    d.id = "example"; d.example = true; d.created = d.updated = 0;
    var rnd = QA.rng(41), seed = 900, t = 300, i, row;

    function stroke(tool, color, size, pts, pace, rest) {
      var p = [];
      for (var k = 0; k < pts.length; k++) {
        p.push(Math.round(pts[k][0] * 10), Math.round(pts[k][1] * 10), Math.round(pts[k][2] * 255), k ? pace : 0, 0);
      }
      d.log.push({ k: "s", tool: tool, color: color, size: size, layer: 1, mirror: 0, seed: seed++, t: Math.round(t), p: p });
      t += pts.length * pace + (rest == null ? 260 + rnd() * 420 : rest);
    }
    function band(y, x0, x1, wave, pr) {
      var pts = [];
      for (var x = x0; x <= x1; x += 26) pts.push([x, y + Math.sin(x / 140 + y) * wave + (rnd() - 0.5) * 6, pr]);
      return pts;
    }
    // Where the grass meets the sky.
    function horizon(x) { return 600 + Math.sin(x / 260) * 16 + Math.sin(x / 90) * 5; }

    // 1. the sky, in three washes: violet above, rose, then lamplight gold at the horizon
    var SKY = ["#565a8c", "#565a8c", "#7b6392", "#b97484", "#e49a6c", "#f2bd6e"];
    for (row = 0; row < SKY.length; row++) stroke("water", SKY[row], 120, band(110 + row * 84, 90, 1510, 10, 0.6), 14, 200);
    // 2. the green, lighter far off and deeper close to
    var GREEN = ["#7fa56a", "#5f8f5a", "#4f7f52", "#3f6b4a", "#3f6b4a", "#2f553c"];
    for (row = 0; row < GREEN.length; row++) stroke("water", GREEN[row], 130, band(680 + row * 84, 90, 1510, 12, 0.62), 14, 200);
    // 3. a path worn by use, wide at your feet and thin where it reaches the horizon
    for (row = 0; row < 3; row++) {
      var track = [];
      for (i = 0; i <= 30; i++) {
        var f = i / 30, y = 1120 - f * 500;
        track.push([800 + Math.sin(f * 2.6) * 110 * (1 - f * 0.4) + (row - 1) * 70 * (1 - f), y, 0.7 - f * 0.4]);
      }
      stroke("water", "#e2c48a", 90 - row * 14, track, 18, 240);
    }
    // 4. the horizon, found with a light pencil line
    var hz = [];
    for (i = 90; i <= 1510; i += 14) hz.push([i, horizon(i) + (rnd() - 0.5) * 3, 0.32]);
    stroke("pencil", "#3a3a44", 3, hz, 6);
    // 5. a tree by the path: the trunk, then the crown as loose loops
    var trunk = [];
    for (i = 0; i <= 20; i++) trunk.push([430 + Math.sin(i / 4) * 5, 640 - i * 9, 0.7 - i * 0.012]);
    stroke("pencil", "#2b2b33", 9, trunk, 12);
    for (row = 0; row < 5; row++) {
      var loop = [], cx = 430 + (row - 2) * 34, cy = 420 - Math.abs(row - 2) * -16, r = 62 - Math.abs(row - 2) * 9;
      for (i = 0; i <= 44; i++) {
        var a = i / 44 * 6.2832 * 1.15 + row;
        loop.push([cx + Math.cos(a) * r * (0.9 + rnd() * 0.2), cy + Math.sin(a) * r * 0.82 * (0.9 + rnd() * 0.2), 0.5]);
      }
      stroke("pencil", "#27402f", 6, loop, 9, 160);
    }
    stroke("water", "#3f6b4a", 150, [[380, 430, 0.6], [430, 400, 0.7], [480, 430, 0.6]], 60);
    // 6. the studio: a small roof and walls in ink, and a window with the lamp lit
    var hx = 1150, hy = horizon(1150);
    stroke("ink", "#1d1d24", 5, [[hx - 58, hy], [hx - 58, hy - 70], [hx, hy - 118], [hx + 58, hy - 70], [hx + 58, hy]].reduce(function (pts, c, n, all) {
      if (n === 0) return [[c[0], c[1], 0.7]];
      var b = all[n - 1];
      for (var s = 1; s <= 8; s++) pts.push([b[0] + (c[0] - b[0]) * s / 8, b[1] + (c[1] - b[1]) * s / 8, 0.7]);
      return pts;
    }, []), 16);
    stroke("water", "#f2c230", 44, [[hx - 6, hy - 44, 0.8], [hx + 6, hy - 40, 0.8]], 90);
    stroke("ink", "#1d1d24", 3, [[hx - 18, hy - 58, 0.6], [hx + 18, hy - 58, 0.6], [hx + 18, hy - 26, 0.6], [hx - 18, hy - 26, 0.6], [hx - 18, hy - 58, 0.6]], 40);
    // 7. a line that goes wrong, then undo (a replay shows everything)
    var bad = [];
    for (i = 0; i < 30; i++) bad.push([760 + i * 9, 520 + Math.sin(i / 2) * 22, 0.5]);
    stroke("pencil", "#3a3a44", 4, bad, 8, 600);
    d.log.push({ k: "undo", t: Math.round(t) }); t += 600;
    // 8. grass, in quick pencil ticks, closer together near your feet
    for (i = 0; i < 46; i++) {
      var gx = 120 + rnd() * 1360, gy = 700 + rnd() * 400, h = 16 + (gy - 700) / 14;
      if (Math.abs(gx - 800) < 150 && gy > 760) continue;
      stroke("pencil", "#1f3a2a", 3, [[gx, gy, 0.6], [gx + 3, gy - h * 0.5, 0.5], [gx + 8, gy - h, 0.3]], 12, 40);
    }
    // 9. last, the moon: lifted out of the sky with the rubber
    var moon = [];
    for (i = 0; i <= 16; i++) moon.push([1010 + Math.cos(i / 16 * 6.2832) * 9, 240 + Math.sin(i / 16 * 6.2832) * 9, 0.6]);
    stroke("eraser", "#000000", 46, moon, 26);
    return d;
  };
})();
