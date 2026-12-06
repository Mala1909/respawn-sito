/* ==========================================================
   VFX — effetti disegnati con PixelLab (game pack in assets/vfx/<codice>/).
   I dati (fogli, offset, tempi) li scrive build_vfx.py in src/vfx-data.js.

   Ogni effetto ha delle clip:
     whole   effetto intero senza personaggio
     behind  la parte dietro al personaggio     front  la parte davanti
     <pezzo> un pezzo solo (role: cast, projectile, impact, linger, ...)
   Le clip sono disegnate guardando a DESTRA: con flip:true si specchiano.
   x,y = punto di ancoraggio: i piedi di chi lancia (o l'origine dell'effetto).
   ========================================================== */
(function () {
  const G = window.GLOO;
  const V = (G.VFX = {});
  const BASE = 'assets/vfx/';

  const texKey = (code, name, i) => 'vfx_' + code + '_' + name + '_' + i;
  const animKey = (code, name) => 'vfx:' + code + ':' + name;
  const data = (code) => (G.VFX_DATA && G.VFX_DATA[code]) || null;

  V.has = function (code, name) {
    const d = data(code);
    return !!(d && (!name || d.clips[name]));
  };

  /* Durata di una clip in ms (alla velocità dell'effetto). */
  V.duration = function (code, name) {
    const d = data(code);
    const c = d && d.clips[name || 'whole'];
    return c ? (c.n * 1000) / d.fps : 0;
  };

  /* Ritardo (ms) con cui la clip parte dentro l'effetto originale. */
  V.startDelay = function (code, name) {
    const d = data(code);
    const c = d && d.clips[name || 'whole'];
    return c ? (c.st * 1000) / d.fps : 0;
  };

  V.preload = function (scene) {
    const D = G.VFX_DATA || {};
    Object.keys(D).forEach((code) => {
      Object.keys(D[code].clips).forEach((name) => {
        const c = D[code].clips[name];
        c.s.forEach((sh, i) => {
          const key = texKey(code, name, i);
          if (scene.textures.exists(key)) return;
          scene.load.spritesheet(key, BASE + code + '/' + sh[0], {
            frameWidth: c.w,
            frameHeight: c.h,
            endFrame: sh[1] - 1
          });
        });
      });
    });
  };

  function ensureAnim(scene, code, name, c, fps) {
    const k = animKey(code, name);
    if (!scene.anims.exists(k)) {
      const frames = [];
      c.s.forEach((sh, i) => {
        for (let f = 0; f < sh[1]; f++) frames.push({ key: texKey(code, name, i), frame: f });
      });
      scene.anims.create({ key: k, frames, frameRate: fps, repeat: 0 });
    }
    return k;
  }

  /* Fa partire una clip. Restituisce lo sprite (o null se l'effetto manca).
     opts:
       flip     specchia (chi lancia guarda a sinistra)
       depth    profondità (default G.DEPTH.FX)
       scale    ingrandimento intero (default 1)
       delay    ms prima di partire
       sync     true = parte con il ritardo che aveva nell'effetto (start_frame)
       loop     ripeti (default: quello della clip)
       follow   oggetto da seguire (x,y presi da lui ogni frame); dx,dy spostano l'ancora
       noMoves  ignora gli spostamenti registrati (pezzi in volo mossi dal codice)
       center   true = centra il fotogramma sull'ancora invece di usare l'offset
       alpha, blend, tint, fps, onDone */
  V.play = function (scene, code, name, x, y, opts) {
    opts = opts || {};
    name = name || 'whole';
    const d = data(code);
    const c = d && d.clips[name];
    if (!c || !scene || !scene.textures || !scene.textures.exists(texKey(code, name, 0))) return null;
    const fps = opts.fps || d.fps;
    const k = ensureAnim(scene, code, name, c, d.fps);
    const s = opts.scale || 1;
    const flip = !!opts.flip;
    const spr = scene.add.sprite(x, y, texKey(code, name, 0), 0);
    spr.setOrigin(0, 0).setScale(s).setFlipX(flip);
    spr.setDepth(opts.depth != null ? opts.depth : G.DEPTH.FX);
    if (opts.alpha != null) spr.setAlpha(opts.alpha);
    if (opts.blend != null) spr.setBlendMode(opts.blend);
    if (opts.tint != null) spr.setTint(opts.tint);
    spr.vfx = { code, name, flip };

    let fi = 0;
    const place = () => {
      const f = opts.follow;
      // dx è "in avanti": si specchia insieme alla clip
      const ax = (f ? f.x : x) + (flip ? -1 : 1) * (opts.dx || 0);
      const ay = (f ? f.y : y) + (opts.dy || 0);
      let ox = opts.center ? -c.w / 2 : c.ox;
      let oy = opts.center ? -c.h / 2 : c.oy;
      if (c.mv && !opts.noMoves && !opts.center && c.mv[fi]) {
        ox += c.mv[fi][0];
        oy += c.mv[fi][1];
      }
      const px = flip ? ax - (ox + c.w) * s : ax + ox * s;
      spr.setPosition(Math.round(px), Math.round(ay + oy * s));
    };

    const loop = opts.loop != null ? !!opts.loop : !!c.loop;
    let updater = null;
    if (opts.follow) {
      updater = () => {
        if (!spr.active) return;
        if (!opts.follow.active && opts.follow.active !== undefined) {
          spr.destroy();
          return;
        }
        place();
      };
      scene.events.on('update', updater);
      spr.once('destroy', () => scene.events && scene.events.off('update', updater));
    }

    spr.on('animationupdate', (a, fr) => {
      fi = fr.index - 1;
      place();
    });
    if (!loop) {
      spr.on('animationcomplete', () => {
        if (opts.onDone) opts.onDone();
        spr.destroy();
      });
    }

    const start = () => {
      if (!spr.active) return;
      spr.setVisible(true);
      fi = 0;
      place();
      spr.play({ key: k, repeat: loop ? -1 : 0, frameRate: fps });
    };
    const delay = (opts.delay || 0) + (opts.sync ? (c.st * 1000) / d.fps : 0);
    place();
    if (delay > 0) {
      spr.setVisible(false);
      scene.time.delayedCall(delay, start);
    } else start();
    return spr;
  };

  /* Effetto intero intorno a un personaggio: la parte "behind" sotto di lui,
     la parte "front" sopra. Se mancano, usa "whole" davanti. */
  V.around = function (scene, code, target, opts) {
    opts = Object.assign({}, opts || {});
    const depth = target && target.depth != null ? target.depth : G.DEPTH.PLAYER;
    const x = opts.x != null ? opts.x : target.x;
    const y = opts.y != null ? opts.y : target.y;
    const out = [];
    if (V.has(code, 'behind') || V.has(code, 'front')) {
      if (V.has(code, 'behind')) out.push(V.play(scene, code, 'behind', x, y, Object.assign({}, opts, { depth: depth - 0.5 })));
      if (V.has(code, 'front')) out.push(V.play(scene, code, 'front', x, y, Object.assign({}, opts, { depth: depth + 0.5 })));
    } else {
      out.push(V.play(scene, code, 'whole', x, y, Object.assign({ depth: depth + 0.5 }, opts)));
    }
    return out.filter(Boolean);
  };

  /* Clip in loop che segue un oggetto (proiettili): centrata su di lui,
     girata secondo la sua velocità. Sparisce con lui. */
  V.attach = function (scene, code, name, target, opts) {
    opts = opts || {};
    const vx = target.body && target.body.velocity ? target.body.velocity.x : 0;
    const flip = opts.flip != null ? opts.flip : vx < 0;
    return V.play(scene, code, name, target.x, target.y, Object.assign({ loop: true, center: true, follow: target, flip }, opts));
  };
})();
