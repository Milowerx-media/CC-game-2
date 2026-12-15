// Fallout-Style Tactile Lockpicking Mini-Game with Sergeant Socrates Coach!
// Controls:
//   - Xbox Controller: Left Stick rotates Paperclip • Right Stick / RT / A turns Screwdriver • B exits
//   - Mouse + Keyboard: Move Mouse (or ←/→) rotates Paperclip • Hold W / D / Space (or TURN LOCK btn) turns Screwdriver • Esc exits
//   - Mobile / Touch: Drag directly across the lock to rotate Paperclip • Press & hold TURN LOCK button to turn Screwdriver

import { sound } from "./audio.js?v=68";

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
        if (!this.active) return;
        setAngleFromClientX(e.clientX);
      });
      canvas.addEventListener(
        "touchstart",
        (e) => {
          if (!this.active || !e.touches.length) return;
          e.preventDefault();
          setAngleFromClientX(e.touches[0].clientX);
        },
        { passive: false }
      );
      canvas.addEventListener(
        "touchmove",
        (e) => {
          if (!this.active || !e.touches.length || this.isTurning()) return;
          e.preventDefault();
          setAngleFromClientX(e.touches[0].clientX);
        },
        { passive: false }
      );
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

  open(safe, { onUnlocked, onClose, onRumble } = {}) {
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
    this.breakFreezeTimer = 0;
    this.unlockedTimer = 0;
    this.sparks = [];
    this.paperclips = Math.max(3, this.paperclips); // Never lock player out without clips!
    this.active = true;

    this._setTip(
      "Rotate Left Stick or Mouse to angle the paperclip, then push Right Stick or hold D / TURN LOCK to twist the screwdriver. Easy does it, rookie!"
    );
    this._syncHud();
    if (this.dom.overlay) this.dom.overlay.classList.remove("hidden");
    sound.playUiSelect();
  }

  close() {
    if (!this.active) return;
    this.active = false;
    this.turningKey = false;
    this.turningBtn = false;
    this.turningGp = false;
    this.keyLeft = false;
    this.keyRight = false;
    if (this.dom.btnTurn) this.dom.btnTurn.classList.remove("active");
    if (this.dom.overlay) this.dom.overlay.classList.add("hidden");
    sound.playUiSelect();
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
    if (code === "ArrowRight") {
      this.keyRight = true;
      return true;
    }
    if (code === "KeyD" || code === "KeyW" || code === "ArrowUp" || code === "Space" || code === "Enter") {
      this.turningKey = true;
      return true;
    }
    return true;
  }

  handleKeyUp(code) {
    if (!this.active) return false;
    if (code === "ArrowLeft" || code === "KeyA") this.keyLeft = false;
    if (code === "ArrowRight") this.keyRight = false;
    if (code === "KeyD" || code === "KeyW" || code === "ArrowUp" || code === "Space" || code === "Enter") {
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
      this.dom.clipsEl.textContent = `${this.paperclips} Paperclip${this.paperclips === 1 ? "" : "s"} Remaining`;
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
          // Paperclip snapped!
          this.paperclips = Math.max(0, this.paperclips - 1);
          this.clipStress = 0;
          this.rattling = false;
          this.breakFreezeTimer = 0.55;
          sound.playCrateBreak();
          this._spawnSparks(18, "#ff6b57");
          if (this.onRumble) this.onRumble(0.65, 0.5, 180);
          if (this.paperclips <= 0) {
            this.paperclips = 3; // Socrates hands you 3 spare brass wire clips so you're never soft-locked!
            this._setTip("SNAP! Outta clips — here, take 3 of my spare brass wires and try again!");
          } else {
            this._setTip("SNAP! Broke a paperclip! Release TURN before pushing too hard on a jam.");
          }
          this._syncHud();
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

    // 1. Dark blurred Syndicate rusted steel safe-door backdrop
    const bg = ctx.createRadialGradient(cx, cy, 45, cx, cy, W * 0.65);
    bg.addColorStop(0, "#3a2516");
    bg.addColorStop(0.55, "#1f140d");
    bg.addColorStop(1, "#090706");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle hazard-stripe trim along top & bottom edges of the safe face
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#e3a92b";
    for (let sx = -40; sx < W + 40; sx += 44) {
      ctx.beginPath();
      ctx.moveTo(sx, 0); ctx.lineTo(sx + 20, 0);
      ctx.lineTo(sx + 6, 18); ctx.lineTo(sx - 14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx, H - 18); ctx.lineTo(sx + 20, H - 18);
      ctx.lineTo(sx + 6, H); ctx.lineTo(sx - 14, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Riveted mounting collar around the lock cylinder
    const outerR = 114;
    ctx.save();
    ctx.translate(cx, cy);

    // Ambient warm green glow on unlock OR subtle warm gold proximity shimmer on Novice lock!
    const dist = Math.abs(this.pinAngle - this.targetAngle);
    if (this.unlockedTimer > 0) {
      const winGlow = ctx.createRadialGradient(0, 0, 50, 0, 0, 175);
      winGlow.addColorStop(0, "rgba(103, 232, 120, 0.55)");
      winGlow.addColorStop(1, "rgba(103, 232, 120, 0)");
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 175, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.picksSolvedCount < 2 && dist <= this.sweetHalf + 14) {
      // Gentle beginner warmth halo so new players learn the feel immediately!
      const warm = 1 - Math.max(0, (dist - this.sweetHalf * 0.5) / (this.sweetHalf + 14));
      const g = ctx.createRadialGradient(0, 0, 82, 0, 0, 138);
      g.addColorStop(0, `rgba(255, 209, 102, ${(0.28 * warm).toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 138, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer cast-steel bezel ring
    const bezelGrad = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    bezelGrad.addColorStop(0, "#6d7682");
    bezelGrad.addColorStop(0.45, "#3b424d");
    bezelGrad.addColorStop(1, "#1e232b");
    ctx.fillStyle = bezelGrad;
    ctx.strokeStyle = "#0e1116";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bezel notches / weathered ring ticks
    ctx.strokeStyle = "rgba(200, 212, 226, 0.25)";
    ctx.lineWidth = 2;
    for (let deg = -80; deg <= 80; deg += 20) {
      const a = ((deg - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (outerR - 14), Math.sin(a) * (outerR - 14));
      ctx.lineTo(Math.cos(a) * (outerR - 5), Math.sin(a) * (outerR - 5));
      ctx.stroke();
    }

    // 2. Rotating Inner Lock Cylinder Core (turns 0° -> 90° with screwdriver!)
    const rattleJitter = this.rattling ? Math.sin(time * 95) * 2.4 : 0;
    const cylRad = ((this.cylinderAngle + rattleJitter) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(cylRad);

    const coreR = 84;
    const coreGrad = ctx.createRadialGradient(-18, -22, 10, 0, 0, coreR);
    coreGrad.addColorStop(0, "#8f9aa8");
    coreGrad.addColorStop(0.65, "#505966");
    coreGrad.addColorStop(1, "#2a303a");
    ctx.fillStyle = coreGrad;
    ctx.strokeStyle = "#12161c";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Weathered pits & scratches on metal cylinder face
    ctx.fillStyle = "rgba(18, 22, 28, 0.35)";
    for (let i = 0; i < 18; i++) {
      const pa = i * 2.399;
      const pr = 26 + ((i * 19) % 48);
      ctx.beginPath();
      ctx.arc(Math.cos(pa) * pr, Math.sin(pa) * pr, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Deep vertical Keyhole Slot (classic Fallout keyhole profile!)
    ctx.fillStyle = "#08090c";
    ctx.strokeStyle = "#222730";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -48, 20, 96, 4);
    ctx.fill();
    ctx.stroke();
    // Side tumbler notch inside keyhole
    ctx.fillRect(-10, 22, 26, 12);

    // 3. Bent Silver Paperclip (Bobby Pin) sticking out from top of keyhole!
    if (this.breakFreezeTimer <= 0) {
      ctx.save();
      const pinJitter = this.rattling ? Math.sin(time * 120) * (3 + this.clipStress * 5) : 0;
      const pinRad = ((this.pinAngle + pinJitter) * Math.PI) / 180;
      ctx.translate(0, -16);
      ctx.rotate(pinRad);

      // Paperclip stress glow if close to snapping
      if (this.clipStress > 0.35) {
        ctx.shadowColor = "#ff5c4d";
        ctx.shadowBlur = 12 * this.clipStress;
      }

      // Metallic bent steel paperclip wire (crinkled grip ridges + tip inside keyhole!)
      ctx.strokeStyle = this.clipStress > 0.72 ? "#ff9f88" : "#cfd8e3";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -24);
      ctx.lineTo(-4, -38);
      ctx.lineTo(4, -54);
      ctx.lineTo(-4, -72);
      ctx.lineTo(4, -92);
      ctx.lineTo(0, -152);
      ctx.stroke();

      // Specular metallic highlight line
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-1, 8);
      ctx.lineTo(-1, -148);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Red-Handled Flathead Screwdriver slotted into the bottom of the keyhole!
    ctx.save();
    ctx.translate(0, 26);
    ctx.rotate(0.28);
    // Steel flathead shaft
    const shaftGrad = ctx.createLinearGradient(0, -5, 0, 5);
    shaftGrad.addColorStop(0, "#dfe6ef");
    shaftGrad.addColorStop(0.5, "#838e9c");
    shaftGrad.addColorStop(1, "#3b424d");
    ctx.fillStyle = shaftGrad;
    ctx.strokeStyle = "#14181e";
    ctx.lineWidth = 1.8;
    ctx.fillRect(-6, -4.5, 138, 9);
    ctx.strokeRect(-6, -4.5, 138, 9);

    // Classic rugged red fluted screwdriver handle!
    const handleGrad = ctx.createLinearGradient(128, -22, 128, 22);
    handleGrad.addColorStop(0, "#d94e43");
    handleGrad.addColorStop(0.45, "#9e2a22");
    handleGrad.addColorStop(1, "#4d120e");
    ctx.fillStyle = handleGrad;
    ctx.beginPath();
    ctx.roundRect(126, -18, 125, 36, 14);
    ctx.fill();
    ctx.stroke();
    // Molded grip ridge lines
    ctx.strokeStyle = "rgba(255, 195, 180, 0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(142, -7); ctx.lineTo(234, -7);
    ctx.moveTo(142, 7); ctx.lineTo(234, 7);
    ctx.stroke();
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
