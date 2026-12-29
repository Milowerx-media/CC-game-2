// WALKING INTO THE PICTURE. Two things:
// 1) On any street, hold up or down to step a little away from or toward the camera (zoff, 0 to LANE). Only the drawing moves, so fights work as before.
// 2) Some paintings have real paths in them. SCENES lists where you may walk (WALK), what stands in front (HIDE) and what is hidden back there (LOOT),
//    in the painting's own pixels (2520 x 1080). From the back of the street, keep holding up at an opening (OPEN) and you walk right in.
import { sound } from "./audio.js?v=554";

const GROUND = 636, LANE = 40, K = 1.5, STEP = 1540; // one painting is 1680 x 720 on the street and starts every STEP
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FAR = [[500, 0.29], [520, 0.31], [580, 0.4], [670, 0.52], [720, 0.62], [800, 0.75], [885, 0.905], [955, 1]]; // how big you are at each height
const size = (y) => { for (let i = 1; i < FAR.length; i++) if (y <= FAR[i][0]) { const [a, s] = FAR[i - 1], [b, t] = FAR[i]; return s + (t - s) * clamp((y - a) / (b - a), 0, 1); } return 1; };
const SCENES = {
  "subway:2": {
    open: [[210, 450], [2090, 2270]],
    walk: [
      [[200, 895], [450, 895], [570, 800], [700, 748], [935, 726], [935, 690], [710, 676], [530, 676], [440, 750], [240, 810]], // the path on the left bank
      [[870, 702], [1090, 666], [1240, 653], [1400, 660], [1560, 690], [1640, 706], [1560, 724], [1400, 692], [1240, 679], [1080, 692], [900, 726]], // the stone bridge
      [[535, 690], [556, 575], [692, 575], [712, 690]], // steps up to the camp
      [[555, 592], [555, 562], [760, 536], [920, 516], [1090, 508], [1250, 496], [1410, 508], [1500, 520], [1600, 516], [1720, 510], [1720, 536], [1600, 542], [1500, 545], [1410, 528], [1250, 513], [1090, 528], [920, 540], [770, 566], [720, 592]], // the high path: behind the pillars and over the far bridge
      [[1650, 538], [1660, 508], [1790, 508], [1802, 530], [1872, 690], [1738, 690]], // steps down the right side
      [[1540, 724], [1600, 688], [1738, 672], [1872, 672], [1960, 700], [2150, 706], [2200, 760], [2280, 830], [2290, 895], [2080, 895], [1960, 795], [1800, 742], [1640, 732]] // the right bank, past the tent
    ],
    hide: [ // [base, outline]: drawn over you while you are farther away than the base
      [660, [[760, 230], [965, 230], [905, 330], [893, 430], [920, 520], [926, 600], [905, 662], [820, 668], [800, 600], [782, 560], [768, 470], [790, 400], [765, 300]]],
      [570, [[1010, 250], [1100, 250], [1080, 330], [1070, 420], [1085, 480], [1112, 545], [1112, 572], [1000, 572], [1030, 480], [1030, 400], [1015, 330]]],
      [645, [[1440, 250], [1640, 230], [1592, 330], [1590, 430], [1605, 520], [1612, 640], [1480, 645], [1468, 560], [1500, 470], [1510, 380], [1480, 300]]]
    ],
    loot: [["vial", 1120, 678], ["vial", 1240, 666], ["vial", 1360, 674], ["cd", 620, 572], ["vial", 960, 524], ["vial", 1250, 504], ["vial", 1450, 520], ["medkit", 1725, 522], ["vial", 2060, 720], ["vial", 2120, 726], ["vial", 330, 830]]
  }
};
const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };
const can = (S, x, y) => S.walk.some((P) => inside(P, x, y));
const themeOf = (l) => (l && l.meta && l.meta.theme) || "city";
export function sceneAt(level, x) { // the painting under this spot of the street, if it has paths
  if (!level || level.isHallway || level.isSky) return null; const i = Math.floor(x / STEP), S = SCENES[`${themeOf(level)}:${i % 5}`]; if (!S) return null;
  const x0 = i * STEP; let loot = (level.deepLoot = level.deepLoot || {})[x0]; if (!loot) loot = level.deepLoot[x0] = S.loot.map(([k, lx, ly]) => ({ k, x: lx, y: ly })); return { S, x0, loot };
}

