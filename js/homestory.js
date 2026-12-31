// THE NEW STORY, pictures. The opening at home (scene "home") and the back of Ratini's stolen truck (scene "truck").
// js/briefing.js says who says what; js/tower.js calls drawHome() and drawTruck() for lines with that scene.
// b.shot says what is on the screen: wide, mirror, window, boom, alone, crate, found, radio. A line without a shot is a close-up of whoever talks.
import { hiPic } from "./hires.js?v=580";
import { sound } from "./audio.js?v=580";
import { drawPose, loadPose, drawPlanted, loadPlanted, loadClose, hasClose, drawTalker } from "./poses.js?v=580";
import { drawRadio } from "./radio.js?v=580";

const W = 1280, H = 720, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const pics = new Map();
const pic = (src) => { if (!pics.has(src)) pics.set(src, hiPic(`${src}?v=580`)); const i = pics.get(src); return i.complete && i.naturalWidth ? i : null; };
const HOME = ["assets/sylvan/den.webp", "assets/jukebox/hideout.webp", "assets/sylvan/couch.webp", "assets/sylvan/lamp.webp", "assets/sylvan/plant.webp", "assets/caliban_hover_chair.png"];
const TRUCK = ["assets/story/sea_crate.webp", "assets/items/scrap_crate.png", "assets/items/sonar_chip.png"];
// where everybody stands at home: x, feet, size, which way they face, the pose they are in, the pose when Caliban's voice comes in, the pose in the net
const FOLK = [
  { id: "socrates", x: 452, y: 640, s: 0.66, f: 1, at: "10", shock: "18" }, { id: "petra", x: 930, y: 664, s: 0.62, f: -1, at: "01", shock: "12" },
  { id: "betto", x: 268, y: 672, s: 0.7, f: 1, at: "20", shock: "11" }, { id: "cockatoo", x: 680, y: 676, s: 0.72, f: 1, at: "03", shock: "16" }];
const WINDOW = [506, 350, 104];

export function preloadStory(beats) {
  if (beats.some((b) => b.scene === "home")) { HOME.forEach(pic); for (const q of FOLK) { loadPlanted(q.id, q.at); loadPose(q.id, q.at); loadPose(q.id, q.shock); } loadPose("cockatoo", "11"); }
  if (beats.some((b) => b.scene === "truck")) { TRUCK.forEach(pic); ["15", "20", "11", "09"].forEach((n) => loadPose("betto", n)); ["02", "15", "16", "12"].forEach((n) => loadPose("cockatoo", n)); }
  for (const b of beats) if ((b.scene === "home" || b.scene === "truck") && b.pose) loadClose(b.who, b.pose);
}
export function startStory(b) {
  if (b.shot === "boom") { sound.playExplosion(true); setTimeout(() => sound.playExplosion(false), 420); }
  if (b.shot === "window" || b.shot === "alone") sound.playStatic(1, 0.7);
  if (b.shot === "crate") sound.playCrateBreak();
  if (b.shot === "radio") sound.playStatic(2.4, 0.2);
}

const put = (ctx, src, x, foot, w, flip = 1) => { const i = pic(src); if (!i) return; const h = w * i.naturalHeight / i.naturalWidth; ctx.save(); ctx.translate(x, foot); ctx.scale(flip, 1); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore(); };
const shadow = (ctx, x, y, r) => { ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.beginPath(); ctx.ellipse(x, y + 2, r, r * 0.16, 0, 0, 7); ctx.fill(); };
const stand = (ctx, id, n, x, y, s, f, open = 0) => { shadow(ctx, x, y, 86 * s); if (!drawPlanted(ctx, id, n, x, y, s, f, open)) drawPose(ctx, id, n, x, y, s, f, open); };
const glow = (ctx, x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };

