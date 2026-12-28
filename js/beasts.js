// THE SECRET BOOK OF MONSTERS AND ALIENS: Mike Milo's creatures, loose in the city.
// One comes in like a bull, runs down heroes and Syndicate alike, skids round and comes back. After a few charges it leaves,
// unless somebody knocks it out. You can jump over them, and land on their backs.
// Art: assets/beasts/<kind>.webp, six drawings 3 x 2, facing right, feet on the bottom line: run, run, run / attack, hurt, knocked out.
import { Enemy } from "./entities.js?v=542";
import { GROUND_Y } from "./level.js?v=542";
import { sound } from "./audio.js?v=542";

const D = 1.7; // the art is drawn this much bigger than the game shows it
//             name, cell w, cell h, height, length, speed, toughness
const B = {
  rhino: { name: "RHINO RABBIT", w: 517, h: 420, tall: 230, len: 264, speed: 560, hp: 14 },
  dayfronger: { name: "DAYFRONGER", w: 559, h: 401, tall: 170, len: 326, speed: 520, hp: 10 },
  wartdeer: { name: "WART DEER", w: 493, h: 379, tall: 190, len: 265, speed: 470, hp: 13 },
  pitlizard: { name: "PIT LIZARD", w: 534, h: 380, tall: 165, len: 294, speed: 430, hp: 12 },
  skilotten: { name: "SKILOTTEN", w: 392, h: 334, tall: 190, len: 215, speed: 380, hp: 16 },
  glizzen: { name: "GLIZZEN", w: 356, h: 296, tall: 170, len: 171, speed: 330, hp: 13 },
  bedrosian: { name: "BEDROSIAN", w: 473, h: 357, tall: 190, len: 267, speed: 430, hp: 14 },
  androxa: { name: "ANDROXA", w: 533, h: 378, tall: 150, len: 311, speed: 560, hp: 9 },
  forwarder: { name: "FORWARDER", w: 596, h: 423, tall: 165, len: 322, speed: 520, hp: 14 },
  deathflower: { name: "DEATH FLOWER", w: 615, h: 388, tall: 150, len: 350, speed: 440, hp: 12 },
  hutasius: { name: "HUTASIUS", w: 524, h: 370, tall: 185, len: 306, speed: 540, hp: 9 },
  desorcius: { name: "PLODDING DESORCIUS", w: 571, h: 432, tall: 200, len: 331, speed: 360, hp: 18 },
  grognid: { name: "GROGNID", w: 463, h: 344, tall: 195, len: 246, speed: 470, hp: 15 },
  axflax: { name: "AXFLAX", w: 557, h: 399, tall: 200, len: 308, speed: 460, hp: 10 },
  vendlesneeve: { name: "VENDLESNEEVE", w: 452, h: 338, tall: 190, len: 220, speed: 400, hp: 13 },
  beuborn: { name: "BEUBORN", w: 424, h: 362, tall: 200, len: 216, speed: 400, hp: 11 },
  batonian: { name: "BATONIAN", w: 420, h: 339, tall: 170, len: 220, speed: 520, hp: 9 },
  goat: { name: "CYCLOPS GOAT", w: 434, h: 363, tall: 165, len: 252, speed: 560, hp: 9 },
  petulian: { name: "PETULIAN", w: 449, h: 373, tall: 215, len: 188, speed: 420, hp: 12 },
  sneed: { name: "PILIATED SNEED", w: 526, h: 427, tall: 230, len: 303, speed: 580, hp: 10 },
  kliniac: { name: "KLINIAC TREE KILLER", w: 608, h: 453, tall: 250, len: 345, speed: 380, hp: 18 },
  alagalasaur: { name: "ZOMBIFIED ALAGALASAUR", w: 786, h: 488, tall: 190, len: 429, speed: 430, hp: 14 },
  fozklep: { name: "FOZKLEP", w: 512, h: 375, tall: 180, len: 279, speed: 500, hp: 11 },
  xathrax: { name: "XATHRAX", w: 547, h: 414, tall: 230, len: 260, speed: 520, hp: 15 }
};
export const KINDS_OF_BEAST = Object.keys(B);
const LEVELS = [ // which street has which
  ["rhino", "dayfronger", "wartdeer", "pitlizard"], ["skilotten", "glizzen", "bedrosian", "androxa"], ["forwarder", "deathflower", "hutasius", "desorcius"], ["grognid", "axflax", "vendlesneeve", "beuborn"],
  ["batonian", "goat", "petulian", "sneed"], ["kliniac", "alagalasaur", "fozklep", "wartdeer"], ["xathrax", "rhino", "grognid", "bedrosian"], []
];
const pics = {}; const pic = (k) => { if (!pics[k]) { pics[k] = new Image(); pics[k].src = `assets/beasts/${k}.webp?v=542`; } const i = pics[k]; return i.complete && i.naturalWidth ? i : null; };
const rnd = (a, b) => a + Math.random() * (b - a), hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const WILD = { downs: [], level: null, spots: [], n: 0, soon: null, hordeDone: false };

