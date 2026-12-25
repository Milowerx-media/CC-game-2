// Fallout-Style Tactile Lockpicking Mini-Game with Sergeant Socrates Coach!
// Controls:
//   - Xbox Controller: Left Stick rotates Paperclip • Right Stick / RT / A turns Screwdriver • B exits
//   - Mouse + Keyboard: Move Mouse (or ←/→) rotates Paperclip • Hold W / D / Space (or TURN LOCK btn) turns Screwdriver • Esc exits
//   - Mobile / Touch: Drag directly across the lock to rotate Paperclip • Press & hold TURN LOCK button to turn Screwdriver

import { sound } from "./audio.js?v=161";

const TIER_CONFIG = [
  { label: "NOVICE LOCK", sweetHalf: 28, nearBand: 54, wearRate: 0.58, bonusVials: 16, score: 450 },
  { label: "NOVICE LOCK", sweetHalf: 24, nearBand: 48, wearRate: 0.65, bonusVials: 18, score: 500 },
  { label: "ADEPT LOCK",  sweetHalf: 18, nearBand: 40, wearRate: 0.78, bonusVials: 22, score: 650 },
  { label: "EXPERT LOCK", sweetHalf: 13, nearBand: 32, wearRate: 0.92, bonusVials: 28, score: 850 }
];

export class LockpickMinigame {
  constructor(dom) {
    this.dom = dom;
    this.active = false;
    this.safe = null;
    this.onUnlocked = null;
    this.onClose = null;
    this.onRumble = null;
    this.onBreakPin = null;

    this.picksSolvedCount = 0;
    this.paperclips = 6;

    // Angles in degrees: pinAngle in [-88, +88], cylinderAngle in [0, 90]
    this.pinAngle = 0;
    this.targetAngle = 0;
    this.cylinderAngle = 0;
    this.sweetHalf = 28;
    this.nearBand = 54;
    this.wearRate = 0.58;
    this.tier = TIER_CONFIG[0];

    this.clipStress = 0; // 0..1 -> breaks at 1
    this.rattling = false;
    this.turningKey = false;
    this.turningBtn = false;
    this.turningGp = false;
    this.keyLeft = false;
    this.keyRight = false;
    this.rattleSoundCd = 0;
    this.breakFreezeTimer = 0;
    this.unlockedTimer = 0;
    this.sparks = [];
    this.tipText = "";
    this.pickTouchId = null;

    this._bindEvents();
  }

  _bindEvents() {
    const canvas = this.dom.canvas;
    if (canvas) {
      const setAngleFromClientX = (clientX) => {
        if (!this.active || this.unlockedTimer > 0 || this.breakFreezeTimer > 0) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0) return;
        const norm = ((clientX - rect.left) / rect.width) * 2 - 1; // -1..+1
        this.pinAngle = Math.max(-86, Math.min(86, norm * 88));
      };

      canvas.addEventListener("mousemove", (e) => {
        if (!this.active || this.isTurning()) return;
        setAngleFromClientX(e.clientX);
      });
      canvas.addEventListener("mousedown", (e) => {
        if (!this.active || this.isTurning()) return;
        setAngleFromClientX(e.clientX);
      });
      canvas.addEventListener(
        "touchstart",
        (e) => {
          if (!this.active || !e.changedTouches.length) return;
          e.preventDefault();
          if (this.isTurning()) return;
          const t = e.changedTouches[0];
          this.pickTouchId = t.identifier;
          setAngleFromClientX(t.clientX);
        },
        { passive: false }
      );
      canvas.addEventListener(
        "touchmove",
        (e) => {
          if (!this.active || this.isTurning()) return;
          const t = Array.from(e.changedTouches).find((ct) => ct.identifier === this.pickTouchId) || e.targetTouches[0];
          if (!t) return;
          e.preventDefault();
          setAngleFromClientX(t.clientX);
        },
        { passive: false }
      );
      const clearPickTouch = (e) => {
        for (const ct of e.changedTouches) {
          if (ct.identifier === this.pickTouchId) this.pickTouchId = null;
        }
      };
      canvas.addEventListener("touchend", clearPickTouch, { passive: true });
      canvas.addEventListener("touchcancel", clearPickTouch, { passive: true });
    }

