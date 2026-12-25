// LEVEL 8: SKYLINE CHASE. A side-scrolling hover bike run over the ruined rooftops of Ellay.
//
// The bike moves in three directions:
//   x   = forward / back on screen
//   alt = up / down (height above the rooftops)
//   z   = depth: 0 is close to the camera, 1 is far away. This is how you slip past towers.
// Everything (riders, villains, bullets, buildings) has the same three numbers, so a hit only counts
// when all three line up. project() turns them into a spot and a size on screen.

import { sound } from "./audio.js?v=140";
import { HERO_SIZE } from "./entities.js?v=140";

const W = 1280, H = 720;
const ALT_MIN = 34, ALT_MAX = 470;
export const SKY_LENGTH = 44000;
const CHECKPOINTS = [0, 7500, 14500, 22000, 29500, 37000, SKY_LENGTH];
const SECTION_NAMES = ["ROOFTOP ROW", "CINEMA ROW", "TOWER DISTRICT", "WATER TANK ALLEY", "THE BROKEN FREEWAY", "LAST EXIT", "WASP'S AIRSPACE"];
const BOSS_SECTION = CHECKPOINTS.length - 1;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function project(x, alt, z) {
  const s = 1.12 - 0.42 * z;
  return { x: 640 + (x - 640) * s, y: 655 - 150 * z - alt * s, s };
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
  for (const n of ["bank", "cinema", "library", "school", "hospital", "police", "radio", "factory", "warehouse", "watertank", "sunset"]) {
    const img = new Image();
    img.src = `assets/sky/${n}.webp?v=140`;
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

const cloudCache = [];
function cloud(i) {
  if (cloudCache.length === 0) {
    for (let k = 0; k < 5; k++) {
      const c = document.createElement("canvas");
      c.width = 520; c.height = 200;
      const g = c.getContext("2d"), r = seeded(77 + k * 31);
      for (let b = 0; b < 26; b++) {
        const t = b / 25, x = 70 + t * 380, bulge = Math.sin(t * Math.PI);
        const rad = 26 + bulge * (34 + r() * 34), y = 132 - bulge * (18 + r() * 44);
        const gr = g.createRadialGradient(x - rad * 0.2, y - rad * 0.35, rad * 0.1, x, y, rad);
        gr.addColorStop(0, "rgba(255,226,196,0.50)");
        gr.addColorStop(0.55, "rgba(226,170,150,0.28)");
        gr.addColorStop(1, "rgba(150,110,130,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      cloudCache.push(c);
    }
  }
  return cloudCache[((i % 5) + 5) % 5];
}

// ---------------------------------------------------------------- course
const LANES = [0.12, 0.5, 0.88];
const BUILDINGS = ["bank", "cinema", "library", "school", "hospital", "police", "warehouse", "factory", "radio"];

function buildCourse() {
  const r = seeded(20261224);
  const obs = [], foes = [], gifts = [];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const building = (d, lane, w = 300 + r() * 90) => obs.push({ kind: "building", art: pick(BUILDINGS), d, z: LANES[lane], dz: 0.17, w });
  const tower = (d, lane) => obs.push({ kind: "tower", d, z: LANES[lane], dz: 0.09, w: 46, h0: 0, h1: 540 });
  const pole = (d, lane) => obs.push({ kind: "pole", d, z: LANES[lane], dz: 0.08, w: 16, h0: 0, h1: 330 + r() * 90 });
  const water = (d, lane) => obs.push({ kind: "water", d, z: LANES[lane], dz: 0.15, w: 150, h0: 168, h1: 330 });
  const board = (d, lane) => obs.push({ kind: "board", d, z: LANES[lane], dz: 0.09, w: 210, h0: 130, h1: 280 });
  const freeway = (d) => obs.push({ kind: "freeway", d, z: 0.5, dz: 0.7, w: 210, h0: 262, h1: 338 });
  const lowWall = (d) => LANES.forEach((z) => obs.push({ kind: "building", art: pick(["school", "police", "warehouse", "library"]), d, z, dz: 0.2, w: 330, top: 176 }));
  const trail = (d, lane, alt, n = 5) => { for (let i = 0; i < n; i++) gifts.push({ kind: "vial", d: d + i * 95, z: LANES[lane], alt }); };
  const foe = (kind, d, lane, alt) => foes.push({ kind, d, z: LANES[lane], alt });
  const other = (...taken) => pick([0, 1, 2].filter((l) => !taken.includes(l)));

  // Section 1: one thing at a time, so the depth controls make sense before they matter.
  let d = 2300;
  while (d < 13600) {
    const lane = Math.floor(r() * 3), roll = r();
    if (roll < 0.45) building(d, lane); else if (roll < 0.7) pole(d, lane); else water(d, lane);
    trail(d - 150, other(lane), 150 + r() * 160);
    if (d > 3800) foe(pick(["pigeon", "drone"]), d + 500, Math.floor(r() * 3), 130 + r() * 240);
    d += 1080 - Math.min(260, d * 0.018);
  }
  // Section 2: two lanes blocked at once, towers, and rooflines to climb over.
  d = 15600;
  let n = 0;
  while (d < 28400) {
    const open = Math.floor(r() * 3), m = n++ % 5;
    if (m === 3) { lowWall(d); trail(d - 120, 1, 320, 4); }
    else {
      [0, 1, 2].filter((l) => l !== open).forEach((l, i) => (m === 1 || (m === 4 && i)) ? tower(d + i * 130, l) : m === 2 ? water(d + i * 60, l) : building(d + i * 90, l, 270 + r() * 60));
      trail(d - 150, open, 150 + r() * 200);
    }
    foe(pick(["pigeon", "drill", "tomcat", "biker"]), d + 420, Math.floor(r() * 3), 120 + r() * 260);
    if (n % 3 === 0) foe("drone", d + 640, Math.floor(r() * 3), 180 + r() * 200);
    d += 1000;
  }
  // Section 3: the collapsed freeway. Duck under it, then weave.
  d = 30600; n = 0;
  while (d < SKY_LENGTH - 1500) {
    const open = Math.floor(r() * 3), m = n++ % 4;
    if (m === 0) { freeway(d); trail(d - 180, 1, 120); }
    else if (m === 2) { lowWall(d); board(d + 520, open); trail(d - 120, 1, 330, 4); }
    else {
      [0, 1, 2].filter((l) => l !== open).forEach((l, i) => i === m % 2 ? tower(d + i * 120, l) : building(d, l, 280));
      trail(d - 150, open, 140 + r() * 200);
    }
    foe(pick(["biker", "tomcat", "drill"]), d + 380, Math.floor(r() * 3), 110 + r() * 240);
    foe(pick(["pigeon", "drone"]), d + 620, Math.floor(r() * 3), 140 + r() * 260);
    d += 960;
  }
  for (const [at, kind] of [[9000, "medkit"], [15200, "rapid"], [19000, "medkit"], [22400, "rapid"], [25600, "medkit"], [27600, "shield"], [30200, "rapid"], [33800, "medkit"], [37400, "medkit"], [41000, "shield"], [SKY_LENGTH - 700, "medkit"], [SKY_LENGTH - 500, "rapid"]]) {
    gifts.push({ kind, d: at, z: 0.5, alt: 210 });
  }
  const byD = (a, b) => a.d - b.d;
  for (const o of obs) {
    if (o.kind !== "building") continue;
    o.h0 = 0;
  }
  return { obs: obs.sort(byD), foes: foes.sort(byD), gifts: gifts.sort(byD) };
}

const FOES = {
  pigeon: { sheet: "henchPigeon", hp: 1, score: 200, speed: 210, fire: 2.0 },
  drone:  { hp: 1, score: 175, speed: 150, fire: 2.4 },
  drill:  { sheet: "henchDrill", hp: 2, score: 300, speed: 420, fire: 0 },
  tomcat: { sheet: "henchTomcat", hp: 2, score: 320, hold: 900, fire: 1.5 },
  biker:  { sheet: "henchFerret", hp: 3, score: 400, hold: 820, fire: 1.7, bike: true }
};

const RIDER_ART = {
  cockatoo: { key: "heroCrouch", h: 96, dx: -4 },
  petra: { key: "petraCrouch", h: 80, dx: -2 },
  socrates: { key: "socratesCrouch", h: 84, dx: -6 },
  betto: { key: "bettoCrouch", h: 104, dx: 0 }
};

export class SkyRun {
  constructor(env) {
    loadArt();
    this.env = env; // { state, fx, assets, hooks }
    this.course = buildCourse();
    this.reset(0);
  }

  reset(dist) {
    let cp = 0;
    CHECKPOINTS.forEach((c, i) => { if (dist >= c) cp = i; });
    this.section = cp;
    this.dist = CHECKPOINTS[cp];
    this.t = 0;
    this.speed = 300;
    this.obs = []; this.foes = []; this.gifts = []; this.shots = [];
    const skip = (list) => list.findIndex((o) => o.d > this.dist + 900);
    this.iO = Math.max(0, skip(this.course.obs)); if (cp === BOSS_SECTION) this.iO = this.course.obs.length;
    this.iF = Math.max(0, skip(this.course.foes)); if (cp === BOSS_SECTION) this.iF = this.course.foes.length;
    this.iG = Math.max(0, skip(this.course.gifts)); if (cp === BOSS_SECTION) this.iG = this.course.gifts.length;
    this.riders = [];
    this.boss = null;
    this.done = false;
    this.outro = 0;
    this.hintT = cp === 0 ? 10 : 0;
    this.env.hooks.zone(SECTION_NAMES[cp]);
    this.syncRiders();
    if (cp === BOSS_SECTION) this.startBoss();
  }

  syncRiders() {
    const { state } = this.env;
    [state.player, state.player2].forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      const r = this.riders[i];
      if (!r) this.riders[i] = { p, x: 300 - i * 110, alt: 190 + i * 70, z: 0.5 - i * 0.3, vx: 0, va: 0, vz: 0, down: 0, cd: 0, flash: 0 };
      else r.p = p;
    });
  }

  // Developer mode: jump to just before the next checkpoint so it triggers normally.
  devNextSection() {
    const next = CHECKPOINTS[this.section + 1];
    if (next === undefined) return;
    this.dist = Math.max(this.dist, next - 200);
    this.obs = []; this.foes = []; this.shots = [];
    const skip = (list) => { const i = list.findIndex((o) => o.d > next + 700); return i < 0 ? list.length : i; };
    this.iO = Math.max(this.iO, skip(this.course.obs)); this.iF = Math.max(this.iF, skip(this.course.foes)); this.iG = Math.max(this.iG, skip(this.course.gifts));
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
      this.shots.push({ x: r.x + 62, alt: r.alt + 40, z: r.z, vx: 1180, va, vz: 0, good: true, dmg, r, life: 1.3, color: p.profile.bulletColor || "#5ceeff" });
    }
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
    fx.addShockwave(at.x, at.y - 34, 70 * at.s, "#ff9f2e");
    fx.burstDebris(at.x, at.y - 34, 14);
    fx.shake(5, 0.12);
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
    hooks.banner("🏆 SKIES CLEARED!", "SPARKS-WELDER WASP IS GOING DOWN!", 3);
    hooks.quip("victory");
  }

  boxOf(o) {
    // Buildings: height follows the picture so the painted roof is the real roof.
    if (o.kind === "building") {
      const img = ART[o.art], ratio = ok(img) ? img.naturalHeight / img.naturalWidth : 0.95;
      const top = o.top || Math.min(430, o.w * ratio * 1.02 - 20);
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
    this.hintT = Math.max(0, this.hintT - dt);
    this.syncRiders();
    fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }

    const target = this.dist >= SKY_LENGTH ? 430 : 430 + 130 * clamp(this.dist / SKY_LENGTH, 0, 1);
    this.speed = lerp(this.speed, target, Math.min(1, dt * 0.8));
    const roll = this.speed * dt;
    this.dist += roll;

    // checkpoints
    const next = CHECKPOINTS[this.section + 1];
    if (next !== undefined && this.dist >= next) {
      this.section++;
      hooks.checkpoint(next, SECTION_NAMES[this.section], this.section);
      for (const r of this.riders) if (r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1);
      hooks.hp();
      if (this.section === BOSS_SECTION && !this.boss) this.startBoss();
    }
    hooks.progress(this.dist / SKY_LENGTH);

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
        if (!this.blocks(o, r.x, r.alt - 8, r.alt + 44, r.z, 30, 0.05)) {
          // Scraping past in the next lane is worth something.
          if (!o.near && Math.abs(o.x - r.x) < 26 && Math.abs(o.z - r.z) < o.dz + 0.24 && r.alt < this.boxOf(o).h1) {
            o.near = true;
            r.p.addSuper(4);
            const at = project(r.x, r.alt, r.z);
            fx.addPopup(at.x, at.y - 96, "CLOSE CALL!", "#7eefff", 14);
          }
          continue;
        }
        if (r.p.invulnTimer <= 0) {
          const at = project(r.x + 26, r.alt, r.z);
          sound.playCrateBreak();
          fx.burstDebris(at.x, at.y - 20, 18, ["#8a8278", "#5d564e", "#b9aea0"]);
          this.hurt(r);
          // Bounce toward the nearest gap so one crash never becomes three.
          r.vz = (r.z >= o.z ? 1 : -1) * 1.5;
          if (o.z + o.dz > 0.92) r.vz = -1.5;
          if (o.z - o.dz < 0.08) r.vz = 1.5;
          if (o.kind === "freeway") r.va = r.alt < 300 ? -420 : 420;
          else if (o.dz >= 0.2) r.va = 520;
        }
      }
    }
    this.obs = this.obs.filter((o) => o.x > -900);

    // pickups
    for (const g of this.gifts) {
      for (const r of this.upRiders()) {
        if (g.got || Math.abs(g.x - r.x) > 50 || Math.abs(g.alt - r.alt - 20) > 58 || Math.abs(g.z - r.z) > 0.24) continue;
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
    this.foes = this.foes.filter((e) => e.hp > 0 && e.x > -200);
    if (this.boss) this.moveBoss(dt);
    this.moveShots(dt);

    // fallen riders
    const rs = this.riders;
    rs.forEach((r) => {
      if (r.down > 0) {
        r.down -= dt;
        if (r.down <= 0) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp * 0.5)); r.p.invulnTimer = 2.5; r.alt = 220; r.x = 240; hooks.hp(); }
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
    r.vx = lerp(r.vx, ax * 440 * quick, Math.min(1, dt * 9));
    r.va = lerp(r.va, aa * 430 * quick, Math.min(1, dt * 8));
    r.vz = lerp(r.vz, az * 1.5 * quick, Math.min(1, dt * 9));
    r.x = clamp(r.x + r.vx * dt, 90, 880);
    r.alt = clamp(r.alt + r.va * dt, ALT_MIN, ALT_MAX);
    r.z = clamp(r.z + r.vz * dt, 0, 1);
    if (inp.shoot) this.shoot(r);
    if (inp.super) this.superMove(r);
  }

  spawnFoe(o) {
    const def = FOES[o.kind];
    this.foes.push({ ...o, x: 1420, hp: def.hp, t: Math.random() * 6, fire: 0.9 + Math.random(), base: o.alt, flash: 0, stay: 7 });
  }

  fireAt(e, speed, spread = 0) {
    const r = this.nearestRider(e);
    if (!r) return;
    const dx = r.x - e.x, da = r.alt + 14 - (e.alt + 34), T = Math.max(0.35, Math.abs(dx) / speed);
    this.shots.push({ x: e.x - 34, alt: e.alt + 34, z: e.z, vx: -speed, va: clamp(da / T, -260, 260) + spread, vz: clamp((r.z - e.z) / T, -0.55, 0.55), good: false, life: 4, color: "#ffb347" });
  }

  moveFoe(e, dt) {
    const def = FOES[e.kind];
    e.t += dt; e.flash = Math.max(0, e.flash - dt);
    const r = this.nearestRider(e);
    if (def.hold) {
      e.stay -= dt;
      const tx = e.stay > 0 ? def.hold + Math.sin(e.t * 0.9) * 90 : -400;
      e.x += clamp(tx - e.x, -330 * dt, 330 * dt);
      if (r) { e.z += clamp(r.z - e.z, -0.28 * dt, 0.28 * dt); e.base += clamp(r.alt - e.base, -70 * dt, 70 * dt); }
      e.alt = e.base + Math.sin(e.t * 2.4) * 18;
    } else {
      e.x -= def.speed * dt;
      e.alt = e.base + Math.sin(e.t * (e.kind === "pigeon" ? 2.6 : 1.8)) * (e.kind === "pigeon" ? 62 : 26);
      if (e.kind === "drill" && r && e.x > r.x) { e.z += clamp(r.z - e.z, -0.5 * dt, 0.5 * dt); e.base += clamp(r.alt - e.base, -150 * dt, 150 * dt); }
    }
    e.alt = clamp(e.alt, 20, 490);
    if (def.fire && e.x < 1230 && e.x > 380) {
      e.fire -= dt;
      if (e.fire <= 0) { e.fire = def.fire + Math.random() * 0.7; e.atk = 0.3; this.fireAt(e, 520); sound.playLaser(); }
    }
    e.atk = Math.max(0, (e.atk || 0) - dt);
    for (const rr of this.upRiders()) {
      if (Math.abs(e.x - rr.x) < 52 && Math.abs(e.alt - rr.alt) < 48 && Math.abs(e.z - rr.z) < 0.16) {
        if (this.hurt(rr)) this.hitFoe(e, 2, rr);
      }
    }
  }

  startBoss() {
    const two = this.riders.length > 1;
    const hp = two ? 130 : 85;
    this.boss = { x: 1600, alt: 170, z: 0.5, hp, maxHp: hp, t: 0, intro: 2.6, wait: 1.2, n: 0, flash: 0, beam: null };
    this.env.hooks.bossIntro("⚠ SPARKS-WELDER WASP: QUEEN OF THE AIR GANG");
  }

  moveBoss(dt) {
    const b = this.boss, { fx } = this.env;
    if (b.hp <= 0) return;
    b.t += dt; b.flash = Math.max(0, b.flash - dt);
    if (b.intro > 0) { b.intro -= dt; b.x = lerp(b.x, 1010, Math.min(1, dt * 2.4)); return; }
    const rage = b.hp < b.maxHp * 0.45;
    const r = this.nearestRider(b);
    b.x = 1010 + Math.sin(b.t * 0.7) * 60;
    b.alt = 150 + Math.sin(b.t * 1.25) * 105;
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
    const move = b.n++ % 3;
    if (move === 0) {
      b.atk = 0.5;
      for (const s of rage ? [-190, -95, 0, 95, 190] : [-130, 0, 130]) this.fireAt({ x: b.x - 60, alt: b.alt + 60, z: b.z }, 500, s);
      sound.playLaser();
      b.wait = rage ? 0.9 : 1.3;
    } else if (move === 1) {
      const lane = r ? LANES.reduce((a, z) => (Math.abs(z - r.z) < Math.abs(a - r.z) ? z : a)) : 0.5;
      const lanes = [lane];
      if (rage) lanes.push(LANES.filter((z) => z !== lane)[b.n % 2]);
      b.beam = { t: 0, warn: rage ? 0.95 : 1.2, hold: 0.8, lanes };
      sound.playBossRoar();
    } else {
      this.spawnFoe({ kind: "drone", z: LANES[b.n % 3], alt: 320 });
      this.spawnFoe({ kind: rage ? "drill" : "pigeon", z: LANES[(b.n + 1) % 3], alt: 160 });
      b.wait = rage ? 1.6 : 2.2;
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
          const tall = e.big ? 150 : 74;
          if (e.x < s.x - 20 || Math.abs(e.alt + 34 - s.alt) > tall) continue;
          if (e.x - s.x < bd) { bd = e.x - s.x; best = e; }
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
          if (e.hp > 0 && Math.abs(e.x - s.x) < 44 && Math.abs(e.alt + 34 - s.alt) < 46 && Math.abs(e.z - s.z) < 0.2) { this.hitFoe(e, s.dmg, s.r); s.life = 0; break; }
        }
        const b = this.boss;
        if (s.life > 0 && b && b.hp > 0 && b.intro <= 0 && Math.abs(b.x - s.x) < 74 && s.alt > b.alt - 10 && s.alt < b.alt + 190 && Math.abs(b.z - s.z) < 0.24) {
          s.life = 0;
          const at = project(s.x, s.alt, s.z);
          fx.burstSparks(at.x, at.y, 5, "#ffd166");
          this.hitBoss(s.dmg, s.r);
        }
      } else {
        for (const r of this.upRiders()) {
          if (Math.abs(r.x - s.x) < 30 && Math.abs(r.alt + 18 - s.alt) < 30 && Math.abs(r.z - s.z) < 0.12) { this.hurt(r); s.life = 0; break; }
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
    if (this.boss && this.boss.beam) for (const z of this.boss.beam.lanes) items.push({ z: z - 0.002, draw: () => this.drawBeam(ctx, this.boss, z, time) });
    items.sort((a, b) => b.z - a.z);
    for (const it of items) it.draw();

    // clouds rushing past the camera
    for (let i = 0; i < 5; i++) {
      const span = 1900, x = ((i * 430 - this.dist * 1.5) % span + span) % span - 560;
      ctx.globalAlpha = 0.42;
      ctx.drawImage(cloud(i + 2), x, 590 + (i % 3) * 22, 760, 210);
    }
    ctx.globalAlpha = 1;
    drawFX(ctx, fx);
    this.drawWarnings(ctx, time);
    if (this.hintT > 0) this.drawHint(ctx, inputKind);
    ctx.restore();
  }

  drawSky(ctx, time) {
    ctx.fillStyle = "#c98f6a"; ctx.fillRect(0, 0, W, H);
    if (ok(ART.sunset)) {
      const w = 1700, off = (this.dist * 0.018) % (w * 2);
      for (const [k, flip] of [[0, false], [1, true], [2, false]]) {
        const x = k * w - off;
        if (x > W || x < -w) continue;
        ctx.save(); ctx.translate(x + (flip ? w : 0), -150); ctx.scale(flip ? -1 : 1, 1); ctx.drawImage(ART.sunset, 0, 0, w, 900); ctx.restore();
      }
    }
    const row = (names, par, size, baseY, gap, haze, amt, seed) => {
      const span = names.length * gap, start = this.dist * par;
      for (let i = 0; i < names.length; i++) {
        const x = ((i * gap - start) % span + span) % span - gap;
        if (x > W + 60) continue;
        const img = hazed(names[i], haze, amt);
        if (!img) continue;
        const w = size * (0.85 + ((i * 37 + seed) % 10) * 0.035), h = w * img.height / img.width;
        ctx.drawImage(img, x, baseY - h * (0.62 + ((i * 13 + seed) % 7) * 0.05), w, h);
      }
    };
    row(["hospital", "bank", "factory", "cinema", "library", "radio", "warehouse", "police"], 0.12, 190, 520, 215, "#d59a78", 0.62, 3);
    for (let i = 0; i < 6; i++) {
      const span = 2100, x = ((i * 370 - this.dist * 0.2) % span + span) % span - 540;
      ctx.globalAlpha = 0.8; ctx.drawImage(cloud(i), x, 400 + (i % 3) * 34 + Math.sin(time * 0.3 + i) * 6, 620, 200);
    }
    ctx.globalAlpha = 1;
    row(["radio", "school", "cinema", "warehouse", "hospital", "library", "factory", "bank"], 0.38, 300, 660, 330, "#b98470", 0.58, 5);
    for (let i = 0; i < 6; i++) {
      const span = 2300, x = ((i * 410 - this.dist * 0.55) % span + span) % span - 620;
      ctx.globalAlpha = 0.72; ctx.drawImage(cloud(i + 1), x, 520 + (i % 2) * 40, 700, 220);
    }
    ctx.globalAlpha = 1;
    // the rooftops you're skimming over
    row(["warehouse", "police", "library", "school", "bank", "radio", "hospital", "cinema"], 0.8, 470, 930, 455, "#5a4048", 0.66, 2);
    const g = ctx.createLinearGradient(0, 470, 0, H);
    g.addColorStop(0, "rgba(60,38,48,0)"); g.addColorStop(1, "rgba(44,28,40,0.55)");
    ctx.fillStyle = g; ctx.fillRect(0, 470, W, 250);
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
    if (o.kind === "building") {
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
    } else if (o.kind === "tower") this.drawTower(ctx, o, time);
    else if (o.kind === "pole") {
      const g = ctx.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, "#6e6a66"); g.addColorStop(0.4, "#d8d3ca"); g.addColorStop(1, "#4c4845");
      ctx.fillStyle = g; ctx.fillRect(-5, -o.h1, 10, o.h1 + 160);
      ctx.fillStyle = "#e0b04a"; ctx.beginPath(); ctx.arc(0, -o.h1 - 6, 9, 0, 7); ctx.fill();
      // a faded, torn flag
      for (let k = 0; k < 12; k++) {
        const x = -6 - k * 9, wy = Math.sin(time * 7 - k * 0.55) * (2 + k * 0.7), torn = k > 8 ? (k - 8) * 7 : 0;
        ctx.fillStyle = k % 2 ? "#9c4a36" : "#a9543e"; ctx.fillRect(x - 9, -o.h1 + 12 + wy, 10, 62 - torn);
      }
    } else if (o.kind === "water") {
      ctx.strokeStyle = "#5a4a40"; ctx.lineWidth = 7;
      for (const [a, b] of [[-46, -62], [46, 62], [-16, -22], [16, 22]]) { ctx.beginPath(); ctx.moveTo(a, -o.h0 - 14); ctx.lineTo(b, 150); ctx.stroke(); }
      ctx.lineWidth = 3; ctx.strokeStyle = "#6f5c4e";
      for (let y = -o.h0; y < 60; y += 74) { ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(56, y + 74); ctx.moveTo(50, y); ctx.lineTo(-56, y + 74); ctx.stroke(); }
      if (ok(ART.watertank)) ctx.drawImage(ART.watertank, -o.w * 0.5 - 6, -o.h1 - 6, o.w + 12, o.h1 - o.h0 + 14);
    } else if (o.kind === "board") {
      ctx.fillStyle = "#4b403a"; ctx.fillRect(-70, -o.h0, 12, o.h0 + 150); ctx.fillRect(58, -o.h0, 12, o.h0 + 150);
      ctx.fillStyle = "#2e2926"; ctx.fillRect(-o.w * 0.5, -o.h1, o.w, o.h1 - o.h0);
      ctx.fillStyle = "#c9b48f"; ctx.fillRect(-o.w * 0.5 + 8, -o.h1 + 8, o.w - 16, o.h1 - o.h0 - 16);
      ctx.fillStyle = "#7b3b2a"; ctx.font = "900 25px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("HUMANS:", 0, -o.h0 - 88); ctx.font = "900 20px Inter, sans-serif"; ctx.fillText("MYTH OR FACT?", 0, -o.h0 - 58);
      ctx.fillStyle = "#2e2926"; ctx.beginPath(); ctx.moveTo(o.w * 0.5 - 8, -o.h0 - 8); ctx.lineTo(o.w * 0.5 - 60, -o.h0 - 8); ctx.lineTo(o.w * 0.5 - 8, -o.h0 - 54); ctx.fill();
    }
    ctx.restore();
    if (o.kind === "freeway") this.drawFreeway(ctx, o);
  }

  drawTower(ctx, o, time) {
    const h = o.h1, half = (y) => 9 + (y / h) * 26; // y measured down from the top
    ctx.lineCap = "round";
    for (let y = 0; y < h + 130; y += 46) {
      const a = half(y), b = half(y + 46), red = Math.floor(y / 138) % 2 === 0;
      ctx.strokeStyle = red ? "#8d3b2b" : "#b9ada0"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-a, -h + y); ctx.lineTo(-b, -h + y + 46); ctx.moveTo(a, -h + y); ctx.lineTo(b, -h + y + 46); ctx.stroke();
      ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-a, -h + y); ctx.lineTo(b, -h + y + 46); ctx.moveTo(a, -h + y); ctx.lineTo(-b, -h + y + 46); ctx.moveTo(-a, -h + y); ctx.lineTo(a, -h + y); ctx.stroke();
    }
    ctx.fillStyle = "#cfc6ba"; ctx.beginPath(); ctx.ellipse(-22, -h + 120, 9, 20, 0.2, 0, 7); ctx.ellipse(24, -h + 190, 9, 18, -0.2, 0, 7); ctx.fill();
    const on = Math.sin(time * 6) > 0;
    ctx.fillStyle = on ? "#ff4a36" : "#7a2018"; ctx.beginPath(); ctx.arc(0, -h - 8, 7, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = "rgba(255,74,54,0.28)"; ctx.beginPath(); ctx.arc(0, -h - 8, 22, 0, 7); ctx.fill(); }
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

  drawBike(ctx, accent, time, boost, evil = false) {
    // thruster flame
    const f = 22 + boost * 26 + Math.sin(time * 60) * 6;
    const g = ctx.createLinearGradient(-58, 0, -58 - f, 0);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, evil ? "#ff9f2e" : accent); g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-56, -15); ctx.lineTo(-58 - f, -9); ctx.lineTo(-56, -3); ctx.fill();
    // hover glow
    for (const x of [-34, 36]) {
      const h = ctx.createRadialGradient(x, 10, 1, x, 12, 26);
      h.addColorStop(0, evil ? "rgba(255,150,60,0.8)" : "rgba(150,240,255,0.85)"); h.addColorStop(1, "rgba(120,220,255,0)");
      ctx.fillStyle = h; ctx.beginPath(); ctx.ellipse(x, 12, 26, 9, 0, 0, 7); ctx.fill();
    }
    const body = ctx.createLinearGradient(0, -26, 0, 10);
    body.addColorStop(0, evil ? "#a5432f" : "#7d8a74"); body.addColorStop(0.5, evil ? "#6b2a20" : "#4c5a48"); body.addColorStop(1, "#23211f");
    ctx.fillStyle = body; ctx.strokeStyle = "#1a1715"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-58, -17); ctx.quadraticCurveTo(-30, -27, -4, -18); ctx.quadraticCurveTo(24, -30, 52, -16);
    ctx.quadraticCurveTo(76, -9, 80, -2); ctx.quadraticCurveTo(50, 7, 8, 7); ctx.lineTo(-44, 7); ctx.quadraticCurveTo(-62, 2, -58, -17);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b2522"; ctx.beginPath(); ctx.ellipse(-20, -21, 24, 5, -0.04, 0, 7); ctx.fill(); // seat
    ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, -7); ctx.quadraticCurveTo(10, -13, 66, -6); ctx.stroke();
    ctx.fillStyle = "#8d8478"; for (const x of [-34, 36]) { ctx.beginPath(); ctx.ellipse(x, 6, 17, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = "#3a3431"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(36, -22); ctx.lineTo(24, -38); ctx.stroke(); // handlebar
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.ellipse(76, -6, 5, 4, 0, 0, 7); ctx.fill();
  }

  drawRider(ctx, r, i, time) {
    const p = r.p, accent = p.profile.bulletColor || "#5ceeff", { assets } = this.env;
    const base = this.shadow(ctx, r.x, r.z, 58, 0.42);
    const at = project(r.x, r.alt + Math.sin(time * 4 + i * 2) * 3, r.z);
    // height line: ties the bike to its shadow so depth and height read at a glance
    ctx.strokeStyle = "rgba(255,255,255,0.20)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]);
    ctx.beginPath(); ctx.moveTo(at.x, at.y + 12); ctx.lineTo(base.x, base.y); ctx.stroke(); ctx.setLineDash([]);
    if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.save();
    ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    ctx.rotate(clamp(-r.va * 0.00055, -0.24, 0.24));
    const a = RIDER_ART[p.characterId] || RIDER_ART.cockatoo, img = assets[a.key];
    if (ok(img)) {
      const h = a.h, w = h * img.naturalWidth / img.naturalHeight;
      ctx.drawImage(img, a.dx - w * 0.5, -h - 3, w, h);
    }
    this.drawBike(ctx, accent, time, clamp(r.vx / 440, 0, 1));
    if (p.shieldCharges > 0) { ctx.strokeStyle = "rgba(139,242,153,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -38, 92, 66, 0, 0, 7); ctx.stroke(); }
    if (r.flash > 0) { ctx.fillStyle = `rgba(255,70,50,${r.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(0, -36, 84, 58, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (this.riders.length > 1) {
      ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(at.x - 15, at.y - 128 * at.s, 30, 17);
      ctx.fillStyle = i ? "#ffd166" : "#5ceeff"; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(i ? "P2" : "P1", at.x, at.y - 128 * at.s + 13);
    }
  }

  drawFoe(ctx, e, time) {
    const def = FOES[e.kind], { assets } = this.env, at = project(e.x, e.alt, e.z);
    this.shadow(ctx, e.x, e.z, 34);
    ctx.save();
    if (def.bike) { ctx.save(); ctx.translate(at.x, at.y); ctx.scale(-at.s, at.s);
      assets.drawSpriteFrame(ctx, def.sheet, e.atk > 0 ? "atk1" : "idle", -6, 4, { facing: 1, scale: 0.42, tintAlpha: e.flash > 0 ? 0.8 : 0 });
      this.drawBike(ctx, "#ff8a4a", time, 0.4, true); ctx.restore(); }
    else if (def.sheet) assets.drawSpriteFrame(ctx, def.sheet, e.atk > 0 ? "atk1" : `run${Math.floor(e.t * 10) % 6}`, at.x, at.y, { facing: -1, scale: 0.42 * at.s, tintAlpha: e.flash > 0 ? 0.8 : 0 });
    else if (ok(assets.enemyDrone)) { const w = 74 * at.s, h = w * assets.enemyDrone.naturalHeight / assets.enemyDrone.naturalWidth; ctx.translate(at.x, at.y - 34 * at.s); ctx.scale(-1, 1); if (e.flash > 0) ctx.filter = "brightness(2.2)"; ctx.drawImage(assets.enemyDrone, -w / 2, -h / 2, w, h); }
    ctx.restore();
  }

  drawBossArt(ctx, b, time) {
    const { assets } = this.env, at = project(b.x, b.alt, b.z);
    const firing = b.atk > 0 || b.beam;
    b.atk = Math.max(0, (b.atk || 0) - 1 / 60);
    const img = firing ? assets.bossWaspAttack : assets.bossWasp;
    this.shadow(ctx, b.x, b.z, 90, 0.4);
    if (!ok(img)) return;
    const h = 220 * at.s, w = h * img.naturalWidth / img.naturalHeight;
    ctx.save();
    ctx.translate(at.x, at.y - h * 0.5);
    ctx.rotate((b.spin || 0) + Math.sin(time * 2) * 0.04);
    // buzzing wings
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(w * 0.34, -h * 0.12, w * 0.34, h * (0.08 + Math.abs(Math.sin(time * 50 + k)) * 0.1), k * 0.5, 0, 7); ctx.fill(); }
    if (b.flash > 0) ctx.filter = "brightness(1.7)";
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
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
    const at = project(s.x, s.alt, s.z), len = s.good ? 26 : 9;
    if (!s.good) this.shadow(ctx, s.x, s.z, 11, 0.3);
    ctx.save();
    ctx.shadowColor = s.color; ctx.shadowBlur = 12;
    ctx.fillStyle = s.color; ctx.beginPath(); ctx.ellipse(at.x, at.y, (len + 3) * at.s, (s.good ? 5 : 9) * at.s, 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(at.x, at.y, len * 0.6 * at.s, (s.good ? 2.2 : 4.5) * at.s, 0, 0, 7); ctx.fill();
    ctx.restore();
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
    // Red marker at the right edge when something solid is coming in the lane and height you're flying.
    for (const r of this.upRiders()) {
      let soon = null;
      for (const o of this.obs) {
        const eta = (o.x - this.boxOf(o).w * 0.5 - r.x) / this.speed;
        if (eta > 0 && eta < 2.1 && Math.abs(o.z - r.z) < o.dz + 0.06 && r.alt + 44 > this.boxOf(o).h0 && r.alt - 8 < this.boxOf(o).h1 && (!soon || eta < soon.eta)) soon = { eta, o };
      }
      if (!soon) continue;
      const at = project(r.x, r.alt + 24, r.z), b = this.boxOf(soon.o);
      const tip = soon.o.kind === "freeway" ? "▼ DIVE" : soon.o.dz >= 0.2 && soon.o.top ? "▲ CLIMB" : soon.o.kind === "water" || soon.o.kind === "board" ? "CHANGE LANE OR HEIGHT" : b.h1 < ALT_MAX - 60 ? "CHANGE LANE OR CLIMB" : "CHANGE LANE";
      ctx.globalAlpha = 0.65 + Math.sin(time * 16) * 0.35;
      ctx.fillStyle = "#ff4632"; ctx.beginPath(); ctx.moveTo(1226, at.y); ctx.lineTo(1262, at.y - 22); ctx.lineTo(1262, at.y + 22); ctx.fill();
      ctx.font = "900 15px Inter, sans-serif"; ctx.textAlign = "right";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,8,8,0.85)"; ctx.strokeText(tip, 1216, at.y + 5); ctx.fillText(tip, 1216, at.y + 5);
      ctx.globalAlpha = 1;
    }
  }

  drawHint(ctx, kind) {
    const rows = {
      xbox: [["LEFT STICK ↑ ↓", "Farther away / closer"], ["A  /  B", "Climb / dive (or right stick)"], ["RT", "Shoot"], ["Y", "Super move"]],
      playstation: [["LEFT STICK ↑ ↓", "Farther away / closer"], ["✕  /  ○", "Climb / dive (or right stick)"], ["R2", "Shoot"], ["△", "Super move"]],
      touch: [["STICK ↑ ↓", "Farther away / closer"], ["JUMP / DASH", "Climb / dive"], ["FIRE", "Shoot"], ["SUPER", "Super move"]],
      keyboard: [["W  /  S", "Farther away / closer"], ["SPACE / SHIFT", "Climb / dive"], ["CLICK or F", "Shoot"], ["R", "Super move"]]
    }[kind] || [];
    ctx.globalAlpha = Math.min(1, this.hintT);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(W / 2 - 215, 520, 430, 128, 12); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    rows.forEach(([k, v], i) => {
      ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, W / 2 - 40, 549 + i * 27);
      ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, W / 2 - 20, 549 + i * 27);
    });
    ctx.globalAlpha = 1;
  }
}
