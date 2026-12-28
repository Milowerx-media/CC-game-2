// What comes out of the guns. Nobody gets shot in this game: every gun throws a bit of magic that breaks Caliban's spell.
// Pictures painted with Gemini: shots 340x240 (4 x 2), bursts 320x320 (4 x 2), mist 280x280 (4 x 2). v3.0.20
const pics = {};
const art = (n) => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = `assets/fx_${n}.webp?v=552`; } const i = pics[n]; return i.complete && i.naturalWidth > 0 ? i : null; };
export const warmMagic = () => { art("shots"); art("bursts"); art("mist"); art("vortex"); };

// cell = which picture. nose = where the head of it sits across the cell. len = how long it is on screen. speed is times the hero's own.
export const KINDS = {
  wind: { cell: 0, nose: 0.72, len: 104, burst: 84, speed: 1, color: "#8fd8ff" }, // Captain Cockatoo: a feather in a gust
  ribbon: { cell: 1, nose: 0.82, len: 100, burst: 76, speed: 1.2, color: "#ff6ec7", through: 1 }, // Petra: quick, slips through one villain and into the next
  orb: { cell: 2, nose: 0.62, len: 124, burst: 108, speed: 0.78, color: "#ffd166", r: 13 }, // Socrates: big, slow, hard to miss with
  curl: { cell: 3, nose: 0.66, len: 104, burst: 86, speed: 0.94, color: "#48f0d0", weave: 15, r: 9 }, // Betto: wobbles all the way there
  spark: { cell: 4, nose: 0.88, len: 84, burst: 62, speed: 1.1, color: "#5ceeff", seek: 2.4 }, // Triple Blaster: three sparks that bend toward a villain
  star: { cell: 5, nose: 0.66, len: 150, burst: 150, speed: 0.86, color: "#ffb347", r: 16, through: 1 }, // Power Cannon: a great spinning star that rolls on through
  phoenix: { cell: 6, nose: 0.66, len: 128, burst: 116, speed: 0.92, color: "#ffe9a8", r: 11, seek: 3.2 }, // Golden Phoenix: a bird that goes looking for somebody
  comet: { cell: 7, nose: 0.68, len: 196, burst: 330, speed: 1, color: "#a78bff" }, // Bazooka
  mist: { burst: 74, speed: 1, color: "#7fdcff" } // Mist Blaster
};
// The homemade guns (js/arsenal.js) borrow a burst from here
for (const [k, cell, burst, color] of [["zap", 4, 70, "#8fe6ff"], ["record", 1, 70, "#ff7ab0"], ["bubble", 0, 80, "#b8f4ff"], ["gum", 5, 60, "#ffcf5c"], ["frost", 0, 84, "#cdf3ff"], ["horn", 5, 110, "#ffb45c"]]) KINDS[k] = { cell, nose: 0.7, len: 90, burst, speed: 1, color };
const HERO = { cockatoo: "wind", petra: "ribbon", socrates: "orb", betto: "curl" };
export function magicOf(p) {
  if (p.bazookaAmmo > 0) return "comet";
  if (p.flamethrowerTimer > 0) return "mist";
  return p.megaTimer > 0 ? "star" : p.rapidTimer > 0 ? "spark" : p.hasGoldenCannon ? "phoenix" : HERO[p.characterId] || "wind";
}

// Bend toward the nearest villain ahead, or wobble. Called once a frame before the shot moves.
export function steerMagic(pr, dt, targets) {
  const K = KINDS[pr.magic]; if (!K) return;
  pr.age = (pr.age || 0) + dt;
  if (pr.magic === "mist") { const k = Math.max(0, 1 - dt * 2.1); pr.vx *= k; pr.vy *= k; pr.r += dt * 34; return; }
  if (K.weave) { const s = Math.hypot(pr.vx, pr.vy) || 1, was = pr.wob || 0; pr.wob = Math.sin(pr.age * 17) * K.weave * Math.min(1, pr.age * 6); const d = pr.wob - was; pr.x += -pr.vy / s * d; pr.y += pr.vx / s * d; }
  if (!K.seek || !targets || pr.age < 0.05) return;
  const a = Math.atan2(pr.vy, pr.vx), v = Math.hypot(pr.vx, pr.vy); let best = null, bd = 430;
  for (const t of targets) { if (pr.hitIds && pr.hitIds.has(t.id)) continue; const dx = t.x - pr.x, dy = t.y - pr.y, d = Math.hypot(dx, dy), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a))); if (d < bd && off < 0.7) { bd = d; best = Math.atan2(dy, dx); } }
  if (best == null) return;
  const off = Math.atan2(Math.sin(best - a), Math.cos(best - a)), n = a + Math.max(-K.seek * dt, Math.min(K.seek * dt, off)); pr.vx = Math.cos(n) * v; pr.vy = Math.sin(n) * v;
}

