/* ==========================================================
   Procedural audio: every sound is synthesized with WebAudio.
   No external audio files, no licensing headaches.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const A = (G.Audio = {
    ctx: null,
    master: null,
    sfxBus: null,
    musicBus: null,
    delay: null,
    vacuum: null,
    musicTimer: null,
    ready: false
  });

  function now() {
    return A.ctx.currentTime;
  }

  A.init = function () {
    if (A.ctx) {
      if (A.ctx.state === 'suspended') A.ctx.resume();
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = (A.ctx = new C());
    A.master = ctx.createGain();
    A.master.gain.value = 0.62;
    A.master.connect(ctx.destination);

    A.sfxBus = ctx.createGain();
    A.sfxBus.gain.value = G.settings.sound ? 0.9 : 0;
    A.sfxBus.connect(A.master);

    A.musicBus = ctx.createGain();
    A.musicBus.gain.value = G.settings.music ? 0.34 : 0;
    A.musicBus.connect(A.master);

    // dreamy feedback delay for the arpeggio
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(A.musicBus);
    A.delay = delay;

    A.ready = true;
    if (A.ctx.state === 'suspended') A.ctx.resume();
    A.startMusic();
  };

  A.resume = function () {
    if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  };

  A.setSound = function (on) {
    G.settings.sound = !!on;
    if (A.sfxBus) A.sfxBus.gain.setTargetAtTime(on ? 0.9 : 0, now(), 0.08);
  };

  A.setMusic = function (on) {
    G.settings.music = !!on;
    if (A.musicBus) A.musicBus.gain.setTargetAtTime(on ? 0.34 : 0, now(), 0.15);
    if (on) A.startMusic();
  };

  /* ---------------- low level voices ---------------- */
  function tone(opts) {
    if (!A.ctx) return;
    const ctx = A.ctx;
    const t = now() + (opts.delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const dest = opts.music ? A.musicBus : A.sfxBus;
    const d = opts.dur || 0.16;
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq || 440, t);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t + d);
    const vol = (opts.gain === undefined ? 0.18 : opts.gain) * 0.8;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(gain);
    if (opts.echo && A.delay) {
      gain.connect(dest);
      const send = ctx.createGain();
      send.gain.value = 0.5;
      gain.connect(send);
      send.connect(A.delay);
    } else {
      gain.connect(dest);
    }
    osc.start(t);
    osc.stop(t + d + 0.05);
  }
  A.tone = tone;

  let noiseBuf = null;
  function noiseBuffer() {
    if (noiseBuf || !A.ctx) return noiseBuf;
    const ctx = A.ctx;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function noise(opts) {
    if (!A.ctx) return;
    const ctx = A.ctx;
    const t = now() + (opts.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filter || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 900, t);
    if (opts.to) filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), t + (opts.dur || 0.2));
    filter.Q.value = opts.q === undefined ? 1.2 : opts.q;
    const gain = ctx.createGain();
    const vol = opts.gain === undefined ? 0.12 : opts.gain;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (opts.dur || 0.2));
    src.connect(filter);
    filter.connect(gain);
    gain.connect(opts.music ? A.musicBus : A.sfxBus);
    src.start(t);
    src.stop(t + (opts.dur || 0.2) + 0.05);
  }

  /* ---------------- SFX map ---------------- */
  A.sfx = function (name) {
    if (!A.ctx || !G.settings.sound) return;
    switch (name) {
      case 'jump':
        tone({ freq: 330, to: 690, dur: 0.16, type: 'triangle', gain: 0.18 });
        break;
      case 'land':
        noise({ freq: 260, dur: 0.1, gain: 0.1, filter: 'lowpass' });
        tone({ freq: 120, to: 70, dur: 0.1, type: 'sine', gain: 0.1 });
        break;
      case 'float':
        tone({ freq: 520, to: 760, dur: 0.2, type: 'sine', gain: 0.07 });
        break;
      case 'bubble':
        tone({ freq: 700 + Math.random() * 400, to: 1200, dur: 0.09, type: 'sine', gain: 0.045 });
        break;
      case 'swallow':
        tone({ freq: 540, to: 130, dur: 0.28, type: 'square', gain: 0.14 });
        tone({ freq: 1050, to: 420, dur: 0.2, type: 'sine', gain: 0.1, delay: 0.03 });
        break;
      case 'form':
        [523, 659, 784, 1046].forEach((f, i) =>
          tone({ freq: f, dur: 0.18, type: 'triangle', gain: 0.13, delay: i * 0.055, echo: true })
        );
        break;
      case 'eject':
        noise({ freq: 1800, to: 300, dur: 0.24, gain: 0.16, filter: 'bandpass' });
        tone({ freq: 300, to: 90, dur: 0.2, type: 'sawtooth', gain: 0.09 });
        break;
      case 'fire':
        noise({ freq: 900, to: 240, dur: 0.22, gain: 0.14 });
        tone({ freq: 240, to: 120, dur: 0.18, type: 'sawtooth', gain: 0.08 });
        break;
      case 'dash':
        noise({ freq: 500, to: 2400, dur: 0.2, gain: 0.12, filter: 'highpass' });
        break;
      case 'spark':
        tone({ freq: 1400, to: 400, dur: 0.24, type: 'square', gain: 0.07 });
        tone({ freq: 880, dur: 0.18, type: 'sine', gain: 0.06, delay: 0.03, echo: true });
        break;
      case 'pound':
        tone({ freq: 110, to: 32, dur: 0.45, type: 'sine', gain: 0.35 });
        noise({ freq: 320, to: 80, dur: 0.35, gain: 0.2, filter: 'lowpass' });
        break;
      case 'blade':
        tone({ freq: 1600, to: 900, dur: 0.12, type: 'triangle', gain: 0.11 });
        tone({ freq: 900, to: 1400, dur: 0.12, type: 'triangle', gain: 0.07, delay: 0.06 });
        break;
      case 'gem':
        tone({ freq: 988, dur: 0.12, type: 'sine', gain: 0.11, echo: true });
        tone({ freq: 1480, dur: 0.18, type: 'sine', gain: 0.09, delay: 0.06, echo: true });
        break;
      case 'checkpoint':
        [392, 523, 659, 784].forEach((f, i) =>
          tone({ freq: f, dur: 0.25, type: 'sine', gain: 0.1, delay: i * 0.07, echo: true })
        );
        break;
      case 'gate':
        tone({ freq: 180, to: 90, dur: 0.3, type: 'square', gain: 0.1 });
        noise({ freq: 700, to: 200, dur: 0.3, gain: 0.1 });
        break;
      case 'hurt':
        tone({ freq: 240, to: 60, dur: 0.22, type: 'sawtooth', gain: 0.16 });
        noise({ freq: 500, to: 120, dur: 0.18, gain: 0.1 });
        break;
      case 'enemyHit':
        tone({ freq: 380, to: 180, dur: 0.08, type: 'square', gain: 0.08 });
        break;
      case 'enemyDie':
        noise({ freq: 800, to: 140, dur: 0.25, gain: 0.12 });
        tone({ freq: 260, to: 70, dur: 0.2, type: 'triangle', gain: 0.08 });
        break;
      case 'roar':
        tone({ freq: 90, to: 45, dur: 1.0, type: 'sawtooth', gain: 0.24 });
        tone({ freq: 140, to: 70, dur: 0.9, type: 'square', gain: 0.1, delay: 0.05 });
        noise({ freq: 240, to: 60, dur: 0.9, gain: 0.14, filter: 'lowpass' });
        break;
      case 'bossHit':
        tone({ freq: 150, to: 50, dur: 0.3, type: 'square', gain: 0.16 });
        noise({ freq: 400, to: 120, dur: 0.25, gain: 0.12 });
        break;
      case 'orb':
        tone({ freq: 1200, to: 300, dur: 0.4, type: 'sine', gain: 0.14 });
        noise({ freq: 2000, to: 500, dur: 0.3, gain: 0.1 });
        break;
      case 'portal':
        [261, 392, 523, 784, 1046].forEach((f, i) =>
          tone({ freq: f, dur: 0.6, type: 'sine', gain: 0.08, delay: i * 0.09, echo: true })
        );
        break;
      case 'victory':
        [523, 659, 784, 1046, 1318].forEach((f, i) =>
          tone({ freq: f, dur: 0.5, type: 'triangle', gain: 0.14, delay: i * 0.12, echo: true })
        );
        break;
      case 'gameover':
        [392, 330, 262, 196].forEach((f, i) =>
          tone({ freq: f, dur: 0.4, type: 'sine', gain: 0.14, delay: i * 0.16 })
        );
        break;
      case 'click':
        tone({ freq: 700, to: 950, dur: 0.06, type: 'square', gain: 0.06 });
        break;
      case 'pause':
        tone({ freq: 520, to: 330, dur: 0.1, type: 'triangle', gain: 0.07 });
        break;
      default:
        break;
    }
  };

  /* ---------------- vacuum loop ---------------- */
  A.vacuumStart = function () {
    if (!A.ctx || !G.settings.sound || A.vacuum) return;
    const ctx = A.ctx;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 9;
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.gain.setTargetAtTime(0.075, now(), 0.08);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(A.sfxBus);
    src.start();
    lfo.start();
    A.vacuum = { src, lfo, gain };
  };

  A.vacuumStop = function () {
    if (!A.vacuum) return;
    const v = A.vacuum;
    A.vacuum = null;
    try {
      v.gain.gain.setTargetAtTime(0.0001, now(), 0.05);
      v.src.stop(now() + 0.25);
      v.lfo.stop(now() + 0.25);
    } catch (e) {}
  };

  /* ---------------- ambient score ---------------- */
  const SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

  A.startMusic = function () {
    if (!A.ctx || !G.settings.music || A.musicTimer) return;
    let step = 0;
    const playStep = () => {
      if (!A.ctx || !G.settings.music) return;
      // evita una raffica di note arretrate se il contesto è ancora sospeso
      if (A.ctx.state !== 'running') {
        step++;
        return;
      }
      const t = now();
      const note = SCALE[(step * 3 + (step % 2 ? 2 : 0)) % SCALE.length];
      // sparse bell arpeggio
      if (step % 2 === 0) {
        tone({ freq: note * 2, dur: 0.5, type: 'sine', gain: 0.05, music: true, echo: true, delay: 0 });
      }
      if (step % 4 === 0) {
        tone({ freq: note / 2, dur: 1.6, type: 'triangle', gain: 0.028, music: true });
      }
      if (step % 8 === 0) {
        tone({ freq: 110, dur: 3.2, type: 'sine', gain: 0.05, music: true });
        tone({ freq: 164.81, dur: 3.2, type: 'sine', gain: 0.025, music: true });
      }
      // distant wind
      if (step % 16 === 7 && A.ctx) {
        noise({ freq: 320, to: 180, dur: 2.6, gain: 0.012, filter: 'bandpass', music: true, q: 0.6 });
      }
      step++;
    };
    this.musicTimer = setInterval(playStep, 640);
    playStep();
  };

  A.stopMusic = function () {
    if (A.musicTimer) clearInterval(A.musicTimer);
    A.musicTimer = null;
  };

  A.duck = function (on) {
    if (!A.musicBus) return;
    A.musicBus.gain.setTargetAtTime(on ? 0.12 : G.settings.music ? 0.34 : 0, now(), 0.2);
  };
})();
