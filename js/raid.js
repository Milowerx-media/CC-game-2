// Room raids: look at the plan of a hideout, pick your way in, burst through the door, free the prisoners. v3.0.24
// The building is one big grid from blocks.js, so every wall and floor in it can go.
import { hiPic, hiCell } from "./hires.js?v=580";
import { GROUND_Y } from "./level.js?v=580";
import { sound } from "./audio.js?v=580";
import { Grid, T, blastGrids } from "./blocks.js?v=580";
import { FREED } from "./redeyes.js?v=580";

const pics = {}, V = "?v=580";
const pic = (n) => { if (!pics[n]) { pics[n] = hiPic(`assets/${n}.webp${V}`); } const i = pics[n]; return i.complete && i.naturalWidth ? i : null; };
const TOP = GROUND_Y - 11 * T, MID = GROUND_Y - 6 * T; // roof and upstairs floor
const X0 = 480;

// Rooms: [how many blocks wide, wall paintings, what is in it]. e villain, h prisoner, b barrel, c crate, w water, m med pack, L ladder, with the block it stands on.
// Paintings: 0 weapons, 1 bunks, 2 radio room, 3 cells, 4 kitchen, 5 pipes and boxes.
const PLANS = [
  { down: [[13, [5, 2], "e7 b11"], [12, [4, 1], "e5 e10 L1"], [15, [3, 3], "h4 h9 e12 L14"]], up: [[16, [1, 1], "e5 e12 c2 L15"], [10, [0], "e6 b3 w8"], [14, [2, 5], "h4 e10 m8 L13"]], sky: 20, wall: "#" },
  { down: [[16, [5, 5], "e8 b12 L15"], [16, [3, 3], "h5 e10 b14"], [10, [0], "e5 c8 L10"]], up: [[11, [4], "e6 m2"], [18, [1, 2], "h9 e5 e15 L3"], [13, [2, 0], "h4 e9 w2 L13"]], sky: 8, wall: "=" },
  { down: [[10, [2], "e6 c2"], [18, [5, 0, 5], "e5 b9 e14 L1"], [14, [3, 3], "h3 h8 e11 L14"]], up: [[14, [0, 5], "e6 e11 b3 L12"], [12, [2, 1], "e6 h9 w3"], [16, [4, 1], "e5 m8 e11 L16"]], sky: 22, wall: "=" },
  { down: [[12, [0, 2], "e4 e9 b6"], [14, [1, 1], "e5 e11 L1"], [16, [5, 3, 3], "h6 h12 e9 b3 L16"]], up: [[18, [2, 2, 0], "e5 e12 b8 L14"], [12, [3, 3], "h4 h9 e6"], [12, [4], "e5 w9 m2 L12"]], sky: 25, wall: "#" }
];
const THUGS = { city: ["riot", "catTrooper", "ferret", "brute"], docks: ["catTrooper", "mongrel", "toad", "riot"], factory: ["greaseRat", "riot", "tireBruiser", "ferret"], citadel: ["riotLynx", "chainWolf", "catTrooper", "ferret"] };

