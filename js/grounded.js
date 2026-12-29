// GROUNDED (Level 9): shot down on the way to City Hall. No helium, so the hover bikes drop a tread at the back and crawl over the badlands.
// It plugs into the game the same way SkyRun and Climb do.
//
// Coordinates: x is along the valley, z is depth (0 = nearest the camera, 1 = far side), h is height above the valley floor.
// On screen: across = x, down = GY - z * DEPTH - h. Nothing shrinks sideways with distance, so the ground can be painted once in tiles and slid along.
// The layout is all in the lists below: HILLS, CRACKS, RAMPS, STUFF (wrecks and traps), CREW, SIGNS, LOOT, STOPS.
import { wear } from "./feel.js?v=574";
import { sound } from "./audio.js?v=574";
import { hiPic } from "./hires.js?v=574";
import { KINDS, drawBurst, drawMagic } from "./magic.js?v=574";
import { ART, BIKE, clamp, drawFire, lerp, ok, rideMagic } from "./skyrun.js?v=574";
import { cheer, countFreed, drawConfetti } from "./redeyes.js?v=574";
import { flapRider, talkOpen } from "./beaks.js?v=574";

const W = 1280, H = 720, GY = 628, DEPTH = 206, TAU = Math.PI * 2;
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
const SPEED = 335, FAST = 540, GRAV = 1050;
const GRACE = 0.06; // how far over the edge of a bridge you can hang before you drop (the road is 1 wide)
const CAMP = 23000, GATE = 23720, END = 39400, FUSE = 66; // FUSE = seconds until the bombers flatten the valley

// The road: [x, height]. It rolls smoothly from one point to the next.
const HILLS = [[-900, 260], [-300, 60], [200, 0], [900, 0], [1350, 70], [1750, 25], [2350, 175], [2850, 60], [3500, 265], [4050, 110], [4550, 190], [5150, 20], [7100, 20], [7600, 110], [8200, 110], [8800, 10], [11400, 10],
  [12050, 250], [12450, 250], [12850, 90], [13500, 370], [13950, 370], [14350, 170], [15000, 440], [15700, 440], [16500, 60], [17200, 30], [21200, 30], [21900, 120], [22400, 80], [24400, 80], [25000, 0], [25700, 150], [26400, 20], [28600, 20],
  [29200, 230], [29900, 40], [30700, 210], [31500, 30], [34200, 30], [34900, 200], [35600, 60], [37600, 60], [38600, 330], [39300, 400], [40800, 420]];
// Cracks in the ground: [from x, to x, [safe strip from z, to z], "wood" if the strip is a plank bridge]. No strip = you have to jump it.
const CRACKS = [[5600, 6250, [0.62, 1.05]], [7750, 8150, [-9, 0.36]], [9300, 10150, [0.4, 0.8], "wood"], [10780, 11070, null], [16900, 17500, [-9, 0.32]], [18150, 18800, [0.68, 1.05]], [19400, 20400, [0.29, 0.69], "wood"], [20940, 21230, null], [27200, 27520, null], [32300, 32620, null], [33780, 34090, null], [36600, 36930, null]];
const RAMPS = [[10480, 10780, 105, -9, 2], [20640, 20940, 105, -9, 2], [26900, 27200, 105, -9, 2], [32000, 32300, 105, -9, 2], [33480, 33780, 105, -9, 2], [36250, 36600, 125, -9, 2]]; // from x, to x, how high, z from, z to
// Wreckage. climb = you can ride up and over it (slowly). solid = go around. trap = blows up.
const KIT = {
  car: { w: 250, up: 58, half: 118 }, slab: { w: 230, up: 66, half: 104 }, tires: { w: 128, up: 44, half: 62 }, rocks: { w: 190, up: 46, half: 86 }, barrels: { w: 130, hp: 2, half: 56, blast: true, solid: true },
  boulder: { w: 200, half: 84, solid: true }, bus: { w: 350, half: 160, solid: true }, tree: { w: 250, half: 26, solid: true }, barrier: { w: 190, half: 80, solid: true, hp: 4 }, mine: { w: 66, half: 34, hp: 1, trap: true },
  tower: { w: 190, half: 60, solid: true }, tent: { w: 300, half: 130, solid: true }
};
const STUFF = [["car", 1250, 0.75], ["tree", 2050, 1.02], ["tires", 2600, 0.3], ["rocks", 3050, 0.62], ["boulder", 4400, 0.2], ["car", 4800, 0.52], ["boulder", 5420, 0.12], ["bus", 6700, 0.92], ["slab", 6900, 0.35],
  ["barrier", 7250, 0.72], ["mine", 7420, 0.3], ["tree", 8500, 1.0], ["boulder", 8650, 0.55], ["rocks", 9000, 0.25], ["tower", 11330, 1.0],
  ["barrels", 11620, 0.8], ["car", 11900, 0.25], ["rocks", 12250, 0.7], ["slab", 12350, 0.3], ["tires", 13000, 0.5], ["car", 13250, 0.8], ["bus", 13720, 0.12], ["rocks", 14250, 0.45], ["slab", 14620, 0.72], ["car", 14700, 0.28], ["boulder", 15200, 0.85],
  ["barrier", 15450, 0.35], ["mine", 15600, 0.72], ["rocks", 15950, 0.5], ["tree", 16500, 1.03], ["mine", 17800, 0.5], ["barrier", 17850, 0.12], ["boulder", 19050, 0.85], ["mine", 19150, 0.5], ["barrier", 21700, 0.25],
  ["tower", 22000, 1.0], ["tent", 22450, 1.04], ["barrels", 22560, 0.15], ["tent", 23450, 1.04], ["barrels", 23300, 0.85],
  ["mine", 24900, 0.3], ["rocks", 25300, 0.7], ["car", 25900, 0.2], ["boulder", 26300, 0.8], ["mine", 28200, 0.6], ["tires", 28500, 0.3], ["slab", 29000, 0.75], ["bus", 29700, 0.1], ["barrier", 30200, 0.65], ["mine", 30900, 0.4], ["car", 31200, 0.75],
  ["boulder", 31700, 0.12], ["mine", 33200, 0.7], ["rocks", 34430, 0.5], ["barrels", 34600, 0.8], ["car", 35300, 0.35], ["tree", 35700, 1.02], ["rocks", 37500, 0.3], ["boulder", 37900, 0.8]];
// Lots of loose rock: take these slowly or the bike shakes itself over. [from x, to x, z from, z to]
const RUBBLE = [[1500, 1850, 0.35, 1], [2300, 2560, 0, 0.55], [2950, 3350, 0, 1], [3950, 4300, 0.3, 1], [4980, 5250, 0, 0.6], [6350, 7050, 0, 0.72], [7180, 7420, 0.45, 1], [8260, 8620, 0, 1], [8780, 9060, 0, 0.6], [11780, 12460, 0, 1], [12620, 12960, 0, 0.6], [13540, 13960, 0.22, 1], [14150, 14480, 0, 0.62], [15020, 15500, 0, 0.72], [15800, 16180, 0.3, 1], [17560, 18080, 0, 1], [18860, 19330, 0.2, 1], [21560, 21900, 0, 0.7],
  [24500, 24900, 0, 0.6], [25250, 25650, 0.42, 1], [26080, 26420, 0, 0.62], [28050, 28450, 0.35, 1], [28800, 29250, 0, 0.6], [29950, 30350, 0.4, 1], [30750, 31350, 0.3, 1], [32950, 33180, 0, 0.6], [34500, 34850, 0.35, 1], [35150, 35500, 0, 0.62], [37250, 37700, 0.4, 1], [37950, 38350, 0, 0.62], [38650, 39000, 0.3, 1]];
const PEBBLES = RUBBLE.flatMap(([a, b, p, q], j) => Array.from({ length: Math.round((b - a) * (q - p) / 13) }, (_, i) => { const n = i * 7.3 + j * 91; return [a + 20 + rnd(n) * (b - a - 40), Math.max(0.01, p) + rnd(n + 1) * (Math.min(1, q) - Math.max(0.01, p)), 0.12 + rnd(n + 2) ** 2 * 0.24, rnd(n + 3)]; }));
const CREW = [["pigeon", 6950, 0.8], ["grease", 8900, 0.8], ["pigeon", 11330, 1.0, "tower"], ["wolf", 12300, 0.5], ["pigeon", 13800, 0.6], ["tomcat", 15550, 0.55], ["grease", 17700, 0.8], ["pigeon", 19100, 0.2],
  ["pigeon", 22000, 1.0, "tower", 1], ["wolf", 22500, 0.55, "", 1], ["grease", 22700, 0.3, "", 1], ["tomcat", 23150, 0.75, "", 1], ["pigeon", 23260, 0.35, "", 1]];
// More of them on the open stretches (never where you land after a jump)
CREW.push(["pigeon", 2400, 0.75], ["wolf", 3700, 0.35], ["grease", 4650, 0.8], ["wolf", 6450, 0.8], ["tomcat", 8350, 0.7], ["wolf", 10320, 0.25], ["grease", 11720, 0.5], ["tomcat", 12750, 0.65], ["wolf", 13350, 0.35], ["grease", 14450, 0.75], ["pigeon", 14900, 0.35], ["wolf", 16050, 0.3],
  ["wolf", 19150, 0.7], ["grease", 20500, 0.25], ["pigeon", 21650, 0.6],
  ["pigeon", 25200, 0.3], ["wolf", 26050, 0.6], ["grease", 26600, 0.3], ["tomcat", 28350, 0.35], ["wolf", 29350, 0.6], ["pigeon", 30050, 0.3], ["grease", 31400, 0.4], ["wolf", 33000, 0.3], ["tomcat", 34850, 0.35], ["pigeon", 35450, 0.7], ["wolf", 35950, 0.25], ["tomcat", 37750, 0.5], ["wolf", 38300, 0.3]);
const SIGNS = [[700, 0.99, ["VALLEY FLOOR", "NO WAY OUT"]], [2880, 0.99, ["LOOSE ROCK", "TAKE IT SLOW"]], [5250, 0.99, ["CROSS AT", "THE BACK"]], [7480, 1.0, ["CROSS AT", "THE FRONT"]], [9080, 1.0, ["OLD BRIDGE", "EASY NOW"]], [10300, 1.0, ["FLOOR IT!"]], [20480, 1.0, ["FLOOR IT!"]], [33250, 1.0, ["FLOOR IT!"]], [11600, 0.99, ["SCRAP RIDGE"]], [16700, 1.0, ["MIND THE", "CRACKS"]], [21600, 0.99, ["KEEP OUT!"]], [26650, 1.0, ["FLOOR IT!"]], [31800, 1.03, ["FLOOR IT!"]], [35950, 1.0, ["FULL SPEED", "OR ELSE"]]];
const LOOT = [["vial", 1900, 0.4, 3], ["vial", 3500, 0.5, 3], ["medkit", 4150, 0.8], ["vial", 5750, 0.8, 4], ["vial", 7850, 0.15, 3], ["rapid", 8700, 0.2], ["vial", 9450, 0.6, 6], ["vial", 10800, 0.5, 4], ["medkit", 11300, 0.3], ["vial", 13600, 0.1, 3], ["cd", 13740, 0.86], ["shield", 14100, 0.5], ["medkit", 16300, 0.5], ["vial", 17000, 0.12, 3], ["vial", 18300, 0.85, 3], ["vial", 19600, 0.49, 6], ["rapid", 20520, 0.8], ["vial", 20960, 0.5, 4], ["medkit", 21750, 0.6],
  ["medkit", 25100, 0.5], ["vial", 27240, 0.4, 3], ["vial", 29200, 0.5, 3], ["medkit", 28700, 0.5], ["medkit", 31600, 0.6], ["medkit", 33320, 0.5], ["vial", 33800, 0.5, 4], ["medkit", 35550, 0.6], ["vial", 32340, 0.65, 3], ["vial", 34900, 0.5, 4], ["shield", 34300, 0.3], ["vial", 36680, 0.5, 4]];
const STOPS = [[260, "CRASH SITE"], [4950, "THE FIRST CRACK"], [11350, "SCRAP RIDGE"], [16250, "THE CRACKS"], [21500, "THE CAMP"], [CAMP + 500, "BOMBING RUN"], [31500, "THE LONG WAY OUT"]];
const RACE = 5; // from this stop on, the bombers are coming
const FOES = { pigeon: { sheet: "henchPigeon", hp: 3, score: 250, fire: 2.3 }, grease: { sheet: "henchGrease", hp: 3, score: 250, fire: 2.6 }, wolf: { sheet: "henchWolf", hp: 4, score: 300, fire: 2.1 }, tomcat: { sheet: "henchTomcat", hp: 5, score: 350, fire: 1.9 }, buggy: { hp: 7, score: 700, fire: 2, drive: true } };

