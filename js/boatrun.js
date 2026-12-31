// THE BOAT CHASE: the ride to Level 3, across the harbor in a storm.
// It is the hover bike ride (skyrun.js) with the sky taken away: the same radio, pickups, checkpoint and arrival, but everybody is on the water.
// You steer left and right, JUMP over what floats, DASH to ram, and the bow gun aims itself at whoever is ahead.
// Heights: SEA is the waterline. swell() is the shape of the water, so boats ride the same waves you see.

import { sound } from "./audio.js?v=580";
import { hiPic } from "./hires.js?v=580";
import { KINDS, drawBurst } from "./magic.js?v=580";
import { rideMagic, SkyRun, FLIGHTS, FOES, FOE_SCALE, ART, BIKE, BODY, PLANE, project, courseKit, drawFire, clamp, lerp, ok } from "./skyrun.js?v=580";
import { flapRider, talkOpen } from "./beaks.js?v=580";
import { drawCheer, drawConfetti } from "./redeyes.js?v=580";

const W = 1280, H = 720, SEA = 30, TILE = 1280, BS = 0.55; // BS = how big the boats are (1 = the old ones)
const GRAVITY = 1750, HOP = 690, HOLD = 560; // HOLD = lighter gravity while you keep jump held on the way up

// Sizes on screen. rim = the top edge of the hull (fractions of the picture), so drivers sit inside it. line = how deep the hull sits.
const HERO_BOAT = { art: "boat_hero", w: 316, k: 546 / 1252, line: 0.7, gun: [0.76, 0.1], prop: [0.05, 0.8], rim: [[0, 0.44], [0.14, 0.545], [0.6, 0.355], [0.97, 0.195], [1, 0.1]] };
const BAD_BOAT = { art: "boat_enemy", w: 300, k: 497 / 1298, line: 0.7, prop: [0.95, 0.86], rim: [[0, 0.2], [0.07, 0.27], [0.5, 0.425], [0.88, 0.54], [1, 0.45]] };

const boat = (sheet, more) => ({ sheet, boat: 1, half: 92, size: 1, ...more });
Object.assign(FOES, {
  // Speedboats. hold = pulls alongside and shoots, ram = comes straight at you, chase = roars up from behind.
  gunboat: boat("henchPigeon", { hp: 6, score: 350, hold: 950, fire: 1.7 }),
  catboat: boat("henchTomcat", { hp: 8, score: 450, hold: 980, fire: 1.6 }),
  ramboat: boat("henchWolf", { hp: 5, score: 400, speed: 330, ram: true }),
  tailboat: boat("henchFerret", { hp: 5, score: 450, chase: 1 }),
  // Things in the water. They sit still while you go past them.
  mine: { float: "sea_mine", tall: 56, half: 36, hp: 1, score: 75, blast: 230 },
  planks: { float: "sea_planks", tall: 46, half: 50, hp: 5, score: 60, wood: true },
  crate: { float: "sea_crate", tall: 48, half: 38, hp: 2, score: 60, loot: true },
  barrel: { float: "sea_barrel", tall: 52, half: 34, hp: 2, score: 60, blast: 150, slime: true },
  // Ramps: drive up, fly off the end. kick = how hard they throw you.
  rampwood: { float: "ramp_wood", ramp: 1, tall: 1, half: 0, hp: 999, score: 0, w: 290, h: 128, sink: 38, kick: 930 },
  rampsteel: { float: "ramp_steel", ramp: 1, tall: 1, half: 0, hp: 999, score: 0, w: 400, h: 184, sink: 24, kick: 1120 },
  gatorboat: { art: "v_gator", boat: 1, name: "SLUDGE GATOR", beaten: "SUNK!", hp: 62, score: 2000, hold: 930, fire: 1.9, half: 130, size: 1.34, spread: true, barrels: 2.6 }
});

const PICS = ["boat_hero", "boat_enemy", "harbor", "shipwreck", "sea_mine", "sea_planks", "sea_crate", "sea_barrel", "ring_tube", "ring_life", "ring_duck", "boat_jet", "ramp_wood", "ramp_steel", "swim"];
function loadPics() { for (const n of PICS) if (!ART[n]) { ART[n] = hiPic(`assets/story/${n}.webp?v=580`); } }

// The shape of the water. u = distance along the harbor. It repeats every TILE so the waves can be painted once and slid along.
const TAU = Math.PI * 2;
const SWIM = ["henchPigeon", "henchTomcat", "henchWolf", "henchFerret", "henchGrease"]; // the order they are painted in
const swell = (u) => 9 * Math.sin(u / TILE * TAU * 2) + 4.5 * Math.sin(u / TILE * TAU * 5 + 1.3);

const glows = new Map();
function glow(rgb) { // soft light around things that blow up, painted once
  let c = glows.get(rgb);
  if (!c) {
    c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), f = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    f.addColorStop(0, `rgba(${rgb},0.75)`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(0, 0, 128, 128); glows.set(rgb, c);
  }
  return c;
}

