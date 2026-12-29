// Walls, floors and huts you can blow apart. A grid of 40 px blocks standing on the street (or a whole building, see raid.js). v3.0.24
// Heroes and villains walk on it and bump into it, shots chip it, blasts open it, and anything left hanging in the air comes down.
import { GROUND_Y } from "./level.js?v=574";
import { sound } from "./audio.js?v=574";

export const T = 40;
// hp: how much it takes. tex: which picture in assets/raid_blocks.webp (320 px each, 4 x 4 blocks).
const KIND = {
  "#": { hp: 4, tex: 0, bits: ["#a8452f", "#7d2f20", "#c9bfae"] }, // brick
  "=": { hp: 6, tex: 1, bits: ["#8f8d86", "#6b6963", "#b4b1a8"] }, // concrete
  "-": { hp: 3, tex: 2, bits: ["#8a5a34", "#5f3b20", "#b98352"] }, // floorboards
  "S": { hp: Infinity, tex: 3, bits: ["#ffd166"] },                // steel: never breaks
  "G": { hp: 1, tex: 4, bits: ["#bfe9ee", "#8fc9d2", "#ffffff"] }, // glass
  "D": { hp: 2, tex: 7, bits: ["#8a5a34", "#5f3b20", "#b98352"] }, // door: goes in one piece
  "B": { hp: 5, tex: 6, bits: ["#b79a68", "#8d7446", "#d8c08d"] }, // sandbags
  "C": { hp: 2, tex: 7, bits: ["#8a5a34", "#5f3b20", "#b98352"] }  // crate boards
};
let art = null;
if (typeof Image !== "undefined") { art = new Image(); art.src = "assets/raid_blocks.webp?v=574"; }
let lastCrack = 0;
const crackSound = (big) => { const n = performance.now(); if (n - lastCrack < 70) return; lastCrack = n; if (big) sound.playExplosion(false); else sound.playCrateBreak(); };

export class Grid {
  // rows: equal strings, the last one stands on the ground. "." = nothing there.
  constructor(x0, rows) {
    this.x0 = x0; this.nr = rows.length; this.nc = rows[0].length; this.y0 = GROUND_Y - this.nr * T; this.w = this.nc * T;
    this.cells = rows.map((r) => [...r].map((k) => (KIND[k] ? { k, hp: KIND[k].hp, hurt: 0 } : null)));
    this.fall = []; this.dirty = false; this.onBreak = null; // (x, y, kind, loud)
  }
  col(x) { return Math.floor((x - this.x0) / T); }
  row(y) { return Math.floor((y - this.y0) / T); }
  cell(c, r) { return r >= 0 && r < this.nr && c >= 0 && c < this.nc ? this.cells[r][c] : null; }
  at(x, y) { return this.cell(this.col(x), this.row(y)); }
  near(x, pad = 0) { return x > this.x0 - pad && x < this.x0 + this.w + pad; }

