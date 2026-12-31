// Two bosses drawn by the owner: DR. PINFEATHER (Level 5) and HOBART (Level 7). Behaviour and drawing are both in this file.
// Every attack gives a warning first, and every fight has an opening: Pinfeather gets winded, Hobart gets dazed when he hits a wall.
import { hiPic } from "./hires.js?v=580";
import { TUNE } from "./feel.js?v=580";
import { sound } from "./audio.js?v=580";
import { bossAnim, loadBossAnim } from "./bossanim.js?v=580";
import { ARENA_LEFT, ARENA_RIGHT, GROUND_Y } from "./level.js?v=580";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pics = {};
export function bossPic(name) {
  if (!pics[name]) { pics[name] = hiPic(`assets/${name}.webp?v=580`); }
  return pics[name].complete && pics[name].naturalWidth ? pics[name] : null;
}

class SyndicateBoss {
  constructor(kind, arena, maxHp, w, h) {
    this.id = `boss_${kind}`; this.bossKind = kind;
    this.arenaLeft = arena ? arena.left : ARENA_LEFT; this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = w; this.h = h; this.x = this.arenaRight - 260; this.y = -h - 40;
    this.hp = this.maxHp = maxHp; this.facing = -1; this.active = false; this.dead = false; this.hitFlash = 0; this.animTime = 0;
    this.state = "hidden"; this.stateTimer = 0; this.vx = 0; this.vy = 0; this.last = ""; this.marks = [];
  }
  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }
  get angry() { return this.hp <= this.maxHp * 0.5; }
  get grounded() { return this.y + this.h >= GROUND_Y - 0.5; }

  startIntro(fx) {
    loadBossAnim(this.bossKind);
    this.active = true; this.x = this.arenaRight - 270; this.y = -this.h - 20; this.vy = 260; this.state = "introDrop"; this.stateTimer = 1.4; this.facing = -1;
    ["boss_hobart_idle", "boss_hobart_side", "boss_pinfeather_idle", "boss_pinfeather_attack", "boss_pinfeather_side"].filter((n) => n.includes(this.bossKind)).forEach(bossPic);
    for (const k in POSES) if (k.startsWith(this.bossKind)) bossPic(POSES[k]);
    sound.playBossRoar(); fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount * (this.state === "dazed" ? 1.5 : 1) / TUNE.hardBoss); // hits count extra while he's reeling
    this.hitFlash = 0.14;
    sound.playHit(true); fx.burstSparks(this.cx, this.cy - 18, 14, this.spark); fx.shake(6, 0.12);
    if (this.hp > 0) return false;
    this.dead = true; this.marks = [];
    sound.playExplosion(true); fx.burstDebris(this.cx, this.cy, 70, this.colors); fx.addShockwave(this.cx, this.cy, 270, this.spark); fx.shake(26, 0.75);
    return true;
  }

  go(state, time) { this.state = state; this.stateTimer = this.stateLen = time; this.step = 0; }
  // Picks the next attack, never the same one twice in a row.
  choose(list) { const pool = list.filter((s) => s !== this.last); this.last = pool[Math.floor(Math.random() * pool.length)]; return this.last; }
  // A blast coming up out of the floor. Anybody standing on it gets hurt.
  blast(x, w, shockwaves, fx, colors) {
    shockwaves.push({ x: x - w / 2, y: GROUND_Y - 118, vx: 0, w, h: 118, life: 0.16, hidden: true });
    fx.addShockwave(x, GROUND_Y - 20, w * 0.95, colors[0]); fx.burstDebris(x, GROUND_Y - 26, 16, colors); fx.shake(9, 0.2);
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt; this.hitFlash = Math.max(0, this.hitFlash - dt); this.stateTimer -= dt;
    if (this.state === "introDrop") {
      this.vy += 900 * dt; this.y += this.vy * dt;
      if (this.grounded) { this.y = GROUND_Y - this.h; this.vy = 0; fx.shake(18, 0.35); fx.addShockwave(this.cx, GROUND_Y, 200, this.spark); this.go("idle", 0.8); }
      return;
    }
    this.act(dt, player, projectiles, shockwaves, fx);
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.state !== "hang" && this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = clamp(this.x, this.arenaLeft + 20, this.arenaRight - this.w - 20);
  }
}