const waves = new Map();
function wave(key, amp, top, deep, foam, alpha) {
  let c = waves.get(key);
  if (c) return c;
  c = document.createElement("canvas"); c.width = TILE; c.height = 190;
  const g = c.getContext("2d"), y = (x) => 24 - swell(x) * amp;
  const line = () => { g.beginPath(); for (let x = -4; x <= TILE + 4; x += 6) g.lineTo(x, y(x)); };
  line(); g.lineTo(TILE + 4, 190); g.lineTo(-4, 190); g.closePath();
  const f = g.createLinearGradient(0, 8, 0, 190); f.addColorStop(0, top); f.addColorStop(1, deep);
  g.globalAlpha = alpha; g.fillStyle = f; g.fill();
  g.globalAlpha = 0.85; g.strokeStyle = foam; g.lineWidth = 2; line(); g.stroke();
  g.lineWidth = 1.6; // broken streaks of light under the crest
  for (let i = 0; i < 46; i++) {
    const x = (i * 197) % TILE, d = 12 + (i * 53) % 150, w = 18 + (i * 31) % 62;
    g.globalAlpha = 0.24 * (1 - d / 190); g.beginPath(); g.moveTo(x, y(x) + d); g.quadraticCurveTo(x + w / 2, y(x) + d - 4, x + w, y(x + w) + d); g.stroke();
  }
  waves.set(key, c);
  return c;
}

function boatCourse(num) {
  const f = FLIGHTS[num], k = courseKit(9300 + num), { r, gifts, pick } = k, foes = [], end = f.length - 1100;
  const foe = (kind, d, alt = 0) => foes.push({ kind, d, z: PLANE, alt });
  const arc = (d) => { for (let i = 0; i < 5; i++) gifts.push({ kind: "vial", d: d + (i - 2) * 92, z: PLANE, alt: 118 + 92 * Math.sin((i + 0.5) / 5 * Math.PI) }); }; // a rainbow of vials right where you should be jumping
  const flat = (d, n = 4) => { for (let i = 0; i < n; i++) gifts.push({ kind: "vial", d: d + i * 95, z: PLANE, alt: 84 }); };
  const sky = (d, top, n = 9) => { for (let i = 0; i < n; i++) gifts.push({ kind: "vial", d: d + 170 + i * 105, z: PLANE, alt: 90 + top * Math.sin((i + 0.7) / n * Math.PI) }); }; // the big rainbow after a ramp
  // The first stretch teaches one thing at a time: jump, shoot, then a boat to do both to.
  foe("planks", 1500); arc(1500); foe("crate", 2300); foe("planks", 3000); arc(3000); foe("rampwood", 3650); sky(3650, 250); foe("mine", 4050); foe("gunboat", 4300);
  let n = 0;
  for (let d = 5000; d < end; d += f.gap, n++) {
    if (d > f.length * 0.68) { if (n % 2) { foe("rampwood", d); sky(d, 250); } else { foe("crate", d); flat(d + 300); } continue; } // Gator has the rest of the harbor to himself
    const m = n % 6;
    if (m === 0) { foe("rampsteel", d); sky(d, 430, 11); foe("mine", d + 380); foe("mine", d + 560); foe("mine", d + 740); foe("ramboat", d + 1000); }
    else if (m === 1) { foe("gunboat", d); foe("planks", d + 420); arc(d + 420); }
    else if (m === 2) { foe("tailboat", d); foe("crate", d + 300); foe("pigeon", d + 500, 190); }
    else if (m === 3) { foe("rampwood", d); sky(d, 250); foe("pigeon", d + 250, 210); foe("grease", d + 420, 150); foe("mine", d + 700); }
    else if (m === 4) { foe("catboat", d); foe("ramboat", d + 520); flat(d + 200); }
    else { foe("crate", d); foe("crate", d + 210); foe("tailboat", d + 350); foe(pick(["pigeon", "grease"]), d + 600, 170 + r() * 60); }
  }
  foe("gatorboat", f.length * 0.72);
  gifts.push({ kind: "rapid", d: f.length * 0.27, z: PLANE, alt: 150 }, { kind: "medkit", d: f.length * 0.49, z: PLANE, alt: 110 }, { kind: "medkit", d: f.length * 0.7, z: PLANE, alt: 110 }, { kind: "medkit", d: f.length * 0.9, z: PLANE, alt: 110 }, { kind: "shield", d: f.length * 0.62, z: PLANE, alt: 150 });
  const byD = (a, b) => a.d - b.d;
  return { obs: [], foes: foes.sort(byD), gifts: gifts.sort(byD) };
}

export class BoatRun extends SkyRun {
  constructor(env) { super(env); loadPics(); }

  makeCourse(flight) { return FLIGHTS[flight] && FLIGHTS[flight].boat ? boatCourse(flight) : super.makeCourse(2); }

  reset(dist, flight) {
    this.drops = []; this.saved = []; this.sea = 0; this.wreck = null; // sea = how far the water has slid. It keeps moving even when the finish line waits.
    super.reset(dist, flight || 3);
    this.hintT = 0; this.teachT = this.section === 0 ? 12 : 0; // the controls go up right away, before the first thing to jump
  }

  water(x) { return SEA + swell(x + this.sea); }
  tilt(x) { return -(swell(x + 70 + this.sea) - swell(x - 70 + this.sea)) / 140; }