  crush(c, r, fx, quiet = false) { // this block is gone
    const q = this.cell(c, r); if (!q || q.hp === Infinity) return false;
    this.cells[r][c] = null; this.dirty = true;
    const x = this.x0 + (c + 0.5) * T, y = this.y0 + (r + 0.5) * T;
    fx.burstDebris(x, y, quiet ? 4 : 8, KIND[q.k].bits); if (!quiet) fx.burstDust(x, y + 14, 4, "#cfc2b0");
    if (q.k === "D") for (const d of [-1, 1]) { const n = this.cell(c, r + d); if (n && n.k === "D") this.crush(c, r + d, fx, true); }
    if (!quiet) { if (q.k === "G") sound.playShieldBreak(); else crackSound(false); if (this.onBreak) this.onBreak(x, y, q.k); }
    return true;
  }
  hit(c, r, dmg, fx) { // true if it stopped something
    const q = this.cell(c, r); if (!q) return false;
    const x = this.x0 + (c + 0.5) * T, y = this.y0 + (r + 0.5) * T;
    if (q.hp === Infinity) { fx.burstSparks(x, y, 4, "#ffd166"); return true; }
    q.hp -= dmg; q.hurt = 1;
    if (q.hp <= 0) this.crush(c, r, fx); else fx.burstDebris(x, y, 3, KIND[q.k].bits);
    return true;
  }
  blast(x, y, rad, fx) {
    let n = 0;
    for (let r = Math.max(0, this.row(y - rad)); r <= Math.min(this.nr - 1, this.row(y + rad)); r++) for (let c = Math.max(0, this.col(x - rad)); c <= Math.min(this.nc - 1, this.col(x + rad)); c++) {
      const q = this.cells[r][c]; if (!q || q.hp === Infinity) continue;
      const d = Math.hypot(this.x0 + (c + 0.5) * T - x, this.y0 + (r + 0.5) * T - y);
      if (d < rad) { if (this.crush(c, r, fx, n > 5)) n++; } else if (d < rad + 34) { q.hp -= 2; if (q.hp <= 0) this.crush(c, r, fx, true); }
    }
    if (n) crackSound(true);
    if (this.onBreak) this.onBreak(x, y, "blast");
    return n;
  }
  settle() { // whatever no longer hangs on to the ground (or to steel) drops
    this.dirty = false;
    const ok = this.cells.map((r) => r.map(() => false)), todo = [];
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) if (this.cells[r][c] && (r === this.nr - 1 || this.cells[r][c].k === "S")) { ok[r][c] = true; todo.push([c, r]); }
    while (todo.length) { const [c, r] = todo.pop(); for (const [a, b] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (this.cell(a, b) && !ok[b][a]) { ok[b][a] = true; todo.push([a, b]); } }
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) if (this.cells[r][c] && !ok[r][c]) { this.fall.push({ x: this.x0 + c * T, y: this.y0 + r * T, k: this.cells[r][c].k, c, r, vy: 0, wait: Math.random() * 0.12, spin: (Math.random() - 0.5) * 1.6, a: 0 }); this.cells[r][c] = null; }
  }
  // crushed(villain) is called for anyone a falling block lands on
  update(dt, enemies, fx, crushed) {
    if (this.dirty) this.settle();
    for (const f of this.fall) {
      if ((f.wait -= dt) > 0) continue;
      f.vy = Math.min(1100, f.vy + 1700 * dt); f.y += f.vy * dt; f.a += f.spin * dt;
      for (const en of enemies) if (!en.dead && !(en.bonked > 0) && f.x < en.x + en.w && f.x + T > en.x && f.y + T > en.y && f.y < en.y + en.h) { en.bonked = 0.7; crushed(en); }
      if (f.y + T >= GROUND_Y || this.at(f.x + T / 2, f.y + T)) { f.done = true; fx.burstDebris(f.x + T / 2, f.y + T - 6, 6, KIND[f.k].bits); fx.burstDust(f.x + T / 2, f.y + T, 4, "#cfc2b0"); crackSound(false); }
    }
    if (this.fall.length) this.fall = this.fall.filter((f) => !f.done);
  }
  // nothing solid on the straight line between two points
  clear(x0, y0, x1, y1, glass = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
    for (let i = 1; i < n; i++) { const q = this.at(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (q && !(glass && q.k === "G")) return false; }
    return true;
  }
  // tops of blocks around x, as ledges to land on
  tops(x, out) {
    if (!this.near(x, 80)) return;
    for (let c = Math.max(0, this.col(x) - 2); c <= Math.min(this.nc - 1, this.col(x) + 2); c++) for (let r = 0; r < this.nr; r++) if (this.cells[r][c] && !this.cell(c, r - 1)) out.push({ x: this.x0 + c * T, y: this.y0 + r * T, w: T, h: T, oneWay: true });
  }
  floorUnder(x, w, foot) { // first thing to stand on at or below the feet
    let best = GROUND_Y;
    for (let c = this.col(x + 6); c <= this.col(x + w - 6); c++) for (let r = Math.max(0, this.row(foot - 12)); r < this.nr; r++) if (this.cell(c, r) && !this.cell(c, r - 1)) { best = Math.min(best, this.y0 + r * T); break; }
    return best;
  }
  // stop b at walls: ox = where it was. Returns the block it ran into.
  walls(b, ox, height = b.h) {
    const top = b.y + b.h - height, rows = []; for (let r = this.row(top + 4); r <= this.row(b.y + b.h - 10); r++) rows.push(r);
    const dx = b.x - ox, n = Math.max(1, Math.ceil(Math.abs(dx) / 18)); let x = ox;
    for (let i = 1; i <= n; i++) {
      const nx = ox + dx * i / n, side = dx > 0 ? nx + b.w : nx, c = this.col(side);
      for (const r of rows) if (this.cell(c, r)) { b.x = dx > 0 ? Math.min(x, this.x0 + c * T - b.w - 0.01) : Math.max(x, this.x0 + (c + 1) * T + 0.01); return { c, r, k: this.cell(c, r).k }; }
      x = nx;
    }
    return null;
  }

  draw(ctx, camX, W, time) {
    if (this.x0 + this.w < camX - 60 || this.x0 > camX + W + 60) return;
    const c0 = Math.max(0, this.col(camX - 60)), c1 = Math.min(this.nc - 1, this.col(camX + W + 60)), ready = art && art.naturalWidth;
    for (let r = 0; r < this.nr; r++) for (let c = c0; c <= c1; c++) {
      const q = this.cells[r][c]; if (!q) continue;
      const x = this.x0 + c * T, y = this.y0 + r * T, K = KIND[q.k]; if (q.hurt > 0) q.hurt -= 0.08;
      if (q.k === "D") { // one tall door
        if (this.cell(c, r - 1) && this.cell(c, r - 1).k === "D") continue;
        let n = 1; while (this.cell(c, r + n) && this.cell(c, r + n).k === "D") n++;
        ctx.fillStyle = "#1a120c"; ctx.fillRect(x, y, T, n * T); if (ready) ctx.drawImage(art, 7 * 320, 0, 320, 320, x + 5, y + 2, T - 10, n * T - 2);
        ctx.fillStyle = "#ffcf66"; ctx.beginPath(); ctx.arc(x + T - 11, y + n * T * 0.55, 3, 0, 7); ctx.fill(); continue;
      }
      if (q.k === "G") { ctx.globalAlpha = 0.6; if (ready) ctx.drawImage(art, 4 * 320, 0, 320, 320, x, y, T, T); ctx.globalAlpha = 1; ctx.strokeStyle = "#3b3f3e"; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3); continue; }
      const m = q.k === "C" ? 1 : 4, s = 320 / m;
      if (ready) ctx.drawImage(art, K.tex * 320 + (c % m) * s, (r % m) * s, s, s, x, y, T + 0.5, T + 0.5); else { ctx.fillStyle = K.bits[0]; ctx.fillRect(x, y, T, T); }
      const h = K.hp === Infinity ? 1 : q.hp / K.hp;
      if (h < 1) { ctx.strokeStyle = "rgba(18,12,8,0.8)"; ctx.lineWidth = 2; ctx.beginPath(); const v = (c * 7 + r * 13) % 9; ctx.moveTo(x + 6 + v, y); ctx.lineTo(x + 18, y + 15); ctx.lineTo(x + 11 + v, y + 27); ctx.lineTo(x + 24, y + T); ctx.moveTo(x + 18, y + 15); ctx.lineTo(x + T, y + 9 + v); if (h < 0.5) { ctx.moveTo(x + 11 + v, y + 27); ctx.lineTo(x, y + 33); ctx.moveTo(x + 11 + v, y + 27); ctx.lineTo(x + T, y + 31); } ctx.stroke(); }
      if (q.hurt > 0) { ctx.fillStyle = `rgba(255,240,200,${q.hurt * 0.35})`; ctx.fillRect(x, y, T, T); }
      // edges, so a hole reads as a hole
      if (!this.cell(c, r - 1)) { ctx.fillStyle = "rgba(255,240,215,0.34)"; ctx.fillRect(x, y, T, 3); }
      ctx.fillStyle = "rgba(0,0,0,0.5)"; if (!this.cell(c, r + 1) && r < this.nr - 1) ctx.fillRect(x, y + T - 5, T, 5); if (!this.cell(c + 1, r)) ctx.fillRect(x + T - 3, y, 3, T); if (!this.cell(c - 1, r)) ctx.fillRect(x, y, 2, T);
    }
    for (const f of this.fall) { const K = KIND[f.k]; ctx.save(); ctx.translate(f.x + T / 2, f.y + T / 2); ctx.rotate(f.a); if (ready) ctx.drawImage(art, K.tex * 320 + (f.c % 4) * 80, (f.r % 4) * 80, 80, 80, -T / 2, -T / 2, T, T); ctx.restore(); }
  }
  drawBack(ctx, camX, W) { // the shadowy inside of a hut on the street
    if (this.x0 + this.w < camX - 60 || this.x0 > camX + W + 60) return;
    for (let c = 0; c < this.nc; c++) for (let r = 0, roof = false; r < this.nr; r++) {
      if (this.cells[r][c]) { roof = true; continue; } if (!roof) continue; // no roof left, no room left
      const x = this.x0 + c * T, y = this.y0 + r * T; if (art && art.naturalWidth) ctx.drawImage(art, 320 + (c % 4) * 80, (r % 4) * 80, 80, 80, x, y, T + 0.5, T + 0.5); ctx.fillStyle = "rgba(14,12,18,0.72)"; ctx.fillRect(x, y, T + 0.5, T + 0.5);
    }
  }
}

