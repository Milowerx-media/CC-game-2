import { TUNE } from "./feel.js?v=563";
// Feather-Phone Wasteland Economy: Water Vials (💧), 40 Distinct Scavengeable Items,
// Tailor-Made Merchant Inventories, and Ellay City Warp-Beacon Progress!

export const RARITY_COLORS = {
  common: "#8ed8f8",
  uncommon: "#4ce88a",
  rare: "#ffb84d",
  epic: "#d580ff"
};

export const CATEGORY_COLORS = {
  junk: "#f0a850",
  tech: "#47d7ff",
  relic: "#d580ff",
  weapons: "#ff6b57",
  aid: "#53eb8e",
  armor: "#5fa8ff"
};

// 40 UNIQUE RANDOM SCAVENGEABLE ITEMS you can pick up on the streets, smash from crates,
// loot from defeated Syndicate thugs, and sell to ALL merchants in Ellay for Water Vials!
export const SCAVENGE_LOOT_TABLE = [
  // === JUNK & WASTELAND SCRAP (14 items) ===
  {
    id: "desk_fan", name: "PRE-WAR DESK FAN", category: "junk", rarity: "common",
    art: "desk_fan", colors: ["#3ec6c6", "#d9a04a", "#1f3a42"],
    sellValue: 14, weight: 3.0,
    desc: "Turquoise steel desk fan prized for its intact copper motor coils and brass gears."
  },
  {
    id: "duct_tape", name: "MILITARY DUCT TAPE", category: "junk", rarity: "common",
    art: "duct_tape", colors: ["#95a5b8", "#3e4b59", "#ffae36"],
    sellValue: 11, weight: 0.5,
    desc: "Heavy-duty silver adhesive roll. Every mechanic in Ellay pays clean Water Vials for it."
  },
  {
    id: "toaster", name: "CHROME 2-SLICE TOASTER", category: "junk", rarity: "common",
    art: "toaster", colors: ["#d8e4f0", "#ff6b3d", "#586878"],
    sellValue: 12, weight: 2.6,
    desc: "Retro diner toaster with nichrome heating coils still glowing inside."
  },
  {
    id: "typewriter", name: "BRASS TYPEWRITER", category: "junk", rarity: "uncommon",
    art: "typewriter", colors: ["#2b323c", "#f2c14e", "#eef4fa"],
    sellValue: 18, weight: 4.5,
    desc: "Heavy pre-war reporter's typewriter packed with precision springs and brass strikers."
  },
  {
    id: "coffee_pot", name: "DINER COFFEE CARAFE", category: "junk", rarity: "common",
    art: "coffee_pot", colors: ["#8be4ff", "#6e3d1e", "#d64538"],
    sellValue: 9, weight: 1.4,
    desc: "Tempered glass carafe from Sunset Boulevard. Useful for boiling and distilling water."
  },
  {
    id: "wrench", name: "HEAVY PIPE WRENCH", category: "junk", rarity: "common",
    art: "wrench", colors: ["#e04b36", "#a8b8c8", "#3d4652"],
    sellValue: 13, weight: 2.2,
    desc: "Forged red cast-iron plumbing wrench. Indispensable for fixing Ellay's water mains."
  },
  {
    id: "oil_can", name: "RED INDUSTRIAL OIL CAN", category: "junk", rarity: "common",
    art: "oil_can", colors: ["#e84133", "#f4c542", "#52201c"],
    sellValue: 10, weight: 1.1,
    desc: "Long-spout crimson lubricant can still half full of synthetic machine oil."
  },
  {
    id: "alarm_clock", name: "TWIN-BELL ALARM CLOCK", category: "junk", rarity: "uncommon",
    art: "alarm_clock", colors: ["#ff6b57", "#ffd166", "#f4f7fb"],
    sellValue: 14, weight: 0.9,
    desc: "Classic wind-up clock with intact escapement gears and luminous green hands."
  },
  {
    id: "aluminum_can", name: "AIRCRAFT CANISTER", category: "junk", rarity: "common",
    art: "aluminum_can", colors: ["#b6c9db", "#38bdf8", "#4b5c6e"],
    sellValue: 8, weight: 0.7,
    desc: "Lightweight aerospace-grade aluminum cylinder salvaged from downtown rubble."
  },
  {
    id: "copper_spool", name: "COPPER WIRING SPOOL", category: "junk", rarity: "uncommon",
    art: "copper_spool", colors: ["#e87b35", "#ffd08a", "#5c341d"],
    sellValue: 15, weight: 1.6,
    desc: "Clean braided copper wire coiled around a wooden reel. Traders snap these up fast."
  },
  {
    id: "spark_plug", name: "V8 PLATINUM SPARK PLUG", category: "junk", rarity: "common",
    art: "spark_plug", colors: ["#eef5fc", "#38d9ff", "#7b8a99"],
    sellValue: 12, weight: 0.4,
    desc: "Ceramic-insulated ignition plug pulled from a wrecked Ellay cruiser."
  },
  {
    id: "spray_paint", name: "NEON GRAFFITI CAN", category: "junk", rarity: "common",
    art: "spray_paint", colors: ["#ff4da6", "#38e8ff", "#2a2d36"],
    sellValue: 9, weight: 0.6,
    desc: "Pressurized hot-pink aerosol can used by Freedom Fighters to mark safe-house alleys."
  },
  {
    id: "lightbulb", name: "EDISON FILAMENT BULB", category: "junk", rarity: "common",
    art: "lightbulb", colors: ["#ffe680", "#ffae36", "#8c7a5b"],
    sellValue: 11, weight: 0.2,
    desc: "Miraculously unbroken warm-amber glass bulb prized by underground shelter electricians."
  },
  {
    id: "bowling_pin", name: "RETRO BOWLING PIN", category: "junk", rarity: "common",
    art: "bowling_pin", colors: ["#f7f2e8", "#e83b3b", "#2a6bd6"],
    sellValue: 10, weight: 1.8,
    desc: "Hardwood maple pin from Ellay Lanes with classic red-and-blue neck stripes."
  },
  {
    id: "bobby_pin", name: "STEEL BOBBY PIN", category: "junk", rarity: "common",
    art: "bobby_pins", colors: ["#d8e4f0", "#ffd166", "#3d4652"],
    sellValue: 3, weight: 0.05,
    desc: "Essential lockpicking hairpin! Required to crack Syndicate Safes — handle with care or it can snap!"
  },

  // === TECH & ELECTRONICS (10 items) ===
  {
    id: "radio_tube", name: "VACUUM RADIO TUBE", category: "tech", rarity: "uncommon",
    art: "radio_tube", colors: ["#ff9f2e", "#5ceeff", "#5e6a78"],
    sellValue: 20, weight: 0.4,
    desc: "Glowing glass triode amplifier tube sought by Radio Free Ellay engineers."
  },
  {
    id: "clockwork_gear", name: "SYNDICATE SERVO COG", category: "tech", rarity: "uncommon",
    art: "clockwork_gear", colors: ["#f5b942", "#c46d25", "#38e8ff"],
    sellValue: 22, weight: 1.3,
    desc: "Precision interlocking brass servo recovered from Caliban's spider-drones."
  },
  {
    id: "holotape", name: "ELLAY ARCHIVE HOLOTAPE", category: "tech", rarity: "uncommon",
    art: "holotape", colors: ["#38e8ff", "#ffae36", "#1d3240"],
    sellValue: 17, weight: 0.2,
    desc: "Pre-war optical data cassette labeled 'ELLAY METRO WATER GRID SCHEMATICS'."
  },
  {
    id: "circuit_board", name: "GOLD MILITARY PCB", category: "tech", rarity: "rare",
    art: "circuit_board", colors: ["#2bd67b", "#ffd166", "#14422a"],
    sellValue: 26, weight: 0.5,
    desc: "Hardened Feather-Corps logic board plated with real gold conductive traces."
  },
  {
    id: "camera_lens", name: "VINTAGE 35MM CAMERA", category: "tech", rarity: "rare",
    art: "camera_lens", colors: ["#343d48", "#47d7ff", "#c77dff"],
    sellValue: 24, weight: 1.1,
    desc: "Classic rangefinder camera with crystal-clear multi-coated optical glass."
  },
  {
    id: "walkie_talkie", name: "TACTICAL WALKIE-TALKIE", category: "tech", rarity: "uncommon",
    art: "walkie_talkie", colors: ["#4e6b48", "#ffae36", "#232e21"],
    sellValue: 19, weight: 0.9,
    desc: "Rugged two-way field radio with extendable whip antenna and intact battery."
  },
  {
    id: "microscope", name: "LAB BRASS MICROSCOPE", category: "tech", rarity: "rare",
    art: "microscope", colors: ["#e8b84b", "#38e8ff", "#2c3440"],
    sellValue: 29, weight: 2.8,
    desc: "Hospital water-testing microscope. Clinic merchants pay top Water Vials for it."
  },
  {
    id: "battery_pack", name: "HIGH-VOLT CAR BATTERY", category: "tech", rarity: "uncommon",
    art: "battery_pack", colors: ["#2b3440", "#ff5c4d", "#ffd166"],
    sellValue: 21, weight: 3.6,
    desc: "Heavy-duty 12V lead-acid power block still holding a strong charge."
  },
  {
    id: "sonar_chip", name: "HARBOR SONAR MODULE", category: "tech", rarity: "rare",
    art: "sonar_chip", colors: ["#38e8ff", "#4ce88a", "#173047"],
    sellValue: 27, weight: 0.6,
    desc: "Waterproof acoustic sensor salvaged from Scrap Harbor's ruined piers."
  },
  {
    id: "floppy_disk", name: "ENCRYPTED DATA DISK", category: "tech", rarity: "common",
    art: "floppy_disk", colors: ["#4d8cff", "#eef5fc", "#23395d"],
    sellValue: 16, weight: 0.2,
    desc: "Bright cobalt 3.5-inch disk stamped 'TOP SECRET — CALIBAN PAYROLL'."
  },

  // === ELLAY RELICS & COLLECTIBLES (8 items) ===
  {
    id: "pocket_watch", name: "GOLD POCKET WATCH", category: "relic", rarity: "rare",
    art: "pocket_watch", colors: ["#ffd166", "#d9822b", "#fff5d6"],
    sellValue: 34, weight: 0.3,
    desc: "Ticking 18-karat timepiece engraved with the pre-war crest of Ellay City Hall."
  },
  {
    id: "hollywood_reel", name: "ELLAY CINEMA FILM REEL", category: "relic", rarity: "rare",
    art: "film_reel", colors: ["#c9d6e3", "#ff6b57", "#ffd166"],
    sellValue: 30, weight: 1.5,
    desc: "Rare 35mm movie reel from Ellay's Grand Cinema. Collectors pay huge Water Vials!"
  },
  {
    id: "snow_globe", name: "ELLAY PALM SNOW GLOBE", category: "relic", rarity: "epic",
    art: "snow_globe", colors: ["#5ceeff", "#4ce88a", "#ffae36"],
    sellValue: 44, weight: 0.8,
    desc: "Mint-condition souvenir dome featuring tiny golden palm trees and the Ellay sign!"
  },
  {
    id: "sunglasses", name: "AVIATOR MIRROR SHADES", category: "relic", rarity: "uncommon",
    art: "sunglasses", colors: ["#ff7b3a", "#ff4da6", "#ffd166"],
    sellValue: 22, weight: 0.2,
    desc: "Sunset-gradient chrome aviators. Pure pre-war West Coast style."
  },
  {
    id: "vinyl_record", name: "SUNSET JAZZ VINYL LP", category: "relic", rarity: "uncommon",
    art: "vinyl_record", colors: ["#242830", "#ff6b57", "#ffd166"],
    sellValue: 24, weight: 0.5,
    desc: "Scratch-free 12-inch jazz record. Grizzly loves spinning these at The Rusty Tap."
  },
  {
    id: "comic_book", name: "CAPTAIN TALON #1 COMIC", category: "relic", rarity: "epic",
    art: "comic_book", colors: ["#ff4d4d", "#ffd166", "#38bdf8"],
    sellValue: 40, weight: 0.2,
    desc: "Bagged-and-boarded first issue in vivid four-color ink! Ultra-rare Ellay treasure."
  },
  {
    id: "brass_compass", name: "ANTIQUE BRASS COMPASS", category: "relic", rarity: "rare",
    art: "compass", colors: ["#f5b942", "#e84133", "#eef6ff"],
    sellValue: 27, weight: 0.4,
    desc: "Precision surveyor's compass with glowing cardinal needle pointing straight north."
  },
  {
    id: "silver_locket", name: "ENGRAVED SILVER LOCKET", category: "relic", rarity: "rare",
    art: "locket", colors: ["#dbe8f5", "#ff6699", "#7b8fa6"],
    sellValue: 32, weight: 0.2,
    desc: "Heart-shaped sterling heirloom inlaid with a tiny ruby gemstone."
  },

  { // Milo gives you this one himself, once he likes you. It is never found anywhere.
    id: "milos_cd", name: "MILO'S OWN MILE ZERO CD", category: "relic", rarity: "legendary", cd: true, gift: true,
    art: "cd_american_dream", colors: ["#c4564a", "#7fd6b4", "#1d2f57"],
    sellValue: 1000, weight: 0.1,
    desc: "His second copy. The one nobody touches. Worth 1,000 water, if you could ever part with it."
  },

  { // Harry's gift, once you are friends. Never found anywhere.
    id: "harrys_cd", name: "HARRY'S MILE ZERO CD", category: "relic", rarity: "legendary", cd: true, gift: true,
    art: "cd_the_distance", colors: ["#ffb45c", "#7fd6b4", "#1d2f57"],
    sellValue: 1000, weight: 0.1,
    desc: "Best thing in the shop, says Harry, and he owns nine accordions. Worth 1,000 water, if you could ever part with it."
  },
  // Harry's collectibles. Filed under tech so the count of 8 relics for the Phoenix Cannon stays 8.
  {
    id: "four_track", name: "FOUR-TRACK TAPE MACHINE", category: "tech", rarity: "rare",
    art: "four_track", colors: ["#ffb45c", "#7eefff", "#3a2718"],
    sellValue: 62, weight: 3.5,
    desc: "Four tracks is plenty, says Harry."
  },
  {
    id: "old_synth", name: "ANALOG SYNTHESIZER", category: "tech", rarity: "rare",
    art: "old_synth", colors: ["#ffb45c", "#7eefff", "#3a2718"],
    sellValue: 78, weight: 5,
    desc: "Goes out of tune when it rains."
  },

  // === MILE ZERO CDS: the most valuable things in Ellay. `cd: true` keeps them out of ordinary loot rolls and SELL ALL. ===
  {
    id: "cd_american_dream", name: "MILE ZERO: MY AMERICAN DREAM", category: "relic", rarity: "legendary", cd: true,
    art: "cd_american_dream", colors: ["#c4564a", "#7fd6b4", "#1d2f57"],
    sellValue: 150, weight: 0.1,
    desc: "A real Mile Zero CD, still in its case. Unlocks the whole album on every jukebox."
  },
  {
    id: "cd_love_and_anger", name: "MILE ZERO: LOVE AND ANGER", category: "relic", rarity: "legendary", cd: true,
    art: "cd_love_and_anger", colors: ["#d3202c", "#dfe4e8", "#2a2d31"],
    sellValue: 150, weight: 0.1,
    desc: "A mint Mile Zero CD. Unlocks the whole album on every jukebox."
  },
  {
    id: "cd_the_distance", name: "MILE ZERO: THE DISTANCE", category: "relic", rarity: "legendary", cd: true,
    art: "cd_the_distance", colors: ["#ff7a2e", "#ffd23c", "#3c4a22"],
    sellValue: 150, weight: 0.1,
    desc: "A sun-faded Mile Zero CD that still plays. Unlocks the whole album on every jukebox."
  },

  // === SALVAGED WEAPON MODS (3 items — sell for high Water Vials OR install!) ===
  {
    id: "plasma_barrel", name: "SALVAGED PLASMA BARREL", category: "weapons", rarity: "rare",
    art: "plasma_barrel", colors: ["#38e8ff", "#4ce88a", "#3a4654"],
    sellValue: 36, weight: 2.4, useType: "rapid", useLabel: "OVERCLOCK GUN (22s)",
    desc: "High-grade plasma rifle barrel. Sell for 36 Vials OR bolt on for 22s Triple Blaster!"
  },
  {
    id: "brass_coil", name: "HEAVY BRASS CANNON COIL", category: "weapons", rarity: "rare",
    art: "brass_coil", colors: ["#ffae36", "#ff5c4d", "#5e3d1c"],
    sellValue: 40, weight: 2.0, useType: "mega", useLabel: "BOOST DMG 2× (22s)",
    desc: "Military accelerator coil. Sell for 40 Vials OR slot for 22s of 2× Super Damage!"
  },
  {
    id: "fusion_cell", name: "OVERCLOCKED FUSION CELL", category: "weapons", rarity: "uncommon",
    art: "fusion_cell", colors: ["#4ce88a", "#ffd166", "#2c3d35"],
    sellValue: 28, weight: 0.9, useType: "super", useLabel: "+50% SUPER CHARGE",
    desc: "Volatile Syndicate energy core. Sell for 28 Vials OR charge +50% Super Gauge!"
  },

  // === AID & RATIONS (4 items — use anytime OR sell!) ===
  {
    id: "med_pack", name: "FIELD MED PACK", category: "aid", rarity: "common",
    art: "medkit_pack", colors: ["#ff5252", "#ffffff", "#38e8ff"],
    sellValue: 12, weight: 0.5, useType: "heal4", useLabel: "USE MED PACK (+4 HP)",
    desc: "Standard Freedom Fighter first-aid bandage & trauma pack. Restores +4 Armor HP immediately."
  },
  {
    id: "cram_tin", name: "SPICED RATION TIN", category: "aid", rarity: "common",
    art: "cram_tin", colors: ["#4d8cff", "#ff6b57", "#ffd166"],
    sellValue: 10, weight: 0.6, useType: "heal2", useLabel: "EAT (+2 HP)",
    desc: "Surprisingly tasty pre-war spiced meat tin. Restores +2 Armor HP immediately."
  },
  {
    id: "canteen_filter", name: "FILTERED SPRING CANTEEN", category: "aid", rarity: "uncommon",
    art: "canteen", colors: ["#38e8ff", "#4d8cff", "#a8c0d8"],
    sellValue: 16, weight: 0.7, useType: "heal3", useLabel: "DRINK (+3 HP)",
    desc: "Charcoal-filtered Ellay mountain spring water. Restores +3 Armor HP."
  },
  {
    id: "stimpak_gel", name: "FIELD STIMPAK INJECTOR", category: "aid", rarity: "rare",
    art: "stimpak", colors: ["#ff5252", "#38e8ff", "#d8e4f0"],
    sellValue: 24, weight: 0.2, useType: "heal5", useLabel: "INJECT (+5 HP)",
    desc: "Fast-acting Feather-Corps nano-mender syringe. Restores +5 Armor HP."
  },

  // === WEARABLE ARMOR SALVAGE (2 items — WEAR on hero OR sell!) ===
  {
    id: "kevlar_plate", name: "SCRAP KEVLAR PLATE", category: "armor", rarity: "uncommon",
    art: "kevlar_plate", colors: ["#5fa8ff", "#2e4466", "#ffd166"],
    sellValue: 26, weight: 2.2, useType: "wear_kevlar", useLabel: "WEAR ARMOR (5 HITS)",
    desc: "Wearable tactical chest plate! Absorbs 5 hits before breaking off — repair anytime at Scrap & Repair!"
  },
  {
    id: "servo_brace", name: "TITANIUM FEATHER GUARD", category: "armor", rarity: "rare",
    art: "armor_vest", colors: ["#4ce88a", "#5fa8ff", "#243447"],
    sellValue: 38, weight: 3.0, useType: "wear_titanium", useLabel: "WEAR ARMOR (8 HITS)",
    desc: "Wearable Syndicate alloy chest guard! Absorbs 8 hits before falling off — repairable at Scrap & Repair!"
  }
];

