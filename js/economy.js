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

  // === AID & RATIONS (3 items — use anytime OR sell!) ===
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

  // === ARMOR SALVAGE (2 items — equip OR sell!) ===
  {
    id: "kevlar_plate", name: "SCRAP KEVLAR PLATE", category: "armor", rarity: "uncommon",
    art: "kevlar_plate", colors: ["#5fa8ff", "#2e4466", "#ffd166"],
    sellValue: 26, weight: 2.2, useType: "shield1", useLabel: "EQUIP (+1 SHIELD)",
    desc: "Reinforced chest armor plate. Sell for 26 Vials OR strap on for +1 Energy Shield!"
  },
  {
    id: "servo_brace", name: "TITANIUM FEATHER GUARD", category: "armor", rarity: "rare",
    art: "armor_vest", colors: ["#4ce88a", "#5fa8ff", "#243447"],
    sellValue: 38, weight: 3.0, useType: "shield2", useLabel: "EQUIP (+2 SHIELD)",
    desc: "Heavy Syndicate alloy chest guard. Sell for 38 Vials OR equip for +2 Shield Charges!"
  }
];

export const BOMB_ORDER = ["frag", "cryo", "emp", "napalm"];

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
  }
};

// Full-Color Merchant Store Stock (priced in precious Water Vials 💧!)
export const MERCHANT_CATALOG = [
  // THROWABLE BOMBS (4 distinct tactical bomb 3-packs — throw with LT / G, swap with D-Pad ↑↓ / Q!)
  {
    id: "buy_bomb_frag",
    name: "3× FRAG GRENADES",
    category: "weapons",
    rarity: "common",
    art: "bomb_frag",
    colors: ["#ff5c4d", "#ffd166", "#3d221c"],
    price: 12,
    weight: 1.5,
    stat: "+3 FRAG BOMBS (HEAVY BLAST)",
    desc: "Classic high-explosive shrapnel grenades. Throw with LT (or G) to blast crowds, crates & fuel barrels!",
    effect: "bomb_frag",
    stores: ["all"]
  },
  {
    id: "buy_bomb_cryo",
    name: "3× CRYO FREEZE BOMBS",
    category: "weapons",
    rarity: "uncommon",
    art: "bomb_cryo",
    colors: ["#5ceeff", "#a5f3fc", "#1a3b4f"],
    price: 16,
    weight: 1.5,
    stat: "+3 CRYO BOMBS (FREEZE 4.5s)",
    desc: "Freezes Syndicate thugs in solid blocks of ice for 4.5 seconds! Frozen foes take +50% bonus shatter damage.",
    effect: "bomb_cryo",
    stores: ["all"]
  },
  {
    id: "buy_bomb_emp",
    name: "3× EMP SHOCK BOMBS",
    category: "weapons",
    rarity: "rare",
    art: "bomb_emp",
    colors: ["#c77dff", "#5ceeff", "#2d1d47"],
    price: 18,
    weight: 1.5,
    stat: "+3 EMP BOMBS (STUN + 2× BOT DMG)",
    desc: "Short-circuits enemies for 4s, deals 2× DMG to drones, spiders & mechs, and erases enemy bullets!",
    effect: "bomb_emp",
    stores: ["all"]
  },
  {
    id: "buy_bomb_napalm",
    name: "3× NAPALM FIREBOMBS",
    category: "weapons",
    rarity: "rare",
    art: "bomb_napalm",
    colors: ["#ff9f2e", "#ff5c4d", "#4a2414"],
    price: 20,
    weight: 1.5,
    stat: "+3 NAPALM BOMBS (FIRE POOL)",
    desc: "Shatters into a 5-second blazing napalm zone along the asphalt that ignites enemies for heavy burn DMG!",
    effect: "bomb_napalm",
    stores: ["all"]
  },
  {
    id: "buy_rapid",
    name: "OVERDRIVE PLASMA COIL",
    category: "weapons",
    rarity: "rare",
    art: "plasma_barrel",
    colors: ["#38e8ff", "#ffae36", "#2c3d4f"],
    price: 34,
    weight: 2.0,
    stat: "TRIPLE BLASTER (30s)",
    desc: "Bolts onto your weapon for 30 seconds of blazing 3-way rapid plasma fire!",
    effect: "rapid",
    stores: ["all"]
  },
  {
    id: "buy_mega",
    name: "2× SUPER POWER CORE",
    category: "weapons",
    rarity: "rare",
    art: "brass_coil",
    colors: ["#ff6b3d", "#ffd166", "#422418"],
    price: 44,
    weight: 2.2,
    stat: "2× DMG + SPEED (30s)",
    desc: "Overcharges shots and punches to DOUBLE damage plus sprint boost for 30s!",
    effect: "mega",
    stores: ["all"]
  },
  {
    id: "buy_super_cell",
    name: "FUSION SUPER BATTERY",
    category: "weapons",
    rarity: "uncommon",
    art: "fusion_cell",
    colors: ["#4ce88a", "#38e8ff", "#1c382c"],
    price: 38,
    weight: 1.0,
    stat: "+65% SUPER GAUGE",
    desc: "Instantly surges your Signature Hero Super Move gauge by +65%!",
    effect: "super65",
    stores: ["all"]
  },
  {
    id: "buy_perm_dmg",
    name: "MK-IV RIFLED BARREL MOD",
    category: "weapons",
    rarity: "epic",
    art: "rifled_barrel",
    colors: ["#ff5c7a", "#ffd166", "#2b3240"],
    price: 75,
    weight: 2.6,
    stat: "PERMANENT +1 SHOT DMG",
    desc: "Precision-machined barrel upgrade. Permanently adds +1 damage to every shot this run!",
    effect: "perm_dmg",
    maxPurchases: 2,
    stores: ["all"]
  },
  {
    id: "buy_water",
    name: "CHILLED SPRING CANTEEN",
    category: "aid",
    rarity: "common",
    art: "canteen",
    colors: ["#38e8ff", "#7eefff", "#1f4763"],
    price: 14,
    weight: 0.6,
    stat: "RESTORE +3 HP",
    desc: "Crisp radiation-free mountain water. Restores +3 Armor HP right away.",
    effect: "heal3",
    stores: ["all"]
  },
  {
    id: "buy_tonic",
    name: "GRIZZLY'S RAD-TONIC",
    category: "aid",
    rarity: "uncommon",
    art: "rad_tonic",
    colors: ["#ffae36", "#53eb8e", "#542a16"],
    price: 26,
    weight: 0.5,
    stat: "FULL HP RESTORE",
    desc: "The Rusty Tap's famous high-octane blend. Restores 100% of your Armor HP immediately!",
    effect: "heal_full",
    stores: ["all"]
  },
  {
    id: "buy_stimpak_pack",
    name: "2× FIELD STIMPAK PACK",
    category: "aid",
    rarity: "rare",
    art: "stimpak",
    colors: ["#ff5252", "#38e8ff", "#eef5fc"],
    price: 36,
    weight: 0.4,
    stat: "STASH 2 STIMPAKS IN PACK",
    desc: "Adds 2 Field Stimpak Injectors (+5 HP each) into your Phone Pack for anytime healing!",
    effect: "give_stimpaks",
    stores: ["all"]
  },
  {
    id: "buy_shield",
    name: "KINETIC SHIELD CELL",
    category: "armor",
    rarity: "uncommon",
    art: "shield_cell",
    colors: ["#4ce88a", "#38e8ff", "#1a3b2c"],
    price: 30,
    weight: 1.5,
    stat: "+2 ENERGY SHIELDS",
    desc: "Projects a glowing emerald barrier that completely absorbs 2 enemy hits!",
    effect: "shield2",
    stores: ["all"]
  },
  {
    id: "buy_max_hp",
    name: "REINFORCED FEATHER-VEST",
    category: "armor",
    rarity: "epic",
    art: "armor_vest",
    colors: ["#5fa8ff", "#ffd166", "#1d2d45"],
    price: 68,
    weight: 3.4,
    stat: "PERMANENT +2 MAX HP",
    desc: "Heavy titanium-weave combat vest. Permanently adds +2 Max Armor HP & heals full!",
    effect: "perm_hp",
    maxPurchases: 2,
    stores: ["all"]
  },
  {
    id: "buy_water_purifier",
    name: "PORTABLE WATER DISTILLER",
    category: "tech",
    rarity: "epic",
    art: "purifier",
    colors: ["#38e8ff", "#ffd166", "#234a5e"],
    price: 55,
    weight: 2.5,
    stat: "+50% EXTRA VIALS ON LOOT",
    desc: "Clips onto your belt and distills extra clean Water Vials from every crate & enemy!",
    effect: "perm_purifier",
    maxPurchases: 1,
    stores: ["all"]
  }
];