export function buildRaid(door, levelIdx, theme, nth) {
  const plan = PLANS[nth % PLANS.length], nc = plan.down.reduce((a, r) => a + r[0], 0) + 4, rows = Array.from({ length: 11 }, () => Array(nc).fill("."));
  const W = plan.wall, w = nc * T, rooms = [], things = [], thugs = THUGS[theme] || THUGS.city;
  for (let c = 0; c < nc; c++) { rows[0][c] = "="; rows[5][c] = "-"; }
  [[plan.up, 0, 4], [plan.down, 5, 5]].forEach(([list, top, tall]) => { // upstairs is a bit lower, so there is room to stand on the roof
    let c = 0;
    const wall = (door4) => { for (let r = top + 1; r <= top + tall; r++) rows[r][c] = !door4 || r === top + 1 ? W : "D"; c++; };
    wall(top > 0);
    list.forEach(([n, art, items], i) => {
      const room = { c0: c, c1: c + n - 1, top, art, seen: 0, x: X0 + c * T, w: n * T, y: TOP + (top + 1) * T, h: tall * T }; rooms.push(room);
      for (const s of items.split(" ")) { const k = s[0], cc = c + Number(s.slice(1)) - 1; things.push({ k, c: cc, room, x: X0 + (cc + 0.5) * T, y: TOP + (top + tall + 1) * T }); if (k === "L") rows[5][cc] = "."; }
      c += n; wall(i < list.length - 1 || top > 0);
    });
    if (top === 0) { rows[3][0] = rows[3][nc - 1] = "G"; for (const r of [2, 4]) rows[r][nc - 1] = W; }
  });
  for (const r of [6, 7, 8, 9, 10]) if (rows[r][nc - 1] === "D") rows[r][nc - 1] = W; // the back wall has no door: you have to make one
  rows[0][plan.sky] = rows[0][plan.sky + 1] = "G"; rows[0][0] = rows[0][nc - 1] = W;
  const grid = new Grid(X0, rows.map((r) => r.join(""))), world = X0 * 2 + w, far = { triggerX: 999999, left: 999999, right: 999999 };
  const exit = (x, id) => ({ id, isHallExit: true, x, y: GROUND_Y, w: 90, h: 200, name: "THE STREET", sign: "LEAVE", accent: "#7fe08a" });
  const lvl = {
    isHallway: true, isRaid: true, hallDoor: door, floor: 1, maxFloors: 1, palette: door.palette, theme,
    meta: { num: 1, title: door.name, shortTitle: door.sign, theme: "hallway" }, worldWidth: world, walkBounds: { left: 30, right: world - 30 },
    zones: [{ startX: 0, name: `${door.name} // RAID` }], miniBossArena: far, bossArena: far, grids: [grid],
    platforms: [{ x: -60, y: GROUND_Y, w: world + 120, h: 160, type: "street", oneWay: false }],
    crates: [], explosiveBarrels: [], pickups: [], hazards: [], checkpoints: [], enemySpawns: [], props: [], doors: [exit(60, "raid_out_l"), exit(world - 150, "raid_out_r")], ladders: [], townsfolk: [], safes: [], destructibles: []
  };
  const raid = { grid, rooms, plan, hostages: [], sky: X0 + (plan.sky + 1) * T, heat: 0, alarm: false, done: false, hurt: false, w, x1: X0 + w, t: 0 };
  let n = 0;
  for (const q of things) {
    if (q.k === "e") lvl.enemySpawns.push({ type: thugs[n++ % thugs.length], x: q.x - 30, y: q.y, patrolMin: Math.max(q.room.x + 6, q.x - 130), patrolMax: Math.min(q.room.x + q.room.w - 6, q.x + 130) });
    else if (q.k === "h") raid.hostages.push({ x: q.x, y: q.y, who: (raid.hostages.length + nth) % 4, free: false, t: 0, vy: 0 });
    else if (q.k === "b") lvl.explosiveBarrels.push({ x: q.x - 18, y: q.y - 52, w: 36, h: 52 });
    else if (q.k === "c") lvl.crates.push({ x: q.x - 23, y: q.y - 46, w: 46, h: 46, loot: "rapid" });
    else if (q.k === "w") lvl.pickups.push({ x: q.x, y: q.y, kind: "cell" });
    else if (q.k === "m") lvl.pickups.push({ x: q.x, y: q.y, kind: "medkit" });
    else if (q.k === "L" && !lvl.ladders.some((l) => Math.abs(l.x - q.x + 19) < 6)) { lvl.ladders.push({ x: q.x - 19, topY: MID, bottomY: GROUND_Y, w: 38 }); lvl.platforms.push({ x: q.x - T / 2, y: MID, w: T, h: 8, type: "awning", oneWay: true }); }
  }
  lvl.raid = raid; pic("raid_rooms"); pic("raid_hostages");
  return lvl;
}

// ---- what the villains know ----
const NOBODY = { x: 1e7, y: GROUND_Y - 66, w: 28, h: 66, cx: 1e7, cy: GROUND_Y - 33, footX: 1e7, footY: GROUND_Y, vx: 0, vy: 0, hp: 1, crouching: false, onGround: true, hitbox: { x: 1e7, y: 0, w: 1, h: 1 } };
const chest = (o) => o.y + o.h * 0.35, sameFloor = (a, b) => Math.abs(a.y + a.h - b.footY) < 110;
function sees(en, p, g) {
  if (!p || p.hp <= 0 || !sameFloor(en, p)) return 0;
  const dx = p.footX - en.cx, d = Math.abs(dx); if (d > (p.crouching ? 210 : 430)) return 0;
  if (Math.sign(dx) !== en.facing && d > 34) return 0;
  return g.clear(en.cx, chest(en), p.footX, p.y + 20) ? (d < 190 ? 5 : 2.6) : 0;
}
export const isCalm = (en) => en.raidMode === 0 || en.raidMode === 1;
export function hears(lvl, x, y, r) {
  if (!lvl.raid) return;
  for (const en of lvl.raid.foes || []) {
    if (en.dead || en.raidMode === 2) continue;
    const d = Math.hypot(en.cx - x, (en.cy - y) * 1.5); if (d > r) continue;
    if (!en.raidMode) { en.raidMode = 1; en.raidT = 2.6; en.susp = Math.max(en.susp || 0, 0.35); en.facing = Math.sign(x - en.cx) || en.facing; en.raidMark = 0.9; }
    if (r > 600 && d < r * 0.6) wake(en);
  }
}
function wake(en) { if (en.raidMode === 2) return; en.raidMode = 2; en.raidT = 6; en.raidMark = 1.1; en.susp = 1; en.fireTimer = Math.max(en.fireTimer || 0, 0.7); sound.playDeflect(); }

