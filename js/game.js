import { AssetStore } from "./sprites.js?v=33";
import { sound } from "./audio.js?v=33";
import {
  ARENA_LEFT,
  BOSS_TRIGGER_X,
  GROUND_Y,
  WORLD_WIDTH,
  ZONES,
  createLevelData
} from "./level.js?v=33";
import { Enemy, HERO_ROSTER, IronVultureBoss, Player, aabbOverlap } from "./entities.js?v=33";
import { FXManager, isHazardActive, renderGame } from "./renderer.js?v=33";
import { createInteriorSession, renderInterior, updateInterior } from "./interior.js?v=33";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

// UI elements
const ui = {
  hud: document.getElementById("hud"),
  portraitRing: document.getElementById("portrait-ring"),
  hudCallsign: document.getElementById("hud-callsign"),
  hpPips: document.getElementById("hp-pips"),
  dashFill: document.getElementById("dash-fill"),
  zoneName: document.getElementById("zone-name"),
  progressFill: document.getElementById("progress-fill"),
  scoreValue: document.getElementById("score-value"),
  comboBadge: document.getElementById("combo-badge"),
  comboValue: document.getElementById("combo-value"),
  powerupHud: document.getElementById("powerup-hud"),
  bossHud: document.getElementById("boss-hud"),
  bossBarFill: document.getElementById("boss-bar-fill"),
  banner: document.getElementById("banner"),
  bannerSub: document.getElementById("banner-sub"),
  bannerMain: document.getElementById("banner-main"),
  controlsStrip: document.getElementById("controls-strip"),
  gamepadStatus: document.getElementById("gamepad-status"),
  gamepadStatusText: document.getElementById("gamepad-status-text"),

  titleOverlay: document.getElementById("title-overlay"),
  pauseOverlay: document.getElementById("pause-overlay"),
  gameoverOverlay: document.getElementById("gameover-overlay"),
  victoryOverlay: document.getElementById("victory-overlay"),

  btnStart: document.getElementById("btn-start"),
  selectCockatoo: document.getElementById("select-cockatoo"),
  selectPetra: document.getElementById("select-petra"),
  selectSocrates: document.getElementById("select-socrates"),
  thumbCockatoo: document.getElementById("thumb-cockatoo"),
  thumbPetra: document.getElementById("thumb-petra"),
  thumbSocrates: document.getElementById("thumb-socrates"),
  btnResume: document.getElementById("btn-resume"),
  btnSwitchPause: document.getElementById("btn-switch-pause"),
  btnRestartPause: document.getElementById("btn-restart-pause"),
  btnCheckpoint: document.getElementById("btn-checkpoint"),
  btnSwitchGo: document.getElementById("btn-switch-go"),
  btnRestartGo: document.getElementById("btn-restart-go"),
  btnPlayAgain: document.getElementById("btn-play-again"),
  btnSwitchVic: document.getElementById("btn-switch-vic"),
  btnMouse: document.getElementById("btn-mouse"),
  btnMute: document.getElementById("btn-mute"),
  btnPause: document.getElementById("btn-pause"),

  goScore: document.getElementById("go-score"),
  goKills: document.getElementById("go-kills"),
  goCombo: document.getElementById("go-combo"),
  vicScore: document.getElementById("vic-score"),
  vicKills: document.getElementById("vic-kills"),
  vicCombo: document.getElementById("vic-combo"),
  vicTime: document.getElementById("vic-time"),
  vicRank: document.getElementById("victory-rank"),

  dialogueBox: document.getElementById("dialogue-box"),
  dlgName: document.getElementById("dlg-name"),
  dlgRole: document.getElementById("dlg-role"),
  dlgText: document.getElementById("dlg-text"),
  dlgRewardBtn: document.getElementById("dlg-reward-btn"),
  dlgNextBtn: document.getElementById("dlg-next-btn")
};

const assets = new AssetStore();
const fx = new FXManager();

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  aimUp: false,
  shoot: false,
  gpLeft: false,
  gpRight: false,
  gpUp: false,
  gpDown: false,
  gpAimActive: false,
  gpAimX: 0,
  gpAimY: 0,
  gpShoot: false,
  mouseLeft: false,
  mouseRight: false
};

function syncControlsStrip() {
  if (!ui.controlsStrip) return;
  if (gamepadState.connected) {
    ui.controlsStrip.innerHTML =
      "<span><b>L-STICK / R-STICK</b> Move & Aim Up</span><span><b>A</b> Jump ×2 / Enter Door</span><span><b>RT / RB</b> Shoot</span><span><b>X</b> Punch</span><span><b>B / LB</b> Dash</span><span><b>MENU</b> Pause</span>";
  } else {
    ui.controlsStrip.innerHTML =
      "<span><b>L-CLICK / A</b> Left</span><span><b>R-CLICK / D</b> Right</span><span><b>MID CLICK</b> Jump ×2</span><span><b>Q / ↑</b> Aim Up</span><span><b>SPACE</b> Shoot Gun</span><span><b>E</b> Enter Door</span>";
  }
}

// === XBOX / STANDARD GAMEPAD SUPPORT ===
const gamepadState = {
  connected: false,
  name: "",
  prevA: false,
  prevX: false,
  prevB: false,
  prevStart: false,
  prevShoot: false,
  prevNavDir: 0
};

function updateGamepadUI(connected, name = "") {
  if (gamepadState.connected === connected && gamepadState.name === name) return;
  gamepadState.connected = connected;
  gamepadState.name = name;
  if (ui.gamepadStatus) {
    ui.gamepadStatus.classList.toggle("connected", connected);
    ui.gamepadStatusText.textContent = connected
      ? `XBOX CONTROLLER CONNECTED (${name.slice(0, 28).toUpperCase()})`
      : "XBOX CONTROLLER SUPPORTED — PRESS ANY BUTTON TO CONNECT";
  }
  syncControlsStrip();
}

