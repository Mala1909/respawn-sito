/* ==========================================================
   Small math + procedural pixel-art helpers.
   Everything is painted into canvas textures at boot, so the
   game ships with zero external art dependencies.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const U = (G.U = {});

  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.approach = (a, b, d) => {
    if (a < b) return Math.min(a + d, b);
    return Math.max(a - d, b);
  };

  U.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s += 0x6d2b79f5;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  U.pick = (arr, r) => arr[Math.floor((r || Math.random()) * arr.length)];

  /* ---------------- colour helpers ---------------- */
  function toRgb(c) {
    if (typeof c === 'number') {
      return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    }
    let s = String(c).replace('#', '');
    if (s.length === 3) s = s.split('').map((x) => x + x).join('');
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  U.toRgb = toRgb;

  U.mix = function (a, b, t) {
    const A = toRgb(a);
    const B = toRgb(b);
    t = U.clamp(t, 0, 1);
    const r = Math.round(A[0] + (B[0] - A[0]) * t);
    const g = Math.round(A[1] + (B[1] - A[1]) * t);
    const bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  };

  U.shade = function (c, amt) {
    return U.mix(c, amt > 0 ? '#ffffff' : '#000000', Math.abs(amt));
  };

  U.alpha = function (c, a) {
    const rgb = toRgb(c);
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
  };

  /* ---------------- pixel painting primitives ---------------- */
  U.px = function (ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Fills an ellipse row by row so edges stay crunchy.
  U.ellipseRows = function (ctx, cx, cy, rx, ry, step, colorFn) {
    step = step || 2;
    for (let y = -ry; y <= ry; y += step) {
      const t = (y + ry) / (2 * ry);
      const w = rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)));
      if (w < 0.4) continue;
      ctx.fillStyle = typeof colorFn === 'function' ? colorFn(t, y) : colorFn;
      ctx.fillRect(Math.round(cx - w), Math.round(cy + y), Math.round(w * 2), step);
    }
  };

  U.pixelEllipse = function (ctx, cx, cy, rx, ry, color, step) {
    U.ellipseRows(ctx, cx, cy, rx, ry, step || 2, color);
  };

  U.outlineEllipse = function (ctx, cx, cy, rx, ry, color, thickness, step) {
    thickness = thickness || 2;
    U.pixelEllipse(ctx, cx, cy, rx + thickness, ry + thickness, color, step);
  };

  U.line = function (ctx, x0, y0, x1, y1, color, size) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    size = size || 2;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    ctx.fillStyle = color;
    while (true) {
      ctx.fillRect(x0, y0, size, size);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) {
        err -= dy;
        x0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        y0 += sy;
      }
    }
  };

  U.poly = function (ctx, pts, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
  };

  U.tri = function (ctx, x0, y0, x1, y1, x2, y2, color) {
    U.poly(ctx, [[x0, y0], [x1, y1], [x2, y2]], color);
  };

  U.radial = function (ctx, cx, cy, r, inner, outer, alpha) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, U.alpha(inner || '#ffffff', alpha === undefined ? 1 : alpha));
    g.addColorStop(0.55, U.alpha(inner || '#ffffff', (alpha === undefined ? 1 : alpha) * 0.35));
    g.addColorStop(1, U.alpha(outer || inner || '#ffffff', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  U.roundRect = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  U.star = function (ctx, cx, cy, r, color) {
    U.px(ctx, cx - 1, cy - r, 2, r * 2 + 1, color);
    U.px(ctx, cx - r, cy - 1, r * 2 + 1, 2, color);
    U.px(ctx, cx - 2, cy - 2, 4, 4, color);
  };

  /* ---------------- texture factory ---------------- */
  U.tex = function (scene, key, w, h, draw) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, w, h);
    const ctx = t.context;
    ctx.imageSmoothingEnabled = false;
    draw(ctx, w, h);
    t.refresh();
    return t;
  };

  // Seeded crack generator used by wood / stone textures.
  U.cracks = function (ctx, x, y, w, h, seed, color, count) {
    const r = U.rng(seed);
    for (let i = 0; i < (count || 4); i++) {
      let cx = x + r() * w;
      let cy = y + r() * h;
      const len = 3 + r() * 9;
      for (let j = 0; j < len; j++) {
        U.px(ctx, cx, cy, 1, 1, color);
        cx += r() > 0.5 ? 1 : -1;
        cy += 1;
      }
    }
  };

  /* ---------------- misc game helpers ---------------- */
  U.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  U.angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);

  U.formatTime = function (ms) {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return m + ':' + String(s % 60).padStart(2, '0');
  };

  U.makeRoundedPanel = function (scene, x, y, w, h, radius, fill, border, borderAlpha) {
    const g = scene.add.graphics();
    g.fillStyle(fill === undefined ? 0x080c1c : fill, 0.58);
    g.fillRoundedRect(x, y, w, h, radius);
    g.lineStyle(2, border === undefined ? 0x9fe8ff : border, borderAlpha === undefined ? 0.28 : borderAlpha);
    g.strokeRoundedRect(x, y, w, h, radius);
    return g;
  };
})();
