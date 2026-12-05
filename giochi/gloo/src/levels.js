/* ==========================================================
   WORLD 1 — METALLIC WOODS
   Level layout data. Terrain is fed into a real Phaser tilemap;
   everything else is spawned from this description.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const HINT = (k, t) => ({ k, t });

  G.LEVELS = {
    '1-1': {
      id: '1-1',
      name: 'The Metallic Woods',
      subtitle: 'WORLD 1 — ACT 1',
      width: 150,
      ground: [
        { x: 0, w: 26, y: 18 },
        { x: 30, w: 20, y: 18 },
        { x: 54, w: 26, y: 18 },
        { x: 84, w: 30, y: 18 },
        { x: 118, w: 32, y: 18 }
      ],
      platforms: [
        { x: 20, y: 15, w: 5 },
        { x: 27, y: 12, w: 5 },
        { x: 34, y: 14, w: 6 },
        { x: 44, y: 15, w: 6 },
        { x: 50, y: 12, w: 6 },
        { x: 58, y: 14, w: 7 },
        { x: 68, y: 16, w: 5 },
        { x: 74, y: 12, w: 6 },
        { x: 86, y: 15, w: 7 },
        { x: 95, y: 12, w: 6 },
        { x: 103, y: 16, w: 6 },
        { x: 110, y: 13, w: 6 },
        { x: 120, y: 15, w: 6 },
        { x: 129, y: 12, w: 7 },
        { x: 138, y: 15, w: 6 }
      ],
      spikes: [
        { x: 40, y: 17, w: 2 },
        { x: 66, y: 17, w: 2 },
        { x: 106, y: 17, w: 2 },
        { x: 135, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [7, 16], [10, 16], [13, 16], [16, 16], [19, 16],
          [21, 13], [23, 13], [27, 10], [29, 10],
          [35, 12], [37, 12], [41, 14], [44, 13], [46, 13],
          [56, 16], [58, 16], [60, 12], [62, 12], [64, 12],
          [69, 14], [70, 14], [76, 10], [78, 10],
          [88, 13], [90, 13], [96, 10], [98, 10],
          [105, 14], [112, 11], [122, 13]
        ],
        big: [ [26, 9], [72, 8], [127, 7] ]
      },
      enemies: [
        { type: 'spike', x: 34, y: 17 },
        { type: 'spike', x: 45, y: 17 },
        { type: 'spike', x: 62, y: 17 },
        { type: 'spike', x: 90, y: 17 },
        { type: 'spike', x: 124, y: 17 },
        { type: 'spike', x: 130, y: 17 },
        { type: 'pyro', x: 57, y: 12 },
        { type: 'pyro', x: 100, y: 10 },
        { type: 'pyro', x: 132, y: 9 }
      ],
      walls: [],
      checkpoint: { x: 86, y: 17 },
      goal: { x: 145, y: 17 },
      hints: [
        { x: 3, k: HINT('A / D  or  ◀ ▶ — Move', 'JOYSTICK — Move') },
        { x: 6, k: HINT('SPACE — Jump', 'JUMP — Leap') },
        { x: 11, k: HINT('Hold SPACE in mid-air to FLOAT', 'Hold JUMP in mid-air to FLOAT') },
        { x: 19, k: HINT('Hold X / ACTION to INHALE', 'Hold ACTION to INHALE') },
        { x: 24, k: HINT('The void below is lethal — falling is instant Game Over', 'Pits are lethal — falling is instant Game Over') },
        { x: 31, k: HINT('Swallow the SPIKE-BUG → SPIKE form', 'Swallow the SPIKE-BUG → SPIKE form') },
        { x: 37, k: HINT('X / ACTION = DASH — breaks cracked wood', 'ACTION = DASH — breaks cracked wood') },
        { x: 53, k: HINT('C / EJECT spits your power back out', 'EJECT spits your power back out') },
        { x: 56, k: HINT('Swallow the PYRO-WISP → PYRO form', 'Swallow the PYRO-WISP → PYRO form') },
        { x: 59, k: HINT('X / ACTION = FIREBALL — burns thorns', 'ACTION = FIREBALL — burns thorns') },
        { x: 92, k: HINT('Void Crystals feed the gate', 'Void Crystals feed the gate') },
        { x: 132, k: HINT('The Void Gate is close', 'The Void Gate is close') }
      ]
    },

    '1-2': {
      id: '1-2',
      name: 'Metallic Woods — Depths',
      subtitle: 'WORLD 1 — ACT 2',
      width: 150,
      ground: [
        { x: 0, w: 25, y: 18 },
        { x: 30, w: 23, y: 18 },
        { x: 58, w: 23, y: 18 },
        { x: 86, w: 23, y: 18 },
        { x: 114, w: 36, y: 18 }
      ],
      platforms: [
        { x: 5, y: 14, w: 5 },
        { x: 14, y: 16, w: 4 },
        { x: 26, y: 13, w: 4 },
        { x: 32, y: 15, w: 6 },
        { x: 42, y: 12, w: 3 },
        { x: 50, y: 9, w: 4 },
        { x: 58, y: 15, w: 5 },
        { x: 64, y: 12, w: 4 },
        { x: 76, y: 9, w: 5 },
        { x: 86, y: 15, w: 3 },
        { x: 92, y: 12, w: 3 },
        { x: 100, y: 10, w: 6 },
        { x: 114, y: 15, w: 4 },
        { x: 120, y: 12, w: 3 },
        { x: 126, y: 9, w: 5 },
        { x: 137, y: 14, w: 7 }
      ],
      spikes: [
        { x: 8, y: 17, w: 2 },
        { x: 38, y: 17, w: 2 },
        { x: 66, y: 17, w: 2 },
        { x: 102, y: 17, w: 2 },
        { x: 126, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [6, 12], [9, 12], [17, 9], [19, 9],
          [33, 13], [35, 13], [43, 10], [45, 10], [51, 7],
          [59, 13], [61, 13], [65, 10], [67, 10], [77, 7],
          [87, 13], [89, 13], [93, 10], [95, 10], [101, 8], [103, 8],
          [115, 13], [117, 13], [121, 10], [123, 10], [128, 7],
          [136, 10], [138, 12], [140, 12], [142, 12], [144, 12]
        ],
        big: [ [14, 8], [54, 7], [134, 6] ]
      },
      enemies: [
        { type: 'spike', x: 12, y: 17, respawn: true },
        { type: 'pyro', x: 36, y: 13, respawn: true },
        { type: 'spark', x: 60, y: 12, respawn: true },
        { type: 'golem', x: 89, y: 17, respawn: true },
        { type: 'spike', x: 104, y: 17, respawn: true },
        { type: 'drone', x: 116, y: 13, respawn: true },
        { type: 'drone', x: 76, y: 11, respawn: false },
        { type: 'pyro', x: 130, y: 7, respawn: false },
        { type: 'golem', x: 142, y: 17, respawn: false },
        { type: 'spark', x: 98, y: 10, respawn: false }
      ],
      walls: [
        { type: 'fragile', x: 20, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 46, y: 10, h: 8, w: 2 },
        { type: 'mag', x: 70, y: 10, h: 8, w: 2 },
        { type: 'door', x: 96, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 132, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 90, y: 17 },
      lever: { x: 122, y: 17 },
      checkpoint: { x: 106, y: 17 },
      goal: { x: 146, y: 17 },
      fusion: [{ id: 'magma', x: 50, y: 17 }],
      hints: [
        { x: 5, k: HINT('Swallow the SPIKE-BUG → SPIKE form', 'Swallow the SPIKE-BUG → SPIKE form') },
        { x: 12, k: HINT('X / ACTION = DASH', 'ACTION = DASH') },
        { x: 18, k: HINT('Cracked wood shatters under a dash', 'Cracked wood shatters under a dash') },
        { x: 22, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 32, k: HINT('Swallow the PYRO-WISP → PYRO form', 'Swallow the PYRO-WISP → PYRO form') },
        { x: 37, k: HINT('X / ACTION = FIREBALL', 'ACTION = FIREBALL') },
        { x: 44, k: HINT('Brambles burn', 'Brambles burn') },
        { x: 47, k: HINT('FUSION ALTAR — SPIKE + PYRO = MAGMA', 'FUSION ALTAR — SPIKE + PYRO = MAGMA') },
        { x: 48, k: HINT('Double swallow: two compatible forms within 6s fuse without an altar', 'Double swallow: two compatible forms within 6s fuse without an altar') },
        { x: 58, k: HINT('Swallow the SPARK-JELLY → SPARK form', 'Swallow the SPARK-JELLY → SPARK form') },
        { x: 63, k: HINT('X / ACTION = MAGNETIC BURST', 'ACTION = MAGNETIC BURST') },
        { x: 68, k: HINT('Coil gates open to a pulse', 'Coil gates open to a pulse') },
        { x: 85, k: HINT('Swallow the ROCK-GOLEM → HEAVY form', 'Swallow the ROCK-GOLEM → HEAVY form') },
        { x: 90, k: HINT('X / ACTION in mid-air = GROUND POUND', 'ACTION in mid-air = GROUND POUND') },
        { x: 94, k: HINT('The plate opens the stone door', 'The plate opens the stone door') },
        { x: 111, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 117, k: HINT('X / ACTION = BOOMERANG BLADE', 'ACTION = BOOMERANG BLADE') },
        { x: 126, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 141, k: HINT('The Void Gate awaits', 'The Void Gate awaits') }
      ]
    },

    /* ======================================================
       WORLD 2 — CRYSTAL CAVERNS
       ====================================================== */
    '2-1': {
      id: '2-1',
      name: 'Crystal Caverns — Entrance',
      subtitle: 'WORLD 2 — ACT 1',
      theme: 'crystal',
      width: 150,
      ground: [
        { x: 0, w: 26, y: 18 },
        { x: 30, w: 22, y: 18 },
        { x: 56, w: 24, y: 18 },
        { x: 84, w: 28, y: 18 },
        { x: 116, w: 34, y: 18 }
      ],
      platforms: [
        { x: 20, y: 15, w: 5 },
        { x: 26, y: 12, w: 4 },
        { x: 32, y: 14, w: 5 },
        { x: 40, y: 16, w: 4 },
        { x: 46, y: 13, w: 5 },
        { x: 58, y: 15, w: 6 },
        { x: 66, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 15, w: 5 },
        { x: 94, y: 12, w: 5 },
        { x: 102, y: 16, w: 4 },
        { x: 110, y: 13, w: 5 },
        { x: 120, y: 15, w: 5 },
        { x: 128, y: 12, w: 6 },
        { x: 138, y: 15, w: 6 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 70, y: 17, w: 2 },
        { x: 98, y: 17, w: 2 },
        { x: 132, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [7, 16], [10, 16], [14, 16], [18, 16],
          [21, 13], [23, 13], [27, 10], [31, 12], [34, 12],
          [41, 14], [49, 11], [57, 16], [60, 13], [63, 13],
          [67, 10], [75, 14], [87, 13], [95, 10], [104, 14], [121, 13]
        ],
        big: [[25, 9], [72, 8]]
      },
      enemies: [
        { type: 'spike', x: 12, y: 17, respawn: true },
        { type: 'spike', x: 35, y: 17 },
        { type: 'pyro', x: 39, y: 13, respawn: true },
        { type: 'spark', x: 62, y: 14, respawn: true },
        { type: 'golem', x: 90, y: 17 },
        { type: 'drone', x: 120, y: 13 },
        { type: 'pyro', x: 105, y: 10 },
        { type: 'spike', x: 130, y: 17 },
        { type: 'stalker', x: 14, y: 10, respawn: true },
        { type: 'stalker', x: 37, y: 9 },
        { type: 'stalker', x: 70, y: 10 },
        { type: 'stalker', x: 96, y: 9 },
        { type: 'stalker', x: 128, y: 10 }
      ],
      walls: [
        { type: 'fragile', x: 22, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 46, y: 10, h: 8, w: 2 }
      ],
      checkpoint: { x: 86, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('A / D or ◀ ▶ — Move', 'JOYSTICK — Move') },
        { x: 8, k: HINT('SPACE — Jump · hold to float', 'JUMP — hold to float') },
        { x: 13, k: HINT('Crystal stalkers hide in the walls — watch the glowing clusters', 'Crystal stalkers hide in the walls — watch the glowing clusters') },
        { x: 20, k: HINT('Fragile crystal — DASH through it', 'Fragile crystal — DASH through it') },
        { x: 25, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 31, k: HINT('Swallow the SPIKE-BUG → SPIKE form', 'Swallow the SPIKE-BUG → SPIKE form') },
        { x: 43, k: HINT('Crystal brambles burn', 'Crystal brambles burn') },
        { x: 47, k: HINT('Swallow the PYRO-WISP → PYRO form', 'Swallow the PYRO-WISP → PYRO form') },
        { x: 60, k: HINT('Stalkers grant the SPARK form', 'Stalkers grant the SPARK form') },
        { x: 82, k: HINT('Checkpoint — the cavern remembers you', 'Checkpoint — the cavern remembers you') },
        { x: 138, k: HINT('The Void Gate awaits', 'The Void Gate awaits') }
      ]
    },

    '2-2': {
      id: '2-2',
      name: 'Crystal Caverns — Depths',
      subtitle: 'WORLD 2 — ACT 2',
      theme: 'crystal',
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 20, y: 18 },
        { x: 52, w: 26, y: 18 },
        { x: 82, w: 24, y: 18 },
        { x: 110, w: 40, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 58, y: 15, w: 5 },
        { x: 65, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 14, w: 5 },
        { x: 94, y: 11, w: 5 },
        { x: 102, y: 15, w: 4 },
        { x: 116, y: 16, w: 4 },
        { x: 122, y: 13, w: 5 },
        { x: 130, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 72, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [17, 13], [19, 13],
          [23, 10], [31, 14], [33, 14], [37, 11], [45, 8],
          [53, 16], [59, 13], [66, 10], [75, 14], [81, 14],
          [83, 12], [95, 9], [103, 13], [117, 14], [123, 11]
        ],
        big: [[23, 8], [56, 7]]
      },
      enemies: [
        { type: 'spark', x: 28, y: 14, respawn: true },
        { type: 'golem', x: 74, y: 17, respawn: true },
        { type: 'drone', x: 120, y: 12, respawn: true },
        { type: 'spike', x: 50, y: 17 },
        { type: 'pyro', x: 60, y: 14 },
        { type: 'spark', x: 98, y: 10 },
        { type: 'stalker', x: 12, y: 10, respawn: true },
        { type: 'stalker', x: 42, y: 9 },
        { type: 'stalker', x: 68, y: 10 },
        { type: 'stalker', x: 96, y: 9 },
        { type: 'stalker', x: 128, y: 10 }
      ],
      walls: [
        { type: 'mag', x: 40, y: 10, h: 8, w: 2 },
        { type: 'door', x: 86, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 132, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 122, y: 17 },
      checkpoint: { x: 102, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('The cavern deepens — watch the walls', 'The cavern deepens — watch the walls') },
        { x: 12, k: HINT('Stalkers burst out of crystal walls', 'Stalkers burst out of crystal walls') },
        { x: 22, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 30, k: HINT('Swallow the SPARK-JELLY → SPARK form', 'Swallow the SPARK-JELLY → SPARK form') },
        { x: 36, k: HINT('X / ACTION = MAGNETIC BURST', 'ACTION = MAGNETIC BURST') },
        { x: 44, k: HINT('Coil gates open to a pulse', 'Coil gates open to a pulse') },
        { x: 68, k: HINT('Swallow the ROCK-GOLEM → HEAVY form', 'Swallow the ROCK-GOLEM → HEAVY form') },
        { x: 80, k: HINT('X / ACTION in mid-air = GROUND POUND', 'ACTION in mid-air = GROUND POUND') },
        { x: 84, k: HINT('The crystal plate opens the door', 'The crystal plate opens the door') },
        { x: 110, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 118, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 140, k: HINT('The Void Gate awaits', 'The Void Gate awaits') }
      ]
    },

    '2-3': {
      id: '2-3',
      name: 'Crystal Caverns — Prism Sanctum',
      subtitle: 'WORLD 2 — ACT 3',
      theme: 'crystal',
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 22, y: 18 },
        { x: 54, w: 24, y: 18 },
        { x: 82, w: 26, y: 18 },
        { x: 112, w: 38, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 56, y: 15, w: 5 },
        { x: 63, y: 12, w: 5 },
        { x: 72, y: 16, w: 4 },
        { x: 84, y: 14, w: 5 },
        { x: 92, y: 11, w: 5 },
        { x: 100, y: 15, w: 4 },
        { x: 114, y: 16, w: 4 },
        { x: 120, y: 13, w: 5 },
        { x: 128, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 70, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [16, 13], [21, 10],
          [24, 13], [33, 14], [35, 14], [39, 11], [45, 8],
          [55, 16], [58, 13], [63, 10], [70, 15], [76, 12],
          [84, 16], [88, 12], [96, 14], [104, 10], [114, 14]
        ],
        big: [[20, 7], [60, 6]]
      },
      enemies: [
        { type: 'spike', x: 10, y: 17, respawn: true },
        { type: 'pyro', x: 34, y: 13, respawn: true },
        { type: 'spark', x: 58, y: 14, respawn: true },
        { type: 'golem', x: 84, y: 17, respawn: true },
        { type: 'drone', x: 112, y: 12, respawn: true },
        { type: 'stalker', x: 14, y: 10, respawn: true },
        { type: 'stalker', x: 38, y: 9 },
        { type: 'stalker', x: 62, y: 10 },
        { type: 'stalker', x: 88, y: 9 },
        { type: 'stalker', x: 122, y: 10 },
        { type: 'spike', x: 104, y: 17 },
        { type: 'pyro', x: 100, y: 10 }
      ],
      walls: [
        { type: 'fragile', x: 18, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 42, y: 10, h: 8, w: 2 },
        { type: 'mag', x: 66, y: 10, h: 8, w: 2 },
        { type: 'door', x: 90, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 126, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 118, y: 17 },
      checkpoint: { x: 76, y: 17 },
      goal: { x: 146, y: 17 },
      fusion: [{ id: 'tempest', x: 136, y: 17 }],
      hints: [
        { x: 3, k: HINT('The Prism Sanctum — every power will be tested', 'The Prism Sanctum — every power will be tested') },
        { x: 12, k: HINT('Crystal stalkers hide in the walls', 'Crystal stalkers hide in the walls') },
        { x: 16, k: HINT('Fragile crystal — DASH', 'Fragile crystal — DASH') },
        { x: 24, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 30, k: HINT('Swallow the SPIKE-BUG → SPIKE form', 'Swallow the SPIKE-BUG → SPIKE form') },
        { x: 40, k: HINT('Crystal brambles burn', 'Crystal brambles burn') },
        { x: 46, k: HINT('Swallow the PYRO-WISP → PYRO form', 'Swallow the PYRO-WISP → PYRO form') },
        { x: 56, k: HINT('Swallow the SPARK-JELLY → SPARK form', 'Swallow the SPARK-JELLY → SPARK form') },
        { x: 62, k: HINT('Coil gates open to a pulse', 'Coil gates open to a pulse') },
        { x: 80, k: HINT('Swallow the ROCK-GOLEM → HEAVY form', 'Swallow the ROCK-GOLEM → HEAVY form') },
        { x: 84, k: HINT('The plate opens the crystal door', 'The plate opens the crystal door') },
        { x: 108, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 116, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 132, k: HINT('FUSION ALTAR — BLADE + SPARK = TEMPEST', 'FUSION ALTAR — BLADE + SPARK = TEMPEST') },
        { x: 138, k: HINT('The Prism Warden is beyond the gate', 'The Prism Warden is beyond the gate') }
      ]
    },

    /* ======================================================
       WORLD 3 — THE LAST SIGNAL
       ====================================================== */
    '3-1': {
      id: '3-1',
      name: 'Last Signal — Threshold',
      subtitle: 'WORLD 3 — ACT 1',
      theme: 'void',
      gravityScale: 0.62,
      width: 150,
      ground: [
        { x: 0, w: 26, y: 18 },
        { x: 30, w: 22, y: 18 },
        { x: 56, w: 24, y: 18 },
        { x: 84, w: 28, y: 18 },
        { x: 116, w: 34, y: 18 }
      ],
      platforms: [
        { x: 20, y: 15, w: 5 },
        { x: 26, y: 12, w: 4 },
        { x: 33, y: 14, w: 5 },
        { x: 40, y: 16, w: 4 },
        { x: 47, y: 13, w: 5 },
        { x: 58, y: 15, w: 6 },
        { x: 66, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 15, w: 5 },
        { x: 94, y: 12, w: 5 },
        { x: 102, y: 16, w: 4 },
        { x: 110, y: 13, w: 5 },
        { x: 120, y: 15, w: 5 },
        { x: 128, y: 12, w: 6 },
        { x: 138, y: 15, w: 6 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 70, y: 17, w: 2 },
        { x: 98, y: 17, w: 2 },
        { x: 132, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [7, 16], [10, 16], [14, 16], [18, 16],
          [21, 13], [23, 13], [28, 10], [31, 12],
          [34, 12], [41, 14], [49, 11], [57, 16],
          [60, 13], [67, 10], [75, 14], [87, 13],
          [95, 10], [103, 14], [121, 13], [129, 10]
        ],
        big: [[25, 9], [72, 8]]
      },
      enemies: [
        { type: 'wisp', x: 14, y: 10, respawn: true },
        { type: 'spike', x: 18, y: 17 },
        { type: 'pyro', x: 30, y: 15 },
        { type: 'spike', x: 35, y: 17 },
        { type: 'wisp', x: 62, y: 9 },
        { type: 'sentinel', x: 90, y: 17 },
        { type: 'chrono', x: 50, y: 10, respawn: true },
        { type: 'grub', x: 70, y: 17, respawn: true },
        { type: 'frost', x: 12, y: 10 },
        { type: 'snail', x: 36, y: 17 },
        { type: 'gale', x: 75, y: 10 },
        { type: 'drone', x: 120, y: 13 },
        { type: 'wisp', x: 105, y: 8 },
        { type: 'spike', x: 130, y: 17 }
      ],
      walls: [
        { type: 'fragile', x: 22, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 46, y: 10, h: 8, w: 2 }
      ],
      checkpoint: { x: 86, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('The signal bends gravity — jumps carry farther here', 'The signal bends gravity — your jumps carry farther') },
        { x: 8, k: HINT('Hold JUMP in mid-air to FLOAT', 'Hold JUMP in mid-air to FLOAT') },
        { x: 12, k: HINT('Swallow the FROST MOTH → FROST form', 'Swallow the FROST MOTH → FROST form') },
        { x: 14, k: HINT('Signal wisps fire seeking bolts — swallow one for SPARK', 'Signal wisps fire seeking bolts — swallow one for SPARK') },
        { x: 22, k: HINT('Void crystal shatters under a DASH', 'Void crystal shatters under a DASH') },
        { x: 28, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 38, k: HINT('Swallow the MINE SNAIL → MINE form', 'Swallow the MINE SNAIL → MINE form') },
        { x: 44, k: HINT('The brambles of the relay still burn', 'The relay brambles still burn') },
        { x: 60, k: HINT('X / ACTION = MAGNETIC BURST', 'ACTION = MAGNETIC BURST') },
        { x: 74, k: HINT('Swallow the GALE WISP → GALE form', 'Swallow the GALE WISP → GALE form') },
        { x: 82, k: HINT('Echo Sentinels grant the HEAVY form', 'Echo Sentinels grant the HEAVY form') },
        { x: 88, k: HINT('ACTION in mid-air = GROUND POUND', 'ACTION in mid-air = GROUND POUND') },
        { x: 138, k: HINT('The Silent Choir is close', 'The Silent Choir is close') }
      ]
    },

    '3-2': {
      id: '3-2',
      name: 'Last Signal — Relay',
      subtitle: 'WORLD 3 — ACT 2',
      theme: 'void',
      gravityScale: 0.62,
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 20, y: 18 },
        { x: 52, w: 26, y: 18 },
        { x: 82, w: 24, y: 18 },
        { x: 110, w: 40, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 58, y: 15, w: 5 },
        { x: 65, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 14, w: 5 },
        { x: 94, y: 11, w: 5 },
        { x: 102, y: 15, w: 4 },
        { x: 116, y: 16, w: 4 },
        { x: 122, y: 13, w: 5 },
        { x: 130, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 72, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [17, 13],
          [19, 13], [23, 10], [31, 14], [37, 11],
          [45, 8], [53, 16], [59, 13], [66, 10],
          [75, 14], [87, 12], [95, 9], [103, 13],
          [117, 14], [123, 11], [131, 7], [139, 12]
        ],
        big: [[23, 8], [56, 7]]
      },
      enemies: [
        { type: 'wisp', x: 28, y: 14, respawn: true },
        { type: 'sentinel', x: 56, y: 17, respawn: true },
        { type: 'chrono', x: 44, y: 8, respawn: true },
        { type: 'grub', x: 65, y: 17, respawn: true },
        { type: 'ray', x: 32, y: 10 },
        { type: 'crab', x: 70, y: 17 },
        { type: 'eel', x: 95, y: 10 },
        { type: 'cat', x: 115, y: 12 },
        { type: 'drone', x: 120, y: 12, respawn: true },
        { type: 'spike', x: 55, y: 17 },
        { type: 'wisp', x: 60, y: 12 },
        { type: 'sentinel', x: 98, y: 17 },
        { type: 'wisp', x: 12, y: 10, respawn: true },
        { type: 'spike', x: 130, y: 17 }
      ],
      walls: [
        { type: 'mag', x: 40, y: 10, h: 8, w: 2 },
        { type: 'door', x: 86, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 132, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 122, y: 17 },
      checkpoint: { x: 102, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('The relay is still broadcasting — follow the light', 'The relay is still broadcasting — follow the light') },
        { x: 12, k: HINT('Signal wisps weave through the dark', 'Signal wisps weave through the dark') },
        { x: 22, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 30, k: HINT('Swallow the SPARK-JELLY → SPARK form', 'Swallow the SPARK-JELLY → SPARK form') },
        { x: 32, k: HINT('Swallow the PRISM RAY → LASER form', 'Swallow the PRISM RAY → LASER form') },
        { x: 36, k: HINT('Coil gates open to a magnetic pulse', 'Coil gates open to a magnetic pulse') },
        { x: 44, k: HINT('Echo Sentinels resist suction — pound them', 'Echo Sentinels resist suction — pound them') },
        { x: 70, k: HINT('Swallow the AEGIS CRAB → AEGIS form', 'Swallow the AEGIS CRAB → AEGIS form') },
        { x: 80, k: HINT('The plate opens the relay door', 'The plate opens the relay door') },
        { x: 95, k: HINT('Swallow the VOLT EEL → VOLT form', 'Swallow the VOLT EEL → VOLT form') },
        { x: 110, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 115, k: HINT('Swallow the PHASE CAT → BLINK form', 'Swallow the PHASE CAT → BLINK form') },
        { x: 118, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 140, k: HINT('The Choir gate waits at the end', 'The Choir gate waits at the end') }
      ]
    },

    '3-3': {
      id: '3-3',
      name: 'Last Signal — Choir',
      subtitle: 'WORLD 3 — ACT 3',
      theme: 'void',
      gravityScale: 0.62,
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 22, y: 18 },
        { x: 54, w: 24, y: 18 },
        { x: 82, w: 26, y: 18 },
        { x: 112, w: 38, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 56, y: 15, w: 5 },
        { x: 63, y: 12, w: 5 },
        { x: 72, y: 16, w: 4 },
        { x: 84, y: 14, w: 5 },
        { x: 92, y: 11, w: 5 },
        { x: 100, y: 15, w: 4 },
        { x: 114, y: 16, w: 4 },
        { x: 120, y: 13, w: 5 },
        { x: 128, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 70, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [16, 13],
          [21, 10], [24, 13], [33, 14], [35, 14],
          [39, 11], [45, 8], [55, 16], [58, 13],
          [63, 10], [70, 15], [76, 12], [84, 16],
          [88, 12], [96, 14], [104, 10], [114, 14]
        ],
        big: [[20, 7], [60, 6]]
      },
      enemies: [
        { type: 'wisp', x: 10, y: 10, respawn: true },
        { type: 'sentinel', x: 34, y: 17, respawn: true },
        { type: 'pyro', x: 36, y: 15 },
        { type: 'wisp', x: 58, y: 12, respawn: true },
        { type: 'sentinel', x: 84, y: 17, respawn: true },
        { type: 'drone', x: 112, y: 12, respawn: true },
        { type: 'spike', x: 14, y: 17 },
        { type: 'wisp', x: 100, y: 10 },
        { type: 'spike', x: 104, y: 17 },
        { type: 'sentinel', x: 122, y: 17 },
        { type: 'chrono', x: 10, y: 10, respawn: true },
        { type: 'grub', x: 30, y: 17, respawn: true },
        { type: 'beetle', x: 55, y: 17 },
        { type: 'chime', x: 70, y: 10 },
        { type: 'slug', x: 118, y: 17 }
      ],
      walls: [
        { type: 'fragile', x: 18, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 42, y: 10, h: 8, w: 2 },
        { type: 'mag', x: 66, y: 10, h: 8, w: 2 },
        { type: 'blast', x: 74, y: 10, h: 8, w: 2 },
        { type: 'door', x: 90, y: 10, h: 8, w: 2 },
        { type: 'timegate', x: 108, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 126, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 118, y: 17 },
      checkpoint: { x: 76, y: 17 },
      goal: { x: 146, y: 17 },
      fusion: [
        { id: 'magma', x: 50, y: 17 },
        { id: 'tempest', x: 136, y: 17 }
      ],
      hints: [
        { x: 3, k: HINT('The Choir — every power will be tested', 'The Choir — every power will be tested') },
        { x: 12, k: HINT('Low gravity: use the long fall to reposition', 'Low gravity: use the long fall to reposition') },
        { x: 16, k: HINT('Void crystal — DASH', 'Void crystal — DASH') },
        { x: 24, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 30, k: HINT('Swallow the SPIKE-BUG → SPIKE form', 'Swallow the SPIKE-BUG → SPIKE form') },
        { x: 40, k: HINT('Relay brambles burn', 'Relay brambles burn') },
        { x: 46, k: HINT('FUSION ALTAR — SPIKE + PYRO = MAGMA', 'FUSION ALTAR — SPIKE + PYRO = MAGMA') },
        { x: 55, k: HINT('Swallow the CINDER BEETLE → METEOR form', 'Swallow the CINDER BEETLE → METEOR form') },
        { x: 56, k: HINT('Swallow the SIGNAL WISP → SPARK form', 'Swallow the SIGNAL WISP → SPARK form') },
        { x: 62, k: HINT('Coil gates open to a pulse', 'Coil gates open to a pulse') },
        { x: 70, k: HINT('Swallow the CHIME MOTH → SONG form', 'Swallow the CHIME MOTH → SONG form') },
        { x: 80, k: HINT('Echo Sentinels grant the HEAVY form', 'Echo Sentinels grant the HEAVY form') },
        { x: 84, k: HINT('The plate opens the Choir door', 'The plate opens the Choir door') },
        { x: 108, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 116, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 118, k: HINT('Swallow the TOXIC SLUG → VENOM form', 'Swallow the TOXIC SLUG → VENOM form') },
        { x: 132, k: HINT('FUSION ALTAR — BLADE + SPARK = TEMPEST', 'FUSION ALTAR — BLADE + SPARK = TEMPEST') },
        { x: 138, k: HINT('The Last Echo waits beyond the gate', 'The Last Echo waits beyond the gate') }
      ]
    },

    /* ======================================================
       WORLD 4 — EMBER FOUNDRY
       ====================================================== */
    '4-1': {
      id: '4-1',
      name: 'Ember Foundry — Gates',
      subtitle: 'WORLD 4 — ACT 1',
      theme: 'forge',
      width: 150,
      ground: [
        { x: 0, w: 26, y: 18 },
        { x: 30, w: 22, y: 18 },
        { x: 56, w: 24, y: 18 },
        { x: 84, w: 28, y: 18 },
        { x: 116, w: 34, y: 18 }
      ],
      platforms: [
        { x: 20, y: 15, w: 5 },
        { x: 26, y: 12, w: 4 },
        { x: 33, y: 14, w: 5 },
        { x: 40, y: 16, w: 4 },
        { x: 47, y: 13, w: 5 },
        { x: 58, y: 15, w: 6 },
        { x: 66, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 15, w: 5 },
        { x: 94, y: 12, w: 5 },
        { x: 102, y: 16, w: 4 },
        { x: 110, y: 13, w: 5 },
        { x: 120, y: 15, w: 5 },
        { x: 128, y: 12, w: 6 },
        { x: 138, y: 15, w: 6 }
      ],
      spikes: [
        { x: 40, y: 17, w: 2 },
        { x: 74, y: 17, w: 2 },
        { x: 106, y: 17, w: 2 },
        { x: 138, y: 17, w: 2 }
      ],
      lava: [
        { x: 36, y: 18, w: 1 },
        { x: 69, y: 18, w: 1 },
        { x: 102, y: 18, w: 1 },
        { x: 132, y: 18, w: 1 }
      ],
      crystals: {
        small: [
          [7, 16], [10, 16], [14, 16], [18, 16],
          [21, 13], [23, 13], [28, 10], [34, 12],
          [41, 14], [49, 11], [57, 16], [60, 13],
          [67, 10], [75, 14], [87, 13], [95, 10],
          [103, 14], [121, 13], [129, 10], [139, 13]
        ],
        big: [[25, 9], [72, 8]]
      },
      enemies: [
        { type: 'hound', x: 14, y: 17, respawn: true },
        { type: 'spike', x: 19, y: 17 },
        { type: 'pyro', x: 30, y: 15 },
        { type: 'forge', x: 34, y: 10, respawn: true },
        { type: 'slag', x: 60, y: 17 },
        { type: 'forge', x: 76, y: 9 },
        { type: 'hound', x: 100, y: 17 },
        { type: 'drone', x: 120, y: 13 },
        { type: 'spike', x: 130, y: 17 }
      ],
      walls: [
        { type: 'fragile', x: 22, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 46, y: 10, h: 8, w: 2 }
      ],
      checkpoint: { x: 86, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('The foundry is still hot — lava burns on contact', 'The foundry is still hot — lava burns on contact') },
        { x: 12, k: HINT('Swallow the EMBER HOUND → PYRO form', 'Swallow the EMBER HOUND → PYRO form') },
        { x: 22, k: HINT('Cracked iron shatters under a DASH', 'Cracked iron shatters under a DASH') },
        { x: 28, k: HINT('Pits are lethal; lava burns — jump over it', 'Pits are lethal; lava burns — jump over it') },
        { x: 45, k: HINT('Furnace brambles burn', 'Furnace brambles burn') },
        { x: 58, k: HINT('Swallow the SLAG GOLEM → HEAVY form', 'Swallow the SLAG GOLEM → HEAVY form') },
        { x: 74, k: HINT('Swallow the FORGE WISP → SPARK form', 'Swallow the FORGE WISP → SPARK form') },
        { x: 90, k: HINT('ACTION in mid-air = GROUND POUND', 'ACTION in mid-air = GROUND POUND') },
        { x: 138, k: HINT('The Molten Throne is close', 'The Molten Throne is close') }
      ]
    },

    '4-2': {
      id: '4-2',
      name: 'Ember Foundry — Crucible',
      subtitle: 'WORLD 4 — ACT 2',
      theme: 'forge',
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 20, y: 18 },
        { x: 52, w: 26, y: 18 },
        { x: 82, w: 24, y: 18 },
        { x: 110, w: 40, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 58, y: 15, w: 5 },
        { x: 65, y: 12, w: 5 },
        { x: 74, y: 16, w: 4 },
        { x: 86, y: 14, w: 5 },
        { x: 94, y: 11, w: 5 },
        { x: 102, y: 15, w: 4 },
        { x: 116, y: 16, w: 4 },
        { x: 122, y: 13, w: 5 },
        { x: 130, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 72, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      lava: [
        { x: 36, y: 18, w: 1 },
        { x: 70, y: 18, w: 1 },
        { x: 101, y: 18, w: 1 },
        { x: 128, y: 18, w: 1 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [17, 13],
          [19, 13], [23, 10], [31, 14], [37, 11],
          [45, 8], [53, 16], [59, 13], [66, 10],
          [75, 14], [87, 12], [95, 9], [103, 13],
          [117, 14], [123, 11], [131, 7], [139, 12]
        ],
        big: [[23, 8], [56, 7]]
      },
      enemies: [
        { type: 'hound', x: 12, y: 17, respawn: true },
        { type: 'forge', x: 30, y: 10, respawn: true },
        { type: 'spike', x: 56, y: 17 },
        { type: 'slag', x: 70, y: 17, respawn: true },
        { type: 'hound', x: 95, y: 17 },
        { type: 'forge', x: 120, y: 12 },
        { type: 'golem', x: 100, y: 17 },
        { type: 'drone', x: 120, y: 12, respawn: true },
        { type: 'spike', x: 140, y: 17 }
      ],
      walls: [
        { type: 'mag', x: 40, y: 10, h: 8, w: 2 },
        { type: 'door', x: 86, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 132, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 122, y: 17 },
      checkpoint: { x: 102, y: 17 },
      goal: { x: 146, y: 17 },
      hints: [
        { x: 3, k: HINT('The crucible channels lava through the floor', 'The crucible channels lava through the floor') },
        { x: 12, k: HINT('Swallow the EMBER HOUND → PYRO form', 'Swallow the EMBER HOUND → PYRO form') },
        { x: 22, k: HINT('Pits are lethal; lava burns — jump over it', 'Pits are lethal; lava burns — jump over it') },
        { x: 30, k: HINT('Swallow the FORGE WISP → SPARK form', 'Swallow the FORGE WISP → SPARK form') },
        { x: 36, k: HINT('Coil gates open to a magnetic pulse', 'Coil gates open to a magnetic pulse') },
        { x: 44, k: HINT('Swallow the SLAG GOLEM → HEAVY form', 'Swallow the SLAG GOLEM → HEAVY form') },
        { x: 80, k: HINT('The plate opens the crucible door', 'The plate opens the crucible door') },
        { x: 110, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 118, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 140, k: HINT('The Molten Throne waits beyond the gate', 'The Molten Throne waits beyond the gate') }
      ]
    },

    '4-3': {
      id: '4-3',
      name: 'Ember Foundry — Throne',
      subtitle: 'WORLD 4 — ACT 3',
      theme: 'forge',
      width: 150,
      ground: [
        { x: 0, w: 24, y: 18 },
        { x: 28, w: 22, y: 18 },
        { x: 54, w: 24, y: 18 },
        { x: 82, w: 26, y: 18 },
        { x: 112, w: 38, y: 18 }
      ],
      platforms: [
        { x: 16, y: 15, w: 5 },
        { x: 22, y: 12, w: 4 },
        { x: 30, y: 16, w: 4 },
        { x: 36, y: 13, w: 5 },
        { x: 44, y: 10, w: 4 },
        { x: 56, y: 15, w: 5 },
        { x: 63, y: 12, w: 5 },
        { x: 72, y: 16, w: 4 },
        { x: 84, y: 14, w: 5 },
        { x: 92, y: 11, w: 5 },
        { x: 100, y: 15, w: 4 },
        { x: 114, y: 16, w: 4 },
        { x: 120, y: 13, w: 5 },
        { x: 128, y: 9, w: 5 },
        { x: 138, y: 14, w: 7 }
      ],
      spikes: [
        { x: 38, y: 17, w: 2 },
        { x: 70, y: 17, w: 2 },
        { x: 100, y: 17, w: 2 },
        { x: 128, y: 17, w: 2 }
      ],
      lava: [
        { x: 38, y: 18, w: 1 },
        { x: 74, y: 18, w: 1 },
        { x: 100, y: 18, w: 1 },
        { x: 134, y: 18, w: 1 }
      ],
      crystals: {
        small: [
          [6, 16], [9, 16], [13, 16], [16, 13],
          [21, 10], [24, 13], [33, 14], [35, 14],
          [39, 11], [45, 8], [55, 16], [58, 13],
          [63, 10], [70, 15], [76, 12], [84, 16],
          [88, 12], [96, 14], [104, 10], [114, 14]
        ],
        big: [[20, 7], [60, 6]]
      },
      enemies: [
        { type: 'hound', x: 10, y: 17, respawn: true },
        { type: 'forge', x: 28, y: 10, respawn: true },
        { type: 'slag', x: 34, y: 17, respawn: true },
        { type: 'spike', x: 46, y: 17 },
        { type: 'pyro', x: 36, y: 15 },
        { type: 'forge', x: 78, y: 10 },
        { type: 'slag', x: 84, y: 17 },
        { type: 'spark', x: 96, y: 12 },
        { type: 'golem', x: 104, y: 17 },
        { type: 'drone', x: 112, y: 12 },
        { type: 'hound', x: 122, y: 17 },
        { type: 'spike', x: 132, y: 17 }
      ],
      walls: [
        { type: 'fragile', x: 18, y: 11, h: 7, w: 2 },
        { type: 'bramble', x: 42, y: 10, h: 8, w: 2 },
        { type: 'mag', x: 66, y: 10, h: 8, w: 2 },
        { type: 'door', x: 90, y: 10, h: 8, w: 2 },
        { type: 'levergate', x: 126, y: 10, h: 8, w: 2 }
      ],
      switch: { x: 84, y: 17 },
      lever: { x: 118, y: 17 },
      checkpoint: { x: 76, y: 17 },
      goal: { x: 146, y: 17 },
      fusion: [
        { id: 'magma', x: 50, y: 17 },
        { id: 'tempest', x: 136, y: 17 }
      ],
      hints: [
        { x: 3, k: HINT('The Throne — every power will be tested in the fire', 'The Throne — every power will be tested in the fire') },
        { x: 10, k: HINT('Swallow the EMBER HOUND → PYRO form', 'Swallow the EMBER HOUND → PYRO form') },
        { x: 16, k: HINT('Lava burns on contact — jump the channels', 'Lava burns on contact — jump the channels') },
        { x: 24, k: HINT('Pits are lethal — falling ends the run', 'Pits are lethal — falling ends the run') },
        { x: 30, k: HINT('Swallow the SLAG GOLEM → HEAVY form', 'Swallow the SLAG GOLEM → HEAVY form') },
        { x: 42, k: HINT('Furnace brambles burn', 'Furnace brambles burn') },
        { x: 46, k: HINT('FUSION ALTAR — SPIKE + PYRO = MAGMA', 'FUSION ALTAR — SPIKE + PYRO = MAGMA') },
        { x: 58, k: HINT('Swallow the FORGE WISP → SPARK form', 'Swallow the FORGE WISP → SPARK form') },
        { x: 66, k: HINT('Coil gates open to a pulse', 'Coil gates open to a pulse') },
        { x: 80, k: HINT('The plate opens the throne door', 'The plate opens the throne door') },
        { x: 108, k: HINT('Swallow the BLADE-DRONE → BLADE form', 'Swallow the BLADE-DRONE → BLADE form') },
        { x: 116, k: HINT('Strike the lever from afar', 'Strike the lever from afar') },
        { x: 132, k: HINT('FUSION ALTAR — BLADE + SPARK = TEMPEST', 'FUSION ALTAR — BLADE + SPARK = TEMPEST') },
        { x: 138, k: HINT('The Forge Tyrant waits beyond the gate', 'The Forge Tyrant waits beyond the gate') }
      ]
    }
  };

  /* Boss arena collectibles (tile coords on a 40 x 23 arena). */
  G.BOSS_GEMS = [[5, 8], [35, 8]];
  G.BOSS2_GEMS = [[5, 8], [35, 8]];
  G.BOSS3_GEMS = [[5, 8], [35, 8]];
  G.BOSS4_GEMS = [[5, 8], [35, 8]];

  G.gemValue = function () {
    let total = 0;
    Object.keys(G.LEVELS).forEach((k) => {
      const c = G.LEVELS[k].crystals;
      total += c.small.length + c.big.length * 5;
    });
    total += G.BOSS_GEMS.length * 5;
    total += G.BOSS2_GEMS.length * 5;
    total += G.BOSS3_GEMS.length * 5;
    total += G.BOSS4_GEMS.length * 5;
    return total;
  };

  // Il totale cambia con i mondi: l'HUD si adegua automaticamente.
  G.MAX_GEMS = G.gemValue();
})();