function rumbleGamepad(strong = 0.3, weak = 0.2, duration = 90) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of pads) {
    if (gp && gp.vibrationActuator && gp.vibrationActuator.playEffect) {
      gp.vibrationActuator
        .playEffect("dual-rumble", {
          startDelay: 0,
          duration,
          weakMagnitude: weak,
          strongMagnitude: strong
        })
        .catch(() => {});
      break;
    }
  }
}

window.addEventListener("gamepadconnected", (e) => {
  updateGamepadUI(true, e.gamepad.id || "Xbox Controller");
});

window.addEventListener("gamepaddisconnected", () => {
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
  if (pads.length === 0) {
    updateGamepadUI(false);
    input.gpLeft = false;
    input.gpRight = false;
    input.gpShoot = false;
  }
});

function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (const p of pads) {
    if (p && p.connected) {
      gp = p;
      break;
    }
  }
  if (!gp) {
    input.gpLeft = false;
    input.gpRight = false;
    input.gpUp = false;
    input.gpDown = false;
    input.gpAimActive = false;
    input.gpShoot = false;
    return;
  }

  if (!gamepadState.connected) {
    updateGamepadUI(true, gp.id || "Xbox Controller");
  }

  const btn = (i) => Boolean(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.35));
  const axisX = gp.axes[0] ?? 0;
  const axisY = gp.axes[1] ?? 0;
  const rAxisX = gp.axes[2] ?? 0;
  const rAxisY = gp.axes[3] ?? 0;

  // Left stick + D-pad movement (Up also aims blaster upward to shoot flying drones!)
  input.gpLeft = axisX < -0.24 || btn(14);
  input.gpRight = axisX > 0.24 || btn(15);
  input.gpUp = axisY < -0.35 || btn(12);
  input.gpDown = axisY > 0.35 || btn(13);

  // Right stick twin-stick aiming (tilt upward/diagonally to aim at flying robots!)
  const rMag = Math.hypot(rAxisX, rAxisY);
  input.gpAimActive = rMag > 0.32;
  input.gpAimX = rAxisX;
  input.gpAimY = rAxisY;

  const curA = btn(0); // Xbox A: Jump / Confirm
  const curB = btn(1) || btn(4) || btn(6); // Xbox B / LB / LT: Dash
  const curX = btn(2); // Xbox X: Talon Punch
  const curShoot = btn(7) || btn(5) || btn(3); // Xbox RT / RB / Y: Shoot Blaster
  const curStart = btn(9); // Xbox Menu / Start: Pause / Start

  input.gpShoot = curShoot;

  if (state.mode === "title") {
    const heroOrder = ["cockatoo", "petra", "socrates"];
    const navDir = input.gpRight ? 1 : input.gpLeft ? -1 : 0;
    if (navDir !== 0 && navDir !== gamepadState.prevNavDir) {
      const idx = heroOrder.indexOf(state.selectedHero);
      const nextIdx = (idx + navDir + heroOrder.length) % heroOrder.length;
      selectHero(heroOrder[nextIdx]);
    }
    gamepadState.prevNavDir = navDir;
    if ((curA && !gamepadState.prevA) || (curStart && !gamepadState.prevStart)) {
      startGame(false);
    }
  } else if (state.mode === "gameover") {
    if ((curA && !gamepadState.prevA) || (curStart && !gamepadState.prevStart)) {
      startGame(true);
    }
  } else if (state.mode === "victory") {
    if ((curA && !gamepadState.prevA) || (curStart && !gamepadState.prevStart)) {
      startGame(false);
    }
  } else if (state.mode === "paused") {
    if ((curStart && !gamepadState.prevStart) || (curA && !gamepadState.prevA)) {
      setMode("playing");
    }
  } else if (state.mode === "interior") {
    if (curA && !gamepadState.prevA) {
      interactInterior();
    } else if (curB && !gamepadState.prevB) {
      if (state.interior && state.interior.activeNpc) closeDialogue();
      else if (state.interior && state.interior.nearExit) exitBuilding();
    }
  } else if (state.mode === "playing") {
    if (curStart && !gamepadState.prevStart) {
      setMode("paused");
    } else if (curA && !gamepadState.prevA && state.nearDoor) {
      sound.unlock();
      rumbleGamepad(0.12, 0.18, 55);
      enterBuilding(state.nearDoor);
    } else {
      if (curA && !gamepadState.prevA) {
        sound.unlock();
        state.player.queueJump();
      }
      if (!curA && gamepadState.prevA) {
        state.player.releaseJump();
      }
      if (curX && !gamepadState.prevX) {
        sound.unlock();
        if (state.player.tryPunch(fx)) rumbleGamepad(0.18, 0.25, 65);
      }
      if (curB && !gamepadState.prevB) {
        sound.unlock();
        if (state.player.tryDash(fx)) rumbleGamepad(0.15, 0.35, 80);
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
  gamepadState.prevStart = curStart;
  gamepadState.prevShoot = curShoot;
}

const state = {
  mode: "title", // 'title' | 'playing' | 'interior' | 'paused' | 'gameover' | 'victory'
  selectedHero: "cockatoo",
  nearDoor: null,
  interior: null,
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

  level: null,
  player: new Player(120, GROUND_Y),
  enemies: [],
  boss: null,
  projectiles: [],
  shockwaves: []
};

function buildFreshRun(fromCheckpoint = false) {
  const prevCheckpointX = fromCheckpoint ? state.checkpointX : 120;
  const prevCheckpointY = fromCheckpoint ? state.checkpointY : GROUND_Y;
  const prevScore = fromCheckpoint ? Math.floor(state.score * 0.8) : 0;

  state.level = createLevelData();
  state.enemies = state.level.enemySpawns.map((s) => new Enemy(s));
  state.boss = new IronVultureBoss();
  state.projectiles = [];
  state.shockwaves = [];
  state.arenaLocked = false;
  sound.setBossMode(false);
  sound.setInteriorMode(false);

  if (fromCheckpoint) {
    // Mark earlier checkpoints activated & skip already-passed enemies
    for (const cp of state.level.checkpoints) {
      if (cp.x <= prevCheckpointX + 20) cp.activated = true;
    }
    state.enemies = state.enemies.filter((e) => e.x >= prevCheckpointX - 180);
  } else {
    state.kills = 0;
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
  state.cameraX = Math.max(0, prevCheckpointX - 300);

  syncHeroIdentity();
  ui.bossHud.classList.add("hidden");
  syncHpHud();
  syncScoreHud();
}

function syncHeroIdentity() {
  const prof = HERO_ROSTER[state.selectedHero] || HERO_ROSTER.cockatoo;
  if (ui.hudCallsign) ui.hudCallsign.textContent = prof.callsign;
  if (ui.portraitRing) {
    ui.portraitRing.classList.toggle("petra", state.selectedHero === "petra");
    ui.portraitRing.classList.toggle("socrates", state.selectedHero === "socrates");
  }
  if (ui.selectCockatoo) ui.selectCockatoo.classList.toggle("selected", state.selectedHero === "cockatoo");
  if (ui.selectPetra) ui.selectPetra.classList.toggle("selected", state.selectedHero === "petra");
  if (ui.selectSocrates) ui.selectSocrates.classList.toggle("selected", state.selectedHero === "socrates");
  if (ui.btnStart) {
    ui.btnStart.textContent = `DEPLOY AS ${prof.name.toUpperCase()}`;
  }
}

function selectHero(heroId) {
  if (!HERO_ROSTER[heroId]) return;
  state.selectedHero = heroId;
  state.player.setCharacter(heroId);
  syncHeroIdentity();
  sound.unlock();
  sound.playUiSelect();
}

function drawHeroThumbnails() {
  if (ui.thumbCockatoo) {
    const g = ui.thumbCockatoo.getContext("2d");
    g.clearRect(0, 0, ui.thumbCockatoo.width, ui.thumbCockatoo.height);
    assets.drawSpriteFrame(g, "hero3q", "idle", 38, 84, { facing: 1, scale: 0.25 });
  }
  if (ui.thumbPetra) {
    const g = ui.thumbPetra.getContext("2d");
    g.clearRect(0, 0, ui.thumbPetra.width, ui.thumbPetra.height);
    assets.drawSpriteFrame(g, "petra3q", "idle", 38, 84, { facing: 1, scale: 0.25 });
  }
  if (ui.thumbSocrates) {
    const g = ui.thumbSocrates.getContext("2d");
    g.clearRect(0, 0, ui.thumbSocrates.width, ui.thumbSocrates.height);
    assets.drawSpriteFrame(g, "socrates3q", "idle", 38, 84, { facing: 1, scale: 0.3 });
  }
}

function showBanner(sub, main, duration = 2.4) {
  ui.bannerSub.textContent = sub;
  ui.bannerMain.textContent = main;
  ui.banner.classList.remove("hidden");
  state.bannerTimer = duration;
}

function addScore(base, x, y, label = null) {
  const mult = Math.max(1, state.combo);
  const gained = base * mult;
  state.score += gained;
  fx.addPopup(x, y, label || `+${gained}`, mult >= 3 ? "#ffae36" : "#ffd166", mult >= 3 ? 21 : 17);
  syncScoreHud();
}

function bumpCombo() {
  state.combo++;
  state.comboTimer = 3.2;
  if (state.combo > state.maxCombo) state.maxCombo = state.combo;
  syncScoreHud();
}

function syncHpHud() {
  ui.hpPips.innerHTML = "";
  for (let i = 0; i < state.player.maxHp; i++) {
    const pip = document.createElement("div");
    pip.className = "hp-pip";
    if (i < state.player.hp) {
      pip.classList.add(state.player.hp <= 2 ? "low" : "filled");
    }
    ui.hpPips.appendChild(pip);
  }
}

function syncScoreHud() {
  ui.scoreValue.textContent = String(state.score).padStart(5, "0");
  if (state.combo >= 2) {
    ui.comboBadge.classList.remove("hidden");
    ui.comboValue.textContent = `x${state.combo}`;
  } else {
    ui.comboBadge.classList.add("hidden");
  }
}

function syncPowerupHud() {
  if (!ui.powerupHud) return;
  const p = state.player;
  const chips = [];
  if (p.shieldCharges > 0) {
    chips.push(
      `<div class="pu-chip pu-shield">🛡️ SHIELD ×${p.shieldCharges}</div>`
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
  ui.powerupHud.innerHTML = chips.join("");
  ui.powerupHud.classList.toggle("hidden", chips.length === 0 || state.mode !== "playing");
}

function setMode(newMode) {
  state.mode = newMode;
  ui.titleOverlay.classList.toggle("hidden", newMode !== "title");
  ui.pauseOverlay.classList.toggle("hidden", newMode !== "paused");
  ui.gameoverOverlay.classList.toggle("hidden", newMode !== "gameover");
  ui.victoryOverlay.classList.toggle("hidden", newMode !== "victory");

  const showHud = newMode === "playing" || newMode === "paused" || newMode === "interior";
  ui.hud.classList.toggle("hidden", !showHud);
  ui.controlsStrip.classList.toggle("hidden", newMode !== "playing");
  if (ui.dialogueBox && newMode !== "interior") {
    ui.dialogueBox.classList.add("hidden");
  }

  if (newMode === "gameover") {
    ui.goScore.textContent = state.score;
    ui.goKills.textContent = state.kills;
    ui.goCombo.textContent = `x${state.maxCombo}`;
  } else if (newMode === "victory") {
    ui.vicScore.textContent = state.score;
    ui.vicKills.textContent = state.kills;
    ui.vicCombo.textContent = `x${state.maxCombo}`;
    const mins = Math.floor(state.runTime / 60);
    const secs = String(Math.floor(state.runTime % 60)).padStart(2, "0");
    ui.vicTime.textContent = `${mins}:${secs}`;
    const rank =
      state.score >= 8500 ? "S" : state.score >= 5500 ? "A" : state.score >= 3200 ? "B" : "C";
    ui.vicRank.textContent = rank;
  }
}

function startGame(fromCheckpoint = false) {
  sound.unlock();
  buildFreshRun(fromCheckpoint);
  setMode("playing");
  showBanner("MISSION START", fromCheckpoint ? "REDEPLOYED AT BEACON" : "GROUND ZERO — WARMUP & GRAB POWER-UPS!", 2.6);
}

// === BUILDING INTERIORS (3/4 TOP-DOWN MODE) & NPC DIALOGUE ===
function enterBuilding(door) {
  const session = createInteriorSession(door.id);
  if (!session) return;
  state.interior = session;
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  input.shoot = false;
  input.mouseLeft = false;
  input.mouseRight = false;
  sound.setInteriorMode(true);
  sound.playDoorEnter();
  setMode("interior");
  showBanner("ENTERING BUILDING", door.name, 1.8);
}

function exitBuilding() {
  if (!state.interior) return;
  const streetX = state.interior.def.streetX;
  closeDialogue();
  state.interior = null;
  state.player.x = streetX + 55;
  state.player.y = GROUND_Y - state.player.h;
  state.player.vx = 0;
  state.player.vy = 0;
  input.left = false;
  input.right = false;
  input.up = false;
  input.down = false;
  sound.setInteriorMode(false);
  sound.playDoorExit();
  setMode("playing");
}

function openDialogue(npc) {
  if (!state.interior || !npc) return;
  const data = npc.getDialogue(state.selectedHero, npc.giftGiven);
  state.interior.activeNpc = npc;
  state.interior.dialogueData = data;
  state.interior.dialogueIndex = 0;
  npc.talked = true;
  npc.talkGestureTimer = 1.9;
  npc.talkPhase = 0;
  const pitch = npc.id === "bartender" ? 0.78 : npc.id === "roxie" || npc.id === "echo" ? 1.24 : 1.0;
  sound.playTalkBlip(pitch);
  renderDialogueUI();
}

function closeDialogue() {
  if (state.interior) {
    state.interior.activeNpc = null;
    state.interior.dialogueData = null;
    state.interior.dialogueIndex = 0;
  }
  if (ui.dialogueBox) ui.dialogueBox.classList.add("hidden");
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

  if (isLast && data.reward && !npc.giftGiven) {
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

function advanceDialogue() {
  const ses = state.interior;
  if (!ses || !ses.activeNpc || !ses.dialogueData) return;
  const isLast = ses.dialogueIndex >= ses.dialogueData.lines.length - 1;
  if (!isLast) {
    ses.dialogueIndex++;
    const npc = ses.activeNpc;
    npc.talkGestureTimer = 1.9;
    const pitch = npc.id === "bartender" ? 0.78 : npc.id === "roxie" || npc.id === "echo" ? 1.24 : 1.0;
    sound.playTalkBlip(pitch);
    renderDialogueUI();
  } else if (ses.dialogueData.reward && !ses.activeNpc.giftGiven) {
    claimNpcReward();
  } else {
    closeDialogue();
  }
}

function interactInterior() {
  const ses = state.interior;
  if (!ses) return;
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
  input.mouseLeft = false;
  input.mouseRight = false;
});

window.addEventListener("keydown", (e) => {
  const isCommandKey = e.code === "MetaLeft" || e.code === "MetaRight" || e.key === "Meta";
  if (
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code) ||
    isCommandKey
  ) {
    e.preventDefault();
  }

  if (e.code === "KeyM" && !e.metaKey) {
    const muted = sound.toggleMute();
    ui.btnMute.textContent = muted ? "🔇" : "🔊";
    return;
  }

  if (state.mode === "title") {
    const heroOrder = ["cockatoo", "petra", "socrates"];
    if (e.code === "Digit1") {
      selectHero("cockatoo");
    } else if (e.code === "Digit2") {
      selectHero("petra");
    } else if (e.code === "Digit3") {
      selectHero("socrates");
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
      const idx = heroOrder.indexOf(state.selectedHero);
      selectHero(heroOrder[(idx - 1 + heroOrder.length) % heroOrder.length]);
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      const idx = heroOrder.indexOf(state.selectedHero);
      selectHero(heroOrder[(idx + 1) % heroOrder.length]);
    } else if (e.code === "Enter" || e.code === "Space") {
      startGame(false);
    }
    return;
  }

  if (e.code === "KeyP" || e.code === "Escape") {
    if (state.mode === "interior") {
      if (state.interior && state.interior.activeNpc) closeDialogue();
      else exitBuilding();
      return;
    }
    if (state.mode === "playing") setMode("paused");
    else if (state.mode === "paused") setMode("playing");
    return;
  }

  if (state.mode === "interior") {
    if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = true;
    if (e.code === "KeyD" || e.code === "ArrowRight") input.right = true;
    if (e.code === "KeyW" || e.code === "ArrowUp") input.up = true;
    if (e.code === "KeyS" || e.code === "ArrowDown") input.down = true;
    if (!e.repeat && (e.code === "KeyE" || e.code === "Space" || e.code === "Enter")) {
      interactInterior();
    }
    return;
  }

  if (state.mode === "gameover" && (e.code === "Enter" || e.code === "Space")) {
    startGame(true);
    return;
  }

  if (state.mode === "victory" && (e.code === "Enter" || e.code === "Space")) {
    startGame(false);
    return;
  }

  if (state.mode !== "playing") return;

  if (!e.repeat && e.code === "KeyE" && state.nearDoor) {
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
  if (e.code === "KeyQ") {
    input.aimUp = true;
  }

  // SPACE (plus Command or F) = SHOOT GUN!
  if (e.code === "Space" || isCommandKey || e.code === "KeyF") {
    input.shoot = true;
    sound.unlock();
    state.player.tryShoot(state.projectiles, fx);
    return;
  }

  if (!e.repeat) {
    if (e.code === "KeyW" || e.code === "ArrowUp") {
      // Only jump with W/Up if NOT standing on a climbable ladder and NOT holding Shoot to aim up!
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
      if (!onOrNearLadder && !input.shoot) {
        state.player.queueJump();
      }
    }
    if (e.code === "KeyJ" || e.code === "KeyZ" || e.code === "KeyX" || e.code === "Enter") {
      state.player.tryPunch(fx);
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK" || e.code === "KeyC") {
      state.player.tryDash(fx);
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = false;
  if (e.code === "KeyD" || e.code === "ArrowRight") input.right = false;
  if (e.code === "KeyW" || e.code === "ArrowUp") {
    input.up = false;
    if (state.mode === "playing") state.player.releaseJump();
  }
  if (e.code === "KeyS" || e.code === "ArrowDown") input.down = false;
  if (e.code === "KeyQ") input.aimUp = false;
  if (e.code === "Space" || e.code === "MetaLeft" || e.code === "MetaRight" || e.key === "Meta" || e.code === "KeyF") {
    input.shoot = false;
  }
});

// === 3-BUTTON MOUSE CONTROLS ===
// Street: Left Mouse = Move Left | Right Mouse = Move Right | Middle Mouse (tap x2!) = Jump & Double Jump | Space = Shoot!
// Inside Buildings (3/4): Click floor to walk, Click NPC to talk, Click EXIT to leave!
function isUiButton(target) {
  return Boolean(target && target.closest && target.closest("button, .overlay-card, .dialogue-box"));
}

function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * 1280,
    y: ((e.clientY - rect.top) / rect.height) * 720
  };
}

window.addEventListener("contextmenu", (e) => {
  if (state.mode === "playing" || state.mode === "interior" || e.target === canvas) e.preventDefault();
});

window.addEventListener("auxclick", (e) => {
  if (e.button === 1 && (state.mode === "playing" || state.mode === "interior")) e.preventDefault();
});

window.addEventListener("mousedown", (e) => {
  if (isUiButton(e.target)) return;
  if (e.button === 1 || e.button === 2) e.preventDefault();

  if (state.mode === "interior" && state.interior) {
    sound.unlock();
    const pt = getCanvasPoint(e);
    const ses = state.interior;
    if (ses.activeNpc) {
      advanceDialogue();
      return;
    }
    // Clicked directly on an NPC? Walk over / talk!
    for (const npc of ses.npcs) {
      if (Math.hypot(pt.x - npc.x, pt.y - npc.y) < 48) {
        if (Math.hypot(ses.px - npc.x, ses.py - npc.y) <= npc.interactRadius + 24) {
          openDialogue(npc);
        } else {
          ses.targetX = npc.x;
          ses.targetY = npc.y + 42;
        }
        return;
      }
    }
    // Clicked on the glowing Exit mat?
    const ex = ses.def.exitZone;
    if (pt.x >= ex.x - 16 && pt.x <= ex.x + ex.w + 16 && pt.y >= ex.y - 16 && pt.y <= ex.y + ex.h + 16) {
      if (ses.nearExit) exitBuilding();
      else {
        ses.targetX = ex.x + ex.w * 0.5;
        ses.targetY = ex.y + 18;
      }
      return;
    }
    // Otherwise click-to-walk smoothly inside the 3/4 room!
    ses.targetX = pt.x;
    ses.targetY = pt.y;
    return;
  }

  if (state.mode !== "playing") return;
  sound.unlock();

  // Clicking directly on a nearby glowing building doorway enters the 3/4 interior!
  if (e.button === 0 && state.nearDoor) {
    const pt = getCanvasPoint(e);
    const d = state.nearDoor;
    const screenX = d.x - state.cameraX;
    if (pt.x >= screenX && pt.x <= screenX + d.w && pt.y >= d.y - d.h && pt.y <= d.y) {
      enterBuilding(d);
      return;
    }
  }

  if (e.button === 0) {
    // Left Mouse Button: Run Left
    input.mouseLeft = true;
  } else if (e.button === 2) {
    // Right Mouse Button: Run Right
    input.mouseRight = true;
  } else if (e.button === 1) {
    // Middle Mouse Button: Full Jump & Double Jump (never truncated on quick click!)
    state.player.queueJump();
  }
});

window.addEventListener("mouseup", (e) => {
  if (e.button === 0) {
    input.mouseLeft = false;
  } else if (e.button === 2) {
    input.mouseRight = false;
  }
});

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
      // Wheel Up: Jump / Double Jump
      state.player.queueJump();
    } else if (e.deltaY > 3) {
      // Wheel Down: Boost Dash
      state.player.tryDash(fx);
    }
  },
  { passive: false }
);

ui.btnStart.addEventListener("click", () => startGame(false));
if (ui.selectCockatoo) ui.selectCockatoo.addEventListener("click", () => selectHero("cockatoo"));
if (ui.selectPetra) ui.selectPetra.addEventListener("click", () => selectHero("petra"));
if (ui.selectSocrates) ui.selectSocrates.addEventListener("click", () => selectHero("socrates"));
ui.btnResume.addEventListener("click", () => setMode("playing"));
if (ui.btnSwitchPause) ui.btnSwitchPause.addEventListener("click", () => { buildFreshRun(false); setMode("title"); });
ui.btnRestartPause.addEventListener("click", () => startGame(false));
ui.btnCheckpoint.addEventListener("click", () => startGame(true));
if (ui.btnSwitchGo) ui.btnSwitchGo.addEventListener("click", () => { buildFreshRun(false); setMode("title"); });
ui.btnRestartGo.addEventListener("click", () => startGame(false));
ui.btnPlayAgain.addEventListener("click", () => startGame(false));
if (ui.btnSwitchVic) ui.btnSwitchVic.addEventListener("click", () => { buildFreshRun(false); setMode("title"); });
if (ui.dlgRewardBtn) ui.dlgRewardBtn.addEventListener("click", () => claimNpcReward());
if (ui.dlgNextBtn) ui.dlgNextBtn.addEventListener("click", () => {
  const ses = state.interior;
  if (ses && ses.dialogueData && ses.dialogueIndex >= ses.dialogueData.lines.length - 1 && ses.dialogueData.reward && !ses.activeNpc.giftGiven) {
    closeDialogue();
  } else {
    advanceDialogue();
  }
});
ui.btnPause.addEventListener("click", () => {
  if (state.mode === "playing") setMode("paused");
  else if (state.mode === "paused") setMode("playing");
});
ui.btnMute.addEventListener("click", () => {
  sound.unlock();
  const muted = sound.toggleMute();
  ui.btnMute.textContent = muted ? "🔇" : "🔊";
});

// === UPDATE LOOP ===
function updatePlaying(dt) {
  state.runTime += dt;

  // Hitstop freeze frames for juicy melee impacts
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
  const moveInput = {
    left: input.left || input.gpLeft || input.mouseLeft,
    right: input.right || input.gpRight || input.mouseRight,
    up: input.up || input.gpUp,
    down: input.down || input.gpDown,
    aimUp: input.aimUp,
    aimActive: input.gpAimActive,
    aimX: input.gpAimX,
    aimY: input.gpAimY
  };

  p.update(dt, moveInput, state.level.platforms, state.arenaLocked, fx, state.level.ladders);

  // Continuous rapid-fire while holding Space / Command / F / Xbox RT / RB (uses latest aimAngle!)
  if (input.shoot || input.gpShoot) {
    if (p.tryShoot(state.projectiles, fx) && input.gpShoot) {
      rumbleGamepad(0.1, 0.2, 45);
    }
  }

  // Fell into a chasm!
  if (p.y > 760) {
    if (p.hp > 1) {
      p.hp -= 1;
      syncHpHud();
      sound.playPlayerHurt();
      p.x = state.checkpointX;
      p.y = state.checkpointY - p.h - 20;
      p.vx = 0;
      p.vy = 0;
      p.invulnTimer = 1.4;
      fx.shake(10, 0.25);
      showBanner("CHASM RECOVERY", "RESPAWNED AT LAST BEACON", 1.8);
    } else {
      p.hp = 0;
      syncHpHud();
      sound.playExplosion(false);
      setMode("gameover");
      return;
    }
  }

  // Zone transitions
  for (let zi = ZONES.length - 1; zi >= 0; zi--) {
    if (p.x >= ZONES[zi].startX) {
      if (zi > state.currentZoneIdx) {
        state.currentZoneIdx = zi;
        showBanner(`ENTERING ZONE ${zi + 1}`, ZONES[zi].title, 2.4);
      }
      ui.zoneName.textContent = ZONES[zi].name;
      break;
    }
  }

  // Detect nearby enterable building doorway (generous sidewalk threshold!)
  state.nearDoor = null;
  if (state.level.doors) {
    for (const d of state.level.doors) {
      const doorCenter = d.x + d.w * 0.5;
      if (Math.abs(p.footX - doorCenter) < 115 && Math.abs(p.footY - d.y) < 46) {
        state.nearDoor = d;
        break;
      }
    }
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
    }
  }

  // Trigger Boss Arena — Mecha-Caliban rumbles underground, bursts through the street, stomps, and attacks!
  if (!state.arenaLocked && !state.boss.dead && p.x >= BOSS_TRIGGER_X) {
    state.arenaLocked = true;
    state.boss.startIntro(fx);
    sound.setBossMode(true);
    ui.bossHud.classList.remove("hidden");
    showBanner("SEISMIC ALERT // UNDERGROUND BREACH", "MECHA-CALIBAN MK-IV", 3.1);
    rumbleGamepad(0.65, 0.75, 450);
  }

  // Melee Punch Hitbox Interactions!
  const punchBox = p.punchHitbox;
  if (punchBox) {
    // 1. Smash supply crates
    for (const c of state.level.crates) {
      if (c.broken) continue;
      if (aabbOverlap(punchBox, c)) {
        c.broken = true;
        sound.playCrateBreak();
        fx.burstDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, 14, ["#9c6b3b", "#66401e", "#ffd166"]);
        state.level.pickups.push({
          x: c.x + c.w * 0.5,
          y: c.y + 12,
          kind: c.loot
        });
        addScore(50, c.x + 23, c.y - 10, "SMASH!");
        state.hitstop = 0.032;
      }
    }

    // 2. Deflect enemy projectiles right back at them!
    for (const pr of state.projectiles) {
      if (pr.friendly) continue;
      const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      if (aabbOverlap(punchBox, prBox)) {
        pr.friendly = true;
        pr.vx = p.facing * 640;
        pr.vy = -40;
        pr.color = "#7ee068";
        pr.life = 1.6;
        sound.playDeflect();
        fx.burstSparks(pr.x, pr.y, 10, "#a8ff78");
        addScore(75, pr.x, pr.y - 14, "DEFLECT!");
        state.hitstop = 0.035;
      }
    }

    // 3. Punch enemies (Socrates's bionic arm hits 2× harder; doubles again with Super Power!)
    const basePunch = p.profile.punchDamage || 1;
    const punchDmg = p.megaTimer > 0 ? basePunch * 2 : basePunch;
    for (const en of state.enemies) {
      if (en.dead || p.punchHitIds.has(en.id)) continue;
      if (aabbOverlap(punchBox, en)) {
        p.punchHitIds.add(en.id);
        const killed = en.damage(punchDmg, p.facing, fx);
        state.hitstop = killed ? 0.055 : 0.04;
        rumbleGamepad(killed ? 0.55 : 0.3, 0.45, killed ? 130 : 80);
        if (killed) {
          state.kills++;
          bumpCombo();
          addScore(en.scoreValue, en.cx, en.y - 12);
        } else {
          fx.addPopup(en.cx, en.y - 12, "CRACK!", "#ffe17d", 15);
        }
      }
    }

    // 4. Punch the Boss!
    if (state.boss.active && !state.boss.dead && !p.punchHitIds.has(state.boss.id)) {
      if (aabbOverlap(punchBox, state.boss)) {
        p.punchHitIds.add(state.boss.id);
        const killed = state.boss.damage(punchDmg, fx);
        state.hitstop = killed ? 0.14 : 0.045;
        bumpCombo();
        addScore(killed ? 2500 : 120, state.boss.cx, state.boss.y - 16, killed ? "DESTROYED!" : "SMASH!");
        if (killed) {
          state.kills++;
          state.arenaLocked = false;
          sound.setBossMode(false);
          ui.bossHud.classList.add("hidden");
          sound.playVictory();
          window.setTimeout(() => {
            if (state.mode === "playing") setMode("victory");
          }, 1350);
        }
      }
    }
  }

  // Collect Pickups (Health Packs, Power-Ups & Energy Cells)
  for (const pk of state.level.pickups) {
    if (pk.collected) continue;
    const pkBox = { x: pk.x - 20, y: pk.y - 20, w: 40, h: 40 };
    if (aabbOverlap(p.hitbox, pkBox)) {
      pk.collected = true;
      if (pk.kind === "medkit") {
        p.hp = Math.min(p.maxHp, p.hp + 3);
        syncHpHud();
        sound.playPickup(true);
        fx.addPopup(pk.x, pk.y - 18, "+3 HEALTH PACK!", "#67e878", 19);
        fx.burstSparks(pk.x, pk.y, 12, "#67e878");
      } else if (pk.kind === "rapid") {
        p.rapidTimer = 12;
        sound.playPowerup();
        fx.addShockwave(pk.x, pk.y, 68, "#5ceeff");
        fx.burstSparks(pk.x, pk.y, 16, "#5ceeff");
        fx.addPopup(pk.x, pk.y - 20, "⚡ TRIPLE RAPID BLASTER!", "#7df9ff", 20);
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
        fx.addPopup(pk.x, pk.y - 20, "🔥 2× SUPER POWER!", "#ffd166", 20);
        rumbleGamepad(0.35, 0.5, 140);
      } else {
        sound.playPickup(false);
        addScore(100, pk.x, pk.y - 12);
        fx.burstSparks(pk.x, pk.y, 8, "#ffd166");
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
        if (p.takeDamage(1, p.footX < hz.x + hz.w * 0.5 ? -1 : 1, fx)) {
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    }
  }

  // Update Enemies, Enemy Punches & Contact Damage
  for (const en of state.enemies) {
    if (en.dead) continue;
    if (Math.abs(en.x - p.x) > 1350) continue;
    en.update(dt, p, state.projectiles, fx);

    const enemyPunch = en.punchHitbox;
    if (enemyPunch && aabbOverlap(p.hitbox, enemyPunch)) {
      if (p.takeDamage(1, en.facing, fx)) {
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
      }
    }

    if (aabbOverlap(p.hitbox, en)) {
      const dir = p.footX < en.cx ? -1 : 1;
      if (p.takeDamage(1, dir, fx)) {
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
      }
    }
  }

  // Update Boss
  if (state.boss.active && !state.boss.dead) {
    state.boss.update(dt, p, state.projectiles, state.shockwaves, fx);
    ui.bossBarFill.style.width = `${(state.boss.hp / state.boss.maxHp) * 100}%`;

    if (!state.boss.isInIntro && aabbOverlap(p.hitbox, state.boss)) {
      const dir = p.footX < state.boss.cx ? -1 : 1;
      if (p.takeDamage(1, dir, fx)) {
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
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
      if (p.takeDamage(1, Math.sign(sw.vx) || 1, fx)) {
        state.combo = 0;
        syncHpHud();
        syncScoreHud();
      }
    }
  }

  // Update Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;

    if (pr.life <= 0) {
      state.projectiles.splice(i, 1);
      continue;
    }

    const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
    if (!pr.friendly) {
      if (aabbOverlap(p.hitbox, prBox)) {
        state.projectiles.splice(i, 1);
        if (p.takeDamage(1, Math.sign(pr.vx) || -1, fx)) {
          state.combo = 0;
          syncHpHud();
          syncScoreHud();
        }
      }
    } else {
      // Friendly blaster bullet or deflected bolt hits crates, enemies, or boss!
      let hit = false;
      const dmg = pr.damage ?? 2;

      for (const c of state.level.crates) {
        if (c.broken) continue;
        if (aabbOverlap(c, prBox)) {
          c.broken = true;
          sound.playCrateBreak();
          fx.burstDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, 12, ["#9c6b3b", "#66401e", "#ffd166"]);
          state.level.pickups.push({
            x: c.x + c.w * 0.5,
            y: c.y + 12,
            kind: c.loot
          });
          addScore(50, c.x + 23, c.y - 10, "BLAST!");
          hit = true;
          break;
        }
      }

      if (!hit) {
        for (const en of state.enemies) {
          if (en.dead) continue;
          if (aabbOverlap(en, prBox)) {
            const killed = en.damage(dmg, Math.sign(pr.vx) || p.facing, fx);
            if (killed) {
              state.kills++;
              bumpCombo();
              addScore(en.scoreValue, en.cx, en.y - 12);
              rumbleGamepad(0.45, 0.35, 110);
            } else {
              fx.addPopup(en.cx, en.y - 12, "HIT!", "#7df9ff", 14);
            }
            hit = true;
            break;
          }
        }
      }
      if (!hit && state.boss.active && !state.boss.dead && aabbOverlap(state.boss, prBox)) {
        const killed = state.boss.damage(dmg, fx);
        bumpCombo();
        addScore(
          killed ? 2500 : pr.isBullet ? 90 : 250,
          state.boss.cx,
          state.boss.y - 14,
          killed ? "DESTROYED!" : pr.isBullet ? "HIT!" : "CRITICAL!"
        );
        if (killed) {
          state.kills++;
          state.arenaLocked = false;
          sound.setBossMode(false);
          ui.bossHud.classList.add("hidden");
          sound.playVictory();
          rumbleGamepad(0.85, 0.85, 420);
          window.setTimeout(() => {
            if (state.mode === "playing") setMode("victory");
          }, 1350);
        }
        hit = true;
      }
      if (hit) state.projectiles.splice(i, 1);
    }
  }

  // Check player defeat
  if (p.hp <= 0) {
    sound.playExplosion(false);
    setMode("gameover");
    return;
  }

  // Smooth Camera with Look-Ahead or Arena Lock
  let targetCamX;
  if (state.arenaLocked) {
    targetCamX = ARENA_LEFT;
  } else {
    targetCamX = p.x - 420 + p.facing * 95;
  }
  targetCamX = Math.max(0, Math.min(WORLD_WIDTH - 1280, targetCamX));
  state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 7.5);

  // HUD meters
  const dashPct = Math.max(0, Math.min(1, 1 - p.dashCooldown / p.dashMaxCooldown));
  ui.dashFill.style.width = `${dashPct * 100}%`;
  const progPct = Math.max(0, Math.min(100, (p.x / (BOSS_TRIGGER_X + 450)) * 100));
  ui.progressFill.style.width = `${progPct}%`;
  syncPowerupHud();

  fx.update(dt);
}

// === MAIN ANIMATION LOOP ===
let lastTs = performance.now();

function frameLoop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  state.time += dt;

  pollGamepad();

  if (state.mode === "playing") {
    updatePlaying(dt);
  } else if (state.mode === "interior" && state.interior) {
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) ui.banner.classList.add("hidden");
    }
    const moveVec = {
      x: (input.right || input.gpRight ? 1 : 0) - (input.left || input.gpLeft ? 1 : 0),
      y: (input.down || input.gpDown ? 1 : 0) - (input.up || input.gpUp ? 1 : 0)
    };
    updateInterior(dt, state.interior, moveVec, state.player);
    // Auto-exit smoothly if player walks onto the glowing exit mat while pressing Down!
    if (state.interior.nearExit && (input.down || input.gpDown)) {
      exitBuilding();
    }
  } else if (state.mode === "title") {
    // Live atmospheric title preview with hero idling on the ruined boulevard
    state.player.idleTime += dt;
    state.cameraX = 40 + Math.sin(state.time * 0.25) * 40;
    fx.update(dt);
  } else {
    fx.update(dt * 0.35);
  }

  if (state.mode === "interior" && state.interior) {
    renderInterior(ctx, state.interior, assets, state.player, state.time);
  } else if (state.level) {
    renderGame(ctx, {
      assets,
      cameraX: state.cameraX,
      time: state.time,
      level: state.level,
      player: state.player,
      enemies: state.enemies,
      boss: state.boss,
      projectiles: state.projectiles,
      shockwaves: state.shockwaves,
      fx,
      arenaLocked: state.arenaLocked,
      mouseGuide: null,
      nearDoor: state.nearDoor
    });
  }

  requestAnimationFrame(frameLoop);
}

// Boot
assets.load().then(() => {
  drawHeroThumbnails();
  buildFreshRun(false);
  setMode("title");
  requestAnimationFrame(frameLoop);
});