function mirror(ctx, x, y, up = 0) { // an old wardrobe mirror, with Betto in it
  const w = 176, h = 380; shadow(ctx, x, y, 100);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "#3f2413"; ctx.beginPath(); ctx.roundRect(-w / 2 - 16, -h - 16, w + 32, h + 18, 26); ctx.fill(); ctx.strokeStyle = "#8a5a2e"; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h - 14, 16); ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(-w / 2, -h, w / 2, 0); g.addColorStop(0, "#7d8f92"); g.addColorStop(0.5, "#4f6166"); g.addColorStop(1, "#37454b"); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h, w, h);
  if (up < 1) drawPose(ctx, "betto", up < 0 ? "20" : "11", 6, 6 - Math.max(0, up) * 900, 0.64, 1, 0); ctx.fillStyle = "rgba(190,225,235,0.15)"; ctx.fillRect(-w / 2, -h, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.13)"; ctx.beginPath(); ctx.moveTo(-60, -h); ctx.lineTo(-10, -h); ctx.lineTo(-84, 0); ctx.lineTo(-134, 0); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h - 14, 16); ctx.strokeStyle = "#1c0f07"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}

function room(ctx, time, lit) {
  const den = pic(HOME[0]); ctx.fillStyle = "#1b110a"; ctx.fillRect(0, 0, W, H); if (den) ctx.drawImage(den, 0, 0, W, H);
  put(ctx, HOME[2], 830, 606, 350); put(ctx, HOME[1], 1165, 616, 176); put(ctx, HOME[3], 660, 598, 96);
  if (lit) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const hue = ["255,120,60", "120,220,255", "255,90,160"][Math.floor(time * 2) % 3]; glow(ctx, 1165, 500, 230, hue, 0.24 + Math.sin(time * 9) * 0.05); ctx.restore(); }
  if (lit) for (let i = 0; i < 5; i++) { const q = (time * 0.35 + i / 5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.9; ctx.fillStyle = ["#ffd166", "#7ef0ff", "#ff9ecb"][i % 3]; ctx.font = "900 34px Inter, sans-serif"; ctx.fillText(i % 2 ? "♪" : "♫", 1120 + i * 22 + Math.sin(time * 2 + i) * 14, 400 - q * 190); ctx.restore(); }
}
// Caliban floats outside the round window and looks in.
function caller(ctx, time, k) {
  const [x, y, r] = WINDOW, im = pic(HOME[5]); if (!im) return; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = "rgba(40,8,20,0.5)"; ctx.fillRect(x - r, y - r, r * 2, r * 2); const w = 252, h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - w / 2 - 14 - (1 - k) * 260, y - h / 2 + 24 + Math.sin(time * 2) * 5, w, h);
  ctx.fillStyle = "rgba(16,10,14,0.5)"; ctx.restore(); // the bars of the window go over him again
  ctx.strokeStyle = "#4e2f1b"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 44, y - r + 6); ctx.lineTo(x - 44, y + r - 6); ctx.moveTo(x + 44, y - r + 6); ctx.lineTo(x + 44, y + r - 6); ctx.moveTo(x - r + 4, y); ctx.lineTo(x - 44, y); ctx.moveTo(x + 44, y); ctx.lineTo(x + r - 4, y); ctx.stroke();
}
function net(ctx, x, y, w, h, sway) { // a rope net full of friend, hanging from a cable
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.strokeStyle = "#2a2018"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -h - 40); ctx.lineTo(0, -h - 900); ctx.stroke();
  const bag = () => { ctx.beginPath(); ctx.moveTo(0, -h - 44); ctx.bezierCurveTo(w * 0.34, -h - 10, w * 0.62, -h * 0.7, w * 0.55, -h * 0.3); ctx.bezierCurveTo(w * 0.5, 12, w * 0.2, 30, 0, 30); ctx.bezierCurveTo(-w * 0.2, 30, -w * 0.5, 12, -w * 0.55, -h * 0.3); ctx.bezierCurveTo(-w * 0.62, -h * 0.7, -w * 0.34, -h - 10, 0, -h - 44); };
  bag(); ctx.save(); ctx.clip(); for (const [c, lw] of [["#3a2a18", 6], ["#d3ab6c", 3]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; for (let i = -12; i < 13; i++) { ctx.beginPath(); ctx.moveTo(i * 34 - h, -h - 60); ctx.lineTo(i * 34 + 60, 40); ctx.moveTo(i * 34 + h, -h - 60); ctx.lineTo(i * 34 - 60, 40); ctx.stroke(); } } ctx.restore();
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 8; bag(); ctx.stroke(); ctx.strokeStyle = "#d3ab6c"; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
}
function dark(ctx, time, k) { // power is out, moonlight comes in through the hole in the roof
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = k; ctx.fillStyle = "#5f6fa6"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, 680); g.addColorStop(0, "rgba(150,185,255,0.42)"); g.addColorStop(1, "rgba(120,150,230,0.07)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(500, 0); ctx.lineTo(700, 0); ctx.lineTo(830, 690); ctx.lineTo(350, 690); ctx.fill(); ctx.restore();
  for (let i = 0; i < 16; i++) { const q = (time * (0.05 + (i % 4) * 0.012) + i * 0.137) % 1, x = 390 + (i * 97) % 430 + Math.sin(time + i) * 26; ctx.save(); ctx.globalAlpha = k * 0.85 * Math.sin(q * Math.PI); ctx.translate(x, q * 690); ctx.rotate(Math.sin(time * 1.4 + i) * 0.9); ctx.fillStyle = ["#7cc8ff", "#ff9ecb", "#e9e4d6", "#b98a5a"][i % 4]; ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, 7); ctx.fill(); ctx.restore(); }
}

