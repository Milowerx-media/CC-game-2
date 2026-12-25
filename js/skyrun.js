// LEVEL 8: SKYLINE CHASE. A side-scrolling hover bike run over the ruined rooftops of Ellay.
//
// The bike moves in three directions:
//   x   = forward / back on screen
//   alt = up / down (height above the rooftops)
//   z   = depth: 0 is close to the camera, 1 is far away. This is how you slip past towers.
// Everything (riders, villains, bullets, buildings) has the same three numbers, so a hit only counts
// when all three line up. project() turns them into a spot and a size on screen.

import { sound } from "./audio.js?v=164";
import { HERO_SIZE } from "./entities.js?v=164";
import { flapRider, talkOpen } from "./beaks.js?v=164";

const W = 1280, H = 720;
const ALT_MIN = 26, ALT_MAX = 400;
export const SKY_LENGTH = 44000;
const CHECKPOINTS = [0, 7500, 14500, 22000, 29500, 37000, SKY_LENGTH];
const SECTION_NAMES = ["ROOFTOP ROW", "CINEMA ROW", "TOWER DISTRICT", "WATER TANK ALLEY", "THE BROKEN FREEWAY", "LAST EXIT", "CALIBAN'S AIRSPACE"];
const BOSS_SECTION = CHECKPOINTS.length - 1;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function project(x, alt, z) {
  // Far away is only a little smaller, so you can always see who you are.
  const s = 1.06 - 0.24 * z;
  return { x: 640 + (x - 640) * s, y: 668 - 124 * z - alt * s, s };
}

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- art
const ART = {};
let artAsked = false;
function loadArt() {
  if (artAsked) return;
  artAsked = true;
  const names = ["bank", "cinema", "library", "school", "hospital", "police", "radio", "factory", "warehouse", "tower1", "tower2", "tower3", "bikes", "fire", "jetpack",
    "bg_sky", "bg_far", "bg_mid", "bg_roofs", "cloud_warm", "cloud_lavender", "cloud_wisp", "ob_water", "ob_board", "ob_stack", "ob_steeple", "boom",
    "ride_cockatoo", "ride_petra", "ride_socrates", "ride_betto", "turn_cockatoo", "turn_petra", "turn_socrates", "turn_betto",
    "v_ratini", "v_blade", "v_gator", "v_fang", "v_ratchet", "v_grizz", "v_tortoise", "v_lynx"];
  for (const n of names) {
    const img = new Image();
    img.src = `assets/sky/${n}.webp?v=164`;
    ART[n] = img;
  }
}
const ok = (img) => img && img.complete && img.naturalWidth > 0;

const hazeCache = new Map();
function hazed(name, color, amount) {
  const img = ART[name];
  if (!ok(img)) return null;
  const key = `${name}|${color}|${amount}`;
  let c = hazeCache.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = amount;
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    hazeCache.set(key, c);
  }
  return c;
}

// Backgrounds: four painted strips (sky, far city, near city, rooftops) that tile left to right, with puffy clouds between them.
// Each flight's light is painted into its own copies once, at the start, so the picture costs four draws a frame.
const LAYERS = [["bg_sky", 0.03, 0, 0.8], ["bg_far", 0.1, -5, 0.75], ["bg_mid", 0.3, 15, 0.7], ["bg_roofs", 0.72, 26, 0.6]]; // art, scroll speed, y, how much of the tint it takes
const tinted = { key: null, imgs: [] };
function layerArt(tint) {
  if (LAYERS.some(([n]) => !ok(ART[n]))) return null;
  const key = tint || "plain";
  if (tinted.key !== key) {
    tinted.key = key;
    tinted.imgs = LAYERS.map(([n, , , amt], i) => {
      const img = ART[n];
      if (!tint) return img;
      const c = tinted.imgs[i] && tinted.imgs[i].getContext ? tinted.imgs[i] : document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = amt; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
      g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.drawImage(img, 0, 0);
      return c;
    });
  }
  return tinted.imgs;
}
function strip(ctx, img, scroll, y) {
  const w = 2560, x0 = -(((scroll % w) + w) % w);
  for (let x = x0; x < W; x += w) ctx.drawImage(img, x, y, w + 1, H);
}
// Clouds drift between the layers. [art, scroll speed, drift, y, width, alpha, spacing]
const CLOUDS = [
  [["cloud_lavender", 0.06, 6, 96, 520, 0.8, 640], ["cloud_warm", 0.075, 8, 190, 430, 0.75, 780]],
  [["cloud_warm", 0.17, 10, 250, 460, 0.6, 700]],
  [["cloud_lavender", 0.45, 14, 330, 560, 0.5, 820], ["cloud_wisp", 0.5, 12, 420, 520, 0.45, 760]],
  [["cloud_wisp", 1.35, 30, 40, 760, 0.2, 1500], ["cloud_warm", 1.5, 26, 560, 700, 0.18, 1700]]
];
function clouds(ctx, plane, dist, time, more = 0) {
  for (const [n, par, drift, y, w, a, gap] of CLOUDS[plane]) {
    if (!ok(ART[n])) continue;
    const step = gap * (1 - more * 0.35), count = Math.ceil((W + w) / step) + 1, span = count * step, h = w * 0.4;
    ctx.globalAlpha = Math.min(1, a * (1 + more * 0.5));
    for (let i = 0; i < count; i++) {
      const x = (((i * step + (i * 173 % 7) * 31 - dist * par - time * drift) % span) + span) % span - w;
      if (x < W) ctx.drawImage(ART[n], x, y + (i * 57 % 5) * 17, w, h);
    }
  }
  ctx.globalAlpha = 1;
}

// Glowing bolts, drawn once and reused. (Canvas shadows every frame are what made shooting stutter.)
const bolts = new Map();
function bolt(color, good) {
  const key = color + good;
  let c = bolts.get(key);
  if (!c) {
    c = document.createElement("canvas"); c.width = 160; c.height = 64;
    const g = c.getContext("2d"), len = good ? 34 : 10;
    g.translate(80, 32); g.shadowColor = color; g.shadowBlur = 16; g.fillStyle = color;
    g.beginPath(); g.ellipse(0, 0, (len + 3) * 1.6, (good ? 5 : 9) * 1.6, 0, 0, 7); g.fill();
    g.shadowBlur = 0; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, len * 0.96, good ? 3.5 : 7.2, 0, 0, 7); g.fill();
    bolts.set(key, c);
  }
  return c;
}

// The owner's thruster fire: 8 frames, nozzle on the left edge. Loops for cruising, boosting and braking.
const FIRE = { w: 300, h: 150, cruise: [1, 2, 6, 5], boost: [3, 4, 3, 2], brake: [7, 0, 7, 6] };
function drawFire(ctx, mood, t, len) {
  if (!ok(ART.fire)) return;
  const f = FIRE[mood][Math.floor(t * 15) % 4];
  ctx.drawImage(ART.fire, f * FIRE.w, 0, FIRE.w, FIRE.h, 0, -len * 0.25, len, len * 0.5);
}

// ---------------------------------------------------------------- course
const LANES = [0.1, 0.5, 0.9];
const BUILDINGS = ["bank", "cinema", "library", "school", "hospital", "police", "warehouse", "factory", "radio"];

function courseKit(seed) {
  const r = seeded(seed);
  const obs = [], foes = [], gifts = [];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const building = (d, lane, w = 300 + r() * 90) => obs.push({ kind: "building", art: pick(BUILDINGS), d, z: LANES[lane], dz: 0.17, w });
  // Skyscrapers are taller than the bikes can fly. The only way past is in front or behind.
  let ns = 0;
  const scraper = (d, lane, w = 270 + r() * 60) => obs.push({ kind: "scraper", art: `tower${(ns++ % 3) + 1}`, flip: r() < 0.5, d, z: LANES[lane], dz: 0.2, w, h0: 0, h1: 590 + r() * 120 });
  const tower = (d, lane) => obs.push({ kind: "prop", art: "ob_steeple", d, z: LANES[lane], dz: 0.13, w: 120, h0: 0, h1: 520 });
  const stack = (d, lane) => obs.push({ kind: "prop", art: "ob_stack", d, z: LANES[lane], dz: 0.16, w: 250, h0: 0, h1: 300, mix: 1 });
  const pole = (d, lane) => obs.push({ kind: "pole", d, z: LANES[lane], dz: 0.08, w: 16, h0: 0, h1: 330 + r() * 90 });
  const water = (d, lane) => obs.push({ kind: "prop", art: "ob_water", d, z: LANES[lane], dz: 0.15, w: 150, h0: 0, h1: 340 });
  const board = (d, lane) => obs.push({ kind: "prop", art: "ob_board", d, z: LANES[lane], dz: 0.12, w: 250, h0: 0, h1: 330 });
  const freeway = (d) => obs.push({ kind: "freeway", d, z: 0.5, dz: 0.7, w: 210, h0: 262, h1: 338 });
  const lowWall = (d) => LANES.forEach((z) => obs.push({ kind: "building", art: pick(["school", "police", "warehouse", "library"]), d, z, dz: 0.2, w: 330, top: 176 }));
  const trail = (d, lane, alt, n = 5) => { for (let i = 0; i < n; i++) gifts.push({ kind: "vial", d: d + i * 95, z: LANES[lane], alt }); };
  const foe = (kind, d, lane, alt) => foes.push({ kind, d, z: LANES[lane], alt });
  const other = (...taken) => pick([0, 1, 2].filter((l) => !taken.includes(l)));
  const done = () => {
    const byD = (a, b) => a.d - b.d;
    for (const o of obs) if (o.kind === "building") o.h0 = 0;
    return { obs: obs.sort(byD), foes: foes.sort(byD), gifts: gifts.sort(byD) };
  };
  return { r, gifts, pick, building, scraper, tower, stack, pole, water, board, freeway, lowWall, trail, foe, other, done };
}

