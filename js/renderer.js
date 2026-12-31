import { GUNS, drawArcs, drawBubbled, drawGunShot, gunPic, isGun } from "./arsenal.js?v=580";
import { hiPic, hiCell } from "./hires.js?v=580";
import { drawRatini, loadRatini, drawRatiniFoot, drawLooseBlade } from "./ratini.js?v=580";
import { drawBarrel, barrelOf } from "./barrels.js?v=580";
import { drawTomcat } from "./tomcat.js?v=580";
import { drawStormSky, drawStormRain } from "./storm.js?v=580";
import { drawKo } from "./bossanim.js?v=580";
import { drawSyndicateBoss, drawSteelFeather } from "./syndicate.js?v=580";
import { bossAnim } from "./bossanim.js?v=580";
import { TUNE, drawBlastHint, drawBossWarnings, drawEnemyWarnings, drawHotLootRing } from "./feel.js?v=580";
import { drawFreed } from "./redeyes.js?v=580";
import { ART_SCALE, gunTip, heroPose } from "./heroart.js?v=580";
import { drawRaidBack, drawRaidDark, drawRaidHud, drawRaidPeople, raidLit } from "./raid.js?v=580";
import { drawBurst, drawMagic, drawMisted, warmMagic } from "./magic.js?v=580";
import { drawBeast, drawBeastDowns } from "./beasts.js?v=580";
import { drawDust, drawInside, placed } from "./depth.js?v=580";
import { drawDeadEnd, drawTowerFoot } from "./highrise.js?v=580";
import { talkOpen } from "./beaks.js?v=580";
import { HERO_SIZE, thugScale } from "./entities.js?v=580";
import {
  ARENA_LEFT,
  ARENA_RIGHT,
  GROUND_Y,
  MINIBOSS_ARENA_LEFT,
  MINIBOSS_ARENA_RIGHT
} from "./level.js?v=580";

// Shared Mobile Close-Up Camera Zoom transform (tracks hero BOTH horizontally AND vertically so rooftops & ladders never clip!)
export function computeCameraZoomTransform(zoom = 1, focusScreenX = 640, W = 1280, H = 720, focusScreenY = GROUND_Y - 82) {
  if (!zoom || zoom <= 1.01) return { zoom: 1, tx: 0, ty: 0 };
  const clampedFocusX = Math.max(0, Math.min(W, focusScreenX));
  const rawTx = W * 0.5 - clampedFocusX * zoom;
  const tx = Math.min(0, Math.max(W - W * zoom, rawTx));
  // Track hero vertically so climbing ladders & fighting on rooftops keeps the entire hero & sky framed cleanly!
  // On ground (focusScreenY ≈ 506), lands flush at the bottom street curb; on rooftops (focusScreenY ≈ 215), pans smoothly UP!
  const targetScreenY = H * 0.62;
  const rawTy = targetScreenY - focusScreenY * zoom;
  const minTy = H - (GROUND_Y + 48) * zoom; // Never scroll past bottom street curb
  const ty = Math.min(0, Math.max(Math.max(H - H * zoom, minTy), rawTy));
  return { zoom, tx, ty };
}

export class FXManager {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.slashes = [];
    this.magic = []; this.flashes = []; warmMagic();
    this.popups = [];
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  shake(intensity, duration) {
    if (intensity >= this.shakeIntensity || this.shakeTime <= 0) {
      this.shakeIntensity = intensity;
      this.shakeTime = duration;
    }
  }

  addPopup(x, y, text, color = "#ffd166", size = 18) {
    this.popups.push({ x, y, text, color, size, vy: -58, life: 0.85, maxLife: 0.85 });
  }

  move(dx, dy) { for (const list of [this.particles, this.rings, this.slashes, this.magic, this.flashes, this.popups]) for (const q of list) { q.x += dx; q.y += dy; } } // the street and the skyscraper count from different corners

  addShockwave(x, y, maxR, color = "#ffb74d") {
    this.rings.push({ x, y, r: 8, maxR, color, life: 0.28, maxLife: 0.28 });
  }

  addMagic(kind, x, y, size, life = 0.42) { this.magic.push({ kind, x, y, size, life, maxLife: life, spin: Math.random() * 6 }); if (this.magic.length > 40) this.magic.shift(); }

  addGunFlash(x, y, angle, size = 1) { this.flashes.push({ x, y, angle, size, life: 0.055 }); }
  addShell(x, y, dir) { this.particles.push({ x, y, vx: -dir * (70 + Math.random() * 90), vy: -190 - Math.random() * 90, size: 5, color: "#d9a441", gravity: 1000, bounceGround: true, rot: 0, vrot: 14, life: 0.9, maxLife: 0.9, shape: "rect" }); }

  addPunchArc(x, y, facing) {
    this.slashes.push({ x, y, facing, life: 0.16, maxLife: 0.16 });
  }

  burstDust(x, y, count = 8, color = "#cfc5b8") {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 160,
        vy: -30 - Math.random() * 110,
        size: 3 + Math.random() * 5,
        color,
        gravity: 220,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        shape: "circle"
      });
    }
  }

  burstFeathers(x, y, count = 8, palette = ["#f5f7fa", "#ffd166"]) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 150;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 5 + Math.random() * 4,
        color: i % 3 === 0 ? palette[1] : palette[0],
        gravity: 120,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 10,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        shape: "feather"
      });
    }
  }

  burstSparks(x, y, count = 12, color = "#ffb74d") {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 280;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 2.5 + Math.random() * 3.5,
        color: i % 3 === 0 ? "#ffffff" : color,
        gravity: 680,
        life: 0.22 + Math.random() * 0.24,
        maxLife: 0.46,
        shape: "spark"
      });
    }
  }

  addBrokenArmorDebris(x, y, dir = 1, armorDef = null) {
    // Dramatic tumbling broken Kevlar / Titanium chest plate chunks that bounce off the street!
    const col = (armorDef && armorDef.color) || "#366596";
    const trim = (armorDef && armorDef.trim) || "#ffd166";
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: dir * (110 + Math.random() * 180) + (Math.random() - 0.5) * 120,
        vy: -190 - Math.random() * 220,
        size: i < 2 ? 15 : 8 + Math.random() * 5,
        color: i % 2 === 0 ? col : trim,
        gravity: 1100,
        bounceGround: true,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 16,
        life: 1.45 + Math.random() * 0.4,
        maxLife: 1.85,
        shape: "rect"
      });
    }
  }

  burstDebris(x, y, count = 16, palette = ["#5d6875", "#ff9f2e", "#2b323b", "#ff5436"]) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 110 + Math.random() * 320;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 140,
        size: 4 + Math.random() * 7,
        color: palette[i % palette.length],
        gravity: 950,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 14,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        shape: "rect"
      });
    }
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.bounceGround && p.y >= GROUND_Y - 4) {
        p.y = GROUND_Y - 4;
        p.vy = -Math.abs(p.vy) * 0.42;
        p.vx *= 0.68;
        p.vrot *= 0.6;
      }
      if (p.rot !== undefined) p.rot += p.vrot * dt;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.r = 8 + (r.maxR - 8) * (1 - Math.pow(1 - prog, 2));
    }

    for (const f of this.flashes) f.life -= dt; this.flashes = this.flashes.filter((f) => f.life > 0);
    for (const m of this.magic) m.life -= dt;
    this.magic = this.magic.filter((m) => m.life > 0);
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }

  }
}

// Seamless 1.0x Close-Up Urban Street Boulevard (ZERO wide desert long shots, ZERO squished images!)
// Every building tile is rendered at natural 1280x720 scale and overlaps its neighbor by 240px (stride 1040px)
// with a smooth cosine S-curve alpha cross-fade so walls, sidewalks, asphalt, and sky meld into one unbroken street!
export const STREET_TILE_W = 1280;
export const STREET_OVERLAP = 240;
export const STREET_TILE_STEP = STREET_TILE_W - STREET_OVERLAP; // 1040px

// 100% close-up urban building sequences across all 5 levels (no burgers/radio/cemetery long shots!)
// Enterable buildings sit at dedicated indices so every door trigger locks onto the REAL doorway in the photo:
//   Level 1 (city):        idx 1 coffee (Rusty Tap), idx 2 supply (Metro Supply), idx 4 hospital (Clinic), idx 9 repair (Garage)
//   Level 2 (subway):      idx 1 supermarket (Grand Bazaar), idx 7 warehouse (Subway Armory)
//   Level 3 (docks):       idx 1 coffee (Dockside Rusty Tap), idx 7 repair (Harbor Scrap & Repair)
//   Level 4 (factory):     idx 1 warehouse (Foundry Safehouse), idx 7 hospital (Foundry Clinic)
//   Level 5 (skyfortress): idx 1 warehouse (Airship Armory), idx 7 supermarket (Stowaway Bazaar)
const THEME_LANDMARK_SEQUENCES = {
  city: [
    "cinema", "coffee", "supply", "tech", "hospital", "supermarket", "school",
    "stadium", "warehouse", "repair", "retirement", "factory", "tech",
    "supermarket", "cinema", "stadium", "factory"
  ],
  subway: [
    "tech", "supermarket", "cinema", "warehouse", "hospital", "factory", "stadium",
    "warehouse", "school", "tech", "supermarket", "factory", "stadium", "warehouse"
  ],
  docks: [
    "warehouse", "coffee", "factory", "tech", "supermarket", "warehouse", "stadium",
    "repair", "cinema", "factory", "warehouse", "school", "stadium", "factory"
  ],
  factory: [
    "factory", "warehouse", "repair", "factory", "tech", "warehouse", "stadium",
    "hospital", "factory", "repair", "warehouse", "factory", "stadium", "warehouse"
  ],
  skyfortress: [
    "stadium", "warehouse", "factory", "tech", "cinema", "factory", "stadium",
    "supermarket", "warehouse", "factory", "tech", "cinema", "stadium", "factory"
  ]
};

// Seamless 4-Strip People-Sized HD Stitched City Panorama (2880x720 per strip, 270px S-curve cross-dissolve -> 2610px stride!)
export const PANO_STRIP_W = 2880;
export const PANO_OVERLAP = 270;
export const PANO_STRIP_STEP = PANO_STRIP_W - PANO_OVERLAP; // 2610px (full 4-strip Ellay cycle = 10440px!)

// Seamless 5-Strip Widescreen 3D Chapter Panoramas for Levels 2-5 (1680x720 per strip, 140px S-curve cross-dissolve -> 1540px stride!)
export const THEME_PANO_W = 1680;
export const THEME_PANO_OVERLAP = 140;
export const THEME_PANO_STEP = THEME_PANO_W - THEME_PANO_OVERLAP; // 1540px (full 5-strip cycle = 7700px!)

// The left edge of each painting dissolves over the one before it. Only that edge is copied (not the whole painting):
// the old full-size copies froze the game for a moment the first time you walked into each area, and ate graphics memory.
// The dissolve is kept narrow so the pillar standing on the seam hides all of it.
const SEAM_BLEND = 84;
const _seamEdgeCache = new WeakMap();
function seamEdge(img, stripW, overlap) {
  let c = _seamEdgeCache.get(img);
  if (c) return c;
  const k = img.naturalHeight / 720;
  c = document.createElement("canvas"); c.width = Math.ceil(overlap * k); c.height = img.naturalHeight;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, img.naturalWidth * overlap / stripW, img.naturalHeight, 0, 0, c.width, c.height);
  const mask = g.createLinearGradient(0, 0, c.width, 0), a = 0.5 - SEAM_BLEND / overlap / 2;
  mask.addColorStop(0, "rgba(0,0,0,0)");
  for (let i = 0; i <= 8; i++) mask.addColorStop(a + (1 - 2 * a) * i / 8, `rgba(0,0,0,${(0.5 - 0.5 * Math.cos(Math.PI * i / 8)).toFixed(3)})`);
  g.globalCompositeOperation = "destination-in"; g.fillStyle = mask; g.fillRect(0, 0, c.width, c.height);
  _seamEdgeCache.set(img, c);
  return c;
}

function drawStrip(ctx, img, dx, stripW, overlap) {
  const cut = img.naturalWidth * overlap / stripW;
  ctx.drawImage(seamEdge(img, stripW, overlap), dx, 0, overlap + 1, 720);
  ctx.drawImage(img, cut, 0, img.naturalWidth - cut, img.naturalHeight, dx + overlap, 0, stripW - overlap, 720);
}

// Get every painting of the level ready before you start running, so no area change has to wait for one.
let _warmed = null;
function warmStrips(ctx, imgs, stripW, overlap) {
  if (_warmed === imgs || !imgs.length || Array.from(imgs).some((i) => !i || !i.complete || !i.naturalWidth)) return; // Array.from: some() skips pictures that haven't arrived
  _warmed = imgs;
  for (const img of imgs) { seamEdge(img, stripW, overlap); ctx.drawImage(img, 0, 0, 1, 1); }
}

// Something solid stands on every seam between two paintings: a freeway pillar, brick stack, rock column or old tree,
// with rubble or tires at its foot. One letter per seam, in strip order: C concrete, B brick, R rock, T tree.
const SEAM_COVERS = { city: "CCBC", subway: "RRRCR", docks: "BCTBC", factory: "BCCBC", skyfortress: "TTCBC", park: "TCRRT", citadel: "CCBBC" };
const SEAM_ART = { C: "seam_concrete", B: "seam_brick", R: "seam_rock", T: "seam_trunk" };
const SEAM_TINT = { subway: "rgba(24,84,74,0.30)", docks: "rgba(26,36,84,0.50)", factory: "rgba(150,88,24,0.26)", skyfortress: "rgba(84,40,78,0.22)", park: "rgba(20,30,16,0.36)", citadel: "rgba(48,46,40,0.12)" };
function drawSeamCovers(ctx, theme, step, overlap, camX, W, doors) {
  const plan = SEAM_COVERS[theme] || SEAM_COVERS.city;
  for (let n = Math.max(1, Math.floor((camX - 260) / step)); n * step < camX + W + 260; n++) {
    const cx = n * step + overlap * 0.5, post = tintedArt(SEAM_ART[plan[(n - 1) % plan.length]], SEAM_TINT[theme]), foot = tintedArt(`seam_base${(n % 3) + 1}`, SEAM_TINT[theme]);
    if (post) ctx.drawImage(post, cx - 126, -20, 252, 616);
    if (foot && !(doors || []).some((d) => Math.abs(d.x + d.w * 0.5 - cx) < 230)) {
      ctx.fillStyle = "rgba(0,0,0,0.32)"; ctx.beginPath(); ctx.ellipse(cx, 602, 200, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(foot, cx - 200, 604 - 222, 400, 230);
    }
  }
}

// Real Vision-cutout foreground road vehicles extracted 1:1 from 2880x720 pano_0..3.jpg so heroes, townsfolk (like Ace the Hawk!)
// and enemies walk naturally BEHIND parked trucks, vans, police cruisers & fire engines in the road!
// Exact 2.5D ground-plane depth rule: ONLY vehicles whose tires rest strictly BELOW GROUND_Y (636)
// are drawn in front of street characters! Every vehicle parked further back on/above the curb
// (fire truck y=616, radio car y=565, supply truck y=625, post van y=625, police car y=637, warehouse van y=626)
// stays cleanly BEHIND the player and townsfolk so feet always match true perspective!
const PANO_FG_VEHICLES = [
  // The two old cut-out cars are gone: the street paintings already have those cars, so each one was there twice.
];

function drawPanoramaForegroundVehicles(ctx, assets, cameraX, W, theme) {
  if (theme !== "city") return;
  if (!assets.fgVehicles || !assets.panoStrips || assets.panoStrips.length !== 4) return;
  const cycleW = PANO_STRIP_STEP * 4; // 6960px
  const startCycle = Math.max(0, Math.floor((cameraX - 400) / cycleW));
  const endCycle = Math.ceil((cameraX + W + 400) / cycleW);

  ctx.save();
  for (let c = startCycle; c <= endCycle; c++) {
    const base = c * cycleW;
    for (const v of PANO_FG_VEHICLES) {
      const img = assets.fgVehicles[v.key];
      if (!img) continue;
      const wx = base + v.strip * PANO_STRIP_STEP + v.x;
      if (wx + v.w < cameraX - 80 || wx > cameraX + W + 80) continue;
      ctx.drawImage(img, wx, v.y, v.w, v.h);
    }
  }
  ctx.restore();
}

// v3.0.20: tables, benches, carts, walls and cars painted at the very FRONT of a street (their feet are nearer to us than the
// heroes' feet). Cut out and drawn again over the characters, so everyone walks behind them.
// [strip, x, y, w, h] on the 1680 px strip. The matching tops to stand on are in furniture.js.
const FRONT_PIECES = {
  subway: { sub_3: [3, 360.8, 558.3, 974.2, 161.7] },
  docks: { dock_3: [3, 158.3, 566.7, 1364.2, 153.3] },
  skyfortress: { sky_3: [3, 224.2, 559.2, 1075, 160.8] },
  park: { park_3: [3, 1037.5, 469.2, 252.5, 250.8], park_2: [2, 243.3, 576.7, 1225.8, 143.3] },
  citadel: { citadel_0: [0, 370.8, 610, 940, 110], citadel_2: [2, 158.3, 520, 1364.2, 200] }
};
function drawFrontPieces(ctx, assets, cameraX, W, theme, flipW) {
  const set = FRONT_PIECES[theme];
  if (!set) return; // parked cars stay behind the characters: heroes hop up in front of them
  ctx.save();
  let cam = cameraX;
  if (flipW) { ctx.translate(flipW, 0); ctx.scale(-1, 1); cam = Math.max(0, flipW - (cameraX + W)); }
  const put = (img, strip, count, step, x, y, w, h) => {
    if (!img || (img.complete !== undefined && !img.naturalWidth)) return;
    for (let n = strip; n * step < cam + W + 40; n += count) {
      const wx = n * step + x;
      if (wx + w > cam - 40) ctx.drawImage(img, wx, y, w, h);
    }
  };
  for (const [name, [strip, x, y, w, h]] of Object.entries(set)) put(doorArt(`fg_${name}`), strip, 5, THEME_PANO_STEP, x, y, w, h);
  ctx.restore();
}

const _featheredExteriorCache = new WeakMap();

function getFeatheredExterior(img) {
  if (!img || !img.width) return img;
  let cached = _featheredExteriorCache.get(img);
  if (cached) return cached;

  const c = document.createElement("canvas");
  c.width = STREET_TILE_W;
  c.height = 720;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, STREET_TILE_W, 720);

  // Smooth cosine S-curve alpha feather across the left STREET_OVERLAP (240px)
  // Composited over the preceding opaque tile, total opacity stays 100% everywhere (no dark dip or seam!)
  const maskGrad = g.createLinearGradient(0, 0, STREET_TILE_W, 0);
  const blendFrac = STREET_OVERLAP / STREET_TILE_W;
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
    maskGrad.addColorStop(t * blendFrac, `rgba(0,0,0,${ease.toFixed(4)})`);
  }
  maskGrad.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = maskGrad;
  g.fillRect(0, 0, STREET_TILE_W, 720);

  _featheredExteriorCache.set(img, c);
  return c;
}

// Close-up blast-sheared ruined skyscrapers looming right behind the street!
const NEAR_RUINS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: i * 245,
  w: 145 + ((i * 67) % 105),
  h: 250 + ((i * 113) % 240),
  blastLeft: i % 2 === 0,
  craterNotch: 0.35 + ((i * 19) % 30) / 100,
  tilt: i % 4 === 1 ? 0.045 : i % 4 === 3 ? -0.04 : 0,
  onFire: i % 2 === 0,
  antenna: i % 3 === 0,
  neon: i % 4 === 1 ? ["FALLOUT", "RAD ZONE", "EVACUATE", "GROUND 0"][i % 4] : null
}));

export function renderGame(ctx, state) {
  const { assets, cameraX, cameraZoom = 1, hallFade = 0, time, level, player, player2 = null, player3 = null, player4 = null, enemies, miniBoss, boss, projectiles, shockwaves, bombs, firePools, fx, arenaLocked, miniBossLocked, mouseGuide, nearDoor, nearSafe, nearBridge = null, doorWalk, bridgeWalk = null, activeQuip, rescueAlly, squadRelief = [], bossDefeats = [], showSpeechBubbles = true } = state;
  const W = 1280;
  const H = 720;

  // Always reset transform at frame start using HiDPI backing scale (e.g. 2.0x = 2560x1440 QHD for 50" 4K TVs!)
  const cs = (ctx.canvas && ctx.canvas.width > 0) ? (ctx.canvas.width / W) : 1;
  ctx.setTransform(cs, 0, 0, cs, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();

  // Mobile Close-Up Camera Zoom (tracks hero BOTH horizontally & vertically on streets, ladders, and rooftops!)
  let activeZoomT = { zoom: 1, tx: 0, ty: 0 };
  if (cameraZoom > 1.01 && player) {
    const zt = computeCameraZoomTransform(cameraZoom, player.footX - cameraX, W, H, player.footY - 96);
    activeZoomT = zt;
    ctx.translate(zt.tx, zt.ty);
    ctx.scale(zt.zoom, zt.zoom);
  }

  // Camera screen shake
  if (fx.shakeTime > 0) {
    const mag = fx.shakeIntensity * (fx.shakeTime / 0.3);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  const theme = (level && level.meta && level.meta.theme) || "city";

  const isHallway = Boolean(level && level.isHallway);
  const themePanos = (!isHallway && theme !== "city" && assets.themePanos && assets.themePanos[theme]) || null;
  const hasThemePano = Boolean(themePanos && themePanos.some((img) => img && img.complete && img.naturalWidth > 0));
  const hasPanoStrips = !isHallway && (hasThemePano || Boolean(assets.panoStrips && assets.panoStrips.length === 4));
  const usePhotoGround = !isHallway && (hasPanoStrips || Boolean(assets.exteriors && assets.exteriors.cinema));

  // 1. Base Sky / Fallback Backdrop (or Multi-Floor Side-Scrolling Infested Hallway!)
  if (isHallway) {
    ctx.fillStyle = (level.palette && level.palette.wallBot) || "#181512";
    ctx.fillRect(0, 0, W, H);
  } else if (usePhotoGround) {
    const baseSky = ctx.createLinearGradient(0, 0, 0, H);
    baseSky.addColorStop(0, "#cbc6bc");
    baseSky.addColorStop(0.55, "#7d776e");
    baseSky.addColorStop(1, "#4a4640");
    ctx.fillStyle = baseSky;
    ctx.fillRect(0, 0, W, H);
  } else if (theme === "city") {
    if (assets.bgCity) {
      const bgW = W * 1.15;
      const bgH = H * 1.15;
      const tileIndex = Math.floor((cameraX * 0.16) / bgW);
      const offset = (cameraX * 0.16) % bgW;
      for (let t = -1; t <= 2; t++) {
        const idx = tileIndex + t;
        const drawX = t * bgW - offset;
        ctx.save();
        if (Math.abs(idx) % 2 === 1) {
          ctx.translate(drawX + bgW, -70);
          ctx.scale(-1, 1);
          ctx.drawImage(assets.bgCity, 0, 0, bgW, bgH);
        } else {
          ctx.drawImage(assets.bgCity, drawX, -70, bgW, bgH);
        }
        ctx.restore();
      }
      ctx.fillStyle = "rgba(28, 38, 54, 0.42)";
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = "#1c2636";
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    drawThemedChapterBackdrop(ctx, theme, cameraX, time, W, H);
  }

  // === WORLD SPACE (1.0x — CITY BUILDINGS, DOORS, CARS & CHARACTERS ALL LOCKED TOGETHER!) ===
  ctx.save();
  ctx.translate(-cameraX, 0);
  // Safety net: if any drawing routine leaves the canvas in the wrong place, the next group of things still lands on screen.
  // (An extra ctx.restore() in the flamethrower pickup used to throw every hero and villain off screen.)
  const worldView = ctx.getTransform();
  const reView = () => { ctx.setTransform(worldView); ctx.globalAlpha = 1; };

  // 2. SEAMLESS 1.0x STITCHED HD CITY PANORAMA BOULEVARD (or Multi-Floor Infested Hallway Corridor!)
  const isOppositeSide = Boolean(level && level.isOppositeSide);
  if (isHallway) {
    if (level.isRaid) drawRaidBack(ctx, level, cameraX, W, time); else drawHallwayInterior(ctx, assets, level, cameraX, time, W, H, nearDoor);
  } else if (usePhotoGround) {
    ctx.save();
    if (isOppositeSide) {
      // Horizontally mirror the district street so players genuinely experience the OPPOSITE sidewalk looking back!
      const oppW = level.worldWidth || 3600;
      ctx.translate(oppW, 0);
      ctx.scale(-1, 1);
    }
    const panoCamX = isOppositeSide ? Math.max(0, (level.worldWidth || 3600) - (cameraX + W)) : cameraX;
    if (hasThemePano) {
      // Dedicated 5-Strip 3D Chapter Panoramas (Levels 2-7!)
      const stripCount = 5;
      const startIdx = Math.max(0, Math.floor((panoCamX - THEME_PANO_OVERLAP - 48) / THEME_PANO_STEP));
      const endIdx = Math.ceil((panoCamX + W + 48) / THEME_PANO_STEP);
      const fallbackImg = themePanos.find((img) => img && img.complete && img.naturalWidth > 0);
      for (let idx = startIdx; idx <= endIdx; idx++) {
        const raw = themePanos[idx % stripCount] || fallbackImg;
        if (!raw || !raw.complete || raw.naturalWidth === 0) continue;
        const dx = idx * THEME_PANO_STEP;
        if (idx === 0) ctx.drawImage(raw, -32, 0, THEME_PANO_W + 32, 720);
        else drawStrip(ctx, raw, dx, THEME_PANO_W, THEME_PANO_OVERLAP);
      }
      warmStrips(ctx, themePanos, THEME_PANO_W, THEME_PANO_OVERLAP);
      drawSeamCovers(ctx, theme, THEME_PANO_STEP, THEME_PANO_OVERLAP, panoCamX, W, level.doors);
    } else if (hasPanoStrips) {
      const panos = assets.panoStrips;
      const startIdx = Math.max(0, Math.floor((panoCamX - PANO_OVERLAP - 48) / PANO_STRIP_STEP));
      const endIdx = Math.ceil((panoCamX + W + 48) / PANO_STRIP_STEP);
      for (let idx = startIdx; idx <= endIdx; idx++) {
        const img = panos[idx % panos.length];
        if (!img) continue;
        const dx = idx * PANO_STRIP_STEP;
        if (idx === 0) ctx.drawImage(img, -32, 0, PANO_STRIP_W + 32, 720);
        else drawStrip(ctx, img, dx, PANO_STRIP_W, PANO_OVERLAP);
      }
      warmStrips(ctx, panos, PANO_STRIP_W, PANO_OVERLAP);
      drawSeamCovers(ctx, "city", PANO_STRIP_STEP, PANO_OVERLAP, panoCamX, W, level.doors);
    } else {
      const seq = THEME_LANDMARK_SEQUENCES[theme] || THEME_LANDMARK_SEQUENCES.city;
      const startIdx = Math.max(0, Math.floor((panoCamX - STREET_OVERLAP - 48) / STREET_TILE_STEP));
      const endIdx = Math.ceil((panoCamX + W + 48) / STREET_TILE_STEP);

      for (let idx = startIdx; idx <= endIdx; idx++) {
        const key = seq[idx % seq.length];
        const img = assets.exteriors[key];
        if (!img) continue;
        const dx = idx * STREET_TILE_STEP;
        if (idx === 0) {
          ctx.drawImage(img, -32, 0, STREET_TILE_W + 32, 720);
        } else {
          const feathered = getFeatheredExterior(img);
          ctx.drawImage(feathered, dx, 0, STREET_TILE_W, 720);
        }
      }
    }
    ctx.restore();

    if (isOppositeSide) {
      // Warm amber cross-street sunset glaze + stenciled reverse street arrows!
      ctx.save();
      ctx.fillStyle = "rgba(32, 18, 8, 0.14)";
      ctx.fillRect(cameraX - 40, 0, W + 80, H);
      ctx.fillStyle = "rgba(255, 209, 102, 0.34)";
      ctx.font = "900 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      for (let ax = 600; ax < (level.worldWidth || 3600) - 400; ax += 640) {
        ctx.fillText("◀  OPPOSITE SIDE • PUSH LEFT  ◀", ax, GROUND_Y + 34);
      }
      ctx.restore();
    }

    // Continuous overhead drooping street powerlines on outdoor city / docks streets (skip inside underground caves & airship decks!)
    if (theme === "city" || theme === "docks") {
      const wireSpan = 520;
      const firstWire = Math.floor((cameraX - wireSpan) / wireSpan) * wireSpan;
      ctx.save();
      ctx.lineCap = "round";
      for (let wx = firstWire; wx < cameraX + W + wireSpan; wx += wireSpan) {
        ctx.strokeStyle = theme === "docks" ? "rgba(18, 28, 42, 0.36)" : "rgba(28, 26, 24, 0.44)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(wx, 34);
        ctx.quadraticCurveTo(wx + wireSpan * 0.5, 92, wx + wireSpan, 34);
        ctx.stroke();

        ctx.strokeStyle = theme === "docks" ? "rgba(24, 38, 56, 0.24)" : "rgba(38, 35, 32, 0.30)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(wx, 48);
        ctx.quadraticCurveTo(wx + wireSpan * 0.5, 114, wx + wireSpan, 48);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle unified atmospheric haze at top sky & lower street curb (only for bright sunlit Level 1 city!)
    if (theme === "city") {
      const skyUnify = ctx.createLinearGradient(0, 0, 0, 145);
      skyUnify.addColorStop(0, "rgba(205, 198, 186, 0.14)");
      skyUnify.addColorStop(1, "rgba(205, 198, 186, 0)");
      ctx.fillStyle = skyUnify;
      ctx.fillRect(cameraX - 40, 0, W + 80, 145);

      const streetUnify = ctx.createLinearGradient(0, GROUND_Y - 12, 0, 720);
      streetUnify.addColorStop(0, "rgba(74, 68, 60, 0)");
      streetUnify.addColorStop(1, "rgba(56, 52, 46, 0.16)");
      ctx.fillStyle = streetUnify;
      ctx.fillRect(cameraX - 40, GROUND_Y - 12, W + 80, 720 - GROUND_Y + 12);
    }

    // Per-level live weather & environmental atmosphere right over the custom 3D panoramas!
    if (theme === "subway") {
      // Glowing subterranean emerald/cyan water mist along lower tunnels + drifting glowing spores
      const subMist = ctx.createLinearGradient(0, GROUND_Y - 56, 0, 720);
      subMist.addColorStop(0, "rgba(35, 235, 170, 0)");
      subMist.addColorStop(0.55, "rgba(28, 200, 148, 0.12)");
      subMist.addColorStop(1, "rgba(8, 32, 26, 0.24)");
      ctx.fillStyle = subMist;
      ctx.fillRect(cameraX - 40, GROUND_Y - 56, W + 80, 720 - (GROUND_Y - 56));
      drawDust(ctx, cameraX, W, time, "130,255,215", 40);
    } else if (theme === "docks") {
      // Crisp live midnight storm rain streaks + cool harbor mist along pier edge
      const pierMist = ctx.createLinearGradient(0, GROUND_Y - 40, 0, 720);
      pierMist.addColorStop(0, "rgba(60, 120, 195, 0)");
      pierMist.addColorStop(1, "rgba(18, 42, 76, 0.22)");
      ctx.fillStyle = pierMist;
      ctx.fillRect(cameraX - 40, GROUND_Y - 40, W + 80, 720 - (GROUND_Y - 40));

      ctx.strokeStyle = "rgba(185, 225, 255, 0.34)";
      ctx.lineWidth = 1.4;
      for (let r = 0; r < (state.bare ? 0 : 68); r++) {
        const rx = cameraX + (((r * 89 - time * 290) % W + W) % W);
        const ry = ((r * 53 + time * 680) % 720 + 720) % 720;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 28);
        ctx.stroke();
      }
    } else if (theme === "factory") {
      // Pulsing molten orange forge underglow + drifting hot sparks & furnace steam
      const forgePulse = 0.08 + Math.sin(time * 4.5) * 0.03;
      const forgeGlow = ctx.createLinearGradient(0, GROUND_Y - 70, 0, 720);
      forgeGlow.addColorStop(0, "rgba(255, 130, 30, 0)");
      forgeGlow.addColorStop(0.65, `rgba(255, 118, 24, ${forgePulse.toFixed(3)})`);
      forgeGlow.addColorStop(1, "rgba(85, 24, 6, 0.22)");
      ctx.fillStyle = forgeGlow;
      ctx.fillRect(cameraX - 40, GROUND_Y - 70, W + 80, 720 - (GROUND_Y - 70));
      ctx.fillStyle = "rgba(255, 196, 82, 0.55)";
      for (let sp = 0; sp < 26; sp++) {
        const sx = cameraX + (((sp * 113 + Math.sin(time * 2.2 + sp) * 24) % W + W) % W);
        const sy = 650 - (((sp * 59 + time * (42 + (sp % 4) * 14)) % 560 + 560) % 560);
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + (sp % 3) * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === "skyfortress") {
      // Storm clouds rushing by. No lightning: a full-screen flash every few seconds hurt the eyes.
      ctx.fillStyle = "rgba(220, 170, 235, 0.08)";
      for (let cl = 0; cl < 7; cl++) {
        const cx = cameraX + (((cl * 260 - time * (95 + (cl % 3) * 28)) % (W + 420) + (W + 420)) % (W + 420)) - 210;
        const cy = 62 + (cl % 3) * 46;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 175, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle contrast tint on upper walls so sprites, bullets & HUD pop cleanly while keeping the real street crystal-clear!
    const contrastWash = ctx.createLinearGradient(0, 60, 0, GROUND_Y);
    contrastWash.addColorStop(0, "rgba(10, 14, 20, 0.04)");
    contrastWash.addColorStop(1, "rgba(10, 12, 16, 0.12)");
    ctx.fillStyle = contrastWash;
    ctx.fillRect(cameraX - 40, 0, W + 80, GROUND_Y);
  } else if (theme === "city" && assets.cinematicFields && assets.cinematicFields.length > 0) {
    const fields = assets.cinematicFields;
    const fieldW = 1440;
    const fieldH = 685;
    const drawY = GROUND_Y - fieldH + 92; // Align floorboards flush right onto street curb!
    const startIdx = Math.max(0, Math.floor((cameraX - 100) / fieldW));
    const endIdx = Math.ceil((cameraX + W + 100) / fieldW);

    for (let idx = startIdx; idx <= endIdx; idx++) {
      const fieldCanvas = fields[idx % fields.length];
      const dx = idx * fieldW;
      ctx.drawImage(fieldCanvas, dx, drawY, fieldW + 2, fieldH);

      // Solid brick architectural column seam joining neighboring city blocks cleanly
      if (idx > 0) {
        const seamGrad = ctx.createLinearGradient(dx - 38, 0, dx + 38, 0);
        seamGrad.addColorStop(0, "rgba(12, 10, 12, 0)");
        seamGrad.addColorStop(0.5, "rgba(16, 12, 12, 0.85)");
        seamGrad.addColorStop(1, "rgba(12, 10, 12, 0)");
        ctx.fillStyle = seamGrad;
        ctx.fillRect(dx - 38, drawY, 76, fieldH);
      }
    }

    // Live warm pulsing firelight shimmer across the street-level buildings
    const firePulse = 0.04 + Math.sin(time * 9.5) * 0.018;
    const warmWash = ctx.createLinearGradient(0, 260, 0, GROUND_Y);
    warmWash.addColorStop(0, "rgba(255, 145, 45, 0)");
    warmWash.addColorStop(1, `rgba(255, 138, 42, ${firePulse})`);
    ctx.fillStyle = warmWash;
    ctx.fillRect(cameraX, 260, W, GROUND_Y - 260);
  } else if (theme !== "city") {
    drawThemedWorldMidground(ctx, theme, cameraX, time, W, assets);
  }

  const bare = Boolean(state.bare); // a picture of the empty street, for the skyscraper climb to look down on
  if (!isHallway && level.deadEnd && Math.abs(level.deadEnd.x - cameraX - W / 2) < W + 400) drawTowerFoot(ctx, level, GROUND_Y, cs);
  if (!isHallway && !bare) drawStormSky(ctx, cameraX, W, time);

  // 3. Enterable Full-Height Street-Front Buildings (skip inside hallway dungeons — drawn by drawHallwayInterior!)
  if (!isHallway && level.doors) {
    for (const door of level.doors) {
      if (door.x + door.w < cameraX - 240 || door.x > cameraX + W + 240) continue;
      drawEnterableBuilding(ctx, assets, door, nearDoor === door, time);
    }
  }

  if (level.story && !isHallway && !bare) level.story.drawBack(ctx, cameraX, W, time); // billboards, the water stand, the truck
  // 3b. Background Props (fire barrels, signs, tilted lamps)
  for (const prop of level.props) {
    if (prop.x < cameraX - 200 || prop.x > cameraX + W + 200) continue;
    drawProp(ctx, prop, time);
  }

  // 4. Platforms, Streets, Collapsed Overpasses & Wrecked Cars
  for (const p of level.platforms) {
    if (p.x + p.w < cameraX - 120 || p.x > cameraX + W + 120) continue;
    // On real photo streets or hallways, let the painted corridor floor / photo asphalt BE the walkable surface!
    if ((usePhotoGround || isHallway) && (p.type === "street" || p.type === "awning")) continue;
    drawPlatform(ctx, p, time);
  }

  // 4a. Parked cars sit BEHIND the characters now, so heroes hop up in front of them onto the hood and roof.
  if (hasPanoStrips) drawPanoramaForegroundVehicles(ctx, assets, cameraX, W, theme);

  // 4b. Climbable Industrial Steel Ladders
  if (level.ladders) {
    for (const l of level.ladders) {
      if (l.x + l.w < cameraX - 60 || l.x > cameraX + W + 60) continue;
      drawLadder(ctx, l);
    }
  }

  // 5. Checkpoints
  for (const cp of level.checkpoints) {
    if (cp.x < cameraX - 120 || cp.x > cameraX + W + 120) continue;
    drawCheckpoint(ctx, cp, time);
  }

  // 6. Ruptured Fire Vent Hazards
  for (const hz of level.hazards) {
    if (hz.x < cameraX - 120 || hz.x > cameraX + W + 120) continue;
    drawFireHazard(ctx, hz, time);
  }

  if (level.grids) { if (!level.isRaid) for (const g of level.grids) g.drawBack(ctx, cameraX, W); reView(); }
  if (hasThemePano) { drawInside(ctx, level, bare ? [] : [player, player2, player3, player4], themePanos, cameraX, W, time, (h) => drawPlayer(ctx, assets, h, time), assets.items || {}); reView(); }
  if (level.deadEnd && Math.abs(level.deadEnd.x - cameraX - W / 2) < W + 400) drawDeadEnd(ctx, level, GROUND_Y, time);
  // 7. Destructible Crates & Explosive Fuel Barrels!
  for (const c of level.crates) {
    if (c.broken) continue;
    if (c.x + c.w < cameraX - 80 || c.x > cameraX + W + 80) continue;
    drawCrate(ctx, c);
  }
  if (level.explosiveBarrels) {
    for (const b of level.explosiveBarrels) {
      if (b.exploded) continue;
      if (b.x + b.w < cameraX - 80 || b.x > cameraX + W + 80) continue;
      drawExplosiveBarrel(ctx, assets, b, time);
      if (!level.isRaid || raidLit(level, b.x, b.y)) drawBlastHint(ctx, b, 165 * (player.blastCore ? TUNE.blastCore : 1), enemies, time);
    }
  }
  // 7b. Secret Armored Syndicate Safes (Clickable to Pick Lock!) & Interactive Destructible Street Props
  if (level.safes) {
    for (const sf of level.safes) {
      if (sf.x + sf.w < cameraX - 80 || sf.x > cameraX + W + 80) continue;
      drawSecretSafe(ctx, assets, sf, time, nearSafe === sf);
    }
  }
  if (level.destructibles) {
    for (const prop of level.destructibles) {
      if (prop.x + prop.w < cameraX - 110 || prop.x > cameraX + W + 110) continue;
      drawDestructibleProp(ctx, assets, prop, time);
      if (prop.kind === "gaspump" && !prop.broken) drawBlastHint(ctx, prop, 195 * (player.blastCore ? TUNE.blastCore : 1), enemies, time);
    }
  }

  // 8. Pickups (Energy Cells & Medkits)
  for (const pk of level.pickups) {
    if (pk.collected) continue;
    if (pk.x < cameraX - 60 || pk.x > cameraX + W + 60) continue;
    drawPickup(ctx, pk, time, assets);
    reView();
  }

  if (bare) { ctx.restore(); return; }
  // 8b. Friendly Outdoor Incidental Townsfolk strolling along safe building sidewalks!
  if (level.townsfolk && level.townsfolk.length > 0) {
    for (const folk of level.townsfolk) {
      if (folk.x < cameraX - 180 || folk.x > cameraX + W + 180) continue;
      drawOutdoorTownsfolk(ctx, assets, folk, time);
    }
  }

  reView();
  if (level.isRaid) { drawRaidPeople(ctx, level, time); reView(); }
  drawFreed(ctx, assets, time);
  drawBeastDowns(ctx, cameraX, W, time);
  // 9. Enemies
  for (const en of enemies) {
    if (en.dead) continue;
    if (en.x + en.w < cameraX - 180 || en.x > cameraX + W + 180) continue;
    if (en.beast) { drawBeast(ctx, en, time); drawBubbled(ctx, en, time); continue; }
    drawEnemy(ctx, assets, en, time); drawBubbled(ctx, en, time);
  }

  reView();
  if (level.isRaid) { drawRaidDark(ctx, level); reView(); }
  if (level.grids) { for (const g of level.grids) g.draw(ctx, cameraX, W, time); reView(); }
  // 10a. Mid-Level Mini-Boss (Ratini in Armored Scrap-Mech & Chapter Mid-Bosses!)
  if (miniBoss && !miniBoss.dead && miniBoss.active && miniBoss.x < cameraX + W + 280) {
    ctx.save();
    if (miniBoss.glueTimer > 0) {
      ctx.translate(Math.sin(time * 34) * 5, 0);
    }
    drawMiniBoss(ctx, assets, miniBoss, time);
    ctx.restore();
    if (miniBoss.glueTimer > 0) {
      drawGlueOverlay(ctx, miniBoss, time, true);
    }
  }

  // 10b. Final Boss (Mecha-Caliban MK-IV & Chapter Warlords!)
  if (boss && !boss.dead && boss.x < cameraX + W + 280) {
    ctx.save();
    if (boss.glueTimer > 0) {
      ctx.translate(Math.sin(time * 34) * 5, 0);
    }
    drawBoss(ctx, assets, boss, time);
    ctx.restore();
    if (boss.glueTimer > 0) {
      drawGlueOverlay(ctx, boss, time, true);
    }
  }

  // 10c. Cinematic Boss Defeat Sequences (Ratini mech-shatter & flee, Wasp sky-spiral, Heavy boss crash-falls!)
  if (bossDefeats && bossDefeats.length > 0) {
    for (const seq of bossDefeats) {
      drawBossDefeatSequence(ctx, assets, seq, time);
    }
  }

  reView();
  // 10d. Full 3-Teammate Squad Relief Drop-In during tough Final Boss fights!
  if (squadRelief && squadRelief.length > 0) {
    for (const mate of squadRelief) {
      drawSquadReliefAlly(ctx, assets, mate, time);
    }
  }

  // 11. Arena Laser Barriers (Dynamic per-chapter Horde Rush, Mini-Boss & Final Boss arenas!)
  const hA = level.hordeArena;
  const mbA = level.miniBossArena || { left: MINIBOSS_ARENA_LEFT, right: MINIBOSS_ARENA_RIGHT };
  const bA = level.bossArena || { left: ARENA_LEFT, right: ARENA_RIGHT };
  if (state.horde && state.horde.active && hA) {
    drawArenaBarrier(ctx, hA.left + 6, time);
    drawArenaBarrier(ctx, hA.right - 6, time);
  }
  if (miniBossLocked) {
    drawArenaBarrier(ctx, mbA.left + 6, time);
    drawArenaBarrier(ctx, mbA.right - 6, time);
  }
  if (arenaLocked) {
    drawArenaBarrier(ctx, bA.left + 6, time);
    drawArenaBarrier(ctx, bA.right - 6, time);
  }

  reView();
  // 12. Boss Ground Shockwaves
  for (const sw of shockwaves) {
    if (sw.hidden) continue; // the blast is drawn by its own boss
    drawGroundShockwave(ctx, sw, time);
  }

  // 12b. Blazing Napalm Fire Pools roaring on the street!
  if (firePools && firePools.length > 0) {
    for (const fp of firePools) {
      drawFirePool(ctx, fp, time);
    }
  }

  reView();
  // 13. Player Afterimages + Hero Sprite(s) (1P or 2P Local Co-Op!) + Rescue Ally Cameo!
  if (level.rival) level.rival.draw(ctx);
  if (rescueAlly) {
    drawRescueAlly(ctx, assets, rescueAlly, time);
  }
  const drawCoopTag = (hero, label, color, reviveTimer = 0) => {
    ctx.save();
    const tx = hero.footX;
    const ty = hero.footY - ({ petra: 104, socrates: 112, betto: 154 }[hero.characterId] || 146);
    ctx.fillStyle = "rgba(8, 12, 18, 0.88)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    const text = reviveTimer > 0 ? `${label} REVIVING ${Math.ceil(reviveTimer)}s` : label;
    ctx.font = "900 10.5px 'JetBrains Mono', monospace";
    const tw = ctx.measureText(text).width + 14;
    ctx.beginPath();
    ctx.roundRect(tx - tw * 0.5, ty - 16, tw, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, tx, ty - 7);
    ctx.beginPath();
    ctx.moveTo(tx - 5, ty + 2);
    ctx.lineTo(tx + 5, ty + 2);
    ctx.lineTo(tx, ty + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawCoopReviveCircle = (hero, tag, color) => {
    if (!hero || !(hero.coopReviveTimer > 0)) return;
    const prog = Math.max(0, Math.min(1, hero.coopReviveProgress || 0));
    const pulse = 0.72 + Math.sin(time * 9) * 0.22;
    const rx = hero.footX;
    const ry = hero.footY || (hero.y + hero.h);
    ctx.save();
    // Pulsing ground rescue zone ring (radius 96px)
    ctx.strokeStyle = prog > 0.02 ? "#53eb8e" : color;
    ctx.lineWidth = prog > 0.02 ? 4 : 2.5;
    ctx.globalAlpha = 0.85 * pulse;
    ctx.beginPath();
    ctx.ellipse(rx, ry - 4, 92, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = prog > 0.02 ? "rgba(83, 235, 142, 0.16)" : "rgba(255, 107, 107, 0.12)";
    ctx.fill();

    // Circular progress ring right above the downed partner!
    const cy = hero.y - 38;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(10, 14, 22, 0.88)";
    ctx.beginPath();
    ctx.arc(rx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(rx, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
    if (prog > 0.01) {
      ctx.strokeStyle = "#53eb8e";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(rx, cy, 18, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = prog > 0.02 ? "#6ef5a7" : "#ffd166";
    ctx.font = "900 11px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(prog > 0.02 ? `${Math.round(prog * 100)}%` : `${Math.ceil(hero.coopReviveTimer)}s`, rx, cy + 0.5);
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.fillText(prog > 0.02 ? `✚ REVIVING ${tag}!` : `✚ STAND NEAR ${tag} TO REVIVE`, rx, cy - 30);
    ctx.restore();
  };

  for (const [mate, tag, color] of [[player4, "P4", "#ff9bdc"], [player3, "P3", "#7df09a"], [player2, "P2", "#ffd166"]]) {
    if (!mate || mate.deep) continue;
    if (mate.coopReviveTimer > 0) {
      drawCoopReviveCircle(mate, tag, color);
      ctx.save();
      ctx.globalAlpha = 0.42 + Math.sin(time * 9) * 0.14;
      placed(ctx, mate, () => drawPlayer(ctx, assets, mate, time));
      ctx.restore();
    } else {
      placed(ctx, mate, () => drawPlayer(ctx, assets, mate, time));
      drawCoopTag(mate, tag, color, 0);
    }
  }

  if (doorWalk) {
    drawPlayerWalkingIntoDoor(ctx, assets, player, doorWalk, time);
  } else if (!player.deep) {
    if (player.coopReviveTimer > 0) {
      drawCoopReviveCircle(player, "P1", "#5ceeff");
      ctx.save();
      ctx.globalAlpha = 0.42 + Math.sin(time * 9) * 0.14;
      placed(ctx, player, () => drawPlayer(ctx, assets, player, time));
      ctx.restore();
    } else {
      placed(ctx, player, () => drawPlayer(ctx, assets, player, time));
      if (player2) {
        drawCoopTag(player, "P1", "#5ceeff", 0);
      }
    }
  }


  if (!isHallway) drawFrontPieces(ctx, assets, cameraX, W, theme, isOppositeSide ? level.worldWidth || 3600 : 0);
  if (!isHallway) drawStormRain(ctx, cameraX, W, time);
  if (showSpeechBubbles && activeQuip && activeQuip.text) {
    // Compute visible top Y in world coordinates so speech bubbles ALWAYS hover above the hero's head even at 1.92x phone zoom!
    const visTopY = activeZoomT.zoom > 1.01 ? (-activeZoomT.ty / activeZoomT.zoom) + 54 : 70;
    const vl = cameraX - activeZoomT.tx / activeZoomT.zoom; drawHeroSpeechBubble(ctx, player, activeQuip, visTopY, vl, vl + W / activeZoomT.zoom);
  }

  reView();
  // 14. Projectiles & Spinning Thrown Bombs!
  for (const pr of projectiles) {
    if (pr.zo) { ctx.save(); ctx.translate(0, -pr.zo); drawProjectile(ctx, assets, pr, time); ctx.restore(); } else drawProjectile(ctx, assets, pr, time);
  }
  if (bombs && bombs.length > 0) {
    for (const b of bombs) {
      drawThrownBomb(ctx, assets, b, time);
    }
  }

  // 14b. Warnings before attacks, and openings after big boss moves
  const viewL = cameraX - activeZoomT.tx / activeZoomT.zoom;
  drawEnemyWarnings(ctx, enemies, time, viewL, viewL + W / activeZoomT.zoom);
  drawBossWarnings(ctx, miniBoss, time);
  drawBossWarnings(ctx, boss, time);

  // 15. Punch Arc Slashes, Shockwave Rings, World Particles & Popups
  drawWorldFX(ctx, fx);

  ctx.restore(); // End world space

  // 16. Ambient Screen-Space Embers & Ash

  // 17. Rich Foreground Parallax Overlays panning right in FRONT of the player!
  // Suppressed inside hallways and during boss locks!
  if (!isHallway) {
    drawForegroundPass(ctx, cameraX, time, W, H, Boolean(miniBossLocked || arenaLocked));
  }

  // 18. Crisp PC/Mac 360° Mouse Tactical Aim Crosshair & Sightline (hidden automatically on Controller/Touch!)
  if (mouseGuide && mouseGuide.active) {
    drawMouseGuide(ctx, mouseGuide, player.footX - cameraX, (player.footY - (player.characterId === "petra" ? 48 : 60)), activeZoomT);
  }

  ctx.restore();

  if (level.isRaid) drawRaidHud(ctx, level, W);
  // 19. Crisp black fade-cut overlay when climbing stairwell floors or entering/exiting infested hallways!
  if (hallFade > 0.01) {
    ctx.setTransform(cs, 0, 0, cs, 0, 0);
    ctx.fillStyle = `rgba(6, 8, 12, ${Math.min(1, hallFade).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawMouseGuide(ctx, mg, heroScreenX, heroScreenY = 500, zoomT = null) {
  const z = (zoomT && zoomT.zoom) || 1;
  const tx = (zoomT && zoomT.tx) || 0;
  const ty = (zoomT && zoomT.ty) || 0;
  const hx = heroScreenX * z + tx;
  const hy = heroScreenY * z + ty;
  const cx = mg.screenX !== undefined ? mg.screenX : mg.x;
  const cy = mg.screenY !== undefined ? mg.screenY : mg.y;

  ctx.save();
  // Faint tactical dotted laser line from hero to cursor
  const lg = ctx.createLinearGradient(hx, hy, cx, cy);
  lg.addColorStop(0, "rgba(92, 238, 255, 0.08)");
  lg.addColorStop(1, mg.shooting ? "rgba(255, 209, 102, 0.55)" : "rgba(92, 238, 255, 0.38)");
  ctx.strokeStyle = lg;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp precision twin-ring shooter reticle
  ctx.translate(cx, cy);
  const col = mg.shooting ? "#ffd166" : "#5ceeff";
  const r = mg.shooting ? 15 : 13;
  ctx.strokeStyle = "rgba(8, 14, 22, 0.78)";
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = col;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Outer precision crosshair ticks
  ctx.beginPath();
  ctx.moveTo(-r - 6, 0); ctx.lineTo(-r + 4, 0);
  ctx.moveTo(r - 4, 0);  ctx.lineTo(r + 6, 0);
  ctx.moveTo(0, -r - 6); ctx.lineTo(0, -r + 4);
  ctx.moveTo(0, r - 4);  ctx.lineTo(0, r + 6);
  ctx.stroke();

  // Center dot
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNuclearSky(ctx, scrollX, time, W, H) {
  ctx.save();
  const cx = W * 0.64 - (scrollX % 420);
  const pulse = 0.92 + Math.sin(time * 2.4) * 0.08;

  // Blazing nuclear detonation horizon aura
  const blastGlow = ctx.createRadialGradient(cx, 370, 24, cx, 330, 440 * pulse);
  blastGlow.addColorStop(0, "rgba(255, 232, 150, 0.58)");
  blastGlow.addColorStop(0.28, "rgba(255, 118, 36, 0.42)");
  blastGlow.addColorStop(0.62, "rgba(184, 34, 24, 0.24)");
  blastGlow.addColorStop(1, "rgba(20, 10, 14, 0)");
  ctx.fillStyle = blastGlow;
  ctx.fillRect(0, 0, W, H);

  // Expanding atmospheric blast shockwave condensation ring
  ctx.strokeStyle = "rgba(255, 206, 155, 0.22)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, 250, 290, 34, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rising glowing ash column / stem
  const stemGrad = ctx.createLinearGradient(cx - 65, 0, cx + 65, 0);
  stemGrad.addColorStop(0, "rgba(44, 24, 24, 0.62)");
  stemGrad.addColorStop(0.5, "rgba(255, 146, 56, 0.52)");
  stemGrad.addColorStop(1, "rgba(38, 22, 24, 0.62)");
  ctx.fillStyle = stemGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 95, 590);
  ctx.quadraticCurveTo(cx - 42, 390, cx - 54, 195);
  ctx.lineTo(cx + 54, 195);
  ctx.quadraticCurveTo(cx + 42, 390, cx + 95, 590);
  ctx.closePath();
  ctx.fill();

  // Billowing Mushroom Cloud Cap
  const capPuffs = [
    { dx: 0, dy: 155, rx: 195, ry: 74, c: "rgba(56, 32, 30, 0.72)" },
    { dx: -115, dy: 176, rx: 105, ry: 52, c: "rgba(48, 28, 28, 0.72)" },
    { dx: 118, dy: 174, rx: 108, ry: 54, c: "rgba(48, 28, 28, 0.72)" },
    { dx: 0, dy: 185, rx: 145, ry: 42, c: "rgba(255, 128, 38, 0.45)" },
    { dx: -45, dy: 158, rx: 88, ry: 40, c: "rgba(255, 178, 86, 0.34)" },
    { dx: 52, dy: 162, rx: 86, ry: 38, c: "rgba(255, 152, 62, 0.34)" }
  ];
  for (const pf of capPuffs) {
    const drift = Math.sin(time * 0.9 + pf.dx * 0.02) * 5;
    ctx.fillStyle = pf.c;
    ctx.beginPath();
    ctx.ellipse(cx + pf.dx + drift, pf.dy, pf.rx, pf.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCloseNuclearRuins(ctx, scrollX, time, W, H) {
  const wrapW = NEAR_RUINS.length * 245;
  ctx.save();
  for (const b of NEAR_RUINS) {
    let sx = ((b.x - scrollX) % wrapW + wrapW) % wrapW - 280;
    if (sx > W + 240) continue;
    const baseY = GROUND_Y + 34;
    const topY = baseY - b.h;

    ctx.save();
    ctx.translate(sx + b.w * 0.5, baseY);
    if (b.tilt) ctx.rotate(b.tilt);
    ctx.translate(-(sx + b.w * 0.5), -baseY);

    // Blast-sheared close skyscraper facade
    const bodyGrad = ctx.createLinearGradient(sx, topY, sx + b.w, baseY);
    bodyGrad.addColorStop(0, "rgba(38, 31, 34, 0.92)");
    bodyGrad.addColorStop(0.55, "rgba(24, 22, 26, 0.94)");
    bodyGrad.addColorStop(1, "rgba(14, 15, 19, 0.96)");
    ctx.fillStyle = bodyGrad;

    ctx.beginPath();
    ctx.moveTo(sx, baseY);
    if (b.blastLeft) {
      // Giant nuclear blast bite taken out of upper-left side!
      ctx.lineTo(sx, topY + 68);
      ctx.lineTo(sx + b.w * 0.22, topY + 52);
      ctx.lineTo(sx + b.w * 0.38, topY + 86);
      ctx.lineTo(sx + b.w * 0.56, topY + 18);
      ctx.lineTo(sx + b.w * 0.78, topY);
      ctx.lineTo(sx + b.w, topY + 28);
    } else {
      ctx.lineTo(sx, topY + 12);
      ctx.lineTo(sx + b.w * 0.3, topY);
      ctx.lineTo(sx + b.w * 0.52, topY + 42);
      ctx.lineTo(sx + b.w * 0.74, topY + 78);
      ctx.lineTo(sx + b.w, topY + 54);
    }
    ctx.lineTo(sx + b.w, baseY);
    ctx.closePath();
    ctx.fill();

    // Hot orange blast-side rim highlight
    ctx.strokeStyle = "rgba(255, 140, 56, 0.32)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Exposed twisted rebar sticking out of the blown-off top!
    ctx.strokeStyle = "rgba(95, 58, 44, 0.9)";
    ctx.lineWidth = 2;
    for (let r = 0; r < 5; r++) {
      const rx = sx + 18 + r * (b.w * 0.18);
      const ry = topY + (r % 2 === 0 ? 34 : 58);
      ctx.beginPath();
      ctx.moveTo(rx, ry + 18);
      ctx.lineTo(rx + (r % 2 === 0 ? -10 : 12), ry - 18);
      ctx.stroke();
    }

    // Realistic weathered concrete slab seams & soot weathering
    ctx.strokeStyle = "rgba(0, 0, 0, 0.32)";
    ctx.lineWidth = 1;
    for (let sx2 = sx + 32; sx2 < sx + b.w - 16; sx2 += 36) {
      ctx.beginPath();
      ctx.moveTo(sx2, topY + 75);
      ctx.lineTo(sx2, baseY);
      ctx.stroke();
    }

    // Blown-out concrete floor slabs, recessed window frames, shattered glass & interior fires!
    let rowIdx = 0;
    for (let wy = topY + 78; wy < baseY - 46; wy += 34, rowIdx++) {
      // Concrete spandrel beam & cracked shadow ledge
      ctx.fillStyle = "rgba(68, 59, 60, 0.72)";
      ctx.fillRect(sx + 5, wy + 19, b.w - 10, 5);
      ctx.fillStyle = "rgba(12, 10, 12, 0.55)";
      ctx.fillRect(sx + 5, wy + 24, b.w - 10, 3);

      let colIdx = 0;
      for (let wx = sx + 14; wx < sx + b.w - 22; wx += 26, colIdx++) {
        // Stable per-building window hash (never changes as camera scrolls!)
        const hash = (b.id * 17 + colIdx * 7 + rowIdx * 13) % 11;
        // Recessed concrete window sill & frame
        ctx.fillStyle = "rgba(54, 48, 52, 0.85)";
        ctx.fillRect(wx - 2, wy - 2, 19, 20);

        if (b.onFire && hash === 0) {
          // Flickering nuclear fire burning inside the ruined room!
          const flk = 0.75 + Math.sin(time * 10 + b.id * 3 + colIdx + rowIdx) * 0.25;
          ctx.fillStyle = `rgba(255, 118, 28, ${0.84 * flk})`;
          ctx.fillRect(wx, wy, 15, 16);
          ctx.fillStyle = `rgba(255, 224, 120, ${0.88 * flk})`;
          ctx.fillRect(wx + 3, wy + 6, 9, 10);
        } else if (hash < 4) {
          // Blown-out sky visible + jagged shattered glass shard in corner
          ctx.fillStyle = "rgba(255, 146, 74, 0.24)";
          ctx.fillRect(wx, wy, 15, 16);
          ctx.fillStyle = "rgba(180, 205, 220, 0.35)";
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 8, wy);
          ctx.lineTo(wx, wy + 9);
          ctx.closePath();
          ctx.fill();
        } else {
          // Dark room interior with subtle diagonal window mullion
          ctx.fillStyle = "rgba(9, 11, 16, 0.9)";
          ctx.fillRect(wx, wy, 15, 16);
          ctx.fillStyle = "rgba(140, 165, 185, 0.16)";
          ctx.fillRect(wx + 1, wy + 1, 13, 3);
        }
      }
    }

    // Tilted warning billboard right on the close ruins
    if (b.neon) {
      const flicker = Math.sin(time * 15 + b.x) > -0.6 ? 0.92 : 0.22;
      ctx.save();
      ctx.globalAlpha = flicker;
      ctx.translate(sx + b.w * 0.5, topY + 112);
      ctx.rotate(b.blastLeft ? -0.09 : 0.08);
      ctx.fillStyle = "rgba(20, 14, 16, 0.92)";
      ctx.fillRect(-52, -15, 104, 28);
      ctx.strokeStyle = "#ff6a2b";
      ctx.lineWidth = 2;
      ctx.strokeRect(-52, -15, 104, 28);
      ctx.fillStyle = "#ffb86c";
      ctx.font = "900 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(b.neon, 0, 4);
      ctx.restore();
    }

    ctx.restore();
  }

  // Eerie glowing toxic crater mist rising along the very bottom chasms
  const mist = ctx.createLinearGradient(0, GROUND_Y + 20, 0, H);
  mist.addColorStop(0, "rgba(110, 215, 70, 0)");
  mist.addColorStop(1, "rgba(110, 215, 70, 0.22)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, GROUND_Y + 20, W, H - GROUND_Y - 20);
  ctx.restore();
}

function drawStreetSinkhole(ctx, x1, x2, time) {
  const w = x2 - x1;
  ctx.save();
  // Deep collapsed nuclear sinkhole abyss cut directly into the photo street
  const chasmGrad = ctx.createLinearGradient(0, GROUND_Y - 4, 0, 720);
  chasmGrad.addColorStop(0, "rgba(8, 10, 14, 0.96)");
  chasmGrad.addColorStop(0.55, "rgba(12, 18, 14, 0.98)");
  chasmGrad.addColorStop(1, "rgba(42, 105, 38, 0.95)");
  ctx.fillStyle = chasmGrad;
  ctx.beginPath();
  ctx.moveTo(x1 + 4, GROUND_Y);
  ctx.lineTo(x2 - 4, GROUND_Y);
  ctx.lineTo(x2 + 12, 725);
  ctx.lineTo(x1 - 12, 725);
  ctx.closePath();
  ctx.fill();

  // Eerie pulsing radioactive green mist rising out of the collapsed chasm
  const pulse = 0.65 + Math.sin(time * 4.5 + x1 * 0.01) * 0.25;
  const mist = ctx.createLinearGradient(0, GROUND_Y + 24, 0, 720);
  mist.addColorStop(0, "rgba(92, 230, 88, 0)");
  mist.addColorStop(1, `rgba(110, 235, 92, ${0.32 * pulse})`);
  ctx.fillStyle = mist;
  ctx.fillRect(x1, GROUND_Y + 24, w, 720 - GROUND_Y);

  // Jagged broken asphalt lip & bent rusty rebar on BOTH sides of the sinkhole!
  ctx.fillStyle = "#3c3b38";
  ctx.strokeStyle = "#121316";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1 - 14, GROUND_Y);
  ctx.lineTo(x1 + 8, GROUND_Y);
  ctx.lineTo(x1 + 2, GROUND_Y + 18);
  ctx.lineTo(x1 + 11, GROUND_Y + 34);
  ctx.lineTo(x1 - 6, GROUND_Y + 54);
  ctx.lineTo(x1 - 14, GROUND_Y + 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2 + 14, GROUND_Y);
  ctx.lineTo(x2 - 8, GROUND_Y);
  ctx.lineTo(x2 - 3, GROUND_Y + 18);
  ctx.lineTo(x2 - 12, GROUND_Y + 34);
  ctx.lineTo(x2 + 6, GROUND_Y + 54);
  ctx.lineTo(x2 + 14, GROUND_Y + 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Caution yellow hazard stripe tips & protruding rusted rebar
  ctx.fillStyle = "#e09f3e";
  ctx.fillRect(x1 - 14, GROUND_Y - 2, 16, 4);
  ctx.fillRect(x2 - 2, GROUND_Y - 2, 16, 4);

  ctx.strokeStyle = "#7d513b";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1 + 2, GROUND_Y + 12); ctx.lineTo(x1 + 20, GROUND_Y + 16);
  ctx.moveTo(x1 + 1, GROUND_Y + 26); ctx.lineTo(x1 + 16, GROUND_Y + 31);
  ctx.moveTo(x2 - 2, GROUND_Y + 12); ctx.lineTo(x2 - 20, GROUND_Y + 15);
  ctx.moveTo(x2 - 1, GROUND_Y + 26); ctx.lineTo(x2 - 16, GROUND_Y + 32);
  ctx.stroke();
  ctx.restore();
}

function drawPlatform(ctx, p, time = 0) {
  ctx.save();
  if (p.type === "street") {
    // Deep asphalt street block with ruined cracked edge
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    g.addColorStop(0, "#3b424d");
    g.addColorStop(0.14, "#252a33");
    g.addColorStop(1, "#12161d");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Top concrete curb highlight
    ctx.fillStyle = "#626d7c";
    ctx.fillRect(p.x, p.y, p.w, 6);
    ctx.fillStyle = "rgba(255, 192, 112, 0.22)";
    ctx.fillRect(p.x, p.y, p.w, 2);

    // Faded yellow road dashes
    ctx.fillStyle = "rgba(235, 184, 62, 0.5)";
    for (let dx = p.x + 28; dx < p.x + p.w - 40; dx += 88) {
      ctx.fillRect(dx, p.y + 20, 42, 5);
    }

    // Sub-surface rubble & exposed rebar along broken sides
    ctx.strokeStyle = "#6f5140";
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(p.x + p.w, p.y + 18 + r * 20);
      ctx.lineTo(p.x + p.w + 18 + r * 5, p.y + 22 + r * 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 20 + r * 20);
      ctx.lineTo(p.x - 16 - r * 4, p.y + 26 + r * 18);
      ctx.stroke();
    }

    // Asphalt cracks
    ctx.strokeStyle = "rgba(10, 12, 16, 0.65)";
    ctx.lineWidth = 2;
    for (let cx = p.x + 90; cx < p.x + p.w - 80; cx += 190) {
      ctx.beginPath();
      ctx.moveTo(cx, p.y + 4);
      ctx.lineTo(cx + 12, p.y + 28);
      ctx.lineTo(cx - 4, p.y + 48);
      ctx.stroke();
    }
  } else if (p.type === "overpass") {
    // Broken elevated concrete highway slab with support shadow & rebar
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(p.x + 6, p.y + p.h, p.w - 12, 8);

    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    g.addColorStop(0, "#6c7580");
    g.addColorStop(0.35, "#464e59");
    g.addColorStop(1, "#2a3038");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Hazard stripe edge
    ctx.fillStyle = "#e09f3e";
    ctx.fillRect(p.x + 6, p.y, p.w - 12, 4);

    // Rebar rods sticking out both broken ends
    ctx.strokeStyle = "#8a5a44";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 9 + i * 11);
      ctx.lineTo(p.x - 14 - i * 6, p.y + 12 + i * 10);
      ctx.moveTo(p.x + p.w, p.y + 9 + i * 11);
      ctx.lineTo(p.x + p.w + 15 + i * 5, p.y + 11 + i * 12);
      ctx.stroke();
    }
  } else if (p.type === "girder") {
    // Rusted orange-steel I-beam scaffolding
    ctx.fillStyle = "#7c3f2c";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#a3563a";
    ctx.fillRect(p.x, p.y, p.w, 5);
    ctx.fillStyle = "#4d2418";
    ctx.fillRect(p.x, p.y + p.h - 5, p.w, 5);

    // Truss diagonal cutouts
    ctx.strokeStyle = "#2b1610";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let gx = p.x + 8; gx < p.x + p.w - 14; gx += 22) {
      ctx.moveTo(gx, p.y + 5);
      ctx.lineTo(gx + 16, p.y + p.h - 5);
      ctx.moveTo(gx + 16, p.y + 5);
      ctx.lineTo(gx, p.y + p.h - 5);
    }
    ctx.stroke();
  } else if (p.type === "car") {
    // Heavily destroyed post-nuclear wrecked car: popped hood/trunk, smashed windows, missing tires up on cinderblocks!
    const base = p.y + p.h;
    const bodyCol = p.color || "#5c6873";
    const variant = p.variant || "hoodUpBlocks";
    const hoodUp = variant === "hoodUpBlocks" || variant === "bothUpBlocks";
    const trunkUp = variant === "trunkUpNoRearWheel" || variant === "bothUpBlocks";
    const missingFrontWheel = variant === "hoodUpBlocks" || variant === "bothUpBlocks";
    const missingRearWheel = variant === "trunkUpNoRearWheel" || variant === "bothUpBlocks";

    const beltY = p.y + p.h * 0.42;
    const wheelR = Math.round(p.h * 0.21);
    const wheelY = base - wheelR + 2;
    const cabL = p.x + p.w * 0.17;
    const cabR = p.x + p.w * 0.76;
    const roofL = p.x + p.w * 0.27;
    const roofR = p.x + p.w * 0.66;
    const midPillar = (roofL + roofR) * 0.5;

    // Deep cast undercarriage shadow + scattered broken glass shards on asphalt
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(p.x + p.w * 0.5, base + 2, p.w * 0.52, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Scattered glittering shattered glass bits on the ground
    ctx.fillStyle = "rgba(185, 220, 240, 0.45)";
    for (let g = 0; g < 7; g++) {
      ctx.fillRect(p.x + 38 + g * 36, base - 2 + (g % 2) * 3, 5, 2.5);
    }

    // Engine bay smoke rising if hood is popped up!
    if (hoodUp) {
      for (let s = 0; s < 4; s++) {
        const phase = (time * 0.7 + s * 0.25) % 1;
        const sx = p.x + p.w * 0.84 + Math.sin(time * 2.5 + s * 2) * 10;
        const sy = beltY - 12 - phase * 68;
        ctx.fillStyle = `rgba(60, 58, 62, ${(1 - phase) * 0.42})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 10 + phase * 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Charred engine block & tangled radiator pipes inside open hood bay
      ctx.fillStyle = "#1b1f26";
      ctx.fillRect(cabR - 4, beltY - 14, p.w * 0.19, 18);
      ctx.fillStyle = "#4d5663";
      ctx.fillRect(cabR + 6, beltY - 18, 22, 12);
      ctx.strokeStyle = "#8a5a44";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cabR + 2, beltY - 8);
      ctx.quadraticCurveTo(cabR + 22, beltY - 24, cabR + 40, beltY - 6);
      ctx.stroke();

      // Crumpled hood lid bent open upward!
      ctx.save();
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = "#11151b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cabR - 4, beltY + 1);
      ctx.lineTo(cabR + p.w * 0.16, beltY - 46);
      ctx.lineTo(cabR + p.w * 0.21, beltY - 40);
      ctx.lineTo(cabR + 5, beltY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Popped crumpled trunk lid bent open at rear!
    if (trunkUp) {
      // Exposed dark trunk interior & hanging wires/junk
      ctx.fillStyle = "#15181e";
      ctx.fillRect(p.x + 12, beltY - 8, cabL - p.x - 10, 12);
      ctx.fillStyle = "#6e4d34";
      ctx.fillRect(p.x + 18, beltY - 12, 16, 10);

      // Torn-open trunk lid angled up
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = "#11151b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cabL + 2, beltY + 1);
      ctx.lineTo(cabL - p.w * 0.14, beltY - 44);
      ctx.lineTo(cabL - p.w * 0.18, beltY - 38);
      ctx.lineTo(cabL - 6, beltY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Dented lower car chassis
    const chassisGrad = ctx.createLinearGradient(0, beltY, 0, base - 16);
    chassisGrad.addColorStop(0, "rgba(255, 224, 185, 0.2)");
    chassisGrad.addColorStop(0.5, "rgba(0, 0, 0, 0)");
    chassisGrad.addColorStop(1, "rgba(10, 14, 18, 0.78)");
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(p.x + 8, base - 20);
    ctx.lineTo(p.x + 4, beltY + 12);
    ctx.quadraticCurveTo(p.x + 14, beltY - 2, p.x + 42, beltY);
    ctx.lineTo(p.x + p.w - 46, beltY);
    ctx.quadraticCurveTo(p.x + p.w - 6, beltY + 2, p.x + p.w - 4, beltY + 22);
    ctx.lineTo(p.x + p.w - 8, base - 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = chassisGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(10, 14, 18, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Slightly buckled cabin roof & pillars
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(cabL, beltY + 2);
    ctx.lineTo(roofL, p.y);
    ctx.lineTo(midPillar, p.y + 3); // subtle crushed roof dent!
    ctx.lineTo(roofR, p.y);
    ctx.lineTo(cabR, beltY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(10, 14, 18, 0.92)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Blown-out & jaggedly shattered windows (hollow dark interior + jagged glass teeth!)
    const winH = beltY - p.y - 12;
    const drawBrokenWindow = (x1, x2, yTop, yBot, slantL, slantR, blownOut) => {
      // Dark hollowed-out cab interior (seats visible slightly)
      ctx.fillStyle = blownOut ? "rgba(14, 17, 22, 0.88)" : "#182430";
      ctx.beginPath();
      ctx.moveTo(x1 + slantL, yTop);
      ctx.lineTo(x2 - slantR, yTop);
      ctx.lineTo(x2, yBot);
      ctx.lineTo(x1, yBot);
      ctx.closePath();
      ctx.fill();

      // Broken seat headrest silhouette inside hollow window
      if (blownOut) {
        ctx.fillStyle = "rgba(48, 36, 32, 0.7)";
        ctx.fillRect(x1 + 12, yBot - 18, 14, 18);
      }

      // Jagged remaining glass shards clinging to frame edges!
      ctx.fillStyle = "rgba(170, 212, 232, 0.45)";
      ctx.beginPath();
      ctx.moveTo(x1 + slantL, yTop);
      ctx.lineTo(x1 + slantL + 16, yTop);
      ctx.lineTo(x1 + slantL + 8, yTop + 14);
      ctx.lineTo(x1 + 14, yTop + 20);
      ctx.lineTo(x1 + 2, yBot);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x2 - slantR, yTop);
      ctx.lineTo(x2 - slantR - 18, yTop);
      ctx.lineTo(x2 - slantR - 9, yTop + 12);
      ctx.lineTo(x2, yBot - 8);
      ctx.closePath();
      ctx.fill();

      // Spiderweb crack lines if partly intact
      if (!blownOut) {
        ctx.strokeStyle = "rgba(220, 240, 255, 0.55)";
        ctx.lineWidth = 1.4;
        const cx = (x1 + x2) * 0.54;
        const cy = (yTop + yBot) * 0.48;
        ctx.beginPath();
        ctx.moveTo(cx, cy); ctx.lineTo(x1 + slantL + 4, yTop + 2);
        ctx.moveTo(cx, cy); ctx.lineTo(x2 - slantR - 4, yTop + 4);
        ctx.moveTo(cx, cy); ctx.lineTo(x1 + 6, yBot - 2);
        ctx.moveTo(cx, cy); ctx.lineTo(x2 - 8, yBot - 2);
        ctx.moveTo(cx, cy); ctx.lineTo(x2 - 2, cy + 4);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(10, 14, 20, 0.92)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1 + slantL, yTop);
      ctx.lineTo(x2 - slantR, yTop);
      ctx.lineTo(x2, yBot);
      ctx.lineTo(x1, yBot);
      ctx.closePath();
      ctx.stroke();
    };

    drawBrokenWindow(cabL + 10, midPillar - 5, p.y + 8, p.y + 8 + winH, 20, 0, true);
    drawBrokenWindow(midPillar + 5, cabR - 10, p.y + 8, p.y + 8 + winH, 0, 22, !hoodUp);

    // Door seams, bullet/shrapnel dents, heavy rust & scorch scars
    ctx.strokeStyle = "rgba(12, 16, 22, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(midPillar, p.y + 4);
    ctx.lineTo(midPillar, base - 22);
    ctx.moveTo(cabL + 10, beltY + 2);
    ctx.lineTo(cabL + 10, base - 24);
    ctx.moveTo(cabR - 10, beltY + 2);
    ctx.lineTo(cabR - 10, base - 24);
    ctx.stroke();

    // Heavy blast scorch & rust patches
    ctx.fillStyle = "rgba(122, 48, 18, 0.62)";
    ctx.beginPath();
    ctx.ellipse(p.x + p.w * 0.14, beltY + 22, 28, 11, -0.1, 0, Math.PI * 2);
    ctx.ellipse(p.x + p.w * 0.84, beltY + 24, 26, 12, 0.15, 0, Math.PI * 2);
    ctx.ellipse(p.x + p.w * 0.48, beltY + 42, 34, 11, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Shrapnel holes along door panel
    ctx.fillStyle = "#12151a";
    for (let bh = 0; bh < 4; bh++) {
      ctx.beginPath();
      ctx.arc(midPillar - 32 + bh * 21, beltY + 24 + (bh % 2) * 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bent/hanging bumpers + smashed headlights/taillights
    ctx.fillStyle = "#6e7885";
    ctx.save();
    ctx.translate(p.x + p.w - 10, base - 30);
    ctx.rotate(trunkUp ? 0.24 : 0.08);
    ctx.fillRect(-4, -4, 18, 10);
    ctx.restore();
    ctx.fillRect(p.x - 4, base - 32, 15, 11);

    ctx.fillStyle = "#7a1c1c";
    ctx.fillRect(p.x + 4, beltY + 14, 10, 14);
    ctx.fillStyle = "#6e5c2c";
    ctx.fillRect(p.x + p.w - 14, beltY + 16, 11, 12);

    // Wheel wells: EITHER intact weathered tire OR missing tire propped up on stacked cinderblocks!
    const wheels = [
      { wx: p.x + p.w * 0.21, missing: missingRearWheel },
      { wx: p.x + p.w * 0.79, missing: missingFrontWheel }
    ];

    for (const wh of wheels) {
      const wx = wh.wx;
      // Dark wheel well arch
      ctx.fillStyle = "#090c10";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR + 5, Math.PI, Math.PI * 2);
      ctx.fill();

      if (wh.missing) {
        // Bare rusty brake rotor & axle hub hanging in empty wheel well!
        ctx.fillStyle = "#5c3a28";
        ctx.beginPath();
        ctx.arc(wx, wheelY - 4, wheelR * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2b1c14";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#22272f";
        ctx.beginPath();
        ctx.arc(wx, wheelY - 4, 5, 0, Math.PI * 2);
        ctx.fill();

        // Stacked grey concrete cinderblocks holding the car axle up!
        const drawBlock = (bx, by) => {
          ctx.fillStyle = "#7b828a";
          ctx.strokeStyle = "#272c33";
          ctx.lineWidth = 2;
          ctx.fillRect(bx, by, 34, 15);
          ctx.strokeRect(bx, by, 34, 15);
          // Classic cinderblock hollow holes
          ctx.fillStyle = "#31363d";
          ctx.fillRect(bx + 5, by + 4, 9, 7);
          ctx.fillRect(bx + 20, by + 4, 9, 7);
        };
        drawBlock(wx - 17, base - 15);
        drawBlock(wx - 15, base - 30);
      } else {
        // Intact weathered tire (slightly deflated on asphalt) & 5-spoke rim
        ctx.fillStyle = "#151920";
        ctx.beginPath();
        ctx.arc(wx, wheelY, wheelR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2b323d";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#7e8996";
        ctx.beginPath();
        ctx.arc(wx, wheelY, wheelR * 0.54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2f3742";
        ctx.lineWidth = 2.5;
        for (let sp = 0; sp < 5; sp++) {
          const a = (sp * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.moveTo(wx, wheelY);
          ctx.lineTo(wx + Math.cos(a) * wheelR * 0.5, wheelY + Math.sin(a) * wheelR * 0.5);
          ctx.stroke();
        }
        ctx.fillStyle = "#222830";
        ctx.beginPath();
        ctx.arc(wx, wheelY, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle rim highlight along roof edge so platform top reads clearly
    ctx.fillStyle = "rgba(255, 214, 155, 0.38)";
    ctx.fillRect(roofL, p.y, roofR - roofL, 3);
  } else if (p.type === "bunker") {
    // Concrete barricade bunker
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    g.addColorStop(0, "#66707c");
    g.addColorStop(1, "#2f3640");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Yellow/black caution stripes
    ctx.fillStyle = "#e09f3e";
    ctx.fillRect(p.x, p.y, p.w, 10);
    ctx.fillStyle = "#1b2028";
    for (let sx = p.x; sx < p.x + p.w; sx += 20) {
      ctx.fillRect(sx, p.y, 9, 10);
    }
    ctx.strokeStyle = "#181d24";
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
  }
  ctx.restore();
}

function drawLadder(ctx, l) {
  ctx.save();
  const h = l.bottomY - l.topY;

  // Cast shadow behind ladder
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fillRect(l.x + 4, l.topY, 6, h);
  ctx.fillRect(l.x + l.w - 2, l.topY, 6, h);

  // Horizontal steel rungs with top specular highlight
  for (let ry = l.topY + 14; ry < l.bottomY - 6; ry += 22) {
    ctx.fillStyle = "#525e6e";
    ctx.fillRect(l.x + 5, ry, l.w - 10, 6);
    ctx.fillStyle = "#c9d4e0";
    ctx.fillRect(l.x + 5, ry, l.w - 10, 2);
    ctx.fillStyle = "#1d232b";
    ctx.fillRect(l.x + 5, ry + 5, l.w - 10, 1.5);
  }

  // Twin vertical industrial steel side rails with yellow safety paint accents
  const drawRail = (rx) => {
    const rg = ctx.createLinearGradient(rx, 0, rx + 7, 0);
    rg.addColorStop(0, "#7c8896");
    rg.addColorStop(0.5, "#3a4350");
    rg.addColorStop(1, "#1e242c");
    ctx.fillStyle = rg;
    ctx.fillRect(rx, l.topY - 6, 7, h + 6);
    ctx.fillStyle = "#e8a838";
    ctx.fillRect(rx + 1, l.topY - 6, 5, 14);
  };
  drawRail(l.x);
  drawRail(l.x + l.w - 7);

  ctx.restore();
}

function drawProp(ctx, prop, time) {
  ctx.save();
  if (prop.type === "barrel") {
    const x = prop.x;
    const y = prop.y;
    // Warm fire glow pool
    const flicker = 0.85 + Math.sin(time * 14 + x) * 0.15;
    const glow = ctx.createRadialGradient(x + 16, y - 48, 4, x + 16, y - 42, 95 * flicker);
    glow.addColorStop(0, "rgba(255, 160, 45, 0.42)");
    glow.addColorStop(1, "rgba(255, 100, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + 16, y - 42, 95 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Oil barrel
    ctx.fillStyle = "#4d352d";
    ctx.fillRect(x, y - 44, 32, 44);
    ctx.fillStyle = "#2b1e1a";
    ctx.fillRect(x - 1, y - 34, 34, 4);
    ctx.fillRect(x - 1, y - 16, 34, 4);

    // Animated flames
    ctx.fillStyle = "#ff6a1a";
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 44);
    ctx.quadraticCurveTo(x + 16, y - 74 * flicker, x + 28, y - 44);
    ctx.fill();

    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(x + 9, y - 44);
    ctx.quadraticCurveTo(x + 16, y - 62 * flicker, x + 23, y - 44);
    ctx.fill();
  } else if (prop.type === "lamp") {
    ctx.translate(prop.x, prop.y);
    ctx.rotate(prop.tilt || 0.15);
    ctx.fillStyle = "#333c47";
    ctx.fillRect(-4, -145, 8, 145);
    ctx.fillRect(-4, -145, 34, 6);
    ctx.fillStyle = "#525e6d";
    ctx.fillRect(22, -142, 16, 8);
  } else if (prop.type === "sign") {
    ctx.fillStyle = "#3c4550";
    ctx.fillRect(prop.x - 3, prop.y - 98, 6, 98);
    ctx.save();
    ctx.translate(prop.x, prop.y - 84);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#2b4a3e";
    ctx.strokeStyle = "#d9cbb8";
    ctx.lineWidth = 2;
    ctx.fillRect(-44, -16, 88, 30);
    ctx.strokeRect(-44, -16, 88, 30);
    ctx.fillStyle = "#f2e8d5";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(prop.text, 0, 3);
    ctx.restore();
  }
  ctx.restore();
}

function drawCheckpoint(ctx, cp, time) {
  ctx.save();
  const active = cp.activated;
  const color = active ? "#5ce06b" : "#ff9f2e";

  // Beacon post
  ctx.fillStyle = "#2d3642";
  ctx.fillRect(cp.x - 14, cp.y - 12, 28, 12);
  ctx.fillStyle = "#485464";
  ctx.fillRect(cp.x - 5, cp.y - 96, 10, 86);

  // Glowing beacon core
  const pulse = 0.75 + Math.sin(time * 6) * 0.25;
  const grad = ctx.createRadialGradient(cp.x, cp.y - 102, 2, cp.x, cp.y - 102, active ? 52 : 28);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.globalAlpha = pulse * 0.7;
  ctx.beginPath();
  ctx.arc(cp.x, cp.y - 102, active ? 52 : 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cp.x, cp.y - 102, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText(active ? "SAVED" : "BEACON", cp.x, cp.y - 120);
  ctx.restore();
}

export function isHazardActive(hz, time) {
  const phase = (time + hz.offset) % hz.period;
  return {
    active: phase < hz.activeDur,
    warning: phase >= hz.period - 0.55
  };
}

function drawFireHazard(ctx, hz, time) {
  const st = isHazardActive(hz, time);
  const cx = hz.x + hz.w * 0.5;
  ctx.save();
  // Heavy riveted cast-iron street vent grate
  ctx.fillStyle = "#1d222b";
  ctx.strokeStyle = "#0b0e12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(hz.x - 2, hz.y - 10, hz.w + 4, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = st.active || st.warning ? "#ff7b24" : "#4b3528";
  ctx.fillRect(hz.x + 5, hz.y - 7, hz.w - 10, 5);

  if (st.warning) {
    // Glowing pre-ignition orange ember haze
    const wg = ctx.createRadialGradient(cx, hz.y - 6, 4, cx, hz.y - 18, hz.w * 0.85);
    wg.addColorStop(0, "rgba(255, 224, 120, 0.85)");
    wg.addColorStop(0.55, "rgba(255, 110, 30, 0.45)");
    wg.addColorStop(1, "rgba(255, 45, 10, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(cx, hz.y - 14, hz.w * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  if (st.active) {
    const h = 114 + Math.sin(time * 32 + hz.x) * 14;
    // Ambient fiery ground illumination halo
    const halo = ctx.createRadialGradient(cx, hz.y - 24, 10, cx, hz.y - 36, hz.w * 1.45);
    halo.addColorStop(0, "rgba(255, 165, 45, 0.52)");
    halo.addColorStop(0.6, "rgba(255, 72, 18, 0.2)");
    halo.addColorStop(1, "rgba(255, 36, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, hz.y - 34, hz.w * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // 3 layered Pixar-style volumetric curling flame plumes (crimson outer -> amber mid -> white-hot inner core)
    const plumes = [
      { ox: -hz.w * 0.24, w: hz.w * 0.34, hMul: 0.78, phase: 0.8 },
      { ox: hz.w * 0.24, w: hz.w * 0.34, hMul: 0.82, phase: 2.3 },
      { ox: 0, w: hz.w * 0.48, hMul: 1.0, phase: 0 }
    ];
    for (const p of plumes) {
      const px = cx + p.ox;
      const ph = h * p.hMul + Math.sin(time * 26 + p.phase) * 9;
      const sway = Math.sin(time * 18 + p.phase) * 9;
      const og = ctx.createLinearGradient(px, hz.y - 2, px + sway, hz.y - ph);
      og.addColorStop(0, "#fff8c4");
      og.addColorStop(0.28, "#ffae2b");
      og.addColorStop(0.68, "#f04618");
      og.addColorStop(1, "rgba(180, 20, 8, 0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.moveTo(px - p.w, hz.y - 4);
      ctx.bezierCurveTo(px - p.w * 1.15, hz.y - ph * 0.45, px - p.w * 0.3 + sway, hz.y - ph * 0.82, px + sway, hz.y - ph);
      ctx.bezierCurveTo(px + p.w * 0.35 + sway, hz.y - ph * 0.82, px + p.w * 1.1, hz.y - ph * 0.45, px + p.w, hz.y - 4);
      ctx.closePath();
      ctx.fill();
    }
    // Luminous white-gold plasma core at nozzle
    const coreG = ctx.createLinearGradient(cx, hz.y - 4, cx, hz.y - h * 0.56);
    coreG.addColorStop(0, "#ffffff");
    coreG.addColorStop(0.55, "#ffe47a");
    coreG.addColorStop(1, "rgba(255, 165, 30, 0)");
    ctx.fillStyle = coreG;
    ctx.beginPath();
    ctx.moveTo(cx - hz.w * 0.24, hz.y - 4);
    ctx.quadraticCurveTo(cx + Math.sin(time * 24) * 5, hz.y - h * 0.62, cx + hz.w * 0.24, hz.y - 4);
    ctx.closePath();
    ctx.fill();

    // Rising glowing ember sparks
    for (let i = 0; i < 4; i++) {
      const et = (time * 2.2 + i * 0.25) % 1;
      const ex = cx + Math.sin(time * 8 + i * 2.1) * (hz.w * 0.42);
      const ey = hz.y - 16 - et * (h + 26);
      ctx.fillStyle = `rgba(255, 232, 145, ${(1 - et).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.4 * (1 - et * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Every place you can walk into has one of these doors. Green lamp = shop, red lamp = bug-infested building.
// Where the painting has no doorway, the door is dug into a mound of rubble (see fitDoors in level.js).
const DOOR_ART = {};
function doorArt(name) {
  if (!DOOR_ART[name]) { DOOR_ART[name] = new Image(); DOOR_ART[name].src = `assets/${name}.webp?v=580`; }
  const img = DOOR_ART[name];
  return img.complete && img.naturalWidth > 0 ? img : null;
}
const MOUND_TINT = { subway: "rgba(24,84,74,0.36)", docks: "rgba(26,36,84,0.50)", factory: "rgba(150,88,24,0.32)", skyfortress: "rgba(84,40,78,0.18)", park: "rgba(40,66,34,0.26)", citadel: "rgba(48,46,40,0.18)" };
const MOUND_SILL = [100, 93, 92]; // how far the bottom of the doorway sits above the bottom of each pile
const tintCache = new Map();
function tintedArt(name, tint) {
  const img = doorArt(name), key = `${name}|${tint}`;
  if (!img || !tint) return img;
  let c = tintCache.get(key);
  if (!c) {
    c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
    tintCache.set(key, c);
  }
  return c;
}

function drawRealDoor(ctx, d, isNear, time) {
  const bugs = Boolean(d.isDungeon && !d.raid), w = d.w, cx = d.x + w * 0.5, base = d.doorBotY, h = base - d.doorTopY;
  const lamp = doorArt(bugs ? "door_lamp_red" : "door_lamp_green");
  if (d.jamb === "mound") {
    const pile = tintedArt(`door_mound${d.mound}`, MOUND_TINT[d.theme]), k = h / 344; // the timber opening takes a 216 x 344 door
    if (pile) {
      ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.beginPath(); ctx.ellipse(cx, base + 4, 236, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(pile, cx - pile.width * k * 0.5, base - (pile.height - MOUND_SILL[d.mound - 1]) * k, pile.width * k, pile.height * k);
    }
  }
  const leaf = d.jamb === "painted" ? null : d.jamb === "bay" ? doorArt("door_bay") : doorArt(bugs ? "door_bugs" : d.raid || /ARMORY|VAULT|BANK/.test(d.name || "") ? "door_vault" : "door_shop"), over = leaf && bugs && d.jamb !== "bay" ? w * 0.07 : 0; // the planks stick out past the frame
  if (leaf) ctx.drawImage(leaf, d.x - over, d.doorTopY, w + over * 2, h);
  // light over the door and on the ground, so it reads from across the street
  const rgb = bugs ? "255,64,48" : d.raid ? "90,170,255" : "120,255,130", pulse = (isNear ? 0.38 : 0.22) + Math.sin(time * (bugs ? 5 : 2)) * 0.05, reach = Math.min(110, 46 + w * 0.6);
  const lampY = d.doorTopY - 12, glow = ctx.createRadialGradient(cx, lampY, 4, cx, lampY + 14, reach);
  glow.addColorStop(0, `rgba(${rgb},${pulse})`); glow.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = glow; ctx.fillRect(cx - reach, lampY - reach, reach * 2, reach * 2.2);
  const spill = ctx.createRadialGradient(cx, base + 6, 4, cx, base + 6, reach * 0.8);
  spill.addColorStop(0, bugs ? "rgba(255,70,50,0.30)" : "rgba(255,196,96,0.38)"); spill.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.translate(0, (base + 6) * 0.78); ctx.scale(1, 0.22); ctx.fillStyle = spill; ctx.fillRect(cx - reach, base - reach, reach * 2, reach * 2.2); ctx.restore();
  const lw = Math.max(22, Math.min(36, w * 0.4));
  if (lamp) ctx.drawImage(lamp, cx - lw * 0.5, d.doorTopY - lw * 0.72, lw, lw * 0.78);
  if (isNear) { ctx.strokeStyle = d.accent; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6 + Math.sin(time * 7) * 0.3; ctx.strokeRect(d.x - 2, d.doorTopY - 2, w + 4, h + 2); ctx.globalAlpha = 1; }
}

// Inside a bug building the way out is on a side wall, seen at an angle: exit on the left wall, stairs on the right.
const ROOM_EDGES = { lounge: [96, 626], candystore: [44, 650], toystore: [0, 690] }; // some room paintings don't fill the screen
function drawSideWallDoor(ctx, d, hallW, hallKey, isNear, time) {
  const img = doorArt("door_sidewall"), right = d.x > hallW * 0.5, [top, bot] = ROOM_EDGES[hallKey] || [0, 720];
  if (!img) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, top, hallW, bot - top); ctx.clip();
  if (right) { ctx.translate(hallW, 0); ctx.scale(-1, 1); }
  ctx.drawImage(img, 0, 0, 252, 720);
  const pulse = 0.3 + Math.sin(time * 2) * 0.06, g = ctx.createRadialGradient(131, 330, 4, 131, 346, 96);
  g.addColorStop(0, `rgba(120,255,130,${isNear ? pulse + 0.18 : pulse})`); g.addColorStop(1, "rgba(120,255,130,0)");
  ctx.fillStyle = g; ctx.fillRect(20, 236, 226, 214);
  const lamp = doorArt("door_lamp_green");
  if (lamp) ctx.drawImage(lamp, 116, 318, 30, 25);
  if (isNear) { // follows the slant of the door
    ctx.strokeStyle = d.accent; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6 + Math.sin(time * 7) * 0.3;
    ctx.beginPath(); ctx.moveTo(82, 344); ctx.lineTo(173, 353); ctx.lineTo(173, 604); ctx.lineTo(82, 636); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawEnterableBuilding(ctx, assets, d, isNear, time) {
  ctx.save();
  const bx = d.x;
  const by = d.y - d.h;
  const isTrader = d.id === "tavern" || d.id === "outpost" || d.id === "bazaar" || d.id === "records" || d.id === "techvault";
  const isSupply = d.id === "supply" || d.id === "clinic" || d.id === "repair" || d.id === "armory";
  const previewMap = {
    tavern: assets.interiorBar || assets.interiorTrader,
    supply: assets.interiorSupply,
    clinic: assets.interiorClinic,
    repair: assets.interiorRepair,
    armory: assets.interiorArmory,
    bazaar: assets.interiorBazaar,
    records: assets.interiorRecords,
    techvault: assets.interiorTechvault,
    outpost: assets.interiorTrader,
    bunker: assets.interiorHideout
  };
  const previewImg = previewMap[d.id] || assets.interiorHideout;

  // Integrated REAL painted building doorway: ZERO bright yellow/cyan frames or fake open-door overlays!
  // Let the actual door in the photograph stay 100% crisp & believable, with ONLY a subtle name pill above it.
  if (d.integratedBackdrop && ((assets.panoStrips && assets.panoStrips.length === 4) || (assets.exteriors && assets.exteriors.cinema))) {
    drawRealDoor(ctx, d, isNear, time);
    const cx = bx + d.w * 0.5;
    const topY = (d.doorTopY || (d.y - 175)) - 24;
    const bob = isNear ? Math.sin(time * 6.5) * 3 : 0;
    const badgeY = Math.max(58, topY - 18 + bob);
    const badgeText = isNear ? `[Y / E] ${d.raid ? "RAID" : "ENTER"} ${d.name}` : d.raid ? `RAID: ${d.sign}` : d.sign;
    ctx.font = isNear ? "900 12px monospace" : "800 10px monospace";
    ctx.textAlign = "center";
    const pw = ctx.measureText(badgeText).width + (isNear ? 22 : 16);
    const ph = isNear ? 24 : 20;
    ctx.globalAlpha = 1;
    ctx.fillStyle = isNear ? "rgba(10, 14, 20, 0.94)" : "rgba(10, 14, 20, 0.84)";
    ctx.strokeStyle = isNear ? d.accent : "rgba(255,255,255,0.28)";
    ctx.lineWidth = isNear ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.5, badgeY - ph * 0.5, pw, ph, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isNear ? "#ffffff" : "#e8e2d5";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, cx, badgeY);

    ctx.restore();
    return;
  }

  // Full-height corrugated steel & weathered brick building flush with the 1.0x city block!
  const wallGrad = ctx.createLinearGradient(bx, by, bx + d.w, d.y);
  wallGrad.addColorStop(0, isSupply ? "#2b3842" : isTrader ? "#3d2d26" : "#3a2420");
  wallGrad.addColorStop(0.6, isSupply ? "#1f2830" : isTrader ? "#29221f" : "#281917");
  wallGrad.addColorStop(1, "#15171a");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(bx, by, d.w, d.h);

  // Corrugated steel vertical ribs (Trader) or weathered brick rows (Brick Safehouse)
  ctx.strokeStyle = "rgba(10, 10, 12, 0.45)";
  ctx.lineWidth = 1.5;
  if (isTrader) {
    for (let rx = bx + 10; rx < bx + d.w; rx += 12) {
      ctx.beginPath();
      ctx.moveTo(rx, by);
      ctx.lineTo(rx, d.y);
      ctx.stroke();
    }
  } else {
    for (let ry = by + 16; ry < d.y; ry += 16) {
      ctx.beginPath();
      ctx.moveTo(bx, ry);
      ctx.lineTo(bx + d.w, ry);
      ctx.stroke();
    }
  }

  // Heavy dark iron corner pillars & snow-dusted ruined roofline
  ctx.fillStyle = "#1d1a1a";
  ctx.fillRect(bx - 4, by, 10, d.h);
  ctx.fillRect(bx + d.w - 6, by, 10, d.h);
  ctx.fillStyle = "#2b2421";
  ctx.fillRect(bx - 10, by - 12, d.w + 20, 16);
  ctx.fillStyle = "rgba(205, 222, 238, 0.55)";
  ctx.fillRect(bx - 8, by - 12, d.w + 16, 4);

  // Upper boarded-up second-floor windows showing warm interior light!
  for (let i = 0; i < 2; i++) {
    const wx = bx + 28 + i * (d.w - 116);
    const wy = by + 34;
    ctx.fillStyle = "rgba(255, 175, 72, 0.25)";
    ctx.fillRect(wx, wy, 60, 56);
    ctx.strokeStyle = "#16110e";
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, 60, 56);
    ctx.fillStyle = "#4d3626";
    ctx.fillRect(wx - 4, wy + 12, 68, 9);
    ctx.fillRect(wx - 4, wy + 34, 68, 9);
  }

  // Glowing neon storefront sign right above the entrance awning!
  const flk = 0.84 + Math.sin(time * 11 + bx) * 0.16;
  ctx.fillStyle = "#101318";
  ctx.strokeStyle = d.accent;
  ctx.lineWidth = 2.5;
  ctx.fillRect(bx + 22, by + 114, d.w - 44, 34);
  ctx.strokeRect(bx + 22, by + 114, d.w - 44, 34);
  ctx.fillStyle = d.accent;
  ctx.globalAlpha = flk;
  ctx.font = "900 14px monospace";
  ctx.textAlign = "center";
  ctx.fillText(d.sign, bx + d.w * 0.5, by + 136);
  ctx.globalAlpha = 1;

  // Corrugated steel entrance awning & glowing warm porch cage lamp
  ctx.fillStyle = isSupply ? "#204e5e" : isTrader ? "#5e2920" : "#2b4231";
  ctx.beginPath();
  ctx.moveTo(bx + 12, by + 160);
  ctx.lineTo(bx + d.w - 12, by + 160);
  ctx.lineTo(bx + d.w - 2, by + 182);
  ctx.lineTo(bx + 2, by + 182);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#141212";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Wide, inviting open-interior doorway — shows a real mini preview of the interior inside!
  const doorW = 104;
  const doorH = 148;
  const dx = bx + d.w * 0.5 - doorW * 0.5;
  const dy = d.y - doorH;

  // Warm interior light spilling out onto the ruined sidewalk
  const glow = ctx.createRadialGradient(
    dx + doorW * 0.5,
    dy + doorH * 0.55,
    12,
    dx + doorW * 0.5,
    d.y,
    isNear ? 165 : 120
  );
  glow.addColorStop(0, isTrader ? "rgba(255, 196, 92, 0.52)" : "rgba(110, 232, 130, 0.45)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(dx + doorW * 0.5, dy + doorH * 0.65, isNear ? 165 : 120, 0, Math.PI * 2);
  ctx.fill();

  // Actual preview of the inside room right through the open doorway!
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, doorW, doorH);
  ctx.clip();
  if (previewImg) {
    ctx.drawImage(previewImg, dx - 52, dy - 18, doorW + 104, doorH + 34);
  } else {
    ctx.fillStyle = isTrader ? "#a3632a" : "#327a44";
    ctx.fillRect(dx, dy, doorW, doorH);
  }
  ctx.restore();

  // Heavy steel doorframe + sandbag stacks flanking the open entrance!
  ctx.strokeStyle = isNear ? d.accent : "#181d24";
  ctx.lineWidth = isNear ? 4 : 3.5;
  ctx.strokeRect(dx, dy, doorW, doorH);

  ctx.fillStyle = "#7a705a";
  ctx.strokeStyle = "#262119";
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    ctx.roundRect(dx - 34, d.y - 14 - row * 13, 32, 13, 6);
    ctx.roundRect(dx + doorW + 2, d.y - 14 - row * 13, 32, 13, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Interactive prompt floating right above the entrance when hero walks up!
  if (isNear) {
    const bob = Math.sin(time * 7) * 4;
    const py = dy - 26 + bob;
    const prompt = `[Y / E / CLICK] ENTER ${d.name}`;
    ctx.font = "900 12px monospace";
    const pw = ctx.measureText(prompt).width + 24;
    ctx.fillStyle = "rgba(10, 14, 20, 0.96)";
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(bx + d.w * 0.5 - pw * 0.5, py - 15, pw, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(prompt, bx + d.w * 0.5, py + 3);
  }
  ctx.restore();
}

// Pictures only this file needs. null until they have loaded.
const extraArt = new Map();
function extra(src) {
  if (!extraArt.has(src)) { const im = hiPic(`${src}?v=580`); extraArt.set(src, im); }
  const im = extraArt.get(src); return im.complete && im.naturalWidth ? im : null;
}
if (typeof Image !== "undefined") { extra("assets/crates.webp"); extra("assets/hydrant_water.webp"); }
const CRATE_FACE = { medkit: 0, rapid: 1, shield: 2, mega: 3 }; // anything else gets the star

function drawCrate(ctx, c) {
  const face = extra("assets/crates.webp");
  if (face) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)"; ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + c.h, c.w * 0.62, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(face, ...hiCell(face, (CRATE_FACE[c.loot] ?? 4) * 160, 0, 160, 160), c.x - 1, c.y - 1, c.w + 2, c.h + 2); return;
  }
  ctx.save();
  // Cast ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(c.x + 4, c.y + c.h - 2, c.w + 2, 6);

  // Realistic weathered slatted timber military crate
  const woodGrad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
  woodGrad.addColorStop(0, "#9e7042");
  woodGrad.addColorStop(0.5, "#7d532d");
  woodGrad.addColorStop(1, "#543519");
  ctx.fillStyle = woodGrad;
  ctx.fillRect(c.x, c.y, c.w, c.h);

  // Horizontal wood plank seams & grain lines
  ctx.strokeStyle = "rgba(38, 22, 10, 0.65)";
  ctx.lineWidth = 1.5;
  for (let py = c.y + 11; py < c.y + c.h; py += 11) {
    ctx.beginPath();
    ctx.moveTo(c.x + 3, py);
    ctx.lineTo(c.x + c.w - 3, py);
    ctx.stroke();
  }

  // Thick beveled wooden frame border
  ctx.strokeStyle = "#472c14";
  ctx.lineWidth = 4;
  ctx.strokeRect(c.x + 2, c.y + 2, c.w - 4, c.h - 4);
  ctx.strokeStyle = "rgba(255, 220, 170, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(c.x + 2, c.y + 2);
  ctx.lineTo(c.x + c.w - 2, c.y + 2);
  ctx.stroke();

  // Diagonal reinforcement brace
  ctx.strokeStyle = "#613e1e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(c.x + 6, c.y + c.h - 6);
  ctx.lineTo(c.x + c.w - 6, c.y + 6);
  ctx.stroke();

  // Dark iron corner brackets + metallic rivets
  ctx.fillStyle = "#2b323b";
  const bSize = 9;
  ctx.fillRect(c.x, c.y, bSize, bSize);
  ctx.fillRect(c.x + c.w - bSize, c.y, bSize, bSize);
  ctx.fillRect(c.x, c.y + c.h - bSize, bSize, bSize);
  ctx.fillRect(c.x + c.w - bSize, c.y + c.h - bSize, bSize, bSize);
  ctx.fillStyle = "#8a96a6";
  ctx.fillRect(c.x + 3, c.y + 3, 2.5, 2.5);
  ctx.fillRect(c.x + c.w - 5.5, c.y + 3, 2.5, 2.5);
  ctx.fillRect(c.x + 3, c.y + c.h - 5.5, 2.5, 2.5);
  ctx.fillRect(c.x + c.w - 5.5, c.y + c.h - 5.5, 2.5, 2.5);

  // Stenciled tactical loot label badge
  const lootColor =
    c.loot === "medkit" ? "#5ce06b" :
    c.loot === "rapid" ? "#5ceeff" :
    c.loot === "shield" ? "#7bf59b" :
    c.loot === "mega" ? "#ffae36" : "#ffd166";
  const stencil =
    c.loot === "medkit" ? "MED" :
    c.loot === "rapid" ? "GUN" :
    c.loot === "shield" ? "SHD" :
    c.loot === "mega" ? "PWR" : "SUP";
  ctx.fillStyle = "rgba(18, 22, 28, 0.86)";
  ctx.fillRect(c.x + 7, c.y + c.h * 0.5 - 7, c.w - 14, 14);
  ctx.fillStyle = lootColor;
  ctx.font = "900 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText(stencil, c.x + c.w * 0.5, c.y + c.h * 0.5 + 3);
  ctx.restore();
}

function drawPickup(ctx, pk, time, assets) {
  // ZERO floating! Every item rests solidly on the ground or directly atop a walkable building awning/marquee!
  const itemImgs = assets && assets.items;

  // Helper: draw actual high-detail painted game-art item grounded cleanly on its resting surface (pk.y)!
  const drawPaintedItem = (artKey, glowColor, drawSize, labelText = null, low = 0.44) => { // low = how far below the middle of the picture the thing ends
    const img = itemImgs && itemImgs[artKey];
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
    const groundY = pk.y;
    const centerY = groundY - drawSize * low, tagY = centerY - drawSize * (low < 0.4 ? low + 0.04 : 0.5);
    ctx.save();
    // Solid ground contact shadow right beneath the item's base on the asphalt/awning
    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    ctx.beginPath();
    ctx.ellipse(pk.x, groundY + 1, drawSize * 0.36, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle grounded luster sheen so items stand out naturally against rubble without floating
    const pulse = 0.86 + Math.sin(time * 4.0 + pk.x * 0.03) * 0.14;
    const glow = ctx.createRadialGradient(pk.x, centerY, 4, pk.x, centerY, drawSize * 0.56 * pulse);
    glow.addColorStop(0, `${glowColor}66`);
    glow.addColorStop(1, `${glowColor}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, centerY, drawSize * 0.56 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Draw the ACTUAL detailed weathered post-nuclear object sitting right on the ground!
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(img, pk.x - drawSize * 0.5, centerY - drawSize * 0.5, drawSize, drawSize);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Crisp subtle item tag right above the grounded object
    if (labelText) {
      ctx.font = "900 9px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      const tw = ctx.measureText(labelText).width + 10;
      ctx.fillStyle = "rgba(8, 15, 24, 0.80)";
      ctx.strokeStyle = `${glowColor}aa`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(pk.x - tw * 0.5, tagY - 14, tw, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eef6ff";
      ctx.fillText(labelText, pk.x, tagY - 5);
    }
    ctx.restore();
    return true;
  };

  if (pk.kind === "bazooka" && drawPaintedItem("bazooka", "#ff8a3c", 86, "BAZOOKA + BOMBS", 0.27)) return;
  if (isGun(pk.kind)) { gunPic(pk.kind); if (itemImgs && !itemImgs[pk.kind] && gunPic(pk.kind)) itemImgs[pk.kind] = gunPic(pk.kind); if (drawPaintedItem(pk.kind, GUNS[pk.kind].color, 84, GUNS[pk.kind].name, 0.32)) return; }
  if (pk.kind === "flamethrower" && drawPaintedItem("flamethrower", "#5cc8ff", 78, "MIST BLASTER", 0.27)) return;
  if (pk.kind === "repulsor" && drawPaintedItem("repulsor_core", "#5ceeff", 44, "REPULSOR x3", 0.47)) return;
  if (pk.kind === "bazooka") {
    // Socrates's Heavy Wasteland Bazooka Crate resting solidly on the street!
    const groundY = pk.y;
    const cy = groundY - 24;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    ctx.beginPath();
    ctx.ellipse(pk.x, groundY + 1, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const pulse = 0.85 + Math.sin(time * 6) * 0.15;
    const aura = ctx.createRadialGradient(pk.x, cy, 4, pk.x, cy, 46 * pulse);
    aura.addColorStop(0, "rgba(255, 110, 56, 0.65)");
    aura.addColorStop(1, "rgba(255, 110, 56, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 46 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Olive-drab steel Bazooka tube + flared rear exhaust + crimson warhead nose!
    ctx.save();
    ctx.translate(pk.x, cy);
    ctx.rotate(-0.18);
    ctx.fillStyle = "#4d5d3b";
    ctx.strokeStyle = "#141a10";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-30, -8, 54, 16, 4);
    ctx.fill();
    ctx.stroke();
    // Brass bands
    ctx.fillStyle = "#e0b34c";
    ctx.fillRect(-14, -8, 6, 16);
    ctx.fillRect(10, -8, 6, 16);
    // Flared backblast bell
    ctx.fillStyle = "#3a452d";
    ctx.beginPath();
    ctx.moveTo(-28, -8);
    ctx.lineTo(-38, -13);
    ctx.lineTo(-38, 13);
    ctx.lineTo(-28, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Red rocket warhead peeking out front!
    ctx.fillStyle = "#ef3b2d";
    ctx.beginPath();
    ctx.moveTo(24, -7);
    ctx.quadraticCurveTo(39, 0, 24, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Crisp floating label right above the bazooka
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = "🚀 BAZOOKA + BOMBS!";
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = "rgba(18, 10, 8, 0.90)";
    ctx.strokeStyle = "#ffae36";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pk.x - tw * 0.5, cy - 38, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.fillText(lbl, pk.x, cy - 26);
    ctx.restore();
    return;
  } else if (pk.kind === "flamethrower") {
    // Rare Pressurized Wasteland Flamethrower Pickup!
    const cy = pk.y - 24;
    const glow = ctx.createRadialGradient(pk.x, cy, 4, pk.x, cy, 42);
    glow.addColorStop(0, "rgba(255, 195, 70, 0.85)");
    glow.addColorStop(0.55, "rgba(255, 92, 32, 0.42)");
    glow.addColorStop(1, "rgba(255, 60, 18, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(pk.x, cy);
    ctx.rotate(-0.14 + Math.sin(time * 4.5) * 0.06);
    // Red fuel tank cylinder
    ctx.fillStyle = "#d93626";
    ctx.strokeStyle = "#181a1f";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-26, -11, 28, 16, 6);
    ctx.fill();
    ctx.stroke();
    // Brass nozzle pipe + pilot flame
    ctx.fillStyle = "#525b66";
    ctx.fillRect(0, -6, 26, 8);
    ctx.strokeRect(0, -6, 26, 8);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(31, -2, 6 + Math.sin(time * 28) * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = "MIST BLASTER!";
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = "rgba(22, 10, 8, 0.92)";
    ctx.strokeStyle = "#ff9f2e";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pk.x - tw * 0.5, cy - 40, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.fillText(lbl, pk.x, cy - 28);
    return;
  } else if (pk.kind === "repulsor") {
    // 360° Repulsor Shock-Core Pickup (+3 Instant Anti-Swarm Repulsor Blasts!)
    const cy = pk.y - 24 + Math.sin(time * 5.5) * 3;
    const glow = ctx.createRadialGradient(pk.x, cy, 4, pk.x, cy, 40);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    glow.addColorStop(0.45, "rgba(92, 238, 255, 0.72)");
    glow.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 15 + Math.sin(time * 10) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#5ceeff";
    ctx.beginPath();
    ctx.arc(pk.x, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = "💥 REPULSOR ×3";
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = "rgba(8, 18, 28, 0.92)";
    ctx.strokeStyle = "#5ceeff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pk.x - tw * 0.5, cy - 38, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9ef7ff";
    ctx.fillText(lbl, pk.x, cy - 26);
    return;
  } else if (pk.kind === "loot") {
    const artKey = (pk.itemDef && (pk.itemDef.art || pk.itemDef.id)) || "scrap_crate";
    const col = pk.lootColor || "#5ceeff";
    const shortName = pk.itemDef ? pk.itemDef.name.replace(/^PRE-WAR |^MILITARY |^VINTAGE |^RETRO |^ELLAY /, "") : "LOOT";
    if (pk.itemDef && pk.itemDef.cd) { // a Mile Zero CD: gold light beam you can see from down the street
      const beam = ctx.createLinearGradient(0, pk.y - 190, 0, pk.y);
      beam.addColorStop(0, "rgba(255,214,90,0)"); beam.addColorStop(1, `rgba(255,214,90,${0.5 + Math.sin(time * 4) * 0.12})`);
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(pk.x - 44, pk.y - 190); ctx.lineTo(pk.x + 44, pk.y - 190); ctx.lineTo(pk.x + 24, pk.y); ctx.lineTo(pk.x - 24, pk.y); ctx.fill();
    }
    if (drawPaintedItem(artKey, col, pk.itemDef && pk.itemDef.cd ? 62 : 48, shortName)) return;
  } else if (pk.kind === "bomb") {
    const artKey = pk.art || `bomb_${pk.bombType || "frag"}`;
    const col = pk.lootColor || "#ff5c4d";
    const label = `+${pk.qty || 2} ${(pk.shortName || pk.bombType || "BOMB").toUpperCase()}`;
    if (drawPaintedItem(artKey, col, 46, label)) return;
  } else if (pk.kind === "medkit") {
    if (drawPaintedItem("medkit_pack", "#5ce06b", 46, "MEDKIT")) return;
  } else if (pk.kind === "part") { // a piece of the radio tower: you can't miss it
    const y0 = pk.y; if (pk.fall > 0) pk.y -= 620 * (pk.fall / 0.9) ** 1.6;
    const beam = ctx.createLinearGradient(0, y0 - 420, 0, y0); beam.addColorStop(0, "rgba(255,206,80,0)"); beam.addColorStop(1, `rgba(255,206,80,${0.5 + Math.sin(time * 5) * 0.14})`);
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(pk.x - 70, y0 - 420); ctx.lineTo(pk.x + 70, y0 - 420); ctx.lineTo(pk.x + 38, y0); ctx.lineTo(pk.x - 38, y0); ctx.fill();
    const done = drawPaintedItem(pk.part.art, "#ffc845", 84, `TOWER PART ${pk.part.num} OF 7`); pk.y = y0;
    if (done) return;
  } else if (pk.kind === "hot") { // rare loot that vanishes: grab it quick
    drawHotLootRing(ctx, pk, time);
    if (drawPaintedItem("fusion_cell", "#ffb52e", 44, `GRAB IT! +${TUNE.hotLootVials}`)) return;
  } else if (pk.kind === "rapid") {
    if (drawPaintedItem("plasma_barrel", "#5ceeff", 48, "TRIPLE BLASTER")) return;
  } else if (pk.kind === "shield") {
    if (drawPaintedItem("shield_cell", "#67e878", 44, "SHIELD")) return;
  } else if (pk.kind === "mega") {
    if (drawPaintedItem("super_battery", "#ffae36", 46, "2× POWER")) return;
  } else if (pk.kind !== "badge") {
    // Glowing Cyan Water Vial resting right on the street!
    if (drawPaintedItem("water_vial", "#38e8ff", 40, "WATER VIAL")) return;
  }

  const y = pk.y - 18;
  ctx.save();
  if (pk.kind === "medkit") {
    const glow = ctx.createRadialGradient(pk.x, y, 2, pk.x, y, 32);
    glow.addColorStop(0, "rgba(92, 224, 107, 0.65)");
    glow.addColorStop(1, "rgba(92, 224, 107, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4f7fa";
    ctx.strokeStyle = "#2b7a38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pk.x - 16, y - 13, 32, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2ecc40";
    ctx.fillRect(pk.x - 3.5, y - 9, 7, 18);
    ctx.fillRect(pk.x - 9, y - 3.5, 18, 7);
  } else if (pk.kind === "rapid") {
    // ⚡ Triple Rapid Blaster Power-Up
    const glow = ctx.createRadialGradient(pk.x, y, 3, pk.x, y, 34);
    glow.addColorStop(0, "rgba(92, 238, 255, 0.72)");
    glow.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0e2b38";
    ctx.strokeStyle = "#5ceeff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pk.x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lightning bolt icon
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(pk.x + 2, y - 10);
    ctx.lineTo(pk.x - 6, y + 1);
    ctx.lineTo(pk.x, y + 1);
    ctx.lineTo(pk.x - 2, y + 10);
    ctx.lineTo(pk.x + 6, y - 1);
    ctx.lineTo(pk.x, y - 1);
    ctx.closePath();
    ctx.fill();
  } else if (pk.kind === "shield") {
    // 🛡️ Energy Shield Power-Up
    const glow = ctx.createRadialGradient(pk.x, y, 3, pk.x, y, 34);
    glow.addColorStop(0, "rgba(102, 240, 138, 0.7)");
    glow.addColorStop(1, "rgba(102, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#123320";
    ctx.strokeStyle = "#67e878";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pk.x, y - 16);
    ctx.lineTo(pk.x + 14, y - 10);
    ctx.lineTo(pk.x + 12, y + 5);
    ctx.lineTo(pk.x, y + 16);
    ctx.lineTo(pk.x - 12, y + 5);
    ctx.lineTo(pk.x - 14, y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a9f596";
    ctx.beginPath();
    ctx.arc(pk.x, y - 1, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pk.kind === "mega") {
    // 🔥 2× Super Power-Up
    const glow = ctx.createRadialGradient(pk.x, y, 3, pk.x, y, 36);
    glow.addColorStop(0, "rgba(255, 174, 54, 0.78)");
    glow.addColorStop(1, "rgba(255, 100, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pk.x, y);
    ctx.rotate(time * 2.2);
    ctx.fillStyle = "#ffae36";
    ctx.strokeStyle = "#fff4cc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 16 : 7;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pk.kind === "badge") {
    // Collectible Golden Feathered Freedom Badge!
    const pulse = 0.85 + Math.sin(time * 7) * 0.15;
    const glow = ctx.createRadialGradient(pk.x, y, 4, pk.x, y, 42 * pulse);
    glow.addColorStop(0, "rgba(255, 240, 150, 0.92)");
    glow.addColorStop(0.5, "rgba(255, 190, 45, 0.45)");
    glow.addColorStop(1, "rgba(255, 160, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 42 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pk.x, y);
    const spinW = 0.72 + Math.abs(Math.cos(time * 3.2)) * 0.28;
    ctx.scale(spinW, 1);

    // Golden twin freedom wings
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#5c3908";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -6);
    ctx.lineTo(-9, -12);
    ctx.lineTo(-9, 6);
    ctx.lineTo(-20, 4);
    ctx.closePath();
    ctx.moveTo(24, -6);
    ctx.lineTo(9, -12);
    ctx.lineTo(9, 6);
    ctx.lineTo(20, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central medallion crest & star
    ctx.fillStyle = "#ffae36";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff8dc";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 8 : 3.5;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (pk.kind === "flamethrower") {
    // Rare Pressurized Wasteland Flamethrower Pickup!
    const cy = pk.y - 24;
    const glow = ctx.createRadialGradient(pk.x, cy, 4, pk.x, cy, 42);
    glow.addColorStop(0, "rgba(255, 195, 70, 0.85)");
    glow.addColorStop(0.55, "rgba(255, 92, 32, 0.42)");
    glow.addColorStop(1, "rgba(255, 60, 18, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(pk.x, cy);
    ctx.rotate(-0.14 + Math.sin(time * 4.5) * 0.06);
    // Red fuel tank cylinder
    ctx.fillStyle = "#d93626";
    ctx.strokeStyle = "#181a1f";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-26, -11, 28, 16, 6);
    ctx.fill();
    ctx.stroke();
    // Brass nozzle pipe + pilot flame
    ctx.fillStyle = "#525b66";
    ctx.fillRect(0, -6, 26, 8);
    ctx.strokeRect(0, -6, 26, 8);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(31, -2, 6 + Math.sin(time * 28) * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = "MIST BLASTER!";
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = "rgba(22, 10, 8, 0.92)";
    ctx.strokeStyle = "#ff9f2e";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pk.x - tw * 0.5, cy - 40, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.fillText(lbl, pk.x, cy - 28);
    ctx.restore();
    return;
  } else if (pk.kind === "repulsor") {
    // 360° Repulsor Shock-Core Pickup (+3 Instant Anti-Swarm Repulsor Blasts!)
    const cy = pk.y - 24 + Math.sin(time * 5.5) * 3;
    const glow = ctx.createRadialGradient(pk.x, cy, 4, pk.x, cy, 40);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    glow.addColorStop(0.45, "rgba(92, 238, 255, 0.72)");
    glow.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(pk.x, cy, 15 + Math.sin(time * 10) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#5ceeff";
    ctx.beginPath();
    ctx.arc(pk.x, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = "💥 REPULSOR ×3";
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = "rgba(8, 18, 28, 0.92)";
    ctx.strokeStyle = "#5ceeff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(pk.x - tw * 0.5, cy - 38, tw, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9ef7ff";
    ctx.fillText(lbl, pk.x, cy - 26);
    ctx.restore();
    return;
  } else if (pk.kind === "loot") {
    // Vivid full-color collectible wasteland scavenge item (40-item pool!)
    const col = pk.lootColor || "#5ceeff";
    const pulse = 0.8 + Math.sin(time * 6 + pk.x * 0.03) * 0.2;
    const glow = ctx.createRadialGradient(pk.x, y, 2, pk.x, y, 34 * pulse);
    glow.addColorStop(0, `${col}bb`);
    glow.addColorStop(1, `${col}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rugged colored scavenge capsule
    ctx.fillStyle = "#0e1e2e";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(pk.x - 16, y - 14, 32, 28, 8);
    ctx.fill();
    ctx.stroke();

    // Inner bright color gem + sparkle
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pk.x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(pk.x - 2, y - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp mini item tag above collectible
    if (pk.itemDef && pk.itemDef.name) {
      const shortTag = pk.itemDef.name.split(" ").slice(-1)[0];
      ctx.font = "900 9px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8, 16, 26, 0.82)";
      const tw = ctx.measureText(shortTag).width + 10;
      ctx.beginPath();
      ctx.roundRect(pk.x - tw * 0.5, y - 28, tw, 12, 4);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.fillText(shortTag, pk.x, y - 19);
    }
  } else {
    // Glowing Cyan Water Vial (Ellay's precious trade currency!)
    const glow = ctx.createRadialGradient(pk.x, y, 2, pk.x, y, 26);
    glow.addColorStop(0, "rgba(56, 232, 255, 0.72)");
    glow.addColorStop(1, "rgba(56, 232, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pk.x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    // Glass vial cylinder
    ctx.fillStyle = "#c9894b";
    ctx.fillRect(pk.x - 4, y - 16, 8, 5);
    ctx.fillStyle = "#19b5eb";
    ctx.strokeStyle = "#b8f4ff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(pk.x - 7, y - 11, 14, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(pk.x - 4, y - 8, 2.5, 14);
  }
  ctx.restore();
}

function drawExplosiveBarrel(ctx, assets, b, time) {
  ctx.save();
  const cx = b.x + b.w * 0.5;
  const footY = b.y + b.h;
  // Soft elliptical contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
  ctx.beginPath();
  ctx.ellipse(cx, footY + 2, b.w * 0.62, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = assets && assets.props && assets.props.barrel;
  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = Math.max(b.h + 16, 74);
    const drawW = (img.naturalWidth / img.naturalHeight) * drawH;
    // Subtle volatile red-amber warning pulse halo
    const pulse = 0.22 + Math.sin(time * 7 + b.x) * 0.14;
    const glow = ctx.createRadialGradient(cx, footY - drawH * 0.45, 6, cx, footY - drawH * 0.45, drawW * 0.72);
    glow.addColorStop(0, `rgba(255, 130, 36, ${pulse.toFixed(2)})`);
    glow.addColorStop(1, "rgba(255, 60, 12, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, footY - drawH * 0.45, drawW * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(img, cx - drawW * 0.5, footY - drawH + 3, drawW, drawH);
    ctx.restore();
    return;
  }

  // Fallback metallic fuel drum if sprite still loading
  const grad = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
  grad.addColorStop(0, "#7c1414");
  grad.addColorStop(0.35, "#e0312b");
  grad.addColorStop(0.7, "#b31c18");
  grad.addColorStop(1, "#5c0e0e");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#180a0a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawThemedChapterBackdrop(ctx, theme, cameraX, time, W, H) {
  ctx.save();
  if (theme === "subway") {
    // Chapter 2: Moody emerald/cyan neon Flooded Subways!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#091216");
    sky.addColorStop(0.65, "#102429");
    sky.addColorStop(1, "#0b362b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Arched underground subway tunnel ribs
    const ribSpacing = 260;
    const off = (cameraX * 0.35) % ribSpacing;
    ctx.strokeStyle = "#1c333b";
    ctx.lineWidth = 22;
    for (let x = -ribSpacing; x < W + ribSpacing; x += ribSpacing) {
      const rx = x - off;
      ctx.beginPath();
      ctx.arc(rx + ribSpacing * 0.5, 310, 145, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#132228";
      ctx.fillRect(rx - 14, 180, 28, H);
      // Glowing cyan/green fluorescent metro tube light
      ctx.fillStyle = "rgba(75, 240, 180, 0.72)";
      ctx.fillRect(rx + ribSpacing * 0.5 - 42, 162, 84, 5);
    }

    // Shimmering toxic green floodwater at bottom of pits!
    const toxicGrad = ctx.createLinearGradient(0, GROUND_Y + 35, 0, H);
    toxicGrad.addColorStop(0, "rgba(62, 235, 130, 0.55)");
    toxicGrad.addColorStop(1, "rgba(18, 95, 58, 0.92)");
    ctx.fillStyle = toxicGrad;
    ctx.fillRect(0, GROUND_Y + 35, W, H - GROUND_Y);
  } else if (theme === "docks") {
    // Chapter 3: Midnight Rain-Soaked Shadow-Cat Docks!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#080f1f");
    sky.addColorStop(0.58, "#13233b");
    sky.addColorStop(1, "#0b1a29");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Misty full moon glow
    const moon = ctx.createRadialGradient(980, 115, 12, 980, 115, 160);
    moon.addColorStop(0, "rgba(220, 240, 255, 0.45)");
    moon.addColorStop(1, "rgba(120, 175, 225, 0)");
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(980, 115, 160, 0, Math.PI * 2);
    ctx.fill();

    // Distant silhouetted shipyard gantry cranes with blinking red warning lights
    const crSpacing = 440;
    const off = (cameraX * 0.25) % crSpacing;
    for (let x = -crSpacing; x < W + crSpacing; x += crSpacing) {
      const cx = x - off;
      ctx.fillStyle = "#0c1524";
      ctx.fillRect(cx + 90, 145, 24, 440);
      ctx.fillRect(cx + 185, 145, 24, 440);
      ctx.fillRect(cx + 45, 135, 280, 18);
      ctx.fillStyle = Math.sin(time * 5 + x) > 0 ? "#ff3b30" : "#5e1410";
      ctx.beginPath();
      ctx.arc(cx + 102, 130, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Slanting midnight storm rain streaks
    ctx.strokeStyle = "rgba(165, 215, 255, 0.26)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 60; i++) {
      const rx = ((i * 89 - time * 260) % W + W) % W;
      const ry = ((i * 53 + time * 640) % H + H) % H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 26);
      ctx.stroke();
    }
  } else if (theme === "factory") {
    // Chapter 4: Socrates's Steampunk Clockwork Foundry!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1c120a");
    sky.addColorStop(0.65, "#331e0f");
    sky.addColorStop(1, "#5c240c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Giant slowly rotating brass clockwork gears in the background!
    const gearSpacing = 380;
    const off = (cameraX * 0.28) % gearSpacing;
    for (let i = -1; i <= 5; i++) {
      const gx = i * gearSpacing - off + 160;
      const gy = i % 2 === 0 ? 250 : 370;
      const r = i % 2 === 0 ? 115 : 85;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate((i % 2 === 0 ? 1 : -1) * time * 0.38);
      ctx.fillStyle = "rgba(168, 120, 44, 0.22)";
      ctx.strokeStyle = "rgba(218, 166, 68, 0.34)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const teeth = 14;
      for (let t = 0; t < teeth * 2; t++) {
        const rad = t % 2 === 0 ? r : r - 16;
        const a = (t * Math.PI) / teeth;
        if (t === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Molten orange foundry lava glow underneath chasms
    const lava = ctx.createLinearGradient(0, GROUND_Y + 25, 0, H);
    lava.addColorStop(0, "rgba(255, 130, 28, 0.62)");
    lava.addColorStop(1, "rgba(205, 45, 14, 0.95)");
    ctx.fillStyle = lava;
    ctx.fillRect(0, GROUND_Y + 25, W, H - GROUND_Y);
  } else {
    // Chapter 5: Caliban's Sky-Fortress Dreadnought high above storm clouds!
    const flashLightning = false; // no full-screen flashes
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, flashLightning ? "#4f3a6b" : "#180d26");
    sky.addColorStop(0.55, flashLightning ? "#73426e" : "#3a1b3d");
    sky.addColorStop(1, "#6e2c26");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Fast-scrolling billowing storm clouds below the flying ironclad dreadnought
    ctx.fillStyle = "rgba(225, 165, 150, 0.16)";
    for (let i = 0; i < 12; i++) {
      const cx = (((i * 220 - time * 95 - cameraX * 0.2) % (W + 400)) + (W + 400)) % (W + 400) - 200;
      const cy = 480 + (i % 3) * 58;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 170, 48, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant rotating airship engine turbines
    const engOff = (cameraX * 0.3) % 520;
    for (let x = -520; x < W + 520; x += 520) {
      const ex = x - engOff + 220;
      ctx.fillStyle = "rgba(24, 28, 38, 0.72)";
      ctx.beginPath();
      ctx.roundRect(ex - 48, 170, 96, 160, 20);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 120, 60, 0.55)";
      ctx.fillRect(ex - 32, 326, 64, 18 + Math.sin(time * 24) * 6);
    }
  }
  ctx.restore();
}

function drawThemedWorldMidground(ctx, theme, cameraX, time, W, assets = null) {
  // For Level 4 (Clockwork Factory), blend the real industrial Factory facade subtly along the foundry street!
  if (theme === "factory" && assets && assets.exteriors && assets.exteriors.factory) {
    const fw = 1280;
    const startIdx = Math.max(0, Math.floor((cameraX - 100) / fw));
    const endIdx = Math.ceil((cameraX + W + 100) / fw);
    ctx.save();
    ctx.globalAlpha = 0.42;
    for (let idx = startIdx; idx <= endIdx; idx++) {
      ctx.drawImage(assets.exteriors.factory, idx * fw, -10, fw + 2, 710);
    }
    ctx.restore();
  }
  // Architectural support pillars & industrial girders matching each non-city chapter
  const step = 420;
  const start = Math.floor((cameraX - step) / step) * step;
  const end = cameraX + W + step;
  ctx.save();
  for (let x = start; x <= end; x += step) {
    if (theme === "subway") {
      ctx.fillStyle = "#162a30";
      ctx.fillRect(x, 120, 38, GROUND_Y - 120);
      ctx.fillStyle = "#22454e";
      ctx.fillRect(x + 6, 120, 8, GROUND_Y - 120);
      ctx.fillStyle = "#132226";
      ctx.fillRect(x - 10, 140, 58, 22);
    } else if (theme === "docks") {
      // Stacked shipyard cargo containers in midground silhouette
      ctx.fillStyle = (Math.abs(x / step) % 2 === 0) ? "rgba(32, 54, 74, 0.75)" : "rgba(68, 38, 36, 0.72)";
      ctx.strokeStyle = "#0b121c";
      ctx.lineWidth = 2;
      ctx.fillRect(x, GROUND_Y - 150, 210, 150);
      ctx.strokeRect(x, GROUND_Y - 150, 210, 150);
    } else if (theme === "factory") {
      // Riveted iron foundry furnace columns
      ctx.fillStyle = "#2b1c12";
      ctx.fillRect(x, 90, 48, GROUND_Y - 90);
      ctx.fillStyle = "rgba(255, 160, 50, 0.45)";
      ctx.fillRect(x + 12, 220, 24, 48);
    } else {
      // Sky-fortress riveted armored deck bulkheads & glowing crimson beacon windows
      ctx.fillStyle = "rgba(32, 34, 46, 0.78)";
      ctx.fillRect(x, GROUND_Y - 220, 130, 220);
      ctx.fillStyle = "rgba(255, 80, 90, 0.55)";
      ctx.fillRect(x + 28, GROUND_Y - 170, 74, 22);
    }
  }
  ctx.restore();
}

function drawEnemy(ctx, assets, en, time) {
  if (en.flankWaiting) return;
  ctx.save();
  const flash = en.hitFlash > 0;

  if (
    en.type === "roach" || en.type === "ant" || en.type === "mantis" ||
    en.type === "centipede" || en.type === "scorpion" || en.type === "beetle" || en.type === "wasp"
  ) {
    drawGiantInsect(ctx, assets, en, time, flash);
    ctx.restore();
    return;
  }

  // Indoor Clockwork Spider (supports dynamic bugScale from tiny juveniles to giant brood-mothers!)
  if (en.type === "spider") {
    const bSc = en.bugScale || 1.0;
    const footX = en.cx;
    const footY = en.y + en.h;
    if (en.onGround) {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(footX, footY + 2, 38 * bSc, 6 * bSc, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const drawY = en.ambushState === "ceiling" ? en.y + 4 : footY + 3;
    const cyc = ["run0", "run1", "run2", "run3"];
    const fr = Math.abs(en.vx || 0) > 20 ? cyc[Math.floor(en.runAnimTime || 0) % 4] : "idle";
    assets.drawSpriteFrame(ctx, "spider", fr, footX, drawY, {
      facing: en.facing || -1,
      scale: 0.48 * bSc,
      scaleY: en.ambushState === "ceiling" ? -1 : 1,
      rotation: en.ambushState === "wallcrawl" ? (en.wallTilt || 0.22) * en.facing : 0,
      tintAlpha: flash ? 0.78 : 0
    });
    ctx.restore();
    return;
  }

  const real = { x: en.x, y: en.y, w: en.w, h: en.h };
  const sz = en.sz || 1;
  if (sz !== 1) {
    const fx = en.cx, fy = en.y + en.h;
    ctx.translate(fx, fy); ctx.scale(sz, sz); ctx.translate(-fx, -fy);
    en.w = real.w / sz; en.h = real.h / sz; en.x = fx - en.w * 0.5; en.y = fy - en.h;
  }

  if (
    en.type === "riot" || en.type === "panther" ||
    en.type === "catTrooper" || en.type === "brute" || en.type === "ferret" ||
    en.type === "saboteur" || en.type === "scout" ||
    en.type === "mongrel" || en.type === "cricket" || en.type === "tomcat" ||
    en.type === "welderWasp" || en.type === "toad" || en.type === "mole" ||
    en.type === "buzzard" || en.type === "tortoise" || en.type === "staticSpider" ||
    en.type === "chainWolf" ||
    en.type === "tireBruiser" || en.type === "pollenBeetle" || en.type === "riotLynx" ||
    en.type === "drillDrone" || en.type === "hazmatNewt" || en.type === "greaseRat" ||
    en.type === "tinPigeon" || en.type === "armadillo" || en.type === "tarantula" || en.type === "pipeBadger"
  ) {
    const footX = en.cx;
    const footY = en.y + en.h;
    const sheetKey =
      en.type === "riot" ? "rat" :
      en.type === "catTrooper" ? "cat" :
      en.skin ? en.skin :
      en.type === "brute" ? "henchBrute" :
      en.type === "ferret" ? "henchFerret" :
      en.type === "saboteur" ? "henchSaboteur" :
      en.type === "scout" ? "henchScout" :
      en.type === "mongrel" ? "henchMongrel" :
      en.type === "cricket" ? "henchCricket" :
      en.type === "tomcat" ? "henchTomcat" :
      en.type === "welderWasp" ? "henchWelder" :
      en.type === "toad" ? "henchToad" :
      en.type === "mole" ? "henchMole" :
      en.type === "buzzard" ? "henchBuzzard" :
      en.type === "tortoise" ? "henchTortoise" :
      en.type === "staticSpider" ? "henchStatic" :
      en.type === "chainWolf" ? "henchWolf" :
      en.type === "tireBruiser" ? "henchTire" :
      en.type === "pollenBeetle" ? "henchPollen" :
      en.type === "riotLynx" ? "henchLynx" :
      en.type === "drillDrone" ? "henchDrill" :
      en.type === "hazmatNewt" ? "henchNewt" :
      en.type === "greaseRat" ? "henchGrease" :
      en.type === "tinPigeon" ? "henchPigeon" :
      en.type === "armadillo" ? "henchArmadillo" :
      en.type === "tarantula" ? "henchTarantula" :
      en.type === "pipeBadger" ? "henchBadger2" : en.type;
    const spriteScale = thugScale(en); // sizes live in js/entities.js (THUG)
    const shadowRx =
      en.type === "brute" || en.type === "toad" || en.type === "tortoise" || en.type === "tireBruiser" || en.type === "pipeBadger" ? 48 :
      en.type === "catTrooper" || en.type === "welderWasp" || en.type === "riotLynx" ? 44 :
      en.type === "spider" ? 44 : 32;

    // Grounded contact shadow or hovering thruster/wing shimmer for flying henchmen!
    const catDrawn = en.type === "tomcat" && !en.skin && !(en.glueTimer > 0) && drawTomcat(ctx, en, time, footX, footY, spriteScale, flash);
    if (en.type === "tomcat" || en.type === "drillDrone" || en.type === "tinPigeon") {
      if (en.type === "tomcat" && !catDrawn) {
        const flk = 0.8 + Math.sin(time * 40 + en.id) * 0.22;
        const jetX = footX - en.facing * 24;
        const jetY = footY - 22;
        const jg = ctx.createRadialGradient(jetX, jetY, 3, jetX, jetY + 12, 34 * flk);
        jg.addColorStop(0, "rgba(255, 240, 175, 0.92)");
        jg.addColorStop(0.5, "rgba(255, 130, 32, 0.55)");
        jg.addColorStop(1, "rgba(255, 60, 16, 0)");
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.arc(jetX, jetY + 10, 34 * flk, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (en.onGround) {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(footX, footY + 2, shadowRx, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (en.ambushState === "wallcrawl") {
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.ellipse(footX, en.cy + 16, shadowRx * 0.85, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    en.drawScale = spriteScale;
    const drawY = en.ambushState === "ceiling" ? en.y + 4 : footY + 3;
    const glueShakeX = en.glueTimer > 0 ? Math.sin((en.glueStrugglePhase || time * 26)) * 4.5 : 0;
    const glueTilt = en.glueTimer > 0 ? Math.sin((en.glueStrugglePhase || time * 26) * 0.85) * 0.12 : 0;
    const isMoving = Math.abs(en.vx || 0) > 24 && !(en.still > 0.1) && (en.onGround || en.type === "tomcat" || en.type === "drillDrone" || en.type === "tinPigeon");
    const isFlyingHench = en.type === "tomcat" || en.type === "drillDrone" || en.type === "tinPigeon";
    const isRunning = Boolean(en.isRunning && isMoving);

    const animClock = isRunning ? (en.runAnimTime || 0) : (en.walkAnimTime || en.runAnimTime || 0);
    const phase = animClock * Math.PI * 0.52;
    const strideBob = isFlyingHench
      ? Math.sin(time * 6.5 + en.id) * 5.0
      : isMoving
        ? Math.abs(Math.sin(phase)) * (isRunning ? 3.8 : 2.2)
        : Math.sin(time * 3.4 + en.id) * 1.0;

    const drawOpts = {
      facing: en.facing || -1,
      scale: spriteScale,
      scaleX: 1,
      scaleY: (en.ambushState === "ceiling" ? -1 : 1),
      rotation: glueTilt,
      tintAlpha: flash ? 0.78 : 0
    };

    let drawn = catDrawn;
    if (catDrawn) { /* the jetpack cat has his own poses */ }
    else if ((en.turnTimer || 0) > 0 && en.punchTimer <= 0) {
      // Smooth 5-frame Turnaround Cycle (turn0 = 3/4 Right -> turn2 = Front Pivot -> turn4 = 3/4 Left)!
      const turnFrames = ["turn0", "turn1", "turn2", "turn3", "turn4"];
      const tProg = 1 - Math.max(0, Math.min(1, en.turnTimer / (en.turnDuration || 0.22)));
      const tPos = en.facing === -1 ? (tProg * 4) : ((1 - tProg) * 4);
      const tIdx = Math.max(0, Math.min(4, Math.round(tPos)));
      drawn = assets.drawSpriteFrame(ctx, sheetKey, turnFrames[tIdx], footX + glueShakeX, drawY - strideBob * 0.5, {
        ...drawOpts,
        facing: 1
      });
    } else if (en.punchTimer > 0) {
      // 4-Frame Gun Fire / Recoil / Attack Cycle!
      const dur = en.punchDuration || 0.34;
      const prog = Math.max(0, Math.min(0.999, 1 - en.punchTimer / dur));
      const atkFrame = `atk${Math.min(3, Math.floor(prog * 4))}`;
      drawn = assets.drawSpriteFrame(ctx, sheetKey, atkFrame, footX + glueShakeX, drawY, drawOpts);
    } else if (isMoving || isFlyingHench) {
      // Full 6-Frame Sprint RUN Cycle when chasing/aggro, or 6-Frame Patrol WALK Cycle when patrolling!
      const cycle = isRunning
        ? ["run0", "run1", "run2", "run3", "run4", "run5"]
        : ["walk0", "walk1", "walk2", "walk3", "walk4", "walk5"];
      const idx = Math.floor(Math.max(0, animClock)) % 6;
      drawn = assets.drawSpriteFrame(ctx, sheetKey, cycle[idx], footX + glueShakeX, drawY - strideBob, drawOpts);
    } else {
      drawn = assets.drawSpriteFrame(ctx, sheetKey, "idle", footX + glueShakeX, drawY, drawOpts);
    }
    // Zero black-box fallback: if a henchman sheet is ever still decoding, fall back cleanly to an already-loaded villain sheet!
    if (!drawn) {
      const fbKey = en.type === "brute" || en.type === "toad" || en.type === "tortoise" ? "cat" : en.type === "ferret" || en.type === "chainWolf" ? "panther" : "rat";
      drawn = assets.drawSpriteFrame(ctx, fbKey, "idle", footX, drawY, { ...drawOpts, scale: 0.46 });
    }
    // Subtle cyan shield-guard shimmer in front of Junkyard Mongrel & Riot-Shield Lynx!
    if ((en.type === "mongrel" || en.type === "riotLynx") && en.shieldUp) {
      ctx.strokeStyle = en.shieldHp === 1 ? "rgba(255, 190, 90, 0.9)" : "rgba(125, 249, 255, 0.85)"; // orange once it is cracked
      ctx.lineWidth = en.type === "riotLynx" ? 6 : 3;
      ctx.beginPath();
      ctx.arc(footX + en.facing * 26, en.cy - 4, 24, en.facing > 0 ? -1.1 : Math.PI - 1.1, en.facing > 0 ? 1.1 : Math.PI + 1.1);
      ctx.stroke();
    }
  } else if (en.type === "drone") {
    // 3D Pixar-Style Syndicate Hover Attack Drone!
    const bob = Math.sin(time * 5.2 + en.cx * 0.01) * 4;
    ctx.translate(en.cx, en.cy + bob);
    ctx.scale(en.facing, 1);

    const droneImg = assets && assets.enemyDrone;
    if (droneImg && droneImg.complete && droneImg.naturalWidth > 0) {
      const drawW = 88;
      const drawH = drawW * (droneImg.naturalHeight / droneImg.naturalWidth);
      const tilt = Math.max(-0.14, Math.min(0.14, (en.vx || 0) * 0.00055));
      ctx.rotate(tilt);

      // Animated cyan thruster flare under side repulsors
      const flk = 0.8 + Math.sin(time * 36 + en.id) * 0.25;
      const thrustGrad = ctx.createRadialGradient(-20, 14, 2, -20, 16, 22 * flk);
      thrustGrad.addColorStop(0, "rgba(190, 250, 255, 0.92)");
      thrustGrad.addColorStop(0.5, "rgba(72, 210, 255, 0.48)");
      thrustGrad.addColorStop(1, "rgba(72, 210, 255, 0)");
      ctx.fillStyle = thrustGrad;
      ctx.beginPath();
      ctx.arc(-20, 16, 22 * flk, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(droneImg, -drawW * 0.5, -drawH * 0.52, drawW, drawH);

      // Pulsing crimson optical scanner lens glint
      const eyeGlow = ctx.createRadialGradient(14, -2, 1, 14, -2, 14 + Math.sin(time * 12) * 3);
      eyeGlow.addColorStop(0, "rgba(255, 90, 70, 0.72)");
      eyeGlow.addColorStop(1, "rgba(255, 40, 20, 0)");
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(14, -2, 16, 0, Math.PI * 2);
      ctx.fill();

      if (flash && assets.flashSheets && assets.flashSheets.enemyDrone) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(assets.flashSheets.enemyDrone, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
      }
    } else {
      const thr = 10 + Math.sin(time * 28) * 4;
      ctx.fillStyle = "#ff8c2e";
      ctx.beginPath();
      ctx.moveTo(-10, 16);
      ctx.lineTo(0, 16 + thr);
      ctx.lineTo(10, 16);
      ctx.fill();
      ctx.fillStyle = flash ? "#fff4d6" : "#3a4350";
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff3b30";
      ctx.beginPath();
      ctx.arc(13, 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (en.type === "turret") {
    // Sentry gun on a tripod. The barrels glow right after a shot.
    const img = doorArt("turret"), hot = en.fireTimer > 1.5 && en.fireTimer < 1.95, warm = en.fireTimer < 0.3;
    ctx.translate(en.cx, en.y + en.h);
    ctx.fillStyle = "rgba(0,0,0,0.36)"; ctx.beginPath(); ctx.ellipse(0, 3, 46, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(en.facing, 1);
    if (img) {
      const put = () => ctx.drawImage(img, hot ? 216 : 0, 0, 216, 272, -46 - (hot ? (en.fireTimer - 1.5) * 12 : 0), -132, 108, 136);
      put();
      if (flash) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; put(); }
      else if (warm) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,120,40,${0.7 - en.fireTimer * 2})`; ctx.beginPath(); ctx.arc(44, -101, 9, 0, 7); ctx.fill(); }
    }
  }

  Object.assign(en, real);
  ctx.restore();

  if (en.hp < en.maxHp && en.hp > 0) {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(en.cx - 16, en.y - 12, 32, 5);
    ctx.fillStyle = "#ff5436";
    ctx.fillRect(en.cx - 15, en.y - 11, 30 * (en.hp / en.maxHp), 3);
  }

  // Visual Tactical Bomb Status Effects on Enemies (Cryo Ice Block, EMP Lightning Stun, Napalm Flames!)
  if (en.freezeTimer > 0) {
    ctx.save();
    const pad = 10;
    const iceGrad = ctx.createLinearGradient(en.x - pad, en.y - pad, en.x + en.w + pad, en.y + en.h + 4);
    iceGrad.addColorStop(0, "rgba(180, 248, 255, 0.56)");
    iceGrad.addColorStop(0.5, "rgba(68, 212, 255, 0.42)");
    iceGrad.addColorStop(1, "rgba(18, 128, 198, 0.58)");
    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = "#b8fbff";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(en.x - pad + 8, en.y - pad);
    ctx.lineTo(en.x + en.w + pad - 6, en.y - pad + 4);
    ctx.lineTo(en.x + en.w + pad + 4, en.y + en.h * 0.45);
    ctx.lineTo(en.x + en.w + pad - 2, en.y + en.h + 4);
    ctx.lineTo(en.x - pad, en.y + en.h + 4);
    ctx.lineTo(en.x - pad - 4, en.y + en.h * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular ice gleam streaks
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(en.x, en.y + 8);
    ctx.lineTo(en.x + 18, en.y + 26);
    ctx.moveTo(en.x + en.w - 14, en.y + 18);
    ctx.lineTo(en.x + en.w - 4, en.y + 34);
    ctx.stroke();

    ctx.font = "900 10px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#b8fbff";
    ctx.fillText("❄ FROZEN (+50% DMG)", en.cx, en.y - 18);
    ctx.restore();
  }

  if (en.stunTimer > 0) {
    ctx.save();
    ctx.strokeStyle = Math.floor(time * 24) % 2 === 0 ? "#d580ff" : "#5ceeff";
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 3; k++) {
      const sy = en.y + 12 + k * (en.h * 0.28);
      ctx.beginPath();
      ctx.moveTo(en.x - 8, sy);
      ctx.lineTo(en.cx - 8, sy + Math.sin(time * 42 + k * 2) * 11);
      ctx.lineTo(en.cx + 10, sy - Math.cos(time * 38 + k) * 11);
      ctx.lineTo(en.x + en.w + 8, sy + 2);
      ctx.stroke();
    }
    ctx.font = "900 10px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#e2a8ff";
    ctx.fillText(en.dazed ? "DAZED" : "⚡ EMP STUNNED", en.cx, en.y - (en.freezeTimer > 0 ? 30 : 18));
    ctx.restore();
  }

  if (en.burnTimer > 0 && en.misted) drawMisted(ctx, en.cx, en.y + en.h, en.w, en.h, time);
  else if (en.burnTimer > 0) {
    ctx.save();
    for (let f = 0; f < 4; f++) {
      const fx = en.x + 12 + (f / 3) * (en.w - 24);
      const fh = 22 + Math.sin(time * 22 + f * 1.9) * 9;
      ctx.fillStyle = f % 2 === 0 ? "rgba(255, 110, 26, 0.85)" : "rgba(255, 209, 102, 0.85)";
      ctx.beginPath();
      ctx.moveTo(fx - 7, en.y + en.h - 4);
      ctx.quadraticCurveTo(fx, en.y + en.h - fh - 16, fx + 7, en.y + en.h - 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (en.glueTimer > 0) {
    drawGlueOverlay(ctx, en, time, false);
  }
}

// === STICKY GLUE BOMB STRUGGLE & STRETCHING WEB OVERLAY (Enemies AND Bosses!) ===
function drawGlueOverlay(ctx, target, time, isBoss = false) {
  if (!target || !(target.glueTimer > 0)) return;
  const cx = target.cx ?? (target.x + target.w * 0.5);
  const footY = target.y + target.h;
  const shake = Math.sin(time * 32) * (isBoss ? 7 : 5);
  const rx = Math.max(36, target.w * 0.54);

  ctx.save();
  // Glossy amber adhesive puddle anchoring feet to the street!
  const pudGrad = ctx.createRadialGradient(cx, footY + 2, 4, cx, footY + 2, rx * 1.15);
  pudGrad.addColorStop(0, "rgba(255, 224, 92, 0.92)");
  pudGrad.addColorStop(0.6, "rgba(245, 174, 24, 0.78)");
  pudGrad.addColorStop(1, "rgba(180, 110, 10, 0)");
  ctx.fillStyle = pudGrad;
  ctx.beginPath();
  ctx.ellipse(cx, footY + 2, rx * 1.12, isBoss ? 22 : 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stretching rubbery amber glue strands tugging against the struggling body!
  ctx.strokeStyle = "rgba(255, 214, 72, 0.88)";
  ctx.lineWidth = isBoss ? 5.5 : 3.4;
  ctx.lineCap = "round";
  const strands = isBoss ? 7 : 5;
  for (let i = 0; i < strands; i++) {
    const f = (i / (strands - 1)) - 0.5;
    const anchorX = cx + f * rx * 1.5;
    const bodyX = cx + shake + f * (target.w * 0.62);
    const bodyY = target.y + target.h * (0.34 + (i % 3) * 0.22);
    ctx.beginPath();
    ctx.moveTo(anchorX, footY + 2);
    ctx.quadraticCurveTo((anchorX + bodyX) * 0.5 - shake * 0.8, (footY + bodyY) * 0.5, bodyX, bodyY);
    ctx.stroke();
    // Glossy sticky goo blob at attachment point
    ctx.fillStyle = "rgba(255, 232, 120, 0.9)";
    ctx.beginPath();
    ctx.arc(bodyX, bodyY, isBoss ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy translucent goo splat across chest/legs
  ctx.fillStyle = "rgba(255, 206, 52, 0.34)";
  ctx.beginPath();
  ctx.ellipse(cx + shake, target.y + target.h * 0.58, target.w * 0.42, target.h * 0.26, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Status banner
  ctx.font = `900 ${isBoss ? 12 : 10}px 'JetBrains Mono', monospace`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe680";
  ctx.fillText(
    isBoss ? `🟡 GLUED! BREAKING FREE (${target.glueTimer.toFixed(1)}s)` : "🟡 GLUED — STRUGGLING!",
    cx,
    target.y - (isBoss ? 22 : 18)
  );
  ctx.restore();
}

// === CINEMATIC BOSS DEFEAT SEQUENCES (Ratini Mech-Break & Flee, Wasp Spiral, Heavy Crash-Falls!) ===
function drawBossDefeatSequence(ctx, assets, seq, time) {
  if (!seq) return;
  ctx.save();
  const alpha = Math.max(0, Math.min(1, seq.life / 0.6));
  ctx.globalAlpha = alpha;

  if (seq.style === "ratini_flee") {
    // 1) The mech shudders, then topples over backwards and lies there smoking (Ratini's seat is empty once he has jumped)
    const out = seq.t > 0.4, fall = Math.max(0, Math.min(1, (seq.t - 0.55) / 0.8)), back = -seq.facing;
    ctx.save();
    ctx.translate(seq.mechX + (seq.t < 0.55 ? Math.sin(seq.t * 90) * 5 : 0) + back * 26, GROUND_Y + 6 - Math.sin(fall * Math.PI * 0.5) * 118 * fall);
    ctx.rotate(back * fall * fall * 1.5);
    ctx.translate(-26 * back, 0); drawRatini(ctx, { facing: seq.facing, pose: 7, empty: out, k: 1.25, spin: time * 14, flash: !out && Math.floor(seq.t * 20) % 2 ? 0.5 : 0 });
    ctx.restore();
    if (fall >= 1) for (let i = 0; i < 6; i++) {
      const k = (seq.t * 0.7 + i / 6) % 1;
      ctx.fillStyle = `rgba(38,42,48,${(1 - k) * 0.5})`;
      ctx.beginPath(); ctx.arc(seq.mechX + back * (90 + i * 45) + Math.sin(seq.t * 3 + i) * 10, GROUND_Y - 60 - k * 150, 14 + k * 36, 0, 7); ctx.fill();
    }
    // 2) Ratini leaps out of the cockpit, lands and runs for it
    if (out) {
      const j = Math.min(1, (seq.t - 0.4) / 0.8), x0 = seq.mechX, air = j < 1;
      const rx = air ? x0 + (seq.landX - x0) * j : seq.x, ry = GROUND_Y + 2 - (air ? 235 * (1 - j) + Math.sin(j * Math.PI) * 130 : 0);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(rx, GROUND_Y + 3, 38, 8, 0, 0, 7); ctx.fill();
      const roll = (seq.t - 0.4) * 460; // the saw blade drops off and rolls away the other way
      if (roll < 1500) drawLooseBlade(ctx, seq.mechX + seq.facing * (170 + roll), GROUND_Y - 54 - Math.max(0, 180 * (1 - (seq.t - 0.4) / 0.28)), seq.facing * roll / 58);
      drawRatiniFoot(ctx, rx, ry + 2, { pose: air ? 4 : seq.t < 1.3 ? 5 : Math.floor(seq.t * 11) % 4 });
      seq.sayX = rx; seq.sayY = ry - 176;
    }
  } else if (seq.style === "wasp_flyaway" || seq.style === "flee_run") {
    const img = seq.imgKey && assets ? assets[seq.imgKey] : null;
    if (img && img.complete && img.naturalWidth > 0) {
      const drawH = seq.drawH || 270;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const bob = seq.style === "wasp_flyaway" ? Math.sin(seq.t * 24) * 14 : Math.abs(Math.sin(seq.t * 18)) * 12;
      ctx.save();
      ctx.translate(seq.x, seq.y - bob);
      ctx.rotate(seq.style === "wasp_flyaway" ? seq.t * 5.2 : 0.14);
      ctx.scale(-1, 1); // Turned around fleeing right!
      ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    }
  } else if (seq.style === "knockout") {
    const at = drawKo(ctx, seq.kind, seq.t, seq.x, GROUND_Y, seq.facing);
    if (at) {
      seq.sayX = at.x + 40 * seq.facing; seq.sayY = at.y;
      if (at.down) for (let s = 0; s < 5; s++) {
        const a = time * 4.6 + s * 1.2566, y = Math.sin(a);
        ctx.fillStyle = "#ffd84d"; ctx.strokeStyle = "#7a4b00"; ctx.lineWidth = 2; ctx.font = `900 ${(17 + y * 4) * (0.6 + at.k * 0.45)}px sans-serif`; ctx.textAlign = "center";
        const sx = at.x + Math.cos(a) * 62 * at.k, sy = GROUND_Y - 165 * at.k + y * 13;
        ctx.strokeText("\u2605", sx, sy); ctx.fillText("\u2605", sx, sy);
      }
    }
  } else if (seq.style === "chair_crash") {
    const img = seq.imgKey && assets ? assets[seq.imgKey] : null, h = seq.drawH || 295, down = seq.hits > 0, lean = seq.facing * (down ? -0.24 : -Math.min(0.24, seq.t * 0.13) + Math.sin(seq.t * 26) * 0.03);
    if (img && img.complete && img.naturalWidth > 0) {
      const w = h * img.naturalWidth / img.naturalHeight;
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(seq.x, GROUND_Y + 5, 130, 14, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(seq.x + (down ? 0 : Math.sin(seq.t * 70) * 3), seq.y + (down ? 18 : 0)); ctx.rotate(lean); ctx.drawImage(img, -w * 0.5, -h, w, h); ctx.restore();
    }
    for (let i = 0; i < 7; i++) {
      const k = (seq.t * 0.6 + i / 7) % 1;
      ctx.fillStyle = `rgba(34,36,42,${(1 - k) * 0.5})`; ctx.beginPath(); ctx.arc(seq.x + (i - 3) * 26 + Math.sin(seq.t * 3 + i) * 10, seq.y - h * 0.45 - k * 170, 12 + k * 36, 0, 7); ctx.fill();
    }
    seq.sayY = seq.y - h - 14;
  } else {
    // Dramatic Heavy Boss Crash-Fall flat onto the street with spinning dizzy stars!
    const img = seq.imgKey && assets ? assets[seq.imgKey] : null;
    const fallProg = Math.min(1, seq.t / 0.55);
    const fallEase = fallProg * fallProg;
    const fallRot = fallEase * (Math.PI * 0.48); // Tips backward 86 degrees flat onto the pavement!
    if (img && img.complete && img.naturalWidth > 0) {
      const drawH = seq.drawH || 295;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      ctx.save();
      ctx.translate(seq.x, Math.min(GROUND_Y + 8, seq.y + fallEase * 24));
      ctx.rotate(fallRot);
      ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    }
    // Spinning golden dizzy stars above crashed boss!
    if (fallProg >= 0.85) {
      for (let s = 0; s < 3; s++) {
        const a = time * 6.2 + (s * Math.PI * 2) / 3;
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(seq.x + 115 + Math.cos(a) * 42, GROUND_Y - 72 + Math.sin(a) * 12, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Villain defeat comic speech bubble!
  if (assets.wordBalloons && seq.line && (seq.style === "ratini_flee" ? seq.t > 0.5 : seq.t < 2.2)) {
    const bx = seq.sayX || seq.x;
    const by = Math.max(92, seq.sayY || (seq.y || GROUND_Y) - 185);
    ctx.font = "900 12px 'JetBrains Mono', monospace";
    const bw = Math.min(340, Math.max(180, ctx.measureText(seq.line).width + 24));
    ctx.fillStyle = "rgba(18, 12, 22, 0.92)";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.5, by - 32, bw, 32, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe6a3";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(seq.line, bx, by - 16, bw - 14);
  }
  ctx.restore();
}

// === FULL 3-TEAMMATE SQUAD RELIEF ALLY RENDERER (Runs/Flies in during Final Bosses!) ===
function drawSquadReliefAlly(ctx, assets, mate, time) {
  if (!mate) return;
  const s = HERO_SIZE[mate.heroId] || 1;
  assets.talk = isTalking(mate.heroId) ? talkOpen(time) : 0;
  withPointSize(ctx, mate.x, mate.y, s, () => drawSquadReliefAllyArt(ctx, assets, mate, time));
  assets.talk = 0;
}

function drawSquadReliefAllyArt(ctx, assets, mate, time) {
  if (!mate) return;
  ctx.save();
  const isSocrates = mate.heroId === "socrates";
  const isPetra = mate.heroId === "petra";
  const isBetto = mate.heroId === "betto";
  const f = mate.facing || 1;
  const bob = mate.flying ? Math.sin(time * 10) * 6 : Math.abs(Math.sin(time * 14)) * 6;

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.36)";
  ctx.beginPath();
  ctx.ellipse(mate.x, GROUND_Y + 2, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBetto && assets.sheets && assets.sheets.bettoSide) {
    const walkFrame = `f${Math.floor(time * 10) % 6}`;
    assets.drawSpriteFrame(ctx, "bettoSide", walkFrame, mate.x, mate.y + 3 - bob, {
      facing: f,
      scale: 0.595 * 1.18,
      rotation: f * 0.08
    });
  } else if (isBetto && assets.npcWalk && assets.npcWalk.betto && assets.npcWalk.betto.complete) {
    const bSheet = assets.npcWalk.betto;
    const cw = bSheet.naturalWidth / 4;
    const ch = bSheet.naturalHeight / 4;
    const col = Math.floor(time * 9) % 4;
    const drawH = 264;
    const drawW = drawH * (cw / ch);
    ctx.save();
    ctx.translate(mate.x, mate.y + 8 - bob);
    ctx.scale(f, 1);
    ctx.drawImage(bSheet, col * cw, 2 * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  } else {
    const useSocL = isSocrates && f === -1 && assets.sheets && assets.sheets.socratesSideLeft;
    const sheetKey = useSocL ? "socratesSideLeft" : isSocrates ? "socratesSide" : isPetra ? "petraSide" : "heroSide";
    const walkFrame = `f${Math.floor(time * 10) % 6}`;
    assets.drawSpriteFrame(ctx, sheetKey, walkFrame, mate.x, mate.y + 3 - bob, {
      facing: useSocL ? 1 : f,
      scale: (isSocrates ? 0.430 : isPetra ? 0.190 : 0.555) * 1.18,
      rotation: f * 0.08
    });
  }

  // Socrates rocket-leg jet flame when flying in!
  if (isSocrates && mate.flying) {
    const g = ctx.createRadialGradient(mate.x, mate.y + 10, 3, mate.x, mate.y + 24, 38);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.45, "#ffae36");
    g.addColorStop(1, "rgba(255, 60, 20, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mate.x, mate.y + 18, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Teammate Relief Callout Bubble!
  if (mate.callout) {
    ctx.font = "900 11px 'JetBrains Mono', monospace";
    const bw = Math.max(150, ctx.measureText(mate.callout).width + 20);
    const by = mate.y - 178;
    ctx.fillStyle = "rgba(10, 24, 36, 0.92)";
    ctx.strokeStyle = "#5ceeff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mate.x - bw * 0.5, by - 26, bw, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e8faff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(mate.callout, mate.x, by - 13);
  }
  ctx.restore();
}

function drawThrownBomb(ctx, assets, b, time) {
  if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y)) return;
  ctx.save();
  // Glowing tactical fuse/element aura
  const glow = ctx.createRadialGradient(b.x, b.y, 3, b.x, b.y, 34);
  glow.addColorStop(0, `${b.color}bb`);
  glow.addColorStop(1, `${b.color}00`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 34, 0, Math.PI * 2);
  ctx.fill();

  const img = assets && assets.items && assets.items[b.art];
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot || time * 9);
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, -23, -23, 46, 46);
  } else if (b.type === "plasma") {
    // Glowing Violet-Cyan Plasma Vortex Singularity Orb!
    const pg = ctx.createRadialGradient(-3, -3, 2, 0, 0, 18);
    pg.addColorStop(0, "#ffffff");
    pg.addColorStop(0.35, "#e855ff");
    pg.addColorStop(0.75, "#5ceeff");
    pg.addColorStop(1, "#2a0e4d");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7eefff";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 7, time * 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (b.type === "glue") {
    // Glossy Translucent Amber Sticky Glue Canister!
    const gg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 17);
    gg.addColorStop(0, "#fff6b8");
    gg.addColorStop(0.45, "#ffd84d");
    gg.addColorStop(1, "#c47d10");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.roundRect(-12, -15, 24, 30, 8);
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = "#4d5560";
    ctx.fillRect(-7, -20, 14, 6);
  } else {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFirePool(ctx, fp, time) {
  if (!fp || !Number.isFinite(fp.x) || !Number.isFinite(fp.y) || !Number.isFinite(fp.radius)) return;
  ctx.save();
  const alpha = Math.min(1, fp.life / 0.9);
  ctx.globalAlpha = alpha;
  // Scorching molten asphalt volumetric glow
  const poolGrad = ctx.createRadialGradient(fp.x, fp.y, 10, fp.x, fp.y, fp.radius * 1.08);
  poolGrad.addColorStop(0, "rgba(255, 215, 110, 0.85)");
  poolGrad.addColorStop(0.45, "rgba(255, 112, 24, 0.62)");
  poolGrad.addColorStop(0.8, "rgba(190, 32, 8, 0.28)");
  poolGrad.addColorStop(1, "rgba(180, 20, 0, 0)");
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y, fp.radius * 1.08, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layered Pixar-style curling napalm flame plumes + white-gold cores + rising glowing embers!
  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = (i / (count - 1)) * 2 - 1;
    const fx = fp.x + t * (fp.radius * 0.78);
    const height = (1 - Math.abs(t) * 0.42) * (54 + Math.sin(time * 22 + i * 1.7) * 16);
    const sway = Math.sin(time * 15 + i * 1.3) * 8;
    const fw = 15 + (1 - Math.abs(t)) * 5;
    const fg = ctx.createLinearGradient(fx, fp.y + 4, fx + sway, fp.y - height);
    fg.addColorStop(0, "#fffbe0");
    fg.addColorStop(0.28, "#ffbe3b");
    fg.addColorStop(0.66, "#ee4816");
    fg.addColorStop(1, "rgba(160, 18, 6, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(fx - fw, fp.y + 2);
    ctx.bezierCurveTo(fx - fw * 1.15, fp.y - height * 0.42, fx - fw * 0.3 + sway, fp.y - height * 0.8, fx + sway, fp.y - height);
    ctx.bezierCurveTo(fx + fw * 0.35 + sway, fp.y - height * 0.8, fx + fw * 1.1, fp.y - height * 0.42, fx + fw, fp.y + 2);
    ctx.closePath();
    ctx.fill();

    // Inner bright core
    const ig = ctx.createLinearGradient(fx, fp.y + 2, fx + sway * 0.5, fp.y - height * 0.52);
    ig.addColorStop(0, "#ffffff");
    ig.addColorStop(0.6, "#ffe178");
    ig.addColorStop(1, "rgba(255, 160, 30, 0)");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.moveTo(fx - fw * 0.46, fp.y + 2);
    ctx.quadraticCurveTo(fx + sway * 0.5, fp.y - height * 0.56, fx + fw * 0.46, fp.y + 2);
    ctx.closePath();
    ctx.fill();
  }

  // Rising glowing ember sparks drifting off the napalm pool
  for (let i = 0; i < 6; i++) {
    const et = (time * 1.7 + i * 0.17) % 1;
    const ex = fp.x + Math.sin(i * 2.4 + time * 4) * (fp.radius * 0.65);
    const ey = fp.y - 10 - et * 76;
    ctx.fillStyle = `rgba(255, 224, 130, ${((1 - et) * 0.9).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.2 * (1 - et * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMiniBoss(ctx, assets, mb, time) {
  if (!mb || mb.state === "hidden") return;
  if (mb.bossKind === "grizz") {
    drawOverlordGrizzBoss(ctx, assets, mb, time);
    return;
  }
  if (mb.bossKind === "tarantula" || mb.bossKind === "wasp" || mb.bossKind === "bruiser" || mb.bossKind === "toad" || mb.bossKind === "lynx") {
    drawUniqueChapterMiniBoss(ctx, assets, mb, time);
    return;
  }
  const footX = mb.cx;
  const footY = mb.y + mb.h;
  if (!Number.isFinite(footX) || !Number.isFinite(footY) || !Number.isFinite(mb.cy)) return;
  ctx.save();
  const flash = mb.hitFlash > 0;
  const phase2 = mb.hp <= mb.maxHp * 0.66;
  const enraged = mb.hp <= mb.maxHp * 0.36;
  const rushing = mb.state === "sawRush" && Math.abs(mb.vx) > 60;
  const stride = rushing ? Math.sin(mb.runAnimTime * 1.4) : 0;
  const bob = rushing ? Math.abs(stride) * 6 : Math.sin(time * 4.5) * 2;

  // Colossal 2x Titan ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 6, 185, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Overdrive / Meltdown heat aura in Phase 2 & Phase 3!
  if (phase2) {
    const pulse = 0.82 + Math.sin(time * (enraged ? 18 : 11)) * 0.2;
    const rad = enraged ? 290 : 230;
    const aura = ctx.createRadialGradient(footX, mb.cy, 40, footX, mb.cy, rad * pulse);
    aura.addColorStop(0, enraged ? "rgba(255, 65, 24, 0.52)" : "rgba(255, 130, 34, 0.32)");
    aura.addColorStop(1, "rgba(255, 40, 10, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(footX, mb.cy, rad * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ratini in his robot: a walk, a wind-up, a thrust and a hit, and one saw blade that really turns (js/ratini.js)
  loadRatini();
  {
    const walking = Math.abs(mb.vx) > 22, S = mb.state;
    const pose = S === "stunned" ? 7 : S === "sawRush" ? (rushing ? 6 : 5) : S === "hopSlam" ? (Math.abs(mb.vy || 0) > 40 ? 5 : 6) : S === "dynamiteToss" ? (Math.sin(time * 7) > 0 ? 5 : 6) : walking ? Math.floor(mb.runAnimTime * 0.8) % 4 : 4;
    const tilt = rushing ? mb.facing * 0.065 : S === "stunned" ? -mb.facing * 0.04 : 0, breathe = walking ? 1 : 1 + Math.sin(time * 5.2) * 0.01, k = 1.25;
    const smokeBaseX = footX - mb.facing * 108, smokeBaseY = footY - 440;
    for (let si = 0; si < 6; si++) {
      const prog = (time * 0.72 + si / 6) % 1;
      ctx.fillStyle = `rgba(38, 42, 48, ${((1 - prog) * 0.56).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(smokeBaseX - mb.facing * (prog * 34) + Math.sin(time * 3.5 + si * 2.1) * (10 + prog * 16), smokeBaseY - prog * 118, 12 + prog * 34, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save(); ctx.translate(footX, footY + 6); ctx.rotate(tilt); ctx.scale(2 - breathe, breathe);
    const saw = drawRatini(ctx, { facing: mb.facing, pose, spin: mb.sawAngle || time * (rushing ? 32 : 14), k, flash: flash ? 0.55 : 0, fast: rushing });
    ctx.restore();
    const sawX = footX + (saw ? saw.x : mb.facing * 170), sawY = footY + 6 + (saw ? saw.y : -200);

    // Live flying golden-orange grinding sparks spraying off the spinning saw teeth!
    const sparkCount = rushing ? 10 : 5;
    for (let k = 0; k < sparkCount; k++) {
      const spPhase = ((time * (rushing ? 9 : 5) + k * 0.37) % 1);
      const spAng = -0.7 + ((k * 1.9) % 2.4);
      const dist = 36 + spPhase * (rushing ? 78 : 42);
      const gx = sawX + Math.cos(spAng) * dist * mb.facing;
      const gy = sawY + Math.sin(spAng) * dist + spPhase * spPhase * 28;
      ctx.strokeStyle = k % 2 === 0 ? "#fff5b8" : "#ff9f2e";
      ctx.globalAlpha = Math.max(0, 1 - spPhase);
      ctx.lineWidth = rushing ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - Math.cos(spAng) * 10 * mb.facing, gy - Math.sin(spAng) * 10);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Live glowing red furnace eye pulse!
    const eyeX = footX + mb.facing * 45;
    const eyeY = footY - 224;
    const eyeR = enraged ? 34 : 22;
    const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, 2, eyeX, eyeY, eyeR);
    eyeGlow.addColorStop(0, enraged ? "rgba(255, 90, 50, 0.85)" : "rgba(255, 140, 48, 0.55)");
    eyeGlow.addColorStop(1, "rgba(255, 60, 20, 0)");
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  ctx.translate(footX, footY);
  // TRUE COLOSSAL 2× TITAN SCALE (towers 420px tall!)
  ctx.scale(mb.facing * 3.12, 3.12);
  if (rushing) ctx.rotate(0.08);

  const rustDark = flash ? "#fff7e0" : "#403126";
  const rustMid = flash ? "#fff1cc" : "#7a5436";
  const hazardYellow = flash ? "#ffffff" : "#e3a92b";
  const steel = flash ? "#ffffff" : "#626d7a";

  // 1. Smoking Oil-Drum Exhaust Stack on back
  ctx.fillStyle = rustDark;
  ctx.strokeStyle = "#12100e";
  ctx.lineWidth = 2.4;
  ctx.fillRect(-46, -124 - bob, 14, 48);
  ctx.strokeRect(-46, -124 - bob, 14, 48);
  // Exhaust puff
  ctx.fillStyle = "rgba(45, 48, 52, 0.45)";
  const puffY = -132 - bob - ((time * 38) % 24);
  ctx.beginPath();
  ctx.arc(-39, puffY, 9, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stomping Industrial Scrap-Walker Legs
  const drawScrapLeg = (hx, sw, front) => {
    const kx = hx + sw * 16 + 5;
    const ky = -30;
    const ax = hx + sw * 22;
    ctx.strokeStyle = "#121212";
    ctx.lineWidth = 19;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx, -56 - bob);
    ctx.lineTo(kx, ky);
    ctx.lineTo(ax, -7);
    ctx.stroke();

    ctx.strokeStyle = front ? steel : rustDark;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(hx, -56 - bob);
    ctx.lineTo(kx, ky);
    ctx.lineTo(ax, -7);
    ctx.stroke();

    ctx.fillStyle = hazardYellow;
    ctx.strokeStyle = "#141210";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ax - 14, -13, 32, 13, 3);
    ctx.fill();
    ctx.stroke();
  };
  drawScrapLeg(-14, -stride, false);
  drawScrapLeg(14, stride, true);

  // 3. Ratini Himself Piloting inside the Open Roll-Cage Cockpit!
  if (assets && assets.sheets && assets.sheets.rat) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-36, -152 - bob, 72, 66);
    ctx.clip();
    assets.drawSpriteFrame(ctx, "rat", "idle", 2, -62 - bob, {
      facing: 1,
      scale: 0.34,
      tintAlpha: flash ? 0.65 : 0
    });
    ctx.restore();
  }

  // Open steel roll-cage bars framing Ratini
  ctx.strokeStyle = steel;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-26, -96 - bob);
  ctx.lineTo(-22, -132 - bob);
  ctx.lineTo(18, -132 - bob);
  ctx.lineTo(24, -96 - bob);
  ctx.stroke();

  // 4. Bulky Caution-Striped Scrap-Mech Boiler Chassis
  ctx.fillStyle = rustMid;
  ctx.strokeStyle = "#14100d";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-40, -100 - bob, 78, 52, 8);
  ctx.fill();
  ctx.stroke();

  // Hazard yellow & black caution stripe band across front bumper!
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-36, -72 - bob, 70, 14, 3);
  ctx.clip();
  ctx.fillStyle = hazardYellow;
  ctx.fillRect(-36, -72 - bob, 70, 14);
  ctx.fillStyle = "#181818";
  for (let s = -40; s < 45; s += 16) {
    ctx.beginPath();
    ctx.moveTo(s, -72 - bob);
    ctx.lineTo(s + 8, -72 - bob);
    ctx.lineTo(s + 2, -58 - bob);
    ctx.lineTo(s - 6, -58 - bob);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeRect(-36, -72 - bob, 70, 14);

  // Glowing headlight / furnace grate
  ctx.fillStyle = enraged ? "#ff3b30" : "#ffae36";
  ctx.beginPath();
  ctx.arc(24, -85 - bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 5. Shoulder Junk-Mortar Tube
  ctx.save();
  ctx.translate(-8, -102 - bob);
  ctx.rotate(-0.65);
  ctx.fillStyle = "#2b3038";
  ctx.fillRect(0, -10, 34, 18);
  ctx.strokeRect(0, -10, 34, 18);
  ctx.fillStyle = hazardYellow;
  ctx.fillRect(28, -12, 8, 22);
  ctx.strokeRect(28, -12, 8, 22);
  ctx.restore();

  // 6. Giant Spinning Serrated Circular Scrap-Saw Arm!
  ctx.save();
  ctx.translate(46, -68 - bob);
  // Hydraulic arm boom
  ctx.fillStyle = steel;
  ctx.fillRect(-36, -7, 36, 14);
  ctx.strokeRect(-36, -7, 36, 14);
  // Spinning saw blade!
  ctx.rotate(mb.sawAngle || time * 12);
  ctx.fillStyle = flash ? "#ffffff" : "#cfd8e3";
  ctx.strokeStyle = "#181d24";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const teeth = 12;
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? 27 : 19;
    const a = (i * Math.PI) / teeth;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#b8362a";
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawBossStreetCrater(ctx, cx, isRumbling, isOpen, time) {
  ctx.save();
  if (isRumbling && !isOpen) {
    // Glowing jagged cracks splitting open across the asphalt right before Mecha-Caliban bursts through!
    const pulse = 0.65 + Math.sin(time * 28) * 0.35;
    const glow = ctx.createRadialGradient(cx, GROUND_Y + 4, 8, cx, GROUND_Y + 4, 110);
    glow.addColorStop(0, `rgba(255, 140, 35, ${0.75 * pulse})`);
    glow.addColorStop(0.55, `rgba(255, 65, 25, ${0.35 * pulse})`);
    glow.addColorStop(1, "rgba(255, 40, 10, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 4, 110, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged glowing fissure lines on the road surface
    ctx.strokeStyle = "#ffb84d";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 88, GROUND_Y + 2);
    ctx.lineTo(cx - 42, GROUND_Y - 3);
    ctx.lineTo(cx - 10, GROUND_Y + 5);
    ctx.lineTo(cx + 28, GROUND_Y - 4);
    ctx.lineTo(cx + 85, GROUND_Y + 3);
    ctx.stroke();

    // Rattling concrete chunks hopping on the vibrating street
    ctx.fillStyle = "#484f59";
    for (let i = -3; i <= 3; i++) {
      const hop = Math.abs(Math.sin(time * 24 + i * 1.9)) * 7;
      ctx.fillRect(cx + i * 24 - 7, GROUND_Y - 6 - hop, 14, 7);
    }
    ctx.restore();
    return;
  }

  if (isOpen) {
    // Permanent jagged shattered-street pit & upturned asphalt chunks left where Mecha-Caliban broke out!
    const pitGlow = ctx.createRadialGradient(cx, GROUND_Y + 12, 10, cx, GROUND_Y + 12, 95);
    pitGlow.addColorStop(0, "rgba(255, 95, 28, 0.45)");
    pitGlow.addColorStop(1, "rgba(10, 12, 16, 0)");
    ctx.fillStyle = pitGlow;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 12, 95, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark abyssal hole in the broken asphalt
    ctx.fillStyle = "#0b0d12";
    ctx.strokeStyle = "#3a404a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 6, 86, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Upturned jagged concrete road slabs framing left & right edges of the hole
    ctx.fillStyle = "#4a515c";
    ctx.strokeStyle = "#181c22";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 106, GROUND_Y + 6);
    ctx.lineTo(cx - 88, GROUND_Y - 22);
    ctx.lineTo(cx - 64, GROUND_Y - 12);
    ctx.lineTo(cx - 56, GROUND_Y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 108, GROUND_Y + 6);
    ctx.lineTo(cx + 86, GROUND_Y - 24);
    ctx.lineTo(cx + 62, GROUND_Y - 10);
    ctx.lineTo(cx + 54, GROUND_Y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bent steel rebar jutting out of the broken pavement
    ctx.strokeStyle = "#8a5a3c";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 82, GROUND_Y - 14);
    ctx.lineTo(cx - 95, GROUND_Y - 30);
    ctx.moveTo(cx + 80, GROUND_Y - 16);
    ctx.lineTo(cx + 96, GROUND_Y - 31);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoss(ctx, assets, boss, time) {
  if (!boss || boss.state === "hidden" || boss.dead) return;
  if (!Number.isFinite(boss.cx) || !Number.isFinite(boss.cy)) return;
  if (boss.bossKind === "gator") {
    drawSludgeGatorBoss(ctx, assets, boss, time);
    return;
  }
  if (boss.bossKind === "pinfeather" || boss.bossKind === "hobart") {
    drawSyndicateBoss(ctx, boss, time);
    return;
  }
  if (boss.bossKind === "fang") {
    drawGeneralFangBoss(ctx, assets, boss, time);
    return;
  }
  if (boss.bossKind === "ratchet") {
    drawLordRatchetBoss(ctx, assets, boss, time);
    return;
  }
  if (boss.bossKind === "tortoise") {
    drawUniqueChapterMiniBoss(ctx, assets, boss, time);
    return;
  }

  // === REAL HD FLYING HOVER-THRONE EMPEROR CALIBAN! ===
  if (assets && assets.calibanHoverChair && assets.calibanHoverChair.complete && assets.calibanHoverChair.naturalWidth > 0) {
    ctx.save();
    const flash = boss.hitFlash > 0;
    const enraged = boss.hp <= boss.maxHp * 0.5;
    const cx = boss.cx;
    const cy = boss.cy;
    const hoverBob = Math.sin(time * 5.2) * 7;
    const tilt = Math.max(-0.14, Math.min(0.14, (boss.vx || 0) * 0.00028));

    // Distance-scaled ground shadow right on the street beneath Hover-Throne Caliban
    const altFrac = Math.max(0.35, 1 - (GROUND_Y - (boss.y + boss.h)) / 520);
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.45 * altFrac).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 4, 88 * altFrac, 14 * altFrac, 0, 0, Math.PI * 2);
    ctx.fill();

    // Enraged golden-crimson overload aura around Hover-Throne
    if (enraged) {
      const pulse = 0.85 + Math.sin(time * 14) * 0.15;
      const aura = ctx.createRadialGradient(cx, cy + hoverBob, 24, cx, cy + hoverBob, 155 * pulse);
      aura.addColorStop(0, "rgba(255, 184, 54, 0.36)");
      aura.addColorStop(0.55, "rgba(255, 65, 36, 0.22)");
      aura.addColorStop(1, "rgba(255, 40, 10, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy + hoverBob, 155 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twin Rear Jet-Thruster Exhaust Plumes (blue upper plasma jet + fiery orange lower booster!)
    ctx.save();
    ctx.translate(cx, cy + hoverBob);
    ctx.rotate(tilt);
    ctx.scale(boss.facing, 1);

    const flk = 0.82 + Math.sin(time * 48) * 0.22;
    // Upper blue ion jet
    const blueJet = ctx.createLinearGradient(-72, 22, -72 - 96 * flk, 22);
    blueJet.addColorStop(0, "rgba(230, 252, 255, 0.95)");
    blueJet.addColorStop(0.4, "rgba(72, 210, 255, 0.72)");
    blueJet.addColorStop(1, "rgba(40, 140, 255, 0)");
    ctx.fillStyle = blueJet;
    ctx.beginPath();
    ctx.moveTo(-66, 12);
    ctx.lineTo(-72 - 96 * flk, 22);
    ctx.lineTo(-66, 32);
    ctx.closePath();
    ctx.fill();

    // Lower orange-gold booster flame
    const fireJet = ctx.createLinearGradient(-64, 58, -64 - 115 * flk, 68);
    fireJet.addColorStop(0, "rgba(255, 250, 210, 0.95)");
    fireJet.addColorStop(0.42, "rgba(255, 148, 36, 0.78)");
    fireJet.addColorStop(1, "rgba(255, 50, 16, 0)");
    ctx.fillStyle = fireJet;
    ctx.beginPath();
    ctx.moveTo(-58, 46);
    ctx.lineTo(-64 - 115 * flk, 64);
    ctx.lineTo(-58, 72);
    ctx.closePath();
    ctx.fill();

    // Draw the crisp 3D Hover-Throne Caliban sprite (swaps seamlessly to Nano Banana FIRING OVERDRIVE pose when attacking!)
    const isFiringPose = Boolean(
      assets.calibanHoverFire &&
      assets.calibanHoverFire.complete &&
      assets.calibanHoverFire.naturalWidth > 0 &&
      (boss.state === "crestVolley" || boss.state === "skyStrafe" || boss.state === "hoverDive" || (boss.crestCharge || 0) > 0.65)
    );
    const activeChairImg = isFiringPose ? assets.calibanHoverFire : assets.calibanHoverChair;
    const activeFlashImg = isFiringPose ? assets.flashSheets?.calibanHoverFire : assets.flashSheets?.calibanHoverChair;
    const drawW = isFiringPose ? 226 : 216;
    const drawH = isFiringPose ? 204 : 198;
    const recoilKick = isFiringPose ? -Math.abs(Math.sin(time * 24)) * 5 : 0;
    ctx.drawImage(activeChairImg, -drawW * 0.5 + recoilKick, -drawH * 0.5, drawW, drawH);
    if (flash && activeFlashImg) {
      ctx.globalAlpha = 0.65;
      ctx.drawImage(activeFlashImg, -drawW * 0.5 + recoilKick, -drawH * 0.5, drawW, drawH);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Kingpin Escape Arc: twin roaring vertical afterburners + comic villain taunt bubble!
    if (boss.state === "escaping") {
      ctx.save();
      const blast = boss.escapeTimer <= 1.25;
      const jetLen = (blast ? 185 : 72) * (0.85 + Math.sin(time * 48) * 0.2);
      for (const jx of [-42, 42]) {
        const jg = ctx.createLinearGradient(0, boss.cy + 58, 0, boss.cy + 58 + jetLen);
        jg.addColorStop(0, "rgba(255, 255, 255, 0.96)");
        jg.addColorStop(0.32, "rgba(92, 238, 255, 0.9)");
        jg.addColorStop(0.7, "rgba(255, 148, 32, 0.72)");
        jg.addColorStop(1, "rgba(255, 50, 20, 0)");
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.moveTo(boss.cx + jx - 16, boss.cy + 56);
        ctx.lineTo(boss.cx + jx, boss.cy + 58 + jetLen);
        ctx.lineTo(boss.cx + jx + 16, boss.cy + 56);
        ctx.closePath();
        ctx.fill();
      }
      if (boss.escapeTaunt && boss.y > -90) {
        const bx = boss.cx;
        const by = Math.max(82, boss.y - 46);
        ctx.font = "900 13px 'JetBrains Mono', monospace";
        const msg = boss.escapeTaunt;
        const bw = Math.min(440, Math.max(240, ctx.measureText(msg).width + 28));
        const bh = 38;
        ctx.fillStyle = "rgba(18, 12, 24, 0.94)";
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(bx - bw * 0.5, by - bh, bw, bh, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe6a3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(msg, bx, by - bh * 0.5, bw - 18);
      }
      ctx.restore();
    }

    // Glowing Golden Energy Flare + Rotating Aperture Ring & Crackling Lightning right inside the Circle above Caliban's head!
    const crX = boss.crestX;
    const crY = boss.crestY + hoverBob;
    const charge = Math.max(0.25, boss.crestCharge || 0.3);
    const crRad = (24 + charge * 30) * (0.9 + Math.sin(time * 28) * 0.14);
    const crGrad = ctx.createRadialGradient(crX, crY, 2, crX, crY, crRad);
    crGrad.addColorStop(0, "#ffffff");
    crGrad.addColorStop(0.35, "rgba(255, 224, 96, 0.95)");
    crGrad.addColorStop(0.7, "rgba(255, 148, 32, 0.52)");
    crGrad.addColorStop(1, "rgba(255, 120, 20, 0)");
    ctx.fillStyle = crGrad;
    ctx.beginPath();
    ctx.arc(crX, crY, crRad, 0, Math.PI * 2);
    ctx.fill();

    if (charge > 0.6) {
      // Rotating glowing arcane-tech firing ring + crackling golden lightning arcs!
      ctx.save();
      ctx.translate(crX, crY);
      ctx.rotate(time * 8);
      ctx.strokeStyle = "rgba(255, 240, 165, 0.92)";
      ctx.lineWidth = 2.6;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 18 + Math.sin(time * 22) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Crackling plasma bolts darting forward from the golden circle
      ctx.strokeStyle = "#fff5b8";
      ctx.lineWidth = 2.2;
      for (let b = 0; b < 3; b++) {
        const ang = (boss.aimAngle || 0) + (b - 1) * 0.25 + Math.sin(time * 40 + b) * 0.12;
        const len = 34 + ((time * 95 + b * 23) % 36);
        const mx = crX + Math.cos(ang) * (len * 0.5) + (Math.random() - 0.5) * 10;
        const my = crY + Math.sin(ang) * (len * 0.5) + (Math.random() - 0.5) * 10;
        ctx.beginPath();
        ctx.moveTo(crX, crY);
        ctx.lineTo(mx, my);
        ctx.lineTo(crX + Math.cos(ang) * len, crY + Math.sin(ang) * len);
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  const craterCenter = (boss.spawnX ?? boss.x) + boss.w * 0.5;

  // Always draw underground rumble fissures OR the shattered street crater!
  if (boss.state === "introRumble" || boss.craterOpen) {
    drawBossStreetCrater(ctx, craterCenter, boss.state === "introRumble", boss.craterOpen, time);
  }

  // Hidden completely underground before erupting!
  if (boss.state === "hidden" || boss.state === "introRumble") {
    return;
  }

  ctx.save();
  // During street eruption, clip cleanly at the street hole so Mecha-Caliban genuinely rises UP out of the asphalt!
  if (boss.state === "introErupt") {
    ctx.beginPath();
    ctx.rect(boss.x - 160, 0, boss.w + 320, GROUND_Y + 8);
    ctx.clip();
  }

  const flash = boss.hitFlash > 0;
  const enraged = boss.hp <= boss.maxHp * 0.5;
  const footX = boss.cx;
  const footY = boss.y + boss.h;
  const airborne = footY < GROUND_Y - 6;
  const charging = boss.state === "charge" && Math.abs(boss.vx) > 60;
  const stunned = boss.state === "stunned";
  const crouchDrop = (boss.stompCrouch || 0) * 26;
  const stride = charging ? Math.sin(boss.runAnimTime * 1.35) : 0;
  const bob = (charging ? Math.abs(stride) * 7 : Math.sin(time * 3.8) * 2.5) - crouchDrop;
  const coreColor = enraged ? "#ff2a2a" : "#ff9f2e";
  const accentColor = enraged ? "#ff5e4d" : "#5ceeff";

  // Heavy ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 4, 74, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Enraged reactor overload aura
  if (enraged) {
    const pulse = 0.8 + Math.sin(time * 14) * 0.2;
    const aura = ctx.createRadialGradient(footX, boss.cy, 18, footX, boss.cy, 125 * pulse);
    aura.addColorStop(0, "rgba(255, 50, 35, 0.44)");
    aura.addColorStop(1, "rgba(255, 25, 10, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(footX, boss.cy, 125 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Telegraph ring when winding up a rocket charge
  if (boss.state === "charge") {
    ctx.strokeStyle = "rgba(255, 80, 50, 0.8)";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(footX, boss.cy, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.translate(footX, footY);
  ctx.scale(boss.facing, 1);
  if (charging) ctx.rotate(0.11);
  else if (stunned) ctx.rotate(Math.sin(time * 28) * 0.06);

  // Palette (switches cleanly to bright impact-white when hit!)
  const steelDark = flash ? "#fff7e0" : "#262d36";
  const steelMid = flash ? "#fff1cc" : "#4b5663";
  const steelLight = flash ? "#ffffff" : "#8996a5";
  const armorRed = flash ? "#ffe6d9" : "#9e211b";
  const armorRedBright = flash ? "#ffffff" : "#d1342a";
  const brass = flash ? "#fff6d6" : "#d4a442";

  // 1. TWIN JET-PACK THRUSTERS & EXHAUST STACKS (behind torso)
  ctx.fillStyle = steelDark;
  ctx.strokeStyle = "#0e1217";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-56, -138 - bob, 26, 62, 6);
  ctx.fill();
  ctx.stroke();
  // Exhaust chimneys
  ctx.fillStyle = steelMid;
  ctx.fillRect(-52, -162 - bob, 8, 26);
  ctx.strokeRect(-52, -162 - bob, 8, 26);
  ctx.fillRect(-40, -156 - bob, 8, 22);
  ctx.strokeRect(-40, -156 - bob, 8, 22);

  // Active jet-thruster flames during rocket jump & charge!
  if (boss.jetActive || airborne) {
    const fl = 30 + Math.sin(time * 42) * 12;
    const jg = ctx.createLinearGradient(-44, -76 - bob, -44, -76 - bob + fl);
    jg.addColorStop(0, "#ffffff");
    jg.addColorStop(0.45, enraged ? "#5ceeff" : "#ffd166");
    jg.addColorStop(1, "rgba(255, 80, 20, 0)");
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(-54, -76 - bob);
    ctx.lineTo(-43, -76 - bob + fl);
    ctx.lineTo(-32, -76 - bob);
    ctx.closePath();
    ctx.fill();
  }

  // 2. ARTICULATED HYDRAULIC MECH LEGS (back leg + front leg)
  const drawMechLeg = (hipX, swing, isFront) => {
    const kneeX = hipX + swing * 18 + 6;
    const kneeY = -36 - Math.max(0, swing) * 6;
    const ankleX = hipX + swing * 26;
    const ankleY = airborne ? -16 : -4;

    ctx.save();
    // Thigh piston
    ctx.strokeStyle = "#11151b";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hipX, -66 - bob);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY - 6);
    ctx.stroke();

    ctx.strokeStyle = isFront ? steelMid : steelDark;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(hipX, -66 - bob);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY - 6);
    ctx.stroke();

    // Crimson armored shin guard
    ctx.fillStyle = isFront ? armorRed : "#6e1713";
    ctx.strokeStyle = "#101318";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(kneeX - 11, kneeY - 2, 22, 26, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing brass knee servo
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(kneeX, kneeY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy clawed titanium mech foot
    ctx.fillStyle = steelLight;
    ctx.beginPath();
    ctx.roundRect(ankleX - 16, ankleY - 11, 38, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawMechLeg(-16, -stride, false);
  drawMechLeg(14, stride, true);

  // 3. FAR SHOULDER-MOUNTED TWIN ROTARY LASER CANNON (tracks player!)
  ctx.save();
  ctx.translate(16, -126 - bob);
  let localAim = boss.facing === 1 ? boss.aimAngle : Math.PI - boss.aimAngle;
  if (localAim > Math.PI) localAim -= Math.PI * 2;
  if (localAim < -Math.PI) localAim += Math.PI * 2;
  localAim = Math.max(-0.9, Math.min(0.65, localAim));
  ctx.rotate(localAim);
  ctx.fillStyle = steelDark;
  ctx.strokeStyle = "#0b0e13";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-14, -12, 46, 22, 5);
  ctx.fill();
  ctx.stroke();
  // Twin glowing plasma barrels
  ctx.fillStyle = steelLight;
  ctx.fillRect(30, -9, 26, 6);
  ctx.strokeRect(30, -9, 26, 6);
  ctx.fillRect(30, 1, 26, 6);
  ctx.strokeRect(30, 1, 26, 6);
  ctx.fillStyle = boss.state === "volley" ? "#ffffff" : "#ff3b30";
  ctx.fillRect(52, -8, 6, 4);
  ctx.fillRect(52, 2, 6, 4);
  ctx.restore();

  // 4. MASSIVE ARMORED MECH TORSO + CRIMSON SYNDICATE WARCOAT MANTLE
  const chestGrad = ctx.createLinearGradient(-44, -138 - bob, 44, -62 - bob);
  chestGrad.addColorStop(0, steelLight);
  chestGrad.addColorStop(0.5, steelMid);
  chestGrad.addColorStop(1, steelDark);
  ctx.fillStyle = chestGrad;
  ctx.strokeStyle = "#0c1015";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-42, -132 - bob);
  ctx.lineTo(42, -132 - bob);
  ctx.lineTo(34, -64 - bob);
  ctx.lineTo(-36, -64 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored crimson warcoat lapels & waist belt (callback to Caliban's red coat!)
  ctx.fillStyle = armorRed;
  ctx.beginPath();
  ctx.moveTo(-44, -132 - bob);
  ctx.lineTo(-14, -132 - bob);
  ctx.lineTo(-22, -62 - bob);
  ctx.lineTo(-48, -56 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = armorRedBright;
  ctx.beginPath();
  ctx.moveTo(16, -132 - bob);
  ctx.lineTo(44, -132 - bob);
  ctx.lineTo(40, -64 - bob);
  ctx.lineTo(22, -66 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy gold/brass waist belt & reactor buckle
  ctx.fillStyle = "#1c1f24";
  ctx.fillRect(-38, -74 - bob, 74, 12);
  ctx.strokeRect(-38, -74 - bob, 74, 12);
  ctx.fillStyle = brass;
  ctx.fillRect(-8, -76 - bob, 20, 16);
  ctx.strokeRect(-8, -76 - bob, 20, 16);

  // Glowing Arc-Reactor Chest Core!
  const corePulse = 0.85 + Math.sin(time * (enraged ? 18 : 7)) * 0.15;
  const cg = ctx.createRadialGradient(4, -104 - bob, 2, 4, -104 - bob, 26 * corePulse);
  cg.addColorStop(0, "#ffffff");
  cg.addColorStop(0.45, coreColor);
  cg.addColorStop(1, "rgba(255, 60, 20, 0)");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(4, -104 - bob, 26 * corePulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#161a20";
  ctx.strokeStyle = brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(4, -104 - bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(4, -104 - bob, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(4, -104 - bob, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // 5. ROBOTIC FELINE WARLORD HEAD (Mecha-Caliban!)
  ctx.save();
  ctx.translate(4, -146 - bob);

  // Sharp angular steel cat ears + blinking red radar antennae
  ctx.fillStyle = steelMid;
  ctx.strokeStyle = "#0c1015";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.lineTo(-30, -40);
  ctx.lineTo(-8, -22);
  ctx.closePath();
  ctx.moveTo(6, -22);
  ctx.lineTo(24, -42);
  ctx.lineTo(22, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner glowing ear vents
  ctx.fillStyle = armorRedBright;
  ctx.beginPath();
  ctx.moveTo(-22, -18);
  ctx.lineTo(-26, -33);
  ctx.lineTo(-13, -22);
  ctx.closePath();
  ctx.moveTo(10, -22);
  ctx.lineTo(21, -35);
  ctx.lineTo(19, -18);
  ctx.closePath();
  ctx.fill();

  // Armored metallic feline cranium & jaw
  ctx.fillStyle = steelLight;
  ctx.beginPath();
  ctx.roundRect(-24, -24, 52, 34, 9);
  ctx.fill();
  ctx.stroke();

  // Snarling hinged steel jaw + metal fangs
  ctx.fillStyle = steelDark;
  ctx.beginPath();
  ctx.roundRect(-14, 2, 42, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  for (let t = 0; t < 4; t++) {
    ctx.beginPath();
    ctx.moveTo(-4 + t * 8, 4);
    ctx.lineTo(0 + t * 8, 11);
    ctx.lineTo(4 + t * 8, 4);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing crimson cyber-visor eye with laser scanner glint!
  ctx.fillStyle = "#140808";
  ctx.beginPath();
  ctx.roundRect(-10, -15, 34, 12, 4);
  ctx.fill();
  ctx.stroke();

  const eyeGlow = ctx.createRadialGradient(10, -9, 1, 10, -9, 18);
  eyeGlow.addColorStop(0, "#ffffff");
  eyeGlow.addColorStop(0.4, "#ff2a2a");
  eyeGlow.addColorStop(1, "rgba(255, 20, 20, 0)");
  ctx.fillStyle = eyeGlow;
  ctx.beginPath();
  ctx.arc(10, -9, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff3b30";
  ctx.fillRect(-6, -12, 26, 6);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(6 + Math.sin(time * 9) * 7, -11, 7, 4);

  // Mechanical steel whisker fins
  ctx.strokeStyle = brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, -2);
  ctx.lineTo(38, -5);
  ctx.moveTo(26, 3);
  ctx.lineTo(37, 5);
  ctx.stroke();
  ctx.restore();

  // 6. NEAR GIANT HYDRAULIC PLASMA-CLAW CRUSHER ARM
  ctx.save();
  ctx.translate(-22, -118 - bob);
  const punchExt = boss.punchTimer > 0 ? 1 : 0;
  const armAngle = punchExt ? -0.18 : charging ? -0.45 : Math.sin(time * 3.5) * 0.12 + 0.25;
  ctx.rotate(armAngle);

  // Giant crimson & brass shoulder pauldron
  ctx.fillStyle = armorRedBright;
  ctx.strokeStyle = "#0c1015";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 17, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = brass;
  ctx.fillRect(-16, -6, 32, 5);

  // Heavy hydraulic forearm extending into giant claw fist
  const reach = punchExt ? 62 : 44;
  ctx.fillStyle = steelMid;
  ctx.beginPath();
  ctx.roundRect(-8, 8, 22, reach * 0.72, 6);
  ctx.fill();
  ctx.stroke();

  // Oversized plasma-charged titanium crusher claw!
  ctx.translate(4, 12 + reach * 0.72);
  ctx.fillStyle = steelLight;
  ctx.beginPath();
  ctx.roundRect(-16, -10, 34, 28, 7);
  ctx.fill();
  ctx.stroke();
  // Glowing power knuckles
  ctx.fillStyle = punchExt || enraged ? accentColor : coreColor;
  ctx.fillRect(-10, -4, 22, 7);
  // Sharp steel claws
  ctx.fillStyle = "#e6eef7";
  for (let c = -10; c <= 10; c += 10) {
    ctx.beginPath();
    ctx.moveTo(c - 3, 18);
    ctx.lineTo(c + 2, 30);
    ctx.lineTo(c + 5, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawArenaBarrier(ctx, x, time) {
  ctx.save();
  const alpha = 0.45 + Math.sin(time * 12) * 0.2;
  const g = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
  g.addColorStop(0, "rgba(255, 50, 40, 0)");
  g.addColorStop(0.5, `rgba(255, 72, 56, ${alpha})`);
  g.addColorStop(1, "rgba(255, 50, 40, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 16, 0, 32, GROUND_Y);

  ctx.fillStyle = "#ff9a8b";
  ctx.fillRect(x - 1.5, 0, 3, GROUND_Y);
  ctx.restore();
}

function drawSludgeGatorBoss(ctx, assets, boss, time) {
  ctx.save();
  const flash = boss.hitFlash > 0;
  const enraged = boss.hp <= boss.maxHp * 0.5;
  const footX = boss.cx;
  const footY = boss.y + boss.h;
  const firing = boss.state === "sludgeSurge" || boss.didErupt && boss.state === "submergeAmbush";

  // The openings he goes down and comes up through: plain dark mud, no glow, and they close behind him.
  const under = boss.submergeDepth || 0;
  for (const h of boss.holes || []) if (h.k > 0) {
    const w = 150 * h.k, t = 17 * h.k;
    ctx.fillStyle = "#4a4634"; ctx.beginPath(); ctx.ellipse(h.x, GROUND_Y + 5, w + 13, t + 5, 0, 0, 7); ctx.fill(); // broken edge
    ctx.fillStyle = "#171a10"; ctx.beginPath(); ctx.ellipse(h.x, GROUND_Y + 5, w, t, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(118,130,70,0.55)"; ctx.lineWidth = 2; // ripples
    for (let q = 0; q < 2; q++) { const z = (time * 1.3 + q / 2) % 1; ctx.globalAlpha = 1 - z; ctx.beginPath(); ctx.ellipse(h.x, GROUND_Y + 5, w * (0.35 + z * 0.6), t * (0.35 + z * 0.6), 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  if (under >= 1) { ctx.restore(); return; }

  // Ground shadow & enraged radioactive aura
  if (under < 0.05) { ctx.fillStyle = "rgba(0,0,0,0.52)"; ctx.beginPath(); ctx.ellipse(footX, GROUND_Y + 5, 132, 16, 0, 0, Math.PI * 2); ctx.fill(); }
  if ((enraged || firing) && under < 0.05) {
    const aura = ctx.createRadialGradient(footX, boss.cy, 25, footX, boss.cy, 195);
    aura.addColorStop(0, "rgba(130, 255, 72, 0.36)");
    aura.addColorStop(1, "rgba(130, 255, 72, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(footX, boss.cy, 195, 0, Math.PI * 2);
    ctx.fill();
  }

  const an = bossAnim(boss, time, GROUND_Y);
  const useAtk = !an && firing && assets && assets.bossGatorAttack && assets.bossGatorAttack.complete && assets.bossGatorAttack.naturalWidth > 0;
  const img = useAtk ? assets.bossGatorAttack : (assets && assets.bossGator);
  const flashImg = useAtk ? (assets && assets.flashSheets && assets.flashSheets.bossGatorAttack) : (assets && assets.flashSheets && assets.flashSheets.bossGator);
  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = 286;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const moving = Math.abs(boss.vx || 0) > 20;
    const stompBob = an ? 0 : moving ? Math.abs(Math.sin(time * 9)) * 7 : Math.sin(time * 3.8) * 3;
    const tilt = under > 0.02 ? Math.sin(time * 17) * 0.045 * Math.min(1, under * 5) : an ? 0 : moving ? boss.facing * Math.sin(time * 9) * 0.05 : firing ? boss.facing * -0.04 : 0;
    const sinkY = under * (boss.isInIntro ? 190 : 325);

    ctx.save();
    ctx.beginPath();
    if (under > 0.02) { ctx.rect(footX - 500, -200, 1000, GROUND_Y + 205); ctx.ellipse(footX, GROUND_Y + 5, 150, 17, 0, 0, Math.PI * 2); } // cut off along the front edge of the hole
    else ctx.rect(boss.arenaLeft - 100, 0, (boss.arenaRight - boss.arenaLeft) + 200, GROUND_Y + 14);
    ctx.clip();
    ctx.translate(footX, footY + 6 + sinkY - stompBob);
    ctx.rotate(tilt);
    ctx.scale(boss.facing, 1);
    const offX = useAtk ? -drawW * 0.44 : -drawW * 0.5;
    if (an) an.draw(ctx, flash); else ctx.drawImage(img, offX, -drawH, drawW, drawH);

    // Volumetric Glowing Toxic Fire-Goop Jet erupting physically STRAIGHT OUT OF his brass cannon funnel mouth (zero cut-off edge!)
    if (an ? an.firing : firing) {
      const mX = an ? an.muzzle[0] : offX + drawW - 6;
      const mY = an ? an.muzzle[1] : -drawH * 0.43;
      const pulse = 0.85 + Math.sin(time * 36) * 0.22;
      const jetLen = (enraged ? 175 : 135) * pulse;
      const jg = ctx.createRadialGradient(mX + 18, mY, 8, mX + jetLen * 0.48, mY, jetLen * 0.85);
      jg.addColorStop(0, "rgba(245, 255, 210, 0.96)");
      jg.addColorStop(0.32, "rgba(150, 255, 72, 0.86)");
      jg.addColorStop(0.68, "rgba(62, 218, 92, 0.44)");
      jg.addColorStop(1, "rgba(32, 160, 48, 0)");
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.moveTo(mX, mY - 12);
      ctx.quadraticCurveTo(mX + jetLen * 0.55, mY - 38 * pulse, mX + jetLen, mY - 18 * Math.sin(time * 22));
      ctx.quadraticCurveTo(mX + jetLen * 0.72, mY + 42 * pulse, mX, mY + 12);
      ctx.closePath();
      ctx.fill();
      // Flying glowing sludge droplets bursting outward with soft glow!
      for (let gi = 0; gi < 6; gi++) {
        const gp = (time * 3.8 + gi / 6) % 1;
        const gx = mX + 10 + gp * jetLen * 1.12;
        const gy = mY + Math.sin(time * 18 + gi * 2.1) * (12 + gp * 26);
        const gr = (1 - gp * 0.65) * 9;
        ctx.fillStyle = gi % 2 === 0 ? "rgba(225, 255, 165, 0.92)" : "rgba(116, 255, 68, 0.82)";
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!an && flash && flashImg) {
      ctx.globalAlpha = 0.72;
      ctx.drawImage(flashImg, offX, -drawH, drawW, drawH);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawGeneralFangBoss(ctx, assets, boss, time) {
  ctx.save();
  const flash = boss.hitFlash > 0;
  const enraged = boss.hp <= boss.maxHp * 0.5;
  const footX = boss.cx;
  const footY = boss.y + boss.h;
  const dashing = boss.state === "plasmaClawDash";

  // Draw active vertical crimson Naval Airstrike target beams across the pier!
  if (boss.airstrikes && boss.airstrikes.length > 0) {
    for (const as of boss.airstrikes) {
      const urg = 1 - Math.max(0, Math.min(1, as.timer / Math.max(0.1, as.maxTimer)));
      const pulse = 0.55 + Math.sin(time * (20 + urg * 25)) * 0.45;
      const beam = ctx.createLinearGradient(0, 40, 0, GROUND_Y);
      beam.addColorStop(0, "rgba(255, 60, 48, 0)");
      beam.addColorStop(0.5, `rgba(255, 69, 58, ${(0.16 + urg * 0.28).toFixed(3)})`);
      beam.addColorStop(1, `rgba(255, 90, 48, ${(0.34 + pulse * 0.36).toFixed(3)})`);
      ctx.fillStyle = beam;
      ctx.fillRect(as.x - 36, 40, 72, GROUND_Y - 40);
      ctx.strokeStyle = `rgba(255, 220, 120, ${(0.55 + pulse * 0.45).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(as.x, GROUND_Y + 2, 46, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ffe066";
      ctx.font = "900 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("⚠ AIRSTRIKE ⚠", as.x, GROUND_Y - 26);
    }
  }

  // Distance-scaled ground shadow
  const altFrac = Math.max(0.35, 1 - (GROUND_Y - footY) / 480);
  ctx.fillStyle = `rgba(0,0,0,${(0.48 * altFrac).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 4, 96 * altFrac, 13 * altFrac, 0, 0, Math.PI * 2);
  ctx.fill();

  const an = bossAnim(boss, time, GROUND_Y);
  const img = assets && assets.bossFang;
  const flashImg = assets && assets.flashSheets && assets.flashSheets.bossFang;
  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = 278;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const hoverBob = boss.jetOn ? Math.sin(time * 8) * 6 : an ? 0 : Math.sin(time * 4) * 2.5;
    const tilt = dashing ? boss.facing * (an ? 0.06 : 0.18) : boss.jetOn ? (boss.vx || 0) * 0.0003 : 0;

    ctx.save();
    ctx.translate(footX, footY + 6 + hoverBob);
    ctx.rotate(tilt);
    ctx.scale(boss.facing, 1);

    // Twin roaring brass jetpack flames when hovering or plasma-dashing!
    if (boss.jetOn) {
      const flk = 0.8 + Math.sin(time * 50) * 0.25;
      for (const jx of [-34, -8]) {
        const len = 82 * flk;
        const jg = ctx.createLinearGradient(jx, -135, jx, -135 + len);
        jg.addColorStop(0, "#ffffff");
        jg.addColorStop(0.35, "#ffd166");
        jg.addColorStop(0.7, "rgba(255, 110, 24, 0.72)");
        jg.addColorStop(1, "rgba(255, 50, 12, 0)");
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.moveTo(jx - 11, -135);
        ctx.lineTo(jx, -135 + len);
        ctx.lineTo(jx + 11, -135);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Blazing Molten Plasma Claw slash aura when dashing!
    if (dashing || enraged) {
      const pg = ctx.createRadialGradient(42, -130, 8, 42, -130, dashing ? 95 : 58);
      pg.addColorStop(0, "rgba(255, 224, 130, 0.75)");
      pg.addColorStop(0.5, "rgba(255, 110, 28, 0.45)");
      pg.addColorStop(1, "rgba(255, 50, 12, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(42, -130, dashing ? 95 : 58, 0, Math.PI * 2);
      ctx.fill();
    }

    if (an) an.draw(ctx, flash); else ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
    if (!an && flash && flashImg) {
      ctx.globalAlpha = 0.72;
      ctx.drawImage(flashImg, -drawW * 0.5, -drawH, drawW, drawH);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawLordRatchetBoss(ctx, assets, boss, time) {
  ctx.save();
  const flash = boss.hitFlash > 0;
  const enraged = boss.hp <= boss.maxHp * 0.5;
  const footX = boss.cx;
  const footY = boss.y + boss.h;
  const teslaOn = boss.state === "teslaSweep";
  const furnaceOn = boss.state === "furnaceMeltdown" || enraged;

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.54)";
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 6, 140, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Live billowing dark smokestack plumes rising above Lord Ratchet's twin chimneys!
  for (let si = 0; si < 6; si++) {
    const prog = (time * 0.75 + si / 6) % 1;
    const stackX = footX + (si % 2 === 0 ? -24 : 22);
    const sx = stackX + Math.sin(time * 3 + si * 1.9) * (10 + prog * 18);
    const sy = footY - 295 - prog * 98;
    ctx.fillStyle = `rgba(42, 46, 52, ${((1 - prog) * 0.55).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 10 + prog * 26, 0, Math.PI * 2);
    ctx.fill();
  }

  const an = bossAnim(boss, time, GROUND_Y);
  const img = assets && assets.bossRatchet;
  const flashImg = assets && assets.flashSheets && assets.flashSheets.bossRatchet;
  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = 312;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const moving = Math.abs(boss.vx || 0) > 20;
    const bob = an ? 0 : moving ? Math.abs(Math.sin(time * 8.5)) * 7 : Math.sin(time * 4.2) * 2.5;
    const tilt = an ? 0 : moving ? boss.facing * Math.sin(time * 8.5) * 0.045 : 0;

    ctx.save();
    ctx.translate(footX, footY + 6 - bob);
    ctx.rotate(tilt);
    ctx.scale(boss.facing, 1);

    // Molten furnace core aura
    if (furnaceOn) {
      const fg = ctx.createRadialGradient(8, -162, 10, 8, -162, 115);
      fg.addColorStop(0, "rgba(255, 190, 72, 0.52)");
      fg.addColorStop(1, "rgba(255, 80, 20, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(8, -162, 115, 0, Math.PI * 2);
      ctx.fill();
    }

    if (an) an.draw(ctx, flash); else ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);

    // Crackling blue Tesla-Coil lightning glow at cannon tip!
    if (teslaOn || enraged) {
      const tx = an ? an.muzzle[0] : 112;
      const ty = an ? an.muzzle[1] : -148;
      const tg = ctx.createRadialGradient(tx, ty, 4, tx, ty, teslaOn ? 58 : 34);
      tg.addColorStop(0, "rgba(220, 252, 255, 0.92)");
      tg.addColorStop(0.5, "rgba(92, 238, 255, 0.52)");
      tg.addColorStop(1, "rgba(92, 238, 255, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, ty, teslaOn ? 58 : 34, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!an && flash && flashImg) {
      ctx.globalAlpha = 0.72;
      ctx.drawImage(flashImg, -drawW * 0.5, -drawH, drawW, drawH);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawUniqueChapterMiniBoss(ctx, assets, mb, time) {
  ctx.save();
  const flash = mb.hitFlash > 0;
  const enraged = mb.hp <= mb.maxHp * 0.5;
  const isWasp = mb.bossKind === "wasp";
  const isTarantula = mb.bossKind === "tarantula";
  const isBruiser = mb.bossKind === "bruiser";
  const isToad = mb.bossKind === "toad";
  const isTortoise = mb.bossKind === "tortoise";
  const isLynx = mb.bossKind === "lynx";
  const stunned = mb.state === "stunned";
  const charging = mb.state === "tireCharge" || mb.state === "swoopStrafe" || mb.state === "shellRam" || mb.state === "clubLunge";
  const attacking = mb.state === "voltWhip" || mb.state === "cableBarrage" || mb.state === "torchFan" || mb.state === "sparkDrop" || mb.state === "lugVolley" || mb.state === "barrelToss" || mb.state === "acidSpit" || mb.state === "mortarBarrage" || mb.state === "shovelSlam" || mb.state === "flashVolley" || charging;
  const footX = mb.cx;
  const footY = mb.y + mb.h;

  // Ground shadow (softens naturally when Wasp flies high!)
  const alt = Math.max(0, GROUND_Y - footY);
  const shScale = Math.max(0.42, 1 - alt / 460);
  ctx.fillStyle = `rgba(0,0,0,${(0.52 * shScale).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 6, 125 * shScale, 18 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const an = bossAnim(mb, time, GROUND_Y);
  const idleKey = isTarantula ? "bossTarantula" : isWasp ? "bossWasp" : isToad ? "bossToad" : isTortoise ? "bossTortoise" : isLynx ? "bossLynx" : "bossBruiser";
  const atkKey = isTarantula ? "bossTarantulaAttack" : isWasp ? "bossWaspAttack" : isToad ? "bossToadAttack" : isTortoise ? "bossTortoiseAttack" : isLynx ? "bossLynxAttack" : "bossBruiserAttack";
  const useWasp4Pose = isWasp && assets && assets.bossWasp4Pose && assets.bossWasp4Pose.complete && assets.bossWasp4Pose.naturalWidth > 0;
  const useAtk = !an && !useWasp4Pose && attacking && assets && assets[atkKey] && assets[atkKey].complete && assets[atkKey].naturalWidth > 0;
  const img = useWasp4Pose ? assets.bossWasp4Pose : (useAtk ? assets[atkKey] : (assets && assets[idleKey]));
  const flashImg = useWasp4Pose
    ? (assets && assets.flashSheets && assets.flashSheets.bossWasp4Pose)
    : useAtk ? (assets && assets.flashSheets && assets.flashSheets[atkKey]) : (assets && assets.flashSheets && assets.flashSheets[idleKey]);

  if (img && img.complete && img.naturalWidth > 0) {
    // Normalize attack pose draw heights when weapons/arms raise above head so EVERY boss keeps 100% consistent body size across poses!
    const poseHeightBoost = useAtk
      ? (isTarantula ? 1.28 : isBruiser ? 1.2 : isToad ? 1.28 : isLynx ? 1.2 : isTortoise ? 1 : 1.04) // measured head, belt and boots: these poses are drawn smaller
      : 1.0;
    const drawH = Math.round((isWasp ? 290 : isTortoise ? 316 : 302) * poseHeightBoost);
    const frameW = useWasp4Pose ? img.naturalWidth / 4 : img.naturalWidth;
    const drawW = drawH * (frameW / img.naturalHeight);
    const moving = Math.abs(mb.vx || 0) > 22;
    const stridePhase = time * (charging ? 15 : 9.2);
    const bob = an ? 0 : isWasp
      ? Math.sin(time * 10.5) * 10
      : moving
        ? Math.abs(Math.sin(stridePhase)) * 9
        : Math.sin(time * 4.2) * 3;
    const strideScaleX = !an && !isWasp && moving ? 1 + Math.sin(stridePhase * 2) * 0.035 : 1;
    const strideScaleY = !an && !isWasp && moving ? 1 - Math.sin(stridePhase * 2) * 0.03 : 1;
    const tilt = an ? 0 : charging ? mb.facing * 0.14 : stunned ? -mb.facing * 0.08 : isWasp ? (mb.vx || 0) * 0.00028 : moving ? mb.facing * Math.sin(stridePhase) * 0.055 : 0;

    ctx.save();
    ctx.translate(footX, footY + 6 - bob);
    ctx.rotate(tilt);
    // All extracted sprites naturally face LEFT (facing = -1); mirror cleanly when facing RIGHT!
    ctx.scale((mb.facing > 0 ? -1 : 1) * strideScaleX, strideScaleY);

    // Signature live elemental aura per boss!
    if (isTarantula && (attacking || enraged)) {
      const eg = ctx.createRadialGradient(-45, -145, 8, -45, -145, 96);
      eg.addColorStop(0, "rgba(180, 248, 255, 0.55)");
      eg.addColorStop(0.55, "rgba(92, 238, 255, 0.28)");
      eg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(-45, -145, 96, 0, Math.PI * 2);
      ctx.fill();
    } else if (isWasp) {
      // Rapid wing-blur glow behind Wasp Boss's flapping translucent wings!
      const wingFlap = Math.sin(time * 62);
      const wg = ctx.createRadialGradient(22, -210, 6, 22, -210, 82);
      wg.addColorStop(0, "rgba(255, 250, 210, 0.36)");
      wg.addColorStop(1, "rgba(255, 180, 50, 0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.ellipse(22, -210 + wingFlap * 12, 76, 30, -0.22 + wingFlap * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (isToad && (attacking || enraged)) {
      const tg = ctx.createRadialGradient(-20, -200, 10, -20, -200, 92);
      tg.addColorStop(0, "rgba(180, 255, 120, 0.55)");
      tg.addColorStop(0.55, "rgba(126, 255, 77, 0.26)");
      tg.addColorStop(1, "rgba(32, 160, 48, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(-20, -200, 92, 0, Math.PI * 2);
      ctx.fill();
    } else if (isTortoise && (attacking || enraged)) {
      const mg = ctx.createRadialGradient(-10, -275, 8, -10, -275, 84);
      mg.addColorStop(0, "rgba(255, 245, 180, 0.72)");
      mg.addColorStop(0.5, "rgba(255, 148, 32, 0.35)");
      mg.addColorStop(1, "rgba(255, 60, 18, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(-10, -275, 84, 0, Math.PI * 2);
      ctx.fill();
    } else if (isLynx && mb.shieldUp) {
      // Glowing cyan ballistic energy rim on Riot-Shield Lynx's steel car-door shield!
      ctx.strokeStyle = "rgba(92, 238, 255, 0.75)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (an) ctx.roundRect(-114, -258, 84, 186, 14); else ctx.roundRect(-105, -210, 72, 158, 12);
      ctx.stroke();
    } else if (isBruiser && (charging || enraged)) {
      const bg = ctx.createRadialGradient(-40, -138, 12, -40, -138, charging ? 105 : 68);
      bg.addColorStop(0, "rgba(255, 215, 115, 0.52)");
      bg.addColorStop(0.55, "rgba(255, 115, 36, 0.28)");
      bg.addColorStop(1, "rgba(255, 55, 20, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(-40, -138, charging ? 105 : 68, 0, Math.PI * 2);
      ctx.fill();
    }

    if (an) {
      ctx.scale(-1, 1); an.draw(ctx, flash); // these drawings face right
    } else if (useWasp4Pose) {
      // 4-Pose Animated Wing-Flapping Sparks-Welder Wasp (0: Wings Up, 1: Wings Down, 2: Torch Fire, 3: Dive Charge!)
      const poseIdx =
        mb.state === "swoopStrafe" ? 3 :
        (mb.state === "torchFan" || mb.state === "sparkDrop") ? (Math.floor(time * 12) % 3 === 0 ? 1 : 2) :
        (Math.floor(time * 14) % 2);
      const sx = poseIdx * frameW;
      ctx.drawImage(img, sx, 0, frameW, img.naturalHeight, -drawW * 0.5, -drawH, drawW, drawH);
      // Blazing blue-white-orange welding torch flare right at his blowtorch nozzle tip!
      if (mb.state === "torchFan" || mb.state === "sparkDrop" || enraged) {
        const flk = 0.8 + Math.sin(time * 48) * 0.25;
        const nx = -drawW * 0.43;
        const ny = -drawH * 0.48;
        const tj = ctx.createRadialGradient(nx - 14, ny, 3, nx - 28, ny, 48 * flk);
        tj.addColorStop(0, "#ffffff");
        tj.addColorStop(0.32, "#7df9ff");
        tj.addColorStop(0.65, "rgba(255, 152, 36, 0.78)");
        tj.addColorStop(1, "rgba(255, 70, 20, 0)");
        ctx.fillStyle = tj;
        ctx.beginPath();
        ctx.ellipse(nx - 24, ny, 48 * flk, 20 * flk, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (flash && flashImg) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(flashImg, sx, 0, frameW, img.naturalHeight, -drawW * 0.5, -drawH, drawW, drawH);
      }
    } else {
      ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
      if (flash && flashImg) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(flashImg, -drawW * 0.5, -drawH, drawW, drawH);
      }
    }
    ctx.restore();
  }

  // Spinning golden stun stars when Tire-Roller Bruiser smashes into the foundry bulkhead!
  if (stunned) {
    for (let s = 0; s < 3; s++) {
      const a = time * 6.5 + (s * Math.PI * 2) / 3;
      const sx = footX + Math.cos(a) * 56;
      const sy = mb.y + 18 + Math.sin(a) * 14;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawOverlordGrizzBoss(ctx, assets, mb, time) {
  ctx.save();
  const flash = mb.hitFlash > 0;
  const enraged = mb.hp <= mb.maxHp * 0.5;
  const charging = mb.state === "batteringCharge";
  const stunned = mb.state === "stunned";
  const footX = mb.cx;
  const footY = mb.y + mb.h;

  // Massive ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.56)";
  ctx.beginPath();
  ctx.ellipse(footX, GROUND_Y + 6, 152, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  const an = bossAnim(mb, time, GROUND_Y);
  const img = assets && assets.bossGrizz;
  const flashImg = assets && assets.flashSheets && assets.flashSheets.bossGrizz;
  if (img && img.complete && img.naturalWidth > 0) {
    const drawH = 342;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const moving = Math.abs(mb.vx || 0) > 25;
    const bob = an ? 0 : moving ? Math.abs(Math.sin(time * (charging ? 15 : 8))) * 8 : Math.sin(time * 4) * 3;
    const tilt = an ? 0 : charging ? mb.facing * 0.12 : stunned ? -mb.facing * 0.08 : moving ? mb.facing * Math.sin(time * 8) * 0.04 : 0;

    ctx.save();
    ctx.translate(footX, footY + 6 - bob);
    ctx.rotate(tilt);
    ctx.scale(mb.facing, 1);

    // Twin roaring orange diesel exhaust flames shooting out of Overlord Grizz's chrome pipes!
    const flk = 0.8 + Math.sin(time * 46) * 0.25;
    const pipeLen = (charging || enraged ? 92 : 52) * flk;
    for (const px of an ? [] : [-34, 18]) { // the walking drawings have their own flames
      const eg = ctx.createLinearGradient(px, -310, px - 22, -310 - pipeLen);
      eg.addColorStop(0, "rgba(255, 250, 210, 0.95)");
      eg.addColorStop(0.45, "rgba(255, 130, 30, 0.78)");
      eg.addColorStop(1, "rgba(255, 45, 12, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.moveTo(px - 10, -306);
      ctx.lineTo(px - 22, -310 - pipeLen);
      ctx.lineTo(px + 10, -306);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing orange battering-ram knuckle heat aura during charge!
    if (charging || enraged) {
      const kg = ctx.createRadialGradient(78, -145, 10, 78, -145, charging ? 105 : 64);
      kg.addColorStop(0, "rgba(255, 224, 120, 0.65)");
      kg.addColorStop(0.5, "rgba(255, 90, 28, 0.38)");
      kg.addColorStop(1, "rgba(255, 40, 12, 0)");
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(78, -145, charging ? 105 : 64, 0, Math.PI * 2);
      ctx.fill();
    }

    if (an) an.draw(ctx, flash); else ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
    if (!an && flash && flashImg) {
      ctx.globalAlpha = 0.72;
      ctx.drawImage(flashImg, -drawW * 0.5, -drawH, drawW, drawH);
    }
    ctx.restore();
  }

  // Spinning golden dizzy stars above Overlord Grizz's head when stunned against the bulkhead!
  if (stunned) {
    for (let s = 0; s < 3; s++) {
      const a = time * 6.5 + (s * Math.PI * 2) / 3;
      const sx = footX + Math.cos(a) * 58;
      const sy = mb.y + 18 + Math.sin(a) * 14;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawGroundShockwave(ctx, sw, time) {
  ctx.save();
  const isGreen = sw.color === "#7eff4d";
  const g = ctx.createLinearGradient(0, sw.y, 0, sw.y + sw.h);
  g.addColorStop(0, isGreen ? "#e6ffc4" : "#fff2a6");
  g.addColorStop(0.5, isGreen ? "#7eff4d" : (sw.color || "#ff7b1a"));
  g.addColorStop(1, isGreen ? "#1f7a38" : "#c92a2a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(sw.x, sw.y + sw.h);
  ctx.lineTo(sw.x + sw.w * 0.5, sw.y - Math.sin(time * 30) * 4);
  ctx.lineTo(sw.x + sw.w, sw.y + sw.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOutdoorTownsfolk(ctx, assets, folk, time) {
  ctx.save();
  const isWalking = folk.aiState === "walk";
  const isChatting = folk.chatTimer > 0;
  const facing = folk.facing || 1;
  const s = (folk.scale || 1.0) * TOWNSFOLK_SIZE;

  // Ground shadow right on the sidewalk behind the main combat lane
  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  ctx.beginPath();
  ctx.ellipse(folk.x, folk.y + 2, 26 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const npcWalkSheet = assets.npcWalk && folk.sprite ? assets.npcWalk[folk.sprite] : null;
  const npcActSheet = assets.npcAct && folk.sprite ? assets.npcAct[folk.sprite] : null;

  if (isWalking && npcWalkSheet) {
    // Full 4-frame side-profile walking cycle (Row 2 = Right Profile, mirrored cleanly for Left!)
    const col = Math.floor((folk.stepPhase || 0) * 1.35) % 4;
    const cellDraw = 166 * s;
    ctx.save();
    ctx.translate(folk.x, folk.y + 3);
    if (facing === -1) ctx.scale(-1, 1);
    ctx.drawImage(
      npcWalkSheet,
      ...hiCell(npcWalkSheet, col * 256, 2 * 256, 256, 256),
      -cellDraw * 0.5, -cellDraw * (244 / 256), cellDraw, cellDraw
    );
    ctx.restore();
  } else if (!isWalking && npcActSheet) {
    // Full 8-pose acting & gesturing poses when pausing to greet or chat on the sidewalk!
    let poseIdx = 0;
    if (isChatting) {
      const seq = [2, 3, 4, 6, 3, 5];
      poseIdx = seq[Math.floor(time * 2.1 + folk.x * 0.01) % seq.length];
    } else {
      poseIdx = Math.floor(time * 0.35 + folk.x * 0.01) % 2 === 0 ? 0 : 7;
    }
    const col = poseIdx % 4;
    const row = Math.floor(poseIdx / 4);
    const cellDraw = 166 * s;
    ctx.save();
    ctx.translate(folk.x, folk.y + 3);
    ctx.drawImage(
      npcActSheet,
      ...hiCell(npcActSheet, col * 256, row * 256, 256, 256),
      -cellDraw * 0.5, -cellDraw * (244 / 256), cellDraw, cellDraw
    );
    ctx.restore();
  } else if (!isWalking && npcWalkSheet) {
    // Standing front-facing idle frame from multi-angle walk sheet (e.g. Bessie Cow / Squeaks Mouse)
    const cellDraw = 166 * s;
    const chatTilt = isChatting ? facing * Math.sin(time * 8) * 0.032 : 0;
    ctx.save();
    ctx.translate(folk.x, folk.y + 3);
    ctx.rotate(chatTilt);
    ctx.drawImage(
      npcWalkSheet,
      ...hiCell(npcWalkSheet, 0, 0, 256, 256),
      -cellDraw * 0.5, -cellDraw * (244 / 256), cellDraw, cellDraw
    );
    ctx.restore();
  } else {
    const img = assets.npcs && folk.sprite ? assets.npcs[folk.sprite] : null;
    if (img) {
      const renderH = 144 * s;
      const aspect = img.width / img.height;
      const drawW = renderH * aspect;
      const walkTilt = isWalking ? Math.sin(folk.stepPhase || 0) * 0.048 : 0;
      const chatTilt = isChatting ? facing * (0.035 + Math.sin(time * 9) * 0.035) : 0;

      ctx.save();
      ctx.translate(folk.x, folk.y + 3);
      ctx.rotate(walkTilt + chatTilt);
      if (facing === -1) ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW * 0.5, -renderH, drawW, renderH);
      ctx.restore();
    }
  }

  // Expressive gesture arcs + friendly street speech bubble when greeting the player!
  if (isChatting && folk.activeLine) {
    const accent = folk.accent || "#ffd166";
    // Animated speaking arcs
    ctx.save();
    ctx.translate(folk.x + facing * 34, folk.y - 78 * s);
    ctx.scale(facing, 1);
    ctx.strokeStyle = accent;
    ctx.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      const r = 8 + i * 6 + ((Math.sin(time * 11) + 1) * 2.5);
      ctx.globalAlpha = 0.72 - i * 0.25;
      ctx.lineWidth = 2.2 - i * 0.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.55, 0.45);
      ctx.stroke();
    }
    ctx.restore();

    // Compact comic greeting callout above civilian
    const alpha = Math.min(1, folk.chatTimer / 0.35);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "700 11.5px Inter, system-ui, sans-serif";
    const textW = ctx.measureText(folk.activeLine).width;
    const nameW = ctx.measureText(folk.name).width;
    const bw = Math.max(106, Math.max(textW, nameW) + 22);
    const bh = 38;
    const bx = folk.x - bw * 0.5;
    const by = folk.y - 134 * s - bh;

    ctx.fillStyle = "rgba(12, 17, 26, 0.90)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "900 8.5px monospace";
    ctx.textAlign = "center";
    ctx.fillText(folk.name, folk.x, by + 13);

    ctx.fillStyle = "#f4f7fa";
    ctx.font = "700 11.5px Inter, system-ui, sans-serif";
    ctx.fillText(folk.activeLine, folk.x, by + 29);
    ctx.restore();
  }
  ctx.restore();
}

function drawRescueAlly(ctx, assets, ally, time) {
  if (!ally) return;
  const s = HERO_SIZE[ally.heroId] || 1;
  assets.talk = isTalking(ally.heroId) ? talkOpen(time) : 0;
  withPointSize(ctx, ally.x, ally.y, s, () => drawRescueAllyArt(ctx, assets, ally, time));
  assets.talk = 0;
  if (assets.wordBalloons && ally.line) {
    drawHeroSpeechBubble(ctx, { footX: ally.x, footY: ally.y, y: ally.y - 60, facing: ally.facing || 1 }, { text: ally.line, heroId: ally.heroId, timer: 1.5, maxTimer: 2.0 });
  }
}

function drawRescueAllyArt(ctx, assets, ally, time) {
  ctx.save();
  // Heroic golden-green spotlight aura around swooping Freedom Fighter ally!
  const aura = ctx.createRadialGradient(ally.x, ally.y - 54, 10, ally.x, ally.y - 54, 86);
  aura.addColorStop(0, "rgba(103, 232, 120, 0.45)");
  aura.addColorStop(0.55, "rgba(255, 209, 102, 0.22)");
  aura.addColorStop(1, "rgba(255, 209, 102, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(ally.x, ally.y - 54, 86, 0, Math.PI * 2);
  ctx.fill();

  if (ally.y >= GROUND_Y - 4) {
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(ally.x, GROUND_Y + 2, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ally.heroId === "betto" && assets.sheets && assets.sheets.bettoSide) {
    const walkFrames = ["f0", "f1", "f2", "f3", "f4", "f5"];
    const frame = ally.phase === "deliver" ? "idle" : walkFrames[Math.floor(time * 12) % walkFrames.length];
    assets.drawSpriteFrame(ctx, "bettoSide", frame, ally.x, ally.y + 3, {
      facing: ally.facing,
      scale: 0.595 * 1.18,
      rotation: ally.phase === "leave" ? ally.facing * 0.14 : 0
    });
  } else if (ally.heroId === "betto" && assets.npcWalk && assets.npcWalk.betto && assets.npcWalk.betto.complete) {
    const img = assets.npcWalk.betto;
    const cw = img.naturalWidth / 4;
    const ch = img.naturalHeight / 4;
    const col = ally.phase === "deliver" ? 0 : Math.floor(time * 10) % 4;
    const drawH = 264;
    const drawW = drawH * (cw / ch);
    ctx.save();
    ctx.translate(ally.x, ally.y + 10);
    ctx.rotate(ally.phase === "leave" ? ally.facing * 0.14 : 0);
    ctx.scale(ally.facing, 1);
    ctx.drawImage(img, col * cw, 2 * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  } else {
    const useSocL = ally.heroId === "socrates" && ally.facing === -1 && assets.sheets && assets.sheets.socratesSideLeft;
    const sheetKey =
      ally.heroId === "petra" ? "petraSide" :
      useSocL ? "socratesSideLeft" :
      ally.heroId === "socrates" ? "socratesSide" : "heroSide";
    const scale = (ally.heroId === "socrates" ? 0.430 : ally.heroId === "petra" ? 0.190 : 0.555) * 1.18;
    const walkFrames = ["f0", "f1", "f2", "f3", "f4", "f5"];
    const frame = ally.phase === "deliver" ? "idle" : walkFrames[Math.floor(time * 12) % walkFrames.length];

    assets.drawSpriteFrame(ctx, sheetKey, frame, ally.x, ally.y + 3, {
      facing: useSocL ? 1 : ally.facing,
      scale,
      rotation: ally.phase === "leave" ? ally.facing * 0.14 : 0
    });
  }

  // Floating ally rescue speech bubble is drawn full-size by the caller so it stays readable.
  if (false) {
    const fakePlayer = { footX: ally.x, footY: ally.y, y: ally.y - 108, facing: ally.facing || 1 };
    drawHeroSpeechBubble(ctx, fakePlayer, {
      text: ally.line,
      heroId: ally.heroId,
      timer: 1.5,
      maxTimer: 2.0
    });
  }
  ctx.restore();
}

function drawHeroSpeechBubble(ctx, player, quip, minVisTopY = 70, viewL = -1e9, viewR = 1e9) {
  const alpha = Math.min(1, quip.timer / 0.35, (quip.maxTimer - quip.timer + 0.08) / 0.16);
  const accent =
    quip.heroId === "petra" ? "#ff6ec7" :
    quip.heroId === "socrates" ? "#ffb84d" :
    quip.heroId === "betto" ? "#48f0d0" : "#5ceeff";
  const tag =
    quip.heroId === "petra" ? "PETRA" :
    quip.heroId === "socrates" ? "SOCRATES" :
    quip.heroId === "betto" ? "BETTO" : "CAPT. COCKATOO";

  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = "800 13px Inter, system-ui, sans-serif";

  // Word-wrap neatly into max 2 lines so callouts stay crisp & readable
  const words = quip.text.split(" ");
  const lines = [];
  let cur = "";
  const maxLineW = 290;
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxLineW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  let textW = 0;
  for (const ln of lines) textW = Math.max(textW, ctx.measureText(ln).width);
  const bw = Math.max(120, textW + 28);
  const bh = 22 + lines.length * 18 + 10;

  // Raise speech bubble WELL ABOVE every hero's exact top-of-head height (Betto > Captain > Socrates > Petra!)
  const footY = player.footY ?? (player.y + 110);
  const hid = quip.heroId || player.characterId || "cockatoo";
  const heroHeadH =
    hid === "betto" ? (player.crouching ? 236 : 274) :
    hid === "socrates" ? (player.crouching ? 168 : 186) :
    hid === "petra" ? (player.crouching ? 82 : 94) :
    (player.crouching ? 226 : 248);
  const spriteTopY = footY - heroHeadH * (HERO_SIZE[hid] || 1);
  let bx = player.footX - bw * 0.5;
  let by = spriteTopY - bh - 16;
  let shiftedSide = false;

  // If placing overhead would clip above the visible HUD/top edge (e.g. on zoomed phones or tall rooftops),
  // place the bubble cleanly to the SIDE of their head instead of EVER dropping down over their face!
  if (by < minVisTopY) {
    by = Math.max(minVisTopY, spriteTopY - bh * 0.45);
    const sideDir = (player.facing || 1) >= 0 ? 1 : -1;
    bx = sideDir > 0 ? player.footX + 74 : player.footX - bw - 74;
    shiftedSide = true;
  }
  bx = Math.max(viewL + 12, Math.min(viewR - bw - 12, bx)); // never off the edge of the screen

  // Crisp comic speech callout box with pointer tail
  ctx.fillStyle = "rgba(12, 17, 26, 0.94)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 11);
  ctx.fill();
  ctx.stroke();

  // Speech bubble tail pointing cleanly toward the hero's head (bottom tail when overhead, side tail when shifted on rooftops!)
  if (!shiftedSide) {
    ctx.fillStyle = "rgba(12, 17, 26, 0.94)";
    ctx.beginPath();
    ctx.moveTo(player.footX - 8, by + bh - 1);
    ctx.lineTo(player.footX, by + bh + 11);
    ctx.lineTo(player.footX + 8, by + bh - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(player.footX - 8, by + bh);
    ctx.lineTo(player.footX, by + bh + 11);
    ctx.lineTo(player.footX + 8, by + bh);
    ctx.stroke();
  }

  // Speaker eyebrow tag
  ctx.fillStyle = accent;
  ctx.font = "900 9.5px monospace";
  ctx.textAlign = "left";
  ctx.fillText(tag, bx + 13, by + 15);

  // Quip dialogue text
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 13px Inter, system-ui, sans-serif";
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, bx + 13, by + 33 + idx * 18);
  });

  ctx.restore();
}

// The back-view sheets are drawn smaller than the side-view sheets, so each needs its own scale to
// come out the same height on screen. If a *_back_sheet.png is replaced: side height x side scale x 1.18 / back height.
const BACK_VIEW_SCALE = { cockatoo: 0.80, petra: 0.278, socrates: 0.6565 };

function drawPlayerWalkingIntoDoor(ctx, assets, player, doorWalk, time) {
  const d = doorWalk.door;
  const p = Math.min(1, Math.max(0, doorWalk.t / doorWalk.duration));
  const ease = 1 - Math.pow(1 - p, 2);
  const doorCenter = d.x + d.w * 0.5;
  const targetY = (d.doorBotY || (d.y - 68)) + 8;
  const curX = doorWalk.startX + (doorCenter - doorWalk.startX) * ease;
  const curY = doorWalk.startY + (targetY - doorWalk.startY) * ease;
  const depthScale = 1 - ease * 0.24;
  const fadeAlpha = p < 0.65 ? 1 : Math.max(0, 1 - (p - 0.65) / 0.35);

  const charId = player.characterId || "cockatoo";
  const isSoc = charId === "socrates";
  const isPetra = charId === "petra";
  const isBetto = charId === "betto";
  const backSheet = isSoc ? "socratesBack" : isPetra ? "petraBack" : "heroBack";
  const frameCount = 6;
  const frameIdx = Math.floor(time * 13) % frameCount;
  const frameName = `f${frameIdx}`;
  const bodySize = HERO_SIZE[charId] || 1;
  const spriteScale = (isSoc ? BACK_VIEW_SCALE.socrates * bodySize : isPetra ? BACK_VIEW_SCALE.petra : BACK_VIEW_SCALE.cockatoo * bodySize) * depthScale;

  ctx.save();
  // Ground shadow shrinking as the hero walks up to the shop doorway threshold
  ctx.fillStyle = `rgba(0, 0, 0, ${(0.38 * fadeAlpha).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(curX, curY + 2, 28 * depthScale, 6.5 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBetto && assets.npcWalk && assets.npcWalk.betto && assets.npcWalk.betto.complete) {
    const img = assets.npcWalk.betto;
    const cw = img.naturalWidth / 4;
    const ch = img.naturalHeight / 4;
    const col = Math.floor(time * 10) % 4;
    const drawH = 298 * bodySize * depthScale;
    const drawW = drawH * (cw / ch);
    ctx.globalAlpha = fadeAlpha;
    ctx.drawImage(img, col * cw, 3 * ch, cw, ch, curX - drawW * 0.5, curY - drawH + 8, drawW, drawH);
    ctx.restore();
    return;
  }

  const drawn = assets.drawSpriteFrame(ctx, backSheet, frameName, curX, curY, {
    facing: 1,
    scale: spriteScale,
    alpha: fadeAlpha
  });
  if (!drawn) {
    assets.drawSpriteFrame(ctx, player.profile.sheet, "idle", curX, curY, {
      facing: player.facing,
      scale: player.profile.spriteScale * depthScale,
      alpha: fadeAlpha
    });
  }
  ctx.restore();
}

// v1.2: draws a body at its on-screen size. The art code below still thinks in the original
// full-size pixels, so we hand it full-size numbers and shrink the canvas around the feet.
function withBodySize(ctx, body, s, draw) {
  if (s === 1) return draw();
  const { x, y, w, h } = body;
  const fx = x + w * 0.5, fy = y + h;
  body.w = w / s; body.h = h / s;
  body.x = fx - body.w * 0.5; body.y = fy - body.h;
  ctx.save();
  ctx.translate(fx, fy); ctx.scale(s, s); ctx.translate(-fx, -fy);
  try { draw(); } finally {
    ctx.restore();
    body.x = x; body.y = y; body.w = w; body.h = h;
  }
}

function withPointSize(ctx, x, y, s, draw) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  try { draw(); } finally { ctx.restore(); }
}

export const TOWNSFOLK_SIZE = 0.62;

// Who is talking right now? game.js tells us, and that hero's beak moves.
let isTalking = () => false;
export function setTalkCheck(fn) { isTalking = fn; }

export function drawPlayer(ctx, assets, player, time) {
  const s = HERO_SIZE[player.characterId] || 1;
  // Dash ghosts store world positions, so squeeze their spacing to match the shrunken canvas.
  const ghosts = player.afterimages;
  if (s !== 1 && ghosts.length) {
    const fx = player.footX, fy = player.footY;
    player.afterimages = ghosts.map((g) => ({ ...g, x: fx + (g.x - fx) / s, y: fy + (g.y - fy) / s }));
  }
  assets.talk = isTalking(player.characterId) ? talkOpen(time) : 0;
  try { withBodySize(ctx, player, s, () => drawPlayerArt(ctx, assets, player, time)); }
  finally { player.afterimages = ghosts; assets.talk = 0; }
}

function drawPlayerArt(ctx, assets, player, time) {
  const prof = player.profile;
  // Heroic presence boost (+18%) so Captain Cockatoo & his Freedom Fighters stand tall & commanding!
  const HERO_SIZE_BOOST = 1.18;
  const heroVisFacing = (typeof player.visualFacing === "number" && Math.abs(player.visualFacing) >= 0.14) ? player.visualFacing : player.facing;
  // Ground contact shadow (scaled cleanly to each hero's footprint — petite for Petra!)
  if (player.onGround) {
    const shRx = player.characterId === "petra" ? 18 : player.characterId === "betto" ? 36 : 42;
    const shRy = player.characterId === "petra" ? 5 : 9.5;
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath();
    ctx.ellipse(player.footX, player.footY + 2, shRx, shRy, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dash afterimages
  for (const img of player.afterimages) {
    if (player.characterId === "betto" && assets.sheets && assets.sheets.bettoSide) {
      assets.drawSpriteFrame(ctx, "bettoSide", "f1", img.x, img.y, {
        facing: img.facing,
        scale: 0.595 * HERO_SIZE_BOOST,
        alpha: img.alpha * 0.65,
        flash: true
      });
      continue;
    }
    if (player.characterId === "betto" && assets.flashSheets && assets.flashSheets.bluebirdWalk) {
      const fSheet = assets.flashSheets.bluebirdWalk;
      const cw = fSheet.width / 4;
      const ch = fSheet.height / 4;
      const drawH = Math.round(224 * HERO_SIZE_BOOST);
      const drawW = drawH * (cw / ch);
      ctx.save();
      ctx.globalAlpha = img.alpha * 0.55;
      ctx.translate(img.x, img.y + 8);
      ctx.scale(img.facing, 1);
      ctx.drawImage(fSheet, 1 * cw, 2 * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
      continue;
    }
    const afterSheet = player.characterId === "socrates"
      ? (img.facing === -1 && assets.sheets.socratesSideLeft ? "socratesSideLeft" : assets.sheets.socratesSide ? "socratesSide" : prof.sheet)
      : player.characterId === "petra" && assets.sheets.petraSide ? "petraSide"
      : assets.sheets.heroSide ? "heroSide" : prof.sheet;
    const afterFacing = (afterSheet === "socratesSideLeft") ? 1 : img.facing;
    const afterScale = (
      player.characterId === "socrates" ? 0.430 :
      player.characterId === "petra" ? 0.190 :
      0.555
    ) * HERO_SIZE_BOOST;
    assets.drawSpriteFrame(ctx, afterSheet, afterSheet.includes("Side") ? "f1" : img.frame, img.x, img.y, {
      facing: afterFacing,
      scale: afterScale,
      alpha: img.alpha * 0.65,
      flash: true
    });
  }

  // Invulnerability blink
  // Just been hit: shimmer, but never vanish. You should always be able to find yourself.
  if (player.invulnTimer > 0 && player.dashTimer <= 0) {
    const gy = player.footY - 74, a = 0.2 + 0.16 * Math.sin(time * 26), glow = ctx.createRadialGradient(player.footX, gy, 10, player.footX, gy, 104);
    glow.addColorStop(0, `rgba(255,255,255,${a})`); glow.addColorStop(0.7, `rgba(150,230,255,${a * 0.8})`); glow.addColorStop(1, "rgba(150,230,255,0)");
    ctx.fillStyle = glow; ctx.fillRect(player.footX - 104, gy - 104, 208, 208);
  }

  const frame = player.getSpriteFrame();
  let breathY = 1;
  if (frame === "idle") {
    breathY = 1 + Math.sin(player.idleTime * 4.2) * 0.018;
  }

  // Slight dynamic forward tilt when running fast or dashing
  let rot = 0;
  if (player.dashTimer > 0) rot = player.facing * 0.1;
  else if (!player.onGround) rot = player.facing * Math.max(-0.08, Math.min(0.08, player.vy * 0.0001));

  // Silky-smooth 6-frame HD Side-Profile walk & run cycle across ALL ground speeds (no choppy 4-frame sheet snapping!)
  const isPetra = player.characterId === "petra";
  const isSocrates = player.characterId === "socrates";
  const isBetto = player.characterId === "betto";
  const punchArt = isPetra ? doorArt("petra_punch") : isSocrates ? null : doorArt(isBetto ? "betto_punch" : "hero_punch");
  const hasConformedArmor = Boolean(!isPetra && !isSocrates && !isBetto && player.wornArmor && player.wornArmor.durability > 0 && assets.sheets && assets.sheets.heroArmorSide);
  const sideSheetKey = isPetra ? "petraSide" : (hasConformedArmor ? "heroArmorSide" : "heroSide");
  const hasSideSheet = Boolean(!isSocrates && !isBetto && assets.sheets && assets.sheets[sideSheetKey]);
  const useNewSideIdle = hasSideSheet && player.punchTimer <= 0;
  const useNewSideWalk =
    hasSideSheet &&
    player.onGround &&
    player.punchTimer <= 0 &&
    Math.abs(player.vx) > 28;
  let usingBakedWeaponArt = false;

  let activeWalkFrame = -1;
  let usingCustomCrouchArt = false;
  let usingLadderBackView = false;
  if (player.onLadder) {
    if (isBetto && assets.npcWalk && assets.npcWalk.betto && assets.npcWalk.betto.complete) {
      usingLadderBackView = true;
      const bSheet = assets.npcWalk.betto;
      const cw = bSheet.naturalWidth / 4;
      const ch = bSheet.naturalHeight / 4;
      const col = Math.floor(Math.abs(player.climbAnimTime || 0) * 1.3) % 4;
      const drawH = 298;
      const drawW = drawH * (cw / ch);
      ctx.save();
      ctx.translate(player.footX, player.footY + 10);
      ctx.scale(player.scaleX, player.scaleY);
      ctx.drawImage(bSheet, col * cw, 3 * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    } else {
      // Use the exact same back-view shop walk sprite when climbing steel ladders!
      const backKey = isSocrates ? "socratesBack" : isPetra ? "petraBack" : "heroBack";
      const backFrames = ["f0", "f1", "f2", "f3", "f4", "f5"];
      const climbIdx = Math.floor(Math.abs(player.climbAnimTime || 0) * 1.45) % backFrames.length;
      const backScale = isSocrates ? BACK_VIEW_SCALE.socrates : isPetra ? BACK_VIEW_SCALE.petra : BACK_VIEW_SCALE.cockatoo;
      if (assets.sheets && assets.sheets[backKey]) {
        usingLadderBackView = true;
        assets.drawSpriteFrame(ctx, backKey, backFrames[climbIdx], player.footX, player.footY + 4, {
          facing: 1,
          scale: backScale,
          scaleX: player.scaleX,
          scaleY: player.scaleY,
          tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
        });
      }
    }
  }
  // Dedicated real knee-bent combat crouch sprites for ALL 4 HEROES (+ Armored Captain Cockatoo & Left-Facing Good-Arm Socrates!)
  // Scaled to preserve 100% 1:1 head, torso & weapon volume with standing/walking sprites (bending knees lowers height slightly without shrinking body volume!)
  const useSocLeftCrouch = Boolean(isSocrates && player.facing === -1 && assets.socratesCrouchLeft && assets.socratesCrouchLeft.complete && assets.socratesCrouchLeft.naturalWidth > 0);
  const crouchImgKey =
    !player.crouching ? null :
    isPetra ? "petraCrouch" :
    isSocrates ? (useSocLeftCrouch ? "socratesCrouchLeft" : "socratesCrouch") :
    isBetto ? "bettoCrouch" :
    (hasConformedArmor && assets.heroArmorCrouch && assets.heroArmorCrouch.complete && assets.heroArmorCrouch.naturalWidth > 0)
      ? "heroArmorCrouch"
      : "heroCrouch";
  // Standing, jumping, falling, kneeling, punching, dashing, hurt: one drawing each (js/heroart.js). Walking goes on below.
  const actKey = isPetra ? "petraAct" : isSocrates ? "socratesAct" : isBetto ? "bettoAct" : hasConformedArmor && assets.sheets.heroArmorAct ? "heroArmorAct" : "heroAct";
  const turning = !isPetra && !isSocrates && !isBetto && (player.turnTimer || 0) > 0 && player.onGround && !player.crouching && player.punchTimer <= 0;
  const actPose = assets.sheets && assets.sheets[actKey] && !usingLadderBackView && !turning ? heroPose(player) : null;
  const activeCrouchImg = !actPose && crouchImgKey && assets[crouchImgKey] && assets[crouchImgKey].complete && assets[crouchImgKey].naturalWidth > 0
    ? assets[crouchImgKey]
    : null;

  if (usingLadderBackView) {
    // Already rendered back-view ladder climbing sprite above!
  } else if (actPose) {
    usingBakedWeaponArt = true;
    const kick = player.muzzleFlashTimer > 0 ? -player.facing * (isPetra ? 2 : 5) : 0;
    assets.drawSpriteFrame(ctx, actKey, actPose, player.footX + kick, player.footY + 4, {
      facing: player.facing || 1, scale: ART_SCALE[player.characterId] * HERO_SIZE_BOOST, scaleX: player.scaleX, scaleY: player.scaleY * breathY,
      rotation: actPose === "jump" || actPose === "fall" ? rot : 0, tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
    });
  } else if (activeCrouchImg) {
    usingCustomCrouchArt = true;
    const img = activeCrouchImg;
    // Exact 1:1 volume-matched crouch heights for the new hero size order:
    // Betto (tallest: 270px) > Captain Cockatoo (largest: 245px) > Socrates (179px) > Petra (~1/3 Captain: 86px)!
    const baseCrouchH = isSocrates ? 144 : isBetto ? 204 : isPetra ? 68 : 195;
    const drawH = Math.round(baseCrouchH * HERO_SIZE_BOOST);
    const drawW = (img.naturalWidth / img.naturalHeight) * drawH;
    const dir = player.facing || 1;
    const crouchFlip = useSocLeftCrouch ? 1 : dir;
    const recoilX = (player.muzzleFlashTimer > 0 ? -6 : (player.shootTimer > 0.42 ? -3.5 : 0)) * (useSocLeftCrouch ? -1 : 1);
    const anchorFracX = useSocLeftCrouch ? 0.54 : (isSocrates ? 0.46 : isPetra ? 0.45 : isBetto ? 0.47 : 0.44);
    ctx.save();
    ctx.translate(player.footX, player.footY + 6);
    ctx.scale(crouchFlip * player.scaleX, player.scaleY * breathY);
    ctx.drawImage(img, -drawW * anchorFracX + recoilX, -drawH, drawW, drawH);
    if (player.hurtTimer > 0.12 && assets.flashSheets && assets.flashSheets[crouchImgKey]) {
      ctx.globalAlpha = 0.65;
      ctx.drawImage(assets.flashSheets[crouchImgKey], -drawW * anchorFracX + recoilX, -drawH, drawW, drawH);
    }
    if (barrelOf(player)) {
      const bx = useSocLeftCrouch ? (-drawW * anchorFracX + recoilX - 2) : (drawW * (1 - anchorFracX) + recoilX + 2), by = isSocrates ? -drawH * 0.59 : isBetto ? -drawH * 0.41 : isPetra ? -drawH * 0.53 : -drawH * 0.50;
      drawBarrel(ctx, player, bx, by, useSocLeftCrouch ? -1 : 1, 0, isPetra ? 36 : isSocrates ? 70 : 82, time);
    }
    // Crisp low muzzle flash right at the crouched upper gun barrel bore!
    if (player.muzzleFlashTimer > 0) {
      const mX = useSocLeftCrouch ? (-drawW * anchorFracX + recoilX - 2) : (drawW * (1 - anchorFracX) + recoilX + 2);
      const mY = isSocrates ? -drawH * 0.59 : isBetto ? -drawH * 0.41 : isPetra ? -drawH * 0.53 : -drawH * 0.50;
      const isRapid = player.rapidTimer > 0;
      const isMega = player.megaTimer > 0;
      const col = isMega ? "#ffd166" : isSocrates ? "#ffb84d" : isRapid ? "#5ceeff" : "#7eefff";
      const fg = ctx.createRadialGradient(mX, mY, 2, mX, mY, 24);
      fg.addColorStop(0, "#ffffff");
      fg.addColorStop(0.45, col);
      fg.addColorStop(1, "rgba(92, 238, 255, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(mX, mY, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (isBetto && player.punchTimer > 0 && punchArt) {
    // Betto's punch: wind up, arm out, impact, then the arm stays out. Three cells of 640, sized so his head matches his walk.
    const t = player.punchTimer, cell = t > 0.41 ? 0 : t > 0.37 ? 1 : t > 0.1 ? 2 : 1, k = 0.486;
    ctx.save();
    ctx.translate(player.footX, player.footY + 4);
    ctx.scale(player.facing * k * player.scaleX, k * player.scaleY);
    ctx.drawImage(punchArt, cell * 640, 0, 640, 640, -306, cell === 2 ? -584 : -590, 640, 640);
    ctx.restore();
  } else if (isBetto) {
    // Playable Betto using his brand-new ultra-crisp 6-frame HD Nano Banana side-walk sheet (holding plasma rifle, zero jaggies!)
    const hasBettoHD = Boolean(assets.sheets && assets.sheets.bettoSide);
    const isMoving = player.onGround && Math.abs(player.vx) > 26;
    const spdRatio = Math.min(1.6, Math.abs(player.vx) / 280);
    const runLean = isMoving ? player.facing * Math.min(0.11, spdRatio * 0.07) : 0;
    const strideBob = 0; // the new walk drawings already rise and fall
    if (hasBettoHD) {
      usingBakedWeaponArt = true;
      const walkFrames = ["f0", "f1", "f2", "f3", "f4", "f5"];
      const wPos = isMoving ? player.runAnimTime * (1.3 + spdRatio * 0.28) : 0;
      activeWalkFrame = !player.onGround ? 1 : isMoving ? Math.floor(wPos) % 6 : 0;
      const nextIdx = (activeWalkFrame + 1) % 6;
      const wBlend = isMoving ? (wPos - Math.floor(wPos)) : 0;
      const bettoOpts = {
        facing: heroVisFacing,
        scale: 0.595 * HERO_SIZE_BOOST,
        scaleX: player.scaleX,
        scaleY: player.scaleY * breathY,
        rotation: rot + runLean,
        tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
      };
      if (isMoving) {
        assets.drawSpriteFrameBlended(ctx, "bettoSide", walkFrames[activeWalkFrame], walkFrames[nextIdx], wBlend, player.footX, player.footY + 4 - strideBob, bettoOpts);
      } else {
        assets.drawSpriteFrame(ctx, "bettoSide", !player.onGround ? "f1" : "idle", player.footX, player.footY + 4, bettoOpts);
      }
    } else {
      const bSheet = assets.npcWalk && assets.npcWalk.bluebird;
      const col = !player.onGround ? 1 : isMoving ? Math.floor(player.runAnimTime * 1.4) % 4 : 0;
      activeWalkFrame = col;
      ctx.save();
      ctx.translate(player.footX, player.footY + 10 - strideBob);
      ctx.rotate(rot + runLean);
      ctx.scale(heroVisFacing * player.scaleX, player.scaleY * breathY);
      if (bSheet && bSheet.complete && bSheet.naturalWidth > 0) {
        const cw = bSheet.naturalWidth / 4;
        const ch = bSheet.naturalHeight / 4;
        const drawH = Math.round(224 * HERO_SIZE_BOOST);
        const drawW = drawH * (cw / ch);
        ctx.drawImage(bSheet, col * cw, 2 * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
      }
      ctx.restore();
    }
  } else if (isSocrates) {
    // Full HD multi-sheet animation suite for Sergeant Socrates:
    // - Facing RIGHT (+1): shows his steampunk bionic right arm & brass monocle (socratesSide)!
    // - Facing LEFT  (-1): shows his GOOD olive-sleeved / red-feathered left arm & normal organic owl eye (socratesSideLeft)!
    const walk6 = ["f0", "f1", "f2", "f3", "f4", "f5"];
    const walk5 = ["f0", "f1", "f2", "f3", "f4"];
    const useLeftGoodArm = Boolean(player.facing === -1 && assets.sheets && assets.sheets.socratesSideLeft);
    const baseSideKey = useLeftGoodArm ? "socratesSideLeft" : "socratesSide";
    const hasSide = Boolean(assets.sheets && assets.sheets[baseSideKey]);
    const hasPunch = Boolean(assets.sheets && assets.sheets.socratesPunch);
    const hasRocket = Boolean(assets.sheets && assets.sheets.socratesRocket);

    let sheetKey = hasSide ? baseSideKey : "socrates";
    let sFrame = "idle";
    let socRot = rot;
    // Socrates stands shorter than Captain Cockatoo (Betto > Captain > Socrates > Petra)!
    let drawScale = hasSide ? 0.430 : prof.spriteScale * 1.0;
    let extraScaleX = 1;
    if (hasSide && player.punchTimer <= 0) {
      usingBakedWeaponArt = true;
    }

    if (player.punchTimer > 0 && hasPunch && hasRocket) {
      // Seamless 2-stage Wind-Up Thrust -> Detach & Rocket Punch Launch sequence!
      // Exact 1:1 height match: socrates_punch/rocket (211px) vs socrates_side (352px at 0.430) -> 0.430 * (352/211) = 0.718!
      const prog = 1 - Math.max(0, Math.min(1, player.punchTimer / 0.42));
      if (prog < 0.28) {
        sheetKey = "socratesPunch";
        const idx = Math.min(4, 2 + Math.floor((prog / 0.28) * 3));
        sFrame = walk5[idx];
      } else {
        sheetKey = "socratesRocket";
        const rProg = (prog - 0.28) / 0.72;
        const idx = Math.min(4, Math.floor(rProg * 5));
        sFrame = walk5[idx];
      }
      drawScale = 0.718;
    } else if (player.punchTimer > 0) {
      sFrame = "f4";
      socRot += player.facing * 0.14;
      extraScaleX = 1.12;
    } else if (!player.onGround) {
      sFrame = player.isJetFlying ? "f1" : (player.vy < 0 ? "f0" : "f3");
      socRot += player.facing * (player.isJetFlying ? 0.22 : 0.08);
    } else if (Math.abs(player.vx) > 22) {
      const sRatio = Math.min(1.4, Math.abs(player.vx) / 230);
      activeWalkFrame = Math.floor(player.runAnimTime * (1.35 + sRatio * 0.28)) % walk6.length;
      sFrame = walk6[activeWalkFrame];
      socRot += player.facing * Math.min(0.07, sRatio * 0.045);
    } else {
      // Standing still: true upright planted standing stance (NOT mid-walk)!
      activeWalkFrame = 6;
      sFrame = "idle";
    }

    // SOCRATES BRASS PEG-LEG ROCKET THRUSTER FLAME PLUME!
    if (player.isJetFlying) {
      ctx.save();
      const pegX = player.footX - player.facing * 9;
      const pegY = player.footY - 2;
      const flk = 0.82 + Math.sin(time * 58) * 0.24;
      const len = 76 * flk;

      ctx.translate(pegX, pegY);
      ctx.rotate(player.facing * -0.18);

      // Blazing ambient glow under brass thruster peg-leg
      const glow = ctx.createRadialGradient(0, 18, 4, 0, 24, 52 * flk);
      glow.addColorStop(0, "rgba(255, 245, 200, 0.92)");
      glow.addColorStop(0.45, "rgba(255, 148, 38, 0.65)");
      glow.addColorStop(1, "rgba(255, 70, 20, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 24, 52 * flk, 0, Math.PI * 2);
      ctx.fill();

      // Outer orange-gold rocket jet cone
      const flame = ctx.createLinearGradient(0, 0, 0, len);
      flame.addColorStop(0, "#ffffff");
      flame.addColorStop(0.28, "#7df9ff");
      flame.addColorStop(0.62, "#ffae36");
      flame.addColorStop(1, "rgba(255, 64, 24, 0)");
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.lineTo(0, len);
      ctx.lineTo(13, 0);
      ctx.closePath();
      ctx.fill();

      // Inner white-hot core jet
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(0, len * 0.56);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();

      // Expanding thruster shock diamonds
      ctx.strokeStyle = "rgba(125, 249, 255, 0.72)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 2; r++) {
        const ry = 14 + ((time * 180 + r * 26) % 44);
        ctx.beginPath();
        ctx.ellipse(0, ry, 10 - r * 2, 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Sleek floating PEG-JET fuel indicator whenever Socrates is flying or recharging!
    if (player.isJetFlying || player.jetFuel < 0.98) {
      ctx.save();
      const bw = 54;
      const bh = 6;
      const bx = player.footX - bw * 0.5;
      const by = player.y - 16;
      ctx.fillStyle = "rgba(10, 14, 20, 0.82)";
      ctx.strokeStyle = "#ffb84d";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 4);
      ctx.fill();
      ctx.stroke();
      const pct = Math.max(0, Math.min(1, player.jetFuel / (player.jetMaxFuel || 1)));
      ctx.fillStyle = pct > 0.25 ? "#5ceeff" : "#ff5436";
      ctx.fillRect(bx, by, bw * pct, bh);
      ctx.restore();
    }

    // socratesSideLeft is already drawn facing LEFT (with his good left arm on the near side!), so drawFacing = 1!
    const socDrawFacing = (sheetKey === "socratesSideLeft") ? 1 : (player.facing || 1);
    assets.drawSpriteFrame(ctx, sheetKey, sFrame, player.footX, player.footY + 4, {
      facing: socDrawFacing,
      scale: drawScale * HERO_SIZE_BOOST,
      scaleX: player.scaleX * extraScaleX,
      scaleY: player.scaleY * breathY,
      rotation: socRot,
      tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
    });

    // Heavy Steampunk Bionic Fist Ignition Burst during Socrates's Rocket-Punch!
    if (player.punchTimer > 0.14) {
      ctx.save();
      const fistX = player.footX + player.facing * 56;
      const fistY = player.y + 52;
      const g = ctx.createRadialGradient(fistX, fistY, 4, fistX, fistY, 36);
      g.addColorStop(0, "rgba(255, 240, 175, 0.92)");
      g.addColorStop(0.55, "rgba(255, 145, 36, 0.55)");
      g.addColorStop(1, "rgba(255, 90, 20, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fistX, fistY, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (useNewSideIdle || useNewSideWalk) {
    const walkFrames = ["f0", "f1", "f2", "f3", "f4", "f5"];
    const spdRatio = Math.min(1.6, Math.abs(player.vx) / 260);
    const wPos = useNewSideWalk ? player.runAnimTime * (1.28 + spdRatio * 0.28) : 0;
    activeWalkFrame = useNewSideWalk ? Math.floor(wPos) % walkFrames.length : 0;
    const nextWalkIdx = (activeWalkFrame + 1) % walkFrames.length;
    const wBlend = useNewSideWalk ? (wPos - Math.floor(wPos)) : 0;
    // Smooth athletic forward lean & subtle stride cadence bounce as speed rises!
    const runLean = useNewSideWalk ? player.facing * Math.min(0.095, spdRatio * 0.058) : 0;
    const strideBob = 0; // the new walk drawings already rise and fall
    // Both Captain Cockatoo (and Armored variant!) AND Petra now use 2400x420 HD walk sheets physically holding their rifles in both hands!
    usingBakedWeaponArt = true;
    // Captain Cockatoo is the largest muscular hero (~245px); Petra is petite (~86px, ~1/3 Captain's size)!
    const heroBaseScale = (isPetra ? 0.190 : 0.555) * HERO_SIZE_BOOST;

    // Smooth Forward-Walk Turnaround Pivot for Captain Cockatoo whenever turning Left <-> Right (NO horizontal mirror snap!)
    const turnSheetKey = !isPetra && (player.turnTimer || 0) > 0
      ? (hasConformedArmor && assets.sheets && assets.sheets.heroArmorTurn ? "heroArmorTurn" : "heroTurn")
      : null;
    if (turnSheetKey && assets.sheets && assets.sheets[turnSheetKey]) {
      const turnFrames = ["f0", "f1", "f2", "f3", "f4"];
      const tProg = 1 - Math.max(0, Math.min(1, player.turnTimer / (player.turnDuration || 0.24)));
      // f0 = 3/4 Right -> f2 = Straight Forward Walk -> f4 = 3/4 Left
      const tPos = player.facing === -1 ? (tProg * 4) : ((1 - tProg) * 4);
      const tIdxA = Math.max(0, Math.min(4, Math.floor(tPos)));
      const tIdxB = Math.max(0, Math.min(4, tIdxA + (player.facing === -1 ? 1 : -1)));
      const tBlend = Math.abs(tPos - Math.floor(tPos));
      assets.drawSpriteFrameBlended(ctx, turnSheetKey, turnFrames[tIdxA], turnFrames[tIdxB], tBlend, player.footX, player.footY + 4 - strideBob * 0.6, {
        facing: 1,
        scale: heroBaseScale,
        scaleX: player.scaleX,
        scaleY: player.scaleY * breathY,
        rotation: rot * 0.5,
        tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
      });
    } else {
      const sideOpts = {
        facing: !isPetra ? player.facing : heroVisFacing,
        scale: heroBaseScale,
        scaleX: player.scaleX,
        scaleY: player.scaleY * breathY,
        rotation: rot + runLean,
        tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
      };
      if (useNewSideWalk) {
        assets.drawSpriteFrameBlended(ctx, sideSheetKey, walkFrames[activeWalkFrame], walkFrames[nextWalkIdx], wBlend, player.footX, player.footY + 4 - strideBob, sideOpts);
      } else {
        assets.drawSpriteFrame(ctx, sideSheetKey, !player.onGround ? "f1" : "idle", player.footX, player.footY + 4, sideOpts);
      }
    }
  } else if (player.punchTimer > 0 && punchArt) {
    // The punch, matched to the size of the walk art, with the arm at full stretch
    const k = (isPetra ? 0.19 * 1.096 : 0.555 * 1.28) * HERO_SIZE_BOOST * 0.5, ax = isPetra ? 268 : 212, ay = isPetra ? 652 : 572;
    ctx.save();
    ctx.translate(player.footX, player.footY + 4);
    ctx.scale(player.facing * k * player.scaleX, k * player.scaleY);
    ctx.drawImage(punchArt, -ax, -ay);
    ctx.restore();
  } else {
    assets.drawSpriteFrame(ctx, prof.sheet, frame, player.footX, player.footY + 3, {
      facing: heroVisFacing,
      scale: prof.spriteScale * HERO_SIZE_BOOST,
      scaleX: player.scaleX,
      scaleY: player.scaleY * breathY,
      rotation: rot,
      tintAlpha: player.hurtTimer > 0.12 ? 0.65 : 0
    });
  }

  // Tactical 3D Plasma Blaster OR Baked-In HD Rifle/Cannon Muzzle Flash!
  // All 4 Heroes now hold their weapons physically in their HD sprite sheets (unless carrying Socrates's special rescue Bazooka)!
  if (!usingCustomCrouchArt && player.punchTimer <= 0 && !player.onLadder && actPose !== "hurt") {
    if (usingBakedWeaponArt && (player.bazookaAmmo || 0) <= 0) {
      const aimRot = player.crouching ? 0 : (player.visualAimAngle || 0), tip = gunTip(player.characterId, actPose, Math.max(0, activeWalkFrame));
      const muzzleDx = tip ? tip.dx : isSocrates ? 82 : isPetra ? 39 : isBetto ? 94 : 94;
      const muzzleDy = tip ? tip.dy : isSocrates ? 114 : isPetra ? 48 : isBetto ? 140 : 124;
      const bTipX = player.footX + player.facing * muzzleDx;
      const bTipY = player.footY - muzzleDy + Math.sin(aimRot) * (isPetra ? 11 : 26);
      const grown = drawBarrel(ctx, player, bTipX - player.facing * (tip ? 4 : isBetto ? 36 : 0), bTipY - Math.sin(aimRot) * (isPetra ? 11 : 26) + (tip ? 0 : isBetto ? 12 : isPetra ? 4 : 0), player.facing, aimRot + (isSocrates && !["idle", "dash", "kneel"].includes(actPose) ? -0.28 : 0), isPetra ? 36 : isSocrates ? 70 : 82, time);
      // Aim sightline when aiming UP at airborne foes or DOWN from rooftops!
      if (Math.abs(aimRot) > 0.18) {
        const wAng = player.facing === 1 ? aimRot : Math.PI - aimRot;
        const endX = bTipX + Math.cos(wAng) * 290;
        const endY = bTipY + Math.sin(wAng) * 290;
        const sg = ctx.createLinearGradient(bTipX, bTipY, endX, endY);
        sg.addColorStop(0, player.hasGoldenCannon ? "rgba(255, 215, 72, 0.75)" : isSocrates ? "rgba(255, 184, 77, 0.72)" : isPetra ? "rgba(255, 110, 199, 0.72)" : isBetto ? "rgba(72, 240, 208, 0.65)" : "rgba(92, 238, 255, 0.65)");
        sg.addColorStop(1, "rgba(92, 238, 255, 0)");
        ctx.save();
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(bTipX, bTipY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      // Crisp starburst muzzle flash right at the baked HD rifle/cannon barrel tip!
      if (player.muzzleFlashTimer > 0) {
        const mf = player.muzzleFlashTimer / 0.075;
        ctx.save();
        const col = player.hasGoldenCannon ? "rgba(255, 215, 72, 0.92)" : isSocrates ? "rgba(255, 184, 77, 0.90)" : isPetra ? "rgba(255, 110, 199, 0.88)" : isBetto ? "rgba(72, 240, 208, 0.88)" : "rgba(92, 238, 255, 0.88)";
        if (grown) { const wa = player.facing === 1 ? aimRot : Math.PI - aimRot; ctx.translate(Math.cos(wa) * grown, Math.sin(wa) * grown); }
        const big = isPetra ? 20 : 36, glow = ctx.createRadialGradient(bTipX, bTipY, 2, bTipX, bTipY, big * mf);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.45, col);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bTipX, bTipY, big * mf, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      drawHeroBlaster(ctx, assets, player, time, activeWalkFrame);
    }
  }

  // === CONFORMED WEARABLE ARMOR AURA & DAMAGE FEEDBACK (NO floating chestplate icon!) ===
  // Captain Cockatoo switches to his true Nano Banana conformed armored sprite (heroArmorSide);
  // all heroes also show subtle power-armor energy trim & low-durability warning sparks!
  if (!usingLadderBackView && player.wornArmor && player.wornArmor.durability > 0) {
    const arm = player.wornArmor;
    const durRatio = arm.durability / Math.max(1, arm.maxDurability);
    const isPower = arm.id === "power";
    const isTitanium = arm.id === "titanium";
    const chestX = player.footX;
    const chestY = player.footY - Math.round(92 * HERO_SIZE_BOOST);
    ctx.save();
    if (isPower || isTitanium) {
      const ag = ctx.createRadialGradient(chestX, chestY, 16, chestX, chestY, isPower ? 82 : 66);
      ag.addColorStop(0, isPower ? "rgba(255, 206, 72, 0.24)" : "rgba(92, 238, 255, 0.20)");
      ag.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(chestX, chestY, isPower ? 82 : 66, 0, Math.PI * 2);
      ctx.fill();
    }
    if (durRatio <= 0.35 && Math.sin(time * 28) > 0.15) {
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(chestX + Math.sin(time * 36) * 18, chestY + Math.cos(time * 30) * 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Active Power-Up & Super Move Auras + 360° Repulsor Dome + Hovering Wingman Guardian Drone!
  if ((player.repulsorFlash || 0) > 0) {
    const rf = player.repulsorFlash / 0.32;
    const rad = (275 + (player.repulsorTier || 0) * 35) * (1.05 - rf * 0.55);
    ctx.save();
    const rg = ctx.createRadialGradient(player.footX, player.y + 58, 12, player.footX, player.y + 58, rad);
    rg.addColorStop(0, "rgba(255, 255, 255, 0)");
    rg.addColorStop(0.72, `rgba(92, 238, 255, ${(0.36 * rf).toFixed(3)})`);
    rg.addColorStop(0.92, `rgba(255, 209, 102, ${(0.72 * rf).toFixed(3)})`);
    rg.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(player.footX, player.y + 58, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (player.wingDroneActive) {
    const dx = player.footX - player.facing * 46 + Math.cos(time * 3.4) * 10;
    const dy = player.footY - 148 + Math.sin(time * 5.2) * 8;
    ctx.save();
    const dg = ctx.createRadialGradient(dx, dy, 3, dx, dy, 26);
    dg.addColorStop(0, "rgba(92, 238, 255, 0.72)");
    dg.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, dy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5ceeff";
    ctx.beginPath();
    ctx.arc(dx + player.facing * 6, dy - 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (player.superFlashTimer > 0 || player.superBlitzTimer > 0) {
    const col = player.characterId === "petra" ? "255, 110, 199" : player.characterId === "socrates" ? "255, 184, 77" : "92, 238, 255";
    const aura = ctx.createRadialGradient(player.footX, player.y + 52, 12, player.footX, player.y + 52, 96);
    aura.addColorStop(0, `rgba(${col}, 0.65)`);
    aura.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(player.footX, player.y + 52, 96, 0, Math.PI * 2);
    ctx.fill();
  }

  if (player.megaTimer > 0) {
    const pulse = 0.85 + Math.sin(time * 14) * 0.15;
    const aura = ctx.createRadialGradient(player.footX, player.y + 52, 12, player.footX, player.y + 52, 74 * pulse);
    aura.addColorStop(0, "rgba(255, 209, 102, 0.34)");
    aura.addColorStop(1, "rgba(255, 120, 20, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(player.footX, player.y + 52, 74 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  if (player.shieldCharges > 0) {
    ctx.save();
    const pulse = 0.72 + Math.sin(time * 7) * 0.22;
    ctx.strokeStyle = `rgba(102, 240, 138, ${pulse})`;
    ctx.fillStyle = "rgba(92, 224, 107, 0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(player.footX, player.y + 54, 52, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

}

// Per-frame hand anchor coordinates (relative to footX/footY in facing=+1 space)
// so each hero actually grips their weapon inside their swinging hand while walking!
const HERO_HAND_ANCHORS = {
  cockatoo: {
    shoulder: { x: -6, y: -82 },
    raisedGrip: { x: 18, y: -60 },
    gunScale: 0.94,
    frames: [
      { x: -16, y: -44, ang: 0.68 },
      { x: -10, y: -44, ang: 0.56 },
      { x: -2,  y: -44, ang: 0.46 },
      { x: -8,  y: -44, ang: 0.54 },
      { x: 12,  y: -46, ang: 0.30 },
      { x: 18,  y: -47, ang: 0.22 }
    ]
  },
  petra: {
    shoulder: { x: -2, y: -80 },
    raisedGrip: { x: 16, y: -62 },
    gunScale: 0.74,
    frames: [
      { x: 12, y: -48, ang: 0.36 },
      { x: -2, y: -45, ang: 0.52 },
      { x: -4, y: -45, ang: 0.54 },
      { x: -5, y: -45, ang: 0.56 },
      { x: 12, y: -48, ang: 0.34 },
      { x: 16, y: -49, ang: 0.28 }
    ]
  },
  socrates: {
    shoulder: { x: 2, y: -62 },
    raisedGrip: { x: 18, y: -46 },
    gunScale: 0.88,
    frames: [
      { x: 12, y: -35, ang: 0.34 },
      { x: 9,  y: -36, ang: 0.40 },
      { x: 10, y: -36, ang: 0.36 },
      { x: 14, y: -35, ang: 0.30 },
      { x: 11, y: -36, ang: 0.34 }
    ]
  },
  betto: {
    shoulder: { x: 2, y: -82 },
    raisedGrip: { x: 16, y: -62 },
    gunScale: 0.86,
    frames: [
      { x: 8,  y: -50, ang: 0.34 },
      { x: 14, y: -51, ang: 0.28 },
      { x: 4,  y: -50, ang: 0.42 },
      { x: 12, y: -51, ang: 0.30 }
    ]
  }
};

function drawHeroGrippingArm(ctx, charId, shX, shY, grX, grY, raiseAmt) {
  if (raiseAmt < 0.08) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, raiseAmt * 1.4);
  const elbowX = (shX + grX) * 0.48 - 4;
  const elbowY = Math.max(shY, grY) + 12;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (charId === "petra") {
    ctx.strokeStyle = "#7a1432";
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();

    ctx.strokeStyle = "#e85c8a";
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();

    ctx.fillStyle = "#b82038";
    ctx.strokeStyle = "#520d1a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(shX, shY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (charId === "socrates") {
    ctx.strokeStyle = "#1a1712";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();

    ctx.strokeStyle = "#73694f";
    ctx.lineWidth = 12.5;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();

    ctx.strokeStyle = "#d9ae52";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY - 3);
    ctx.lineTo(grX, grY - 3);
    ctx.stroke();

    ctx.fillStyle = "#c99a3e";
    ctx.strokeStyle = "#1f1a12";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(elbowX, elbowY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4d5d32";
    ctx.beginPath();
    ctx.arc(shX, shY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#182414";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();
    ctx.strokeStyle = "#e6ece8";
    ctx.lineWidth = 12.5;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    ctx.strokeStyle = "#1a2b16";
    ctx.lineWidth = 15.5;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();
    ctx.strokeStyle = "#52783e";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(grX, grY);
    ctx.stroke();

    ctx.fillStyle = "#3f5c2f";
    ctx.strokeStyle = "#172412";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(shX, shY, 10, 7.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrippingHandOverlay(ctx, charId, isForegrip = false) {
  ctx.save();
  if (charId === "petra") {
    ctx.fillStyle = "#e85c8a";
    ctx.strokeStyle = "#6e1836";
    ctx.lineWidth = 1.6;
    if (isForegrip) {
      ctx.beginPath();
      ctx.roundRect(22, 2, 11, 8, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-5, -3, 11, 11, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-2, -7, 8, 4.5, 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (charId === "socrates") {
    ctx.fillStyle = "#5c646d";
    ctx.strokeStyle = "#171a1f";
    ctx.lineWidth = 2;
    if (isForegrip) {
      ctx.beginPath();
      ctx.roundRect(24, 1, 14, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d9ae52";
      ctx.fillRect(27, 4, 8, 3);
    } else {
      ctx.beginPath();
      ctx.roundRect(-7, -5, 15, 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9aa3ad";
      ctx.fillRect(-3, -3, 9, 4);
      ctx.fillRect(-3, 2, 9, 4);
      ctx.fillStyle = "#d9ae52";
      ctx.fillRect(-6, -8, 10, 4);
      ctx.strokeRect(-6, -8, 10, 4);
    }
  } else if (charId === "betto") {
    // Betto's cobalt-blue feathered hand gripping the blaster!
    ctx.fillStyle = "#2b7de9";
    ctx.strokeStyle = "#0e2954";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-5, -3, 12, 11, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4fa8ff";
    ctx.beginPath();
    ctx.roundRect(-3, -7, 8, 4.5, 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#4d7339";
    ctx.strokeStyle = "#182613";
    ctx.lineWidth = 2;
    if (isForegrip) {
      ctx.beginPath();
      ctx.roundRect(23, 1, 13, 9.5, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-6, -4, 13.5, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#263d1b";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-1, -1);
      ctx.lineTo(6, -1);
      ctx.moveTo(-1, 3);
      ctx.lineTo(6, 3);
      ctx.stroke();
      ctx.fillStyle = "#5d8746";
      ctx.strokeStyle = "#182613";
      ctx.beginPath();
      ctx.roundRect(-4, -8, 9, 5, 2.5);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHeroBlaster(ctx, assets, player, time, activeWalkFrame = -1) {
  const charId = player.characterId || "cockatoo";
  const isPetra = charId === "petra";
  const isSocrates = charId === "socrates";
  const cfg = HERO_HAND_ANCHORS[charId] || HERO_HAND_ANCHORS.cockatoo;
  const firing = player.shootTimer > 0;
  const r = Math.max(0, Math.min(1, player.gunRaise || 0));

  let hand;
  if (activeWalkFrame >= 0 && cfg.frames[activeWalkFrame]) {
    hand = cfg.frames[activeWalkFrame];
  } else if (player.onGround && Math.abs(player.vx) > 45) {
    const swing = Math.sin(player.runAnimTime * Math.PI);
    hand = {
      x: 4 + swing * 12,
      y: -48 + Math.abs(swing) * 3,
      ang: 0.36 - swing * 0.14
    };
  } else {
    hand = cfg.frames[2] || cfg.frames[0];
  }

  const heroScaleBoost = isSocrates ? 1.44 : 1.32;
  const crouchDrop = player.crouching ? 30 : 0;
  const gripX = (hand.x + (cfg.raisedGrip.x - hand.x) * r) * heroScaleBoost;
  const gripY = (hand.y + (cfg.raisedGrip.y - hand.y) * r) * heroScaleBoost + crouchDrop;
  const aimRot = player.crouching ? 0 : (player.visualAimAngle || 0);
  const gunAngle = player.crouching ? 0 : (hand.ang * (1 - r) + aimRot * r);
  const recoil = player.muzzleFlashTimer > 0 ? (isSocrates ? -11 : -8) : firing ? -2.5 : 0;

  const visF = (typeof player.visualFacing === "number" && Math.abs(player.visualFacing) >= 0.14) ? player.visualFacing : player.facing;
  ctx.save();
  ctx.translate(player.footX, player.footY);
  ctx.scale(visF, 1);

  const recoilX = Math.cos(gunAngle) * recoil;
  const recoilY = Math.sin(gunAngle) * recoil;

  // The bazooka rides on the shoulder and points where you aim, whether you are firing or not.
  const tube = player.bazookaAmmo > 0 && assets && assets.items && assets.items.bazooka;
  if (tube && tube.complete && tube.naturalWidth > 0) {
    const [size, up, fwd] = isPetra ? [74, 45, 9] : isSocrates ? [158, 108, 22] : charId === "betto" ? [150, 152, 20] : [158, 120, 20];
    ctx.translate(recoil * 1.4, -up + crouchDrop * (isPetra ? 0.6 : 1.4)); ctx.rotate(aimRot); ctx.drawImage(tube, fwd - size / 2, -size / 2, size, size);
    if (player.muzzleFlashTimer > 0) { const mx = fwd + size * 0.52, q = size * 0.3, fl = ctx.createRadialGradient(mx, 0, 3, mx, 0, q); fl.addColorStop(0, "#ffffff"); fl.addColorStop(0.45, "#ffd166"); fl.addColorStop(1, "rgba(255,90,20,0)"); ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(mx, 0, q, 0, 7); ctx.fill(); }
    ctx.restore(); return;
  }

  // === REAL 3D NANO BANANA RENDERED WEAPON HELD CLEANLY IN HAND (ZERO PIXELATED VECTOR GUN OR FAKE FOREARM TUBE!) ===
  const weaponImg = assets && assets.weapons && (assets.weapons[charId] || assets.weapons.cockatoo);
  if (player.bazookaAmmo <= 0 && weaponImg && weaponImg.complete && weaponImg.naturalWidth > 0) {
    ctx.translate(gripX + recoilX, gripY + recoilY);
    ctx.rotate(gunAngle);

    // Subtle laser sightline when aiming upward at flying wasps/drones/Hover-Throne Caliban
    if (aimRot < -0.18 && r > 0.4) {
      const sightGrad = ctx.createLinearGradient(58, -10, 320, -10);
      sightGrad.addColorStop(
        0,
        isPetra ? "rgba(255, 110, 199, 0.55)" : isSocrates ? "rgba(255, 184, 77, 0.6)" : charId === "betto" ? "rgba(72, 240, 208, 0.6)" : "rgba(92, 238, 255, 0.55)"
      );
      sightGrad.addColorStop(1, "rgba(92, 238, 255, 0)");
      ctx.strokeStyle = sightGrad;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(58, -10);
      ctx.lineTo(320, -10);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Crisp 3D rifle scaled cleanly to match the hero's body proportions, anchored physically inside the gloved grip!
    const wDrawW = isSocrates ? 88 : isPetra ? 84 : charId === "betto" ? 82 : 88;
    const wDrawH = (weaponImg.naturalHeight / weaponImg.naturalWidth) * wDrawW;
    const gripOffsetX = isSocrates ? -18 : -22;
    const gripOffsetY = isSocrates ? -wDrawH * 0.56 : -wDrawH * 0.66;
    ctx.drawImage(weaponImg, gripOffsetX, gripOffsetY, wDrawW, wDrawH);

    // Shaded forearm cuff & gripping fingers wrapping right over the pistol grip so Socrates & Petra physically HOLD their guns!
    if (isSocrates) {
      ctx.fillStyle = "#5c4a38";
      ctx.strokeStyle = "#221810";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-24, -7, 22, 15, 5);
      ctx.fill();
      ctx.stroke();
    }
    drawGrippingHandOverlay(ctx, charId, false);

    // Bright plasma starburst muzzle flash right at the 3D barrel tip!
    if (player.muzzleFlashTimer > 0) {
      const f = player.muzzleFlashTimer / 0.075;
      const mX = gripOffsetX + wDrawW + 2;
      const mY = gripOffsetY + wDrawH * 0.38;
      const glow = ctx.createRadialGradient(mX, mY, 3, mX, mY, 38 * f);
      glow.addColorStop(0, "rgba(255, 255, 235, 0.98)");
      glow.addColorStop(
        0.45,
        isPetra ? "rgba(255, 110, 199, 0.85)" : isSocrates ? "rgba(255, 184, 77, 0.9)" : charId === "betto" ? "rgba(72, 240, 208, 0.88)" : "rgba(92, 238, 255, 0.85)"
      );
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mX, mY, 38 * f, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(mX - 4, mY);
      ctx.lineTo(mX + 18, mY - 12 * f);
      ctx.lineTo(mX + 9, mY);
      ctx.lineTo(mX + 26, mY);
      ctx.lineTo(mX + 9, mY + 2);
      ctx.lineTo(mX + 18, mY + 12 * f);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  drawHeroGrippingArm(ctx, charId, cfg.shoulder.x, cfg.shoulder.y + crouchDrop, gripX + recoilX, gripY + recoilY, player.crouching ? 1 : r);

  // Weapon space centered directly on PISTOL GRIP (0, 0) = inside the hero's hand!
  ctx.translate(gripX + recoilX, gripY + recoilY);
  ctx.rotate(gunAngle);
  ctx.scale(cfg.gunScale, cfg.gunScale);

  if (aimRot < -0.18 && r > 0.4) {
    const sightGrad = ctx.createLinearGradient(74, -10, 340, -10);
    sightGrad.addColorStop(
      0,
      isPetra ? "rgba(255, 110, 199, 0.55)" : isSocrates ? "rgba(255, 184, 77, 0.6)" : "rgba(92, 238, 255, 0.55)"
    );
    sightGrad.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.strokeStyle = sightGrad;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(74, -10);
    ctx.lineTo(340, -10);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.save();
  ctx.translate(0, -10);

  if (player.bazookaAmmo > 0) {
    // HEAVY WASTELAND BAZOOKA LAUNCHER resting on the hero's shoulder!
    // Rear exhaust bell
    ctx.fillStyle = "#333d28";
    ctx.strokeStyle = "#10140d";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(-38, -16);
    ctx.lineTo(-38, 10);
    ctx.lineTo(-24, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy olive-drab rocket launch tube
    ctx.fillStyle = "#4f613d";
    ctx.beginPath();
    ctx.roundRect(-26, -12, 84, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Top specular highlight + weathered brass retaining bands
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(-22, -10, 76, 5);
    ctx.fillStyle = "#d9a944";
    ctx.fillRect(-6, -12, 7, 20);
    ctx.fillRect(34, -12, 7, 20);

    // Pistol grip & foregrip
    ctx.fillStyle = "#262d36";
    ctx.beginPath();
    ctx.roundRect(-4, 7, 10, 14, 3);
    ctx.roundRect(22, 6, 9, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Pop-up iron sight
    ctx.strokeStyle = "#d9a944";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, -22, 10, 10);

    // Loaded crimson warhead nosecone protruding from muzzle!
    ctx.fillStyle = "#ff4433";
    ctx.strokeStyle = "#1a0a08";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(58, -10);
    ctx.quadraticCurveTo(78, -2, 58, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing muzzle blast flare on shot
    if (player.muzzleFlashTimer > 0) {
      const fl = ctx.createRadialGradient(72, -2, 3, 72, -2, 36);
      fl.addColorStop(0, "#ffffff");
      fl.addColorStop(0.45, "#ffd166");
      fl.addColorStop(1, "rgba(255, 90, 20, 0)");
      ctx.fillStyle = fl;
      ctx.beginPath();
      ctx.arc(72, -2, 36, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // Rear stock
  ctx.fillStyle = isSocrates ? "#3b2c1d" : "#1c222b";
  ctx.strokeStyle = "#0a0d12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -4, 21, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Pistol grip (centered right at local origin!)
  ctx.fillStyle = "#2b3340";
  ctx.beginPath();
  ctx.roundRect(-4, 5, 10, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Angled tactical energy magazine
  ctx.fillStyle = isPetra ? "#c92a4b" : isSocrates ? "#8c6b2e" : "#3a4654";
  ctx.beginPath();
  ctx.moveTo(20, 7);
  ctx.lineTo(30, 7);
  ctx.lineTo(34, 20);
  ctx.lineTo(23, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chunky metallic receiver (Custom themed per hero!)
  const bodyGrad = ctx.createLinearGradient(0, -10, 0, 9);
  bodyGrad.addColorStop(0, isPetra ? "#ff6b81" : isSocrates ? "#e2b857" : "#cfd8e3");
  bodyGrad.addColorStop(0.45, isPetra ? "#b82038" : isSocrates ? "#6c7344" : "#6b7888");
  bodyGrad.addColorStop(1, isPetra ? "#6e1020" : isSocrates ? "#3a3f24" : "#2f3845");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#0d1117";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(2, -10, 44, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Extended barrel & bold muzzle brake
  ctx.fillStyle = isSocrates ? "#5e533c" : "#262f3b";
  ctx.fillRect(45, -7, 21, 11);
  ctx.strokeRect(45, -7, 21, 11);
  ctx.fillStyle = isSocrates ? "#f0cf7b" : "#e2e8f0";
  ctx.fillRect(47, -5, 17, 2.8);
  ctx.fillStyle = isSocrates ? "#a87e2d" : "#181d25";
  ctx.fillRect(63, -10, isSocrates ? 10 : 8, isSocrates ? 17 : 15);
  ctx.strokeRect(63, -10, isSocrates ? 10 : 8, isSocrates ? 17 : 15);

  // Glowing plasma core coils along side of rifle
  const coilColor = isPetra ? "#ff6ec7" : isSocrates ? "#ffb84d" : "#5ceeff";
  ctx.fillStyle = firing ? "#ffffff" : coilColor;
  ctx.fillRect(10, -4, 9, 5.5);
  ctx.fillRect(22, -4, 9, 5.5);
  ctx.fillRect(34, -4, 8, 5.5);

  // Top tactical reflex scope
  ctx.fillStyle = "#1e2530";
  ctx.fillRect(12, -16, 20, 6);
  ctx.strokeRect(12, -16, 20, 6);
  ctx.fillStyle = "#ff453a";
  ctx.fillRect(28, -14.5, 3.5, 3);

  // Subtle laser sight beam forward ONLY when raised to fire/aim
  if (r > 0.5) {
    ctx.strokeStyle = isPetra
      ? "rgba(255, 110, 199, 0.28)"
      : isSocrates
        ? "rgba(255, 184, 77, 0.28)"
        : "rgba(92, 238, 255, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, -1.5);
    ctx.lineTo(132, -1.5);
    ctx.stroke();
  }

  // Huge bright starburst muzzle flash when firing!
  if (player.muzzleFlashTimer > 0) {
    const f = player.muzzleFlashTimer / 0.075;
    const glow = ctx.createRadialGradient(77, -1.5, 3, 77, -1.5, 38 * f);
    glow.addColorStop(0, "rgba(255, 255, 235, 0.98)");
    glow.addColorStop(
      0.45,
      isPetra ? "rgba(255, 110, 199, 0.85)" : isSocrates ? "rgba(255, 184, 77, 0.9)" : "rgba(92, 238, 255, 0.85)"
    );
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(77, -1.5, 38 * f, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(72, -1.5);
    ctx.lineTo(95, -14 * f);
    ctx.lineTo(85, -1.5);
    ctx.lineTo(103, -1.5);
    ctx.lineTo(85, 2);
    ctx.lineTo(95, 13 * f);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Gripping hand & thumb wrapped RIGHT OVER the pistol grip (plus foregrip support hand when raised!)
  drawGrippingHandOverlay(ctx, charId, false);
  if (r > 0.35) {
    drawGrippingHandOverlay(ctx, charId, true);
  }

  ctx.restore();
}

function drawProjectile(ctx, assets, pr, time = 0) {
  if (pr.unseen || pr.zap) return;
  if (pr.special) { drawGunShot(ctx, pr, time); return; }
  if (pr.isSteelFeather) { drawSteelFeather(ctx, pr); return; }
  ctx.save();
  if (pr.magic && drawMagic(ctx, pr.magic, pr.x, pr.y, Math.atan2(pr.vy, pr.vx), { size: pr.magic === "mist" ? pr.r : pr.size || 1, age: pr.age || 0, time, seed: pr.seed || 0, left: pr.maxLife ? Math.max(0, pr.life / pr.maxLife) : 1 })) { ctx.restore(); return; }
  if (pr.isDynamite) {
    // 3D Pixar-style bundled red TNT Dynamite with sizzling live spark fuse & ground blast-radius warning ring!
    if (pr.landed) {
      const urg = 1 - Math.max(0, Math.min(1, pr.fuseTimer / 0.68));
      const pulse = 0.55 + Math.sin(time * (22 + urg * 24)) * 0.45;
      const rad = pr.blastRadius || 96;
      // Glowing danger blast-zone circle on the street so you can dodge!
      ctx.fillStyle = `rgba(255, 59, 48, ${0.12 + urg * 0.22})`;
      ctx.strokeStyle = `rgba(255, 85, 55, ${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.ellipse(pr.x, GROUND_Y + 2, rad, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Urgent floating "! TNT !" warning tag
      ctx.fillStyle = pulse > 0.5 ? "#ffffff" : "#ffd166";
      ctx.font = "900 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("⚠ TNT ⚠", pr.x, pr.y - 34);
    }

    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.landed ? 0.14 : pr.spin || 0);

    if (pr.isBlackBomb) {
      // Classic glossy black iron fuse-bomb hurled by Buzzard Bomber & Jetpack Tomcat!
      const bg = ctx.createRadialGradient(-5, -5, 2, 0, 0, 17);
      bg.addColorStop(0, "#687280");
      bg.addColorStop(0.35, "#232830");
      bg.addColorStop(1, "#090b0f");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 2, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#12151a";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Fuse cap & curved burning wick
      ctx.fillStyle = "#5c6674";
      ctx.fillRect(-5, -16, 10, 6);
      ctx.strokeStyle = "#d9c29c";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(6, -24, 12, -22);
      ctx.stroke();
      const spk = 6 + Math.sin(time * 52) * 3;
      const sg = ctx.createRadialGradient(12, -22, 1, 12, -22, spk * 2.2);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(0.45, "#ffe066");
      sg.addColorStop(1, "rgba(255, 90, 20, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(12, -22, spk * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const tntImg = assets && assets.props && assets.props.dynamite;
    if (tntImg && tntImg.complete && tntImg.naturalWidth > 0) {
      const drawH = 56;
      const drawW = (tntImg.naturalWidth / tntImg.naturalHeight) * drawH;
      ctx.drawImage(tntImg, -drawW * 0.5, -drawH * 0.58, drawW, drawH);
      // Blazing animated golden spark starburst right at the lit fuse tip!
      const spk = 7 + Math.sin(time * 48) * 3.5;
      const fx = 2;
      const fy = -drawH * 0.5;
      const sg = ctx.createRadialGradient(fx, fy, 1, fx, fy, spk * 2.5);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(0.42, "#ffe066");
      sg.addColorStop(0.75, "rgba(255, 110, 24, 0.7)");
      sg.addColorStop(1, "rgba(255, 60, 12, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(fx, fy, spk * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Fallback bundle if sprite still loading
    ctx.strokeStyle = "#180808";
    ctx.lineWidth = 1.8;
    for (let s = -1; s <= 1; s++) {
      ctx.fillStyle = s === 0 ? "#ef2d24" : "#b81d18";
      ctx.beginPath();
      ctx.roundRect(-13, s * 5.5 - 3.5, 26, 7, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (pr.isSawGear) {
    // Lord Ratchet's giant rebounding spinning brass clockwork saw-gear!
    ctx.translate(pr.x, pr.y);
    ctx.rotate(time * 18 * (Math.sign(pr.vx || 1)));
    const r = pr.r || 22;
    const teeth = 10;
    ctx.fillStyle = "#d9a234";
    ctx.strokeStyle = "#2b1d0c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let t = 0; t < teeth * 2; t++) {
      const rad = t % 2 === 0 ? r + 4 : r - 5;
      const a = (t * Math.PI) / teeth;
      if (t === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#48525e";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffae36";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (pr.isSludgeBarrel) {
    // Barrel-Chucker Toad's spinning glowing neon-green radioactive hazard drum!
    ctx.translate(pr.x, pr.y);
    ctx.rotate((time * 9) * (Math.sign(pr.vx || 1)));
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 30);
    glow.addColorStop(0, "rgba(130, 255, 72, 0.55)");
    glow.addColorStop(1, "rgba(130, 255, 72, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5b6456";
    ctx.strokeStyle = "#1b211a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 36, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#7eff4d";
    ctx.fillRect(-13, -18, 26, 7);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(7, 6);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }
  if (pr.isShellMortar) {
    // Mortar-Back Tortoise's pointed brass artillery shell!
    const ang = Math.atan2(pr.vy || 0, pr.vx || 1);
    ctx.translate(pr.x, pr.y);
    ctx.rotate(ang);
    const tg = ctx.createRadialGradient(-14, 0, 2, -14, 0, 18);
    tg.addColorStop(0, "#fff5cc");
    tg.addColorStop(0.5, "rgba(255, 140, 32, 0.7)");
    tg.addColorStop(1, "rgba(255, 60, 12, 0)");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(-14, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c8963e";
    ctx.strokeStyle = "#2b1d0d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.quadraticCurveTo(8, -9, -10, -8);
    ctx.lineTo(-10, 8);
    ctx.quadraticCurveTo(8, 9, 16, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (pr.isElectric) {
    // Static-Jumper Spider's crackling cyan-blue static shock orb!
    ctx.translate(pr.x, pr.y);
    const eg = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    eg.addColorStop(0, "#ffffff");
    eg.addColorStop(0.42, "#5ceeff");
    eg.addColorStop(1, "rgba(56, 180, 255, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0fcff";
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      const a = time * 20 + i * 1.57;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (pr.isHotCoal) {
    // Furnace-Stoker Mole's molten coal & Sparks-Welder Wasp's blowtorch flame!
    ctx.translate(pr.x, pr.y);
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    cg.addColorStop(0, "#ffffff");
    cg.addColorStop(0.4, pr.color || "#ff8c2e");
    cg.addColorStop(1, "rgba(255, 60, 12, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (pr.isBolt) {
    // Rat Scout's fast whistling steel crossbow bolt with feathered fletching!
    const ang = Math.atan2(pr.vy || 0, pr.vx || 1);
    ctx.translate(pr.x, pr.y);
    ctx.rotate(ang);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    // Steel arrowhead
    ctx.fillStyle = "#eef6ff";
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(10, -5);
    ctx.lineTo(10, 5);
    ctx.closePath();
    ctx.fill();
    // Red fletching feathers
    ctx.fillStyle = "#ff5c4d";
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-21, -5);
    ctx.lineTo(-17, 0);
    ctx.lineTo(-21, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }
  if (pr.isRocketFist) {
    // Socrates's detached steampunk Bionic Rocket-Fist flying forward with jet thruster fire!
    const dir = pr.facing || (pr.vx >= 0 ? 1 : -1);
    const flk = 0.8 + Math.sin(time * 52) * 0.24;
    ctx.translate(pr.x, pr.y);
    ctx.scale(dir, 1);

    // Roaring jet-flame exhaust plume trailing behind the wrist collar
    const flameGrad = ctx.createLinearGradient(-56 * flk, 0, -8, 0);
    flameGrad.addColorStop(0, "rgba(255, 70, 20, 0)");
    flameGrad.addColorStop(0.45, "rgba(255, 130, 32, 0.85)");
    flameGrad.addColorStop(0.8, "rgba(255, 224, 120, 0.95)");
    flameGrad.addColorStop(1, "#ffffff");
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-56 * flk, 0);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();

    // Brass stabilizer fins & rocket collar
    ctx.fillStyle = "#b88a32";
    ctx.strokeStyle = "#1c150c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -13);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-4, 9);
    ctx.lineTo(-16, 13);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clenched armored iron & brass bionic fist!
    ctx.fillStyle = "#6c747e";
    ctx.beginPath();
    ctx.roundRect(-6, -10, 24, 20, 5);
    ctx.fill();
    ctx.stroke();
    // Brass knuckle plates & finger seams
    ctx.fillStyle = "#d9ae52";
    ctx.fillRect(6, -9, 11, 18);
    ctx.strokeStyle = "#1c150c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6, -3); ctx.lineTo(17, -3);
    ctx.moveTo(6, 3);  ctx.lineTo(17, 3);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (pr.isBazooka) {
    // Roaring Heavy Bazooka Rocket with blazing flame exhaust & red-tipped warhead!
    const angle = Math.atan2(pr.vy, pr.vx);
    const flk = 0.8 + Math.sin(time * 58) * 0.25;
    ctx.translate(pr.x, pr.y);
    ctx.rotate(angle);

    // Fiery rocket booster exhaust plume
    const plume = ctx.createLinearGradient(-56 * flk, 0, -10, 0);
    plume.addColorStop(0, "rgba(255, 80, 20, 0)");
    plume.addColorStop(0.45, "rgba(255, 130, 32, 0.88)");
    plume.addColorStop(0.8, "rgba(255, 232, 130, 0.96)");
    plume.addColorStop(1, "#ffffff");
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.lineTo(-56 * flk, 0);
    ctx.lineTo(-10, 7);
    ctx.closePath();
    ctx.fill();

    // Stabilizer fins
    ctx.fillStyle = "#3b4730";
    ctx.strokeStyle = "#11160e";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -5); ctx.lineTo(-22, -12); ctx.lineTo(-8, -5);
    ctx.moveTo(-14, 5);  ctx.lineTo(-22, 12);  ctx.lineTo(-8, 5);
    ctx.fill();
    ctx.stroke();

    // Olive rocket body
    ctx.fillStyle = "#5b6e44";
    ctx.beginPath();
    ctx.roundRect(-14, -6, 22, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Crimson explosive warhead cone
    ctx.fillStyle = "#ff4233";
    ctx.beginPath();
    ctx.moveTo(8, -7);
    ctx.quadraticCurveTo(25, 0, 8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (pr.isMortar) {
    // Socrates's blazing golden-brass Orbital Artillery Mortar shell!
    const angle = Math.atan2(pr.vy, pr.vx);
    ctx.translate(pr.x, pr.y);
    ctx.rotate(angle);
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
    glow.addColorStop(0, "rgba(255, 240, 180, 0.95)");
    glow.addColorStop(0.55, "rgba(255, 145, 36, 0.7)");
    glow.addColorStop(1, "rgba(255, 80, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9a234";
    ctx.strokeStyle = "#1c160d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff6cc";
    ctx.beginPath();
    ctx.ellipse(5, 0, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (pr.isSlug) { // a real bullet: a short hot streak
    ctx.translate(pr.x, pr.y); ctx.rotate(Math.atan2(pr.vy, pr.vx)); const g = ctx.createLinearGradient(-46, 0, 4, 0); g.addColorStop(0, "rgba(255,190,80,0)"); g.addColorStop(1, "rgba(255,240,190,0.95)");
    ctx.fillStyle = g; ctx.fillRect(-46, -1.3, 48, 2.6); ctx.fillStyle = "#e0b060"; ctx.beginPath(); ctx.roundRect(-5, -2, 10, 4, 2); ctx.fill(); ctx.restore(); return;
  }
  if (pr.isBullet) {
    // Sleek plasma blaster bolt rotated cleanly along any firing angle (horizontal, diagonal, or straight UP!)
    const angle = Math.atan2(pr.vy, pr.vx);
    const isPink = pr.color === "#ff6ec7";
    const isGold = pr.color === "#ffd166" || pr.color === "#ffb84d";
    ctx.translate(pr.x, pr.y);
    ctx.rotate(angle);
    const trailGrad = ctx.createLinearGradient(-34, 0, 10, 0);
    trailGrad.addColorStop(0, isPink ? "rgba(255, 110, 199, 0)" : isGold ? "rgba(255, 209, 102, 0)" : "rgba(92, 238, 255, 0)");
    trailGrad.addColorStop(0.6, isPink ? "rgba(255, 110, 199, 0.9)" : isGold ? "rgba(255, 209, 102, 0.9)" : "rgba(92, 238, 255, 0.85)");
    trailGrad.addColorStop(1, "#ffffff");
    ctx.fillStyle = trailGrad;
    ctx.beginPath();
    ctx.roundRect(-30, -4.5, 40, 9, 5);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.r * 2.4);
  glow.addColorStop(0, pr.friendly ? "#a8ff78" : pr.color);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pr.x, pr.y, pr.r * 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(pr.x, pr.y, pr.r * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWorldFX(ctx, fx) {
  drawArcs(ctx, fx);
  for (const f of fx.flashes) { // yellow and white, gone in a blink
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.angle); ctx.scale(f.size, f.size); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(8, 0, 1, 8, 0, 34); g.addColorStop(0, "rgba(255,250,220,1)"); g.addColorStop(0.35, "rgba(255,200,90,0.75)"); g.addColorStop(1, "rgba(255,120,20,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(8, 0, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(18, -13); ctx.lineTo(15, -4); ctx.lineTo(44, 0); ctx.lineTo(15, 4); ctx.lineTo(18, 13); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (const m of fx.magic) drawBurst(ctx, m.kind, m.x, m.y, m.size, 1 - m.life / m.maxLife, m.spin);
  // Punch impact slash arcs
  for (const s of fx.slashes) {
    const t = s.life / s.maxLife;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(s.facing, 1);
    ctx.globalAlpha = t;
    ctx.strokeStyle = "#ffe082";
    ctx.lineWidth = 7 * t;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-18, 0, 42, -0.75, 0.75);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3 * t;
    ctx.beginPath();
    ctx.arc(-12, 0, 48, -0.55, 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // Shockwave rings
  for (const r of fx.rings) {
    const t = r.life / r.maxLife;
    ctx.save();
    ctx.globalAlpha = t * 0.85;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 4 * t;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // World particles
  for (const p of fx.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    if (p.rot !== undefined) ctx.rotate(p.rot);

    if (p.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === "feather") {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === "spark") {
      ctx.fillRect(-p.size * 1.5, -1.5, p.size * 3, 3);
    } else {
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
    }
    ctx.restore();
  }

  // Floating combat popups
  for (const pop of fx.popups) {
    const a = Math.min(1, pop.life / (pop.maxLife * 0.45));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `900 ${pop.size}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(10, 14, 20, 0.85)";
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

}

function drawGiantInsect(ctx, assets, en, time, flash) {
  const cx = en.cx;
  const footY = en.y + en.h;
  const f = en.facing || -1;
  const walk = Math.sin((en.runAnimTime || time * 9) * 2.2);

  // Status tint overlay helpers
  const frozen = en.freezeTimer > 0;
  const stunned = en.stunTimer > 0;
  const burning = en.burnTimer > 0;

  // === REAL 3D PIXAR-STYLE GIANT MUTANT INSECTS (Rad-Roach, Radioactive Rhino-Beetle, Wasteland Buzz-Wasp!) ===
  const spriteImg = assets && assets.insects && assets.insects[en.type];
  if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
    const bSc = en.bugScale || 1.0;
    const flashImg = assets.flashSheets && assets.flashSheets[`insect_${en.type}`];
    if (en.type === "wasp") {
      // Hovering 3D Pixar Buzz-Wasp (supports varied sizes!) with rapid wing-blur shimmer & aggressive swoop tilt!
      const bob = Math.sin(time * 16 + cx * 0.02) * 7 * bSc;
      const drawW = 128 * bSc;
      const drawH = drawW * (spriteImg.naturalHeight / spriteImg.naturalWidth);
      ctx.save();
      ctx.translate(cx, en.cy + bob);
      ctx.scale(f, 1);
      ctx.rotate(Math.sin(time * 24 + cx) * 0.06);

      // Subtle animated buzzing translucent wing shimmer behind the 3D wasp!
      ctx.fillStyle = `rgba(255, 244, 195, ${(0.18 + Math.abs(Math.sin(time * 60)) * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(-10 * bSc, -drawH * 0.26, 36 * bSc, 16 * bSc, -0.35 + Math.sin(time * 68) * 0.24, 0, Math.PI * 2);
      ctx.fill();

      if (frozen) ctx.filter = "hue-rotate(155deg) saturate(1.4) brightness(1.15)";
      ctx.drawImage(spriteImg, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
      ctx.filter = "none";
      if (flash && flashImg) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(flashImg, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
      }
      ctx.restore();
    } else {
      // Ground/wall/ceiling 3D Pixar Insects: Rad-Roach, Fire-Ant, Praying Mantis, Armored Centipede, Rad-Scorpion, Acid Rhino-Beetle!
      // Scales cleanly from 0.19x tiny 100-cockroach swarms up to 1.75x towering Brood-Mothers!
      const isBeetle = en.type === "beetle";
      const baseDrawW =
        en.type === "centipede" ? 168 :
        en.type === "beetle" ? 148 :
        en.type === "scorpion" ? 144 :
        en.type === "mantis" ? 132 :
        en.type === "ant" ? 128 : 136;
      const drawW = baseDrawW * bSc;
      const drawH = drawW * (spriteImg.naturalHeight / spriteImg.naturalWidth);
      const strideBob = Math.abs(walk) * (isBeetle ? 3.5 : 4.5) * Math.min(1.2, bSc);
      const rockTilt = walk * (isBeetle ? 0.045 : 0.065);
      const squashX = 1 + walk * 0.038;
      const squashY = 1 - Math.abs(walk) * 0.038;

      // Ground or wall contact shadow
      if (en.onGround) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
        ctx.beginPath();
        ctx.ellipse(cx, footY + 2, Math.max(6, drawW * 0.36), Math.max(2.2, 8.5 * bSc), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.ambushState === "wallcrawl") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
        ctx.beginPath();
        ctx.ellipse(cx, en.cy + 14 * bSc, Math.max(5, drawW * 0.34), Math.max(3, 14 * bSc), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle eerie green radioactive glow around Rhino-Beetle & Venom Scorpion!
      if ((isBeetle || en.type === "scorpion") && !en.isTinySwarm) {
        const rg = ctx.createRadialGradient(cx, footY - drawH * 0.45, 6 * bSc, cx, footY - drawH * 0.45, 62 * bSc);
        rg.addColorStop(0, en.type === "scorpion" ? "rgba(72, 240, 208, 0.25)" : "rgba(155, 255, 72, 0.28)");
        rg.addColorStop(1, "rgba(120, 255, 50, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, footY - drawH * 0.45, 62 * bSc, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      if (en.ambushState === "ceiling") {
        // Upside-down clinging onto the ceiling rafters ready to drop!
        ctx.translate(cx, en.y + 8);
        ctx.scale(f * squashX, -squashY);
        ctx.rotate(rockTilt);
      } else if (en.ambushState === "wallcrawl") {
        // Crawling briskly across the cracked back wall!
        ctx.translate(cx, en.cy + drawH * 0.35);
        ctx.scale(f * squashX * 0.92, squashY * 0.92);
        ctx.rotate((en.wallTilt || 0.24) * f + rockTilt);
      } else {
        ctx.translate(cx, footY + 4 - strideBob);
        ctx.scale(f * squashX, squashY);
        ctx.rotate(rockTilt);
      }
      if (frozen) ctx.filter = "hue-rotate(155deg) saturate(1.4) brightness(1.15)";
      ctx.drawImage(spriteImg, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.filter = "none";
      if (flash && flashImg) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(flashImg, -drawW * 0.5, -drawH, drawW, drawH);
      }
      ctx.restore();
    }

    // Status feedback ring / HP bar above 3D Pixar insects
    if (burning) {
      ctx.fillStyle = "rgba(255, 110, 28, 0.42)";
      ctx.beginPath();
      ctx.arc(cx, en.cy, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stunned) {
      ctx.strokeStyle = "#d580ff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, en.y - 12, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (en.hp < en.maxHp) {
      const bw = 54;
      const barY = en.type === "wasp" ? en.y - 24 : footY - (en.type === "beetle" ? 104 : 88);
      ctx.fillStyle = "rgba(0,0,0,0.68)";
      ctx.fillRect(cx - bw * 0.5, barY, bw, 5.5);
      ctx.fillStyle = "#7eff4d";
      ctx.fillRect(cx - bw * 0.5, barY, bw * Math.max(0, en.hp / en.maxHp), 5.5);
    }
    return;
  }

  if (en.type === "roach") {
    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, footY + 2, 42, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(f, 1);

    // 6 rapid skittering jointed insect legs!
    ctx.strokeStyle = "#2b160c";
    ctx.lineWidth = 3.5;
    for (let i = -1; i <= 1; i++) {
      const lx = i * 20;
      const swing = (i % 2 === 0 ? walk : -walk) * 10;
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.lineTo(lx + swing * 0.6, -8);
      ctx.lineTo(lx + swing + 8, 2);
      ctx.stroke();
    }

    // Glossy segmented amber-brown rad-roach carapace
    const shell = ctx.createLinearGradient(0, -48, 0, -10);
    shell.addColorStop(0, flash ? "#ffffff" : frozen ? "#8cf4ff" : "#8c4a20");
    shell.addColorStop(1, flash ? "#ffe6aa" : frozen ? "#3182a8" : "#3d1c0a");
    ctx.fillStyle = shell;
    ctx.strokeStyle = "#180a04";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-4, -24, 42, 18, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Carapace plate ridges
    ctx.strokeStyle = "rgba(255, 190, 120, 0.25)";
    ctx.lineWidth = 2;
    for (let r = -22; r <= 12; r += 11) {
      ctx.beginPath();
      ctx.arc(r, -24, 15, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }

    // Head, glowing red compound eyes & whipping antennae
    ctx.fillStyle = flash ? "#ffffff" : "#4a220e";
    ctx.beginPath();
    ctx.ellipse(34, -22, 12, 10, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff453a";
    ctx.beginPath();
    ctx.arc(40, -25, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Long twitching antennae
    ctx.strokeStyle = "#7a3d1c";
    ctx.lineWidth = 2;
    const ant = Math.sin(time * 22 + cx) * 7;
    ctx.beginPath();
    ctx.moveTo(42, -26);
    ctx.quadraticCurveTo(60, -44 + ant, 74, -36 - ant);
    ctx.moveTo(42, -23);
    ctx.quadraticCurveTo(58, -32 - ant, 70, -18 + ant);
    ctx.stroke();
    ctx.restore();
  } else if (en.type === "beetle") {
    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath();
    ctx.ellipse(cx, footY + 2, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(f, 1);

    // Heavy clawed beetle legs
    ctx.strokeStyle = "#162618";
    ctx.lineWidth = 4.5;
    for (let i = -1; i <= 1; i++) {
      const lx = i * 22;
      const swing = (i % 2 === 0 ? walk : -walk) * 8;
      ctx.beginPath();
      ctx.moveTo(lx, -22);
      ctx.lineTo(lx + swing * 0.5, -10);
      ctx.lineTo(lx + swing + 6, 2);
      ctx.stroke();
    }

    // Heavy domed iridescent radioactive-green beetle carapace!
    const dome = ctx.createRadialGradient(-6, -42, 6, 0, -28, 46);
    dome.addColorStop(0, flash ? "#ffffff" : frozen ? "#9ef7ff" : "#74e84c");
    dome.addColorStop(0.55, flash ? "#e4ffd4" : frozen ? "#2f85ad" : "#2d6e24");
    dome.addColorStop(1, "#122914");
    ctx.fillStyle = dome;
    ctx.strokeStyle = "#0a160c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-6, -30, 42, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing toxic acid sacs along back
    ctx.fillStyle = "#b8ff52";
    for (let s = -22; s <= 6; s += 14) {
      ctx.beginPath();
      ctx.arc(s, -44 + Math.sin(time * 8 + s) * 1.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Armored horned head & giant stag pincers!
    ctx.fillStyle = "#1c381c";
    ctx.beginPath();
    ctx.arc(32, -26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Curved rhino/stag horn
    ctx.strokeStyle = "#c9e8a8";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(42, -30);
    ctx.quadraticCurveTo(60, -34, 62, -52);
    ctx.stroke();
    ctx.fillStyle = "#ffae36";
    ctx.beginPath();
    ctx.arc(38, -29, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (en.type === "wasp") {
    // Hovering Giant Buzz-Wasp!
    ctx.save();
    ctx.translate(cx, en.cy);
    ctx.scale(f, 1);
    const wingFlap = Math.sin(time * 62 + cx) * 0.55;

    // Translucent buzzing wings
    ctx.save();
    ctx.fillStyle = "rgba(220, 245, 255, 0.52)";
    ctx.strokeStyle = "rgba(180, 225, 255, 0.8)";
    ctx.lineWidth = 1.6;
    ctx.rotate(-0.45 + wingFlap);
    ctx.beginPath();
    ctx.ellipse(-6, -24, 24, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.rotate(-wingFlap * 1.4);
    ctx.beginPath();
    ctx.ellipse(-12, -20, 18, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Yellow & black striped abdomen + sharp stinger!
    ctx.fillStyle = flash ? "#ffffff" : frozen ? "#8cf4ff" : "#ffd13b";
    ctx.strokeStyle = "#141210";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-18, 4, 24, 13, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Black wasp stripes
    ctx.fillStyle = "#161618";
    ctx.fillRect(-30, -7, 6, 22);
    ctx.fillRect(-18, -8, 6, 23);
    // Sharp venom stinger tip
    ctx.beginPath();
    ctx.moveTo(-40, 10);
    ctx.lineTo(-54, 16);
    ctx.lineTo(-38, 16);
    ctx.closePath();
    ctx.fill();

    // Thorax & angry compound-eye head
    ctx.fillStyle = flash ? "#ffffff" : "#292622";
    ctx.beginPath();
    ctx.ellipse(8, -2, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd13b";
    ctx.beginPath();
    ctx.arc(24, -4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff3b30";
    ctx.beginPath();
    ctx.ellipse(28, -5, 4.5, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Status feedback ring / HP pips above giant insects
  if (burning) {
    ctx.fillStyle = "rgba(255, 110, 28, 0.45)";
    ctx.beginPath();
    ctx.arc(cx, en.cy, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stunned) {
    ctx.strokeStyle = "#d580ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, en.y - 6, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (en.hp < en.maxHp) {
    const bw = 44;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(cx - bw * 0.5, en.y - 14, bw, 5);
    ctx.fillStyle = "#7eff4d";
    ctx.fillRect(cx - bw * 0.5, en.y - 14, bw * Math.max(0, en.hp / en.maxHp), 5);
  }
}

const _featheredHallCache = new WeakMap();
function getFeatheredHallStrip(img) {
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  if (_featheredHallCache.has(img)) return _featheredHallCache.get(img);
  const c = document.createElement("canvas");
  const k = Math.max(1, Math.min(2, img.naturalWidth / 1280)); // as sharp as the picture it copies
  c.width = 1280 * k;
  c.height = 720 * k;
  const g = c.getContext("2d");
  g.scale(k, k);
  // Mirror-flip horizontally so stitching right next to the left half creates a seamless continuous 3D corridor!
  g.save();
  g.translate(1280, 0);
  g.scale(-1, 1);
  g.drawImage(img, 0, 0, 1280, 720);
  g.restore();
  // Smooth 140px left-edge alpha feather so the seam between segments melts away invisibly
  g.globalCompositeOperation = "destination-in";
  const mg = g.createLinearGradient(0, 0, 1280, 0);
  mg.addColorStop(0, "rgba(0,0,0,0)");
  mg.addColorStop(0.11, "rgba(0,0,0,1)");
  mg.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = mg;
  g.fillRect(0, 0, 1280, 720);
  _featheredHallCache.set(img, c);
  return c;
}

function drawHallwayInterior(ctx, assets, level, cameraX, time, W, H, nearDoor) {
  const hallW = level.worldWidth || 1960;
  const style = level.hallStyle || "tenement";
  const floor = level.floor || 1;

  // Map every enterable building to its matching full-bleed photorealistic 3D interior backdrop!
  // Bank gets the photorealistic Marble Grand Bank Vault Hall; other buildings progress naturally
  // from Ground Floor Lobby -> Ruined Hallway Floor 1/2 -> Blown-Out Penthouse Top Floor!
  const floorMap = {
    bank:       ["bank", "floor1", "penthouse"],
    hospital:   ["lounge", "hospital", "penthouse"],
    school:     ["lobby", "floor2", "penthouse"],
    industrial: ["industrial", "floor1", "penthouse"],
    market:     ["candystore", "diner", "penthouse"],
    roxy:       ["roxyLobby", "roxyTheater"],
    cinema:     ["toystore", "floor1", "penthouse"],
    tenement:   ["lobby", "floor1", "penthouse"]
  };
  const seq = floorMap[style] || floorMap.tenement;
  const hallKey = seq[(floor - 1) % seq.length];
  const hallImg =
    (assets && assets.hallways && (assets.hallways[hallKey] || assets.hallways.lobby || assets.hallways.tenement)) ||
    (assets && assets.interiorHideout);

  ctx.save();
  ctx.fillStyle = "#0e0c0a";
  ctx.fillRect(0, 0, hallW, H);

  if (hallImg && hallImg.complete && hallImg.naturalWidth > 0) {
    // Draw the TRUE full-bleed 3D photorealistic Nano Banana hallway directly as the world background!
    // Left segment covers x=0..1280, feathered mirrored right segment blends seamlessly across x=820..2100!
    ctx.drawImage(hallImg, 0, 0, 1280, 720);
    const rightSeg = hallW > 1280 ? getFeatheredHallStrip(hallImg) : null;
    if (rightSeg) {
      ctx.drawImage(rightSeg, 820, 0, 1280, 720);
    }

    // Subtle atmospheric flickering warm light pulse & drifting corridor dust motes matching the 3D scene
    const flick = 0.03 + Math.max(0, Math.sin(time * 13 + floor * 2.1)) * 0.035;
    const warmWash = ctx.createLinearGradient(0, 100, 0, GROUND_Y);
    warmWash.addColorStop(0, `rgba(255, 208, 130, ${flick.toFixed(3)})`);
    warmWash.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.fillStyle = warmWash;
    ctx.fillRect(0, 100, hallW, GROUND_Y - 100);

    drawDust(ctx, cameraX, W, time);
  } else {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, "#1c1814");
    wallGrad.addColorStop(1, "#0d0b09");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, hallW, H);
  }

  // The exit and stairwell doors at the two ends, each with a sign.
  for (const d of level.doors || []) {
    const isNear = nearDoor === d;
    const pulse = 0.65 + Math.sin(time * 5.2) * 0.35;
    const cx = d.x + d.w * 0.5;
    if (!d.plain) drawSideWallDoor(ctx, d, hallW, hallKey, isNear, time);
    else if (isNear) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.16 + pulse * 0.1; const gl = ctx.createRadialGradient(cx, d.y - d.h * 0.5, 20, cx, d.y - d.h * 0.5, d.h * 0.75); gl.addColorStop(0, d.accent); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.fillRect(cx - d.h, d.y - d.h * 1.3, d.h * 2, d.h * 1.5); ctx.restore(); }
    const signY = d.plain ? (d.isStairsUp ? 196 : 372) : 278;

    ctx.fillStyle = isNear ? "rgba(8, 12, 18, 0.94)" : "rgba(8, 12, 18, 0.76)";
    ctx.strokeStyle = isNear ? d.accent : "rgba(255,255,255,0.34)";
    ctx.lineWidth = isNear ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.roundRect(cx - 72, signY, 144, 26, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isNear ? d.accent : "#ebe5d8";
    ctx.font = "900 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(d.sign, cx, signY + 13);

    if (isNear) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 11px 'JetBrains Mono', monospace";
      ctx.fillText(`[Y / E] ${d.name}`, cx, signY - 14 - pulse * 3);
    }
  }

  ctx.restore();
}

function drawSecretSafe(ctx, assets, sf, time, isNear = false) {
  ctx.save();
  const cx = sf.x + sf.w * 0.5;
  const cy = sf.y + sf.h * 0.5;
  const flash = sf.hitFlash > 0;

  // Ground shadow right on the rooftop ledge or street curb
  ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
  ctx.beginPath();
  ctx.ellipse(cx, sf.y + sf.h + 2, sf.w * 0.56, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = assets && assets.safeSyndicate;
  if (sf.cracked) {
    // Dimmed unlocked vault shell with open green light
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.globalAlpha = 0.52;
      ctx.drawImage(img, sf.x - 4, sf.y - 4, sf.w + 8, sf.h + 6);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "#262c34";
      ctx.fillRect(sf.x + 2, sf.y + 10, sf.w - 4, sf.h - 10);
    }
    ctx.fillStyle = "#67e878";
    ctx.font = "900 9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("OPEN", cx, sf.y - 6);
    ctx.restore();
    return;
  }

  // Subtle golden secret-stash beacon glow so sharp-eyed players spot clickable Syndicate safes!
  const glint = 0.5 + Math.sin(time * 4.5 + sf.x * 0.01) * 0.5;
  const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, isNear ? 64 : 48);
  aura.addColorStop(0, isNear ? "rgba(255, 214, 102, 0.58)" : `rgba(255, 214, 102, ${0.24 + glint * 0.2})`);
  aura.addColorStop(1, "rgba(255, 214, 102, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, isNear ? 64 : 48, 0, Math.PI * 2);
  ctx.fill();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, sf.x - 4, sf.y - 4, sf.w + 8, sf.h + 6);
    if (flash) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#fff5cc";
      ctx.fillRect(sf.x, sf.y, sf.w, sf.h);
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = flash ? "#fff4cc" : "#4a5564";
    ctx.strokeStyle = "#12161d";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(sf.x, sf.y, sf.w, sf.h, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Interactive prompt badge when near OR inviting clickable tag!
  if (isNear) {
    const bw = 158;
    const bh = 22;
    const bx = cx - bw * 0.5;
    const by = sf.y - 30 - glint * 3;
    ctx.fillStyle = "rgba(12, 16, 22, 0.92)";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🔓 CLICK / Y / E: PICK LOCK", cx, by + bh * 0.5);
  } else {
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("🔓 SAFE [E / Y]", cx, sf.y - 8 - glint * 3);
  }
  ctx.restore();
}

// Four photographed-looking splashes, 230 x 488 each. They cross-fade into one another, plain and mirrored, so the jet never stands still or visibly repeats.
function drawHydrantWater(ctx, img, cx, left, time) {
  const up = Math.min(1, (5.5 - left) / 0.28), down = Math.min(1, left / 0.7), power = Math.sin(up * Math.PI / 2) * (0.25 + 0.75 * down), H = (252 + Math.sin(time * 9) * 7) * power, W = 128 * (0.75 + 0.25 * power), foot = GROUND_Y - 10;
  const pud = ctx.createRadialGradient(cx, GROUND_Y + 3, 6, cx, GROUND_Y + 3, 92); pud.addColorStop(0, "rgba(205,226,236,0.55)"); pud.addColorStop(0.6, "rgba(120,160,180,0.30)"); pud.addColorStop(1, "rgba(120,160,180,0)");
  ctx.fillStyle = pud; ctx.beginPath(); ctx.ellipse(cx, GROUND_Y + 3, 92 * up, 12, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(230,242,248,0.5)"; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) { const q = (time * 1.1 + i / 3) % 1; ctx.globalAlpha = (1 - q) * down; ctx.beginPath(); ctx.ellipse(cx, GROUND_Y + 3, 16 + q * 72, 2.5 + q * 8.5, 0, 0, 7); ctx.stroke(); }
  const clock = time * 11, n = Math.floor(clock), mix = clock - n, order = [0, 2, 1, 3, 2, 0, 3, 1];
  const put = (k, a) => { const f = order[k % 8], flip = (k >> 1) % 2 ? -1 : 1; ctx.save(); ctx.globalAlpha = a * Math.min(1, down * 1.6); ctx.translate(cx, foot); ctx.scale(flip, 1); ctx.drawImage(img, f * 230, 0, 230, 488, -W / 2 - (f === 0 ? 1.5 : 0), -H, W, H); ctx.restore(); };
  put(n, 1); put(n + 1, mix * 0.85);
  // loose drops thrown out of the crown, falling for real
  ctx.fillStyle = "#e4f1f7";
  for (let i = 0; i < 26; i++) {
    const q = (time * (0.75 + (i % 5) * 0.07) + i * 0.137) % 1, dir = i % 2 ? 1 : -1, x = cx + dir * (10 + q * (34 + (i * 29) % 58)), y = foot - H * 0.93 - Math.sin(Math.min(1, q * 2.4) * Math.PI) * 16 + q * q * H * 0.98, r = 0.7 + (i % 3) * 0.35;
    ctx.globalAlpha = 0.6 * down; ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r * (1.1 + q * 0.9), 0, 0, 7); ctx.fill();
    if (q > 0.93) { ctx.globalAlpha = 0.5 * down; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 4 + (q - 0.93) * 60, 1.4, 0, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

function drawDestructibleProp(ctx, assets, prop, time) {
  ctx.save();
  const cx = prop.x + prop.w * 0.5;
  const flash = prop.hitFlash > 0;

  if (prop.kind === "hydrant") {
    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.46)";
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (prop.broken) {
      // Sheared-off hydrant stub: the bottom of the real one
      const whole = assets && assets.props && assets.props.hydrant;
      if (whole && whole.complete && whole.naturalWidth) { const dh = Math.max(prop.h + 18, 66), dw = dh * whole.naturalWidth / whole.naturalHeight, keep = 0.3; ctx.drawImage(whole, 0, whole.naturalHeight * (1 - keep), whole.naturalWidth, whole.naturalHeight * keep, cx - dw / 2, GROUND_Y + 4 - dh * keep, dw, dh * keep); }

      const water = prop.geyserTimer > 0 && extra("assets/hydrant_water.webp");
      if (water) { drawHydrantWater(ctx, water, cx, prop.geyserTimer, time); ctx.restore(); return; }
      // === 3D PIXAR-STYLE PRESSURIZED VOLUMETRIC WATER GEYSER ===
      if (prop.geyserTimer > 0) {
        const gHeight = 218 + Math.sin(time * 26) * 20;
        const gAlpha = Math.min(1, prop.geyserTimer / 0.8);
        const topY = GROUND_Y - 14 - gHeight;
        ctx.globalAlpha = gAlpha;

        // 1. Rippling glossy street puddle rings spreading around hydrant base
        const pudGrad = ctx.createRadialGradient(cx, GROUND_Y + 2, 8, cx, GROUND_Y + 2, 74);
        pudGrad.addColorStop(0, "rgba(170, 238, 255, 0.55)");
        pudGrad.addColorStop(0.55, "rgba(42, 160, 224, 0.38)");
        pudGrad.addColorStop(1, "rgba(24, 110, 170, 0)");
        ctx.fillStyle = pudGrad;
        ctx.beginPath();
        ctx.ellipse(cx, GROUND_Y + 2, 74, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(225, 252, 255, 0.5)";
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 2; r++) {
          const rf = (time * 1.4 + r * 0.5) % 1;
          ctx.beginPath();
          ctx.ellipse(cx, GROUND_Y + 2, 18 + rf * 52, 4 + rf * 9, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 2. Soft sunlit mist & refractive moisture haze wrapping the geyser column
        const mistGrad = ctx.createRadialGradient(cx, topY + 28, 12, cx, topY + 46, 86);
        mistGrad.addColorStop(0, "rgba(235, 252, 255, 0.52)");
        mistGrad.addColorStop(0.55, "rgba(110, 218, 255, 0.24)");
        mistGrad.addColorStop(1, "rgba(110, 218, 255, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(cx, topY + 42, 86, 0, Math.PI * 2);
        ctx.fill();

        // 3. 3D Cylindrical Refractive Water Jet (deep cerulean shaded edges -> translucent aqua -> bright specular center!)
        const colGrad = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
        colGrad.addColorStop(0, "rgba(18, 108, 168, 0.86)");
        colGrad.addColorStop(0.24, "rgba(74, 206, 250, 0.92)");
        colGrad.addColorStop(0.46, "rgba(238, 253, 255, 0.96)");
        colGrad.addColorStop(0.72, "rgba(58, 188, 240, 0.88)");
        colGrad.addColorStop(1, "rgba(14, 90, 148, 0.82)");
        ctx.fillStyle = colGrad;
        const wobL = Math.sin(time * 24) * 3.5;
        const wobR = Math.cos(time * 22) * 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - 10, GROUND_Y - 12);
        ctx.bezierCurveTo(cx - 14 + wobL, GROUND_Y - gHeight * 0.4, cx - 18 - wobL, topY + 46, cx - 26 + wobL, topY + 10);
        ctx.quadraticCurveTo(cx, topY - 14, cx + 26 + wobR, topY + 10);
        ctx.bezierCurveTo(cx + 18 - wobR, topY + 46, cx + 14 + wobR, GROUND_Y - gHeight * 0.4, cx + 10, GROUND_Y - 12);
        ctx.closePath();
        ctx.fill();

        // 4. High-speed upward rippling specular water highlight ribbons inside the 3D jet!
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineCap = "round";
        for (let s = 0; s < 5; s++) {
          const frac = (time * 3.4 + s * 0.2) % 1;
          const sy = GROUND_Y - 16 - frac * (gHeight - 24);
          const sx = cx + ((s % 3) - 1) * 5 + Math.sin(time * 18 + s) * 2;
          ctx.lineWidth = 2.4 + (1 - frac) * 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.sin(time * 14 + s) * 2, sy - 22);
          ctx.stroke();
        }

        // 5. Parabolic 3D Cascading Water Arcs & Glossy Falling Droplets spraying left & right from the erupting crown!
        for (const side of [-1, 1]) {
          for (let a = 0; a < 3; a++) {
            const span = 44 + a * 20;
            const arcGrad = ctx.createLinearGradient(cx, topY + 14, cx + side * span, GROUND_Y);
            arcGrad.addColorStop(0, "rgba(240, 253, 255, 0.92)");
            arcGrad.addColorStop(0.45, "rgba(86, 212, 252, 0.72)");
            arcGrad.addColorStop(1, "rgba(42, 164, 224, 0.14)");
            ctx.strokeStyle = arcGrad;
            ctx.lineWidth = 6.5 - a * 1.4;
            ctx.beginPath();
            ctx.moveTo(cx + side * 6, topY + 16);
            ctx.quadraticCurveTo(
              cx + side * (span * 0.85),
              topY - 10 + a * 12 + Math.sin(time * 20 + a) * 5,
              cx + side * (span + 16),
              GROUND_Y - 6
            );
            ctx.stroke();
          }
        }

        // 6. Sculpted 3D Frothy White Foam Plume at Crown & Pressurized Nozzle Base + Sparkling Falling Droplets!
        const drawFoamBlob = (fx, fy, fr) => {
          const fg = ctx.createRadialGradient(fx - fr * 0.3, fy - fr * 0.3, fr * 0.15, fx, fy, fr);
          fg.addColorStop(0, "#ffffff");
          fg.addColorStop(0.6, "rgba(210, 246, 255, 0.92)");
          fg.addColorStop(1, "rgba(76, 194, 240, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        };
        // Crown erupting foam puffs
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + time * 7;
          drawFoamBlob(cx + Math.cos(ang) * (15 + (i % 2) * 12), topY + 12 + Math.sin(ang) * 9, 12 + (i % 3) * 4);
        }
        // Pressurized nozzle base foam collar
        drawFoamBlob(cx - 8, GROUND_Y - 15, 11);
        drawFoamBlob(cx + 8, GROUND_Y - 15, 11);
        drawFoamBlob(cx, GROUND_Y - 19, 13);

        // Sparkling 3D sunlit water droplets falling through the air
        for (let d = 0; d < 12; d++) {
          const dt = (time * 1.8 + d * 0.083) % 1;
          const dir = d % 2 === 0 ? 1 : -1;
          const spread = 24 + (d % 4) * 18;
          const dx = cx + dir * (12 + dt * spread);
          const dy = topY + 6 - Math.sin(dt * Math.PI) * 28 + dt * dt * (gHeight + 18);
          const dr = 3.2 - dt * 1.1;
          ctx.fillStyle = "rgba(140, 232, 255, 0.92)";
          ctx.beginPath();
          ctx.ellipse(dx, dy, dr * 0.85, dr * 1.35, dir * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(dx - dr * 0.25, dy - dr * 0.35, dr * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    // 3D Pixar-style weathered cast-iron crimson fire hydrant!
    const hImg = assets && assets.props && assets.props.hydrant;
    if (hImg && hImg.complete && hImg.naturalWidth > 0) {
      const drawH = Math.max(prop.h + 18, 66);
      const drawW = (hImg.naturalWidth / hImg.naturalHeight) * drawH;
      if (flash) ctx.filter = "brightness(2.2)";
      ctx.drawImage(hImg, cx - drawW * 0.5, GROUND_Y - drawH + 4, drawW, drawH);
      ctx.filter = "none";
      ctx.restore();
      return;
    }

    // Fallback vintage crimson fire hydrant
    ctx.fillStyle = flash ? "#ffffff" : "#d92b2b";
    ctx.strokeStyle = "#1c0b0b";
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 10, prop.y + 10, 20, prop.h - 10);
    ctx.strokeRect(cx - 10, prop.y + 10, 20, prop.h - 10);
  } else if (prop.kind === "gaspump") {
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 2, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (prop.broken) {
      // Charred blackened pump stump
      ctx.fillStyle = "#1b1d22";
      ctx.strokeStyle = "#0b0d10";
      ctx.lineWidth = 2;
      ctx.fillRect(prop.x + 4, GROUND_Y - 18, prop.w - 8, 18);
      ctx.strokeRect(prop.x + 4, GROUND_Y - 18, prop.w - 8, 18);
      ctx.restore();
      return;
    }

    const warn = prop.igniting && Math.floor(time * 24) % 2 === 0;
    const gImg = assets && assets.props && assets.props.gaspump;
    if (gImg && gImg.complete && gImg.naturalWidth > 0) {
      const drawH = Math.max(prop.h + 26, 118);
      const drawW = (gImg.naturalWidth / gImg.naturalHeight) * drawH;
      if (warn) {
        const wg = ctx.createRadialGradient(cx, GROUND_Y - drawH * 0.5, 10, cx, GROUND_Y - drawH * 0.5, drawW * 0.9);
        wg.addColorStop(0, "rgba(255, 160, 40, 0.7)");
        wg.addColorStop(1, "rgba(255, 40, 0, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(cx, GROUND_Y - drawH * 0.5, drawW * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      if (flash || warn) ctx.filter = "brightness(1.85)";
      ctx.drawImage(gImg, cx - drawW * 0.5, GROUND_Y - drawH + 4, drawW, drawH);
      ctx.filter = "none";
      ctx.restore();
      return;
    }

    ctx.fillStyle = flash || warn ? "#fff0b8" : "#c92a2a";
    ctx.strokeStyle = "#171212";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(prop.x + 3, prop.y + 8, prop.w - 6, prop.h - 8, 6);
    ctx.fill();
    ctx.stroke();

    // Retro fuel meter window
    ctx.fillStyle = warn ? "#ff5436" : "#e8e3d5";
    ctx.fillRect(prop.x + 9, prop.y + 16, prop.w - 18, 18);
    ctx.strokeRect(prop.x + 9, prop.y + 16, prop.w - 18, 18);
    ctx.fillStyle = "#1c1c1c";
    ctx.font = "900 8px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("FUEL", cx, prop.y + 28);

    // Chrome top globe + black fuel hose loop
    ctx.fillStyle = warn ? "#ffae36" : "#ffd166";
    ctx.beginPath();
    ctx.arc(cx, prop.y + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#1b1e24";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(prop.x + prop.w - 3, prop.y + 24);
    ctx.quadraticCurveTo(prop.x + prop.w + 13, prop.y + 42, prop.x + prop.w - 2, prop.y + 54);
    ctx.stroke();

    if (prop.igniting) {
      ctx.fillStyle = "#ffd166";
      ctx.font = "900 11px 'JetBrains Mono', monospace";
      ctx.fillText("⚠ BOOM!", cx, prop.y - 10);
    }
  } else if (prop.kind === "neonsign") {
    // Support steel pole from street up to the hanging neon sign
    ctx.strokeStyle = "#2b323d";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y);
    ctx.lineTo(cx, prop.y + prop.h);
    ctx.stroke();

    if (prop.broken) {
      // Bent snapping dark metal sign frame dangling crookedly
      ctx.translate(cx, prop.y + prop.h * 0.5);
      ctx.rotate(0.28);
      ctx.fillStyle = "#1a1f27";
      ctx.strokeStyle = "#3a424e";
      ctx.lineWidth = 2;
      ctx.fillRect(-prop.w * 0.5, -prop.h * 0.5, prop.w, prop.h);
      ctx.strokeRect(-prop.w * 0.5, -prop.h * 0.5, prop.w, prop.h);
      ctx.restore();
      return;
    }

    const flicker = prop.hp < prop.maxHp ? (Math.sin(time * 42) > -0.2 ? 1 : 0.35) : (0.88 + Math.sin(time * 9 + prop.x) * 0.12);
    const col = prop.accent || "#38e8ff";

    // Neon glow halo
    ctx.save();
    ctx.globalAlpha = 0.28 * flicker;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(prop.x - 8, prop.y - 8, prop.w + 16, prop.h + 16, 10);
    ctx.fill();
    ctx.restore();

    // Sign frame
    ctx.fillStyle = flash ? "#ffffff" : "rgba(12, 16, 24, 0.92)";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(prop.x, prop.y, prop.w, prop.h, 7);
    ctx.fill();
    ctx.stroke();

    // Glowing neon lettering
    ctx.fillStyle = flash ? "#12161d" : col;
    ctx.globalAlpha = flicker;
    ctx.font = "900 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(prop.text || "SECTOR 07", cx, prop.y + prop.h * 0.5);
  }
  ctx.restore();
}

// === TRUE 3D PERSPECTIVE CURVED FOOTBRIDGE COMING TOWARD THE VIEWER (1 PER LEVEL!) ===
// Matches the user's sketch: curved arched left & right iron handrails fanning toward the camera
// over a weathered timber-and-steel plank span leading across to the Opposite Side of the Street!
function drawStreetCrossingBridge(ctx, br, time, isNear, isOppositeSide, bridgeWalk, assets, player) {
  const cx = br.x + br.w * 0.5;
  const topY = GROUND_Y - 2;      // Meets the street curb seamlessly
  const botY = 724;               // Fans right off the bottom foreground edge toward the viewer!
  const halfTop = br.w * 0.46;    // ~101px half-width at curb
  const halfBot = br.w * 1.18;    // ~260px half-width at bottom foreground edge (strong 3D perspective!)
  const accent = br.accent || "#ffd166";

  ctx.save();

  // 1. Perspective weathered timber-and-steel walkway deck coming toward the camera
  const deckGrad = ctx.createLinearGradient(0, topY, 0, botY);
  deckGrad.addColorStop(0, "#3b352e");
  deckGrad.addColorStop(0.45, "#2d2823");
  deckGrad.addColorStop(1, "#1a1714");
  ctx.fillStyle = deckGrad;
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, topY);
  ctx.lineTo(cx + halfTop, topY);
  ctx.lineTo(cx + halfBot, botY);
  ctx.lineTo(cx - halfBot, botY);
  ctx.closePath();
  ctx.fill();

  // Perspective timber plank joints & glowing center guide stripe
  const planks = 7;
  for (let i = 0; i <= planks; i++) {
    const t = Math.pow(i / planks, 1.35);
    const py = topY + (botY - topY) * t;
    const hw = halfTop + (halfBot - halfTop) * t;
    ctx.strokeStyle = i === 0 ? "rgba(255, 209, 102, 0.55)" : "rgba(12, 10, 8, 0.65)";
    ctx.lineWidth = 1.6 + t * 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - hw, py);
    ctx.lineTo(cx + hw, py);
    ctx.stroke();
  }

  // Subtle glowing amber directional chevron arrows pointing across the bridge!
  const pulse = 0.55 + Math.sin(time * 5) * 0.35;
  ctx.strokeStyle = isNear ? accent : `rgba(255, 209, 102, ${(0.35 * pulse).toFixed(2)})`;
  ctx.lineWidth = isNear ? 3.2 : 2.2;
  for (let a = 0; a < 3; a++) {
    const t = 0.22 + a * 0.25;
    const ay = topY + (botY - topY) * t;
    const aw = 22 + t * 26;
    ctx.beginPath();
    ctx.moveTo(cx - aw, ay - 7);
    ctx.lineTo(cx, ay + 9);
    ctx.lineTo(cx + aw, ay - 7);
    ctx.stroke();
  }

  // 2. Curved Arched Iron Bridge Railings on BOTH Left & Right Sides (just like the user's drawing!)
  const drawCurvedArchRail = (side) => {
    const s = side; // -1 = left rail, +1 = right rail
    const xStart = cx + s * halfTop;
    const yStart = topY;
    const xEnd = cx + s * (halfBot + 62);
    const yEnd = botY + 12;
    const xCtrl = cx + s * (halfTop + 128);
    const yCtrl = topY - 46; // Graceful upward arch peaking slightly above the curb before sweeping toward the camera!

    const railHStart = 42;
    const railHEnd = 78;

    // Vertical iron picket balusters along the curved arch
    const posts = 8;
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const omt = 1 - t;
      const bx = omt * omt * xStart + 2 * omt * t * xCtrl + t * t * xEnd;
      const by = omt * omt * yStart + 2 * omt * t * (yCtrl + 42) + t * t * yEnd;
      const rh = railHStart + (railHEnd - railHStart) * t;
      ctx.strokeStyle = "#181a20";
      ctx.lineWidth = 4 + t * 4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - rh);
      ctx.stroke();
      ctx.strokeStyle = "rgba(138, 92, 58, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx - s * 1.5, by);
      ctx.lineTo(bx - s * 1.5, by - rh);
      ctx.stroke();
    }

    // Lower deck curb beam
    ctx.strokeStyle = "#121418";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart);
    ctx.quadraticCurveTo(xCtrl, yCtrl + 42, xEnd, yEnd);
    ctx.stroke();

    // Sweeping double curved iron arch handrails!
    ctx.strokeStyle = "#14161c";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart - railHStart);
    ctx.quadraticCurveTo(xCtrl, yCtrl - 10, xEnd, yEnd - railHEnd);
    ctx.stroke();
    ctx.strokeStyle = "#8a5a3a";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart - railHStart - 2);
    ctx.quadraticCurveTo(xCtrl, yCtrl - 12, xEnd, yEnd - railHEnd - 2);
    ctx.stroke();

    // Secondary parallel mid-bar following the exact arch curve
    ctx.strokeStyle = "rgba(32, 36, 44, 0.9)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart - railHStart * 0.54);
    ctx.quadraticCurveTo(xCtrl, yCtrl + 15, xEnd, yEnd - railHEnd * 0.54);
    ctx.stroke();

    // Riveted entry stone/iron bollard post right at the curb opening
    ctx.fillStyle = "#2b2f36";
    ctx.strokeStyle = "#0e1014";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(xStart - 10, yStart - railHStart - 8, 20, railHStart + 10, 4);
    ctx.fill();
    ctx.stroke();
    // Warm beacon lantern cap on top of both entry posts!
    ctx.fillStyle = isNear ? accent : "#ff9f2e";
    ctx.beginPath();
    ctx.arc(xStart, yStart - railHStart - 11, isNear ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  };

  drawCurvedArchRail(-1);
  drawCurvedArchRail(1);

  // 3. If hero is actively walking across this bridge toward the camera, draw them growing larger down the deck!
  if (bridgeWalk && bridgeWalk.bridge && bridgeWalk.bridge.id === br.id && player) {
    const p = Math.max(0, Math.min(1, bridgeWalk.t / Math.max(0.05, bridgeWalk.dur)));
    const walkY = topY + p * 82;
    const grow = 1.0 + p * 0.44;
    ctx.save();
    ctx.translate(cx, walkY);
    ctx.scale(grow, grow);
    ctx.translate(-player.footX, -player.footY);
    drawPlayer(ctx, assets, player, time);
    ctx.restore();
  }

  // 4. Crisp Floating Crossing Signpost when hero approaches the bridge!
  if (isNear && !bridgeWalk) {
    const bob = Math.sin(time * 6) * 4;
    const py = topY - 122 + bob;
    const title = isOppositeSide ? (br.label || "CROSS BACK TO MAIN STREET") : (br.label || "CROSS BRIDGE TO OPPOSITE SIDE");
    const sub = "[Y / E / CLICK]  WALK ACROSS FOOTBRIDGE";
    ctx.font = "900 12.5px 'JetBrains Mono', monospace";
    const tw = Math.max(255, ctx.measureText(title).width + 36);
    const th = 50;
    ctx.fillStyle = "rgba(10, 14, 22, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx - tw * 0.5, py - th * 0.5, tw, th, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`🌉 ${title}`, cx, py - 9);
    ctx.fillStyle = "#e8f4ff";
    ctx.font = "800 10.5px 'JetBrains Mono', monospace";
    ctx.fillText(sub, cx, py + 11);
  }

  ctx.restore();
}

export function drawForegroundPass(ctx, cameraX, time, W, H, hideHeavyForeground = false) {
  ctx.save();

  // 1. UPPER FOREGROUND PARALLAX (1.26x): Silhouetted overhanging utility poles & sagging power cables!
  const poleSpace = 980;
  const upperScroll = cameraX * 1.26;
  const poleOff = ((upperScroll % poleSpace) + poleSpace) % poleSpace;
  ctx.strokeStyle = "rgba(8, 10, 14, 0.62)";
  ctx.lineWidth = 2.4;
  for (let x = -poleSpace; x <= W + poleSpace; x += poleSpace) {
    const px = x - poleOff;
    ctx.beginPath();
    ctx.moveTo(px, 28);
    ctx.quadraticCurveTo(px + poleSpace * 0.5, 92 + Math.sin(time * 1.4 + x) * 4, px + poleSpace, 28);
    ctx.moveTo(px, 46);
    ctx.quadraticCurveTo(px + poleSpace * 0.5, 114 + Math.cos(time * 1.2 + x) * 4, px + poleSpace, 46);
    ctx.stroke();

    if (px > -90 && px < W + 90) {
      ctx.fillStyle = "rgba(9, 11, 16, 0.72)";
      ctx.fillRect(px - 7, 0, 14, 95);
      ctx.fillRect(px - 52, 22, 104, 10);
      ctx.fillRect(px - 42, 42, 84, 8);
    }
  }

  // 1b. Old giant vertical-cable foreground arch bridge REMOVED — replaced by the real interactive
  // 3D perspective curved footbridge (drawStreetCrossingBridge) once per level!

  // 2. LOWER FOREGROUND PARALLAX (1.38x): Cinematic dark silhouetted roadside props gliding along y=645..720!
  const propSpace = 520;
  const lowerScroll = cameraX * 1.38;
  const firstIdx = Math.floor((lowerScroll - propSpace) / propSpace);
  const lastIdx = Math.ceil((lowerScroll + W + propSpace) / propSpace);

  for (let i = firstIdx; i <= lastIdx; i++) {
    const sx = i * propSpace - lowerScroll;
    const kind = ((i % 5) + 5) % 5;

    ctx.save();
    ctx.translate(sx, H);
    if (kind === 0) {
      // Concrete road Jersey barrier
      ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.lineTo(-48, -68);
      ctx.lineTo(48, -68);
      ctx.lineTo(64, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(218, 162, 54, 0.35)";
      ctx.fillRect(-38, -56, 22, 8);
      ctx.fillRect(14, -56, 22, 8);
    } else if (kind === 1) {
      // Tilted rusted fire hydrant + swaying roadside weeds
      ctx.fillStyle = "rgba(12, 11, 14, 0.88)";
      ctx.save();
      ctx.rotate(0.14);
      ctx.fillRect(-14, -64, 28, 64);
      ctx.fillRect(-22, -52, 44, 12);
      ctx.beginPath();
      ctx.arc(0, -64, 16, Math.PI, 0);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(12, 15, 14, 0.82)";
      ctx.lineWidth = 3;
      for (let g = -34; g <= 38; g += 9) {
        const sway = Math.sin(time * 2.2 + g) * 4;
        ctx.beginPath();
        ctx.moveTo(g, 0);
        ctx.quadraticCurveTo(g + sway, -24, g + sway * 1.6, -40 - (Math.abs(g) % 14));
        ctx.stroke();
      }
    } else if (kind === 2) {
      // Torn chain-link fence posts & tilted steel girder corner
      ctx.fillStyle = "rgba(9, 11, 16, 0.82)";
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(14, -92);
      ctx.lineTo(36, -92);
      ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(16, 19, 24, 0.65)";
      ctx.lineWidth = 2;
      for (let m = -80; m <= 60; m += 16) {
        ctx.beginPath();
        ctx.moveTo(m, 0);
        ctx.lineTo(m + 28, -58);
        ctx.moveTo(m + 28, 0);
        ctx.lineTo(m, -58);
        ctx.stroke();
      }
    } else if (kind === 3) {
      // Smashed traffic signal on the foreground curb
      ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
      ctx.save();
      ctx.rotate(-0.22);
      ctx.fillRect(-6, -86, 12, 86);
      ctx.fillRect(-20, -96, 40, 52);
      ctx.fillStyle = "rgba(255, 72, 48, 0.42)";
      ctx.beginPath();
      ctx.arc(0, -82, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Stacked silhouetted rubble & wooden crate corner
      ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
      ctx.fillRect(-46, -54, 52, 54);
      ctx.fillRect(6, -38, 44, 38);
      ctx.fillStyle = "rgba(24, 20, 18, 0.7)";
      ctx.fillRect(-40, -48, 40, 6);
      ctx.fillRect(-40, -32, 40, 6);
    }
    ctx.restore();
  }

  // 3. FAST FOREGROUND ATMOSPHERIC DUST WISPS (1.55x): Sunlit wasteland haze drifting right past the lens!
  const wispScroll = cameraX * 1.55 + time * 42;
  for (let i = 0; i < 6; i++) {
    const wx = (((i * 290 - wispScroll) % (W + 460)) + (W + 460)) % (W + 460) - 230;
    const wy = H - 36 - (i % 3) * 24;
    const wg = ctx.createRadialGradient(wx, wy, 10, wx, wy, 165);
    wg.addColorStop(0, "rgba(215, 192, 158, 0.11)");
    wg.addColorStop(1, "rgba(215, 192, 158, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(wx, wy, 165, 38, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cinematic edge vignette
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.34, W * 0.5, H * 0.5, W * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(4, 7, 12, 0.46)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
