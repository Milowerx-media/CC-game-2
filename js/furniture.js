// v1.2: cars, buses, counters, benches and shelves that are PAINTED into the street art, made solid to stand on.
// Humans built this world and vanished, so everything is human-sized and our heroes climb all over it.
//
// Each entry is [left edge, right edge, height] measured on the painted strip itself:
// city strips are 2880 px wide, chapter strips are 1680 px wide, and y runs down from the top (street = 636).
// To add a perch: open the strip image at that width, read the numbers off, add one entry here. Nothing else to change.

const CITY = [
  [ // strip 0: radio station, gas station, supply & trade, cafe
    [402, 448, 463, "Pickup Hood"], [448, 516, 426, "Pickup Roof"], [520, 630, 463, "Pickup Bed"],
    [400, 640, 562, "Sandbags"],
    [1885, 1955, 520, "Truck Hood"], [1955, 2045, 474, "Truck Roof"], [2045, 2108, 519, "Truck Bed"],
    [2205, 2280, 556, "Patio Table"],
    [2528, 2560, 556, "Coupe Trunk"], [2560, 2652, 511, "Coupe Roof"], [2652, 2700, 566, "Coupe Hood"]
  ],
  [ // strip 1: coffee shop, supermarket, cinema, post office
    [312, 402, 514, "Cafe Table"], [402, 500, 512, "Cafe Table"], [645, 772, 509, "Old Stove"],
    [2075, 2235, 482, "Library Steps"]
  ],
  [ // strip 2: school, retirement home, hospital, police, fire station
    [62, 142, 458, "Mail Truck Roof"], [130, 178, 520, "Mail Truck Hood"],
    [1044, 1172, 578, "Sedan Roof"], [1060, 1208, 549, "Wagon Roof"],
    [1912, 1996, 548, "Police Hood"], [2002, 2094, 494, "Police Roof"],
    [2396, 2490, 444, "Fire Truck Cab"], [2490, 2628, 408, "Fire Truck Ladder"]
  ],
  [ // strip 3: stadium parking, warehouse, cemetery
    [112, 152, 515, "Wreck Hood"], [152, 236, 488, "Wreck Roof"], [8, 196, 573, "Barrier"],
    [662, 722, 503, "Wreck Trunk"], [722, 790, 482, "Wreck Roof"], [786, 928, 574, "Barrier"],
    [1172, 1320, 406, "Cargo Container"],
    [1634, 1664, 556, "Van Hood"], [1662, 1792, 480, "Van Roof"],
    [1845, 1890, 527, "Crate"]
  ]
];

const THEMES = {
  subway: [
    [[568, 652, 438, "Mine Cart"], [768, 832, 436, "Mine Cart"]],
    [[262, 312, 441, "Forklift Seat"], [285, 372, 371, "Forklift Roof"], [462, 536, 432, "Pallets"], [978, 1030, 430, "Forklift Seat"], [1008, 1096, 371, "Forklift Roof"], [1248, 1412, 453, "Oil Drums"], [500, 620, 502, "Pallet"]],
    [[640, 1035, 443, "Stone Bridge"]],
    [[108, 196, 444, "Gate Post"], [308, 390, 444, "Gate Post"], [690, 1000, 494, "Fountain Rim"], [1312, 1392, 444, "Gate Post"], [1528, 1612, 444, "Gate Post"]],
    [[295, 410, 330, "Shelf Top"], [640, 726, 330, "Shelf Top"], [942, 1092, 452, "Checkout Counter"], [1150, 1362, 453, "Checkout Counter"]]
  ],
  docks: [
    [[270, 328, 472, "Oil Drum"], [436, 545, 460, "Tire Stack"], [1062, 1200, 414, "Wreck Roof"], [1104, 1162, 458, "Tire Stack"]],
    [[45, 126, 436, "Gate Post"], [534, 596, 435, "Gate Post"], [718, 962, 453, "Fountain Rim"], [1084, 1150, 435, "Gate Post"], [1552, 1632, 435, "Gate Post"], [130, 532, 458, "Railing"], [1152, 1550, 458, "Railing"]],
    [[592, 650, 487, "Sedan Hood"], [640, 730, 451, "Sedan Roof"], [932, 1036, 451, "Sedan Roof"], [1000, 1064, 482, "Sedan Trunk"], [1232, 1390, 492, "Sandbags"]],
    [[972, 1086, 494, "Table"], [1150, 1240, 468, "Desk"], [1240, 1440, 462, "Judge's Bench"], [252, 672, 582, "Pew"], [1010, 1424, 580, "Pew"]],
    [[238, 528, 458, "Coffee Counter"], [650, 795, 460, "Coffee Counter"], [1010, 1132, 474, "Table"], [1305, 1410, 474, "Table"]]
  ],
  factory: [
    [[215, 362, 425, "Pallet Stack"], [600, 722, 468, "Tool Rack"], [545, 702, 512, "Pallet"], [918, 1068, 468, "Tool Rack"], [1166, 1560, 436, "Workbench"]],
    [[395, 518, 416, "Stone Wall"], [1166, 1284, 416, "Stone Wall"], [345, 384, 456, "Rail Post"], [1296, 1336, 456, "Rail Post"]],
    [[262, 312, 465, "Forklift Seat"], [285, 372, 389, "Forklift Roof"], [462, 536, 446, "Pallets"], [1008, 1096, 389, "Forklift Roof"], [978, 1030, 452, "Forklift Seat"], [1248, 1412, 466, "Oil Drums"]],
    [[142, 285, 452, "Pedestal"], [1432, 1540, 452, "Pedestal"], [400, 520, 342, "Upper Pedestal"], [1180, 1290, 342, "Upper Pedestal"]],
    [[458, 594, 438, "Desk"], [335, 460, 430, "Hospital Bed"], [932, 1036, 428, "Cabinet"], [1238, 1372, 432, "Hospital Bed"]]
  ],
  skyfortress: [
    [[140, 400, 449, "Control Console"], [962, 1088, 507, "Crate"], [992, 1062, 463, "Crate"], [1104, 1168, 480, "Crate"], [1180, 1300, 476, "Crate"]],
    [[190, 342, 486, "Park Bench"], [1084, 1246, 484, "Park Bench"], [286, 456, 350, "Swing Set"]],
    [[390, 534, 531, "Bench"], [545, 616, 516, "Planter"], [1062, 1132, 516, "Planter"], [1140, 1284, 531, "Bench"]],
    [[202, 770, 472, "Coffee Counter"], [946, 1012, 460, "Armchair"], [1228, 1398, 493, "Table"], [348, 510, 590, "Cafe Table"], [1044, 1196, 590, "Cafe Table"]],
    [[42, 756, 467, "Court Railing"], [924, 1640, 467, "Court Railing"], [700, 990, 384, "Judge's Bench"]]
  ],
  park: [
    [[232, 402, 455, "Park Bench"], [1020, 1390, 382, "Stone Bridge"], [536, 624, 418, "Park Bench"]],
    [[1036, 1118, 488, "Jeep Hood"], [1128, 1340, 412, "Jeep Roof Rack"], [400, 520, 520, "Boulder"]],
    [[148, 240, 366, "Shelf Top"], [402, 494, 366, "Shelf Top"], [644, 768, 366, "Shelf Top"], [866, 1152, 497, "Checkout Counter"]],
    [[568, 720, 508, "Mine Cart"], [1380, 1500, 406, "Rock Ledge"]],
    [[1050, 1450, 470, "Rope Bridge"]]
  ],
  citadel: [
    [[415, 704, 376, "Toy Shelf"], [1146, 1364, 458, "Toy Counter"], [1348, 1476, 498, "Crate"], [1034, 1160, 520, "Broken Table"]],
    [[215, 1500, 497, "Airship Deck"]],
    [[0, 220, 428, "Ambulance Roof"], [262, 332, 522, "Ambulance Hood"], [110, 290, 620, "Barrier"], [1424, 1540, 552, "Ambulance Hood"], [1545, 1680, 468, "Ambulance Roof"], [370, 484, 562, "Cabinet"]],
    [[1112, 1240, 482, "Bus Hood"], [1158, 1545, 396, "School Bus Roof"], [362, 486, 446, "Lockers"]],
    [[1256, 1430, 542, "Sedan Hood"], [1440, 1640, 488, "Sedan Roof"], [190, 256, 487, "Trash Can"], [752, 924, 464, "Ticket Booth"]]
  ]
};

