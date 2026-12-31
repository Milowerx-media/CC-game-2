// How the game FEELS. Every number worth tweaking is in TUNE. Times are in seconds.
// Used by js/entities.js (villains), js/game.js (combo, loot, bosses, score) and js/renderer.js (warnings).

import { sound } from "./audio.js?v=577";

export const TUNE = {
  // HOW HARD IT IS, street by street: Levels 1, 2, 4, 5, 7, 8, 10, 11. The warnings always stay the same length, so it gets harder but stays fair.
  furyBy: [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35], // how often villains swing and shoot (1 = lazy)
  tougherBy: [0, 0, 1, 1, 1, 1, 1, 1],              // extra health for the sturdier villains
  fury: 1, tougher: 0,                              // the ones in use right now, set by setHeat()

  // MORE PLAYERS, TOUGHER VILLAINS: for 1, 2, 3 and 4 players. Set every frame by setCrew(), so it follows people joining and leaving.
  hardBy: [1, 1.25, 1.6, 2],                        // how many times more hits a villain takes
  hardBossBy: [1, 1.4, 1.9, 2.4],                   // the same for bosses
  crewFuryBy: [1, 1.08, 1.16, 1.25],                // how much more often villains attack on the street
  hard: 1, hardBoss: 1, heat: 1, crewFury: 1,       // the ones in use right now

  // Warnings before an attack
  henchWarn: 0.25,        // villains flash this long before they shoot or swing
  bossWarn: 0.5,          // bosses hold the pose this long before a move
  bossWarnAngry: 0.36,    // ...and this long once they are under half health

  // The opening after a big boss move, if nobody got hit by it
  openingTime: 1.1,
  openingDamage: 2,       // damage is multiplied by this during an opening
  bossHealth: 1.15,       // bosses got a little tougher to make up for the openings

  // Combo. Heat 1, 2 and 3 start at these kill streaks.
  comboTime: 3.2,
  comboGrace: 2,          // time left on the streak when you come back out of a shop or a safe
  heatAt: [3, 6, 10],
  lootChance: 0.14,       // chance a villain drops loot
  lootPerHeat: 0.06,      // added for every heat level

  // Rare loot that vanishes
  hotLootChance: 0.05,
  hotLootPerHeat: 0.03,
  hotLootTime: 4,
  hotLootVials: 8,

  // Freeze frames
  freezeBlast: 0.07,
  freezeBreak: 0.09,
  freezeGap: 0.3,         // at least this long between two freezes, so chain explosions don't feel like lag

  // Crews
  shieldPunches: 2,       // punches to break a riot shield (Socrates needs one)
  shieldTurn: 0.55,       // how long a shield villain takes to turn around after you jump over him
  sniperWarn: 0.75,       // how long the red sight line shows
  sniperLock: 0.22,       // the line stops following you this long before the shot
  sniperSpeed: 780,
  sniperRange: 720,
  thugRoom: 92, thugGap: 62, // how close a thug may stand to you (middle to middle), and the space between the ones waiting behind him
  holdRange: { tortoise: 280, armadillo: 300, buzzard: 290, pollenBeetle: 270, hazmatNewt: 250 }, // gunners keep their distance instead of running into you
  swoopWarn: 0.45,
  swoopTime: 1.25,

  // Big upgrades: how many a player can own in one run
  upgradeSlots: 2,
  blastCore: 1.35,        // Big Boom Core makes explosions this much wider

  // Barrels, breakables and the score screen
  barrelVials: 0.4,       // chance a barrel leaves a water vial
  pumpVials: 5,
  multiBoomPoints: 1000,
  rankVials: { S: 30, A: 20, B: 10, C: 5 }
};

export function setHeat(street) { const k = Math.max(0, Math.min(TUNE.furyBy.length - 1, street || 0)); TUNE.heat = TUNE.furyBy[k]; TUNE.fury = TUNE.heat * TUNE.crewFury; TUNE.tougher = TUNE.tougherBy[k]; }
export function setCrew(n) { const k = Math.max(0, Math.min(3, n - 1)); TUNE.hard = TUNE.hardBy[k]; TUNE.hardBoss = TUNE.hardBossBy[k]; TUNE.crewFury = TUNE.crewFuryBy[k]; TUNE.fury = TUNE.heat * TUNE.crewFury; }
export const wear = (e, dmg) => (e.maxHp <= 1 ? dmg : dmg / TUNE.hard); // what a hit really takes off a villain (the little one-hit things stay one-hit)
export const heatOf = (combo) => TUNE.heatAt.filter((n) => combo >= n).length;

