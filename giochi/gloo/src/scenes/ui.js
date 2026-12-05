/* ==========================================================
   UIScene — HUD sovrapposto, sempre identico al concept:
   ritratto, vita, energia del volo, vite, cristalli, abilità,
   placca livello, barra boss, suggerimenti e banner.
   ========================================================== */
(function () {
  const G = window.GLOO;

  G.UIScene = class UIScene extends Phaser.Scene {
    constructor() {
      super('UI');
    }

    create() {
      this.formKey = '';
      this.lastLives = -999;
      this.lastGems = -999;
      this.hintTimer = null;
      this.toastTimer = null;
      this.bannerTimer = null;
      this.bossVisible = false;

      const D = 120;

      // pannello HUD
      const panel = this.add.graphics();
      panel.fillStyle(0x060b18, 0.6);
      panel.fillRoundedRect(16, 18, 352, 98, 22);
      panel.lineStyle(2, 0x9fe8ff, 0.22);
      panel.strokeRoundedRect(16, 18, 352, 98, 22);
      panel.setDepth(D);

      // alone ritratto
      this.portraitGlow = this.add.image(70, 66, 'glow');
      this.portraitGlow.setBlendMode(Phaser.BlendModes.ADD);
      this.portraitGlow.setTint(0x63dcff);
      this.portraitGlow.setAlpha(0.32);
      this.portraitGlow.setScale(0.82);
      this.portraitGlow.setDepth(D);
      this.tweens.add({
        targets: this.portraitGlow,
        alpha: 0.45,
        scale: 0.92,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.portrait = this.add.image(70, 66, 'portrait_base');
      this.portrait.setScale(0.9);
      this.portrait.setDepth(D + 1);

      this.bars = this.add.graphics();
      this.bars.setDepth(D + 1);

      // vite
      const mini = this.add.image(46, 138, 'mini_jelly');
      mini.setScale(0.78);
      mini.setDepth(D + 1);
      this.livesText = this.add.text(70, 136, '3x', {
        fontFamily: G.font,
        fontSize: '22px',
        fontStyle: '800',
        color: '#ffffff',
        stroke: '#060a16',
        strokeThickness: 4
      }).setDepth(D + 1);

      // cristalli
      const gem = this.add.image(44, 176, 'gem_icon');
      gem.setScale(0.85);
      gem.setDepth(D + 1);
      this.gemsText = this.add.text(68, 173, '0 / 100', {
        fontFamily: G.font,
        fontSize: '19px',
        fontStyle: '800',
        color: '#e9fbff',
        stroke: '#060a16',
        strokeThickness: 4
      }).setDepth(D + 1);

      // cornice abilità dorata
      const frame = this.add.graphics();
      frame.fillStyle(0x171208, 0.82);
      frame.fillRoundedRect(24, 204, 64, 64, 13);
      frame.lineStyle(3, 0xd8b45a, 0.95);
      frame.strokeRoundedRect(24, 204, 64, 64, 13);
      frame.lineStyle(1, 0xfff0b0, 0.5);
      frame.strokeRoundedRect(28.5, 208.5, 55, 55, 9);
      frame.setDepth(D + 1);

      this.abilityIcon = this.add.image(56, 236, 'icon_vacuum');
      this.abilityIcon.setDepth(D + 2);
      this.abilityIcon.setScale(0.98);

      this.abilityLabel = this.add.text(56, 275, 'JELLY', {
        fontFamily: G.font,
        fontSize: '10px',
        fontStyle: '800',
        color: '#ffd97a',
        stroke: '#060a16',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(D + 2);

      // munizioni boss
      this.seedIcon = this.add.image(96, 236, 'seed').setScale(1.15).setDepth(D + 2);
      this.seedText = this.add.text(110, 236, 'x0', {
        fontFamily: G.font, fontSize: '15px', fontStyle: '800', color: '#ffd27a',
        stroke: '#060a16', strokeThickness: 3
      }).setOrigin(0, 0.5).setDepth(D + 2);
      this.chargeIcon = this.add.image(96, 260, 'voidbolt').setScale(0.8).setDepth(D + 2);
      this.chargeText = this.add.text(110, 260, 'x0', {
        fontFamily: G.font, fontSize: '15px', fontStyle: '800', color: '#c08bff',
        stroke: '#060a16', strokeThickness: 3
      }).setOrigin(0, 0.5).setDepth(D + 2);
      this.seedIcon.setVisible(false);
      this.seedText.setVisible(false);
      this.chargeIcon.setVisible(false);
      this.chargeText.setVisible(false);

      // logo
      this.logo = this.add.image(G.CX, 4, 'logo');
      this.logo.setOrigin(0.5, 0);
      this.logo.setScale(0.9);
      this.logo.setDepth(D);
      this.logo.setAlpha(0.97);

      // placca livello
      const plate = this.add.graphics();
      plate.fillStyle(0x060b18, 0.64);
      plate.fillRoundedRect(G.WIDTH - 286, 16, 270, 54, 14);
      plate.lineStyle(2, 0x9fe8ff, 0.22);
      plate.strokeRoundedRect(G.WIDTH - 286, 16, 270, 54, 14);
      plate.setDepth(D);
      this.levelText = this.add.text(G.WIDTH - 151, 43, 'The Metallic Woods', {
        fontFamily: G.font,
        fontSize: '18px',
        fontStyle: '800',
        color: '#ffffff',
        stroke: '#050914',
        strokeThickness: 4,
        align: 'center'
      }).setOrigin(0.5).setDepth(D + 1);

      // pulsante pausa
      this.pauseG = this.add.graphics();
      const pauseX = G.WIDTH - 34;
      this.pauseG.fillStyle(0x060b18, 0.66);
      this.pauseG.fillCircle(pauseX, 94, 20);
      this.pauseG.lineStyle(2, 0x9fe8ff, 0.35);
      this.pauseG.strokeCircle(pauseX, 94, 20);
      this.pauseG.fillStyle(0xffffff, 0.85);
      this.pauseG.fillRoundedRect(pauseX - 6.5, 87, 4, 14, 2);
      this.pauseG.fillRoundedRect(pauseX + 2.5, 87, 4, 14, 2);
      this.pauseG.setDepth(D);
      const pauseZone = this.add.zone(pauseX, 94, 44, 44).setInteractive({ useHandCursor: true });
      pauseZone.setDepth(D + 1);
      pauseZone.on('pointerup', () => G.bus.emit('request-pause'));

      // barra boss
      this.bossGroup = this.add.container(0, 0).setDepth(D + 2).setVisible(false);
      this.bossName = this.add.text(G.CX, 158, 'IRON BARK', {
        fontFamily: G.font,
        fontSize: '20px',
        fontStyle: '800',
        color: '#ffb37a',
        stroke: '#0a0510',
        strokeThickness: 5
      }).setOrigin(0.5);
      this.bossPhase = this.add.text(G.CX + 260, 206, '', {
        fontFamily: G.font,
        fontSize: '11px',
        fontStyle: '800',
        color: '#ffd9b0'
      }).setOrigin(1, 0.5);
      this.bossBars = this.add.graphics();
      this.bossGroup.add([this.bossBars, this.bossName, this.bossPhase]);

      // banner livello
      this.bannerGroup = this.add.container(0, 0).setDepth(D + 3).setAlpha(0);
      const bTitle = this.add.text(G.CX, 682, 'The Metallic Woods', {
        fontFamily: G.font,
        fontSize: '28px',
        fontStyle: '800',
        color: '#ffffff',
        stroke: '#050914',
        strokeThickness: 6
      }).setOrigin(0.5);
      const bSub = this.add.text(G.CX, 706, 'WORLD 1 — ACT 1', {
        fontFamily: G.font,
        fontSize: '12px',
        fontStyle: '800',
        color: '#9fe8ff'
      }).setOrigin(0.5);
      this.bannerGroup.add([bTitle, bSub]);
      this.bannerTitle = bTitle;
      this.bannerSub = bSub;

      // hint
      this.hintBaseY = G.showTouch() ? 330 : 636;
      this.hintGroup = this.add.container(G.CX, this.hintBaseY).setDepth(D + 4).setAlpha(0);
      const hintBg = this.add.graphics();
      hintBg.fillStyle(0x050a15, 0.78);
      hintBg.fillRoundedRect(-348, -25, 696, 50, 14);
      hintBg.lineStyle(2, 0x9fe8ff, 0.28);
      hintBg.strokeRoundedRect(-348, -25, 696, 50, 14);
      this.hintText = this.add.text(0, 0, '', {
        fontFamily: G.font,
        fontSize: '14px',
        fontStyle: '600',
        color: '#eaf7ff',
        align: 'center',
        wordWrap: { width: 640 }
      }).setOrigin(0.5);
      this.hintGroup.add([hintBg, this.hintText]);

      // toast forma
      this.toastGroup = this.add.container(G.CX, 244).setDepth(D + 4).setAlpha(0);
      const toastBg = this.add.graphics();
      toastBg.fillStyle(0x050a15, 0.9);
      toastBg.fillRoundedRect(-230, -34, 460, 68, 16);
      toastBg.lineStyle(2, 0x8ff6ff, 0.4);
      toastBg.strokeRoundedRect(-230, -34, 460, 68, 16);
      this.toastTitle = this.add.text(0, -10, '', {
        fontFamily: G.font,
        fontSize: '20px',
        fontStyle: '800',
        color: '#8ff6ff',
        stroke: '#050914',
        strokeThickness: 4
      }).setOrigin(0.5);
      this.toastSub = this.add.text(0, 16, '', {
        fontFamily: G.font,
        fontSize: '12px',
        fontStyle: '600',
        color: '#d6edff'
      }).setOrigin(0.5);
      this.toastGroup.add([toastBg, this.toastTitle, this.toastSub]);

      // flash danno
      this.damageVignette = this.add.image(0, 0, 'vignette');
      this.damageVignette.setOrigin(0, 0);
      this.damageVignette.setDisplaySize(G.WIDTH, 720);
      this.damageVignette.setDepth(90);
      this.damageVignette.setAlpha(0);

      // listeners
      this.handlers = {
        hint: (txt) => this.showHint(txt),
        toast: (data) => this.showToast(data),
        start: (data) => this.onLevelStart(data),
        clear: (name) => this.onLevelClear(name),
        damage: () => this.onDamage(),
        swallow: () => this.onSwallow(),
        pad: (data) => this.onGamepad(data)
      };
      G.bus.on('hint', this.handlers.hint);
      G.bus.on('toast', this.handlers.toast);
      G.bus.on('level:start', this.handlers.start);
      G.bus.on('level:clear', this.handlers.clear);
      G.bus.on('player:damage', this.handlers.damage);
      G.bus.on('hud:swallow', this.handlers.swallow);
      G.bus.on('gamepad:changed', this.handlers.pad);

      this.events.once('shutdown', () => {
        G.bus.off('hint', this.handlers.hint);
        G.bus.off('toast', this.handlers.toast);
        G.bus.off('level:start', this.handlers.start);
        G.bus.off('level:clear', this.handlers.clear);
        G.bus.off('player:damage', this.handlers.damage);
        G.bus.off('hud:swallow', this.handlers.swallow);
        G.bus.off('gamepad:changed', this.handlers.pad);
      });

      this.refreshForm(true);
    }

    update(time) {
      const run = G.run;
      if (!run) return;
      if (run.form !== this.formKey) this.refreshForm();

      if (run.lives !== this.lastLives) {
        this.lastLives = run.lives;
        this.livesText.setText(Math.max(0, run.lives) + 'x');
      }

      if (run.gems !== this.lastGems) {
        this.lastGems = run.gems;
        this.gemsText.setText(run.gems + ' / ' + G.MAX_GEMS);
      }

      this.drawBars(run);

      const seeds = run.ammo || 0;
      const charges = run.charges || 0;
      this.seedIcon.setVisible(seeds > 0);
      this.seedText.setVisible(seeds > 0);
      this.chargeIcon.setVisible(charges > 0);
      this.chargeText.setVisible(charges > 0);
      if (seeds > 0) this.seedText.setText('x' + seeds);
      if (charges > 0) this.chargeText.setText('x' + charges);

      this.updateBoss(run);

      if (run.hp <= 30 && run.hp > 0) {
        this.damageVignette.setAlpha(0.1 + Math.sin(time * 0.006) * 0.06);
      } else if (this.damageVignette.alpha < 0.15) {
        this.damageVignette.setAlpha(0);
      }
    }

    drawBars(run) {
      const g = this.bars;
      g.clear();
      const hpRatio = Phaser.Math.Clamp((run.hp || 0) / (run.hpMax || 100), 0, 1);
      const energy = Phaser.Math.Clamp(
        (run.energy === undefined ? 100 : run.energy) / (run.energyMax || 100),
        0,
        1
      );

      // vita
      g.fillStyle(0x08111f, 0.95);
      g.fillRoundedRect(114, 36, 226, 24, 8);
      g.lineStyle(1, 0x35506b, 0.9);
      g.strokeRoundedRect(114, 36, 226, 24, 8);
      let hpColor = 0x7be86a;
      if (hpRatio <= 0.55) hpColor = 0xffd75e;
      if (hpRatio <= 0.28) hpColor = 0xff5f7a;
      if (hpRatio > 0) {
        g.fillStyle(hpColor, 1);
        g.fillRoundedRect(116, 38, Math.max(4, 222 * hpRatio), 20, 7);
        g.fillStyle(0xffffff, 0.28);
        g.fillRoundedRect(118, 40, Math.max(2, 216 * hpRatio), 4, 2);
        g.fillStyle(hpColor, 0.28);
        g.fillRoundedRect(118, 40, Math.max(2, 220 * hpRatio), 8, 3);
      }

      // energia volo
      g.fillStyle(0x08111f, 0.95);
      g.fillRoundedRect(114, 68, 190, 12, 5);
      g.lineStyle(1, 0x5b3150, 0.9);
      g.strokeRoundedRect(114, 68, 190, 12, 5);
      if (energy > 0) {
        g.fillStyle(0xff6fc4, 1);
        g.fillRoundedRect(116, 70, Math.max(3, 186 * energy), 8, 4);
        g.fillStyle(0xffd0ec, 0.45);
        g.fillRoundedRect(118, 71, Math.max(2, 182 * energy), 2, 1);
      }
      // piccola etichetta
      g.fillStyle(0xffffff, 0.22);
      g.fillCircle(314, 74, 3);
    }

    refreshForm(force) {
      const run = G.run || {};
      const key = run.form || 'base';
      if (!force && key === this.formKey) return;
      this.formKey = key;
      const def = G.FORMS[key] || G.FORMS.base;
      this.portrait.setTexture('portrait_' + key);
      this.portraitGlow.setTint(def.color);
      this.abilityIcon.setTexture(def.icon);
      this.abilityLabel.setText(def.name.toUpperCase());
      this.abilityLabel.setColor(def.css);
      this.tweens.add({
        targets: [this.portrait, this.abilityIcon],
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 120,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
    }

    updateBoss(run) {
      const b = run.boss;
      const on = !!(b && b.active);
      if (on !== this.bossVisible) {
        this.bossVisible = on;
        this.bossGroup.setVisible(on);
      }
      if (!on) return;
      const ratio = Phaser.Math.Clamp(b.hp / b.max, 0, 1);
      const g = this.bossBars;
      g.clear();
      // pannello
      const bx = G.CX - 268;
      g.fillStyle(0x060406, 0.72);
      g.fillRoundedRect(bx, 168, 536, 30, 10);
      g.lineStyle(2, 0xff8a3d, 0.35);
      g.strokeRoundedRect(bx, 168, 536, 30, 10);
      g.fillStyle(0x2a0d0a, 1);
      g.fillRoundedRect(bx + 4, 172, 528, 22, 8);
      g.fillStyle(0xff5f2c, 1);
      g.fillRoundedRect(bx + 6, 174, Math.max(4, 524 * ratio), 18, 7);
      g.fillStyle(0xffb347, 0.55);
      g.fillRoundedRect(bx + 8, 175, Math.max(2, 518 * ratio), 5, 3);
      // tacche
      g.fillStyle(0x060406, 0.6);
      for (let i = 1; i < 8; i++) g.fillRect(bx + 4 + (528 / 8) * i, 172, 2, 22);

      this.bossName.setText(b.name || 'IRON BARK');
      let phaseTxt = 'PHASE ' + (b.phase || 1);
      if (b.phase === 2) phaseTxt += '  •  SHIELD ' + b.shield + '/3';
      if (b.phase === 3) phaseTxt = 'PHASE 3  •  EXPOSED';
      this.bossPhase.setText(phaseTxt);
    }

    onLevelStart(data) {
      if (!data) return;
      this.levelText.setText(data.name || 'The Metallic Woods');
      this.bannerTitle.setText(data.name || 'The Metallic Woods');
      this.bannerSub.setText((data.subtitle || '').toUpperCase());
      this.bannerGroup.setAlpha(0);
      this.tweens.killTweensOf(this.bannerGroup);
      this.tweens.add({
        targets: this.bannerGroup,
        alpha: 1,
        y: 0,
        duration: 420,
        ease: 'Quad.easeOut'
      });
      if (this.bannerTimer) this.bannerTimer.remove();
      this.bannerTimer = this.time.delayedCall(2600, () => {
        this.tweens.add({ targets: this.bannerGroup, alpha: 0, duration: 500 });
      });
      // nuova area: nasconde boss bar finché non serve
      if (!G.run.boss) {
        this.bossVisible = false;
        this.bossGroup.setVisible(false);
      }
    }

    onLevelClear(name) {
      this.bannerTitle.setText('STAGE CLEAR');
      this.bannerSub.setText((name || '').toUpperCase());
      this.bannerGroup.setAlpha(0);
      this.tweens.killTweensOf(this.bannerGroup);
      this.tweens.add({ targets: this.bannerGroup, alpha: 1, duration: 300 });
      if (this.bannerTimer) this.bannerTimer.remove();
      this.bannerTimer = this.time.delayedCall(2400, () => {
        this.tweens.add({ targets: this.bannerGroup, alpha: 0, duration: 400 });
      });
    }

    showHint(text) {
      if (!text) return;
      this.hintText.setText(text);
      this.hintGroup.setAlpha(0);
      this.hintGroup.y = this.hintBaseY + 12;
      this.tweens.killTweensOf(this.hintGroup);
      this.tweens.add({
        targets: this.hintGroup,
        alpha: 1,
        y: this.hintBaseY,
        duration: 240,
        ease: 'Quad.easeOut'
      });
      if (this.hintTimer) this.hintTimer.remove();
      this.hintTimer = this.time.delayedCall(6500, () => {
        this.tweens.add({ targets: this.hintGroup, alpha: 0, duration: 420 });
      });
    }

    showToast(data) {
      if (!data) return;
      this.toastTitle.setText(data.title || '');
      this.toastTitle.setColor(data.color || '#8ff6ff');
      this.toastSub.setText(data.sub || '');
      this.toastGroup.setAlpha(0);
      this.toastGroup.y = 234;
      this.tweens.killTweensOf(this.toastGroup);
      this.tweens.add({
        targets: this.toastGroup,
        alpha: 1,
        y: 244,
        duration: 240,
        ease: 'Quad.easeOut'
      });
      if (this.toastTimer) this.toastTimer.remove();
      this.toastTimer = this.time.delayedCall(2400, () => {
        this.tweens.add({ targets: this.toastGroup, alpha: 0, duration: 350 });
      });
    }

    onDamage() {
      this.damageVignette.setAlpha(0.85);
      this.tweens.killTweensOf(this.damageVignette);
      this.tweens.add({ targets: this.damageVignette, alpha: 0, duration: 420, ease: 'Quad.easeOut' });
      this.cameras.main.shake(60, 0.002);
    }

    onSwallow() {
      this.tweens.add({
        targets: this.portrait,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 100,
        yoyo: true
      });
    }

    onGamepad(data) {
      if (!data) return;
      if (data.connected) {
        this.showToast({
          title: 'GAMEPAD CONNECTED',
          sub: G.gamepadLabel() + '  •  A jump · X action · B eject',
          color: '#7dffd8'
        });
      } else {
        this.showToast({
          title: 'GAMEPAD DISCONNECTED',
          sub: 'Keyboard and touch controls remain active',
          color: '#ff8aa8'
        });
      }
    }
  };
})();