export const WEARABLE_ARMOR_DEFS = {
  kevlar: {
    id: "kevlar",
    name: "SCRAP KEVLAR PLATE",
    shortName: "KEVLAR PLATE",
    art: "kevlar_plate",
    maxDurability: 5,
    color: "#366596",
    trim: "#ffd166"
  },
  welded: {
    id: "welded",
    name: "BARNABY'S WELDED ARMOR",
    shortName: "WELDED ARMOR",
    art: "kevlar_plate",
    maxDurability: 6,
    color: "#8e5c38",
    trim: "#ffae36"
  },
  titanium: {
    id: "titanium",
    name: "TITANIUM FEATHER GUARD",
    shortName: "TITANIUM GUARD",
    art: "armor_vest",
    maxDurability: 8,
    color: "#2d8f6e",
    trim: "#6df2ff"
  },
  power: {
    id: "power",
    name: "POWER-ARMOR CHEST RIG",
    shortName: "POWER-ARMOR",
    art: "armor_vest",
    maxDurability: 10,
    color: "#c77d24",
    trim: "#5ceeff"
  }
};

export const BOMB_ORDER = ["frag", "cryo", "emp", "napalm", "plasma", "glue"];

export const BOMB_CATALOG = {
  frag: {
    id: "frag",
    name: "FRAG GRENADE",
    shortName: "FRAG",
    art: "bomb_frag",
    color: "#ff5c4d",
    radius: 165,
    damage: 5,
    desc: "Heavy serrated shrapnel blast! Deals 5 massive area damage, shatters crates & triggers fuel barrels."
  },
  cryo: {
    id: "cryo",
    name: "CRYO FREEZE BOMB",
    shortName: "CRYO",
    art: "bomb_cryo",
    color: "#5ceeff",
    radius: 190,
    damage: 3,
    freezeDur: 4.5,
    desc: "Sub-zero frost nova! Encases enemies in solid ice for 4.5s — frozen foes take +50% shatter damage!"
  },
  emp: {
    id: "emp",
    name: "EMP SHOCK BOMB",
    shortName: "EMP",
    art: "bomb_emp",
    color: "#c77dff",
    radius: 215,
    damage: 3,
    robotDamage: 6,
    stunDur: 4.0,
    desc: "Electromagnetic pulse! Stuns enemies 4s, deals 2× DMG (6) to robots/mechs/drones & zaps bullets mid-air!"
  },
  napalm: {
    id: "napalm",
    name: "NAPALM FIREBOMB",
    shortName: "NAPALM",
    art: "bomb_napalm",
    color: "#ff9f2e",
    radius: 175,
    damage: 2,
    burnDur: 4.5,
    poolDur: 5.2,
    desc: "Molten firebomb! Leaves a roaring 5s street blaze that sets every enemy ablaze for continuous burn DMG!"
  },
  plasma: {
    id: "plasma",
    name: "PLASMA VORTEX BOMB",
    shortName: "PLASMA",
    art: "bomb_plasma",
    color: "#e855ff",
    radius: 210,
    damage: 7,
    desc: "Superheated plasma singularity! Pulls foes inward into a blazing violet-cyan vortex for 7 devastating DMG!"
  },
  glue: {
    id: "glue",
    name: "STICKY GLUE BOMB",
    shortName: "GLUE",
    art: "bomb_glue",
    color: "#ffd84d",
    radius: 195,
    damage: 1,
    glueDur: 4.8,
    bossGlueDur: 1.75,
    desc: "Industrial adhesive splat! Sticks enemies fast for 4.8s as they struggle to break free — even holds Bosses for a beat!"
  }
};

