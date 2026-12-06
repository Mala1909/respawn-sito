/* ==========================================================
   EchoScene — THE LAST ECHO, guardiano del Mondo 3.
   Fase 1: orb del vuoto e richiamo gravitazionale.
   Fase 2: si specchia e scatta attraverso l'arena.
   Fase 3: teleport, raffiche radiali e onde del vuoto.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  // Distanza fra il centro di una clip "proiettile" e la testa
  // (headX = x della testa rispetto all'ancora dell'effetto).
  function headBack(code, clip, headX) {
    const c = G.VFX_DATA && G.VFX_DATA[code] && G.VFX_DATA[code].clips[clip];
    return c ? Math.round(headX - c.ox - c.w / 2) : 0;
  }

  /* ---- Effetti PixelLab (motore in src/vfx.js) ----
     Se un effetto manca si torna agli effetti procedurali di prima. */
  const FX = {
    ok(code, clip) {
      return !!(G.VFX && G.VFX.has(code, clip));
    },
    clip(code, clip) {
      return G.VFX_DATA[code].clips[clip || 'whole'];
    },
    play(scene, code, clip, x, y, opts) {
      return FX.ok(code, clip) ? G.VFX.play(scene, code, clip, x, y, opts) : null;
    },
    // Clip centrata in x con il bordo basso appoggiato a terra (gy).
    atGround(scene, code, clip, x, gy, opts) {
      if (!FX.ok(code, clip)) return null;
      const s = (opts && opts.scale) || 1;
      const h = FX.clip(code, clip).h;
      return G.VFX.play(scene, code, clip, x, Math.round(gy - (h * s) / 2), Object.assign({ center: true }, opts));
    },
    // Come G.VFX.around (parte dietro sotto il bersaglio, davanti sopra), ma
    // ogni parte parte col suo ritardo nell'effetto, calcolato alla velocità
    // usata (opts.fps).
    around(scene, code, target, opts) {
      opts = opts || {};
      const fps = opts.fps || (G.VFX_DATA[code] && G.VFX_DATA[code].fps) || 12;
      const depth = target && target.depth != null ? target.depth : G.DEPTH.PLAYER;
      const out = [];
      ['behind', 'front'].forEach((c) => {
        if (!FX.ok(code, c)) return;
        out.push(G.VFX.play(scene, code, c, opts.x, opts.y, Object.assign({}, opts, {
          delay: (opts.delay || 0) + (FX.clip(code, c).st * 1000) / fps,
          depth: depth + (c === 'behind' ? -0.5 : 0.5)
        })));
      });
      return out.filter(Boolean);
    },
    // Solo i fotogrammi da `from` a `to` (compresi) di una clip.
    range(scene, code, clip, x, y, from, to, opts) {
      opts = Object.assign({}, opts || {});
      const delay = opts.delay || 0;
      delete opts.delay;
      if (delay > 0) {
        scene.time.delayedCall(delay, () => FX.range(scene, code, clip, x, y, from, to, opts));
        return null;
      }
      const spr = FX.play(scene, code, clip, x, y, opts);
      if (!spr) return null;
      if (from > 0) {
        spr.play({
          key: 'vfx:' + code + ':' + clip,
          startFrame: from,
          frameRate: opts.fps || G.VFX_DATA[code].fps
        });
      }
      if (to != null) {
        spr.on('animationupdate', (a, fr) => {
          if (fr.index - 1 > to && spr.visible) {
            spr.setVisible(false);
            scene.time.delayedCall(0, () => spr.destroy());
          }
        });
      }
      return spr;
    },
    // Pezzo "projectile" in loop su un proiettile vero del boss: lo segue,
    // si gira secondo la velocità e nasconde la vecchia texture.
    // back = di quanto arretrare la clip perché la testa stia sul proiettile.
    shot(scene, code, clip, s, opts) {
      if (!s || !s.active || !FX.ok(code, clip)) return null;
      opts = opts || {};
      const spr = G.VFX.play(scene, code, clip, s.x, s.y, {
        loop: true,
        center: true,
        noMoves: true,
        depth: opts.depth != null ? opts.depth : s.depth,
        scale: opts.scale || 1
      });
      if (!spr) return null;
      s.setAlpha(0);
      spr.setOrigin(0.5);
      const back = opts.back || 0;
      const upd = () => {
        if (!spr.active) return;
        if (!s.active) {
          spr.destroy();
          return;
        }
        const vx = s.body ? s.body.velocity.x : 0;
        const vy = s.body ? s.body.velocity.y : 0;
        const a = Math.atan2(vy, vx);
        const left = vx < 0;
        spr.setFlipX(left);
        spr.setRotation(left ? a - Math.PI : a);
        spr.setPosition(s.x - Math.cos(a) * back, s.y - Math.sin(a) * back);
      };
      scene.events.on('postupdate', upd);
      spr.once('destroy', () => scene.events && scene.events.off('postupdate', upd));
      upd();
      return spr;
    }
  };

  G.EchoScene = class EchoScene extends G.WorldScene {
    constructor() {
      super('Echo');
    }

    init(data) {
      super.init(Object.assign({ levelId: 'boss3' }, data || {}));
      this.levelId = 'boss3';
      this.levelName = 'The Silent Choir';
      this.levelSubtitle = 'WORLD 3 — BOSS';
      this.backdropMode = 'void';
      this.theme = 'void';
      this.echo = null;
      this.phase = 1;
      this.introTimer = 1.9;
      this.attackTimer = 2.2;
      this.teleportTimer = 8;
      this.pullTimer = 7;
      this.dashTimer = 4;
      this.waveTimer = 5;
      this.pullTime = 0;
      this.bossActive = false;
      this.bossDead = false;
      this.teleporting = false;
      this.dashing = false;
      this.dashHit = false;
      this.attackToggle = false;
      G.run.boss = null;
      G.run.levelId = 'boss3';
    }

    buildWorld() {
      this.worldW = Math.max(1280, G.WIDTH);
      this.worldH = 720;
      this.buildArena();
      this.buildBoss();
      this.buildBossCrystals();
      this.buildArenaDecor();
      this.spawnPoint = { x: 250, y: 555 };

      this.add
        .rectangle(0, 0, G.WIDTH, 720, 0x04030c, 0.22)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(-45);
    }

    buildArena() {
      const cols = Math.ceil(this.worldW / 32);
      const rows = 23;
      const data = [];
      for (let y = 0; y < rows; y++) {
        data[y] = [];
        for (let x = 0; x < cols; x++) data[y][x] = -1;
      }
      const rnd = U.rng(9733);
      for (let x = 0; x < cols; x++) {
        for (let y = 19; y < rows; y++) {
          data[y][x] = y === 19 ? (rnd() > 0.5 ? 1 : 2) : rnd() > 0.5 ? 3 : 4;
        }
      }
      const mid = Math.floor(cols / 2);
      for (let x = 4; x < 11; x++) data[14][x] = rnd() > 0.5 ? 5 : 6;
      for (let x = cols - 11; x < cols - 4; x++) data[14][x] = rnd() > 0.5 ? 5 : 6;
      for (let x = mid - 3; x < mid + 3; x++) data[10][x] = rnd() > 0.5 ? 5 : 6;

      const map = this.make.tilemap({ data: data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles_void', 'tiles_void', 32, 32, 0, 0);
      const layer = map.createLayer(0, tileset, 0, 0);
      layer.setDepth(G.DEPTH.TILE);
      layer.setCollision([1, 2, 3, 4, 5, 6]);
      this.layer = layer;
      this.tilemap = map;
    }

    isSolidAtWorld(x, y) {
      if (!this.layer) return false;
      const t = this.layer.getTileAtWorldXY(x, y);
      return !!(t && t.index >= 0 && t.collides);
    }

    buildBoss() {
      const bx = this.worldW - 360;
      const by = 608;
      const boss = this.add.image(bx, by, 'echo_boss');
      boss.setOrigin(0.5, 1);
      boss.setDepth(G.DEPTH.ENEMY);
      this.physics.add.existing(boss, false);
      boss.body.setAllowGravity(false);
      boss.body.setImmovable(true);
      boss.body.setSize(190, 220);
      boss.body.setOffset(35, 32);
      boss.body.setVelocity(0, 0);
      boss.body.setCollideWorldBounds(false);
      this.bossSprite = boss;

      const aura = this.add.image(bx, by - 140, 'glow');
      aura.setDepth(G.DEPTH.ENEMY - 1);
      aura.setBlendMode(Phaser.BlendModes.ADD);
      aura.setTint(0x6ff3ff);
      aura.setAlpha(0.2);
      aura.setScale(2.8);
      this.tweens.add({ targets: aura, alpha: 0.34, scale: 3.2, duration: 1600, yoyo: true, repeat: -1 });

      const core = this.add.image(bx, by - 170, 'glow');
      core.setDepth(G.DEPTH.ENEMY + 1);
      core.setBlendMode(Phaser.BlendModes.ADD);
      core.setTint(0xff9ae6);
      core.setAlpha(0.5);
      core.setScale(0.7);
      this.tweens.add({ targets: core, alpha: 0.85, scale: 0.9, duration: 850, yoyo: true, repeat: -1 });

      this.echo = {
        sprite: boss,
        hp: 200,
        maxHp: 200,
        homeX: bx,
        homeY: by,
        x: bx,
        y: by,
        active: false,
        dead: false,
        aura,
        core
      };

      G.run.boss = {
        active: true,
        name: 'THE LAST ECHO',
        hp: 200,
        max: 200,
        phase: 1,
        shield: 0
      };

      this.time.delayedCall(350, () => {
        G.Audio.sfx('roar');
        this.cameras.main.shake(900, 0.011);
        G.bus.emit('toast', {
          title: 'THE LAST ECHO',
          sub: 'The voice beyond the void',
          color: '#6ff3ff'
        });
      });
    }

    buildBossCrystals() {
      const collected = G.run.collected['boss3'] || [];
      const cols = Math.floor(this.worldW / 32);
      G.BOSS3_GEMS.forEach((c, i) => {
        const id = 'bc' + i;
        if (collected.indexOf(id) >= 0) return;
        const cx = i === 0 ? c[0] : cols - 6;
        this.spawnCrystal(cx, c[1], 5, id, true);
      });
    }

    buildArenaDecor() {
      const rnd = U.rng(8677);
      const cols = Math.floor(this.worldW / 32);
      for (let x = 2; x < cols - 2; x += 3 + Math.floor(rnd() * 4)) {
        const wx = x * 32 + 16;
        const wy = 19 * 32 + 2;
        if (x > cols - 15 && x < cols - 3) continue;
        if (rnd() > 0.5) {
          const spire = this.add.image(wx, wy, 'void_spire');
          spire.setOrigin(0.5, 1);
          spire.setDepth(G.DEPTH.PROP - 2);
          spire.setScale(0.4 + rnd() * 0.4);
          const gl = this.add.image(wx, wy - 30, 'glow');
          gl.setDepth(G.DEPTH.PROP - 3);
          gl.setBlendMode(Phaser.BlendModes.ADD);
          gl.setTint(rnd() > 0.5 ? 0x6ff3ff : 0xff9ae6);
          gl.setAlpha(0.16);
          gl.setScale(0.4);
        } else {
          const cl = this.add.image(wx, wy, 'void_cluster');
          cl.setOrigin(0.5, 1);
          cl.setDepth(G.DEPTH.PROP - 2);
          cl.setScale(0.5 + rnd() * 0.4);
          cl.setAlpha(0.9);
        }
      }
      [140, this.worldW / 2 - 120, this.worldW - 120].forEach((x, i) => {
        const sp = this.add.image(x, 608, 'void_spire');
        sp.setOrigin(0.5, 1);
        sp.setDepth(G.DEPTH.DECOR_BACK);
        sp.setScale(1.9 + (i % 2) * 0.6);
        sp.setAlpha(0.4);
      });
    }

    setupCollisions() {
      this.physics.add.overlap(this.player, this.bossSprite, () => {
        if (this.bossDead || !this.bossActive || this.teleporting) return;
        this.player.takeDamage(this.dashing ? 26 : 20, this.bossSprite.x);
      });
      this.physics.add.overlap(this.playerShots, this.bossSprite, (a, b) => {
        const proj = a && a.getData && a.getData('kind') ? a : b;
        if (!proj || !proj.active || this.bossDead) return;
        this.projectileHitBoss(proj);
      });
    }

    projectileHitBoss(proj) {
      if (!proj.active || this.bossDead) return;
      const kind = proj.getData('kind');
      const dmg = proj.getData('damage') || 10;
      if (kind === 'blade') {
        const hits = proj.getData('hits');
        if (hits.has('echo')) return;
        hits.add('echo');
      }
      this.damageBoss(dmg, kind);
      this.burstAt(proj.x, proj.y, 'spark', 6, 0x6ff3ff);
      if (kind !== 'blade') proj.destroy();
    }

    damageBoss(amount, kind) {
      const b = this.echo;
      if (!b || b.dead || !this.bossActive || this.teleporting || this.dashing) return;
      b.hp = Math.max(0, b.hp - amount);
      b.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => {
        if (b.sprite && b.sprite.active) b.sprite.clearTint();
      });
      G.Audio.sfx('bossHit');
      this.cameras.main.shake(90, 0.003);
      this.floatText(
        b.sprite.x + (Math.random() * 90 - 45),
        b.sprite.y - 190,
        '-' + amount,
        '#6ff3ff'
      );
      this.sparkleBurst(b.sprite.x - 10, b.sprite.y - 165, 0xff9ae6, 8);

      if (b.hp <= 0) {
        this.defeatBoss();
      } else if (this.phase === 1 && b.hp <= 130) {
        this.startMirrorPhase();
      } else if (this.phase === 2 && b.hp <= 70) {
        this.startSilencePhase();
      }
    }

    floatText(x, y, text, color) {
      const t = this.add.text(x, y, text, G.textStyle(20, color, { strokeThickness: 4 }));
      t.setOrigin(0.5);
      t.setDepth(G.DEPTH.FX + 2);
      this.tweens.add({
        targets: t,
        y: y - 34,
        alpha: 0,
        duration: 700,
        ease: 'Quad.easeOut',
        onComplete: () => t.destroy()
      });
    }

    /* ---------------- fasi ---------------- */
    startMirrorPhase() {
      if (this.phase !== 1) return;
      this.phase = 2;
      this.bossActive = false;
      this.attackTimer = 1.6;
      this.dashTimer = 2.4;
      G.run.boss.phase = 2;
      G.Audio.sfx('roar');
      this.cameras.main.flash(300, 120, 240, 255);
      this.cameras.main.shake(700, 0.012);
      this.echo.aura.setTint(0xff9ae6);
      this.echo.aura.setScale(3.6);
      G.bus.emit('toast', {
        title: 'MIRROR PHASE',
        sub: 'It moves like you — watch the dash!',
        color: '#ff9ae6'
      });
      G.bus.emit('hint', G.keyLabel(
        'The Echo mirrors your movement. Jump over its dash, then strike while it recovers!',
        'Jump over the Echo dash, then strike while it recovers!'
      ));
      this.time.delayedCall(800, () => {
        this.bossActive = true;
      });
    }

    startSilencePhase() {
      if (this.phase !== 2) return;
      this.phase = 3;
      this.bossActive = false;
      this.attackTimer = 1.4;
      this.waveTimer = 3.2;
      this.teleportTimer = 3.4;
      G.run.boss.phase = 3;
      G.Audio.sfx('roar');
      this.cameras.main.flash(380, 255, 160, 240);
      this.cameras.main.shake(900, 0.016);
      this.echo.aura.setTint(0xff5fa0);
      this.echo.aura.setScale(4.0);
      this.echo.sprite.setTint(0xffc6f0);
      this.time.delayedCall(350, () => {
        if (this.echo.sprite && this.echo.sprite.active) this.echo.sprite.clearTint();
      });
      G.bus.emit('toast', {
        title: 'SILENCE',
        sub: 'The Echo tears the signal apart!',
        color: '#ff9ae6'
      });
      G.bus.emit('hint', G.keyLabel(
        'Void waves sweep the ground. Jump them, dodge the radial orbs, and keep firing!',
        'Jump the void waves, dodge the orbs, and keep firing!'
      ));
      this.time.delayedCall(900, () => {
        this.bossActive = true;
      });
    }

    /* ---------------- attacchi ---------------- */
    orbVolley() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const count = this.phase === 3 ? 5 : this.phase === 2 ? 4 : 3;
      const sx = this.echo.sprite.x;
      const sy = this.echo.sprite.y - 160;
      const orbClips = ['magic_orb', 'magic_orb2', 'magic_orb3'];
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.14;
        const dx = p.x - sx;
        const dy = p.y - 10 - sy;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 245;
        const orb = this.spawnEnemyProjectile({
          texture: 'echo_orb',
          x: sx,
          y: sy,
          vx: (dx / d) * speed + spread * 190,
          vy: (dy / d) * speed + spread * 70,
          gravity: 0,
          damage: 12,
          life: 3.2,
          spin: 7,
          scale: 1.15
        });
        // PixelLab b3_orbs: la sfera viola con la scia al posto della texture
        const oc = orbClips[i % 3];
        FX.shot(this, 'b3_orbs', oc, orb, { back: headBack('b3_orbs', oc, 13) });
      }
      // carica e lampo alla partenza
      FX.play(this, 'b3_orbs', 'charge_up', sx, sy, { depth: G.DEPTH.FX + 1, fps: 24 });
      FX.play(this, 'b3_orbs', 'flash_burst', sx, sy, { flip: p.x < sx, depth: G.DEPTH.FX + 1 });
      G.Audio.sfx('spark');
      this.cameras.main.shake(90, 0.003);
    }

    radialBurst() {
      if (!this.bossActive || this.bossDead) return;
      const sx = this.echo.sprite.x;
      const sy = this.echo.sprite.y - 160;
      const count = 12;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + this.timeAcc * 0.4;
        const orb = this.spawnEnemyProjectile({
          texture: 'echo_orb',
          x: sx,
          y: sy,
          vx: Math.cos(a) * 220,
          vy: Math.sin(a) * 220,
          gravity: 0,
          damage: 12,
          life: 3.3,
          spin: 5,
          scale: 1.05
        });
        // b3_radial ha le 12 sfere in un solo disegno: a ogni proiettile vero
        // va la sfera singola di b3_orbs.
        FX.shot(this, 'b3_orbs', 'magic_orb2', orb, { back: headBack('b3_orbs', 'magic_orb2', 13) });
      }
      // PixelLab b3_radial: nucleo e anello dell'esplosione (dal fotogramma 5,
      // così l'anello si apre quando partono le sfere)
      if (!FX.range(this, 'b3_radial', 'rest', sx, sy, 5, null, { depth: G.DEPTH.FX + 1 })) {
        this.ringFX(sx, sy, 60, 0xff9ae6, 420);
      }
      G.Audio.sfx('orb');
      this.cameras.main.shake(120, 0.004);
    }

    pullPulse() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      this.pullTime = 0.7;
      // PixelLab b3_pull: vortice intorno al boss (dietro e davanti)
      if (FX.ok('b3_pull', 'front')) {
        FX.around(this, 'b3_pull', this.echo.sprite, {
          x: this.echo.sprite.x,
          y: this.echo.sprite.y - 150,
          fps: 18
        });
      } else {
        this.ringFX(this.echo.sprite.x, this.echo.sprite.y - 150, 170, 0x6ff3ff, 500);
        this.sparkleBurst(this.echo.sprite.x, this.echo.sprite.y - 150, 0x6ff3ff, 18);
      }
      G.Audio.sfx('vacuum');
      this.cameras.main.shake(100, 0.003);
    }

    dashAttack() {
      if (!this.bossActive || this.bossDead || this.dashing) return;
      const b = this.echo.sprite;
      const p = this.player;
      const from = b.x;
      const leftSide = from > this.worldW / 2;
      const tx = leftSide ? 210 : this.worldW - 310;
      this.dashing = true;
      this.dashHit = false;
      this.teleporting = false;
      if (b.body) b.body.enable = false;
      // PixelLab b3_dash (scala 2): nell'effetto la scia va da 0 a +300 px
      // (fotogrammi 5-12) e gli anelli d'arrivo sono a +300 (13-16).
      // La scia parte dal punto di partenza, gli anelli dove il boss arriva.
      const dashFx = FX.ok('b3_dash', 'whole');
      const dir = tx < from ? -1 : 1;
      const dashY = this.echo.sprite.y - 120;
      if (dashFx) {
        FX.range(this, 'b3_dash', 'whole', from, dashY, 5, 12, {
          scale: 2, flip: dir < 0, depth: G.DEPTH.ENEMY + 0.5
        });
      } else {
        this.ringFX(from, this.echo.sprite.y - 120, 120, 0xff9ae6, 300);
      }
      G.Audio.sfx('dash');
      this.cameras.main.shake(220, 0.007);
      this.tweens.add({
        targets: b,
        x: tx,
        duration: 620,
        ease: 'Quad.easeIn',
        onUpdate: () => {
          if (this.dashHit || !p || p.dead) return;
          if (Math.abs(p.x - b.x) < 105 && Math.abs(p.y - (b.y - 90)) < 140) {
            this.dashHit = true;
            p.takeDamage(24, b.x);
          }
        },
        onComplete: () => {
          this.echo.homeX = tx;
          this.dashing = false;
          if (b.body) {
            b.body.enable = true;
            b.body.reset(b.x, b.y);
          }
          if (dashFx) {
            FX.range(this, 'b3_dash', 'whole', b.x - dir * 600, b.y - 120, 13, null, {
              scale: 2, flip: dir < 0, depth: G.DEPTH.ENEMY + 0.5
            });
          } else {
            this.sparkleBurst(b.x, b.y - 120, 0xff9ae6, 20);
          }
          this.cameras.main.shake(160, 0.005);
          this.time.delayedCall(700, () => {
            if (this.bossActive && this.phase >= 2 && !this.bossDead) this.orbVolley();
          });
        }
      });
    }

    voidWave() {
      if (!this.bossActive || this.bossDead) return;
      const b = this.echo.sprite;
      const gy = 19 * 32 - 10;
      // PixelLab b3_voidwave (scala 2): linea di preavviso a terra per 7
      // fotogrammi (580 ms, il gioco colpisce a 560), poi l'onda.
      const waveFx = FX.ok('b3_voidwave', 'behind');
      let warn = null;
      if (waveFx) {
        FX.around(this, 'b3_voidwave', this.player, { x: b.x, y: 19 * 32, scale: 2 });
      } else {
        warn = this.add.rectangle(b.x, gy, this.worldW, 26, 0xff9ae6, 0.16);
        warn.setDepth(G.DEPTH.FX - 1);
        warn.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: warn, alpha: 0.42, duration: 260, yoyo: true, repeat: 1 });
      }
      this.time.delayedCall(560, () => {
        if (warn) warn.destroy();
        if (this.bossDead || this.finished) return;
        if (!waveFx) {
          this.ringFX(b.x, gy, 300, 0xff9ae6, 500);
          this.ringFX(b.x, gy, 170, 0x6ff3ff, 420);
        }
        G.Audio.sfx('pound');
        this.cameras.main.shake(260, 0.009);
        const p = this.player;
        if (p && !p.dead && p.onGround && Math.abs(p.x - b.x) < 340) {
          p.takeDamage(18, b.x);
        }
      });
    }

    teleportBoss() {
      if (!this.bossActive || this.bossDead || this.teleporting || this.dashing) return;
      const b = this.echo.sprite;
      const p = this.player;
      this.teleporting = true;
      if (b.body) b.body.enable = false;
      // PixelLab b3_teleport: il portale che si chiude (fotogrammi 0-6) dove
      // il boss sparisce, quello che si apre (11-17) dove ricompare.
      const tpFx = FX.ok('b3_teleport', 'whole');
      if (tpFx) {
        FX.range(this, 'b3_teleport', 'whole', b.x, b.y - 130, 0, 6, { fps: 24, depth: G.DEPTH.ENEMY + 0.5 });
      } else {
        this.sparkleBurst(b.x, b.y - 130, 0x6ff3ff, 18);
      }
      this.tweens.add({
        targets: b,
        alpha: 0,
        scaleX: 0.6,
        scaleY: 0.6,
        duration: 240,
        onComplete: () => {
          let nx = 300 + Math.random() * (this.worldW - 640);
          if (p && Math.abs(nx - p.x) < 190) {
            nx = p.x < nx ? U.clamp(p.x + 300, 220, this.worldW - 300) : U.clamp(p.x - 300, 220, this.worldW - 300);
          }
          b.x = nx;
          b.y = this.echo.homeY;
          b.setScale(1);
          this.echo.homeX = nx;
          if (tpFx) {
            FX.range(this, 'b3_teleport', 'whole', b.x - 200, b.y - 130, 11, null, { depth: G.DEPTH.ENEMY + 0.5 });
          } else {
            this.sparkleBurst(b.x, b.y - 130, 0xff9ae6, 22);
          }
          this.tweens.add({
            targets: b,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 240,
            onComplete: () => {
              this.teleporting = false;
              if (b.body) {
                b.body.enable = true;
                b.body.reset(b.x, b.y);
              }
            }
          });
        }
      });
      G.Audio.sfx('spark');
    }

    onSparkBurst(x, y, radius) {
      if (this.bossDead) return;
      if (Math.hypot(x - this.echo.sprite.x, y - (this.echo.sprite.y - 150)) < radius + 110) {
        this.damageBoss(8, 'spark');
      }
    }

    onShockwave(x, y, radius) {
      if (this.bossDead) return;
      if (Math.hypot(x - this.echo.sprite.x, y - (this.echo.sprite.y - 100)) < radius + 130) {
        this.damageBoss(14, 'pound');
      }
    }

    /* ---------------- ciclo boss ---------------- */
    updateWorld(time, dt) {
      if (!this.echo || this.bossDead) return;
      const b = this.echo;

      if (this.introTimer > 0) {
        this.introTimer -= dt;
        this.player.frozen = true;
        if (this.introTimer <= 0) {
          this.player.frozen = false;
          this.bossActive = true;
          G.bus.emit('hint', G.keyLabel(
            'The Last Echo fires void orbs and pulls you in. Dodge, then hit it with any form!',
            'Dodge the void orbs and strike the Echo with any form!'
          ));
        }
      }

      // movimento fluttuante
      if (!this.teleporting && !this.dashing) {
        const sway = this.phase === 3 ? 48 : this.phase === 2 ? 34 : 26;
        const tx = b.homeX + Math.sin(time * 0.0008) * sway;
        const ty = b.homeY - 12 + Math.sin(time * 0.0019) * 10;
        b.sprite.x = U.approach(b.sprite.x, tx, 72 * dt);
        b.sprite.y = U.approach(b.sprite.y, ty, 50 * dt);
      }
      b.x = b.sprite.x;
      b.y = b.sprite.y;
      if (b.sprite.body && b.sprite.body.enable) b.sprite.body.updateFromGameObject();
      b.aura.setPosition(b.sprite.x, b.sprite.y - 140);
      b.core.setPosition(b.sprite.x, b.sprite.y - 170);

      // richiamo
      if (this.pullTime > 0 && this.player && !this.player.dead) {
        this.pullTime = Math.max(0, this.pullTime - dt);
        const dx = b.sprite.x - this.player.x;
        const dy = b.sprite.y - 130 - this.player.y;
        const d = Math.hypot(dx, dy) || 1;
        this.player.body.velocity.x += (dx / d) * 900 * dt;
        this.player.body.velocity.y += (dy / d) * 420 * dt;
      }

      if (!this.bossActive || this.finished) return;

      G.run.boss = {
        active: true,
        name: 'THE LAST ECHO',
        hp: b.hp,
        max: b.maxHp,
        phase: this.phase,
        shield: 0
      };

      if (this.teleporting || this.dashing) return;

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = this.phase === 3 ? 1.8 : 2.5;
        this.attackToggle = !this.attackToggle;
        if (this.phase === 3) {
          if (this.attackToggle) this.orbVolley();
          else this.radialBurst();
        } else {
          this.orbVolley();
          if (this.phase === 1 && this.attackToggle) this.pullPulse();
        }
      }

      this.teleportTimer -= dt;
      if (this.teleportTimer <= 0) {
        this.teleportTimer = this.phase === 3 ? 3.8 : 8.5;
        if (this.phase >= 2) this.teleportBoss();
      }

      if (this.phase === 2) {
        this.dashTimer -= dt;
        if (this.dashTimer <= 0) {
          this.dashTimer = 3.6 + Math.random() * 1.2;
          this.dashAttack();
        }
      }

      if (this.phase === 3) {
        this.waveTimer -= dt;
        if (this.waveTimer <= 0) {
          this.waveTimer = 3.8 + Math.random() * 0.8;
          this.voidWave();
        }
      }
    }

    defeatBoss() {
      if (this.bossDead) return;
      this.bossDead = true;
      this.bossActive = false;
      this.finished = true;
      this.echo.hp = 0;
      G.markCodex('boss_echo');
      G.markLevelCleared('boss3');
      G.run.boss = {
        active: false,
        name: 'THE LAST ECHO',
        hp: 0,
        max: this.echo.maxHp,
        phase: this.phase,
        shield: 0
      };
      this.player.freeze();
      this.player.abilities.clearPower();
      if (this.enemyShots && this.enemyShots.children) this.enemyShots.clear(true, true);
      this.tweens.add({
        targets: [this.echo.aura, this.echo.core],
        alpha: 0,
        duration: 900
      });
      G.Audio.sfx('roar');
      this.cameras.main.shake(1700, 0.02);
      this.cameras.main.flash(520, 220, 250, 255);
      // PixelLab b3_defeat: il nucleo collassa in un buco nero ed esplode.
      const defeatFx = FX.ok('b3_defeat', 'front');
      if (defeatFx) {
        FX.around(this, 'b3_defeat', this.echo.sprite, {
          x: this.echo.sprite.x,
          y: this.echo.sprite.y - 150,
          scale: 2
        });
      }
      for (let i = 0; i < 12; i++) {
        this.time.delayedCall(i * 130, () => {
          if (!this.echo) return;
          this.cameras.main.shake(200, 0.008);
          if (defeatFx) return;
          const x = this.echo.sprite.x + (Math.random() * 280 - 140);
          const y = this.echo.sprite.y - (Math.random() * 240 + 30);
          this.spawnBurst(x, y, 'spark', 20, {
            speed: { min: 60, max: 280 },
            scale: { start: 1.5, end: 0 },
            tint: [0x6ff3ff, 0xff9ae6, 0xd8ffff][i % 3],
            lifespan: 850,
            gravityY: 160
          });
        });
      }
      this.tweens.add({
        targets: this.echo.sprite,
        alpha: 0,
        y: this.echo.sprite.y + 50,
        scaleX: 0.7,
        scaleY: 0.7,
        duration: 1900,
        ease: 'Quad.easeIn'
      });
      this.time.delayedCall(2500, () => {
        this.prepareSceneExit();
        G.run.finishedAt = Date.now();
        G.run.boss = null;
        const w3gems = Math.max(
          0,
          (G.run.gems || 0) - (G.progress.bestGems.w1 || 0) - (G.progress.bestGems.w2 || 0)
        );
        G.markWorldCleared('w3', w3gems);
        const next = G.unlockNextWorld('w3');
        G.bus.emit('toast', {
          title: 'SIGNAL COMPLETE',
          sub: next ? next.name + ' unlocked' : 'The chart continues beyond the void',
          color: '#6ff3ff'
        });
        this.time.delayedCall(700, () => {
          this.scene.stop('UI');
          this.scene.start('Galaxy', {
            from: 'boss3',
            focus: next ? next.id : 'w3',
            arrival: next ? next.id : null
          });
        });
      });
    }

    respawn() {
      this.prepareSceneExit();
      this.scene.restart({ levelId: 'boss3' });
    }

    goNextLevel() {
      this.scene.stop('UI');
      this.scene.start('Galaxy', { from: 'boss3', focus: 'w3' });
    }
  };
})();