// Call before a hero's own update. Returns true while he is inside the painting (then the street rules do not apply to him).
export function walkDepth(p, inp, dt, level, api) {
  if (p.deep) return deep(p, inp, dt, api);
  if (level.isHallway || level.isSky) { p.zoff = 0; return false; }
  const street = p.onGround && !p.onLadder && Math.abs(p.footY - GROUND) < 3, z = p.zoff || 0;
  const rung = street && (level.ladders || []).some((l) => Math.abs(l.x + l.w / 2 - p.footX) < 40), v = street && !rung ? (inp.up ? 1 : 0) - (inp.down ? 1 : 0) : 0;
  p.zoff = street ? clamp(z + v * 120 * dt, 0, LANE) : p.onGround || p.onLadder ? Math.max(0, z - 260 * dt) : z;
  if (z > 0 && inp.down && street) inp.down = false; // step forward first, crouch when you are at the front
  if (v && p.zoff !== z && Math.abs(p.vx) < 30) { p.vx += (p.facing || 1) * 31; } // his legs move
  if (v > 0 && p.zoff >= LANE && !api.busy()) { const s = sceneAt(level, p.footX); if (s && can(s.S, (p.footX - s.x0) * K, 886)) { p.deep = { ...s, x: (p.footX - s.x0) * K, y: 886, h: 0, vh: 0, was: true }; p.zoff = 0; api.popup(p.footX, GROUND - 150, "INTO THE CAVE"); } }
  return false;
}
function deep(p, inp, dt, api) {
  const d = p.deep, s = size(d.y); let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0); if (api.busy()) dy = 1; const n = dx && dy ? 0.75 : 1;
  const nx = d.x + dx * 430 * s * n * dt, ny = d.y + dy * 250 * s * n * dt, ox = d.x, oy = d.y;
  if (can(d.S, nx, ny)) { d.x = nx; d.y = ny; } else if (dx && can(d.S, nx, d.y)) d.x = nx; else if (dy && can(d.S, d.x, ny)) d.y = ny;
  else for (const q of dx ? [-3, 3, -6, 6] : [-4, 4, -9, 9]) { const tx = dx ? nx : d.x + q, ty = dx ? d.y + q * 0.6 : ny; if (can(d.S, tx, ty)) { d.x = tx; d.y = ty; break; } } // slide along the edge
  const moved = Math.hypot(d.x - ox, d.y - oy) > 0.05; if (dx) p.facing = dx;
  if (inp.jumpHeld && !d.was && d.h <= 0) { d.vh = 620; sound.playJump(); } d.was = Boolean(inp.jumpHeld);
  if (d.vh || d.h > 0) { d.h += d.vh * dt; d.vh -= 1900 * dt; if (d.h <= 0) { d.h = d.vh = 0; } }
  for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "punchTimer", "punchCooldown", "shootTimer", "muzzleFlashTimer", "dashTimer"]) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
  p.vx = moved ? (p.facing || 1) * 230 : 0; p.vy = 0; p.onGround = true; p.onLadder = false; p.crouching = false; p.idleTime = (p.idleTime || 0) + dt; if (moved) { const b = Math.floor(p.runAnimTime); p.runAnimTime += dt * 9; if (Math.floor(p.runAnimTime) !== b && Math.floor(p.runAnimTime) % 3 === 0) sound.playStep(); }
  p.x = d.x0 + d.x / K - p.w / 2; p.y = GROUND - p.h; // on the street's books he is right below, so the camera follows
  for (const g of d.loot) if (!g.got && Math.abs(g.x - d.x) < 40 * s + 12 && Math.abs(g.y - d.y) < 26) { g.got = true; api.take(g.k, d.x0 + g.x / K, g.y / K - 40 * s, p); }
  if (d.y > 888) { p.deep = null; p.zoff = LANE; return false; }
  return true;
}

