/* ==========================================================
   GLOO CODEX — bestiario, forme e mondi scoperti.
   Voci bloccate mostrate come sagome; si sbloccano giocando.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const COLS = 6;
  const CARD_W = 118;
  const CARD_H = 100;
  const GAP = 6;

  const CATS = [
    { id: 'creatures', label: 'CREATURES' },
    { id: 'forms', label: 'FORMS' },
    { id: 'worlds', label: 'WORLDS' }
  ];

  G.CodexScene = class CodexScene extends Phaser.Scene {
    constructor() {
      super('Codex');
    }

    init(data) {
      this.from = (data && data.from) || 'Galaxy';
      this.focusId = (data && data.focus) || null;
      this.cat = 'creatures';
      this.sel = 0;
      this.cards = [];
      this.gridLayer = null;
      this.detailLayer = null;
      this.tabObjs = [];
      this.padPrev = {
        left: false,
        right: false,
        up: false,
        down: false,
        b: false,
        start: false
      };
    }

    create() {
      G.bus.emit('ui:mode', 'menu');
      G.Audio.duck(false);
      this.cameras.main.setBackgroundColor('#05030f');
      this.buildBackground();
      this.buildHeader();
      this.buildTabs();
      this.refresh();
      this.bindInput();
      this.cameras.main.fadeIn(300, 0, 0, 0);
    }

    /* ---------------- sfondo ---------------- */
    buildBackground() {
      this.add.rectangle(0, 0, G.WIDTH, 720, 0x05030f).setOrigin(0, 0).setDepth(-100);
      const rnd = G.U.rng(778899);
      const stars = this.add.graphics().setDepth(-90);
      for (let i = 0; i < 190; i++) {
        const x = Math.floor(rnd() * G.WIDTH);
        const y = Math.floor(rnd() * 720);
        const s = rnd() < 0.82 ? 1 : 2;
        const tint = rnd() < 0.2 ? 0xb98bff : rnd() < 0.3 ? 0x9fe8ff : 0xffffff;
        stars.fillStyle(tint, 0.18 + rnd() * 0.55);
        stars.fillRect(x, y, s, s);
      }
      [
        [0.18, 0.16, 0x2f8fae, 0.12],
        [0.72, 0.2, 0x6a3fbf, 0.11],
        [0.52, 0.82, 0x1f7f8f, 0.08]
      ].forEach((b) => {
        this.add
          .image(G.WIDTH * b[0], 720 * b[1], 'glow')
          .setTint(b[2])
          .setAlpha(b[3])
          .setScale(8)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(-89);
      });
    }

    /* ---------------- testata, tab, contatori ---------------- */
    buildHeader() {
      const off = (G.WIDTH - 1280) / 2;
      this.add
        .text(G.CX, 44, 'GLOO CODEX', {
          fontFamily: G.font,
          fontSize: '36px',
          fontStyle: '800',
          color: '#ffffff',
          stroke: '#050914',
          strokeThickness: 8
        })
        .setOrigin(0.5);
      this.add
        .text(G.CX, 79, 'Every creature, form and world you discover.', {
          fontFamily: G.font,
          fontSize: '13px',
          fontStyle: '600',
          color: '#9fe8ff'
        })
        .setOrigin(0.5)
        .setAlpha(0.85);

      G.UIKit.button(this, {
        x: off + 112,
        y: 44,
        w: 168,
        h: 38,
        label: 'GALAXY MAP',
        color: 0x9fe8ff,
        colorCss: '#9fe8ff',
        fontSize: 11,
        onClick: () => this.back()
      });

      this.countText = this.add
        .text(off + 1280 - 24, 44, '', {
          fontFamily: G.font,
          fontSize: '12px',
          fontStyle: '800',
          color: '#8ff6ff'
        })
        .setOrigin(1, 0.5);
    }

    buildTabs() {
      this.tabObjs = [];
      CATS.forEach((cat, i) => {
        const x = G.CX + (i - 1) * 220;
        const text = this.add
          .text(x, 116, '', {
            fontFamily: G.font,
            fontSize: '16px',
            fontStyle: '800',
            color: '#8aa0c0'
          })
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true });
        text.on('pointerdown', () => this.setCat(cat.id));
        const line = this.add
          .rectangle(x, 133, 150, 3, 0x9fe8ff, 0)
          .setOrigin(0.5);
        this.tabObjs.push({ cat: cat.id, label: cat.label, text: text, line: line });
      });
    }

    entries(cat) {
      if (cat === 'creatures') {
        return G.CODEX_CREATURES.map((c) => {
          const w = G.worldById(c.world);
          const f = c.grant ? G.FORMS[c.grant] : null;
          const color = c.boss
            ? c.world === 'w3'
              ? 0x6ff3ff
              : c.world === 'w2'
                ? 0xc08bff
                : 0xff8a3d
            : 0x9fe8ff;
          return {
            id: c.id,
            kind: 'creature',
            name: c.name,
            tex: c.tex,
            desc: c.desc,
            hp: c.hp,
            boss: !!c.boss,
            world: c.world,
            worldName: w ? w.name : '',
            grant: c.grant,
            grantName: f ? f.name : '',
            color: color
          };
        });
      }
      if (cat === 'forms') {
        return G.FORM_ORDER.map((k) => {
          const f = G.FORMS[k];
          return {
            id: 'form_' + k,
            kind: 'form',
            key: k,
            name: f.name,
            title: f.title,
            tex: 'portrait_' + k,
            desc: f.desc,
            hint: f.hint,
            fusion: !!f.fusion,
            color: f.color
          };
        });
      }
      if (cat === 'worlds') {
        return G.WORLDS.filter((w) => !w.comingSoon).map((w) => ({
          id: 'world_' + w.id,
          kind: 'world',
          name: w.name,
          subtitle: w.subtitle,
          tagline: w.tagline,
          tex: w.planet,
          desc: w.desc,
          world: w,
          color: w.color
        }));
      }
      return [];
    }

    counts() {
      const out = {};
      CATS.forEach((c) => {
        const list = this.entries(c.id);
        out[c.id] = {
          done: list.filter((e) => G.codexHas(e.id)).length,
          total: list.length
        };
      });
      return out;
    }

    updateTabs() {
      const counts = this.counts();
      let done = 0;
      let total = 0;
      this.tabObjs.forEach((t) => {
        const c = counts[t.cat];
        done += c.done;
        total += c.total;
        t.text.setText(G.L(t.label) + '   ' + c.done + ' / ' + c.total);
        const on = t.cat === this.cat;
        t.text.setColor(on ? '#ffffff' : '#8aa0c0');
        t.line.setFillStyle(on ? 0x9fe8ff : 0x8aa0c0, on ? 0.9 : 0);
      });
      this.countText.setText(G.L('DISCOVERED') + '  ' + done + ' / ' + total);
    }

    /* ---------------- schede ---------------- */
    refresh() {
      this.entriesList = this.entries(this.cat);
      if (this.sel >= this.entriesList.length) this.sel = 0;
      this.buildCards();
      this.updateTabs();
      this.refreshSelection();
    }

    buildCards() {
      if (this.gridLayer) {
        this.gridLayer.destroy();
        this.gridLayer = null;
      }
      this.cards = [];
      const off = (G.WIDTH - 1280) / 2;
      const startX = off + 50;
      const startY = 176;
      const layer = (this.gridLayer = this.add.container(0, 0));

      this.entriesList.forEach((entry, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = startX + col * (CARD_W + GAP);
        const y = startY + row * (CARD_H + GAP);
        const unlocked = G.codexHas(entry.id);

        const bg = this.add.graphics();
        layer.add(bg);

        const tex = this.textures.exists(entry.tex) ? entry.tex : 'jelly_base';
        const src = this.textures.get(tex).getSourceImage();
        const scale = Math.min(36 / src.width, 36 / src.height);
        const img = this.add.image(x + CARD_W / 2, y + 30, tex).setScale(scale);
        if (!unlocked) img.setTint(0x11182a).setAlpha(0.8);
        layer.add(img);

        const name = this.add
          .text(x + CARD_W / 2, y + 67, unlocked ? entry.name : '???', {
            fontFamily: G.font,
            fontSize: '9px',
            fontStyle: '800',
            color: unlocked ? '#ffffff' : '#8aa0c0',
            align: 'center',
            wordWrap: { width: CARD_W - 8 }
          })
          .setOrigin(0.5);
        layer.add(name);

        const status = this.add
          .text(x + CARD_W / 2, y + 86, unlocked ? 'DISCOVERED' : 'LOCKED', {
            fontFamily: G.font,
            fontSize: '7px',
            fontStyle: '800',
            color: unlocked ? entry.color : '#ff8a9f'
          })
          .setOrigin(0.5);
        layer.add(status);

        const zone = this.add
          .zone(x + CARD_W / 2, y + CARD_H / 2, CARD_W, CARD_H)
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true });
        zone.on('pointerdown', () => {
          this.sel = i;
          this.refreshSelection();
          G.Audio.sfx('click');
        });
        layer.add(zone);

        this.cards.push({
          index: i,
          entry: entry,
          x: x,
          y: y,
          bg: bg,
          img: img,
          name: name,
          status: status,
          unlocked: unlocked
        });
      });

      this.refreshCardBg();
    }

    paintCard(card) {
      const g = card.bg;
      const selected = card.index === this.sel;
      g.clear();
      g.fillStyle(0x070c18, card.unlocked ? 0.78 : 0.5);
      g.fillRoundedRect(card.x, card.y, CARD_W, CARD_H, 16);
      g.lineStyle(2, card.unlocked ? card.entry.color : 0x46506a, selected ? 0.98 : card.unlocked ? 0.38 : 0.22);
      g.strokeRoundedRect(card.x, card.y, CARD_W, CARD_H, 16);
      if (selected) {
        g.lineStyle(2, 0xffe08a, 0.95);
        g.strokeRoundedRect(card.x - 4, card.y - 4, CARD_W + 8, CARD_H + 8, 20);
      }
    }

    refreshCardBg() {
      this.cards.forEach((c) => this.paintCard(c));
    }

    refreshSelection() {
      this.refreshCardBg();
      const entry = this.entriesList[this.sel];
      if (entry) this.showDetail(entry);
    }

    /* ---------------- dettaglio ---------------- */
    showDetail(entry) {
      if (this.detailLayer) {
        this.detailLayer.destroy();
        this.detailLayer = null;
      }
      const off = (G.WIDTH - 1280) / 2;
      const dx = off + 830;
      const dy = 176;
      const dw = 400;
      const dh = 444;
      const c = (this.detailLayer = this.add.container(0, 0));
      const unlocked = G.codexHas(entry.id);

      c.add(
        G.UIKit.panel(this, dx, dy, dw, dh, {
          radius: 20,
          alpha: 0.66,
          border: unlocked ? entry.color : 0x46506a,
          borderAlpha: 0.32
        })
      );

      const tex = this.textures.exists(entry.tex) ? entry.tex : 'jelly_base';
      const src = this.textures.get(tex).getSourceImage();
      const scale = Math.min(120 / src.width, 120 / src.height);
      const img = this.add
        .image(dx + dw / 2, dy + 86, tex)
        .setScale(scale);
      if (!unlocked) img.setTint(0x11182a).setAlpha(0.85);
      c.add(img);

      if (!unlocked) {
        c.add(
          this.add
            .text(dx + dw / 2, dy + 168, '???', {
              fontFamily: G.font,
              fontSize: '28px',
              fontStyle: '800',
              color: '#8aa0c0'
            })
            .setOrigin(0.5)
        );
        c.add(
          this.add
            .text(dx + dw / 2, dy + 198, 'LOCKED', {
              fontFamily: G.font,
              fontSize: '11px',
              fontStyle: '800',
              color: '#ff8a9f'
            })
            .setOrigin(0.5)
        );

        let hint = 'Swallow this creature to unlock its entry.';
        if (entry.kind === 'form') hint = 'Use this form to unlock its entry.';
        if (entry.kind === 'world') hint = 'Reach this world to unlock its entry.';
        if (entry.kind === 'creature' && entry.boss) {
          hint = 'Defeat this boss to unlock its entry.';
        }
        c.add(
          this.add
            .text(dx + 24, dy + 238, hint, {
              fontFamily: G.font,
              fontSize: '12px',
              fontStyle: '600',
              color: '#b9cbe4',
              wordWrap: { width: dw - 48 },
              lineSpacing: 4
            })
        );
        if (entry.kind === 'creature') {
          c.add(
            this.add
              .text(dx + 24, dy + 310, entry.boss ? G.L('BOSS') : G.L('CREATURE'), {
                fontFamily: G.font,
                fontSize: '10px',
                fontStyle: '800',
                color: '#8aa0c0'
              })
          );
        }
        return;
      }

      const catLabel =
        entry.kind === 'creature' ? G.L('CREATURE') : entry.kind === 'form' ? G.L('FORM') : G.L('WORLD');
      c.add(
        this.add
          .text(dx + dw / 2, dy + 158, G.L(entry.name), {
            fontFamily: G.font,
            fontSize: '21px',
            fontStyle: '800',
            color: '#ffffff',
            align: 'center',
            wordWrap: { width: dw - 32 }
          })
          .setOrigin(0.5)
      );

      let sub = catLabel;
      if (entry.kind === 'creature') {
        if (entry.boss) sub += '  ·  ' + G.L('BOSS');
        if (entry.worldName) sub += '  ·  ' + G.L(entry.worldName);
      } else if (entry.kind === 'form') {
        sub = G.L(entry.title);
      } else if (entry.kind === 'world' && entry.subtitle) {
        sub = G.L(entry.subtitle);
      }
      c.add(
        this.add
          .text(dx + dw / 2, dy + 186, sub, {
            fontFamily: G.font,
            fontSize: '11px',
            fontStyle: '800',
            color: entry.color
          })
          .setOrigin(0.5)
      );

      c.add(
        this.add
          .text(dx + 24, dy + 214, G.L(entry.desc), {
            fontFamily: G.font,
            fontSize: '12px',
            fontStyle: '600',
            color: '#b9cbe4',
            wordWrap: { width: dw - 48 },
            lineSpacing: 4
          })
      );

      if (entry.kind === 'creature') {
        c.add(
          this.add
            .text(dx + 24, dy + 322, 'HP  ' + entry.hp, {
              fontFamily: G.font,
              fontSize: '12px',
              fontStyle: '800',
              color: '#ffd75e'
            })
        );
        if (entry.grantName) {
          c.add(
            this.add
              .text(dx + 24, dy + 346, G.L('GRANTS') + '  ' + G.L(entry.grantName), {
                fontFamily: G.font,
                fontSize: '12px',
                fontStyle: '800',
                color: '#8ff6ff'
              })
          );
        }
      } else if (entry.kind === 'form') {
        c.add(
          this.add
            .text(dx + 24, dy + 300, G.L('ABILITY'), {
              fontFamily: G.font,
              fontSize: '10px',
              fontStyle: '800',
              color: '#8aa0c0'
            })
        );
        c.add(
          this.add
            .text(dx + 24, dy + 318, G.L(entry.hint), {
              fontFamily: G.font,
              fontSize: '11px',
              fontStyle: '600',
              color: '#d6edff',
              wordWrap: { width: dw - 48 },
              lineSpacing: 3
            })
        );
        if (entry.fusion) {
          const recipe = G.FUSIONS.filter((f) => f.id === entry.key)[0];
          if (recipe) {
            const names = recipe.forms.map((k) => G.L(G.FORMS[k].name)).join(' + ');
            c.add(
              this.add
                .text(dx + 24, dy + 390, G.L('FUSION') + ':  ' + names, {
                  fontFamily: G.font,
                  fontSize: '11px',
                  fontStyle: '800',
                  color: '#ffd75e'
                })
            );
          }
        }
      } else if (entry.kind === 'world') {
        const st = G.worldStats(entry.world);
        c.add(
          this.add
            .text(
              dx + 24,
              dy + 330,
              G.L('AREAS') +
                ' ' +
                st.done +
                ' / ' +
                st.total +
                '     ·     ' +
                G.L('BEST CRYSTALS') +
                ' ' +
                st.bestGems,
              {
                fontFamily: G.font,
                fontSize: '11px',
                fontStyle: '800',
                color: '#8ff6ff'
              }
            )
        );
        c.add(
          this.add
            .text(dx + 24, dy + 356, G.L(entry.tagline), {
              fontFamily: G.font,
              fontSize: '11px',
              fontStyle: '600',
              color: '#ffd27a'
            })
        );
      }
    }

    /* ---------------- input / navigazione ---------------- */
    setCat(cat) {
      if (cat === this.cat) return;
      this.cat = cat;
      this.sel = 0;
      G.Audio.sfx('click');
      this.refresh();
    }

    move(delta) {
      if (!this.entriesList || !this.entriesList.length) return;
      const n = this.entriesList.length;
      this.sel = (this.sel + delta + n) % n;
      this.refreshSelection();
      G.Audio.sfx('click');
    }

    bindInput() {
      const kb = this.input.keyboard;
      kb.on('keydown-LEFT', () => this.move(-1));
      kb.on('keydown-RIGHT', () => this.move(1));
      kb.on('keydown-UP', () => this.move(-COLS));
      kb.on('keydown-DOWN', () => this.move(COLS));
      kb.on('keydown-ESC', () => this.back());
      kb.on('keydown-BACKSPACE', () => this.back());
    }

    update() {
      const pad = G.pollGamepad();
      if (!pad) return;
      const left = G.padButton(pad, 14) || G.padAxis(pad, 0) < -0.5;
      const right = G.padButton(pad, 15) || G.padAxis(pad, 0) > 0.5;
      const up = G.padButton(pad, 12) || G.padAxis(pad, 1) < -0.5;
      const down = G.padButton(pad, 13) || G.padAxis(pad, 1) > 0.5;
      const b = G.padButton(pad, 1);
      const start = G.padButton(pad, 9);
      if (left && !this.padPrev.left) this.move(-1);
      if (right && !this.padPrev.right) this.move(1);
      if (up && !this.padPrev.up) this.move(-COLS);
      if (down && !this.padPrev.down) this.move(COLS);
      if ((b && !this.padPrev.b) || (start && !this.padPrev.start)) this.back();
      this.padPrev.left = left;
      this.padPrev.right = right;
      this.padPrev.up = up;
      this.padPrev.down = down;
      this.padPrev.b = b;
      this.padPrev.start = start;
    }

    back() {
      G.Audio.sfx('click');
      this.scene.start('Galaxy', { from: 'codex', focus: this.focusId });
    }
  };
})();
