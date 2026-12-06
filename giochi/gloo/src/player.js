/* ==========================================================
   Gloo — movimento, salto, volo a energia, danno e poteri.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  G.Player = class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
      // -8: il corpo fisico è 8 px più in basso nell'immagine (vedi setOffset),
      // così parte esattamente dove partiva prima.
      super(scene, x, y - 8, 'jelly_base');
      scene.add.existing(this);
      scene.physics.add.existing(this);

      this.setDepth(G.DEPTH.PLAYER);
      this.body.setSize(30, 36);
      // La base del corpo fisico coincide con la pianta dei piedi disegnati
      // (y 70 nell'immagine 72×72): Gloo poggia sul suolo, non ci affonda.
      this.body.setOffset(21, 34);
      this.setCollideWorldBounds(true);
      this.setDragX(2200);
      this.setMaxVelocity(G.FORMS.base.speed, 900);

      const up = G.upgradeStats();
      this.hp = 100 + up.hp;
      this.maxHp = 100 + up.hp;
      this.energy = 100 + up.energy;
      this.maxEnergy = 100 + up.energy;
      this.facing = 1;
      this.onGround = true;
      this.wasOnGround = true;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.floating = false;
      this.inflate = 0;
      this.chestPuff = 0;
      this.squash = 0;
      this.squashVel = 0; // molla della gelatina: lo schiacciamento oscilla e si assesta
      this.lean = 0; // inclinazione visiva (radianti) verso la direzione di corsa
      this.prevVy = 0; // velocità verticale del frame prima (forza dell'atterraggio)
      this.invuln = 0;
      this.shieldTime = 0;
      this.vacuuming = false;
      this.dashing = false;
      this.pounding = false;
      this.wallSliding = false;
      this.dead = false;
      this.frozen = false;
      this.bubbleTimer = 0;
      this.dustTimer = 0;
      this.formFxTimer = 0;
      this.walkTime = 0;
      this.headGrow = 0;

      this.shadow = scene.add.image(x, y + 35, 'shadow');
      this.shadow.setDepth(G.DEPTH.PLAYER - 2);
      this.shadow.setAlpha(0.35);

      this.glow = scene.add.image(x, y, 'glow');
      this.glow.setDepth(G.DEPTH.PLAYER - 1);
      this.glow.setBlendMode(Phaser.BlendModes.ADD);
      this.glow.setTint(G.FORMS.base.color);
      this.glow.setAlpha(0.3);
      this.glow.setScale(0.95);

      this.shieldAura = scene.add.image(x, y, 'glow');
      this.shieldAura.setDepth(G.DEPTH.PLAYER - 1);
      this.shieldAura.setBlendMode(Phaser.BlendModes.ADD);
      this.shieldAura.setTint(0xb8ff9f);
      this.shieldAura.setAlpha(0);
      this.shieldAura.setScale(1.1);

      this.abilities = new G.AbilityManager(this);
      this.vacuum = new G.VacuumSystem(this);
      this.abilities.setForm('base', { silent: true });
      this.setDepth(G.DEPTH.PLAYER);
      this.look = G.attachLook(scene, this, { depth: G.DEPTH.PLAYER });
      this.buildRig();
    }

    /* ---------------- pupazzo animato ----------------
       Lo sprite fisico (this) non si disegna più: resta il corpo che collide e
       porta texture/tinta/trasparenza/visibilità decise dal resto del gioco.
       Il disegno è un Container con origine sotto i piedi: gambe, braccia e
       busto separati, così gli arti si muovono e schiacciamenti e inclinazioni
       ruotano attorno ai piedi (che restano sul suolo). */
    buildRig() {
      const s = this.scene;
      this.willRender = () => false;
      this.animSX = 1;
      this.animSY = 1;
      this.pose = { legL: 0, legR: 0, liftL: 0, liftR: 0, armL: 0, armR: 0 };
      const leg = () => s.add.image(0, 0, 'jleg_base').setOrigin(12 / 20, 2 / 18);
      const arm = () => s.add.image(0, 0, 'jarm_base').setOrigin(14 / 20, 3 / 20);
      this.rigLegL = leg();
      // i pezzi destri sono specchiati: anche il punto di rotazione va specchiato
      this.rigLegR = leg().setFlipX(true).setOrigin(1 - 12 / 20, 2 / 18);
      this.rigArmL = arm();
      this.rigArmR = arm().setFlipX(true).setOrigin(1 - 14 / 20, 3 / 20);
      this.rigBody = s.add.image(0, 0, 'jbody_base').setOrigin(0.5, 70 / 72);
      this.rigParts = [this.rigLegL, this.rigLegR, this.rigArmL, this.rigArmR, this.rigBody];
      this.rig = s.add.container(this.x, this.y + 34, this.rigParts);
      this.rig.setDepth(G.DEPTH.PLAYER);
      s.events.on('postupdate', this.syncRig, this);
      this.once('destroy', () => {
        if (s.events) s.events.off('postupdate', this.syncRig, this);
        if (this.rig) this.rig.destroy();
        this.rig = null;
      });
      this.syncRig();
    }

    // Ogni frame (anche nelle scene di fine livello): copia posizione, stato e posa.
    syncRig() {
      const rig = this.rig;
      if (!rig || !this.scene) return;
      rig.setVisible(this.visible);
      if (!this.visible) return;
      const form = this.abilities ? this.abilities.formKey : 'base';
      const tex = this.texture ? this.texture.key : 'jelly_base';
      const T = this.scene.textures;
      let bodyKey = tex.indexOf('jelly_') === 0 ? 'jbody_' + tex.slice(6) : 'jbody_' + form;
      if (!T.exists(bodyKey)) bodyKey = T.exists('jbody_' + form) ? 'jbody_' + form : 'jbody_base';
      const legKey = T.exists('jleg_' + form) ? 'jleg_' + form : 'jleg_base';
      const armKey = T.exists('jarm_' + form) ? 'jarm_' + form : 'jarm_base';
      if (this.rigBody.texture.key !== bodyKey) this.rigBody.setTexture(bodyKey);
      if (this.rigLegL.texture.key !== legKey) {
        this.rigLegL.setTexture(legKey);
        this.rigLegR.setTexture(legKey);
      }
      if (this.rigArmL.texture.key !== armKey) {
        this.rigArmL.setTexture(armKey);
        this.rigArmR.setTexture(armKey);
      }

      const dir = this.flipX ? -1 : 1;
      rig.setPosition(this.x, this.y + 34 * this.scaleY);
      rig.setScale(this.scaleX * this.animSX * dir, this.scaleY * this.animSY);
      rig.setRotation(this.rotation + (this.lean || 0));
      rig.setAlpha(this.alpha);
      rig.setDepth(this.depth);

      // tinta (aspetto personalizzato, lampi): uguale su tutti i pezzi
      for (const part of this.rigParts) {
        if (this.isTinted) {
          if (this.tintFill) part.setTintFill(this.tintTopLeft);
          else part.setTint(this.tintTopLeft);
        } else if (part.isTinted) {
          part.clearTint();
        }
      }

      // posa degli arti (coordinate locali, guardando a destra; 0,0 = sotto i piedi)
      const po = this.pose;
      const puffLvl = bodyKey.indexOf('_puff') > 0 ? +bodyKey.slice(-1) : 0;
      const sh = 9 + puffLvl * 2;
      this.rigLegL.setPosition(-4, -13 - po.liftL).setRotation(po.legL);
      this.rigLegR.setPosition(4, -13 - po.liftR).setRotation(po.legR);
      this.rigArmL.setPosition(-sh, -28).setRotation(po.armL);
      this.rigArmR.setPosition(sh, -28).setRotation(po.armR);
    }

    /* Calcola la posa di braccia e gambe. Rotazioni Phaser: positivo = orario.
       Gamba/braccio sinistro pendono in basso a sinistra, i destri sono specchiati.
       "Avanti" (verso destra) = rotazione negativa; alzare il braccio sinistro =
       positiva, alzare il destro = negativa. */
    updatePose(dt) {
      const po = this.pose;
      const t = this.scene.time.now;
      const vx = this.body ? this.body.velocity.x : 0;
      const vy = this.body ? this.body.velocity.y : 0;
      const maxSpd = Math.max(1, (this.abilities.form && this.abilities.form.speed) || 1);
      const k = Math.min(1, Math.abs(vx) / maxSpd);
      const g = {
        legL: 0, legR: 0, liftL: 0, liftR: 0,
        armL: 0.06 + Math.sin(t * 0.004) * 0.07,
        armR: -0.06 - Math.sin(t * 0.004) * 0.07
      };
      let rate = 16;

      if (this.dead) {
        // niente
      } else if (this.vacuuming) {
        // gambe larghe ben piantate, braccia tese in avanti che tremano
        const j = Math.sin(t * 0.06) * 0.06;
        g.legL = 0.28;
        g.legR = -0.3;
        g.armL = -1.05 + j;
        g.armR = -0.55 - j;
      } else if (this.wallSliding) {
        g.armL = 1.7;
        g.armR = -1.7;
        g.legL = 0.3;
        g.legR = -0.3;
      } else if (this.floating) {
        // braccia larghe che sbattono, gambe che scalciano piano
        const f = Math.sin(t * 0.026);
        g.armL = 1.05 + f * 0.4;
        g.armR = -1.05 - f * 0.4;
        g.legL = Math.sin(t * 0.018) * 0.3;
        g.legR = -g.legL;
        g.liftL = 1;
        g.liftR = 1;
      } else if (!this.onGround) {
        if (vy < -40) {
          // in salita: gambe raccolte, braccia su
          g.legL = -0.45;
          g.legR = 0.2;
          g.liftL = 3;
          g.liftR = 1.5;
          g.armL = 0.95;
          g.armR = -0.95;
        } else {
          // in caduta: braccia alte che si agitano, gambe tese verso il basso
          const fl = Math.sin(t * 0.03) * 0.22;
          g.armL = 1.3 + fl;
          g.armR = -1.3 + fl;
          g.legL = 0.12;
          g.legR = -0.12;
        }
        rate = 12;
      } else if (Math.abs(vx) > 40 && !this.frozen) {
        // corsa: gambe alternate con il piede che si alza mentre va avanti,
        // braccia che oscillano al contrario delle gambe
        const ph = this.walkTime * 15;
        const s = Math.sin(ph);
        const c = Math.cos(ph);
        g.legL = -s * 0.62 * k;
        g.legR = s * 0.62 * k;
        g.liftL = Math.max(0, -c) * 3.2 * k;
        g.liftR = Math.max(0, c) * 3.2 * k;
        g.armL = s * 0.55 * k + 0.1;
        g.armR = -s * 0.55 * k - 0.1;
        rate = 26;
      }

      for (const key in g) po[key] = G.U.approach(po[key], g[key], dt * rate * (key.indexOf('lift') === 0 ? 8 : 1));
    }

    update(dt, input) {
      if (!this.active) return;
      // NON usare this.input: in Phaser è la hit-area dei GameObject.
      this.controls = input;

      // timers
      this.invuln = Math.max(0, this.invuln - dt);
      this.shieldTime = Math.max(0, this.shieldTime - dt);
      // Molla smorzata invece di un ritorno lineare: dopo salti, atterraggi e
      // colpi la gelatina rimbalza un paio di volte prima di fermarsi.
      {
        const step = Math.min(dt, 1 / 30);
        this.squashVel += (-240 * this.squash - 13 * this.squashVel) * step;
        this.squash += this.squashVel * step;
        this.squash = Math.max(-1, Math.min(1, this.squash));
      }
      const form = this.abilities.form;

      if (this.dead) {
        this.updateVisuals(dt);
        return;
      }

      this.onGround = !!(this.body.blocked.down || this.body.touching.down);

      // atterraggio
      if (this.onGround && !this.wasOnGround) {
        // Più forte è la caduta, più si schiaccia e più polvere alza.
        const impact = Math.min(1, Math.max(0, (this.prevVy - 150) / 650));
        this.squash = 0.35 + impact * 0.55;
        this.squashVel = 0;
        this.floating = false;
        this.inflate = 0;
        G.Audio.sfx('land');
        this.scene.dustPuff(this.x, this.y + 24, 0x8a7a68, 3 + Math.round(impact * 4));
        if (impact > 0.55) {
          // Atterraggio pesante: sbuffi ai due lati dei piedi.
          this.scene.dustPuff(this.x - 14, this.y + 26, 0x8a7a68, 3);
          this.scene.dustPuff(this.x + 14, this.y + 26, 0x8a7a68, 3);
        }
        if (this.pounding) {
          this.abilities.onLand(true);
        }
      }
      if (this.onGround) {
        this.coyote = 0.1;
        this.energy = Math.min(this.maxEnergy, this.energy + 36 * dt);
        if (this.pounding) {
          this.pounding = false;
          this.body.setGravityY((form.gravity - 1) * G.GRAVITY);
        }
      } else {
        this.coyote = Math.max(0, this.coyote - dt);
      }

      let ix = 0;
      if (!this.frozen) {
        if (input.state.left) ix -= 1;
        if (input.state.right) ix += 1;
      }
      if (ix !== 0) this.facing = ix;
      this.setFlipX(this.facing < 0);

      // buffer di salto
      if (input.pressed.jump) this.jumpBuffer = 0.13;
      else this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);

      // scalata muri (solo forma Spike)
      this.wallSliding = false;
      if (
        (this.abilities.formKey === 'spiky' || this.abilities.formKey === 'magma') &&
        !this.onGround &&
        !this.dashing &&
        !this.pounding
      ) {
        const onLeft = this.body.blocked.left;
        const onRight = this.body.blocked.right;
        const pushWall = (onLeft && ix < 0) || (onRight && ix > 0);
        if (pushWall) {
          this.wallSliding = true;
          this.floating = false;
          if (input.state.up) {
            this.body.setVelocityY(-180);
            this.energy = Math.max(0, this.energy - 16 * dt);
          } else {
            this.body.setVelocityY(Math.min(this.body.velocity.y, 62));
          }
          if (input.pressed.jump) {
            this.body.setVelocityY(-form.jump * 0.92);
            this.body.setVelocityX(-this.facing * 300);
            this.facing *= -1;
            this.wallSliding = false;
            this.squash = -0.7;
            G.Audio.sfx('jump');
          }
          if (Math.random() > 0.7) this.scene.dustPuff(this.x + this.facing * 16, this.y + 8, 0xc7a7ff, 1);
        }
      }

      // salto
      if (
        this.jumpBuffer > 0 &&
        this.coyote > 0 &&
        !this.dashing &&
        !this.pounding &&
        !this.wallSliding &&
        !this.frozen
      ) {
        this.body.setVelocityY(-form.jump);
        this.jumping = true;
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.squash = -0.85;
        this.squashVel = 0;
        this.floating = false;
        G.Audio.sfx('jump');
        this.scene.dustPuff(this.x - 8, this.y + 26, 0x9fe8ff, 2);
        this.scene.dustPuff(this.x + 8, this.y + 26, 0x9fe8ff, 2);
      }

      // taglio del salto
      if (input.released.jump && this.body.velocity.y < -190 && !this.floating) {
        this.body.setVelocityY(this.body.velocity.y * 0.55);
      }

      // volo / gonfiaggio
      const canFloat =
        !this.onGround &&
        input.state.jump &&
        this.energy > 0 &&
        this.body.velocity.y > -95 &&
        !this.dashing &&
        !this.pounding &&
        !this.wallSliding &&
        !this.frozen;

      if (canFloat) {
        this.floating = true;
        const rate = form.key === 'heavy' ? 760 : 1100;
        const target = form.key === 'heavy' ? -78 : -122;
        this.body.setVelocityY(U.approach(this.body.velocity.y, target, rate * dt));
        this.energy = Math.max(0, this.energy - (form.key === 'heavy' ? 40 : 27) * dt);
        this.inflate = U.approach(this.inflate, 1, 6 * dt);
        this.bubbleTimer -= dt;
        if (this.bubbleTimer <= 0) {
          this.bubbleTimer = 0.11;
          this.spawnBubble();
        }
      } else {
        if (this.floating && !input.state.jump) {
          this.body.setVelocityY(Math.min(this.body.velocity.y, 80));
        }
        this.floating = false;
        this.inflate = U.approach(this.inflate, 0, 8 * dt);
      }

      // movimento orizzontale
      if (!this.dashing && !this.pounding) {
        const slowdown = this.vacuuming ? 0.34 : 1;
        const speed = form.speed * slowdown;
        this.body.setMaxVelocity(speed, 900);
        if (ix !== 0 && !this.frozen) {
          // Cambio di direzione più scattante: se si corre al contrario
          // l'accelerazione è più forte, e a terra si sgomma con un po' di polvere.
          const vx = this.body.velocity.x;
          const turning = vx * ix < -60;
          const acc = (this.onGround ? 2800 : 1800) * (turning ? 1.7 : 1);
          this.setAccelerationX(ix * acc);
          if (turning && this.onGround && Math.abs(vx) > 140 && !this.wasTurning) {
            this.squash = Math.max(this.squash, 0.35);
            this.scene.dustPuff(this.x + ix * -10, this.y + 25, 0x6b5a4a, 3);
          }
          this.wasTurning = turning;
        } else {
          this.wasTurning = false;
          this.setAccelerationX(0);
        }
        this.setDragX(this.onGround ? 2400 : 650);
        if (this.onGround && Math.abs(this.body.velocity.x) > 40 && !this.frozen) {
          this.walkTime += dt;
          this.dustTimer -= dt;
          if (this.dustTimer <= 0) {
            this.dustTimer = 0.18;
            this.scene.dustPuff(this.x - this.facing * 8, this.y + 25, 0x6b5a4a, 1);
          }
        }
      } else {
        this.setAccelerationX(0);
      }

      // caduta rapida (D-pad giù / S)
      if (!this.onGround && input.state.down && !this.dashing && !this.pounding && !this.wallSliding) {
        this.body.setVelocityY(Math.max(this.body.velocity.y, 560));
      }

      // azioni
      if (!this.frozen) {
        if (input.pressed.action) this.abilities.actionPressed(input);
        if (input.pressed.eject) this.abilities.eject();
      }

      this.abilities.update(dt);
      this.vacuum.update(dt);
      this.updateVisuals(dt);

      // stato condiviso per HUD
      G.run.hp = this.hp;
      G.run.hpMax = this.maxHp;
      G.run.energy = this.energy;
      G.run.energyMax = this.maxEnergy;
      G.run.form = this.abilities.formKey;
      G.run.ammo = this.abilities.seeds;
      G.run.charges = this.abilities.voidCharges;

      this.wasOnGround = this.onGround;
      this.prevVy = this.body.velocity.y;
    }

    growHead() {
      this.headGrow = 1.2;
    }

    updateVisuals(dt) {
      const form = this.abilities.form;
      const bob = Math.sin(this.scene.time.now * 0.004) * 0.015;
      this.headGrow = Math.max(0, this.headGrow - dt * 3.2);
      // Il petto si gonfia mentre Gloo aspira: prima si espande, poi "sbotta"
      // trasformandosi. La pulsazione lo fa sembrare vivo, non solo scalato.
      const wantPuff = this.vacuuming && !this.dead;
      this.chestPuff = U.approach(this.chestPuff, wantPuff ? 1 : 0, (wantPuff ? 4.5 : 9) * dt);
      // Il petto ha 4 frame dedicati: la testa resta ferma, si allarga solo
      // il busto mentre aspira. Niente scale globale, così non sembra un pallone.
      // Battito delle palpebre: ogni 2,5-5 s, a volte doppio.
      this.blinkTimer = (this.blinkTimer === undefined ? 2 : this.blinkTimer) - dt;
      if (this.blinkTimer <= 0) {
        this.blinkLeft = 0.11;
        this.blinkTimer = Math.random() < 0.2 ? 0.22 : 2.5 + Math.random() * 2.5;
      }
      this.blinkLeft = Math.max(0, (this.blinkLeft || 0) - dt);
      const blinking = this.blinkLeft > 0 && !this.dead;
      if (this.abilities.formKey === 'base') {
        const lvl =
          this.chestPuff > 0.74 ? 3 : this.chestPuff > 0.47 ? 2 : this.chestPuff > 0.18 ? 1 : 0;
        const key = lvl ? 'jelly_base_puff' + lvl : blinking ? 'jelly_base_blink' : 'jelly_base';
        if (this.texture.key !== key) this.setTexture(key);
      } else {
        const fk = 'jelly_' + this.abilities.formKey;
        const key = blinking && this.scene.textures.exists(fk + '_blink') ? fk + '_blink' : fk;
        if (this.texture.key !== key && (this.texture.key === fk || this.texture.key === fk + '_blink')) {
          this.setTexture(key);
        }
      }
      // Fermo da un po': ogni tanto la gelatina trema da sola.
      const still = this.onGround && Math.abs(this.body ? this.body.velocity.x : 0) < 10 && !this.vacuuming;
      this.idleTime = still ? (this.idleTime || 0) + dt : 0;
      if (this.idleTime > 2.2) {
        this.idleTime = 0.4 - Math.random() * 1.2;
        this.squash = -0.35;
        this.squashVel = 0;
      }
      // Mentre vola gonfio, il corpo ondeggia piano.
      if (this.floating) this.squash += Math.sin(this.scene.time.now * 0.018) * 0.012;
      const puffPulse = this.chestPuff * Math.sin(this.scene.time.now * 0.02) * 0.018;
      // La testa cresce durante la trasformazione e resta un po' più grande
      // mentre Gloo è in una forma diversa da Jelly.
      const head = 1 + this.headGrow * 0.16 + (this.abilities.formKey !== 'base' ? 0.06 : 0);

      // --- animazione del movimento ---
      const vx = this.body ? this.body.velocity.x : 0;
      const vy = this.body ? this.body.velocity.y : 0;
      const maxSpd = Math.max(1, form.speed || 1);
      const running = !this.dead && this.onGround && Math.abs(vx) > 40 && !this.frozen;
      // Saltelli della camminata: la gelatina rimbalza a ogni passo.
      let hop = 0;
      if (running) {
        const k = Math.min(1, Math.abs(vx) / maxSpd);
        hop = Math.abs(Math.sin(this.walkTime * 15)) * 0.06 * k;
      } else if (this.onGround) {
        this.walkTime = 0;
      }
      // In aria si allunga nel verso del moto (salita e caduta), non mentre vola.
      let stretch = 0;
      if (!this.dead && !this.onGround && !this.floating && !this.wallSliding) {
        stretch = Math.min(1, Math.abs(vy) / 800) * 0.09;
      }
      // Inclinazione: si piega in avanti correndo, un po' meno in aria;
      // mentre aspira si piega all'indietro, come se tirasse.
      let leanTarget = (vx / maxSpd) * (this.onGround ? 0.1 : 0.07);
      if (running) leanTarget += Math.sin(this.walkTime * 15) * 0.04 * Math.min(1, Math.abs(vx) / maxSpd);
      if (this.vacuuming) leanTarget = -this.facing * 0.1 + Math.sin(this.scene.time.now * 0.06) * 0.02;
      if (this.wallSliding || this.dashing || this.dead) leanTarget = 0;
      this.lean = U.approach(this.lean, Math.max(-0.22, Math.min(0.22, leanTarget)), dt * 2.2);
      // l'inclinazione la applica il pupazzo (syncRig), attorno ai piedi

      const sx = 1 + this.inflate * 0.12 + this.squash * 0.1 + bob + puffPulse - hop * 0.5 - stretch * 0.6;
      const sy = (1 + this.inflate * 0.12 - this.squash * 0.1 - bob + puffPulse + hop + stretch) * head;
      // Schiacciamenti sul pupazzo (attorno ai piedi), non sul corpo fisico:
      // la scala dello sprite resta libera per le animazioni delle scene.
      this.animSX = sx;
      this.animSY = sy;
      this.updatePose(dt);

      if (this.glow) {
        this.glow.setPosition(this.x, this.y + 2);
        this.glow.setTint(form.color);
        this.glow.setScale(
          0.92 + this.inflate * 0.22 + this.chestPuff * 0.18 + Math.sin(this.scene.time.now * 0.006) * 0.03
        );
        this.glow.setAlpha((this.dead ? 0 : 0.26) + this.inflate * 0.14 + this.chestPuff * 0.1);
      }
      if (this.look) this.look.update();
      // scudo PixelLab (p13): sparisce quando lo scudo finisce
      const ab = this.abilities;
      if (ab.shieldSprites && (this.dead || this.shieldTime <= 0)) ab.shieldFxStop();
      if (this.shieldAura) {
        this.shieldAura.setPosition(this.x, this.y + 2);
        this.shieldAura.setAlpha(
          this.dead || this.shieldTime <= 0 || ab.shieldSprites ? 0 : 0.24 + Math.sin(this.scene.time.now * 0.012) * 0.08
        );
        this.shieldAura.setScale(1.08 + Math.sin(this.scene.time.now * 0.01) * 0.06);
      }
      if (this.shadow) {
        this.shadow.setPosition(this.x, this.y + 35);
        this.shadow.setAlpha(this.dead ? 0 : this.onGround ? 0.34 : 0.16);
        this.shadow.setScale(this.onGround ? 1 : 0.7 + Math.min(0.3, this.inflate * 0.2));
      }

      if (this.invuln > 0 && !this.dead) {
        this.setAlpha(0.55 + Math.sin(this.scene.time.now * 0.035) * 0.4);
      } else {
        this.setAlpha(1);
      }

      // piccoli effetti di forma
      if (!this.dead) {
        this.formFxTimer -= dt;
        if (this.formFxTimer <= 0) {
          this.formFxTimer = 0.22;
          if (form.key === 'pyro') {
            const ember = this.scene.add.image(
              this.x + (Math.random() * 20 - 10),
              this.y - 12,
              'spark'
            );
            ember.setTint(0xffb347);
            ember.setScale(0.35);
            ember.setBlendMode(Phaser.BlendModes.ADD);
            ember.setDepth(G.DEPTH.FX);
            ember.setAlpha(0.8);
            this.scene.tweens.add({
              targets: ember,
              y: ember.y - 26,
              alpha: 0,
              duration: 520,
              onComplete: () => ember.destroy()
            });
          } else if (form.key === 'spark' && Math.random() > 0.5) {
            this.scene.sparkleBurst(this.x + (Math.random() * 30 - 15), this.y + 6, 0xffd75e, 1);
          } else if (form.key === 'blade' && Math.random() > 0.6) {
            this.scene.sparkleBurst(this.x - this.facing * 18, this.y, 0x7dffd8, 1);
          } else if (form.key === 'heavy' && this.onGround && Math.abs(this.body.velocity.x) > 40 && Math.random() > 0.6) {
            this.scene.dustPuff(this.x, this.y + 26, 0x74859e, 1);
          }
        }
      }
    }

    spawnBubble() {
      const b = this.scene.add.image(
        this.x + (Math.random() * 18 - 9),
        this.y + 22,
        'bubble'
      );
      b.setDepth(G.DEPTH.FX);
      b.setAlpha(0.75);
      b.setScale(0.7 + Math.random() * 0.4);
      this.scene.tweens.add({
        targets: b,
        y: b.y - 16 - Math.random() * 12,
        x: b.x + (Math.random() * 16 - 8),
        alpha: 0,
        duration: 500,
        onComplete: () => b.destroy()
      });
    }

    takeDamage(amount, srcX, opts) {
      if (this.dead || this.invuln > 0 || this.scene.finished) return;
      if (this.scene.godMode) return;
      if (this.shieldTime > 0) {
        this.shieldTime = 0;
        this.invuln = Math.max(this.invuln, 0.8);
        // la cupola PixelLab respinge il colpo; senza, anello e scintille
        if (!this.abilities.shieldFxBlock(srcX)) {
          this.scene.ringFX(this.x, this.y, 90, 0xb8ff9f, 420);
          this.scene.sparkleBurst(this.x, this.y, 0xd8ffc8, 18);
        }
        G.Audio.sfx('checkpoint');
        G.bus.emit('toast', { title: 'SHIELD BLOCK', sub: 'Aegis absorbed the hit', color: '#b8ff9f' });
        return;
      }
      const armor = G.upgradeStats().armor;
      const dealt = Math.max(1, Math.round(amount * (1 - armor)));
      this.hp = Math.max(0, this.hp - dealt);
      G.run.hp = this.hp;
      this.invuln = 1.15;
      this.squash = 0.9;
      if (!opts || !opts.noKnockback) {
        const dir = srcX === undefined ? -this.facing : this.x < srcX ? -1 : 1;
        this.body.setVelocity(dir * 280, -230);
        this.setAccelerationX(0);
      }
      this.scene.cameras.main.shake(220, 0.0075);
      G.Audio.sfx('hurt');
      G.bus.emit('player:damage', dealt);
      this.scene.sparkleBurst(this.x, this.y, 0xff5f7a, 12);
      if (this.hp <= 0) this.die();
    }

    heal(amount) {
      if (this.dead) return;
      this.hp = Math.min(this.maxHp, this.hp + amount);
      G.run.hp = this.hp;
    }

    die() {
      if (this.dead) return;
      this.dead = true;
      this.hp = 0;
      G.run.hp = 0;
      this.body.enable = false;
      this.setVisible(false);
      if (this.shadow) this.shadow.setVisible(false);
      if (this.glow) this.glow.setVisible(false);
      if (this.shieldAura) this.shieldAura.setVisible(false);
      if (this.vacuum) this.vacuum.hide();
      G.Audio.vacuumStop();
      G.Audio.sfx('enemyDie');
      this.scene.sparkleBurst(this.x, this.y, 0x63dcff, 34);
      this.scene.cameras.main.shake(300, 0.012);
      if (this.scene.onPlayerDeath) this.scene.onPlayerDeath();
    }

    freeze() {
      this.frozen = true;
      this.setAccelerationX(0);
      this.body.setVelocityX(0);
      G.Audio.vacuumStop();
    }
  };
})();
