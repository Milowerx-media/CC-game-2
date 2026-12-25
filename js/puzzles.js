// v1.2: two more ways into a safe, using the same pop-up window as the lockpick.
//   FusePuzzle  - turn the wire tiles until power runs from the battery to the lock.
//   CodePuzzle  - work out a 3-symbol code from clues, in five tries.
// Both have the same methods as LockpickMinigame, so game.js can treat all three alike.
// No timers and no bobby pins: these are for thinking. Every clue has a shape AND a color.

import { sound } from "./audio.js?v=174";

class SafePuzzle {
  constructor(dom) {
    this.dom = dom;
    this.active = false;
    this.wonT = 0;
    this.lostT = 0;
    this.solved = 0;
    this.held = {};
    dom.canvas.addEventListener("click", (e) => {
      if (!this.active || this.wonT > 0 || this.lostT > 0) return;
      const r = dom.canvas.getBoundingClientRect();
      this.tap(((e.clientX - r.left) / r.width) * dom.canvas.width, ((e.clientY - r.top) / r.height) * dom.canvas.height);
    });
    dom.btnTurn.addEventListener("click", () => { if (this.active && this.wonT <= 0 && this.lostT <= 0) this.confirm(); });
    dom.btnExit.addEventListener("click", () => this.close());
  }

  open(safe, opts = {}) {
    this.safe = safe;
    this.opts = opts;
    this.active = true;
    this.wonT = 0; this.lostT = 0; this.t = 0;
    this.held = { a: true, x: 0, y: 0 }; // ignore the button press that opened the safe
    this.setup();
    this.dom.tierEl.textContent = `${this.title} // ${(safe.label || "SYNDICATE SAFE").toUpperCase()}`;
    this.dom.btnTurn.textContent = this.buttonText;
    this.dom.overlay.classList.remove("hidden");
    sound.playUiSelect();
  }

  tip(text) { this.dom.tipText.textContent = text; }
  resetInputs() { this.held = { a: true, x: 0, y: 0 }; }
  resetForNewRun() { this.solved = 0; }

  close() {
    if (!this.active) return;
    if (this.wonT > 0) { this.finish(); return; }
    this.active = false;
    this.dom.overlay.classList.add("hidden");
    sound.playUiSelect();
    if (this.opts.onClose) this.opts.onClose();
  }

  win(msg) {
    this.wonT = 1.1;
    sound.playPowerup(); sound.playDoorEnter();
    if (this.opts.onRumble) this.opts.onRumble(0.4, 0.55, 190);
    this.tip(msg);
  }

  finish() {
    this.active = false; this.wonT = 0; this.solved++;
    this.dom.overlay.classList.add("hidden");
    if (this.opts.onUnlocked) this.opts.onUnlocked(this.safe, { score: 600 + Math.min(4, this.solved) * 100, bonusVials: 18 + Math.min(4, this.solved) * 3 });
  }

  handleKeyDown(code) {
    if (!this.active) return false;
    if (code === "Escape" || code === "Tab" || code === "KeyB") { this.close(); return true; }
    if (this.wonT > 0 || this.lostT > 0) return true;
    if (code === "ArrowLeft" || code === "KeyA") this.move(-1, 0);
    else if (code === "ArrowRight" || code === "KeyD") this.move(1, 0);
    else if (code === "ArrowUp" || code === "KeyW") this.move(0, -1);
    else if (code === "ArrowDown" || code === "KeyS") this.move(0, 1);
    else if (code === "Space" || code === "Enter" || code === "KeyE") this.confirm();
    return true;
  }
  handleKeyUp() { return this.active; }

  applyGamepad(lx, rx, ry, button, exit, dt, ly = 0, dpad = null) {
    if (!this.active) return;
    if (exit) { this.close(); return; }
    const x = dpad && dpad.x ? dpad.x : Math.abs(lx) > 0.5 && Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : 0;
    const y = dpad && dpad.y ? dpad.y : Math.abs(ly) > 0.5 && Math.abs(ly) >= Math.abs(lx) ? Math.sign(ly) : 0;
    if (this.wonT <= 0 && this.lostT <= 0) {
      if (x && x !== this.held.x) this.move(x, 0);
      if (y && y !== this.held.y) this.move(0, y);
      if (button && !this.held.a) this.confirm();
    }
    this.held = { a: Boolean(button), x, y };
  }