// Runs in place of en.update for a villain in a hideout.
export function raidThink(en, dt, p, projectiles, fx, lvl) {
  const R = lvl.raid, g = R.grid;
  if (en.raidMode === undefined) { en.raidMode = 0; en.homeL = en.patrolMin; en.homeR = en.patrolMax; en.susp = 0; en.facing = Math.random() < 0.5 ? 1 : -1; }
  en.raidMark = Math.max(0, (en.raidMark || 0) - dt);
  const out = en.stunTimer > 0 || en.freezeTimer > 0 || en.glueTimer > 0, eye = out ? 0 : sees(en, p, g);
  if (en.hp < (en.lastHp ?? en.hp)) wake(en); en.lastHp = en.hp;
  if (en.raidMode < 2) {
    en.susp = Math.max(0, en.susp + (eye ? eye * dt : -dt * 0.35)); if (en.susp >= 1) wake(en);
    if (en.raidMode === 1 && (en.raidT -= dt) <= 0) en.raidMode = 0;
    if (en.raidMode === 1 && !out) { en.vx = 0; en.animTime += dt; en.hitFlash = Math.max(0, en.hitFlash - dt); return; } // stands and listens
    en.patrolMin = en.homeL; en.patrolMax = en.homeR; en.update(dt * 0.55, NOBODY, projectiles, fx); en.warnLeft = 0; return;
  }
  // he knows: as far as he can walk from here, doors don't stop him
  const r0 = g.row(en.y + en.h - 20); let a = g.col(en.cx), b = a; const stop = (c) => { const q = g.cell(c, r0) || g.cell(c, r0 - 1); return q && q.k !== "D"; };
  while (a > -12 && !stop(a - 1)) a--; while (b < g.nc + 12 && !stop(b + 1)) b++;
  en.patrolMin = g.x0 + a * T + 28; en.patrolMax = g.x0 + (b + 1) * T - 28;
  if (sameFloor(en, p)) { en.raidT = eye || g.clear(en.cx, chest(en), p.footX, p.y + 20) ? 6 : en.raidT - dt; en.update(dt, p, projectiles, fx); }
  else { en.raidT -= dt; en.update(dt, NOBODY, projectiles, fx); en.warnLeft = 0; }
  if (en.raidT <= 0 && !R.alarm) { en.raidMode = 0; en.susp = 0; en.homeL = Math.max(en.patrolMin, en.cx - 130); en.homeR = Math.min(en.patrolMax, en.cx + 130); }
}