// ---- used by game.js on any level that has grids ----
export const solidAt = (lvl, x, y) => { for (const g of lvl.grids || []) { const q = g.at(x, y); if (q) return g; } return null; };
export function ledges(lvl, p) { if (!lvl.grids) return lvl.platforms; const out = []; for (const g of lvl.grids) g.tops(p.x + p.w / 2, out); return out.length ? lvl.platforms.concat(out) : lvl.platforms; }
export const blastGrids = (lvl, x, y, rad, fx) => { let n = 0; for (const g of lvl.grids || []) if (g.near(x, rad)) n += g.blast(x, y, rad, fx); return n; };

const HEAD = 88; // how tall a hero really is, hair and all
// After a hero has moved. burst(grid, hit, hero) is called when he runs or dashes into a door.
export function heroMeetsBlocks(lvl, p, ox, oy, fx, burst) {
  for (const g of lvl.grids || []) {
    if (!g.near(p.x, 90) || p.onLadder) continue;
    if (Math.abs(p.x - ox) > 130) continue; // carried somewhere else on purpose
    const hit = g.walls(p, ox);
    if (hit) { if (hit.k === "D" && (p.dashTimer > 0 || p.superBlitzTimer > 0)) burst(g, hit, p); else p.vx = 0; }
    if (p.y < oy) { // bumping his head
      const r = g.row(p.y + p.h - HEAD), c = [g.col(p.x + 5), g.col(p.x + p.w - 5)];
      for (const q of c) if (g.cell(q, r) && g.row(oy + p.h - HEAD + 6) > r) { p.y = g.y0 + (r + 1) * T + HEAD - p.h; p.vy = Math.max(0, p.vy); break; }
    }
    let up = 0; while (up < 14 && g.at(p.x + p.w / 2, p.y + p.h - 14)) { p.y -= T / 2; up++; } // never stuck inside a wall
    if (up) p.vy = 0;
    if (p.onGround) { const q = g.at(p.x + p.w / 2, p.y + p.h + 6); if (q && q.k === "G") { const c = g.col(p.x + p.w / 2), r = g.row(p.y + p.h + 6); for (const d of [0, -1, 1]) { const n = g.cell(c + d, r); if (n && n.k === "G") g.crush(c + d, r, fx); } p.onGround = false; } } // a skylight won't hold him
  }
}
// One swing: a fist takes out everything from his head to his feet in the first column it reaches. Ducking, it goes through the floor.
export function punchGrids(lvl, p, box, dmg, fx, burst) {
  let any = false;
  for (const g of lvl.grids || []) {
    if (!g.near(p.x, 120) || p.punchHitIds.has(g)) continue;
    if (p.crouching || p.holdDown) { const r = g.row(p.footY + 8); let n = 0; for (const d of [0, 1, -1]) { const c = g.col(p.footX) + d; if (g.cell(c, r)) { g.hit(c, r, dmg * 3, fx); n++; } } if (n) { p.punchHitIds.add(g); any = true; } continue; }
    const r0 = g.row(p.footY - HEAD), r1 = g.row(p.footY - 8), from = g.col(p.footX), n = Math.ceil((p.facing > 0 ? box.x + box.w - p.footX : p.footX - box.x) / T);
    for (let i = 0; i <= n; i++) {
      const c = from + i * p.facing; let got = false;
      for (let r = r0; r <= r1; r++) { const q = g.cell(c, r); if (!q) continue; got = true; if (q.k === "D") { burst(g, { c, r, k: "D" }, p); break; } g.hit(c, r, dmg * 2, fx); }
      if (got) { p.punchHitIds.add(g); any = true; break; }
    }
  }
  if (any) fx.shake(4, 0.1);
  return any;
}
// A shot on its way from (ox, oy): the block it runs into, or null.
export function shotMeets(lvl, pr, ox, oy) {
  for (const g of lvl.grids || []) {
    if (!g.near(pr.x, 40) && !g.near(ox, 40)) continue;
    const n = Math.max(1, Math.ceil(Math.hypot(pr.x - ox, pr.y - oy) / 12));
    for (let i = 1; i <= n; i++) { const x = ox + (pr.x - ox) * i / n, y = oy + (pr.y - oy) * i / n; if (g.at(x, y)) return { g, c: g.col(x), r: g.row(y), x, y }; }
  }
  return null;
}
const FLY = new Set(["drone", "wasp", "tomcat", "drillDrone", "tinPigeon", "turret"]);
// Villains stand on blocks, stop at walls, and drop when the floor goes.
export function villainMeetsBlocks(lvl, en, ox, dt) {
  if (en.bonked > 0) en.bonked -= dt;
  if (FLY.has(en.type) || en.dead) return null;
  for (const g of lvl.grids || []) {
    if (en.street === undefined) en.street = en.groundY || GROUND_Y;
    if (!g.near(en.cx, 70)) { if (en.onBlocks === g) { en.onBlocks = null; en.groundY = en.street; if (en.y + en.h < en.groundY - 2) en.onGround = false; } continue; }
    en.onBlocks = g;
    const hit = Math.abs(en.x - ox) < 130 ? g.walls(en, ox) : null;
    if (hit) en.vx = 0;
    const foot = en.y + en.h, floor = g.floorUnder(en.x, en.w, foot);
    en.groundY = floor;
    if (foot < floor - 2 && en.onGround) { en.onGround = false; en.vy = 0; en.fellFrom = foot; }
    if (en.fellFrom && en.onGround) { if (foot - en.fellFrom > 90) { en.applyStatus("stun", 2.2); en.dazed = true; } en.fellFrom = 0; }
    return hit;
  }
  return null;
}