  update(dt) {
    if (!this.active) return;
    this.t += dt;
    if (this.wonT > 0) { this.wonT -= dt; if (this.wonT <= 0) this.finish(); }
    if (this.lostT > 0) { this.lostT -= dt; if (this.lostT <= 0) { this.lostT = 0; this.setup(); } }
  }

  backdrop(ctx, W, H) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.68);
    g.addColorStop(0, "#2f3338"); g.addColorStop(0.7, "#17191c"); g.addColorStop(1, "#08090a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.03)"; ctx.lineWidth = 1;
    for (let y = 10; y < H; y += 7) { ctx.beginPath(); ctx.moveTo((y * 19) % 140, y); ctx.lineTo(W - ((y * 13) % 120), y); ctx.stroke(); }
    for (const [x, y] of [[24, 24], [W - 24, 24], [24, H - 24], [W - 24, H - 24]]) {
      ctx.fillStyle = "#565b61"; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = "#1c1e20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.stroke();
    }
  }
}

// ------------------------------------------------------------------ fuse box
const UP = 1, RIGHT = 2, DOWN = 4, LEFT = 8;
const turn = (m) => ((m << 1) & 15) | (m >> 3);
const DIRS = [[UP, 0, -1, DOWN], [RIGHT, 1, 0, LEFT], [DOWN, 0, 1, UP], [LEFT, -1, 0, RIGHT]];

export class FusePuzzle extends SafePuzzle {
  get title() { return "FUSE BOX"; }
  get buttonText() { return "🔧 TURN TILE (A / SPACE)"; }

  setup() {
    const big = this.solved >= 2;
    this.C = big ? 7 : 6; this.R = big ? 4 : 3;
    const { C, R } = this, n = C * R;
    const at = (x, y) => y * C + x;
    // Walk a random route from the left edge to the right edge, then fill the gaps with decoys.
    this.inRow = Math.floor(Math.random() * R);
    const m = new Array(n).fill(0), seen = new Set();
    let x = 0, y = this.inRow, from = LEFT;
    for (;;) {
      seen.add(at(x, y));
      const ways = [];
      if (y > 0 && !seen.has(at(x, y - 1))) ways.push([UP, 0, -1, DOWN]);
      if (y < R - 1 && !seen.has(at(x, y + 1))) ways.push([DOWN, 0, 1, UP]);
      ways.push([RIGHT, 1, 0, LEFT]);
      const [dir, dx, dy, back] = ways[Math.floor(Math.random() * ways.length)];
      m[at(x, y)] = from | dir;
      if (x === C - 1 && dir === RIGHT) { this.outRow = y; break; }
      x += dx; y += dy; from = back;
    }
    for (let i = 0; i < n; i++) if (!m[i]) m[i] = [UP | DOWN, UP | RIGHT, UP | RIGHT, UP | RIGHT | DOWN][Math.floor(Math.random() * 4)];
    this.tiles = m.map((v) => { let k = Math.floor(Math.random() * 4); while (k--) v = turn(v); return v; });
    if (this.trace()) this.tiles[at(0, this.inRow)] = turn(this.tiles[at(0, this.inRow)]);
    this.trace();
    this.spin = new Array(n).fill(0);
    this.cx = 0; this.cy = this.inRow; this.turns = 0;
    this.tip("Turn the wires so power runs from the battery on the left to the lock on the right. Live wires glow yellow!");
    this.hud();
  }

  hud() { this.dom.clipsEl.textContent = `🔧 Turns: ${this.turns}`; }