// api: { state, fx, spawn(spec), hurt(villain, damage, dir), banner(a, b, s), score(n, x, y, text), stars(count), heroes() }
export function updateRaid(dt, lvl, api) {
  const R = lvl.raid, { state, fx } = api, g = R.grid; R.foes = state.enemies; R.t += dt; FREED.indoors = true;
  const heroes = api.heroes();
  if (R.hp === undefined) R.hp = heroes.map((h) => h.hp); heroes.forEach((h, i) => { if (h.hp < R.hp[i]) R.hurt = true; R.hp[i] = h.hp; });
  if (R.charge > 0) { // the charge on the back wall
    const was = R.charge; R.charge -= dt; if (Math.ceil(was * 3) !== Math.ceil(R.charge * 3)) sound.playDeflect();
    if (R.charge <= 0) { sound.playExplosion(true); fx.shake(20, 0.45); fx.addShockwave(R.x1 - 20, GROUND_Y - 90, 220, "#ffd166"); fx.burstDebris(R.x1, GROUND_Y - 90, 34, ["#a8452f", "#c9bfae", "#ffb84d"]); blastGrids(lvl, R.x1 - 20, GROUND_Y - 84, 118, fx); stunNear(lvl, R.x1 - 20, GROUND_Y - 60, 560, 3, api); state.slowmo = 0.9; }
  }
  // your shots make noise
  for (const pr of state.projectiles) if (pr.friendly && !pr.heard) { pr.heard = true; hears(lvl, pr.x, pr.y, 340); }
  // rooms light up when somebody looks in
  for (const r of R.rooms) {
    let see = 0;
    for (const p of heroes) {
      const inX = p.footX > r.x - 4 && p.footX < r.x + r.w + 4, inY = p.footY > r.y + 30 && p.footY <= r.y + r.h + 12; if (inX && inY) { see = 1; r.been = true; continue; }
      const ex = Math.max(r.x + 20, Math.min(r.x + r.w - 20, p.footX)), ey = r.y + r.h * 0.6;
      if (Math.hypot(ex - p.footX, ey - p.footY) < 620 && g.clear(p.footX, p.footY - 60, ex, ey)) { see = Math.max(see, 0.96); r.been = true; }
      else if (inY && (Math.abs(p.footX - r.x) < 105 || Math.abs(p.footX - r.x - r.w) < 105)) see = Math.max(see, 0.62); // an ear to the door
    }
    see = Math.max(see, r.been ? 0.45 : 0); r.seen += (see - r.seen) * Math.min(1, dt * 7);
  }
  // things that stood on a floor that is gone
  const drop = (o, h) => { const f = g.near(o.x) ? g.floorUnder(o.x + (h ? 4 : -10), h ? o.w - 8 : 20, o.y + h) : GROUND_Y; if (o.y + h < f - 1) { o.fallV = (o.fallV || 0) + 1700 * dt; o.y = Math.min(f - h, o.y + o.fallV * dt); } else o.fallV = 0; };
  for (const b of lvl.explosiveBarrels) if (!b.exploded) drop(b, b.h);
  for (const c of lvl.crates) if (!c.broken) drop(c, c.h);
  for (const pk of lvl.pickups) if (!pk.collected) drop(pk, 0);
  for (const h of R.hostages) {
    h.t += dt; if (!h.gone) drop(h, 0);
    if (!h.free) for (const p of heroes) if (Math.abs(p.footX - h.x) < 48 && Math.abs(p.footY - h.y) < 60) {
      h.free = true; h.t = 0; sound.playFreed(true); fx.addShockwave(h.x, h.y - 40, 80, "#7fe08a"); fx.burstFeathers(h.x, h.y - 50, 12, ["#ffd166", "#7fe08a", "#ffffff"]);
      const left = R.hostages.filter((q) => !q.free).length; api.score(500, h.x, h.y - 110, left ? `FREE! ${left} TO GO` : "EVERYBODY IS FREE!"); break;
    }
    if (h.free && h.t > 2.4) h.gone = true;
  }
  // too much noise for too long
  const angry = state.enemies.filter((e) => !e.dead && e.raidMode === 2 && !(e.stunTimer > 0)).length;
  if (!R.alarm && !R.done) {
    R.heat = Math.max(0, Math.min(1, R.heat + (angry ? dt / 9 : -dt / 14)));
    if (R.heat >= 1) { R.alarm = true; sound.playBossRoar(); fx.shake(8, 0.3); api.banner("MORE OF THEM ARE COMING IN", "THE ALARM IS RINGING!", 2.4); for (const [x, d] of [[X0 - 230, 1], [X0 - 330, 1], [R.x1 + 230, -1]]) { const e = api.spawn({ type: state.enemies[0] ? state.enemies[0].type : "riot", x, y: GROUND_Y, patrolMin: 60, patrolMax: lvl.worldWidth - 60 }); e.raidMode = 2; e.raidT = 99; e.susp = 1; e.homeL = 60; e.homeR = lvl.worldWidth - 60; e.facing = d; state.enemies.push(e); } }
  }
  if (!R.done && R.hostages.every((h) => h.free) && state.enemies.every((e) => e.dead)) { R.done = true; R.stars = 1 + (R.hurt ? 0 : 1) + (R.alarm ? 0 : 1); api.stars(R.stars, R); }
}
export function stunNear(lvl, x, y, r, secs, api) {
  let n = 0;
  for (const en of api.state.enemies) if (!en.dead && Math.abs(en.cx - x) < r && Math.abs(en.cy - y) < 130) { en.applyStatus("stun", secs); en.dazed = true; wake(en); n++; }
  if (n) api.fx.addPopup(x, y - 120, "SURPRISE!", "#ffd166", 24);
  return n;
}
// A door flies off its hinges: everyone near it is dazed, and time slows for a breath.
export function burstDoor(lvl, g, hit, p, api) {
  const x = g.x0 + (hit.c + 0.5) * T, dir = p.facing, fx = api.fx;
  let r = hit.r; while (g.cell(hit.c, r - 1) && g.cell(hit.c, r - 1).k === "D") r--;
  g.crush(hit.c, r, fx); fx.burstDebris(x + dir * 20, p.footY - 60, 26, ["#8a5a34", "#5f3b20", "#d9a066"]); fx.addShockwave(x, p.footY - 60, 130, "#ffd166"); fx.shake(12, 0.25); sound.playCrateBreak(); sound.playPunchSwing();
  for (const en of api.state.enemies) if (!en.dead && (en.cx - x) * dir > -30 && (en.cx - x) * dir < 330 && Math.abs(en.y + en.h - p.footY) < 90) { en.applyStatus("stun", 2.4); if (en.raidMode !== undefined) wake(en); en.dazed = true; }
  if (lvl.raid) { api.state.slowmo = Math.max(api.state.slowmo || 0, 0.55); hears(lvl, x, p.footY - 50, 420); }
}
// How the raid starts. way: "door" | "wall" | "roof"
export function startAt(lvl, way, p) {
  const R = lvl.raid; R.way = way;
  if (way === "wall") { p.x = R.x1 + 190; p.y = GROUND_Y - p.h; p.facing = -1; R.charge = 1.3; }
  else if (way === "roof") { p.x = R.sky - 170; p.y = TOP - p.h; p.facing = 1; }
  else { p.x = X0 - 190; p.y = GROUND_Y - p.h; p.facing = 1; }
}