export const MERCHANT_PROFILES = {
  tavern: { merchantName: "GRIZZLY", shopTitle: "THE RUSTY TAP BARTER", startVials: 320, accent: "#ff9f2e" },
  supply: { merchantName: "BARNABY", shopTitle: "METRO SUPPLY & TRADE", startVials: 480, accent: "#5ceeff" },
  clinic: { merchantName: "DOC FEATHERSTONE", shopTitle: "COUNTY CLINIC & CHEMS", startVials: 360, accent: "#67e878" },
  repair: { merchantName: "SPARKS", shopTitle: "SCRAP & REPAIR GARAGE", startVials: 420, accent: "#ffae36" },
  bazaar: { merchantName: "ROXY", shopTitle: "ELLAY GRAND BAZAAR", startVials: 560, accent: "#45e6a8" },
  armory: { merchantName: "SERGEANT BOLT", shopTitle: "ARMORY & AMMO VAULT", startVials: 500, accent: "#ff5c7a" },
  outpost: { merchantName: "TRADER VEX", shopTitle: "SECTOR 07 OUTPOST", startVials: 380, accent: "#ffd166" },
  bunker: { merchantName: "QUARTERMASTER", shopTitle: "RESISTANCE SAFEHOUSE", startVials: 340, accent: "#ffb84d" }
};

