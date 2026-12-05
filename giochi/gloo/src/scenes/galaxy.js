/* ==========================================================
   GALAXY MAP — hub intergalattico tra i mondi.
   Mappa 2D interattiva: pianeti selezionabili, rotte, viaggio
   di Gloo e accesso ai livelli di ogni mondo.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const NODE_LAYOUT = [
    { fx: 0.14, y: 300, scale: 1.9 },
    { fx: 0.38, y: 230, scale: 1.7 },
    { fx: 0.60, y: 300, scale: 1.45 },
    { fx: 0.80, y: 220, scale: 1.35 },
    { fx: 0.94, y: 120, scale: 0.75 }
  ];

  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ar = (pa >> 16) & 255;
    const ag = (pa >> 8) & 255;
    const ab = pa & 255;
    const br = (pb >> 16) & 255;
    const bg = (pb >> 8) & 255;
    const bb = pb & 255;
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  G.GalaxyScene = class GalaxyScene extends Phaser.Scene {
    constructor() {
      super('Galaxy');
    }

    init(data) {
      this.from = (data && data.from) || 'title';
      this.fresh = !!(data && data.fresh);
      this.arrivalId = (data && data.arrival) || null;
      const runWorld = G.worldForLevel(G.run && G.run.levelId);
      const focus = (data && data.focus) || (runWorld && runWorld.id) || 'w1';
      this.focusId = G.worldById(focus) ? focus : 'w1';
      this.selectedId = this.focusId;
      this.leaving = false;
      this.banner = null;
      this.labOpen = false;
      this.labLayer = null;
      this.labMsg = null;
    }

    create() {
      G.bus.emit('ui:mode', 'menu');
      G.Audio.duck(false);
      this.cameras.main.setBackgroundColor('#05030f');
      this.cameras.main.fadeIn(420, 0, 0, 0);

      G.syncProgress();
      if (this.arrivalId) G.unlockWorld(this.arrivalId);

      this.makePlanetTextures();
      this.buildSpace();
      this.nodes = this.buildNodes();
      this.buildRoute();
      this.buildChrome();
      this.buildInfoPanel();
      this.buildGloo();
      this.refreshNodes();
      this.select(this.selectedId, true);

      this.padPrev = {
        left: false,
        right: false,
        a: false,
        b: false,
        start: false
      };
      const pad0 = G.pollGamepad();
      if (pad0) {
        this.padPrev.left = G.padButton(pad0, 14) || G.padAxis(pad0, 0) < -0.5;
        this.padPrev.right = G.padButton(pad0, 15) || G.padAxis(pad0, 0) > 0.5;
        this.padPrev.a = G.padButton(pad0, 0);
        this.padPrev.b = G.padButton(pad0, 1);
        this.padPrev.start = G.padButton(pad0, 9);
      }

      this.bindInput();

      if (this.arrivalId) {
        // Un mondo appena sbloccato: banner e arrivo di Gloo.
        this.time.delayedCall(420, () => this.arrivalCinematic(this.arrivalId));
      }
    }

    /* ---------------- input ---------------- */
    bindInput() {
      const kb = this.input.keyboard;
      kb.on('keydown-LEFT', () => this.selectStep(-1));
      kb.on('keydown-A', () => this.selectStep(-1));
      kb.on('keydown-RIGHT', () => this.selectStep(1));
      kb.on('keydown-D', () => this.selectStep(1));
      kb.on('keydown-ENTER', () => this.travel());
      kb.on('keydown-SPACE', () => this.travel());
      kb.on('keydown-X', () => this.travel());
      kb.on('keydown-ESC', () => this.backToTitle());
      kb.on('keydown-BACKSPACE', () => this.backToTitle());
    }

    update(time, dt) {
      if (this.selRing) this.selRing.rotation += dt * 0.00055;

      const pad = G.pollGamepad();
      if (pad && !this.leaving) {
        if (this.labOpen) {
          const b = G.padButton(pad, 1);
          const start = G.padButton(pad, 9);
          if ((b && !this.padPrev.b) || (start && !this.padPrev.start)) this.closeLab();
          this.padPrev.b = b;
          this.padPrev.start = start;
          return;
        }
        const left = G.padButton(pad, 14) || G.padAxis(pad, 0) < -0.5;
        const right = G.padButton(pad, 15) || G.padAxis(pad, 0) > 0.5;
        const a = G.padButton(pad, 0);
        const b = G.padButton(pad, 1);
        const start = G.padButton(pad, 9);
        if (left && !this.padPrev.left) this.selectStep(-1);
        if (right && !this.padPrev.right) this.selectStep(1);
        if (a && !this.padPrev.a) this.travel();
        if ((b && !this.padPrev.b) || (start && !this.padPrev.start)) this.backToTitle();
        this.padPrev.left = left;
        this.padPrev.right = right;
        this.padPrev.a = a;
        this.padPrev.b = b;
        this.padPrev.start = start;
      }
    }

    /* ---------------- sfondo spaziale ---------------- */
    buildSpace() {
      this.add.rectangle(0, 0, G.WIDTH, 720, 0x060312).setOrigin(0, 0).setDepth(-100);

      const nebulae = [
        [0.18, 0.18, 0x2f8fae, 0.16, 8],
        [0.68, 0.12, 0x6a3fbf, 0.15, 9],
        [0.5, 0.78, 0x1f7f8f, 0.11, 10],
        [0.92, 0.5, 0x8a3f9f, 0.1, 7]
      ];
      nebulae.forEach((n) => {
        const blob = this.add.image(G.WIDTH * n[0], 720 * n[1], 'glow');
        blob.setTint(n[2]).setAlpha(n[3]).setScale(n[4]).setDepth(-99);
        blob.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: blob,
          alpha: n[3] * 1.35,
          duration: 2600 + n[4] * 220,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      });

      const rnd = G.U.rng(20261108);
      const stars = this.add.graphics().setDepth(-90);
      for (let i = 0; i < 190; i++) {
        const x = Math.floor(rnd() * G.WIDTH);
        const y = Math.floor(rnd() * 720);
        const s = rnd() < 0.82 ? 1 : 2;
        const tint = rnd() < 0.14 ? 0xb98bff : rnd() < 0.2 ? 0x9fe8ff : 0xffffff;
        stars.fillStyle(tint, 0.22 + rnd() * 0.62);
        stars.fillRect(x, y, s, s);
      }

      for (let i = 0; i < 16; i++) {
        const x = Math.floor(rnd() * G.WIDTH);
        const y = Math.floor(rnd() * 660);
        const im = this.add.image(x, y, 'dust');
        im.setTint(i % 3 === 0 ? 0xb98bff : i % 3 === 1 ? 0x9fe8ff : 0xffffff);
        im.setScale(0.35 + rnd() * 0.4).setAlpha(0.35 + rnd() * 0.5).setDepth(-89);
        this.tweens.add({
          targets: im,
          alpha: 0.12,
          duration: 1000 + rnd() * 1800,
          yoyo: true,
          repeat: -1,
          delay: rnd() * 1800
        });
      }
    }

    /* ---------------- pianeti pixel-art ---------------- */
    makePlanetTextures() {
      this.paintPlanet('planet_w1', 'w1');
      this.paintPlanet('planet_w2', 'w2');
      this.paintPlanet('planet_w3', 'w3');
      this.paintPlanet('planet_w4', 'w4');
      this.paintPlanet('planet_w5', 'w5');
    }

    paintPlanet(key, kind) {
      if (this.textures.exists(key)) this.textures.remove(key);
      const S = 96;
      const tex = this.textures.createCanvas(key, S, S);
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, S, S);
      const c = 48;
      const r = 37;

      const palettes = {
        w1: { top: '#c8ffe0', mid: '#4fd79b', bottom: '#155b45', dark: '#041d18', accent: '#ffd27a', ring: '#e2b566' },
        w2: { top: '#f0dcff', mid: '#a377ff', bottom: '#3a1f7f', dark: '#0c0622', accent: '#bffcff', ring: '#9f7bff' },
        w3: { top: '#d8ffff', mid: '#4fd6c9', bottom: '#1a2350', dark: '#05040c', accent: '#ff9ae6', ring: '#6ff3ff' },
        w4: { top: '#ffd8a8', mid: '#ff9a4d', bottom: '#5a1a0a', dark: '#1a0505', accent: '#ffd166', ring: '#ff6a3d' },
        w5: { top: '#9fb0cf', mid: '#4a5578', bottom: '#1a1d33', dark: '#07070f', accent: '#9fe8ff', ring: '#7f8db0' }
      };
      const p = palettes[kind];

      // alone morbido (fuori dal disco)
      const halo = ctx.createRadialGradient(c, c, r * 0.7, c, c, r + 12);
      halo.addColorStop(0, 'rgba(120,255,230,0.22)');
      halo.addColorStop(1, 'rgba(120,255,230,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, S, S);

      // anello dietro (solo per il mondo 1)
      if (kind === 'w1') {
        ctx.save();
        ctx.translate(c, c);
        ctx.rotate(-0.38);
        ctx.scale(1, 0.34);
        ctx.beginPath();
        ctx.arc(0, 0, r + 15, 0, Math.PI * 2);
        ctx.lineWidth = 9;
        ctx.strokeStyle = p.dark;
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = p.ring;
        ctx.stroke();
        ctx.restore();
      }

      // disco con bande orizzontali pixel
      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.clip();
      for (let y = 0; y < S; y += 3) {
        const t = (y - (c - r)) / (r * 2);
        const col = t < 0.5 ? mixHex(p.bottom, p.mid, t / 0.5) : mixHex(p.mid, p.top, (t - 0.5) / 0.5);
        ctx.fillStyle = col;
        ctx.fillRect(0, y, S, 3);
      }

      const rnd = G.U.rng(kind === 'w2' ? 442 : kind === 'w3' ? 913 : 77);
      // macchie e crateri
      for (let i = 0; i < 26; i++) {
        const x = Math.floor(c - r + rnd() * r * 2);
        const y = Math.floor(c - r + rnd() * r * 2);
        const s = 2 + Math.floor(rnd() * 4);
        ctx.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, y, s, s);
      }
      // nuvole a bande
      for (let i = 0; i < 4; i++) {
        const y = Math.floor(c - r + 8 + rnd() * (r * 2 - 16));
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(0, y, S, 2);
      }

      // ghiaccio/cristalli sul mondo 2
      if (kind === 'w2') {
        ctx.fillStyle = 'rgba(190,252,255,0.5)';
        ctx.fillRect(24, 18, 18, 4);
        ctx.fillRect(30, 14, 8, 4);
        ctx.fillRect(58, 66, 16, 4);
      }
      // macchie verdi/ruggine sul mondo 1
      if (kind === 'w1') {
        ctx.fillStyle = 'rgba(255,210,122,0.4)';
        ctx.fillRect(30, 54, 10, 4);
        ctx.fillRect(52, 26, 12, 4);
        ctx.fillRect(44, 44, 6, 6);
      }
      ctx.restore();

      if (kind === 'w2') {
        // schegge di cristallo ai bordi
        const shards = [
          [-0.85, 0.55, 15],
          [-0.25, 0.97, 12],
          [1.45, 0.2, 13],
          [2.35, 0.85, 11]
        ];
        shards.forEach((s) => {
          const a = Math.PI * s[0];
          const bx = c + Math.cos(a) * (r - 6);
          const by = c + Math.sin(a) * (r - 6);
          const tx = c + Math.cos(a) * (r + 15);
          const ty = c + Math.sin(a) * (r + 15);
          const nx = Math.cos(a + Math.PI / 2) * 5;
          const ny = Math.sin(a + Math.PI / 2) * 5;
          ctx.fillStyle = p.dark;
          ctx.beginPath();
          ctx.moveTo(bx + nx, by + ny);
          ctx.lineTo(tx, ty);
          ctx.lineTo(bx - nx, by - ny);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = p.accent;
          ctx.beginPath();
          ctx.moveTo(bx + nx * 0.5, by + ny * 0.5);
          ctx.lineTo(tx, ty);
          ctx.lineTo(bx - nx * 0.5, by - ny * 0.5);
          ctx.closePath();
          ctx.fill();
        });
      }

      // contorno
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = p.dark;
      ctx.stroke();

      // riflesso in alto a sinistra
      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.ellipse(34, 28, 15, 8, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(27, 24, 10, 3);
      ctx.restore();

      if (kind === 'w3') {
        // occhio/segnale a pixel
        ctx.fillStyle = p.accent;
        ctx.fillRect(c - 18, c - 3, 36, 6);
        ctx.fillRect(c - 12, c - 9, 24, 4);
        ctx.fillRect(c - 12, c + 5, 24, 4);
        ctx.fillRect(c - 6, c - 13, 12, 4);
        ctx.fillRect(c - 6, c + 9, 12, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(c - 3, c - 3, 6, 6);
        ctx.fillStyle = p.dark;
        ctx.fillRect(c - 1, c - 1, 2, 2);
      }

      if (kind === 'w4') {
        // fiamma della fucina
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.moveTo(c, c - 20);
        ctx.quadraticCurveTo(c - 16, c - 2, c - 6, c + 10);
        ctx.quadraticCurveTo(c, c + 16, c + 6, c + 10);
        ctx.quadraticCurveTo(c + 16, c - 2, c, c - 20);
        ctx.fill();
        ctx.fillStyle = '#fff0b8';
        ctx.beginPath();
        ctx.moveTo(c, c - 8);
        ctx.quadraticCurveTo(c - 6, c + 2, c, c + 8);
        ctx.quadraticCurveTo(c + 6, c + 2, c, c - 8);
        ctx.fill();
        ctx.fillStyle = p.dark;
        ctx.fillRect(c - 14, c + 12, 28, 4);
      }

      if (kind === 'w5') {
        // punto interrogativo a pixel
        const q = [
          [0, 1, 1, 1, 0],
          [1, 0, 0, 0, 1],
          [0, 0, 0, 0, 1],
          [0, 0, 1, 1, 0],
          [0, 1, 0, 0, 0],
          [0, 0, 0, 0, 0],
          [0, 1, 0, 0, 0]
        ];
        const px = 4;
        const ox = c - (5 * px) / 2;
        const oy = c - (7 * px) / 2;
        ctx.fillStyle = p.accent;
        for (let yy = 0; yy < q.length; yy++) {
          for (let xx = 0; xx < q[yy].length; xx++) {
            if (q[yy][xx]) ctx.fillRect(Math.floor(ox + xx * px), Math.floor(oy + yy * px), px, px);
          }
        }
      }

      tex.refresh();
    }

    /* ---------------- nodi / pianeti ---------------- */
    buildNodes() {
      const nodes = [];
      G.WORLDS.forEach((w, i) => {
        const lay = NODE_LAYOUT[i] || NODE_LAYOUT[NODE_LAYOUT.length - 1];
        const x = Math.round(G.WIDTH * lay.fx);
        const y = lay.y;
        const scale = lay.scale;

        const glow = this.add.image(x, y, 'glow');
        glow.setTint(w.accent).setAlpha(0.2).setScale(scale * 1.55).setDepth(2);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: glow,
          alpha: 0.32,
          duration: 2100 + i * 260,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        const orbit = this.add.graphics().setDepth(3);
        orbit.lineStyle(1, w.accent, 0.22);
        orbit.strokeEllipse(x, y + 6, 96 * scale + 44, 96 * scale * 0.34 + 16);

        const planet = this.add.image(x, y, w.planet).setScale(scale).setDepth(5);
        if (w.comingSoon) planet.setAlpha(0.75);

        // Velo scuro per i mondi non ancora sbloccati: mantiene i colori
        // del pianeta ma lo rende chiaramente "spento".
        const shade = this.add
          .circle(x, y, 96 * scale * 0.48, 0x05030f, 0.58)
          .setDepth(6)
          .setVisible(false);

        const lock = this.add.graphics().setDepth(9);

        const sub = this.add
          .text(x, y + 96 * scale * 0.56 + 18, w.subtitle, {
            fontFamily: G.font,
            fontSize: '11px',
            fontStyle: '800',
            color: w.css
          })
          .setOrigin(0.5)
          .setDepth(10);
        sub.setAlpha(0.9);

        const name = this.add
          .text(x, y + 96 * scale * 0.56 + 36, w.name, {
            fontFamily: G.font,
            fontSize: i >= 2 ? '15px' : '20px',
            fontStyle: '800',
            color: '#ffffff',
            stroke: '#050914',
            strokeThickness: 5
          })
          .setOrigin(0.5)
          .setDepth(10);

        const status = this.add
          .text(x, y + 96 * scale * 0.56 + 58, '', {
            fontFamily: G.font,
            fontSize: '11px',
            fontStyle: '800',
            color: '#8aa0c0'
          })
          .setOrigin(0.5)
          .setDepth(10);

        // zona di tocco circolare
        const rad = Math.max(44, 52 * scale);
        const zone = this.add
          .zone(x, y, rad * 2, rad * 2)
          .setOrigin(0.5)
          .setDepth(12)
          .setInteractive(new Phaser.Geom.Circle(rad, rad, rad), Phaser.Geom.Circle.Contains);
        zone.on('pointerover', () => {
          if (this.selectedId !== w.id && !this.leaving) {
            planet.setScale(scale * 1.05);
          }
        });
        zone.on('pointerout', () => planet.setScale(scale));
        zone.on('pointerup', () => this.select(w.id));

        nodes.push({
          world: w,
          x,
          y,
          scale,
          glow,
          orbit,
          planet,
          shade,
          lock,
          sub,
          name,
          status,
          zone
        });
      });
      return nodes;
    }

    buildRoute() {
      const g = this.add.graphics().setDepth(1);
      const pairs = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4]
      ];
      pairs.forEach((pair) => {
        const a = this.nodes[pair[0]];
        const b = this.nodes[pair[1]];
        if (!a || !b) return;
        const curve = new Phaser.Curves.QuadraticBezier(
          new Phaser.Math.Vector2(a.x, a.y),
          new Phaser.Math.Vector2((a.x + b.x) / 2, Math.min(a.y, b.y) - 92),
          new Phaser.Math.Vector2(b.x, b.y)
        );
        const pts = curve.getSpacedPoints(64);
        g.lineStyle(2, 0x8fb4e8, 0.2);
        for (let i = 0; i < pts.length - 1; i += 2) {
          g.lineBetween(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        }
      });
      this.routeGfx = g;
    }

    refreshNodes() {
      this.nodes.forEach((n) => {
        const w = n.world;
        const locked = !w.comingSoon && !G.worldUnlocked(w.id);
        const st = G.worldStats(w);

        n.lock.clear();
        n.shade.setVisible(false);
        if (locked) {
          n.planet.clearTint().setAlpha(0.92);
          n.shade.setVisible(true);
          // lucchetto
          const lx = n.x;
          const ly = n.y;
          n.lock.lineStyle(5, 0x0a0b1e, 0.9);
          n.lock.beginPath();
          n.lock.arc(lx, ly - 10, 12, Math.PI, Math.PI * 2);
          n.lock.strokePath();
          n.lock.fillStyle(0x0a0b1e, 0.92);
          n.lock.fillRoundedRect(lx - 18, ly - 10, 36, 28, 6);
          n.lock.fillStyle(0xffd27a, 1);
          n.lock.fillRoundedRect(lx - 15, ly - 7, 30, 22, 5);
          n.lock.fillStyle(0x0a0b1e, 0.9);
          n.lock.fillCircle(lx, ly + 1, 3);
          n.lock.fillRect(lx - 1, ly + 2, 2, 5);
          n.status.setText('LOCKED').setColor('#ff8a9f');
        } else if (w.comingSoon) {
          n.planet.clearTint().setAlpha(0.7);
          n.status.setText('COMING SOON').setColor('#8aa0c0');
        } else {
          n.planet.clearTint().setAlpha(1);
          n.shade.setVisible(false);
          if (st.cleared) n.status.setText('COMPLETE  ·  ' + st.bestGems + ' CRYSTALS').setColor('#7dffd8');
          else if (st.done > 0) n.status.setText(st.done + ' / ' + st.total + ' AREAS').setColor('#ffd75e');
          else n.status.setText('READY TO EXPLORE').setColor('#9fe8ff');
        }
      });
    }

    /* ---------------- cornice / pannello ---------------- */
    buildChrome() {
      const off = (G.WIDTH - 1280) / 2;

      G.UIKit.button(this, {
        x: off + 112,
        y: 46,
        w: 150,
        h: 38,
        label: 'TITLE',
        color: 0x9fe8ff,
        colorCss: '#9fe8ff',
        fontSize: 14,
        onClick: () => this.backToTitle()
      });

      const title = this.add
        .text(G.CX, 48, 'GALAXY MAP', {
          fontFamily: G.font,
          fontSize: '36px',
          fontStyle: '800',
          color: '#eaffff',
          stroke: '#07101c',
          strokeThickness: 8
        })
        .setOrigin(0.5)
        .setDepth(30);
      title.setShadow(0, 0, '#6ff3ff', 20, true, true);

      this.add
        .text(G.CX, 82, 'Chart a course between worlds', {
          fontFamily: G.font,
          fontSize: '13px',
          fontStyle: '600',
          color: '#9fe8ff'
        })
        .setOrigin(0.5)
        .setAlpha(0.8)
        .setDepth(30);

      this.crystalText = this.add
        .text(G.WIDTH - 26, 46, '', {
          fontFamily: G.font,
          fontSize: '15px',
          fontStyle: '800',
          color: '#8ff6ff'
        })
        .setOrigin(1, 0.5)
        .setDepth(30);
      this.refreshCrystals();

      const hint = G.showTouch()
        ? 'TAP A PLANET  ·  ENTER WORLD TO LAUNCH'
        : '◀ ▶  SELECT     ENTER  TRAVEL     ESC  TITLE';
      this.add
        .text(G.CX, 699, hint, {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '600',
          color: '#8aa0c0'
        })
        .setOrigin(0.5)
        .setAlpha(0.8)
        .setDepth(30);
    }

    refreshCrystals() {
      const gems = (G.run && G.run.gems) || 0;
      if (this.crystalText) this.crystalText.setText('◇ ' + gems + ' CRYSTALS');
    }

    buildInfoPanel() {
      const off = (G.WIDTH - 1280) / 2;
      const px = off + 50;
      const py = 474;
      const pw = 620;
      const ph = 198;

      G.UIKit.panel(this, px, py, pw, ph, {
        radius: 22,
        alpha: 0.82,
        border: 0x9fe8ff,
        borderAlpha: 0.3
      }).setDepth(28);

      this.infoSub = this.add
        .text(px + 26, py + 24, '', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '800',
          color: '#9fe8ff'
        })
        .setDepth(30);

      this.infoName = this.add
        .text(px + 26, py + 44, '', {
          fontFamily: G.font,
          fontSize: '28px',
          fontStyle: '800',
          color: '#ffffff',
          stroke: '#050914',
          strokeThickness: 5
        })
        .setDepth(30);

      this.infoTag = this.add
        .text(px + 26, py + 82, '', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '700',
          color: '#ffd27a'
        })
        .setDepth(30)
        .setAlpha(0.9);

      this.infoDesc = this.add
        .text(px + 26, py + 104, '', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '600',
          color: '#b9cbe4',
          wordWrap: { width: pw - 52 },
          lineSpacing: 3
        })
        .setDepth(30)
        .setAlpha(0.95);

      this.infoStats = this.add
        .text(px + 26, py + ph - 28, '', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '800',
          color: '#8ff6ff'
        })
        .setDepth(30);

      this.infoBadge = this.add
        .text(px + pw - 24, py + 26, '', {
          fontFamily: G.font,
          fontSize: '11px',
          fontStyle: '800',
          color: '#7dffd8'
        })
        .setOrigin(1, 0.5)
        .setDepth(30);

      this.enterBtn = G.UIKit.button(this, {
        x: G.WIDTH - 230,
        y: 562,
        w: 380,
        h: 68,
        label: 'ENTER WORLD',
        sub: 'Start',
        color: 0x8ff6ff,
        colorCss: '#8ff6ff',
        fontSize: 23,
        onClick: () => this.travel()
      });
      this.enterBtn.setDepth(32);

      this.labBtn = G.UIKit.button(this, {
        x: off + 770,
        y: 526,
        w: 180,
        h: 48,
        label: 'GLOO LAB',
        sub: 'Upgrades',
        color: 0xffd75e,
        colorCss: '#ffd75e',
        fontSize: 15,
        onClick: () => this.openLab()
      });
      this.labBtn.setDepth(32);

      this.codexBtn = G.UIKit.button(this, {
        x: off + 770,
        y: 584,
        w: 180,
        h: 48,
        label: 'CODEX',
        sub: 'Bestiary',
        color: 0x9fe8ff,
        colorCss: '#9fe8ff',
        fontSize: 15,
        onClick: () => this.openCodex()
      });
      this.codexBtn.setDepth(32);
    }

    openCodex() {
      if (this.leaving) return;
      G.Audio.sfx('click');
      this.scene.start('Codex', { from: 'Galaxy', focus: this.selectedId });
    }

    /* ---------------- GLOO LAB ---------------- */
    openLab() {
      if (this.labOpen || this.leaving) return;
      this.labOpen = true;
      G.Audio.sfx('click');
      this.buildLab();
    }

    closeLab() {
      if (!this.labOpen) return;
      this.labOpen = false;
      if (this.labMsg) {
        this.labMsg.destroy();
        this.labMsg = null;
      }
      if (this.labLayer) {
        this.labLayer.destroy();
        this.labLayer = null;
      }
      G.Audio.sfx('click');
    }

    buildLab() {
      if (this.labLayer) {
        this.labLayer.destroy();
        this.labLayer = null;
      }
      const cx = G.CX;
      const x = cx - 430;
      const y = 76;
      const w = 860;
      const h = 568;
      const c = (this.labLayer = this.add.container(0, 0).setDepth(120));

      const dim = this.add.rectangle(0, 0, G.WIDTH, 720, 0x03050c, 0.86).setOrigin(0, 0);
      dim.setInteractive();
      c.add(dim);

      c.add(
        G.UIKit.panel(this, x, y, w, h, {
          radius: 24,
          alpha: 0.98,
          border: 0xffd75e,
          borderAlpha: 0.35
        })
      );

      c.add(
        this.add
          .text(cx, y + 40, 'GLOO LAB', {
            fontFamily: G.font,
            fontSize: '36px',
            fontStyle: '800',
            color: '#ffffff',
            stroke: '#050914',
            strokeThickness: 7
          })
          .setOrigin(0.5)
      );
      c.add(
        this.add
          .text(cx, y + 76, 'Spend crystals on permanent upgrades', {
            fontFamily: G.font,
            fontSize: '13px',
            fontStyle: '600',
            color: '#ffd75e'
          })
          .setOrigin(0.5)
          .setAlpha(0.9)
      );
      c.add(
        this.add
          .text(cx, y + 112, 'CRYSTAL BANK: ' + (G.progress.bank || 0), {
            fontFamily: G.font,
            fontSize: '18px',
            fontStyle: '800',
            color: '#ffd75e',
            stroke: '#050914',
            strokeThickness: 4
          })
          .setOrigin(0.5)
      );

      G.UPGRADES.forEach((u, i) => {
        const rowY = y + 158 + i * 72;
        const rx = cx - 380;
        const rw = 760;
        c.add(
          G.UIKit.panel(this, rx, rowY - 30, rw, 60, {
            radius: 14,
            alpha: 0.38,
            border: u.color,
            borderAlpha: 0.22
          })
        );
        c.add(this.add.image(rx + 38, rowY, u.icon).setScale(0.75));
        c.add(
          this.add
            .text(rx + 72, rowY - 12, u.name, {
              fontFamily: G.font,
              fontSize: '15px',
              fontStyle: '800',
              color: '#ffffff'
            })
            .setOrigin(0, 0.5)
        );
        c.add(
          this.add
            .text(rx + 72, rowY + 10, u.desc, {
              fontFamily: G.font,
              fontSize: '11px',
              fontStyle: '600',
              color: '#9fb6d0'
            })
            .setOrigin(0, 0.5)
        );

        const lvl = G.upgradeLevel(u.id);
        c.add(
          this.add
            .text(rx + 500, rowY - 12, 'LV ' + lvl + ' / ' + u.max, {
              fontFamily: G.font,
              fontSize: '10px',
              fontStyle: '800',
              color: u.css
            })
            .setOrigin(0, 0.5)
        );

        const cost = G.upgradeCost(u.id);
        const canBuy = cost !== null && (G.progress.bank || 0) >= cost;
        c.add(
          this.add
            .text(rx + 610, rowY - 12, cost === null ? 'MAX' : cost + ' ◇', {
              fontFamily: G.font,
              fontSize: '12px',
              fontStyle: '800',
              color: cost === null ? '#7dffd8' : canBuy ? '#ffd75e' : '#ff8a9f'
            })
            .setOrigin(1, 0.5)
        );

        const buy = G.UIKit.button(this, {
          x: rx + rw - 65,
          y: rowY,
          w: 110,
          h: 40,
          label: cost === null ? 'MAX' : 'BUY',
          color: u.color,
          colorCss: u.css,
          fontSize: 13,
          onClick: () => this.purchase(u.id)
        });
        buy.setEnabled(canBuy);
        c.add(buy);
      });

      const back = G.UIKit.button(this, {
        x: cx,
        y: y + h - 44,
        w: 240,
        h: 44,
        label: 'BACK',
        color: 0x8ff6ff,
        colorCss: '#8ff6ff',
        fontSize: 16,
        onClick: () => this.closeLab()
      });
      c.add(back);

      c.add(
        this.add
          .text(cx, y + h - 12, 'Crystals collected are banked automatically.', {
            fontFamily: G.font,
            fontSize: '10px',
            fontStyle: '600',
            color: '#8aa0c0'
          })
          .setOrigin(0.5)
          .setAlpha(0.8)
      );
    }

    purchase(id) {
      const res = G.buyUpgrade(id);
      if (res.ok) {
        G.Audio.sfx('form');
        this.time.delayedCall(30, () => {
          if (this.labOpen) this.buildLab();
        });
      } else {
        G.Audio.sfx('hurt');
        if (res.reason === 'poor') this.showLabMsg('NOT ENOUGH CRYSTALS');
      }
    }

    showLabMsg(msg) {
      if (this.labMsg) this.labMsg.destroy();
      const y = 212;
      this.labMsg = this.add
        .text(G.CX, y, msg, {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '800',
          color: '#ff8a9f',
          stroke: '#050914',
          strokeThickness: 4
        })
        .setOrigin(0.5)
        .setDepth(130);
      this.tweens.add({
        targets: this.labMsg,
        alpha: 0,
        y: y - 10,
        delay: 900,
        duration: 400,
        onComplete: () => {
          if (this.labMsg) {
            this.labMsg.destroy();
            this.labMsg = null;
          }
        }
      });
    }

    /* ---------------- Gloo sulla mappa ---------------- */
    buildGloo() {
      const node = this.nodes.filter((n) => n.world.id === this.selectedId)[0] || this.nodes[0];
      this.glooWrap = this.add.container(node.x + 74, node.y + 66).setDepth(20);
      const glow = this.add.image(0, 0, 'glow');
      glow.setTint(0x6ff3ff).setScale(1.4).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
      const jelly = this.add.image(0, 0, 'jelly_base').setScale(1.15);
      G.attachLook(this, jelly);
      this.glooWrap.add([glow, jelly]);
      this.glooJelly = jelly;

      this.tweens.add({
        targets: jelly,
        y: -6,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.tweens.add({
        targets: glow,
        alpha: 0.55,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    /* ---------------- selezione ---------------- */
    select(id, instant) {
      if (this.leaving) return;
      if (!instant && id === this.selectedId) return;
      const node = this.nodes.filter((n) => n.world.id === id)[0];
      if (!node) return;

      if (!instant) G.Audio.sfx('click');
      this.selectedId = id;
      this.updateSelectionVisual();
      this.showWorld(node.world);

      if (this.glooWrap) {
        const big = node.scale > 2;
        const targetX = node.x + (big ? 86 : 40);
        const targetY = node.y + (big ? 34 : 24);
        if (instant) {
          this.glooWrap.setPosition(targetX, targetY);
        } else {
          this.tweens.add({
            targets: this.glooWrap,
            x: targetX,
            y: targetY,
            duration: 420,
            ease: 'Sine.easeInOut'
          });
        }
      }
    }

    selectStep(dir) {
      if (this.leaving || this.labOpen) return;
      const ids = this.nodes.map((n) => n.world.id);
      let i = ids.indexOf(this.selectedId);
      i = (i + dir + ids.length) % ids.length;
      this.select(ids[i]);
    }

    updateSelectionVisual() {
      if (!this.selRing) {
        this.selRing = this.add.graphics().setDepth(8);
      }
      const node = this.nodes.filter((n) => n.world.id === this.selectedId)[0];
      if (!node) return;
      const r = 96 * node.scale * 0.52 + 18;

      this.nodes.forEach((n) => {
        const on = n === node;
        n.planet.setAlpha(n.world.comingSoon ? 0.75 : 1);
        n.name.setColor(on ? '#ffffff' : '#c8d8ee');
        n.sub.setAlpha(on ? 1 : 0.72);
      });

      this.selRing.clear();
      this.selRing.setPosition(node.x, node.y);
      const seg = 10;
      for (let i = 0; i < seg; i += 2) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        this.selRing.lineStyle(3, node.world.color, 0.92);
        this.selRing.beginPath();
        this.selRing.arc(0, 0, r, a0, a1);
        this.selRing.strokePath();
      }
      this.selRing.lineStyle(1, node.world.color, 0.25);
      this.selRing.strokeCircle(0, 0, r + 8);
    }

    showWorld(w) {
      const st = G.worldStats(w);
      const locked = !w.comingSoon && !G.worldUnlocked(w.id);
      const guardian =
        w.id === 'w4'
          ? 'FORGE TYRANT'
          : w.id === 'w3'
            ? 'THE LAST ECHO'
            : w.id === 'w2'
              ? 'PRISM WARDEN'
              : 'IRON BARK';
      this.infoSub.setText(w.subtitle + '  ·  ' + w.tagline);
      this.infoSub.setColor(w.css);
      this.infoName.setText(w.name);
      this.infoTag.setText(w.comingSoon ? 'UNCHARTED' : 'GUARDIAN: ' + guardian);
      this.infoDesc.setText(w.desc);

      if (w.comingSoon) {
        this.infoStats.setText('NO COORDINATES YET');
        this.infoBadge.setText('COMING SOON').setColor('#8aa0c0');
        this.enterBtn.setLabel('COMING SOON');
        this.enterBtn.setSubLabel('The chart keeps growing');
        this.enterBtn.setEnabled(false);
        return;
      }

      if (locked) {
        const lockInfo =
          w.id === 'w4'
            ? ['Clear World 3 to open this route', 'Defeat The Last Echo first']
            : w.id === 'w3'
              ? ['Clear World 2 to open this route', 'Defeat the Prism Warden first']
              : ['Clear World 1 to open this route', 'Defeat Iron Bark first'];
        this.infoStats.setText('LOCKED  ·  ' + lockInfo[0]);
        this.infoBadge.setText('LOCKED').setColor('#ff8a9f');
        this.enterBtn.setLabel('LOCKED');
        this.enterBtn.setSubLabel(lockInfo[1]);
        this.enterBtn.setEnabled(false);
        return;
      }

      this.infoStats.setText(
        'AREAS ' + st.done + ' / ' + st.total + '     ·     BEST CRYSTALS ' + st.bestGems
      );
      this.infoBadge.setText(st.cleared ? 'COMPLETE' : st.done > 0 ? 'IN PROGRESS' : 'READY').setColor(w.css);

      const target = this.targetLevelFor(w);
      const resume = !this.fresh && !!G.run && target === G.run.levelId;
      this.enterBtn.setLabel('ENTER WORLD');
      this.enterBtn.setSubLabel(
        (resume ? 'Resume  ·  ' : 'Start  ·  ') + (G.LEVEL_NAMES[target] || target || w.name)
      );
      this.enterBtn.setEnabled(true);
    }

    targetLevelFor(w) {
      if (!w || !w.levels || !w.levels.length) return null;
      if (G.run && w.levels.indexOf(G.run.levelId) >= 0) return G.run.levelId;
      return w.start;
    }

    /* ---------------- viaggio ---------------- */
    travel() {
      if (this.leaving || this.labOpen) return;
      const node = this.nodes.filter((n) => n.world.id === this.selectedId)[0];
      if (!node) return;
      const w = node.world;

      if (w.comingSoon) {
        this.deny(node, 'UNCHARTED  —  This world is not ready yet');
        return;
      }
      if (!G.worldUnlocked(w.id)) {
        this.deny(
          node,
          w.id === 'w4'
            ? 'ROUTE LOCKED  —  Defeat The Last Echo to open it'
            : w.id === 'w3'
              ? 'ROUTE LOCKED  —  Defeat the Prism Warden to open it'
              : 'ROUTE LOCKED  —  Defeat Iron Bark to open it'
        );
        return;
      }

      this.leaving = true;
      G.Audio.sfx('portal');
      this.enterBtn.setEnabled(false);

      const startX = this.glooWrap.x;
      const startY = this.glooWrap.y;
      const endX = node.x;
      const endY = node.y;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(startX, startY),
        new Phaser.Math.Vector2((startX + endX) / 2, Math.min(startY, endY) - 120),
        new Phaser.Math.Vector2(endX, endY)
      );
      const t = { v: 0 };
      this.tweens.add({
        targets: t,
        v: 1,
        duration: 900,
        ease: 'Sine.easeInOut',
        onUpdate: () => {
          const pt = curve.getPoint(t.v);
          this.glooWrap.setPosition(pt.x, pt.y);
          this.glooWrap.setScale(1 - t.v * 0.45);
        },
        onComplete: () => this.enterWorld(w)
      });

      this.cameras.main.shake(260, 0.003);
    }

    deny(node, msg) {
      G.Audio.sfx('hurt');
      this.cameras.main.shake(180, 0.006);
      if (node) {
        this.tweens.add({
          targets: node.planet,
          x: node.x + 6,
          duration: 60,
          yoyo: true,
          repeat: 3,
          onComplete: () => node.planet.setX(node.x)
        });
      }
      if (this.denyText) this.denyText.destroy();
      this.denyText = this.add
        .text(G.CX, 176, msg, {
          fontFamily: G.font,
          fontSize: '16px',
          fontStyle: '800',
          color: '#ff8a9f',
          stroke: '#050914',
          strokeThickness: 6
        })
        .setOrigin(0.5)
        .setDepth(70)
        .setAlpha(0);
      this.tweens.add({ targets: this.denyText, alpha: 1, y: 168, duration: 180 });
      this.tweens.add({
        targets: this.denyText,
        alpha: 0,
        delay: 1500,
        duration: 400,
        onComplete: () => {
          if (this.denyText) this.denyText.destroy();
          this.denyText = null;
        }
      });
    }

    enterWorld(w) {
      G.Audio.sfx('portal');
      G.Audio.duck(false);
      const target = this.targetLevelFor(w);
      if (!target) {
        this.leaving = false;
        this.refreshNodes();
        return;
      }

      if (!G.run) G.run = G.newRun();
      const respawn = !!(G.run.respawn && G.run.respawn.levelId === target);
      G.run.levelId = target;
      G.run.levelName = G.LEVEL_NAMES[target] || target;
      G.saveRun();

      this.cameras.main.flash(420, 140, 230, 255);
      this.cameras.main.fadeOut(420, 0, 0, 0);
      this.time.delayedCall(460, () => {
        const bossScene = w.bossScene || G.bossSceneFor(w.id);
        if (target === w.bossId && bossScene) {
          this.scene.start(bossScene, { levelId: target });
        } else {
          this.scene.start('Game', { levelId: target, respawn: respawn });
        }
      });
    }

    /* ---------------- arrivo / sblocco ---------------- */
    arrivalCinematic(id) {
      const w = G.worldById(id);
      if (!w) return;
      this.refreshNodes();
      this.select(id, true);

      // Gloo parte dal mondo precedente e vola fino al nuovo mondo.
      const fromId = id === 'w4' ? 'w3' : id === 'w3' ? 'w2' : id === 'w2' ? 'w1' : 'w1';
      const fromNode =
        this.nodes.filter((n) => n.world.id === fromId)[0] ||
        this.nodes.filter((n) => n.world.id === 'w1')[0];
      const toNode = this.nodes.filter((n) => n.world.id === id)[0];
      if (fromNode && toNode && this.glooWrap) {
        const sx = fromNode.x + 86;
        const sy = fromNode.y + 34;
        const ex = toNode.x + 86;
        const ey = toNode.y + 34;
        this.glooWrap.setPosition(sx, sy);
        const curve = new Phaser.Curves.QuadraticBezier(
          new Phaser.Math.Vector2(sx, sy),
          new Phaser.Math.Vector2((sx + ex) / 2, Math.min(sy, ey) - 130),
          new Phaser.Math.Vector2(ex, ey)
        );
        const t = { v: 0 };
        this.tweens.add({
          targets: t,
          v: 1,
          duration: 1650,
          delay: 350,
          ease: 'Sine.easeInOut',
          onUpdate: () => {
            const pt = curve.getPoint(t.v);
            this.glooWrap.setPosition(pt.x, pt.y);
          }
        });
      }

      const panel = this.add.container(G.CX, 132).setDepth(80).setAlpha(0);
      const g = this.add.graphics();
      g.fillStyle(0x060b16, 0.9);
      g.fillRoundedRect(-280, -28, 560, 56, 16);
      g.lineStyle(2, w.color, 0.7);
      g.strokeRoundedRect(-280, -28, 560, 56, 16);
      const t1 = this.add
        .text(0, -10, 'WORLD UNLOCKED', {
          fontFamily: G.font,
          fontSize: '11px',
          fontStyle: '800',
          color: '#ffd27a'
        })
        .setOrigin(0.5);
      const t2 = this.add
        .text(0, 10, w.subtitle + '  —  ' + w.name, {
          fontFamily: G.font,
          fontSize: '18px',
          fontStyle: '800',
          color: '#ffffff',
          stroke: '#050914',
          strokeThickness: 4
        })
        .setOrigin(0.5);
      panel.add([g, t1, t2]);

      this.tweens.add({
        targets: panel,
        alpha: 1,
        y: 126,
        duration: 420,
        ease: 'Back.easeOut'
      });
      this.tweens.add({
        targets: panel,
        alpha: 0,
        y: 114,
        delay: 3200,
        duration: 500,
        onComplete: () => panel.destroy()
      });

      this.cameras.main.flash(360, 140, 230, 255);
      G.Audio.sfx('checkpoint');
      this.refreshCrystals();
    }

    /* ---------------- uscita ---------------- */
    backToTitle() {
      if (this.labOpen) {
        this.closeLab();
        return;
      }
      if (this.leaving) return;
      this.leaving = true;
      G.Audio.sfx('click');
      G.saveRun();
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.time.delayedCall(320, () => {
        G.bus.emit('ui:mode', 'menu');
        this.scene.start('Title');
      });
    }
  };
})();
