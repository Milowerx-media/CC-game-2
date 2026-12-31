// SKYSCRAPER CLIMBS: halfway through some streets the road is buried and the only way on is up the outside of a burned-out tower.
// Ladders, broken ledges and balconies, while Caliban's crew throws furniture out of the windows. It is js/climb.js with another building.
//
// TOWERS says which streets have one, where, how tall (rows, a multiple of 3) and how busy. Every third row is a checkpoint.
// BIG things cost a heart and knock you down to the floor below. SMALL things only make you wobble. PRIZES (gold ring) are for catching.
import { sound } from "./audio.js?v=577";
import { A, Climb, FOES, ladder, ok, tube } from "./climb.js?v=577";

const W = 1280, H = 720, ROW = 196, X0 = 90, X1 = 1190; // the building goes from X0 to X1
let EASE = 0.8; // how hard Caliban's crew tries in this tower: 1 = the first version. Set per tower by `ease` in TOWERS, lower is easier.
const PACE = 1.22; // the whole climb runs this much faster than the street
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
// plan = what each stretch of three rows is made of: F the burned front, S scaffolding, B the split (hooks and rope bridges), X Syndicate fortress, M the market.
export const TOWERS = {
  0: { x: 10480, plan: "FSBX", stories: 24, wall: "wall1", ease: 0.74, busy: 1, name: "THE HOLLOW TOWER", crew: ["henchGrease", "henchFerret"] },
  2: { x: 10600, plan: "FBSXB", stories: 40, wall: "wall2", ease: 0.8, busy: 1.05, name: "HARBOR EXCHANGE", crew: ["henchMongrel", "henchMole"] },
  5: { x: 8900, plan: "SFXBX", stories: 40, wall: "wall1", ease: 0.85, busy: 1.03, name: "THE GRAND ELLAY HOTEL", crew: ["henchCricket", "henchToad"] },
  6: { x: 9900, plan: "FSBXFSBMXBSFXBSX", stories: 100, wall: "wall2", ease: 0.9, busy: 1.2, name: "MIDTOWN SPIRE", crew: ["henchLynx", "henchWolf"] }
};
for (const k in TOWERS) TOWERS[k].rows = TOWERS[k].plan.length * 3;
const WIN = { wall1: { x: [192, 340, 491, 640, 791, 942, 1089], top: 145, sill: 37, w: 64 }, wall2: { x: [173, 329, 483, 639, 793, 949, 1104], top: 156, sill: 40, w: 70 } };
// Sizes next to a hero who is about 130 tall: a couch seats three of him, a toaster fits in his hand.
const BIG = { couch: [262, 180], tv: [142, 161], bike: [206, 187], trike: [116, 108], chandelier: [150, 193], chair: [96, 141] };
const SMALL = { toaster: [44, 40], plates: [46, 30], book: [36, 38] };
const PRIZES = { cd: [44, 44], pad: [50, 40], mags: [44, 45], bottle: [17, 54] };
const SIZE = { ...BIG, ...SMALL, ...PRIZES, tire: [76, 94] };
const SHOUTS = ["HEADS UP!", "TRASH DAY!", "CATCH!", "MOVING OUT!", "SPRING CLEANING!", "GOING DOWN?", "OOPS!", "FREE COUCH!"];
FOES.hr0 = { sheet: "henchGrease", hp: 2, score: 250 }; FOES.hr1 = { sheet: "henchFerret", hp: 2, score: 250 };
FOES.hrg = { sheet: "henchFerret", hp: 3, score: 300, gun: 2.7 }; FOES.hrf = { sheet: "henchPigeon", hp: 2, score: 300, gun: 3.3, fly: true }; FOES.boss = { sheet: "henchBrute", hp: 46, score: 4000 };
const FOOT = 406; // the ladder on the street
const SPLIT = [500, 780]; // the hole down the middle of a split stretch

export function loadTowerArt() { if (A.hr_wreck) return; for (const n of ["wall1", "wall2", "couch", "tv", "tire", "chandelier", "chair", "toaster", "bike", "trike", "pad", "bottle", "plates", "book", "mags", "balcony", "wreck"]) { const i = (A[`hr_${n}`] = new Image()); i.src = `assets/tower/${n}.webp?v=577`; } }

const GY = 636, FAR = 300; // where the street's ground is on the screen; how far the first picture above the street fades into the sky
export class Highrise extends Climb {
  constructor(env) { super(env); loadTowerArt(); this.z = 1; this.intro = 0; this.view = null; this.street = null; this.calm = true; this.airJump = true; this.ladderSpeed = 390; this.x0 = 118; this.x1 = 1162; }

  // idx = the street (0 to 7), floor = which floor to start from
  reset(floor = 0, idx = this.idx || 0) {
    const T = (this.T = TOWERS[idx] || TOWERS[0]); if (this.idx !== idx) this.tiles = {}; this.idx = idx; this.floors = T.rows / 3; this.roof = -T.rows * ROW;
    EASE = T.ease; FOES.hrg.gun = 2.5 / EASE - 0.4; FOES.hrf.gun = 3 / EASE - 0.4;
    FOES.hr0.sheet = T.crew[0]; FOES.hr1.sheet = T.crew[1]; FOES.hrg.sheet = T.crew[1]; this.win = WIN[T.wall]; this.lay(idx);
    this.floor = clamp(floor, 0, this.floors); this.dist = this.floor; this.t = 0; this.done = false; this.outro = 0; this.won = false; this.boss = null;
    this.shots = []; this.barrels = []; this.puffs = []; this.flying = []; this.hooks = this.hookList.map(([x, y, L], i) => ({ x, y, L, i, amp: 0.62, ph: i % 2 ? Math.PI : 0, near: new Map(), cool: 0 })); this.hooks.forEach((h) => this.place(h)); this.planks = this.plankList.map(([x, y]) => ({ x, y, hit: 0, fall: 0, back: 0 })); this.wave = 9; this.items = []; this.slow = 0; this.blast = 0; this.rain = 5; this.roofOpen = false; this.cdOut = false; this.shoutAt = 0;
    const y0 = -this.floor * 3 * ROW; this.foes = this.crewList.filter((c) => c[1] >= this.floor * 3).map(([x, row, i]) => { const e = this.foe(i % 2 ? "hr1" : "hr0", x, -row * ROW - this.win.sill + 22, x, x, "window"); e.row = row; e.i = i; e.fire = 0.6 + rnd(i) * 1.2; return e; });
    for (const [k, x, row, a, b, job] of this.guards) if (row >= this.floor * 3) { const e = this.foe(k, x, -row * ROW - (FOES[k].fly ? 90 : 0), a, b, job || ""); e.row = row; this.foes.push(e); }
    const ry = this.roof; for (const [k, x, a, b, job] of [["hr0", 900, 760, 1060, "barrels"], ["hrg", 620, 480, 760], ["hr0", 420, 300, 560], ["hrg", 1000, 860, 1120]].slice(0, T.busy > 1.1 ? 4 : 3)) { const e = this.foe(k, x, ry, a, b, job); e.hp = 3; e.top = true; this.foes.push(e); }
    if (T.plan.length > 4) { const e = this.foe("boss", 760, ry, 240, 1040, "boss"); e.top = true; e.big = 1.05; e.hp = Math.round((T.plan.length > 9 ? 60 : 30) * EASE); e.max = e.hp; this.foes.push(e); } // the foreman runs the roof
    this.loot = this.lootList.filter((l) => l[2] <= y0).map(([kind, x, y]) => ({ kind, x, y }));
    this.riders = []; this.syncRiders(true); this.intro = 0; this.view = null; this.z = this.wide(); this.cam = this.aimCam();
    this.env.hooks.zone(this.floorName(this.floor)); this.env.hooks.progress(this.floor / this.floors);
  }
  floorName(i) { return i <= 0 ? this.T.name : i >= this.floors ? "THE ROOF" : (this.T.plan[i] === "M" ? "THE SKY MARKET, " : "") + `FLOOR ${Math.max(2, Math.round(i / this.floors * this.T.stories))}`; }