// ---- huts and barricades on the streets ----
const HUTS = [
  { rows: ["BB.....BB", "=========", "#.......#", "D.......D", "D.......D", "D.......D"], barrel: 4, crate: 6, guard: 3, roof: 4 },
  { rows: ["..BB...", ".BBBBC.", "BBBBBCC"], guard: 5 },
  { rows: ["BBB...BBB", "---------", "#.......#", "G.......D", "#.......D", "#.......D"], barrel: 6, crate: 2, guard: 4, roof: 4 }
];
// Finds empty stretches of pavement: no doors, arenas, ledges, safes or anything else in the way.
export function addHuts(lvl, idx, thugs) {
  if (!lvl.doors || lvl.isSky || !lvl.worldWidth) return;
  const spans = [], add = (a, b) => spans.push([a, b]);
  for (const d of lvl.doors) add(d.x - 90, d.x + d.w + 90);
  if (lvl.deadEnd) add(lvl.deadEnd.x - 480, lvl.deadEnd.x + 420);
  for (const q of [...(lvl.safes || []), ...(lvl.destructibles || []), ...(lvl.hazards || [])]) if (q.y + (q.h || 0) > 420) add(q.x - 16, q.x + (q.w || 60) + 16);
  for (const l of lvl.ladders || []) add(l.x - 50, l.x + l.w + 50);
  for (const c of lvl.checkpoints || []) add(c.x - 110, c.x + 110);
  for (const p of lvl.platforms) if (p.type !== "street" && p.y > 385) add(p.x - 10, p.x + p.w + 10); // crates, barrels and pickups may end up inside a hut: that's loot
  for (const a of [lvl.hordeArena, lvl.miniBossArena, lvl.bossArena]) if (a) add(Math.min(a.left, a.triggerX || a.left) - 160, a.right + 120);
  const end = Math.min(lvl.worldWidth, lvl.bossArena ? lvl.bossArena.left : 1e9) - 500, free = (x, w) => spans.every(([a, b]) => x + w < a || x > b);
  lvl.grids = lvl.grids || [];
  for (const [i, want] of [0.16, 0.42, 0.68, 0.88].entries()) {
    let hut = null, w = 0, best = null;
    for (let j = 0; j < HUTS.length && best === null; j++) { // if one kind doesn't fit, try the next
      hut = HUTS[(idx + i + j) % HUTS.length]; w = hut.rows[0].length * T;
      for (let d = 0; d < 1700 && best === null; d += 40) for (const x of [want * end + d, want * end - d]) if (x > 1100 && x + w < end && free(x, w)) { best = Math.round(x); break; }
    }
    if (best === null) continue;
    add(best - 520, best + w + 520); lvl.grids.push(new Grid(best, hut.rows));
    const thug = (c, y) => lvl.enemySpawns.push({ type: thugs[(idx * 2 + i) % thugs.length], x: best + c * T, y, patrolMin: best + 50, patrolMax: best + w - 50 });
    if (hut.guard) { if (hut.barrel) thug(hut.guard, GROUND_Y); else lvl.enemySpawns.push({ type: thugs[(idx + i) % thugs.length], x: best + w + 60, y: GROUND_Y, patrolMin: best + w + 10, patrolMax: best + w + 330 }); }
    if (hut.roof) thug(hut.roof, GROUND_Y - (hut.rows.length - 1) * T);
    if (hut.barrel) lvl.explosiveBarrels.push({ x: best + hut.barrel * T, y: GROUND_Y - 52, w: 36, h: 52 });
    if (hut.crate) lvl.crates.push({ x: best + hut.crate * T, y: GROUND_Y - 46, w: 46, h: 46, loot: i % 2 ? "shield" : "medkit" });
  }
}
