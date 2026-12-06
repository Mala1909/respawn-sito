/* ==========================================================
   BossScene — IRON BARK, guardiano del Cuore dei Boschi.
   Fase 1: risputa i semi aspirati.
   Fase 2: assorbi i servitori per caricare il colpo che rompe
           i tre scudi.
   Fase 3: il tronco è vulnerabile a tutte le forme.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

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

  G.BossScene = class BossScene extends G.WorldScene {
    constructor() {
      super('Boss');
    }

    init(data) {
      super.init(Object.assign({ levelId: 'boss' }, data || {}));
      this.levelId = 'boss';
      this.levelName = 'Heart of the Woods';
      this.levelSubtitle = 'WORLD 1 — BOSS';
      this.backdropMode = 'boss';
      this.boss = null;
      this.orbs = [];
      this.phase = 1;
      this.bossActive = false;
      this.introTimer = 1.8;
      this.seedTimer = 2;
      this.minionTimer = 1.2;
      this.rootTimer = 3.2;
      this.bossDead = false;
      this.nextHint = 0;
      G.run.boss = null;
      G.run.levelId = 'boss';
    }

    buildWorld() {
      this.worldW = Math.max(1280, G.WIDTH);
      this.worldH = 720;
      this.buildArena();
      this.buildBoss();
      this.buildBossCrystals();
      this.buildArenaDecor();
      this.spawnPoint = { x: 250, y: 555 };
    }

    buildArena() {
      const cols = Math.ceil(this.worldW / 32);
      const rows = 23;
      const data = [];
      for (let y = 0; y < rows; y++) {
        data[y] = [];
        for (let x = 0; x < cols; x++) data[y][x] = -1;
      }
      const rnd = U.rng(4242);
      for (let x = 0; x < cols; x++) {
        for (let y = 19; y < rows; y++) {
          data[y][x] = y === 19 ? (rnd() > 0.5 ? 1 : 2) : rnd() > 0.5 ? 3 : 4;
        }
      }
      // mensole laterali per il volo (posizioni relative alla larghezza)
      const mid = Math.floor(cols / 2);
      for (let x = 4; x < 11; x++) data[14][x] = rnd() > 0.5 ? 5 : 6;
      for (let x = cols - 11; x < cols - 4; x++) data[14][x] = rnd() > 0.5 ? 5 : 6;
      for (let x = mid - 3; x < mid + 3; x++) data[10][x] = rnd() > 0.5 ? 5 : 6;

      const map = this.make.tilemap({ data: data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0);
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
      const by = 608;
      const boss = this.add.image(bx, by, 'boss');
      boss.setOrigin(0.5, 1);
      boss.setDepth(G.DEPTH.ENEMY);
      // Corpo dinamico senza gravità: segue i tween di movimento/slam.
      this.physics.add.existing(boss, false);
      boss.body.setAllowGravity(false);
      boss.body.setImmovable(true);
      boss.body.setSize(210, 224);
      boss.body.setOffset(25, 30);
      boss.body.setVelocity(0, 0);
      boss.body.setCollideWorldBounds(false);
      this.bossSprite = boss;
      this.bossHomeX = bx;
      this.bossHomeY = by;
      this.bossAnimating = false;
      this.slamTimer = 6;
      this.rockTimer = 5.2;
      this.rootTimer = 4.4;
      this.bossStepTimer = 0;
      this.lastBossX = bx;

      const aura = this.add.image(bx, by - 130, 'glow');
      aura.setDepth(G.DEPTH.ENEMY - 1);
      aura.setBlendMode(Phaser.BlendModes.ADD);
      aura.setTint(0xff8a3d);
      aura.setAlpha(0.22);
      aura.setScale(2.6);
      this.tweens.add({ targets: aura, alpha: 0.36, scale: 3, duration: 1800, yoyo: true, repeat: -1 });

      const eyeL = this.add.image(bx - 18, by - 194, 'glow');
      eyeL.setBlendMode(Phaser.BlendModes.ADD);
      eyeL.setTint(0xffb347);
      eyeL.setScale(0.34);
      eyeL.setDepth(G.DEPTH.ENEMY + 1);
      const eyeR = this.add.image(bx + 18, by - 194, 'glow');
      eyeR.setBlendMode(Phaser.BlendModes.ADD);
      eyeR.setTint(0xffb347);
      eyeR.setScale(0.34);
      eyeR.setDepth(G.DEPTH.ENEMY + 1);
      this.tweens.add({ targets: [eyeL, eyeR], alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });

      this.boss = {
        sprite: boss,
        hp: 140,
        maxHp: 140,
        x: bx,
        y: by,
        homeX: bx,
        homeY: by,
        active: false,
        dead: false,
        flash: 0,
        eyeL,
        eyeR,
        aura,
        eyeOffsetX: 18,
        eyeOffsetY: -194,
        auraOffsetY: -130
      };

      boss.setTint(0x8a7a68);
      this.time.delayedCall(900, () => {
        if (boss.active) boss.clearTint();
      });

      G.run.boss = {
        active: true,
        name: 'IRON BARK',
        hp: 140,
        max: 140,
        phase: 1,
        shield: 0
      };

      this.time.delayedCall(400, () => {
        G.Audio.sfx('roar');
        this.cameras.main.shake(900, 0.012);
        G.bus.emit('toast', { title: 'IRON BARK', sub: 'Warden of the Metallic Woods', color: '#ff8a3d' });
      });
    }

    buildBossCrystals() {
      const collected = G.run.collected['boss'] || [];
      const cols = Math.floor(this.worldW / 32);
      G.BOSS_GEMS.forEach((c, i) => {
        const id = 'bb' + i;
        if (collected.indexOf(id) >= 0) return;
        const cx = i === 0 ? c[0] : cols - 6;
        this.spawnCrystal(cx, c[1], 5, id, true);
      });
    }

    buildArenaDecor() {
      const rnd = U.rng(1212);
      const cols = Math.floor(this.worldW / 32);
      for (let x = 2; x < cols - 2; x += 2 + Math.floor(rnd() * 4)) {
        const wx = x * 32 + 16;
        const wy = 19 * 32 + 2;
        const roll = rnd();
        if (roll > 0.75) {
          const gear = this.add.image(wx, wy - 8, rnd() > 0.5 ? 'gear_wood' : 'gear_metal');
          gear.setDepth(G.DEPTH.DECOR_BACK);
          gear.setScale(0.4 + rnd() * 0.4);
          gear.setAlpha(0.7);
          this.tweens.add({ targets: gear, angle: rnd() > 0.5 ? 360 : -360, duration: 20000, repeat: -1 });
        } else if (roll > 0.5) {
          const f = this.add.image(wx, wy, 'fern');
          f.setOrigin(0.5, 1);
          f.setDepth(G.DEPTH.PROP - 1);
          f.setScale(0.9 + rnd() * 0.6);
          f.setTint(0xc7b0c0);
        } else if (roll > 0.32) {
          const m = this.add.image(wx, wy, 'mushroom');
          m.setOrigin(0.5, 1);
          m.setDepth(G.DEPTH.PROP - 1);
          m.setTint(0xffb0d0);
        }
      }
      // bracieri
      [2, cols - 3].forEach((x) => {
        const l = this.add.image(x * 32 + 16, 19 * 32 + 2, 'lantern');
        l.setOrigin(0.5, 1);
        l.setDepth(G.DEPTH.PROP - 1);
        l.setTint(0xff9a6a);
      });
      // radici decorative
      for (let i = 0; i < 4; i++) {
        const root = this.add.image(this.worldW / 2 - 120 + i * 60, 610, 'rootspike');
        root.setOrigin(0.5, 1);
        root.setDepth(G.DEPTH.PROP);
        root.setScale(0.6);
        root.setAlpha(0.35);
        root.setTint(0x6b4a38);
      }
    }

    setupCollisions() {
      this.physics.add.overlap(this.player, this.bossSprite, () => {
        if (this.bossDead || !this.bossActive) return;
        this.player.takeDamage(20, this.bossSprite.x);
      });
      this.physics.add.overlap(this.playerShots, this.bossSprite, (a, b) => {
        const proj = a && a.getData && a.getData('kind') ? a : b;
        if (!proj || !proj.active || this.bossDead) return;
        this.projectileHitBoss(proj);
      });
    }

    projectileHitBoss(proj) {
      if (!proj.active) return;
      const kind = proj.getData('kind');
      // La Void Charge deve attraversare il tronco e raggiungere l'orb.
      if (kind === 'voidbolt') return;
      const dmg = proj.getData('damage') || 10;
      if (kind === 'blade') {
        const hits = proj.getData('hits');
        if (hits.has('boss')) return;
        hits.add('boss');
      }
      this.damageBoss(kind === 'bossSeed' ? 14 : kind === 'eject' ? 12 : kind === 'fire' ? 10 : dmg, kind);
      this.burstAt(proj.x, proj.y, 'spark', 6, kind === 'bossSeed' ? 0xffb347 : 0x9fe8ff);
      if (kind !== 'blade') proj.destroy();
    }

    damageBoss(amount, kind) {
      const b = this.boss;
      if (!b || b.dead || !this.bossActive) return;
      if (this.phase === 1 && kind !== 'bossSeed') {
        this.shieldClang();
        return;
      }
      if (this.phase === 2) {
        this.shieldClang();
        return;
      }
      b.hp = Math.max(0, b.hp - amount);
      b.flash = 0.09;
      b.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => {
        if (b.sprite && b.sprite.active) b.sprite.clearTint();
      });
      G.Audio.sfx('bossHit');
      this.cameras.main.shake(90, 0.003);
      this.floatText(b.x + (Math.random() * 80 - 40), b.y - 170, '-' + amount, '#ffd27a');
      this.sparkleBurst(b.x - 20, b.y - 150, 0xffb347, 8);

      if (b.hp <= 0) {
        this.defeatBoss();
      } else if (this.phase === 1 && b.hp <= 84) {
        this.startPhase2();
      }
    }

    shieldClang() {
      G.Audio.sfx('enemyHit');
      this.burstAt(this.boss.x, this.boss.y - 140, 'spark', 4, 0x9fe8ff);
      this.floatText(this.boss.x, this.boss.y - 190, 'CLANG', '#9fe8ff');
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

    startPhase2() {
      if (this.phase !== 1) return;
      this.phase = 2;
      this.bossActive = false;
      this.bossAnimating = false;
      this.seedTimer = 999;
      this.slamTimer = 999;
      this.minionTimer = 1.0;
      // In fase 2 il focus è su minion e Void Charge: niente semi che
      // rubano la priorità all'EJECT.
      if (this.player && this.player.abilities) {
        this.player.abilities.seeds = 0;
        G.run.ammo = 0;
      }
      if (this.enemyShots && this.enemyShots.children) {
        this.enemyShots.getChildren().slice().forEach((s) => {
          if (s.getData('seed')) s.destroy();
        });
      }
      G.Audio.sfx('roar');
      this.cameras.main.shake(700, 0.01);
      G.run.boss.phase = 2;
      G.bus.emit('toast', {
        title: 'BARK SHIELD',
        sub: 'Swallow the void minions, then EJECT',
        color: '#c08bff'
      });
      this.spawnOrbs();
      this.time.delayedCall(1100, () => {
        this.bossActive = true;
        G.bus.emit('hint', G.keyLabel(
          'EJECT your power if transformed. Swallow minions with ACTION, then EJECT a Void Charge at an orb',
          'EJECT your power first. Swallow minions, then EJECT the Void Charge at an orb'
        ));
      });
    }

    spawnOrbs() {
      // sopra il corpo del boss: il colpo del vuoto non deve essere
      // intercettato dal tronco prima di raggiungere lo scudo.
      const offs = [[-120, -250], [0, -322], [120, -250]];
      offs.forEach((o, i) => {
        const x = this.boss.x + o[0];
        const y = this.boss.y + o[1];
        const spr = this.add.image(x, y, 'shield_orb');
        spr.setDepth(G.DEPTH.FX);
        spr.setData('baseX', x);
        spr.setData('baseY', y);
        spr.setData('phase', i * 2);
        const glow = this.add.image(x, y, 'glow');
        glow.setDepth(G.DEPTH.FX - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(0xc08bff);
        glow.setAlpha(0.35);
        glow.setScale(0.5);
        const orb = {
          sprite: spr,
          glow,
          alive: true,
          baseX: x,
          baseY: y,
          offX: o[0],
          offY: o[1],
          phase: i * 2
        };
        this.orbs.push(orb);
      });
      G.run.boss.shield = this.orbs.length;
      this.time.delayedCall(300, () => {
        G.bus.emit('hint', G.keyLabel(
          'One Void Charge per orb — EJECT after swallowing a minion',
          'One Void Charge per orb — EJECT after swallowing a minion'
        ));
      });
    }

    hitOrb(orb) {
      if (!orb || !orb.alive) return;
      orb.alive = false;
      G.Audio.sfx('orb');
      this.sparkleBurst(orb.sprite.x, orb.sprite.y, 0xc08bff, 24);
      this.ringFX(orb.sprite.x, orb.sprite.y, 90, 0xc08bff, 500);
      this.cameras.main.shake(200, 0.006);
      this.tweens.add({
        targets: [orb.sprite, orb.glow],
        scale: 0,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          orb.sprite.destroy();
          orb.glow.destroy();
        }
      });
      G.run.boss.shield = this.orbs.filter((o) => o.alive).length;
      this.floatText(orb.sprite.x, orb.sprite.y - 20, 'SHIELD BROKEN', '#c08bff');
      if (this.orbs.every((o) => !o.alive)) {
        this.breakShield();
      }
    }

    breakShield() {
      if (this.phase !== 2) return;
      this.phase = 3;
      this.bossActive = false;
      G.run.boss.phase = 3;
      G.run.boss.shield = 0;
      G.Audio.sfx('roar');
      this.cameras.main.flash(300, 220, 160, 255);
      this.cameras.main.shake(800, 0.014);
      // PixelLab b1_shield: la cupola esagonale intorno al boss si spacca
      // (parte dietro sotto il boss, parte davanti sopra).
      if (FX.ok('b1_shield', 'front')) {
        FX.around(this, 'b1_shield', this.boss.sprite, {
          x: this.boss.sprite.x,
          y: this.boss.sprite.y - 70,
          scale: 2
        });
      } else {
        this.sparkleBurst(this.boss.x, this.boss.y - 130, 0xc08bff, 40);
      }
      this.boss.sprite.setTint(0xffb0a0);
      this.boss.aura.setTint(0xff5a1f);
      this.boss.aura.setScale(3.4);
      this.time.delayedCall(300, () => {
        if (this.boss.sprite && this.boss.sprite.active) this.boss.sprite.clearTint();
      });
      G.bus.emit('toast', {
        title: 'SHIELD SHATTERED',
        sub: 'Iron Bark is vulnerable — strike now!',
        color: '#7dffd8'
      });
      G.bus.emit('hint', G.keyLabel(
        'Iron Bark is exposed — jump the shockwaves and falling rocks, then strike with any form!',
        'Iron Bark is exposed — jump the shockwaves and rocks, then strike!'
      ));
      this.seedTimer = 2.2;
      this.slamTimer = 4.5;
      this.rockTimer = 6.0;
      this.rootTimer = 3.0;
      this.time.delayedCall(800, () => {
        this.bossActive = true;
      });
    }

    onSwallowed(enemy, grant) {
      if (enemy.type === 'minion') {
        this.player.abilities.addVoidCharge(1);
        this.player.heal(6);
        this.sparkleBurst(enemy.x, enemy.y, 0xc08bff, 12);
        this.floatText(enemy.x, enemy.y - 20, 'VOID CHARGE', '#c08bff');
        return true;
      }
      return false;
    }

    onVacuumCone(mouthX, mouthY, facing, range) {
      if (!this.enemyShots || !this.enemyShots.children) return;
      const children = this.enemyShots.getChildren();
      for (let i = children.length - 1; i >= 0; i--) {
        const s = children[i];
        if (!s.active || !s.getData('seed')) continue;
        const dx = s.x - mouthX;
        const dy = s.y - mouthY;
        if (dx * facing < -12) continue;
        const dist = Math.hypot(dx, dy);
        if (dist > range) continue;
        if (Math.abs(dy) > 24 + dist * 0.62) continue;
        s.destroy();
        this.player.abilities.addSeed(1);
        this.sparkleBurst(s.x, s.y, 0xffb347, 10);
        G.Audio.sfx('swallow');
        this.cameras.main.shake(60, 0.002);
      }
    }

    onEject(ability) {
      const p = this.player;
      if (!p) return false;
      const orbsAlive = this.orbs.some((o) => o.alive);

      // Fase 2: la Void Charge ha priorità sui semi. Prima questa priorità
      // era invertita e l'EJECT risputava un seme inutile, bloccando la fase.
      if (ability.voidCharges > 0 && orbsAlive) {
        ability.voidCharges -= 1;
        G.run.charges = ability.voidCharges;
        const target = this.orbs.find((o) => o.alive);
        const bolt = this.spawnPlayerProjectile({
          texture: 'voidbolt',
          x: p.x + p.facing * 24,
          y: p.y - 4,
          vx: 0,
          vy: 0,
          damage: 1,
          kind: 'voidbolt',
          life: 2.5,
          scale: 1.4,
          spin: 8,
          trail: 'spark'
        });
        bolt.updateFn = (spr) => {
          if (!target || !target.alive) {
            const next = this.orbs.find((o) => o.alive);
            if (!next) {
              spr.destroy();
              return;
            }
            spr.voidTarget = next;
          }
          const t = spr.voidTarget || target;
          if (!t || !t.alive) {
            spr.destroy();
            return;
          }
          const cx = t.sprite.x;
          const cy = t.sprite.y;
          const dx = cx - spr.x;
          const dy = cy - spr.y;
          const d = Math.hypot(dx, dy) || 1;
          spr.setVelocity((dx / d) * 760, (dy / d) * 760);
          // raggio generoso per non mancare l'orb a frame rate bassi
          if (d < 48) {
            this.hitOrb(t);
            spr.destroy();
          }
        };
        bolt.voidTarget = target;
        this.sparkleBurst(p.x, p.y, 0xc08bff, 16);
        this.floatText(p.x, p.y - 40, 'VOID CHARGE', '#c08bff');
        return true;
      }

      if (ability.seeds > 0) {
        ability.seeds -= 1;
        G.run.seeds = ability.seeds;
        const dx = this.boss.x - p.x;
        const dy = this.boss.y - 140 - p.y;
        const d = Math.hypot(dx, dy) || 1;
        this.spawnPlayerProjectile({
          texture: 'seed',
          x: p.x + p.facing * 24,
          y: p.y - 4,
          vx: (dx / d) * 760,
          vy: (dy / d) * 760,
          damage: 14,
          kind: 'bossSeed',
          life: 1.5,
          scale: 1.5,
          spin: 10,
          trail: 'spark'
        });
        this.sparkleBurst(p.x, p.y, 0xffb347, 12);
        this.floatText(p.x, p.y - 40, 'SPIT!', '#ffb347');
        return true;
      }
      return false;
    }

    onSparkBurst(x, y, radius) {
      if (this.phase === 3 && !this.bossDead) {
        if (Math.hypot(x - this.boss.x, y - (this.boss.y - 140)) < radius + 100) {
          this.damageBoss(8, 'spark');
        }
      }
    }

    onShockwave(x, y, radius) {
      if (this.phase === 3 && !this.bossDead) {
        if (Math.hypot(x - this.boss.x, y - (this.boss.y - 100)) < radius + 120) {
          this.damageBoss(16, 'pound');
        }
      }
    }

    /* ---------------- attacchi ---------------- */
    spitSeeds() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const count = this.phase === 3 ? 3 : 2;
      const sx = this.boss.x - 30;
      const sy = this.boss.y - 160;
      for (let i = 0; i < count; i++) {
        const dx = p.x - sx;
        const t = 1.05 + i * 0.1;
        const vx = G.U.clamp(dx / t, -360, 360) + (i - (count - 1) / 2) * 70;
        const vy = -420 - i * 35;
        const s = this.spawnEnemyProjectile({
          texture: 'seed',
          x: sx + i * 10,
          y: sy,
          vx,
          vy,
          gravity: 520,
          damage: 12,
          life: 4.2,
          spin: 6,
          scale: 1.1
        });
        if (s) s.setData('seed', true);
      }
      // sbuffo verde alla bocca (i semi restano quelli veri: si aspirano)
      FX.play(this, 'b1_seeds', 'smoke_poof', sx, sy, { center: true, scale: 2 });
      G.Audio.sfx('fire');
      this.cameras.main.shake(100, 0.003);
      this.boss.eyeL.setAlpha(0.9);
      this.boss.eyeR.setAlpha(0.9);
      this.time.delayedCall(180, () => {
        if (this.boss.eyeL.active) this.boss.eyeL.setAlpha(0.55);
        if (this.boss.eyeR.active) this.boss.eyeR.setAlpha(0.55);
      });
    }

    spawnMinion() {
      if (this.bossDead) return;
      const alive = this.enemies.filter((e) => e.active && !e.dead && e.type === 'minion').length;
      if (alive >= 4) return;
      const tx = 28 + Math.floor(Math.random() * 10);
      const ty = 11 + Math.floor(Math.random() * 3);
      const m = G.spawnEnemy(this, 'minion', tx, ty, {});
      if (m) {
        this.sparkleBurst(m.x, m.y, 0xc08bff, 8);
        G.Audio.sfx('spark');
      }
    }

    rootAttack() {
      if (!this.bossActive || this.bossDead) return;
      const p = this.player;
      if (!p || p.dead) return;
      const positions = [p.x - 70, p.x + 70];
      positions.forEach((x, idx) => {
        const wx = G.U.clamp(x, 80, this.worldW - 80);
        // PixelLab b1_roots: anello di preavviso a terra (fotogrammi 0-8,
        // 750 ms) e radici che spuntano al 9, insieme al danno (760 ms).
        const fx = FX.play(this, 'b1_roots', 'whole', wx, this.bossHomeY, { depth: G.DEPTH.FX });
        let warn = null;
        if (!fx) {
          warn = this.add.image(wx, 575, 'warning');
          warn.setDepth(G.DEPTH.FX);
          warn.setScale(1.2);
          warn.setAlpha(0.7);
          this.tweens.add({ targets: warn, scale: 1.8, alpha: 0.25, duration: 720 });
        }
        this.time.delayedCall(760, () => {
          if (warn) warn.destroy();
          if (this.bossDead || this.finished) return;
          const root = fx ? null : this.add.image(wx, 640, 'rootspike');
          if (root) {
            root.setOrigin(0.5, 1);
            root.setDepth(G.DEPTH.FX);
            root.setAlpha(0);
            this.tweens.add({
              targets: root,
              y: 603,
              alpha: 1,
              duration: 180,
              ease: 'Quad.easeOut'
            });
            this.time.delayedCall(500, () => {
              this.tweens.add({
                targets: root,
                y: 650,
                alpha: 0,
                duration: 380,
                onComplete: () => root.destroy()
              });
            });
          }
          G.Audio.sfx('pound');
          this.cameras.main.shake(140, 0.005);
          if (this.player && !this.player.dead) {
            if (Math.abs(this.player.x - wx) < 48 && this.player.y > 500) {
              this.player.takeDamage(18, wx);
            }
          }
        });
      });
    }

    slamAttack() {
      if (!this.bossActive || this.bossDead || this.bossAnimating) return;
      const b = this.boss;
      this.bossAnimating = true;
      b.sprite.setTint(0xffb066);
      this.cameras.main.shake(180, 0.003);
      G.Audio.sfx('roar');
      // PixelLab b1_slam: l'anello di carica ("rest", 9 fotogrammi) dura
      // quanto salto + caduta del boss (530 ms), poi slamImpact.
      if (!FX.play(this, 'b1_slam', 'rest', b.sprite.x, this.bossHomeY, { scale: 2, fps: 17, depth: G.DEPTH.ENEMY - 0.5 })) {
        this.ringFX(b.sprite.x, this.bossHomeY - 10, 160, 0xff8a3d, 450);
      }

      this.tweens.add({
        targets: b.sprite,
        y: this.bossHomeY - 62,
        angle: -1.5,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (this.bossDead) {
            this.bossAnimating = false;
            return;
          }
          this.tweens.add({
            targets: b.sprite,
            y: this.bossHomeY,
            angle: 0,
            duration: 150,
            ease: 'Quad.easeIn',
            onComplete: () => {
              this.bossAnimating = false;
              if (b.sprite.active) b.sprite.clearTint();
              this.slamImpact();
            }
          });
        }
      });
    }

    slamImpact() {
      if (this.bossDead || this.finished) return;
      const b = this.boss;
      const p = this.player;
      this.cameras.main.shake(420, 0.014);
      G.Audio.sfx('pound');
      if (FX.ok('b1_slam', 'shockwave_ring')) {
        // pezzi d'impatto di b1_slam, con i ritardi che hanno nell'effetto
        // (l'impatto dell'effetto è il fotogramma 8)
        const sx = b.sprite.x;
        const gy = this.bossHomeY;
        const st8 = G.VFX.startDelay('b1_slam', 'flash_burst');
        ['ground_cracks', 'shockwave_ring', 'landing_dust', 'debris_burst', 'flash_burst'].forEach((c, i) => {
          FX.play(this, 'b1_slam', c, sx, gy, {
            scale: 2,
            delay: Math.max(0, G.VFX.startDelay('b1_slam', c) - st8),
            depth: c === 'ground_cracks' ? G.DEPTH.ENEMY - 0.5 : G.DEPTH.FX + i * 0.01
          });
        });
      } else {
        this.ringFX(b.sprite.x, this.bossHomeY - 8, 520, 0xff8a3d, 620);
        for (let i = 0; i < 7; i++) this.dustPuff(260 + i * 120, this.bossHomeY - 4, 0x8a7a68, 2);
        this.spawnBurst(b.sprite.x, this.bossHomeY - 6, 'dust', 18, {
          speed: { min: 60, max: 260 },
          scale: { start: 1.3, end: 0 },
          tint: 0x8a7a68,
          lifespan: 600,
          blendMode: 'NORMAL',
          gravityY: -40
        });
      }
      if (p && !p.dead && p.onGround && p.y > 500 && Math.abs(p.x - b.sprite.x) < 620) {
        p.takeDamage(16, b.sprite.x);
      }
    }

    rockRain() {
      if (!this.bossActive || this.bossDead || this.bossAnimating) return;
      const b = this.boss;
      const p = this.player;
      this.bossAnimating = true;
      b.sprite.setTint(0xffb066);
      this.cameras.main.shake(160, 0.003);
      G.Audio.sfx('roar');
      this.time.delayedCall(350, () => {
        this.bossAnimating = false;
        if (b.sprite.active) b.sprite.clearTint();
      });

      const xs = [];
      const near = p ? G.U.clamp(p.x + (Math.random() * 120 - 60), 170, this.worldW - 170) : this.worldW / 2;
      xs.push(near);
      let guard = 0;
      while (xs.length < 3 && guard++ < 30) {
        const x = 180 + Math.random() * (this.worldW - 360);
        if (Math.abs(x - near) > 140) xs.push(x);
      }

      xs.forEach((x, idx) => {
        const warn = this.add.image(x, 566, 'warning');
        warn.setDepth(G.DEPTH.FX);
        warn.setScale(1.15);
        warn.setAlpha(0.8);
        this.tweens.add({ targets: warn, scale: 1.9, alpha: 0.2, duration: 850 });
        this.time.delayedCall(880, () => {
          warn.destroy();
          if (this.bossDead || this.finished) return;
          const rock = this.add.image(x, -50, 'rock');
          rock.setDepth(G.DEPTH.FX);
          rock.setScale(0.9 + Math.random() * 0.5);
          rock.setAngle(Math.random() * 60 - 30);
          G.Audio.sfx('gate');
          this.tweens.add({
            targets: rock,
            y: this.bossHomeY - 2,
            angle: 180,
            duration: 620,
            ease: 'Quad.easeIn',
            onComplete: () => {
              // PixelLab b1_rockrain: polvere e detriti dove cade il masso
              // (una delle tre varianti dell'effetto per ogni masso)
              const v = ['', '2', '3'][idx % 3];
              if (FX.ok('b1_rockrain', 'slam_dust' + v)) {
                FX.atGround(this, 'b1_rockrain', 'slam_dust' + v, x, this.bossHomeY + 6, { scale: 2 });
                FX.atGround(this, 'b1_rockrain', 'debris_burst' + v, x, this.bossHomeY + 10, { scale: 2 });
              } else {
                this.spawnBurst(x, this.bossHomeY - 4, 'rock', 7, {
                  speed: { min: 40, max: 180 },
                  scale: { start: 0.8, end: 0 },
                  lifespan: 500,
                  blendMode: 'NORMAL',
                  gravityY: 250
                });
              }
              this.cameras.main.shake(160, 0.007);
              G.Audio.sfx('pound');
              if (this.player && !this.player.dead && Math.abs(this.player.x - x) < 58 && this.player.y > 480) {
                this.player.takeDamage(15, x);
              }
              rock.destroy();
            }
          });
        });
      });
    }

    /* ---------------- ciclo boss ---------------- */
    updateWorld(time, dt) {
      if (!this.boss || this.bossDead) return;
      const b = this.boss;

      // Respiro e movimento: il boss non è più una statua.
      if (!this.bossAnimating) {
        const sway = this.phase === 2 ? 6 : this.phase === 3 ? 70 : 26;
        const targetX = this.bossHomeX + Math.sin(time * 0.00075) * sway;
        const targetY = this.bossHomeY + Math.sin(time * 0.0017) * 3;
        b.sprite.x = G.U.approach(b.sprite.x, targetX, 80 * dt);
        b.sprite.y = G.U.approach(b.sprite.y, targetY, 50 * dt);
        b.sprite.angle = Math.sin(time * 0.0011) * (this.phase === 3 ? 1.3 : 0.6);
      }

      // Occhi e alone seguono il corpo.
      b.eyeL.setPosition(b.sprite.x - 18, b.sprite.y - 194);
      b.eyeR.setPosition(b.sprite.x + 18, b.sprite.y - 194);
      b.aura.setPosition(b.sprite.x, b.sprite.y - 130);
      // Mantiene allineati i riferimenti usati da attacchi e particelle.
      b.x = b.sprite.x;
      b.y = b.sprite.y;

      // Polvere ai piedi quando si sposta davvero.
      this.bossStepTimer -= dt;
      if (!this.bossAnimating &&
          this.bossStepTimer <= 0 &&
          Math.abs(b.sprite.x - this.lastBossX) > 8) {
        this.bossStepTimer = 0.45;
        this.lastBossX = b.sprite.x;
        this.dustPuff(b.sprite.x - 42, this.bossHomeY - 2, 0x8a7a68, 2);
        this.dustPuff(b.sprite.x + 42, this.bossHomeY - 2, 0x8a7a68, 2);
      }

      // intro
      if (this.introTimer > 0) {
        this.introTimer -= dt;
        this.player.frozen = true;
        if (this.introTimer <= 0) {
          this.player.frozen = false;
          this.bossActive = true;
          b.sprite.clearTint();
          G.bus.emit('hint', G.keyLabel(
            'Phase 1: EJECT if transformed, inhale the seeds with ACTION, EJECT them back, and jump the ground slams',
            'Phase 1: EJECT your power, inhale seeds, spit them back, and jump the slams'
          ));
        }
      }

      // posizione scudi: seguono il corpo del boss
      for (const o of this.orbs) {
        if (!o.alive) continue;
        const bob = Math.sin(time * 0.003 + o.phase) * 8;
        o.sprite.x = b.sprite.x + o.offX;
        o.sprite.y = b.sprite.y + o.offY + bob;
        o.glow.x = o.sprite.x;
        o.glow.y = o.sprite.y;
        o.glow.alpha = 0.3 + Math.sin(time * 0.005 + o.phase) * 0.12;
      }

      if (!this.bossActive || this.finished) return;

      // timer attacchi
      if (this.phase !== 2) {
        // semi solo in fase 1 e 3: in fase 2 il focus è sugli orb
        this.seedTimer -= dt;
        if (this.seedTimer <= 0) {
          this.seedTimer = 2.6;
          this.spitSeeds();
        }

        this.slamTimer -= dt;
        if (this.slamTimer <= 0) {
          if (this.bossAnimating) {
            this.slamTimer = 0.8;
          } else {
            this.slamTimer = this.phase === 3 ? 7.0 : 6.0;
            this.slamAttack();
          }
        }
      }
      if (this.phase === 2) {
        this.minionTimer -= dt;
        if (this.minionTimer <= 0) {
          this.minionTimer = 3.1 + Math.random() * 1.2;
          this.spawnMinion();
        }
      }
      if (this.phase === 3) {
        this.rootTimer -= dt;
        if (this.rootTimer <= 0) {
          this.rootTimer = 5.0 + Math.random();
          this.rootAttack();
        }

        this.rockTimer -= dt;
        if (this.rockTimer <= 0) {
          if (this.bossAnimating) {
            this.rockTimer = 0.8;
          } else {
            this.rockTimer = 6.5 + Math.random() * 1.5;
            this.rockRain();
          }
        }
      }

      // HUD boss
      G.run.boss = {
        active: !this.bossDead,
        name: 'IRON BARK',
        hp: b.hp,
        max: b.maxHp,
        phase: this.phase,
        shield: this.orbs.filter((o) => o.alive).length
      };
    }

    defeatBoss() {
      if (this.bossDead) return;
      this.bossDead = true;
      this.bossActive = false;
      this.bossAnimating = true;
      this.finished = true;
      this.boss.hp = 0;
      G.markCodex('boss_iron');
      G.markLevelCleared('boss');
      G.run.boss = { active: false, name: 'IRON BARK', hp: 0, max: this.boss.maxHp, phase: this.phase, shield: 0 };
      this.player.freeze();
      this.player.abilities.clearPower();
      this.enemies.forEach((e) => {
        if (e && e.active && !e.dead) e.die(true);
      });
      this.tweens.killTweensOf([this.boss.eyeL, this.boss.eyeR, this.boss.aura]);
      this.tweens.add({
        targets: [this.boss.eyeL, this.boss.eyeR, this.boss.aura],
        alpha: 0,
        duration: 900
      });
      G.Audio.sfx('roar');
      this.cameras.main.shake(1600, 0.02);
      this.cameras.main.flash(500, 255, 240, 210);
      // PixelLab b1_defeat: il tronco si spacca tra foglie e schegge.
      const defeatFx = FX.ok('b1_defeat', 'front');
      if (defeatFx) {
        FX.around(this, 'b1_defeat', this.boss.sprite, {
          x: this.boss.sprite.x,
          y: this.bossHomeY - 178,
          scale: 2
        });
      }
      for (let i = 0; i < 8; i++) {
        this.time.delayedCall(i * 160, () => {
          if (!this.boss) return;
          this.cameras.main.shake(200, 0.008);
          if (defeatFx) return;
          const x = this.boss.x + (Math.random() * 240 - 120);
          const y = this.boss.y - (Math.random() * 200 + 30);
          this.spawnBurst(x, y, 'spark', 18, {
            speed: { min: 60, max: 260 },
            scale: { start: 1.4, end: 0 },
            tint: [0xffb347, 0xff6b2c, 0xffd27a][i % 3],
            lifespan: 800,
            gravityY: 200
          });
        });
      }
      this.tweens.add({
        targets: this.boss.sprite,
        alpha: 0,
        y: this.boss.y + 40,
        angle: 2,
        duration: 1800,
        ease: 'Quad.easeIn'
      });
      this.time.delayedCall(2600, () => {
        // Ferma fisica e collider PRIMA di cambiare scena: evita che lo
        // shutdown di Phaser processi collider/gruppi già distrutti.
        this.prepareSceneExit();
        this.scene.stop('UI');
        G.run.boss = null;
        // World 1 completato: sblocca Crystal Caverns e apri la mappa
        // galattica come hub invece di saltare direttamente al livello.
        G.markWorldCleared('w1', G.run.gems);
        G.unlockWorld('w2');
        G.run.levelId = '2-1';
        G.run.levelName = G.LEVEL_NAMES['2-1'];
        G.run.respawn = null;
        G.run.deathCause = '';
        G.saveRun();
        this.scene.start('Galaxy', { from: 'boss1', focus: 'w2', arrival: 'w2' });
      });
    }

    respawn() {
      this.prepareSceneExit();
      this.scene.restart({ levelId: 'boss' });
    }

    goNextLevel() {
      G.run.finishedAt = Date.now();
      this.scene.stop('UI');
      this.scene.start('Galaxy', { from: 'boss1', focus: 'w2' });
    }
  };
})();