  // The way up. Rows go right, then left, then right. A ladder on every row, a balcony now and then, and a hole down the middle of the whole building.
  lay(idx) {
    const T = this.T, n = T.rows, plats = [], lads = [], steps = [], crew = [], loot = [], guards = [], hooks = [], planks = [], bags = [], R = (k) => rnd(k + idx * 57); this.market = null;
    for (let r = 0; r < n; r++) {
      const kind = T.plan[Math.floor(r / 3)], y = -r * ROW, right = r % 2 === 0, floor = r % 3 === 0, exit = right ? [864, 1012, 940][Math.floor(R(r) * 3)] : [267, 416, 340][Math.floor(R(r) * 3)], split = kind === "B" && !floor;
      if (r > 0) {
        let x = X0 + 14; const end = X1 - 14;
        if (split) { // two halves of a building. One row has a hook to swing on, the next a broken rope bridge.
          plats.push([x, SPLIT[0], y, "deck"], [SPLIT[1], end, y, "deck"]); if (r % 3 === 1) hooks.push([640, y - 2 * ROW + 34, 2 * ROW - 134]); else for (const px of [502, 548, 688, 734]) planks.push([px, y]);
        } else if (kind === "S" && !floor) { // scaffolding: short decks with gaps, and planks that give way
          for (const [a, b] of [[104, 330], [390, 610], [670, 890], [950, 1176]]) plats.push([a, b, y, "deck"]); for (const px of [338, 898]) planks.push([px, y]); if (r % 3 === 2) { plats.push([430, 570, y - 98, "deck"]); steps.push([500, y - 98, 1]); loot.push(["vial", 480, y - 98], ["vial", 524, y - 98]); }
        } else { // a hole through every floor: miss it and you go all the way down
          if (kind !== "M" && !(floor && n > 18 && r % 12 === 0)) { const g = 640, w = 104 + R(r * 7) * 34; plats.push([x, g - w / 2, y, "deck"]); x = g + w / 2; }
          plats.push([x, end, y, floor ? "slab" : "deck"]);
        }
      }
      lads.push(r ? [exit, y, y - ROW] : [FOOT, 0, -2 * ROW]); // always a ladder. The first one stands on the street, against the wreck
      if (kind !== "B" && kind !== "M" && kind !== "S" && r % 3 === 1) { const bx = right ? 300 : 980; steps.push([bx, y - 98]); plats.push([bx - 84, bx + 84, y - 98, "deck"]); loot.push(["vial", bx - 26, y - 98], ["vial", bx + 26, y - 98]); } // and a balcony for good jumpers
      if (kind === "M") { if (floor) this.market = [660, y]; if (r % 3 === 1) loot.push(["medkit", 200, y], ["rapid", 1080, y]); continue; }
      const winRow = r + 1 > n - 1 ? r : r + 1, nextSplit = T.plan[Math.floor(winRow / 3)] === "B" || T.plan[Math.floor(winRow / 3)] === "S";
      if (r >= 1 && kind !== "S") { const free = this.win.x.filter((x) => Math.abs(x - exit) > 120 && (!nextSplit || x < 470 || x > 810)), a = Math.floor(R(r * 13) * free.length); if (free.length) { crew.push([free[a], winRow, r * 2]); if (T.busy > 1.04 && r % 2) crew.push([free[(a + 3) % free.length], Math.min(n - 1, r + 1), r * 2 + 1]); } }
      if (r >= 2) { // the Syndicate lives here, and they are not happy to see you
        const put = (k, a, b, job) => guards.push([k, (a + b) / 2 + (R(r + a) - 0.5) * (b - a) * 0.5, r, a, b, job]), away = right ? [150, 440] : [830, 1130], mid = right ? [830, 1130] : [150, 440];
        if (kind === "X") { put(r % 3 ? "hrg" : "hr0", ...away, r % 3 === 1 ? "" : "barrels"); put(r % 2 ? "hr1" : "hrg", ...mid); if (r % 3 === 2) guards.push(["hrf", 640, r, 300, 980]); bags.push([right ? 470 : 800, y]); }
        else if (kind === "S") { put(r % 2 ? "hr0" : "hrg", ...(r % 2 ? [680, 880] : [400, 600])); if (r % 3 === 1) put("hr1", 960, 1130); }
        else if (kind === "B") { if (!floor) put(r % 3 === 1 ? "hrg" : "hr0", ...(right ? [830, 1130] : [150, 440])); if (r % 3 === 2) guards.push(["hrf", 640, r, 400, 880]); }
        else if (r % 2 || r > 10) put(r % 4 === 1 ? "hrg" : "hr0", ...away);
      }
      if (r % 2) loot.push(["vial", right ? 420 : 860, y], ["vial", right ? 460 : 820, y]); if (r % 6 === 4) loot.push(["medkit", right ? 1110 : 170, y]); if (r % 9 === 7) loot.push(["rapid", right ? 170 : 1110, y]);
    }
    plats.push([X0, X1, this.roof, "slab"]); this.plats = plats; this.ladders = lads; this.stepList = steps; this.crewList = crew; this.lootList = loot; this.guards = guards; this.hookList = hooks; this.plankList = planks; this.bags = bags;
    this.all = [...plats, ...lads.map(([x, , y]) => [x - 40, x + 40, y, "top"]), [0, W, 0, "slab"]];
  }
  floorsAt() { // only what is near the heroes, plus the loose planks that are still there
    if (this.nearAt !== this.t) { this.nearAt = this.t; const u = this.up(), y = u.length ? u[0].p.footY : 0; this.nearAll = this.all.filter((f) => Math.abs(f[2] - y) < 1300); }
    const out = this.nearAll.slice(); for (const k of this.planks) if (k.fall <= 0) out.push([k.x, k.x + 44, k.y, "plank", k]); return out;
  }
  spawn(r, i = 0) { this.setFeet(r, (this.floor % 2 ? 1060 : this.floor ? 190 : 330) + i * (this.floor ? 50 : -50), -this.floor * 3 * ROW); r.p.vx = r.p.vy = 0; r.p.facing = this.floor % 2 ? -1 : 1; r.lad = r.hook = r.grap = null; r.lines = r.lines ?? 2; r.wob = r.tum = 0; r.p.onLadder = r.p.crouching = false; }
  // The camera. It pulls back as you climb, so you see the city drop away on both sides (z = zoom).
  eye() { const u = this.up(); if (!u.length) return null; return Math.min(...u.map((r) => r.p.footY)) * 0.65 + Math.max(...u.map((r) => r.p.footY)) * 0.35; }
  wide() { const y = this.eye(); if (y === null) return this.z; const k = clamp((-y - 150) / 1100, 0, 1), touch = this.env.input && this.env.input() === "touch"; return 1 - (touch ? 0.08 : 0.2) * k * k * (3 - 2 * k); }
  aimCam() { const y = this.eye(); if (y === null) return this.cam || 0; return clamp(y - (470 / H) * (H / this.z), this.roof - 500, H - GY - H / this.z); }
  // Straight off the street, without a cut: same spot, same picture. view = how the street camera was standing.
  enter(view, feet) { this.view = view; this.intro = 1; this.riders.forEach((r, i) => { const f = feet[i]; if (f) { this.setFeet(r, clamp(f[0], 130, 1150), Math.min(0, f[1])); r.p.facing = 1; r.gate = true; } }); this.z = 1; this.cam = H - GY - H; }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    const { state, fx, hooks } = this.env; this.t += dt; this.syncRiders(); fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    if (this.done) { this.fly(dt); return; }
    dt *= PACE; for (const r of this.up()) { this.plunge(r); if (r.gate) { if (r.p.footY < -190) r.gate = false; else if (r.p.footX > FOOT + 6) { this.setFeet(r, FOOT + 6, r.p.footY); r.p.vx = Math.min(0, r.p.vx); } } } // the wreck stops you on the street side
    for (let left = dt; left > 0; left -= 1 / 120) this.step(Math.min(left, 1 / 120), inputs, left === dt);
    this.intro = Math.max(0, this.intro - dt / 0.9); this.z += (this.wide() - this.z) * Math.min(1, dt * 3.2);
    const lead = this.riders[0]; if (!this.floor && lead && lead.down <= 0 && lead.p.onGround && lead.p.footY > -4 && lead.p.footX < 124 && (inputs[0] || {}).left && this.env.hooks.back) { this.env.hooks.back(); return; } // changed your mind? walk back down the street
    const aim = this.aimCam(); this.cam += (aim - this.cam) * Math.min(1, dt * (Math.abs(aim - this.cam) > 330 ? 9 : 4.6)); this.dust(dt);
    for (const r of this.up()) for (let i = this.floor + 1; i <= this.floors; i++) if (r.p.onGround && r.p.footY <= -i * 3 * ROW + 2) this.reach(i);
    if (this.riders.length > 1) { const up = this.up(), hi = up.filter((r) => r.p.onGround).sort((a, b) => a.p.footY - b.p.footY)[0]; if (hi) for (const lo of up) if (lo.p.footY - hi.p.footY > 560) { this.setFeet(lo, hi.p.footX, hi.p.footY - 60); lo.p.vx = lo.p.vy = 0; lo.lad = null; lo.p.onLadder = false; lo.p.invulnTimer = 1.5; fx.addPopup(hi.p.footX, hi.p.footY - 150, "CATCH UP!", "#7eefff", 16); } }
    this.riders.forEach((r) => {
      if (r.down > 0) { r.down -= dt; const o = this.up()[0]; if (r.down <= 0 && o) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp / 2)); r.p.invulnTimer = 2.5; r.lad = null; this.setFeet(r, o.p.footX, o.p.footY - 60); hooks.hp(); } }
      else if (r.p.hp <= 0) { sound.playExplosion(true); fx.addShockwave(r.p.footX, r.p.footY - 50, 130, "#ff6b57"); r.down = 8; r.lad = null; r.p.onLadder = false; if (this.riders.length > 1) fx.addPopup(r.p.footX, r.p.footY - 90, "DOWN! BACK IN 8s IF SOMEBODY HOLDS ON", "#ff6b6b", 15); }
    });
    if (this.riders.length && this.riders.every((r) => r.down > 0)) { hooks.gameOver(); return; }
    if (this.floor === this.floors && !this.roofOpen && !this.foes.some((e) => e.top)) { this.roofOpen = true; sound.playVictory(); hooks.banner("ROOF CLEAR!", "GRAB THE ZIP LINE!", 2.6); }
    if (this.roofOpen && this.up().some((r) => r.p.footY <= this.roof + 4 && r.p.footX > 1090)) this.arrive();
  }
  step(dt, inputs, first) {
    this.moveHooks(dt); for (const h of this.hooks) for (const r of this.up()) this.watch(h, r, dt); this.movePlanks(dt);
    this.riders.forEach((r, i) => {
      let inp = inputs[i] || {}; if (inp.aim) inp = { ...inp, aim: { x: W / 2 + (inp.aim.x - W / 2) / this.z, y: inp.aim.y / this.z } }; r.wob = Math.max(0, (r.wob || 0) - dt); r.tum = Math.max(0, (r.tum || 0) - dt);
      if (r.wob > 0 || r.tum > 0) inp = {};
      const pull = Boolean(inp.dive) && !r.pulled; r.pulled = Boolean(inp.dive); if (pull && !r.grap) this.grapple(r); if (r.grap) { this.reel(r, dt); this.gun(r, inp); return; }
      this.move(r, first || !inp.super ? inp : { ...inp, super: false }, dt);
    });
    this.moveCrew(dt); this.moveItems(dt); this.moveBarrels(dt); if (this.barrels.length) this.barrels = this.barrels.filter((b) => b.y < this.cam + H + 160); this.moveShots(dt); this.pick();
  }
  // The grappling hook: two shots for the whole climb. It bites the highest ledge in reach, up to three rows up, and pulls you onto it. Works while you fall too.
  grapple(r) {
    const p = r.p, { fx } = this.env, x = p.footX, y = p.footY; if (r.hook || this.done) return;
    if (!(r.lines > 0)) { sound.playUiSelect(); fx.addPopup(x, y - 130, "NO HOOKS LEFT!", "#ff9f7a", 16); return; }
    let best = null, score = 1e9; for (const f of this.all) { const up = y - f[2]; if (f[3] === "top" || up < 120 || up > 3 * ROW + 40) continue; const tx = clamp(x, f[0] + 26, f[1] - 26), side = Math.abs(tx - x); if (side > 300) continue; const s = side * 2.2 - up; if (s < score) { score = s; best = [tx, f[2]]; } }
    if (!best) { fx.addPopup(x, y - 130, "NOTHING TO GRAB!", "#ffd166", 15); return; }
    r.lines--; r.lad = null; p.onLadder = false; r.grap = { x: best[0], y: best[1], t: 0, sx: x, sy: y }; p.facing = Math.sign(best[0] - x) || p.facing; r.yell = 0; r.air = false; sound.playDash(); this.buzz(r, 0.3, 0.4, 120);
  }
  reel(r, dt) {
    const p = r.p, g = r.grap, { fx } = this.env; g.t += dt; p.onGround = false; p.crouching = false; if (g.t < 0.13) { p.vy = Math.min(p.vy, 60); this.setFeet(r, p.footX, p.footY + p.vy * dt); g.sx = p.footX; g.sy = p.footY; return; } // the hook is on its way up
    if (!g.hit) { g.hit = true; sound.playLand(); fx.burstSparks(g.x, g.y, 9, "#ffd166"); }
    const d = Math.hypot(g.x - g.sx, g.y - 26 - g.sy), k = Math.min(1, (g.t - 0.13) / Math.max(0.16, d / 1650)), e = k * k * (3 - 2 * k); p.invulnTimer = Math.max(p.invulnTimer, 0.12); p.vx = 0; p.vy = -300; this.setFeet(r, lerp(g.sx, g.x, e), lerp(g.sy, g.y - 26, e));
    if (k >= 1) { r.grap = null; p.vy = 0; this.setFeet(r, g.x, g.y - 3); p.scaleX = 1.07; p.scaleY = 0.93; }
  }
  drawLines(c) {
    for (const r of this.riders) {
      const p = r.p, g = r.grap; if (r.down > 0) continue;
      if (g) { const k = Math.min(1, g.t / 0.13), hx = p.footX + p.facing * 14, hy = p.footY - 96, x = lerp(hx, g.x, k), y = lerp(hy, g.y, k); rope(c, hx, hy, x, y); claw(c, x, y, Math.atan2(y - hy, x - hx)); }
      if (r.lines === 2 && this.t < 9 && !this.riders.indexOf(r)) { const k = { touch: "DASH", xbox: "B", playstation: "○" }[this.env.input ? this.env.input() : ""] || "SHIFT"; c.font = "800 15px Inter, sans-serif"; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = "rgba(10,8,12,.85)"; const tx = Math.max(110, p.footX), t = `${k}: GRAPPLING HOOK (2)`; c.strokeText(t, tx, p.footY - 166); c.fillStyle = "#ffe3a0"; c.fillText(t, tx, p.footY - 166); }
      for (let i = 0; i < 2; i++) { c.save(); c.globalAlpha = i < r.lines ? 1 : 0.25; claw(c, p.footX - 11 + i * 22, p.footY - 142, -Math.PI / 2, 0.62); c.restore(); }
    }
  }
  // A long way down: he yells, and he lands hard.
  plunge(r) {
    const p = r.p, { fx } = this.env; if (p.onGround || r.lad || r.hook || p.vy < 0) { if (p.onGround && r.fell > 700) { fx.shake(16, 0.4); fx.burstDust(p.footX, p.footY, 24, "#cfc2b0"); fx.addShockwave(p.footX, p.footY - 6, 120, "#ffd166"); sound.playLand(); r.wob = 0.5; fx.addPopup(p.footX, p.footY - 130, `${Math.round(r.fell / ROW / 3 / this.floors * this.T.stories)} FLOORS! OUCH!`, "#ffd166", 20); } r.fell = 0; r.top = p.footY; return; }
    r.fell = p.footY - (r.top ?? p.footY); if (r.fell > 520 && !r.yell) { r.yell = this.t; fx.addPopup(p.footX, p.footY - 120, "WHOOOOAAA!", "#fff2c0", 22); this.env.hooks.quip("hurt"); } if (r.yell && this.t - r.yell > 3) r.yell = 0;
  }
  reach(i) {
    const { fx, hooks, onFloor } = this.env; this.floor = this.dist = i; hooks.progress(i / this.floors); hooks.zone(this.floorName(i)); sound.playCheckpoint(); hooks.banner("CHECKPOINT", this.floorName(i), 1.8); void fx;
    for (const r of this.riders) { if (r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); } hooks.hp(); if (onFloor) onFloor(i);
    if (i === this.floors) { this.items = this.items.filter((q) => PRIZES[q.k]); this.foes = this.foes.filter((e) => e.top); const B = this.foes.find((e) => e.big); if (B) hooks.banner("THE FOREMAN", "THIS IS HIS ROOF!", 2.4); }
  }

  // ---------------------------------------------------------------- the crew in the windows, and what they throw
  moveCrew(dt) {
    const windows = this.foes.filter((e) => e.job === "window"), rest = this.foes.filter((e) => e.job !== "window"), u = this.up();
    this.foes = rest; super.moveFoes(dt); this.moveBoss(dt); this.foes = this.foes.concat(windows.filter((e) => e.hp > 0)); if (!u.length) return;
    const lead = u.reduce((a, b) => (a.p.footY < b.p.footY ? a : b)), hy = lead.p.footY; // only the three closest windows above you are busy at once
    const near = windows.filter((e) => e.y < hy + 40 && hy - e.y < 640).sort((a, b) => b.y - a.y).slice(0, this.T.busy > 1.1 ? 3 : 2);
    for (const e of windows) {
      e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atk = Math.max(0, e.atk - dt); const busy = near.includes(e); e.out = clamp((e.out || 0) + (busy ? 7 : -4) * dt, 0, 1); e.dir = Math.sign(lead.p.footX - e.x) || 1;
      if (!busy) { e.hold = null; e.fire = Math.max(e.fire, 0.5); continue; }
      e.fire -= dt * this.T.busy * EASE;
      if (!e.hold && e.fire <= 0.6) { e.hold = this.choose(e); if (this.t > this.shoutAt && BIG[e.hold]) { this.shoutAt = this.t + 5; this.env.fx.addPopup(e.x, e.y - 130, SHOUTS[Math.floor(Math.random() * SHOUTS.length)], "#ffd166", 15); } }
      if (e.fire <= 0) { this.toss(e, e.hold, lead); e.hold = null; e.atk = 0.3; e.fire = 2.3 + Math.random() * 1.3; }
    }
    // And it rains furniture. The higher you are, the more of it. The red mark on the ledge says where.
    this.rain -= dt; if (this.rain <= 0 && this.floor < this.floors) {
      this.rain = (near.length ? 1.9 : 1.2) * (1.15 - 0.4 * this.floor / this.floors) * (0.7 + Math.random() * 0.6) / this.T.busy / EASE; const q = Math.random(), k = q < 0.14 ? this.prize() : q < 0.5 ? Object.keys(SMALL)[Math.floor(Math.random() * 3)] : q < 0.6 ? "tire" : Object.keys(BIG)[Math.floor(Math.random() * 6)];
      const x = clamp(lead.p.footX + (Math.random() < 0.45 ? (Math.random() - 0.5) * 160 : (Math.random() - 0.5) * 760), 150, 1130); this.items.push(this.item(k, x, Math.max(this.roof - 60, this.cam - 150), k === "tire" ? (Math.random() < 0.5 ? -300 : 300) : (Math.random() - 0.5) * 60, 420));
    }
  }
  // After a hit nothing can touch you for a bit longer than on the street, so one mistake doesn't turn into three.
  hurt(r, dir) { const hit = super.hurt(r, dir); if (hit) r.p.invulnTimer = Math.max(r.p.invulnTimer, 1.15 + 1.4 * (1 - EASE)); return hit; }
  // The foreman: huge, throws two barrels at a time, stamps when you are close. Jump over the shock.
  moveBoss(dt) {
    const e = this.foes.find((q) => q.big); if (!e || this.floor !== this.floors) return; const r = this.up().sort((a, b) => Math.abs(a.p.footX - e.x) - Math.abs(b.p.footX - e.x))[0]; if (!r) return; const { fx, state } = this.env;
    e.t += 0; e.dir = Math.sign(r.p.footX - e.x) || 1; e.walk = Math.abs(r.p.footX - e.x) > 150 && !(e.atk > 0); if (e.walk) e.x = clamp(e.x + e.dir * 74 * dt, 200, 1060); e.cd = (e.cd ?? 1.6) - dt;
    if (e.cd <= 0) { const near = Math.abs(r.p.footX - e.x) < 230; e.atk = 0.5; e.cd = (near ? 1.9 : 1.5) / EASE; if (near) { e.stamp = 0.42; } else { for (const v of [240, 400]) this.barrels.push({ x: e.x + e.dir * 60, y: e.y - 90, vx: e.dir * v, vy: -260 - v * 0.4, a: 0 }); sound.playPunchSwing(); } }
    if (e.stamp > 0 && (e.stamp -= dt) <= 0) { sound.playExplosion(false); fx.shake(16, 0.4); fx.addShockwave(e.x, e.y - 6, 250, "#ff9f2e"); fx.burstDust(e.x, e.y, 26, "#cfc2b0"); for (const q of this.up()) if (q.p.onGround && Math.abs(q.p.footX - e.x) < 250) this.hurt(q, Math.sign(q.p.footX - e.x) || 1); }
    for (const s of this.shots) if (s.good && s.life > 0 && Math.abs(s.x - e.x) < 62 && s.y > e.y - 215 && s.y < e.y) { this.hit(e, s.dmg, s.r); s.life = 0; }
    for (const q of this.up()) { const b = q.p.punchHitbox; if (b && !q.p.punchHitIds.has(e) && Math.abs(q.p.footX - e.x) < 130) { q.p.punchHitIds.add(e); this.hit(e, 3, q); state.hitstop = 0.03; } }
  }
  drawFoe(c, e, assets) {
    if (!e.big) return super.drawFoe(c, e, assets); const f = e.stamp > 0 || e.atk > 0.2 ? "atk1" : e.walk ? `run${Math.floor(this.t * 6) % 4}` : "run0"; c.save(); c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(e.x, e.y + 2, 80, 10, 0, 0, 7); c.fill(); c.translate(e.x, e.y); c.scale(e.dir, 1); assets.drawSpriteFrame(c, FOES.boss.sheet, f, 0, 0, { facing: 1, scale: e.big, tintAlpha: e.flash > 0 ? 0.6 : 0 }); c.restore();
    const w = 150, k = clamp(e.hp / e.max, 0, 1); c.fillStyle = "rgba(10,6,6,.8)"; c.fillRect(e.x - w / 2 - 3, e.y - 252, w + 6, 13); c.fillStyle = "#ff5c4d"; c.fillRect(e.x - w / 2, e.y - 249, w * k, 7);
  }
  // The market: a shop in the middle of the fortress. Press the use button at the counter.
  get prompt() { const r = this.up()[0]; return this.market && r && r.p.onGround && Math.abs(r.p.footX - this.market[0]) < 120 && Math.abs(r.p.footY - this.market[1]) < 8 ? "TRADE" : ""; }
  press() { if (this.prompt) this.env.hooks.trade(); }
  prize() { if (!this.cdOut && Math.random() < 0.4) { this.cdOut = true; return "cd"; } return ["pad", "mags", "bottle", "bottle"][Math.floor(Math.random() * 4)]; }
  choose() { const q = Math.random(); if (q < 0.2) return this.prize(); if (q < 0.38) return "tire"; if (q < 0.66) return Object.keys(SMALL)[Math.floor(Math.random() * 3)]; return Object.keys(BIG)[Math.floor(Math.random() * 6)]; }
  item(k, x, y, vx, vy) { return { k, x, y, vx, vy, a: (Math.random() - 0.5) * 0.5, va: (Math.random() - 0.5) * (BIG[k] ? 2.4 : 9), hp: BIG[k] ? 5 : k === "tire" ? 3 : 1, t: 0, hit: new Set() }; }
  toss(e, k, r) {
    const y = e.y - 78, dx = r.p.footX - e.x; sound.playPunchSwing();
    if (SMALL[k]) { const dy = Math.max(60, r.p.footY - 50 - y), t = clamp(Math.sqrt((2 * dy) / 2200) + 0.18, 0.4, 0.85); this.items.push(this.item(k, e.x, y, clamp((dx + r.p.vx * 0.3) / t, -760, 760), dy / t - 1100 * t)); }
    else if (k === "tire") { const q = this.item(k, e.x, y, (Math.sign(dx) || 1) * 360, -160); q.va = 0; this.items.push(q); }
    else if (PRIZES[k]) this.items.push(this.item(k, e.x, y, clamp(dx * 0.3, -80, 80), -160));
    else this.items.push(this.item(k, e.x, y, clamp(dx * 0.8, -260, 260), -300));
  }
  moveItems(dt) {
    const { fx, hooks } = this.env;
    for (const q of this.items) {
      const [w, h] = SIZE[q.k], prize = PRIZES[q.k], big = BIG[q.k]; q.t += dt; const oy = q.y;
      if (prize) { q.vy = Math.min(190, q.vy + 620 * dt); q.x += (q.vx + Math.sin(q.t * 2.6) * 46) * dt; q.a = Math.sin(q.t * 2.6) * 0.3; q.vx *= 1 - dt * 0.6; }
      else { q.vy = Math.min(big ? 1050 : 1200, q.vy + (big ? 2100 : 2200) * dt); q.x += q.vx * dt; q.a += q.va * dt; }
      q.y += q.vy * dt; q.x = clamp(q.x, 110, 1170);
      if (q.k === "tire") { // rolls along the ledges and drops off the ends
        q.a += (q.vx * dt) / 46; const b = q.y + 47, ob = oy + 47;
        for (const f of this.plats) if (q.x > f[0] - 8 && q.x < f[1] + 8 && ob <= f[2] + 3 && b >= f[2] && q.vy > 0) { if (q.vy > 300) { sound.playLand(); fx.burstDust(q.x, f[2], 5, "#cfc2b0"); q.vy *= -0.32; } else q.vy = 0; q.y = f[2] - 47; }
        if (q.x <= 118 || q.x >= 1162) { q.vx *= -1; q.x = clamp(q.x, 120, 1160); if (++q.turns > 0 || !(q.turns >= 0)) { q.turns = 1; } if (q.bounced) q.dead = true; q.bounced = true; }
      }
      if (q.y > 0 - h * 0.4) { q.dead = true; if (!prize) { sound.playLand(); } fx.burstDust(q.x, 0, 9, "#cfc2b0"); }
      if (q.y > this.cam + H + 260) { q.gone = true; continue; }
      for (const r of this.up()) {
        const p = r.p, hx = p.footX, hy = p.footY - p.h * 0.5; if (q.hit.has(r) || Math.abs(hx - q.x) > w * 0.36 + 18 || Math.abs(hy - q.y) > h * 0.34 + p.h * 0.42) continue;
        if (prize) { this.caught(q, r); break; }
        q.hit.add(r); const dir = Math.sign(hx - q.x) || 1;
        if (SMALL[q.k]) { q.dead = true; if (p.invulnTimer > 0 || r.wob > 0) continue; r.wob = 0.42; p.vx *= 0.2; sound.playPunchHit ? sound.playPunchHit() : sound.playLand(); this.buzz(r, 0.3, 0.3, 120); fx.addPopup(hx, hy - 70, "WHOA!", "#ffd166", 17); }
        else if (this.hurt(r, dir)) { if (q.k === "tire") q.dead = true; r.lad = null; p.onLadder = false; r.nolad = 0.7; r.drop = 0.22; r.tum = 0.42; p.onGround = false; p.vy = 160; p.vx = dir * 150; fx.shake(12, 0.3); sound.playCrateBreak(); fx.addPopup(hx, hy - 80, { couch: "COUCH'D!", tv: "BAD RECEPTION!", bike: "ROAD KILL!", trike: "TRICYCLED!", chandelier: "LIGHTS OUT!", chair: "HAVE A SEAT!", tire: "FLAT!" }[q.k], "#ff8f6b", 20); }
      }
      for (const s of this.shots) if (s.good && s.life > 0 && !prize && !q.dead && Math.abs(s.x - q.x) < w * 0.42 + 8 && Math.abs(s.y - q.y) < h * 0.42 + 8) { s.life = 0; q.hp -= s.dmg; q.flash = 0.08; fx.burstSparks(s.x, s.y, 4, "#fff2c0"); if (big) q.vy -= 60; if (q.hp <= 0) { q.dead = true; hooks.points(big ? 150 : 75, q.x, q.y - 20); if (s.r) s.r.p.addSuper(5); } else sound.playMagicHit(); }
      q.flash = Math.max(0, (q.flash || 0) - dt);
      if (q.dead && !prize) { fx.burstDebris(q.x, q.y, big ? 18 : 9, { couch: ["#a33228", "#d9c7a0", "#6b2018"], tv: ["#7a4a28", "#5d6a6a", "#222"], tire: ["#222", "#555"], plates: ["#f2ead8", "#cfc4a8"], chandelier: ["#c79a3c", "#e8f2ff"], toaster: ["#c8ccd0", "#8a8f96"] }[q.k] || ["#8a5a34", "#c9a06a", "#5a3a22"]); if (q.y < -h) sound.playCrateBreak(); }
    }
    this.items = this.items.filter((q) => !q.dead && !q.gone);
  }
  caught(q, r) {
    const { fx, hooks } = this.env, p = r.p; q.gone = true; q.hit.add(r); fx.addShockwave(q.x, q.y, 70, "#ffd166"); fx.burstSparks(q.x, q.y, 14, "#ffe89a"); this.buzz(r, 0.2, 0.3, 90);
    if (q.k === "cd") { hooks.cd(q.x, q.y - 30); return; }
    sound.playPowerup();
    if (q.k === "bottle") { p.hp = Math.min(p.maxHp, p.hp + 1); hooks.hp(); fx.addPopup(q.x, q.y - 40, "COLD SODA! +1 HEALTH", "#67e878", 18); }
    else if (q.k === "pad") { p.rapidTimer = 12; hooks.hp(); fx.addPopup(q.x, q.y - 40, "CHEAT CODE! TRIPLE BLASTER", "#7df9ff", 18); }
    else { p.addSuper(35); hooks.hp(); fx.addPopup(q.x, q.y - 40, "LIGHT READING! +SUPER", "#ff9ff0", 18); }
    hooks.points(500, q.x, q.y - 10);
  }
  superMove(r) { const full = r.p.superCharge >= r.p.maxSuper; super.superMove(r); if (full) { for (const q of this.items) if (!PRIZES[q.k]) { this.env.fx.burstDebris(q.x, q.y, 12); q.dead = true; } this.items = this.items.filter((q) => !q.dead); } }

  // Down the zip line to the far side. arrive() is also what developer mode calls to finish.
  arrive() {
    if (this.done) return; this.done = true; this.outro = 0; this.shots = []; this.foes = []; this.barrels = []; this.items = []; this.floor = this.floors; this.env.hooks.progress(1); this.env.hooks.topped(); sound.playDash();
    for (const r of this.riders) { r.lad = null; r.p.onLadder = false; r.p.hp = Math.max(1, r.p.hp); r.down = 0; r.p.crouching = false; r.p.facing = 1; }
  }
  zip(k) { return [lerp(1090, 2300, k), this.roof - 168 + k * 820]; } // the cable
  fly(dt) {
    this.outro += dt; this.dust(dt); this.riders.forEach((r, i) => { const k = Math.max(0, this.outro - 0.25 - i * 0.28), [x, y] = this.zip(k * k * 0.2); this.setFeet(r, x, y + 112); r.p.vx = 300; r.p.vy = 0; r.p.onGround = false; });
    this.cam += (this.roof - 440 - this.cam) * Math.min(1, dt * 3); if (this.outro > 2.2 && !this.won) { this.won = true; this.env.hooks.climbed(); }
  }
  devNextSection() { if (this.floor >= this.floors) { this.arrive(); return; } this.reach(this.floor + 1); this.riders.forEach((r, i) => this.spawn(r, i)); this.cam = this.aimCam(); this.foes = this.foes.filter((e) => e.job !== "window" || e.y < -this.floor * 3 * ROW); }

  // ---------------------------------------------------------------- drawing
  tile(i, scale) {
    const key = `${i}|${scale}`; if (this.tiles[key]) return this.tiles[key]; if (!ok(A[`hr_${this.T.wall}`]) || !ok(A.hr_balcony) || !ok(A.hr_wreck)) return null;
    for (const k in this.tiles) if (!k.endsWith(`|${scale}`)) delete this.tiles[k];
    const c = document.createElement("canvas"), y0 = 90 - (i + 1) * 720; c.width = W * scale; c.height = 720 * scale; const g = c.getContext("2d"); g.scale(scale, scale); g.translate(0, -y0); this.still(g, y0, y0 + 720); for (const q in this.tiles) if (Math.abs(parseInt(q) - i) > 2) delete this.tiles[q]; return (this.tiles[key] = c);
  }
  still(c, vy, vb) {
    const vis = (a, b) => b > vy - 160 && a < vb + 160, wall = A[`hr_${this.T.wall}`], th = 3 * ROW, warm = this.T.wall === "wall1";
    this.T.plan.split("").forEach((kind, i) => {
      const y = -i * th; if (!vis(y - th, y)) return; const put = () => c.drawImage(wall, X0, y - th, X1 - X0, th + 0.7);
      if (kind === "B") { c.save(); c.beginPath(); for (const [a, s] of [[SPLIT[0] - 8, 1], [SPLIT[1] + 8, -1]]) { const out = s > 0 ? X0 : X1; c.moveTo(out, y - th); for (let q = 0; q <= 14; q++) c.lineTo(a + s * (rnd(q + i * 9 + a) - 0.3) * 34 * (q % 14 ? 1 : 0), y - th + (th * q) / 14); c.lineTo(out, y + 1); c.closePath(); } c.clip(); put(); c.restore();
        c.strokeStyle = "#8a4a2c"; c.lineWidth = 3; for (let q = 0; q < 12; q++) for (const [a, s] of [[SPLIT[0], 1], [SPLIT[1], -1]]) { const yy = y - th + 30 + q * 46; c.beginPath(); c.moveTo(a - s * 10, yy); c.quadraticCurveTo(a + s * 14, yy - 4, a + s * (18 + rnd(q + a) * 18), yy + 16); c.stroke(); } for (const [a, s] of [[SPLIT[0], -1], [SPLIT[1], 1]]) { const g = c.createLinearGradient(a, 0, a + s * 70, 0); g.addColorStop(0, "rgba(10,6,8,.6)"); g.addColorStop(1, "rgba(10,6,8,0)"); c.fillStyle = g; c.fillRect(Math.min(a, a + s * 70), y - th, 70, th); } }
      else { put(); if (kind === "S") { c.fillStyle = "rgba(14,10,12,.42)"; c.fillRect(X0, y - th, X1 - X0, th); for (const x of [112, 326, 394, 606, 674, 886, 954, 1168]) tube(c, x, y, x, y - th, 9, 1); for (let q = 0; q < 3; q++) for (const [a, b] of [[112, 326], [394, 606], [674, 886], [954, 1168]]) tube(c, (q + a) % 2 ? a : b, y - q * ROW, (q + a) % 2 ? b : a, y - (q + 1) * ROW, 6, 1); }
        if (kind === "X") { c.fillStyle = "rgba(60,6,10,.2)"; c.fillRect(X0, y - th, X1 - X0, th); for (const [x, q] of [[266, 0.12], [640, 0.42], [1014, 0.12]]) banner(c, x, y - th + th * q); for (let x = X0 + 20; x < X1 - 10; x += 150) { tube(c, x, y - th + 34, x + 16, y - th + 4, 5, 1); } }
        if (kind === "M") { const g = c.createLinearGradient(0, y - ROW, 0, y); g.addColorStop(0, "rgba(255,170,70,.05)"); g.addColorStop(1, "rgba(255,170,70,.32)"); c.fillStyle = g; c.fillRect(X0, y - ROW * 1.6, X1 - X0, ROW * 1.6); } }
    });
    for (const [x, s] of [[X0, 1], [X1, -1]]) if (vis(this.roof, 0)) { const g = c.createLinearGradient(x, 0, x + s * 46, 0); g.addColorStop(0, "rgba(10,8,14,.62)"); g.addColorStop(1, "rgba(10,8,14,0)"); c.fillStyle = g; c.fillRect(Math.min(x, x + s * 46), this.roof, 46, -this.roof); }
    if (vis(-160, 0)) { const g = c.createLinearGradient(0, -150, 0, 0); g.addColorStop(0, "rgba(12,9,10,0)"); g.addColorStop(1, "rgba(12,9,10,.62)"); c.fillStyle = g; c.fillRect(X0, -150, X1 - X0, 150); c.fillStyle = "rgba(10,8,10,.4)"; c.beginPath(); c.ellipse(W / 2, 3, 590, 12, 0, 0, 7); c.fill(); }
    for (const [a, b, y, k] of this.plats) if (vis(y - 20, y + 60) && y !== this.roof && !this.stepList.some((s) => s[1] === y)) ledge(c, a, b, y, k === "slab", warm);
    for (const [x, y, plain] of this.stepList) if (plain) { if (vis(y - 10, y + 40)) { ledge(c, x - 70, x + 70, y, false, true); tube(c, x - 60, y + 14, x - 60, y + 98, 7, 1); tube(c, x + 60, y + 14, x + 60, y + 98, 7, 1); } } else if (vis(y - 70, y + 70)) c.drawImage(A.hr_balcony, x - 92, y - 62, 184, 128);
    for (const [x, a, b] of this.ladders) if (vis(b - 50, a)) { c.fillStyle = "rgba(8,5,4,.5)"; c.fillRect(x - 32, b - 44, 64, a - b + 44); ladder(c, x, a, b); c.strokeStyle = "rgba(255,208,110,.85)"; c.lineWidth = 2.5; for (const q of [x - 21, x + 21]) { c.beginPath(); c.moveTo(q, a); c.lineTo(q, b - 45); c.stroke(); } }
    for (const [x, y] of this.bags) if (vis(y - 60, y)) sandbags(c, x, y);
    this.T.plan.split("").forEach((kind, i) => { if (kind !== "B") return; const y = -(i * 3 + 2) * ROW; if (vis(y - 80, y + 60)) for (const s of [0, 1]) { c.strokeStyle = "#a9875a"; c.lineWidth = 5; const a = s ? SPLIT[1] : SPLIT[0], b = s ? 690 : 590; c.beginPath(); c.moveTo(a, y - 52); c.quadraticCurveTo((a + b) / 2, y - 30, b, y - 34); c.moveTo(a, y + 12); c.quadraticCurveTo((a + b) / 2, y + 22, b, y + 12); c.stroke(); c.lineWidth = 2.5; for (let q = 0; q < 4; q++) { const x = lerp(a, b, q / 4); c.beginPath(); c.moveTo(x, y - 48 + q * 4); c.lineTo(x, y + 14); c.stroke(); } c.beginPath(); c.moveTo(b, y + 12); c.quadraticCurveTo(b + (s ? -8 : 8), y + 50, b + (s ? 4 : -4), y + 78); c.stroke(); } });
    if (this.market && vis(this.market[1] - 200, this.market[1])) stall(c, ...this.market);
    for (let i = 1; i < this.floors; i++) { const y = -i * 3 * ROW; if (vis(y, y + 60)) plate(c, i % 2 ? 1100 : 180, y + 17, this.floorName(i)); }
    if (vis(this.roof - 360, this.roof + 70)) { const y = this.roof; if (ok(A.hr_tank)) { const g = c.createLinearGradient(180, 0, 384, 0); g.addColorStop(0, "#6f6257"); g.addColorStop(0.4, "#a89888"); g.addColorStop(1, "#4c423b"); c.fillStyle = g; c.strokeStyle = "#2c2420"; c.lineWidth = 2; c.beginPath(); c.moveTo(180, y - 296); c.lineTo(274, y - 350); c.lineTo(290, y - 350); c.lineTo(384, y - 296); c.closePath(); c.fill(); c.stroke(); c.drawImage(A.hr_tank, 150, y - 300, 250, 302); } ledge(c, X0 - 14, X1 + 14, y, true, warm); tube(c, 1086, y + 4, 1086, y - 190, 12); tube(c, 1050, y, 1086, y - 150, 7, 1); for (let x = X0; x < 1040; x += 74) { tube(c, x, y, x, y - 40, 5, 1); if (rnd(x) > 0.25) tube(c, x, y - 38, x + 74, y - 38 + (rnd(x) - 0.5) * 12, 5, 1); } }
  }
  render(ctx, time, drawFX) {
    const cs = ctx.canvas.width / W, { fx, assets } = this.env, t = this.t; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save();
    if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / 0.3); ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
    if (!A.hr_tank) { A.hr_tank = new Image(); A.hr_tank.onload = () => { this.tiles = {}; }; A.hr_tank.src = "assets/sky/watertank.webp?v=577"; }
    const z = this.z, VH = H / z, vy = Math.round(this.cam * cs * z) / (cs * z), vis = (a, b) => b > vy - 60 && a < vy + VH + 60, p = (f) => (vy + 1200) * f; ctx.fillStyle = "#6b3a34"; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (ok(A.sky)) ctx.drawImage(A.sky, 0, 0, 1024, 576, -20, -60, W + 40, 900); if (ok(A.far)) ctx.drawImage(A.far, 300, 0, 1024, 576, -20, 30 - p(0.06), W + 40, 720); if (ok(A.mid)) ctx.drawImage(A.mid, 300, 0, 1024, 576, -20, 130 - p(0.13), W + 40, 760); if (ok(A.roofs)) ctx.drawImage(A.roofs, 100, 0, 1024, 576, -20, 330 - p(0.3), W + 40, 760);
    this.clouds(ctx, vy, t, false);
    const e = this.intro * this.intro * (3 - 2 * this.intro), V = this.view; if (e > 0 && V) { ctx.translate(V.tx * e, V.ty * e); const q = lerp(1, V.zoom, e); ctx.scale(q, q); ctx.translate(-V.ox * e, 0); }
    ctx.translate((W / 2) * (1 - z), 0); ctx.scale(z, z); ctx.translate(0, -vy);
    if (vy + VH > -GY - FAR) { if (!this.street) this.street = this.env.street(); const s = this.street; if (s) { ctx.drawImage(s.top, -W, -GY - FAR, W * 3, FAR + 1); ctx.drawImage(s.pic, -W, -GY, W * 3, H); } }
    const rows = Math.ceil((-this.roof + 700) / 720) + 1; for (let i = 1; i < rows; i++) { const y0 = 90 - (i + 1) * 720; if (y0 + 720 > vy - 20 && y0 < vy + VH + 20) { const c = this.tile(i, cs > 1.2 ? 1.5 : 1); if (c) ctx.drawImage(c, 0, y0, W, 720.5); } }
    if (vis(this.roof - 200, this.roof + 700)) { const [ax, ay] = [1086, this.roof - 186], [bx, by] = this.zip(1); ctx.strokeStyle = "#241d1a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = "#a99b8c"; ctx.lineWidth = 1.6; ctx.stroke(); if (this.roofOpen && !this.done) { const b = Math.sin(t * 6) * 8; ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#241d1a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1130, this.roof - 100 + b); ctx.lineTo(1100, this.roof - 140 + b); ctx.lineTo(1160, this.roof - 140 + b); ctx.closePath(); ctx.stroke(); ctx.fill(); } }
    for (const k of this.planks) { const q = k.fall, y = k.y + (q > 0 ? q * q * 900 : 0), sh = k.hit > 0 ? Math.sin(t * 60) * 2.5 : 0; if (q > 1.2 || !vis(y, y)) continue; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k.back * 2); ctx.translate(k.x + 22 + sh, y); ctx.rotate(q * 2 * (k.x % 4 ? 1 : -1)); ctx.fillStyle = "#6f4a28"; ctx.fillRect(-22, 0, 44, 14); ctx.fillStyle = "#c99a62"; ctx.fillRect(-22, 0, 44, 5); ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 1.5; ctx.strokeRect(-22, 0, 44, 14); ctx.restore(); }
    this.drawHooks(ctx, vis);
    if (this.market && vis(this.market[1] - 200, this.market[1])) this.drawKeeper(ctx, t);
    for (const e of this.foes) if (e.job === "window" && e.out > 0.02 && vis(e.y - 170, e.y + 40)) this.drawWindow(ctx, e, assets);
    for (const g of this.loot) if (vis(g.y - 80, g.y)) this.drawLoot(ctx, g, t);
    for (const q of this.items) if (BIG[q.k]) this.drawShadow(ctx, q);
    for (const b of this.barrels) if (ok(A.barrel)) { ctx.save(); ctx.translate(b.x, b.y - 19); ctx.rotate(b.a); ctx.drawImage(A.barrel, -14, -21, 28, 42); ctx.restore(); }
    for (const e of this.foes) if (e.job !== "window" && vis(e.y - 130, e.y)) this.drawFoe(ctx, e, assets);
    for (const q of this.flying) { ctx.save(); ctx.translate(q.x, q.y - 55); ctx.rotate(q.a); ctx.translate(0, 55); assets.drawSpriteFrame(ctx, FOES[q.kind].sheet, "run2", 0, 0, { facing: q.dir, scale: 0.5, bare: true }); ctx.restore(); }
    this.riders.forEach((r) => {
      if (r.down > 0) return; const lean = r.tum > 0 ? Math.sin(r.tum * 20) * 0.35 : r.wob > 0 ? Math.sin(r.wob * 34) * 0.16 : 0, q = r.p;
      if (lean) { ctx.save(); ctx.translate(q.footX, q.footY - 45); ctx.rotate(lean); ctx.translate(-q.footX, 45 - q.footY); } this.drawHero(ctx, r, time); if (lean) ctx.restore();
      if (r.wob > 0) for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; star(ctx, q.footX + Math.cos(a) * 34, q.footY - 116 + Math.sin(a) * 9, 7); }
      if (this.done) { const [zx, zy] = this.zip(Math.max(0, this.outro - 0.25 - this.riders.indexOf(r) * 0.28) ** 2 * 0.2); ctx.strokeStyle = "#e2a52a"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(zx, zy - 14); ctx.lineTo(zx, zy + 22); ctx.moveTo(zx - 20, zy + 22); ctx.lineTo(zx + 20, zy + 22); ctx.stroke(); }
    });
    this.drawLines(ctx); for (const q of this.items) this.drawItem(ctx, q, t);
    this.drawShots(ctx); drawFX(ctx, fx); ctx.restore(); this.clouds(ctx, vy, t, true); if (this.env.front) this.env.front(ctx, time, (vy + GY) * 1.35, V ? V.ox * e : 0);
    if (this.done) { const k = clamp((this.outro - 1.7) / 0.45, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); } }
  }
  // Clouds sliding past: behind the building, and a few thin ones in front. Only once you are up high.
  clouds(c, vy, t, front) {
    const up = clamp((-vy - (front ? 1900 : 1250)) / 900, 0, 1); if (up <= 0) return; const names = ["cloud_warm", "cloud_wisp", "cloud_lavender"], mod = (v, m) => ((v % m) + m) % m;
    for (const n of names) if (!A[n]) { A[n] = new Image(); A[n].src = `assets/sky/${n}.webp?v=577`; }
    c.save(); for (let i = 0; i < (front ? 3 : 8); i++) { const im = A[names[i % 3]]; if (!ok(im)) continue; const w = front ? 760 : 380 + (i % 4) * 110, h = w * 0.36, x = mod(i * 463 + t * (front ? 34 : 9 + (i % 3) * 5), W + w * 2) - w * 1.5, y = mod(i * (front ? 733 : 271) - vy * (front ? 1.25 : 0.42), front ? 2200 : 1300) - 300; c.globalAlpha = up * (front ? 0.2 : 0.6); c.drawImage(im, x, y, w, h); } c.restore();
  }
  drawHooks(c, vis) { for (const h of this.hooks) { const me = this.up().find((r) => Math.abs(r.p.footY - (h.y + h.L + 100)) < 260); this.riders[0].p; if (!vis(h.y, h.y + h.L + 60)) continue; rope(c, h.x, h.y, h.tx, h.ty - 20); const mine = this.held(h), live = me && !mine && this.coming(h, me); if (live || mine) { const g = c.createRadialGradient(h.tx, h.ty, 4, h.tx, h.ty, 62); g.addColorStop(0, "rgba(255,225,90,.75)"); g.addColorStop(1, "rgba(255,200,40,0)"); c.fillStyle = g; c.fillRect(h.tx - 62, h.ty - 62, 124, 124); } c.save(); c.translate(h.tx, h.ty); c.rotate(-h.a); c.fillStyle = "#6b4526"; c.fillRect(-26, -6, 52, 12); c.fillStyle = live || mine ? "#ffd166" : "#a9753f"; c.fillRect(-26, -6, 52, 5); c.strokeStyle = "#c9a56a"; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -4); c.lineTo(0, -26); c.lineTo(20, -4); c.stroke(); c.restore(); } }
  drawKeeper(c, t) {
    const [x, y] = this.market; if (!A.hr_keeper) { A.hr_keeper = new Image(); A.hr_keeper.src = "assets/npc_mouse.png?v=577"; } const im = A.hr_keeper; if (ok(im)) { const h = 92, w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, x - w / 2, y - 60 - h + 34 + Math.sin(t * 2) * 2, w, h); } counter(c, x, y);
    const r = this.up()[0]; if (this.prompt && r) { const b = Math.sin(t * 5) * 4; plate(c, x, y - 190 + b, "E / Y: TRADE WITH PIP"); }
  }
  drawWindow(c, e, assets) {
    const w = this.win, ly = -e.row * ROW, hw = w.w / 2; c.save(); c.beginPath(); c.rect(e.x - hw - (e.atk > 0 ? 26 : 0), ly - w.top - 6, w.w + (e.atk > 0 ? 52 : 0), w.top - w.sill + 6); c.clip();
    c.translate(e.x, e.y + (1 - e.out) * 100); c.scale(e.dir, 1); assets.drawSpriteFrame(c, FOES[e.kind].sheet, e.atk > 0 ? "atk1" : e.hold ? "run1" : "run0", 0, 0, { facing: 1, scale: 0.5, tintAlpha: e.flash > 0 ? 0.8 : 0 }); c.restore();
    if (e.hold) { const k = clamp(1 - e.fire / 0.6, 0, 1), sh = Math.sin(this.t * 44) * 2 * k; this.pic(c, e.hold, e.x + e.dir * 6 + sh, ly - w.sill - 34 - k * 26, 0, 0.55 + 0.45 * k); }
  }
  // Where a big one will come down: a shadow on every ledge under it, darker the closer it is.
  drawShadow(c, q) { for (const f of this.plats) { const d = f[2] - q.y; if (d < 10 || d > 900 || q.x < f[0] || q.x > f[1]) continue; const k = 1 - d / 900, w = SIZE[q.k][0] * (0.3 + 0.32 * k); c.fillStyle = `rgba(${d < 640 ? "150,20,10" : "10,6,4"},${0.25 + 0.5 * k})`; c.beginPath(); c.ellipse(q.x + (q.vx * d) / 520, f[2] + 1, w, 7, 0, 0, 7); c.fill(); } }
  pic(c, k, x, y, a = 0, s = 1) { const im = k === "cd" ? (this.env.assets.items || {}).cd_the_distance || this.cdPic() : A[`hr_${k}`]; if (!ok(im)) return; const [w, h] = SIZE[k]; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
  drawItem(c, q, t) {
    if (PRIZES[q.k]) { const g = c.createRadialGradient(q.x, q.y, 6, q.x, q.y, 58); g.addColorStop(0, "rgba(255,225,120,.75)"); g.addColorStop(1, "rgba(255,200,60,0)"); c.fillStyle = g; c.fillRect(q.x - 58, q.y - 58, 116, 116); c.strokeStyle = "#ffd166"; c.lineWidth = 3; c.setLineDash([9, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(q.x, q.y, 43, 0, 7); c.stroke(); c.setLineDash([]); }
    this.pic(c, q.k, q.x, q.y, q.a); if (q.flash > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.6; this.pic(c, q.k, q.x, q.y, q.a); c.restore(); }
  }
}

function claw(c, x, y, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.scale(s, s); c.lineCap = "round"; for (const [w, col] of [[8, "#20160f"], [4.5, "#d8dde2"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -8); for (const q of [-1, 1]) { c.moveTo(0, -8); c.quadraticCurveTo(q * 15, -10, q * 14, 7); } c.moveTo(0, -8); c.lineTo(0, -14); c.stroke(); } c.restore(); }
function rope(c, x0, y0, x1, y1) { c.lineCap = "round"; c.strokeStyle = "#4a3420"; c.lineWidth = 9; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = "#c9a56a"; c.lineWidth = 6; c.setLineDash([9, 4]); c.stroke(); c.setLineDash([]); }
function banner(c, x, y) { c.fillStyle = "#1a1012"; c.fillRect(x - 44, y - 6, 88, 9); const g = c.createLinearGradient(x - 36, 0, x + 36, 0); g.addColorStop(0, "#6d1016"); g.addColorStop(0.5, "#b3202a"); g.addColorStop(1, "#5a0d12"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 36, y); c.lineTo(x + 36, y); c.lineTo(x + 36, y + 128); c.lineTo(x + 18, y + 112); c.lineTo(x, y + 134); c.lineTo(x - 16, y + 114); c.lineTo(x - 36, y + 130); c.closePath(); c.fill(); c.strokeStyle = "#ffb347"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y + 52, 21, 0, 7); c.stroke(); c.fillStyle = "#ffb347"; c.beginPath(); c.moveTo(x - 13, y + 40); c.lineTo(x - 15, y + 60); c.lineTo(x, y + 68); c.lineTo(x + 15, y + 60); c.lineTo(x + 13, y + 40); c.lineTo(x + 5, y + 48); c.lineTo(x - 5, y + 48); c.closePath(); c.fill(); c.fillStyle = "#5a0d12"; c.fillRect(x - 9, y + 53, 6, 4); c.fillRect(x + 3, y + 53, 6, 4); }
function sandbags(c, x, y) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const bx = x - 50 + i * 30 + r * 15, by = y - 13 - r * 14, g = c.createLinearGradient(0, by - 8, 0, by + 9); g.addColorStop(0, "#b9a27a"); g.addColorStop(1, "#5d4c36"); c.fillStyle = g; c.strokeStyle = "#2a2016"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(bx, by + 5, 17, 9, 0, 0, 7); c.fill(); c.stroke(); } }
function stall(c, x, y) { for (const q of [-150, 150]) tube(c, x + q, y, x + q, y - 168, 9); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#e9dcc0" : "#2f8f7a"; c.beginPath(); c.moveTo(x - 160 + i * 32, y - 176); c.lineTo(x - 128 + i * 32, y - 176); c.lineTo(x - 122 + i * 31, y - 132); c.quadraticCurveTo(x - 140 + i * 31, y - 120, x - 155 + i * 31, y - 132); c.fill(); } c.fillStyle = "rgba(20,12,8,.5)"; c.fillRect(x - 145, y - 122, 290, 122); plate(c, x, y - 190, "THE SKY MARKET"); for (let i = 0; i < 7; i++) { c.fillStyle = ["#ffd166", "#ff8a5c", "#7eefff"][i % 3]; c.beginPath(); c.arc(x - 138 + i * 46, y - 112 + Math.sin(i * 2) * 5, 5, 0, 7); c.fill(); } }
function counter(c, x, y) { const g = c.createLinearGradient(0, y - 62, 0, y); g.addColorStop(0, "#b98a55"); g.addColorStop(0.16, "#8a5c33"); g.addColorStop(1, "#3f2715"); c.fillStyle = g; c.fillRect(x - 128, y - 60, 256, 60); c.strokeStyle = "#20130a"; c.lineWidth = 3; c.strokeRect(x - 128, y - 60, 256, 60); for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - 128 + i * 43, y - 48); c.lineTo(x - 128 + i * 43, y); c.stroke(); } }
function star(c, x, y, r) { c.fillStyle = "#ffe066"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function ledge(c, a, b, y, thick, warm) {
  const h = thick ? 30 : 17, [hi, mid, lo] = warm ? ["#cdb99a", "#8f7a62", "#3b2f27"] : ["#c3cfd6", "#74838d", "#2b343b"]; c.fillStyle = "rgba(0,0,0,.42)"; c.fillRect(a + 4, y + h, b - a - 8, thick ? 22 : 13);
  c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); const rag = (x, s) => { for (let i = 0; i <= 3; i++) c.lineTo(x + s * rnd(i + x) * 13, y + (h * i) / 3); }; if (b < 1170) rag(b, -1); for (let x = b - 30; x > a + 20; x -= 46) c.lineTo(x, y + h + (rnd(x + y) - 0.4) * 6); if (a > 110) { for (let i = 3; i >= 0; i--) c.lineTo(a + rnd(i + a) * 13, y + (h * i) / 3); } else c.lineTo(a, y + h); c.closePath();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hi); g.addColorStop(0.22, hi); g.addColorStop(0.3, mid); g.addColorStop(1, lo); c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(20,14,12,.75)"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "rgba(25,18,14,.45)"; c.lineWidth = 1.4; for (let x = a + 40; x < b - 20; x += 88) { c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + (rnd(x) - 0.5) * 10, y + h); c.stroke(); }
  c.strokeStyle = "#8a4a2c"; c.lineWidth = 3; for (const [x, s] of [[b, 1], [a, -1]]) if (x > 110 && x < 1170) for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(x - s * 4, y + 5 + i * 7); c.quadraticCurveTo(x + s * 12, y + 4 + i * 7, x + s * (19 + i * 5), y + 14 + i * 9); c.stroke(); } // bent rebar at the broken ends
}
function plate(c, x, y, text) { c.font = "900 14px Inter, sans-serif"; const w = c.measureText(text).width + 26; c.fillStyle = "#1d1814"; c.fillRect(x - w / 2 - 2, y - 13, w + 4, 27); c.fillStyle = "#d9a441"; c.fillRect(x - w / 2, y - 11, w, 23); c.fillStyle = "#2a1c0c"; c.textAlign = "center"; c.fillText(text, x, y + 6); }

