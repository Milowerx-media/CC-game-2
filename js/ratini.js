// Ratini's robot (v3.0.17, painted with Gemini). The arm ends in a bare axle and there is exactly ONE saw blade: this one, and it really spins.
// Drawn facing LEFT. 0-3 walk, 4 ready, 5 winds up, 6 thrusts, 7 knocked back.
const W = 310, H = 333, AX = 167, AY = 321, TALL = 305;
const HUB = [[-124, -113], [-122, -116], [-122, -112], [-123, -115], [-123, -160], [-129, -246], [-148, -194], [-108, -233]];
const EMPTY = { ax: 206, hub: [-177.5, -243], k: 2 / 3 };
const art = {};
const pic = (n) => { if (!art[n]) { art[n] = new Image(); art[n].src = `assets/${n}.webp?v=529`; } const i = art[n]; return i.complete && i.naturalWidth > 0 ? i : null; };
export const loadRatini = () => ["ratini_poses", "ratini_blade", "ratini_empty"].map(pic);
export const RATINI_TALL = TALL;

// Feet at 0,0. facing: 1 right, -1 left. k = scale. Returns where the blade is, so sparks can fly off it, or null while loading.
export function drawRatini(ctx, { facing = -1, pose = 4, spin = 0, k = 1.4, flash = 0, empty = false, fast = false, blade = true }) {
  const [sheet, saw, shell] = loadRatini(); if (!saw || !(empty ? shell : sheet)) return null;
  const f = -facing * k, hub = empty ? EMPTY.hub.map((v) => v * EMPTY.k) : HUB[pose];
  const body = () => empty ? ctx.drawImage(shell, -EMPTY.ax * EMPTY.k, -shell.naturalHeight * EMPTY.k, shell.naturalWidth * EMPTY.k, shell.naturalHeight * EMPTY.k) : ctx.drawImage(sheet, pose % 4 * W, (pose >> 2) * H, W, H, -AX, -AY, W, H);
  ctx.save(); ctx.scale(f, k); ctx.imageSmoothingQuality = "high"; body();
  if (blade) {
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
