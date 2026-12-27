// SKYSCRAPER CLIMBS: halfway through some streets the road is buried and the only way on is up the outside of a burned-out tower.
// Ladders, broken ledges and balconies, while Caliban's crew throws furniture out of the windows. It is js/climb.js with another building.
//
// TOWERS says which streets have one, where, how tall (rows, a multiple of 3) and how busy. Every third row is a floor: solid, and a checkpoint.
// BIG things cost a heart and knock you down to the floor below. SMALL things only make you wobble. PRIZES (gold ring) are for catching.
import { sound } from "./audio.js?v=542";
import { A, Climb, FOES, ladder, ok, tube } from "./climb.js?v=542";

const W = 1280, H = 720, ROW = 196, X0 = 90, X1 = 1190; // the building goes from X0 to X1
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
export const TOWERS = {
  0: { x: 10480, rows: 9, wall: "wall1", busy: 1, name: "THE HOLLOW TOWER", crew: ["henchGrease", "henchFerret"] },
  2: { x: 10600, rows: 12, wall: "wall2", busy: 1.05, name: "HARBOR EXCHANGE", crew: ["henchMongrel", "henchMole"] },
  5: { x: 8900, rows: 12, wall: "wall1", busy: 1.12, name: "THE GRAND ELLAY HOTEL", crew: ["henchCricket", "henchToad"] },
  6: { x: 9900, rows: 15, wall: "wall2", busy: 1.2, name: "MIDTOWN SPIRE", crew: ["henchLynx", "henchWolf"] }
};
const WIN = { wall1: { x: [192, 340, 491, 640, 791, 942, 1089], top: 145, sill: 37, w: 64 }, wall2: { x: [173, 329, 483, 639, 793, 949, 1104], top: 156, sill: 40, w: 70 } };
const BIG = { couch: [176, 121], tv: [106, 120], bike: [150, 136], trike: [122, 114], chandelier: [98, 126], chair: [68, 100] };
const SMALL = { toaster: [62, 56], plates: [58, 38], book: [48, 50] };
const PRIZES = { cd: [50, 50], pad: [62, 50], mags: [54, 55], bottle: [22, 70] };
const SIZE = { ...BIG, ...SMALL, ...PRIZES, tire: [58, 72] };
const SHOUTS = ["HEADS UP!", "TRASH DAY!", "CATCH!", "MOVING OUT!", "SPRING CLEANING!", "GOING DOWN?", "OOPS!", "FREE COUCH!"];
FOES.hr0 = { sheet: "henchGrease", hp: 2, score: 250 }; FOES.hr1 = { sheet: "henchFerret", hp: 2, score: 250 };

export function loadTowerArt() { if (A.hr_wreck) return; for (const n of ["wall1", "wall2", "couch", "tv", "tire", "chandelier", "chair", "toaster", "bike", "trike", "pad", "bottle", "plates", "book", "mags", "balcony", "wreck"]) { const i = (A[`hr_${n}`] = new Image()); i.src = `assets/tower/${n}.webp?v=542`; } }

export class Highrise extends Climb {
  constructor(env) { super(env); loadTowerArt(); this.calm = true; this.x0 = 118; this.x1 = 1162; }

  // idx = the street (0 to 7), floor = which floor to start from
  reset(floor = 0, idx = this.idx || 0) {
    const T = (this.T = TOWERS[idx] || TOWERS[0]); if (this.idx !== idx) this.tiles = {}; this.idx = idx; this.floors = T.rows / 3; this.roof = -T.rows * ROW;
    FOES.hr0.sheet = T.crew[0]; FOES.hr1.sheet = T.crew[1]; this.win = WIN[T.wall]; this.lay(idx);
    this.floor = clamp(floor, 0, this.floors); this.dist = this.floor; this.t = 0; this.done = false; this.outro = 0; this.won = false; this.boss = null;
    this.shots = []; this.barrels = []; this.puffs = []; this.flying = []; this.hooks = []; this.planks = []; this.items = []; this.slow = 0; this.blast = 0; this.rain = 5; this.roofOpen = false; this.cdOut = false; this.shoutAt = 0;
    const y0 = -this.floor * 3 * ROW; this.foes = this.crewList.filter((c) => c[1] >= this.floor * 3).map(([x, row, i]) => { const e = this.foe(i % 2 ? "hr1" : "hr0", x, -row * ROW - this.win.sill + 22, x, x, "window"); e.row = row; e.i = i; e.fire = 0.6 + rnd(i) * 1.2; return e; });
    const ry = this.roof; for (const [k, x, a, b, job] of [["hr0", 900, 760, 1060, "barrels"], ["hr1", 620, 480, 760], ["hr0", 420, 300, 560], ["hr1", 1000, 860, 1120]].slice(0, T.busy > 1.1 ? 4 : 3)) { const e = this.foe(k, x, ry, a, b, job); e.hp = 3; e.top = true; this.foes.push(e); }
    this.loot = this.lootList.filter((l) => l[2] <= y0).map(([kind, x, y]) => ({ kind, x, y }));
    this.riders = []; this.syncRiders(true); this.cam = this.aimCam();
    this.env.hooks.zone(this.floorName(this.floor)); this.env.hooks.progress(this.floor / this.floors);
  }
  floorName(i) { return i <= 0 ? this.T.name : i >= this.floors ? "THE ROOF" : `FLOOR ${i * 12 - 3}`; }