// Individual Character Merchant Profiles — EVERY character in Ellay has their own specialty,
// Water Vial budget, stock size (some carry only 3 items!), and unique signature goods!
export const MERCHANT_PROFILES = {
  andy: {
    id: "andy",
    merchantName: "ANDY",
    shopTitle: "ANDY'S TECH VAULT",
    specialty: "HIGH-END WEAPONS & TECH",
    shortTag: "HIGH-END WEAPONS & TECH",
    startVials: 1500,
    accent: "#4fd8ff",
    stock: [
      {
        id: "andy_overcharger", name: "TWIN-CORE OVERCHARGER", category: "weapons", rarity: "legendary",
        art: "plasma_barrel", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 520, weight: 3,
        stat: "PERMANENT +2 FIREPOWER",
        desc: "Two plasma cores where the manual says one. The manual is wrong. Lasts forever.",
        effect: "andy_dmg",
        maxPurchases: 1
      },
      {
        id: "andy_exosuit", name: "CARBON-WEAVE EXOSUIT", category: "armor", rarity: "legendary",
        art: "armor_vest", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 460, weight: 4,
        stat: "PERMANENT +4 MAX HP",
        desc: "Lighter than a T-shirt. Tougher than a bank. Costs like one too.",
        effect: "andy_hp",
        maxPurchases: 1
      },
      {
        id: "andy_quantum_cell", name: "QUANTUM POWER CELL", category: "weapons", rarity: "epic",
        art: "fusion_cell", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 180, weight: 1.2,
        stat: "TRIPLE POWER FOR 90 SECONDS",
        desc: "Three times the punch for three times as long. Do not shake.",
        effect: "andy_mega"
      },
      {
        id: "andy_vortex_case", name: "CASE OF 10 VORTEX BOMBS", category: "weapons", rarity: "epic",
        art: "bomb_plasma", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 190, weight: 8,
        stat: "+10 VORTEX BOMBS",
        desc: "A briefcase full of tiny black holes. Do not check it as luggage.",
        effect: "andy_bombs"
      },
      {
        id: "andy_force_field", name: "FORCE FIELD, BUSINESS EDITION", category: "armor", rarity: "epic",
        art: "shield_cell", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 150, weight: 1.5,
        stat: "FULL HP + 3 SHIELDS",
        desc: "The home edition has ads.",
        effect: "andy_shield"
      },
      {
        id: "andy_super_battery", name: "MILITARY SUPER BATTERY", category: "tech", rarity: "rare",
        art: "super_battery", colors: ["#4fd8ff", "#ffd166", "#14283a"], price: 120, weight: 1,
        stat: "FULL SUPER METER",
        desc: "Zero to a hundred before you finish reading the warranty.",
        effect: "andy_super"
      }
    ]
  },
  harry: {
    id: "harry",
    merchantName: "HARRY",
    shopTitle: "HARRY'S VINTAGE GEAR",
    specialty: "OLD MUSIC EQUIPMENT",
    shortTag: "VINTAGE MUSIC GEAR",
    startVials: 420,
    accent: "#ffb45c",
    stock: [
      {
        id: "harry_tube_amp", name: "WARM TUBE AMP", category: "weapons", rarity: "epic",
        art: "tube_amp", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 46, weight: 6,
        stat: "TRIPLE POWER",
        desc: "Hum included. Plug it in and everything you own gets louder.",
        effect: "mega"
      },
      {
        id: "harry_old_guitar", name: "SUNBURST ELECTRIC GUITAR", category: "weapons", rarity: "rare",
        art: "old_guitar", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 40, weight: 3.2,
        stat: "+65 SUPER CHARGE",
        desc: "One power chord and your super move is nearly ready.",
        effect: "super65"
      },
      {
        id: "harry_fuzz_pedal", name: "FUZZ PEDAL", category: "weapons", rarity: "uncommon",
        art: "fuzz_pedal", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 18, weight: 0.8,
        stat: "RAPID FIRE",
        desc: "Makes one note sound like a swarm of bees. Harry says that is the point.",
        effect: "rapid"
      },
      {
        id: "harry_headphones", name: "BIG OLD HEADPHONES", category: "armor", rarity: "uncommon",
        art: "headphones", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 26, weight: 0.6,
        stat: "+2 ENERGY SHIELDS",
        desc: "So padded that you cannot hear trouble, and trouble cannot hurt you. Twice.",
        effect: "shield2"
      },
      {
        id: "harry_stage_mic", name: "CHROME STAGE MICROPHONE", category: "aid", rarity: "uncommon",
        art: "stage_mic", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 20, weight: 0.9,
        stat: "+40 SUPER CHARGE",
        desc: "Is this thing on? It is now.",
        effect: "super40"
      },
      {
        id: "harry_boom_box", name: "TWIN-CASSETTE BOOM BOX", category: "aid", rarity: "rare",
        art: "boom_box", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 30, weight: 4,
        stat: "FULL HEALTH",
        desc: "Side one fixes everything. Side two is polka.",
        effect: "heal_full"
      },
      {
        id: "harry_four_track", name: "FOUR-TRACK TAPE MACHINE", category: "relic", rarity: "rare",
        art: "four_track", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 60, weight: 3.5,
        stat: "COLLECTIBLE (STASH)",
        desc: "Every fader works if you hit it. Collectors pay well for these.",
        effect: "stash:four_track",
        maxPurchases: 1
      },
      {
        id: "harry_old_synth", name: "ANALOG SYNTHESIZER", category: "relic", rarity: "rare",
        art: "old_synth", colors: ["#ffb45c", "#7eefff", "#3a2718"], price: 75, weight: 5,
        stat: "COLLECTIBLE (STASH)",
        desc: "Goes out of tune when it rains. So does Harry.",
        effect: "stash:old_synth",
        maxPurchases: 1
      }
    ]
  },
  milo: {
    id: "milo",
    merchantName: "MILO",
    shopTitle: "MILO'S RECORDS & MOVIES",
    specialty: "RECORDS, MOVIES & COFFEE",
    shortTag: "RECORDS & MOVIES",
    startVials: 300,
    accent: "#e0483a",
    stock: [
      {
        id: "milo_vinyl", name: "MILO'S SECOND-BEST RECORD", category: "relic", rarity: "uncommon",
        art: "vinyl_record", colors: ["#242830", "#ff6b57", "#ffd166"], price: 20, weight: 0.5,
        stat: "COLLECTIBLE RELIC (STASH)",
        desc: "His best one is not for sale. Don't ask. Adds to your pack!",
        effect: "stash:vinyl_record",
        maxPurchases: 1
      },
      {
        id: "milo_reel", name: "MIDNIGHT MOVIE REEL", category: "relic", rarity: "rare",
        art: "film_reel", colors: ["#c9d6e3", "#ff6b57", "#ffd166"], price: 26, weight: 1.5,
        stat: "RARE RELIC (STASH)",
        desc: "Milo has seen it forty times. He says it is fine. Adds to your pack!",
        effect: "stash:hollywood_reel",
        maxPurchases: 1
      },
      {
        id: "milo_coffee", name: "MILO'S BLACK COFFEE", category: "aid", rarity: "common",
        art: "rad_tonic", colors: ["#6b4a2f", "#ffae36", "#2a1a10"], price: 12, weight: 0.4,
        stat: "RAPID FIRE",
        desc: "Three days old. Strong enough to keep an owl up during the day.",
        effect: "rapid"
      },
      {
        id: "milo_first_aid", name: "GLOVEBOX FIRST AID", category: "aid", rarity: "uncommon",
        art: "stimpak", colors: ["#ff5c4d", "#eef6ff", "#8c1f12"], price: 16, weight: 0.5,
        stat: "+3 HEARTS",
        desc: "From the glovebox of a tour van that no longer runs.",
        effect: "heal3"
      }
    ]
  },
  grizzly: {
    id: "grizzly",
    merchantName: "GRIZZLY",
    shopTitle: "THE RUSTY TAP BAR",
    specialty: "BAR DRINKS & PUB GRUB",
    shortTag: "DRINKS & GRUB",
    startVials: 310,
    accent: "#ff9f2e",
    stock: [
      {
        id: "grizzly_rad_tonic",
        name: "GRIZZLY'S RAD-TONIC",
        category: "aid",
        rarity: "uncommon",
        art: "rad_tonic",
        colors: ["#ffae36", "#53eb8e", "#542a16"],
        price: 24,
        weight: 0.5,
        stat: "FULL HP RESTORE",
        desc: "The Rusty Tap's famous high-octane house blend. Restores 100% of your Armor HP immediately!",
        effect: "heal_full"
      },
      {
        id: "grizzly_smoked_can",
        name: "RUSTY TAP SMOKED BRISKET",
        category: "aid",
        rarity: "common",
        art: "cram_tin",
        colors: ["#ff7b3a", "#d9534f", "#ffd166"],
        price: 12,
        weight: 0.6,
        stat: "RESTORE +3 HP",
        desc: "Hickory-smoked wasteland pub grub sealed hot behind Grizzly's bar. Restores +3 Armor HP.",
        effect: "heal3"
      },
      {
        id: "grizzly_cold_canteen",
        name: "TAPROOM SPRING CANTEEN",
        category: "aid",
        rarity: "common",
        art: "canteen",
        colors: ["#38e8ff", "#7eefff", "#1f4763"],
        price: 14,
        weight: 0.6,
        stat: "RESTORE +3 HP",
        desc: "Ice-cold charcoal-filtered water poured straight from Grizzly's private cellar cistern.",
        effect: "heal3"
      },
      {
        id: "grizzly_molotovs",
        name: "3× GRIZZLY'S HOUSE MOLOTOVS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_napalm",
        colors: ["#ff9f2e", "#ff5c4d", "#4a2414"],
        price: 18,
        weight: 1.5,
        stat: "+3 NAPALM BOMBS (FIRE POOL)",
        desc: "High-proof bar special! Shatters into a roaring 5-second blaze across the street.",
        effect: "bomb_napalm"
      },
      {
        id: "grizzly_jazz_lp",
        name: "GRIZZLY'S PRIVATE JAZZ LP",
        category: "relic",
        rarity: "uncommon",
        art: "vinyl_record",
        colors: ["#242830", "#ff6b57", "#ffd166"],
        price: 22,
        weight: 0.5,
        stat: "COLLECTIBLE RELIC (STASH)",
        desc: "Mint Sunset Jazz vinyl pulled from behind The Rusty Tap jukebox. Adds to your pack!",
        effect: "stash:vinyl_record",
        maxPurchases: 1
      }
    ]
  },

  bessie: {
    id: "bessie",
    merchantName: "BESSIE",
    shopTitle: "BESSIE'S BAKERY STALL",
    specialty: "JUST BAKED FOOD & DRINKS",
    shortTag: "FOOD ONLY",
    startVials: 210,
    accent: "#ffe066",
    stock: [
      {
        id: "bessie_biscuits",
        name: "BESSIE'S CINNAMON BISCUITS",
        category: "aid",
        rarity: "common",
        art: "cram_tin",
        colors: ["#f5b942", "#c87432", "#fff3d6"],
        price: 10,
        weight: 0.4,
        stat: "RESTORE +3 HP",
        desc: "Warm golden cinnamon biscuits baked fresh between tremors! Sweet, flaky, and restores +3 HP.",
        effect: "heal3"
      },
      {
        id: "bessie_espresso",
        name: "SUNSET ESPRESSO CARAFE",
        category: "aid",
        rarity: "uncommon",
        art: "coffee_pot",
        colors: ["#8be4ff", "#6e3d1e", "#ffd166"],
        price: 16,
        weight: 0.8,
        stat: "+2 HP & +30% SUPER",
        desc: "Strong double-roasted Ellay coffee brewed by Bessie. Wakes up your wings (+2 HP & +30% Super)!",
        effect: "heal2_super30"
      },
      {
        id: "bessie_canteen",
        name: "SWEET MOUNTAIN SPRING JUG",
        category: "aid",
        rarity: "common",
        art: "canteen",
        colors: ["#38e8ff", "#67e878", "#1f4763"],
        price: 13,
        weight: 0.6,
        stat: "RESTORE +4 HP",
        desc: "Clean sweet spring water Bessie keeps chilled for tired Freedom Fighters. Restores +4 HP!",
        effect: "heal4"
      },
      {
        id: "bessie_picnic_pie",
        name: "BESSIE'S VICTORY PICNIC PIE",
        category: "aid",
        rarity: "rare",
        art: "medkit_pack",
        colors: ["#ffae36", "#ffe066", "#8c4a1c"],
        price: 22,
        weight: 0.9,
        stat: "FULL HP + 25% SUPER",
        desc: "Bessie's legendary home-cooked feast box! Completely refills Armor HP & boosts +25% Super!",
        effect: "heal_full_super"
      }
    ]
  },

  // Halfway up the 100 floors: what a climber needs.
  skypip: {
    id: "skypip",
    merchantName: "OLD MAN PIP",
    shopTitle: "THE SKY MARKET",
    specialty: "SUPPLIES FOR THE CLIMB",
    shortTag: "CLIMBING GEAR",
    startVials: 180,
    accent: "#8be4c9",
    stock: [
      { id: "sky_soup", name: "NOODLE SOUP, 44TH FLOOR", category: "aid", rarity: "common", art: "cram_tin", colors: ["#ff7b3a", "#ffd166", "#fff3d6"], price: 10, weight: 0.6, stat: "RESTORE +4 HP", desc: "Hot, salty and hauled up forty-four floors in a bucket. Restores +4 HP.", effect: "heal4" },
      { id: "sky_feast", name: "PENTHOUSE PICNIC", category: "aid", rarity: "rare", art: "medkit_pack", colors: ["#ffae36", "#ffe066", "#8c4a1c"], price: 22, weight: 0.6, stat: "FULL HP + 25% SUPER", desc: "Everything Pip found in the penthouse kitchen. Fills your armor and gets your super going.", effect: "heal_full_super" },
      { id: "sky_shield", name: "WINDOW WASHER'S SHIELD", category: "tech", rarity: "uncommon", art: "shield_cell", colors: ["#5ceeff", "#2f8f7a", "#eef6ff"], price: 20, weight: 0.6, stat: "+2 SHIELD CHARGES", desc: "Stops the next two hits. Handy when somebody upstairs throws a sofa.", effect: "shield2" },
      { id: "sky_frags", name: "3x ROOFTOP FRAG BOMBS", category: "weapons", rarity: "uncommon", art: "bomb_frag", colors: ["#8f9a5b", "#ffd166", "#4a5232"], price: 14, weight: 0.6, stat: "+3 FRAG BOMBS", desc: "Clears a landing in a hurry.", effect: "bomb_frag" },
      { id: "sky_rapid", name: "OVERCLOCKED TRIGGER", category: "weapons", rarity: "rare", art: "super_battery", colors: ["#ffb84d", "#ff6b2b", "#4a2414"], price: 18, weight: 0.6, stat: "RAPID FIRE", desc: "The rest of the way up is worse. Shoot faster.", effect: "rapid" }
    ]
  },

  pip: {
    id: "pip",
    merchantName: "OLD MAN PIP",
    shopTitle: "PIP'S POCKET CURIOS",
    specialty: "ONLY 3 RARE CURIOS",
    shortTag: "3 CURIOS",
    startVials: 155,
    accent: "#ffd166",
    stock: [
      {
        id: "pip_lucky_compass",
        name: "OLD PIP'S LUCKY COMPASS",
        category: "relic",
        rarity: "rare",
        art: "compass",
        colors: ["#f5b942", "#e84133", "#eef6ff"],
        price: 26,
        weight: 0.4,
        stat: "+40% SUPER CHARGE",
        desc: "Pip swears this antique brass compass always points toward Syndicate trouble. Charges +40% Super!",
        effect: "super40",
        maxPurchases: 2
      },
      {
        id: "pip_pocket_watch",
        name: "PIP'S GOLD POCKET WATCH",
        category: "relic",
        rarity: "rare",
        art: "pocket_watch",
        colors: ["#ffd166", "#d9822b", "#fff5d6"],
        price: 30,
        weight: 0.3,
        stat: "RARE HEIRLOOM (STASH)",
        desc: "Pre-war 18-karat Ellay timepiece Pip saved from the blast. Stash it or flip it for top Vials!",
        effect: "stash:pocket_watch",
        maxPurchases: 1
      },
      {
        id: "pip_snow_globe",
        name: "MINT ELLAY SNOW GLOBE",
        category: "relic",
        rarity: "epic",
        art: "snow_globe",
        colors: ["#5ceeff", "#4ce88a", "#ffae36"],
        price: 40,
        weight: 0.8,
        stat: "EPIC COLLECTIBLE (STASH)",
        desc: "Pip's prized miniature Ellay palm-tree dome — one of a kind in the entire wasteland!",
        effect: "stash:snow_globe",
        maxPurchases: 1
      }
    ]
  },

  sparks: {
    id: "sparks",
    merchantName: "SPARKS",
    shopTitle: "SPARKS' CUSTOM GUN BENCH",
    specialty: "CUSTOM GUNS, COILS & BOMBS",
    shortTag: "GUNS & MODS",
    startVials: 420,
    accent: "#5ceeff",
    stock: [
      {
        id: "sparks_twin_barrel",
        name: "SPARKS' TWIN-ARC BARREL",
        category: "weapons",
        rarity: "epic",
        art: "rifled_barrel",
        colors: ["#5ceeff", "#ffd166", "#2b3240"],
        price: 72,
        weight: 2.4,
        stat: "PERMANENT +1 SHOT DMG",
        desc: "Hand-wound copper accelerator barrel Sparks built from drone parts. Permanent +1 Shot DMG!",
        effect: "perm_dmg",
        maxPurchases: 1
      },
      {
        id: "sparks_overdrive",
        name: "OVERDRIVE PLASMA COIL",
        category: "weapons",
        rarity: "rare",
        art: "plasma_barrel",
        colors: ["#38e8ff", "#ffae36", "#2c3d4f"],
        price: 32,
        weight: 2.0,
        stat: "TRIPLE BLASTER (30s)",
        desc: "Sparks' specialty! Bolts straight onto your blaster for 30 seconds of rapid 3-way plasma fire!",
        effect: "rapid"
      },
      {
        id: "sparks_brass_coil",
        name: "SPARKS' SUPER ACCELERATOR",
        category: "weapons",
        rarity: "rare",
        art: "brass_coil",
        colors: ["#ff6b3d", "#ffd166", "#422418"],
        price: 42,
        weight: 2.1,
        stat: "2× DMG + SPEED (30s)",
        desc: "Overclocked brass weapon coil that doubles your gun & punch damage plus speed for 30s!",
        effect: "mega"
      },
      {
        id: "sparks_emp_bombs",
        name: "3× EMP SHOCK BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_emp",
        colors: ["#c77dff", "#5ceeff", "#2d1d47"],
        price: 16,
        weight: 1.5,
        stat: "+3 EMP BOMBS (2× BOT DMG)",
        desc: "Sparks' custom short-circuit bombs! Stuns foes 4s, deals 2× DMG to robots & zaps bullets!",
        effect: "bomb_emp"
      },
      {
        id: "sparks_frag_bombs",
        name: "3× FRAG GRENADES",
        category: "weapons",
        rarity: "common",
        art: "bomb_frag",
        colors: ["#ff5c4d", "#ffd166", "#3d221c"],
        price: 12,
        weight: 1.5,
        stat: "+3 FRAG BOMBS (HEAVY BLAST)",
        desc: "Serrated shrapnel grenades Sparks packed with extra black powder. Throw with LT or G!",
        effect: "bomb_frag"
      },
      {
        id: "sparks_fusion_cell",
        name: "FUSION SUPER BATTERY",
        category: "weapons",
        rarity: "uncommon",
        art: "fusion_cell",
        colors: ["#4ce88a", "#38e8ff", "#1c382c"],
        price: 36,
        weight: 1.0,
        stat: "+65% SUPER GAUGE",
        desc: "Freshly rewired Syndicate energy core. Instantly surges your Hero Super Move gauge +65%!",
        effect: "super65"
      }
    ]
  },

  roxie: {
    id: "roxie",
    merchantName: "ROXIE",
    shopTitle: "METRO SUPPLY VAULT",
    specialty: "GENERAL SUPPLY & ARMOR",
    shortTag: "SUPPLY & ARMOR",
    startVials: 480,
    accent: "#5ceeff",
    stock: [
      {
        id: "roxie_feather_vest",
        name: "REINFORCED FEATHER-VEST",
        category: "armor",
        rarity: "epic",
        art: "armor_vest",
        colors: ["#5fa8ff", "#ffd166", "#1d2d45"],
        price: 68,
        weight: 3.4,
        stat: "PERMANENT +2 MAX HP",
        desc: "Roxie's finest pre-war titanium-weave combat vest. Permanently adds +2 Max HP & heals full!",
        effect: "perm_hp",
        maxPurchases: 1
      },
      {
        id: "roxie_shield_cell",
        name: "KINETIC SHIELD CELL",
        category: "armor",
        rarity: "uncommon",
        art: "shield_cell",
        colors: ["#4ce88a", "#38e8ff", "#1a3b2c"],
        price: 28,
        weight: 1.5,
        stat: "+2 ENERGY SHIELDS",
        desc: "Vault-grade emerald energy shield generator that completely absorbs 2 enemy hits!",
        effect: "shield2"
      },
      {
        id: "roxie_purifier",
        name: "PORTABLE WATER DISTILLER",
        category: "tech",
        rarity: "epic",
        art: "purifier",
        colors: ["#38e8ff", "#ffd166", "#234a5e"],
        price: 55,
        weight: 2.5,
        stat: "+50% EXTRA VIALS ON LOOT",
        desc: "Clips onto your belt and distills +50% extra clean Water Vials from every crate & enemy!",
        effect: "perm_purifier",
        maxPurchases: 1
      },
      {
        id: "roxie_cryo_bombs",
        name: "3× CRYO FREEZE BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_cryo",
        colors: ["#5ceeff", "#a5f3fc", "#1a3b4f"],
        price: 16,
        weight: 1.5,
        stat: "+3 CRYO BOMBS (FREEZE 4.5s)",
        desc: "Freezes Syndicate thugs solid in ice for 4.5s! Frozen enemies take +50% shatter damage.",
        effect: "bomb_cryo"
      },
      {
        id: "roxie_glue_bombs",
        name: "3× STICKY GLUE BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_glue",
        colors: ["#ffd84d", "#ffb703", "#5c3a00"],
        price: 16,
        weight: 1.5,
        stat: "+3 GLUE BOMBS (STICKS BOSSES!)",
        desc: "Industrial amber polymer bombs! Sticks enemies (4.8s) and even bosses (1.75s) in place while they struggle!",
        effect: "bomb_glue"
      },
      {
        id: "roxie_bobby_pins",
        name: "3× STEEL BOBBY PINS",
        category: "junk",
        rarity: "common",
        art: "bobby_pins",
        colors: ["#d8e4f0", "#ffd166", "#3d4652"],
        price: 6,
        weight: 0.15,
        stat: "+3 BOBBY PINS (LOCKPICKING)",
        desc: "Pack of 3 bent steel lockpicking hairpins. Keep spares handy — you can't crack safes without one!",
        effect: "bobby_pins_3"
      },
      {
        id: "roxie_canteen",
        name: "VAULT SPRING CANTEEN",
        category: "aid",
        rarity: "common",
        art: "canteen",
        colors: ["#38e8ff", "#7eefff", "#1f4763"],
        price: 14,
        weight: 0.6,
        stat: "RESTORE +3 HP",
        desc: "Radiation-tested vault reserve spring water. Restores +3 Armor HP right away.",
        effect: "heal3"
      },
      {
        id: "roxie_ration",
        name: "METRO VAULT RATION TIN",
        category: "aid",
        rarity: "common",
        art: "cram_tin",
        colors: ["#4d8cff", "#ff6b57", "#ffd166"],
        price: 10,
        weight: 0.6,
        stat: "RESTORE +2 HP",
        desc: "Vacuum-sealed pre-war shelf ration from Metro Supply's backroom. Restores +2 HP.",
        effect: "heal2"
      }
    ]
  },

  bolt: {
    id: "bolt",
    merchantName: "BOLT",
    shopTitle: "BOLT'S AUTOMATON TECH",
    specialty: "HIGH-TECH, EMP & DISTILLERS",
    shortTag: "ROBOT TECH",
    startVials: 390,
    accent: "#47d7ff",
    stock: [
      {
        id: "bolt_purifier",
        name: "MK-II WATER DISTILLER",
        category: "tech",
        rarity: "epic",
        art: "purifier",
        colors: ["#38e8ff", "#4ce88a", "#234a5e"],
        price: 52,
        weight: 2.3,
        stat: "+50% EXTRA VIALS ON LOOT",
        desc: "Bolt's brass micro-condenser! Permanently grants +50% bonus Water Vials from all loot!",
        effect: "perm_purifier",
        maxPurchases: 1
      },
      {
        id: "bolt_servo_overclock",
        name: "BOLT'S SERVO OVERCLOCKER",
        category: "tech",
        rarity: "rare",
        art: "clockwork_gear",
        colors: ["#f5b942", "#38e8ff", "#2c3440"],
        price: 34,
        weight: 1.4,
        stat: "TRIPLE BLASTER (30s)",
        desc: "BZZT! Precision Feather-Corps servo gear that supercharges your trigger to Triple Blaster for 30s!",
        effect: "rapid"
      },
      {
        id: "bolt_emp_pack",
        name: "3× BOLT'S ARC-EMP BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_emp",
        colors: ["#c77dff", "#5ceeff", "#2d1d47"],
        price: 15,
        weight: 1.5,
        stat: "+3 EMP BOMBS (STUN + ZAP)",
        desc: "Factory-calibrated electromagnetic grenades — Bolt's favorite counter to rogue Spider-Drones!",
        effect: "bomb_emp"
      },
      {
        id: "bolt_super_battery",
        name: "HIGH-OUTPUT SERVO CORE",
        category: "tech",
        rarity: "uncommon",
        art: "super_battery",
        colors: ["#4ce88a", "#ffd166", "#1c382c"],
        price: 35,
        weight: 1.2,
        stat: "+65% SUPER GAUGE",
        desc: "Pure Feather-Corps capacitor block. Instant +65% charge to your Signature Super Move!",
        effect: "super65"
      },
      {
        id: "bolt_gold_pcb",
        name: "MILITARY GOLD LOGIC BOARD",
        category: "tech",
        rarity: "rare",
        art: "circuit_board",
        colors: ["#2bd67b", "#ffd166", "#14422a"],
        price: 24,
        weight: 0.5,
        stat: "RARE TECH SALVAGE (STASH)",
        desc: "Spare Feather-Corps gold-trace circuit board from Bolt's chest hatch. Adds to your pack!",
        effect: "stash:circuit_board",
        maxPurchases: 1
      }
    ]
  },

  chip: {
    id: "chip",
    merchantName: "CHIP",
    shopTitle: "CHIP'S RUNNER SATCHEL",
    specialty: "ONLY 3 QUICK FIELD ITEMS",
    shortTag: "3 FIELD ITEMS",
    startVials: 170,
    accent: "#ffd166",
    stock: [
      {
        id: "chip_trail_tin",
        name: "CHIP'S TRAIL RATION TIN",
        category: "aid",
        rarity: "common",
        art: "cram_tin",
        colors: ["#4d8cff", "#ffae36", "#2c3440"],
        price: 9,
        weight: 0.5,
        stat: "RESTORE +2 HP",
        desc: "Lightweight runner snack Chip keeps in his shell pocket. Cheap & restores +2 HP!",
        effect: "heal2"
      },
      {
        id: "chip_frags",
        name: "3× RUNNER FRAG GRENADES",
        category: "weapons",
        rarity: "common",
        art: "bomb_frag",
        colors: ["#ff5c4d", "#ffd166", "#3d221c"],
        price: 12,
        weight: 1.5,
        stat: "+3 FRAG BOMBS",
        desc: "Three emergency smoke-and-shrapnel grenades Chip carries to clear alley blockades.",
        effect: "bomb_frag"
      },
      {
        id: "chip_walkie",
        name: "CHIP'S SQUAD RADIO BOOST",
        category: "tech",
        rarity: "uncommon",
        art: "walkie_talkie",
        colors: ["#4e6b48", "#ffae36", "#232e21"],
        price: 22,
        weight: 0.9,
        stat: "+40% SUPER CHARGE",
        desc: "Tuned to Freedom Fighter battle frequency — fires up squad morale for +40% Super Gauge!",
        effect: "super40"
      }
    ]
  },

  barnaby: {
    id: "barnaby",
    merchantName: "BARNABY",
    shopTitle: "BARNABY'S SCRAP FLATBED",
    specialty: "SCRAP ARMOR & HAULER GEAR",
    shortTag: "SCRAP & ARMOR",
    startVials: 280,
    accent: "#ff6b57",
    stock: [
      {
        id: "barnaby_bumper_shield",
        name: "BARNABY'S WELDED ARMOR",
        category: "armor",
        rarity: "uncommon",
        art: "kevlar_plate",
        colors: ["#5fa8ff", "#ffae36", "#2e4466"],
        price: 26,
        weight: 2.4,
        stat: "WEAR ARMOR PLATE (6 HITS)",
        desc: "Hammered out of armored van doors! Straps onto your chest & absorbs 6 hits before breaking off.",
        effect: "wear_welded"
      },
      {
        id: "barnaby_frags",
        name: "3× DEMOLITION FRAG BOMBS",
        category: "weapons",
        rarity: "common",
        art: "bomb_frag",
        colors: ["#ff5c4d", "#ffae36", "#3d221c"],
        price: 11,
        weight: 1.5,
        stat: "+3 FRAG BOMBS",
        desc: "Road-clearing demolition charges Barnaby uses on collapsed highway girders!",
        effect: "bomb_frag"
      },
      {
        id: "barnaby_duct_tape",
        name: "HEAVY HAULER DUCT TAPE",
        category: "junk",
        rarity: "common",
        art: "duct_tape",
        colors: ["#95a5b8", "#3e4b59", "#ffae36"],
        price: 10,
        weight: 0.5,
        stat: "SALVAGE ROLL (STASH)",
        desc: "Industrial adhesive roll straight off Barnaby's truck rack. Adds to your pack!",
        effect: "stash:duct_tape",
        maxPurchases: 2
      },
      {
        id: "barnaby_wrench",
        name: "FORGED HEAVY PIPE WRENCH",
        category: "junk",
        rarity: "common",
        art: "wrench",
        colors: ["#e04b36", "#a8b8c8", "#3d4652"],
        price: 12,
        weight: 2.2,
        stat: "MECHANIC TOOL (STASH)",
        desc: "Solid red cast-iron wrench from Barnaby's toolbox. Adds to your pack!",
        effect: "stash:wrench",
        maxPurchases: 1
      }
    ]
  },

  doc: {
    id: "doc",
    merchantName: "DOC FEATHERSTONE",
    shopTitle: "CLINIC & CHEMS DISPENSARY",
    specialty: "STRICTLY MEDS & CHEMS",
    shortTag: "MEDS ONLY",
    startVials: 360,
    accent: "#67e878",
    stock: [
      {
        id: "doc_nano_mend",
        name: "DOC'S NANO-MEND INJECTOR",
        category: "aid",
        rarity: "rare",
        art: "stimpak",
        colors: ["#67e878", "#38e8ff", "#eef5fc"],
        price: 34,
        weight: 0.3,
        stat: "FULL HP + 1 SHIELD",
        desc: "Doc Featherstone's miracle formula! Restores 100% Armor HP AND activates +1 Energy Shield!",
        effect: "heal_full_shield"
      },
      {
        id: "doc_stimpak_pack",
        name: "2× FIELD STIMPAK PACK",
        category: "aid",
        rarity: "rare",
        art: "stimpak",
        colors: ["#ff5252", "#38e8ff", "#eef5fc"],
        price: 54,
        weight: 0.4,
        stat: "STASH 2 STIMPAKS (+5 HP EA)",
        desc: "Tucks 2 Field Stimpak Injectors into your Phone Pack so you can heal mid-battle anytime!",
        effect: "give_stimpaks"
      },
      {
        id: "doc_trauma_kit",
        name: "TRAUMA MEDKIT CASE",
        category: "aid",
        rarity: "uncommon",
        art: "medkit_pack",
        colors: ["#ff5252", "#ffffff", "#38e8ff"],
        price: 22,
        weight: 1.0,
        stat: "FULL HP RESTORE",
        desc: "Hospital-grade trauma bandage & bio-gel kit. Completely restores your Armor HP right away!",
        effect: "heal_full"
      },
      {
        id: "doc_sterile_water",
        name: "STERILE MEDICAL CANTEEN",
        category: "aid",
        rarity: "common",
        art: "canteen",
        colors: ["#38e8ff", "#67e878", "#1f4763"],
        price: 12,
        weight: 0.6,
        stat: "RESTORE +3 HP",
        desc: "Boiled & UV-purified clinic hydration pack. Restores +3 Armor HP cleanly.",
        effect: "heal3"
      },
      {
        id: "doc_microscope",
        name: "CLINIC LAB MICROSCOPE",
        category: "tech",
        rarity: "rare",
        art: "microscope",
        colors: ["#e8b84b", "#38e8ff", "#2c3440"],
        price: 26,
        weight: 2.8,
        stat: "MEDICAL TECH (STASH)",
        desc: "Spare brass testing microscope from Doc's back shelf. High-value trade piece!",
        effect: "stash:microscope",
        maxPurchases: 1
      }
    ]
  },

  squeaks: {
    id: "squeaks",
    merchantName: "SQUEAKS",
    shopTitle: "SQUEAKS' COURIER STASH",
    specialty: "ONLY 3 SMUGGLED GOODS",
    shortTag: "3 SMUGGLED",
    startVials: 185,
    accent: "#5ceeff",
    stock: [
      {
        id: "squeaks_cryo",
        name: "3× SMUGGLED CRYO BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_cryo",
        colors: ["#5ceeff", "#a5f3fc", "#1a3b4f"],
        price: 14,
        weight: 1.4,
        stat: "+3 CRYO BOMBS (FREEZE 4.5s)",
        desc: "Squeaks swiped these frost grenades straight out of a Syndicate subway locker! Bargain price!",
        effect: "bomb_cryo"
      },
      {
        id: "squeaks_comic",
        name: "CAPTAIN TALON #1 COMIC",
        category: "relic",
        rarity: "epic",
        art: "comic_book",
        colors: ["#ff4d4d", "#ffd166", "#38bdf8"],
        price: 36,
        weight: 0.2,
        stat: "ULTRA-RARE COMIC (STASH)",
        desc: "Bagged-and-boarded first issue Squeaks found in an underground newsstand. Collector gold!",
        effect: "stash:comic_book",
        maxPurchases: 1
      },
      {
        id: "squeaks_holotape",
        name: "SECRET TUNNEL HOLOTAPE",
        category: "tech",
        rarity: "uncommon",
        art: "holotape",
        colors: ["#38e8ff", "#ffae36", "#1d3240"],
        price: 15,
        weight: 0.2,
        stat: "RARE DATA TAPE (STASH)",
        desc: "Encrypted Ellay subway schematic cassette from Squeaks' hoodie pocket. Adds to your pack!",
        effect: "stash:holotape",
        maxPurchases: 1
      }
    ]
  },

  ace: {
    id: "ace",
    merchantName: "ACE",
    shopTitle: "ACE'S RECON FLIGHT PACK",
    specialty: "RECON OPTICS & TACTICAL BOMBS",
    shortTag: "RECON & BOMBS",
    startVials: 260,
    accent: "#f4a261",
    stock: [
      {
        id: "ace_targeting_shades",
        name: "ACE'S TARGETING AVIATORS",
        category: "weapons",
        rarity: "rare",
        art: "sunglasses",
        colors: ["#ff7b3a", "#ff4da6", "#ffd166"],
        price: 36,
        weight: 0.3,
        stat: "TRIPLE BLASTER + 35% SUPER",
        desc: "HUD-etched aviator shades Ace wears on rooftop runs! 30s Triple Blaster + 35% Super boost!",
        effect: "rapid_super35"
      },
      {
        id: "ace_cryo_bombs",
        name: "3× HIGH-ALTITUDE CRYO BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_cryo",
        colors: ["#5ceeff", "#a5f3fc", "#1a3b4f"],
        price: 15,
        weight: 1.5,
        stat: "+3 CRYO BOMBS (FREEZE 4.5s)",
        desc: "Freeze patrolling Shadow Cats solid from above and shatter them for +50% bonus damage!",
        effect: "bomb_cryo"
      },
      {
        id: "ace_emp_bombs",
        name: "3× ANTI-DRONE EMP BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_emp",
        colors: ["#c77dff", "#5ceeff", "#2d1d47"],
        price: 17,
        weight: 1.5,
        stat: "+3 EMP BOMBS (2× BOT DMG)",
        desc: "Ace's anti-air drone busters! Drops Security Drones out of the sky and clears enemy bullets.",
        effect: "bomb_emp"
      },
      {
        id: "ace_recon_camera",
        name: "ACE'S 35MM RECON CAMERA",
        category: "tech",
        rarity: "rare",
        art: "camera_lens",
        colors: ["#343d48", "#47d7ff", "#c77dff"],
        price: 22,
        weight: 1.1,
        stat: "RECON OPTICS (STASH)",
        desc: "Multi-coated telephoto camera Ace used to scout Crater Citadel. Adds to your pack!",
        effect: "stash:camera_lens",
        maxPurchases: 1
      }
    ]
  },

  brutus: {
    id: "brutus",
    merchantName: "BRUTUS",
    shopTitle: "SCRAP & REPAIR MECH BAY",
    specialty: "HEAVY ARMOR & MECH CORES",
    shortTag: "HEAVY ARMOR",
    startVials: 450,
    accent: "#ffae36",
    stock: [
      {
        id: "brutus_power_plate",
        name: "BRUTUS'S POWER-ARMOR PLATE",
        category: "armor",
        rarity: "epic",
        art: "armor_vest",
        colors: ["#ffae36", "#5fa8ff", "#243447"],
        price: 66,
        weight: 3.6,
        stat: "WEAR POWER-ARMOR (10 HITS) + 2 MAX HP",
        desc: "Riveted straight off a salvaged Exo-Rig! Equips heavy 3D Power-Armor (10 hits) & permanently adds +2 Max HP!",
        effect: "wear_power_hp",
        maxPurchases: 1
      },
      {
        id: "brutus_feather_guard",
        name: "TITANIUM FEATHER GUARD",
        category: "armor",
        rarity: "rare",
        art: "armor_vest",
        colors: ["#4ce88a", "#5fa8ff", "#243447"],
        price: 30,
        weight: 2.8,
        stat: "WEAR TITANIUM ARMOR (8 HITS)",
        desc: "Wearable Syndicate alloy chest armor! Absorbs 8 hits — repair it here anytime before it falls off!",
        effect: "wear_titanium"
      },
      {
        id: "brutus_mech_core",
        name: "2× MECH SUPER POWER CORE",
        category: "weapons",
        rarity: "rare",
        art: "brass_coil",
        colors: ["#ff6b3d", "#ffd166", "#422418"],
        price: 42,
        weight: 2.3,
        stat: "2× DMG + SPEED (30s)",
        desc: "Pulled straight out of Ratini's busted mech! Doubles all shot & punch damage for 30s!",
        effect: "mega"
      },
      {
        id: "brutus_napalm",
        name: "3× WELDING NAPALM BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_napalm",
        colors: ["#ff9f2e", "#ff5c4d", "#4a2414"],
        price: 19,
        weight: 1.6,
        stat: "+3 NAPALM BOMBS (FIRE POOL)",
        desc: "Pressurized torch-fuel firebombs that turn an entire block of asphalt into a roaring inferno!",
        effect: "bomb_napalm"
      },
      {
        id: "brutus_battery",
        name: "HIGH-VOLT MECH BATTERY",
        category: "weapons",
        rarity: "uncommon",
        art: "super_battery",
        colors: ["#4ce88a", "#ffd166", "#2b3440"],
        price: 36,
        weight: 1.5,
        stat: "+65% SUPER GAUGE",
        desc: "Heavy-duty 24V gantry capacitor. Charges +65% of your Hero Super Move gauge instantly!",
        effect: "super65"
      }
    ]
  },

  strider: {
    id: "strider",
    merchantName: "SGT. TALON",
    shopTitle: "ARMORY & AMMO VAULT",
    specialty: "MOSTLY GUNS, MODS & ALL BOMBS",
    shortTag: "GUNS & BOMBS",
    startVials: 540,
    accent: "#ff5c7a",
    stock: [
      {
        id: "strider_mk4_barrel",
        name: "MK-IV RIFLED BARREL MOD",
        category: "weapons",
        rarity: "epic",
        art: "rifled_barrel",
        colors: ["#ff5c7a", "#ffd166", "#2b3240"],
        price: 75,
        weight: 2.6,
        stat: "PERMANENT +1 SHOT DMG",
        desc: "Precision military-grade rifled barrel. Permanently adds +1 damage to every shot this run!",
        effect: "perm_dmg",
        maxPurchases: 2
      },
      {
        id: "strider_rail_accel",
        name: "TALON'S RAIL-ACCELERATOR",
        category: "weapons",
        rarity: "rare",
        art: "brass_coil",
        colors: ["#ff5c7a", "#ffae36", "#2c1e26"],
        price: 42,
        weight: 2.2,
        stat: "2× DMG + SPEED (30s)",
        desc: "Military electromagnetic weapon rail. Doubles your firepower and sprint speed for 30s!",
        effect: "mega"
      },
      {
        id: "strider_plasma_coil",
        name: "ARMORY TRIPLE-PLASMA RIG",
        category: "weapons",
        rarity: "rare",
        art: "plasma_barrel",
        colors: ["#38e8ff", "#ff5c7a", "#2c3d4f"],
        price: 32,
        weight: 2.0,
        stat: "TRIPLE BLASTER (30s)",
        desc: "Vault-issue 3-way plasma splitter for 30 seconds of nonstop rapid spread fire!",
        effect: "rapid"
      },
      {
        id: "strider_super_cell",
        name: "MILITARY FUSION CELL",
        category: "weapons",
        rarity: "uncommon",
        art: "fusion_cell",
        colors: ["#4ce88a", "#38e8ff", "#1c382c"],
        price: 36,
        weight: 1.0,
        stat: "+65% SUPER GAUGE",
        desc: "Tactical Feather-Corps overdrive cell. Surges your Hero Super Move gauge by +65%!",
        effect: "super65"
      },
      {
        id: "strider_frag",
        name: "3× FRAG GRENADES",
        category: "weapons",
        rarity: "common",
        art: "bomb_frag",
        colors: ["#ff5c4d", "#ffd166", "#3d221c"],
        price: 11,
        weight: 1.5,
        stat: "+3 FRAG BOMBS (HEAVY BLAST)",
        desc: "Standard Armory issue shrapnel grenades. Blast crowds, crates & red fuel barrels!",
        effect: "bomb_frag"
      },
      {
        id: "strider_cryo",
        name: "3× CRYO FREEZE BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_cryo",
        colors: ["#5ceeff", "#a5f3fc", "#1a3b4f"],
        price: 15,
        weight: 1.5,
        stat: "+3 CRYO BOMBS (FREEZE 4.5s)",
        desc: "Sub-zero tactical grenades that encase enemies in solid ice for +50% shatter damage!",
        effect: "bomb_cryo"
      },
      {
        id: "strider_emp",
        name: "3× EMP SHOCK BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_emp",
        colors: ["#c77dff", "#5ceeff", "#2d1d47"],
        price: 17,
        weight: 1.5,
        stat: "+3 EMP BOMBS (STUN + 2× BOT)",
        desc: "Anti-mech EMP grenades! Stuns 4s, deals 2× DMG to robots/mechs & zaps enemy bullets!",
        effect: "bomb_emp"
      },
      {
        id: "strider_napalm",
        name: "3× NAPALM FIREBOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_napalm",
        colors: ["#ff9f2e", "#ff5c4d", "#4a2414"],
        price: 19,
        weight: 1.5,
        stat: "+3 NAPALM BOMBS (FIRE POOL)",
        desc: "Incendiary Armory bombs that coat the asphalt in a blazing 5-second fire trap!",
        effect: "bomb_napalm"
      },
      {
        id: "strider_plasma",
        name: "3× PLASMA VORTEX BOMBS",
        category: "weapons",
        rarity: "legendary",
        art: "bomb_plasma",
        colors: ["#d946ef", "#5ceeff", "#2d124d"],
        price: 22,
        weight: 1.5,
        stat: "+3 PLASMA BOMBS (VORTEX PULL)",
        desc: "Violet singularity ordnance! Pulls nearby thugs inward and detonates for massive plasma blast damage!",
        effect: "bomb_plasma"
      },
      {
        id: "strider_glue",
        name: "3× STICKY GLUE BOMBS",
        category: "weapons",
        rarity: "uncommon",
        art: "bomb_glue",
        colors: ["#ffd84d", "#ffb703", "#5c3a00"],
        price: 15,
        weight: 1.5,
        stat: "+3 GLUE BOMBS (STICKS BOSSES!)",
        desc: "Heavy industrial adhesive canisters! Traps mobs for 4.8s and briefly glues bosses while they break free!",
        effect: "bomb_glue"
      }
    ]
  },

  stripes: {
    id: "stripes",
    merchantName: "COACH STRIPES",
    shopTitle: "COACH'S TRAINING LOCKER",
    specialty: "PROTEIN RATIONS & POWER",
    shortTag: "BOOSTS & FRAG",
    startVials: 270,
    accent: "#ff9f2e",
    stock: [
      {
        id: "stripes_protein_can",
        name: "COACH'S CHAMPION PROTEIN",
        category: "aid",
        rarity: "uncommon",
        art: "cram_tin",
        colors: ["#ff9f2e", "#ff4d4d", "#ffd166"],
        price: 20,
        weight: 0.7,
        stat: "+5 HP & +35% SUPER",
        desc: "Coach Stripes' secret high-protein ration tin! Restores +5 HP and pumps +35% Super Gauge!",
        effect: "heal5_super35"
      },
      {
        id: "stripes_power_core",
        name: "DRILL SERGEANT'S 2× CORE",
        category: "weapons",
        rarity: "rare",
        art: "brass_coil",
        colors: ["#ff6b3d", "#ffd166", "#422418"],
        price: 40,
        weight: 2.0,
        stat: "2× DMG + SPEED (30s)",
        desc: "No pain, all gain! Doubles your shot & punch damage plus sprint speed for 30 seconds!",
        effect: "mega"
      },
      {
        id: "stripes_frag",
        name: "3× BLITZ FRAG GRENADES",
        category: "weapons",
        rarity: "common",
        art: "bomb_frag",
        colors: ["#ff5c4d", "#ffd166", "#3d221c"],
        price: 12,
        weight: 1.5,
        stat: "+3 FRAG BOMBS",
        desc: "Hail-Mary explosive frag bombs for breaking straight through Ratini's defensive line!",
        effect: "bomb_frag"
      },
      {
        id: "stripes_shield",
        name: "VARSITY SHIELD PAD",
        category: "armor",
        rarity: "uncommon",
        art: "shield_cell",
        colors: ["#4ce88a", "#ffd166", "#1a3b2c"],
        price: 28,
        weight: 1.4,
        stat: "+2 ENERGY SHIELDS",
        desc: "Heavy shoulder-pad energy shield generator that shrugs off 2 direct hits!",
        effect: "shield2"
      }
    ]
  },

  mane: {
    id: "mane",
    merchantName: "MAJOR MANE",
    shopTitle: "COMMAND REQUISITION DESK",
    specialty: "ELITE COMMAND SUPPLIES",
    shortTag: "COMMAND GEAR",
    startVials: 520,
    accent: "#ffd166",
    stock: [
      {
        id: "mane_mk5_barrel",
        name: "COMMANDER'S MK-V BARREL",
        category: "weapons",
        rarity: "epic",
        art: "rifled_barrel",
        colors: ["#ffd166", "#ff5c7a", "#2b3240"],
        price: 74,
        weight: 2.6,
        stat: "PERMANENT +1 SHOT DMG",
        desc: "Major Mane's personal officer-grade rifled barrel. Permanently adds +1 damage to every shot!",
        effect: "perm_dmg",
        maxPurchases: 1
      },
      {
        id: "mane_command_vest",
        name: "OFFICER FEATHER-VEST",
        category: "armor",
        rarity: "epic",
        art: "armor_vest",
        colors: ["#5fa8ff", "#ffd166", "#1d2d45"],
        price: 68,
        weight: 3.4,
        stat: "PERMANENT +2 MAX HP",
        desc: "Command-issue titanium chest plate. Permanently adds +2 Max Armor HP & heals to full!",
        effect: "perm_hp",
        maxPurchases: 1
      },
      {
        id: "mane_napalm",
        name: "3× AIRSTRIKE NAPALM BOMBS",
        category: "weapons",
        rarity: "rare",
        art: "bomb_napalm",
        colors: ["#ff9f2e", "#ff5c4d", "#4a2414"],
        price: 19,
        weight: 1.5,
        stat: "+3 NAPALM BOMBS (FIRE POOL)",
        desc: "Tactical area-denial firebombs from Command HQ. Coats the street in a 5-second inferno!",
        effect: "bomb_napalm"
      },
      {
        id: "mane_stimpaks",
        name: "2× COMMAND STIMPAK PACK",
        category: "aid",
        rarity: "rare",
        art: "stimpak",
        colors: ["#ff5252", "#38e8ff", "#eef5fc"],
        price: 55,
        weight: 0.4,
        stat: "STASH 2 STIMPAKS (+5 HP EA)",
        desc: "Adds 2 Field Stimpak Injectors into your Phone Pack for emergency boss-fight healing!",
        effect: "give_stimpaks"
      },
      {
        id: "mane_film_reel",
        name: "ELLAY VICTORY FILM REEL",
        category: "relic",
        rarity: "rare",
        art: "film_reel",
        colors: ["#c9d6e3", "#ff6b57", "#ffd166"],
        price: 28,
        weight: 1.5,
        stat: "RARE RELIC (STASH)",
        desc: "Pre-war Ellay newsreel rescued from City Hall archives. Adds to your pack!",
        effect: "stash:hollywood_reel",
        maxPurchases: 1
      }
    ]
  }
};