    const turnBtn = this.dom.btnTurn;
    if (turnBtn) {
      const startTurn = (e) => {
        if (e) e.preventDefault();
        if (!this.active) return;
        sound.unlock();
        this.turningBtn = true;
        turnBtn.classList.add("active");
      };
      const stopTurn = () => {
        this.turningBtn = false;
        turnBtn.classList.remove("active");
      };
      turnBtn.addEventListener("mousedown", startTurn);
      window.addEventListener("mouseup", stopTurn);
      turnBtn.addEventListener("touchstart", startTurn, { passive: false });
      turnBtn.addEventListener("touchend", stopTurn, { passive: true });
      turnBtn.addEventListener("touchcancel", stopTurn, { passive: true });
    }

    if (this.dom.btnExit) {
      this.dom.btnExit.addEventListener("click", () => this.close());
    }
  }

  isTurning() {
    return this.turningKey || this.turningBtn || this.turningGp;
  }

  open(safe, opts = {}) {
    const { onUnlocked, onClose, onRumble, onBreakPin, bobbyPins } = opts || {};
    this.safe = safe;
    this.onUnlocked = onUnlocked || null;
    this.onClose = onClose || null;
    this.onRumble = onRumble || null;

    // Gentle progressive difficulty so players get the hang of lockpicking right away!
    const tierIdx = Math.min(TIER_CONFIG.length - 1, this.picksSolvedCount);
    this.tier = TIER_CONFIG[tierIdx];
    this.sweetHalf = this.tier.sweetHalf;
    this.nearBand = this.tier.nearBand;
    this.wearRate = this.tier.wearRate;

    // Keep first safe's sweet spot nicely within [-62, +62] so it's intuitive & fun
    if (safe._lockTarget === undefined) {
      safe._lockTarget = Math.round((Math.random() * 2 - 1) * 62);
    }
    this.targetAngle = safe._lockTarget;
    this.pinAngle = 0;
    this.cylinderAngle = 0;
    this.clipStress = 0;
    this.rattling = false;
    this.turningKey = false;
    this.turningBtn = false;
    this.turningGp = false;
    this.keyLeft = false;
    this.keyRight = false;
    this.onBreakPin = onBreakPin || null;
    this.breakFreezeTimer = 0;
    this.unlockedTimer = 0;
    this.sparks = [];
    this.paperclips = typeof bobbyPins === "number" ? bobbyPins : Math.max(1, this.paperclips);
    this.active = true;

    this._setTip(
      "Drag lock, Left Stick, or A/D to angle your Bobby Pin — then hold TURN LOCK, Space/W, or Right Stick! Careful: pins SNAP if forced!"
    );
    this._syncHud();
    if (this.dom.overlay) this.dom.overlay.classList.remove("hidden");
    sound.playUiSelect();
  }

  resetInputs() {
    this.turningKey = false;
    this.turningBtn = false;
    this.turningGp = false;
    this.keyLeft = false;
    this.keyRight = false;
    this.pickTouchId = null;
    if (this.dom.btnTurn) this.dom.btnTurn.classList.remove("active");
  }

  resetForNewRun() {
    this.picksSolvedCount = 0;
    this.paperclips = 5;
    this.resetInputs();
  }

  close() {
    if (!this.active) return;
    // Never void an already-cracked safe if the player taps EXIT during the 0.72s unlock victory flourish!
    const wasUnlocked = this.unlockedTimer > 0;
    this.active = false;
    this.unlockedTimer = 0;
    this.resetInputs();
    if (this.dom.overlay) this.dom.overlay.classList.add("hidden");
    sound.playUiSelect();
    if (wasUnlocked && this.onUnlocked) {
      this.picksSolvedCount++;
      this.paperclips = Math.min(12, this.paperclips + 1);
      const cb = this.onUnlocked;
      this.onUnlocked = null;
      cb(this.safe);
      return;
    }
    if (this.onClose) this.onClose();
  }

  handleKeyDown(code) {
    if (!this.active) return false;
    if (code === "Escape" || code === "KeyB" || code === "Tab") {
      this.close();
      return true;
    }
    if (code === "ArrowLeft" || code === "KeyA") {
      this.keyLeft = true;
      return true;
    }
    if (code === "ArrowRight" || code === "KeyD") {
      this.keyRight = true;
      return true;
    }
    if (code === "KeyW" || code === "ArrowUp" || code === "Space" || code === "Enter") {
      this.turningKey = true;
      return true;
    }
    return true;
  }

  handleKeyUp(code) {
    if (!this.active) return false;
    if (code === "ArrowLeft" || code === "KeyA") this.keyLeft = false;
    if (code === "ArrowRight" || code === "KeyD") this.keyRight = false;
    if (code === "KeyW" || code === "ArrowUp" || code === "Space" || code === "Enter") {
      this.turningKey = false;
    }
    return true;
  }

  applyGamepad(lx, rx, ry, turnButton, exitPressed, dt) {
    if (!this.active) return;
    if (exitPressed) {
      this.close();
      return;
    }
    // Left joystick rotates the paperclip smoothly (either horizontal sweep or direct stick angle!)
    if (!this.isTurning() && this.unlockedTimer <= 0 && this.breakFreezeTimer <= 0) {
      if (Math.abs(lx) > 0.16) {
        this.pinAngle = Math.max(-86, Math.min(86, this.pinAngle + lx * 145 * dt));
      }
    }
    // Right joystick rotation (X or Y push) OR RT/A turns the screwdriver!
    const rMag = Math.hypot(rx || 0, ry || 0);
    this.turningGp = Boolean(turnButton || rMag > 0.34);
  }

  _setTip(msg) {
    if (this.tipText === msg) return;
    this.tipText = msg;
    if (this.dom.tipText) this.dom.tipText.textContent = msg;
  }

  _syncHud() {
    if (this.dom.tierEl) {
      const safeName = (this.safe && this.safe.label) ? this.safe.label.toUpperCase() : "SYNDICATE SAFE";
      this.dom.tierEl.textContent = `${this.tier.label} // ${safeName}`;
    }
    if (this.dom.clipsEl) {
      this.dom.clipsEl.textContent = `📌 ${this.paperclips} Bobby Pin${this.paperclips === 1 ? "" : "s"} Remaining`;
    }
  }

  _spawnSparks(count, color = "#ffd166") {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 170;
      this.sparks.push({
        x: 320 + (Math.random() - 0.5) * 14,
        y: 190 + (Math.random() - 0.5) * 24,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        life: 0.28 + Math.random() * 0.22,
        color
      });
    }
  }

  update(dt) {
    if (!this.active) return;

    // Update metallic sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.vy += 420 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    if (this.unlockedTimer > 0) {
      this.unlockedTimer -= dt;
      this.cylinderAngle = Math.min(90, this.cylinderAngle + 220 * dt);
      if (this.unlockedTimer <= 0) {
        const solvedSafe = this.safe;
        const solvedTier = this.tier;
        this.picksSolvedCount++;
        this.paperclips = Math.min(12, this.paperclips + 1); // Bonus salvaged paperclip on clean unlock!
        this.active = false;
        if (this.dom.overlay) this.dom.overlay.classList.add("hidden");
        if (this.onUnlocked) this.onUnlocked(solvedSafe, solvedTier);
      }
      return;
    }

    if (this.breakFreezeTimer > 0) {
      this.breakFreezeTimer -= dt;
      this.cylinderAngle = Math.max(0, this.cylinderAngle - 240 * dt);
      return;
    }

    // Keyboard paperclip rotation when not actively turning screwdriver
    if (!this.isTurning()) {
      if (this.keyLeft) this.pinAngle = Math.max(-86, this.pinAngle - 135 * dt);
      if (this.keyRight) this.pinAngle = Math.min(86, this.pinAngle + 135 * dt);
    }

    // How far are we from the lock's sweet spot?
    const dist = Math.abs(this.pinAngle - this.targetAngle);
    let maxAllowedTurn = 0;
    if (dist <= this.sweetHalf) {
      maxAllowedTurn = 90; // Right inside the sweet spot — unlocks smoothly all the way to 90°!
    } else if (dist <= this.sweetHalf + this.nearBand) {
      const frac = 1 - (dist - this.sweetHalf) / this.nearBand;
      maxAllowedTurn = 14 + frac * 68; // Turns partway — gives tactile "getting warmer!" feedback!
    } else {
      maxAllowedTurn = 10; // Cold zone — jams quickly
    }

    this.rattleSoundCd = Math.max(0, this.rattleSoundCd - dt);
    this.rattling = false;

    if (this.isTurning()) {
      if (this.cylinderAngle < maxAllowedTurn - 0.5) {
        this.cylinderAngle = Math.min(maxAllowedTurn, this.cylinderAngle + 108 * dt);
        this.clipStress = Math.max(0, this.clipStress - dt * 0.35);
        if (dist <= this.sweetHalf) {
          this._setTip("HA! Right in the sweet spot! Keep twisting that screwdriver!");
        } else if (maxAllowedTurn > 48) {
          this._setTip("Ooh, almost there! You're getting warm — nudge the paperclip just a hair!");
        }
      } else if (maxAllowedTurn >= 90 && this.cylinderAngle >= 88.5) {
        // UNLOCKED!!
        this.cylinderAngle = 90;
        this.unlockedTimer = 0.72;
        sound.playPowerup();
        sound.playDoorEnter();
        this._spawnSparks(26, "#67e878");
        this._setTip("CLICK!! Vault popped wide open! Nice work, soldier!");
        if (this.onRumble) this.onRumble(0.4, 0.55, 190);
        return;
      } else {
        // Jammed against the tumbler pins — rattle & build paperclip stress!
        this.rattling = true;
        this.clipStress += dt * this.wearRate;
        if (this.rattleSoundCd <= 0) {
          this.rattleSoundCd = 0.14;
          sound.playLadderStep();
          this._spawnSparks(3, "#ffd166");
          if (this.onRumble) this.onRumble(0.26, 0.18, 65);
        }
        if (maxAllowedTurn > 45) {
          this._setTip("Close! Back off the screwdriver and tweak the paperclip angle slightly!");
        } else {
          this._setTip("Whoa — feel it rattling?! Let go of TURN and sweep the paperclip somewhere else!");
        }
        if (this.clipStress >= 1.0) {
          // Real inventory-backed Bobby Pin snapped under tension!
          this.paperclips = Math.max(0, this.paperclips - 1);
          if (this.onBreakPin) {
            const rem = this.onBreakPin();
            if (typeof rem === "number") this.paperclips = rem;
          }
          this.clipStress = 0;
          this.rattling = false;
          this.breakFreezeTimer = 0.55;
          sound.playCrateBreak();
          this._spawnSparks(18, "#ff6b57");
          if (this.onRumble) this.onRumble(0.65, 0.5, 180);
          if (this.paperclips <= 0) {
            this._setTip("SNAP! That was your last Bobby Pin! Scavenge junk or buy more Bobby Pins at a shop!");
            this._syncHud();
            window.setTimeout(() => {
              if (this.active && this.paperclips <= 0) this.close();
            }, 950);
          } else {
            this._setTip("SNAP! Broke a Bobby Pin! Release TURN before pushing too hard on a jam.");
            this._syncHud();
          }
        }
      }
    } else {
      // Relax cylinder smoothly back to 0° when not turning
      this.cylinderAngle = Math.max(0, this.cylinderAngle - 210 * dt);
      this.clipStress = Math.max(0, this.clipStress - dt * 0.45);
    }
  }

  render(time) {
    if (!this.active || !this.dom.canvas) return;
    const canvas = this.dom.canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W * 0.5;
    const cy = H * 0.53;

    ctx.clearRect(0, 0, W, H);

    // 1. Gritty Fallout-grade blurred rusted steel safe-door backdrop with patina & grime!
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, W * 0.68);
    bg.addColorStop(0, "#3d2614");
    bg.addColorStop(0.45, "#23150b");
    bg.addColorStop(0.8, "#120c08");
    bg.addColorStop(1, "#060504");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle rusted metal plate texture + brushed grime streaks across safe door
    ctx.save();
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 173) % W);
      const ry = ((i * 97) % H);
      const rr = 18 + (i % 5) * 14;
      const rg = ctx.createRadialGradient(rx, ry, 2, rx, ry, rr);
      rg.addColorStop(0, i % 2 === 0 ? "rgba(128, 62, 22, 0.14)" : "rgba(18, 12, 8, 0.24)");
      rg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine horizontal brushed vault-steel scratches
    ctx.strokeStyle = "rgba(255, 220, 175, 0.035)";
    ctx.lineWidth = 1;
    for (let y = 14; y < H; y += 7) {
      ctx.beginPath();
      ctx.moveTo((y * 19) % 140, y);
      ctx.lineTo(W - ((y * 13) % 120), y + ((y % 3) - 1) * 1.5);
      ctx.stroke();
    }
    // Corner heavy vault bolts
    for (const [bx, by] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) {
      const bgBolt = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, 12);
      bgBolt.addColorStop(0, "#7a7f86");
      bgBolt.addColorStop(0.6, "#3a3d42");
      bgBolt.addColorStop(1, "#141518");
      ctx.fillStyle = bgBolt;
      ctx.beginPath();
      ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Recessed cast-iron mounting housing shadow around the lock cylinder
    const outerR = 118;
    ctx.save();
    ctx.translate(cx, cy);

    // Ambient warm green glow on unlock OR subtle warm gold proximity shimmer on Novice lock!
    const dist = Math.abs(this.pinAngle - this.targetAngle);
    if (this.unlockedTimer > 0) {
      const winGlow = ctx.createRadialGradient(0, 0, 50, 0, 0, 185);
      winGlow.addColorStop(0, "rgba(103, 232, 120, 0.55)");
      winGlow.addColorStop(1, "rgba(103, 232, 120, 0)");
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 185, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.picksSolvedCount < 2 && dist <= this.sweetHalf + 14) {
      const warm = 1 - Math.max(0, (dist - this.sweetHalf * 0.5) / (this.sweetHalf + 14));
      const g = ctx.createRadialGradient(0, 0, 82, 0, 0, 146);
      g.addColorStop(0, `rgba(255, 209, 102, ${(0.24 * warm).toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 146, 0, Math.PI * 2);
      ctx.fill();
    }

    // Deep drop shadow cast onto the safe door
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.beginPath();
    ctx.arc(6, 10, outerR + 10, 0, Math.PI * 2);
    ctx.fill();

    // Realistic 3D beveled pitted cast-steel outer lock escutcheon
    const bezelGrad = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    bezelGrad.addColorStop(0, "#9aa5b2");
    bezelGrad.addColorStop(0.22, "#6a7480");
    bezelGrad.addColorStop(0.55, "#3a404a");
    bezelGrad.addColorStop(0.82, "#242830");
    bezelGrad.addColorStop(1, "#12151a");
    ctx.fillStyle = bezelGrad;
    ctx.strokeStyle = "#0a0c10";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chamfered inner metallic highlight ring + recessed oil-stained groove
    const bevelRing = ctx.createLinearGradient(-outerR * 0.8, -outerR * 0.8, outerR * 0.8, outerR * 0.8);
    bevelRing.addColorStop(0, "rgba(235, 244, 255, 0.55)");
    bevelRing.addColorStop(0.5, "rgba(60, 68, 78, 0.25)");
    bevelRing.addColorStop(1, "rgba(0, 0, 0, 0.75)");
    ctx.strokeStyle = bevelRing;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, outerR - 8, 0, Math.PI * 2);
    ctx.stroke();

    // Pitted rust speckles & weathering scuffs on the outer collar
    for (let i = 0; i < 48; i++) {
      const pa = i * 1.91;
      const pr = outerR - 26 + ((i * 11) % 21);
      ctx.fillStyle = i % 3 === 0 ? "rgba(18, 20, 24, 0.55)" : i % 3 === 1 ? "rgba(115, 72, 42, 0.28)" : "rgba(210, 222, 236, 0.2)";
      ctx.beginPath();
      ctx.arc(Math.cos(pa) * pr, Math.sin(pa) * pr, 1.3 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Precision dial gauge notches
    ctx.strokeStyle = "rgba(220, 232, 245, 0.28)";
    ctx.lineWidth = 1.6;
    for (let deg = -80; deg <= 80; deg += 10) {
      const a = ((deg - 90) * Math.PI) / 180;
      const major = deg % 20 === 0;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (outerR - (major ? 17 : 12)), Math.sin(a) * (outerR - (major ? 17 : 12)));
      ctx.lineTo(Math.cos(a) * (outerR - 6), Math.sin(a) * (outerR - 6));
      ctx.stroke();
    }

    // Dark recessed gap between outer housing & rotating core
    ctx.fillStyle = "#090b0e";
    ctx.beginPath();
    ctx.arc(0, 0, 89, 0, Math.PI * 2);
    ctx.fill();

    // 2. Rotating Inner Machined Steel Tumbler Core (turns 0° -> 90° with screwdriver!)
    const rattleJitter = this.rattling ? Math.sin(time * 95) * 2.4 : 0;
    const cylRad = ((this.cylinderAngle + rattleJitter) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(cylRad);

    const coreR = 84;
    const coreGrad = ctx.createRadialGradient(-24, -26, 6, 0, 0, coreR);
    coreGrad.addColorStop(0, "#aeb8c4");
    coreGrad.addColorStop(0.32, "#76818f");
    coreGrad.addColorStop(0.7, "#454d58");
    coreGrad.addColorStop(1, "#22272f");
    ctx.fillStyle = coreGrad;
    ctx.strokeStyle = "#0e1116";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fine concentric lathe machining rings on the steel cylinder face!
    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 1;
    for (let lr = 24; lr < coreR - 4; lr += 6) {
      ctx.beginPath();
      ctx.arc(0, 0, lr, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Photorealistic weathered corrosion pits & micro key-scratches around the keyhole!
    for (let i = 0; i < 40; i++) {
      const pa = i * 2.399;
      const pr = 18 + ((i * 19) % 60);
      ctx.fillStyle = i % 4 === 0 ? "rgba(110, 66, 36, 0.3)" : "rgba(14, 17, 22, 0.45)";
      ctx.beginPath();
      ctx.arc(Math.cos(pa) * pr, Math.sin(pa) * pr, 1.2 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(225, 236, 248, 0.24)";
    ctx.lineWidth = 1;
    for (let sc = 0; sc < 14; sc++) {
      const ang = sc * 1.15;
      const r1 = 16 + (sc % 3) * 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang + 0.2) * (r1 + 18), Math.sin(ang + 0.2) * (r1 + 18));
      ctx.stroke();
    }

    // Chamfered steel Keyhole surround + Deep pitch-black machined Keyway Slot with brass tumbler pins glinting inside!
    ctx.fillStyle = "#050608";
    ctx.strokeStyle = "rgba(180, 194, 210, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -50, 20, 100, 3);
    ctx.fill();
    ctx.stroke();
    // Asymmetric warding notch + glinting brass tumbler pin teeth inside the dark slot
    ctx.fillStyle = "#050608";
    ctx.fillRect(-10, 20, 24, 13);
    ctx.fillRect(-15, -24, 9, 10);
    const pinGlint = ctx.createLinearGradient(-4, -36, 6, -36);
    pinGlint.addColorStop(0, "#755824");
    pinGlint.addColorStop(0.5, "#dfb965");
    pinGlint.addColorStop(1, "#4a3612");
    ctx.fillStyle = pinGlint;
    ctx.fillRect(-3, -44, 6, 10);
    ctx.fillRect(-2, -28, 5, 7);

    // 3. Realistic 3D Crinkled Spring-Steel Bobby Pin / Paperclip sticking out of the top keyway!
    if (this.breakFreezeTimer <= 0) {
      ctx.save();
      const pinJitter = this.rattling ? Math.sin(time * 120) * (2.5 + this.clipStress * 4.5) : 0;
      const pinBend = this.rattling ? (this.clipStress * 6) : 0;
      const pinRad = ((this.pinAngle + pinJitter) * Math.PI) / 180;
      ctx.translate(0, -18);
      ctx.rotate(pinRad);

      if (this.clipStress > 0.35) {
        ctx.shadowColor = "#ff5c4d";
        ctx.shadowBlur = 12 * this.clipStress;
      }

      // Drop shadow of bobby pin on the cylinder face
      ctx.strokeStyle = "rgba(0, 0, 0, 0.6)";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(4, 16);
      ctx.lineTo(4 + pinBend * 0.4, -32);
      ctx.lineTo(1 + pinBend, -90);
      ctx.lineTo(4 + pinBend, -162);
      ctx.stroke();

      // Gunmetal steel bobby-pin dark under-edge
      ctx.strokeStyle = "#3a424d";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -24);
      ctx.lineTo(-4.5, -40);
      ctx.lineTo(4, -56);
      ctx.lineTo(-4.5, -74);
      ctx.lineTo(4 + pinBend * 0.5, -94);
      ctx.lineTo(pinBend, -160);
      ctx.stroke();

      // Brushed stainless-steel core wire
      ctx.strokeStyle = this.clipStress > 0.72 ? "#ffa58c" : "#c8d3df";
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Sharp white metallic specular gleam along the crinkled edge!
      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-1, 10);
      ctx.lineTo(-1, -24);
      ctx.lineTo(-5, -40);
      ctx.lineTo(3, -56);
      ctx.lineTo(-5, -74);
      ctx.lineTo(3 + pinBend * 0.5, -94);
      ctx.lineTo(-1 + pinBend, -158);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Photorealistic Fallout-Style Translucent-Red Fluted Flathead Screwdriver seated in the keyway!
    ctx.save();
    ctx.translate(0, 26);
    ctx.rotate(0.28);

    // Drop shadow cast by screwdriver onto the lock face
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.roundRect(-2, 4, 248, 12, 6);
    ctx.fill();

    // Beveled hardened-steel flathead tip + chrome shaft with bright specular ridge
    const shaftGrad = ctx.createLinearGradient(0, -6, 0, 6);
    shaftGrad.addColorStop(0, "#f0f5fa");
    shaftGrad.addColorStop(0.28, "#b2bcc8");
    shaftGrad.addColorStop(0.58, "#586270");
    shaftGrad.addColorStop(0.85, "#8792a0");
    shaftGrad.addColorStop(1, "#232830");
    ctx.fillStyle = shaftGrad;
    ctx.strokeStyle = "#10141a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -3.5);
    ctx.lineTo(14, -5.2);
    ctx.lineTo(132, -5.2);
    ctx.lineTo(132, 5.2);
    ctx.lineTo(14, 5.2);
    ctx.lineTo(-9, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Steel ferrule bolster collar joining shaft to handle
    const ferrGrad = ctx.createLinearGradient(0, -11, 0, 11);
    ferrGrad.addColorStop(0, "#cfd8e2");
    ferrGrad.addColorStop(0.5, "#68727e");
    ferrGrad.addColorStop(1, "#1e2228");
    ctx.fillStyle = ferrGrad;
    ctx.beginPath();
    ctx.roundRect(122, -11, 14, 22, 3);
    ctx.fill();
    ctx.stroke();

    // Rugged weathered translucent-red fluted acetate handle (just like Fallout!)
    const handleGrad = ctx.createLinearGradient(132, -24, 132, 24);
    handleGrad.addColorStop(0, "#e86b5e");
    handleGrad.addColorStop(0.24, "#be3a2e");
    handleGrad.addColorStop(0.55, "#84221b");
    handleGrad.addColorStop(0.85, "#5a1510");
    handleGrad.addColorStop(1, "#2e0907");
    ctx.fillStyle = handleGrad;
    ctx.strokeStyle = "#1c0605";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(134, -13);
    ctx.quadraticCurveTo(156, -24, 198, -21);
    ctx.lineTo(252, -19);
    ctx.quadraticCurveTo(266, -18, 266, 0);
    ctx.quadraticCurveTo(266, 18, 252, 19);
    ctx.lineTo(198, 21);
    ctx.quadraticCurveTo(156, 24, 134, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deep sculpted translucent grip flutes with specular highlight & shadow troughs
    for (const fy of [-12, 0, 12]) {
      ctx.fillStyle = "rgba(38, 6, 4, 0.55)";
      ctx.beginPath();
      ctx.roundRect(156, fy - 2.6, 94, 5.2, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 185, 165, 0.34)";
      ctx.fillRect(158, fy - 4.2, 90, 1.8);
    }
    ctx.restore();

    ctx.restore(); // End rotating core
    ctx.restore(); // End center translate

    // 5. Metallic tension/unlock sparks
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / 0.45);
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 6. Paperclip stress mini-gauge bar directly below the cylinder when straining
    if (this.clipStress > 0.04) {
      const bw = 150;
      const bh = 7;
      const bx = cx - bw * 0.5;
      const by = cy + outerR + 18;
      ctx.fillStyle = "rgba(10, 12, 16, 0.85)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = this.clipStress > 0.65 ? "#ff453a" : "#ffd166";
      ctx.fillRect(bx, by, bw * Math.min(1, this.clipStress), bh);
    }
  }
}