// LEVEL 5. Small, quick, and everything he owns explodes.
export class DrPinfeatherBoss extends SyndicateBoss {
  constructor(arena, maxHp = 165) { super("pinfeather", arena, maxHp, 64, 84); this.spark = "#ffd23f"; this.colors = ["#ffd23f", "#ff7b1a", "#d8392b", "#3f7f7d"]; }

  toss(player, projectiles, fx, spread, time = 0.95) {
    const x = this.cx + this.facing * 26, y = this.y + 26, tx = clamp(player.footX + spread, this.arenaLeft + 60, this.arenaRight - 60), g = 1040;
    projectiles.push({ x, y, vx: (tx - x) / time, vy: Math.min(-340, (GROUND_Y - 12 - y - 0.5 * g * time * time) / time), gravity: g, r: 14, friendly: false, isDynamite: true, landed: false, fuseTimer: this.angry ? 0.6 : 0.75, blastRadius: 98, spin: 0, life: 3.8, color: "#ff3b30" });
    sound.playPunchSwing(); fx.burstSparks(x, y, 8, "#ffd166");
  }

  act(dt, player, projectiles, shockwaves, fx) {
    const dx = player.footX - this.cx, angry = this.angry;
    if (!this.grounded) this.vy += 1700 * dt;
    // rigged floor plates count down and go off
    for (let i = this.marks.length - 1; i >= 0; i--) {
      const m = this.marks[i]; m.t -= dt;
      if (m.t <= 0) { this.blast(m.x, m.w, shockwaves, fx, ["#ff9f2e", "#ffd23f", "#ff4a2b", "#3a404a"]); sound.playExplosion(false); this.marks.splice(i, 1); }
    }
    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) < 260 ? -this.facing * 150 : Math.abs(dx) > 460 ? this.facing * 170 : this.vx * 0.85; // he likes his distance
      if (this.stateTimer <= 0) {
        const next = this.choose(["toss", "detonate", "scurry"]);
        if (next === "toss") this.go("toss", angry ? 1.25 : 1.35);
        else if (next === "detonate") { this.go("detonate", angry ? 2.5 : 2.7); sound.playBossRoar(); }
        else { this.go("scurry", 2.4); this.facing = this.cx > (this.arenaLeft + this.arenaRight) / 2 ? -1 : 1; sound.playDash(); }
      }
    } else if (this.state === "toss") {
      this.vx *= 0.8; this.facing = Math.sign(dx) || -1;
      const n = angry ? 4 : 3, due = Math.floor((1 - this.stateTimer / this.stateLen) * (n + 0.6));
      while (this.step < Math.min(n, due)) { this.toss(player, projectiles, fx, (this.step - (n - 1) / 2) * 140); this.step++; }
      if (this.stateTimer <= 0) this.go("idle", angry ? 0.7 : 1);
    } else if (this.state === "detonate") {
      this.vx *= 0.8; this.facing = Math.sign(dx) || -1;
      if (!this.step) {
        // The floor lights up in plates, with one or two left safe near the player.
        this.step = 1;
        const w = 150, n = Math.floor((this.arenaRight - this.arenaLeft - 40) / w), at = clamp(Math.floor((player.footX - this.arenaLeft - 20) / w), 0, n - 1);
        const safe = clamp(at + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 1.6)), 0, n - 1), odd = Math.random() < 0.5 ? 0 : 1;
        for (let i = 0; i < n; i++) {
          if (i === safe || (!angry && i !== at && i % 2 === odd)) continue;
          this.marks.push({ x: this.arenaLeft + 20 + w * (i + 0.5), w: w - 12, t: 1.5 + Math.abs(i - at) * 0.07, full: 1.5 });
        }
        sound.playLaser();
      }
      if (this.stateTimer <= 0) this.go("dazed", angry ? 1.1 : 1.5); // out of breath from laughing
    } else if (this.state === "scurry") {
      this.vx = this.facing * (angry ? 480 : 400);
      if ((this.x <= this.arenaLeft + 24 && this.facing < 0) || (this.x + this.w >= this.arenaRight - 24 && this.facing > 0)) { this.facing *= -1; if (this.step2) this.stateTimer = 0; this.step2 = true; }
      this.dropT = (this.dropT || 0) - dt;
      if (this.dropT <= 0) {
        this.dropT = angry ? 0.34 : 0.46;
        projectiles.push({ x: this.cx, y: GROUND_Y - 60, vx: 0, vy: 0, gravity: 1000, r: 14, friendly: false, isDynamite: true, landed: false, fuseTimer: 0.8, blastRadius: 88, spin: 0, life: 3, color: "#ff3b30" });
      }
      if (this.stateTimer <= 0) { this.step2 = false; this.go("dazed", 0.9); }
    } else if (this.state === "dazed") { this.vx *= 0.8; if (this.stateTimer <= 0) this.go("idle", angry ? 0.45 : 0.7); }
  }
}