  splash(x, n, up = 1) {
    if (this.drops.length > 130) return;
    const alt = this.water(x);
    for (let i = 0; i < n; i++) this.drops.push({ x: x + (Math.random() - 0.5) * 60, alt, vx: (Math.random() - 0.5) * 260 - 120, va: (120 + Math.random() * 330) * up, r: 2 + Math.random() * 4.5, t: 0.9 });
  }

  update(dt, inputs) {
    // Nobody docks until Gator is dealt with (or gives up): the finish line waits for him.
    const boss = this.foes.some((e) => FOES[e.kind].art && e.hp > 0), hold = this.plan.length - 700;
    if (boss && this.dist > hold) this.dist = hold;
    const was = this.dist;
    super.update(dt, inputs);
    if (this.dist > was) { this.sea += this.dist - was; if (this.wreck !== null) this.wreck -= (this.dist - was) * 0.42; }
    if (this.wreck === null && !boss && this.dist > this.plan.length * 0.8 && !this.course.foes.slice(this.iF).some((o) => FOES[o.kind].art)) this.wreck = 1400;
    this.teachT = Math.max(0, this.teachT - dt);
    if (this.env.state.hitstop > 0) return;
    for (const q of this.saved) this.moveSaved(q, dt, Math.max(0, this.dist - was)); this.saved = this.saved.filter((q) => q.x > -160 && q.x < 1460 && q.alt < 900);
    for (const d of this.drops) { d.t -= dt; d.x += d.vx * dt; d.va -= 900 * dt; d.alt += d.va * dt; }
    this.drops = this.drops.filter((d) => d.t > 0 && d.alt > this.water(d.x) - 30);
  }

