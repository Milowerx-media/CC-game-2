// Fallout-Style Tactile Lockpicking Mini-Game with Sergeant Socrates Coach!
// Controls:
//   - Xbox Controller: Left Stick rotates Paperclip • Right Stick / RT / A turns Screwdriver • B exits
//   - Mouse + Keyboard: Move Mouse (or ←/→) rotates Paperclip • Hold W / D / Space (or TURN LOCK btn) turns Screwdriver • Esc exits
//   - Mobile / Touch: Drag directly across the lock to rotate Paperclip • Press & hold TURN LOCK button to turn Screwdriver

import { sound } from "./audio.js?v=171";

const TIER_CONFIG = [
  { label: "NOVICE LOCK", sweetHalf: 28, nearBand: 54, wearRate: 0.58, bonusVials: 16, score: 450 },
  { label: "NOVICE LOCK", sweetHalf: 24, nearBand: 48, wearRate: 0.65, bonusVials: 18, score: 500 },
  { label: "ADEPT LOCK",  sweetHalf: 18, nearBand: 40, wearRate: 0.78, bonusVials: 22, score: 650 },
  { label: "EXPERT LOCK", sweetHalf: 13, nearBand: 32, wearRate: 0.92, bonusVials: 28, score: 850 }
];

// Art from the owner: lock_plate (wood, rings and lock face), lock_pin and lock_driver (no background).
// The turning disc is a circle taken out of lock_plate. All numbers are on the 640 x 390 lock screen.
const loadArt = (name) => { const img = new Image(); img.src = `assets/${name}.webp?v=171`; return img; };
const LOCK_ART = { plate: loadArt("lock_plate"), pin: loadArt("lock_pin"), driver: loadArt("lock_driver") };
const ready = (img) => img.complete && img.naturalWidth > 0;
const DISC = { x: 318.8, y: 209.9, r: 68, px: -3.5, pw: 647 };
const DRIVER = { x: 308.3, y: 229, w: 276.5, h: 102.1 };
const PIN = { x: 229.1, y: 44.9, w: 102.8, h: 165, tipX: 326.4, tipY: 203.6, lean: 0.529 }; // lean: turns the painted pin upright
let shadows = new WeakMap();
function softShadow(img) {
  let c = shadows.get(img);
  if (!c) { // shrinking to a sixth and back is a cheap blur that works in every browser
    c = document.createElement("canvas"); c.width = Math.ceil(img.naturalWidth / 6); c.height = Math.ceil(img.naturalHeight / 6);
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = "source-in"; g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    shadows.set(img, c);
  }
  return c;
}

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
        x: DISC.x + (Math.random() - 0.5) * 14,
        y: DISC.y + (Math.random() - 0.5) * 24,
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

    // The owner's painted lock. Everything below is measured in 640 x 390 and drawn at double size so it stays sharp.
    if (canvas.width !== 1280) { canvas.width = 1280; canvas.height = 780; }
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.imageSmoothingQuality = "high";
    const W = 640, H = 390, { plate, pin, driver } = LOCK_ART;
    const cx = DISC.x, cy = DISC.y, outerR = 129;
    ctx.fillStyle = "#1d140e";
    ctx.fillRect(0, 0, W, H);
    if (ready(plate)) ctx.drawImage(plate, DISC.px, 0, DISC.pw, H);

    // Glow: green when it opens, faint gold near the sweet spot on the first two locks
    const dist = Math.abs(this.pinAngle - this.targetAngle), warm = this.picksSolvedCount < 2 && dist <= this.sweetHalf + 14 ? 1 - Math.max(0, (dist - this.sweetHalf * 0.5) / (this.sweetHalf + 14)) : 0;
    if (this.unlockedTimer > 0 || warm > 0) {
      const rgb = this.unlockedTimer > 0 ? "103, 232, 120" : "255, 209, 102", a = this.unlockedTimer > 0 ? 0.6 : 0.34 * warm;
      const glow = ctx.createRadialGradient(cx, cy, DISC.r * 0.9, cx, cy, 168);
      glow.addColorStop(0, `rgba(${rgb}, ${a})`); glow.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = glow; ctx.fillRect(cx - 170, cy - 170, 340, 340);
    }

    // The center disc turns 0 to 90 degrees, and carries both tools with it
    const jitter = this.rattling ? Math.sin(time * 95) * 2.4 : 0, turn = ((this.cylinderAngle + jitter) * Math.PI) / 180;
    const onDisc = (draw) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(turn); ctx.translate(-cx, -cy); draw(); ctx.restore(); };
    onDisc(() => {
      ctx.beginPath(); ctx.arc(cx, cy, DISC.r, 0, Math.PI * 2); ctx.clip();
      if (ready(plate)) ctx.drawImage(plate, DISC.px, 0, DISC.pw, H);
    });
    // Each tool is drawn twice: a soft shadow that always falls down and to the right, then the tool itself
    const tool = (img, place, drop) => {
      if (!ready(img)) return;
      ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(drop, drop * 1.3); onDisc(() => place(softShadow(img))); ctx.restore();
      onDisc(() => place(img));
    };
    tool(driver, (img) => ctx.drawImage(img, DRIVER.x, DRIVER.y, DRIVER.w, DRIVER.h), 6);
    if (this.breakFreezeTimer <= 0) {
      const wobble = this.rattling ? Math.sin(time * 120) * (2.5 + this.clipStress * 4.5) : 0;
      tool(pin, (img) => {
        ctx.translate(cx, cy - 6); // the tip sits in the keyhole
        ctx.rotate(((this.pinAngle + wobble) * Math.PI) / 180 + PIN.lean);
        ctx.drawImage(img, PIN.x - PIN.tipX, PIN.y - PIN.tipY, PIN.w, PIN.h);
      }, 5);
    } else { // snapped: the two halves fly apart
      const t = 1 - this.breakFreezeTimer / 0.55;
      if (ready(pin)) for (const half of [0, 1]) onDisc(() => {
        ctx.globalAlpha = 1 - t; ctx.translate(cx + (half ? 14 : -46) * t, cy - 6 + (half ? 60 : -34) * t);
        ctx.rotate((this.pinAngle * Math.PI) / 180 + PIN.lean + (half ? 1.4 : -1.1) * t);
        const h2 = pin.naturalHeight / 2; ctx.drawImage(pin, 0, half * h2, pin.naturalWidth, h2, PIN.x - PIN.tipX, PIN.y - PIN.tipY + half * PIN.h / 2, PIN.w, PIN.h / 2);
      });
    }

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
      const by = cy + outerR + 14;
      ctx.fillStyle = "rgba(10, 12, 16, 0.85)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = this.clipStress > 0.65 ? "#ff453a" : "#ffd166";
      ctx.fillRect(bx, by, bw * Math.min(1, this.clipStress), bh);
    }
  }
}