// Who gets caught: always somebody nobody is playing. Poses are the cutscene drawings: in the cage, then free.
const CATCH = ["betto", "socrates", "petra", "cockatoo"];
const POSES = { cockatoo: ["12_shrug_sheepish", "05_fist_raised_cheer", 168], petra: ["11_annoyed_facepalm", "16_victorious_fist_pump", 160], socrates: ["14_alert_glance_shoulder", "10_hands_on_belt_proud", 142], betto: ["13_tiptoe_sneak_nervous", "07_victory_hop_cheer", 150] };
const NAMES = { cockatoo: "CAPT. COCKATOO", petra: "AGENT PETRA", socrates: "SGT. SOCRATES", betto: "BETTO", blackpaw: "GENERAL BLACKPAW", villain: "EMPEROR CALIBAN" };
const COLORS = { cockatoo: "#8ff0a4", petra: "#ff8fc8", socrates: "#ff8a5c", betto: "#6fb7ff", blackpaw: "#ffc845", villain: "#ff6b57" };
const THANKS = { betto: "You came! I told them you'd come. I told them a LOT of things.", petra: "About time. I nearly had that lock picked.", socrates: "Took you long enough. I was running out of war stories.", cockatoo: "Boy, am I glad to see you! Somebody get me on a bike." };

// ---------------------------------------------------------------- art
const A = {};
const PICS = ["sky", "mid", "dirt", "car", "tires", "slab", "boulder", "bus", "tree", "sign", "barrels", "tower", "cage", "cage_front", "tent", "barrier", "mine", "rocks", "tread", "buggy", "bomber"];
export function loadGroundArt() {
  if (A.sky) return;
  for (const n of PICS) A[n] = hiPic(`assets/ground/${n}.webp?v=574`);
  for (const n of ["bikes", "fire", "ride_cockatoo", "ride_petra", "ride_socrates", "ride_betto"]) if (!ART[n]) ART[n] = hiPic(`assets/sky/${n}.webp?v=574`);
  for (const k in POSES) for (const i of [0, 1]) { const m = new Image(); m.src = `assets/poses/${k}/${POSES[k][i]}.webp?v=574`; A[`pose_${k}_${i}`] = m; }
}

// ---------------------------------------------------------------- the shape of the ground
const ease = (t) => t * t * (3 - 2 * t);
function road(x) {
  let i = 0; while (i < HILLS.length - 2 && x > HILLS[i + 1][0]) i++;
  const [a, p] = HILLS[i], [b, q] = HILLS[i + 1]; return p + (q - p) * ease(clamp((x - a) / (b - a), 0, 1));
}
const tilt = (x) => 34 * Math.sin(x * 0.0021) + 16 * Math.sin(x * 0.0057 + 2);
const wavy = (z, n) => 20 * Math.sin(z * 9 + n) + 9 * Math.sin(z * 25 + n * 2);
// Is this spot open air? Returns the crack, or null.
function crackAt(x, z) {
  if (z > 1.1) return null;
  for (const c of CRACKS) {
    if (x < c[0] - 40 || x > c[1] + 40) continue;
    if (x < c[0] + (c[2] ? wavy(z, c[0]) : wavy(z, c[0]) * 0.4) || x > c[1] + wavy(z, c[1])) continue;
    const s = c[2], e = c[3] ? 0 : 0.018 * Math.sin(x * 0.03) + 0.01 * Math.sin(x * 0.083);
    if (!s || z < s[0] + e || z > s[1] + e) return c;
  }
  return null;
}
const onWood = (x, z) => CRACKS.some((c) => c[3] && x > c[0] - 26 && x < c[1] + 26 && z > c[2][0] && z < c[2][1]);
function rampAt(x, z) { for (const [a, b, up, z0, z1] of RAMPS) if (x > a && x <= b + 6 && z > z0 && z < z1) return up * Math.min(1, (x - a) / (b - a)) * clamp(Math.min(z - z0, z1 - z) * 14, 0, 1); return 0; }
function groundH(x, z) {
  let h = road(x) + tilt(x) * (z - 0.5) + 5 * Math.sin(x * 0.013 + z * 5) + 3 * Math.sin(x * 0.031 - z * 11) + rampAt(x, z);
  if (z > 1.04) h += (z - 1.04) * 40 + 12 * Math.sin(x * 0.019) * Math.min(1, (z - 1.04) * 6);
  return h;
}
const inRubble = (x, z) => RUBBLE.some(([a, b, p, q]) => x > a && x < b && z >= p && z <= q);
export const _test = { groundH, crackAt, CRACKS, STOPS, STUFF, END, GATE, CAMP };

// ---------------------------------------------------------------- painting the ground, one tile at a time
const TW = 384;
let dirt = null; // pixels of the painted dirt
function dirtPixels() {
  if (dirt || !ok(A.dirt)) return dirt;
  try { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(A.dirt, 0, 0, 512, 512); dirt = g.getImageData(0, 0, 512, 512).data; }
  catch { dirt = new Uint8ClampedArray(512 * 512 * 4); for (let i = 0; i < dirt.length; i += 4) { const n = rnd(i) * 26; dirt[i] = 184 + n; dirt[i + 1] = 100 + n; dirt[i + 2] = 58 + n; } }
  return dirt;
}
// Soft clouds of smoke and dust, painted once per colour.
const soft = new Map();
function cloud(ctx, rgb, x, y, r, a) {
  let c = soft.get(rgb);
  if (!c) { c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU, px = 64 + Math.cos(q) * 22 * (i ? 1 : 0), py = 64 + Math.sin(q) * 22 * (i ? 1 : 0), f = g.createRadialGradient(px, py - 5, 2, px, py, 40); f.addColorStop(0, `rgba(${rgb},.42)`); f.addColorStop(0.6, `rgba(${rgb},.2)`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(0, 0, 128, 128); } soft.set(rgb, c); }
  const o = ctx.globalAlpha; ctx.globalAlpha = o * clamp(a, 0, 1); ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = o;
}
class Tile {
  constructor(i, k) {
    this.i = i; this.k = k; this.x0 = i * TW; let lo = 1e9, hi = -1e9;
    for (let x = this.x0 - 900; x <= this.x0 + TW + 900; x += 60) lo = Math.min(lo, road(x));
    for (let x = this.x0; x <= this.x0 + TW; x += 16) hi = Math.max(hi, road(x) + rampAt(x, 0.5));
    this.top = GY - 1.62 * DEPTH - hi - 120; this.bot = GY + 170 - lo; this.w = Math.round(TW * k); this.h = Math.ceil((this.bot - this.top) * k);
    this.cv = document.createElement("canvas"); this.cv.width = this.w; this.cv.height = this.h; this.g = this.cv.getContext("2d"); this.img = this.g.createImageData(this.w, this.h); this.col = 0; this.done = false;
  }
  // Paints columns until `until` (a time) or the tile is finished. Each column walks from the front to the back, so near ground covers far ground.
  work(until) {
    const px = dirtPixels(); if (!px || this.done) return this.done;
    const { w, h, k, img, top } = this, d = img.data, step = 1 / (DEPTH * k);
    while (this.col < w) {
      const c = this.col++, x = this.x0 + c / k, base = road(x), tl = tilt(x), a = Math.sin(x * 0.013), a2 = Math.cos(x * 0.013), b = Math.sin(x * 0.031), b2 = Math.cos(x * 0.031);
      const slope = (road(x + 9) - road(x - 9)) / 18, near = CRACKS.some((q) => x > q[0] - 60 && x < q[1] + 60), ramp = RAMPS.find((r) => x > r[0] - 2 && x <= r[1] + 6), wood = CRACKS.find((q) => q[3] && x > q[0] - 26 && x < q[1] + 26), loose = RUBBLE.filter((r) => x > r[0] && x < r[1]);
      let floor = h, pr = 70, pg = 34, pb = 22, open = false; const u = ((Math.round(x * 0.62) % 512) + 512) % 512;
      const z0 = clamp((GY - base - top - h / k) / DEPTH - 0.25, -5, -0.95), n = Math.ceil((1.32 - z0) / step); // start far enough down to fill the picture on the high hills too
      for (let j = 0; j < n && floor > 0; j++) {
        const z = z0 + j * step;
        const planks = wood && z > wood[2][0] && z < wood[2][1];
        if (near && !planks && crackAt(x, z)) { open = true; continue; }
        const s5 = Math.sin(z * 5), c5 = Math.cos(z * 5), s11 = Math.sin(z * 11), c11 = Math.cos(z * 11);
        let hh = base + tl * (z - 0.5) + 5 * (a * c5 + a2 * s5) + 3 * (b * c11 - b2 * s11), up = 0;
        if (ramp) { up = rampAt(x, z); hh += up; }
        if (z > 1.04) hh += (z - 1.04) * 40 + 12 * Math.sin(x * 0.019) * Math.min(1, (z - 1.04) * 6);
        const y = Math.round((GY - z * DEPTH - hh - top) * k); if (y >= floor) continue;
        const q = (((Math.round((z + 2) * 330) % 512) + 512) % 512 * 512 + u) * 4;
        let r = px[q], g = px[q + 1], bl = px[q + 2], l = 1.02 - slope * 0.5 - 0.055 * (a2 * c5 - a * s5) - 0.08 * (b2 * c11 + b * s11);
        if (z < 0) l *= 1 + z * 0.42;
        if (planks) { const p = Math.floor(x / 27), m = x - p * 27, v = 118 + rnd(p) * 46; r = v; g = v * 0.72; bl = v * 0.48; l = m < 2.4 ? 0.3 : 0.92 + 0.1 * Math.sin(z * 160 + p) ; const e = Math.min(z - wood[2][0], wood[2][1] - z); if (e < 0.018) l *= 0.62; }
        else if (up > 1) { const p = Math.floor(z * 11); r = r * 0.45 + 74; g = g * 0.5 + 52; bl = bl * 0.5 + 40; l *= (Math.abs(z * 11 - p) < 0.06 ? 0.55 : 1.02) * (x % 90 < 3 ? 0.6 : 1); }
        else for (const f of loose) if (z > f[2] && z < f[3]) { const t = 0.62 * ease(clamp(Math.min((x - f[0]) / 110, (f[1] - x) / 110, (z - f[2]) * 5 + 0.25, (f[3] - z) * 5 + 0.25) + 0.16 * Math.sin(x * 0.05 + z * 13) + 0.1 * Math.sin(x * 0.13 - z * 31), 0, 1)), gray = (r + g + bl) / 3 * 0.98; r += (gray * 1.06 - r) * t; g += (gray * 0.94 - g) * t; bl += (gray * 0.82 - bl) * t; }
        if (z > 0.96) { const t = Math.min(0.62, (z - 0.96) * 1.15); r += (226 - r) * t; g += (146 - g) * t; bl += (94 - bl) * t; l = l + (1 - l) * t; }
        l = l < 0.45 ? 0.45 : l > 1.34 ? 1.34 : l; r *= l; g *= l; bl *= l;
        if (open) { // the far wall of a crack: bands of rock that fade into the dark
          const wallTop = y; for (let yy = wallTop; yy < floor; yy++) {
            const dd = (yy - wallTop) / k, t = (((Math.round(dd * 1.4 + 90) % 512) * 512) + u) * 4, band = 0.86 + 0.16 * Math.sin(dd * 0.11 + Math.sin(x * 0.02) * 0.8) + (rnd(Math.floor(x / 23) + Math.floor(dd / 31) * 7) - 0.5) * 0.14, m = Math.max(0, 1 - dd / (planks || wood ? 330 : 390)) * band * (dd < 4 ? 1.25 : 0.82), o = (yy * w + c) * 4;
            d[o] = px[t] * m * 0.9 + 13; d[o + 1] = px[t + 1] * m * 0.76 + 7; d[o + 2] = px[t + 2] * m * 0.72 + 8; d[o + 3] = 255;
          }
          if (planks) { const o0 = Math.min(floor, wallTop + Math.round(13 * k)); for (let yy = wallTop; yy < o0; yy++) { const o = (yy * w + c) * 4; d[o] = 70; d[o + 1] = 44; d[o + 2] = 28; } }
          open = false;
        } else {
          for (let yy = y; yy < floor; yy++) { const o = (yy * w + c) * 4; d[o] = r; d[o + 1] = g; d[o + 2] = bl; d[o + 3] = 255; }
        }
        pr = r; pg = g; pb = bl; floor = y;
      }
      if (until && (c & 7) === 7 && performance.now() > until) return false;
    }
    this.g.putImageData(img, 0, 0); this.img = null; this.done = true; return true;
  }
}