// How many times the heroes have been hit (counted by Player.takeDamage)
export const HITS = { n: 0 };

// === Freeze frames: anything can ask for one, js/game.js plays it ===
let wanted = 0;
export function askFreeze(time) { wanted = Math.max(wanted, time); }
export function takeFreeze() { const t = wanted; wanted = 0; return t; }

// === Bosses: a warning before every move, an opening after the big ones ===
const RESTING = new Set(["idle", "hoverIdle", "recover", "shieldAdvance"]);
const NO_WARNING = new Set(["windup", "leap", "detonate", "dazed", "stunned", "escaping", "hidden"]); // these already warn you, or aren't attacks
const BIG_MOVES = new Set(["hopSlam", "sawRush", "tailSlam", "submergeAmbush", "plasmaClawDash", "furnaceMeltdown", "teslaSweep", "seismicSlam", "batteringCharge",
  "shockLeap", "swoopStrafe", "quakeStomp", "tireCharge", "frogLeap", "shellRam", "shovelSlam", "clubLunge"]);

export const bossIsOpen = (b) => Boolean(b && (b.openTimer > 0 || b.state === "stunned"));

// Tougher, and takes extra damage while open. Called once when a level is built.
export function armBoss(boss) {
  if (!boss || !boss.damage || boss.armed) return boss;
  boss.armed = true; boss.warnTimer = boss.openTimer = 0;
  boss.maxHp = Math.round(boss.maxHp * TUNE.bossHealth); boss.hp = boss.maxHp;
  const hurt = boss.damage.bind(boss);
  boss.damage = (amount, fx) => hurt(bossIsOpen(boss) ? amount * TUNE.openingDamage : amount, fx);
  return boss;
}

// Replaces boss.update(...) in the game loop. hits = how many times the heroes have been hit so far.
export function runBoss(boss, dt, player, projectiles, shockwaves, fx, hits) {
  if (boss.warnTimer > 0 || boss.openTimer > 0) {
    const warning = boss.warnTimer > 0, key = warning ? "warnTimer" : "openTimer";
    boss[key] = Math.max(0, boss[key] - dt);
    boss.hitFlash = Math.max(0, (boss.hitFlash || 0) - dt);
    boss.animTime = (boss.animTime || 0) + dt * (warning ? 1 : 0.35);
    if (warning && boss.warnTimer <= 0) sound.playDash();
    return;
  }
  const before = boss.state;
  boss.update(dt, player, projectiles, shockwaves, fx);
  const now = boss.state;
  if (now === before || boss.dead) return;
  if (RESTING.has(before) && !RESTING.has(now) && !NO_WARNING.has(now)) {
    boss.warnTimer = boss.warnFull = boss.hp <= boss.maxHp * 0.5 ? TUNE.bossWarnAngry : TUNE.bossWarn;
    boss.moveHits = hits;
    sound.playWarning(true);
  } else if (BIG_MOVES.has(before) && RESTING.has(now) && hits === boss.moveHits) {
    boss.openTimer = TUNE.openingTime; boss.vx = 0;
    fx.addPopup(boss.cx, boss.y - 22, "OPENING! 2X DAMAGE!", "#8bf299", 22);
    sound.playOpening();
  }
}

// === Drawing. All of it is in world space, on top of the characters. ===
function alertMark(ctx, x, y, size, k, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1 + (1 - k) * 0.35, 1 + (1 - k) * 0.35);
  ctx.lineJoin = "round"; ctx.strokeStyle = "#1a0705"; ctx.fillStyle = color; ctx.lineWidth = size * 0.26;
  ctx.beginPath(); ctx.moveTo(-size * 0.17, -size); ctx.lineTo(size * 0.17, -size); ctx.lineTo(size * 0.08, -size * 0.32); ctx.lineTo(-size * 0.08, -size * 0.32); ctx.closePath();
  ctx.moveTo(size * 0.13, -size * 0.1); ctx.arc(0, -size * 0.1, size * 0.13, 0, Math.PI * 2);
  ctx.stroke(); ctx.fill(); ctx.restore();
}

