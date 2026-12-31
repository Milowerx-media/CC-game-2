// THE DEEP (Level 4): something rams the boat after Harbor Fight, it sinks, and the squad swims to the docks.
// Open water, a sunken battleship, a drowned city, and a mutant orca. It plugs into the game the same way The Climb does.
//
// Coordinates: x runs to the right, y runs DOWN from the surface (y = 0). The camera shows 1280 x 720 of it.
// The layout is in the lists below: ZONES, STOPS (checkpoints), WALLS, VENTS (air), CREW (creatures), LOOT, VALVES, STREAMS.
// AIR (from the owner): the tank runs down all the time and only bubbles fill it. Empty = one heart every few seconds, so there is always time to reach a vent.
// Only attacks hurt. Bumping into a creature never does.
// The backgrounds are made from paintings the game already has, tinted blue, until the real undersea paintings come.
import { wear, TUNE } from "./feel.js?v=580";
import { sound } from "./audio.js?v=580";
import { KINDS, drawMagic } from "./magic.js?v=580";
import { rideMagic } from "./skyrun.js?v=580";
import { cheer, countFreed, drawConfetti } from "./redeyes.js?v=580";
import { loadClose, drawFace } from "./poses.js?v=580";
import { SEA_ART } from "./seaart.js?v=580";

const W = 1280, H = 720, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
const ok = (i) => i && i.complete && i.naturalWidth > 0;

// ------------------------------------------------------------------ things to tune
export const RULES = {
  tank: 24,        // seconds of air in a full tank
  fill: 1.15,      // tanks per second while you are in a stream of bubbles
  gulp: 0.4,       // how much one loose bubble gives
  choke: 2.8,      // seconds between lost hearts when the tank is empty
  swim: 330, burst: 820, orca: 200
};
// hp = hits, r = how big its body is for hits, s = drawn size (1 = the size in the picture), see = how close you get before it notices
export const FISH = {
  guppy: { art: "abyssal", hp: 1, r: 30, s: 0.2, see: 620, score: 100, way: "school", lamp: [180, -86] },
  gulper: { art: "gulper", shut: "gulper2", hp: 3, r: 46, s: 0.34, see: 560, score: 250, way: "bite" },
  angler: { art: "angler", shut: "angler2", hp: 7, r: 66, s: 0.5, see: 520, score: 450, way: "bite", slow: 1, lamp: [196, -88] },
  barnacle: { art: "barnacle", hp: 5, r: 60, s: 0.44, see: 640, score: 350, way: "spit" },
  brine: { art: "brine", hp: 4, r: 48, s: 0.42, see: 700, score: 350, way: "dash" },
  clam: { art: "clamator", hp: 4, r: 46, s: 0.36, see: 620, score: 300, way: "spit", pearl: 1 },
  coral: { art: "coral", hp: 5, r: 54, s: 0.4, see: 560, score: 350, way: "spit", sit: 1 },
  eel: { art: "deep", hp: 4, r: 52, s: 0.42, see: 520, score: 400, way: "zap" },
  kelp: { art: "kelp", hp: 4, r: 54, s: 0.44, see: 430, score: 400, way: "bite", hide: 1 },
  manta: { art: "manta1", hp: 4, r: 50, s: 0.62, see: 680, score: 350, way: "swoop" },
  puffer: { art: "puffer", hp: 3, r: 46, s: 0.28, see: 380, score: 300, way: "puff" },
  urchin: { art: "urchin", hp: 4, r: 46, s: 0.3, see: 420, score: 300, way: "spines", sit: 0 }
};

// ------------------------------------------------------------------ the map
const ZONES = [["OPEN WATER", 0, 5200], ["THE BATTLESHIP", 5200, 10100], ["THE DROWNED CITY", 10100, 15500], ["THE ORCA", 15500, 17400]];
const STOPS = [[260, 220], [2750, 620], [5330, 640], [7700, 520], [10260, 560], [12900, 460], [15620, 560]]; // where you start again: x, y
const END = 17400, BED = 1210; // the sea bed
const bed = (x) => BED - 26 * Math.sin(x / 310) - 16 * Math.sin(x / 97 + 1);
const topOf = (x) => (x > 5230 && x < 10060 ? 330 : 70), lowOf = (x) => (x > 5230 && x < 10060 ? 986 : bed(x) - 6);
// Solid things: x, y, width, height, look. steel = the ship, rock, wall = part of a building (drawn with it)
const WALLS = [
  [1700, 930, 330, 400, "rock"], [2300, 60, 240, 330, "rock"], [3500, 840, 300, 500, "rock"], [4240, 60, 260, 420, "rock"],
  // the battleship: hull, walls between the rooms, and two decks in the middle
  [5200, 150, 46, 390, "hull"], [5200, 780, 46, 260, "hull"],
  [6000, 330, 40, 210, "steel"], [6000, 700, 40, 290, "steel"], [6640, 330, 40, 400, "steel"], [6640, 880, 40, 110, "steel"], [7240, 330, 40, 90, "steel"], [7240, 580, 40, 410, "steel"],
  [7560, 648, 1000, 34, "deck"], [8900, 330, 40, 190, "steel"], [8900, 690, 40, 300, "steel"], [9420, 330, 40, 330, "steel"], [9420, 830, 40, 160, "steel"],
  [10050, 150, 46, 390, "hull"], [10050, 780, 46, 260, "hull"],
  // the city: towers you swim over, under or through
  [10980, 760, 300, 500, "tower2"], [11700, 60, 270, 440, "hang"], [11700, 760, 270, 500, "tower3"], [12420, 640, 300, 620, "tower1"], [13460, 60, 280, 560, "hang"], [13460, 860, 280, 400, "tower2"], [14180, 700, 300, 560, "tower3"], [14760, 60, 260, 380, "hang"],
  // rocks in the orca's bay. When he charges you, get out of the way and let him hit one.
  [15500, 60, 40, 1200, "edge"], [17300, 60, 120, 1200, "rock"]
];
const HATCH = [8560, 330, 40, 660]; // opens when both valves are turned
const VALVES = [[8350, 440], [8350, 880]];
const VENTS = [900, 2150, 3260, 4470, 5480, 6960, 8180, 9700, 10520, 11440, 12900, 14080, 15240, 15760, 16420, 17060];
const STREAMS = [[11060, 420, 1000, 190, 1], [13780, 500, 900, 170, 1]]; // currents that carry you: x, y, width, height, direction
const CREW = [
  ["guppy", 1150, 420], ["guppy", 1210, 480], ["guppy", 1290, 400], ["gulper", 1980, 560], ["guppy", 2480, 760], ["guppy", 2540, 700], ["guppy", 2620, 780], ["manta", 3050, 260], ["clam", 3420, 1080], ["gulper", 3350, 520], ["urchin", 3980, 620],
  ["eel", 5760, 640], ["guppy", 6260, 480], ["guppy", 6330, 520], ["barnacle", 6480, 820], ["gulper", 6900, 520], ["angler", 7120, 780], ["brine", 7980, 470], ["urchin", 7980, 850], ["eel", 8240, 800], ["guppy", 8180, 420],
  ["guppy", 10620, 400], ["guppy", 10690, 460], ["guppy", 10780, 380], ["kelp", 10820, 1010], ["puffer", 11360, 760], ["brine", 11560, 560], ["coral", 12080, 1130], ["manta", 12240, 240], ["puffer", 12600, 420], ["kelp", 13060, 960], ["brine", 13220, 640], ["coral", 13900, 1130], ["manta", 13960, 260], ["eel", 14400, 480]
];
// Ambushes: when you get past "at" nobody leaves (left, right) until every wave is beaten. Each creature: kind, x, y.
const TRAPS = [
  { at: 4300, box: [3850, 5080], waves: [[["guppy", 4900, 420], ["guppy", 5000, 520], ["guppy", 4950, 700], ["guppy", 3950, 480], ["guppy", 3960, 760]], [["gulper", 4960, 560], ["gulper", 3960, 860], ["manta", 4900, 240]]] },
  { at: 9190, box: [8950, 10010], waves: [[["eel", 9300, 480], ["guppy", 9340, 800], ["guppy", 9300, 900], ["guppy", 9060, 420]], [["angler", 9640, 560], ["barnacle", 9860, 760]]] },
  { at: 14860, box: [14500, 15470], waves: [[["puffer", 15330, 520], ["puffer", 14620, 560], ["brine", 15360, 760]], [["manta", 15100, 220], ["kelp", 15360, 960], ["gulper", 14640, 600]], [["angler", 15300, 620], ["gulper", 14640, 560], ["gulper", 15340, 900]]] }
];
const LOOT = [["vial", 620, 420], ["vial", 700, 460], ["vial", 780, 500], ["vial", 1860, 850], ["vial", 2420, 470], ["medkit", 3650, 760], ["vial", 4370, 560], ["vial", 4370, 640], ["rapid", 4040, 1050],
  ["vial", 6020, 620], ["vial", 6660, 805], ["vial", 7260, 500], ["medkit", 7000, 920], ["cd", 9930, 900], ["vial", 8000, 560], ["vial", 8080, 560], ["vial", 8000, 760], ["vial", 8080, 760], ["medkit", 9300, 900],
  ["vial", 11200, 510], ["vial", 11400, 510], ["vial", 11600, 510], ["vial", 11830, 630], ["medkit", 12560, 560], ["rapid", 12280, 1040], ["vial", 13600, 740], ["vial", 13900, 580], ["vial", 14100, 580], ["vial", 14300, 580], ["medkit", 15180, 1040], ["medkit", 15700, 1040]];
const WEED = []; for (let i = 0; i < 90; i++) { const x = 380 + i * 188 + rnd(i) * 90; if (x < 5120 || x > 10160) WEED.push([x, 90 + rnd(i + 50) * 190, Math.floor(rnd(i * 3) * 3)]); }

// Socrates talks from his hospital bed. Record them as assets/voices/<name>.mp3 and add the name to RECORDED_CLIPS in js/voices.js.
export const RADIO = {
  sea_1: "The doc says I'm grounded, so you swim and I'll talk. When your air runs low, get in the bubbles.",
  sea_2: "Why don't fish play basketball? They're afraid of the net. Heh heh. Watch your left.",
  sea_3: "That's a human battleship. Two valves open the big hatch. Give each one a good smack.",
  sea_4: "I'd come down there myself, but the nurse hid my pants.",
  sea_5: "A whole human city, underwater. And I bet you still can't find parking.",
  sea_6: "Something big just swam past you. And I don't mean big-boned.",
  sea_7: "That's an orca. When he charges, get out of the way and let him hit the rocks!",
  sea_8: "You did it on porpoise! Heh heh. Get it? Ow. My ribs."
};
const AT_STOP = ["sea_1", "sea_2", "sea_3", "sea_4", "sea_5", "sea_6", "sea_7"];

// ------------------------------------------------------------------ pictures
const A = {}, FILES = { captain: "undersea/captain", petra: "undersea/petra", orca: "undersea/orca", fish: "undersea/fish", bed: "undersea/infirmary", cliff: "undersea/cliff",
  boat: "story/boat_hero", wreck: "story/shipwreck", harbor: "story/harbor", mid: "sky/bg_mid", far: "sky/bg_far", tower1: "sky/tower1", tower2: "sky/tower2", tower3: "sky/tower3",
  bank: "sky/bank", cinema: "sky/cinema", library: "sky/library", school: "sky/school", hospital: "sky/hospital", police: "sky/police", rub1: "seam_base1", rub2: "seam_base2", rock: "seam_rock" };
const phone = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700;
export function loadSea() { if (A.captain) return; for (const k in FILES) { A[k] = new Image(); A[k].src = `assets/${FILES[k]}.webp?v=580`; } A.hold = new Image(); A.hold.src = "assets/hall_industrial.jpg?v=580"; A.open = new Image(); A.open.src = `assets/undersea/open_water${phone ? "_small" : ""}.webp?v=580`; }
// A painting as it looks through water: k = how far away it is (0 near, 1 gone)
const wet = new Map();
function blue(key, k, tint = [18, 74, 104]) {
  const id = `${key}|${k}|${tint}`; if (wet.has(id)) return wet.get(id); const im = A[key]; if (!ok(im)) return null;
  const s = Math.min(1, 1400 / im.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); const g = c.getContext("2d");
  g.drawImage(im, 0, 0, c.width, c.height); if (key === "hold") { g.fillStyle = "#1c1a16"; g.fillRect(c.width * 0.365, c.height * 0.375, c.width * 0.125, c.height * 0.085); } g.globalCompositeOperation = "multiply"; g.fillStyle = "#7cc4d8"; g.globalAlpha = 0.75; g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = k; g.globalCompositeOperation = "source-over"; g.fillStyle = `rgb(${tint})`; g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.drawImage(im, 0, 0, c.width, c.height); wet.set(id, c); return c;
}
function put(c, sheet, name, x, y, s, { flip = 1, turn = 0, wave = 0, t = 0, alpha = 1, stiff = 0.55 } = {}) {
  const im = A[sheet], q = SEA_ART[sheet][name]; if (!ok(im) || !q) return; const [u, v, w, h, ax, ay] = q;
  c.save(); c.translate(x, y); c.scale(flip, 1); c.rotate(turn); c.scale(s, s); if (alpha < 1) c.globalAlpha *= alpha;
  if (!wave) c.drawImage(im, u, v, w, h, -ax, -ay, w, h);
  else { // swims: the body bends in a wave that grows toward the tail. The head (the right end) stays still.
    const n = 22, d = w / n; for (let i = 0; i < n; i++) { const k = clamp((stiff - i / n) / stiff, 0, 1), a = Math.sin(t - (1 - i / n) * 2.6) * wave * k * k; c.drawImage(im, u + i * d, v, Math.min(d + 1, w - i * d), h, -ax + i * d, -ay + a, d + 1, h); }
  }
  c.restore();
}