function buildCourse() {
  const { r, gifts, pick, building, scraper, tower, pole, water, board, stack, freeway, lowWall, trail, foe, other, done } = courseKit(20261224);

  const swap = { pole: stack }; // the first stretch uses the painted chimneys too
  // Section 1: one thing at a time, so the depth controls make sense before they matter.
  let d = 2300, n = 0;
  while (d < 13600) {
    const m = n++, lane = m < 2 ? 1 : Math.floor(r() * 3), roll = r();
    if (m < 2 || m % 2 === 0) scraper(d, lane); else if (roll < 0.3) building(d, lane); else if (roll < 0.6) swap.pole(d, lane); else water(d, lane);
    trail(d - 150, lane === 1 ? (m % 2 ? 0 : 2) : other(lane), 110 + r() * 150);
    if (d > 3600) foe(pick(["pigeon", "grease"]), d + 480, Math.floor(r() * 3), 90 + r() * 220);
    if (m === 5 || m === 9) foe("ferret", d + 620, 1, 150);
    d += 1080 - Math.min(260, d * 0.018);
  }
  // Section 2: street canyons between skyscrapers, and rooflines to climb over.
  d = 15600; n = 0;
  while (d < 28400) {
    const open = Math.floor(r() * 3), m = n++ % 5, shut = [0, 1, 2].filter((l) => l !== open);
    if (m === 3) { lowWall(d); trail(d - 120, 1, 270, 4); }
    else if (m === 4) { scraper(d - 160, 1); scraper(d + 470, n % 2 ? 0 : 2); trail(d - 300, n % 2 ? 2 : 0, 150, 7); }
    else {
      shut.forEach((l, i) => (i ? (m === 1 ? tower : m === 2 ? water : building)(d + 110, l) : scraper(d, l)));
      trail(d - 150, open, 110 + r() * 180);
    }
    foe(pick(["pigeon", "wolf", "tomcat", "tire"]), d + 420, Math.floor(r() * 3), 80 + r() * 230);
    if (n % 3 === 0) foe("grease", d + 640, Math.floor(r() * 3), 130 + r() * 180);
    if (n % 4 === 2) foe("ferret", d + 560, Math.floor(r() * 3), 120 + r() * 120);
    d += 1000;
  }
  // Section 3: the collapsed freeway. Duck under it, then weave.
  d = 30600; n = 0;
  while (d < SKY_LENGTH - 1500) {
    const open = Math.floor(r() * 3), m = n++ % 4, shut = [0, 1, 2].filter((l) => l !== open);
    if (m === 0) { freeway(d); trail(d - 180, 1, 90); }
    else if (m === 2) { scraper(d - 180, 1); scraper(d + 430, n % 3 ? 2 : 0); trail(d - 320, n % 3 ? 0 : 2, 160, 7); }
    else {
      shut.forEach((l, i) => (i === m % 2 ? scraper(d + i * 90, l) : m === 3 ? board(d, l) : building(d, l, 290)));
      trail(d - 150, open, 110 + r() * 180);
    }
    foe(pick(["tire", "tomcat", "wolf"]), d + 380, Math.floor(r() * 3), 80 + r() * 220);
    foe(pick(["pigeon", "grease"]), d + 620, Math.floor(r() * 3), 110 + r() * 220);
    if (n % 3 === 1) foe("ferret", d + 540, Math.floor(r() * 3), 120 + r() * 140);
    d += 960;
  }
  for (const [at, kind] of [[9000, "medkit"], [15200, "rapid"], [19000, "medkit"], [22400, "rapid"], [25600, "medkit"], [27600, "shield"], [30200, "rapid"], [33800, "medkit"], [37400, "medkit"], [41000, "shield"], [SKY_LENGTH - 700, "medkit"], [SKY_LENGTH - 500, "rapid"]]) {
    gifts.push({ kind, d: at, z: 0.5, alt: 210 });
  }
  [["ratini", 11800], ["gator", 18200], ["ratchet", 24600], ["fang", 31800], ["grizz", 35400], ["lynx", 39200]].forEach(([k, at], i) => foe(k, at, i % 3, 150)); // the whole Syndicate turns out
  return done();
}

// ---------------------------------------------------------------- flights between levels
// After a level is cleared the squad rides to the next one. Key = number of the level they are flying to.
//   length: how far (about 480 a second)   gap: distance between obstacles   mix: what stands in the way
//   gang: who attacks   tint: color wash over the whole picture   line: what somebody says on the radio
export const FLIGHTS = {
  2: { length: 17500, gap: 1250, boss: "ratini", mix: ["scraper", "water", "board", "stack"], gang: ["pigeon", "grease"], foes: 0.6, chase: 0, tint: "#ffe2c4", rain: 0, haze: 0,
       who: "socrates", line: "Found these hover bikes in a human garage. Been sitting there since before anybody's great-grandmother hatched. They still run!" },
  3: { length: 18500, gap: 1120, boss: "gator", mix: ["scraper", "water", "tower", "freeway", "board"], gang: ["pigeon", "tomcat", "grease"], foes: 0.8, chase: 1, tint: "#6f86c8", rain: 1, haze: 0.2,
       who: "petra", line: "Storm over the harbor. Stay off the water towers, and don't fly under anything you can't see the end of." },
  4: { length: 19500, gap: 1060, boss: "fang", mix: ["stack", "scraper", "water", "canyon", "tower"], gang: ["tire", "grease", "pigeon"], foes: 0.9, chase: 1, tint: "#e2a45c", rain: 0, haze: 0.45,
       who: "betto", line: "Is that smoke or clouds? Never mind. I already breathed it." },
  5: { length: 20500, gap: 1500, boss: "ratchet", mix: ["scraper", "tower", "stack"], gang: ["wolf", "tomcat", "pigeon", "tire"], foes: 1.8, chase: 2, tint: "#c79ad6", rain: 0, haze: 0.7,
       who: "cockatoo", line: "There it is. Caliban's Sky-Fortress. He knows we're coming, so let's not keep him waiting." },
  6: { length: 20500, gap: 1020, boss: "grizz", mix: ["scraper", "lowWall", "canyon", "board", "water"], gang: ["wolf", "tomcat", "grease"], foes: 1, chase: 2, tint: "#a9cf98", rain: 0, haze: 0.35,
       who: "petra", line: "His escape pod left a trail right over the park. And something down there just roared." },
  7: { length: 22000, gap: 960, boss: "tortoise", mix: ["canyon", "stack", "freeway", "gate", "tower"], gang: ["tire", "wolf", "tomcat", "pigeon"], foes: 1.2, chase: 3, tint: "#ff9d78", rain: 0, haze: 0.1,
       who: "socrates", line: "City Hall, dead ahead. He's thrown every jetpack he's got left at us. Good. Saves us looking for 'em." }
};

function buildFlightCourse(num) {
  const f = FLIGHTS[num], k = courseKit(9000 + num * 77), { r, pick, scraper, trail, foe } = k;
  const end = f.length - 1500;
  let n = 0;
  for (let d = 2000; d < end; d += f.gap, n++) {
    const what = f.mix[n % f.mix.length], lane = n === 0 ? 1 : Math.floor(r() * 3), free = lane === 1 ? pick([0, 2]) : k.other(lane);
    if (what === "canyon") { scraper(d - 120, 1); scraper(d + 500, free); trail(d - 260, 2 - free, 150, 7); d += 260; }
    else if (what === "gate") { [0, 1, 2].filter((l) => l !== lane).forEach((l, i) => scraper(d + i * 110, l)); trail(d - 150, lane, 130 + r() * 150); }
    else if (what === "freeway") { k.freeway(d); trail(d - 180, 1, 90); }
    else if (what === "lowWall") { k.lowWall(d); trail(d - 120, 1, 270, 4); }
    else { k[what](d, lane); trail(d - 150, free, 110 + r() * 170); }
    let want = f.foes + r() * 0.6 - 0.3;
    for (let q = 0; want > 0.35 && (n > 0 || num > 2); q++, want--) foe(pick(f.gang), d + 430 + q * 260, Math.floor(r() * 3), 80 + r() * 230);
  }
  for (let c = 0; c < f.chase; c++) foe("ferret", (end * (c + 1)) / (f.chase + 1) + 300, Math.floor(r() * 3), 130 + r() * 110);
  foe(f.boss, f.length * 0.62, 1, 150); // somebody you know, back for more
  k.gifts.push({ kind: "rapid", d: f.length * 0.3, z: 0.5, alt: 210 }, { kind: "medkit", d: f.length * 0.52, z: 0.5, alt: 210 }, { kind: "shield", d: f.length * 0.76, z: 0.5, alt: 210 });
  return k.done();
}

// What kind of ride this is. Level 8 has seven stretches and a boss; a flight has a halfway mark and an arrival.
const LEVEL8 = { flight: 0, length: SKY_LENGTH, stops: CHECKPOINTS, names: SECTION_NAMES, boss: BOSS_SECTION, look: { tint: null, rain: 0, haze: 0 } };
function flightPlan(num) {
  const f = FLIGHTS[num];
  return { flight: num, length: f.length, stops: [0, f.length * 0.5], names: ["", "HALFWAY THERE"], boss: -1, look: f, who: f.who, line: f.line };
}