// Map each building interior to its default head shopkeeper when trading from across the room
export const STORE_DEFAULT_MERCHANT = {
  tavern: "grizzly",
  supply: "roxie",
  clinic: "doc",
  repair: "brutus",
  armory: "strider",
  bazaar: "mane",
  records: "harry",
  techvault: "andy",
  outpost: "brutus",
  bunker: "mane"
};

// Map every individual NPC id in js/interior.js to that character's personal merchant profile
export const NPC_MERCHANT_MAP = {
  bartender: "grizzly",
  scavenger: "sparks",
  bazaar_sparks: "sparks",
  pip: "pip",
  skypip: "skypip",
  bessie: "bessie",
  bazaar_cow: "bessie",
  roxie: "roxie",
  bolt: "bolt",
  repair_bolt: "bolt",
  chip: "chip",
  barnaby: "barnaby",
  repair_badger: "barnaby",
  repair_tusk: "brutus",
  doc: "doc",
  clinic_doc: "doc",
  squeaks: "squeaks",
  clinic_mouse: "squeaks",
  bazaar_mouse: "squeaks",
  echo: "ace",
  clinic_hawk: "ace",
  wrench: "brutus",
  repair_bull: "brutus",
  vex: "strider",
  armory_strider: "strider",
  maggie: "stripes",
  armory_tiger: "stripes",
  sarge: "mane",
  armory_lion: "mane",
  bazaar_lion: "mane",
  milo: "milo",
  harry: "harry",
  andy: "andy"
};

