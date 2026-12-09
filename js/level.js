// Hand-crafted destroyed city level data across 3 continuous zones

export const WORLD_WIDTH = 7200;
export const GROUND_Y = 590;
export const BOSS_TRIGGER_X = 6020;
export const ARENA_LEFT = 5780;
export const ARENA_RIGHT = 7060;

export const ZONES = [
  { startX: 0, name: "ZONE 1 // SHATTERED BOULEVARD", title: "SHATTERED BOULEVARD" },
  { startX: 2560, name: "ZONE 2 // COLLAPSED OVERPASS", title: "COLLAPSED OVERPASS" },
  { startX: 5620, name: "ZONE 3 // ASH TOWER PLAZA", title: "ASH TOWER PLAZA" }
];

export function createLevelData() {
  // Platforms: type = 'street' | 'overpass' | 'girder' | 'car' | 'bunker'
  // oneWay = true lets player jump up from below onto elevated platforms
  const platforms = [
    // === ZONE 1: SHATTERED BOULEVARD ===
    { x: -80, y: GROUND_Y, w: 1020, h: 160, type: "street", oneWay: false },
    { x: 410, y: 534, w: 148, h: 56, type: "car", color: "#5e6a75", oneWay: true },

    // Gap 940..1085 (145px)
    { x: 1085, y: GROUND_Y, w: 710, h: 160, type: "street", oneWay: false },
    { x: 1210, y: 455, w: 265, h: 32, type: "overpass", oneWay: true },
    { x: 1565, y: 528, w: 165, h: 62, type: "car", color: "#78493c", oneWay: true },

    // Gap 1795..2010 (215px) with girder bridge
    { x: 1845, y: 498, w: 120, h: 24, type: "girder", oneWay: true },

    // Downtown block
    { x: 2010, y: GROUND_Y, w: 850, h: 160, type: "street", oneWay: false },
    { x: 2235, y: 515, w: 145, h: 75, type: "bunker", oneWay: true },
    { x: 2380, y: 415, w: 210, h: 30, type: "overpass", oneWay: true },

    // === ZONE 2: COLLAPSED OVERPASS ===
    // Wide ruined highway chasm (2860..3790) with multi-tier slabs
    { x: 2920, y: 525, w: 220, h: 32, type: "overpass", oneWay: true },
    { x: 3175, y: 435, w: 235, h: 32, type: "overpass", oneWay: true },
    { x: 3260, y: 315, w: 195, h: 24, type: "girder", oneWay: true },
    { x: 3470, y: 495, w: 245, h: 32, type: "overpass", oneWay: true },

    // Subway Plaza stretch
    { x: 3790, y: GROUND_Y, w: 940, h: 160, type: "street", oneWay: false },
    { x: 3930, y: 534, w: 152, h: 56, type: "car", color: "#4d6157", oneWay: true },
    { x: 4145, y: 448, w: 255, h: 32, type: "overpass", oneWay: true },
    { x: 4475, y: 515, w: 140, h: 75, type: "bunker", oneWay: true },

    // Collapsed bridge gauntlet (4730..5480)
    { x: 4800, y: 515, w: 190, h: 30, type: "overpass", oneWay: true },
    { x: 5035, y: 425, w: 210, h: 26, type: "girder", oneWay: true },
    { x: 5285, y: 495, w: 175, h: 30, type: "overpass", oneWay: true },

    // Approach & Boss Plaza
    { x: 5510, y: GROUND_Y, w: 1730, h: 160, type: "street", oneWay: false },
    // Arena tactical side ledges
    { x: 5915, y: 455, w: 195, h: 28, type: "overpass", oneWay: true },
    { x: 6730, y: 455, w: 195, h: 28, type: "overpass", oneWay: true }
  ];

  // Destructible supply crates (punch to smash!)
  const crates = [
    { x: 635, y: GROUND_Y - 46, w: 46, h: 46, loot: "cell" },
    { x: 685, y: GROUND_Y - 46, w: 46, h: 46, loot: "cell" },
    { x: 1320, y: 455 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 1705, y: GROUND_Y - 46, w: 46, h: 46, loot: "cell" },
    { x: 2470, y: 415 - 46, w: 46, h: 46, loot: "cell" },
    { x: 3020, y: 525 - 46, w: 46, h: 46, loot: "cell" },
    { x: 3580, y: 495 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 4240, y: 448 - 46, w: 46, h: 46, loot: "cell" },
    { x: 4635, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 5120, y: 425 - 46, w: 46, h: 46, loot: "cell" },
    { x: 5690, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" }
  ];

  // Floating collectibles (energy cells & medkits)
  const pickups = [
    { x: 484, y: 472, kind: "cell" },
    { x: 1012, y: 475, kind: "cell" },
    { x: 1265, y: 405, kind: "cell" },
    { x: 1395, y: 405, kind: "cell" },
    { x: 1905, y: 438, kind: "cell" },
    { x: 2425, y: 365, kind: "cell" },
    { x: 2525, y: 365, kind: "cell" },
    { x: 3355, y: 262, kind: "medkit" },
    { x: 3305, y: 262, kind: "cell" },
    { x: 3405, y: 262, kind: "cell" },
    { x: 4005, y: 472, kind: "cell" },
    { x: 4895, y: 455, kind: "cell" },
    { x: 5370, y: 438, kind: "cell" },
    { x: 6010, y: 398, kind: "cell" },
    { x: 6825, y: 398, kind: "cell" }
  ];

  // Timed fire vents / ruptured gas pipes
  const hazards = [
    { x: 1475, y: GROUND_Y, w: 42, period: 3.4, activeDur: 1.15, offset: 0.2 },
    { x: 4095, y: GROUND_Y, w: 42, period: 3.1, activeDur: 1.15, offset: 1.4 },
    { x: 4365, y: GROUND_Y, w: 42, period: 3.1, activeDur: 1.15, offset: 0.1 }
  ];

  // Checkpoints
  const checkpoints = [
    { id: 1, x: 2620, y: GROUND_Y, label: "COLLAPSED OVERPASS", activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: "ASH TOWER PLAZA", activated: false }
  ];

  // Enemy spawns — Rat Henchmen, Shadow Cat Assassins, Clockwork Spider-Beetles, Drones & Turrets
  const enemySpawns = [
    // Zone 1: Shattered Boulevard
    { type: "riot", x: 800, y: GROUND_Y, patrolMin: 690, patrolMax: 910 },
    { type: "spider", x: 1295, y: 455, patrolMin: 1215, patrolMax: 1465 },
    { type: "panther", x: 1620, y: GROUND_Y, patrolMin: 1490, patrolMax: 1770 },
    { type: "turret", x: 2308, y: 515 },
    { type: "spider", x: 2135, y: GROUND_Y, patrolMin: 2025, patrolMax: 2220 },
    { type: "drone", x: 2475, y: 290, patrolMin: 2310, patrolMax: 2640 },

    // Zone 2: Collapsed Overpass
    { type: "spider", x: 3000, y: 525, patrolMin: 2930, patrolMax: 3125 },
    { type: "panther", x: 3260, y: 435, patrolMin: 3185, patrolMax: 3400 },
    { type: "drone", x: 3590, y: 345, patrolMin: 3420, patrolMax: 3760 },
    { type: "riot", x: 4040, y: GROUND_Y, patrolMin: 3860, patrolMax: 4240 },
    { type: "panther", x: 4230, y: 448, patrolMin: 4155, patrolMax: 4390 },
    { type: "spider", x: 4360, y: GROUND_Y, patrolMin: 4250, patrolMax: 4465 },
    { type: "turret", x: 4545, y: 515 },
    { type: "spider", x: 4865, y: 515, patrolMin: 4808, patrolMax: 4980 },
    { type: "drone", x: 5140, y: 310, patrolMin: 4990, patrolMax: 5290 },
    { type: "panther", x: 5340, y: 495, patrolMin: 5290, patrolMax: 5450 }
  ];

  // Atmospheric props (fire barrels, streetlamps, ruined signs)
  const props = [
    { type: "sign", x: 220, y: GROUND_Y, text: "METRO 07" },
    { type: "barrel", x: 345, y: GROUND_Y },
    { type: "lamp", x: 585, y: GROUND_Y, tilt: 0.18 },
    { type: "barrel", x: 1140, y: GROUND_Y },
    { type: "lamp", x: 1745, y: GROUND_Y, tilt: -0.22 },
    { type: "sign", x: 2070, y: GROUND_Y, text: "DANGER" },
    { type: "barrel", x: 2560, y: GROUND_Y },
    { type: "barrel", x: 3845, y: GROUND_Y },
    { type: "lamp", x: 4680, y: GROUND_Y, tilt: 0.25 },
    { type: "sign", x: 5560, y: GROUND_Y, text: "ASH TOWER" },
    { type: "barrel", x: 5830, y: GROUND_Y },
    { type: "barrel", x: 6995, y: GROUND_Y }
  ];

  return { platforms, crates, pickups, hazards, checkpoints, enemySpawns, props };
}
