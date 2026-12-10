// Fallout Pip-Boy Inspired Scavenge Loot, Inventory, Bottle Caps & Categorized Merchant Economy

export const SCAVENGE_LOOT_TABLE = [
  // JUNK — classic wasteland salvage you find in smashed crates & sell to merchants for Caps!
  { id: "desk_fan", name: "PRE-WAR DESK FAN", category: "junk", icon: "🌀", sellValue: 35, weight: 3.0, desc: "Prized for its copper motor coils and brass gears. Traders pay good Caps." },
  { id: "duct_tape", name: "MILITARY DUCT TAPE", category: "junk", icon: "🎞", sellValue: 28, weight: 0.5, desc: "Wasteland adhesive gold. Every repair shop buys this on sight." },
  { id: "pocket_watch", name: "GOLD POCKET WATCH", category: "junk", icon: "⏱", sellValue: 55, weight: 0.3, desc: "Intact pre-war timepiece pulled from the rubble. High trade value!" },
  { id: "copper_spool", name: "COPPER WIRING SPOOL", category: "junk", icon: "🔌", sellValue: 32, weight: 1.5, desc: "Clean braided copper wire salvaged from a busted street terminal." },
  { id: "radio_tube", name: "VACUUM RADIO TUBE", category: "junk", icon: "💡", sellValue: 45, weight: 0.4, desc: "Rare unbroken glass amplifier tube sought by Radio Free Wasteland." },
  { id: "clockwork_gear", name: "CLOCKWORK SERVO GEAR", category: "junk", icon: "⚙", sellValue: 48, weight: 1.2, desc: "Precision brass cog from one of Caliban's Syndicate machines." },
  { id: "aluminum_can", name: "ALUMINUM CANISTER", category: "junk", icon: "🥫", sellValue: 22, weight: 0.8, desc: "Lightweight aircraft-grade scrap metal." },
  { id: "holotape", name: "PRE-WAR HOLOTAPE", category: "junk", icon: "📼", sellValue: 38, weight: 0.2, desc: "Old city archive tape. Collectors at the Grand Bazaar love these." },

  // WEAPONS — rare salvaged weapon mods & parts (sell for huge Caps OR use for instant Super / Rapid!)
  { id: "plasma_barrel", name: "SALVAGED PLASMA BARREL", category: "weapons", icon: "🔫", sellValue: 68, weight: 2.4, useType: "rapid", useLabel: "OVERCLOCK GUN (18s)", desc: "High-grade plasma rifle barrel. Sell for 68 Caps OR install for 18s Triple Blaster!" },
  { id: "brass_coil", name: "HEAVY BRASS COIL", category: "weapons", icon: "⚡", sellValue: 74, weight: 2.0, useType: "mega", useLabel: "BOOST DMG 2× (18s)", desc: "Military cannon capacitor. Sell for 74 Caps OR slot for 18s 2× Damage!" },
  { id: "fusion_cell", name: "OVERCLOCKED FUSION CELL", category: "weapons", icon: "🔋", sellValue: 52, weight: 0.9, useType: "super", useLabel: "+50% SUPER CHARGE", desc: "Volatile Syndicate energy core. Sell for 52 Caps OR charge +50% Super Gauge!" },

  // AID — healing & recovery items (use anytime from Pip-Boy OR sell!)
  { id: "cram_tin", name: "CRAM RATION TIN", category: "aid", icon: "🍖", sellValue: 20, weight: 0.6, useType: "heal2", useLabel: "EAT (+2 HP)", desc: "Surprisingly edible pre-war spiced meat tin. Restores +2 HP." },
  { id: "purified_water", name: "PURIFIED WATER", category: "aid", icon: "💧", sellValue: 30, weight: 0.5, useType: "heal3", useLabel: "DRINK (+3 HP)", desc: "Rad-free filtered spring water. Restores +3 Armor HP." },
  { id: "stimpak_gel", name: "FIELD STIMPAK GEL", category: "aid", icon: "💉", sellValue: 45, weight: 0.2, useType: "heal5", useLabel: "INJECT (+5 HP)", desc: "Fast-acting Feather-Corps nano-mender. Restores +5 Armor HP." },

  // ARMOR — protective salvage (equip for instant Shield OR sell!)
  { id: "kevlar_plate", name: "SCRAP KEVLAR PLATE", category: "armor", icon: "🛡", sellValue: 48, weight: 2.2, useType: "shield1", useLabel: "EQUIP (+1 SHIELD)", desc: "Reinforced chest plate. Sell for 48 Caps OR strap on for +1 Energy Shield!" },
  { id: "servo_brace", name: "TITANIUM FEATHER GUARD", category: "armor", icon: "🦺", sellValue: 72, weight: 3.0, useType: "shield2", useLabel: "EQUIP (+2 SHIELD)", desc: "Heavy Syndicate alloy guard. Sell for 72 Caps OR equip for +2 Shield Charges!" }
];

