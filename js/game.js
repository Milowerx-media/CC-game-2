import { Street1 } from "./street1.js?v=580";
import { Rival } from "./rival.js?v=580";
import { startTeaching, teach, teachAgain, teaching } from "./teach.js?v=580";
import { drawRadio } from "./radio.js?v=580";
import { KO, SHEETS } from "./bosssheets.js?v=580";
import { KO_TIME, koPose } from "./bossanim.js?v=580";
import { drawStormRain, drawStormSky, storm, startStorm, stopStorm, updateStorm } from "./storm.js?v=580";
import { loadBossAnim } from "./bossanim.js?v=580";
import { Climb } from "./climb.js?v=580";
import { Grounded } from "./grounded.js?v=580";
import { Highrise, TOWERS, clearRoad, holdRoad } from "./highrise.js?v=580";
import { walkDepth } from "./depth.js?v=580";
import { Sylvan } from "./sylvan.js?v=580";
import { Showdown } from "./mech.js?v=580";
import { closerBeast, updateBeasts } from "./beasts.js?v=580";
import { GUNS, WHERE, gunHit, isGun, moveGun, takeGun } from "./arsenal.js?v=580";
import { SquadRun } from "./squadrun.js?v=580";
import { Briefing, BRIEFINGS } from "./briefing.js?v=580";
import { DrPinfeatherBoss, HobartBoss, bossPic } from "./syndicate.js?v=580";
import { PARTS, WHISPERS, partOf } from "./tower.js?v=580";
import { FREED, HIRED, setHired, updateFreed } from "./redeyes.js?v=580";
import { JoinScreen, seats, seated, padOf, SEATS, TAG_COLORS } from "./join.js?v=580";
import { AssetStore } from "./sprites.js?v=580";
import { sound } from "./audio.js?v=580";
import { HITS, TUNE, armBoss, askFreeze, heatOf, recordBest, runBoss, setCrew, setHeat, takeFreeze } from "./feel.js?v=580";
import { RECORDED_CLIPS, voices } from "./voices.js?v=580";
import { Reveal } from "./reveal.js?v=580";
import { Credits } from "./credits.js?v=580";
import { BARRELS } from "./barrels.js?v=580";
import { LockpickMinigame } from "./lockpick.js?v=580";
import { CodePuzzle, FusePuzzle } from "./puzzles.js?v=580";
import { SkyRun, FLIGHTS } from "./skyrun.js?v=580";
import { BoatRun } from "./boatrun.js?v=580";
import { RingBout } from "./ringbout.js?v=580";
import { hiPic } from "./hires.js?v=580";
import { Undersea, loadSea } from "./undersea.js?v=580";
import { HarborRide, preloadHarbor } from "./harborride.js?v=580";
import { LevelCuts } from "./levelcuts.js?v=580";
import { DEV, DevTools } from "./devmode.js?v=580";
import {
  ARENA_LEFT,
  ARENA_RIGHT,
  BOSS_TRIGGER_X,
  CAMPAIGN_LEVELS,
  LEVELS_SHOWN,
  GROUND_Y,
  MINIBOSS_ARENA_LEFT,
  MINIBOSS_ARENA_RIGHT,
  MINIBOSS_TRIGGER_X,
  WORLD_WIDTH,
  ZONES,
  createHallwayFloorData,
  createLevelData
} from "./level.js?v=580";
import {
  BarrelToadMiniBoss,
  CableTarantulaMiniBoss,
  Enemy,
  GeneralFangBoss,
  HERO_ROSTER,
  IronVultureBoss,
  LordRatchetBoss,
  MortarTortoiseBoss,
  OverlordGrizzMiniBoss,
  Player,
  RatiniMiniBoss,
  RiotLynxMiniBoss,
  SludgeGatorBoss,
  SparksWaspMiniBoss,
  TireBruiserMiniBoss,
  aabbOverlap
} from "./entities.js?v=580";
import { talkOpen } from "./beaks.js?v=580";
import { KINDS, steerMagic } from "./magic.js?v=580";
import { addHuts, blastGrids, heroMeetsBlocks, ledges, punchGrids, shotMeets, solidAt, villainMeetsBlocks } from "./blocks.js?v=580";
import { RaidPlan, buildRaid, burstDoor, hears, isCalm, raidThink, startAt, stunNear, updateRaid } from "./raid.js?v=580";
import { drawPlayer, FXManager, computeCameraZoomTransform, drawForegroundPass, drawWorldFX, isHazardActive, renderGame, setTalkCheck } from "./renderer.js?v=580";
import { ALBUMS, Jukebox, hasFoundCd, markCdFound } from "./jukebox.js?v=580";
import { createInteriorSession, renderDialoguePortrait, renderInterior, resetInteriorGifts, setNpcTalkCheck, interiorJump, updateInterior } from "./interior.js?v=580";
import {
  BOMB_CATALOG,
  BOMB_ORDER,
  CATEGORY_COLORS,
  ELLAY_DISTRICTS,
  SYLVAN_PIN,
  MERCHANT_CATALOG,
  MERCHANT_PROFILES,
  RARITY_COLORS,
  SCAVENGE_LOOT_TABLE,
  WEARABLE_ARMOR_DEFS,
  addLootItem,
  consumeBobbyPin,
  createEconomyState,
  getAllRelicDefs,
  getBobbyPinCount,
  getMerchantProfile,
  getMerchantStock,
  getPackWeight,
  pushMerchantBuyback,
  removeLootItem,
  resolveMerchantId,
  restockMerchantsForNewLevel,
  rollCrateScavengeLoot,
  rollRandomScavengeItem,
  saveWarpProgress,
  sellAllJunk
} from "./economy.js?v=580";
import { drawColorItemArt, drawEllayCityMap, drawPhoneRadsGauge, drawStatHeroPortrait, hitTestEllayMap } from "./phone_ui.js?v=580";
import { clearCampaignSave, isDesktopApp, loadCampaignSave, quitDesktopApp, saveCampaignProgress } from "./save.js?v=580";

export const GAME_VERSION = "v3.0.68";
// Automatic signature Freedom Fighter per campaign chapter (player can still manually choose or LB/Tab tag-swap anytime!)
const LEVEL_AUTO_HERO = ["cockatoo", "petra", "betto", "socrates", "cockatoo", "petra", "cockatoo"];
// Who has been saved so far. Playing alone you start with just the Captain: Betto from Level 2, Petra from Level 4, Socrates from Level 7. With friends everybody is there from the start.
const SAVED_AT = { cockatoo: "", betto: "SAVE HIM IN LEVEL 1", petra: "SAVE HER IN LEVEL 3", socrates: "SAVE HIM IN LEVEL 6" };
function openHeroes() {
  if (state.coopEnabled) return ["cockatoo", "petra", "socrates", "betto"];
  const i = state.levelIndex, f = state.mode === "title" ? null : state.flight, boat = f ? f.num === 3 && !f.sea && !f.tower : i === 2 && state.pickRide === "boat";
  return ["cockatoo", i > 0 && "betto", (i > 2 || (i === 2 && !boat)) && "petra", i > 3 && "socrates"].filter(Boolean);
}
const isOpen = (id) => openHeroes().includes(id);
const autoHeroFor = (i) => (isOpen(LEVEL_AUTO_HERO[i]) ? LEVEL_AUTO_HERO[i] : i === 1 ? "betto" : i === 3 ? "petra" : "cockatoo");
function syncLocks() { // the cards on the title screen
  for (const [id, el] of [["cockatoo", ui.selectCockatoo], ["petra", ui.selectPetra], ["socrates", ui.selectSocrates], ["betto", ui.selectBetto]]) { if (!el) continue; const shut = !isOpen(id), role = el.querySelector(".hero-role"); el.classList.toggle("locked", shut); el.setAttribute("aria-disabled", shut ? "true" : "false"); if (role) { if (!role.dataset.was) role.dataset.was = role.textContent; role.textContent = shut ? `KIDNAPPED! ${SAVED_AT[id]}` : role.dataset.was; } }
}

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

// UI elements
const ui = {
  hud: document.getElementById("hud"),
  portraitRing: document.getElementById("portrait-ring"),
  hudCallsign: document.getElementById("hud-callsign"),
  hpPips: document.getElementById("hp-pips"),
  wardRow: document.getElementById("ward-row"),
  wardPips: document.getElementById("ward-pips"),
  dashFill: document.getElementById("dash-fill"),
  superRow: document.getElementById("super-row"),
  superFill: document.getElementById("super-fill"),
  superReadyTag: document.getElementById("super-ready-tag"),
  zoneName: document.getElementById("zone-name"),
  hudLevelBadge: document.getElementById("hud-level-badge"),
  progressFill: document.getElementById("progress-fill"),
  badgeValue: document.getElementById("badge-value"),
  scoreValue: document.getElementById("score-value"),
  comboBadge: document.getElementById("combo-badge"),
  comboValue: document.getElementById("combo-value"),
  comboSub: document.getElementById("combo-sub"),
  comboTime: document.getElementById("combo-time"),
  heatGlow: document.getElementById("heat-glow"),
  powerupHud: document.getElementById("powerup-hud"),
  bossHud: document.getElementById("boss-hud"),
  bossTitle: document.getElementById("boss-title"),
  bossBarFill: document.getElementById("boss-bar-fill"),
  banner: document.getElementById("banner"),
  bannerSub: document.getElementById("banner-sub"),
  bannerMain: document.getElementById("banner-main"),
  saveToast: document.getElementById("save-toast"),
  hordePill: document.getElementById("horde-pill"),
  controlsStrip: document.getElementById("controls-strip"),
  gamepadStatus: document.getElementById("gamepad-status"),
  gamepadStatusText: document.getElementById("gamepad-status-text"),

  titleOverlay: document.getElementById("title-overlay"),
  pauseOverlay: document.getElementById("pause-overlay"),
  gameoverOverlay: document.getElementById("gameover-overlay"),
  victoryOverlay: document.getElementById("victory-overlay"),
  storyOverlay: document.getElementById("story-overlay"),
  scoresOverlay: document.getElementById("scores-overlay"),
  settingsOverlay: document.getElementById("settings-overlay"),

  btnContinueSave: document.getElementById("btn-continue-save"),
  btnStart: document.getElementById("btn-start"),
  btnSettingsTitle: document.getElementById("btn-settings-title"),
  btnHighscores: document.getElementById("btn-highscores"),
  btnQuitTitle: document.getElementById("btn-quit-title"),
  btnQuitPause: document.getElementById("btn-quit-pause"),
  btnClearSave: document.getElementById("btn-clear-save"),
  btnScoresClose: document.getElementById("btn-scores-close"),
  volMaster: document.getElementById("vol-master"),
  volMasterPct: document.getElementById("vol-master-pct"),
  volMusic: document.getElementById("vol-music"),
  volMusicPct: document.getElementById("vol-music-pct"),
  volSfx: document.getElementById("vol-sfx"),
  volSfxPct: document.getElementById("vol-sfx-pct"),
  volVoices: document.getElementById("vol-voices"),
  volVoicesPct: document.getElementById("vol-voices-pct"),
  setCrisp: document.getElementById("set-crisp"),
  setCrispVal: document.getElementById("set-crisp-val"),
  setBubbles: document.getElementById("set-bubbles"),
  setCaptions: document.getElementById("set-captions"),
  setCaptionsVal: document.getElementById("set-captions-val"),
  setBubblesVal: document.getElementById("set-bubbles-val"),
  setVoices: document.getElementById("set-voices"),
  setVoicesVal: document.getElementById("set-voices-val"),
  setMusic: document.getElementById("set-music"),
  setMusicVal: document.getElementById("set-music-val"),
  setSfx: document.getElementById("set-sfx"),
  setSfxVal: document.getElementById("set-sfx-val"),
  setZoom: document.getElementById("set-zoom"),
  setZoomVal: document.getElementById("set-zoom-val"),
  setTouch: document.getElementById("set-touch"),
  setTouchVal: document.getElementById("set-touch-val"),
  setDev: document.getElementById("set-dev"),
  setDevVal: document.getElementById("set-dev-val"),
  setFullscreen: document.getElementById("set-fullscreen"),
  setFullscreenVal: document.getElementById("set-fullscreen-val"),
  btnSettingsHud: document.getElementById("btn-settings-hud"),
  btnSettingsClose: document.getElementById("btn-settings-close"),
  scoresList: document.getElementById("scores-list"),
  levelSelect: document.getElementById("level-select"),
  levelBriefPreview: document.getElementById("level-brief-preview"),
  levelBriefText: document.getElementById("level-brief-text"),
  storyLevelBadge: document.getElementById("story-level-badge"),
  storyLevelTitle: document.getElementById("story-level-title"),
  storyStepCounter: document.getElementById("story-step-counter"),
  storyDossier: document.getElementById("story-dossier"),
  storyProblem: document.getElementById("story-problem"),
  storyObjective: document.getElementById("story-objective"),
  storyPortrait: document.getElementById("story-portrait"),
  storyEyebrow: document.getElementById("story-eyebrow"),
  storySpeaker: document.getElementById("story-speaker"),
  storyText: document.getElementById("story-text"),
  btnStoryNext: document.getElementById("btn-story-next"),
  btnStorySkip: document.getElementById("btn-story-skip"),
  selectCockatoo: document.getElementById("select-cockatoo"),
  selectPetra: document.getElementById("select-petra"),
  selectSocrates: document.getElementById("select-socrates"),
  selectBetto: document.getElementById("select-betto"),
  thumbCockatoo: document.getElementById("thumb-cockatoo"),
  thumbPetra: document.getElementById("thumb-petra"),
  thumbSocrates: document.getElementById("thumb-socrates"),
  thumbBetto: document.getElementById("thumb-betto"),
  btnCoopToggle: document.getElementById("btn-coop-toggle"),
  btnMapPause: document.getElementById("btn-map-pause"),
  btnCreditsPause: document.getElementById("btn-credits-pause"),
  btnPlayersPause: document.getElementById("btn-players-pause"),
  p2Hud: document.getElementById("p2-hud"),
  p2Callsign: document.getElementById("p2-callsign"),
  p2PadTag: document.getElementById("p2-pad-tag"),
  p2HpPips: document.getElementById("p2-hp-pips"),
  p2SuperFill: document.getElementById("p2-super-fill"),
  btnResume: document.getElementById("btn-resume"),
  btnSettingsPause: document.getElementById("btn-settings-pause"),
  btnVoicePause: document.getElementById("btn-voice-pause"),
  btnSwitchPause: document.getElementById("btn-switch-pause"),
  btnRestartPause: document.getElementById("btn-restart-pause"),
  btnTitlePause: document.getElementById("btn-title-pause"),
  btnCheckpoint: document.getElementById("btn-checkpoint"),
  btnSwitchGo: document.getElementById("btn-switch-go"),
  btnRestartGo: document.getElementById("btn-restart-go"),
  btnNextLevel: document.getElementById("btn-next-level"),
  btnPlayAgain: document.getElementById("btn-play-again"),
  btnSwitchVic: document.getElementById("btn-switch-vic"),
  btnMouse: document.getElementById("btn-mouse"),
  btnZoom: document.getElementById("btn-zoom"),
  btnTouchToggle: document.getElementById("btn-touch-toggle"),
  btnFullscreen: document.getElementById("btn-fullscreen"),
  btnMobileFs: document.getElementById("btn-mobile-fs"),
  mobileRotateTip: document.getElementById("mobile-rotate-tip"),
  btnRotateFs: document.getElementById("btn-rotate-fs"),
  touchControls: document.getElementById("touch-controls"),
  touchStickZone: document.getElementById("touch-stick-zone"),
  touchStickKnob: document.getElementById("touch-stick-knob"),
  touchBtnPause: document.getElementById("touch-btn-pause"),
  touchBtnTrade: document.getElementById("touch-btn-trade"),
  touchBtnInteract: document.getElementById("touch-btn-interact"),
  touchBtnSuper: document.getElementById("touch-btn-super"),
  touchBtnSwap: document.getElementById("touch-btn-swap"),
  touchBtnBomb: document.getElementById("touch-btn-bomb"),
  touchBtnBombSwap: document.getElementById("touch-btn-bomb-swap"),
  touchBtnDash: document.getElementById("touch-btn-dash"),
  touchBtnPunch: document.getElementById("touch-btn-punch"),
  touchBtnJump: document.getElementById("touch-btn-jump"),
  touchBtnShoot: document.getElementById("touch-btn-shoot"),
  btnVoice: document.getElementById("btn-voice"),
  btnMusic: document.getElementById("btn-music"),
  btnMute: document.getElementById("btn-mute"),
  btnPause: document.getElementById("btn-pause"),

  lockpickOverlay: document.getElementById("lockpick-overlay"),
  lockpickCanvas: document.getElementById("lockpick-canvas"),
  lockpickTipText: document.getElementById("lockpick-tip-text"),
  lockpickTier: document.getElementById("lockpick-tier"),
  lockpickClips: document.getElementById("lockpick-clips"),
  btnLockpickTurn: document.getElementById("btn-lockpick-turn"),
  btnLockpickExit: document.getElementById("btn-lockpick-exit"),

  goScore: document.getElementById("go-score"),
  goKills: document.getElementById("go-kills"),
  goCombo: document.getElementById("go-combo"),
  vicEyebrow: document.getElementById("vic-eyebrow"),
  vicHeading: document.getElementById("vic-heading"),
  vicScore: document.getElementById("vic-score"),
  vicKills: document.getElementById("vic-kills"),
  vicBadges: document.getElementById("vic-badges"),
  vicCombo: document.getElementById("vic-combo"),
  vicTime: document.getElementById("vic-time"),
  vicRank: document.getElementById("victory-rank"),

  dialogueBox: document.getElementById("dialogue-box"),
  dlgPortraitWrap: document.getElementById("dlg-portrait-wrap"),
  dlgPortrait: document.getElementById("dlg-portrait"),
  dlgName: document.getElementById("dlg-name"),
  dlgRole: document.getElementById("dlg-role"),
  dlgText: document.getElementById("dlg-text"),
  dlgTradeBtn: document.getElementById("dlg-trade-btn"),
  dlgRewardBtn: document.getElementById("dlg-reward-btn"),
  dlgNextBtn: document.getElementById("dlg-next-btn"),

  btnBombHud: document.getElementById("btn-bomb-hud"),
  bombHudIcon: document.getElementById("bomb-hud-icon"),
  bombHudName: document.getElementById("bomb-hud-name"),
  bombHudQty: document.getElementById("bomb-hud-qty"),
  btnPipboyHud: document.getElementById("btn-pipboy-hud"),
  btnMapHud: document.getElementById("btn-map-hud"),
  capsValue: document.getElementById("caps-value"),
  pipboyOverlay: document.getElementById("pipboy-overlay"),
  pipTitle: document.getElementById("pip-title"),
  pipCaps: document.getElementById("pip-caps"),
  btnPipClose: document.getElementById("btn-pip-close"),
  phoneNavTabs: document.getElementById("phone-nav-tabs"),
  phoneSubbar: document.getElementById("phone-subbar"),
  pipSellJunk: document.getElementById("pip-sell-junk"),
  pipCatTabs: document.getElementById("pip-cat-tabs"),
  phonePaneItems: document.getElementById("phone-pane-items"),
  phonePaneMap: document.getElementById("phone-pane-map"),
  phonePaneStat: document.getElementById("phone-pane-stat"),
  phonePaneRelics: document.getElementById("phone-pane-relics"),
  phoneRelicsBanner: document.getElementById("phone-relics-banner"),
  phoneRelicsGrid: document.getElementById("phone-relics-grid"),
  storySquadRow: document.getElementById("story-squad-row"),
  storyFaces: {
    cockatoo: document.getElementById("story-face-cockatoo"),
    petra: document.getElementById("story-face-petra"),
    socrates: document.getElementById("story-face-socrates"),
    betto: document.getElementById("story-face-betto")
  },
  phoneColPlayer: document.querySelector(".phone-col-player"),
  phoneColMerchant: document.getElementById("phone-col-merchant"),
  pipList: document.getElementById("pip-list"),
  pipMerchantList: document.getElementById("pip-merchant-list"),
  phonePackCount: document.getElementById("phone-pack-count"),
  phoneMerchantName: document.getElementById("phone-merchant-name"),
  phoneMerchantVials: document.getElementById("phone-merchant-vials"),
  phoneItemCanvas: document.getElementById("phone-item-canvas"),
  pipDetailName: document.getElementById("pip-detail-name"),
  pipDetailCat: document.getElementById("pip-detail-cat"),
  pipDetailWeight: document.getElementById("pip-detail-weight"),
  pipDetailStat: document.getElementById("pip-detail-stat"),
  pipDetailDesc: document.getElementById("pip-detail-desc"),
  pipDetailPrice: document.getElementById("pip-detail-price"),
  pipBtnPrimary: document.getElementById("pip-btn-primary"),
  pipBtnSellStack: document.getElementById("pip-btn-sell-stack"),
  pipBtnUse: document.getElementById("pip-btn-use"),
  pipToast: document.getElementById("pip-toast"),
  pipHeroStats: document.getElementById("pip-hero-stats"),
  phoneFootLeft: document.getElementById("phone-foot-left"),
  ellayMapCanvas: document.getElementById("ellay-map-canvas"),
  mapDistName: document.getElementById("map-dist-name"),
  mapDistSub: document.getElementById("map-dist-sub"),
  mapDistStatus: document.getElementById("map-dist-status"),
  mapDistShops: document.getElementById("map-dist-shops"),
  mapDistThreat: document.getElementById("map-dist-threat"),
  mapWarpDesc: document.getElementById("map-warp-desc"),
  btnMapTeleport: document.getElementById("btn-map-teleport"),
  phoneStatCards: document.getElementById("phone-stat-cards"),
  phoneRadsGauge: document.getElementById("phone-rads-gauge"),
  hwBtnTrade: document.getElementById("hw-btn-trade"),
  hwBtnInv: document.getElementById("hw-btn-inv"),
  hwBtnMap: document.getElementById("hw-btn-map")
};

const assets = new AssetStore();
const fx = new FXManager();

const lockpick = new LockpickMinigame({
  overlay: ui.lockpickOverlay,
  canvas: ui.lockpickCanvas,
  tipText: ui.lockpickTipText,
  tierEl: ui.lockpickTier,
  clipsEl: ui.lockpickClips,
  btnTurn: ui.btnLockpickTurn,
  btnExit: ui.btnLockpickExit
});

// v1.2: safes come in three kinds, dealt out in turn: lockpick, fuse box, code lock.
const safeDom = { overlay: ui.lockpickOverlay, canvas: ui.lockpickCanvas, tipText: ui.lockpickTipText, tierEl: ui.lockpickTier, clipsEl: ui.lockpickClips, btnTurn: ui.btnLockpickTurn, btnExit: ui.btnLockpickExit };
const fusePuzzle = new FusePuzzle(safeDom);
const codePuzzle = new CodePuzzle(safeDom);
window.setTimeout(() => { state.lockpick = lockpick; }, 0); // so the save file can see how many locks were picked
const LOCKPICK_BUTTON_TEXT = ui.btnLockpickTurn ? ui.btnLockpickTurn.textContent : "";
const SAFE_KINDS = ["lock", "fuse", "code"];
let nextSafeKind = 0;
let safeGame = lockpick; // whichever one is open right now

function openSafeLockpick(sf) {
  if (!sf || sf.cracked || state.mode !== "playing") return;
  if (state.doorWalk || state.hallTransition || state.levelCleared) return;
  if (state.horde && state.horde.active) return;
  if (!state.econ) state.econ = createEconomyState();
  const pinCount = getBobbyPinCount(state.econ);
  if (!sf.kind) sf.kind = SAFE_KINDS[nextSafeKind++ % SAFE_KINDS.length];
  safeGame = sf.kind === "fuse" ? fusePuzzle : sf.kind === "code" ? codePuzzle : lockpick;
  if (safeGame === lockpick && ui.btnLockpickTurn) ui.btnLockpickTurn.textContent = LOCKPICK_BUTTON_TEXT;
  if (safeGame === lockpick && pinCount <= 0) {
    sound.playUiSelect();
    if (state.player) {
      fx.addPopup(state.player.cx, state.player.y - 26, "📌 NO BOBBY PINS! BUY OR SCAVENGE!", "#ff6b57", 17);
    }
    showBanner("📌 BOBBY PIN REQUIRED!", "SCAVENGE STEEL BOBBY PINS FROM JUNK OR BUY THEM AT SHOPS TO PICK SAFES!", 2.8);
    return;
  }
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  input.shoot = false;
  input.mouseLeft = false;
  input.mouseRight = false;
  input.mouseShoot = false;
  input.spaceJumpHeld = false;
  resetTouchInputs();
  setMode("lockpick");
  safeGame.open(sf, {
    bobbyPins: pinCount,
    onBreakPin: () => {
      const rem = consumeBobbyPin(state.econ);
      if (rem <= 0) {
        showBanner("📌 OUT OF BOBBY PINS!", "YOUR LAST BOBBY PIN SNAPPED — SCAVENGE OR BUY MORE AT A SHOP!", 2.8);
      }
      return rem;
    },
    onRumble: (a, b, ms) => rumbleGamepad(a, b, ms),
    onClose: () => {
      if (state.mode === "lockpick") setMode("playing");
    },
    onUnlocked: (unlockedSafe, tier) => {
      if (unlockedSafe && !unlockedSafe.cracked && state.level) {
        unlockedSafe.cracked = true;
        const cx = unlockedSafe.x + unlockedSafe.w * 0.5;
        const cy = unlockedSafe.y + unlockedSafe.h * 0.5;
        const dropY = unlockedSafe.y + unlockedSafe.h;
        fx.addShockwave(cx, cy, 130, "#67e878");
        fx.burstDebris(cx, cy, 26, ["#ffd166", "#67e878", "#ffae36", "#ffffff"]);
        fx.shake(10, 0.25);
        addScore(tier ? tier.score : 500, cx, unlockedSafe.y - 20, "🔓 VAULT PICKED!");
        if (state.player) state.player.addSuper(25);

        // Everything in the safe goes straight in the pack, after each prize has had its moment on the reveal screen.
        const safeCd = rollMileZeroCd(0.15), rareItem = rollRandomScavengeItem(true), vials = tier ? tier.bonusVials : 18;
        const bType = BOMB_ORDER[Math.floor(Math.random() * BOMB_ORDER.length)], bDef = BOMB_CATALOG[bType];
        const at = state.player ? { x: state.player.cx, y: state.player.footY } : { x: cx, y: dropY };
        const give = [
          { ...at, kind: "loot", itemDef: rareItem, bonusVials: vials, lootColor: CATEGORY_COLORS[rareItem.category] || "#ffd166" },
          { ...at, kind: "bomb", bombType: bType, qty: 2, art: bDef.art, shortName: bDef.shortName, lootColor: bDef.color }
        ];
        const prizes = [
          { art: `assets/items/${rareItem.art}.png`, name: rareItem.name, desc: rareItem.desc, tag: String(rareItem.rarity || "rare").toUpperCase(), color: CATEGORY_COLORS[rareItem.category] || "#ffd166", big: true },
          { art: `assets/items/${bDef.art}.png`, name: `${bDef.name} x2`, desc: bDef.desc, tag: "BOMBS", color: bDef.color },
          { art: "assets/items/water_vial.png", name: `${vials} WATER VIALS`, desc: "Caliban poisoned the river, then opened a water stand. Clean water is rarer than gold now, so it became money.", tag: "VIALS", color: "#5ceeff" }
        ];
        if (safeCd) { give.push({ ...cdPickup(at.x, at.y, safeCd) }); prizes.push({ art: `assets/items/${safeCd.art}.png`, name: safeCd.name, desc: safeCd.desc, tag: "LEGENDARY", color: "#ffd166", big: true }); }
        const lvl = state.level;
        window.setTimeout(() => reveal.open({ safe: true, title: "FROM THE SAFE", prizes, done: () => { if (state.level === lvl && state.player) lvl.pickups.push(...give.map((g) => ({ ...g, x: state.player.cx, y: state.player.footY }))); } }), 0);
        triggerCampaignAutoSave("VAULT CRACKED");
      }
      setMode("playing");
    }
  });
}

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  aimUp: false,
  lockAim: false,
  shoot: false,
  gpLeft: false,
  gpRight: false,
  gpUp: false,
  gpDown: false,
  gpLockAim: false,
  gpAimActive: false,
  gpAimX: 0,
  gpAimY: 0,
  gpShoot: false,
  mouseLeft: false,
  mouseRight: false,
  mouseMid: false,
  mouseShoot: false,
  mouseAimActive: false,
  mouseScreenX: 640,
  mouseScreenY: 360,
  mouseWorldX: 640,
  mouseWorldY: 360,
  spaceJumpHeld: false,
  dashHeld: false,
  gpJumpHeld: false,
  gpDashHeld: false,
  touchLeft: false,
  touchRight: false,
  touchUp: false,
  touchDown: false,
  touchAimUp: false,
  touchJumpHeld: false,
  touchShoot: false,
  touchDashHeld: false,
  touchStickX: 0,
  touchStickY: 0
};

// Only auto-enable mobile touch pad on actual touch-primary mobile/tablet screens (prevents Steam Deck & touchscreen laptops from getting giant mobile buttons!)
let touchUiEnabled = Boolean(
  window.matchMedia && window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) <= 900
);
let pauseReturnMode = "playing";
let endOverlayFocusIdx = 0;
let lastTouchEventTime = 0;
let pendingStartOnReady = false;
let activeStickTouchId = null;

function resetTouchInputs() {
  activeStickTouchId = null;
  input.touchLeft = false;
  input.touchRight = false;
  input.touchUp = false;
  input.touchDown = false;
  input.touchAimUp = false;
  input.touchJumpHeld = false;
  input.touchShoot = false;
  input.touchDashHeld = false;
  input.touchStickX = 0;
  input.touchStickY = 0;
  if (ui.touchStickKnob) {
    ui.touchStickKnob.style.transform = "translate3d(0px, 0px, 0)";
  }
  document.querySelectorAll(".touch-btn.active, .touch-pill-btn.active").forEach((el) => {
    el.classList.remove("active");
  });
}

function syncTouchControlsVisibility() {
  if (ui.btnTouchToggle) {
    ui.btnTouchToggle.classList.toggle("active", touchUiEnabled);
  }
  const inInteriorDialogue = state.mode === "interior" && state.interior && state.interior.activeNpc;
  const showPad = touchUiEnabled && (state.mode === "playing" || (state.mode === "interior" && !inInteriorDialogue));
  if (ui.touchControls) {
    ui.touchControls.classList.toggle("hidden", !showPad);
  }
  const isPlaying = state.mode === "playing";
  const combatEls = [ui.touchBtnShoot, ui.touchBtnJump, ui.touchBtnPunch, ui.touchBtnBomb, ui.touchBtnBombSwap, ui.touchBtnDash, ui.touchBtnSuper, ui.touchBtnSwap];
  for (const el of combatEls) {
    if (el) el.classList.toggle("hidden", !(isPlaying || (el === ui.touchBtnJump && state.mode === "interior")) || (Boolean(state.sky) && el !== ui.touchBtnShoot && el !== ui.touchBtnJump && el !== ui.touchBtnDash && el !== ui.touchBtnSuper)); // no punching or shopping in mid-air
  }
  if (ui.mobileRotateTip) {
    const isPortraitPhone = touchUiEnabled && window.innerHeight > window.innerWidth && window.innerWidth <= 760;
    const showTip = isPortraitPhone && (state.mode === "playing" || state.mode === "interior");
    ui.mobileRotateTip.classList.toggle("hidden", !showTip);
  }
}

function syncTouchContextButtons() {
  if (!touchUiEnabled || !ui.touchControls) return;
  if (state.mode === "playing") {
    if (ui.touchBtnTrade) ui.touchBtnTrade.classList.add("hidden");
    if (ui.touchBtnInteract && state.sky && state.sky.press && (state.sky.home0 || state.sky.prompt)) { const q = state.sky.prompt; ui.touchBtnInteract.classList.remove("hidden", "safe-mode"); ui.touchBtnInteract.classList.toggle("idle-dim", !q); ui.touchBtnInteract.textContent = q ? "USE" : "..."; }
    else if (ui.touchBtnInteract && state.sky) ui.touchBtnInteract.classList.add("hidden");
    else if (ui.touchBtnInteract) {
      ui.touchBtnInteract.classList.remove("hidden");
      ui.touchBtnInteract.classList.toggle("safe-mode", Boolean(state.nearSafe));
      if (state.nearSafe) {
        ui.touchBtnInteract.classList.remove("idle-dim");
        ui.touchBtnInteract.textContent = "🔓 PICK SAFE";
      } else if (state.nearDoor) {
        ui.touchBtnInteract.classList.remove("idle-dim");
        ui.touchBtnInteract.textContent = state.nearDoor.isStairsUp
          ? `▲ ${state.nearDoor.sign}`
          : state.nearDoor.isStairsDown
            ? `▼ ${state.nearDoor.sign}`
            : state.nearDoor.isHallExit
              ? "🚪 EXIT"
              : "🚪 ENTER";
      } else {
        // Keep ENTER visibly stacked right under PAUSE on the right side (subtle/dimmed until near a door or safe!)
        ui.touchBtnInteract.classList.add("idle-dim");
        ui.touchBtnInteract.textContent = "🚪 ENTER";
      }
    }
    if (ui.touchBtnSuper && state.player) {
      ui.touchBtnSuper.classList.toggle("ready", state.player.superCharge >= state.player.maxSuper);
    }
  } else if (state.mode === "interior" && state.interior) {
    const ses = state.interior;
    if (ui.touchBtnTrade) {
      ui.touchBtnTrade.classList.toggle("hidden", Boolean(ses.activeNpc));
    }
    if (ui.touchBtnInteract) {
      ui.touchBtnInteract.classList.remove("safe-mode");
      if (ses.activeNpc) {
        ui.touchBtnInteract.classList.add("hidden");
      } else if (ses.nearJukebox) {
        ui.touchBtnInteract.classList.remove("hidden", "idle-dim");
        ui.touchBtnInteract.textContent = `🎵 JUKEBOX`;
      } else if (ses.nearNpc) {
        ui.touchBtnInteract.classList.remove("hidden", "idle-dim");
        ui.touchBtnInteract.textContent = `💬 TALK`;
      } else if (ses.nearExit) {
        ui.touchBtnInteract.classList.remove("hidden", "idle-dim");
        ui.touchBtnInteract.textContent = `🚪 EXIT`;
      } else {
        ui.touchBtnInteract.classList.remove("hidden");
        ui.touchBtnInteract.classList.add("idle-dim");
        ui.touchBtnInteract.textContent = `💬 TALK`;
      }
    }
  }
}

// Two kinds of full screen: the browser's own (green button, F11) keeps its toolbar on some computers. The page's own hides everything.
const inFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
const browserFillsScreen = () => !/electron/i.test(navigator.userAgent) && (matchMedia("(display-mode: fullscreen)").matches || (window.outerHeight >= screen.height && window.outerWidth >= screen.width));
let fullscreenWanted = true; // false once the player leaves on purpose
async function toggleFullscreenMode(lockLandscape = false) {
  try {
    fullscreenWanted = !inFullscreen();
    if (!inFullscreen()) {
      const root = document.documentElement;
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" });
      else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
      // Esc pauses the game instead of dropping out of full screen. Holding Esc still leaves (Chrome and Edge).
      if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(["Escape"]).catch(() => {});
      if (lockLandscape && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(() => {});
      }
    } else {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    }
  } catch {
    // Some mobile browsers restrict fullscreen API; fail silently
  }
}

// The browser is full screen but its toolbar is still there: the first click takes the game the rest of the way.
window.addEventListener("click", (e) => {
  if (e.target.closest && e.target.closest("#set-fullscreen, #btn-fullscreen, #btn-mobile-fs, #btn-rotate-fs, #btn-start, input, textarea, a")) return;
  if (fullscreenWanted && !touchUiEnabled && !inFullscreen() && browserFillsScreen()) toggleFullscreenMode();
}, true);
document.addEventListener("fullscreenchange", () => { if (!inFullscreen()) { fullscreenWanted = false; if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); } });

function detectPlayStationController(id = "") {
  const s = id || "";
  // Check Xbox / Microsoft / XInput FIRST so "Xbox Wireless Controller" is NEVER misidentified as PlayStation!
  if (/xbox|microsoft|045e|xinput|8bitdo|nintendo|pro controller|joy-con|steam/i.test(s)) return false;
  return /playstation|dualshock|dualsense|sony|054c|ps4|ps5|sixaxis/i.test(s);
}

// Only real attacks hurt (Mike's rule). Touching somebody pushes you back, unless he is ramming you, diving at you or biting.
const RAMMERS = new Set(["drillDrone", "wasp", "armadillo", "buzzard", "pollenBeetle"]); // no swing: a fast body is how they fight
const ramming = (e) => { if (e.beast || (e.contactDamage || 1) < 1) return true; const v = Math.hypot(e.vx || 0, e.type && !RAMMERS.has(e.type) ? 0 : e.vy || 0); return !(e.hitFlash > 0) && v > (RAMMERS.has(e.type) ? 215 : e.type ? 420 : 260); };
function bumpHero(h, dir) {
  if (h.deep || h.invulnTimer > 0 || h.dashTimer > 0 || state.time < (h.bumpAt || 0)) return;
  h.bumpAt = state.time + 0.45; if (!h.onLadder) h.vx = dir * 330; h.passThroughTimer = Math.max(h.passThroughTimer || 0, 0.3); fx.burstDust(h.footX, h.footY, 4, "#d8cfc2"); sound.playLand();
}
// The knocked-out screen says what got you, and what to do about it next time
const GOT_BY = { sea_air: ["YOU RAN OUT OF AIR", "Swim into the streams of bubbles. They fill the tank."], sea_bite: ["SOMETHING BIT YOU", "They flash and back up first. Burst out of the way."], sea_zap: ["THE EEL ZAPPED YOU", "When his ring grows, get out of it."], sea_orca: ["THE ORCA GOT YOU", "When he lines you up, swim up or down. Let him hit the rocks."], sea_shot: ["A SHOT GOT YOU", "Swim over it or under it, or burst right through."], shot: ["A SHOT GOT YOU", "Jump over it, duck under it, or dash right through it."], punch: ["YOU GOT PUNCHED", "They wind up first. Step back or hit them before they swing."], touch: ["YOU GOT RAMMED", "They charge, dive and bite. Jump over them or hit them first."], bomb: ["A BOMB GOT YOU", "Run from the spot where it lands."], vent: ["A FIRE VENT BURNED YOU", "It goes out every few seconds. Wait for it."], wave: ["A SHOCKWAVE GOT YOU", "It runs along the ground. Jump over it."], boss: ["THE BIG ONE RAN YOU OVER", "Keep your distance, or dash through him."], tower: ["THE CLIMB GOT YOU", "Watch for the shadow on the ledge. That's where it lands."] };
function sayWhatGotYou() {
  const [head, tip] = GOT_BY[state.sky ? (state.flight && state.flight.tower ? "tower" : state.flight && state.flight.sea ? `sea_${state.player.hurtBy}` : "") : state.player && state.player.hurtBy] || ["DOWN IN THE RUBBLE", ""];
  document.getElementById("go-cause").textContent = head; document.getElementById("go-tip").textContent = tip;
}
function getGameOverButtons() {
  return [ui.btnCheckpoint, ui.btnSwitchGo, ui.btnRestartGo].filter((b) => b && !b.classList.contains("hidden"));
}

function getVictoryButtons() {
  return [ui.btnNextLevel, ui.btnPlayAgain, ui.btnSwitchVic].filter((b) => b && !b.classList.contains("hidden"));
}

function syncEndOverlayFocus() {
  const all = [...getGameOverButtons(), ...getVictoryButtons()];
  all.forEach((b) => b.classList.remove("gp-focused"));
  const active = state.mode === "gameover" ? getGameOverButtons() : state.mode === "victory" ? getVictoryButtons() : [];
  if (active.length === 0) return;
  endOverlayFocusIdx = ((endOverlayFocusIdx % active.length) + active.length) % active.length;
  active[endOverlayFocusIdx].classList.add("gp-focused");
}

function syncControlsStrip() {
  if (!ui.controlsStrip) return;
  const padInUse = gamepadState.connected && lastDevice === "pad";
  if (padInUse && gamepadState.isPlayStation) {
    ui.controlsStrip.innerHTML =
      "<span><b>L-STICK</b> Move</span><span><b>R-STICK</b> 360° Aim</span><span><b>R2/R1</b> Shoot</span><span><b>L2</b> Bomb</span><span><b>□</b> Punch</span><span><b>○ / R3</b> 360° Repulsor</span><span><b>✕</b> Jump</span><span><b>△</b> Door/SUPER</span>";
  } else if (padInUse) {
    ui.controlsStrip.innerHTML =
      "<span><b>L-STICK</b> Move</span><span><b>R-STICK</b> 360° Aim</span><span><b>RT/RB</b> Shoot</span><span><b>LT</b> Bomb</span><span><b>X</b> Punch</span><span><b>B / R3</b> 360° Repulsor</span><span><b>A</b> Jump</span><span><b>Y</b> Door/SUPER</span>";
  } else {
    ui.controlsStrip.innerHTML =
      "<span><b>WASD</b> Move/Climb</span><span><b>SPACE</b> Jump</span><span><b>MOUSE + L-CLICK</b> Aim &amp; Shoot</span><span><b>R-CLICK</b> Bomb</span><span><b>WHEEL / Q</b> Swap Bomb</span><span><b>X</b> Punch</span><span><b>C / SHIFT</b> 360° Repulsor</span><span><b>E</b> Door/Safe</span>";
  }
}

// === XBOX / STANDARD GAMEPAD SUPPORT ===
const gamepadState = {
  connected: false,
  isPlayStation: false,
  name: "",
  prevA: false,
  prevX: false,
  prevB: false,
  prevY: false,
  prevSwap: false,
  prevStart: false,
  prevBack: false,
  prevR3: false,
  prevShoot: false,
  prevRB: false,
  prevRT: false,
  prevLT: false,
  prevPipLT: false,
  prevPipRT: false,
  prevDUp: false,
  prevDDown: false,
  activeIndex: -1,
  prevPipY: 0,
  prevPipX: 0,
  prevPipRightX: 0,
  pipNextRepeatY: 0,
  prevNavDir: 0,
  prevNavY: 0,
  titleRow: 0, // 0 = heroes, 1 = levels, 2 = action buttons (Play / Settings / Scores)
  titleBtnIdx: 0,
  storyFocusIdx: 0 // 0 = CONTINUE, 1 = SKIP TO ACTION
};

function getTitleActionButtons() {
  return [
    ui.btnContinueSave && !ui.btnContinueSave.classList.contains("hidden") ? ui.btnContinueSave : null,
    ui.btnStart,
    ui.btnCoopToggle,
    ui.btnSettingsTitle,
    ui.btnHighscores,
    ui.btnQuitTitle && !ui.btnQuitTitle.classList.contains("hidden") ? ui.btnQuitTitle : null
  ].filter(Boolean);
}

// Up and down on the title screen. The levels wrap onto two rows (the buttons sometimes too), so first look for something in the next line
// of the same group, closest underneath, and only then go on to the next group.
function titleUpDown(dy) {
  const g = gamepadState, pills = ui.levelSelect ? Array.from(ui.levelSelect.querySelectorAll(".lvl-pill")) : [], btns = getTitleActionButtons(), box = (el) => el.getBoundingClientRect();
  const next = (list, from) => { const a = box(from), x = a.left + a.width / 2, far = list.map((el) => [el, box(el)]).filter(([, b]) => (b.top - a.top) * dy > a.height * 0.5); if (!far.length) return null; const line = Math.min(...far.map(([, b]) => (b.top - a.top) * dy)); return far.filter(([, b]) => (b.top - a.top) * dy < line + 6).sort(([, b], [, c]) => Math.abs(b.left + b.width / 2 - x) - Math.abs(c.left + c.width / 2 - x))[0][0]; };
  if (g.titleRow === 1) { const now = pills.find((el) => el.classList.contains("selected")) || pills[0], to = now && next(pills, now); if (to) { selectLevel(Number(to.dataset.level), true, to.dataset.ride || ""); return; } }
  if (g.titleRow === 2 && btns.length) { const now = btns[g.titleBtnIdx % btns.length], to = next(btns, now); if (to) { g.titleBtnIdx = btns.indexOf(to); return; } }
  g.titleRow = (g.titleRow + dy + 3) % 3;
}

function syncTitleGamepadFocus() {
  const heroCards = [ui.selectCockatoo, ui.selectPetra, ui.selectSocrates, ui.selectBetto].filter(Boolean);
  const lvlPills = ui.levelSelect ? Array.from(ui.levelSelect.querySelectorAll(".lvl-pill")) : [];
  const actBtns = getTitleActionButtons();
  heroCards.forEach((el) => el.classList.remove("gp-focused"));
  lvlPills.forEach((el) => el.classList.remove("gp-focused"));
  actBtns.forEach((el) => el.classList.remove("gp-focused"));
  if (state.mode !== "title") return;
  if (gamepadState.titleRow === 0) {
    const map = { cockatoo: ui.selectCockatoo, petra: ui.selectPetra, socrates: ui.selectSocrates, betto: ui.selectBetto };
    if (map[state.selectedHero]) map[state.selectedHero].classList.add("gp-focused");
  } else if (gamepadState.titleRow === 1) {
    const pill = lvlPills.find((el) => Number(el.dataset.level) === state.levelIndex && (el.dataset.ride || "") === (state.pickRide || ""));
    if (pill) pill.classList.add("gp-focused");
  } else {
    const btn = actBtns[gamepadState.titleBtnIdx % Math.max(1, actBtns.length)];
    if (btn) btn.classList.add("gp-focused");
  }
}

function syncStoryGamepadFocus() {
  const btns = [ui.btnStoryNext, ui.btnStorySkip].filter(Boolean);
  btns.forEach((el, i) => el.classList.toggle("gp-focused", state.mode === "story" && i === gamepadState.storyFocusIdx));
}

function isRealGameController(p) {
  if (!p || !p.connected) return false;
  if (p.buttons && p.buttons.length < 10) return false;
  if (p.axes && p.axes.length < 2) return false;
  const id = String(p.id || "");
  if (/touch bar|apple internal|keyboard|mouse|trackpad|headset/i.test(id) && p.mapping !== "standard") {
    return false;
  }
  return true;
}

// With one pad in a co-op game, the pad is Player 2's and Player 1 is on keyboard + mouse.
function isPadLentToPlayer2() {
  if (state.coopEnabled && seated()) return seats.p1.kind === "keys";
  if (!state.coopEnabled || !state.player2 || !gamepadState.connected) return false;
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(isRealGameController) : [];
  return pads.length === 1;
}

// Whatever the player touched last (controller, keyboard and mouse, or screen) is what the game listens to for aiming and shows prompts for.
let lastDevice = touchUiEnabled ? "touch" : "keyboard";
function noteDevice(kind) {
  if (lastDevice === kind) return;
  if (kind !== "pad" && state.coopEnabled && seated() && seats.p1.kind === "pad" && gamepadState.connected) return; // Player 1 joined with a controller: a bumped mouse doesn't change that
  lastDevice = kind;
  if (kind === "pad") {
    input.mouseAimActive = false; input.mouseShoot = false;
    if (touchUiEnabled) { touchUiEnabled = false; resetTouchInputs(); syncTouchControlsVisibility(); } // a tap brings the touch buttons back
  }
  syncControlsStrip();
  syncButtonHints();
}

// "NEXT (A / SPACE)" means nothing on a phone, so touch players just see "NEXT".
const KEY_HINT = /\s*[\[(](?:A|B|X|Y|V|ESC|R-STICK)(?:\s*\/[^)\]]*)?[\])]|^ESC \/ B — /g;
function syncButtonHints(root = document) {
  const touch = lastDevice === "touch";
  root.querySelectorAll("#game-shell button").forEach((b) => {
    if (b.children.length) return;
    const now = b.textContent;
    if (touch && now !== b._short) {
      const short = now.replace(KEY_HINT, "").trim();
      if (short !== now) { b._full = now; b._short = short; b.textContent = short; }
    } else if (!touch && b._full && now === b._short) { b.textContent = b._full; b._short = null; }
  });
}
let hintsDue = false;
new MutationObserver((list) => {
  if (hintsDue || lastDevice !== "touch" || !list.some((m) => m.target.closest ? m.target.closest("button") || (m.addedNodes.length && !m.target.closest("#hud")) : true)) return;
  hintsDue = true;
  window.setTimeout(() => { hintsDue = false; syncButtonHints(); }, 0);
}).observe(document.getElementById("game-shell"), { subtree: true, childList: true });
if (lastDevice === "touch") syncButtonHints();

function isControllerAttached() {
  return Boolean(gamepadState.connected) && lastDevice === "pad" && !isPadLentToPlayer2();
}

function updateGamepadUI(connected, name = "") {
  const isPS = connected && detectPlayStationController(name);
  const wasConnected = gamepadState.connected;
  if (gamepadState.connected === connected && gamepadState.name === name && gamepadState.isPlayStation === isPS) return;
  gamepadState.connected = connected;
  gamepadState.isPlayStation = isPS;
  gamepadState.name = name;
  if (connected) {
    // Hardware Controller Detected! Immediately disable all PC Mouse aiming/shooting so keyboard/mouse setup NEVER interferes with Xbox/PS controls!
    input.mouseAimActive = false;
    input.mouseShoot = false;
    input.mouseLeft = false;
    input.mouseRight = false;
    input.mouseMid = false;
  }
  if (ui.gamepadStatus) {
    ui.gamepadStatus.classList.toggle("connected", connected);
    ui.gamepadStatusText.textContent = connected
      ? `🎮 ${isPS ? "PLAYSTATION" : "XBOX"} CONTROLLER DETECTED — CONTROLLER MODE ACTIVE (${name.slice(0, 24).toUpperCase()})`
      : "⌨️🖱️ KEYBOARD + MOUSE ACTIVE (PLUG IN XBOX / PS CONTROLLER ANYTIME)";
  }
  if (ui.superReadyTag) {
    ui.superReadyTag.textContent = isPS ? "READY [△ / R]" : "READY [Y / R]";
  }
  if (connected && !wasConnected) noteDevice("pad");
  if (!connected && wasConnected) {
    const phone = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    noteDevice(phone ? "touch" : "keyboard");
    if (phone) { touchUiEnabled = true; syncTouchControlsVisibility(); }
  }
  syncControlsStrip();
  if (connected && state.mode === "title") syncTitleGamepadFocus();
  if (wasConnected !== connected && state.mode === "playing") {
    showBanner(
      connected ? `🎮 ${isPS ? "PLAYSTATION" : "XBOX"} CONTROLLER DETECTED` : "⌨️🖱️ KEYBOARD + MOUSE ACTIVE",
      connected ? "KEYBOARD AND MOUSE STILL WORK TOO" : "CONTROLLER UNPLUGGED",
      2.2
    );
  }
}

function rumbleGamepad(strong = 0.3, weak = 0.2, duration = 90) {
  try {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const ordered = [];
    if (gamepadState.activeIndex >= 0 && pads[gamepadState.activeIndex]) ordered.push(pads[gamepadState.activeIndex]);
    for (const p of pads) if (p && p.connected && !ordered.includes(p)) ordered.push(p);
    for (const gp of ordered) {
      if (!gp || !gp.connected) continue;
      if (gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === "function") {
        Promise.resolve(
          gp.vibrationActuator.playEffect("dual-rumble", {
            startDelay: 0,
            duration,
            weakMagnitude: weak,
            strongMagnitude: strong
          })
        ).catch(() => {});
        break;
      }
      if (gp.hapticActuators && gp.hapticActuators[0] && typeof gp.hapticActuators[0].pulse === "function") {
        Promise.resolve(gp.hapticActuators[0].pulse(Math.max(strong, weak), duration)).catch(() => {});
        break;
      }
    }
  } catch {
    // Ignore browser/Safari rumble errors safely
  }
}

function clearGamepadInputs(autoPause = false) {
  input.gpLeft = false;
  input.gpRight = false;
  input.gpUp = false;
  input.gpDown = false;
  input.gpLockAim = false;
  input.gpAimActive = false;
  input.gpShoot = false;
  input.gpJumpHeld = false;
  input.gpDashHeld = false;
  gamepadState.prevA = false;
  gamepadState.prevB = false;
  gamepadState.prevX = false;
  gamepadState.prevY = false;
  gamepadState.prevSwap = false;
  gamepadState.prevStart = false;
  gamepadState.prevBack = false;
  gamepadState.prevShoot = false;
  gamepadState.prevRB = false;
  gamepadState.prevRT = false;
  gamepadState.prevLT = false;
  gamepadState.prevPipLT = false;
  gamepadState.prevPipRT = false;
  gamepadState.prevDUp = false;
  gamepadState.prevDDown = false;
  lockpick.turningGp = false;
  if (autoPause && state.mode === "playing") {
    pauseReturnMode = "playing";
    setMode("paused");
  }
}

window.addEventListener("gamepadconnected", (e) => {
  if (!isRealGameController(e.gamepad)) return;
  // A second pad plugged in mid-game belongs to Player 2; don't hand it Player 1's hero.
  const cur = gamepadState.activeIndex >= 0 && navigator.getGamepads ? navigator.getGamepads()[gamepadState.activeIndex] : null;
  if (isRealGameController(cur) && cur.index !== e.gamepad.index) return;
  gamepadState.activeIndex = e.gamepad.index;
  gamepadState._nonStdRest = null;
  updateGamepadUI(true, e.gamepad.id || "Xbox Controller");
});

window.addEventListener("gamepaddisconnected", (e) => {
  const lost = e.gamepad ? e.gamepad.index : -1;
  const inUse = (lost === gamepadState.activeIndex && lastDevice === "pad") || MATES.some((m) => state[m.key] && lost === m.pad.index);
  if (inUse && state.mode === "playing") clearGamepadInputs(true);
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(isRealGameController) : [];
  if (pads.length === 0) {
    gamepadState.activeIndex = -1;
    gamepadState._nonStdRest = null;
    updateGamepadUI(false);
    clearGamepadInputs(true);
  }
});

// Two players: opens the "who's playing?" screen (js/join.js). then(true) once both are in.
let joinScreen = null, joinSpent = false;
function openJoin(then) {
  if (!joinScreen) joinScreen = new JoinScreen({ real: isRealGameController, beep: () => { sound.unlock(); sound.playUiSelect(); }, ok: () => sound.playPowerup() });
  if (joinScreen.open) return;
  const list = [state.selectedHero]; for (const m of MATES) { const h = state[m.key] ? state[m.key].characterId : state[m.hero]; list.push(h && !list.includes(h) ? h : ["petra", "socrates", "betto", "cockatoo"].find((q) => !list.includes(q) && !MATES.some((o) => o.n > m.n && state[o.hero] === q)) || ["petra", "socrates", "betto", "cockatoo"].find((q) => !list.includes(q))); }
  joinScreen.show(list, (ok, heroes) => {
    state.coopEnabled = ok; joinSpent = true; clearGamepadInputs(false);
    if (ok) {
      const p1 = padOf(seats.p1, isRealGameController), b = padOf(seats.p2, isRealGameController), first = p1 || b;
      if (first) { gamepadState.activeIndex = gamepadState.usedIndex = first.index; gamepadState._nonStdRest = null; gamepadState.name = ""; updateGamepadUI(true, first.id || "Controller"); }
      lastDevice = "keyboard"; if (p1) noteDevice("pad"); else { syncControlsStrip(); syncButtonHints(); }
      MATES.forEach((m, i) => { state[m.hero] = heroes[i + 1]; if (!seats[m.seat]) state[m.key] = null; });
      if (heroes[0] !== state.selectedHero) selectHero(heroes[0]);
      for (const m of MATES) if (state[m.key] && state[m.key].characterId !== state[m.hero]) state[m.key].tagSwapTo(state[m.hero], fx);
    }
    syncCoopToggleUI(); syncP2Hud();
    if (then) then(ok);
  });
}

function pollGamepad(dt = 1 / 60) {
  if (joinScreen && joinScreen.open) { joinScreen.poll(); return; }
  if (joinSpent) { // the button that closed the join screen must be let go before it means anything else
    if (Array.from(navigator.getGamepads ? navigator.getGamepads() : []).some((p) => isRealGameController(p) && p.buttons.some((b) => b && b.pressed))) return;
    joinSpent = false;
  }
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const set = state.coopEnabled && seated(), pad1 = set ? padOf(seats.p1, isRealGameController) : null, pad2 = set ? padOf(seats.p2, isRealGameController) : null;
  // Prefer standard connected gamepads (ignore virtual HID slots) and switch to any actively pressed pad!
  let gp = null;
  if (gamepadState.activeIndex >= 0 && isRealGameController(pads[gamepadState.activeIndex])) {
    gp = pads[gamepadState.activeIndex];
  }
  if (set) { // everybody keeps the controller he joined with. Player 2's can work the menus when Player 1 is on the keyboard or his pad is gone.
    gp = pad1 || (seats.p1.kind === "keys" || state.mode !== "playing" ? pad2 : null);
    if (gp) gamepadState.activeIndex = gp.index;
  } else for (const p of pads) {
    if (!isRealGameController(p)) continue;
    const anyPressed = p.buttons.some((b) => b && (b.pressed || b.value > 0.5));
    // Once Player 1 has used a pad in a game, it stays theirs. Buttons on another pad bring in Player 2 instead of taking over.
    const p1PadLocked = Boolean(gp && ((state.coopEnabled || state.player2) || (state.mode !== "title" && gamepadState.usedIndex === gp.index)));
    if (anyPressed && !p1PadLocked) {
      gp = p;
      gamepadState.activeIndex = p.index;
      break;
    }
    if (!gp || (gp.mapping !== "standard" && p.mapping === "standard")) {
      gp = p;
      gamepadState.activeIndex = p.index;
    }
  }
  if (!gp) {
    if (gamepadState.connected) {
      gamepadState.activeIndex = -1;
      gamepadState._nonStdRest = null;
      updateGamepadUI(false);
      clearGamepadInputs(true);
    } else {
      clearGamepadInputs(false);
    }
    return;
  }

  if (!gamepadState.connected || gamepadState.name !== (gp.id || "")) {
    gamepadState._nonStdRest = null;
    updateGamepadUI(true, gp.id || "Xbox Controller");
  }
  if (gp.buttons.some((b) => b && b.pressed) || Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) > 0.5) { noteDevice("pad"); gamepadState.usedIndex = gp.index; }
  // Whenever Player 1 is on a controller, keep PC Mouse Aim & Mouse Shoot OFF!
  if (isControllerAttached()) {
    input.mouseAimActive = false;
    input.mouseShoot = false;
  }

  // If 2P Co-Op is ON with only 1 hardware controller during gameplay, assign that controller to P2 so P1 uses Keyboard+Mouse!
  const connectedPads = Array.from(pads).filter(isRealGameController);
  if (state.coopEnabled && state.mode === "playing" && (set ? seats.p1.kind === "keys" : connectedPads.length === 1)) {
    input.gpLeft = false; input.gpRight = false; input.gpUp = false; input.gpDown = false;
    input.gpAimActive = false; input.gpShoot = false; input.gpJumpHeld = false; input.gpDashHeld = false;
    // Start on the lone pad still pauses the game.
    const lone = set ? gp : connectedPads[0];
    const startDown = Boolean(lone.buttons[9] && lone.buttons[9].pressed);
    if (state.player2 && startDown && !gamepadState.prevStart) {
      gamepadState.prevStart = true;
      pauseReturnMode = "playing";
      setMode("paused");
      return;
    }
    gamepadState.prevStart = startDown;
    pollMates(dt, lone);
    return;
  }

  // Non-standard Sony DualShock 4 / DualSense OR non-standard macOS Bluetooth/USB Xbox HID protection!
  const isNonStandardSony = gp.mapping !== "standard" && detectPlayStationController(gp.id);
  const rawBtn = (i, thresh = 0.35) => Boolean(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > thresh));
  let btn, axisX, axisY, rAxisX, rAxisY, curLT, curRT, curDUp, curDDown, curDLeft, curDRight;
  if (isNonStandardSony) {
    // Sony raw HID: 0=Square(X), 1=Cross(A), 2=Circle(B), 3=Triangle(Y), 4=L1, 5=R1, 6=L2, 7=R2, 8=Share, 9=Options, 13=Touchpad
    const sonyMap = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 13];
    btn = (i, thresh = 0.35) => rawBtn(sonyMap[i] ?? i, thresh);
    axisX = gp.axes[0] ?? 0;
    axisY = gp.axes[1] ?? 0;
    rAxisX = gp.axes[2] ?? 0;
    // On raw Sony HID, axes[5] is Right Stick Y (axes[3]/axes[4] are L2/R2 resting at -1.0!)
    rAxisY = gp.axes.length >= 6 ? (gp.axes[5] ?? 0) : 0;
    const l2Axis = gp.axes.length >= 5 ? ((gp.axes[3] ?? -1) + 1) * 0.5 : 0;
    const r2Axis = gp.axes.length >= 5 ? ((gp.axes[4] ?? -1) + 1) * 0.5 : 0;
    curLT = rawBtn(6, 0.35) || l2Axis > 0.35;
    curRT = rawBtn(7, 0.35) || r2Axis > 0.35;
    // Hat switch on axes[9] if present (-1=Up, -0.43=Right, +0.14=Down, +0.71=Left, >1.2=centered)
    const hat = gp.axes.length >= 10 ? gp.axes[9] : 99;
    const hatCentered = Math.abs(hat) > 1.15;
    curDUp = !hatCentered && (hat < -0.65 || hat > 0.85);
    curDRight = !hatCentered && hat > -0.8 && hat < -0.05;
    curDDown = !hatCentered && hat > -0.15 && hat < 0.5;
    curDLeft = !hatCentered && hat > 0.45 && hat < 0.95;
  } else if (gp.mapping !== "standard" && gp.axes && gp.axes.length >= 6) {
    // Non-standard raw Xbox Bluetooth/USB HID on macOS (e.g., 6+ axes where LT/RT triggers rest at -1.0 on axes[2]/axes[5] or axes[4]/axes[5])
    if (!gamepadState._nonStdRest) {
      gamepadState._nonStdRest = Array.from(gp.axes);
    }
    const rest = gamepadState._nonStdRest;
    const isTrigAxis = (idx) => idx < rest.length && rest[idx] < -0.82;
    btn = (i, thresh = 0.35) => rawBtn(i, thresh);
    axisX = gp.axes[0] ?? 0;
    axisY = gp.axes[1] ?? 0;
    if (isTrigAxis(2)) {
      rAxisX = gp.axes[3] ?? 0;
      rAxisY = gp.axes[4] ?? 0;
      curLT = rawBtn(6, 0.35) || (((gp.axes[2] ?? -1) + 1) * 0.5 > 0.35);
      curRT = rawBtn(7, 0.35) || (((gp.axes[5] ?? -1) + 1) * 0.5 > 0.35);
    } else {
      rAxisX = isTrigAxis(2) ? 0 : (gp.axes[2] ?? 0);
      rAxisY = isTrigAxis(3) ? 0 : (gp.axes[3] ?? 0);
      curLT = rawBtn(6, 0.35) || (isTrigAxis(4) && (((gp.axes[4] ?? -1) + 1) * 0.5 > 0.35));
      curRT = rawBtn(7, 0.35) || (isTrigAxis(5) && (((gp.axes[5] ?? -1) + 1) * 0.5 > 0.35));
    }
    const hat = gp.axes.length >= 10 ? gp.axes[9] : (gp.axes.length >= 7 && Math.abs(gp.axes[6]) > 1.15 ? gp.axes[6] : 99);
    const hatCentered = Math.abs(hat) > 1.15;
    curDUp = btn(12) || (!hatCentered && (hat < -0.65 || hat > 0.85));
    curDRight = btn(15) || (!hatCentered && hat > -0.8 && hat < -0.05);
    curDDown = btn(13) || (!hatCentered && hat > -0.15 && hat < 0.5);
    curDLeft = btn(14) || (!hatCentered && hat > 0.45 && hat < 0.95);
  } else {
    btn = (i, thresh = 0.35) => rawBtn(i, thresh);
    axisX = gp.axes[0] ?? 0;
    axisY = gp.axes[1] ?? 0;
    rAxisX = gp.axes[2] ?? 0;
    rAxisY = gp.axes[3] ?? 0;
    curLT = btn(6);
    curRT = btn(7);
    curDUp = btn(12);
    curDDown = btn(13);
    curDLeft = btn(14);
    curDRight = btn(15);
  }

  // Xbox Back / View (btn 8), Guide/Share (btn 16), or PS Share/Create/Touchpad (btn 17): the city map, anytime. The other phone pages are one LB / RB away.
  const curBack = btn(8) || btn(16) || btn(17);
  // L3 click locks aim in place cleanly; Right Stick also aims in place!
  input.gpLockAim = btn(10);

  // Smooth straight-up cone: ignore tiny X wobble only when pushing nearly straight UP (keeps 45° diagonal run-and-gun crisp!)
  const aimingStraightUp = axisY < -0.68 && Math.abs(axisX) < 0.34;
  const xDeadzone = aimingStraightUp ? 0.36 : 0.24;
  input.gpLeft = axisX < -xDeadzone || curDLeft;
  input.gpRight = axisX > xDeadzone || curDRight;
  input.gpUp = axisY < -0.35;
  input.gpDown = axisY > 0.35;
  input.gpDUp = curDUp;
  input.gpDDown = curDDown;

  // Right stick twin-stick aiming (clean 0.36 deadzone so subtle Xbox stick drift never hijacks Left-Stick movement!)
  const rMag = Math.hypot(rAxisX, rAxisY);
  input.gpAimActive = rMag > 0.36;
  input.gpAimX = rAxisX;
  input.gpAimY = rAxisY;
  const curR3 = btn(11);
  const curA = btn(0); // Xbox A / PS ✕: Jump ×2 (street) / Talk (shop) / Buy-Sell-Teleport (phone)
  const curB = btn(1); // Xbox B / PS ○: Dash (street) / OPEN PHONE TRADE (in shop!) / Close Phone (in phone)
  const curX = btn(2); // Xbox X / PS □: Talon Punch (street) / Sell All Salvage or Use Item (phone)
  const curY = btn(3); // Xbox Y / PS △: ENTER BUILDING (at doorway) OR HERO SUPER MOVE!
  const curSwap = btn(4); // Xbox LB / PS L1: Tag-Team Hero Swap (street) / Prev Phone Tab (phone)
  const curRB = btn(5);
  const curShoot = curRT || curRB; // Xbox RT / RB / PS R2 / R1: Shoot Blaster (street)
  const curStart = btn(9); // Xbox Menu / Start / PS Options: Pause / Close Phone

  input.gpShoot = curShoot;
  input.gpJumpHeld = curA;
  input.gpDashHeld = curB;

  if (onTop()) {
    if (onTop().move) { const d = input.gpRight || btn(15) ? 1 : input.gpLeft || btn(14) ? -1 : 0; if (d && d !== gamepadState.planDir) onTop().move(d); gamepadState.planDir = d; }
    if ((onTop().move || onTop().canSkip) && curB && !gamepadState.prevB) onTop().close(null);
    else if ((curA && !gamepadState.prevA) || (curB && !gamepadState.prevB) || (curStart && !gamepadState.prevStart)) onTop().press();
  } else if (state.mode === "title") {
    const heroOrder = ["cockatoo", "petra", "socrates", "betto"];
    const actBtns = getTitleActionButtons();
    const navX = (input.gpRight || btn(15)) ? 1 : (input.gpLeft || btn(14)) ? -1 : 0;
    const navY = (input.gpDown || curDDown) ? 1 : (input.gpUp || curDUp) ? -1 : 0;

    if (navY !== 0 && navY !== gamepadState.prevNavY) {
      titleUpDown(navY);
      syncTitleGamepadFocus();
      sound.playUiSelect();
    }
    if (navX !== 0 && navX !== gamepadState.prevNavDir) {
      if (gamepadState.titleRow === 0) {
        const idx = heroOrder.indexOf(state.selectedHero);
        selectHero(nextOpen(heroOrder, idx, navX));
      } else if (gamepadState.titleRow === 1) {
        stepLevelPick(navX);
      } else if (actBtns.length > 0) {
        gamepadState.titleBtnIdx = (gamepadState.titleBtnIdx + navX + actBtns.length) % actBtns.length;
        sound.playUiSelect();
      }
      syncTitleGamepadFocus();
    }
    gamepadState.prevNavDir = navX;
    gamepadState.prevNavY = navY;

    if (curStart && !gamepadState.prevStart) {
      startGame(false);
    } else if (curA && !gamepadState.prevA) {
      if (gamepadState.titleRow === 2 && actBtns[gamepadState.titleBtnIdx]) {
        actBtns[gamepadState.titleBtnIdx].click();
      } else {
        startGame(false);
      }
    }
  } else if (state.mode === "levelcomplete" || state.mode === "levelcard") {
    if ((curA && !gamepadState.prevA) || (curStart && !gamepadState.prevStart)) cuts.press("go");
    else if (curY && !gamepadState.prevY) cuts.press("briefing");
    else if (curX && !gamepadState.prevX) cuts.press("replay");
    else if (curB && !gamepadState.prevB) cuts.press("title");
  } else if (state.mode === "gameover" || state.mode === "victory") {
    const btns = state.mode === "gameover" ? getGameOverButtons() : getVictoryButtons();
    const navX = (input.gpRight || curDRight || input.gpDown || curDDown) ? 1 : (input.gpLeft || curDLeft || input.gpUp || curDUp) ? -1 : 0;
    if (navX !== 0 && navX !== gamepadState.prevNavDir && btns.length > 0 && !justArrived()) {
      endOverlayFocusIdx = (endOverlayFocusIdx + navX + btns.length) % btns.length;
      syncEndOverlayFocus();
      sound.playUiSelect();
    }
    gamepadState.prevNavDir = navX;
    if (!justArrived() && ((curA && !gamepadState.prevA) || (curStart && !gamepadState.prevStart))) {
      if (btns[endOverlayFocusIdx]) btns[endOverlayFocusIdx].click();
      else if (state.mode === "victory" && state.levelIndex < CAMPAIGN_LEVELS.length - 1) {
        selectLevel(state.levelIndex + 1);
        startGame(false);
      } else {
        startGame(state.mode === "gameover");
      }
    }
  } else if (state.mode === "story") {
    const navX = (input.gpRight || curDRight || input.gpDown || curDDown) ? 1 : (input.gpLeft || curDLeft || input.gpUp || curDUp) ? -1 : 0;
    if (navX !== 0 && navX !== gamepadState.prevNavDir) {
      gamepadState.storyFocusIdx = (gamepadState.storyFocusIdx + 1) % 2;
      syncStoryGamepadFocus();
      sound.playUiSelect();
    }
    gamepadState.prevNavDir = navX;
    if ((curB && !gamepadState.prevB) || (curY && !gamepadState.prevY)) {
      finishStoryCutscene();
    } else if (curA && !gamepadState.prevA) {
      if (gamepadState.storyFocusIdx === 1) finishStoryCutscene();
      else advanceStoryBeat();
    } else if (curStart && !gamepadState.prevStart) {
      advanceStoryBeat();
    }
  } else if (state.mode === "pipboy") {
    // Silky-smooth Xbox Left Joystick + D-Pad Navigation inside the Feather-Phone (including Center Action Buttons!)
    const tabOrder = pipState.canTrade ? ["stat", "inv", "trade", "relics", "map"] : ["stat", "inv", "relics", "map"];
    const catOrder = ["all", "junk", "tech", "relic", "weapons", "aid", "armor"];
    const nowMs = performance.now();

    // Dominant-axis lock on Left Joystick (deadzone 0.36) so scrolling Up/Down never accidentally flips columns!
    const stickMagX = Math.abs(axisX);
    const stickMagY = Math.abs(axisY);
    const stickY = stickMagY > 0.36 && stickMagY >= stickMagX * 0.85 ? (axisY > 0 ? 1 : -1) : 0;
    const stickX = stickMagX > 0.42 && stickMagX > stickMagY * 1.15 ? (axisX > 0 ? 1 : -1) : 0;
    const pipDirY = curDDown ? 1 : curDUp ? -1 : stickY;
    const pipDirX = curDRight ? 1 : curDLeft ? -1 : stickX;
    const pipRightX = rAxisX > 0.45 ? 1 : rAxisX < -0.45 ? -1 : 0;
    const trigL = curLT;
    const trigR = curRT;

    const cyclePhoneCat = (delta) => {
      if (pipState.tab !== "trade" && pipState.tab !== "inv") return;
      const cIdx = Math.max(0, catOrder.indexOf(pipState.cat));
      pipState.cat = catOrder[(cIdx + delta + catOrder.length) % catOrder.length];
      pipState.selectedId = null;
      pipState.focusArea = pipState.selectedSource === "merchant" ? "merchant" : "player";
      pipState.toast = "";
      sound.playUiSelect();
      renderPipboy();
    };

    if (curSwap && !gamepadState.prevSwap) {
      const idx = Math.max(0, tabOrder.indexOf(pipState.tab));
      switchPhoneTab(tabOrder[(idx - 1 + tabOrder.length) % tabOrder.length]);
    } else if (curRB && !gamepadState.prevRB) {
      const idx = Math.max(0, tabOrder.indexOf(pipState.tab));
      switchPhoneTab(tabOrder[(idx + 1) % tabOrder.length]);
    } else if ((trigL && !gamepadState.prevPipLT) || (pipRightX === -1 && gamepadState.prevPipRightX !== -1)) {
      cyclePhoneCat(-1);
    } else if ((trigR && !gamepadState.prevPipRT) || (pipRightX === 1 && gamepadState.prevPipRightX !== 1)) {
      cyclePhoneCat(1);
    } else if ((curB && !gamepadState.prevB) || (curStart && !gamepadState.prevStart) || (curBack && !gamepadState.prevBack)) {
      closePipboy();
    } else {
      // Smooth hold-to-scroll auto-repeat when holding Left Joystick Up or Down!
      if (pipDirY !== 0) {
        if (pipDirY !== gamepadState.prevPipY) {
          movePhoneSelectionY(pipDirY);
          gamepadState.pipNextRepeatY = nowMs + 280;
        } else if (nowMs >= gamepadState.pipNextRepeatY) {
          movePhoneSelectionY(pipDirY);
          gamepadState.pipNextRepeatY = nowMs + 105;
        }
      }
      if (pipDirX !== 0 && pipDirX !== gamepadState.prevPipX) {
        movePhoneSelectionX(pipDirX);
      }
      if (curA && !gamepadState.prevA) {
        if (pipState.tab === "map") {
          if (ui.btnMapTeleport && !ui.btnMapTeleport.disabled) ui.btnMapTeleport.click();
        } else if (pipState.focusArea === "actions") {
          const btns = getPhoneActionButtons();
          const btnEl = btns[Math.max(0, Math.min(btns.length - 1, pipState.actionBtnIdx))];
          if (btnEl && !btnEl.disabled) btnEl.click();
        } else if (ui.pipBtnPrimary && !ui.pipBtnPrimary.classList.contains("hidden") && !ui.pipBtnPrimary.disabled) {
          ui.pipBtnPrimary.click();
        } else if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) {
          ui.pipBtnUse.click();
        }
      }
      // Xbox Y / PS △: Instant USE / WEAR ARMOR button right from anywhere in TRADE or INV!
      if (curY && !gamepadState.prevY) {
        if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) {
          ui.pipBtnUse.click();
        } else if (pipState.tab === "map" && ui.btnMapTeleport && !ui.btnMapTeleport.disabled) {
          ui.btnMapTeleport.click();
        }
      }
      if (curX && !gamepadState.prevX) {
        if (pipState.tab === "trade" && ui.pipSellJunk && !ui.pipSellJunk.disabled) {
          ui.pipSellJunk.click();
        } else if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) {
          ui.pipBtnUse.click();
        }
      }
    }
    gamepadState.prevPipY = pipDirY;
    gamepadState.prevPipX = pipDirX;
    gamepadState.prevPipRightX = pipRightX;
    gamepadState.prevPipLT = trigL;
    gamepadState.prevPipRT = trigR;
  } else if (state.mode === "scores") {
    if ((curA && !gamepadState.prevA) || (curB && !gamepadState.prevB) || (curStart && !gamepadState.prevStart)) {
      setMode("title");
    }
  } else if (state.mode === "jukebox") {
    jukebox.pad(curDRight ? 1 : curDLeft ? -1 : axisX, curDDown ? 1 : curDUp ? -1 : axisY, curA && !gamepadState.prevA, curX && !gamepadState.prevX, curB && !gamepadState.prevB);
  } else if (state.mode === "lockpick") {
    safeGame.applyGamepad(axisX, rAxisX, rAxisY, curRT || curA, curB && !gamepadState.prevB, dt, axisY, {
      x: curDRight ? 1 : curDLeft ? -1 : 0,
      y: curDDown ? 1 : curDUp ? -1 : 0
    });
  } else if (state.mode === "settings") {
    const btns = getSettingsButtons();
    const navDir = (input.gpDown || curDDown || input.gpRight || curDRight) ? 1 : (input.gpUp || curDUp || input.gpLeft || curDLeft) ? -1 : 0;
    const slide = (input.gpRight || curDRight) ? 1 : (input.gpLeft || curDLeft) ? -1 : 0;
    if (slide !== 0 && navDir !== gamepadState.prevNavDir && nudgeSettingsSlider(slide)) {
      // volume changed
    } else if (navDir !== 0 && navDir !== gamepadState.prevNavDir && btns.length > 0) {
      settingsFocusIdx = (settingsFocusIdx + navDir + btns.length) % btns.length;
      syncSettingsFocus();
      sound.playUiSelect();
    }
    gamepadState.prevNavDir = navDir;
    if (curA && !gamepadState.prevA && btns[settingsFocusIdx]) {
      btns[settingsFocusIdx].click();
    } else if ((curB && !gamepadState.prevB) || (curStart && !gamepadState.prevStart)) {
      closeSettings();
    }
  } else if (state.mode === "paused") {
    const btns = getPauseButtons();
    const navDir = (input.gpRight || curDRight || input.gpDown || curDDown) ? 1 : (input.gpLeft || curDLeft || input.gpUp || curDUp) ? -1 : 0;
    if (navDir !== 0 && navDir !== gamepadState.prevNavDir && btns.length > 0) {
      pauseFocusIdx = (pauseFocusIdx + navDir + btns.length) % btns.length;
      syncPauseFocus();
      sound.playUiSelect();
    }
    gamepadState.prevNavDir = navDir;
    if (curA && !gamepadState.prevA && btns[pauseFocusIdx]) {
      btns[pauseFocusIdx].click();
    } else if ((curStart && !gamepadState.prevStart) || (curB && !gamepadState.prevB)) {
      setMode(pauseReturnMode || "playing");
    }
  } else if (state.mode === "interior") {
    if (curX && !gamepadState.prevX && state.interior && !state.interior.activeNpc) interiorJump(state.interior);
    if (curA && !gamepadState.prevA) {
      const ses = state.interior;
      if (ses && !ses.activeNpc && !ses.nearNpc && !ses.nearJukebox && !ses.nearExit) interiorJump(ses); else // nothing to press A for: jump
      interactInterior();
    } else if (curB && !gamepadState.prevB) {
      if (state.interior && state.interior.activeNpc) {
        closeDialogue();
      } else {
        // Xbox B / PS ○ button inside ANY store opens Feather-Phone Trade directly!
        sound.unlock();
        openPipboy(true, null, "trade");
      }
    } else if (curStart && !gamepadState.prevStart) {
      pauseReturnMode = "interior";
      setMode("paused");
    } else if (curBack && !gamepadState.prevBack) {
      openPipboy(true, "FEATHER-PHONE // CITY OF ELLAY MAP", "map");
    }
  } else if (state.mode === "playing") {
    if (curStart && !gamepadState.prevStart) {
      pauseReturnMode = "playing";
      setMode("paused");
    } else if (curBack && !gamepadState.prevBack) { // the map, also the way home to Shadowed Sylvan
      openPipboy(false, "FEATHER-PHONE // CITY OF ELLAY MAP", "map");
    } else {
      input.gpJumpHeld = curA;
      input.gpDashHeld = curB;
      if (curA && !gamepadState.prevA) {
        sound.unlock();
        state.player.queueJump();
      }
      if (!curA && gamepadState.prevA) {
        state.player.releaseJump();
      }
      if (curX && !gamepadState.prevX) {
        sound.unlock();
        if (state.player.tryPunch(fx, state.projectiles)) rumbleGamepad(0.18, 0.25, 65);
      }
      if (curR3 && !gamepadState.prevR3) {
        sound.unlock();
        triggerRepulsorBlast(true);
      }
      if (curB && !gamepadState.prevB) {
        sound.unlock();
        // When enemies are crowding nearby, Xbox B / PS ○ automatically unleashes the 360° "GET BACK!" Repulsor Shockwave alongside your dash!
        if (hasEnemyCrowdingPlayer(185)) {
          triggerRepulsorBlast(false);
        }
        if (state.player.tryDash(fx)) rumbleGamepad(0.15, 0.35, 80);
      }
      if (curY && !gamepadState.prevY) {
        sound.unlock();
        if (state.sky && state.sky.press && (state.sky.home0 || state.sky.prompt)) state.sky.press();
        else if (state.nearSafe) {
          rumbleGamepad(0.14, 0.2, 65);
          openSafeLockpick(state.nearSafe);
        } else if (state.nearDoor) {
          rumbleGamepad(0.12, 0.18, 55);
          enterBuilding(state.nearDoor);
        } else {
          triggerSuperMove();
        }
      }
      if (curSwap && !gamepadState.prevSwap) {
        sound.unlock();
        cycleTagTeamHero();
      }
      if (curLT && !gamepadState.prevLT) {
        sound.unlock();
        throwActiveBomb();
      }
      if (curDUp && !gamepadState.prevDUp) {
        sound.unlock();
        cycleBombType(1);
      } else if (curDDown && !gamepadState.prevDDown) {
        sound.unlock();
        cycleBombType(-1);
      }
      if (curShoot && !gamepadState.prevShoot) {
        sound.unlock();
        if (state.player.tryShoot(state.projectiles, fx)) rumbleGamepad(0.12, 0.22, 50);
      }
    }
  }

  gamepadState.prevA = curA;
  gamepadState.prevB = curB;
  gamepadState.prevX = curX;
  gamepadState.prevY = curY;
  gamepadState.prevSwap = curSwap;
  gamepadState.prevStart = curStart;
  gamepadState.prevBack = curBack;
  gamepadState.prevR3 = curR3;
  gamepadState.prevShoot = curShoot;
  gamepadState.prevRB = curRB;
  gamepadState.prevRT = curRT;
  gamepadState.prevLT = curLT; input.gpLT = Boolean(curLT); input.gpRT = Boolean(curRT); input.gpRB = Boolean(curRB); input.gpLB = Boolean(curSwap); // the giant robot has a gun on every trigger
  gamepadState.prevDUp = curDUp;
  gamepadState.prevDDown = curDDown;

  // Poll Player 2 Controller (Xbox or PlayStation simultaneously — supports drop-in anytime!)
  pollMates(dt);
}

// === 2-PLAYER LOCAL CO-OP ENGINE (XBOX + PLAYSTATION SIMULTANEOUS CONTROLLERS!) ===
// Players 2, 3 and 4 each have a slot: his controls, his controller, and state.player2 / player3 / player4. Player 1 is state.player.
const newMateInput = () => ({
  left: false, right: false, up: false, down: false, aimUp: false, lockAim: false, shoot: false,
  mouseLeft: false, mouseRight: false, dashHeld: false,
  gpLeft: false, gpRight: false, gpUp: false, gpDown: false, gpLockAim: false,
  gpAimActive: false, gpAimX: 0, gpAimY: 0, gpShoot: false, gpJumpHeld: false, gpDashHeld: false,
  touchLeft: false, touchRight: false, touchUp: false, touchDown: false, touchAimUp: false,
  touchJumpHeld: false, touchShoot: false, touchDashHeld: false, touchStickX: 0, touchStickY: 0
});

const newMatePad = () => ({
  connected: false,
  index: -1,
  isPlayStation: false,
  name: "",
  prevA: false, prevB: false, prevX: false, prevY: false, prevSwap: false,
  prevLT: false, prevShoot: false, prevStart: false
});
const MATES = [2, 3, 4].map((n) => ({ n, tag: `P${n}`, key: `player${n}`, seat: `p${n}`, hero: `p${n}Hero`, color: TAG_COLORS[n - 1], input: newMateInput(), pad: newMatePad(), sup: false }));
const party = () => [state.player, state.player2, state.player3, state.player4].filter(Boolean);
const heroTaken = (id, but) => party().some((h) => h !== but && h.characterId === id);
function clearMates() { for (const m of MATES) { state[m.key] = null; m.pad.connected = false; m.pad.index = -1; } }

function freeHero(m) { // the hero he picked, or the first one nobody is playing
  const ok = (h) => h && h !== state.selectedHero && !heroTaken(h, state[m.key]); if (ok(state[m.hero])) return state[m.hero];
  return ["petra", "socrates", "betto", "cockatoo"].find(ok) || "petra";
}

function syncCoopToggleUI() {
  if (!ui.btnCoopToggle) return;
  ui.btnCoopToggle.classList.toggle("active", Boolean(state.coopEnabled)); if (state.mode === "title") { if (!isOpen(state.selectedHero)) selectHero("cockatoo"); syncLocks(); }
  ui.btnCoopToggle.textContent = state.coopEnabled ? `👥 ${SEATS.filter((q) => seats[q]).length || 2} PLAYERS` : "👥 CO-OP: OFF";
}

// The little health cards of players 2, 3 and 4. The cards for 3 and 4 are copies of the one in index.html.
function mateHud(m) {
  if (m.ui) return m.ui; if (!ui.p2Hud) return null; let box = ui.p2Hud;
  if (m.n > 2) { box = ui.p2Hud.cloneNode(true); box.id = `p${m.n}-hud`; box.querySelectorAll("[id]").forEach((q) => { q.dataset.part = q.id.replace("p2-", ""); q.removeAttribute("id"); }); box.querySelector(".life").replaceChildren(); ui.p2Hud.parentElement.appendChild(box); }
  const part = (q) => box.querySelector(m.n > 2 ? `[data-part="${q}"]` : `#p2-${q}`); box.classList.add(`mate-${m.n}`); box.querySelector(".p2-tag").textContent = m.tag;
  return (m.ui = { box, name: part("callsign"), pad: part("pad-tag"), life: part("hp-pips"), sup: part("super-fill") });
}
function syncP2Hud() {
  for (const m of MATES) {
    const p2 = state[m.key], q = p2 || m.ui ? mateHud(m) : null; if (!q) continue;
    const show = Boolean(p2 && !(state.flight && state.flight.mech) && (state.mode === "playing" || state.mode === "paused" || state.mode === "interior"));
    q.box.classList.toggle("hidden", !show); if (!show) continue;
    q.box.classList.toggle("tight", party().length > 2); q.box.classList.toggle("lost", !m.pad.connected);
    q.name.textContent = p2.profile.callsign; q.pad.textContent = m.pad.connected ? (m.pad.isPlayStation ? "PS PAD" : "XBOX PAD") : "CONNECT A PAD";
    drawLife(q.life, p2); q.sup.style.width = `${Math.max(0, Math.min(100, (p2.superCharge / (p2.maxSuper || 100)) * 100))}%`;
  }
}

const standing = (h) => Boolean(h && h.hp > 0 && !(h.coopReviveTimer > 0));
// Who a boss goes after: the closest hero still on his feet.
function bossTarget(big) {
  const up = party().filter(standing), a = state.player; if (!up.length) return a; if (up.length === 1) return up[0]; if (big.isInIntro) return up[0];
  const d = (h) => Math.abs(h.footX - big.cx), near = up.reduce((q, h) => (d(h) < d(q) ? h : q)); if (!up.includes(big.coopTarget)) big.coopTarget = near;
  if (d(near) < d(big.coopTarget) - 90) big.coopTarget = near; // a little stubborn, so he doesn't flip back and forth between two heroes side by side
  return big.coopTarget;
}
// Explosions reach Player 2 as well.
function blastPlayer2(hits, x) {
  for (const m of MATES) { const b = state[m.key]; if (standing(b) && hits(b)) b.takeDamage(1, b.footX < x ? -1 : 1, fx); }
}
// Going up the stairs or in and out of a building: Player 2 comes along.
function bringPlayer2Along() {
  const a = state.player; for (const m of MATES) { const b = state[m.key]; if (!b) continue;
  b.x = a.x - (a.facing || 1) * 56 * (m.n - 1); b.y = a.y; b.vx = b.vy = 0; b.onLadder = false; b.activeLadder = null; b.crouching = false; b.invulnTimer = Math.max(b.invulnTimer, 0.8); }
}

// Everybody who has a seat gets a hero. Player 2 always does once co-op is on.
function spawnMates(announce = true) { for (const m of MATES) if (m.n === 2 || seats[m.seat]) spawnMate(m, announce); else state[m.key] = null; syncP2Hud(); }
function spawnMate(m, announce = true) {
  if (!state.player) return;
  state.coopEnabled = true;
  syncCoopToggleUI();
  state[m.key] = null; const heroId = state[m.hero] = freeHero(m);
  const p2 = state[m.key] = new Player(Math.max(40, state.player.x - 48 * (m.n - 1)), state.player.footY || GROUND_Y, heroId);
  p2.coopReviveTimer = 0;
  p2.bonusDamage = state.player.bonusDamage || 0;
  p2.bonusMaxHp = state.player.bonusMaxHp || 0;
  p2.maxHp = (p2.profile.maxHp || 4) + p2.bonusMaxHp;
  p2.hp = p2.maxHp;
  p2.invulnTimer = 1.6;
  syncP2Hud();
  if (announce) {
    sound.playPowerup();
    fx.addShockwave(p2.footX, p2.y + 52, 115, m.color);
    fx.burstFeathers(p2.footX, p2.y + 46, 18, p2.profile.featherPalette);
    showBanner(`👥 PLAYER ${m.n} JOINED THE FIGHT!`, `${p2.profile.callsign} DROPPED IN!${m.n < 4 ? " (LB/L1 = SWAP HERO)" : ""}`, 2.8);
    voices.sayCombatQuip(heroId, "powerup");
  }
}

function cycleMateHero(m) {
  const p2 = state[m.key]; if (!p2 || p2.coopReviveTimer > 0) return;
  const order = ["cockatoo", "petra", "socrates", "betto"], cur = order.indexOf(p2.characterId);
  for (let step = 1; step < order.length; step++) {
    const id = order[(cur + step) % order.length]; if (id === state.selectedHero || heroTaken(id, p2)) continue;
    if (p2.tagSwapTo(id, fx)) { state[m.hero] = id; syncP2Hud(); } break;
  }
}

function triggerMateSuper(m) {
  if (state.sky) { m.sup = true; return; }
  const p2 = state[m.key];
  if (!p2 || p2.coopReviveTimer > 0 || p2.superCharge < p2.maxSuper) return;
  p2.superCharge = 0;
  p2.invulnTimer = Math.max(p2.invulnTimer, 1.8);
  sound.playExplosion(true);
  fx.shake(18, 0.35);
  fx.addShockwave(p2.footX, p2.y + 52, 240, m.color);
  const dir = p2.facing || 1;
  for (let k = -2; k <= 2; k++) state.projectiles.push({ x: p2.cx + dir * 24, y: p2.cy + k * 14, vx: dir * 740, vy: k * 65, r: 14, damage: 4, friendly: true, piercing: true, hitIds: new Set(), life: 1.4, color: p2.profile.bulletColor || m.color });
  fx.addPopup(p2.footX, p2.y - 36, `⚡ ${m.tag} SUPER: ${p2.profile.name.toUpperCase()}!`, m.color, 18);
  syncP2Hud();
}

const eager = (list) => list.find((p) => p.buttons.some((b) => b && b.pressed)) || list[0] || null; // whoever is pressing something goes first
// forcedPad: Player 1 is on the keyboard, so this controller belongs to Player 2
function pollMates(dt, forcedPad = null) { for (const m of MATES) pollMate(m, dt, m.n === 2 ? forcedPad : null); }
function pollMate(m, dt = 1 / 60, forcedPad = null) {
  const p2Input = m.input, p2Gamepad = m.pad;
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(isRealGameController) : [];
  // His own seat's controller. Without a seat: the next controller nobody is using, once everybody before him is in.
  const set = state.coopEnabled && seated(), mine = set && seats[m.seat] ? padOf(seats[m.seat], isRealGameController) : null;
  const used = new Set([gamepadState.activeIndex, ...MATES.filter((o) => o !== m && (o.n < m.n || state[o.key])).map((o) => o.pad.index)]), next = m.n === 2 || Boolean(state[`player${m.n - 1}`]);
  const free = next && !state[m.key] && !seats[m.seat] ? eager(pads.filter((p) => !used.has(p.index))) : null;
  const gp2 = forcedPad || (mine ? (mine.index !== gamepadState.activeIndex ? mine : null) : set && m.n === 2 ? null : set || m.n > 2 ? free : state[m.key] ? pads.find((p) => p.index !== gamepadState.activeIndex) : eager(pads.filter((p) => p.index !== gamepadState.activeIndex))) || null;
  if (!gp2) {
    const gone = p2Gamepad.connected;
    p2Gamepad.connected = false;
    p2Gamepad.index = -1;
    if (gone && state[m.key]) syncP2Hud(); // shows CONNECT A PAD
    p2Input.gpLeft = false; p2Input.gpRight = false; p2Input.gpUp = false; p2Input.gpDown = false;
    p2Input.gpAimActive = false; p2Input.gpShoot = false; p2Input.gpJumpHeld = false; p2Input.gpDashHeld = false; for (const k of ["prevA", "prevStart", "prevShoot"]) p2Gamepad[k] = false;
    return;
  }

  p2Gamepad.connected = true;
  p2Gamepad.index = gp2.index;
  p2Gamepad.name = gp2.id || `Controller ${m.n}`;
  p2Gamepad.isPlayStation = detectPlayStationController(gp2.id);

  const isNonStdSony = gp2.mapping !== "standard" && p2Gamepad.isPlayStation;
  const rawB = (i, thresh = 0.35) => Boolean(gp2.buttons[i] && (gp2.buttons[i].pressed || gp2.buttons[i].value > thresh));
  let b, axX, axY, rX, rY, lt, rt, dL, dR;
  if (isNonStdSony) {
    const sm = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 13];
    b = (i, t = 0.35) => rawB(sm[i] ?? i, t);
    axX = gp2.axes[0] ?? 0; axY = gp2.axes[1] ?? 0; rX = gp2.axes[2] ?? 0;
    rY = gp2.axes.length >= 6 ? (gp2.axes[5] ?? 0) : 0;
    lt = rawB(6) || (gp2.axes.length >= 5 && ((gp2.axes[3] ?? -1) + 1) * 0.5 > 0.35);
    rt = rawB(7) || (gp2.axes.length >= 5 && ((gp2.axes[4] ?? -1) + 1) * 0.5 > 0.35);
    const hat = gp2.axes.length >= 10 ? gp2.axes[9] : 99;
    const hc = Math.abs(hat) > 1.15;
    dR = !hc && hat > -0.8 && hat < -0.05;
    dL = !hc && hat > 0.45 && hat < 0.95;
  } else {
    b = (i, t = 0.35) => rawB(i, t);
    axX = gp2.axes[0] ?? 0; axY = gp2.axes[1] ?? 0; rX = gp2.axes[2] ?? 0; rY = gp2.axes[3] ?? 0;
    lt = b(6); rt = b(7); dL = b(14); dR = b(15);
  }

  const cA = b(0), cB = b(1), cX = b(2), cY = b(3), cSwap = b(4), cRB = b(5), cStart = b(9);
  const cShoot = rt || cRB;

  if (!state[m.key] && state.mode === "playing" && state.runTime > 3.2 && state.runTime < 60 && m.hintRun !== state.runId) {
    m.hintRun = state.runId; // told once per run
    showBanner(`${["SECOND", "THIRD", "FOURTH"][m.n - 2]} CONTROLLER READY`, `PLAYER ${m.n}: PRESS ${p2Gamepad.isPlayStation ? "✕" : "A"} TO JOIN`, 2.6);
  }
  // Seamless Drop-In Co-Op: Press A/✕, Start, or Shoot on Controller 2 anytime during gameplay or title!
  const twin = m.n > 2 && pads.some((p) => used.has(p.index) && [0, 7, 9].some((i) => p.buttons[i] && p.buttons[i].pressed && gp2.buttons[i] && gp2.buttons[i].pressed)); // some computers list one controller twice: the same button at the same instant is one person
  if (!state.player2 && m.n === 2 && (state.mode === "playing" || state.mode === "title") || m.n > 2 && !state[m.key] && !twin && state.mode === "playing") {
    if ((cA && !p2Gamepad.prevA) || (cStart && !p2Gamepad.prevStart) || (cShoot && !p2Gamepad.prevShoot)) {
      if (state.mode === "title") {
        openJoin();
      } else {
        if (m.n > 2) seats[m.seat] = { kind: "pad", index: gp2.index, id: gp2.id };
        else {
        const on = pads.find((p) => p.index === gamepadState.activeIndex); // he pressed A in the middle of a game: he keeps this controller, and Player 1 keeps what he has
        seats.p1 = lastDevice === "pad" && on ? { kind: "pad", index: on.index, id: on.id } : { kind: "keys" };
        seats.p2 = { kind: "pad", index: gp2.index, id: gp2.id }; seats.p3 = seats.p4 = null;
        }
        spawnMate(m, true);
        p2Gamepad.joinedAt = performance.now();
      }
    }
  }

  const straightUp = axY < -0.68 && Math.abs(axX) < 0.34;
  const dz = straightUp ? 0.36 : 0.24;
  p2Input.gpLeft = axX < -dz || dL;
  p2Input.gpRight = axX > dz || dR;
  p2Input.gpUp = axY < -0.35;
  p2Input.gpDown = axY > 0.35;
  p2Input.gpLockAim = b(10);
  p2Input.gpAimActive = Math.hypot(rX, rY) > 0.32;
  p2Input.gpAimX = rX;
  p2Input.gpAimY = rY;
  p2Input.gpShoot = cShoot;
  p2Input.gpJumpHeld = cA;
  p2Input.gpDashHeld = cB;

  if (state[m.key] && !forcedPad && cStart && !p2Gamepad.prevStart && !(p2Gamepad.joinedAt > performance.now() - 400)) {
    if (state.mode === "playing") { pauseReturnMode = "playing"; setMode("paused"); }
    else if (state.mode === "paused") setMode(pauseReturnMode || "playing");
  }
  if (onTop()) {
    if (cA && !p2Gamepad.prevA) onTop().press();
  } else if (state.mode === "playing" && state[m.key] && state[m.key].coopReviveTimer <= 0) {
    const p2 = state[m.key];
    if (cA && !p2Gamepad.prevA) { sound.unlock(); p2.queueJump(); }
    if (!cA && p2Gamepad.prevA) p2.releaseJump();
    if (cX && !p2Gamepad.prevX) { sound.unlock(); p2.tryPunch(fx, state.projectiles); }
    if (cB && !p2Gamepad.prevB) { sound.unlock(); p2.tryDash(fx); }
    if (cY && !p2Gamepad.prevY) { sound.unlock(); triggerMateSuper(m); }
    if (cSwap && !p2Gamepad.prevSwap) { sound.unlock(); cycleMateHero(m); }
    if (lt && !p2Gamepad.prevLT && state.sky) { sound.unlock(); if (state.sky.dropBomb) state.sky.dropBomb(state.sky.riders[m.n - 1]); }
    else if (lt && !p2Gamepad.prevLT) {
      sound.unlock();
      // P2 throws a shared tactical bomb from P2's position!
      const econ = state.econ;
      const bType = (econ && econ.activeBomb) || "frag";
      if (econ && econ.bombs && (econ.bombs[bType] || 0) > 0) {
        econ.bombs[bType]--;
        const bDef = BOMB_CATALOG[bType] || BOMB_CATALOG.frag;
        state.bombs.push({
          type: bType, x: p2.cx + p2.facing * 20, y: p2.cy - 10,
          vx: p2.facing * 430, vy: -390, r: 13, spin: 0, life: 3.5,
          color: bDef.color, def: bDef
        });
        sound.playPunchSwing();
        syncCapsHud();
      }
    }
  }

  p2Gamepad.prevA = cA; p2Gamepad.prevB = cB; p2Gamepad.prevX = cX; p2Gamepad.prevY = cY;
  p2Gamepad.prevSwap = cSwap; p2Gamepad.prevLT = lt; p2Input.gpLT = Boolean(lt); p2Input.gpRT = Boolean(rt); p2Input.gpRB = Boolean(b(5)); p2Gamepad.prevShoot = cShoot; p2Gamepad.prevStart = cStart;
}

const state = {
  mode: "title", // 'title' | 'story' | 'scores' | 'playing' | 'interior' | 'paused' | 'gameover' | 'victory'
  selectedHero: "cockatoo",
  levelIndex: 0,
  badges: 0,
  storyQueue: [],
  storyIdx: 0,
  storyOnDone: null,
  nearDoor: null,
  nearSafe: null,
  flight: null, // { num, dist } while riding to the next level
  nearBridge: null,
  doorWalk: null,
  bridgeWalk: null,
  interior: null,
  streetSnapshot: null,
  hallFloorsCache: {},
  hallFade: 0,
  hallTransition: null,
  mobileZoom: false,
  time: 0,
  runTime: 0,
  hitstop: 0,
  cameraX: 0,
  score: 0,
  kills: 0,
  combo: 0,
  maxCombo: 1,
  comboTimer: 0,
  currentZoneIdx: 0,
  bannerTimer: 0,

  checkpointX: 120,
  checkpointY: GROUND_Y,
  arenaLocked: false,
  miniBossLocked: false,
  horde: { active: false, cleared: false, total: 25, spawned: 0, spawnTimer: 0, nextSupplyKill: 6 },
  rescueUsed: false,
  ratiniAssistUsed: false,
  rescueAlly: null,
  squadRelief: [],
  squadReliefWave: 0,
  bossDefeats: [],

  level: null,
  coopEnabled: false,
  p2Hero: "petra", p3Hero: "socrates", p4Hero: "betto",
  player: new Player(120, GROUND_Y),
  player2: null, player3: null, player4: null,
  enemies: [],
  miniBoss: null,
  boss: null,
  projectiles: [],
  shockwaves: [],
  bombs: [],
  firePools: []
};

function loadHighScores() {
  try {
    const raw = localStorage.getItem("ff_highscores_v1");
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((e) => e && Number.isFinite(e.score)) : [];
  } catch {
    return [];
  }
}

function saveHighScore() {
  if (state.score <= 0 || DEV.on || state.flight) return; // developer runs never go on the scoreboard
  const all = loadHighScores(), mine = all.find((e) => e.run && e.run === state.runId);
  if (mine && mine.score >= state.score) return; // dying five times is not five entries
  const list = all.filter((e) => e !== mine);
  const meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
  const mins = Math.floor(state.runTime / 60);
  const secs = String(Math.floor(state.runTime % 60)).padStart(2, "0");
  list.push({
    run: state.runId,
    score: state.score,
    hero: HERO_ROSTER[state.selectedHero]?.name || "Captain Cockatoo",
    chapter: meta.code,
    badges: state.badges,
    time: `${mins}:${secs}`
  });
  list.sort((a, b) => b.score - a.score);
  try {
    localStorage.setItem("ff_highscores_v1", JSON.stringify(list.slice(0, 6)));
  } catch {}
}

function renderHighScoresList() {
  if (!ui.scoresList) return;
  const list = loadHighScores();
  if (!list.length) {
    ui.scoresList.innerHTML = `<div class="score-empty">No missions recorded yet — deploy and smash Caliban's bots to claim #1!</div>`;
    return;
  }
  ui.scoresList.innerHTML = list
    .map(
      (s, i) => `
      <div class="score-entry ${i === 0 ? "top" : ""}">
        <span class="score-rank">#${i + 1}</span>
        <span><b>${s.hero}</b> • ${s.chapter}</span>
        <span>🪶 ${s.badges || 0}/5</span>
        <span>⏱ ${s.time || "0:00"}</span>
        <span class="score-pts">${String(s.score).padStart(5, "0")}</span>
      </div>`
    )
    .join("");
}

function syncLevelPreview() {
  const meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
  if (ui.hudLevelBadge) {
    ui.hudLevelBadge.textContent = `LEVEL ${shownNum(meta)} / ${LEVELS_SHOWN}`;
    ui.hudLevelBadge.style.background = `linear-gradient(135deg, ${meta.accent}, #ff5436)`;
  }
  if (ui.levelBriefPreview) {
    const tag = ui.levelBriefPreview.querySelector(".lbp-tag");
    if (tag) tag.textContent = `⚠ LEVEL ${shownNum(meta)} CRISIS`;
    ui.levelBriefPreview.style.borderColor = meta.accent;
  }
  if (ui.levelBriefText) {
    ui.levelBriefText.textContent = (RIDES[state.pickRide] || {}).problem || meta.problem || meta.subtitle;
  }
  if (ui.btnStart) {
    ui.btnStart.textContent = `PLAY LEVEL ${shownNum(meta)}: ${(RIDES[state.pickRide] || {}).title || meta.shortTitle.toUpperCase()}`;
  }
}

function selectLevel(idx, autoHero = true, ride = "") {
  state.pickRide = ride; // "boat", "climb" or "grounded": the rides that are levels of their own
  state.levelIndex = Math.max(0, Math.min(CAMPAIGN_LEVELS.length - 1, idx));
  if (autoHero && LEVEL_AUTO_HERO[state.levelIndex]) {
    state.selectedHero = ride === "sea" ? "cockatoo" : autoHeroFor(state.levelIndex); // the Captain has all his swimming drawings
    if (ui.selectCockatoo) ui.selectCockatoo.classList.toggle("selected", state.selectedHero === "cockatoo");
    if (ui.selectPetra) ui.selectPetra.classList.toggle("selected", state.selectedHero === "petra");
    if (ui.selectSocrates) ui.selectSocrates.classList.toggle("selected", state.selectedHero === "socrates");
    if (ui.selectBetto) ui.selectBetto.classList.toggle("selected", state.selectedHero === "betto");
  }
  if (ui.levelSelect) {
    ui.levelSelect.querySelectorAll(".lvl-pill").forEach((el) => {
      el.classList.toggle("selected", Number(el.dataset.level) === state.levelIndex && (el.dataset.ride || "") === (state.pickRide || ""));
    });
  }
  setHired(state.levelIndex < 2); syncLocks();
  syncLevelPreview();
  syncHeroIdentity();
  syncTitleGamepadFocus();
  sound.unlock();
  sound.playUiSelect();
}

// Left / right along the level buttons, The Climb included.
function stepLevelPick(dir) {
  const pills = ui.levelSelect ? Array.from(ui.levelSelect.querySelectorAll(".lvl-pill")) : [];
  if (!pills.length) return;
  const at = Math.max(0, pills.findIndex((el) => Number(el.dataset.level) === state.levelIndex && (el.dataset.ride || "") === (state.pickRide || "")));
  const el = pills[(at + dir + pills.length) % pills.length];
  selectLevel(Number(el.dataset.level), true, el.dataset.ride || "");
}

function cycleTagTeamHero() {
  if (state.sky && state.sky.boss2) return; // in the giant robot this button is the shield
  if (state.mode !== "playing" || state.player.coopReviveTimer > 0) return;
  const order = ["cockatoo", "petra", "socrates", "betto"].filter((id) => !heroTaken(id, state.player) && isOpen(id)); // never the same hero as another player, and nobody who is still locked up
  if (order.length < 2) return;
  const nextHero = order[(order.indexOf(state.selectedHero) + 1) % order.length];
  if (state.player.tagSwapTo(nextHero, fx)) {
    state.selectedHero = nextHero;
    syncHeroIdentity();
    syncHpHud();
    voices.sayCombatQuip(nextHero, "start", true);
    rumbleGamepad(0.25, 0.35, 110);
  }
}

function drawStudioPortraitToCanvas(canvasEl, heroId, accent = "#5ceeff") {
  if (!canvasEl) return false;
  const img = assets && assets.portraits && assets.portraits[heroId];
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const g = canvasEl.getContext("2d");
  const W = canvasEl.width;
  const H = canvasEl.height;
  g.clearRect(0, 0, W, H);
  // Cover-crop cleanly preserving 100% true aspect ratio (zero squish!)
  const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = (W - dw) * 0.5;
  const dy = (H - dh) * 0.25;
  g.save();
  g.beginPath();
  g.roundRect(0, 0, W, H, 10);
  g.clip();
  g.drawImage(img, dx, dy, dw, dh);
  // Subtle cinematic edge vignette
  const vig = g.createLinearGradient(0, H * 0.72, 0, H);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(6,10,16,0.45)");
  g.fillStyle = vig;
  g.fillRect(0, H * 0.72, W, H * 0.28);
  g.restore();
  return true;
}

// The talking faces: pixels of assets/portrait_*.jpg (360 x 400). seam = the mouth line from the corner to the tip, low = the lower beak.
// The lower beak swings open round the corner of the mouth (turn, in radians) and slides down (drop, in pixels).
const HERO_TALK_FACE_SPECS = {
  cockatoo: { zoom: 1.6, focusU: 0.57, focusV: 0.42, lidColor: "#ece9e4", eyes: [[196, 131, 9, 9.5], [214, 131, 5, 8.5]], turn: 0.34, drop: 1,
    seam: [[181, 152], [190, 155], [205, 161], [221, 174]], low: [[214, 180], [207, 189], [199, 185], [190, 174]] },
  petra: { zoom: 1.12, focusU: 0.68, focusV: 0.55, lidColor: "#d58a9b", eyes: [[217, 227, 36, 21], [306, 228, 17, 21]], turn: 0.16, drop: 5,
    seam: [[242, 267], [256, 271], [270, 273], [302, 277]], low: [[294, 286], [283, 290], [268, 289], [254, 281]] },
  socrates: { zoom: 1.4, focusU: 0.64, focusV: 0.33, lidColor: "#b8321e", eyes: [[277, 126, 21, 17]], turn: 0, drop: 9,
    seam: [[225, 160], [233, 157], [243, 157], [252, 163], [255, 167]], low: [[250, 179], [243, 188], [235, 185], [228, 177], [224, 167]] },
  betto: { zoom: 1.15, focusU: 0.68, focusV: 0.5, lidColor: "#6aa6dc", eyes: [[223, 175, 25, 31], [267, 176, 8, 26]], turn: 0.17, drop: 2,
    seam: [[188, 218], [205, 234], [230, 246], [260, 255], [290, 257], [301, 255]], low: [[298, 262], [270, 270], [243, 278], [218, 281], [196, 263], [184, 240]] }
};

function drawAnimatedHeroFaceCanvas(canvasEl, heroId, isSpeaking, time) {
  if (!canvasEl) return false;
  const img = assets && assets.portraits && assets.portraits[heroId];
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const spec = HERO_TALK_FACE_SPECS[heroId] || HERO_TALK_FACE_SPECS.cockatoo;
  const g = canvasEl.getContext("2d");
  const W = canvasEl.width;
  const H = canvasEl.height;
  g.clearRect(0, 0, W, H);

  const baseScale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (spec.zoom || 1.2);
  const talkBob = isSpeaking ? Math.sin(time * 13) * 1.8 : Math.sin(time * 2.2 + heroId.length) * 0.6;
  const dw = img.naturalWidth * baseScale;
  const dh = img.naturalHeight * baseScale;
  const dx = Math.min(0, Math.max(W - dw, W * 0.5 - (spec.focusU || 0.5) * dw));
  const dy = Math.min(-1, Math.max(H - dh + 1, H * 0.44 - (spec.focusV || 0.35) * dh)) + (isSpeaking ? 0 : talkBob);

  g.save();
  g.beginPath();
  g.roundRect(0, 0, W, H, 8);
  g.clip();
  g.drawImage(img, dx, dy, dw, dh);

  // Talking: only while his recording plays
  const at = ([x, y]) => [dx + x * dw / 360, dy + y * dh / 400], open = isSpeaking ? talkOpen(time) : 0;
  if (open > 0.04) {
    const [hx, hy] = spec.seam[0], an = spec.turn * open, dn = spec.drop * open;
    const swing = ([x, y]) => [hx + (x - hx) * Math.cos(an) - (y - hy) * Math.sin(an), hy + (x - hx) * Math.sin(an) + (y - hy) * Math.cos(an) + dn];
    const path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...at(p)) : g.moveTo(...at(p)))); g.closePath(); };
    const moved = spec.seam.map(swing), low = spec.seam.concat(spec.low);
    g.fillStyle = "#3a0d10"; path(spec.seam.concat([...moved].reverse())); g.fill();
    const mid = moved[Math.floor(moved.length / 2)], [tx, ty] = at(mid); g.save(); path(spec.seam.concat([...moved].reverse())); g.clip(); g.fillStyle = "#cf5a66"; g.beginPath(); g.ellipse(tx, ty, 13 * dw / 360, 4.5 * dh / 400, an, 0, 7); g.fill(); g.restore();
    g.save(); path(low.map(swing)); g.clip(); const [cx, cy] = at([hx, hy + dn]), [ox, oy] = at([hx, hy]); g.translate(cx, cy); g.rotate(an); g.translate(-ox, -oy); g.drawImage(img, dx, dy, dw, dh); g.restore();
  }

  // 2) Organic staggered eye blink across all 4 heroes (drawn AFTER upperMask so blinks are never overwritten!)
  const seed = heroId === "cockatoo" ? 0.3 : heroId === "petra" ? 1.7 : heroId === "socrates" ? 2.9 : 4.1;
  const blinkCycle = (time + seed) % 3.6;
  const blinkAmt = blinkCycle < 0.15 ? Math.sin((blinkCycle / 0.15) * Math.PI) : 0;
  if (blinkAmt > 0.08) {
    g.fillStyle = spec.lidColor;
    for (const eye of spec.eyes) {
      const [ex, ey] = at(eye), rx = eye[2] * dw / 360, ry = eye[3] * dh / 400;
      g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); g.save(); g.clip(); g.fillRect(ex - rx, ey - ry, rx * 2, ry * 2 * blinkAmt); g.restore();
    }
  }

  const vig = g.createLinearGradient(0, H * 0.74, 0, H);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(6,10,16,0.52)");
  g.fillStyle = vig;
  g.fillRect(0, H * 0.74, W, H * 0.26);
  g.restore();
  return true;
}

// General Blackpaw in the war room (js/briefing.js). num = level he is explaining, or "end" for the finale.
let briefingScene = null;
function openBriefing(num, onDone) {
  if (num === 3) preloadHarbor().catch(() => {}); // download the 3D harbor while they talk
  const beats = BRIEFINGS[num];
  if (!beats || !beats.length) { onDone(); return; }
  if (!briefingScene) briefingScene = new Briefing(document.getElementById("brief-canvas"));
  briefingScene.open(num);
  state.storyQueue = beats;
  state.storyIdx = 0;
  state.storyOnDone = onDone;
  state.storyNum = num;
  gamepadState.storyFocusIdx = 0;
  setMode("story");
  renderStoryBeat();
  syncStoryGamepadFocus();
}

function renderStoryBeat() {
  const beat = state.storyQueue[state.storyIdx];
  if (!beat) { finishStoryCutscene(); return; }
  const isLast = state.storyIdx >= state.storyQueue.length - 1;
  if (ui.btnStoryNext) ui.btnStoryNext.textContent = isLast ? (state.storyNum === "end" ? "THE END (A / SPACE)" : "MOVE OUT! (A / SPACE)") : "NEXT (A / SPACE)";
  // Words on screen only if he asked for them, or if there is nothing to hear: no recording of that line yet, or the voices are off.
  briefingScene.words = gameSettings.captions || !voices.recorded(beat.id) || voices.muted || voices.voiceVol <= 0.001 || voices.masterVol <= 0.001;
  briefingScene.beat(beat);
  if (/_start_\d/.test(beat.id || "")) { (voices.said || (voices.said = [])).push(beat.id); if (voices.said.length > 5) voices.said.shift(); } // borrowed from the street: nobody says it again a minute later
  if (beat.music) sound.jukePlay({ key: `mz_${beat.music}`, url: `assets/music/mile_zero/${beat.music}?v=580`, onEnd: () => sound.jukeStop() });
  if (beat.quiet) sound.jukeStop(); // the song drops out so you can hear the static
  if (beat.text) voices.speakLine(beat.id, beat.text, beat.who); else voices.stopSpeech();
}

function advanceStoryBeat() {
  if (state.storyIdx < state.storyQueue.length - 1) {
    state.storyIdx++;
    renderStoryBeat();
  } else {
    finishStoryCutscene();
  }
}

function finishStoryCutscene() {
  voices.stopSpeech();
  if (state.storyNum === "end") sound.jukeStop();
  const cb = state.storyOnDone;
  state.storyOnDone = null;
  if (cb) cb();
}

function isPhoneViewport() {
  const coarse = typeof window !== "undefined" && (navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches));
  const shortSide = typeof window !== "undefined" ? Math.min(window.innerWidth, window.innerHeight) : 900;
  return Boolean(coarse && shortSide <= 580);
}

state.mobileZoom = isPhoneViewport();

function getActiveCameraZoom() {
  if (!state.mobileZoom) return 1.0;
  // Ease zoom back cleanly during locked Boss & Horde Arenas so bosses/airstrikes never attack from off-screen!
  if (state.arenaLocked || state.miniBossLocked || (state.horde && state.horde.active)) return 1.24;
  return 1.56;
}

function syncZoomUI() {
  if (!ui.btnZoom) return;
  ui.btnZoom.classList.toggle("active", state.mobileZoom);
  ui.btnZoom.title = state.mobileZoom
    ? "Close-Up Phone Zoom: ON (1.92×) — Click to switch to Wide View"
    : "Close-Up Phone Zoom: OFF (1.0×) — Click to zoom in closer";
}

function syncVoiceUI() {
  const on = voices.ttsEnabled;
  if (ui.btnVoice) {
    ui.btnVoice.classList.toggle("active", on);
    ui.btnVoice.textContent = on ? "🗣" : "🚫";
    ui.btnVoice.title = on
      ? "Spoken Voices: ON — Click or press V to disable robot TTS (comic bubbles stay on)"
      : "Spoken Voices: OFF — Click or press V to re-enable";
  }
  if (ui.btnVoicePause) {
    ui.btnVoicePause.textContent = on ? "VOICES: ON (V)" : "VOICES: OFF (V)";
  }
}

function syncMusicUI() {
  if (!ui.btnMusic) return;
  const on = !sound.musicMuted && !sound.muted;
  ui.btnMusic.classList.toggle("active", on);
  ui.btnMusic.textContent = sound.musicMuted ? "🔇" : "🎵";
  ui.btnMusic.title = sound.musicMuted
    ? "Music Soundtrack: OFF — Click or press N to re-enable"
    : "Music Soundtrack: ON — Click or press N to mute music only";
}

function syncMusicState() {
  const bossActive = !!(state.arenaLocked || state.miniBossLocked || (state.horde && state.horde.active));
  const interiorActive = state.mode === "interior" || state.mode === "jukebox" || (state.mode === "pipboy" && pipState.returnMode === "interior");
  const dialogueOpen = !!(state.interior && state.interior.activeNpc);
  const keepPaused = state.mode === "settings" && settingsReturnMode === "paused";
  sound.syncMusicContext({
    mode: state.mode,
    levelIndex: state.levelIndex,
    bossMode: bossActive,
    interiorMode: interiorActive,
    dialogueOpen,
    keepPaused
  });
}

voices.onSpeak = (sec) => sound.duckForSpeech(sec);
setTalkCheck((id) => voices.isSpeakerTalking(id));
setNpcTalkCheck((npc) => voices.isSpeakerTalking(npc.id) || Boolean(state.interior && state.interior.activeNpc === npc && performance.now() < (npc.readUntil || 0)));

let lastMouseMove = -1e9;
// Closest living villain on screen; bugs, thugs, mini-bosses and bosses all count.
function nearestVillain(p) {
  let best = null, bestD = 640;
  const look = (o) => {
    if (!o || o.dead || o.flankWaiting || o.submerged || !Number.isFinite(o.cx)) return;
    const sx = o.cx - state.cameraX;
    if (sx < -10 || sx > 1290) return;
    const d = Math.hypot(o.cx - p.footX, o.cy - (p.footY - 56));
    if (d < bestD) { bestD = d; best = o; }
  };
  for (const en of state.enemies || []) look(en);
  for (const b of [state.miniBoss, state.boss]) if (b && b.active) { if (b.isInIntro) continue; const d = bestD; bestD = Math.max(bestD, 1000); look(b); if (best !== b) bestD = d; }
  return best;
}

function hasEnemyCrowdingPlayer(radius = 185) {
  const p = state.player;
  if (!p || !state.enemies) return false;
  for (const en of state.enemies) {
    if (!en.dead && !en.flankWaiting && Math.hypot(en.cx - p.footX, en.cy - (p.footY - 56)) <= radius) {
      return true;
    }
  }
  if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && Math.abs(state.miniBoss.cx - p.footX) <= radius + 65) return true;
  if (state.boss && state.boss.active && !state.boss.dead && Math.abs(state.boss.cx - p.footX) <= radius + 55) return true;
  return false;
}

// === 360° ANTI-SWARM REPULSOR SHOCKWAVE BLAST ("GET BACK!" CROWD-BREAKER!) ===
function triggerRepulsorBlast(showNotReady = false, forceFree = false) {
  if (state.sky) return;
  const p = state.player;
  if (!p || state.mode !== "playing") return false;
  if (!forceFree) {
    if ((p.repulsorCharges || 0) > 0) {
      p.repulsorCharges -= 1;
    } else if ((p.repulsorCooldown || 0) > 0) {
      if (showNotReady) {
        fx.addPopup(p.footX, p.y - 24, `REPULSOR RECHARGING (${p.repulsorCooldown.toFixed(1)}s)`, "#8ab4d0", 14);
        sound.playUiSelect();
      }
      return false;
    } else {
      const rTier = p.repulsorTier || 0;
      p.repulsorCooldown = Math.max(2.8, 5.2 - rTier * 0.75);
    }
  }

  const rTier = p.repulsorTier || 0;
  const rad = 280 + rTier * 42;
  const dmg = 2 + rTier;
  const cx = p.footX;
  const cy = p.footY - 58;

  p.invulnTimer = Math.max(p.invulnTimer, 0.58);
  p.repulsorFlash = 0.32;
  p.scaleX = 1.24;
  p.scaleY = 0.84;
  sound.playExplosion(false);
  sound.playShieldBlock();
  fx.addShockwave(cx, cy, rad * 0.6, "#ffffff");
  fx.addShockwave(cx, cy, rad, "#5ceeff");
  fx.addShockwave(cx, cy, rad * 1.18, "#ffd166");
  fx.burstSparks(cx, cy, 32, "#5ceeff");
  fx.burstFeathers(cx, cy, 18, p.profile?.featherPalette || ["#5ceeff", "#ffd166"]);
  fx.shake(13, 0.28);
  fx.addPopup(cx, p.y - 30, "💥 GET BACK!!", "#ffd166", 21);
  rumbleGamepad(0.65, 0.72, 200);

  // 1) Vaporize all surrounding hostile bullets/projectiles on BOTH sides!
  for (let pi = state.projectiles.length - 1; pi >= 0; pi--) {
    const pr = state.projectiles[pi];
    if (!pr.friendly && Math.hypot(pr.x - cx, pr.y - cy) <= rad + 45) {
      fx.burstSparks(pr.x, pr.y, 6, "#5ceeff");
      state.projectiles.splice(pi, 1);
    }
  }

  // 2) Violently hurl EVERY surrounding enemy on BOTH left and right sides backward + stun!
  const pushSpd = 820 + rTier * 95;
  for (const en of state.enemies) {
    if (en.dead || en.flankWaiting) continue;
    const dist = Math.hypot(en.cx - cx, en.cy - cy);
    if (dist <= rad) {
      const dir = en.cx < cx ? -1 : (en.cx > cx ? 1 : -p.facing);
      en.repulseVx = dir * pushSpd;
      if (en.type !== "turret") {
        en.vy = -260;
        en.onGround = false;
      }
      en.applyStatus("stun", 1.35);
      const killed = en.damage(dmg, dir, fx);
      if (killed) {
        state.kills++;
        p.addSuper(10);
        addScore(en.scoreValue, en.cx, en.y - 16, "SHOCK KO!");
        spawnEnemyLootDrop(en);
      }
    }
  }

  // 3) Shove nearby bosses back slightly to create breathing room!
  if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && Math.hypot(state.miniBoss.cx - cx, state.miniBoss.cy - cy) <= rad + 95) {
    const dir = state.miniBoss.cx < cx ? -1 : 1;
    state.miniBoss.x = Math.max(state.miniBoss.arenaLeft + 20, Math.min(state.miniBoss.arenaRight - state.miniBoss.w - 20, state.miniBoss.x + dir * 72));
    state.miniBoss.damage(dmg, fx);
  }
  if (state.boss && state.boss.active && !state.boss.dead && Math.hypot(state.boss.cx - cx, state.boss.cy - cy) <= rad + 85) {
    const dir = state.boss.cx < cx ? -1 : 1;
    if (state.boss.arenaLeft !== undefined) {
      state.boss.x = Math.max(state.boss.arenaLeft + 20, Math.min(state.boss.arenaRight - state.boss.w - 20, state.boss.x + dir * 64));
    }
    state.boss.damage(dmg, fx);
  }
  syncPowerupHud();
  return true;
}

function triggerSuperMove() {
  if (state.sky) { state.skySuper1 = true; return; }
  const res = state.player.trySuper(state.projectiles, fx);
  if (!res) return;
  showBanner(res.sub, res.main, 2.0);
  voices.sayCombatQuip(state.selectedHero, "super", true);
  rumbleGamepad(0.7, 0.75, 280);
  state.hitstop = 0.06;
}

// === RATINI NEVER SHUTS UP ===
// Mike's lines for him, said out loud in the scrap mech fight and again when he turns up on the rides. at = he saves it until he is this badly beaten (1 = fresh, 0 = done).
// hero = only makes sense with that hero there. Record them as ratini_1.mp3 to ratini_10.mp3.
const RATINI_LINES = [
  { id: "ratini_1", text: "I ordered this suit three sizes up, just to beat you in it!", first: true },
  { id: "ratini_7", text: "Is that a blaster or a birthday candle?" },
  { id: "ratini_5", text: "Hey! Hey! Watch the lapels! That's imported!", at: 0.85 },
  { id: "ratini_2", text: "Hold still! I'm trying to be magnificent here!" },
  { id: "ratini_9", text: "You missed! Okay, you didn't miss. But it didn't hurt! Okay, it hurt!", at: 0.65 },
  { id: "ratini_4", text: "I've scraped tougher birds than you off my shoes!" },
  { id: "ratini_10", text: "When I'm done, they'll be stuffing pillows with you, ya dang Cockatoo!", hero: "cockatoo" },
  { id: "ratini_3", text: "Hey, they're gonna name a sewer after me. A BIG one!" },
  { id: "ratini_6", text: "Boys! Boys? Why am I the only one working here?", at: 0.4 },
  { id: "ratini_8", text: "Hey! My voice is NOT squeaky! It's COMMANDING!" }
];
const ratiniTalk = { said: new Set(), wait: 1.2 };
function ratiniTalks(dt, health) {
  ratiniTalk.wait -= dt; if (state.level.story && state.level.story.talking()) return;
  if (ratiniTalk.wait > 0 || voices.speakingSpeaker) return; // never talks over anybody
  const fits = (l) => !ratiniTalk.said.has(l.id) && (!l.first || state.miniBoss) && (!l.at || health <= l.at) && (!l.hero || state.selectedHero === l.hero || heroTaken(l.hero));
  if (RATINI_LINES.every((l) => ratiniTalk.said.has(l.id) || l.hero)) ratiniTalk.said.clear(); // he has used them all: start over
  const line = RATINI_LINES.find((l) => l.at && fits(l)) || RATINI_LINES.find(fits);
  ratiniTalk.wait = 4.5 + Math.random() * 2.5;
  if (!line) return;
  ratiniTalk.said.add(line.id);
  voices.speakLine(line.id, line.text, "ratini");
}

// === LEVEL 9: HOVER BIKES (the level itself lives in skyrun.js) ===
let skyRun = null, boatRun = null, squadRun = null;
const skyHooks = {
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `LEVEL 13 // ${name}`; },
  hp: () => { syncHpHud(); syncP2Hud(); syncPowerupHud(); },
  rumble: (a, b, ms) => rumbleGamepad(a, b, ms),
  quip: (kind) => voices.sayCombatQuip(state.selectedHero, kind, kind === "victory"),
  banner: (sub, main, t) => showBanner(sub, main, t),
  kill: (score, x, y) => { state.kills++; bumpCombo(); addScore(score, x, y); },
  vial: (x, y) => { if (state.econ) state.econ.vials += 1; syncCapsHud(); sound.playPickup(false); addScore(50, x, y - 14, "+1 💧"); },
  progress: (f) => { if (ui.progressFill) ui.progressFill.style.width = `${Math.max(0, Math.min(100, f * 100))}%`; },
  checkpoint: (dist, name, idx) => {
    state.checkpointX = dist;
    skyHooks.zone(name);
    sound.playCheckpoint();
    showBanner("CHECKPOINT SAVED", name, 2.2);
    triggerCampaignAutoSave("CHECKPOINT");
  },
  bossIntro: (title) => {
    sound.setBossMode(true); sound.playBossRoar();
    if (ui.bossTitle) ui.bossTitle.textContent = title;
    if (ui.bossBarFill) ui.bossBarFill.style.width = "100%";
    ui.bossHud.classList.remove("hidden");
    showBanner("LEVEL 13 FINAL BOSS", "EMPEROR CALIBAN: CLIMB OR DIVE PAST HIS FLAMES!", 3);
    voices.bossKind = state.sky ? "caliban" : state.boss.bossKind || "caliban";
    voices.sayCombatQuip(state.selectedHero, "boss", true);
  },
  say: (id, text, who) => voices.speakLine(id, text, who),
  ratini: (dt, health) => ratiniTalks(dt, health),
  bossBar: (f) => {
    if (f === null) { ui.bossHud.classList.add("hidden"); sound.setBossMode(false); syncMusicState(); }
    else ui.bossBarFill.style.width = `${f * 100}%`;
  },
  gameOver: () => { sound.playExplosion(false); sayWhatGotYou(); setMode("gameover"); },
  // flights between levels
  halfway: (dist) => { state.flight.dist = dist; sound.playCheckpoint(); showBanner("CHECKPOINT", "HALFWAY THERE", 1.8); },
  arriving: (num) => {
    sound.playVictory(); showBanner("NOW ARRIVING", CAMPAIGN_LEVELS[num - 1].title, 2.4); },
  arrived: () => {
    const shotDown = state.flight && state.flight.num === 7;
    state.flight = null; state.sky = null;
    if (shotDown) { startGrounded(0, true); return; } // js/squadrun.js: shot down over the city
    startGame(false, true);
    saveCampaignProgress(state); // keep the water vials picked up on the way
  },
  victory: () => {
    if (state.econ && !state.econ.completedLevels.includes(state.levelIndex)) { state.econ.completedLevels.push(state.levelIndex); saveWarpProgress(state.econ); }
    showLevelComplete();
  }
};

const boatHooks = { ...skyHooks, points: (n, x, y) => addScore(n, x, y),
  arriving: () => { sound.playVictory(); loadSea(); showBanner("HARBOR CLEAR", "THE DOCKS ARE JUST AHEAD!", 2.4); },
  arrived: () => { state.flight = null; state.sky = null; startSea(); saveCampaignProgress(state); } }; // something is waiting under the boat: js/undersea.js
// Shared setup for the rides between levels: clears the old level away and heals everybody.
function prepareRide() {
  state.miniBoss = null; state.interior = null; state.enemies = []; state.projectiles = []; state.shockwaves = []; state.bossDefeats = [];
  state.arenaLocked = state.miniBossLocked = false;
  if (state.horde) state.horde.active = false;
  state.levelCleared = false; state.streetSnapshot = null; state.hallTransition = null; state.hallFade = 0; state.doorWalk = null; state.bombs = []; state.firePools = [];
  state.score = 0; state.kills = 0; state.combo = 0; state.comboTimer = 0; state.cameraX = 0; state.hitstop = 0; FREED.run = 0; FREED.list = [];
  state.checkpointX = 140; state.checkpointY = GROUND_Y;
  const p = state.player;
  p.setCharacter(state.selectedHero);
  p.onLadder = p.crouching = false; p.coopReviveTimer = 0;
  p.maxHp = (p.profile.maxHp || 4) + (p.bonusMaxHp || 0); p.hp = p.maxHp; p.invulnTimer = 1.6;
  if (state.coopEnabled) spawnMates(false); else clearMates();
}

// The Climb (js/climb.js): the vertical level between Level 4 and the flight to the Sky-Fortress. floor = where to start after a knockout.
let climbRun = null;
const KO_KINDS = KO;
const PINFEATHER_LINES = { 1: "Mind the gap! Hee hee hee!", 2: "Going up? I'm going BOOM!", 3: "I took out the stairs! And the lobby! And the plumbing!", 4: "Hold still! I'm trying to blow you up!" };
// More for him to say in The Climb. Each one joins in by itself once its recording is in assets/voices and its name is in RECORDED_CLIPS (VOICE_SCRIPT_PINFEATHER.txt).
Object.assign(PINFEATHER_LINES, {
  5: "Now you see me! Now you go BOOM!", 6: "I built this backpack myself! It only blew up twice!", 7: "Special delivery! Sign here, here, and RUN!", 8: "Stairs? Who needs stairs?",
  9: "Still climbing? I'm running out of floors to blow up!", 10: "You can't catch me! I can't even catch me!", 11: "Is it getting warm in here? That's the fuse!", 12: "Tick tock! Tick tock! Guess what's in my pocket!",
  13: "Don't look down! Ha! You looked down!", 14: "I've got a bomb for every floor! And a spare!", 15: "My doctor says I should blow up less. I'M my doctor!", 16: "Shoo! Shoo! This is a demolition zone!"
});
const PINFEATHER_AT = { 1: 1, 2: 2, 3: 3, 4: 4, 6: 1, 8: 4, 10: 2 }; // which line he opens with on which floor of The Climb
let pinBag = [], pinLast = 0;
// Dr. Pinfeather says one: the line for this floor the first time, after that whatever he hasn't said for a while. Returns how long it takes.
function pinSays(floor, fresh) {
  const can = Object.keys(PINFEATHER_LINES).map(Number).filter((n) => voices.recorded(`climb_${n}`)); let n = fresh && PINFEATHER_AT[floor];
  if (!n || n === pinLast || !can.includes(n)) { pinBag = pinBag.filter((q) => can.includes(q) && q !== pinLast); if (!pinBag.length) pinBag = can.filter((q) => q !== pinLast).sort(() => Math.random() - 0.5); n = pinBag.pop(); }
  pinBag = pinBag.filter((q) => q !== n); pinLast = n; voices.speakLine(`climb_${n}`, PINFEATHER_LINES[n], "pinfeather"); return n === 3 ? 3.9 : 2.7;
}
const climbHooks = {
  ...skyHooks,
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `THE CLIMB // ${name}`; },
  points: (n, x, y) => addScore(n, x, y),
  cd: (x, y) => {
    const def = rollMileZeroCd(1); if (!def) return;
    if (!state.econ) state.econ = createEconomyState();
    addLootItem(state.econ, def, 1); celebrateCd(def); state.econ.vials += 25; syncCapsHud(); fx.addPopup(x, y, `${def.name} (+25 💧)`, "#ffd166", 16);
  },
  topped: () => { sound.playVictory(); showBanner("SHE'S COMING DOWN!", "EVERYBODY ON THE BIKES!", 2.6); },
  kaboom: () => voices.speakLine("climb_boom", "Ka-boom! Oh, I love my job!", "pinfeather"),
  pin: pinSays, pinTalking: () => voices.isSpeakerTalking("pinfeather"),
  quip: (kind) => { if (!voices.isSpeakerTalking("pinfeather")) skyHooks.quip(kind); }, // nobody talks over the doctor
  climbed: () => { state.flight = null; state.sky = null; saveCampaignProgress(state); openBriefing(5, () => startFlight(5)); }
};
function startClimb(floor = 0) {
  state.pickRide = "";
  state.flight = { num: 5, dist: floor, climb: true };
  state.levelIndex = 4;
  prepareRide();
  if (!climbRun) climbRun = new Climb({ state, fx, assets, hooks: climbHooks, drawPlayer, onFloor: (i) => { state.flight.dist = i; if (i) triggerCampaignAutoSave("CHECKPOINT"); } });
  climbRun.reset(floor);
  state.sky = climbRun; leavePictures();
  sound.setBossMode(false); sound.setInteriorMode(false);
  ui.bossHud.classList.add("hidden");
  syncHeroIdentity(); syncHpHud(); syncP2Hud(); syncScoreHud(); syncCapsHud(); syncPowerupHud();
  if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = `LEVEL 7 / ${LEVELS_SHOWN}`;
  setMode("playing");
  showBanner("THE CLIMB", "GET TO THE ROOF!", 2.6);
}

// Skyscraper climbs (js/highrise.js): the road is blocked, so over the top. The street stays loaded and waits.
let towerRun = null;
const towerHooks = {
  ...climbHooks,
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `SKYSCRAPER // ${name}`; },
  topped: () => { sound.playVictory(); },
  climbed: () => leaveTower(),
  back: () => { // walked away from the building at the bottom: on down the street, no cut
    const st = state, ox = TOWERS[st.levelIndex].x - 640; st.flight = null; st.sky = null; if (towerRun) towerRun.street = null; st.cameraX = Math.max(0, ox); fx.move(ox, GROUND_Y);
    for (const p of [st.player, st.player2, st.player3, st.player4]) if (p) { p.x += ox; p.y = GROUND_Y - p.h; p.vy = 0; p.onLadder = false; p.activeLadder = null; }
    const z = (st.level.zones || []).filter((q) => q.startX <= st.player.footX).pop(); if (z && ui.zoneName) ui.zoneName.textContent = z.name; syncMusicState();
  },
  trade: () => openPipboy(true, "THE SKY MARKET", "trade", { id: "skypip", name: "PIP" })
};
// A picture of the street with nobody on it, three screens wide, so you can look down on it from the building.
function streetPicture() {
  const lv = state.level; if (!lv || !lv.deadEnd) return null; const k = Math.min(1.5, canvas.width / 1280), one = document.createElement("canvas"), pic = document.createElement("canvas"), top = document.createElement("canvas");
  one.width = Math.round(1280 * k); one.height = Math.round(720 * k); pic.width = one.width * 3; pic.height = one.height; const o = one.getContext("2d"), g = pic.getContext("2d");
  const still = { shakeTime: 0, shakeIntensity: 0 };
  for (let i = -1; i <= 1; i++) { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, one.width, one.height); renderGame(o, { assets, cameraX: lv.deadEnd.x - 640 + i * 1280, time: state.time, level: lv, player: state.player, enemies: [], projectiles: [], shockwaves: [], bombs: [], firePools: [], bossDefeats: [], fx: still, bare: true }); g.drawImage(one, (i + 1) * one.width, 0); }
  top.width = 960; top.height = 75; const t = top.getContext("2d"); const row = document.createElement("canvas"); row.width = 18; row.height = 1; const w = row.getContext("2d"); w.imageSmoothingQuality = "high"; w.drawImage(pic, 0, 0, pic.width, 3, 0, 0, 18, 1); t.drawImage(row, 0, 0, 18, 1, 0, 0, 960, 75); t.globalCompositeOperation = "destination-in"; const f = t.createLinearGradient(0, 0, 0, 75); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "#000"); t.fillStyle = f; t.fillRect(0, 0, 960, 75); return { pic, top };
}
const towerStop = (idx) => state.econ && String(state.econ.tower || "").startsWith(`${idx}:`) ? Math.min(TOWERS[idx].plan.length - 1, Number(state.econ.tower.split(":")[1]) || 0) : 0; // how far up you already were
function startTower(floor = 0, again = false, walkIn = false) {
  const st = state, idx = st.levelIndex, x = TOWERS[idx].x; st.flight = { num: idx + 1, dist: floor, tower: true };
  st.checkpointX = Math.max(st.checkpointX || 0, x - 430); st.checkpointY = GROUND_Y; if (!floor && !again) triggerCampaignAutoSave("CHECKPOINT");
  st.projectiles = []; st.shockwaves = []; st.bombs = []; st.firePools = []; st.hitstop = 0;
  if (!st.player2 && st.coopEnabled) spawnMates(false);
  for (const p of [st.player, st.player2, st.player3, st.player4]) if (p) { p.onLadder = false; p.activeLadder = null; p.crouching = false; p.coopReviveTimer = 0; if (again || p.hp <= 0) p.hp = p.maxHp; p.invulnTimer = 1.6; }
  if (!towerRun) towerRun = new Highrise({ input: () => getActiveInputProfile(), state, fx, assets, hooks: towerHooks, drawPlayer, street: streetPicture,
    front: (c, time, down, ox) => { // what hangs in front of the camera on the street slides out of the picture; a storm goes on
      if (storm.on) { drawStormSky(c, 0, 1280, time); drawStormRain(c, 0, 1280, time, down < -40); }
      if (down > -1100) { c.save(); c.translate(0, -down); drawForegroundPass(c, TOWERS[state.levelIndex].x - 640 + ox, time, 1280, 720, false); c.restore(); }
    }, onFloor: (i) => { state.flight.dist = i; if (state.econ) state.econ.tower = `${state.levelIndex}:${i}`; triggerCampaignAutoSave("CHECKPOINT"); } });
  if (!floor) { floor = towerStop(idx); st.flight.dist = floor; } // you had already climbed this far
  const cam = st.cameraX, home = x - 640, zoom = getActiveCameraZoom(), zt = computeCameraZoomTransform(zoom, st.player.footX - cam, 1280, 720, st.player.footY - 96), at = [st.player, st.player2, st.player3, st.player4].filter(Boolean).map((p) => [p.footX - home, p.footY - GROUND_Y]);
  if (!again) towerRun.street = null; towerRun.reset(floor, idx); if (walkIn && !floor) { towerRun.street = streetPicture(); towerRun.enter({ ox: cam - home, ...zt }, at); } st.sky = towerRun; leavePictures(); sound.setBossMode(false); sound.setInteriorMode(false); syncHpHud(); syncP2Hud(); syncPowerupHud();
  setMode("playing"); showBanner(floor ? "BACK ON THE WALL" : "THE ROAD IS GONE", floor ? towerRun.floorName(floor) : "CLIMB! WATCH THE SKY!", 2.8);
}
let pushT = 0;
function checkRoad(dt) { // walk into the wreck across the road and up you go
  if (!state.level || !state.level.deadEnd || state.mode !== "playing" || state.sky || state.hallTransition) return;
  const live = [state.player, state.player2, state.player3, state.player4].filter((p) => p && p.hp > 0 && !(p.coopReviveTimer > 0)); const p = state.player, reach = Math.abs(p.footX - state.level.deadEnd.x + 234) < 34 && p.footY > GROUND_Y - 6 && (input.up || input.gpUp || input.touchUp); // or take the ladder
  pushT = holdRoad(state.level, live, state.enemies) || reach ? pushT + dt : 0;
  if (pushT > 0.12 && !state.miniBossLocked && !state.arenaLocked) { pushT = 0; 
    if (towerStop(state.levelIndex)) { sound.playDoorEnter(); startHallFadeTransition(() => startTower(0)); return; }
    fx.move(640 - TOWERS[state.levelIndex].x, -GROUND_Y); startTower(0, false, true); for (const e of state.enemies) if (!e.dead && Math.abs(e.x - state.cameraX - 640) < 760) fx.burstDust(e.x + (e.w || 40) / 2 - (TOWERS[state.levelIndex].x - 640), e.y + (e.h || 80) * 0.6 - GROUND_Y, 14, "#cfc2b0"); }
}
function leaveTower() {
  if (state.econ) state.econ.tower = "";
  if (towerRun) towerRun.street = null; const st = state, p = st.player, x = TOWERS[st.levelIndex].x + 300; st.flight = null; st.sky = null; st.hallTransition = { phase: "in", t: 0, dur: 0.35 }; st.hallFade = 1;
  p.onLadder = false; p.activeLadder = null; p.crouching = false; p.facing = 1; p.vx = p.vy = 0; p.x = x - p.w / 2; p.y = GROUND_Y - p.h; p.invulnTimer = 1.6; bringPlayer2Along(); for (const m of MATES) if (st[m.key]) st[m.key].x = p.x + 60 * (m.n - 1);
  st.checkpointX = Math.max(st.checkpointX || 0, x); st.checkpointY = GROUND_Y; st.cameraX = Math.max(0, x - 420); if (ui.zoneName) { const z = (st.level.zones || []).filter((q) => q.startX <= x).pop(); if (z) ui.zoneName.textContent = z.name; }
  syncMusicState(); showBanner("OVER THE TOP!", "BACK ON THE STREET", 2.4); triggerCampaignAutoSave("CHECKPOINT");
}

// Shadowed Sylvan (js/sylvan.js): home. The street stays loaded and waits right where you left it.
let homeRun = null, homeBack = null, homeGame = 0;
const homeHooks = {
  zone: (n) => { if (ui.zoneName) ui.zoneName.textContent = `SHADOWED SYLVAN // ${n}`; }, hp: () => { syncHpHud(); syncP2Hud(); syncPowerupHud(); }, banner: (a, b, t) => showBanner(a, b, t), buzz: () => rumbleGamepad(0.3, 0.3, 120),
  juke: () => { sound.unlock(); voices.stopSpeech(); setMode("jukebox"); jukebox.show(); },
  shelf: () => { const got = ALBUMS.filter((a) => hasFoundCd(a.id)).length; showBanner(`${(state.econ && state.econ.completedLevels || []).length} DISTRICTS FREED`, `${got} MILE ZERO CD${got === 1 ? "" : "S"} FOUND`, 4); },
  play: (won) => { // the console plays the thinking puzzles, just for fun
    resetTouchInputs(); safeGame = homeGame++ % 2 ? codePuzzle : fusePuzzle; const back = () => { if (state.mode === "lockpick") setMode("playing"); }; setMode("lockpick");
    safeGame.open({ kind: safeGame === fusePuzzle ? "fuse" : "code", id: "console" }, { bobbyPins: 9, onBreakPin: () => 9, onRumble: (a, b, ms) => rumbleGamepad(a, b, ms), onClose: back, onUnlocked: () => { back(); sound.playVictory(); won(); } });
  },
  leave: () => {
    const b = homeBack, st = state; st.sky = null; st.flight = null; homeBack = null; sound.setInteriorMode(false);
    [st.player, st.player2, st.player3, st.player4].forEach((p, i) => { if (!p || !b) return; p.x = b.x - i * 56; p.y = b.y; p.vx = p.vy = 0; p.onLadder = false; p.activeLadder = null; p.zoff = 0; p.deep = null; p.invulnTimer = 2; });
    if (b) { st.cameraX = b.cam; if (ui.zoneName) ui.zoneName.textContent = b.zone; if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = b.badge; if (ui.progressFill) ui.progressFill.style.width = b.fill; }
    st.hallFade = 1; st.hallTransition = { phase: "in", t: 0, dur: 0.35 }; setMode("playing"); syncMusicState(); showBanner("BACK TO WORK", "THE CITY NEEDS YOU", 2);
  }
};
window.addEventListener("pointerdown", (e) => { // the way-out sign at home can be tapped
  if (state.mode !== "playing" || !state.sky || !state.sky.tap) return; const q = document.getElementById("game-canvas").getBoundingClientRect();
  if (state.sky.tap((e.clientX - q.left) / q.width * 1280, (e.clientY - q.top) / q.height * 720)) { e.preventDefault(); e.stopPropagation(); }
}, true);
function goHome() {
  const st = state, p = st.player; closeDialogue(); setMode("playing"); homeBack = { x: p.x, y: p.y, cam: st.cameraX, zone: ui.zoneName ? ui.zoneName.textContent : "", badge: ui.hudLevelBadge ? ui.hudLevelBadge.textContent : "", fill: ui.progressFill ? ui.progressFill.style.width : "" };
  if (!homeRun) homeRun = new Sylvan({ state, fx, assets, hooks: homeHooks, drawPlayer, make: (id) => new Player(0, GROUND_Y, id), home: isOpen, playing: () => Boolean(jukebox.playing) });
  st.projectiles = []; st.bombs = []; st.firePools = []; st.shockwaves = []; st.hitstop = 0; stopStorm(); for (const q of [p, st.player2, st.player3, st.player4]) if (q) { q.hp = q.maxHp; q.coopReviveTimer = 0; }
  st.flight = { num: 0, dist: 0, sylvan: true }; homeRun.reset(); st.sky = homeRun; leavePictures(); ui.controlsStrip.classList.add("hidden"); sound.setBossMode(false); sound.setInteriorMode(true); syncHpHud(); syncP2Hud(); if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = "HOME"; if (ui.progressFill) ui.progressFill.style.width = "0%";
  sound.playPowerup(); showBanner("SHADOWED SYLVAN", "HOME OF THE FEATHERED FREEDOM FIGHTERS", 3.4);
}

// Grounded (js/grounded.js): shot down on the way to City Hall. stop = the checkpoint to start from.
let groundRun = null;
const groundHooks = {
  ...climbHooks,
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `LEVEL 11 // ${name}`; },
  escaped: () => { state.flight = null; state.sky = null; startGame(false, true); saveCampaignProgress(state); }
};
function startGrounded(stop = 0, falling = false) {
  state.pickRide = "";
  state.flight = { num: 7, dist: stop, grounded: true };
  state.levelIndex = 6;
  const kept = falling ? [state.score, state.kills] : [0, 0]; // the opening and the crash are one level
  prepareRide();
  [state.score, state.kills] = kept;
  if (!groundRun) groundRun = new Grounded({ state, fx, assets, hooks: groundHooks, talking: (id) => voices.isSpeakerTalking(id), onStop: (i) => { state.flight.dist = i; triggerCampaignAutoSave("CHECKPOINT"); } });
  groundRun.reset(stop, falling);
  state.sky = groundRun; leavePictures();
  sound.setBossMode(false); sound.setInteriorMode(false);
  ui.bossHud.classList.add("hidden");
  syncHeroIdentity(); syncHpHud(); syncP2Hud(); syncScoreHud(); syncCapsHud(); syncPowerupHud();
  if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = `LEVEL 11 / ${LEVELS_SHOWN}`;
  setMode("playing");
  if (!falling) showBanner("LEVEL 11 // GROUNDED", stop ? "BACK ON THE BIKE!" : "HANG ON!", 2.4);
}
// The Showdown (js/mech.js): two giant robots. snap = which of Caliban's arms and legs were already gone when you were beaten.
let mechRun = null;
const mechHooks = {
  ...climbHooks,
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `LEVEL 14 // ${name}`; },
  line: (id, text, who) => { if (RECORDED_CLIPS.has(id)) voices.speakLine(id, text, who); },
  won: () => { state.flight = null; state.sky = null; sound.setBossMode(false); mechWon(); }
};
function extraPads() { // controllers 3 and 4: whatever is plugged in and not already Player 1 or 2
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(isRealGameController) : [], used = new Set([gamepadState.activeIndex, ...MATES.filter((m) => state[m.key]).map((m) => m.pad.index)]);
  return pads.filter((g) => !used.has(g.index)).slice(state.player2 ? 0 : 1).slice(0, 4 - Math.max(2, party().length)).map((g) => { const b = (i) => Boolean(g.buttons[i] && g.buttons[i].pressed), ax = g.axes[0] || 0, ay = g.axes[1] || 0, rx = g.axes[2] || 0, ry = g.axes[3] || 0; return { left: ax < -0.4 || b(14), right: ax > 0.4 || b(15), up: ay < -0.4 || b(12), down: ay > 0.4 || b(13), climb: b(0), dive: b(1), punch: b(2), shoot: b(7) || b(5), lt: b(6), rt: b(7), rb: b(5), stick: Math.hypot(rx, ry) > 0.4 ? { x: rx, y: ry } : null, any: g.buttons.some((q) => q.pressed) }; });
}
function startShowdown(snap = null) {
  state.pickRide = ""; state.levelIndex = CAMPAIGN_LEVELS.length - 1; const kept = [state.score, state.kills]; state.flight = { num: 9, dist: 0, mech: true, snap }; prepareRide(); [state.score, state.kills] = kept; state.player.setCharacter("cockatoo"); // the Captain is in the head, whoever you are
  if (!mechRun) mechRun = new Showdown({ state, fx, assets, hooks: mechHooks, extraPads, input: () => getActiveInputProfile(), onStop: (q) => { state.flight.snap = q; state.flight.dist = Object.keys(q.lost).length; triggerCampaignAutoSave("CHECKPOINT"); } });
  mechRun.reset(snap); state.sky = mechRun; leavePictures(); sound.setInteriorMode(false); ui.bossHud.classList.add("hidden"); syncHeroIdentity(); syncHpHud(); syncP2Hud(); syncScoreHud(); syncCapsHud(); syncPowerupHud();
  if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = `LEVEL 14 / ${LEVELS_SHOWN}`; setMode("playing");
}
function mechWon() { openBriefing("end", () => credits.open(() => setMode("victory"))); }
function groundedCard() { state.levelIndex = 6; setMode("levelcard"); cuts.card({ num: state.selectedHero === "betto" || heroTaken("betto") ? "grounded_b" : "grounded", shown: 11, title: "GROUNDED", onDone: () => startFlight(7) }); }

// Ratini's Ring (js/ringbout.js, ring.html): he grabs the Power Tube at the end of Level 8 and you have to box him for it. round = 0 to 2.
const bout = new RingBout();
function startRing(round = 0) {
  state.pickRide = ""; state.levelIndex = 6; state.flight = { num: 7, dist: round, ring: true }; state.sky = null; voices.stopSpeech(); saveCampaignProgress(state); setMode("ring");
  sound._pauseAllTracks(); sound.musicPaused = true; if (sound.ctx && sound.ctx.state === "running") sound.ctx.suspend().catch(() => {});
  const loud = sound.muted ? 0 : sound.masterVol, back = () => { joinSpent = true; state.flight = null; sound.musicPaused = false; if (sound.ctx && sound.ctx.state !== "running") sound.ctx.resume().catch(() => {}); };
  bout.open(round, { sfx: sound.sfxMuted ? 0 : loud * (sound.sfxVol ?? 1), music: sound.musicMuted ? 0 : loud * (sound.musicVol ?? 1), voice: voices.muted ? 0 : (voices.voiceVol ?? 1) * (voices.masterVol ?? 1) }, {
    round: (n) => { if (state.flight) state.flight.dist = n; saveCampaignProgress(state); },
    won: () => { back(); if (state.econ) { state.econ.vials += 50; syncCapsHud(); } state.saveStage = "grounded"; saveCampaignProgress(state); state.saveStage = ""; openBriefing(7, () => groundedCard()); },
    quit: () => { back(); quitToTitle("ring"); syncContinueSaveUI(); }
  });
}

// The Deep (js/undersea.js): the boat gets rammed and the squad swims the rest of the way to the docks. stop = the checkpoint to start from.
let seaRun = null; const seaRides = {};
const seaHooks = {
  ...climbHooks, quip: skyHooks.quip,
  zone: (name) => { if (ui.zoneName) ui.zoneName.textContent = `LEVEL 4 // ${name}`; },
  orca: () => { sound.setBossMode(true); sound.playBossRoar(); if (ui.bossTitle) ui.bossTitle.textContent = "THE MUTANT ORCA"; if (ui.bossBarFill) ui.bossBarFill.style.width = "100%"; ui.bossHud.classList.remove("hidden"); showBanner("SOMETHING BIG IS COMING", "THE MUTANT ORCA!", 2.6); },
  surfacing: () => { sound.playVictory(); showBanner("THERE'S THE LADDER!", "UP TO THE DOCKS!", 2.4); },
  docked: () => { state.flight = null; state.sky = null; sound.setBossMode(false); ui.bossHud.classList.add("hidden"); startGame(false, true); saveCampaignProgress(state); }
};
const SEA_TIPS = { keyboard: "ARROWS OR WASD: SWIM   F: SHOOT   J: PUNCH   SHIFT: BURST", touch: "STICK: SWIM   DASH: BURST", pad: "STICK: SWIM   RT: SHOOT   X: PUNCH   B: BURST   LT: DEPTH CHARGE" };
function startSea(stop = 0) {
  state.pickRide = ""; state.levelIndex = 2; state.flight = { num: 3, dist: stop, sea: true };
  prepareRide();
  if (!seaRun) seaRun = new Undersea({ state, fx, assets, hooks: seaHooks, onStop: (i) => { state.flight.dist = i; triggerCampaignAutoSave("CHECKPOINT"); },
    say: (id, text) => { if (!voices.recorded(id)) return false; voices.speakLine(id, text, "socrates"); return true; }, talking: () => voices.isSpeakerTalking("socrates"), captions: () => gameSettings.speechBubbles || voices.muted || !voices.ttsEnabled,
    ride: (who) => seaRides[who] || (seaRides[who] = hiPic(`assets/sky/ride_${who}.webp?v=580`)), tips: () => SEA_TIPS[touchUiEnabled && !gamepadState.connected ? "touch" : gamepadState.connected && lastDevice === "pad" ? "pad" : "keyboard"] });
  seaRun.reset(stop); state.sky = seaRun; leavePictures(); sound.setBossMode(false); sound.setInteriorMode(false); ui.bossHud.classList.add("hidden");
  syncHeroIdentity(); syncHpHud(); syncP2Hud(); syncScoreHud(); syncCapsHud(); syncPowerupHud(); if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = `LEVEL 4 / ${LEVELS_SHOWN}`; setMode("playing");
  const who = state.player.characterId; if (who !== state.selectedHero) { if (ui.hudCallsign) ui.hudCallsign.textContent = HERO_ROSTER[who].callsign; if (ui.portraitRing) for (const n of ["petra", "socrates", "betto"]) ui.portraitRing.classList.toggle(n, n === who); } // Socrates is in the infirmary: somebody else swims
  if (stop) showBanner("LEVEL 4 // THE DEEP", "BACK IN THE WATER!", 2.2);
}

// Rides that count as levels. key = data-ride on the title screen and "stage" in a save. idx = the level each one leads to.
const RIDES = {
  boat: { shown: 3, title: "HARBOR FIGHT", problem: "There's a storm over the harbor and the only way to the docks is by water. General Fang's speedboats know you're coming!" },
  sea: { shown: 4, title: "THE DEEP", problem: "Something rammed the boat and it is going down! Swim for the docks, and stay close to the bubbles." },
  climb: { shown: 7, title: "THE CLIMB", problem: "The way up to the Sky-Fortress is in pieces. The squad can only land on the roof of a bombed-out tower, and somebody took out the stairs!" },
  ring: { shown: 10, title: "RATINI'S RING", problem: "Ratini grabbed the Power Tube and hung it around his neck. He says you can't beat him for it. Not in HIS ring!" },
  grounded: { shown: 11, title: "GROUNDED", problem: "Shot down over the badlands! No helium, one of the team is captured, and the only way out is across the valley floor." },
  mech: { shown: 14, title: "THE SHOWDOWN", problem: "Caliban is walking on the city in a robot forty stories tall. Good thing Socrates never throws anything away!" }
};
const NEXT_RIDE = { 2: "boat", 4: "climb", 6: "ring" };
const shownNum = (meta) => (RIDES[state.pickRide] || meta).shown;
const beginRide = { boat: () => openBriefing(3, () => startFlight(3)), sea: () => startSea(), climb: () => openBriefing("climb", () => startClimb()), ring: () => startRing(), grounded: () => groundedCard(), mech: () => showdownStory() };
function showdownStory() { state.levelIndex = 7; openBriefing("showdown", () => { setMode("levelcard"); cuts.card({ num: "showdown", shown: 14, title: "THE SHOWDOWN", onDone: () => openBriefing("cockpit", () => startShowdown()) }); }); }

// Back to the title screen with the level you were just playing still picked, rides included.
function quitToTitle(ride) {
  const f = state.flight; if (typeof ride !== "string") ride = !f || f.tower || f.sylvan ? "" : f.sea ? "sea" : f.climb ? "climb" : f.grounded ? "grounded" : f.mech ? "mech" : f.ring ? "ring" : f.num === 3 ? "boat" : "";
  buildFreshRun(false); setMode("title");
  const pill = ride && document.querySelector(`.lvl-pill[data-ride="${ride}"]`); if (pill) { selectLevel(Number(pill.dataset.level), false, ride); syncLevelPreview(); }
}

// The panels along the top shrink together when the window is too narrow for them, so PAUSE and SETTINGS never slide off the edge.
function fitHud() {
  const hud = ui.hud, left = hud.querySelector(".hud-left"), mid = hud.querySelector(".hud-center"), right = hud.querySelector(".hud-right"), wide = hud.parentElement.clientWidth; if (!wide || !left.offsetWidth && !right.offsetWidth) return;
  const phone = !mid.offsetWidth && !hud.classList.contains("mech"); if (phone) { hud.style.width = hud.style.transform = hud.style.right = ""; if (ui.powerupHud) ui.powerupHud.style.top = ""; return; }
  const room = wide - 32, need = left.offsetWidth + right.offsetWidth + 300 + 32, k = Math.max(0.55, Math.min(1, room / need));
  hud.style.transformOrigin = "0 0"; hud.style.right = k < 1 ? "auto" : ""; hud.style.width = k < 1 ? `${room / k}px` : ""; hud.style.transform = k < 1 ? `scale(${k})` : "";
  if (ui.powerupHud) ui.powerupHud.style.top = mid.offsetHeight ? `${Math.round(14 + mid.offsetHeight * k + 8)}px` : ""; // and the power-up timers sit under the level panel, not on it
}
if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(() => fitHud()); for (const el of [ui.hud.parentElement, ...ui.hud.querySelectorAll(".hud-left,.hud-center,.hud-right")]) ro.observe(el); }

// The ride to the next level. The old level stays loaded behind it; the new one is built on arrival.
function startFlight(num, dist = 0) {
  state.pickRide = "";
  state.flight = { num, dist };
  state.levelIndex = num - 1;
  const env = { state, fx, assets, hooks: FLIGHTS[num].boat ? boatHooks : skyHooks, talking: (id) => voices.isSpeakerTalking(id), captions: () => gameSettings.speechBubbles || voices.muted || !voices.ttsEnabled };
  const byBoat = Boolean(FLIGHTS[num].boat), squad = num === 7; // the way to City Hall is the opening of Grounded
  prepareRide();
  if (byBoat && !boatRun) boatRun = new HarborRide(env, () => new BoatRun(env)); // js/harbor/: the 3D boat battle
  if (squad && !squadRun) squadRun = new SquadRun(env);
  if (!byBoat && !squad && !skyRun) skyRun = new SkyRun(env);
  const ride = byBoat ? boatRun : squad ? squadRun : skyRun;
  ride.reset(dist, num);
  state.sky = ride; leavePictures();
  sound.setBossMode(false); sound.setInteriorMode(false);
  ui.bossHud.classList.add("hidden");
  syncHeroIdentity(); syncHpHud(); syncP2Hud(); syncScoreHud(); syncCapsHud(); syncPowerupHud();
  if (ui.hudLevelBadge) ui.hudLevelBadge.textContent = byBoat ? `LEVEL 3 / ${LEVELS_SHOWN}` : squad ? `LEVEL 11 / ${LEVELS_SHOWN}` : "IN FLIGHT";
  if (ui.zoneName) ui.zoneName.textContent = `NEXT STOP // ${CAMPAIGN_LEVELS[num - 1].title}`;
  setMode("playing");
  if (squad) { if (ui.zoneName) ui.zoneName.textContent = "LEVEL 11 // OVER THE CITY"; if (dist) showBanner("LEVEL 11 // GROUNDED", "BACK IN THE AIR!", 2); }
  else showBanner(byBoat ? "LEVEL 3 // HARBOR FIGHT" : "NEXT STOP", CAMPAIGN_LEVELS[num - 1].title, 2.6);
  if (!dist && !squad) voices.speakLine(`${byBoat ? "boat" : "flight"}_${num}`, FLIGHTS[num].line, FLIGHTS[num].who);
}

function updateSky(dt) {
  state.runTime += dt;
  if (state.bannerTimer > 0) { state.bannerTimer -= dt; if (state.bannerTimer <= 0) ui.banner.classList.add("hidden"); }
  if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) { state.combo = 0; syncScoreHud(); } }
  if (state.combo >= 2) ui.comboTime.style.transform = `scaleX(${Math.max(0, Math.min(1, state.comboTimer / TUNE.comboTime))})`;
  const solo = !isPadLentToPlayer2();
  const dead = (v) => (Math.abs(v || 0) > 0.28 ? -v : 0);
  const p1 = {
    left: input.left || input.gpLeft || input.touchLeft, right: input.right || input.gpRight || input.touchRight,
    up: input.up || input.gpUp || input.touchUp, down: input.down || input.gpDown || input.touchDown,
    climb: input.spaceJumpHeld || input.gpJumpHeld || input.touchJumpHeld, dive: input.dashHeld || input.gpDashHeld || input.touchDashHeld,
    stickAlt: solo ? dead(input.gpAimY) : 0,
    shoot: input.shoot || input.mouseShoot || input.gpShoot || input.touchShoot,
    super: state.skySuper1, lt: input.gpLT, rt: input.gpRT, rb: input.gpRB, lb: input.gpLB,
    aim: !isControllerAttached() && input.mouseAimActive && (input.mouseShoot || input.shoot) ? { x: input.mouseWorldX - (state.cameraX || 0), y: input.mouseWorldY } : null,
    stick: solo && Math.hypot(input.gpAimX || 0, input.gpAimY || 0) > 0.4 ? { x: input.gpAimX, y: input.gpAimY } : null
  };
  const others = MATES.map((m) => { const q = m.input, sup = m.sup; m.sup = false; return {
    left: q.gpLeft, right: q.gpRight, up: q.gpUp, down: q.gpDown, climb: q.gpJumpHeld, dive: q.gpDashHeld, stickAlt: dead(q.gpAimY), shoot: q.gpShoot, super: sup, lt: q.gpLT, rt: q.gpRT, rb: q.gpRB,
    stick: Math.hypot(q.gpAimX || 0, q.gpAimY || 0) > 0.4 ? { x: q.gpAimX, y: q.gpAimY } : null }; });
  state.skySuper1 = false;
  if (state.flight && state.flight.tower) updateStorm(dt, "city", true, true); state.sky.update(dt, [p1, ...others]); if (!state.sky) return;
  const p = state.player;
  if (ui.superFill) {
    const pct = Math.max(0, Math.min(100, (p.superCharge / p.maxSuper) * 100));
    ui.superFill.style.width = `${pct}%`;
    if (ui.superRow) ui.superRow.classList.toggle("ready", pct >= 100);
    if (ui.superReadyTag) ui.superReadyTag.classList.toggle("hidden", pct < 100);
  }
  if (state.player2) syncP2Hud();
  syncPowerupHud();
  voices.update(dt);
}

// Whoever is still walking around inside a painting comes back to the street. Every new level, climb or ride starts with this.
function leavePictures() { for (const p of [state.player, state.player2, state.player3, state.player4]) if (p) { p.deep = null; p.zoff = 0; } }
function buildFreshRun(fromCheckpoint = false, opts = {}) {
  leavePictures(); if (state.player) state.player.hurtBy = "";
  if (!fromCheckpoint && state.econ) state.econ.tower = "";
  const preserveRunStats = Boolean(opts && opts.preserveRunStats);
  const prevCheckpointX = fromCheckpoint ? state.checkpointX : 120;
  const prevCheckpointY = fromCheckpoint ? state.checkpointY : GROUND_Y;
  const prevScore = preserveRunStats ? state.score : fromCheckpoint ? Math.floor(state.score * 0.8) : 0;

  setHired(state.levelIndex < 2); if (!isOpen(state.selectedHero)) { state.selectedHero = autoHeroFor(state.levelIndex); syncHeroIdentity(); }
  setHeat(state.levelIndex); Enemy.tougher = TUNE.tougher; // every street is a bit harder than the one before
  state.level = createLevelData(state.levelIndex);
  state.level.rival = state.levelIndex === 0 ? new Rival({ state, fx, voices, sound, banner: (a, b) => showBanner(a, b, 1.7), reward: (x, y) => { sound.playPickup(true); if (state.econ) state.econ.vials += 10; syncCapsHud(); addScore(500, x, y, "GOT HIM! +10 💧"); } }) : null; // Ratini's first visit
  state.level.story = state.levelIndex === 0 ? new Street1({ state, voices }, fromCheckpoint) : null;
  if (state.levelIndex === 0 && !fromCheckpoint) (voices.said || (voices.said = [])).push("cockatoo_start_05"); // "Alright Freedom Fighters": there is nobody with him yet
  clearRoad(state.level, state.levelIndex);
  addHuts(state.level, state.levelIndex, HUT_THUGS[state.levelIndex] || HUT_THUGS[0]);
  const meta = state.level.meta || CAMPAIGN_LEVELS[0];
  if (assets && assets.ensureThemePanorama && meta.theme && meta.theme !== "city") {
    assets.ensureThemePanorama(meta.theme);
  }
  if (assets && assets.keepThemes) assets.keepThemes([meta.theme, (CAMPAIGN_LEVELS[state.levelIndex + 1] || {}).theme]);
  // Scatter ONLY 3 curated scavengeable items mid-to-late level (zero loot clutter in the opening blocks x < 2800!)
  const streetSpan = (state.level.worldWidth || WORLD_WIDTH) - 1400;
  for (let s = 0; s < 3; s++) {
    const sx = 2850 + Math.round((s / 2) * Math.max(2400, streetSpan - 2600)) + ((s * 97) % 120) - 60;
    const item = rollRandomScavengeItem(true);
    state.level.pickups.push({
      x: sx,
      y: GROUND_Y,
      kind: "loot",
      itemDef: item,
      bonusVials: 1,
      lootColor: CATEGORY_COLORS[item.category] || "#5ceeff"
    });
  }
  // Place 1 wearable Scrap Kevlar Plate deeper into the district (x = 3420, never cluttering the starting street!)
  const starterKevlar = SCAVENGE_LOOT_TABLE.find((i) => i.id === "kevlar_plate");
  if (starterKevlar) {
    state.level.pickups.push({
      x: 3420,
      y: GROUND_Y,
      kind: "loot",
      itemDef: starterKevlar,
      bonusVials: 1,
      lootColor: CATEGORY_COLORS.armor || "#5fa8ff"
    });
  }
  // Place 2 bonus rare treasures sitting only on mid/late-level walkable upper awnings (x >= 3100)!
  const realAwnings = (state.level.platforms || []).filter((pl) => pl.type === "awning" && pl.x >= 3100 && pl.x < (state.level.worldWidth || WORLD_WIDTH) - 1100);
  const rooftopSpots = realAwnings.length > 0
    ? [0, 1]
        .map((k) => realAwnings[Math.min(realAwnings.length - 1, Math.floor((k / 2) * realAwnings.length))])
        .filter(Boolean)
        .map((a) => ({ x: Math.round(a.x + a.w * 0.5), y: a.y }))
    : [];
  for (const spot of rooftopSpots) {
    const item = rollRandomScavengeItem(true);
    state.level.pickups.push({
      x: spot.x,
      y: spot.y,
      kind: "loot",
      itemDef: item,
      bonusVials: 2,
      lootColor: CATEGORY_COLORS[item.category] || "#ffd166"
    });
  }
  const roofCd = rooftopSpots.length ? rollMileZeroCd(0.1) : null; // now and then one is waiting up high
  if (roofCd) state.level.pickups.push(cdPickup(rooftopSpots[0].x + 60, rooftopSpots[0].y, roofCd));
  // Scatter 2 Tactical Bomb Supply Pickups mid-to-late boulevard (x >= 3750)!
  for (let bi = 0; bi < 2; bi++) {
    const bType = BOMB_ORDER[(bi * 2 + state.levelIndex) % BOMB_ORDER.length];
    const bDef = BOMB_CATALOG[bType];
    const bx = 3750 + Math.round(bi * Math.max(2200, streetSpan - 3600));
    state.level.pickups.push({
      x: bx,
      y: GROUND_Y,
      kind: "bomb",
      bombType: bType,
      qty: 1,
      art: bDef.art,
      shortName: bDef.shortName,
      lootColor: bDef.color
    });
  }
  // Place 1 Anti-Swarm 360° Repulsor Shock-Core Pickup mid-level (+3 free crowd-breaker blasts!)
  state.level.pickups.push({
    x: Math.round(3100 + streetSpan * 0.42),
    y: GROUND_Y,
    kind: "repulsor"
  });
  // Place 1 rare, exciting Flamethrower pickup deep in the level (occasional, never spammed!)
  state.level.pickups.push({
    x: Math.round(3600 + streetSpan * 0.52),
    y: GROUND_Y,
    kind: "flamethrower"
  });
  (WHERE[state.levelIndex] || []).forEach((k, i, L) => state.level.pickups.push({ x: Math.round(2300 + (i / L.length) * (streetSpan - 1500) + 160 * i), y: GROUND_Y, kind: k })); // the homemade guns
  if (state.levelIndex === 5) state.level.enemySpawns.forEach((q, i) => { if (i % 5) q.giant = i % 3 ? 1.7 : 1.95; }); // Time-Warp Park
  state.enemies = state.level.enemySpawns.map((s) => new Enemy(s));
  // 100% Unique Chapter Mid-Boss & End-Boss Rosters across all 7 Campaign Levels!
  state.miniBoss =
    state.levelIndex === 1 ? new CableTarantulaMiniBoss(state.level.miniBossArena, meta.miniBossHp || 118) :
    state.levelIndex === 2 ? new SparksWaspMiniBoss(state.level.miniBossArena, meta.miniBossHp || 124) :
    state.levelIndex === 3 ? new TireBruiserMiniBoss(state.level.miniBossArena, meta.miniBossHp || 136) :
    state.levelIndex === 4 ? new OverlordGrizzMiniBoss(state.level.miniBossArena, meta.miniBossHp || 195) :
    state.levelIndex === 5 ? new BarrelToadMiniBoss(state.level.miniBossArena, meta.miniBossHp || 148) :
    state.levelIndex === 6 ? new RiotLynxMiniBoss(state.level.miniBossArena, meta.miniBossHp || 158) :
    new RatiniMiniBoss(state.level.miniBossArena, meta.miniBossHp || 165);
  state.boss =
    state.levelIndex === 0 ? { active: false, dead: true, x: 99999, y: 0, w: 1, h: 1, cx: 99999, cy: 0 } : // Ratini is the boss of Level 1
    state.levelIndex === 1 ? new SludgeGatorBoss(state.level.bossArena, meta.bossHp || 62) :
    state.levelIndex === 2 ? new GeneralFangBoss(state.level.bossArena, meta.bossHp || 68) :
    state.levelIndex === 3 ? new LordRatchetBoss(state.level.bossArena, meta.bossHp || 76) :
    state.levelIndex === 4 ? new DrPinfeatherBoss(state.level.bossArena, meta.bossHp || 165) :
    state.levelIndex === 5 ? new MortarTortoiseBoss(state.level.bossArena, meta.bossHp || 165) :
    state.levelIndex === 6 ? new HobartBoss(state.level.bossArena, meta.bossHp || 190) :
    new IronVultureBoss(state.level.bossArena, meta.bossHp || 38, { canEscape: true }); // he only goes down for good in Level 8
  armBoss(state.miniBoss); armBoss(state.boss);
  if (!fromCheckpoint || state.hitsAtStart === undefined) state.hitsAtStart = HITS.n;
  state.projectiles = [];
  state.shockwaves = [];
  state.bombs = [];
  state.firePools = [];
  for (const b of [state.miniBoss, state.boss]) if (b) loadBossAnim(b.bossKind); // so nobody has to wait for their walk
  state.arenaLocked = false;
  state.miniBossLocked = false;
  state.levelCleared = false;
  state.saveStage = "";
  if (!fromCheckpoint && !preserveRunStats) state.runId = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`; // one scoreboard line per run
  state.horde = {
    active: false,
    cleared: Boolean(fromCheckpoint && state.level && state.level.hordeArena && prevCheckpointX > state.level.hordeArena.right),
    total: (state.level && state.level.hordeArena && state.level.hordeArena.count) || 25,
    spawned: 0,
    spawnTimer: 0,
    nextSupplyKill: 6
  };
  if (ui.hordePill) ui.hordePill.classList.add("hidden");
  state.rescueAlly = null;
  state.squadRelief = [];
  state.squadReliefWave = 0;
  state.bossDefeats = [];
  state.streetSnapshot = null;
  state.hallFloorsCache = {};
  state.hallTransition = null;
  state.hallFade = 0;
  if (!fromCheckpoint && !preserveRunStats) {
    state.rescueUsed = false;
    state.ratiniAssistUsed = false;
    state.badges = 0;
    state.knockouts = 0;
    const isFreshCampaignStart = state.mode === "title" || state.mode === "gameover" || state.mode === "paused";
    if (!state.econ || isFreshCampaignStart) {
      state.econ = createEconomyState();
      resetInteriorGifts();
      lockpick.resetForNewRun();
      fusePuzzle.resetForNewRun();
      codePuzzle.resetForNewRun();
    } else {
      // Advancing to next level: keep player's earned Vials/pack/upgrades & replenish merchant Vials!
      restockMerchantsForNewLevel(state.econ);
    }
  } else if (fromCheckpoint) {
    // Allow Socrates's Bazooka rescue drop on checkpoint retry if player hasn't passed the Mid-Boss yet!
    if (prevCheckpointX <= (state.level.miniBossArena?.right || MINIBOSS_ARENA_RIGHT)) {
      state.ratiniAssistUsed = false;
    }
  }
  if (!state.econ) state.econ = createEconomyState();
  // Sync player's worn armor with economy state & wire break/fall-off handler!
  state.player.wornArmor = state.econ.equippedArmor || null;
  state.player.onArmorBroken = (arm) => {
    if (state.econ) state.econ.equippedArmor = null;
    syncPowerupHud();
    showBanner("⚠ ARMOR SHATTERED!", `${arm.name} BROKE & FELL OFF — FIND OR BUY NEW ARMOR!`, 2.8);
  };
  sound.setBossMode(false);
  sound.setInteriorMode(false);

  FREED.list = [];
  if (fromCheckpoint) {
    for (const cp of state.level.checkpoints) {
      if (cp.x <= prevCheckpointX + 20) cp.activated = true;
    }
    state.enemies = state.enemies.filter((e) => e.x >= prevCheckpointX - 180);
    if (prevCheckpointX > (state.level.miniBossArena?.right || MINIBOSS_ARENA_RIGHT)) {
      state.miniBoss.dead = true;
    }
  } else if (!preserveRunStats) {
    state.kills = 0; FREED.run = 0;
    state.maxCombo = 1;
    state.runTime = 0;
  }

  state.checkpointX = prevCheckpointX;
  state.checkpointY = prevCheckpointY;
  state.score = prevScore;
  state.combo = 0;
  state.comboTimer = 0;
  state.currentZoneIdx = 0;

  state.player.reset(prevCheckpointX, prevCheckpointY, state.selectedHero);
  state.player.wornArmor = (state.econ && state.econ.equippedArmor) || null;
  state.player.bonusDamage = (state.econ && state.econ.bonusDamage) || 0;
  state.player.bonusMaxHp = (state.econ && state.econ.bonusMaxHp) || 0;
  state.player.repulsorTier = (state.econ && state.econ.repulsorTier) || 0;
  state.player.wingDroneActive = Boolean(state.econ && state.econ.hasWingDrone);
  state.player.phoenixCore = Boolean(state.econ && state.econ.hasPhoenixCore);
  state.player.hasGoldenCannon = Boolean(state.econ && state.econ.goldenCannonUnlocked);
  state.player.maxHp = (state.player.profile.maxHp || 4) + state.player.bonusMaxHp;
  state.player.hp = state.player.maxHp;
  state.player.coopReviveTimer = 0;
  // Player 2 is in once co-op is on (a second controller turns it on by pressing A, RT or Start).
  if (state.coopEnabled) {
    spawnMates(false);
  } else {
    clearMates();
    syncP2Hud();
  }
  state.cameraX = Math.max(0, prevCheckpointX - 300);

  syncHeroIdentity();
  ui.bossHud.classList.add("hidden");
  syncHpHud();
  syncScoreHud();
  syncCapsHud();
  syncPowerupHud();
  if (ui.badgeValue) ui.badgeValue.textContent = `${state.badges}/5`;
  if (ui.zoneName && state.level.zones && state.level.zones[0]) {
    ui.zoneName.textContent = state.level.zones[0].name;
  }
  state.sky = null;
  state.flight = null;
  if (state.level.isSky) {
    state.miniBoss = null;
    state.cameraX = 0;
    if (!skyRun) skyRun = new SkyRun({ state, fx, assets, hooks: skyHooks, talking: (id) => voices.isSpeakerTalking(id), captions: () => gameSettings.speechBubbles || voices.muted || !voices.ttsEnabled });
    skyRun.reset(fromCheckpoint ? prevCheckpointX : 0);
    state.sky = skyRun; leavePictures();
  }
}

function syncHeroIdentity() {
  const prof = HERO_ROSTER[state.selectedHero] || HERO_ROSTER.cockatoo;
  if (ui.hudCallsign) ui.hudCallsign.textContent = prof.callsign;
  if (ui.portraitRing) {
    ui.portraitRing.classList.toggle("petra", state.selectedHero === "petra");
    ui.portraitRing.classList.toggle("socrates", state.selectedHero === "socrates");
    ui.portraitRing.classList.toggle("betto", state.selectedHero === "betto");
  }
  if (ui.selectCockatoo) ui.selectCockatoo.classList.toggle("selected", state.selectedHero === "cockatoo");
  if (ui.selectPetra) ui.selectPetra.classList.toggle("selected", state.selectedHero === "petra");
  if (ui.selectSocrates) ui.selectSocrates.classList.toggle("selected", state.selectedHero === "socrates");
  if (ui.selectBetto) ui.selectBetto.classList.toggle("selected", state.selectedHero === "betto");
  if (ui.btnStart) {
    const lvl = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
    ui.btnStart.textContent = `DEPLOY ${`LEVEL ${shownNum(lvl)}`} AS ${prof.name.toUpperCase()}`;
  }
}

const nextOpen = (order, at, dir) => { for (let k = 1; k <= order.length; k++) { const id = order[(at + dir * k + order.length * 4) % order.length]; if (isOpen(id)) return id; } return order[at]; };
// Nobody on the team is free yet? Then the neighbors throw something down from the windows.
function neighborsHelp(kinds) {
  const p = state.player; sound.playPowerup(); showBanner("THE NEIGHBORS ARE WITH YOU!", kinds.includes("bazooka") ? "THEY THREW DOWN A BAZOOKA + BOMBS!" : "THEY THREW DOWN A HEALTH PACK!", 2.8);
  kinds.forEach((kind, i) => { const x = Math.max(state.cameraX + 80, Math.min(state.cameraX + 1180, p.footX + (i % 2 ? -1 : 1) * (70 + i * 46))); state.level.pickups.push({ x, y: GROUND_Y, kind }); fx.addShockwave(x, GROUND_Y - 22, 80, "#67e878"); fx.burstSparks(x, GROUND_Y - 22, 18, "#ffd166"); });
}
function selectHero(heroId) {
  if (!HERO_ROSTER[heroId]) return;
  if (!isOpen(heroId)) { sound.unlock(); sound.playUiSelect(); return; }
  state.selectedHero = heroId;
  state.player.setCharacter(heroId);
  syncHeroIdentity();
  sound.unlock();
  sound.playUiSelect();
}

function drawHeroThumbnails() {
  if (ui.thumbCockatoo && !drawStudioPortraitToCanvas(ui.thumbCockatoo, "cockatoo")) {
    const g = ui.thumbCockatoo.getContext("2d");
    g.clearRect(0, 0, ui.thumbCockatoo.width, ui.thumbCockatoo.height);
    if (!assets.drawSpriteFrame(g, "hero3q", "idle", 38, 84, { facing: 1, scale: 0.25 })) {
      assets.drawSpriteFrame(g, "heroSide", "idle", 38, 84, { facing: 1, scale: 0.25 });
    }
  }
  if (ui.thumbPetra && !drawStudioPortraitToCanvas(ui.thumbPetra, "petra")) {
    const g = ui.thumbPetra.getContext("2d");
    g.clearRect(0, 0, ui.thumbPetra.width, ui.thumbPetra.height);
    if (!assets.drawSpriteFrame(g, "petra3q", "idle", 38, 84, { facing: 1, scale: 0.25 })) {
      assets.drawSpriteFrame(g, "petraSide", "idle", 38, 84, { facing: 1, scale: 0.25 });
    }
  }
  if (ui.thumbSocrates && !drawStudioPortraitToCanvas(ui.thumbSocrates, "socrates")) {
    const g = ui.thumbSocrates.getContext("2d");
    g.clearRect(0, 0, ui.thumbSocrates.width, ui.thumbSocrates.height);
    if (!assets.drawSpriteFrame(g, "socrates3q", "idle", 38, 84, { facing: 1, scale: 0.27 })) {
      assets.drawSpriteFrame(g, "socratesSide", "idle", 38, 84, { facing: 1, scale: 0.3 });
    }
  }
  if (ui.thumbBetto && !drawStudioPortraitToCanvas(ui.thumbBetto, "betto")) {
    const g = ui.thumbBetto.getContext("2d");
    g.clearRect(0, 0, ui.thumbBetto.width, ui.thumbBetto.height);
    const bWalk = assets.npcWalk && assets.npcWalk.betto;
    const bStill = assets.npcs && assets.npcs.bluebird;
    if (bWalk && bWalk.complete && bWalk.naturalWidth > 0) {
      const cw = bWalk.naturalWidth / 4;
      const ch = bWalk.naturalHeight / 4;
      const drawH = 90;
      const drawW = drawH * (cw / ch);
      g.drawImage(bWalk, 0, 1 * ch, cw, ch, 38 - drawW * 0.5, 88 - drawH, drawW, drawH);
    } else if (bStill && bStill.complete && bStill.naturalWidth > 0) {
      const drawH = 82;
      const drawW = drawH * (bStill.naturalWidth / bStill.naturalHeight);
      g.drawImage(bStill, 38 - drawW * 0.5, 84 - drawH, drawW, drawH);
    }
  }
}

function showBanner(sub, main, duration = 2.4) {
  ui.bannerSub.textContent = sub;
  ui.bannerMain.textContent = main;
  ui.banner.classList.remove("hidden");
  state.bannerTimer = duration;
}

function addScore(base, x, y, label = null) {
  const mult = Math.max(1, Math.min(8, state.combo)); // capped, or one long combo is worth more than the whole level
  const gained = base * mult;
  state.score += gained;
  fx.addPopup(x, y, label || `+${gained}`, mult >= 3 ? "#ffae36" : "#ffd166", mult >= 3 ? 21 : 17);
  syncScoreHud();
}

function bumpCombo() {
  state.combo++;
  state.comboTimer = TUNE.comboTime;
  if (state.combo > state.maxCombo) state.maxCombo = state.combo;
  syncScoreHud();
}

// The health bar: full and green, then yellow, orange, red. One notch is one hit. The white bit shows what you just lost.
function drawLife(el, p) {
  if (!el || !p) return;
  if (!el.firstChild) el.innerHTML = "<i></i><b></b><em></em>";
  const k = Math.max(0, Math.min(1, p.hp / Math.max(1, p.maxHp))), [lost, bar, ticks] = el.children;
  lost.style.width = bar.style.width = `${k * 100}%`;
  el.style.setProperty("--hue", Math.round(Math.max(0, Math.min(1, (k - 0.25) / 0.75)) * 115));
  ticks.style.backgroundSize = `${100 / Math.max(1, p.maxHp)}% 100%`;
  el.classList.toggle("danger", p.hp > 0 && k <= 0.34);
  el.title = `HEALTH ${Math.ceil(p.hp)} / ${p.maxHp}`;
}
// Shields and worn armor are extra: they take the hit first, and the row is only there while you have some.
function drawWard() {
  const p = state.player; if (!ui.wardRow || !p) return;
  const cells = Math.max(0, p.shieldCharges || 0), worn = p.wornArmor ? Math.max(0, p.wornArmor.durability) : 0;
  ui.wardRow.classList.toggle("hidden", !(cells + worn));
  ui.wardPips.innerHTML = "<i></i>".repeat(Math.min(12, cells)) + '<i class="worn"></i>'.repeat(Math.min(12, worn));
}
function syncHpHud() { drawLife(ui.hpPips, state.player); drawWard(); }
let lifeSeen = ""; // every frame: did anybody's health or shield change? Then the bars can never lag behind.
function watchLife() {
  const key = [state.player, state.player2, state.player3, state.player4].map((p) => (p ? `${p.hp}/${p.maxHp}/${p.shieldCharges || 0}/${p.wornArmor ? p.wornArmor.durability : 0}` : "-")).join();
  if (key === lifeSeen) return; lifeSeen = key; syncHpHud(); syncP2Hud();
}

function syncScoreHud() {
  ui.scoreValue.textContent = String(state.score).padStart(5, "0");
  if (state.combo >= 2) {
    ui.comboBadge.classList.remove("hidden");
    ui.comboValue.textContent = `x${state.combo}`;
  } else {
    ui.comboBadge.classList.add("hidden");
  }
  const heat = heatOf(state.combo);
  if (heat !== state.heat) {
    if (heat > (state.heat || 0) && state.player && !state.sky) fx.addPopup(Math.max((state.cameraX || 0) + 210, state.player.footX), state.player.y - 40, ["", "HEATING UP! MORE LOOT!", "ON FIRE! EVEN MORE LOOT!", "BLAZING! MOST LOOT!"][heat], "#ffae36", 18 + heat * 2);
    state.heat = heat;
    ui.comboBadge.dataset.heat = ui.heatGlow.dataset.heat = heat;
    ui.comboSub.textContent = heat ? `HEAT ${heat}` : "COMBO";
  }
}

function syncPowerupHud() {
  drawWard();
  if (!ui.powerupHud) return;
  const p = state.player;
  const chips = [];
  if (p.wornArmor && p.wornArmor.durability > 0) {
    const pct = Math.round((p.wornArmor.durability / Math.max(1, p.wornArmor.maxDurability)) * 100);
    const lowStyle = p.wornArmor.durability <= 2 ? ' style="border-color:#ff5c4d;color:#ffb4a8"' : "";
    chips.push(
      `<div class="pu-chip pu-shield"${lowStyle}>🦺 ${p.wornArmor.shortName} ${p.wornArmor.durability}/${p.wornArmor.maxDurability} <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct}%"></div></div></div>`
    );
  }
  if (p.special) {
    const G = GUNS[p.special.kind];
    chips.push(`<div class="pu-chip pu-mega" style="border-color:${G.color};color:#fff">${G.name} <div class="pu-bar"><div class="pu-bar-fill" style="width:${Math.round(p.special.ammo / p.special.full * 100)}%;background:${G.color}"></div></div></div>`);
  }
  if (p.bazookaAmmo > 0) {
    chips.push(
      `<div class="pu-chip pu-mega" style="border-color:#ff5c4d;color:#ffd166">🚀 BAZOOKA ×${p.bazookaAmmo}</div>`
    );
  }
  if (p.flamethrowerTimer > 0) {
    const pct = Math.min(100, (p.flamethrowerTimer / 14) * 100);
    chips.push(
      `<div class="pu-chip pu-mega" style="border-color:#5cc8ff;color:#d9f5ff">MIST BLASTER <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct}%;background:linear-gradient(90deg,#3f8cff,#a8f0ff)"></div></div></div>`
    );
  }
  if (p.rapidTimer > 0) {
    const pct = Math.min(100, (p.rapidTimer / 12) * 100);
    chips.push(
      `<div class="pu-chip pu-rapid">⚡ TRIPLE BLASTER <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct}%"></div></div></div>`
    );
  }
  if (p.megaTimer > 0) {
    const pct = Math.min(100, (p.megaTimer / 12) * 100);
    chips.push(
      `<div class="pu-chip pu-mega">🔥 2× SUPER POWER <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct}%"></div></div></div>`
    );
  }
  if ((p.repulsorCharges || 0) > 0) {
    chips.push(
      `<div class="pu-chip pu-rapid" style="border-color:#5ceeff;color:#9ef7ff">💥 REPULSOR ×${p.repulsorCharges} [C/MID]</div>`
    );
  } else if ((p.repulsorCooldown || 0) > 0) {
    const maxCd = Math.max(2.8, 5.2 - (p.repulsorTier || 0) * 0.75);
    const pct = Math.round((1 - p.repulsorCooldown / maxCd) * 100);
    chips.push(
      `<div class="pu-chip pu-rapid" style="opacity:0.8">💥 REPULSOR <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct}%"></div></div></div>`
    );
  }
  if (p.wingDroneActive) {
    chips.push(`<div class="pu-chip pu-rapid" style="border-color:#ffd166;color:#ffe699">🤖 WINGMAN DRONE</div>`);
  }
  if (p.phoenixCore) {
    chips.push(`<div class="pu-chip pu-mega" style="border-color:#ff9f2e;color:#ffd166">🔥 PHOENIX REVIVE</div>`);
  }
  ui.powerupHud.innerHTML = chips.join("");
  ui.powerupHud.classList.toggle("hidden", chips.length === 0 || state.mode !== "playing");
}

let pauseFocusIdx = 0;
let settingsFocusIdx = 0;
let settingsReturnMode = "title";

const SETTINGS_KEY = "cc_game_settings_v1";
const gameSettings = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      speechBubbles: saved.wordBalloons === true, // off unless somebody turns them on: beaks move instead
      crisp4k: saved.crisp4k !== false,
      captions: saved.captions === true // the words under the cutscenes: off unless somebody wants them
    };
  } catch {
    return { speechBubbles: false, crisp4k: true, captions: false };
  }
})();

function saveGameSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...gameSettings, wordBalloons: gameSettings.speechBubbles }));
  } catch { /* ignore */ }
}

// If the picture can't keep up, drop to standard resolution by itself instead of stuttering. Checked while playing.
let slowMachine = false, slowTime = 0, frameAvg = 16;
function watchFrameRate(ms) {
  if (slowMachine || state.mode !== "playing" || ms > 250) { slowTime = 0; return; } // a pause or a tab switch is not a slow frame
  frameAvg += (ms - frameAvg) * 0.05;
  slowTime = frameAvg > 23 ? slowTime + ms : 0;
  if (slowTime > 1500) { slowMachine = true; syncCanvasResolution(); }
}

// True HiDPI / 4K TV Crisp Backing Buffer (scales up to 2.0x = 2560x1440 QHD while keeping 1280x720 logical space!)
function syncCanvasResolution() {
  if (!canvas) return;
  const isTouchPhone = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const dpr = typeof window !== "undefined" ? (window.devicePixelRatio || 1) : 1;
  // On 4K TVs / Retina Macs / Desktops in Ultra Crisp mode, use 2.0x (2560x1440) when dpr >= 1.5, or 1.5x (1920x1080) on 1x monitors!
  // On coarse-touch mobile devices, cap at 1.5x (1920x1080) to keep 60fps silky smooth & battery cool.
  const targetScale = gameSettings.crisp4k && !slowMachine
    ? (isTouchPhone ? Math.min(1.5, Math.max(1.25, dpr)) : Math.min(2.0, Math.max(1.5, dpr)))
    : 1.0;
  const nextW = Math.round(1280 * targetScale);
  const nextH = Math.round(720 * targetScale);
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
}

let saveToastTimer = null;
function showSaveToast(text = "💾 PROGRESS SAVED") {
  if (!ui.saveToast) return;
  ui.saveToast.textContent = text;
  ui.saveToast.classList.remove("hidden");
  if (saveToastTimer) window.clearTimeout(saveToastTimer);
  saveToastTimer = window.setTimeout(() => {
    if (ui.saveToast) ui.saveToast.classList.add("hidden");
  }, 2200);
}

function syncContinueSaveUI() {
  const saved = loadCampaignSave();
  if (ui.btnContinueSave) {
    if (saved) {
      const lvlNum = (RIDES[saved.stage] || CAMPAIGN_LEVELS[saved.levelIndex || 0] || CAMPAIGN_LEVELS[0]).shown;
      const vials = saved.econ ? (saved.econ.vials || 0) : 0;
      ui.btnContinueSave.textContent = `▶ CONTINUE LVL ${lvlNum} (${vials}💧)`;
      ui.btnContinueSave.classList.remove("hidden");
    } else {
      ui.btnContinueSave.classList.add("hidden");
    }
  }
  if (ui.btnClearSave) {
    ui.btnClearSave.classList.toggle("hidden", !saved);
  }
  const desktop = isDesktopApp();
  if (ui.btnQuitTitle) ui.btnQuitTitle.classList.toggle("hidden", !desktop);
  if (ui.btnQuitPause) ui.btnQuitPause.classList.toggle("hidden", !desktop);
}

function triggerCampaignAutoSave(label = "") {
  if (!state || !state.player || state.levelCleared) return; // the next level is already saved
  if (saveCampaignProgress(state)) {
    syncContinueSaveUI();
    showSaveToast(label ? `💾 SAVED • ${label}` : "💾 PROGRESS SAVED");
  }
}

function continueSavedCampaign() {
  const saved = loadCampaignSave();
  if (!saved) {
    startGame(false);
    return;
  }
  sound.unlock();
  if (!assets.ready) {
    pendingStartOnReady = true;
    return;
  }
  selectLevel(saved.levelIndex || 0, false);
  if (saved.selectedHero) {
    selectHero(saved.selectedHero);
  }
  // Hydrate persistent economy & lockpick progress BEFORE spawning into the checkpoint!
  const freshEcon = createEconomyState();
  if (saved.econ) {
    state.econ = {
      ...freshEcon,
      ...saved.econ,
      items: Array.isArray(saved.econ.items) ? saved.econ.items.map((it) => ({ ...it })) : freshEcon.items,
      bombs: saved.econ.bombs ? { ...freshEcon.bombs, ...saved.econ.bombs } : freshEcon.bombs,
      purchases: saved.econ.purchases ? { ...saved.econ.purchases } : {},
      merchantVials: { ...freshEcon.merchantVials, ...(saved.econ.merchantVials || {}) },
      merchantBuyback: saved.econ.merchantBuyback || freshEcon.merchantBuyback,
      completedLevels: Array.isArray(saved.econ.completedLevels) ? [...saved.econ.completedLevels] : freshEcon.completedLevels
    };
  } else {
    state.econ = freshEcon;
  }
  if (saved.lockpick) lockpick.picksSolvedCount = saved.lockpick.picksSolvedCount || 0;
  state.checkpointX = saved.checkpointX || 120;
  state.checkpointY = saved.checkpointY || GROUND_Y;
  state.score = saved.score || 0;
  state.kills = saved.kills || 0;
  state.maxCombo = saved.maxCombo || 1;
  state.badges = saved.badges || 0;
  state.runTime = saved.runTime || 0;

  buildFreshRun(true, { preserveRunStats: true });
  state.hitsAtStart = HITS.n;
  // Restore badges, kills, maxCombo & runTime cleanly on resumed checkpoint
  state.kills = saved.kills || 0;
  state.maxCombo = saved.maxCombo || 1;
  state.badges = saved.badges || 0;
  state.runTime = saved.runTime || 0;
  if (state.player && state.econ) {
    state.player.maxHp = Math.max(state.player.maxHp, state.player.profile.maxHp + (state.econ.bonusMaxHp || 0));
    state.player.hp = state.player.maxHp;
    state.player.bonusDamage = state.econ.bonusDamage || 0;
    state.player.wornArmor = state.econ.equippedArmor || null;
  }
  syncHpHud();
  syncScoreHud();
  syncCapsHud();
  if (saved.stage === "boat") { startFlight(3); return; }
  if (saved.stage === "sea") { startSea(Math.max(0, Math.min(6, saved.climbFloor || 0))); return; }
  if (saved.stage === "ring") { startRing(Math.max(0, Math.min(2, saved.climbFloor || 0))); return; }
  if (saved.stage === "mech") { startShowdown(); return; }
  if (saved.stage === "grounded" && !saved.climbFloor) { startFlight(7); return; }
  if (saved.stage === "grounded") { startGrounded(Math.max(0, Math.min(6, saved.climbFloor || 0))); return; }
  if (saved.stage === "climb") { startClimb(Math.max(0, Math.min(11, saved.climbFloor || 0))); return; }
  const meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
  whenStreetReady(meta.theme, () => {
    setMode("playing");
    showBanner(`💾 CAMPAIGN RESUMED // LEVEL ${meta.shown}`, `${meta.title} — ${state.econ.vials}💧 VIALS RESTORED`, 2.8);
    voices.sayCombatQuip(state.selectedHero, "start", true);
  });
}

function getActiveInputProfile() {
  if (gamepadState.connected && lastDevice === "pad") return gamepadState.isPlayStation ? "playstation" : "xbox";
  if (touchUiEnabled) return "touch";
  return "keyboard";
}

function getSettingsButtons() {
  return [
    ui.volMaster,
    ui.volMusic,
    ui.volSfx,
    ui.volVoices,
    ui.setCrisp,
    ui.setBubbles,
    ui.setCaptions,
    ui.setVoices,
    ui.setMusic,
    ui.setSfx,
    ui.setZoom,
    ui.setTouch,
    ui.setFullscreen && !ui.setFullscreen.classList.contains("hidden") ? ui.setFullscreen : null,
    ui.setDev,
    ui.btnSettingsClose,
    ui.btnClearSave && !ui.btnClearSave.classList.contains("hidden") ? ui.btnClearSave : null
  ].filter(Boolean);
}

// Left / right on a volume slider changes it. Returns false when the focus is not on a slider.
function nudgeSettingsSlider(dir) {
  const el = getSettingsButtons()[settingsFocusIdx];
  if (!el || el.type !== "range") return false;
  el.value = String(Math.max(0, Math.min(100, Number(el.value) + dir * 10)));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  sound.playUiSelect();
  return true;
}

function syncSettingsFocus() {
  const btns = getSettingsButtons();
  if (btns.length === 0) return;
  settingsFocusIdx = ((settingsFocusIdx % btns.length) + btns.length) % btns.length;
  btns.forEach((btn, i) => {
    const on = state.mode === "settings" && i === settingsFocusIdx;
    (btn.type === "range" ? btn.closest(".vol-slider-row") || btn : btn).classList.toggle("settings-focused", on);
    if (on && btn.scrollIntoView) btn.scrollIntoView({ block: "nearest" });
    btn.classList.toggle("pause-focused", on && btn === ui.btnSettingsClose);
  });
}

function syncSettingsUI() {
  const setPill = (el, on, labelOn = "ON", labelOff = "OFF") => {
    if (!el) return;
    el.textContent = on ? labelOn : labelOff;
    el.classList.toggle("on", Boolean(on));
    el.classList.toggle("off", !on);
  };
  const syncVolSlider = (inputEl, pctEl, val01) => {
    const pct = Math.round(Math.max(0, Math.min(1, val01)) * 100);
    if (inputEl && Number(inputEl.value) !== pct) inputEl.value = String(pct);
    if (pctEl) pctEl.textContent = `${pct}%`;
  };
  syncVolSlider(ui.volMaster, ui.volMasterPct, sound.masterVol);
  syncVolSlider(ui.volMusic, ui.volMusicPct, sound.musicVol);
  syncVolSlider(ui.volSfx, ui.volSfxPct, sound.sfxVol);
  syncVolSlider(ui.volVoices, ui.volVoicesPct, voices.voiceVol);

  setPill(ui.setCrispVal, gameSettings.crisp4k, "ULTRA 2×", "STANDARD 1×");
  setPill(ui.setBubblesVal, gameSettings.speechBubbles);
  setPill(ui.setCaptionsVal, gameSettings.captions);
  setPill(ui.setVoicesVal, voices.ttsEnabled);
  setPill(ui.setMusicVal, !sound.musicMuted);
  setPill(ui.setSfxVal, !sound.sfxMuted && !sound.muted);
  setPill(ui.setDevVal, DEV.on);
  setPill(ui.setZoomVal, state.mobileZoom, "ON (CLOSE)", "WIDE (1×)");
  setPill(ui.setTouchVal, touchUiEnabled, "ON", "OFF");
  const fsSupported = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  if (ui.setFullscreen) ui.setFullscreen.classList.toggle("hidden", !fsSupported);
  if (ui.btnMobileFs) ui.btnMobileFs.classList.toggle("hidden", !fsSupported);
  setPill(ui.setFullscreenVal, Boolean(document.fullscreenElement || document.webkitFullscreenElement), "ON", "OFF");
  syncContinueSaveUI();
}

function openSettings(returnMode = "title") {
  settingsReturnMode = returnMode;
  settingsFocusIdx = 0;
  setMode("settings");
  syncSettingsUI();
  syncSettingsFocus();
  sound.unlock();
  sound.playUiSelect();
}

function closeSettings() {
  setMode(settingsReturnMode || "title");
  sound.playUiSelect();
}

function getPauseButtons() {
  return [
    ui.btnResume,
    ui.btnMapPause,
    ui.btnSettingsPause,
    ui.btnVoicePause,
    ui.btnSwitchPause,
    ui.btnPlayersPause,
    ui.btnCreditsPause,
    ui.btnRestartPause,
    ui.btnTitlePause,
    ui.btnQuitPause && !ui.btnQuitPause.classList.contains("hidden") ? ui.btnQuitPause : null
  ].filter(Boolean);
}

function syncPauseFocus() {
  const btns = getPauseButtons();
  if (btns.length === 0) return;
  pauseFocusIdx = ((pauseFocusIdx % btns.length) + btns.length) % btns.length;
  btns.forEach((btn, i) => {
    btn.classList.toggle("pause-focused", state.mode === "paused" && i === pauseFocusIdx);
  });
}

// === HARD CUTS BETWEEN LEVELS (the look lives in levelcuts.js) ===
const cuts = new LevelCuts(ui.titleOverlay.parentElement);
const credits = new Credits(ui.titleOverlay.parentElement); // js/credits.js. Add #credits to the address to watch them
const plan = new RaidPlan(ui.titleOverlay.parentElement); // the plan of a hideout, before a raid (js/raid.js)
const onTop = () => (reveal.active ? reveal : credits.active ? credits : plan.active ? plan : null); // a screen that covers the game and holds it still
const reveal = new Reveal(ui.titleOverlay.parentElement); // "look what you got": safes and new guns. The game waits while it is up.
// A new gun gets the whole screen the first time you find that kind in a level, and every time you buy one. After that it just snaps on, glowing.
function gunReveal(kind, bought = false) {
  const seen = state.level ? state.level.gunsSeen || (state.level.gunsSeen = {}) : {}, B = BARRELS[kind];
  if (kind !== "bazooka" && !B && !isGun(kind)) return;
  if (seen[kind] && !bought) return;
  seen[kind] = true;
  resetTouchInputs(); input.shoot = input.mouseShoot = input.touchShoot = false;
  reveal.open({ title: "NEW GUN!", prizes: [isGun(kind) ? { art: `assets/guns/${kind}.webp?v=580`, big: true, name: GUNS[kind].name, desc: GUNS[kind].desc, color: GUNS[kind].color } : kind === "bazooka" ? { art: "assets/items/bazooka.png", big: true, name: "BAZOOKA", desc: "Ten rockets. Aim for the big ones.", color: "#ff7a4d" } : { barrel: kind, name: B.name, desc: B.desc, color: `rgb(${B.glow})` }] });
}
if (document.fonts && document.fonts.load) document.fonts.load("400 40px CutHeadline").catch(() => {});

// === DEVELOPER MODE (buttons and bug log live in devmode.js) ===
let devPrevMode = "playing";
const devTools = new DevTools(ui.titleOverlay.parentElement, {
  canvas,
  describe() {
    const meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0], p = state.player;
    const spot = state.sky ? `distance ${Math.round(state.sky.dist)}` : state.interior ? `inside ${state.interior.def.name}` : p ? `x ${Math.round(p.x)}` : "";
    return {
      where: `${state.flight && state.flight.tower ? "Skyscraper in level" : state.flight && state.flight.sea ? "The Deep, before level" : state.flight && state.flight.climb ? "The Climb, before level" : state.flight && state.flight.grounded ? "Grounded, before level" : state.flight ? "Flight to level" : "Level"} ${meta.shown} ${meta.title} | ${ui.zoneName ? ui.zoneName.textContent : ""} | ${spot} | ${state.selectedHero}${state.player2 ? ` + ${state.p2Hero || "P2"} (2 players)` : ""}`,
      detail: `${GAME_VERSION} | screen: ${state.mode} | armor ${p ? `${p.hp}/${p.maxHp}` : "?"} | ${getActiveInputProfile()} | ${window.innerWidth}x${window.innerHeight} | ${navigator.userAgent}`
    };
  },
  freeze() { devPrevMode = state.mode; state.mode = "devnote"; resetTouchInputs(); for (const k of ["left", "right", "up", "down", "shoot"]) input[k] = false; },
  unfreeze() { state.mode = devPrevMode; lastTs = performance.now(); },
  skip: () => devSkipAhead(),
  finish: () => {
    if (state.mode !== "playing") return;
    if (state.flight) state.sky.arrive(); else showLevelComplete("DEV: LEVEL SKIPPED");
  }
});

function devSkipAhead() {
  if (state.mode !== "playing" || !state.level) return;
  if (state.sky) {
    if (state.sky.boss) state.sky.boss.hp = Math.min(state.sky.boss.hp, 1);
    else state.sky.devNextSection();
    return;
  }
  const lvl = state.level, p = state.player, mb = lvl.miniBossArena, b = lvl.bossArena, h = lvl.hordeArena;
  if (lvl.isHallway || !b) { showBanner("DEV", "LEAVE THIS BUILDING FIRST, THEN SKIP", 1.8); return; }
  if (state.arenaLocked) { if (state.boss.active && !state.boss.dead) { state.boss.hp = 1; showBanner("DEV", "BOSS IS ONE HIT FROM DONE", 1.6); } return; }
  if (state.miniBossLocked) { if (state.miniBoss && !state.miniBoss.dead) { state.miniBoss.hp = 1; showBanner("DEV", "MINI-BOSS IS ONE HIT FROM DONE", 1.6); } return; }
  if (state.horde && state.horde.active) { showBanner("DEV", "CLEAR THE HORDE FIRST", 1.6); return; }
  const stops = [];
  if (h && state.horde && !state.horde.cleared) stops.push(h.triggerX - 180);
  if (mb && state.miniBoss && !state.miniBoss.dead) stops.push(mb.triggerX - 180);
  if (b.triggerX < 900000) stops.push(b.triggerX - 180);
  const next = stops.filter((x) => x > p.x + 40).sort((x, y) => x - y)[0];
  const x = Math.min(p.x + 2200, next === undefined ? p.x + 400 : next);
  for (const body of [p, state.player2, state.player3, state.player4]) {
    if (!body) continue;
    body.x = x - (body === p ? 0 : 60); body.y = 300; body.vx = 0; body.vy = 0; body.onLadder = false; body.invulnTimer = Math.max(body.invulnTimer, 1.5);
  }
  state.cameraX = Math.max(0, x - 420);
}

function currentRank() {
  // Score alone gave everybody an S. Now: S = no knockouts and quick, A = no knockouts, B = one or two, C = more.
  const kos = state.knockouts || 0;
  return kos === 0 ? (state.runTime <= 240 ? "S" : "A") : kos <= 2 ? "B" : "C";
}

function showLevelCard(onDone, onBriefing = null) {
  const meta = CAMPAIGN_LEVELS[state.levelIndex];
  setMode("levelcard");
  cuts.card({ num: meta.num, shown: meta.shown, title: meta.title, onDone, onBriefing });
}

function showLevelComplete(note = "") {
  const meta = CAMPAIGN_LEVELS[state.levelIndex], next = CAMPAIGN_LEVELS[state.levelIndex + 1];
  saveHighScore();
  voices.stopSpeech();
  ui.banner.classList.add("hidden"); state.bannerTimer = 0;
  setMode("levelcomplete");
  if (next) cuts.preload(next.num);
  const beat = meta.outroStory && meta.outroStory[0];
  const rank = currentRank(), prize = TUNE.rankVials[rank] || 0;
  if (state.econ) { state.econ.vials += prize; syncCapsHud(); }
  const best = DEV.on ? { before: 0, isBest: false } : recordBest(meta.num, state.score);
  const bestLine = best.isBest ? (best.before ? `NEW BEST! Old best: ${best.before.toLocaleString("en-US")}` : "First score on the board!") : best.before ? `Best: ${best.before.toLocaleString("en-US")}` : "";
  let yoink = null;
  if (next && next.num === 7 && !sound.muted && !voices.muted) { yoink = new Audio("assets/voices/ring_rat_10.mp3"); yoink.volume = Math.max(0, Math.min(1, 0.95 * (voices.voiceVol ?? 1) * (voices.masterVol ?? 1))); yoink.play().catch(() => {}); } // not recorded yet? Then it is just the caption
  cuts.complete({
    team: [...new Set([...openHeroes(), state.levelIndex === 0 && "betto", state.levelIndex === 3 && "socrates"].filter(Boolean))],
    part: partOf(state.levelIndex), num: meta.shown, title: meta.title, rank, note: [`RANK ${rank}: +${prize} 💧`, bestLine, note].filter(Boolean).join("  •  "),
    line: next && next.num === 7 ? { name: "RATINI", text: "Yoink! Ooh, nice tube! You want it back, birdbrain? Come to MY ring and get it!" } : beat ? { name: beat.speakerName, text: beat.text } : null,
    nextLabel: next ? `${{ 3: "LEVEL 3: HARBOR FIGHT", 5: "LEVEL 7: THE CLIMB", 7: "LEVEL 10: RATINI'S RING" }[next.num] || `${FLIGHTS[next.num] ? "FLY TO LEVEL" : "LEVEL"} ${next.shown}`} →  (A)` : "LEVEL 14: THE SHOWDOWN →  (A)",
    stats: [
      ["SCORE", state.score],
      [HIRED.on ? "GOONS QUIT" : "SET FREE", FREED.run],
      ["BEST COMBO", state.maxCombo, (v) => `x${Math.round(v)}`],
      ["HITS TAKEN", Math.max(0, HITS.n - (state.hitsAtStart || 0)), (v) => (v < 0.5 ? "NONE!" : `${Math.round(v)}`)],
      ["BADGES", state.badges, (v) => `${Math.round(v)}/5`],
      ["TIME", state.runTime, (v) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`]
    ]
  }, {
    go: () => {
      if (yoink) yoink.pause();
      cuts.hide();
      if (next) {
        selectLevel(state.levelIndex + 1);
        // Blackpaw explains the next job, then everybody flies there. (Level 8 is a hover bike level already, so it starts right away.)
        if (next.num === 5) openBriefing("climb", () => startClimb()); // first you have to get up to the roof
        else if (next.num === 6) openBriefing("rescue", () => openBriefing(6, () => startFlight(6))); // the Sky-Fortress is falling, and something comes to get them
        else if (next.num === 7) startRing(); // Ratini has the Power Tube. Beat him, then: openBriefing(7) and groundedCard(), all four fly out, the Captain gets shot down
        else openBriefing(next.num, () => { if (FLIGHTS[next.num]) startFlight(next.num); else startGame(false, true); });
      } else {
        // Caliban lost his chair. He has something bigger.
        showdownStory();
      }
    },
    replay: () => { if (yoink) yoink.pause(); cuts.hide(); startGame(false, true); },
    title: () => { if (yoink) yoink.pause(); cuts.hide(); setMode("title"); }
  });
}

let modeSince = -1e9;
const justArrived = () => performance.now() - modeSince < 650; // someone mashing buttons should not hit the next screen's button

// What the pause screen says: which level this is, its name, and where in it you are.
function syncPauseCard() {
  const f = state.flight || {}, meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0], ride = f.mech ? RIDES.mech : f.climb ? RIDES.climb : f.grounded ? RIDES.grounded : f.sea ? RIDES.sea : f.num === 3 && !f.tower ? RIDES.boat : null, next = !ride && state.flight && !f.tower;
  const lvl = ride || meta, where = ui.zoneName && ui.zoneName.textContent || "", el = (id) => document.getElementById(id);
  el("pause-level").textContent = `${next ? "FLYING TO " : ""}LEVEL ${lvl.shown} OF ${LEVELS_SHOWN}`; el("pause-title").textContent = lvl.title; const spot = where.replace(/^LEVEL \d+ \/\/ /, ""); el("pause-where").textContent = spot && spot.toUpperCase() !== String(lvl.title).toUpperCase() ? spot : "";
}
function setMode(newMode) {
  if (newMode !== "playing") document.body.classList.remove("mech-cine");
  if (newMode === "playing" && state.mode !== "playing" && state.combo > 0) state.comboTimer = Math.max(state.comboTimer, TUNE.comboGrace);
  if (state.mode !== newMode) modeSince = performance.now();
  state.mode = newMode;
  if (newMode !== "title") { armBackButton(); keepScreenOn(); } else if (screenLock) screenLock.release().catch(() => {});
  ui.heatGlow.classList.toggle("hidden", newMode !== "playing");
  if (newMode !== "levelcard" && newMode !== "levelcomplete") cuts.hide();
  if (newMode !== "jukebox") jukebox.hide();
  if (newMode === "title") { jukebox.playing = null; syncLocks(); }
  ui.titleOverlay.classList.toggle("hidden", newMode !== "title");
  ui.pauseOverlay.classList.toggle("hidden", newMode !== "paused");
  ui.gameoverOverlay.classList.toggle("hidden", newMode !== "gameover");
  ui.victoryOverlay.classList.toggle("hidden", newMode !== "victory");
  if (ui.storyOverlay) ui.storyOverlay.classList.toggle("hidden", newMode !== "story");
  if (ui.scoresOverlay) ui.scoresOverlay.classList.toggle("hidden", newMode !== "scores");
  if (ui.settingsOverlay) ui.settingsOverlay.classList.toggle("hidden", newMode !== "settings");
  if (ui.pipboyOverlay) ui.pipboyOverlay.classList.toggle("hidden", newMode !== "pipboy");
  if (ui.lockpickOverlay) ui.lockpickOverlay.classList.toggle("hidden", newMode !== "lockpick");

  if (newMode === "paused") {
    pauseFocusIdx = 0; syncPauseCard();
    voices.stopSpeech();
  }
  if (newMode === "gameover" || newMode === "victory") {
    endOverlayFocusIdx = 0;
  }
  syncPauseFocus();
  syncSettingsFocus();
  if (newMode === "title" && gamepadState.connected) syncTitleGamepadFocus();

  const showHud = newMode === "playing" || newMode === "paused" || newMode === "interior" || newMode === "pipboy";
  ui.hud.classList.toggle("hidden", !showHud);
  document.getElementById("game-shell").classList.toggle("in-mech", Boolean(state.flight && state.flight.mech) && (newMode === "playing" || newMode === "paused")); // the giant robots have their own bars
  fitHud();
  ui.controlsStrip.classList.toggle("hidden", newMode !== "playing" || Boolean(state.sky));
  if (ui.dialogueBox && newMode !== "interior") {
    ui.dialogueBox.classList.add("hidden");
  }
  if (newMode !== "playing") {
    state.doorWalk = null;
    state.bridgeWalk = null;
  }
  resetTouchInputs();
  syncTouchControlsVisibility();
  syncP2Hud();
  syncMusicState();

  if (newMode === "scores") {
    renderHighScoresList();
  } else if (newMode === "gameover") {
    state.knockouts = (state.knockouts || 0) + 1;
    saveHighScore();
    ui.goScore.textContent = state.score;
    ui.goKills.textContent = FREED.run; { const l = document.getElementById("go-kills-label"); if (l) l.textContent = HIRED.on ? "GOONS WHO QUIT" : "CITIZENS SET FREE"; }
    ui.goCombo.textContent = `x${state.maxCombo}`;
    syncEndOverlayFocus();
  } else if (newMode === "victory") {
    saveHighScore();
    const curMeta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
    const hasNext = state.levelIndex < CAMPAIGN_LEVELS.length - 1;
    if (ui.vicEyebrow) {
      ui.vicEyebrow.textContent = hasNext
        ? `LEVEL ${curMeta.shown} OF ${LEVELS_SHOWN} CLEARED // ${curMeta.title}`
        : `ALL ${LEVELS_SHOWN} LEVELS CLEARED // AVIAN CITY LIBERATED!`;
    }
    if (ui.vicHeading) {
      ui.vicHeading.textContent = hasNext ? `LEVEL ${curMeta.shown} COMPLETE!` : "CAMPAIGN VICTORY!";
    }
    ui.vicScore.textContent = state.score;
    ui.vicKills.textContent = FREED.run;
    if (ui.vicBadges) ui.vicBadges.textContent = `${state.badges}/5`;
    ui.vicCombo.textContent = `x${state.maxCombo}`;
    const mins = Math.floor(state.runTime / 60);
    const secs = String(Math.floor(state.runTime % 60)).padStart(2, "0");
    ui.vicTime.textContent = `${mins}:${secs}`;
    ui.vicRank.textContent = currentRank();
    if (ui.btnNextLevel) {
      ui.btnNextLevel.classList.toggle("hidden", !hasNext);
      if (hasNext) {
        const nextMeta = CAMPAIGN_LEVELS[state.levelIndex + 1];
        ui.btnNextLevel.textContent = `NEXT: LEVEL ${nextMeta.shown} — ${nextMeta.shortTitle.toUpperCase()} →`;
      }
    }
    syncEndOverlayFocus();
  }
}

// Knocked out twice or more at the same spot? Restart with a shield and a full super, so nobody gets stuck on one wave.
function helpingHand() {
  const spot = `${state.levelIndex}|${state.flight ? `${state.flight.mech ? "m" : state.flight.climb ? "c" : state.flight.tower ? "t" : state.flight.grounded ? "g" : state.flight.sea ? "s" : "f"}${state.flight.dist}` : state.checkpointX}`;
  state.sameSpot = state.lastSpot === spot ? (state.sameSpot || 1) + 1 : 1;
  state.lastSpot = spot;
  if (state.sameSpot < 2) return;
  for (const b of [state.player, state.player2, state.player3, state.player4]) if (b) { b.shieldCharges = Math.max(b.shieldCharges || 0, Math.min(3, state.sameSpot)); b.superCharge = b.maxSuper; }
  syncPowerupHud();
}

// Slow connection: hold on the title card until the villains and this street's paintings are here, but never forever.
function whenStreetReady(theme, go) {
  if (assets.themeReady(theme)) { go(); return; }
  const at = performance.now(), run = state.level;
  voices.stopSpeech();
  setMode("levelcard");
  cuts.hide();
  showBanner("ONE MOMENT", "LOADING THE STREET...", 60);
  const look = () => {
    if (state.level !== run || state.mode !== "levelcard") return; // went back to the menu meanwhile
    if (assets.themeReady(theme) || performance.now() - at > 45000) { ui.banner.classList.add("hidden"); go(); } else window.setTimeout(look, 150);
  };
  look();
}

function startGame(fromCheckpoint = false, skipBriefing = false) {
  sound.unlock();
  if (!assets.ready) {
    pendingStartOnReady = true;
    if (ui.btnStart) ui.btnStart.textContent = "LOADING... STARTING SOON";
    return;
  }
  // Knocked out on the way to a level? Get back on the bike.
  if (state.flight && state.flight.sylvan) { state.flight = null; state.sky = null; }
  if (state.flight && state.flight.tower) { if (fromCheckpoint) { startTower(state.flight.dist, true); helpingHand(); return; } state.flight = null; }
  if (fromCheckpoint && state.flight && state.flight.climb) { startClimb(state.flight.dist); helpingHand(); return; }
  if (state.flight && state.flight.mech) { startShowdown(fromCheckpoint ? state.flight.snap || "again" : null); if (fromCheckpoint) helpingHand(); return; }
  if (fromCheckpoint && state.flight && state.flight.grounded) { startGrounded(state.flight.dist); helpingHand(); return; }
  if (fromCheckpoint && state.flight && state.flight.sea) { startSea(state.flight.dist); helpingHand(); return; }
  if (!fromCheckpoint && state.flight && state.flight.sea && (state.mode === "paused" || state.mode === "gameover")) { startSea(0); return; }
  if (fromCheckpoint && state.flight) { startFlight(state.flight.num, state.flight.dist); helpingHand(); return; }
  if (!fromCheckpoint && state.flight && state.flight.climb && (state.mode === "paused" || state.mode === "gameover")) { startClimb(0); return; } // RESTART RUN inside the climb
  if (!fromCheckpoint && state.flight && (state.flight.num === 3 || (state.flight.num === 7 && !state.flight.grounded)) && (state.mode === "paused" || state.mode === "gameover")) { startFlight(state.flight.num); return; }
  if (!fromCheckpoint && state.flight && state.flight.grounded && (state.mode === "paused" || state.mode === "gameover")) { startFlight(7); return; }
  buildFreshRun(fromCheckpoint); if (!fromCheckpoint) startTeaching(state.levelIndex === 0 && !state.flight);
  if (fromCheckpoint) helpingHand();
  if (!fromCheckpoint && !skipBriefing && RIDES[state.pickRide]) { beginRide[state.pickRide](); return; }
  const meta = CAMPAIGN_LEVELS[state.levelIndex] || CAMPAIGN_LEVELS[0];
  syncLevelPreview();
  const launch = (waited = false) => {
    if (waited !== true) { whenStreetReady(meta.theme, () => launch(true)); return; }
    setMode("playing");
    showBanner(
      `LEVEL ${meta.shown} OF ${LEVELS_SHOWN} // ${meta.title}`,
      fromCheckpoint ? "REDEPLOYED AT BEACON" : meta.subtitle,
      2.8
    );
    if (!fromCheckpoint) {
      voices.sayCombatQuip(state.selectedHero, "start", true);
      // nobody shoots at you while the level's name is still on the screen
      for (const p of party()) p.invulnTimer = Math.max(p.invulnTimer, 2.6);
      for (const e of state.enemies) if (e.x < 1400 && e.fireTimer !== undefined) e.fireTimer += 1.8;
    }
  };
  const hasStory = Boolean(BRIEFINGS[meta.num]);
  const briefing = () => openBriefing(meta.num, () => launch());
  if (fromCheckpoint) launch();
  else if (meta.num === 1 && !skipBriefing) openBriefing(1, () => showLevelCard(() => launch(), briefing)); // the opening comes first, then the title of the level
  else if (hasStory && !skipBriefing) showLevelCard(briefing);
  else showLevelCard(() => launch(), hasStory ? briefing : null);
}

function syncCapsHud() {
  if (!state.econ) state.econ = createEconomyState();
  if (ui.capsValue) ui.capsValue.textContent = `${state.econ.vials}`;
  if (ui.pipCaps) ui.pipCaps.textContent = `${state.econ.vials}`;
  syncBombHud();
}

function syncBombHud() {
  if (!state.econ) state.econ = createEconomyState();
  if (!state.econ.bombs) state.econ.bombs = { frag: 4, cryo: 3, emp: 3, napalm: 2 };
  const activeId = state.econ.activeBomb || "frag";
  const def = BOMB_CATALOG[activeId] || BOMB_CATALOG.frag;
  const qty = state.econ.bombs[activeId] || 0;
  if (ui.bombHudIcon) ui.bombHudIcon.src = `assets/items/${def.art}.png?v=52`;
  if (ui.bombHudName) ui.bombHudName.textContent = def.shortName;
  if (ui.bombHudQty) ui.bombHudQty.textContent = `×${qty}`;
  if (ui.btnBombHud) {
    ui.btnBombHud.style.borderColor = def.color;
    ui.btnBombHud.style.boxShadow = `0 0 12px ${def.color}55`;
  }
}

function cycleBombType(dir = 1) {
  if (state.flight && state.flight.mech) return; // no bombs in the robot fight, and Q is the shield there
  if (!state.econ) state.econ = createEconomyState();
  if (!state.econ.bombs) state.econ.bombs = { frag: 4, cryo: 3, emp: 3, napalm: 2, plasma: 2, glue: 3 };
  const curIdx = Math.max(0, BOMB_ORDER.indexOf(state.econ.activeBomb || "frag"));
  const nextId = BOMB_ORDER[(curIdx + dir + BOMB_ORDER.length) % BOMB_ORDER.length];
  state.econ.activeBomb = nextId;
  const def = BOMB_CATALOG[nextId];
  const qty = state.econ.bombs[nextId] || 0;
  syncBombHud();
  sound.playUiSelect();
  if (state.player) {
    fx.addPopup(state.player.cx, state.player.y - 24, `${def.name} (×${qty})`, def.color, 15);
  }
}

function throwActiveBomb() {
  if (state.sky) { if (state.mode === "playing" && state.sky.dropBomb && state.sky.dropBomb(state.sky.riders[0])) rumbleGamepad(0.2, 0.3, 80); return; } // the bikes and boats carry their own
  if (state.mode !== "playing" || !state.player) return;
  if (!state.econ) state.econ = createEconomyState();
  if (!state.econ.bombs) state.econ.bombs = { frag: 4, cryo: 3, emp: 3, napalm: 2, plasma: 2, glue: 3 };
  let activeId = state.econ.activeBomb || "frag";
  if ((state.econ.bombs[activeId] || 0) <= 0) {
    const fallback = BOMB_ORDER.find((id) => (state.econ.bombs[id] || 0) > 0);
    if (!fallback) {
      fx.addPopup(state.player.cx, state.player.y - 24, "OUT OF BOMBS! BUY AT SHOPS", "#ff8c66", 14);
      sound.playUiSelect();
      return;
    }
    activeId = fallback;
    state.econ.activeBomb = activeId;
  }
  state.econ.bombs[activeId] -= 1;
  syncBombHud();
  const def = BOMB_CATALOG[activeId];
  const p = state.player;
  const aimUp = input.up || input.gpUp || (input.gpAimActive && input.gpAimY < -0.35);
  let bvx = p.facing * (aimUp ? 410 : 580) + p.vx * 0.25;
  let bvy = aimUp ? -560 : -350;
  // When aiming with PC/Mac Mouse (ONLY when NO controller is attached!), lob the bomb directly toward the mouse cursor!
  if (!isControllerAttached() && input.mouseAimActive && !input.gpAimActive) {
    const dx = input.mouseWorldX - p.cx;
    const dy = input.mouseWorldY - (p.y + 28);
    p.facing = dx >= 0 ? 1 : -1;
    const flightT = Math.max(0.32, Math.min(0.85, Math.abs(dx) / 680));
    bvx = Math.max(-760, Math.min(760, dx / flightT));
    bvy = Math.max(-720, Math.min(-160, (dy - 0.5 * 1280 * flightT * flightT) / flightT));
  }
  state.bombs.push({
    type: activeId,
    art: def.art,
    color: def.color,
    x: p.cx + p.facing * 26,
    y: p.y + 28,
    vx: bvx,
    vy: bvy,
    rot: 0,
    spin: p.facing * 11,
    fuse: 1.85
  });
  sound.playPunchSwing();
  rumbleGamepad(0.18, 0.28, 70);
}

function getPhoneActionButtons() {
  return [ui.pipBtnPrimary, ui.pipBtnSellStack, ui.pipBtnUse].filter(
    (b) => b && !b.classList.contains("hidden") && !b.disabled
  );
}

function syncPhoneActionFocus() {
  [ui.pipBtnPrimary, ui.pipBtnSellStack, ui.pipBtnUse].forEach((b) => {
    if (b) b.classList.remove("gp-focused");
  });
  if (pipState.focusArea !== "actions") return;
  const btns = getPhoneActionButtons();
  if (btns.length === 0) {
    pipState.focusArea = pipState.selectedSource === "merchant" ? "merchant" : "player";
    return;
  }
  pipState.actionBtnIdx = Math.max(0, Math.min(btns.length - 1, pipState.actionBtnIdx));
  btns[pipState.actionBtnIdx].classList.add("gp-focused");
}

function movePhoneSelectionY(dir) {
  const econ = state.econ || createEconomyState();
  if (pipState.tab === "map") {
    pipState.selectedDistrictIdx = (pipState.selectedDistrictIdx + dir + ELLAY_DISTRICTS.length + 1) % (ELLAY_DISTRICTS.length + 1);
    sound.playUiSelect();
    renderEllayMapPanel();
    return;
  }
  if (pipState.tab !== "trade" && pipState.tab !== "inv") return;
  if (pipState.focusArea === "actions") {
    const btns = getPhoneActionButtons();
    if (btns.length > 0) {
      pipState.actionBtnIdx = (pipState.actionBtnIdx + dir + btns.length) % btns.length;
      sound.playUiSelect();
      syncPhoneActionFocus();
      return;
    }
    pipState.focusArea = pipState.selectedSource === "merchant" ? "merchant" : "player";
  }
  const filterFn = (it) => pipState.cat === "all" || it.category === pipState.cat;
  const isSoloInv = pipState.tab === "inv" || !pipState.canTrade;
  const list = pipState.selectedSource === "merchant" && !isSoloInv
    ? getMerchantStock(econ, pipState.storeId).filter(filterFn)
    : econ.items.filter(filterFn);
  if (list.length === 0) return;
  const curIdx = Math.max(0, list.findIndex((i) => i.id === pipState.selectedId));
  const step = isSoloInv && list.length > 2 ? dir * 2 : dir;
  const next = list[(curIdx + step + list.length * 2) % list.length];
  pipState.selectedId = next.id;
  pipState.toast = "";
  sound.playUiSelect();
  renderPipboy();
  const container = pipState.selectedSource === "merchant" && !isSoloInv ? ui.pipMerchantList : ui.pipList;
  const selEl = container && container.querySelector(".selected");
  if (selEl) selEl.scrollIntoView({ block: "nearest" });
}

function movePhoneSelectionX(dir) {
  if (pipState.tab === "map") {
    movePhoneSelectionY(dir);
    return;
  }
  const btns = getPhoneActionButtons();
  if (pipState.tab === "inv" || !pipState.canTrade) {
    // Step smoothly between 2-column pack list and the Center Action Button (WEAR ARMOR / USE)!
    if (pipState.focusArea === "actions") {
      if (dir < 0 || pipState.actionBtnIdx === 0 && dir < 0) {
        pipState.focusArea = "player";
        sound.playUiSelect();
        syncPhoneActionFocus();
        return;
      }
      if (btns.length > 1) {
        pipState.actionBtnIdx = (pipState.actionBtnIdx + dir + btns.length) % btns.length;
        sound.playUiSelect();
        syncPhoneActionFocus();
      } else {
        pipState.focusArea = "player";
        sound.playUiSelect();
        syncPhoneActionFocus();
      }
      return;
    }
    const econ = state.econ || createEconomyState();
    const filterFn = (it) => pipState.cat === "all" || it.category === pipState.cat;
    const list = econ.items.filter(filterFn);
    if (list.length === 0) return;
    const curIdx = Math.max(0, list.findIndex((i) => i.id === pipState.selectedId));
    // Pressing Right from the right column (odd index) enters the center USE / EQUIP action button!
    if (dir > 0 && btns.length > 0 && (curIdx % 2 === 1 || list.length === 1)) {
      pipState.focusArea = "actions";
      pipState.actionBtnIdx = 0;
      sound.playUiSelect();
      syncPhoneActionFocus();
      return;
    }
    const next = list[(curIdx + dir + list.length) % list.length];
    pipState.selectedId = next.id;
    pipState.toast = "";
    sound.playUiSelect();
    renderPipboy();
    const selEl = ui.pipList && ui.pipList.querySelector(".selected");
    if (selEl) selEl.scrollIntoView({ block: "nearest" });
    return;
  }
  if (pipState.tab === "trade" && pipState.canTrade) {
    // 3-Quadrant Trade Navigation: YOUR PACK <-> CENTER ACTION BUTTONS (SELL / WEAR ARMOR / BUY) <-> MERCHANT STOCK!
    if (pipState.focusArea === "player") {
      if (dir > 0) {
        if (btns.length > 0) {
          pipState.focusArea = "actions";
          pipState.actionBtnIdx = 0;
          sound.playUiSelect();
          syncPhoneActionFocus();
        } else {
          pipState.focusArea = "merchant";
          pipState.selectedSource = "merchant";
          pipState.selectedId = null;
          sound.playUiSelect();
          renderPipboy();
        }
      }
    } else if (pipState.focusArea === "actions") {
      if (dir > 0) {
        if (pipState.actionBtnIdx + 1 < btns.length) {
          pipState.actionBtnIdx++;
          sound.playUiSelect();
          syncPhoneActionFocus();
        } else {
          pipState.focusArea = "merchant";
          pipState.selectedSource = "merchant";
          pipState.selectedId = null;
          sound.playUiSelect();
          renderPipboy();
        }
      } else if (dir < 0) {
        if (pipState.actionBtnIdx > 0) {
          pipState.actionBtnIdx--;
          sound.playUiSelect();
          syncPhoneActionFocus();
        } else {
          pipState.focusArea = "player";
          pipState.selectedSource = "player";
          sound.playUiSelect();
          renderPipboy();
        }
      }
    } else {
      // Currently in MERCHANT STOCK
      if (dir < 0) {
        if (btns.length > 0) {
          pipState.focusArea = "actions";
          pipState.actionBtnIdx = btns.length - 1;
          sound.playUiSelect();
          syncPhoneActionFocus();
        } else {
          pipState.focusArea = "player";
          pipState.selectedSource = "player";
          pipState.selectedId = null;
          sound.playUiSelect();
          renderPipboy();
        }
      }
    }
  }
}

function spawnCrateDrops(c, targetPickups) {
  const cx = c.x + c.w * 0.5;
  const cy = c.y + c.h; // on whatever floor the crate stood
  // Clean single primary drop per crate (only 25% chance of an extra salvage piece — no multi-item loot explosions!)
  targetPickups.push({ x: cx, y: cy, kind: c.loot });
  if (Math.random() < 0.25) {
    const hasPurifier = Boolean(state.econ && state.econ.hasPurifier);
    const { item, bonusVials } = rollCrateScavengeLoot(hasPurifier);
    targetPickups.push({
      x: cx + 24,
      y: cy,
      kind: "loot",
      itemDef: item,
      bonusVials: Math.min(2, bonusVials),
      lootColor: CATEGORY_COLORS[item.category] || "#5ceeff"
    });
  }
}

// Rare loot worth running for. It lands a bit ahead of the player and is gone in a few seconds.
function dropHotLoot(x) {
  const p = state.player, dir = x >= p.footX ? 1 : -1;
  const L = state.arenaLocked || state.miniBossLocked || state.level.isHallway || (state.horde && state.horde.active) ? 0 : 70 * dir;
  state.level.pickups.push({ x: x + L, y: GROUND_Y, kind: "hot", life: TUNE.hotLootTime });
}

function grabPart(pk) {
  const { num, name, got } = pk.part;
  pk.gotAt = state.time;
  sound.playInstall(); sound.playVictory(); sound.playStatic(2, num / 7);
  fx.addShockwave(pk.x, pk.y - 30, 170, "#ffc845"); fx.addShockwave(pk.x, pk.y - 30, 90, "#ffffff"); fx.burstSparks(pk.x, pk.y - 30, 40, "#ffd166");
  showBanner(`RADIO TOWER PART ${num} OF ${PARTS.length}`, `${name}: ${got}!`, 3.2);
  rumbleGamepad(0.5, 0.7, 300);
}

function grabHotLoot(pk) {
  if (!state.econ) state.econ = createEconomyState();
  state.econ.vials += TUNE.hotLootVials;
  syncCapsHud();
  sound.playPickup(true); sound.playOpening();
  fx.addShockwave(pk.x, pk.y - 16, 70, "#ffb52e"); fx.burstSparks(pk.x, pk.y - 16, 18, "#ffd166");
  addScore(250, pk.x, pk.y - 26, `GOT IT! +${TUNE.hotLootVials} 💧`);
}

function spawnEnemyLootDrop(en) {
  // Tight 14% enemy salvage drop rate (2.5% on tiny 100-cockroach swarm pests!) so combat stays lean & balanced!
  if (!state.level || !state.level.pickups) return;
  const heat = heatOf(state.combo);
  if (!en.isTinySwarm) {
    if (state.combo >= 2) sound.playStreak(state.combo);
    if (Math.random() < TUNE.hotLootChance + heat * TUNE.hotLootPerHeat) dropHotLoot(en.cx);
  }
  if (Math.random() > (en.isTinySwarm ? 0.025 : TUNE.lootChance + heat * TUNE.lootPerHeat)) return;
  const hasPurifier = Boolean(state.econ && state.econ.hasPurifier);
  const item = rollRandomScavengeItem(false);
  const base = 1 + heat + Math.floor(Math.random() * 2);
  state.level.pickups.push({
    x: en.cx,
    y: state.level.isRaid ? en.y + en.h : GROUND_Y,
    kind: "loot",
    itemDef: item,
    bonusVials: hasPurifier ? base + 1 : base,
    lootColor: CATEGORY_COLORS[item.category] || "#5ceeff"
  });
}

const pipState = {
  canTrade: false,
  storeId: "tavern",
  tab: "trade", // "stat" | "inv" | "trade" | "map"
  cat: "all",
  selectedSource: "player", // "player" | "merchant"
  focusArea: "player", // "player" | "actions" | "merchant"
  actionBtnIdx: 0,
  selectedId: null,
  selectedItemObj: null,
  selectedDistrictIdx: 0,
  returnMode: "playing",
  title: "FEATHER-PHONE // ELLAY LINK",
  toast: ""
};

function switchPhoneTab(tab) {
  if (tab === "trade" && !pipState.canTrade) tab = "inv";
  pipState.tab = tab;
  pipState.focusArea = pipState.selectedSource === "merchant" && tab === "trade" ? "merchant" : "player";
  pipState.actionBtnIdx = 0;
  pipState.toast = "";
  sound.playUiSelect();
  renderPipboy();
}

function openPipboy(canTrade = false, title = null, startTab = null, merchantNpc = null) {
  if (!state.econ) state.econ = createEconomyState();
  if (state.mode === "pipboy" && !startTab) {
    closePipboy();
    return;
  }
  if (state.mode !== "pipboy") {
    pipState.returnMode = state.mode === "interior" ? "interior" : "playing";
  }
  // Capture the exact character you're talking to (or standing right next to!) BEFORE closing dialogue
  const targetNpc = merchantNpc || (state.interior && (state.interior.activeNpc || state.interior.nearNpc)) || null;
  const buildingId = (state.interior && state.interior.def && state.interior.def.id) || "tavern";
  pipState.canTrade = canTrade;
  pipState.storeId = resolveMerchantId(targetNpc, buildingId);
  pipState.tab = startTab || (canTrade ? "trade" : "inv");
  if (pipState.tab === "trade" && !canTrade) pipState.tab = "inv";
  pipState.cat = "all";
  pipState.selectedSource = canTrade && state.econ.items.length === 0 ? "merchant" : "player";
  pipState.focusArea = pipState.selectedSource;
  pipState.actionBtnIdx = 0;
  pipState.selectedId = null;
  pipState.selectedDistrictIdx = state.levelIndex || 0;
  pipState.toast = "";
  const mProf = getMerchantProfile(pipState.storeId);
  pipState.title = title || (canTrade ? `PHONE TRADE // ${mProf.merchantName} — ${mProf.specialty}` : "FEATHER-PHONE // ELLAY OS");
  if (pipState.returnMode === "interior") closeDialogue();
  sound.playUiSelect();
  setMode("pipboy");
  renderPipboy();
}

function closePipboy() {
  if (state.mode !== "pipboy") return;
  sound.playUiSelect();
  triggerCampaignAutoSave("GEAR SYNCED");
  setMode(pipState.returnMode || "playing");
}

function teleportToDistrict(targetLevelIdx) {
  if (targetLevelIdx >= ELLAY_DISTRICTS.length) {
    if (sylvanWhyNot()) { sound.playUiSelect(); return; }
    if (state.interior) exitBuilding(); // from inside a shop or a building: out to the street first, so that is where you come back
    if (state.streetSnapshot) putBackOnStreet();
    goHome(); return;
  }
  if (state.sky && state.sky.home0) { state.sky = null; state.flight = null; }
  if (!state.econ || !state.econ.teleporterUnlocked) return;
  const clamped = Math.max(0, Math.min(CAMPAIGN_LEVELS.length - 1, targetLevelIdx));
  const dist = ELLAY_DISTRICTS[clamped] || ELLAY_DISTRICTS[0];
  closeDialogue();
  state.interior = null;
  sound.setInteriorMode(false);
  sound.playPowerup();
  selectLevel(clamped, false);
  buildFreshRun(false, { preserveRunStats: true });
  setMode("playing");
  fx.addShockwave(state.player.cx, state.player.cy, 160, "#38e8ff");
  fx.burstSparks(state.player.cx, state.player.cy, 28, "#7eefff");
  showBanner("⚡ SOCRATES'S WARP-BEACON", `TELEPORTED TO ${dist.name} (LEVEL ${CAMPAIGN_LEVELS[clamped].shown})!`, 2.6);
  voices.sayCombatQuip(state.selectedHero, "powerup");
}

function applyEconomyEffect(effect, label) {
  const p = state.player;
  const econ = state.econ;
  if (!p) return;
  if (effect.startsWith("andy_")) { // Andy's top shelf
    if (effect === "andy_dmg") { econ.bonusDamage = (econ.bonusDamage || 0) + 2; p.bonusDamage = econ.bonusDamage; gunReveal("rifle2", true); }
    else if (effect === "andy_hp") { econ.bonusMaxHp = (econ.bonusMaxHp || 0) + 4; p.bonusMaxHp = econ.bonusMaxHp; p.maxHp = (p.profile.maxHp || 4) + econ.bonusMaxHp; p.hp = p.maxHp; }
    else if (effect === "andy_mega") { p.megaTimer = Math.max(p.megaTimer, 90); gunReveal("mega", true); }
    else if (effect === "andy_bombs") { for (let i = 0; i < 5; i++) applyEconomyEffect("bomb_plasma", label); }
    else if (effect === "andy_shield") { p.hp = p.maxHp; p.shieldCharges = Math.max(3, p.shieldCharges || 0); }
    else p.addSuper(100);
    sound.playPowerup();
  } else if (effect === "rapid") {
    p.rapidTimer = Math.max(p.rapidTimer, 30); gunReveal("rapid", true);
    sound.playPowerup();
  } else if (effect === "mega") {
    p.megaTimer = Math.max(p.megaTimer, 30); gunReveal("mega", true);
    sound.playPowerup();
  } else if (effect === "super65" || effect === "super" || effect === "super40") {
    p.addSuper(effect === "super65" ? 65 : effect === "super40" ? 40 : 50);
    sound.playPowerup();
  } else if (effect === "rapid_super35") {
    p.rapidTimer = Math.max(p.rapidTimer, 30);
    p.addSuper(35); gunReveal("rapid", true);
    sound.playPowerup();
  } else if (effect === "perm_dmg") {
    econ.bonusDamage = (econ.bonusDamage || 0) + 1;
    p.bonusDamage = econ.bonusDamage; gunReveal(econ.bonusDamage >= 2 ? "rifle2" : "rifle1", true);
    sound.playPowerup();
  } else if (effect === "perm_purifier") {
    econ.hasPurifier = true;
    sound.playPowerup();
  } else if (effect === "bomb_frag" || effect === "bomb_cryo" || effect === "bomb_emp" || effect === "bomb_napalm" || effect === "bomb_plasma" || effect === "bomb_glue") {
    const bType = effect.replace("bomb_", "");
    if (!econ.bombs) econ.bombs = { frag: 0, cryo: 0, emp: 0, napalm: 0, plasma: 0, glue: 0 };
    econ.bombs[bType] = (econ.bombs[bType] || 0) + 3;
    econ.activeBomb = bType;
    syncBombHud();
    sound.playPowerup();
  } else if (effect === "heal2" || effect === "heal3" || effect === "heal4" || effect === "heal5") {
    const amt = effect === "heal2" ? 2 : effect === "heal3" ? 3 : effect === "heal4" ? 4 : 5;
    p.hp = Math.min(p.maxHp, p.hp + amt);
    sound.playPickup(true);
  } else if (effect === "heal2_super30") {
    p.hp = Math.min(p.maxHp, p.hp + 2);
    p.addSuper(30);
    sound.playPowerup();
  } else if (effect === "heal5_super35") {
    p.hp = Math.min(p.maxHp, p.hp + 5);
    p.addSuper(35);
    sound.playPowerup();
  } else if (effect === "heal_full") {
    p.hp = p.maxHp;
    sound.playPickup(true);
  } else if (effect === "heal_full_super") {
    p.hp = p.maxHp;
    p.addSuper(25);
    sound.playPowerup();
  } else if (effect === "heal_full_shield") {
    p.hp = p.maxHp;
    p.shieldCharges = Math.min(3, p.shieldCharges + 1);
    sound.playPowerup();
  } else if (effect === "bobby_pins_3") {
    const pinDef = SCAVENGE_LOOT_TABLE.find((i) => i.id === "bobby_pin");
    if (pinDef) addLootItem(econ, pinDef, 3);
    sound.playPickup(true);
  } else if (typeof effect === "string" && effect.startsWith("stash:")) {
    const scavengeId = effect.slice(6);
    const scavengeDef = SCAVENGE_LOOT_TABLE.find((i) => i.id === scavengeId);
    if (scavengeDef) {
      const res = addLootItem(econ, scavengeDef, 1);
      if (res && res.justUnlockedGoldenCannon) {
        p.hasGoldenCannon = true; gunReveal("gold", true);
        showBanner("🌟 ALL 8 RELICS COLLECTED!", "GOLDEN PHOENIX CANNON UNLOCKED (+2 PERMANENT FIREPOWER)!", 3.6);
      }
    }
    sound.playPickup(true);
  } else if (effect === "give_stimpaks") {
    const stim = SCAVENGE_LOOT_TABLE.find((i) => i.id === "stimpak_gel");
    if (stim) addLootItem(econ, stim, 2);
    sound.playPickup(true);
  } else if (effect === "shield1" || effect === "shield2") {
    const amt = effect === "shield2" ? 2 : 1;
    p.shieldCharges = Math.min(3, p.shieldCharges + amt);
    sound.playPowerup();
  } else if (effect === "wear_kevlar" || effect === "wear_welded" || effect === "wear_titanium" || effect === "wear_power" || effect === "wear_power_hp") {
    const isPowerHp = effect === "wear_power_hp";
    const armKey = isPowerHp ? "power" : effect.replace("wear_", "");
    const def = WEARABLE_ARMOR_DEFS[armKey] || WEARABLE_ARMOR_DEFS.kevlar;
    const worn = { ...def, durability: def.maxDurability };
    econ.equippedArmor = worn;
    p.wornArmor = worn;
    if (isPowerHp) {
      econ.bonusMaxHp = (econ.bonusMaxHp || 0) + 2;
      p.bonusMaxHp = econ.bonusMaxHp;
      p.maxHp = (p.profile.maxHp || 4) + econ.bonusMaxHp;
      p.hp = p.maxHp;
    }
    sound.playPowerup();
    syncHpHud();
    syncPowerupHud();
    pipState.toast = `🦺 EQUIPPED: ${worn.name} (${worn.durability}/${worn.maxDurability} HITS)!`;
    return;
  } else if (effect === "repair_armor") {
    if (econ.equippedArmor) {
      econ.equippedArmor.durability = econ.equippedArmor.maxDurability;
      p.wornArmor = econ.equippedArmor;
    }
    sound.playPowerup();
  } else if (effect === "perm_hp" || effect === "upgrade_nano_plating") {
    if (effect === "upgrade_nano_plating") econ.nanoPlatingTier = (econ.nanoPlatingTier || 0) + 1;
    econ.bonusMaxHp = (econ.bonusMaxHp || 0) + 2;
    p.bonusMaxHp = econ.bonusMaxHp;
    p.maxHp = (p.profile.maxHp || 4) + econ.bonusMaxHp;
    p.hp = p.maxHp;
    sound.playPowerup();
  } else if (effect === "upgrade_plasma_core") {
    econ.plasmaCoreTier = (econ.plasmaCoreTier || 0) + 1;
    econ.bonusDamage = (econ.bonusDamage || 0) + 1;
    p.bonusDamage = econ.bonusDamage; gunReveal(econ.bonusDamage >= 2 ? "rifle2" : "rifle1", true);
    sound.playPowerup();
  } else if (effect === "upgrade_repulsor") {
    econ.repulsorTier = Math.min(3, (econ.repulsorTier || 0) + 1);
    p.repulsorTier = econ.repulsorTier;
    p.repulsorCharges = (p.repulsorCharges || 0) + 2;
    p.repulsorCooldown = 0;
    sound.playPowerup();
  } else if (typeof effect === "string" && effect.startsWith("mod_")) {
    const mod = effect.slice(4);
    econ.mods = econ.mods || [];
    if (!econ.mods.includes(mod)) econ.mods.push(mod);
    sound.playVictory();
  } else if (effect === "unlock_wing_drone") {
    econ.hasWingDrone = true;
    p.wingDroneActive = true;
    sound.playPowerup();
  } else if (effect === "unlock_phoenix_core") {
    econ.hasPhoenixCore = true;
    p.phoenixCore = true;
    sound.playPowerup();
  }
  syncHpHud();
  syncPowerupHud();
  pipState.toast = `✔ ${label}`;
}

const sylvanWhyNot = () => state.sky && state.sky.home0 ? "YOU ARE HOME" : state.sky ? "FINISH THE RIDE FIRST" : state.hallTransition || state.doorWalk ? "ONE SECOND" : state.arenaLocked || state.miniBossLocked || (state.horde && state.horde.active) ? "NOT IN THE MIDDLE OF A FIGHT" : ""; // empty = come on in
function renderEllayMapPanel() {
  const econ = state.econ || createEconomyState();
  if (ui.mapDistThreat && ui.mapDistThreat.parentElement) ui.mapDistThreat.parentElement.style.display = pipState.selectedDistrictIdx >= ELLAY_DISTRICTS.length ? "none" : "";
  if (pipState.selectedDistrictIdx >= ELLAY_DISTRICTS.length) {
    const no = sylvanWhyNot();
    if (ui.mapDistName) ui.mapDistName.textContent = SYLVAN_PIN.name; if (ui.mapDistSub) ui.mapDistSub.textContent = SYLVAN_PIN.subtitle;
    if (ui.mapDistStatus) { ui.mapDistStatus.textContent = "\u2665 HOME"; ui.mapDistStatus.style.borderColor = "#5ff0c8"; ui.mapDistStatus.style.color = "#a8ffe6"; }
    if (ui.mapDistShops) ui.mapDistShops.innerHTML = ["The Great Hall", "The Den", "Everybody's room", "The Wasteland"].map((q) => `<span class="map-shop-pill"><span>${q}</span></span>`).join("");
    if (ui.mapDistThreat) ui.mapDistThreat.textContent = "";
    if (ui.mapWarpDesc) ui.mapWarpDesc.textContent = "A burned-out giant of a tree with the team's fort on top. No villains. Pick up junk in the wasteland and build things for your home. You come back right where you left.";
    if (ui.btnMapTeleport) { ui.btnMapTeleport.textContent = no || (gamepadState.connected ? `${gamepadState.isPlayStation ? "\u2715" : "\u24B6"} GO HOME` : "GO HOME"); ui.btnMapTeleport.disabled = Boolean(no); }
    return;
  }
  const dist = ELLAY_DISTRICTS[pipState.selectedDistrictIdx] || ELLAY_DISTRICTS[0];
  const isCurrent = dist.levelIndex === state.levelIndex;
  const isCleared = (econ.completedLevels || []).includes(dist.levelIndex);
  const highestUnlocked = Math.max(
    state.levelIndex,
    ...(econ.completedLevels || []).map((i) => Math.min(CAMPAIGN_LEVELS.length - 1, i + 1)),
    0
  );
  const canWarpHere = econ.teleporterUnlocked && (isCleared || dist.levelIndex <= highestUnlocked);

  if (ui.mapDistName) ui.mapDistName.textContent = dist.name;
  if (ui.mapDistSub) ui.mapDistSub.textContent = `LEVEL ${(CAMPAIGN_LEVELS[dist.levelIndex] || { shown: dist.levelIndex + 1 }).shown} // ${dist.subtitle.toUpperCase()}`;
  if (ui.mapDistStatus) {
    if (isCurrent) {
      ui.mapDistStatus.textContent = "● CURRENT LOCATION";
      ui.mapDistStatus.style.borderColor = "#38e8ff";
      ui.mapDistStatus.style.color = "#8bf4ff";
    } else if (isCleared) {
      ui.mapDistStatus.textContent = "★ DISTRICT CLEARED";
      ui.mapDistStatus.style.borderColor = "#ffd166";
      ui.mapDistStatus.style.color = "#ffe699";
    } else if (dist.levelIndex <= highestUnlocked) {
      ui.mapDistStatus.textContent = "◆ NEXT MISSION ZONE";
      ui.mapDistStatus.style.borderColor = "#4ce88a";
      ui.mapDistStatus.style.color = "#7effb2";
    } else {
      ui.mapDistStatus.textContent = "🔒 SYNDICATE OCCUPIED";
      ui.mapDistStatus.style.borderColor = "#ff6b57";
      ui.mapDistStatus.style.color = "#ff9c8e";
    }
  }
  if (ui.mapDistShops) {
    const shopList = (dist.shops || "").split("•").map((s) => s.trim()).filter(Boolean);
    const icons = ["🍺", "🔧", "✚", "⚙"];
    ui.mapDistShops.innerHTML = shopList
      .map((s, idx) => `<span class="map-shop-pill"><span>${icons[idx % icons.length]}</span><span>${s}</span></span>`)
      .join("");
  }
  if (ui.mapDistThreat) ui.mapDistThreat.textContent = dist.threat;

  if (ui.mapWarpDesc) {
    if (!econ.teleporterUnlocked) {
      ui.mapWarpDesc.textContent =
        "Complete Level 1 (Downtown Ellay) to receive Sergeant Socrates's Pocket Warp-Beacon in the post-level cutscene and fast-travel across Ellay!";
    } else if (isCurrent) {
      ui.mapWarpDesc.textContent =
        "Socrates's Pocket Warp-Beacon is ONLINE! Click any other cleared or unlocked Ellay district on the map to teleport right there!";
    } else if (canWarpHere) {
      ui.mapWarpDesc.textContent =
        `Warp coordinates locked onto ${dist.name}! Teleporting keeps all your Water Vials, scavenged pack items, and upgrades intact.`;
    } else {
      ui.mapWarpDesc.textContent =
        "Clear earlier districts first to capture Syndicate beacon frequencies for this sector of Ellay.";
    }
  }
  if (ui.btnMapTeleport) {
    if (!econ.teleporterUnlocked) {
      ui.btnMapTeleport.textContent = "🔒 COMPLETE LEVEL 1 TO UNLOCK";
      ui.btnMapTeleport.disabled = true;
    } else if (isCurrent) {
      ui.btnMapTeleport.textContent = "● ALREADY IN THIS DISTRICT";
      ui.btnMapTeleport.disabled = true;
    } else if (canWarpHere) {
      ui.btnMapTeleport.textContent = `⚡ TELEPORT TO ${dist.code}`;
      ui.btnMapTeleport.disabled = false;
    } else {
      ui.btnMapTeleport.textContent = "🔒 SECTOR NOT REACHED YET";
      ui.btnMapTeleport.disabled = true;
    }
  }
  if (ui.ellayMapCanvas) {
    drawEllayCityMap(
      ui.ellayMapCanvas,
      {
        currentLevelIndex: state.levelIndex,
        selectedLevelIndex: pipState.selectedDistrictIdx,
        completedLevels: econ.completedLevels || [],
        teleporterUnlocked: Boolean(econ.teleporterUnlocked),
        mapImg: assets.ellayMap
      },
      state.time
    );
  }
}

function renderPhoneRelicsTab() {
  if (!ui.phoneRelicsGrid || !ui.phoneRelicsBanner) return;
  const econ = state.econ || createEconomyState();
  const allRelics = getAllRelicDefs();
  // Ensure any relic currently in pack is also marked discovered!
  if (!Array.isArray(econ.discoveredRelics)) econ.discoveredRelics = [];
  for (const it of econ.items || []) {
    if (it.category === "relic" && !it.cd && !econ.discoveredRelics.includes(it.id)) {
      econ.discoveredRelics.push(it.id);
    }
  }
  if (econ.discoveredRelics.length >= allRelics.length && allRelics.length > 0) {
    econ.goldenCannonUnlocked = true;
    if (state.player) state.player.hasGoldenCannon = true;
  }
  const foundCount = econ.discoveredRelics.length;
  const totalCount = allRelics.length;
  const unlocked = Boolean(econ.goldenCannonUnlocked);
  ui.phoneRelicsBanner.classList.toggle("unlocked", unlocked);
  ui.phoneRelicsBanner.innerHTML = `
    <div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:900;color:${unlocked ? "#ffd166" : "#d580ff"}">
        ${unlocked ? "🌟 GRAND AWARD UNLOCKED — EQUIPPED!" : `🏆 ELLAY RELIC COLLECTION (${foundCount} / ${totalCount} FOUND)`}
      </div>
      <div style="font-size:12px;color:#e6f2ff;margin-top:3px">
        ${unlocked
          ? "<b>GOLDEN PHOENIX CANNON</b> active! Permanent <b>+2 Golden Plasma Firepower</b> & golden laser sight across all heroes!"
          : "Collect all 8 pre-war Ellay Relics from streets, safes & shops to unlock the legendary <b>🌟 GOLDEN PHOENIX CANNON (+2 PERMANENT DMG)</b>!"}
      </div>
    </div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:900;color:${unlocked ? "#ffd166" : "#5ceeff"};white-space:nowrap">
      ${foundCount} / ${totalCount}
    </div>
  `;
  ui.phoneRelicsGrid.innerHTML = allRelics.map((rel) => {
    const isFound = econ.discoveredRelics.includes(rel.id);
    const iconSrc = `assets/items/${rel.art}.png?v=52`;
    return `
      <div class="relic-trophy-card ${isFound ? "found" : "locked"}">
        <img src="${iconSrc}" alt="${rel.name}" />
        <div class="relic-trophy-name">${isFound ? rel.name : "??? UNDISCOVERED RELIC"}</div>
        <div class="relic-trophy-desc">${isFound ? rel.desc : "Scavenge streets, crack Syndicate Safes, or browse Bazaar stalls to discover!"}</div>
      </div>
    `;
  }).join("");
}

function renderPhoneStatsTab() {
  if (!ui.phoneStatCards) return;
  const econ = state.econ || createEconomyState();
  const p = state.player;
  const heroId = state.selectedHero || "cockatoo";
  const heroProf = HERO_ROSTER[heroId] || HERO_ROSTER.cockatoo;
  const totalPackItems = econ.items.reduce((s, i) => s + (i.qty || 1), 0);
  const packWeightNum = getPackWeight(econ);
  const packWeight = packWeightNum.toFixed(1);
  const weightPct = Math.min(100, Math.round((packWeightNum / 220) * 100));
  const clearedList = econ.completedLevels || [];
  const clearedCount = clearedList.length;
  const curDist = ELLAY_DISTRICTS[state.levelIndex] || ELLAY_DISTRICTS[0];

  const hpCur = p ? p.hp : 4;
  const hpMax = p ? p.maxHp : 4;
  const hpRatio = Math.max(0, Math.min(1, hpCur / Math.max(1, hpMax)));
  const filledSegs = Math.round(hpRatio * 16);
  const segHtml = Array.from({ length: 16 }, (_, i) => `<span class="${i < filledSegs ? "filled" : ""}"></span>`).join("");
  const statusText = hpRatio >= 0.75 ? "HEALTHY • FULLY HYDRATED" : hpRatio >= 0.4 ? "SCUFFED • CHECK RATIONS" : "CRITICAL • HEAL NOW!";
  const statusCol = hpRatio >= 0.75 ? "#4ce88a" : hpRatio >= 0.4 ? "#ffd166" : "#ff6b57";

  const sockets = [
    { active: (econ.bonusDamage || 0) >= 1, icon: "🔫", title: "Rifled Barrel I" },
    { active: (econ.bonusDamage || 0) >= 2, icon: "⚡", title: "Rifled Barrel II" },
    { active: (econ.bonusMaxHp || 0) >= 2, icon: "🛡", title: "Feather-Vest I" },
    { active: Boolean(econ.hasPurifier), icon: "💧", title: "Water Distiller" },
    { active: Boolean(econ.teleporterUnlocked), icon: "📡", title: "Warp-Beacon" },
    { active: clearedCount >= 5, icon: "★", title: "Ellay Liberator" }
  ];
  const socketsHtml = sockets
    .map((s) => `<span class="stat-socket${s.active ? " active" : ""}" title="${s.title}">${s.active ? s.icon : "🔒"}</span>`)
    .join("");

  const timelineHtml = ELLAY_DISTRICTS.map((d) => {
    const isCur = d.levelIndex === state.levelIndex;
    const isClr = clearedList.includes(d.levelIndex);
    const cls = isCur ? " current" : isClr ? " cleared" : "";
    return `<div class="stat-node${cls}"><span class="stat-node-dot"></span><span>${d.code}</span></div>`;
  }).join("");

  ui.phoneStatCards.innerHTML = `
    <div class="stat-hero-card">
      <div class="stat-card-eyebrow">ACTIVE FREEDOM FIGHTER //</div>
      <div class="stat-hero-name" style="color:${heroProf.accent}">${heroProf.name}</div>
      <div class="stat-portrait-box">
        <canvas id="stat-hero-portrait" width="256" height="208"></canvas>
      </div>
      <div class="stat-lvl-bar">
        <span>LEVEL ${CAMPAIGN_LEVELS[state.levelIndex].shown}</span>
        <span>${curDist.subtitle.toUpperCase()}</span>
      </div>
      <div class="stat-hp-seg-row">
        <span style="color:#ff6b6b">❤ HEALTH</span>
        <div class="stat-hp-segs">${segHtml}</div>
        <span style="color:#6df89e">${Math.round(hpRatio * 100)}%</span>
      </div>
      <div class="stat-kv-list">
        <div class="stat-kv-row"><span>🛡 ARMOR PLATING</span><strong>${hpCur} / ${hpMax}</strong></div>
        <div class="stat-kv-row"><span>🦺 WORN GEAR</span><strong style="color:${econ.equippedArmor ? (econ.equippedArmor.durability <= 2 ? "#ff6b57" : "#5ceeff") : "#7f9bb2"}">${econ.equippedArmor ? `${econ.equippedArmor.shortName} (${econ.equippedArmor.durability}/${econ.equippedArmor.maxDurability})` : "NONE EQUIPPED"}</strong></div>
        <div class="stat-kv-row"><span>🔷 ENERGY SHIELDS</span><strong>${p ? p.shieldCharges : 0} / 3</strong></div>
        <div class="stat-kv-row"><span>⚡ SUPER CHARGE</span><strong>${p ? Math.round((p.superCharge / (p.maxSuper || 100)) * 100) : 0}%</strong></div>
      </div>
      <div class="stat-status-bar">
        <span style="color:#8ab4d0">STATUS:</span>
        <span style="color:${statusCol}">${statusText}</span>
      </div>
    </div>

    <div class="stat-right-grid">
      <div class="stat-card">
        <div class="stat-card-eyebrow">ELLAY WATER RESERVE</div>
        <div class="stat-card-body">
          <div class="stat-card-icon"><img src="assets/items/water_vial.png?v=52" alt="Water Vial" /></div>
          <div class="stat-card-info">
            <div class="stat-card-big" style="color:#5ceeff">💧 ${econ.vials} VIALS</div>
            <div class="stat-card-note">Clean water is Ellay's most valuable trade currency.<br/>Distiller: <b style="color:${econ.hasPurifier ? "#4ce88a" : "#ffd166"}">${econ.hasPurifier ? "INSTALLED (+50%)" : "UPGRADE AVAILABLE"}</b></div>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-card-eyebrow">SOCRATES'S WARP-BEACON</div>
        <div class="stat-card-body">
          <div class="stat-card-icon"><img src="assets/items/purifier.png?v=52" alt="Warp Beacon" /></div>
          <div class="stat-card-info">
            <div class="stat-card-big" style="color:${econ.teleporterUnlocked ? "#4ce88a" : "#ff8c66"}">${econ.teleporterUnlocked ? "⚡ ONLINE" : "🔒 LOCKED"}</div>
            <div class="stat-card-note">${econ.teleporterUnlocked ? "Open the ELLAY MAP tab to warp directly to any cleared district!" : "Beat Level 1 (Downtown Ellay) to unlock Socrates's Pocket Warp-Beacon!"}</div>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-card-eyebrow">FIELD PACK & SALVAGE</div>
        <div class="stat-card-body">
          <div class="stat-card-icon"><img src="assets/items/scrap_crate.png?v=52" alt="Field Pack" /></div>
          <div class="stat-card-info">
            <div class="stat-card-big" style="color:#ffd166">${totalPackItems} / 50 ITEMS</div>
            <div class="stat-card-note">Carry Weight: <b>${packWeight} / 220 LB</b></div>
            <div class="stat-weight-bar"><div class="stat-weight-fill" style="width:${weightPct}%"></div></div>
            <div class="stat-card-note">40 unique wasteland treasures across Ellay!</div>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-card-eyebrow">INSTALLED MODS & PERKS</div>
        <div class="stat-card-body">
          <div class="stat-card-icon"><img src="assets/items/rifled_barrel.png?v=52" alt="Weapon Mods" /></div>
          <div class="stat-card-info">
            <div class="stat-card-big" style="color:#ff6b57">+${econ.bonusDamage || 0} DMG / +${econ.bonusMaxHp || 0} HP</div>
            <div class="stat-card-note">Permanent Rifled Barrel & Feather-Vest upgrades carry across every district!</div>
            <div class="stat-sockets-row">${socketsHtml}</div>
          </div>
        </div>
      </div>

      <div class="stat-card stat-campaign-card">
        <div class="stat-card-eyebrow">ELLAY CAMPAIGN PROGRESS</div>
        <div class="stat-campaign-row">
          <div>
            <div class="stat-card-big" style="color:#d580ff;font-size:18px">${clearedCount} / ${CAMPAIGN_LEVELS.length} DISTRICTS COMPLETED</div>
            <div class="stat-card-note">Current Zone: <b style="color:#ffffff">LEVEL ${CAMPAIGN_LEVELS[state.levelIndex].shown} (${curDist.name})</b></div>
          </div>
          <div class="stat-timeline">${timelineHtml}</div>
        </div>
      </div>
    </div>
  `;

  const statPortraitCanvas = document.getElementById("stat-hero-portrait");
  if (statPortraitCanvas) {
    drawStatHeroPortrait(statPortraitCanvas, assets, heroId, state.time, state.player ? state.player.wornArmor : null);
  }
}

function renderPipboy() {
  const foot = document.querySelector(".phone-foot-hint"), ps = gamepadState.isPlayStation; // what the buttons do on this page
  if (foot) { if (!foot.dataset.all) foot.dataset.all = foot.textContent; foot.textContent = pipState.tab === "map" ? `D-PAD: PICK A PLACE • ${ps ? "\u2715" : "A"}: GO THERE • ${ps ? "L1/R1" : "LB/RB"}: TABS • ${ps ? "\u25CB" : "B"}: EXIT` : foot.dataset.all; }
  if (!ui.pipList) return;
  const econ = state.econ || createEconomyState();
  const p = state.player;
  syncCapsHud();

  const tab = pipState.tab;
  const isTrade = tab === "trade" && pipState.canTrade;
  const isItemsTab = tab === "trade" || tab === "inv";

  if (ui.pipTitle) ui.pipTitle.textContent = pipState.title;

  if (ui.phoneNavTabs) {
    ui.phoneNavTabs.querySelectorAll(".phone-nav-btn").forEach((btn) => {
      const t = btn.dataset.tab;
      if (t === "trade") btn.classList.toggle("hidden", !pipState.canTrade);
      btn.classList.toggle("active", t === tab);
    });
  }

  if (ui.phoneSubbar) ui.phoneSubbar.classList.toggle("hidden", !isItemsTab);
  if (ui.phonePaneItems) {
    ui.phonePaneItems.classList.toggle("hidden", !isItemsTab);
    ui.phonePaneItems.classList.toggle("solo-inv", !isTrade);
  }
  if (ui.phoneColPlayer) ui.phoneColPlayer.classList.toggle("active-col", isItemsTab && pipState.selectedSource === "player");
  if (ui.phoneColMerchant) {
    ui.phoneColMerchant.classList.toggle("hidden", !isTrade);
    ui.phoneColMerchant.classList.toggle("active-col", isTrade && pipState.selectedSource === "merchant");
  }
  if (ui.phonePaneMap) ui.phonePaneMap.classList.toggle("hidden", tab !== "map");
  if (ui.phonePaneStat) ui.phonePaneStat.classList.toggle("hidden", tab !== "stat");
  if (ui.phonePaneRelics) ui.phonePaneRelics.classList.toggle("hidden", tab !== "relics");

  const wt = getPackWeight(econ).toFixed(1);
  const pins = getBobbyPinCount(econ);
  if (ui.phoneFootLeft) ui.phoneFootLeft.textContent = `⚖ WT ${wt} / 220 LB • 📌 ${pins} BOBBY PINS • 💧 ${econ.vials} VIALS`;
  if (ui.pipHeroStats && p) {
    const wornTxt = econ.equippedArmor && econ.equippedArmor.durability > 0
      ? ` • 🦺 ${econ.equippedArmor.shortName} (${econ.equippedArmor.durability}/${econ.equippedArmor.maxDurability})`
      : "";
    ui.pipHeroStats.textContent = `HEALTH: ${p.hp}/${p.maxHp}${wornTxt} • DMG: +${(econ.bonusDamage || 0) + (econ.goldenCannonUnlocked ? 2 : 0)} • SHIELDS: ${p.shieldCharges}`;
  }
  if (ui.phoneRadsGauge) drawPhoneRadsGauge(ui.phoneRadsGauge, state.time, econ.vials);

  if (tab === "map") {
    renderEllayMapPanel();
    return;
  }
  if (tab === "stat") {
    renderPhoneStatsTab();
    return;
  }
  if (tab === "relics") {
    renderPhoneRelicsTab();
    return;
  }

  // Category tabs & 1-click Sell All Salvage button
  const sellableCats = new Set(["junk", "tech", "relic"]);
  const salvageVal = econ.items
    .filter((i) => sellableCats.has(i.category) && !i.cd)
    .reduce((acc, i) => acc + i.sellValue * i.qty, 0);
  if (ui.pipSellJunk) {
    ui.pipSellJunk.classList.toggle("hidden", !isTrade);
    const mProfSell = getMerchantProfile(pipState.storeId);
    const mVialsSell = (econ.merchantVials && econ.merchantVials[mProfSell.id]) ?? mProfSell.startVials;
    ui.pipSellJunk.textContent = mVialsSell <= 0 && salvageVal > 0
      ? `MERCHANT OUT OF VIALS (0 💧)`
      : `⚡ SELL ALL SALVAGE (+${salvageVal} 💧)`;
    ui.pipSellJunk.disabled = salvageVal <= 0 || mVialsSell <= 0;
  }
  if (ui.pipCatTabs) {
    ui.pipCatTabs.querySelectorAll(".pip-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cat === pipState.cat);
    });
  }

  const filterFn = (it) => pipState.cat === "all" || it.category === pipState.cat;
  const playerItems = econ.items.filter(filterFn);
  const merchantStock = isTrade ? getMerchantStock(econ, pipState.storeId).filter(filterFn) : [];

  if (ui.phonePackCount) {
    const totalQty = econ.items.reduce((s, i) => s + (i.qty || 1), 0);
    ui.phonePackCount.textContent = `${totalQty} ITEMS • ${wt} LB`;
  }

  const mProf = getMerchantProfile(pipState.storeId);
  const mVials = (econ.merchantVials && econ.merchantVials[mProf.id]) ?? mProf.startVials;
  if (ui.phoneMerchantName) {
    ui.phoneMerchantName.textContent = `🏪 ${mProf.merchantName} • ${mProf.specialty}`;
    ui.phoneMerchantName.style.color = mProf.accent || "#ffd166";
  }
  if (ui.phoneMerchantVials) ui.phoneMerchantVials.textContent = `💧 ${mVials} VIALS`;

  // Ensure a valid item is selected across either left (player) or right (merchant) pane
  if (!isTrade && pipState.selectedSource === "merchant") {
    pipState.selectedSource = "player";
    pipState.selectedId = null;
  }
  // When the last one of something is sold or used, move on to the next item in the list, not back to the top (med packs are up there).
  const keepAt = (list) => list[pipState.selectedId == null ? 0 : Math.min(pipState.selIndex || 0, list.length - 1)];
  let selItem = null;
  if (pipState.selectedSource === "player") {
    selItem = playerItems.find((i) => i.id === pipState.selectedId) || null;
  } else if (isTrade) {
    selItem = merchantStock.find((i) => i.id === pipState.selectedId) || null;
  }
  if (!selItem) {
    if (pipState.selectedSource === "merchant" && isTrade && merchantStock.length > 0) {
      selItem = keepAt(merchantStock);
      pipState.selectedId = selItem.id;
    } else if (playerItems.length > 0) {
      pipState.selectedSource = "player";
      selItem = pipState.selectedSource0 === "player" ? keepAt(playerItems) : playerItems[0];
      pipState.selectedId = selItem.id;
      if (pipState.focusArea === "merchant" || pipState.focusArea === "actions") pipState.focusArea = "player";
    } else if (isTrade && merchantStock.length > 0) {
      pipState.selectedSource = "merchant";
      pipState.selectedId = merchantStock[0].id;
      selItem = merchantStock[0];
      if (pipState.focusArea === "player" || pipState.focusArea === "actions") pipState.focusArea = "merchant";
    } else {
      pipState.selectedId = null;
    }
  }
  pipState.selectedSource0 = pipState.selectedSource;
  if (selItem) pipState.selIndex = Math.max(0, (pipState.selectedSource === "merchant" ? merchantStock : playerItems).indexOf(selItem));
  pipState.selectedItemObj = selItem;

  // Render Left Column: YOUR PACK (2-column rich item cards on INV tab; sleek rows on TRADE tab!)
  if (playerItems.length === 0) {
    ui.pipList.innerHTML = `<div class="pip-empty">NO ITEMS IN THIS CATEGORY.<br/>Pick up glowing treasures on Ellay's streets, smash crates & defeat Syndicate thugs!</div>`;
  } else if (!isTrade) {
    ui.pipList.innerHTML = playerItems
      .map((it) => {
        const sel = pipState.selectedSource === "player" && it.id === pipState.selectedId ? " selected" : "";
        const qtyTag = it.qty > 1 ? ` (×${it.qty})` : "";
        const dotCol = RARITY_COLORS[it.rarity] || CATEGORY_COLORS[it.category] || "#5ceeff";
        const catCol = CATEGORY_COLORS[it.category] || "#5ceeff";
        const artKey = it.art || it.id;
        return `<button class="pip-inv-card${sel}" data-src="player" data-id="${it.id}" type="button">
          <span class="pip-inv-thumb" style="border-color:${dotCol}"><img src="assets/items/${artKey}.png?v=52" alt="" /></span>
          <span class="pip-inv-meta">
            <span class="pip-inv-name">${it.name}${qtyTag}</span>
            <span class="pip-inv-badge" style="color:${catCol}">${(it.category || "junk").toUpperCase()}</span>
            <span class="pip-inv-foot">
              <span>${(it.weight || 0.5).toFixed(1)} LB</span>
              <strong>💧 ${it.sellValue}</strong>
            </span>
          </span>
        </button>`;
      })
      .join("");
  } else {
    ui.pipList.innerHTML = playerItems
      .map((it) => {
        const sel = pipState.selectedSource === "player" && it.id === pipState.selectedId ? " selected" : "";
        const qtyTag = it.qty > 1 ? ` (×${it.qty})` : "";
        const dotCol = RARITY_COLORS[it.rarity] || CATEGORY_COLORS[it.category] || "#5ceeff";
        const artKey = it.art || it.id;
        return `<button class="pip-row${sel}" data-src="player" data-id="${it.id}" type="button">
          <span class="pip-row-left">
            <span class="pip-thumb-frame" style="border-color:${dotCol}"><img class="pip-thumb" src="assets/items/${artKey}.png?v=52" alt="" /></span>
            <span>${it.name}${qtyTag}</span>
          </span>
          <span class="pip-row-price">💧${it.sellValue}</span>
        </button>`;
      })
      .join("");
  }

  // Render Right Column: MERCHANT STOCK (with crisp real 34x34 painted item artwork thumbnails!)
  if (isTrade && ui.pipMerchantList) {
    if (merchantStock.length === 0) {
      ui.pipMerchantList.innerHTML = `<div class="pip-empty">${mProf.merchantName} DOESN'T CARRY ${pipState.cat.toUpperCase()}.<br/>SPECIALTY: <span style="color:${mProf.accent}">${mProf.specialty}</span></div>`;
    } else {
      ui.pipMerchantList.innerHTML = merchantStock
        .map((it) => {
          const sel = pipState.selectedSource === "merchant" && it.id === pipState.selectedId ? " selected" : "";
          const qtyTag = it.qty && it.qty > 1 ? ` (×${it.qty})` : "";
          const dotCol = RARITY_COLORS[it.rarity] || CATEGORY_COLORS[it.category] || "#ffd166";
          const artKey = it.art || it.origId || it.id;
          return `<button class="pip-row merchant-row${sel}" data-src="merchant" data-id="${it.id}" type="button">
            <span class="pip-row-left">
              <span class="pip-thumb-frame" style="border-color:${dotCol}"><img class="pip-thumb" src="assets/items/${artKey}.png?v=52" alt="" /></span>
              <span>${it.name}${qtyTag}</span>
            </span>
            <span class="pip-row-price" style="color:#ffd166">💧${it.price}</span>
          </button>`;
        })
        .join("");
    }
  }

  // Wire row/card selection clicks on both columns
  const wireRowClicks = (container) => {
    if (!container) return;
    container.querySelectorAll(".pip-row, .pip-inv-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        pipState.selectedSource = btn.dataset.src;
        pipState.selectedId = btn.dataset.id;
        pipState.toast = "";
        sound.playUiSelect();
        renderPipboy();
      });
    });
  };
  wireRowClicks(ui.pipList);
  wireRowClicks(ui.pipMerchantList);

  // Center Full-Color Item Inspector (holographic pedestal on INV, curved 360° holo-arrows on TRADE!)
  drawColorItemArt(ui.phoneItemCanvas, selItem, state.time, assets.items, !isTrade);

  if (!selItem) {
    ui.pipDetailName.textContent = "NO ITEM SELECTED";
    ui.pipDetailCat.textContent = `CATEGORY // ${pipState.cat.toUpperCase()}`;
    if (ui.pipDetailWeight) ui.pipDetailWeight.textContent = "-- LB";
    ui.pipDetailStat.textContent = "--";
    ui.pipDetailDesc.textContent = "Scavenge 40 random treasures along Ellay's streets & crates, then sell them to any merchant for Water Vials!";
    ui.pipDetailPrice.textContent = "💧 -- VIALS";
    ui.pipBtnPrimary.classList.add("hidden");
    if (ui.pipBtnSellStack) ui.pipBtnSellStack.classList.add("hidden");
    ui.pipBtnUse.classList.add("hidden");
  } else if (pipState.selectedSource === "merchant") {
    const bought = econ.purchases[selItem.id] || 0;
    const maxed = Boolean((selItem.maxPurchases && bought >= selItem.maxPurchases) || (selItem.effect === "perm_purifier" && econ.hasPurifier));
    const canAfford = econ.vials >= selItem.price && !maxed;
    ui.pipDetailName.textContent = selItem.name;
    ui.pipDetailCat.textContent = `MERCHANT STOCK // ${selItem.category.toUpperCase()} • ${(selItem.rarity || "common").toUpperCase()}`;
    if (ui.pipDetailWeight) ui.pipDetailWeight.textContent = `${(selItem.weight || 1.0).toFixed(1)} LB`;
    ui.pipDetailStat.textContent = maxed ? "MAX UPGRADE INSTALLED" : (selItem.stat || "TRADE ITEM");
    ui.pipDetailDesc.textContent = selItem.desc;
    ui.pipDetailPrice.textContent = `💧 ${selItem.price} VIALS`;

    ui.pipBtnPrimary.classList.remove("hidden");
    ui.pipBtnPrimary.classList.add("buy-mode");
    ui.pipBtnPrimary.textContent = maxed
      ? "SOLD OUT"
      : canAfford
        ? `💧 BUY (${selItem.price} VIALS)`
        : `NEED 💧${selItem.price}`;
    ui.pipBtnPrimary.disabled = !canAfford;
    if (ui.pipBtnSellStack) ui.pipBtnSellStack.classList.add("hidden");
    ui.pipBtnUse.classList.add("hidden");
  } else {
    ui.pipDetailName.textContent = `${selItem.name}${selItem.qty > 1 ? ` ×${selItem.qty}` : ""}`;
    ui.pipDetailCat.textContent = `YOUR PACK // ${selItem.category.toUpperCase()} • ${(selItem.rarity || "common").toUpperCase()}`;
    if (ui.pipDetailWeight) ui.pipDetailWeight.textContent = `${(selItem.weight || 0.5).toFixed(1)} LB`;
    ui.pipDetailStat.textContent = selItem.useLabel ? selItem.useLabel : "TRADE FOR WATER VIALS";
    ui.pipDetailDesc.textContent = selItem.desc;
    ui.pipDetailPrice.textContent = `💧 ${selItem.sellValue} VIALS EACH`;

    if (isTrade) {
      const canMerchantPay = mVials >= selItem.sellValue;
      ui.pipBtnPrimary.classList.remove("hidden", "buy-mode");
      ui.pipBtnPrimary.textContent = canMerchantPay
        ? `💧 SELL 1 (+${selItem.sellValue})`
        : "MERCHANT OUT OF VIALS";
      ui.pipBtnPrimary.disabled = !canMerchantPay;

      if (ui.pipBtnSellStack) {
        if (selItem.qty > 1 && mVials >= selItem.sellValue) {
          const sellableQty = Math.min(selItem.qty, Math.floor(mVials / selItem.sellValue));
          ui.pipBtnSellStack.classList.remove("hidden");
          ui.pipBtnSellStack.textContent = `SELL ×${sellableQty} (+${sellableQty * selItem.sellValue}💧)`;
        } else {
          ui.pipBtnSellStack.classList.add("hidden");
        }
      }
    } else {
      ui.pipBtnPrimary.classList.add("hidden");
      if (ui.pipBtnSellStack) ui.pipBtnSellStack.classList.add("hidden");
    }

    if (selItem.useType) {
      ui.pipBtnUse.classList.remove("hidden");
      ui.pipBtnUse.textContent = `[Y] ⚡ ${selItem.useLabel || "USE"}`;
      ui.pipBtnUse.disabled = false;
    } else {
      ui.pipBtnUse.classList.add("hidden");
    }
  }

  if (ui.pipToast) ui.pipToast.textContent = pipState.toast;
  syncPhoneActionFocus();
}

// === BUILDING INTERIORS (3/4 SHOPS + MULTI-FLOOR SIDE-SCROLLING GIANT INSECT HALLWAYS) ===
function startHallFadeTransition(onMidpoint) {
  state.hallTransition = { phase: "out", t: 0, dur: 0.22, onMidpoint };
  state.hallFade = 0.01;
}

function loadHallwayFloor(hallDoor, floorNum, spawnSide = "left") {
  // Globally unique cache key per level + building door + exact X + floor so safes NEVER share state across buildings!
  const cacheKey = `L${state.levelIndex}_${hallDoor.id}_x${Math.round(hallDoor.x || 0)}_f${floorNum}`;
  let entry = state.hallFloorsCache[cacheKey];
  if (!entry) {
    const floorLevel = createHallwayFloorData(hallDoor, floorNum, state.levelIndex);
    const floorEnemies = floorLevel.enemySpawns.map((s) => new Enemy(s));
    entry = { level: floorLevel, enemies: floorEnemies };
    state.hallFloorsCache[cacheKey] = entry;
  }
  state.level = entry.level;
  state.enemies = entry.enemies;
  state.miniBoss = null;
  state.boss = { active: false, dead: true, x: 99999, y: 0, w: 1, h: 1, cx: 99999, cy: 0 };
  state.projectiles = [];
  state.shockwaves = [];
  state.bombs = [];
  state.firePools = [];
  state.arenaLocked = false;
  state.miniBossLocked = false;
  if (ui.hordePill) ui.hordePill.classList.add("hidden");
  state.rescueAlly = null;

  const hallW = state.level.worldWidth || 1960;
  // Offset stairwell spawns cleanly outside the stairwell trigger so jumping over an insect never warps back!
  state.player.x = spawnSide === "right" ? hallW - 355 : 275;
  state.player.y = GROUND_Y - state.player.h;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.onLadder = false;
  state.player.activeLadder = null;
  state.player.crouching = false;
  state.player.facing = spawnSide === "right" ? -1 : 1;
  bringPlayer2Along();
  state.cameraX = Math.max(0, Math.min(hallW - 1280, state.player.footX - 420));
  const roxy = hallDoor.roxy ? (floorNum === 1 ? "LOBBY" : "THEATER") : null;
  if (ui.zoneName) ui.zoneName.textContent = roxy ? `THE ROXY // ${roxy} (INSECT NEST)` : `${hallDoor.name} // FLOOR ${floorNum} OF ${hallDoor.floors || 3} (INSECT NEST)`;
  sound.setBossMode(false);
  sound.setInteriorMode(false);
  syncMusicState();
  showBanner(
    roxy ? `THE ROXY: ${roxy}` : `${hallDoor.name}, FLOOR ${floorNum} OF ${hallDoor.floors || 3}`,
    roxy ? (floorNum === 1 ? "BUGS IN THE POPCORN! FIGHT YOUR WAY TO THE DOUBLE DOORS!" : "THE SHOW IS CRAWLING! CLEAR THE INSECTS & CRACK THE SAFE!") : floorNum >= (hallDoor.floors || 3)
      ? "TOP FLOOR! CLEAR THE GIANT INSECTS & PICK THE PENTHOUSE SAFE!"
      : "GIANT INSECT INFESTATION! FIGHT TO THE STAIRS ON THE RIGHT!",
    2.5
  );
}

const HUT_THUGS = [["riot", "catTrooper"], ["mole", "riot"], ["catTrooper", "mongrel"], ["greaseRat", "riot"], ["riotLynx", "ferret"], ["cricket", "toad"], ["catTrooper", "chainWolf"]];
// === ROOM RAIDS (js/raid.js): the plan first, then in through the door, the back wall or the roof ===
const raidApi = {
  state, fx, heroes: () => [state.player, state.player2, state.player3, state.player4].filter((h) => h && h.hp > 0 && !(h.coopReviveTimer > 0)),
  spawn: (s) => new Enemy(s), banner: (a, b, s) => showBanner(a, b, s), score: (n, x, y, t) => addScore(n, x, y, t),
  stars: (n, R) => {
    const water = [0, 15, 30, 50][n]; state.econ.vials += water; syncCapsHud(); state.player.hp = Math.min(state.player.maxHp, state.player.hp + 1); syncHpHud(); addScore(1000 * n, state.player.footX, state.player.y - 40, "BUILDING CLEAR!");
    sound.playShortFanfare(); showBanner(`+${water} WATER${R.hurt ? "" : ", NOT A SCRATCH"}${R.alarm ? "" : ", NO ALARM"}`, `${"★".repeat(n)}${"☆".repeat(3 - n)} BUILDING CLEAR`, 4.5);
  }
};
const burst = (g, hit, hero) => burstDoor(state.level, g, hit, hero, raidApi);
function planRaid(door) {
  const key = `L${state.levelIndex}_${door.id}_raid`; let entry = state.hallFloorsCache[key];
  if (!entry) { const level = buildRaid(door, state.levelIndex, (state.level.meta && state.level.meta.theme) || "city", [0, 0, 1, 2, 0, 0, 3][state.levelIndex] || 0); entry = state.hallFloorsCache[key] = { level, enemies: level.enemySpawns.map((s) => new Enemy(s)) }; entry.level.raid.foes = entry.enemies; }
  if (entry.level.raid.done) { showBanner("NOBODY LEFT IN THERE", "ALREADY CLEARED", 2); return; }
  plan.open(entry.level, (way) => {
    input.left = input.right = input.up = input.down = input.shoot = input.mouseShoot = false; resetTouchInputs();
    if (!way) return;
    startHallFadeTransition(() => {
      const st = state, p = st.player;
      st.streetSnapshot = { level: st.level, enemies: st.enemies, miniBoss: st.miniBoss, boss: st.boss, arenaLocked: st.arenaLocked, miniBossLocked: st.miniBossLocked, returnX: door.x + door.w * 0.5, zoneText: ui.zoneName ? ui.zoneName.textContent : "" };
      st.level = entry.level; st.enemies = entry.enemies; st.miniBoss = null; st.boss = { active: false, dead: true, x: 99999, y: 0, w: 1, h: 1, cx: 99999, cy: 0 };
      st.projectiles = []; st.shockwaves = []; st.bombs = []; st.firePools = []; st.arenaLocked = st.miniBossLocked = false; st.rescueAlly = null; if (ui.hordePill) ui.hordePill.classList.add("hidden");
      p.vx = p.vy = 0; p.onLadder = false; p.activeLadder = null; p.crouching = false; startAt(st.level, way, p); bringPlayer2Along();
      st.level.raid.hp = undefined; st.cameraX = Math.max(0, Math.min(st.level.worldWidth - 1280, p.footX - (way === "wall" ? 860 : 420)));
      if (ui.zoneName) ui.zoneName.textContent = `${door.name} // RAID`; sound.setBossMode(false); sound.setInteriorMode(false); syncMusicState();
      showBanner("FREE EVERY PRISONER", way === "door" ? "PUNCH THE DOOR IN!" : way === "wall" ? "STAND BACK..." : "DROP THROUGH THE GLASS", 2.6);
    });
  });
}

function enterHallwayBuilding(door) {
  state.doorWalk = null;
  if (door.raid) { planRaid(door); return; }
  if (!state.streetSnapshot) {
    state.streetSnapshot = {
      level: state.level,
      enemies: state.enemies,
      miniBoss: state.miniBoss,
      boss: state.boss,
      arenaLocked: state.arenaLocked,
      miniBossLocked: state.miniBossLocked,
      returnX: door.x + door.w * 0.5,
      zoneText: ui.zoneName ? ui.zoneName.textContent : ""
    };
  }
  startHallFadeTransition(() => {
    loadHallwayFloor(door, 1, "left");
  });
}

function changeHallwayFloor(door) {
  if (!state.level || !state.level.isHallway || !state.level.hallDoor) return;
  const hallDoor = state.level.hallDoor;
  const goingUp = Boolean(door.isStairsUp);
  sound.playDoorEnter();
  startHallFadeTransition(() => {
    loadHallwayFloor(hallDoor, door.targetFloor, goingUp ? "left" : "right");
  });
}

function putBackOnStreet() {
    FREED.indoors = false;
    const snap = state.streetSnapshot;
    state.streetSnapshot = null;
    state.level = snap.level;
    state.enemies = snap.enemies;
    state.miniBoss = snap.miniBoss;
    state.boss = snap.boss;
    state.arenaLocked = snap.arenaLocked;
    state.miniBossLocked = snap.miniBossLocked;
    state.projectiles = [];
    state.shockwaves = [];
    state.bombs = [];
    state.firePools = [];
    state.player.x = snap.returnX - state.player.w * 0.5;
    state.player.y = GROUND_Y - state.player.h;
    state.player.vx = 0;
    state.player.vy = 0;
    bringPlayer2Along();
    state.cameraX = Math.max(0, Math.min((state.level.worldWidth || WORLD_WIDTH) - 1280, state.player.footX - 420));
    if (ui.zoneName && snap.zoneText) ui.zoneName.textContent = snap.zoneText;
    syncMusicState();
}

function exitHallwayToStreet() {
  if (!state.streetSnapshot) return;
  FREED.indoors = false;
  sound.playDoorExit();
  startHallFadeTransition(() => {
    putBackOnStreet();
    const streetLabel = (state.level && state.level.meta && state.level.meta.shortTitle) ? state.level.meta.shortTitle.toUpperCase() : "SECTOR 07 STREET";
    showBanner("BACK ON THE BOULEVARD", streetLabel, 1.6);
  });
}

function finishEnterBuilding(door) {
  state.doorWalk = null;
  if (door && door.isHallExit) {
    exitHallwayToStreet();
    return;
  }
  if (door && (door.isStairsUp || door.isStairsDown)) {
    changeHallwayFloor(door);
    return;
  }
  if (door && door.isDungeon) {
    enterHallwayBuilding(door);
    return;
  }
  const session = createInteriorSession(door.id);
  if (!session) return;
  state.interior = session;
  state.returnDoorX = door.x + door.w * 0.5;
  sound.setInteriorMode(true);
  setMode("interior");
  showBanner("ENTERING BUILDING", door.name, 1.8);
}

function enterBuilding(door) {
  if (state.doorWalk || state.hallTransition) return;
  if (state.horde && state.horde.active) return;
  if (state.miniBossLocked || state.arenaLocked || state.levelCleared) return;
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  input.shoot = false;
  input.mouseLeft = false;
  input.mouseRight = false;
  input.mouseShoot = false;
  input.spaceJumpHeld = false;
  resetTouchInputs();
  if (door && (door.isHallExit || door.isStairsUp || door.isStairsDown)) {
    finishEnterBuilding(door);
    return;
  }
  sound.playDoorEnter();
  if (door && door.integratedBackdrop) {
    state.doorWalk = {
      door,
      t: 0,
      duration: 0.34,
      startX: state.player.footX,
      startY: state.player.footY
    };
    return;
  }
  finishEnterBuilding(door);
}

function exitBuilding() {
  state.doorWalk = null;
  if (!state.interior) return;
  const streetX = state.returnDoorX ?? state.interior.def.streetX;
  closeDialogue();
  state.interior = null;
  state.player.x = streetX - state.player.w * 0.5;
  state.player.y = GROUND_Y - state.player.h;
  state.player.vx = 0;
  state.player.vy = 0;
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  sound.setInteriorMode(false);
  sound.playDoorExit();
  triggerCampaignAutoSave("SHOP EXIT");
  setMode("playing");
}

// Shopkeepers with a recorded voice say hello when you walk up, so you hear them even if you go straight to trading.
function greetFromShopkeeper(ses) {
  const npc = ses.nearNpc;
  ses.greeted = ses.greeted || new Set();
  if (!npc || ses.activeNpc || ses.greeted.has(npc.id)) return;
  ses.greeted.add(npc.id);
  const data = npc.getDialogue(state.selectedHero, npc.giftGiven), hello = npcLineId(npc, state.selectedHero, 0);
  if (!voices.recorded(hello)) return;
  npc.greetClip = hello;
  npc.talkGestureTimer = 1.9;
  npc.sayingLine = hello;
  voices.speakLine(hello, data.lines[0], npc.id);
}

// The file name a shopkeeper's line is recorded under. A line he says the same way to everybody has one name;
// a line written for one hero has that hero on the end. "again" lines come after he has given you his gift.
function npcLineId(npc, hero, idx) {
  const now = npc.getDialogue(hero, npc.giftGiven);
  if (now.clips && now.clips[idx]) return now.clips[idx];
  const same = ["cockatoo", "petra", "socrates", "betto"].every((h) => npc.getDialogue(h, npc.giftGiven).lines[idx] === now.lines[idx]);
  return `npc_${npc.id}_${npc.giftGiven ? "again" : "hello"}_${idx + 1}${same ? "" : `_${hero}`}`;
}

function openDialogue(npc) {
  if (!state.interior || !npc) return;
  if (npc.id === "milo" || npc.id === "harry") { // they like you a little more every time you come by. One visit to the shop counts once.
    const ses = state.interior, seen = ses.met || (ses.met = {}), likes = `${npc.id}Likes`;
    if (npc.giftGiven && !seen[npc.id]) state.econ[likes] = (state.econ[likes] || 0) + 1;
    npc.likes = state.econ[likes] || 0; npc.gaveCd = Boolean(state.econ[`${npc.id}Cd`]); npc.fresh = !seen[npc.id]; if (npc.giftGiven) seen[npc.id] = true;
  }
  if (npc.nextChat) npc.nextChat();
  const data = npc.getDialogue(state.selectedHero, npc.giftGiven);
  state.interior.activeNpc = npc;
  state.interior.dialogueData = data;
  state.interior.dialogueIndex = 0;
  npc.talked = true;
  npc.talkGestureTimer = 1.9;
  npc.talkPhase = 0;
  const pitch = npc.id === "bartender" ? 0.78 : npc.id === "roxie" || npc.id === "echo" ? 1.24 : 1.0;
  sound.playTalkBlip(pitch);
  resetTouchInputs();
  renderDialogueUI();
  syncTouchControlsVisibility();
  syncMusicState();
}

function closeDialogue() {
  // he may finish his sentence while you walk away
  if (state.interior) state.interior.queued = 0;
  if (state.interior) {
    state.interior.activeNpc = null;
    state.interior.dialogueData = null;
    state.interior.dialogueIndex = 0;
  }
  if (ui.dialogueBox) ui.dialogueBox.classList.add("hidden");
  syncTouchControlsVisibility();
  syncMusicState();
}

function renderDialogueUI() {
  const ses = state.interior;
  if (!ses || !ses.activeNpc || !ses.dialogueData) {
    if (ui.dialogueBox) ui.dialogueBox.classList.add("hidden");
    return;
  }
  const npc = ses.activeNpc;
  const data = ses.dialogueData;
  const idx = ses.dialogueIndex;
  const isLast = idx >= data.lines.length - 1;

  ui.dlgName.textContent = npc.name;
  ui.dlgRole.textContent = npc.role;
  ui.dlgText.textContent = data.lines[idx];
  if (ui.dlgTradeBtn) {
    const npcProf = getMerchantProfile(resolveMerchantId(npc, ses.def.id));
    ui.dlgTradeBtn.textContent = `📱 TRADE: ${npcProf.merchantName} (${npcProf.shortTag})`;
  }
  if (ui.dlgPortraitWrap) {
    ui.dlgPortraitWrap.style.borderColor = npc.accent || "#ff9f2e";
  }

  // Speak NPC line via recorded clip or toggleable TTS!
  const lineId = npcLineId(npc, state.selectedHero, idx);
  // Already in the middle of saying it? Let them finish instead of starting over.
  if (!(idx === 0 && npc.greetClip === lineId && voices.isSpeakerTalking(npc.id))) voices.speakNpcLine(lineId, data.lines[idx], npc.id);
  npc.greetClip = null; npc.sayingLine = lineId;
  npc.readUntil = voices.audible(lineId) ? 0 : performance.now() + 500 + data.lines[idx].length * 52; // sound off: the mouth still shows who is speaking

  if (isLast && data.reward && (!npc.giftGiven || isCdGift(data.reward))) {
    ui.dlgRewardBtn.textContent = data.reward.label;
    ui.dlgRewardBtn.classList.remove("hidden");
    ui.dlgNextBtn.textContent = "CLOSE";
  } else {
    ui.dlgRewardBtn.classList.add("hidden");
    ui.dlgNextBtn.textContent = isLast ? "DONE (A / SPACE / E)" : "NEXT (A / SPACE / E)";
  }
  ui.dialogueBox.classList.remove("hidden");
}

function claimNpcReward() {
  const ses = state.interior;
  if (!ses || !ses.activeNpc || !ses.dialogueData || !ses.dialogueData.reward) return;
  const npc = ses.activeNpc;
  const rw = ses.dialogueData.reward;
  if (isCdGift(rw)) { // the big one
    const had = `${npc.id}Cd`, who = npc.name; if (state.econ[had]) return; state.econ[had] = npc.gaveCd = true; const cd = SCAVENGE_LOOT_TABLE.find((i) => i.id === rw.type), missing = ALBUMS.find((a) => !hasFoundCd(a.id));
    addLootItem(state.econ, cd, 1); if (missing) markCdFound(missing.id); sound.playVictory(); fx.shake(6, 0.3); closeDialogue();
    reveal.open({ prizes: [{ art: `assets/items/${cd.art}.png`, name: cd.name, desc: `${cd.desc}${missing ? ` It also unlocks ${missing.title} on every jukebox.` : ""}`, tag: `FROM ${who}`, color: "#ffd166", big: true }], done: () => {} });
    triggerCampaignAutoSave(`${who}'S CD`); return;
  }
  if (npc.giftGiven) return;
  npc.giftGiven = true;

  const p = state.player;
  if (rw.type === "heal_shield") {
    p.hp = p.maxHp;
    p.shieldCharges = Math.min(3, Math.max(2, p.shieldCharges + 2));
    syncHpHud();
    sound.playPowerup();
    showBanner("RAD-TONIC & SHIELD", "FULL 8/8 ARMOR + SHIELD ACTIVE!", 2.2);
  } else if (rw.type === "rapid") {
    p.rapidTimer = 22;
    sound.playPowerup();
    showBanner("OVERDRIVE COIL", "⚡ TRIPLE RAPID BLASTER READY!", 2.2);
  } else if (rw.type === "mega") {
    p.megaTimer = 22;
    p.shieldCharges = Math.min(3, p.shieldCharges + 1);
    sound.playPowerup();
    showBanner("SUPER POWER CORE", "🔥 2× DAMAGE + SPEED BOOST!", 2.2);
  }
  syncPowerupHud();
  closeDialogue();
}

function advanceDialogue(now = false) {
  const ses = state.interior;
  if (!ses || !ses.activeNpc || !ses.dialogueData) return;
  // Still talking? The button waits: he finishes his sentence first, then it goes on by itself.
  if (!now && voices.isSpeakerTalking(ses.activeNpc.id) && voices.audible(npcLineId(ses.activeNpc, state.selectedHero, ses.dialogueIndex))) {
    ses.queued = performance.now(); ui.dlgNextBtn.textContent = "ONE MOMENT..."; return;
  }
  ses.queued = 0;
  const isLast = ses.dialogueIndex >= ses.dialogueData.lines.length - 1;
  if (!isLast) {
    ses.dialogueIndex++;
    const npc = ses.activeNpc;
    npc.talkGestureTimer = 1.9;
    const pitch = npc.id === "bartender" ? 0.78 : npc.id === "roxie" || npc.id === "echo" ? 1.24 : 1.0;
    sound.playTalkBlip(pitch);
    renderDialogueUI();
  } else if (ses.dialogueData.reward && (!ses.activeNpc.giftGiven || isCdGift(ses.dialogueData.reward))) {
    claimNpcReward();
  } else {
    closeDialogue();
  }
}

const jukebox = new Jukebox(ui.lockpickOverlay.parentElement, () => { jukebox.hide(); if (state.mode === "jukebox") setMode(state.sky ? "playing" : "interior"); });
function openJukebox() {
  if (state.mode !== "interior" || !state.interior) return;
  sound.unlock();
  voices.stopSpeech();
  setMode("jukebox");
  jukebox.show();
}

const isCdGift = (rw) => Boolean(rw) && (rw.type === "milos_cd" || rw.type === "harrys_cd");
// Mile Zero CDs are rare. A roll that hits hands out one you have never found first.
function rollMileZeroCd(chance) {
  if (Math.random() >= chance) return null;
  const cds = SCAVENGE_LOOT_TABLE.filter((i) => i.cd && !i.gift), fresh = cds.filter((i) => !hasFoundCd(i.id)), pool = fresh.length ? fresh : cds;
  return pool[Math.floor(Math.random() * pool.length)];
}
const cdPickup = (x, y, def) => ({ x, y, kind: "loot", itemDef: def, bonusVials: 25, lootColor: "#ffd166" });
function celebrateCd(def) {
  if (!def || !def.cd) return;
  const isNew = markCdFound(def.id), album = ALBUMS.find((a) => a.id === def.id);
  sound.playVictory();
  fx.shake(8, 0.3);
  showBanner("💿 MILE ZERO CD FOUND!", `${album.title}: ${isNew ? "FULL ALBUM UNLOCKED ON EVERY JUKEBOX" : "WORTH A FORTUNE"}`, 4);
}

function interactInterior() {
  const ses = state.interior;
  if (!ses) return;
  if (!ses.activeNpc && ses.nearJukebox) { openJukebox(); return; }
  if (ses.activeNpc) {
    advanceDialogue();
  } else if (ses.nearNpc) {
    openDialogue(ses.nearNpc);
  } else if (ses.nearExit) {
    exitBuilding();
  }
}

// === INPUT HANDLING ===
window.addEventListener("blur", () => {
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  input.shoot = false;
  input.lockAim = false;
  input.aimUp = false;
  input.dashHeld = false;
  input.mouseLeft = false;
  input.mouseRight = false;
  input.mouseShoot = false;
  input.spaceJumpHeld = false;
  input.mouseMid = false;
  resetTouchInputs();
  safeGame.resetInputs();
});

window.addEventListener("keydown", (e) => {
  if (state.mode === "devnote") return; // typing a bug note
  if (e.metaKey || e.ctrlKey) return; // browser shortcuts (refresh, copy, new tab) are not game moves
  noteDevice("keyboard");
  if (onTop()) { e.preventDefault(); if (!e.repeat) { if (onTop().key) onTop().key(e.code); else onTop().press(); } return; }
  if (e.code === "Enter" || e.code === "NumpadEnter") e.preventDefault(); // never press a leftover focused button as well
  if (DEV.on && !e.repeat && !e.metaKey && !e.ctrlKey) {
    if (e.code === "KeyL" && state.mode !== "title") { e.preventDefault(); devTools.openNote(); return; }
    if (e.code === "KeyO" && state.mode === "playing") { devSkipAhead(); return; }
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) {
    e.preventDefault();
  }
  if ((e.code === "AltLeft" || e.code === "AltRight") && state.mode === "playing") {
    e.preventDefault();
  }

  if (state.mode === "jukebox") { e.preventDefault(); if (!e.repeat) jukebox.key(e.code); return; }
  // Handle Lockpick keys BEFORE global Escape/Tab/I so ESC always exits lockpicking cleanly!
  if (state.mode === "lockpick") {
    if (safeGame === lockpick || !e.repeat) safeGame.handleKeyDown(e.code);
    return;
  }

  if (e.code === "KeyN" && !e.metaKey) {
    sound.unlock();
    sound.toggleMusicMute();
    syncMusicUI();
    syncSettingsUI();
    return;
  }
  if (e.code === "KeyM" && !e.metaKey) {
    if (state.mode === "pipboy" && pipState.tab === "map") {
      closePipboy();
      return;
    }
    if (state.mode === "playing" || state.mode === "interior" || state.mode === "pipboy") {
      const canTrade = state.mode === "interior" || (state.mode === "pipboy" && pipState.canTrade);
      openPipboy(canTrade, "FEATHER-PHONE // CITY OF ELLAY MAP", "map");
      return;
    }
  }
  if (e.code === "KeyV" && !e.metaKey) {
    voices.toggleTts();
    syncVoiceUI();
    syncSettingsUI();
    return;
  }

  if (state.mode === "title") {
    const heroOrder = ["cockatoo", "petra", "socrates", "betto"];
    const actBtns = getTitleActionButtons();
    if (e.code === "Digit1") {
      selectHero("cockatoo");
    } else if (e.code === "Digit2") {
      selectHero("petra");
    } else if (e.code === "Digit3") {
      selectHero("socrates");
    } else if (e.code === "Digit4") {
      selectHero("betto");
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      titleUpDown(-1);
      syncTitleGamepadFocus();
      sound.playUiSelect();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      titleUpDown(1);
      syncTitleGamepadFocus();
      sound.playUiSelect();
    } else if (e.code === "ArrowLeft" || e.code === "KeyA" || e.code === "ArrowRight" || e.code === "KeyD") {
      const dir = (e.code === "ArrowRight" || e.code === "KeyD") ? 1 : -1;
      if (gamepadState.titleRow === 0) {
        const idx = heroOrder.indexOf(state.selectedHero);
        selectHero(nextOpen(heroOrder, idx, dir));
      } else if (gamepadState.titleRow === 1) {
        stepLevelPick(dir);
      } else if (actBtns.length > 0) {
        gamepadState.titleBtnIdx = (gamepadState.titleBtnIdx + dir + actBtns.length) % actBtns.length;
        sound.playUiSelect();
      }
      syncTitleGamepadFocus();
    } else if (!e.repeat && (e.code === "Enter" || e.code === "Space")) {
      if (gamepadState.titleRow === 2 && actBtns[gamepadState.titleBtnIdx]) {
        actBtns[gamepadState.titleBtnIdx].click();
      } else {
        startGame(false);
      }
    }
    return;
  }

  // The general Escape handler further down used to swallow this, so SKIP never worked from the keyboard.
  if (state.mode === "story" && !e.repeat && (e.code === "Escape" || e.code === "KeyB")) {
    finishStoryCutscene();
    return;
  }

  if (state.mode === "levelcomplete" || state.mode === "levelcard") {
    if (e.repeat) return;
    if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") cuts.press("go");
    else if (e.code === "KeyY") cuts.press("briefing");
    else if (e.code === "KeyX") cuts.press("replay");
    else if (e.code === "KeyB" || e.code === "Escape") cuts.press("title");
    return;
  }

  if (state.mode === "settings") {
    const btns = getSettingsButtons();
    if (e.code === "Escape") {
      closeSettings();
      return;
    }
    if (btns.length > 0) {
      const slide = e.code === "ArrowRight" || e.code === "KeyD" ? 1 : e.code === "ArrowLeft" || e.code === "KeyA" ? -1 : 0;
      if (slide && nudgeSettingsSlider(slide)) return;
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "ArrowLeft" || e.code === "KeyA") {
        settingsFocusIdx = (settingsFocusIdx - 1 + btns.length) % btns.length;
        syncSettingsFocus();
        sound.playUiSelect();
      } else if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "ArrowRight" || e.code === "KeyD") {
        settingsFocusIdx = (settingsFocusIdx + 1) % btns.length;
        syncSettingsFocus();
        sound.playUiSelect();
      } else if (!e.repeat && (e.code === "Enter" || e.code === "Space")) {
        btns[settingsFocusIdx]?.click();
      }
    }
    return;
  }

  if (state.mode === "paused") {
    const btns = getPauseButtons();
    if (e.code === "KeyP" || e.code === "Escape") {
      setMode(pauseReturnMode || "playing");
      return;
    }
    if (btns.length > 0) {
      if (e.code === "ArrowLeft" || e.code === "KeyA" || e.code === "ArrowUp" || e.code === "KeyW") {
        pauseFocusIdx = (pauseFocusIdx - 1 + btns.length) % btns.length;
        syncPauseFocus();
        sound.playUiSelect();
      } else if (e.code === "ArrowRight" || e.code === "KeyD" || e.code === "ArrowDown" || e.code === "KeyS") {
        pauseFocusIdx = (pauseFocusIdx + 1) % btns.length;
        syncPauseFocus();
        sound.playUiSelect();
      } else if (!e.repeat && (e.code === "Enter" || e.code === "Space")) {
        btns[pauseFocusIdx]?.click();
      }
    }
    return;
  }

  if (e.code === "KeyI" && !e.metaKey) {
    if (state.mode === "pipboy") {
      closePipboy();
      return;
    }
    if (state.mode === "playing") {
      openPipboy(false, "FEATHER-PHONE // SCAVENGE PACK", "inv");
      return;
    }
    if ((state.mode === "interior" || (state.mode === "pipboy" && pipState.returnMode === "interior")) && state.interior) {
      openPipboy(true, null, "trade");
      return;
    }
  }

  if (e.code === "KeyP" || e.code === "Escape") {
    if (state.mode === "pipboy") {
      closePipboy();
      return;
    }
    if (state.mode === "interior") {
      if (state.interior && state.interior.activeNpc) closeDialogue();
      else if (e.code === "KeyP") {
        pauseReturnMode = "interior";
        setMode("paused");
      } else {
        exitBuilding();
      }
      return;
    }
    if (state.mode === "playing") {
      pauseReturnMode = "playing";
      setMode("paused");
    } else if (state.mode === "paused") {
      setMode(pauseReturnMode || "playing");
    }
    return;
  }

  if (state.mode === "pipboy") {
    const tabOrder = pipState.canTrade ? ["stat", "inv", "trade", "relics", "map"] : ["stat", "inv", "relics", "map"];
    if (e.code === "ArrowDown" || e.code === "KeyS") movePhoneSelectionY(1);
    else if (e.code === "ArrowUp" || e.code === "KeyW") movePhoneSelectionY(-1);
    else if (e.code === "ArrowRight" || e.code === "KeyD") movePhoneSelectionX(1);
    else if (e.code === "ArrowLeft" || e.code === "KeyA") movePhoneSelectionX(-1);
    else if (!e.repeat && (e.code === "BracketLeft" || e.code === "KeyQ")) {
      const idx = Math.max(0, tabOrder.indexOf(pipState.tab));
      switchPhoneTab(tabOrder[(idx - 1 + tabOrder.length) % tabOrder.length]);
    } else if (!e.repeat && (e.code === "BracketRight" || e.code === "KeyE")) {
      const idx = Math.max(0, tabOrder.indexOf(pipState.tab));
      switchPhoneTab(tabOrder[(idx + 1) % tabOrder.length]);
    } else if (!e.repeat && e.code === "KeyY") {
      if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) ui.pipBtnUse.click();
    } else if (!e.repeat && e.code === "KeyX") {
      if (pipState.tab === "trade" && ui.pipSellJunk && !ui.pipSellJunk.disabled) ui.pipSellJunk.click();
      else if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) ui.pipBtnUse.click();
    } else if (!e.repeat && (e.code === "Enter" || e.code === "Space")) {
      if (pipState.tab === "map" && ui.btnMapTeleport && !ui.btnMapTeleport.disabled) {
        ui.btnMapTeleport.click();
      } else if (pipState.focusArea === "actions") {
        const btns = getPhoneActionButtons();
        const btnEl = btns[Math.max(0, Math.min(btns.length - 1, pipState.actionBtnIdx))];
        if (btnEl && !btnEl.disabled) btnEl.click();
      } else if (ui.pipBtnPrimary && !ui.pipBtnPrimary.classList.contains("hidden") && !ui.pipBtnPrimary.disabled) {
        ui.pipBtnPrimary.click();
      } else if (ui.pipBtnUse && !ui.pipBtnUse.classList.contains("hidden") && !ui.pipBtnUse.disabled) {
        ui.pipBtnUse.click();
      }
    }
    return;
  }

  if (state.mode === "interior") {
    if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = true;
    if (e.code === "KeyD" || e.code === "ArrowRight") input.right = true;
    if (e.code === "KeyW" || e.code === "ArrowUp") input.up = true;
    if (e.code === "KeyS" || e.code === "ArrowDown") input.down = true;
    if (!e.repeat && (e.code === "KeyT" || e.code === "KeyB") && state.interior) {
      openPipboy(true, null, "trade");
      return;
    }
    if (!e.repeat && e.code === "Space" && state.interior && !state.interior.activeNpc) { interiorJump(state.interior); return; }
    if (!e.repeat && (e.code === "KeyE" || e.code === "Space" || e.code === "Enter")) {
      interactInterior();
    }
    return;
  }

  if (state.mode === "story") {
    if (!e.repeat && (e.code === "Space" || e.code === "Enter" || e.code === "KeyE")) {
      advanceStoryBeat();
    } else if (e.code === "Escape") {
      finishStoryCutscene();
    }
    return;
  }

  if (state.mode === "scores") {
    if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
      setMode("title");
    }
    return;
  }

  if (state.mode === "gameover" || state.mode === "victory") {
    const btns = state.mode === "gameover" ? getGameOverButtons() : getVictoryButtons();
    if (e.repeat) return; // still holding RUN from the fight: RETRY stays picked
    if (e.code === "ArrowLeft" || e.code === "KeyA" || e.code === "ArrowUp" || e.code === "KeyW") {
      endOverlayFocusIdx = (endOverlayFocusIdx - 1 + btns.length) % Math.max(1, btns.length);
      syncEndOverlayFocus();
      sound.playUiSelect();
    } else if (e.code === "ArrowRight" || e.code === "KeyD" || e.code === "ArrowDown" || e.code === "KeyS") {
      endOverlayFocusIdx = (endOverlayFocusIdx + 1) % Math.max(1, btns.length);
      syncEndOverlayFocus();
      sound.playUiSelect();
    } else if (!e.repeat && !justArrived() && (e.code === "Enter" || e.code === "Space")) {
      if (btns[endOverlayFocusIdx]) btns[endOverlayFocusIdx].click();
      else if (state.mode === "victory" && state.levelIndex < CAMPAIGN_LEVELS.length - 1) {
        selectLevel(state.levelIndex + 1);
        startGame(false);
      } else {
        startGame(state.mode === "gameover");
      }
    }
    return;
  }

  if (state.mode !== "playing") return;

  if (!e.repeat && state.sky && state.sky.press && ((state.sky.home0 && ["KeyF", "KeyX"].includes(e.code)) || ((state.sky.home0 || state.sky.prompt) && ["KeyE", "KeyY", "Enter"].includes(e.code)))) { state.sky.press(); return; }
  if (!e.repeat && (e.code === "KeyY" || e.code === "KeyE") && state.nearSafe) {
    openSafeLockpick(state.nearSafe);
    return;
  }
  if (!e.repeat && (e.code === "KeyY" || e.code === "KeyE") && state.nearDoor) {
    enterBuilding(state.nearDoor);
    return;
  }

  if (e.code === "KeyA" || e.code === "ArrowLeft") {
    input.left = true;
  }
  if (e.code === "KeyD" || e.code === "ArrowRight") {
    input.right = true;
  }
  if (e.code === "KeyW" || e.code === "ArrowUp") {
    input.up = true;
  }
  if (e.code === "KeyS" || e.code === "ArrowDown") {
    input.down = true;
  }
  if (e.code === "AltLeft" || e.code === "AltRight") {
    input.lockAim = true;
  }

  // Standard PC & Mac Controls: SPACEBAR = JUMP ×2 (Hold for Socrates Peg-Leg Rocket Flight!)
  if (e.code === "Space") {
    input.spaceJumpHeld = true;
    if (!e.repeat) {
      sound.unlock();
      state.player.queueJump();
    }
    return;
  }

  // Backup keyboard-only shoot key (Left Mouse Click is primary PC/Mac Shoot!)
  if (e.code === "KeyF") {
    input.shoot = true;
    sound.unlock();
    state.player.tryShoot(state.projectiles, fx);
    return;
  }

  if (!e.repeat) {
    if (e.code === "KeyW" || e.code === "ArrowUp") {
      // Pressing W / Up while standing directly at a Hallway Stairwell climbs/descends floors immediately!
      if (state.nearDoor && (state.nearDoor.isStairsUp || state.nearDoor.isStairsDown)) {
        enterBuilding(state.nearDoor);
        return;
      }
      // ArrowUp still jumps if playing two-handed arrow-keys without mouse; W is pure WASD Climb / Up!
      if (e.code === "ArrowUp") {
        const onOrNearLadder =
          state.player.onLadder ||
          (state.level &&
            state.level.ladders &&
            state.level.ladders.some(
              (l) =>
                Math.abs(state.player.footX - (l.x + l.w * 0.5)) <= 30 &&
                state.player.footY > l.topY + 6 &&
                state.player.footY <= l.bottomY + 14
            ));
        if (!onOrNearLadder) {
          state.player.queueJump();
        }
      }
    }
    if (e.code === "KeyJ" || e.code === "KeyZ" || e.code === "KeyX" || e.code === "Enter") {
      sound.unlock();
      state.player.tryPunch(fx, state.projectiles);
    }
    // Dedicated 360° "GET BACK!" Repulsor Shockwave Blast on [C]!
    if (e.code === "KeyC") {
      sound.unlock();
      triggerRepulsorBlast(true);
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
      input.dashHeld = true;
      // When surrounded/crowded by enemies, pressing Shift automatically unleashes the 360° Repulsor Blast too!
      if (hasEnemyCrowdingPlayer(185)) {
        triggerRepulsorBlast(false);
      }
      state.player.tryDash(fx);
    }
    if (e.code === "KeyG") {
      sound.unlock();
      throwActiveBomb();
    }
    if (e.code === "KeyQ") {
      sound.unlock();
      cycleBombType(1);
    }
    if (e.code === "KeyR" || e.code === "KeyU") {
      sound.unlock();
      triggerSuperMove();
    }
    if (e.code === "Tab") {
      sound.unlock();
      cycleTagTeamHero();
    }
  }
});

window.addEventListener("keyup", (e) => {
 // Let go of a key during a puzzle and it still counts as let go. Macs also skip key releases while Command is down.
  if (state.mode === "lockpick") safeGame.handleKeyUp(e.code);
  if (e.code === "MetaLeft" || e.code === "MetaRight") { for (const k of ["left", "right", "up", "down", "shoot", "lockAim", "dashHeld", "spaceJumpHeld"]) input[k] = false; return; }
  if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = false;
  if (e.code === "KeyD" || e.code === "ArrowRight") input.right = false;
  if (e.code === "KeyW" || e.code === "ArrowUp") {
    input.up = false;
    if (e.code === "ArrowUp" && state.mode === "playing") state.player.releaseJump();
  }
  if (e.code === "Space") {
    input.spaceJumpHeld = false;
    if (state.mode === "playing") state.player.releaseJump();
  }
  if (e.code === "KeyS" || e.code === "ArrowDown") input.down = false;
  if (e.code === "KeyQ") input.aimUp = false;
  if (e.code === "AltLeft" || e.code === "AltRight") input.lockAim = false;
  if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
    input.dashHeld = false;
  }
  if (e.code === "KeyF") {
    input.shoot = false;
  }
});

// === 3-BUTTON MOUSE CONTROLS ===
// Street: Left Mouse = Move Left | Right Mouse = Move Right | Middle Mouse (tap x2!) = Jump & Double Jump | Space = Shoot!
// Inside Buildings (3/4): Click floor to walk, Click NPC to talk, Click EXIT to leave!
function isUiButton(target) {
  return Boolean(
    target &&
      target.closest &&
      target.closest("button, .overlay-card, .dialogue-box, .touch-controls, .touch-stick-zone, .mobile-rotate-tip, #hud, #boss-hud, #controls-strip, #powerup-hud")
  );
}

function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX !== undefined ? e.clientX : 0;
  const cy = e.clientY !== undefined ? e.clientY : 0;
  const sx = ((cx - rect.left) / rect.width) * 1280;
  const sy = ((cy - rect.top) / rect.height) * 720;

  const zoom = getActiveCameraZoom();
  if (zoom > 1.01) {
    if (state.mode === "playing" && state.player) {
      const zt = computeCameraZoomTransform(zoom, state.player.footX - state.cameraX, 1280, 720, state.player.footY - 96);
      return { x: (sx - zt.tx) / zt.zoom, y: (sy - zt.ty) / zt.zoom };
    }
    if (state.mode === "interior" && state.interior) {
      const iz = Math.min(1.42, 1 + (zoom - 1) * 0.46);
      const fx = state.interior.px ?? 640;
      const fy = state.interior.py ?? 468;
      const tx = Math.min(0, Math.max(1280 - 1280 * iz, 640 - fx * iz));
      const ty = Math.min(0, Math.max(720 - 720 * iz, 396 - fy * iz));
      return { x: (sx - tx) / iz, y: (sy - ty) / iz };
    }
  }
  return { x: sx, y: sy };
}

function handleInteriorTapAt(pt) {
  const ses = state.interior;
  if (!ses) return;
  if (ses.activeNpc) {
    advanceDialogue();
    return;
  }
  const jb = ses.def.jukebox;
  if (jb && Math.abs(pt.x - jb.x) <= jb.w * 0.5 + 8 && pt.y >= jb.y - jb.h * 0.5 - 40 && pt.y <= jb.y + jb.h * 0.5) {
    if (ses.nearJukebox) openJukebox(); else { ses.targetX = jb.standX; ses.targetY = jb.standY; }
    return;
  }
  // Tapped directly on a floating "TAP TALK" or "TAP TRADE" pill above an NPC? Trigger immediately!
  for (const npc of ses.npcs) {
    if (npc._tradeRect && pt.x >= npc._tradeRect.x && pt.x <= npc._tradeRect.x + npc._tradeRect.w && pt.y >= npc._tradeRect.y && pt.y <= npc._tradeRect.y + npc._tradeRect.h) {
      sound.unlock();
      openPipboy(true, npc, "trade");
      return;
    }
    if (npc._talkRect && pt.x >= npc._talkRect.x && pt.x <= npc._talkRect.x + npc._talkRect.w && pt.y >= npc._talkRect.y && pt.y <= npc._talkRect.y + npc._talkRect.h) {
      sound.unlock();
      openDialogue(npc);
      return;
    }
  }
  // Tapped directly on an NPC? Walk over / talk!
  for (const npc of ses.npcs) {
    const hitW = 58;
    const hitTop = npc.y - 150;
    const hitBot = npc.y + 32;
    if (Math.abs(pt.x - npc.x) <= hitW && pt.y >= hitTop && pt.y <= hitBot) {
      const ix = npc.interactX ?? npc.x;
      const iy = npc.interactY ?? npc.y;
      const behindOk = npc.requireBehindY === undefined || ses.py <= npc.requireBehindY;
      if (behindOk && Math.hypot(ses.px - ix, ses.py - iy) <= npc.interactRadius + 40) {
        openDialogue(npc);
      } else if (!behindOk) {
        ses.targetX = ses.px < 640 ? 318 : 958;
        ses.targetY = 524;
      } else {
        ses.targetX = ix;
        ses.targetY = iy;
      }
      return;
    }
  }
  // Tapped on the glowing Exit mat?
  const ex = ses.def.exitZone;
  if (pt.x >= ex.x - 16 && pt.x <= ex.x + ex.w + 16 && pt.y >= ex.y - 16 && pt.y <= ex.y + ex.h + 16) {
    if (ses.nearExit) exitBuilding();
    else {
      ses.targetX = ex.x + ex.w * 0.5;
      ses.targetY = ex.y + 18;
    }
    return;
  }
  // Otherwise tap-to-walk smoothly inside the 3/4 room!
  ses.targetX = pt.x;
  ses.targetY = pt.y;
}

window.addEventListener("contextmenu", (e) => {
  if (state.mode === "playing" || state.mode === "interior" || e.target === canvas) e.preventDefault();
});

window.addEventListener("auxclick", (e) => {
  if (e.button === 1 && (state.mode === "playing" || state.mode === "interior")) e.preventDefault();
});

window.addEventListener("mousemove", (e) => {
  if (Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 3) { noteDevice("keyboard"); lastMouseMove = performance.now(); } // a real push of the mouse, not a bumped desk
  if (isControllerAttached()) {
    input.mouseAimActive = false;
    return;
  }
  if (performance.now() - lastTouchEventTime < 750 || touchUiEnabled) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  input.mouseScreenX = ((e.clientX - rect.left) / rect.width) * 1280;
  input.mouseScreenY = ((e.clientY - rect.top) / rect.height) * 720;
  const pt = getCanvasPoint(e);
  input.mouseWorldX = pt.x + (state.cameraX || 0);
  input.mouseWorldY = pt.y;
  if (state.mode === "playing") {
    input.mouseAimActive = true;
  }
});

window.addEventListener("mousedown", (e) => {
  // Ignore synthetic mouse events fired right after touch taps on Android/iOS!
  if (performance.now() - lastTouchEventTime < 750) return;
  noteDevice("keyboard"); lastMouseMove = performance.now();
  if (isUiButton(e.target)) return;
  if (e.button === 1 || e.button === 2) e.preventDefault();

  if (state.mode === "interior" && state.interior) {
    sound.unlock();
    handleInteriorTapAt(getCanvasPoint(e));
    return;
  }

  if (state.mode !== "playing") return;
  sound.unlock();

  // Clicking directly on a nearby locked Syndicate Safe or Building Doorway opens/enters it cleanly!
  if (e.button === 0 && state.level && state.player) {
    const pt = getCanvasPoint(e);
    if (state.level.safes) {
      for (const sf of state.level.safes) {
        if (sf.cracked) continue;
        const sx = sf.x - state.cameraX;
        const closeEnough = Math.hypot((sf.x + sf.w * 0.5) - state.player.footX, (sf.y + sf.h) - state.player.footY) <= 190;
        if (closeEnough && pt.x >= sx - 46 && pt.x <= sx + sf.w + 46 && pt.y >= sf.y - 54 && pt.y <= sf.y + sf.h + 26) {
          openSafeLockpick(sf);
          return;
        }
      }
    }
    if (state.nearDoor && !hasEnemyCrowdingPlayer(560)) { // in a fight, a click is a shot, not a trip to the shops
      const d = state.nearDoor;
      const screenX = d.x - state.cameraX;
      const topY = (d.doorTopY || (d.y - d.h)) - 72;
      if (pt.x >= screenX - 72 && pt.x <= screenX + d.w + 72 && pt.y >= topY && pt.y <= d.y + 18) {
        enterBuilding(d);
        return;
      }
    }
  }

  // Update mouse aim point immediately on click (PC/Mac Keyboard+Mouse Mode)!
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    input.mouseScreenX = ((e.clientX - rect.left) / rect.width) * 1280;
    input.mouseScreenY = ((e.clientY - rect.top) / rect.height) * 720;
    const pt = getCanvasPoint(e);
    input.mouseWorldX = pt.x + (state.cameraX || 0);
    input.mouseWorldY = pt.y;
    input.mouseAimActive = true;
  }

  if (e.button === 0) {
    // Standard PC/Mac Left Click: Shoot Primary Weapon toward Mouse Cursor (Hold for continuous fire)!
    input.mouseShoot = true;
    state.player.tryShoot(state.projectiles, fx);
  } else if (e.button === 2) {
    // Standard PC/Mac Right Click: Throw Active Tactical Bomb toward Mouse Cursor!
    input.mouseRight = true;
    throwActiveBomb();
  } else if (e.button === 1) {
    // Middle Click: 360° "GET BACK!" Repulsor Shockwave Blast!
    input.mouseMid = true;
    triggerRepulsorBlast(true);
  }
});

window.addEventListener("mouseup", (e) => {
  if (performance.now() - lastTouchEventTime < 750) return;
  if (e.button === 0) {
    input.mouseLeft = false;
    input.mouseShoot = false;
  } else if (e.button === 1) {
    input.mouseMid = false;
  } else if (e.button === 2) {
    input.mouseRight = false;
  }
});

// === MULTI-TOUCH MOBILE / ANDROID PIXEL 10 CONTROLS ===
window.addEventListener(
  "touchstart",
  () => {
    lastTouchEventTime = performance.now();
    noteDevice("touch");
    sound.unlock();
    if (!touchUiEnabled) {
      touchUiEnabled = true;
      syncTouchControlsVisibility();
    }
  },
  { passive: true }
);

window.addEventListener("resize", () => syncTouchControlsVisibility());
window.addEventListener("orientationchange", () => setTimeout(syncTouchControlsVisibility, 120));

// Global failsafe: whenever all fingers leave the screen, guarantee thumbstick & buttons can never stay stuck!
const clearIfNoTouches = (e) => {
  if (!e.touches || e.touches.length === 0) {
    resetTouchInputs();
  }
};
window.addEventListener("touchend", clearIfNoTouches, { passive: true });
window.addEventListener("touchcancel", clearIfNoTouches, { passive: true });

// Direct canvas tap on mobile (enter glowing door/badge on street, or tap NPC/floor/exit inside buildings!)
canvas.addEventListener(
  "touchstart",
  (e) => {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    lastTouchEventTime = performance.now();
    sound.unlock();
    const t = e.changedTouches[0];
    const pt = getCanvasPoint(t);
    if (state.mode === "interior" && state.interior) {
      e.preventDefault();
      handleInteriorTapAt(pt);
    } else if (state.mode === "playing") {
      // Tapping directly on any locked Syndicate Safe opens the Lockpicking Mini-Game!
      if (state.level && state.level.safes) {
        for (const sf of state.level.safes) {
          if (sf.cracked) continue;
          if (Math.hypot(sf.x + sf.w * 0.5 - state.player.footX, sf.y + sf.h - state.player.footY) > 210) continue; // walk up to it first
          const sx = sf.x - state.cameraX;
          if (pt.x >= sx - 50 && pt.x <= sx + sf.w + 50 && pt.y >= sf.y - 56 && pt.y <= sf.y + sf.h + 30) {
            e.preventDefault();
            openSafeLockpick(sf);
            return;
          }
        }
      }
      if (state.nearDoor) {
        const d = state.nearDoor;
        const screenX = d.x - state.cameraX;
        const topY = (d.doorTopY || (d.y - d.h)) - 76;
        if (pt.x >= screenX - 76 && pt.x <= screenX + d.w + 76 && pt.y >= topY && pt.y <= d.y + 24) {
          e.preventDefault();
          enterBuilding(d);
        }
      }
    }
  },
  { passive: false }
);

// Virtual Left Thumbstick (multi-touch safe via activeStickTouchId!)
if (ui.touchStickZone && ui.touchStickKnob) {
  const maxR = 40;

  const updateStickFromClient = (clientX, clientY) => {
    const rect = ui.touchStickZone.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    const nx = dx / maxR;
    const ny = dy / maxR;
    ui.touchStickKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

    input.touchStickX = Math.abs(nx) > 0.2 ? nx : 0;
    input.touchStickY = Math.abs(ny) > 0.2 ? ny : 0;
    const steepUpTouch = ny < -0.62 && Math.abs(nx) < 0.42;
    input.touchLeft = !steepUpTouch && nx < -0.25;
    input.touchRight = !steepUpTouch && nx > 0.25;
    input.touchUp = ny < -0.45;
    // Require steeper downward tilt on the street so slight thumb drift while sprinting never accidentally crouches/freezes the hero!
    const inShopOrLadder = state.mode === "interior" || (state.player && state.player.onLadder);
    input.touchDown = inShopOrLadder ? ny > 0.45 : (ny > 0.72 && Math.abs(nx) < 0.65);
    input.touchAimUp = ny < -0.58 && Math.abs(nx) < 0.72;
  };

  const releaseStick = () => {
    activeStickTouchId = null;
    input.touchStickX = 0;
    input.touchStickY = 0;
    input.touchLeft = false;
    input.touchRight = false;
    input.touchUp = false;
    input.touchDown = false;
    input.touchAimUp = false;
    ui.touchStickKnob.style.transform = "translate3d(0px, 0px, 0)";
  };

  ui.touchStickZone.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      lastTouchEventTime = performance.now();
      sound.unlock();
      if (e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        activeStickTouchId = t.identifier;
        updateStickFromClient(t.clientX, t.clientY);
      }
    },
    { passive: false }
  );

  ui.touchStickZone.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      for (const t of e.changedTouches) {
        if (t.identifier === activeStickTouchId || activeStickTouchId === null) {
          activeStickTouchId = t.identifier;
          updateStickFromClient(t.clientX, t.clientY);
          break;
        }
      }
    },
    { passive: false }
  );

  const onStickEnd = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === activeStickTouchId) {
        releaseStick();
        break;
      }
    }
  };
  ui.touchStickZone.addEventListener("touchend", onStickEnd, { passive: true });
  ui.touchStickZone.addEventListener("touchcancel", onStickEnd, { passive: true });
}

function bindTouchAction(el, onDown, onUp = null) {
  if (!el) return;
  let activeTouchId = null;
  const press = (e) => {
    e.preventDefault();
    e.stopPropagation();
    lastTouchEventTime = performance.now();
    sound.unlock();
    el.classList.add("active");
    if (onDown) onDown();
  };
  const release = (e) => {
    if (e) e.stopPropagation();
    el.classList.remove("active");
    if (onUp) onUp();
  };
  el.addEventListener(
    "touchstart",
    (e) => {
      if (activeTouchId === null && e.changedTouches.length > 0) {
        activeTouchId = e.changedTouches[0].identifier;
      }
      press(e);
    },
    { passive: false }
  );
  const endTouch = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === activeTouchId || activeTouchId === null) {
        activeTouchId = null;
        release(e);
        break;
      }
    }
  };
  el.addEventListener("touchend", endTouch, { passive: true });
  el.addEventListener("touchcancel", endTouch, { passive: true });
  // Also allow mouse click if user toggled the touch pad on desktop!
  el.addEventListener("mousedown", (e) => {
    if (performance.now() - lastTouchEventTime < 750) return;
    press(e);
  });
  el.addEventListener("mouseup", (e) => {
    if (performance.now() - lastTouchEventTime < 750) return;
    release(e);
  });
  el.addEventListener("mouseleave", () => {
    if (el.classList.contains("active")) release();
  });
}

bindTouchAction(
  ui.touchBtnShoot,
  () => {
    if (state.mode !== "playing") return;
    input.touchShoot = true; // fires on the next frame, once the auto-aim has turned the gun
  },
  () => {
    window.setTimeout(() => { if (!ui.touchBtnShoot.classList.contains("active")) input.touchShoot = false; }, 50); // even the quickest tap gets its shot
  }
);

bindTouchAction(
  ui.touchBtnJump,
  () => {
    if (state.mode === "interior" && state.interior) { interiorJump(state.interior); return; }
    if (state.mode !== "playing" || !state.player) return;
    input.touchJumpHeld = true;
    state.player.queueJump();
  },
  () => {
    input.touchJumpHeld = false;
    if (state.mode === "playing" && state.player) state.player.releaseJump();
  }
);

bindTouchAction(ui.touchBtnPunch, () => {
  if (state.mode === "playing" && state.player) {
    state.player.tryPunch(fx, state.projectiles);
  }
});

bindTouchAction(ui.touchBtnBomb, () => {
  if (state.mode === "playing") throwActiveBomb();
});

bindTouchAction(ui.touchBtnBombSwap, () => {
  if (state.mode === "playing") cycleBombType(1);
});

// Strict iOS Safari audio unlock on touchend/click + prevent accidental Safari pinch-zoom on the game canvas
window.addEventListener("touchend", () => sound.unlock(), { passive: true });
window.addEventListener("click", (e) => {
  sound.unlock();
  const b = e.target && e.target.closest && e.target.closest("button");
  if (b) b.blur(); // otherwise Space or Enter would press it again
}, { passive: true });
const shellEl = document.getElementById("game-shell");
if (shellEl) {
  shellEl.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
}

bindTouchAction(
  ui.touchBtnDash,
  () => {
    if (state.mode !== "playing" || !state.player) return;
    input.touchDashHeld = true;
    if (hasEnemyCrowdingPlayer(185)) {
      triggerRepulsorBlast(false);
    }
    state.player.tryDash(fx);
  },
  () => {
    input.touchDashHeld = false;
  }
);

bindTouchAction(ui.touchBtnSuper, () => {
  if (state.mode === "playing") triggerSuperMove();
});

bindTouchAction(ui.touchBtnSwap, () => {
  if (state.mode === "playing") cycleTagTeamHero();
});

bindTouchAction(ui.touchBtnPause, () => {
  if (state.mode === "playing" || state.mode === "interior") {
    pauseReturnMode = state.mode;
    setMode("paused");
  } else if (state.mode === "settings") {
    closeSettings();
  } else if (state.mode === "paused") {
    setMode(pauseReturnMode || "playing");
  }
});

bindTouchAction(ui.touchBtnTrade, () => {
  if (state.mode === "interior" && state.interior) {
    openPipboy(true, null, "trade");
  }
});

bindTouchAction(ui.touchBtnInteract, () => {
  if (state.mode === "playing" && state.sky && state.sky.press) state.sky.press();
  else if (state.mode === "playing" && state.nearSafe) {
    openSafeLockpick(state.nearSafe);
  } else if (state.mode === "playing" && state.nearDoor) {
    enterBuilding(state.nearDoor);
  } else if (state.mode === "interior" && state.interior) {
    interactInterior();
  }
});

if (ui.btnTouchToggle) {
  ui.btnTouchToggle.addEventListener("click", () => {
    touchUiEnabled = !touchUiEnabled;
    resetTouchInputs();
    syncTouchControlsVisibility();
  });
}
if (ui.btnFullscreen) {
  ui.btnFullscreen.addEventListener("click", () => toggleFullscreenMode(touchUiEnabled));
}
if (ui.btnMobileFs) {
  ui.btnMobileFs.addEventListener("click", () => toggleFullscreenMode(true));
}
if (ui.btnRotateFs) {
  ui.btnRotateFs.addEventListener("click", () => toggleFullscreenMode(true));
}

let lastWheelActionTime = 0;
window.addEventListener(
  "wheel",
  (e) => {
    if (state.mode !== "playing") return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelActionTime < 130) return;
    lastWheelActionTime = now;
    sound.unlock();
    if (e.deltaY < -3) {
      // Mouse Wheel Up: Previous Bomb Type
      cycleBombType(-1);
    } else if (e.deltaY > 3) {
      // Mouse Wheel Down: Next Bomb Type
      cycleBombType(1);
    }
  },
  { passive: false }
);

ui.btnStart.addEventListener("click", () => {
  // Automatically enter true edge-to-edge Fullscreen on mobile phones when tapping DEPLOY (hides Chrome's URL bar like a movie!)
  if (!inFullscreen() && (touchUiEnabled || (fullscreenWanted && browserFillsScreen()))) {
    toggleFullscreenMode(touchUiEnabled);
  }
  startGame(false);
});
if (ui.btnCoopToggle) {
  ui.btnCoopToggle.addEventListener("click", () => {
    sound.unlock();
    sound.playUiSelect();
    if (state.coopEnabled) { state.coopEnabled = false; for (const q of SEATS) seats[q] = null; clearMates(); syncCoopToggleUI(); return; }
    openJoin((ok) => { if (ok) { gamepadState.titleRow = 2; gamepadState.titleBtnIdx = 0; syncTitleGamepadFocus(); } });
  });
}
if (ui.btnPlayersPause) ui.btnPlayersPause.addEventListener("click", () => openJoin((ok) => {
  if (!ok) clearMates(); else if (state.player) for (const m of MATES) if (seats[m.seat] && !state[m.key]) spawnMate(m, false);
  syncP2Hud(); setMode(pauseReturnMode || "playing");
}));
if (ui.btnHighscores) ui.btnHighscores.addEventListener("click", () => setMode("scores"));
if (ui.btnScoresClose) ui.btnScoresClose.addEventListener("click", () => setMode("title"));
if (ui.btnStoryNext) ui.btnStoryNext.addEventListener("click", () => advanceStoryBeat());
if (ui.btnStorySkip) ui.btnStorySkip.addEventListener("click", () => finishStoryCutscene());
if (ui.storyOverlay) ui.storyOverlay.addEventListener("click", (e) => { if (!e.target.closest("button")) advanceStoryBeat(); }); // tap anywhere for the next line
if (ui.levelSelect) {
  ui.levelSelect.querySelectorAll(".lvl-pill").forEach((btn) => {
    btn.addEventListener("click", () => selectLevel(Number(btn.dataset.level), true, btn.dataset.ride || ""));
  });
}
if (ui.btnNextLevel) {
  ui.btnNextLevel.addEventListener("click", () => {
    if (state.levelIndex < CAMPAIGN_LEVELS.length - 1) {
      selectLevel(state.levelIndex + 1);
      startGame(false);
    }
  });
}
if (ui.btnSettingsTitle) ui.btnSettingsTitle.addEventListener("click", () => openSettings("title"));
if (ui.btnSettingsPause) ui.btnSettingsPause.addEventListener("click", () => openSettings("paused"));
if (ui.btnSettingsHud) {
  ui.btnSettingsHud.addEventListener("click", () => {
    if (state.mode === "settings") {
      closeSettings();
    } else if (state.mode === "playing" || state.mode === "interior" || state.mode === "paused") {
      openSettings(state.mode);
    }
  });
}
if (ui.btnContinueSave) {
  ui.btnContinueSave.addEventListener("click", () => {
    continueSavedCampaign();
  });
}
if (ui.btnQuitTitle) ui.btnQuitTitle.addEventListener("click", () => quitDesktopApp());
if (ui.btnQuitPause) ui.btnQuitPause.addEventListener("click", () => quitDesktopApp());
if (ui.btnClearSave) {
  ui.btnClearSave.addEventListener("click", () => {
    clearCampaignSave();
    syncContinueSaveUI();
    syncSettingsUI();
    sound.playUiSelect();
    showSaveToast("🗑 SAVED CAMPAIGN CLEARED");
  });
}
if (ui.volMaster) {
  ui.volMaster.addEventListener("input", () => {
    const v = Number(ui.volMaster.value) / 100;
    sound.unlock();
    sound.setMasterVolume(v);
    voices.setMasterVolume(v);
    if (ui.volMasterPct) ui.volMasterPct.textContent = `${Math.round(v * 100)}%`;
  });
}
if (ui.volMusic) {
  ui.volMusic.addEventListener("input", () => {
    const v = Number(ui.volMusic.value) / 100;
    sound.unlock();
    sound.setMusicVolume(v);
    if (ui.volMusicPct) ui.volMusicPct.textContent = `${Math.round(v * 100)}%`;
  });
}
if (ui.volSfx) {
  ui.volSfx.addEventListener("input", () => {
    const v = Number(ui.volSfx.value) / 100;
    sound.unlock();
    sound.setSfxVolume(v);
    if (ui.volSfxPct) ui.volSfxPct.textContent = `${Math.round(v * 100)}%`;
    sound.playUiSelect();
  });
}
if (ui.volVoices) {
  ui.volVoices.addEventListener("input", () => {
    const v = Number(ui.volVoices.value) / 100;
    voices.setVolume(v);
    if (ui.volVoicesPct) ui.volVoicesPct.textContent = `${Math.round(v * 100)}%`;
  });
}
if (ui.setCrisp) {
  ui.setCrisp.addEventListener("click", () => {
    gameSettings.crisp4k = !gameSettings.crisp4k;
    saveGameSettings();
    syncCanvasResolution();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.btnSettingsClose) ui.btnSettingsClose.addEventListener("click", () => closeSettings());
if (ui.setDev) {
  ui.setDev.addEventListener("click", () => {
    devTools.setOn(!DEV.on);
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setCaptions) {
  ui.setCaptions.addEventListener("click", () => { gameSettings.captions = !gameSettings.captions; saveGameSettings(); syncSettingsUI(); sound.playUiSelect(); });
}
if (ui.setBubbles) {
  ui.setBubbles.addEventListener("click", () => {
    gameSettings.speechBubbles = !gameSettings.speechBubbles;
    saveGameSettings();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setVoices) {
  ui.setVoices.addEventListener("click", () => {
    voices.toggleTts();
    syncVoiceUI();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setMusic) {
  ui.setMusic.addEventListener("click", () => {
    sound.unlock();
    sound.toggleMusicMute();
    syncMusicUI();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setSfx) {
  ui.setSfx.addEventListener("click", () => {
    sound.toggleSfxMute();
    if (ui.btnMute) ui.btnMute.textContent = (sound.sfxMuted || sound.muted) ? "🔇" : "🔊";
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setZoom) {
  ui.setZoom.addEventListener("click", () => {
    state.mobileZoom = !state.mobileZoom;
    syncZoomUI();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setTouch) {
  ui.setTouch.addEventListener("click", () => {
    touchUiEnabled = !touchUiEnabled;
    resetTouchInputs();
    syncTouchControlsVisibility();
    syncSettingsUI();
    sound.playUiSelect();
  });
}
if (ui.setFullscreen) {
  ui.setFullscreen.addEventListener("click", () => {
    toggleFullscreenMode(touchUiEnabled);
    setTimeout(() => syncSettingsUI(), 180);
  });
}

if (ui.selectCockatoo) ui.selectCockatoo.addEventListener("click", () => selectHero("cockatoo"));
if (ui.selectPetra) ui.selectPetra.addEventListener("click", () => selectHero("petra"));
if (ui.selectSocrates) ui.selectSocrates.addEventListener("click", () => selectHero("socrates"));
if (ui.selectBetto) ui.selectBetto.addEventListener("click", () => selectHero("betto"));
ui.btnResume.addEventListener("click", () => setMode(pauseReturnMode || "playing"));
if (ui.btnMapPause) ui.btnMapPause.addEventListener("click", () => { // closing the map goes back to the game
  const inside = pauseReturnMode === "interior"; setMode(inside ? "interior" : "playing"); openPipboy(inside, "FEATHER-PHONE // CITY OF ELLAY MAP", "map");
});
if (ui.btnCreditsPause) ui.btnCreditsPause.addEventListener("click", () => { sound.unlock(); credits.open(() => { setMode("paused"); syncPauseFocus(); }, true); });
if (ui.btnSwitchPause) ui.btnSwitchPause.addEventListener("click", quitToTitle);
ui.btnRestartPause.addEventListener("click", () => startGame(false));
{ const box = document.getElementById("controls-overlay"), on = (id, f) => document.getElementById(id).addEventListener("click", f), show = () => { box.classList.remove("hidden"); document.getElementById("btn-controls-back").focus(); };
  addEventListener("keydown", (e) => { if (box.classList.contains("hidden")) return; e.stopImmediatePropagation(); if (["Escape", "Enter", " "].includes(e.key) && document.activeElement.id !== "btn-teach-again") { e.preventDefault(); box.classList.add("hidden"); } }, true);
  on("btn-controls-title", show); on("btn-controls-pause", show); on("btn-controls-back", () => box.classList.add("hidden")); on("btn-teach-again", (e) => { teachAgain(); e.currentTarget.textContent = "OK! START LEVEL 1"; }); }
if (ui.btnTitlePause) ui.btnTitlePause.addEventListener("click", quitToTitle);
ui.btnCheckpoint.addEventListener("click", () => startGame(true));
if (ui.btnSwitchGo) ui.btnSwitchGo.addEventListener("click", quitToTitle);
ui.btnRestartGo.addEventListener("click", () => startGame(false));
ui.btnPlayAgain.addEventListener("click", () => startGame(false));
if (ui.btnSwitchVic) ui.btnSwitchVic.addEventListener("click", quitToTitle);
if (ui.dlgTradeBtn) {
  ui.dlgTradeBtn.addEventListener("click", () => {
    openPipboy(true, null, "trade");
  });
}
if (ui.btnBombHud) {
  ui.btnBombHud.addEventListener("click", () => {
    if (state.mode === "playing" || state.mode === "interior") {
      cycleBombType(1);
    }
  });
}
if (ui.btnPipboyHud) {
  ui.btnPipboyHud.addEventListener("click", () => {
    if ((state.mode === "interior" || (state.mode === "pipboy" && pipState.returnMode === "interior")) && state.interior) {
      openPipboy(true, null, "trade");
    } else if (state.mode === "playing" || state.mode === "pipboy") {
      openPipboy(false, "FEATHER-PHONE // SCAVENGE PACK", "inv");
    }
  });
}
if (ui.btnMapHud) {
  ui.btnMapHud.addEventListener("click", () => {
    if (state.mode === "pipboy" && pipState.tab === "map") {
      closePipboy();
    } else if (state.mode === "playing" || state.mode === "interior" || state.mode === "pipboy") {
      const canTrade = state.mode === "interior" || (state.mode === "pipboy" && pipState.canTrade);
      openPipboy(canTrade, "FEATHER-PHONE // CITY OF ELLAY MAP", "map");
    }
  });
}
if (ui.btnPipClose) ui.btnPipClose.addEventListener("click", () => closePipboy());

if (ui.phoneNavTabs) {
  ui.phoneNavTabs.querySelectorAll(".phone-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchPhoneTab(btn.dataset.tab));
  });
}
if (ui.hwBtnTrade) ui.hwBtnTrade.addEventListener("click", () => switchPhoneTab(pipState.canTrade ? "trade" : "inv"));
if (ui.hwBtnInv) ui.hwBtnInv.addEventListener("click", () => switchPhoneTab("inv"));
if (ui.hwBtnMap) ui.hwBtnMap.addEventListener("click", () => switchPhoneTab("map"));

if (ui.pipSellJunk) {
  ui.pipSellJunk.addEventListener("click", () => {
    const res = sellAllJunk(state.econ, pipState.storeId);
    if (res.earned > 0) {
      sound.playPickup(true);
      pipState.toast = `💧 SOLD ${res.soldCount} ITEMS FOR +${res.earned} WATER VIALS!`;
      renderPipboy();
    }
  });
}
if (ui.pipCatTabs) {
  ui.pipCatTabs.querySelectorAll(".pip-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      pipState.cat = btn.dataset.cat;
      pipState.selectedId = null;
      pipState.toast = "";
      sound.playUiSelect();
      renderPipboy();
    });
  });
}
// Med packs and food ask twice, so nobody sells one by mistake.
function holdHealing(item) {
  if (!/^heal/.test(item.useType || "")) return false;
  const now = performance.now(), ok = pipState.sellAsk === item.id && now - pipState.sellAskAt < 4000 && now - pipState.sellAskAt > 250;
  if (ok) { pipState.sellAskAt = now; return false; }
  pipState.sellAsk = item.id; pipState.sellAskAt = now;
  pipState.toast = `✚ ${item.name} HEALS YOU. PRESS SELL AGAIN TO SELL IT.`;
  sound.playUiSelect(); renderPipboy();
  return true;
}
if (ui.pipBtnPrimary) {
  ui.pipBtnPrimary.addEventListener("click", () => {
    const econ = state.econ;
    const storeId = pipState.storeId;
    if (pipState.selectedSource === "merchant") {
      const stock = getMerchantStock(econ, storeId);
      const item = stock.find((i) => i.id === pipState.selectedId);
      if (!item || econ.vials < item.price) return;
      if (item.isBuyback) {
        // Re-buy a previously sold item — and if it's wearable armor, equip it immediately so you look badass right away!
        econ.vials -= item.price;
        if (econ.merchantVials) econ.merchantVials[storeId] = (econ.merchantVials[storeId] || 0) + item.price;
        const origDef = SCAVENGE_LOOT_TABLE.find((s) => s.id === item.origId) || item;
        const bbList = econ.merchantBuyback?.[storeId];
        if (bbList) {
          const bIdx = bbList.findIndex((b) => b.id === item.id);
          if (bIdx >= 0) {
            bbList[bIdx].qty -= 1;
            if (bbList[bIdx].qty <= 0) bbList.splice(bIdx, 1);
          }
        }
        if (origDef.useType && origDef.useType.startsWith("wear_")) {
          applyEconomyEffect(origDef.useType, `EQUIPPED ${origDef.name}!`);
        } else {
          addLootItem(econ, origDef, 1);
          sound.playPickup(true);
          pipState.toast = `💧 BOUGHT BACK ${item.name}!`;
        }
        renderPipboy();
        return;
      }
      const bought = econ.purchases[item.id] || 0;
      if ((item.maxPurchases && bought >= item.maxPurchases) || (item.effect === "perm_purifier" && econ.hasPurifier)) return;
      econ.vials -= item.price;
      if (econ.merchantVials) econ.merchantVials[storeId] = (econ.merchantVials[storeId] || 0) + item.price;
      econ.purchases[item.id] = bought + 1;
      applyEconomyEffect(item.effect, `PURCHASED ${item.name} (-${item.price} 💧)!`);
      renderPipboy();
    } else if (pipState.canTrade) {
      const found = econ.items.find((i) => i.id === pipState.selectedId);
      const mVials = (econ.merchantVials && econ.merchantVials[storeId]) ?? 400;
      if (!found || mVials < found.sellValue || holdHealing(found)) return;
      const sold = removeLootItem(econ, found.id, 1);
      if (sold) {
        econ.vials += sold.sellValue;
        if (econ.merchantVials) econ.merchantVials[storeId] = Math.max(0, mVials - sold.sellValue);
        pushMerchantBuyback(econ, storeId, sold, 1);
        sound.playPickup(false);
        pipState.toast = `💧 SOLD ${sold.name} FOR +${sold.sellValue} WATER VIALS!`;
        renderPipboy();
      }
    }
  });
}
if (ui.pipBtnSellStack) {
  ui.pipBtnSellStack.addEventListener("click", () => {
    if (!pipState.canTrade || pipState.selectedSource !== "player") return;
    const econ = state.econ;
    const storeId = pipState.storeId;
    const found = econ.items.find((i) => i.id === pipState.selectedId);
    const mVials = (econ.merchantVials && econ.merchantVials[storeId]) ?? 400;
    if (!found || mVials < found.sellValue || holdHealing(found)) return;
    const sellQty = Math.min(found.qty, Math.floor(mVials / found.sellValue));
    if (sellQty <= 0) return;
    const sold = removeLootItem(econ, found.id, sellQty);
    if (sold) {
      const gain = sold.sellValue * sellQty;
      econ.vials += gain;
      if (econ.merchantVials) econ.merchantVials[storeId] = Math.max(0, mVials - gain);
      pushMerchantBuyback(econ, storeId, sold, sellQty);
      sound.playPickup(true);
      pipState.toast = `💧 SOLD ×${sellQty} ${sold.name} FOR +${gain} VIALS!`;
      renderPipboy();
    }
  });
}
if (ui.pipBtnUse) {
  ui.pipBtnUse.addEventListener("click", () => {
    const econ = state.econ;
    const found = econ.items.find((i) => i.id === pipState.selectedId);
    if (!found || !found.useType) return;
    removeLootItem(econ, found.id, 1);
    applyEconomyEffect(found.useType, `USED ${found.name}!`);
    renderPipboy();
  });
}
if (ui.ellayMapCanvas) {
  ui.ellayMapCanvas.addEventListener("click", (e) => {
    const hitIdx = hitTestEllayMap(ui.ellayMapCanvas, e.clientX, e.clientY);
    if (hitIdx >= 0) {
      pipState.selectedDistrictIdx = hitIdx;
      sound.playUiSelect();
      renderEllayMapPanel();
    }
  });
}
if (ui.btnMapTeleport) {
  ui.btnMapTeleport.addEventListener("click", () => {
    teleportToDistrict(pipState.selectedDistrictIdx);
  });
}
if (ui.dlgRewardBtn) ui.dlgRewardBtn.addEventListener("click", () => claimNpcReward());
if (ui.dlgNextBtn) ui.dlgNextBtn.addEventListener("click", () => {
  const ses = state.interior;
  if (ses && ses.dialogueData && ses.dialogueIndex >= ses.dialogueData.lines.length - 1 && ses.dialogueData.reward && (!ses.activeNpc.giftGiven || isCdGift(ses.dialogueData.reward))) {
    closeDialogue();
  } else {
    advanceDialogue();
  }
});
ui.btnPause.addEventListener("click", () => {
  if (state.mode === "playing" || state.mode === "interior") {
    pauseReturnMode = state.mode;
    setMode("paused");
  } else if (state.mode === "paused") {
    setMode(pauseReturnMode || "playing");
  }
});
if (ui.btnVoice) {
  ui.btnVoice.addEventListener("click", () => {
    voices.toggleTts();
    syncVoiceUI();
  });
}
if (ui.btnVoicePause) {
  ui.btnVoicePause.addEventListener("click", () => {
    voices.toggleTts();
    syncVoiceUI();
  });
}
if (ui.btnZoom) {
  ui.btnZoom.addEventListener("click", () => {
    sound.unlock();
    state.mobileZoom = !state.mobileZoom;
    syncZoomUI();
    showBanner(
      state.mobileZoom ? "🔍 CLOSE-UP CAMERA (1.92×)" : "🔭 WIDE CAMERA (1.0×)",
      state.mobileZoom ? "ZOOMED IN FOR CRISP CLOSE-UP ACTION!" : "FULL WIDESCREEN BOULEVARD VIEW",
      1.6
    );
  });
}
if (ui.btnMusic) {
  ui.btnMusic.addEventListener("click", () => {
    sound.unlock();
    sound.toggleMusicMute();
    syncMusicUI();
  });
}
if (ui.btnMute) {
  ui.btnMute.addEventListener("click", () => {
    sound.unlock();
    const muted = sound.toggleMute();
    voices.setMuted(muted);
    ui.btnMute.textContent = muted ? "🔇" : "🔊";
    syncMusicUI();
  });
}

// Ducking with no aim stick or mouse: point the gun at the nearest low critter in front, so the small ones can be shot.
function floorTargetFor(body) {
  let best = null, dist = 480;
  for (const en of state.enemies) {
    if (en.dead || en.flankWaiting || en.y < body.y + body.h * 0.3 || en.y > body.footY) continue;
    const ahead = (en.cx - body.footX) * body.facing;
    if (ahead > 14 && ahead < dist) { dist = ahead; best = en; }
  }
  return best && { x: best.cx, y: best.cy };
}

// A fist from behind, before he knows you are there: out like a light, and nobody hears it.
function quietHit(lvl, en, hero) {
  if (!lvl.raid || !isCalm(en) || en.stunTimer > 0) return false;
  if (Math.sign(hero.footX - en.cx) === en.facing) return false;
  en.shieldHp = 0; fx.addPopup(en.cx, en.y - 34, "QUIET ONE!", "#9fe8ff", 20); return true;
}
function crushedBy(en) { // bricks on the head
  en.applyStatus("stun", 2); en.dazed = true; if (en.damage(3, 0, fx)) { state.kills++; bumpCombo(); addScore(en.scoreValue, en.cx, en.y - 14, "TIMBER!"); spawnEnemyLootDrop(en); } else fx.addPopup(en.cx, en.y - 14, "BONK!", "#ffd166", 18);
}

// === UPDATE LOOP ===
// Why water is money: told once, at the very first vial.
function waterLore() {
  try { if (localStorage.getItem("cc_water_lore")) return; localStorage.setItem("cc_water_lore", "1"); } catch { if (state.waterTold) return; state.waterTold = true; }
  if (state.level && state.level.story) { state.level.story.want("vial"); return; }
  showBanner("CALIBAN POISONED THE RIVER", "CLEAN WATER IS RARER THAN GOLD. NOW IT'S MONEY.", 5.5);
}
// Paths inside the paintings (js/depth.js)
const depthApi = {
  busy: () => Boolean((state.horde && state.horde.active) || state.miniBossLocked || state.arenaLocked || state.hallTransition), // a fight: everybody back to the street
  popup: (x, y, t) => fx.addPopup(x, y, t, "#ffd166", 18),
  take: (k, x, y, p) => {
    if (k === "cd") { climbHooks.cd(x, y); return; }
    if (k === "medkit") { sound.playPowerup(); p.hp = Math.min(p.maxHp, p.hp + 2); syncHpHud(); syncP2Hud(); fx.addPopup(x, y, "+2 HEALTH", "#67e878", 16); return; }
    sound.playPickup(false); if (state.econ) state.econ.vials += 3; syncCapsHud(); addScore(100, x, y, "+3 💧 VIALS");
  }
};
// Land on somebody huge and you bounce off his head
// The creatures (js/beasts.js): what they may know about the game, and what they knock over on the way through.
const beastApi = {
  state,
  live: () => [state.player, state.player2, state.player3, state.player4].filter((h) => h && h.hp > 0 && !(h.coopReviveTimer > 0) && !h.deep),
  locked: () => Boolean(state.miniBossLocked || state.arenaLocked || state.hallTransition || state.interior || state.doorWalk),
  reveal: (b) => { state.slowmo = 0.42; state.hitstop = 0.07; sound.playExplosion(true); sound.playCreature(b.pitch(), 1.2); rumbleGamepad(1, 1, 420); showBanner("WHOA! WHAT IS THAT?!", b.beast.name, 1.9); },
  trampled: (en) => { fx.addPopup(en.cx, en.y - 12, "TRAMPLED!", "#ffb84d", 15); spawnEnemyLootDrop(en); },
  smash: (b) => {
    const L = state.level; for (const c of L.crates || []) if (!c.broken && aabbOverlap(c, b)) { c.broken = true; sound.playCrateBreak(); fx.burstDebris(c.x + c.w / 2, c.y + c.h / 2, 12, ["#9c6b3b", "#66401e", "#ffd166"]); spawnCrateDrops(c, L.pickups); }
    if (L.grids && Math.abs(b.vx) > 200 && !(b.wallT > state.time)) { b.wallT = state.time + 0.12; for (const g of L.grids) if (g.near(b.cx, 90)) { blastGrids(L, b.cx + b.facing * b.w * 0.5, b.cy, 70, fx); break; } }
  }
};
function stompGiants(dt) {
  for (const p of [state.player, state.player2, state.player3, state.player4]) {
    if (!p || p.hp <= 0 || p.deep || p.onLadder || p.coopReviveTimer > 0) continue;
    for (const en of state.enemies) {
      if (!en.giant || en.dead || en.flankWaiting || p.vy <= 30 || p.onGround) continue;
      const foot = p.footY; if (Math.abs(p.footX - en.cx) > en.w * 0.5 + 16 || foot < en.y - 8 || foot - p.vy * dt * 2 > en.y + 34) continue;
      p.y = en.y - p.h - 2; p.vy = -660; p.invulnTimer = Math.max(p.invulnTimer, 0.22); en.applyStatus("stun", 0.7); en.squash = 0.25; sound.playLand(); sound.playPunchHit ? sound.playPunchHit() : 0; fx.shake(7, 0.16); fx.burstDust(p.footX, en.y, 10, "#d8cfc2"); fx.addPopup(p.footX, en.y - 26, "STOMP!", "#ffe066", 20); rumbleGamepad(0.4, 0.4, 110);
      if (en.damage(2, p.facing, fx)) { state.kills++; bumpCombo(); addScore(en.scoreValue, en.cx, en.y - 16, "GIANT DOWN!"); spawnEnemyLootDrop(en); } break;
    }
  }
  for (const en of state.enemies) if (en.giant && !en.dead && en.onGround && Math.abs(en.vx) > 25 && Math.abs(en.cx - state.player.footX) < 760) { en.stepT = (en.stepT || 0) + dt; if (en.stepT > 0.46) { en.stepT = 0; const near = 1 - Math.abs(en.cx - state.player.footX) / 760; fx.shake(2 + near * 3, 0.1); fx.burstDust(en.cx, en.y + en.h, 5, "#cfc2b0"); if (near > 0.3) sound.playLand(); } }
}
function updatePlaying(dt) {
  if (state.slowmo > 0) { state.slowmo -= dt; dt *= 0.38; }
  state.runTime += dt;

  // Hitstop freeze frames for juicy melee impacts
  if (state.doorWalk) {
    state.doorWalk.t += dt;
    fx.update(dt * 0.5);
    if (state.doorWalk.t >= state.doorWalk.duration) {
      finishEnterBuilding(state.doorWalk.door);
    }
    return;
  }

  const freeze = takeFreeze();
  if (freeze && state.time - (state.lastFreeze || -9) > TUNE.freezeGap) { state.lastFreeze = state.time; state.hitstop = Math.max(state.hitstop, freeze); }
  if (state.hitstop > 0) {
    state.hitstop -= dt;
    fx.update(dt * 0.25);
    return;
  }

  // Combo decay
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      syncScoreHud();
    }
  }

  // Banner auto-hide
  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) ui.banner.classList.add("hidden");
  }

  const p = state.player;
  if (state.combo >= 2) ui.comboTime.style.transform = `scaleX(${Math.max(0, Math.min(1, state.comboTimer / TUNE.comboTime))})`;
  const mods = (state.econ && state.econ.mods) || [];
  for (const hero of [p, state.player2, state.player3, state.player4]) if (hero) { hero.pierce = mods.includes("pierce"); hero.twinDash = mods.includes("dash"); hero.blastCore = mods.includes("blast"); }
  const boomSize = p.blastCore ? TUNE.blastCore : 1;
  { // villains only attack when you can see them
    const zoom = getActiveCameraZoom(), zt = computeCameraZoomTransform(zoom, p.footX - state.cameraX, 1280, 720, p.footY - 96);
    const left = state.cameraX - zt.tx / zt.zoom;
    Enemy.view = { left, right: left + 1280 / zt.zoom };
  }
  const controllerMode = isControllerAttached();
  if (controllerMode) {
    input.mouseAimActive = false;
    input.mouseShoot = false;
  }
  // Keep PC/Mac world-space mouse aim point synced with camera scroll ONLY when NO controller is attached!
  const useMouseAim = Boolean(!controllerMode && input.mouseAimActive && !input.gpAimActive && !touchUiEnabled);
  if (useMouseAim) {
    const zoom = getActiveCameraZoom();
    if (zoom > 1.01) {
      const zt = computeCameraZoomTransform(zoom, p.footX - state.cameraX, 1280, 720, p.footY - 96);
      input.mouseWorldX = (input.mouseScreenX - zt.tx) / zt.zoom + state.cameraX;
      input.mouseWorldY = (input.mouseScreenY - zt.ty) / zt.zoom;
    } else {
      input.mouseWorldX = input.mouseScreenX + state.cameraX;
      input.mouseWorldY = input.mouseScreenY;
    }
  }
  const mDx = input.mouseWorldX - p.footX;
  const mDy = input.mouseWorldY - (p.footY - (p.characterId === "petra" ? 48 : 60));
  const mLen = Math.max(1, Math.hypot(mDx, mDy));

  // No mouse and no right stick (a phone, or keys only)? Then holding fire aims at the nearest villain.
  const handsFree = !input.gpAimActive && !input.gpShoot && !input.mouseShoot && (input.touchShoot || (input.shoot && performance.now() - lastMouseMove > 3000));
  const auto = handsFree && !input.touchAimUp ? nearestVillain(p) : null;
  const aDx = auto ? auto.cx - p.footX : 0, aDy = auto ? auto.cy - (p.footY - (p.characterId === "petra" ? 48 : 60)) : 0, aLen = Math.max(1, Math.hypot(aDx, aDy));

  // Every device can move the hero at any time; the right stick wins over the mouse for aiming.
  const moveInput = {
    left: input.left || input.gpLeft || input.touchLeft,
    right: input.right || input.gpRight || input.touchRight,
    up: input.up || input.gpUp || input.touchUp,
    down: input.down || input.gpDown || input.touchDown,
    jumpHeld: input.spaceJumpHeld || input.gpJumpHeld || input.touchJumpHeld,
    dashHeld: input.dashHeld || input.gpDashHeld || input.touchDashHeld,
    aimUp: input.aimUp || input.touchAimUp,
    lockAim: input.lockAim || input.gpLockAim,
    mouseAim: useMouseAim && !auto,
    aimActive: input.gpAimActive || useMouseAim || Boolean(auto),
    aimX: input.gpAimActive ? input.gpAimX : auto ? aDx / aLen : useMouseAim ? mDx / mLen : 0,
    aimY: input.gpAimActive ? input.gpAimY : auto ? aDy / aLen : useMouseAim ? mDy / mLen : 0
  };

  const lvl = state.level;
  const lvlMeta = lvl.meta || CAMPAIGN_LEVELS[0];
  const lvlZones = lvl.zones || ZONES;
  const lvlWorldW = lvl.worldWidth || WORLD_WIDTH;
  const mbArena = lvl.miniBossArena || { triggerX: MINIBOSS_TRIGGER_X, left: MINIBOSS_ARENA_LEFT, right: MINIBOSS_ARENA_RIGHT };
  const bArena = lvl.bossArena || { triggerX: BOSS_TRIGGER_X, left: ARENA_LEFT, right: ARENA_RIGHT };
  const hArena = !lvl.isHallway ? lvl.hordeArena : null;

  const activeArenaBounds = state.arenaLocked
    ? { left: bArena.left, right: bArena.right }
    : state.miniBossLocked
      ? { left: mbArena.left, right: mbArena.right }
      : (state.horde && state.horde.active && hArena)
        ? { left: hArena.left, right: hArena.right }
        : lvl.walkBounds || null;

  const p1Down = p.coopReviveTimer > 0;
  if (p1Down) {
    for (const k of ["left", "right", "up", "down", "jumpHeld", "dashHeld", "aimActive", "mouseAim"]) moveInput[k] = false;
    p.jumpBufferTimer = 0; p.dashTimer = 0; p.punchTimer = 0; p.invulnTimer = Math.max(p.invulnTimer, 0.2);
  }
  moveInput.floorTarget = moveInput.down ? floorTargetFor(p) : null;
  const wasX = p.x, wasY = p.y; p.holdDown = Boolean(moveInput.down);
  const inPicture = walkDepth(p, moveInput, dt, lvl, depthApi);
  if (!inPicture) p.update(dt, moveInput, ledges(lvl, p), activeArenaBounds, fx, lvl.ladders, lvlWorldW);
  if (lvl.grids && !inPicture) heroMeetsBlocks(lvl, p, wasX, wasY, fx, burst);

  // Continuous rapid-fire while holding Xbox RT / RB (or Left Mouse Click / F when no controller is attached)!
  p.realGun = Boolean(lvl.isHallway && !lvl.isRaid); // only insects in there
  const shotsWere = state.projectiles.length;
  if (!p1Down && !inPicture && (input.mouseShoot || input.shoot || input.gpShoot || input.touchShoot)) {
    if (p.tryShoot(state.projectiles, fx) && input.gpShoot) {
      rumbleGamepad(0.1, 0.2, 45);
    }
  }

  if (p.zoff) for (let si = shotsWere; si < state.projectiles.length; si++) state.projectiles[si].zo = p.zoff;

  // Autonomous Wingman Guardian Drone (Shop Money-Sink Companion: auto-zaps nearby thugs & intercepts bullets!)
  if (p.wingDroneActive && p.hp > 0) {
    p._wingShotCd = Math.max(0, (p._wingShotCd || 0) - dt);
    p._wingBlockCd = Math.max(0, (p._wingBlockCd || 0) - dt);
    const dxDrone = p.footX - p.facing * 46;
    const dyDrone = p.footY - 148;
    if (p._wingBlockCd <= 0) {
      for (let pi = state.projectiles.length - 1; pi >= 0; pi--) {
        const pr = state.projectiles[pi];
        if (!pr.friendly && Math.hypot(pr.x - dxDrone, pr.y - dyDrone) <= 105) {
          fx.burstSparks(pr.x, pr.y, 10, "#5ceeff");
          state.projectiles.splice(pi, 1);
          p._wingBlockCd = 1.35;
          break;
        }
      }
    }
    if (p._wingShotCd <= 0) {
      let bestTarget = null;
      let bestDist = 395;
      for (const en of state.enemies) {
        if (en.dead || en.flankWaiting) continue;
        const d = Math.hypot(en.cx - dxDrone, en.cy - dyDrone);
        if (d < bestDist) { bestDist = d; bestTarget = en; }
      }
      if (!bestTarget && state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && Math.hypot(state.miniBoss.cx - dxDrone, state.miniBoss.cy - dyDrone) < 440) {
        bestTarget = state.miniBoss;
      }
      if (!bestTarget && state.boss && state.boss.active && !state.boss.dead && Math.hypot(state.boss.cx - dxDrone, state.boss.cy - dyDrone) < 440) {
        bestTarget = state.boss;
      }
      if (bestTarget) {
        p._wingShotCd = 0.68;
        const ang = Math.atan2(bestTarget.cy - dyDrone, bestTarget.cx - dxDrone);
        state.projectiles.push({
          friendly: true,
          x: dxDrone,
          y: dyDrone,
          vx: Math.cos(ang) * 860,
          vy: Math.sin(ang) * 860,
          r: 6,
          damage: 1,
          color: "#5ceeff",
          isBullet: true,
          life: 1.1
        });
        sound.playLaser(false);
      }
    }
  }

  // Fell into a chasm!
  if (p.y > 760) {
    if (p.hp > 1 || DEV.on) {
      if (!DEV.on) p.hp -= 1;
      syncHpHud();
      sound.playPlayerHurt();
      p.x = state.checkpointX;
      p.y = state.checkpointY - p.h - 20;
      p.vx = 0;
      p.vy = 0;
      p.invulnTimer = 1.4;
      fx.shake(10, 0.25);
      showBanner("CHASM RECOVERY", "RESPAWNED AT LAST BEACON", 1.8);
    } else if (party().slice(1).some(standing)) { // out of hearts, but a partner can still get him up
      const by = party().slice(1).find(standing); p.hp = 0; syncHpHud();
      p.x = by.x; p.y = by.y; p.vx = p.vy = 0;
    } else {
      p.hp = 0;
      syncHpHud();
      sound.playExplosion(false);
      sayWhatGotYou(); setMode("gameover");
      return;
    }
  }

  // Zone transitions (dynamic per chapter!)
  for (let zi = lvlZones.length - 1; zi >= 0; zi--) {
    if (p.x >= lvlZones[zi].startX) {
      if (zi > state.currentZoneIdx) {
        state.currentZoneIdx = zi;
        showBanner(`${lvlMeta.code} // ZONE ${zi + 1}`, lvlZones[zi].title, 2.4);
      }
      ui.zoneName.textContent = lvlZones[zi].name;
      break;
    }
  }

  // Update Friendly Outdoor Incidental Townsfolk strolling along safe building sidewalks!
  if (state.level.townsfolk) {
    for (const folk of state.level.townsfolk) {
      folk.chatTimer = Math.max(0, (folk.chatTimer || 0) - dt);
      folk.chatCooldown = Math.max(0, (folk.chatCooldown || 0) - dt);

      const distToHero = Math.abs(p.footX - folk.x);
      const nearHero = distToHero < 135 && Math.abs(p.footY - folk.y) < 110;

      if (nearHero) {
        folk.facing = p.footX >= folk.x ? 1 : -1;
        folk.aiState = "idle";
        if (folk.chatTimer <= 0 && folk.chatCooldown <= 0 && folk.lines && folk.lines.length > 0) {
          folk.activeLine = folk.lines[Math.floor(Math.random() * folk.lines.length)];
          folk.chatTimer = 3.2;
          folk.chatCooldown = 7.5;
        }
        continue;
      }

      folk.aiTimer = (folk.aiTimer ?? 1.8) - dt;
      if (folk.aiState === "walk") {
        const spd = folk.speed || 55;
        folk.x += (folk.facing || 1) * spd * dt;
        folk.stepPhase = (folk.stepPhase || 0) + dt * 7.8;
        if (folk.x <= folk.minX) {
          folk.x = folk.minX;
          folk.facing = 1;
          folk.aiState = "idle";
          folk.aiTimer = 1.2 + Math.random() * 1.8;
        } else if (folk.x >= folk.maxX) {
          folk.x = folk.maxX;
          folk.facing = -1;
          folk.aiState = "idle";
          folk.aiTimer = 1.2 + Math.random() * 1.8;
        } else if (folk.aiTimer <= 0) {
          folk.aiState = "idle";
          folk.aiTimer = 1.1 + Math.random() * 1.6;
        }
      } else if (folk.aiTimer <= 0) {
        if (Math.random() < 0.78) {
          if (folk.x <= folk.minX + 18) folk.facing = 1;
          else if (folk.x >= folk.maxX - 18) folk.facing = -1;
          else if (Math.random() < 0.45) folk.facing = -(folk.facing || 1);
          folk.aiState = "walk";
          folk.aiTimer = 1.8 + Math.random() * 2.5;
        } else {
          folk.facing = -(folk.facing || 1);
          folk.aiTimer = 1.0 + Math.random() * 1.4;
        }
      }
    }
  }

  // Detect nearby locked Syndicate Safe (generous 195px reach so the 🔓 PICK SAFE button pops up clearly!)
  state.nearSafe = null;
  if (state.level.safes) {
    for (const sf of state.level.safes) {
      if (sf.cracked) continue;
      const scx = sf.x + sf.w * 0.5;
      const sFootY = sf.y + sf.h;
      if (Math.abs(p.footX - scx) < 195 && Math.abs(p.footY - sFootY) < 110) {
        state.nearSafe = sf;
        break;
      }
    }
  }

  // Detect nearby enterable building doorway (generous sidewalk threshold across full real door width!)
  state.nearDoor = null;
  if (state.level.doors) {
    for (const d of state.level.doors) {
      const doorCenter = d.x + d.w * 0.5;
      const doorReach = Math.max(115, d.w * 0.54);
      if (Math.abs(p.footX - doorCenter) < doorReach && Math.abs(p.footY - d.y) < 46) {
        state.nearDoor = d;
        break;
      }
    }
  }
  // Both use the E button, so only the closer one answers.
  if (state.nearDoor && state.nearSafe) {
    const gap = (o) => Math.abs(p.footX - (o.x + o.w * 0.5));
    if (gap(state.nearDoor) <= gap(state.nearSafe)) state.nearSafe = null; else state.nearDoor = null;
  }

  // Checkpoints
  for (const cp of state.level.checkpoints) {
    if (!cp.activated && Math.abs(p.footX - cp.x) < 48 && Math.abs(p.footY - cp.y) < 70) {
      cp.activated = true;
      state.checkpointX = cp.x;
      state.checkpointY = cp.y;
      if (p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + 1);
        syncHpHud();
      }
      sound.playCheckpoint();
      fx.addShockwave(cp.x, cp.y - 80, 90, "#5ce06b");
      showBanner("CHECKPOINT SAVED", cp.label, 2.2);
      triggerCampaignAutoSave("CHECKPOINT");
      if (cp.id === 2 && WHISPERS[state.levelIndex]) state.whisper = 2.6; // the pocket radio wakes up
    }
  }
  if (state.whisper > 0 && !(state.horde && state.horde.active)) {
    state.whisper -= dt;
    if (state.whisper <= 0) {
      const line = WHISPERS[state.levelIndex];
      sound.playStatic(2.6, state.levelIndex / 7);
      voices.speakLine(`cal_whisper_${state.levelIndex + 1}`, line, "caliban"); state.radioT = 0;
      fx.addPopup(Math.max(state.cameraX + 200, p.footX), p.y - 46, `📻 ${line}`, "#7eefff", 22);
    }
  }

  // === EPIC 25-HENCHMAN SYNDICATE HORDE RUSH AMBUSH! ===
  if (hArena && state.horde && !state.horde.active && !state.horde.cleared && !p.deep && p.x >= hArena.triggerX) {
    state.horde.active = true;
    state.horde.total = hArena.count || 25;
    state.horde.spawned = 0;
    state.horde.spawnTimer = 0.05;
    state.horde.nextSupplyKill = 6;
    sound.setBossMode(true);
    sound.playBossRoar();
    fx.shake(14, 0.45);
    showBanner("⚠ SYNDICATE HORDE AMBUSH! ⚠", `${state.horde.total} HENCHMEN RUSHING BOTH SIDES!`, 3.1);
    voices.sayCombatQuip(state.selectedHero, "start", true);
    rumbleGamepad(0.55, 0.55, 280);
    if (ui.hordePill) {
      ui.hordePill.textContent = `🔥 HORDE RUSH: ${state.horde.total} / ${state.horde.total} LEFT`;
      ui.hordePill.classList.remove("hidden");
    }
  }

  if (hArena && state.horde && state.horde.active) {
    const HORDE_POOL = [
      "mongrel", "tireBruiser", "riotLynx", "greaseRat", "hazmatNewt",
      "pollenBeetle", "armadillo", "tarantula", "pipeBadger", "cricket",
      "staticSpider", "chainWolf", "buzzard", "toad", "mole",
      "welderWasp", "tortoise", "drillDrone", "tinPigeon", "tomcat"
    ];
    const aliveHorde = state.enemies.filter((e) => e.hordeMember && !e.dead).length;
    const killedHorde = state.horde.spawned - aliveHorde;
    const remainingHorde = (state.horde.total - state.horde.spawned) + aliveHorde;

    if (ui.hordePill) {
      ui.hordePill.textContent = `🔥 HORDE RUSH: ${remainingHorde} / ${state.horde.total} LEFT`;
    }

    // Mid-brawl supply drops every 6 horde kills so you can unleash nonstop bombs & super moves!
    if (killedHorde >= state.horde.nextSupplyKill && remainingHorde > 0) {
      state.horde.nextSupplyKill += 6;
      const midX = hArena.left + 320 + Math.random() * 640;
      const bType = BOMB_ORDER[Math.floor(Math.random() * BOMB_ORDER.length)];
      const bDef = BOMB_CATALOG[bType];
      lvl.pickups.push(
        { x: midX - 28, y: GROUND_Y, kind: killedHorde % 12 === 0 ? "mega" : "medkit" },
        { x: midX + 28, y: GROUND_Y, kind: "bomb", bombType: bType, qty: 2, art: bDef.art, shortName: bDef.shortName, lootColor: bDef.color }
      );
      fx.addShockwave(midX, GROUND_Y - 24, 90, "#67e878");
      fx.addPopup(midX, GROUND_Y - 58, "📦 HORDE SUPPLY DROP!", "#67e878", 16);
      sound.playPowerup();
    }

    // Continuously rush henchmen from BOTH left & right street edges + aerial swoopers (up to 8 active at once!)
    state.horde.spawnTimer -= dt;
    if (state.horde.spawned < state.horde.total && aliveHorde < 8 && state.horde.spawnTimer <= 0) {
      const burst = state.horde.spawned === 0 ? 6 : 2;
      for (let b = 0; b < burst && state.horde.spawned < state.horde.total; b++) {
        const idx = state.horde.spawned++;
        const type = HORDE_POOL[(idx * 3 + state.levelIndex * 5) % HORDE_POOL.length];
        const fromLeft = idx % 2 === 0;
        const isAir = type === "drillDrone" || type === "tinPigeon" || type === "tomcat";
        const sx = fromLeft ? hArena.left + 26 + (b % 3) * 32 : hArena.right - 96 - (b % 3) * 32;
        const sy = isAir ? (210 + (idx % 3) * 48) : GROUND_Y;
        const hench = new Enemy({
          type,
          x: sx,
          y: sy,
          patrolMin: hArena.left + 12,
          patrolMax: hArena.right - 12,
          hordeMember: true,
          giant: state.levelIndex === 5 && idx % 3 === 2 ? 1.75 : 0,
          hordeHp: idx % 5 === 4 ? 3 : 2
        });
        hench.facing = fromLeft ? 1 : -1;
        state.enemies.push(hench);
        fx.burstDust(sx + 30, isAir ? sy + 40 : GROUND_Y, 6, "#cbbba4");
      }
      state.horde.spawnTimer = 0.72;
    }

    // HORDE CLEARED!!
    if (state.horde.spawned >= state.horde.total && aliveHorde === 0) {
      state.horde.active = false;
      state.horde.cleared = true;
      sound.setBossMode(false);
      sound.playVictory();
      if (ui.hordePill) ui.hordePill.classList.add("hidden");
      fx.addShockwave(p.footX, p.footY - 40, 260, "#ffd166");
      fx.shake(14, 0.35);
      p.addSuper(50);
      addScore(2500, p.footX, p.y - 26, "🏆 25-HORDE WIPED! +2500");
      showBanner("🏆 SYNDICATE HORDE WIPED OUT!", "+2,500 BONUS • RARE LOOT & FULL RELOAD!", 3.2);
      const rareItem = rollRandomScavengeItem(true);
      lvl.pickups.push(
        { x: Math.min(hArena.right - 120, p.footX + 70), y: GROUND_Y, kind: "medkit" },
        { x: Math.max(hArena.left + 120, p.footX - 70), y: GROUND_Y, kind: "loot", itemDef: rareItem, bonusVials: 25, lootColor: CATEGORY_COLORS[rareItem.category] || "#ffd166" }
      );
      rumbleGamepad(0.45, 0.45, 220);
    }
  }

  // Trigger Mid-Level Mini-Boss Arena (dynamic per chapter!)
  if (!state.miniBossLocked && state.miniBoss && !state.miniBoss.dead && !p.deep && p.x >= mbArena.triggerX) {
    state.miniBossLocked = true;
    state.miniBoss.startIntro(fx);
    sound.setBossMode(true);
    if (ui.bossTitle) ui.bossTitle.textContent = lvlMeta.miniBossName;
    ui.bossHud.classList.remove("hidden");
    showBanner(lvlMeta.miniBossBannerSub, lvlMeta.miniBossBannerMain, 2.9);
    voices.ratiniHere = state.miniBoss instanceof RatiniMiniBoss;
    voices.bossKind = (state.miniBoss && state.miniBoss.bossKind) || "";
    if (state.level.story) state.level.story.want("mine", true); else voices.sayCombatQuip(state.selectedHero, "miniboss", true);
    rumbleGamepad(0.55, 0.6, 320);
  }

  // Trigger Final Boss Arena (dynamic per chapter!)
  if (!state.arenaLocked && !state.boss.dead && !p.deep && p.x >= bArena.triggerX) {
    state.arenaLocked = true;
    state.boss.startIntro(fx);
    sound.setBossMode(true);
    if (ui.bossTitle) ui.bossTitle.textContent = lvlMeta.bossName;
    ui.bossHud.classList.remove("hidden");
    showBanner(lvlMeta.bossBannerSub, lvlMeta.bossBannerMain, 3.1);
    voices.bossKind = state.sky ? "caliban" : state.boss.bossKind || "caliban";
    voices.sayCombatQuip(state.selectedHero, "boss", true);
    rumbleGamepad(0.65, 0.75, 450);
  }

  // === CINEMATIC BOSS DEFEAT SEQUENCES (Mech shatter + Ratini fleeing, Wasp spiraling off, Heavy crash-falls!) ===
  const spawnBossDefeatSequence = (bObj) => {
    if (!bObj) return;
    const kind = bObj.bossKind || "";
    const bx = bObj.cx || (bObj.x + (bObj.w || 220) * 0.5);
    const by = GROUND_Y;
    if (bObj instanceof RatiniMiniBoss) {
      // Ratini bails out of the mech as it topples, and runs off to fight another day.
      sound.playExplosion(true);
      fx.shake(16, 0.42);
      state.bossDefeats.push({ style: "ratini_flee", x: bx, y: by, mechX: bx, facing: bObj.facing || -1, landX: Math.min(bx + 190, bObj.arenaLeft + 880), line: "Eek! My mech! You haven't seen the last of me!", t: 0, life: 5.2 });
      voices.speakLine("defeat_ratini", "Eek! My mech! You haven't seen the last of me!", "ratini"); // said out loud, no balloon
      return;
    }
    let cfg = {
      style: "crash_fall",
      imgKey: "calibanHoverChair",
      drawH: 295,
      line: "No... no! My beautiful EMPIRE!"
    };
    if (kind === "wasp") {
      cfg = { style: "wasp_flyaway", imgKey: "bossWasp", drawH: 265, line: "Mayday! My torch is toast!" };
    } else if (kind === "ratchet") {
      cfg = { style: "flee_run", imgKey: "bossRatchet", drawH: 275, line: "My gears!! I'll rebuild bigger!" };
    } else if (kind === "gator") {
      cfg = { style: "crash_fall", imgKey: "bossGator", drawH: 285, line: "Glub... my toxic tanks..." };
    } else if (kind === "fang") {
      cfg = { style: "crash_fall", imgKey: "bossFang", drawH: 285, line: "Impossible... a bunch of birds?!" };
    } else if (kind === "grizz") {
      cfg = { style: "crash_fall", imgKey: "bossGrizz", drawH: 310, line: "Ugh... my pistons gave out!" };
    } else if (kind === "tarantula") {
      cfg = { style: "crash_fall", imgKey: "bossTarantula", drawH: 285, line: "Bzzzt—short circuited!" };
    } else if (kind === "bruiser") {
      cfg = { style: "crash_fall", imgKey: "bossBruiser", drawH: 295, line: "Oof... flat tire..." };
    } else if (kind === "toad") {
      cfg = { style: "crash_fall", imgKey: "bossToad", drawH: 285, line: "Ribbit... out of barrels..." };
    } else if (kind === "tortoise") {
      cfg = { style: "crash_fall", imgKey: "bossTortoise", drawH: 295, line: "Shell cracked—I'm flipped!" };
    } else if (kind === "lynx") {
      cfg = { style: "crash_fall", imgKey: "bossLynx", drawH: 285, line: "My shield... shattered!" };
    }

    if (kind === "pinfeather" || kind === "hobart") {
      assets.bossPinfeather = bossPic("boss_pinfeather_idle"); assets.bossHobart = bossPic("boss_hobart_idle");
      cfg = kind === "hobart" ? { style: "crash_fall", imgKey: "bossHobart", drawH: 282, line: "Nobody... beats... Hobart..." } : { style: "crash_fall", imgKey: "bossPinfeather", drawH: 204, line: "I may have used too much dynamite!" };
    }

    if (KO_KINDS[kind]) cfg.style = "knockout";
    else if (cfg.style === "crash_fall") cfg.style = "chair_crash";

    // Immediate celebratory explosion burst + flying armor plates!
    sound.playExplosion(true);
    fx.addShockwave(bx, by - 95, 195, "#ffae36");
    fx.addShockwave(bx, by - 95, 125, "#ffd166");
    fx.burstDebris(bx, by - 95, 34, ["#ff5c4d", "#ffae36", "#ffd166", "#4b5563", "#8a4b2a"]);
    fx.shake(16, 0.42);

    voices.speakLine(`defeat_${kind || "caliban"}`, cfg.line, kind === "pinfeather" ? "ratini" : "villain"); // said out loud, no balloon
    state.bossDefeats.push({
      style: cfg.style,
      imgKey: cfg.imgKey,
      drawH: cfg.drawH,
      line: cfg.line,
      x: bx,
      y: cfg.style === "wasp_flyaway" ? Math.min(by - 90, bObj.cy || by - 120) : cfg.style === "chair_crash" ? Math.min(by - 20, bObj.y + bObj.h || by) : by,
      kind, facing: bObj.facing || -1, mechX: bx,
      vx: cfg.style === "wasp_flyaway" ? 290 : cfg.style === "flee_run" ? 360 : 0,
      vy: cfg.style === "wasp_flyaway" ? -245 : 0,
      t: 0,
      life: cfg.style === "knockout" || cfg.style === "chair_crash" ? KO_TIME.life : 2.85,
      sparkTimer: 0
    });
  };

  const handleBossDefeated = (foe = state.boss) => {
    state.kills++;
    state.arenaLocked = false;
    if (foe && !foe.escaped) {
      spawnBossDefeatSequence(foe);
      const rawBossTitle = ((lvlMeta && lvlMeta.bossName) || "SYNDICATE WARLORD").replace(/^⚠\s*/, "");
      showBanner("🏆 BOSS DEFEATED!", foe === state.miniBoss ? "RATINI'S MECH IS SCRAP, BUT HE'S GETTING AWAY! +1500!" : `${rawBossTitle} TOPPLED — +2500!`, 2.6);
    }
    // Purge lingering hostile projectiles & shockwaves and grant brief victory invulnerability so post-boss deaths can never cancel Victory!
    state.projectiles = state.projectiles.filter((pr) => pr.friendly);
    state.shockwaves = [];
    state.levelCleared = true; // from here on: no wandering into a building, no saving over the next level
    for (const b of [state.player, state.player2, state.player3, state.player4]) if (b) b.invulnTimer = Math.max(b.invulnTimer, 5.5);
    sound.setBossMode(false);
    syncMusicState();
    ui.bossHud.classList.add("hidden");
    sound.playVictory();
    voices.sayCombatQuip(state.selectedHero, "victory", true);
    rumbleGamepad(0.85, 0.85, 420);

    // Record cleared Ellay District & unlock Socrates's Pocket Warp-Beacon upon clearing Level 1+!
    if (!state.econ) state.econ = createEconomyState();
    if (!state.econ.completedLevels.includes(state.levelIndex)) {
      state.econ.completedLevels.push(state.levelIndex);
    }
    const justUnlockedWarp = !state.econ.teleporterUnlocked;
    state.econ.teleporterUnlocked = true;
    saveWarpProgress(state.econ);
    // Auto-save campaign ready for the NEXT level (at start of next chapter, keeping all Vials, inventory, armor & upgrades!)
    const nextIdx = Math.min(CAMPAIGN_LEVELS.length - 1, state.levelIndex + 1);
    saveCampaignProgress({
      ...state,
      levelIndex: nextIdx,
      saveStage: state.levelIndex === 7 ? "mech" : NEXT_RIDE[nextIdx] || "", // some levels start with a ride that is a level of its own
      flight: null,
      checkpointX: 140,
      checkpointY: GROUND_Y
    });
    syncContinueSaveUI();
    showSaveToast(`💾 CAMPAIGN SAVED • LVL ${(RIDES[state.levelIndex === 7 ? "mech" : NEXT_RIDE[nextIdx]] || CAMPAIGN_LEVELS[nextIdx]).shown} READY`);

    // The boss drops a piece of the radio tower. The level ends once somebody has picked it up.
    const part = foe && partOf(state.levelIndex);
    let partItem = null;
    if (part) {
      const arena = foe === state.miniBoss ? state.level.miniBossArena : state.level.bossArena;
      partItem = { x: Math.max(arena.left + 160, Math.min(arena.right - 160, foe.cx || p.footX + 200)), y: GROUND_Y, kind: "part", part, fall: 0.9 };
      state.level.pickups.push(partItem);
      for (const hero of [p, state.player2, state.player3, state.player4]) if (hero) hero.invulnTimer = Math.max(hero.invulnTimer, 60);
    }
    const dropped = state.time;
    const endedLevel = state.level;
    const endLevel = () => {
      // Paused or on the phone when the timer ran out? Wait, then cut.
      if (state.level !== endedLevel || state.mode === "title" || state.mode === "gameover") return;
      if (state.mode !== "playing") { window.setTimeout(endLevel, 250); return; }
      if (partItem && !partItem.collected && state.time - dropped > 16) { partItem.collected = true; grabPart(partItem); } // nobody went for it, so it comes along anyway
      if (partItem && (!partItem.collected || state.time - partItem.gotAt < 2.6)) { window.setTimeout(endLevel, 200); return; }
      const tally = () => showLevelComplete([state.levelIndex === 0 ? "BETTO IS FREE! You can play as him now." : "", warpNote].filter(Boolean).join("  •  "));
      const warpNote = (justUnlockedWarp ? "⚡ NEW: WARP-BEACON! Press M on your phone to teleport around Ellay." : "");
      if (state.levelIndex === 0) openBriefing("truck", tally); else tally();
    };
    window.setTimeout(endLevel, foe === state.miniBoss ? 4300 : 2350); // long enough to watch Ratini run for it
  };

  // Chain-Reaction Explosive Fuel Barrel Detonator!
  // Several villains in one bang (chain reactions included) pays a bonus.
  let boomDepth = 0;
  const countBoom = (x, y, blow) => {
    const before = state.kills;
    boomDepth++; blow(); boomDepth--;
    askFreeze(TUNE.freezeBlast);
    const n = state.kills - before;
    if (boomDepth === 0 && n >= 2) {
      addScore(TUNE.multiBoomPoints, x, y - 90, n > 2 ? `${n} IN ONE BOOM!` : "DOUBLE BOOM!");
      dropHotLoot(x);
    }
  };
  const detonateBarrel = (b) => {
    if (b && !b.exploded) countBoom(b.x + b.w * 0.5, b.y, () => blowBarrel(b));
  };
  const explodeGasPump = (prop) => {
    if (prop && !prop.broken) countBoom(prop.x + prop.w * 0.5, prop.y, () => blowGasPump(prop));
  };
  const blowBarrel = (b) => {
    b.exploded = true;
    if (Math.random() < TUNE.barrelVials) lvl.pickups.push({ x: b.x + b.w * 0.5, y: b.y + b.h, kind: "cell" });
    const bx = b.x + b.w * 0.5;
    const by = b.y + b.h * 0.5;
    const rad = 165 * boomSize;
    if (lvl.grids) { blastGrids(lvl, bx, by, 118, fx); hears(lvl, bx, by, 900); }
    sound.playExplosion(true);
    fx.addShockwave(bx, by, rad, "#ff5436");
    fx.burstDebris(bx, by, 28, ["#e0312b", "#ffae36", "#ffd166", "#2b2f38"]);
    fx.shake(15, 0.34);
    addScore(150, bx, by - 24, "BOOM!!");
    p.addSuper(12);
    rumbleGamepad(0.6, 0.55, 180);

    // Damage all nearby enemies, smash crates, & chain-detonate neighboring barrels!
    for (const c of lvl.crates) {
      if (c.broken) continue;
      if (Math.hypot(c.x + c.w * 0.5 - bx, c.y + c.h * 0.5 - by) <= rad) {
        c.broken = true;
        spawnCrateDrops(c, lvl.pickups);
      }
    }
    for (const en of state.enemies) {
      if (en.dead) continue;
      if (Math.hypot(en.cx - bx, en.cy - by) <= rad) {
        const killed = en.damage(6, Math.sign(en.cx - bx) || 1, fx);
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 14, "BARREL KO!");
          spawnEnemyLootDrop(en);
        }
      }
    }
    if (lvl.explosiveBarrels) {
      for (const other of lvl.explosiveBarrels) {
        if (other.exploded) continue;
        if (Math.hypot(other.x + other.w * 0.5 - bx, other.y + other.h * 0.5 - by) <= rad + 25) {
          detonateBarrel(other);
        }
      }
    }
    if (lvl.safes) {
      for (const sf of lvl.safes) {
        if (!sf.cracked && Math.hypot(sf.x + sf.w * 0.5 - bx, sf.y + sf.h * 0.5 - by) <= rad + 20) {
          hitSecretSafe(sf, 3);
        }
      }
    }
    if (lvl.destructibles) {
      for (const prop of lvl.destructibles) {
        if (!prop.broken && Math.hypot(prop.x + prop.w * 0.5 - bx, prop.y + prop.h * 0.5 - by) <= rad + 20) {
          hitDestructibleProp(prop, 3);
        }
      }
    }
  };

  // Armored Syndicate Safes are BULLET-PROOF & BLAST-PROOF — stray hallway gunfire NEVER cracks them off-screen!
  // Walk up and press Y / E / Click to open the tactile Fallout-style Lockpicking minigame!
  const hitSecretSafe = (sf) => {
    if (!sf || sf.cracked) return;
    sf.hitFlash = 0.14;
    const cx = sf.x + sf.w * 0.5;
    const cy = sf.y + sf.h * 0.5;
    sound.playDeflect();
    fx.burstSparks(cx, cy, 8, "#ffd166");
    fx.addPopup(cx, sf.y - 10, "🔒 CRACK IT [Y / CLICK]", "#ffd166", 12);
  };

  // Interactive Destructible Street Props: Hydrant Water Geysers, Exploding Gas Pumps & Shocking Neon Signs!
  const blowGasPump = (prop) => {
    prop.broken = true;
    lvl.pickups.push({ x: prop.x + prop.w * 0.5, y: GROUND_Y, kind: "loot", bonusVials: TUNE.pumpVials, itemDef: rollRandomScavengeItem(false), lootColor: "#ffb52e" });
    prop.igniting = false;
    const gx = prop.x + prop.w * 0.5;
    const gy = prop.y + prop.h * 0.5;
    const rad = 195 * boomSize;
    sound.playExplosion(true);
    fx.addShockwave(gx, gy, rad, "#ff5436");
    fx.addShockwave(gx, gy, rad * 0.65, "#ffd166");
    fx.burstDebris(gx, gy, 36, ["#e0312b", "#ff9f2e", "#ffd166", "#232830"]);
    fx.shake(18, 0.42);
    addScore(250, gx, prop.y - 20, "⛽ GAS PUMP BOOM!");
    p.addSuper(16);
    rumbleGamepad(0.7, 0.65, 220);

    state.firePools.push({
      x: gx,
      y: GROUND_Y - 2,
      radius: 130,
      life: 3.0,
      maxLife: 3.0,
      tickTimer: 0
    });
    for (const c of lvl.crates) {
      if (!c.broken && Math.hypot(c.x + c.w * 0.5 - gx, c.y + c.h * 0.5 - gy) <= rad) {
        c.broken = true;
        spawnCrateDrops(c, lvl.pickups);
      }
    }
    for (const en of state.enemies) {
      if (en.dead) continue;
      if (Math.hypot(en.cx - gx, en.cy - gy) <= rad) {
        const killed = en.damage(8, Math.sign(en.cx - gx) || 1, fx);
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 14, "FUEL KO!");
          spawnEnemyLootDrop(en);
        }
      }
    }
    if (lvl.explosiveBarrels) {
      for (const bar of lvl.explosiveBarrels) {
        if (!bar.exploded && Math.hypot(bar.x + bar.w * 0.5 - gx, bar.y + bar.h * 0.5 - gy) <= rad + 25) {
          detonateBarrel(bar);
        }
      }
    }
  };

  const hitDestructibleProp = (prop, dmg = 1) => {
    if (!prop || prop.broken) return;
    prop.hp -= dmg;
    prop.hitFlash = 0.14;
    const px = prop.x + prop.w * 0.5;
    const py = prop.y + prop.h * 0.5;

    if (prop.kind === "hydrant") {
      prop.broken = true;
      prop.geyserTimer = 5.5;
      sound.playCrateBreak();
      sound.playPickup(true);
      fx.burstSparks(px, GROUND_Y - 22, 24, "#7eefff");
      fx.addShockwave(px, GROUND_Y - 14, 85, "#5ceeff");
      addScore(100, px, prop.y - 16, "💦 HYDRANT GEYSER!");
      p.addSuper(8);
    } else if (prop.kind === "gaspump") {
      if (prop.hp <= 0) {
        if (dmg >= 3) {
          explodeGasPump(prop);
        } else if (!prop.igniting) {
          prop.igniting = true;
          prop.fuseTimer = 0.28;
          sound.playDeflect();
          fx.burstSparks(px, py, 16, "#ffae36");
        }
      } else {
        sound.playDeflect();
        fx.burstSparks(px, py, 12, "#ffae36");
        fx.addPopup(px, prop.y - 10, "FUEL LEAK!", "#ff9f2e", 13);
      }
    } else if (prop.kind === "neonsign") {
      if (prop.hp > 0) {
        sound.playDeflect();
        fx.burstSparks(px, py, 14, prop.accent || "#38e8ff");
        return;
      }
      prop.broken = true;
      sound.playExplosion(false);
      sound.playDeflect();
      fx.addShockwave(px, py, 145, prop.accent || "#38e8ff");
      fx.burstSparks(px, py, 34, prop.accent || "#38e8ff");
      fx.burstDebris(px, py, 18, [prop.accent || "#38e8ff", "#ffffff", "#252c36"]);
      fx.shake(8, 0.2);
      addScore(140, px, py - 16, "⚡ SHORT CIRCUIT!");
      p.addSuper(10);
      // Stun & shock every enemy below the shattering neon sign!
      for (const en of state.enemies) {
        if (en.dead) continue;
        if (Math.abs(en.cx - px) <= 165) {
          en.applyStatus("stun", 2.8);
          const killed = en.damage(3, Math.sign(en.cx - px) || 1, fx);
          if (killed) {
            state.kills++;
            bumpCombo();
            addScore(en.scoreValue, en.cx, en.y - 14, "ZAPPED!");
            spawnEnemyLootDrop(en);
          }
        }
      }
      // Drop a scavengeable salvage item onto the street below!
      const scrap = rollRandomScavengeItem(false);
      lvl.pickups.push({
        x: px,
        y: GROUND_Y,
        kind: "loot",
        itemDef: scrap,
        bonusVials: 4,
        lootColor: CATEGORY_COLORS[scrap.category] || "#5ceeff"
      });
    }
  };

  // Tick rooftop safe hit flashes + active hydrant water geysers & igniting gas pumps!
  if (lvl.safes) {
    for (const sf of lvl.safes) {
      if (sf.hitFlash > 0) sf.hitFlash = Math.max(0, sf.hitFlash - dt);
    }
  }
  if (lvl.destructibles) {
    for (const prop of lvl.destructibles) {
      if (prop.hitFlash > 0) prop.hitFlash = Math.max(0, prop.hitFlash - dt);
      if (prop.kind === "gaspump" && prop.igniting && !prop.broken) {
        prop.fuseTimer -= dt;
        if (Math.random() < 0.7) fx.burstSparks(prop.x + prop.w * 0.5, prop.y + 18, 2, "#ff9f2e");
        if (prop.fuseTimer <= 0) explodeGasPump(prop);
      }
      if (prop.kind === "hydrant" && prop.broken && prop.geyserTimer > 0) {
        prop.geyserTimer = Math.max(0, prop.geyserTimer - dt);
        const hx = prop.x + prop.w * 0.5;
        // Knock enemies backward & upward in the pressurized water stream!
        for (const en of state.enemies) {
          if (en.dead) continue;
          if (Math.abs(en.cx - hx) < 62 && en.y + en.h > GROUND_Y - 220) {
            const pushDir = en.cx >= hx ? 1 : -1;
            en.vx = pushDir * 390;
            en.vy = Math.min(en.vy || 0, -240);
            en.onGround = false;
            if (!en._hydrantCd || en._hydrantCd <= 0) {
              en._hydrantCd = 0.65;
              const killed = en.damage(1, pushDir, fx);
              if (killed) {
                state.kills++;
                bumpCombo();
                addScore(en.scoreValue, en.cx, en.y - 14, "WASHED OUT!");
                spawnEnemyLootDrop(en);
              }
            }
          }
          if (en._hydrantCd > 0) en._hydrantCd -= dt;
        }
        // Running through the clean water geyser fills +3 Water Vials once!
        if (!prop.vialBonusGiven && Math.abs(p.footX - hx) < 52 && p.footY > GROUND_Y - 160) {
          prop.vialBonusGiven = true;
          if (!state.econ) state.econ = createEconomyState();
          state.econ.vials += 3;
          syncCapsHud();
          sound.playPickup(true);
          fx.addPopup(hx, p.y - 26, "💧 +3 CLEAN WATER!", "#5ceeff", 15);
        }
      }
    }
  }

  const handleMiniBossDefeated = () => {
    if (state.miniBoss instanceof RatiniMiniBoss) { // Level 1 ends with Ratini: LEVEL COMPLETE, then the hover bikes
      state.miniBossLocked = false;
      handleBossDefeated(state.miniBoss);
      return;
    }
    state.kills++;
    state.miniBossLocked = false;
    if (state.miniBoss) {
      spawnBossDefeatSequence(state.miniBoss);
    }
    state.projectiles = state.projectiles.filter((pr) => pr.friendly);
    state.shockwaves = [];
    if (state.player) state.player.invulnTimer = Math.max(state.player.invulnTimer, 1.8);
    sound.setBossMode(false);
    syncMusicState();
    ui.bossHud.classList.add("hidden");
    p.addSuper(50);
    // Reward the player with a grounded Medkit + Super Power drop on the street!
    state.level.pickups.push(
      { x: state.miniBoss.cx - 38, y: GROUND_Y, kind: "medkit" },
      { x: state.miniBoss.cx + 38, y: GROUND_Y, kind: "mega" }
    );
    const bossCd = rollMileZeroCd(0.2);
    if (bossCd) state.level.pickups.push(cdPickup(state.miniBoss.cx, GROUND_Y, bossCd));
    const rawMbName = ((lvlMeta && lvlMeta.miniBossName) || "SYNDICATE LIEUTENANT").replace(/^⚠\s*/, "").split("—")[0].trim();
    const mbLabel = `${rawMbName} DEFEATED — +1500!`;
    showBanner("BLOCKADE SMASHED!", mbLabel, 2.8);
    rumbleGamepad(0.75, 0.75, 320);
  };

  // Whatever finished a boss off (a super move, a bomb, a drone, his own dynamite), the fight ends. A dead boss must never leave the arena locked.
  if (state.miniBossLocked && state.miniBoss && state.miniBoss.dead) handleMiniBossDefeated();
  if (state.arenaLocked && state.boss && state.boss.dead && !state.levelCleared) handleBossDefeated();

  // Petra Super Move: PHANTOM BLADE BLITZ slices through everything in her path!
  if (p.superBlitzTimer > 0) {
    const blitzBox = { x: p.x - 18, y: p.y - 12, w: p.w + 36, h: p.h + 18 };
    for (const c of state.level.crates) {
      if (c.broken) continue;
      if (aabbOverlap(blitzBox, c)) {
        c.broken = true;
        sound.playCrateBreak();
        fx.burstDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, 14, ["#9c6b3b", "#66401e", "#ff6ec7"]);
        spawnCrateDrops(c, state.level.pickups);
      }
    }
    for (let pi = state.projectiles.length - 1; pi >= 0; pi--) {
      const pr = state.projectiles[pi];
      if (pr.friendly) continue;
      const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      if (aabbOverlap(blitzBox, prBox)) {
        fx.burstSparks(pr.x, pr.y, 8, "#ff6ec7");
        state.projectiles.splice(pi, 1);
      }
    }
    for (const en of state.enemies) {
      if (en.dead || p.superBlitzHitIds.has(en.id)) continue;
      if (aabbOverlap(blitzBox, en)) {
        p.superBlitzHitIds.add(en.id);
        const killed = en.damage(5, p.facing, fx);
        fx.addShockwave(en.cx, en.cy, 72, "#ff6ec7");
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 14, "BLITZ KO!");
          spawnEnemyLootDrop(en);
          if (!p.superBlitzHealed && p.hp < p.maxHp) {
            p.superBlitzHealed = true;
            p.hp = Math.min(p.maxHp, p.hp + 1);
            syncHpHud();
          }
        }
      }
    }
    if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && !p.superBlitzHitIds.has(state.miniBoss.id)) {
      if (aabbOverlap(blitzBox, state.miniBoss)) {
        p.superBlitzHitIds.add(state.miniBoss.id);
        const killed = state.miniBoss.damage(5, fx);
        bumpCombo();
        addScore(killed ? 1500 : 220, state.miniBoss.cx, state.miniBoss.y - 16, killed ? "SCRAPPED!" : "BLITZ!");
        if (killed) handleMiniBossDefeated();
      }
    }
    if (state.boss.active && !state.boss.dead && !p.superBlitzHitIds.has(state.boss.id)) {
      if (aabbOverlap(blitzBox, state.boss)) {
        p.superBlitzHitIds.add(state.boss.id);
        const killed = state.boss.damage(5, fx);
        bumpCombo();
        addScore(killed ? 2500 : 250, state.boss.cx, state.boss.y - 16, killed ? "DESTROYED!" : "BLITZ!");
        if (killed) handleBossDefeated();
      }
    }
  }

  // Melee Punch Hitbox Interactions!
  const punchBox = p.punchHitbox;
  if (punchBox) {
    if (lvl.grids && punchGrids(lvl, p, punchBox, p.profile.punchDamage || 1, fx, burst)) { state.hitstop = 0.03; rumbleGamepad(0.4, 0.4, 90); if (lvl.raid) hears(lvl, p.footX, p.footY - 50, 260); }
    // 0. Punch explosive fuel barrels -> CHAIN BOOM!
    if (lvl.explosiveBarrels) {
      for (const b of lvl.explosiveBarrels) {
        if (!b.exploded && aabbOverlap(punchBox, b)) {
          detonateBarrel(b);
        }
      }
    }
    // 0b. Punch Secret Rooftop Safes & Destructible Street Props!
    if (lvl.safes) {
      for (const sf of lvl.safes) {
        if (!sf.cracked && !p.punchHitIds.has(sf.id) && aabbOverlap(punchBox, sf)) {
          p.punchHitIds.add(sf.id);
          hitSecretSafe(sf, 1);
          state.hitstop = 0.03;
        }
      }
    }
    if (lvl.destructibles) {
      for (const prop of lvl.destructibles) {
        if (!prop.broken && !p.punchHitIds.has(prop.id) && aabbOverlap(punchBox, prop)) {
          p.punchHitIds.add(prop.id);
          hitDestructibleProp(prop, 1);
          state.hitstop = 0.028;
        }
      }
    }
    // 1. Smash supply crates
    for (const c of state.level.crates) {
      if (c.broken) continue;
      if (aabbOverlap(punchBox, c)) {
        c.broken = true;
        sound.playCrateBreak();
        fx.burstDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, 14, ["#9c6b3b", "#66401e", "#ffd166"]);
        spawnCrateDrops(c, state.level.pickups);
        addScore(50, c.x + 23, c.y - 10, "SMASH!");
        p.addSuper(6);
        state.hitstop = 0.032;
      }
    }

    // 2. Deflect enemy projectiles right back at them!
    for (const pr of state.projectiles) {
      if (pr.friendly) continue;
      const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      if (aabbOverlap(punchBox, prBox)) {
        pr.friendly = true;
        pr.gravity = 0;
        pr.vx = p.facing * 640;
        pr.vy = -40;
        pr.color = "#7ee068";
        pr.life = 1.6;
        sound.playDeflect();
        fx.burstSparks(pr.x, pr.y, 10, "#a8ff78");
        addScore(75, pr.x, pr.y - 14, "DEFLECT!");
        p.addSuper(15);
        state.hitstop = 0.035;
      }
    }

    // 3. Punch enemies (Socrates's bionic arm hits 2× harder; doubles again with Super Power!)
    const basePunch = p.profile.punchDamage || 1;
    const punchDmg = p.megaTimer > 0 ? basePunch * 2 : basePunch;
    for (const en of state.enemies) {
      if (en.dead || en.flankWaiting || p.punchHitIds.has(en.id)) continue;
      if (aabbOverlap(punchBox, en)) {
        p.punchHitIds.add(en.id);
        const killed = en.damage(quietHit(lvl, en, p) ? 99 : punchDmg, p.facing, fx, "punch");
        state.hitstop = killed ? 0.11 : 0.07; // the freeze that makes a punch feel heavy
        fx.shake(killed ? 9 : 4, killed ? 0.2 : 0.1); fx.burstSparks(p.facing > 0 ? en.x : en.x + en.w, en.cy || en.y + en.h * 0.4, killed ? 16 : 8, "#fff2c0");
        rumbleGamepad(killed ? 0.55 : 0.3, 0.45, killed ? 130 : 80);
        if (killed) {
          state.kills++;
          p.addSuper(16);
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 12);
          spawnEnemyLootDrop(en);
          voices.sayCombatQuip(state.selectedHero, state.combo >= 3 ? "combo" : "kill");
        } else {
          p.addSuper(7);
          fx.addPopup(en.cx, en.y - 12, "CRACK!", "#ffe17d", 15);
        }
      }
    }

    // 4a. Punch Ratini Mini-Boss!
    if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && !p.punchHitIds.has(state.miniBoss.id)) {
      if (aabbOverlap(punchBox, state.miniBoss)) {
        p.punchHitIds.add(state.miniBoss.id);
        const killed = state.miniBoss.damage(punchDmg, fx);
        state.hitstop = killed ? 0.16 : 0.075;
        p.addSuper(9);
        bumpCombo();
        addScore(killed ? 1500 : 100, state.miniBoss.cx, state.miniBoss.y - 16, killed ? "SCRAPPED!" : "SMASH!");
        if (killed) handleMiniBossDefeated();
      }
    }

    // 4b. Punch Mecha-Caliban Boss!
    if (state.boss.active && !state.boss.dead && !p.punchHitIds.has(state.boss.id)) {
      if (aabbOverlap(punchBox, state.boss)) {
        p.punchHitIds.add(state.boss.id);
        const killed = state.boss.damage(punchDmg, fx);
        state.hitstop = killed ? 0.18 : 0.075;
        p.addSuper(9);
        bumpCombo();
        addScore(killed ? 2500 : 120, state.boss.cx, state.boss.y - 16, killed ? "DESTROYED!" : "SMASH!");
        if (killed) handleBossDefeated();
      }
    }
  }

  // Collect Grounded Pickups (Street Ground & Walkable Building Awnings!)
  for (const pk of state.level.pickups) {
    if (pk.collected) continue;
    if (pk.kind === "part" && pk.fall > 0) { pk.fall -= dt; if (pk.fall <= 0) { sound.playLand(); fx.burstDust(pk.x, pk.y, 16, "#d8cfc2"); fx.shake(6, 0.15); } continue; }
    if (pk.kind === "hot" && (pk.life -= dt) <= 0) { pk.collected = true; fx.burstSparks(pk.x, pk.y - 16, 10, "#8a8f98"); continue; }
    const pkBox = { x: pk.x - 24, y: pk.y - 46, w: 48, h: 50 };
    if (!p.deep && aabbOverlap(p.hitbox, pkBox)) {
      pk.collected = true;
      if (pk.kind === "part") {
        grabPart(pk);
      } else if (pk.kind === "hot") {
        grabHotLoot(pk);
      } else if (pk.kind === "bazooka") {
        p.bazookaAmmo = (p.bazookaAmmo || 0) + 10;
        if (!state.econ) state.econ = createEconomyState();
        if (!state.econ.bombs) state.econ.bombs = { frag: 0, cryo: 0, emp: 0, napalm: 0, plasma: 0, glue: 0 };
        state.econ.bombs.frag = (state.econ.bombs.frag || 0) + 2;
        state.econ.bombs.cryo = (state.econ.bombs.cryo || 0) + 2;
        state.econ.bombs.emp = (state.econ.bombs.emp || 0) + 2;
        state.econ.bombs.napalm = (state.econ.bombs.napalm || 0) + 1;
        state.econ.bombs.plasma = (state.econ.bombs.plasma || 0) + 2;
        state.econ.bombs.glue = (state.econ.bombs.glue || 0) + 2;
        syncBombHud();
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 92, "#ff5c4d");
        fx.burstSparks(pk.x, pk.y, 24, "#ffd166");
        gunReveal("bazooka");
        fx.addPopup(pk.x, pk.y - 24, "🚀 BAZOOKA (×10) + PLASMA/GLUE BOMBS!", "#ffd166", 20);
        showBanner("HEAVY ORDNANCE EQUIPPED!", "10 BAZOOKA ROCKETS + TACTICAL BOMBS — BLAST 'EM!", 2.6);
        voices.sayCombatQuip(state.selectedHero, "powerup");
        rumbleGamepad(0.4, 0.6, 150);
      } else if (pk.kind === "flamethrower") {
        p.flamethrowerTimer = Math.max(p.flamethrowerTimer || 0, 14.0);
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 95, "#5cc8ff");
        fx.burstSparks(pk.x, pk.y, 28, "#a8f0ff");
        gunReveal("flame");
        fx.addPopup(pk.x, pk.y - 24, "MIST BLASTER!", "#9fe8ff", 21);
        showBanner("MIST BLASTER!", "HOLD FIRE TO ROLL OUT A CLOUD OF BLUE MIST!", 2.6);
        voices.sayCombatQuip(state.selectedHero, "powerup");
        rumbleGamepad(0.42, 0.55, 160);
      } else if (isGun(pk.kind)) {
        takeGun(p, pk.kind); sound.playPowerup(); fx.addShockwave(pk.x, pk.y, 95, GUNS[pk.kind].color); gunReveal(pk.kind); voices.sayCombatQuip(state.selectedHero, "powerup"); rumbleGamepad(0.4, 0.5, 150);
      } else if (pk.kind === "medkit") {
        p.hp = Math.min(p.maxHp, p.hp + 2);
        syncHpHud();
        sound.playPickup(true);
        fx.addPopup(pk.x, pk.y - 18, "+2 HEALTH PACK!", "#67e878", 19);
        fx.burstSparks(pk.x, pk.y, 12, "#67e878");
      } else if (pk.kind === "rapid") {
        p.rapidTimer = 12;
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 68, "#5ceeff");
        fx.burstSparks(pk.x, pk.y, 16, "#5ceeff");
        gunReveal("rapid");
        fx.addPopup(pk.x, pk.y - 20, "⚡ TRIPLE RAPID BLASTER!", "#7df9ff", 20);
        voices.sayCombatQuip(state.selectedHero, "powerup");
        rumbleGamepad(0.25, 0.45, 110);
      } else if (pk.kind === "shield") {
        p.shieldCharges = Math.min(3, p.shieldCharges + 2);
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 68, "#5ce06b");
        fx.burstSparks(pk.x, pk.y, 16, "#8bf299");
        fx.addPopup(pk.x, pk.y - 20, "🛡️ ENERGY SHIELD!", "#8bf299", 20);
        rumbleGamepad(0.25, 0.4, 110);
      } else if (pk.kind === "mega") {
        p.megaTimer = 12;
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 75, "#ffae36");
        fx.burstSparks(pk.x, pk.y, 18, "#ffd166");
        gunReveal("mega");
        fx.addPopup(pk.x, pk.y - 20, "🔥 2× SUPER POWER!", "#ffd166", 20);
        voices.sayCombatQuip(state.selectedHero, "powerup");
        rumbleGamepad(0.35, 0.5, 140);
      } else if (pk.kind === "badge") {
        state.badges = Math.min(5, state.badges + 1);
        if (ui.badgeValue) ui.badgeValue.textContent = `${state.badges}/5`;
        p.addSuper(25);
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 92, "#ffd166");
        fx.burstSparks(pk.x, pk.y, 24, "#fff2a6");
        addScore(500, pk.x, pk.y - 22, `🪶 FREEDOM BADGE ${state.badges}/5!`);
        rumbleGamepad(0.35, 0.5, 160);
      } else if (pk.kind === "bomb") {
        // Collectible Tactical Bombs (Frag, Cryo, EMP, Napalm, Plasma, Glue!)
        if (!state.econ) state.econ = createEconomyState();
        if (!state.econ.bombs) state.econ.bombs = { frag: 0, cryo: 0, emp: 0, napalm: 0, plasma: 0, glue: 0 };
        const bType = pk.bombType || "frag";
        const bDef = BOMB_CATALOG[bType] || BOMB_CATALOG.frag;
        const addQty = pk.qty || 2;
        state.econ.bombs[bType] = (state.econ.bombs[bType] || 0) + addQty;
        syncBombHud();
        sound.playPickup(true);
        fx.addPopup(pk.x, pk.y - 22, `+${addQty} ${bDef.name}!`, bDef.color, 16);
        fx.burstSparks(pk.x, pk.y, 14, bDef.color);
      } else if (pk.kind === "loot") {
        // Scavenged Ellay Wasteland Treasure (40-item pool) + Clean Water Vials!
        if (!state.econ) state.econ = createEconomyState();
        if (pk.itemDef) {
          const res = addLootItem(state.econ, pk.itemDef, 1);
          celebrateCd(pk.itemDef);
          if (res && res.justUnlockedGoldenCannon) {
            p.hasGoldenCannon = true; gunReveal("gold", true);
            sound.playVictory();
            showBanner("🌟 ALL 8 RELICS COLLECTED!", "GOLDEN PHOENIX CANNON UNLOCKED (+2 PERMANENT FIREPOWER)!", 3.8);
          }
        }
        const vialGain = pk.bonusVials || 4;
        state.econ.vials += vialGain;
        syncCapsHud();
        sound.playPickup(true);
        const label = pk.itemDef
          ? `${pk.itemDef.name} (+${vialGain} 💧)`
          : `+${vialGain} 💧 WATER VIALS!`;
        fx.addPopup(pk.x, pk.y - 22, label, pk.lootColor || "#5ceeff", 15);
        fx.burstSparks(pk.x, pk.y, 12, pk.lootColor || "#5ceeff");
      } else if (pk.kind === "repulsor") {
        // Anti-Swarm 360° Repulsor Shock-Core Power-Up (+3 instant crowd-breaker blasts!)
        p.repulsorCharges = (p.repulsorCharges || 0) + 3;
        p.repulsorCooldown = 0;
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 92, "#5ceeff");
        fx.burstSparks(pk.x, pk.y, 20, "#ffd166");
        fx.addPopup(pk.x, pk.y - 22, "💥 +3 REPULSOR BLASTS! [C / SHIFT / B]", "#9ef7ff", 18);
        rumbleGamepad(0.35, 0.45, 130);
      } else {
        // Glowing Cyan Water Vial Pickup (balanced 3 Vials, 5 with Distiller)!
        waterLore();
        sound.playPickup(false);
        p.addSuper(12);
        const gain = state.econ && state.econ.hasPurifier ? 5 : 3;
        if (state.econ) {
          state.econ.vials += gain;
          syncCapsHud();
        }
        addScore(100, pk.x, pk.y - 12, `+${gain} 💧 VIALS`);
        fx.burstSparks(pk.x, pk.y, 10, "#5ceeff");
      }
      syncPowerupHud();
    }
  }

  // Fire Vent Hazards
  for (const hz of state.level.hazards) {
    const st = isHazardActive(hz, state.time);
    if (st.active) {
      const hzBox = { x: hz.x + 6, y: hz.y - 96, w: hz.w - 12, h: 92 };
      if (aabbOverlap(p.hitbox, hzBox)) {
        if (p.takeDamage(1, p.footX < hz.x + hz.w * 0.5 ? -1 : 1, fx)) { p.hurtBy = "vent";
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    }
  }

  updateFreed(dt);
  if (lvl.grids) for (const g of lvl.grids) { if (lvl.raid && !g.onBreak) g.onBreak = (x, y, k) => hears(lvl, x, y, k === "blast" ? 900 : k === "G" ? 230 : 300); g.update(dt, state.enemies, fx, crushedBy); }
  if (lvl.raid) updateRaid(dt, lvl, raidApi);
  // Update Enemies, Enemy Punches & Contact Damage
  // Who is first in line on each side of the hero he is after?
  for (const h of [p, state.player2, state.player3, state.player4]) {
    if (!h) continue; const near = { [-1]: [], 1: [] };
    for (const en of state.enemies) if (!en.dead && !en.isBug && en.onGround !== undefined && !en.dive && en.after === h.characterId && Math.abs(en.cx - h.footX) < 620 && Math.abs(en.y + en.h - h.footY) < 230) near[en.cx < h.footX ? -1 : 1].push(en);
    for (const side of [-1, 1]) near[side].sort((a, b) => Math.abs(a.cx - h.footX) - Math.abs(b.cx - h.footX)).forEach((en, i) => { en.queue = i; });
  }
  for (const en of state.enemies) {
    if (en.dead) continue;
    if (!en.flankWaiting && !en.hordeMember && Math.abs(en.x - p.x) > 1350) continue;
    // Go after whichever hero is closest and still standing.
    const up = party().filter(standing), hero = up.length ? up.reduce((q, h) => (Math.abs(h.footX - en.cx) < Math.abs(q.footX - en.cx) ? h : q)) : p, target = closerBeast(en, hero);
    en.after = target.characterId;
    if (target.deep) { en.flash = 0; continue; } // he slipped away into the picture: they lost him
    const enX = en.x;
    if (lvl.raid) raidThink(en, dt, target, state.projectiles, fx, lvl); else en.update(dt, target, state.projectiles, fx);
    if (lvl.grids && !en.beast) { const hit = villainMeetsBlocks(lvl, en, enX, dt); if (hit && !(en.stunTimer > 0) && (hit.k === "D" || !lvl.raid) && !isCalm(en)) { en.wallT = (en.wallT || 0) + dt; if (en.wallT > 0.5) { en.wallT = 0; for (const g of lvl.grids) if (g === en.onBlocks) for (let r = hit.r; r > hit.r - 3; r--) g.hit(hit.c, r, 2, fx); } } if (isCalm(en)) continue; }
    if (en.flankWaiting) continue;

    const enemyPunch = en.punchHitbox;
    const enDmg = en.contactDamage || 1;
    if (enemyPunch && aabbOverlap(p.hitbox, enemyPunch)) {
      if (p.takeDamage(enDmg, en.facing, fx)) { p.hurtBy = "punch";
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
      }
    }

    const onBack = en.giant && !p.onGround && p.vy > 0 && p.footY < en.y + 44; // coming down on a big back: stompGiants takes it from here
    if (!onBack && en.freezeTimer <= 0 && en.stunTimer <= 0 && !(en.beast && en.state !== "run") && aabbOverlap(p.hitbox, en)) {
      const dir = p.footX < en.cx ? -1 : 1;
      if (!ramming(en)) bumpHero(p, dir); else if (p.takeDamage(enDmg, dir, fx)) { p.hurtBy = "touch";
        state.combo = 0;
        voices.sayCombatQuip(state.selectedHero, "hurt");
        syncHpHud();
        syncScoreHud();
      }
    }
  }

  // Update Thrown Tactical Bombs — MASSIVE RADIATING BLAST WAVE (+55% reach, triple concentric shockwaves, harms everyone in scope!)
  const detonateBomb = (b) => {
    const def = BOMB_CATALOG[b.type] || BOMB_CATALOG.frag;
    const rad = Math.round((def.radius || 165) * 1.55 * boomSize);
    askFreeze(TUNE.freezeBlast);
    if (b.type !== "plasma") sound.playExplosion(true);
    if (lvl.grids) { if (b.type !== "glue" && b.type !== "cryo" && b.type !== "emp") blastGrids(lvl, b.x, b.y, Math.min(150, rad * 0.5), fx); hears(lvl, b.x, b.y, 900); }
    fx.addShockwave(b.x, b.y, rad * 0.55, "#ffffff");
    fx.addShockwave(b.x, b.y, rad * 0.95, def.color);
    fx.addShockwave(b.x, b.y, rad * 1.28, def.color);
    fx.burstSparks(b.x, b.y, 32, def.color);
    fx.shake(b.type === "frag" || b.type === "plasma" ? 18 : 13, 0.36);
    rumbleGamepad(0.72, 0.62, 220);

    if (b.type === "frag") {
      fx.burstDebris(b.x, b.y, 26, ["#ff5c4d", "#ffae36", "#ffd166", "#3d4652"]);
      fx.addPopup(b.x, b.y - 28, "💥 FRAG BLAST!", "#ff6b57", 19);
      for (const c of state.level.crates) {
        if (c.broken) continue;
        if (Math.hypot(c.x + c.w * 0.5 - b.x, c.y + c.h * 0.5 - b.y) <= rad) {
          c.broken = true;
          sound.playCrateBreak();
          spawnCrateDrops(c, state.level.pickups);
        }
      }
      if (state.level.explosiveBarrels) {
        for (const bar of state.level.explosiveBarrels) {
          if (bar.exploded) continue;
          if (Math.hypot(bar.x + bar.w * 0.5 - b.x, bar.y + bar.h * 0.5 - b.y) <= rad) {
            detonateBarrel(bar);
          }
        }
      }
      if (state.level.safes) {
        for (const sf of state.level.safes) {
          if (!sf.cracked && Math.hypot(sf.x + sf.w * 0.5 - b.x, sf.y + sf.h * 0.5 - b.y) <= rad) {
            hitSecretSafe(sf, 3);
          }
        }
      }
      if (state.level.destructibles) {
        for (const prop of state.level.destructibles) {
          if (!prop.broken && Math.hypot(prop.x + prop.w * 0.5 - b.x, prop.y + prop.h * 0.5 - b.y) <= rad) {
            hitDestructibleProp(prop, 3);
          }
        }
      }
    } else if (b.type === "cryo") {
      fx.burstSparks(b.x, b.y, 32, "#7eefff");
      fx.burstDebris(b.x, b.y, 18, ["#b8fbff", "#5ceeff", "#1ca3e8", "#ffffff"]);
      fx.addPopup(b.x, b.y - 28, "❄ CRYO FREEZE!", "#7eefff", 19);
    } else if (b.type === "emp") {
      fx.burstSparks(b.x, b.y, 36, "#d580ff");
      fx.addShockwave(b.x, b.y, rad * 1.15, "#5ceeff");
      fx.addPopup(b.x, b.y - 28, "⚡ EMP SHOCK!", "#e2a8ff", 19);
      // Erase all enemy bullets within EMP radius!
      for (let pi = state.projectiles.length - 1; pi >= 0; pi--) {
        const pr = state.projectiles[pi];
        if (!pr.friendly && Math.hypot(pr.x - b.x, pr.y - b.y) <= rad + 55) {
          fx.burstSparks(pr.x, pr.y, 6, "#5ceeff");
          state.projectiles.splice(pi, 1);
        }
      }
    } else if (b.type === "napalm") {
      fx.burstDebris(b.x, b.y, 24, ["#ff9f2e", "#ff5c4d", "#ffd166", "#5e1c0e"]);
      fx.addPopup(b.x, b.y - 28, "🔥 NAPALM BLAZE!", "#ffae36", 19);
      state.firePools.push({
        x: b.x,
        y: GROUND_Y - 2,
        radius: 155,
        life: def.poolDur || 5.2,
        maxLife: def.poolDur || 5.2,
        tickTimer: 0
      });
    } else if (b.type === "plasma") {
      // Violet-Cyan Singularity Plasma Vortex: pulls thugs inward, shatters crates & melts bosses!
      fx.burstSparks(b.x, b.y, 26, "#e879f9");
      fx.shake(9, 0.5); fx.addMagic("vortex", b.x, b.y - 26, rad * 2, 1.35); sound.playVortex();
      for (const en of state.enemies) if (!en.dead && en.type !== "turret" && Math.abs(en.cx - b.x) <= rad * 1.15 && Math.abs(en.cy - b.y) <= rad) en.vx = (b.x - en.cx) * 3.4; // everybody slides toward the middle
      fx.addPopup(b.x, b.y - 30, "PLASMA VORTEX!", "#f0abfc", 21);
      for (const c of state.level.crates) {
        if (c.broken) continue;
        if (Math.hypot(c.x + c.w * 0.5 - b.x, c.y + c.h * 0.5 - b.y) <= rad) {
          c.broken = true;
          sound.playCrateBreak();
          spawnCrateDrops(c, state.level.pickups);
        }
      }
      if (state.level.explosiveBarrels) {
        for (const bar of state.level.explosiveBarrels) {
          if (!bar.exploded && Math.hypot(bar.x + bar.w * 0.5 - b.x, bar.y + bar.h * 0.5 - b.y) <= rad) {
            detonateBarrel(bar);
          }
        }
      }
      if (state.level.destructibles) {
        for (const prop of state.level.destructibles) {
          if (!prop.broken && Math.hypot(prop.x + prop.w * 0.5 - b.x, prop.y + prop.h * 0.5 - b.y) <= rad) {
            hitDestructibleProp(prop, 4);
          }
        }
      }
      for (const en of state.enemies) {
        if (en.dead) continue;
        const dist = Math.hypot(en.cx - b.x, en.cy - b.y);
        if (dist <= rad + 65 && dist > 16) {
          en.x += (b.x - en.cx) * 0.45;
        }
      }
    } else if (b.type === "glue") {
      // Glossy Amber Sticky Glue Bomb: immobilizes enemies (4.8s) AND sticks bosses briefly (1.75s) while they struggle!
      fx.burstDebris(b.x, b.y, 34, ["#ffd84d", "#ffb703", "#fff3b0", "#e09f3e"]);
      fx.addShockwave(b.x, b.y, rad, "#ffd84d");
      fx.addPopup(b.x, b.y - 28, "🟡 GLUE SPLAT!", "#ffe066", 20);
    }

    // Apply unique bomb damage & status effects to every enemy in blast radius!
    for (const en of state.enemies) {
      if (en.dead) continue;
      if (Math.hypot(en.cx - b.x, en.cy - b.y) <= rad) {
        if (b.type === "cryo") en.applyStatus("freeze", def.freezeDur || 4.5);
        if (b.type === "emp") en.dazed = false, en.applyStatus("stun", def.stunDur || 4.0);
        if (b.type === "napalm") en.applyStatus("burn", def.burnDur || 4.5);
        if (b.type === "glue") en.applyStatus("glue", def.glueDur || 4.8);
        const dmg = b.type === "emp" && en.isRobotic ? (def.robotDamage || 6) : (def.damage || 3);
        const killed = en.damage(dmg, en.cx >= b.x ? 1 : -1, fx);
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 16, `${def.shortName} KO!`);
          spawnEnemyLootDrop(en);
        }
      }
    }

    // Apply bomb impact to Mid-Boss & Final Boss (EMP 2× bot, Plasma massive 9 DMG, Glue sticks them for a beat!)
    if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead) {
      if (Math.hypot(state.miniBoss.cx - b.x, state.miniBoss.cy - b.y) <= rad + 115) {
        if (b.type === "glue") {
          const gd = def.bossGlueDur || 1.75;
          state.miniBoss.glueTimer = Math.max(state.miniBoss.glueTimer || 0, gd);
          state.miniBoss.glueMaxTimer = gd;
          fx.addPopup(state.miniBoss.cx, state.miniBoss.y - 18, "🟡 BOSS GLUED!", "#ffe066", 20);
        }
        const mbDmg = b.type === "plasma" ? 9 : b.type === "emp" ? 8 : b.type === "frag" ? 6 : b.type === "glue" ? 2 : 4;
        if (state.miniBoss.damage(mbDmg, fx)) {
          handleMiniBossDefeated();
        }
      }
    }
    if (state.boss && state.boss.active && !state.boss.dead) {
      if (Math.hypot(state.boss.cx - b.x, state.boss.cy - b.y) <= rad + 85) {
        if (b.type === "glue") {
          const gd = def.bossGlueDur || 1.75;
          state.boss.glueTimer = Math.max(state.boss.glueTimer || 0, gd);
          state.boss.glueMaxTimer = gd;
          fx.addPopup(state.boss.cx, state.boss.y - 18, "🟡 BOSS GLUED!", "#ffe066", 20);
        }
        const bDmg = b.type === "plasma" ? 9 : b.type === "emp" ? 6 : b.type === "frag" ? 4 : b.type === "glue" ? 2 : 3;
        if (state.boss.damage(bDmg, fx)) {
          handleBossDefeated();
        }
      }
    }
  };

  for (let bi = state.bombs.length - 1; bi >= 0; bi--) {
    const b = state.bombs[bi];
    b.vy += 1280 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += b.spin * dt;
    b.fuse -= dt;

    let hitNow = b.fuse <= 0 || b.y >= GROUND_Y - 12 || Boolean(lvl.grids && solidAt(lvl, b.x, b.y));
    if (!hitNow) {
      for (const en of state.enemies) {
        if (!en.dead && Math.hypot(en.cx - b.x, en.cy - b.y) < 44) { hitNow = true; break; }
      }
    }
    if (!hitNow && state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && aabbOverlap({ x: b.x - 16, y: b.y - 16, w: 32, h: 32 }, state.miniBoss)) {
      hitNow = true;
    }
    if (!hitNow && state.boss && state.boss.active && !state.boss.dead && aabbOverlap({ x: b.x - 16, y: b.y - 16, w: 32, h: 32 }, state.boss)) {
      hitNow = true;
    }

    if (hitNow) {
      b.y = Math.min(b.y, GROUND_Y - 12);
      detonateBomb(b);
      state.bombs.splice(bi, 1);
    }
  }

  // Update Active Blazing Napalm Fire Pools on the street!
  for (let fi = state.firePools.length - 1; fi >= 0; fi--) {
    const fp = state.firePools[fi];
    fp.life -= dt;
    if (fp.life <= 0) {
      state.firePools.splice(fi, 1);
      continue;
    }
    fp.tickTimer += dt;
    if (fp.tickTimer >= 0.45) {
      fp.tickTimer = 0;
      for (const en of state.enemies) {
        if (en.dead) continue;
        if (Math.abs(en.cx - fp.x) <= fp.radius && en.y + en.h >= GROUND_Y - 36) {
          en.applyStatus("burn", 3.5);
        }
      }
      if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && Math.abs(state.miniBoss.cx - fp.x) <= fp.radius + 90) {
        if (state.miniBoss.damage(1, fx)) handleMiniBossDefeated();
      }
      if (state.boss && state.boss.active && !state.boss.dead && Math.abs(state.boss.cx - fp.x) <= fp.radius + 60) {
        if (state.boss.damage(1, fx)) handleBossDefeated();
      }
    }
  }

  // Update Mid-Level Mini-Boss (Giant 2× Ratini Scrap-Mech or Chapter Mid-Boss!)
  if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead) {
    const mb = state.miniBoss;
    if ((mb.glueTimer || 0) > 0) {
      mb.glueTimer = Math.max(0, mb.glueTimer - dt);
      if (mb.vx !== undefined) mb.vx = 0;
      if (Math.random() < 0.25) fx.burstDebris(mb.cx, mb.cy, 2, ["#ffd84d", "#ffb703"]);
      if (mb.glueTimer <= 0) {
        sound.playBossRoar();
        fx.burstDebris(mb.cx, mb.cy, 22, ["#ffd84d", "#ffb703", "#fff3b0"]);
        fx.addShockwave(mb.cx, mb.cy, 110, "#ffd84d");
        fx.addPopup(mb.cx, mb.y - 18, "💥 BROKE FREE!", "#ffe066", 20);
      }
    } else {
      runBoss(mb, dt, bossTarget(mb), state.projectiles, state.shockwaves, fx, HITS.n);
    }
    ui.bossBarFill.style.width = `${(mb.hp / mb.maxHp) * 100}%`;
    if (!mb.isInIntro) {
      // Allow the player to cleanly PASS RIGHT PAST Ratini when he closes in!
      // Running directly past him, dashing, crouching under his legs, or leaping past grants slip-through grace!
      const closeToMb = Math.abs(p.footX - mb.cx) < 145;
      const pushingPast = Math.abs(p.vx) > 95 && Math.sign(p.vx) === Math.sign(mb.cx - p.footX);
      if (closeToMb && (p.dashTimer > 0 || p.crouching || !p.onGround || pushingPast)) {
        if (p.passThroughTimer <= 0.05) {
          fx.burstDust(p.footX, p.footY, 5, "#d8cfc2");
        }
        p.passThroughTimer = Math.max(p.passThroughTimer || 0, 0.52);
      }
      const coreBox = { x: mb.x + mb.w * 0.28, y: mb.y + 42, w: mb.w * 0.44, h: mb.h - 76 };
      if ((p.passThroughTimer || 0) <= 0 && aabbOverlap(p.hitbox, coreBox)) {
        const dir = p.footX < mb.cx ? -1 : 1;
        if (!ramming(mb)) bumpHero(p, dir); else if (p.takeDamage(1, dir, fx)) { p.hurtBy = "boss";
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    }
  }

  if (state.miniBossLocked && state.miniBoss instanceof RatiniMiniBoss && !state.miniBoss.dead && !state.miniBoss.isInIntro) ratiniTalks(dt, state.miniBoss.hp / state.miniBoss.maxHp);

  // === SERGEANT SOCRATES RATINI-BOSS BAZOOKA & BOMB DROP ASSIST! ===
  // When fighting Ratini's giant Titan Mech, Socrates charges in with a Heavy Bazooka (10 rockets), extra Bombs & a Med-Pack!
  const inRatiniFight = Boolean(state.miniBossLocked && state.miniBoss && !state.miniBoss.dead && !state.miniBoss.isInIntro);
  if (inRatiniFight && !state.ratiniAssistUsed && !state.rescueAlly && p.hp > 0 && (p.hp <= 2 || state.miniBoss.hp <= state.miniBoss.maxHp * 0.85)) {
    state.ratiniAssistUsed = true;
    const allyId = isOpen("socrates") && state.selectedHero !== "socrates" ? "socrates" : "cockatoo";
    if (!isOpen("socrates")) neighborsHelp(["bazooka", "medkit"]); else {
    const allyName = HERO_ROSTER[allyId]?.name?.toUpperCase() || "SERGEANT SOCRATES";
    const mbBossLabel = state.levelIndex === 0 ? "that overgrown rat" : "that Syndicate brute";
    const line = allyId === "socrates"
      ? `Hold the line, soldier! Catch this BAZOOKA and extra BOMBS — blow ${mbBossLabel} sky-high!`
      : `Socrates sent over his heavy BAZOOKA and extra BOMBS — light ${mbBossLabel} up!`;
    state.rescueAlly = {
      heroId: allyId,
      x: state.cameraX - 55,
      y: GROUND_Y,
      vx: 560,
      vy: 0,
      facing: 1,
      phase: "enter",
      timer: 1.45,
      delivered: false,
      isBazookaDrop: true,
      line
    };
    sound.playPowerup();
    showBanner("SOCRATES SUPPLY DROP!", `${allyName} IS BRINGING A BAZOOKA + BOMBS!`, 2.8);
    voices.speakLine(`rescue_bazooka_${allyId}${state.levelIndex ? "_2" : ""}`, line, allyId);
    }
  }

  // === ONCE-PER-RUN FEATHERED FREEDOM FIGHTER RESCUE ASSIST ===
  // When player drops to critical health (<= 2 HP), another playable hero swoops in with a Health Pack!
  if (!state.rescueUsed && !state.rescueAlly && p.hp > 0 && p.hp <= 1) {
    state.rescueUsed = true;
    const others = openHeroes().filter((id) => id !== state.selectedHero);
    if (!others.length) neighborsHelp(["medkit"]); else {
    const allyId = others[Math.floor(Math.random() * others.length)];
    const rescueLines = {
      cockatoo: "Need a lift, partner? Catch this Health Pack!",
      petra: "Hang in there—catch this Med-Pack and get back in the fight!",
      socrates: "On your feet, soldier! Patch yourself up with this Med-Pack!",
      betto: "Pro tip: if you don't run out of health, you stay alive! Catch this Med-Pack!"
    };
    const allyName = HERO_ROSTER[allyId]?.name?.toUpperCase() || "ALLY";
    state.rescueAlly = {
      heroId: allyId,
      x: state.cameraX - 55,
      y: GROUND_Y,
      vx: 540,
      vy: 0,
      facing: 1,
      phase: "enter", // 'enter' | 'deliver' | 'leave'
      timer: 1.35,
      delivered: false,
      isBazookaDrop: false,
      line: rescueLines[allyId]
    };
    sound.playPowerup();
    showBanner("FREEDOM FIGHTER RESCUE!", `${allyName} IS BRINGING A HEALTH PACK!`, 2.6);
    voices.speakLine(`rescue_${allyId}`, rescueLines[allyId], allyId);
    }
  }

  if (state.rescueAlly) {
    const ally = state.rescueAlly;
    const stopX = Math.max(state.cameraX + 90, Math.min(state.cameraX + 1140, p.footX - 92));
    if (ally.phase === "enter") {
      ally.x += 540 * dt;
      ally.facing = p.footX >= ally.x ? 1 : -1;
      if (Math.random() < 0.45) fx.burstSparks(ally.x, ally.y - 36, 2, ally.isBazookaDrop ? "#ffae36" : "#67e878");
      if (ally.x >= stopX) {
        ally.x = stopX;
        ally.phase = "deliver";
        ally.timer = 1.45;
        if (!ally.delivered) {
          ally.delivered = true;
          const dropX = Math.max(state.cameraX + 75, Math.min(state.cameraX + 1185, (ally.x + p.footX) * 0.5));
          const dropY = GROUND_Y;
          if (ally.isBazookaDrop) {
            state.level.pickups.push(
              { x: dropX, y: dropY, kind: "bazooka" },
              { x: dropX - 56, y: dropY, kind: "medkit" }
            );
            sound.playPowerup();
            fx.addShockwave(dropX, dropY - 22, 92, "#ffae36");
            fx.burstSparks(dropX, dropY - 22, 24, "#ffd166");
            fx.addPopup(dropX, dropY - 46, "🚀 BAZOOKA + BOMBS + MEDKIT!", "#ffd166", 19);
          } else {
            state.level.pickups.push({ x: dropX, y: dropY, kind: "medkit" });
            sound.playPickup(true);
            fx.addShockwave(dropX, dropY - 20, 76, "#67e878");
            fx.burstSparks(dropX, dropY - 20, 18, "#8bf299");
            fx.addPopup(dropX, dropY - 42, "+HEALTH PACK DROPPED!", "#67e878", 18);
          }
        }
      }
    } else if (ally.phase === "deliver") {
      ally.facing = p.footX >= ally.x ? 1 : -1;
      ally.timer -= dt;
      if (ally.timer <= 0) {
        ally.phase = "leave";
        ally.facing = -1;
        ally.vx = -560;
        ally.vy = -520;
        sound.playJump(true);
        fx.burstFeathers(ally.x, ally.y - 40, 14, HERO_ROSTER[ally.heroId]?.featherPalette || ["#ffd166"]);
      }
    } else if (ally.phase === "leave") {
      ally.x += ally.vx * dt;
      ally.y += ally.vy * dt;
      ally.vy += 1250 * dt;
      if (ally.x < state.cameraX - 180 || ally.y > 820) {
        state.rescueAlly = null;
      }
    }
  }

  // === FULL 3-TEAMMATE SQUAD RELIEF DURING FINAL BOSS FIGHTS! ===
  // All 3 other Freedom Fighters rush in together to drop Medkits, Bazooka+Plasma/Glue Bombs & a Flamethrower, plus fire covering bursts!
  const triggerFullSquadRelief = (waveNum) => {
    state.squadReliefWave = waveNum;
    const teammates = openHeroes().filter((id) => id !== state.selectedHero);
    const reliefDrops = ["medkit", "bazooka", (WHERE[state.levelIndex] || ["flamethrower"])[0]];
    const reliefLines = {
      cockatoo: "Hang tough! Squad relief coming in hot!",
      petra: "Freedom Fighters together — catch this gear!",
      socrates: "Reinforcements have landed, soldier! Light 'em up!",
      betto: "Teamwork makes the beak work! Catch this supply drop!"
    };
    const dropLabels = {
      medkit: "+2 HEALTH PACK DROPPED!",
      bazooka: "🚀 BAZOOKA + PLASMA & GLUE BOMBS!",
      flamethrower: "MIST BLASTER SUPPLY DROP!", ...Object.fromEntries(Object.entries(GUNS).map(([k, g]) => [k, `${g.name}!`]))
    };
    teammates.forEach((heroId, idx) => {
      const targetOffset = 155 + idx * 145;
      state.squadRelief.push({
        heroId,
        x: state.cameraX - 80 - idx * 45,
        y: heroId === "socrates" ? GROUND_Y - 72 : GROUND_Y,
        flying: heroId === "socrates",
        facing: 1,
        delay: idx * 0.42,
        phase: "enter",
        stopX: Math.min(state.cameraX + 560, state.cameraX + targetOffset),
        dropKind: reliefDrops[idx % reliefDrops.length],
        dropLabel: dropLabels[reliefDrops[idx % reliefDrops.length]],
        line: reliefLines[heroId] || "We've got your back!",
        delivered: false,
        shotsLeft: 2,
        shotTimer: 0.32,
        holdTimer: 1.55
      });
    });
    sound.playPowerup();
    showBanner("🦅 FULL SQUAD RELIEF!", teammates.length > 2 ? "ALL 3 TEAMMATES ARE RUSHING IN WITH MEDKITS, BAZOOKA & A NEW GUN!" : "YOUR TEAM IS RUSHING IN WITH SUPPLIES!", 3.2);
    voices.speakLine(`squad_relief_${teammates[0] || "socrates"}`, "Freedom Fighters, converge on the boss! Drop supplies and lay down covering fire!", teammates[0] || "socrates");
  };

  const inFinalBossFight = Boolean(state.arenaLocked && state.boss && state.boss.active && !state.boss.dead && !state.boss.isInIntro && p.hp > 0);
  if (inFinalBossFight) {
    if (state.squadReliefWave === 0 && (state.boss.hp <= state.boss.maxHp * 0.72 || p.hp <= Math.ceil(p.maxHp * 0.55))) {
      triggerFullSquadRelief(1);
    } else if (state.squadReliefWave === 1 && state.squadRelief.length === 0 && state.boss.hp <= state.boss.maxHp * 0.35 && p.hp <= Math.ceil(p.maxHp * 0.65)) {
      triggerFullSquadRelief(2);
    }
  }

  for (let si = state.squadRelief.length - 1; si >= 0; si--) {
    const mate = state.squadRelief[si];
    if (mate.delay > 0) {
      mate.delay -= dt;
      continue;
    }
    if (mate.phase === "enter") {
      mate.x += 520 * dt;
      mate.facing = 1;
      if (mate.flying && Math.random() < 0.45) fx.burstSparks(mate.x, mate.y + 8, 2, "#ffae36");
      if (mate.x >= mate.stopX) {
        mate.x = mate.stopX;
        mate.phase = "support";
        if (!mate.delivered) {
          mate.delivered = true;
          const dropX = Math.max(state.cameraX + 90, Math.min(state.cameraX + 1140, mate.x + 28));
          state.level.pickups.push({ x: dropX, y: GROUND_Y, kind: mate.dropKind });
          sound.playPickup(true);
          fx.addShockwave(dropX, GROUND_Y - 22, 76, mate.dropKind === "flamethrower" ? "#5cc8ff" : mate.dropKind === "bazooka" ? "#ffd166" : "#67e878");
          fx.addPopup(dropX, GROUND_Y - 46, mate.dropLabel, "#ffd166", 17);
        }
      }
    } else if (mate.phase === "support") {
      const targetX = state.boss && !state.boss.dead ? state.boss.cx : state.cameraX + 950;
      const targetY = state.boss && !state.boss.dead ? state.boss.cy : GROUND_Y - 120;
      mate.facing = targetX >= mate.x ? 1 : -1;
      mate.shotTimer -= dt;
      if (mate.shotsLeft > 0 && mate.shotTimer <= 0 && state.boss && !state.boss.dead) {
        mate.shotsLeft -= 1;
        mate.shotTimer = 0.42;
        const dx = targetX - mate.x;
        const dy = targetY - (mate.y - 68);
        const len = Math.max(1, Math.hypot(dx, dy));
        state.projectiles.push({
          friendly: true,
          x: mate.x + mate.facing * 26,
          y: mate.y - 68,
          vx: (dx / len) * 900,
          vy: (dy / len) * 900,
          r: 7,
          damage: 2,
          color: mate.heroId === "petra" ? "#ff6ec7" : mate.heroId === "socrates" ? "#ffd166" : "#5ceeff",
          isBullet: true,
          magic: mate.heroId === "petra" ? "ribbon" : mate.heroId === "socrates" ? "orb" : mate.heroId === "betto" ? "curl" : "wind",
          life: 1.4
        });
        sound.playMagic(mate.heroId === "petra" ? "ribbon" : mate.heroId === "socrates" ? "orb" : mate.heroId === "betto" ? "curl" : "wind");
      }
      mate.holdTimer -= dt;
      if (mate.holdTimer <= 0) {
        mate.phase = "leave";
        mate.facing = -1;
        fx.burstFeathers(mate.x, mate.y - 45, 10, HERO_ROSTER[mate.heroId]?.featherPalette || ["#ffd166"]);
      }
    } else if (mate.phase === "leave") {
      mate.x -= 560 * dt;
      if (mate.flying) mate.y -= 120 * dt;
      if (mate.x < state.cameraX - 180) {
        state.squadRelief.splice(si, 1);
      }
    }
  }

  updateStorm(dt, (state.level.meta && state.level.meta.theme) || "city", !state.level.isHallway, Boolean((state.boss && state.boss.active && !state.boss.dead) || (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead)));

  // Update Cinematic Boss Defeat Sequences (Shattered Mechs, Fleeing Villains, Spiraling Wasp, Heavy Crash-Falls!)
  for (let di = state.bossDefeats.length - 1; di >= 0; di--) {
    const seq = state.bossDefeats[di];
    seq.t += dt;
    seq.life -= dt;
    if (seq.style === "ratini_flee") {
      if (seq.t < 0.4 && Math.random() < 0.6) fx.burstSparks(seq.mechX + (Math.random() - 0.5) * 160, GROUND_Y - 120 - Math.random() * 200, 5, "#ffae36");
      if (seq.t > 0.4 && !seq.jumped) { seq.jumped = true; sound.playExplosion(false); fx.addShockwave(seq.mechX, GROUND_Y - 260, 110, "#ffd166"); }
      if (seq.t > 1.2 && !seq.landed) { seq.landed = true; fx.burstDust(seq.landX, GROUND_Y, 10, "#d8cfc2"); }
      if (seq.t > 1.35 && !seq.crashed) {
        seq.crashed = true;
        const hx = seq.mechX + seq.facing * -170; // it goes over on its back
        sound.playExplosion(true); fx.shake(20, 0.5);
        fx.burstDust(hx, GROUND_Y, 34, "#d8cfc2"); fx.addShockwave(hx, GROUND_Y - 20, 200, "#ffae36");
        fx.burstDebris(hx, GROUND_Y - 40, 40, ["#7a5436", "#d9a234", "#4a535e", "#ff7b1a"]);
      }
      if (seq.crashed && Math.random() < 0.3) fx.burstSparks(seq.mechX - seq.facing * (60 + Math.random() * 220), GROUND_Y - 40, 3, "#ff9f2e");
      if (seq.t > 1.3) { seq.x += 390 * dt; if (Math.random() < 0.3) fx.burstDust(seq.x - 20, GROUND_Y, 2, "#d8cfc2"); }
      else seq.x = seq.landX;
    } else if (seq.style === "flee_run") {
      seq.x += seq.vx * dt;
      if (Math.random() < 0.35) fx.burstDust(seq.x - 16, GROUND_Y, 2, "#d8cfc2");
    } else if (seq.style === "wasp_flyaway") {
      seq.x += seq.vx * dt;
      seq.y += seq.vy * dt;
      if (Math.random() < 0.5) fx.burstSparks(seq.x, seq.y - 80, 4, "#ffae36");
    } else if (seq.style === "knockout") {
      const p = koPose(seq.t), hx = seq.x - seq.facing * p.back, big = SHEETS[seq.kind].scale;
      if (p.frame === 0 && Math.random() < 0.5) fx.burstSparks(hx, GROUND_Y - 200 * big, 3, "#ffd166");
      if (p.frame === 1 && Math.random() < 0.16) fx.burstDust(hx, GROUND_Y, 3, "#d8cfc2");
      if (p.frame === 2 && !seq.flung) { seq.flung = true; sound.playPunchSwing(); fx.burstDust(hx, GROUND_Y, 12, "#d8cfc2"); }
      if (p.frame === 3 && !seq.crashed) {
        seq.crashed = true; sound.playExplosion(big > 0.6); fx.shake(big > 0.6 ? 20 : 9, 0.42);
        fx.burstDust(hx - 70, GROUND_Y, 20, "#d8cfc2"); fx.burstDust(hx + 70, GROUND_Y, 20, "#d8cfc2"); fx.addShockwave(hx, GROUND_Y - 10, 210 * big, "#ffd166"); fx.burstDebris(hx, GROUND_Y - 20, 14, ["#6b6258", "#8a7f70", "#4a535e"]);
      }
      if (seq.crashed && !seq.again && seq.t > KO_TIME.bounce) { seq.again = true; sound.playCutSlam(false); fx.shake(6, 0.16); fx.burstDust(hx, GROUND_Y, 14, "#d8cfc2"); }
    } else if (seq.style === "chair_crash") {
      // Caliban's chair coughs, tips, drops like a stone and lies there smoking with him in it
      if (seq.t < 1.1) { seq.y += 14 * dt; if (Math.random() < 0.6) fx.burstSparks(seq.x + (Math.random() - 0.5) * 160, seq.y - 60 - Math.random() * 150, 4, "#ffae36"); if (Math.random() < 0.06) sound.playExplosion(false); }
      else if (!seq.landed) {
        seq.vy = (seq.vy || 60) + 1500 * dt; seq.y += seq.vy * dt;
        if (seq.y >= GROUND_Y + 6) {
          seq.y = GROUND_Y + 6; seq.hits = (seq.hits || 0) + 1; sound.playExplosion(seq.hits === 1); fx.shake(seq.hits === 1 ? 26 : 9, 0.5);
          fx.burstDust(seq.x, GROUND_Y, seq.hits === 1 ? 40 : 14, "#d8cfc2"); if (seq.hits === 1) { fx.addShockwave(seq.x, GROUND_Y - 20, 260, "#ffae36"); fx.burstDebris(seq.x, GROUND_Y - 60, 50, ["#7a5436", "#d9a234", "#4a535e", "#ff7b1a"]); }
          if (seq.hits >= 3) seq.landed = seq.t; else seq.vy = -330 / seq.hits;
        }
      } else if (Math.random() < 0.25) fx.burstSparks(seq.x + (Math.random() - 0.5) * 180, GROUND_Y - 50, 3, "#ff9f2e");
    } else {
      // Heavy crash-fall smoking sparks + pavement dust shock on impact!
      if (seq.t >= 0.52 && !seq.crashed) {
        seq.crashed = true;
        fx.shake(12, 0.28);
        fx.burstDust(seq.x + 65, GROUND_Y, 24, "#d8cfc2");
        fx.addShockwave(seq.x + 65, GROUND_Y - 12, 130, "#ffd166");
        sound.playExplosion(false);
      }
      if (Math.random() < 0.25) fx.burstSparks(seq.x + 40, GROUND_Y - 28, 2, "#ffae36");
    }
    if (seq.life <= 0) {
      state.bossDefeats.splice(di, 1);
    }
  }

  // Dr. Pinfeather can't keep quiet: a taunt when he drops in, one when he arms the floor, and more in between.
  if (state.boss.bossKind === "pinfeather" && state.boss.active && !state.boss.dead) {
    const b = state.boss; b.sayT = (b.sayT ?? 1.3) - dt;
    const say = (id, line) => { voices.speakLine(id, line, "pinfeather"); b.sayT = 9 + Math.random() * 3; };
    if (!voices.isSpeakerTalking("pinfeather") && !(voices.speechActiveTimer > 0) && !b.isInIntro) {
      if (b.state === "detonate" && b.step && b.sayT < 5.5) say("climb_1", PINFEATHER_LINES[1]);
      else if (b.sayT <= 0) { b.sayN = ((b.sayN ?? -1) + 1) % 3; say(...[["climb_4", PINFEATHER_LINES[4]], ["climb_2", PINFEATHER_LINES[2]], ["climb_boom", "Ka-boom! Oh, I love my job!"]][b.sayN]); b.backT = 3.2; }
      if (b.backT > 0 && (b.backT -= dt) <= 0) voices.sayCombatQuip(state.selectedHero, "boss", true); // and somebody always answers him
    }
  }

  // Update Final Boss (Mecha-Caliban MK-IV or Chapter Warlord)
  if (state.boss.active && !state.boss.dead) {
    if ((state.boss.glueTimer || 0) > 0) {
      state.boss.glueTimer = Math.max(0, state.boss.glueTimer - dt);
      if (state.boss.vx !== undefined) state.boss.vx = 0;
      if (Math.random() < 0.25) fx.burstDebris(state.boss.cx, state.boss.cy, 2, ["#ffd84d", "#ffb703"]);
      if (state.boss.glueTimer <= 0) {
        sound.playBossRoar();
        fx.burstDebris(state.boss.cx, state.boss.cy, 22, ["#ffd84d", "#ffb703", "#fff3b0"]);
        fx.addShockwave(state.boss.cx, state.boss.cy, 110, "#ffd84d");
        fx.addPopup(state.boss.cx, state.boss.y - 18, "💥 BROKE FREE!", "#ffe066", 20);
      }
    } else {
      runBoss(state.boss, dt, bossTarget(state.boss), state.projectiles, state.shockwaves, fx, HITS.n);
    }
    ui.bossBarFill.style.width = `${(state.boss.hp / state.boss.maxHp) * 100}%`;
    if (state.boss.state === "escaping" && ui.bossTitle) {
      ui.bossTitle.textContent = "🚀 EMPEROR CALIBAN — INITIATING ESCAPE THRUSTERS!";
    }

    // Kingpin Escape Arc completion: Caliban rockets off-screen & drops a Syndicate Escape Cache!
    if (state.boss.justFinishedEscape) {
      state.boss.justFinishedEscape = false;
      if (!state.econ) state.econ = createEconomyState();
      state.econ.vials += 35;
      syncCapsHud();
      addScore(1000, p.cx, p.y - 36, "🚀 CALIBAN ESCAPED! +35💧");
      showBanner("🚀 CALIBAN ROCKETS AWAY!", "HE ESCAPED TO THE SUBWAYS — +35💧 SYNDICATE CACHE CLAIMED!", 3.0);
      handleBossDefeated();
    }

    if (!state.boss.isInIntro && !state.boss.submerged) {
      const closeToBoss = Math.abs(p.footX - state.boss.cx) < 130;
      const pushingPastBoss = Math.abs(p.vx) > 95 && Math.sign(p.vx) === Math.sign(state.boss.cx - p.footX);
      if (closeToBoss && (p.dashTimer > 0 || p.crouching || !p.onGround || pushingPastBoss)) {
        p.passThroughTimer = Math.max(p.passThroughTimer || 0, 0.48);
      }
      const bossCore = { x: state.boss.x + state.boss.w * 0.25, y: state.boss.y + 34, w: state.boss.w * 0.5, h: state.boss.h - 60 };
      if ((p.passThroughTimer || 0) <= 0 && aabbOverlap(p.hitbox, bossCore)) {
        const dir = p.footX < state.boss.cx ? -1 : 1;
        if (!ramming(state.boss)) bumpHero(p, dir); else if (p.takeDamage(1, dir, fx)) { p.hurtBy = "boss";
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    }
  }

  // Update Boss Shockwaves
  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.x += sw.vx * dt;
    sw.life -= dt;
    if (sw.life <= 0) {
      state.shockwaves.splice(i, 1);
      continue;
    }
    if (aabbOverlap(p.hitbox, sw)) {
      if (p.takeDamage(1, Math.sign(sw.vx) || 1, fx)) { p.hurtBy = "wave";
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
      }
    }
  }

  // Where the magic lands it blooms. The mist blooms only now and then, there is so much of it.
  const landMagic = (pr) => { const K = pr.magic && KINDS[pr.magic]; if (!K || pr.isMortar || (pr.magic === "mist" && Math.random() < 0.6)) return; fx.addMagic(pr.magic, pr.x, pr.y, K.burst * (pr.size || 1)); };
  let aims = null; // who a seeking shot can bend toward, worked out once a frame and only if one is in the air
  const magicTargets = () => aims || (aims = [...state.enemies.filter((e) => !e.dead && !e.flankWaiting).map((e) => ({ id: e.id, x: e.cx, y: e.cy })), ...[state.boss, state.miniBoss].filter((b) => b && b.active && !b.dead).map((b) => ({ id: b.id, x: b.cx, y: b.cy }))]);
  const detonateMortar = (pr) => {
    const rad = (pr.blastRadius || 130) * boomSize;
    if (lvl.grids) { blastGrids(lvl, pr.x, pr.y, Math.min(120, rad * 0.7), fx); hears(lvl, pr.x, pr.y, 900); }
    askFreeze(TUNE.freezeBlast);
    if (pr.magic) { sound.playMagicBoom(); fx.addMagic(pr.magic, pr.x, pr.y, rad * 2.2, 0.62); fx.addShockwave(pr.x, pr.y, rad, "#a78bff"); fx.burstSparks(pr.x, pr.y, 26, "#c9b8ff"); }
    else { sound.playExplosion(true); fx.addShockwave(pr.x, pr.y, rad, "#ffb84d"); fx.burstDebris(pr.x, pr.y, 18, ["#ffb84d", "#ffd166", "#ff6b2b", "#4a515c"]); }
    fx.shake(12, 0.24);
    for (const c of state.level.crates) {
      if (c.broken) continue;
      if (Math.hypot(c.x + c.w * 0.5 - pr.x, c.y + c.h * 0.5 - pr.y) <= rad) {
        c.broken = true;
        spawnCrateDrops(c, state.level.pickups);
      }
    }
    for (const en of state.enemies) {
      if (en.dead) continue;
      if (Math.hypot(en.cx - pr.x, en.cy - pr.y) <= rad) {
        const killed = en.damage(pr.damage || 5, Math.sign(en.cx - pr.x) || 1, fx);
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 14, "BOOM!");
          spawnEnemyLootDrop(en);
        }
      }
    }
    const distToBox = (box, px, py) => {
      const cx = Math.max(box.x, Math.min(px, box.x + box.w));
      const cy = Math.max(box.y, Math.min(py, box.y + box.h));
      return Math.hypot(px - cx, py - cy);
    };
    if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && distToBox(state.miniBoss, pr.x, pr.y) <= rad + 24) {
      const killed = state.miniBoss.damage(pr.damage || 5, fx);
      bumpCombo();
      addScore(killed ? 1500 : 200, state.miniBoss.cx, state.miniBoss.y - 14, killed ? "SCRAPPED!" : "MORTAR!");
      if (killed) handleMiniBossDefeated();
    }
    if (state.boss.active && !state.boss.dead && distToBox(state.boss, pr.x, pr.y) <= rad + 28) {
      const killed = state.boss.damage(pr.damage || 5, fx);
      bumpCombo();
      addScore(killed ? 2500 : 220, state.boss.cx, state.boss.y - 14, killed ? "DESTROYED!" : "MORTAR!");
      if (killed) handleBossDefeated();
    }
  };

  // Update Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (!pr) continue; // beating a boss clears enemy shots mid-loop, so the list can get shorter

    // Special TNT Dynamite physics: arcs through air, lands & sizzles on the street with warning ring, then explodes!
    if (pr.isDynamite && !pr.friendly) {
      if (!pr.landed) {
        pr.vy += (pr.gravity || 1000) * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.spin = (pr.spin || 0) + dt * 11;
        if (Math.random() < 0.6) fx.burstSparks(pr.x, pr.y - 8, 1, "#ffd166");
        if (pr.y >= GROUND_Y - 10) {
          pr.y = GROUND_Y - 10;
          pr.vx = 0;
          pr.vy = 0;
          pr.landed = true;
          sound.playLand();
          fx.burstDust(pr.x, GROUND_Y, 8, "#cfc2b0");
        }
      } else {
        pr.fuseTimer = (pr.fuseTimer ?? pr.fuse ?? 0.9) - dt;
        if (Math.random() < 0.7) fx.burstSparks(pr.x + 18, pr.y - 4, 2, "#ffd166");
        if (pr.fuseTimer <= 0) {
          const rad = pr.blastRadius || 96;
          sound.playExplosion(true);
          fx.addShockwave(pr.x, GROUND_Y - 8, rad, "#ff5436");
          fx.burstDebris(pr.x, GROUND_Y - 10, 22, ["#ff3b30", "#ff9f2e", "#ffd166", "#3a404a"]);
          fx.shake(14, 0.28);
          if (Math.hypot(p.footX - pr.x, (p.y + p.h * 0.5) - (GROUND_Y - 12)) <= rad) {
            if (p.takeDamage(1, p.footX < pr.x ? -1 : 1, fx)) { p.hurtBy = "bomb";
              state.combo = 0;
              voices.sayCombatQuip(state.selectedHero, "hurt");
              syncHpHud();
              syncScoreHud();
            }
          }
          blastPlayer2((b) => Math.hypot(b.footX - pr.x, (b.y + b.h * 0.5) - (GROUND_Y - 12)) <= rad, pr.x);
          state.projectiles.splice(i, 1);
          continue;
        }
      }
      continue;
    }

    if (pr.special) moveGun(pr, dt, magicTargets(), state.projectiles, fx);
    else if (pr.magic) steerMagic(pr, dt, magicTargets());
    if (pr.gravity) pr.vy += pr.gravity * dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;

    if (lvl.grids) { // walls stop shots, and shots chip walls
      const wall = shotMeets(lvl, pr, pr.x - pr.vx * dt, pr.y - pr.vy * dt);
      if (wall) {
        pr.x = wall.x; pr.y = wall.y;
        if (pr.isMortar) detonateMortar(pr); else { const n = pr.friendly ? pr.damage ?? 2 : 1; wall.g.hit(wall.c, wall.r, n, fx); if (pr.friendly) { wall.g.hit(wall.c, wall.r - 1, n * 0.5, fx); wall.g.hit(wall.c, wall.r + 1, n * 0.5, fx); } }
        if (!(pr.piercing && !solidAt(lvl, wall.x, wall.y))) { if (pr.friendly) landMagic(pr); state.projectiles.splice(i, 1); continue; }
      }
    }

    // Gravity bombs/mortars/bouncing saw-gears & sludge barrels hit or bounce off the street!
    if (pr.gravity && pr.y >= GROUND_Y - 6) {
      pr.y = GROUND_Y - 6;
      if (pr.bounces && pr.bounces > 0) {
        pr.bounces--;
        pr.vy = -Math.max(260, Math.abs(pr.vy) * 0.72);
        fx.burstSparks(pr.x, GROUND_Y - 4, 8, pr.color || "#7eff4d");
        sound.playDeflect();
        continue;
      }
      if (pr.isMortar) {
        detonateMortar(pr);
      } else {
        sound.playExplosion(false);
        fx.addShockwave(pr.x, GROUND_Y, 68, pr.color || "#ff9f2e");
        fx.burstSparks(pr.x, GROUND_Y - 6, 12, "#ffd166");
        if (!pr.friendly) blastPlayer2((b) => Math.hypot(b.footX - pr.x, b.footY - GROUND_Y) < 62, pr.x);
        if (!pr.friendly && Math.hypot(p.footX - pr.x, p.footY - GROUND_Y) < 62) {
          if (p.takeDamage(1, p.footX < pr.x ? -1 : 1, fx)) { p.hurtBy = "bomb";
            state.combo = 0;
            syncHpHud();
            syncScoreHud();
          }
        }
      }
      state.projectiles.splice(i, 1);
      continue;
    }

    if (pr.life <= 0) {
      state.projectiles.splice(i, 1);
      continue;
    }

    const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
    if (!pr.friendly) {
      // Fair play: a shot that was fired off screen can't hurt you until you could see it coming for a third of a second
      const inView = pr.x > state.cameraX - 10 && pr.x < state.cameraX + 1290; if (pr.unseen === undefined) pr.unseen = inView ? 0 : 0.33; if (inView && pr.unseen > 0) pr.unseen -= dt;
      if (p.hp > 0 && pr.unseen <= 0 && aabbOverlap(p.hitbox, prBox)) {
        state.projectiles.splice(i, 1);
        if (p.takeDamage(1, Math.sign(pr.vx) || -1, fx)) { p.hurtBy = "shot";
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    } else {
      // Friendly blaster bullet, mortar shell, or piercing super bolt!
      let hit = false;
      const dmg = pr.damage ?? 2;

      // 0. Shoot explosive fuel barrels -> CHAIN-REACTION EXPLOSION!
      if (lvl.explosiveBarrels) {
        for (const b of lvl.explosiveBarrels) {
          if (b.exploded) continue;
          if (aabbOverlap(b, prBox)) {
            detonateBarrel(b);
            if (!pr.piercing) {
              hit = true;
              break;
            }
          }
        }
      }

      if (!hit && state.level.safes) {
        for (const sf of state.level.safes) {
          if (sf.cracked) continue;
          if (aabbOverlap(sf, prBox)) {
            if (pr.isMortar) {
              detonateMortar(pr);
              hit = true;
              break;
            }
            hitSecretSafe(sf, dmg);
            if (!pr.piercing) {
              hit = true;
              break;
            }
          }
        }
      }

      if (!hit && state.level.destructibles) {
        for (const prop of state.level.destructibles) {
          if (prop.broken) continue;
          if (aabbOverlap(prop, prBox)) {
            if (pr.isMortar) {
              detonateMortar(pr);
              hit = true;
              break;
            }
            hitDestructibleProp(prop, dmg);
            if (!pr.piercing) {
              hit = true;
              break;
            }
          }
        }
      }

      if (!hit) {
        for (const c of state.level.crates) {
        if (c.broken) continue;
        if (aabbOverlap(c, prBox)) {
          if (pr.isMortar) {
            detonateMortar(pr);
            hit = true;
            break;
          }
          c.broken = true;
          sound.playCrateBreak();
          fx.burstDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, 12, ["#9c6b3b", "#66401e", "#ffd166"]);
          spawnCrateDrops(c, state.level.pickups);
          addScore(50, c.x + 23, c.y - 10, "BLAST!");
          p.addSuper(6);
          if (!pr.piercing) {
            hit = true;
            break;
          }
        }
      }
      }

      if (!hit) {
        for (const en of state.enemies) {
          if (en.dead || en.flankWaiting || (pr.hitIds && pr.hitIds.has(en.id))) continue;
          if (aabbOverlap(en, prBox)) {
            if (pr.isMortar) {
              detonateMortar(pr);
              hit = true;
              break;
            }
            if (pr.hitIds) pr.hitIds.add(en.id);
            if (pr.isRocketFist) {
              fx.addShockwave(pr.x, pr.y, 74, "#ff9f2e");
              fx.burstSparks(pr.x, pr.y, 16, "#ffd166");
              fx.shake(7, 0.16);
              sound.playExplosion(false);
            }
            if (pr.setsBurn) {
              en.applyStatus("burn", 3.5);
            }
            if (pr.setsMist) en.applyStatus("mist", 3);
            if (pr.magic && (pr.pierceLeft > 0)) landMagic(pr);
            en.blockedShot = false;
            const killed = en.damage(dmg, Math.sign(pr.vx) || p.facing, fx, pr.isRocketFist ? "punch" : pr.piercing ? undefined : "bullet");
            if (!killed && (pr.special || pr.stun)) gunHit(pr, en, fx);
            if (en.blockedShot) { hit = true; break; }
            if (killed) {
              state.kills++;
              if (!pr.piercing) (pr.owner || p).addSuper(14);
              bumpCombo();
              addScore(en.scoreValue, en.cx, en.y - 12);
              spawnEnemyLootDrop(en);
              voices.sayCombatQuip(state.selectedHero, state.combo >= 3 ? "combo" : "kill");
              rumbleGamepad(0.45, 0.35, 110);
            } else {
              if (!pr.piercing) (pr.owner || p).addSuper(6);
              fx.addPopup(en.cx, en.y - 12, "HIT!", "#7df9ff", 14);
            }
            if (pr.pierceLeft > 0) { pr.pierceLeft--; continue; }
            if (!pr.piercing) {
              hit = true;
              break;
            }
          }
        }
      }
      if (!hit && state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && !(pr.hitIds && pr.hitIds.has(state.miniBoss.id)) && aabbOverlap(state.miniBoss, prBox)) {
        if (pr.isMortar) {
          detonateMortar(pr);
          hit = true;
        } else {
          if (pr.hitIds) pr.hitIds.add(state.miniBoss.id);
          const killed = state.miniBoss.damage(dmg, fx);
          if (!pr.piercing) (pr.owner || p).addSuper(6);
          bumpCombo();
          addScore(killed ? 1500 : 85, state.miniBoss.cx, state.miniBoss.y - 14, killed ? "SCRAPPED!" : "HIT!");
          if (killed) handleMiniBossDefeated();
          if (!pr.piercing) hit = true;
        }
      }
      if (!hit && state.boss.active && !state.boss.dead && !(pr.hitIds && pr.hitIds.has(state.boss.id)) && aabbOverlap(state.boss, prBox)) {
        if (pr.isMortar) {
          detonateMortar(pr);
          hit = true;
        } else {
          if (pr.hitIds) pr.hitIds.add(state.boss.id);
          const killed = state.boss.damage(dmg, fx);
          if (!pr.piercing) (pr.owner || p).addSuper(6);
          bumpCombo();
          addScore(
            killed ? 2500 : pr.isBullet ? 90 : 250,
            state.boss.cx,
            state.boss.y - 14,
            killed ? "DESTROYED!" : pr.isBullet ? "HIT!" : "CRITICAL!"
          );
          if (killed) handleBossDefeated();
          if (!pr.piercing) hit = true;
        }
      }
      if (hit) { landMagic(pr); state.projectiles.splice(i, 1); }
    }
  }

  // === 2-PLAYER LOCAL CO-OP UPDATE (P2 Movement, Combat, Pickups, Interactive Revive Circle & Shared Loot!) ===
  for (const m of MATES) {
    const p2 = state[m.key], p2Input = m.input; if (!p2) continue;
    if (p2.coopReviveTimer > 0) {
      // Interactive Co-Op Revive Circle: P1 standing within 98px fast-revives P2 in 1.8s for 80% HP + +250 Team Bonus!
      const p1Near = party().some((h) => h !== p2 && standing(h) && Math.hypot(h.footX - p2.footX, h.footY - p2.footY) <= 98);
      if (p1Near) {
        p2.coopReviveProgress = Math.min(1, (p2.coopReviveProgress || 0) + dt / 1.8);
      } else {
        p2.coopReviveProgress = Math.max(0, (p2.coopReviveProgress || 0) - dt * 0.4);
      }
      p2.coopReviveTimer = Math.max(0, p2.coopReviveTimer - dt);
      if (p2.coopReviveProgress >= 1 || p2.coopReviveTimer <= 0) {
        const fastRevived = p2.coopReviveProgress >= 1;
        p2.coopReviveTimer = 0;
        p2.coopReviveProgress = 0;
        p2.hp = Math.max(2, Math.ceil(p2.maxHp * (fastRevived ? 0.85 : 0.6)));
        p2.invulnTimer = 2.4;
        sound.playPowerup();
        fx.addShockwave(p2.footX, p2.y + 52, 115, fastRevived ? "#53eb8e" : "#ffd166");
        if (fastRevived) {
          addScore(250, p2.footX, p2.y - 32, "✚ TEAM REVIVE! +250");
        } else {
          fx.addPopup(p2.footX, p2.y - 28, `${m.tag} REVIVED!`, m.color, 16);
        }
      }
    } else {
      const p2ArenaBounds = activeArenaBounds || { left: Math.max(0, state.cameraX - 18), right: Math.min(lvlWorldW, state.cameraX + 1296) };
      const p2MoveInput = {
        left: p2Input.gpLeft,
        right: p2Input.gpRight,
        up: p2Input.gpUp,
        down: p2Input.gpDown,
        aimUp: p2Input.gpUp,
        lockAim: p2Input.gpLockAim,
        jumpHeld: p2Input.gpJumpHeld,
        dashHeld: p2Input.gpDashHeld,
        mouseAim: false,
        aimActive: p2Input.gpAimActive,
        aimX: p2Input.gpAimX,
        aimY: p2Input.gpAimY
      };
      p2MoveInput.floorTarget = p2MoveInput.down ? floorTargetFor(p2) : null;
      const p2x = p2.x, p2y = p2.y; p2.holdDown = Boolean(p2MoveInput.down);
      const p2In = walkDepth(p2, p2MoveInput, dt, lvl, depthApi);
      if (!p2In) p2.update(dt, p2MoveInput, ledges(lvl, p2), p2ArenaBounds, fx, lvl.ladders, lvlWorldW);
      if (lvl.grids && !p2In) heroMeetsBlocks(lvl, p2, p2x, p2y, fx, burst);
      const shotsBefore = state.projectiles.length;
      p2.realGun = Boolean(lvl.isHallway && !lvl.isRaid); if (p2Input.gpShoot && !p2In) p2.tryShoot(state.projectiles, fx);
      for (let si = shotsBefore; si < state.projectiles.length; si++) { state.projectiles[si].owner = p2; if (p2.zoff) state.projectiles[si].zo = p2.zoff; }

      // Gentle camera rubber-band: if P2 falls behind the camera edge, feather-warp right beside P1!
      if (p2.x < state.cameraX - 72 || p2.x > state.cameraX + 1340) {
        p2.x = Math.max(p2ArenaBounds.left + 20, Math.min(p2ArenaBounds.right - p2.w - 20, p.x - p.facing * 64 * (m.n - 1)));
        p2.y = p.y - 16;
        p2.vx = 0; p2.vy = 0;
        fx.burstFeathers(p2.footX, p2.y + 44, 10, p2.profile.featherPalette);
      }

      // P2 Shared Ground Pickups (Medkits heal P2 + +1 Team-Share HP for P1; Vials/Loot/Badges shared!)
      for (const pk of lvl.pickups) {
        if (pk.collected || pk.fall > 0) continue;
        const pkBox = { x: pk.x - 22, y: pk.y - 34, w: 44, h: 38 };
        if (!p2.deep && aabbOverlap(p2.hitbox, pkBox)) {
          pk.collected = true;
          sound.playPowerup();
          if (pk.kind === "part") {
            grabPart(pk);
          } else if (pk.kind === "hot") {
            grabHotLoot(pk);
          } else if (pk.kind === "medkit") {
            p2.hp = Math.min(p2.maxHp, p2.hp + 2);
            if (p.hp > 0 && p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 1); syncHpHud(); }
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} +2 HP (TEAM +1)`, "#53eb8e", 14);
          } else if (pk.kind === "shield") {
            p2.shieldCharges = Math.min(3, (p2.shieldCharges || 0) + 2);
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} SHIELD!`, "#5ceeff", 14);
          } else if (pk.kind === "rapid") {
            p2.rapidTimer = 12;
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} TRIPLE BLASTER!`, "#ffd166", 14);
          } else if (pk.kind === "mega") {
            p2.megaTimer = 12;
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} 2× POWER!`, "#ff6b57", 14);
          } else if (pk.kind === "badge") {
            state.badges = Math.min(5, state.badges + 1);
            if (ui.badgeValue) ui.badgeValue.textContent = `${state.badges}/5`;
            addScore(500, pk.x, pk.y - 20, `${m.tag} BADGE! +500`);
            syncScoreHud();
          } else if (pk.kind === "loot" && pk.itemDef) {
            if (!state.econ) state.econ = createEconomyState();
            addLootItem(state.econ, pk.itemDef, 1);
            celebrateCd(pk.itemDef);
            if (pk.bonusVials) state.econ.vials += pk.bonusVials;
            syncCapsHud();
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} LOOT: ${pk.itemDef.name}`, "#5ceeff", 13);
          } else if (pk.kind === "bomb" && pk.bombType) {
            if (!state.econ) state.econ = createEconomyState();
            state.econ.bombs[pk.bombType] = (state.econ.bombs[pk.bombType] || 0) + (pk.qty || 2);
            syncCapsHud();
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} +${pk.qty || 2} BOMBS!`, "#ffae36", 13);
          } else if (pk.kind === "bazooka") {
            p2.bazookaAmmo = (p2.bazookaAmmo || 0) + 10;
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} BAZOOKA (×10)!`, "#ffd166", 15);
          } else if (isGun(pk.kind)) {
            takeGun(p2, pk.kind); fx.addPopup(p2.footX, p2.y - 24, `${m.tag} ${GUNS[pk.kind].name}!`, "#ffd166", 15);
          } else if (pk.kind === "flamethrower") {
            p2.flamethrowerTimer = Math.max(p2.flamethrowerTimer || 0, 14);
            fx.addPopup(p2.footX, p2.y - 24, `${m.tag} MIST BLASTER!`, "#9fe8ff", 15);
          } else if (pk.kind === "repulsor") {
            p.repulsorCharges = (p.repulsorCharges || 0) + 3; // the blast belongs to Player 1, so it goes to the team
            p.repulsorCooldown = 0;
            fx.addPopup(p2.footX, p2.y - 24, "+3 TEAM REPULSOR BLASTS!", "#9ef7ff", 14);
          } else {
            const gain = state.econ && state.econ.hasPurifier ? 5 : 3;
            if (state.econ) { state.econ.vials += gain; syncCapsHud(); }
            p2.addSuper(12);
            addScore(100, pk.x, pk.y - 16, `${m.tag} +${gain} 💧`);
          }
        }
      }

      // P2 Talon Punch melee hits against enemies, crates, barrels & bosses!
      const p2Punch = p2.punchHitbox;
      if (p2Punch) {
        if (lvl.grids && punchGrids(lvl, p2, p2Punch, p2.profile.punchDamage || 1, fx, burst) && lvl.raid) hears(lvl, p2.footX, p2.footY - 50, 260);
        const p2Dmg = (p2.profile.punchDamage || 1) + (p2.bonusDamage || 0);
        for (const cr of lvl.crates) {
          if (cr.broken) continue;
          if (aabbOverlap(p2Punch, cr)) {
            cr.broken = true;
            sound.playCrateBreak();
            fx.burstDebris(cr.x + cr.w * 0.5, cr.y + cr.h * 0.5, 16, ["#8c6239", "#d4a373", "#ffd166"]);
            spawnCrateDrops(cr, lvl.pickups);
            addScore(100, cr.x + cr.w * 0.5, cr.y - 10, `${m.tag} SMASH!`);
          }
        }
        for (const eb of lvl.explosiveBarrels || []) {
          if (eb.exploded) continue;
          if (aabbOverlap(p2Punch, eb)) detonateBarrel(eb);
        }
        for (const en of state.enemies) {
          if (en.dead || en.flankWaiting || p2.punchHitIds.has(en.id)) continue;
          if (aabbOverlap(p2Punch, en)) {
            p2.punchHitIds.add(en.id);
            const killed = en.damage(quietHit(lvl, en, p2) ? 99 : p2Dmg, p2.facing, fx, "punch");
            p2.addSuper(killed ? 16 : 8);
            if (killed) {
              state.kills++;
              bumpCombo();
              addScore(en.scoreValue, en.cx, en.y - 12, `${m.tag} KO!`);
              spawnEnemyLootDrop(en);
            }
          }
        }
        if (state.miniBoss && state.miniBoss.active && !state.miniBoss.dead && !p2.punchHitIds.has(state.miniBoss.id) && aabbOverlap(p2Punch, state.miniBoss)) {
          p2.punchHitIds.add(state.miniBoss.id);
          const killed = state.miniBoss.damage(p2Dmg, fx);
          p2.addSuper(10);
          bumpCombo();
          addScore(killed ? 1500 : 100, state.miniBoss.cx, state.miniBoss.y - 14, killed ? `${m.tag} SCRAPPED!` : `${m.tag} HIT!`);
          if (killed) handleMiniBossDefeated();
        }
        if (state.boss && state.boss.active && !state.boss.dead && !p2.punchHitIds.has(state.boss.id) && aabbOverlap(p2Punch, state.boss)) {
          p2.punchHitIds.add(state.boss.id);
          const killed = state.boss.damage(p2Dmg, fx);
          p2.addSuper(10);
          bumpCombo();
          addScore(killed ? 2500 : 120, state.boss.cx, state.boss.y - 14, killed ? `${m.tag} VICTORY!` : `${m.tag} HIT!`);
          if (killed) handleBossDefeated();
        }
      }

      // P2 enemy contact & hostile projectile damage!
      if (p2.invulnTimer <= 0) {
        for (const en of state.enemies) {
          if (en.dead || en.flankWaiting || en.freezeTimer > 0 || en.stunTimer > 0) continue;
          if (aabbOverlap(p2.hitbox, en)) {
            const away = p2.footX < en.cx ? -1 : 1; if (ramming(en)) { p2.takeDamage(en.contactDamage || 1, away, fx); break; } bumpHero(p2, away);
          }
          const swing = en.punchHitbox;
          if (swing && aabbOverlap(p2.hitbox, swing)) {
            p2.takeDamage(en.contactDamage || 1, en.facing, fx);
            break;
          }
        }
        for (const big of [state.miniBoss, state.boss]) {
          if (!big || !big.active || big.dead || big.isInIntro || big.submerged) continue;
          const core = { x: big.x + big.w * 0.28, y: big.y + 40, w: big.w * 0.44, h: big.h - 70 };
          const slipping = p2.dashTimer > 0 || p2.crouching || !p2.onGround;
          if (!slipping && aabbOverlap(p2.hitbox, core)) { const away = p2.footX < big.cx ? -1 : 1; if (ramming(big)) p2.takeDamage(1, away, fx); else bumpHero(p2, away); }
        }
        for (const sw of state.shockwaves) {
          if (aabbOverlap(p2.hitbox, sw)) { p2.takeDamage(1, Math.sign(sw.vx) || 1, fx); break; }
        }
        for (const hz of lvl.hazards || []) {
          if (!isHazardActive(hz, state.time).active) continue;
          if (aabbOverlap(p2.hitbox, { x: hz.x + 6, y: hz.y - 96, w: hz.w - 12, h: 92 })) p2.takeDamage(1, 1, fx);
        }
        for (let pi = state.projectiles.length - 1; pi >= 0; pi--) {
          const pr = state.projectiles[pi];
          if (pr.friendly || pr.isDynamite) continue;
          const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
          if (aabbOverlap(p2.hitbox, prBox)) {
            p2.takeDamage(1, Math.sign(pr.vx) || -1, fx);
            state.projectiles.splice(pi, 1);
            break;
          }
        }
      }

      // Fell off the world: put P2 back beside P1.
      if (p2.y > 760) { p2.x = p.x; p2.y = p.y - 20; p2.vx = 0; p2.vy = 0; if (!DEV.on) p2.hp -= 1; p2.invulnTimer = 1.4; sound.playPlayerHurt(); }

      // P2 downed -> drops interactive Revive Circle (stand near 1.8s for instant 85% HP + +250, or 9s auto-revive)!
      if (p2.hp <= 0) {
        p2.hp = 0;
        p2.vx = 0; p2.vy = 0;
        p2.coopReviveTimer = 9.0;
        p2.coopReviveProgress = 0;
        sound.playExplosion(false);
        fx.addPopup(p2.footX, p2.y - 26, `${m.tag} DOWN! STAND NEAR TO REVIVE!`, "#ff6b6b", 15);
      }
    }
    syncP2Hud();
  }

  // Check player defeat (in 2P Co-Op, P2 can stand in P1's Revive Circle for 1.8s to revive P1!)
  if (p.coopReviveTimer > 0) {
    const p2Near = party().some((h) => h !== p && standing(h) && Math.hypot(h.footX - p.footX, h.footY - p.footY) <= 98);
    if (p2Near) {
      p.coopReviveProgress = Math.min(1, (p.coopReviveProgress || 0) + dt / 1.8);
    } else {
      p.coopReviveProgress = Math.max(0, (p.coopReviveProgress || 0) - dt * 0.4);
    }
    p.coopReviveTimer = Math.max(0, p.coopReviveTimer - dt);
    if (p.coopReviveProgress >= 1 || p.coopReviveTimer <= 0) {
      const fastRevived = p.coopReviveProgress >= 1;
      p.coopReviveTimer = 0;
      p.coopReviveProgress = 0;
      p.hp = Math.max(2, Math.ceil(p.maxHp * (fastRevived ? 0.85 : 0.6)));
      p.invulnTimer = 2.4;
      sound.playPowerup();
      fx.addShockwave(p.footX, p.y + 52, 115, fastRevived ? "#53eb8e" : "#5ceeff");
      if (fastRevived) {
        addScore(250, p.footX, p.y - 32, "✚ P1 IS BACK! +250");
      } else {
        fx.addPopup(p.footX, p.y - 28, "P1 REVIVED!", "#5ceeff", 16);
      }
      syncHpHud();
    }
  } else if (p.hp <= 0) {
    if (p.phoenixCore || (state.econ && state.econ.hasPhoenixCore)) {
      // Phoenix Auto-Revive Money-Sink Core saves the run & blasts all surrounding enemies back!
      p.phoenixCore = false;
      if (state.econ) state.econ.hasPhoenixCore = false;
      p.hp = Math.max(2, Math.ceil(p.maxHp * 0.7));
      p.invulnTimer = 2.2;
      sound.playVictory();
      triggerRepulsorBlast(false, true);
      showBanner("🔥 PHOENIX CORE ACTIVATED!", "EMERGENCY AUTO-REVIVE AT 70% HP + 360° REPULSOR BLAST!", 3.2);
      syncHpHud();
      syncPowerupHud();
    } else if (party().slice(1).some(standing)) {
      p.hp = 0;
      p.vx = 0; p.vy = 0;
      p.coopReviveTimer = 9.0;
      p.coopReviveProgress = 0;
      sound.playExplosion(false);
      fx.addPopup(p.footX, p.y - 26, "P1 DOWN! STAND NEAR TO REVIVE!", "#ff6b6b", 15);
      syncHpHud();
    } else {
      sound.playExplosion(false);
      sayWhatGotYou(); setMode("gameover");
      return;
    }
  }
  if (party().length > 1 && party().every((h) => h.coopReviveTimer > 0)) {
    sound.playExplosion(false);
    sayWhatGotYou(); setMode("gameover");
    return;
  }

  // Smooth Camera with Look-Ahead (midpoint tracking in 2P Co-Op!) or Dynamic Arena Lock
  let targetCamX;
  if (state.arenaLocked) {
    targetCamX = bArena.left;
  } else if (state.miniBossLocked) {
    targetCamX = mbArena.left;
  } else if (state.horde && state.horde.active && hArena) {
    targetCamX = hArena.left;
  } else if (p.coopReviveTimer <= 0 && party().slice(1).some((h) => h.coopReviveTimer <= 0)) { // the middle of the group
    const xs = party().filter((h) => h.coopReviveTimer <= 0).map((h) => h.x); targetCamX = (Math.min(...xs) + Math.max(...xs)) * 0.5 - 480 + p.facing * 60;
  } else {
    targetCamX = p.x - 420 + p.facing * 95;
  }
  targetCamX = Math.max(0, Math.min(lvlWorldW - 1280, targetCamX));
  state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 7.5);

  // HUD meters (Boost / Socrates Peg-Jet Fuel, Super Charge, Dynamic Chapter Progress!)
  const dashPct = p.characterId === "socrates"
    ? Math.max(0, Math.min(1, p.jetFuel / (p.jetMaxFuel || 1)))
    : Math.max(0, Math.min(1, 1 - p.dashCooldown / p.dashMaxCooldown));
  ui.dashFill.style.width = `${dashPct * 100}%`;
  if (ui.superFill) {
    const supPct = Math.max(0, Math.min(100, (p.superCharge / p.maxSuper) * 100));
    ui.superFill.style.width = `${supPct}%`;
    const isReady = supPct >= 100;
    if (ui.superRow) ui.superRow.classList.toggle("ready", isReady);
    if (ui.superReadyTag) ui.superReadyTag.classList.toggle("hidden", !isReady);
  }
  const progPct = Math.max(0, Math.min(100, (p.x / (bArena.triggerX + 450)) * 100));
  ui.progressFill.style.width = `${progPct}%`;
  syncPowerupHud();

  voices.update(dt);
  fx.update(dt);
}

// === PHONES AND TABLETS: switching apps, the Back button, and a screen that stays on ===
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) { lastTs = performance.now(); keepScreenOn(); return; }
  for (const k of ["left", "right", "up", "down", "shoot", "mouseShoot", "spaceJumpHeld", "dashHeld", "lockAim"]) input[k] = false;
  resetTouchInputs();
  if (state.mode === "playing" || state.mode === "interior") {
    if (state.mode === "playing" && !state.levelCleared && state.player && state.player.hp > 0) saveCampaignProgress(state); // the phone may close the page while you're away
    pauseReturnMode = state.mode;
    setMode("paused");
  }
});

let screenLock = null;
async function keepScreenOn() { // playing with a controller, nobody touches the screen, so phones would go dark
  try {
    if (!navigator.wakeLock || document.hidden || screenLock || state.mode === "title") return;
    screenLock = await navigator.wakeLock.request("screen");
    screenLock.addEventListener("release", () => { screenLock = null; });
  } catch { screenLock = null; }
}

// Android's Back button steps back one screen instead of throwing you out of the game.
let backArmed = false;
function armBackButton() {
  if (backArmed) return;
  try { history.pushState({ cc: 1 }, ""); backArmed = true; } catch { /* not allowed inside some frames */ }
}
window.addEventListener("popstate", () => {
  if (!backArmed) return;
  backArmed = false;
  const m = state.mode;
  if (credits.active) { credits.key("Escape"); armBackButton(); return; }
  if (m === "title") return; // the next Back leaves the page
  if (m === "ring") bout.pause();
  if (m === "playing") openPipboy(false, "FEATHER-PHONE // CITY OF ELLAY MAP", "map"); // Back again closes it
  else if (m === "interior") { if (state.interior && state.interior.activeNpc) closeDialogue(); else exitBuilding(); }
  else if (m === "pipboy") closePipboy();
  else if (m === "settings") closeSettings();
  else if (m === "jukebox") { jukebox.hide(); setMode(state.sky ? "playing" : "interior"); }
  else if (m === "lockpick") safeGame.handleKeyDown("Escape");
  else if (m === "story") finishStoryCutscene();
  else if (m === "paused") quitToTitle();
  else if (m === "scores" || m === "gameover" || m === "victory") setMode("title");
  if (state.mode !== "title") armBackButton();
});

// === MAIN ANIMATION LOOP ===
let lastTs = performance.now();

function frameLoop(ts) {
  if (state.mode === "ring") { lastTs = ts; requestAnimationFrame(frameLoop); return; } // the boxing match has the screen, the controllers and the processor to itself
  try {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    watchFrameRate(ts - lastTs);
    assets.wordBalloons = gameSettings.speechBubbles; setCrew(state.player ? party().length : 1);
    lastTs = ts;
    state.time += dt;

    devTools.sync(state.mode); watchLife(); teach(state, input, getActiveInputProfile(), dt); document.body.classList.toggle("teaching", teaching()); if (state.mode !== "title" && state.mode !== "paused") document.getElementById("controls-overlay").classList.add("hidden");
    try {
      if (state.mode !== "devnote") pollGamepad(dt);
    } catch (gpErr) {
      console.error("Gamepad poll error:", gpErr);
    }

    if (onTop()) {
      onTop().update(dt); // everything else holds still
    } else if (state.mode === "playing") {
      // Smooth fade-cut transition when entering/exiting infested hallways or climbing stairwell floors!
      if (state.hallTransition) {
        const tr = state.hallTransition;
        tr.t += dt;
        if (tr.phase === "out") {
          state.hallFade = Math.min(1, tr.t / tr.dur);
          if (tr.t >= tr.dur) {
            if (tr.onMidpoint) tr.onMidpoint();
            tr.phase = "in";
            tr.t = 0;
          }
        } else {
          state.hallFade = Math.max(0, 1 - tr.t / tr.dur);
          if (tr.t >= tr.dur) {
            state.hallFade = 0;
            state.hallTransition = null;
          }
        }
      } else {
        if (state.sky) updateSky(dt); else { updatePlaying(dt); stompGiants(dt); updateBeasts(dt, fx, beastApi); checkRoad(dt); if (state.mode === "playing" && !state.sky && state.level.rival) state.level.rival.update(dt); if (state.mode === "playing" && !state.sky && state.level.story) state.level.story.update(dt); }
      }
    } else if (state.mode === "lockpick") {
      safeGame.update(dt);
      if (safeGame.active) safeGame.render(state.time);
    } else if (state.mode === "interior" && state.interior) {
      if (state.bannerTimer > 0) {
        state.bannerTimer -= dt;
        if (state.bannerTimer <= 0) ui.banner.classList.add("hidden");
      }
      const moveVec = {
        x: Math.max(-1, Math.min(1, ((input.right || input.gpRight ? 1 : 0) - (input.left || input.gpLeft ? 1 : 0)) + input.touchStickX)),
        y: Math.max(-1, Math.min(1, ((input.down || input.gpDown || input.gpDDown ? 1 : 0) - (input.up || input.gpUp || input.gpDUp ? 1 : 0)) + input.touchStickY))
      };
      updateInterior(dt, state.interior, moveVec, state.player);
      if (state.interior.queued && state.interior.activeNpc && (!voices.isSpeakerTalking(state.interior.activeNpc.id) || performance.now() - state.interior.queued > 15000)) advanceDialogue(true);
      greetFromShopkeeper(state.interior);
      // Auto-exit smoothly if player walks onto the glowing exit mat while pressing Down (never during dialogue or entry grace!)
      if (
        state.interior.nearExit &&
        !state.interior.activeNpc &&
        (state.interior.entryExitGrace || 0) <= 0 &&
        (input.down || input.gpDown || input.gpDDown || input.touchDown)
      ) {
        exitBuilding();
      }
    } else if (state.mode === "title") {
      // Live atmospheric title preview with hero idling on the ruined boulevard
      if (state.player) state.player.idleTime += dt;
      state.cameraX = 40 + Math.sin(state.time * 0.25) * 40;
      fx.update(dt);
    } else if (state.mode === "story") {
      // Tick active voice timer so mouths animate ONLY while speaking and close cleanly once the line finishes!
      voices.update(dt);
      const curBeat = state.storyQueue && state.storyQueue[state.storyIdx];
      if (curBeat && briefingScene) {
        const talking = voices.isSpeakerTalking(curBeat.who);
        briefingScene.update(dt, talking);
        briefingScene.draw(assets, state.time, talking);
        if (briefingScene.done(talking, voices.audible(curBeat.id))) advanceStoryBeat(); // plays by itself, or press to hurry it along
      }
      fx.update(dt * 0.35);
    } else if (state.mode === "levelcomplete" || state.mode === "levelcard") {
      cuts.update(dt);
    } else {
      fx.update(dt * 0.35);
    }
    syncTouchContextButtons();

    if ((state.mode === "interior" || state.mode === "jukebox" || (state.mode === "pipboy" && pipState.returnMode === "interior")) && state.interior) {
      renderInterior(ctx, state.interior, assets, state.player, state.time, getActiveCameraZoom(), getActiveInputProfile());
      if (state.interior.activeNpc && ui.dlgPortrait) {
        renderDialoguePortrait(ui.dlgPortrait, state.interior.activeNpc, assets, state.time);
      }
    } else if (state.level && state.sky) {
      state.sky.render(ctx, state.time, drawWorldFX, getActiveInputProfile());
    } else if (state.level) {
      renderGame(ctx, {
        assets,
        cameraX: state.cameraX,
        cameraZoom: state.mode === "title" ? 1 : getActiveCameraZoom(),
        hallFade: state.hallFade || 0,
        time: state.time,
        level: state.level,
        player: state.player,
        player2: state.player2, player3: state.player3, player4: state.player4,
        enemies: state.enemies,
        miniBoss: state.miniBoss,
        boss: state.boss,
        projectiles: state.projectiles,
        shockwaves: state.shockwaves,
        bombs: state.bombs,
        firePools: state.firePools,
        fx,
        arenaLocked: state.arenaLocked,
        miniBossLocked: state.miniBossLocked,
        horde: state.horde,
        mouseGuide: {
          active: Boolean(state.mode === "playing" && !isControllerAttached() && input.mouseAimActive && !input.gpAimActive && !touchUiEnabled),
          screenX: input.mouseScreenX,
          screenY: input.mouseScreenY,
          shooting: Boolean(input.mouseShoot)
        },
        nearDoor: state.nearDoor,
        nearSafe: state.nearSafe,
        nearBridge: state.nearBridge,
        doorWalk: state.doorWalk,
        bridgeWalk: state.bridgeWalk,
        activeQuip: voices.activeQuip,
        rescueAlly: state.rescueAlly,
        squadRelief: state.squadRelief,
        bossDefeats: state.bossDefeats,
        showSpeechBubbles: gameSettings.speechBubbles
      });
      if (state.level.story && state.mode === "playing") state.level.story.draw(ctx, gameSettings.captions);
      if (state.radioT != null) { // the voice came out of the pocket radio
        state.radioT += state.mode === "playing" ? dt : 0; const left = 3.6 - state.radioT, talk = voices.isSpeakerTalking("caliban");
        if (left <= 0 && !talk) state.radioT = null;
        else { ctx.save(); ctx.globalAlpha = 1; if (left < 0.5 && !talk) ctx.translate(-Math.max(0, 0.5 - left) * 560, 0); drawRadio(ctx, 132, 372, 150, state.radioT, state.time, talk ? talkOpen(state.time) : 0.2, state.levelIndex / 7); ctx.restore(); }
      }
    }

    if (state.mode === "pipboy") {
      // Keep Feather-Phone full-color item showcase, Ellay City Map & H2O bezel gauge smoothly animated at 60fps!
      if (pipState.tab === "map" && ui.ellayMapCanvas) {
        const econ = state.econ || createEconomyState();
        drawEllayCityMap(
          ui.ellayMapCanvas,
          {
            currentLevelIndex: state.levelIndex,
            selectedLevelIndex: pipState.selectedDistrictIdx,
            completedLevels: econ.completedLevels || [],
            teleporterUnlocked: Boolean(econ.teleporterUnlocked),
            mapImg: assets.ellayMap
          },
          state.time
        );
      } else if ((pipState.tab === "trade" || pipState.tab === "inv") && ui.phoneItemCanvas) {
        drawColorItemArt(ui.phoneItemCanvas, pipState.selectedItemObj, state.time, assets.items, pipState.tab === "inv" || !pipState.canTrade);
      } else if (pipState.tab === "stat") {
        const statPortraitCanvas = document.getElementById("stat-hero-portrait");
        if (statPortraitCanvas) {
          drawStatHeroPortrait(statPortraitCanvas, assets, state.selectedHero || "cockatoo", state.time, state.player ? state.player.wornArmor : null);
        }
      }
      if (ui.phoneRadsGauge && state.econ) {
        drawPhoneRadsGauge(ui.phoneRadsGauge, state.time, state.econ.vials);
      }
    }
  } catch (err) {
    console.error("FrameLoop recovery:", err);
  }

  requestAnimationFrame(frameLoop);
}

// Boot
const titleVerEl = document.getElementById("title-version");
const cornerVerEl = document.getElementById("version-badge");
if (titleVerEl) titleVerEl.textContent = GAME_VERSION;
if (cornerVerEl) cornerVerEl.textContent = `CC-GAME • ${GAME_VERSION}`;
syncCanvasResolution();
window.addEventListener("resize", () => syncCanvasResolution());
document.addEventListener("fullscreenchange", () => syncCanvasResolution());
syncContinueSaveUI();

assets
  .load((loaded, total) => {
    if (ui.btnStart && !assets.ready) {
      const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
      ui.btnStart.textContent = `LOADING ASSETS ${pct}%...`;
    }
  })
  .then(() => {
    if (ui.btnStart) ui.btnStart.textContent = "DEPLOY INTO RUINS";
    if (location.hash === "#credits") window.addEventListener("pointerdown", () => { if (state.mode === "title" && !onTop()) credits.open(() => { sound.playForMode && sound.playForMode("title"); }); }, { once: true, capture: true });
    drawHeroThumbnails(); syncLocks();
    syncVoiceUI();
    syncMusicUI();
    syncZoomUI();
    syncLevelPreview();
    buildFreshRun(false);
    syncCapsHud();
    if (pendingStartOnReady) {
      pendingStartOnReady = false;
      startGame(false);
    } else {
      setMode("title");
    }
    requestAnimationFrame(frameLoop);
  });
