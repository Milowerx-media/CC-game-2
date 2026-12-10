// Hand-crafted post-nuclear destroyed city level data across 3 continuous zones
// Opening stretch (0..1550px) is a relaxed combat-free warmup with crates, power-ups & health packs!

export const WORLD_WIDTH = 7200;
export const GROUND_Y = 590;
export const BOSS_TRIGGER_X = 6020;
export const ARENA_LEFT = 5780;
export const ARENA_RIGHT = 7060;

export const ZONES = [
  { startX: 0, name: "ZONE 1 // GROUND ZERO BOULEVARD", title: "GROUND ZERO BOULEVARD" },
  { startX: 2560, name: "ZONE 2 // FALLOUT OVERPASS", title: "FALLOUT OVERPASS" },
  { startX: 5620, name: "ZONE 3 // CRATER PLAZA", title: "CRATER PLAZA" }
];

export function createLevelData() {
  // Platforms: type = 'street' | 'overpass' | 'girder' | 'car' | 'bunker'
  const platforms = [
    // === ZONE 1: GROUND ZERO BOULEVARD ===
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

    // === ZONE 2: FALLOUT OVERPASS ===
    { x: 2920, y: 525, w: 220, h: 32, type: "overpass", oneWay: true },
    { x: 3175, y: 435, w: 235, h: 32, type: "overpass", oneWay: true },
    { x: 3260, y: 315, w: 195, h: 24, type: "girder", oneWay: true },
    { x: 3470, y: 495, w: 245, h: 32, type: "overpass", oneWay: true },

    // Ruined Subway Plaza
    { x: 3790, y: GROUND_Y, w: 940, h: 160, type: "street", oneWay: false },
    { x: 4035, y: GROUND_Y - 140, w: 305, h: 140, type: "car", color: "#4d6157", variant: "bothUpBlocks", oneWay: true },
    { x: 4145, y: 350, w: 255, h: 32, type: "overpass", oneWay: true },
    { x: 4475, y: 515, w: 140, h: 75, type: "bunker", oneWay: true },

    // Collapsed Blast Bridge
    { x: 4800, y: 515, w: 190, h: 30, type: "overpass", oneWay: true },
    { x: 5035, y: 425, w: 210, h: 26, type: "girder", oneWay: true },
    { x: 5285, y: 495, w: 175, h: 30, type: "overpass", oneWay: true },

    // Approach & Boss Crater Plaza
    { x: 5510, y: GROUND_Y, w: 1730, h: 160, type: "street", oneWay: false },
    { x: 5915, y: 455, w: 195, h: 28, type: "overpass", oneWay: true },
    { x: 6730, y: 455, w: 195, h: 28, type: "overpass", oneWay: true }
  ];

  // Destructible supply crates (punch OR shoot to pop out power-ups & health packs!)
  const crates = [
    { x: 245, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 755, y: 455 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 1140, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 1320, y: 455 - 46, w: 46, h: 46, loot: "mega" },
    { x: 2120, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 2470, y: 415 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 3020, y: 525 - 46, w: 46, h: 46, loot: "shield" },
    { x: 3580, y: 495 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 4240, y: 350 - 46, w: 46, h: 46, loot: "mega" },
    { x: 4635, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 5120, y: 425 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 5690, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 5745, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" }
  ];

  // Floating collectibles: Energy Cells, generous Health Packs (medkit), & Power-Ups (rapid, shield, mega)
  const pickups = [
    // Opening training runway power-ups & health packs!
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

    // Zone 2 Fallout Overpass
    { x: 3355, y: 262, kind: "mega" },
    { x: 3305, y: 262, kind: "medkit" },
    { x: 3405, y: 262, kind: "cell" },
    { x: 4185, y: 395, kind: "shield" },
    { x: 4295, y: 295, kind: "medkit" },
    { x: 4895, y: 455, kind: "rapid" },
    { x: 5370, y: 438, kind: "medkit" },

    // Boss Arena tactical ledges (health & power-up mid-fight!)
    { x: 6010, y: 398, kind: "medkit" },
    { x: 6825, y: 398, kind: "rapid" }
  ];

  // Timed radiation/fire vents
  const hazards = [
    { x: 1475, y: GROUND_Y, w: 42, period: 3.6, activeDur: 1.05, offset: 0.2 },
    { x: 4095, y: GROUND_Y, w: 42, period: 3.3, activeDur: 1.05, offset: 1.4 }
  ];

  // Checkpoints
  const checkpoints = [
    { id: 1, x: 2825, y: GROUND_Y, label: "FALLOUT OVERPASS", activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: "CRATER PLAZA", activated: false }
  ];

  // Well-paced enemy spawns — featuring ALL villains (Rat, Clockwork Insect, Red-Coat Cat & Shadow Cat!) right on the streets!
  const enemySpawns = [
    // Zone 1: Ground Zero Boulevard — meet every villain right on street level!
    { type: "riot", x: 640, y: GROUND_Y, patrolMin: 560, patrolMax: 770 },
    { type: "spider", x: 855, y: GROUND_Y, patrolMin: 770, patrolMax: 925 },
    { type: "panther", x: 1325, y: GROUND_Y, patrolMin: 1245, patrolMax: 1455 },
    { type: "catTrooper", x: 1625, y: GROUND_Y, patrolMin: 1500, patrolMax: 1775 },
    { type: "spider", x: 2135, y: GROUND_Y, patrolMin: 2025, patrolMax: 2340 },
    { type: "drone", x: 2495, y: 295, patrolMin: 2330, patrolMax: 2650 },

    // Zone 2: Fallout Overpass
    { type: "spider", x: 3010, y: 525, patrolMin: 2930, patrolMax: 3125 },
    { type: "panther", x: 3270, y: 435, patrolMin: 3185, patrolMax: 3400 },
    { type: "catTrooper", x: 4080, y: GROUND_Y, patrolMin: 3960, patrolMax: 4260 },
    { type: "spider", x: 4330, y: GROUND_Y, patrolMin: 4220, patrolMax: 4460 },
    { type: "panther", x: 4250, y: 350, patrolMin: 4155, patrolMax: 4390 },
    { type: "turret", x: 4545, y: 515 },
    { type: "spider", x: 4865, y: 515, patrolMin: 4808, patrolMax: 4980 },
    { type: "catTrooper", x: 5330, y: 495, patrolMin: 5285, patrolMax: 5450 }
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
    { type: "sign", x: 5560, y: GROUND_Y, text: "GROUND ZERO" },
    { type: "barrel", x: 5830, y: GROUND_Y },
    { type: "barrel", x: 6995, y: GROUND_Y }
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
    { x: 5938, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 6868, topY: 455, bottomY: GROUND_Y, w: 38 }
  ];

  return { platforms, crates, pickups, hazards, checkpoints, enemySpawns, props, doors, ladders };
}