let soft = null, softOf = "";
function blurred(ctx, key, paint) { // the room out of focus, for close-ups
  if (softOf !== key || !soft) { const big = document.createElement("canvas"); big.width = W; big.height = H; if (paint(big.getContext("2d")) === false) return; soft = document.createElement("canvas"); soft.width = 96; soft.height = 54; const g = soft.getContext("2d"); g.imageSmoothingQuality = "high"; const m = document.createElement("canvas"); m.width = 384; m.height = 216; m.getContext("2d").drawImage(big, 0, 0, 384, 216); g.drawImage(m, 0, 0, 96, 54); softOf = key; }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(soft, (i % 2) * 14 - 24, (i >> 1) * 14 - 24, W + 48, H + 48); } ctx.globalAlpha = 1;
}
function close(ctx, b, open, left, key, paint) {
  if (!b.pose || !hasClose(b.who, b.pose) || !loadClose(b.who, b.pose)) return false;
  blurred(ctx, key, paint); const v = ctx.createRadialGradient(left ? 520 : 760, 280, 60, 640, 320, 820); v.addColorStop(0, "rgba(255,190,110,0.12)"); v.addColorStop(1, "rgba(6,8,14,0.7)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  return drawTalker(ctx, b.who, b.pose, left ? 520 : 760, 724, 690, left ? 1 : -1, open);
}

export function drawHome(ctx, b, t, time, open) {
  const out = b.out, F = Object.fromEntries(FOLK.map((q) => [q.id, q]));
  if (!b.shot && close(ctx, b, open, b.who !== "petra" && b.who !== "socrates", out ? "homeDark" : "home", (g) => { if (!pic(HOME[0])) return false; room(g, 1, false); if (out) dark(g, 1, 1); })) return;
  const shot = b.shot || "wide", kick = shot === "boom" ? Math.max(0, 1 - t / 1.6) * 22 : 0;
  const cam = shot === "mirror" ? [300, 450, 1.42 + Math.min(t, 6) * 0.012] : shot === "window" ? [600, 420, 1.04 + Math.min(t, 7) * 0.03] : shot === "alone" ? [570, 470, 1.36 - ease(t / 5) * 0.28] : [640, 400, 1.02];
  ctx.fillStyle = "#07070b"; ctx.fillRect(0, 0, W, H); ctx.save(); const [cx, cy, z] = cam, px = clamp(cx, 640 / z, W - 640 / z), py = clamp(cy, 360 / z, H - 360 / z);
  ctx.translate(640 + (Math.random() - 0.5) * kick, 360 + (Math.random() - 0.5) * kick); ctx.scale(z, z); ctx.translate(-px, -py);
  const gone = shot === "alone", bang = shot === "boom", up = bang ? ease((t - 1.5) / 1.6) : 0;
  room(ctx, time, !gone && !bang && !(shot === "window"));
  if (shot === "window") caller(ctx, time, ease(t / 0.9)); if (gone) caller(ctx, time, 1 - ease((t - 4.2) / 1.6));
  mirror(ctx, 118, 652, gone ? 1 : bang ? up : shot === "window" ? 0 : -1);
  for (const q of FOLK) {
    const me = b.who === q.id, scared = shot === "window" || bang;
    if (q.id === "cockatoo") { if (bang) { const k = ease((t - 0.35) / 0.5), hop = Math.sin(k * Math.PI) * 90; drawPose(ctx, "cockatoo", "11", q.x - k * 60, q.y - hop, q.s, 1, 0, -0.1 * Math.sin(k * Math.PI)); } else stand(ctx, q.id, gone || scared ? "16" : q.at, gone ? q.x - 20 : q.x, q.y, q.s, q.f, me ? open : 0); continue; }
    if (gone) continue;
    if (!bang) { stand(ctx, q.id, scared ? q.shock : q.at, q.x, q.y, q.s, q.id === "betto" && !scared ? -1 : q.f, me ? open : 0); continue; }
    const drop = ease((t - 0.3) / 0.35), y = q.y - up * 900, sway = Math.sin(time * 3 + q.x) * 0.09 * (up > 0 ? 1 : 0);
    if (up < 0.02) shadow(ctx, q.x, q.y, 60); ctx.save(); ctx.translate(q.x, y); ctx.rotate(sway); drawPose(ctx, q.id, q.shock, 0, 0, q.s * 0.95, q.f, 0); ctx.restore(); net(ctx, q.x, y - (1 - drop) * 620, 250, 300, sway);
  }
  if (bang) dark(ctx, time, 0.78 * ease((t - 0.2) / 0.3)); else if (gone) dark(ctx, time, 1); else if (shot === "window") { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, WINDOW[0], WINDOW[1], 560, "255,70,50", 0.2 + Math.max(0, Math.sin(time * 5)) * 0.1); ctx.restore(); }
  ctx.restore();
  if (bang) { const f = Math.max(0, 1 - t / 0.45) + Math.max(0, 1 - Math.abs(t - 0.5) / 0.12) * 0.6; ctx.fillStyle = `rgba(255,226,180,${Math.min(1, f)})`; ctx.fillRect(0, 0, W, H); }
  const v = ctx.createRadialGradient(640, 340, 300, 640, 360, 820); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- the back of the truck
function cargo(ctx) {
  const wall = ctx.createLinearGradient(0, 0, W, 0); wall.addColorStop(0, "#211b18"); wall.addColorStop(0.5, "#54473c"); wall.addColorStop(1, "#1c1715"); ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // back wall, side walls that run toward you, floor boards
  ctx.fillStyle = "#6a594a"; ctx.fillRect(260, 90, 760, 400); for (let x = 260; x < 1020; x += 38) { ctx.fillStyle = "rgba(0,0,0,0.24)"; ctx.fillRect(x, 90, 6, 400); ctx.fillStyle = "rgba(255,230,190,0.10)"; ctx.fillRect(x + 6, 90, 4, 400); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 7, b = a + 0.045, X = (k) => (s < 0 ? 260 * (1 - k) : 1020 + 260 * k), T = (k) => 90 - 90 * k, B = (k) => 490 + 230 * k; ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.moveTo(X(a), T(a)); ctx.lineTo(X(b), T(b)); ctx.lineTo(X(b), B(b)); ctx.lineTo(X(a), B(a)); ctx.fill(); }
  ctx.fillStyle = "#3b2a1c"; ctx.beginPath(); ctx.moveTo(260, 490); ctx.lineTo(1020, 490); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 4; for (let i = 0; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(260 + i * 63.3, 490); ctx.lineTo(i * 106.7, H); ctx.stroke(); }
  ctx.strokeStyle = "#1a1310"; ctx.lineWidth = 7; ctx.strokeRect(260, 90, 760, 400);
  // his name is on everything he owns
  ctx.save(); ctx.globalAlpha = 0.85; ctx.textAlign = "center"; ctx.font = "400 58px CutHeadline, Impact, sans-serif"; ctx.fillStyle = "#c9412f"; ctx.fillText("CALIBAN TOWER CO.", 640, 176); ctx.font = "800 21px Inter, sans-serif"; ctx.fillStyle = "#e8d6b8"; ctx.fillText("WE KNOCK IT DOWN. YOU PAY RENT.", 640, 210); ctx.restore();
  put(ctx, TRUCK[1], 372, 520, 190); put(ctx, TRUCK[1], 930, 512, 176, -1); put(ctx, TRUCK[0], 1060, 610, 210);
  const day = ctx.createRadialGradient(640, 760, 60, 640, 700, 760); day.addColorStop(0, "rgba(255,226,170,0.34)"); day.addColorStop(1, "rgba(255,200,130,0)"); ctx.fillStyle = day; ctx.fillRect(0, 0, W, H);
}
const PEANUT = Array.from({ length: 34 }, (_, i) => [((i * 73) % 100) / 100 - 0.5, 0.5 + ((i * 37) % 50) / 100, (i * 1.7) % 6.3]);
export function drawTruck(ctx, b, t, time, open) {
  if (!b.shot && close(ctx, b, open, b.who === "cockatoo", "truck", (g) => { if (!pic(TRUCK[1])) return false; cargo(g); })) return;
  const shot = b.shot || "found", z = 1.03 + Math.min(t, 8) * 0.008; ctx.save(); ctx.translate(640, 380); ctx.scale(z, z); ctx.translate(-640, -380); cargo(ctx);
  // Betto comes up out of the crate
  const X = 690, Y = 640, w = 300, im = pic(TRUCK[0]), h = im ? w * im.naturalHeight / im.naturalWidth : 240, k = shot === "crate" ? ease((t - 0.7) / 0.28) : 1, over = shot === "crate" ? Math.sin(clamp((t - 0.7) / 0.5, 0, 1) * Math.PI) * 26 : Math.sin(time * 3) * 3, shake = shot === "crate" && t < 0.7 ? Math.sin(t * 60) * 5 : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(0, -200, W, Y - h * 0.8 + 200); ctx.clip(); if (k > 0) drawPose(ctx, "betto", b.who === "betto" ? b.pose || "15" : "15", X, Y - h * 0.8 + 96 + (1 - k) * 330 - over, 0.86, -1, b.who === "betto" ? open : 0); ctx.restore();
  shadow(ctx, X, Y, 170); if (im) ctx.drawImage(im, X - w / 2 + shake, Y - h, w, h);
  ctx.save(); ctx.translate(X + shake, Y - h * 0.36); ctx.rotate(-0.07); ctx.fillStyle = "#f2e6c8"; ctx.fillRect(-96, -30, 192, 60); ctx.strokeStyle = "#b3261e"; ctx.lineWidth = 4; ctx.strokeRect(-90, -24, 180, 48); ctx.fillStyle = "#b3261e"; ctx.textAlign = "center"; ctx.font = "400 23px CutHeadline, Impact, sans-serif"; ctx.fillText("HOLD UNTIL FRIDAY", 0, 10); ctx.restore();
  for (const [px, vy, a] of PEANUT) { const q = shot === "crate" ? t - 0.7 : 9; if (q < 0) continue; const land = Y + 16 + (a * 10) % 44, y = Math.min(land, Y - h - vy * 620 * q + 760 * q * q), x = X + px * Math.min(1, q * 1.6) * 760; ctx.save(); ctx.translate(x, y); ctx.rotate(a + (y < land ? q * 6 : 0)); ctx.fillStyle = "#f7f1df"; ctx.beginPath(); ctx.ellipse(-5, 0, 8, 6, 0.4, 0, 7); ctx.ellipse(6, 2, 8, 6, -0.4, 0, 7); ctx.fill(); ctx.restore(); }
  stand(ctx, "cockatoo", b.who === "cockatoo" ? b.pose || "15" : shot === "radio" ? "16" : "15", 330, 690, 0.82, 1, b.who === "cockatoo" ? open : 0);
  ctx.restore();
  const v = ctx.createRadialGradient(640, 340, 300, 640, 360, 820); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (shot === "radio") drawRadio(ctx, 1085, 560, 250, t, time, 0.3 + Math.random() * 0.4, 0.14, false);
}