export const ELLAY_DISTRICTS = [
  {
    levelIndex: 0,
    code: "SECTOR 07",
    name: "DOWNTOWN ELLAY",
    subtitle: "Ashes of Sector 07",
    nx: 0.49, ny: 0.45,
    color: "#ff9f2e",
    icon: "city",
    shops: "Rusty Tap • Metro Supply • County Clinic • Scrap Garage",
    threat: "Ratini Titan Mech & Mecha-Caliban MK-IV"
  },
  {
    levelIndex: 1,
    code: "ELLAY METRO",
    name: "THE FLOODED SUBWAYS",
    subtitle: "Neon Metro & Toxic Tunnels",
    nx: 0.37, ny: 0.61,
    color: "#45e6a8",
    icon: "subway",
    shops: "Underground Grand Bazaar • Subway Armory",
    threat: "Tunnel Crusher & Subway Drill-Titan"
  },
  {
    levelIndex: 2,
    code: "SCRAP HARBOR",
    name: "SHADOW-CAT DOCKS",
    subtitle: "Midnight Storm Shipyard",
    nx: 0.22, ny: 0.77,
    color: "#5ceeff",
    icon: "docks",
    shops: "Dockside Rusty Tap • Harbor Scrap & Repair",
    threat: "Harbor Crane Wrecker & Ironclad Gunboat"
  },
  {
    levelIndex: 3,
    code: "EASTSIDE FOUNDRY",
    name: "THE CLOCKWORK FACTORY",
    subtitle: "Socrates's Stolen Foundry",
    nx: 0.73, ny: 0.56,
    color: "#ffb84d",
    icon: "factory",
    shops: "Foundry Brick Safehouse • Foundry Clinic",
    threat: "The Iron Mantis & Clockwork Titan Golem"
  },
  {
    levelIndex: 4,
    code: "ELLAY SKIES",
    name: "CALIBAN'S SKY-FORTRESS",
    subtitle: "Ironclad Airship Dreadnought",
    nx: 0.77, ny: 0.23,
    color: "#ff5c7a",
    icon: "sky",
    shops: "Airship Armory • Stowaway Crew Bazaar",
    threat: "Emperor Caliban — Final Exo-Titan"
  }
];

