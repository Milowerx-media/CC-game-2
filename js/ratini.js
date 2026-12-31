// Ratini and his robot (v3.0.20, painted with Gemini). He is a little guy in a giant machine. There is exactly ONE saw blade: this one, and it really spins.
// Drawn facing RIGHT. 0-3 walk, 4 ready, 5 winds up, 6 thrusts, 7 knocked back. The sheet is twice the size of the numbers here.
import { hiPic, hiCell } from "./hires.js?v=580";
const W = 400, H = 390, AX = 200, AY = 378, TALL = 350;
const HUB = [[124, -141], [103, -123], [131, -143], [101, -123], [121, -138], [110, -133], [165, -223], [148, -203]];
const EMPTY = { ax: 300, k: 0.49 }; // the robot once he has jumped out: no pilot, no blade
const FW = 360, FH = 380; // him on foot, facing right: 0-3 run, 4 leap, 5 lands, 6 shakes his fist, 7 smug
const art = {};
const pic = (n) => { if (!art[n]) { art[n] = hiPic(`assets/${n}.webp?v=580`); } const i = art[n]; return i.complete && i.naturalWidth > 0 ? i : null; };
export const loadRatini = () => ["ratini_poses", "ratini_blade", "ratini_empty", "ratini_foot"].map(pic);
export const RATINI_TALL = TALL;

// Feet at 0,0. facing: 1 right, -1 left. k = scale. Returns where the blade is, so sparks can fly off it, or null while loading.
export function drawRatini(ctx, { facing = -1, pose = 4, spin = 0, k = 1.4, flash = 0, empty = false, fast = false, blade = true }) {
  const [sheet, saw, shell] = loadRatini(); if (!saw || !(empty ? shell : sheet)) return null;
  const f = facing * k, hub = HUB[pose];
  const body = () => empty ? ctx.drawImage(shell, -EMPTY.ax * EMPTY.k, -shell.naturalHeight * EMPTY.k, shell.naturalWidth * EMPTY.k, shell.naturalHeight * EMPTY.k) : ctx.drawImage(sheet, pose % 4 * W * 2, (pose >> 2) * H * 2, W * 2, H * 2, -AX, -AY, W, H);
  ctx.save(); ctx.scale(f, k); ctx.imageSmoothingQuality = "high"; body();
  if (blade && !empty) {
    ctx.save(); ctx.translate(hub[0], hub[1]);
    if (fast) { const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 62); g.addColorStop(0, "rgba(255,180,80,0)"); g.addColorStop(0.75, "rgba(255,150,50,0.4)"); g.addColorStop(1, "rgba(255,120,30,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); }
    ctx.rotate(-spin); ctx.drawImage(saw, -48, -48, 96, 96);
    if (fast) { ctx.globalAlpha = 0.4; ctx.rotate(0.26); ctx.drawImage(saw, -48, -48, 96, 96); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  if (flash) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = flash; body(); }
  ctx.restore();
  return { x: hub[0] * f, y: hub[1] * k };
}

// Just him, a little taller than the Captain. Feet at x, y.
export function drawRatiniFoot(ctx, x, y, { pose = 0, facing = 1, k = 0.29, tilt = 0 } = {}) {
  const a = loadRatini()[3]; if (!a) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * k, k); ctx.rotate(tilt); ctx.imageSmoothingQuality = "high";
  ctx.drawImage(a, ...hiCell(a, pose % 4 * FW, (pose >> 2) * FH, FW, FH), -FW / 2, -(FH - 4), FW, FH); ctx.restore();
}
// The blade on its own, rolling away.
export function drawLooseBlade(ctx, x, y, spin, r = 58) {
  const saw = loadRatini()[1]; if (!saw) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.drawImage(saw, -r, -r, r * 2, r * 2); ctx.restore();
}
