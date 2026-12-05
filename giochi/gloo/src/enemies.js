/* ==========================================================
   Nemici e IA. Ogni creatura può essere aspirata e concede
   una mutazione (tranne i servitori del boss).
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  const TYPES = {
    spike: {
      tex: 'enemy_spike', hp: 24, grant: 'spiky', speed: 58, walker: true,
      damage: 12, bw: 34, bh: 30, pull: 1, color: 0x9b7bff
    },
    pyro: {
      tex: 'enemy_pyro', hp: 30, grant: 'pyro', flyer: true, speed: 44,
      damage: 12, bw: 26, bh: 34, pull: 1.1, color: 0xff8a4d
    },
    spark: {
      tex: 'enemy_spark', hp: 30, grant: 'spark', flyer: true, speed: 18,
      damage: 14, bw: 30, bh: 30, pull: 1.1, color: 0xffd75e
    },
    golem: {
      tex: 'enemy_golem', hp: 72, grant: 'heavy', walker: true, speed: 34,
      damage: 18, bw: 44, bh: 48, pull: 0.28, color: 0xffb066
    },
    drone: {
      tex: 'enemy_drone', hp: 32, grant: 'blade', flyer: true, speed: 40,
      damage: 14, bw: 42, bh: 26, pull: 0.95, color: 0x54e7c3
    },
    stalker: {
      tex: 'enemy_stalker', hp: 34, grant: 'spark', flyer: true, speed: 96,
      damage: 14, bw: 34, bh: 28, pull: 1.15, color: 0x7dffd8, ambush: true
    },
    wisp: {
      tex: 'enemy_wisp', hp: 40, grant: 'spark', flyer: true, speed: 38,
      damage: 14, bw: 30, bh: 32, pull: 1.05, color: 0x6ff3ff
    },
    sentinel: {
      tex: 'enemy_sentinel', hp: 95, grant: 'heavy', walker: true, speed: 26,
      damage: 20, bw: 46, bh: 54, pull: 0.24, color: 0x8d7bff
    },
    chrono: {
      tex: 'enemy_chrono', hp: 36, grant: 'time', flyer: true, speed: 66,
      damage: 12, bw: 26, bh: 26, pull: 1.1, color: 0x9fe8ff
    },
    grub: {
      tex: 'enemy_grub', hp: 50, grant: 'blast', walker: true, speed: 40,
      damage: 16, bw: 38, bh: 30, pull: 0.8, color: 0xffc45e
    },
    frost: {
      tex: 'enemy_frost', hp: 38, grant: 'frost', flyer: true, speed: 44,
      damage: 12, bw: 28, bh: 28, pull: 1.1, color: 0xa8e8ff
    },
    ray: {
      tex: 'enemy_ray', hp: 42, grant: 'laser', flyer: true, speed: 34,
      damage: 14, bw: 34, bh: 26, pull: 1.0, color: 0xff5f8a
    },
    snail: {
      tex: 'enemy_snail', hp: 46, grant: 'mine', walker: true, speed: 24,
      damage: 14, bw: 36, bh: 28, pull: 0.85, color: 0xffd166
    },
    crab: {
      tex: 'enemy_crab', hp: 60, grant: 'shield', walker: true, speed: 30,
      damage: 16, bw: 40, bh: 30, pull: 0.7, color: 0xb8ff9f
    },
    gale: {
      tex: 'enemy_gale', hp: 36, grant: 'wind', flyer: true, speed: 52,
      damage: 12, bw: 26, bh: 26, pull: 1.15, color: 0xd8ffff
    },
    eel: {
      tex: 'enemy_eel', hp: 46, grant: 'chain', flyer: true, speed: 46,
      damage: 14, bw: 34, bh: 24, pull: 1.0, color: 0xe8ff5e
    },
    beetle: {
      tex: 'enemy_beetle', hp: 54, grant: 'meteor', walker: true, speed: 32,
      damage: 16, bw: 38, bh: 30, pull: 0.8, color: 0xff7a3d
    },
    cat: {
      tex: 'enemy_cat', hp: 38, grant: 'blink', flyer: true, speed: 70,
      damage: 12, bw: 28, bh: 28, pull: 1.1, color: 0xc08bff
    },
    chime: {
      tex: 'enemy_chime', hp: 40, grant: 'song', flyer: true, speed: 38,
      damage: 12, bw: 28, bh: 28, pull: 1.1, color: 0xff9ae6
    },
    slug: {
      tex: 'enemy_slug', hp: 48, grant: 'venom', walker: true, speed: 22,
      damage: 14, bw: 38, bh: 24, pull: 0.9, color: 0x8dff5e
    },
    hound: {
      tex: 'enemy_hound', hp: 44, grant: 'pyro', walker: true, speed: 78,
      damage: 16, bw: 38, bh: 26, pull: 0.85, color: 0xff9a4d
    },
    forge: {
      tex: 'enemy_forge', hp: 40, grant: 'spark', flyer: true, speed: 40,
      damage: 14, bw: 28, bh: 28, pull: 1.05, color: 0xffb347
    },
    slag: {
      tex: 'enemy_slag', hp: 100, grant: 'heavy', walker: true, speed: 28,
      damage: 20, bw: 48, bh: 50, pull: 0.22, color: 0xff6a3d
    },
    minion: {
      tex: 'enemy_minion', hp: 12, grant: null, flyer: true, speed: 92,
      damage: 10, bw: 22, bh: 22, pull: 1.4, color: 0xc08bff
    }
  };

  G.EnemyTypes = TYPES;

  G.Enemy = class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type) {
      const def = TYPES[type];
      super(scene, x, y, def.tex);
      scene.add.existing(this);
      scene.physics.add.existing(this);

      this.type = type;
      this.def = def;
      this.hp = def.hp;
      this.maxHp = def.hp;
      this.grant = def.grant;
      this.damage = def.damage;
      this.speed = def.speed;
      this.isFlyer = !!def.flyer;
      this.pullResist = def.pull;
      this.pullable = true;
      this.dead = false;
      this.swallowing = false;
      this.stunTimer = 0;
      this.pullTimer = 0;
      this.flashTimer = 0;
      this.dir = Math.random() > 0.5 ? 1 : -1;
      this.spawnX = x;
      this.spawnY = y;
      this.baseY = y;
      this.phase = Math.random() * Math.PI * 2;
      this.zapTimer = 1.4 + Math.random();
      this.zapTelegraph = 0;
      this.shootTimer = 1.6 + Math.random();
      this.slamTimer = 1.8 + Math.random() * 1.6;
      this.blinkTimer = 1.4 + Math.random() * 1.2;
      this.lobTimer = 1.6 + Math.random();
      this.poisonTimer = 0;
      this.poisonTick = 0;
      this.hitPause = 0;
      this.spin = 0;
      this.hidden = !!def.ambush;
      this.ambushTimer = 0.55;
      this.marker = null;
      this.markerGlow = null;

      this.setDepth(G.DEPTH.ENEMY);
      this.body.setSize(def.bw, def.bh);
      this.body.setOffset((this.width - def.bw) / 2, this.height - def.bh);

      if (this.hidden) {
        this.setVisible(false);
        this.body.enable = false;
        this.pullable = false;
        this.marker = scene.add.image(x, y, 'crystal_wall');
        this.marker.setDepth(G.DEPTH.ENEMY - 2);
        this.markerGlow = scene.add.image(x, y, 'glow');
        this.markerGlow.setDepth(G.DEPTH.ENEMY - 3);
        this.markerGlow.setBlendMode(Phaser.BlendModes.ADD);
        this.markerGlow.setTint(0xc08bff);
        this.markerGlow.setAlpha(0.36);
        this.markerGlow.setScale(0.95);
        this.markerRing = scene.add.image(x, y, 'ring');
        this.markerRing.setDepth(G.DEPTH.ENEMY - 3);
        this.markerRing.setBlendMode(Phaser.BlendModes.ADD);
        this.markerRing.setTint(0xc08bff);
        this.markerRing.setAlpha(0.28);
        this.markerRing.setScale(0.3);
        scene.tweens.add({
          targets: this.markerRing,
          scale: 0.45,
          alpha: 0.08,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }

      if (this.isFlyer) {
        this.body.setAllowGravity(false);
        this.body.setDrag(0, 0);
      } else {
        this.setCollideWorldBounds(true);
        this.setDragX(700);
        this.setMaxVelocity(220, 900);
        this.setVelocityX(this.dir * this.speed);
      }
      this.setFlipX(this.dir < 0);

      // Stato del livello di animazione (vedi animate()).
      this.baseSX = this.scaleX;
      this.baseSY = this.scaleY;
      this.aSquash = 0; // >0 schiacciato, <0 allungato; torna a 0 con una molla
      this.aSquashVel = 0;
      this.animTilt = 0;
      this.stepT = Math.random() * 10;
      this.prevFlip = this.flipX;
      this.prevTimers = {};
      this.heavy = def.pull < 0.35; // golem, sentinella, golem di scorie: passi pesanti
    }

    update(dt, time) {
      if (!this.active || this.dead) return;
      if (this.hidden) {
        this.updateAmbush(dt, time);
        return;
      }
      // L'inclinazione di animazione si toglie prima dell'IA (che può impostare
      // la sua rotazione) e si riaggiunge dopo.
      this.rotation -= this.animTilt || 0;
      this.updateAI(dt, time);
      if (this.active && !this.dead && !this.hidden) this.animate(dt, time);
    }

    /* Animazione procedurale comune a tutti i nemici: respiro, passi per chi
       cammina (più lenti e pesanti per i giganti), inclinazione in volo,
       rimbalzo a molla quando si gira, viene colpito o attacca. */
    animate(dt, time) {
      const step = Math.min(dt, 1 / 30);
      this.aSquashVel += (-220 * this.aSquash - 12 * this.aSquashVel) * step;
      this.aSquash = Math.max(-1, Math.min(1, this.aSquash + this.aSquashVel * step));

      // si è girato: piccola schiacciata
      if (this.flipX !== this.prevFlip) {
        this.prevFlip = this.flipX;
        this.aSquash = Math.max(this.aSquash, 0.3);
      }
      // ha appena attaccato (un timer di attacco è ripartito): si allunga di scatto
      for (const k of ['shootTimer', 'lobTimer', 'slamTimer', 'zapTimer', 'blinkTimer']) {
        const v = this[k];
        if (typeof v !== 'number') continue;
        const prev = this.prevTimers[k];
        if (prev !== undefined && v > prev + 0.5) {
          this.aSquash = k === 'slamTimer' ? 0.8 : -0.6;
          this.aSquashVel = 0;
        }
        this.prevTimers[k] = v;
      }

      const vx = this.body ? this.body.velocity.x : 0;
      const vy = this.body ? this.body.velocity.y : 0;
      let sx = 1;
      let sy = 1;
      let tilt = 0;
      const breathe = Math.sin(time * 0.005 + this.phase);

      if (this.isFlyer) {
        // respiro/battito ampio, inclinato nel verso del moto
        sy += breathe * 0.05;
        sx -= breathe * 0.035;
        const maxV = Math.max(30, this.speed * 2.4);
        tilt = U.clamp(vx / maxV, -1, 1) * 0.16;
        sy += U.clamp(Math.abs(vy) / 400, 0, 1) * 0.04;
      } else {
        sy += breathe * 0.015;
        const onGround = this.body && (this.body.blocked.down || this.body.touching.down);
        const moving = onGround && Math.abs(vx) > 8;
        if (moving) {
          const prevPhase = Math.floor(this.stepT / Math.PI);
          this.stepT += dt * (this.heavy ? 6 : 10) * U.clamp(Math.abs(vx) / Math.max(20, this.speed), 0.5, 1.6);
          const s = Math.abs(Math.sin(this.stepT));
          const amp = this.heavy ? 0.04 : 0.06;
          sy += s * amp;
          sx -= s * amp * 0.6;
          tilt = Math.sin(this.stepT) * (this.heavy ? 0.035 : 0.07);
          // a ogni passo dei giganti: sbuffo di polvere sotto i piedi
          if (this.heavy && Math.floor(this.stepT / Math.PI) !== prevPhase) {
            this.aSquash = Math.max(this.aSquash, 0.25);
            this.scene.dustPuff(this.x - this.dir * 10, this.body.bottom - 2, 0x6b5a4a, 2);
          }
        }
      }

      // Durante il risucchio la scala la decide il tornado: qui solo l'inclinazione.
      if (this.pullTimer <= 0) {
        this.setScale(
          this.baseSX * (sx + this.aSquash * 0.13),
          this.baseSY * (sy - this.aSquash * 0.13)
        );
      }
      this.animTilt = U.approach(this.animTilt, this.pullTimer > 0 ? 0 : tilt, dt * 1.5);
      this.rotation += this.animTilt;
    }

    updateAI(dt, time) {
      if (!this.active || this.dead) return;

      if (this.hidden) {
        this.updateAmbush(dt, time);
        return;
      }

      this.stunTimer = Math.max(0, this.stunTimer - dt);
      this.pullTimer = Math.max(0, this.pullTimer - dt);
      this.hitPause = Math.max(0, this.hitPause - dt);

      if (this.poisonTimer > 0) {
        this.poisonTimer -= dt;
        this.poisonTick -= dt;
        if (this.poisonTick <= 0) {
          this.poisonTick = 0.55;
          this.hp -= 4;
          this.flashTimer = 0.08;
          this.setTint(0x8dff5e);
          this.scene.sparkleBurst(this.x, this.y, 0x8dff5e, 4);
          if (this.hp <= 0) {
            this.die(false);
            return;
          }
        }
      }

      if (this.flashTimer > 0) {
        this.flashTimer -= dt;
        if (this.flashTimer <= 0) this.clearTint();
      }

      if (this.pullTimer > 0) return;
      if (this.stunTimer > 0) return;

      if (this.type === 'spike' || this.type === 'golem') {
        this.updateWalker(dt);
      } else if (this.type === 'pyro') {
        this.updatePyro(dt, time);
      } else if (this.type === 'spark') {
        this.updateSpark(dt, time);
      } else if (this.type === 'drone') {
        this.updateDrone(dt, time);
      } else if (this.type === 'minion') {
        this.updateMinion(dt);
      } else if (this.type === 'stalker') {
        this.updateStalker(dt, time);
      } else if (this.type === 'wisp') {
        this.updateWisp(dt, time);
      } else if (this.type === 'sentinel') {
        this.updateSentinel(dt, time);
      } else if (this.type === 'chrono') {
        this.updateChrono(dt, time);
      } else if (this.type === 'grub') {
        this.updateGrub(dt, time);
      } else if (this.type === 'frost' || this.type === 'gale' || this.type === 'chime') {
        this.updatePyro(dt, time);
      } else if (this.type === 'ray' || this.type === 'eel') {
        this.updateDrone(dt, time);
      } else if (this.type === 'snail' || this.type === 'crab' || this.type === 'slug') {
        this.updateWalker(dt);
      } else if (this.type === 'beetle') {
        this.updateGrub(dt, time);
      } else if (this.type === 'cat') {
        this.updateChrono(dt, time);
      } else if (this.type === 'hound' || this.type === 'slag') {
        this.updateWalker(dt);
      } else if (this.type === 'forge') {
        this.updateDrone(dt, time);
      }
    }

    updateAmbush(dt, time) {
      // Il gruppo fisico può riattivare il corpo: mentre è nascosto deve
      // restare immobile nella parete.
      if (this.body) {
        this.body.setAllowGravity(false);
        this.body.setVelocity(0, 0);
        this.body.enable = false;
      }
      if (this.marker) {
        const pulse = 1 + Math.sin(time * 0.006 + this.phase) * 0.035;
        this.marker.setScale(pulse);
        this.marker.setAlpha(0.82 + Math.sin(time * 0.009) * 0.12);
      }
      if (this.markerGlow) {
        this.markerGlow.setAlpha(0.3 + Math.sin(time * 0.005 + this.phase) * 0.14);
      }
      const p = this.scene.player;
      if (!p || p.dead) return;
      const d = Math.hypot(p.x - this.x, p.y - this.y);
      if (d < 300) {
        this.ambushTimer -= dt;
        if (this.marker) {
          this.marker.setTint(0xffb0e0);
          this.marker.x = this.x + Math.sin(time * 0.04) * 1.5;
        }
        if (this.markerGlow) this.markerGlow.setScale(1.12);
        if (this.ambushTimer <= 0) this.emerge();
      }
    }

    emerge() {
      if (!this.hidden || this.dead) return;
      this.hidden = false;
      this.pullable = true;
      this.setVisible(true);
      this.setAlpha(1);
      if (this.body) {
        this.body.setAllowGravity(false);
        this.body.enable = true;
      }
      if (this.marker) {
        this.marker.destroy();
        this.marker = null;
      }
      if (this.markerGlow) {
        this.markerGlow.destroy();
        this.markerGlow = null;
      }
      if (this.markerRing) {
        this.markerRing.destroy();
        this.markerRing = null;
      }
      const p = this.scene.player;
      let vx = 0;
      let vy = -80;
      if (p) {
        const dx = p.x - this.x;
        const dy = p.y - this.y;
        const dd = Math.hypot(dx, dy) || 1;
        vx = (dx / dd) * 210;
        vy = (dy / dd) * 150 - 50;
      }
      this.setVelocity(vx, vy);
      this.setTint(0xffffff);
      this.scene.sparkleBurst(this.x, this.y, 0xc08bff, 16);
      this.scene.spawnBurst(this.x, this.y, 'crystal_wall', 4, {
        speed: { min: 40, max: 160 },
        scale: { start: 0.6, end: 0 },
        lifespan: 500,
        blendMode: 'NORMAL',
        gravityY: 240
      });
      this.scene.cameras.main.shake(90, 0.003);
      G.Audio.sfx('enemyDie');
      if (this.scene.time) {
        this.scene.time.delayedCall(90, () => {
          if (this.active) this.clearTint();
        });
      }
    }

    updateWalker(dt) {
      const aheadX = this.x + this.dir * (this.type === 'golem' ? 30 : 24);
      const footY = this.body.bottom + 8;
      let solid = true;
      if (this.scene.isSolidAtWorld) solid = this.scene.isSolidAtWorld(aheadX, footY);
      if (!solid || this.body.blocked.left || this.body.blocked.right) {
        this.dir *= -1;
        this.setFlipX(this.dir < 0);
      }
      if (Math.abs(this.x - this.spawnX) > 150) {
        this.dir = this.x > this.spawnX ? -1 : 1;
        this.setFlipX(this.dir < 0);
      }
      this.setVelocityX(this.dir * this.speed);
    }

    updatePyro(dt, time) {
      const p = this.scene.player;
      let targetX = this.spawnX + Math.sin(time * 0.0012 + this.phase) * 60;
      let targetY = this.baseY + Math.sin(time * 0.002 + this.phase) * 18;
      if (p && !p.dead) {
        const dx = p.x - this.x;
        const dy = p.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 300) {
          targetX = p.x;
          targetY = p.y - 6;
          this.setFlipX(dx < 0);
        }
      }
      const vx = U.clamp((targetX - this.x) * 1.8, -this.speed * 2.4, this.speed * 2.4);
      const vy = U.clamp((targetY - this.y) * 2.2, -90, 90);
      this.setVelocity(vx, vy + Math.sin(time * 0.005 + this.phase) * 18);
    }

    updateSpark(dt, time) {
      const p = this.scene.player;
      this.setVelocity(
        Math.sin(time * 0.001 + this.phase) * 18,
        Math.cos(time * 0.0013 + this.phase) * 22
      );
      this.zapTimer -= dt;
      if (this.zapTimer <= 1.2 && this.zapTelegraph <= 0) {
        this.zapTelegraph = 1;
        const warn = this.scene.add.image(this.x, this.y, 'warning');
        warn.setDepth(G.DEPTH.FX);
        warn.setScale(1.4);
        warn.setAlpha(0.75);
        this.scene.tweens.add({
          targets: warn,
          scale: 2.1,
          alpha: 0,
          duration: 900,
          ease: 'Quad.easeIn',
          onComplete: () => {
            if (p && !p.dead) {
              const d = Math.hypot(p.x - this.x, p.y - this.y);
              if (d < 105) p.takeDamage(14, this.x);
            }
            this.scene.sparkBurst(this.x, this.y, 100, 16);
            G.Audio.sfx('spark');
            warn.destroy();
          }
        });
      }
      if (this.zapTimer <= 0) {
        this.zapTimer = 2.6 + Math.random() * 1.4;
        this.zapTelegraph = 0;
      }
    }

    updateDrone(dt, time) {
      const p = this.scene.player;
      this.setVelocity(
        Math.sin(time * 0.0011 + this.phase) * 26,
        Math.cos(time * 0.0017 + this.phase) * 16
      );
      this.rotation = Math.sin(time * 0.002 + this.phase) * 0.08;
      this.shootTimer -= dt;
      if (this.shootTimer <= 0 && p && !p.dead) {
        this.shootTimer = 2.7 + Math.random() * 0.8;
        const dx = p.x - this.x;
        const dy = p.y - this.y;
        const d = Math.hypot(dx, dy) || 1;
        this.scene.spawnEnemyProjectile({
          texture: 'blade_proj',
          x: this.x,
          y: this.y + 10,
          vx: (dx / d) * 300,
          vy: (dy / d) * 300 - 60,
          gravity: 240,
          damage: 10,
          life: 2,
          spin: 14,
          scale: 0.9
        });
        G.Audio.sfx('blade');
      }
    }

    updateStalker(dt, time) {
      const p = this.scene.player;
      if (!p || p.dead) return;
      const dx = p.x - this.x;
      const dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      const speed = this.speed;
      this.setVelocity(
        (dx / d) * speed,
        (dy / d) * speed + Math.sin(time * 0.006 + this.phase) * 24
      );
      this.setFlipX(dx < 0);
      this.rotation = Math.sin(time * 0.004 + this.phase) * 0.08;
    }

    updateMinion(dt) {
      const p = this.scene.player;
      if (!p || p.dead) return;
      const dx = p.x - this.x;
      const dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.setVelocity((dx / d) * this.speed, (dy / d) * this.speed);
      this.setFlipX(dx < 0);
      this.spin += dt * 3;
      this.rotation = Math.sin(this.spin) * 0.14;
    }

    updateWisp(dt, time) {
      const p = this.scene.player;
      let targetX = this.spawnX + Math.sin(time * 0.0011 + this.phase) * 74;
      let targetY = this.baseY + Math.sin(time * 0.0018 + this.phase) * 22;
      let dist = 0;
      if (p && !p.dead) {
        const dx = p.x - this.x;
        const dy = p.y - 20 - this.y;
        dist = Math.hypot(dx, dy);
        if (dist < 430) {
          targetX = p.x - Math.sign(dx || 1) * 130;
          targetY = p.y - 44;
          this.setFlipX(dx < 0);
        }
      }
      const vx = U.clamp((targetX - this.x) * 1.35, -this.speed * 2.2, this.speed * 2.2);
      const vy = U.clamp((targetY - this.y) * 1.8, -72, 72);
      this.setVelocity(vx, vy + Math.sin(time * 0.004 + this.phase) * 14);
      this.rotation = Math.sin(time * 0.0022 + this.phase) * 0.07;

      this.shootTimer -= dt;
      if (this.shootTimer <= 0 && p && !p.dead && dist < 560) {
        this.shootTimer = 2.5 + Math.random() * 1.1;
        const sx = this.x;
        const sy = this.y + 6;
        const dx = p.x - sx;
        const dy = p.y - 8 - sy;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 250;
        for (let i = -1; i <= 1; i += 2) {
          this.scene.spawnEnemyProjectile({
            texture: 'echo_orb',
            x: sx,
            y: sy,
            vx: (dx / d) * speed + i * 34,
            vy: (dy / d) * speed + i * 12,
            gravity: 0,
            damage: 12,
            life: 3.1,
            spin: 6,
            scale: 1.1
          });
        }
        G.Audio.sfx('spark');
        this.scene.sparkleBurst(this.x, this.y, 0x6ff3ff, 6);
      }
    }

    updateSentinel(dt, time) {
      this.updateWalker(dt);
      const p = this.scene.player;
      if (!p || p.dead) return;
      const dist = Math.hypot(p.x - this.x, p.y - this.y);
      this.slamTimer -= dt;
      if (this.slamTimer <= 0 && dist < 360) {
        this.slamTimer = 3.1 + Math.random() * 1.2;
        this.scene.ringFX(this.x, this.y + 26, 118, 0x8d7bff, 460);
        this.scene.dustPuff(this.x, this.y + 24, 0x4c5480, 6);
        this.scene.cameras.main.shake(170, 0.006);
        G.Audio.sfx('pound');
        if (dist < 150) p.takeDamage(14, this.x);
        this.scene.sparkleBurst(this.x, this.y - 10, 0x6ff3ff, 10);
      }
      // il nucleo pulsa
      this.rotation = Math.sin(time * 0.0016 + this.phase) * 0.02;
    }

    updateChrono(dt, time) {
      const p = this.scene.player;
      let tx = this.spawnX + Math.sin(time * 0.0014 + this.phase) * 50;
      let ty = this.baseY + Math.cos(time * 0.0018 + this.phase) * 18;
      if (p && !p.dead) {
        const dx = p.x - this.x;
        const dy = p.y - 40 - this.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 340) {
          tx = p.x - (dx / d) * 120;
          ty = p.y - 40 - (dy / d) * 80;
          this.setFlipX(dx < 0);
        }
      }
      const vx = U.clamp((tx - this.x) * 2.2, -this.speed * 2.6, this.speed * 2.6);
      const vy = U.clamp((ty - this.y) * 2.2, -this.speed * 2.2, this.speed * 2.2);
      this.setVelocity(vx, vy);
      this.rotation = Math.sin(time * 0.005 + this.phase) * 0.16;
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0 && p && !p.dead) {
        this.blinkTimer = 2.2 + Math.random() * 1.2;
        this.scene.sparkleBurst(this.x, this.y, 0x9fe8ff, 10);
        const a = Math.random() * Math.PI * 2;
        this.setPosition(
          U.clamp(p.x + Math.cos(a) * 150, 60, this.scene.worldW - 60),
          U.clamp(p.y - 40 + Math.sin(a) * 100, 80, this.scene.worldH - 60)
        );
        if (this.body) this.body.reset(this.x, this.y);
        this.scene.sparkleBurst(this.x, this.y, 0xd8ffff, 10);
        this.setAlpha(0.7);
        this.scene.tweens.add({ targets: this, alpha: 1, duration: 220 });
      }
    }

    updateGrub(dt, time) {
      this.updateWalker(dt);
      const p = this.scene.player;
      if (!p || p.dead) return;
      const d = Math.hypot(p.x - this.x, p.y - this.y);
      this.lobTimer -= dt;
      if (this.lobTimer <= 0 && d < 360) {
        this.lobTimer = 2.4 + Math.random() * 1.2;
        const dx = p.x - this.x;
        const t = 0.9;
        const vx = U.clamp(dx / t, -300, 300);
        this.scene.spawnEnemyProjectile({
          texture: 'bomb',
          x: this.x,
          y: this.y - 16,
          vx: vx,
          vy: -260,
          gravity: 560,
          damage: 12,
          life: 2.4,
          spin: 5,
          scale: 0.9
        });
        G.Audio.sfx('fire');
      }
      this.rotation = Math.sin(time * 0.003 + this.phase) * 0.04;
    }

    hit(amount, fromX) {
      if (this.dead || this.swallowing || this.hidden) return;
      this.hp -= amount;
      this.flashTimer = 0.09;
      this.setTintFill(0xffffff);
      const dir = fromX === undefined ? 1 : this.x >= fromX ? 1 : -1;
      this.setVelocityX(this.body.velocity.x + dir * 160);
      if (this.isFlyer) this.setVelocityY(this.body.velocity.y - 60);
      this.stunTimer = 0.14;
      // rimbalzo da colpo: si schiaccia e oscilla
      this.aSquash = 0.75;
      this.aSquashVel = 0;
      G.Audio.sfx('enemyHit');
      this.scene.sparkleBurst(this.x, this.y, this.def.color, 5);
      if (this.hp <= 0) this.die(false);
    }

    clearAmbushMarker() {
      if (this.marker) {
        this.marker.destroy();
        this.marker = null;
      }
      if (this.markerGlow) {
        this.markerGlow.destroy();
        this.markerGlow = null;
      }
      if (this.markerRing) {
        this.markerRing.destroy();
        this.markerRing = null;
      }
    }

    die(silent) {
      if (this.dead) return;
      this.dead = true;
      this.clearAmbushMarker();
      if (this.body) this.body.enable = false;
      if (!silent) {
        G.Audio.sfx('enemyDie');
        // Colpo: il nemico diventa bianco e si gonfia per un attimo, poi esplode.
        const sx = this.scaleX, sy = this.scaleY;
        const color = this.def.color;
        this.setTintFill(0xffffff);
        this.scene.glowFlash(this.x, this.y, 0xffffff, 0.9, 140);
        this.scene.tweens.add({
          targets: this,
          scaleX: sx * 1.3,
          scaleY: sy * 0.8,
          duration: 60,
          ease: 'Quad.easeOut',
          onComplete: () => {
            if (!this.scene) return;
            const sc = this.scene;
            sc.spawnBurst(this.x, this.y, 'spark', 14, {
              speed: { min: 50, max: 200 },
              scale: { start: 1, end: 0 },
              tint: color,
              lifespan: 500,
              blendMode: 'ADD',
              gravityY: 160
            });
            sc.shardBurst(this.x, this.y, color, 8, 1);
            sc.ringFX(this.x, this.y, 46, color, 320);
            sc.dustPuff(this.x, this.y, color, 4);
            sc.cameras.main.shake(90, 0.004);
            sc.tweens.add({
              targets: this,
              scaleX: 0.2,
              scaleY: 0.2,
              alpha: 0,
              angle: 120,
              duration: 160,
              onComplete: () => this.destroy()
            });
          }
        });
      } else {
        this.scene.tweens.add({
          targets: this,
          scaleX: 0.2,
          scaleY: 0.2,
          alpha: 0,
          duration: 180,
          onComplete: () => this.destroy()
        });
      }
      if (this.scene.onEnemyDead) this.scene.onEnemyDead(this);
    }

    swallowed() {
      this.dead = true;
      this.swallowing = true;
      this.clearAmbushMarker();
      if (this.body) this.body.enable = false;
      this.scene.tweens.add({
        targets: this,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        duration: 120,
        onComplete: () => this.destroy()
      });
      if (this.scene.onEnemyDead) this.scene.onEnemyDead(this);
    }

    touchPlayer() {
      const p = this.scene.player;
      if (!p || p.dead || this.hidden) return;
      p.takeDamage(this.damage, this.x);
      const dir = p.x < this.x ? -1 : 1;
      p.setVelocityX(dir * 220);
    }
  };

  /* Helper di spawn usato dalle scene. */
  G.spawnEnemy = function (scene, type, tx, ty, opts) {
    opts = opts || {};
    const def = TYPES[type];
    if (!def) return null;
    let x = tx * 32 + 16;
    let y = ty * 32 + 16;
    if (!def.flyer) y = ty * 32 - 8;
    // Evita di far nascere una creatura dentro una piattaforma/parete.
    if (scene.isSolidAtWorld) {
      for (let d = 32; d <= 128; d += 32) {
        if (!scene.isSolidAtWorld(x, y - d)) {
          y -= d;
          break;
        }
      }
    }
    const e = new G.Enemy(scene, x, y, type);
    e.spawnDef = { type, tx, ty, opts };
    if (scene.enemies) scene.enemies.push(e);
    if (scene.enemyGroup && scene.enemyGroup.children) scene.enemyGroup.add(e);
    // Il gruppo può riabilitare il body: gli ambusher devono restare spenti.
    if (e.hidden && e.body) {
      e.body.setAllowGravity(false);
      e.body.setVelocity(0, 0);
      e.body.enable = false;
    }
    return e;
  };
})();
