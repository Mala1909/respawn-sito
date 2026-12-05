/* ==========================================================
   main.js — avvio del gioco, overlay touch e adattamento mobile.
   ========================================================== */
(function () {
  const G = window.GLOO;

  function showFatal(msg) {
    if (typeof window.__glooFatal === 'function') {
      window.__glooFatal(msg);
      return;
    }
    const el = document.getElementById('boot-error');
    const text = document.getElementById('boot-error-text');
    if (!el || !text) return;
    el.style.display = 'block';
    text.textContent += msg + '\n';
  }

  window.addEventListener('error', (e) => {
    const msg = e.message || 'Errore';
    // Errore noto di Phaser durante lo shutdown di una scena (fisica già
    // distrutta). Non interrompe il gioco: lo logghiamo senza overlay.
    if (/reading 'size'/.test(msg) && /phaser\.min\.js/.test(e.filename || '')) {
      console.warn('GLOO: Phaser shutdown warning (ignorato):', msg);
      return;
    }
    showFatal(msg + ' — ' + (e.filename || '') + ':' + (e.lineno || ''));
  });
  window.addEventListener('unhandledrejection', (e) => {
    showFatal('Promise: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });

  /* ---------------- joystick virtuale flottante ---------------- */
  function initJoystick() {
    const zone = document.getElementById('joystick-zone');
    const base = document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !base || !knob) return;

    let active = false;
    let pointerId = null;
    // Centro della base in coordinate client (per calcolare il drag).
    let centerX = 0;
    let centerY = 0;
    let radius = 1;

    const apply = (dx, dy) => {
      const dist = Math.hypot(dx, dy);
      if (dist > radius) {
        dx = (dx / dist) * radius;
        dy = (dy / dist) * radius;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

      const nx = dx / radius;
      const ny = dy / radius;
      // Orizzontale con deadzone bassa, verticale più alta: evita di
      // attivare scalata/caduta rapida mentre si corre.
      G.touch.left = nx < -0.18;
      G.touch.right = nx > 0.18;
      G.touch.up = ny < -0.55;
      G.touch.down = ny > 0.55;
    };

    const reset = () => {
      active = false;
      pointerId = null;
      knob.style.transform = 'translate(-50%, -50%)';
      base.classList.remove('active');
      G.touch.left = false;
      G.touch.right = false;
      G.touch.up = false;
      G.touch.down = false;
    };

    zone.addEventListener('pointerdown', (e) => {
      if (active) return;
      e.preventDefault();
      e.stopPropagation();
      G.Audio.init();

      const zr = zone.getBoundingClientRect();
      const size = base.offsetWidth || 160;
      radius = size * 0.4;
      const margin = size / 2 + 6;
      // Posizione locale alla shell, tenendo la base dentro la metà sinistra.
      const localX = Math.min(Math.max(e.clientX - zr.left, margin), zr.width - margin);
      const localY = Math.min(Math.max(e.clientY - zr.top, margin), zr.height - margin);
      base.style.left = localX + 'px';
      base.style.top = localY + 'px';
      base.classList.add('active');

      centerX = zr.left + localX;
      centerY = zr.top + localY;
      active = true;
      pointerId = e.pointerId;
      try {
        zone.setPointerCapture(pointerId);
      } catch (err) {}
      if (navigator.vibrate) navigator.vibrate(5);
      apply(0, 0);
    });

    zone.addEventListener('pointermove', (e) => {
      if (!active || e.pointerId !== pointerId) return;
      e.preventDefault();
      apply(e.clientX - centerX, e.clientY - centerY);
    });

    const end = (e) => {
      if (!active || (e && e.pointerId !== pointerId)) return;
      reset();
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    zone.addEventListener('lostpointercapture', end);

    window.addEventListener('blur', reset);
    // Quando si apre pausa/menu, non lasciare direzioni premute.
    G.bus.on('ui:mode', (mode) => {
      if (mode !== 'play') reset();
    });
  }

  /* ---------------- overlay touch ---------------- */
  function initTouchUI() {
    document.querySelectorAll('#touch-ui [data-input]').forEach((btn) => {
      const key = btn.dataset.input;
      const set = (on) => {
        G.touch[key] = on;
        btn.classList.toggle('pressed', on);
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        G.Audio.init();
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (err) {}
        set(true);
        if (navigator.vibrate) navigator.vibrate(7);
      });
      const release = (e) => {
        e.preventDefault();
        set(false);
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', (e) => {
        if (!e.buttons) set(false);
      });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    window.addEventListener('blur', () => {
      Object.keys(G.touch).forEach((k) => (G.touch[k] = false));
      document.querySelectorAll('#touch-ui .pressed').forEach((b) => b.classList.remove('pressed'));
    });
  }

  function updateRotateHint() {
    const el = document.getElementById('rotate-hint');
    if (!el) return;
    const portrait = window.innerHeight > window.innerWidth;
    const mode = document.body.dataset.mode;
    const touch = typeof G.showTouch === 'function' ? G.showTouch() : G.IS_TOUCH;
    el.classList.toggle('show', touch && portrait && (mode === 'play' || mode === 'menu'));
  }

  function applyMode(mode) {
    document.body.dataset.mode = mode;
    document.documentElement.dataset.mode = mode;
    updateRotateHint();
  }

  function bindUI() {
    initJoystick();
    initTouchUI();
    G.applyTouchSetting();
    applyMode('menu');
    G.bus.on('ui:mode', applyMode);
    G.bus.on('ui:touch', updateRotateHint);
    window.addEventListener('resize', updateRotateHint);
    window.addEventListener('orientationchange', () => setTimeout(updateRotateHint, 140));
    document.addEventListener('pointerdown', () => G.Audio.init(), { once: true });
    document.addEventListener('keydown', () => G.Audio.init(), { once: true });
    document.addEventListener('contextmenu', (e) => {
      if (e.target.tagName === 'CANVAS') e.preventDefault();
    });
  }

  function startGame() {
    // Può essere chiamata due volte (font caricati + avvio di riserva dopo 1,4 s):
    // senza questo controllo partivano due giochi sovrapposti.
    if (G.game || G.__starting) return;
    G.__starting = true;
    bindUI();

    if (new URLSearchParams(location.search).get('touch') === '1') {
      G.settings.touch = 'on';
      G.applyTouchSetting();
    }

    // Il viewport è ormai assestato: ricalcola larghezza e centro.
    G.applyScreenMode();

    const config = {
      type: Phaser.AUTO,
      parent: 'game-container',
      width: G.WIDTH,
      height: G.HEIGHT,
      backgroundColor: '#080513',
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: G.GRAVITY },
          debug: false
        }
      },
      input: { activePointers: 4 },
      scene: [
        G.BootScene,
        G.TitleScene,
        G.GameScene,
        G.BossScene,
        G.PrismScene,
        G.EchoScene,
        G.ForgeScene,
        G.GalaxyScene,
        G.CodexScene,
        G.UIScene,
        G.PauseScene,
        G.GameOverScene,
        G.VictoryScene
      ]
    };

    try {
      G.game = new Phaser.Game(config);
    } catch (e) {
      showFatal(e.message || String(e));
      return;
    }

    const splash = document.getElementById('splash');
    if (splash) {
      setTimeout(() => splash.classList.add('hidden'), 750);
      setTimeout(() => splash.remove(), 1600);
    }

    // hook di sviluppo: #play, #level2, #boss, #world3, #boss3, #world4, #boss4
    const devHash = location.hash;
    if (
      ['#play', '#level2', '#boss', '#world3', '#boss3', '#world4', '#boss4'].indexOf(devHash) >= 0
    ) {
      G.run = G.newRun();
      if (devHash === '#world3' || devHash === '#boss3') {
        G.progress.unlocked.w3 = true;
        G.persistProgress();
      }
      if (devHash === '#world4' || devHash === '#boss4') {
        G.progress.unlocked.w4 = true;
        G.persistProgress();
      }
      const level =
        devHash === '#level2'
          ? '1-2'
          : devHash === '#world3' || devHash === '#boss3'
            ? '3-1'
            : devHash === '#world4' || devHash === '#boss4'
              ? '4-1'
              : '1-1';
      setTimeout(() => {
        G.game.scene.stop('Title');
        G.game.scene.stop('Boot');
        if (devHash === '#boss') {
          G.run.levelId = 'boss';
          G.run.levelName = G.LEVEL_NAMES.boss;
          G.game.scene.start('Boss', { levelId: 'boss' });
        } else if (devHash === '#boss3') {
          G.run.levelId = 'boss3';
          G.run.levelName = G.LEVEL_NAMES.boss3;
          G.game.scene.start('Echo', { levelId: 'boss3' });
        } else if (devHash === '#boss4') {
          G.run.levelId = 'boss4';
          G.run.levelName = G.LEVEL_NAMES.boss4;
          G.game.scene.start('Forge', { levelId: 'boss4' });
        } else {
          G.run.levelId = level;
          G.run.levelName = G.LEVEL_NAMES[level];
          G.game.scene.start('Game', { levelId: level });
        }
      }, 900);
    }
  }

  function boot() {
    document.fonts
      .load('800 64px "Baloo 2"')
      .then(() => document.fonts.ready)
      .catch(() => {})
      .then(() => setTimeout(startGame, 30));
    // fallback nel caso i font locali non siano disponibili
    setTimeout(() => {
      if (!G.game) startGame();
    }, 1400);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else window.addEventListener('DOMContentLoaded', boot);
})();
