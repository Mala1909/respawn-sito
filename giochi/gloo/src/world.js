/* ==========================================================
   WorldScene — base condivisa da livelli e boss.
   Gestisce input, pausa, proiettili, FX, cristalli, morte.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  G.WorldScene = class WorldScene extends Phaser.Scene {
    constructor(key) {
      super({ key: key });
    }

    init(data) {
      this.sceneData = data || {};
      this.levelId = this.sceneData.levelId || this.levelId || '1-1';
      this.player = null;
      this.enemies = [];
      this.crystals = [];
      this.projectiles = [];
      this.crystals = [];
      this.fragileBlocks = [];
      this.gates = [];
      this.switches = [];
      this.levers = [];
      this.dead = false;
      this.finished = false;
      this._shuttingDown = false;
      this.intro = false;
      this.godMode = false;
      this.timeAcc = 0;
      this.timeSlow = 0;
      this.timeSlowVeil = null;
      this.deathHandled = false;
      G.run.levelId = this.levelId;
    }

    create() {
      // Se la scena era stata fermata con prepareSceneExit(), la fisica
      // potrebbe essere rimasta in pausa: riprendila sempre a ogni avvio.
      try { if (this.physics && this.physics.resume) this.physics.resume(); } catch (e) {}
      this.physics.world.gravity.y = G.GRAVITY;
      this.cameras.main.setBackgroundColor('#0b0718');
      this.cameras.main.setRoundPixels(true);

      this.enemyGroup = this.physics.add.group();
      this.playerShots = this.physics.add.group({ allowGravity: false });
      this.enemyShots = this.physics.add.group({ allowGravity: false });

      G.buildBackdrop(this, { mode: this.backdropMode || 'level' });

      this.buildWorld();

      this.worldW = this.worldW || 1280;
      this.worldH = this.worldH || 720;
      // Il fondo fisico è molto sotto lo schermo: così si può cadere nei vuoti.
      // La morte scatta prima del limite, in fallIntoVoid().
      this.physics.world.setBounds(0, 0, this.worldW, this.worldH + 900);

      const sp = this.spawnPoint || { x: 120, y: 480 };
      this.player = new G.Player(this, sp.x, sp.y);
      G.run.levelName = this.levelName || G.LEVEL_NAMES[this.levelId] || 'The Metallic Woods';
      G.run.levelId = this.levelId;
      G.run.deathCause = '';
      // Aggiorna/crea il salvataggio della partita in corso.
      G.saveRun();

      this.setupCommonCollisions();
      if (this.setupCollisions) this.setupCollisions();
      this.setupCamera();
      this.inputMgr = new G.InputManager(this);
      this.setupPauseHandlers();
      this.launchUI();

      this.events.once('shutdown', this.cleanupWorld, this);
      this.cameras.main.fadeIn(350, 0, 0, 0);

      this.time.delayedCall(40, () => {
        G.bus.emit('ui:mode', 'play');
        G.bus.emit('level:start', {
          name: this.levelName || G.LEVEL_NAMES[this.levelId],
          subtitle: this.levelSubtitle || 'WORLD 1'
        });
      });
    }

    launchUI() {
      if (!this.scene.isActive('UI')) this.scene.launch('UI');
      this.scene.bringToTop('UI');
    }

    setupCommonCollisions() {
      if (this.layer && this.player) {
        this.physics.add.collider(this.player, this.layer);
      }
      if (this.layer && this.enemyGroup) {
        this.physics.add.collider(
          this.enemyGroup,
          this.layer,
          null,
          (a, b) => {
            const enemy = a && a.isFlyer !== undefined ? a : b;
            return !!enemy && !enemy.isFlyer;
          },
          this
        );
      }
      if (this.player && this.enemyGroup) {
        this.physics.add.overlap(this.player, this.enemyGroup, (a, b) => {
          const enemy = a === this.player ? b : a;
          if (!enemy || !enemy.active || enemy.dead || enemy.swallowing || this.finished) return;
          enemy.touchPlayer();
        });
      }
      if (this.playerShots && this.enemyGroup) {
        this.physics.add.overlap(this.playerShots, this.enemyGroup, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          const enemy = proj === a ? b : a;
          this.projectileHitEnemy(proj, enemy);
        });
      }
      if (this.enemyShots && this.player) {
        this.physics.add.overlap(this.enemyShots, this.player, (a, b) => {
          const proj = a && a.getData && a.getData('damage') ? a : b;
          if (!proj || !proj.active) return;
          const dmg = proj.getData('damage') || 10;
          this.player.takeDamage(dmg, proj.x);
          this.burstAt(proj.x, proj.y, 'spark', 5, 0xff8aa8);
          proj.destroy();
        });
      }
    }

    setupCamera() {
      const cam = this.cameras.main;
      cam.setZoom(this.cameraZoom || 1);
      cam.setBounds(0, 0, this.worldW, Math.min(this.worldH, 720));
      cam.startFollow(this.player, true, 0.12, 0.12);
      cam.setDeadzone(200, 130);
      cam.setFollowOffset(0, 30);
    }

    setupPauseHandlers() {
      this._pauseHandler = () => this.openPause();
      G.bus.on('request-pause', this._pauseHandler);
      this._visibilityHandler = () => {
        if (document.hidden) this.openPause();
      };
      document.addEventListener('visibilitychange', this._visibilityHandler);
    }

    cleanupWorld() {
      this._shuttingDown = true;
      G.bus.off('request-pause', this._pauseHandler);
      document.removeEventListener('visibilitychange', this._visibilityHandler);
      G.Audio.vacuumStop();
      if (this.player && this.player.vacuum) this.player.vacuum.destroy();
      if (this.timeSlowVeil && this.timeSlowVeil.active) this.timeSlowVeil.destroy();
      this.timeSlowVeil = null;
      G.Audio.duck(false);
      this.projectiles.forEach((p) => {
        if (p && p.trailEmitter) p.trailEmitter.destroy();
      });
      this.projectiles = [];
    }

    openPause() {
      if (!this.scene.isActive() || this.scene.isPaused()) return;
      if (this.finished) return;
      if (this.player && this.player.dead) return;
      G.saveRun();
      G.Audio.vacuumStop();
      G.Audio.duck(true);
      this.scene.pause();
      this.scene.launch('Pause', { from: this.scene.key });
      this.scene.bringToTop('Pause');
    }

    update(time, delta) {
      if (!this.player || this._shuttingDown) return;
      const dt = Math.min(delta, 48) / 1000;
      this.timeAcc += dt;
      this.timeSlow = Math.max(0, this.timeSlow || 0);
      if (this.timeSlow > 0) this.timeSlow = Math.max(0, this.timeSlow - dt);
      const slowMul = this.timeSlow > 0 ? 0.35 : 1;

      this.inputMgr.update();
      if (this.inputMgr.justPause()) {
        this.openPause();
        return;
      }

      this.player.update(dt, this.inputMgr);

      if (!this.finished && !this.player.dead && this.player.y > this.worldH + 40) {
        this.fallIntoVoid();
      }

      if (!this.finished) {
        for (const e of this.enemies) {
          if (e && e.active && !e.dead) {
            if (e.y > this.worldH + 220) e.die(true);
            else e.update(dt * slowMul, time);
          }
        }
        this.updateCrystals(dt, time);
        this.updateProjectiles(dt);
        if (this.updateWorld) this.updateWorld(time, dt);
      }
      G.updateBackdrop(this, time);
    }

    /* ---------------- proiettili ---------------- */
    spawnPlayerProjectile(cfg) {
      if (!this.playerShots || !this.playerShots.children) return null;
      const spr = this.playerShots.create(cfg.x, cfg.y, cfg.texture);
      if (!spr) return null;
      spr.setDepth(G.DEPTH.FX);
      spr.setScale(cfg.scale || 1);
      spr.body.setAllowGravity(!!cfg.gravity);
      if (cfg.gravity) spr.body.setGravityY(cfg.gravity);
      spr.setVelocity(cfg.vx || 0, cfg.vy || 0);
      if (cfg.tint !== undefined) spr.setTint(cfg.tint);
      spr.setData('damage', cfg.damage || 10);
      spr.setData('kind', cfg.kind || 'shot');
      spr.setData('life', cfg.life || 1.4);
      spr.setData('hits', new Set());
      spr.spin = cfg.spin || 0;
      spr.updateFn = null;

      if (cfg.trail && this.textures.exists(cfg.trail)) {
        spr.trailEmitter = this.add.particles(0, 0, cfg.trail, {
          follow: spr,
          lifespan: 220,
          speed: { min: 4, max: 30 },
          scale: { start: 0.55, end: 0 },
          alpha: { start: 0.55, end: 0 },
          frequency: 32,
          blendMode: 'ADD'
        });
        spr.trailEmitter.setDepth(G.DEPTH.FX - 1);
      }

      if (cfg.fx) this.attachProjectileFx(spr, cfg.fx);

      this.projectiles.push(spr);
      return spr;
    }

    /* Effetti PixelLab dei proiettili del giocatore (vedi G.PFX in ability.js).
       fx = { code, fly, flyOpts, extra: [[code, clip]], impact, hit: [code, clip] }
       - fly: clip in loop attaccata al proiettile; la texture vecchia diventa
         invisibile (il proiettile resta vivo: hitbox e collisioni uguali).
       - impact: clip che parte dove il proiettile muore (colpo o fine vita).
       - hit: clip sul nemico colpito (proiettili che passano attraverso). */
    attachProjectileFx(spr, fx) {
      const P = G.PFX;
      if (!P || !G.VFX) return;
      spr.fx = fx;
      spr.fxFlip = spr.body && spr.body.velocity.x < 0;
      if (fx.fly && P.ok(fx.code, fx.fly)) {
        G.VFX.attach(this, fx.code, fx.fly, spr, Object.assign({ depth: G.DEPTH.FX }, fx.flyOpts || {}));
        spr.setAlpha(0);
      }
      (fx.extra || []).forEach((e) => {
        if (P.ok(e[0], e[1])) G.VFX.attach(this, e[0], e[1], spr, Object.assign({ depth: G.DEPTH.FX + 0.1 }, e[2] || {}));
      });
      if (fx.impact) {
        spr.once('destroy', () => {
          // niente effetti mentre la scena si chiude o riparte
          if (this._shuttingDown || !this.sys || this.sys.settings.status !== Phaser.Scenes.RUNNING) return;
          if (spr.fxNoImpact) return;
          this.playProjectileImpact(fx, spr.x, spr.y, spr.fxFlip);
        });
      }
    }

    playProjectileImpact(fx, x, y, flip) {
      const P = G.PFX;
      if (fx.impact === 'venom') {
        // p19: si salta il baccello in volo e parte lo schizzo; nella clip
        // la pozza è ~99 px davanti all'ancora e poggia ~5 px sotto i piedi.
        const ax = x - (flip ? -1 : 1) * 99;
        const ay = y + 4;
        const b = P.play(this, 'p19', 'behind', ax, ay, { flip, depth: G.DEPTH.FX - 0.5 });
        const f = P.play(this, 'p19', 'front', ax, ay, { flip, depth: G.DEPTH.FX });
        P.startAt(b, 'p19', 'behind', 10);
        P.startAt(f, 'p19', 'front', 11);
        return !!f;
      }
      return !!P.play(this, fx.code, fx.impact, x, y, { center: true, flip });
    }

    spawnEnemyProjectile(cfg) {
      if (!this.enemyShots || !this.enemyShots.children) return null;
      const spr = this.enemyShots.create(cfg.x, cfg.y, cfg.texture);
      if (!spr) return null;
      spr.setDepth(G.DEPTH.FX);
      spr.setScale(cfg.scale || 1);
      spr.body.setAllowGravity(!!cfg.gravity);
      if (cfg.gravity) spr.body.setGravityY(cfg.gravity);
      const slow = this.timeSlow > 0 ? 0.4 : 1;
      spr.setVelocity((cfg.vx || 0) * slow, (cfg.vy || 0) * slow);
      spr.setData('damage', cfg.damage || 10);
      spr.setData('life', cfg.life || 1.8);
      spr.spin = cfg.spin || 0;
      spr.updateFn = null;
      this.projectiles.push(spr);
      return spr;
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        if (!p || !p.active) {
          if (p && p.trailEmitter) p.trailEmitter.destroy();
          this.projectiles.splice(i, 1);
          continue;
        }
        if (p.updateFn) p.updateFn(p, dt);
        if (!p.active) {
          if (p.trailEmitter) p.trailEmitter.destroy();
          this.projectiles.splice(i, 1);
          continue;
        }
        if (p.spin) p.rotation += p.spin * dt;
        const life = p.getData('life') - dt;
        p.setData('life', life);
        if (
          life <= 0 ||
          p.x < -80 ||
          p.x > this.worldW + 80 ||
          p.y < -120 ||
          p.y > 780
        ) {
          if (life <= 0 && p.getData('kind') === 'bomb') this.explodeBomb(p.x, p.y);
          if (p.trailEmitter) p.trailEmitter.destroy();
          p.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    projectileHitEnemy(proj, enemy) {
      if (!proj.active || !enemy || !enemy.active || enemy.dead || enemy.swallowing) return;
      const kind = proj.getData('kind');
      // Le cariche del vuoto sono dirette agli scudi: non si fermano sui minion.
      if (kind === 'voidbolt') return;
      const dmg = proj.getData('damage') || 10;
      // i proiettili con effetto PixelLab hanno già il loro impatto
      const fx = proj.fx;
      if (kind === 'bomb' || kind === 'mine') {
        this.explodeBomb(proj.x, proj.y, kind === 'mine' ? 'p12' : 'p09');
        proj.destroy();
        return;
      }
      if (kind === 'laser') {
        const hits = proj.getData('hits');
        if (hits.has(enemy)) return;
        hits.add(enemy);
        enemy.hit(dmg, proj.x);
        this.burstAt(enemy.x, enemy.y, 'spark', 6, 0xff8ab0);
        return;
      }
      if (kind === 'venom') {
        enemy.poisonTimer = 4;
        enemy.poisonTick = 0;
        if (!fx || !G.PFX.ok('p19', 'front')) this.burstAt(proj.x, proj.y, 'spark', 8, 0x8dff5e);
        proj.destroy();
        return;
      }
      if (kind === 'blade') {
        const hits = proj.getData('hits');
        if (hits.has(enemy)) return;
        hits.add(enemy);
        enemy.hit(dmg, proj.x);
        const shown = fx && fx.hit && G.PFX.play(this, fx.hit[0], fx.hit[1], enemy.x, enemy.y, { center: true, flip: proj.body && proj.body.velocity.x < 0 });
        if (!shown) this.burstAt(enemy.x, enemy.y, 'spark', 6, 0x7dffd8);
        return;
      }
      if (kind === 'fire') {
        enemy.hit(dmg, proj.x);
        if (!fx || !G.PFX.ok(fx.code, fx.impact)) this.burstAt(proj.x, proj.y, 'spark', 8, 0xffb347);
        proj.destroy();
        return;
      }
      enemy.hit(dmg, proj.x);
      this.burstAt(proj.x, proj.y, 'spark', 5, 0x9fe8ff);
      proj.destroy();
    }

    /* ---------------- bomba della forma Blast ---------------- */
    // code: effetto PixelLab dello scoppio (p09 bomba, p12 mina)
    explodeBomb(x, y, code) {
      code = code || 'p09';
      const fx = G.PFX && G.PFX.play(this, code, 'cartoon_boom', x, y, { center: true, dy: -8 });
      if (!fx) {
        this.ringFX(x, y, 120, 0xffc45e, 460);
        this.sparkleBurst(x, y, 0xff8a3d, 20);
        this.dustPuff(x, y, 0x8a7a68, 5);
      }
      this.cameras.main.shake(180, 0.006);
      G.Audio.sfx('pound');
      for (const e of this.enemies || []) {
        if (!e || !e.active || e.dead) continue;
        if (Math.hypot(e.x - x, e.y - y) < 125) e.hit(34, x);
      }
      this.breakFragileNear(x, y, 100);
      this.triggerHeavySwitch(x, y, 110);
      if (this.breakBlastGates) this.breakBlastGates(x, y, 120);
    }

    /* ---------------- cristalli ---------------- */
    spawnCrystal(tx, ty, value, id, big) {
      const x = tx * 32 + 16;
      const y = ty * 32 + 16;
      const key = big ? 'crystal_big' : 'crystal';
      const spr = this.add.image(x, y, key);
      spr.setDepth(G.DEPTH.PROP);
      const glow = this.add.image(x, y, 'glow');
      glow.setDepth(G.DEPTH.PROP - 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(0x6ff3ff);
      glow.setAlpha(0.3);
      glow.setScale(big ? 0.7 : 0.45);
      const c = {
        id,
        x,
        y,
        baseY: y,
        value,
        big: !!big,
        sprite: spr,
        glow,
        alive: true,
        phase: Math.random() * Math.PI * 2,
        magnet: 0
      };
      this.crystals.push(c);
      return c;
    }

    collectCrystal(c) {
      if (!c.alive) return;
      c.alive = false;
      G.run.gems = Math.min(G.MAX_GEMS, (G.run.gems || 0) + c.value);
      G.addCrystalBank(c.value);
      if (!G.run.collected[this.levelId]) G.run.collected[this.levelId] = [];
      G.run.collected[this.levelId].push(c.id);
      G.Audio.sfx('gem');
      this.sparkleBurst(c.x, c.y, c.big ? 0xbffcff : 0x6ff3ff, c.big ? 20 : 10);
      c.sprite.destroy();
      c.glow.destroy();
    }

    updateCrystals(dt, time) {
      const p = this.player;
      if (!p) return;
      for (const c of this.crystals) {
        if (!c.alive) continue;
        if (c.magnet > 0) {
          c.magnet -= dt;
          const dx = p.x - c.x;
          const dy = p.y - c.y;
          const d = Math.hypot(dx, dy) || 1;
          const speed = 840;
          c.x += (dx / d) * speed * dt;
          c.y += (dy / d) * speed * dt;
          c.sprite.x = c.x;
          c.sprite.y = c.y;
          c.glow.x = c.x;
          c.glow.y = c.y;
          if (d < 30) this.collectCrystal(c);
        } else {
          c.sprite.y = c.baseY + Math.sin(time * 0.003 + c.phase) * 4;
          c.sprite.rotation = Math.sin(time * 0.002 + c.phase) * 0.08;
          c.glow.y = c.sprite.y;
          c.glow.x = c.x;
          c.glow.alpha = 0.24 + Math.sin(time * 0.004 + c.phase) * 0.1;
          // raccolta a contatto
          const d = Math.hypot(p.x - c.x, p.y - c.sprite.y);
          if (d < 30) this.collectCrystal(c);
        }
      }
    }

    attractCrystals(x, y, radius, duration) {
      for (const c of this.crystals) {
        if (!c.alive) continue;
        const d = Math.hypot(c.x - x, c.y - y);
        if (d < radius) c.magnet = Math.max(c.magnet, duration || 1.2);
      }
    }

    /* ---------------- FX ----------------
       Tutti gli effetti del gioco passano da qui (scoppi, scintille, polvere,
       anelli), quindi ogni miglioramento vale per tutti i mondi e i boss.
       - Budget: se ci sono già tante particelle vive, gli scoppi nuovi ne
         usano meno (telefoni).
       - Gli scoppi "grandi" (>= FX_BIG particelle) aggiungono un bagliore al
         centro e un nucleo di luce bianca; quelli piccoli (scie da 1-2
         particelle chiamate ogni frame) restano leggeri. */
    fxBudget(n) {
      const live = this._fxLive || 0;
      if (live > 320) return Math.max(1, Math.round(n * 0.35));
      if (live > 200) return Math.max(1, Math.round(n * 0.65));
      return n;
    }

    fxTrack(n, ms) {
      this._fxLive = (this._fxLive || 0) + n;
      this.time.delayedCall(ms, () => {
        this._fxLive = Math.max(0, (this._fxLive || 0) - n);
      });
    }

    // Colore più scuro della stessa tinta: le particelle sfumano bianco → colore → scuro.
    fxDarken(color, k) {
      const r = (color >> 16) & 255, g = (color >> 8) & 255, b = color & 255;
      return (Math.round(r * k) << 16) | (Math.round(g * k) << 8) | Math.round(b * k);
    }

    // Bagliore morbido che si accende e si spegne al centro di uno scoppio.
    glowFlash(x, y, color, size, duration) {
      const g = this.add.image(x, y, 'glow');
      g.setDepth(G.DEPTH.FX);
      g.setBlendMode(Phaser.BlendModes.ADD);
      g.setTint(color === undefined ? 0xffffff : color);
      g.setScale((size || 1) * 0.25);
      g.setAlpha(0.75);
      this.tweens.add({
        targets: g,
        scale: (size || 1) * 0.85,
        alpha: 0,
        duration: duration || 200,
        ease: 'Quad.easeOut',
        onComplete: () => g.destroy()
      });
    }

    spawnBurst(x, y, texture, count, opts) {
      opts = Object.assign({}, opts || {});
      count = this.fxBudget(count || 8);
      const big = count >= G.FX_BIG;
      const tint = opts.tint;
      const add = (opts.blendMode || 'ADD') === 'ADD';
      // Le particelle luminose partono bianche e sfumano nel loro colore.
      if (add && tint !== undefined && opts.color === undefined) {
        opts.color = [0xffffff, tint, this.fxDarken(tint, 0.55)];
        opts.colorEase = 'Quad.easeOut';
        delete opts.tint;
      }
      const lifespan = Math.round((opts.lifespan || 420) * 1.3);
      // Restano grandi più a lungo e si spengono verso la fine.
      const sc = opts.scale || { start: 0.8, end: 0 };
      const cfg = Object.assign(
        {
          speed: { min: 30, max: 130 },
          alpha: { start: 1, end: 0, ease: 'Quad.easeIn' },
          rotate: { min: 0, max: 360 },
          blendMode: 'ADD',
          emitting: false
        },
        opts,
        {
          lifespan: { min: Math.round(lifespan * 0.6), max: lifespan },
          scale: typeof sc === 'object' && sc.start !== undefined
            ? { start: sc.start * 1.15, end: sc.end || 0, ease: 'Cubic.easeIn' }
            : sc
        }
      );
      const em = this.add.particles(x, y, texture, cfg);
      em.setDepth(G.DEPTH.FX);
      em.explode(count);
      this.fxTrack(count, lifespan);
      this.time.delayedCall(lifespan + 80, () => {
        if (em) em.destroy();
      });
      if (big && add && !opts.noCore) {
        const c = tint !== undefined ? tint : 0xffffff;
        this.glowFlash(x, y, c, 0.5 + count * 0.025, 200);
        // Nucleo: pochi punti bianchi veloci e brevissimi.
        const n = Math.max(2, Math.round(count * 0.35));
        const core = this.add.particles(x, y, 'fx_soft', {
          speed: { min: 60, max: 220 },
          lifespan: { min: 120, max: 240 },
          scale: { start: 0.55, end: 0 },
          alpha: { start: 1, end: 0 },
          blendMode: 'ADD',
          emitting: false
        });
        core.setDepth(G.DEPTH.FX + 1);
        core.explode(n);
        this.fxTrack(n, 260);
        this.time.delayedCall(320, () => {
          if (core) core.destroy();
        });
      }
    }

    // Schegge colorate che volano e ricadono (scoppi, morti dei nemici).
    shardBurst(x, y, color, count, power) {
      count = this.fxBudget(count || 6);
      const p = power || 1;
      const em = this.add.particles(x, y, 'fx_shard', {
        speed: { min: 90 * p, max: 260 * p },
        angle: { min: 0, max: 360 },
        lifespan: { min: 320, max: 560 },
        scaleX: { start: 0.9, end: 0.2 },
        scaleY: { start: 1.1, end: 0.3 },
        rotate: { start: 0, end: 540 },
        gravityY: 520,
        alpha: { start: 1, end: 0, ease: 'Quad.easeIn' },
        color: [0xffffff, color, this.fxDarken(color, 0.5)],
        colorEase: 'Quad.easeOut',
        blendMode: 'ADD',
        emitting: false
      });
      em.setDepth(G.DEPTH.FX);
      em.explode(count);
      this.fxTrack(count, 560);
      this.time.delayedCall(640, () => {
        if (em) em.destroy();
      });
    }

    burstAt(x, y, texture, count, tint) {
      this.spawnBurst(x, y, texture, count, {
        speed: { min: 50, max: 180 },
        scale: { start: 0.75, end: 0 },
        tint: tint,
        lifespan: 380
      });
      if ((count || 0) >= G.FX_BIG && tint !== undefined) this.shardBurst(x, y, tint, Math.round(count * 0.5), 0.8);
    }

    // Alias storico usato dal dash; evita errori se qualche forma lo richiama.
    hitBurst(x, y, tint) {
      this.burstAt(x, y, 'spark', 6, tint);
    }

    sparkleBurst(x, y, color, count) {
      this.spawnBurst(x, y, 'spark', count || 8, {
        speed: { min: 30, max: 170 },
        scale: { start: 0.9, end: 0 },
        tint: color,
        lifespan: 480,
        gravityY: 60
      });
    }

    // Soffi di polvere morbidi che si allargano e salgono, invece di quadratini.
    dustPuff(x, y, color, count) {
      count = this.fxBudget(count || 3);
      const lifespan = 520;
      const em = this.add.particles(x, y, 'fx_puff', {
        speed: { min: 14, max: 60 },
        angle: { min: 180, max: 360 },
        lifespan: { min: 340, max: lifespan },
        scale: { start: 0.35, end: 1.1, ease: 'Quad.easeOut' },
        alpha: { start: 0.55, end: 0, ease: 'Quad.easeIn' },
        tint: color || 0x8a7a68,
        gravityY: -30,
        blendMode: 'NORMAL',
        emitting: false
      });
      em.setDepth(G.DEPTH.FX);
      em.explode(count);
      this.fxTrack(count, lifespan);
      this.time.delayedCall(lifespan + 80, () => {
        if (em) em.destroy();
      });
    }

    // Onda d'urto: anello principale che si assottiglia, anello interno più
    // veloce e bagliore al centro.
    ringFX(x, y, radius, color, duration) {
      const d = duration || 380;
      const ring = this.add.image(x, y, 'ring');
      ring.setDepth(G.DEPTH.FX);
      ring.setTint(color);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setDisplaySize(radius * 0.4, radius * 0.4);
      ring.setAlpha(1);
      this.tweens.add({
        targets: ring,
        displayWidth: radius * 2.4,
        displayHeight: radius * 2.4,
        alpha: 0,
        duration: d,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy()
      });
      const inner = this.add.image(x, y, 'ring');
      inner.setDepth(G.DEPTH.FX);
      inner.setTint(0xffffff);
      inner.setBlendMode(Phaser.BlendModes.ADD);
      inner.setDisplaySize(radius * 0.2, radius * 0.2);
      inner.setAlpha(0.7);
      this.tweens.add({
        targets: inner,
        displayWidth: radius * 1.5,
        displayHeight: radius * 1.5,
        alpha: 0,
        duration: Math.round(d * 0.6),
        ease: 'Quad.easeOut',
        onComplete: () => inner.destroy()
      });
      this.glowFlash(x, y, color, Math.min(2.2, radius / 60), Math.round(d * 0.55));
    }

    // noFx: l'effetto lo disegna già una clip PixelLab (resta solo il danno)
    sparkBurst(x, y, radius, damage, noFx) {
      if (!noFx) {
        this.ringFX(x, y, radius, 0xffd75e, 380);
        this.sparkleBurst(x, y, 0xffd75e, 18);
      }
      if (damage > 0 && this.enemies) {
        for (const e of this.enemies) {
          if (!e || !e.active || e.dead) continue;
          if (Math.hypot(e.x - x, e.y - y) < radius + 18) e.hit(damage, x);
        }
      }
      if (this.onSparkBurst) this.onSparkBurst(x, y, radius);
    }

    shockwave(x, y, radius, damage, noFx) {
      if (!noFx) {
        this.ringFX(x, y, radius, 0xffb066, 430);
        this.dustPuff(x, y, 0x8a7a68, 7);
      }
      if (damage > 0 && this.enemies) {
        for (const e of this.enemies) {
          if (!e || !e.active || e.dead) continue;
          if (Math.hypot(e.x - x, e.y - y) < radius + 20) e.hit(damage, x);
        }
      }
      if (this.onShockwave) this.onShockwave(x, y, radius);
    }

    /* ---------------- interazioni con le porte ---------------- */
    breakFragileNear(x, y, radius) {
      if (!this.fragileBlocks) return;
      for (const b of this.fragileBlocks) {
        if (!b.alive) continue;
        if (Math.hypot(b.x - x, b.y - y) < radius) this.breakFragile(b);
      }
    }

    breakFragile(b) {
      if (!b.alive) return;
      b.alive = false;
      if (b.body) b.body.enable = false;
      G.Audio.sfx('gate');
      this.spawnBurst(b.x, b.y, 'crate', 6, {
        speed: { min: 40, max: 160 },
        scale: { start: 0.5, end: 0 },
        lifespan: 500,
        blendMode: 'NORMAL',
        gravityY: 320
      });
      this.sparkleBurst(b.x, b.y, 0x6ff3ff, 6);
      const spr = b.sprite;
      this.tweens.add({
        targets: spr,
        alpha: 0,
        scale: 0.5,
        duration: 150,
        onComplete: () => {
          if (spr && spr.active) spr.destroy();
        }
      });
    }

    openMagGates(x, y, radius) {
      if (!this.gates) return;
      for (const g of this.gates) {
        if (!g || g.opened || g.type !== 'mag') continue;
        const cx = g.x + g.width / 2;
        const cy = g.y + g.height / 2;
        if (Math.hypot(cx - x, cy - y) < radius) this.openGate(g);
      }
    }

    openGate(g) {
      if (!g || g.opened) return;
      g.opened = true;
      if (g.body) g.body.enable = false;
      G.Audio.sfx('gate');
      this.sparkleBurst(g.x + g.width / 2, g.y + g.height / 2, 0x7dffd8, 16);
      if (g.badge) {
        g.badge.forEach((obj) => {
          if (obj && obj.active) {
            this.tweens.add({
              targets: obj,
              alpha: 0,
              scale: 0.3,
              duration: 240,
              onComplete: () => obj.destroy()
            });
          }
        });
      }
      this.tweens.add({
        targets: g,
        alpha: 0,
        y: g.y - 46,
        duration: 500,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (g.active) g.destroy();
        }
      });
    }

    triggerHeavySwitch(x, y, radius, isSpark) {
      if (!this.switches) return;
      for (const s of this.switches) {
        if (!s || s.used) continue;
        if (Math.hypot(s.x - x, s.y - y) < radius) this.activateSwitch(s, isSpark);
      }
    }

    activateSwitch(s, isSpark) {
      if (s.used) return;
      s.used = true;
      G.Audio.sfx('gate');
      this.sparkleBurst(s.x, s.y, 0xffb066, 14);
      this.ringFX(s.x, s.y, 90, 0xffb066, 400);
      if (s.sprite) s.sprite.setTint(0x8a7a68);
      if (s.target) this.openGate(s.target);
      else {
        for (const g of this.gates) {
          if (g.type === 'door') this.openGate(g);
        }
      }
    }

    /* ---------------- morte / fine livello ---------------- */
    fallIntoVoid() {
      if (this.finished || this.deathHandled) return;
      this.deathHandled = true;
      this.finished = true;
      G.run.deathCause = 'void';
      G.run.lives = 0;
      G.run.hp = 0;
      this.player.dead = true;
      this.player.hp = 0;
      this.player.freeze();
      if (this.player.body) this.player.body.enable = false;
      this.player.setVisible(false);
      if (this.player.shadow) this.player.shadow.setVisible(false);
      if (this.player.glow) this.player.glow.setVisible(false);
      if (this.player.vacuum) this.player.vacuum.hide();
      G.Audio.vacuumStop();
      G.Audio.sfx('hurt');
      this.cameras.main.flash(220, 100, 0, 40);
      this.cameras.main.shake(380, 0.012);
      this.sparkleBurst(this.player.x, this.player.y, 0xff5f7a, 20);
      G.bus.emit('toast', {
        title: 'LOST TO THE VOID',
        sub: 'Pits are lethal — the run ends here',
        color: '#ff5f7a'
      });
      this.time.delayedCall(1050, () => {
        this.prepareSceneExit();
        this.scene.stop('UI');
        this.scene.stop();
        this.scene.start('GameOver');
      });
    }

    onPlayerDeath() {
      if (this.deathHandled) return;
      this.deathHandled = true;
      this.finished = true;
      G.run.deathCause = 'combat';
      this.player.freeze();
      G.Audio.vacuumStop();
      this.time.delayedCall(950, () => {
        this.prepareSceneExit();
        G.run.lives -= 1;
        if (G.run.lives <= 0) {
          G.run.lives = 0;
          this.scene.stop('UI');
          this.scene.stop();
          this.scene.start('GameOver');
        } else {
          G.run.hp = G.run.hpMax || 100;
          G.run.form = 'base';
          G.run.energy = G.run.energyMax || 100;
          G.run.ammo = 0;
          G.run.charges = 0;
          this.respawn();
        }
      });
    }

    respawn() {
      this.prepareSceneExit();
      this.scene.restart({ levelId: this.levelId, respawn: true });
    }

    // Ferma fisica e collider prima di cambiare scena. Evita che lo shutdown
    // di Phaser processi collider/gruppi già distrutti (race intermittente).
    prepareSceneExit() {
      this._shuttingDown = true;
      try { this.physics.pause(); } catch (e) {}
      try {
        if (this.physics.world && this.physics.world.colliders) {
          this.physics.world.colliders.destroy();
        }
      } catch (e) {}
    }

    finishLevel() {
      if (this.finished) return;
      this.finished = true;
      this.deathHandled = true;
      G.markLevelCleared(this.levelId);
      G.saveRun();
      this.player.freeze();
      G.Audio.sfx('portal');
      this.cameras.main.flash(400, 180, 240, 255);
      this.sparkleBurst(this.player.x, this.player.y, 0x9fe8ff, 30);
      this.time.delayedCall(1400, () => this.goNextLevel());
    }

    goNextLevel() {
      // override
    }
  };
})();
