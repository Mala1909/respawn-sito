/* ==========================================================
   Gloo — movimento, salto, volo a energia, danno e poteri.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  G.Player = class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
      super(scene, x, y, 'jelly_base');
      scene.add.existing(this);
      scene.physics.add.existing(this);

      this.setDepth(G.DEPTH.PLAYER);
      this.body.setSize(30, 36);
      this.body.setOffset(21, 26);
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

      this.shadow = scene.add.image(x, y + 28, 'shadow');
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
    }

    update(dt, input) {
      if (!this.active) return;
      // NON usare this.input: in Phaser è la hit-area dei GameObject.
      this.controls = input;

      // timers
      this.invuln = Math.max(0, this.invuln - dt);
      this.shieldTime = Math.max(0, this.shieldTime - dt);
      this.squash = U.approach(this.squash, 0, dt * 7);
      const form = this.abilities.form;

      if (this.dead) {
        this.updateVisuals(dt);
        return;
      }

      this.onGround = !!(this.body.blocked.down || this.body.touching.down);

      // atterraggio
      if (this.onGround && !this.wasOnGround) {
        this.squash = 0.7;
        this.floating = false;
        this.inflate = 0;
        G.Audio.sfx('land');
        this.scene.dustPuff(this.x, this.y + 24, 0x8a7a68, 5);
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
        this.floating = false;
        G.Audio.sfx('jump');
        this.scene.dustPuff(this.x, this.y + 26, 0x9fe8ff, 4);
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
          this.setAccelerationX(ix * (this.onGround ? 2800 : 1800));
        } else {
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
      if (this.abilities.formKey === 'base') {
        const lvl =
          this.chestPuff > 0.74 ? 3 : this.chestPuff > 0.47 ? 2 : this.chestPuff > 0.18 ? 1 : 0;
        const key = lvl ? 'jelly_base_puff' + lvl : 'jelly_base';
        if (this.texture.key !== key) this.setTexture(key);
      }
      const puffPulse = this.chestPuff * Math.sin(this.scene.time.now * 0.02) * 0.018;
      // La testa cresce durante la trasformazione e resta un po' più grande
      // mentre Gloo è in una forma diversa da Jelly.
      const head = 1 + this.headGrow * 0.16 + (this.abilities.formKey !== 'base' ? 0.06 : 0);
      const sx = 1 + this.inflate * 0.12 + this.squash * 0.1 + bob + puffPulse;
      const sy = (1 + this.inflate * 0.12 - this.squash * 0.1 - bob + puffPulse) * head;
      this.setScale(sx, sy);

      if (this.glow) {
        this.glow.setPosition(this.x, this.y + 2);
        this.glow.setTint(form.color);
        this.glow.setScale(
          0.92 + this.inflate * 0.22 + this.chestPuff * 0.18 + Math.sin(this.scene.time.now * 0.006) * 0.03
        );
        this.glow.setAlpha((this.dead ? 0 : 0.26) + this.inflate * 0.14 + this.chestPuff * 0.1);
      }
      if (this.look) this.look.update();
      if (this.shieldAura) {
        this.shieldAura.setPosition(this.x, this.y + 2);
        this.shieldAura.setAlpha(
          this.dead || this.shieldTime <= 0 ? 0 : 0.24 + Math.sin(this.scene.time.now * 0.012) * 0.08
        );
        this.shieldAura.setScale(1.08 + Math.sin(this.scene.time.now * 0.01) * 0.06);
      }
      if (this.shadow) {
        this.shadow.setPosition(this.x, this.y + 28);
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
        this.scene.ringFX(this.x, this.y, 90, 0xb8ff9f, 420);
        this.scene.sparkleBurst(this.x, this.y, 0xd8ffc8, 18);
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
