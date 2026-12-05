/* ==========================================================
   TitleScene — schermata iniziale, menu e pannello controlli.
   ========================================================== */
(function () {
  const G = window.GLOO;

  G.TitleScene = class TitleScene extends Phaser.Scene {
    constructor() {
      super('Title');
    }

    create() {
      G.Audio.duck(false);
      G.bus.emit('ui:mode', 'menu');
      this.cameras.main.fadeIn(450, 0, 0, 0);
      G.buildBackdrop(this, { mode: 'title' });

      // portale decorativo
      const portal = this.add.image(1130, 710, 'portal');
      portal.setOrigin(0.5, 1);
      portal.setScale(0.9);
      portal.setAlpha(0.9);
      const ring = this.add.image(1130, 600, 'portal_ring');
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setAlpha(0.6);
      ring.setScale(0.9);
      this.tweens.add({ targets: ring, angle: 360, duration: 17000, repeat: -1 });
      const pglow = this.add.image(1130, 600, 'glow');
      pglow.setBlendMode(Phaser.BlendModes.ADD);
      pglow.setTint(0x9b8bff);
      pglow.setAlpha(0.4);
      pglow.setScale(2);
      this.tweens.add({ targets: pglow, alpha: 0.2, duration: 1600, yoyo: true, repeat: -1 });

      const gear = this.add.image(150, 590, 'gear_wood');
      gear.setScale(1.5);
      gear.setAlpha(0.55);
      this.tweens.add({ targets: gear, angle: -360, duration: 40000, repeat: -1 });

      // logo
      const logo = this.add.image(G.CX, 14, 'logo');
      logo.setOrigin(0.5, 0);
      logo.setScale(1.45);
      this.tweens.add({
        targets: logo,
        scaleX: 0.9,
        scaleY: 0.895,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // mascotte
      this.mascotGlow = this.add.image(G.CX, 300, 'glow');
      this.mascotGlow.setBlendMode(Phaser.BlendModes.ADD);
      this.mascotGlow.setTint(0x63dcff);
      this.mascotGlow.setScale(2.1);
      this.mascotGlow.setAlpha(0.3);
      this.tweens.add({ targets: this.mascotGlow, alpha: 0.45, scale: 2.4, duration: 1700, yoyo: true, repeat: -1 });

      const shadow = this.add.image(G.CX, 363, 'shadow');
      shadow.setScale(2.1);
      shadow.setAlpha(0.4);

      const mascot = this.add.image(G.CX, 300, 'jelly_base');
      mascot.setScale(2.2);
      this.tweens.add({
        targets: mascot,
        y: 288,
        duration: 2000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.tweens.add({
        targets: mascot,
        scaleX: 2.28,
        scaleY: 2.12,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.mascot = mascot;
      this.mascotLook = G.attachLook(this, this.mascot, { depth: 6 });

      // cristalli decorativi
      [[390, 250], [880, 230], [930, 380], [340, 420]].forEach((c, i) => {
        const cr = this.add.image(c[0], c[1], i === 1 ? 'crystal_big' : 'crystal');
        const gl = this.add.image(c[0], c[1], 'glow');
        gl.setBlendMode(Phaser.BlendModes.ADD);
        gl.setTint(0x6ff3ff);
        gl.setScale(i === 1 ? 0.7 : 0.4);
        gl.setAlpha(0.3);
        this.tweens.add({
          targets: [cr, gl],
          y: c[1] - 12,
          duration: 1900 + i * 300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
        this.tweens.add({
          targets: cr,
          angle: 8,
          duration: 2200 + i * 200,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      });

      const tagline = this.add.text(G.CX, 383, 'A cosmic jelly. A shattered core. One hungry hero.', {
        fontFamily: G.font,
        fontSize: '17px',
        fontStyle: '600',
        color: '#cfe8ff',
        stroke: '#0a0b1e',
        strokeThickness: 4
      });
      tagline.setOrigin(0.5);
      tagline.setAlpha(0.9);

      if (G.settings.bestGems > 0) {
        const best = this.add.text(G.CX, 411, 'BEST RUN: ' + G.settings.bestGems + ' / ' + G.MAX_GEMS + ' VOID CRYSTALS', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '800',
          color: '#8ff6ff'
        });
        best.setOrigin(0.5).setAlpha(0.8);
      }

      // menu principale
      const latest = G.latestSave();

      this.newButton = G.UIKit.button(this, {
        x: G.CX,
        y: 450,
        w: 400,
        h: 52,
        label: 'NEW GAME',
        sub: 'Worlds 1–4',
        color: 0x8ff6ff,
        colorCss: '#8ff6ff',
        fontSize: 22,
        onClick: () => this.startNewGame()
      });

      this.continueButton = G.UIKit.button(this, {
        x: G.CX,
        y: 516,
        w: 400,
        h: 50,
        label: 'CONTINUE',
        sub: G.saveSummary(latest),
        color: 0xffd75e,
        colorCss: '#ffd75e',
        fontSize: 20,
        onClick: () => this.continueLatest()
      });
      if (!latest) this.continueButton.setEnabled(false);

      this.savesButton = G.UIKit.button(this, {
        x: G.CX,
        y: 578,
        w: 400,
        h: 44,
        label: 'GAMES IN PROGRESS',
        sub: G.saves.length ? G.saves.length + ' saved' : 'None yet',
        color: 0x9fe8ff,
        colorCss: '#9fe8ff',
        fontSize: 17,
        onClick: () => this.showSaves()
      });

      this.customizeButton = G.UIKit.button(this, {
        x: G.CX - 140,
        y: 638,
        w: 124,
        h: 48,
        label: 'CUSTOMIZE',
        sub: 'Look & style',
        color: 0xff9ae6,
        colorCss: '#ff9ae6',
        fontSize: 12,
        onClick: () => this.showCustomize()
      });

      this.controlsButton = G.UIKit.button(this, {
        x: G.CX,
        y: 638,
        w: 124,
        h: 48,
        label: 'CONTROLS',
        sub: 'Keys + touch',
        color: 0xb79cff,
        colorCss: '#b79cff',
        fontSize: 12,
        onClick: () => this.showControls()
      });

      this.soundButton = G.UIKit.button(this, {
        x: G.CX + 140,
        y: 638,
        w: 124,
        h: 48,
        label: 'SOUND',
        sub: G.settings.sound ? 'ON' : 'OFF',
        color: 0x7dffd8,
        colorCss: '#7dffd8',
        fontSize: 12,
        onClick: () => this.toggleSound()
      });

      // Scorciatoia lingua (oltre a Pausa → LINGUA).
      this.langButton = G.UIKit.button(this, {
        x: 95 + (G.WIDTH - 1280) / 2,
        y: 50,
        w: 150,
        h: 44,
        label: G.languageName(),
        sub: 'LANGUAGE',
        color: 0xc08bff,
        colorCss: '#c08bff',
        fontSize: 13,
        onClick: () => G.cycleLanguage()
      });

      this.add
        .text(G.CX, 697, 'v' + G.VERSION + '  •  Worlds 1–4', {
          fontFamily: G.font,
          fontSize: '11px',
          fontStyle: '600',
          color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.65);

      this.padStatus = this.add
        .text(60, 697, '', {
          fontFamily: G.font,
          fontSize: '11px',
          fontStyle: '800',
          color: '#8aa0c0'
        })
        .setOrigin(0, 0.5)
        .setAlpha(0.8);
      this.lastPadLabel = '';

      this.controlsOpen = false;
      this.savesOpen = false;
      this.customizeOpen = false;
      this.menu = [
        this.newButton,
        this.continueButton,
        this.savesButton,
        this.customizeButton,
        this.controlsButton,
        this.soundButton
      ];
      this.menuIndex = 0;
      this.padFocusShown = false;
      this.padPrev = { up: false, down: false, left: false, right: false, a: false, b: false, start: false };
      const pad0 = G.pollGamepad();
      if (pad0) {
        this.padPrev.up = G.padButton(pad0, 12) || G.padAxis(pad0, 1) < -0.4;
        this.padPrev.down = G.padButton(pad0, 13) || G.padAxis(pad0, 1) > 0.4;
        this.padPrev.left = G.padButton(pad0, 14) || G.padAxis(pad0, 0) < -0.4;
        this.padPrev.right = G.padButton(pad0, 15) || G.padAxis(pad0, 0) > 0.4;
        this.padPrev.a = G.padButton(pad0, 0);
        this.padPrev.b = G.padButton(pad0, 1);
        this.padPrev.start = G.padButton(pad0, 9);
      }

      this.input.keyboard.on('keydown', (ev) => {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          if (this.controlsOpen || this.savesOpen || this.customizeOpen) return;
          const btn = this.menu[this.menuIndex];
          if (btn) btn.activate();
        }
        if (ev.code === 'Escape') {
          if (this.controlsOpen) this.hideControls();
          else if (this.savesOpen) this.hideSaves();
          else if (this.customizeOpen) this.hideCustomize();
        }
      });

      G.Audio.init();
    }

    update() {
      if (this.mascotLook) this.mascotLook.update();
      if (this.customizeLook) this.customizeLook.update();
      const pad = G.pollGamepad();
      const label = G.gamepad.connected ? 'GAMEPAD: ' + G.gamepadLabel() : 'GAMEPAD: NOT CONNECTED';
      if (label !== this.lastPadLabel) {
        this.lastPadLabel = label;
        this.padStatus.setText(label);
        this.padStatus.setColor(G.gamepad.connected ? '#7dffd8' : '#8aa0c0');
      }
      if (!pad) return;

      if (!this.padFocusShown) {
        this.padFocusShown = true;
        this.setMenuFocus(0);
      }

      const up = G.padButton(pad, 12) || G.padButton(pad, 10) || G.padAxis(pad, 1) < -0.4;
      const down = G.padButton(pad, 13) || G.padAxis(pad, 1) > 0.4;
      const left = G.padButton(pad, 14) || G.padAxis(pad, 0) < -0.4;
      const right = G.padButton(pad, 15) || G.padAxis(pad, 0) > 0.4;
      const a = G.padButton(pad, 0);
      const b = G.padButton(pad, 1);
      const start = G.padButton(pad, 9);

      if (!this.controlsOpen && !this.savesOpen && !this.customizeOpen) {
        if ((up && !this.padPrev.up) || (left && !this.padPrev.left)) {
          this.setMenuFocus(this.menuIndex - 1);
          G.Audio.sfx('click');
        }
        if ((down && !this.padPrev.down) || (right && !this.padPrev.right)) {
          this.setMenuFocus(this.menuIndex + 1);
          G.Audio.sfx('click');
        }
      }

      if (a && !this.padPrev.a) {
        if (this.controlsOpen) this.hideControls();
        else if (this.savesOpen || this.customizeOpen) { /* pannelli touch */ }
        else if (this.menu[this.menuIndex]) this.menu[this.menuIndex].activate();
      }
      if (b && !this.padPrev.b) {
        if (this.controlsOpen) this.hideControls();
        else if (this.savesOpen) this.hideSaves();
        else if (this.customizeOpen) this.hideCustomize();
      }
      if (start && !this.padPrev.start) {
        if (this.controlsOpen) this.hideControls();
        else if (this.savesOpen) this.hideSaves();
        else if (this.customizeOpen) this.hideCustomize();
        else if (this.menu[this.menuIndex]) this.menu[this.menuIndex].activate();
      }

      this.padPrev.up = up;
      this.padPrev.down = down;
      this.padPrev.left = left;
      this.padPrev.right = right;
      this.padPrev.a = a;
      this.padPrev.b = b;
      this.padPrev.start = start;
    }

    setMenuFocus(index) {
      if (!this.menu) return;
      const n = this.menu.length;
      this.menuIndex = ((index % n) + n) % n;
      this.menu.forEach((b, i) => b.setFocused(i === this.menuIndex && !this.controlsOpen && !this.savesOpen && !this.customizeOpen));
    }

    toggleSound() {
      const on = !G.settings.sound;
      G.settings.sound = on;
      G.settings.music = on;
      G.Audio.setSound(on);
      G.Audio.setMusic(on);
      G.saveSettings();
      this.soundButton.setSubLabel(on ? 'ON' : 'OFF');
    }

    enterFullscreen() {
      if (!G.showTouch()) return;
      try {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } catch (e) {}
    }

    startNewGame() {
      G.Audio.init();
      G.Audio.duck(false);
      this.enterFullscreen();
      G.run = G.newRun();
      G.run.saveId = G.newSaveId();
      G.run.createdAt = Date.now();
      G.run.levelId = '1-1';
      G.run.levelName = G.LEVEL_NAMES['1-1'];
      G.saveRun();
      this.cameras.main.fadeOut(240, 0, 0, 0);
      this.time.delayedCall(200, () =>
        this.scene.start('Galaxy', { from: 'title', focus: 'w1', fresh: true })
      );
    }

    continueLatest() {
      this.continueFrom(G.latestSave());
    }

    continueFrom(save) {
      if (!save) return;
      G.Audio.init();
      G.Audio.duck(false);
      this.enterFullscreen();
      G.loadRunFromSave(save);
      const world = G.worldForLevel(save.levelId);
      G.Audio.sfx('click');
      this.cameras.main.fadeOut(240, 0, 0, 0);
      this.time.delayedCall(200, () =>
        this.scene.start('Galaxy', {
          from: 'title',
          focus: world ? world.id : 'w1',
          resume: true
        })
      );
    }

    refreshContinue() {
      const latest = G.latestSave();
      if (this.continueButton) {
        this.continueButton.setSubLabel(G.saveSummary(latest));
        this.continueButton.setEnabled(!!latest);
      }
      if (this.savesButton) {
        this.savesButton.setSubLabel(G.saves.length ? G.saves.length + ' saved' : 'None yet');
      }
    }

    showControls() {
      if (this.controlsOpen) return;
      this.controlsOpen = true;
      if (this.menu) this.menu.forEach((b) => b.setFocused(false));
      G.Audio.sfx('click');
      const off = (G.WIDTH - 1280) / 2;
      const c = (this.controlsLayer = this.add.container(off, 0).setDepth(200));
      const dim = this.add.rectangle(-off, 0, G.WIDTH, 720, 0x03050c, 0.82).setOrigin(0, 0);
      dim.setInteractive();
      c.add(dim);
      c.add(G.UIKit.panel(this, 250, 82, 780, 556, { radius: 24, alpha: 0.98, border: 0x9fe8ff, borderAlpha: 0.4 }));

      const title = this.add.text(640, 118, 'HOW TO PLAY', {
        fontFamily: G.font,
        fontSize: '34px',
        fontStyle: '800',
        color: '#ffffff',
        stroke: '#060a16',
        strokeThickness: 6
      });
      title.setOrigin(0.5);
      c.add(title);

      c.add(
        this.add.text(640, 156, 'GLOO absorbs creatures to mutate. Every form solves a different puzzle.', {
          fontFamily: G.font,
          fontSize: '15px',
          fontStyle: '600',
          color: '#8ff6ff'
        }).setOrigin(0.5)
      );

      const pc = [
        'PC / KEYBOARD',
        '',
        'A / D  or  ← →   Move',
        'SPACE                 Jump',
        'Hold SPACE        Float (air)',
        'X  or  J              Action / Inhale',
        'C  or  K             Eject power',
        'ESC  or  P          Pause',
        '',
        'TIP: hold ACTION near a creature',
        'to pull it into your mouth.',
        'PITS ARE LETHAL — falling ends the run.'
      ].join('\n');

      const mobile = [
        'MOBILE / TOUCH',
        '',
        'JOYSTICK         Move',
        'JUMP             Jump / hold to float',
        'ACTION         Inhale / form power',
        'EJECT           Spit power out',
        '',
        'The overlay appears automatically',
        'on touch devices. You can force it',
        'from the pause menu.',
        '',
        'Rotate your phone to landscape.'
      ].join('\n');

      const ctrlSize = G.showTouch() ? 17 : 16;
      const left = this.add.text(300, 190, pc, {
        fontFamily: G.font,
        fontSize: ctrlSize + 'px',
        fontStyle: '600',
        color: '#e7f4ff',
        lineSpacing: 5
      });
      const right = this.add.text(680, 190, mobile, {
        fontFamily: G.font,
        fontSize: ctrlSize + 'px',
        fontStyle: '600',
        color: '#e7f4ff',
        lineSpacing: 5
      });
      c.add(left);
      c.add(right);

      c.add(
        this.add.text(300, 474, 'GAMEPAD  •  Left stick / D-pad move  ·  A jump  ·  X action  ·  B eject  ·  Start pause', {
          fontFamily: G.font,
          fontSize: (G.showTouch() ? 13 : 12) + 'px',
          fontStyle: '800',
          color: '#7dffd8'
        })
      );

      const forms = [
        ['SPIKE', 'Dash · break wood'],
        ['PYRO', 'Fireball · burn thorns'],
        ['SPARK', 'Pulse · coil gates'],
        ['HEAVY', 'Pound · plates'],
        ['BLADE', 'Boomerang · levers']
      ];
      forms.forEach((f, i) => {
        const x = 320 + i * 150;
        const icon = this.add.image(x, 510, G.FORMS[G.FORM_ORDER[i + 1]].icon).setScale(0.8);
        const t = this.add.text(x, 536, f[0], {
          fontFamily: G.font,
          fontSize: (G.showTouch() ? 15 : 12) + 'px',
          fontStyle: '800',
          color: G.FORMS[G.FORM_ORDER[i + 1]].css
        }).setOrigin(0.5);
        const s = this.add.text(x, 554, f[1], {
          fontFamily: G.font,
          fontSize: (G.showTouch() ? 12 : 10) + 'px',
          fontStyle: '600',
          color: '#cfe8ff'
        }).setOrigin(0.5).setAlpha(0.75);
        c.add(icon);
        c.add(t);
        c.add(s);
      });

      const close = G.UIKit.button(this, {
        x: 640,
        y: 610,
        w: 260,
        h: 48,
        label: 'BACK',
        color: 0x8ff6ff,
        colorCss: '#8ff6ff',
        fontSize: 18,
        onClick: () => this.hideControls()
      });
      c.add(close);
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 180 });
    }

    hideControls() {
      if (!this.controlsOpen) return;
      this.controlsOpen = false;
      G.Audio.sfx('click');
      if (this.menu) this.setMenuFocus(this.menuIndex);
      const layer = this.controlsLayer;
      this.tweens.add({
        targets: layer,
        alpha: 0,
        duration: 150,
        onComplete: () => layer.destroy()
      });
      this.controlsLayer = null;
    }

    /* ---------------- personalizzazione (solo colore) ---------------- */
    showCustomize() {
      if (this.controlsOpen || this.savesOpen || this.customizeOpen) return;
      this.customizeOpen = true;
      if (this.menu) this.menu.forEach((b) => b.setFocused(false));
      G.Audio.sfx('click');

      const off = (G.WIDTH - 1280) / 2;
      const px = 640 + off;
      const c = (this.customizeLayer = this.add.container(off, 0).setDepth(220));
      const dim = this.add.rectangle(-off, 0, G.WIDTH, 720, 0x03050c, 0.86).setOrigin(0, 0);
      dim.setInteractive();
      c.add(dim);
      c.add(G.UIKit.panel(this, 340, 110, 600, 480, {
        radius: 24, alpha: 0.98, border: 0xff9ae6, borderAlpha: 0.42
      }));

      const title = this.add.text(640, 150, 'CUSTOMIZE GLOO', {
        fontFamily: G.font, fontSize: '30px', fontStyle: '800',
        color: '#ffffff', stroke: '#160a1e', strokeThickness: 6
      });
      title.setOrigin(0.5);
      c.add(title);
      c.add(
        this.add.text(640, 184, 'Choose your colour.', {
          fontFamily: G.font, fontSize: '14px', fontStyle: '600', color: '#ffb6ef'
        }).setOrigin(0.5)
      );

      // anteprima
      this.customizeGlow = this.add.image(px, 265, 'glow')
        .setDepth(229)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0x6ff3ff)
        .setAlpha(0.28)
        .setScale(2.4);
      this.customizeSprite = this.add.image(px, 265, 'jelly_base').setDepth(230).setScale(2.0);
      this.customizeLook = G.attachLook(this, this.customizeSprite);

      c.add(
        this.add.text(640, 352, 'COLOR', {
          fontFamily: G.font, fontSize: '15px', fontStyle: '800', color: '#cfe8ff'
        }).setOrigin(0.5)
      );

      const startX = 640 - 175;
      this.colorRing = this.add.circle(0, 0, 25).setStrokeStyle(3, 0xffffff, 0.95).setDepth(1);
      c.add(this.colorRing);
      G.LOOK_COLORS.forEach((col, i) => {
        const x = startX + i * 50;
        c.add(this.add.circle(x, 398, 18, col.swatch, 1).setStrokeStyle(3, 0x05060c, 1));
        const hit = this.add.zone(x, 398, 48, 48).setOrigin(0.5).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => this.setLookColor(col.id));
        c.add(hit);
      });

      c.add(G.UIKit.button(this, {
        x: 520, y: 505, w: 150, h: 44,
        label: 'RANDOM', color: 0xffd75e, colorCss: '#ffd75e', fontSize: 15,
        onClick: () => this.randomizeLook()
      }));
      c.add(G.UIKit.button(this, {
        x: 760, y: 505, w: 150, h: 44,
        label: 'BACK', color: 0x8ff6ff, colorCss: '#8ff6ff', fontSize: 15,
        onClick: () => this.hideCustomize()
      }));

      this.refreshCustomize();
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 180 });
    }

    refreshCustomize() {
      const l = G.look();
      if (this.colorRing) {
        const idx = G.LOOK_COLORS.findIndex((c) => c.id === l.color);
        const x = 640 - 175 + Math.max(0, idx) * 50;
        this.colorRing.setPosition(x, 398).setVisible(true);
      }
      if (this.customizeLook) this.customizeLook.refresh();
      if (this.mascotLook) this.mascotLook.refresh();
      G.saveSettings();
    }

    setLookColor(id) {
      G.settings.look = { color: id };
      G.Audio.sfx('click');
      this.refreshCustomize();
    }

    randomizeLook() {
      const col = G.LOOK_COLORS[Math.floor(Math.random() * G.LOOK_COLORS.length)];
      G.settings.look = { color: col.id };
      G.Audio.sfx('click');
      this.refreshCustomize();
    }

    hideCustomize() {
      if (!this.customizeOpen) return;
      this.customizeOpen = false;
      G.Audio.sfx('click');
      if (this.customizeLook) {
        this.customizeLook.destroy();
        this.customizeLook = null;
      }
      if (this.customizeSprite) {
        this.customizeSprite.destroy();
        this.customizeSprite = null;
      }
      if (this.customizeGlow) {
        this.customizeGlow.destroy();
        this.customizeGlow = null;
      }
      if (this.colorRing) {
        this.colorRing.destroy();
        this.colorRing = null;
      }
      if (this.menu) this.setMenuFocus(this.menuIndex);
      const layer = this.customizeLayer;
      if (layer) {
        this.tweens.add({
          targets: layer,
          alpha: 0,
          duration: 150,
          onComplete: () => layer.destroy()
        });
      }
      this.customizeLayer = null;
      if (this.mascotLook) this.mascotLook.refresh();
    }

    /* ---------------- partite in corso ---------------- */
    showSaves() {
      if (this.controlsOpen || this.savesOpen) return;
      this.savesOpen = true;
      if (this.menu) this.menu.forEach((b) => b.setFocused(false));
      G.Audio.sfx('click');

      const off = (G.WIDTH - 1280) / 2;
      const c = (this.savesLayer = this.add.container(off, 0).setDepth(210));
      const dim = this.add.rectangle(-off, 0, G.WIDTH, 720, 0x03050c, 0.84).setOrigin(0, 0);
      dim.setInteractive();
      c.add(dim);
      c.add(G.UIKit.panel(this, 300, 70, 680, 580, {
        radius: 24, alpha: 0.98, border: 0x9fe8ff, borderAlpha: 0.4
      }));

      const title = this.add.text(640, 112, 'GAMES IN PROGRESS', {
        fontFamily: G.font, fontSize: '30px', fontStyle: '800',
        color: '#ffffff', stroke: '#060a16', strokeThickness: 6
      });
      title.setOrigin(0.5);
      c.add(title);

      c.add(
        this.add.text(640, 148, 'Choose an in-progress run to continue.', {
          fontFamily: G.font, fontSize: '14px', fontStyle: '600', color: '#8ff6ff'
        }).setOrigin(0.5)
      );

      const saves = G.saves.slice(0, G.MAX_SAVES);
      if (!saves.length) {
        c.add(
          this.add.text(640, 330, 'NO GAMES IN PROGRESS', {
            fontFamily: G.font, fontSize: '24px', fontStyle: '800', color: '#8aa0c0'
          }).setOrigin(0.5)
        );
        c.add(
          this.add.text(640, 368, 'Start a new game to create one.', {
            fontFamily: G.font, fontSize: '14px', fontStyle: '600', color: '#8aa0c0'
          }).setOrigin(0.5).setAlpha(0.8)
        );
      } else {
        saves.forEach((save, i) => {
          const y = 208 + i * 68;
          const row = G.UIKit.button(this, {
            x: 600,
            y: y,
            w: 540,
            h: 58,
            label: save.levelName || G.LEVEL_NAMES[save.levelId] || 'RUN',
            sub:
              (save.gems || 0) + '/' + G.MAX_GEMS + ' crystals  ·  ' +
              (save.lives || 0) + ' lives  ·  ' + G.timeAgo(save.updatedAt),
            color: 0x8ff6ff,
            colorCss: '#8ff6ff',
            fontSize: 16,
            onClick: () => this.continueFrom(save)
          });
          c.add(row);

          const del = G.UIKit.button(this, {
            x: 916,
            y: y,
            w: 52,
            h: 52,
            label: '×',
            color: 0xff6f8a,
            colorCss: '#ff6f8a',
            fontSize: 26,
            onClick: () => {
              G.deleteSave(save.id);
              this.refreshContinue();
              this.rebuildSaves();
            }
          });
          c.add(del);
        });
      }

      const back = G.UIKit.button(this, {
        x: 640,
        y: 606,
        w: 260,
        h: 46,
        label: 'BACK',
        color: 0x8ff6ff,
        colorCss: '#8ff6ff',
        fontSize: 17,
        onClick: () => this.hideSaves()
      });
      c.add(back);

      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 180 });
    }

    rebuildSaves() {
      if (!this.savesOpen) return;
      this.savesOpen = false;
      if (this.savesLayer) this.savesLayer.destroy();
      this.savesLayer = null;
      this.showSaves();
    }

    hideSaves() {
      if (!this.savesOpen) return;
      this.savesOpen = false;
      G.Audio.sfx('click');
      if (this.menu) this.setMenuFocus(this.menuIndex);
      const layer = this.savesLayer;
      if (layer) {
        this.tweens.add({
          targets: layer,
          alpha: 0,
          duration: 150,
          onComplete: () => layer.destroy()
        });
      }
      this.savesLayer = null;
    }
  };
})();
