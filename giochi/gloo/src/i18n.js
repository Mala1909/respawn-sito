/* ==========================================================
   i18n — Italiano / English.
   Le stringhe italiane sono indicizzate per testo inglese; un
   patch su Phaser.Text traduce automaticamente ogni scritta.
   ========================================================== */
(function () {
  const G = window.GLOO;

  const IT = {
    /* ---------- Titolo ---------- */
    "NEW GAME": "NUOVA PARTITA",
    "CONTINUE": "CONTINUA",
    "GAMES IN PROGRESS": "PARTITE IN CORSO",
    "CUSTOMIZE": "PERSONALIZZA",
    "CONTROLS": "CONTROLLI",
    "SOUND": "AUDIO",
    "MUSIC": "MUSICA",
    "Look & style": "Aspetto",
    "Keys + touch": "Tasti e touch",
    "Worlds 1–2": "Mondi 1–2",
    "Worlds 1-2": "Mondi 1-2",
    "Worlds 1–3": "Mondi 1–3",
    "Worlds 1-3": "Mondi 1-3",
    "Worlds 1–4": "Mondi 1–4",
    "Worlds 1-4": "Mondi 1-4",
    "None yet": "Nessuna",
    "No saved run": "Nessuna partita salvata",
    "A cosmic jelly. A shattered core. One hungry hero.":
      "Una gelatina cosmica · Un nucleo infranto · Un piccolo eroe affamato.",
    "A cosmic jelly. A shattered core. One hungry hero":
      "Una gelatina cosmica · Un nucleo infranto · Un piccolo eroe affamato.",

    /* ---------- Pannello partite ---------- */
    "Choose an in-progress run to continue.": "Scegli una partita in corso da continuare.",
    "NO GAMES IN PROGRESS": "NESSUNA PARTITA IN CORSO",
    "Start a new game to create one.": "Avvia una nuova partita per crearne una.",
    "BACK": "INDIETRO",
    "RUN": "PARTITA",

    /* ---------- Personalizzazione ---------- */
    "CUSTOMIZE GLOO": "PERSONALIZZA GLOO",
    "Choose your colour.": "Scegli il colore.",
    "COLOR": "COLORE",
    "RANDOM": "CASUALE",

    /* ---------- Controlli ---------- */
    "HOW TO PLAY": "COME GIOCARE",
    "GLOO absorbs creatures to mutate. Every form solves a different puzzle.":
      "GLOO assorbe le creature per mutare. Ogni forma risolve un enigma diverso.",
    "GAMEPAD  •  Left stick / D-pad move  ·  A jump  ·  X action  ·  B eject  ·  Start pause":
      "GAMEPAD  •  Stick sinistro / D-pad muovi  ·  A salta  ·  X azione  ·  B eject  ·  Start pausa",

    /* ---------- Forme ---------- */
    "Jelly": "Gelatina",
    "Spike-Bug": "Insetto-Spina",
    "Pyro-Wisp": "Fuoco-Fatuo",
    "Spark-Jelly": "Gelatina-Scintilla",
    "Rock-Golem": "Golem-Roccia",
    "Blade-Drone": "Drone-Lama",
    "Inhale & float": "Aspira e fluttua",
    "Dash · wall-climb": "Scatto · scala muri",
    "Burn obstacles": "Brucia ostacoli",
    "Magnetic burst": "Impulso magnetico",
    "Ground-pound": "Schianto a terra",
    "Boomerang blade": "Lama boomerang",
    "Magma": "Magma",
    "Tempest": "Tempesta",
    "MAGMA FORM": "FORMA MAGMA",
    "TEMPEST FORM": "FORMA TEMPESTA",
    "Magma dash · burn": "Scatto magma · brucia",
    "Storm blade · pulse": "Lama tempestosa · impulso",
    "ACTION dashes through wood, climbs walls and leaves a burning trail.":
      "ACTION scatta attraverso il legno, scala i muri e lascia una scia infuocata.",
    "ACTION throws a storm blade that opens coil gates and pulls crystals.":
      "ACTION lancia una lama tempestosa che apre i cancelli a bobina e attira i cristalli.",
    "Chrono": "Crono",
    "Blast": "Scoppio",
    "Frost": "Gelo",
    "Laser": "Laser",
    "Mine": "Mina",
    "Aegis": "Egida",
    "Gale": "Folata",
    "Volt": "Volt",
    "Meteor": "Meteora",
    "Blink": "Blink",
    "Song": "Canto",
    "Venom": "Veleno",
    "CHRONO FORM": "FORMA CRONO",
    "BLAST FORM": "FORMA SCOPPIO",
    "FROST FORM": "FORMA GELO",
    "LASER FORM": "FORMA LASER",
    "MINE FORM": "FORMA MINA",
    "AEGIS FORM": "FORMA EGIDA",
    "GALE FORM": "FORMA FOLATA",
    "VOLT FORM": "FORMA VOLT",
    "METEOR FORM": "FORMA METEORA",
    "BLINK FORM": "FORMA BLINK",
    "SONG FORM": "FORMA CANTO",
    "VENOM FORM": "FORMA VELENO",
    "Slow time": "Rallenta il tempo",
    "Bomb burst": "Esplosione",
    "Freezing wave": "Onda congelante",
    "Piercing beam": "Raggio perforante",
    "Proximity mine": "Mina di prossimità",
    "Damage shield": "Scudo protettivo",
    "Gust burst": "Raffica",
    "Chain lightning": "Fulmine a catena",
    "Meteor strike": "Impatto meteorico",
    "Short teleport": "Teletrasporto breve",
    "Stunning melody": "Melodia stordente",
    "Poison shot": "Dardo tossico",
    "ACTION slows nearby creatures and opens chrono gates.":
      "ACTION rallenta le creature vicine e apre i cancelli crono.",
    "ACTION lobs a bomb that breaks blast walls and hits groups.":
      "ACTION lancia una bomba che rompe i muri esplosivi e colpisce gruppi di nemici.",
    "ACTION releases a freezing wave that stops creatures.":
      "ACTION rilascia un'onda congelante che blocca le creature.",
    "ACTION fires a piercing beam through foes.":
      "ACTION spara un raggio perforante attraverso i nemici.",
    "ACTION drops a mine that explodes near enemies.":
      "ACTION piazza una mina che esplode vicino ai nemici.",
    "ACTION raises a shield that blocks one hit.":
      "ACTION alza uno scudo che blocca un colpo.",
    "ACTION blasts enemies and shots away.":
      "ACTION respinge nemici e proiettili.",
    "ACTION arcs lightning between nearby foes.":
      "ACTION scatena fulmini a catena tra i nemici vicini.",
    "ACTION calls a meteor on the marked ground.":
      "ACTION richiama una meteora sul punto segnato.",
    "ACTION blinks forward through danger.":
      "ACTION teletrasporta Gloo in avanti attraverso il pericolo.",
    "ACTION stuns nearby creatures with a melody.":
      "ACTION stordisce le creature vicine con una melodia.",
    "ACTION spits poison that damages over time.":
      "ACTION sputa veleno che danneggia nel tempo.",
    "FUSION ALTAR": "ALTARE DI FUSIONE",
    "FUSION!": "FUSIONE!",
    "FUSION WINDOW": "FINESTRA DI FUSIONE",
    "Swallow the matching form within 6s":
      "Ingoia la forma compatibile entro 6 secondi",
    "Double swallow": "Doppia ingestione",
    "Needs SPIKE + PYRO": "Servono SPINA + FUOCO",
    "Needs BLADE + SPARK": "Servono LAMA + SCINTILLA",
    "FUSION ALTAR — SPIKE + PYRO = MAGMA":
      "ALTARE DI FUSIONE — SPINA + FUOCO = MAGMA",
    "Double swallow: two compatible forms within 6s fuse without an altar":
      "Doppia ingestione: due forme compatibili entro 6 s si fondono senza altare",
    "FUSION ALTAR — BLADE + SPARK = TEMPEST":
      "ALTARE DI FUSIONE — LAMA + SCINTILLA = TEMPESTA",

    /* ---------- GLOO LAB ---------- */
    "Upgrades": "Potenziamenti",
    "Spend crystals on permanent upgrades": "Spendi cristalli in potenziamenti permanenti",
    "Vitality": "Vitalità",
    "+10 max HP": "+10 HP massimi",
    "Energy Core": "Nucleo energetico",
    "+10 max energy": "+10 energia massima",
    "Vacuum Reach": "Portata risucchio",
    "+15 px suction range": "+15 px di portata del tornado",
    "Jelly Armor": "Armatura gelatina",
    "-8% damage taken": "-8% danni subiti",
    "Extra Life": "Vita extra",
    "+1 starting life": "+1 vita iniziale",
    "BUY": "ACQUISTA",
    "NOT ENOUGH CRYSTALS": "CRISTALLI INSUFFICIENTI",
    "Crystals collected are banked automatically.":
      "I cristalli raccolti finiscono automaticamente in banca.",

    /* ---------- CODEX ---------- */
    "Bestiary": "BESTIARIO",
    "Every creature, form and world you discover.":
      "Ogni creatura, forma e mondo che scopri.",
    "CREATURES": "CREATURE",
    "FORMS": "FORME",
    "WORLDS": "MONDI",
    "DISCOVERED": "SCOPERTI",
    "CREATURE": "CREATURA",
    "FORM": "FORMA",
    "WORLD": "MONDO",
    "GRANTS": "DONA",
    "ABILITY": "POTERE",
    "FUSION": "FUSIONE",
    "Swallow this creature to unlock its entry.":
      "Ingoia questa creatura per sbloccare la scheda.",
    "Defeat this boss to unlock its entry.":
      "Sconfiggi questo boss per sbloccare la scheda.",
    "Use this form to unlock its entry.":
      "Usa questa forma per sbloccare la scheda.",
    "Reach this world to unlock its entry.":
      "Raggiungi questo mondo per sbloccare la scheda.",
    "Crystal Stalker": "Stalker di Cristallo",
    "Signal Wisp": "Spirito del Segnale",
    "Echo Sentinel": "Sentinella dell'Eco",
    "Chrono Mite": "Cronotarlo",
    "Blast Grub": "Larva Scoppio",
    "Frost Moth": "Falena del Gelo",
    "Prism Ray": "Razza Prismatica",
    "Mine Snail": "Chiocciola Mina",
    "Aegis Crab": "Granchio Egida",
    "Gale Wisp": "Spirito della Folata",
    "Volt Eel": "Anguilla Volt",
    "Cinder Beetle": "Scarabeo di Brace",
    "Phase Cat": "Gatto di Fase",
    "Chime Moth": "Falena Campana",
    "Toxic Slug": "Lumaca Tossica",
    "Ember Hound": "Segugio di Brace",
    "Forge Wisp": "Spirito della Fornace",
    "Slag Golem": "Golem di Scoria",
    "Forge Tyrant": "Forge Tyrant",
    "The Last Echo": "The Last Echo",
    "A rusted beetle that charges along the ground. Swallow it to gain the Spike form.":
      "Uno scarafaggio arrugginito che carica sul terreno. Ingoialo per ottenere la forma Spina.",
    "A drifting ember that spits fire. Swallow it to gain the Pyro form.":
      "Una brace vagante che sputa fuoco. Ingoiala per ottenere la forma Fuoco.",
    "A magnetic jelly that opens coil gates. Swallow it to gain the Spark form.":
      "Una gelatina magnetica che apre i cancelli a bobina. Ingoiala per ottenere la forma Scintilla.",
    "A slow stone brute. It resists suction and grants the Heavy form.":
      "Un bruto di pietra lento. Resiste all'aspirazione e dona la forma Pesante.",
    "A flying saw drone. Its boomerang blade flips distant levers.":
      "Un drone volante con lama. Il suo boomerang aziona leve lontane.",
    "It hides inside crystal walls, then ambushes. It grants the Spark form.":
      "Si nasconde nei muri di cristallo e tende imboscate. Dona la forma Scintilla.",
    "A drifting echo that fires seeking bolts. Swallow it to gain the Spark form.":
      "Un'eco vagante che spara dardi inseguitori. Ingoiala per ottenere la forma Scintilla.",
    "A black monolith that walks. Its core answers only to a ground pound. It grants the Heavy form.":
      "Un monolite nero che cammina. Il suo nucleo risponde solo a uno schianto a terra. Dona la forma Pesante.",
    "A clockwork mite that skips through time. Swallow it to gain the Chrono form.":
      "Un acaro meccanico che salta nel tempo. Ingoialo per ottenere la forma Crono.",
    "A fat grub with a volatile sac. It lobs bombs and grants the Blast form.":
      "Una larva grassa con una sacca instabile. Lancia bombe e dona la forma Scoppio.",
    "A pale moth that leaves a trail of frost. It grants the Frost form.":
      "Una falena pallida che lascia una scia di gelo. Dona la forma Gelo.",
    "A floating ray that fires focused light. It grants the Laser form.":
      "Una razza fluttuante che spara luce concentrata. Dona la forma Laser.",
    "A slow snail with a volatile shell. It grants the Mine form.":
      "Una chiocciola lenta con un guscio instabile. Dona la forma Mina.",
    "A crab with a shielded shell. It grants the Aegis form.":
      "Un granchio con un guscio-scudo. Dona la forma Egida.",
    "A wisp of living wind. It grants the Gale form.":
      "Un soffio di vento vivente. Dona la forma Folata.",
    "An eel of static that arcs between prey. It grants the Volt form.":
      "Un'anguilla di elettricità statica che salta tra le prede. Dona la forma Volt.",
    "A beetle with a molten core. It grants the Meteor form.":
      "Uno scarabeo con un nucleo di magma. Dona la forma Meteora.",
    "A cat that slips between spaces. It grants the Blink form.":
      "Un gatto che scivola tra gli spazi. Dona la forma Blink.",
    "A moth whose wings ring like bells. It grants the Song form.":
      "Una falena le cui ali suonano come campane. Dona la forma Canto.",
    "A slug that leaves corrosive slime. It grants the Venom form.":
      "Una lumaca che lascia melma corrosiva. Dona la forma Veleno.",
    "A cinder hound that charges through the foundry. It grants the Pyro form.":
      "Un segugio di brace che carica nella fucina. Dona la forma Fuoco.",
    "A spark of furnace light that spits embers. It grants the Spark form.":
      "Una scintilla di fornace che sputa braci. Dona la forma Scintilla.",
    "A walking slab of cooled slag. It resists suction and grants the Heavy form.":
      "Una lastra di scoria raffreddata che cammina. Resiste al risucchio e dona la forma Pesante.",
    "The master of the Ember Foundry. Hammer slams, anvil shields and lava waves.":
      "Il signore della Fucina di Brace. Martellate, scudi d'incudine e ondate di lava.",
    "The Warden of the Metallic Woods. Seeds, slams and shield orbs.":
      "Il Guardiano della Foresta Metallica. Semi, colpi a terra e orb di scudo.",
    "The Keeper of the Crystal Caverns. Shards, beams and prism pylons.":
      "Il Custode delle Caverne di Cristallo. Schegge, raggi e piloni prismatici.",
    "A mirror of Gloo at the end of the signal. Orbs, mirrored dashes and void waves.":
      "Uno specchio di Gloo alla fine del segnale. Orb, scatti speculari e onde del vuoto.",
    "Hold ACTION to inhale and swallow creatures.":
      "Tieni ACTION per aspirare e ingoiare le creature.",
    "ACTION dashes through cracked wood. Push into walls to climb.":
      "ACTION scatta attraverso il legno crepato. Spingi verso i muri per arrampicarti.",
    "ACTION spits a fireball that burns brambles and foes.":
      "ACTION sputa una palla di fuoco che brucia rovi e nemici.",
    "ACTION releases a magnetic pulse. It opens coil gates and pulls crystals.":
      "ACTION rilascia un impulso magnetico. Apre i cancelli a bobina e attira i cristalli.",
    "ACTION in mid-air slams down. The shockwave breaks stone and triggers plates.":
      "ACTION in aria si schianta a terra. L'onda d'urto rompe la pietra e attiva le piastre.",
    "ACTION throws a returning blade. It flips distant levers.":
      "ACTION lancia una lama che ritorna. Aziona leve lontane.",
    "JELLY FORM": "FORMA GELATINA",
    "SPIKE FORM": "FORMA SPINA",
    "PYRO FORM": "FORMA FUOCO",
    "SPARK FORM": "FORMA SCINTILLA",
    "HEAVY FORM": "FORMA PESANTE",
    "BLADE FORM": "FORMA LAMA",

    /* ---------- Pausa ---------- */
    "PAUSED": "IN PAUSA",
    "The woods hold their breath.": "Il bosco trattiene il respiro.",
    "RESUME": "RIPRENDI",
    "Back to the woods": "Torna nel bosco",
    "RESTART AREA": "RICOMINCIA AREA",
    "From the last checkpoint": "Dall'ultimo checkpoint",
    "TOUCH": "TOUCH",
    "AUTO": "AUTO",
    "FORCED ON": "FORZATO",
    "OFF": "OFF",
    "ON": "ON",
    "SCREEN": "SCHERMO",
    "FILL": "RIEMPI",
    "GALAXY MAP": "MAPPA GALATTICA",
    "Travel hub": "Hub di viaggio",
    "TITLE": "TITOLO",
    "Abandon run": "Abbandona partita",
    "LANGUAGE": "LINGUA",
    "ESC / P - Resume    •    Progress is saved at checkpoints":
      "ESC / P — Riprendi    •    I progressi si salvano ai checkpoint",

    /* ---------- Game Over ---------- */
    "LOST TO THE VOID": "PERSO NEL VUOTO",
    "CONSUMED BY THE VOID": "DIVORATO DAL VUOTO",
    "You fell into the abyss. The run ends here.":
      "Sei caduto nell'abisso. La partita finisce qui.",
    "The Metallic Woods keeps your echoes... for now.":
      "La Foresta Metallica conserva la tua eco... per ora.",
    "VOID CRYSTALS": "CRISTALLI DEL VUOTO",
    "FORM REACHED": "FORMA RAGGIUNTA",
    "TIME IN THE WOODS": "TEMPO NEI BOSCHI",
    "TRY AGAIN": "RIPROVA",
    "TITLE SCREEN": "SCHERMATA TITOLO",
    "Start a new run": "Inizia una nuova partita",
    "TIP: pits are lethal — use FLOAT to cross them, never fall in.":
      "CONSIGLIO: le buche sono letali — usa FLOAT per superarle, non cadere mai.",
    "TIP: hold JUMP in mid-air to float over danger.":
      "CONSIGLIO: tieni JUMP in aria per fluttuare sopra il pericolo.",

    /* ---------- Vittoria ---------- */
    "OMNIA RESTORED": "OMNIA RIPRISTINATA",
    "The Wardens fall. The Void Core sings again.":
      "I Guardiani cadono. Il Nucleo del Vuoto canta di nuovo.",
    "TIME": "TEMPO",
    "RANK": "RANGO",
    "VOID MASTER": "MAESTRO DEL VUOTO",
    "STAR GAZER": "OSSERVATORE STELLARE",
    "WANDERER": "GIROVAGO",
    "SURVIVOR": "SOPRAVVISSUTO",
    "GLOO  —  Thank you for playing": "GLOO  —  Grazie per aver giocato",
    "PLAY AGAIN": "GIOCA ANCORA",
    "A new cosmic journey": "Un nuovo viaggio cosmico",

    /* ---------- Mappa galattica ---------- */
    "Chart a course between worlds": "Traccia una rotta tra i mondi",
    "Metallic Woods": "Foresta Metallica",
    "Crystal Caverns": "Caverne di Cristallo",
    "The Last Signal": "L'Ultimo Segnale",
    "Ember Foundry": "Fucina di Brace",
    "WORLD 1": "MONDO 1",
    "WORLD 2": "MONDO 2",
    "WORLD 3": "MONDO 3",
    "WORLD 4": "MONDO 4",
    "WORLD 5": "MONDO 5",
    "Rusted forest · Iron Bark": "Foresta rugginosa · Iron Bark",
    "Frozen crystal · Prism Warden": "Cristallo gelido · Prism Warden",
    "Broken relay · The Last Echo": "Relè spezzato · The Last Echo",
    "Molten iron · Forge Tyrant": "Ferro fuso · Forge Tyrant",
    "Beyond the signal": "Oltre il segnale",
    "The furnace goes quiet": "La fornace tace",
    "A signal beyond the void": "Un segnale oltre il vuoto",
    "A forest grown over an ancient machine. Brambles, drones and the Iron Bark guard its heart.":
      "Una foresta cresciuta su un'antica macchina. Rovi, droni e Iron Bark ne proteggono il cuore.",
    "A violet cavern of living crystal. Light bends here, and the Prism Warden watches every shard.":
      "Una caverna violetta di cristallo vivente. La luce si piega qui, e il Prism Warden osserva ogni scheggia.",
    "Beyond the void, a broken relay repeats Gloo’s own voice. The Last Echo guards the source of the signal.":
      "Oltre il vuoto, un relè spezzato ripete la voce di Gloo. The Last Echo protegge la fonte del segnale.",
    "A buried foundry still burning under the void. Lava channels, slag beasts and the Forge Tyrant guard the last furnace.":
      "Una fucina sepolta che brucia ancora sotto il vuoto. Canali di lava, bestie di scoria e il Forge Tyrant proteggono l'ultima fornace.",
    "Beyond the foundry, the chart keeps burning. A new world is already forming in the smoke.":
      "Oltre la fucina, la mappa continua a bruciare. Un nuovo mondo si sta già formando nel fumo.",
    "The relay is silent, but the chart keeps growing. A new world is already forming in the dark.":
      "Il relè tace, ma la mappa continua a crescere. Un nuovo mondo si sta già formando nel buio.",
    "Something is calling from the dark between galaxies. The chart ends here.":
      "Qualcosa chiama dal buio tra le galassie. La mappa finisce qui.",
    "READY TO EXPLORE": "PRONTO DA ESPLORARE",
    "COMPLETE": "COMPLETATO",
    "IN PROGRESS": "IN CORSO",
    "READY": "PRONTO",
    "LOCKED": "BLOCCATO",
    "COMING SOON": "IN ARRIVO",
    "UNCHARTED": "INESPLORATO",
    "ENTER WORLD": "ENTRA NEL MONDO",
    "GUARDIAN: IRON BARK": "GUARDIANO: IRON BARK",
    "GUARDIAN: PRISM WARDEN": "GUARDIANO: PRISM WARDEN",
    "NO COORDINATES YET": "COORDINATE NON DISPONIBILI",
    "The chart ends here": "La mappa finisce qui",
    "The chart keeps growing": "La mappa continua a crescere",
    "LOCKED  ·  Clear World 1 to open this route":
      "BLOCCATO  ·  Completa il Mondo 1 per aprire questa rotta",
    "LOCKED  ·  Clear World 2 to open this route":
      "BLOCCATO  ·  Completa il Mondo 2 per aprire questa rotta",
    "Defeat Iron Bark first": "Sconfiggi prima Iron Bark",
    "Defeat the Prism Warden first": "Sconfiggi prima il Prism Warden",
    "WORLD UNLOCKED": "MONDO SBLOCCATO",
    "TAP A PLANET · ENTER WORLD TO LAUNCH": "TOCCA UN PIANETA · ENTRA NEL MONDO PER PARTIRE",
    "◀ ▶  SELECT     ENTER  TRAVEL     ESC  TITLE":
      "◀ ▶  SELEZIONA     INVIO  VIAGGIA     ESC  TITOLO",
    "ROUTE LOCKED — Defeat Iron Bark to open it":
      "ROTTA BLOCCATA — Sconfiggi Iron Bark per aprirla",
    "ROUTE LOCKED — Defeat the Prism Warden to open it":
      "ROTTA BLOCCATA — Sconfiggi il Prism Warden per aprirla",
    "ROUTE LOCKED — Defeat The Last Echo to open it":
      "ROTTA BLOCCATA — Sconfiggi The Last Echo per aprirla",
    "UNCHARTED — This world is not ready yet":
      "INESPLORATO — Questo mondo non è ancora pronto",
    "WORLD 1  ·  Rusted forest · Iron Bark":
      "MONDO 1  ·  Foresta rugginosa · Iron Bark",
    "WORLD 2  ·  Frozen crystal · Prism Warden":
      "MONDO 2  ·  Cristallo gelido · Prism Warden",
    "WORLD 3  ·  A signal beyond the void":
      "MONDO 3  ·  Un segnale oltre il vuoto",

    /* ---------- Nomi livelli ---------- */
    "The Metallic Woods": "La Foresta Metallica",
    "Metallic Woods — Depths": "Foresta Metallica — Profondità",
    "Metallic Woods - Depths": "Foresta Metallica — Profondità",
    "Heart of the Woods": "Cuore della Foresta",
    "Crystal Caverns — Entrance": "Caverne di Cristallo — Ingresso",
    "Crystal Caverns - Entrance": "Caverne di Cristallo — Ingresso",
    "Crystal Caverns — Depths": "Caverne di Cristallo — Profondità",
    "Crystal Caverns - Depths": "Caverne di Cristallo — Profondità",
    "Crystal Caverns — Prism Sanctum": "Caverne di Cristallo — Santuario del Prisma",
    "Crystal Caverns - Prism Sanctum": "Caverne di Cristallo — Santuario del Prisma",
    "Prism Sanctum": "Santuario del Prisma",
    "Last Signal — Threshold": "Ultimo Segnale — Soglia",
    "Last Signal - Threshold": "Ultimo Segnale — Soglia",
    "Last Signal — Relay": "Ultimo Segnale — Relè",
    "Last Signal - Relay": "Ultimo Segnale — Relè",
    "Last Signal — Choir": "Ultimo Segnale — Coro",
    "Last Signal - Choir": "Ultimo Segnale — Coro",
    "The Silent Choir": "Il Coro Silenzioso",
    "Ember Foundry — Gates": "Fucina di Brace — Cancelli",
    "Ember Foundry - Gates": "Fucina di Brace — Cancelli",
    "Ember Foundry — Crucible": "Fucina di Brace — Crogiuolo",
    "Ember Foundry - Crucible": "Fucina di Brace — Crogiuolo",
    "Ember Foundry — Throne": "Fucina di Brace — Trono",
    "Ember Foundry - Throne": "Fucina di Brace — Trono",
    "The Molten Throne": "Il Trono Fuso",
    "STAGE CLEAR": "AREA COMPLETATA",

    /* ---------- Toast / messaggi ---------- */
    "BRAMBLES BURNED": "ROVI BRUCIATI",
    "The path is open": "La strada è aperta",
    "LEVER PULLED": "LEVA AZIONATA",
    "The last gate opens": "L'ultimo cancello si apre",
    "CHECKPOINT": "CHECKPOINT",
    "The forest remembers you": "La foresta si ricorda di te",
    "PLATE CRUSHED": "PIASTRA SCHIACCIATA",
    "The stone door opens": "La porta di pietra si apre",
    "Pits are lethal - the run ends here":
      "Le buche sono letali — la partita finisce qui",
    "Warden of the Metallic Woods": "Guardiano della Foresta Metallica",
    "BARK SHIELD": "SCUDO DI CORTECCIA",
    "Swallow the void minions, then EJECT":
      "Ingoia i servitori del vuoto, poi EJECT",
    "SHIELD SHATTERED": "SCUDO INFRANTO",
    "Iron Bark is vulnerable - strike now!":
      "Iron Bark è vulnerabile — colpisci ora!",
    "Keeper of the Crystal Caverns": "Custode delle Caverne di Cristallo",
    "PRISM SHIELD": "SCUDO PRISMATICO",
    "Destroy the three prism pylons!": "Distruggi i tre piloni prismatici!",
    "PRISM SHIELD SHATTERED": "SCUDO PRISMATICO INFRANTO",
    "The Warden is exposed - dodge the beams!":
      "Il Warden è esposto — schiva i raggi!",
    "The voice beyond the void": "La voce oltre il vuoto",
    "MIRROR PHASE": "FASE SPECCHIO",
    "It moves like you — watch the dash!":
      "Si muove come te — attento allo scatto!",
    "SILENCE": "SILENZIO",
    "The Echo tears the signal apart!":
      "L'Eco sta dilaniando il segnale!",
    "SIGNAL COMPLETE": "SEGNALE COMPLETATO",
    "The chart continues beyond the void":
      "La mappa continua oltre il vuoto",
    "SIGNAL DETECTED": "SEGNALE RILEVATO",
    "Master of the Ember Foundry": "Signore della Fucina di Brace",
    "ANVIL SHIELD": "SCUDO D'INCUDINE",
    "Break the three anvils!": "Distruggi le tre incudini!",
    "MOLTEN FURY": "FURIA DI MAGMA",
    "Lava and meteors — keep moving!": "Lava e meteore — continua a muoverti!",
    "FOUNDRY COMPLETE": "FUCINA COMPLETATA",
    "The chart keeps burning": "La mappa continua a bruciare",
    "Clear World 3 to open this route":
      "Completa il Mondo 3 per aprire questa rotta",
    "Clear World 2 to open this route":
      "Completa il Mondo 2 per aprire questa rotta",
    "Defeat The Last Echo first": "Sconfiggi prima The Last Echo",
    "TIME SLOW": "TEMPO RALLENTATO",
    "Creatures and chrono gates slow down":
      "Creature e cancelli crono rallentano",
    "FROST WAVE": "ONDATA DI GELO",
    "Creatures frozen": "Creature congelate",
    "AEGIS SHIELD": "SCUDO EGIDA",
    "Blocks the next hit": "Blocca il prossimo colpo",
    "SHIELD BLOCK": "SCUDO ATTIVO",
    "Aegis absorbed the hit": "L'Egida ha assorbito il colpo",
    "BLAST WALL BROKEN": "MURO ESPLOSIVO DISTRUTTO",
    "The charge opens the way": "La carica apre la strada",
    "CHRONO GATE OPEN": "CANCELLO CRONO APERTO",
    "Time bends around Gloo": "Il tempo si piega attorno a Gloo",
    "BLAST": "SCOPPIO",
    "POWER EJECTED": "POTERE ESPULSO",
    "Back to Jelly form": "Ritorno alla forma Gelatina",
    "VOID SEED": "SEME DEL VUOTO",
    "EJECT to spit it back!": "EJECT per risputarlo!",
    "VOID CHARGE": "CARICA DEL VUOTO",
    "EJECT to shatter a shield orb": "EJECT per frantumare un orb",
    "GAMEPAD CONNECTED": "GAMEPAD COLLEGATO",
    "GAMEPAD DISCONNECTED": "GAMEPAD SCOLLEGATO",
    "Keyboard and touch controls remain active":
      "Tastiera e touch restano attivi",

    /* ---------- Suggerimenti in gioco ---------- */
    "A / D or Move": "A / D o frecce — Muovi",
    "JOYSTICK - Move": "JOYSTICK — Muovi",
    "SPACE - Jump": "SPAZIO — Salta",
    "JUMP - Leap": "JUMP — Salta",
    "SPACE - Jump - hold to float": "SPAZIO — Salta, tieni premuto per fluttuare",
    "JUMP - hold to float": "JUMP — tieni premuto per fluttuare",
    "Hold SPACE in mid-air to FLOAT": "Tieni SPAZIO in aria per FLUTTUARE",
    "Hold JUMP in mid-air to FLOAT": "Tieni JUMP in aria per FLUTTUARE",
    "Hold X / ACTION to INHALE": "Tieni X / ACTION per ASPIRARE",
    "Hold ACTION to INHALE": "Tieni ACTION per ASPIRARE",
    "The void below is lethal - falling is instant Game Over":
      "Il vuoto sotto è letale — cadere è Game Over immediato",
    "Pits are lethal - falling is instant Game Over":
      "Le buche sono letali — cadere è Game Over immediato",
    "Pits are lethal - falling ends the run":
      "Le buche sono letali — cadere termina la partita",
    "Swallow the SPIKE-BUG SPIKE form": "Ingoia lo SPIKE-BUG → forma SPINA",
    "Swallow the PYRO-WISP PYRO form": "Ingoia il PYRO-WISP → forma FUOCO",
    "Swallow the SPARK-JELLY SPARK form": "Ingoia lo SPARK-JELLY → forma SCINTILLA",
    "Swallow the ROCK-GOLEM HEAVY form": "Ingoia il ROCK-GOLEM → forma PESANTE",
    "Swallow the BLADE-DRONE BLADE form": "Ingoia il BLADE-DRONE → forma LAMA",
    "X / ACTION = DASH - breaks cracked wood":
      "X / ACTION = SCATTO — rompe il legno crepato",
    "ACTION = DASH - breaks cracked wood":
      "ACTION = SCATTO — rompe il legno crepato",
    "X / ACTION = DASH": "X / ACTION = SCATTO",
    "ACTION = DASH": "ACTION = SCATTO",
    "C / EJECT spits your power back out": "C / EJECT risputa il tuo potere",
    "EJECT spits your power back out": "EJECT risputa il tuo potere",
    "X / ACTION = FIREBALL - burns thorns":
      "X / ACTION = PALLA DI FUOCO — brucia i rovi",
    "ACTION = FIREBALL - burns thorns":
      "ACTION = PALLA DI FUOCO — brucia i rovi",
    "X / ACTION = FIREBALL": "X / ACTION = PALLA DI FUOCO",
    "ACTION = FIREBALL": "ACTION = PALLA DI FUOCO",
    "Void Crystals feed the gate": "I Cristalli del Vuoto alimentano il portale",
    "The Void Gate is close": "Il Portale del Vuoto è vicino",
    "The Void Gate awaits": "Il Portale del Vuoto ti attende",
    "Cracked wood shatters under a dash": "Il legno crepato si frantuma con uno scatto",
    "Brambles burn": "I rovi bruciano",
    "X / ACTION = MAGNETIC BURST": "X / ACTION = IMPULSO MAGNETICO",
    "ACTION = MAGNETIC BURST": "ACTION = IMPULSO MAGNETICO",
    "Coil gates open to a pulse": "I cancelli a bobina si aprono con un impulso",
    "X / ACTION in mid-air = GROUND POUND": "X / ACTION in aria = SCHIANTO A TERRA",
    "ACTION in mid-air = GROUND POUND": "ACTION in aria = SCHIANTO A TERRA",
    "The plate opens the stone door": "La piastra apre la porta di pietra",
    "X / ACTION = BOOMERANG BLADE": "X / ACTION = LAMA BOOMERANG",
    "ACTION = BOOMERANG BLADE": "ACTION = LAMA BOOMERANG",
    "Strike the lever from afar": "Colpisci la leva da lontano",
    "Crystal stalkers hide in the walls": "Gli stalker di cristallo si nascondono nei muri",
    "Crystal stalkers hide in the walls - watch the glowing clusters":
      "Gli stalker di cristallo si nascondono nei muri — osserva i grappoli luminosi",
    "Fragile crystal - DASH through it": "Cristallo fragile — SCATTA attraverso",
    "Crystal brambles burn": "I rovi di cristallo bruciano",
    "Stalkers grant the SPARK form": "Gli stalker donano la forma SCINTILLA",
    "Checkpoint - the cavern remembers you": "Checkpoint — la caverna si ricorda di te",
    "The cavern deepens - watch the walls": "La caverna si fa profonda — osserva i muri",
    "Stalkers burst out of crystal walls": "Gli stalker escono dai muri di cristallo",
    "The crystal plate opens the door": "La piastra di cristallo apre la porta",
    "The Prism Sanctum - every power will be tested":
      "Il Santuario del Prisma — ogni potere sarà messo alla prova",
    "Fragile crystal - DASH": "Cristallo fragile — SCATTO",
    "The plate opens the crystal door": "La piastra apre la porta di cristallo",
    "The Prism Warden is beyond the gate": "Il Prism Warden è oltre il cancello",
    "The signal bends gravity — jumps carry farther here":
      "Il segnale piega la gravità — i salti arrivano più lontano",
    "The signal bends gravity — your jumps carry farther":
      "Il segnale piega la gravità — i tuoi salti arrivano più lontano",
    "Signal wisps fire seeking bolts — swallow one for SPARK":
      "Gli spiriti del segnale sparano dardi — ingoiane uno per la forma SCINTILLA",
    "Void crystal shatters under a DASH":
      "Il cristallo del vuoto si frantuma con uno SCATTO",
    "The brambles of the relay still burn":
      "I rovi del relè bruciano ancora",
    "The relay brambles still burn": "I rovi del relè bruciano",
    "Echo Sentinels grant the HEAVY form":
      "Le Sentinelle dell'Eco donano la forma PESANTE",
    "The Silent Choir is close": "Il Coro Silenzioso è vicino",
    "The relay is still broadcasting — follow the light":
      "Il relè sta ancora trasmettendo — segui la luce",
    "Signal wisps weave through the dark":
      "Gli spiriti del segnale si intrecciano nel buio",
    "Coil gates open to a magnetic pulse":
      "I cancelli a bobina si aprono con un impulso magnetico",
    "Echo Sentinels resist suction — pound them":
      "Le Sentinelle dell'Eco resistono al risucchio — schiantale",
    "The plate opens the relay door": "La piastra apre la porta del relè",
    "The Choir gate waits at the end": "Il cancello del Coro attende alla fine",
    "The Choir — every power will be tested":
      "Il Coro — ogni potere sarà messo alla prova",
    "Low gravity: use the long fall to reposition":
      "Bassa gravità: sfrutta la caduta lunga per riposizionarti",
    "Void crystal — DASH": "Cristallo del vuoto — SCATTO",
    "Relay brambles burn": "I rovi del relè bruciano",
    "Swallow the SIGNAL WISP → SPARK form":
      "Ingoia lo SPIRITO DEL SEGNALE → forma SCINTILLA",
    "Swallow the FROST MOTH → FROST form":
      "Ingoia la FALENA DEL GELO → forma GELO",
    "Swallow the MINE SNAIL → MINE form":
      "Ingoia la CHIOCCIOLA MINA → forma MINA",
    "Swallow the GALE WISP → GALE form":
      "Ingoia lo SPIRITO DELLA FOLATA → forma FOLATA",
    "Swallow the PRISM RAY → LASER form":
      "Ingoia la RAZZA PRISMATICA → forma LASER",
    "Swallow the AEGIS CRAB → AEGIS form":
      "Ingoia il GRANCHIO EGIDA → forma EGIDA",
    "Swallow the VOLT EEL → VOLT form":
      "Ingoia l'ANGUILLA VOLT → forma VOLT",
    "Swallow the PHASE CAT → BLINK form":
      "Ingoia il GATTO DI FASE → forma BLINK",
    "Swallow the CINDER BEETLE → METEOR form":
      "Ingoia lo SCARABEO DI BRACE → forma METEORA",
    "Swallow the CHIME MOTH → SONG form":
      "Ingoia la FALENA CAMPANA → forma CANTO",
    "Swallow the TOXIC SLUG → VENOM form":
      "Ingoia la LUMACA TOSSICA → forma VELENO",
    "The plate opens the Choir door": "La piastra apre la porta del Coro",
    "The Last Echo waits beyond the gate":
      "The Last Echo attende oltre il cancello",
    "The foundry is still hot — lava burns on contact":
      "La fucina è ancora calda — la lava brucia al contatto",
    "Swallow the EMBER HOUND → PYRO form":
      "Ingoia il SEGUGIO DI BRACE → forma FUOCO",
    "Swallow the SLAG GOLEM → HEAVY form":
      "Ingoia il GOLEM DI SCORIA → forma PESANTE",
    "Swallow the FORGE WISP → SPARK form":
      "Ingoia lo SPIRITO DELLA FORNACE → forma SCINTILLA",
    "Cracked iron shatters under a DASH":
      "Il ferro crepato si frantuma con uno SCATTO",
    "Furnace brambles burn": "I rovi della fornace bruciano",
    "Pits and lava are lethal — jump them":
      "Buche e lava sono letali — saltale",
    "Pits are lethal; lava burns — jump over it":
      "Le buche sono letali; la lava brucia — saltala",
    "The crucible channels lava through the floor":
      "Il crogiuolo incanala la lava attraverso il pavimento",
    "The plate opens the crucible door":
      "La piastra apre la porta del crogiuolo",
    "The Molten Throne is close": "Il Trono Fuso è vicino",
    "The Molten Throne waits beyond the gate":
      "Il Trono Fuso attende oltre il cancello",
    "The Throne — every power will be tested in the fire":
      "Il Trono — ogni potere sarà messo alla prova nel fuoco",
    "Lava burns on contact — jump the channels":
      "La lava brucia al contatto — salta i canali",
    "The plate opens the throne door":
      "La piastra apre la porta del trono",
    "The Forge Tyrant waits beyond the gate":
      "Il Forge Tyrant attende oltre il cancello",
    "The Forge Tyrant hammers the ground and spits fire. Dodge, then strike with any form!":
      "Il Forge Tyrant martella il terreno e sputa fuoco. Schiva, poi colpisci con qualsiasi forma!",
    "Dodge the hammer and fire, then strike the Tyrant!":
      "Schiva martello e fuoco, poi colpisci il Tiranno!",
    "Lava waves sweep the floor and meteors fall. Jump the waves, dodge the marks, and strike the Tyrant!":
      "Ondate di lava spazzano il pavimento e cadono meteore. Salta le onde, schiva i segni e colpisci il Tiranno!",
    "Jump the lava waves, dodge the marks, and strike the Tyrant!":
      "Salta le ondate di lava, schiva i segni e colpisci il Tiranno!",
    "The Echo mirrors your movement. Jump over its dash, then strike while it recovers!":
      "L'Eco imita i tuoi movimenti. Salta sopra il suo scatto, poi colpiscilo mentre si riprende!",
    "Jump over the Echo dash, then strike while it recovers!":
      "Salta sopra lo scatto dell'Eco, poi colpiscilo mentre si riprende!",
    "The Last Echo fires void orbs and pulls you in. Dodge, then hit it with any form!":
      "The Last Echo spara orb del vuoto e ti attira. Schivali, poi colpiscilo con qualsiasi forma!",
    "Dodge the void orbs and strike the Echo with any form!":
      "Schiva gli orb del vuoto e colpisci l'Eco con qualsiasi forma!",
    "Void waves sweep the ground. Jump them, dodge the radial orbs, and keep firing!":
      "Le onde del vuoto spazzano il terreno. Saltale, schiva gli orb radiali e continua a sparare!",
    "Jump the void waves, dodge the orbs, and keep firing!":
      "Salta le onde del vuoto, schiva gli orb e continua a sparare!",

    "SPIKE": "SPINA",
    "PYRO": "FUOCO",
    "SPARK": "SCINTILLA",
    "HEAVY": "PESANTE",
    "BLADE": "LAMA",
    "Dash · break wood": "Scatto · rompe il legno",
    "Fireball · burn thorns": "Palla di fuoco · brucia i rovi",
    "Pulse · coil gates": "Impulso · cancelli a bobina",
    "Pound · plates": "Schianto · piastre",
    "Boomerang · levers": "Boomerang · leve",

    /* ---------- Varie ---------- */
    "Lives": "Vite",
    "lives": "vite",
    "crystals": "cristalli",
    "saved": "salvate"
  };

  const IT_PC = [
    "PC / TASTIERA",
    "",
    "A / D  o  ← →   Muovi",
    "SPAZIO               Salta",
    "Tieni SPAZIO         Fluttua (in aria)",
    "X  o  J              Azione / Aspira",
    "C  o  K              Espelli potere",
    "ESC  o  P            Pausa",
    "",
    "CONSIGLIO: tieni ACTION vicino a una creatura",
    "per trascinarla nella bocca.",
    "LE BUCHE SONO LETALI — cadere termina la partita."
  ].join("\n");

  const IT_MOBILE = [
    "MOBILE / TOUCH",
    "",
    "JOYSTICK         Muovi",
    "JUMP             Salta / tieni per fluttuare",
    "ACTION           Aspira / potere forma",
    "EJECT            Espelli potere",
    "",
    "L'overlay appare automaticamente",
    "sui dispositivi touch. Puoi forzarlo",
    "dal menu pausa.",
    "",
    "Ruota il telefono in orizzontale."
  ].join("\n");

  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[–—]/g, "-")
      .replace(/[·•]/g, "-")
      .replace(/[→←↑↓]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  const IT_NORM = {};
  Object.keys(IT).forEach(function (k) {
    IT_NORM[norm(k)] = IT[k];
  });

  const RULES = [
    [/^PC \/ KEYBOARD/i, function () { return IT_PC; }],
    [/^MOBILE \/ TOUCH/i, function () { return IT_MOBILE; }],
    [/^A \/ D\b.*\bMove$/i, function () { return "A / D o frecce — Muovi"; }],
    [/^JOYSTICK\b.*\bMove$/i, function () { return "JOYSTICK — Muovi"; }],
    [/^SPACE\s*[-–—]\s*Jump\b.*float$/i, function () {
      return "SPAZIO — Salta, tieni premuto per fluttuare";
    }],
    [/^SPACE\s*[-–—]\s*Jump$/i, function () { return "SPAZIO — Salta"; }],
    [/^JUMP\s*[-–—]\s*Leap$/i, function () { return "JUMP — Salta"; }],
    [/^JUMP\s*[-–—]\s*hold to float$/i, function () {
      return "JUMP — tieni premuto per fluttuare";
    }],
    [/^BEST RUN:\s*(\d+)\s*\/\s*(\d+)\s+VOID CRYSTALS$/i, function (m) {
      return "MIGLIORE: " + m[1] + " / " + m[2] + " CRISTALLI";
    }],
    [/^v([\d.]+)\s*•\s*Worlds 1[–-]4$/i, function (m) {
      return "v" + m[1] + "  •  Mondi 1–4";
    }],
    [/^Worlds 1[–-]4$/i, function () { return "Mondi 1–4"; }],
    [/^v([\d.]+)\s*•\s*Worlds 1[–-]3$/i, function (m) {
      return "v" + m[1] + "  •  Mondi 1–3";
    }],
    [/^Worlds 1[–-]3$/i, function () { return "Mondi 1–3"; }],
    [/^v([\d.]+)\s*•\s*Worlds 1[–-]2$/i, function (m) {
      return "v" + m[1] + "  •  Mondi 1–2";
    }],
    [/^Worlds 1[–-]2$/i, function () { return "Mondi 1–2"; }],
    [/^(.+)\s+unlocked$/i, function (m) { return G.L(m[1]) + " ora disponibile"; }],
    [/^(\d+)\s+saved$/i, function (m) { return m[1] + " salvate"; }],
    [/^(\d+)\s*m ago$/i, function (m) { return m[1] + " min fa"; }],
    [/^(\d+)\s*h ago$/i, function (m) { return m[1] + " h fa"; }],
    [/^(\d+)\s*d ago$/i, function (m) { return m[1] + " g fa"; }],
    [/^just now$/i, function () { return "adesso"; }],
    [/^(?!COMPLETE\b)(.+?)\s+·\s+(\d+)\s+crystals$/i, function (m) {
      return G.L(m[1]) + "  ·  " + m[2] + " cristalli";
    }],
    [/^(\d+)\/(\d+)\s+crystals\s+·\s+(\d+)\s+lives\s+·\s+(.+)$/i, function (m) {
      return m[1] + "/" + m[2] + " cristalli  ·  " + m[3] + " vite  ·  " + G.L(m[4]);
    }],
    [/^WORLD\s+(\d+)\s+[–—-]\s+ACT\s+(\d+)$/i, function (m) {
      return "MONDO " + m[1] + " — ATTO " + m[2];
    }],
    [/^WORLD\s+(\d+)\s*[–—-]\s*(.+)$/i, function (m) {
      return "MONDO " + m[1] + " — " + G.L(m[2]);
    }],
    [/^WORLD\s+(\d+)$/i, function (m) { return "MONDO " + m[1]; }],
    [/^PHASE\s+(\d+)\s*•\s*SHIELD\s+(\d+)\/(\d+)$/i, function (m) {
      return "FASE " + m[1] + "  •  SCUDO " + m[2] + "/" + m[3];
    }],
    [/^PHASE\s+(\d+)\s*•\s*EXPOSED$/i, function (m) {
      return "FASE " + m[1] + "  •  ESPOSTO";
    }],
    [/^PHASE\s+(\d+)$/i, function (m) { return "FASE " + m[1]; }],
    [/^(\d+)\s*\/\s*(\d+)\s+AREAS$/i, function (m) { return m[1] + " / " + m[2] + " AREE"; }],
    [/^◇\s*(\d+)\s+CRYSTALS$/i, function (m) { return "◇ " + m[1] + " CRISTALLI"; }],
    [/^CRYSTAL BANK:\s*(\d+)$/i, function (m) { return "BANCA CRISTALLI: " + m[1]; }],
    [/^COMPLETE\s+·\s+(\d+)\s+CRYSTALS$/i, function (m) {
      return "COMPLETATO  ·  " + m[1] + " CRISTALLI";
    }],
    [/^AREAS\s+(\d+)\s*\/\s*(\d+)\s*·\s*BEST CRYSTALS\s+(\d+)$/i, function (m) {
      return "AREE " + m[1] + " / " + m[2] + "     ·     MIGLIORI CRISTALLI " + m[3];
    }],
    [/^(Start|Resume)\s+·\s+(.+)$/i, function (m) {
      return (m[1].toLowerCase() === "start" ? "Inizia" : "Riprendi") + "  ·  " + G.L(m[2]);
    }],
    [/^GUARDIAN:\s+(.+)$/i, function (m) { return "GUARDIANO: " + m[1]; }],
    [/^([SABC])\s+[–—-]\s+(VOID MASTER|STAR GAZER|WANDERER|SURVIVOR)$/i, function (m) {
      return m[1] + "  —  " + G.L(m[2]);
    }],
    [/^ESC\s*\/\s*P\s*[–-]\s*Resume\s*·\s*Progress is saved at checkpoints$/i, function () {
      return "ESC / P — Riprendi    •    I progressi si salvano ai checkpoint";
    }],
    [/^GAMEPAD:\s*NOT CONNECTED$/i, function () { return "GAMEPAD: NON CONNESSO"; }]
  ];

  G.L = function (value) {
    if (typeof value !== "string" || G.settings.language !== "it") return value;
    const raw = value;
    const t = value.trim();
    if (IT[t] !== undefined) return IT[t];
    const n = norm(t);
    if (IT_NORM[n] !== undefined) {
      const out = IT_NORM[n];
      return t === t.toUpperCase() && /[A-Z]/.test(t) ? out.toUpperCase() : out;
    }
    for (let i = 0; i < RULES.length; i++) {
      const m = t.match(RULES[i][0]);
      if (m) {
        const rep = RULES[i][1];
        const out = typeof rep === "function" ? rep(m) : t.replace(RULES[i][0], rep);
        return out;
      }
    }
    return raw;
  };

  G.languageName = function () {
    return G.settings.language === "it" ? "Italiano" : "English";
  };

  G.setLanguage = function (lang) {
    const next = lang === "it" ? "it" : "en";
    if (G.settings.language === next) return;
    if (G.run && G.run.saveId) G.saveRun();
    G.settings.language = next;
    G.saveSettings();
    try {
      location.reload();
    } catch (e) {}
  };

  G.cycleLanguage = function () {
    G.setLanguage(G.settings.language === "it" ? "en" : "it");
  };

  /* Localizza anche la shell HTML (splash e pannello errore). */
  try {
    const it = G.settings.language === "it";
    document.documentElement.lang = G.settings.language;
    const load = document.querySelector(".splash-loading");
    if (load) load.textContent = it ? "Generazione del bosco…" : "Growing the forest…";
    const head = document.querySelector(".boot-error-head");
    if (head) {
      head.textContent = it ? "GLOO ha incontrato un errore" : "GLOO encountered an error";
    }
    const reload = document.getElementById("boot-reload");
    if (reload) reload.textContent = it ? "RICARICA IL GIOCO" : "RELOAD THE GAME";
  } catch (e) {}

  /* Traduce automaticamente ogni testo creato o aggiornato in Phaser. */
  try {
    const proto = Phaser.GameObjects.Text.prototype;
    const origSetText = proto.setText;
    proto.setText = function (value) {
      const args = Array.prototype.slice.call(arguments);
      args[0] = G.L(value);
      return origSetText.apply(this, args);
    };
    const factory = Phaser.GameObjects.GameObjectFactory.prototype;
    const origText = factory.text;
    factory.text = function (x, y, text, style) {
      return origText.call(this, x, y, G.L(text), style);
    };
  } catch (e) {}
})();
