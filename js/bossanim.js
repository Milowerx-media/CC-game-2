// Real walking, shooting and stomping drawings for the bosses, instead of one picture rocking back and forth.
// Every sheet is 4 across, 4 down: two rows of walking, one row of shooting (brace, raise, fire, lower), one row of stomping (crouch, rear up, slam, recover).
// All drawings face right and stand on the same ground line. Until a sheet has loaded, or if one is missing, the old picture is used.
import { hiPic } from "./hires.js?v=579";
import { SHEETS, KO } from "./bosssheets.js?v=579";

const pics = {};
function sheet(kind) {
  if (!SHEETS[kind]) return null;
  if (!pics[kind]) { pics[kind] = hiPic(`assets/boss_${kind}_anim.webp?v=579`); }
  return pics[kind].complete && pics[kind].naturalWidth ? pics[kind] : null;
}
export const loadBossAnim = (kind) => { if (kind) { sheet(kind); koSheet(kind); } };
const koPics = {};
function koSheet(kind) {
  if (!KO[kind]) return null;
  if (!koPics[kind]) { koPics[kind] = hiPic(`assets/boss_${kind}_ko.webp?v=579`); }
  return koPics[kind].complete && koPics[kind].naturalWidth ? koPics[kind] : null;
}
// The knockout, step by step: hit, stagger back, thrown off his feet, lands, bounces, stays down.
export const KO_TIME = { stagger: 0.42, launch: 1.15, land: 1.62, bounce: 1.9, life: 5.2 };
export function koPose(t) {
  const T = KO_TIME, e = (v) => 1 - (1 - v) ** 2, c = (v) => Math.max(0, Math.min(1, v));
  if (t < T.stagger) { const k = c(t / T.stagger); return { frame: 0, back: 46 * e(k), up: 0, tilt: 0.05 * Math.sin(k * 3.14) }; }
  if (t < T.launch) { const k = (t - T.stagger) / (T.launch - T.stagger), s = Math.floor(k * 3); return { frame: 1, back: 46 + s * 13 + 13 * e(c((k * 3 - s) * 2.2)), up: 0, tilt: Math.sin(k * 9.4) * 0.035 }; }
  if (t < T.land) { const k = (t - T.launch) / (T.land - T.launch); return { frame: 2, back: 85 + 125 * k, up: 78 * 4 * k * (1 - k) + 14 * (1 - k), tilt: -0.16 * k }; }
  const k = c((t - T.land) / (T.bounce - T.land)); return { frame: 3, back: 210 + 16 * e(k), up: 20 * 4 * k * (1 - k), tilt: 0 };
}
export function drawKo(ctx, kind, t, x, groundY, facing) {
  const img = koSheet(kind); if (!img) return false;
  const S = KO[kind], k = SHEETS[kind].scale, p = koPose(t);
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.42 - p.up * 0.003})`; ctx.beginPath(); ctx.ellipse(x - facing * p.back, groundY + 5, (p.frame === 3 ? 170 : 100) * k, 13 * k + 2, 0, 0, 7); ctx.fill();
  ctx.translate(x - facing * p.back, groundY + 6 - p.up * Math.min(1, k * 1.2)); ctx.scale(facing, 1); ctx.rotate(p.tilt);
  const put = () => ctx.drawImage(img, p.frame * S.w * (img.q || 1), 0, S.w * (img.q || 1), S.h * (img.q || 1), -S.ax * k, -S.foot * k, S.w * k, S.h * k);
  put();
  if (t < 0.36 && Math.floor(t * 22) % 2 === 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.55; put(); }
  ctx.restore();
  return { x: x - facing * (p.back + S.w * k * 0.24), y: groundY - (p.frame === 3 ? 150 : 330) * k, down: p.frame === 3, k };
}

const SHOOT = new Set(["sludgeSurge", "airstrikeFlares", "jetpackHover", "sawGearToss", "teslaSweep", "knuckleBlast", "voltWhip", "cableBarrage", "lugVolley", "barrelToss", "acidSpit", "mortarBarrage", "flashVolley", "toss", "feathers"]);
const STOMP = new Set(["tailSlam", "seismicSlam", "shockLeap", "quakeStomp", "frogLeap", "shovelSlam", "clubLunge", "leap", "hang", "slam"]);
const BURST = new Set(["furnaceMeltdown"]);           // plants its feet and slams without leaving the ground
const RUSH = new Set(["batteringCharge", "tireCharge", "shellRam", "charge", "scurry", "plasmaClawDash"]);
const HURT = new Set(["stunned", "dazed"]);

// Which of the 16 drawings to show now. Remembers a little on the boss itself (b.anim).
function pick(b, S, time) {
  const a = b.anim || (b.anim = { t: time, x: b.cx, dist: 0, state: "", since: 0, shots: 0, kick: 0, land: 0 });
  if (time === a.t && a.last != null) return a.last;
  const dt = Math.max(0, Math.min(0.1, time - a.t)), moved = b.cx - a.x; a.t = time; a.x = b.cx;
  a.kick = Math.max(0, a.kick - dt); a.land = Math.max(0, a.land - dt); a.since += dt;
  const st = b.state, shots = b.shotCount ?? -(b.step || 0);
  if (st !== a.state) { if (STOMP.has(a.state) && !STOMP.has(st) || a.state === "introDrop") a.land = 0.42; a.state = st; a.since = 0; a.shots = shots; }
  if (shots < a.shots) a.kick = 0.17;
  a.shots = shots;
  const warn = b.warnTimer > 0, air = b.y + b.h < S.ground - 6;
  a.mode = "stand";
  if (a.land > 0) { a.mode = "stomp"; return a.land > 0.14 ? (S.slam ?? 14) : 15; }
  if (st === "introDrop") { a.mode = "stomp"; return 13; }
  if (STOMP.has(st)) { a.mode = "stomp"; return warn ? 12 : 13; }
  if (st === "detonate") { a.mode = "stomp"; return a.since < 0.5 ? 13 : 14; } // cackles, then leans on the plunger
  if (BURST.has(st)) { a.mode = "stomp"; return warn ? 12 : b.stateTimer > 1.2 ? 13 : b.stateTimer > 0.6 ? (S.slam ?? 14) : 15; }
  if (SHOOT.has(st)) {
    a.mode = "shoot";
    const [brace, aim, fire, end] = (S.use && S.use[st]) || [8, 9, 10, 11];
    if (warn) return a.since < 0.12 ? brace : aim;
    if (a.kick > 0) return fire;
    return b.stateTimer < 0.14 && !air ? end : aim;
  }
  if (HURT.has(st)) { a.mode = "hurt"; return 15; }
  if (RUSH.has(st) && warn) { a.mode = "stomp"; return 12; }
  if (st === "plasmaClawDash" && S.dash != null && Math.abs(b.vx) > 200) { a.mode = "stomp"; return S.dash; }
  // Walking: the feet turn over with the distance really covered, so they never slide or run on the spot.
  const speed = dt > 0 ? Math.abs(moved) / dt : 0;
  if (speed > 18 && !air) { a.mode = "walk"; a.still = 0; a.dist += moved * (b.facing || 1) * (RUSH.has(st) ? 0.62 : 1); }
  else { a.still = (a.still || 0) + dt; if (a.still < 0.12 && a.walkFrame != null) return a.walkFrame; }
  if (a.mode === "stand") { a.walkFrame = null; return S.stand; }
  const n = S.walk.length; a.walkFrame = S.walk[((Math.floor(a.dist / S.step) % n) + n) % n];
  return a.walkFrame;
}

// Returns null while the sheet is missing. Otherwise { mode, muzzle, draw(ctx, flash) }; draw paints with the feet at 0,0 facing right.
export function bossAnim(b, time, groundY) {
  const S = SHEETS[b.bossKind], img = sheet(b.bossKind); if (!img) return null;
  S.ground = groundY;
  let i = pick(b, S, time); b.anim.last = i; if (b.facing < 0 && S.left && S.left[i] != null) i = S.left[i];
  const c = i % 4, r = i >> 2, k = S.scale, standing = b.anim.mode === "stand" || b.anim.mode === "hurt";
  const breath = standing ? 1 + Math.sin(time * 2.6) * 0.006 : 1;
  return {
    mode: b.anim.mode, frame: i, muzzle: S.muzzle, firing: b.anim.kick > 0,
    draw(ctx, flash) {
      const q = img.q || 1, put = () => ctx.drawImage(img, c * S.w * q, r * S.h * q, S.w * q, S.h * q, -S.ax * k, -S.foot * k * breath, S.w * k, S.h * k * breath);
      put();
      if (flash) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; put(); ctx.restore(); }
    }
  };
}
