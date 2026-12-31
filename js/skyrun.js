// LEVEL 8: SKYLINE CHASE. A side-scrolling hover bike run over the ruined rooftops of Ellay.
//
// Everybody flies on ONE plane: bikes, villains, bullets and pickups only have x (forward / back) and alt (height).
// Up and down climb and dive. The skyline is scenery: it scrolls by behind the action and nobody can hit it.
// (The owner took out the old in-and-out depth on purpose. Don't bring it back.)
// project() still takes a z, but only the scenery uses it, to sit further away and look smaller.

import { TUNE, wear } from "./feel.js?v=575";
import { drawRatini, loadRatini } from "./ratini.js?v=575";
import { sound } from "./audio.js?v=575";
import { hiPic, hiCell } from "./hires.js?v=575";
import { KINDS, drawBurst, drawMagic, magicOf } from "./magic.js?v=575";
import { cheer, countFreed, drawChute } from "./redeyes.js?v=575";
import { HERO_SIZE } from "./entities.js?v=575";
import { flapRider, talkOpen } from "./beaks.js?v=575";

const W = 1280, H = 720;
const ALT_MIN = 26, ALT_MAX = 400;
export const SKY_LENGTH = 44000;
const CHECKPOINTS = [0, 7500, 14500, 22000, 29500, 37000, SKY_LENGTH];
const SECTION_NAMES = ["ROOFTOP ROW", "CINEMA ROW", "TOWER DISTRICT", "WATER TANK ALLEY", "THE BROKEN FREEWAY", "LAST EXIT", "CALIBAN'S AIRSPACE"];
const BOSS_SECTION = CHECKPOINTS.length - 1;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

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
export const ART = {};
let artAsked = false;
function loadArt() {
  if (artAsked) return;
  artAsked = true;
  loadRatini();
  const names = ["bank", "cinema", "library", "school", "hospital", "police", "radio", "factory", "warehouse", "tower1", "tower2", "tower3", "bikes", "fire", "jetpack",
    "bg_sky", "bg_far", "bg_mid", "bg_roofs", "cloud_warm", "cloud_lavender", "cloud_wisp", "ob_water", "ob_board", "ob_stack", "ob_steeple", "boom",
    "ride_cockatoo", "ride_petra", "ride_socrates", "ride_betto", "turn_cockatoo", "turn_petra", "turn_socrates", "turn_betto",
    "v_ratini", "v_gator", "v_fang", "v_ratchet", "v_grizz", "v_tortoise", "v_lynx", "p_hobart", "p_pinfeather", "p_caliban"];
  for (const n of names) {
    ART[n] = hiPic(`assets/sky/${n}.webp?v=575`);
  }
  ART.bomb = new Image(); ART.bomb.src = "assets/items/bomb_frag.png?v=575";
}
export const ok = (img) => img && img.complete && img.naturalWidth > 0;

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

// On the rides you keep your own magic, or the Triple Blaster or Power Cannon you came with. The bazooka and the mist stay home.
export const rideMagic = (p) => { const k = magicOf({ characterId: p.characterId, megaTimer: p.megaTimer, rapidTimer: p.rapidTimer, hasGoldenCannon: p.hasGoldenCannon }); return p.rapidTimer > 0 ? "spark" : k; };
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
export function drawFire(ctx, mood, t, len) {
  if (!ok(ART.fire)) return;
  const f = FIRE[mood][Math.floor(t * 15) % 4];
  ctx.drawImage(ART.fire, f * FIRE.w, 0, FIRE.w, FIRE.h, 0, -len * 0.25, len, len * 0.5);
}

// ---------------------------------------------------------------- course
export const PLANE = 0.4; // the one flying plane
const LANES = [0.1, 0.5, 0.9]; // only used while laying out scenery
const BUILDINGS = ["bank", "cinema", "library", "school", "hospital", "police", "warehouse", "factory", "radio"];

export function courseKit(seed) {
  const r = seeded(seed);
  const obs = [], foes = [], gifts = [];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const building = (d, lane, w = 300 + r() * 90) => obs.push({ kind: "building", art: pick(BUILDINGS), d, z: LANES[lane], dz: 0.17, w });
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
  // A wave: several villains arriving together in a shape, so there is always something to weave through.
  const wave = (gang, d, size) => {
    const kind = pick(gang), shape = Math.floor(r() * 4), mid = 150 + r() * 110;
    for (let i = 0; i < size; i++) {
      const c = i - (size - 1) / 2, k = r() < 0.72 ? kind : pick(gang);
      if (shape === 0) foe(k, d + Math.abs(c) * 130, 1, mid + c * 105);            // arrowhead
      else if (shape === 1) foe(k, d + i * 150, 1, 60 + ((i * 130 + mid) % 330));    // scattered
      else if (shape === 2) foe(k, d + i * 105, 1, 70 + i * (300 / Math.max(1, size - 1))); // climbing line
      else foe(k, d + (i % 2) * 170, 1, 70 + i * (300 / Math.max(1, size - 1)));     // wall with gaps
    }
  };
  const other = (...taken) => pick([0, 1, 2].filter((l) => !taken.includes(l)));
  const done = () => {
    const byD = (a, b) => a.d - b.d;
    // Buildings become scenery: two rows behind the action, spaced out so the painted city shows between them.
    const scenery = [];
    let last = [-1e9, -1e9];
    for (const o of obs.sort(byD)) {
      if (o.kind === "freeway" || o.kind === "pole" || o.top) continue;
      const row = o.z > 0.4 ? 0 : 1; // 0 = far row, 1 = near row
      if (o.d - last[row] < (row ? 900 : 620) || o.d - last[1 - row] < 330) continue;
      last[row] = o.d;
      scenery.push({ ...o, z: row ? 0.95 : 1.25, par: row ? 0.88 : 0.79 });
    }
    for (const e of [...foes, ...gifts]) e.z = PLANE;
    return { obs: scenery, foes: foes.sort(byD), gifts: gifts.sort(byD) };
  };
  return { r, gifts, pick, building, scraper, tower, stack, pole, water, board, freeway, lowWall, trail, foe, wave, other, done };
}

function buildCourse() {
  const { r, gifts, pick, building, scraper, tower, pole, water, board, stack, freeway, lowWall, trail, foe, wave, other, done } = courseKit(20261224);

  const swap = { pole: stack }; // the first stretch uses the painted chimneys too
  // Section 1: one thing at a time, so there is room to get used to the bike.
  let d = 2300, n = 0;
  while (d < 13600) {
    const m = n++, lane = m < 2 ? 1 : Math.floor(r() * 3), roll = r();
    if (m < 2 || m % 2 === 0) scraper(d, lane); else if (roll < 0.3) building(d, lane); else if (roll < 0.6) swap.pole(d, lane); else water(d, lane);
    trail(d - 150, lane === 1 ? (m % 2 ? 0 : 2) : other(lane), 110 + r() * 150);
    if (d > 3600) wave(["pigeon", "grease"], d + 480, 2 + (m % 3 === 2 ? 1 : 0));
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
    wave(["pigeon", "wolf", "tomcat", "tire"], d + 420, 3);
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
    wave(["tire", "tomcat", "wolf", "pigeon"], d + 380, 3);
    foe(pick(["pigeon", "grease"]), d + 620, Math.floor(r() * 3), 110 + r() * 220);
    if (n % 3 === 1) foe("ferret", d + 540, Math.floor(r() * 3), 120 + r() * 140);
    d += 960;
  }
  for (const [at, kind] of [[9000, "medkit"], [15200, "rapid"], [19000, "medkit"], [22400, "rapid"], [25600, "medkit"], [27600, "shield"], [30200, "rapid"], [33800, "medkit"], [37400, "medkit"], [41000, "shield"], [SKY_LENGTH - 700, "medkit"], [SKY_LENGTH - 500, "rapid"]]) {
    gifts.push({ kind, d: at, z: 0.5, alt: 210 });
  }
  [["ratini", 11800], ["gator", 18200], ["ratchet", 24600], ["fang", 31800], ["grizz", 35400], ["pinfeather", 38200], ["hobart", 41200]].forEach(([k, at], i) => foe(k, at, i % 3, 150)); // the whole Syndicate turns out
  return done();
}

