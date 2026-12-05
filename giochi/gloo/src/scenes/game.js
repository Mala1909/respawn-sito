/* ==========================================================
   GameScene — Mondi 1-1 e 1-2.
   Costruisce la tilemap, gli oggetti, i cancelli-abilità,
   i nemici, i cristalli, il checkpoint e il portale.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  G.GameScene = class GameScene extends G.WorldScene {
    constructor() {
      super('Game');
    }

    init(data) {
      super.init(data);
      this.levelId = (data && data.levelId) || this.levelId || '1-1';
      this.def = G.LEVELS[this.levelId] || G.LEVELS['1-1'];
      this.levelName = this.def.name;
      this.levelSubtitle = this.def.subtitle;
      this.theme = this.def.theme || 'woods';
      this.backdropMode =
        this.theme === 'crystal'
          ? 'crystal'
          : this.theme === 'void'
            ? 'void'
            : this.theme === 'forge'
              ? 'forge'
              : 'level';
      this.respawnRequested = !!(data && data.respawn);
      if (!this.respawnRequested) G.run.respawn = null;
      this.shownHints = new Set();
      this.fusionShrines = [];
      this.enemySpawns = (this.def.enemies || []).map((e) => Object.assign({}, e));
      this.ensureGateProviders(this.def);
      this.cameraZoom = 1.12;
      G.run.levelId = this.levelId;
      G.run.levelName = this.levelName;
    }

    /* ---------------- garanzia creature per le barriere ---------------- */
    ensureGateProviders(def) {
      const gateForm = {
        fragile: 'spiky',
        bramble: 'pyro',
        mag: 'spark',
        door: 'heavy',
        levergate: 'blade',
        blast: 'blast',
        timegate: 'time'
      };
      const formType = {
        spiky: 'spike',
        pyro: 'pyro',
        spark: 'spark',
        heavy: 'golem',
        blade: 'drone',
        blast: 'grub',
        time: 'chrono'
      };
      const spawns = this.enemySpawns || [];
      const grantOf = (type) => {
        const t = G.EnemyTypes[type];
        return t ? t.grant : null;
      };
      (def.walls || []).forEach((w) => {
        const form = gateForm[w.type];
        const type = formType[form];
        if (!form || !type) return;
        const before = spawns.filter((e) => grantOf(e.type) === form && e.x < w.x - 0.5);
        before.forEach((e) => {
          e.respawn = true;
        });
        if (before.length) return;
        // Nessuna creatura utile prima della barriera: ne aggiungo una
        // garantita, respawnante, su un tile di terreno libero.
        const sx = this.findSafeSpawnX(def, w.x);
        if (sx > 0) {
          const flyer = !!(G.EnemyTypes[type] && G.EnemyTypes[type].flyer);
          spawns.push({
            type: type,
            x: sx,
            y: flyer ? 11 : 17,
            respawn: true,
            fallback: true
          });
        }
      });
      this.enemySpawns = spawns;
    }

    findSafeSpawnX(def, gateX) {
      const inGround = (x) => (def.ground || []).some((s) => x >= s.x && x < s.x + s.w);
      const inWall = (x) =>
        (def.walls || []).some((w) => x >= w.x - 1 && x < w.x + (w.w || 2) + 1);
      for (let x = Math.floor(gateX) - 3; x >= 2; x--) {
        if (inGround(x) && !inWall(x)) return x;
      }
      return 2;
    }

    buildWorld() {
      const def = this.def;
      this.worldW = def.width * 32;
      this.worldH = 720;
      // Il Mondo 3 usa gravità ridotta: salti più lunghi e cadute morbide.
      this.gravityScale = def.gravityScale || 1;
      this.physics.world.gravity.y = G.GRAVITY * this.gravityScale;

      this.buildTilemap(def);
      this.hazards = this.physics.add.staticGroup();
      this.buildSpikes(def);
      this.buildLava(def);
      this.buildWalls(def);
      this.buildSwitches(def);
      this.buildLevers(def);
      this.buildCrystals(def);
      this.buildCheckpoint(def);
      this.buildGoal(def);
      this.buildFusionShrines(def);
      this.buildDecor(def);
      this.buildEnemies(def);

      let sx = 3 * 32 + 16;
      let sy = 18 * 32 - 40;
      if (this.respawnRequested && G.run.respawn && G.run.respawn.levelId === this.levelId) {
        sx = G.run.respawn.x;
        sy = G.run.respawn.y;
      }
      this.spawnPoint = { x: sx, y: sy };
    }

    /* ---------------- tilemap ---------------- */
    buildTilemap(def) {
      const rows = 23;
      const cols = def.width;
      const data = [];
      for (let y = 0; y < rows; y++) {
        data[y] = [];
        for (let x = 0; x < cols; x++) data[y][x] = -1;
      }
      const rnd = U.rng(this.levelId === '1-1' ? 117 : 227);

      def.ground.forEach((seg) => {
        for (let x = seg.x; x < seg.x + seg.w; x++) {
          for (let y = seg.y; y < rows; y++) {
            if (x < 0 || x >= cols) continue;
            if (y === seg.y) data[y][x] = rnd() > 0.5 ? 1 : 2;
            else data[y][x] = rnd() > 0.5 ? 3 : 4;
          }
        }
      });

      def.platforms.forEach((p) => {
        for (let x = p.x; x < p.x + p.w; x++) {
          if (x >= 0 && x < cols) data[p.y][x] = rnd() > 0.7 ? 6 : 5;
        }
      });

      const tilesetKey =
        this.theme === 'crystal'
          ? 'tiles_crystal'
          : this.theme === 'void'
            ? 'tiles_void'
            : this.theme === 'forge'
              ? 'tiles_forge'
              : 'tiles';
      const map = this.make.tilemap({ data: data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage(tilesetKey, tilesetKey, 32, 32, 0, 0);
      const layer = map.createLayer(0, tileset, 0, 0);
      layer.setDepth(G.DEPTH.TILE);
      layer.setCollision([1, 2, 3, 4, 5, 6]);

      this.tilemap = map;
      this.layer = layer;
    }

    isSolidAtWorld(x, y) {
      if (!this.layer) return false;
      const t = this.layer.getTileAtWorldXY(x, y);
      return !!(t && t.index >= 0 && t.collides);
    }

    /* ---------------- spine / pericoli ---------------- */
    buildSpikes(def) {
      const crystal = this.theme === 'crystal';
      const voidTheme = this.theme === 'void';
      const forgeTheme = this.theme === 'forge';
      def.spikes.forEach((s) => {
        for (let i = 0; i < s.w; i++) {
          const spr = this.hazards.create((s.x + i) * 32 + 16, s.y * 32 + 16, 'spikes_strip');
          spr.setDepth(G.DEPTH.PROP);
          spr.body.setSize(30, 16);
          spr.body.setOffset(1, 16);
          if (crystal) spr.setTint(0x8ffcff);
          if (voidTheme) spr.setTint(0x9fe8ff);
          if (forgeTheme) spr.setTint(0xffb066);
        }
      });
    }

    buildLava(def) {
      this.lava = this.physics.add.staticGroup();
      if (!def.lava) return;
      def.lava.forEach((l) => {
        const x = l.x * 32;
        const y = l.y * 32 - 4;
        const w = (l.w || 1) * 32;
        const spr = this.add.tileSprite(x, y, w, 32, 'lava');
        spr.setOrigin(0, 0);
        spr.setDepth(G.DEPTH.PROP - 1);
        this.physics.add.existing(spr, true);
        spr.body.setSize(w, 10);
        spr.body.setOffset(0, 0);
        spr.body.updateFromGameObject();
        this.lava.add(spr);
        const gl = this.add.image(x + w / 2, y + 8, 'glow');
        gl.setDepth(G.DEPTH.PROP - 3);
        gl.setBlendMode(Phaser.BlendModes.ADD);
        gl.setTint(0xff6a3d);
        gl.setAlpha(0.24);
        gl.setScale(1.1, 0.3);
      });
    }

    /* ---------------- muri e cancelli abilità ---------------- */
    buildWalls(def) {
      this.fragileGroup = this.physics.add.staticGroup();
      this.gateIcons = [];
      const crystal = this.theme === 'crystal';
      const voidTheme = this.theme === 'void';
      const forgeTheme = this.theme === 'forge';

      def.walls.forEach((w) => {
        const px = w.x * 32;
        const py = w.y * 32;
        const ww = (w.w || 2) * 32;
        const hh = w.h * 32;
        const cx = px + ww / 2;

        if (w.type === 'fragile') {
          for (let gx = w.x; gx < w.x + (w.w || 2); gx++) {
            for (let gy = w.y; gy < w.y + w.h; gy++) {
              const b = this.fragileGroup.create(
                gx * 32 + 16,
                gy * 32 + 16,
                crystal ? 'crystal_crate' : voidTheme ? 'void_crate' : 'crate'
              );
              b.setDepth(G.DEPTH.PROP);
              if (voidTheme) b.setTint(0xffffff);
              if (forgeTheme) b.setTint(0xffb066);
              b.body.setSize(30, 30);
              b.body.setOffset(1, 1);
              b.alive = true;
              b.tx = gx;
              b.ty = gy;
              this.fragileBlocks.push({ x: gx * 32 + 16, y: gy * 32 + 16, sprite: b, alive: true, body: b.body });
              b.fragileRef = this.fragileBlocks[this.fragileBlocks.length - 1];
            }
          }
          if (!this.fragileBadges) this.fragileBadges = [];
          this.fragileBadges.push(this.addGateBadge(cx, py - 16, 'spiky', 'DASH'));
          return;
        }

        const tex = crystal
          ? (w.type === 'bramble' ? 'crystal_bramble' :
             w.type === 'mag' ? 'crystal_magwall' :
             w.type === 'blast' ? 'blastwall' :
             w.type === 'timegate' ? 'timegate' :
             w.type === 'door' || w.type === 'levergate' ? 'crystal_door' : 'crystal_bramble')
          : (w.type === 'bramble' ? 'bramble' :
             w.type === 'mag' ? 'magwall' :
             w.type === 'blast' ? 'blastwall' :
             w.type === 'timegate' ? 'timegate' :
             w.type === 'door' ? 'stonewall' : 'bramble');

        const gate = this.add.tileSprite(px, py, ww, hh, tex);
        gate.setOrigin(0, 0);
        gate.setDepth(G.DEPTH.PROP);
        if (voidTheme && w.type !== 'blast' && w.type !== 'timegate') gate.setTint(0xa8c8ff);
        if (forgeTheme) gate.setTint(0xffb066);
        this.physics.add.existing(gate, true);
        gate.body.setSize(ww, hh);
        gate.body.updateFromGameObject();
        gate.type = w.type;
        gate.opened = false;
        gate.gateX = px;
        gate.gateY = py;
        gate.width = ww;
        gate.height = hh;
        this.gates.push(gate);

        if (w.type === 'bramble') gate.badge = this.addGateBadge(cx, py - 16, 'pyro', 'BURN');
        if (w.type === 'mag') gate.badge = this.addGateBadge(cx, py - 16, 'spark', 'SPARK');
        if (w.type === 'door') gate.badge = this.addGateBadge(cx, py - 16, 'heavy', 'POUND');
        if (w.type === 'blast') gate.badge = this.addGateBadge(cx, py - 16, 'blast', 'BLAST');
        if (w.type === 'timegate') gate.badge = this.addGateBadge(cx, py - 16, 'time', 'TIME');
        if (w.type === 'levergate') {
          gate.badge = this.addGateBadge(cx, py - 16, 'blade', 'LEVER');
        }
      });
    }

    addGateBadge(x, y, formKey, label) {
      const glow = this.add.image(x, y, 'glow');
      glow.setDepth(G.DEPTH.PROP + 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(G.FORMS[formKey].color);
      glow.setAlpha(0.35);
      glow.setScale(0.55);
      const icon = this.add.image(x, y, G.FORMS[formKey].icon);
      icon.setDepth(G.DEPTH.PROP + 2);
      icon.setScale(0.9);
      const txt = this.add.text(x, y + 30, label, G.textStyle(13, G.FORMS[formKey].css, {
        strokeThickness: 4
      }));
      txt.setOrigin(0.5);
      txt.setDepth(G.DEPTH.PROP + 2);
      this.tweens.add({
        targets: [icon, glow],
        y: y - 6,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.gateIcons.push(glow, icon, txt);
      return [glow, icon, txt];
    }

    clearBadge(badge) {
      if (!badge) return;
      badge.forEach((obj) => {
        if (obj && obj.active) {
          this.tweens.add({
            targets: obj,
            alpha: 0,
            scale: 0.3,
            duration: 260,
            onComplete: () => obj.destroy()
          });
        }
      });
    }

    /* ---------------- pulsanti e leve ---------------- */
    buildSwitches(def) {
      if (!def['switch']) return;
      const s = def['switch'];
      const x = s.x * 32 + 16;
      const y = (s.y + 1) * 32;
      const spr = this.add.image(x, y, 'switch');
      spr.setOrigin(0.5, 1);
      spr.setDepth(G.DEPTH.PROP);
      const glow = this.add.image(x, y - 14, 'glow');
      glow.setDepth(G.DEPTH.PROP - 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(this.theme === 'crystal' ? 0x8ffcff : this.theme === 'void' ? 0x6ff3ff : 0xffb066);
      glow.setAlpha(0.25);
      glow.setScale(0.45);
      if (this.theme === 'crystal') spr.setTint(0x9fe8ff);
      if (this.theme === 'void') spr.setTint(0xbfefff);
      const rec = { x: x, y: y - 14, sprite: spr, glow: glow, used: false, target: null };
      this.switches.push(rec);
      const door = this.gates.find((g) => g.type === 'door');
      if (door) rec.target = door;
    }

    buildLevers(def) {
      if (!def.lever) return;
      this.leverGroup = this.physics.add.staticGroup();
      const l = def.lever;
      const x = l.x * 32 + 16;
      const y = (l.y + 1) * 32;
      const spr = this.leverGroup.create(x, y - 28, 'lever');
      spr.setDepth(G.DEPTH.PROP);
      spr.body.setSize(36, 60);
      spr.body.setOffset(-2, -4);
      spr.refreshBody();
      const glow = this.add.image(x, y - 30, 'glow');
      glow.setDepth(G.DEPTH.PROP - 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(
        this.theme === 'crystal'
          ? 0xc08bff
          : this.theme === 'void'
            ? 0x6ff3ff
            : this.theme === 'forge'
              ? 0xff9a4d
              : 0x54e7c3
      );
      glow.setAlpha(0.28);
      glow.setScale(0.4);
      if (this.theme === 'crystal') spr.setTint(0xd8c4ff);
      if (this.theme === 'void') spr.setTint(0xbfefff);
      if (this.theme === 'forge') spr.setTint(0xffd0a0);
      const badge = this.addGateBadge(x, y - 92, 'blade', 'BLADE');
      this.levers.push({ x: x, y: y - 28, sprite: spr, glow: glow, used: false, badge: badge });
    }

    /* ---------------- cristalli ---------------- */
    buildCrystals(def) {
      const collected = G.run.collected[this.levelId] || [];
      def.crystals.small.forEach((c, i) => {
        const id = 's' + i;
        if (collected.indexOf(id) >= 0) return;
        this.spawnCrystal(c[0], c[1], 1, id, false);
      });
      def.crystals.big.forEach((c, i) => {
        const id = 'b' + i;
        if (collected.indexOf(id) >= 0) return;
        this.spawnCrystal(c[0], c[1], 5, id, true);
      });
    }

    /* ---------------- checkpoint e portale ---------------- */
    buildCheckpoint(def) {
      if (!def.checkpoint) return;
      const c = def.checkpoint;
      const x = c.x * 32 + 16;
      const y = (c.y + 1) * 32;
      const spr = this.add.image(x, y, 'checkpoint_off');
      spr.setOrigin(0.5, 1);
      spr.setDepth(G.DEPTH.PROP);
      const active =
        G.run.respawn &&
        G.run.respawn.levelId === this.levelId &&
        Math.abs(G.run.respawn.x - x) < 40;
      if (active) spr.setTexture('checkpoint_on');
      const glow = this.add.image(x, y - 34, 'glow');
      glow.setDepth(G.DEPTH.PROP - 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(0x7dffd8);
      glow.setAlpha(active ? 0.4 : 0);
      glow.setScale(0.6);
      this.checkpoint = { x: x, y: y, sprite: spr, glow: glow, active: !!active };
    }

    buildGoal(def) {
      if (!def.goal) return;
      const g = def.goal;
      const x = g.x * 32 + 16;
      const y = (g.y + 1) * 32;
      const portal = this.add.image(x, y, 'portal');
      portal.setOrigin(0.5, 1);
      portal.setDepth(G.DEPTH.PROP);
      const ring = this.add.image(x, y - 100, 'portal_ring');
      ring.setDepth(G.DEPTH.PROP + 1);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setAlpha(0.75);
      this.tweens.add({ targets: ring, angle: 360, duration: 12000, repeat: -1 });
      this.tweens.add({
        targets: portal,
        scaleX: 1.04,
        scaleY: 0.98,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      const glow = this.add.image(x, y - 100, 'glow');
      glow.setDepth(G.DEPTH.PROP - 1);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(0x9b8bff);
      glow.setAlpha(0.55);
      glow.setScale(1.4);
      this.tweens.add({ targets: glow, alpha: 0.25, duration: 1300, yoyo: true, repeat: -1 });
      this.portal = { x: x, y: y - 100, sprite: portal, ring: ring, glow: glow };
    }

    /* ---------------- altari di fusione ---------------- */
    buildFusionShrines(def) {
      if (!def.fusion || !G.FUSIONS) return;
      def.fusion.forEach((f) => {
        const recipe = G.fusionById(f.id);
        if (!recipe || !G.FORMS[recipe.id]) return;
        const x = f.x * 32 + 16;
        const y = (f.y + 1) * 32;
        this.add.image(x, y, 'fusion_shrine').setOrigin(0.5, 1).setDepth(G.DEPTH.PROP);

        const coreY = y - 62;
        const core = this.add.image(x, coreY, 'fusion_core').setDepth(G.DEPTH.FX);
        core.setTint(recipe.color);
        core.setBlendMode(Phaser.BlendModes.ADD);

        const glow = this.add.image(x, coreY, 'glow').setDepth(G.DEPTH.PROP - 1);
        glow.setTint(recipe.color);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setAlpha(0.32);
        glow.setScale(1.2);

        const icons = recipe.forms.map((k, i) => {
          const im = this.add.image(x + (i ? 24 : -24), y - 98, G.FORMS[k].icon);
          im.setScale(0.5).setDepth(G.DEPTH.FX + 1);
          return im;
        });

        const result = this.add.image(x, coreY, G.FORMS[recipe.id].icon);
        result.setScale(0.8).setDepth(G.DEPTH.FX + 1);

        const label = this.add
          .text(x, y - 126, G.FORMS[recipe.id].name.toUpperCase(), {
            fontFamily: G.font,
            fontSize: '11px',
            fontStyle: '800',
            color: recipe.css,
            stroke: '#050914',
            strokeThickness: 4
          })
          .setOrigin(0.5)
          .setDepth(G.DEPTH.FX + 2);

        this.fusionShrines.push({
          recipe: recipe,
          x: x,
          y: y,
          coreY: coreY,
          core: core,
          glow: glow,
          icons: icons,
          result: result,
          label: label,
          cooldown: 0,
          warnAt: 0,
          t: Math.random() * 10
        });
      });
    }

    updateFusionShrines(time, dt) {
      if (!this.fusionShrines || !this.fusionShrines.length) return;
      const p = this.player;
      for (const s of this.fusionShrines) {
        s.t += dt;
        s.core.y = s.coreY + Math.sin(s.t * 2.4) * 4;
        if (s.result) s.result.y = s.core.y;
        s.glow.setAlpha(0.28 + Math.sin(s.t * 2.8) * 0.08);
        s.icons.forEach((im, i) => {
          im.y = s.y - 98 + Math.sin(s.t * 2 + i * 2) * 3;
        });
        if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
        if (!p || p.dead || this.finished || s.cooldown > 0) continue;
        if (Math.hypot(p.x - s.x, p.y - (s.y - 40)) < 72) this.tryFusion(s, time);
      }
    }

    tryFusion(s, time) {
      const p = this.player;
      const current = p.abilities.formKey;
      if (current === s.recipe.id) return;
      if (s.recipe.forms.indexOf(current) === -1) {
        if (time > s.warnAt) {
          s.warnAt = time + 2400;
          G.bus.emit('toast', {
            title: 'FUSION ALTAR',
            sub: 'Needs ' + s.recipe.short.join(' + '),
            color: '#9fe8ff'
          });
        }
        return;
      }

      s.cooldown = 3;
      p.abilities.setForm(s.recipe.id);
      G.Audio.sfx('checkpoint');
      this.ringFX(s.x, s.y - 62, 110, s.recipe.color, 500);
      this.sparkleBurst(s.x, s.y - 62, s.recipe.color, 26);
      this.cameras.main.flash(160, 255, 220, 180, false);

      const fx = this.add
        .text(s.x, s.y - 150, 'FUSION!', {
          fontFamily: G.font,
          fontSize: '20px',
          fontStyle: '800',
          color: s.recipe.css,
          stroke: '#050914',
          strokeThickness: 5
        })
        .setOrigin(0.5)
        .setDepth(G.DEPTH.FX + 3);
      this.tweens.add({
        targets: fx,
        y: fx.y - 44,
        alpha: 0,
        duration: 1000,
        onComplete: () => fx.destroy()
      });
    }

    /* ---------------- decorazioni ---------------- */
    buildDecor(def) {
      if (this.theme === 'crystal') {
        this.buildCrystalDecor(def);
        return;
      }
      if (this.theme === 'void') {
        this.buildVoidDecor(def);
        return;
      }
      if (this.theme === 'forge') {
        this.buildForgeDecor(def);
        return;
      }
      const rnd = U.rng(this.levelId === '1-1' ? 909 : 707);
      def.ground.forEach((seg) => {
        for (let x = seg.x + 1; x < seg.x + seg.w - 1; x += 2 + Math.floor(rnd() * 4)) {
          const wx = x * 32 + 16;
          const wy = seg.y * 32 + 2;
          const roll = rnd();
          if (roll > 0.86) {
            const gear = this.add.image(wx, wy - 10, rnd() > 0.4 ? 'gear_wood' : 'gear_metal');
            gear.setDepth(G.DEPTH.DECOR_BACK);
            gear.setScale(0.35 + rnd() * 0.35);
            gear.setAlpha(0.75);
            this.tweens.add({
              targets: gear,
              angle: rnd() > 0.5 ? 360 : -360,
              duration: 16000 + rnd() * 12000,
              repeat: -1
            });
          } else if (roll > 0.66) {
            const f = this.add.image(wx, wy, 'fern');
            f.setOrigin(0.5, 1);
            f.setDepth(G.DEPTH.PROP - 1);
            f.setScale(0.8 + rnd() * 0.5);
            f.setTint(0x9fd6a0);
          } else if (roll > 0.52) {
            const m = this.add.image(wx, wy, 'mushroom');
            m.setOrigin(0.5, 1);
            m.setDepth(G.DEPTH.PROP - 1);
            m.setScale(0.9 + rnd() * 0.5);
            const gl = this.add.image(wx, wy - 14, 'glow');
            gl.setDepth(G.DEPTH.PROP - 2);
            gl.setBlendMode(Phaser.BlendModes.ADD);
            gl.setTint(0x6ff3d4);
            gl.setAlpha(0.28);
            gl.setScale(0.3);
          } else if (roll > 0.4) {
            const g = this.add.image(wx, wy, 'grass');
            g.setOrigin(0.5, 1);
            g.setDepth(G.DEPTH.PROP - 1);
          } else if (roll > 0.34) {
            const rock = this.add.image(wx, wy, 'rock');
            rock.setOrigin(0.5, 1);
            rock.setDepth(G.DEPTH.PROP - 1);
            rock.setScale(0.8 + rnd() * 0.4);
          }
          if (rnd() > 0.945) {
            const lan = this.add.image(wx + 20, wy, 'lantern');
            lan.setOrigin(0.5, 1);
            lan.setDepth(G.DEPTH.PROP - 1);
          }
        }
      });

      def.platforms.forEach((p) => {
        for (let x = p.x + 1; x < p.x + p.w - 1; x += 2 + Math.floor(rnd() * 3)) {
          const g = this.add.image(x * 32 + 16, p.y * 32 + 2, 'grass');
          g.setOrigin(0.5, 1);
          g.setDepth(G.DEPTH.PROP - 1);
          g.setScale(0.7 + rnd() * 0.3);
        }
        if (rnd() > 0.5) {
          const vineLen = 32 + Math.floor(rnd() * 3) * 32;
          const v = this.add.tileSprite(
            (p.x + (rnd() > 0.5 ? 1 : p.w - 1)) * 32,
            p.y * 32 + 32,
            18,
            vineLen,
            'vine'
          );
          v.setOrigin(0.5, 0);
          v.setDepth(G.DEPTH.PROP - 2);
          v.setAlpha(0.9);
        }
      });

      // due alberi giocabili vicino al bordo della strada
      [14, 58, 121].forEach((x, i) => {
        if (x > def.width - 8) return;
        const lan = this.add.image(x * 32, 18 * 32, 'lantern');
        lan.setOrigin(0.5, 1);
        lan.setDepth(G.DEPTH.PROP - 1);
      });
    }

    buildCrystalDecor(def) {
      const rnd = U.rng(this.levelId === '2-1' ? 211 : this.levelId === '2-2' ? 233 : 255);
      def.ground.forEach((seg) => {
        for (let x = seg.x + 2; x < seg.x + seg.w - 2; x += 3 + Math.floor(rnd() * 5)) {
          const wx = x * 32 + 16;
          const wy = seg.y * 32 + 2;
          const roll = rnd();
          if (roll > 0.74) {
            const spire = this.add.image(wx, wy, 'crystal_spire');
            spire.setOrigin(0.5, 1);
            spire.setDepth(G.DEPTH.PROP - 2);
            spire.setScale(0.55 + rnd() * 0.55);
            spire.setTint(rnd() > 0.5 ? 0x9ffcff : 0xd7b6ff);
            const gl = this.add.image(wx, wy - 32, 'glow');
            gl.setDepth(G.DEPTH.PROP - 3);
            gl.setBlendMode(Phaser.BlendModes.ADD);
            gl.setTint(0x7dffd8);
            gl.setAlpha(0.22);
            gl.setScale(0.5);
          } else if (roll > 0.48) {
            const cluster = this.add.image(wx, wy, 'crystal_cluster');
            cluster.setOrigin(0.5, 1);
            cluster.setDepth(G.DEPTH.PROP - 2);
            cluster.setScale(0.7 + rnd() * 0.6);
            cluster.setTint(rnd() > 0.5 ? 0x8ffcff : 0xd7b6ff);
            const cg = this.add.image(wx, wy - 22, 'glow');
            cg.setDepth(G.DEPTH.PROP - 3);
            cg.setBlendMode(Phaser.BlendModes.ADD);
            cg.setTint(0x6ff3ff);
            cg.setAlpha(0.25);
            cg.setScale(0.45);
          } else if (roll > 0.34) {
            const m = this.add.image(wx, wy, 'mushroom');
            m.setOrigin(0.5, 1);
            m.setDepth(G.DEPTH.PROP - 1);
            m.setScale(0.8 + rnd() * 0.4);
            m.setTint(0x9ffcff);
          } else if (roll > 0.3) {
            const rock = this.add.image(wx, wy, 'rock');
            rock.setOrigin(0.5, 1);
            rock.setDepth(G.DEPTH.PROP - 1);
            rock.setScale(0.7 + rnd() * 0.5);
            rock.setTint(0x5f7890);
          } else {
            const grass = this.add.image(wx, wy, 'grass');
            grass.setOrigin(0.5, 1);
            grass.setDepth(G.DEPTH.PROP - 1);
            grass.setTint(0x7dd8c8);
          }
        }
        // pozza luminosa
        const px = (seg.x + Math.floor(seg.w * 0.6)) * 32;
        const pool = this.add.image(px, seg.y * 32 + 14, 'glow');
        pool.setDepth(G.DEPTH.PROP - 3);
        pool.setBlendMode(Phaser.BlendModes.ADD);
        pool.setTint(rnd() > 0.5 ? 0x6ff3ff : 0xc08bff);
        pool.setAlpha(0.24);
        pool.setScale(1.1, 0.3);
      });

      // grandi formazioni luminose ai bordi delle sezioni
      def.ground.forEach((seg, i) => {
        const bx = (seg.x + (i % 2 === 0 ? 3 : seg.w - 3)) * 32;
        const by = seg.y * 32 + 2;
        const s = this.add.image(bx, by, 'crystal_spire');
        s.setOrigin(0.5, 1);
        s.setDepth(G.DEPTH.PROP - 3);
        s.setScale(0.95 + (i % 2) * 0.35);
        s.setTint(i % 2 ? 0xa8e8ff : 0xd0b6ff);
        const g = this.add.image(bx, by - 40, 'glow');
        g.setDepth(G.DEPTH.PROP - 4);
        g.setBlendMode(Phaser.BlendModes.ADD);
        g.setTint(i % 2 ? 0x6ff3ff : 0xc08bff);
        g.setAlpha(0.28);
        g.setScale(0.7);

        const cx = (seg.x + Math.floor(seg.w * 0.55)) * 32;
        const center = this.add.image(cx, by, 'crystal_cluster');
        center.setOrigin(0.5, 1);
        center.setDepth(G.DEPTH.PROP - 3);
        center.setScale(0.8 + (i % 2) * 0.3);
        center.setTint(i % 2 ? 0x9fe8ff : 0xc8b0ff);
      });

      def.platforms.forEach((p) => {
        if (rnd() > 0.55) {
          const c = this.add.image(p.x * 32 + 16, p.y * 32 + 2, 'crystal_spire');
          c.setOrigin(0.5, 1);
          c.setDepth(G.DEPTH.PROP - 2);
          c.setScale(0.32 + rnd() * 0.25);
          c.setTint(0xbffcff);
        }
        if (rnd() > 0.55) {
          const x = (p.x + p.w - 1) * 32;
          const y = p.y * 32 + 34;
          const c = this.add.image(x, y, 'crystal');
          c.setDepth(G.DEPTH.PROP - 2);
          c.setScale(0.7);
          c.setTint(0xd7b6ff);
          const gl = this.add.image(x, y, 'glow');
          gl.setDepth(G.DEPTH.PROP - 3);
          gl.setBlendMode(Phaser.BlendModes.ADD);
          gl.setTint(0xc08bff);
          gl.setAlpha(0.22);
          gl.setScale(0.35);
          this.tweens.add({ targets: [c, gl], y: y - 6, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      });

      // grandi formazioni sullo sfondo, vicine al terreno
      [18, 52, 96, 134].forEach((x, i) => {
        if (x > def.width - 6) return;
        const spire = this.add.image(x * 32, 18 * 32, 'crystal_spire');
        spire.setOrigin(0.5, 1);
        spire.setDepth(G.DEPTH.DECOR_BACK);
        spire.setScale(1.3 + (i % 2) * 0.5);
        spire.setAlpha(0.55);
        spire.setTint(i % 2 ? 0x7a5fb0 : 0x4f8fa8);
      });
    }

    /* ---------------- decorazioni Mondo 3 ---------------- */
    buildVoidDecor(def) {
      const rnd = U.rng(this.levelId === '3-1' ? 311 : this.levelId === '3-2' ? 337 : 359);
      def.ground.forEach((seg) => {
        for (let x = seg.x + 2; x < seg.x + seg.w - 2; x += 3 + Math.floor(rnd() * 5)) {
          const wx = x * 32 + 16;
          const wy = seg.y * 32 + 2;
          const roll = rnd();
          if (roll > 0.78) {
            const spire = this.add.image(wx, wy, 'void_spire');
            spire.setOrigin(0.5, 1);
            spire.setDepth(G.DEPTH.PROP - 2);
            spire.setScale(0.35 + rnd() * 0.45);
            spire.setAlpha(0.9);
            const gl = this.add.image(wx, wy - 38, 'glow');
            gl.setDepth(G.DEPTH.PROP - 3);
            gl.setBlendMode(Phaser.BlendModes.ADD);
            gl.setTint(rnd() > 0.5 ? 0x6ff3ff : 0xff9ae6);
            gl.setAlpha(0.18);
            gl.setScale(0.45);
          } else if (roll > 0.54) {
            const cluster = this.add.image(wx, wy, 'void_cluster');
            cluster.setOrigin(0.5, 1);
            cluster.setDepth(G.DEPTH.PROP - 2);
            cluster.setScale(0.45 + rnd() * 0.4);
            cluster.setAlpha(0.92);
            const cg = this.add.image(wx, wy - 26, 'glow');
            cg.setDepth(G.DEPTH.PROP - 3);
            cg.setBlendMode(Phaser.BlendModes.ADD);
            cg.setTint(0x8d7bff);
            cg.setAlpha(0.16);
            cg.setScale(0.4);
          } else if (roll > 0.38) {
            const rock = this.add.image(wx, wy, 'rock');
            rock.setOrigin(0.5, 1);
            rock.setDepth(G.DEPTH.PROP - 1);
            rock.setScale(0.6 + rnd() * 0.4);
            rock.setTint(0x4c5480);
          } else if (roll > 0.3) {
            const m = this.add.image(wx, wy, 'mushroom');
            m.setOrigin(0.5, 1);
            m.setDepth(G.DEPTH.PROP - 1);
            m.setScale(0.7 + rnd() * 0.4);
            m.setTint(0x8fd8ff);
          }
        }
        const px = (seg.x + Math.floor(seg.w * 0.55)) * 32;
        const pool = this.add.image(px, seg.y * 32 + 14, 'glow');
        pool.setDepth(G.DEPTH.PROP - 4);
        pool.setBlendMode(Phaser.BlendModes.ADD);
        pool.setTint(rnd() > 0.5 ? 0x6ff3ff : 0xff9ae6);
        pool.setAlpha(0.2);
        pool.setScale(1.2, 0.28);
      });

      def.platforms.forEach((p) => {
        if (rnd() > 0.55) {
          const c = this.add.image(p.x * 32 + 16, p.y * 32 + 2, 'void_cluster');
          c.setOrigin(0.5, 1);
          c.setDepth(G.DEPTH.PROP - 2);
          c.setScale(0.24 + rnd() * 0.2);
          c.setAlpha(0.9);
        }
        if (rnd() > 0.6) {
          const y = p.y * 32 + 6;
          const x = (p.x + p.w - 1) * 32;
          const gl = this.add.image(x, y, 'glow');
          gl.setDepth(G.DEPTH.PROP - 3);
          gl.setBlendMode(Phaser.BlendModes.ADD);
          gl.setTint(0x6ff3ff);
          gl.setAlpha(0.14);
          gl.setScale(0.3);
        }
      });

      // monoliti lontani
      [22, 58, 101, 137].forEach((x, i) => {
        if (x > def.width - 6) return;
        const spire = this.add.image(x * 32, 18 * 32, 'void_spire');
        spire.setOrigin(0.5, 1);
        spire.setDepth(G.DEPTH.DECOR_BACK);
        spire.setScale(1.4 + (i % 2) * 0.6);
        spire.setAlpha(0.45);
      });
    }

    /* ---------------- decorazioni Mondo 4 ---------------- */
    buildForgeDecor(def) {
      const rnd = U.rng(this.levelId === '4-1' ? 401 : this.levelId === '4-2' ? 419 : 431);
      def.ground.forEach((seg) => {
        for (let x = seg.x + 2; x < seg.x + seg.w - 2; x += 3 + Math.floor(rnd() * 5)) {
          const wx = x * 32 + 16;
          const wy = seg.y * 32 + 2;
          const roll = rnd();
          if (roll > 0.76) {
            const spire = this.add.image(wx, wy, 'forge_spire');
            spire.setOrigin(0.5, 1);
            spire.setDepth(G.DEPTH.PROP - 2);
            spire.setScale(0.4 + rnd() * 0.45);
            const gl = this.add.image(wx, wy - 34, 'glow');
            gl.setDepth(G.DEPTH.PROP - 3);
            gl.setBlendMode(Phaser.BlendModes.ADD);
            gl.setTint(rnd() > 0.5 ? 0xff9a4d : 0xffd166);
            gl.setAlpha(0.2);
            gl.setScale(0.45);
          } else if (roll > 0.52) {
            const gear = this.add.image(wx, wy - 8, rnd() > 0.5 ? 'gear_metal' : 'gear_wood');
            gear.setOrigin(0.5, 1);
            gear.setDepth(G.DEPTH.DECOR_BACK);
            gear.setScale(0.35 + rnd() * 0.4);
            gear.setTint(0x8a5a3a);
            this.tweens.add({
              targets: gear,
              angle: rnd() > 0.5 ? 360 : -360,
              duration: 18000 + rnd() * 12000,
              repeat: -1
            });
          } else if (roll > 0.34) {
            const rock = this.add.image(wx, wy, 'rock');
            rock.setOrigin(0.5, 1);
            rock.setDepth(G.DEPTH.PROP - 1);
            rock.setScale(0.6 + rnd() * 0.5);
            rock.setTint(0x5a3a2a);
          } else if (roll > 0.26) {
            const m = this.add.image(wx, wy, 'mushroom');
            m.setOrigin(0.5, 1);
            m.setDepth(G.DEPTH.PROP - 1);
            m.setScale(0.7 + rnd() * 0.4);
            m.setTint(0xffb066);
          }
        }
        const px = (seg.x + Math.floor(seg.w * 0.45)) * 32;
        const pool = this.add.image(px, seg.y * 32 + 14, 'glow');
        pool.setDepth(G.DEPTH.PROP - 4);
        pool.setBlendMode(Phaser.BlendModes.ADD);
        pool.setTint(0xff6a3d);
        pool.setAlpha(0.22);
        pool.setScale(1.4, 0.3);
      });

      def.platforms.forEach((p) => {
        if (rnd() > 0.55) {
          const c = this.add.image(p.x * 32 + 16, p.y * 32 + 2, 'forge_spire');
          c.setOrigin(0.5, 1);
          c.setDepth(G.DEPTH.PROP - 2);
          c.setScale(0.22 + rnd() * 0.18);
        }
      });

      [22, 58, 101, 137].forEach((x, i) => {
        if (x > def.width - 6) return;
        const spire = this.add.image(x * 32, 18 * 32, 'forge_spire');
        spire.setOrigin(0.5, 1);
        spire.setDepth(G.DEPTH.DECOR_BACK);
        spire.setScale(1.6 + (i % 2) * 0.6);
        spire.setAlpha(0.45);
      });
    }

    /* ---------------- nemici ---------------- */
    buildEnemies(def) {
      (this.enemySpawns || def.enemies || []).forEach((e) => {
        G.spawnEnemy(this, e.type, e.x, e.y, { respawn: !!e.respawn });
      });
    }

    onEnemyDead(enemy) {
      const sd = enemy && enemy.spawnDef;
      if (!sd || !sd.opts || !sd.opts.respawn || this.finished) return;
      const self = this;
      let attempts = 0;
      const attempt = () => {
        if (self.finished || !self.scene.isActive()) return;
        if (
          self.player &&
          Math.hypot(self.player.x - (sd.tx * 32 + 16), self.player.y - sd.ty * 32) < 190 &&
          attempts < 3
        ) {
          attempts += 1;
          self.time.delayedCall(1400, attempt);
          return;
        }
        G.spawnEnemy(self, sd.type, sd.tx, sd.ty, sd.opts);
      };
      this.time.delayedCall(4200, attempt);
    }

    /* ---------------- collisioni ---------------- */
    setupCollisions() {
      // spine
      this.physics.add.overlap(this.player, this.hazards, (a, b) => {
        const player = a === this.player ? a : b;
        const spike = player === a ? b : a;
        if (!player || player.invuln > 0 || player.dead || this.finished) return;
        player.takeDamage(20, spike.x);
        player.setVelocityY(-420);
      });

      // lava della fonderia
      if (this.lava) {
        this.physics.add.overlap(this.player, this.lava, (a, b) => {
          const player = a === this.player ? a : b;
          const pool = player === a ? b : a;
          if (!player || player.invuln > 0 || player.dead || this.finished) return;
          player.takeDamage(14, pool.x + pool.width / 2, { noKnockback: true });
        });
      }

      // blocchi fragili
      if (this.fragileGroup) {
        this.physics.add.collider(this.player, this.fragileGroup);
        this.physics.add.overlap(this.playerShots, this.fragileGroup, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          if (proj && proj.getData('kind') === 'fire') {
            this.sparkleBurst(proj.x, proj.y, 0xffb347, 5);
            proj.destroy();
          }
        });
      }

      // cancelli
      this.gates.forEach((gate) => {
        this.physics.add.collider(this.player, gate);
        this.physics.add.overlap(this.playerShots, gate, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          const g = proj === a ? b : a;
          this.projectileHitGate(proj, g);
        });
      });

      // leve colpite dal boomerang
      if (this.leverGroup) {
        this.physics.add.overlap(this.playerShots, this.leverGroup, (a, b) => {
          const proj = a && a.getData && a.getData('kind') ? a : b;
          const leverSpr = proj === a ? b : a;
          if (!proj || !proj.active) return;
          const kind = proj.getData('kind');
          if (kind !== 'blade' && kind !== 'eject') return;
          const rec = this.levers.find((l) => l.sprite === leverSpr);
          if (rec) this.activateLever(rec);
          if (kind === 'eject') proj.destroy();
        });
      }
    }

    projectileHitGate(proj, gate) {
      if (!proj.active || !gate || gate.opened) return;
      const kind = proj.getData('kind');
      if (kind === 'bomb') {
        this.explodeBomb(proj.x, proj.y);
        proj.destroy();
        return;
      }
      if (gate.type === 'bramble' && kind === 'fire') {
        this.burnGate(gate);
        proj.destroy();
        return;
      }
      if (kind === 'blade') return;
      if (kind === 'fire') {
        this.sparkleBurst(proj.x, proj.y, 0xffb347, 5);
        proj.destroy();
      }
    }

    burnGate(gate) {
      if (gate.opened) return;
      gate.opened = true;
      if (gate.body) gate.body.enable = false;
      G.Audio.sfx('fire');
      this.spawnBurst(gate.x + gate.width / 2, gate.y + gate.height / 2, 'spark', 26, {
        speed: { min: 50, max: 220 },
        scale: { start: 1.2, end: 0 },
        tint: 0xff8a3d,
        lifespan: 700
      });
      this.ringFX(gate.x + gate.width / 2, gate.y + gate.height / 2, 110, 0xff8a3d, 500);
      this.tweens.add({
        targets: gate,
        alpha: 0,
        duration: 420,
        onComplete: () => gate.destroy()
      });
      this.clearBadge(gate.badge);
      G.bus.emit('toast', { title: 'BRAMBLES BURNED', sub: 'The path is open', color: '#ff8a4d' });
    }

    burnBramblesNear(x, y, radius) {
      if (!this.gates) return;
      for (const gate of this.gates) {
        if (!gate || gate.type !== 'bramble' || gate.opened) continue;
        const dx = gate.x + gate.width / 2 - x;
        const dy = gate.y + gate.height / 2 - y;
        if (Math.hypot(dx, dy) <= radius) this.burnGate(gate);
      }
    }

    breakBlastGates(x, y, radius) {
      if (!this.gates) return;
      for (const gate of this.gates) {
        if (!gate || gate.type !== 'blast' || gate.opened) continue;
        const gx = gate.x + gate.width / 2;
        const gy = gate.y + gate.height / 2;
        if (Math.hypot(gx - x, gy - y) > radius) continue;
        gate.opened = true;
        if (gate.body) gate.body.enable = false;
        G.Audio.sfx('gate');
        this.spawnBurst(gx, gy, 'spark', 24, {
          speed: { min: 60, max: 240 },
          scale: { start: 1.3, end: 0 },
          tint: [0xffc45e, 0xff8a3d, 0xfff0b8],
          lifespan: 720
        });
        this.ringFX(gx, gy, 120, 0xffc45e, 500);
        this.clearBadge(gate.badge);
        this.tweens.add({
          targets: gate,
          alpha: 0,
          duration: 380,
          onComplete: () => gate.destroy()
        });
        G.bus.emit('toast', {
          title: 'BLAST WALL BROKEN',
          sub: 'The charge opens the way',
          color: '#ffc45e'
        });
      }
    }

    activateLever(rec) {
      if (rec.used) return;
      rec.used = true;
      G.Audio.sfx('gate');
      G.Audio.sfx('form');
      this.sparkleBurst(rec.x, rec.y, 0x54e7c3, 16);
      rec.sprite.setTint(0x7dffd8);
      this.tweens.add({ targets: rec.sprite, angle: 18, duration: 260, yoyo: true });
      this.clearBadge(rec.badge);
      const gate = this.gates.find((g) => g.type === 'levergate');
      if (gate) this.openGate(gate);
      G.bus.emit('toast', { title: 'LEVER PULLED', sub: 'The last gate opens', color: '#54e7c3' });
    }

    /* ---------------- loop livello ---------------- */
    updateWorld(time, dt) {
      const p = this.player;
      if (!p) return;

      this.updateFusionShrines(time, dt);

      if (!this.finished) {
        // La caduta nel vuoto è gestita da WorldScene.fallIntoVoid():
        // è Game Over immediato, non una morte con respawn.

        // checkpoint
        if (this.checkpoint && !this.checkpoint.active) {
          if (Math.hypot(p.x - this.checkpoint.x, p.y - (this.checkpoint.y - 30)) < 70) {
            this.activateCheckpoint();
          }
        }

        // portale
        if (this.portal) {
          if (Math.hypot(p.x - this.portal.x, p.y - this.portal.y) < 66) {
            this.finishLevel();
          }
        }

        // cancelli temporali: si aprono mentre Chrono rallenta il tempo
        if (this.timeSlow > 0) {
          for (const gate of this.gates) {
            if (!gate || gate.type !== 'timegate' || gate.opened) continue;
            const gx = gate.x + gate.width / 2;
            const gy = gate.y + gate.height / 2;
            if (Math.hypot(gx - p.x, gy - p.y) < 180) {
              this.openGate(gate);
              G.bus.emit('toast', {
                title: 'CHRONO GATE OPEN',
                sub: 'Time bends around Gloo',
                color: '#9fe8ff'
              });
            }
          }
        }

        // suggerimenti
        if (time > (this.nextHintCheck || 0)) {
          this.nextHintCheck = time + 180;
          for (const h of this.def.hints) {
            if (this.shownHints.has(h)) continue;
            if (p.x >= h.x * 32 - 20) {
              this.shownHints.add(h);
              G.bus.emit('hint', G.keyLabel(h.k.k, h.k.t));
              break;
            }
          }
        }

        // pulsante pesante: feedback di prossimità
        if (this.switches) {
          for (const s of this.switches) {
            if (s.used) continue;
            s.glow.alpha = 0.2 + Math.sin(time * 0.005) * 0.12;
          }
        }
        if (this.levers) {
          for (const l of this.levers) {
            if (!l.used) l.glow.alpha = 0.2 + Math.sin(time * 0.004 + 1) * 0.12;
          }
        }
        if (this.portal) {
          this.portal.ring.alpha = 0.6 + Math.sin(time * 0.003) * 0.2;
        }
        if (this.lava) {
          this.lava.getChildren().forEach((l) => {
            if (l && l.tilePositionX !== undefined) l.tilePositionX = time * 0.015;
          });
        }
        if (this.fragileBadges && this.fragileBadges.length && this.fragileBlocks.every((b) => !b.alive)) {
          this.fragileBadges.forEach((b) => this.clearBadge(b));
          this.fragileBadges = [];
        }
      }
    }

    activateCheckpoint() {
      const cp = this.checkpoint;
      cp.active = true;
      cp.sprite.setTexture('checkpoint_on');
      cp.glow.setAlpha(0.45);
      G.run.respawn = {
        levelId: this.levelId,
        x: cp.x,
        y: cp.y - 40
      };
      G.saveRun();
      this.player.heal(30);
      G.Audio.sfx('checkpoint');
      G.bus.emit('toast', { title: 'CHECKPOINT', sub: 'The forest remembers you', color: '#7dffd8' });
      this.sparkleBurst(cp.x, cp.y - 40, 0x7dffd8, 20);
      this.ringFX(cp.x, cp.y - 30, 70, 0x7dffd8, 500);
    }

    goNextLevel() {
      this.prepareSceneExit();
      G.run.respawn = null;
      G.bus.emit('level:clear', this.levelName);
      // Data-driven: ogni mondo elenca i suoi livelli e il proprio boss.
      const world = G.worldForLevel(this.levelId);
      if (world && world.levels) {
        const idx = world.levels.indexOf(this.levelId);
        const next = idx >= 0 ? world.levels[idx + 1] : null;
        if (next) {
          if (next === world.bossId && world.bossScene) {
            G.run.boss = null;
            this.scene.start(world.bossScene);
          } else {
            this.scene.restart({ levelId: next });
          }
        }
      }
    }
  };

  // rievocato da WorldScene per il pulsante heavy
  G.GameScene.prototype.activateSwitch = function (s, isSpark) {
    if (s.used) return;
    s.used = true;
    G.Audio.sfx('gate');
    this.sparkleBurst(s.x, s.y, 0xffb066, 16);
    this.ringFX(s.x, s.y, 100, 0xffb066, 450);
    s.sprite.setTint(0x8a7a68);
    if (s.glow) s.glow.setAlpha(0);
    if (s.target) this.openGate(s.target);
    G.bus.emit('toast', { title: 'PLATE CRUSHED', sub: 'The stone door opens', color: '#ffb066' });
  };
})();
