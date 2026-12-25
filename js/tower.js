// THE RADIO TOWER: the story that runs through the whole game.
// Caliban broke the transmitter at Radio Free Wasteland into seven parts and gave one to each boss. Every part you win back clears up a voice in the static.
// This file holds the parts, what the voice says, and the three painted scenes: the tower at night, the helicopter rescue and the closing card.
// The dialogue is in js/briefing.js with everything else the squad says.
import { sound } from "./audio.js?v=300";
import { drawPose, loadPose } from "./poses.js?v=300";

// Level 1 to 7. art = a picture in assets/items for now. When the owner paints the real parts, change the art here and nothing else.
export const PARTS = [
  { name: "THE RECEIVER", art: "sonar_chip", got: "NOW WE CAN LISTEN" },
  { name: "THE POWER CELL", art: "super_battery", got: "THE LIGHTS ARE COMING BACK" },
  { name: "THE AERIAL WIRE", art: "copper_spool", got: "NOW WE CAN REACH FARTHER" },
  { name: "THE TUNING COIL", art: "brass_coil", got: "THE STATIC IS CLEARING" },
  { name: "THE SIGNAL BOARD", art: "circuit_board", got: "SOMETHING JUST WOKE UP" },
  { name: "THE POWER TUBE", art: "radio_tube", got: "WE CAN ALMOST HEAR IT ALL" },
  { name: "THE HANDSET", art: "walkie_talkie", got: "NOW WE CAN ANSWER" }
];
export const partOf = (levelIndex) => PARTS[levelIndex] ? { ...PARTS[levelIndex], num: levelIndex + 1 } : null;

// What crackles out of the radio halfway through a level (Level 2 to 7).
export const WHISPERS = { 1: "...hello...?", 2: "...anybody...?", 3: "...out there...?", 4: "...if you can hear this...", 5: "...say something...", 6: "...calling for so long..." };

// The owner's helicopter art. Put the pictures in assets/story/ and fill these in. Until then a dark shape is drawn.
// side = facing right, no rotor. hub = where the rotor sits on the side picture, as a fraction of its width and height.
export const CHOPPER = { side: null, rotor: null, front: null, hub: [0.45, 0.06], width: 560 };

const pics = new Map();
export function art(src) {
  if (!pics.has(src)) { const i = new Image(); i.src = `${src}?v=300`; pics.set(src, i); }
  const i = pics.get(src); return i.complete && i.naturalWidth ? i : null;
}
const itemPic = (n) => art(`assets/items/${n}.png`);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));

// ---- The painted street, measured in pixels of assets/pano_0.jpg (4096 wide) ----
const PW = 4096, PH = 1024;
// Lights: x, y, w, h, and how many parts it takes to come on. 8 = only when all of Ellay lights up.
const WINDOWS = [[376, 572, 56, 134, 2], [470, 570, 28, 46, 2], [268, 394, 198, 60, 4], [582, 368, 204, 62, 5], [640, 568, 98, 70, 6],
  [1238, 584, 296, 116, 8], [1850, 470, 198, 230, 8], [2060, 446, 152, 250, 8], [2450, 576, 98, 130, 8], [2638, 592, 82, 172, 8], [3196, 596, 160, 120, 8], [3444, 596, 146, 54, 8], [3454, 668, 130, 96, 8], [3784, 556, 104, 180, 8], [3896, 560, 56, 200, 8], [3968, 560, 118, 170, 8]];
