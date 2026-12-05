/* ==========================================================
   VacuumSystem — cono aspirante, fisica di attrazione,
   ingestione nemici e calamita per i cristalli.
   ========================================================== */
(function () {
  const G = window.GLOO;

  G.VacuumSystem = class VacuumSystem {
    constructor(player) {
      this.player = player;
      this.scene = player.scene;
      this.active = false;

      // Tornado aspirante: un vortice animato che parte dalla bocca.
      this.tornado = this.scene.add.graphics();
      this.tornado.setDepth(G.DEPTH.FX);
      this.tornado.setBlendMode(Phaser.BlendModes.ADD);

      this.mouthGlow = this.scene.add.image(0, 0, 'glow');
      this.mouthGlow.setDepth(G.DEPTH.FX - 1);
      this.mouthGlow.setBlendMode(Phaser.BlendModes.ADD);
      this.mouthGlow.setTint(0x6ff3ff);
      this.mouthGlow.setAlpha(0);
      this.mouthGlow.setScale(0.55);

      // alone allungato lungo l'imbuto: dà volume al tornado
      this.funnelGlow = this.scene.add.image(0, 0, 'glow');
      this.funnelGlow.setDepth(G.DEPTH.FX - 1);
      this.funnelGlow.setBlendMode(Phaser.BlendModes.ADD);
      this.funnelGlow.setTint(0x2fb8e8);
      this.funnelGlow.setAlpha(0);

      this.target = null;
      this.phase = Math.random() * Math.PI * 2;

      this.t = 0;
      this.suckSound = false;
      this.crystalTick = 0;
    }

    update(dt) {
      const p = this.player;
      const canUse = p.abilities.formKey === 'base' && !p.dead && !this.scene.finished;
      const want = canUse && p.controls && p.controls.state.action;
      this.active = !!want;
      p.vacuuming = this.active;
      this.t += dt;

      if (!this.active) {
        this.tornado.clear();
        this.mouthGlow.setAlpha(0);
        this.funnelGlow.setAlpha(0);
        this.target = null;
        if (this.suckSound) {
          G.Audio.vacuumStop();
          this.suckSound = false;
        }
        return;
      }

      if (!this.suckSound) {
        G.Audio.vacuumStart();
        this.suckSound = true;
      }

      const facing = p.facing;
      // Il tornado parte dalla BOCCA dell'omino, non dalla cima della testa.
      const mouthX = p.x + facing * 8;
      const mouthY = p.y - 6;
      const range = 255 + G.upgradeStats().range;
      const halfAngle = 0.62;

      // Bersaglio principale: il nemico più vicino nel cono.
      const inCone = (e) => {
        if (!e || !e.active || e.dead || e.hidden || e.pullable === false) return false;
        const dx = e.x - mouthX;
        const dy = e.y - mouthY;
        if (dx * facing < -12) return false;
        const dist = Math.hypot(dx, dy);
        if (dist > range || dist < 1) return false;
        if (Math.abs(dy) > 22 + dist * Math.tan(halfAngle)) return false;
        return true;
      };

      if (this.target && !inCone(this.target)) this.target = null;
      if (!this.target && this.scene.enemies) {
        let best = null;
        let bestD = Infinity;
        for (const e of this.scene.enemies) {
          if (!inCone(e)) continue;
          const d = Math.hypot(e.x - mouthX, e.y - mouthY);
          if (d < bestD) {
            bestD = d;
            best = e;
          }
        }
        this.target = best;
      }

      // Nemici nel cono: l'uncino tira il bersaglio, gli altri vengono risucchiati.
      if (this.scene.enemies) {
        for (const e of this.scene.enemies) {
          if (!inCone(e)) continue;
          const dx = e.x - mouthX;
          const dy = e.y - mouthY;
          const dist = Math.hypot(dx, dy) || 1;
          const resist = e.pullResist === undefined ? 1 : e.pullResist;
          const nx = dx / dist;
          const ny = dy / dist;
          const primary = e === this.target;
          const pullSpeed = (primary ? 760 : 540) * resist;
          let vx = -nx * pullSpeed;
          let vy = -ny * pullSpeed;
          if (primary) {
            // Piccola oscillazione perpendicolare: il nemico "guizza" mentre
            // viene trascinato dalla corda.
            const swing = Math.sin(this.t * 9 + this.phase) * 95;
            vx += -ny * swing;
            vy += nx * swing;
          }
          e.pullTimer = 0.16;
          e.stunTimer = Math.max(e.stunTimer || 0, 0.25);
          e.body.setVelocity(
            G.U.approach(e.body.velocity.x, vx, 2600 * dt),
            G.U.approach(e.body.velocity.y, vy, 2600 * dt)
          );
          e.setFlipX(dx > 0 ? false : true);

          if (dist < 44 + (e.swallowRadius || 0)) {
            this.swallow(e);
          }
        }
      }

      // VFX del tornado
      this.drawTornado(mouthX, mouthY, facing, range);

      // crystals get sucked in
      this.crystalTick -= dt;
      if (this.scene.crystals && this.crystalTick <= 0) {
        this.crystalTick = 0.05;
        for (const c of this.scene.crystals) {
          if (!c.alive) continue;
          const dx = c.x - mouthX;
          const dy = c.y - mouthY;
          if (dx * facing < -10) continue;
          const dist = Math.hypot(dx, dy);
          if (dist > range - 10) continue;
          if (Math.abs(dy) > 24 + dist * 0.62) continue;
          c.pull = { x: p.x, y: p.y - 10, t: 0.3 };
        }
      }

      // boss hook: seeds / projectiles inside the cone
      if (this.scene.onVacuumCone) this.scene.onVacuumCone(mouthX, mouthY, facing, range);
    }

    hide() {
      this.active = false;
      this.player.vacuuming = false;
      if (this.tornado) this.tornado.clear();
      if (this.mouthGlow) this.mouthGlow.setAlpha(0);
      if (this.funnelGlow) this.funnelGlow.setAlpha(0);
      this.target = null;
      if (this.suckSound) {
        G.Audio.vacuumStop();
        this.suckSound = false;
      }
    }

    drawTornado(mx, my, facing, range) {
      const g = this.tornado;
      g.clear();

      const target = this.target;
      let tx;
      let ty;
      if (target) {
        tx = target.x;
        ty = target.y;
      } else {
        const len = 110 + Math.sin(this.t * 5.5) * 10;
        tx = mx + facing * len;
        ty = my + Math.sin(this.t * 4 + this.phase) * 16;
      }

      const dx = tx - mx;
      const dy = ty - my;
      const dist = Math.hypot(dx, dy) || 1;
      const len = Math.min(range, Math.max(70, dist));
      const ax = dx / dist;
      const ay = dy / dist;
      const px = -ay;
      const py = ax;

      // alone alla bocca
      this.mouthGlow.setPosition(mx, my);
      this.mouthGlow.setAlpha(0.2 + Math.sin(this.t * 16) * 0.06);
      this.mouthGlow.setScale(0.5 + Math.sin(this.t * 12) * 0.05);

      const rTip = 16 + Math.min(26, len * 0.09);
      const radius = (u) => 3 + (rTip - 3) * Math.pow(u, 0.72);

      this.funnelGlow.setPosition(mx + ax * len * 0.55, my + ay * len * 0.55);
      this.funnelGlow.setRotation(Math.atan2(ay, ax));
      this.funnelGlow.setDisplaySize(len * 0.95, rTip * 2.6);
      this.funnelGlow.setAlpha(0.13 + Math.sin(this.t * 8) * 0.03);

      // volume dell'imbuto (strati sovrapposti)
      for (let k = 4; k >= 1; k--) {
        const scale = k / 4;
        g.fillStyle(0x2fb8e8, 0.08);
        g.beginPath();
        g.moveTo(mx + px * 2.5, my + py * 2.5);
        const Nf = 12;
        for (let i = 0; i <= Nf; i++) {
          const u = i / Nf;
          const r = radius(u) * scale;
          g.lineTo(mx + ax * len * u + px * r, my + ay * len * u + py * r);
        }
        for (let i = Nf; i >= 0; i--) {
          const u = i / Nf;
          const r = radius(u) * scale;
          g.lineTo(mx + ax * len * u - px * r, my + ay * len * u - py * r);
        }
        g.closePath();
        g.fillPath();
      }

      // anelli che ruotano lungo l'imbuto
      for (const u of [0.3, 0.55, 0.78, 0.95]) {
        const r = radius(u);
        const cx0 = mx + ax * len * u;
        const cy0 = my + ay * len * u;
        const squash = 0.24 + Math.sin(this.t * 6 + u * 5) * 0.05;
        g.lineStyle(2, 0x9ffcff, 0.22 + u * 0.16);
        g.beginPath();
        for (let i = 0; i <= 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const xx = cx0 + px * Math.cos(a) * r + ax * Math.sin(a) * r * squash;
          const yy = cy0 + py * Math.cos(a) * r + ay * Math.sin(a) * r * squash;
          if (i === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        }
        g.closePath();
        g.strokePath();
      }

      // bande a spirale che ruotano
      const N = 20;
      for (let b = 0; b < 5; b++) {
        const ph = (b * Math.PI * 2) / 5;
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const rr = radius(u);
          const wob = Math.sin(this.t * 14 + u * 10 + ph) * rr * (0.18 + 0.82 * u);
          pts.push({ x: mx + ax * len * u + px * wob, y: my + ay * len * u + py * wob });
        }
        const band = (w, color, alpha) => {
          g.lineStyle(w, color, alpha);
          g.beginPath();
          g.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
          g.strokePath();
        };
        band(5, 0x1f8fbf, 0.22);
        band(2.5, b % 2 ? 0x5bd7ff : 0x8ff6ff, 0.6);
        band(1, 0xffffff, 0.55);
      }

      // bordi dell'imbuto
      for (const side of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const rr = radius(u);
          const wob = Math.sin(this.t * 3.5 + u * 5) * 3 * u;
          pts.push({
            x: mx + ax * len * u + px * (side * rr + wob),
            y: my + ay * len * u + py * (side * rr + wob)
          });
        }
        g.lineStyle(2, 0x9ffcff, 0.22);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
      }

      // detriti che corrono verso la bocca
      for (let i = 0; i < 8; i++) {
        const u = 1 - ((this.t * 1.2 + i / 8) % 1);
        const rr = radius(u);
        const wob = Math.sin(this.t * 16 + u * 12 + i * 1.7) * rr * (0.2 + 0.8 * u);
        const x = mx + ax * len * u + px * wob;
        const y = my + ay * len * u + py * wob;
        g.fillStyle(i % 2 ? 0xffffff : 0x9ffcff, 0.9);
        g.fillCircle(x, y, 1.3 + (1 - u) * 1.5);
      }

      // vortice alla bocca
      const mw = 5.5 + Math.sin(this.t * 10) * 1.2;
      g.lineStyle(2, 0x9ffcff, 0.9);
      g.beginPath();
      g.arc(mx, my, mw, this.t * 9, this.t * 9 + 2.3);
      g.strokePath();
      g.lineStyle(1, 0xffffff, 0.85);
      g.beginPath();
      g.arc(mx, my, mw * 0.6, -this.t * 11, -this.t * 11 + 2.1);
      g.strokePath();

      // vortice attorno al bersaglio agganciato
      if (target) {
        const spin = this.t * 7;
        for (let k = 0; k < 2; k++) {
          const a = spin + k * Math.PI;
          g.lineStyle(k ? 1 : 2, k ? 0x9ffcff : 0xffffff, 0.55);
          g.beginPath();
          g.arc(target.x, target.y, 15 + Math.sin(this.t * 6 + k) * 3, a, a + 1.7);
          g.strokePath();
        }
      }
    }

    swallow(enemy) {
      if (!enemy || enemy.dead || enemy.swallowing) return;
      if (enemy.type && enemy.type !== 'minion') {
        G.markCodex('enemy_' + enemy.type);
      }
      if (this.target === enemy) this.target = null;
      enemy.swallowing = true;
      const grant = enemy.grant;
      const worldX = enemy.x;
      const worldY = enemy.y;

      // boss / minion custom handling
      let handled = false;
      if (this.scene.onSwallowed) handled = !!this.scene.onSwallowed(enemy, grant);

      this.scene.spawnBurst(worldX, worldY, 'spark', 10, {
        speed: { min: 30, max: 140 },
        scale: { start: 0.9, end: 0 },
        tint: 0x9ffcff,
        lifespan: 380,
        blendMode: 'ADD'
      });

      enemy.swallowed();

      if (!handled && grant) {
        this.player.abilities.setForm(grant, { fromSwallow: true });
        this.player.heal(8);
        this.player.energy = 100;
        G.bus.emit('hud:swallow', grant);
      }

      // little pull visual
      const ghost = this.scene.add.image(worldX, worldY, enemy.texture.key);
      ghost.setDepth(G.DEPTH.FX);
      ghost.setAlpha(0.8);
      ghost.setScale(0.8);
      this.scene.tweens.add({
        targets: ghost,
        x: this.player.x,
        y: this.player.y - 8,
        scale: 0.05,
        alpha: 0,
        angle: 240,
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => ghost.destroy()
      });

      G.Audio.sfx('swallow');
      this.scene.cameras.main.shake(110, 0.0035);
      this.player.squash = 0.85;
      this.player.inflate = 0.6;
    }

    destroy() {
      if (this.tornado) this.tornado.destroy();
      if (this.mouthGlow) this.mouthGlow.destroy();
      if (this.funnelGlow) this.funnelGlow.destroy();
      if (this.suckSound) G.Audio.vacuumStop();
    }
  };
})();
