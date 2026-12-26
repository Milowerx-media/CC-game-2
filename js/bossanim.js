// Real walking, shooting and stomping drawings for the bosses, instead of one picture rocking back and forth.
// Every sheet is 4 across, 4 down: two rows of walking, one row of shooting (brace, raise, fire, lower), one row of stomping (crouch, rear up, slam, recover).
// All drawings face right and stand on the same ground line. Until a sheet has loaded, or if one is missing, the old picture is used.
import { SHEETS } from "./bosssheets.js?v=502";

const pics = {};
function sheet(kind) {
  if (!SHEETS[kind]) return null;
  if (!pics[kind]) { pics[kind] = new Image(); pics[kind].src = `assets/boss_${kind}_anim.webp?v=502`; }
  return pics[kind].complete && pics[kind].naturalWidth ? pics[kind] : null;
}
export const loadBossAnim = (kind) => { if (kind) sheet(kind); };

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
      const put = () => ctx.drawImage(img, c * S.w, r * S.h, S.w, S.h, -S.ax * k, -S.foot * k * breath, S.w * k, S.h * k * breath);
      put();
      if (flash) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; put(); ctx.restore(); }
    }
  };
}
