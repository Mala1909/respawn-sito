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
      // Metà posteriore del tornado: sta DIETRO ai nemici, così chi viene
      // risucchiato sembra davvero dentro il vortice (effetto 3D).
      this.tornadoBack = this.scene.add.graphics();
      this.tornadoBack.setDepth(G.DEPTH.ENEMY - 1);
      this.tornadoBack.setBlendMode(Phaser.BlendModes.ADD);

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
      // 0 → 1: il tornado si apre in fretta invece di comparire di colpo,
      // e si richiude sfumando quando si lascia il tasto.
      this.power = 0;
      this.lastMouth = { x: 0, y: 0, facing: 1, range: 255 };
      this.stretched = new Set(); // nemici allungati dal risucchio, da riportare normali
    }

    // Allunga il nemico verso la bocca e lo fa tremare; restore() lo rimette com'era.
    stretchEnemy(e, nx, ny, primary) {
      if (!e.__vacBase) e.__vacBase = { sx: e.scaleX, sy: e.scaleY };
      this.stretched.add(e);
      const b = e.__vacBase;
      const k = primary ? 0.15 : 0.09;
      const wob = Math.sin(this.t * 38 + (e.x || 0)) * 0.05;
      const horiz = Math.abs(nx) >= Math.abs(ny);
      e.setScale(b.sx * (1 + (horiz ? k : -k * 0.5) + wob), b.sy * (1 + (horiz ? -k * 0.5 : k) - wob));
      e.__vacSeen = this.t;
    }

    restoreStretched(all) {
      for (const e of this.stretched) {
        if (!all && e.__vacSeen === this.t && e.active && !e.dead) continue;
        if (e.active && !e.dead && !e.swallowing && e.__vacBase) e.setScale(e.__vacBase.sx, e.__vacBase.sy);
        delete e.__vacBase;
        this.stretched.delete(e);
      }
    }

    // Anello che si stringe verso la bocca: l'aria (e il nemico) viene inghiottita.
    implode(x, y, color, size) {
      const s = this.scene;
      const ring = s.add.image(x, y, 'ring');
      ring.setDepth(G.DEPTH.FX);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      ring.setTint(color);
      ring.setDisplaySize(size, size);
      ring.setAlpha(0.2);
      s.tweens.add({
        targets: ring,
        displayWidth: 6,
        displayHeight: 6,
        alpha: 0.95,
        duration: 170,
        ease: 'Quad.easeIn',
        onComplete: () => ring.destroy()
      });
    }

    update(dt) {
      const p = this.player;
      const canUse = p.abilities.formKey === 'base' && !p.dead && !this.scene.finished;
      const want = canUse && p.controls && p.controls.state.action;
      this.active = !!want;
      p.vacuuming = this.active;
      this.t += dt;
      const wasOff = this.power <= 0;
      this.power = G.U.approach(this.power, this.active ? 1 : 0, dt * (this.active ? 7 : 6));

      if (!this.active) {
        this.target = null;
        this.restoreStretched(true);
        if (this.suckSound) {
          G.Audio.vacuumStop();
          this.suckSound = false;
        }
        // Il tornado si richiude sfumando (solo grafica, non tira più niente).
        if (this.power > 0 && canUse) {
          const m = this.lastMouth;
          this.drawTornado(p.x + m.facing * 8, p.y - 6, m.facing, m.range);
          this.clipFx(false);
        } else {
          this.power = 0;
          this.clipFxStop();
          this.tornado.clear();
          this.tornadoBack.clear();
          this.mouthGlow.setAlpha(0);
          this.funnelGlow.setAlpha(0);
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
      this.lastMouth = { x: mouthX, y: mouthY, facing: facing, range: range };
      if (wasOff) {
        // Apertura: sbuffo d'aria e piccolo lampo alla bocca.
        this.scene.glowFlash(mouthX, mouthY, 0x9ffcff, 0.55, 160);
        this.scene.dustPuff(mouthX + facing * 10, mouthY, 0x9fe8ff, 3);
      }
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
          this.stretchEnemy(e, nx, ny, primary);

          if (dist < 44 + (e.swallowRadius || 0)) {
            this.swallow(e);
          }
        }
      }
      this.restoreStretched(false);

      // VFX del tornado
      this.drawTornado(mouthX, mouthY, facing, range);
      this.clipFx(true);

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

    /* p00: cono di risucchio PixelLab davanti alla bocca, in loop finché si
       aspira, girato come Gloo. Il tornado procedurale (più lungo, si piega
       verso il bersaglio) resta sotto, più tenue. */
    clipFx(on) {
      const P = G.PFX;
      if (!P || !P.ok('p00')) return;
      const p = this.player;
      const flip = p.facing < 0;
      if (on && (!this.clipSprites || this.clipFlip !== flip)) {
        this.clipFxStop();
        const s = this.scene;
        this.clipFlip = flip;
        this.clipSprites = P.around(s, 'p00', p, { follow: p, flip, loop: true });
        this.clipSprites.forEach((spr) => {
          const name = spr.vfx.name;
          if (name === 'behind') spr.setDepth(G.DEPTH.ENEMY - 1);
          else spr.setDepth(G.DEPTH.FX);
          // dopo il primo giro si salta il fotogramma d'apertura (solo il puntino)
          const loopKey = P.rangeAnim(s, 'p00', name, 2, P.frames('p00', name).length - 1);
          spr.once('animationrepeat', () => {
            if (spr.active && loopKey) spr.play({ key: loopKey, repeat: -1 });
          });
        });
      }
      const a = Math.min(1, this.power * 1.3);
      (this.clipSprites || []).forEach((spr) => spr.active && spr.setAlpha(a));
    }

    clipFxStop() {
      (this.clipSprites || []).forEach((spr) => spr && spr.active && spr.destroy());
      this.clipSprites = null;
    }

    hide() {
      this.clipFxStop();
      this.active = false;
      this.power = 0;
      this.restoreStretched(true);
      this.player.vacuuming = false;
      if (this.tornado) this.tornado.clear();
      if (this.tornadoBack) this.tornadoBack.clear();
      if (this.mouthGlow) this.mouthGlow.setAlpha(0);
      if (this.funnelGlow) this.funnelGlow.setAlpha(0);
      this.target = null;
      if (this.suckSound) {
        G.Audio.vacuumStop();
        this.suckSound = false;
      }
    }

    /* Tornado in pseudo-3D.
       Il cono ha un asse (dalla bocca al bersaglio) e sezioni circolari viste un
       po' di lato: un punto della superficie è dato da (u lungo l'asse, angolo th).
       sin(th) > 0 = davanti (strato this.tornado, sopra i nemici),
       sin(th) < 0 = dietro (strato this.tornadoBack, sotto i nemici).
       Davanti: linee più chiare e spesse; dietro: più scure e sottili. */
    drawTornado(mx, my, facing, range) {
      const g = this.tornado;
      const gb = this.tornadoBack;
      g.clear();
      gb.clear();

      const target = this.target;
      let tx;
      let ty;
      if (target) {
        tx = target.x;
        ty = target.y;
      } else {
        const l0 = 110 + Math.sin(this.t * 5.5) * 10;
        tx = mx + facing * l0;
        ty = my + Math.sin(this.t * 4 + this.phase) * 16;
      }

      const dx = tx - mx;
      const dy = ty - my;
      const dist = Math.hypot(dx, dy) || 1;
      // Apertura/chiusura: lunghezza e trasparenza seguono la potenza.
      const pw = this.power;
      const open = 1 - Math.pow(1 - pw, 3);
      // con il cono PixelLab (p00) il tornado procedurale fa da sfondo
      const vis = Math.min(1, pw * 1.4) * (this.clipSprites ? 0.55 : 1);
      g.setAlpha(vis);
      gb.setAlpha(vis);
      const len = Math.max(12, Math.min(range, Math.max(70, dist)) * open);
      const ax = dx / dist;
      const ay = dy / dist;
      const px = -ay;
      const py = ax;
      // "Su" sullo schermo rispetto all'asse: la luce arriva dall'alto.
      const upSide = py > 0 ? -1 : 1;

      const rTip = 18 + Math.min(28, len * 0.1);
      const radius = (u) => 3 + (rTip - 3) * Math.pow(Math.max(0, u), 0.7);
      const TILT = 0.32; // quanto si vede la profondità (sezioni ellittiche)
      const t = this.t;

      // punto sulla superficie del cono
      const P = (u, th, rMul) => {
        const r = radius(u) * (rMul || 1);
        const c = Math.cos(th);
        const s = Math.sin(th);
        return {
          x: mx + ax * len * u + px * r * c + ax * r * s * TILT,
          y: my + ay * len * u + py * r * c + ay * r * s * TILT,
          z: s
        };
      };

      // Disegna una curva spezzandola in tratti davanti/dietro.
      const strokeCurve = (pts, front, back) => {
        let run = [pts[0]];
        let isFront = pts[0].z >= 0;
        const flush = () => {
          if (run.length < 2) return;
          const st = isFront ? front : back;
          if (!st) return;
          const gg = isFront ? g : gb;
          let zs = 0;
          for (const q of run) zs += Math.abs(q.z);
          const k = 0.45 + 0.55 * (zs / run.length);
          for (const layer of st) {
            gg.lineStyle(layer[0], layer[1], layer[2] * (isFront ? k : 1));
            gg.beginPath();
            gg.moveTo(run[0].x, run[0].y);
            for (let i = 1; i < run.length; i++) gg.lineTo(run[i].x, run[i].y);
            gg.strokePath();
          }
        };
        for (let i = 1; i < pts.length; i++) {
          const f = pts[i].z >= 0;
          if (f !== isFront) {
            run.push(pts[i]);
            flush();
            run = [pts[i]];
            isFront = f;
          } else {
            run.push(pts[i]);
          }
        }
        flush();
      };

      // alone alla bocca e lungo l'imbuto
      this.mouthGlow.setPosition(mx, my);
      this.mouthGlow.setAlpha((0.24 + Math.sin(t * 16) * 0.07) * pw);
      this.mouthGlow.setScale(0.5 + Math.sin(t * 12) * 0.05 + (target ? 0.08 : 0));
      this.funnelGlow.setPosition(mx + ax * len * 0.55, my + ay * len * 0.55);
      this.funnelGlow.setRotation(Math.atan2(ay, ax));
      this.funnelGlow.setDisplaySize(len * 0.95, rTip * 2.6);
      this.funnelGlow.setAlpha((0.13 + Math.sin(t * 8) * 0.03) * pw);

      // --- interno del cono (dietro): volume scuro a strati ---
      const NF = 14;
      for (let k = 3; k >= 1; k--) {
        const sc = k / 3;
        gb.fillStyle(0x1a7fb8, 0.1);
        gb.beginPath();
        for (let i = 0; i <= NF; i++) {
          const u = i / NF;
          const r = radius(u) * sc;
          const xx = mx + ax * len * u + px * r;
          const yy = my + ay * len * u + py * r;
          if (i === 0) gb.moveTo(xx, yy);
          else gb.lineTo(xx, yy);
        }
        for (let i = NF; i >= 0; i--) {
          const u = i / NF;
          const r = radius(u) * sc;
          gb.lineTo(mx + ax * len * u - px * r, my + ay * len * u - py * r);
        }
        gb.closePath();
        gb.fillPath();
      }

      // --- anelli in prospettiva che scorrono verso la bocca ---
      const RINGS = 3;
      for (let k = 0; k < RINGS; k++) {
        const u = 1 - ((t * 0.9 + k / RINGS) % 1);
        if (u < 0.12) continue;
        const fade = Math.min(1, (u - 0.12) * 4) * Math.min(1, (1.02 - u) * 6);
        const pts = [];
        for (let i = 0; i <= 32; i++) pts.push(P(u, (i / 32) * Math.PI * 2 + t * 3));
        strokeCurve(
          pts,
          [[3, 0x2fa8e0, 0.3 * fade], [1.5, 0xbffcff, 0.7 * fade]],
          [[1, 0x1f78b0, 0.28 * fade]]
        );
      }

      // --- spirali che avvolgono il cono ---
      const BANDS = 4;
      const TURNS = 1.6;
      const N = 34;
      for (let b = 0; b < BANDS; b++) {
        const ph = (b * Math.PI * 2) / BANDS;
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          pts.push(P(u, u * TURNS * Math.PI * 2 - t * 9 + ph, 0.96));
        }
        strokeCurve(
          pts,
          [[6, 0x1f8fbf, 0.3], [3, b % 2 ? 0x5bd7ff : 0x8ff6ff, 0.8], [1.2, 0xffffff, 0.85]],
          [[1.5, 0x1a6fa0, 0.3]]
        );
      }

      // --- bordi con luce dall'alto: lato in alto chiaro, lato in basso scuro ---
      for (const side of [1, -1]) {
        const lit = side === upSide;
        g.lineStyle(lit ? 2 : 1.5, lit ? 0xd8ffff : 0x2a8fc8, lit ? 0.45 : 0.25);
        g.beginPath();
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const r = radius(u) * (lit ? 0.97 : 1);
          const wob = Math.sin(t * 3.5 + u * 5) * 2.5 * u;
          const xx = mx + ax * len * u + px * (side * r + wob);
          const yy = my + ay * len * u + py * (side * r + wob);
          if (i === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        }
        g.strokePath();
      }

      // --- detriti che girano attorno al cono mentre vengono risucchiati ---
      for (let i = 0; i < 14; i++) {
        const f = (t * 1.1 + i / 14) % 1;
        const u = 1 - f;
        const th = i * 2.4 + t * (7 + (i % 3)) + u * 6;
        const q = P(u, th, 0.55 + ((i * 7) % 5) * 0.1);
        const front = q.z >= 0;
        const size = (1.1 + (1 - u) * 1.4) * (0.75 + 0.45 * (q.z + 1) * 0.5);
        const gg = front ? g : gb;
        gg.fillStyle(i % 2 ? 0xffffff : 0x9ffcff, front ? 0.95 : 0.45);
        gg.fillCircle(q.x, q.y, size);
      }

      // --- correnti d'aria che entrano da fuori ---
      if (pw > 0.5) {
        for (let i = 0; i < 12; i++) {
          const f = (t * 1.6 + i / 12) % 1;
          const u = 1.18 - f * 1.1;
          if (u < 0.08) continue;
          const side = i % 2 ? 1 : -1;
          const spread = radius(Math.min(1, u)) * (1.25 + ((i * 37) % 5) * 0.12) * (1 - f * 0.55);
          const x = mx + ax * len * u + px * side * spread;
          const y = my + ay * len * u + py * side * spread;
          const ddx = mx - x, ddy = my - y;
          const dd = Math.hypot(ddx, ddy) || 1;
          const l = 6 + f * 16;
          g.lineStyle(f > 0.6 ? 2 : 1.5, i % 3 ? 0xbffcff : 0xffffff, Math.sin(f * Math.PI) * 0.7);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (ddx / dd) * l, y + (ddy / dd) * l);
          g.strokePath();
        }
      }

      // --- vortice alla bocca, in prospettiva ---
      const mw = 6 + Math.sin(t * 10) * 1.2;
      const mouthRing = (rr, spin, front, back) => {
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const th = spin + (i / 20) * Math.PI * 2;
          const c = Math.cos(th), s = Math.sin(th);
          pts.push({ x: mx + px * rr * c + ax * rr * s * 0.45, y: my + py * rr * c + ay * rr * s * 0.45, z: s });
        }
        strokeCurve(pts, front, back);
      };
      mouthRing(mw, t * 9, [[2, 0x9ffcff, 0.9]], [[1, 0x2a8fc8, 0.5]]);
      mouthRing(mw * 0.6, -t * 11, [[1, 0xffffff, 0.85]], null);

      // --- vortice attorno al bersaglio: due anelli inclinati che lo avvolgono ---
      if (target) {
        for (let k = 0; k < 2; k++) {
          const rr = 17 + Math.sin(t * 6 + k) * 3;
          const tilt = k ? 0.5 : -0.5;
          const pts = [];
          for (let i = 0; i <= 24; i++) {
            const th = t * (7 + k * 2) + (i / 24) * Math.PI * 2;
            const c = Math.cos(th), s = Math.sin(th);
            // anello in un piano inclinato: si vede passare davanti e dietro al nemico
            pts.push({ x: target.x + c * rr, y: target.y + s * rr * 0.35 + c * rr * tilt * 0.3, z: s });
          }
          strokeCurve(pts, [[2, 0xffffff, 0.7], [1, 0x9ffcff, 0.9]], [[1, 0x3fa8d8, 0.5]]);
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

      // Il nemico viene tirato in bocca girando e allungandosi, poi "gulp".
      const p = this.player;
      const mouthX = p.x + p.facing * 8;
      const mouthY = p.y - 6;
      const ghost = this.scene.add.image(worldX, worldY, enemy.texture.key);
      ghost.setDepth(G.DEPTH.FX);
      ghost.setAlpha(0.9);
      ghost.setScale(0.9);
      ghost.setTintFill(0xbffcff);
      this.scene.tweens.add({
        targets: ghost,
        x: mouthX,
        y: mouthY,
        scaleX: 0.04,
        scaleY: 0.25,
        alpha: 0.2,
        angle: 300 * (p.facing > 0 ? -1 : 1),
        duration: 190,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          ghost.destroy();
          if (!this.scene || !this.player.active) return;
          const mx = this.player.x + this.player.facing * 8;
          const my = this.player.y - 6;
          this.implode(mx, my, 0x9ffcff, 70);
          this.scene.glowFlash(mx, my, 0xbffcff, 0.7, 180);
          this.player.squash = 0.85;
          this.player.squashVel = 0;
        }
      });
      this.implode(worldX, worldY, 0xffffff, 90);

      G.Audio.sfx('swallow');
      this.scene.cameras.main.shake(110, 0.0035);
      this.player.squash = -0.5;
      this.player.squashVel = 0;
      this.player.inflate = 0.6;
    }

    destroy() {
      this.clipFxStop();
      if (this.tornado) this.tornado.destroy();
      if (this.tornadoBack) this.tornadoBack.destroy();
      if (this.mouthGlow) this.mouthGlow.destroy();
      if (this.funnelGlow) this.funnelGlow.destroy();
      if (this.suckSound) G.Audio.vacuumStop();
    }
  };
})();