// ---------------------------------------------------------------- drawing
// Draw a hero where he really is: a bit up the street, or small and far inside the painting.
export function placed(ctx, p, draw) {
  const z = p.zoff || 0, d = p.deep; if (!d && !z) { draw(); return; }
  const k = d ? size(d.y) : 1 - z * 0.0024, y = d ? d.y / K : GROUND - z, air = d ? d.h * k : 0; ctx.save();
  if (d) { ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(p.footX, y, 24 * k, 6 * k, 0, 0, 7); ctx.fill(); if (k < 0.8) ctx.filter = `brightness(${(0.55 + k * 0.5).toFixed(2)})`; }
  ctx.translate(p.footX, y - air); ctx.scale(k, k); ctx.translate(-p.footX, -GROUND); draw(); ctx.restore();
}
// Everything that lives inside the paintings. Call right after the painting itself.
export function drawInside(ctx, level, heroes, pictures, camX, W, time, drawHero, items) {
  for (let i = Math.max(0, Math.floor((camX - 1680) / STEP)); i * STEP < camX + W; i++) {
    const s = sceneAt(level, i * STEP + 1); if (!s) continue; const X = (x) => s.x0 + x / K, Y = (y) => y / K, art = pictures[i % 5], here = heroes.filter((p) => p && p.deep && p.deep.x0 === s.x0);
    for (const g of s.loot) if (!g.got) { const k = size(g.y), r = 26 * k, y = Y(g.y) - 30 * k + Math.sin(time * 3 + g.x) * 2, im = items[{ vial: "water_vial", medkit: "medkit_pack", cd: "cd_the_distance" }[g.k]]; ctx.strokeStyle = g.k === "vial" ? "rgba(92,238,255,.75)" : "#ffd166"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(g.x), y, r, 0, 7); ctx.stroke(); if (im && im.naturalWidth) ctx.drawImage(im, X(g.x) - r * 0.75, y - r * 0.75, r * 1.5, r * 1.5); }
    for (const p of here.sort((a, b) => a.deep.y - b.deep.y)) {
      placed(ctx, p, () => drawHero(p)); if (!art || !art.naturalWidth) continue;
      for (const [base, P] of s.S.hide) if (p.deep.y < base) { ctx.save(); ctx.beginPath(); P.forEach(([x, y], j) => (j ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.clip(); const u = art.naturalWidth / 1680, hx = clamp(p.footX - s.x0 - 70, 0, 1540), hy = clamp(Y(p.deep.y) - 120, 0, 590); ctx.drawImage(art, hx * u, hy * u, 140 * u, 130 * u, s.x0 + hx, hy, 140, 130); ctx.restore(); }
    }
    if (!here.length) for (const [a, b] of s.S.open) { const x = X((a + b) / 2), near = heroes.some((p) => p && !p.deep && Math.abs(p.footX - x) < 260); if (!near) continue; for (let q = 0; q < 3; q++) { const t = (time * 0.9 + q / 3) % 1, y = Y(885 - t * 120), w = 13 * (1 - t * 0.35); ctx.strokeStyle = `rgba(255,209,102,${Math.sin(t * Math.PI) * 0.9})`; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - w, y + 8); ctx.lineTo(x, y); ctx.lineTo(x + w, y + 8); ctx.stroke(); } }
  }
}
// Specks of dust hanging in the air. They belong to the place, not to the screen, so they slide past as you walk.
export function drawDust(ctx, camX, W, time, rgb = "255,238,200", n = 34, y0 = 130, y1 = 610) {
  for (let c = Math.floor((camX - 40) / 640); c * 640 < camX + W + 40; c++) for (let i = 0; i < n / 2; i++) {
    const s = Math.sin((c * 57 + i) * 127.1) * 43758.5, a = s - Math.floor(s), t = a * 7919, b = t - Math.floor(t), x = c * 640 + a * 640 + Math.sin(time * (0.18 + b * 0.2) + i) * 14, y = y0 + (y1 - y0) * ((b + time * 0.004 * (0.5 + a)) % 1) + Math.sin(time * 0.4 + i * 2) * 5;
    ctx.fillStyle = `rgba(${rgb},${(0.12 + 0.3 * a) * (0.65 + 0.35 * Math.sin(time * 0.9 + i * 3))})`; const r = 0.5 + b * 0.55; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}
