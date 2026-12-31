// Steam-Cloud-Ready Persistent Campaign Save & Desktop Bridge Adapter
// Mirrors clean JSON between localStorage (Web/iOS/Android) and window.steamBridge / window.electronAPI (Steam PC/Mac/Deck).

const CAMPAIGN_SAVE_KEY = "cc_story_campaign_save_v1" /* its own save, so it never touches the original game */;
export const SAVE_SCHEMA_VERSION = 1;

export function isDesktopApp() {
  return Boolean(
    typeof window !== "undefined" &&
    (window.steamBridge || window.electronAPI)
  );
}

export function quitDesktopApp() {
  try {
    if (window.steamBridge && typeof window.steamBridge.quit === "function") {
      window.steamBridge.quit();
      return true;
    }
    if (window.electronAPI && typeof window.electronAPI.quit === "function") {
      window.electronAPI.quit();
      return true;
    }
  } catch {}
  return false;
}

// Anything that survives JSON (numbers, flags, text, lists). Drops functions and pictures.
function plain(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (typeof v === "function" || v === undefined) continue;
    if (typeof v === "number" && !Number.isFinite(v)) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) continue; // the known objects are written out below
    out[k] = v;
  }
  return out;
}

export function serializeCampaignState(state) {
  if (!state) return null;
  const econ = state.econ || {};
  const lp = state.lockpick || {};
  return {
    schema: SAVE_SCHEMA_VERSION,
    savedAt: Date.now(),
    levelIndex: Math.max(0, Math.min(7, Number(state.levelIndex) || 0)),
    stage: state.saveStage || (state.flight && !state.flight.tower ? (state.flight.ring ? "ring" : state.flight.mech ? "mech" : state.flight.climb ? "climb" : state.flight.sea ? "sea" : { 3: "boat", 7: "grounded" }[state.flight.num] || "") : ""),
    climbFloor: state.flight && (state.flight.climb || state.flight.grounded || state.flight.ring || state.flight.sea) ? Math.max(0, Number(state.flight.dist) || 0) : 0,
    selectedHero: state.selectedHero || "cockatoo",
    checkpointX: Math.max(120, Math.round(Number(state.checkpointX) || 160)),
    checkpointY: Math.round(Number(state.checkpointY) || 560),
    score: Math.max(0, Math.round(Number(state.score) || 0)),
    kills: Math.max(0, Math.round(Number(state.kills) || 0)),
    maxCombo: Math.max(1, Math.round(Number(state.maxCombo) || 1)),
    badges: Math.max(0, Math.min(5, Math.round(Number(state.badges) || 0))),
    runTime: Math.max(0, Math.round(Number(state.runTime) || 0)),
    econ: {
      ...plain(econ), // every upgrade, including ones added later
      vials: Math.max(0, Math.round(Number(econ.vials) || 0)),
      items: Array.isArray(econ.items) ? econ.items.map((it) => ({ ...it })) : [],
      equippedArmor: econ.equippedArmor ? { ...econ.equippedArmor } : null,
      bombs: econ.bombs ? { ...econ.bombs } : { frag: 2, cryo: 1, emp: 1, napalm: 1, plasma: 1, glue: 2 },
      activeBomb: econ.activeBomb || "frag",
      purchases: econ.purchases ? { ...econ.purchases } : {},
      bonusDamage: Number(econ.bonusDamage) || 0,
      bonusMaxHp: Number(econ.bonusMaxHp) || 0,
      hasPurifier: Boolean(econ.hasPurifier),
      // Upgrades the player paid for. These used to be lost on CONTINUE.
      mods: Array.isArray(econ.mods) ? [...econ.mods] : [],
      plasmaCoreTier: Number(econ.plasmaCoreTier) || 0,
      nanoPlatingTier: Number(econ.nanoPlatingTier) || 0,
      repulsorTier: Number(econ.repulsorTier) || 0,
      hasWingDrone: Boolean(econ.hasWingDrone),
      hasPhoenixCore: Boolean(econ.hasPhoenixCore),
      goldenCannonUnlocked: Boolean(econ.goldenCannonUnlocked),
      discoveredRelics: Array.isArray(econ.discoveredRelics) ? [...econ.discoveredRelics] : [],
      merchantVials: econ.merchantVials ? { ...econ.merchantVials } : {},
      merchantBuyback: econ.merchantBuyback ? JSON.parse(JSON.stringify(econ.merchantBuyback)) : {},
      teleporterUnlocked: Boolean(econ.teleporterUnlocked),
      completedLevels: Array.isArray(econ.completedLevels) ? [...econ.completedLevels] : []
    },
    lockpick: {
      picksSolvedCount: Math.max(0, Number(lp.picksSolvedCount) || 0),
      paperclips: Math.max(1, Number(lp.paperclips) || 8)
    }
  };
}

export function saveCampaignProgress(state) {
  const payload = serializeCampaignState(state);
  if (!payload) return false;
  try {
    const json = JSON.stringify(payload);
    window.localStorage.setItem(CAMPAIGN_SAVE_KEY, json);
    if (window.steamBridge && typeof window.steamBridge.writeSave === "function") {
      window.steamBridge.writeSave("campaign_slot_1.json", json);
    } else if (window.electronAPI && typeof window.electronAPI.writeSave === "function") {
      window.electronAPI.writeSave("campaign_slot_1.json", json);
    }
    return true;
  } catch {
    return false;
  }
}

export function loadCampaignSave() {
  try {
    let raw = null;
    if (window.steamBridge && typeof window.steamBridge.readSave === "function") {
      raw = window.steamBridge.readSave("campaign_slot_1.json");
    }
    if (!raw) {
      raw = window.localStorage.getItem(CAMPAIGN_SAVE_KEY);
    }
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || data.schema !== SAVE_SCHEMA_VERSION) return null;
    return data;
  } catch {
    return null;
  }
}

export function hasCampaignSave() {
  return Boolean(loadCampaignSave());
}

export function clearCampaignSave() {
  try {
    window.localStorage.removeItem(CAMPAIGN_SAVE_KEY);
    if (window.steamBridge && typeof window.steamBridge.deleteSave === "function") {
      window.steamBridge.deleteSave("campaign_slot_1.json");
    }
  } catch {}
}
