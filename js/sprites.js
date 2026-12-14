// Pixel-perfect sprite frame definitions measured directly from transparent RGBA sheets
import { createCinematicFields } from "./backgrounds.js?v=65";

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
  idle: { x: 480, y: 0, w: 240, h: 340, anchorX: 120, anchorY: 328 }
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

export const HENCH_FRAMES = {
  run0: { x: 0,   y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run1: { x: 256, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run2: { x: 512, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  run3: { x: 768, y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk0: { x: 0,   y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk1: { x: 256, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk2: { x: 512, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  atk3: { x: 768, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  idle: { x: 0,   y: 0,   w: 256, h: 256, anchorX: 128, anchorY: 244 },
  jumpRise: { x: 256, y: 0, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  jumpTuck: { x: 768, y: 0, w: 256, h: 256, anchorX: 128, anchorY: 244 },
  punch: { x: 512, y: 256, w: 256, h: 256, anchorX: 128, anchorY: 244 }
};

const SHEET_MAPS = {
  hero: HERO_FRAMES,
  heroBack: WALK6_FRAMES,
  heroFront: WALK6_FRAMES,
  heroSide: WALK6_FRAMES,
  hero3q: WALK6_FRAMES,
  petra: PETRA_FRAMES,
  petraBack: WALK6_FRAMES,
  petraFront: WALK6_FRAMES,
  petraSide: WALK6_FRAMES,
  petra3q: WALK6_FRAMES,
  socrates: SOCRATES_FRAMES,
  socratesBack: WALK5_FRAMES,
  socratesFront: WALK5_FRAMES,
  socratesSide: WALK5_FRAMES,
  socrates3q: WALK5_FRAMES,
  socratesStop: WALK5_FRAMES,
  socratesStance: WALK5_FRAMES,
  socratesPunch: SOCRATES_PUNCH_FRAMES,
  socratesRocket: SOCRATES_ROCKET_FRAMES,
  mouseFront: WALK4_FRAMES,
  mouse3q: WALK4_FRAMES,
  mouseSide: WALK4_FRAMES,
  mouseBack: WALK4_FRAMES,
  rat: RAT_FRAMES,
  cat: CAT_FRAMES,
  panther: PANTHER_FRAMES,
  spider: SPIDER_FRAMES,
  henchBrute: HENCH_FRAMES,
  henchFerret: HENCH_FRAMES,
  henchSaboteur: HENCH_FRAMES,
  henchScout: HENCH_FRAMES
};

export const RUN_CYCLE = ["run0", "run1", "run2", "run3"];

export class AssetStore {
  constructor() {
    this.sheets = {
      hero: null, heroBack: null, heroFront: null, heroSide: null, hero3q: null,
      petra: null, petraBack: null, petraFront: null, petraSide: null, petra3q: null,
      socrates: null, socratesBack: null, socratesFront: null, socratesSide: null, socrates3q: null,
      socratesStop: null, socratesStance: null, socratesPunch: null, socratesRocket: null,
      mouseFront: null, mouse3q: null, mouseSide: null, mouseBack: null,
      rat: null, cat: null, panther: null, spider: null,
      henchBrute: null, henchFerret: null, henchSaboteur: null, henchScout: null
    };
    this.flashSheets = {
      hero: null, heroBack: null, heroFront: null, heroSide: null, hero3q: null,
      petra: null, petraBack: null, petraFront: null, petraSide: null, petra3q: null,
      socrates: null, socratesBack: null, socratesFront: null, socratesSide: null, socrates3q: null,
      socratesStop: null, socratesStance: null, socratesPunch: null, socratesRocket: null,
      mouseFront: null, mouse3q: null, mouseSide: null, mouseBack: null,
      rat: null, cat: null, panther: null, spider: null,
      henchBrute: null, henchFerret: null, henchSaboteur: null, henchScout: null
    };
    this.heroSheet = null;
    this.heroCrouch = null;
    this.bgCity = null;
    this.bgStrips = [];
    this.cinematicFields = [];
    this.interiorHideout = null;
    this.interiorTrader = null;
    this.interiorSupply = null;
    this.interiorBar = null;
    this.interiorClinic = null;
    this.interiorRepair = null;
    this.interiorArmory = null;
    this.fgArmoryDesk = null;
    this.interiorBazaar = null;
    this.exteriors = {};
    this.panoStrips = [];
    this.fgVehicles = {};
    this.items = {};
    this.npcs = {};
    this.npcWalk = {};
    this.npcAct = {};
    this.npcActing = {};
    this.ready = false;
  }

  _makeFlashCanvas(img) {
    if (!img || !img.width || !img.height) return null;
    try {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d");
      if (!g) return null;
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#fff4d6";
      g.fillRect(0, 0, c.width, c.height);
      return c;
    } catch {
      return null;
    }
  }

  async load(onProgress = null) {
    const loadImg = (src, track = false) =>
      new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          if (track) {
            coreLoaded++;
            if (onProgress) onProgress(coreLoaded, coreTotal);
          }
          resolve(val);
        };
        const img = new Image();
        const timer = setTimeout(() => done(null), 15000);
        img.onload = () => {
          clearTimeout(timer);
          done(img);
        };
        img.onerror = () => {
          clearTimeout(timer);
          done(null);
        };
        img.src = src;
      });

    // STAGE 1: Fast essential boot (heroes, villains, street panoramas, foreground cars)
    // Lets mobile & desktop players jump straight into gameplay without waiting on 100+ interior/shop icons!
    const coreSpecs = [
      ["hero", "assets/hero_sheet.png"],
      ["heroCrouch", "assets/hero_crouch.png?v=55"],
      ["heroBack", "assets/hero_back_sheet.png?v=25"],
      ["petra", "assets/petra_sheet.png"],
      ["petraBack", "assets/petra_back_sheet.png?v=25"],
      ["socrates", "assets/socrates_portrait.png?v=28"],
      ["socratesBack", "assets/socrates_back_sheet.png?v=35"],
      ["socratesSide", "assets/socrates_side_sheet.png?v=35"],
      ["socratesStop", "assets/socrates_stop_sheet.png?v=41"],
      ["socratesStance", "assets/socrates_stance_sheet.png?v=41"],
      ["socratesPunch", "assets/socrates_punch_sheet.png?v=41"],
      ["socratesRocket", "assets/socrates_rocket_sheet.png?v=41"],
      ["rat", "assets/rat_sheet.png"],
      ["cat", "assets/cat_sheet.png"],
      ["panther", "assets/panther_sheet.png"],
      ["spider", "assets/spider_sheet.png"],
      ["henchBrute", "assets/hench_brute_sheet.png?v=60"],
      ["henchFerret", "assets/hench_ferret_sheet.png?v=60"],
      ["henchSaboteur", "assets/hench_saboteur_sheet.png?v=60"],
      ["henchScout", "assets/hench_scout_sheet.png?v=60"],
      ["pano0", "assets/pano_0.jpg?v=58"],
      ["pano1", "assets/pano_1.jpg?v=58"],
      ["pano2", "assets/pano_2.jpg?v=58"],
      ["pano3", "assets/pano_3.jpg?v=58"],
      ["fgCafeCar", "assets/fg/fg_cafe_car.png?v=58"],
      ["fgClinicCar", "assets/fg/fg_clinic_car.png?v=58"]
    ];

    let coreLoaded = 0;
    const coreTotal = coreSpecs.length;
    if (onProgress) onProgress(0, coreTotal);

    const coreResults = await Promise.all(coreSpecs.map(([, src]) => loadImg(src, true)));
    const coreMap = {};
    coreSpecs.forEach(([key], idx) => {
      coreMap[key] = coreResults[idx];
    });

    const coreSheetKeys = [
      "hero", "heroBack", "petra", "petraBack",
      "socrates", "socratesBack", "socratesSide", "socratesStop",
      "socratesStance", "socratesPunch", "socratesRocket",
      "rat", "cat", "panther", "spider",
      "henchBrute", "henchFerret", "henchSaboteur", "henchScout"
    ];
    for (const k of coreSheetKeys) {
      this.sheets[k] = coreMap[k];
      this.flashSheets[k] = this._makeFlashCanvas(coreMap[k]);
    }
    this.heroSheet = coreMap.hero;
    this.heroCrouch = coreMap.heroCrouch;
    this.flashSheets.heroCrouch = this._makeFlashCanvas(coreMap.heroCrouch);
    this.panoStrips = [coreMap.pano0, coreMap.pano1, coreMap.pano2, coreMap.pano3].filter(Boolean);
    if (coreMap.fgCafeCar) this.fgVehicles.fg_cafe_car = coreMap.fgCafeCar;
    if (coreMap.fgClinicCar) this.fgVehicles.fg_clinic_car = coreMap.fgClinicCar;
    this.ready = true;

    // STAGE 2: Stream interiors, NPCs, item icons & secondary walk sheets in the background!
    this._secondaryPromise = this._loadSecondary(loadImg);
  }

  async _loadSecondary(loadImg) {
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
      "bomb_frag", "bomb_cryo", "bomb_emp", "bomb_napalm"
    ];
    const npcWalkKeys = ["cow", "bull", "lion", "tiger", "hawk", "badger", "mouse"];
    const npcActKeys = ["bull", "lion", "tiger", "hawk", "badger"];
    const extraFgKeys = [
      "fg_radio_car", "fg_supply_truck", "fg_post_van",
      "fg_police_car", "fg_fire_truck", "fg_warehouse_van"
    ];

    const [
      heroFront, heroSide, hero3q,
      petraFront, petraSide, petra3q,
      socratesFront, socrates3q,
      mouseFront, mouse3q, mouseSide, mouseBack,
      bg, s1, s2, s3, s4,
      hideout, trader, supply, bar, clinic, repair, armory, bazaar, fgArmoryDesk,
      npcDog, npcTurtle, npcFox, npcCrow, npcRaccoon, npcSheep, npcRobot,
      npcHawk, npcCow, npcBadger, npcTiger, npcMouse, npcLion, npcBull, npcBluebird,
      bbGrumpy, bbTalk, bbSmug,
      extRadio, extRepair, extSupply, extSupermarket, extBurgers, extHospital,
      extStadium, extSchool, extCemetery, extTech, extCinema, extFactory,
      extWarehouse, extCoffee, extRetirement,
      itemImgs, walkImgs, actImgs, extraFgImgs
    ] = await Promise.all([
      loadImg("assets/hero_front_sheet.png?v=25"),
      loadImg("assets/hero_side_sheet.png?v=25"),
      loadImg("assets/hero_3q_sheet.png?v=25"),
      loadImg("assets/petra_front_sheet.png?v=25"),
      loadImg("assets/petra_side_sheet.png?v=25"),
      loadImg("assets/petra_3q_sheet.png?v=25"),
      loadImg("assets/socrates_front_sheet.png?v=35"),
      loadImg("assets/socrates_3q_sheet.png?v=35"),
      loadImg("assets/mouse_front_sheet.png?v=41"),
      loadImg("assets/mouse_3q_sheet.png?v=41"),
      loadImg("assets/mouse_side_sheet.png?v=41"),
      loadImg("assets/mouse_back_sheet.png?v=41"),
      loadImg("assets/bg_city_ruins.png"),
      loadImg("assets/bg_strip_1.png"),
      loadImg("assets/bg_strip_2.png"),
      loadImg("assets/bg_strip_3.png"),
      loadImg("assets/bg_strip_4.png"),
      loadImg("assets/interior_hideout.png"),
      loadImg("assets/interior_trader.png?v=42"),
      loadImg("assets/interior_supply.png?v=42"),
      loadImg("assets/interior_bar.png?v=42"),
      loadImg("assets/interior_clinic.png?v=42"),
      loadImg("assets/interior_repair.png?v=42"),
      loadImg("assets/interior_armory.png?v=42"),
      loadImg("assets/interior_bazaar.png?v=42"),
      loadImg("assets/fg_armory_desk.png?v=65"),
      loadImg("assets/npc_dog.png?v=22"),
      loadImg("assets/npc_turtle.png?v=22"),
      loadImg("assets/npc_fox.png?v=22"),
      loadImg("assets/npc_crow.png?v=22"),
      loadImg("assets/npc_raccoon.png?v=22"),
      loadImg("assets/npc_sheep.png?v=22"),
      loadImg("assets/npc_robot.png?v=36"),
      loadImg("assets/npc_hawk.png?v=41"),
      loadImg("assets/npc_cow.png?v=41"),
      loadImg("assets/npc_badger.png?v=41"),
      loadImg("assets/npc_tiger.png?v=41"),
      loadImg("assets/npc_mouse.png?v=41"),
      loadImg("assets/npc_lion.png?v=41"),
      loadImg("assets/npc_bull.png?v=41"),
      loadImg("assets/npc_bluebird.png?v=41"),
      loadImg("assets/npc_bluebird_grumpy.png?v=41"),
      loadImg("assets/npc_bluebird_talk.png?v=41"),
      loadImg("assets/npc_bluebird_smug.png?v=41"),
      loadImg("assets/ext_radio.png?v=43"),
      loadImg("assets/ext_repair.png?v=49"),
      loadImg("assets/ext_supply.png?v=49"),
      loadImg("assets/ext_supermarket.png?v=43"),
      loadImg("assets/ext_burgers.png?v=43"),
      loadImg("assets/ext_hospital.png?v=43"),
      loadImg("assets/ext_stadium.png?v=43"),
      loadImg("assets/ext_school.png?v=43"),
      loadImg("assets/ext_cemetery.png?v=43"),
      loadImg("assets/ext_tech.png?v=43"),
      loadImg("assets/ext_cinema.png?v=43"),
      loadImg("assets/ext_factory.png?v=43"),
      loadImg("assets/ext_warehouse.png?v=49"),
      loadImg("assets/ext_coffee.png?v=49"),
      loadImg("assets/ext_retirement.png?v=44"),
      Promise.all(itemArtKeys.map((k) => loadImg(`assets/items/${k}.png?v=52`))),
      Promise.all(npcWalkKeys.map((k) => loadImg(`assets/npc_${k}_walk.png?v=63`))),
      Promise.all(npcActKeys.map((k) => loadImg(`assets/npc_${k}_act.png?v=63`))),
      Promise.all(extraFgKeys.map((k) => loadImg(`assets/fg/${k}.png?v=58`)))
    ]);

    const extraSheets = {
      heroFront, heroSide, hero3q,
      petraFront, petraSide, petra3q,
      socratesFront, socrates3q,
      mouseFront, mouse3q, mouseSide, mouseBack
    };
    for (const [k, img] of Object.entries(extraSheets)) {
      this.sheets[k] = img;
      this.flashSheets[k] = this._makeFlashCanvas(img);
    }

    this.bgCity = bg;
    this.bgStrips = [s1, s2, s3, s4].filter(Boolean);
    this.interiorHideout = hideout;
    this.interiorTrader = trader;
    this.interiorSupply = supply;
    this.interiorBar = bar;
    this.interiorClinic = clinic;
    this.interiorRepair = repair;
    this.interiorArmory = armory;
    this.interiorBazaar = bazaar;
    this.fgArmoryDesk = fgArmoryDesk;
    this.exteriors = {
      radio: extRadio, repair: extRepair, supply: extSupply,
      supermarket: extSupermarket, burgers: extBurgers, hospital: extHospital,
      stadium: extStadium, school: extSchool, cemetery: extCemetery,
      tech: extTech, cinema: extCinema, factory: extFactory,
      warehouse: extWarehouse, coffee: extCoffee, retirement: extRetirement
    };
    this.npcs = {
      dog: npcDog, turtle: npcTurtle, fox: npcFox, crow: npcCrow,
      raccoon: npcRaccoon, sheep: npcSheep, robot: npcRobot,
      hawk: npcHawk, cow: npcCow, badger: npcBadger, tiger: npcTiger,
      mouse: npcMouse, lion: npcLion, bull: npcBull, bluebird: npcBluebird
    };
    this.npcActing = {
      bluebird: { grumpy: bbGrumpy, talk: bbTalk, smug: bbSmug }
    };
    this.cinematicFields = createCinematicFields(hideout);

    itemArtKeys.forEach((k, i) => {
      if (itemImgs[i]) this.items[k] = itemImgs[i];
    });
    npcWalkKeys.forEach((k, i) => {
      if (walkImgs[i]) this.npcWalk[k] = walkImgs[i];
    });
    npcActKeys.forEach((k, i) => {
      if (actImgs[i]) this.npcAct[k] = actImgs[i];
    });
    extraFgKeys.forEach((k, i) => {
      if (extraFgImgs[i]) this.fgVehicles[k] = extraFgImgs[i];
    });
  }

  drawSpriteFrame(ctx, sheetName, frameName, footX, footY, opts = {}) {
    const sheet = this.sheets[sheetName];
    const frames = SHEET_MAPS[sheetName];
    if (!sheet || !frames) return false;
    const f = frames[frameName] || frames.idle;
    const flashCanvas = this.flashSheets[sheetName];

    const {
      facing = 1,
      scale = 0.42,
      scaleX = 1,
      scaleY = 1,
      rotation = 0,
      alpha = 1,
      flash = false,
      tintAlpha = 0
    } = opts;

    ctx.save();
    ctx.translate(footX, footY);
    if (rotation) ctx.rotate(rotation);
    ctx.scale(facing * scale * scaleX, scale * scaleY);
    ctx.globalAlpha = alpha;

    const dx = -f.anchorX;
    const dy = -f.anchorY;

    const source = flash && flashCanvas ? flashCanvas : sheet;
    ctx.drawImage(source, f.x, f.y, f.w, f.h, dx, dy, f.w, f.h);

    if (tintAlpha > 0 && flashCanvas) {
      ctx.globalAlpha = alpha * tintAlpha;
      ctx.drawImage(flashCanvas, f.x, f.y, f.w, f.h, dx, dy, f.w, f.h);
    }

    ctx.restore();
    return true;
  }

  drawHeroFrame(ctx, frameName, footX, footY, opts = {}) {
    return this.drawSpriteFrame(ctx, "hero", frameName, footX, footY, opts);
  }
}
