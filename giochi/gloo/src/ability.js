/* ==========================================================
   AbilityManager — il cuore modulare delle mutazioni.
   Ogni forma ha un handler dedicato; aggiungerne una significa
   aggiungere un caso e una voce in GLOO.FORMS.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  /* ---------- PFX: piccoli aiuti per gli effetti PixelLab dei poteri ----------
     Tutto passa da G.VFX (src/vfx.js). Se un effetto manca, ogni funzione
     restituisce null e il potere usa i vecchi effetti procedurali. */
  const PFX = (G.PFX = {
    ok(code, name) {
      return !!(G.VFX && G.VFX.has(code, name));
    },
    // piedi del giocatore = ancora delle clip
    feet(p) {
      return { x: p.x, y: p.y + 34 * (p.scaleY || 1) };
    },
    play(scene, code, name, x, y, opts) {
      if (!PFX.ok(code, name)) return null;
      return G.VFX.play(scene, code, name, x, y, opts);
    },
    // behind + front intorno al giocatore, sui piedi, girati come lui
    around(scene, code, p, opts) {
      if (!PFX.ok(code)) return [];
      const f = PFX.feet(p);
      // sync: behind e front partono con il ritardo che avevano nell'effetto intero
      const o = Object.assign({ x: f.x, y: f.y, flip: p.facing < 0, sync: true }, opts || {});
      if (o.follow) o.dy = (o.dy || 0) + 34 * (p.scaleY || 1);
      return G.VFX.around(scene, code, p, o);
    },
    data(code, name) {
      const d = G.VFX_DATA && G.VFX_DATA[code];
      return d ? { d, c: d.clips[name] } : null;
    },
    // fotogrammi di una clip [{key, frame}]
    frames(code, name) {
      const r = PFX.data(code, name);
      if (!r || !r.c) return [];
      const out = [];
      r.c.s.forEach((sh, i) => {
        for (let f = 0; f < sh[1]; f++) out.push({ key: 'vfx_' + code + '_' + name + '_' + i, frame: f });
      });
      return out;
    },
    // animazione con solo una parte dei fotogrammi (per i cicli "fermi")
    rangeAnim(scene, code, name, from, to) {
      const key = 'vfx:' + code + ':' + name + ':' + from + '-' + to;
      if (!scene.anims.exists(key)) {
        const r = PFX.data(code, name);
        const fr = PFX.frames(code, name).slice(from, to + 1);
        if (!r || !fr.length) return null;
        scene.anims.create({ key, frames: fr, frameRate: r.d.fps, repeat: -1 });
      }
      return key;
    },
    // fa ripartire una clip già avviata da un fotogramma (salta l'inizio)
    startAt(spr, code, name, frame) {
      const r = PFX.data(code, name);
      if (!spr || !spr.active || !r) return spr;
      spr.play({ key: 'vfx:' + code + ':' + name, startFrame: frame, repeat: 0, frameRate: r.d.fps });
      return spr;
    },
    // un'immagine (un fotogramma) che segue un oggetto e sparisce con lui
    stick(scene, img, target, opts) {
      opts = opts || {};
      const upd = () => {
        if (!img.active) return;
        if (!target.active) {
          img.destroy();
          return;
        }
        img.setPosition(Math.round(target.x + (opts.dx || 0)), Math.round(target.y + (opts.dy || 0)));
        if (opts.rotate) img.setRotation(target.rotation);
      };
      scene.events.on('update', upd);
      img.once('destroy', () => scene.events && scene.events.off('update', upd));
      upd();
      return img;
    }
  });

  G.AbilityManager = class AbilityManager {
    constructor(player) {
      this.player = player;
      this.scene = player.scene;
      this.formKey = 'base';
      this.form = G.FORMS.base;
      this.cooldown = {
        spiky: 0, pyro: 0, spark: 0, heavy: 0, blade: 0, eject: 0, magma: 0,
        tempest: 0, time: 0, blast: 0, frost: 0, laser: 0, mine: 0, shield: 0,
        wind: 0, chain: 0, meteor: 0, blink: 0, song: 0, venom: 0
      };
      this.dashTime = 0;
      this.dashHits = new Set();
      this.blade = null;
      this.afterimageTimer = 0;
      this.seeds = 0;
      this.voidCharges = 0;
      this.lastToast = 0;
      this._fusionPending = null;
    }

    setForm(key, opts) {
      if (!G.FORMS[key]) return;
      opts = opts || {};
      const prev = this.formKey;
      let fused = false;
      const now = Date.now();
      // Doppia ingestione a tempo: se l'ultima forma ingoiata è compatibile
      // con questa, la fusione avviene subito senza altare.
      if (
        opts.fromSwallow &&
        this._fusionPending &&
        now - this._fusionPending.at <= 6000
      ) {
        const recipe = G.FUSIONS.filter(
          (f) =>
            f.forms.indexOf(this._fusionPending.key) >= 0 &&
            f.forms.indexOf(key) >= 0
        )[0];
        if (recipe) {
          key = recipe.id;
          fused = true;
          this._fusionPending = null;
        }
      }
      if (opts.fromSwallow && !fused && G.FORMS[key] && !G.FORMS[key].fusion) {
        const canFuse = G.FUSIONS.some((f) => f.forms.indexOf(key) >= 0);
        this._fusionPending = canFuse ? { key: key, at: now } : null;
      }
      G.markCodex('form_' + key);
      this.formKey = key;
      this.form = G.FORMS[key];
      const p = this.player;

      p.setTexture('jelly_' + key);
      p.body.setGravityY((this.form.gravity - 1) * G.GRAVITY);
      p.body.setMaxVelocity(this.form.speed, 900);
      p.dashing = false;
      p.pounding = false;
      p.body.setAllowGravity(true);
      this.dashTime = 0;
      if (this.formKey !== 'spiky' && this.formKey !== 'magma') p.wallSliding = false;

      G.run.form = key;
      if (!opts.silent) {
        if (p.growHead) p.growHead();
        G.Audio.sfx('form');
        this.scene.sparkleBurst(p.x, p.y, this.form.color, 18);
        G.bus.emit('toast', {
          title: this.form.title,
          sub: this.form.desc,
          color: this.form.css
        });
        this.scene.cameras.main.flash(120, 120, 220, 255, false);
      }
      if (fused) {
        G.Audio.sfx('checkpoint');
        this.scene.ringFX(p.x, p.y, 120, this.form.color, 520);
        this.scene.sparkleBurst(p.x, p.y, this.form.color, 30);
        this.scene.cameras.main.flash(180, 255, 230, 160, false);
        G.bus.emit('toast', {
          title: 'FUSION!',
          sub: this.form.title + ' · ' + G.L('Double swallow'),
          color: this.form.css
        });
        G.bus.emit('ui:fusion-ready', key);
      } else if (opts.fromSwallow && this._fusionPending) {
        this.scene.time.delayedCall(520, () => {
          G.bus.emit('toast', {
            title: 'FUSION WINDOW',
            sub: 'Swallow the matching form within 6s',
            color: '#ffd166'
          });
        });
      }
      if (prev !== key) {
        this.scene.time.delayedCall(60, () => G.bus.emit('hud:form', key));
      }
    }

    clearPower() {
      if (this.formKey !== 'base') this.setForm('base', { silent: true });
    }

    update(dt) {
      const p = this.player;
      for (const k in this.cooldown) {
        if (this.cooldown[k] > 0) this.cooldown[k] = Math.max(0, this.cooldown[k] - dt);
      }

      if (p.dashing) {
        this.dashTime -= dt;
        this.afterimageTimer -= dt;
        if (this.afterimageTimer <= 0) {
          this.afterimageTimer = 0.035;
          this.spawnAfterimage();
        }
        this.scene.breakFragileNear(p.x + p.facing * 30, p.y, 46);
        if (this.formKey === 'magma') {
          this.fireTick = (this.fireTick || 0) - dt;
          let tick = false;
          if (this.fireTick <= 0) {
            tick = true;
            this.fireTick = 0.05;
            if (this.scene.burnBramblesNear) this.scene.burnBramblesNear(p.x, p.y, 70);
          }
          // A terra le fiamme le disegna la scia PixelLab (dashFx); in aria
          // restano le vecchie fiammelle.
          if (tick && !(this.magmaTrail && PFX.ok('p06', 'trailfire'))) {
            const fx = this.scene.add.image(p.x - p.facing * 18, p.y + 12, 'fireball');
            fx.setTint(0xff7a3c);
            fx.setScale(0.55);
            fx.setDepth(G.DEPTH.FX);
            fx.setBlendMode(Phaser.BlendModes.ADD);
            this.scene.tweens.add({
              targets: fx,
              alpha: 0,
              scale: 0.15,
              duration: 260,
              onComplete: () => fx.destroy()
            });
          }
        }
        if (this.scene.enemies) {
          for (const e of this.scene.enemies) {
            if (!e || !e.active || e.dead || this.dashHits.has(e)) continue;
            const dx = (e.x - p.x) * p.facing;
            if (dx > -20 && dx < 62 && Math.abs(e.y - p.y) < 46) {
              this.dashHits.add(e);
              e.hit(26, p.x);
              this.scene.burstAt(e.x, e.y, 'spark', 4, this.form.color);
            }
          }
        }
        if (this.dashTime <= 0) this.endDash();
      }
    }

    spawnAfterimage() {
      const p = this.player;
      const tex = p.texture && p.texture.key;
      if (!tex || !this.scene.textures.exists(tex)) return;
      const ghost = this.scene.add.image(p.x, p.y, tex);
      ghost.setDepth(G.DEPTH.PLAYER - 1);
      ghost.setFlipX(p.flipX);
      ghost.setTint(this.form.color);
      ghost.setAlpha(0.5);
      ghost.setScale(p.scaleX, p.scaleY);
      this.scene.tweens.add({
        targets: ghost,
        alpha: 0,
        scaleX: p.scaleX * 1.25,
        scaleY: p.scaleY * 1.25,
        duration: 220,
        ease: 'Quad.easeOut',
        onComplete: () => ghost.destroy()
      });
    }

    actionPressed(input) {
      const p = this.player;
      if (!p || p.dead || this.scene.finished) return;
      switch (this.formKey) {
        case 'spiky':
          this.dash(false);
          break;
        case 'pyro':
          this.fire();
          break;
        case 'spark':
          this.spark();
          break;
        case 'heavy':
          this.pound();
          break;
        case 'blade':
          this.throwBlade();
          break;
        case 'magma':
          this.dash(true);
          break;
        case 'tempest':
          this.stormBlade();
          break;
        case 'time':
          this.timeSlow();
          break;
        case 'blast':
          this.bomb();
          break;
        case 'frost':
          this.frost();
          break;
        case 'laser':
          this.laser();
          break;
        case 'mine':
          this.mine();
          break;
        case 'shield':
          this.shield();
          break;
        case 'wind':
          this.gale();
          break;
        case 'chain':
          this.chain();
          break;
        case 'meteor':
          this.meteor();
          break;
        case 'blink':
          this.blink();
          break;
        case 'song':
          this.song();
          break;
        case 'venom':
          this.venom();
          break;
        default:
          break;
      }
    }

    /* ---------------- SPIKE: dash + muri ---------------- */
    dash(isMagma) {
      const cd = isMagma ? 'magma' : 'spiky';
      if (this.cooldown[cd] > 0 || this.player.dashing || this.player.pounding) return;
      const p = this.player;
      this.cooldown[cd] = 0.62;
      this.dashTime = 0.2;
      this.dashHits.clear();
      p.dashing = true;
      p.invuln = Math.max(p.invuln, 0.34);
      p.body.setAllowGravity(false);
      p.body.setMaxVelocity(820, 900);
      p.setVelocityX(p.facing * 780);
      p.setVelocityY(0);
      p.squash = -0.6;
      G.Audio.sfx('dash');
      this.scene.cameras.main.shake(90, 0.0025);
      this.dashFx(isMagma);
    }

    /* Effetti PixelLab dello scatto (p01 Spike, p06 Magma). Lo scatto vero è
       più lungo di quello disegnato: si usano solo i pezzi fermi. */
    dashFx(isMagma) {
      const p = this.player;
      const s = this.scene;
      const f = PFX.feet(p);
      const flip = p.facing < 0;
      const code = isMagma ? 'p06' : 'p01';
      this.dashFxCode = code;
      // durante lo scatto la gravità è spenta e onGround non è affidabile
      this.dashOnGround = !!p.onGround;
      PFX.play(s, code, 'dust_kick', f.x, f.y, { flip, depth: G.DEPTH.PLAYER - 0.5 });
      if (isMagma) {
        // scia di fuoco a terra lungo il percorso (due pezzi in fila)
        this.magmaTrail = this.dashOnGround;
        if (this.magmaTrail) {
          PFX.play(s, 'p06', 'trailfire', f.x, f.y, { flip, depth: G.DEPTH.PLAYER - 0.5 });
          PFX.play(s, 'p06', 'trailfire', f.x + p.facing * 80, f.y, { flip, depth: G.DEPTH.PLAYER - 0.5, delay: 90 });
        }
      } else {
        // aculei viola che volano davanti a Gloo mentre scatta
        PFX.play(s, 'p01', 'rest', 0, 0, { flip, follow: p, dy: 34 * p.scaleY, dx: 40, noMoves: true, depth: G.DEPTH.PLAYER + 0.5 });
      }
    }

    endDash() {
      const p = this.player;
      if (this.dashFxCode === 'p01' && this.dashOnGround) {
        const f = PFX.feet(p);
        PFX.play(this.scene, 'p01', 'skid', f.x, f.y, { flip: p.facing < 0, dx: -62, depth: G.DEPTH.PLAYER - 0.5 });
      }
      this.dashFxCode = null;
      p.dashing = false;
      p.body.setAllowGravity(true);
      p.body.setMaxVelocity(this.form.speed, 900);
      if (p.body.velocity.x && Math.sign(p.body.velocity.x) === p.facing) {
        p.setVelocityX(p.body.velocity.x * 0.35);
      }
      this.dashTime = 0;
    }

    /* ---------------- PYRO: palla di fuoco ---------------- */
    fire() {
      if (this.cooldown.pyro > 0) return;
      const p = this.player;
      this.cooldown.pyro = 0.3;
      const mx = p.x + p.facing * 24;
      const my = p.y - 2;
      const fx = PFX.ok('p02', 'fire_bolt');
      this.scene.spawnPlayerProjectile({
        texture: 'fireball',
        x: mx,
        y: my,
        vx: p.facing * 660,
        vy: 0,
        damage: 30,
        kind: 'fire',
        life: 1.15,
        scale: 1.1,
        spin: 0,
        // la palla PixelLab ha già la sua coda di fuoco: niente scia vecchia
        trail: fx ? undefined : 'fireball',
        fx: { code: 'p02', fly: 'fire_bolt', impact: 'fire_blast' }
      });
      G.Audio.sfx('fire');
      p.squash = -0.25;
      if (fx) {
        const f = PFX.feet(p);
        PFX.play(this.scene, 'p02', 'muzzle_flash', f.x, f.y, { flip: p.facing < 0, dy: -8 });
      } else {
        this.scene.sparkleBurst(mx, my, 0xff9a4d, 8);
      }
    }

    /* ---------------- SPARK: campo magnetico ---------------- */
    spark() {
      if (this.cooldown.spark > 0) return;
      this.cooldown.spark = 0.95;
      const p = this.player;
      // p03: anelli e scariche PixelLab al posto dell'anello procedurale
      const fx = PFX.around(this.scene, 'p03', p).length > 0;
      this.scene.sparkBurst(p.x, p.y, 150, 26, fx);
      this.scene.openMagGates(p.x, p.y, 240);
      this.scene.attractCrystals(p.x, p.y, 260, 1.6);
      G.Audio.sfx('spark');
      this.scene.cameras.main.flash(100, 255, 220, 120, false);
      p.squash = 0.25;
    }

    /* ---------------- HEAVY: ground pound ---------------- */
    pound() {
      if (this.cooldown.heavy > 0) return;
      const p = this.player;
      this.cooldown.heavy = 0.75;
      if (!p.onGround) {
        p.pounding = true;
        p.body.setAllowGravity(true);
        p.body.setGravityY((this.form.gravity - 1) * G.GRAVITY + 900);
        p.setVelocityY(920);
        p.setVelocityX(p.body.velocity.x * 0.25);
        p.squash = 0.4;
        G.Audio.sfx('dash');
      } else {
        // piccolo slam a terra, utile per i pulsanti
        const fx = PFX.around(this.scene, 'p04', p).length > 0;
        this.scene.shockwave(p.x, p.y + 20, 120, 16, fx);
        this.scene.triggerHeavySwitch(p.x, p.y, 130);
        this.scene.breakFragileNear(p.x, p.y + 10, 100);
        G.Audio.sfx('pound');
        this.scene.cameras.main.shake(180, 0.006);
        p.squash = 0.7;
      }
    }

    onLand(wasPounding) {
      const p = this.player;
      if (!wasPounding) return;
      p.pounding = false;
      p.body.setGravityY((this.form.gravity - 1) * G.GRAVITY);
      // p04: polvere, crepe e detriti PixelLab al posto di anello e scintille
      const fx = PFX.around(this.scene, 'p04', p).length > 0;
      this.scene.shockwave(p.x, p.y + 20, 170, 36, fx);
      this.scene.triggerHeavySwitch(p.x, p.y, 160);
      this.scene.breakFragileNear(p.x, p.y + 12, 132);
      G.Audio.sfx('pound');
      this.scene.cameras.main.shake(260, 0.009);
      if (!fx) this.scene.sparkleBurst(p.x, p.y + 18, 0xffb066, 22);
    }

    /* ---------------- BLADE: boomerang ---------------- */
    throwBlade() {
      if (this.cooldown.blade > 0 || this.blade) return;
      const p = this.player;
      const storm = this.formKey === 'tempest';
      this.cooldown.blade = 0.55;
      const proj = this.scene.spawnPlayerProjectile({
        texture: 'blade_proj',
        x: p.x + p.facing * 22,
        y: p.y - 2,
        vx: p.facing * 560,
        vy: 0,
        damage: 22,
        kind: 'blade',
        life: 2.2,
        scale: 1.1,
        spin: 0,
        pierce: true,
        tint: storm ? this.form.color : undefined,
        // p05: la sega che gira; nella forma Tempest ci girano attorno le
        // scariche di p07. L'impatto parte sui nemici colpiti (fx.hit).
        fx: storm
          ? { code: 'p05', fly: 'rest', flyOpts: { tint: 0xd8fff4 }, extra: [['p07', 'lightning_arcs']], hit: ['p07', 'zap_hit'] }
          : { code: 'p05', fly: 'rest', hit: ['p05', 'spark_burst'] }
      });
      if (!storm) {
        const f = PFX.feet(p);
        PFX.play(this.scene, 'p05', 'swing_slash', f.x, f.y, { flip: p.facing < 0, depth: G.DEPTH.PLAYER + 0.5 });
      }
      if (proj) {
        proj.bladeTimer = 0;
        proj.bladePhase = 'out';
        proj.stormTick = 0;
        this.blade = proj;
        proj.updateFn = (spr, dt) => {
          spr.bladeTimer += dt;
          spr.rotation += 16 * dt;
          if (storm && this.scene.sparkBurst) {
            spr.stormTick += dt;
            if (spr.stormTick > 0.16) {
              spr.stormTick = 0;
              // le scariche attaccate alla lama (p07) sostituiscono l'anellino
              this.scene.sparkBurst(spr.x, spr.y, 46, 2, !!spr.fx);
              if (this.scene.openMagGates) this.scene.openMagGates(spr.x, spr.y, 120);
            }
          }
          if (spr.bladePhase === 'out' && spr.bladeTimer > 0.34) {
            spr.bladePhase = 'back';
            G.Audio.sfx('blade');
          }
          if (spr.bladePhase === 'back' && p && p.active) {
            const dx = p.x - spr.x;
            const dy = p.y - 4 - spr.y;
            const d = Math.hypot(dx, dy) || 1;
            const speed = 780;
            spr.setVelocity((dx / d) * speed, (dy / d) * speed);
            if (d < 38 && spr.bladeTimer > 0.45) {
              if (this.blade === spr) this.blade = null;
              spr.fxNoImpact = true;
              spr.destroy();
              this.cooldown.blade = 0.12;
            }
          }
        };
      }
      G.Audio.sfx('blade');
    }

    stormBlade() {
      if (this.cooldown.tempest > 0 || this.cooldown.blade > 0 || this.blade) return;
      const p = this.player;
      this.cooldown.tempest = 0.8;
      this.throwBlade();
      // p07: anelli di vento sul corpo + fendente che parte in avanti
      const f = PFX.feet(p);
      const flip = p.facing < 0;
      const fx = !!PFX.play(this.scene, 'p07', 'rest', f.x, f.y, { flip, depth: G.DEPTH.PLAYER - 0.5 });
      PFX.play(this.scene, 'p07', 'wave_slash', f.x, f.y, { flip, depth: G.DEPTH.PLAYER + 0.5 });
      PFX.play(this.scene, 'p07', 'wind_gusts', f.x, f.y, { flip, sync: true, depth: G.DEPTH.PLAYER - 0.5 });
      if (this.scene.sparkBurst) this.scene.sparkBurst(p.x, p.y, 150, 20, fx);
      if (this.scene.openMagGates) this.scene.openMagGates(p.x, p.y, 230);
      if (this.scene.attractCrystals) this.scene.attractCrystals(p.x, p.y, 250, 1.2);
      G.Audio.sfx('spark');
      p.squash = 0.2;
    }

    /* ---------------- CHRONO: rallenta il tempo ---------------- */
    timeSlow() {
      if (this.cooldown.time > 0 || this.player.dead) return;
      this.cooldown.time = 8.5;
      const p = this.player;
      const scene = this.scene;
      scene.timeSlow = Math.max(scene.timeSlow || 0, 3.4);
      // p08: orologio e anelli PixelLab che seguono Gloo
      if (!PFX.around(scene, 'p08', p, { follow: p }).length) {
        scene.ringFX(p.x, p.y, 170, 0x9fe8ff, 620);
        scene.sparkleBurst(p.x, p.y, 0xd8ffff, 22);
      }
      scene.cameras.main.flash(140, 160, 240, 255, false);
      // velo azzurro a schermo
      if (scene.timeSlowVeil && scene.timeSlowVeil.active) scene.timeSlowVeil.destroy();
      const veil = scene.add
        .rectangle(0, 0, G.WIDTH, 720, 0x9fe8ff, 0.07)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(G.DEPTH.FRONT)
        .setBlendMode(Phaser.BlendModes.ADD);
      scene.timeSlowVeil = veil;
      scene.tweens.add({
        targets: veil,
        alpha: 0,
        duration: 3400,
        onComplete: () => {
          if (veil.active) veil.destroy();
          if (scene.timeSlowVeil === veil) scene.timeSlowVeil = null;
        }
      });
      G.Audio.sfx('spark');
      G.bus.emit('toast', {
        title: 'TIME SLOW',
        sub: 'Creatures and chrono gates slow down',
        color: '#9fe8ff'
      });
      p.squash = 0.15;
    }

    /* ---------------- BLAST: bomba ---------------- */
    bomb() {
      if (this.cooldown.blast > 0 || this.player.dead) return;
      this.cooldown.blast = 0.95;
      const p = this.player;
      this.scene.spawnPlayerProjectile({
        texture: 'bomb',
        x: p.x + p.facing * 24,
        y: p.y - 10,
        vx: p.facing * 430,
        vy: -300,
        gravity: 620,
        damage: 0,
        kind: 'bomb',
        life: 0.95,
        scale: 1.1,
        spin: 5,
        // p09: bomba con miccia; lo scoppio lo fa explodeBomb (cartoon_boom)
        fx: { code: 'p09', fly: 'projectile' }
      });
      if (!PFX.ok('p09', 'projectile')) this.scene.sparkleBurst(p.x + p.facing * 24, p.y - 10, 0xffc45e, 8);
      G.Audio.sfx('fire');
      p.squash = -0.25;
    }

    /* ---------------- FROST: onda congelante ---------------- */
    frost() {
      if (this.cooldown.frost > 0 || this.player.dead) return;
      this.cooldown.frost = 1.1;
      const p = this.player;
      const scene = this.scene;
      // p10: l'onda gelida è a cerchio, quindi le punte di ghiaccio partono
      // da tutti e due i lati di Gloo.
      const fx = PFX.around(scene, 'p10', p, { flip: false }).length > 0;
      PFX.around(scene, 'p10', p, { flip: true });
      if (!fx) {
        scene.ringFX(p.x, p.y, 170, 0xa8e8ff, 520);
        scene.sparkleBurst(p.x, p.y, 0xd8ffff, 24);
      }
      for (const e of scene.enemies || []) {
        if (!e || !e.active || e.dead) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < 180) {
          PFX.play(scene, 'p10', 'ice_shatter', e.x, e.y, { center: true, delay: 120 });
          e.flashTimer = 2.4;
          e.stunTimer = Math.max(e.stunTimer, 2.4);
          e.setTint(0xa8e8ff);
        }
      }
      G.Audio.sfx('spark');
      p.squash = 0.2;
      G.bus.emit('toast', { title: 'FROST WAVE', sub: 'Creatures frozen', color: '#a8e8ff' });
    }

    /* ---------------- LASER: raggio perforante ---------------- */
    laser() {
      if (this.cooldown.laser > 0 || this.player.dead) return;
      this.cooldown.laser = 0.55;
      const p = this.player;
      const x0 = p.x + p.facing * 26;
      const spr = this.scene.spawnPlayerProjectile({
        texture: 'laser',
        x: x0,
        y: p.y - 2,
        vx: p.facing * 940,
        vy: 0,
        damage: 30,
        kind: 'laser',
        life: 1.0,
        scale: 1.15,
        spin: 0
      });
      // p11: il raggio PixelLab è lungo ~280 px e resta attaccato a Gloo.
      // Si salta la carica iniziale (il colpo vero parte subito). Il
      // proiettile vecchio resta invisibile finché è dentro il raggio.
      const beam = PFX.play(this.scene, 'p11', 'front', 0, 0, {
        flip: p.facing < 0, follow: p, dy: 34 * p.scaleY, depth: G.DEPTH.PLAYER + 0.5
      });
      if (beam) {
        PFX.startAt(beam, 'p11', 'front', 7);
        PFX.play(this.scene, 'p11', 'behind', 0, 0, {
          flip: p.facing < 0, follow: p, dy: 34 * p.scaleY, delay: 60, depth: G.DEPTH.PLAYER - 0.5
        });
        if (spr) {
          spr.setAlpha(0);
          spr.updateFn = (s) => {
            if (s.alpha < 1 && Math.abs(s.x - x0) > 250) s.setAlpha(1);
          };
        }
      }
      G.Audio.sfx('blade');
      p.squash = -0.2;
    }

    /* ---------------- MINE: mina di prossimità ---------------- */
    mine() {
      if (this.cooldown.mine > 0 || this.player.dead) return;
      this.cooldown.mine = 1.0;
      const p = this.player;
      const spr = this.scene.spawnPlayerProjectile({
        texture: 'bomb',
        x: p.x + p.facing * 18,
        y: p.y - 4,
        vx: p.facing * 160,
        vy: -220,
        gravity: 620,
        damage: 0,
        kind: 'mine',
        life: 6,
        scale: 0.85,
        spin: 0
      });
      if (!spr) return;
      // p12: la mina PixelLab (con la lucina che lampeggia) al posto della
      // bomba; i fotogrammi 5-21 di "rest" sono la mina ferma.
      const mineAnim = PFX.ok('p12', 'rest') && PFX.rangeAnim(this.scene, 'p12', 'rest', 5, 21);
      if (mineAnim) {
        const fr = PFX.frames('p12', 'rest')[5];
        const look = this.scene.add.sprite(spr.x, spr.y, fr.key, fr.frame);
        look.setOrigin(66 / 79, 1).setFlipX(p.facing < 0).setDepth(G.DEPTH.FX);
        if (look.flipX) look.setOrigin(1 - 66 / 79, 1);
        look.play(mineAnim);
        PFX.stick(this.scene, look, spr, { dy: spr.displayHeight / 2 });
        spr.setAlpha(0);
      }
      spr.mineTimer = 0;
      spr.updateFn = (m, dt) => {
        m.mineTimer += dt;
        if (m.body && m.body.blocked.down) m.setVelocity(0, 0);
        if (m.mineTimer > 0.45) {
          let boom = m.mineTimer > 5.2;
          for (const e of this.scene.enemies || []) {
            if (!e || !e.active || e.dead) continue;
            if (Math.hypot(e.x - m.x, e.y - m.y) < 58) {
              boom = true;
              break;
            }
          }
          if (boom) {
            this.scene.explodeBomb(m.x, m.y, 'p12');
            m.destroy();
          }
        }
      };
      G.Audio.sfx('click');
      p.squash = 0.1;
    }

    /* ---------------- SHIELD: scudo ---------------- */
    shield() {
      if (this.cooldown.shield > 0 || this.player.dead) return;
      this.cooldown.shield = 6.5;
      const p = this.player;
      p.shieldTime = 4.5;
      if (!this.shieldFxStart()) {
        this.scene.ringFX(p.x, p.y, 90, 0xb8ff9f, 500);
        this.scene.sparkleBurst(p.x, p.y, 0xd8ffc8, 18);
      }
      G.Audio.sfx('checkpoint');
      G.bus.emit('toast', { title: 'AEGIS SHIELD', sub: 'Blocks the next hit', color: '#b8ff9f' });
    }

    /* p13: la cupola esagonale si forma, poi resta su Gloo (ciclo dei
       fotogrammi fermi) finché dura lo scudo. Il pezzo dove la cupola
       respinge un colpo si rivede quando lo scudo blocca davvero. */
    shieldFxStart() {
      this.shieldFxStop();
      const s = this.scene;
      const p = this.player;
      const sprs = PFX.around(s, 'p13', p, { follow: p, flip: false, loop: true });
      if (!sprs.length) return false;
      const hold = { front: [20, 26], behind: [23, 27] };
      sprs.forEach((spr) => {
        const name = spr.vfx.name;
        const r = hold[name];
        const key = r && PFX.rangeAnim(s, 'p13', name, r[0], r[1]);
        // la prima volta si salta il colpo respinto (fotogrammi 8-19):
        // dopo la formazione si passa subito al ciclo fermo
        spr.on('animationupdate', (a, fr) => {
          if (key && a.key !== key && fr.index - 1 >= 8) spr.play({ key, repeat: -1 });
        });
      });
      this.shieldSprites = sprs;
      return true;
    }

    shieldFxStop() {
      (this.shieldSprites || []).forEach((spr) => spr && spr.active && spr.destroy());
      this.shieldSprites = null;
    }

    // lo scudo ha bloccato un colpo: si vede la cupola che respinge e sparisce
    // srcX: da dove arriva il colpo (la clip lo respinge sul lato destro)
    shieldFxBlock(srcX) {
      if (!this.shieldSprites) return false;
      this.shieldFxStop();
      const s = this.scene;
      const p = this.player;
      const flip = srcX !== undefined && srcX < p.x;
      const sprs = PFX.around(s, 'p13', p, { follow: p, flip, sync: false });
      sprs.forEach((spr) => PFX.startAt(spr, 'p13', spr.vfx.name, spr.vfx.name === 'front' ? 11 : 13));
      return sprs.length > 0;
    }

    /* ---------------- GALE: folata ---------------- */
    gale() {
      if (this.cooldown.wind > 0 || this.player.dead) return;
      this.cooldown.wind = 1.0;
      const p = this.player;
      const scene = this.scene;
      // p14: vortici e folate davanti, una folata più leggera anche dietro
      // (la raffica spinge via i nemici tutto intorno).
      if (PFX.around(scene, 'p14', p).length) {
        const f = PFX.feet(p);
        PFX.play(scene, 'p14', 'rest', f.x, f.y, { flip: p.facing > 0, alpha: 0.7, sync: true });
      } else {
        scene.ringFX(p.x, p.y, 220, 0xd8ffff, 500);
      }
      for (const e of scene.enemies || []) {
        if (!e || !e.active || e.dead) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 240) {
          e.setVelocity((dx / d) * 380, (dy / d) * 220 - 140);
          e.stunTimer = Math.max(e.stunTimer, 0.5);
        }
      }
      if (scene.enemyShots && scene.enemyShots.getChildren) {
        scene.enemyShots.getChildren().slice().forEach((s) => {
          if (s && s.active) {
            scene.burstAt(s.x, s.y, 'spark', 4, 0xd8ffff);
            s.destroy();
          }
        });
      }
      G.Audio.sfx('dash');
      p.squash = 0.2;
    }

    /* ---------------- VOLT: catena di fulmini ---------------- */
    chain() {
      if (this.cooldown.chain > 0 || this.player.dead) return;
      this.cooldown.chain = 1.2;
      const p = this.player;
      const targets = (this.scene.enemies || [])
        .filter((e) => e && e.active && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 280)
        .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
        .slice(0, 3);
      // p15: scarica PixelLab verso il primo bersaglio (o davanti a Gloo).
      // I salti della catena restano linee del gioco, più sottili, perché
      // vanno verso nemici in qualunque direzione.
      const f = PFX.feet(p);
      const dir = targets.length ? (targets[0].x < p.x ? -1 : 1) : p.facing;
      const fx = !!PFX.play(this.scene, 'p15', 'front', f.x, f.y, { flip: dir < 0, dy: -31, depth: G.DEPTH.PLAYER + 0.5 });
      let px = p.x;
      let py = p.y - 4;
      targets.forEach((e, i) => {
        const g = this.scene.add.graphics().setDepth(G.DEPTH.FX);
        g.lineStyle(fx ? 2 : 3, 0xe8ff5e, 0.9);
        g.beginPath();
        g.moveTo(px, py);
        const mx = (px + e.x) / 2 + (i % 2 ? 18 : -18);
        const my = (py + e.y) / 2;
        g.lineTo(mx, my);
        g.lineTo(e.x, e.y);
        g.strokePath();
        g.lineStyle(1, '#ffffff', 0.9);
        g.strokePath();
        this.scene.time.delayedCall(180, () => g.destroy());
        e.hit(24 - i * 6, p.x);
        if (!PFX.play(this.scene, 'p03', 'zap_hit', e.x, e.y, { center: true, delay: i * 60 })) {
          this.scene.sparkleBurst(e.x, e.y, 0xe8ff5e, 8);
        }
        px = e.x;
        py = e.y;
      });
      G.Audio.sfx('spark');
      p.squash = 0.25;
    }

    /* ---------------- METEOR: impatto ---------------- */
    meteor() {
      if (this.cooldown.meteor > 0 || this.player.dead) return;
      this.cooldown.meteor = 1.6;
      const p = this.player;
      const scene = this.scene;
      const tx = U.clamp(p.x + p.facing * 180, 60, scene.worldW - 60);
      const ty = p.y + 40;
      const warn = scene.add.image(tx, ty, 'warning').setDepth(G.DEPTH.FX).setScale(1.3).setAlpha(0.8);
      scene.tweens.add({ targets: warn, alpha: 0.25, duration: 320, yoyo: true, repeat: 1 });
      // p16: la clip intera ha la meteora che cade in diagonale e tocca terra
      // al fotogramma 8, 72 px davanti all'ancora. L'ancora si mette in modo
      // che l'impatto cada su (tx, ty) proprio a 660 ms; prima, il fotogramma
      // 0 scende lungo la stessa diagonale.
      const fxOk = PFX.ok('p16', 'behind') && PFX.ok('p16', 'front');
      let rock = null;
      if (fxOk) {
        const s = p.facing < 0 ? -1 : 1;
        const flip = s < 0;
        const ax = tx - s * 72;
        const ay = ty;
        const hitMs = (8 * 1000) / G.VFX_DATA.p16.fps;
        const lead = Math.max(0, 660 - hitMs);
        const c = G.VFX_DATA.p16.clips.whole;
        const fr = PFX.frames('p16', 'whole')[0];
        const fx0 = flip ? ax - (c.ox + c.w) : ax + c.ox;
        const fy0 = ay + c.oy;
        // stessa velocità della clip (~55,99 px in 8 fotogrammi)
        const k = lead / hitMs;
        rock = scene.add.image(fx0 + s * 55 * k, fy0 - 99 * k, fr.key, fr.frame)
          .setOrigin(0, 0).setFlipX(flip).setDepth(G.DEPTH.FX + 1);
        scene.tweens.add({ targets: rock, x: fx0, y: fy0, duration: lead, onComplete: () => rock && rock.destroy() });
        scene.time.delayedCall(lead, () => {
          if (p.active) G.VFX.around(scene, 'p16', p, { x: ax, y: ay, flip, depth: G.DEPTH.FX });
        });
      } else {
        rock = scene.add.image(tx, ty - 260, 'rock').setDepth(G.DEPTH.FX + 1).setScale(0.9);
        rock.setTint(0xff7a3d);
        scene.tweens.add({ targets: rock, y: ty, duration: 650, ease: 'Quad.easeIn' });
      }
      scene.time.delayedCall(660, () => {
        warn.destroy();
        if (rock && rock.active) rock.destroy();
        if (!fxOk) {
          scene.ringFX(tx, ty, 140, 0xff7a3d, 520);
          scene.sparkleBurst(tx, ty, 0xffb347, 26);
        }
        scene.cameras.main.shake(240, 0.008);
        G.Audio.sfx('pound');
        for (const e of scene.enemies || []) {
          if (!e || !e.active || e.dead) continue;
          if (Math.hypot(e.x - tx, e.y - ty) < 150) e.hit(40, tx);
        }
        scene.breakFragileNear(tx, ty, 110);
      });
      p.squash = 0.2;
    }

    /* ---------------- BLINK: teletrasporto ---------------- */
    blink() {
      if (this.cooldown.blink > 0 || this.player.dead) return;
      this.cooldown.blink = 0.9;
      const p = this.player;
      const scene = this.scene;
      let nx = p.x + p.facing * 155;
      nx = U.clamp(nx, 30, scene.worldW - 30);
      if (scene.isSolidAtWorld && scene.isSolidAtWorld(nx, p.y)) {
        nx = p.x + p.facing * 90;
        if (scene.isSolidAtWorld(nx, p.y)) nx = p.x;
      }
      // p17: nella clip il portale d'arrivo è 84 px avanti, il salto vero è
      // di 155 (o 90). Si usano due copie della clip: la prima resta dove
      // Gloo era e mostra solo portale di partenza e scia (fotogrammi 0-10),
      // la seconda è spostata in modo che il portale d'arrivo (fotogrammi
      // 11+) cada dove Gloo ricompare.
      const f0 = PFX.feet(p);
      const s = p.facing < 0 ? -1 : 1;
      const showFrames = (spr, from, to) => {
        const set = (i) => spr.setAlpha(i >= from && i <= to ? 1 : 0);
        set(0);
        spr.on('animationupdate', (a, fr) => set(fr.index - 1));
      };
      const dep = PFX.play(scene, 'p17', 'front', f0.x, f0.y, { flip: s < 0, depth: G.DEPTH.PLAYER + 0.5 });
      if (dep) showFrames(dep, 0, 10);
      else scene.sparkleBurst(p.x, p.y, 0xc08bff, 16);
      p.setPosition(nx, p.y);
      if (p.body) p.body.reset(nx, p.y);
      p.invuln = Math.max(p.invuln, 0.45);
      const arr = dep && PFX.play(scene, 'p17', 'front', nx - s * 84, f0.y, { flip: s < 0, depth: G.DEPTH.PLAYER + 0.5 });
      if (arr) showFrames(arr, 11, 99);
      else scene.sparkleBurst(nx, p.y, 0xd8b8ff, 18);
      G.Audio.sfx('dash');
      p.squash = -0.3;
    }

    /* ---------------- SONG: melodia stordente ---------------- */
    song() {
      if (this.cooldown.song > 0 || this.player.dead) return;
      this.cooldown.song = 2.4;
      const p = this.player;
      const scene = this.scene;
      // p18: onde e note PixelLab, da tutti e due i lati (la melodia stordisce
      // tutto intorno). Sostituiscono anello e note di testo.
      const f = PFX.feet(p);
      const fx = !!PFX.play(scene, 'p18', 'front', f.x, f.y, { flip: p.facing < 0, depth: G.DEPTH.PLAYER + 0.5 });
      PFX.play(scene, 'p18', 'front', f.x, f.y, { flip: p.facing > 0, depth: G.DEPTH.PLAYER + 0.5, delay: 120 });
      if (!fx) scene.ringFX(p.x, p.y, 240, 0xff9ae6, 600);
      for (const e of scene.enemies || []) {
        if (!e || !e.active || e.dead) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < 250) {
          e.flashTimer = 3;
          e.stunTimer = Math.max(e.stunTimer, 3);
          e.setTint(0xffc8f0);
        }
      }
      for (let i = 0; i < (fx ? 0 : 6); i++) {
        const note = scene.add.text(p.x + (Math.random() * 160 - 80), p.y - 20, '♪', G.textStyle(16, '#ff9ae6', { strokeThickness: 3 }));
        note.setDepth(G.DEPTH.FX);
        scene.tweens.add({
          targets: note,
          y: note.y - 60,
          alpha: 0,
          duration: 900,
          delay: i * 70,
          onComplete: () => note.destroy()
        });
      }
      G.Audio.sfx('checkpoint');
      p.squash = 0.2;
    }

    /* ---------------- VENOM: veleno ---------------- */
    venom() {
      if (this.cooldown.venom > 0 || this.player.dead) return;
      this.cooldown.venom = 0.55;
      const p = this.player;
      const spr = this.scene.spawnPlayerProjectile({
        texture: 'venom',
        x: p.x + p.facing * 24,
        y: p.y - 2,
        vx: p.facing * 560,
        vy: -40,
        gravity: 160,
        damage: 8,
        kind: 'venom',
        life: 1.4,
        scale: 1.1,
        spin: 4,
        // p19: lo schizzo (fotogrammi da 10-11 in poi) parte dove il veleno muore
        fx: { code: 'p19', impact: 'venom' }
      });
      // p19 non ha un pezzo "proiettile": il baccello è il fotogramma 0 di
      // "front" (20x15 px in alto a sinistra), che gira con il proiettile.
      if (spr && PFX.ok('p19', 'front')) {
        const fr = PFX.frames('p19', 'front')[0];
        const pod = this.scene.add.image(spr.x, spr.y, fr.key, fr.frame).setDepth(G.DEPTH.FX);
        pod.setOrigin(10 / 122, 18.5 / 62);
        PFX.stick(this.scene, pod, spr, { rotate: true });
        spr.setAlpha(0);
      }
      G.Audio.sfx('eject');
      p.squash = -0.2;
    }

    /* ---------------- EJECT ---------------- */
    eject() {
      if (this.cooldown.eject > 0 || this.player.dead || this.scene.finished) return;
      const p = this.player;
      this.cooldown.eject = 0.42;
      this._fusionPending = null;

      // Il boss può intercettare l'eject (semi / cariche del vuoto)
      if (this.scene.onEject && this.scene.onEject(this)) {
        G.Audio.sfx('eject');
        return;
      }

      if (this.formKey !== 'base') {
        const color = this.form.color;
        this.scene.spawnPlayerProjectile({
          texture: 'voidbolt',
          x: p.x + p.facing * 24,
          y: p.y - 2,
          vx: p.facing * 620,
          vy: 0,
          damage: 30,
          kind: 'eject',
          life: 1.1,
          scale: 1.25,
          tint: color
        });
        this.scene.sparkleBurst(p.x, p.y, color, 16);
        this.setForm('base', { silent: true });
        G.bus.emit('toast', { title: 'POWER EJECTED', sub: 'Back to Jelly form', color: '#9fe8ff' });
        G.Audio.sfx('eject');
      } else {
        this.scene.spawnPlayerProjectile({
          texture: 'bubble',
          x: p.x + p.facing * 24,
          y: p.y - 2,
          vx: p.facing * 540,
          vy: 0,
          damage: 6,
          kind: 'spit',
          life: 0.7,
          scale: 1.4
        });
        G.Audio.sfx('eject');
      }
      p.squash = -0.3;
    }

    /* ---------------- stato per HUD / boss ---------------- */
    addSeed(n) {
      this.seeds = Math.min(3, this.seeds + (n || 1));
      G.run.seeds = this.seeds;
      G.bus.emit('toast', { title: 'VOID SEED', sub: 'EJECT to spit it back!', color: '#ffb347' });
    }

    addVoidCharge(n) {
      this.voidCharges = Math.min(3, this.voidCharges + (n || 1));
      G.run.charges = this.voidCharges;
      G.bus.emit('toast', { title: 'VOID CHARGE', sub: 'EJECT to shatter a shield orb', color: '#c08bff' });
    }
  };
})();