// ---------------------------------------------------------------- out on the street: the wreck across the road
const HALF = 230; // how far from the middle of the wreck you are stopped
export function clearRoad(level, idx) { // called once when a street is built
  const T = TOWERS[idx]; if (!T || level.isSky) return; loadTowerArt(); level.deadEnd = { x: T.x, idx }; const near = (o, m) => Math.abs((o.x || 0) + (o.w || 0) / 2 - T.x) < m;
  for (const k of ["crates", "explosiveBarrels", "destructibles", "safes", "hazards", "pickups", "ramps"]) if (level[k]) level[k] = level[k].filter((o) => !near(o, HALF + 130));
  if (level.enemySpawns) level.enemySpawns = level.enemySpawns.filter((o) => !near(o, 520)); if (level.platforms) level.platforms = level.platforms.filter((o, i) => i === 0 || o.type === "street" || o.w > 3000 || !(o.x + o.w > T.x - 560 && o.x < T.x + 560));
}
// Nobody gets through. Returns true when a hero walks into it from the left.
export function holdRoad(level, heroes, foes) {
  const d = level.deadEnd; if (!d) return false; let hit = false;
  if (!d.swept) { d.swept = true; for (const k of level.pickups || []) if (Math.abs(k.x - d.x) < HALF + 40) k.x = d.x - HALF - 150; } // nothing to grab ends up under the wreck
  for (const p of heroes) { if (!p || Math.abs(p.footX - d.x) >= HALF) continue; const s = p.footX < d.x + HALF * 0.4 ? -1 : 1; p.x = d.x + s * HALF - p.w / 2; if (p.vx * s < 0) p.vx = 0; if (s < 0) hit = true; }
  for (const e of foes) { const cx = e.x + (e.w || 0) / 2; if (Math.abs(cx - d.x) < HALF - 20) { const s = cx < d.x ? -1 : 1; e.x = d.x + s * (HALF - 20) - (e.w || 0) / 2; if (e.vx * s < 0) e.vx *= -1; } }
  return hit;
}
// The skyscraper itself stands across the road, so you can see where you are going. It is the very same picture the climb uses.
const feet = {};
export function drawTowerFoot(c, level, ground, scale = 1) {
  const d = level.deadEnd; if (!d) return; let q = feet[d.idx];
  if (!q) { q = feet[d.idx] = Object.create(Highrise.prototype); q.tiles = {}; q.T = TOWERS[d.idx]; q.floors = q.T.rows / 3; q.roof = -q.T.rows * ROW; q.win = WIN[q.T.wall]; q.lay(d.idx); }
  for (const i of [1, 0]) { const pic = q.tile(i, scale > 1.2 ? 1.5 : 1); if (pic) c.drawImage(pic, d.x - W / 2, ground + 90 - (i + 1) * 720, W, 720.5); }
}
export function drawDeadEnd(c, level, ground, time) {
  const d = level.deadEnd; if (!d || !ok(A.hr_wreck)) return; const im = A.hr_wreck, put = (x, w, h, f) => { c.save(); c.translate(x, ground + 14); c.scale(f, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); };
  put(d.x + 60, 250, 205, -1); put(d.x - 70, 230, 190, 1); put(d.x + 175, 210, 170, 1); put(d.x - 150, 170, 118, -1); put(d.x + 5, 170, 120, 1); put(d.x + 245, 130, 92, -1);
  const x = d.x - HALF - 4; ladder(c, x, ground, ground - 2 * ROW); const y = ground - 262 + Math.sin(time * 4) * 5; c.save(); c.translate(x + 128, y); plate(c, 0, 0, "ROAD CLOSED: GO UP"); c.fillStyle = "#ffd166"; c.strokeStyle = "#241d1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -62); c.lineTo(26, -30); c.lineTo(10, -30); c.lineTo(10, -18); c.lineTo(-10, -18); c.lineTo(-10, -30); c.lineTo(-26, -30); c.closePath(); c.stroke(); c.fill(); c.restore();
}
