/* ==========================================================
   ForgeScene — FORGE TYRANT, guardiano del Mondo 4.
   Fase 1: martello e raffiche di fuoco.
   Fase 2: tre incudini schermano la fornace.
   Fase 3: lava, meteore e furia finale.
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

  G.ForgeScene = class ForgeScene extends G.WorldScene {
    constructor() {
      super('Forge');
    }

    init(data) {
      super.init(Object.assign({ levelId: 'boss4' }, data || {}));
      this.levelId = 'boss4';
      this.levelName = 'The Molten Throne';
      this.levelSubtitle = 'WORLD 4 — BOSS';
      this.backdropMode = 'forge';
      this.theme = 'forge';
      this.forge = null;
      this.anvils = [];
      this.phase = 1;
      this.introTimer = 1.9;
      this.attackTimer = 2.4;
      this.slamTimer = 5.5;
      this.lavaTimer = 6;
      this.meteorTimer = 7;
      this.bossActive = false;
      this.bossDead = false;
      this.teleporting = false;
      G.run.boss = null;
      G.run.levelId = 'boss4';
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
        .rectangle(0, 0, G.WIDTH, 720, 0x0a0303, 0.18)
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
      const rnd = U.rng(9941);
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
      const tileset = map.addTilesetImage('tiles_forge', 'tiles_forge', 32, 32, 0, 0);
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
      const boss = this.add.image(bx, by, 'forge_boss');
      boss.setOrigin(0.5, 1);
      boss.setDepth(G.DEPTH.ENEMY);
      this.physics.add.existing(boss, false);
      boss.body.setAllowGravity(false);
      boss.body.setImmovable(true);
      boss.body.setSize(200, 228);
      boss.body.setOffset(30, 26);
      boss.body.setVelocity(0, 0);
      boss.body.setCollideWorldBounds(false);
      this.bossSprite = boss;

      const aura = this.add.image(bx, by - 140, 'glow');
      aura.setDepth(G.DEPTH.ENEMY - 1);
      aura.setBlendMode(Phaser.BlendModes.ADD);
      aura.setTint(0xff6a3d);
      aura.setAlpha(0.2);
      aura.setScale(2.8);
      this.tweens.add({ targets: aura, alpha: 0.34, scale: 3.2, duration: 1600, yoyo: true, repeat: -1 });

      const core = this.add.image(bx, by - 150, 'glow');
      core.setDepth(G.DEPTH.ENEMY + 1);
      core.setBlendMode(Phaser.BlendModes.ADD);
      core.setTint(0xffd166);
      core.setAlpha(0.55);
      core.setScale(0.75);
      this.tweens.add({ targets: core, alpha: 0.9, scale: 0.95, duration: 850, yoyo: true, repeat: -1 });

      this.forge = {
        sprite: boss,
        hp: 220,
        maxHp: 220,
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
        name: 'FORGE TYRANT',
        hp: 220,
        max: 220,
        phase: 1,
        shield: 0
      };

      this.time.delayedCall(350, () => {
        G.Audio.sfx('roar');
        this.cameras.main.shake(900, 0.011);
        G.bus.emit('toast', {
          title: 'FORGE TYRANT',
          sub: 'Master of the Ember Foundry',
          color: '#ff9a4d'
        });
      });
    }

    buildBossCrystals() {
      const collected = G.run.collected['boss4'] || [];
      const cols = Math.floor(this.worldW / 32);
      G.BOSS4_GEMS.forEach((c, i) => {
        const id = 'bd' + i;
        if (collected.indexOf(id) >= 0) return;
        const cx = i === 0 ? c[0] : cols - 6;
        this.spawnCrystal(cx, c[1], 5, id, true);
      });
    }

    buildArenaDecor() {
      const rnd = U.rng(8741);
      const cols = Math.floor(this.worldW / 32);
      for (let x = 2; x < cols - 2; x += 3 + Math.floor(rnd() * 4)) {
        const wx = x * 32 + 16;
        const wy = 19 * 32 + 2;
        if (x > cols - 15 && x < cols - 3) continue;
        if (rnd() > 0.52) {
          const spire = this.add.image(wx, wy, 'forge_spire');
          spire.setOrigin(0.5, 1);
          spire.setDepth(G.DEPTH.PROP - 2);
          spire.setScale(0.4 + rnd() * 0.4);
          const gl = this.add.image(wx, wy - 30, 'glow');
          gl.setDepth(G.DEPTH.PROP - 3);
          gl.setBlendMode(Phaser.BlendModes.ADD);
          gl.setTint(rnd() > 0.5 ? 0xff6a3d : 0xffd166);
          gl.setAlpha(0.18);
          gl.setScale(0.4);
        } else {
          const gear = this.add.image(wx, wy - 8, 'gear_metal');
          gear.setOrigin(0.5, 1);
          gear.setDepth(G.DEPTH.DECOR_BACK);
          gear.setScale(0.5 + rnd() * 0.3);
          gear.setTint(0x8a5a3a);
          this.tweens.add({ targets: gear, angle: 360, duration: 18000, repeat: -1 });
        }
      }
      [140, this.worldW / 2 - 120, this.worldW - 120].forEach((x, i) => {
        const sp = this.add.image(x, 608, 'forge_spire');
        sp.setOrigin(0.5, 1);
        sp.setDepth(G.DEPTH.DECOR_BACK);
        sp.setScale(1.9 + (i % 2) * 0.6);
        sp.setAlpha(0.4);
      });
      // bagliore di lava ai lati
      [90, this.worldW - 90].forEach((x, i) => {
        const l = this.add.rectangle(x, 608, 60, 18, 0xff6a3d, 0.35);
        l.setDepth(G.DEPTH.PROP - 2);
        l.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: l, alpha: 0.15, duration: 900, yoyo: true, repeat: -1 });
      });
    }

    setupCollisions() {
      this.physics.add.overlap(this.player, this.bossSprite, () => {
        if (this.bossDead || !this.bossActive || this.teleporting) return;
        this.player.takeDamage(22, this.bossSprite.x);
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
      if (kind === 'blade' || kind === 'laser') {
        const hits = proj.getData('hits');
        if (hits.has('forge')) return;
        hits.add('forge');
      }
      if (this.phase === 2) {
        this.shieldClang();
        this.burstAt(proj.x, proj.y, 'spark', 5, 0xffb066);
        if (kind !== 'blade' && kind !== 'laser') proj.destroy();
        return;
      }
      this.damageBoss(dmg, kind);
      this.burstAt(proj.x, proj.y, 'spark', 6, 0xffb347);
      if (kind !== 'blade' && kind !== 'laser') proj.destroy();
    }

    damageBoss(amount, kind) {
      const b = this.forge;
      if (!b || b.dead || !this.bossActive || this.phase === 2) return;
      b.hp = Math.max(0, b.hp - amount);
      b.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => {
        if (b.sprite && b.sprite.active) b.sprite.clearTint();
      });
      G.Audio.sfx('bossHit');
      this.cameras.main.shake(90, 0.003);
      this.floatText(
        b.sprite.x + (Math.random() * 90 - 45),
        b.sprite.y - 200,
        '-' + amount,
        '#ffd166'
      );
      this.sparkleBurst(b.sprite.x - 10, b.sprite.y - 170, 0xff6a3d, 8);
      if (b.hp <= 0) {
        this.defeatBoss();
      } else if (this.phase === 1 && b.hp <= 140) {
        this.startAnvilPhase();
      } else if (this.phase === 2 && b.hp <= 80) {
        this.startFuryPhase();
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
    startAnvilPhase() {
      if (this.phase !== 1) return;
      this.phase = 2;
      this.bossActive = false;
      this.slamTimer = 999;
      this.attackTimer = 2.2;
      G.run.boss.phase = 2;
      G.Audio.sfx('roar');
      this.cameras.main.flash(320, 255, 150, 80);
      this.cameras.main.shake(750, 0.012);
      this.forge.aura.setTint(0xffd166);
      this.forge.aura.setScale(3.6);
      G.bus.emit('toast', {
        title: 'ANVIL SHIELD',
        sub: 'Break the three anvils!',
        color: '#ffd166'
      });
      G.bus.emit('hint', G.keyLabel(
        'The Tyrant shields itself behind three anvils. Destroy them with any attack!',
        'Destroy the three anvils with any form!'
      ));
      this.spawnAnvils();
      this.time.delayedCall(900, () => {
        this.bossActive = true;
      });
    }

    spawnAnvils() {
      const cx = this.worldW / 2;
      const positions = [cx - 320, cx, cx + 380];
      positions.forEach((x) => {
        const spr = this.add.image(x, 600, 'forge_anvil');
        spr.setOrigin(0.5, 1);
        spr.setDepth(G.DEPTH.PROP);
        this.physics.add.existing(spr, true);
        spr.body.setSize(46, 66);
        spr.body.setOffset(4, 4);
        spr.body.updateFromGameObject();
        const glow = this.add.image(x, 552, 'glow');
        glow.setDepth(G.DEPTH.PROP - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(0xffb347);
        glow.setAlpha(0.3);
        glow.setScale(0.7);
        const rec = { sprite: spr, glow, hp: 55, maxHp: 55, alive: true };
        this.anvils.push(rec);
        // PixelLab b4_anvil: anello incandescente a terra mentre l'incudine si
        // accende (solo la parte dietro, fotogrammi 0-15: l'incudine
        // dell'effetto è più piccola di quella del gioco)
        FX.range(this, 'b4_anvil', 'behind', x, 600, 0, 15, { scale: 2, depth: G.DEPTH.PROP - 0.5 });
        this.physics.add.overlap(this.playerShots, spr, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          if (!proj || !proj.active || !rec.alive) return;
          this.hitAnvil(rec, proj.getData('damage') || 10);
          if (proj.getData('kind') !== 'blade' && proj.getData('kind') !== 'laser') proj.destroy();
        });
      });
      G.run.boss.shield = this.anvils.length;
    }

    hitAnvil(rec, amount) {
      if (!rec || !rec.alive) return;
      rec.hp -= amount;
      rec.sprite.setTintFill(0xffffff);
      this.time.delayedCall(70, () => {
        if (rec.sprite && rec.sprite.active) rec.sprite.clearTint();
      });
      this.sparkleBurst(rec.sprite.x, rec.sprite.y - 40, 0xffb347, 8);
      this.cameras.main.shake(80, 0.002);
      G.Audio.sfx('enemyHit');
      this.floatText(rec.sprite.x, rec.sprite.y - 100, '-' + amount, '#ffd166');
      if (rec.hp <= 0) {
        rec.alive = false;
        rec.sprite.body.enable = false;
        G.Audio.sfx('orb');
        // PixelLab b4_anvil: l'incudine si spacca (dal fotogramma 16)
        if (!FX.range(this, 'b4_anvil', 'whole', rec.sprite.x, 600, 16, null, { scale: 2, depth: G.DEPTH.FX })) {
          this.sparkleBurst(rec.sprite.x, rec.sprite.y - 40, 0xff6a3d, 26);
          this.ringFX(rec.sprite.x, rec.sprite.y - 40, 110, 0xff6a3d, 500);
        }
        this.tweens.add({
          targets: [rec.sprite, rec.glow],
          alpha: 0,
          scale: 0.3,
          duration: 400,
          onComplete: () => {
            rec.sprite.destroy();
            rec.glow.destroy();
          }
        });
        G.run.boss.shield = this.anvils.filter((p) => p.alive).length;
        if (this.anvils.every((p) => !p.alive)) this.endAnvilPhase();
      }
    }

    endAnvilPhase() {
      if (this.phase !== 2) return;
      this.phase = 3;
      this.bossActive = false;
      this.lavaTimer = 3.2;
      this.meteorTimer = 4.5;
      this.attackTimer = 1.6;
      G.run.boss.phase = 3;
      G.run.boss.shield = 0;
      G.Audio.sfx('roar');
      this.cameras.main.flash(380, 255, 120, 60);
      this.cameras.main.shake(900, 0.016);
      this.forge.aura.setTint(0xff3d1f);
      this.forge.aura.setScale(4.1);
      this.forge.sprite.setTint(0xffc6a0);
      this.time.delayedCall(350, () => {
        if (this.forge.sprite && this.forge.sprite.active) this.forge.sprite.clearTint();
      });
      G.bus.emit('toast', {
        title: 'MOLTEN FURY',
        sub: 'Lava and meteors — keep moving!',
        color: '#ff6a3d'
      });
      G.bus.emit('hint', G.keyLabel(
        'Lava waves sweep the floor and meteors fall. Jump the waves, dodge the marks, and strike the Tyrant!',
        'Jump the lava waves, dodge the marks, and strike the Tyrant!'
      ));
      this.time.delayedCall(900, () => {
        this.bossActive = true;
      });
    }

    /* ---------------- attacchi ---------------- */
    fireFan() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const count = this.phase === 3 ? 5 : 3;
      const sx = this.forge.sprite.x - 30;
      const sy = this.forge.sprite.y - 150;
      // fire_bolt (centrale), 2 e 4 vicini, 1 e 5 ai lati del ventaglio
      const bolts = count === 5
        ? ['fire_bolt', 'fire_bolt2', 'fire_bolt3', 'fire_bolt4', 'fire_bolt5']
        : ['fire_bolt2', 'fire_bolt3', 'fire_bolt4'];
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.12;
        const dx = p.x - sx;
        const dy = p.y - 10 - sy;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 270;
        const ball = this.spawnEnemyProjectile({
          texture: 'fireball',
          x: sx,
          y: sy,
          vx: (dx / d) * speed + spread * 160,
          vy: (dy / d) * speed + spread * 50,
          gravity: 0,
          damage: 12,
          life: 3.2,
          spin: 3,
          scale: 1.1
        });
        // PixelLab b4_firefan: la palla di fuoco con la fiamma al posto della texture
        FX.shot(this, 'b4_firefan', bolts[i], ball, { back: headBack('b4_firefan', bolts[i], 15) });
      }
      // carica e vampata alla bocca
      FX.play(this, 'b4_firefan', 'charge_up', sx, sy, { depth: G.DEPTH.FX + 1, fps: 24 });
      FX.play(this, 'b4_firefan', 'muzzle_flash', sx, sy, { scale: 2, flip: p.x < sx, depth: G.DEPTH.FX + 1 });
      G.Audio.sfx('fire');
      this.cameras.main.shake(80, 0.003);
    }

    hammerSlam() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const tx = U.clamp(p.x, 90, this.worldW - 90);
      // PixelLab b4_hammer (scala 2): anello di preavviso a terra, poi il
      // martello cala; l'impatto dell'effetto è il fotogramma 10: a 14 fps
      // cade a 714 ms, insieme al danno del gioco (700 ms).
      const hamFx = FX.ok('b4_hammer', 'front');
      let warn = null;
      if (hamFx) {
        FX.around(this, 'b4_hammer', this.player, { x: tx, y: 19 * 32, scale: 2, fps: 14 });
      } else {
        warn = this.add.rectangle(tx, 360, 64, 720, 0xff6a3d, 0.08);
        warn.setDepth(G.DEPTH.FX - 1);
        warn.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: warn, alpha: 0.35, duration: 300, yoyo: true, repeat: 1 });
      }
      this.time.delayedCall(700, () => {
        if (warn) warn.destroy();
        if (this.bossDead || this.finished) return;
        const gy = 19 * 32;
        if (!hamFx) {
          this.ringFX(tx, gy, 150, 0xff6a3d, 520);
          this.sparkleBurst(tx, gy, 0xffb347, 24);
        }
        this.cameras.main.shake(300, 0.01);
        G.Audio.sfx('pound');
        const q = this.player;
        if (q && !q.dead && q.onGround && Math.abs(q.x - tx) < 120) {
          q.takeDamage(20, tx);
        }
      });
    }

    lavaWave() {
      if (!this.bossActive || this.bossDead) return;
      const b = this.forge.sprite;
      const gy = 19 * 32;
      // PixelLab b4_lavawave (scala 2): linea incandescente di preavviso per
      // 7 fotogrammi (580 ms, il gioco colpisce a 560), poi le onde di lava.
      const lavaFx = FX.ok('b4_lavawave', 'behind');
      let warn = null;
      if (lavaFx) {
        FX.around(this, 'b4_lavawave', this.player, { x: b.x, y: gy, scale: 2 });
      } else {
        warn = this.add.rectangle(b.x, gy - 8, this.worldW, 28, 0xff6a3d, 0.18);
        warn.setDepth(G.DEPTH.FX - 1);
        warn.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: warn, alpha: 0.45, duration: 260, yoyo: true, repeat: 1 });
      }
      this.time.delayedCall(560, () => {
        if (warn) warn.destroy();
        if (this.bossDead || this.finished) return;
        if (!lavaFx) {
          this.ringFX(b.x, gy, 320, 0xff6a3d, 520);
          this.ringFX(b.x, gy, 180, 0xffd166, 420);
        }
        G.Audio.sfx('pound');
        this.cameras.main.shake(260, 0.009);
        const p = this.player;
        if (p && !p.dead && p.onGround && Math.abs(p.x - b.x) < 360) {
          p.takeDamage(18, b.x);
        }
      });
    }

    meteorRain() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const tx = U.clamp(p.x + (Math.random() * 220 - 110), 80, this.worldW - 80);
      const gy = p.y + 40;
      // PixelLab b4_meteors (scala 2): mirino sul bersaglio e meteora che
      // arriva in diagonale. A 16 fps la meteora tocca il bersaglio al suo
      // fotogramma 11 (687 ms): parte 53 ms dopo, così colpisce a 740 ms
      // come il danno. I fotogrammi 11+ si disegnano senza spostamenti
      // (i dati li lasciano spostati di (-60,106)).
      const metFx = FX.ok('b4_meteors', 'meteor_strike');
      let warn = null;
      let rock = null;
      if (metFx) {
        FX.play(this, 'b4_meteors', 'lock_on', tx, gy, { scale: 2, depth: G.DEPTH.FX });
        FX.range(this, 'b4_meteors', 'meteor_strike', tx, gy, 0, 10, { scale: 2, delay: 53, depth: G.DEPTH.FX + 1 });
        FX.range(this, 'b4_meteors', 'meteor_strike', tx, gy, 11, null, {
          scale: 2, delay: 740, noMoves: true, depth: G.DEPTH.FX + 1
        });
      } else {
        warn = this.add.image(tx, gy, 'warning').setDepth(G.DEPTH.FX).setScale(1.5).setAlpha(0.8);
        rock = this.add.image(tx, gy - 300, 'rock').setDepth(G.DEPTH.FX + 1).setScale(1.1).setTint(0xff6a3d);
        this.tweens.add({ targets: rock, y: gy, duration: 720, ease: 'Quad.easeIn' });
        this.tweens.add({ targets: warn, alpha: 0.2, duration: 340, yoyo: true, repeat: 1 });
      }
      this.time.delayedCall(740, () => {
        if (warn) warn.destroy();
        if (rock) rock.destroy();
        if (this.bossDead || this.finished) return;
        if (!metFx) {
          this.ringFX(tx, gy, 140, 0xff6a3d, 500);
          this.sparkleBurst(tx, gy, 0xffb347, 20);
        }
        this.cameras.main.shake(220, 0.007);
        G.Audio.sfx('pound');
        const q = this.player;
        if (q && !q.dead && Math.hypot(q.x - tx, q.y - gy) < 120) {
          q.takeDamage(16, tx);
        }
      });
    }

    teleportBoss() {
      if (!this.bossActive || this.bossDead || this.teleporting) return;
      const b = this.forge.sprite;
      const p = this.player;
      this.teleporting = true;
      if (b.body) b.body.enable = false;
      this.sparkleBurst(b.x, b.y - 130, 0xff6a3d, 18);
      this.tweens.add({
        targets: b,
        alpha: 0,
        scaleX: 0.6,
        scaleY: 0.6,
        duration: 240,
        onComplete: () => {
          let nx = 260 + Math.random() * (this.worldW - 560);
          if (p && Math.abs(nx - p.x) < 190) {
            nx = p.x < nx ? U.clamp(p.x + 300, 220, this.worldW - 300) : U.clamp(p.x - 300, 220, this.worldW - 300);
          }
          b.x = nx;
          b.y = this.forge.homeY;
          b.setScale(1);
          this.forge.homeX = nx;
          this.sparkleBurst(b.x, b.y - 130, 0xffb347, 22);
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
      if (this.phase === 2) {
        this.anvils.forEach((p) => {
          if (p.alive && Math.hypot(p.sprite.x - x, p.sprite.y - 45 - y) < radius + 50) {
            this.hitAnvil(p, 20);
          }
        });
      } else if (Math.hypot(x - this.forge.sprite.x, y - (this.forge.sprite.y - 140)) < radius + 110) {
        this.damageBoss(8, 'spark');
      }
    }

    onShockwave(x, y, radius) {
      if (this.bossDead) return;
      if (this.phase === 2) {
        this.anvils.forEach((p) => {
          if (p.alive && Math.hypot(p.sprite.x - x, p.sprite.y - 45 - y) < radius + 50) {
            this.hitAnvil(p, 24);
          }
        });
      } else if (Math.hypot(x - this.forge.sprite.x, y - (this.forge.sprite.y - 100)) < radius + 130) {
        this.damageBoss(14, 'pound');
      }
    }

    /* ---------------- ciclo boss ---------------- */
    updateWorld(time, dt) {
      if (!this.forge || this.bossDead) return;
      const b = this.forge;

      if (this.introTimer > 0) {
        this.introTimer -= dt;
        this.player.frozen = true;
        if (this.introTimer <= 0) {
          this.player.frozen = false;
          this.bossActive = true;
          G.bus.emit('hint', G.keyLabel(
            'The Forge Tyrant hammers the ground and spits fire. Dodge, then strike with any form!',
            'Dodge the hammer and fire, then strike the Tyrant!'
          ));
        }
      }

      if (!this.teleporting) {
        const sway = this.phase === 3 ? 48 : this.phase === 2 ? 20 : 28;
        const tx = b.homeX + Math.sin(time * 0.0008) * sway;
        const ty = b.homeY - 10 + Math.sin(time * 0.0018) * 8;
        b.sprite.x = U.approach(b.sprite.x, tx, 72 * dt);
        b.sprite.y = U.approach(b.sprite.y, ty, 50 * dt);
      }
      b.x = b.sprite.x;
      b.y = b.sprite.y;
      if (b.sprite.body && b.sprite.body.enable) b.sprite.body.updateFromGameObject();
      b.aura.setPosition(b.sprite.x, b.sprite.y - 140);
      b.core.setPosition(b.sprite.x, b.sprite.y - 150);

      if (!this.bossActive || this.finished) return;

      G.run.boss = {
        active: true,
        name: 'FORGE TYRANT',
        hp: b.hp,
        max: b.maxHp,
        phase: this.phase,
        shield: this.anvils.filter((p) => p.alive).length
      };

      if (this.teleporting) return;

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = this.phase === 3 ? 1.8 : 2.5;
        this.fireFan();
      }

      if (this.phase !== 2) {
        this.slamTimer -= dt;
        if (this.slamTimer <= 0) {
          this.slamTimer = this.phase === 3 ? 3.8 : 5.5;
          this.hammerSlam();
        }
      }

      if (this.phase === 3) {
        this.lavaTimer -= dt;
        if (this.lavaTimer <= 0) {
          this.lavaTimer = 3.6 + Math.random();
          this.lavaWave();
        }
        this.meteorTimer -= dt;
        if (this.meteorTimer <= 0) {
          this.meteorTimer = 3.4 + Math.random();
          this.meteorRain();
        }
        if (Math.random() < dt * 0.16) this.teleportBoss();
      }
    }

    shieldClang() {
      G.Audio.sfx('enemyHit');
      this.burstAt(this.forge.sprite.x, this.forge.sprite.y - 140, 'spark', 4, 0xffb347);
      this.floatText(this.forge.sprite.x, this.forge.sprite.y - 210, 'ANVIL SHIELD', '#ffd166');
    }

    defeatBoss() {
      if (this.bossDead) return;
      this.bossDead = true;
      this.bossActive = false;
      this.finished = true;
      this.forge.hp = 0;
      G.markCodex('boss_forge');
      G.markLevelCleared('boss4');
      G.run.boss = {
        active: false,
        name: 'FORGE TYRANT',
        hp: 0,
        max: this.forge.maxHp,
        phase: this.phase,
        shield: 0
      };
      this.player.freeze();
      this.player.abilities.clearPower();
      if (this.enemyShots && this.enemyShots.children) this.enemyShots.clear(true, true);
      this.anvils.forEach((p) => {
        if (p.sprite && p.sprite.active) p.sprite.destroy();
        if (p.glow && p.glow.active) p.glow.destroy();
      });
      this.tweens.add({
        targets: [this.forge.aura, this.forge.core],
        alpha: 0,
        duration: 900
      });
      G.Audio.sfx('roar');
      this.cameras.main.shake(1700, 0.02);
      this.cameras.main.flash(520, 255, 200, 160);
      // PixelLab b4_defeat: esplosione di fuoco e fumo a terra sotto il boss.
      const defeatFx = FX.ok('b4_defeat', 'front');
      if (defeatFx) {
        FX.around(this, 'b4_defeat', this.forge.sprite, {
          x: this.forge.sprite.x,
          y: this.forge.homeY,
          scale: 2
        });
      }
      for (let i = 0; i < 12; i++) {
        this.time.delayedCall(i * 130, () => {
          if (!this.forge) return;
          this.cameras.main.shake(200, 0.008);
          if (defeatFx) return;
          const x = this.forge.sprite.x + (Math.random() * 280 - 140);
          const y = this.forge.sprite.y - (Math.random() * 240 + 30);
          this.spawnBurst(x, y, 'spark', 20, {
            speed: { min: 60, max: 280 },
            scale: { start: 1.5, end: 0 },
            tint: [0xff6a3d, 0xffd166, 0xffb347][i % 3],
            lifespan: 850,
            gravityY: 180
          });
        });
      }
      this.tweens.add({
        targets: this.forge.sprite,
        alpha: 0,
        y: this.forge.sprite.y + 50,
        scaleX: 0.7,
        scaleY: 0.7,
        duration: 1900,
        ease: 'Quad.easeIn'
      });
      this.time.delayedCall(2500, () => {
        this.prepareSceneExit();
        G.run.finishedAt = Date.now();
        G.run.boss = null;
        const w4gems = Math.max(
          0,
          (G.run.gems || 0) -
            (G.progress.bestGems.w1 || 0) -
            (G.progress.bestGems.w2 || 0) -
            (G.progress.bestGems.w3 || 0)
        );
        G.markWorldCleared('w4', w4gems);
        G.unlockNextWorld('w4');
        G.bus.emit('toast', {
          title: 'FOUNDRY COMPLETE',
          sub: 'The chart keeps burning',
          color: '#ff9a4d'
        });
        this.time.delayedCall(700, () => {
          this.scene.stop('UI');
          this.scene.start('Galaxy', { from: 'boss4', focus: 'w4', arrival: null });
        });
      });
    }

    respawn() {
      this.prepareSceneExit();
      this.scene.restart({ levelId: 'boss4' });
    }

    goNextLevel() {
      this.scene.stop('UI');
      this.scene.start('Galaxy', { from: 'boss4', focus: 'w4' });
    }
  };
})();
