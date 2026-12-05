/* ==========================================================
   Input unificato: tastiera + overlay touch scrivono nello
   stesso stato. Il resto del gioco non sa da dove arriva il input.
   ========================================================== */
(function () {
  const G = window.GLOO;

  /* ==========================================================
     Gamepad API (standard mapping)
     - stick sx / D-pad : movimento
     - A / Cross        : salto
     - X / Quadrato     : azione (anche RB / RT)
     - B / Cerchio      : eject (anche LB / LT)
     - Start / Select   : pausa
     ========================================================== */
  G.pollGamepad = function () {
    let pad = null;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      if (pads) {
        for (let i = 0; i < pads.length; i++) {
          const p = pads[i];
          if (p && p.connected) {
            if (!pad || p.mapping === 'standard') pad = p;
            if (p.mapping === 'standard') break;
          }
        }
      }
    } catch (e) {
      pad = null;
    }

    const prevKey = G.gamepad.key;
    const key = pad ? pad.index + '|' + pad.id : '';
    G.gamepad.connected = !!pad;
    G.gamepad.id = pad ? pad.id : '';
    G.gamepad.index = pad ? pad.index : -1;
    G.gamepad.key = key;
    if (prevKey !== key) {
      G.bus.emit('gamepad:changed', {
        connected: !!pad,
        id: G.gamepad.id,
        index: G.gamepad.index
      });
    }
    return pad;
  };

  G.padButton = function (pad, index) {
    if (!pad || !pad.buttons || !pad.buttons[index]) return false;
    const b = pad.buttons[index];
    return !!(b.pressed || b.value > 0.5);
  };

  G.padAxis = function (pad, index, deadzone) {
    if (!pad || !pad.axes || pad.axes[index] === undefined) return 0;
    const v = pad.axes[index];
    const dz = deadzone === undefined ? 0.28 : deadzone;
    return Math.abs(v) < dz ? 0 : v;
  };

  G.gamepadLabel = function () {
    if (!G.gamepad.connected) return 'NOT CONNECTED';
    const id = (G.gamepad.id || 'GAMEPAD').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    return (id.length > 34 ? id.slice(0, 33) + '…' : id).toUpperCase();
  };

  G.InputManager = class InputManager {
    constructor(scene) {
      this.scene = scene;
      this.prevGpPause = false;
      this.gpPausePressed = false;
      const kb = scene.input.keyboard;
      const KC = Phaser.Input.Keyboard.KeyCodes;
      kb.addCapture([
        KC.SPACE, KC.UP, KC.DOWN, KC.LEFT, KC.RIGHT,
        KC.W, KC.A, KC.S, KC.D, KC.X, KC.J, KC.C, KC.K, KC.P, KC.ESC
      ]);
      this.keys = kb.addKeys({
        left: KC.LEFT,
        right: KC.RIGHT,
        up: KC.UP,
        down: KC.DOWN,
        a: KC.A,
        d: KC.D,
        w: KC.W,
        s: KC.S,
        jump: KC.SPACE,
        action: KC.X,
        action2: KC.J,
        eject: KC.C,
        eject2: KC.K,
        pause: KC.P,
        esc: KC.ESC
      });

      this.state = { left: false, right: false, up: false, down: false, jump: false, action: false, eject: false };
      this.prev = Object.assign({}, this.state);
      this.pressed = Object.assign({}, this.state);
      this.released = Object.assign({}, this.state);

      const wake = () => G.Audio.init();
      kb.on('keydown', wake);
      scene.input.on('pointerdown', wake);
    }

    update() {
      const k = this.keys;
      const t = G.touch;
      const pad = G.pollGamepad();
      const gp = {
        left: G.padButton(pad, 14) || G.padAxis(pad, 0) < 0,
        right: G.padButton(pad, 15) || G.padAxis(pad, 0) > 0,
        up: G.padButton(pad, 12) || G.padAxis(pad, 1) < 0,
        down: G.padButton(pad, 13) || G.padAxis(pad, 1) > 0,
        jump: G.padButton(pad, 0),
        action: G.padButton(pad, 2) || G.padButton(pad, 5) || G.padButton(pad, 7),
        eject: G.padButton(pad, 1) || G.padButton(pad, 4) || G.padButton(pad, 6)
      };

      const cur = {
        left: !!(k.left.isDown || k.a.isDown || t.left || gp.left),
        right: !!(k.right.isDown || k.d.isDown || t.right || gp.right),
        up: !!(k.up.isDown || k.w.isDown || t.up || gp.up),
        down: !!(k.down.isDown || k.s.isDown || t.down || gp.down),
        jump: !!(k.jump.isDown || t.jump || gp.jump),
        action: !!(k.action.isDown || k.action2.isDown || t.action || gp.action),
        eject: !!(k.eject.isDown || k.eject2.isDown || t.eject || gp.eject)
      };
      const names = ['left', 'right', 'up', 'down', 'jump', 'action', 'eject'];
      for (let i = 0; i < names.length; i++) {
        const n = names[i];
        this.pressed[n] = cur[n] && !this.state[n];
        this.released[n] = !cur[n] && this.state[n];
      }
      this.state = cur;

      const gpPause = G.padButton(pad, 9) || G.padButton(pad, 8);
      this.gpPausePressed = gpPause && !this.prevGpPause;
      this.prevGpPause = gpPause;

      if (pad && (gp.jump || gp.action || gp.eject || gpPause)) {
        // sblocca l'audio anche quando si gioca solo col controller
        G.Audio.init();
      }
    }

    justPause() {
      return (
        Phaser.Input.Keyboard.JustDown(this.keys.pause) ||
        Phaser.Input.Keyboard.JustDown(this.keys.esc) ||
        this.gpPausePressed
      );
    }
  };
})();
