// v3.0.20: toxic storms. Every few minutes a green storm rolls over the street: neon green rain, lightning and thunder.
// It builds up for a few seconds, lasts about a minute and fades away. It is weather only: it doesn't hurt anybody.
// Lightning lights up the clouds around the bolt, never the whole screen (full-screen flashes hurt the eyes).
import { sound } from "./audio.js?v=551";
import { GROUND_Y } from "./level.js?v=551";

export const STORM = { first: [70, 120], gap: [170, 280], length: 60, fadeIn: 6, fadeOut: 9 };
const DRY = new Set(["subway"]); // underground
const rnd = (a, b) => a + Math.random() * (b - a);
export const storm = { on: false, t: 0, wait: rnd(...STORM.first), power: 0, bolt: null, nextBolt: 0, thunder: [] };

export function startStorm() { Object.assign(storm, { on: true, t: 0, bolt: null, nextBolt: 5, thunder: [] }); }
export function stopStorm() { Object.assign(storm, { on: false, power: 0, bolt: null, thunder: [], wait: rnd(...STORM.gap) }); sound.setRain(0); }

function makeBolt() {
  const x = rnd(0.08, 0.92), pts = [[0, -10]], forks = []; let px = 0, y = -10;
  const end = rnd(260, 400);
  while (y < end) { y += rnd(18, 40); px += rnd(-26, 26); pts.push([px, y]); if (Math.random() < 0.28) { const f = [[px, y]]; let fx = px, fy = y; const dir = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < 4; i++) { fx += dir * rnd(8, 26); fy += rnd(10, 26); f.push([fx, fy]); } forks.push(f); } }
  return { x, pts, forks, t: 0, life: rnd(0.34, 0.5) };
}

// playing = out on the street and nothing important on screen; busy = a boss fight, so no new storm starts
export function updateStorm(dt, theme, playing, busy) {
  if (!playing || DRY.has(theme)) { if (storm.quiet !== true) { storm.quiet = true; sound.setRain(0); } return; }
  storm.quiet = false;
  if (!storm.on) { if (!busy) storm.wait -= dt; if (storm.wait <= 0) startStorm(); return; }
  storm.t += dt;
  const total = STORM.length;
  if (storm.t >= total) { stopStorm(); return; }
  const k = Math.max(0, Math.min(1, storm.t / STORM.fadeIn, (total - storm.t) / STORM.fadeOut));
  storm.power = k * k * (3 - 2 * k);
  sound.setRain(storm.power);
  storm.nextBolt -= dt;
  if (storm.nextBolt <= 0 && storm.power > 0.45) { storm.bolt = makeBolt(); storm.thunder.push(rnd(0.35, 1.5)); storm.nextBolt = rnd(4, 9.5); }
  if (storm.bolt && (storm.bolt.t += dt) > storm.bolt.life) storm.bolt = null;
  for (let i = storm.thunder.length - 1; i >= 0; i--) if ((storm.thunder[i] -= dt) <= 0) { storm.thunder.splice(i, 1); sound.playThunder(storm.power); }
}

// Behind the characters: a green sky and the lightning.
export function drawStormSky(ctx, cameraX, W, time) {
  const p = storm.power; if (!storm.on || storm.quiet || p <= 0.01) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, `rgba(10,44,16,${0.62 * p})`); g.addColorStop(0.45, `rgba(16,60,22,${0.36 * p})`); g.addColorStop(1, `rgba(14,40,18,${0.26 * p})`);
  ctx.fillStyle = g; ctx.fillRect(cameraX - 40, -10, W + 80, 740);
  // low clouds sliding by
  for (let i = 0; i < 8; i++) {
    const w = 460 + (i % 3) * 130, span = W + w * 2, x = cameraX - w + ((((i * 337 - time * (22 + (i % 4) * 9)) % span) + span) % span), y = 6 + (i % 3) * 34;
    const c = ctx.createRadialGradient(x, y, 10, x, y, w * 0.5);
    c.addColorStop(0, `rgba(${i % 2 ? "26,70,30" : "14,40,20"},${0.55 * p})`); c.addColorStop(1, "rgba(14,40,20,0)");
    ctx.fillStyle = c; ctx.save(); ctx.translate(0, y * 0.72); ctx.scale(1, 0.28); ctx.fillRect(x - w * 0.5, y - w * 0.5, w, w); ctx.restore();
  }
  const b = storm.bolt;
  if (b) {
    const bx = cameraX + b.x * W, f = Math.max(0, 1 - b.t / b.life) * (b.t > 0.07 && b.t < 0.12 ? 0.35 : 1);
    ctx.globalCompositeOperation = "lighter";
    const r = 330, h = ctx.createRadialGradient(bx, 60, 8, bx, 60, r);
    h.addColorStop(0, `rgba(150,255,140,${0.34 * f})`); h.addColorStop(1, "rgba(60,200,70,0)");
    ctx.fillStyle = h; ctx.fillRect(bx - r, -10, r * 2, r + 70);
    ctx.lineJoin = ctx.lineCap = "round"; ctx.translate(bx, 0);
    const line = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
    for (const [w, c, a] of [[13, "70,230,80", 0.2], [6, "140,255,130", 0.5], [2.4, "240,255,235", 1]]) { ctx.strokeStyle = `rgba(${c},${a * f})`; ctx.lineWidth = w; line(b.pts); ctx.lineWidth = w * 0.5; b.forks.forEach(line); }
  }
  ctx.restore();
}

