/* ==========================================================
   Procedural pixel-art foundry.
   Ogni sprite, tile, sfondo ed effetto nasce qui all'avvio:
   nessun file immagine richiesto.
   ========================================================== */
(function () {
  const G = window.GLOO;
  const U = G.U;

  const JELLY_PAL = {
    base: { top: '#c4fcff', mid: '#4cd9ff', bottom: '#1f66bd', outline: '#07112b', glow: '#6ff3ff', blush: '#ff78c8', accent: '#b4f8ff' },
    spiky: { top: '#e7dbff', mid: '#9b7bff', bottom: '#4b2a9f', outline: '#100928', glow: '#c7a7ff', blush: '#ff86d2', accent: '#ecf6ff' },
    pyro: { top: '#ffe9a3', mid: '#ff9a4d', bottom: '#a62a46', outline: '#2a0714', glow: '#ffb347', blush: '#ff6f9c', accent: '#fff0b8' },
    spark: { top: '#fff8c6', mid: '#ffd24d', bottom: '#a76a17', outline: '#241126', glow: '#ffe066', blush: '#ff8ad0', accent: '#c08bff' },
    heavy: { top: '#d9e2ee', mid: '#8fa1b8', bottom: '#455267', outline: '#0f1620', glow: '#ffb066', blush: '#ff9a8a', accent: '#ffcf70' },
    blade: { top: '#d0ffec', mid: '#4fe0b8', bottom: '#15695f', outline: '#072622', glow: '#7dffd8', blush: '#ff86c8', accent: '#e6f2f7' },
    magma: { top: '#ffe3a6', mid: '#ff7a3d', bottom: '#8f1f3f', outline: '#2a0714', glow: '#ff7a3c', blush: '#ff86a8', accent: '#ffd166' },
    tempest: { top: '#e8fff8', mid: '#4fe0c8', bottom: '#1f6f8f', outline: '#07222b', glow: '#7dffd8', blush: '#ff86c8', accent: '#ffe066' },
    time: { top: '#eaffff', mid: '#9fe8ff', bottom: '#2f6f9e', outline: '#071224', glow: '#bffcff', blush: '#ff9ae6', accent: '#ffd166' },
    blast: { top: '#ffe9b0', mid: '#ffc45e', bottom: '#a65a1f', outline: '#2a1408', glow: '#ffb347', blush: '#ff8a6a', accent: '#fff0b8' },
    frost: { top: '#f2ffff', mid: '#a8e8ff', bottom: '#3f6fae', outline: '#07142a', glow: '#d8ffff', blush: '#c8a8ff', accent: '#ffffff' },
    laser: { top: '#ffe0e8', mid: '#ff5f8a', bottom: '#8f1f4f', outline: '#2a0714', glow: '#ff8ab0', blush: '#ff9ae6', accent: '#fff0f6' },
    mine: { top: '#fff0b8', mid: '#ffd166', bottom: '#8f6a1f', outline: '#2a2008', glow: '#ffe066', blush: '#ff8a6a', accent: '#ffffff' },
    shield: { top: '#e8ffe0', mid: '#b8ff9f', bottom: '#3f7f3f', outline: '#0a2408', glow: '#d8ffc8', blush: '#ff9ae6', accent: '#ffffff' },
    wind: { top: '#f0ffff', mid: '#d8ffff', bottom: '#5f9fae', outline: '#0a2228', glow: '#eaffff', blush: '#c8a8ff', accent: '#ffffff' },
    chain: { top: '#fbffd0', mid: '#e8ff5e', bottom: '#8f9f1f', outline: '#1f2408', glow: '#f0ff8a', blush: '#ff9ae6', accent: '#ffffff' },
    meteor: { top: '#ffd8a8', mid: '#ff7a3d', bottom: '#8f2a1f', outline: '#2a0a08', glow: '#ffb347', blush: '#ff8a6a', accent: '#ffe066' },
    blink: { top: '#f0e0ff', mid: '#c08bff', bottom: '#5f2f9f', outline: '#16082a', glow: '#d8b8ff', blush: '#ff9ae6', accent: '#ffffff' },
    song: { top: '#ffe8f6', mid: '#ff9ae6', bottom: '#9f3f7f', outline: '#2a081e', glow: '#ffc8f0', blush: '#ff8ac8', accent: '#ffffff' },
    venom: { top: '#e8ffd0', mid: '#8dff5e', bottom: '#3f7f1f', outline: '#0a2408', glow: '#b8ff8a', blush: '#ff9ae6', accent: '#f0ffd8' }
  };

  const ART = (G.Art = {});

  /* ==========================================================
     PLAYER — GLOO
     ========================================================== */
  /* Sprite PixelLab delle forme (assets/gloo/<forma>.png, caricati da BootScene
     come 'pl_<forma>'). Se ci sono sostituiscono il Gloo disegnato a codice:
     una sola immagine con braccia e gambe già dentro (gli arti del pupazzo
     restano vuoti), piedi a y 70 e centro a x 36 come prima. */
  let PL_SCENE = null;
  const PL_BOX = {};
  function plImage(key) {
    if (!PL_SCENE || !PL_SCENE.textures.exists('pl_' + key)) return null;
    return PL_SCENE.textures.get('pl_' + key).getSourceImage();
  }
  function plBox(key, img) {
    if (PL_BOX[key]) return PL_BOX[key];
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        if (d[(y * c.width + x) * 4 + 3] > 16) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return (PL_BOX[key] = { x0: 0, y0: 0, x1: img.width - 1, y1: img.height - 1 });
    return (PL_BOX[key] = { x0, y0, x1, y1 });
  }
  function drawPL(ctx, key, img, puff) {
    const b = plBox(key, img);
    const w = b.x1 - b.x0 + 1;
    const h = Math.min(71, b.y1 - b.y0 + 1);
    const sy = b.y1 - h + 1;
    const dx = Math.round(36 - w / 2);
    const dy = 71 - h;
    ctx.imageSmoothingEnabled = false;
    if (!puff) {
      ctx.drawImage(img, b.x0, sy, w, h, dx, dy, w, h);
      return;
    }
    // petto gonfio (solo Jelly mentre aspira): la metà bassa si allarga
    const cut = Math.round(h * 0.5);
    ctx.drawImage(img, b.x0, sy, w, cut, dx, dy, w, cut);
    const ww = Math.round(w * (1 + 0.08 * puff));
    ctx.drawImage(img, b.x0, sy + cut, w, h - cut, Math.round(36 - ww / 2), dy + cut, ww, h - cut);
  }

  // noLimbs: solo testa e busto, per il pupazzo animato (braccia e gambe a parte).
  function drawJelly(ctx, key, puff, blink, noLimbs) {
    puff = puff || 0;
    const p = JELLY_PAL[key] || JELLY_PAL.base;
    const pl = plImage(key);
    if (pl) {
      U.radial(ctx, 36, 38, 36, p.glow, p.glow, 0.1);
      drawPL(ctx, key, pl, puff);
      return;
    }
    const cx = 36;
    const headY = 21;
    const headRX = 14;
    const headRY = 13;
    const torsoY = 48;
    const torsoRX = [12, 14, 16, 18.5][puff];
    const torsoRY = [10, 10.5, 11, 11.5][puff];
    const armOut = puff * 2;

    U.radial(ctx, 36, 38, 36, p.glow, p.glow, 0.14);

    if (key === 'blade') {
      ctx.save();
      ctx.strokeStyle = '#c9d7e2';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, 34, 31, 27, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#5b7b87';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, 34, 31, 27, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      U.poly(ctx, [[58, 32], [72, 42], [58, 52]], '#dfeaf2');
      U.poly(ctx, [[58, 36], [67, 42], [58, 48]], '#7fa1ad');
      U.line(ctx, 36, 10, 36, 2, '#9fb6c2', 2);
      U.px(ctx, 32, 0, 9, 3, '#d7e7ee');
    }

    if (key === 'spiky') {
      const baseColor = '#d8ccff';
      const edgeColor = '#241345';
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + 0.22 + (i * (Math.PI - 0.44)) / 6;
        const bx = cx + Math.cos(a) * 20;
        const by = 34 + Math.sin(a) * 22;
        const tx = cx + Math.cos(a) * 30;
        const ty = 34 + Math.sin(a) * 33;
        const nx = Math.cos(a + Math.PI / 2) * 6;
        const ny = Math.sin(a + Math.PI / 2) * 6;
        U.tri(ctx, bx + nx, by + ny, tx, ty, bx - nx, by - ny, edgeColor);
        U.tri(ctx, bx + nx * 0.55, by + ny * 0.55, tx, ty, bx - nx * 0.55, by - ny * 0.55, baseColor);
      }
      U.tri(ctx, 7, 48, 2, 56, 14, 54, edgeColor);
      U.tri(ctx, 65, 48, 70, 56, 58, 54, edgeColor);
    }

    if (key === 'magma') {
      // corna di lava
      U.tri(ctx, 26, 14, 17, 2, 35, 12, '#2a0714');
      U.tri(ctx, 27, 12, 21, 5, 33, 11, '#ff8a3d');
      U.tri(ctx, 46, 14, 55, 2, 37, 12, '#2a0714');
      U.tri(ctx, 45, 12, 51, 5, 39, 11, '#ff8a3d');
      U.px(ctx, 14, 34, 2, 2, '#ffd166');
      U.px(ctx, 58, 30, 2, 2, '#ff8a3d');
    }

    if (key === 'tempest') {
      // anello da lama + alone elettrico
      ctx.save();
      ctx.strokeStyle = '#bffcff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, 34, 29, 25, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2f9bd6';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, 34, 29, 25, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (key === 'time') {
      // quadrante e lancette attorno al corpo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = U.alpha('#d8ffff', 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, 34, 23, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        U.line(ctx, cx + Math.cos(a) * 20, 34 + Math.sin(a) * 20, cx + Math.cos(a) * 24, 34 + Math.sin(a) * 24, U.alpha('#bffcff', 0.6), 1);
      }
      U.line(ctx, cx, 34, cx + 10, 26, '#eaffff', 2);
      U.line(ctx, cx, 34, cx - 4, 18, '#ffd166', 2);
      ctx.restore();
    }

    if (key === 'blast') {
      // miccia e fascia esplosiva
      U.line(ctx, 36, 10, 42, 4, '#2a1408', 3);
      U.line(ctx, 42, 4, 47, 1, '#ffc45e', 2);
      U.px(ctx, 46, 0, 3, 3, '#fff0b8');
      U.px(ctx, 48, -1, 2, 2, '#ff8a3d');
      U.px(ctx, 12, 44, 10, 3, '#2a1408');
      U.px(ctx, 13, 45, 8, 1, '#ffc45e');
    }

    // gambe e piedini (dietro al busto)
    if (!noLimbs) {
    drawJellyLimb(ctx, [[32, 57], [30, 64]], p, 4);
    drawJellyLimb(ctx, [[40, 57], [42, 64]], p, 4);
    drawJellyBlob(ctx, 27, 67, 4.5, 3, p, 0.16);
    drawJellyBlob(ctx, 45, 67, 4.5, 3, p, 0.3);

    // braccia e mani (dietro al busto)
    const armL = [
      [36 - 9 - armOut, 42],
      [36 - 14 - armOut * 1.5, 48],
      [36 - 18.5 - armOut * 1.9, 53]
    ];
    const armR = [
      [36 + 9 + armOut, 42],
      [36 + 14 + armOut * 1.5, 48],
      [36 + 18.5 + armOut * 1.9, 53]
    ];
    drawJellyLimb(ctx, armL, p, 3);
    drawJellyLimb(ctx, armR, p, 3);
    drawJellyBlob(ctx, armL[2][0], 54, 3.5, 3.5, p, 0.5);
    drawJellyBlob(ctx, armR[2][0], 54, 3.5, 3.5, p, 0.5);
    }

    // busto
    U.outlineEllipse(ctx, 36, torsoY, torsoRX, torsoRY, p.outline, 3, 2);
    U.ellipseRows(ctx, 36, torsoY, torsoRX, torsoRY, 2, (t) =>
      U.mix(p.bottom, p.mid, 0.22 + t * 0.72)
    );

    // riflesso del petto, cresce con il gonfiaggio
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.ellipseRows(
      ctx,
      36,
      torsoY - 3,
      5 + puff * 0.8,
      2.5,
      1,
      U.alpha('#ffffff', 0.2 + puff * 0.025)
    );
    ctx.restore();

    // collo (dopo il busto: copre il contorno e resta visibile)
    U.outlineEllipse(ctx, 36, 36, 3.6, 4.6, p.outline, 2, 2);
    U.ellipseRows(ctx, 36, 36, 3.6, 4.6, 2, U.mix(p.bottom, p.mid, 0.45));

    // testa
    U.outlineEllipse(ctx, 36, headY, headRX, headRY, p.outline, 3, 2);
    U.ellipseRows(ctx, 36, headY, headRX, headRY, 2, (t) => U.mix(p.mid, p.top, t));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 36, headY + 2, 12, p.glow, p.glow, 0.32);
    U.ellipseRows(ctx, 29, 14, 6, 3, 2, U.alpha('#ffffff', 0.35));
    U.ellipseRows(ctx, 26, 12, 3, 2, 1, U.alpha('#ffffff', 0.7));
    ctx.restore();

    // puntini di gelatina sul busto
    const br = U.rng(key.length * 71 + 13 + puff * 17);
    for (let i = 0; i < 3; i++) {
      const bx = 28 + br() * 16;
      const by = 43 + br() * 12;
      U.px(ctx, bx, by, 2, 2, U.alpha('#ffffff', 0.34));
    }

    drawJellyEyes(ctx, key, p, puff, blink);

    if (key === 'pyro') drawJellyFlame(ctx);
    if (key === 'spark') drawJellySpark(ctx, cx, 34);
    if (key === 'heavy') drawJellyRock(ctx, cx, 34);
    if (key === 'spiky') {
      U.tri(ctx, 31, 8, 36, 0, 41, 8, '#2a1a4f');
      U.tri(ctx, 33, 7, 36, 2, 39, 7, '#e8e0ff');
    }
    if (key === 'magma') {
      // crepe di lava sul busto
      U.line(ctx, 30, 44, 33, 51, '#ffd166', 1);
      U.line(ctx, 33, 51, 31, 57, '#ff8a3d', 1);
      U.line(ctx, 42, 44, 44, 50, '#ffb347', 1);
      U.px(ctx, 38, 46, 2, 2, '#fff0b8');
    }
    if (key === 'tempest') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.line(ctx, 8, 30, 15, 24, U.alpha('#ffe066', 0.85), 2);
      U.line(ctx, 15, 24, 10, 38, U.alpha('#7ee8ff', 0.85), 2);
      U.line(ctx, 64, 30, 57, 24, U.alpha('#ffe066', 0.85), 2);
      U.line(ctx, 57, 24, 62, 38, U.alpha('#7ee8ff', 0.85), 2);
      ctx.restore();
    }
    if (key === 'blade') U.px(ctx, 33, 5, 6, 2, '#a9ffe8');

    // emblemi delle forme aggiuntive
    if (key === 'frost') {
      U.line(ctx, 31, 44, 41, 54, '#ffffff', 1);
      U.line(ctx, 41, 44, 31, 54, '#ffffff', 1);
      U.px(ctx, 35, 47, 2, 2, '#eaffff');
    }
    if (key === 'laser') {
      U.line(ctx, 28, 48, 44, 48, '#ff8ab0', 2);
      U.px(ctx, 42, 46, 2, 4, '#ffffff');
    }
    if (key === 'mine') {
      U.px(ctx, 32, 46, 8, 5, '#ffd166');
      U.px(ctx, 34, 44, 4, 2, '#fff0b8');
    }
    if (key === 'shield') {
      U.poly(ctx, [[31, 44], [41, 44], [40, 51], [36, 54], [32, 51]], '#e8ffe0');
      U.px(ctx, 35, 47, 2, 4, '#3f7f3f');
    }
    if (key === 'wind') {
      U.line(ctx, 29, 46, 43, 46, '#ffffff', 1);
      U.line(ctx, 31, 50, 41, 50, '#d8ffff', 1);
      U.line(ctx, 33, 54, 39, 54, '#d8ffff', 1);
    }
    if (key === 'chain') {
      U.line(ctx, 36, 43, 33, 48, '#fff', 2);
      U.line(ctx, 33, 48, 37, 48, '#fff', 2);
      U.line(ctx, 37, 48, 34, 54, '#e8ff5e', 2);
    }
    if (key === 'meteor') {
      U.px(ctx, 31, 46, 10, 7, '#ff7a3d');
      U.px(ctx, 33, 45, 5, 2, '#ffe066');
      U.line(ctx, 40, 45, 43, 42, '#ffb347', 1);
    }
    if (key === 'blink') {
      U.tri(ctx, 34, 43, 44, 49, 34, 55, '#e0d0ff');
      U.px(ctx, 30, 47, 3, 4, '#ffffff');
    }
    if (key === 'song') {
      U.px(ctx, 33, 44, 2, 10, '#ffe8f6');
      U.px(ctx, 35, 44, 6, 2, '#ffe8f6');
      U.px(ctx, 30, 51, 4, 3, '#ff9ae6');
    }
    if (key === 'venom') {
      U.tri(ctx, 36, 42, 31, 51, 41, 51, '#8dff5e');
      U.px(ctx, 34, 49, 4, 3, '#e8ffd0');
    }
  }

  // Pezzi del pupazzo: gamba (anca in alto) e braccio (spalla in alto), stesse
  // misure e colori del disegno intero, per poterli ruotare a parte.
  function drawJellyLeg(ctx, key) {
    if (plImage(key)) return; // lo sprite PixelLab ha già le gambe
    const p = JELLY_PAL[key] || JELLY_PAL.base;
    drawJellyLimb(ctx, [[12, 2], [10, 9]], p, 4);
    drawJellyBlob(ctx, 7, 12, 4.5, 3, p, 0.22);
  }

  function drawJellyArm(ctx, key) {
    if (plImage(key)) return; // lo sprite PixelLab ha già le braccia
    const p = JELLY_PAL[key] || JELLY_PAL.base;
    drawJellyLimb(ctx, [[14, 3], [9, 9], [4.5, 14]], p, 3);
    drawJellyBlob(ctx, 4.5, 15, 3.5, 3.5, p, 0.5);
  }

  function drawJellyLimb(ctx, pts, p, width) {
    for (let i = 0; i < pts.length - 1; i++) {
      U.line(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], p.outline, width + 2);
    }
    const fill = U.mix(p.bottom, p.mid, 0.55);
    for (let i = 0; i < pts.length - 1; i++) {
      U.line(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], fill, width);
    }
  }

  function drawJellyBlob(ctx, cx, cy, rx, ry, p, shade) {
    U.outlineEllipse(ctx, cx, cy, rx, ry, p.outline, 2, 2);
    U.ellipseRows(ctx, cx, cy, rx, ry, 2, (t) => U.mix(p.bottom, p.mid, shade + t * 0.3));
    U.ellipseRows(
      ctx,
      cx - rx * 0.2,
      cy - ry * 0.3,
      rx * 0.4,
      ry * 0.25,
      1,
      U.alpha('#ffffff', 0.2)
    );
  }

  function drawJellyEyes(ctx, key, p, puff, blink) {
    const ex1 = 27;
    const ex2 = 41;
    const ey = 17;
    [ex1, ex2].forEach((ex) => {
      if (blink) {
        // occhi chiusi: palpebra a mezzaluna
        U.px(ctx, ex, ey + 6, 7, 2, '#08142c');
        U.px(ctx, ex - 1, ey + 5, 2, 2, '#08142c');
        U.px(ctx, ex + 6, ey + 5, 2, 2, '#08142c');
        return;
      }
      U.px(ctx, ex - 1, ey - 1, 9, 13, U.alpha(p.outline, 0.3));
      U.px(ctx, ex, ey, 7, 11, '#08142c');
      U.px(ctx, ex + 1, ey + 1, 5, 9, '#0d2348');
      U.px(ctx, ex + 1, ey + 2, 2, 3, '#ffffff');
      U.px(ctx, ex + 3, ey + 5, 1, 2, '#c8fbff');
    });
    const cheek = 3 + (puff || 0) * 0.45;
    U.ellipseRows(ctx, 26, 27, cheek, 2, 2, U.alpha(p.blush, 0.35));
    U.ellipseRows(ctx, 46, 27, cheek, 2, 2, U.alpha(p.blush, 0.35));
    if (puff) {
      // bocca aperta: sta risucchiando
      U.px(ctx, 34, 29, 4, 4, '#08142c');
      U.px(ctx, 35, 30, 2, 2, '#0d2348');
    } else {
      U.px(ctx, 34, 30, 5, 2, '#08142c');
      U.px(ctx, 33, 29, 2, 2, '#08142c');
      U.px(ctx, 38, 29, 2, 2, '#08142c');
    }
    if (key === 'heavy') {
      U.px(ctx, 26, 13, 8, 2, '#1a222e');
      U.px(ctx, 40, 13, 8, 2, '#1a222e');
    }
  }

  function drawJellyFlame(ctx) {
    U.tri(ctx, 36, 0, 26, 16, 46, 16, '#4a1020');
    U.tri(ctx, 36, 3, 28, 16, 44, 16, '#ff7a3c');
    U.tri(ctx, 36, 7, 32, 16, 40, 16, '#ffd166');
    U.tri(ctx, 36, 11, 34, 16, 39, 16, '#fff3b8');
    U.px(ctx, 22, 12, 2, 2, '#ffb347');
    U.px(ctx, 50, 9, 2, 2, '#ff8a4d');
    U.px(ctx, 49, 18, 2, 2, '#ffd166');
  }

  function drawJellySpark(ctx, cx, cy) {
    U.line(ctx, cx, 12, cx, 2, '#2a1840', 2);
    U.radial(ctx, cx, 1, 7, '#fff6b0', '#ffd75e', 0.75);
    U.px(ctx, cx - 2, 0, 5, 4, '#fff8c6');
    const arcs = [
      [8, 30, 14, 24, 9, 38, 17, 34],
      [64, 28, 58, 34, 66, 41, 57, 47],
      [21, 12, 16, 17, 24, 18, 19, 24],
      [51, 53, 58, 49, 54, 59, 61, 57]
    ];
    arcs.forEach((a) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.line(ctx, a[0], a[1], a[2], a[3], U.alpha('#7ee8ff', 0.8), 2);
      U.line(ctx, a[2], a[3], a[4], a[5], U.alpha('#c08bff', 0.9), 2);
      U.line(ctx, a[4], a[5], a[6], a[7], U.alpha('#fff6b0', 0.8), 2);
      ctx.restore();
    });
    U.px(ctx, 8, 42, 2, 2, '#7ee8ff');
    U.px(ctx, 61, 20, 2, 2, '#c08bff');
  }

  function drawJellyRock(ctx, cx, cy) {
    const plates = [
      [17, 38, 9, 6],
      [46, 38, 9, 6],
      [20, 50, 10, 4],
      [42, 50, 10, 4]
    ];
    plates.forEach((q) => {
      U.px(ctx, q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2, '#0d141d');
      U.px(ctx, q[0], q[1], q[2], q[3], '#5a6678');
      U.px(ctx, q[0] + 1, q[1] + 1, q[2] - 2, 2, '#8b9aad');
      U.px(ctx, q[0] + 2, q[1] + 4, 2, 2, '#2c3746');
    });
    U.line(ctx, 22, 44, 27, 48, '#ffb066', 1);
    U.line(ctx, 27, 48, 25, 55, '#ff8a3d', 1);
    U.line(ctx, 47, 44, 50, 48, '#ffb066', 1);
    U.px(ctx, 26, 55, 2, 2, '#ffd166');
    U.px(ctx, 48, 55, 2, 2, '#ffd166');
  }

  /* ==========================================================
     NEMICI
     ========================================================== */
  function drawSpikeBug(ctx) {
    const cx = 24;
    const cy = 25;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const bx = cx + Math.cos(a) * 13;
      const by = cy + Math.sin(a) * 12;
      const tx = cx + Math.cos(a) * 23;
      const ty = cy + Math.sin(a) * 22;
      const nx = Math.cos(a + Math.PI / 2) * 5;
      const ny = Math.sin(a + Math.PI / 2) * 5;
      U.tri(ctx, bx + nx, by + ny, tx, ty, bx - nx, by - ny, '#120b24');
      U.tri(ctx, bx + nx * 0.4, by + ny * 0.4, tx * 0.94 + cx * 0.06, ty * 0.94 + cy * 0.06, bx - nx * 0.4, by - ny * 0.4, '#4a3a72');
    }
    U.outlineEllipse(ctx, cx, cy, 13, 12, '#0b0718', 2, 2);
    U.ellipseRows(ctx, cx, cy, 13, 12, 2, (t) => U.mix('#171027', '#3b2a61', t));
    U.radial(ctx, cx - 4, cy - 5, 11, '#7d5fb8', '#3b2a61', 0.35);
    U.radial(ctx, 18, 24, 6, '#ff4d5e', '#ff4d5e', 0.55);
    U.radial(ctx, 30, 24, 6, '#ff4d5e', '#ff4d5e', 0.55);
    U.px(ctx, 16, 22, 4, 4, '#ff6b78');
    U.px(ctx, 28, 22, 4, 4, '#ff6b78');
    U.px(ctx, 17, 23, 1, 1, '#fff2c4');
    U.px(ctx, 29, 23, 1, 1, '#fff2c4');
    U.px(ctx, 21, 31, 6, 2, '#0a0614');
    U.px(ctx, 22, 30, 1, 1, '#f5e6ff');
    U.px(ctx, 25, 30, 1, 1, '#f5e6ff');
    U.px(ctx, 15, 37, 4, 3, '#0b0718');
    U.px(ctx, 29, 37, 4, 3, '#0b0718');
  }

  function drawPyroWisp(ctx) {
    const cx = 23;
    U.poly(ctx, [[cx, 2], [38, 22], [41, 40], [32, 50], [14, 50], [5, 40], [8, 22]], '#1a0b26');
    U.poly(ctx, [[cx, 7], [35, 24], [37, 38], [30, 46], [16, 46], [9, 38], [11, 24]], '#7f255e');
    U.poly(ctx, [[cx, 12], [32, 26], [33, 38], [27, 43], [19, 43], [13, 38], [14, 26]], '#ff5fa0');
    U.poly(ctx, [[cx, 19], [29, 29], [29, 38], [25, 41], [21, 41], [17, 38], [17, 29]], '#ffb347');
    U.poly(ctx, [[cx, 25], [26, 32], [26, 38], [23, 40], [20, 38], [20, 32]], '#fff0b8');
    U.px(ctx, 15, 30, 6, 4, '#0c0514');
    U.px(ctx, 25, 30, 6, 4, '#0c0514');
    U.px(ctx, 16, 31, 3, 2, '#ffcf70');
    U.px(ctx, 26, 31, 3, 2, '#ffcf70');
    U.px(ctx, 20, 36, 5, 2, '#0c0514');
    U.px(ctx, 3, 18, 2, 2, '#ff8a4d');
    U.px(ctx, 42, 26, 2, 2, '#ffb347');
    U.px(ctx, 38, 47, 2, 2, '#7f255e');
    U.px(ctx, 10, 8, 2, 2, '#ff5fa0');
  }

  function drawSparkJelly(ctx) {
    const cx = 23;
    const cy = 25;
    U.radial(ctx, cx, cy, 22, '#c08bff', '#7a3fc0', 0.18);
    U.outlineEllipse(ctx, cx, cy, 13, 13, '#0c081c', 2, 2);
    U.ellipseRows(ctx, cx, cy, 13, 13, 2, (t) => U.mix('#1b1030', '#5a2a86', t));
    const arcs = [
      [4, 17, 9, 12, 6, 23, 12, 27],
      [41, 14, 36, 20, 41, 24, 34, 31],
      [7, 35, 13, 31, 10, 40, 17, 42],
      [36, 40, 31, 35, 34, 44, 27, 44]
    ];
    arcs.forEach((a) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.line(ctx, a[0], a[1], a[2], a[3], '#7ee8ff', 2);
      U.line(ctx, a[2], a[3], a[4], a[5], '#c08bff', 2);
      U.line(ctx, a[4], a[5], a[6], a[7], '#fff6b0', 2);
      ctx.restore();
    });
    U.outlineEllipse(ctx, cx, cy + 1, 6, 8, '#c08bff', 1, 2);
    U.ellipseRows(ctx, cx, cy + 1, 5, 7, 2, (t) => U.mix('#0b2a32', '#29e6ff', t));
    U.px(ctx, cx - 1, cy - 2, 2, 3, '#ffffff');
    U.px(ctx, cx + 1, cy + 3, 1, 1, '#ffffff');
    U.line(ctx, cx, 10, cx, 3, '#2a1840', 2);
    U.radial(ctx, cx, 3, 6, '#fff6b0', '#ffd75e', 0.8);
    U.px(ctx, cx - 2, 1, 5, 4, '#fff6b0');
  }

  function drawGolem(ctx) {
    const cx = 34;
    U.px(ctx, 10, 58, 18, 8, '#0c1118');
    U.px(ctx, 40, 58, 18, 8, '#0c1118');
    U.px(ctx, 12, 55, 14, 6, '#3c4a5c');
    U.px(ctx, 42, 55, 14, 6, '#3c4a5c');
    U.pixelEllipse(ctx, 8, 38, 9, 15, '#0c1118', 2);
    U.pixelEllipse(ctx, 8, 38, 7, 13, '#465468', 2);
    U.pixelEllipse(ctx, 60, 38, 9, 15, '#0c1118', 2);
    U.pixelEllipse(ctx, 60, 38, 7, 13, '#465468', 2);
    U.outlineEllipse(ctx, cx, 39, 23, 21, '#0c1118', 3, 2);
    U.ellipseRows(ctx, cx, 39, 23, 21, 2, (t) => U.mix('#2c3746', '#5b6a7e', t));
    U.poly(ctx, [[16, 28], [30, 22], [33, 32], [22, 37]], '#3e4c5e');
    U.poly(ctx, [[38, 26], [52, 31], [46, 40], [35, 35]], '#3e4c5e');
    U.poly(ctx, [[20, 43], [32, 39], [33, 51], [23, 52]], '#384555');
    U.poly(ctx, [[39, 44], [50, 47], [46, 55], [36, 53]], '#465468');
    U.pixelEllipse(ctx, 22, 20, 10, 4, '#4a6b3a', 2);
    U.pixelEllipse(ctx, 45, 22, 8, 3, '#3f5f33', 2);
    U.px(ctx, 18, 19, 3, 2, '#79b35a');
    U.px(ctx, 26, 18, 2, 2, '#79b35a');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.line(ctx, 22, 33, 26, 38, '#ffb066', 2);
    U.line(ctx, 26, 38, 24, 44, '#ff8a3d', 2);
    U.line(ctx, 44, 36, 41, 41, '#ffb066', 2);
    U.line(ctx, 41, 41, 44, 46, '#ff8a3d', 2);
    ctx.restore();
    U.px(ctx, 24, 32, 7, 4, '#150b06');
    U.px(ctx, 37, 32, 7, 4, '#150b06');
    U.px(ctx, 25, 33, 4, 2, '#ff9d3d');
    U.px(ctx, 38, 33, 4, 2, '#ff9d3d');
    U.px(ctx, 29, 40, 10, 3, '#150b06');
    U.px(ctx, 31, 41, 2, 2, '#ffcf70');
    U.px(ctx, 36, 41, 2, 2, '#ffcf70');
  }

  function drawDrone(ctx) {
    const cx = 28;
    const cy = 20;
    U.radial(ctx, cx, cy, 24, '#54e7c3', '#1c6f6b', 0.15);
    U.px(ctx, 1, 14, 12, 3, '#54707e');
    U.px(ctx, 43, 14, 12, 3, '#54707e');
    U.px(ctx, 4, 12, 6, 2, '#a7c4cc');
    U.px(ctx, 47, 12, 6, 2, '#a7c4cc');
    U.outlineEllipse(ctx, cx, cy, 21, 10, '#08121a', 2, 2);
    U.ellipseRows(ctx, cx, cy, 21, 10, 2, (t) => U.mix('#1b2d38', '#52707c', t));
    U.px(ctx, 12, 11, 32, 4, '#334a55');
    U.px(ctx, 15, 10, 26, 2, '#7f9ba5');
    U.radial(ctx, cx, cy + 1, 8, '#ff5f6d', '#7d1e33', 0.7);
    U.pixelEllipse(ctx, cx, cy + 1, 4, 4, '#ff6b78', 2);
    U.px(ctx, cx - 1, cy - 1, 2, 2, '#ffe6c4');
    [10, 18, 38, 46].forEach((x) => U.px(ctx, x, 24, 3, 2, '#7dffd8'));
    U.px(ctx, 26, 30, 4, 7, '#263b44');
    U.poly(ctx, [[22, 36], [34, 36], [30, 42], [26, 42]], '#a9c6cf');
    U.px(ctx, 24, 37, 2, 3, '#e9f7fb');
  }

  function drawMinion(ctx) {
    const cx = 16;
    const cy = 16;
    U.radial(ctx, cx, cy, 16, '#b06bff', '#5a2a86', 0.5);
    U.outlineEllipse(ctx, cx, cy, 8, 8, '#0d071a', 2, 2);
    U.ellipseRows(ctx, cx, cy, 8, 8, 2, (t) => U.mix('#241038', '#6f3ca8', t));
    U.px(ctx, 12, 14, 3, 3, '#f1e6ff');
    U.px(ctx, 18, 14, 3, 3, '#f1e6ff');
    U.px(ctx, 13, 18, 6, 1, '#0d071a');
    U.px(ctx, 6, 24, 2, 3, '#7a3fc0');
    U.px(ctx, 24, 23, 2, 3, '#7a3fc0');
  }

  /* ==========================================================
     BOSS — IRON BARK
     ========================================================== */
  function drawBoss(ctx) {
    const C = {
      outline: '#090807',
      barkDark: '#1b120d',
      bark: '#33241a',
      barkMid: '#4b3525',
      barkLight: '#6d4f36',
      woodCut: '#8a6a49',
      woodRing: '#b08a5f',
      bone: '#c9a878',
      steelDark: '#141210',
      steel: '#5c5449',
      steelLight: '#8e8372',
      steelEdge: '#c6bca8',
      rust: '#7d3b24',
      rustLight: '#a85a36',
      glow: '#ff9d3d',
      glowLight: '#ffe08a',
      rune: '#7dffa2',
      runeDim: '#3fbf67'
    };

    U.radial(ctx, 130, 120, 122, C.glow, '#7d1e33', 0.16);
    U.ellipseRows(ctx, 130, 255, 92, 6, 2, U.alpha('#000000', 0.28));

    function rivet(x, y, s) {
      s = s || 2;
      U.px(ctx, x - 1, y - 1, s + 2, s + 2, C.steelDark);
      U.px(ctx, x, y, s, s, C.steelLight);
      U.px(ctx, x, y, 1, 1, '#ffffff');
    }

    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function steelPlate(x, y, w, h, r, opts) {
      opts = opts || {};
      ctx.fillStyle = C.outline;
      rr(x - 3, y - 3, w + 6, h + 6, r + 2);
      ctx.fill();
      ctx.fillStyle = opts.fill || C.steel;
      rr(x, y, w, h, r);
      ctx.fill();
      ctx.fillStyle = C.steelLight;
      rr(x + 3, y + 3, w - 6, 3, 1.5);
      ctx.fill();
      ctx.fillStyle = C.steelDark;
      rr(x + 3, y + h - 7, w - 6, 4, 1.5);
      ctx.fill();
      rivet(x + 6, y + 7, 2);
      rivet(x + w - 8, y + 7, 2);
      if (h > 30) {
        rivet(x + 6, y + h - 10, 2);
        rivet(x + w - 8, y + h - 10, 2);
      }
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = C.rust;
      ctx.fillRect(x + 8, y + 12, Math.min(10, w * 0.3), 4);
      ctx.fillRect(x + w - 22, y + h - 16, Math.min(13, w * 0.35), 4);
      ctx.globalAlpha = 1;
      U.line(ctx, x + 5, y + 13, x + 13, y + 15, C.steelLight, 1);
    }

    function gear(x, y, r) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = C.outline;
      ctx.beginPath();
      ctx.arc(0, 0, r + 3, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.fillStyle = C.outline;
        ctx.fillRect(r - 2, -3, 6, 6);
        ctx.fillStyle = C.steel;
        ctx.fillRect(r, -2, 4, 4);
        ctx.restore();
      }
      ctx.fillStyle = C.steel;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.steelDark;
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = C.rust;
      ctx.beginPath();
      ctx.arc(-r * 0.3, r * 0.2, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = C.steelLight;
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }

    function pauldron(cx, cy, side) {
      const dir = side < 0 ? 1 : -1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.92, 0.92);
      ctx.translate(-cx, -cy);
      const outer = [
        [-34, -4], [-27, -17], [-12, -24], [6, -24], [22, -17],
        [32, -4], [34, 8], [26, 16], [14, 18], [4, 14],
        [-8, 18], [-22, 17], [-31, 9]
      ];
      const draw = (scale, fill) => {
        ctx.beginPath();
        for (let i = 0; i < outer.length; i++) {
          const x = cx + outer[i][0] * scale;
          const y = cy + outer[i][1] * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      draw(1.09, C.outline);
      draw(1.0, C.steelDark);
      draw(0.9, C.steel);
      // lama superiore
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 10);
      ctx.lineTo(cx - 13, cy - 20);
      ctx.lineTo(cx + 4, cy - 21);
      ctx.lineTo(cx + 19, cy - 14);
      ctx.lineTo(cx + 23, cy - 5);
      ctx.lineTo(cx + 9, cy - 1);
      ctx.lineTo(cx - 9, cy - 2);
      ctx.lineTo(cx - 24, cy - 4);
      ctx.closePath();
      ctx.fillStyle = C.outline;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 21, cy - 10);
      ctx.lineTo(cx - 12, cy - 18);
      ctx.lineTo(cx + 3, cy - 19);
      ctx.lineTo(cx + 16, cy - 13);
      ctx.lineTo(cx + 19, cy - 6);
      ctx.lineTo(cx + 8, cy - 3);
      ctx.lineTo(cx - 8, cy - 4);
      ctx.lineTo(cx - 21, cy - 5);
      ctx.closePath();
      ctx.fillStyle = C.steel;
      ctx.fill();
      U.line(ctx, cx - 17, cy - 12, cx + 5, cy - 15, C.steelLight, 2);
      // lamine inferiori
      U.line(ctx, cx - 26 + dir * 2, cy + 8, cx + 18, cy + 12, C.steelDark, 4);
      U.line(ctx, cx - 20, cy + 14, cx + 8, cy + 17, C.steelDark, 3);
      U.line(ctx, cx - 22, cy + 10, cx + 10, cy + 14, C.steelLight, 1);
      rivet(cx - 29, cy - 1, 2);
      rivet(cx + 28, cy - 4, 2);
      rivet(cx - 6, cy + 15, 2);
      rivet(cx + 15, cy + 11, 2);
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = C.rust;
      ctx.fillRect(cx - 24, cy + 1, 10, 4);
      ctx.fillRect(cx + 7, cy - 14, 11, 4);
      ctx.globalAlpha = 1;
      U.px(ctx, cx + dir * 19, cy - 2, 2, 5, C.rune);
      U.px(ctx, cx + dir * 17, cy + 1, 3, 2, C.runeDim);
      ctx.restore();
    }

    function antler(side) {
      const P = (x, y) => [130 + side * (x - 130), y];
      const line = (pts, w, col) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };
      const branch = (pts, w) => {
        line(pts, w + 4, C.outline);
        line(pts, w, C.bark);
        line(pts, Math.max(1, w - 3), C.barkMid);
      };
      // ramo principale
      branch([P(108, 42), P(98, 30), P(87, 18), P(76, 8), P(64, 0)], 6);
      // ramificazioni laterali, con punti di biforcazione distinti
      branch([P(101, 34), P(90, 31), P(78, 30), P(68, 25)], 5);
      branch([P(95, 27), P(87, 24), P(76, 21), P(64, 18)], 4);
      branch([P(89, 21), P(81, 15), P(72, 11), P(62, 9)], 4);
      branch([P(84, 16), P(77, 10), P(70, 4)], 3);
      line([P(99, 31), P(88, 19), P(76, 8)], 2, C.barkLight);

      const tips = [[64, 0], [68, 25], [64, 18], [62, 9], [70, 4]];
      tips.forEach((t) => {
        const q = P(t[0], t[1]);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        U.radial(ctx, q[0], q[1], 10, C.rune, C.rune, 0.2);
        ctx.restore();
        U.px(ctx, q[0] - 1, q[1] - 1, 2, 3, '#c9ffd8');
        U.px(ctx, q[0] - 2, q[1] + 2, 4, 1, C.rune);
      });
      for (let i = 0; i < 9; i++) {
        const q = P(62 + i * 6, 4 + (i % 4) * 6);
        U.px(ctx, q[0], q[1], 1, 1, i % 2 ? C.rune : C.runeDim);
      }
    }

    function arm(side) {
      const mx = (x) => 130 + side * (x - 130);
      const shoulderX = mx(60);
      const elbowX = mx(50);
      const wristX = mx(42);

      // braccio superiore
      U.poly(ctx, [[mx(46), 132], [mx(72), 136], [mx(62), 180], [mx(38), 178]], C.outline);
      U.poly(ctx, [[mx(50), 136], [mx(68), 140], [mx(59), 175], [mx(42), 173]], C.steel);
      U.px(ctx, mx(53), 142, 2, 26, C.steelLight);
      U.px(ctx, mx(61), 146, 2, 24, C.steelDark);
      U.px(ctx, mx(48), 160, 4, 6, C.rust);

      // gomito meccanico
      gear(elbowX, 181, 13);

      // avambraccio a pistone
      U.poly(ctx, [[mx(36), 178], [mx(64), 178], [mx(57), 224], [mx(28), 224]], C.outline);
      U.poly(ctx, [[mx(40), 182], [mx(61), 182], [mx(55), 220], [mx(32), 220]], C.steel);
      U.px(ctx, mx(42), 188, 2, 28, C.steelDark);
      U.px(ctx, mx(48), 190, 2, 26, C.steelLight);
      U.px(ctx, mx(53), 190, 2, 26, C.steelDark);
      U.px(ctx, mx(38), 202, 4, 8, C.rust);
      U.px(ctx, mx(50), 208, 4, 5, C.rustLight);
      U.px(ctx, wristX - 13, 218, 26, 4, C.steelLight);
      rivet(mx(36), 220, 2);
      rivet(mx(48), 220, 2);

      // mano
      const handY = 228;
      ctx.fillStyle = C.outline;
      ctx.fillRect(wristX - 14, handY - 6, 28, 16);
      ctx.fillStyle = C.steel;
      ctx.fillRect(wristX - 11, handY - 4, 22, 12);
      ctx.fillStyle = C.steelLight;
      ctx.fillRect(wristX - 8, handY - 2, 16, 3);
      ctx.fillStyle = C.rust;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(wristX - 4, handY + 3, 8, 3);
      ctx.globalAlpha = 1;

      // artigli lunghi
      const claws = [
        [[wristX - 12, handY + 8], [wristX - 24, handY + 28], [wristX - 4, handY + 14]],
        [[wristX - 2, handY + 9], [wristX - 10, handY + 31], [wristX + 5, handY + 14]],
        [[wristX + 8, handY + 8], [wristX + 4, handY + 29], [wristX + 16, handY + 13]]
      ];
      claws.forEach((c, i) => {
        U.tri(ctx, c[0][0], c[0][1], c[1][0], c[1][1], c[2][0], c[2][1], C.outline);
        const t = 0.28;
        const p1 = [c[0][0] + (c[1][0] - c[0][0]) * t, c[0][1] + (c[1][1] - c[0][1]) * t];
        const p2 = [c[2][0] + (c[1][0] - c[2][0]) * t, c[2][1] + (c[1][1] - c[2][1]) * t];
        U.tri(ctx, p1[0], p1[1], p2[0], p2[1], c[1][0], c[1][1] - 2, i === 1 ? C.steelLight : C.steel);
      });
    }

    function leg(side) {
      const mx = (x) => 130 + side * (x - 130);
      const hip = mx(99);
      const ankle = mx(92);
      const foot = mx(90);

      U.poly(ctx, [[hip - 22, 182], [hip + 22, 182], [ankle + 18, 228], [ankle - 20, 228]], C.outline);
      U.poly(ctx, [[hip - 17, 186], [hip + 18, 186], [ankle + 14, 224], [ankle - 16, 224]], C.barkMid);
      U.px(ctx, hip - 10, 192, 3, 28, C.barkDark);
      U.px(ctx, hip + 4, 190, 2, 30, C.barkDark);
      U.px(ctx, hip - 2, 198, 2, 22, C.barkLight);
      U.px(ctx, hip + 10, 204, 4, 7, C.barkDark);
      // ginocchiera
      steelPlate(ankle - 17, 204, 34, 21, 5, {});
      // fascia caviglia
      ctx.fillStyle = C.outline;
      ctx.fillRect(ankle - 18, 229, 36, 9);
      ctx.fillStyle = C.steel;
      ctx.fillRect(ankle - 15, 230, 30, 6);
      ctx.fillStyle = C.rust;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(ankle - 9, 231, 10, 3);
      ctx.globalAlpha = 1;

      // piede di legno con artigli
      ctx.fillStyle = C.outline;
      ctx.fillRect(foot - 21, 238, 42, 13);
      ctx.fillStyle = C.bark;
      ctx.fillRect(foot - 18, 239, 36, 9);
      ctx.fillStyle = C.barkLight;
      ctx.fillRect(foot - 15, 240, 28, 2);
      const toes = [
        [[foot - 18, 245], [foot - 30, 253], [foot - 8, 251]],
        [[foot - 5, 246], [foot - 11, 255], [foot + 3, 251]],
        [[foot + 8, 245], [foot + 6, 254], [foot + 18, 251]]
      ];
      toes.forEach((t, i) => {
        U.tri(ctx, t[0][0], t[0][1], t[1][0], t[1][1], t[2][0], t[2][1], C.outline);
        U.tri(ctx, t[0][0] + 2, t[0][1], t[1][0] + 2, t[1][1] - 2, t[2][0], t[2][1], i === 1 ? C.bone : C.woodRing);
      });
    }

    antler(-1);
    antler(1);
    arm(-1);
    arm(1);
    leg(-1);
    leg(1);

    /* ---------- torso ---------- */
    ctx.fillStyle = C.outline;
    ctx.beginPath();
    ctx.moveTo(86, 112);
    ctx.quadraticCurveTo(130, 98, 174, 112);
    ctx.quadraticCurveTo(182, 156, 174, 198);
    ctx.quadraticCurveTo(170, 208, 130, 210);
    ctx.quadraticCurveTo(90, 208, 86, 198);
    ctx.quadraticCurveTo(78, 156, 86, 112);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.bark;
    ctx.beginPath();
    ctx.moveTo(90, 116);
    ctx.quadraticCurveTo(130, 104, 170, 116);
    ctx.quadraticCurveTo(176, 156, 169, 194);
    ctx.quadraticCurveTo(166, 203, 130, 205);
    ctx.quadraticCurveTo(94, 203, 91, 194);
    ctx.quadraticCurveTo(84, 156, 90, 116);
    ctx.closePath();
    ctx.fill();

    const rnd = U.rng(911);
    for (let x = 94; x <= 166; x += 8) {
      U.line(ctx, x, 108, x + (rnd() > 0.5 ? 2 : -2), 206, rnd() > 0.5 ? C.barkDark : C.barkMid, 2);
    }
    for (let i = 0; i < 10; i++) {
      const x = 96 + rnd() * 70;
      const y = 118 + rnd() * 78;
      U.ellipseRows(ctx, x, y, 2 + rnd() * 3, 1.5 + rnd() * 2, 2, C.barkDark);
    }

    // cinghie diagonali
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(96, 116);
    ctx.lineTo(128, 150);
    ctx.moveTo(164, 116);
    ctx.lineTo(132, 150);
    ctx.stroke();
    ctx.strokeStyle = '#4a3020';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(96, 116);
    ctx.lineTo(128, 150);
    ctx.moveTo(164, 116);
    ctx.lineTo(132, 150);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      rivet(100 + i * 9, 124 + i * 9, 2);
      rivet(160 - i * 9, 124 + i * 9, 2);
    }

    // fascia orizzontale
    ctx.fillStyle = C.outline;
    ctx.fillRect(86, 150, 88, 12);
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(88, 151, 84, 8);
    ctx.fillStyle = C.steelDark;
    ctx.fillRect(88, 151, 84, 2);
    for (let i = 0; i < 5; i++) rivet(94 + i * 18, 154, 2);

    // piastre pettorali a scudo
    function pectoral(cx, cy) {
      const pts = [[-19, -22], [19, -22], [20, -4], [15, 14], [0, 22], [-15, 14], [-20, -4]];
      const draw = (s, fill) => {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = cx + pts[i][0] * s;
          const y = cy + pts[i][1] * s;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      draw(1.12, C.outline);
      draw(1.0, C.steel);
      U.line(ctx, cx - 15, cy - 16, cx + 14, cy - 16, C.steelLight, 3);
      U.line(ctx, cx - 15, cy + 10, cx + 12, cy + 13, C.steelDark, 3);
      rivet(cx - 14, cy - 14, 2);
      rivet(cx + 14, cy - 14, 2);
      rivet(cx, cy + 15, 2);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = C.rust;
      ctx.fillRect(cx - 14, cy - 2, 9, 4);
      ctx.fillRect(cx + 5, cy + 6, 10, 4);
      ctx.globalAlpha = 1;
    }
    pectoral(109, 130);
    pectoral(151, 130);

    // piastra ventre
    steelPlate(99, 164, 62, 30, 9, {});
    rivet(109, 174, 2);
    rivet(130, 174, 2);
    rivet(151, 174, 2);
    U.px(ctx, 112, 186, 2, 2, C.glow);
    U.px(ctx, 150, 186, 2, 2, C.glow);

    // spallacci aderenti
    pauldron(72, 120, -1);
    pauldron(188, 120, 1);

    /* ---------- testa / ceppo ---------- */
    // collo
    ctx.fillStyle = C.outline;
    ctx.fillRect(115, 88, 30, 26);
    ctx.fillStyle = C.bark;
    ctx.fillRect(118, 90, 24, 24);
    U.px(ctx, 125, 91, 2, 22, C.barkDark);
    U.px(ctx, 133, 92, 2, 20, C.barkLight);

    // ceppo
    const headPath = (grow, fill) => {
      ctx.beginPath();
      ctx.moveTo(98 - grow, 44);
      ctx.quadraticCurveTo(98 - grow, 32 - grow, 130, 32 - grow);
      ctx.quadraticCurveTo(162 + grow, 32 - grow, 162 + grow, 44);
      ctx.lineTo(162 + grow, 94);
      ctx.quadraticCurveTo(162 + grow, 104 + grow, 130, 104 + grow);
      ctx.quadraticCurveTo(98 - grow, 104 + grow, 98 - grow, 94);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    headPath(4, C.outline);
    headPath(0, C.bark);
    const hg = ctx.createLinearGradient(98, 0, 162, 0);
    hg.addColorStop(0, C.barkDark);
    hg.addColorStop(0.45, C.barkMid);
    hg.addColorStop(0.72, C.barkLight);
    hg.addColorStop(1, C.barkDark);
    headPath(0, hg);

    // taglio del tronco
    U.pixelEllipse(ctx, 130, 36, 33, 8, C.barkDark, 2);
    U.pixelEllipse(ctx, 130, 35, 30, 6, C.woodCut, 2);
    [24, 18, 12, 6].forEach((rx, i) => {
      ctx.strokeStyle = i % 2 ? C.woodRing : C.bark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(130, 35, rx, rx * 0.23, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    U.px(ctx, 112, 34, 5, 2, C.barkDark);

    // venature testa
    for (let x = 102; x <= 158; x += 8) {
      U.line(ctx, x, 44, x + (rnd() > 0.5 ? 2 : -2), 98, rnd() > 0.5 ? C.barkMid : C.barkDark, 2);
    }
    U.ellipseRows(ctx, 104, 82, 4, 5, 2, C.barkDark);
    U.ellipseRows(ctx, 157, 56, 3, 4, 2, C.barkDark);
    U.px(ctx, 144, 46, 10, 2, C.barkDark);
    U.px(ctx, 150, 48, 2, 8, C.barkDark);

    // occhi
    [112, 148].forEach((ex) => {
      U.pixelEllipse(ctx, ex, 66, 11, 13, C.outline, 2);
      U.pixelEllipse(ctx, ex, 66, 8, 10, '#2a1005', 2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, ex, 66, 12, C.glow, '#ff5a1f', 0.9);
      ctx.restore();
      U.pixelEllipse(ctx, ex, 66, 5, 7, C.glowLight, 2);
      U.px(ctx, ex - 2, 62, 4, 5, '#fff6d0');
    });

    // bocca jagged
    const mouth = [
      [110, 86], [116, 92], [113, 100], [121, 95], [126, 101],
      [130, 95], [134, 101], [139, 95], [144, 100], [149, 92], [151, 86], [143, 83], [117, 83]
    ];
    U.poly(ctx, mouth, C.outline);
    const inner = [
      [116, 88], [122, 92], [120, 97], [127, 94], [130, 98],
      [133, 94], [140, 97], [145, 92], [147, 88], [138, 86], [122, 86]
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 130, 92, 26, C.glow, '#ff5a1f', 0.32);
    ctx.restore();
    U.poly(ctx, inner, C.glow);
    U.px(ctx, 122, 89, 20, 3, C.glowLight);
    [124, 130, 136, 142].forEach((x) => U.px(ctx, x, 92, 2, 5, C.outline));
    U.px(ctx, 118, 94, 3, 2, C.woodRing);
    U.px(ctx, 140, 94, 3, 2, C.woodRing);

    // rune e muschio
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 130, 46, 34, C.rune, C.rune, 0.12);
    ctx.restore();
    U.px(ctx, 100, 48, 2, 6, C.rune);
    U.px(ctx, 98, 51, 3, 2, C.rune);
    U.px(ctx, 158, 50, 2, 5, C.rune);
    U.px(ctx, 156, 53, 3, 2, C.rune);
    U.ellipseRows(ctx, 101, 40, 13, 5, 2, '#3f5f33');
    U.ellipseRows(ctx, 161, 42, 10, 4, 2, '#3f5f33');
    U.px(ctx, 96, 39, 3, 2, '#79b35a');
    U.px(ctx, 158, 41, 3, 2, '#79b35a');
    for (let i = 0; i < 8; i++) {
      const a = rnd() * Math.PI * 2;
      const rr2 = 46 + rnd() * 44;
      U.px(ctx, 130 + Math.cos(a) * rr2, 60 + Math.sin(a) * rr2 * 0.8, 1, 1, C.rune);
    }

    // graffi e ruggine
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.line(ctx, 94, 176, 101, 190, C.rustLight, 1);
    U.line(ctx, 164, 180, 158, 194, C.rustLight, 1);
    ctx.restore();
  }



  /* ==========================================================
     SFONDI
     ========================================================== */
  function drawSky(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#100a22');
    g.addColorStop(0.28, '#241543');
    g.addColorStop(0.52, '#44265e');
    g.addColorStop(0.68, '#6f3a70');
    g.addColorStop(0.8, '#3a2b57');
    g.addColorStop(1, '#141d2c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    const r = U.rng(77);
    for (let i = 0; i < 9; i++) {
      const x = 80 + r() * 1120;
      const y = 80 + r() * 430;
      const rad = 90 + r() * 180;
      const col = i % 3 === 0 ? '#7a3fb0' : i % 3 === 1 ? '#c04a8a' : '#3fb0c0';
      U.radial(ctx, x, y, rad, col, col, 0.05 + r() * 0.05);
    }

    ctx.save();
    ctx.globalAlpha = 0.28;
    U.radial(ctx, 1058, 142, 74, '#d9c6ff', '#7a5ab0', 0.5);
    U.pixelEllipse(ctx, 1058, 142, 44, 44, '#cbb6f2', 2);
    U.px(ctx, 1042, 126, 9, 5, '#a994d8');
    U.px(ctx, 1068, 152, 12, 6, '#a994d8');
    U.px(ctx, 1052, 166, 7, 4, '#b9a5e6');
    ctx.strokeStyle = '#e3d5ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(1058, 142, 66, 18, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 160; i++) {
      const x = Math.floor(r() * 1280);
      const y = Math.floor(r() * 520);
      const s = r() > 0.92 ? 3 : r() > 0.7 ? 2 : 1;
      const c = r() > 0.75 ? '#a9f6ff' : r() > 0.5 ? '#ffd9f2' : '#ffffff';
      U.px(ctx, x, y, s, s, U.alpha(c, 0.35 + r() * 0.65));
    }
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(r() * 1280);
      const y = Math.floor(r() * 420);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.star(ctx, x, y, 4 + Math.floor(r() * 5), U.alpha(r() > 0.5 ? '#9ff6ff' : '#ffd9ff', 0.8));
      ctx.restore();
    }

    ctx.fillStyle = '#141c2a';
    for (let x = 0; x < 1280; x += 34) {
      const h = 30 + Math.sin(x * 0.013) * 18 + r() * 30;
      U.tri(ctx, x, 560, x + 30, 560 - h, x + 60, 560, '#141c2a');
    }
    const hg = ctx.createLinearGradient(0, 470, 0, 720);
    hg.addColorStop(0, 'rgba(120,60,120,0)');
    hg.addColorStop(0.6, 'rgba(180,90,140,0.12)');
    hg.addColorStop(1, 'rgba(20,30,42,0.7)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 470, 1280, 250);
  }

  function drawCity(ctx) {
    const r = U.rng(4021);
    const base = 356;
    let x = -20;
    while (x < 1300) {
      const w = 24 + r() * 54;
      const h = 30 + r() * 120;
      U.px(ctx, x, base - h, w, h, '#2b2147');
      if (r() > 0.7) U.px(ctx, x + w / 2 - 2, base - h - 18, 2, 18, '#2b2147');
      for (let wx = x + 5; wx < x + w - 6; wx += 8) {
        for (let wy = base - h + 7; wy < base - 8; wy += 10) {
          if (r() > 0.84) U.px(ctx, wx, wy, 2, 3, r() > 0.5 ? '#e8bd74' : '#6fe6ff');
        }
      }
      x += w + 5 + r() * 10;
    }
    x = -30;
    while (x < 1320) {
      const w = 30 + r() * 74;
      const h = 16 + r() * 90;
      U.px(ctx, x, base - h, w, h, '#251c3c');
      if (r() > 0.55) {
        U.px(ctx, x + w * 0.2, base - h - 14, w * 0.6, 14, '#251c3c');
        U.px(ctx, x + w * 0.5 - 2, base - h - 30, 3, 16, '#251c3c');
      }
      for (let wx = x + 6; wx < x + w - 7; wx += 10) {
        for (let wy = base - h + 8; wy < base - 6; wy += 12) {
          if (r() > 0.88) U.px(ctx, wx, wy, 2, 3, '#8ff0e0');
        }
      }
      x += w + 8 + r() * 14;
    }
    const fg = ctx.createLinearGradient(0, 240, 0, 360);
    fg.addColorStop(0, 'rgba(90,60,130,0)');
    fg.addColorStop(1, 'rgba(90,60,130,0.32)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 240, 1280, 120);
  }

  function drawForest(ctx) {
    const r = U.rng(6161);
    // tronchi lontani
    for (let i = 0; i < 16; i++) {
      const x = r() * 1280;
      const w = 16 + r() * 44;
      const h = 150 + r() * 230;
      U.px(ctx, x, 440 - h, w, h, '#171b26');
      U.px(ctx, x + w * 0.25, 440 - h, 3, h, '#10141d');
      for (let j = 0; j < 3; j++) {
        const cx = x + w / 2 + (r() * 80 - 40);
        const cy = 440 - h + r() * 38;
        U.pixelEllipse(ctx, cx, cy, 34 + r() * 36, 18 + r() * 16, '#14251e', 2);
        U.pixelEllipse(ctx, cx - 4, cy - 8, 24 + r() * 22, 10 + r() * 10, '#1b3227', 2);
      }
    }
    // cespugli/chiome vicine
    for (let i = 0; i < 34; i++) {
      const x = r() * 1280;
      const y = 300 + r() * 120;
      const rx = 34 + r() * 62;
      const ry = 18 + r() * 24;
      U.pixelEllipse(ctx, x, y, rx, ry, '#0e1d18', 2);
      U.pixelEllipse(ctx, x - 6, y - 8, rx * 0.62, ry * 0.55, '#142a20', 2);
      if (r() > 0.6) U.px(ctx, x + r() * rx - 12, y - ry * 0.5, 2, 2, '#3f7a4a');
    }
    // nebbia bosco
    const g = ctx.createLinearGradient(0, 300, 0, 460);
    g.addColorStop(0, 'rgba(46,84,70,0)');
    g.addColorStop(0.7, 'rgba(46,84,70,0.16)');
    g.addColorStop(1, 'rgba(18,32,26,0.5)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 300, 1280, 160);
  }

  function drawTowers(ctx) {
    const r = U.rng(88123);
    const base = 392;
    let x = -30;
    while (x < 1640) {
      const w = 34 + r() * 66;
      const h = 80 + r() * 220;
      U.px(ctx, x, base - h, w, h, '#1c1731');
      U.px(ctx, x + 4, base - h + 10, 2, h - 10, '#241d3d');
      U.px(ctx, x + w - 6, base - h + 10, 2, h - 10, '#241d3d');
      if (r() > 0.6) {
        U.tri(ctx, x + w / 2 - 10, base - h, x + w / 2, base - h - 30, x + w / 2 + 10, base - h, '#1c1731');
        U.px(ctx, x + w / 2 - 1, base - h - 44, 2, 16, '#1c1731');
      } else {
        U.px(ctx, x + 6, base - h - 10, w - 12, 10, '#1c1731');
      }
      for (let wy = base - h + 30; wy < base - 20; wy += 34) {
        if (r() > 0.58) U.px(ctx, x + w * 0.5 - 1, wy, 2, 12, r() > 0.6 ? '#5fe6ff' : '#a97bff');
      }
      for (let wx = x + 8; wx < x + w - 8; wx += 12) {
        if (r() > 0.84) U.px(ctx, wx, base - h + 18 + r() * 30, 2, 2, '#ffd27a');
      }
      x += w + 8 + r() * 16;
    }
    for (let i = 0; i < 4; i++) {
      const bx = 80 + r() * 1200;
      const by = 130 + r() * 210;
      U.px(ctx, bx, by, 90 + r() * 140, 4, '#241d3d');
      U.line(ctx, bx, by, bx + 30, by - 18, '#241d3d', 2);
      U.line(ctx, bx + 80, by, bx + 60, by - 24, '#241d3d', 2);
    }
  }

  function drawMist(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, 'rgba(160,120,200,0)');
    g.addColorStop(0.5, 'rgba(170,140,220,0.13)');
    g.addColorStop(1, 'rgba(160,120,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 180);
    const r = U.rng(41);
    for (let i = 0; i < 22; i++) {
      U.radial(ctx, r() * 1280, 40 + r() * 100, 30 + r() * 70, '#cbb6ff', '#cbb6ff', 0.04);
    }
  }

  function drawCanopy(ctx) {
    const r = U.rng(7331);
    for (let i = 0; i < 26; i++) {
      const x = r() * 1280;
      const y = r() * 34;
      const w = 50 + r() * 120;
      const h = 22 + r() * 36;
      U.pixelEllipse(ctx, x, y, w / 2, h / 2, '#0d1c16', 2);
      U.pixelEllipse(ctx, x, y - 6, w / 2.6, h / 2.6, '#12271c', 2);
    }
    for (let i = 0; i < 18; i++) {
      const x = 20 + r() * 1240;
      const len = 30 + r() * 90;
      U.line(ctx, x, 10, x + 6, len, '#1a3324', 2);
      for (let j = 0; j < 3; j++) {
        U.px(ctx, x + Math.sin(j) * 4 - 3, len * 0.4 + j * 18, 6, 3, '#294b32');
      }
    }
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, r() * 1280, 40 + r() * 90, 6, '#8ffce0', '#8ffce0', 0.7);
      ctx.restore();
    }
  }

  function drawTree(ctx) {
    const r = U.rng(5150);
    for (let i = 0; i < 22; i++) {
      const x = 40 + r() * 660;
      const y = 20 + r() * 180;
      U.pixelEllipse(ctx, x, y, 30 + r() * 55, 18 + r() * 30, '#0b1a14', 2);
    }
    U.poly(ctx, [[268, 720], [500, 720], [470, 360], [430, 150], [356, 150], [318, 360]], '#1a1228');
    U.poly(ctx, [[286, 720], [482, 720], [454, 366], [418, 168], [366, 168], [332, 366]], '#241a38');
    for (let i = 0; i < 60; i++) {
      const x = 300 + r() * 170;
      const y = 180 + r() * 520;
      U.px(ctx, x, y, 1 + Math.floor(r() * 2), 6 + r() * 26, r() > 0.5 ? '#170f22' : '#31254a');
    }
    U.poly(ctx, [[332, 300], [140, 200], [110, 220], [320, 340]], '#1a1228');
    U.poly(ctx, [[440, 260], [650, 140], [680, 170], [460, 310]], '#1a1228');
    U.poly(ctx, [[330, 480], [90, 420], [86, 448], [330, 520]], '#1a1228');
    U.line(ctx, 320, 315, 150, 216, '#2c2142', 2);
    U.line(ctx, 450, 275, 640, 160, '#2c2142', 2);
    for (let i = 0; i < 26; i++) {
      const x = 260 + r() * 240;
      const y = 180 + r() * 500;
      U.pixelEllipse(ctx, x, y, 5 + r() * 10, 2 + r() * 4, r() > 0.5 ? '#2b4a2d' : '#3f6b3c', 2);
    }
    for (let i = 0; i < 14; i++) {
      const x = 140 + r() * 500;
      const y = 150 + r() * 250;
      const len = 30 + r() * 100;
      U.line(ctx, x, y, x + (r() > 0.5 ? 8 : -8), y + len, '#2b4729', 2);
      U.px(ctx, x - 2, y + len * 0.5, 5, 3, '#3f6b3c');
    }
    [{ x: 250, y: 330 }, { x: 510, y: 260 }, { x: 368, y: 470 }].forEach((l) => {
      U.line(ctx, l.x, l.y - 40, l.x, l.y, '#3a2f24', 2);
      U.px(ctx, l.x - 6, l.y, 13, 16, '#2a241c');
      U.px(ctx, l.x - 4, l.y + 3, 9, 10, '#ffd27a');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, l.x, l.y + 8, 26, '#ffcf70', '#ff8a3d', 0.4);
      ctx.restore();
    });
    for (let i = 0; i < 18; i++) {
      U.pixelEllipse(ctx, 40 + r() * 660, r() * 80, 24 + r() * 40, 10 + r() * 18, '#08150f', 2);
    }
  }

  function drawIsland(ctx) {
    const r = U.rng(606);
    U.poly(ctx, [[10, 60], [80, 32], [280, 32], [350, 66], [300, 104], [220, 150], [140, 140], [60, 100]], '#1a1428');
    U.poly(ctx, [[18, 58], [90, 38], [272, 38], [338, 64], [288, 92], [212, 126], [150, 118], [72, 90]], '#2b2340');
    U.pixelEllipse(ctx, 170, 38, 150, 14, '#31562f', 2);
    U.pixelEllipse(ctx, 160, 34, 132, 8, '#4f8243', 2);
    for (let i = 0; i < 26; i++) {
      U.px(ctx, 40 + r() * 280, 28 + r() * 12, 2, 3 + r() * 5, '#6fbf58');
    }
    U.px(ctx, 120, 2, 10, 34, '#3a3448');
    U.px(ctx, 170, 2, 10, 34, '#3a3448');
    U.px(ctx, 115, -2, 70, 8, '#3a3448');
    U.px(ctx, 142, 8, 10, 20, '#211d2e');
    for (let i = 0; i < 12; i++) {
      const x = 40 + r() * 280;
      U.line(ctx, x, 40, x + (r() > 0.5 ? 5 : -5), 60 + r() * 70, '#1e3a26', 2);
    }
    U.radial(ctx, 260, 22, 20, '#6ff3ff', '#2a8aa8', 0.4);
    U.tri(ctx, 260, 6, 251, 24, 269, 24, '#6ff3ff');
    U.tri(ctx, 260, 8, 255, 22, 260, 22, '#c9ffff');
  }

  function drawGear(ctx, wood) {
    const c = 55;
    const teeth = 10;
    const dark = wood ? '#1b120d' : '#171b22';
    const mid = wood ? '#5c4130' : '#56606e';
    const light = wood ? '#8a6546' : '#7d8899';
    ctx.save();
    ctx.translate(c, c);
    for (let i = 0; i < teeth; i++) {
      ctx.save();
      ctx.rotate((i / teeth) * Math.PI * 2);
      ctx.fillStyle = dark;
      ctx.fillRect(-8, -53, 16, 16);
      ctx.fillStyle = mid;
      ctx.fillRect(-6, -51, 12, 12);
      ctx.restore();
    }
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(-4, -4, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.arc(-2, -2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * Math.PI * 2);
      ctx.fillRect(-3, -28, 6, 22);
      ctx.restore();
    }
    ctx.fillStyle = wood ? '#241710' : '#1b2028';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (wood) {
      U.px(ctx, 28, 18, 12, 5, '#4a6b3a');
      U.px(ctx, 74, 80, 16, 5, '#3f5f33');
      U.px(ctx, 58, 14, 7, 4, '#79b35a');
    }
  }

  function drawFern(ctx) {
    const r = U.rng(91);
    for (let i = 0; i < 7; i++) {
      const bx = 36;
      const by = 56;
      const a = -Math.PI / 2 + (i - 3) * 0.3;
      const len = 30 + r() * 22;
      const tx = bx + Math.cos(a) * len;
      const ty = by + Math.sin(a) * len;
      U.line(ctx, bx, by, tx, ty, '#1d3a26', 2);
      for (let j = 0.3; j < 1; j += 0.22) {
        const px = bx + (tx - bx) * j;
        const py = by + (ty - by) * j;
        U.line(ctx, px, py, px + Math.cos(a + 0.9) * 9, py + Math.sin(a + 0.9) * 9, '#2f5c38', 2);
        U.line(ctx, px, py, px + Math.cos(a - 0.9) * 9, py + Math.sin(a - 0.9) * 9, '#264a2e', 2);
      }
    }
  }

  function drawMushroom(ctx) {
    U.px(ctx, 11, 18, 6, 14, '#c9d8e2');
    U.px(ctx, 12, 18, 3, 14, '#eef7ff');
    U.pixelEllipse(ctx, 14, 16, 12, 7, '#0c2a32', 2);
    U.pixelEllipse(ctx, 14, 15, 10, 6, '#3fd0c9', 2);
    U.pixelEllipse(ctx, 11, 13, 4, 2, '#a9fff4', 2);
    U.px(ctx, 6, 16, 2, 2, '#c9fff9');
    U.px(ctx, 19, 17, 2, 2, '#c9fff9');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 14, 18, 22, '#6ff3d4', '#3fd0c9', 0.25);
    ctx.restore();
  }

  function drawLantern(ctx) {
    U.px(ctx, 13, 30, 4, 34, '#241b32');
    U.px(ctx, 6, 26, 18, 5, '#3a2f48');
    U.px(ctx, 8, 31, 14, 18, '#17121f');
    U.px(ctx, 10, 33, 10, 13, '#ffd27a');
    U.px(ctx, 12, 35, 6, 9, '#fff1b8');
    U.px(ctx, 8, 49, 14, 4, '#3a2f48');
    U.px(ctx, 11, 54, 8, 3, '#241b32');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 15, 40, 34, '#ffcf70', '#ff8a3d', 0.35);
    ctx.restore();
  }

  function drawVine(ctx) {
    const r = U.rng(55);
    U.line(ctx, 9, 0, 9, 64, '#27442c', 2);
    for (let i = 0; i < 7; i++) {
      const y = 6 + i * 8;
      const left = r() > 0.5;
      U.pixelEllipse(ctx, left ? 5 : 13, y, 4, 2, '#3f6b3c', 2);
      if (r() > 0.5) U.px(ctx, left ? 2 : 15, y, 2, 2, '#6fbf58');
    }
  }

  function drawGrass(ctx) {
    const r = U.rng(66);
    for (let i = 0; i < 14; i++) {
      const x = 4 + r() * 36;
      const h = 6 + r() * 14;
      U.line(ctx, x, 22, x + (r() > 0.5 ? 4 : -4), 22 - h, r() > 0.5 ? '#3f7a3a' : '#5a9c4a', 2);
    }
  }

  function drawRock(ctx) {
    U.pixelEllipse(ctx, 28, 20, 22, 9, '#10141d', 2);
    U.pixelEllipse(ctx, 28, 19, 19, 8, '#39404e', 2);
    U.pixelEllipse(ctx, 21, 17, 7, 3, '#56606e', 2);
    U.pixelEllipse(ctx, 26, 12, 8, 2, '#3f5f33', 2);
    U.px(ctx, 15, 20, 4, 3, '#5c9c4a');
  }

  /* ==========================================================
     TILESET
     ========================================================== */
  function drawTileset(ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(i * 32, 0);
      if (i === 1 || i === 2) drawGroundTop(ctx, i === 2 ? 12 : 4);
      if (i === 3 || i === 4) drawGroundFill(ctx, i === 4 ? 22 : 8);
      if (i === 5 || i === 6) drawPlatform(ctx, i === 6 ? 19 : 7);
      if (i === 7) drawStone(ctx);
      ctx.restore();
    }
  }

  function drawGroundTop(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#20150d');
    // venature e granelli del legno
    for (let i = 0; i < 22; i++) {
      U.px(ctx, r() * 32, 8 + r() * 23, 1, 1, r() > 0.5 ? '#2e2014' : '#150d08');
    }
    // assi larghe
    [7, 19].forEach((y) => {
      U.px(ctx, 0, y, 32, 2, '#130c07');
      U.px(ctx, 0, y + 2, 32, 1, '#3a2b1b');
    });
    U.px(ctx, 9, 7, 1, 12, '#130c07');
    U.px(ctx, 10, 8, 1, 10, '#2c1e13');
    U.px(ctx, 24, 19, 1, 13, '#130c07');
    U.px(ctx, 23, 20, 1, 11, '#2c1e13');
    // nodi
    U.px(ctx, 18, 12, 3, 2, '#0f0905');
    U.px(ctx, 19, 12, 1, 1, '#3a2b1b');
    U.px(ctx, 5, 24, 2, 2, '#0f0905');
    // muschio
    U.px(ctx, 0, 0, 32, 8, '#2b4f2c');
    U.px(ctx, 0, 0, 32, 4, '#4f8243');
    U.px(ctx, 0, 0, 32, 2, '#6fbf58');
    for (let x = 0; x < 32; x += 2) {
      if (r() > 0.35) U.px(ctx, x, 4 + r() * 4, 2, 2, '#3f6b3c');
      if (r() > 0.58) {
        const h = 2 + r() * 7;
        U.px(ctx, x, 7, 2, h, r() > 0.5 ? '#31562f' : '#26452a');
      }
    }
    for (let i = 0; i < 6; i++) {
      U.px(ctx, r() * 32, -1, 1, 2 + r() * 4, '#7dd45e');
    }
  }

  function drawGroundFill(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#1a110b');
    // grana
    for (let i = 0; i < 26; i++) {
      U.px(ctx, r() * 32, r() * 32, 1, 1, r() > 0.55 ? '#2e2014' : '#120b07');
    }
    // assi / strati
    [0, 11, 22].forEach((y) => {
      U.px(ctx, 0, y, 32, 2, '#120b07');
      U.px(ctx, 0, y + 2, 32, 1, '#2c2014');
      const joint = 4 + Math.floor(r() * 23);
      U.px(ctx, joint, y + 2, 1, 8, '#100905');
      U.px(ctx, joint + 1, y + 3, 1, 6, '#332416');
    });
    // radici e crepe
    const rootX = 3 + r() * 26;
    U.line(ctx, rootX, 0, rootX + (r() > 0.5 ? 5 : -5), 12 + r() * 12, '#2b1c12', 1);
    U.cracks(ctx, 2, 8, 28, 24, seed + 4, '#0e0804', 2);
    // muschio che stilla dall'alto
    for (let i = 0; i < 4; i++) {
      U.px(ctx, r() * 32, 0, 2, 3 + r() * 8, r() > 0.5 ? '#31562f' : '#26452a');
    }
    // sassolini
    U.px(ctx, 12, 13, 3, 3, '#0e0906');
    U.px(ctx, 23, 27, 2, 2, '#3a2b1b');
  }

  function drawPlatform(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#24180f');
    U.px(ctx, 0, 0, 32, 5, '#4f8243');
    U.px(ctx, 0, 0, 32, 2, '#6fbf58');
    for (let x = 0; x < 32; x += 3) {
      if (r() > 0.55) U.px(ctx, x, 4 + r() * 4, 2, 2, '#31562f');
    }
    U.px(ctx, 0, 7, 32, 3, '#5c4128');
    U.px(ctx, 0, 10, 32, 12, '#3a2a1a');
    U.px(ctx, 0, 22, 32, 4, '#24180f');
    U.px(ctx, 0, 26, 32, 6, '#150d08');
    for (let x = 0; x < 32; x += 11) {
      U.px(ctx, x, 11, 1, 11, '#24180f');
      U.px(ctx, x + 5, 14, 2, 2, '#7a5a38');
    }
    U.px(ctx, 15, 17, 2, 2, '#7a5a38');
    U.px(ctx, 4, 28, 4, 2, '#3a2a1a');
    U.px(ctx, 24, 28, 4, 2, '#3a2a1a');
    for (let i = 0; i < 3; i++) {
      U.px(ctx, r() * 32, 5, 2, 2 + r() * 6, '#31562f');
    }
  }

  function drawStone(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#24203a');
    U.px(ctx, 0, 0, 32, 2, '#3a3452');
    for (let y = 0; y < 32; y += 10) {
      for (let x = (y / 10) % 2 ? -6 : 0; x < 32; x += 16) {
        U.px(ctx, x + 2, y + 3, 12, 6, '#2e2948');
        U.px(ctx, x + 3, y + 3, 10, 1, '#413a5c');
      }
    }
  }

  /* ==========================================================
     OGGETTI
     ========================================================== */
  function drawCrystal(ctx, big) {
    const w = big ? 32 : 18;
    const h = big ? 44 : 28;
    const cx = w / 2;
    const top = 2;
    const mid = big ? 30 : 20;
    const bot = h - 3;
    U.radial(ctx, cx, h / 2, big ? 28 : 18, '#8ffcff', '#2a8aa8', 0.35);
    U.poly(ctx, [[cx, top], [w - 3, mid], [cx, bot], [3, mid]], '#0a2a3a');
    U.poly(ctx, [[cx, top + 3], [w - 5, mid], [cx, bot - 4], [5, mid]], '#38d6ef');
    U.poly(ctx, [[cx, top + 3], [cx, mid + 2], [5, mid]], '#7ff5ff');
    U.poly(ctx, [[cx, top + 3], [w - 5, mid], [cx, mid + 2]], '#1c9cc4');
    U.poly(ctx, [[cx, mid + 2], [w - 6, mid + 1], [cx, bot - 4]], '#25b6d8');
    U.poly(ctx, [[cx, mid + 2], [cx, bot - 4], [6, mid + 1]], '#affbff');
    U.px(ctx, cx - 2, top + 7, 2, big ? 9 : 5, '#e8ffff');
    U.px(ctx, 4, mid - 2, 3, 2, '#bffcff');
  }

  function drawPortal(ctx) {
    U.pixelEllipse(ctx, 75, 102, 62, 94, '#100a20', 2);
    U.pixelEllipse(ctx, 75, 102, 58, 90, '#241844', 2);
    const g = ctx.createRadialGradient(75, 100, 8, 75, 100, 70);
    g.addColorStop(0, '#06030f');
    g.addColorStop(0.55, '#1a0b33');
    g.addColorStop(1, '#3b1a66');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(75, 100, 53, 84, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i % 2 ? '#7dffd8' : '#c08bff';
      ctx.globalAlpha = 0.55 - i * 0.07;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(75, 100, 18 + i * 8, 26 + i * 11, i * 0.3, 0.2, Math.PI * 1.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const x = 75 + Math.cos(a) * 57;
      const y = 102 + Math.sin(a) * 89;
      U.px(ctx, x, y, 3, 3, i % 3 === 0 ? '#7dffd8' : '#c08bff');
    }
    [0, 1, 2, 3].forEach((i) => {
      const y = 44 + i * 38;
      U.px(ctx, 8, y, 3, 10, '#6ff3ff');
      U.px(ctx, 6, y + 3, 7, 3, '#6ff3ff');
      U.px(ctx, 139, y, 3, 10, '#c08bff');
      U.px(ctx, 137, y + 3, 7, 3, '#c08bff');
    });
    const r = U.rng(30);
    for (let i = 0; i < 26; i++) {
      U.px(ctx, 18 + r() * 114, 12 + r() * 176, 2, 2, r() > 0.5 ? '#d9ffff' : '#e3c6ff');
    }
  }

  function drawPortalRing(ctx) {
    ctx.translate(80, 105);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * Math.PI * 2);
      ctx.strokeStyle = i % 2 ? '#7dffd8' : '#c08bff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 92, 0, 0.15, 0.85);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      U.px(ctx, Math.cos(a) * 66, Math.sin(a) * 96, 4, 4, '#d9ffff');
    }
  }

  function drawCheckpoint(ctx, on) {
    U.px(ctx, 16, 34, 5, 36, '#2a2030');
    U.px(ctx, 8, 28, 21, 5, '#433450');
    U.px(ctx, 10, 33, 17, 20, '#120d1a');
    U.px(ctx, 12, 35, 13, 16, on ? '#6ff3d4' : '#41505a');
    if (on) {
      U.px(ctx, 14, 37, 9, 12, '#d9fff4');
      U.px(ctx, 17, 39, 3, 8, '#ffffff');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, 18, 42, 34, '#7dffd8', '#2a8aa8', 0.5);
      ctx.restore();
      U.px(ctx, 8, 22, 3, 3, '#7dffd8');
      U.px(ctx, 28, 18, 2, 2, '#7dffd8');
    } else {
      U.px(ctx, 14, 37, 9, 4, '#202a30');
    }
    U.px(ctx, 12, 58, 13, 3, '#2a2030');
    U.px(ctx, 6, 61, 25, 4, '#17111f');
  }

  function drawCrate(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#1a1009');
    U.px(ctx, 2, 2, 28, 28, '#3a2a1a');
    U.px(ctx, 2, 2, 28, 4, '#4c3925');
    U.px(ctx, 4, 5, 24, 2, '#5c4128');
    U.px(ctx, 2, 2, 5, 5, '#56606e');
    U.px(ctx, 25, 2, 5, 5, '#56606e');
    U.px(ctx, 2, 25, 5, 5, '#56606e');
    U.px(ctx, 25, 25, 5, 5, '#56606e');
    U.line(ctx, 8, 8, 14, 18, '#6ff3ff', 2);
    U.line(ctx, 14, 18, 12, 26, '#49d8ff', 2);
    U.line(ctx, 20, 6, 22, 14, '#6ff3ff', 2);
    U.line(ctx, 22, 14, 28, 19, '#49d8ff', 2);
    U.px(ctx, 15, 20, 2, 2, '#d9ffff');
    U.px(ctx, 6, 16, 3, 3, '#56606e');
    U.px(ctx, 23, 24, 3, 3, '#56606e');
  }

  function drawBramble(ctx) {
    const r = U.rng(707);
    U.px(ctx, 0, 0, 32, 64, '#120a1c');
    for (let i = 0; i < 8; i++) {
      const x = 4 + r() * 24;
      U.line(ctx, x, 0, x + (r() > 0.5 ? 6 : -6), 64, r() > 0.5 ? '#2d1240' : '#1d0b2b', 3);
    }
    for (let i = 0; i < 12; i++) {
      const x = r() * 32;
      const y = r() * 64;
      U.px(ctx, x, y, 3, 3, '#3f1b57');
      U.px(ctx, x + 1, y - 2, 2, 2, '#7a2b9a');
    }
    for (let i = 0; i < 9; i++) {
      const x = 2 + r() * 28;
      const y = 4 + r() * 56;
      const dir = r() > 0.5 ? 1 : -1;
      U.tri(ctx, x, y, x + dir * 8, y - 4, x, y + 4, '#0d0514');
      U.tri(ctx, x + dir, y, x + dir * 6, y - 2, x + dir, y + 2, '#b34bd6');
    }
    for (let i = 0; i < 5; i++) {
      U.px(ctx, r() * 32, r() * 64, 2, 2, '#df7bff');
    }
  }

  function drawMagwall(ctx) {
    U.px(ctx, 0, 0, 32, 64, '#0a1420');
    U.px(ctx, 3, 0, 26, 64, '#243848');
    U.px(ctx, 3, 0, 26, 4, '#3d5b70');
    for (let y = 8; y < 64; y += 16) {
      U.px(ctx, 5, y, 22, 10, '#1a2a36');
      U.px(ctx, 7, y + 2, 18, 2, '#365064');
      U.px(ctx, 9, y + 6, 14, 2, '#2c4658');
      U.px(ctx, 14, y + 3, 4, 4, '#6ff3ff');
      U.px(ctx, 15, y + 4, 2, 2, '#d9ffff');
    }
    U.px(ctx, 0, 30, 4, 8, '#6ff3ff');
    U.px(ctx, 28, 30, 4, 8, '#6ff3ff');
    U.px(ctx, 0, 0, 3, 64, '#5b3f7a');
    U.px(ctx, 29, 0, 3, 64, '#5b3f7a');
  }

  function drawStonewall(ctx) {
    U.px(ctx, 0, 0, 32, 64, '#101018');
    for (let y = 0; y < 64; y += 16) {
      for (let x = (y / 16) % 2 ? -8 : 0; x < 32; x += 16) {
        U.px(ctx, x + 2, y + 2, 13, 12, '#2c2a3e');
        U.px(ctx, x + 3, y + 3, 11, 2, '#413e5a');
      }
    }
    U.line(ctx, 6, 8, 12, 22, '#6ff3ff', 2);
    U.line(ctx, 20, 30, 26, 46, '#6ff3ff', 2);
    U.px(ctx, 4, 0, 2, 64, '#3a3550');
    U.px(ctx, 26, 0, 2, 64, '#3a3550');
    U.pixelEllipse(ctx, 16, 56, 6, 3, '#4a6b3a', 2);
  }

  function drawSwitch(ctx) {
    U.px(ctx, 2, 16, 60, 10, '#0d1016');
    U.px(ctx, 4, 14, 56, 8, '#38424e');
    U.px(ctx, 6, 13, 52, 3, '#6d7b8a');
    U.px(ctx, 10, 8, 6, 5, '#4a5563');
    U.px(ctx, 48, 8, 6, 5, '#4a5563');
    U.px(ctx, 26, 9, 12, 5, '#ff8a3d');
    U.px(ctx, 28, 10, 8, 2, '#ffd166');
    U.px(ctx, 4, 23, 56, 3, '#0a0d12');
  }

  function drawLever(ctx) {
    U.px(ctx, 8, 30, 16, 24, '#1a1410');
    U.px(ctx, 10, 30, 12, 20, '#3a2f24');
    U.px(ctx, 12, 46, 8, 10, '#20242a');
    U.px(ctx, 13, 47, 6, 8, '#4a5563');
    U.line(ctx, 16, 34, 22, 12, '#8a6546', 3);
    U.pixelEllipse(ctx, 23, 10, 5, 5, '#ff5f6d', 2);
    U.px(ctx, 22, 9, 2, 2, '#ffd1d6');
    U.px(ctx, 4, 54, 24, 3, '#0d1016');
  }

  function drawSpikes(ctx) {
    U.px(ctx, 0, 24, 32, 8, '#0d1016');
    U.px(ctx, 0, 22, 32, 3, '#38424e');
    for (let i = 0; i < 2; i++) {
      const x = 2 + i * 15;
      U.tri(ctx, x, 24, x + 7, 2, x + 14, 24, '#0d1016');
      U.tri(ctx, x + 2, 24, x + 7, 5, x + 12, 24, '#7d8a99');
      U.tri(ctx, x + 4, 22, x + 7, 8, x + 10, 22, '#c3d0dd');
    }
    U.px(ctx, 4, 26, 4, 2, '#59616e');
    U.px(ctx, 22, 26, 4, 2, '#59616e');
  }

  function drawShadow(ctx) {
    const g = ctx.createRadialGradient(32, 9, 2, 32, 9, 32);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(32, 9);
    ctx.scale(1, 0.3);
    ctx.translate(-32, -9);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(32, 9, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGlow(ctx) {
    U.radial(ctx, 64, 64, 62, '#ffffff', '#ffffff', 0.9);
  }

  function drawVortex(ctx) {
    const cy = 75;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, cy, 210, cy);
    g.addColorStop(0, 'rgba(140,250,255,0.34)');
    g.addColorStop(0.5, 'rgba(140,150,255,0.12)');
    g.addColorStop(1, 'rgba(200,120,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(6, cy - 12);
    ctx.quadraticCurveTo(100, cy - 70, 206, cy - 58);
    ctx.quadraticCurveTo(216, cy, 206, cy + 58);
    ctx.quadraticCurveTo(100, cy + 70, 6, cy + 12);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 20; i++) {
      const rad = 20 + i * 9;
      const a0 = -0.62 + Math.sin(i * 0.9) * 0.05;
      const a1 = 0.62 + Math.cos(i * 0.7) * 0.05;
      const col = i < 8 ? '#9ffcff' : i < 14 ? '#9b8bff' : '#e08bff';
      ctx.strokeStyle = U.alpha(col, 0.55 - i * 0.018);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(3, cy, rad, a0, a1);
      ctx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = k % 2 ? 'rgba(200,150,255,0.35)' : 'rgba(160,250,255,0.4)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let t = 0; t <= 1; t += 0.02) {
        const x = 6 + t * 202;
        const y = cy + Math.sin(t * 7 + k * 1.5) * (8 + t * 46) * (k % 2 ? 1 : -1);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,255,255,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(4, cy, 6, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    const r = U.rng(18);
    for (let i = 0; i < 50; i++) {
      const x = 18 + r() * 184;
      const spread = 8 + (x / 210) * 50;
      const y = cy + (r() * 2 - 1) * spread;
      U.px(ctx, x, y, 2, 2, U.alpha(r() > 0.5 ? '#d9ffff' : '#e3b6ff', 0.7));
    }
    ctx.restore();
  }

  function drawRing(ctx) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(80, 80, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(80, 80, 56, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawSparkle(ctx) {
    U.radial(ctx, 8, 8, 8, '#ffffff', '#aef7ff', 0.8);
    U.px(ctx, 7, 0, 2, 16, '#ffffff');
    U.px(ctx, 0, 7, 16, 2, '#ffffff');
    U.px(ctx, 6, 5, 4, 6, '#eaffff');
  }

  function drawBubble(ctx) {
    ctx.strokeStyle = 'rgba(220,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, 6, 4, 0, Math.PI * 2);
    ctx.stroke();
    U.px(ctx, 4, 3, 2, 2, 'rgba(255,255,255,0.9)');
  }

  function drawLeaf(ctx) {
    U.pixelEllipse(ctx, 5, 4, 5, 2, '#3f7a3a', 2);
    U.px(ctx, 0, 4, 6, 1, '#2b572c');
    U.line(ctx, 1, 5, 8, 3, '#6fbf58', 1);
  }

  function drawFireball(ctx) {
    U.radial(ctx, 11, 11, 11, '#fff6c4', '#ff7a3c', 0.9);
    U.pixelEllipse(ctx, 11, 11, 6, 6, '#ff9d3d', 2);
    U.pixelEllipse(ctx, 11, 11, 4, 4, '#ffe28a', 2);
    U.px(ctx, 8, 5, 3, 3, '#fff6c4');
  }

  function drawBladeProj(ctx) {
    U.poly(ctx, [[17, 3], [27, 17], [17, 31], [7, 17]], '#0b1a20');
    U.poly(ctx, [[17, 6], [24, 17], [17, 28], [10, 17]], '#a9c6cf');
    U.poly(ctx, [[17, 9], [21, 17], [17, 25], [13, 17]], '#e9f7fb');
    U.px(ctx, 16, 14, 2, 6, '#54707e');
    U.radial(ctx, 17, 17, 16, '#7dffd8', '#1c6f6b', 0.25);
  }

  function drawVoidbolt(ctx) {
    U.radial(ctx, 13, 13, 13, '#e3b6ff', '#7a3fc0', 0.8);
    U.pixelEllipse(ctx, 13, 13, 7, 7, '#2a1442', 2);
    U.pixelEllipse(ctx, 13, 13, 4, 4, '#c08bff', 2);
    U.px(ctx, 17, 9, 4, 4, '#f2e6ff');
    U.tri(ctx, 13, 0, 9, 8, 17, 8, '#d9b8ff');
  }

  function drawSeed(ctx) {
    U.radial(ctx, 10, 10, 12, '#ffb347', '#7d1e33', 0.5);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      U.tri(ctx, 10 + Math.cos(a) * 4, 10 + Math.sin(a) * 4, 10 + Math.cos(a) * 10, 10 + Math.sin(a) * 10, 10 + Math.cos(a + 0.4) * 6, 10 + Math.sin(a + 0.4) * 6, '#160a06');
    }
    U.pixelEllipse(ctx, 10, 10, 5, 5, '#2a1418', 2);
    U.pixelEllipse(ctx, 10, 10, 3, 3, '#ff8a3d', 2);
    U.px(ctx, 9, 8, 2, 2, '#ffe28a');
  }

  function drawWarning(ctx) {
    ctx.strokeStyle = 'rgba(255,95,140,0.9)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(40, 40, 32, a, a + 0.4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,95,140,0.12)';
    ctx.beginPath();
    ctx.arc(40, 40, 30, 0, Math.PI * 2);
    ctx.fill();
    U.px(ctx, 37, 24, 6, 18, '#ff8aa8');
    U.px(ctx, 37, 46, 6, 6, '#ff8aa8');
  }

  function drawRootSpike(ctx) {
    U.poly(ctx, [[23, 2], [38, 42], [30, 68], [16, 68], [8, 42]], '#160b07');
    U.poly(ctx, [[23, 8], [34, 44], [27, 64], [19, 64], [12, 44]], '#4a3328');
    U.line(ctx, 23, 16, 21, 48, '#2a1a10', 2);
    U.px(ctx, 20, 52, 3, 3, '#ff8a3d');
    U.px(ctx, 25, 36, 2, 2, '#ffb347');
    U.px(ctx, 17, 44, 2, 2, '#7a5a38');
  }

  function drawShieldOrb(ctx) {
    U.radial(ctx, 18, 18, 17, '#c08bff', '#5a2a86', 0.6);
    U.pixelEllipse(ctx, 18, 18, 11, 11, '#0d071a', 2);
    U.pixelEllipse(ctx, 18, 18, 8, 8, '#3a1a63', 2);
    U.pixelEllipse(ctx, 18, 18, 4, 4, '#c08bff', 2);
    U.px(ctx, 16, 15, 3, 3, '#f2e6ff');
    ctx.strokeStyle = 'rgba(125,255,216,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(18, 18, 14, 0.3, 2.2);
    ctx.stroke();
  }

  /* ==========================================================
     WORLD 2 — CRYSTAL CAVERNS
     ========================================================== */
  const CRY = {
    outline: '#070a14',
    dark: '#0c1624',
    mid: '#1a2f44',
    light: '#2f6f86',
    cyan: '#6ff3ff',
    cyan2: '#bffcff',
    violet: '#a86bff',
    violet2: '#e3b6ff',
    magenta: '#d96bff',
    glow: '#7dffd8'
  };

  function crystalShard(ctx, x, y, w, h, c1, c2, c3) {
    U.poly(ctx, [[x, y], [x + w * 0.5, y - h], [x + w, y], [x + w * 0.5, y + h * 0.8]], CRY.outline);
    U.poly(ctx, [[x + 2, y], [x + w * 0.5, y - h + 3], [x + w - 2, y], [x + w * 0.5, y + h * 0.62]], c1);
    U.poly(ctx, [[x + 2, y], [x + w * 0.5, y - h + 3], [x + w * 0.5, y + 3]], c2);
    U.poly(ctx, [[x + w * 0.5, y + 3], [x + w - 2, y], [x + w * 0.5, y + h * 0.62]], c3);
    U.px(ctx, x + w * 0.5 - 2, y - h + 7, 2, Math.max(3, h * 0.35), '#ffffff');
  }

  function drawCrystalSky(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#08121f');
    g.addColorStop(0.24, '#102a3e');
    g.addColorStop(0.5, '#1b3a50');
    g.addColorStop(0.7, '#2d2450');
    g.addColorStop(0.88, '#101a2a');
    g.addColorStop(1, '#080e18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    U.radial(ctx, 930, 250, 260, '#d96bff', '#7a3fb0', 0.13);
    U.radial(ctx, 280, 430, 300, '#3fd0c9', '#2f6f86', 0.14);
    U.radial(ctx, 680, 600, 340, '#7dffd8', '#2a8aa8', 0.08);

    // soffitto
    const cg = ctx.createLinearGradient(0, 0, 0, 250);
    cg.addColorStop(0, 'rgba(3,6,12,0.94)');
    cg.addColorStop(0.7, 'rgba(3,6,12,0.32)');
    cg.addColorStop(1, 'rgba(3,6,12,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, 1280, 250);

    const r = U.rng(9917);

    // parete rocciosa lontana che dà profondità
    const baseY = 520;
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, baseY + 20);
    for (let x = 0; x <= 1280; x += 28) {
      const y = baseY - 20 - Math.sin(x * 0.011) * 26 - r() * 40;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fillStyle = '#0b1a2b';
    ctx.fill();
    // facce della parete
    for (let i = 0; i < 42; i++) {
      const x = r() * 1280;
      const y = baseY + 15 + r() * 160;
      const w = 18 + r() * 55;
      const h = 8 + r() * 35;
      U.poly(ctx, [[x, y], [x + w * 0.5, y - h], [x + w, y + 3]], r() > 0.5 ? '#12283c' : '#152f44');
      if (r() > 0.75) U.line(ctx, x + 4, y, x + w * 0.4, y - h * 0.6, 'rgba(111,243,255,0.18)', 1);
    }

    // guglie lontane, basse e sfaccettate (non devono dominare la scena)
    for (let i = 0; i < 6; i++) {
      const x = r() * 1280;
      const h = 50 + r() * 130;
      const w = 40 + r() * 75;
      const y = baseY - h;
      U.poly(ctx, [[x, y], [x + w * 0.5, y - 22], [x + w, y]], '#1a3a52');
      U.poly(ctx, [[x + w * 0.5, y - 22], [x + w * 0.5, y + h * 0.6], [x + w, y]], '#24536d');
      U.poly(ctx, [[x, y], [x + w * 0.5, y - 22], [x + w * 0.5, y + h * 0.6]], '#153247');
      U.line(ctx, x + w * 0.5, y - 18, x + w * 0.5, y + 24, 'rgba(191,252,255,0.3)', 1);
      U.px(ctx, x + w * 0.5 - 1, y - 22, 3, 3, U.alpha(CRY.cyan, 0.75));
    }

    // stalattiti con punte luminose
    for (let i = 0; i < 20; i++) {
      const x = r() * 1280;
      const w = 14 + r() * 42;
      const h = 26 + r() * 110;
      U.poly(ctx, [[x, 0], [x + w * 0.5, h], [x + w, 0]], 'rgba(5,10,18,0.8)');
      U.poly(ctx, [[x + w * 0.5, h], [x + w * 0.5, h * 0.35], [x + w, 0]], 'rgba(20,44,62,0.4)');
      U.px(ctx, x + w * 0.5 - 1, h - 3, 2, 2, U.alpha(CRY.cyan, 0.8));
    }

    // minerali e cristalli incastonati
    for (let i = 0; i < 80; i++) {
      const x = r() * 1280;
      const y = 80 + r() * 500;
      const c = r() > 0.55 ? CRY.cyan : r() > 0.5 ? CRY.violet : CRY.cyan2;
      U.px(ctx, x, y, r() > 0.9 ? 3 : r() > 0.5 ? 2 : 1, r() > 0.9 ? 3 : r() > 0.5 ? 2 : 1, U.alpha(c, 0.18 + r() * 0.55));
    }
    for (let i = 0; i < 12; i++) {
      const x = 40 + r() * 1200;
      const y = 220 + r() * 300;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, x, y, 38, r() > 0.5 ? CRY.cyan : CRY.violet, CRY.violet, 0.12);
      ctx.restore();
      crystalShard(ctx, x, y, 10 + r() * 8, 14 + r() * 16, '#1d3f54', CRY.cyan, CRY.violet);
    }
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.star(ctx, r() * 1280, 60 + r() * 430, 2 + Math.floor(r() * 4), U.alpha(r() > 0.5 ? CRY.cyan : CRY.violet2, 0.8));
      ctx.restore();
    }

    const pg = ctx.createLinearGradient(0, 520, 0, 720);
    pg.addColorStop(0, 'rgba(63,208,201,0)');
    pg.addColorStop(0.5, 'rgba(63,208,201,0.08)');
    pg.addColorStop(1, 'rgba(8,20,34,0.65)');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 520, 1280, 200);
  }

  function drawCrystalFar(ctx) {
    const r = U.rng(2201);
    const base = 480;
    // parete con profilo frastagliato e corpo roccioso
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= 1280; x += 30) {
      const y = base - 60 - Math.sin(x * 0.011) * 34 - r() * 55;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, base);
    ctx.closePath();
    ctx.fillStyle = '#0e2134';
    ctx.fill();

    // facce e stratificazioni
    for (let i = 0; i < 52; i++) {
      const x = r() * 1280;
      const y = base - 120 + r() * 110;
      const w = 18 + r() * 60;
      const h = 6 + r() * 30;
      U.poly(ctx, [[x, y], [x + w * 0.45, y - h], [x + w, y + 2]], r() > 0.5 ? '#153247' : '#10283b');
      if (r() > 0.72) U.line(ctx, x + 2, y - 2, x + w * 0.5, y - h * 0.7, 'rgba(159,252,255,0.16)', 1);
    }

    // gallerie/archi scuri
    for (let i = 0; i < 7; i++) {
      const x = r() * 1200;
      const w = 60 + r() * 120;
      const h = 55 + r() * 95;
      U.pixelEllipse(ctx, x + w / 2, base - 16, w / 2, h / 2, '#081422', 2);
      U.pixelEllipse(ctx, x + w / 2, base - 15, w / 2 - 8, h / 2 - 8, '#0b1a2a', 2);
      U.px(ctx, x + w / 2 - 2, base - 70, 4, 4, U.alpha(CRY.cyan, 0.4));
    }

    // cristalli incastonati grandi
    for (let i = 0; i < 14; i++) {
      const x = 30 + r() * 1220;
      const y = base - 30 - r() * 100;
      const s = 8 + r() * 14;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, x, y, s * 2.5, r() > 0.5 ? CRY.cyan : CRY.violet, CRY.violet, 0.14);
      ctx.restore();
      crystalShard(ctx, x, y, s, s + 8, '#1a3446', CRY.cyan, CRY.violet);
    }
    for (let i = 0; i < 30; i++) {
      const x = r() * 1280;
      const y = base - 150 + r() * 130;
      const s = 2 + r() * 5;
      U.px(ctx, x, y, s, s, r() > 0.5 ? CRY.cyan : CRY.violet);
    }
  }

  function drawCrystalMid(ctx) {
    const r = U.rng(6631);
    const base = 540;
    // colonne cristalline sfaccettate e luminose
    const palettes = [
      { dark: '#173a54', left: '#2a5f7e', right: '#3f4a88', edge: '#6ff3ff' },
      { dark: '#18304e', left: '#2e5a7c', right: '#5a4a92', edge: '#c08bff' },
      { dark: '#163a50', left: '#245e78', right: '#346a8a', edge: '#9ffcff' }
    ];
    for (let i = 0; i < 11; i++) {
      const x = r() * 1600;
      const w = 55 + r() * 90;
      const h = 160 + r() * 300;
      const top = base - h;
      const tipY = top - 30 - r() * 40;
      const pal = palettes[i % palettes.length];
      const midX = x + w * 0.5;
      U.poly(ctx, [[x, base], [midX, tipY], [x + w, base]], pal.dark);
      U.poly(ctx, [[x, base], [midX, tipY], [midX, base - h * 0.22]], pal.left);
      U.poly(ctx, [[midX, tipY], [x + w, base], [midX, base - h * 0.22]], pal.right);
      // facce interne
      U.poly(ctx, [[x + w * 0.18, base - 5], [midX, tipY + 18], [midX, base - 5]], U.alpha(pal.left, 0.8));
      U.poly(ctx, [[x + w * 0.82, base - 5], [midX, tipY + 18], [midX, base - 5]], U.alpha(pal.right, 0.7));
      U.line(ctx, midX, tipY + 8, midX, base - 8, U.alpha(pal.edge, 0.55), 2);
      U.line(ctx, midX, tipY + 28, x + w * 0.18, base - 20, U.alpha(pal.edge, 0.28), 1);
      U.line(ctx, midX, tipY + 28, x + w * 0.82, base - 20, U.alpha(pal.edge, 0.28), 1);
      // stratificazioni
      for (let j = 0; j < 4; j++) {
        const sy = top + 40 + r() * (h * 0.55);
        U.line(ctx, x + 8, sy, x + w - 8, sy + r() * 12 - 6, 'rgba(6,14,24,0.45)', 2);
      }
      // venature e scintille
      for (let j = 0; j < 8; j++) {
        const vy = top + 20 + r() * (h * 0.7);
        U.line(ctx, midX + (r() * 16 - 8), vy, midX + (r() * 12 - 6), vy + 8 + r() * 18, U.alpha(j % 2 ? pal.edge : CRY.violet2, 0.65), 1);
      }
      // punta e cristalli laterali
      U.tri(ctx, midX, tipY - 12, midX - 7, tipY + 14, midX + 7, tipY + 14, pal.edge);
      if (r() > 0.5) crystalShard(ctx, x + 4, top + 55, 10 + r() * 8, 16 + r() * 16, pal.dark, pal.edge, CRY.violet);
      if (r() > 0.5) crystalShard(ctx, x + w - 18, top + 90, 9 + r() * 8, 15 + r() * 14, pal.dark, CRY.cyan, pal.edge);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, midX, tipY + 40, 60, pal.edge, CRY.violet, 0.14);
      ctx.restore();
    }

    // arco di cristallo
    for (let i = 0; i < 2; i++) {
      const ax = 200 + r() * 1000;
      const ay = 300 + r() * 100;
      U.line(ctx, ax, ay + 120, ax + 90, ay - 40, 'rgba(47,111,134,0.55)', 10);
      U.line(ctx, ax + 180, ay + 120, ax + 90, ay - 40, 'rgba(47,111,134,0.55)', 10);
      U.line(ctx, ax + 90, ay - 40, ax + 120, ay + 30, 'rgba(168,107,255,0.30)', 3);
    }

    // cristalli fluttuanti luminosi
    for (let i = 0; i < 14; i++) {
      const x = 60 + r() * 1480;
      const y = 80 + r() * 330;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, x, y + 18, 26, r() > 0.5 ? CRY.cyan : CRY.violet, CRY.violet, 0.16);
      ctx.restore();
      crystalShard(ctx, x, y + 18, 10 + r() * 10, 14 + r() * 14, '#2f6f86', '#6ff3ff', '#a86bff');
    }

    const g = ctx.createLinearGradient(0, 300, 0, 540);
    g.addColorStop(0, 'rgba(63,208,201,0)');
    g.addColorStop(0.7, 'rgba(63,208,201,0.08)');
    g.addColorStop(1, 'rgba(12,22,36,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 300, 1600, 240);
  }

  function drawCrystalCanopy(ctx) {
    const r = U.rng(8210);
    for (let i = 0; i < 36; i++) {
      const x = r() * 1280;
      const w = 18 + r() * 60;
      const h = 30 + r() * 160;
      const c = r() > 0.5 ? '#0a1622' : '#0d1b2a';
      U.poly(ctx, [[x, 0], [x + w * 0.5, h], [x + w, 0]], c);
      if (r() > 0.5) {
        U.px(ctx, x + w * 0.5 - 1, h - 4, 2, 2, U.alpha(CRY.cyan, 0.8));
        if (r() > 0.6) U.px(ctx, x + w * 0.5 - 2, h - 10, 4, 3, U.alpha(CRY.violet, 0.5));
      }
    }
    const g = ctx.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, 'rgba(3,6,12,0.85)');
    g.addColorStop(1, 'rgba(3,6,12,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 160);
  }

  function drawCrystalTileset(ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(i * 32, 0);
      if (i === 1 || i === 2) drawCrystalTop(ctx, i === 2 ? 77 : 21);
      else if (i === 3 || i === 4) drawCrystalFill(ctx, i === 4 ? 45 : 10);
      else if (i === 5 || i === 6) drawCrystalPlatform(ctx, i === 6 ? 81 : 31);
      else if (i === 7) drawCrystalStone(ctx);
      ctx.restore();
    }
  }

  function drawCrystalTop(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#17293b');
    for (let i = 0; i < 18; i++) {
      U.px(ctx, r() * 32, 7 + r() * 24, 1, 1, r() > 0.5 ? '#2a455c' : '#0c1824');
    }
    [8, 20].forEach((y) => {
      U.px(ctx, 0, y, 32, 2, '#0a1420');
      U.px(ctx, 0, y + 2, 32, 1, '#34526b');
    });
    U.px(ctx, 10, 8, 1, 12, '#0a1420');
    U.px(ctx, 23, 20, 1, 12, '#0a1420');
    // crosta cristallina luminosa
    U.px(ctx, 0, 0, 32, 8, '#2a4d64');
    U.px(ctx, 0, 0, 32, 4, '#3f8398');
    U.px(ctx, 0, 0, 32, 2, '#8ffcff');
    for (let x = 0; x < 32; x += 3) {
      const c = r() > 0.5 ? CRY.cyan : CRY.violet;
      U.px(ctx, x, 0, 2, 3 + r() * 5, c);
      if (r() > 0.55) U.px(ctx, x, 6, 2, 2 + r() * 3, '#2a6478');
    }
    for (let i = 0; i < 4; i++) {
      crystalShard(ctx, r() * 28, 11, 4 + r() * 3, 5 + r() * 7, '#2a556c', CRY.cyan, '#4f8fa8');
    }
    U.px(ctx, 5, 24, 2, 2, '#6fc0ce');
    U.px(ctx, 25, 13, 2, 2, '#b07ad0');
  }

  function drawCrystalFill(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#101e2d');
    for (let i = 0; i < 26; i++) {
      U.px(ctx, r() * 32, r() * 32, 1, 1, r() > 0.5 ? '#223a50' : '#09131e');
    }
    for (let y = 0; y < 32; y += 11) {
      U.px(ctx, 0, y, 32, 2, '#0a1520');
      U.px(ctx, 0, y + 2, 32, 1, '#2b455c');
      const j = 4 + Math.floor(r() * 22);
      U.px(ctx, j, y + 3, 1, 8, '#0a1520');
    }
    // venature luminose
    const vx = r() * 28;
    U.line(ctx, vx, 0, vx + 4, 12, U.alpha(CRY.cyan, 0.7), 1);
    U.line(ctx, vx + 4, 12, vx - 2, 24, U.alpha(CRY.violet, 0.6), 1);
    U.px(ctx, vx - 1, 10, 2, 2, CRY.cyan2);
    U.cracks(ctx, 2, 8, 28, 22, seed + 3, '#060d16', 2);
  }

  function drawCrystalPlatform(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#16283a');
    U.px(ctx, 0, 0, 32, 9, '#2a4d64');
    U.px(ctx, 0, 0, 32, 4, '#3f8398');
    U.px(ctx, 0, 0, 32, 2, '#8ffcff');
    for (let x = 0; x < 32; x += 3) {
      U.px(ctx, x, 0, 2, 3 + r() * 5, r() > 0.5 ? CRY.cyan : CRY.violet);
      U.px(ctx, x, 6, 2, 2 + r() * 5, '#204155');
    }
    U.px(ctx, 0, 11, 32, 9, '#1f3a4f');
    U.px(ctx, 0, 20, 32, 4, '#101d2b');
    U.px(ctx, 0, 24, 32, 8, '#080f18');
    for (let x = 0; x < 32; x += 11) {
      U.px(ctx, x, 11, 1, 10, '#0c1724');
      U.px(ctx, x + 5, 14, 2, 2, '#6fb8c8');
    }
    // cristalli che pendono
    for (let i = 0; i < 3; i++) {
      const x = 3 + r() * 26;
      const h = 4 + r() * 8;
      crystalShard(ctx, x, 30, 3, h, '#1d3a4e', CRY.cyan, CRY.violet);
    }
  }

  function drawCrystalStone(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#171b2b');
    for (let y = 0; y < 32; y += 10) {
      for (let x = (y / 10) % 2 ? -6 : 0; x < 32; x += 16) {
        U.px(ctx, x + 2, y + 3, 12, 6, '#22283e');
        U.px(ctx, x + 3, y + 3, 10, 1, '#333a58');
      }
    }
    U.line(ctx, 8, 4, 13, 18, U.alpha(CRY.violet, 0.45), 1);
    U.px(ctx, 11, 16, 2, 2, CRY.violet2);
  }

  function drawCrystalSpire(ctx) {
    const r = U.rng(4477);
    U.pixelEllipse(ctx, 32, 92, 23, 8, '#050a12', 2);
    U.pixelEllipse(ctx, 32, 91, 20, 6, '#0d1b2a', 2);
    // shards
    crystalShard(ctx, 18, 92, 14, 54, '#1d3f54', CRY.cyan, '#2f6f86');
    crystalShard(ctx, 36, 94, 13, 68, '#241a42', CRY.violet, '#5b3a9a');
    crystalShard(ctx, 27, 92, 12, 84, '#1a2f44', CRY.cyan2, CRY.violet);
    crystalShard(ctx, 43, 95, 8, 38, '#1a2f44', CRY.violet2, '#5b3a9a');
    // base rocciosa
    U.poly(ctx, [[12, 100], [19, 84], [32, 80], [46, 85], [54, 100]], '#070b14');
    U.poly(ctx, [[16, 99], [22, 87], [32, 84], [44, 88], [50, 99]], '#0d1b2a');
    for (let i = 0; i < 5; i++) {
      U.px(ctx, 22 + r() * 20, 86 + r() * 12, 2, 2, U.alpha(CRY.cyan, 0.6));
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 32, 48, 40, CRY.cyan, CRY.violet, 0.18);
    ctx.restore();
  }

  function drawCrystalCluster(ctx) {
    U.pixelEllipse(ctx, 36, 52, 26, 7, '#050a12', 2);
    crystalShard(ctx, 14, 52, 12, 28, '#1d3f54', CRY.cyan, '#2f6f86');
    crystalShard(ctx, 30, 54, 15, 38, '#241a42', CRY.violet, '#5b3a9a');
    crystalShard(ctx, 46, 53, 12, 30, '#1a2f44', CRY.cyan2, CRY.violet);
    crystalShard(ctx, 56, 55, 9, 20, '#1a2f44', CRY.violet2, '#5b3a9a');
    U.poly(ctx, [[8, 56], [18, 45], [36, 43], [58, 48], [68, 56]], '#070b14');
    U.poly(ctx, [[12, 55], [22, 48], [35, 46], [56, 50], [62, 55]], '#0d1b2a');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 36, 38, 30, CRY.cyan, CRY.violet, 0.16);
    ctx.restore();
  }

  function drawCrystalWall(ctx) {
    // marker per i nemici nascosti nelle pareti
    const r = U.rng(3355);
    U.poly(ctx, [[4, 70], [8, 24], [22, 6], [46, 10], [60, 30], [58, 68], [42, 74], [20, 72]], '#050a12');
    U.poly(ctx, [[7, 67], [11, 27], [23, 10], [44, 14], [56, 31], [54, 66], [41, 70], [21, 68]], '#1a3550');
    U.poly(ctx, [[11, 30], [24, 14], [31, 30], [18, 44]], '#2a4f6e');
    U.poly(ctx, [[33, 12], [46, 17], [48, 38], [35, 32]], '#223b50');
    // cristalli incastonati
    crystalShard(ctx, 18, 48, 11, 24, '#1a3446', CRY.cyan, '#2f6f86');
    crystalShard(ctx, 36, 50, 13, 30, '#241a42', CRY.violet, '#5b3a9a');
    crystalShard(ctx, 48, 52, 8, 18, '#1a2f44', CRY.cyan2, CRY.violet);
    for (let i = 0; i < 8; i++) {
      U.px(ctx, 10 + r() * 42, 20 + r() * 44, 2, 2, U.alpha(i % 2 ? CRY.cyan : CRY.violet2, 0.8));
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 32, 40, 34, CRY.cyan, CRY.violet, 0.3);
    ctx.restore();
  }

  function drawCrystalCrate(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#060b12');
    U.px(ctx, 2, 2, 28, 28, '#18283a');
    U.px(ctx, 2, 2, 28, 4, '#28485e');
    U.px(ctx, 4, 5, 24, 2, '#3f7a8a');
    U.px(ctx, 2, 2, 4, 4, '#6ff3ff');
    U.px(ctx, 26, 2, 4, 4, '#6ff3ff');
    U.px(ctx, 2, 26, 4, 4, '#6ff3ff');
    U.px(ctx, 26, 26, 4, 4, '#6ff3ff');
    U.line(ctx, 8, 8, 15, 18, '#6ff3ff', 2);
    U.line(ctx, 15, 18, 12, 27, '#a86bff', 2);
    U.line(ctx, 20, 7, 23, 15, '#6ff3ff', 2);
    U.px(ctx, 15, 20, 2, 2, '#e3ffff');
    U.poly(ctx, [[10, 12], [16, 8], [17, 15]], '#2f6f86');
  }

  function drawCrystalBramble(ctx) {
    const r = U.rng(5512);
    U.px(ctx, 0, 0, 32, 64, '#0a0614');
    for (let i = 0; i < 8; i++) {
      const x = 4 + r() * 24;
      U.line(ctx, x, 0, x + (r() > 0.5 ? 7 : -7), 64, r() > 0.5 ? '#2b1445' : '#1a0b2b', 3);
    }
    for (let i = 0; i < 10; i++) {
      const x = r() * 32;
      const y = r() * 64;
      crystalShard(ctx, x, y, 4 + r() * 4, 5 + r() * 7, '#3a1a5a', CRY.violet, CRY.magenta);
    }
    for (let i = 0; i < 10; i++) {
      const x = 2 + r() * 28;
      const y = 3 + r() * 58;
      const d = r() > 0.5 ? 1 : -1;
      U.tri(ctx, x, y, x + d * 8, y - 4, x, y + 4, '#05020a');
      U.tri(ctx, x + d, y, x + d * 6, y - 2, x + d, y + 2, CRY.magenta);
    }
  }

  function drawCrystalMagwall(ctx) {
    U.px(ctx, 0, 0, 32, 64, '#060a12');
    U.px(ctx, 3, 0, 26, 64, '#1a3248');
    U.px(ctx, 3, 0, 26, 4, '#2f6f86');
    for (let y = 8; y < 64; y += 16) {
      U.px(ctx, 5, y, 22, 10, '#122536');
      U.px(ctx, 7, y + 2, 18, 2, '#30586e');
      U.px(ctx, 9, y + 6, 14, 2, '#24455a');
      U.px(ctx, 14, y + 3, 4, 4, '#6ff3ff');
      U.px(ctx, 15, y + 4, 2, 2, '#e3ffff');
    }
    U.px(ctx, 0, 30, 4, 8, '#6ff3ff');
    U.px(ctx, 28, 30, 4, 8, '#c08bff');
    U.px(ctx, 0, 0, 3, 64, '#4a2f78');
    U.px(ctx, 29, 0, 3, 64, '#4a2f78');
  }

  function drawCrystalDoor(ctx) {
    U.px(ctx, 0, 0, 32, 64, '#070a12');
    for (let y = 0; y < 64; y += 16) {
      for (let x = (y / 16) % 2 ? -8 : 0; x < 32; x += 16) {
        U.px(ctx, x + 2, y + 2, 13, 12, '#222a44');
        U.px(ctx, x + 3, y + 3, 11, 2, '#3d4566');
      }
    }
    U.line(ctx, 7, 8, 12, 22, '#8ffcff', 2);
    U.line(ctx, 20, 30, 26, 46, '#c08bff', 2);
    U.px(ctx, 4, 0, 2, 64, '#3f3a62');
    U.px(ctx, 26, 0, 2, 64, '#3f3a62');
    U.pixelEllipse(ctx, 16, 56, 6, 3, '#2b4a4a', 2);
    U.px(ctx, 14, 12, 4, 4, '#c08bff');
  }

  function drawStalker(ctx) {
    // creatura cristallina nascosta nelle pareti
    const cx = 28;
    const cy = 28;
    U.radial(ctx, cx, cy, 26, CRY.violet, CRY.cyan, 0.16);
    // zampe
    U.line(ctx, 12, 38, 4, 46, '#0a0614', 3);
    U.line(ctx, 16, 40, 10, 48, '#1a1030', 2);
    U.line(ctx, 44, 38, 52, 46, '#0a0614', 3);
    U.line(ctx, 40, 40, 46, 48, '#1a1030', 2);
    // corpo
    U.pixelEllipse(ctx, cx, cy + 2, 16, 13, '#070a14', 2);
    U.pixelEllipse(ctx, cx, cy + 1, 13, 10, '#1a1030', 2);
    // cristalli sul dorso
    crystalShard(ctx, 16, 24, 8, 14, '#3a1a5a', CRY.violet, CRY.magenta);
    crystalShard(ctx, 31, 22, 9, 18, '#1a3446', CRY.cyan, '#2f6f86');
    crystalShard(ctx, 40, 27, 6, 10, '#3a1a5a', CRY.violet2, CRY.magenta);
    // occhio
    U.radial(ctx, cx, cy + 2, 9, CRY.magenta, CRY.violet, 0.7);
    U.pixelEllipse(ctx, cx, cy + 2, 5, 5, '#f2e6ff', 2);
    U.pixelEllipse(ctx, cx, cy + 2, 2, 2, '#d96bff', 2);
    U.px(ctx, cx - 2, cy, 1, 2, '#ffffff');
    // dettagli
    U.px(ctx, 18, 32, 2, 2, CRY.cyan);
    U.px(ctx, 37, 34, 2, 2, CRY.violet2);
  }

  function drawPrismBoss(ctx) {
    const r = U.rng(9441);
    U.radial(ctx, 120, 120, 120, CRY.magenta, CRY.cyan, 0.12);
    // mantello fluttuante
    U.poly(ctx, [
      [120, 250], [58, 188], [48, 120], [82, 108], [120, 128],
      [158, 108], [192, 120], [182, 188]
    ], '#07040f');
    U.poly(ctx, [
      [120, 242], [66, 184], [58, 126], [84, 116], [120, 134],
      [156, 116], [182, 126], [174, 184]
    ], '#1a1030');
    U.poly(ctx, [[120, 242], [96, 170], [120, 150], [144, 170]], '#241540');
    U.poly(ctx, [[120, 232], [84, 180], [120, 158], [156, 180]], '#2f1d52');
    // rune sul mantello
    for (let i = 0; i < 9; i++) {
      const x = 70 + r() * 100;
      const y = 150 + r() * 70;
      U.px(ctx, x, y, 2, 2, U.alpha(r() > 0.5 ? CRY.cyan : CRY.violet2, 0.7));
    }
    // punta inferiore
    U.poly(ctx, [[104, 222], [120, 260], [136, 222], [120, 236]], '#6ff3ff');
    U.poly(ctx, [[112, 230], [120, 256], [128, 230]], '#bffcff');

    // braccia fluttuanti
    U.pixelEllipse(ctx, 46, 162, 14, 22, '#07040f', 2);
    U.pixelEllipse(ctx, 46, 162, 11, 19, '#241540', 2);
    U.pixelEllipse(ctx, 194, 162, 14, 22, '#07040f', 2);
    U.pixelEllipse(ctx, 194, 162, 11, 19, '#241540', 2);
    crystalShard(ctx, 30, 188, 12, 24, '#1a3446', CRY.cyan, CRY.violet);
    crystalShard(ctx, 198, 188, 12, 24, '#3a1a5a', CRY.violet, CRY.magenta);

    // armatura/torso
    U.pixelEllipse(ctx, 120, 166, 34, 30, '#07040f', 2);
    U.pixelEllipse(ctx, 120, 164, 30, 26, '#2a1a4a', 2);
    U.poly(ctx, [[96, 150], [120, 136], [144, 150], [120, 178]], '#3a2a66');
    U.poly(ctx, [[104, 151], [120, 142], [136, 151], [120, 170]], '#5b3a9a');
    // nucleo prismatico
    crystalShard(ctx, 110, 164, 20, 24, '#1a3446', CRY.cyan, CRY.violet);
    U.radial(ctx, 120, 160, 18, CRY.cyan2, CRY.magenta, 0.8);
    U.px(ctx, 117, 155, 6, 10, '#ffffff');
    U.px(ctx, 119, 152, 2, 14, '#e3ffff');

    // testa/maschera
    U.pixelEllipse(ctx, 120, 98, 30, 28, '#07040f', 2);
    U.pixelEllipse(ctx, 120, 97, 26, 24, '#d9c8ff', 2);
    U.pixelEllipse(ctx, 120, 100, 20, 18, '#b9a2ee', 2);
    // occhi
    U.pixelEllipse(ctx, 108, 96, 6, 5, '#0a0518', 2);
    U.pixelEllipse(ctx, 132, 96, 6, 5, '#0a0518', 2);
    U.px(ctx, 107, 94, 3, 3, CRY.cyan2);
    U.px(ctx, 131, 94, 3, 3, CRY.cyan2);
    U.px(ctx, 108, 95, 1, 1, '#ffffff');
    U.px(ctx, 132, 95, 1, 1, '#ffffff');
    // bocca/runes
    U.px(ctx, 114, 112, 12, 2, '#2a1840');
    U.px(ctx, 116, 114, 2, 2, CRY.violet2);
    U.px(ctx, 122, 114, 2, 2, CRY.cyan);
    // corona di shard
    crystalShard(ctx, 92, 76, 10, 24, '#3a1a5a', CRY.violet, CRY.magenta);
    crystalShard(ctx, 108, 70, 10, 30, '#1a3446', CRY.cyan, '#2f6f86');
    crystalShard(ctx, 124, 68, 12, 34, '#3a1a5a', CRY.violet2, CRY.magenta);
    crystalShard(ctx, 141, 74, 9, 22, '#1a3446', CRY.cyan, CRY.violet);
    // spalle
    U.pixelEllipse(ctx, 78, 136, 16, 12, '#07040f', 2);
    U.pixelEllipse(ctx, 78, 135, 13, 9, '#3a2a66', 2);
    U.pixelEllipse(ctx, 162, 136, 16, 12, '#07040f', 2);
    U.pixelEllipse(ctx, 162, 135, 13, 9, '#3a2a66', 2);
    // gemme
    U.px(ctx, 74, 133, 4, 4, CRY.cyan);
    U.px(ctx, 158, 133, 4, 4, CRY.magenta);
    // linea di energia
    U.line(ctx, 120, 180, 120, 220, U.alpha(CRY.cyan, 0.6), 2);
  }

  function drawPrismShard(ctx) {
    U.radial(ctx, 11, 11, 10, CRY.cyan, CRY.violet, 0.5);
    U.poly(ctx, [[11, 1], [20, 11], [11, 21], [2, 11]], '#070a14');
    U.poly(ctx, [[11, 3], [17, 11], [11, 19], [5, 11]], '#3a1a5a');
    U.poly(ctx, [[11, 3], [11, 11], [5, 11]], CRY.cyan);
    U.poly(ctx, [[11, 11], [17, 11], [11, 19]], CRY.violet);
    U.px(ctx, 10, 7, 2, 4, '#ffffff');
  }

  function drawPrismPylon(ctx) {
    const r = U.rng(7171);
    U.pixelEllipse(ctx, 27, 90, 20, 6, '#05070e', 2);
    U.pixelEllipse(ctx, 27, 89, 17, 4, '#0c1624', 2);
    // obelisco
    U.poly(ctx, [[27, 8], [44, 34], [42, 84], [12, 84], [10, 34]], '#070a14');
    U.poly(ctx, [[27, 12], [39, 35], [37, 80], [17, 80], [15, 35]], '#1a2f44');
    U.poly(ctx, [[27, 12], [27, 52], [17, 80], [15, 35]], '#2f6f86');
    U.poly(ctx, [[27, 12], [39, 35], [37, 80], [27, 52]], '#3a2a66');
    U.poly(ctx, [[27, 20], [33, 38], [27, 56], [21, 38]], '#6ff3ff');
    U.poly(ctx, [[27, 24], [30, 38], [27, 50], [24, 38]], '#e3ffff');
    // rune
    for (let i = 0; i < 5; i++) {
      const y = 48 + i * 6;
      U.px(ctx, 27 + (i % 2 ? 4 : -4), y, 2, 2, i % 2 ? CRY.violet2 : CRY.cyan2);
    }
    // base
    U.pixelEllipse(ctx, 27, 87, 22, 5, '#0c1624', 2);
    U.px(ctx, 14, 86, 26, 3, '#1a2f44');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 27, 40, 32, CRY.cyan, CRY.violet, 0.22);
    ctx.restore();
  }

  /* ==========================================================
     ICONE HUD
     ========================================================== */
  function drawIcon(ctx, key, cssColor) {
    U.radial(ctx, 22, 22, 20, cssColor, cssColor, 0.16);
    U.pixelEllipse(ctx, 22, 22, 17, 17, '#0b1020', 2);
    U.pixelEllipse(ctx, 22, 22, 15, 15, '#161d33', 2);
    ctx.save();
    ctx.translate(22, 22);
    ctx.strokeStyle = cssColor;
    ctx.fillStyle = cssColor;
    ctx.lineWidth = 3;
    if (key === 'vacuum' || key === 'base') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 5 + i * 5, -0.4 + i * 0.5, 2.2 + i * 0.5);
        ctx.stroke();
      }
      U.px(ctx, -2, -2, 4, 4, '#ffffff');
    } else if (key === 'spiky') {
      U.tri(ctx, 0, -15, -7, 0, 7, 0, cssColor);
      U.tri(ctx, -9, 2, -15, 12, -2, 7, cssColor);
      U.tri(ctx, 9, 2, 15, 12, 2, 7, cssColor);
      U.px(ctx, -4, 2, 3, 3, '#0b1020');
      U.px(ctx, 2, 2, 3, 3, '#0b1020');
    } else if (key === 'pyro') {
      U.tri(ctx, 0, -16, -9, 4, 9, 4, cssColor);
      U.tri(ctx, 0, -8, -5, 4, 5, 4, '#ffe28a');
      U.px(ctx, -6, 8, 12, 3, cssColor);
      U.px(ctx, -2, 7, 4, 5, '#fff6c4');
    } else if (key === 'spark') {
      U.poly(ctx, [[2, -15], [-8, 2], [-1, 2], [-4, 15], [8, -3], [1, -3]], cssColor);
      U.px(ctx, -12, -10, 3, 3, '#7ee8ff');
      U.px(ctx, 10, 8, 3, 3, '#c08bff');
    } else if (key === 'heavy') {
      U.poly(ctx, [[-12, 6], [-9, -6], [-2, -12], [8, -8], [13, 2], [8, 12], [-4, 13]], cssColor);
      U.poly(ctx, [[-8, 4], [-5, -4], [1, -8], [7, -5], [9, 2], [5, 8], [-2, 9]], '#3b4658');
      U.px(ctx, -5, -1, 3, 3, '#ffb066');
      U.px(ctx, 3, -2, 3, 3, '#ffb066');
      U.px(ctx, -1, 5, 5, 2, '#0f1620');
    } else if (key === 'blade') {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0.6, Math.PI * 1.5);
      ctx.stroke();
      U.poly(ctx, [[8, -12], [16, -2], [6, 1]], cssColor);
      U.px(ctx, -10, 8, 4, 4, '#e6f2f7');
    } else if (key === 'magma') {
      U.tri(ctx, 0, -16, -9, 2, 9, 2, cssColor);
      U.tri(ctx, 0, -9, -5, 2, 5, 2, '#ffe28a');
      U.tri(ctx, -11, 6, -5, 15, -2, 4, cssColor);
      U.tri(ctx, 11, 6, 5, 15, 2, 4, cssColor);
      U.px(ctx, -2, 8, 4, 4, '#fff0b8');
    } else if (key === 'tempest') {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 1, 10, 0.5, Math.PI * 1.6);
      ctx.stroke();
      U.poly(ctx, [[7, -13], [-4, 1], [1, 1], [-6, 14], [8, -2], [2, -2]], cssColor);
      U.poly(ctx, [[7, -9], [16, 1], [5, 4]], '#e6f2f7');
      U.px(ctx, -11, 7, 3, 3, '#ffe066');
    } else if (key === 'time') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        U.px(ctx, Math.cos(a) * 15 - 1, Math.sin(a) * 15 - 1, 2, 2, cssColor);
      }
      U.line(ctx, 0, 0, 7, -5, '#ffffff', 2);
      U.line(ctx, 0, 0, -3, 8, cssColor, 2);
      U.px(ctx, -2, -2, 4, 4, '#eaffff');
    } else if (key === 'blast') {
      U.pixelEllipse(ctx, 0, 3, 11, 11, cssColor, 2);
      U.pixelEllipse(ctx, -2, 1, 5, 4, '#fff0b8', 2);
      U.line(ctx, 4, -7, 10, -14, '#2a1408', 3);
      U.px(ctx, 10, -16, 4, 4, '#ff8a3d');
      U.px(ctx, 12, -17, 2, 2, '#ffffff');
      U.px(ctx, -8, 12, 2, 2, '#2a1408');
    } else if (key === 'frost') {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI;
        U.line(ctx, Math.cos(a) * -13, Math.sin(a) * -13, Math.cos(a) * 13, Math.sin(a) * 13, '#ffffff', 2);
      }
      U.px(ctx, -2, -2, 4, 4, '#eaffff');
      U.px(ctx, -10, 10, 2, 2, cssColor);
      U.px(ctx, 9, -11, 2, 2, cssColor);
    } else if (key === 'laser') {
      U.line(ctx, -14, 0, 14, 0, cssColor, 5);
      U.line(ctx, -14, 0, 14, 0, '#ffffff', 2);
      U.tri(ctx, -15, -7, -15, 7, -8, 0, '#fff0f6');
      U.px(ctx, 10, -7, 2, 2, '#ffffff');
    } else if (key === 'mine') {
      U.pixelEllipse(ctx, 0, 2, 11, 8, cssColor, 2);
      U.pixelEllipse(ctx, -2, 0, 5, 3, '#fff0b8', 2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        U.line(ctx, Math.cos(a) * 11, 2 + Math.sin(a) * 8, Math.cos(a) * 15, 2 + Math.sin(a) * 12, '#2a2008', 2);
      }
      U.px(ctx, -2, 2, 4, 4, '#ff8a3d');
    } else if (key === 'shield') {
      U.poly(ctx, [[0, -14], [12, -7], [9, 6], [0, 14], [-9, 6], [-12, -7]], cssColor);
      U.poly(ctx, [[0, -9], [7, -5], [5, 3], [0, 9], [-5, 3], [-7, -5]], '#0a2408');
      U.px(ctx, -2, -4, 4, 8, '#ffffff');
    } else if (key === 'wind') {
      for (let i = 0; i < 3; i++) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 5 + i * 4, -0.6 + i * 0.4, 2.0 + i * 0.4);
        ctx.stroke();
      }
      U.px(ctx, 9, -10, 3, 3, '#ffffff');
    } else if (key === 'chain') {
      U.poly(ctx, [[-2, -15], [-8, -2], [-2, -2], [-6, 10], [5, -4], [-1, -4]], cssColor);
      U.poly(ctx, [[7, -12], [2, -5], [6, -5], [3, 2], [11, -7], [6, -7]], '#fff');
      U.px(ctx, -11, 8, 3, 3, cssColor);
    } else if (key === 'meteor') {
      U.poly(ctx, [[-3, -14], [5, -8], [8, 4], [0, 12], [-8, 5], [-6, -6]], cssColor);
      U.tri(ctx, 2, -14, -8, -2, 1, -5, '#ffe066');
      U.line(ctx, 8, 4, 15, 12, '#ff8a3d', 2);
      U.px(ctx, -4, -2, 4, 4, '#fff0b8');
    } else if (key === 'blink') {
      U.tri(ctx, -4, -13, 12, 0, -4, 13, cssColor);
      U.tri(ctx, -14, -9, -4, 0, -14, 9, '#ffffff');
      U.px(ctx, 7, -2, 3, 3, '#ffffff');
    } else if (key === 'song') {
      U.pixelEllipse(ctx, -4, 8, 6, 4, cssColor, 2);
      U.px(ctx, 0, -13, 3, 20, cssColor);
      U.px(ctx, 2, -14, 7, 3, cssColor);
      U.px(ctx, 8, -11, 3, 3, '#ffffff');
      U.px(ctx, -12, -8, 2, 2, '#ffc8f0');
    } else if (key === 'venom') {
      U.pixelEllipse(ctx, 0, 4, 9, 11, cssColor, 2);
      U.px(ctx, -2, 0, 4, 4, '#f0ffd8');
      U.tri(ctx, 0, -14, -4, -5, 4, -5, cssColor);
      U.px(ctx, -7, 10, 2, 2, '#0a2408');
      U.px(ctx, 6, 7, 2, 2, '#0a2408');
    } else if (key === 'vitality') {
      U.px(ctx, -10, -9, 8, 8, cssColor);
      U.px(ctx, 2, -9, 8, 8, cssColor);
      U.tri(ctx, -11, -4, 11, -4, 0, 13, cssColor);
      U.px(ctx, -5, -6, 3, 3, '#ffffff');
    } else if (key === 'energy') {
      U.poly(ctx, [[2, -15], [-8, 2], [-1, 2], [-4, 15], [8, -3], [1, -3]], cssColor);
      U.px(ctx, -12, -10, 3, 3, '#ffffff');
      U.px(ctx, 10, 8, 3, 3, '#ffffff');
    } else if (key === 'vacuum') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 5 + i * 4, -0.4 + i * 0.5, 2.2 + i * 0.5);
        ctx.stroke();
      }
      U.px(ctx, -2, -2, 4, 4, '#ffffff');
    } else if (key === 'armor') {
      U.poly(ctx, [[0, -14], [12, -7], [9, 6], [0, 14], [-9, 6], [-12, -7]], cssColor);
      U.poly(ctx, [[0, -9], [7, -5], [5, 3], [0, 9], [-5, 3], [-7, -5]], '#0b1020');
      U.px(ctx, -2, -3, 4, 7, '#ffffff');
    } else if (key === 'life') {
      U.px(ctx, -11, -8, 8, 8, cssColor);
      U.px(ctx, 3, -8, 8, 8, cssColor);
      U.tri(ctx, -12, -3, 12, -3, 0, 12, cssColor);
      U.px(ctx, -1, -12, 2, 10, '#ffffff');
      U.px(ctx, -5, -8, 10, 2, '#ffffff');
    }
    ctx.restore();
  }

  /* ==========================================================
     COSMETICI DI GLOO
     ========================================================== */
  function drawHatTophat(ctx) {
    U.poly(ctx, [[6, 30], [50, 30], [46, 34], [10, 34]], '#05060c');
    U.poly(ctx, [[8, 30], [48, 30], [45, 33], [11, 33]], '#1a1830');
    U.poly(ctx, [[18, 6], [38, 6], [40, 28], [16, 28]], '#05060c');
    U.poly(ctx, [[20, 8], [36, 8], [38, 27], [18, 27]], '#221f3a');
    U.px(ctx, 20, 20, 18, 5, '#c0392b');
    U.px(ctx, 22, 9, 2, 12, '#4a4680');
  }

  function drawHatCap(ctx) {
    U.pixelEllipse(ctx, 26, 20, 18, 12, '#05060c', 2);
    U.pixelEllipse(ctx, 26, 19, 16, 10, '#2f9bd6', 2);
    U.px(ctx, 12, 16, 16, 4, '#8ff6ff');
    U.poly(ctx, [[38, 18], [54, 22], [52, 27], [36, 24]], '#05060c');
    U.poly(ctx, [[39, 19], [52, 22], [51, 25], [38, 23]], '#1f6f9e');
    U.px(ctx, 26, 10, 4, 4, '#bffcff');
  }

  function drawHatCrown(ctx) {
    U.poly(ctx, [[6, 30], [50, 30], [48, 12], [38, 22], [28, 8], [18, 22], [8, 12]], '#05060c');
    U.poly(ctx, [[9, 28], [47, 28], [45, 15], [37, 23], [28, 11], [19, 23], [11, 15]], '#ffd75e');
    U.poly(ctx, [[13, 24], [43, 24], [42, 20], [14, 20]], '#c99a1e');
    U.px(ctx, 26, 15, 4, 4, '#ff6f8a');
    U.px(ctx, 18, 20, 3, 3, '#8ff6ff');
    U.px(ctx, 35, 20, 3, 3, '#8ff6ff');
  }

  function drawHatBeanie(ctx) {
    U.pixelEllipse(ctx, 28, 22, 20, 13, '#05060c', 2);
    U.pixelEllipse(ctx, 28, 21, 18, 11, '#7a4fbf', 2);
    U.px(ctx, 10, 20, 36, 6, '#4a2f78');
    U.px(ctx, 12, 22, 32, 2, '#a86bff');
    U.pixelEllipse(ctx, 28, 7, 5, 5, '#d7b6ff', 2);
    U.px(ctx, 26, 5, 2, 2, '#ffffff');
  }

  function drawHatHorns(ctx) {
    U.poly(ctx, [[6, 26], [12, 8], [20, 22]], '#05060c');
    U.poly(ctx, [[8, 24], [13, 11], [18, 22]], '#3a2a66');
    U.poly(ctx, [[50, 26], [44, 8], [36, 22]], '#05060c');
    U.poly(ctx, [[48, 24], [43, 11], [38, 22]], '#3a2a66');
    U.px(ctx, 10, 14, 2, 2, '#c08bff');
    U.px(ctx, 44, 14, 2, 2, '#c08bff');
  }

  function drawGlassesRound(ctx) {
    U.pixelEllipse(ctx, 17, 11, 9, 8, '#05060c', 2);
    U.pixelEllipse(ctx, 17, 11, 6, 5, '#8ff6ff', 2);
    U.pixelEllipse(ctx, 39, 11, 9, 8, '#05060c', 2);
    U.pixelEllipse(ctx, 39, 11, 6, 5, '#8ff6ff', 2);
    U.px(ctx, 25, 9, 6, 2, '#05060c');
    U.px(ctx, 3, 9, 5, 2, '#05060c');
    U.px(ctx, 48, 9, 5, 2, '#05060c');
    U.px(ctx, 14, 8, 2, 2, '#ffffff');
    U.px(ctx, 36, 8, 2, 2, '#ffffff');
  }

  function drawGlassesShades(ctx) {
    U.poly(ctx, [[6, 8], [26, 6], [26, 16], [6, 18]], '#05060c');
    U.poly(ctx, [[30, 6], [50, 8], [50, 18], [30, 16]], '#05060c');
    U.poly(ctx, [[8, 9], [24, 8], [24, 15], [8, 16]], '#171226');
    U.poly(ctx, [[32, 8], [48, 9], [48, 16], [32, 15]], '#171226');
    U.px(ctx, 25, 9, 6, 3, '#05060c');
    U.px(ctx, 11, 9, 8, 2, '#6ff3ff');
    U.px(ctx, 35, 9, 8, 2, '#6ff3ff');
  }

  function drawGlassesVisor(ctx) {
    U.poly(ctx, [[5, 8], [51, 5], [51, 16], [5, 18]], '#05060c');
    U.poly(ctx, [[7, 9], [49, 7], [49, 14], [7, 16]], '#1f6f9e');
    U.px(ctx, 9, 10, 38, 2, '#8ff6ff');
    U.px(ctx, 12, 12, 30, 1, '#bffcff');
    U.px(ctx, 48, 10, 3, 3, '#ff9ae6');
  }

  function drawGlassesMonocle(ctx) {
    const cx = 22;
    const cy = 12;
    U.pixelEllipse(ctx, cx, cy, 11, 10, '#05060c', 2);
    U.pixelEllipse(ctx, cx, cy, 8, 7, '#8ff6ff', 2);
    U.px(ctx, cx - 3, cy - 3, 2, 2, '#ffffff');
    U.line(ctx, cx + 10, cy + 6, cx + 18, cy + 14, '#ffd75e', 2);
    U.px(ctx, cx + 18, cy + 14, 3, 3, '#ffd75e');
  }

  function drawNecklacePearls(ctx) {
    const pts = [[8, 6], [14, 10], [22, 13], [30, 13], [38, 10], [44, 6]];
    pts.forEach((p) => {
      U.pixelEllipse(ctx, p[0], p[1], 3, 3, '#05060c', 2);
      U.pixelEllipse(ctx, p[0], p[1], 2, 2, '#ffffff', 2);
    });
    U.line(ctx, 8, 6, 14, 10, '#cfe8ff', 1);
    U.line(ctx, 44, 6, 38, 10, '#cfe8ff', 1);
  }

  function drawNecklaceGold(ctx) {
    U.line(ctx, 8, 6, 24, 14, '#c99a1e', 2);
    U.line(ctx, 24, 14, 44, 6, '#c99a1e', 2);
    U.line(ctx, 8, 5, 24, 13, '#ffd75e', 1);
    U.line(ctx, 24, 13, 44, 5, '#ffd75e', 1);
    U.poly(ctx, [[24, 12], [28, 16], [24, 21], [20, 16]], '#ffd75e');
    U.px(ctx, 23, 15, 2, 2, '#fff3b0');
  }

  function drawNecklaceScarf(ctx) {
    U.poly(ctx, [[6, 6], [46, 6], [44, 15], [8, 15]], '#05060c');
    U.poly(ctx, [[8, 7], [44, 7], [42, 13], [10, 13]], '#c0392b');
    U.px(ctx, 10, 9, 32, 1, '#ff6f8a');
    U.poly(ctx, [[18, 13], [24, 13], [26, 22], [20, 22]], '#8e2a20');
    U.poly(ctx, [[20, 14], [23, 14], [24, 21], [21, 21]], '#ff6f8a');
  }

  function drawNecklaceCollar(ctx) {
    U.poly(ctx, [[8, 5], [44, 5], [42, 13], [10, 13]], '#05060c');
    U.poly(ctx, [[10, 6], [42, 6], [40, 12], [12, 12]], '#2a2338');
    [15, 23, 31, 39].forEach((x) => {
      U.tri(ctx, x, 6, x + 3, 0, x + 5, 6, '#c9d6e8');
      U.px(ctx, x + 2, 5, 2, 2, '#ffffff');
    });
    U.px(ctx, 24, 9, 3, 3, '#ff6f8a');
  }

  function drawFusionShrine(ctx) {
    // basamento
    U.px(ctx, 6, 78, 52, 8, '#070d18');
    U.px(ctx, 10, 72, 44, 7, '#182740');
    U.px(ctx, 14, 66, 36, 7, '#22324f');
    // pilastri
    U.px(ctx, 16, 30, 8, 38, '#0b1324');
    U.px(ctx, 18, 32, 4, 34, '#3b4f74');
    U.px(ctx, 40, 30, 8, 38, '#0b1324');
    U.px(ctx, 42, 32, 4, 34, '#3b4f74');
    // anello
    U.pixelEllipse(ctx, 32, 30, 22, 8, '#0b1324', 2);
    U.pixelEllipse(ctx, 32, 30, 18, 6, '#2f9bd6', 2);
    // cristallo centrale
    U.tri(ctx, 32, 4, 24, 26, 40, 26, '#0b1324');
    U.tri(ctx, 32, 8, 27, 25, 37, 25, '#8ff6ff');
    U.px(ctx, 30, 16, 4, 3, '#ffffff');
    U.px(ctx, 20, 52, 2, 2, '#9ffcff');
    U.px(ctx, 44, 58, 2, 2, '#9ffcff');
  }

  function drawFusionCore(ctx) {
    U.radial(ctx, 20, 20, 20, '#ffffff', '#6ff3ff', 0.95);
    U.pixelEllipse(ctx, 20, 20, 11, 11, '#0b1020', 2);
    U.pixelEllipse(ctx, 20, 20, 9, 9, '#ffffff', 2);
    U.pixelEllipse(ctx, 20, 20, 5, 5, '#9ffcff', 2);
    U.px(ctx, 18, 18, 4, 4, '#ffffff');
  }

  /* ==========================================================
     WORLD 3 — THE LAST SIGNAL
     ========================================================== */
  const VOID = {
    outline: '#04030c',
    dark: '#0a0a18',
    deep: '#11122a',
    mid: '#1c2142',
    light: '#33406e',
    cyan: '#6ff3ff',
    cyan2: '#d8ffff',
    magenta: '#ff9ae6',
    violet: '#8d7bff',
    gold: '#ffd27a'
  };

  function drawVoidSky(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#03030b');
    g.addColorStop(0.28, '#0a0920');
    g.addColorStop(0.55, '#1a1030');
    g.addColorStop(0.78, '#0d0a1e');
    g.addColorStop(1, '#05040c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    U.radial(ctx, 930, 190, 300, VOID.cyan, '#1a4f66', 0.1);
    U.radial(ctx, 260, 400, 340, VOID.magenta, '#5a2350', 0.1);
    U.radial(ctx, 640, 560, 420, VOID.violet, '#241540', 0.08);

    const r = U.rng(31337);
    // stelle
    for (let i = 0; i < 230; i++) {
      const x = r() * 1280;
      const y = r() * 620;
      const s = r() > 0.9 ? 2 : 1;
      const c = r() > 0.86 ? VOID.magenta : r() > 0.7 ? VOID.cyan : '#ffffff';
      U.px(ctx, x, y, s, s, U.alpha(c, 0.2 + r() * 0.7));
    }

    // luna-segnale rotta
    const mx = 962;
    const my = 186;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, mx, my, 120, VOID.cyan, VOID.violet, 0.1);
    ctx.restore();
    for (let i = 0; i < 7; i++) {
      const a0 = -2.6 + i * 0.62;
      const a1 = a0 + 0.42;
      ctx.strokeStyle = i % 2 ? 'rgba(255,154,230,0.28)' : 'rgba(111,243,255,0.32)';
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      ctx.arc(mx, my, 86 + (i % 3) * 10, a0, a1);
      ctx.stroke();
    }
    ctx.fillStyle = '#0b0c1e';
    ctx.beginPath();
    ctx.arc(mx, my, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(111,243,255,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mx, my, 58, -2.9, -0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,154,230,0.4)';
    ctx.beginPath();
    ctx.arc(mx, my, 58, 0.4, 1.6);
    ctx.stroke();
    U.px(ctx, mx - 18, my - 14, 5, 5, VOID.cyan2);
    U.px(ctx, mx + 24, my + 18, 3, 3, VOID.magenta);

    // crepe luminose sul cielo
    for (let i = 0; i < 7; i++) {
      const x = 60 + r() * 1160;
      const y = 40 + r() * 300;
      const len = 30 + r() * 110;
      U.line(ctx, x, y, x + len, y + (r() * 36 - 18), U.alpha(i % 2 ? VOID.cyan : VOID.magenta, 0.08), 1);
    }

    // cresta di relitti lontani
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 610);
    for (let x = 0; x <= 1280; x += 36) {
      ctx.lineTo(x, 600 - Math.sin(x * 0.012) * 24 - r() * 48);
    }
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fillStyle = '#070713';
    ctx.fill();

    const pg = ctx.createLinearGradient(0, 540, 0, 720);
    pg.addColorStop(0, 'rgba(111,243,255,0)');
    pg.addColorStop(0.55, 'rgba(111,243,255,0.04)');
    pg.addColorStop(1, 'rgba(4,3,12,0.72)');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 540, 1280, 180);
  }

  function drawVoidFar(ctx) {
    const r = U.rng(4501);
    const base = 460;
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(0, base);
    for (let x = 0; x <= 1280; x += 32) {
      ctx.lineTo(x, base - 30 - Math.sin(x * 0.01) * 20 - r() * 40);
    }
    ctx.lineTo(1280, 480);
    ctx.closePath();
    ctx.fillStyle = '#080814';
    ctx.fill();

    // monoliti spezzati
    for (let i = 0; i < 16; i++) {
      const x = r() * 1280;
      const w = 18 + r() * 46;
      const h = 70 + r() * 220;
      const top = base - h;
      const lean = (r() * 10 - 5);
      U.poly(ctx, [[x, base], [x + lean, top], [x + w + lean, top + 8 + r() * 20], [x + w, base]], '#0d0e20');
      U.poly(ctx, [[x + lean, top], [x + w * 0.55 + lean, top - 18 - r() * 20], [x + w + lean, top + 10], [x + w * 0.55 + lean, top + 26]], '#11132a');
      if (r() > 0.45) {
        U.px(ctx, x + w * 0.5, top + 24, 2, 10 + r() * 30, U.alpha(VOID.cyan, 0.35));
        U.px(ctx, x + w * 0.5 - 3, top + 30, 2, 2, U.alpha(VOID.magenta, 0.6));
      }
      if (r() > 0.55) {
        U.line(ctx, x + 4, base - 20, x + w * 0.5, top + 12, 'rgba(111,243,255,0.08)', 1);
      }
    }

    // detriti sospesi
    for (let i = 0; i < 22; i++) {
      const x = r() * 1280;
      const y = 80 + r() * 320;
      const s = 2 + r() * 5;
      U.poly(ctx, [[x, y], [x + s * 2, y + s], [x + s, y + s * 2], [x - s * 0.4, y + s]], r() > 0.5 ? '#141632' : '#0f1126');
      if (r() > 0.7) U.px(ctx, x + s, y + s, 1, 1, VOID.cyan);
    }

    // archi di segnale
    for (let i = 0; i < 3; i++) {
      const cx = 180 + r() * 900;
      const cy = 140 + r() * 160;
      ctx.strokeStyle = U.alpha(i % 2 ? VOID.magenta : VOID.cyan, 0.12);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 + i * 22, -2.4, -0.7);
      ctx.stroke();
    }
  }

  function drawVoidMid(ctx) {
    const r = U.rng(6607);
    const base = 540;
    // piloni del relè
    for (let i = 0; i < 12; i++) {
      const x = r() * 1600;
      const w = 40 + r() * 80;
      const h = 150 + r() * 300;
      const top = base - h;
      const lean = r() * 8 - 4;
      U.poly(ctx, [[x, base], [x + lean, top + 24], [x + w * 0.5 + lean, top], [x + w + lean, top + 30], [x + w, base]], '#0b0c1c');
      U.poly(ctx, [[x + 6, base], [x + lean + 8, top + 34], [x + w * 0.5 + lean, top + 12], [x + w * 0.5, base - 20]], '#121530');
      U.poly(ctx, [[x + w * 0.5 + lean, top + 12], [x + w + lean - 6, top + 38], [x + w - 6, base], [x + w * 0.5, base - 20]], '#151936');
      // fessure luminose
      U.line(ctx, x + w * 0.5 + lean, top + 22, x + w * 0.5, base - 12, U.alpha(VOID.cyan, 0.25), 2);
      for (let j = 0; j < 4; j++) {
        const ry = top + 40 + r() * (h * 0.6);
        U.px(ctx, x + w * (0.25 + r() * 0.5), ry, 2, 2, r() > 0.5 ? VOID.cyan : VOID.magenta);
      }
      // bracci del relè
      if (r() > 0.5) {
        const armY = top + 50 + r() * 60;
        U.line(ctx, x + w * 0.5, armY, x + w * 0.5 + (r() > 0.5 ? 60 : -60), armY - 24, U.alpha(VOID.cyan, 0.35), 3);
        U.px(ctx, x + w * 0.5 + (r() > 0.5 ? 58 : -58), armY - 24, 3, 3, VOID.cyan2);
      }
      // punta
      U.px(ctx, x + w * 0.5 + lean, top - 2, 3, 3, VOID.magenta);
    }

    // cavi sospesi
    for (let i = 0; i < 6; i++) {
      const x1 = r() * 1600;
      const y1 = 120 + r() * 220;
      ctx.strokeStyle = 'rgba(141,123,255,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(x1 + 160, y1 + 60, x1 + 320, y1 + r() * 30);
      ctx.stroke();
    }

    // schegge fluttuanti
    for (let i = 0; i < 14; i++) {
      const x = 40 + r() * 1500;
      const y = 80 + r() * 330;
      const s = 8 + r() * 12;
      U.poly(ctx, [[x, y], [x + s * 0.6, y - s], [x + s, y], [x + s * 0.4, y + s * 0.8]], '#0d0f24');
      U.line(ctx, x + s * 0.6, y - s + 2, x + s * 0.4, y + s * 0.5, U.alpha(VOID.cyan, 0.4), 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, x + s * 0.4, y + 4, s * 1.6, VOID.cyan, VOID.violet, 0.1);
      ctx.restore();
    }

    const bg = ctx.createLinearGradient(0, 280, 0, 540);
    bg.addColorStop(0, 'rgba(111,243,255,0)');
    bg.addColorStop(0.7, 'rgba(111,243,255,0.04)');
    bg.addColorStop(1, 'rgba(8,8,20,0.62)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 280, 1600, 260);
  }

  function drawVoidCanopy(ctx) {
    const r = U.rng(8207);
    for (let i = 0; i < 34; i++) {
      const x = r() * 1280;
      const w = 18 + r() * 58;
      const h = 24 + r() * 140;
      U.poly(ctx, [[x, 0], [x + w * 0.4, h * 0.65], [x + w, 0]], '#070712');
      U.line(ctx, x + w * 0.4, h * 0.4, x + w * 0.4, h * 0.65, U.alpha(VOID.cyan, 0.25), 1);
    }
    for (let i = 0; i < 12; i++) {
      const x = r() * 1280;
      const y = 40 + r() * 140;
      U.px(ctx, x, y, 2, 2, r() > 0.5 ? VOID.cyan : VOID.magenta);
    }
    const g = ctx.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, 'rgba(3,3,11,0.9)');
    g.addColorStop(1, 'rgba(3,3,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 180);
  }

  function drawVoidTileset(ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(i * 32, 0);
      if (i === 1 || i === 2) drawVoidTop(ctx, i === 2 ? 71 : 17);
      else if (i === 3 || i === 4) drawVoidFill(ctx, i === 4 ? 43 : 11);
      else if (i === 5 || i === 6) drawVoidPlatform(ctx, i === 6 ? 83 : 29);
      else if (i === 7) drawVoidStone(ctx);
      ctx.restore();
    }
  }

  function drawVoidTop(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#12142b');
    for (let i = 0; i < 22; i++) {
      U.px(ctx, r() * 32, 8 + r() * 23, 1, 1, r() > 0.5 ? '#22284c' : '#090a16');
    }
    // venature luminose
    U.line(ctx, 2, 12, 10, 16, U.alpha(VOID.cyan, 0.35), 1);
    U.line(ctx, 20, 22, 29, 18, U.alpha(VOID.magenta, 0.24), 1);
    U.px(ctx, 14, 24, 2, 2, VOID.cyan);
    // bordo superiore
    U.px(ctx, 0, 0, 32, 7, '#0b0d1d');
    U.px(ctx, 0, 0, 32, 3, '#26305a');
    U.px(ctx, 0, 0, 32, 1, '#6ff3ff');
    for (let x = 0; x < 32; x += 4) {
      if (r() > 0.55) U.px(ctx, x, 3 + r() * 5, 2, 2, '#3b4a80');
    }
    // detriti
    U.px(ctx, 7, 10, 3, 2, '#0a0b18');
    U.px(ctx, 24, 9, 2, 2, '#2a3158');
  }

  function drawVoidFill(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#0d0e1f');
    for (let i = 0; i < 30; i++) {
      U.px(ctx, r() * 32, r() * 32, 1, 1, r() > 0.55 ? '#1e2446' : '#070813');
    }
    [0, 11, 22].forEach((y) => {
      U.px(ctx, 0, y, 32, 2, '#060711');
      U.px(ctx, 0, y + 2, 32, 1, '#232a50');
      const joint = 4 + Math.floor(r() * 23);
      U.px(ctx, joint, y + 2, 1, 8, '#060711');
      U.px(ctx, joint + 1, y + 3, 1, 6, '#262e58');
    });
    U.cracks(ctx, 2, 6, 28, 24, seed + 9, '#04040c', 2);
    U.line(ctx, 4, 6, 12, 14, U.alpha(VOID.cyan, 0.22), 1);
    U.px(ctx, 22, 26, 1, 3, U.alpha(VOID.magenta, 0.35));
  }

  function drawVoidPlatform(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#11132a');
    U.px(ctx, 0, 0, 32, 4, '#2b3560');
    U.px(ctx, 0, 0, 32, 1, '#7ff8ff');
    U.px(ctx, 0, 5, 32, 3, '#080a18');
    U.px(ctx, 0, 8, 32, 13, '#1a1f3c');
    U.px(ctx, 0, 21, 32, 4, '#0f1124');
    U.px(ctx, 0, 25, 32, 7, '#070812');
    // travi
    for (let x = 3; x < 32; x += 10) {
      U.px(ctx, x, 9, 1, 12, '#0a0c1a');
      U.px(ctx, x + 1, 10, 1, 10, '#262e56');
      U.px(ctx, x + 4, 14, 2, 2, VOID.cyan);
    }
    // energia sotto la piattaforma
    U.px(ctx, 6, 23, 20, 1, U.alpha(VOID.cyan, 0.35));
    for (let i = 0; i < 3; i++) U.px(ctx, r() * 32, 4, 2, 1, VOID.magenta);
  }

  function drawVoidStone(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#0b0c1a');
    U.px(ctx, 0, 0, 32, 2, '#232a50');
    for (let y = 0; y < 32; y += 8) {
      for (let x = (y / 8) % 2 ? -5 : 0; x < 32; x += 12) {
        U.px(ctx, x + 2, y + 3, 9, 4, '#151936');
        U.px(ctx, x + 3, y + 3, 7, 1, '#2f3a66');
      }
    }
    U.line(ctx, 6, 6, 13, 14, U.alpha(VOID.cyan, 0.3), 1);
  }

  function drawVoidSpire(ctx) {
    const r = U.rng(6011);
    U.pixelEllipse(ctx, 32, 114, 22, 6, '#04040c', 2);
    U.pixelEllipse(ctx, 32, 112, 18, 4, '#0d0f24', 2);
    U.poly(ctx, [[32, 4], [50, 30], [47, 108], [17, 108], [14, 30]], '#060712');
    U.poly(ctx, [[32, 9], [45, 32], [42, 104], [22, 104], [19, 32]], '#141a36');
    U.poly(ctx, [[32, 9], [32, 56], [22, 104], [19, 32]], '#232c56');
    U.poly(ctx, [[32, 9], [45, 32], [42, 104], [32, 56]], '#1a2144');
    U.line(ctx, 32, 16, 32, 100, U.alpha(VOID.cyan, 0.5), 2);
    U.px(ctx, 31, 36, 4, 8, VOID.cyan);
    U.px(ctx, 30, 42, 6, 2, VOID.cyan2);
    for (let i = 0; i < 6; i++) {
      const y = 52 + i * 8;
      U.px(ctx, 32 + (i % 2 ? 4 : -4), y, 2, 2, i % 2 ? VOID.magenta : VOID.cyan);
    }
    // schegge laterali
    U.poly(ctx, [[13, 44], [7, 60], [16, 70]], '#0a0c1c');
    U.poly(ctx, [[51, 52], [58, 66], [49, 78]], '#0a0c1c');
    U.px(ctx, 8, 58, 2, 4, U.alpha(VOID.cyan, 0.6));
    U.px(ctx, 55, 64, 2, 4, U.alpha(VOID.magenta, 0.6));
  }

  function drawVoidCrate(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#0a0b18');
    U.px(ctx, 1, 1, 30, 30, '#161a34');
    U.px(ctx, 2, 2, 28, 4, '#2a3158');
    U.px(ctx, 2, 27, 28, 3, '#0c0e1c');
    U.line(ctx, 5, 5, 12, 15, U.alpha(VOID.cyan, 0.7), 1);
    U.line(ctx, 12, 15, 9, 26, U.alpha(VOID.cyan, 0.5), 1);
    U.line(ctx, 12, 15, 24, 13, U.alpha(VOID.magenta, 0.4), 1);
    U.px(ctx, 15, 8, 3, 3, VOID.cyan);
    U.px(ctx, 22, 20, 2, 2, VOID.magenta);
    // borchie
    [[5, 5], [25, 5], [5, 25], [25, 25]].forEach((p) => {
      U.px(ctx, p[0], p[1], 2, 2, '#05040f');
      U.px(ctx, p[0], p[1], 1, 1, '#8e8372');
    });
  }

  function drawVoidCluster(ctx) {    const r = U.rng(6029);
    U.radial(ctx, 36, 30, 34, VOID.cyan, VOID.violet, 0.08);
    const shards = [
      [36, 26, 26, 14],
      [18, 38, 18, 12],
      [54, 40, 20, 15],
      [30, 48, 14, 9]
    ];
    shards.forEach((s, i) => {
      const x = s[0];
      const y = s[1];
      const w = s[2];
      const h = s[3];
      U.poly(ctx, [[x, y - h], [x + w * 0.5, y], [x, y + h], [x - w * 0.5, y]], '#060712');
      U.poly(ctx, [[x, y - h + 2], [x + w * 0.5 - 2, y], [x, y + h - 2], [x - w * 0.5 + 2, y]], i % 2 ? '#232c56' : '#1a2144');
      U.line(ctx, x, y - h + 4, x, y + h - 4, U.alpha(i % 2 ? VOID.magenta : VOID.cyan, 0.55), 1);
    });
    for (let i = 0; i < 8; i++) {
      U.px(ctx, r() * 72, r() * 56, 1, 1, r() > 0.5 ? VOID.cyan : VOID.magenta);
    }
  }

  function drawWisp(ctx) {
    const r = U.rng(6121);
    U.radial(ctx, 23, 23, 22, VOID.cyan, VOID.violet, 0.3);
    // scia
    for (let i = 0; i < 5; i++) {
      U.px(ctx, 6 + i * 3, 38 - i * 2, 2, 2, U.alpha(VOID.cyan, 0.12 + i * 0.06));
    }
    // corpo
    U.pixelEllipse(ctx, 23, 23, 14, 16, '#05040f', 2);
    U.pixelEllipse(ctx, 23, 22, 11, 13, '#11142c', 2);
    U.pixelEllipse(ctx, 23, 21, 8, 10, '#1e2a52', 2);
    // anello
    ctx.strokeStyle = U.alpha(VOID.cyan, 0.75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(23, 24, 16, 7, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    // occhio
    U.radial(ctx, 23, 22, 7, VOID.magenta, VOID.violet, 0.8);
    U.pixelEllipse(ctx, 23, 22, 4, 5, '#fff0ff', 2);
    U.pixelEllipse(ctx, 23, 22, 2, 3, VOID.magenta, 2);
    U.px(ctx, 21, 20, 2, 2, '#ffffff');
    // rune
    U.px(ctx, 9, 20, 2, 2, VOID.cyan);
    U.px(ctx, 34, 28, 2, 2, VOID.magenta);
    for (let i = 0; i < 5; i++) {
      U.px(ctx, r() * 46, r() * 46, 1, 1, VOID.cyan);
    }
  }

  function drawSentinel(ctx) {
    const r = U.rng(6151);
    U.radial(ctx, 34, 38, 34, VOID.magenta, VOID.violet, 0.1);
    U.pixelEllipse(ctx, 34, 67, 22, 5, '#03030a', 2);
    // gambe
    U.poly(ctx, [[22, 50], [30, 50], [28, 68], [18, 68]], '#05040f');
    U.poly(ctx, [[38, 50], [46, 50], [50, 68], [40, 68]], '#05040f');
    U.poly(ctx, [[24, 52], [29, 52], [27, 66], [20, 66]], '#151a36');
    U.poly(ctx, [[39, 52], [44, 52], [48, 66], [41, 66]], '#151a36');
    U.px(ctx, 19, 66, 10, 2, '#2c3560');
    U.px(ctx, 40, 66, 10, 2, '#2c3560');
    // torso obelisco
    U.poly(ctx, [[34, 8], [50, 26], [46, 58], [22, 58], [18, 26]], '#04040d');
    U.poly(ctx, [[34, 12], [46, 28], [42, 54], [26, 54], [22, 28]], '#121630');
    U.poly(ctx, [[34, 12], [34, 38], [26, 54], [22, 28]], '#1e2648');
    U.poly(ctx, [[34, 12], [46, 28], [42, 54], [34, 38]], '#181e3c');
    // braccia
    U.poly(ctx, [[18, 26], [10, 32], [6, 52], [14, 54], [20, 38]], '#04040d');
    U.poly(ctx, [[50, 26], [58, 32], [62, 52], [54, 54], [48, 38]], '#04040d');
    U.poly(ctx, [[14, 30], [9, 36], [8, 50], [12, 50], [17, 36]], '#171d3a');
    U.poly(ctx, [[54, 30], [59, 36], [60, 50], [56, 50], [51, 36]], '#171d3a');
    // nucleo
    U.radial(ctx, 34, 36, 12, VOID.cyan, VOID.magenta, 0.9);
    U.pixelEllipse(ctx, 34, 36, 7, 9, '#e8ffff', 2);
    U.pixelEllipse(ctx, 34, 36, 4, 6, VOID.cyan, 2);
    U.px(ctx, 33, 32, 2, 4, '#ffffff');
    // rune e crepe
    U.line(ctx, 34, 13, 34, 29, U.alpha(VOID.cyan, 0.6), 1);
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1;
      U.px(ctx, 34 + side * (5 + r() * 10), 30 + r() * 22, 2, 2, side > 0 ? VOID.magenta : VOID.cyan);
    }
    U.px(ctx, 30, 20, 3, 2, '#33406e');
    U.px(ctx, 36, 48, 4, 2, '#33406e');
  }

  function drawChronoMite(ctx) {
    const r = U.rng(6217);
    U.radial(ctx, 23, 23, 22, VOID.cyan, '#2f6f9e', 0.2);
    // ali
    ctx.save();
    ctx.globalAlpha = 0.45;
    U.poly(ctx, [[18, 22], [2, 10], [8, 26], [18, 28]], '#9fe8ff');
    U.poly(ctx, [[28, 22], [44, 10], [38, 26], [28, 28]], '#9fe8ff');
    ctx.restore();
    // zampe
    U.line(ctx, 16, 34, 8, 43, '#071224', 2);
    U.line(ctx, 30, 34, 38, 43, '#071224', 2);
    U.line(ctx, 20, 36, 15, 45, '#2f6f9e', 1);
    U.line(ctx, 26, 36, 31, 45, '#2f6f9e', 1);
    // corpo-orologio
    U.pixelEllipse(ctx, 23, 24, 14, 14, '#05040f', 2);
    U.pixelEllipse(ctx, 23, 24, 11, 11, '#c9a878', 2);
    U.pixelEllipse(ctx, 23, 24, 9, 9, '#e8dcc0', 2);
    U.pixelEllipse(ctx, 23, 24, 7, 7, '#1a2b3e', 2);
    // quadrante
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      U.px(ctx, 23 + Math.cos(a) * 9 - 1, 24 + Math.sin(a) * 9 - 1, 2, 2, '#ffd166');
    }
    U.line(ctx, 23, 24, 28, 19, '#eaffff', 2);
    U.line(ctx, 23, 24, 19, 28, '#9fe8ff', 2);
    U.px(ctx, 22, 22, 3, 3, '#ffffff');
    // occhio
    U.radial(ctx, 23, 8, 5, VOID.magenta, VOID.violet, 0.7);
    U.pixelEllipse(ctx, 23, 8, 3, 3, '#fff0ff', 2);
    U.pixelEllipse(ctx, 23, 8, 1, 1, VOID.magenta, 2);
    for (let i = 0; i < 6; i++) {
      U.px(ctx, r() * 46, r() * 46, 1, 1, VOID.cyan);
    }
  }

  function drawBlastGrub(ctx) {
    const r = U.rng(6247);
    U.radial(ctx, 28, 24, 24, '#ffc45e', '#a65a1f', 0.18);
    // zampe
    U.line(ctx, 14, 38, 8, 46, '#2a1408', 3);
    U.line(ctx, 24, 40, 20, 47, '#2a1408', 3);
    U.line(ctx, 34, 40, 38, 47, '#2a1408', 3);
    U.line(ctx, 44, 38, 50, 46, '#2a1408', 3);
    // corpo a segmenti
    U.pixelEllipse(ctx, 27, 30, 22, 14, '#2a1408', 2);
    for (let i = 0; i < 5; i++) {
      U.pixelEllipse(ctx, 10 + i * 9, 30 - (i % 2) * 2, 8, 11, i % 2 ? '#a65a1f' : '#c9772b', 2);
    }
    U.pixelEllipse(ctx, 38, 22, 11, 9, '#2a1408', 2);
    U.pixelEllipse(ctx, 38, 21, 8, 7, '#ffc45e', 2);
    U.px(ctx, 34, 18, 5, 3, '#fff0b8');
    // testa
    U.pixelEllipse(ctx, 46, 30, 10, 9, '#2a1408', 2);
    U.pixelEllipse(ctx, 46, 29, 7, 6, '#c9772b', 2);
    U.px(ctx, 43, 27, 2, 2, '#2a1408');
    U.px(ctx, 49, 27, 2, 2, '#2a1408');
    U.px(ctx, 45, 32, 4, 2, '#2a1408');
    // miccia sulla sacca
    U.line(ctx, 38, 14, 42, 6, '#2a1408', 2);
    U.px(ctx, 42, 4, 3, 3, '#ff8a3d');
    U.px(ctx, 43, 3, 1, 1, '#ffffff');
    // macchie
    for (let i = 0; i < 8; i++) {
      U.px(ctx, 8 + r() * 38, 22 + r() * 16, 2, 2, i % 2 ? '#ffc45e' : '#2a1408');
    }
  }

  function drawFrostMoth(ctx) {
    U.radial(ctx, 23, 24, 22, '#d8ffff', '#3f6fae', 0.22);
    ctx.globalAlpha = 0.55;
    U.poly(ctx, [[20, 22], [2, 8], [8, 28], [20, 28]], '#bffcff');
    U.poly(ctx, [[26, 22], [44, 8], [38, 28], [26, 28]], '#bffcff');
    ctx.globalAlpha = 1;
    U.pixelEllipse(ctx, 23, 26, 10, 12, '#07142a', 2);
    U.pixelEllipse(ctx, 23, 25, 7, 9, '#a8e8ff', 2);
    U.px(ctx, 20, 22, 2, 2, '#ffffff');
    U.px(ctx, 25, 22, 2, 2, '#ffffff');
    U.line(ctx, 23, 14, 18, 7, '#ffffff', 1);
    U.line(ctx, 23, 14, 28, 7, '#ffffff', 1);
    U.px(ctx, 17, 5, 2, 2, '#eaffff');
    U.px(ctx, 28, 5, 2, 2, '#eaffff');
    for (let i = 0; i < 5; i++) U.px(ctx, 6 + i * 7, 36 + (i % 2) * 3, 1, 1, '#d8ffff');
  }

  function drawPrismRay(ctx) {
    U.radial(ctx, 28, 22, 24, '#ff8ab0', '#8f1f4f', 0.2);
    U.poly(ctx, [[28, 4], [47, 22], [28, 40], [9, 22]], '#2a0714');
    U.poly(ctx, [[28, 8], [42, 22], [28, 36], [14, 22]], '#ff5f8a');
    U.poly(ctx, [[28, 8], [28, 22], [14, 22]], '#fff0f6');
    U.poly(ctx, [[28, 22], [42, 22], [28, 36]], '#b02a5f');
    U.pixelEllipse(ctx, 28, 22, 5, 6, '#2a0714', 2);
    U.px(ctx, 27, 20, 3, 3, '#ffffff');
    U.px(ctx, 5, 22, 7, 2, '#ff8ab0');
    U.px(ctx, 44, 22, 7, 2, '#ff8ab0');
  }

  function drawMineSnail(ctx) {
    U.radial(ctx, 26, 26, 22, '#ffe066', '#8f6a1f', 0.18);
    U.pixelEllipse(ctx, 18, 30, 16, 10, '#2a2008', 2);
    U.pixelEllipse(ctx, 18, 29, 13, 7, '#c9a878', 2);
    U.pixelEllipse(ctx, 38, 30, 9, 8, '#2a2008', 2);
    U.pixelEllipse(ctx, 38, 29, 6, 5, '#ffd166', 2);
    U.pixelEllipse(ctx, 20, 17, 11, 10, '#2a2008', 2);
    U.pixelEllipse(ctx, 20, 16, 8, 7, '#ffd166', 2);
    U.px(ctx, 17, 14, 2, 2, '#2a2008');
    U.px(ctx, 22, 14, 2, 2, '#2a2008');
    U.line(ctx, 24, 8, 28, 3, '#2a2008', 2);
    U.px(ctx, 28, 1, 3, 3, '#ff8a3d');
    U.line(ctx, 38, 34, 42, 40, '#2a2008', 2);
    U.line(ctx, 32, 34, 28, 40, '#2a2008', 2);
  }

  function drawAegisCrab(ctx) {
    U.radial(ctx, 30, 26, 24, '#d8ffc8', '#3f7f3f', 0.18);
    U.pixelEllipse(ctx, 30, 28, 16, 11, '#0a2408', 2);
    U.pixelEllipse(ctx, 30, 27, 12, 8, '#b8ff9f', 2);
    U.poly(ctx, [[12, 20], [2, 12], [6, 30], [16, 28]], '#0a2408');
    U.poly(ctx, [[48, 20], [58, 12], [54, 30], [44, 28]], '#0a2408');
    U.poly(ctx, [[14, 21], [6, 15], [9, 27], [16, 26]], '#b8ff9f');
    U.poly(ctx, [[46, 21], [54, 15], [51, 27], [44, 26]], '#b8ff9f');
    U.poly(ctx, [[22, 12], [30, 4], [38, 12], [34, 26], [26, 26]], '#ffffff');
    U.line(ctx, 30, 8, 30, 22, '#8fbf8f', 1);
    U.px(ctx, 26, 18, 3, 3, '#0a2408');
    U.px(ctx, 32, 18, 3, 3, '#0a2408');
    for (let i = 0; i < 3; i++) {
      U.line(ctx, 18 + i * 10, 38, 14 + i * 12, 46, '#0a2408', 2);
    }
  }

  function drawGaleWisp(ctx) {
    U.radial(ctx, 23, 23, 22, '#eaffff', '#5f9fae', 0.2);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = U.alpha('#d8ffff', 0.7 - i * 0.15);
      ctx.lineWidth = 3 - i * 0.5;
      ctx.beginPath();
      ctx.arc(23, 23, 6 + i * 5, -0.4 + i * 0.5, 2.4 + i * 0.5);
      ctx.stroke();
    }
    U.pixelEllipse(ctx, 23, 23, 6, 6, '#0a2228', 2);
    U.pixelEllipse(ctx, 23, 23, 4, 4, '#eaffff', 2);
    U.px(ctx, 22, 21, 2, 2, '#ffffff');
    U.px(ctx, 6, 30, 3, 2, '#d8ffff');
    U.px(ctx, 38, 12, 3, 2, '#d8ffff');
    U.px(ctx, 34, 36, 2, 2, '#ffffff');
  }

  function drawVoltEel(ctx) {
    U.radial(ctx, 29, 20, 24, '#f0ff8a', '#8f9f1f', 0.2);
    ctx.strokeStyle = '#1f2408';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(4, 26);
    ctx.quadraticCurveTo(16, 2, 30, 20);
    ctx.quadraticCurveTo(44, 38, 54, 16);
    ctx.stroke();
    ctx.strokeStyle = '#e8ff5e';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#fbffd0';
    ctx.lineWidth = 2;
    ctx.stroke();
    U.pixelEllipse(ctx, 54, 16, 6, 5, '#1f2408', 2);
    U.px(ctx, 55, 14, 3, 3, '#ffffff');
    U.px(ctx, 12, 10, 3, 3, '#ffffff');
    U.px(ctx, 30, 36, 3, 3, '#e8ff5e');
    U.line(ctx, 20, 20, 24, 14, '#ffffff', 1);
    U.line(ctx, 40, 28, 44, 22, '#ffffff', 1);
  }

  function drawCinderBeetle(ctx) {
    U.radial(ctx, 27, 24, 22, '#ffb347', '#8f2a1f', 0.2);
    U.pixelEllipse(ctx, 27, 28, 18, 12, '#2a0a08', 2);
    U.pixelEllipse(ctx, 27, 27, 14, 9, '#ff7a3d', 2);
    U.line(ctx, 27, 18, 27, 36, '#2a0a08', 2);
    U.px(ctx, 22, 24, 4, 4, '#ffe066');
    U.px(ctx, 32, 27, 3, 3, '#ffc45e');
    U.poly(ctx, [[13, 24], [2, 18], [6, 34], [16, 30]], '#2a0a08');
    U.poly(ctx, [[41, 24], [52, 18], [48, 34], [38, 30]], '#2a0a08');
    U.pixelEllipse(ctx, 27, 12, 8, 6, '#2a0a08', 2);
    U.pixelEllipse(ctx, 27, 11, 5, 4, '#ffc45e', 2);
    U.px(ctx, 24, 10, 2, 2, '#2a0a08');
    U.px(ctx, 29, 10, 2, 2, '#2a0a08');
    for (let i = 0; i < 4; i++) U.px(ctx, 12 + i * 10, 38, 2, 3, '#2a0a08');
  }

  function drawPhaseCat(ctx) {
    U.radial(ctx, 25, 24, 22, '#d8b8ff', '#5f2f9f', 0.2);
    U.pixelEllipse(ctx, 25, 28, 14, 12, '#16082a', 2);
    U.pixelEllipse(ctx, 25, 27, 10, 9, '#c08bff', 2);
    U.poly(ctx, [[14, 20], [10, 6], [20, 16]], '#16082a');
    U.poly(ctx, [[36, 20], [40, 6], [30, 16]], '#16082a');
    U.poly(ctx, [[16, 18], [13, 9], [20, 16]], '#f0e0ff');
    U.poly(ctx, [[34, 18], [37, 9], [30, 16]], '#f0e0ff');
    U.px(ctx, 20, 24, 3, 2, '#16082a');
    U.px(ctx, 28, 24, 3, 2, '#16082a');
    U.px(ctx, 24, 29, 3, 2, '#ff9ae6');
    U.px(ctx, 18, 22, 2, 2, '#ffffff');
    U.px(ctx, 31, 22, 2, 2, '#ffffff');
    ctx.strokeStyle = '#c08bff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(38, 32);
    ctx.quadraticCurveTo(48, 26, 44, 40);
    ctx.stroke();
    U.px(ctx, 8, 32, 2, 2, '#d8b8ff');
    U.px(ctx, 42, 8, 2, 2, '#d8b8ff');
  }

  function drawChimeMoth(ctx) {
    U.radial(ctx, 23, 24, 22, '#ffc8f0', '#9f3f7f', 0.2);
    ctx.globalAlpha = 0.6;
    U.poly(ctx, [[20, 22], [2, 6], [8, 28], [20, 28]], '#ff9ae6');
    U.poly(ctx, [[26, 22], [44, 6], [38, 28], [26, 28]], '#ff9ae6');
    ctx.globalAlpha = 1;
    U.pixelEllipse(ctx, 23, 26, 9, 11, '#2a081e', 2);
    U.pixelEllipse(ctx, 23, 25, 6, 8, '#ff9ae6', 2);
    U.px(ctx, 20, 22, 2, 2, '#ffffff');
    U.px(ctx, 25, 22, 2, 2, '#ffffff');
    U.line(ctx, 23, 14, 20, 6, '#ffffff', 1);
    U.line(ctx, 23, 14, 26, 6, '#ffffff', 1);
    U.pixelEllipse(ctx, 23, 4, 4, 4, '#ffe8f6', 2);
    U.px(ctx, 22, 2, 2, 2, '#ffffff');
    U.px(ctx, 8, 34, 2, 2, '#ffc8f0');
    U.px(ctx, 36, 34, 2, 2, '#ffc8f0');
  }

  function drawToxicSlug(ctx) {
    U.radial(ctx, 28, 22, 22, '#b8ff8a', '#3f7f1f', 0.2);
    U.pixelEllipse(ctx, 26, 26, 20, 10, '#0a2408', 2);
    U.pixelEllipse(ctx, 26, 25, 16, 7, '#8dff5e', 2);
    U.pixelEllipse(ctx, 42, 26, 8, 7, '#0a2408', 2);
    U.pixelEllipse(ctx, 42, 25, 5, 4, '#b8ff8a', 2);
    U.px(ctx, 40, 24, 2, 2, '#0a2408');
    U.px(ctx, 44, 24, 2, 2, '#0a2408');
    U.px(ctx, 18, 22, 5, 4, '#b8ff8a');
    U.px(ctx, 30, 21, 4, 3, '#b8ff8a');
    U.line(ctx, 40, 16, 44, 10, '#0a2408', 1);
    U.line(ctx, 44, 10, 40, 6, '#0a2408', 1);
    U.px(ctx, 39, 5, 3, 3, '#b8ff8a');
    for (let i = 0; i < 4; i++) U.px(ctx, 10 + i * 8, 36, 2, 2, '#3f7f1f');
    U.px(ctx, 8, 34, 2, 2, '#8dff5e');
  }

  function drawLaser(ctx) {
    U.radial(ctx, 16, 5, 8, '#ff8ab0', '#8f1f4f', 0.5);
    U.px(ctx, 0, 3, 32, 4, '#2a0714');
    U.px(ctx, 2, 4, 28, 2, '#ff5f8a');
    U.px(ctx, 4, 4, 22, 1, '#fff0f6');
    U.px(ctx, 28, 2, 3, 6, '#ffffff');
  }

  function drawVenom(ctx) {
    U.radial(ctx, 9, 9, 8, '#b8ff8a', '#3f7f1f', 0.5);
    U.pixelEllipse(ctx, 9, 10, 6, 6, '#0a2408', 2);
    U.pixelEllipse(ctx, 9, 9, 4, 4, '#8dff5e', 2);
    U.px(ctx, 7, 7, 2, 2, '#f0ffd8');
    U.px(ctx, 14, 14, 2, 2, '#8dff5e');
  }

  function drawBomb(ctx) {
    U.radial(ctx, 11, 13, 10, '#ffc45e', '#a65a1f', 0.35);
    U.pixelEllipse(ctx, 11, 13, 9, 9, '#1a1008', 2);
    U.pixelEllipse(ctx, 11, 13, 7, 7, '#3a2410', 2);
    U.px(ctx, 8, 9, 4, 4, '#ffc45e');
    U.px(ctx, 7, 8, 2, 2, '#fff0b8');
    U.line(ctx, 14, 6, 17, 2, '#2a1408', 2);
    U.px(ctx, 17, 0, 3, 3, '#ff8a3d');
    U.px(ctx, 18, -1, 1, 1, '#ffffff');
  }

  function drawBlastWall(ctx) {
    const r = U.rng(6311);
    U.px(ctx, 0, 0, 32, 64, '#140d0a');
    for (let y = 0; y < 64; y += 8) {
      for (let x = (y / 8) % 2 ? -6 : 0; x < 32; x += 14) {
        U.px(ctx, x + 2, y + 2, 12, 5, '#2a1a12');
        U.px(ctx, x + 3, y + 2, 10, 1, '#4a3020');
      }
    }
    U.line(ctx, 5, 4, 14, 18, '#ff8a3d', 2);
    U.line(ctx, 14, 18, 9, 34, '#ffc45e', 1);
    U.line(ctx, 9, 34, 20, 48, '#ff8a3d', 2);
    U.line(ctx, 20, 48, 16, 62, '#a65a1f', 1);
    U.line(ctx, 24, 8, 19, 26, '#ffc45e', 1);
    for (let i = 0; i < 5; i++) {
      U.px(ctx, 4 + r() * 24, 6 + r() * 52, 2, 2, '#ffc45e');
    }
    U.px(ctx, 0, 0, 3, 64, '#ff8a3d');
    U.px(ctx, 29, 0, 3, 64, '#ff8a3d');
  }

  function drawTimeGate(ctx) {
    U.px(ctx, 0, 0, 32, 64, '#071224');
    U.px(ctx, 2, 2, 28, 60, '#0e2a44');
    U.px(ctx, 4, 4, 24, 56, '#1a4a6a');
    for (let y = 8; y < 64; y += 16) {
      U.px(ctx, 15, y, 2, 10, '#9fe8ff');
      U.px(ctx, 13, y + 3, 6, 2, '#bffcff');
    }
    U.line(ctx, 8, 6, 24, 58, 'rgba(159,232,255,0.5)', 1);
    U.line(ctx, 24, 6, 8, 58, 'rgba(159,232,255,0.35)', 1);
    for (let i = 0; i < 6; i++) {
      U.px(ctx, 5 + (i % 2) * 21, 10 + i * 9, 2, 2, '#ffd166');
    }
    U.px(ctx, 0, 0, 32, 2, '#bffcff');
    U.px(ctx, 0, 62, 32, 2, '#bffcff');
  }

  function drawEchoBoss(ctx) {
    const r = U.rng(6661);
    // alone
    U.radial(ctx, 130, 126, 124, VOID.cyan, '#451a5e', 0.16);

    // corona di schegge sospese
    const crown = [];
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.86 + (i / 8) * Math.PI * 0.72;
      const cx = 130 + Math.cos(a) * 104;
      const cy = 92 + Math.sin(a) * 64;
      crown.push([cx, cy, 6 + (i % 3) * 3, 12 + (i % 4) * 6]);
    }
    crown.forEach((c, i) => {
      const x = c[0];
      const y = c[1];
      const w = c[2];
      const h = c[3];
      U.poly(ctx, [[x, y - h], [x + w, y], [x, y + h], [x - w, y]], '#05040f');
      U.poly(ctx, [[x, y - h + 2], [x + w - 2, y], [x, y + h - 2], [x - w + 2, y]], i % 2 ? '#2a2350' : '#173a52');
      U.line(ctx, x, y - h + 3, x, y + h - 3, i % 2 ? VOID.magenta : VOID.cyan, 1);
      U.px(ctx, x - 1, y - h + 1, 2, 2, '#ffffff');
    });
    // fili della corona
    ctx.strokeStyle = 'rgba(111,243,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(130, 128, 110, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,154,230,0.18)';
    ctx.beginPath();
    ctx.arc(130, 128, 122, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // corpo gelatinoso gigante
    U.pixelEllipse(ctx, 130, 186, 92, 70, '#05040f', 3);
    U.pixelEllipse(ctx, 130, 184, 86, 64, '#0f1030', 3);
    U.pixelEllipse(ctx, 130, 180, 78, 56, '#191a48', 3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 130, 180, 64, VOID.violet, '#1a1440', 0.18);
    ctx.restore();

    // nucleo nel petto
    U.radial(ctx, 130, 190, 34, VOID.magenta, VOID.violet, 0.55);
    U.pixelEllipse(ctx, 130, 190, 18, 22, '#07030f', 2);
    U.pixelEllipse(ctx, 130, 190, 14, 18, '#3a1a5e', 2);
    U.pixelEllipse(ctx, 130, 190, 9, 13, VOID.magenta, 2);
    U.pixelEllipse(ctx, 130, 188, 4, 7, '#fff0ff', 2);
    U.px(ctx, 127, 182, 3, 5, '#ffffff');

    // macchie e crepe sul corpo
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2;
      const rr = 24 + r() * 56;
      U.px(ctx, 130 + Math.cos(a) * rr, 178 + Math.sin(a) * rr * 0.72, 2, 2, r() > 0.5 ? '#2a3f66' : '#241a4a');
    }
    U.line(ctx, 70, 150, 92, 176, U.alpha(VOID.cyan, 0.35), 2);
    U.line(ctx, 66, 196, 88, 214, U.alpha(VOID.magenta, 0.3), 2);
    U.line(ctx, 194, 162, 174, 186, U.alpha(VOID.cyan, 0.28), 2);

    // faccia
    U.pixelEllipse(ctx, 130, 122, 54, 46, '#05040f', 3);
    U.pixelEllipse(ctx, 130, 120, 49, 41, '#121434', 3);
    U.pixelEllipse(ctx, 130, 118, 44, 36, '#1c214c', 3);
    // occhi grandi
    [106, 154].forEach((ex) => {
      U.pixelEllipse(ctx, ex, 114, 15, 17, '#05040f', 2);
      U.pixelEllipse(ctx, ex, 114, 11, 13, '#2a0f3a', 2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      U.radial(ctx, ex, 114, 15, VOID.cyan, VOID.magenta, 0.7);
      ctx.restore();
      U.pixelEllipse(ctx, ex, 114, 6, 9, VOID.cyan2, 2);
      U.px(ctx, ex - 2, 109, 4, 6, '#ffffff');
    });
    // terzo occhio
    U.pixelEllipse(ctx, 130, 92, 7, 9, '#05040f', 2);
    U.pixelEllipse(ctx, 130, 92, 4, 6, VOID.magenta, 2);
    U.px(ctx, 129, 89, 2, 3, '#ffffff');

    // bocca frastagliata
    const mouth = [
      [108, 136], [116, 142], [113, 150], [122, 145], [128, 152],
      [134, 145], [141, 150], [138, 142], [148, 136], [138, 132], [120, 132]
    ];
    U.poly(ctx, mouth, '#05040f');
    const inner = [
      [114, 138], [120, 142], [118, 147], [125, 144], [130, 149],
      [135, 144], [142, 147], [140, 142], [144, 138], [132, 136], [122, 136]
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 130, 142, 28, VOID.magenta, '#6a1a6a', 0.45);
    ctx.restore();
    U.poly(ctx, inner, VOID.magenta);
    U.px(ctx, 120, 138, 20, 2, '#ffe0ff');
    [123, 130, 137].forEach((x) => U.px(ctx, x, 140, 2, 5, '#05040f'));

    // braccia/tentacoli
    const arms = [
      [[82, 164], [52, 176], [36, 210], [52, 226], [70, 200]],
      [[178, 164], [208, 176], [224, 210], [208, 226], [190, 200]]
    ];
    arms.forEach((pts, side) => {
      U.poly(ctx, pts, '#05040f');
      U.poly(ctx, [
        [pts[0][0] + (side ? -4 : 4), pts[0][1] + 4],
        [pts[1][0] + (side ? -2 : 2), pts[1][1] + 4],
        [pts[2][0] + (side ? -4 : 4), pts[2][1]],
        [pts[3][0] + (side ? -4 : 4), pts[3][1] - 4],
        [pts[4][0] + (side ? -2 : 2), pts[4][1] - 2]
      ], '#171a40');
      U.line(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], U.alpha(VOID.cyan, 0.3), 2);
      U.px(ctx, pts[2][0], pts[2][1], 3, 3, side ? VOID.magenta : VOID.cyan);
    });

    // base/tentacoli inferiori
    for (let i = 0; i < 7; i++) {
      const x = 64 + i * 22;
      const wob = (i % 2 ? 1 : -1) * 8;
      U.poly(ctx, [[x - 7, 236], [x + 7, 236], [x + wob, 262], [x - 6 + wob, 262]], '#05040f');
      U.poly(ctx, [[x - 3, 238], [x + 4, 238], [x + wob + 1, 258], [x - 3 + wob, 258]], '#151936');
      U.px(ctx, x - 1, 246, 2, 8, U.alpha(i % 2 ? VOID.magenta : VOID.cyan, 0.45));
    }

    // scintille
    for (let i = 0; i < 20; i++) {
      const a = r() * Math.PI * 2;
      const rr = 60 + r() * 70;
      U.px(ctx, 130 + Math.cos(a) * rr, 130 + Math.sin(a) * rr * 0.8, 1, 1, r() > 0.5 ? VOID.cyan : VOID.magenta);
    }
  }

  function drawEchoOrb(ctx) {
    U.radial(ctx, 12, 12, 12, VOID.magenta, VOID.violet, 0.6);
    U.pixelEllipse(ctx, 12, 12, 8, 8, '#06040f', 2);
    U.pixelEllipse(ctx, 12, 12, 6, 6, '#2a1648', 2);
    U.pixelEllipse(ctx, 12, 12, 3, 3, VOID.cyan2, 2);
    U.px(ctx, 10, 9, 2, 2, '#ffffff');
    U.px(ctx, 18, 16, 2, 2, U.alpha(VOID.magenta, 0.7));
  }


  /* ==========================================================
     WORLD 4 — EMBER FOUNDRY
     ========================================================== */
  const FORGE = {
    outline: '#0a0505',
    dark: '#1a0d0a',
    iron: '#3a2a24',
    ironLight: '#6a4a38',
    steel: '#4a4a52',
    steelLight: '#8a8a96',
    lava: '#ff6a3d',
    lava2: '#ffd166',
    ember: '#ffb347',
    glow: '#ff8a3d'
  };

  function drawForgeSky(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#0a0508');
    g.addColorStop(0.3, '#1a0a0c');
    g.addColorStop(0.58, '#3a120c');
    g.addColorStop(0.8, '#1a0908');
    g.addColorStop(1, '#080304');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    U.radial(ctx, 930, 520, 420, FORGE.lava, '#5a1a0a', 0.22);
    U.radial(ctx, 260, 300, 360, '#ffd166', '#6a2a0a', 0.08);
    U.radial(ctx, 640, 160, 400, '#ff6a3d', '#2a0808', 0.06);

    const r = U.rng(4711);
    for (let i = 0; i < 190; i++) {
      const x = r() * 1280;
      const y = r() * 560;
      const s = r() > 0.92 ? 2 : 1;
      U.px(ctx, x, y, s, s, U.alpha(r() > 0.6 ? FORGE.lava2 : '#ffb347', 0.15 + r() * 0.6));
    }
    // fumo
    for (let i = 0; i < 10; i++) {
      const x = 80 + r() * 1120;
      const y = 80 + r() * 260;
      ctx.save();
      ctx.globalAlpha = 0.08 + r() * 0.08;
      U.radial(ctx, x, y, 60 + r() * 80, '#2a1a18', '#0a0505', 0.5);
      ctx.restore();
    }
    // bagliore fornace
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 980, 560, 220, '#ff6a3d', '#5a1a0a', 0.24);
    ctx.restore();
    // cresta industria
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 610);
    for (let x = 0; x <= 1280; x += 40) {
      ctx.lineTo(x, 600 - Math.sin(x * 0.01) * 18 - r() * 46);
    }
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fillStyle = '#0d0606';
    ctx.fill();
    const pg = ctx.createLinearGradient(0, 540, 0, 720);
    pg.addColorStop(0, 'rgba(255,106,61,0)');
    pg.addColorStop(0.5, 'rgba(255,106,61,0.08)');
    pg.addColorStop(1, 'rgba(8,3,4,0.7)');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 540, 1280, 180);
  }

  function drawForgeFar(ctx) {
    const r = U.rng(4811);
    const base = 460;
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(0, base);
    for (let x = 0; x <= 1280; x += 34) {
      ctx.lineTo(x, base - 20 - Math.sin(x * 0.012) * 18 - r() * 36);
    }
    ctx.lineTo(1280, 480);
    ctx.closePath();
    ctx.fillStyle = '#120807';
    ctx.fill();

    for (let i = 0; i < 15; i++) {
      const x = r() * 1280;
      const w = 24 + r() * 56;
      const h = 80 + r() * 240;
      const top = base - h;
      U.poly(ctx, [[x, base], [x + 4, top], [x + w - 4, top], [x + w, base]], '#1a0d0a');
      U.px(ctx, x + w * 0.5 - 2, top + 20, 4, 10, U.alpha(FORGE.lava, 0.25));
      if (r() > 0.5) {
        U.poly(ctx, [[x + w * 0.4, top], [x + w * 0.5, top - 26], [x + w * 0.6, top]], '#1a0d0a');
        U.px(ctx, x + w * 0.5 - 1, top - 28, 3, 3, U.alpha(FORGE.lava2, 0.6));
      }
      if (r() > 0.55) U.line(ctx, x + 4, base - 10, x + w * 0.5, top + 10, 'rgba(255,106,61,0.12)', 1);
    }
    for (let i = 0; i < 20; i++) {
      const x = r() * 1280;
      const y = 70 + r() * 320;
      const s = 2 + r() * 5;
      U.poly(ctx, [[x, y], [x + s * 2, y + s], [x + s, y + s * 2], [x - s * 0.4, y + s]], r() > 0.5 ? '#24120e' : '#180b08');
    }
    for (let i = 0; i < 3; i++) {
      const cx = 180 + r() * 900;
      const cy = 160 + r() * 120;
      ctx.strokeStyle = 'rgba(255,106,61,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 36 + i * 24, -2.4, -0.7);
      ctx.stroke();
    }
  }

  function drawForgeMid(ctx) {
    const r = U.rng(4919);
    const base = 540;
    for (let i = 0; i < 12; i++) {
      const x = r() * 1600;
      const w = 50 + r() * 90;
      const h = 160 + r() * 280;
      const top = base - h;
      U.poly(ctx, [[x, base], [x + 6, top + 24], [x + w * 0.5, top], [x + w - 6, top + 26], [x + w, base]], '#140a08');
      U.poly(ctx, [[x + 6, base], [x + 12, top + 34], [x + w * 0.5, top + 14], [x + w * 0.5, base - 18]], '#24130e');
      U.poly(ctx, [[x + w * 0.5, top + 14], [x + w - 12, top + 36], [x + w - 6, base], [x + w * 0.5, base - 18]], '#2c1810');
      U.line(ctx, x + w * 0.5, top + 22, x + w * 0.5, base - 10, U.alpha(FORGE.lava, 0.3), 2);
      for (let j = 0; j < 5; j++) {
        U.px(ctx, x + 8 + r() * (w - 16), top + 40 + r() * (h * 0.55), 2, 2, r() > 0.5 ? FORGE.lava : FORGE.lava2);
      }
      if (r() > 0.55) {
        const armY = top + 60 + r() * 60;
        U.line(ctx, x + w * 0.5, armY, x + w * 0.5 + (r() > 0.5 ? 70 : -70), armY - 26, 'rgba(255,106,61,0.3)', 3);
        U.px(ctx, x + w * 0.5 + (r() > 0.5 ? 68 : -68), armY - 26, 3, 3, FORGE.lava2);
      }
      U.px(ctx, x + w * 0.5, top - 2, 3, 3, FORGE.lava2);
    }
    // condotte
    for (let i = 0; i < 7; i++) {
      const x1 = r() * 1600;
      const y1 = 120 + r() * 220;
      ctx.strokeStyle = 'rgba(255,106,61,0.12)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(x1 + 140, y1 + 50, x1 + 300, y1 + r() * 30);
      ctx.stroke();
    }
    // scorie sospese
    for (let i = 0; i < 16; i++) {
      const x = 40 + r() * 1500;
      const y = 80 + r() * 320;
      const s = 6 + r() * 12;
      U.poly(ctx, [[x, y], [x + s * 0.6, y - s], [x + s, y], [x + s * 0.4, y + s * 0.8]], '#1a0d0a');
      U.line(ctx, x + s * 0.6, y - s + 2, x + s * 0.4, y + s * 0.5, U.alpha(FORGE.lava, 0.45), 1);
    }
    const bg = ctx.createLinearGradient(0, 280, 0, 540);
    bg.addColorStop(0, 'rgba(255,106,61,0)');
    bg.addColorStop(0.7, 'rgba(255,106,61,0.05)');
    bg.addColorStop(1, 'rgba(10,5,5,0.62)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 280, 1600, 260);
  }

  function drawForgeCanopy(ctx) {
    const r = U.rng(5011);
    for (let i = 0; i < 30; i++) {
      const x = r() * 1280;
      const w = 20 + r() * 60;
      const h = 26 + r() * 130;
      U.poly(ctx, [[x, 0], [x + w * 0.4, h * 0.6], [x + w, 0]], '#0a0505');
      U.line(ctx, x + w * 0.4, h * 0.35, x + w * 0.4, h * 0.6, U.alpha(FORGE.lava, 0.2), 1);
    }
    const g = ctx.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, 'rgba(8,3,4,0.92)');
    g.addColorStop(1, 'rgba(8,3,4,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 180);
  }

  function drawForgeTileset(ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(i * 32, 0);
      if (i === 1 || i === 2) drawForgeTop(ctx, i === 2 ? 91 : 13);
      else if (i === 3 || i === 4) drawForgeFill(ctx, i === 4 ? 47 : 17);
      else if (i === 5 || i === 6) drawForgePlatform(ctx, i === 6 ? 97 : 37);
      else if (i === 7) drawForgeStone(ctx);
      ctx.restore();
    }
  }

  function drawForgeTop(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#2a1812');
    for (let i = 0; i < 20; i++) U.px(ctx, r() * 32, 8 + r() * 24, 1, 1, r() > 0.5 ? '#3a2418' : '#160c08');
    U.px(ctx, 0, 0, 32, 6, '#1a0d0a');
    U.px(ctx, 0, 0, 32, 2, '#6a4a38');
    U.px(ctx, 0, 2, 32, 1, U.alpha(FORGE.lava, 0.8));
    for (let x = 0; x < 32; x += 6) {
      U.px(ctx, x, 3 + r() * 4, 2, 2, '#4a2a18');
      if (r() > 0.6) U.px(ctx, x + 2, 5, 1, 1, FORGE.lava2);
    }
    U.line(ctx, 4, 10, 12, 18, 'rgba(255,106,61,0.25)', 1);
  }

  function drawForgeFill(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#1a0f0b');
    for (let y = 0; y < 32; y += 8) {
      for (let x = (y / 8) % 2 ? -6 : 0; x < 32; x += 14) {
        U.px(ctx, x + 2, y + 2, 12, 5, '#2a1812');
        U.px(ctx, x + 3, y + 2, 10, 1, '#4a3020');
      }
    }
    U.line(ctx, 3, 4, 9, 14, 'rgba(255,106,61,0.18)', 1);
    U.px(ctx, 22, 24, 2, 2, FORGE.lava);
    U.cracks(ctx, 2, 6, 28, 24, seed + 3, '#0a0505', 1);
  }

  function drawForgePlatform(ctx, seed) {
    const r = U.rng(seed);
    U.px(ctx, 0, 0, 32, 32, '#24140f');
    U.px(ctx, 0, 0, 32, 4, '#6a4a38');
    U.px(ctx, 0, 0, 32, 1, '#ffb066');
    U.px(ctx, 0, 5, 32, 3, '#120807');
    U.px(ctx, 0, 8, 32, 13, '#3a2418');
    U.px(ctx, 0, 21, 32, 4, '#1a0d0a');
    U.px(ctx, 0, 25, 32, 7, '#0a0505');
    for (let x = 3; x < 32; x += 10) {
      U.px(ctx, x, 9, 1, 12, '#0a0505');
      U.px(ctx, x + 1, 10, 1, 10, '#4a2a18');
      U.px(ctx, x + 4, 14, 2, 2, FORGE.lava);
    }
    U.px(ctx, 6, 23, 20, 1, 'rgba(255,106,61,0.4)');
    for (let i = 0; i < 3; i++) U.px(ctx, r() * 32, 4, 2, 1, FORGE.lava2);
  }

  function drawForgeStone(ctx) {
    U.px(ctx, 0, 0, 32, 32, '#1a0f0b');
    U.px(ctx, 0, 0, 32, 2, '#3a2418');
    for (let y = 0; y < 32; y += 8) {
      for (let x = (y / 8) % 2 ? -5 : 0; x < 32; x += 12) {
        U.px(ctx, x + 2, y + 3, 9, 4, '#2a1812');
        U.px(ctx, x + 3, y + 3, 7, 1, '#4a3020');
      }
    }
    U.line(ctx, 6, 6, 13, 14, 'rgba(255,106,61,0.25)', 1);
  }

  function drawLava(ctx) {
    const r = U.rng(5113);
    U.px(ctx, 0, 0, 32, 32, '#5a1408');
    U.px(ctx, 0, 2, 32, 28, '#c93a10');
    U.px(ctx, 0, 6, 32, 20, '#ff6a3d');
    U.px(ctx, 0, 10, 32, 12, '#ff9a4d');
    for (let i = 0; i < 12; i++) {
      U.px(ctx, r() * 32, 4 + r() * 22, 2 + r() * 3, 2, r() > 0.5 ? '#ffd166' : '#ff8a3d');
    }
    U.px(ctx, 0, 0, 32, 2, '#ffd166');
    U.px(ctx, 0, 30, 32, 2, '#5a1408');
  }

  function drawForgeSpire(ctx) {
    U.pixelEllipse(ctx, 32, 114, 22, 6, '#0a0505', 2);
    U.px(ctx, 18, 30, 28, 82, '#0a0505');
    U.px(ctx, 21, 32, 22, 78, '#2a1812');
    U.px(ctx, 24, 34, 6, 74, '#4a2a18');
    U.px(ctx, 36, 34, 3, 74, '#1a0d0a');
    U.px(ctx, 30, 10, 4, 22, '#0a0505');
    U.px(ctx, 31, 12, 2, 18, '#3a2418');
    U.px(ctx, 30, 18, 4, 6, FORGE.lava);
    U.px(ctx, 29, 20, 6, 2, '#ffd166');
    for (let i = 0; i < 5; i++) U.px(ctx, 26 + (i % 2) * 8, 46 + i * 10, 2, 2, i % 2 ? FORGE.lava : '#ffd166');
  }

  function drawEmberHound(ctx) {
    U.radial(ctx, 26, 26, 22, '#ff9a4d', '#5a1408', 0.2);
    U.pixelEllipse(ctx, 26, 30, 18, 9, '#0a0505', 2);
    U.pixelEllipse(ctx, 26, 29, 15, 7, '#3a1a10', 2);
    U.pixelEllipse(ctx, 42, 24, 8, 7, '#0a0505', 2);
    U.pixelEllipse(ctx, 42, 23, 5, 5, '#6a2a18', 2);
    U.px(ctx, 44, 21, 2, 2, '#ffd166');
    U.px(ctx, 47, 25, 2, 2, '#0a0505');
    U.tri(ctx, 22, 22, 18, 12, 28, 20, '#0a0505');
    U.tri(ctx, 30, 22, 34, 12, 36, 22, '#0a0505');
    U.line(ctx, 16, 36, 11, 43, '#0a0505', 3);
    U.line(ctx, 24, 37, 22, 44, '#0a0505', 3);
    U.line(ctx, 32, 37, 36, 44, '#0a0505', 3);
    U.line(ctx, 42, 30, 48, 36, '#0a0505', 2);
    U.px(ctx, 14, 28, 5, 3, '#ff6a3d');
    U.px(ctx, 20, 28, 3, 3, '#ffd166');
  }

  function drawForgeWisp(ctx) {
    U.radial(ctx, 23, 23, 22, '#ffb347', '#6a2a0a', 0.25);
    U.pixelEllipse(ctx, 23, 24, 12, 12, '#0a0505', 2);
    U.pixelEllipse(ctx, 23, 24, 9, 9, '#6a2a18', 2);
    U.pixelEllipse(ctx, 23, 24, 6, 6, '#ff9a4d', 2);
    U.px(ctx, 21, 22, 4, 4, '#ffd166');
    U.px(ctx, 22, 21, 2, 2, '#ffffff');
    // fiamme
    U.tri(ctx, 23, 8, 18, 18, 28, 18, '#ff6a3d');
    U.tri(ctx, 23, 11, 20, 18, 26, 18, '#ffd166');
    U.px(ctx, 8, 30, 3, 3, '#ffb347');
    U.px(ctx, 34, 12, 2, 2, '#ff6a3d');
    U.line(ctx, 4, 40, 12, 34, 'rgba(255,106,61,0.4)', 1);
  }

  function drawSlagGolem(ctx) {
    const r = U.rng(5209);
    U.radial(ctx, 36, 34, 28, '#ff8a3d', '#5a1408', 0.16);
    U.pixelEllipse(ctx, 36, 64, 22, 5, '#050202', 2);
    // gambe
    U.px(ctx, 20, 48, 12, 20, '#0a0505');
    U.px(ctx, 40, 48, 12, 20, '#0a0505');
    U.px(ctx, 22, 50, 8, 16, '#3a2418');
    U.px(ctx, 42, 50, 8, 16, '#3a2418');
    // torso
    U.poly(ctx, [[36, 10], [58, 26], [54, 54], [18, 54], [14, 26]], '#0a0505');
    U.poly(ctx, [[36, 14], [54, 28], [50, 50], [22, 50], [18, 28]], '#3a2418');
    U.poly(ctx, [[36, 14], [36, 34], [22, 50], [18, 28]], '#4a3020');
    U.poly(ctx, [[36, 14], [54, 28], [50, 50], [36, 34]], '#2a1812');
    // crepe lava
    U.line(ctx, 26, 26, 32, 40, '#ff6a3d', 2);
    U.line(ctx, 32, 40, 28, 49, '#ffd166', 1);
    U.line(ctx, 44, 22, 40, 38, '#ff8a3d', 2);
    U.px(ctx, 31, 30, 4, 4, '#ffd166');
    // braccia
    U.poly(ctx, [[18, 26], [6, 34], [4, 54], [14, 50], [20, 38]], '#0a0505');
    U.poly(ctx, [[54, 26], [66, 34], [68, 54], [58, 50], [52, 38]], '#0a0505');
    U.poly(ctx, [[8, 34], [2, 42], [6, 52], [12, 48], [14, 38]], '#3a2418');
    U.poly(ctx, [[64, 34], [70, 42], [66, 52], [60, 48], [58, 38]], '#3a2418');
    // testa
    U.pixelEllipse(ctx, 36, 12, 12, 9, '#0a0505', 2);
    U.pixelEllipse(ctx, 36, 11, 9, 6, '#4a3020', 2);
    U.px(ctx, 31, 10, 3, 2, '#ffd166');
    U.px(ctx, 38, 10, 3, 2, '#ffd166');
    U.px(ctx, 34, 14, 6, 2, '#0a0505');
    for (let i = 0; i < 6; i++) U.px(ctx, 10 + r() * 52, 20 + r() * 30, 2, 2, FORGE.lava);
  }

  function drawForgeBoss(ctx) {
    const r = U.rng(5301);
    U.radial(ctx, 130, 140, 120, '#ff6a3d', '#5a1408', 0.2);
    // ombra
    U.ellipseRows(ctx, 130, 256, 92, 6, 2, U.alpha('#000000', 0.3));

    // martello (a destra)
    U.line(ctx, 190, 110, 238, 208, '#0a0505', 10);
    U.line(ctx, 190, 110, 238, 208, '#4a3020', 6);
    U.poly(ctx, [[210, 84], [252, 112], [244, 140], [202, 112]], '#0a0505');
    U.poly(ctx, [[214, 88], [248, 113], [242, 136], [206, 111]], '#6a4a38');
    U.poly(ctx, [[214, 88], [248, 113], [240, 120], [208, 96]], '#8a5a3a');
    U.line(ctx, 218, 92, 240, 108, '#ffb066', 2);
    U.px(ctx, 226, 98, 3, 3, FORGE.lava2);

    // gambe
    U.poly(ctx, [[92, 198], [122, 198], [116, 254], [84, 254]], '#0a0505');
    U.poly(ctx, [[138, 198], [168, 198], [176, 254], [144, 254]], '#0a0505');
    U.poly(ctx, [[96, 202], [118, 202], [113, 250], [88, 250]], '#3a2418');
    U.poly(ctx, [[142, 202], [164, 202], [172, 250], [147, 250]], '#3a2418');
    U.px(ctx, 86, 250, 36, 5, '#0a0505');
    U.px(ctx, 144, 250, 36, 5, '#0a0505');
    U.px(ctx, 88, 252, 32, 2, '#6a4a38');
    U.px(ctx, 146, 252, 32, 2, '#6a4a38');
    U.px(ctx, 96, 206, 3, 30, '#ff6a3d');
    U.px(ctx, 150, 208, 3, 28, '#ff8a3d');

    // torso
    U.pixelEllipse(ctx, 130, 166, 60, 58, '#0a0505', 3);
    U.pixelEllipse(ctx, 130, 164, 55, 53, '#3a2418', 3);
    U.pixelEllipse(ctx, 130, 160, 48, 46, '#4a3020', 3);
    // piastre spalle
    U.poly(ctx, [[74, 118], [104, 100], [118, 132], [92, 152], [66, 142]], '#0a0505');
    U.poly(ctx, [[186, 118], [156, 100], [142, 132], [168, 152], [194, 142]], '#0a0505');
    U.poly(ctx, [[78, 122], [102, 106], [113, 130], [92, 146], [72, 138]], '#6a4a38');
    U.poly(ctx, [[182, 122], [158, 106], [147, 130], [168, 146], [188, 138]], '#6a4a38');
    U.px(ctx, 82, 124, 3, 3, '#ffd166');
    U.px(ctx, 174, 124, 3, 3, '#ffd166');
    // braccia
    U.poly(ctx, [[80, 140], [58, 154], [52, 196], [76, 202], [90, 162]], '#0a0505');
    U.poly(ctx, [[180, 140], [202, 154], [208, 196], [184, 202], [170, 162]], '#0a0505');
    U.poly(ctx, [[84, 144], [64, 156], [60, 190], [76, 194], [88, 160]], '#4a3020');
    U.poly(ctx, [[176, 144], [196, 156], [200, 190], [184, 194], [172, 160]], '#4a3020');
    U.px(ctx, 62, 168, 3, 20, '#ff6a3d');
    U.px(ctx, 196, 170, 3, 18, '#ff6a3d');

    // fornace sul petto
    U.pixelEllipse(ctx, 130, 168, 30, 24, '#0a0505', 3);
    U.pixelEllipse(ctx, 130, 166, 26, 20, '#1a0d0a', 2);
    U.pixelEllipse(ctx, 130, 166, 21, 15, '#ff6a3d', 2);
    U.pixelEllipse(ctx, 130, 166, 15, 10, '#ffb347', 2);
    for (let i = 0; i < 4; i++) U.px(ctx, 112 + i * 11, 158, 3, 16, '#2a0a08');
    U.px(ctx, 114, 160, 10, 2, '#ffd166');
    U.px(ctx, 126, 160, 10, 2, '#ffd166');
    U.px(ctx, 138, 160, 8, 2, '#ffd166');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    U.radial(ctx, 130, 166, 28, '#ff8a3d', '#ff6a3d', 0.5);
    ctx.restore();

    // testa elmo
    U.pixelEllipse(ctx, 130, 86, 38, 34, '#0a0505', 3);
    U.pixelEllipse(ctx, 130, 84, 34, 30, '#4a3020', 3);
    U.pixelEllipse(ctx, 130, 88, 28, 22, '#2a1812', 2);
    // corna
    U.poly(ctx, [[104, 66], [90, 34], [112, 56]], '#0a0505');
    U.poly(ctx, [[156, 66], [170, 34], [148, 56]], '#0a0505');
    U.poly(ctx, [[107, 64], [96, 40], [112, 58]], '#6a4a38');
    U.poly(ctx, [[153, 64], [164, 40], [148, 58]], '#6a4a38');
    U.px(ctx, 94, 36, 3, 3, FORGE.lava2);
    U.px(ctx, 166, 36, 3, 3, FORGE.lava2);
    // occhi
    U.px(ctx, 114, 84, 10, 6, '#0a0505');
    U.px(ctx, 136, 84, 10, 6, '#0a0505');
    U.px(ctx, 116, 85, 6, 4, '#ffd166');
    U.px(ctx, 138, 85, 6, 4, '#ffd166');
    U.px(ctx, 118, 86, 2, 2, '#ffffff');
    U.px(ctx, 140, 86, 2, 2, '#ffffff');
    // bocca
    U.px(ctx, 118, 100, 24, 3, '#0a0505');
    for (let i = 0; i < 5; i++) U.px(ctx, 120 + i * 5, 100, 2, 3, '#ffb066');
    // rune
    for (let i = 0; i < 6; i++) U.px(ctx, 104 + r() * 52, 120 + r() * 28, 2, 2, i % 2 ? FORGE.lava : FORGE.lava2);
  }

  function drawForgeAnvil(ctx) {
    U.pixelEllipse(ctx, 27, 68, 20, 5, '#050202', 2);
    U.poly(ctx, [[14, 58], [40, 58], [44, 66], [10, 66]], '#0a0505');
    U.poly(ctx, [[16, 60], [38, 60], [41, 65], [13, 65]], '#3a2418');
    U.poly(ctx, [[18, 20], [36, 20], [40, 40], [34, 58], [20, 58], [14, 40]], '#0a0505');
    U.poly(ctx, [[21, 23], [33, 23], [36, 40], [31, 55], [23, 55], [18, 40]], '#4a3020');
    U.poly(ctx, [[21, 23], [21, 40], [18, 40], [23, 55], [23, 55]], '#2a1812');
    U.px(ctx, 24, 30, 6, 4, FORGE.lava);
    U.px(ctx, 25, 31, 4, 2, '#ffd166');
    U.line(ctx, 27, 36, 27, 52, 'rgba(255,106,61,0.5)', 2);
    U.px(ctx, 18, 56, 2, 2, FORGE.lava2);
    U.px(ctx, 34, 56, 2, 2, FORGE.lava2);
  }


  /* ==========================================================
     GENERA TUTTO
     ========================================================== */
  ART.generate = function (scene) {
    PL_SCENE = scene;
    U.tex(scene, 'sky', 1280, 720, drawSky);
    U.tex(scene, 'city', 1280, 430, drawCity);
    U.tex(scene, 'towers', 1600, 540, drawTowers);
    U.tex(scene, 'forest', 1280, 460, drawForest);
    U.tex(scene, 'mist', 1280, 180, drawMist);
    U.tex(scene, 'canopy', 1280, 180, drawCanopy);
    U.tex(scene, 'tree', 760, 720, drawTree);
    U.tex(scene, 'island', 360, 180, drawIsland);
    U.tex(scene, 'gear_wood', 110, 110, (ctx) => drawGear(ctx, true));
    U.tex(scene, 'gear_metal', 110, 110, (ctx) => drawGear(ctx, false));
    U.tex(scene, 'fern', 72, 60, drawFern);
    U.tex(scene, 'mushroom', 28, 34, drawMushroom);
    U.tex(scene, 'lantern', 30, 62, drawLantern);
    U.tex(scene, 'vine', 18, 64, drawVine);
    U.tex(scene, 'grass', 44, 22, drawGrass);
    U.tex(scene, 'rock', 56, 30, drawRock);

    U.tex(scene, 'tiles', 32 * 8, 32, drawTileset);
    U.tex(scene, 'spikes_strip', 32, 32, drawSpikes);

    // World 2 — Crystal Caverns
    U.tex(scene, 'crystal_sky', 1280, 720, drawCrystalSky);
    U.tex(scene, 'crystal_far', 1280, 480, drawCrystalFar);
    U.tex(scene, 'crystal_mid', 1600, 540, drawCrystalMid);
    U.tex(scene, 'crystal_canopy', 1280, 220, drawCrystalCanopy);
    U.tex(scene, 'tiles_crystal', 32 * 8, 32, drawCrystalTileset);
    U.tex(scene, 'crystal_spire', 64, 100, drawCrystalSpire);
    U.tex(scene, 'crystal_cluster', 72, 56, drawCrystalCluster);
    U.tex(scene, 'crystal_wall', 64, 72, drawCrystalWall);
    U.tex(scene, 'crystal_crate', 32, 32, drawCrystalCrate);
    U.tex(scene, 'crystal_bramble', 32, 64, drawCrystalBramble);
    U.tex(scene, 'crystal_magwall', 32, 64, drawCrystalMagwall);
    U.tex(scene, 'crystal_door', 32, 64, drawCrystalDoor);
    U.tex(scene, 'enemy_stalker', 56, 48, drawStalker);
    U.tex(scene, 'prism_boss', 240, 260, drawPrismBoss);
    U.tex(scene, 'prism_shard', 22, 22, drawPrismShard);
    U.tex(scene, 'prism_pylon', 54, 96, drawPrismPylon);

    // World 3 — The Last Signal
    U.tex(scene, 'void_sky', 1280, 720, drawVoidSky);
    U.tex(scene, 'void_far', 1280, 480, drawVoidFar);
    U.tex(scene, 'void_mid', 1600, 540, drawVoidMid);
    U.tex(scene, 'void_canopy', 1280, 220, drawVoidCanopy);
    U.tex(scene, 'tiles_void', 32 * 8, 32, drawVoidTileset);
    U.tex(scene, 'void_crate', 32, 32, drawVoidCrate);
    U.tex(scene, 'void_spire', 64, 120, drawVoidSpire);
    U.tex(scene, 'void_cluster', 72, 56, drawVoidCluster);
    U.tex(scene, 'enemy_wisp', 46, 46, drawWisp);
    U.tex(scene, 'enemy_sentinel', 68, 72, drawSentinel);
    U.tex(scene, 'enemy_chrono', 46, 46, drawChronoMite);
    U.tex(scene, 'enemy_grub', 56, 48, drawBlastGrub);
    U.tex(scene, 'enemy_frost', 46, 46, drawFrostMoth);
    U.tex(scene, 'enemy_ray', 56, 44, drawPrismRay);
    U.tex(scene, 'enemy_snail', 52, 44, drawMineSnail);
    U.tex(scene, 'enemy_crab', 60, 48, drawAegisCrab);
    U.tex(scene, 'enemy_gale', 46, 46, drawGaleWisp);
    U.tex(scene, 'enemy_eel', 58, 38, drawVoltEel);
    U.tex(scene, 'enemy_beetle', 54, 44, drawCinderBeetle);
    U.tex(scene, 'enemy_cat', 50, 48, drawPhaseCat);
    U.tex(scene, 'enemy_chime', 46, 46, drawChimeMoth);
    U.tex(scene, 'enemy_slug', 56, 40, drawToxicSlug);
    U.tex(scene, 'blastwall', 32, 64, drawBlastWall);
    U.tex(scene, 'timegate', 32, 64, drawTimeGate);
    U.tex(scene, 'bomb', 22, 22, drawBomb);
    U.tex(scene, 'laser', 32, 10, drawLaser);
    U.tex(scene, 'venom', 18, 18, drawVenom);
    U.tex(scene, 'echo_boss', 260, 260, drawEchoBoss);
    U.tex(scene, 'echo_orb', 24, 24, drawEchoOrb);

    // World 4 — Ember Foundry
    U.tex(scene, 'forge_sky', 1280, 720, drawForgeSky);
    U.tex(scene, 'forge_far', 1280, 480, drawForgeFar);
    U.tex(scene, 'forge_mid', 1600, 540, drawForgeMid);
    U.tex(scene, 'forge_canopy', 1280, 220, drawForgeCanopy);
    U.tex(scene, 'tiles_forge', 32 * 8, 32, drawForgeTileset);
    U.tex(scene, 'lava', 32, 32, drawLava);
    U.tex(scene, 'forge_spire', 64, 120, drawForgeSpire);
    U.tex(scene, 'enemy_hound', 52, 42, drawEmberHound);
    U.tex(scene, 'enemy_forge', 46, 46, drawForgeWisp);
    U.tex(scene, 'enemy_slag', 72, 68, drawSlagGolem);
    U.tex(scene, 'forge_boss', 260, 260, drawForgeBoss);
    U.tex(scene, 'forge_anvil', 54, 72, drawForgeAnvil);

    G.FORM_ORDER.forEach((k) => U.tex(scene, 'jelly_' + k, 72, 72, (ctx) => drawJelly(ctx, k, 0)));
    // pupazzo animato: corpo senza arti (+ occhi chiusi, + petto gonfio) e arti a parte
    G.FORM_ORDER.forEach((k) => {
      U.tex(scene, 'jbody_' + k, 72, 72, (ctx) => drawJelly(ctx, k, 0, false, true));
      U.tex(scene, 'jbody_' + k + '_blink', 72, 72, (ctx) => drawJelly(ctx, k, 0, true, true));
      U.tex(scene, 'jleg_' + k, 20, 18, (ctx) => drawJellyLeg(ctx, k));
      U.tex(scene, 'jarm_' + k, 20, 20, (ctx) => drawJellyArm(ctx, k));
    });
    for (let pf = 1; pf <= 3; pf++) {
      U.tex(scene, 'jbody_base_puff' + pf, 72, 72, (ctx) => drawJelly(ctx, 'base', pf, false, true));
    }
    // stessa forma a occhi chiusi, per il battito delle palpebre
    G.FORM_ORDER.forEach((k) => U.tex(scene, 'jelly_' + k + '_blink', 72, 72, (ctx) => drawJelly(ctx, k, 0, true)));
    // Frame dedicati al petto gonfio (solo Jelly, l'unica forma che aspira).
    [1, 2, 3].forEach((p) =>
      U.tex(scene, 'jelly_base_puff' + p, 72, 72, (ctx) => drawJelly(ctx, 'base', p))
    );

    G.FORM_ORDER.forEach((k) => {
      U.tex(scene, 'portrait_' + k, 96, 96, (ctx) => {
        const pal = JELLY_PAL[k];
        U.radial(ctx, 48, 48, 46, pal.glow, '#0b1020', 0.25);
        ctx.save();
        ctx.beginPath();
        ctx.arc(48, 48, 42, 0, Math.PI * 2);
        ctx.clip();
        const grad = ctx.createLinearGradient(0, 8, 0, 88);
        grad.addColorStop(0, '#1a2740');
        grad.addColorStop(0.6, '#0e1628');
        grad.addColorStop(1, '#070b16');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 96, 96);
        const src = scene.textures.get('jelly_' + k).getSourceImage();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(src, 3, 7, 90, 90);
        ctx.restore();
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(48, 48, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(5,8,18,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(48, 48, 45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(48, 48, 40, -2.4, -1.2);
        ctx.stroke();
      });
    });

    U.tex(scene, 'mini_jelly', 34, 34, (ctx) => {
      const src = scene.textures.get('jelly_base').getSourceImage();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(src, 0, 0, 72, 72, 1, 1, 32, 32);
    });

    U.tex(scene, 'enemy_spike', 48, 48, drawSpikeBug);
    U.tex(scene, 'enemy_pyro', 46, 54, drawPyroWisp);
    U.tex(scene, 'enemy_spark', 46, 46, drawSparkJelly);
    U.tex(scene, 'enemy_golem', 68, 68, drawGolem);
    U.tex(scene, 'enemy_drone', 56, 44, drawDrone);
    U.tex(scene, 'enemy_minion', 32, 32, drawMinion);

    U.tex(scene, 'boss', 260, 260, drawBoss);

    U.tex(scene, 'crystal', 18, 28, (ctx) => drawCrystal(ctx, false));
    U.tex(scene, 'crystal_big', 32, 44, (ctx) => drawCrystal(ctx, true));
    U.tex(scene, 'gem_icon', 22, 30, (ctx) => drawCrystal(ctx, false));
    U.tex(scene, 'portal', 150, 200, drawPortal);
    U.tex(scene, 'portal_ring', 160, 210, drawPortalRing);
    U.tex(scene, 'checkpoint_off', 36, 68, (ctx) => drawCheckpoint(ctx, false));
    U.tex(scene, 'checkpoint_on', 36, 68, (ctx) => drawCheckpoint(ctx, true));
    U.tex(scene, 'fusion_shrine', 64, 88, drawFusionShrine);
    U.tex(scene, 'fusion_core', 40, 40, drawFusionCore);
    U.tex(scene, 'crate', 32, 32, drawCrate);
    U.tex(scene, 'bramble', 32, 64, drawBramble);
    U.tex(scene, 'magwall', 32, 64, drawMagwall);
    U.tex(scene, 'stonewall', 32, 64, drawStonewall);
    U.tex(scene, 'switch', 64, 28, drawSwitch);
    U.tex(scene, 'lever', 32, 56, drawLever);
    U.tex(scene, 'shadow', 64, 18, drawShadow);
    U.tex(scene, 'glow', 128, 128, drawGlow);
    U.tex(scene, 'vortex', 220, 150, drawVortex);
    U.tex(scene, 'ring', 160, 160, drawRing);
    U.tex(scene, 'spark', 16, 16, drawSparkle);
    U.tex(scene, 'bubble', 12, 12, drawBubble);
    U.tex(scene, 'leaf', 10, 8, drawLeaf);
    U.tex(scene, 'dust', 4, 4, (ctx) => U.px(ctx, 0, 0, 4, 4, '#ffffff'));
    // VFX: punto di luce morbido (nucleo degli scoppi) e soffio di polvere.
    U.tex(scene, 'fx_soft', 16, 16, (ctx) => U.radial(ctx, 8, 8, 8, '#ffffff', '#ffffff', 1));
    U.tex(scene, 'fx_puff', 24, 24, (ctx) => U.radial(ctx, 12, 12, 12, '#ffffff', '#ffffff', 0.85));
    // VFX: scheggia a rombo per scoppi e morti dei nemici.
    U.tex(scene, 'fx_shard', 8, 14, (ctx) => {
      U.poly(ctx, [[4, 0], [8, 7], [4, 14], [0, 7]], '#ffffff');
    });
    U.tex(scene, 'fireball', 22, 22, drawFireball);
    U.tex(scene, 'blade_proj', 34, 34, drawBladeProj);
    U.tex(scene, 'voidbolt', 26, 26, drawVoidbolt);
    U.tex(scene, 'seed', 20, 20, drawSeed);
    U.tex(scene, 'warning', 80, 80, drawWarning);
    U.tex(scene, 'rootspike', 46, 70, drawRootSpike);
    U.tex(scene, 'shield_orb', 36, 36, drawShieldOrb);

    G.FORM_ORDER.forEach((k) => {
      const def = G.FORMS[k];
      U.tex(scene, def.icon, 44, 44, (ctx) => drawIcon(ctx, k, def.css));
    });

    [
      ['vitality', '#7dffd8'],
      ['energy', '#9fe8ff'],
      ['vacuum', '#ffd75e'],
      ['armor', '#ff9ae6'],
      ['life', '#ff6f8a']
    ].forEach((u) => U.tex(scene, 'upg_' + u[0], 44, 44, (ctx) => drawIcon(ctx, u[0], u[1])));

    U.tex(scene, 'logo', 660, 86, (ctx) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const grad = ctx.createLinearGradient(0, 10, 0, 74);
      grad.addColorStop(0, '#e6ffff');
      grad.addColorStop(0.35, '#8ff6ff');
      grad.addColorStop(0.7, '#67c8ff');
      grad.addColorStop(1, '#b98bff');
      ctx.font = '800 64px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#0a0b1e';
      ctx.strokeText('GLOO', 330, 70);
      ctx.shadowColor = 'rgba(110,240,255,0.65)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = grad;
      ctx.fillText('GLOO', 330, 70);
      ctx.shadowBlur = 0;
      U.star(ctx, 552, 38, 7, '#d9ffff');
      U.star(ctx, 120, 34, 4, '#e3b6ff');
    });

    U.tex(scene, 'vignette', 320, 180, (ctx) => {
      const g = ctx.createRadialGradient(160, 90, 30, 160, 90, 190);
      g.addColorStop(0, 'rgba(255,40,80,0)');
      g.addColorStop(0.65, 'rgba(255,30,70,0.12)');
      g.addColorStop(1, 'rgba(255,20,60,0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 180);
    });
  };

  ART.JELLY_PAL = JELLY_PAL;
})();