// Everybody up here wears a jetpack. drift = flies past, hold = hangs back and shoots, chase = comes from behind.
const FOES = {
  pigeon: { sheet: "henchPigeon", hp: 1, score: 200, speed: 200, fire: 2.0, wave: 58 },
  grease: { sheet: "henchGrease", hp: 1, score: 175, speed: 150, fire: 2.3, wave: 26 },
  wolf:   { sheet: "henchWolf", hp: 2, score: 300, speed: 430, fire: 0, wave: 12, ram: true },
  tomcat: { sheet: "henchTomcat", hp: 2, score: 320, hold: 960, fire: 1.5 },
  tire:   { sheet: "henchTire", hp: 4, score: 450, hold: 900, fire: 2.1, spread: true, size: 1.15 },
  ferret: { sheet: "henchFerret", hp: 2, score: 380, chase: 96, fire: 1.6 },
  // The big names ride hover disks. `tall` = height on screen. They take a beating and hang around until you win.
  ratini:   { art: "v_ratini", name: "RATINI", hp: 14, score: 1500, hold: 930, fire: 1.5, tall: 176, blade: true },
  gator:    { art: "v_gator", name: "SLUDGE GATOR", hp: 15, score: 1500, hold: 940, fire: 1.7, tall: 160, spread: true },
  fang:     { art: "v_fang", name: "GENERAL FANG", hp: 15, score: 1500, hold: 930, fire: 1.05, tall: 164 },
  ratchet:  { art: "v_ratchet", name: "LORD RATCHET", hp: 18, score: 1500, hold: 940, fire: 1.6, tall: 178, spread: true },
  grizz:    { art: "v_grizz", name: "OVERLORD GRIZZ", hp: 18, score: 1500, hold: 930, fire: 1.3, tall: 170 },
  tortoise: { art: "v_tortoise", name: "MORTAR-BACK TORTOISE", hp: 20, score: 1500, hold: 950, fire: 1.5, tall: 162, spread: true },
  lynx:     { art: "v_lynx", name: "RIOT-SHIELD LYNX", hp: 18, score: 1500, hold: 930, fire: 1.2, tall: 164 }
};
const FOE_SCALE = 0.52;

// The owner's bike art: one cell per rider, top row faces right, bottom row faces left.
// Spots are fractions of the cell, measured on the picture.
const BIKE = { col: { cockatoo: 0, petra: 1, socrates: 2, betto: 3 }, cw: 560, ch: 372, w: 250, right: { tail: 0.118, nose: 0.955 }, left: { tail: 0.864, nose: 0.028 }, tailY: 0.805, noseY: 0.72 };
BIKE.h = BIKE.w * BIKE.ch / BIKE.cw;
const TURN = { cw: 330, ch: 400, k: { cockatoo: 0.626, petra: 0.597, socrates: 0.633, betto: 0.618 } }; // turn_*.webp: three views, and the size that matches the side view
const NOSE_X = 112, NOSE_ALT = BIKE.h * (1 - BIKE.noseY) - 3;
const BODY = { half: 62, low: 0, high: 72, mid: 46 }; // what can get hit: the machine, not the feathers

export class SkyRun {
  constructor(env) {
    loadArt();
    this.env = env; // { state, fx, assets, hooks }
    this.courses = {};
    this.reset(0);
  }

  // flight = number of the level to fly to, or 0 for Level 8 itself
  reset(dist, flight = 0) {
    const plan = this.plan = flight ? flightPlan(flight) : LEVEL8;
    this.course = this.courses[flight] || (this.courses[flight] = flight ? buildFlightCourse(flight) : buildCourse());
    let cp = 0;
    plan.stops.forEach((c, i) => { if (dist >= c) cp = i; });
    this.section = cp;
    this.dist = plan.stops[cp];
    this.won = false;
    this.t = 0;
    this.speed = 300;
    this.obs = []; this.foes = []; this.gifts = []; this.shots = []; this.booms = [];
    const skip = (list) => { const i = list.findIndex((o) => o.d > this.dist + 900); return i < 0 ? list.length : i; };
    this.iO = Math.max(0, skip(this.course.obs)); if (cp === plan.boss) this.iO = this.course.obs.length;
    this.iF = Math.max(0, skip(this.course.foes)); if (cp === plan.boss) this.iF = this.course.foes.length;
    this.iG = Math.max(0, skip(this.course.gifts)); if (cp === plan.boss) this.iG = this.course.gifts.length;
    this.riders = [];
    this.boss = null;
    this.done = false;
    this.outro = 0;
    this.hintT = cp === 0 && (!flight || flight === 2) ? 10 : 0; // teach the controls on the first ride
    this.radioT = plan.line && cp === 0 ? 7.5 : 0;
    if (!flight) this.env.hooks.zone(plan.names[cp]);
    this.syncRiders();
    if (cp === plan.boss) this.startBoss();
  }