export function resolveMerchantId(npc = null, storeId = "tavern") {
  if (npc && npc.id && NPC_MERCHANT_MAP[npc.id]) {
    return NPC_MERCHANT_MAP[npc.id];
  }
  if (typeof storeId === "string" && MERCHANT_PROFILES[storeId]) {
    return storeId;
  }
  return STORE_DEFAULT_MERCHANT[storeId] || "grizzly";
}

export function getMerchantProfile(merchantId = "grizzly") {
  const key = resolveMerchantId(null, merchantId);
  return MERCHANT_PROFILES[key] || MERCHANT_PROFILES.grizzly;
}

// Flat union of all character items for lookups & legacy compatibility
export const MERCHANT_CATALOG = Object.values(MERCHANT_PROFILES).flatMap((p) => p.stock);

// Home, on the same map (js/sylvan.js). It is not a level, so it is not in the list below.
export const SYLVAN_PIN = { levelIndex: 99, name: "SHADOWED SYLVAN", subtitle: "HOME OF THE FEATHERED FREEDOM FIGHTERS", nx: 0.13, ny: 0.2, color: "#5ff0c8" };
export const ELLAY_DISTRICTS = [
  {
    levelIndex: 0,
    code: "SECTOR 07",
    name: "DOWNTOWN ELLAY",
    subtitle: "Ashes of Sector 07",
    nx: 0.50, ny: 0.48,
    color: "#ff9f2e",
    icon: "city",
    shops: "The Rusty Tap • Metro Supply",
    threat: "Ratini's Titan Mech"
  },
  {
    levelIndex: 1,
    code: "ELLAY METRO",
    name: "THE FLOODED SUBWAYS",
    subtitle: "Neon Metro & Toxic Tunnels",
    nx: 0.34, ny: 0.65,
    color: "#45e6a8",
    icon: "subway",
    shops: "Harry's Records",
    threat: "Tunnel Crusher & SLUDGE GATOR"
  },
  {
    levelIndex: 2,
    code: "SCRAP HARBOR",
    name: "SHADOW-CAT DOCKS",
    subtitle: "Midnight Storm Shipyard",
    nx: 0.16, ny: 0.72,
    color: "#5ceeff",
    icon: "docks",
    shops: "Andy's Tech Vault",
    threat: "Crane Wrecker & GENERAL FANG"
  },
  {
    levelIndex: 3,
    code: "EASTSIDE FOUNDRY",
    name: "THE CLOCKWORK FACTORY",
    subtitle: "Socrates's Stolen Foundry",
    nx: 0.81, ny: 0.64,
    color: "#ffb84d",
    icon: "factory",
    shops: "Scrap & Repair • Brick Safehouse",
    threat: "Iron Mantis Walker & LORD RATCHET"
  },
  {
    levelIndex: 4,
    code: "ELLAY SKIES",
    name: "CALIBAN'S SKY-FORTRESS",
    subtitle: "Ironclad Airship Dreadnought",
    nx: 0.76, ny: 0.16,
    color: "#ff5c7a",
    icon: "sky",
    shops: "Airship Armory",
    threat: "OVERLORD GRIZZ & EMPEROR CALIBAN"
  },
  {
    levelIndex: 5,
    code: "TIME-WARP ZONE",
    name: "THE OVERGROWN TIME-WARP",
    subtitle: "Mutant Park & Ruined Mall",
    nx: 0.25, ny: 0.30,
    color: "#7eff4d",
    icon: "park",
    shops: "Quarantine Clinic",
    threat: "BARREL-CHUCKER TOAD & MORTAR-BACK TORTOISE"
  },
  {
    levelIndex: 6,
    code: "CITADEL CORE",
    name: "CITY HALL CITADEL SIEGE",
    subtitle: "Caliban's Supreme Stronghold",
    nx: 0.56, ny: 0.24,
    color: "#ffd166",
    icon: "citadel",
    shops: "Resistance Bazaar",
    threat: "RIOT-SHIELD LYNX & EMPEROR CALIBAN (FINALE)"
  }
];