export class Beast extends Enemy {
  constructor(kind, x, dir, size = 1, tough = 0) {
    super({ type: "beast", x, y: GROUND_Y });
    const b = B[kind]; this.kind = kind; this.beast = b; this.size = size; this.fly = b.fly || 0;
    this.sz = 1; this.giant = 1; this.isBug = false; // giant: you can land on it (stompGiants in js/game.js)
    this.w = Math.round(b.len * 0.6 * size); this.h = Math.round(b.tall * 0.66 * size);
    this.x = x - this.w / 2; this.groundY = GROUND_Y; this.lift = this.fly ? 130 : 0; this.y = GROUND_Y - this.h - this.lift; this.onGround = true; this.vy = 0;
    this.hp = this.maxHp = Math.round(b.hp * (size < 1 ? 0.6 : 1)) + tough; this.scoreValue = 900; this.speed = b.speed * (size < 1 ? 0.82 : 1); this.contactDamage = 1;
    this.facing = this.visualFacing = dir; this.vx = dir * this.speed; this.state = "run"; this.left = 4; this.runT = 0; this.stateT = 0; this.flinch = 0; this.wasHit = {}; this.speed0 = this.speed; this.characterId = "beast"; this.turnTimer = 0;
  }
  get footX() { return this.x + this.w / 2; }
  get footY() { return this.y + this.h; }
  get hitbox() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  get punchHitbox() { return null; }

  damage(amount, dir, fx, src) {
    if (this.dead) return false;
    this.hp -= this.freezeTimer > 0 ? Math.ceil(amount * 1.5) : amount; this.hitFlash = 0.14; this.flinch += amount; if (src === "syndicate") this.spite = 3;
    if (fx) fx.burstSparks(this.cx, this.cy, 8, "#ffd98a");
    if (this.hp <= 0) {
      this.dead = true; WILD.downs.push({ kind: this.kind, x: this.cx, y: this.y + this.h, f: this.facing, t: 0, vy: this.lift > 20 ? 0 : -260, vx: (dir || this.facing) * 170, size: this.size }); if (WILD.downs.length > 5) WILD.downs.shift();
      sound.playCreature(this.pitch() * 0.8, 0.9); sound.playLand(); if (fx) { fx.shake(9, 0.22); fx.burstDust(this.cx, GROUND_Y, 18, "#cbbba4"); fx.addPopup(this.cx, this.y - 16, "OUT COLD!", "#ffe28a", 18); }
      return true;
    }
    if (this.flinch >= 4 && this.state !== "hurt") { this.flinch = 0; this.state = "hurt"; this.stateT = 0.42; this.vx = (dir || -this.facing) * 90; sound.playCreature(this.pitch() * 1.25, 0.6); }
    else sound.playHit(false);
    return false;
  }
  pitch() { return Math.max(0.6, Math.min(1.5, 190 / (this.beast.tall * this.size))); }