  // The way up. Rows go right, then left, then right. Ladders and balcony steps take turns; the ledges in between are broken.
  lay(idx) {
    const n = this.T.rows, plats = [], lads = [], steps = [], crew = [], loot = [], R = (k) => rnd(k + idx * 57); let from = 200;
    for (let r = 0; r < n; r++) {
      const y = -r * ROW, right = r % 2 === 0, floor = r % 3 === 0, exit = right ? [864, 1012, 940][Math.floor(R(r) * 3)] : [267, 416, 340][Math.floor(R(r) * 3)];
      if (r > 0) { // the ledge you walk along, with holes to jump
        let x = X0 + 14; const end = X1 - 14;
        if (!floor) for (const g of r > 7 && R(r * 3) > 0.45 ? [510, 740] : [560 + R(r * 5) * 130]) { const w = 92 + R(r * 7 + g) * 22; plats.push([x, g - w / 2, y, "deck"]); x = g + w / 2; }
        plats.push([x, end, y, floor ? "slab" : "deck"]);
      }
      if (r % 3 === 1 || (r % 3 === 2 && R(r * 11) > 0.6)) { const s = right ? 1 : -1; steps.push([exit, y - 98]); plats.push([exit - 84, exit + 84, y - 98, "deck"]); from = exit; void s; } // a balcony halfway: two jumps
      else { lads.push([exit, y, y - ROW]); from = exit; }
      if (r >= 1) { const free = this.win.x.map((x, i) => [x, i]).filter(([x]) => Math.abs(x - exit) > 120); const a = Math.floor(R(r * 13) * free.length); crew.push([free[a][0], r + 1 > n - 1 ? r : r + 1, r * 2]); if (this.T.busy > 1.04 && r % 2) crew.push([free[(a + 3) % free.length][0], Math.min(n - 1, r + 1), r * 2 + 1]); }
      if (r % 2) loot.push(["vial", right ? 420 : 860, y], ["vial", right ? 460 : 820, y]); if (r % 6 === 4) loot.push(["medkit", right ? 1110 : 170, y]);
    }
    plats.push([X0, X1, this.roof, "slab"]); this.plats = plats; this.ladders = lads; this.stepList = steps; this.crewList = crew; this.lootList = loot; void from;
    this.all = [...plats, ...lads.map(([x, , y]) => [x - 40, x + 40, y, "top"]), [0, W, 0, "slab"]];
  }
  floorsAt() { return this.all; }
  spawn(r, i = 0) { this.setFeet(r, (this.floor % 2 ? 1060 : 190) + i * 50, -this.floor * 3 * ROW); r.p.vx = r.p.vy = 0; r.p.facing = this.floor % 2 ? -1 : 1; r.lad = r.hook = null; r.wob = r.tum = 0; r.p.onLadder = r.p.crouching = false; }
  aimCam() { const u = this.up(); if (!u.length) return this.cam || 0; const y = Math.min(...u.map((r) => r.p.footY)) * 0.65 + Math.max(...u.map((r) => r.p.footY)) * 0.35; return clamp(y - 470, this.roof - 500, 90 - H); }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    const { state, fx, hooks } = this.env; this.t += dt; this.syncRiders(); fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    if (this.done) { this.fly(dt); return; }
    for (let left = dt; left > 0; left -= 1 / 120) this.step(Math.min(left, 1 / 120), inputs, left === dt);
    const aim = this.aimCam(); this.cam += (aim - this.cam) * Math.min(1, dt * (Math.abs(aim - this.cam) > 330 ? 9 : 4.6)); this.dust(dt);
    for (const r of this.up()) for (let i = this.floor + 1; i <= this.floors; i++) if (r.p.onGround && r.p.footY <= -i * 3 * ROW + 2) this.reach(i);
    if (this.riders.length > 1) { const [a, b] = this.riders; if (a.down <= 0 && b.down <= 0) for (const [lo, hi] of [[a, b], [b, a]]) if (lo.p.footY - hi.p.footY > 560 && hi.p.onGround) { this.setFeet(lo, hi.p.footX, hi.p.footY - 60); lo.p.vx = lo.p.vy = 0; lo.lad = null; lo.p.onLadder = false; lo.p.invulnTimer = 1.5; fx.addPopup(hi.p.footX, hi.p.footY - 150, "CATCH UP!", "#7eefff", 16); } }
    this.riders.forEach((r) => {
      if (r.down > 0) { r.down -= dt; const o = this.up()[0]; if (r.down <= 0 && o) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp / 2)); r.p.invulnTimer = 2.5; r.lad = null; this.setFeet(r, o.p.footX, o.p.footY - 60); hooks.hp(); } }
      else if (r.p.hp <= 0) { sound.playExplosion(true); fx.addShockwave(r.p.footX, r.p.footY - 50, 130, "#ff6b57"); r.down = 8; r.lad = null; r.p.onLadder = false; if (this.riders.length > 1) fx.addPopup(r.p.footX, r.p.footY - 90, "DOWN! BACK IN 8s IF YOUR PARTNER HOLDS ON", "#ff6b6b", 15); }
    });
    if (this.riders.length && this.riders.every((r) => r.down > 0)) { hooks.gameOver(); return; }
    if (this.floor === this.floors && !this.roofOpen && !this.foes.some((e) => e.top)) { this.roofOpen = true; sound.playVictory(); hooks.banner("ROOF CLEAR!", "GRAB THE ZIP LINE!", 2.6); }
    if (this.roofOpen && this.up().some((r) => r.p.footY <= this.roof + 4 && r.p.footX > 1090)) this.arrive();
  }
  step(dt, inputs, first) {
    this.riders.forEach((r, i) => {
      let inp = inputs[i] || {}; r.wob = Math.max(0, (r.wob || 0) - dt); r.tum = Math.max(0, (r.tum || 0) - dt);
      if (r.wob > 0 || r.tum > 0) inp = {};
      this.move(r, first || !inp.super ? inp : { ...inp, super: false }, dt);
    });
    this.moveCrew(dt); this.moveItems(dt); this.moveBarrels(dt); this.moveShots(dt); this.pick();
  }
  reach(i) {
    const { fx, hooks, onFloor } = this.env; this.floor = this.dist = i; hooks.progress(i / this.floors); hooks.zone(this.floorName(i)); sound.playCheckpoint(); hooks.banner("CHECKPOINT", this.floorName(i), 1.8); void fx;
    for (const r of this.riders) if (r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); hooks.hp(); if (onFloor) onFloor(i);
    if (i === this.floors) { this.items = this.items.filter((q) => PRIZES[q.k]); this.foes = this.foes.filter((e) => e.top); }
  }

  // ---------------------------------------------------------------- the crew in the windows, and what they throw
  moveCrew(dt) {
    const windows = this.foes.filter((e) => e.job === "window"), rest = this.foes.filter((e) => e.job !== "window"), u = this.up();
    this.foes = rest; if (this.floor === this.floors) super.moveFoes(dt); this.foes = this.foes.concat(windows.filter((e) => e.hp > 0)); if (!u.length) return;
    const lead = u.reduce((a, b) => (a.p.footY < b.p.footY ? a : b)), hy = lead.p.footY; // only the three closest windows above you are busy at once
    const near = windows.filter((e) => e.y < hy + 40 && hy - e.y < 640).sort((a, b) => b.y - a.y).slice(0, this.T.busy > 1.1 ? 3 : 2);
    for (const e of windows) {
      e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atk = Math.max(0, e.atk - dt); const busy = near.includes(e); e.out = clamp((e.out || 0) + (busy ? 4 : -3) * dt, 0, 1); e.dir = Math.sign(lead.p.footX - e.x) || 1;
      if (!busy) { e.hold = null; e.fire = Math.max(e.fire, 0.5); continue; }
      e.fire -= dt * this.T.busy;
      if (!e.hold && e.fire <= 0.95) { e.hold = this.choose(e); if (this.t > this.shoutAt && BIG[e.hold]) { this.shoutAt = this.t + 5; this.env.fx.addPopup(e.x, e.y - 130, SHOUTS[Math.floor(Math.random() * SHOUTS.length)], "#ffd166", 15); } }
      if (e.fire <= 0) { this.toss(e, e.hold, lead); e.hold = null; e.atk = 0.3; e.fire = 3.7 + Math.random() * 1.8; }
    }
    // Nobody left at the windows? There is always something loose up there.
    this.rain -= dt; if (this.rain <= 0 && this.floor < this.floors) { this.rain = near.length ? 7 : 3.4; const x = clamp(lead.p.footX + (Math.random() - 0.5) * 380, 170, 1110); this.items.push(this.item(Math.random() < 0.3 ? this.prize() : Object.keys(BIG)[Math.floor(Math.random() * 6)], x, Math.max(this.roof - 60, this.cam - 110), 0, 60)); }
  }
  prize() { if (!this.cdOut && Math.random() < 0.4) { this.cdOut = true; return "cd"; } return ["pad", "mags", "bottle", "bottle"][Math.floor(Math.random() * 4)]; }
  choose() { const q = Math.random(); if (q < 0.2) return this.prize(); if (q < 0.38) return "tire"; if (q < 0.66) return Object.keys(SMALL)[Math.floor(Math.random() * 3)]; return Object.keys(BIG)[Math.floor(Math.random() * 6)]; }
  item(k, x, y, vx, vy) { return { k, x, y, vx, vy, a: (Math.random() - 0.5) * 0.5, va: (Math.random() - 0.5) * (BIG[k] ? 2.4 : 9), hp: BIG[k] ? 5 : k === "tire" ? 3 : 1, t: 0, hit: new Set() }; }
  toss(e, k, r) {
    const y = e.y - 78, dx = r.p.footX - e.x; sound.playPunchSwing();
    if (SMALL[k]) { const dy = Math.max(60, r.p.footY - 50 - y), t = clamp(Math.sqrt((2 * dy) / 1100) + 0.3, 0.6, 1.3); this.items.push(this.item(k, e.x, y, clamp((dx + r.p.vx * 0.4) / t, -430, 430), dy / t - 550 * t)); }
    else if (k === "tire") { const q = this.item(k, e.x, y, (Math.sign(dx) || 1) * 175, -120); q.va = 0; this.items.push(q); }
    else if (PRIZES[k]) this.items.push(this.item(k, e.x, y, clamp(dx * 0.3, -80, 80), -160));
    else this.items.push(this.item(k, e.x, y, clamp(dx * 0.45, -130, 130), -210));
  }
  moveItems(dt) {
    const { fx, hooks } = this.env;
    for (const q of this.items) {
      const [w, h] = SIZE[q.k], prize = PRIZES[q.k], big = BIG[q.k]; q.t += dt; const oy = q.y;
      if (prize) { q.vy = Math.min(105, q.vy + 420 * dt); q.x += (q.vx + Math.sin(q.t * 2.6) * 46) * dt; q.a = Math.sin(q.t * 2.6) * 0.3; q.vx *= 1 - dt * 0.6; }
      else { q.vy = Math.min(big ? 500 : 640, q.vy + (big ? 820 : 1100) * dt); q.x += q.vx * dt; q.a += q.va * dt; }
      q.y += q.vy * dt; q.x = clamp(q.x, 110, 1170);
      if (q.k === "tire") { // rolls along the ledges and drops off the ends
        q.a += (q.vx * dt) / 34; const b = q.y + 36, ob = oy + 36;
        for (const f of this.plats) if (q.x > f[0] - 8 && q.x < f[1] + 8 && ob <= f[2] + 3 && b >= f[2] && q.vy > 0) { if (q.vy > 300) { sound.playLand(); fx.burstDust(q.x, f[2], 5, "#cfc2b0"); q.vy *= -0.32; } else q.vy = 0; q.y = f[2] - 36; }
        if (q.x <= 118 || q.x >= 1162) { q.vx *= -1; q.x = clamp(q.x, 120, 1160); if (++q.turns > 0 || !(q.turns >= 0)) { q.turns = 1; } if (q.bounced) q.dead = true; q.bounced = true; }
      }
      if (q.y > 0 - h * 0.4) { q.dead = true; if (!prize) { sound.playLand(); } fx.burstDust(q.x, 0, 9, "#cfc2b0"); }
      if (q.y > this.cam + H + 260) { q.gone = true; continue; }
      for (const r of this.up()) {
        const p = r.p, hx = p.footX, hy = p.footY - p.h * 0.5; if (q.hit.has(r) || Math.abs(hx - q.x) > w * 0.36 + 18 || Math.abs(hy - q.y) > h * 0.34 + p.h * 0.42) continue;
        if (prize) { this.caught(q, r); break; }
        q.hit.add(r); const dir = Math.sign(hx - q.x) || 1;
        if (SMALL[q.k]) { q.dead = true; if (p.invulnTimer > 0 || r.wob > 0) continue; r.wob = 0.42; p.vx *= 0.2; sound.playPunchHit ? sound.playPunchHit() : sound.playLand(); this.buzz(r, 0.3, 0.3, 120); fx.addPopup(hx, hy - 70, "WHOA!", "#ffd166", 17); }
        else if (this.hurt(r, dir)) { if (q.k === "tire") q.dead = true; r.lad = null; p.onLadder = false; r.nolad = 0.7; r.drop = 0.6; r.tum = 0.62; p.onGround = false; p.vy = 160; p.vx = dir * 150; fx.shake(12, 0.3); sound.playCrateBreak(); fx.addPopup(hx, hy - 80, { couch: "COUCH'D!", tv: "BAD RECEPTION!", bike: "ROAD KILL!", trike: "TRICYCLED!", chandelier: "LIGHTS OUT!", chair: "HAVE A SEAT!", tire: "FLAT!" }[q.k], "#ff8f6b", 20); }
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
    const c = document.createElement("canvas"), y0 = 90 - (i + 1) * 720; c.width = W * scale; c.height = 720 * scale; const g = c.getContext("2d"); g.scale(scale, scale); g.translate(0, -y0); this.still(g, y0, y0 + 720); return (this.tiles[key] = c);
  }
  still(c, vy, vb) {
    const vis = (a, b) => b > vy - 160 && a < vb + 160, wall = A[`hr_${this.T.wall}`], th = 3 * ROW, warm = this.T.wall === "wall1";
    for (let y = 0; y > this.roof; y -= th) if (vis(y - th, y)) c.drawImage(wall, X0, y - th, X1 - X0, th + 0.7);
    for (const [x, s] of [[X0, 1], [X1, -1]]) if (vis(this.roof, 0)) { const g = c.createLinearGradient(x, 0, x + s * 46, 0); g.addColorStop(0, "rgba(10,8,14,.62)"); g.addColorStop(1, "rgba(10,8,14,0)"); c.fillStyle = g; c.fillRect(Math.min(x, x + s * 46), this.roof, 46, -this.roof); }
    if (vis(-40, 90)) { c.fillStyle = "#4a4038"; c.fillRect(0, 0, W, 100); const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, "#8d7d6c"); g.addColorStop(0.12, "#5c5047"); g.addColorStop(1, "#2a2420"); c.fillStyle = g; c.fillRect(0, 0, W, 100); c.drawImage(A.hr_wreck, 1010, -400, 330, 410); c.save(); c.scale(-1, 1); c.drawImage(A.hr_wreck, -110, -170, 190, 180); c.restore(); }
    for (const [a, b, y, k] of this.plats) if (vis(y - 20, y + 60) && y !== this.roof && !this.stepList.some((s) => s[1] === y)) ledge(c, a, b, y, k === "slab", warm);
    for (const [x, y] of this.stepList) if (vis(y - 70, y + 70)) c.drawImage(A.hr_balcony, x - 92, y - 62, 184, 128);
    for (const [x, a, b] of this.ladders) if (vis(b - 50, a)) { c.fillStyle = "rgba(8,5,4,.5)"; c.fillRect(x - 32, b - 44, 64, a - b + 44); ladder(c, x, a, b); c.strokeStyle = "rgba(255,208,110,.85)"; c.lineWidth = 2.5; for (const q of [x - 21, x + 21]) { c.beginPath(); c.moveTo(q, a); c.lineTo(q, b - 45); c.stroke(); } }
    for (let i = 1; i < this.floors; i++) { const y = -i * 3 * ROW; if (vis(y, y + 60)) plate(c, i % 2 ? 1100 : 180, y + 17, this.floorName(i)); }
    if (vis(this.roof - 330, this.roof + 70)) { const y = this.roof; if (ok(A.hr_tank)) c.drawImage(A.hr_tank, 150, y - 300, 250, 302); ledge(c, X0 - 14, X1 + 14, y, true, warm); tube(c, 1086, y + 4, 1086, y - 190, 12); tube(c, 1050, y, 1086, y - 150, 7, 1); for (let x = X0; x < 1040; x += 74) { tube(c, x, y, x, y - 40, 5, 1); if (rnd(x) > 0.25) tube(c, x, y - 38, x + 74, y - 38 + (rnd(x) - 0.5) * 12, 5, 1); } }
  }
  render(ctx, time, drawFX) {
    const cs = ctx.canvas.width / W, { fx, assets } = this.env, t = this.t; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save();
    if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / 0.3); ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
    if (!A.hr_tank) { A.hr_tank = new Image(); A.hr_tank.onload = () => { this.tiles = {}; }; A.hr_tank.src = "assets/sky/watertank.webp?v=542"; }
    const vy = Math.round(this.cam * cs) / cs, vis = (a, b) => b > vy - 60 && a < vy + H + 60, p = (f) => (vy + 1200) * f; ctx.fillStyle = "#6b3a34"; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (ok(A.sky)) ctx.drawImage(A.sky, 0, 0, 1024, 576, -20, -60, W + 40, 900); if (ok(A.far)) ctx.drawImage(A.far, 300, 0, 1024, 576, -20, 30 - p(0.06), W + 40, 720); if (ok(A.mid)) ctx.drawImage(A.mid, 300, 0, 1024, 576, -20, 130 - p(0.13), W + 40, 760); if (ok(A.roofs)) ctx.drawImage(A.roofs, 100, 0, 1024, 576, -20, 330 - p(0.3), W + 40, 760);
    ctx.translate(0, -vy);
    const rows = Math.ceil((-this.roof + 700) / 720) + 1; for (let i = 0; i < rows; i++) { const y0 = 90 - (i + 1) * 720; if (y0 + 720 > vy - 20 && y0 < vy + H + 20) { const c = this.tile(i, cs > 1.2 ? 1.5 : 1); if (c) ctx.drawImage(c, 0, y0, W, 720.5); } }
    if (vis(this.roof - 200, this.roof + 700)) { const [ax, ay] = [1086, this.roof - 186], [bx, by] = this.zip(1); ctx.strokeStyle = "#241d1a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = "#a99b8c"; ctx.lineWidth = 1.6; ctx.stroke(); if (this.roofOpen && !this.done) { const b = Math.sin(t * 6) * 8; ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#241d1a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1130, this.roof - 100 + b); ctx.lineTo(1100, this.roof - 140 + b); ctx.lineTo(1160, this.roof - 140 + b); ctx.closePath(); ctx.stroke(); ctx.fill(); } }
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
    for (const q of this.items) this.drawItem(ctx, q, t);
    this.drawShots(ctx); drawFX(ctx, fx); ctx.restore();
    if (this.done) { const k = clamp((this.outro - 1.7) / 0.45, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); } }
  }
  drawWindow(c, e, assets) {
    const w = this.win, ly = -e.row * ROW, hw = w.w / 2; c.save(); c.beginPath(); c.rect(e.x - hw - (e.atk > 0 ? 26 : 0), ly - w.top - 6, w.w + (e.atk > 0 ? 52 : 0), w.top - w.sill + 6); c.clip();
    c.translate(e.x, e.y + (1 - e.out) * 100); c.scale(e.dir, 1); assets.drawSpriteFrame(c, FOES[e.kind].sheet, e.atk > 0 ? "atk1" : e.hold ? "run1" : "run0", 0, 0, { facing: 1, scale: 0.5, tintAlpha: e.flash > 0 ? 0.8 : 0 }); c.restore();
    if (e.hold) { const k = clamp(1 - (e.fire - 0) / 0.95, 0, 1), sh = Math.sin(this.t * 44) * 2 * k; this.pic(c, e.hold, e.x + e.dir * 6 + sh, ly - w.sill - 34 - k * 26, 0, 0.55 + 0.45 * k); }
  }
  // Where a big one will come down: a shadow on every ledge under it, darker the closer it is.
  drawShadow(c, q) { for (const f of this.plats) { const d = f[2] - q.y; if (d < 10 || d > 620 || q.x < f[0] || q.x > f[1]) continue; const k = 1 - d / 620, w = SIZE[q.k][0] * (0.3 + 0.32 * k); c.fillStyle = `rgba(${d < 330 ? "150,20,10" : "10,6,4"},${0.25 + 0.5 * k})`; c.beginPath(); c.ellipse(q.x + (q.vx * d) / 520, f[2] + 1, w, 7, 0, 0, 7); c.fill(); } }
  pic(c, k, x, y, a = 0, s = 1) { const im = k === "cd" ? (this.env.assets.items || {}).cd_the_distance || this.cdPic() : A[`hr_${k}`]; if (!ok(im)) return; const [w, h] = SIZE[k]; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
  drawItem(c, q, t) {
    if (PRIZES[q.k]) { const g = c.createRadialGradient(q.x, q.y, 6, q.x, q.y, 58); g.addColorStop(0, "rgba(255,225,120,.75)"); g.addColorStop(1, "rgba(255,200,60,0)"); c.fillStyle = g; c.fillRect(q.x - 58, q.y - 58, 116, 116); c.strokeStyle = "#ffd166"; c.lineWidth = 3; c.setLineDash([9, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(q.x, q.y, 43, 0, 7); c.stroke(); c.setLineDash([]); }
    this.pic(c, q.k, q.x, q.y, q.a); if (q.flash > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.6; this.pic(c, q.k, q.x, q.y, q.a); c.restore(); }
  }
}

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
  if (level.enemySpawns) level.enemySpawns = level.enemySpawns.filter((o) => !near(o, 520)); if (level.platforms) level.platforms = level.platforms.filter((o, i) => i === 0 || o.type === "street" || o.w > 3000 || !(o.x + o.w > T.x - HALF - 60 && o.x < T.x + HALF + 60));
}
// Nobody gets through. Returns true when a hero walks into it from the left.
export function holdRoad(level, heroes, foes) {
  const d = level.deadEnd; if (!d) return false; let hit = false;
  if (!d.swept) { d.swept = true; for (const k of level.pickups || []) if (Math.abs(k.x - d.x) < HALF + 40) k.x = d.x - HALF - 150; } // nothing to grab ends up under the wreck
  for (const p of heroes) { if (!p || Math.abs(p.footX - d.x) >= HALF) continue; const s = p.footX < d.x + HALF * 0.4 ? -1 : 1; p.x = d.x + s * HALF - p.w / 2; if (p.vx * s < 0) p.vx = 0; if (s < 0) hit = true; }
  for (const e of foes) { const cx = e.x + (e.w || 0) / 2; if (Math.abs(cx - d.x) < HALF - 20) { const s = cx < d.x ? -1 : 1; e.x = d.x + s * (HALF - 20) - (e.w || 0) / 2; if (e.vx * s < 0) e.vx *= -1; } }
  return hit;
}
export function drawDeadEnd(c, level, ground, time) {
  const d = level.deadEnd; if (!d || !ok(A.hr_wreck)) return; const im = A.hr_wreck, put = (x, w, h, f) => { c.save(); c.translate(x, ground + 14); c.scale(f, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); };
  put(d.x + 120, 430, 520, -1); put(d.x - 60, 400, 440, 1); put(d.x + 30, 560, 690, 1); put(d.x - 135, 230, 190, -1); put(d.x + 200, 250, 210, 1);
  const x = d.x - HALF - 4; ladder(c, x, ground, ground - 760); const y = ground - 250 + Math.sin(time * 4) * 5; c.save(); c.translate(x - 96, y); plate(c, 0, 0, "ROAD CLOSED: GO UP"); c.fillStyle = "#ffd166"; c.strokeStyle = "#241d1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -62); c.lineTo(26, -30); c.lineTo(10, -30); c.lineTo(10, -18); c.lineTo(-10, -18); c.lineTo(-10, -30); c.lineTo(-26, -30); c.closePath(); c.stroke(); c.fill(); c.restore();
}