const PROGRESS_STORAGE_KEY = "cc_story_ellay_warp_v1";

export function loadWarpProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { teleporterUnlocked: false, completedLevels: [] };
    const parsed = JSON.parse(raw);
    return {
      teleporterUnlocked: Boolean(parsed.teleporterUnlocked),
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : []
    };
  } catch {
    return { teleporterUnlocked: false, completedLevels: [] };
  }
}

export function saveWarpProgress(econ) {
  try {
    localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        teleporterUnlocked: Boolean(econ.teleporterUnlocked),
        completedLevels: Array.from(new Set(econ.completedLevels || []))
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function rollRandomScavengeItem(preferSellable = false) {
  const r = Math.random();
  let pool;
  if (preferSellable) {
    if (r < 0.45) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "junk");
    else if (r < 0.75) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "tech");
    else pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "relic");
  } else {
    if (r < 0.36) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "junk");
    else if (r < 0.60) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "tech");
    else if (r < 0.78) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "relic");
    else if (r < 0.87) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "aid");
    else if (r < 0.94) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "weapons");
    else pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "armor");
  }
  pool = pool.filter((i) => !i.cd);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollCrateScavengeLoot(hasPurifier = false) {
  const item = rollRandomScavengeItem(false);
  const baseVials = 4 + Math.floor(Math.random() * 8);
  const bonusVials = hasPurifier ? Math.ceil(baseVials * 1.5) : baseVials;
  return { item, bonusVials };
}