const BEACONS = [[346, 26], [284, 70], [410, 118], [290, 164], [346, 250]];
const LETTERS = [[552, 136, 238, 74, "80,225,255", 3], [546, 204, 254, 82, "255,80,50", 6]];
const DISH = [414, 34], HOME = [0, 105, 1400];
const CROWD = [["cow", 1420, 832], ["dog", 1560, 846], ["owl", 2150, 846], ["mouse", 2290, 858], ["walrus", 2420, 850], ["flamingo", 2560, 850], ["sheep", 3030, 846], ["bull", 3170, 856], ["turtle", 3300, 850], ["hawk", 3560, 850], ["robot", 3700, 858], ["tiger", 3860, 850], ["lion", 3990, 856]];
const TEAM = { socrates: [215, 806, 0.42, 1, ["01", "20"]], cockatoo: [425, 818, 0.46, 1, ["01", "03"]], petra: [925, 814, 0.42, -1, ["02", "01"]], betto: [1085, 808, 0.44, -1, ["06", "02"]] };

let night = null; // the street after dark, made once
function makeNight() {
  const src = art("assets/pano_0.jpg"); if (!src) return null;
  if (night) return night;
  const c = document.createElement("canvas"); c.width = 3072; c.height = 768; const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(src, 0, 0, 3072, 768);
  const neon = [], stars = [];
  try { // the sign letters are picked out of the painting so they can glow
    for (const [x, y, w, h, rgb, at] of LETTERS) {
      const k = 0.75, d = g.getImageData(x * k, y * k, w * k, h * k), [r, gg, b] = rgb.split(",").map(Number);
      for (let i = 0; i < d.data.length; i += 4) {
        const lum = d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11;
        d.data[i + 3] = clamp((178 - lum) * 5, 0, 255); d.data[i] = r; d.data[i + 1] = gg; d.data[i + 2] = b;
      }
      const m = document.createElement("canvas"); m.width = d.width; m.height = d.height; m.getContext("2d").putImageData(d, 0, 0); neon.push({ m, x, y, w, h, at, rgb });
    }
    const sky = g.getImageData(0, 0, 3072, 250).data;
    for (let i = 0; i < 520; i++) { const x = (i * 733.7) % 3072 | 0, y = (i * i * 7.31 + i * 41) % 246 | 0, p = (y * 3072 + x) * 4; if (sky[p] > 205 && sky[p + 2] > 180) stars.push([x / 0.75, y / 0.75, 0.7 + (i % 5) * 0.3, i]); }
  } catch {}
  g.globalCompositeOperation = "multiply"; g.fillStyle = "#46568c"; g.fillRect(0, 0, 3072, 768);
  const s = g.createLinearGradient(0, 0, 0, 768); s.addColorStop(0, "#5a6cae"); s.addColorStop(0.42, "#c9b8d8"); s.addColorStop(0.6, "#b7b3cc"); s.addColorStop(1, "#7079a4");
  g.fillStyle = s; g.fillRect(0, 0, 3072, 768);
  night = { c, neon, stars };
  return night;
}

export class StoryScene {
  constructor() { this.cam = null; }
  preload(beats) {
    for (const b of beats) {
      if (!b.scene) continue;
      if (b.pose) loadPose(b.who, b.pose);
      if (b.scene === "tower") { makeNight(); for (const k in TEAM) TEAM[k][4].forEach((n) => loadPose(k, n)); PARTS.forEach((p) => itemPic(p.art)); }
      if (b.crowd) CROWD.forEach(([n]) => art(`assets/npc_${n}.png`));
      if (b.scene === "rescue") { ["assets/sky/bg_sky.webp", "assets/sky/cloud_warm.webp", "assets/sky/cloud_lavender.webp", "assets/sky/boom.webp", "assets/pano_sky_0.jpg", CHOPPER.side, CHOPPER.rotor, CHOPPER.front].filter(Boolean).forEach(art); }
    }
  }

  // Sounds that go with a line, played once when it starts.
  start(b, first) {
    this.b = b; if (first) this.cam = null;
    if (b.who === "human") sound.playStatic(b.text.length * 0.07 + 0.8, clamp((b.parts || 0) / 7, 0.1, 1));
    if (b.sfx === "install") sound.playInstall();
    if (b.sfx === "lights") sound.playPowerUp();
    if (b.sfx === "boom") { sound.playExplosion(true); sound.playStatic(1.6, 0); }
    if (b.sfx === "chopper") sound.playRotor(7);
  }

