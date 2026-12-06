/* ==========================================================
   BootScene — dipinge tutta la pixel art e parte.
   ========================================================== */
(function () {
  const G = window.GLOO;

  G.BootScene = class BootScene extends Phaser.Scene {
    constructor() {
      super('Boot');
    }

    // Sprite del personaggio (una per forma) ed effetti fatti con PixelLab.
    preload() {
      this.load.on('loaderror', (f) => console.warn('GLOO: risorsa mancante', f && f.src));
      (G.FORM_ORDER || []).forEach((k) => this.load.image('pl_' + k, 'assets/gloo/' + k + '.png'));
      if (G.VFX) G.VFX.preload(this);
    }

    create() {
      this.cameras.main.setBackgroundColor('#080513');
      const title = this.add.text(G.CX, 330, 'GLOO', {
        fontFamily: G.font,
        fontSize: '58px',
        fontStyle: '800',
        color: '#8ff6ff',
        stroke: '#0a0b1e',
        strokeThickness: 10
      });
      title.setOrigin(0.5);

      G.Art.generate(this);

      this.cameras.main.fadeOut(240, 0, 0, 0);
      this.time.delayedCall(200, () => this.scene.start('Title'));
    }
  };
})();