export const MERCHANT_CATALOG = [
  // WEAPONS
  {
    id: "buy_rapid",
    name: "OVERDRIVE PLASMA COIL",
    category: "weapons",
    icon: "⚡",
    price: 60,
    stat: "TRIPLE BLASTER (30s)",
    desc: "Bolts onto your rifle for 30 seconds of blazing 3-way rapid plasma fire!",
    effect: "rapid"
  },
  {
    id: "buy_mega",
    name: "2× SUPER POWER CORE",
    category: "weapons",
    icon: "🔥",
    price: 80,
    stat: "2× DMG + SPEED (30s)",
    desc: "Overcharges your shots and punches to DOUBLE damage plus sprint boost for 30s!",
    effect: "mega"
  },
  {
    id: "buy_super_cell",
    name: "FUSION SUPER BATTERY",
    category: "weapons",
    icon: "🔋",
    price: 70,
    stat: "+65% SUPER GAUGE",
    desc: "Instantly surges your Signature Hero Super Move gauge by +65%!",
    effect: "super65"
  },
  {
    id: "buy_perm_dmg",
    name: "MK-IV RIFLED BARREL MOD",
    category: "weapons",
    icon: "🔫",
    price: 145,
    stat: "PERMANENT +1 BULLET DMG",
    desc: "Precision-machined barrel upgrade. Permanently adds +1 damage to every shot this run!",
    effect: "perm_dmg",
    maxPurchases: 2
  },

  // AID
  {
    id: "buy_water",
    name: "PURIFIED WATER",
    category: "aid",
    icon: "💧",
    price: 25,
    stat: "RESTORE +3 HP",
    desc: "Crisp radiation-free water bottled by the Resistance. Restores +3 Armor HP right away.",
    effect: "heal3"
  },
  {
    id: "buy_tonic",
    name: "RAD-TONIC ELIXIR",
    category: "aid",
    icon: "🧪",
    price: 48,
    stat: "FULL HP HEAL",
    desc: "Grizzly's famous high-octane blend. Restores 100% of your Armor HP immediately!",
    effect: "heal_full"
  },
  {
    id: "buy_stimpak_pack",
    name: "2× FIELD STIMPAK PACK",
    category: "aid",
    icon: "💉",
    price: 65,
    stat: "ADD 2 STIMPAKS TO PACK",
    desc: "Stashes 2 Field Stimpak Gels (+5 HP each) into your Pip-Pack for emergency healing anywhere!",
    effect: "give_stimpaks"
  },

  // ARMOR
  {
    id: "buy_shield",
    name: "KINETIC SHIELD CELL",
    category: "armor",
    icon: "🛡",
    price: 55,
    stat: "+2 ENERGY SHIELDS",
    desc: "Projects a glowing green energy field that completely absorbs 2 enemy hits!",
    effect: "shield2"
  },
  {
    id: "buy_max_hp",
    name: "REINFORCED FEATHER-PLATE",
    category: "armor",
    icon: "🦺",
    price: 125,
    stat: "PERMANENT +2 MAX HP",
    desc: "Heavy titanium-weave combat vest. Permanently increases Max Armor HP by +2 & heals full!",
    effect: "perm_hp",
    maxPurchases: 2
  }
];

export function rollCrateScavengeLoot() {
  // Weighted toward fun sellable JUNK (55%), AID (20%), WEAPONS (15%), ARMOR (10%)
  const r = Math.random();
  let pool;
  if (r < 0.55) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "junk");
  else if (r < 0.75) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "aid");
  else if (r < 0.90) pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "weapons");
  else pool = SCAVENGE_LOOT_TABLE.filter((i) => i.category === "armor");
  const item = pool[Math.floor(Math.random() * pool.length)];
  const bonusCaps = 8 + Math.floor(Math.random() * 14);
  return { item, bonusCaps };
}

export function createEconomyState() {
  return {
    caps: 75,
    items: [
      // Start every hero with 1 Cram Tin and 1 Pre-War Desk Fan so the Pip-Boy feels alive immediately!
      { ...SCAVENGE_LOOT_TABLE.find((i) => i.id === "cram_tin"), qty: 1 },
      { ...SCAVENGE_LOOT_TABLE.find((i) => i.id === "desk_fan"), qty: 1 }
    ],
    purchases: {},
    bonusDamage: 0,
    bonusMaxHp: 0
  };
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
  it.qty -= qty;
  if (it.qty <= 0) econ.items.splice(idx, 1);
  return it;
}

export function sellAllJunk(econ) {
  let earned = 0;
  let soldCount = 0;
  for (let i = econ.items.length - 1; i >= 0; i--) {
    const it = econ.items[i];
    if (it.category === "junk") {
      earned += it.sellValue * it.qty;
      soldCount += it.qty;
      econ.items.splice(i, 1);
    }
  }
  econ.caps += earned;
  return { earned, soldCount };
}
