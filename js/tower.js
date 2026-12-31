// THE RADIO TOWER: the story that runs through the whole game.
// Caliban broke the transmitter at Radio Free Wasteland into seven parts and gave one to each boss. Every part you win back clears up a voice in the static.
// This file holds the parts, what the voice says, and the painted scenes: the tower at night, the falling Sky-Fortress, the big paintings and the closing card.
// The dialogue is in js/briefing.js with everything else the squad says.
import { drawRadio, loadRadio } from "./radio.js?v=580";
import { drawHome, drawTruck, preloadStory, startStory } from "./homestory.js?v=580";
import { sound } from "./audio.js?v=580";
import { drawPlanted, drawPose, loadPlanted, loadPose, loadClose, hasClose, drawClose, drawTalker } from "./poses.js?v=580";

// Level 1 to 7. art = a picture in assets/items for now. When the owner paints the real parts, change the art here and nothing else.
export const PARTS = [
  { name: "THE RECEIVER", art: "sonar_chip", got: "NOW WE CAN LISTEN" },
  { name: "THE POWER CELL", art: "super_battery", got: "THE LIGHTS ARE COMING BACK" },
  { name: "THE AERIAL WIRE", art: "copper_spool", got: "HIS CHANNEL IS CLEARER" },
  { name: "THE TUNING COIL", art: "brass_coil", got: "THE STATIC IS CLEARING" },
  { name: "THE SIGNAL BOARD", art: "circuit_board", got: "NOW WE HEAR EVERYTHING" },
  { name: "THE POWER TUBE", art: "radio_tube", got: "WE CAN JAM HIM" },
  { name: "THE HANDSET", art: "walkie_talkie", got: "NOW ALL OF ELLAY CAN HEAR US" }
];
export const partOf = (levelIndex) => PARTS[levelIndex] ? { ...PARTS[levelIndex], num: levelIndex + 1 } : null;

// What the pocket radio picks up from Caliban's private channel halfway through a level (Level 2 to 7).
export const WHISPERS = { 1: "Where is my water, Gator?", 2: "Faster with those legs!", 3: "Hotter, Ratchet. Hotter!", 4: "Is the head ready yet?", 5: "Soon, my pets. Soon.", 6: "Fire up the furnace. It is time." };

// The helicopter (made with Gemini). side = facing right, front = facing left, both without blades. rotor = the blades alone.
// hub, tail, light = where the rotor, tail rotor and search light sit, as a fraction of the picture's width and height.
export const CHOPPER = { side: "assets/story/chopper_side.webp", rotor: "assets/story/chopper_rotor.webp", front: "assets/story/chopper_front.webp", width: 780,
  hub: [0.56, 0.04], tail: [0.069, 0.215], light: [0.943, 0.864], frontHub: [0.525, 0.044], frontTail: [0.975, 0.225] };

