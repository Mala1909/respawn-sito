/* ==========================================================
   GLOO
   Global constants, forms, settings and the run state.
   ========================================================== */
(function () {
  const G = (window.GLOO = window.GLOO || {});

  G.WIDTH = 1280;
  G.HEIGHT = 720;
  G.CX = 640;
  G.TILE = 32;
  G.GRAVITY = 1520;
  G.MAX_GEMS = 100;
  G.VERSION = '1.0.0';

  G.IS_TOUCH = (() => {
    try {
      return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    } catch (e) {
      return false;
    }
  })();

  G.DEPTH = {
    SKY: -100,
    MIST: -95,
    CITY: -90,
    TOWERS: -80,
    ISLAND: -70,
    TREE: -60,
    CANOPY: -55,
    DECOR_BACK: -40,
    TILE: 0,
    PROP: 5,
    ENEMY: 8,
    PLAYER: 10,
    FX: 14,
    FRONT: 20,
    VIGNETTE: 60
  };

  // VFX: da quante particelle uno scoppio è "grande" (bagliore + nucleo + schegge).
  // Sotto questa soglia restano leggeri: sono le scie chiamate ogni frame.
  G.FX_BIG = 5;

  /* ---------- Mutation forms ---------- */
  G.FORMS = {
    base: {
      key: 'base',
      name: 'Jelly',
      title: 'JELLY FORM',
      color: 0x63dcff,
      css: '#63dcff',
      speed: 238,
      jump: 592,
      gravity: 1,
      action: 'vacuum',
      icon: 'icon_vacuum',
      desc: 'Inhale & float',
      hint: 'Hold ACTION to inhale and swallow creatures.'
    },
    spiky: {
      key: 'spiky',
      name: 'Spike-Bug',
      title: 'SPIKE FORM',
      color: 0xb79cff,
      css: '#b79cff',
      speed: 268,
      jump: 566,
      gravity: 1,
      action: 'dash',
      icon: 'icon_spiky',
      desc: 'Dash · wall-climb',
      hint: 'ACTION dashes through cracked wood. Push into walls to climb.'
    },
    pyro: {
      key: 'pyro',
      name: 'Pyro-Wisp',
      title: 'PYRO FORM',
      color: 0xff8a4d,
      css: '#ff8a4d',
      speed: 244,
      jump: 576,
      gravity: 1,
      action: 'fire',
      icon: 'icon_pyro',
      desc: 'Burn obstacles',
      hint: 'ACTION spits a fireball that burns brambles and foes.'
    },
    spark: {
      key: 'spark',
      name: 'Spark-Jelly',
      title: 'SPARK FORM',
      color: 0xffd75e,
      css: '#ffd75e',
      speed: 252,
      jump: 590,
      gravity: 1,
      action: 'spark',
      icon: 'icon_spark',
      desc: 'Magnetic burst',
      hint: 'ACTION releases a magnetic pulse. It opens coil gates and pulls crystals.'
    },
    heavy: {
      key: 'heavy',
      name: 'Rock-Golem',
      title: 'HEAVY FORM',
      color: 0xa7b6c9,
      css: '#a7b6c9',
      speed: 184,
      jump: 476,
      gravity: 1.55,
      action: 'pound',
      icon: 'icon_heavy',
      desc: 'Ground-pound',
      hint: 'ACTION in mid-air slams down. The shockwave breaks stone and triggers plates.'
    },
    blade: {
      key: 'blade',
      name: 'Blade-Drone',
      title: 'BLADE FORM',
      color: 0x54e7c3,
      css: '#54e7c3',
      speed: 256,
      jump: 572,
      gravity: 1,
      action: 'blade',
      icon: 'icon_blade',
      desc: 'Boomerang blade',
      hint: 'ACTION throws a returning blade. It flips distant levers.'
    },
    /* ---------- Fusioni (non si ottengono ingoiando, ma agli altari) ---------- */
    magma: {
      key: 'magma',
      name: 'Magma',
      title: 'MAGMA FORM',
      color: 0xff6a3d,
      css: '#ff6a3d',
      speed: 266,
      jump: 568,
      gravity: 1,
      action: 'dash',
      icon: 'icon_magma',
      desc: 'Magma dash · burn',
      hint: 'ACTION dashes through wood, climbs walls and leaves a burning trail.',
      fusion: true,
      fusionOf: ['spiky', 'pyro']
    },
    tempest: {
      key: 'tempest',
      name: 'Tempest',
      title: 'TEMPEST FORM',
      color: 0x4fe0c8,
      css: '#4fe0c8',
      speed: 258,
      jump: 574,
      gravity: 1,
      action: 'stormBlade',
      icon: 'icon_tempest',
      desc: 'Storm blade · pulse',
      hint: 'ACTION throws a storm blade that opens coil gates and pulls crystals.',
      fusion: true,
      fusionOf: ['blade', 'spark']
    },
    time: {
      key: 'time',
      name: 'Chrono',
      title: 'CHRONO FORM',
      color: 0x9fe8ff,
      css: '#9fe8ff',
      speed: 246,
      jump: 584,
      gravity: 1,
      action: 'timeSlow',
      icon: 'icon_time',
      desc: 'Slow time',
      hint: 'ACTION slows nearby creatures and opens chrono gates.'
    },
    blast: {
      key: 'blast',
      name: 'Blast',
      title: 'BLAST FORM',
      color: 0xffc45e,
      css: '#ffc45e',
      speed: 238,
      jump: 576,
      gravity: 1,
      action: 'bomb',
      icon: 'icon_blast',
      desc: 'Bomb burst',
      hint: 'ACTION lobs a bomb that breaks blast walls and hits groups.'
    },
    frost: {
      key: 'frost',
      name: 'Frost',
      title: 'FROST FORM',
      color: 0xa8e8ff,
      css: '#a8e8ff',
      speed: 248,
      jump: 580,
      gravity: 1,
      action: 'frost',
      icon: 'icon_frost',
      desc: 'Freezing wave',
      hint: 'ACTION releases a freezing wave that stops creatures.'
    },
    laser: {
      key: 'laser',
      name: 'Laser',
      title: 'LASER FORM',
      color: 0xff5f8a,
      css: '#ff5f8a',
      speed: 250,
      jump: 578,
      gravity: 1,
      action: 'laser',
      icon: 'icon_laser',
      desc: 'Piercing beam',
      hint: 'ACTION fires a piercing beam through foes.'
    },
    mine: {
      key: 'mine',
      name: 'Mine',
      title: 'MINE FORM',
      color: 0xffd166,
      css: '#ffd166',
      speed: 236,
      jump: 570,
      gravity: 1,
      action: 'mine',
      icon: 'icon_mine',
      desc: 'Proximity mine',
      hint: 'ACTION drops a mine that explodes near enemies.'
    },
    shield: {
      key: 'shield',
      name: 'Aegis',
      title: 'AEGIS FORM',
      color: 0xb8ff9f,
      css: '#b8ff9f',
      speed: 224,
      jump: 552,
      gravity: 1,
      action: 'shield',
      icon: 'icon_shield',
      desc: 'Damage shield',
      hint: 'ACTION raises a shield that blocks one hit.'
    },
    wind: {
      key: 'wind',
      name: 'Gale',
      title: 'GALE FORM',
      color: 0xd8ffff,
      css: '#d8ffff',
      speed: 268,
      jump: 590,
      gravity: 1,
      action: 'gale',
      icon: 'icon_wind',
      desc: 'Gust burst',
      hint: 'ACTION blasts enemies and shots away.'
    },
    chain: {
      key: 'chain',
      name: 'Volt',
      title: 'VOLT FORM',
      color: 0xe8ff5e,
      css: '#e8ff5e',
      speed: 258,
      jump: 582,
      gravity: 1,
      action: 'chain',
      icon: 'icon_chain',
      desc: 'Chain lightning',
      hint: 'ACTION arcs lightning between nearby foes.'
    },
    meteor: {
      key: 'meteor',
      name: 'Meteor',
      title: 'METEOR FORM',
      color: 0xff7a3d,
      css: '#ff7a3d',
      speed: 228,
      jump: 560,
      gravity: 1,
      action: 'meteor',
      icon: 'icon_meteor',
      desc: 'Meteor strike',
      hint: 'ACTION calls a meteor on the marked ground.'
    },
    blink: {
      key: 'blink',
      name: 'Blink',
      title: 'BLINK FORM',
      color: 0xc08bff,
      css: '#c08bff',
      speed: 274,
      jump: 588,
      gravity: 1,
      action: 'blink',
      icon: 'icon_blink',
      desc: 'Short teleport',
      hint: 'ACTION blinks forward through danger.'
    },
    song: {
      key: 'song',
      name: 'Song',
      title: 'SONG FORM',
      color: 0xff9ae6,
      css: '#ff9ae6',
      speed: 240,
      jump: 576,
      gravity: 1,
      action: 'song',
      icon: 'icon_song',
      desc: 'Stunning melody',
      hint: 'ACTION stuns nearby creatures with a melody.'
    },
    venom: {
      key: 'venom',
      name: 'Venom',
      title: 'VENOM FORM',
      color: 0x8dff5e,
      css: '#8dff5e',
      speed: 246,
      jump: 578,
      gravity: 1,
      action: 'venom',
      icon: 'icon_venom',
      desc: 'Poison shot',
      hint: 'ACTION spits poison that damages over time.'
    }
  };

  G.FORM_ORDER = [
    'base',
    'spiky',
    'pyro',
    'spark',
    'heavy',
    'blade',
    'magma',
    'tempest',
    'time',
    'blast',
    'frost',
    'laser',
    'mine',
    'shield',
    'wind',
    'chain',
    'meteor',
    'blink',
    'song',
    'venom'
  ];

  /* ---------- Ricette di fusione ---------- */
  // Un altare di fusione trasforma Gloo se è in una delle due forme indicate.
  G.FUSIONS = [
    {
      id: 'magma',
      forms: ['spiky', 'pyro'],
      short: ['SPIKE', 'PYRO'],
      color: 0xff6a3d,
      css: '#ff6a3d'
    },
    {
      id: 'tempest',
      forms: ['blade', 'spark'],
      short: ['BLADE', 'SPARK'],
      color: 0x4fe0c8,
      css: '#4fe0c8'
    }
  ];

  G.fusionById = function (id) {
    return G.FUSIONS.filter((f) => f.id === id)[0] || null;
  };

  G.LEVEL_NAMES = {
    '1-1': 'The Metallic Woods',
    '1-2': 'Metallic Woods — Depths',
    boss: 'Heart of the Woods',
    '2-1': 'Crystal Caverns — Entrance',
    '2-2': 'Crystal Caverns — Depths',
    '2-3': 'Crystal Caverns — Prism Sanctum',
    boss2: 'Prism Sanctum',
    '3-1': 'Last Signal — Threshold',
    '3-2': 'Last Signal — Relay',
    '3-3': 'Last Signal — Choir',
    boss3: 'The Silent Choir',
    '4-1': 'Ember Foundry — Gates',
    '4-2': 'Ember Foundry — Crucible',
    '4-3': 'Ember Foundry — Throne',
    boss4: 'The Molten Throne'
  };

  /* ---------- Mappa galattica: mondi esplorabili ---------- */
  // Ogni mondo è un nodo del hub. Il terzo si apre dopo il Prism Warden.
  G.WORLDS = [
    {
      id: 'w1',
      name: 'Metallic Woods',
      subtitle: 'WORLD 1',
      tagline: 'Rusted forest · Iron Bark',
      desc: 'A forest grown over an ancient machine. Brambles, drones and the Iron Bark guard its heart.',
      start: '1-1',
      levels: ['1-1', '1-2', 'boss'],
      bossId: 'boss',
      bossScene: 'Boss',
      color: 0x7dffd8,
      css: '#7dffd8',
      accent: 0x6ff3ff,
      planet: 'planet_w1'
    },
    {
      id: 'w2',
      name: 'Crystal Caverns',
      subtitle: 'WORLD 2',
      tagline: 'Frozen crystal · Prism Warden',
      desc: 'A violet cavern of living crystal. Light bends here, and the Prism Warden watches every shard.',
      start: '2-1',
      levels: ['2-1', '2-2', '2-3', 'boss2'],
      bossId: 'boss2',
      bossScene: 'Prism',
      color: 0xc08bff,
      css: '#c08bff',
      accent: 0xff9ae6,
      planet: 'planet_w2'
    },
    {
      id: 'w3',
      name: 'The Last Signal',
      subtitle: 'WORLD 3',
      tagline: 'Broken relay · The Last Echo',
      desc: 'Beyond the void, a broken relay repeats Gloo’s own voice. The Last Echo guards the source of the signal.',
      start: '3-1',
      levels: ['3-1', '3-2', '3-3', 'boss3'],
      bossId: 'boss3',
      bossScene: 'Echo',
      color: 0x6ff3ff,
      css: '#6ff3ff',
      accent: 0xff9ae6,
      planet: 'planet_w3'
    },
    {
      id: 'w4',
      name: 'Ember Foundry',
      subtitle: 'WORLD 4',
      tagline: 'Molten iron · Forge Tyrant',
      desc: 'A buried foundry still burning under the void. Lava channels, slag beasts and the Forge Tyrant guard the last furnace.',
      start: '4-1',
      levels: ['4-1', '4-2', '4-3', 'boss4'],
      bossId: 'boss4',
      bossScene: 'Forge',
      color: 0xff9a4d,
      css: '#ff9a4d',
      accent: 0xffd166,
      planet: 'planet_w4'
    },
    {
      id: 'w5',
      name: '???',
      subtitle: 'WORLD 5',
      tagline: 'The furnace goes quiet',
      desc: 'Beyond the foundry, the chart keeps burning. A new world is already forming in the smoke.',
      start: null,
      levels: [],
      bossId: null,
      bossScene: null,
      color: 0x8aa0c0,
      css: '#8aa0c0',
      accent: 0x9fe8ff,
      planet: 'planet_w5',
      comingSoon: true
    }
  ];

  G.worldById = function (id) {
    return G.WORLDS.filter((w) => w.id === id)[0] || null;
  };

  G.nextWorld = function (id) {
    const i = G.WORLDS.findIndex((w) => w.id === id);
    return i >= 0 ? G.WORLDS[i + 1] || null : null;
  };

  G.unlockNextWorld = function (fromId) {
    const next = G.nextWorld(fromId);
    if (!next || next.comingSoon) return null;
    G.unlockWorld(next.id);
    return next;
  };

  G.bossSceneFor = function (worldId) {
    const w = G.worldById(worldId);
    return w && w.bossScene ? w.bossScene : null;
  };

  G.worldForLevel = function (levelId) {
    if (!levelId) return null;
    return (
      G.WORLDS.filter((w) => w.levels && w.levels.indexOf(levelId) >= 0)[0] ||
      (levelId === 'boss' ? G.WORLDS[0] : levelId === 'boss2' ? G.WORLDS[1] : null)
    );
  };

  /* ---------- Progresso galattico persistente ---------- */
  G.PROGRESS_KEY = 'gloo.progress.v1';
  G.progress = {
    unlocked: { w1: true, w2: false, w3: false, w4: false, w5: false },
    cleared: {},
    bestGems: {},
    levels: {},
    codex: {},
    upgrades: {},
    bank: 0,
    w3Intro: false,
    w4Intro: false
  };
  G._freshBank = true;
  try {
    const rawProgress = localStorage.getItem(G.PROGRESS_KEY);
    if (rawProgress) {
      const p = JSON.parse(rawProgress);
      if (p && typeof p === 'object') {
        G.progress.unlocked = Object.assign({ w1: true }, p.unlocked || {});
        G.progress.cleared = Object.assign({}, p.cleared || {});
        G.progress.bestGems = Object.assign({}, p.bestGems || {});
        G.progress.levels = Object.assign({}, p.levels || {});
        G.progress.upgrades = Object.assign({}, p.upgrades || {});
        G.progress.codex = Object.assign({}, p.codex || {});
        G.progress.bank = typeof p.bank === 'number' ? Math.max(0, Math.floor(p.bank)) : 0;
        G.progress.w3Intro = !!p.w3Intro;
        G.progress.w4Intro = !!p.w4Intro;
        G._freshBank = p.bank === undefined;
      }
    }
  } catch (e) {}

  G.persistProgress = function () {
    try {
      localStorage.setItem(G.PROGRESS_KEY, JSON.stringify(G.progress));
    } catch (e) {}
  };

  /* ---------- Codex / bestiario ---------- */
  G.CODEX_CREATURES = [
    {
      id: 'enemy_spike',
      name: 'Spike-Bug',
      tex: 'enemy_spike',
      world: 'w1',
      grant: 'spiky',
      hp: 24,
      desc: 'A rusted beetle that charges along the ground. Swallow it to gain the Spike form.'
    },
    {
      id: 'enemy_pyro',
      name: 'Pyro-Wisp',
      tex: 'enemy_pyro',
      world: 'w1',
      grant: 'pyro',
      hp: 30,
      desc: 'A drifting ember that spits fire. Swallow it to gain the Pyro form.'
    },
    {
      id: 'enemy_spark',
      name: 'Spark-Jelly',
      tex: 'enemy_spark',
      world: 'w2',
      grant: 'spark',
      hp: 30,
      desc: 'A magnetic jelly that opens coil gates. Swallow it to gain the Spark form.'
    },
    {
      id: 'enemy_golem',
      name: 'Rock-Golem',
      tex: 'enemy_golem',
      world: 'w1',
      grant: 'heavy',
      hp: 72,
      desc: 'A slow stone brute. It resists suction and grants the Heavy form.'
    },
    {
      id: 'enemy_drone',
      name: 'Blade-Drone',
      tex: 'enemy_drone',
      world: 'w1',
      grant: 'blade',
      hp: 32,
      desc: 'A flying saw drone. Its boomerang blade flips distant levers.'
    },
    {
      id: 'enemy_stalker',
      name: 'Crystal Stalker',
      tex: 'enemy_stalker',
      world: 'w2',
      grant: 'spark',
      hp: 34,
      desc: 'It hides inside crystal walls, then ambushes. It grants the Spark form.'
    },
    {
      id: 'enemy_wisp',
      name: 'Signal Wisp',
      tex: 'enemy_wisp',
      world: 'w3',
      grant: 'spark',
      hp: 40,
      desc: 'A drifting echo that fires seeking bolts. Swallow it to gain the Spark form.'
    },
    {
      id: 'enemy_sentinel',
      name: 'Echo Sentinel',
      tex: 'enemy_sentinel',
      world: 'w3',
      grant: 'heavy',
      hp: 95,
      desc: 'A black monolith that walks. Its core answers only to a ground pound. It grants the Heavy form.'
    },
    {
      id: 'enemy_chrono',
      name: 'Chrono Mite',
      tex: 'enemy_chrono',
      world: 'w3',
      grant: 'time',
      hp: 36,
      desc: 'A clockwork mite that skips through time. Swallow it to gain the Chrono form.'
    },
    {
      id: 'enemy_grub',
      name: 'Blast Grub',
      tex: 'enemy_grub',
      world: 'w3',
      grant: 'blast',
      hp: 50,
      desc: 'A fat grub with a volatile sac. It lobs bombs and grants the Blast form.'
    },
    {
      id: 'enemy_frost',
      name: 'Frost Moth',
      tex: 'enemy_frost',
      world: 'w3',
      grant: 'frost',
      hp: 38,
      desc: 'A pale moth that leaves a trail of frost. It grants the Frost form.'
    },
    {
      id: 'enemy_ray',
      name: 'Prism Ray',
      tex: 'enemy_ray',
      world: 'w3',
      grant: 'laser',
      hp: 42,
      desc: 'A floating ray that fires focused light. It grants the Laser form.'
    },
    {
      id: 'enemy_snail',
      name: 'Mine Snail',
      tex: 'enemy_snail',
      world: 'w3',
      grant: 'mine',
      hp: 46,
      desc: 'A slow snail with a volatile shell. It grants the Mine form.'
    },
    {
      id: 'enemy_crab',
      name: 'Aegis Crab',
      tex: 'enemy_crab',
      world: 'w3',
      grant: 'shield',
      hp: 60,
      desc: 'A crab with a shielded shell. It grants the Aegis form.'
    },
    {
      id: 'enemy_gale',
      name: 'Gale Wisp',
      tex: 'enemy_gale',
      world: 'w3',
      grant: 'wind',
      hp: 36,
      desc: 'A wisp of living wind. It grants the Gale form.'
    },
    {
      id: 'enemy_eel',
      name: 'Volt Eel',
      tex: 'enemy_eel',
      world: 'w3',
      grant: 'chain',
      hp: 46,
      desc: 'An eel of static that arcs between prey. It grants the Volt form.'
    },
    {
      id: 'enemy_beetle',
      name: 'Cinder Beetle',
      tex: 'enemy_beetle',
      world: 'w3',
      grant: 'meteor',
      hp: 54,
      desc: 'A beetle with a molten core. It grants the Meteor form.'
    },
    {
      id: 'enemy_cat',
      name: 'Phase Cat',
      tex: 'enemy_cat',
      world: 'w3',
      grant: 'blink',
      hp: 38,
      desc: 'A cat that slips between spaces. It grants the Blink form.'
    },
    {
      id: 'enemy_chime',
      name: 'Chime Moth',
      tex: 'enemy_chime',
      world: 'w3',
      grant: 'song',
      hp: 40,
      desc: 'A moth whose wings ring like bells. It grants the Song form.'
    },
    {
      id: 'enemy_slug',
      name: 'Toxic Slug',
      tex: 'enemy_slug',
      world: 'w3',
      grant: 'venom',
      hp: 48,
      desc: 'A slug that leaves corrosive slime. It grants the Venom form.'
    },
    {
      id: 'enemy_hound',
      name: 'Ember Hound',
      tex: 'enemy_hound',
      world: 'w4',
      grant: 'pyro',
      hp: 44,
      desc: 'A cinder hound that charges through the foundry. It grants the Pyro form.'
    },
    {
      id: 'enemy_forge',
      name: 'Forge Wisp',
      tex: 'enemy_forge',
      world: 'w4',
      grant: 'spark',
      hp: 40,
      desc: 'A spark of furnace light that spits embers. It grants the Spark form.'
    },
    {
      id: 'enemy_slag',
      name: 'Slag Golem',
      tex: 'enemy_slag',
      world: 'w4',
      grant: 'heavy',
      hp: 100,
      desc: 'A walking slab of cooled slag. It resists suction and grants the Heavy form.'
    },
    {
      id: 'boss_iron',
      name: 'Iron Bark',
      tex: 'boss',
      world: 'w1',
      boss: true,
      hp: 140,
      desc: 'The Warden of the Metallic Woods. Seeds, slams and shield orbs.'
    },
    {
      id: 'boss_prism',
      name: 'Prism Warden',
      tex: 'prism_boss',
      world: 'w2',
      boss: true,
      hp: 150,
      desc: 'The Keeper of the Crystal Caverns. Shards, beams and prism pylons.'
    },
    {
      id: 'boss_echo',
      name: 'The Last Echo',
      tex: 'echo_boss',
      world: 'w3',
      boss: true,
      hp: 200,
      desc: 'A mirror of Gloo at the end of the signal. Orbs, mirrored dashes and void waves.'
    },
    {
      id: 'boss_forge',
      name: 'Forge Tyrant',
      tex: 'forge_boss',
      world: 'w4',
      boss: true,
      hp: 220,
      desc: 'The master of the Ember Foundry. Hammer slams, anvil shields and lava waves.'
    }
  ];

  G.markCodex = function (id) {
    if (!id) return false;
    if (!G.progress.codex) G.progress.codex = {};
    if (G.progress.codex[id]) return false;
    G.progress.codex[id] = true;
    G.persistProgress();
    return true;
  };

  G.codexHas = function (id) {
    return !!(G.progress.codex && G.progress.codex[id]);
  };

  G.unlockedWorlds = function () {
    return G.WORLDS.filter((w) => !w.comingSoon && G.worldUnlocked(w.id));
  };

  G.worldUnlocked = function (id) {
    if (id === 'w1') return true;
    return !!G.progress.unlocked[id];
  };

  G.unlockWorld = function (id) {
    if (!id || G.progress.unlocked[id]) return false;
    G.progress.unlocked[id] = true;
    G.markCodex('world_' + id);
    G.persistProgress();
    return true;
  };

  G.markWorldCleared = function (id, gems) {
    if (!id) return;
    G.progress.cleared[id] = true;
    G.progress.unlocked[id] = true;
    G.markCodex('world_' + id);
    const g = Math.max(0, Math.round(gems || 0));
    if (g > (G.progress.bestGems[id] || 0)) G.progress.bestGems[id] = g;
    G.persistProgress();
  };

  G.markLevelCleared = function (levelId) {
    if (!levelId || G.progress.levels[levelId]) return;
    G.progress.levels[levelId] = true;
    G.persistProgress();
  };

  G.worldStats = function (w) {
    if (!w) return { done: 0, total: 0, cleared: false, bestGems: 0 };
    const levels = w.levels || [];
    const done = levels.filter((l) => !!G.progress.levels[l]).length;
    return {
      done: done,
      total: levels.length,
      cleared: !!G.progress.cleared[w.id],
      bestGems: G.progress.bestGems[w.id] || 0
    };
  };

  // Un salvataggio (o la run corrente) dentro un mondo implica che quel
  // mondo è già stato raggiunto: serve a non richiudere la mappa a chi ha
  // salvataggi creati prima dell'introduzione del hub.
  G.syncProgress = function () {
    let changed = false;
    (G.saves || []).forEach((s) => {
      const w = G.worldForLevel(s.levelId);
      if (w && !G.progress.unlocked[w.id]) {
        G.progress.unlocked[w.id] = true;
        changed = true;
      }
    });
    const rw = G.run ? G.worldForLevel(G.run.levelId) : null;
    if (rw && !G.progress.unlocked[rw.id]) {
      G.progress.unlocked[rw.id] = true;
      changed = true;
    }
    // Codex: voci già guadagnate dai progressi esistenti.
    // Migrazione Mondo 3: chi aveva già una run nel Mondo 2 quando il nuovo
    // mondo è stato introdotto riceve accesso al segnale senza dover
    // ricominciare. Le nuove partite devono invece completare le Caverne.
    if (!G.progress.w3Intro) {
      let legacyW2 = !!G.progress.unlocked.w2;
      (G.saves || []).forEach((s) => {
        const sw = G.worldForLevel(s.levelId);
        if (sw && sw.id === 'w2') legacyW2 = true;
      });
      const rw0 = G.run ? G.worldForLevel(G.run.levelId) : null;
      if (rw0 && rw0.id === 'w2') legacyW2 = true;
      if (legacyW2 && !G.progress.unlocked.w3) {
        G.progress.unlocked.w3 = true;
        changed = true;
      }
      G.progress.w3Intro = true;
      changed = true;
    }
    // Migrazione Mondo 4: chi ha già raggiunto il Mondo 3 riceve accesso alla
    // Fucina senza dover sconfiggere di nuovo The Last Echo.
    if (!G.progress.w4Intro) {
      let legacyW3 = !!G.progress.unlocked.w3;
      (G.saves || []).forEach((s) => {
        const sw = G.worldForLevel(s.levelId);
        if (sw && sw.id === 'w3') legacyW3 = true;
      });
      const rw1 = G.run ? G.worldForLevel(G.run.levelId) : null;
      if (rw1 && rw1.id === 'w3') legacyW3 = true;
      if (legacyW3 && !G.progress.unlocked.w4) {
        G.progress.unlocked.w4 = true;
        changed = true;
      }
      G.progress.w4Intro = true;
      changed = true;
    }
    G.markCodex('form_base');
    G.markCodex('world_w1');
    if (G.progress.unlocked.w2) G.markCodex('world_w2');
    // Il Mondo 3 si apre completando le Caverne di Cristallo.
    if (G.progress.cleared.w2 && !G.progress.unlocked.w3) {
      G.progress.unlocked.w3 = true;
      changed = true;
    }
    if (G.progress.cleared.w3 && !G.progress.unlocked.w4) {
      G.progress.unlocked.w4 = true;
      changed = true;
    }
    if (G.progress.unlocked.w3) G.markCodex('world_w3');
    if (G.progress.unlocked.w4) G.markCodex('world_w4');
    if (G.progress.cleared.w1) G.markCodex('boss_iron');
    if (G.progress.cleared.w2) G.markCodex('boss_prism');
    if (G.progress.cleared.w3) G.markCodex('boss_echo');
    if (G.progress.cleared.w4) G.markCodex('boss_forge');
    if (changed) G.persistProgress();
  };

  /* ---------- Potenziamenti permanenti (GLOO LAB) ---------- */
  G.UPGRADES = [
    {
      id: 'vitality',
      name: 'Vitality',
      desc: '+10 max HP',
      max: 5,
      costs: [20, 35, 55, 80, 110],
      color: 0x7dffd8,
      css: '#7dffd8',
      icon: 'upg_vitality'
    },
    {
      id: 'energy',
      name: 'Energy Core',
      desc: '+10 max energy',
      max: 5,
      costs: [20, 35, 55, 80, 110],
      color: 0x9fe8ff,
      css: '#9fe8ff',
      icon: 'upg_energy'
    },
    {
      id: 'vacuum',
      name: 'Vacuum Reach',
      desc: '+15 px suction range',
      max: 3,
      costs: [30, 60, 100],
      color: 0xffd75e,
      css: '#ffd75e',
      icon: 'upg_vacuum'
    },
    {
      id: 'armor',
      name: 'Jelly Armor',
      desc: '-8% damage taken',
      max: 3,
      costs: [40, 70, 110],
      color: 0xff9ae6,
      css: '#ff9ae6',
      icon: 'upg_armor'
    },
    {
      id: 'life',
      name: 'Extra Life',
      desc: '+1 starting life',
      max: 2,
      costs: [80, 160],
      color: 0xff6f8a,
      css: '#ff6f8a',
      icon: 'upg_life'
    }
  ];

  G.upgradeById = function (id) {
    return G.UPGRADES.filter((u) => u.id === id)[0] || null;
  };

  G.upgradeLevel = function (id) {
    return (G.progress.upgrades && G.progress.upgrades[id]) || 0;
  };

  G.upgradeCost = function (id) {
    const def = G.upgradeById(id);
    if (!def) return null;
    const lvl = G.upgradeLevel(id);
    return lvl >= def.max ? null : def.costs[lvl];
  };

  G.upgradeStats = function () {
    return {
      hp: 10 * G.upgradeLevel('vitality'),
      energy: 10 * G.upgradeLevel('energy'),
      range: 15 * G.upgradeLevel('vacuum'),
      armor: 0.08 * G.upgradeLevel('armor'),
      lives: G.upgradeLevel('life')
    };
  };

  G.startLives = function () {
    return 3 + G.upgradeStats().lives;
  };

  G.addCrystalBank = function (n) {
    const v = Math.max(0, Math.round(n || 0));
    if (!v) return;
    G.progress.bank = (G.progress.bank || 0) + v;
    G.persistProgress();
  };

  G.buyUpgrade = function (id) {
    const def = G.upgradeById(id);
    if (!def) return { ok: false, reason: 'invalid' };
    const lvl = G.upgradeLevel(id);
    if (lvl >= def.max) return { ok: false, reason: 'max' };
    const cost = def.costs[lvl];
    if ((G.progress.bank || 0) < cost) return { ok: false, reason: 'poor', cost: cost };
    G.progress.bank -= cost;
    G.progress.upgrades[id] = lvl + 1;
    const up = G.upgradeStats();
    if (G.run) {
      if (id === 'vitality') {
        G.run.hpMax = 100 + up.hp;
        G.run.hp = Math.min(G.run.hpMax, (G.run.hp || 0) + 10);
      } else if (id === 'energy') {
        G.run.energyMax = 100 + up.energy;
        G.run.energy = Math.min(G.run.energyMax, (G.run.energy || 0) + 10);
      } else if (id === 'life') {
        G.run.lives = (G.run.lives || 0) + 1;
      }
      if (G.run.saveId) G.saveRun();
    }
    G.persistProgress();
    return { ok: true, cost: cost, level: lvl + 1 };
  };

  /* ---------- Settings ---------- */
  const DEVICE_LANG = (() => {
    try {
      return (navigator.language || 'en').toLowerCase().indexOf('it') === 0 ? 'it' : 'en';
    } catch (e) {
      return 'en';
    }
  })();
  const DEFAULT_SETTINGS = {
    sound: true,
    music: true,
    touch: 'auto', // auto | on | off
    screenMode: 'device', // 169 | device
    language: DEVICE_LANG, // it | en
    look: { color: 'cyan' },
    bestGems: 0
  };

  G.settings = Object.assign({}, DEFAULT_SETTINGS);
  try {
    const raw = localStorage.getItem('gloo.settings.v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      G.settings = Object.assign(G.settings, parsed);
      G.settings.look = Object.assign({}, DEFAULT_SETTINGS.look, parsed.look || {});
    }
  } catch (e) {}
  if (G.settings.language !== 'it' && G.settings.language !== 'en') {
    G.settings.language = DEVICE_LANG;
  }
  // Prima esecuzione del GLOO LAB: metà del miglior record diventa banca.
  if (G._freshBank) {
    G.progress.bank = Math.max(0, Math.round((G.settings.bestGems || 0) / 2));
    delete G._freshBank;
    G.persistProgress();
  }
  // Override da URL per test: ?lang=it / ?lang=en
  try {
    const ql = new URLSearchParams(location.search).get('lang');
    if (ql === 'it' || ql === 'en') G.settings.language = ql;
  } catch (e) {}

  // Formato schermo:
  //   '169'    → vista 16:9 (bande laterali sui telefoni più larghi)
  //   'device' → la vista segue il formato del dispositivo (nessuna banda)
  G.applyScreenMode = function () {
    const device = G.settings.screenMode === 'device';
    if (device) {
      let w = window.innerWidth || 1280;
      let h = window.innerHeight || 720;
      // se il viewport non è ancora assestato usa lo schermo
      if (!w || !h) {
        w = window.screen && window.screen.width ? window.screen.width : 1280;
        h = window.screen && window.screen.height ? window.screen.height : 720;
      }
      const aspect = Math.max(1.05, Math.min(2.6, w / h));
      G.WIDTH = Math.max(1280, Math.min(1920, Math.round(G.HEIGHT * aspect)));
    } else {
      G.WIDTH = 1280;
    }
    G.CX = Math.round(G.WIDTH / 2);
    if (document && document.documentElement) {
      document.documentElement.dataset.screen = device ? 'device' : '169';
    }
  };

  // Override da URL (utile per test e per forzare il formato):
  //   ?screen=device  → riempi lo schermo
  //   ?screen=169     → vista 16:9
  try {
    const qp = new URLSearchParams(location.search).get('screen');
    if (qp === 'device' || qp === '169') G.settings.screenMode = qp;
  } catch (e) {}

  G.applyScreenMode();

  /* ---------- Gloo customization (solo colore) ---------- */
  G.LOOK_DEFAULT = { color: 'cyan' };
  G.LOOK_COLORS = [
    { id: 'cyan', name: 'Cyan', tint: 0xffffff, swatch: 0x63dcff },
    { id: 'pink', name: 'Pink', tint: 0xff9ae6, swatch: 0xff9ae6 },
    { id: 'green', name: 'Green', tint: 0x8dffb0, swatch: 0x8dffb0 },
    { id: 'orange', name: 'Orange', tint: 0xffb066, swatch: 0xffb066 },
    { id: 'purple', name: 'Purple', tint: 0xc08bff, swatch: 0xc08bff },
    { id: 'gold', name: 'Gold', tint: 0xffd75e, swatch: 0xffd75e },
    { id: 'ice', name: 'Ice', tint: 0xbffcff, swatch: 0xbffcff },
    { id: 'void', name: 'Void', tint: 0x9aa4c8, swatch: 0x9aa4c8 }
  ];

  G.look = function () {
    const raw = (G.settings && G.settings.look) || {};
    return {
      color: G.LOOK_COLORS.some((c) => c.id === raw.color) ? raw.color : 'cyan'
    };
  };

  G.lookTint = function () {
    const l = G.look();
    const c = G.LOOK_COLORS.filter((x) => x.id === l.color)[0];
    return c ? c.tint : 0xffffff;
  };

  G.lookName = function (category, id) {
    const c = G.LOOK_COLORS.filter((x) => x.id === id)[0];
    return c ? c.name : 'Cyan';
  };

  // Applica/aggiorna la tinta del colore scelto su un jelly.
  G.attachLook = function (scene, sprite) {
    let shown = true;
    const holder = {
      refresh: function () {
        holder.update();
      },
      update: function () {
        if (!sprite || !sprite.active) return;
        const tint = G.lookTint();
        if (tint === 0xffffff) {
          if (sprite.isTinted) sprite.clearTint();
        } else if (sprite.tintTopLeft !== tint) {
          sprite.setTint(tint);
        }
      },
      setVisible: function (on) {
        shown = !!on;
      },
      hide: function () {
        shown = false;
      },
      destroy: function () {}
    };
    holder.refresh();
    return holder;
  };

  G.saveSettings = function () {
    try {
      localStorage.setItem('gloo.settings.v1', JSON.stringify(G.settings));
    } catch (e) {}
    G.applyTouchSetting();
  };

  G.showTouch = function () {
    if (G.settings.touch === 'on') return true;
    if (G.settings.touch === 'off') return false;
    return G.IS_TOUCH;
  };

  G.applyTouchSetting = function () {
    const el = document.getElementById('touch-ui');
    if (!el) return;
    const on = G.showTouch();
    el.classList.toggle('touch-enabled', on);
    el.classList.toggle('touch-forced', G.settings.touch === 'on');
    G.bus.emit('ui:touch', on);
  };

  /* ---------- Global run ---------- */
  G.newRun = function () {
    const up = G.upgradeStats();
    const hpMax = 100 + up.hp;
    const energyMax = 100 + up.energy;
    return {
      hp: hpMax,
      hpMax: hpMax,
      energy: energyMax,
      energyMax: energyMax,
      lives: 3 + up.lives,
      gems: 0,
      form: 'base',
      levelId: '1-1',
      levelName: G.LEVEL_NAMES['1-1'],
      collected: {},
      respawn: null,
      boss: null,
      deathCause: '',
      saveId: null,
      createdAt: 0,
      startedAt: Date.now(),
      finishedAt: 0
    };
  };

  G.run = G.newRun();

  /* ---------- Saved in-progress runs ---------- */
  G.SAVES_KEY = 'gloo.saves.v1';
  G.MAX_SAVES = 5;
  G.saves = [];
  try {
    const rawSaves = localStorage.getItem(G.SAVES_KEY);
    if (rawSaves) {
      const arr = JSON.parse(rawSaves);
      if (Array.isArray(arr)) G.saves = arr.filter((s) => s && s.id && s.levelId);
    }
  } catch (e) {}

  G.persistSaves = function () {
    try {
      localStorage.setItem(G.SAVES_KEY, JSON.stringify(G.saves));
    } catch (e) {}
  };

  G.newSaveId = function () {
    return 'run' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  };

  G.saveRun = function () {
    if (!G.run) return null;
    if (!G.run.saveId) G.run.saveId = G.newSaveId();
    if (!G.run.createdAt) G.run.createdAt = Date.now();
    const snapshot = {
      id: G.run.saveId,
      createdAt: G.run.createdAt,
      updatedAt: Date.now(),
      startedAt: G.run.startedAt || Date.now(),
      hp: G.run.hp,
      hpMax: G.run.hpMax,
      energy: G.run.energy,
      energyMax: G.run.energyMax,
      lives: G.run.lives,
      gems: G.run.gems,
      form: G.run.form,
      levelId: G.run.levelId,
      levelName: G.run.levelName || G.LEVEL_NAMES[G.run.levelId] || 'Run',
      collected: JSON.parse(JSON.stringify(G.run.collected || {})),
      respawn: G.run.respawn ? Object.assign({}, G.run.respawn) : null
    };
    const idx = G.saves.findIndex((s) => s.id === snapshot.id);
    if (idx >= 0) G.saves[idx] = snapshot;
    else G.saves.unshift(snapshot);
    G.saves.sort((a, b) => b.updatedAt - a.updatedAt);
    if (G.saves.length > G.MAX_SAVES) G.saves.length = G.MAX_SAVES;
    G.persistSaves();
    return snapshot;
  };

  G.loadRunFromSave = function (save) {
    if (!save) return null;
    const up = G.upgradeStats();
    const hpMax = 100 + up.hp;
    const energyMax = 100 + up.energy;
    G.run = G.newRun();
    G.run.saveId = save.id;
    G.run.createdAt = save.createdAt || Date.now();
    G.run.startedAt = save.startedAt || Date.now();
    G.run.hpMax = hpMax;
    G.run.energyMax = energyMax;
    G.run.hp = Math.min(save.hp === undefined ? hpMax : save.hp, hpMax);
    G.run.energy = energyMax;
    G.run.lives = Math.max(1, save.lives || 3);
    G.run.gems = save.gems || 0;
    G.run.form = save.form || 'base';
    G.run.levelId = save.levelId || '1-1';
    G.run.levelName = save.levelName || G.LEVEL_NAMES[G.run.levelId] || '';
    G.run.collected = JSON.parse(JSON.stringify(save.collected || {}));
    G.run.respawn = save.respawn ? Object.assign({}, save.respawn) : null;
    G.run.boss = null;
    G.run.deathCause = '';
    return G.run;
  };

  G.deleteSave = function (id) {
    if (!id) return;
    const before = G.saves.length;
    G.saves = G.saves.filter((s) => s.id !== id);
    if (G.saves.length !== before) G.persistSaves();
    if (G.run && G.run.saveId === id) G.run.saveId = null;
  };

  G.latestSave = function () {
    return G.saves.length ? G.saves[0] : null;
  };

  G.saveSummary = function (save) {
    if (!save) return 'No saved run';
    const name = save.levelName || G.LEVEL_NAMES[save.levelId] || 'Run';
    return name + '  ·  ' + (save.gems || 0) + ' crystals';
  };

  G.timeAgo = function (ts) {
    const d = Math.max(0, Date.now() - (ts || 0));
    const m = Math.floor(d / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
  };

  /* ---------- Tiny event bus ---------- */
  G.bus = new Phaser.Events.EventEmitter();

  /* ---------- Shared touch state (filled by the DOM overlay) ---------- */
  G.touch = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    action: false,
    eject: false
  };

  /* ---------- Gamepad status (updated by InputManager/menu poller) ---------- */
  G.gamepad = {
    connected: false,
    id: '',
    index: -1,
    key: ''
  };

  /* ---------- Text helpers ---------- */
  G.font = '"Baloo 2", "Trebuchet MS", Verdana, sans-serif';

  G.textStyle = function (size, color, extra) {
    return Object.assign(
      {
        fontFamily: G.font,
        fontSize: size + 'px',
        fontStyle: '800',
        color: color || '#ffffff',
        stroke: '#0a0b1e',
        strokeThickness: Math.max(2, Math.round(size / 8))
      },
      extra || {}
    );
  };

  G.keyLabel = function (k, t) {
    return G.showTouch() ? t : k;
  };

  // Dopo il caricamento di salvataggi e run: allinea i mondi sbloccati.
  G.syncProgress();
})();
