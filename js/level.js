// Hand-crafted post-nuclear destroyed city campaign across 6 continuous zones (16,800px!)
// Zone 1: Ground Zero Boulevard -> Zone 2: Fallout Overpass -> Zone 3: Iron Railyard (Ratini Scrap-Mech Mini-Boss!)
// -> Zone 4: Scrapyard Freight Line -> Zone 5: Reactor Core Approach -> Zone 6: Crater Citadel (Mecha-Caliban MK-IV!)

export const WORLD_WIDTH = 16800;
export const GROUND_Y = 590;

export const MINIBOSS_TRIGGER_X = 7880;
export const MINIBOSS_ARENA_LEFT = 7620;
export const MINIBOSS_ARENA_RIGHT = 8900;

export const BOSS_TRIGGER_X = 15520;
export const ARENA_LEFT = 15280;
export const ARENA_RIGHT = 16560;

export const ZONES = [
  { startX: 0, name: "ZONE 1 // GROUND ZERO BOULEVARD", title: "GROUND ZERO BOULEVARD" },
  { startX: 2560, name: "ZONE 2 // FALLOUT OVERPASS", title: "FALLOUT OVERPASS" },
  { startX: 5620, name: "ZONE 3 // IRON RAILYARD", title: "IRON RAILYARD" },
  { startX: 9040, name: "ZONE 4 // SCRAPYARD FREIGHT LINE", title: "SCRAPYARD FREIGHT LINE" },
  { startX: 12120, name: "ZONE 5 // REACTOR CORE APPROACH", title: "REACTOR CORE APPROACH" },
  { startX: 15000, name: "ZONE 6 // CRATER CITADEL", title: "CRATER CITADEL" }
];

