/* ==========================================================
   Sfondi parallax condivisi da titolo, livelli e boss.
   ========================================================== */
(function () {
  const G = window.GLOO;

  G.buildBackdrop = function (scene, opts) {
    opts = opts || {};
    const mode = opts.mode || 'level';
    const bg = (scene.bg = {});

    if (mode === 'forge') {
      bg.sky = scene.add.image(0, 0, 'forge_sky');
      bg.sky.setOrigin(0, 0);
      bg.sky.setScrollFactor(0);
      bg.sky.setDepth(G.DEPTH.SKY);
      bg.sky.setDisplaySize(G.WIDTH, 720);

      bg.forgeFar = scene.add.tileSprite(0, 240, G.WIDTH, 480, 'forge_far');
      bg.forgeFar.setOrigin(0, 0);
      bg.forgeFar.setScrollFactor(0);
      bg.forgeFar.setDepth(G.DEPTH.CITY);
      bg.forgeFar.setAlpha(0.94);

      bg.forgeMid = scene.add.tileSprite(0, 150, G.WIDTH, 540, 'forge_mid');
      bg.forgeMid.setOrigin(0, 0);
      bg.forgeMid.setScrollFactor(0);
      bg.forgeMid.setDepth(G.DEPTH.TOWERS);
      bg.forgeMid.setAlpha(0.9);

      bg.mist = scene.add.tileSprite(0, 340, G.WIDTH, 180, 'mist');
      bg.mist.setOrigin(0, 0);
      bg.mist.setScrollFactor(0);
      bg.mist.setDepth(G.DEPTH.MIST);
      bg.mist.setAlpha(0.3);
      bg.mist.setTint(0xff8a3d);

      bg.forgeCanopy = scene.add.tileSprite(0, -20, G.WIDTH, 220, 'forge_canopy');
      bg.forgeCanopy.setOrigin(0, 0);
      bg.forgeCanopy.setScrollFactor(0);
      bg.forgeCanopy.setDepth(G.DEPTH.CANOPY);
      bg.forgeCanopy.setAlpha(0.94);

      bg.forgeSpires = [];
      [[140, 0.28, 1.3], [960, 0.34, 1.0], [1720, 0.28, 1.6], [2480, 0.34, 1.2]].forEach((p, i) => {
        const spire = scene.add.image(p[0], 620, 'forge_spire');
        spire.setOrigin(0.5, 1);
        spire.setScrollFactor(p[2]);
        spire.setDepth(G.DEPTH.ISLAND);
        spire.setScale(p[1]);
        spire.setAlpha(0.82);
        const glow = scene.add.image(p[0], 560, 'glow');
        glow.setScrollFactor(p[2]);
        glow.setDepth(G.DEPTH.ISLAND - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(i % 2 ? 0xffd166 : 0xff6a3d);
        glow.setAlpha(0.16);
        glow.setScale(1.3);
        bg.forgeSpires.push({ spire, glow, baseY: 620, phase: i * 1.8 });
      });

      bg.embers = scene.add.particles(0, 0, 'spark', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 280, max: 680 },
        lifespan: { min: 1800, max: 4200 },
        speedX: { min: -16, max: 16 },
        speedY: { min: -50, max: -10 },
        scale: { start: 0.32, end: 0 },
        alpha: { start: 0.9, end: 0 },
        frequency: 140,
        quantity: 1,
        blendMode: 'ADD',
        tint: [0xff6a3d, 0xffd166, 0xffb347, 0xff8a3d]
      });
      bg.embers.setScrollFactor(0);
      bg.embers.setDepth(G.DEPTH.FRONT);

      bg.dust = scene.add.particles(0, 0, 'dust', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 200, max: 660 },
        lifespan: { min: 5000, max: 9000 },
        speedX: { min: -8, max: 8 },
        speedY: { min: -10, max: 4 },
        scale: { start: 0.5, end: 0.1 },
        alpha: { start: 0.28, end: 0 },
        frequency: 300,
        tint: [0xff8a3d, 0xffd166, 0xffffff]
      });
      bg.dust.setScrollFactor(0);
      bg.dust.setDepth(G.DEPTH.FRONT - 1);

      G.updateBackdrop(scene, 0);
      return bg;
    }

    if (mode === 'void') {
      bg.sky = scene.add.image(0, 0, 'void_sky');
      bg.sky.setOrigin(0, 0);
      bg.sky.setScrollFactor(0);
      bg.sky.setDepth(G.DEPTH.SKY);
      bg.sky.setDisplaySize(G.WIDTH, 720);

      bg.voidFar = scene.add.tileSprite(0, 240, G.WIDTH, 480, 'void_far');
      bg.voidFar.setOrigin(0, 0);
      bg.voidFar.setScrollFactor(0);
      bg.voidFar.setDepth(G.DEPTH.CITY);
      bg.voidFar.setAlpha(0.92);

      bg.voidMid = scene.add.tileSprite(0, 150, G.WIDTH, 540, 'void_mid');
      bg.voidMid.setOrigin(0, 0);
      bg.voidMid.setScrollFactor(0);
      bg.voidMid.setDepth(G.DEPTH.TOWERS);
      bg.voidMid.setAlpha(0.86);

      bg.mist = scene.add.tileSprite(0, 330, G.WIDTH, 180, 'mist');
      bg.mist.setOrigin(0, 0);
      bg.mist.setScrollFactor(0);
      bg.mist.setDepth(G.DEPTH.MIST);
      bg.mist.setAlpha(0.34);
      bg.mist.setTint(0xb08cff);

      bg.voidCanopy = scene.add.tileSprite(0, -20, G.WIDTH, 220, 'void_canopy');
      bg.voidCanopy.setOrigin(0, 0);
      bg.voidCanopy.setScrollFactor(0);
      bg.voidCanopy.setDepth(G.DEPTH.CANOPY);
      bg.voidCanopy.setAlpha(0.94);

      // monoliti del relè con parallax
      bg.voidSpires = [];
      [[140, 0.28, 1.3], [960, 0.34, 1.0], [1720, 0.28, 1.6], [2480, 0.34, 1.2]].forEach((p, i) => {
        const spire = scene.add.image(p[0], 620, 'void_spire');
        spire.setOrigin(0.5, 1);
        spire.setScrollFactor(p[2]);
        spire.setDepth(G.DEPTH.ISLAND);
        spire.setScale(p[1]);
        spire.setAlpha(0.8);
        const glow = scene.add.image(p[0], 560, 'glow');
        glow.setScrollFactor(p[2]);
        glow.setDepth(G.DEPTH.ISLAND - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(i % 2 ? 0xff9ae6 : 0x6ff3ff);
        glow.setAlpha(0.14);
        glow.setScale(1.2);
        bg.voidSpires.push({ spire, glow, baseY: 620, phase: i * 1.9 });
      });

      // anelli del segnale
      bg.signalRings = [];
      [[520, 220, 0.7, 0x6ff3ff], [1180, 300, 0.9, 0xff9ae6]].forEach((p, i) => {
        const ring = scene.add.image(p[0], p[1], 'ring');
        ring.setScrollFactor(0.18);
        ring.setDepth(G.DEPTH.MIST + 1);
        ring.setBlendMode(Phaser.BlendModes.ADD);
        ring.setTint(p[3]);
        ring.setAlpha(0.12);
        ring.setScale(p[2]);
        bg.signalRings.push({ ring, phase: i * 2.4, base: p[2] });
      });

      bg.fireflies = scene.add.particles(0, 0, 'spark', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 100, max: 620 },
        lifespan: { min: 2200, max: 5200 },
        speedX: { min: -14, max: 14 },
        speedY: { min: -22, max: 6 },
        scale: { start: 0.3, end: 0.02 },
        alpha: { start: 0.9, end: 0 },
        quantity: 1,
        frequency: 200,
        blendMode: 'ADD',
        tint: [0x6ff3ff, 0xff9ae6, 0xd8ffff, 0x8d7bff]
      });
      bg.fireflies.setScrollFactor(0);
      bg.fireflies.setDepth(G.DEPTH.FRONT);

      bg.dust = scene.add.particles(0, 0, 'dust', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 180, max: 640 },
        lifespan: { min: 5000, max: 9000 },
        speedX: { min: -10, max: 10 },
        speedY: { min: -14, max: 4 },
        scale: { start: 0.5, end: 0.1 },
        alpha: { start: 0.32, end: 0 },
        frequency: 300,
        tint: [0x6ff3ff, 0xff9ae6, 0xffffff]
      });
      bg.dust.setScrollFactor(0);
      bg.dust.setDepth(G.DEPTH.FRONT - 1);

      G.updateBackdrop(scene, 0);
      return bg;
    }

    if (mode === 'crystal') {
      bg.sky = scene.add.image(0, 0, 'crystal_sky');
      bg.sky.setOrigin(0, 0);
      bg.sky.setScrollFactor(0);
      bg.sky.setDepth(G.DEPTH.SKY);
      bg.sky.setDisplaySize(G.WIDTH, 720);

      bg.crystalFar = scene.add.tileSprite(0, 240, G.WIDTH, 480, 'crystal_far');
      bg.crystalFar.setOrigin(0, 0);
      bg.crystalFar.setScrollFactor(0);
      bg.crystalFar.setDepth(G.DEPTH.CITY);
      bg.crystalFar.setAlpha(0.9);

      bg.crystalMid = scene.add.tileSprite(0, 150, G.WIDTH, 540, 'crystal_mid');
      bg.crystalMid.setOrigin(0, 0);
      bg.crystalMid.setScrollFactor(0);
      bg.crystalMid.setDepth(G.DEPTH.TOWERS);
      bg.crystalMid.setAlpha(0.82);

      bg.mist = scene.add.tileSprite(0, 330, G.WIDTH, 180, 'mist');
      bg.mist.setOrigin(0, 0);
      bg.mist.setScrollFactor(0);
      bg.mist.setDepth(G.DEPTH.MIST);
      bg.mist.setAlpha(0.38);
      bg.mist.setTint(0x9fe8ff);

      bg.crystalCanopy = scene.add.tileSprite(0, -20, G.WIDTH, 220, 'crystal_canopy');
      bg.crystalCanopy.setOrigin(0, 0);
      bg.crystalCanopy.setScrollFactor(0);
      bg.crystalCanopy.setDepth(G.DEPTH.CANOPY);
      bg.crystalCanopy.setAlpha(0.96);

      // guglie di cristallo con parallax
      bg.crystals = [];
      [[120, 0.28, 1.4], [900, 0.34, 1.1], [1640, 0.28, 1.7], [2500, 0.34, 1.2]].forEach((p, i) => {
        const spire = scene.add.image(p[0], 620, 'crystal_spire');
        spire.setOrigin(0.5, 1);
        spire.setScrollFactor(p[2]);
        spire.setDepth(G.DEPTH.ISLAND);
        spire.setScale(p[1]);
        spire.setAlpha(0.75);
        spire.setTint(i % 2 ? 0x6f7fba : 0x4f9fb0);
        const glow = scene.add.image(p[0], 540, 'glow');
        glow.setScrollFactor(p[2]);
        glow.setDepth(G.DEPTH.ISLAND - 1);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(i % 2 ? 0xc08bff : 0x6ff3ff);
        glow.setAlpha(0.16);
        glow.setScale(1.1);
        bg.crystals.push({ spire, glow, baseY: 620, phase: i * 2.1 });
      });

      bg.fireflies = scene.add.particles(0, 0, 'spark', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 100, max: 620 },
        lifespan: { min: 2000, max: 4800 },
        speedX: { min: -12, max: 12 },
        speedY: { min: -20, max: 6 },
        scale: { start: 0.32, end: 0.02 },
        alpha: { start: 0.9, end: 0 },
        quantity: 1,
        frequency: 210,
        blendMode: 'ADD',
        tint: [0x6ff3ff, 0xc08bff, 0xbffcff, 0xff9ae6]
      });
      bg.fireflies.setScrollFactor(0);
      bg.fireflies.setDepth(G.DEPTH.FRONT);

      bg.dust = scene.add.particles(0, 0, 'dust', {
        x: { min: 0, max: G.WIDTH },
        y: { min: 200, max: 640 },
        lifespan: { min: 5000, max: 9000 },
        speedX: { min: -8, max: 8 },
        speedY: { min: 4, max: 18 },
        scale: { start: 0.5, end: 0.1 },
        alpha: { start: 0.35, end: 0 },
        frequency: 320,
        tint: [0x6ff3ff, 0xc08bff, 0xffffff]
      });
      bg.dust.setScrollFactor(0);
      bg.dust.setDepth(G.DEPTH.FRONT - 1);

      G.updateBackdrop(scene, 0);
      return bg;
    }

    bg.sky = scene.add.image(0, 0, 'sky');
    bg.sky.setOrigin(0, 0);
    bg.sky.setScrollFactor(0);
    bg.sky.setDepth(G.DEPTH.SKY);
    bg.sky.setDisplaySize(G.WIDTH, 720);

    bg.city = scene.add.tileSprite(0, 230, G.WIDTH, 430, 'city');
    bg.city.setOrigin(0, 0);
    bg.city.setScrollFactor(0);
    bg.city.setDepth(G.DEPTH.CITY);
    bg.city.setAlpha(0.7);

    bg.towers = scene.add.tileSprite(0, 120, G.WIDTH, 540, 'towers');
    bg.towers.setOrigin(0, 0);
    bg.towers.setScrollFactor(0);
    bg.towers.setDepth(G.DEPTH.TOWERS);
    bg.towers.setAlpha(0.5);

    bg.forest = scene.add.tileSprite(0, 280, G.WIDTH, 460, 'forest');
    bg.forest.setOrigin(0, 0);
    bg.forest.setScrollFactor(0);
    bg.forest.setDepth(G.DEPTH.ISLAND - 2);
    bg.forest.setAlpha(0.96);

    bg.mist = scene.add.tileSprite(0, 350, G.WIDTH, 180, 'mist');
    bg.mist.setOrigin(0, 0);
    bg.mist.setScrollFactor(0);
    bg.mist.setDepth(G.DEPTH.MIST);
    bg.mist.setAlpha(0.55);

    // isole sospese
    bg.islands = [];
    const islePos = mode === 'title' ? [[-40, 230, 0.9], [900, 160, 1], [1600, 320, 0.8]] :
      mode === 'boss' ? [[-20, 250, 0.8], [980, 190, 0.9]] :
      [[180, 250, 0.9], [1000, 190, 0.8], [1700, 330, 1], [2600, 240, 0.9]];
    islePos.forEach((p, i) => {
      const isle = scene.add.image(p[0], p[1], 'island');
      isle.setOrigin(0, 0);
      isle.setScrollFactor(0.28);
      isle.setDepth(G.DEPTH.ISLAND);
      isle.setScale(p[2]);
      isle.setAlpha(0.75);
      isle.setData('baseY', p[1]);
      isle.setData('phase', i * 1.7);
      bg.islands.push(isle);
    });

    // alberi giganti
    bg.trees = [];
    const treePos = mode === 'boss' ? [[-160, 0.9], [980, 0.9]] :
      mode === 'title' ? [[-140, 1], [880, 1.02]] :
      [[-140, 1], [760, 0.95], [1660, 1.02], [2560, 0.95], [3460, 1]];
    treePos.forEach((p) => {
      const tree = scene.add.image(p[0], 0, 'tree');
      tree.setOrigin(0, 0);
      tree.setScrollFactor(0.42);
      tree.setDepth(G.DEPTH.TREE);
      tree.setScale(p[1]);
      tree.setAlpha(0.9);
      bg.trees.push(tree);
    });

    // ingranaggi lontani
    bg.gears = [];
    [[1200, 440, 1.35, 'gear_wood', 0.55, 8], [250, 480, 0.95, 'gear_metal', 0.5, -11]].forEach((g) => {
      const gear = scene.add.image(g[0], g[1], g[3]);
      gear.setScrollFactor(g[4]);
      gear.setDepth(G.DEPTH.DECOR_BACK);
      gear.setScale(g[2]);
      gear.setAlpha(0.5);
      scene.tweens.add({ targets: gear, angle: g[5] > 0 ? 360 : -360, duration: 60000 / Math.abs(g[5]) * 4, repeat: -1 });
      bg.gears.push(gear);
    });

    // chioma in alto
    bg.canopy = scene.add.tileSprite(0, -24, G.WIDTH, 180, 'canopy');
    bg.canopy.setOrigin(0, 0);
    bg.canopy.setScrollFactor(0);
    bg.canopy.setDepth(G.DEPTH.CANOPY);
    bg.canopy.setAlpha(0.92);

    if (mode === 'boss') {
      const dark = scene.add.rectangle(0, 0, G.WIDTH, 720, 0x0a0513, 0.3);
      dark.setOrigin(0, 0);
      dark.setScrollFactor(0);
      dark.setDepth(-45);
      bg.dark = dark;
    }

    // lucciole
    bg.fireflies = scene.add.particles(0, 0, 'spark', {
      x: { min: 0, max: G.WIDTH },
      y: { min: 120, max: 640 },
      lifespan: { min: 1800, max: 4200 },
      speedX: { min: -10, max: 10 },
      speedY: { min: -16, max: 4 },
      scale: { start: 0.32, end: 0.02 },
      alpha: { start: 0.85, end: 0 },
      quantity: 1,
      frequency: 230,
      blendMode: 'ADD',
      tint: [0x7fffe0, 0xff9ae6, 0xa9f6ff, 0xffd27a]
    });
    bg.fireflies.setScrollFactor(0);
    bg.fireflies.setDepth(G.DEPTH.FRONT);

    // foglie che cadono
    bg.leaves = scene.add.particles(0, 0, 'leaf', {
      x: { min: -40, max: G.WIDTH + 40 },
      y: -30,
      lifespan: { min: 6000, max: 11000 },
      speedX: { min: -26, max: 14 },
      speedY: { min: 22, max: 58 },
      rotate: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0.5 },
      alpha: { start: 0.75, end: 0 },
      frequency: 900,
      quantity: 1
    });
    bg.leaves.setScrollFactor(0);
    bg.leaves.setDepth(G.DEPTH.FRONT - 1);

    if (mode === 'boss') {
      bg.embers = scene.add.particles(0, 0, 'spark', {
        x: { min: 300, max: G.WIDTH },
        y: { min: 300, max: 700 },
        lifespan: { min: 1200, max: 2600 },
        speedY: { min: -40, max: -10 },
        speedX: { min: -18, max: 18 },
        scale: { start: 0.28, end: 0 },
        alpha: { start: 0.8, end: 0 },
        frequency: 260,
        tint: [0xff8a3d, 0xffd27a, 0xff5f6d],
        blendMode: 'ADD'
      });
      bg.embers.setScrollFactor(0);
      bg.embers.setDepth(G.DEPTH.FRONT);
    }

    G.updateBackdrop(scene, 0);
    return bg;
  };

  G.updateBackdrop = function (scene, time) {
    const bg = scene.bg;
    if (!bg) return;
    const cam = scene.cameras.main;
    const sx = cam.scrollX || 0;
    if (bg.city) bg.city.tilePositionX = sx * 0.06;
    if (bg.towers) bg.towers.tilePositionX = sx * 0.15;
    if (bg.forest) bg.forest.tilePositionX = sx * 0.26;
    if (bg.crystalFar) bg.crystalFar.tilePositionX = sx * 0.07;
    if (bg.crystalMid) bg.crystalMid.tilePositionX = sx * 0.16;
    if (bg.voidFar) bg.voidFar.tilePositionX = sx * 0.07;
    if (bg.voidMid) bg.voidMid.tilePositionX = sx * 0.16;
    if (bg.voidCanopy) bg.voidCanopy.tilePositionX = sx * 0.12;
    if (bg.forgeFar) bg.forgeFar.tilePositionX = sx * 0.07;
    if (bg.forgeMid) bg.forgeMid.tilePositionX = sx * 0.16;
    if (bg.forgeCanopy) bg.forgeCanopy.tilePositionX = sx * 0.12;
    if (bg.mist) bg.mist.tilePositionX = sx * 0.04 + time * 0.006;
    if (bg.canopy) bg.canopy.tilePositionX = sx * 0.12;
    if (bg.crystalCanopy) bg.crystalCanopy.tilePositionX = sx * 0.12;

    if (bg.crystals) {
      for (const c of bg.crystals) {
        c.glow.alpha = 0.12 + Math.sin(time * 0.002 + c.phase) * 0.06;
      }
    }

    if (bg.voidSpires) {
      for (const s of bg.voidSpires) {
        s.glow.alpha = 0.1 + Math.sin(time * 0.0018 + s.phase) * 0.05;
      }
    }

    if (bg.forgeSpires) {
      for (const s of bg.forgeSpires) {
        s.glow.alpha = 0.12 + Math.sin(time * 0.002 + s.phase) * 0.06;
      }
    }

    if (bg.signalRings) {
      for (const s of bg.signalRings) {
        s.ring.alpha = 0.08 + Math.sin(time * 0.0015 + s.phase) * 0.05;
        s.ring.setScale(s.base + Math.sin(time * 0.0008 + s.phase) * 0.06);
        s.ring.rotation += 0.00035;
      }
    }

    if (bg.islands) {
      for (const isle of bg.islands) {
        const baseY = isle.getData('baseY');
        const phase = isle.getData('phase');
        isle.y = baseY + Math.sin(time * 0.0008 + phase) * 20;
      }
    }
  };
})();