export function drawEnemyWarnings(ctx, enemies, time, left, right) {
  for (const e of enemies) {
    if (e.dead || e.flankWaiting || e.isTinySwarm || e.x + e.w < left || e.x > right) continue;
    if (e.warnLeft <= 0) continue;
    const k = Math.min(1, e.warnLeft / e.warnTime);
    if (e.aim) { // sniper sight line: thin while it follows you, bright once it has locked
      const locked = e.warnLeft <= TUNE.sniperLock, a = e.aim, len = 1100;
      ctx.save(); ctx.lineCap = "round";
      ctx.strokeStyle = locked ? "rgba(255,70,50,0.95)" : `rgba(255,70,50,${0.3 + (1 - k) * 0.3})`; ctx.lineWidth = locked ? 3.5 : 1.6;
      if (!locked) ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + Math.cos(a.angle) * len, a.y + Math.sin(a.angle) * len); ctx.stroke(); ctx.restore();
    } else if (e.type === "drillDrone") { // where the swoop is heading
      ctx.save(); ctx.strokeStyle = "rgba(255,174,54,0.75)"; ctx.lineWidth = 2; ctx.setLineDash([7, 7]); ctx.lineDashOffset = -time * 60;
      ctx.beginPath(); ctx.moveTo(e.cx, e.cy); ctx.lineTo(e.markX, e.markY); ctx.stroke(); ctx.restore();
    }
    alertMark(ctx, e.cx, e.y - 12, 22, k, "#ffd23f");
  }
}

export function drawBossWarnings(ctx, boss, time) {
  if (!boss || !boss.active || boss.dead) return;
  if (boss.warnTimer > 0) {
    const k = boss.warnTimer / (boss.warnFull || 0.5), r = Math.max(boss.w, boss.h) * (0.5 + k * 0.35);
    ctx.save(); ctx.strokeStyle = `rgba(255,80,50,${0.85 - k * 0.45})`; ctx.lineWidth = 4 + (1 - k) * 5;
    ctx.beginPath(); ctx.arc(boss.cx, boss.cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    alertMark(ctx, boss.cx, Math.max(150, boss.y - 62), 50, k, "#ff5a3c");
  } else if (bossIsOpen(boss)) { // dizzy stars: hit him now
    const y = Math.max(120, boss.y - 58);
    ctx.save(); ctx.fillStyle = "#ffe066"; ctx.strokeStyle = "#4a2c00"; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    for (let i = 0; i < 4; i++) {
      const a = time * 5 + (i * Math.PI) / 2, sx = boss.cx + Math.cos(a) * boss.w * 0.34, sy = y + Math.sin(a) * 12, s = 9 + Math.sin(a) * 3;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) { const q = (p * Math.PI) / 5 - Math.PI / 2, rr = p % 2 ? s * 0.45 : s; ctx.lineTo(sx + Math.cos(q) * rr, sy + Math.sin(q) * rr); }
      ctx.closePath(); ctx.stroke(); ctx.fill();
    }
    ctx.restore();
  }
}

// A barrel or gas pump with villains standing in its blast: a ring on the ground says "shoot me".
export function drawBlastHint(ctx, prop, radius, enemies, time) {
  const cx = prop.x + prop.w * 0.5, cy = prop.y + prop.h * 0.5;
  let n = 0;
  for (const e of enemies) if (!e.dead && !e.flankWaiting && Math.hypot(e.cx - cx, e.cy - cy) <= radius) n++;
  if (!n) return;
  const y = prop.y + prop.h, pulse = 0.5 + Math.sin(time * 9) * 0.25;
  ctx.save(); ctx.strokeStyle = `rgba(255,110,40,${pulse})`; ctx.fillStyle = `rgba(255,90,30,${pulse * 0.22})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, y, radius, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  alertMark(ctx, cx, prop.y - 12, 24, 0.5 + pulse * 0.5, "#ff7b2e");
}

// Countdown ring round loot that is about to vanish.
export function drawHotLootRing(ctx, pk, time) {
  const k = Math.max(0, pk.life / TUNE.hotLootTime), y = pk.y - 20;
  ctx.save(); ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.beginPath(); ctx.arc(pk.x, y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = k < 0.35 && Math.sin(time * 24) > 0 ? "#ffffff" : k < 0.35 ? "#ff4a2b" : "#ffb52e";
  ctx.beginPath(); ctx.arc(pk.x, y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
}

// === Best score for each level ===
const BEST_KEY = "cc_story_level_best_v1";
export function recordBest(level, score) {
  let all = {};
  try { all = JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch {}
  const before = all[level] || 0;
  if (score > before) { all[level] = Math.round(score); try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch {} }
  return { before, isBest: score > before };
}