export function restockMerchantsForNewLevel(econ) {
  if (!econ || !econ.merchantVials) return;
  for (const [k, prof] of Object.entries(MERCHANT_PROFILES)) {
    const cur = econ.merchantVials[k] ?? 0;
    if (cur < prof.startVials) econ.merchantVials[k] = prof.startVials;
  }
}

export function createEconomyState() {
  const saved = loadWarpProgress();
  // Heroes start with Field Med Packs + 3 Steel Bobby Pins for cracking Syndicate Safes — earn all other loot by scavenging!
  const medPackDef = SCAVENGE_LOOT_TABLE.find((i) => i.id === "med_pack");
  const bobbyPinDef = SCAVENGE_LOOT_TABLE.find((i) => i.id === "bobby_pin");
  const starterItems = [];
  if (medPackDef) starterItems.push({ ...medPackDef, qty: 3 });
  if (bobbyPinDef) starterItems.push({ ...bobbyPinDef, qty: 3 });

  const merchantVials = {};
  const merchantBuyback = {};
  for (const [k, prof] of Object.entries(MERCHANT_PROFILES)) {
    merchantVials[k] = prof.startVials;
    merchantBuyback[k] = [];
  }

  return {
    vials: 12, // Balanced scarce starter Water Vials — scavenge & spend wisely on upgrades!
    items: starterItems,
    equippedArmor: null, // Wearable armor piece (Kevlar Plate, Titanium Guard, etc.) with live durability!
    bombs: { frag: 2, cryo: 1, emp: 1, napalm: 1, plasma: 1, glue: 2 },
    activeBomb: "frag",
    purchases: {},
    bonusDamage: 0,
    bonusMaxHp: 0,
    plasmaCoreTier: 0,
    nanoPlatingTier: 0,
    repulsorTier: 0,
    hasWingDrone: false,
    hasPhoenixCore: false,
    mods: [], // big upgrades owned this run: "pierce", "dash", "blast" (at most TUNE.upgradeSlots)
    hasPurifier: false,
    discoveredRelics: [],
    goldenCannonUnlocked: false,
    merchantVials,
    merchantBuyback,
    teleporterUnlocked: saved.teleporterUnlocked,
    completedLevels: saved.completedLevels
  };
}

// Rebalance scavenge sell values (~62%) once at module boot so loot feels meaningful rather than flooding players with free wealth!
for (const _it of SCAVENGE_LOOT_TABLE) {
  if (_it.id !== "bobby_pin" && !_it.cd && typeof _it.sellValue === "number") {
    _it.sellValue = Math.max(4, Math.round(_it.sellValue * 0.62));
  }
}

export function getAllRelicDefs() {
  return SCAVENGE_LOOT_TABLE.filter((i) => i.category === "relic" && !i.cd);
}

export function getBobbyPinCount(econ) {
  if (!econ || !econ.items) return 0;
  const it = econ.items.find((i) => i.id === "bobby_pin");
  return it ? (it.qty || 0) : 0;
}