const PROGRESS_STORAGE_KEY = "cc_game_ellay_warp_v1";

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
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollCrateScavengeLoot(hasPurifier = false) {
  const item = rollRandomScavengeItem(false);
  const baseVials = 4 + Math.floor(Math.random() * 8);
  const bonusVials = hasPurifier ? Math.ceil(baseVials * 1.5) : baseVials;
  return { item, bonusVials };
}

export function createEconomyState() {
  const saved = loadWarpProgress();
  const starterIds = ["desk_fan", "holotape", "sunglasses", "cram_tin"];
  const starterItems = starterIds
    .map((id) => SCAVENGE_LOOT_TABLE.find((i) => i.id === id))
    .filter(Boolean)
    .map((it) => ({ ...it, qty: 1 }));

  const merchantVials = {};
  const merchantBuyback = {};
  for (const [k, prof] of Object.entries(MERCHANT_PROFILES)) {
    merchantVials[k] = prof.startVials;
    merchantBuyback[k] = [];
  }

  return {
    vials: 45, // Clean Water Vials — the scarce currency of post-nuclear Ellay!
    items: starterItems,
    bombs: { frag: 4, cryo: 3, emp: 3, napalm: 2 },
    activeBomb: "frag",
    purchases: {},
    bonusDamage: 0,
    bonusMaxHp: 0,
    hasPurifier: false,
    merchantVials,
    merchantBuyback,
    teleporterUnlocked: saved.teleporterUnlocked,
    completedLevels: saved.completedLevels
  };
}

export function getPackWeight(econ) {
  if (!econ || !econ.items) return 0;
  return econ.items.reduce((sum, it) => sum + (it.weight || 0.5) * (it.qty || 1), 0);
}

export function addLootItem(econ, itemDef, qty = 1) {
  if (!econ || !itemDef) return;
  const existing = econ.items.find((it) => it.id === itemDef.id);
  if (existing) {
    existing.qty += qty;
  } else {
    econ.items.push({ ...itemDef, qty });
  }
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

export function sellAllJunk(econ, storeId = "tavern") {
  let earned = 0;
  let soldCount = 0;
  const sellableCats = new Set(["junk", "tech", "relic"]);
  const mVials = econ.merchantVials?.[storeId] ?? 500;
  let remainingMerchant = mVials;

  for (let i = econ.items.length - 1; i >= 0; i--) {
    const it = econ.items[i];
    if (!sellableCats.has(it.category)) continue;
    const totalVal = it.sellValue * it.qty;
    if (remainingMerchant <= 0) break;
    if (totalVal <= remainingMerchant) {
      earned += totalVal;
      soldCount += it.qty;
      remainingMerchant -= totalVal;
      pushMerchantBuyback(econ, storeId, it, it.qty);
      econ.items.splice(i, 1);
    } else {
      const canSell = Math.floor(remainingMerchant / it.sellValue);
      if (canSell > 0) {
        earned += canSell * it.sellValue;
        soldCount += canSell;
        remainingMerchant -= canSell * it.sellValue;
        pushMerchantBuyback(econ, storeId, it, canSell);
        it.qty -= canSell;
        if (it.qty <= 0) econ.items.splice(i, 1);
      }
    }
  }
  econ.vials += earned;
  if (econ.merchantVials) econ.merchantVials[storeId] = Math.max(0, remainingMerchant);
  return { earned, soldCount };
}

export function pushMerchantBuyback(econ, storeId, item, qty = 1) {
  if (!econ.merchantBuyback) econ.merchantBuyback = {};
  if (!econ.merchantBuyback[storeId]) econ.merchantBuyback[storeId] = [];
  const list = econ.merchantBuyback[storeId];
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

export function getMerchantStock(econ, storeId = "tavern") {
  const base = MERCHANT_CATALOG.map((it) => ({ ...it }));
  const buybacks = (econ && econ.merchantBuyback && econ.merchantBuyback[storeId]) || [];
  return [...base, ...buybacks];
}