export function createLevelData() {
  // Platforms: type = 'street' | 'overpass' | 'girder' | 'car' | 'bunker'
  const platforms = [
    // === ZONE 1: GROUND ZERO BOULEVARD (0..2860) ===
    { x: -80, y: GROUND_Y, w: 1020, h: 160, type: "street", oneWay: false },
    { x: 310, y: GROUND_Y - 138, w: 310, h: 138, type: "car", color: "#5e6a75", variant: "hoodUpBlocks", oneWay: true },
    { x: 640, y: 455, w: 230, h: 30, type: "overpass", oneWay: true },

    // Gap 940..1075 (135px — easy warmup jump)
    { x: 1075, y: GROUND_Y, w: 720, h: 160, type: "street", oneWay: false },
    { x: 1210, y: 455, w: 265, h: 32, type: "overpass", oneWay: true },
    { x: 1490, y: GROUND_Y - 144, w: 300, h: 144, type: "car", color: "#78493c", variant: "trunkUpNoRearWheel", oneWay: true },

    // Gap 1795..2010 with girder bridge
    { x: 1845, y: 498, w: 120, h: 24, type: "girder", oneWay: true },

    // Shattered Downtown Block
    { x: 2010, y: GROUND_Y, w: 850, h: 160, type: "street", oneWay: false },
    { x: 2235, y: 515, w: 145, h: 75, type: "bunker", oneWay: true },
    { x: 2380, y: 415, w: 210, h: 30, type: "overpass", oneWay: true },

    // === ZONE 2: FALLOUT OVERPASS (2860..5620) ===
    { x: 2920, y: 525, w: 220, h: 32, type: "overpass", oneWay: true },
    { x: 3175, y: 435, w: 235, h: 32, type: "overpass", oneWay: true },
    { x: 3260, y: 315, w: 195, h: 24, type: "girder", oneWay: true },
    { x: 3470, y: 495, w: 245, h: 32, type: "overpass", oneWay: true },

    // Ruined Subway Plaza (Bunker 07 Safehouse)
    { x: 3790, y: GROUND_Y, w: 940, h: 160, type: "street", oneWay: false },
    { x: 4035, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#4d6157", variant: "bothUpBlocks", oneWay: true },
    { x: 4145, y: 350, w: 255, h: 32, type: "overpass", oneWay: true },
    { x: 4475, y: 515, w: 140, h: 75, type: "bunker", oneWay: true },

    // Collapsed Blast Bridge
    { x: 4800, y: 515, w: 190, h: 30, type: "overpass", oneWay: true },
    { x: 5035, y: 425, w: 210, h: 26, type: "girder", oneWay: true },
    { x: 5285, y: 495, w: 175, h: 30, type: "overpass", oneWay: true },

    // === ZONE 3: IRON RAILYARD & RATINI SCRAP-MECH ARENA (5510..9040) ===
    { x: 5510, y: GROUND_Y, w: 1080, h: 160, type: "street", oneWay: false },
    { x: 5790, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#6e4b3a", variant: "hoodUpBlocks", oneWay: true },
    { x: 6160, y: 445, w: 260, h: 30, type: "overpass", oneWay: true },
    { x: 6390, y: 325, w: 210, h: 24, type: "girder", oneWay: true },

    // Railyard Chasm & Steel Gantry Bridges
    { x: 6695, y: 505, w: 205, h: 28, type: "girder", oneWay: true },
    { x: 6970, y: 415, w: 220, h: 28, type: "girder", oneWay: true },
    { x: 7265, y: 500, w: 195, h: 30, type: "overpass", oneWay: true },

    // Ratini's Railyard Scrap-Mech Mini-Boss Arena (7520..9040)
    { x: 7520, y: GROUND_Y, w: 1560, h: 160, type: "street", oneWay: false },
    { x: 7780, y: 455, w: 195, h: 28, type: "overpass", oneWay: true },
    { x: 8535, y: 455, w: 195, h: 28, type: "overpass", oneWay: true },

    // === ZONE 4: SCRAPYARD FREIGHT LINE (9080..12120) ===
    { x: 9100, y: GROUND_Y, w: 1220, h: 160, type: "street", oneWay: false },
    { x: 9590, y: GROUND_Y - 144, w: 300, h: 144, type: "car", color: "#4e5d6b", variant: "trunkUpNoRearWheel", oneWay: true },
    { x: 9705, y: 345, w: 250, h: 28, type: "overpass", oneWay: true },
    { x: 10095, y: 510, w: 155, h: 80, type: "bunker", oneWay: true },

    // Collapsed Freight Viaduct
    { x: 10425, y: 505, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 10695, y: 410, w: 215, h: 26, type: "girder", oneWay: true },
    { x: 10980, y: 320, w: 195, h: 24, type: "girder", oneWay: true },
    { x: 11240, y: 445, w: 215, h: 30, type: "overpass", oneWay: true },
    { x: 11520, y: 515, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 11800, y: GROUND_Y, w: 420, h: 160, type: "street", oneWay: false },

    // === ZONE 5: REACTOR CORE APPROACH (12120..15000) ===
    { x: 12220, y: GROUND_Y, w: 940, h: 160, type: "street", oneWay: false },
    { x: 12480, y: 450, w: 240, h: 30, type: "overpass", oneWay: true },
    { x: 12770, y: 340, w: 225, h: 26, type: "girder", oneWay: true },
    { x: 12965, y: 515, w: 145, h: 75, type: "bunker", oneWay: true },

    // Reactor Cooling-Tower Catwalk Gauntlet
    { x: 13230, y: 510, w: 195, h: 28, type: "overpass", oneWay: true },
    { x: 13490, y: 415, w: 215, h: 26, type: "girder", oneWay: true },
    { x: 13760, y: 325, w: 205, h: 24, type: "girder", oneWay: true },
    { x: 14025, y: 445, w: 215, h: 30, type: "overpass", oneWay: true },

    // Syndicate Fortress Outer Gate & Armory Cache
    { x: 14300, y: GROUND_Y, w: 690, h: 160, type: "street", oneWay: false },
    { x: 14445, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#69413b", variant: "bothUpBlocks", oneWay: true },
    { x: 14785, y: 460, w: 185, h: 28, type: "overpass", oneWay: true },

    // === ZONE 6: CRATER CITADEL & MECHA-CALIBAN BOSS ARENA (15020..16800) ===
    { x: 15020, y: GROUND_Y, w: 1780, h: 160, type: "street", oneWay: false },
    { x: 15415, y: 455, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 16225, y: 455, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 15825, y: 340, w: 195, h: 24, type: "girder", oneWay: true }
  ];

  // Destructible supply crates (punch OR shoot to pop out power-ups & health packs!)
  const crates = [
    // Zone 1
    { x: 245, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 755, y: 455 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 1140, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 1320, y: 455 - 46, w: 46, h: 46, loot: "mega" },
    { x: 2120, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 2470, y: 415 - 46, w: 46, h: 46, loot: "rapid" },

    // Zone 2
    { x: 3020, y: 525 - 46, w: 46, h: 46, loot: "shield" },
    { x: 3580, y: 495 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 4240, y: 350 - 46, w: 46, h: 46, loot: "mega" },
    { x: 4635, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 5120, y: 425 - 46, w: 46, h: 46, loot: "rapid" },

    // Zone 3: Iron Railyard
    { x: 5690, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 6265, y: 445 - 46, w: 46, h: 46, loot: "shield" },
    { x: 7060, y: 415 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 7555, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },

    // Zone 4: Scrapyard Freight Line
    { x: 9810, y: 345 - 46, w: 46, h: 46, loot: "mega" },
    { x: 10150, y: 510 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 10785, y: 410 - 46, w: 46, h: 46, loot: "shield" },
    { x: 11320, y: 445 - 46, w: 46, h: 46, loot: "rapid" },

    // Zone 5: Reactor Core Approach
    { x: 12340, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 12860, y: 340 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 13575, y: 415 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 14110, y: 445 - 46, w: 46, h: 46, loot: "mega" },

    // Zone 6 Pre-Boss Armory Cache
    { x: 15145, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 15200, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" }
  ];

  // Floating collectibles: Energy Cells, Health Packs (medkit), & Power-Ups (rapid, shield, mega)
  const pickups = [
    // Zone 1
    { x: 215, y: 530, kind: "cell" },
    { x: 465, y: 392, kind: "shield" },
    { x: 710, y: 400, kind: "cell" },
    { x: 825, y: 400, kind: "medkit" },
    { x: 1008, y: 475, kind: "cell" },
    { x: 1265, y: 402, kind: "rapid" },
    { x: 1395, y: 402, kind: "cell" },
    { x: 1905, y: 438, kind: "medkit" },
    { x: 2425, y: 362, kind: "cell" },
    { x: 2525, y: 362, kind: "medkit" },

    // Zone 2
    { x: 3355, y: 262, kind: "mega" },
    { x: 3305, y: 262, kind: "medkit" },
    { x: 3405, y: 262, kind: "cell" },
    { x: 4185, y: 395, kind: "shield" },
    { x: 4295, y: 295, kind: "medkit" },
    { x: 4895, y: 455, kind: "rapid" },
    { x: 5370, y: 438, kind: "medkit" },

    // Zone 3: Iron Railyard & Ratini Mini-Boss Ledges
    { x: 6490, y: 270, kind: "rapid" },
    { x: 6795, y: 448, kind: "cell" },
    { x: 7360, y: 442, kind: "medkit" },
    { x: 7875, y: 398, kind: "medkit" },
    { x: 8630, y: 398, kind: "rapid" },

    // Zone 4: Scrapyard Freight Line
    { x: 9770, y: 290, kind: "cell" },
    { x: 10525, y: 448, kind: "cell" },
    { x: 11075, y: 265, kind: "mega" },
    { x: 11620, y: 455, kind: "medkit" },
    { x: 12010, y: 525, kind: "shield" },

    // Zone 5: Reactor Core Approach
    { x: 12595, y: 392, kind: "medkit" },
    { x: 13325, y: 452, kind: "cell" },
    { x: 13860, y: 268, kind: "mega" },
    { x: 14595, y: 395, kind: "medkit" },
    { x: 14875, y: 405, kind: "rapid" },

    // Zone 6: Mecha-Caliban Boss Arena tactical ledges
    { x: 15515, y: 398, kind: "medkit" },
    { x: 15922, y: 282, kind: "mega" },
    { x: 16325, y: 398, kind: "rapid" }
  ];

  // Timed radiation/fire vents
  const hazards = [
    { x: 1475, y: GROUND_Y, w: 42, period: 3.6, activeDur: 1.05, offset: 0.2 },
    { x: 4095, y: GROUND_Y, w: 42, period: 3.3, activeDur: 1.05, offset: 1.4 },
    { x: 6120, y: GROUND_Y, w: 44, period: 3.1, activeDur: 1.1, offset: 0.6 },
    { x: 9975, y: GROUND_Y, w: 44, period: 3.0, activeDur: 1.1, offset: 1.6 },
    { x: 12720, y: GROUND_Y, w: 46, period: 2.9, activeDur: 1.1, offset: 0.4 },
    { x: 14665, y: GROUND_Y, w: 46, period: 2.8, activeDur: 1.1, offset: 1.2 }
  ];

  // Checkpoints (5 evenly spaced respawn beacons!)
  const checkpoints = [
    { id: 1, x: 2825, y: GROUND_Y, label: "FALLOUT OVERPASS", activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: "IRON RAILYARD", activated: false },
    { id: 3, x: 9155, y: GROUND_Y, label: "SCRAPYARD FREIGHT LINE", activated: false },
    { id: 4, x: 12265, y: GROUND_Y, label: "REACTOR CORE", activated: false },
    { id: 5, x: 15095, y: GROUND_Y, label: "CRATER CITADEL", activated: false }
  ];

  // Escalating enemy squads across all 5 combat zones (before Mecha-Caliban!)
  const enemySpawns = [
    // Zone 1: Ground Zero Boulevard
    { type: "riot", x: 640, y: GROUND_Y, patrolMin: 560, patrolMax: 770 },
    { type: "spider", x: 855, y: GROUND_Y, patrolMin: 770, patrolMax: 925 },
    { type: "panther", x: 1325, y: GROUND_Y, patrolMin: 1245, patrolMax: 1455 },
    { type: "catTrooper", x: 1625, y: GROUND_Y, patrolMin: 1500, patrolMax: 1775 },
    { type: "spider", x: 2135, y: GROUND_Y, patrolMin: 2025, patrolMax: 2340 },
    { type: "drone", x: 2495, y: 295, patrolMin: 2330, patrolMax: 2650 },

    // Zone 2: Fallout Overpass
    { type: "spider", x: 3010, y: 525, patrolMin: 2930, patrolMax: 3125 },
    { type: "panther", x: 3270, y: 435, patrolMin: 3185, patrolMax: 3400 },
    { type: "drone", x: 3570, y: 255, patrolMin: 3420, patrolMax: 3740 },
    { type: "catTrooper", x: 4080, y: GROUND_Y, patrolMin: 3960, patrolMax: 4260 },
    { type: "spider", x: 4330, y: GROUND_Y, patrolMin: 4220, patrolMax: 4460 },
    { type: "panther", x: 4250, y: 350, patrolMin: 4155, patrolMax: 4390 },
    { type: "turret", x: 4545, y: 515 },
    { type: "spider", x: 4865, y: 515, patrolMin: 4808, patrolMax: 4980 },
    { type: "catTrooper", x: 5330, y: 495, patrolMin: 5285, patrolMax: 5450 },

    // Zone 3: Iron Railyard Approach (leads directly into Ratini's Scrap-Mech Arena!)
    { type: "riot", x: 5930, y: GROUND_Y, patrolMin: 5720, patrolMax: 6080 },
    { type: "drone", x: 6080, y: 265, patrolMin: 5860, patrolMax: 6320 },
    { type: "catTrooper", x: 6350, y: GROUND_Y, patrolMin: 6180, patrolMax: 6560 },
    { type: "spider", x: 6290, y: 445, patrolMin: 6170, patrolMax: 6410 },
    { type: "drone", x: 6810, y: 260, patrolMin: 6660, patrolMax: 7020 },
    { type: "panther", x: 7075, y: 415, patrolMin: 6980, patrolMax: 7180 },
    { type: "drone", x: 7360, y: 255, patrolMin: 7220, patrolMax: 7520 },

    // Zone 4: Scrapyard Freight Line (after defeating Ratini!)
    { type: "riot", x: 9690, y: GROUND_Y, patrolMin: 9520, patrolMax: 9920 },
    { type: "drone", x: 9840, y: 235, patrolMin: 9620, patrolMax: 10060 },
    { type: "catTrooper", x: 10020, y: GROUND_Y, patrolMin: 9840, patrolMax: 10260 },
    { type: "turret", x: 10170, y: 510 },
    { type: "spider", x: 10520, y: 505, patrolMin: 10435, patrolMax: 10620 },
    { type: "drone", x: 10810, y: 245, patrolMin: 10640, patrolMax: 11020 },
    { type: "panther", x: 11075, y: 320, patrolMin: 10990, patrolMax: 11165 },
    { type: "catTrooper", x: 11340, y: 445, patrolMin: 11250, patrolMax: 11440 },
    { type: "drone", x: 11650, y: 250, patrolMin: 11480, patrolMax: 11880 },
    { type: "spider", x: 11970, y: GROUND_Y, patrolMin: 11820, patrolMax: 12180 },

    // Zone 5: Reactor Core Approach (Syndicate elite gauntlet!)
    { type: "catTrooper", x: 12560, y: GROUND_Y, patrolMin: 12340, patrolMax: 12720 },
    { type: "drone", x: 12640, y: 245, patrolMin: 12420, patrolMax: 12880 },
    { type: "panther", x: 12600, y: 450, patrolMin: 12490, patrolMax: 12710 },
    { type: "spider", x: 12880, y: 340, patrolMin: 12780, patrolMax: 12985 },
    { type: "turret", x: 13040, y: 515 },
    { type: "drone", x: 13340, y: 245, patrolMin: 13180, patrolMax: 13560 },
    { type: "panther", x: 13595, y: 415, patrolMin: 13500, patrolMax: 13695 },
    { type: "drone", x: 13880, y: 195, patrolMin: 13720, patrolMax: 14060 },
    { type: "spider", x: 14125, y: 445, patrolMin: 14035, patrolMax: 14230 },
    { type: "catTrooper", x: 14540, y: GROUND_Y, patrolMin: 14340, patrolMax: 14740 },
    { type: "riot", x: 14820, y: GROUND_Y, patrolMin: 14660, patrolMax: 14960 },
    { type: "drone", x: 14750, y: 255, patrolMin: 14520, patrolMax: 14960 }
  ];

  // Atmospheric post-nuclear street props
  const props = [
    { type: "sign", x: 210, y: GROUND_Y, text: "FALLOUT 07" },
    { type: "barrel", x: 345, y: GROUND_Y },
    { type: "lamp", x: 545, y: GROUND_Y, tilt: 0.22 },
    { type: "barrel", x: 1105, y: GROUND_Y },
    { type: "lamp", x: 1745, y: GROUND_Y, tilt: -0.26 },
    { type: "sign", x: 2065, y: GROUND_Y, text: "RAD ZONE" },
    { type: "barrel", x: 2560, y: GROUND_Y },
    { type: "barrel", x: 3845, y: GROUND_Y },
    { type: "lamp", x: 4680, y: GROUND_Y, tilt: 0.28 },
    { type: "sign", x: 5560, y: GROUND_Y, text: "RAILYARD" },
    { type: "barrel", x: 5710, y: GROUND_Y },
    { type: "lamp", x: 6490, y: GROUND_Y, tilt: -0.24 },
    { type: "sign", x: 7580, y: GROUND_Y, text: "RATINI YARD" },
    { type: "barrel", x: 7670, y: GROUND_Y },
    { type: "barrel", x: 8850, y: GROUND_Y },
    { type: "sign", x: 9170, y: GROUND_Y, text: "FREIGHT LINE" },
    { type: "lamp", x: 10250, y: GROUND_Y, tilt: 0.22 },
    { type: "sign", x: 12310, y: GROUND_Y, text: "REACTOR 04" },
    { type: "barrel", x: 12890, y: GROUND_Y },
    { type: "lamp", x: 14360, y: GROUND_Y, tilt: -0.25 },
    { type: "sign", x: 15060, y: GROUND_Y, text: "MECHA CITADEL" },
    { type: "barrel", x: 15330, y: GROUND_Y },
    { type: "barrel", x: 16510, y: GROUND_Y }
  ];

  // Enterable full-height street-level buildings integrated directly into the 1.0x city block!
  const doors = [
    {
      id: "tavern",
      x: 1090,
      y: GROUND_Y,
      w: 245,
      h: 350,
      name: "THE RUSTY BEAK TRADER",
      sign: "TRADER & BAR",
      accent: "#ff9f2e"
    },
    {
      id: "supply",
      x: 2560,
      y: GROUND_Y,
      w: 245,
      h: 350,
      name: "METRO SUPPLY & TRADE",
      sign: "SUPPLY & TRADE",
      accent: "#5ceeff"
    },
    {
      id: "bunker",
      x: 3810,
      y: GROUND_Y,
      w: 255,
      h: 355,
      name: "BUNKER 07 SAFEHOUSE",
      sign: "BRICK SAFEHOUSE",
      accent: "#5ce06b"
    },
    {
      id: "outpost",
      x: 9220,
      y: GROUND_Y,
      w: 250,
      h: 352,
      name: "RAILYARD RESISTANCE POST",
      sign: "FREIGHT OUTPOST",
      accent: "#ffd166"
    }
  ];

  // Climbable industrial steel ladders connecting street level & elevated overpasses/girders!
  const ladders = [
    { x: 660, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 1230, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 2402, topY: 415, bottomY: GROUND_Y, w: 38 },
    { x: 3282, topY: 315, bottomY: 435, w: 38 },
    { x: 4168, topY: 350, bottomY: GROUND_Y, w: 38 },
    // Zone 3 Railyard & Ratini Arena ladders
    { x: 6182, topY: 445, bottomY: GROUND_Y, w: 38 },
    { x: 6412, topY: 325, bottomY: 445, w: 38 },
    { x: 7802, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 8672, topY: 455, bottomY: GROUND_Y, w: 38 },
    // Zone 4 Scrapyard Freight Line ladder
    { x: 9728, topY: 345, bottomY: GROUND_Y, w: 38 },
    // Zone 5 Reactor ladders
    { x: 12502, topY: 450, bottomY: GROUND_Y, w: 38 },
    { x: 12792, topY: 340, bottomY: 450, w: 38 },
    { x: 14808, topY: 460, bottomY: GROUND_Y, w: 38 },
    // Zone 6 Mecha-Caliban Boss Arena catwalk ladders!
    { x: 15438, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 16370, topY: 455, bottomY: GROUND_Y, w: 38 }
  ];

  return { platforms, crates, pickups, hazards, checkpoints, enemySpawns, props, doors, ladders };
}