export class Grounded {
  constructor(env) { loadGroundArt(); this.env = env; this.tiles = new Map(); }

  // stop = which checkpoint to start from. From RACE on, your friend is already free and the clock is running.
  // falling = you were just shot down in js/squadrun.js and the General is still talking
  reset(stop = 0, falling = false) {
    this.stop = clamp(stop | 0, 0, STOPS.length - 1); this.dist = this.stop; this.t = 0; this.done = false; this.out = 0; this.won = false; this.boss = null;
    const [x0, name] = STOPS[this.stop];
    this.shots = []; this.puffs = []; this.flying = []; this.booms = []; this.bombs = []; this.planes = []; this.trail = []; this.lines = []; this.line = null; this.scorch = [];
    this.stuff = STUFF.map(([kind, x, z], i) => { const d = KIT[kind]; return { kind, x, z, i, hp: d.hp || 0, h: groundH(x, z), flip: rnd(i * 3.1) > 0.5 && !["sign", "bus", "tower"].includes(kind) }; });
    this.foes = CREW.filter((c) => c[1] > x0 - 200).map(([kind, x, z, on, camp]) => this.foe(kind, x, z, on, camp));
    this.loot = []; for (const [kind, x, z, n = 1] of LOOT) if (x > x0 - 100) for (let i = 0; i < n; i++) this.loot.push({ kind, x: x + i * 80, z });
    this.free = this.stop >= RACE; this.pal = null; this.lock = 6; this.openT = 0; this.gate = this.free ? 1 : 0;
    this.clock = this.free ? (this.stop === RACE ? FUSE : 37) : 0; this.nextBomb = 2; this.waves = 0;
    this.riders = []; this.syncRiders();
    const mine = this.riders.map((r) => r.p.characterId); this.captive = CATCH.find((n) => !mine.includes(n)) || "betto";
    this.fade = 0; this.crash = this.stop === 0 ? 2.6 : 0; this.hintT = this.stop === 0 ? 11 : 0;
    this.riders.forEach((r, i) => { this.place(r, x0 - i * 130, [0.55, 0.22, 0.8, 0.4][i]); if (this.crash) { r.h += 760 + i * 200; r.vx = 190; r.vh = -160; r.air = true; r.fold = 0; r.crash = true; } });
    if (this.free) this.pal = { x: x0 - 260, z: 0.5, h: 0, ang: 0, fold: 1, vx: 0 };
    this.camH = road(x0 + 150); this.cam = x0 - 420; this.prep(true);
    this.env.hooks.zone(name); this.env.hooks.progress(this.stop / STOPS.length);
    if (this.stop === 0) { const down = "Brace yourself, you're going down! The helium's gone, but those bikes have a tread on the back. Use it."; if (falling) this.line = { who: "blackpaw", text: down, id: "grounded_down", t: 1, len: 4.6 }; else this.say(0.15, "blackpaw", down, "down"); this.say(0.3, "blackpaw", `One of ours is missing. ${this.short()}'s signal is coming from that camp up ahead.`, `missing_${this.captive}`); }
  }
  short() { return { cockatoo: "The Captain", petra: "Petra", socrates: "Socrates", betto: "Betto" }[this.captive]; }
  foe(kind, x, z, on = "", camp = 0) { const d = FOES[kind]; return { kind, x, z, hx: x, on, camp, hp: d.hp, h: groundH(x, z) + (on === "tower" ? 138 : 0), dir: -1, t: rnd(x) * 6, fire: 1 + rnd(x + 3) * 1.4, flash: 0, atk: 0, vx: 0, ang: 0 }; }

