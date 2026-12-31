import { hiSrc } from "./hires.js?v=579";
import { ACT_FRAMES } from "./heroart.js?v=579";
import { drawEyes } from "./redeyes.js?v=579";
import { WEB_ART } from "./webart.js?v=579";
import { flapSheet } from "./beaks.js?v=579";
// Pixel-perfect sprite frame definitions measured directly from transparent RGBA sheets

export const HERO_FRAMES = {
  run0: { x: 38, y: 7, w: 217, h: 315, anchorX: 108, anchorY: 312 },
  run1: { x: 299, y: 7, w: 217, h: 313, anchorX: 104, anchorY: 308 },
  run2: { x: 556, y: 14, w: 205, h: 302, anchorX: 100, anchorY: 299 },
  run3: { x: 791, y: 13, w: 225, h: 312, anchorX: 117, anchorY: 309 },

  jumpRise: { x: 41, y: 353, w: 202, h: 274, anchorX: 97, anchorY: 266 },
  jumpTuck: { x: 304, y: 341, w: 198, h: 264, anchorX: 97, anchorY: 256 },
  idle: { x: 546, y: 363, w: 210, h: 298, anchorX: 104, anchorY: 294 },
  punch: { x: 776, y: 372, w: 244, h: 289, anchorX: 106, anchorY: 286 }
};