// ---- drawing ----
export function drawRaidBack(ctx, lvl, camX, W, time) {
  const R = lvl.raid, g = R.grid, sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y); sky.addColorStop(0, "#0b1020"); sky.addColorStop(0.7, "#2a2440"); sky.addColorStop(1, "#4a3040");
  ctx.fillStyle = sky; ctx.fillRect(camX - 20, -40, W + 40, 760);
  for (let i = Math.floor(camX * 0.6 / 110) - 1; i < (camX * 0.6 + W) / 110 + 1; i++) { // the city at night, further away
    const v = Math.abs(Math.sin(i * 91.7) * 1000) % 1, h = 170 + v * 300, x = i * 110 + camX * 0.4; ctx.fillStyle = "#151427"; ctx.fillRect(x, GROUND_Y - h, 104, h);
    ctx.fillStyle = "rgba(255,206,120,0.4)"; for (let k = 0; k < 14; k++) if (Math.abs(Math.sin(i * 17 + k * 5.3)) > 0.72) ctx.fillRect(x + 12 + (k % 4) * 22, GROUND_Y - h + 18 + Math.floor(k / 4) * 40, 9, 13);
  }
  ctx.fillStyle = "#2b2a2f"; ctx.fillRect(camX - 20, GROUND_Y, W + 40, 100); ctx.fillStyle = "#454349"; ctx.fillRect(camX - 20, GROUND_Y, W + 40, 6);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; for (let x = Math.floor(camX / 160) * 160; x < camX + W + 160; x += 160) ctx.fillRect(x, GROUND_Y + 6, 3, 90);
  ctx.fillStyle = "#17141a"; ctx.fillRect(g.x0 + 4, TOP + 4, g.w - 8, 11 * T - 4);
  const art = pic("raid_rooms");
  for (const r of R.rooms) {
    if (r.x + r.w < camX - 40 || r.x > camX + W + 40 || !art) continue;
    const pw = r.h * 900 / 760; let x = r.x - 6, i = 0; const end = r.x + r.w + 6;
    while (x < end - 1) { const a = r.art[i % r.art.length], w = Math.min(pw, end - x), rep = Math.floor(i / r.art.length) % 2; ctx.save(); if (rep) { ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(art, (a % 3) * 900 + 2, Math.floor(a / 3) * 760 + 2, 896 * w / pw, 756, 0, r.y - 2, w, r.h + 4); } else ctx.drawImage(art, (a % 3) * 900 + 2, Math.floor(a / 3) * 760 + 2, 896 * w / pw, 756, x, r.y - 2, w + 0.5, r.h + 4); ctx.restore(); x += pw; i++; }
    const sh = ctx.createLinearGradient(0, r.y, 0, r.y + 40); sh.addColorStop(0, "rgba(0,0,0,0.6)"); sh.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = sh; ctx.fillRect(r.x, r.y, r.w, 40);
  }
  for (const l of lvl.ladders) { ctx.strokeStyle = "#c08a3e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(l.x + 5, l.topY - 34); ctx.lineTo(l.x + 5, l.bottomY); ctx.moveTo(l.x + l.w - 5, l.topY - 34); ctx.lineTo(l.x + l.w - 5, l.bottomY); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = "#8d6229"; ctx.beginPath(); for (let y = l.topY + 8; y < l.bottomY; y += 20) { ctx.moveTo(l.x + 6, y); ctx.lineTo(l.x + l.w - 6, y); } ctx.stroke(); }
  for (const d of lvl.doors) { ctx.fillStyle = "#0e1712"; ctx.fillRect(d.x + 4, GROUND_Y - 176, d.w - 8, 30); ctx.strokeStyle = "#7fe08a"; ctx.lineWidth = 2; ctx.strokeRect(d.x + 4, GROUND_Y - 176, d.w - 8, 30); ctx.fillStyle = "#7fe08a"; ctx.font = "900 15px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("LEAVE", d.x + d.w / 2, GROUND_Y - 155); ctx.fillStyle = "#3b3b42"; ctx.fillRect(d.x + d.w / 2 - 3, GROUND_Y - 146, 6, 146); }
  if (R.charge > 0) { ctx.fillStyle = "#b3261e"; ctx.fillRect(R.x1, GROUND_Y - 110, 12, 34); ctx.fillStyle = Math.sin(time * 26) > 0 ? "#ff5a4a" : "#5a1410"; ctx.beginPath(); ctx.arc(R.x1 + 6, GROUND_Y - 118, 6, 0, 7); ctx.fill(); }
}
export function drawRaidPeople(ctx, lvl, time) { // under the villains: prisoners and what the villains can see
  const R = lvl.raid, art = pic("raid_hostages");
  for (const h of R.hostages) {
    if (h.gone || !art) continue; const k = 0.27, up = h.free ? Math.abs(Math.sin(h.t * 7)) * 22 : 0; ctx.save(); ctx.globalAlpha = h.free ? Math.min(1, (2.4 - h.t) / 0.4) : 1;
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(h.x, h.y + 1, 26, 4, 0, 0, 7); ctx.fill();
    ctx.drawImage(art, ...hiCell(art, (h.who + (h.free ? 4 : 0)) * 250, 0, 250, 370), h.x - 125 * k, h.y - 370 * k - up + 1, 250 * k, 370 * k); ctx.restore();
  }
  for (const en of R.foes || []) {
    if (en.dead || en.raidMode === undefined || en.raidMode === 2 || en.stunTimer > 0 || !R.grid.near(en.cx)) continue;
    const y = chest(en), x = en.cx + en.facing * 14; let len = 430; for (let d = 30; d < 430; d += 20) { const q = R.grid.at(x + d * en.facing, y); if (q && q.k !== "G") { len = d; break; } }
    const gr = ctx.createLinearGradient(x, 0, x + en.facing * 430, 0), c = en.susp > 0.3 ? "255,150,60" : "255,240,150"; gr.addColorStop(0, `rgba(${c},0.34)`); gr.addColorStop(1, `rgba(${c},0.03)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + en.facing * len, y - len * 0.2); ctx.lineTo(x + en.facing * len, Math.min(en.y + en.h, y + len * 0.2)); ctx.lineTo(x, y + 4); ctx.fill();
  }
}
export function drawRaidDark(ctx, lvl) { // over the villains: rooms nobody has looked into
  const R = lvl.raid;
  for (const r of R.rooms) { const a = (1 - r.seen) * 0.96; if (a < 0.02) continue; ctx.fillStyle = `rgba(7,8,14,${a.toFixed(3)})`; ctx.fillRect(r.x - 3, r.y, r.w + 6, r.h + 1); }
  for (const en of R.foes || []) if (!en.dead && en.raidMark > 0) { ctx.font = "900 34px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = "#120c08"; ctx.fillStyle = en.raidMode === 2 ? "#ff4a3a" : "#ffd23f"; const s = en.raidMode === 2 ? "!" : "?", y = en.y - 16 - Math.min(1, en.raidMark) * 6; ctx.strokeText(s, en.cx, y); ctx.fillText(s, en.cx, y); }
}
export function drawRaidHud(ctx, lvl, W) { // on the screen, not in the world
  const R = lvl.raid, left = R.hostages.filter((h) => !h.free).length, foes = (R.foes || []).filter((e) => !e.dead).length, x = W / 2 - 170, y = 84;
  ctx.save(); ctx.fillStyle = "rgba(10,12,20,0.78)"; ctx.beginPath(); ctx.roundRect(x, y, 340, 44, 10); ctx.fill(); ctx.font = "900 15px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
  ctx.fillText(R.done ? "BUILDING CLEAR" : `PRISONERS ${left}   VILLAINS ${foes}`, W / 2, y + 19); ctx.fillStyle = "#33343f"; ctx.fillRect(x + 16, y + 28, 308, 7); ctx.fillStyle = R.alarm ? "#ff4a3a" : R.heat > 0.6 ? "#ff9f45" : "#ffd23f"; ctx.fillRect(x + 16, y + 28, 308 * (R.alarm ? 1 : R.heat), 7);
  ctx.font = "900 9px 'JetBrains Mono', monospace"; ctx.fillStyle = "#111"; if (R.heat > 0.15 || R.alarm) { ctx.textAlign = "left"; ctx.fillText("ALARM", x + 18, y + 35); } ctx.restore();
}

// ---- the plan ----
const WAYS = [
  { id: "door", name: "KICK THE DOOR IN", text: ["Everyone behind it is dazed.", "Straight in from the street."] },
  { id: "wall", name: "BLOW THE BACK WALL", text: ["Dazes them for longest.", "The whole floor hears it."] },
  { id: "roof", name: "DROP FROM THE ROOF", text: ["The quiet way in.", "Sneak up and punch from behind."] }
];
export class RaidPlan {
  constructor(parent) {
    this.canvas = document.createElement("canvas"); this.canvas.width = 1280; this.canvas.height = 720; this.canvas.id = "plan-screen"; this.canvas.className = "hidden"; parent.appendChild(this.canvas); this.active = false;
    this.canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); this.tap(e); });
  }
  open(lvl, done) { this.lvl = lvl; this.done = done; this.pick = 0; this.t = 0; this.active = true; this.canvas.classList.remove("hidden"); sound.playDoorEnter(); this.draw(); }
  tap(e) {
    const b = this.canvas.getBoundingClientRect(), k = Math.min(b.width / 1280, b.height / 720), x = (e.clientX - b.left - (b.width - 1280 * k) / 2) / k, y = (e.clientY - b.top - (b.height - 720 * k) / 2) / k;
    if (y < 80 && x > 1080) { this.close(null); return; }
    const i = Math.floor((x - 40) / 404); if (y > 520 && i >= 0 && i < 3) { if (this.pick === i || e.pointerType !== "mouse") { this.pick = i; this.press(); } else { this.pick = i; sound.playPunchSwing(); } }
  }
  move(d) { if (!this.active) return; this.pick = (this.pick + d + 3) % 3; sound.playPunchSwing(); }
  key(code) { if (code === "ArrowLeft" || code === "KeyA") this.move(-1); else if (code === "ArrowRight" || code === "KeyD") this.move(1); else if (code === "Escape") this.close(null); else if (/^Digit[123]$/.test(code)) { this.pick = Number(code[5]) - 1; this.press(); } else if (["Enter", "Space", "KeyE", "KeyY", "NumpadEnter"].includes(code)) this.press(); }
  press() { if (this.active && this.t > 0.35) this.close(WAYS[this.pick].id); }
  close(way) { this.active = false; this.canvas.classList.add("hidden"); const d = this.done; this.done = null; if (d) d(way); }
  update(dt) { if (!this.active) return; this.t += dt; this.draw(); }
  draw() {
    const ctx = this.canvas.getContext("2d"), lvl = this.lvl, R = lvl.raid, g = R.grid, t = this.t, two = "900 ", mono = "px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#0c2036"; ctx.fillRect(0, 0, 1280, 720); ctx.strokeStyle = "rgba(120,190,255,0.09)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 1280; i += 32) { ctx.moveTo(i, 0); ctx.lineTo(i, 720); } for (let i = 0; i < 720; i += 32) { ctx.moveTo(0, i); ctx.lineTo(1280, i); } ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = two + 34 + mono; ctx.fillText("THE PLAN", 44, 54); ctx.fillStyle = "#8fc9ff"; ctx.font = two + 18 + mono; ctx.fillText(lvl.hallDoor.name, 230, 52);
    ctx.strokeStyle = "#8fc9ff"; ctx.lineWidth = 2; ctx.strokeRect(1100, 24, 140, 42); ctx.textAlign = "center"; ctx.fillText("NOT YET", 1170, 51);
    const s = Math.min(1100 / g.w, 0.68), ox = 640 - g.w * s / 2, oy = 118, X = (x) => ox + (x - g.x0) * s, Y = (y) => oy + (y - TOP) * s, art = pic("raid_rooms");
    for (const r of R.rooms) { ctx.save(); ctx.beginPath(); ctx.rect(X(r.x), Y(r.y), r.w * s, r.h * s); ctx.clip(); const pw = r.h * s * 1.184; if (art) for (let i = 0; i * pw < r.w * s; i++) { const a = r.art[i % r.art.length]; ctx.globalAlpha = 0.4; ctx.drawImage(art, (a % 3) * 900, Math.floor(a / 3) * 760, 900, 760, X(r.x) + i * pw, Y(r.y), pw, r.h * s); } ctx.globalAlpha = 1; ctx.fillStyle = "rgba(20,70,130,0.42)"; ctx.fillRect(X(r.x), Y(r.y), r.w * s, r.h * s); ctx.restore(); }
    for (let r = 0; r < g.nr; r++) for (let c = 0; c < g.nc; c++) { const q = g.cells[r][c]; if (!q) continue; ctx.fillStyle = q.k === "D" ? "#ffcf66" : q.k === "G" ? "#8ff0ff" : "#dcecff"; const n = q.k === "D" ? 7 : 0; ctx.fillRect(ox + c * T * s + n, oy + r * T * s, T * s - n * 2 + 0.6, T * s + 0.6); }
    ctx.strokeStyle = "#ffcf66"; ctx.lineWidth = 2; for (const l of lvl.ladders) for (let y = l.topY; y < l.bottomY; y += 18) { ctx.beginPath(); ctx.moveTo(X(l.x + 6), Y(y)); ctx.lineTo(X(l.x + l.w - 6), Y(y)); ctx.stroke(); }
    for (const b of lvl.explosiveBarrels) if (!b.exploded) { ctx.fillStyle = "#ff8a3d"; ctx.fillRect(X(b.x), Y(b.y), b.w * s, b.h * s); }
    const hs = pic("raid_hostages"); for (const h of R.hostages) if (!h.free) { ctx.fillStyle = `rgba(120,240,150,${0.3 + Math.sin(t * 4) * 0.12})`; ctx.beginPath(); ctx.arc(X(h.x), Y(h.y - 40), 30, 0, 7); ctx.fill(); if (hs) ctx.drawImage(hs, ...hiCell(hs, h.who * 250, 0, 250, 370), X(h.x) - 24, Y(h.y) - 70, 47, 70); }
    lvl.enemySpawns.forEach((e, i) => { const foe = R.foes ? R.foes[i] : null; if (foe && foe.dead) return; const a = e.patrolMin + 30, b = e.patrolMax - 30, ph = t * 0.5 + i, x = X((a + b) / 2 + Math.sin(ph) * (b - a) / 2), y = Y(e.y - 46), d = Math.cos(ph) > 0 ? 1 : -1; ctx.fillStyle = "rgba(255,90,70,0.28)"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * 74, y - 17); ctx.lineTo(x + d * 74, y + 17); ctx.fill(); ctx.fillStyle = "#ff4a3a"; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); });
    // where you come in
    const spot = [[X(g.x0) - 12, Y(GROUND_Y - 80), 1, 0], [X(R.x1) + 12, Y(GROUND_Y - 80), -1, 0], [X(R.sky), Y(TOP) - 6, 0, 1]][this.pick], pu = 8 + Math.sin(t * 7) * 7; ctx.save(); ctx.translate(spot[0] - spot[2] * pu, spot[1] - spot[3] * pu); ctx.rotate(Math.atan2(spot[3], spot[2])); ctx.fillStyle = "#7fff9a"; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-24, -20); ctx.lineTo(-24, -8); ctx.lineTo(-50, -8); ctx.lineTo(-50, 8); ctx.lineTo(-24, 8); ctx.lineTo(-24, 20); ctx.fill(); ctx.restore();
    ctx.font = two + 16 + mono; ctx.textAlign = "left"; const key = [["#ff4a3a", "VILLAIN"], ["#78f096", "PRISONER"], ["#ffcf66", "DOOR"], ["#ff8a3d", "BARREL"]]; key.forEach(([c, n], i) => { ctx.fillStyle = c; ctx.fillRect(60 + i * 160, 466, 16, 16); ctx.fillStyle = "#cfe4ff"; ctx.fillText(n, 84 + i * 160, 480); }); ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.fillText("PICK YOUR WAY IN", 1236, 480);
    WAYS.forEach((w, i) => { const x = 40 + i * 404, on = i === this.pick; ctx.fillStyle = on ? "#1f5a3a" : "#14304e"; ctx.beginPath(); ctx.roundRect(x, 506, 392, 176, 14); ctx.fill(); ctx.strokeStyle = on ? "#7fff9a" : "#4d7fae"; ctx.lineWidth = on ? 5 : 2; ctx.stroke(); ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = two + 25 + mono; ctx.fillText(w.name, x + 196, 560); ctx.font = "700 18" + mono; ctx.fillStyle = "#d3e6fb"; w.text.forEach((l, j) => ctx.fillText(l, x + 196, 602 + j * 30)); });
  }
}
// a room nobody can see into keeps its secrets
export const raidLit = (lvl, x, y) => { const r = lvl.raid.rooms.find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); return !r || r.seen > 0.4; };