  trace() {
    const { C, R } = this;
    this.live = new Set();
    const first = this.inRow * C;
    if (!(this.tiles[first] & LEFT)) return false;
    const queue = [first]; this.live.add(first);
    while (queue.length) {
      const i = queue.pop(), x = i % C, y = (i - x) / C;
      for (const [bit, dx, dy, back] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (!(this.tiles[i] & bit) || nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
        const j = ny * C + nx;
        if (!this.live.has(j) && this.tiles[j] & back) { this.live.add(j); queue.push(j); }
      }
    }
    const last = this.outRow * C + C - 1;
    return this.live.has(last) && Boolean(this.tiles[last] & RIGHT);
  }

  move(dx, dy) {
    this.cx = (this.cx + dx + this.C) % this.C; this.cy = (this.cy + dy + this.R) % this.R;
    sound.playUiSelect();
  }

  confirm() {
    const i = this.cy * this.C + this.cx, before = this.live.size;
    this.tiles[i] = turn(this.tiles[i]); this.spin[i] = 1; this.turns++;
    sound.playLadderStep();
    this.hud();
    if (this.trace()) this.win("Power's flowing! Listen to that lock hum. Vault's open!");
    else if (this.live.size > before) this.tip("There it goes, the power's reaching farther! Keep following the glow.");
  }

  grid(W, H) {
    const s = Math.min((W - 170) / this.C, (H - 60) / this.R);
    return { s, x0: (W - s * this.C) / 2, y0: (H - s * this.R) / 2 };
  }

  tap(px, py) {
    const { s, x0, y0 } = this.grid(this.dom.canvas.width, this.dom.canvas.height);
    const x = Math.floor((px - x0) / s), y = Math.floor((py - y0) / s);
    if (x < 0 || y < 0 || x >= this.C || y >= this.R) return;
    this.cx = x; this.cy = y; this.confirm();
  }

  render(time) {
    if (!this.active) return;
    const cv = this.dom.canvas, ctx = cv.getContext("2d");
    if (cv.width !== 640) { cv.width = 640; cv.height = 390; } // the painted lock uses a double-size canvas
    const W = cv.width, H = cv.height;
    this.backdrop(ctx, W, H);
    const { s, x0, y0 } = this.grid(W, H), won = this.wonT > 0;
    const glow = 0.75 + Math.sin(time * 10) * 0.25;
    const wire = (on) => { ctx.strokeStyle = on ? `rgba(255,214,92,${glow})` : "#7d6a58"; ctx.lineWidth = on ? 9 : 7; ctx.shadowColor = on ? "#ffb52e" : "transparent"; ctx.shadowBlur = on ? 14 : 0; };
    ctx.lineCap = "round";
    // battery and lock, wired to their rows
    const by = y0 + (this.inRow + 0.5) * s, ly = y0 + (this.outRow + 0.5) * s;
    wire(true); ctx.beginPath(); ctx.moveTo(x0 - 26, by); ctx.lineTo(x0, by); ctx.stroke();
    wire(won); ctx.beginPath(); ctx.moveTo(x0 + s * this.C, ly); ctx.lineTo(x0 + s * this.C + 26, ly); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#c33f2e"; ctx.fillRect(x0 - 62, by - 20, 34, 40); ctx.fillStyle = "#e9e2d2"; ctx.fillRect(x0 - 62, by - 6, 34, 26);
    ctx.fillStyle = "#1c1e20"; ctx.font = "900 20px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("+", x0 - 45, by + 14);
    const lx = x0 + s * this.C + 46;
    ctx.strokeStyle = won ? "#67e878" : "#aeb4bb"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lx + (won ? 8 : 0), ly - 14, 10, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = won ? "#67e878" : "#d4a84f"; ctx.fillRect(lx - 17, ly - 12, 34, 28);
    ctx.fillStyle = "#1c1e20"; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, 7); ctx.fill();

    for (let i = 0; i < this.tiles.length; i++) {
      const x = i % this.C, y = (i - x) / this.C, px = x0 + x * s, py = y0 + y * s, on = this.live.has(i);
      ctx.fillStyle = on ? "#3b3426" : "#24272b"; ctx.strokeStyle = "#0d0e10"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(px + 3, py + 3, s - 6, s - 6, 7); ctx.fill(); ctx.stroke();
      this.spin[i] = Math.max(0, this.spin[i] - 0.14);
      ctx.save(); ctx.translate(px + s / 2, py + s / 2); ctx.rotate(-this.spin[i] * Math.PI / 2);
      wire(on);
      for (const [bit, dx, dy] of DIRS) if (this.tiles[i] & bit) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dx * (s / 2 - 5), dy * (s / 2 - 5)); ctx.stroke(); }
      ctx.restore(); ctx.shadowBlur = 0;
      if (x === this.cx && y === this.cy && !won) { ctx.strokeStyle = "#5ceeff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px + 2, py + 2, s - 4, s - 4, 8); ctx.stroke(); }
    }
  }
}