// ------------------------------------------------------------------ the level
export class Undersea {
  constructor(env) { this.env = env; loadSea(); }

  reset(stop = 0) {
    this.stop = clamp(Math.floor(stop) || 0, 0, STOPS.length - 1); this.dist = this.stop; this.t = 0; this.done = false; this.outro = 0; this.won = false; this.boss = null; this.fight = null;
    this.shots = []; this.bubbles = []; this.air = []; this.mines = []; this.rings = []; this.gone = []; this.radio = null; this.said = new Set(); this.zone = -1; this.trap = null; this.traps = TRAPS.filter((q) => q.at > STOPS[this.stop][0]);
    const x0 = STOPS[this.stop][0]; this.foes = CREW.filter((c) => c[1] > x0 + 250).map((c, i) => this.fish(...c, i)); this.loot = LOOT.filter((l) => l[1] > x0 - 40).map(([kind, x, y]) => ({ kind, x, y }));
    this.valves = VALVES.map(([x, y]) => ({ x, y, on: x0 > HATCH[0], a: 0 })); this.hatch = x0 > HATCH[0] ? 1 : 0;
    this.intro = this.stop === 0 ? 0 : 99; this.riders = []; this.sync();
    this.cam = { x: clamp(x0 - 420, 0, END - W), y: this.intro < 9 ? -430 : clamp(STOPS[this.stop][1] - 360, -60, BED - H + 60) }; this.walls = null;
    for (let i = 0; i < 40; i++) this.puff(this.cam.x + Math.random() * W, this.cam.y + Math.random() * H, 2 + Math.random() * 4, 0.6);
    this.place(); this.env.hooks.zone(ZONES[Math.max(0, ZONES.findIndex((q) => x0 < q[2]))][0]); this.env.hooks.progress(x0 / END); if (this.stop) this.talk(AT_STOP[this.stop], 1.2);
  }
  fish(kind, x, y, i = 0) { const d = FISH[kind]; return { kind, d, x, y, hx: x, hy: y, vx: 0, vy: 0, hp: d.hp, maxHp: d.hp, dir: -1, t: rnd(x + i) * 9, mood: "idle", m: 0, cd: 0.6 + rnd(i * 7 + x) * 1.2, flash: 0, hit: false, puff: 0, a: 0 }; }
  sync() {
    const { state } = this.env, list = [state.player, state.player2, state.player3, state.player4];
    list.forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      let r = this.riders[i]; if (r && r.p !== p) r = null;
      if (!r) { const [x, y] = this.riders[0] && this.t > 1 ? [this.riders[0].x - 60, this.riders[0].y] : STOPS[this.stop]; r = this.riders[i] = { p, i, x: x - i * 70, y: y + (i % 2 ? 70 : 0) + (i > 1 ? 60 : 0), vx: 0, vy: 0, face: 1, tilt: 0, air: 1, choke: 0, cd: 0, burst: 0, burstCd: 0, was: false, down: 0, hurt: 0, punch: 0, bomb: 0, kick: rnd(i) * 3, beep: 0 }; }
    });
    // Socrates is in the infirmary. Whoever picked him swims as somebody else; with four players he steers a diving pod from his bed.
    const used = new Set(this.riders.map((r) => r.p.characterId)); for (const r of this.riders) if (r.p.characterId === "socrates" && !r.pod) { const free = ["cockatoo", "petra", "betto"].find((n) => !used.has(n)); if (free) { r.p.setCharacter(free); used.add(free); } else r.pod = true; }
  }
  up() { return this.riders.filter((r) => r.down <= 0); }
  lead() { const u = this.up(); return u.length ? u.reduce((a, b) => (b.x > a.x ? b : a)) : null; }
  near(x, y) { let b = null, d = 1e9; for (const r of this.up()) { const q = Math.hypot(r.x - x, r.y - y); if (q < d) { d = q; b = r; } } return [b, d]; }
  place() { for (const r of this.riders) { r.p.x = r.x - r.p.w / 2; r.p.y = r.y - r.p.h / 2; r.p.vx = r.vx; r.p.vy = r.vy; r.p.onGround = false; r.p.onLadder = false; r.p.crouching = false; r.p.facing = r.face; } }
  talk(id, wait = 0) { if (id && !this.said.has(id)) { this.said.add(id); this.radio = { id, text: RADIO[id], t: -wait, len: 2.6 + RADIO[id].length * 0.058 }; } }
  puff(x, y, r = 3, up = 1) { if (this.bubbles.length < 190) this.bubbles.push({ x, y, r, up, s: Math.random() * 9, t: 0 }); }
  buzz(r, a, b, ms) { if (r && r.i === 0) this.env.hooks.rumble(a, b, ms); }

  solids() { if (this.walls) return this.walls; const l = WALLS.filter((w) => w[4] !== "edge" || this.boss); if (this.hatch < 1) l.push([HATCH[0], HATCH[1] - this.hatch * 660, HATCH[2], HATCH[3], "hatch"]); if (this.hatch === 0 || this.hatch >= 1) this.walls = l; return l; }
  // Pushes a round thing out of the walls, the surface and the sea bed. Says true if it was touching something.
  fit(o, r) {
    let hit = false; for (const [x, y, w, h] of this.solids()) {
      if (o.x < x - r || o.x > x + w + r || o.y < y - r || o.y > y + h + r) continue;
      const nx = clamp(o.x, x, x + w), ny = clamp(o.y, y, y + h), dx = o.x - nx, dy = o.y - ny, d = Math.hypot(dx, dy);
      if (d >= r) continue; hit = true;
      if (d > 0.01) { o.x = nx + dx / d * r; o.y = ny + dy / d * r; const v = o.vx * dx / d + o.vy * dy / d; if (v < 0) { o.vx -= v * dx / d; o.vy -= v * dy / d; } }
      else { const l = o.x - x, q = x + w - o.x, a = o.y - y, b = y + h - o.y, m = Math.min(l, q, a, b); if (m === l) o.x = x - r; else if (m === q) o.x = x + w + r; else if (m === a) o.y = y - r; else o.y = y + h + r; }
    }
    const t = topOf(o.x) + r, b = lowOf(o.x) - r; if (o.y < t) { o.y = t; o.vy = Math.max(0, o.vy); hit = true; } if (o.y > b) { o.y = b; o.vy = Math.min(0, o.vy); hit = true; } return hit;
  }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    const { state, fx, hooks } = this.env; this.t += dt; this.sync(); fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    this.drift(dt); if (this.radio) { this.radio.t += dt; const q = this.radio; if (q.t > 0 && !q.on) { q.on = true; q.voiced = this.env.say(q.id, q.text); sound.playStatic(0.18, 0.5); } if (q.t > 0.6 && (q.voiced ? !this.env.talking() && q.t > 1.4 : q.t > q.len)) this.radio = null; }
    if (this.intro < 6.2) { this.sinking(dt, inputs); return; }
    if (this.done) { this.leave(dt); return; }
    this.riders.forEach((r, i) => this.swim(r, inputs[i] || {}, dt)); this.together();
    for (const e of this.foes) this.think(e, dt); this.foes = this.foes.filter((e) => e.hp > 0);
    if (this.boss) this.orca(dt); this.fire(dt); this.pick(); this.place(); this.look(dt);
    if (this.hatch > 0 && this.hatch < 1) { this.walls = null; this.hatch = Math.min(1, this.hatch + dt * 0.7); }
    for (const v of this.valves) v.a += ((v.on ? 9.4 : 0) - v.a) * ease(4, dt);
    const L = this.lead(); if (L) { const z = ZONES.findIndex((q) => L.x < q[2]); if (z !== this.zone) { this.zone = z; hooks.zone(ZONES[z][0]); }
      for (let i = this.stop + 1; i < STOPS.length; i++) if (L.x > STOPS[i][0] - 60) this.reach(i); hooks.progress(clamp(L.x / END, 0, 1)); this.ambush(dt, L); if (!this.boss && !this.fight && L.x > 15800) this.meet(); }
    for (const r of this.riders) {
      if (r.down > 0) { r.down -= dt; r.y += Math.sin(this.t * 1.4) * 8 * dt - 16 * dt; const o = this.up()[0]; if (r.down <= 0 && o) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp / 2)); r.air = 1; r.p.invulnTimer = 2.5; r.x = o.x - 40; r.y = o.y; hooks.hp(); } }
      else if (r.p.hp <= 0) { sound.playExplosion(true); r.down = 8; for (let i = 0; i < 16; i++) this.puff(r.x, r.y, 3 + Math.random() * 8); if (this.riders.length > 1) fx.addPopup(r.x, r.y - 80, "DOWN! BACK IN 8s", "#ff6b6b", 16); }
    }
    if (this.riders.length && this.riders.every((r) => r.down > 0)) { this.over = (this.over || 0) + dt; if (this.over > 1.6) { this.over = 0; hooks.gameOver(); } } else this.over = 0;
  }

  ambush(dt, L) {
    const { hooks, fx } = this.env; if (!this.trap) { const q = this.traps[0]; if (!q || L.x < q.at) return; this.traps.shift(); this.trap = { ...q, n: 0, wait: 0.7, t: 0 }; for (const o of this.riders) o.x = clamp(o.x, q.box[0], q.box[1]); this.foes = this.foes.filter((e) => e.x > q.box[0] - 60); for (const e of this.foes) if (e.x < q.box[1]) e.trap = true; sound.playBossRoar(); hooks.banner("AMBUSH!", "NOBODY GETS OUT UNTIL THEY'RE BEATEN", 2); return; }
    const q = this.trap; q.t += dt; if (this.foes.some((e) => e.trap)) return; q.wait -= dt; if (q.wait > 0) return;
    if (q.n < q.waves.length) { q.wait = 0.8; for (const [k, x, y] of q.waves[q.n]) { const e = this.fish(k, x, y, x); e.trap = e.awake = true; e.cd = 1 + rnd(x) * 0.8; this.foes.push(e); fx.addShockwave(x, y, 70, "#a8f2ff"); for (let i = 0; i < 9; i++) this.puff(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 80, 3 + Math.random() * 9); } if (q.n) hooks.banner("HERE COME MORE!", q.n === q.waves.length - 1 ? "LAST ONES!" : "KEEP SWINGING!", 1.4); q.n++; return; }
    this.trap = null; sound.playVictory(); hooks.banner("ALL CLEAR!", "KEEP SWIMMING", 1.8); this.air.push({ x: L.x + 120, y: L.y, t: 0 });
  }

  // The boat: a few quiet seconds, a shadow, a bang, and everybody is in the water. Any button skips it.
  sinking(dt, inputs) {
    const was = this.intro, at = (t) => was < t && this.intro >= t, { fx, hooks } = this.env; this.intro += dt;
    if (this.intro > 0.8 && this.intro < 5.6 && inputs.some((q) => q && (q.climb || q.shoot || q.dive)) && this.held === 0) { this.intro = 5.6; } this.held = inputs.some((q) => q && (q.climb || q.shoot || q.dive)) ? 1 : 0;
    if (at(0.3)) hooks.banner("ALMOST AT THE DOCKS", "THAT WAS THE LAST OF THEM... RIGHT?", 1.8);
    if (at(1.4)) sound.playCreature(0.35, 1);
    if (at(2.3)) { sound.playExplosion(true); fx.shake(22, 0.7); hooks.rumble(0.9, 1, 400); hooks.banner("SOMETHING RAMMED US!", "ABANDON SHIP!", 2); for (let i = 0; i < 40; i++) this.puff(300 + Math.random() * 300, 40 + Math.random() * 160, 4 + Math.random() * 12); }
    if (at(3.2)) { sound.playExplosion(false); sound.playGurgle(2.2); }
    const y = this.intro < 2.6 ? -430 : lerp(-430, STOPS[0][1] - 300, clamp((this.intro - 2.6) / 2.6, 0, 1) ** 1.4); this.cam.y += (y - this.cam.y) * ease(5, dt); this.cam.x = 0;
    this.riders.forEach((r, i) => { const [x, y1] = STOPS[0], k = clamp((this.intro - 3.1 - i * 0.12) / 2.2, 0, 1), e = 1 - (1 - k) ** 3; r.x = lerp(430 - i * 30, x + 170 - i * 70, e); r.y = lerp(-40, y1 + (i % 2) * 70, e); r.vx = r.vy = 0; if (k > 0 && k < 1 && Math.random() < dt * 40) this.puff(r.x, r.y, 3 + Math.random() * 6); }); this.place();
    if (this.intro >= 6.2) { this.intro = 99; hooks.banner("THE DEEP", "FOLLOW THE BUBBLES!", 2.4); this.talk("sea_1", 1.4); this.teach = 11; for (const r of this.riders) r.p.invulnTimer = 1.5; }
  }

  // ---------------------------------------------------------------- the heroes
  swim(r, q, dt) {
    const p = r.p, { fx, hooks } = this.env;
    for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "superFlashTimer", "nibbleCooldown", "punchTimer", "punchCooldown", "rocketPunchTimer", "muzzleFlashTimer", "shootTimer", "dashTimer"]) p[k] = Math.max(0, (p[k] || 0) - dt);
    p.idleTime += dt; r.cd = Math.max(0, r.cd - dt); r.burst = Math.max(0, r.burst - dt); r.burstCd = Math.max(0, r.burstCd - dt); r.hurt = Math.max(0, r.hurt - dt); r.punch = Math.max(0, r.punch - dt); r.bomb = Math.max(0, r.bomb - dt);
    if (r.down > 0) return;
    let dx = (q.right ? 1 : 0) - (q.left ? 1 : 0), dy = (q.down ? 1 : 0) - (q.up || q.climb ? 1 : 0); const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; if (this.teach) this.teach = Math.max(0, this.teach - dt * (dx || dy ? 1.4 : 0.5));
    const top = RULES.swim * (0.75 + 0.25 * (p.profile.maxSpeed || 425) / 425);
    if (q.dive && !r.was && r.burstCd <= 0) { r.burst = 0.26; r.burstCd = 0.8; r.air = Math.max(0.02, r.air - 0.025); p.invulnTimer = Math.max(p.invulnTimer, 0.32); const bx = dx || (dy ? 0 : r.face); r.vx = bx * RULES.burst; r.vy = dy * RULES.burst; sound.playDash(); for (let i = 0; i < 9; i++) this.puff(r.x - r.face * 60, r.y + (Math.random() - 0.5) * 40, 2 + Math.random() * 6); }
    r.was = Boolean(q.dive);
    if (r.burst <= 0) { r.vx += (dx * top - r.vx) * ease(dx ? 5.2 : 2.6, dt); r.vy += (dy * top * 0.92 - r.vy) * ease(dy ? 5.2 : 2.6, dt); if (!dx && !dy) r.vy += Math.sin(this.t * 1.9 + r.i) * 14 * dt; }
    for (const [x, y, w, h, d] of STREAMS) if (r.x > x && r.x < x + w && r.y > y && r.y < y + h) r.vx += d * 1500 * dt * (r.vx * d < 640 ? 1 : 0);
    r.x += r.vx * dt; r.y += r.vy * dt; this.fit(r, 30); r.x = clamp(r.x, 60, END - 60); if (this.boss) r.x = clamp(r.x, 15590, 17240); if (this.trap) r.x = clamp(r.x, this.trap.box[0], this.trap.box[1]);
    if (dx) r.face = dx > 0 ? 1 : -1; r.kick += dt * (3.2 + Math.hypot(r.vx, r.vy) / 46);
    // aim: the way you swim, the right stick, or the mouse
    let a = Math.atan2(dy * 0.8, dx || r.face); if (dy && !dx) a = r.face > 0 ? dy * 0.75 : Math.PI - dy * 0.75; if (q.aim) a = Math.atan2(q.aim.y + this.cam.y - r.y, q.aim.x + this.cam.x - r.x); else if (q.stick) a = Math.atan2(q.stick.y, q.stick.x);
    if (q.aim || q.stick) if (Math.abs(Math.cos(a)) > 0.12) r.face = Math.cos(a) > 0 ? 1 : -1; r.aim = a;
    const lean = Math.atan2(Math.sin(a), Math.abs(Math.cos(a))); r.tilt += (clamp(q.shoot || q.aim || q.stick ? lean : lean * clamp(Math.hypot(r.vx, r.vy) / 200, 0, 1), -1, 1) - r.tilt) * ease(8, dt);
    if (q.super && p.superCharge >= p.maxSuper) this.superMove(r);
    if (q.shoot && r.cd <= 0) this.shoot(r, a);
    if (p.punchTimer > 0 && !r.pw) { r.punch = 0.34; r.vx += r.face * 190; this.smack(r); } r.pw = p.punchTimer > 0.05;
    // air
    const inAir = this.breathing(r); if (inAir) { if (r.air < 0.97 && !r.gulping) { sound.playPickup(true); r.gulping = true; } r.air = Math.min(1, r.air + RULES.fill * dt); if (Math.random() < dt * 14) this.puff(r.x + (Math.random() - 0.5) * 60, r.y, 2 + Math.random() * 5); }
    else { r.gulping = false; r.air = Math.max(0, r.air - dt / RULES.tank); }
    if (r.air < 0.25) { r.beep -= dt; if (r.beep <= 0) { r.beep = 0.45 + r.air * 3; if (r.air > 0) sound.playWarning(); } }
    if (r.air <= 0) { r.choke += dt; if (r.choke > RULES.choke * 0.5) { r.choke = -RULES.choke * 0.5; p.invulnTimer = 0; if (p.shieldCharges > 0) p.shieldCharges = 0; p.hurtBy = "air"; this.hurt(r, 0, true); fx.addPopup(r.x, r.y - 70, "OUT OF AIR!", "#ff8f7a", 20); } } else r.choke = 0;
    if (Math.random() < dt * 2.2) for (let i = 0; i < 3; i++) this.puff(r.x + r.face * 36, r.y - 26, 1.5 + Math.random() * 3.5);
  }
  breathing(r) { for (const v of VENTS) if (Math.abs(r.x - v) < 58 && this.ventTop(v) < r.y) return true; const b = this.boss; return Boolean(b && b.hp > 0 && b.blow > 0 && Math.abs(r.x - b.hole.x) < 70 && r.y < b.hole.y + 30 && r.y > b.hole.y - 330); }
  ventTop(v) { const lo = lowOf(v); return Math.max(topOf(v), lo - (v > 5230 && v < 10060 ? 700 : 760)); }
  together() { // nobody gets left behind
    const L = this.lead(); if (!L || this.riders.length < 2) return; for (const r of this.up()) if (L.x - r.x > 1180 || Math.abs(L.y - r.y) > 900) { r.x = L.x - 50; r.y = L.y; r.vx = r.vy = 0; r.p.invulnTimer = 1.5; this.env.fx.addPopup(L.x, L.y - 90, "CATCH UP!", "#7eefff", 16); }
  }
  shoot(r, a) {
    const p = r.p, rapid = p.rapidTimer > 0, magic = r.kind = rideMagic(p); r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.62 : 1); sound.playMagic(magic); const mx = r.x + Math.cos(a) * 66, my = r.y + Math.sin(a) * 60 + 4; this.env.fx.addMagic(magic, mx, my, 50, 0.14);
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0); 
    for (let k = 10; k < 70; k += 15) { const x = r.x + Math.cos(a) * k, y = r.y + Math.sin(a) * k, e = this.foes.find((o) => o.hp > 0 && Math.hypot(o.x - x, o.y - y) < o.d.r + 10), v = this.valves.find((o) => !o.on && Math.hypot(o.x - x, o.y - y) < 50); if (v) { this.turn(v); return; } if (e) { this.hit(e, dmg, r); return; } } // somebody right in front of the barrel
    for (const s of rapid ? [-0.13, 0, 0.13] : [0]) this.shots.push({ x: mx, y: my, vx: Math.cos(a + s) * 760, vy: Math.sin(a + s) * 760, good: true, dmg, r, life: 1, magic, color: KINDS[magic].color, seed: Math.random() }); this.puff(mx, my, 3); r.vx -= Math.cos(a) * 14;
  }
  smack(r) {
    const x = r.x + r.face * 78, y = r.y + 4; sound.playPunchSwing(); let n = 0;
    for (const e of this.foes) if (Math.hypot(e.x - x, e.y - y) < e.d.r + 52) { n++; e.vx += r.face * 380; this.hit(e, 3, r); }
    for (const v of this.valves) if (!v.on && Math.hypot(v.x - x, v.y - y) < 92) { this.turn(v); n++; }
    const b = this.boss; if (b && b.hp > 0 && this.inOrca(x, y, 40)) { this.hitOrca(3, r, x, y); n++; } if (n) { sound.playPunch(); this.env.state.hitstop = 0.035; this.buzz(r, 0.35, 0.4, 90); }
  }
  dropBomb(r) { // a depth charge: sinks, then goes off
    if (!r || r.down > 0 || r.bomb > 0 || this.done || this.intro < 9) return false; r.bomb = 3.5; this.mines.push({ x: r.x, y: r.y + 30, vy: 90, t: 1.15, r }); sound.playJump(); return true;
  }
  superMove(r) {
    const p = r.p, { fx, hooks } = this.env; p.superCharge = 0; p.invulnTimer = Math.max(p.invulnTimer, 1.6); r.air = 1; sound.playSuperMove(p.characterId); fx.shake(16, 0.4); fx.addShockwave(r.x, r.y, 340, p.profile.bulletColor); for (let i = 0; i < 40; i++) this.puff(r.x + (Math.random() - 0.5) * 300, r.y + (Math.random() - 0.5) * 300, 4 + Math.random() * 12);
    this.shots = this.shots.filter((s) => s.good); for (const e of [...this.foes]) if (Math.abs(e.x - r.x) < 720 && Math.abs(e.y - r.y) < 460) this.hit(e, 9, r); if (this.boss && this.boss.hp > 0) this.hitOrca(14, r, this.boss.x, this.boss.y); hooks.banner(`${p.profile.name.toUpperCase()} SUPER MOVE`, "TIDAL WAVE!", 1.6); hooks.hp();
  }
  hurt(r, dir, quiet) { const { fx, hooks } = this.env; if (r.down > 0 || this.done || r.burst > 0 && !quiet) return false; const vx = r.vx, was = r.p.takeDamage(1, dir || 1, fx); if (was) { r.hurt = 0.42; if (dir) r.vx = dir * 420; else r.vx = vx; this.buzz(r, 0.5, 0.5, 160); if (r.i === 0 && !this.radio) hooks.quip("hurt"); for (let i = 0; i < 7; i++) this.puff(r.x, r.y, 2 + Math.random() * 6); } hooks.hp(); return was; }
  hit(e, dmg, r) {
    if (e.hp <= 0) return; const { fx, hooks } = this.env; e.hp -= wear(e, dmg); e.flash = 0.12; e.awake = true; fx.addMagic(r && r.kind || "wind", e.x, e.y, e.hp > 0 ? 80 : 150);
    if (e.hp > 0) { sound.playMagicHit(); if (e.kind === "puffer" && e.mood !== "swell") { e.mood = "swell"; e.m = 0.75; } return; }
    countFreed(); sound.playWake(); cheer(); this.gone.push({ kind: e.kind, x: e.x, y: e.y, x0: e.x, y0: e.y, vx: (r ? Math.sign(e.x - r.x) || 1 : 1) * 160, t: 0, dir: e.dir }); for (let i = 0; i < 12; i++) this.puff(e.x + (Math.random() - 0.5) * 60, e.y + (Math.random() - 0.5) * 50, 3 + Math.random() * 8); fx.shake(4, 0.1); hooks.kill(e.d.score, e.x, e.y - 40); if (r) r.p.addSuper(10); if (rnd(e.hx) > 0.72 && e.kind !== "guppy") this.air.push({ x: e.x, y: e.y, t: 0 });
  }

  // ---------------------------------------------------------------- the creatures
  think(e, dt) {
    const d = e.d, [r, dist] = this.near(e.x, e.y); e.t += dt; e.flash = Math.max(0, e.flash - dt); e.m = Math.max(0, e.m - dt); if (!r || (dist > d.see * 1.5 && !e.awake && e.mood === "idle")) { this.idle(e, dt); return; }
    const dx = r.x - e.x, dy = r.y - e.y, a = Math.atan2(dy, dx), wild = TUNE.fury || 1; if (dist < d.see) e.awake = true; if (dist > 1500) { e.awake = false; e.mood = "idle"; }
    const steer = (x, y, sp, k = 2.4) => { const q = Math.hypot(x - e.x, y - e.y) || 1, v = Math.min(sp, q * 2.2); e.vx += ((x - e.x) / q * v - e.vx) * ease(k, dt); e.vy += ((y - e.y) / q * v - e.vy) * ease(k, dt); };
    if (e.mood === "idle") {
      if (!e.awake) { this.idle(e, dt); return; } e.dir = Math.sign(dx) || 1; e.cd -= dt * wild; const go = e.cd <= 0 && Math.abs(e.x - r.x) < 760;
      if (d.way === "school") { steer(r.x + Math.cos(e.t * 0.7 + e.hx) * 190, r.y + Math.sin(e.t * 1.1 + e.hx) * 130, 190); if (go && dist < 240) this.wind(e, 0.42, a); }
      else if (d.way === "bite") { steer(r.x - e.dir * 210, r.y + Math.sin(e.t) * 40, d.slow ? 95 : 150); if (go && dist < (d.slow ? 330 : 300)) this.wind(e, d.slow ? 0.75 : 0.55, a); }
      else if (d.way === "dash") { steer(r.x - e.dir * 420, r.y, 230, 3); if (go && Math.abs(dy) < 70) this.wind(e, 0.62, dx > 0 ? 0 : Math.PI); }
      else if (d.way === "swoop") { steer(r.x - e.dir * 260, Math.max(topOf(e.x) + 60, r.y - 250), 210); if (go && dy > 90) this.wind(e, 0.5, a); }
      else if (d.way === "zap") { steer(r.x - e.dir * 150, r.y + 20, 130); if (go && dist < 260) this.wind(e, 0.9, a); }
      else if (d.way === "puff") { steer(r.x - e.dir * 150, r.y, 80); if (go && dist < 230) { e.mood = "swell"; e.m = 0.95; sound.playGurgle(0.6); } }
      else if (d.way === "spines") { steer(e.hx, e.hy + Math.sin(e.t * 0.9) * 40, 60); if (go && dist < 360) { e.mood = "swell"; e.m = 0.8; } }
      else { if (d.sit) { steer(e.hx, lowOf(e.hx) - 48, 80); } else steer(r.x - e.dir * 380, r.y + Math.sin(e.t * 0.8) * 90, 105); if (go && dist < d.see) this.wind(e, 0.6, a); }
    } else if (e.mood === "wind") {
      e.vx *= 1 - ease(6, dt); e.vy *= 1 - ease(6, dt); e.x -= Math.cos(e.a) * 40 * dt; if (d.way === "bite" || d.way === "school" || d.way === "swoop") e.a = lerp(e.a, e.a + Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)), ease(5, dt)); if (e.m > 0) { /* still gathering */ }
      else if (d.way === "spit") { e.mood = "idle"; e.cd = 1.9 + Math.random() * 0.7; sound.playLaser(); for (const s of d.pearl ? [0] : [-0.24, 0, 0.24]) this.shots.push({ x: e.x + e.dir * 50, y: e.y, vx: Math.cos(a + s) * (d.pearl ? 330 : 270), vy: Math.sin(a + s) * (d.pearl ? 330 : 270), life: 3.4, color: d.pearl ? "#f6ead2" : "#c9d08a", size: d.pearl ? 12 : 9 }); }
      else if (d.way === "zap") { e.mood = "zap"; e.m = 0.55; e.hit = false; sound.playThunder(0.5); }
      else { e.mood = "lunge"; e.hit = false; e.m = { school: 0.34, bite: d.slow ? 0.5 : 0.42, dash: 0.95, swoop: 0.7 }[d.way]; const v = { school: 520, bite: d.slow ? 560 : 640, dash: 800, swoop: 620 }[d.way]; e.vx = Math.cos(e.a) * v; e.vy = Math.sin(e.a) * v; sound.playPunchSwing(); }
    } else if (e.mood === "lunge") {
      if (Math.random() < dt * 40) this.puff(e.x - Math.sign(e.vx) * 40, e.y, 2 + Math.random() * 4); if (!e.hit) for (const q of this.up()) if (Math.hypot(q.x - e.x - Math.cos(e.a) * d.r * 0.5, q.y - e.y - Math.sin(e.a) * d.r * 0.5) < d.r * 0.75 + 24) { e.hit = true; q.p.hurtBy = "bite"; this.hurt(q, Math.sign(e.vx) || 1); sound.playPunch(); }
      if (e.m <= 0) { e.mood = "rest"; e.m = d.slow ? 1.3 : 0.75; }
    } else if (e.mood === "zap") {
      e.vx *= 0.9; e.vy *= 0.9; if (!e.hit) for (const q of this.up()) if (Math.hypot(q.x - e.x, q.y - e.y) < 165) { e.hit = true; q.p.hurtBy = "zap"; this.hurt(q, Math.sign(q.x - e.x) || 1); } if (e.m <= 0) { e.mood = "rest"; e.m = 1; }
    } else if (e.mood === "swell") {
      e.puff = Math.min(1, e.puff + dt * 1.6); e.vx *= 1 - ease(5, dt); e.vy *= 1 - ease(5, dt); if (e.m <= 0) { e.mood = "rest"; e.m = 1.1; sound.playShieldBreak(); const n = 8; for (let i = 0; i < n; i++) { const k = i / n * TAU + e.t; this.shots.push({ x: e.x + Math.cos(k) * 40, y: e.y + Math.sin(k) * 40, vx: Math.cos(k) * 260, vy: Math.sin(k) * 260, life: 1.5, color: "#e6d6b8", spine: true }); } }
    } else if (e.mood === "rest") { e.puff = Math.max(0, e.puff - dt * 2); e.vx *= 1 - ease(3.4, dt); e.vy *= 1 - ease(3.4, dt); if (e.m <= 0) { e.mood = "idle"; e.cd = 0.85 + Math.random() * 0.9; } }
    if (e.mood !== "swell" && e.mood !== "rest") e.puff = Math.max(0, e.puff - dt);
    for (const o of this.foes) if (o !== e && Math.abs(o.x - e.x) < 80 && Math.abs(o.y - e.y) < 80) { const q = Math.hypot(o.x - e.x, o.y - e.y) || 1, m = (e.d.r + o.d.r) * 0.8; if (q < m) { e.vx -= (o.x - e.x) / q * 260 * dt; e.vy -= (o.y - e.y) / q * 260 * dt; } }
    e.x += e.vx * dt; e.y += e.vy * dt; if (e.trap && this.trap) e.x = clamp(e.x, this.trap.box[0] - 30, this.trap.box[1] + 30); if (this.fit(e, d.r * 0.72) && e.mood === "lunge" && d.way === "dash" && Math.abs(e.vx) < 200) { e.mood = "rest"; e.m = 1.4; }
  }
  idle(e, dt) { const d = e.d; e.x += (e.hx + Math.sin(e.t * 0.5) * (d.sit || d.hide ? 0 : 60) - e.x) * ease(1.4, dt); e.y += ((d.sit ? lowOf(e.hx) - 48 : e.hy + Math.sin(e.t * 0.9) * 14) - e.y) * ease(1.4, dt); e.dir = d.sit || d.hide ? -1 : Math.cos(e.t * 0.5) > 0 ? 1 : -1; }
  wind(e, m, a) { e.mood = "wind"; e.m = m; e.a = a; }

  // ---------------------------------------------------------------- the orca
  meet() {
    const { hooks } = this.env; this.fight = true; this.walls = null; this.fall = 0; for (const q of this.riders) if (q.x < 15590) { q.x = 15620; } sound.playCrumble(1); this.env.fx.shake(10, 0.6); this.foes = this.foes.filter((e) => e.x > 1e9); this.boss = { x: 17500, y: 480, vx: 0, vy: 0, hp: RULES.orca, maxHp: RULES.orca, dir: -1, pose: "swim", last: "swim", fade: 1, mood: "enter", m: 2.4, n: 0, flash: 0, t: 0, turn: 0, blow: 0, hole: { x: 0, y: 0 }, hurt: 0, seen: false };
    hooks.orca(); this.talk("sea_7", 2.6); sound.playCreature(0.3, 1);
  }
  pose(b, n) { if (b.pose !== n) { b.last = b.pose; b.pose = n; b.fade = 0; } }
  inOrca(x, y, pad = 0) { const b = this.boss, dx = (x - b.x) * b.dir, dy = y - b.y; const c = Math.cos(-b.turn), s = Math.sin(-b.turn), u = dx * c - dy * s, v = dx * s + dy * c; return ((u + 6) / (225 + pad)) ** 2 + ((v - 8) / (84 + pad)) ** 2 < 1; }
  mouth(b) { return { x: b.x + b.dir * Math.cos(b.turn) * 185, y: b.y + Math.sin(b.turn) * 185 + 14 }; }
  bite(b, reach = 82) { const m = this.mouth(b); for (const q of this.up()) if (!b.seen && Math.hypot(q.x - m.x, q.y - m.y) < reach) { b.seen = true; q.p.hurtBy = "orca"; if (this.hurt(q, b.dir)) { sound.playPunch(); this.env.fx.shake(9, 0.25); } } }
  orca(dt) {
    const b = this.boss, { fx, hooks } = this.env, L = 15600, R = 17270, [r] = this.near(b.x, b.y), angry = b.hp < b.maxHp * 0.5, wild = (angry ? 1.25 : 1) * (TUNE.crewFury || 1);
    b.t += dt; b.fade = Math.min(1, b.fade + dt * 9); b.flash = Math.max(0, b.flash - dt); b.hurt = Math.max(0, b.hurt - dt); b.m -= dt; b.blow = Math.max(0, b.blow - dt); b.hole.x = b.x + b.dir * 118; b.hole.y = b.y - 82;
    if (b.blow > 0 && Math.random() < dt * 60) this.puff(b.hole.x + (Math.random() - 0.5) * 26, b.hole.y, 4 + Math.random() * 10, 1.6);
    if (b.hp <= 0) { b.vy = -26; b.vx *= 0.98; b.x += b.vx * dt; b.y += b.vy * dt; b.turn *= 1 - ease(2, dt); if (b.y < 200) b.y = 200; if (b.m <= 0 && !this.done) this.arrive(); return; }
    if (!r) { b.x += Math.sin(b.t) * 40 * dt; return; }
    const dx = r.x - b.x, dy = r.y - b.y, face = () => { b.dir = Math.sign(r.x - b.x) || 1; }, coast = (k) => { b.vx *= 1 - ease(k, dt); b.vy *= 1 - ease(k, dt); };
    switch (b.mood) {
      case "enter": this.fall = Math.min(1, this.fall + dt * 1.8); this.pose(b, "swim"); b.dir = -1; b.vx = -330; if (b.x < 16760) { b.mood = "roar"; b.m = 1.2; sound.playBossRoar(); fx.shake(14, 0.7); } break;
      case "roar": coast(4); this.pose(b, b.m > 0.9 ? "bite1" : b.m > 0.25 ? "bite2" : "rest"); if (b.m <= 0) this.next(b); break;
      case "cruise": { this.pose(b, "swim"); face(); const tx = clamp(r.x - b.dir * 470, L + 230, R - 230), ty = clamp(r.y + Math.sin(b.t * 1.3) * 60, 260, 940); b.vx += (clamp((tx - b.x) * 1.4, -330, 330) * wild - b.vx) * ease(2.4, dt); b.vy += (clamp((ty - b.y) * 1.6, -230, 230) - b.vy) * ease(2.6, dt); if (b.m <= 0) this.next(b); break; }
      case "aim": this.pose(b, "wind"); coast(4); if (b.m > 0.42) { face(); b.vx -= b.dir * 90 * dt; b.vy += (clamp((r.y - b.y) * 3, -260, 260) - b.vy) * ease(3, dt); b.turn += (clamp(Math.atan2(dy, Math.abs(dx)), -0.4, 0.4) - b.turn) * ease(5, dt); } else if (!b.set) { b.set = true; b.vy = 0; sound.playWarning(); } // he has made up his mind: the line stays where it is, get off it if (b.m <= 0) { b.mood = "charge"; b.m = 1.7; b.seen = false; b.vx = b.dir * 930 * (angry ? 1.12 : 1); b.vy = Math.sin(b.turn) * 620; sound.playCreature(0.42, 1); } break;
      case "charge": this.pose(b, b.m > 1.6 ? "bite1" : "bite2"); this.bite(b); if (Math.random() < dt * 60) this.puff(b.x - b.dir * 190, b.y + (Math.random() - 0.5) * 80, 4 + Math.random() * 9);
        if ((b.dir < 0 && b.x < L + 190) || (b.dir > 0 && b.x > R - 190)) { // straight into the rocks
          b.mood = "dizzy"; b.m = angry ? 2.3 : 2.9; b.vx = -b.dir * 170; b.vy = 0; sound.playExplosion(true); sound.playCrumble(0.9); fx.shake(20, 0.5); hooks.rumble(0.8, 0.9, 300); fx.burstDebris(b.x + b.dir * 210, b.y, 24, ["#6d7f86", "#4c5d66", "#92a5aa"]); fx.addPopup(b.x, b.y - 150, "HE'S DIZZY! HIT HIM!", "#ffe066", 24); }
        else if (b.m <= 0) { b.mood = "rest"; b.m = 0.7; } break;
      case "dizzy": this.pose(b, b.hurt > 0 ? "hurt" : "dizzy"); coast(2); b.turn += (Math.sin(b.t * 2.4) * 0.12 - b.turn) * ease(3, dt); b.blow = Math.max(b.blow, 0.2); if (b.m <= 0) { this.next(b); } break;
      case "rest": this.pose(b, "rest"); coast(2.6); if (b.m <= 0) this.next(b); break;
      case "sink": this.pose(b, "dive"); b.vx += (b.dir * 260 - b.vx) * ease(2, dt); b.vy += (720 - b.vy) * ease(2, dt); b.turn += (0.5 - b.turn) * ease(3, dt); if (b.y > 1560) { b.mood = "below"; b.m = 1.25 / wild; b.vx = b.vy = 0; b.x = clamp(r.x, L + 170, R - 170); sound.playWarning(); } break;
      case "below": b.x += clamp(r.x - b.x, -230 * dt, 230 * dt); b.x = clamp(b.x, L + 170, R - 170); if (Math.random() < dt * 70) this.puff(b.x + (Math.random() - 0.5) * 220, BED - 20, 4 + Math.random() * 12, 1.8); if (b.m <= 0) { b.mood = "rise"; b.seen = false; b.y = 1500; b.vy = -1080; b.vx = 0; face(); b.turn = -0.95; sound.playBossRoar(); fx.shake(12, 0.5); } break;
      case "rise": this.pose(b, b.y > 700 ? "bite2" : "rear"); this.bite(b, 96); b.turn += (-0.95 - b.turn) * ease(4, dt); if (b.y < 480) { b.vy += 2600 * dt; b.turn += (0 - b.turn) * ease(6, dt); } if (b.y < 480 && b.vy > -60) { b.mood = "rest"; b.m = 0.9; b.blow = 2.4; fx.addPopup(b.hole.x, b.hole.y - 60, "FREE AIR!", "#a8f2ff", 18); } break;
      case "tail": this.pose(b, b.m > 0.32 ? "dive" : "slam"); coast(4); face(); if (b.m <= 0.32 && !b.waved) { b.waved = true; sound.playStomp(1); sound.playExplosion(false); fx.shake(11, 0.3); const gap = clamp(Math.round((r.y - 180) / 150) + (rnd(b.t) > 0.5 ? 1 : -1), 0, 5); for (let i = 0; i < 6; i++) if (i !== gap && i !== (angry ? gap : gap + 1)) this.rings.push({ x: b.x + b.dir * 150, y: 210 + i * 165, dir: b.dir, v: angry ? 470 : 400, t: 0, hit: new Set() }); } if (b.m <= 0) { b.mood = "rest"; b.m = 0.5; } break;
      case "call": this.pose(b, b.m > 0.5 ? "hurt" : "rest"); coast(3); if (!b.waved && b.m < 0.9) { b.waved = true; b.blow = 2.6; sound.playBossRoar(); for (let i = 0; i < 4; i++) { const e = this.fish("guppy", b.x + b.dir * (60 + i * 40), b.y - 90 - i * 24, i); e.awake = true; this.foes.push(e); } } if (b.m <= 0) this.next(b); break;
    }
    if (!["aim", "sink", "rise", "below", "dizzy"].includes(b.mood)) b.turn += (clamp(b.vy / 900, -0.25, 0.25) - b.turn) * ease(3, dt);
    b.x += b.vx * dt; b.y += b.vy * dt; if (b.mood !== "enter") b.x = clamp(b.x, L + 150, R - 150); if (!["sink", "below", "rise"].includes(b.mood)) b.y = clamp(b.y, 200, 1010);
    for (const q of this.rings) { q.t += dt; q.x += q.dir * q.v * dt; for (const p of this.up()) if (!q.hit.has(p) && Math.abs(p.x - q.x) < 34 && Math.abs(p.y - q.y) < 78) { q.hit.add(p); p.p.hurtBy = "orca"; this.hurt(p, q.dir); } } this.rings = this.rings.filter((q) => q.x > L - 40 && q.x < R + 60);
    hooks.bossBar(Math.max(0, b.hp / b.maxHp));
  }
  next(b) { // what he does next. The first round shows one trick at a time.
    const list = ["cruise", "aim", "cruise", "tail", "aim", "cruise", "sink", "cruise", "aim", b.hp < b.maxHp * 0.55 ? "call" : "tail"], n = list[b.n++ % list.length], k = b.hp < b.maxHp * 0.5 ? 0.75 : 1; b.mood = n; b.waved = b.set = false; b.turn *= 0.5; b.m = { cruise: 1.7 * k, aim: 0.85 * k + 0.45, tail: 1.05, call: 1.6, sink: 3 }[n]; if (n === "aim") { sound.playCreature(0.55, 1); }
  }
  hitOrca(dmg, r, x, y) {
    const b = this.boss, { fx, hooks } = this.env; if (!b || b.hp <= 0 || b.mood === "enter" || b.mood === "below") return; const open = b.mood === "dizzy"; b.hp -= dmg / (TUNE.hardBoss || 1) * (open ? 2 : 1); b.flash = 0.08; if (open) b.hurt = 0.18; if (r) r.p.addSuper(open ? 3 : 1.5); fx.addMagic(r && r.kind || "wind", x, y, open ? 110 : 74); sound.playMagicHit();
    if (b.hp > 0) return; b.hp = 0; b.m = 3.4; b.vx = -b.dir * 60; this.pose(b, "out"); this.shots = []; this.rings = []; for (const e of [...this.foes]) this.hit(e, 99, null); this.radio = null; this.talk("sea_8", 1.2); sound.playExplosion(true); fx.shake(24, 0.8); this.env.state.hitstop = 0.12; countFreed(); cheer(); hooks.bossBar(null); hooks.kill(3000, b.x, b.y - 80); hooks.banner("THE ORCA IS OUT!", "SWIM FOR THE DOCKS!", 2.6); this.party = { x: b.x, y: b.y, t: 0 };
  }

  // ---------------------------------------------------------------- shots, bubbles, things to pick up
  fire(dt) {
    const { fx } = this.env;
    for (const s of this.shots) {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.good && Math.random() < dt * 22) this.puff(s.x, s.y, 1 + Math.random() * 2.5, 0.7);
      for (const [x, y, w, h] of this.solids()) if (s.x > x && s.x < x + w && s.y > y && s.y < y + h) s.life = 0; if (s.y > lowOf(s.x) || s.y < topOf(s.x)) s.life = 0;
      if (s.good) {
        for (const e of this.foes) if (s.life > 0 && e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.d.r + 14) { this.hit(e, s.dmg, s.r); s.life = 0; }
        for (const v of this.valves) if (s.life > 0 && !v.on && Math.hypot(v.x - s.x, v.y - s.y) < 48) { this.turn(v); s.life = 0; }
        if (s.life > 0 && this.boss && this.boss.hp > 0 && this.inOrca(s.x, s.y)) { this.hitOrca(s.dmg, s.r, s.x, s.y); s.life = 0; }
      } else for (const r of this.up()) if (s.life > 0 && Math.abs(r.x - s.x) < 46 && Math.abs(r.y - s.y) < 28) { r.p.hurtBy = "shot"; this.hurt(r, Math.sign(s.vx) || 1); s.life = 0; }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
    for (const m of this.mines) { m.t -= dt; m.vy = Math.min(210, m.vy + 160 * dt); m.y = Math.min(lowOf(m.x) - 12, m.y + m.vy * dt); if (this.foes.some((e) => Math.hypot(e.x - m.x, e.y - m.y) < e.d.r + 18) || (this.boss && this.boss.hp > 0 && this.inOrca(m.x, m.y))) m.t = 0; if (m.t <= 0) { sound.playExplosion(true); fx.shake(12, 0.3); fx.addShockwave(m.x, m.y, 190, "#a8f2ff"); for (let i = 0; i < 24; i++) this.puff(m.x + (Math.random() - 0.5) * 160, m.y + (Math.random() - 0.5) * 160, 4 + Math.random() * 11); for (const e of [...this.foes]) if (Math.hypot(e.x - m.x, e.y - m.y) < 200) this.hit(e, 6, m.r); for (const v of this.valves) if (!v.on && Math.hypot(v.x - m.x, v.y - m.y) < 150) this.turn(v); if (this.boss && this.boss.hp > 0 && this.inOrca(m.x, m.y, 110)) this.hitOrca(7, m.r, m.x, m.y); } } this.mines = this.mines.filter((m) => m.t > 0);
  }
  turn(v) { const { fx, hooks } = this.env; v.on = true; sound.playInstall(); fx.addPopup(v.x, v.y - 60, this.valves.every((q) => q.on) ? "HATCH OPEN!" : "ONE MORE!", "#ffe066", 22); hooks.points(200, v.x, v.y); for (let i = 0; i < 12; i++) this.puff(v.x, v.y, 2 + Math.random() * 6); if (this.valves.every((q) => q.on)) { this.hatch = 0.001; this.walls = null; sound.playDoorEnter(); fx.shake(8, 0.6); } }
  drift(dt) {
    for (const b of this.bubbles) { b.t += dt; b.y -= (40 + b.r * 9) * b.up * dt; b.x += Math.sin(this.t * 3 + b.s) * 16 * dt; } this.bubbles = this.bubbles.filter((b) => b.y > Math.max(0, this.cam.y - 40) && b.t < 9 && b.y > topOf(b.x) - 4);
    for (const v of VENTS) if (Math.abs(v - this.cam.x - 640) < 760 && Math.random() < dt * 17) this.puff(v + (Math.random() - 0.5) * 60, lowOf(v) - 8, 4 + Math.random() * 11, 1.5);
    if (Math.random() < dt * 6) this.puff(this.cam.x + Math.random() * W, this.cam.y + H + 10, 1.5 + Math.random() * 3, 0.8);
    for (const g of this.air) { g.t += dt; g.y -= 22 * dt; } this.air = this.air.filter((g) => g.t < 14 && !g.got); for (const g of this.gone) { g.t += dt; g.x += g.vx * dt; g.y -= (30 + g.t * 90) * dt; } this.gone = this.gone.filter((g) => g.t < 2.2); if (this.party) this.party.t += dt;
  }
  pick() {
    const { fx, hooks } = this.env; for (const r of this.up()) {
      for (const g of this.air) if (!g.got && Math.hypot(g.x - r.x, g.y - r.y) < 74) { g.got = true; r.air = Math.min(1, r.air + RULES.gulp); sound.playPickup(true); fx.addPopup(g.x, g.y - 30, "AIR!", "#a8f2ff", 18); }
      for (const g of this.loot) if (!g.got && Math.hypot(g.x - r.x, (g.y - r.y) * 1.2) < 66) { g.got = true; const p = r.p; if (g.kind === "vial") hooks.vial(g.x, g.y - 20); else if (g.kind === "cd") hooks.cd(g.x, g.y - 40); else { sound.playPowerup(); if (g.kind === "medkit") { p.hp = Math.min(p.maxHp, p.hp + 2); fx.addPopup(g.x, g.y - 40, "+2 HEALTH", "#67e878", 18); } else { p.rapidTimer = 14; fx.addPopup(g.x, g.y - 40, "TRIPLE BLASTER!", "#7df9ff", 18); } hooks.hp(); } }
    } this.loot = this.loot.filter((g) => !g.got);
  }
  reach(i) { const { hooks, onStop } = this.env; this.stop = this.dist = i; sound.playCheckpoint(); for (const r of this.riders) if (r.p.hp > 0) { r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); r.air = 1; } hooks.hp(); const x = STOPS[i][0], z = ZONES.find((q) => x < q[2]); hooks.banner("CHECKPOINT", z[0], 1.8); this.talk(i === 6 ? "" : AT_STOP[i], 0.8); if (onStop) onStop(i); }
  look(dt) {
    const u = this.up(); if (!u.length) return; const L = this.lead(), x = u.reduce((s, r) => s + r.x, 0) / u.length * 0.4 + L.x * 0.6, y = u.reduce((s, r) => s + r.y, 0) / u.length, c = this.cam;
    let tx = x - 640 + clamp(L.vx * 0.45, -160, 190), ty = y - 370 + clamp(L.vy * 0.22, -70, 70); if (this.boss) tx = lerp(tx, (x + this.boss.x) / 2 - 640, 0.55); tx = clamp(tx, this.boss ? 15520 : 0, END - W); ty = clamp(ty, x > 5150 && x < 10150 ? 250 : -50, x > 5150 && x < 10150 ? 350 : BED - H + 70); c.x += (tx - c.x) * ease(3.6, dt); c.y += (ty - c.y) * ease(3.6, dt);
  }

  arrive() { if (this.done) return; this.done = true; this.outro = 0; if (this.intro < 9) this.intro = 99; this.shots = []; this.rings = []; this.foes = []; for (const r of this.riders) { r.down = 0; r.p.hp = Math.max(1, r.p.hp); r.air = 1; } this.env.hooks.bossBar(null); this.env.hooks.progress(1); this.env.hooks.surfacing(); }
  leave(dt) { this.outro += dt; this.riders.forEach((r, i) => { r.face = 1; r.vx += (330 - r.vx) * ease(2, dt); r.vy += (-300 - r.vy) * ease(1.6, dt); r.tilt += (-0.7 - r.tilt) * ease(3, dt); r.x += r.vx * dt; r.y = Math.max(40, r.y + r.vy * dt); r.kick += dt * 11; if (Math.random() < dt * 9) this.puff(r.x - 40, r.y + 20, 2 + Math.random() * 5); }); if (this.boss && this.boss.hp <= 0) { this.boss.t += dt; this.boss.y = Math.max(200, this.boss.y - 20 * dt); } this.place(); const L = this.riders[0]; this.cam.y += (clamp(L.y - 330, -120, 600) - this.cam.y) * ease(2, dt); this.cam.x = clamp(this.cam.x + (L.x - 640 - this.cam.x) * ease(2, dt), 0, END + 700); if (this.outro > 3.4 && !this.won) { this.won = true; this.env.hooks.docked(); } }
  devNextSection() { if (this.intro < 9) { this.intro = 6.1; return; } if (this.stop >= STOPS.length - 1) { this.arrive(); return; } const i = this.stop + 1; if (STOPS[i][0] > HATCH[0]) { this.valves.forEach((v) => { v.on = true; }); this.hatch = 1; this.walls = null; } this.riders.forEach((r, k) => { r.x = STOPS[i][0] - k * 40; r.y = STOPS[i][1]; r.vx = r.vy = 0; }); this.cam.x = clamp(STOPS[i][0] - 500, 0, END - W); }

  // ---------------------------------------------------------------- drawing
  render(ctx, time, drawFX) {
    const cs = ctx.canvas.width / W, { fx } = this.env, t = this.t; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save(); ctx.imageSmoothingQuality = "high";
    if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / 0.3); ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
    const vx = Math.round(this.cam.x * cs) / cs, vy = Math.round(this.cam.y * cs) / cs, vis = (a, b) => b > vx - 80 && a < vx + W + 80; this.water(ctx, vx, vy, t);
    ctx.save(); ctx.translate(-vx, -vy); this.scene(ctx, vx, vy, vis, t);
    for (const g of this.loot) if (vis(g.x, g.x)) this.drawLoot(ctx, g, t);
    for (const g of this.air) this.bubble(ctx, g.x, g.y, 26 + Math.sin(t * 4 + g.x) * 2, 0.95);
    for (const e of this.foes) if (vis(e.x - 160, e.x + 160)) this.drawFish(ctx, e, t);
    for (const g of this.gone) { const d = FISH[g.kind]; drawConfetti(ctx, g.x0, g.y0, g.t, g.x0 % 50, 1e9, 16); put(ctx, "fish", d.art, g.x, g.y, d.s * (1 - g.t * 0.2), { flip: g.dir, turn: Math.PI + Math.sin(g.t * 3) * 0.2, alpha: clamp(2.2 - g.t, 0, 1) }); }
    if (this.boss) this.drawOrca(ctx, t); if (this.intro > 9 || this.intro > 3.05) for (const r of this.riders) this.drawHero(ctx, r, time, t);
    for (const m of this.mines) { ctx.fillStyle = "#2b3439"; ctx.beginPath(); ctx.arc(m.x, m.y, 13, 0, 7); ctx.fill(); ctx.fillStyle = Math.floor(m.t * 9) % 2 ? "#ff5a3c" : "#7a2418"; ctx.beginPath(); ctx.arc(m.x, m.y - 4, 5, 0, 7); ctx.fill(); }
    this.drawShots(ctx, t); for (const q of this.rings) this.crescent(ctx, q); for (const b of this.bubbles) if (vis(b.x, b.x)) this.bubble(ctx, b.x, b.y, b.r, 0.62); if (this.party) drawConfetti(ctx, this.party.x, this.party.y - 60, this.party.t, 7, 1e9, 60);
    this.front(ctx, vx, vy, t); drawFX(ctx, fx); ctx.restore(); this.light(ctx, vx, vy, t); ctx.restore(); this.hud(ctx, t);
  }
  water(c, vx, vy, t) {
    const deep = clamp(vy / 700, 0, 1), dark = this.gloom(vx + 640), g = c.createLinearGradient(0, -vy < H ? Math.max(-vy, 0) : 0, 0, H); g.addColorStop(0, `rgb(${lerp(46, 14, Math.max(deep, dark))},${lerp(142, 58, Math.max(deep * 0.8, dark))},${lerp(170, 86, Math.max(deep * 0.8, dark))})`); g.addColorStop(1, `rgb(6,${lerp(44, 22, dark)},${lerp(70, 40, dark)})`); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    if (vy < 6) { // the surface, and the storm over it
      const y = -vy; c.save(); c.beginPath(); c.rect(-20, -20, W + 40, y + 20); c.clip(); c.fillStyle = "#1b2b34"; c.fillRect(-20, -20, W + 40, y + 40); if (ok(A.harbor)) c.drawImage(A.harbor, 700, 0, 1102, 620, -(vx * 0.05) % 100, y - 560, 1390, 640); c.restore();
      for (const [k, a] of [[0.7, "24,62,78"], [1, "46,132,158"]]) { const f = c.createLinearGradient(0, y - 10, 0, y + 60); f.addColorStop(0, `rgba(${a},.95)`); f.addColorStop(1, `rgba(${a},0)`); c.fillStyle = f; c.beginPath(); c.moveTo(-20, y + 60); for (let x = -20; x <= W + 20; x += 16) c.lineTo(x, y + (k - 1) * 40 + Math.sin((x + vx) / 90 * k + t * 1.7) * 7 + Math.sin((x + vx) / 37 + t * 2.3) * 3); c.lineTo(W + 20, y + 60); c.fill(); } c.strokeStyle = "rgba(210,240,246,.7)"; c.lineWidth = 3; c.beginPath(); for (let x = -20; x <= W + 20; x += 16) c.lineTo(x, y + Math.sin((x + vx) / 90 + t * 1.7) * 7 + Math.sin((x + vx) / 37 + t * 2.3) * 3); c.stroke();
    }
  }
  gloom(x) { return x > 5300 && x < 10000 ? 0.75 : x > 15300 ? 0.55 : x > 10000 ? 0.3 : 0.12; }
  scene(c, vx, vy, vis, t) {
    const lay = (im, f, y, w, h, step, off = 0) => { if (!im) return; const s = vx * (1 - f), a = Math.floor((vx - s - w - off) / step) * step + off; for (let x = a + s; x < vx + W + 40; x += step) if (x + w > vx - 40) c.drawImage(im, x, y, w, h); };
    const inShip = vx + W > 5150 && vx < 10150;
    // Mike's painting, 1090 high. It moves slower than you do, so it never has to repeat between the start and the battleship.
    if (vx < 5300 && ok(A.open)) { const w = 1090 * A.open.naturalWidth / A.open.naturalHeight, x = vx * (1 - 0.555), y = Math.max(0, vy) * (1 - 0.64); c.drawImage(A.open, x, y, w, 1090); }
    else if (vx < 5300) { lay(blue("rub1", 0.72), 0.35, 960 + vy * 0.1, 640, 370, 1130, 200); lay(blue("rock", 0.6), 0.5, 640 + vy * 0.06, 260, 700, 1730, 900); const w = blue("wreck", 0.5); if (w && vis(3300, 5600)) c.drawImage(w, 3320 + (vx - 3900) * 0.12, 560, 2300, 2300 * w.height / w.width); }
    if (vx + W > 9900) { lay(blue("far", 0.62), 0.12, 430 + vy * 0.45, 2048, 1152, 2048); lay(blue("mid", 0.55), 0.3, 200 + vy * 0.24, 2300, 1290, 2300);
      [["bank", 10320, 520], ["cinema", 11330, 480], ["library", 12000, 640], ["hospital", 12760, 640], ["police", 13060, 560], ["school", 13840, 680], ["bank", 14560, 520], ["library", 15080, 640]].forEach(([k, x, w]) => { const im = blue(k, 0.34); if (im && vis(x, x + w)) { const h = w * im.height / im.width; c.drawImage(im, x, bed(x + w / 2) + 26 - h, w, h); } }); }
    if (inShip) this.ship(c, vx, vis, t);
    for (const s of STREAMS) if (vis(s[0], s[0] + s[2])) this.current(c, s, t);
    for (const v of VENTS) if (vis(v - 80, v + 80)) this.vent(c, v, t);
    for (const w of this.solids()) if (vis(w[0], w[0] + w[2])) this.wall(c, w);
    for (const v of this.valves) if (vis(v.x, v.x)) this.valve(c, v, t); if (this.trap) for (const x of [this.trap.box[0] - 44, this.trap.box[1] + 44]) if (vis(x, x)) this.curtain(c, x, t);
    // the sea bed
    if (!(vx > 5250 && vx + W < 10050)) { c.save(); c.beginPath(); c.moveTo(vx - 40, BED + 400); for (let x = vx - 40; x <= vx + W + 60; x += 20) c.lineTo(x, bed(x)); c.lineTo(vx + W + 60, BED + 400); c.closePath(); const g = c.createLinearGradient(0, BED - 40, 0, BED + 110); g.addColorStop(0, "#a5a38c"); g.addColorStop(0.3, "#7f8172"); g.addColorStop(1, "#33444a"); c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(18,28,34,.75)"; c.lineWidth = 3; c.stroke(); c.clip(); for (let i = Math.floor(vx / 46) - 1; i < (vx + W) / 46 + 1; i++) { const q = rnd(i), x = i * 46 + q * 30; c.fillStyle = q > 0.5 ? "rgba(214,208,178,.22)" : "rgba(52,62,62,.32)"; c.beginPath(); c.ellipse(x, bed(x) + 14 + rnd(i * 3) * 70, 6 + q * 16, 3 + q * 5, 0, 0, 7); c.fill(); } c.restore(); }
    for (const [x, h, k] of WEED) if (vis(x, x)) this.weed(c, x, bed(x) + 8, h, k, t);
    if (this.intro < 6.4) this.boat(c, t);
  }
  ship(c, vx, vis, t) {
    c.save(); c.beginPath(); c.rect(5222, 330, 4850, 660); c.clip(); c.fillStyle = "#0b2430"; c.fillRect(5222, 330, 4850, 660); const im = blue("hold", 0.36, [12, 52, 70]); if (im) for (let i = 0; i < 6; i++) { const x = 5222 + i * 1010 - (5222 - vx) * -0.0; if (!vis(x, x + 1012)) continue; c.save(); if (i % 2) { c.translate(x + 1012, 0); c.scale(-1, 1); c.drawImage(im, 0, 320, 1012, 680); } else c.drawImage(im, x, 320, 1012, 680); c.restore(); }
    for (let x = 5300; x < 10050; x += 250) if (vis(x - 40, x + 60)) { c.fillStyle = "rgba(14,38,48,.82)"; c.fillRect(x, 330, 26, 660); c.fillStyle = "rgba(120,170,180,.25)"; c.fillRect(x, 330, 4, 660); c.fillStyle = "rgba(170,205,205,.35)"; for (let y = 350; y < 980; y += 38) { c.beginPath(); c.arc(x + 14, y, 3, 0, 7); c.fill(); } }
    for (let x = 5430; x < 10000; x += 500) if (vis(x - 60, x + 60)) { const g = c.createRadialGradient(x, 440, 8, x, 440, 44); g.addColorStop(0, "#9fe6ea"); g.addColorStop(0.75, "#3f98a8"); g.addColorStop(1, "#1f5664"); c.fillStyle = "#6b5a3c"; c.beginPath(); c.arc(x, 440, 54, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(x, 440, 42, 0, 7); c.fill(); c.fillStyle = "#c9b27a"; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + Math.cos(i * 0.785) * 48, 440 + Math.sin(i * 0.785) * 48, 3.4, 0, 7); c.fill(); } } c.restore();
    // the hull above and below
    for (const [y, h, up] of [[120, 214, 1], [984, 400, 0]]) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(up ? 1 : 0, "#5b7278"); g.addColorStop(up ? 0.9 : 0.06, "#38525b"); g.addColorStop(up ? 0 : 1, "#10252f"); c.fillStyle = g; c.fillRect(5200, y, 4896, h); for (let x = 5200; x < 10090; x += 170) if (vis(x, x + 170)) { c.strokeStyle = "rgba(8,24,32,.7)"; c.lineWidth = 3; c.strokeRect(x, y, 170, h); c.fillStyle = "rgba(168,92,48,.28)"; const q = rnd(x + y); c.fillRect(x + q * 110, up ? y + h - 70 : y, 12 + q * 34, 70); c.fillStyle = "rgba(180,205,205,.4)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + 14 + i * 28, up ? y + h - 12 : y + 12, 3.2, 0, 7); c.fill(); } } }
  }
  wall(c, [x, y, w, h, k]) {
    if (k === "edge") { this.rocks(c, x - 200, y - (1 - this.fall ** 2) * 1300, w + 200, h); return; } // rocks come down behind you
    if (k === "rock") { this.rocks(c, x, y, w, h); return; }
    if (k.startsWith("tower")) { const im = blue(k, 0.1), W2 = w + 24; if (im) { const hh = W2 * im.height / im.width; c.save(); c.beginPath(); c.rect(x - 20, y - 60, W2 + 10, BED + 60 - y); c.clip(); for (let q = y - 26; q < BED; q += hh - 40) c.drawImage(im, x - 12, q, W2, hh); c.restore(); } return; }
    if (k === "hang") { const im = blue("tower2", 0.1), W2 = w + 24; if (im) { const hh = W2 * im.height / im.width; c.save(); c.beginPath(); c.rect(x - 20, y - 400, W2 + 10, h + 440); c.clip(); c.translate(0, y + h + 26); c.scale(1, -1); for (let q = 0; q < h + 460; q += hh - 40) c.drawImage(im, x - 12, q, W2, hh); c.restore(); } return; }
    const g = c.createLinearGradient(x, 0, x + w, 0); if (k === "deck") { const v = c.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, "#8aa0a0"); v.addColorStop(0.25, "#4e666c"); v.addColorStop(1, "#1a323c"); c.fillStyle = v; } else { g.addColorStop(0, "#7d9496"); g.addColorStop(0.3, "#4a636a"); g.addColorStop(1, "#18303a"); c.fillStyle = g; } c.fillRect(x, y, w, h); c.strokeStyle = "#0a1c25"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    c.fillStyle = "rgba(186,210,206,.55)"; if (w > h) for (let i = x + 14; i < x + w; i += 34) { c.beginPath(); c.arc(i, y + h / 2, 3, 0, 7); c.fill(); } else for (let i = y + 14; i < y + h; i += 34) { c.beginPath(); c.arc(x + w / 2, i, 3, 0, 7); c.fill(); }
    if (k === "hatch") { c.save(); c.beginPath(); c.rect(x, Math.max(330, y), w, h); c.clip(); for (let i = y; i < y + h; i += 60) { c.fillStyle = "#e2a52a"; c.beginPath(); c.moveTo(x, i); c.lineTo(x + w, i - 26); c.lineTo(x + w, i + 4); c.lineTo(x, i + 30); c.fill(); } c.restore(); }
  }
  // Solid rock: a jagged block cut from the cliff in Mike's painting, with an ink line around it and pale sand on top
  rocks(c, x, y, w, h) {
    const n = Math.max(3, Math.round(h / 62)), hang = y < 200 && h < 900, pts = [], m = Math.max(4, Math.round(w / 55)), up = [];
    for (let i = 0; i <= m; i++) up.push([x + 4 + (w - 8) * i / m, y - 6 + (rnd(i * 5 + x) - 0.3) * 16 + (i === 0 || i === m ? 20 : 0)]);
    pts.push(...up); for (let i = 1; i < n; i++) pts.push([x + w - 4 + (rnd(i + x) - 0.4) * 26, y + h * i / n]);
    if (hang) for (let i = 0; i <= m; i++) pts.push([x + w - 14 - (w - 28) * i / m, y + h - 6 + (rnd(i * 3 + x) - 0.7) * 34 * (i % m ? 1.5 : -0.6)]); else pts.push([x + w + 12, y + h], [x - 12, y + h]);
    for (let i = n - 1; i > 0; i--) pts.push([x + 4 - (rnd(i * 3 + x) - 0.4) * 26, y + h * i / n]);
    const shape = () => { c.beginPath(); pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.closePath(); };
    c.save(); c.lineJoin = "round"; shape(); c.fillStyle = "#4b5e66"; c.fill(); c.save(); c.clip();
    if (ok(A.cliff)) { const tw = 760, th = tw * A.cliff.naturalHeight / A.cliff.naturalWidth; for (let q = y - 60 - rnd(x) * 120; q < y + h; q += th) for (let k = x - 80 - rnd(x + 9) * 200; k < x + w + 20; k += tw) c.drawImage(A.cliff, k, q, tw + 1, th + 1); }
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(170,225,220,.16)"); g.addColorStop(0.4, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(6,20,30,.5)"); c.fillStyle = g; c.fillRect(x - 40, y - 40, w + 80, h + 80);
    if (y > 200) { c.fillStyle = "#86a096"; c.beginPath(); up.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1] - 6)); for (let i = m; i >= 0; i--) c.lineTo(up[i][0], up[i][1] + 14 + rnd(i * 7 + x) * 22); c.closePath(); c.fill(); c.strokeStyle = "rgba(16,26,32,.6)"; c.lineWidth = 2; c.stroke(); }
    c.restore(); shape(); c.strokeStyle = "#121c22"; c.lineWidth = 4; c.stroke(); c.restore();
  }
  vent(c, v, t) {
    const lo = lowOf(v), top = this.ventTop(v), g = c.createLinearGradient(0, top, 0, lo); g.addColorStop(0, "rgba(190,245,255,0)"); g.addColorStop(0.35, "rgba(190,245,255,.07)"); g.addColorStop(1, "rgba(200,250,255,.26)"); c.fillStyle = g; c.beginPath(); c.moveTo(v - 30, lo); for (let y = lo; y > top; y -= 40) c.lineTo(v - 48 - Math.sin(y / 60 + t * 3) * 7, y); for (let y = top; y < lo; y += 40) c.lineTo(v + 48 + Math.sin(y / 53 + t * 2.7) * 7, y); c.lineTo(v + 30, lo); c.fill();
    c.fillStyle = "#28454f"; c.beginPath(); c.ellipse(v, lo + 4, 54, 17, 0, 0, 7); c.fill(); c.fillStyle = "#c9f7ff"; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(v, lo, 28, 7, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  current(c, [x, y, w, h, d], t) { c.save(); c.lineCap = "round"; for (let i = 0; i < 16; i++) { const q = (rnd(i) + t * (0.45 + rnd(i * 5) * 0.3)) % 1, px = d > 0 ? x + q * w : x + w - q * w, py = y + 14 + rnd(i * 9) * (h - 28); c.globalAlpha = Math.sin(q * Math.PI) * 0.5; c.strokeStyle = "#c4f5ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px - d * 50, py - 8, px - d * 110, py + 3); c.stroke(); } c.restore(); }
  curtain(c, x, t) { const a = clamp(this.trap.t * 3, 0, 1), y0 = topOf(x), y1 = lowOf(x), g = c.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, "rgba(255,110,70,0)"); g.addColorStop(0.5, `rgba(255,120,80,${0.3 * a})`); g.addColorStop(1, "rgba(255,110,70,0)"); c.fillStyle = g; c.fillRect(x - 60, y0, 120, y1 - y0); for (let i = 0; i < 34; i++) this.bubble(c, x + Math.sin(i * 2.1 + t * 2) * 16, y1 - ((t * 190 + i * (y1 - y0) / 34) % (y1 - y0)), 7 + rnd(i) * 9, 0.75 * a); }
  valve(c, v, t) {
    c.save(); c.translate(v.x, v.y); c.fillStyle = "#3a4e55"; c.fillRect(-12, -70, 24, 140); if (!v.on) { const g = c.createRadialGradient(0, 0, 8, 0, 0, 86); g.addColorStop(0, "rgba(255,120,80,.5)"); g.addColorStop(1, "rgba(255,120,80,0)"); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5); c.fillStyle = g; c.fillRect(-86, -86, 172, 172); c.globalAlpha = 1; } c.rotate(v.a); c.strokeStyle = "#2a120c"; c.lineWidth = 17; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.stroke(); c.strokeStyle = v.on ? "#58c878" : "#d8452c"; c.lineWidth = 11; c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(Math.cos(i * 1.047) * 34, Math.sin(i * 1.047) * 34); c.lineTo(-Math.cos(i * 1.047) * 34, -Math.sin(i * 1.047) * 34); c.lineWidth = 7; c.stroke(); } c.fillStyle = "#e6d9b0"; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.restore();
  }
  // Kelp in the style of the painting: tapered blades that sway, with an ink line and a pale vein
  weed(c, x, y, h, k, t) {
    const [dark, lite, vein] = [["#3f5f3e", "#6d8a4c", "#93a865"], ["#58622f", "#8b9446", "#b3b76c"], ["#2f5a5c", "#4f8480", "#7fb0a6"], ["#082430", "#0b303d", "#0b303d"]][k]; c.save(); c.lineJoin = "round";
    for (let b = 0; b < 4; b++) {
      const q = h * (0.62 + rnd(x + b) * 0.55), ox = (b - 1.5) * 17, wide = 9 + rnd(b * 3 + x) * 7, L = [], R = [], M = [], n = 12;
      for (let i = 0; i <= n; i++) { const u = i / n, cx = x + ox * (1 + u * 0.7) + Math.sin(t * 1.3 + u * 3.4 + b * 1.3 + x) * 22 * u + Math.sin(u * 7 + b * 2) * 7 * u, cy = y - q * u, e = wide * Math.min(1, 0.45 + u * 2.4) * (1 - u ** 2.2) + 0.6; L.push([cx - e, cy]); R.push([cx + e, cy]); M.push([cx, cy]); }
      const g = c.createLinearGradient(x, y, x, y - q); g.addColorStop(0, dark); g.addColorStop(1, lite); c.beginPath(); [...L, ...R.reverse()].forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = "#141f20"; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = vein; const al = c.globalAlpha; c.globalAlpha = al * 0.55; c.lineWidth = 1.6; c.beginPath(); M.slice(1, 10).forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.stroke(); c.globalAlpha = al;
    } c.restore();
  }
  boat(c, t) {
    const q = this.intro, im = A.boat; if (!ok(im)) return; const hit = Math.max(0, q - 2.3), sink = Math.max(0, q - 2.7), y = Math.sin(t * 2) * 5 + sink * sink * 62 - (hit > 0 && hit < 0.5 ? Math.sin(hit * 6.2) * 50 : 0), a = Math.sin(t * 1.6) * 0.03 - Math.min(0.75, hit * 0.42), w = 420, h = w * im.naturalHeight / im.naturalWidth;
    c.save(); c.translate(430, y - 30); c.rotate(a); if (q < 3.1) { this.riders.forEach((r, i) => { const who = r.p.characterId, pic = this.env.ride(who); if (ok(pic)) { const z = pic.q || 1; c.drawImage(pic, 0, 0, 412 * z, 200 * z, -60 - i * 62, -168, 226, 110); } }); } c.drawImage(im, -w / 2, -h * 0.62, w, h); c.restore();
    if (q > 0.9 && q < 3.4) { const k = clamp((q - 0.9) / 1.4, 0, 1), x = lerp(1500, 520, k * k) - Math.max(0, q - 2.3) * 900; c.save(); c.globalAlpha = 0.5 + 0.4 * k; c.filter = "none"; put(c, "orca", "swim", x, 190 - k * 90, 0.5, { flip: -1, wave: 34, t: t * 7, turn: -k * 0.35 }); c.globalAlpha = 0.55 * (1 - k * 0.4); c.restore(); }
  }
  bubble(c, x, y, r, a) { c.globalAlpha = a; c.strokeStyle = "#d3f8ff"; c.fillStyle = "rgba(170,235,250,.2)"; c.lineWidth = Math.max(1, r * 0.13); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); if (r > 3) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, r * 0.2, 0, 7); c.fill(); } c.globalAlpha = 1; }
  drawLoot(c, g, t) { const it = this.env.assets.items || {}, img = g.kind === "cd" ? it.cd_the_distance : it[{ vial: "water_vial", medkit: "medkit_pack", rapid: "battery_pack" }[g.kind]], s = g.kind === "cd" ? 60 : g.kind === "vial" ? 32 : 44, y = g.y + Math.sin(t * 2.4 + g.x) * 7; this.bubble(c, g.x, y, s * 0.74, 0.8); if (ok(img)) { const k = s / Math.max(img.naturalWidth, img.naturalHeight); c.drawImage(img, g.x - img.naturalWidth * k / 2, y - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k); } else { c.fillStyle = "#ffd166"; c.beginPath(); c.arc(g.x, y, s * 0.4, 0, 7); c.fill(); } }
  glow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  drawFish(c, e, t) {
    const d = e.d, gape = e.mood === "wind" || e.mood === "lunge", go = Math.hypot(e.vx, e.vy), sh = e.flash > 0 ? Math.sin(t * 90) * 4 : 0, sx = 1 + (d.way === "puff" || d.way === "spines" ? e.puff * (d.way === "puff" ? 0.55 : 0.15) + (e.mood === "swell" ? Math.sin(t * 40) * 0.03 : 0) : 0); let name = d.shut && !gape ? d.shut : d.art, dir = e.mood === "lunge" || e.mood === "wind" ? (Math.cos(e.a) >= 0 ? 1 : -1) : e.dir, turn = 0;
    if (gape) turn = Math.atan2(Math.sin(e.a), Math.abs(Math.cos(e.a))) * (e.mood === "lunge" ? 0.8 : 0.45); else turn = clamp(e.vy / 700, -0.3, 0.3);
    if (e.kind === "manta") { const q = Math.sin(e.t * 5); name = e.mood === "lunge" ? "manta0" : q > 0.35 ? "manta0" : q > -0.35 ? "manta1" : "manta2"; }
    if (e.mood === "wind") { const k = 1 - e.m; this.glow(c, e.x, e.y, d.r * 2.1, "255,96,60", 0.22 + 0.2 * Math.sin(t * 26)); c.fillStyle = "#ffdf5a"; c.strokeStyle = "#3a1408"; c.lineWidth = 5; c.font = "900 30px Inter, sans-serif"; c.textAlign = "center"; c.strokeText("!", e.x, e.y - d.r - 22 - k * 4); c.fillText("!", e.x, e.y - d.r - 22 - k * 4); }
    const hid = d.hide && !e.awake; put(c, "fish", name, e.x + sh, e.y, d.s * Math.max(1, sx), { flip: dir, turn, wave: e.kind === "manta" ? 0 : (["brine", "eel", "kelp", "barnacle"].includes(e.kind) ? 26 : 34) * (d.sit ? 0.3 : 0.55 + Math.min(1, go / 260) * 0.7), t: e.t * (5 + go / 60), stiff: ["brine", "eel", "kelp", "barnacle"].includes(e.kind) ? 0.8 : 0.5, alpha: hid ? 0.62 : 1 });
    if (d.lamp) this.glow(c, e.x + dir * d.lamp[0] * d.s, e.y + d.lamp[1] * d.s, d.slow ? 105 : 26, "150,240,255", (d.slow ? 0.5 : 0.34) + 0.16 * Math.sin(t * 6 + e.hx));
    if (e.flash > 0) this.glow(c, e.x, e.y, d.r * 1.7, "255,255,255", 0.55);
    if (e.kind === "eel" && (e.mood === "wind" || e.mood === "zap")) { const R = e.mood === "zap" ? 165 : 165 * (1 - e.m / 0.9); c.strokeStyle = e.mood === "zap" ? "#fff7b0" : "rgba(150,240,255,.75)"; c.lineWidth = e.mood === "zap" ? 5 : 3; for (let k = 0; k < (e.mood === "zap" ? 3 : 1); k++) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, q = R + (Math.random() - 0.5) * (e.mood === "zap" ? 34 : 10); c.lineTo(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q); } c.stroke(); } if (e.mood === "zap") this.glow(c, e.x, e.y, 200, "190,240,255", 0.5); }
    if (e.maxHp > 2 && e.hp < e.maxHp) { c.fillStyle = "rgba(4,14,20,.7)"; c.fillRect(e.x - 26, e.y - d.r - 14, 52, 6); c.fillStyle = "#ff8a4a"; c.fillRect(e.x - 25, e.y - d.r - 13, 50 * Math.max(0, e.hp / e.maxHp), 4); }
  }
  drawOrca(c, t) {
    const b = this.boss; if (b.mood === "below") return; const s = 0.56, swim = (n) => (n === "swim" ? { wave: 62, t: b.t * (5 + Math.hypot(b.vx, b.vy) / 130), stiff: 0.62 } : ["bite1", "bite2", "rest", "dizzy"].includes(n) ? { wave: 24, t: b.t * 6, stiff: 0.55 } : {}), sh = b.flash > 0 ? Math.sin(t * 80) * 3 : 0, k = b.fade;
    if (b.mood === "aim") { this.glow(c, b.x + b.dir * 120, b.y - 10, 190, "255,90,50", 0.3 + 0.2 * Math.sin(t * 24)); const m = this.mouth(b); c.save(); if (!b.set) c.setLineDash([18, 16]); c.lineDashOffset = -t * 120; c.strokeStyle = b.set ? "rgba(255,70,40,.85)" : "rgba(255,150,100,.5)"; c.lineWidth = b.set ? 9 : 4; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + b.dir * 1500 * Math.cos(b.turn), m.y + 1500 * Math.sin(b.turn)); c.stroke(); c.restore(); }
    if (k < 1) put(c, "orca", b.last, b.x + sh, b.y, s, { flip: b.dir, turn: b.turn, ...swim(b.last) }); put(c, "orca", b.pose, b.x + sh, b.y, s, { flip: b.dir, turn: b.turn, alpha: k, ...swim(b.pose) });
    if (b.flash > 0) this.glow(c, b.x, b.y, 210, "255,255,255", 0.2); if (b.mood === "dizzy" || b.hp <= 0) for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.257, x = b.x + b.dir * 130 + Math.cos(a) * 78, y = b.y - 104 + Math.sin(a) * 20; c.fillStyle = "#ffe066"; c.strokeStyle = "#6a4a08"; c.lineWidth = 2; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 6 : 14, u = j * 0.628 + t; c.lineTo(x + Math.cos(u) * r, y + Math.sin(u) * r); } c.closePath(); c.fill(); c.stroke(); }
  }
  crescent(c, q) { c.save(); c.translate(q.x, q.y); c.scale(q.dir, 1); c.globalAlpha = Math.min(1, q.t * 6) * 0.9; for (const [w, col] of [[26, "rgba(120,225,245,.35)"], [12, "rgba(190,245,255,.75)"], [4, "#fff"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(-74, 0, 100, -0.82, 0.82); c.stroke(); } c.restore(); }
  drawHero(c, r, time, t) {
    const p = r.p, id = p.characterId, sheet = r.pod ? null : { cockatoo: "captain", petra: "petra" }[id], s = id === "petra" ? 0.32 : 0.33; if (p.invulnTimer > 0 && r.burst <= 0 && r.down <= 0 && Math.floor(time * 18) % 2 === 0) c.globalAlpha = 0.5;
    const bob = Math.sin(t * 2.2 + r.i) * 3; if (!sheet) this.pod(c, r, t, bob); else {
      let n, turn = r.tilt, wave = 0; const have = SEA_ART[sheet];
      if (r.down > 0) { n = r.down > 4 ? "down" : "up"; turn = Math.sin(t * 0.8) * 0.12; } else if (r.hurt > 0) { n = have.hit ? "hit" : "s1"; turn = have.hit ? 0 : -0.5; } else if (r.air <= 0 && Math.hypot(r.vx, r.vy) < 330) { n = "air"; turn = Math.sin(t * 5) * 0.08; } else if (r.punch > 0 && have.punch) n = "punch"; else { const q = Math.sin(r.kick); n = have.s3 ? (q > 0.45 ? "s1" : q > -0.45 ? "s2" : "s3") : q > 0 ? "s1" : "s2"; wave = 13; }
      put(c, sheet, n, r.x + (r.punch > 0 && !have.punch ? r.face * 26 : 0), r.y + bob, s, { flip: r.face, turn, wave, t: r.kick, stiff: 0.5 });
      if (r.punch > 0) { const k = 1 - r.punch / 0.34; c.globalAlpha = 1 - k; c.strokeStyle = "#d8fbff"; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(r.x + r.face * 84, r.y - 2, 18 + k * 40, 0, 7); c.stroke(); c.globalAlpha = 1; }
    }
    c.globalAlpha = 1; if (p.shieldCharges > 0) { c.strokeStyle = "rgba(139,242,153,.75)"; c.lineWidth = 3; c.beginPath(); c.ellipse(r.x, r.y, 96, 54, r.tilt * r.face, 0, 7); c.stroke(); }
    if (r.down > 0) return; if (this.intro > 9 && (r.air < 0.5 || this.riders.length > 1)) { const x = r.x - 34, y = r.y - 72; c.fillStyle = "rgba(4,16,24,.75)"; c.fillRect(x - 2, y - 2, 72, 10); c.fillStyle = r.air < 0.25 ? (Math.floor(t * 6) % 2 ? "#ff5a3c" : "#ffb09a") : "#8ff0ff"; c.fillRect(x, y, 68 * r.air, 6); }
    if (this.riders.length > 1) { c.fillStyle = "rgba(8,12,18,.85)"; c.fillRect(r.x - 15, r.y - 96, 30, 17); c.fillStyle = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"][r.i]; c.font = "900 11px monospace"; c.textAlign = "center"; c.fillText(`P${r.i + 1}`, r.x, r.y - 83); }
  }
  // A little brass diving pod for whoever has no swimming drawings yet (Betto), and for Socrates by remote control.
  pod(c, r, t, bob) {
    const who = r.pod ? "socrates" : r.p.characterId, n = who === "betto" ? "20" : "10"; c.save(); c.translate(r.x, r.y + bob); c.rotate(r.tilt * r.face * 0.5 + (r.down > 0 ? Math.sin(t) * 0.5 : 0)); c.scale(r.face, 1);
    c.save(); c.translate(-54, 4); c.fillStyle = "#5a4322"; c.fillRect(-10, -5, 14, 10); c.fillStyle = "#d9b45a"; const k = Math.abs(Math.cos(r.kick * 3)); c.beginPath(); c.ellipse(-12, 0, 5, 26 * k + 4, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = "#2b1c0a"; c.beginPath(); c.ellipse(0, 0, 60, 47, 0, 0, 7); c.fill(); const g = c.createRadialGradient(-14, -22, 6, 0, 0, 62); g.addColorStop(0, "#ffe9a8"); g.addColorStop(0.45, "#cf9c3c"); g.addColorStop(1, "#6b4517"); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 56, 43, 0, 0, 7); c.fill(); c.fillStyle = "#8a5f22"; c.fillRect(-14, -58, 26, 16); c.fillStyle = "#6d7d88"; c.fillRect(38, 14, 44, 11); c.fillStyle = "#8df0ff"; c.fillRect(78, 15, 6, 9);
    c.fillStyle = "#3b2810"; c.beginPath(); c.arc(8, -2, 35, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(8, -2, 30, 0, 7); c.clip(); c.fillStyle = "#0f3a4a"; c.fillRect(-30, -40, 80, 80); if (loadClose(who, n)) drawFace(c, who, n, 8, 0, 66, 1, 0); c.fillStyle = "rgba(190,245,255,.16)"; c.fillRect(-30, -40, 80, 80); c.restore(); c.strokeStyle = "#f3d27a"; c.lineWidth = 4; c.beginPath(); c.arc(8, -2, 32, 0, 7); c.stroke(); c.fillStyle = "#6b4517"; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(8 + Math.cos(i * 0.785) * 32, -2 + Math.sin(i * 0.785) * 32, 2.4, 0, 7); c.fill(); } c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 3; c.beginPath(); c.arc(8, -2, 24, 3.6, 4.5); c.stroke();
    if (r.hurt > 0) this.glow(c, 0, 0, 80, "255,80,50", 0.6); c.restore(); if (r.punch > 0) { const k = 1 - r.punch / 0.34; c.strokeStyle = "#d8fbff"; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.arc(r.x + r.face * 74, r.y, 14 + k * 40, 0, 7); c.stroke(); }
  }
  drawShots(c, t) { for (const s of this.shots) { if (s.magic && drawMagic(c, s.magic, s.x, s.y, Math.atan2(s.vy, s.vx), { age: 1 - s.life, time: t, seed: s.seed })) continue; c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); if (s.spine) { c.fillStyle = "#2c1d12"; c.beginPath(); c.moveTo(20, 0); c.lineTo(-16, -6); c.lineTo(-16, 6); c.fill(); c.fillStyle = s.color; c.beginPath(); c.moveTo(16, 0); c.lineTo(-13, -3.5); c.lineTo(-13, 3.5); c.fill(); } else { this.glow(c, 0, 0, 30, "255,190,110", 0.5); c.fillStyle = "#3a2a18"; c.beginPath(); c.arc(0, 0, (s.size || 9) + 2, 0, 7); c.fill(); c.fillStyle = s.color; c.beginPath(); c.arc(0, 0, s.size || 9, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(-3, -3, 2.6, 0, 7); c.fill(); } c.restore(); } }
  front(c, vx, vy, t) { // blurry weeds close to the camera
    if (vx > 5250 && vx + W < 10050) return; const s = vx * -0.35; c.save(); c.globalAlpha = 0.5; for (let i = Math.floor((vx - s - 200) / 520); i < (vx - s + W + 200) / 520; i++) { const x = i * 520 + s + rnd(i) * 200; if ((x > 5000 && x < 10200) || rnd(i * 7) < 0.35) continue; c.save(); c.translate(x, BED + 110); c.scale(1.9, 1.5); this.weed(c, 0, 0, 170 + rnd(i) * 60, 3, t * 0.7 + i); c.restore(); } c.restore();
  }
  light(c, vx, vy, t) {
    const dark = this.gloom(vx + 640), k = clamp(1 - vy / 760, 0, 1) * (1 - dark); if (k > 0.03) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { const x = ((i * 283 - vx * 0.25) % 1700 + 1700) % 1700 - 200, w = 60 + rnd(i) * 90, g = c.createLinearGradient(0, Math.max(-vy, -20), 0, 640); const a = (0.1 + 0.05 * Math.sin(t * 0.8 + i * 2)) * k; g.addColorStop(0, `rgba(170,240,255,${a})`); g.addColorStop(1, "rgba(170,240,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, Math.max(-20, -vy)); c.lineTo(x + w, Math.max(-20, -vy)); c.lineTo(x + w - 190, 660); c.lineTo(x - 330, 660); c.fill(); } c.restore(); }
    if (dark > 0.4) { const L = this.lead() || this.riders[0]; if (L) { const x = L.x - vx + L.face * 90, y = L.y - vy, g = c.createRadialGradient(x, y, 150, x, y, 760); g.addColorStop(0, "rgba(2,12,20,0)"); g.addColorStop(1, `rgba(2,12,20,${(dark - 0.2) * 0.85})`); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); } }
  }
  hud(c, t) {
    if (this.intro < 9 || this.done) { if (this.intro < 6) { c.fillStyle = "rgba(3,12,18,.9)"; c.fillRect(0, 0, W, 0); } this.phone(c, t); return; } const r = this.riders[0]; if (!r) return;
    const x = 24, y = this.riders.length > 1 ? 168 : 104, w = 250, low = r.air < 0.25; c.fillStyle = "rgba(6,16,24,.82)"; c.beginPath(); c.roundRect(x - 8, y - 8, w + 74, 34, 10); c.fill(); c.font = "900 14px Inter, sans-serif"; c.textAlign = "left"; c.fillStyle = low && Math.floor(t * 5) % 2 ? "#ff7a5c" : "#c9f7ff"; c.fillText("AIR", x + 2, y + 15); c.fillStyle = "#123040"; c.beginPath(); c.roundRect(x + 44, y, w, 18, 9); c.fill();
    if (r.air > 0.01) { const g = c.createLinearGradient(x + 44, 0, x + 44 + w, 0); g.addColorStop(0, low ? "#ff5a3c" : "#36b8e0"); g.addColorStop(1, low ? "#ffb08a" : "#b8fbff"); c.fillStyle = g; c.beginPath(); c.roundRect(x + 44, y, Math.max(10, w * r.air), 18, 9); c.fill(); } if (low) { c.textAlign = "center"; c.font = "900 24px Inter, sans-serif"; c.lineWidth = 6; c.strokeStyle = "rgba(20,4,2,.8)"; const s = r.air > 0 ? "FIND BUBBLES!" : "OUT OF AIR! FIND BUBBLES!"; c.globalAlpha = 0.65 + 0.35 * Math.sin(t * 9); c.strokeText(s, 640, 160); c.fillStyle = "#ffd3c4"; c.fillText(s, 640, 160); c.globalAlpha = 1; }
    if (this.teach > 0 && !this.radio) this.tip(c, this.env.tips()); else if (this.hatch === 0 && r.x > 7600 && r.x < 8600 && !this.radio) this.tip(c, `TURN BOTH VALVES: ${this.valves.filter((v) => v.on).length} OF 2`); this.phone(c, t);
  }
  tip(c, s) { c.font = "900 18px Inter, sans-serif"; const w = c.measureText(s).width + 44; c.fillStyle = "rgba(6,16,24,.82)"; c.beginPath(); c.roundRect(640 - w / 2, 628, w, 40, 12); c.fill(); c.fillStyle = "#ffe066"; c.textAlign = "center"; c.fillText(s, 640, 654); }
  phone(c, t) { // Socrates in his hospital bed, on the radio
    const q = this.radio; if (!q || q.t < 0) return; const k = clamp(q.t * 4, 0, 1) * clamp((q.voiced ? 9 : (q.len - q.t) * 4), 0, 1), x = 24, y = lerp(730, this.boss && this.boss.hp > 0 ? 452 : 534, 1 - (1 - k) ** 3), w = 216, h = 162; c.save(); c.fillStyle = "#1c1208"; c.beginPath(); c.roundRect(x - 7, y - 7, w + 14, h + 14, 12); c.fill(); c.strokeStyle = "#c9973a"; c.lineWidth = 3; c.stroke();
    const done = q.text.length * 0.05 + 0.3, talking = q.voiced ? this.env.talking() : q.t < done, m = talking ? [0, 1, 2, 1][Math.floor(t * 9.5) % 4] : t % 3.4 < 0.14 ? 3 : 0; if (ok(A.bed)) c.drawImage(A.bed, m * 480, 0, 480, 360, x, y, w, h);
    if (!q.voiced || this.env.captions()) { c.font = "800 19px Inter, sans-serif"; const lines = [""]; for (const word of q.text.split(" ")) { const n = `${lines[lines.length - 1]} ${word}`.trim(); if (c.measureText(n).width > 560) lines.push(word); else lines[lines.length - 1] = n; } const bh = 46 + lines.length * 25, by = y + h - bh + 7; c.fillStyle = "rgba(8,14,20,.88)"; c.beginPath(); c.roundRect(x + w + 18, by, 606, bh, 12); c.fill(); c.textAlign = "left"; c.fillStyle = "#ff8a5c"; c.font = "900 13px Inter, sans-serif"; c.fillText("SERGEANT SOCRATES, FROM THE INFIRMARY", x + w + 38, by + 24); c.fillStyle = "#f4f8fa"; c.font = "800 19px Inter, sans-serif"; lines.forEach((l, i) => c.fillText(l, x + w + 38, by + 50 + i * 25)); } c.restore();
  }
}