  syncRiders() {
    const { state } = this.env;
    [state.player, state.player2].forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      const r = this.riders[i];
      if (!r) this.riders[i] = { p, x: 340 - i * 60, alt: 170 + i * 60, z: i ? 0.1 : 0.4, face: 1, turn: 1, back: 0, vx: 0, va: 0, vz: 0, down: 0, cd: 0, flash: 0 };
      else r.p = p;
    });
  }

  // Developer mode: jump to just before the next checkpoint so it triggers normally.
  devNextSection() {
    const next = this.plan.stops[this.section + 1];
    if (next === undefined) { if (this.plan.flight) this.dist = this.plan.length; return; }
    this.dist = Math.max(this.dist, next - 200);
    this.obs = []; this.foes = []; this.shots = [];
    const skip = (list) => { const i = list.findIndex((o) => o.d > next + 700); return i < 0 ? list.length : i; };
    this.iO = Math.max(this.iO, skip(this.course.obs)); this.iF = Math.max(this.iF, skip(this.course.foes)); this.iG = Math.max(this.iG, skip(this.course.gifts));
  }

  // End of a flight: the coast is clear, everybody guns it off the right side of the screen.
  arrive() {
    if (this.done) return;
    this.done = true; this.outro = 2.1; this.shots = []; this.foes = [];
    this.obs = this.obs.filter((o) => o.x < 900);
    this.riders.forEach((r) => { if (r.down > 0) { r.down = 0; r.x = 240; r.alt = 200; } r.p.hp = Math.max(1, r.p.hp); r.p.invulnTimer = 0; r.face = 1; r.back = 0; });
    this.env.hooks.arriving(this.plan.flight);
  }

  upRiders() { return this.riders.filter((r) => r.down <= 0); }

  nearestRider(e) {
    let best = null, bd = 1e9;
    for (const r of this.upRiders()) {
      const d = Math.abs(r.x - e.x) + Math.abs(r.alt - e.alt) + Math.abs(r.z - e.z) * 300;
      if (d < bd) { bd = d; best = r; }
    }
    return best;
  }

  hurt(r, dir = -1) {
    const { fx, hooks } = this.env;
    if (r.down > 0 || this.done) return false;
    const at = project(r.x, r.alt, r.z);
    r.p.x = at.x - r.p.w * 0.5; r.p.y = at.y - r.p.h;
    const hit = r.p.takeDamage(1, dir, fx);
    if (hit) {
      r.flash = 0.25;
      hooks.rumble(0.5, 0.5, 160);
      hooks.hp();
      if (r === this.riders[0]) hooks.quip("hurt");
    }
    return hit;
  }

  shoot(r) {
    const p = r.p;
    if (r.cd > 0 || r.down > 0) return;
    const rapid = p.rapidTimer > 0;
    r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.62 : 0.9);
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0);
    for (const va of rapid ? [-90, 0, 90] : [0]) {
      this.shots.push({ x: r.x + NOSE_X * r.face, alt: r.alt + NOSE_ALT, z: r.z, vx: 1180 * r.face, va, vz: 0, good: true, dmg, r, life: 1.3, color: p.profile.bulletColor || "#5ceeff" });
    }
    r.muzzle = 0.07;
    sound.playBlaster(rapid);
  }

  superMove(r) {
    const p = r.p, { fx, hooks } = this.env;
    if (r.down > 0 || p.superCharge < p.maxSuper) return;
    p.superCharge = 0;
    p.invulnTimer = Math.max(p.invulnTimer, 1.6);
    sound.playSuperMove(p.characterId);
    fx.shake(16, 0.4);
    const at = project(r.x, r.alt, r.z);
    fx.addShockwave(at.x, at.y - 30, 260, p.profile.bulletColor);
    fx.burstFeathers(at.x, at.y - 30, 26, p.profile.featherPalette);
    this.shots = this.shots.filter((s) => s.good);
    for (const e of this.foes) this.hitFoe(e, 6, r);
    if (this.boss && this.boss.intro <= 0) this.hitBoss(12, r);
    hooks.banner(`${p.profile.name.toUpperCase()} SUPER MOVE`, "SKY-WIDE FEATHER STORM!", 1.6);
  }

  hitFoe(e, dmg, r) {
    if (e.hp <= 0) return;
    const { fx, hooks } = this.env, at = project(e.x, e.alt, e.z);
    e.hp -= dmg; e.flash = 0.12;
    if (e.hp > 0) { sound.playHit(false); fx.burstSparks(at.x, at.y - 30, 8, "#ffd166"); return; }
    sound.playExplosion(false);
    fx.addShockwave(at.x, at.y - 48, 84 * at.s, "#ff9f2e");
    fx.burstDebris(at.x, at.y - 48, 16);
    const big = Boolean(FOES[e.kind].art);
    this.booms.push({ x: e.x, alt: e.alt + 50 + big * 40, z: e.z, at: this.env.state.time, big });
    fx.shake(big ? 16 : 5, big ? 0.4 : 0.12);
    if (big) hooks.banner(FOES[e.kind].name, "KNOCKED OUT OF THE SKY!", 1.8);
    hooks.kill(FOES[e.kind].score, at.x, at.y - 70);
    if (r) r.p.addSuper(12);
  }

  hitBoss(dmg, r) {
    const b = this.boss, { fx, hooks } = this.env;
    if (!b || b.hp <= 0 || b.intro > 0) return;
    b.hp = Math.max(0, b.hp - dmg); b.flash = 0.08;
    if (r) r.p.addSuper(2.5);
    hooks.bossBar(b.hp / b.maxHp);
    if (b.hp > 0) return;
    const at = project(b.x, b.alt, b.z);
    sound.playExplosion(true); sound.playVictory();
    fx.addShockwave(at.x, at.y - 90, 280, "#ffae36"); fx.addShockwave(at.x, at.y - 90, 170, "#ffffff");
    fx.burstDebris(at.x, at.y - 90, 44, ["#ffd166", "#ff9f2e", "#8a4b2a", "#5ceeff"]);
    fx.shake(24, 0.7);
    this.done = true; this.outro = 3.4; this.shots = []; this.foes = [];
    hooks.kill(3000, at.x, at.y - 170);
    hooks.bossBar(null);
    hooks.banner("🏆 SKIES CLEARED!", "EMPEROR CALIBAN IS GOING DOWN!", 3);
    hooks.quip("victory");
  }

  boxOf(o) {
    // Buildings: height follows the picture so the painted roof is the real roof.
    if (o.kind === "building") {
      const img = ART[o.art], ratio = ok(img) ? img.naturalHeight / img.naturalWidth : 0.95;
      const top = o.top || Math.min(320, o.w * ratio * 1.02 - 20);
      return { w: o.w * 0.84, h0: 0, h1: top - 12 };
    }
    return { w: o.w, h0: o.h0, h1: o.h1 };
  }

  blocks(o, x, alt0, alt1, z, halfW, halfZ) {
    const b = this.boxOf(o);
    return Math.abs(o.x - x) < b.w * 0.5 + halfW && Math.abs(o.z - z) < o.dz + halfZ && alt1 > b.h0 && alt0 < b.h1;
  }

  update(dt, inputs) {
    const { state, fx, hooks } = this.env;
    this.t += dt;
    this.radioT = Math.max(0, this.radioT - dt);
    if (this.radioT <= 0) this.hintT = Math.max(0, this.hintT - dt);
    this.syncRiders();
    fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }

    const lead = this.upRiders()[0];
    const target = (this.plan.flight ? 540 + this.plan.flight * 8 : this.dist >= SKY_LENGTH ? 430 : 500 + 130 * clamp(this.dist / SKY_LENGTH, 0, 1)) * (lead && lead.face < 0 ? 0.55 : 1);
    this.speed = lerp(this.speed, target, Math.min(1, dt * 0.8));
    const roll = this.speed * dt;
    this.dist += roll;

    // checkpoints
    const plan = this.plan, next = plan.stops[this.section + 1];
    if (next !== undefined && this.dist >= next) {
      this.section++;
      if (plan.flight) hooks.halfway(next); else hooks.checkpoint(next, plan.names[this.section], this.section);
      for (const r of this.riders) if (r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1);
      hooks.hp();
      if (this.section === plan.boss && !this.boss) this.startBoss();
    }
    hooks.progress(this.dist / plan.length);
    if (plan.flight && !this.done && this.dist >= plan.length) this.arrive();

    // spawn from the course
    const { course } = this;
    while (this.iO < course.obs.length && course.obs[this.iO].d < this.dist + 2300) { const o = course.obs[this.iO++]; this.obs.push({ ...o, x: o.d - this.dist + 300 }); }
    while (this.iG < course.gifts.length && course.gifts[this.iG].d < this.dist + 2000) { const o = course.gifts[this.iG++]; this.gifts.push({ ...o, x: o.d - this.dist + 300 }); }
    while (this.iF < course.foes.length && course.foes[this.iF].d < this.dist + 1300) this.spawnFoe(course.foes[this.iF++]);

    // riders
    this.riders.forEach((r, i) => this.moveRider(r, inputs[i] || {}, dt));
    for (const o of this.obs) o.x -= roll;
    for (const g of this.gifts) g.x -= roll;

    // crash into the skyline
    for (const r of this.upRiders()) {
      for (const o of this.obs) {
        if (o.passed) continue;
        if (!this.blocks(o, r.x, r.alt + BODY.low, r.alt + BODY.high, r.z, BODY.half - 12, 0.05)) {
          // Scraping past in the next lane is worth something.
          if (!o.near && Math.abs(o.x - r.x) < 26 && Math.abs(o.z - r.z) < o.dz + 0.16 && r.alt < this.boxOf(o).h1) {
            o.near = true;
            r.p.addSuper(4);
            const at = project(r.x, r.alt, r.z);
            fx.addPopup(at.x, at.y - 170, "CLOSE CALL!", "#7eefff", 14);
          }
          continue;
        }
        if (r.p.invulnTimer <= 0) {
          const at = project(r.x + 80 * r.face, r.alt + 30, r.z);
          sound.playCrateBreak();
          fx.burstDebris(at.x, at.y - 20, 18, ["#8a8278", "#5d564e", "#b9aea0"]);
          this.hurt(r);
          // Bounce toward the nearest gap so one crash never becomes three.
          r.vz = (r.z >= o.z ? 1 : -1) * 1.5;
          if (o.z + o.dz > 0.92) r.vz = -1.5;
          if (o.z - o.dz < 0.08) r.vz = 1.5;
          if (o.kind === "freeway") r.va = r.alt < 270 ? -420 : 420;
          else if (o.top) r.va = 520;
        }
      }
    }
    this.obs = this.obs.filter((o) => o.x > -900);

    // pickups
    for (const g of this.gifts) {
      for (const r of this.upRiders()) {
        if (g.got || Math.abs(g.x - r.x) > 84 || Math.abs(g.alt - r.alt - BODY.mid) > 72 || Math.abs(g.z - r.z) > 0.26) continue;
        g.got = true;
        const at = project(g.x, g.alt, g.z), p = r.p;
        if (g.kind === "vial") { hooks.vial(at.x, at.y); p.addSuper(2); }
        else {
          sound.playPowerup();
          if (g.kind === "medkit") { p.hp = Math.min(p.maxHp, p.hp + 2); fx.addPopup(at.x, at.y - 20, "+2 HEALTH", "#67e878", 18); }
          if (g.kind === "rapid") { p.rapidTimer = 14; fx.addPopup(at.x, at.y - 20, "TRIPLE BLASTER!", "#7df9ff", 18); }
          if (g.kind === "shield") { p.shieldCharges = Math.min(3, p.shieldCharges + 2); fx.addPopup(at.x, at.y - 20, "ENERGY SHIELD!", "#8bf299", 18); }
          fx.addShockwave(at.x, at.y, 60, "#ffd166");
          hooks.hp();
        }
      }
    }
    this.gifts = this.gifts.filter((g) => !g.got && g.x > -200);

    for (const e of this.foes) this.moveFoe(e, dt);
    this.foes = this.foes.filter((e) => e.hp > 0 && e.x > -260);
    if (this.boss) this.moveBoss(dt);
    this.moveShots(dt);

    // fallen riders
    const rs = this.riders;
    rs.forEach((r) => {
      if (r.down > 0) {
        r.down -= dt;
        if (r.down <= 0) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp * 0.5)); r.p.invulnTimer = 2.5; r.alt = 200; r.x = 300; hooks.hp(); }
      } else if (r.p.hp <= 0) {
        const at = project(r.x, r.alt, r.z);
        sound.playExplosion(true);
        fx.addShockwave(at.x, at.y - 20, 130, "#ff6b57");
        fx.burstDebris(at.x, at.y - 20, 24);
        r.down = 8;
        if (rs.length > 1) fx.addPopup(at.x, at.y - 60, "DOWN! BACK IN 8s IF YOUR PARTNER HOLDS ON", "#ff6b6b", 15);
      }
    });
    if (!this.done && rs.every((r) => r.down > 0)) { hooks.gameOver(); return; }

    if (this.done) {
      this.outro -= dt;
      const b = this.boss;
      if (!b) {
        if (this.outro <= 0 && !this.won) { this.won = true; hooks.arrived(this.plan.flight); }
        return;
      }
      b.alt -= 150 * dt; b.x += 60 * dt; b.spin = (b.spin || 0) + dt * 5;
      const at = project(b.x, b.alt, b.z);
      if (Math.random() < 0.6) fx.burstSparks(at.x, at.y - 70, 4, "#ffae36");
      if (this.outro <= 0 && !this.won) { this.won = true; hooks.victory(); }
    }
  }

  moveRider(r, inp, dt) {
    const p = r.p;
    for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "superFlashTimer", "nibbleCooldown"]) p[k] = Math.max(0, (p[k] || 0) - dt);
    p.idleTime += dt;
    r.cd = Math.max(0, r.cd - dt); r.flash = Math.max(0, r.flash - dt);
    if (r.down > 0) return;
    const quick = (p.profile.maxSpeed || 425) / 425; // Betto and Petra handle quicker, Socrates is heavier
    const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const az = (inp.up ? 1 : 0) - (inp.down ? 1 : 0);
    let aa = (inp.climb ? 1 : 0) - (inp.dive ? 1 : 0);
    if (Math.abs(inp.stickAlt || 0) > 0.28) aa = inp.stickAlt;
    r.vx = lerp(r.vx, ax * 610 * quick, Math.min(1, dt * 15)); // quick on the stick: bikes answer right away
    r.va = lerp(r.va, aa * 600 * quick, Math.min(1, dt * 15));
    r.vz = lerp(r.vz, az * 2.5 * quick, Math.min(1, dt * 14));
    // Hold back long enough and the bike swings around to shoot what's behind you.
    r.back = ax < 0 ? r.back + dt : ax > 0 ? 0 : Math.max(0, Math.min(0.5, r.back) - dt * 1.6);
    r.face = r.back > 0.22 ? -1 : 1;
    r.turn += clamp(r.face - r.turn, -dt * 6.5, dt * 6.5); // about a third of a second to swing around, through the front view
    r.muzzle = Math.max(0, (r.muzzle || 0) - dt);
    if (this.done && this.plan.flight) { r.vx = lerp(r.vx, 1150, Math.min(1, dt * 2.2)); r.turn = 1; r.x += r.vx * dt; r.alt = lerp(r.alt, 230, Math.min(1, dt * 2)); return; }
    const start = 340 - this.riders.indexOf(r) * 60;
    if (this.plan.flight && this.t < 1.3) r.x = lerp(-260, start, 1 - (1 - this.t / 1.3) ** 3); // roar in from the left
    else r.x = clamp(r.x + r.vx * dt, 250, 900);
    r.alt = clamp(r.alt + r.va * dt, ALT_MIN, ALT_MAX);
    r.z = clamp(r.z + r.vz * dt, 0, 1);
    if (inp.shoot) this.shoot(r);
    if (inp.super) this.superMove(r);
  }

  spawnFoe(o) {
    const def = FOES[o.kind];
    this.foes.push({ ...o, x: def.chase ? -220 : 1440, hp: def.hp, t: Math.random() * 6, fire: 0.9 + Math.random(), base: o.alt, flash: 0, stay: def.art ? 26 : 7, maxHp: def.hp });
    if (def.art) { this.env.hooks.banner("LOOK WHO IT IS", def.name, 2); sound.playBossRoar(); }
  }

  fireAt(e, speed, spread = 0) {
    const r = this.nearestRider(e);
    if (!r) return;
    const dir = r.x > e.x ? 1 : -1, dx = r.x - e.x, da = r.alt + BODY.mid - (e.alt + 48), T = Math.max(0.35, Math.abs(dx) / speed);
    this.shots.push({ x: e.x + 50 * dir, alt: e.alt + 48, z: e.z, vx: speed * dir, va: clamp(da / T, -260, 260) + spread, vz: clamp((r.z - e.z) / T, -0.55, 0.55), good: false, life: 4, color: "#ffb347" });
  }

  moveFoe(e, dt) {
    const def = FOES[e.kind];
    e.t += dt; e.flash = Math.max(0, e.flash - dt);
    const r = this.nearestRider(e);
    if (def.chase) {
      e.stay -= dt;
      const tx = e.stay > 0 ? def.chase + Math.sin(e.t * 1.1) * 26 : -400;
      e.x += clamp(tx - e.x, -300 * dt, 260 * dt);
      if (r) { e.z += clamp(r.z - e.z, -0.3 * dt, 0.3 * dt); e.base += clamp(r.alt - e.base, -80 * dt, 80 * dt); }
      e.alt = e.base + Math.sin(e.t * 2.6) * 16;
    } else if (def.hold) {
      e.stay -= dt;
      const tx = e.stay > 0 ? def.hold + Math.sin(e.t * 0.9) * 90 : -400;
      e.x += clamp(tx - e.x, -330 * dt, 330 * dt);
      if (r) { e.z += clamp(r.z - e.z, -0.28 * dt, 0.28 * dt); e.base += clamp(r.alt - e.base, -70 * dt, 70 * dt); }
      e.alt = e.base + Math.sin(e.t * 2.4) * 18;
    } else {
      e.x -= def.speed * dt;
      e.alt = e.base + Math.sin(e.t * (def.wave > 40 ? 2.6 : 1.8)) * def.wave;
      if (def.ram && r && e.x > r.x) { e.z += clamp(r.z - e.z, -0.5 * dt, 0.5 * dt); e.base += clamp(r.alt - e.base, -150 * dt, 150 * dt); }
    }
    // Give everybody elbow room, and a boss even more, so nobody hides behind anybody.
    if (!def.art) for (const o of this.foes) {
      if (o === e || o.hp <= 0) continue;
      const big = FOES[o.kind].art, rx = big ? 170 : 90, ra = big ? 190 : 95, dx = e.x - o.x, da = e.alt - o.alt - (big ? 40 : 0);
      if (Math.abs(dx) < rx && Math.abs(da) < ra) { e.x += (dx >= 0 ? 1 : -1) * dt * (big ? 150 : 60); e.alt += (da >= 0 ? 1 : -1) * dt * (big ? 170 : 80); }
    }
    e.alt = clamp(e.alt, 10, def.art ? 300 : 430);
    if (def.fire && e.x < 1230 && (def.chase ? e.x > 20 : e.x > 420)) {
      e.fire -= dt;
      if (e.fire <= 0) { e.fire = def.fire + Math.random() * 0.7; e.atk = 0.3; for (const v of def.spread ? [-120, 0, 120] : [0]) this.fireAt(e, def.spread ? 440 : 520, v); sound.playLaser(); }
    }
    e.atk = Math.max(0, (e.atk || 0) - dt);
    for (const rr of this.upRiders()) {
      if (Math.abs(e.x - rr.x) < 84 && Math.abs(e.alt + 48 - rr.alt - BODY.mid) < 62 && Math.abs(e.z - rr.z) < 0.16) {
        if (this.hurt(rr)) this.hitFoe(e, 2, rr);
      }
    }
  }

  startBoss() {
    const hp = this.riders.length > 1 ? 150 : 100;
    this.boss = { x: 1700, alt: 150, z: 0.5, hp, maxHp: hp, t: 0, intro: 2.8, wait: 1.2, n: 0, flash: 0, beam: null, ram: null };
    this.env.hooks.bossIntro("⚠ EMPEROR CALIBAN: LAST FLIGHT OF THE HOVER-THRONE");
  }

  moveBoss(dt) {
    const b = this.boss, { fx } = this.env;
    if (b.hp <= 0) return;
    b.t += dt; b.flash = Math.max(0, b.flash - dt); b.atk = Math.max(0, (b.atk || 0) - dt);
    if (b.intro > 0) { b.intro -= dt; b.x = lerp(b.x, 1030, Math.min(1, dt * 2.4)); return; }
    const rage = b.hp < b.maxHp * 0.45;
    const r = this.nearestRider(b);
    const home = 1030 + Math.sin(b.t * 0.7) * 50;
    if (b.ram) { this.moveRam(b, home, dt); return; }
    b.x = lerp(b.x, home, Math.min(1, dt * 4));
    b.alt = 130 + Math.sin(b.t * 1.25) * 95;
    if (r && !b.beam) b.z += clamp(r.z - b.z, -0.42 * dt, 0.42 * dt);
    if (b.beam) {
      const m = b.beam; m.t += dt;
      const live = m.t > m.warn && m.t < m.warn + m.hold;
      if (live && !m.lit) { m.lit = true; sound.playExplosion(true); fx.shake(12, 0.4); }
      if (live) {
        for (const rr of this.upRiders()) for (const z of m.lanes) if (Math.abs(rr.z - z) < 0.15 && rr.x < b.x) this.hurt(rr);
        for (const z of m.lanes) { const at = project(200 + Math.random() * 800, Math.random() * 400, z); fx.burstSparks(at.x, at.y, 1, "#ffae36"); }
      }
      if (m.t > m.warn + m.hold) { b.beam = null; b.wait = rage ? 0.7 : 1.1; }
      return;
    }
    b.wait -= dt;
    if (b.wait > 0) return;
    const nearLane = r ? LANES.reduce((a, z) => (Math.abs(z - r.z) < Math.abs(a - r.z) ? z : a)) : 0.5;
    const move = b.n++ % 4;
    if (move === 0) {
      // throne cannons: a fan of bolts
      b.atk = 0.5;
      for (const s of rage ? [-190, -95, 0, 95, 190] : [-130, 0, 130]) this.fireAt({ x: b.x - 70, alt: b.alt + 50, z: b.z }, 500, s);
      sound.playLaser();
      b.wait = rage ? 0.9 : 1.3;
    } else if (move === 1) {
      const lanes = [nearLane];
      if (rage) lanes.push(LANES.filter((z) => z !== nearLane)[b.n % 2]);
      b.beam = { t: 0, warn: rage ? 0.95 : 1.2, hold: 0.8, lanes };
      sound.playBossRoar();
    } else if (move === 2) {
      // jetpack guards, one of them from behind
      this.spawnFoe({ kind: rage ? "wolf" : "pigeon", z: LANES[b.n % 3], alt: 250 });
      this.spawnFoe({ kind: rage ? "ferret" : "grease", z: LANES[(b.n + 1) % 3], alt: 120 });
      b.wait = rage ? 1.6 : 2.2;
    } else {
      b.ram = { t: 0, warn: rage ? 0.8 : 1.05, z: nearLane, alt: r ? clamp(r.alt - 20, 20, 300) : 150, back: false };
      sound.playBossRoar();
    }
  }

  // He lines the throne up on your lane, then comes straight through it.
  moveRam(b, home, dt) {
    const m = b.ram; m.t += dt;
    if (m.t < m.warn) {
      b.z = lerp(b.z, m.z, Math.min(1, dt * 7)); b.alt = lerp(b.alt, m.alt, Math.min(1, dt * 6));
      b.x = lerp(b.x, 1120, Math.min(1, dt * 5));
      return;
    }
    if (!m.back) {
      b.x -= 1050 * dt;
      for (const rr of this.upRiders()) if (Math.abs(rr.x - b.x) < 130 && Math.abs(rr.z - b.z) < 0.18 && rr.alt + BODY.high > b.alt - 5 && rr.alt < b.alt + 185) this.hurt(rr);
      if (b.x < 170) m.back = true;
    } else {
      b.x += 620 * dt; b.alt = lerp(b.alt, 320, Math.min(1, dt * 5));
      if (b.x >= home - 20) { b.ram = null; b.wait = 0.9; }
    }
  }

  moveShots(dt) {
    const { fx } = this.env;
    for (const s of this.shots) {
      s.life -= dt;
      if (s.good) {
        // Shots drift into the lane of whatever you're pointing at, so depth never makes aiming fiddly.
        let best = null, bd = 420;
        const seek = this.boss && this.boss.hp > 0 && this.boss.intro <= 0 ? [...this.foes, { ...this.boss, big: true }] : this.foes;
        for (const e of seek) {
          const tall = e.big ? 150 : e.maxHp > 9 ? 110 : 78, ahead = (e.x - s.x) * Math.sign(s.vx);
          if (ahead < -20 || Math.abs(e.alt + (e.big ? 80 : 48) - s.alt) > tall) continue;
          if (ahead < bd) { bd = ahead; best = e; }
        }
        if (best) s.z += clamp(best.z - s.z, -2.6 * dt, 2.6 * dt);
      }
      s.x += s.vx * dt; s.alt += s.va * dt; s.z = clamp(s.z + s.vz * dt, 0, 1);
      if (s.x > 1420 || s.x < -80) s.life = 0;
      for (const o of this.obs) {
        if (s.life <= 0) break;
        if (this.blocks(o, s.x, s.alt - 3, s.alt + 3, s.z, 2, -0.02)) {
          s.life = 0;
          const at = project(s.x, s.alt, s.z);
          fx.burstSparks(at.x, at.y, 5, s.color);
        }
      }
      if (s.life <= 0) continue;
      if (s.good) {
        for (const e of this.foes) {
          const big = FOES[e.kind].art ? 1 : 0;
          if (e.hp > 0 && Math.abs(e.x - s.x) < 50 + big * 16 && Math.abs(e.alt + 48 + big * 34 - s.alt) < 56 + big * 34 && Math.abs(e.z - s.z) < 0.2) { this.hitFoe(e, s.dmg, s.r); s.life = 0; break; }
        }
        const b = this.boss;
        if (s.life > 0 && b && b.hp > 0 && b.intro <= 0 && Math.abs(b.x - s.x) < 92 && s.alt > b.alt - 14 && s.alt < b.alt + 205 && Math.abs(b.z - s.z) < 0.24) {
          s.life = 0;
          const at = project(s.x, s.alt, s.z);
          fx.burstSparks(at.x, at.y, 5, "#ffd166");
          this.hitBoss(s.dmg, s.r);
        }
      } else {
        for (const r of this.upRiders()) {
          if (Math.abs(r.x - s.x) < BODY.half && Math.abs(r.alt + BODY.mid - s.alt) < 36 && Math.abs(r.z - s.z) < 0.12) { this.hurt(r); s.life = 0; break; }
        }
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }

  // -------------------------------------------------------------- drawing
  render(ctx, time, drawFX, inputKind = "keyboard") {
    const cs = ctx.canvas.width / W, { fx } = this.env;
    ctx.setTransform(cs, 0, 0, cs, 0, 0);
    ctx.save();
    if (fx.shakeTime > 0) {
      const m = fx.shakeIntensity * (fx.shakeTime / 0.3);
      ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
    }
    this.drawSky(ctx, time);

    const items = [];
    for (const o of this.obs) if (o.x < 1900 && o.x > -700) items.push({ z: o.kind === "freeway" ? 1.05 : o.z, draw: () => this.drawObstacle(ctx, o, time) });
    for (const g of this.gifts) if (g.x < 1500) items.push({ z: g.z, draw: () => this.drawGift(ctx, g, time) });
    for (const e of this.foes) items.push({ z: e.z, draw: () => this.drawFoe(ctx, e, time) });
    if (this.boss) items.push({ z: this.boss.z, draw: () => this.drawBossArt(ctx, this.boss, time) });
    this.riders.forEach((r, i) => { if (r.down <= 0) items.push({ z: r.z - 0.001, draw: () => this.drawRider(ctx, r, i, time) }); });
    for (const s of this.shots) items.push({ z: s.z, draw: () => this.drawShot(ctx, s) });
    this.booms = this.booms.filter((b) => time - b.at < 0.5);
    for (const b of this.booms) items.push({ z: b.z - 0.01, draw: () => this.drawBoom(ctx, b, time) });
    if (this.boss && this.boss.ram && this.boss.ram.t < this.boss.ram.warn) items.push({ z: this.boss.ram.z + 0.1, draw: () => this.drawRamLane(ctx, this.boss, time) });
    if (this.boss && this.boss.beam) for (const z of this.boss.beam.lanes) items.push({ z: z - 0.002, draw: () => this.drawBeam(ctx, this.boss, z, time) });
    items.sort((a, b) => b.z - a.z);
    for (const it of items) it.draw();

    this.drawForeground(ctx, time);
    this.drawWeather(ctx, time);
    drawFX(ctx, fx);
    this.drawWarnings(ctx, time);
    if (this.radioT > 0) { if (!this.env.captions || this.env.captions()) this.drawRadio(ctx); } // text only when the line can't be heard
    else if (this.hintT > 0) this.drawHint(ctx, inputKind);
    ctx.restore();
  }

  // Parallax, back to front, with clouds between every layer. The art is the owner's.
  drawSky(ctx, time) {
    const imgs = layerArt(this.plan.look.tint), more = this.plan.look.haze || 0;
    if (!imgs) { ctx.fillStyle = "#c98f6a"; ctx.fillRect(0, 0, W, H); return; }
    LAYERS.forEach(([, par, y], i) => {
      strip(ctx, imgs[i], this.dist * par, i ? y : 0);
      if (i < 3) clouds(ctx, i, this.dist, time, more);
    });
  }

  drawForeground(ctx, time) { clouds(ctx, 3, this.dist, time, this.plan.look.haze || 0); }

  drawBoom(ctx, b, time) {
    const t = (time - b.at) / 0.5, at = project(b.x, b.alt, b.z), w = (120 + 190 * Math.sqrt(t)) * at.s * (b.big ? 1.7 : 1);
    if (!ok(ART.boom)) return;
    ctx.globalAlpha = Math.min(1, (1 - t) * 1.8); ctx.drawImage(ART.boom, at.x - w / 2, at.y - w / 2, w, w); ctx.globalAlpha = 1;
  }

  // Each flight gets its own light and weather so no two rides look the same.
  drawWeather(ctx, time) {
    const k = this.plan.look;
    if (k.rain) {
      const flash = Math.max(0, Math.sin(time * 0.9) * Math.sin(time * 2.3) * Math.sin(time * 13) - 0.72);
      if (flash > 0) { ctx.fillStyle = `rgba(214,226,255,${flash * 1.5})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
      ctx.strokeStyle = "rgba(200,220,255,0.34)"; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let i = 0; i < 90; i++) {
        const sp = 900 + (i % 7) * 130, y = (i * 97 + time * sp) % 800 - 40, x = (((i * 173 - time * (620 + (i % 5) * 90)) % 1400) + 1400) % 1400 - 40;
        ctx.moveTo(x, y); ctx.lineTo(x - 15, y + 24);
      }
      ctx.stroke();
    }
  }

  drawRadio(ctx) {
    const { line, who } = this.plan, name = { cockatoo: "CAPT. COCKATOO", petra: "AGENT PETRA", socrates: "SGT. SOCRATES", betto: "BETTO" }[who];
    ctx.globalAlpha = Math.min(1, this.radioT, (7.5 - this.radioT) * 3 + 0.01);
    ctx.font = "600 18px Inter, sans-serif";
    const rows = [""];
    for (const w of line.split(" ")) { const t = `${rows[rows.length - 1]} ${w}`.trim(); if (ctx.measureText(t).width > 700) rows.push(w); else rows[rows.length - 1] = t; }
    const h = 44 + rows.length * 25, y = 690 - h;
    ctx.fillStyle = "rgba(10,14,20,0.86)"; ctx.beginPath(); ctx.roundRect(W / 2 - 385, y, 770, h, 12); ctx.fill();
    ctx.strokeStyle = "#5ceeff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = "#5ceeff"; ctx.font = "900 13px Inter, sans-serif"; ctx.fillText(name, W / 2 - 362, y + 25);
    ctx.fillStyle = "#fff"; ctx.font = "600 18px Inter, sans-serif"; rows.forEach((t, i) => ctx.fillText(t, W / 2 - 362, y + 50 + i * 25));
    ctx.globalAlpha = 1;
  }

  shadow(ctx, x, z, w, alpha = 0.34) {
    const at = project(x, 0, z);
    ctx.fillStyle = `rgba(12,8,16,${alpha})`;
    ctx.beginPath(); ctx.ellipse(at.x, at.y, w * at.s, 8 * at.s, 0, 0, Math.PI * 2); ctx.fill();
    return at;
  }

  drawObstacle(ctx, o, time) {
    const at = project(o.x, 0, o.z), s = at.s;
    ctx.save();
    if (o.kind !== "freeway") {
      // Footprint on the roof plane shows exactly which lane it fills.
      const a = project(o.x, 0, clamp(o.z + o.dz, 0, 1.1)), b = project(o.x, 0, Math.max(-0.05, o.z - o.dz)), hw = this.boxOf(o).w * 0.5;
      const close = o.x < 1500 && o.x > 200;
      ctx.fillStyle = close ? `rgba(255,70,50,${0.20 + Math.sin(time * 9) * 0.08})` : "rgba(20,12,20,0.25)";
      ctx.beginPath(); ctx.moveTo(a.x - hw * a.s, a.y); ctx.lineTo(a.x + hw * a.s, a.y); ctx.lineTo(b.x + hw * b.s, b.y); ctx.lineTo(b.x - hw * b.s, b.y); ctx.closePath(); ctx.fill();
    }
    ctx.translate(at.x, at.y); ctx.scale(s, s);
    if (o.kind === "scraper") {
      const img = o.z > 0.7 ? hazed(o.art, "#94718a", 0.24) : hazed(o.art, "#7d5a72", 0.12);
      if (img && (img.width || ok(img))) {
        // See-through while it's between you and the camera, so you never lose your bike behind it.
        const hides = this.riders.some((r) => r.down <= 0 && r.z > o.z && Math.abs(r.x - o.x) < o.w * 0.5 + 150);
        o.fade = lerp(o.fade === undefined ? 1 : o.fade, hides ? 0.34 : 1, 0.16);
        ctx.globalAlpha = o.fade;
        if (o.flip) ctx.scale(-1, 1);
        const h = o.w * (img.naturalHeight || img.height) / (img.naturalWidth || img.width);
        ctx.drawImage(img, -o.w * 0.5, -o.h1, o.w, h);
        const fog = ctx.createLinearGradient(0, -60, 0, 130);
        fog.addColorStop(0, "rgba(72,52,68,0)"); fog.addColorStop(1, "rgba(72,52,68,0.85)");
        ctx.fillStyle = fog; ctx.fillRect(-o.w * 0.5, -60, o.w, Math.max(0, h - o.h1 + 60));
        ctx.globalAlpha = 1;
      }
    } else if (o.kind === "building") {
      const img = o.z > 0.7 ? hazed(o.art, "#b98672", 0.2) : ART[o.art];
      if (img && (img.width || ok(img))) {
        const w = o.w, h = w * (img.naturalHeight || img.height) / (img.naturalWidth || img.width), top = this.boxOf(o).h1 + 12;
        ctx.drawImage(img, -w * 0.5, -top, w, h);
        // Carry the walls down into the haze by repeating a band of the building's own upper windows.
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, band = 0.3;
        for (let y = -top + h - 2; y < 190; y += h * band) ctx.drawImage(img, 0, ih * 0.5, iw, ih * band, -w * 0.5, y, w, h * band + 2);
        const fog = ctx.createLinearGradient(0, -40, 0, 150);
        fog.addColorStop(0, "rgba(70,46,54,0)"); fog.addColorStop(1, "rgba(70,46,54,0.85)");
        ctx.fillStyle = fog; ctx.fillRect(-w * 0.5, -40, w, 240);
      }
    } else if (o.kind === "prop") {
      const img = o.z > 0.7 ? hazed(o.art, "#8f7088", 0.24) : ART[o.art];
      if (img && (img.width || ok(img))) {
        const hides = this.riders.some((r) => r.down <= 0 && r.z > o.z && Math.abs(r.x - o.x) < o.w * 0.5 + 130);
        o.fade = lerp(o.fade === undefined ? 1 : o.fade, hides ? 0.42 : 1, 0.16);
        const h = o.h1 + 170, w = h * (img.naturalWidth || img.width) / (img.naturalHeight || img.height);
        ctx.globalAlpha = o.fade; ctx.drawImage(img, -w * 0.5, -o.h1 - 14, w, h); ctx.globalAlpha = 1;
      }
    }
    else if (o.kind === "pole") {
      const g = ctx.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, "#6e6a66"); g.addColorStop(0.4, "#d8d3ca"); g.addColorStop(1, "#4c4845");
      ctx.fillStyle = g; ctx.fillRect(-5, -o.h1, 10, o.h1 + 160);
      ctx.fillStyle = "#e0b04a"; ctx.beginPath(); ctx.arc(0, -o.h1 - 6, 9, 0, 7); ctx.fill();
      // a faded, torn flag
      for (let k = 0; k < 12; k++) {
        const x = -6 - k * 9, wy = Math.sin(time * 7 - k * 0.55) * (2 + k * 0.7), torn = k > 8 ? (k - 8) * 7 : 0;
        ctx.fillStyle = k % 2 ? "#9c4a36" : "#a9543e"; ctx.fillRect(x - 9, -o.h1 + 12 + wy, 10, 62 - torn);
      }
    }
    ctx.restore();
    if (o.kind === "freeway") this.drawFreeway(ctx, o);
  }

  drawFreeway(ctx, o) {
    const c = (dx, alt, z) => project(o.x + dx, alt, z), hw = o.w * 0.5;
    const quad = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fill(); };
    for (const z of [1.05]) { const a = c(-26, o.h0, z), b = c(26, o.h0, z), d = c(26, -160, z), e = c(-26, -160, z); quad([a, b, d, e], "#6a5d56"); }
    quad([c(-hw, o.h0, 1.1), c(hw, o.h0, 1.1), c(hw, o.h0, -0.15), c(-hw, o.h0, -0.15)], "#3b3334"); // underside
    quad([c(-hw, o.h1, 1.1), c(hw, o.h1, 1.1), c(hw, o.h1, -0.15), c(-hw, o.h1, -0.15)], "#85786d"); // road
    quad([c(-8, o.h1, 1.1), c(8, o.h1, 1.1), c(8, o.h1, -0.15), c(-8, o.h1, -0.15)], "#c9a64a");
    quad([c(-hw, o.h1, 1.1), c(-hw, o.h1, -0.15), c(-hw, o.h0, -0.15), c(-hw, o.h0, 1.1)], "#97897c"); // face you're flying at
    quad([c(-hw, o.h1, -0.15), c(hw, o.h1, -0.15), c(hw, o.h0, -0.15), c(-hw, o.h0, -0.15)], "#a79887");
    const s0 = c(-hw + 14, lerp(o.h0, o.h1, 0.74), -0.15), sc = s0.s;
    ctx.fillStyle = "#2f6b4a"; ctx.fillRect(s0.x, s0.y, 150 * sc, 40 * sc);
    ctx.fillStyle = "#e9efe6"; ctx.font = `900 ${17 * sc}px Inter, sans-serif`; ctx.textAlign = "left"; ctx.fillText("DUCK UNDER ▼", s0.x + 10 * sc, s0.y + 27 * sc);
  }

  drawRider(ctx, r, i, time) {
    const p = r.p;
    const base = this.shadow(ctx, r.x, r.z, 92, 0.42);
    const at = project(r.x, r.alt + Math.sin(time * 4 + i * 2) * 3, r.z);
    // height line: ties the bike to its shadow so depth and height read at a glance
    ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]);
    ctx.beginPath(); ctx.moveTo(at.x, at.y + 4); ctx.lineTo(base.x, base.y); ctx.stroke(); ctx.setLineDash([]);
    if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.save();
    ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    const face = r.turn >= 0 ? 1 : -1, spot = face > 0 ? BIKE.right : BIKE.left, id = BIKE.col[p.characterId] === undefined ? "cockatoo" : p.characterId, col = BIKE.col[id];
    ctx.translate(0, -BIKE.h * 0.4); ctx.rotate(clamp(-r.va * 0.00034, -0.2, 0.2) * face + clamp(r.vx * 0.00009, -0.05, 0.05)); ctx.translate(0, BIKE.h * 0.4);
    const turning = Math.abs(r.turn) < 0.78 && ok(ART[`turn_${id}`]);
    if (turning) { // swinging around: three quarter view, straight at you, three quarter view the other way
      const f = r.turn > 0.26 ? 0 : r.turn < -0.26 ? 2 : 1, k = TURN.k[id], cw = TURN.cw * k, ch = TURN.ch * k;
      ctx.drawImage(ART[`turn_${id}`], f * TURN.cw, 0, TURN.cw, TURN.ch, -cw * 0.5, -ch + 10, cw, ch);
    } else {
      // jet fire goes behind the machine
      ctx.save();
      ctx.translate(BIKE.w * (spot.tail - 0.5) + face * 4, -BIKE.h * (1 - BIKE.tailY));
      ctx.scale(-face, 1);
      const mood = face < 0 ? "brake" : r.vx > 160 ? "boost" : "cruise";
      drawFire(ctx, mood, time + i * 0.37, mood === "boost" ? 168 : mood === "brake" ? 88 : 128);
      ctx.restore();
      const wind = face > 0 && ART[`ride_${id}`];
      if (ok(wind)) {
        const sx = (Math.floor(time * 12 + i * 2) % 6) * BIKE.cw;
        ctx.drawImage(wind, sx, 0, BIKE.cw, BIKE.ch, -BIKE.w * 0.5, -BIKE.h, BIKE.w, BIKE.h);
        if (this.env.talking && this.env.talking(p.characterId)) {
          ctx.save(); ctx.translate(-BIKE.w * 0.5, -BIKE.h); ctx.scale(BIKE.w / BIKE.cw, BIKE.h / BIKE.ch); flapRider(ctx, wind, col, sx, talkOpen(time)); ctx.restore();
        }
      } else if (ok(ART.bikes)) ctx.drawImage(ART.bikes, col * BIKE.cw, face > 0 ? 0 : BIKE.ch, BIKE.cw, BIKE.ch, -BIKE.w * 0.5, -BIKE.h, BIKE.w, BIKE.h);
    }
    if (r.muzzle > 0) {
      ctx.save(); ctx.translate(BIKE.w * (spot.nose - 0.5) - face * 5, -BIKE.h * (1 - BIKE.noseY)); ctx.scale(face, 1);
      if (ok(ART.fire)) ctx.drawImage(ART.fire, 0, 0, FIRE.w, FIRE.h, 0, -30, 120, 60);
      ctx.restore();
    }
    if (p.shieldCharges > 0) { ctx.strokeStyle = "rgba(139,242,153,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -72, 146, 92, 0, 0, 7); ctx.stroke(); }
    if (r.flash > 0) { ctx.fillStyle = `rgba(255,70,50,${r.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(0, -70, 132, 84, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (this.riders.length > 1) {
      const y = at.y - (BIKE.h + 24) * at.s;
      ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(at.x - 15, y, 30, 17);
      ctx.fillStyle = i ? "#ffd166" : "#5ceeff"; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(i ? "P2" : "P1", at.x, y + 13);
    }
  }

  drawFoe(ctx, e, time) {
    if (FOES[e.kind].art) { this.drawHeavy(ctx, e, time); return; }
    const def = FOES[e.kind], { assets } = this.env, at = project(e.x, e.alt, e.z), dir = def.chase ? 1 : -1, k = at.s * (def.size || 1);
    this.shadow(ctx, e.x, e.z, 38);
    ctx.save();
    ctx.translate(at.x, at.y); ctx.scale(dir * k, k);
    ctx.translate(0, -50); ctx.rotate(0.2 + Math.sin(e.t * 3) * 0.05 + (def.ram ? 0.35 : 0)); ctx.translate(0, 50);
    // jetpack on his back, fire out of the bottom, then the villain in front of it
    ctx.save(); ctx.translate(-25, -26); ctx.rotate(Math.PI / 2 + 0.12); drawFire(ctx, def.ram ? "boost" : "cruise", e.t, def.ram ? 108 : 78); ctx.restore();
    if (ok(ART.jetpack)) ctx.drawImage(ART.jetpack, -48, -84, 42, 61);
    assets.drawSpriteFrame(ctx, def.sheet, e.atk > 0 ? "atk1" : `run${Math.floor(e.t * 3) % 2 ? 2 : 3}`, 0, 0, { facing: 1, scale: FOE_SCALE, tintAlpha: e.flash > 0 ? 0.8 : 0 });
    ctx.restore();
  }

  // One of the bosses on a hover disk, with the thruster fire pointing down.
  drawHeavy(ctx, e, time) {
    const def = FOES[e.kind], at = project(e.x, e.alt, e.z), img = ART[def.art];
    this.shadow(ctx, e.x, e.z, 70, 0.4);
    if (!ok(img)) return;
    const h = def.tall, w = h * img.naturalWidth / img.naturalHeight, r = Math.max(56, w * 0.46);
    ctx.save();
    ctx.translate(at.x + (e.flash > 0 ? Math.sin(time * 90) * 3 : 0), at.y); ctx.scale(at.s, at.s); ctx.rotate(Math.sin(e.t * 1.7) * 0.03);
    ctx.save(); ctx.translate(0, 10); ctx.rotate(Math.PI / 2); drawFire(ctx, "cruise", time, 92); ctx.restore();
    const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, "#3c4654"); g.addColorStop(0.45, "#c4d0dc"); g.addColorStop(1, "#465160");
    ctx.fillStyle = "#1d232c"; ctx.beginPath(); ctx.ellipse(0, 7, r, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff9d3c"; ctx.beginPath(); ctx.ellipse(0, 5, r * 0.98, r * 0.19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.19, 0, 0, 7); ctx.fill();
    ctx.drawImage(img, -w * 0.5, -h + 7, w, h);
    if (def.blade && ok(ART.v_blade)) { ctx.save(); ctx.translate(w * (0.215 - 0.5), -h + 7 + h * 0.525); ctx.rotate(time * 14); ctx.drawImage(ART.v_blade, -w * 0.21, -w * 0.21, w * 0.42, w * 0.42); ctx.restore(); }
    if (e.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(img, -w * 0.5, -h + 7, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(-46, -h - 12, 92, 8); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-45, -h - 11, 90 * Math.max(0, e.hp / e.maxHp), 6);
    ctx.restore();
  }

  drawBossArt(ctx, b, time) {
    const { assets } = this.env, at = project(b.x, b.alt, b.z);
    const img = b.atk > 0 || b.beam || (b.ram && !b.ram.back) ? assets.calibanHoverFire : assets.calibanHoverChair;
    this.shadow(ctx, b.x, b.z, 120, 0.42);
    if (!ok(img)) return;
    const h = 232, w = h * img.naturalWidth / img.naturalHeight, charging = b.ram && b.ram.t < b.ram.warn;
    ctx.save();
    ctx.translate(at.x + (charging ? (Math.random() - 0.5) * 9 : 0), at.y - h * 0.46 * at.s); ctx.scale(at.s, at.s);
    ctx.rotate((b.spin || 0) + Math.sin(time * 2) * 0.03 + (b.ram && !charging && !b.ram.back ? -0.16 : 0));
    ctx.scale(-1, 1); // the art faces right; he faces you
    ctx.save(); ctx.translate(-w * 0.42, h * 0.33); ctx.scale(-1, 1); drawFire(ctx, b.ram ? "boost" : "cruise", time, b.ram ? 190 : 120); ctx.restore();
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    if (b.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h); }
    ctx.restore();
  }

  // Red strip along the lane he is about to charge down.
  drawRamLane(ctx, b, time) {
    const m = b.ram, n = project(640, m.alt, Math.max(0, m.z - 0.13)), f = project(640, m.alt + 180, Math.min(1, m.z + 0.13));
    ctx.fillStyle = `rgba(255,60,40,${0.12 + Math.abs(Math.sin(time * 14)) * 0.2})`; ctx.fillRect(0, f.y, W, n.y - f.y);
    ctx.fillStyle = "#fff"; ctx.font = "900 20px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("⚠ HE'S CHARGING: MOVE ⚠", 430, (f.y + n.y) / 2 + 7);
  }

  drawBeam(ctx, b, z, time) {
    const m = b.beam, live = m.t > m.warn;
    const bot = project(0, 0, z), hw = 0.13;
    const n = project(640, 0, Math.max(0, z - hw)), f = project(640, 0, Math.min(1, z + hw));
    // floor strip shows the lane that is about to burn
    ctx.fillStyle = live ? "rgba(255,150,50,0.55)" : `rgba(255,60,40,${0.25 + Math.abs(Math.sin(time * 14)) * 0.35})`;
    ctx.fillRect(0, f.y, W, n.y - f.y);
    if (!live) {
      ctx.fillStyle = "#fff"; ctx.font = "900 20px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("⚠ CHANGE LANES ⚠", 430, (f.y + n.y) / 2 + 7);
      return;
    }
    const start = project(b.x, 0, z).x, g = ctx.createLinearGradient(0, bot.y - 470 * bot.s, 0, bot.y);
    g.addColorStop(0, "rgba(255,170,60,0)"); g.addColorStop(0.3, "rgba(255,170,60,0.55)"); g.addColorStop(0.6, "rgba(255,244,200,0.85)"); g.addColorStop(1, "rgba(255,110,30,0.75)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(start, bot.y);
    for (let x = start; x >= -20; x -= 12) {
      const lick = Math.sin(x * 0.021 + time * 26) * 34 + Math.sin(x * 0.057 + time * 41) * 20 + Math.sin(x * 0.13 - time * 33) * 9;
      ctx.lineTo(x, bot.y - (Math.min(1, (start - x) / 160 + 0.25) * 235 + lick) * bot.s);
    }
    ctx.lineTo(-20, bot.y); ctx.fill();
  }

  drawShot(ctx, s) {
    const at = project(s.x, s.alt, s.z);
    if (!s.good) this.shadow(ctx, s.x, s.z, 11, 0.3);
    const w = 100 * at.s, h = 40 * at.s;
    ctx.drawImage(bolt(s.color, Boolean(s.good)), at.x - w / 2, at.y - h / 2, w, h);
  }

  drawGift(ctx, g, time) {
    const { assets } = this.env, at = project(g.x, g.alt + Math.sin(time * 3 + g.d) * 5, g.z);
    const big = g.kind !== "vial", size = (big ? 54 : 32) * at.s;
    this.shadow(ctx, g.x, g.z, big ? 22 : 12, 0.22);
    ctx.strokeStyle = g.kind === "vial" ? "rgba(92,238,255,0.55)" : "#ffd166"; ctx.lineWidth = big ? 3 : 1.6;
    ctx.beginPath(); ctx.arc(at.x, at.y, size * 0.62, 0, 7); ctx.stroke();
    const img = assets.items && assets.items[{ vial: "water_vial", medkit: "medkit_pack", rapid: "battery_pack", shield: "shield_cell" }[g.kind]];
    if (ok(img)) ctx.drawImage(img, at.x - size * 0.5, at.y - size * 0.5, size, size);
    else { ctx.fillStyle = "#5ceeff"; ctx.beginPath(); ctx.arc(at.x, at.y, size * 0.3, 0, 7); ctx.fill(); }
  }

  drawWarnings(ctx, time) {
    const tail = this.foes.find((e) => FOES[e.kind].chase && e.stay > 0);
    if (tail && this.upRiders().every((r) => r.face > 0)) {
      const y = project(0, tail.alt + 48, tail.z).y;
      ctx.globalAlpha = 0.65 + Math.sin(time * 16) * 0.35;
      ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.moveTo(16, y - 96); ctx.lineTo(44, y - 114); ctx.lineTo(44, y - 78); ctx.fill();
      ctx.font = "900 15px Inter, sans-serif"; ctx.textAlign = "left"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,8,8,0.85)";
      ctx.strokeText("BEHIND YOU! HOLD LEFT", 52, y - 91); ctx.fillText("BEHIND YOU! HOLD LEFT", 52, y - 91);
      ctx.globalAlpha = 1;
    }
    // Red marker at the right edge when something solid is coming in the lane and height you're flying.
    for (const r of this.upRiders()) {
      let soon = null;
      for (const o of this.obs) {
        const eta = (o.x - this.boxOf(o).w * 0.5 - r.x) / this.speed;
        if (eta > 0 && eta < 2.1 && Math.abs(o.z - r.z) < o.dz + 0.06 && r.alt + BODY.high > this.boxOf(o).h0 && r.alt < this.boxOf(o).h1 && (!soon || eta < soon.eta)) soon = { eta, o };
      }
      if (!soon) continue;
      const at = project(r.x, r.alt + BODY.mid, r.z), b = this.boxOf(soon.o);
      const around = soon.o.z > 0.7 ? "▼ GO IN FRONT" : soon.o.z < 0.3 ? "▲ GO BEHIND" : r.z > 0.5 ? "▲ GO BEHIND" : "▼ GO IN FRONT";
      const tip = soon.o.kind === "freeway" ? "DIVE UNDER" : soon.o.top ? "CLIMB OVER" : b.h1 < ALT_MAX - 40 ? `${around} OR CLIMB` : around;
      ctx.globalAlpha = 0.65 + Math.sin(time * 16) * 0.35;
      ctx.fillStyle = "#ff4632"; ctx.beginPath(); ctx.moveTo(1226, at.y); ctx.lineTo(1262, at.y - 22); ctx.lineTo(1262, at.y + 22); ctx.fill();
      ctx.font = "900 15px Inter, sans-serif"; ctx.textAlign = "right";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,8,8,0.85)"; ctx.strokeText(tip, 1216, at.y + 5); ctx.fillText(tip, 1216, at.y + 5);
      ctx.globalAlpha = 1;
    }
  }

  drawHint(ctx, kind) {
    const rows = {
      xbox: [["LEFT STICK ↑ ↓", "Behind / in front of buildings"], ["A  /  B", "Climb / dive (or right stick)"], ["RT", "Fire the cannons"], ["HOLD LEFT", "Turn and shoot behind you"], ["Y", "Super move"]],
      playstation: [["LEFT STICK ↑ ↓", "Behind / in front of buildings"], ["✕  /  ○", "Climb / dive (or right stick)"], ["R2", "Fire the cannons"], ["HOLD LEFT", "Turn and shoot behind you"], ["△", "Super move"]],
      touch: [["STICK ↑ ↓", "Behind / in front of buildings"], ["JUMP / DASH", "Climb / dive"], ["FIRE", "Fire the cannons"], ["HOLD LEFT", "Turn and shoot behind you"], ["SUPER", "Super move"]],
      keyboard: [["W  /  S", "Behind / in front of buildings"], ["SPACE / SHIFT", "Climb / dive"], ["CLICK or F", "Fire the cannons"], ["HOLD A", "Turn and shoot behind you"], ["R", "Super move"]]
    }[kind] || [];
    ctx.globalAlpha = Math.min(1, this.hintT);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(W / 2 - 225, 508, 450, 154, 12); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    rows.forEach(([k, v], i) => {
      ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, W / 2 - 40, 537 + i * 27);
      ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, W / 2 - 20, 537 + i * 27);
    });
    ctx.globalAlpha = 1;
  }
}