// In front of the characters: the rain, its splashes and the glowing puddles.
export function drawStormRain(ctx, cameraX, W, time) {
  const p = storm.power; if (!storm.on || storm.quiet || p <= 0.01) return;
  ctx.save();
  const wet = ctx.createLinearGradient(0, GROUND_Y - 14, 0, 720);
  wet.addColorStop(0, "rgba(70,255,60,0)"); wet.addColorStop(0.5, `rgba(70,255,60,${0.13 * p})`); wet.addColorStop(1, `rgba(40,190,50,${0.2 * p})`);
  ctx.fillStyle = wet; ctx.fillRect(cameraX - 40, GROUND_Y - 14, W + 80, 100);
  ctx.lineCap = "round";
  const mod = (v, m) => ((v % m) + m) % m, span = W + 120;
  for (const [n, len, speed, w, a, par] of [[80, 17, 760, 1, 0.34, 0.5], [62, 27, 980, 1.7, 0.55, 1], [24, 44, 1300, 2.6, 0.62, 1.35]]) {
    const show = Math.round(n * p), slant = 0.2;
    ctx.strokeStyle = `rgba(120,255,70,${a * (0.5 + 0.5 * p)})`; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i < show; i++) {
      const y = mod(i * 197.3 + time * speed, 780) - 50, x = cameraX - 60 + mod(i * 131.7 + Math.floor((i * 197.3 + time * speed) / 780) * 71.3 - cameraX * par - y * slant, span);
      ctx.moveTo(x, y); ctx.lineTo(x - len * slant, y + len);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(170,255,120,${0.6 * p})`; ctx.lineWidth = 1.3; ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const c = time * 2.6 + i * 0.37, k = c % 1, x = cameraX - 60 + mod(i * 97.1 + Math.floor(c) * 163.7 - cameraX, span), y = GROUND_Y + 4 + (i * 29) % 66, r = 2 + k * 9;
    if (k > 0.8 * p + 0.1) continue;
    ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7);
    if (k < 0.4) { ctx.moveTo(x - 3, y - 2); ctx.lineTo(x - 5 - k * 6, y - 6 - k * 9); ctx.moveTo(x + 3, y - 2); ctx.lineTo(x + 5 + k * 6, y - 6 - k * 9); }
  }
  ctx.stroke(); ctx.restore();
}

// The toxic rain makes everybody glow. All the characters are drawn on their own sheet of glass first; then it gets a green tint and a soft halo, and goes on the picture.
// Everything breathes a little, and flares when lightning strikes.
let glass = null, haze = null;
export function beginGlow(ctx) {
  if (!storm.on || storm.quiet || storm.power <= 0.03) return ctx;
  const c = ctx.canvas; if (!glass) { glass = document.createElement("canvas"); haze = document.createElement("canvas"); }
  if (glass.width !== c.width || glass.height !== c.height) { glass.width = c.width; glass.height = c.height; haze.width = Math.ceil(c.width / 7); haze.height = Math.ceil(c.height / 7); }
  const g = glass.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, glass.width, glass.height); g.setTransform(ctx.getTransform()); return g;
}
export function endGlow(ctx, time) {
  const p = storm.power, flash = storm.bolt ? Math.max(0, 1 - storm.bolt.t / storm.bolt.life) : 0, beat = 0.85 + 0.15 * Math.sin(time * 3.1), g = glass.getContext("2d"), h = haze.getContext("2d");
  h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = "source-over"; h.clearRect(0, 0, haze.width, haze.height); h.drawImage(glass, 0, 0, haze.width, haze.height); h.globalCompositeOperation = "source-in"; h.fillStyle = "#4dff5a"; h.fillRect(0, 0, haze.width, haze.height);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-atop"; const f = g.createLinearGradient(0, 0, 0, glass.height); f.addColorStop(0, `rgba(170,255,90,${(0.2 + flash * 0.25) * p * beat})`); f.addColorStop(1, `rgba(40,255,110,${(0.24 + flash * 0.25) * p * beat})`); g.fillStyle = f; g.fillRect(0, 0, glass.width, glass.height);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; const s = glass.width / 1280; ctx.globalCompositeOperation = "lighter";
  for (const [d, a] of [[7, 0.5], [18, 0.3]]) { ctx.globalAlpha = a * p * (beat + flash * 0.6); ctx.drawImage(haze, -d * s, -d * s, glass.width + d * 2 * s, glass.height + d * 2 * s); }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.drawImage(glass, 0, 0); ctx.restore();
}
