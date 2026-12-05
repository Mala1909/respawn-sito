/* ==========================================================
   Overlay: Pausa, Game Over, Vittoria.
   ========================================================== */
(function () {
  const G = window.GLOO;

  /* ======================= PAUSA ======================= */
  G.PauseScene = class PauseScene extends Phaser.Scene {
    constructor() {
      super('Pause');
    }

    create(data) {
      this.from = (data && data.from) || 'Game';
      this.cameras.main.transparent = true;
      G.Audio.duck(true);
      G.bus.emit('ui:mode', 'pause');

      this.add.rectangle(0, 0, G.WIDTH, 720, 0x03050c, 0.72).setOrigin(0, 0);
      G.UIKit.panel(this, G.CX - 290, 62, 580, 596, {
        radius: 26,
        alpha: 0.93,
        border: 0x9fe8ff,
        borderAlpha: 0.38
      });

      const title = this.add.text(G.CX, 108, 'PAUSED', {
        fontFamily: G.font,
        fontSize: '40px',
        fontStyle: '800',
        color: '#ffffff',
        stroke: '#050914',
        strokeThickness: 7
      }).setOrigin(0.5);
      this.add
        .text(G.CX, 148, 'The woods hold their breath.', {
          fontFamily: G.font,
          fontSize: '14px',
          fontStyle: '600',
          color: '#9fe8ff'
        })
        .setOrigin(0.5)
        .setAlpha(0.8);

      const mk = (x, y, w, h, label, sub, color, colorCss, fn, fontSize) =>
        G.UIKit.button(this, {
          x: x,
          y: y,
          w: w,
          h: h,
          label: label,
          sub: sub,
          color: color,
          colorCss: colorCss,
          fontSize: fontSize || 19,
          onClick: fn
        });

      // Due pulsanti principali larghi, poi le impostazioni in una griglia 2x2
      // con molto spazio tra loro: su touch evita di premere il pulsante sbagliato.
      this.resumeBtn = mk(G.CX, 206, 400, 52, 'RESUME', 'Back to the woods', 0x8ff6ff, '#8ff6ff', () => this.resume());

      this.restartBtn = mk(G.CX, 270, 400, 52, 'RESTART AREA', 'From the last checkpoint', 0xffd75e, '#ffd75e', () => this.restartLevel());

      this.soundBtn = mk(G.CX - 105, 356, 196, 56, 'SOUND', G.settings.sound ? 'ON' : 'OFF', 0x7dffd8, '#7dffd8', () => {
        G.settings.sound = !G.settings.sound;
        G.Audio.setSound(G.settings.sound);
        G.saveSettings();
        this.soundBtn.setSubLabel(G.settings.sound ? 'ON' : 'OFF');
      }, 16);

      this.musicBtn = mk(G.CX + 105, 356, 196, 56, 'MUSIC', G.settings.music ? 'ON' : 'OFF', 0xb79cff, '#b79cff', () => {
        G.settings.music = !G.settings.music;
        G.Audio.setMusic(G.settings.music);
        G.saveSettings();
        this.musicBtn.setSubLabel(G.settings.music ? 'ON' : 'OFF');
      }, 16);

      this.touchBtn = mk(G.CX - 105, 424, 196, 56, 'TOUCH', this.touchLabel(), 0xff8ad0, '#ff8ad0', () => {
        const order = ['auto', 'on', 'off'];
        const idx = order.indexOf(G.settings.touch);
        G.settings.touch = order[(idx + 1) % order.length];
        G.saveSettings();
        this.touchBtn.setSubLabel(this.touchLabel());
      }, 16);

      this.screenBtn = mk(G.CX + 105, 424, 196, 56, 'SCREEN', this.screenLabel(), 0x9fe8ff, '#9fe8ff', () => {
        G.settings.screenMode = G.settings.screenMode === 'device' ? '169' : 'device';
        G.saveSettings();
        this.screenBtn.setSubLabel(this.screenLabel());
        // Il cambio di formato ricostruisce la scena: ricarica in modo pulito.
        setTimeout(() => location.reload(), 160);
      }, 16);

      this.langBtn = mk(G.CX, 490, 400, 44, 'LANGUAGE', G.languageName(), 0xc08bff, '#c08bff', () => {
        G.saveRun();
        G.cycleLanguage();
      }, 14);

      this.quitBtn = mk(G.CX + 105, 552, 196, 50, 'TITLE', 'Abandon run', 0xff6f8a, '#ff6f8a', () => this.quit(), 14);

      this.mapBtn = mk(G.CX - 105, 552, 196, 50, 'GALAXY MAP', 'Travel hub', 0x9fe8ff, '#9fe8ff', () => this.galaxyMap(), 14);

      this.add
        .text(G.CX, 602, 'ESC / P — Resume    •    Progress is saved at checkpoints', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '600',
          color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.75);

      this.padStatus = this.add
        .text(G.CX, 626, '', {
          fontFamily: G.font,
          fontSize: '11px',
          fontStyle: '800',
          color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.8);
      this.lastPadLabel = '';

      this.pauseButtons = [this.resumeBtn, this.restartBtn, this.soundBtn, this.musicBtn, this.touchBtn, this.screenBtn, this.langBtn, this.mapBtn, this.quitBtn];
      this.focusIndex = 0;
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

      this.input.keyboard.on('keydown-ESC', () => this.resume());
      this.input.keyboard.on('keydown-P', () => this.resume());
    }

    update() {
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
        this.setFocus(0);
      }

      const up = G.padButton(pad, 12) || G.padButton(pad, 10) || G.padAxis(pad, 1) < -0.4;
      const down = G.padButton(pad, 13) || G.padAxis(pad, 1) > 0.4;
      const left = G.padButton(pad, 14) || G.padAxis(pad, 0) < -0.4;
      const right = G.padButton(pad, 15) || G.padAxis(pad, 0) > 0.4;
      const a = G.padButton(pad, 0);
      const b = G.padButton(pad, 1);
      const start = G.padButton(pad, 9);

      if ((up && !this.padPrev.up) || (left && !this.padPrev.left)) {
        this.setFocus(this.focusIndex - 1);
        G.Audio.sfx('click');
      }
      if ((down && !this.padPrev.down) || (right && !this.padPrev.right)) {
        this.setFocus(this.focusIndex + 1);
        G.Audio.sfx('click');
      }

      if (a && !this.padPrev.a) {
        const btn = this.pauseButtons[this.focusIndex];
        if (btn) btn.activate();
      }
      if ((b && !this.padPrev.b) || (start && !this.padPrev.start)) {
        this.resume();
      }

      this.padPrev.up = up;
      this.padPrev.down = down;
      this.padPrev.left = left;
      this.padPrev.right = right;
      this.padPrev.a = a;
      this.padPrev.b = b;
      this.padPrev.start = start;
    }

    setFocus(index) {
      const n = this.pauseButtons.length;
      this.focusIndex = ((index % n) + n) % n;
      this.pauseButtons.forEach((b, i) => b.setFocused(i === this.focusIndex));
    }

    touchLabel() {
      return G.settings.touch === 'auto' ? 'AUTO' : G.settings.touch === 'on' ? 'FORCED ON' : 'OFF';
    }

    screenLabel() {
      return G.settings.screenMode === 'device' ? 'FILL' : '16:9';
    }

    resume() {
      G.Audio.init();
      G.Audio.duck(false);
      G.bus.emit('ui:mode', 'play');
      this.scene.resume(this.from);
      this.scene.stop();
    }

    restartLevel() {
      const target = this.scene.get(this.from);
      G.Audio.duck(false);
      G.bus.emit('ui:mode', 'play');
      if (target && target.prepareSceneExit) target.prepareSceneExit();
      this.scene.resume(this.from);
      if (this.from === 'Boss') {
        target.scene.restart({ levelId: 'boss' });
      } else if (this.from === 'Prism') {
        target.scene.restart({ levelId: 'boss2' });
      } else {
        target.scene.restart({ levelId: target.levelId || '1-1', respawn: true });
      }
      this.scene.stop();
    }

    quit() {
      G.saveRun();
      G.Audio.duck(false);
      G.Audio.sfx('click');
      const target = this.scene.get(this.from);
      if (target && target.prepareSceneExit) target.prepareSceneExit();
      this.scene.stop('UI');
      this.scene.stop(this.from);
      G.bus.emit('ui:mode', 'menu');
      this.scene.start('Title');
    }

    galaxyMap() {
      G.saveRun();
      G.Audio.duck(false);
      G.Audio.sfx('click');
      const world = G.worldForLevel(G.run.levelId);
      const target = this.scene.get(this.from);
      if (target && target.prepareSceneExit) target.prepareSceneExit();
      this.scene.stop('UI');
      this.scene.stop(this.from);
      G.bus.emit('ui:mode', 'menu');
      this.scene.start('Galaxy', { from: 'pause', focus: world ? world.id : 'w1' });
    }
  };

  /* ======================= GAME OVER ======================= */
  G.GameOverScene = class GameOverScene extends Phaser.Scene {
    constructor() {
      super('GameOver');
    }

    create() {
      G.bus.emit('ui:mode', 'menu');
      G.Audio.duck(false);
      G.Audio.sfx('gameover');
      this.cameras.main.fadeIn(500, 0, 0, 0);

      const run = G.run;
      // La run è terminata: non resta tra le partite in corso.
      G.deleteSave(run.saveId);
      const voidDeath = run.deathCause === 'void';
      if (run.gems > G.settings.bestGems) {
        G.settings.bestGems = run.gems;
        G.saveSettings();
      }

      G.buildBackdrop(this, { mode: 'title' });
      this.add.rectangle(0, 0, G.WIDTH, 720, 0x05030b, 0.6).setOrigin(0, 0).setDepth(-1);

      const glow = this.add.image(G.CX, 300, 'glow');
      glow.setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(0xff5f7a);
      glow.setScale(3.2);
      glow.setAlpha(0.2);
      this.tweens.add({ targets: glow, alpha: 0.32, duration: 1600, yoyo: true, repeat: -1 });

      const title = this.add.text(G.CX, 196, voidDeath ? 'LOST TO THE VOID' : 'CONSUMED BY THE VOID', {
        fontFamily: G.font,
        fontSize: '48px',
        fontStyle: '800',
        color: '#ff7a9a',
        stroke: '#0a0410',
        strokeThickness: 9,
        align: 'center'
      }).setOrigin(0.5);
      title.setShadow(0, 0, '#ff2d5e', 24, true, true);

      this.add
        .text(
          G.CX,
          252,
          voidDeath
            ? 'You fell into the abyss. The run ends here.'
            : 'The Metallic Woods keeps your echoes... for now.',
          {
            fontFamily: G.font,
            fontSize: '16px',
            fontStyle: '600',
            color: '#d8cfe8'
          }
        )
        .setOrigin(0.5)
        .setAlpha(0.85);

      G.UIKit.panel(this, G.CX - 250, 294, 500, 160, { radius: 20, alpha: 0.7, border: 0xff6f8a, borderAlpha: 0.3 });

      const rows = [
        ['VOID CRYSTALS', run.gems + ' / ' + G.MAX_GEMS],
        ['FORM REACHED', (G.FORMS[run.form] || G.FORMS.base).name],
        ['TIME IN THE WOODS', G.U.formatTime(Math.max(0, Date.now() - run.startedAt))]
      ];
      rows.forEach((r, i) => {
        const y = 324 + i * 42;
        this.add.text(G.CX - 210, y, r[0], {
          fontFamily: G.font, fontSize: '13px', fontStyle: '800', color: '#9fb6d0'
        }).setOrigin(0, 0.5);
        this.add.text(G.CX + 210, y, r[1], {
          fontFamily: G.font, fontSize: '19px', fontStyle: '800', color: '#ffffff'
        }).setOrigin(1, 0.5);
      });

      G.UIKit.button(this, {
        x: G.CX, y: 510, w: 380, h: 56,
        label: 'TRY AGAIN', sub: 'From the last checkpoint',
        color: 0x8ff6ff, colorCss: '#8ff6ff', fontSize: 22,
        onClick: () => this.retry()
      });

      G.UIKit.button(this, {
        x: G.CX, y: 582, w: 380, h: 50,
        label: 'TITLE SCREEN', sub: 'Start a new run',
        color: 0xb79cff, colorCss: '#b79cff', fontSize: 18,
        onClick: () => {
          G.run = G.newRun();
          this.scene.start('Title');
        }
      });

      this.add
        .text(
          G.CX,
          650,
          voidDeath
            ? 'TIP: pits are lethal — use FLOAT to cross them, never fall in.'
            : 'TIP: hold JUMP in mid-air to float over danger.',
          {
            fontFamily: G.font, fontSize: '12px', fontStyle: '600', color: '#8aa0c0'
          }
        )
        .setOrigin(0.5)
        .setAlpha(0.7);

      this.padStatus = this.add
        .text(G.CX, 686, '', {
          fontFamily: G.font, fontSize: '11px', fontStyle: '800', color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.8);
      this.lastPadLabel = '';
      this.padPrevA = false;
      this.padPrevStart = false;
      const pad0 = G.pollGamepad();
      if (pad0) {
        this.padPrevA = G.padButton(pad0, 0);
        this.padPrevStart = G.padButton(pad0, 9);
      }

      this.input.keyboard.on('keydown-ENTER', () => this.retry());
    }

    update() {
      const pad = G.pollGamepad();
      const label = G.gamepad.connected ? 'GAMEPAD: ' + G.gamepadLabel() + '  •  A / START = RETRY' : 'GAMEPAD: NOT CONNECTED';
      if (label !== this.lastPadLabel) {
        this.lastPadLabel = label;
        this.padStatus.setText(label);
        this.padStatus.setColor(G.gamepad.connected ? '#7dffd8' : '#8aa0c0');
      }
      if (!pad) return;
      const a = G.padButton(pad, 0);
      const start = G.padButton(pad, 9);
      if ((a && !this.padPrevA) || (start && !this.padPrevStart)) this.retry();
      this.padPrevA = a;
      this.padPrevStart = start;
    }

    retry() {
      G.Audio.init();
      G.Audio.sfx('click');
      const run = G.run;
      const stats = G.upgradeStats();
      run.lives = 3 + stats.lives;
      run.hpMax = 100 + stats.hp;
      run.hp = run.hpMax;
      run.energyMax = 100 + stats.energy;
      run.energy = run.energyMax;
      run.form = 'base';
      run.boss = null;
      run.ammo = 0;
      run.charges = 0;
      run.deathCause = '';
      run.startedAt = Date.now();
      run.finishedAt = 0;
      run.saveId = null;
      run.createdAt = 0;
      // Il retry ricrea una partita in corso con lo stesso stato.
      G.saveRun();
      if (run.levelId === 'boss') {
        this.scene.start('Boss', { levelId: 'boss' });
      } else if (run.levelId === 'boss2') {
        this.scene.start('Prism', { levelId: 'boss2' });
      } else {
        this.scene.start('Game', { levelId: run.levelId || '1-1', respawn: true });
      }
    }
  };

  /* ======================= VITTORIA ======================= */
  G.VictoryScene = class VictoryScene extends Phaser.Scene {
    constructor() {
      super('Victory');
    }

    create() {
      G.bus.emit('ui:mode', 'menu');
      G.Audio.duck(false);
      G.Audio.sfx('victory');
      this.cameras.main.fadeIn(600, 0, 0, 0);

      const run = G.run;
      // Run completata: rimuovila dalle partite in corso.
      G.deleteSave(run.saveId);
      if (run.gems > G.settings.bestGems) {
        G.settings.bestGems = run.gems;
        G.saveSettings();
      }
      const elapsed = run.finishedAt ? run.finishedAt - run.startedAt : Date.now() - run.startedAt;
      const off = (G.WIDTH - 1280) / 2;
      const vx = 330 + off;

      G.buildBackdrop(this, { mode: 'title' });
      this.add.rectangle(0, 0, G.WIDTH, 720, 0x05030b, 0.32).setOrigin(0, 0).setDepth(-1);

      // portale e Gloo a sinistra
      const portal = this.add.image(vx, 706, 'portal').setOrigin(0.5, 1).setScale(1.3).setDepth(12);
      const ring = this.add.image(vx, 580, 'portal_ring').setScale(1.35).setAlpha(0.7).setDepth(13);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: ring, angle: 360, duration: 14000, repeat: -1 });
      const pglow = this.add.image(vx, 580, 'glow').setScale(3.2).setTint(0x9b8bff).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.3).setDepth(11);
      this.tweens.add({ targets: pglow, alpha: 0.5, duration: 1500, yoyo: true, repeat: -1 });

      const mascot = this.add.image(vx, 565, 'jelly_base').setScale(2.15).setDepth(14);
      this.tweens.add({ targets: mascot, y: 551, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const mglow = this.add.image(vx, 570, 'glow').setScale(2.4).setTint(0x6ff3ff).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.3).setDepth(12);
      this.tweens.add({ targets: mglow, alpha: 0.48, duration: 1400, yoyo: true, repeat: -1 });

      const title = this.add.text(G.CX, 120, 'OMNIA RESTORED', {
        fontFamily: G.font,
        fontSize: '54px',
        fontStyle: '800',
        color: '#eaffff',
        stroke: '#07101c',
        strokeThickness: 10
      }).setOrigin(0.5);
      title.setShadow(0, 0, '#7dffd8', 26, true, true);

      this.add
        .text(G.CX, 172, 'The Wardens fall. The Void Core sings again.', {
          fontFamily: G.font,
          fontSize: '17px',
          fontStyle: '600',
          color: '#bffcff'
        })
        .setOrigin(0.5)
        .setAlpha(0.9);

      G.UIKit.panel(this, 520 + off, 220, 480, 130, { radius: 20, alpha: 0.7, border: 0x7dffd8, borderAlpha: 0.35 });
      const rank = run.gems >= 90 ? 'S' : run.gems >= 70 ? 'A' : run.gems >= 45 ? 'B' : 'C';
      const rows = [
        ['VOID CRYSTALS', run.gems + ' / ' + G.MAX_GEMS, '#8ff6ff'],
        ['TIME', G.U.formatTime(elapsed), '#ffd27a'],
        ['RANK', rank + '  —  ' + (rank === 'S' ? 'VOID MASTER' : rank === 'A' ? 'STAR GAZER' : rank === 'B' ? 'WANDERER' : 'SURVIVOR'), '#ff9ae6']
      ];
      rows.forEach((r, i) => {
        const y = 250 + i * 36;
        this.add.text(560 + off, y, r[0], {
          fontFamily: G.font, fontSize: '12px', fontStyle: '800', color: '#9fb6d0'
        }).setOrigin(0, 0.5);
        this.add.text(960 + off, y, r[1], {
          fontFamily: G.font, fontSize: '18px', fontStyle: '800', color: r[2]
        }).setOrigin(1, 0.5);
      });

      // coriandoli
      const conf = this.add.particles(0, 0, 'spark', {
        x: { min: 0, max: G.WIDTH },
        y: -20,
        lifespan: { min: 3000, max: 6500 },
        speedX: { min: -50, max: 50 },
        speedY: { min: 40, max: 120 },
        scale: { start: 0.5, end: 0.1 },
        alpha: { start: 0.9, end: 0 },
        rotate: { min: 0, max: 360 },
        frequency: 90,
        tint: [0x7dffd8, 0xff9ae6, 0xffd27a, 0x8ff6ff, 0xc08bff],
        blendMode: 'ADD'
      });
      conf.setDepth(50);

      this.add
        .text(G.CX, 390, 'GLOO  —  Thank you for playing', {
          fontFamily: G.font, fontSize: '13px', fontStyle: '600', color: '#cfe8ff'
        })
        .setOrigin(0.5)
        .setAlpha(0.85);

      G.UIKit.button(this, {
        x: 770 + off, y: 468, w: 340, h: 54,
        label: 'PLAY AGAIN', sub: 'A new cosmic journey',
        color: 0x7dffd8, colorCss: '#7dffd8', fontSize: 21,
        onClick: () => this.playAgain()
      });

      G.UIKit.button(this, {
        x: 770 + off, y: 540, w: 340, h: 44,
        label: 'TITLE SCREEN',
        color: 0xb79cff, colorCss: '#b79cff', fontSize: 16,
        onClick: () => this.goTitle()
      });

      this.padStatus = this.add
        .text(G.CX, 610, '', {
          fontFamily: G.font, fontSize: '11px', fontStyle: '800', color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.8);
      this.lastPadLabel = '';
      this.padPrev = { a: false, b: false, start: false };
      const pad0 = G.pollGamepad();
      if (pad0) {
        this.padPrev.a = G.padButton(pad0, 0);
        this.padPrev.b = G.padButton(pad0, 1);
        this.padPrev.start = G.padButton(pad0, 9);
      }

      this.input.keyboard.on('keydown-ENTER', () => this.playAgain());
    }

    update() {
      const pad = G.pollGamepad();
      const label = G.gamepad.connected ? 'GAMEPAD: ' + G.gamepadLabel() + '  •  A / START = PLAY AGAIN  •  B = TITLE' : 'GAMEPAD: NOT CONNECTED';
      if (label !== this.lastPadLabel) {
        this.lastPadLabel = label;
        this.padStatus.setText(label);
        this.padStatus.setColor(G.gamepad.connected ? '#7dffd8' : '#8aa0c0');
      }
      if (!pad) return;
      const a = G.padButton(pad, 0);
      const b = G.padButton(pad, 1);
      const start = G.padButton(pad, 9);
      if ((a && !this.padPrev.a) || (start && !this.padPrev.start)) this.playAgain();
      else if (b && !this.padPrev.b) this.goTitle();
      this.padPrev.a = a;
      this.padPrev.b = b;
      this.padPrev.start = start;
    }

    playAgain() {
      G.Audio.init();
      G.Audio.sfx('click');
      G.run = G.newRun();
      G.run.saveId = G.newSaveId();
      G.run.createdAt = Date.now();
      G.saveRun();
      this.scene.start('Galaxy', { from: 'victory', focus: 'w1', fresh: true });
    }

    goTitle() {
      G.Audio.init();
      G.Audio.sfx('click');
      G.run = G.newRun();
      this.scene.start('Title');
    }
  };
})();