  draw(ctx, b, t, time, open) {
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (b.scene === "tower") this.tower(ctx, b, t, time, open);
    else if (b.scene === "rescue") this.rescue(ctx, b, t, time, open);
    else this.card(ctx, b, t);
  }

  tower(ctx, b, t, time, open) {
    const n = makeNight(); ctx.fillStyle = "#141a30"; ctx.fillRect(0, 0, 1280, 720); if (!n) return;
    // Camera: x, y of the top left corner on the painting, and how wide the view is.
    const goal = b.cam || HOME, from = b.from || this.cam || goal, k = b.from ? ease(t / (b.pan || 9)) : 0.045;
    this.cam = b.from ? from.map((v, i) => v + (goal[i] - v) * k) : from.map((v, i) => v + (goal[i] - v) * k);
    const [cx, cy, vw] = this.cam, z = 1280 / vw, parts = b.dark ? 0 : b.parts || 0, all = b.crowd;
    const kick = b.sfx === "boom" ? Math.max(0, 1 - t / 0.9) * 16 : 0;
    ctx.save(); ctx.translate((Math.random() - 0.5) * kick, (Math.random() - 0.5) * kick); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(n.c, 0, 0, PW, PH);
    for (const [x, y, r, i] of n.stars) { ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.8 + i)); ctx.fillStyle = "#fff"; ctx.fillRect(x, y, r * 1.6, r * 1.6); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter";
    // windows come on as the tower gets its parts back; at the end the whole street follows, one after another
    WINDOWS.forEach(([x, y, w, h, at], i) => {
      let on = at <= parts ? 1 : 0;
      if (at === 8) on = b.lit ? 1 : all ? ease((t - 1.2 - (i - 5) * 0.55) / 0.5) : 0;
      if (at === parts && b.sfx === "install") on *= t < 0.5 ? 0 : t < 1 ? (Math.sin(t * 60) > 0 ? 1 : 0.2) : 1;
      if (on <= 0) return;
      const mx = x + w / 2, my = y + h / 2, r = Math.max(w, h) * 1.5, g = ctx.createRadialGradient(mx, my, 4, mx, my, r);
      g.addColorStop(0, `rgba(255,176,84,${0.42 * on})`); g.addColorStop(1, "rgba(255,140,50,0)"); ctx.fillStyle = g; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
      ctx.fillStyle = `rgba(255,178,90,${0.4 * on})`; ctx.fillRect(x, y, w, h);
    });
    if (all || b.lit) { // the street lamp
      const on = b.lit ? 1 : ease((t - 3.5) / 0.4), g = ctx.createRadialGradient(3128, 232, 4, 3128, 380, 330); g.addColorStop(0, `rgba(255,214,150,${0.6 * on})`); g.addColorStop(1, "rgba(255,190,110,0)"); ctx.fillStyle = g; ctx.fillRect(2780, 60, 700, 760);
    }
    for (const s of n.neon) {
      if (parts < s.at) continue;
      const buzz = parts < 7 && Math.sin(time * 11 + s.at) > 0.93 ? 0.35 : 1, g = ctx.createRadialGradient(s.x + s.w / 2, s.y + s.h / 2, 10, s.x + s.w / 2, s.y + s.h / 2, s.w * 0.75);
      g.addColorStop(0, `rgba(${s.rgb},${0.3 * buzz})`); g.addColorStop(1, `rgba(${s.rgb},0)`); ctx.fillStyle = g; ctx.fillRect(s.x - 90, s.y - 130, s.w + 180, s.h + 260);
      ctx.globalAlpha = buzz; ctx.drawImage(s.m, s.x, s.y, s.w, s.h); ctx.globalAlpha = buzz * 0.6; ctx.drawImage(s.m, s.x, s.y, s.w, s.h); ctx.globalAlpha = 1;
    }
    BEACONS.forEach(([x, y], i) => {
      if (parts < i + 1) return;
      const on = 0.35 + 0.65 * Math.max(0, Math.sin(time * 2.4 - i * 0.7)), g = ctx.createRadialGradient(x, y, 1, x, y, 54); g.addColorStop(0, `rgba(255,120,90,${on})`); g.addColorStop(0.25, `rgba(255,50,30,${on * 0.6})`); g.addColorStop(1, "rgba(255,30,20,0)"); ctx.fillStyle = g; ctx.fillRect(x - 54, y - 54, 108, 108);
    });
    // rings off the dish: coming in when the voice talks, going out when the Captain answers
    if (parts && (b.who === "human" || b.send)) {
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) { const q = ((b.send ? 1 : -1) * time * 0.45 + i / 5 + 1e4) % 1, r = 30 + q * 620; ctx.strokeStyle = `rgba(${b.send ? "255,214,110" : "110,230,255"},${(1 - q) * (0.2 + parts * 0.07)})`; ctx.beginPath(); ctx.arc(DISH[0], DISH[1], r, -0.35, 1.0); ctx.stroke(); }
    }
    ctx.globalCompositeOperation = "source-over";
    if (all || b.lit) CROWD.forEach(([name, x, y0], i) => {
      const y = y0 - 42;
      const img = art(`assets/npc_${name}.png`), k2 = b.lit ? 1 : ease((t - 1.8 - i * 0.42) / 0.7); if (!img || k2 <= 0) return;
      const h = (name === "mouse" ? 118 : name === "bull" || name === "lion" || name === "walrus" ? 168 : 150), w = h * img.naturalWidth / img.naturalHeight, bob = Math.sin(time * 2 + i * 1.3) * 2;
      ctx.globalAlpha = k2; ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(x, y + 2, w * 0.42, 8, 0, 0, 7); ctx.fill();
      ctx.drawImage(img, x - w / 2, y - h + bob, w, h); ctx.globalAlpha = 1;
    });
    if (!b.empty) for (const id in TEAM) {
      const [x, y, s, f, idle] = TEAM[id], mine = b.who === id, pop = mine ? Math.sin(clamp(t / 0.22, 0, 1) * Math.PI) * 10 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(x, y + 2, 46, 8, 0, 0, 7); ctx.fill();
      const num = mine && b.pose ? b.pose : b.team ? b.team[id] || idle[0] : idle[(Math.floor(time / 5) + (id.length % 2)) % 2];
      if (!drawPose(ctx, id, num, x, y - pop + Math.sin(time * 1.9 + x) * 1.2, s, f, mine ? open : 0)) drawPose(ctx, id, idle[0], x, y, s, f, 0);
    }
    ctx.restore();
    if (b.dark && b.sfx === "boom") { const f = Math.max(0, 1 - t / 0.5); ctx.fillStyle = `rgba(255,220,170,${f})`; ctx.fillRect(0, 0, 1280, 720); }
    if (!b.crowd && !b.lit && !b.send) this.slots(ctx, b, t, time);
    if (b.who === "human") this.wave(ctx, b, time, open);
  }

  // The seven parts along the top.
  slots(ctx, b, t, time) {
    const s = 56, x0 = 985 - 7 * (s + 8), y = 16; // left of the NEXT button
    PARTS.forEach((p, i) => {
      const have = i < (b.parts || 0) && !b.dark, fresh = have && i === b.parts - 1 && b.sfx === "install", x = x0 + i * (s + 8), grow = fresh ? 1 + Math.max(0, 1 - t / 0.35) * 1.4 : 1;
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(grow, grow);
      ctx.fillStyle = have ? "rgba(40,30,14,0.88)" : "rgba(8,12,22,0.62)"; ctx.strokeStyle = have ? "#ffc845" : "rgba(160,175,205,0.4)"; ctx.lineWidth = have ? 3 : 2;
      ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 9); ctx.fill(); if (!have) ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
      const img = itemPic(p.art); if (img) { ctx.globalAlpha = have ? 1 : 0.13; if (!have) ctx.filter = "grayscale(1)"; ctx.drawImage(img, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84); }
      ctx.restore();
    });
  }

  // The voice as a wobbling line: ragged at first, clean by the end.
  wave(ctx, b, time, open) {
    const clean = clamp((b.parts || 0) / 7, 0.1, 1), y = 508, amp = 8 + open * 26;
    ctx.save(); ctx.strokeStyle = "rgba(120,235,255,0.9)"; ctx.lineWidth = 3; ctx.shadowColor = "#5ceeff"; ctx.shadowBlur = 12; ctx.beginPath();
    for (let x = 180; x <= 1100; x += 5) { const q = (x - 180) / 920, w = Math.sin(q * Math.PI) * (Math.sin(x * 0.06 + time * 12) * 0.7 + Math.sin(x * 0.023 - time * 7) * 0.5) * amp + (Math.random() - 0.5) * 34 * (1 - clean); x === 180 ? ctx.moveTo(x, y + w) : ctx.lineTo(x, y + w); }
    ctx.stroke(); ctx.restore();
  }

  // The Sky-Fortress is going down. Nobody is flying the thing that saves them.
  rescue(ctx, b, t, time, open) {
    const sky = art("assets/sky/bg_sky.webp"), deck = art("assets/pano_sky_0.jpg"), boom = art("assets/sky/boom.webp");
    this.rt = b.step === 0 ? t : (this.rt || 0) + 1 / 60;
    ctx.fillStyle = "#3a2f55"; ctx.fillRect(0, 0, 1280, 720);
    ctx.save(); const shake = b.step < 5 ? 4 : 1.5; ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    if (sky) ctx.drawImage(sky, 0, 0, sky.naturalWidth, sky.naturalHeight, -160 - (time * 6) % 80, -40, 1700, 800);
    for (let i = 0; i < 9; i++) { // clouds rush up past them
      const c = art(i % 2 ? "assets/sky/cloud_warm.webp" : "assets/sky/cloud_lavender.webp"); if (!c) continue;
      const sp = b.step < 5 ? 330 + i * 40 : 60, y = 900 - ((time * sp + i * 210) % 1300), w = 340 + (i % 3) * 170; ctx.globalAlpha = 0.5; ctx.drawImage(c, ((i * 397) % 1400) - 200, y, w, w * c.naturalHeight / c.naturalWidth);
    }
    ctx.globalAlpha = 1;
    const come = b.step < 3 ? 0 : b.step === 3 ? ease(t / 3.2) : 1, gone = b.step >= 7 ? ease((t - 0.8) / 2.6) : 0;
    const hx = 1500 - come * 760 + gone * 900, hy = -140 + come * 330 + Math.sin(time * 1.7) * 9 - gone * 260;
    if (come > 0) this.chopper(ctx, hx, hy, time, b.step >= 3 && b.step < 7);
    if (b.step >= 7) [["socrates", 120, "20"], ["cockatoo", 40, "10"], ["petra", -30, "16"], ["betto", -95, "11"]].forEach(([id, dx, n], i) => { const k = ease((t - i * 0.12) / 0.35); drawPose(ctx, id, n, hx + dx, hy + 92 + (1 - k) * 160 + dx * 0.05, 0.36, -1); }); // all aboard
    // a slab of the flight deck
    const drop = b.step >= 7 ? ease(t / 2.2) * 620 : Math.sin(time * 1.3) * 7;
    ctx.save(); ctx.translate(640, 556 + drop); ctx.rotate(-0.055 + Math.sin(time * 0.9) * 0.012 - (b.step >= 7 ? t * 0.08 : 0));
    ctx.beginPath(); ctx.moveTo(-690, -36); ctx.lineTo(470, -36); ctx.lineTo(520, -8); ctx.lineTo(486, 20); ctx.lineTo(540, 52); ctx.lineTo(462, 96); ctx.lineTo(500, 150); ctx.lineTo(400, 230); ctx.lineTo(-690, 260); ctx.closePath(); ctx.save(); ctx.clip();
    ctx.fillStyle = "#2a1c26"; ctx.fillRect(-700, -40, 1300, 320); if (deck) { ctx.drawImage(deck, 126, 804, 1159, 270, -700, -44, 1300, 200); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(deck, 126, 804, 1159, 270, -700, -44, 1300, 200); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    const g = ctx.createLinearGradient(0, 40, 0, 240); g.addColorStop(0, "rgba(20,10,20,0)"); g.addColorStop(1, "rgba(20,10,20,0.9)"); ctx.fillStyle = g; ctx.fillRect(-700, -40, 1300, 320); ctx.fillStyle = "rgba(255,200,150,0.5)"; ctx.fillRect(-700, -37, 1300, 4); ctx.restore();
    ctx.globalCompositeOperation = "lighter"; const f = ctx.createRadialGradient(500, 40, 5, 500, 40, 230 + Math.random() * 16); f.addColorStop(0, "rgba(255,150,50,0.7)"); f.addColorStop(1, "rgba(255,70,20,0)"); ctx.fillStyle = f; ctx.fillRect(250, -210, 500, 500); ctx.globalCompositeOperation = "source-over";
    if (b.step < 7) {
      const team = { socrates: [-470, 0.78, 1, "14"], cockatoo: [-250, 0.88, 1, "02"], petra: [-40, 0.78, 1, "12"], betto: [170, 0.84, b.step < 3 ? -1 : 1, "11"] };
      for (const id in team) { const [x, s, face, pose] = team[id], mine = b.who === id, n = mine && b.pose ? b.pose : pose, hop = mine ? Math.sin(clamp(t / 0.22, 0, 1) * Math.PI) * 12 : b.who === "all" ? Math.abs(Math.sin(t * 9 + x)) * 24 : 0; drawPose(ctx, id, n, x, -30 - hop, s, face, mine ? open : 0); }
    }
    ctx.restore();
    if (boom && b.step < 3) { const q = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(q * Math.PI) * 0.9; const s = 220 + q * 160; ctx.drawImage(boom, 1130 - s / 2, 470 - s / 2, s, s); ctx.globalAlpha = 1; }
    for (let i = 0; i < 26; i++) { ctx.fillStyle = i % 3 ? "rgba(255,170,80,0.8)" : "rgba(255,240,190,0.9)"; ctx.fillRect((i * 173 + time * 40) % 1280, 720 - ((time * (160 + i * 14) + i * 97) % 760), 3, 3 + (i % 3) * 2); }
    ctx.restore();
    if (b.who === "human") this.wave(ctx, b, time, open);
  }

  chopper(ctx, x, y, time, beam) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05 + Math.sin(time * 1.1) * 0.015); ctx.scale(-1, 1);
    if (beam) { // search light on the squad
      ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(110, 70, 330, 470); g.addColorStop(0, "rgba(200,240,255,0.6)"); g.addColorStop(1, "rgba(200,240,255,0.03)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(150, 62); ctx.lineTo(172, 58); ctx.lineTo(620, 400); ctx.lineTo(180, 470); ctx.fill(); ctx.restore();
    }
    const side = CHOPPER.side && art(CHOPPER.side), rotor = CHOPPER.rotor && art(CHOPPER.rotor), spin = Math.sin(time * 34);
    if (side) {
      const w = CHOPPER.width, h = w * side.naturalHeight / side.naturalWidth; ctx.drawImage(side, -w / 2, -h / 2, w, h);
      ctx.translate((CHOPPER.hub[0] - 0.5) * w, (CHOPPER.hub[1] - 0.5) * h);
      if (rotor) { const rw = w * 1.15; ctx.scale(Math.max(0.12, Math.abs(spin)), 1); ctx.drawImage(rotor, -rw / 2, -rw * rotor.naturalHeight / rotor.naturalWidth / 2, rw, rw * rotor.naturalHeight / rotor.naturalWidth); }
      ctx.restore(); return;
    }
    // stand-in: a dark shape against the sunset, twin fans, no pilot
    const body = ctx.createLinearGradient(0, -80, 0, 90); body.addColorStop(0, "#3b3d57"); body.addColorStop(0.45, "#1d1f31"); body.addColorStop(1, "#0f101b");
    ctx.fillStyle = body; ctx.strokeStyle = "rgba(255,190,130,0.75)"; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-70, -34); ctx.lineTo(-300, -30); ctx.lineTo(-338, -100); ctx.lineTo(-366, -100); ctx.lineTo(-346, -14); ctx.lineTo(-90, 34); ctx.lineTo(-70, 62); ctx.lineTo(130, 66); ctx.quadraticCurveTo(208, 56, 222, 22); ctx.quadraticCurveTo(200, -22, 130, -50); ctx.lineTo(60, -62); ctx.lineTo(-20, -64); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0a0b14"; ctx.beginPath(); ctx.roundRect(-46, -36, 96, 84, 8); ctx.fill(); ctx.fillStyle = "rgba(255,190,110,0.35)"; ctx.fillRect(-40, -30, 84, 72); // open door
    const gl = ctx.createLinearGradient(90, -40, 210, 30); gl.addColorStop(0, "#9fe8ff"); gl.addColorStop(1, "#2a6a86"); ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(84, -44); ctx.lineTo(128, -40); ctx.quadraticCurveTo(190, -20, 208, 14); ctx.lineTo(96, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f101b"; ctx.fillRect(116, -14, 12, 28); ctx.beginPath(); ctx.roundRect(108, -30, 28, 22, 6); ctx.fill(); // the empty seat
    ctx.strokeStyle = "#14152a"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-60, 92); ctx.lineTo(150, 92); ctx.quadraticCurveTo(172, 90, 178, 78); ctx.moveTo(-20, 64); ctx.lineTo(-30, 92); ctx.moveTo(90, 64); ctx.lineTo(98, 92); ctx.stroke();
    ctx.fillStyle = "#14152a"; ctx.fillRect(10, -88, 16, 28);
    ctx.fillStyle = "rgba(20,22,40,0.28)"; ctx.beginPath(); ctx.ellipse(18, -90, 330, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(20,22,40,0.85)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(18 - 330 * spin, -90); ctx.lineTo(18 + 330 * spin, -90); ctx.stroke();
    ctx.lineWidth = 5; const s2 = time * 40; ctx.beginPath(); ctx.moveTo(-352 + Math.cos(s2) * 40, -92 + Math.sin(s2) * 40); ctx.lineTo(-352 - Math.cos(s2) * 40, -92 - Math.sin(s2) * 40); ctx.stroke();
    if (Math.sin(time * 6) > 0) { ctx.fillStyle = "#ff4a3a"; ctx.beginPath(); ctx.arc(-352, -104, 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#eafaff"; ctx.beginPath(); ctx.arc(160, 62, 8, 0, 7); ctx.fill();
    ctx.restore();
  }

  card(ctx, b, t) {
    ctx.fillStyle = "#05060a"; ctx.fillRect(0, 0, 1280, 720); ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.globalAlpha = ease((t - 0.6) / 1.2); ctx.font = "400 74px CutHeadline, Impact, sans-serif"; ctx.fillStyle = "#ffd35c"; ctx.fillText("THEY'RE COMING HOME", 640, 340);
    ctx.globalAlpha = ease((t - 2.4) / 1.2); ctx.font = "800 24px Inter, sans-serif"; ctx.fillStyle = "#d6deee"; ctx.fillText("CAPTAIN COCKATOO WILL RETURN", 640, 400);
    ctx.globalAlpha = 1; ctx.textAlign = "left";
  }
}