  syncRiders() {
    const { state } = this.env;
    [state.player, state.player2, state.player3, state.player4].forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      let r = this.riders[i];
      if (!r) { const o = this.riders[0]; r = this.riders[i] = { p, x: 0, z: 0.5, h: 0, vx: 0, vz: 0, vh: 0, ang: 0, face: 1, down: 0, cd: 0, wob: 0, tumble: 0, fold: 1, flash: 0, muzzle: 0, roll: 0, safe: [260, 0.5], safeT: 0, drop: 0 }; if (o) this.place(r, o.x - 120, clamp(o.z + [0, 0.2, -0.2, 0.35][i], 0.1, 0.9)); }
      r.p = p;
    });
  }
  place(r, x, z) {
    if (crackAt(x, z)) for (const q of [0.5, 0.85, 0.15, 0.8, 0.2]) if (!crackAt(x, q)) { z = q; break; }
    Object.assign(r, { x, z, h: groundH(x, z), vx: 0, vz: 0, vh: 0, ang: 0, wob: 0, tumble: 0, air: false, falling: 0, safe: [x, z] });
  }
  up() { return this.riders.filter((r) => r.down <= 0); }
  lead() { return this.up().reduce((a, b) => (!a || b.x > a.x ? b : a), null); }
  sy(z, h) { return GY - z * DEPTH - h; }

  // What the wheels touch: the ground plus any wreck you are riding over.
  rideH(x, z) {
    let h = groundH(x, z), top = 0;
    for (const o of this.near || this.stuff) { const d = KIT[o.kind]; if (!d.up || Math.abs(o.x - x) > d.half || Math.abs(o.z - z) > 0.15) continue; top = Math.max(top, d.up * Math.min(1, (1 - Math.abs(o.x - x) / d.half) * 2.1) * Math.min(1, (0.15 - Math.abs(o.z - z)) * 20)); }
    if (inRubble(x, z)) top += 5 + 5 * Math.sin(x * 0.075) + 3 * Math.sin(x * 0.19 + z * 20);
    return h + top;
  }

  say(wait, who, text, id) { this.lines.push({ wait, who, text, id: `grounded_${id}` }); }
  talk(dt) {
    if (this.line) { this.line.t += dt; if (this.line.t > this.line.len && !(this.line.t < 14 && this.env.talking && this.env.talking(this.line.who))) this.line = null; }
    if (!this.line && this.lines.length) {
      const n = this.lines[0]; n.wait -= dt; if (n.wait > 0) return;
      this.lines.shift(); this.line = { ...n, t: 0, len: Math.max(2.8, 1.2 + n.text.length * 0.052) }; if (this.env.hooks.say) this.env.hooks.say(n.id, n.text, n.who);
    }
  }
  once(key, fn) { this.told = this.told || {}; if (this.toldAt !== this.riders) { this.told = {}; this.toldAt = this.riders; } if (this.told[key]) return; this.told[key] = true; fn(); }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    const { state, fx, hooks } = this.env; this.t += dt; this.syncRiders(); fx.update(dt); this.talk(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    this.crash = Math.max(0, this.crash - dt); if (!this.crash) this.hintT = Math.max(0, this.hintT - dt);
    this.near = this.stuff.filter((o) => o.x > this.cam - 500 && o.x < this.cam + W + 500);
    if (this.done) { this.leave(dt); this.drift(dt); this.prep(); return; }
    this.riders.forEach((r, i) => this.ride(r, inputs[i] || {}, dt));
    this.moveFoes(dt); this.moveShots(dt); this.pick(); this.camp(dt); this.race(dt); this.drift(dt);
    this.follow(dt); this.prep();
    const lead = this.lead();
    if (lead) {
      for (let i = this.stop + 1; i < STOPS.length; i++) if (lead.x > STOPS[i][0] && !lead.air && (i < RACE || this.free)) this.reach(i);
      hooks.progress(clamp(lead.x / END, 0, 1));
      if (lead.x > 2650 && lead.x < 4000) this.once("slow", () => this.say(0, "blackpaw", "Loose rock ahead! Ease off, or that bike will shake you right over.", "slow"));
      if (lead.x > 5000 && lead.x < 6200) this.once("crack", () => this.say(0, "blackpaw", "That gap's too wide to jump. Go around the back, where it closes up.", "crack"));
      if (lead.x > 21450 && !this.free) this.once("camp", () => this.say(0, "blackpaw", `There's the cage! Deal with the guards, then shoot the lock.`, "camp"));
      if (lead.x > END && !lead.air) this.arrive();
    }
    // partner left behind? bring him up
    const u = this.up(); if (u.length > 1) for (const r of u) if (lead && lead.x - r.x > 1050 && !lead.air) { this.place(r, lead.x - 130, lead.z); r.p.invulnTimer = 1.6; fx.addPopup(r.x, this.sy(r.z, r.h) - 170, "CATCH UP!", "#7eefff", 16); }
    this.riders.forEach((r) => {
      if (r.down > 0) { r.down -= dt; const o = this.up()[0]; if (r.down <= 0 && o) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp / 2)); r.p.invulnTimer = 2.5; this.place(r, o.safe[0], o.safe[1]); hooks.hp(); } else if (r.down <= 0) r.down = 0.1; }
      else if (r.p.hp <= 0) { sound.playExplosion(true); fx.addShockwave(r.x, this.sy(r.z, r.h) - 50, 150, "#ff6b57"); r.down = 8; if (this.riders.length > 1) fx.addPopup(r.x, this.sy(r.z, r.h) - 110, "DOWN! BACK IN 8s IF SOMEBODY HOLDS ON", "#ff6b6b", 15); }
    });
    if (this.riders.length && this.riders.every((r) => r.down > 0)) hooks.gameOver();
  }

  reach(i) {
    const { hooks, onStop } = this.env; this.stop = this.dist = i; sound.playCheckpoint(); hooks.zone(STOPS[i][1]); hooks.banner("CHECKPOINT", STOPS[i][1], 1.8);
    for (const r of this.up()) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); hooks.hp(); if (onStop) onStop(i);
  }

  follow(dt) {
    const u = this.up(); if (!u.length) return;
    const lo = Math.min(...u.map((r) => r.x)), hi = Math.max(...u.map((r) => r.x)), v = u.reduce((a, r) => a + r.vx, 0) / u.length, mid = u.length > 1 ? (lo + hi) / 2 - 80 : hi;
    this.look = lerp(this.look || 0, clamp(v * 0.32, -90, 170), Math.min(1, dt * 1.6));
    const want = mid - 470 + this.look; this.cam += (want - this.cam) * Math.min(1, dt * 6); this.cam = clamp(this.cam, -250, END + 500);
    const gh = u.reduce((a, r) => a + (r.falling ? groundH(r.safe[0], r.safe[1]) : lerp(road(r.x + 160), r.h, 0.5)), 0) / u.length; this.camH += (gh - this.camH) * Math.min(1, dt * 3);
  }

  // ---------------------------------------------------------------- riding
  ride(r, inp, dt) {
    const { fx, hooks } = this.env, p = r.p;
    p.invulnTimer = Math.max(0, p.invulnTimer - dt); r.cd = Math.max(0, r.cd - dt); r.flash = Math.max(0, r.flash - dt); r.muzzle = Math.max(0, r.muzzle - dt);
    for (const k of ["rapidTimer", "megaTimer"]) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
    if (r.down > 0) return;
    if (inp.super) this.superMove(r);
    if (r.falling) { this.plunge(r, dt); return; }
    if (!r.air && r.fold < 1) { r.fold = Math.min(1, r.fold + dt * 1.6); if (r.fold >= 1) { sound.playPunchSwing(); this.dust(r.x - 50, r.z, r.h, 10, 1); } }
    const held = this.crash > 0, stuck = r.tumble > 0; r.tumble = Math.max(0, r.tumble - dt);
    const gas = held || stuck ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0), boost = !held && !stuck && inp.dive && gas > 0;
    const slope = r.air ? 0 : clamp((this.rideH(r.x + 46, r.z) - this.rideH(r.x - 46, r.z)) / 92, -1.3, 1.3);
    // Speed: slower uphill, a bit faster down. Let go and the tread digs in and holds you, even on a hill.
    const ramp = !r.air && rampAt(r.x, r.z) > 0;
    const top = gas > 0 && ramp && boost ? FAST * 1.04 : gas > 0 ? (boost ? FAST : SPEED) * (1 - clamp(slope, 0, 1.2) * (boost ? 0.38 : 0.5) - Math.min(0, slope) * 0.3) : gas < 0 ? -(r.vx > 30 ? 0 : 190) : 0;
    if (!r.air) { const rate = gas > 0 && r.vx < top ? (boost ? 620 : 420) : gas < 0 && r.vx > 0 ? 900 : gas ? 420 : 330; r.vx += clamp(top - r.vx, -rate * dt, rate * dt); }
    if (boost && !r.boosted) { sound.playDash(); hooks.rumble(0.2, 0.4, 120); } r.boosted = boost;
    if (gas > 0 && r.vx > -20) r.face = 1; else if (gas < 0 && r.vx < 10 && !inp.shoot) r.face = -1;
    // Steering in and out. The faster you go the quicker it answers, but it always answers.
    const steer = held || stuck ? 0 : (inp.up ? 1 : 0) - (inp.down ? 1 : 0), vz = steer * (0.34 + Math.min(0.34, Math.abs(r.vx) / 900)) * (r.air ? 0.5 : 1);
    r.vz += clamp(vz - r.vz, -3.2 * dt, 3.2 * dt);
    if (inp.climb && !r.hop && !r.air && !held && !stuck) { r.vh = Math.max(r.vh, 0) + 300; r.air = true; r.h += 3; sound.playJump(); } r.hop = inp.climb;
    let nx = r.x + r.vx * dt, nz = clamp(r.z + r.vz * dt, 0.03, 0.98);
    // solid things
    for (const o of this.near) {
      const d = KIT[o.kind]; if (o.gone || (!d.solid && !d.trap)) continue;
      const hit = Math.abs(nx - o.x) < d.half + 62 && Math.abs(nz - o.z) < 0.12 && r.h < o.h + (d.trap ? 30 : 95); if (!hit) continue;
      if (d.trap) { this.blow(o, r); continue; }
      const side = Math.abs(r.x - o.x) >= d.half + 56; // came at it head on, or slid into it sideways?
      if (side) { if (Math.abs(r.vx) > 235) { this.wipeout(r, "WATCH THE ROAD!"); r.vx = -r.vx * 0.3; } else if (Math.abs(r.vx) > 60) { sound.playLand(); r.vx *= -0.25; } else r.vx = 0; nx = r.x + Math.sign(r.x - o.x) * 1.5; } else { nz = r.z; r.vz = 0; if (Math.abs(nz - o.z) < 0.1) nz += Math.sign(nz - o.z || 1) * dt * 0.4; }
    }
    if (!this.gate && nx > GATE - 90) { nx = GATE - 90; if (r.vx > 40) { r.vx *= -0.2; sound.playLand(); } this.once("gate", () => fx.addPopup(nx, this.sy(r.z, r.h) - 190, `GET ${this.short().toUpperCase()} FIRST!`, "#ffd166", 22)); }
    nx = Math.max(60, nx); if (this.up().length > 1) nx = clamp(nx, this.cam + 60, this.cam + W - 60);
    r.x = nx; r.z = nz;
    // up and down
    // Bridges and narrow crossings forgive you: the tread hangs on a bit past the edge, and if you let go of the stick it pulls you back on.
    const strip = CRACKS.find((c) => c[2] && r.x > c[0] - 30 && r.x < c[1] + 30), [lo, hi] = strip ? strip[2] : [0, 0], held2 = strip && r.z > lo - GRACE && r.z < hi + GRACE;
    if (held2 && !r.air && !steer) r.z += clamp(clamp(r.z, lo + 0.06, hi - 0.06) - r.z, -0.3 * dt, 0.3 * dt);
    const g = this.rideH(r.x, r.z), was = r.h, hole = !held2 && crackAt(r.x, r.z);
    r.vh -= GRAV * dt; r.h += r.vh * dt;
    if (hole) { if (!r.air && r.boosted && r.wasRamp) { r.vh += 70; sound.playJump(); } r.air = true; if (r.h < groundH(r.x, r.z) - 14) { r.falling = 0.001; r.fall0 = r.h; sound.playPlayerHurt ? sound.playPlayerHurt() : sound.playDash(); if (r === this.riders[0]) hooks.quip("hurt"); return; } }
    else if (r.h <= g || (!r.air && r.h - g < 9 + Math.abs(r.vx) * 0.012 && Math.abs(r.vx) < 430)) {
      const land = r.air, hitV = -r.vh; r.h = g; const v = clamp((g - was) / dt, -700, 700);
      if (land) {
        r.air = false; const want = -Math.atan(slope || (this.rideH(r.x + 40, r.z) - this.rideH(r.x - 40, r.z)) / 80);
        if (r.crash) { r.crash = false; r.tumble = 0.7; r.vx = 150; sound.playExplosion(true); fx.shake(20, 0.5); hooks.rumble(0.9, 0.9, 380); this.dust(r.x, r.z, r.h, 26, 1.8); fx.burstDebris(r.x, this.sy(r.z, r.h) - 20, 18); }
        else if (Math.abs(r.ang - want) > 1.12 && r.airT > 0.35) this.wipeout(r, "WIPEOUT!");
        else if (hitV > 260) { sound.playLand(); fx.shake(Math.min(9, hitV / 90), 0.18); this.dust(r.x, r.z, r.h, 9, 1.1); hooks.rumble(0.35, 0.35, 110); if (r.airT > 0.6) { hooks.points(Math.round(r.airT * 300), r.x, this.sy(r.z, r.h) - 130); p.addSuper(8); if (r.airT > 0.75) fx.addPopup(r.x, this.sy(r.z, r.h) - 160, "BIG AIR!", "#ffe066", 24); } }
      }
      r.airT = 0; r.vh = v > 0 ? v * 0.92 : v;
    } else r.air = true;
    r.wasRamp = ramp; if (r.air) r.airT = (r.airT || 0) + dt;
    // Which way the nose points. In the air you can lean it with left and right.
    if (!r.air) { const a = -Math.atan((this.rideH(r.x + 58, r.z) - this.rideH(r.x - 58, r.z)) / 116); r.ang += (a - r.ang) * Math.min(1, dt * 13); }
    else if (!r.crash) r.ang = clamp(r.ang + ((inp.right ? 0.5 : 0) - (inp.left ? 1.3 : 0)) * dt + (r.vh < 0 ? 0.35 : 0) * dt, -1.2, 1.2); else r.ang = Math.sin(this.t * 7) * 0.3;
    // Loose rock and wrecks shake you. Slow is safe.
    const rocks = inRubble(r.x, r.z) && r.h - g < 70, rough = rocks || !r.air && ( this.near.some((o) => KIT[o.kind].up && Math.abs(o.x - r.x) < KIT[o.kind].half && Math.abs(o.z - r.z) < 0.13)), over = Math.abs(r.vx) - 215;
    r.wob = clamp(r.wob + (rough && over > 0 ? 0.2 + over / 260 : -1.3) * dt, 0, 1.1); r.rough = rough;
    if (r.wob > 0.3 && rough && Math.random() < dt * 9) fx.burstSparks(r.x - 40, this.sy(r.z, r.h) - 8, 3, "#ffd166");
    // Every rock you hit at speed kicks the bike up and sideways. Slow down and it only rattles.
    r.kick = Math.max(0, (r.kick || 0) - dt); if (rocks && !r.air && r.kick <= 0 && Math.abs(r.vx) > 150) {
      const f = clamp((Math.abs(r.vx) - 90) / 330, 0.2, 1.3); r.kick = 0.16 + Math.random() * 0.2; r.vh = 70 + f * (60 + Math.random() * 110); r.h += 3; r.air = true; r.vz += (Math.random() - 0.5) * 0.34 * f; r.ang += (Math.random() - 0.6) * 0.3 * f; r.vx *= 1 - 0.05 * f;
      this.dust(r.x - 30, r.z, r.h, 4, 0.9); if (f > 0.55) { fx.shake(3 + f * 4, 0.12); sound.playLand(); hooks.rumble(0.25 * f, 0.3 * f, 70); }
    }
    if (r.wob >= 1) this.wipeout(r, "TOO FAST!");
    // remember the last solid spot
    r.safeT -= dt; if (!r.air && !rough && r.safeT <= 0 && !crackAt(r.x + 130, r.z) && !crackAt(r.x - 110, r.z) && !crackAt(r.x, clamp(r.z + 0.1, 0, 1)) && !crackAt(r.x, clamp(r.z - 0.1, 0, 1)) && !RAMPS.some((q) => r.x > q[0] - 480 && r.x < q[1])) { r.safe = [r.x, r.z]; r.safeT = 0.25; }
    r.roll += r.vx * dt; if (!r.air && Math.abs(r.vx) > 70 && Math.random() < dt * (9 + Math.abs(r.vx) / 28)) this.dust(r.x - 66 * Math.sign(r.vx), r.z, r.h, 1, 0.5 + Math.abs(r.vx) / 700);
    p.x = r.x - p.w * 0.5; p.y = this.sy(r.z, r.h) - p.h; p.facing = r.face;
    if (r === this.riders[0] && this.free) { this.trail.push([r.x, r.z, r.h, r.ang, r.vx]); if (this.trail.length > 110) this.trail.shift(); }
    if (!held && inp.shoot && !stuck) this.shoot(r, inp);
  }

  // Down the crack. You lose a heart and come back at the last safe spot.
  plunge(r, dt) {
    r.falling += dt; r.vh -= GRAV * 1.25 * dt; r.h += r.vh * dt; r.vx *= 1 - dt * 1.6; r.x += r.vx * dt; r.ang += dt * 1.7;
    if (r.falling < 1.15) return;
    const { fx, hooks } = this.env; sound.playExplosion(false); hooks.rumble(0.7, 0.7, 220); const [x, z] = r.safe, inv = r.p.invulnTimer; r.p.invulnTimer = 0;
    this.place(r, x, z); r.p.x = x - r.p.w * 0.5; r.p.y = this.sy(z, r.h) - r.p.h; r.falling = 0; this.hurt(r, -1, true); r.p.vx = r.p.vy = 0; if (inv > r.p.invulnTimer) r.p.invulnTimer = inv; r.p.invulnTimer = Math.max(r.p.invulnTimer, 2); fx.addPopup(x, this.sy(z, r.h) - 160, "MIND THE GAP!", "#ff9f6b", 20);
  }

  wipeout(r, text) {
    if (r.tumble > 0) return; const { fx, hooks } = this.env; r.wob = 0; r.tumble = 1.15; r.vx *= 0.25; r.vh = 260; r.air = true; r.h += 4; r.airT = 0;
    sound.playLand(); sound.playCrateBreak(); fx.shake(11, 0.3); hooks.rumble(0.7, 0.6, 240); this.dust(r.x, r.z, r.h, 16, 1.5); fx.addPopup(r.x, this.sy(r.z, r.h) - 170, text, "#ff9f6b", 22); this.hurt(r, -1); 
  }
  hurt(r, dir = -1) {
    const { fx, hooks } = this.env, p = r.p; if (r.down > 0 || this.done) return false; p.x = r.x - p.w * 0.5; p.y = this.sy(r.z, r.h) - p.h;
    const hit = p.takeDamage(1, dir, fx); p.vx = p.vy = 0; if (hit) { r.flash = 0.25; hooks.rumble(0.5, 0.5, 160); if (r === this.riders[0]) hooks.quip("hurt"); } hooks.hp(); return hit;
  }

  // ---------------------------------------------------------------- shooting
  targets() {
    const l = this.foes.filter((e) => e.hp > 0).map((e) => ({ x: e.x, z: e.z, y: e.h + (e.kind === "buggy" ? 60 : 58), e }));
    for (const o of this.near) if (!o.gone && o.hp > 0) l.push({ x: o.x, z: o.z, y: o.h + (o.kind === "mine" ? 14 : 45), o });
    if (!this.free && this.lock > 0 && !this.guards().length) l.push({ x: CAMP - 40, z: 0.62, y: groundH(CAMP, 0.62) + 80, lock: true });
    return l;
  }
  guards() { return this.foes.filter((e) => e.camp && e.hp > 0); }
  shoot(r, inp) {
    if (r.cd > 0) return; const p = r.p, rapid = p.rapidTimer > 0, magic = r.kind = rideMagic(p); r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.62 : 0.95); p.shootTimer = 0.4;
    let ax = null; if (inp.aim) ax = [inp.aim.x + this.cam, inp.aim.y - this.camH]; if (ax) r.face = ax[0] < r.x - 20 && Math.abs(r.vx) < 60 ? -1 : 1; else if (inp.stick && Math.abs(inp.stick.x) > 0.5 && Math.abs(r.vx) < 60) r.face = Math.sign(inp.stick.x);
    const x = r.x + 96 * r.face, y = r.h + 62 - Math.sin(r.ang) * 90 * r.face; let best = null, bd = 1e9;
    for (const q of this.targets()) {
      const d = (q.x - x) * r.face; if (d < 10 || d > 820 || q.x > this.cam + W - 10 || q.x < this.cam) continue;
      const far = ax ? Math.hypot(q.x - ax[0], this.sy(q.z, q.y) - ax[1]) : d + Math.abs(q.z - r.z) * 420 + (q.o ? 160 : 0); if (ax ? far < 170 && far < bd : far < bd && Math.abs(q.z - r.z) < (q.o ? 0.2 : 0.75)) { bd = far; best = q; }
    }
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0); let vx = 1150 * r.face, vz = 0, vy = -Math.sin(r.ang) * 300 * r.face;
    if (best) { const T = Math.max(0.05, Math.abs(best.x - x) / 1150); vz = (best.z - r.z) / T; vy = (best.y - y) / T; } else if (ax) { const T = Math.max(0.12, Math.abs(ax[0] - x) / 1150); vy = clamp((this.sy(r.z, y) - ax[1]) / T, -700, 700); }
    for (const s of rapid ? [-70, 0, 70] : [0]) this.shots.push({ x, z: r.z, y, vx, vz, vy: vy + s, good: true, dmg, r, life: 0.95, magic, color: KINDS[magic].color, seed: Math.random() });
    r.muzzle = 0.07; sound.playMagic(magic);
  }
  superMove(r) {
    const p = r.p, { fx, hooks } = this.env; if (p.superCharge < p.maxSuper) return; p.superCharge = 0; p.invulnTimer = Math.max(p.invulnTimer, 1.6); sound.playSuperMove(p.characterId); fx.shake(16, 0.4); const y = this.sy(r.z, r.h) - 50;
    fx.addShockwave(r.x, y, 300, p.profile.bulletColor); fx.burstFeathers(r.x, y, 26, p.profile.featherPalette); this.shots = this.shots.filter((s) => s.good);
    for (const e of [...this.foes]) if (Math.abs(e.x - r.x) < 800) this.hit(e, 9, r); for (const o of this.near) if (o.hp > 0 && Math.abs(o.x - r.x) < 700) this.blow(o, null, r);
    hooks.banner(`${p.profile.name.toUpperCase()} SUPER MOVE`, "FEATHER STORM!", 1.6);
  }
  hit(e, dmg, r) {
    if (e.hp <= 0) return; const { fx, hooks } = this.env, y = this.sy(e.z, e.h) - 58; e.hp -= wear(e, dmg); e.flash = 0.12; fx.addMagic(r && r.kind || "wind", e.x, y, e.hp > 0 ? 84 : 150);
    if (e.hp > 0) { sound.playMagicHit(); fx.burstSparks(e.x, y, 5, "#ffffff"); return; }
    countFreed(); sound.playWake(); cheer(); this.flying.push({ sheet: (FOES[e.kind].sheet) || "henchTire", x0: e.x, y0: y + 58, x: e.x, y: y + 58, vx: 150 * (Math.random() < 0.5 ? -1 : 1), vy: -350, a: 0, dir: e.dir, t: 0 });
    if (e.kind === "buggy") { sound.playExplosion(true); fx.shake(10, 0.3); fx.burstDebris(e.x, y, 24); this.boom(e.x, e.z, e.h, 0.8); }
    fx.addShockwave(e.x, y, 84, "#ff9f2e"); hooks.kill(FOES[e.kind].score, e.x, y - 40); if (r) r.p.addSuper(12);
  }
  boom(x, z, h, size) { this.booms.push({ x, z, h, t: 0, size }); this.scorch.push([x, z, size]); if (this.scorch.length > 26) this.scorch.shift(); }
  blow(o, rider, by) {
    if (o.gone) return; o.gone = true; o.hp = 0; const { fx } = this.env, y = this.sy(o.z, o.h) - 20, d = KIT[o.kind];
    if (!d.trap && !d.blast) { sound.playCrateBreak(); fx.burstDebris(o.x, y - 20, 22, ["#8a4427", "#5c5a58", "#b5592f"]); if (by) this.env.hooks.points(100, o.x, y - 60); return; }
    sound.playExplosion(true); fx.shake(12, 0.3); fx.burstDebris(o.x, y, 20); this.boom(o.x, o.z, o.h, d.trap ? 0.75 : 1);
    if (rider) { this.hurt(rider); rider.vh = 330; rider.air = true; rider.h += 4; rider.vx *= 0.4; } else if (by) this.env.hooks.points(75, o.x, y - 60);
    for (const e of this.foes) if (e.hp > 0 && Math.abs(e.x - o.x) < 190 && Math.abs(e.z - o.z) < 0.35) this.hit(e, 6, by);
    for (const q of this.near) if (!q.gone && q.hp > 0 && Math.abs(q.x - o.x) < 170 && Math.abs(q.z - o.z) < 0.3) this.blow(q, null, by);
  }

  moveShots(dt) {
    const { fx } = this.env;
    for (const s of this.shots) {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const sy = this.sy(s.z, s.y);
      if (s.good) {
        for (const e of this.foes) if (e.hp > 0 && Math.abs(e.x - s.x) < (e.kind === "buggy" ? 90 : 40) && Math.abs(e.z - s.z) < 0.13 && Math.abs(e.h + 58 - s.y) < 66) { this.hit(e, s.dmg, s.r); s.life = 0; break; }
        if (s.life > 0) for (const o of this.near) if (!o.gone && o.hp > 0 && Math.abs(o.x - s.x) < KIT[o.kind].half && Math.abs(o.z - s.z) < 0.11 && s.y < o.h + 90) { o.hp -= s.dmg; o.flash = 0.1; s.life = 0; fx.burstSparks(s.x, sy, 6, "#ffd166"); if (o.hp <= 0) this.blow(o, null, s.r); else sound.playMagicHit(); break; }
        if (s.life > 0 && !this.free && this.lock > 0 && !this.guards().length && Math.abs(s.x - CAMP + 40) < 70 && Math.abs(s.z - 0.62) < 0.13) { s.life = 0; this.lock -= s.dmg; this.shakeT = 0.18; sound.playMagicHit(); fx.burstSparks(s.x, sy, 9, "#ffe066"); if (this.lock <= 0) this.rescue(); }
      } else for (const r of this.up()) if (!r.falling && Math.abs(r.x - s.x) < 66 && Math.abs(r.z - s.z) < 0.12 && Math.abs(r.h + 60 - s.y) < 62) { this.hurt(r, Math.sign(s.vx)); s.life = 0; }
      if (s.y < groundH(s.x, s.z) - 4 && !crackAt(s.x, s.z)) { s.life = 0; fx.burstDust(s.x, sy, 3, "#c98a5a"); }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }

  moveFoes(dt) {
    for (const e of this.foes) {
      if (e.hp <= 0) continue; const d = FOES[e.kind]; e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atk = Math.max(0, e.atk - dt);
      let r = null, bd = 1e9; for (const q of this.up()) { const n = Math.abs(q.x - e.x) + Math.abs(q.z - e.z) * 200; if (n < bd) { bd = n; r = q; } }
      if (!r) continue; const dx = r.x - e.x;
      if (d.drive) { // the buggies come up from behind, sit beside you and shoot
        const want = r.x + (e.side || -330) + Math.sin(e.t * 0.8) * 60; e.vx += clamp((want - e.x) * 1.6 + r.vx - e.vx, -520 * dt, 520 * dt); e.x += e.vx * dt; let z = clamp(r.z + (e.off || 0.3), 0.05, 0.95); if (Math.abs(z - r.z) < 0.2) z = clamp(r.z - (e.off || 0.3), 0.05, 0.95);
        for (const q of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].sort((a, b) => Math.abs(a - z) - Math.abs(b - z))) if (!crackAt(e.x + 160, q)) { z = q; break; }
        e.z += clamp(z - e.z, -0.5 * dt, 0.5 * dt); const g = groundH(e.x, e.z); e.h = Math.max(g, e.h - 500 * dt); e.ang = lerp(e.ang, -Math.atan((groundH(e.x + 60, e.z) - groundH(e.x - 60, e.z)) / 120), Math.min(1, dt * 9)); e.dir = 1; if (Math.random() < dt * 22) this.dust(e.x - 90, e.z, e.h, 1, 1);
        if (crackAt(e.x, e.z)) { e.gap = (e.gap || 0) + dt; } else e.gap = 0;
        for (const q of this.up()) if (!q.falling && Math.abs(q.x - e.x) < 130 && Math.abs(q.z - e.z) < 0.12) { q.z = clamp(q.z + Math.sign(q.z - e.z || 1) * dt * 0.8, 0.03, 0.98); this.hurt(q); }
      } else { if (Math.abs(dx) > 980) continue; e.dir = Math.sign(dx) || -1; if (!e.on) { const w = Math.sin(e.t * 0.6) * 90; e.walk = Math.abs(Math.cos(e.t * 0.6)) > 0.35 && Math.abs(dx) > 260; if (e.walk) { const nx = e.hx + w; if (!crackAt(nx, e.z)) { e.x = nx; e.h = groundH(e.x, e.z); } } }
        for (const q of this.up()) if (!q.falling && !e.on && Math.abs(q.x - e.x) < 82 && Math.abs(q.z - e.z) < 0.1 && q.h < e.h + 90) { if (Math.abs(q.vx) > 170) { this.env.fx.addPopup(e.x, this.sy(e.z, e.h) - 130, "BUMPED!", "#ffe066", 20); this.hit(e, 9, q); q.vx *= 0.6; this.env.state.hitstop = 0.04; } else this.hurt(q, Math.sign(q.x - e.x)); } }
      e.fire -= dt;
      if (e.fire <= 0 && Math.abs(dx) < 760 && !r.falling && e.x > this.cam + 10 && e.x < this.cam + W - 10) {
        e.fire = d.fire + Math.random(); e.atk = 0.32; const y0 = e.h + (d.drive ? 108 : 62), x0 = e.x + e.dir * (d.drive ? 60 : 34) * (d.drive ? Math.sign(dx) || 1 : 1), T = Math.max(0.3, Math.abs(dx) / 430); sound.playLaser();
        this.shots.push({ x: x0, z: e.z, y: y0, vx: (r.x + r.vx * T * 0.75 - x0) / T, vz: (r.z - e.z) / T, vy: (r.h + 55 - y0) / T, life: T + 0.35, color: "#ff5a3c" });
      }
    }
    this.foes = this.foes.filter((e) => e.hp > 0 && !(e.gap > 0.6) && e.x > this.cam - 1500);
  }

  pick() {
    const { fx, hooks, state } = this.env;
    for (const g of this.loot) for (const r of this.up()) {
      if (g.got || Math.abs(r.x - g.x) > 78 || Math.abs(r.z - g.z) > 0.13 || r.falling) continue; g.got = true; const p = r.p, y = this.sy(g.z, groundH(g.x, g.z)) - 50;
      if (g.kind === "vial") hooks.vial(g.x, y); else if (g.kind === "cd") hooks.cd(g.x, y);
      else { sound.playPowerup(); if (g.kind === "medkit") { p.hp = Math.min(p.maxHp, p.hp + 2); fx.addPopup(g.x, y, "+2 HEALTH", "#67e878", 18); } else if (g.kind === "shield") { p.shieldCharges = Math.max(p.shieldCharges || 0, 2); fx.addPopup(g.x, y, "SHIELD!", "#8bf299", 18); } else { p.rapidTimer = 14; fx.addPopup(g.x, y, "TRIPLE BLASTER!", "#7eefff", 18); } hooks.hp(); }
    }
    this.loot = this.loot.filter((g) => !g.got);
  }

  // ---------------------------------------------------------------- the rescue, then the bombers
  rescue() {
    if (this.free) return; const { fx, hooks } = this.env, y = this.sy(0.62, groundH(CAMP, 0.62)); this.free = true; this.openT = 0.001; this.lock = 0;
    this.lines = []; this.line = null; sound.playCrateBreak(); sound.playVictory(); fx.shake(9, 0.3); fx.burstDebris(CAMP - 40, y - 80, 16, ["#8a4427", "#5c5a58"]); hooks.banner(`${NAMES[this.captive]} IS FREE!`, "NOW LET'S GET OUT OF HERE", 2.6); hooks.points(2000, CAMP, y - 160); for (const r of this.up()) { r.p.hp = r.p.maxHp; r.p.addSuper(40); } hooks.hp();
    this.say(0.7, this.captive, THANKS[this.captive], `thanks_${this.captive}`);
    this.say(0.3, "villain", "They took my prisoner? How tiresome. Flatten that valley, darling. All of it.", "flatten");
    this.say(0.2, "blackpaw", "Bombers inbound! You've got about a minute. RIDE!", "bombers");
  }
  camp(dt) {
    this.shakeT = Math.max(0, (this.shakeT || 0) - dt);
    if (!this.free || this.gate >= 1 && this.pal) return; this.openT += dt;
    if (!this.pal && this.openT > 2.6) this.pal = { x: CAMP + 170, z: 0.62, h: groundH(CAMP + 170, 0.62), ang: 0, fold: 1, vx: 0, wait: true };
    if (!this.gate && (this.openT > 24 || this.line && this.line.id === "grounded_bombers")) { this.gate = 0.001; this.clock = FUSE; sound.playBossRoar(); this.env.hooks.banner("BOMBERS INCOMING!", "GET OUT OF THE VALLEY!", 3); this.env.fx.shake(8, 0.5); this.reach(RACE); }
    if (this.gate) this.gate = Math.min(1, this.gate + dt * 0.9);
  }
  race(dt) {
    const { fx, hooks } = this.env, lead = this.lead();
    if (this.pal && this.trail.length) { const q = this.trail[Math.max(0, this.trail.length - 44)], w = this.pal; if (w.wait && q[0] > w.x) w.wait = false; if (!w.wait) { const px = w.x; w.x = lerp(w.x, q[0] - 90, Math.min(1, dt * 7)); if (Math.abs(q[0] - w.x) > 700) w.x = q[0]; const zz = q[1] + (crackAt(w.x, q[1]) || Math.abs(q[1] - 0.5) < 0.01 ? 0 : 0); w.z = lerp(w.z, zz, Math.min(1, dt * 6)); w.vx = (w.x - px) / Math.max(dt, 0.001); w.h = crackAt(w.x, w.z) ? Math.max(q[2], w.h - 300 * dt) : Math.max(this.rideH(w.x, w.z), q[2] > this.rideH(q[0], q[1]) + 14 ? q[2] : 0, w.h - 420 * dt); w.ang = lerp(w.ang, q[3], Math.min(1, dt * 8)); w.roll = (w.roll || 0) + w.vx * dt; if (Math.abs(w.vx) > 80 && Math.random() < dt * 14) this.dust(w.x - 66, w.z, w.h, 1, 0.8); } }
    if ((!this.clock && !this.flat) || !lead) return;
    const before = this.clock; this.clock = Math.max(0, this.clock - dt); if (this.clock < 10.5 && Math.floor(before) !== Math.floor(this.clock)) sound.playUiSelect();
    if (this.clock <= 0) { // too slow: the whole valley goes up
      if (!this.flat) { this.flat = 0.001; sound.playExplosion(true); fx.shake(34, 1.4); hooks.rumble(1, 1, 900); hooks.banner("TOO LATE!", "THE VALLEY IS GONE", 2); for (let i = 0; i < 12; i++) this.boom(this.cam + rnd(i) * W, rnd(i + 40), groundH(this.cam + rnd(i) * W, 0.5), 2 + rnd(i + 9)); }
      this.flat += dt; if (this.flat > 1.5) { this.flat = 0; this.clock = 0.001; hooks.gameOver(); } return;
    }
    // bombs: a red ring on the ground first, then the bang
    this.nextBomb -= dt; if (this.nextBomb <= 0) {
      this.nextBomb = 3.5 - (1 - this.clock / FUSE) * 1.1; const n = this.clock < 40 ? 3 : 2, x = lead.x + Math.max(lead.vx, 120) * 1.7;
      this.planes.push({ x: this.cam - 500, t: 0, y: 176 + rnd(this.t) * 40 }); for (let i = 0; i < n; i++) { const bx = x + (i - (n - 1) / 2) * 260, z = i === 0 ? clamp(lead.z + (rnd(this.t * 3) - 0.5) * 0.7, 0.1, 0.9) : 0.1 + rnd(this.t + i * 7) * 0.8; if (!crackAt(bx, z)) this.bombs.push({ x: bx, z, h: groundH(bx, z), t: 0, fuse: 1.55 + i * 0.16 }); }
    }
    if ((this.waves === 0 && lead.x > 25900) || (this.waves === 1 && lead.x > 29900) || (this.waves === 2 && lead.x > 33000)) { const k = this.waves++; for (let i = 0; i < (k === 2 ? 2 : 1); i++) { const e = this.foe("buggy", this.cam - 260 - i * 260, 0.5); e.side = i ? -190 : -330; e.off = i ? -0.34 : 0.34; e.vx = lead.vx + 200; e.fire = 2; this.foes.push(e); } this.env.fx.addPopup(this.cam + 150, this.sy(0.5, road(this.cam + 150)) - 150, "BEHIND YOU!", "#ffb347", 22); }
  }
  drift(dt) {
    const { fx, hooks } = this.env;
    for (const b of this.bombs) { b.t += dt; if (b.t >= b.fuse) { b.gone = true; sound.playExplosion(true); fx.shake(13, 0.3); hooks.rumble(0.5, 0.6, 180); this.boom(b.x, b.z, b.h, 1.35); fx.burstDebris(b.x, this.sy(b.z, b.h) - 20, 20, ["#8a4a2a", "#5a3020", "#d98a50"]); for (const r of this.up()) if (!r.falling && Math.abs(r.x - b.x) < 125 && Math.abs(r.z - b.z) < 0.24 && r.h < b.h + 130) { if (this.hurt(r)) { r.vh = 300; r.air = true; r.h += 4; } } for (const e of this.foes) if (Math.abs(e.x - b.x) < 130 && Math.abs(e.z - b.z) < 0.26) this.hit(e, 5); } }
    this.bombs = this.bombs.filter((b) => !b.gone);
    for (const q of this.planes) { q.t += dt; q.x += 920 * dt; } this.planes = this.planes.filter((q) => q.x < this.cam + W + 700 && q.t < 5);
    for (const b of this.booms) b.t += dt; this.booms = this.booms.filter((b) => b.t < 0.95);
    for (const q of this.flying) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.vx * dt * 0.02; } this.flying = this.flying.filter((q) => q.t < 1.6);
    for (const q of this.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 10 * dt; q.vx *= 1 - dt * 1.4; } this.puffs = this.puffs.filter((q) => q.t < q.life);
    for (const o of this.near || []) if (o.flash > 0) o.flash -= dt;
  }
  dust(x, z, h, n, size) { for (let i = 0; i < n && this.puffs.length < 90; i++) this.puffs.push({ x: x + (Math.random() - 0.5) * 30 * n ** 0.5, y: this.sy(z, h) - 6 - Math.random() * 12, z, vx: (Math.random() - 0.5) * 130, vy: -20 - Math.random() * 55, r: (16 + Math.random() * 20) * size, t: 0, life: 0.6 + Math.random() * 0.6 }); }

  // Over the last ridge: the borrowed helium goes in, the treads fold up and everybody flies. arrive() is also what developer mode calls.
  arrive() {
    if (this.done) return; this.done = true; this.out = 0; this.shots = []; this.foes = []; this.bombs = []; this.clock = 0; this.lines = []; this.line = null; this.free = true; const { hooks } = this.env;
    for (const r of this.riders) { r.p.hp = Math.max(1, r.p.hp); r.falling = r.tumble = 0; if (r.down > 0) { r.down = 0; } if (r.x < END - 200) { this.place(r, END + 20, 0.5); this.cam = END - 500; this.camH = road(END); } }
    if (!this.pal || this.pal.x < END - 900) this.pal = { x: END - 220, z: 0.7, h: groundH(END - 220, 0.7), ang: 0, fold: 1, vx: 200 };
    hooks.progress(1); sound.playVictory(); hooks.banner("MADE IT!", "NEXT STOP: CITY HALL", 3); this.say(0.4, this.captive, "Oh, and I borrowed their helium. All of it. Hold on to something!", `helium_${this.captive}`);
  }
  leave(dt) {
    const was = this.out; this.out += dt; const { fx, hooks } = this.env, k = Math.max(0, this.out - 1.5);
    [...this.riders, this.pal].forEach((r, i) => { r.vx = lerp(r.vx || 0, k > 0 ? 200 + k * k * 70 : 170, Math.min(1, dt * 3)); r.x += r.vx * dt; r.roll = (r.roll || 0) + r.vx * dt; const g = groundH(r.x, r.z); r.fold = clamp(1 - k * 1.7, 0, 1); r.fly = k > 0.1; r.h = k > 0 ? Math.max(g, Math.min(g + 250 - i * 60, r.h + clamp(k * 200, 0, 170) * dt)) : g; r.ang = lerp(r.ang, k > 0 ? (r.h - g > 200 ? -0.04 : -0.2) : -Math.atan((groundH(r.x + 58, r.z) - groundH(r.x - 58, r.z)) / 116), Math.min(1, dt * 5)); if (k <= 0 && Math.random() < dt * 14) this.dust(r.x - 66, r.z, r.h, 1, 0.7); });
    for (const [at, x, s] of [[2.0, 120, 1.5], [2.3, 420, 1.9], [2.55, 760, 2.2], [2.9, 260, 2.8], [3.1, 940, 2.4], [3.4, 560, 3.2]]) if (was < at && this.out >= at) { sound.playExplosion(true); fx.shake(20, 0.5); hooks.rumble(0.8, 0.9, 240); this.booms.push({ x: this.cam + x, z: 0.8, h: groundH(this.cam + x, 0.8), t: 0, size: s }); }
    this.camH += (road(this.cam + 600) - this.camH) * Math.min(1, dt * 3); if (k <= 0) this.cam += 110 * dt; else this.cam += (150 + k * 40) * dt;
    if (this.out > 5.2 && !this.line && !this.lines.length) this.fade = (this.fade || 0) + dt;
    if (this.fade > 0.8 && !this.won) { this.won = true; hooks.escaped(); }
  }
  devNextSection() {
    if (this.stop >= STOPS.length - 1) { this.arrive(); return; }
    if (this.stop === RACE - 1 && !this.free) { this.foes = this.foes.filter((e) => !e.camp); for (const r of this.riders) this.place(r, CAMP - 300, 0.5); this.cam = CAMP - 800; this.camH = road(CAMP); this.rescue(); return; }
    const x = STOPS[this.stop + 1][0] + 20; for (const r of this.riders) this.place(r, x, 0.5); this.cam = x - 420; this.camH = road(x); this.crash = 0; this.reach(this.stop + 1); this.prep(true);
  }

  // ---------------------------------------------------------------- drawing
  // Keep the ground tiles painted a little ahead of the camera, a few columns each frame.
  prep(now = false) {
    const k = this.k || 1, a = Math.floor(this.cam / TW), b = Math.floor((this.cam + W) / TW), end = performance.now() + (this.tiles.size < 3 ? 14 : 3.2);
    for (const [key, t] of this.tiles) if (t.i < a - 2 || t.i > b + 3 || t.k !== k) { t.cv.width = 0; this.tiles.delete(key); }
    for (let i = a; i <= b + 2; i++) { let t = this.tiles.get(i); if (!t) { t = new Tile(i, k); this.tiles.set(i, t); } if (!t.done) t.work(now && i <= b ? 0 : end); if (!now && performance.now() > end) break; }
  }

  render(ctx, time, drawFX, inputKind = "keyboard") {
    const cs = ctx.canvas.width / W, { fx } = this.env, t = this.t, k = cs > 1.2 ? 1.5 : 1; if (this.k !== k) { this.k = k; this.prep(true); }
    ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save();
    if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / 0.3); ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
    const cam = Math.round(this.cam * cs) / cs, camY = -Math.round(this.camH * cs) / cs; this.vx0 = cam; this.vy0 = camY;
    // sky, City Hall on the horizon, the badlands
    ctx.fillStyle = "#c98a5e"; ctx.fillRect(-20, -20, W + 40, H + 40);
    const lift = clamp(this.camH * 0.12, -20, 60);
    if (ok(A.sky)) ctx.drawImage(A.sky, -30 - cam * 0.0012, -70 + lift * 0.5, 1400, 788);
    if (ok(A.mid)) { const w = 1500, h = w * A.mid.naturalHeight / A.mid.naturalWidth, s = cam * 0.22, n = Math.floor(s / w); for (let i = n; i <= n + 1; i++) { const x = i * w - s, y = -105 + lift; ctx.save(); if (i & 1) { ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(A.mid, 0, y, w + 1, h); } else ctx.drawImage(A.mid, x, y, w + 1, h); ctx.restore(); }
      const g = ctx.createLinearGradient(0, 210, 0, 470); g.addColorStop(0, "rgba(232,158,104,0)"); g.addColorStop(1, "rgba(232,158,104,.55)"); ctx.fillStyle = g; ctx.fillRect(-20, 210, W + 40, H); }
    if (this.planes.length) for (const q of this.planes) if (ok(A.bomber)) { ctx.save(); ctx.translate(q.x - cam, q.y); ctx.rotate(0.03); ctx.drawImage(A.bomber, -170, -80, 340, 158); ctx.restore(); }
    ctx.translate(-cam, -camY);
    for (let i = Math.floor(cam / TW); i <= Math.floor((cam + W) / TW); i++) { let q = this.tiles.get(i); if (!q) { q = new Tile(i, k); this.tiles.set(i, q); } if (!q.done) q.work(0); if (q.done) ctx.drawImage(q.cv, q.x0, q.top, TW + 0.5, q.h / k); }
    // flat things on the ground
    for (const [x, z, s] of this.scorch) if (x > cam - 200 && x < cam + W + 200) { const y = this.sy(z, groundH(x, z)); ctx.fillStyle = "rgba(30,14,8,.42)"; ctx.beginPath(); ctx.ellipse(x, y, 92 * s, 24 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(20,9,6,.4)"; ctx.beginPath(); ctx.ellipse(x, y, 54 * s, 14 * s, 0, 0, 7); ctx.fill(); }
    for (const b of this.bombs) { const f = b.t / b.fuse, y = this.sy(b.z, b.h); ctx.strokeStyle = `rgba(255,60,40,${0.55 + 0.4 * Math.sin(t * 22)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(b.x, y, 125, 40, 0, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(255,60,40,.2)"; ctx.beginPath(); ctx.ellipse(b.x, y, 125 * f, 40 * f, 0, 0, 7); ctx.fill(); }
    for (const [x, z, s, n] of PEBBLES) if (x > cam - 60 && x < cam + W + 60) { const img = n < 0.6 ? A.boulder : n < 0.85 ? A.slab : A.rocks; if (!ok(img)) continue; const w = 150 * s, h = w * img.naturalHeight / img.naturalWidth, y = this.sy(z, groundH(x, z)); ctx.fillStyle = "rgba(50,20,10,.3)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.5, w * 0.12, 0, 0, 7); ctx.fill(); ctx.drawImage(img, x - w / 2, y - h * 0.86, w, h); }
    this.arrows(ctx, t, cam);
    if (this.done) for (const b of this.booms) this.drawBoom(ctx, b); // the valley goes up behind them
    // everything that stands up, far to near
    const list = [], see = (x, m = 260) => x > cam - m && x < cam + W + m;
    for (const o of this.stuff) if (!o.gone && see(o.x, 300)) list.push([o.z, () => this.drawStuff(ctx, o)]);
    for (const s of SIGNS) if (see(s[0])) list.push([s[1], () => this.drawSign(ctx, s)]);
    for (const e of this.foes) if (see(e.x)) list.push([e.z + (e.on ? -0.005 : 0), () => this.drawFoe(ctx, e)]);
    for (const g of this.loot) if (see(g.x)) list.push([g.z, () => this.drawLoot(ctx, g, t)]);
    if (see(CAMP, 400)) list.push([0.62, () => this.drawCage(ctx, t)]);
    if (see(GATE, 300) && this.gate < 1) for (const z of [1, 0.72, 0.44, 0.16]) list.push([z, () => this.drawGate(ctx, z)]);
    if (this.pal && !this.done || this.pal) list.push([this.pal.z - 0.01, () => this.drawBike(ctx, this.pal, this.captive, time, 7)]);
    this.riders.forEach((r, i) => { if (r.down > 0) return; let z = r.z; for (const o of this.near || []) if (KIT[o.kind].up && Math.abs(o.x - r.x) < KIT[o.kind].half + 60 && Math.abs(o.z - r.z) < 0.16) z = Math.min(z, o.z - 0.004); list.push([z - 0.002, () => this.drawRider(ctx, r, i, time)]); });
    for (const q of this.puffs) list.push([q.z - 0.02, () => { const f = q.t / q.life; cloud(ctx, "214,152,106", q.x, q.y, q.r * (0.8 + f * 1.6), 0.85 * (1 - f) * Math.min(1, q.t * 9)); }]);
    list.sort((a, b) => b[0] - a[0]); for (const q of list) q[1]();
    for (const b of this.bombs) { const f = clamp((b.t - b.fuse + 0.55) / 0.55, 0, 1); if (f > 0) { const y = this.sy(b.z, b.h) - (1 - f) * 620; ctx.fillStyle = "#3a2a28"; ctx.beginPath(); ctx.ellipse(b.x, y - 20, 12, 27, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#c23a22"; ctx.beginPath(); ctx.ellipse(b.x, y - 3, 9, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#54413c"; ctx.fillRect(b.x - 13, y - 52, 26, 9); } }
    const { assets } = this.env;
    for (const q of this.flying) { drawConfetti(ctx, q.x0, q.y0 - 70, q.t, q.x0 % 50, 1e9, 18); ctx.save(); ctx.translate(q.x, q.y - 55); ctx.rotate(q.a); ctx.translate(0, 55); assets.drawSpriteFrame(ctx, q.sheet, "run1", 0, 0, { facing: q.dir, scale: 0.5 }); ctx.restore(); }
    for (const s of this.shots) { const y = this.sy(s.z, s.y); if (s.magic && drawMagic(ctx, s.magic, s.x, y, Math.atan2(-s.vy + s.vz * -DEPTH, s.vx), { age: 0.95 - s.life, time: t, seed: s.seed })) continue; ctx.fillStyle = "rgba(255,90,60,.4)"; ctx.beginPath(); ctx.arc(s.x, y, 15, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe2c0"; ctx.beginPath(); ctx.arc(s.x, y, 7, 0, 7); ctx.fill(); }
    if (!this.done) for (const b of this.booms) this.drawBoom(ctx, b);
    drawFX(ctx, fx);
    ctx.restore();
    // near dust and the dark lower edge, then the words
    const g = ctx.createLinearGradient(0, H - 130, 0, H); g.addColorStop(0, "rgba(40,16,8,0)"); g.addColorStop(1, "rgba(40,16,8,.5)"); ctx.fillStyle = g; ctx.fillRect(0, H - 130, W, 130);
    if (this.flat) { ctx.fillStyle = `rgba(255,236,200,${Math.min(1, this.flat * 1.6)})`; ctx.fillRect(0, 0, W, H); }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, this.fade * 1.6)})`; ctx.fillRect(0, 0, W, H); }
    if (this.clock > 0) this.drawClock(ctx, t);
    if (this.line) this.drawLine(ctx); else if (this.hintT > 0 && !this.crash) this.drawHint(ctx, inputKind);
  }

  // Where to cross: arrows lying on the safe strip. They show up as you get close.
  arrows(ctx, t, cam) {
    for (const [a, b, s] of CRACKS) {
      if (!s || a - cam > W || b < cam) continue; const z = clamp((Math.max(0, s[0]) + Math.min(1, s[1])) / 2, 0.08, 0.92), me = this.lead(); if (!me || a - me.x > 900 || me.x > a + 60) continue;
      for (let i = 0; i < 4; i++) { const x = a - 270 + i * 62, y = this.sy(z, groundH(x, z)), on = (t * 2.4 - i * 0.5) % 2; ctx.globalAlpha = 0.35 + 0.6 * Math.max(0, Math.sin(on * Math.PI)); ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(x + 26, y); ctx.lineTo(x - 6, y - 16); ctx.lineTo(x + 5, y); ctx.lineTo(x - 6, y + 16); ctx.fill(); } ctx.globalAlpha = 1;
    }
  }
  drawStuff(ctx, o) {
    const img = A[o.kind], d = KIT[o.kind]; if (!ok(img)) return; const s = 1.08 - 0.2 * o.z, w = d.w * s, h = w * img.naturalHeight / img.naturalWidth, y = this.sy(o.z, o.h), a = d.solid && !d.blast || d.up ? -Math.atan((groundH(o.x + 60, o.z) - groundH(o.x - 60, o.z)) / 120) * (o.kind === "tower" || o.kind === "tree" ? 0 : 0.9) : 0;
    ctx.save(); ctx.translate(o.x, y); ctx.fillStyle = "rgba(50,20,10,.34)"; ctx.beginPath(); ctx.ellipse(6, 0, w * 0.5, 13 * s, a, 0, 7); ctx.fill(); ctx.rotate(a); if (o.flip) ctx.scale(-1, 1);
    const sink = o.kind === "tower" ? 8 : o.kind === "mine" ? 4 : 11 * s; ctx.drawImage(img, -w / 2, -h + sink, w, h);
    if (o.kind === "mine" && Math.sin(this.t * 7) > 0) { ctx.fillStyle = "rgba(255,70,50,.55)"; ctx.beginPath(); ctx.arc(0, -h + 8, 13, 0, 7); ctx.fill(); }
    if (o.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(img, -w / 2, -h + sink, w, h); }
    ctx.restore();
  }
  drawSign(ctx, [x, z, rows]) {
    if (!ok(A.sign)) return; const w = 150, h = w * A.sign.naturalHeight / A.sign.naturalWidth, y = this.sy(z, groundH(x, z)) + 8; ctx.save(); ctx.translate(x, y); ctx.drawImage(A.sign, -w * 0.45, -h, w, h);
    ctx.translate(-w * 0.45 + w * 0.51, -h + h * 0.285); ctx.rotate(0.21); ctx.fillStyle = "#3a1c10"; ctx.textAlign = "center"; const n = Math.max(...rows.map((r) => r.length)); ctx.font = `900 ${Math.min(20, Math.floor(158 / n))}px Inter, sans-serif`; rows.forEach((r, i) => ctx.fillText(r, 0, 6 + (i - (rows.length - 1) / 2) * 20)); ctx.restore();
  }
  drawGate(ctx, z) { if (!ok(A.barrier)) return; const w = 220, h = w * A.barrier.naturalHeight / A.barrier.naturalWidth; ctx.save(); ctx.globalAlpha = 1 - this.gate; ctx.translate(GATE, this.sy(z, groundH(GATE, z)) + this.gate * 60); ctx.rotate(this.gate * 0.5); ctx.drawImage(A.barrier, -w / 2, -h + 12, w, h); ctx.restore(); }
  drawCage(ctx, t) {
    const z = 0.62, y = this.sy(z, groundH(CAMP, z)) + 8, w = 262, img = A.cage; if (!ok(img)) return; const h = w * img.naturalHeight / img.naturalWidth, [, , tall] = POSES[this.captive], freed = this.openT > 0 || this.free, sh = this.shakeT > 0 ? Math.sin(t * 90) * 4 : 0;
    ctx.fillStyle = "rgba(40,16,8,.4)"; ctx.beginPath(); ctx.ellipse(CAMP, y - 4, w * 0.52, 18, 0, 0, 7); ctx.fill();
    const pose = A[`pose_${this.captive}_${freed ? 1 : 0}`], here = !freed || this.openT < 2.6 && this.openT > 0;
    const him = (x) => { if (!ok(pose)) return; const k = tall / pose.naturalHeight; ctx.drawImage(pose, x - pose.naturalWidth * k / 2, y - 18 - tall, pose.naturalWidth * k, tall); };
    
    if (freed) { ctx.save(); ctx.globalAlpha = this.openT > 0 ? 1 : 0.9; ctx.drawImage(img, CAMP - w / 2, y - h, w, h); ctx.restore(); if (here) him(CAMP - 46 + Math.min(1, this.openT * 1.6) * -110); }
    else { ctx.drawImage(img, CAMP - w / 2 + sh, y - h, w, h); him(CAMP - 34); if (ok(A.cage_front)) ctx.drawImage(A.cage_front, CAMP - w / 2 + sh, y - h, w, h); }
    if (!freed && !this.guards().length) { const a = 0.6 + 0.4 * Math.sin(t * 9); ctx.strokeStyle = `rgba(255,224,102,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CAMP - 46, y - h * 0.41, 26, 0, 7); ctx.stroke(); ctx.font = "900 18px Inter, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(30,10,6,.9)"; ctx.strokeText("SHOOT THE LOCK", CAMP - 20, y - h - 16); ctx.fillStyle = "#ffe066"; ctx.fillText("SHOOT THE LOCK", CAMP - 20, y - h - 16); }
  }
  drawLoot(ctx, g, t) {
    const it = this.env.assets.items || {}, img = g.kind === "cd" ? it.cd_the_distance || this.cdPic() : it[{ vial: "water_vial", medkit: "medkit_pack", rapid: "battery_pack", shield: "shield_cell" }[g.kind]], s = g.kind === "vial" ? 34 : 54, gy = this.sy(g.z, groundH(g.x, g.z)), y = gy - 44 + Math.sin(t * 3 + g.x) * 5;
    ctx.fillStyle = "rgba(50,20,10,.3)"; ctx.beginPath(); ctx.ellipse(g.x, gy, s * 0.4, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = g.kind === "vial" ? "rgba(92,238,255,.6)" : "#ffd166"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(g.x, y, s * 0.62, 0, 7); ctx.stroke(); if (ok(img)) ctx.drawImage(img, g.x - s / 2, y - s / 2, s, s);
  }
  cdPic() { if (!A.cd) { A.cd = new Image(); A.cd.src = "assets/items/cd_the_distance.png?v=574"; } return A.cd; }
  drawFoe(ctx, e) {
    const { assets } = this.env, s = 1.06 - 0.2 * e.z, y = this.sy(e.z, e.h); ctx.save(); ctx.translate(e.x, y); ctx.scale(s, s);
    if (!e.on) { ctx.fillStyle = "rgba(50,20,10,.35)"; ctx.beginPath(); ctx.ellipse(0, 0, e.kind === "buggy" ? 130 : 34, e.kind === "buggy" ? 15 : 8, 0, 0, 7); ctx.fill(); }
    if (e.kind === "buggy") {
      ctx.rotate(e.ang); const w = 262, img = A.buggy, h = ok(img) ? w * img.naturalHeight / img.naturalWidth : 150; ctx.translate(0, Math.sin(e.t * 23) * 1.6);
      ctx.save(); ctx.beginPath(); ctx.rect(-90, -190, 190, 134); ctx.clip(); assets.drawSpriteFrame(ctx, "henchTire", e.atk > 0 ? "atk1" : "run0", 6, -30, { facing: 1, scale: 0.42 }); ctx.restore();
      if (ok(img)) { ctx.drawImage(img, -w / 2, -h + 8, w, h); if (e.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.55; ctx.drawImage(img, -w / 2, -h + 8, w, h); } }
    } else assets.drawSpriteFrame(ctx, FOES[e.kind].sheet, e.atk > 0 ? "atk1" : e.walk ? `run${Math.floor(e.t * 8) % 4}` : "run0", 0, 0, { facing: e.dir, scale: 0.53, tintAlpha: e.flash > 0 ? 0.8 : 0 });
    ctx.restore();
  }

  drawRider(ctx, r, i, time) {
    const p = r.p; if (p.invulnTimer > 0 && !this.crash && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    let clip = false;
    if (r.falling) { // the front lip of the crack hides you as you drop
      let lip = 1e9; for (let z = r.z; z > -0.9; z -= 0.03) if (!crackAt(r.x, z)) { lip = this.sy(z, groundH(r.x, z)); break; }
      ctx.save(); ctx.beginPath(); ctx.rect(r.x - 400, -9999, 800, 9999 + lip); ctx.clip(); clip = true; ctx.globalAlpha *= clamp(1.25 - r.falling, 0, 1);
    }
    this.drawBike(ctx, r, p.characterId, time, i); if (clip) ctx.restore(); ctx.globalAlpha = 1;
    if (this.riders.length > 1) { const y = this.sy(r.z, r.h) - 176; ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(r.x - 15, y, 30, 17); ctx.fillStyle = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"][i]; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(`P${i + 1}`, r.x, y + 13); }
  }
  // The hover bike, with the tread swung down behind it. fold 0 = tucked away, 1 = on the ground.
  drawBike(ctx, r, who, time, i) {
    const id = BIKE.col[who] === undefined ? "cockatoo" : who, col = BIKE.col[id], s = (1.06 - 0.2 * r.z) * 0.86, y = this.sy(r.z, r.h), face = r.face === -1 ? -1 : 1;
    if (!r.falling) { const g = groundH(r.x, r.z); if (!crackAt(r.x, r.z)) { const up = Math.max(0, r.h - g); ctx.fillStyle = `rgba(50,20,10,${0.4 * clamp(1 - up / 420, 0.15, 1)})`; ctx.beginPath(); ctx.ellipse(r.x, this.sy(r.z, Math.max(g, Math.min(this.rideH(r.x, r.z), r.h))) + 3, 112 * s, 15 * s, clamp(r.ang, -0.5, 0.5), 0, 7); ctx.fill(); } }
    ctx.save(); ctx.translate(r.x, y); ctx.scale(s, s);
    const wob = (r.wob || 0) * Math.sin(time * 47) * 0.16 + (r.rough && Math.abs(r.vx) > 20 ? Math.sin(time * 31) * 0.02 : 0); ctx.rotate(r.ang + wob); if (r.tumble > 0 && r.air && !r.crash) { ctx.translate(0, -70); ctx.rotate(-(1.15 - r.tumble) / 1.15 * TAU); ctx.translate(0, 70); }
    const fold = r.fold === undefined ? 1 : r.fold, lift = 9 * fold + 4, shake = r.vx && !r.air && !r.fly ? Math.sin(time * 38 + i) * Math.min(1.4, Math.abs(r.vx) / 260) : 0, bx = -BIKE.w * 0.5, by = -BIKE.h - lift + shake + (r.fly ? Math.sin(time * 4 + i * 2) * 3 : 0);
    if (r.boosted || r.fly) { const spot = face > 0 ? BIKE.right : BIKE.left; ctx.save(); ctx.translate(BIKE.w * (spot.tail - 0.5) + face * 4, by + BIKE.h * BIKE.tailY); ctx.scale(-face, 1); drawFire(ctx, "boost", time + i, r.fly ? 168 : 120); ctx.restore(); }
    if (r.crash) { ctx.save(); for (let q = 0; q < 6; q++) { cloud(ctx, q < 2 ? "255,138,60" : "62,48,44", -70 - q * 26 + Math.sin(time * 9 + q) * 8, -60 - q * 34, 28 + q * 13, 1); } ctx.restore(); }
    this.drawTread(ctx, r, face, fold);
    ctx.translate(-62 * face, -46); ctx.rotate(0.125 * fold * face); ctx.translate(62 * face, 46); // nose down, so the skis sit on the dirt
    const wind = face > 0 && ART[`ride_${id}`], sx = (Math.floor(time * (6 + Math.abs(r.vx || 0) / 45) + i * 2) % 6) * BIKE.cw;
    if (ok(wind)) { const q = wind.q || 1; ctx.drawImage(wind, sx * q, 0, BIKE.cw * q, BIKE.ch * q, bx, by, BIKE.w, BIKE.h); if (this.env.talking && this.env.talking(who)) { ctx.save(); ctx.translate(bx, by); ctx.scale(BIKE.w / BIKE.cw, BIKE.h / BIKE.ch); flapRider(ctx, wind, col, sx, talkOpen(time)); ctx.restore(); } }
    else if (ok(ART.bikes)) { const q = ART.bikes.q || 1; ctx.drawImage(ART.bikes, col * BIKE.cw * q, (face > 0 ? 0 : BIKE.ch) * q, BIKE.cw * q, BIKE.ch * q, bx, by, BIKE.w, BIKE.h); }
    if (r.muzzle > 0) { const spot = face > 0 ? BIKE.right : BIKE.left; ctx.save(); ctx.translate(BIKE.w * (spot.nose - 0.5) - face * 5, by + BIKE.h * BIKE.noseY); ctx.scale(face, 1); drawBurst(ctx, r.kind || "wind", 14, 0, 88, 1 - r.muzzle / 0.07); ctx.restore(); }
    if (r.p && r.p.shieldCharges > 0) { ctx.strokeStyle = "rgba(139,242,153,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -80, 146, 96, 0, 0, 7); ctx.stroke(); }
    if (r.flash > 0) { ctx.fillStyle = `rgba(255,70,50,${r.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(0, -78, 132, 86, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  drawTread(ctx, r, face, fold) {
    const img = A.tread; if (!ok(img) || fold <= 0.02) return; const w = 124, h = w * img.naturalHeight / img.naturalWidth; ctx.save(); ctx.scale(face, 1); ctx.translate(-34, -34); ctx.rotate((1 - fold) * 1.9); ctx.translate(34, 34); ctx.globalAlpha *= Math.min(1, fold * 2);
    ctx.drawImage(img, -124, -h + 3, w, h); ctx.translate(-124, -h + 3); // then the cleats run round the belt
    const P = TREAD.map(([x, y]) => [x * w, y * h]); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.lineJoin = "round"; ctx.setLineDash([3.2, 5.2]); ctx.lineDashOffset = (r.roll || 0) * face * 0.86; ctx.strokeStyle = "rgba(150,132,112,.8)"; ctx.lineWidth = 3.4; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  drawBoom(ctx, b) {
    const f = b.t / 0.95, y = this.sy(b.z, b.h), s = b.size; ctx.save(); ctx.translate(b.x, y);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(b.x + i), d = (30 + rnd(i + b.x) * 70) * s * Math.sqrt(f), q = (62 - i * 2) * s * (0.5 + f * 0.8); cloud(ctx, i % 3 ? "70,44,36" : "120,76,54", Math.cos(a) * d * 1.2, -40 * s - Math.abs(Math.sin(a)) * d * 1.3 - f * 70 * s, q * 1.5, 1 - f); }
    if (f < 0.55) { const k = f / 0.55, g = ctx.createRadialGradient(0, -46 * s, 4, 0, -46 * s, 120 * s * (0.4 + k * 0.7)); g.addColorStop(0, `rgba(255,250,214,${1 - k})`); g.addColorStop(0.35, `rgba(255,196,70,${0.95 * (1 - k)})`); g.addColorStop(0.75, `rgba(255,96,30,${0.7 * (1 - k)})`); g.addColorStop(1, "rgba(200,40,10,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -46 * s, 130 * s, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  drawClock(ctx, t) {
    const c = Math.ceil(this.clock), hot = c <= 15, p = hot ? 1 + 0.06 * Math.sin(t * 12) : 1; ctx.save(); ctx.translate(W / 2, 118); ctx.scale(p, p); ctx.fillStyle = "rgba(30,8,6,.82)"; ctx.beginPath(); ctx.roundRect(-108, -30, 216, 58, 12); ctx.fill(); ctx.strokeStyle = hot ? "#ff5a3c" : "#ffb347"; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = "center"; ctx.fillStyle = "#ffb347"; ctx.font = "900 12px Inter, sans-serif"; ctx.fillText("BOMBERS HIT IN", 0, -11); ctx.fillStyle = hot ? "#ff7a5c" : "#fff"; ctx.font = "900 28px Inter, sans-serif"; ctx.fillText(`${Math.floor(c / 60)}:${String(c % 60).padStart(2, "0")}`, 0, 18); ctx.restore();
  }
  drawLine(ctx) {
    const { who, text, t } = this.line; ctx.save(); ctx.globalAlpha = clamp(t * 5, 0, 1); ctx.font = "600 18px Inter, sans-serif"; const rows = [""];
    for (const w of text.split(" ")) { const q = `${rows[rows.length - 1]} ${w}`.trim(); if (ctx.measureText(q).width > 700) rows.push(w); else rows[rows.length - 1] = q; }
    const h = 44 + rows.length * 25, y = 700 - h; ctx.fillStyle = "rgba(10,14,20,0.88)"; ctx.beginPath(); ctx.roundRect(W / 2 - 385, y, 770, h, 12); ctx.fill(); ctx.strokeStyle = COLORS[who]; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = COLORS[who]; ctx.font = "900 13px Inter, sans-serif"; ctx.fillText(NAMES[who], W / 2 - 362, y + 25); ctx.fillStyle = "#fff"; ctx.font = "600 18px Inter, sans-serif"; rows.forEach((q, i) => ctx.fillText(q, W / 2 - 362, y + 50 + i * 25)); ctx.restore();
  }
  drawHint(ctx, kind) {
    const pad = [["LEFT STICK", "Drive, and steer in or out"], ["HOLD DASH", "Full speed"], ["JUMP", "Hop"], ["FIRE", "Aims itself at what's ahead"]], rows = { xbox: [["LEFT STICK", pad[0][1]], ["HOLD B", pad[1][1]], ["A", pad[2][1]], ["RT", pad[3][1]]], playstation: [["LEFT STICK", pad[0][1]], ["HOLD ○", pad[1][1]], ["✕", pad[2][1]], ["R2", pad[3][1]]], touch: pad, keyboard: [["A / D", "Drive"], ["W / S", "Steer to the back, or to the front"], ["HOLD SHIFT", "Full speed"], ["SPACE", "Hop"], ["CLICK or F", "Fire"]] }[kind] || pad;
    const h = 30 + rows.length * 26, y0 = 694 - h; ctx.save(); ctx.globalAlpha = Math.min(1, this.hintT); ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(W / 2 - 255, y0, 510, h, 12); ctx.fill(); ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    rows.forEach(([k, v], i) => { ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, W / 2 - 90, y0 + 32 + i * 26); ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, W / 2 - 70, y0 + 32 + i * 26); }); ctx.restore();
  }
}
// The middle of the belt on the tread picture, as fractions of it.
const TREAD = [[0.4, 0.045], [0.52, 0.04], [0.92, 0.4], [0.975, 0.56], [0.9, 0.86], [0.8, 0.955], [0.12, 0.955], [0.03, 0.82], [0.03, 0.66]];