  // -------------------------------------------------------------- your boat
  moveRider(r, inp, dt) {
    const p = r.p;
    for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "superFlashTimer", "nibbleCooldown"]) p[k] = Math.max(0, (p[k] || 0) - dt);
    p.idleTime += dt;
    r.cd = Math.max(0, r.cd - dt); r.flash = Math.max(0, r.flash - dt); r.muzzle = Math.max(0, (r.muzzle || 0) - dt);
    r.surge = Math.max(0, (r.surge || 0) - dt); r.surgeCd = Math.max(0, (r.surgeCd || 0) - dt);
    if (r.down > 0) { r.air = false; r.vy = 0; return; }
    r.face = r.turn = 1; // boats don't spin around: jump over whatever comes up behind you
    const quick = (p.profile.maxSpeed || 425) / 425, ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), leaving = this.done;
    r.vx = lerp(r.vx, r.surge > 0 ? 900 : ax * 520 * quick, Math.min(1, dt * (r.surge > 0 ? 18 : 9)));
    const start = [[340], [530, 250], [640, 420, 200], [720, 540, 360, 180]][Math.min(4, this.riders.length) - 1][this.riders.indexOf(r)];
    if (leaving) { r.vx = lerp(r.vx, 1150, Math.min(1, dt * 2.2)); r.x += r.vx * dt; }
    else if (this.t < 1.3) r.x = lerp(-300, start, 1 - (1 - this.t / 1.3) ** 3);
    else r.x = clamp(r.x + r.vx * dt, 130, 900);

    // Jump: a tap is a hop, holding goes higher. Down drops you back in with a splash.
    const want = !leaving && Boolean(inp.climb || inp.up || (inp.stickAlt || 0) > 0.55);
    r.buffer = want && !r.held ? 0.14 : Math.max(0, (r.buffer || 0) - dt); r.held = want;
    const sea = this.water(r.x), ramp = this.foes.find((e) => FOES[e.kind].ramp && Math.abs(r.x - e.x) < FOES[e.kind].w / 2);
    if (ramp) { // up the planks we go
      const d = FOES[ramp.kind], k = (r.x - ramp.x) / d.w + 0.5, deck = this.water(ramp.x) + k * d.h;
      if (r.alt <= deck + 6 && (r.vy <= 0 || r.ramp)) { if (!r.ramp) { sound.playLand(); this.splash(r.x - 40, 14); } r.ramp = d; r.air = false; r.alt = deck; r.vy = 0; r.lean = lerp(r.lean || 0, -Math.atan2(d.h, d.w), Math.min(1, dt * 14)); r.spin = 0; }
    }
    if (r.ramp && !(ramp && FOES[ramp.kind] === r.ramp)) { // off the end
      r.vy = r.ramp.kick * (r.surge > 0 ? 1.14 : 1); r.air = true; r.big = 1; r.spin = 0; r.flips = 0; r.ramp = null; sound.playDash(); this.env.fx.shake(5, 0.15);
      const at = project(r.x, r.alt + 90, r.z); this.env.fx.addPopup(at.x, at.y, "HOLD LEFT OR RIGHT TO FLIP!", "#7eefff", 15);
    }
    if (!r.air && !r.ramp) {
      r.alt = sea; r.vy = 0;
      if (r.buffer > 0) { r.air = true; r.vy = HOP; r.buffer = 0; sound.playJump(); this.splash(r.x - 60, 14); }
    }
    if (r.air) {
      const drop = inp.down || (inp.stickAlt || 0) < -0.55;
      r.vy -= (r.vy > 0 && want ? GRAVITY - HOLD : GRAVITY) * dt * (drop ? 2.2 : 1);
      r.alt += r.vy * dt;
      if (r.big) { if (ax) r.spin += ax * 7.4 * dt; else r.spin += (Math.round(r.spin / TAU) * TAU - r.spin) * Math.min(1, dt * 5); }
      if (r.alt <= sea && r.vy < 0) { r.alt = sea; r.air = false; r.vy = 0; r.slap = 0.22; sound.playLand(); this.splash(r.x, r.big ? 46 : 22, r.big ? 1.5 : 1.1); if (r.big) this.landTrick(r); }
    }
    r.slap = Math.max(0, (r.slap || 0) - dt);
    if (!r.ramp) r.lean = lerp(r.lean || 0, r.air ? clamp(-r.vy * 0.0004, -0.24, 0.2) : this.tilt(r.x) - clamp(r.vx, -400, 900) * 0.00011, Math.min(1, dt * 12));
    if (inp.dive && !r.dived && r.surgeCd <= 0 && !leaving) { r.surge = 0.34; r.surgeCd = 1.15; p.invulnTimer = Math.max(p.invulnTimer, 0.4); sound.playDash(); this.splash(r.x - 80, 16); }
    r.dived = Boolean(inp.dive);
    if (!r.air && !r.ramp && Math.random() < dt * 34) this.splash(r.x - 78, 1, 0.6);
    if (inp.shoot && !leaving) this.shoot(r);
    if (inp.super && !leaving) this.superMove(r);
  }

  landTrick(r) {
    const n = Math.round(Math.abs(r.spin) / TAU), off = Math.abs(r.spin) - n * TAU, { fx, hooks } = this.env, at = project(r.x, r.alt + 110, r.z), back = r.spin < 0; r.big = 0; r.spin = 0; fx.shake(8, 0.2);
    if (Math.abs(off) > 1.2) { fx.addPopup(at.x, at.y, "BELLY FLOP!", "#ff9f7a", 20); r.vx = -260; return; }
    if (!n) { hooks.points(150, at.x, at.y); return; }
    fx.addPopup(at.x, at.y - 24, `${["", "", "DOUBLE ", "TRIPLE "][Math.min(3, n)]}${back ? "BACKFLIP" : "FRONT FLIP"}!`, "#ffe066", 22 + n * 4); hooks.points(500 * n * n, at.x, at.y + 6); r.p.addSuper(14 * n); sound.playPowerup();
  }

  // Everybody you knock off a boat wakes up and is fine: some bob off in a ring, some swim for shore, some have a jetpack.
  save(sheet, x, alt) {
    const fly = /pigeon|tomcat/i.test(sheet), q = Math.random(), mode = fly && q < 0.6 ? "jet" : SWIM.includes(sheet) && ok(ART.swim) && q < 0.62 ? "swim" : q > 0.9 && !fly ? "jet" : "ring";
    if (this.saved.length > 9) this.saved.shift(); this.saved.push({ sheet, x, alt: Math.max(alt, this.water(x)) + 30, va: 420, t: 0, wet: 0, mode, ring: ["ring_tube", "ring_life", "ring_duck"][Math.floor(Math.random() * 3)], seed: Math.random() * 9 });
  }
  moveSaved(q, dt, roll) {
    q.t += dt; q.x -= roll * (q.wet ? 0.55 : 0.3);
    if (q.mode === "jet" && q.t > 0.45) { q.va = Math.min(420, (q.va || 0) + 700 * dt); q.alt += q.va * dt; q.x += (260 + q.t * 90) * dt; return; } // up, up and away
    if (!q.wet) { q.va -= 1300 * dt; q.alt += q.va * dt; if (q.alt <= this.water(q.x) && q.va < 0) { q.wet = 0.001; this.splash(q.x, 16, 1.1); } return; }
    q.wet += dt; q.alt = this.water(q.x); if (q.mode === "swim") { q.x += 90 * dt; if (Math.random() < dt * 9) this.splash(q.x + 26, 2, 0.5); }
  }
  drawSaved(ctx, time) {
    for (const q of this.saved) {
      const at = project(q.x, q.alt, PLANE), s = at.s * 0.62; ctx.save(); ctx.translate(at.x, at.y);
      if (q.mode === "jet") {
        ctx.rotate(q.t > 0.45 ? 0.2 : 0); ctx.scale(s, s); const jp = ART.boat_jet;
        if (q.t > 0.45) for (const f of [-64, -36]) { ctx.save(); ctx.translate(f, -74); ctx.rotate(Math.PI / 2); drawFire(ctx, "boost", time + f, 90); ctx.restore(); }
        if (ok(jp)) ctx.drawImage(jp, -86, -176, 80, 93); drawCheer(ctx, q.sheet, 1, 0.8);
      } else if (q.mode === "swim" && q.wet) {
        const i = SWIM.indexOf(q.sheet), im = ART.swim, cw = im.naturalWidth / 5, ch = im.naturalHeight / 2, k = 118 / cw, beat = Math.floor(q.t * 3.4) % 2; ctx.rotate(Math.sin(time * 4 + q.seed) * 0.05 + this.tilt(q.x)); ctx.drawImage(im, i * cw, beat * ch, cw, ch, -cw * k / 2, -ch * k * 0.86 + Math.sin(time * 6.8) * 2, cw * k, ch * k);
      } else if (!q.wet) { ctx.scale(s, s); ctx.rotate(Math.sin(q.t * 9) * 0.25); drawCheer(ctx, q.sheet, 1, 0.8); }
      else { // sitting in a ring: the back of it, then him, then the front of it
        const im = ART[q.ring], w = 118, h = ok(im) ? w * im.naturalHeight / im.naturalWidth : 60, cut = q.ring === "ring_duck" ? 0.56 : 0.5; ctx.rotate(Math.sin(time * 2.2 + q.seed) * 0.08 + this.tilt(q.x)); const y0 = -h * 0.62;
        if (ok(im)) ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * cut, -w / 2, y0, w, h * cut);
        ctx.save(); ctx.beginPath(); ctx.rect(-90, -260, 180, 260 + y0 + h * (cut + 0.12)); ctx.clip(); ctx.translate(0, 34 + Math.sin(time * 5 + q.seed) * 2); ctx.scale(s, s); drawCheer(ctx, q.sheet, Math.sin(time * 1.6 + q.seed) > 0.2 ? 1 : 0, 0.8); ctx.restore();
        if (ok(im)) ctx.drawImage(im, 0, im.naturalHeight * cut, im.naturalWidth, im.naturalHeight * (1 - cut), -w / 2, y0 + h * cut, w, h * (1 - cut));
      }
      ctx.restore(); if (q.t < 2) drawConfetti(ctx, at.x, at.y - 60, q.t - 0.2, q.seed, 1e9, 14);
    }
  }

  gunAt(r) { const b = HERO_BOAT, w = b.w * BS, h = w * b.k; return { x: r.x + (b.gun[0] - 0.5) * w, alt: r.alt + (b.line - b.gun[1]) * h }; }

  // The gun swings to the best target ahead, so thumbs only have to drive.
  aim(r) {
    const g = this.gunAt(r); let best = null, score = 1e9;
    for (const e of this.foes) {
      const def = FOES[e.kind], dx = e.x - g.x, da = this.middle(e) - g.alt;
      if (e.hp <= 0 || def.ramp || dx < 60 || e.x > 1255 || Math.abs(da) > dx * 1.2) continue;
      if (def.float && dx > (def.loot ? 330 : 520)) continue; // floating things only once they are close
      const s = dx + Math.abs(da) * 0.7 + (def.float ? 120 : 0) + (def.art ? 160 : 0);
      if (s < score) { score = s; best = Math.atan2(da, dx); }
    }
    return best === null ? 0 : best;
  }

  middle(e) { const d = FOES[e.kind]; return e.alt + (d.float ? 20 : d.art ? 52 : 28); }

  shoot(r) {
    const p = r.p;
    if (r.cd > 0 || r.down > 0) return;
    const rapid = p.rapidTimer > 0, magic = rideMagic(p), g = this.gunAt(r), a = this.aim(r);
    r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.62 : 0.9); r.ang = a;
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0);
    for (const s of rapid ? [-0.08, 0, 0.08] : [0]) this.shots.push({ x: g.x + 20, alt: g.alt + Math.sin(a) * 30, z: r.z, vx: Math.cos(a + s) * 1180, va: Math.sin(a + s) * 1180, good: true, dmg, r, life: 1.3, color: KINDS[magic].color, magic, born: 1.3, seed: Math.random() });
    r.muzzle = 0.07;
    r.kind = magic; sound.playMagic(magic);
  }

  // -------------------------------------------------------------- everybody else
  spawnFoe(o) {
    super.spawnFoe(o);
    const e = this.foes[this.foes.length - 1], def = FOES[e.kind];
    if (def.float) e.x = 1440;
    if (def.boat) { e.alt = this.water(e.x); e.stay = def.art ? 40 : def.chase ? 3.4 : 9; e.drop = 1.5; }
    if (def.chase && def.boat) { e.x = -260; sound.playWarning(); }
  }

  moveFoe(e, dt) {
    const def = FOES[e.kind];
    if (!def.boat && !def.float) { e.base = Math.max(e.base, 130); super.moveFoe(e, dt); return; } // jetpack gang, kept above the waves
    e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atk = Math.max(0, (e.atk || 0) - dt);
    const r = this.nearestRider(e);
    if (def.float) {
      e.x -= (this.speed + (e.push || 0)) * dt;
      if (e.va !== undefined) { e.va -= 1100 * dt; e.alt += e.va * dt; if (e.alt <= this.water(e.x)) { e.va = undefined; this.splash(e.x, 10); } }
      else e.alt = this.water(e.x);
    } else {
      if (def.chase) { // sits behind you honking for a second, then guns it straight through
        e.stay -= dt; e.x = e.stay > 1.7 ? lerp(e.x, 60, Math.min(1, dt * 3)) : e.x + 640 * dt;
        if (e.x > 1500) e.hp = 0, e.gone = true;
      } else if (def.ram) e.x -= def.speed * dt;
      else {
        e.stay -= dt;
        const tx = e.stay > 0 ? def.hold + e.hx * 0.5 + Math.sin(e.t * 0.8) * (def.art ? 70 : 55) : -500;
        e.x += clamp(tx - e.x, -330 * dt, 330 * dt);
      }
      if (!def.art) for (const o of this.foes) if (o !== e && o.hp > 0 && FOES[o.kind].hold && def.hold && Math.abs(o.x - e.x) < 260) e.hx += (e.x >= o.x ? 1 : -1) * dt * 240;
      e.hx = clamp(e.hx, -420, 420);
      e.alt = this.water(e.x);
      if (Math.random() < dt * 20) this.splash(e.x + (def.chase ? -74 : 74), 1, 0.6);
      if (def.fire && e.x < 1200 && e.x > 420) {
        e.fire -= dt;
        if (e.fire <= 0 && r) {
          e.fire = def.fire + Math.random() * 0.7; e.atk = 0.3; sound.playLaser();
          for (const v of def.spread ? [0, 90, 185] : [0]) this.fireAt({ x: e.x - 74 * def.size, alt: e.alt + 6, z: e.z }, 430, v);
        }
      }
      if (def.barrels && e.x < 1150 && e.stay > 0) { // Gator rolls his toxic barrels off the bow
        e.drop -= dt;
        if (e.drop <= 0) { e.drop = def.barrels * (e.hp < e.maxHp * 0.5 ? 0.7 : 1); this.foes.push({ kind: "barrel", d: 0, z: PLANE, x: e.x - 150, alt: e.alt + 70, va: 330, push: 60, hp: 2, maxHp: 2, t: 0, flash: 0, base: 0, hx: 0, off: 0, stay: 9 }); }
      }
    }
    for (const rr of this.upRiders()) this.bump(e, def, rr);
  }

  bump(e, def, r) {
    if (e.hp <= 0 || this.done || def.ramp) return;
    const dx = Math.abs(e.x - r.x), wide = def.float ? def.half * 0.62 + 44 : (def.half * 0.9 + 74) * BS, tall = def.float ? def.tall * 0.62 : 38 * def.size;
    if (dx > wide || r.alt > e.alt + tall) return;
    if (def.loot) { e.hp = 0; this.crack(e, r); return; }
    // Coming down on top of something is an attack, and it bounces you back up.
    if (r.air && r.vy < 0 && r.alt > e.alt + tall * 0.35 && !def.blast) {
      r.vy = 560; const at = project(e.x, e.alt + 90, e.z);
      this.env.fx.addPopup(at.x, at.y, "STOMP!", "#ffd166", 20); this.env.fx.shake(8, 0.2);
      this.hitFoe(e, 6, r); return;
    }
    if (r.surge > 0 && !def.art) { this.env.fx.shake(9, 0.2); this.hitFoe(e, 8, r); return; }
    if (this.hurt(r)) { if (def.art) r.vx = -700; else this.hitFoe(e, def.float ? 99 : 3, r); }
  }

  crack(e, r) {
    const at = project(e.x, e.alt + 40, e.z), { hooks, fx } = this.env;
    sound.playCrateBreak(); fx.burstDebris(at.x, at.y, 12, ["#8a5a33", "#c08a52", "#5c3a20"]); this.splash(e.x, 8);
    if (FOES[e.kind].loot) for (let i = 0; i < 3; i++) hooks.vial(at.x + (i - 1) * 24, at.y - i * 16);
    else hooks.kill(FOES[e.kind].score, at.x, at.y - 30);
    if (r) r.p.addSuper(4);
  }

  hitFoe(e, dmg, r) {
    const def = FOES[e.kind]; if (e.hp <= 0 || def.ramp) return;
    if ((def.loot || def.wood) && e.hp - dmg <= 0) { e.hp = 0; this.crack(e, r); return; }
    super.hitFoe(e, dmg, r);
    if (e.hp > 0) return;
    if (def.sheet) { this.chutes.pop(); this.save(def.sheet, e.x, e.alt); } // no parachutes over the water
    this.splash(e.x, def.art ? 60 : 20, 1.3);
    if (def.blast) for (const o of this.foes) if (o !== e && o.hp > 0 && Math.abs(o.x - e.x) < def.blast) this.hitFoe(o, 5, r); // mines take the neighbors with them
  }

  // -------------------------------------------------------------- drawing
  drawSky(ctx, time) {
    const img = ART.harbor;
    ctx.fillStyle = "#16242c"; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (ok(img)) { const w = img.naturalWidth, x0 = -((this.sea * 0.05) % w); for (let x = x0; x < W + 20; x += w) ctx.drawImage(img, x, -14, w + 1, 620); }
    // The shipwreck goes by on the last stretch. Level 3's missing part went down with it.
    const wreck = ART.shipwreck;
    if (ok(wreck) && this.wreck !== null) {
      const x = this.wreck;
      if (x > -1100) {
        const w = 1000, h = w * wreck.naturalHeight / wreck.naturalWidth;
        ctx.drawImage(wreck, x, 498 - h, w, h);
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(time * 3.4); ctx.fillStyle = "#ff4a34"; ctx.beginPath(); ctx.arc(x + w * 0.619, 498 - h * 0.785, 7, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    this.strip(ctx, wave("far", 0.4, "#2a444f", "#182c36", "#5d828c", 0.92), this.sea * 0.42, 474);
    this.strip(ctx, wave("mid", 0.7, "#223f4d", "#12252f", "#6d95a0", 0.95), this.sea * 0.7, 518);
    this.strip(ctx, wave("back", 1, "#1d3a49", "#0e1f28", "#86adb7", 0.96), this.sea, 558); // behind the boats
  }

  strip(ctx, img, scroll, y) {
    for (let x = -(((scroll % TILE) + TILE) % TILE); x < W + 20; x += TILE) ctx.drawImage(img, Math.floor(x), y);
  }

  drawForeground(ctx) {
    this.drawSaved(ctx, this.env.state.time);
    // Water in front of the hulls, sliding with the boats. It is lined up with swell(), so they really float in it.
    const s = project(0, 0, PLANE).s, y = project(0, SEA, PLANE).y - 24;
    const scroll = this.sea + 640 - 640 / s;
    ctx.save(); ctx.scale(1, 1);
    for (let x = -(((scroll % TILE) + TILE) % TILE); x * s < W + 40; x += TILE) ctx.drawImage(wave("front", 1, "rgba(34,72,86,0.84)", "#0a1820", "#b9dbe2", 1), x * s, y, TILE * s + 1, 190);
    ctx.fillStyle = "#e4f6fa";
    for (const d of this.drops) { const at = project(d.x, d.alt, PLANE); ctx.globalAlpha = Math.min(0.85, d.t * 1.6); ctx.beginPath(); ctx.arc(at.x, at.y, d.r, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // A hull with somebody sitting in it. dir 1 = faces the way the picture faces.
  hull(ctx, spec, w, driver) {
    const img = ART[spec.art], h = w * spec.k, x0 = -w / 2, y0 = -h * spec.line;
    if (!ok(img)) return;
    ctx.drawImage(img, x0, y0, w, h);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0 - 200, -600); // only what is above the rim shows
    spec.rim.forEach(([a, b], i) => { if (!i) ctx.lineTo(x0 - 200, y0 + b * h); ctx.lineTo(x0 + a * w, y0 + b * h); });
    ctx.lineTo(x0 + w + 200, -600); ctx.closePath(); ctx.clip();
    driver(x0, y0, h); ctx.restore();
  }

  foam(ctx, x, w, dir, big = 1) { // churned water where the hull meets the sea
    ctx.fillStyle = "rgba(226,244,248,0.5)";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x - dir * w * (0.42 + i * 0.16), 5 + i, w * (0.17 - i * 0.02), (9 - i * 1.6) * big, 0, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x + dir * w * 0.2, 6, w * 0.24, 6 * big, 0, 0, 7); ctx.fill();
  }

  drawRider(ctx, r, i, time) {
    const p = r.p, at = project(r.x, r.alt - (r.slap > 0 ? Math.sin(r.slap / 0.22 * Math.PI) * 9 : 0), r.z), b = HERO_BOAT, w = b.w, h = w * b.k;
    if (p.invulnTimer > 0 && r.surge <= 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s * BS, at.s * BS);
    if (!r.air && !r.ramp) this.foam(ctx, 0, w, 1, r.surge > 0 ? 1.7 : 1);
    if (r.big) { ctx.translate(0, -50); ctx.rotate((r.lean || 0) + (r.spin || 0)); ctx.translate(0, 50); } else ctx.rotate(r.lean || 0);
    if (r.surge > 0) { ctx.save(); ctx.translate(-w * 0.46, -h * 0.1); ctx.scale(-1, 1); drawFire(ctx, "boost", time, 190); ctx.restore(); }
    const id = BIKE.col[p.characterId] === undefined ? "cockatoo" : p.characterId, col = BIKE.col[id], art = ART[`ride_${id}`];
    this.hull(ctx, b, w, (x0, y0, hh) => {
      if (!ok(art)) return;
      // The bike picture with the bike hidden: everything under the belt is inside the boat.
      const k = 0.5, cut = 214, sx = (Math.floor(time * 12 + i * 2) % 6) * BIKE.cw, wide = id === "betto" ? 440 : 412;
      ctx.translate(x0 + w * 0.4 - 285 * k, y0 + hh * 0.475 - cut * k); ctx.scale(k, k);
      ctx.beginPath(); ctx.moveTo(-9, -99); ctx.lineTo(wide + 40, -99); ctx.lineTo(wide + 40, 186); ctx.lineTo(wide, 192); ctx.lineTo(wide, cut); ctx.lineTo(-9, cut); ctx.clip();
      { const q = art.q || 1; ctx.drawImage(art, sx * q, 0, BIKE.cw * q, BIKE.ch * q, 0, 0, BIKE.cw, BIKE.ch); }
      if (this.env.talking && this.env.talking(p.characterId)) flapRider(ctx, art, col, sx, talkOpen(time));
    });
    if (r.muzzle > 0) { ctx.save(); ctx.translate((b.gun[0] - 0.5) * w - 14, (b.gun[1] - b.line + 0.02) * h); ctx.scale(-1, 1); ctx.rotate((r.ang || 0) + Math.PI); drawBurst(ctx, r.kind || "wind", 14, 0, 88, 1 - r.muzzle / 0.07); ctx.restore(); }
    if (p.shieldCharges > 0) { ctx.strokeStyle = "rgba(139,242,153,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -62, 176, 104, 0, 0, 7); ctx.stroke(); }
    if (r.flash > 0) { ctx.fillStyle = `rgba(255,70,50,${r.flash * 1.6})`; ctx.beginPath(); ctx.ellipse(0, -52, 160, 88, 0, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
    if (this.riders.length > 1) {
      const y = at.y - 116 * at.s;
      ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(at.x - 15, y, 30, 17);
      ctx.fillStyle = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"][i]; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(`P${i + 1}`, at.x, y + 13);
    }
  }

  drawFoe(ctx, e, time) {
    const def = FOES[e.kind];
    if (!def.boat && !def.float) { super.drawFoe(ctx, e, time); return; }
    const at = project(e.x, e.alt, e.z);
    ctx.save(); ctx.translate(at.x + (e.flash > 0 ? Math.sin(time * 90) * 3 : 0), at.y); ctx.scale(at.s, at.s);
    if (def.ramp) { const im = ART[def.float]; if (ok(im)) { const k = def.w / (im.naturalWidth * 0.93); ctx.drawImage(im, -im.naturalWidth * k / 2, def.sink - im.naturalHeight * k, im.naturalWidth * k, im.naturalHeight * k); } ctx.restore(); return; }
    if (def.float) {
      const img = ART[def.float];
      if (ok(img)) {
        const h = def.tall * 1.3, w = h * img.naturalWidth / img.naturalHeight;
        ctx.rotate(Math.sin(time * 1.9 + e.d) * 0.09 + this.tilt(e.x));
        if (def.blast) { ctx.globalAlpha = 0.6 + 0.35 * Math.sin(time * 9); ctx.drawImage(glow(def.slime ? "125,255,90" : "255,74,52"), -h * 1.2, -h * 1.55, h * 2.4, h * 2.4); ctx.globalAlpha = 1; }
        ctx.drawImage(img, -w / 2, -h * 0.8, w, h);
      }
      ctx.restore(); return;
    }
    const dir = def.chase ? 1 : -1, w = BAD_BOAT.w * def.size; ctx.scale(BS, BS);
    this.foam(ctx, 0, w, dir);
    ctx.scale(-dir, 1); // the picture faces left
    ctx.rotate(-dir * this.tilt(e.x) + (def.ram || (def.chase && e.stay < 1.7) ? 0.07 : 0));
    this.hull(ctx, BAD_BOAT, w, (x0, y0, h) => {
      ctx.translate(x0 + w * 0.56, y0 + h * 0.6);
      if (def.art) { const img = ART[def.art], hh = 172; if (ok(img)) ctx.drawImage(img, -hh * 0.56, -hh * 0.86, hh * img.naturalWidth / img.naturalHeight, hh); }
      else this.env.assets.drawSpriteFrame(ctx, def.sheet, e.atk > 0 ? "atk1" : "run0", 0, 34, { facing: -1, scale: FOE_SCALE, tintAlpha: e.flash > 0 ? 0.8 : 0 });
    });
    ctx.restore(); ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    if (def.art || e.hp < e.maxHp) { const y = def.art ? -126 : -72; ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(-46, y, 92, 8); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-45, y + 1, 90 * Math.max(0, e.hp / e.maxHp), 6); }
    ctx.restore();
  }

  drawWarnings(ctx, time, kind) {
    if (this.teachT > 0 && this.teachT < 9.6) this.drawHint(ctx, kind);
    const tail = this.foes.find((e) => FOES[e.kind].boat && FOES[e.kind].chase && e.stay > 0.9 && e.hp > 0);
    if (!tail) return;
    ctx.globalAlpha = 0.65 + Math.sin(time * 16) * 0.35;
    ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.moveTo(16, 440); ctx.lineTo(44, 422); ctx.lineTo(44, 458); ctx.fill();
    ctx.font = "900 17px Inter, sans-serif"; ctx.textAlign = "left"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,8,8,0.85)";
    ctx.strokeText("BEHIND YOU! JUMP!", 52, 446); ctx.fillText("BEHIND YOU! JUMP!", 52, 446); ctx.globalAlpha = 1;
  }

  drawHint(ctx, kind) {
    const [move, jump, dash, fire, sup] = { xbox: ["LEFT STICK", "A", "B", "RT", "Y"], playstation: ["LEFT STICK", "✕", "○", "R2", "△"], touch: ["STICK", "JUMP", "DASH", "FIRE", "SUPER"] }[kind] || ["A  D", "SPACE", "SHIFT", "CLICK or F", "R"];
    const rows = [[move, "Speed up, slow down"], [jump, "Jump. Hold to go higher"], [dash, "Ram them"], [fire, "Bow gun. It aims itself"], [{ xbox: "LT", playstation: "L2", touch: "BOMB" }[kind] || "RIGHT CLICK or G", "Throw a bomb"], [sup, "Super move"]];
    ctx.globalAlpha = Math.min(1, this.teachT, (9.6 - this.teachT) * 3);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(W / 2 - 235, 130, 470, 181, 12); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    rows.forEach(([k, v], i) => {
      ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, W / 2 - 40, 159 + i * 27);
      ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, W / 2 - 20, 159 + i * 27);
    });
    ctx.globalAlpha = 1;
  }
}