// One shot in the air. x, y = its nose. a = which way it flies.
export function drawMagic(ctx, kind, x, y, a, { size = 1, age = 1, time = 0, seed = 0, left = 1 } = {}) {
  if (kind === "mist") return drawMist(ctx, x, y, size, seed, time, left);
  const K = KINDS[kind], pic = art("shots"); if (!K || !pic) return false;
  const born = Math.min(1, 0.45 + age * 7), w = K.len * size * born, h = w * 240 / 340 * (1 + Math.sin(time * 26 + seed) * 0.07);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); // never upside down
  ctx.imageSmoothingQuality = "high";
  const put = () => ctx.drawImage(pic, K.cell % 4 * 340, (K.cell / 4 | 0) * 240, 340, 240, -w * K.nose, -h / 2, w, h);
  put(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45 + Math.sin(time * 31 + seed) * 0.2; put();
  ctx.restore(); return true;
}
function drawMist(ctx, x, y, r, seed, time, left) {
  const pic = art("mist"); if (!pic) return false;
  const old = 1 - left, c = (seed * 7 | 0) % 4 + (old > 0.5 ? 4 : 0), d = r * (2.5 + old * 1.5);
  ctx.save(); ctx.translate(x, y); ctx.rotate(seed * 6 + time * (seed > 0.5 ? 2.4 : -2.4)); ctx.globalAlpha = Math.min(0.85, left * 2.2) * (old < 0.08 ? 0.7 : 1);
  ctx.drawImage(pic, c % 4 * 280, (c / 4 | 0) * 280, 280, 280, -d / 2, -d / 2, d, d);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.35; ctx.drawImage(pic, c % 4 * 280, (c / 4 | 0) * 280, 280, 280, -d / 2, -d / 2, d, d);
  ctx.restore(); return true;
}

// The flash at the end of the gun, and the bloom where it lands. k runs 0 to 1.
export function drawBurst(ctx, kind, x, y, size, k, spin = 0) {
  if (kind === "vortex") { drawVortex(ctx, x, y, size, k); return; }
  if (kind === "mist") { drawMist(ctx, x, y, size * 0.34, spin % 1, k * 2, 1 - k); return; }
  const pic = art("bursts"), K = KINDS[kind]; if (!pic || !K) return;
  const d = size * (0.35 + 0.65 * (1 - (1 - k) ** 3)), round = kind !== "wind" && kind !== "phoenix" ? 1 : 0.6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin + k * 1.1 * round); ctx.globalAlpha = Math.min(1, (1 - k) * 1.7);
  const put = () => ctx.drawImage(pic, K.cell % 4 * 320, (K.cell / 4 | 0) * 320, 320, 320, -d / 2, -d / 2, d, d);
  put(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.6; put(); ctx.restore();
}

// The Plasma Vortex Bomb: a spark, a whirlpool that opens and spins, pulls itself shut, and lets go. Seen a little from above.
function drawVortex(ctx, x, y, size, k) {
  const pic = art("vortex"); if (!pic) return; const S = 360;
  const cell = (i, d, turn, a, flat) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.rotate(turn); ctx.globalAlpha = Math.min(1, a); const put = () => ctx.drawImage(pic, i % 4 * S, (i >> 2) * S, S, S, -d / 2, -d / 2, d, d); put(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.45; put(); ctx.restore(); };
  const spin = k * 19;
  if (k < 0.78) { const s = k / 0.78 * 6.4, i = Math.min(6, Math.floor(s)), f = s - Math.floor(s), g = i < 6 ? size : size * (1 - f * 0.6); cell(i, g, spin, 1 - Math.max(0, f - 0.6) * 1.2, 0.62); if (i < 6) cell(i + 1, size, spin, (f - 0.35) * 1.6, 0.62); }
  else { const q = (k - 0.78) / 0.22; cell(7, size * (0.55 + q * 0.85), 0.2, (1 - q) * 1.5, 0.85); }
}

// Blue mist curling round somebody it has caught
export function drawMisted(ctx, x, y, w, h, time) {
  for (let i = 0; i < 3; i++) { const k = (time * 0.7 + i / 3) % 1; drawMist(ctx, x + Math.sin(time * 2 + i * 2.1) * w * 0.3, y - h * k * 0.8, w * 0.32, (i * 0.37 + 0.1) % 1, time, Math.sin(k * Math.PI) * 0.55 + 0.05); }
}