export function consumeBobbyPin(econ) {
  if (!econ || !econ.items) return 0;
  removeLootItem(econ, "bobby_pin", 1);
  return getBobbyPinCount(econ);
}

export function getPackWeight(econ) {
  if (!econ || !econ.items) return 0;
  return econ.items.reduce((sum, it) => sum + (it.weight || 0.5) * (it.qty || 1), 0);
}

export function addLootItem(econ, itemDef, qty = 1) {
  if (!econ || !itemDef) return { justUnlockedGoldenCannon: false };
  const existing = econ.items.find((it) => it.id === itemDef.id);
  if (existing) {
    existing.qty += qty;
  } else {
    econ.items.push({ ...itemDef, qty });
  }
  let justUnlockedGoldenCannon = false;
  if (itemDef.category === "relic" && !itemDef.cd) {
    if (!Array.isArray(econ.discoveredRelics)) econ.discoveredRelics = [];
    if (!econ.discoveredRelics.includes(itemDef.id)) {
      econ.discoveredRelics.push(itemDef.id);
      const totalRelics = getAllRelicDefs().length;
      if (!econ.goldenCannonUnlocked && econ.discoveredRelics.length >= totalRelics) {
        econ.goldenCannonUnlocked = true;
        justUnlockedGoldenCannon = true;
      }
    }
  }
  return { justUnlockedGoldenCannon };
}

export function removeLootItem(econ, itemId, qty = 1) {
  const idx = econ.items.findIndex((it) => it.id === itemId);
  if (idx < 0) return null;
  const it = econ.items[idx];
  const removedQty = Math.min(qty, it.qty);
  it.qty -= removedQty;
  if (it.qty <= 0) econ.items.splice(idx, 1);
  return { ...it, qty: removedQty };
}

export function sellAllJunk(econ, storeId = "grizzly") {
  const key = resolveMerchantId(null, storeId);
  let earned = 0;
  let soldCount = 0;
  const sellableCats = new Set(["junk", "tech", "relic"]);
  const mVials = econ.merchantVials?.[key] ?? getMerchantProfile(key).startVials;
  let remainingMerchant = mVials;

  for (let i = econ.items.length - 1; i >= 0; i--) {
    const it = econ.items[i];
    // Never auto-sell Steel Bobby Pins during Sell All Salvage so players keep their lockpicks!
    if (!sellableCats.has(it.category) || it.id === "bobby_pin" || it.cd) continue;
    const totalVal = it.sellValue * it.qty;
    if (remainingMerchant <= 0) break;
    if (totalVal <= remainingMerchant) {
      earned += totalVal;
      soldCount += it.qty;
      remainingMerchant -= totalVal;
      pushMerchantBuyback(econ, key, it, it.qty);
      econ.items.splice(i, 1);
    } else {
      const canSell = Math.floor(remainingMerchant / it.sellValue);
      if (canSell > 0) {
        earned += canSell * it.sellValue;
        soldCount += canSell;
        remainingMerchant -= canSell * it.sellValue;
        pushMerchantBuyback(econ, key, it, canSell);
        it.qty -= canSell;
        if (it.qty <= 0) econ.items.splice(i, 1);
      }
    }
  }
  econ.vials += earned;
  if (econ.merchantVials) econ.merchantVials[key] = Math.max(0, remainingMerchant);
  return { earned, soldCount };
}

export function pushMerchantBuyback(econ, storeId, item, qty = 1) {
  const key = resolveMerchantId(null, storeId);
  if (!econ.merchantBuyback) econ.merchantBuyback = {};
  if (!econ.merchantBuyback[key]) econ.merchantBuyback[key] = [];
  const list = econ.merchantBuyback[key];
  const ex = list.find((b) => b.id === `bb_${item.id}`);
  if (ex) {
    ex.qty += qty;
  } else {
    list.unshift({
      ...item,
      id: `bb_${item.id}`,
      origId: item.id,
      price: item.sellValue,
      qty,
      isBuyback: true,
      stat: "SOLD ITEM (BUYBACK)"
    });
  }
}

export function getMerchantStock(econ, merchantId = "grizzly") {
  const key = resolveMerchantId(null, merchantId);
  const prof = MERCHANT_PROFILES[key] || MERCHANT_PROFILES.grizzly;
  const base = (prof.stock || []).map((it) => ({ ...it }));
  const sinks = [];

  // === HIGH-IMPACT CAMPAIGN MONEY SINKS (Escalating MK-I..V Permanent Upgrades & Tactical Companions!) ===
  if (econ) {
    // 1. Wingman Guardian Drone (Autonomous hovering companion that auto-zaps nearby thugs & intercepts bullets!)
    if (!econ.hasWingDrone && (key === "strider" || key === "brutus" || key === "roxie" || key === "mane")) {
      sinks.push({
        id: "sink_wing_drone",
        name: "🤖 WINGMAN GUARDIAN DRONE",
        category: "tech",
        rarity: "epic",
        art: "sonar_chip",
        colors: ["#5ceeff", "#ffd166", "#1a3b4f"],
        price: 95,
        weight: 0.0,
        stat: "AUTO-ZAPS ENEMIES + BLOCKS SHOTS",
        desc: "Deploys an autonomous hovering Freedom-Drone above your shoulder that auto-fires at nearby thugs and zaps incoming bullets!",
        effect: "unlock_wing_drone"
      });
    }

    // 2. Phoenix Auto-Revive Core (Life-saving auto-revive at 0 HP + 360° Repulsor Shockwave!)
    if (!econ.hasPhoenixCore && (key === "doc" || key === "grizzly" || key === "roxie" || key === "mane")) {
      sinks.push({
        id: "sink_phoenix_core",
        name: "🔥 PHOENIX AUTO-REVIVE CORE",
        category: "aid",
        rarity: "epic",
        art: "super_battery",
        colors: ["#ff9f2e", "#ffd166", "#5c1f0e"],
        price: 85,
        weight: 0.0,
        stat: "AUTO-REVIVE AT 70% HP + SHOCKWAVE",
        desc: "Emergency defibrillator core! If you ever fall to 0 HP, instantly revives you at 70% Health and blasts all surrounding enemies back!",
        effect: "unlock_phoenix_core"
      });
    }

    // 3. Repulsor Shockwave Capacitor MK I-III (Upgrades 360° 'GET BACK!' Anti-Swarm Blast!)
    const rTier = econ.repulsorTier || 0;
    if (rTier < 3 && (key === "brutus" || key === "roxie" || key === "strider" || key === "barnaby")) {
      const rPrices = [48, 92, 145];
      sinks.push({
        id: `sink_repulsor_${rTier + 1}`,
        name: `💥 REPULSOR CAPACITOR MK-${["I", "II", "III"][rTier]}`,
        category: "tech",
        rarity: "rare",
        art: "fusion_cell",
        colors: ["#5ceeff", "#ffae36", "#1f3247"],
        price: rPrices[rTier],
        weight: 0.0,
        stat: "+360° BLAST RADIUS, +1 DMG & FASTER RECHARGE",
        desc: "Supercharges your 360° 'GET BACK!' Repulsor Blast (C / Shift / Mid-Click / R3) to hurl surrounding swarms even farther and recharge faster!",
        effect: "upgrade_repulsor"
      });
    }

    // 4. Plasma Core Overclock MK I-V (Escalating permanent weapon firepower money sink!)
    const pTier = econ.plasmaCoreTier || 0;
    if (pTier < 5 && (key === "strider" || key === "roxie" || key === "sparks" || key === "mane")) {
      const pPrices = [45, 78, 118, 165, 220];
      sinks.push({
        id: `sink_plasma_core_${pTier + 1}`,
        name: `🔫 PLASMA CORE OVERCLOCK MK-${["I", "II", "III", "IV", "V"][pTier]}`,
        category: "weapons",
        rarity: pTier >= 2 ? "epic" : "rare",
        art: "plasma_barrel",
        colors: ["#ff6b57", "#5ceeff", "#2d1d47"],
        price: pPrices[pTier],
        weight: 0.0,
        stat: "PERMANENT +1 BLASTER DAMAGE",
        desc: "Military-grade accelerator coils! Permanently increases primary blaster damage across ALL Freedom Fighters for the entire campaign!",
        effect: "upgrade_plasma_core"
      });
    }

    // Big upgrades that change how you play. Only a couple fit in one run, so it is a real choice.
    const mods = econ.mods || [];
    if (mods.length < TUNE.upgradeSlots) {
      const slot = `BIG UPGRADE ${mods.length + 1} OF ${TUNE.upgradeSlots}`;
      const big = [
        ["pierce", ["strider", "roxie", "sparks", "mane"], "🎯 PIERCING ROUNDS", 70, "weapons", "plasma_barrel", ["#5ceeff", "#ffd166", "#1f3247"], "SHOTS GO THROUGH 3 VILLAINS", "Your shots punch through two villains and hit a third. Riot shields still stop them."],
        ["dash", ["grizzly", "doc", "barnaby", "bolt"], "💨 TWIN BOOST", 60, "tech", "super_battery", ["#8bf299", "#5ceeff", "#1b3b2b"], "DASH TWICE IN A ROW", "A second booster. Dash, then dash again right away, even in mid-air."],
        ["blast", ["brutus", "roxie", "mane", "bolt"], "🧨 BIG BOOM CORE", 65, "tech", "fusion_cell", ["#ff7b1a", "#ffd166", "#4a1d0e"], "EXPLOSIONS REACH 35% FARTHER", "Bombs, barrels, gas pumps and rockets all blow up bigger. Your own only, not theirs."]
      ];
      for (const [id, who, name, price, category, art, colors, stat, desc] of big) {
        if (who.includes(key) && !mods.includes(id)) sinks.unshift({ id: `mod_${id}`, name, category, rarity: "epic", art, colors, price, weight: 0, stat, desc: `${slot}. ${desc}`, effect: `mod_${id}` });
      }
    }

    // 5. Titan Nano-Plating MK I-V (Escalating permanent Max Armor HP money sink!)
    const nTier = econ.nanoPlatingTier || 0;
    if (nTier < 5 && (key === "brutus" || key === "doc" || key === "grizzly" || key === "mane")) {
      const nPrices = [40, 72, 110, 155, 205];
      sinks.push({
        id: `sink_nano_plating_${nTier + 1}`,
        name: `🛡️ TITAN NANO-PLATING MK-${["I", "II", "III", "IV", "V"][nTier]}`,
        category: "armor",
        rarity: nTier >= 2 ? "epic" : "rare",
        art: "shield_cell",
        colors: ["#4ce88a", "#5ceeff", "#1b3b2b"],
        price: nPrices[nTier],
        weight: 0.0,
        stat: "PERMANENT +2 MAX HP + FULL HEAL",
        desc: "Sub-dermal carbon-titanium weave! Permanently adds +2 Max Health pips and fully restores your health!",
        effect: "upgrade_nano_plating"
      });
    }
  }

  // Scrap & Repair specialists (Brutus, Bolt, Barnaby) offer live Armor Repair whenever your worn plate is damaged!
  const isRepairMechanic = key === "brutus" || key === "bolt" || key === "barnaby";
  if (isRepairMechanic && econ && econ.equippedArmor && econ.equippedArmor.durability < econ.equippedArmor.maxDurability) {
    const arm = econ.equippedArmor;
    const missing = arm.maxDurability - arm.durability;
    const cost = Math.max(6, missing * 5);
    sinks.unshift({
      id: "repair_worn_armor",
      name: `🔧 REPAIR ${arm.shortName} (${arm.durability}/${arm.maxDurability})`,
      category: "armor",
      rarity: "rare",
      art: "wrench",
      colors: ["#ffae36", "#5ceeff", "#2c3440"],
      price: cost,
      weight: 0.0,
      stat: `RESTORE ${arm.maxDurability}/${arm.maxDurability} DURABILITY`,
      desc: `Welds cracks & bolts fresh straps onto your worn ${arm.name} so it won't shatter and fall off in battle!`,
      effect: "repair_armor"
    });
  }
  const buybacks = (econ && econ.merchantBuyback && econ.merchantBuyback[key]) || [];
  return [...sinks, ...base, ...buybacks];
}