// ---------------------------------------------------------------- flights between levels
// After a level is cleared the squad rides to the next one. Key = number of the level they are flying to.
//   length: how far (about 480 a second)   gap: distance between waves   mix: which buildings go by in the background
//   gang: who attacks   tint: color wash over the whole picture   line: what somebody says on the radio
export const FLIGHTS = {
  2: { length: 17500, gap: 1250, boss: "ratini", mix: ["scraper", "water", "board", "stack"], gang: ["pigeon", "grease"], foes: 0.6, chase: 0, tint: "#ffe2c4", rain: 0, haze: 0,
       who: "socrates", line: "Found these hover bikes in a human garage. Been sitting there since before anybody's great-grandmother hatched. The best part? They still run!" },
  3: { length: 18500, gap: 1120, boss: "gator", mix: ["scraper", "water", "tower", "freeway", "board"], gang: ["pigeon", "tomcat", "grease"], foes: 0.8, chase: 1, tint: "#6f86c8", rain: 1, haze: 0.2,
       who: "petra", boat: true, line: "There's a storm over the harbor, so we're going by water. Jump the wreckage, and don't let them box you in." },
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
    // No buildings to dodge any more, so the villains carry the fight. f.foes sets how big the waves get.
    if (n > 0 || num > 2) k.wave(f.gang, d + 300, Math.round(1.6 + f.foes + r() * 0.8));
    if (f.gap > 1100 && n > 0) k.wave(f.gang, d + 300 + f.gap * 0.5, Math.round(1 + f.foes * 0.7));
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
export const FOES = {
  pigeon: { sheet: "henchPigeon", hp: 2, score: 200, speed: 200, fire: 1.5, wave: 58 },
  grease: { sheet: "henchGrease", hp: 2, score: 175, speed: 150, fire: 1.7, wave: 26 },
  wolf:   { sheet: "henchWolf", hp: 3, score: 300, speed: 430, fire: 0, wave: 12, ram: true },
  tomcat: { sheet: "henchTomcat", hp: 4, score: 320, hold: 960, fire: 1.5 },
  tire:   { sheet: "henchTire", hp: 6, score: 450, hold: 900, fire: 2.1, spread: true, size: 1.15 },
  ferret: { sheet: "henchFerret", hp: 4, score: 380, chase: 96, fire: 1.6 },
  // The big names ride hover disks. `tall` = height on screen. They take a beating and hang around until you win.
  ratini:   { art: "v_ratini", name: "RATINI", hp: 30, score: 1500, hold: 930, fire: 1.5, tall: 184 },
  gator:    { art: "v_gator", name: "SLUDGE GATOR", hp: 34, score: 1500, hold: 940, fire: 1.7, tall: 160, spread: true },
  fang:     { art: "v_fang", name: "GENERAL FANG", hp: 36, score: 1500, hold: 930, fire: 1.05, tall: 164 },
  ratchet:  { art: "v_ratchet", name: "LORD RATCHET", hp: 40, score: 1500, hold: 940, fire: 1.6, tall: 178, spread: true },
  grizz:    { art: "v_grizz", name: "OVERLORD GRIZZ", hp: 42, score: 1500, hold: 930, fire: 1.3, tall: 170 },
  tortoise: { art: "v_tortoise", name: "MORTAR-BACK TORTOISE", hp: 46, score: 1500, hold: 950, fire: 1.5, tall: 162, spread: true },
  lynx:     { art: "v_lynx", name: "RIOT-SHIELD LYNX", hp: 42, score: 1500, hold: 930, fire: 1.2, tall: 164 },
  pinfeather: { art: "p_pinfeather", name: "DR. PINFEATHER", hp: 38, score: 1500, hold: 950, fire: 1.3, tall: 118, spread: true, throws: "dynamite" },
  hobart:   { art: "p_hobart", name: "HOBART", hp: 50, score: 1500, hold: 920, fire: 1.0, tall: 178, throws: "feather" }
};
// Riders with a whole set of poses, painted standing on their own disk. up = how many picture pixels from the disk to the top of the head.
// 0 ready, 1 knees bent, 2 arm back, 3 lets it fly, 4 leans into the speed, 5 laughs, 6 takes a hit, 7 points and shouts / pushes the detonator
const POSED = {
  p_hobart: { w: 391, h: 339, ax: 205, ay: 291, up: 262, disk: 118 },
  p_pinfeather: { w: 338, h: 327, ax: 178, ay: 281, up: 272, disk: 104 }
};
export const BOMB = { max: 3, refill: 5, blast: 175, dmg: 8 };
export const FOE_SCALE = 0.52;

// The owner's bike art: one cell per rider, top row faces right, bottom row faces left.
// Spots are fractions of the cell, measured on the picture.
export const BIKE = { col: { cockatoo: 0, petra: 1, socrates: 2, betto: 3 }, cw: 560, ch: 372, w: 250, right: { tail: 0.118, nose: 0.955 }, left: { tail: 0.864, nose: 0.028 }, tailY: 0.805, noseY: 0.72 };
BIKE.h = BIKE.w * BIKE.ch / BIKE.cw;
const TURN = { cw: 330, ch: 400, k: { cockatoo: 0.626, petra: 0.597, socrates: 0.633, betto: 0.618 } }; // turn_*.webp: three views, and the size that matches the side view
const NOSE_X = 112, NOSE_ALT = BIKE.h * (1 - BIKE.noseY) - 3;
const BANDS = [80, 235, 390], BAND = 62; // the three heights Caliban's flame jet can burn
export const BODY = { half: 62, low: 0, high: 72, mid: 46 }; // what can get hit: the machine, not the feathers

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
    this.course = this.courses[flight] || (this.courses[flight] = this.makeCourse(flight));
    let cp = 0;
    plan.stops.forEach((c, i) => { if (dist >= c) cp = i; });
    this.section = cp;
    this.dist = plan.stops[cp];
    this.won = false;
    this.t = 0;
    this.speed = 300;
    this.obs = []; this.foes = []; this.gifts = []; this.shots = []; this.bombs = []; this.booms = []; this.chutes = [];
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

  makeCourse(flight) { return flight ? buildFlightCourse(flight) : buildCourse(); }

  syncRiders() {
    const { state } = this.env;
    [state.player, state.player2, state.player3, state.player4].forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      const r = this.riders[i];
      if (!r) this.riders[i] = { p, x: 340 - i * 60, alt: 170 + i * 60, z: PLANE, face: 1, turn: 1, back: 0, vx: 0, va: 0, down: 0, cd: 0, flash: 0 };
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
      const d = Math.abs(r.x - e.x) + Math.abs(r.alt - e.alt);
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
    const rapid = p.rapidTimer > 0, magic = rideMagic(p);
    r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.62 : 0.9);
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0);
    for (const va of rapid ? [-90, 0, 90] : [0]) {
      this.shots.push({ x: r.x + NOSE_X * r.face, alt: r.alt + NOSE_ALT, z: r.z, vx: 1180 * r.face, va, good: true, dmg, r, life: 1.3, color: KINDS[magic].color, magic, born: 1.3, seed: Math.random() });
    }
    r.muzzle = 0.07;
    r.kind = magic; sound.playMagic(magic);
  }

  // The second weapon (left trigger): lobbed at whoever is ahead of you. Everything near the bang gets hit, and enemy shots in it are gone.
  dropBomb(r) {
    if (!r || r.down > 0 || this.done || (this.t < 1.3 && this.plan.flight)) return false;
    if (r.bombs === undefined) r.bombs = BOMB.max;
    if (r.bombs <= 0) { const at = project(r.x, r.alt, r.z); this.env.fx.addPopup(at.x, at.y - 120, "BOMBS RELOADING", "#ff8c66", 15); sound.playUiSelect(); return false; }
    r.bombs--; if (!(r.bombT > 0)) r.bombT = BOMB.refill;
    const x = r.x + 40 * r.face, alt = r.alt + 34;
    let to = null, best = 1e9;
    for (const e of this.foes) { const d = (e.x - x) * r.face; if (e.hp > 0 && !FOES[e.kind].loot && d > 40 && e.x < 1250 && d + Math.abs(e.alt - alt) * 0.6 < best) { best = d + Math.abs(e.alt - alt) * 0.6; to = [e.x, e.alt + 45]; } }
    const b = this.boss; if (b && b.hp > 0 && b.intro <= 0 && (!to || this.foes.length === 0) && (b.x - x) * r.face > 40) to = [b.x, b.alt + 70];
    if (!to) to = [x + 430 * r.face, Math.max(30, alt - 150)];
    const T = clamp(Math.abs(to[0] - x) / 760, 0.34, 1.05);
    this.bombs.push({ x, alt, z: r.z, vx: (to[0] - x) / T, va: (to[1] - alt) / T + 450 * T, fuse: T, spin: 0, r });
    sound.playGrenadeLaunch ? sound.playGrenadeLaunch() : sound.playDash();
    return true;
  }

  moveBombs(dt) {
    for (const r of this.riders) {
      if (r.bombs === undefined) { r.bombs = BOMB.max; r.bombT = 0; }
      if (r.bombs < BOMB.max) { r.bombT -= dt; if (r.bombT <= 0) { r.bombs++; r.bombT = BOMB.refill; } }
    }
    for (const b of this.bombs) {
      b.fuse -= dt; b.spin += dt * 9; b.va -= 900 * dt; b.x += b.vx * dt; b.alt += b.va * dt;
      const boss = this.boss, near = (x, a, w, h) => Math.abs(x - b.x) < w && Math.abs(a - b.alt) < h;
      if (b.fuse <= 0 || this.foes.some((e) => e.hp > 0 && near(e.x, e.alt + 48, 62, 62)) || (boss && boss.hp > 0 && boss.intro <= 0 && near(boss.x, boss.alt + 90, 90, 100))) this.burst(b);
    }
    this.bombs = this.bombs.filter((b) => !b.gone);
  }

  burst(b) {
    const { fx, hooks } = this.env, at = project(b.x, b.alt, b.z), boss = this.boss;
    b.gone = true; sound.playExplosion(true); fx.shake(11, 0.25); hooks.rumble(0.5, 0.7, 180);
    fx.addShockwave(at.x, at.y, BOMB.blast * at.s, "#ffae36"); fx.addShockwave(at.x, at.y, BOMB.blast * 0.6 * at.s, "#ffffff"); fx.burstDebris(at.x, at.y, 18);
    this.booms.push({ x: b.x, alt: b.alt, z: b.z, at: this.env.state.time, big: true });
    const hit = (x, a, more = 0) => Math.hypot(x - b.x, a - b.alt) < BOMB.blast + more;
    for (const e of [...this.foes]) if (hit(e.x, e.alt + 48, FOES[e.kind].art ? 30 : 0)) this.hitFoe(e, BOMB.dmg, b.r);
    if (boss && boss.hp > 0 && boss.intro <= 0 && hit(boss.x, boss.alt + 90, 50)) this.hitBoss(BOMB.dmg, b.r);
    this.shots = this.shots.filter((s) => s.good || !hit(s.x, s.alt));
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
    e.hp -= wear(e, dmg); e.flash = 0.12;
    if (e.hp > 0) { sound.playMagicHit(); fx.addMagic(r && r.kind || "wind", at.x, at.y - 46, 76 * at.s); fx.burstSparks(at.x, at.y - 30, 5, "#ffffff"); return; }
    fx.addMagic(r && r.kind || "wind", at.x, at.y - 48, 150 * at.s); if (!FOES[e.kind].sheet) sound.playExplosion(false);
    if (FOES[e.kind].sheet) { countFreed(); sound.playWake(); cheer(); this.chutes.push({ sheet: FOES[e.kind].sheet, x: e.x, alt: e.alt + 30, t: 0 }); if (this.chutes.length > 7) this.chutes.shift(); }
    fx.addShockwave(at.x, at.y - 48, 84 * at.s, "#ff9f2e");
    fx.burstDebris(at.x, at.y - 48, 16);
    const big = Boolean(FOES[e.kind].art);
    this.booms.push({ x: e.x, alt: e.alt + 50 + big * 40, z: e.z, at: this.env.state.time, big });
    fx.shake(big ? 16 : 5, big ? 0.4 : 0.12);
    if (big) hooks.banner(FOES[e.kind].name, FOES[e.kind].beaten || "KNOCKED OUT OF THE SKY!", 1.8);
    hooks.kill(FOES[e.kind].score, at.x, at.y - 70);
    if (r) r.p.addSuper(12);
  }

  hitBoss(dmg, r) {
    const b = this.boss, { fx, hooks } = this.env;
    if (!b || b.hp <= 0 || b.intro > 0) return;
    b.hp = Math.max(0, b.hp - dmg / TUNE.hardBoss); b.flash = 0.08;
    if (r) r.p.addSuper(2.5);
    hooks.bossBar(b.hp / b.maxHp);
    if (b.hp < b.maxHp * 0.5) b.taunt = true;
    if (b.hp > 0) return;
    const at = project(b.x, b.alt, b.z);
    sound.playExplosion(true); sound.playVictory();
    fx.addShockwave(at.x, at.y - 90, 280, "#ffae36"); fx.addShockwave(at.x, at.y - 90, 170, "#ffffff");
    fx.burstDebris(at.x, at.y - 90, 44, ["#ffd166", "#ff9f2e", "#8a4b2a", "#5ceeff"]);
    fx.shake(24, 0.7);
    this.done = true; this.outro = 6; this.shots = []; this.foes = []; // long enough for his last words
    hooks.kill(3000, at.x, at.y - 170);
    hooks.bossBar(null);
    hooks.banner("🏆 SKIES CLEARED!", "EMPEROR CALIBAN IS GOING DOWN!", 3);
    if (hooks.say) hooks.say("defeat_caliban", "No... no! My beautiful EMPIRE!", "villain"); else hooks.quip("victory");
  }

  // How tall a building is drawn: it follows the picture.
  topOf(o) {
    if (o.kind !== "building") return o.h1;
    const img = ART[o.art], ratio = ok(img) ? img.naturalHeight / img.naturalWidth : 0.95;
    return Math.min(320, o.w * ratio * 1.02 - 20);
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
    for (const o of this.obs) o.x -= roll * o.par; // further away = slower
    for (const g of this.gifts) g.x -= roll;

    this.obs = this.obs.filter((o) => o.x > -900);

    // pickups
    for (const g of this.gifts) {
      for (const r of this.upRiders()) {
        if (g.got || Math.abs(g.x - r.x) > 84 || Math.abs(g.alt - r.alt - BODY.mid) > 72) continue;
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
    for (const c of this.chutes) { c.t += dt; c.alt -= 62 * dt; c.x -= roll * 0.42; }
    this.chutes = this.chutes.filter((c) => c.t < 5 && c.x > -200 && c.alt > -160);
    this.foes = this.foes.filter((e) => e.hp > 0 && e.x > -260);
    if (this.boss) this.moveBoss(dt);
    this.moveShots(dt);
    this.moveBombs(dt);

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
    let aa = clamp((inp.up || inp.climb ? 1 : 0) - (inp.down || inp.dive ? 1 : 0), -1, 1); // up / down, or jump / dash: same thing
    if (Math.abs(inp.stickAlt || 0) > 0.28) aa = inp.stickAlt;
    r.vx = lerp(r.vx, ax * 610 * quick, Math.min(1, dt * 15)); // quick on the stick: bikes answer right away
    r.va = lerp(r.va, aa * 600 * quick, Math.min(1, dt * 15));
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
    if (inp.shoot) this.shoot(r);
    if (inp.super) this.superMove(r);
  }

  spawnFoe(o) {
    const def = FOES[o.kind];
    this.foes.push({ ...o, x: def.chase ? -220 : 1440, hp: def.hp, t: Math.random() * 6, fire: 0.25 + Math.random() * 0.8, base: o.alt, flash: 0, stay: def.art ? 26 : 7, hx: def.art ? 0 : (Math.random() - 0.5) * 260, off: def.art ? 0 : (o.alt - 235) * 0.75, // everyone keeps his own spot in the formation
      maxHp: def.hp });
    if (def.art) { this.env.hooks.banner("LOOK WHO IT IS", def.name, 2); sound.playBossRoar(); }
  }

  fireAt(e, speed, spread = 0) {
    const r = this.nearestRider(e);
    if (!r) return;
    const dir = r.x > e.x ? 1 : -1, dx = r.x - e.x, da = r.alt + BODY.mid - (e.alt + 48), T = Math.max(0.35, Math.abs(dx) / speed);
    this.shots.push({ x: e.x + 50 * dir, alt: e.alt + 48, z: e.z, vx: speed * dir, va: clamp(da / T, -260, 260) + spread, good: false, life: 4, color: "#ffb347", look: FOES[e.kind] && FOES[e.kind].throws, spin: Math.random() * 6 });
  }

  moveFoe(e, dt) {
    const def = FOES[e.kind];
    e.t += dt; e.flash = Math.max(0, e.flash - dt);
    const r = this.nearestRider(e);
    if (def.chase) {
      e.stay -= dt;
      const tx = e.stay > 0 ? def.chase + Math.sin(e.t * 1.1) * 26 : -400;
      e.x += clamp(tx - e.x, -300 * dt, 260 * dt);
      if (r) { e.base += clamp(r.alt - e.base, -80 * dt, 80 * dt); }
      e.alt = e.base + Math.sin(e.t * 2.6) * 16;
    } else if (def.hold) {
      e.stay -= dt;
      const tx = e.stay > 0 ? def.hold + e.hx + Math.sin(e.t * 0.9) * (def.art ? 90 : 40) : -400;
      e.x += clamp(tx - e.x, -330 * dt, 330 * dt);
      if (r) { e.base += clamp(clamp(r.alt + e.off, 20, 400) - e.base, -70 * dt, 70 * dt); }
      e.alt = e.base + Math.sin(e.t * 2.4) * 18;
    } else {
      e.x -= def.speed * dt;
      e.alt = e.base + Math.sin(e.t * (def.wave > 40 ? 2.6 : 1.8)) * def.wave;
      if (def.ram && r && e.x > r.x) { e.base += clamp(r.alt - e.base, -150 * dt, 150 * dt); }
    }
    // Give everybody elbow room, and a boss even more, so nobody hides behind anybody.
    if (!def.art) for (const o of this.foes) {
      if (o === e || o.hp <= 0) continue;
      const big = FOES[o.kind].art, rx = big ? 170 : 90, ra = big ? 190 : 95, dx = e.x - o.x, da = e.alt - o.alt - (big ? 40 : 0);
      if (Math.abs(dx) < rx && Math.abs(da) < ra) { e.x += (dx >= 0 ? 1 : -1) * dt * (big ? 150 : 60); e.base = clamp(e.base + (da >= 0 ? 1 : -1) * dt * (big ? 170 : 110), 10, 420); }
    }
    e.alt = clamp(e.alt, 10, def.art ? 300 : 430);
    if (e.kind === "ratini" && e.x < 1230 && e.hp > 0 && this.env.hooks.ratini) this.env.hooks.ratini(dt, e.hp / def.hp);
    if (def.fire && e.x < 1230 && (def.chase ? e.x > 20 : e.x > 420)) {
      e.fire -= dt;
      if (e.fire <= 0) { e.fire = def.fire + Math.random() * 0.7; e.atk = 0.3; for (const v of def.spread ? [-120, 0, 120] : [0]) this.fireAt(e, def.spread ? 440 : 520, v); sound.playLaser(); }
    }
    e.atk = Math.max(0, (e.atk || 0) - dt);
    for (const rr of this.upRiders()) {
      if (Math.abs(e.x - rr.x) < 84 && Math.abs(e.alt + 48 - rr.alt - BODY.mid) < 62) {
        if (this.hurt(rr)) this.hitFoe(e, 2, rr);
      }
    }
  }

  startBoss() {
    const hp = 100; // more players: see TUNE.hardBossBy
    this.boss = { x: 1700, alt: 150, z: PLANE, hp, maxHp: hp, t: 0, intro: 2.8, wait: 1.2, n: 0, flash: 0, beam: null, ram: null };
    this.env.hooks.bossIntro("⚠ EMPEROR CALIBAN: LAST FLIGHT OF THE HOVER-THRONE");
  }

  moveBoss(dt) {
    const b = this.boss, { fx } = this.env;
    if (b.hp <= 0) return;
    b.t += dt; b.flash = Math.max(0, b.flash - dt); b.atk = Math.max(0, (b.atk || 0) - dt);
    // He is far too refined to talk over anybody: each line waits until the heroes have finished.
    if (b.intro < 0.4 && !b.hi && this.quiet()) { b.hi = true; this.env.hooks.say("caliban_intro", "They left this city, darling. I merely... kept it.", "villain"); }
    else if (b.hi && b.taunt && !b.said && this.quiet()) { b.said = true; this.env.hooks.say("caliban_half", "You want them back? You'd be pets again. Every last one of you.", "villain"); }
    if (b.intro > 0) { b.intro -= dt; b.x = lerp(b.x, 1030, Math.min(1, dt * 2.4)); return; }
    const rage = b.hp < b.maxHp * 0.45;
    const r = this.nearestRider(b);
    const home = 1030 + Math.sin(b.t * 0.7) * 50;
    if (b.ram) { this.moveRam(b, home, dt); return; }
    b.x = lerp(b.x, home, Math.min(1, dt * 4));
    b.alt = 130 + Math.sin(b.t * 1.25) * 95;
    if (b.beam) {
      const m = b.beam; m.t += dt;
      const live = m.t > m.warn && m.t < m.warn + m.hold;
      if (live && !m.lit) { m.lit = true; sound.playExplosion(true); fx.shake(12, 0.4); }
      if (live) {
        for (const rr of this.upRiders()) for (const a of m.bands) if (Math.abs(rr.alt + BODY.mid - 10 - a) < BAND + 26 && rr.x < b.x) this.hurt(rr);
        for (const a of m.bands) { const at = project(200 + Math.random() * 800, a + (Math.random() - 0.5) * BAND * 2, PLANE); fx.burstSparks(at.x, at.y, 1, "#ffae36"); }
      }
      if (m.t > m.warn + m.hold) { b.beam = null; b.wait = rage ? 0.7 : 1.1; }
      return;
    }
    b.wait -= dt;
    if (b.wait > 0) return;
    const nearBand = r ? BANDS.reduce((a, h) => (Math.abs(h - r.alt - BODY.mid) < Math.abs(a - r.alt - BODY.mid) ? h : a)) : BANDS[1];
    const move = b.n++ % 4;
    if (move === 0) {
      // throne cannons: a fan of bolts
      b.atk = 0.5;
      for (const s of rage ? [-190, -95, 0, 95, 190] : [-130, 0, 130]) this.fireAt({ x: b.x - 70, alt: b.alt + 50, z: b.z }, 500, s);
      sound.playLaser();
      b.wait = rage ? 0.9 : 1.3;
    } else if (move === 1) {
      const bands = [nearBand]; // burns the height you're flying at
      if (rage) bands.push(BANDS.filter((h) => h !== nearBand)[b.n % 2]);
      b.beam = { t: 0, warn: rage ? 0.95 : 1.2, hold: 0.8, bands };
      sound.playBossRoar();
    } else if (move === 2) {
      // jetpack guards, one of them from behind
      this.spawnFoe({ kind: rage ? "wolf" : "pigeon", z: PLANE, alt: 250 });
      this.spawnFoe({ kind: rage ? "ferret" : "grease", z: PLANE, alt: 120 });
      b.wait = rage ? 1.6 : 2.2;
    } else {
      b.ram = { t: 0, warn: rage ? 0.8 : 1.05, alt: r ? clamp(r.alt - 20, 20, 300) : 150, back: false };
      sound.playBossRoar();
    }
  }

  quiet() { const { talking, hooks } = this.env; return Boolean(hooks.say) && !(talking && ["villain", ...this.riders.map((r) => r.p.characterId)].some((id) => talking(id))); }

  // He lines the throne up with your height, then comes straight through it.
  moveRam(b, home, dt) {
    const m = b.ram; m.t += dt;
    if (m.t < m.warn) {
      b.alt = lerp(b.alt, m.alt, Math.min(1, dt * 6));
      b.x = lerp(b.x, 1120, Math.min(1, dt * 5));
      return;
    }
    if (!m.back) {
      b.x -= 1050 * dt;
      for (const rr of this.upRiders()) if (Math.abs(rr.x - b.x) < 130 && rr.alt + BODY.high > b.alt - 5 && rr.alt < b.alt + 185) this.hurt(rr);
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
        // Shots curve a little toward whoever you are pointing at.
        let best = null, bd = 420;
        for (const e of this.foes) {
          const ahead = (e.x - s.x) * Math.sign(s.vx), off = e.alt + 48 - s.alt;
          if (e.hp > 0 && ahead > 20 && ahead < bd && Math.abs(off) < 95) { bd = ahead; best = off; }
        }
        if (best !== null) s.alt += clamp(best, -90 * dt, 90 * dt);
      }
      s.x += s.vx * dt; s.alt += s.va * dt;
      if (s.x > 1420 || s.x < -80) s.life = 0;
      if (s.life <= 0) continue;
      if (s.good) {
        for (const e of this.foes) {
          const big = FOES[e.kind].art ? 1 : 0;
          if (e.hp > 0 && e.x < 1255 && Math.abs(e.x - s.x) < (FOES[e.kind].half || 50 + big * 16) && Math.abs(e.alt + 48 + big * 34 - s.alt) < 56 + big * 34) { this.hitFoe(e, s.dmg, s.r); s.life = 0; break; }
        }
        const b = this.boss;
        if (s.life > 0 && b && b.hp > 0 && b.intro <= 0 && Math.abs(b.x - s.x) < 92 && s.alt > b.alt - 14 && s.alt < b.alt + 205) {
          s.life = 0;
          const at = project(s.x, s.alt, s.z);
          fx.burstSparks(at.x, at.y, 5, "#ffd166");
          this.hitBoss(s.dmg, s.r);
        }
      } else {
        for (const r of this.upRiders()) {
          if (Math.abs(r.x - s.x) < BODY.half && Math.abs(r.alt + BODY.mid - s.alt) < 36) { this.hurt(r); s.life = 0; break; }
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

    // Scenery first, far row then near row. Then everybody, all on the same plane, with the bikes on top.
    for (const o of [...this.obs].sort((a, b) => a.par - b.par)) if (o.x < 1900 && o.x > -700) this.drawScenery(ctx, o);
    const b = this.boss;
    if (b && b.ram && b.ram.t < b.ram.warn) this.drawRamBand(ctx, b, time);
    if (b && b.beam) for (const a of b.beam.bands) this.drawBeam(ctx, b, a, time);
    for (const g of this.gifts) if (g.x < 1500) this.drawGift(ctx, g, time);
    for (const c of this.chutes) { const at = project(c.x, c.alt, PLANE); drawChute(ctx, this.env.assets, c.sheet, at.x, at.y, c.t, 0.92); }
    if (b) this.drawBossArt(ctx, b, time);
    for (const e of [...this.foes].sort((p, q) => q.maxHp - p.maxHp)) this.drawFoe(ctx, e, time); // bosses behind, small ones in front
    [...this.riders].reverse().forEach((r) => { if (r.down <= 0) this.drawRider(ctx, r, this.riders.indexOf(r), time); });
    for (const s of this.shots) this.drawShot(ctx, s);
    for (const b of this.bombs) this.drawBomb(ctx, b, time);
    this.booms = this.booms.filter((x) => time - x.at < 0.5);
    for (const x of this.booms) this.drawBoom(ctx, x, time);

    this.drawForeground(ctx, time);
    this.drawWeather(ctx, time);
    drawFX(ctx, fx);
    this.drawWarnings(ctx, time, inputKind);
    if (!this.done) this.drawRack(ctx, inputKind);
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

  drawScenery(ctx, o) {
    const at = project(o.x, 0, o.z), img = hazed(o.art, "#94718a", o.par < 0.85 ? 0.42 : 0.28);
    if (!img || !(img.width || ok(img))) return;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    ctx.save();
    ctx.translate(at.x, at.y); ctx.scale(o.flip ? -at.s : at.s, at.s);
    if (o.kind === "prop") { const h = o.h1 + 170, w = h * iw / ih; ctx.drawImage(img, -w * 0.5, -o.h1 - 14, w, h); ctx.restore(); return; }
    const top = this.topOf(o), w = o.w, h = w * ih / iw, foot = 240;
    ctx.drawImage(img, -w * 0.5, -top, w, h);
    // Carry the walls down into the haze by repeating a band of the building's own upper windows.
    for (let y = -top + h - 2; y < foot; y += h * 0.3) ctx.drawImage(img, 0, ih * 0.5, iw, ih * 0.3, -w * 0.5, y, w, h * 0.3 + 2);
    const fog = ctx.createLinearGradient(0, -60, 0, 140);
    fog.addColorStop(0, "rgba(72,52,68,0)"); fog.addColorStop(1, "rgba(72,52,68,0.85)");
    ctx.fillStyle = fog; ctx.fillRect(-w * 0.5, -60, w, Math.max(0, Math.max(foot, h - top) + 60 + h * 0.3));
    ctx.restore();
  }

  drawRider(ctx, r, i, time) {
    const p = r.p;
    const at = project(r.x, r.alt + Math.sin(time * 4 + i * 2) * 3, r.z);
    if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.save();
    ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    const face = r.turn >= 0 ? 1 : -1, spot = face > 0 ? BIKE.right : BIKE.left, id = BIKE.col[p.characterId] === undefined ? "cockatoo" : p.characterId, col = BIKE.col[id];
    ctx.translate(0, -BIKE.h * 0.4); ctx.rotate(clamp(-r.va * 0.00034, -0.2, 0.2) * face + clamp(r.vx * 0.00009, -0.05, 0.05)); ctx.translate(0, BIKE.h * 0.4);
    const turning = Math.abs(r.turn) < 0.78 && ok(ART[`turn_${id}`]);
    if (turning) { // swinging around: three quarter view, straight at you, three quarter view the other way
      const f = r.turn > 0.26 ? 0 : r.turn < -0.26 ? 2 : 1, k = TURN.k[id], cw = TURN.cw * k, ch = TURN.ch * k;
      ctx.drawImage(ART[`turn_${id}`], ...hiCell(ART[`turn_${id}`], f * TURN.cw, 0, TURN.cw, TURN.ch), -cw * 0.5, -ch + 10, cw, ch);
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
        ctx.drawImage(wind, ...hiCell(wind, sx, 0, BIKE.cw, BIKE.ch), -BIKE.w * 0.5, -BIKE.h, BIKE.w, BIKE.h);
        if (this.env.talking && this.env.talking(p.characterId)) {
          ctx.save(); ctx.translate(-BIKE.w * 0.5, -BIKE.h); ctx.scale(BIKE.w / BIKE.cw, BIKE.h / BIKE.ch); flapRider(ctx, wind, col, sx, talkOpen(time)); ctx.restore();
        }
      } else if (ok(ART.bikes)) ctx.drawImage(ART.bikes, ...hiCell(ART.bikes, col * BIKE.cw, face > 0 ? 0 : BIKE.ch, BIKE.cw, BIKE.ch), -BIKE.w * 0.5, -BIKE.h, BIKE.w, BIKE.h);
    }
    if (r.muzzle > 0) {
      ctx.save(); ctx.translate(BIKE.w * (spot.nose - 0.5) - face * 5, -BIKE.h * (1 - BIKE.noseY)); ctx.scale(face, 1);
      drawBurst(ctx, r.kind || "wind", 14, 0, 88, 1 - r.muzzle / 0.07);
      ctx.restore();
    }
    if (p.shieldCharges > 0) { ctx.strokeStyle = "rgba(139,242,153,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -72, 146, 92, 0, 0, 7); ctx.stroke(); }
    if (r.flash > 0) { ctx.fillStyle = `rgba(255,70,50,${r.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(0, -70, 132, 84, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (this.riders.length > 1 && !r.way) {
      const y = at.y - (BIKE.h + 24) * at.s;
      ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(at.x - 15, y, 30, 17);
      ctx.fillStyle = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"][i]; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(`P${i + 1}`, at.x, y + 13);
    }
  }

  drawFoe(ctx, e, time) {
    if (FOES[e.kind].art) { this.drawHeavy(ctx, e, time); return; }
    const def = FOES[e.kind], { assets } = this.env, at = project(e.x, e.alt, e.z), dir = def.chase ? 1 : -1, k = at.s * (def.size || 1);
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
    if (e.kind === "ratini") { this.drawRobot(ctx, e, time, def, at); return; }
    if (!ok(img)) return;
    if (POSED[def.art]) { this.drawPosedHeavy(ctx, e, time, def, POSED[def.art], img, at); return; }
    const h = def.tall, w = h * img.naturalWidth / img.naturalHeight, r = Math.max(56, w * 0.46);
    ctx.save();
    ctx.translate(at.x + (e.flash > 0 ? Math.sin(time * 90) * 3 : 0), at.y); ctx.scale(at.s, at.s); ctx.rotate(Math.sin(e.t * 1.7) * 0.03);
    this.disk(ctx, r, time);
    ctx.drawImage(img, -w * 0.5, -h + 7, w, h);
    if (e.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(img, -w * 0.5, -h + 7, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(-46, -h - 12, 92, 8); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-45, -h - 11, 90 * Math.max(0, e.hp / e.maxHp), 6);
    ctx.restore();
  }

  // What a big rider is up to: wobble, wind up, throw, lean, laugh, get hit. Shared by all of them.
  act(e, time) {
    const a = e.act || (e.act = { t: time, x: e.x, v: 0, hurt: 0, calm: 0, laugh: 0, throwT: 0, pose: 0, held: 0, tilt: 0, pop: 0, seen: 0 }), dt = clamp(time - a.t, 0, 0.1); a.t = time; a.dt = dt;
    if (dt > 0) a.v = lerp(a.v, (e.x - a.x) / dt, Math.min(1, dt * 6)); a.x = e.x;
    for (const k of ["hurt", "calm", "laugh", "throwT", "pop"]) a[k] = Math.max(0, a[k] - dt);
    if (e.flash > 0 && a.calm <= 0) { a.hurt = 0.34; a.calm = 1.7; } // a big reaction now and then, not on every bullet
    if (e.atk > a.seen) a.throwT = 0.42; a.seen = e.atk || 0;
    if (this.riders.some((r) => r.flash > 0.2) && a.laugh <= 0) a.laugh = 1.3;
    let pose = Math.sin(e.t * 2.6) > 0.2 ? 1 : 0;
    if (Math.sin(e.t * 0.83 + 2) > 0.86) pose = 7;
    if (Math.abs(a.v) > 150) pose = 4;
    if (a.laugh > 0) pose = 5;
    if (e.fire < 0.34 && e.x < 1230 && e.x > 420) pose = 2;
    if (a.throwT > 0) pose = 3;
    if (a.hurt > 0) pose = 6;
    a.held += dt; if (pose < 2 && a.pose < 2 && a.held < 0.5) pose = a.pose;
    if (pose !== a.pose) { a.pose = pose; a.held = 0; a.pop = 0.14; }
    a.tilt = lerp(a.tilt, clamp(a.v * 0.0007, -0.2, 0.2) + Math.sin(e.t * 1.7) * 0.045, Math.min(1, dt * 8));
    return a;
  }

  disk(ctx, r, time) {
    ctx.save(); ctx.translate(0, 10); ctx.rotate(Math.PI / 2); drawFire(ctx, "cruise", time, 92); ctx.restore();
    const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, "#3c4654"); g.addColorStop(0.45, "#c4d0dc"); g.addColorStop(1, "#465160");
    ctx.fillStyle = "#1d232c"; ctx.beginPath(); ctx.ellipse(0, 7, r, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff9d3c"; ctx.beginPath(); ctx.ellipse(0, 5, r * 0.98, r * 0.19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.19, 0, 0, 7); ctx.fill();
  }

  // Ratini flies in his whole robot, standing on a disk.
  drawRobot(ctx, e, time, def, at) {
    const a = this.act(e, time), pose = [4, 4, 5, 6, 4, 4, 7, 6][a.pose], h = def.tall, sq = 1 + Math.sin((a.pop / 0.14) * Math.PI) * 0.04, laugh = a.pose === 5 ? Math.abs(Math.sin(time * 13)) * 5 : 0;
    ctx.save(); ctx.translate(at.x + (e.flash > 0 ? Math.sin(time * 90) * 3 : 0), at.y); ctx.scale(at.s, at.s); ctx.rotate(a.tilt); this.disk(ctx, 72, time);
    ctx.save(); ctx.translate(0, 8 - laugh); ctx.scale(1 / sq, sq); drawRatini(ctx, { facing: -1, pose, spin: time * (a.throwT > 0 ? 30 : 15), k: h / 350, flash: e.flash > 0 ? 0.45 : 0, fast: a.throwT > 0 || a.pose === 2 }); ctx.restore();
    ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(-46, -h - 14, 92, 8); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-45, -h - 13, 90 * Math.max(0, e.hp / e.maxHp), 6);
    ctx.restore();
  }

  drawPosedHeavy(ctx, e, time, def, S, img, at) {
    const a = this.act(e, time), pose = a.pose, k = def.tall / S.up;
    const sq = 1 + Math.sin((a.pop / 0.14) * Math.PI) * 0.05, bounce = pose === 5 ? Math.abs(Math.sin(time * 13)) * 5 : 0;
    ctx.save(); ctx.translate(at.x + (e.flash > 0 ? Math.sin(time * 90) * 3 : 0), at.y); ctx.scale(at.s, at.s); ctx.rotate(a.tilt);
    ctx.save(); ctx.translate(0, 8 * k + 4); ctx.rotate(Math.PI / 2); drawFire(ctx, "cruise", time, 92 * Math.max(0.75, k)); ctx.restore();
    const put = () => ctx.drawImage(img, ...hiCell(img, pose % 4 * S.w, (pose >> 2) * S.h, S.w, S.h), -S.ax * k, -S.ay * k - bounce, S.w * k, S.h * k);
    ctx.save(); ctx.scale(1 / sq, sq); ctx.imageSmoothingQuality = "high"; put();
    if (e.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45; put(); } ctx.restore();
    const h = def.tall; ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(-46, -h - 16, 92, 8); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-45, -h - 15, 90 * Math.max(0, e.hp / e.maxHp), 6);
    ctx.restore();
  }

  drawBossArt(ctx, b, time) {
    const at = project(b.x, b.alt, b.z), img = ART.p_caliban;
    if (!ok(img)) return;
    // 0 sneers, 1 sits back, 2 leans in, 3 and 4 laugh, 5 fires the crest, 6 hit, 7 charges
    const a = b.act || (b.act = { t: time, x: b.x, v: 0, hurt: 0, calm: 0, laugh: 0, tilt: 0, pose: 0, pop: 0 }), dt = clamp(time - a.t, 0, 0.1); a.t = time;
    if (dt > 0) a.v = lerp(a.v, (b.x - a.x) / dt, Math.min(1, dt * 5)); a.x = b.x;
    for (const k of ["hurt", "calm", "laugh", "pop"]) a[k] = Math.max(0, a[k] - dt);
    if (b.flash > 0 && a.calm <= 0) { a.hurt = 0.32; a.calm = 1.9; }
    if (this.riders.some((r) => r.flash > 0.2) && a.laugh <= 0) a.laugh = 1.6;
    const talking = this.env.talking && this.env.talking("villain"), charging = b.ram && b.ram.t < b.ram.warn, dash = b.ram && !charging && !b.ram.back, ha = Math.sin(time * 15) > 0 ? 3 : 4;
    let pose = [0, 1, 0, 2][Math.floor(time * 0.9) % 4];
    if (talking) pose = talkOpen(time) > 0.35 ? 4 : 2;
    if (a.laugh > 0) pose = ha;
    if (b.atk > 0 || b.beam) pose = 5;
    if (charging) pose = 1;
    if (dash) pose = 7;
    if (a.hurt > 0) pose = 6;
    if (this.done) pose = Math.sin(time * 18) > 0 ? 6 : 3;
    if (pose !== a.pose) { a.pose = pose; a.pop = 0.13; }
    const lean = (dash ? -0.2 : charging ? 0.17 : 0) + clamp(a.v * 0.0005, -0.14, 0.14) + (b.beam ? -0.05 : 0) + Math.sin(time * 2) * 0.035; a.tilt = lerp(a.tilt, lean, Math.min(1, dt * 9));
    const k = 232 / 325, w = 470, h = 360, sq = 1 + Math.sin((a.pop / 0.13) * Math.PI) * 0.03;
    ctx.save();
    ctx.translate(at.x + (charging ? (Math.random() - 0.5) * 9 : 0) + (a.hurt > 0 ? a.hurt * 40 : 0), at.y - 107 * at.s); ctx.scale(at.s, at.s);
    ctx.rotate((b.spin || 0) + a.tilt);
    ctx.scale(-1, 1); // the art faces right; he faces you
    ctx.save(); ctx.translate(-107, 76); ctx.scale(-1, 1); drawFire(ctx, b.ram ? "boost" : "cruise", time, b.ram ? 190 : 120); ctx.restore();
    ctx.scale(1 / sq, sq); ctx.imageSmoothingQuality = "high";
    const put = () => ctx.drawImage(img, ...hiCell(img, pose % 4 * w, (pose >> 2) * h, w, h), -(56 + 178) * k, -(30 + 162) * k, w * k, h * k);
    put();
    if (b.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.4; put(); }
    ctx.restore();
  }

  // Red band across the height he is about to charge through.
  drawRamBand(ctx, b, time) {
    const m = b.ram, n = project(640, m.alt, PLANE), f = project(640, m.alt + 180, PLANE);
    ctx.fillStyle = `rgba(255,60,40,${0.12 + Math.abs(Math.sin(time * 14)) * 0.2})`; ctx.fillRect(0, f.y, W, n.y - f.y);
    ctx.fillStyle = "#fff"; ctx.font = "900 20px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("⚠ HE'S CHARGING: MOVE ⚠", 430, (f.y + n.y) / 2 + 7);
  }

  // The throne's flame jet: burns one height right across the screen.
  drawBeam(ctx, b, alt, time) {
    const m = b.beam, live = m.t > m.warn, mid = project(640, alt, PLANE), half = BAND * mid.s, start = project(b.x, alt, PLANE).x - 60;
    if (!live) {
      ctx.fillStyle = `rgba(255,60,40,${0.14 + Math.abs(Math.sin(time * 14)) * 0.24})`; ctx.fillRect(0, mid.y - half, W, half * 2);
      ctx.fillStyle = "#fff"; ctx.font = "900 20px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("⚠ CLIMB OR DIVE ⚠", 430, mid.y + 7);
      return;
    }
    for (const [k, color] of [[1.12, "rgba(255,110,30,0.6)"], [0.78, "rgba(255,190,70,0.85)"], [0.4, "rgba(255,250,220,0.95)"]]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(start, mid.y);
      const edge = (x, side) => { const open = Math.min(1, (start - x) / 190 + 0.2); return open * (half + Math.sin(x * 0.021 + time * 26 + side) * 9 + Math.sin(x * 0.057 + time * 41 + side) * 6) * k; };
      for (let x = start; x >= -20; x -= 14) ctx.lineTo(x, mid.y - edge(x, 0));
      for (let x = -20; x <= start; x += 14) ctx.lineTo(x, mid.y + edge(x, 2));
      ctx.fill();
    }
  }

  drawBomb(ctx, b, time) {
    const at = project(b.x, b.alt, b.z), img = ART.bomb;
    ctx.save(); ctx.translate(at.x, at.y); ctx.rotate(b.spin); const n = 46 * at.s;
    if (ok(img)) ctx.drawImage(img, -n / 2, -n / 2, n, n * img.naturalHeight / img.naturalWidth); else { ctx.fillStyle = "#23262d"; ctx.beginPath(); ctx.arc(0, 0, n * 0.4, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = Math.sin(time * 40) > 0 ? "#ffd166" : "#ff7a2e"; ctx.beginPath(); ctx.arc(n * 0.18, -n * 0.46, 5 + Math.random() * 3, 0, 7); ctx.fill();
    ctx.restore();
  }

  // How many bombs are left, bottom middle. The next one fills up like a clock.
  drawRack(ctx, kind) {
    const key = { xbox: "LT", playstation: "L2", touch: "BOMB" }[kind] || "G", two = this.riders.length > 1;
    this.riders.forEach((r, i) => {
      const x0 = (this.riders.length > 2 ? [440, 630, 820, 1010][i] + (this.riders.length === 3 ? 95 : 0) : W / 2 + (two ? (i ? 105 : -105) : 0)), y = 694, n = r.bombs === undefined ? BOMB.max : r.bombs;
      ctx.fillStyle = "rgba(8,12,18,0.72)"; ctx.beginPath(); ctx.roundRect(x0 - 92, y - 17, 184, 34, 17); ctx.fill();
      ctx.font = "900 14px Inter, sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = "#ffd166"; ctx.fillText(two ? `P${i + 1} BOMBS` : `${key} BOMBS`, x0 - 78, y + 5);
      for (let j = 0; j < BOMB.max; j++) {
        const x = x0 + 24 + j * 25; ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
        if (j < n) { if (ok(ART.bomb)) ctx.drawImage(ART.bomb, x - 12, y - 12, 24, 24); else { ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); } }
        else if (j === n) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 9, -1.57, -1.57 + 6.28 * (1 - clamp((r.bombT || 0) / BOMB.refill, 0, 1))); ctx.stroke(); }
      }
    });
  }

  drawShot(ctx, s) {
    const at = project(s.x, s.alt, s.z);
    if (s.look) { this.drawThrown(ctx, s, at); return; }
    if (s.magic && drawMagic(ctx, s.magic, at.x, at.y, Math.atan2(-(s.va || 0), s.vx), { size: at.s * 1.05, age: s.born - s.life, time: this.t, seed: s.seed })) return;
    const w = 100 * at.s, h = 40 * at.s;
    ctx.drawImage(bolt(s.color, Boolean(s.good)), at.x - w / 2, at.y - h / 2, w, h);
  }

  // What the big two throw: Hobart's steel feathers and Pinfeather's dynamite.
  drawThrown(ctx, s, at) {
    ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    if (s.look === "feather") {
      ctx.rotate(Math.atan2(-s.va, s.vx)); const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, "#f4f8fc"); g.addColorStop(0.5, "#9aa6b4"); g.addColorStop(1, "#5b6675");
      ctx.fillStyle = "rgba(255,190,90,0.35)"; ctx.beginPath(); ctx.ellipse(-30, 0, 46, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = g; ctx.strokeStyle = "#39424e"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(36, 0); ctx.quadraticCurveTo(8, -12, -30, -4); ctx.lineTo(-36, 0); ctx.lineTo(-30, 4); ctx.quadraticCurveTo(8, 12, 36, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-34, 0); ctx.stroke();
    } else {
      ctx.rotate(s.spin + s.life * 9); const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, "#ff7a5e"); g.addColorStop(0.4, "#d42a22"); g.addColorStop(1, "#7e1210");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-24, -8, 48, 16, 4); ctx.fill(); ctx.fillStyle = "rgba(60,8,8,0.6)"; ctx.fillRect(-13, -8, 3, 16); ctx.fillRect(10, -8, 3, 16);
      ctx.strokeStyle = "#c9a26a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(32, -2, 34, -9); ctx.stroke();
      ctx.globalCompositeOperation = "lighter"; for (const [q, c] of [[13, "rgba(255,120,40,0.55)"], [7, "rgba(255,220,120,0.95)"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(35, -10, q * (0.8 + Math.random() * 0.5), 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  drawGift(ctx, g, time) {
    const { assets } = this.env, at = project(g.x, g.alt + Math.sin(time * 3 + g.d) * 5, g.z);
    const big = g.kind !== "vial", size = (big ? 54 : 32) * at.s;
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
  }

  drawHint(ctx, kind) {
    const rows = {
      xbox: [["LEFT STICK", "Fly up, down, forward, back"], ["A  /  B", "Also climb / dive"], ["RT", "Fire the cannons"], ["LT", "Throw a bomb"], ["HOLD LEFT", "Turn and shoot behind you"], ["Y", "Super move"]],
      playstation: [["LEFT STICK", "Fly up, down, forward, back"], ["✕  /  ○", "Also climb / dive"], ["R2", "Fire the cannons"], ["L2", "Throw a bomb"], ["HOLD LEFT", "Turn and shoot behind you"], ["△", "Super move"]],
      touch: [["STICK", "Fly up, down, forward, back"], ["JUMP / DASH", "Also climb / dive"], ["FIRE", "Fire the cannons"], ["BOMB", "Throw a bomb"], ["HOLD LEFT", "Turn and shoot behind you"], ["SUPER", "Super move"]],
      keyboard: [["W A S D", "Fly up, down, forward, back"], ["SPACE / SHIFT", "Also climb / dive"], ["CLICK or F", "Fire the cannons"], ["RIGHT CLICK or G", "Throw a bomb"], ["HOLD A", "Turn and shoot behind you"], ["R", "Super move"]]
    }[kind] || [];
    ctx.globalAlpha = Math.min(1, this.hintT);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(W / 2 - 235, 484, 470, 181, 12); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    rows.forEach(([k, v], i) => {
      ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, W / 2 - 40, 513 + i * 27);
      ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, W / 2 - 20, 513 + i * 27);
    });
    ctx.globalAlpha = 1;
  }
}
