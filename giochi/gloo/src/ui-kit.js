/* ==========================================================
   Piccolo kit UI: pulsanti e pannelli coerenti col concept.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const K = (G.UIKit = {});

  K.panel = function (scene, x, y, w, h, opts) {
    opts = opts || {};
    const g = scene.add.graphics();
    g.fillStyle(opts.fill === undefined ? 0x070c18 : opts.fill, opts.alpha === undefined ? 0.78 : opts.alpha);
    g.fillRoundedRect(x, y, w, h, opts.radius === undefined ? 18 : opts.radius);
    g.lineStyle(2, opts.border === undefined ? 0x9fe8ff : opts.border, opts.borderAlpha === undefined ? 0.3 : opts.borderAlpha);
    g.strokeRoundedRect(x, y, w, h, opts.radius === undefined ? 18 : opts.radius);
    return g;
  };

  K.button = function (scene, opts) {
    const w = opts.w || 340;
    const h = opts.h || 60;
    const color = opts.color === undefined ? 0x9fe8ff : opts.color;
    const colorCss = opts.colorCss || '#9fe8ff';
    const c = scene.add.container(opts.x, opts.y);
    const g = scene.add.graphics();
    let hovered = false;
    let focused = false;

    function draw() {
      g.clear();
      const active = hovered || focused;
      g.fillStyle(0x060b16, active ? 0.94 : 0.72);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      g.lineStyle(2, color, active ? 0.98 : 0.42);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      if (active) {
        g.lineStyle(1, 0xffffff, 0.24);
        g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 11);
      }
      if (focused) {
        g.lineStyle(2, 0xffe08a, 0.95);
        g.strokeRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 17);
      }
      g.fillStyle(color, active ? 0.95 : 0.5);
      g.fillRoundedRect(-w / 2 + 14, -h / 2 + 16, 4, h - 32, 2);
    }

    draw();
    const label = scene.add.text(0, opts.sub ? -6 : 0, opts.label || 'BUTTON', {
      fontFamily: G.font,
      fontSize: (opts.fontSize || 23) + 'px',
      fontStyle: '800',
      color: '#ffffff',
      stroke: '#050914',
      strokeThickness: 4,
      align: 'center'
    });
    label.setOrigin(0.5);
    let sub = null;
    if (opts.sub) {
      sub = scene.add.text(0, 18, opts.sub, {
        fontFamily: G.font,
        fontSize: '13px',
        fontStyle: '600',
        color: colorCss,
        align: 'center'
      });
      sub.setOrigin(0.5);
      sub.setAlpha(0.85);
    }
    c.add([g, label]);
    if (sub) c.add(sub);
    c.setSize(w, h);

    // Zona di tocco dedicata, figlia del container ma con hit area propria.
    // La hit area direttamente sul Container è inaffidabile su touch: con
    // Phaser 3.90 il test locale e quello dell'InputPlugin possono divergere
    // e far scattare il pulsante vicino. Una Zone normale è precisa.
    const hitPad = 6;
    const hit = scene.add.zone(0, 0, w + hitPad * 2, h + hitPad * 2);
    hit.setOrigin(0.5, 0.5);
    hit.setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerover', () => {
      hovered = true;
      draw();
      scene.tweens.add({ targets: c, scale: 1.028, duration: 110 });
    });
    hit.on('pointerout', () => {
      hovered = false;
      draw();
      scene.tweens.add({ targets: c, scale: 1, duration: 110 });
    });
    hit.on('pointerdown', () => {
      G.Audio.init();
      G.Audio.sfx('click');
      draw();
      // Nessun rimpicciolimento: l'area di tocco resta stabile.
    });
    hit.on('pointerup', () => {
      if (opts.onClick) opts.onClick();
    });
    c.activate = function () {
      G.Audio.init();
      G.Audio.sfx('click');
      if (opts.onClick) opts.onClick();
    };
    c.setFocused = function (on) {
      focused = !!on;
      draw();
      scene.tweens.add({ targets: c, scale: focused ? 1.03 : 1, duration: 110 });
    };
    c.isFocused = function () {
      return focused;
    };
    c.setLabel = function (txt) {
      label.setText(txt);
    };
    c.setSubLabel = function (txt) {
      if (sub) sub.setText(txt);
    };
    c.setEnabled = function (on) {
      c.setAlpha(on ? 1 : 0.45);
      if (on) hit.setInteractive({ useHandCursor: true });
      else hit.disableInteractive();
    };
    return c;
  };
})();