// LEVEL 7. Big hawk, bad attitude. Jumps on you, charges you, throws steel feathers.
export class HobartBoss extends SyndicateBoss {
  constructor(arena, maxHp = 190) { super("hobart", arena, maxHp, 168, 256); this.spark = "#ff5fe0"; this.colors = ["#8a3fb0", "#ff5fe0", "#a8b2bd", "#8a3a24"]; }

  act(dt, player, projectiles, shockwaves, fx) {
    const dx = player.footX - this.cx, angry = this.angry;
    if (!this.grounded && this.state !== "hang" && this.state !== "leap") this.vy += (this.state === "slam" ? 5200 : 1700) * dt;
    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 230 ? this.facing * (angry ? 200 : 155) : this.vx * 0.84;
      if (this.stateTimer <= 0) {
        const next = this.choose(["leap", "charge", "feathers"]);
        if (next === "leap") { this.go("leap", 0.5); this.jumps = angry ? 2 : 1; sound.playDash(); fx.burstDust(this.cx, GROUND_Y, 16, "#cfc2b0"); }
        else if (next === "charge") { this.go("windup", angry ? 0.6 : 0.8); sound.playBossRoar(); }
        else this.go("feathers", angry ? 1.5 : 1.3);
      }
    } else if (this.state === "leap") {
      this.vx = 0; this.vy = -1500;
      if (this.y < -this.h - 60) { this.vy = 0; this.go("hang", angry ? 0.85 : 1.05); }
    } else if (this.state === "hang") {
      // Off the top of the screen. His shadow follows you, then locks before he drops.
      this.vy = 0; this.y = -this.h - 60; this.vx = 0;
      if (this.stateTimer > 0.36) this.x += clamp(dx, -620 * dt, 620 * dt);
      if (this.stateTimer <= 0) { this.go("slam", 2); this.vy = 900; }
    } else if (this.state === "slam") {
      this.vx = 0;
      if (this.grounded) {
        sound.playExplosion(true); fx.shake(20, 0.4); fx.addShockwave(this.cx, GROUND_Y, 230, "#ff5fe0"); fx.burstDebris(this.cx, GROUND_Y - 10, 22, ["#8a8278", "#5d564e", "#b9aea0"]);
        for (const s of [-1, 1]) shockwaves.push({ x: this.cx + s * 70 - 23, y: GROUND_Y - 30, vx: s * (angry ? 470 : 390), w: 46, h: 30, life: 1.7 });
        if (--this.jumps > 0) this.go("leap", 0.5); else this.go("dazed", angry ? 0.7 : 1);
      }
    } else if (this.state === "windup") {
      this.vx = -this.facing * 40; this.facing = Math.sign(dx) || -1;
      if (this.stateTimer <= 0) { this.go("charge", 1.6); sound.playDash(); }
    } else if (this.state === "charge") {
      this.vx = this.facing * (angry ? 760 : 650);
      if (Math.random() < 0.7) fx.burstDust(this.cx - this.facing * 60, GROUND_Y, 3, "#cfc2b0");
      const wall = this.facing < 0 ? this.x <= this.arenaLeft + 24 : this.x + this.w >= this.arenaRight - 24;
      if (wall) { this.vx = 0; sound.playExplosion(false); fx.shake(18, 0.35); fx.burstDebris(this.cx + this.facing * 70, this.cy, 20, ["#8a8278", "#5d564e", "#b9aea0"]); this.go("dazed", angry ? 1.5 : 2); }
      else if (this.stateTimer <= 0) this.go("idle", 0.6);
    } else if (this.state === "feathers") {
      this.vx *= 0.8; this.facing = Math.sign(dx) || -1;
      const n = angry ? 3 : 2, due = Math.floor((1 - this.stateTimer / this.stateLen) * (n + 0.7));
      while (this.step < Math.min(n, due)) {
        const x = this.cx + this.facing * 70, y = this.y + 100, base = Math.atan2(player.y + player.h * 0.5 - y, player.footX - x);
        for (const a of this.step % 2 ? [-0.2, 0.2] : [-0.34, 0, 0.34]) projectiles.push({ x, y, vx: Math.cos(base + a) * 520, vy: Math.sin(base + a) * 520, r: 10, friendly: false, isSteelFeather: true, life: 2.6, color: "#d9a2ff" });
        sound.playPunchSwing(); this.step++;
      }
      if (this.stateTimer <= 0) this.go("idle", angry ? 0.55 : 0.85);
    } else if (this.state === "dazed") { this.vx *= 0.8; if (this.stateTimer <= 0) this.go("idle", angry ? 0.4 : 0.65); }
  }
}