  update(dt, target, projectiles, fx) {
    if (this.freezeTimer > 0 || this.stunTimer > 0 || this.glueTimer > 0) { this.think(dt, target, projectiles, fx); return; } // frozen, stunned and glued like anybody
    this.animTime += dt; this.hitFlash = Math.max(0, this.hitFlash - dt); this.stateT -= dt; this.flinch = Math.max(0, this.flinch - dt * 1.5); this.squash = Math.max(0, (this.squash || 0) - dt);
    if (this.burnTimer > 0) { this.burnTimer -= dt; this.burnTick += dt; if (this.burnTick > 0.72) { this.burnTick = 0; if (this.damage(1, 0, fx)) return; } }
    for (const k in this.wasHit) if ((this.wasHit[k] -= dt) <= 0) delete this.wasHit[k];
    const W = Beast.world, view = Enemy.view;
    if (this.state === "run") {
      const want = this.facing * this.speed; this.vx += Math.max(-1500 * dt, Math.min(1500 * dt, want - this.vx)); this.runT += Math.abs(this.vx) * dt / (this.beast.len * this.size * 0.42);
      // whoever is nearest and in front is what it runs at
      const ahead = W.all().filter((o) => (o.footX ?? o.cx) !== undefined && ((o.footX ?? o.cx) - this.cx) * this.facing > -this.w * 0.4).map((o) => ((o.footX ?? o.cx) - this.cx) * this.facing);
      this.near = Math.min(9999, ...ahead);
      if (this.leaving) { if (this.x > view.right + 260 || this.x + this.w < view.left - 260) { this.dead = this.gone = true; return; } }
      else if (this.near > 9000 || this.near > 620) { // it ran past everybody
        this.past = (this.past || 0) + Math.abs(this.vx) * dt;
        const edge = this.facing > 0 ? this.cx > view.right - 60 : this.cx < view.left + 60;
        if (this.past > 300 || edge) this.turnRound(fx);
      } else this.past = 0;
    } else if (this.state === "skid") {
      this.vx *= Math.pow(0.02, dt); if (fx && Math.random() < 0.5) fx.burstDust(this.cx + this.facing * this.w * 0.3, GROUND_Y, 2, "#cbbba4");
      if (this.stateT <= 0) { this.facing *= -1; this.state = "roar"; this.stateT = 0.62; this.vx = 0; sound.playCreature(this.pitch(), 1); if (fx) { fx.shake(4, 0.25); if (!this.fly) fx.burstDust(this.cx - this.facing * 40, GROUND_Y, 8, "#cbbba4"); } }
    } else if (this.stateT <= 0) { // done roaring, or done hurting
      const all = W.all(); if (this.state === "hurt" && all.length) { let best = all[0]; for (const o of all) if (Math.abs((o.footX ?? o.cx) - this.cx) < Math.abs((best.footX ?? best.cx) - this.cx)) best = o; this.facing = (best.footX ?? best.cx) < this.cx ? -1 : 1; }
      this.state = "run"; this.past = 0;
    } else this.vx *= Math.pow(0.05, dt);
    this.x += this.vx * dt; this.x = Math.max(W.min - 500, Math.min(W.max + 500, this.x));
    if (this.fly) { const low = this.state === "run" && this.near < 420 ? 14 : 150; this.lift += (low - this.lift) * Math.min(1, dt * 3.4); }
    this.y = GROUND_Y - this.h - this.lift; this.visualFacing = this.facing; this.warnLeft = 0;
    // down goes the Syndicate
    if (this.state === "run" && Math.abs(this.vx) > this.speed * 0.4) for (const o of W.foes()) {
      if (o === this || o.dead || o.flankWaiting || this.wasHit[o.id] || !hit(this, o)) continue; this.wasHit[o.id] = 1.1; const d = this.facing;
      if (o.beast) { this.turnRound(fx); break; }
      sound.playPunchHit ? sound.playPunchHit() : sound.playHit(false); if (fx) { fx.shake(6, 0.14); fx.addShockwave(o.cx, o.cy, 60, "#ffb84d"); }
      const down = o.damage(3, d, fx); if (!down && o.type !== "turret") { o.vx = d * 420; o.repulseVx = d * 620; if (o.onGround !== undefined) { o.vy = -430; o.onGround = false; } o.applyStatus("stun", 1.2); } else if (down) W.trampled(o);
    }
  }
  turnRound(fx) {
    if (--this.left <= 0) { this.leaving = true; return; }
    this.past = 0; this.state = "skid"; this.stateT = 0.42;
  }
}
Beast.world = { all: () => [], foes: () => [], trampled: () => {}, min: 0, max: 1e6 };