// ------------------------------------------------------------------ code lock
const SYMBOLS = [
  { name: "SUN", color: "#ffd166" }, { name: "DROP", color: "#5ceeff" }, { name: "LEAF", color: "#67e878" },
  { name: "HEART", color: "#ff6b7d" }, { name: "MOON", color: "#c9a4ff" }
];

function drawSymbol(ctx, i, x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = ctx.strokeStyle = SYMBOLS[i].color; ctx.beginPath();
  if (i === 0) { ctx.arc(0, 0, r * 0.5, 0, 7); ctx.fill(); ctx.lineWidth = r * 0.17; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } }
  if (i === 1) { ctx.moveTo(0, -r); ctx.bezierCurveTo(r * 0.35, -r * 0.35, r * 0.75, 0, r * 0.68, r * 0.38); ctx.arc(0, r * 0.32, r * 0.68, 0.1, Math.PI - 0.1); ctx.bezierCurveTo(-r * 0.75, 0, -r * 0.35, -r * 0.35, 0, -r); ctx.fill(); }
  if (i === 2) { ctx.moveTo(-r * 0.75, r * 0.75); ctx.quadraticCurveTo(-r * 0.9, -r * 0.7, r * 0.85, -r * 0.85); ctx.quadraticCurveTo(r * 0.8, r * 0.8, -r * 0.75, r * 0.75); ctx.fill(); ctx.strokeStyle = "#17191c"; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.7); ctx.lineTo(r * 0.45, -r * 0.45); ctx.stroke(); }
  if (i === 3) { ctx.moveTo(0, r * 0.85); ctx.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.6, -r * 1.15, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.6, -r * 1.15, r * 1.5, -r * 0.2, 0, r * 0.85); ctx.fill(); }
  if (i === 4) { ctx.arc(0, 0, r * 0.9, Math.PI * 0.35, Math.PI * 1.65); ctx.quadraticCurveTo(-r * 0.35, 0, Math.cos(Math.PI * 0.35) * r * 0.9, Math.sin(Math.PI * 0.35) * r * 0.9); ctx.fill(); }
  ctx.restore();
}

export class CodePuzzle extends SafePuzzle {
  get title() { return "CODE LOCK"; }
  get buttonText() { return "🔢 TRY THIS CODE (A / SPACE)"; }