export const WALK6_FRAMES = {
  f0: { x: 0, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  f1: { x: 240, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  f2: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  f3: { x: 720, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  f4: { x: 960, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  f5: { x: 1200, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back0: { x: 0, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back1: { x: 240, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back2: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back3: { x: 720, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back4: { x: 960, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  back5: { x: 1200, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 },
  idle: { x: 1440, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 }
};

export const WALK6_HD_FRAMES = {
  f0: { x: 0,    y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f1: { x: 400,  y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f2: { x: 800,  y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f3: { x: 1200, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f4: { x: 1600, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f5: { x: 2000, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  idle: { x: 2400, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 }
};

export const TURN5_HD_FRAMES = {
  f0: { x: 0,    y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f1: { x: 400,  y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f2: { x: 800,  y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f3: { x: 1200, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  f4: { x: 1600, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 },
  idle: { x: 800, y: 0, w: 400, h: 420, anchorX: 200, anchorY: 410 }
};

export const HERO_BACK_FRAMES = WALK6_FRAMES;
export const PETRA_BACK_FRAMES = WALK6_FRAMES;

export const PETRA_FRAMES = {
  run0: { x: 49, y: 25, w: 257, h: 367, anchorX: 134, anchorY: 363 },
  run1: { x: 367, y: 22, w: 256, h: 361, anchorX: 130, anchorY: 357 },
  run2: { x: 671, y: 33, w: 252, h: 352, anchorX: 134, anchorY: 348 },
  run3: { x: 971, y: 34, w: 264, h: 361, anchorX: 142, anchorY: 357 },

  jumpRise: { x: 46, y: 437, w: 249, h: 337, anchorX: 136, anchorY: 333 },
  jumpTuck: { x: 369, y: 421, w: 238, h: 308, anchorX: 131, anchorY: 304 },
  idle: { x: 664, y: 466, w: 252, h: 340, anchorX: 135, anchorY: 336 },
  punch: { x: 952, y: 474, w: 286, h: 330, anchorX: 134, anchorY: 326 }
};

export const RAT_FRAMES = {
  run0: { x: 31, y: 69, w: 275, h: 320, anchorX: 149, anchorY: 316 },
  run1: { x: 356, y: 63, w: 267, h: 319, anchorX: 143, anchorY: 315 },
  run2: { x: 640, y: 73, w: 283, h: 310, anchorX: 162, anchorY: 306 },
  run3: { x: 960, y: 74, w: 275, h: 319, anchorX: 149, anchorY: 315 },

  jumpRise: { x: 22, y: 461, w: 269, h: 294, anchorX: 147, anchorY: 290 },
  jumpTuck: { x: 357, y: 460, w: 250, h: 270, anchorX: 138, anchorY: 266 },
  idle: { x: 639, y: 513, w: 276, h: 289, anchorX: 154, anchorY: 285 },
  punch: { x: 951, y: 511, w: 288, h: 291, anchorX: 135, anchorY: 287 }
};

export const CAT_FRAMES = {
  run0: { x: 22, y: 81, w: 281, h: 293, anchorX: 136, anchorY: 289 },
  run1: { x: 338, y: 81, w: 273, h: 289, anchorX: 131, anchorY: 285 },
  run2: { x: 647, y: 83, w: 272, h: 291, anchorX: 134, anchorY: 287 },
  run3: { x: 956, y: 91, w: 272, h: 282, anchorX: 135, anchorY: 278 },

  jumpRise: { x: 16, y: 465, w: 291, h: 297, anchorX: 143, anchorY: 293 },
  jumpTuck: { x: 334, y: 478, w: 271, h: 270, anchorX: 134, anchorY: 266 },
  idle: { x: 660, y: 497, w: 241, h: 280, anchorX: 110, anchorY: 276 },
  punch: { x: 946, y: 497, w: 292, h: 280, anchorX: 120, anchorY: 276 }
};

export const PANTHER_FRAMES = {
  run0: { x: 25, y: 69, w: 272, h: 326, anchorX: 154, anchorY: 322 },
  run1: { x: 344, y: 56, w: 266, h: 330, anchorX: 146, anchorY: 326 },
  run2: { x: 658, y: 66, w: 263, h: 329, anchorX: 147, anchorY: 325 },
  run3: { x: 951, y: 79, w: 282, h: 316, anchorX: 159, anchorY: 312 },

  jumpRise: { x: 21, y: 454, w: 269, h: 331, anchorX: 146, anchorY: 327 },
  jumpTuck: { x: 340, y: 454, w: 260, h: 274, anchorX: 153, anchorY: 270 },
  idle: { x: 654, y: 500, w: 244, h: 308, anchorX: 138, anchorY: 304 },
  punch: { x: 949, y: 503, w: 289, h: 304, anchorX: 137, anchorY: 300 }
};

export const SPIDER_FRAMES = {
  run0: { x: 11, y: 152, w: 286, h: 230, anchorX: 142, anchorY: 226 },
  run1: { x: 344, y: 129, w: 247, h: 240, anchorX: 122, anchorY: 236 },
  run2: { x: 634, y: 152, w: 289, h: 230, anchorX: 144, anchorY: 226 },
  run3: { x: 946, y: 148, w: 285, h: 234, anchorX: 142, anchorY: 230 },

  jumpRise: { x: 36, y: 481, w: 248, h: 274, anchorX: 119, anchorY: 270 },
  jumpTuck: { x: 356, y: 481, w: 230, h: 242, anchorX: 115, anchorY: 238 },
  idle: { x: 639, y: 582, w: 282, h: 220, anchorX: 135, anchorY: 216 },
  punch: { x: 944, y: 534, w: 291, h: 263, anchorX: 128, anchorY: 259 }
};

const SOCRATES_POSE = { x: 0, y: 0, w: 320, h: 380, anchorX: 160, anchorY: 372 };
export const SOCRATES_FRAMES = {
  run0: SOCRATES_POSE,
  run1: SOCRATES_POSE,
  run2: SOCRATES_POSE,
  run3: SOCRATES_POSE,
  jumpRise: SOCRATES_POSE,
  jumpTuck: SOCRATES_POSE,
  idle: SOCRATES_POSE,
  punch: SOCRATES_POSE,
  f0: SOCRATES_POSE,
  f1: SOCRATES_POSE,
  f2: SOCRATES_POSE,
  f3: SOCRATES_POSE,
  f4: SOCRATES_POSE,
  f5: SOCRATES_POSE
};

export const WALK5_FRAMES = {
  f0: { x: 0,   y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f1: { x: 240, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f2: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f3: { x: 720, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f4: { x: 960, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  idle: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 }
};

export const SOCRATES_PUNCH_FRAMES = {
  f0: { x: 0,    y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 },
  f1: { x: 340,  y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 },
  f2: { x: 680,  y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 },
  f3: { x: 1020, y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 },
  f4: { x: 1360, y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 },
  idle: { x: 1360, y: 0, w: 340, h: 340, anchorX: 140, anchorY: 330 }
};

export const SOCRATES_ROCKET_FRAMES = {
  f0: { x: 0,    y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 },
  f1: { x: 340,  y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 },
  f2: { x: 680,  y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 },
  f3: { x: 1020, y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 },
  f4: { x: 1360, y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 },
  idle: { x: 0, y: 0, w: 340, h: 340, anchorX: 120, anchorY: 330 }
};

export const WALK4_FRAMES = {
  f0: { x: 0,   y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f1: { x: 240, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f2: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  f3: { x: 720, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 },
  idle: { x: 0, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 330 }
};

// Unified 4-Row (1536x1024) Armed Street Villain Frame Map:
// Row 0 (y=0):   6-frame Patrol Walk Cycle (walk0..walk5)
// Row 1 (y=256): 6-frame Sprint Run Cycle  (run0..run5)
// Row 2 (y=512): 5-frame Turnaround Cycle  (turn0..turn4: 3/4 Right -> Front -> 3/4 Left)
// Row 3 (y=768): 4-frame Gun Aim/Fire/Recoil Attack Cycle (atk0..atk3)
export const HENCH_FRAMES = {
  walk0: { x: 0,    y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  walk1: { x: 256,  y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  walk2: { x: 512,  y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  walk3: { x: 768,  y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  walk4: { x: 1024, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  walk5: { x: 1280, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run0:  { x: 0,    y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run1:  { x: 256,  y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run2:  { x: 512,  y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run3:  { x: 768,  y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run4:  { x: 1024, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run5:  { x: 1280, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  turn0: { x: 0,    y: 512, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  turn1: { x: 256,  y: 512, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  turn2: { x: 512,  y: 512, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  turn3: { x: 768,  y: 512, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  turn4: { x: 1024, y: 512, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk0:  { x: 0,    y: 768, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk1:  { x: 256,  y: 768, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk2:  { x: 512,  y: 768, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk3:  { x: 768,  y: 768, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  idle:     { x: 256, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  jumpRise: { x: 512, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  jumpTuck: { x: 1280,y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  punch:    { x: 256, y: 768, w: 256, h: 256, anchorX: 128, anchorY: 244 }
};

export const RATINI_MECH_FRAMES = {
  f0: { x: 0, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  f1: { x: 220, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  f2: { x: 440, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  f3: { x: 660, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  f4: { x: 880, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  f5: { x: 1100, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 },
  idle: { x: 0, y: 0, w: 220, h: 280, anchorX: 110, anchorY: 272 }
};

const SHEET_MAPS = {
  hero: HERO_FRAMES,
  heroBack: WALK6_FRAMES,
  heroFront: WALK6_FRAMES,
  heroSide: WALK6_HD_FRAMES,
  heroArmorSide: WALK6_HD_FRAMES,
  heroAct: ACT_FRAMES, heroArmorAct: ACT_FRAMES, petraAct: ACT_FRAMES, socratesAct: ACT_FRAMES, bettoAct: ACT_FRAMES,
  heroTurn: TURN5_HD_FRAMES,
  heroArmorTurn: TURN5_HD_FRAMES,
  bettoSide: WALK6_HD_FRAMES,
  hero3q: WALK6_FRAMES,
  petra: PETRA_FRAMES,
  petraBack: WALK6_FRAMES,
  petraFront: WALK6_FRAMES,
  petraSide: WALK6_HD_FRAMES,
  petra3q: WALK6_FRAMES,
  socrates: SOCRATES_FRAMES,
  socratesBack: WALK6_FRAMES,
  socratesFront: WALK6_FRAMES,
  socratesSide: WALK6_HD_FRAMES,
  socratesSideLeft: WALK6_HD_FRAMES,
  socrates3q: WALK6_FRAMES,
  socratesStop: WALK5_FRAMES,
  socratesStance: WALK5_FRAMES,
  socratesPunch: SOCRATES_PUNCH_FRAMES,
  socratesRocket: SOCRATES_ROCKET_FRAMES,
  mouseFront: WALK4_FRAMES,
  mouse3q: WALK4_FRAMES,
  mouseSide: WALK4_FRAMES,
  mouseBack: WALK4_FRAMES,
  rat: HENCH_FRAMES,
  cat: HENCH_FRAMES,
  panther: HENCH_FRAMES,
  spider: SPIDER_FRAMES,
  henchHound: HENCH_FRAMES, henchBoomer: HENCH_FRAMES, // The Rusted Hound snipes, Boomer Badger throws dynamite
  henchBarkington: HENCH_FRAMES, // Sir Barkington: fights like the Riot-Shield Lynx
  henchBrute: HENCH_FRAMES,
  henchFerret: HENCH_FRAMES,
  henchSaboteur: HENCH_FRAMES,
  henchScout: HENCH_FRAMES,
  henchMongrel: HENCH_FRAMES,
  henchCricket: HENCH_FRAMES,
  henchTomcat: HENCH_FRAMES,
  henchWelder: HENCH_FRAMES,
  henchToad: HENCH_FRAMES,
  henchMole: HENCH_FRAMES,
  henchBuzzard: HENCH_FRAMES,
  henchTortoise: HENCH_FRAMES,
  henchStatic: HENCH_FRAMES,
  henchWolf: HENCH_FRAMES,
  henchTire: HENCH_FRAMES,
  henchPollen: HENCH_FRAMES,
  henchLynx: HENCH_FRAMES,
  henchDrill: HENCH_FRAMES,
  henchNewt: HENCH_FRAMES,
  henchGrease: HENCH_FRAMES,
  henchPigeon: HENCH_FRAMES,
  henchArmadillo: HENCH_FRAMES,
  henchTarantula: HENCH_FRAMES,
  henchBadger2: HENCH_FRAMES,
  ratiniMech: RATINI_MECH_FRAMES
};

export const RUN_CYCLE = ["run0", "run1", "run2", "run3"];

const USE_WEB_ART = typeof location !== "undefined" && (/[?&]art=web\b/.test(location.search) || (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/.test(location.hostname)));

export class AssetStore {
  constructor() {
    this.sheets = {
      hero: null, heroBack: null, heroFront: null, heroSide: null, hero3q: null,
      petra: null, petraBack: null, petraFront: null, petraSide: null, petra3q: null,
      socrates: null, socratesBack: null, socratesFront: null, socratesSide: null, socrates3q: null,
      socratesStop: null, socratesStance: null, socratesPunch: null, socratesRocket: null,
      mouseFront: null, mouse3q: null, mouseSide: null, mouseBack: null,
      rat: null, cat: null, panther: null, spider: null,
      henchBarkington: null, henchHound: null, henchBoomer: null, henchBrute: null, henchFerret: null, henchSaboteur: null, henchScout: null,
      henchMongrel: null, henchCricket: null, henchTomcat: null, henchWelder: null,
      henchToad: null, henchMole: null, henchBuzzard: null, henchTortoise: null,
      henchStatic: null, henchWolf: null,
      henchTire: null, henchPollen: null, henchLynx: null, henchDrill: null, henchNewt: null,
      henchGrease: null, henchPigeon: null, henchArmadillo: null, henchTarantula: null, henchBadger2: null,
      ratiniMech: null
    };
    // Reading a sheet's flash copy paints it on demand (see _flashFor).
    this._liveFlash = [];
    this.flashSheets = new Proxy({}, { get: (box, key) => { const v = box[key]; return v && v.flashOf ? this._flashFor(v) : v || null; } });
    this.heroSheet = null;
    this.heroCrouch = null;
    this.heroArmorCrouch = null;
    this.petraCrouch = null;
    this.socratesCrouch = null;
    this.socratesCrouchLeft = null;
    this.bettoCrouch = null;
    this.safeSyndicate = null;
    this.calibanHoverChair = null;
    this.calibanHoverFire = null;
    this.bossGator = null;
    this.bossGatorAttack = null;
    this.bossFang = null;
    this.bossRatchet = null;
    this.bossGrizz = null;
    this.bossTarantula = null;
    this.bossTarantulaAttack = null;
    this.bossWasp = null;
    this.bossWaspAttack = null;
    this.bossBruiser = null;
    this.bossBruiserAttack = null;
    this.bossToad = null;
    this.bossToadAttack = null;
    this.bossTortoise = null;
    this.bossTortoiseAttack = null;
    this.bossLynx = null;
    this.bossLynxAttack = null;
    this.ellayMap = null;
    this.portraits = {};
    this.weapons = {};
    this.props = {};
    this.insects = {};
    this.hallways = {};
    this.enemyDrone = null;
    this.bgCity = null;
    this.bgStrips = [];
    this.cinematicFields = [];
    this.interiorHideout = null;
    this.interiorTrader = null;
    this.interiorSupply = null;
    this.jukeboxArt = {}; // the bar's jukebox, cut out and lit for each shop
    this.interiorBar = null;
    this.interiorClinic = null;
    this.interiorRepair = null;
    this.interiorArmory = null;
    this.fgArmoryDesk = null;
    this.fgBarCounter = null;
    this.fgRepairDesk = null;
    this.fgSupplyDesk = null;
    this.fgClinicDesk = null;
    this.fgBazaarDesk = null;
    this.fgTraderDesk = null;
    this.interiorBazaar = null;
    this.exteriors = {};
    this.panoStrips = [];
    this.themePanos = { subway: [], docks: [], factory: [], skyfortress: [], park: [], citadel: [] };
    this._themePanoPromises = {};
    this.fgVehicles = {};
    this.items = {};
    this.npcs = {};
    this.npcWalk = {};
    this.npcAct = {};
    this.npcActing = {};
    this.ready = false;
    this.coreReady = false;
  }

  // The white "just got hit" copy of a sheet. Made the first time it's needed, and only the last few are kept:
  // holding one for every sheet took about 400 MB, which is enough to make a phone close the page.
  _makeFlashCanvas(img) {
    return img && img.width && img.height ? { flashOf: img } : null;
  }

  _flashFor(entry) {
    const live = this._liveFlash;
    if (entry.canvas) { live.splice(live.indexOf(entry), 1); live.push(entry); return entry.canvas; }
    entry.canvas = this._paintFlashCanvas(entry.flashOf);
    if (!entry.canvas) return null;
    live.push(entry);
    while (live.length > 8) { const old = live.shift(); old.canvas.width = old.canvas.height = 0; old.canvas = null; }
    return entry.canvas;
  }

  _paintFlashCanvas(img) {
    try {
      const c = document.createElement("canvas");
      c.width = img.width / (img.q || 1);
      c.height = img.height / (img.q || 1);
      const g = c.getContext("2d");
      if (!g) return null;
      g.drawImage(img, 0, 0, c.width, c.height);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#fff4d6";
      g.fillRect(0, 0, c.width, c.height);
      return c;
    } catch {
      return null;
    }
  }

  async load(onProgress = null) {
    const loadImgOnce = (src, timeoutMs = 60000) =>
      new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          resolve(val);
        };
        const img = new Image();
        const timer = setTimeout(() => done(null), timeoutMs);
        img.onload = () => {
          clearTimeout(timer);
          done(img.naturalWidth > 0 ? img : null);
        };
        img.onerror = () => {
          clearTimeout(timer);
          done(null);
        };
        img.src = src;
      });

    const loadImg = async (src, track = false) => {
      const big = hiSrc(src); // twice the size, where there is one and the machine can take it
      if (big !== src) { const h = await loadImgOnce(big, 60000); if (h) { h.q = 2; if (track) { coreLoaded++; if (onProgress) onProgress(coreLoaded, coreTotal); } return h; } }
      // On the live site, take the small WebP copy. Playing from a folder on your own computer always uses the original PNG.
      const light = USE_WEB_ART && WEB_ART.has(src.split("?")[0]) ? src.replace(/^assets\/(.+)\.png/, (m, p) => `assets/web/${p.replace(/\//g, "__")}.webp`) : null;
      let img = light ? await loadImgOnce(light, 60000) : null;
      if (!img) img = await loadImgOnce(src, 60000);
      if (!img) {
        // Automatic retry with cache-bust suffix so transient network hiccups never leave a black-box sprite!
        const sep = src.includes("?") ? "&" : "?";
        img = await loadImgOnce(`${src}${sep}r=1`, 60000);
      }
      if (!img) {
        const sep = src.includes("?") ? "&" : "?";
        img = await loadImgOnce(`${src}${sep}r=2`, 60000);
      }
      if (track) {
        coreLoaded++;
        if (onProgress) onProgress(coreLoaded, coreTotal);
      }
      return img;
    };

    const runBatched = async (items, fn, concurrency = 10) => {
      const results = new Array(items.length);
      let cursor = 0;
      const worker = async () => {
        while (cursor < items.length) {
          const idx = cursor++;
          results[idx] = await fn(items[idx], idx);
        }
      };
      const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
      await Promise.all(workers);
      return results;
    };

    // STAGE 1: Fast essential boot (heroes, villains, street panoramas, foreground cars)
    // Lets mobile & desktop players jump straight into gameplay without waiting on 100+ interior/shop icons!
    const coreSpecs = [
      ["hero", "assets/hero_sheet.png?v=579"],
      ["heroSide", "assets/hero_side_sheet.png?v=579"],
      ["heroArmorSide", "assets/hero_armor_side_sheet.png?v=579"],
      ["heroTurn", "assets/hero_turn_sheet.png?v=579"],
      ["heroArmorTurn", "assets/hero_armor_turn_sheet.png?v=579"],
      ["bettoSide", "assets/betto_side_sheet.png?v=579"],
      ["heroCrouch", "assets/hero_crouch.png?v=579"],
      ["heroArmorCrouch", "assets/hero_armor_crouch.png?v=579"],
      ["petraCrouch", "assets/petra_crouch.png?v=579"],
      ["socratesCrouch", "assets/socrates_crouch.png?v=579"],
      ["socratesCrouchLeft", "assets/socrates_crouch_left.png?v=579"],
      ["bettoCrouch", "assets/betto_crouch.png?v=579"],
      ["heroBack", "assets/hero_back_sheet.png?v=579"],
      ["petra", "assets/petra_sheet.png?v=579"],
      ["petraSide", "assets/petra_side_sheet.png?v=579"],
      ["petraBack", "assets/petra_back_sheet.png?v=579"],
      ["socrates", "assets/socrates_portrait.png?v=579"],
      ["socratesBack", "assets/socrates_back_sheet.png?v=579"],
      ["socratesSide", "assets/socrates_side_sheet.png?v=579"],
      ["heroAct", "assets/hero_act_sheet.png?v=579"], ["petraAct", "assets/petra_act_sheet.png?v=579"], ["socratesAct", "assets/socrates_act_sheet.png?v=579"], ["bettoAct", "assets/betto_act_sheet.png?v=579"], ["heroArmorAct", "assets/hero_armor_act_sheet.png?v=579"],
      ["socratesStop", "assets/socrates_stop_sheet.png?v=579"],
      ["socratesStance", "assets/socrates_stance_sheet.png?v=579"],
      ["socratesPunch", "assets/socrates_punch_sheet.png?v=579"],
      ["socratesRocket", "assets/socrates_rocket_sheet.png?v=579"],
      ["rat", "assets/rat_sheet.png?v=579"],
      ["cat", "assets/cat_sheet.png?v=579"],
      ["panther", "assets/panther_sheet.png?v=579"],
      ["spider", "assets/spider_sheet.png?v=579"],
      ["henchBarkington", "assets/hench_barkington_sheet.webp?v=579"],
      ["henchHound", "assets/hench_hound_sheet.webp?v=579"],
      ["henchBoomer", "assets/hench_boomer_sheet.webp?v=579"],
      ["henchBrute", "assets/hench_brute_sheet.png?v=579"],
      ["henchFerret", "assets/hench_ferret_sheet.png?v=579"],
      ["henchSaboteur", "assets/hench_saboteur_sheet.png?v=579"],
      ["henchScout", "assets/hench_scout_sheet.png?v=579"],
      ["henchMongrel", "assets/hench_mongrel_sheet.png?v=579"],
      ["henchCricket", "assets/hench_cricket_sheet.png?v=579"],
      ["henchTomcat", "assets/hench_tomcat_sheet.png?v=579"],
      ["henchWelder", "assets/hench_welder_sheet.png?v=579"],
      ["henchToad", "assets/hench_toad_sheet.png?v=579"],
      ["henchMole", "assets/hench_mole_sheet.png?v=579"],
      ["henchBuzzard", "assets/hench_buzzard_sheet.png?v=579"],
      ["henchTortoise", "assets/hench_tortoise_sheet.png?v=579"],
      ["henchStatic", "assets/hench_static_sheet.png?v=579"],
      ["henchWolf", "assets/hench_wolf_sheet.png?v=579"],
      ["henchTire", "assets/hench_tire_sheet.png?v=579"],
      ["henchPollen", "assets/hench_pollen_sheet.png?v=579"],
      ["henchLynx", "assets/hench_lynx_sheet.png?v=579"],
      ["henchDrill", "assets/hench_drill_sheet.png?v=579"],
      ["henchNewt", "assets/hench_newt_sheet.png?v=579"],
      ["henchGrease", "assets/hench_grease_sheet.png?v=579"],
      ["henchPigeon", "assets/hench_pigeon_sheet.png?v=579"],
      ["henchArmadillo", "assets/hench_armadillo_sheet.png?v=579"],
      ["henchTarantula", "assets/hench_tarantula_sheet.png?v=579"],
      ["henchBadger2", "assets/hench_badger2_sheet.png?v=579"],
      ["safeSyndicate", "assets/safe_syndicate.png?v=72"],
      ["calibanHoverChair", "assets/caliban_hover_chair.png?v=74"],
      ["calibanHoverFire", "assets/caliban_hover_fire.png?v=75"],
      ["bossGator", "assets/boss_gator_idle.png?v=579"],
      ["bossGatorAttack", "assets/boss_gator_attack.png?v=579"],
      ["bossFang", "assets/boss_fang_idle.png?v=579"],
      ["bossRatchet", "assets/boss_ratchet_idle.png?v=579"],
      ["bossGrizz", "assets/boss_grizz_idle.png?v=579"],
      ["bossTarantula", "assets/boss_tarantula_idle.png?v=579"],
      ["bossTarantulaAttack", "assets/boss_tarantula_attack.png?v=579"],
      ["bossWasp", "assets/boss_wasp_idle.png?v=579"],
      ["bossWaspAttack", "assets/boss_wasp_attack.png?v=579"],
      ["bossWasp4Pose", "assets/boss_wasp_4pose.png?v=579"],
      ["bossBruiser", "assets/boss_bruiser_idle.png?v=579"],
      ["bossBruiserAttack", "assets/boss_bruiser_attack.png?v=579"],
      ["bossToad", "assets/boss_toad_idle.png?v=579"],
      ["bossToadAttack", "assets/boss_toad_attack.png?v=579"],
      ["bossTortoise", "assets/boss_tortoise_idle.png?v=579"],
      ["bossTortoiseAttack", "assets/boss_tortoise_attack.png?v=579"],
      ["bossLynx", "assets/boss_lynx_idle.png?v=579"],
      ["bossLynxAttack", "assets/boss_lynx_attack.png?v=579"],
      ["ellayMap", "assets/ellay_3d_map.jpg?v=579"],
      ["weaponCockatoo", "assets/weapon_cockatoo.png?v=75"],
      ["weaponPetra", "assets/weapon_petra.png?v=75"],
      ["weaponSocrates", "assets/weapon_socrates.png?v=75"],
      ["npcBluebird", "assets/npc_bluebird.png?v=579"],
      ["npcBluebirdWalk", "assets/npc_bluebird_walk.png?v=579"],
      ["propDynamite", "assets/prop_dynamite.png?v=579"],
      ["propHydrant", "assets/prop_hydrant.png?v=579"],
      ["propGaspump", "assets/prop_gaspump.png?v=579"],
      ["propBarrel", "assets/prop_barrel.png?v=579"],
      ["itemKevlar", "assets/items/kevlar_plate.png?v=52"],
      ["itemArmorVest", "assets/items/armor_vest.png?v=52"],
      ["insectRoach", "assets/insect_roach.png?v=579"],
      ["insectBeetle", "assets/insect_beetle.png?v=579"],
      ["insectWasp", "assets/insect_wasp.png?v=579"],
      ["insectMantis", "assets/insect_mantis.png?v=579"],
      ["insectCentipede", "assets/insect_centipede.png?v=579"],
      ["insectScorpion", "assets/insect_scorpion.png?v=579"],
      ["insectAnt", "assets/insect_ant.png?v=579"],
      ["enemyDrone", "assets/enemy_drone.png?v=579"],
      ["hallBank", "assets/hall_bank.jpg?v=579"],
      ["hallLobby", "assets/hall_lobby.jpg?v=579"],
      ["hallFloor1", "assets/hall_floor1.jpg?v=579"],
      ["hallFloor2", "assets/hall_floor2.jpg?v=579"],
      ["hallPenthouse", "assets/hall_penthouse.jpg?v=579"],
      ["hallTenement", "assets/hall_tenement.jpg?v=83"],
      ["hallHospital", "assets/hall_hospital.jpg?v=83"],
      ["hallIndustrial", "assets/hall_industrial.jpg?v=83"],
      ["hallCommercial", "assets/hall_commercial.jpg?v=83"],
      ["pano0", "assets/pano_0.jpg?v=579"],
      ["pano1", "assets/pano_1.jpg?v=579"],
      ["pano2", "assets/pano_2.jpg?v=579"],
      ["pano3", "assets/pano_3.jpg?v=579"],
      ["fgCafeCar", "assets/fg/fg_cafe_car.png?v=58"],
      ["fgClinicCar", "assets/fg/fg_clinic_car.png?v=58"],
      ["portraitCockatoo", "assets/portrait_cockatoo.jpg?v=579"],
      ["portraitPetra", "assets/portrait_petra.jpg?v=579"],
      ["portraitSocrates", "assets/portrait_socrates.jpg?v=579"],
      ["portraitBetto", "assets/portrait_betto.jpg?v=579"]
    ];

    // The menu only needs the heroes and the first street. Everything else keeps arriving while you pick a hero and
    // listen to the briefing; startGame waits for it (coreReady) before the shooting starts.
    const FIRST = /^(hero|petra|socrates|betto|portrait|pano|weapon|fg|safeSyndicate|npcBluebird$)/;
    const firstSpecs = coreSpecs.filter(([k]) => FIRST.test(k)), restSpecs = coreSpecs.filter(([k]) => !FIRST.test(k));
    let coreLoaded = 0;
    const coreTotal = firstSpecs.length;
    if (onProgress) onProgress(0, coreTotal);
    const fetchSpecs = async (specs) => {
      const got = await runBatched(specs, ([, src]) => loadImg(src, true), 10), map = {};
      specs.forEach(([key], idx) => { if (got[idx]) map[key] = got[idx]; });
      return map;
    };
    this._useCore(await fetchSpecs(firstSpecs));
    this.ready = true;

    this._loadImgFn = loadImg;
    this._secondaryPromise = fetchSpecs(restSpecs).then((map) => {
      this._useCore(map);
      this.coreReady = true;
      // STAGE 2: Stream interiors, NPCs, item icons & secondary walk sheets in the background!
      return this._loadSecondary(loadImg);
    });
  }

  // Puts freshly loaded art where the game looks for it. Pictures that didn't arrive are simply skipped.
  _useCore(coreMap) {
    const coreSheetKeys = [
      "hero", "heroSide", "heroArmorSide", "heroTurn", "heroArmorTurn", "heroAct", "heroArmorAct", "petraAct", "socratesAct", "bettoAct", "bettoSide", "heroBack", "petra", "petraSide", "petraBack",
      "socrates", "socratesBack", "socratesSide", "socratesSideLeft", "socratesStop",
      "socratesStance", "socratesPunch", "socratesRocket",
      "rat", "cat", "panther", "spider",
      "henchBarkington", "henchHound", "henchBoomer", "henchBrute", "henchFerret", "henchSaboteur", "henchScout",
      "henchMongrel", "henchCricket", "henchTomcat", "henchWelder",
      "henchToad", "henchMole", "henchBuzzard", "henchTortoise",
      "henchStatic", "henchWolf",
      "henchTire", "henchPollen", "henchLynx", "henchDrill", "henchNewt",
      "henchGrease", "henchPigeon", "henchArmadillo", "henchTarantula", "henchBadger2"
    ];
    for (const k of coreSheetKeys) {
      if (!coreMap[k]) continue;
      this.sheets[k] = coreMap[k];
      this.flashSheets[k] = this._makeFlashCanvas(coreMap[k]);
    }
    if (coreMap.hero) this.heroSheet = coreMap.hero;
    for (const ck of ["heroCrouch", "heroArmorCrouch", "petraCrouch", "socratesCrouch", "socratesCrouchLeft", "bettoCrouch"]) {
      if (!coreMap[ck]) continue;
      this[ck] = coreMap[ck];
      this.flashSheets[ck] = this._makeFlashCanvas(coreMap[ck]);
    }
    if (coreMap.safeSyndicate) this.safeSyndicate = coreMap.safeSyndicate;
    if (coreMap.calibanHoverChair) this.calibanHoverChair = coreMap.calibanHoverChair;
    if (coreMap.calibanHoverChair) this.flashSheets.calibanHoverChair = this._makeFlashCanvas(coreMap.calibanHoverChair);
    if (coreMap.calibanHoverFire) this.calibanHoverFire = coreMap.calibanHoverFire;
    if (coreMap.calibanHoverFire) this.flashSheets.calibanHoverFire = this._makeFlashCanvas(coreMap.calibanHoverFire);
    if (coreMap.bossGator) {
      this.bossGator = coreMap.bossGator;
      this.flashSheets.bossGator = this._makeFlashCanvas(coreMap.bossGator);
    }
    if (coreMap.bossGatorAttack) {
      this.bossGatorAttack = coreMap.bossGatorAttack;
      this.flashSheets.bossGatorAttack = this._makeFlashCanvas(coreMap.bossGatorAttack);
    }
    if (coreMap.bossFang) {
      this.bossFang = coreMap.bossFang;
      this.flashSheets.bossFang = this._makeFlashCanvas(coreMap.bossFang);
    }
    if (coreMap.bossRatchet) {
      this.bossRatchet = coreMap.bossRatchet;
      this.flashSheets.bossRatchet = this._makeFlashCanvas(coreMap.bossRatchet);
    }
    if (coreMap.bossGrizz) {
      this.bossGrizz = coreMap.bossGrizz;
      this.flashSheets.bossGrizz = this._makeFlashCanvas(coreMap.bossGrizz);
    }
    for (const bk of ["bossTarantula", "bossTarantulaAttack", "bossWasp", "bossWaspAttack", "bossWasp4Pose", "bossBruiser", "bossBruiserAttack", "bossToad", "bossToadAttack", "bossTortoise", "bossTortoiseAttack", "bossLynx", "bossLynxAttack"]) {
      if (coreMap[bk]) {
        this[bk] = coreMap[bk];
        this.flashSheets[bk] = this._makeFlashCanvas(coreMap[bk]);
      }
    }
    if (coreMap.ellayMap) this.ellayMap = coreMap.ellayMap;
    if (coreMap.weaponCockatoo) this.weapons.cockatoo = coreMap.weaponCockatoo;
    if (coreMap.weaponPetra) this.weapons.petra = coreMap.weaponPetra;
    if (coreMap.weaponSocrates) this.weapons.socrates = coreMap.weaponSocrates;
    if (coreMap.npcBluebird) this.npcs.bluebird = coreMap.npcBluebird;
    if (coreMap.npcBluebirdWalk) {
      this.npcWalk.bluebird = coreMap.npcBluebirdWalk;
      this.flashSheets.bluebirdWalk = this._makeFlashCanvas(coreMap.npcBluebirdWalk);
    }
    if (coreMap.propDynamite) this.props.dynamite = coreMap.propDynamite;
    if (coreMap.propHydrant) this.props.hydrant = coreMap.propHydrant;
    if (coreMap.propGaspump) this.props.gaspump = coreMap.propGaspump;
    if (coreMap.propBarrel) this.props.barrel = coreMap.propBarrel;
    if (coreMap.itemKevlar) this.items.kevlar_plate = coreMap.itemKevlar;
    if (coreMap.itemArmorVest) this.items.armor_vest = coreMap.itemArmorVest;
    if (coreMap.insectRoach) {
      this.insects.roach = coreMap.insectRoach;
      this.flashSheets.insect_roach = this._makeFlashCanvas(coreMap.insectRoach);
    }
    if (coreMap.insectBeetle) {
      this.insects.beetle = coreMap.insectBeetle;
      this.flashSheets.insect_beetle = this._makeFlashCanvas(coreMap.insectBeetle);
    }
    if (coreMap.insectWasp) {
      this.insects.wasp = coreMap.insectWasp;
      this.flashSheets.insect_wasp = this._makeFlashCanvas(coreMap.insectWasp);
    }
    for (const [ik, propKey] of [["mantis", "insectMantis"], ["centipede", "insectCentipede"], ["scorpion", "insectScorpion"], ["ant", "insectAnt"]]) {
      if (coreMap[propKey]) {
        this.insects[ik] = coreMap[propKey];
        this.flashSheets[`insect_${ik}`] = this._makeFlashCanvas(coreMap[propKey]);
      }
    }
    if (coreMap.enemyDrone) {
      this.enemyDrone = coreMap.enemyDrone;
      this.flashSheets.enemyDrone = this._makeFlashCanvas(coreMap.enemyDrone);
    }
    if (coreMap.hallBank) this.hallways.bank = coreMap.hallBank;
    if (coreMap.hallLobby) this.hallways.lobby = coreMap.hallLobby;
    if (coreMap.hallFloor1) this.hallways.floor1 = coreMap.hallFloor1;
    if (coreMap.hallFloor2) this.hallways.floor2 = coreMap.hallFloor2;
    if (coreMap.hallPenthouse) this.hallways.penthouse = coreMap.hallPenthouse;
    if (coreMap.hallTenement) this.hallways.tenement = coreMap.hallTenement;
    if (coreMap.hallHospital) this.hallways.hospital = coreMap.hallHospital;
    if (coreMap.hallIndustrial) this.hallways.industrial = coreMap.hallIndustrial;
    if (coreMap.hallCommercial) this.hallways.commercial = coreMap.hallCommercial;
    if (coreMap.pano0 || coreMap.pano1) this.panoStrips = [coreMap.pano0, coreMap.pano1, coreMap.pano2, coreMap.pano3].filter(Boolean);
    if (coreMap.fgCafeCar) this.fgVehicles.fg_cafe_car = coreMap.fgCafeCar;
    if (coreMap.fgClinicCar) this.fgVehicles.fg_clinic_car = coreMap.fgClinicCar;
    if (coreMap.portraitCockatoo) this.portraits.cockatoo = coreMap.portraitCockatoo;
    if (coreMap.portraitPetra) this.portraits.petra = coreMap.portraitPetra;
    if (coreMap.portraitSocrates) this.portraits.socrates = coreMap.portraitSocrates;
    if (coreMap.portraitBetto) this.portraits.betto = coreMap.portraitBetto;
  }

  themeReady(theme) {
    if (!this.coreReady) return false;
    return !theme || theme === "city" || !this.themePanos[theme] || this.themePanos[theme].filter(Boolean).length >= 5;
  }

  // Keep only this level's street and the next one's in memory.
  keepThemes(names) {
    for (const t of names) this.ensureThemePanorama(t);
    for (const t of Object.keys(this._themePanoPromises)) {
      if (names.includes(t)) continue;
      delete this._themePanoPromises[t];
      this.themePanos[t] = [];
    }
  }

  ensureThemePanorama(theme) {
    if (!theme || theme === "city" || !this.themePanos[theme]) return Promise.resolve([]);
    if (this._themePanoPromises[theme]) return this._themePanoPromises[theme];
    const prefixMap = { subway: "sub", docks: "dock", factory: "fact", skyfortress: "sky", park: "park", citadel: "citadel" };
    const pref = prefixMap[theme];
    if (!pref) return Promise.resolve([]);
    const loader = this._loadImgFn || ((src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    }));
    const slots = this.themePanos[theme];
    const p = Promise.all(
      [0, 1, 2, 3, 4].map((idx) =>
        loader(`assets/pano_${pref}_${idx}.jpg?v=579`, false).then((img) => {
          if (img) slots[idx] = img;
          return img;
        })
      )
    );
    this._themePanoPromises[theme] = p;
    return p;
  }

  async _loadSecondary(loadImg) {
    // Load EVERY interior room, hero 360° sheet, NPC, and item individually so each appears
    // the instant it arrives (never blocked behind one giant 50 MB Promise.all!)
    // Skips 20+ unused legacy ext_* / bg_strip_* PNGs to save ~25 MB on mobile connections.
    const loadTo = (src, assign) =>
      loadImg(src).then((img) => {
        if (img) assign(img);
        return img;
      });

    // Priority A: All 8 interior room backdrops + Armory foreground desk + hero 360° interior walk sheets
    const priorityA = [
      loadTo("assets/interior_repair.png?v=579", (img) => { this.interiorRepair = img; }),
      ...["supply", "clinic", "repair", "armory", "bazaar", "hideout"].map((r) => loadTo(`assets/jukebox/${r}.webp?v=579`, (img) => { this.jukeboxArt[r] = img; })),
      loadTo("assets/interior_supply.png?v=579", (img) => { this.interiorSupply = img; }),
      loadTo("assets/interior_bar.png?v=579", (img) => { this.interiorBar = img; }),
      loadTo("assets/interior_clinic.png?v=579", (img) => { this.interiorClinic = img; }),
      loadTo("assets/interior_armory.png?v=579", (img) => { this.interiorArmory = img; }),
      loadTo("assets/fg_armory_desk.png?v=579", (img) => { this.fgArmoryDesk = img; }),
      loadTo("assets/fg_bar_counter.png?v=579", (img) => { this.fgBarCounter = img; }),
      loadTo("assets/fg_repair_desk.png?v=579", (img) => { this.fgRepairDesk = img; }),
      loadTo("assets/fg_supply_desk.png?v=579", (img) => { this.fgSupplyDesk = img; }),
      loadTo("assets/fg_clinic_desk.png?v=579", (img) => { this.fgClinicDesk = img; }),
      loadTo("assets/fg_bazaar_desk.png?v=579", (img) => { this.fgBazaarDesk = img; }),
      loadTo("assets/fg_trader_desk.png?v=579", (img) => { this.fgTraderDesk = img; }),
      loadTo("assets/interior_techvault.webp?v=579", (img) => { this.interiorTechvault = img; }),
      loadTo("assets/interior_records.webp?v=579", (img) => { this.interiorRecords = img; }),
      loadTo("assets/interior_bazaar.png?v=579", (img) => { this.interiorBazaar = img; }),
      loadTo("assets/interior_hideout.png?v=579", (img) => { this.interiorHideout = img; }),
      loadTo("assets/interior_trader.png?v=579", (img) => { this.interiorTrader = img; }),
      loadTo("assets/hero_front_sheet.png?v=579", (img) => { this.sheets.heroFront = img; this.flashSheets.heroFront = this._makeFlashCanvas(img); }),
      loadTo("assets/hero_3q_sheet.png?v=579", (img) => { this.sheets.hero3q = img; this.flashSheets.hero3q = this._makeFlashCanvas(img); }),
      loadTo("assets/petra_front_sheet.png?v=579", (img) => { this.sheets.petraFront = img; this.flashSheets.petraFront = this._makeFlashCanvas(img); }),
      loadTo("assets/petra_3q_sheet.png?v=579", (img) => { this.sheets.petra3q = img; this.flashSheets.petra3q = this._makeFlashCanvas(img); }),
      loadTo("assets/socrates_front_sheet.png?v=579", (img) => { this.sheets.socratesFront = img; this.flashSheets.socratesFront = this._makeFlashCanvas(img); }),
      loadTo("assets/socrates_3q_sheet.png?v=579", (img) => { this.sheets.socrates3q = img; this.flashSheets.socrates3q = this._makeFlashCanvas(img); }),
      // Core NPC portraits needed inside shops & bars
      loadTo("assets/npc_badger.png?v=579", (img) => { this.npcs.badger = img; }),
      loadTo("assets/npc_bull.png?v=579", (img) => { this.npcs.bull = img; }),
      loadTo("assets/npc_robot.png?v=579", (img) => { this.npcs.robot = img; }),
      loadTo("assets/npc_hawk.png?v=579", (img) => { this.npcs.hawk = img; }),
      loadTo("assets/npc_cow.png?v=579", (img) => { this.npcs.cow = img; }),
      loadTo("assets/npc_mouse.png?v=579", (img) => { this.npcs.mouse = img; }),
      loadTo("assets/npc_dog.png?v=579", (img) => { this.npcs.dog = img; }),
      loadTo("assets/npc_lion.png?v=579", (img) => { this.npcs.lion = img; }),
      loadTo("assets/npc_tiger.png?v=579", (img) => { this.npcs.tiger = img; }),
      loadTo("assets/npc_bluebird.png?v=579", (img) => { this.npcs.bluebird = img; }),
      loadTo("assets/npc_turtle.png?v=579", (img) => { this.npcs.turtle = img; }),
      loadTo("assets/npc_fox.png?v=579", (img) => { this.npcs.fox = img; }),
      loadTo("assets/npc_crow.png?v=579", (img) => { this.npcs.crow = img; }),
      loadTo("assets/npc_raccoon.png?v=579", (img) => { this.npcs.raccoon = img; }),
      loadTo("assets/npc_sheep.png?v=579", (img) => { this.npcs.sheep = img; }),
      loadTo("assets/npc_owl.png?v=579", (img) => { this.npcs.owl = img; }),
      loadTo("assets/npc_walrus.png?v=579", (img) => { this.npcs.walrus = img; }),
      loadTo("assets/npc_armadillo.png?v=579", (img) => { this.npcs.armadillo = img; }),
      loadTo("assets/npc_andy.png?v=579", (img) => { this.npcs.andy = img; }),
      loadTo("assets/npc_harry.png?v=579", (img) => { this.npcs.harry = img; }),
      loadTo("assets/npc_milo.png?v=579", (img) => { this.npcs.milo = img; }),
      loadTo("assets/npc_flamingo.png?v=579", (img) => { this.npcs.flamingo = img; }),
      loadTo("assets/ext_factory.png?v=43", (img) => { this.exteriors.factory = img; }),
      // Bonus photorealistic 3D building interior rooms for Infested Buildings
      loadTo("assets/hall_roxy_lobby.webp?v=579", (img) => { this.hallways.roxyLobby = img; }),
      loadTo("assets/hall_roxy_theater.webp?v=579", (img) => { this.hallways.roxyTheater = img; }),
      loadTo("assets/hall_diner.jpg?v=579", (img) => { this.hallways.diner = img; }),
      loadTo("assets/hall_toystore.jpg?v=579", (img) => { this.hallways.toystore = img; }),
      loadTo("assets/hall_lounge.jpg?v=579", (img) => { this.hallways.lounge = img; }),
      loadTo("assets/hall_candystore.jpg?v=579", (img) => { this.hallways.candystore = img; })
    ];

    await Promise.all(priorityA);


    // Priority B: 360° NPC walk/act sheets, Mouse walk sheets, Bluebird acting poses, and 52 item icons
    const itemArtKeys = [
      "desk_fan", "duct_tape", "toaster", "typewriter",
      "coffee_pot", "wrench", "oil_can", "alarm_clock",
      "aluminum_can", "copper_spool", "spark_plug", "spray_paint",
      "lightbulb", "bowling_pin", "cram_tin", "canteen",
      "radio_tube", "clockwork_gear", "holotape", "circuit_board",
      "camera_lens", "walkie_talkie", "microscope", "battery_pack",
      "sonar_chip", "floppy_disk", "pocket_watch", "film_reel",
      "snow_globe", "sunglasses", "vinyl_record", "comic_book",
      "compass", "locket", "plasma_barrel", "brass_coil",
      "fusion_cell", "stimpak", "kevlar_plate", "armor_vest",
      "rifled_barrel", "rad_tonic", "shield_cell", "purifier",
      "water_vial", "medkit_pack", "super_battery", "scrap_crate",
      "cd_american_dream", "cd_love_and_anger", "cd_the_distance",
      "bomb_frag", "bomb_cryo", "bomb_emp", "bomb_napalm", "bomb_plasma", "bomb_glue",
      "bazooka", "flamethrower", "repulsor_core", "bobby_pins",
      "tube_amp", "old_guitar", "four_track", "old_synth", "stage_mic", "headphones", "boom_box", "fuzz_pedal"
    ];
    const npcWalkKeys = ["cow", "bull", "lion", "tiger", "hawk", "badger", "mouse", "bluebird", "walrus", "robot", "milo", "harry", "andy", "betto"];
    const npcActKeys = ["bull", "lion", "tiger", "hawk", "badger", "bluebird"];

    this.npcActing.bluebird = {};
    await Promise.all([
      loadTo("assets/mouse_front_sheet.png?v=579", (img) => { this.sheets.mouseFront = img; }),
      loadTo("assets/mouse_3q_sheet.png?v=579", (img) => { this.sheets.mouse3q = img; }),
      loadTo("assets/mouse_side_sheet.png?v=579", (img) => { this.sheets.mouseSide = img; }),
      loadTo("assets/mouse_back_sheet.png?v=579", (img) => { this.sheets.mouseBack = img; }),
      loadTo("assets/npc_bluebird_grumpy.png?v=579", (img) => { this.npcActing.bluebird.grumpy = img; }),
      loadTo("assets/npc_bluebird_talk.png?v=579", (img) => { this.npcActing.bluebird.talk = img; }),
      loadTo("assets/npc_bluebird_smug.png?v=579", (img) => { this.npcActing.bluebird.smug = img; }),
      ...npcWalkKeys.map((k) => loadTo(`assets/npc_${k}_walk.png?v=579`, (img) => { this.npcWalk[k] = img; })),
      ...npcActKeys.map((k) => loadTo(`assets/npc_${k}_act.png?v=579`, (img) => { this.npcAct[k] = img; })),
      ...itemArtKeys.map((k) => loadTo(`assets/items/${k}.png?v=52`, (img) => { this.items[k] = img; }))
    ]);
  }

  drawSpriteFrame(ctx, sheetName, frameName, footX, footY, opts = {}) {
    const sheet = this.sheets[sheetName];
    const frames = SHEET_MAPS[sheetName];
    if (!sheet || !frames || !sheet.complete || sheet.naturalWidth === 0) return false;
    const f = frames[frameName] || frames.idle;
    const {
      facing = 1,
      scale = 0.42,
      scaleX = 1,
      scaleY = 1,
      rotation = 0,
      alpha = 1,
      flash = false,
      tintAlpha = 0,
      bare = false  // true = no red eyes (somebody you woke up)
    } = opts;

    ctx.save();
    ctx.translate(footX, footY);
    if (rotation) ctx.rotate(rotation);
    ctx.scale(facing * scale * scaleX, scale * scaleY);
    ctx.globalAlpha = alpha;

    const dx = -f.anchorX;
    const dy = -f.anchorY;

    const flashCanvas = flash || tintAlpha > 0 ? this.flashSheets[sheetName] : null;
    const source = flash && flashCanvas ? flashCanvas : sheet;
    const q = source.q || 1; if (q > 1) ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, f.x * q, f.y * q, f.w * q, f.h * q, dx, dy, f.w, f.h);
    if (this.talk > 0 && !flash) { ctx.save(); ctx.translate(dx, dy); flapSheet(ctx, sheetName, sheet, f, frames[frameName] ? frameName : "idle", this.talk); ctx.restore(); }

    if (tintAlpha > 0 && flashCanvas) {
      ctx.globalAlpha = alpha * tintAlpha;
      ctx.drawImage(flashCanvas, f.x, f.y, f.w, f.h, dx, dy, f.w, f.h);
      ctx.globalAlpha = alpha;
    }
    if (!bare) drawEyes(ctx, sheetName, f, dx, dy);

    ctx.restore();
    return true;
  }

  // Crisp 100% opaque frame selection (NEVER draw two semi-transparent walk frames over the street background, which causes see-through characters & ghost legs!)
  drawSpriteFrameBlended(ctx, sheetName, frameA, frameB, blendT, footX, footY, opts = {}) {
    const t = Math.max(0, Math.min(1, Number(blendT) || 0));
    const chosen = (!frameB || frameA === frameB || t < 0.5) ? frameA : frameB;
    return this.drawSpriteFrame(ctx, sheetName, chosen, footX, footY, opts);
  }

  drawHeroFrame(ctx, frameName, footX, footY, opts = {}) {
    return this.drawSpriteFrame(ctx, "hero", frameName, footX, footY, opts);
  }
}
