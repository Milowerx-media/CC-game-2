// Hand-crafted post-nuclear destroyed city campaign across 5 continuous zones (13,200px!)
// Zone 1: Ground Zero Boulevard -> Zone 2: Fallout Overpass -> Zone 3: Iron Railyard
// -> Zone 4: Reactor Core Approach -> Zone 5: Crater Citadel (Mecha-Caliban MK-IV Boss!)

export const WORLD_WIDTH = 13200;
export const GROUND_Y = 590;
export const BOSS_TRIGGER_X = 11920;
export const ARENA_LEFT = 11680;
export const ARENA_RIGHT = 12960;

export const ZONES = [
  { startX: 0, name: "ZONE 1 // GROUND ZERO BOULEVARD", title: "GROUND ZERO BOULEVARD" },
  { startX: 2560, name: "ZONE 2 // FALLOUT OVERPASS", title: "FALLOUT OVERPASS" },
  { startX: 5620, name: "ZONE 3 // IRON RAILYARD", title: "IRON RAILYARD" },
  { startX: 8600, name: "ZONE 4 // REACTOR CORE APPROACH", title: "REACTOR CORE APPROACH" },
  { startX: 11400, name: "ZONE 5 // CRATER CITADEL", title: "CRATER CITADEL" }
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

    // === ZONE 3: IRON RAILYARD (5510..8600) ===
    { x: 5510, y: GROUND_Y, w: 1080, h: 160, type: "street", oneWay: false },
    { x: 5790, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#6e4b3a", variant: "hoodUpBlocks", oneWay: true },
    { x: 6160, y: 445, w: 260, h: 30, type: "overpass", oneWay: true },
    { x: 6390, y: 325, w: 210, h: 24, type: "girder", oneWay: true },

    // Railyard Chasm & Steel Gantry Bridges
    { x: 6695, y: 505, w: 205, h: 28, type: "girder", oneWay: true },
    { x: 6970, y: 415, w: 220, h: 28, type: "girder", oneWay: true },
    { x: 7265, y: 500, w: 195, h: 30, type: "overpass", oneWay: true },

    // Scrapyard Freight Yard
    { x: 7520, y: GROUND_Y, w: 1040, h: 160, type: "street", oneWay: false },
    { x: 7690, y: 510, w: 155, h: 80, type: "bunker", oneWay: true },
    { x: 7930, y: GROUND_Y - 144, w: 300, h: 144, type: "car", color: "#4e5d6b", variant: "trunkUpNoRearWheel", oneWay: true },
    { x: 8020, y: 345, w: 250, h: 28, type: "overpass", oneWay: true },

    // === ZONE 4: REACTOR CORE APPROACH (8600..11400) ===
    { x: 8620, y: GROUND_Y, w: 920, h: 160, type: "street", oneWay: false },
    { x: 8880, y: 450, w: 240, h: 30, type: "overpass", oneWay: true },
    { x: 9170, y: 340, w: 225, h: 26, type: "girder", oneWay: true },
    { x: 9365, y: 515, w: 145, h: 75, type: "bunker", oneWay: true },

    // Reactor Cooling-Tower Catwalk Gauntlet
    { x: 9630, y: 510, w: 195, h: 28, type: "overpass", oneWay: true },
    { x: 9890, y: 415, w: 215, h: 26, type: "girder", oneWay: true },
    { x: 10160, y: 325, w: 205, h: 24, type: "girder", oneWay: true },
    { x: 10425, y: 445, w: 215, h: 30, type: "overpass", oneWay: true },

    // Syndicate Fortress Outer Gate & Armory Cache
    { x: 10700, y: GROUND_Y, w: 690, h: 160, type: "street", oneWay: false },
    { x: 10845, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#69413b", variant: "bothUpBlocks", oneWay: true },
    { x: 11185, y: 460, w: 185, h: 28, type: "overpass", oneWay: true },

    // === ZONE 5: CRATER CITADEL & MECHA-CALIBAN BOSS ARENA (11420..13200) ===
    { x: 11420, y: GROUND_Y, w: 1780, h: 160, type: "street", oneWay: false },
    { x: 11815, y: 455, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 12625, y: 455, w: 205, h: 28, type: "overpass", oneWay: true },
    { x: 12225, y: 340, w: 195, h: 24, type: "girder", oneWay: true }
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
    { x: 7745, y: 510 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 8140, y: 345 - 46, w: 46, h: 46, loot: "mega" },

    // Zone 4: Reactor Core Approach
    { x: 8740, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 9260, y: 340 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 9975, y: 415 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 10510, y: 445 - 46, w: 46, h: 46, loot: "mega" },

    // Zone 5 Pre-Boss Armory Cache (guaranteed full gear before Mecha-Caliban!)
    { x: 11545, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 11600, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" }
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

    // Zone 3: Iron Railyard
    { x: 6490, y: 270, kind: "rapid" },
    { x: 6795, y: 448, kind: "cell" },
    { x: 7360, y: 442, kind: "medkit" },
    { x: 8080, y: 290, kind: "cell" },
    { x: 8460, y: 525, kind: "shield" },

    // Zone 4: Reactor Core Approach
    { x: 8995, y: 392, kind: "medkit" },
    { x: 9725, y: 452, kind: "cell" },
    { x: 10260, y: 268, kind: "mega" },
    { x: 10995, y: 395, kind: "medkit" },
    { x: 11275, y: 405, kind: "rapid" },

    // Zone 5: Mecha-Caliban Boss Arena tactical ledges (health & power-up mid-fight!)
    { x: 11915, y: 398, kind: "medkit" },
    { x: 12322, y: 282, kind: "mega" },
    { x: 12725, y: 398, kind: "rapid" }
  ];

  // Timed radiation/fire vents
  const hazards = [
    { x: 1475, y: GROUND_Y, w: 42, period: 3.6, activeDur: 1.05, offset: 0.2 },
    { x: 4095, y: GROUND_Y, w: 42, period: 3.3, activeDur: 1.05, offset: 1.4 },
    { x: 6120, y: GROUND_Y, w: 44, period: 3.1, activeDur: 1.1, offset: 0.6 },
    { x: 8340, y: GROUND_Y, w: 44, period: 3.0, activeDur: 1.1, offset: 1.9 },
    { x: 9120, y: GROUND_Y, w: 46, period: 2.9, activeDur: 1.1, offset: 0.4 },
    { x: 11065, y: GROUND_Y, w: 46, period: 2.8, activeDur: 1.1, offset: 1.2 }
  ];

  // Checkpoints (4 evenly spaced respawn beacons!)
  const checkpoints = [
    { id: 1, x: 2825, y: GROUND_Y, label: "FALLOUT OVERPASS", activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: "IRON RAILYARD", activated: false },
    { id: 3, x: 8665, y: GROUND_Y, label: "REACTOR CORE", activated: false },
    { id: 4, x: 11495, y: GROUND_Y, label: "CRATER CITADEL", activated: false }
  ];

  // Rich escalating enemy roster across all 4 combat zones (with flying drones to test Shoot Up!)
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

    // Zone 3: Iron Railyard (flying robot patrols + heavy street squads!)
    { type: "riot", x: 5930, y: GROUND_Y, patrolMin: 5720, patrolMax: 6080 },
    { type: "drone", x: 6080, y: 265, patrolMin: 5860, patrolMax: 6320 },
    { type: "catTrooper", x: 6350, y: GROUND_Y, patrolMin: 6180, patrolMax: 6560 },
    { type: "spider", x: 6290, y: 445, patrolMin: 6170, patrolMax: 6410 },
    { type: "drone", x: 6810, y: 260, patrolMin: 6660, patrolMax: 7020 },
    { type: "panther", x: 7075, y: 415, patrolMin: 6980, patrolMax: 7180 },
    { type: "drone", x: 7360, y: 255, patrolMin: 7220, patrolMax: 7520 },
    { type: "riot", x: 7820, y: GROUND_Y, patrolMin: 7560, patrolMax: 7920 },
    { type: "catTrooper", x: 8160, y: GROUND_Y, patrolMin: 7960, patrolMax: 8340 },
    { type: "spider", x: 8420, y: GROUND_Y, patrolMin: 8280, patrolMax: 8530 },
    { type: "turret", x: 7770, y: 510 },

    // Zone 4: Reactor Core Approach (Syndicate elite gauntlet!)
    { type: "catTrooper", x: 8960, y: GROUND_Y, patrolMin: 8740, patrolMax: 9120 },
    { type: "drone", x: 9040, y: 245, patrolMin: 8820, patrolMax: 9280 },
    { type: "panther", x: 9000, y: 450, patrolMin: 8890, patrolMax: 9110 },
    { type: "spider", x: 9280, y: 340, patrolMin: 9180, patrolMax: 9385 },
    { type: "turret", x: 9440, y: 515 },
    { type: "drone", x: 9740, y: 245, patrolMin: 9580, patrolMax: 9960 },
    { type: "panther", x: 9995, y: 415, patrolMin: 9900, patrolMax: 10095 },
    { type: "drone", x: 10280, y: 195, patrolMin: 10120, patrolMax: 10460 },
    { type: "spider", x: 10525, y: 445, patrolMin: 10435, patrolMax: 10630 },
    { type: "catTrooper", x: 10940, y: GROUND_Y, patrolMin: 10740, patrolMax: 11140 },
    { type: "riot", x: 11220, y: GROUND_Y, patrolMin: 11060, patrolMax: 11360 },
    { type: "drone", x: 11150, y: 255, patrolMin: 10920, patrolMax: 11360 }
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
    { type: "barrel", x: 7580, y: GROUND_Y },
    { type: "lamp", x: 8490, y: GROUND_Y, tilt: 0.22 },
    { type: "sign", x: 8710, y: GROUND_Y, text: "REACTOR 04" },
    { type: "barrel", x: 9290, y: GROUND_Y },
    { type: "lamp", x: 10760, y: GROUND_Y, tilt: -0.25 },
    { type: "sign", x: 11460, y: GROUND_Y, text: "MECHA CITADEL" },
    { type: "barrel", x: 11730, y: GROUND_Y },
    { type: "barrel", x: 12910, y: GROUND_Y }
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
    }
  ];

  // Climbable industrial steel ladders connecting street level & elevated overpasses/girders!
  const ladders = [
    { x: 660, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 1230, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 2402, topY: 415, bottomY: GROUND_Y, w: 38 },
    { x: 3282, topY: 315, bottomY: 435, w: 38 },
    { x: 4168, topY: 350, bottomY: GROUND_Y, w: 38 },
    // Zone 3 Railyard ladders
    { x: 6182, topY: 445, bottomY: GROUND_Y, w: 38 },
    { x: 6412, topY: 325, bottomY: 445, w: 38 },
    { x: 8042, topY: 345, bottomY: GROUND_Y, w: 38 },
    // Zone 4 Reactor ladders
    { x: 8902, topY: 450, bottomY: GROUND_Y, w: 38 },
    { x: 9192, topY: 340, bottomY: 450, w: 38 },
    { x: 11208, topY: 460, bottomY: GROUND_Y, w: 38 },
    // Zone 5 Mecha-Caliban Boss Arena catwalk ladders!
    { x: 11838, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 12770, topY: 455, bottomY: GROUND_Y, w: 38 }
  ];

  return { platforms, crates, pickups, hazards, checkpoints, enemySpawns, props, doors, ladders };
}