// Slopes: planks and arches you can walk up and down. [strip, label, [[x, y], ...]] along the line the feet follow, on the 1680 px strip.
const RAMPS = {
  park: [
    [3, "Plank Bridge", [[822, 562], [1000, 560], [1040, 553], [1100, 545], [1150, 531], [1200, 511], [1240, 492], [1290, 461], [1330, 427], [1372, 410]]],
    [3, "Rope Bridge", [[826, 384], [945, 379], [1000, 388], [1050, 393], [1100, 391], [1150, 389], [1250, 394], [1372, 406], [1495, 406]]],
    [4, "Stone Arch", [[560, 596], [700, 560], [800, 527], [924, 498], [1049, 472]]]
  ]
};

export function buildRamps(theme, worldWidth) {
  const out = [];
  for (const [strip, label, pts] of RAMPS[theme] || []) for (let i = strip; i * 1540 < worldWidth; i += 5) {
    const ramp = pts.map(([x, y]) => [i * 1540 + x, y]); if (ramp[ramp.length - 1][0] > worldWidth - 60) continue;
    // y is far below the street, so everything that only knows flat platforms leaves it alone. The heroes read .ramp instead.
    out.push({ x: ramp[0][0], y: 9000, w: ramp[ramp.length - 1][0] - ramp[0][0], h: 1, type: "awning", oneWay: true, ramp, label });
  }
  return out;
}

export function buildFurniture(theme, worldWidth) {
  const strips = theme === "city" ? CITY : THEMES[theme];
  if (!strips) return [];
  const stride = theme === "city" ? 2610 : 1540;
  const out = [];
  for (let i = 0; i * stride < worldWidth; i++) {
    for (const [x0, x1, y, label] of strips[i % strips.length]) {
      if (i > 0 && theme !== "city" && x1 < 90) continue; // hidden under the previous strip's fade
      const x = i * stride + x0;
      if (x > worldWidth - 80) continue;
      out.push({ x, y, w: x1 - x0, h: 12, type: "awning", oneWay: true, furniture: true, label });
    }
  }
  return out;
}

// A few villains start up on the cars and counters, so the high ground has to be earned.
export function perchVillains(furniture, enemySpawns, pool, minX, maxX, every = 5) {
  let n = 0;
  furniture.forEach((f, i) => {
    if (f.w < 84 || f.x < minX || f.x + f.w > maxX || f.y < 380 || f.y > 540) return;
    if (i % every !== 2) return;
    const type = pool[n++ % pool.length];
    enemySpawns.push({ type, x: f.x + f.w * 0.5 - 32, y: f.y, patrolMin: f.x + 24, patrolMax: f.x + f.w - 24, perched: true });
  });
}