const pics = new Map();
export function art(src) {
  if (!pics.has(src)) { const i = new Image(); i.src = `${src}?v=580`; pics.set(src, i); }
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
const TEAM = { blackpaw: [680, 802, 0.35, 1, ["01"]], socrates: [215, 806, 0.42, 1, ["01"]], cockatoo: [425, 818, 0.46, 1, ["03"]], petra: [925, 814, 0.42, -1, ["01"]], betto: [1085, 808, 0.44, -1, ["20"]] };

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

// The Captain's close-ups: when he talks in front of the tower we cut to just him (assets/story/captain_<mood>.webp, 1344 x 756).
// lip = the line between his two beak halves, corner to tip. jaw = around the lower half, from the tip back to the corner. Chosen by the pose on his line.
const CLOSE = {
  brave: { lip: [[561.6, 363.0], [570.0, 363.0], [582.0, 361.0], [600.0, 365.6], [624.0, 376.0], [642.0, 390.0], [645.6, 393.6]], jaw: [[644.0, 404.0], [638.0, 416.0], [628.0, 426.0], [618.0, 429.6], [606.0, 425.0], [588.0, 409.0], [578.0, 392.0], [570.0, 375.0]], eyes: [[593.0, 310.0], [634.0, 310.0]] },
  worried: { lip: [[563.6, 373.0], [570.0, 370.0], [588.0, 366.0], [606.0, 369.0], [624.0, 376.0], [640.0, 388.0], [646.0, 393.0]], jaw: [[644.0, 404.0], [636.0, 418.0], [626.0, 425.0], [618.0, 425.6], [602.0, 417.0], [582.0, 400.0], [571.0, 383.0]], eyes: [[593.0, 309.0], [632.4, 308.0]] },
  shrug: { lip: [[558.4, 357.0], [570.0, 362.0], [590.0, 369.0], [610.0, 374.0], [630.0, 384.0], [642.0, 394.0], [645.6, 397.0]], jaw: [[642.0, 404.0], [634.0, 414.0], [623.0, 419.6], [612.0, 417.0], [590.0, 404.0], [574.0, 383.0], [564.0, 366.0]], eyes: [[593.6, 313.6], [634.0, 313.6]] },
  radio: { lip: [[558.0, 348.0], [570.0, 358.0], [590.0, 367.0], [616.0, 373.6], [636.0, 383.0], [646.0, 389.0]], jaw: [[647.0, 392.0], [640.0, 404.0], [630.0, 413.0], [620.0, 414.0], [602.0, 407.0], [582.0, 392.0], [568.0, 368.0]], eyes: [[593.0, 316.0], [634.4, 315.6]] },
};
const MOOD = { "02": "brave", "16": "worried", "12": "shrug", "15": "radio" };

const lerpN = (a, b, t) => a + (b - a) * t;
const ROOMS = [{ src: "assets/story/mech_cockpit.webp", who: "cockatoo", pose: "02", x: 640, y: 0, tall: 740, down: 800 }, { src: "assets/story/mech_fistroom.webp", who: "socrates", pose: "10", x: -1500, y: 3300, tall: 590, down: 740 }, { src: "assets/story/mech_gunroom.webp", who: "petra", pose: "18", x: 4600, y: 3300, tall: 590, down: 740 }];
export class StoryScene {
  constructor() { this.cam = null; }
  preload(beats) {
    loadRadio(); preloadStory(beats);
    for (const b of beats) {
      if (!b.scene) continue;
      if (b.pose) (b.scene === "tower" ? loadPlanted : loadPose)(b.who, b.pose);
      if (TEAM[b.who]) loadClose(b.who, b.pose || "01");
      if (b.who === "cockatoo" && MOOD[b.pose]) art(`assets/story/captain_${b.mood || MOOD[b.pose]}.webp`);
      if (b.scene === "tower") { makeNight(); for (const k in TEAM) TEAM[k][4].forEach((n) => loadPlanted(k, n)); PARTS.forEach((p) => itemPic(p.art)); }
      if (b.crowd) CROWD.forEach(([n]) => art(`assets/npc_${n}.png`));
      if (b.scene === "seat") { ROOMS.forEach((r) => art(r.src)); loadClose(b.who, b.pose); }
      if (b.scene === "pic") art(`assets/story/${b.art}.webp`);
      if (b.scene === "rescue") { ["assets/sky/bg_sky.webp", "assets/sky/cloud_warm.webp", "assets/sky/cloud_lavender.webp", "assets/sky/boom.webp", "assets/pano_sky_0.jpg", CHOPPER.side, CHOPPER.rotor, CHOPPER.front].filter(Boolean).forEach(art); }
    }
  }

  // Sounds that go with a line, played once when it starts.
  start(b, first) {
    this.b = b; if (first) this.cam = null;
    if (b.who === "human" || b.radio) sound.playStatic(b.text.length * 0.07 + 0.8, clamp((b.parts || 0) / 7, 0.1, 1));
    if (b.scene === "home" || b.scene === "truck") startStory(b);
    if (b.sfx === "install") sound.playInstall();
    if (b.sfx === "lights") sound.playPowerUp();
    if (b.sfx === "boom") { sound.playExplosion(true); sound.playStatic(1.6, 0); }
    if (b.sfx === "chopper") sound.playRotor(7);
  }

  draw(ctx, b, t, time, open) {
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (b.scene === "tower") this.tower(ctx, b, t, time, open);
    else if (b.scene === "home") drawHome(ctx, b, t, time, open);
    else if (b.scene === "truck") drawTruck(ctx, b, t, time, open);
    else if (b.scene === "rescue") this.rescue(ctx, b, t, time, open);
    else if (b.scene === "seat") this.seat(ctx, b, t, time, open);
    else if (b.scene === "pic") this.painting(ctx, b, t, time, open);
    else this.card(ctx, b, t);
  }

  // Just the Captain, big. Returns false if the picture isn't loaded yet.
  captain(ctx, b, t, time, open) {
    const mood = b.mood || MOOD[b.pose], img = CLOSE[mood] && art(`assets/story/captain_${mood}.webp`); if (!img) return false;
    const { lip, jaw, eyes } = CLOSE[mood], z = (1280 / 1344) * (1.02 + Math.min(t, 9) * 0.007), [hx, hy] = lip[0]; // a slow push in
    ctx.save(); ctx.translate(640, 330); ctx.scale(z, z); ctx.translate(-662, -340); ctx.drawImage(img, 0, 0, 1344, 756);
    const line = (pts, more) => { if (more) ctx.lineTo(...pts[0]); else { ctx.beginPath(); ctx.moveTo(...pts[0]); } for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[pts.length - 1]); };
    if (open > 0.03) { // the lower beak swings down from the corner of his mouth
      const a = open * 0.2, turn = ([x, y]) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a), hy + (x - hx) * Math.sin(a) + (y - hy) * Math.cos(a)], low = lip.map(turn), tip = lip[lip.length - 1];
      ctx.save(); line(lip); line([...low].reverse(), true); ctx.closePath(); ctx.fillStyle = "#4a1410"; ctx.fill(); ctx.clip();
      const m = low[Math.floor(low.length * 0.6)]; ctx.fillStyle = "#c9605f"; ctx.beginPath(); ctx.ellipse(m[0], m[1] + 1, 26, 3 + open * 6, 0.45, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.translate(-hx, -hy); line(lip); line(jaw, true); ctx.closePath(); ctx.clip(); { const q = img.naturalWidth / 1344; ctx.drawImage(img, (hx - 6) * q, (hy - 20) * q, (tip[0] - hx + 20) * q, 110 * q, hx - 6, hy - 20, tip[0] - hx + 20, 110); } ctx.restore();
    }
    if (time % 4.1 < 0.13) eyes.forEach(([x, y], i) => { const g = ctx.createLinearGradient(0, y - 13, 0, y + 13); g.addColorStop(0, "#80879a"); g.addColorStop(1, "#c3c9d6"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, i ? 11 : 15.5, 13, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#5b6270"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y + 2, i ? 11 : 15, 9, 0, 0.3, 2.85); ctx.stroke(); });
    ctx.restore(); return true;
  }

  // Everybody else gets a close-up too when it is their line, with the tower at night out of focus behind them.
  squadClose(ctx, b, n, open) {
    const T = TEAM[b.who], num = b.pose || (b.who === "blackpaw" ? "01" : null); if (!T || b.crowd || b.sfx || b.from || (b.who === "blackpaw" && (b.cam || b.thugs)) || !num || !hasClose(b.who, num) || !loadClose(b.who, num)) return false;
    const c = this.soft || (this.soft = document.createElement("canvas")), left = T[3] > 0; c.width = 128; c.height = 72; const g = c.getContext("2d"), k = n.c.width / PW; g.imageSmoothingQuality = "high";
    g.drawImage(n.c, (left ? 60 : 640) * k, 120 * k, 960 * k, 540 * k, 0, 0, 128, 72); ctx.imageSmoothingQuality = "high";
    for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(c, (i % 2) * 14 - 24, (i >> 1) * 14 - 24, 1328, 768); } ctx.globalAlpha = 1;
    const x = b.who === "blackpaw" ? 640 : left ? 520 : 760, v = ctx.createRadialGradient(x, 280, 60, x, 320, 820); v.addColorStop(0, "rgba(120,170,255,0.12)"); v.addColorStop(1, "rgba(4,6,16,0.7)"); ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
    return drawTalker(ctx, b.who, num, x, 724, 690, T[3], open);
  }

  tower(ctx, b, t, time, open) {
    if (b.who === "cockatoo" && this.captain(ctx, b, t, time, open)) return;
    const n = makeNight(); ctx.fillStyle = "#141a30"; ctx.fillRect(0, 0, 1280, 720); if (!n) return;
    if (this.squadClose(ctx, b, n, open)) return;
    // Camera: x, y of the top left corner on the painting, and how wide the view is.
    const goal = (this.hold && this.cam) || b.cam || HOME, from = b.from || this.cam || goal, k = b.from ? ease(t / (b.pan || 9)) : 0.045;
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
    if (parts && (b.radio || b.send)) {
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
      const [x, y, s, f, idle] = TEAM[id], mine = b.who === id;
      ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(x, y + 2, 46, 8, 0, 0, 7); ctx.fill();
      const num = mine && b.pose ? b.pose : b.team ? b.team[id] || idle[0] : idle[0]; // only the one who is talking changes pose. The drawings differ too much for listeners to swap in a wide shot
      if (!drawPlanted(ctx, id, num, x, y, s, f, mine ? open : 0)) drawPlanted(ctx, id, idle[0], x, y, s, f, 0);
    }
    ctx.restore();
    if (b.dark && b.sfx === "boom") { const f = Math.max(0, 1 - t / 0.5); ctx.fillStyle = `rgba(255,220,170,${f})`; ctx.fillRect(0, 0, 1280, 720); }
    if (!b.crowd && !b.lit && !b.send) this.slots(ctx, b, t, time);
    if (b.who === "human" || b.radio) { this.wave(ctx, b, time, open); drawRadio(ctx, 1085, 592, 236, t, time, open, clamp((b.parts || 0) / 7, 0.1, 1)); }
  }

  // Inside the Feathernator. Three rooms on one big sheet with the hull in between, and a camera that travels from seat to seat.
  seat(ctx, b, t, time, open) {
    const to = ROOMS[b.room], from = ROOMS[Math.max(0, b.room - 1)], k = b.room ? ease(ease(t / 0.75)) : 1, whip = b.room ? Math.sin(Math.min(1, t / 0.75) * Math.PI) : 0, z = b.room ? lerpN(1.12, 1.16, ease(t / 6)) - whip * 0.3 : lerpN(1.75, 1.14, ease(t / 2.6)), x = lerpN(from.x, to.x, k), y = lerpN(from.y, to.y, k) + (b.room ? 0 : (1 - ease(t / 2.6)) * 70), hum = 1.6;
    ctx.fillStyle = "#0c0a0c"; ctx.fillRect(0, 0, 1280, 720); ctx.save(); ctx.translate(640 + Math.sin(time * 47) * hum, 360 + Math.cos(time * 53) * hum); ctx.scale(z, z); ctx.translate(-x, -y);
    // the inside of the robot rushing by: beams, pipes, rivets, lamps
    const X0 = Math.floor((x - 900) / 130) - 1, X1 = Math.ceil((x + 900) / 130) + 1, Y0 = Math.floor((y - 560) / 68) - 1, Y1 = Math.ceil((y + 560) / 68) + 1; ctx.fillStyle = "#352d2c"; ctx.fillRect(x - 1000, y - 700, 2000, 1400);
    for (let i = X0; i < X1; i++) { ctx.fillStyle = i % 2 ? "#3a3236" : "#594a3e"; ctx.fillRect(i * 130, y - 700, 46, 1400); ctx.fillStyle = "#17120f"; ctx.fillRect(i * 130 + 46, y - 700, 9, 1400); ctx.fillStyle = "#8a7a66"; for (let j = Y0; j < Y1; j++) { ctx.beginPath(); ctx.arc(i * 130 + 22, j * 68, 6, 0, 7); ctx.fill(); if ((i * 7 + j * 3) % 23 === 0) { ctx.fillStyle = "rgba(255,190,90,.9)"; ctx.beginPath(); ctx.arc(i * 130 + 90, j * 68, 15, 0, 7); ctx.fill(); ctx.fillStyle = "#8a7a66"; } } }
    for (let j = Math.floor((y - 560) / 190); j < (y + 560) / 190; j++) { ctx.fillStyle = j % 2 ? "#7a4a2a" : "#4e565c"; ctx.fillRect(x - 1000, j * 190, 2000, 28); ctx.fillStyle = "rgba(255,240,210,.25)"; ctx.fillRect(x - 1000, j * 190 + 4, 2000, 5); }
    ROOMS.forEach((r, i) => {
      if (Math.abs(r.x - x) > 1400 || Math.abs(r.y - y) > 900) return; const im = art(r.src), who = i === b.room ? b : null; ctx.save(); ctx.translate(r.x - 640, r.y - 360); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); if (im) ctx.drawImage(im, 0, 0, 1280, 720);
      if (who || i === b.room - 1) drawClose(ctx, r.who, who ? b.pose : r.pose, 640, r.down, r.tall, 1, who ? open : 0); const v = ctx.createRadialGradient(640, 330, 300, 640, 360, 800); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.6)"); ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720); ctx.strokeStyle = "#1a1412"; ctx.lineWidth = 26; ctx.strokeRect(0, 0, 1280, 720); ctx.restore();
    });
    ctx.restore(); if (whip > 0.05) { const dx = to.x - from.x, dy = to.y - from.y, a = Math.atan2(dy, dx); ctx.save(); ctx.translate(640, 360); ctx.rotate(a); for (let i = 0; i < 46; i++) { const yy = ((i * 97) % 1500) - 750, L = 300 + ((i * 61) % 700); ctx.fillStyle = `rgba(${i % 3 ? "20,14,12" : "255,205,140"},${whip * 0.34})`; ctx.fillRect(((i * 211 + time * 5200) % 2200) - 1300, yy, L, 5 + (i % 5) * 5); } ctx.restore(); }
  }

  // One of the big paintings. from and to = [where to look across, where to look down, how close], from 0 to 1 and 1 = the whole picture.
  painting(ctx, b, t, time, open) {
    const im = art(`assets/story/${b.art}.webp`); ctx.fillStyle = "#07070b"; ctx.fillRect(0, 0, 1280, 720); if (!im) return; const f = b.from || [0.5, 0.5, 1.02], g = b.to || [0.5, 0.5, 1.1], k = ease(t / (b.pan || 6)), [x, y, z] = f.map((v, i) => v + (g[i] - v) * k), w = 1280 * z, h = Math.max(720 * z, w * im.naturalHeight / im.naturalWidth), kick = b.sfx === "boom" ? Math.max(0, 1 - t / 0.9) * 16 : 0;
    ctx.drawImage(im, clamp(640 - x * w, 1280 - w, 0) + (Math.random() - 0.5) * kick, clamp(360 - y * h, 720 - h, 0) + (Math.random() - 0.5) * kick, w, h);
    ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 3 ? "rgba(255,170,80,0.55)" : "rgba(255,240,190,0.6)"; ctx.fillRect((i * 173 + time * 24 + Math.sin(time + i) * 20) % 1280, 720 - ((time * (40 + i * 5) + i * 97) % 760), 2 + (i % 3), 2 + (i % 3)); } ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(640, 340, 300, 640, 360, 820); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
    if (b.radio) { this.wave(ctx, { parts: 5 }, time, open); drawRadio(ctx, 1085, 592, 236, t, time, open, 0.7); }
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
    if (b.step === 4) { this.closeUp(ctx, t, time); ctx.restore(); return; }
    const come = b.step < 3 ? 0 : b.step === 3 ? ease(t / 3.2) : 1, gone = b.step >= 7 ? ease((t - 0.8) / 2.6) : 0;
    const hx = 1760 - come * 900 + gone * 1100, hy = -190 + come * 365 + Math.sin(time * 1.7) * 9 - gone * 260;
    if (come > 0) this.chopper(ctx, hx, hy, time, b.step >= 3 && b.step < 7);
    if (b.step >= 7) [["socrates", 96, "10"], ["cockatoo", 34, "10"], ["petra", -30, "16"], ["betto", -92, "11"]].forEach(([id, dx, n], i) => { const k = ease((t - i * 0.12) / 0.35); drawPose(ctx, id, n, hx - 30 + dx, hy + 118 + (1 - k) * 190 + dx * 0.05, 0.4, -1); }); // all aboard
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
    if (b.who === "human" || b.radio) { this.wave(ctx, b, time, open); drawRadio(ctx, 1085, 592, 236, t, time, open, clamp((b.parts || 0) / 7, 0.1, 1)); }
  }

  chopper(ctx, x, y, time, beam) {
    const img = art(CHOPPER.side), w = CHOPPER.width; if (!img) return;
    const h = w * img.naturalHeight / img.naturalWidth, at = ([fx, fy]) => [(fx - 0.5) * w, (fy - 0.5) * h];
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05 + Math.sin(time * 1.1) * 0.015); ctx.scale(-1, 1);
    if (beam) { // search light on the squad
      const [lx, ly] = at(CHOPPER.light);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(lx, ly, lx + 190, ly + 300); g.addColorStop(0, "rgba(255,240,200,0.42)"); g.addColorStop(1, "rgba(255,240,200,0.02)"); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(lx + 4, ly - 14); ctx.lineTo(lx + 440, ly + 240); ctx.lineTo(lx + 40, ly + 330); ctx.lineTo(lx - 6, ly + 14); ctx.fill(); ctx.restore();
    }
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    this.blades(ctx, ...at(CHOPPER.hub), w * 1.22, time); this.tailBlades(ctx, ...at(CHOPPER.tail), w * 0.085, time);
    ctx.restore();
  }

  // Spinning blades: a blurred disc, with the painted blades flickering through it.
  blades(ctx, x, y, w, time) {
    const img = art(CHOPPER.rotor); ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, w * 0.05, 0, 0, w * 0.5); g.addColorStop(0, "rgba(40,42,38,0.42)"); g.addColorStop(0.85, "rgba(60,62,56,0.24)"); g.addColorStop(0.97, "rgba(214,110,60,0.4)"); g.addColorStop(1, "rgba(60,62,56,0)");
    ctx.save(); ctx.scale(1, 0.085); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w * 0.5, 0, 7); ctx.fill(); ctx.restore();
    if (img) { const h = w * img.naturalHeight / img.naturalWidth; for (let i = 0; i < 2; i++) { const k = Math.cos(time * 23 + i * 1.1); ctx.save(); ctx.globalAlpha = i ? 0.28 : 0.6; ctx.scale(Math.sign(k) * Math.max(0.3, Math.abs(k)), 1); ctx.drawImage(img, -w / 2, -h * 0.28, w, h); ctx.restore(); } }
    ctx.restore();
  }
  tailBlades(ctx, x, y, r, time) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(50,52,46,0.3)"; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(45,46,40,0.75)"; ctx.lineWidth = r * 0.12; for (let i = 0; i < 2; i++) { const a = time * 41 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r); ctx.lineTo(-Math.cos(a) * r * 0.8, -Math.sin(a) * r); ctx.stroke(); }
    ctx.restore();
  }

  // Close-up: nobody in the cockpit.
  closeUp(ctx, t, time) {
    const img = art(CHOPPER.front); if (!img) return;
    const w = 1160 + t * 26, h = w * img.naturalHeight / img.naturalWidth, x = 700 - t * 5, y = 330 + Math.sin(time * 1.7) * 8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 1.1) * 0.012); ctx.drawImage(img, -w / 2, -h / 2, w, h);
    this.blades(ctx, (CHOPPER.frontHub[0] - 0.5) * w, (CHOPPER.frontHub[1] - 0.5) * h, w * 1.2, time); this.tailBlades(ctx, (CHOPPER.frontTail[0] - 0.5) * w, (CHOPPER.frontTail[1] - 0.5) * h, w * 0.07, time);
    ctx.restore();
  }

  card(ctx, b, t) {
    ctx.fillStyle = "#05060a"; ctx.fillRect(0, 0, 1280, 720); ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.globalAlpha = ease((t - 0.6) / 1.2); ctx.font = "400 74px CutHeadline, Impact, sans-serif"; ctx.fillStyle = "#ffd35c"; ctx.fillText("ELLAY IS HOME AGAIN", 640, 340);
    ctx.globalAlpha = ease((t - 2.4) / 1.2); ctx.font = "800 24px Inter, sans-serif"; ctx.fillStyle = "#d6deee"; ctx.fillText("CAPTAIN COCKATOO WILL RETURN", 640, 400);
    ctx.globalAlpha = 1; ctx.textAlign = "left";
  }
}