  setup() {
    const bag = [0, 1, 2, 3, 4];
    this.code = [0, 1, 2].map(() => bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
    this.guess = [0, 1, 2]; this.slot = 0; this.tries = [];
    this.max = 5;
    this.tip("Three different symbols open this one. Check mark: right spot. Arrows: it's in the code, but in another spot. X: not in the code.");
    this.hud();
  }

  hud() { this.dom.clipsEl.textContent = `🔢 Tries left: ${this.max - this.tries.length}`; }
  move(dx, dy) {
    if (dx) this.slot = (this.slot + dx + 3) % 3;
    if (dy) this.guess[this.slot] = (this.guess[this.slot] + dy + 5) % 5;
    sound.playUiSelect();
  }

  confirm() {
    if (new Set(this.guess).size < 3) { this.tip("All three symbols have to be different."); sound.playDeflect(); return; }
    const marks = this.guess.map((g, i) => (g === this.code[i] ? 2 : this.code.includes(g) ? 1 : 0));
    this.tries.push({ g: [...this.guess], marks });
    this.hud();
    if (marks.every((m) => m === 2)) { this.win("That's the code! Sharp thinking, soldier. Vault's open!"); return; }
    sound.playLadderStep();
    if (this.tries.length >= this.max) { this.lostT = 2.6; this.tip("Out of tries. The lock is picking a brand-new code. Go again!"); return; }
    const right = marks.filter((m) => m === 2).length, near = marks.filter((m) => m === 1).length;
    this.tip(right + near === 3 ? "You've got all the right symbols! Now sort out the order." : right ? `${right} in the right spot. Keep that and change the rest.` : "Something there belongs in the code, just not where you put it.");
  }

  tap(px, py) {
    for (let i = 0; i < 3; i++) {
      const x = 150 + (i - 1) * 88;
      if (Math.abs(px - x) > 42) continue;
      this.slot = i;
      if (py > 95 && py < 195) this.move(0, -1); else if (py >= 195 && py < 300) this.move(0, 1);
      return;
    }
  }

  render(time) {
    if (!this.active) return;
    const cv = this.dom.canvas, ctx = cv.getContext("2d");
    if (cv.width !== 640) { cv.width = 640; cv.height = 390; } // the painted lock uses a double-size canvas
    const W = cv.width, H = cv.height;
    this.backdrop(ctx, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#cfd6dd"; ctx.font = "900 15px Inter, sans-serif"; ctx.fillText("YOUR CODE", 150, 74);
    for (let i = 0; i < 3; i++) {
      const x = 150 + (i - 1) * 88, sel = i === this.slot && this.wonT <= 0;
      ctx.fillStyle = "#101214"; ctx.strokeStyle = this.wonT > 0 ? "#67e878" : sel ? "#5ceeff" : "#4b5056"; ctx.lineWidth = sel ? 4 : 2.5;
      ctx.beginPath(); ctx.roundRect(x - 37, 150, 74, 90, 10); ctx.fill(); ctx.stroke();
      drawSymbol(ctx, this.guess[i], x, 195, 25);
      ctx.fillStyle = sel ? "#5ceeff" : "#6a7077";
      ctx.beginPath(); ctx.moveTo(x, 116); ctx.lineTo(x + 17, 138); ctx.lineTo(x - 17, 138); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, 274); ctx.lineTo(x + 17, 252); ctx.lineTo(x - 17, 252); ctx.fill();
    }
    ctx.font = "700 13px Inter, sans-serif"; ctx.fillStyle = "#9aa3ab"; ctx.fillText("Pick from:", 150, 318);
    SYMBOLS.forEach((_, i) => drawSymbol(ctx, i, 150 + (i - 2) * 42, 344, 13));
    // history
    ctx.strokeStyle = "#3a3f45"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(300, 40); ctx.lineTo(300, H - 40); ctx.stroke();
    for (let k = 0; k < this.max; k++) {
      const y = 62 + k * 66, row = this.tries[k];
      ctx.fillStyle = "#6a7077"; ctx.font = "900 15px Inter, sans-serif"; ctx.fillText(String(k + 1), 326, y + 6);
      for (let i = 0; i < 3; i++) {
        const x = 378 + i * 82;
        ctx.fillStyle = "#1d2023"; ctx.strokeStyle = row ? ["#5b6168", "#ffb84d", "#67e878"][row.marks[i]] : "#2c3035"; ctx.lineWidth = row ? 3 : 1.5;
        ctx.beginPath(); ctx.roundRect(x - 32, y - 27, 64, 54, 8); ctx.fill(); ctx.stroke();
        if (!row) continue;
        ctx.globalAlpha = row.marks[i] ? 1 : 0.45; drawSymbol(ctx, row.g[i], x - 9, y, 15); ctx.globalAlpha = 1;
        ctx.fillStyle = ctx.strokeStyle; ctx.font = "900 17px Inter, sans-serif"; ctx.fillText(["✕", "⇄", "✓"][row.marks[i]], x + 20, y + 6);
      }
    }
  }
}
