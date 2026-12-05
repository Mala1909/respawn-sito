/* ==========================================================
   PrismScene — PRISM WARDEN, guardiano del Mondo 2.
   Fase 1: shard e raggi laser, boss vulnerabile.
   Fase 2: tre piloni prismatici schermano il boss.
   Fase 3: il Warden si teletrasporta e scatena una tempesta.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  G.PrismScene = class PrismScene extends G.WorldScene {
    constructor() {
      super('Prism');
    }

    init(data) {
      super.init(Object.assign({ levelId: 'boss2' }, data || {}));
      this.levelId = 'boss2';
      this.levelName = 'Prism Sanctum';
      this.levelSubtitle = 'WORLD 2 — BOSS';
      this.backdropMode = 'crystal';
      this.theme = 'crystal';
      this.prism = null;
      this.pylons = [];
      this.phase = 1;
      this.introTimer = 1.8;
      this.attackTimer = 2.6;
      this.teleportTimer = 7;
      this.attackToggle = false;
      this.bossActive = false;
      this.bossDead = false;
      this.teleporting = false;
      G.run.boss = null;
      G.run.levelId = 'boss2';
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
        .rectangle(0, 0, G.WIDTH, 720, 0x07030f, 0.2)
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
      const rnd = U.rng(9421);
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
      const tileset = map.addTilesetImage('tiles_crystal', 'tiles_crystal', 32, 32, 0, 0);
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
      const bx = this.worldW - 340;
      const by = 600;
      const boss = this.add.image(bx, by, 'prism_boss');
      boss.setOrigin(0.5, 1);
      boss.setDepth(G.DEPTH.ENEMY);
      this.physics.add.existing(boss, false);
      boss.body.setAllowGravity(false);
      boss.body.setImmovable(true);
      boss.body.setSize(170, 210);
      boss.body.setOffset(35, 35);
      boss.body.setVelocity(0, 0);
      boss.body.setCollideWorldBounds(false);
      this.bossSprite = boss;

      const aura = this.add.image(bx, by - 120, 'glow');
      aura.setDepth(G.DEPTH.ENEMY - 1);
      aura.setBlendMode(Phaser.BlendModes.ADD);
      aura.setTint(0xc06bff);
      aura.setAlpha(0.2);
      aura.setScale(2.4);
      this.tweens.add({ targets: aura, alpha: 0.34, scale: 2.8, duration: 1700, yoyo: true, repeat: -1 });

      const core = this.add.image(bx, by - 152, 'glow');
      core.setDepth(G.DEPTH.ENEMY + 1);
      core.setBlendMode(Phaser.BlendModes.ADD);
      core.setTint(0x6ff3ff);
      core.setAlpha(0.55);
      core.setScale(0.55);
      this.tweens.add({ targets: core, alpha: 0.9, scale: 0.7, duration: 900, yoyo: true, repeat: -1 });

      const orbit = [];
      for (let i = 0; i < 3; i++) {
        const shard = this.add.image(bx, by - 120, 'prism_shard');
        shard.setDepth(G.DEPTH.ENEMY + 1);
        shard.setScale(1.1);
        orbit.push(shard);
      }

      this.prism = {
        sprite: boss,
        hp: 150,
        maxHp: 150,
        homeX: bx,
        homeY: by,
        x: bx,
        y: by,
        active: false,
        dead: false,
        aura,
        core,
        orbit
      };

      G.run.boss = {
        active: true,
        name: 'PRISM WARDEN',
        hp: 150,
        max: 150,
        phase: 1,
        shield: 0
      };

      this.time.delayedCall(400, () => {
        G.Audio.sfx('roar');
        this.cameras.main.shake(800, 0.01);
        G.bus.emit('toast', {
          title: 'PRISM WARDEN',
          sub: 'Keeper of the Crystal Caverns',
          color: '#c08bff'
        });
      });
    }

    buildBossCrystals() {
      const collected = G.run.collected['boss2'] || [];
      const cols = Math.floor(this.worldW / 32);
      G.BOSS2_GEMS.forEach((c, i) => {
        const id = 'bb' + i;
        if (collected.indexOf(id) >= 0) return;
        const cx = i === 0 ? c[0] : cols - 6;
        this.spawnCrystal(cx, c[1], 5, id, true);
      });
    }

    buildArenaDecor() {
      const rnd = U.rng(8521);
      const cols = Math.floor(this.worldW / 32);
      for (let x = 2; x < cols - 2; x += 3 + Math.floor(rnd() * 4)) {
        const wx = x * 32 + 16;
        const wy = 19 * 32 + 2;
        if (x > cols - 15 && x < cols - 3) continue; // spazio boss
        if (rnd() > 0.55) {
          const spire = this.add.image(wx, wy, 'crystal_spire');
          spire.setOrigin(0.5, 1);
          spire.setDepth(G.DEPTH.PROP - 2);
          spire.setScale(0.45 + rnd() * 0.45);
          spire.setTint(rnd() > 0.5 ? 0x9ffcff : 0xd7b6ff);
          const gl = this.add.image(wx, wy - 24, 'glow');
          gl.setDepth(G.DEPTH.PROP - 3);
          gl.setBlendMode(Phaser.BlendModes.ADD);
          gl.setTint(0x7dffd8);
          gl.setAlpha(0.2);
          gl.setScale(0.4);
        } else {
          const cl = this.add.image(wx, wy, 'crystal_cluster');
          cl.setOrigin(0.5, 1);
          cl.setDepth(G.DEPTH.PROP - 2);
          cl.setScale(0.6 + rnd() * 0.4);
          cl.setTint(0xb6a3ff);
        }
      }
      // pilastri di sfondo
      [120, this.worldW / 2 - 100, this.worldW - 100].forEach((x, i) => {
        const sp = this.add.image(x, 608, 'crystal_spire');
        sp.setOrigin(0.5, 1);
        sp.setDepth(G.DEPTH.DECOR_BACK);
        sp.setScale(1.8 + (i % 2) * 0.5);
        sp.setAlpha(0.35);
        sp.setTint(i % 2 ? 0x6b5a9a : 0x4f8fa8);
      });
    }

    setupCollisions() {
      this.physics.add.overlap(this.player, this.bossSprite, () => {
        if (this.bossDead || !this.bossActive || this.teleporting) return;
        this.player.takeDamage(20, this.bossSprite.x);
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
        if (hits.has('prism')) return;
        hits.add('prism');
      }
      if (this.phase === 2) {
        this.shieldClang();
        this.burstAt(proj.x, proj.y, 'spark', 5, 0x9fe8ff);
        if (kind !== 'blade') proj.destroy();
        return;
      }
      this.damageBoss(dmg, kind);
      this.burstAt(proj.x, proj.y, 'spark', 6, 0x9fe8ff);
      if (kind !== 'blade') proj.destroy();
    }

    damageBoss(amount, kind) {
      const b = this.prism;
      if (!b || b.dead || !this.bossActive || this.phase === 2) return;
      b.hp = Math.max(0, b.hp - amount);
      b.flash = 0.09;
      b.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => {
        if (b.sprite && b.sprite.active) b.sprite.clearTint();
      });
      G.Audio.sfx('bossHit');
      this.cameras.main.shake(90, 0.003);
      this.floatText(
        b.sprite.x + (Math.random() * 90 - 45),
        b.sprite.y - 170,
        '-' + amount,
        '#9ffcff'
      );
      this.sparkleBurst(b.sprite.x - 10, b.sprite.y - 150, 0xc08bff, 8);

      if (b.hp <= 0) {
        this.defeatBoss();
      } else if (this.phase === 1 && b.hp <= 90) {
        b.hp = 90;
        this.startPylonPhase();
      }
    }

    shieldClang() {
      G.Audio.sfx('enemyHit');
      this.burstAt(this.prism.sprite.x, this.prism.sprite.y - 130, 'spark', 4, 0x9fe8ff);
      this.floatText(this.prism.sprite.x, this.prism.sprite.y - 200, 'PRISM SHIELD', '#c08bff');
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

    startPylonPhase() {
      if (this.phase !== 1) return;
      this.phase = 2;
      this.bossActive = false;
      this.teleportTimer = 999;
      this.attackTimer = 2.4;
      G.run.boss.phase = 2;
      G.Audio.sfx('roar');
      this.cameras.main.shake(700, 0.01);
      G.bus.emit('toast', {
        title: 'PRISM SHIELD',
        sub: 'Destroy the three prism pylons!',
        color: '#c08bff'
      });
      this.spawnPylons();
      this.time.delayedCall(1000, () => {
        this.bossActive = true;
        G.bus.emit('hint', G.keyLabel(
          'Iron Bark is gone — the Prism Warden shields itself. Destroy all three pylons with any attack!',
          'Destroy the three prism pylons with any form!'
        ));
      });
    }

    spawnPylons() {
      const cx = this.worldW / 2;
      const positions = [cx - 340, cx, cx + 440];
      positions.forEach((x, i) => {
        const spr = this.add.image(x, 600, 'prism_pylon');
        spr.setOrigin(0.5, 1);
        spr.setDepth(G.DEPTH.PROP);
        this.physics.add.existing(spr, true);
        spr.body.setSize(44, 86);
        spr.body.setOffset(5, 10);
        spr.body.updateFromGameObject();

        const glow = this.add.image(x, 550, 'glow');
        glow.setDepth(G.DEPTH.PROP - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(0x6ff3ff);
        glow.setAlpha(0.3);
        glow.setScale(0.7);

        const rec = { sprite: spr, glow, hp: 40, maxHp: 40, alive: true, x, y: 550 };
        this.pylons.push(rec);

        this.physics.add.overlap(this.playerShots, spr, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          if (!proj || !proj.active || !rec.alive) return;
          this.hitPylon(rec, proj.getData('damage') || 10);
          if (proj.getData('kind') !== 'blade') proj.destroy();
        });
      });
      G.run.boss.shield = this.pylons.length;
    }

    hitPylon(rec, amount) {
      if (!rec || !rec.alive) return;
      rec.hp -= amount;
      rec.sprite.setTintFill(0xffffff);
      this.time.delayedCall(70, () => {
        if (rec.sprite && rec.sprite.active) rec.sprite.clearTint();
      });
      this.sparkleBurst(rec.sprite.x, rec.sprite.y - 45, 0x6ff3ff, 8);
      this.cameras.main.shake(80, 0.002);
      G.Audio.sfx('enemyHit');
      this.floatText(rec.sprite.x, rec.sprite.y - 100, '-' + amount, '#9ffcff');
      if (rec.hp <= 0) {
        rec.alive = false;
        rec.sprite.body.enable = false;
        G.Audio.sfx('orb');
        this.sparkleBurst(rec.sprite.x, rec.sprite.y - 45, 0xc08bff, 26);
        this.ringFX(rec.sprite.x, rec.sprite.y - 45, 100, 0xc08bff, 500);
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
        G.run.boss.shield = this.pylons.filter((p) => p.alive).length;
        if (this.pylons.every((p) => !p.alive)) this.endPylonPhase();
      }
    }

    endPylonPhase() {
      if (this.phase !== 2) return;
      this.phase = 3;
      this.bossActive = false;
      this.teleportTimer = 3.5;
      this.attackTimer = 1.5;
      G.run.boss.phase = 3;
      G.run.boss.shield = 0;
      G.Audio.sfx('roar');
      this.cameras.main.flash(350, 220, 180, 255);
      this.cameras.main.shake(800, 0.015);
      this.prism.aura.setTint(0xff5fa0);
      this.prism.aura.setScale(3.4);
      this.prism.sprite.setTint(0xffb0e0);
      this.time.delayedCall(350, () => {
        if (this.prism.sprite && this.prism.sprite.active) this.prism.sprite.clearTint();
      });
      G.bus.emit('toast', {
        title: 'PRISM SHIELD SHATTERED',
        sub: 'The Warden is exposed — dodge the beams!',
        color: '#7dffd8'
      });
      G.bus.emit('hint', G.keyLabel(
        'The Warden teleports and sweeps light beams. Jump or move out of the beam, then strike!',
        'Dodge the light beams, then strike the Warden!'
      ));
      this.time.delayedCall(900, () => {
        this.bossActive = true;
      });
    }

    onSparkBurst(x, y, radius) {
      if (this.bossDead) return;
      if (this.phase === 2) {
        this.pylons.forEach((p) => {
          if (p.alive && Math.hypot(p.sprite.x - x, p.sprite.y - 45 - y) < radius + 50) {
            this.hitPylon(p, 20);
          }
        });
      } else if (this.phase === 3) {
        if (Math.hypot(x - this.prism.sprite.x, y - (this.prism.sprite.y - 130)) < radius + 110) {
          this.damageBoss(8, 'spark');
        }
      }
    }

    onShockwave(x, y, radius) {
      if (this.bossDead) return;
      if (this.phase === 2) {
        this.pylons.forEach((p) => {
          if (p.alive && Math.hypot(p.sprite.x - x, p.sprite.y - 45 - y) < radius + 50) {
            this.hitPylon(p, 24);
          }
        });
      } else if (this.phase === 3) {
        if (Math.hypot(x - this.prism.sprite.x, y - (this.prism.sprite.y - 100)) < radius + 130) {
          this.damageBoss(14, 'pound');
        }
      }
    }

    /* ---------------- attacchi ---------------- */
    shardVolley() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const count = this.phase === 3 ? 5 : 3;
      const sx = this.prism.sprite.x;
      const sy = this.prism.sprite.y - 145;
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.16;
        const dx = p.x - sx;
        const dy = p.y - sy;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 250;
        this.spawnEnemyProjectile({
          texture: 'prism_shard',
          x: sx,
          y: sy,
          vx: (dx / d) * speed + spread * 180,
          vy: (dy / d) * speed + spread * 60,
          gravity: 0,
          damage: 12,
          life: 3,
          spin: 12,
          scale: 1.2
        });
      }
      G.Audio.sfx('spark');
      this.cameras.main.shake(100, 0.003);
    }

    beamAttack() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const wx = G.U.clamp(p.x, 80, this.worldW - 80);
      this.fireBeam(wx, 850);
    }

    fireBeam(wx, delay) {
      const warn = this.add.rectangle(wx, 360, 58, 720, 0xff6bd6, 0.08);
      warn.setDepth(G.DEPTH.FX - 1);
      warn.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: warn,
        alpha: 0.32,
        duration: 430,
        yoyo: true,
        repeat: 1
      });
      this.time.delayedCall(delay, () => {
        warn.destroy();
        if (this.bossDead || this.finished) return;
        const beam = this.add.rectangle(wx, 360, 44, 720, 0xffc6ff, 0.78);
        beam.setDepth(G.DEPTH.FX);
        beam.setBlendMode(Phaser.BlendModes.ADD);
        const core = this.add.rectangle(wx, 360, 16, 720, 0xffffff, 0.95);
        core.setDepth(G.DEPTH.FX + 1);
        core.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: [beam, core],
          alpha: 0,
          duration: 320,
          onComplete: () => {
            beam.destroy();
            core.destroy();
          }
        });
        G.Audio.sfx('spark');
        this.cameras.main.shake(220, 0.008);
        if (this.player && !this.player.dead && Math.abs(this.player.x - wx) < 36) {
          this.player.takeDamage(18, wx);
        }
      });
    }

    teleportBoss() {
      if (this.bossDead || this.phase === 2 || this.teleporting) return;
      const b = this.prism.sprite;
      const p = this.player;
      this.teleporting = true;
      if (b.body) b.body.enable = false;
      this.sparkleBurst(b.x, b.y - 120, 0xc08bff, 18);
      this.tweens.add({
        targets: b,
        alpha: 0,
        scaleX: 0.55,
        scaleY: 0.55,
        duration: 260,
        onComplete: () => {
          let nx = this.worldW - 520 + Math.random() * 300;
          if (p && Math.abs(nx - p.x) < 170) {
            const lo = this.worldW - 560;
            const hi = this.worldW - 200;
            nx = p.x < nx ? G.U.clamp(p.x + 280, lo, hi) : G.U.clamp(p.x - 280, lo, hi);
          }
          b.x = nx;
          b.y = this.prism.homeY;
          b.setScale(1);
          this.sparkleBurst(b.x, b.y - 120, 0x6ff3ff, 20);
          this.tweens.add({
            targets: b,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 260,
            onComplete: () => {
              this.teleporting = false;
              if (b.body) b.body.enable = true;
            }
          });
        }
      });
      G.Audio.sfx('spark');
    }

    /* ---------------- ciclo boss ---------------- */
    updateWorld(time, dt) {
      if (!this.prism || this.bossDead) return;
      const b = this.prism;

      if (this.introTimer > 0) {
        this.introTimer -= dt;
        this.player.frozen = true;
        if (this.introTimer <= 0) {
          this.player.frozen = false;
          this.bossActive = true;
          G.bus.emit('hint', G.keyLabel(
            'The Prism Warden fires shards and light beams. Dodge, then hit it with any form!',
            'Dodge the shards and beams, then strike the Warden!'
          ));
        }
      }

      // movimento fluttuante
      if (!this.teleporting) {
        const sway = this.phase === 2 ? 10 : this.phase === 3 ? 55 : 24;
        const tx = b.homeX + Math.sin(time * 0.0008) * sway;
        const ty = b.homeY - 10 + Math.sin(time * 0.0019) * 8;
        b.sprite.x = G.U.approach(b.sprite.x, tx, 80 * dt);
        b.sprite.y = G.U.approach(b.sprite.y, ty, 55 * dt);
      }
      b.x = b.sprite.x;
      b.y = b.sprite.y;

      // aura, nucleo e shard orbitanti
      b.aura.setPosition(b.sprite.x, b.sprite.y - 130);
      b.core.setPosition(b.sprite.x, b.sprite.y - 152);
      const orbitR = this.phase === 3 ? 128 : 100;
      for (let i = 0; i < b.orbit.length; i++) {
        const a = time * 0.0016 * (this.phase === 3 ? 1.7 : 1) + (i / b.orbit.length) * Math.PI * 2;
        b.orbit[i].setPosition(
          b.sprite.x + Math.cos(a) * orbitR,
          b.sprite.y - 120 + Math.sin(a) * 52
        );
        b.orbit[i].setRotation(a);
        b.orbit[i].setAlpha(this.phase === 2 ? 0.35 : 0.85);
      }

      if (!this.bossActive || this.finished) return;

      // HUD
      G.run.boss = {
        active: true,
        name: 'PRISM WARDEN',
        hp: b.hp,
        max: b.maxHp,
        phase: this.phase,
        shield: this.pylons.filter((p) => p.alive).length
      };

      if (this.teleporting) return;

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = this.phase === 3 ? 1.7 : 2.6;
        this.attackToggle = !this.attackToggle;
        if (this.attackToggle) this.shardVolley();
        else this.beamAttack();
      }

      if (this.phase !== 2) {
        this.teleportTimer -= dt;
        if (this.teleportTimer <= 0) {
          this.teleportTimer = this.phase === 3 ? 4.0 : 7.0;
          this.teleportBoss();
        }
      }
    }

    defeatBoss() {
      if (this.bossDead) return;
      this.bossDead = true;
      this.bossActive = false;
      this.finished = true;
      this.prism.hp = 0;
      G.markCodex('boss_prism');
      G.markLevelCleared('boss2');
      G.run.boss = {
        active: false,
        name: 'PRISM WARDEN',
        hp: 0,
        max: this.prism.maxHp,
        phase: this.phase,
        shield: 0
      };
      this.player.freeze();
      this.player.abilities.clearPower();
      if (this.enemyShots && this.enemyShots.children) this.enemyShots.clear(true, true);
      this.pylons.forEach((p) => {
        if (p.sprite && p.sprite.active) p.sprite.destroy();
        if (p.glow && p.glow.active) p.glow.destroy();
      });
      this.tweens.add({
        targets: [this.prism.aura, this.prism.core, ...this.prism.orbit],
        alpha: 0,
        duration: 900
      });
      G.Audio.sfx('roar');
      this.cameras.main.shake(1600, 0.02);
      this.cameras.main.flash(500, 255, 220, 255);
      for (let i = 0; i < 10; i++) {
        this.time.delayedCall(i * 140, () => {
          if (!this.prism) return;
          const x = this.prism.sprite.x + (Math.random() * 260 - 130);
          const y = this.prism.sprite.y - (Math.random() * 220 + 30);
          this.spawnBurst(x, y, 'spark', 20, {
            speed: { min: 60, max: 280 },
            scale: { start: 1.5, end: 0 },
            tint: [0x6ff3ff, 0xc08bff, 0xff9ae6][i % 3],
            lifespan: 850,
            gravityY: 180
          });
          this.cameras.main.shake(200, 0.008);
        });
      }
      this.tweens.add({
        targets: this.prism.sprite,
        alpha: 0,
        y: this.prism.sprite.y + 50,
        scaleX: 0.7,
        scaleY: 0.7,
        duration: 1900,
        ease: 'Quad.easeIn'
      });
      this.time.delayedCall(2700, () => {
        this.prepareSceneExit();
        G.run.finishedAt = Date.now();
        G.run.boss = null;
        // Crystal Caverns completato: le gemme del mondo 2 sono quelle
        // raccolte oltre il record del mondo 1.
        const w2gems = Math.max(0, (G.run.gems || 0) - (G.progress.bestGems.w1 || 0));
        G.markWorldCleared('w2', w2gems);
        const next = G.unlockNextWorld('w2');
        if (next) {
          G.bus.emit('toast', {
            title: 'SIGNAL DETECTED',
            sub: next.name + ' unlocked',
            color: '#6ff3ff'
          });
        }
        this.scene.stop('UI');
        this.scene.start('Galaxy', {
          from: 'boss2',
          focus: next ? next.id : 'w2',
          arrival: next ? next.id : null
        });
      });
    }

    respawn() {
      this.prepareSceneExit();
      this.scene.restart({ levelId: 'boss2' });
    }

    goNextLevel() {
      G.run.finishedAt = Date.now();
      this.scene.stop('UI');
      this.scene.start('Galaxy', { from: 'boss2', focus: 'w2' });
    }
  };
})();