// ------------------------------------------------------------ drawing
const POSES = { hobart_windup: "poses/hobart/17_cocked_fist_grin", hobart_dazed: "poses/hobart/13_rub_jaw_grimace", pinfeather_toss: "poses/pinfeather/16_double_point_snarl", pinfeather_dazed: "poses/pinfeather/10_off_balance_giggle_tongue" };
export function drawSyndicateBoss(ctx, b, time) {
  const hob = b.bossKind === "hobart", footX = b.cx, footY = b.y + b.h, st = b.state;
  ctx.save();
  // Pinfeather's rigged floor
  for (const m of b.marks) {
    const k = clamp(1 - m.t / m.full, 0, 1), on = Math.sin(time * (12 + k * 34)) > -0.2;
    ctx.fillStyle = `rgba(255,${on ? 90 : 40},30,${0.2 + k * 0.35})`; ctx.fillRect(m.x - m.w / 2, GROUND_Y - 118 * k, m.w, 118 * k);
    ctx.fillStyle = on ? "#ff5a2b" : "#8c1f12"; ctx.fillRect(m.x - m.w / 2, GROUND_Y - 4, m.w, 12);
    ctx.fillStyle = "#ffe066"; for (let i = 0; i < 5; i++) { const x = m.x - m.w / 2 + 8 + i * (m.w / 5); ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 8); ctx.lineTo(x + 9, GROUND_Y - 4); ctx.lineTo(x + 17, GROUND_Y - 4); ctx.lineTo(x + 8, GROUND_Y + 8); ctx.fill(); }
  }
  // shadow: Hobart's grows and turns red right before he lands on it
  const up = clamp((GROUND_Y - footY) / 640, 0, 1), aim = st === "hang" || st === "slam", lock = st === "hang" && b.stateTimer < 0.36;
  ctx.fillStyle = aim ? `rgba(${lock ? 255 : 20},${lock ? 50 : 8},${lock ? 40 : 24},${lock ? 0.65 : 0.5})` : `rgba(0,0,0,${0.46 * (1 - up)})`;
  ctx.beginPath(); ctx.ellipse(footX, GROUND_Y + 4, aim ? 108 : 84 * (1 - up * 0.6), aim ? 15 : 12, 0, 0, 7); ctx.fill();
  if (aim) { ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.beginPath(); ctx.ellipse(footX, GROUND_Y + 4, 116, 18, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }

  const an = bossAnim(b, time, GROUND_Y);
  if (an) {
    ctx.save(); ctx.translate(footX, footY + 6); ctx.scale(b.facing, 1); an.draw(ctx, b.hitFlash > 0); ctx.restore();
    if (st === "dazed") for (let i = 0; i < 4; i++) { const a = time * 5 + i * 1.57, x = footX + Math.cos(a) * (hob ? 46 : 32), y = footY - (hob ? 292 : 142) + Math.sin(a) * 10; ctx.fillStyle = "#ffe066"; ctx.font = "900 20px sans-serif"; ctx.textAlign = "center"; ctx.fillText("★", x, y); }
    ctx.restore(); return;
  }

  const run = st === "charge" || st === "scurry", side = run || (st === "idle" && Math.abs(b.vx) > 90);
  const name = hob ? (side ? "boss_hobart_side" : "boss_hobart_idle") : side ? "boss_pinfeather_side" : st === "detonate" ? "boss_pinfeather_attack" : "boss_pinfeather_idle";
  // Acting poses from the owner's cutscene set, for the moments that need a bit more acting. They fall back to the plain picture while loading.
  const pose = POSES[`${b.bossKind}_${st}`], act = pose && bossPic(pose), img = act || bossPic(name);
  if (img) {
    const h = act ? act.naturalHeight / (act.q || 1) * (hob ? 0.78 : 0.245) : hob ? 282 : name === "boss_pinfeather_attack" ? 83 : 80, w = h * img.naturalWidth / img.naturalHeight, step = side ? time * (st === "charge" || st === "scurry" ? 17 : 9) : 0;
    const face = Math.sign(b.vx) && side && st === "idle" ? Math.sign(b.vx) : b.facing;
    ctx.save();
    ctx.translate(footX + (st === "windup" || (st === "detonate" && !hob) ? Math.sin(time * 60) * 3 : 0), footY + 6 - Math.abs(Math.sin(step)) * (side ? 12 : 0));
    ctx.rotate(st === "charge" ? face * 0.3 : st === "windup" ? -face * 0.12 : st === "scurry" ? face * 0.12 + Math.sin(step) * 0.07 : st === "dazed" ? Math.sin(time * 5) * 0.07 : side ? Math.sin(step) * 0.035 : 0);
    const br = side || !b.grounded ? 1 : 1 + Math.sin(time * 3.4) * 0.012, toss = st === "toss" ? 1 + Math.max(0, Math.sin((1 - b.stateTimer / b.stateLen) * 24)) * 0.06 : 1;
    ctx.scale(face * (2 - br) / toss, br * toss * (st === "slam" ? 1.08 : 1));
    // the picture with the detonator is wider on the plunger side, so keep his body over his feet
    const ax = !act && name === "boss_pinfeather_attack" ? 0.37 : 0.5;
    ctx.drawImage(img, -w * ax, -h, w, h);
    if (b.hitFlash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(img, -w * ax, -h, w, h); }
    ctx.restore();
    if (st === "dazed") for (let i = 0; i < 4; i++) { const a = time * 5 + i * 1.57, x = footX + Math.cos(a) * 46, y = footY - h - 10 + Math.sin(a) * 10; ctx.fillStyle = "#ffe066"; ctx.font = "900 20px sans-serif"; ctx.textAlign = "center"; ctx.fillText("★", x, y); }
  }
  ctx.restore();
}

export function drawSteelFeather(ctx, pr) {
  ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(Math.atan2(pr.vy, pr.vx));
  const g = ctx.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, "#f2f5f8"); g.addColorStop(0.5, "#a9b4c0"); g.addColorStop(1, "#5d6772");
  ctx.fillStyle = "rgba(217,120,255,0.35)"; ctx.beginPath(); ctx.ellipse(-16, 0, 32, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(2, -10, -20, -4); ctx.lineTo(-14, 0); ctx.lineTo(-20, 4); ctx.quadraticCurveTo(2, 10, 24, 0); ctx.fill();
  ctx.strokeStyle = "#4a535d"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(20, 0); ctx.stroke(); ctx.restore();
}