const banner = (name) => (/^[AEIOU]/.test(name) ? "AN " : "A ") + name + "!";
// Called every frame of play. api: { state, live(), busy(), locked(), banner(sub, main), smash(beast), trampled(en), aabb }
export function updateBeasts(dt, fx, api) {
  const st = api.state, L = st.level, p = st.player; if (!L || !p) return;
  if (WILD.level !== L) { // a new street or a new floor of a building
    WILD.level = L; WILD.downs = []; WILD.soon = null; WILD.n = 0; WILD.hordeDone = false; WILD.spots = [];
    const set = LEVELS[st.levelIndex] || [];
    if (L.isRaid || L.isSky || !set.length) WILD.set = [];
    else if (L.isHallway) { // the buildings have them too: every kind gets a turn, one a floor
      const key = `${st.levelIndex}${L.hallDoor && L.hallDoor.id}${Math.round((L.hallDoor && L.hallDoor.x) || 0)}`; let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      WILD.set = [KINDS_OF_BEAST[(h + (L.hallFloor || 1) * 7) % KINDS_OF_BEAST.length]]; WILD.spots = [L.worldWidth * 0.42];
    } else {
      WILD.set = set; const end = Math.min(L.bossArena && L.bossArena.left < 9e5 ? L.bossArena.left : 9e9, L.worldWidth || 9e9) - 700; for (let x = st.levelIndex ? 1500 : 2500; x < end; x += 2150) WILD.spots.push(x);
      if (st.levelIndex === 0) for (const k of set) pic(k);
    }
    WILD.spots = WILD.spots.filter((x) => x > p.footX + 60); for (const k of WILD.set) pic(k);
  }
  const live = api.live(), foes = st.enemies, wild = foes.filter((e) => e.beast && !e.dead);
  Beast.world = { all: () => [...live, ...foes.filter((e) => !e.dead && !e.beast && !e.flankWaiting && Math.abs(e.cx - p.footX) < 900)], foes: () => foes, trampled: api.trampled, min: 0, max: L.worldWidth || 1e6 };
  if (WILD.set.length && !wild.length && !WILD.soon && !api.locked()) {
    let go = false; if (WILD.spots.length && p.footX >= WILD.spots[0]) { WILD.spots.shift(); go = true; }
    if (!L.isHallway && st.horde && st.horde.active && !WILD.hordeDone && st.horde.spawned >= 9) { WILD.hordeDone = true; go = true; } // right in the middle of a rush
    if (go) { const kind = WILD.set[WILD.n++ % WILD.set.length]; pic(kind); WILD.soon = { kind, t: 1.5, dir: Math.random() < 0.7 ? -1 : 1 }; const b = B[kind]; api.banner("LOOK OUT! SOMETHING IS LOOSE!", banner(b.name)); sound.playCreature(Math.max(0.6, 190 / b.tall), 0.7); }
  }
  if (WILD.soon) {
    const s = WILD.soon; s.t -= dt; if (Math.random() < dt * 9) fx.shake(3, 0.1);
    if (s.t <= 0 && api.locked()) WILD.soon = null;
    else if (s.t <= 0 && pic(s.kind)) {
      const v = Enemy.view, x = s.dir < 0 ? v.right + 170 : v.left - 170; const en = new Beast(s.kind, x, s.dir, L.isHallway ? 0.82 : 1, Math.round((st.levelIndex || 0) * 1.5)); if (L.isHallway) en.left = 5; foes.push(en); sound.playCreature(en.pitch(), 1); WILD.soon = null;
    }
  }
  for (const b of wild) {
    if (b.state === "run") api.smash(b);
    for (const e of foes) { if (e.beast || e.dead || !e.punchHitbox || b.wasHit["f" + e.id]) continue; if (hit(e.punchHitbox, b)) { b.wasHit["f" + e.id] = 0.6; if (b.damage(1, e.facing, fx, "syndicate")) break; } }
    if (b.dead) continue;
    for (let i = st.projectiles.length - 1; i >= 0; i--) { const s = st.projectiles[i]; if (s.friendly || !hit(b, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) continue; st.projectiles.splice(i, 1); if (b.damage(1, Math.sign(s.vx) || 1, fx, "syndicate")) break; }
  }
  for (const d of WILD.downs) { d.t += dt; d.vy += 1700 * dt; d.y += d.vy * dt; if (d.y >= GROUND_Y) { if (d.vy > 200) { fx.burstDust(d.x, GROUND_Y, 10, "#cbbba4"); d.vy = -d.vy * 0.25; } else d.vy = 0; d.y = GROUND_Y; } d.x += d.vx * dt; d.vx *= Math.pow(d.y >= GROUND_Y ? 0.02 : 0.6, dt); }
  WILD.downs = WILD.downs.filter((d) => d.t < 5);
}
// The Syndicate goes for whatever is closest: you, or the thing that just ran over their friend.
export function closerBeast(en, target) {
  if (en.beast) return target; let best = target, d = Math.abs(target.footX - en.cx) - 40;
  for (const b of Beast.world.foes()) if (b.beast && !b.dead && Math.abs(b.cx - en.cx) < Math.min(d, 420)) { d = Math.abs(b.cx - en.cx); best = b; }
  return best;
}

function frame(ctx, k, i, x, y, facing, size, sq, tilt) {
  const im = pic(k); if (!im) return; const b = B[k], s = size / D;
  ctx.translate(x, y); if (tilt) ctx.rotate(tilt); ctx.scale(facing * (1 + sq * 0.3), 1 - sq * 0.5); ctx.drawImage(im, (i % 3) * b.w, Math.floor(i / 3) * b.h, b.w, b.h, -b.w * s / 2, -b.h * s + 4, b.w * s, b.h * s);
}
export function drawBeastDowns(ctx, camX, W, time) {
  for (const d of WILD.downs) {
    if (Math.abs(d.x - camX - W / 2) > W) continue; const b = B[d.kind]; ctx.save(); if (d.t > 4) ctx.globalAlpha = 5 - d.t;
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(d.x, GROUND_Y + 3, b.len * 0.45 * d.size, 8, 0, 0, 7); ctx.fill();
    ctx.save(); frame(ctx, d.kind, 5, d.x, d.y, d.f, d.size, 0, 0); ctx.restore();
    if (d.t > 0.4) for (let i = 0; i < 4; i++) { const a = time * 3 + i * 1.57, x = d.x + d.f * b.len * 0.3 * d.size + Math.cos(a) * 34, y = d.y - b.tall * 0.42 * d.size + Math.sin(a) * 9; ctx.fillStyle = "#ffe066"; ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 3 : 7, q = j * 0.628 - 1.57; ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } ctx.fill(); }
    ctx.restore();
  }
}
export function drawBeast(ctx, en, time) {
  const b = en.beast, foot = en.y + en.h, stuck = en.freezeTimer > 0 || en.stunTimer > 0 || en.glueTimer > 0;
  const step = en.runT % 3, i = en.state === "hurt" || stuck ? 4 : en.state === "roar" ? 3 : en.state === "skid" ? 2 : en.near < 150 && en.near > -60 ? 3 : Math.floor(step);
  const bob = en.state === "run" && !stuck ? Math.abs(Math.sin(en.runT * 1.05)) * 9 : 0, tilt = en.state === "roar" ? Math.sin(time * 40) * 0.012 : en.state === "run" && !stuck ? Math.sin(en.runT * 2.1) * 0.03 * en.facing : 0;
  ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.beginPath(); ctx.ellipse(en.cx, GROUND_Y + 3, b.len * 0.42 * en.size, 9, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); if (en.freezeTimer > 0) ctx.filter = "saturate(0.4) brightness(1.25) hue-rotate(150deg)"; frame(ctx, en.kind, i, en.cx, foot - bob, en.facing, en.size, en.squash || 0, tilt); ctx.restore();
  if (en.hitFlash > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.55; frame(ctx, en.kind, i, en.cx, foot - bob, en.facing, en.size, en.squash || 0, tilt); ctx.restore(); }
  if (en.hp < en.maxHp) { const w = 96, x = en.cx - w / 2, y = foot - b.tall * en.size - 26; ctx.save(); ctx.fillStyle = "rgba(8,12,18,0.8)"; ctx.fillRect(x - 2, y - 2, w + 4, 10); ctx.fillStyle = "#ff9f2e"; ctx.fillRect(x, y, w * Math.max(0, en.hp / en.maxHp), 6); ctx.font = "700 13px Bungee, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "#0b0f16"; ctx.strokeText(b.name, en.cx, y - 7); ctx.fillStyle = "#ffe9c2"; ctx.fillText(b.name, en.cx, y - 7); ctx.restore(); }
}
