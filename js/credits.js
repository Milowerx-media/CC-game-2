// The credits, at the very end of the game. TO ADD A NAME: add a line to CREDITS below, nothing else needs to change.
// Cards fade one into the next. The last one fades to black. A press moves to the next card, holding still for a moment first. v3.0.20
import { sound } from "./audio.js?v=572";

export const CREDITS = [
  { kind: "title", secs: 5, lines: ["CAPTAIN COCKATOO"], art: "assets/story/victory.webp" },
  { kind: "big", secs: 6, small: "CREATED, WRITTEN, DESIGNED AND DIRECTED BY", lines: ["MIKE MILO"], art: "assets/story/credit_director.webp", x: 850, wide: 760 },
  { kind: "big", secs: 5, small: "CODED BY", lines: ["CLAUDE", "ANTHROPIC"], art: "assets/story/credit_code.webp", x: 560 },
  // face = which close-up picture (assets/story/close_*.webp). An eighth name starts a second page by itself.
  { kind: "voices", secs: 9, small: "VOICES", art: "assets/story/credit_voices.webp", x: 705, cast: [
    { role: "CAPTAIN COCKATOO", name: "MIKE MILO", face: "cockatoo_02" },
    { role: "SOCRATES", name: "HORATIO VAN SOLDERMAN", face: "socrates_10" },
    { role: "PETRA", name: "BEVERLY WASHINGTON", face: "petra_01" },
    { role: "BETTO", name: "DAVID SAUNDERS", face: "betto_09" },
    { role: "GENERAL BLACKPAW", name: "MIKE MILO", face: "blackpaw_01" },
    { role: "EMPEROR CALIBAN", name: "BERNARD WORTHINGTON", face: "caliban_01" },
    { role: "MILO", name: "MIKE MILO", face: "milo_01" }
  ] },
  { kind: "hollywood", secs: 7, small: "MADE IN", lines: ["HOLLYWOOD"], art: "assets/story/credit_hollywood.webp" }
];
export const CREDITS_SONG = "love_03_silver_lining.mp3"; // Mile Zero

const W = 1280, H = 720, FADE = 0.9, BLACK = 2.6, PER_PAGE = 7;
const pics = {};
const pic = (src) => { if (!pics[src]) { pics[src] = new Image(); pics[src].src = `${src}?v=572`; } const i = pics[src]; return i.complete && i.naturalWidth > 0 ? i : null; };
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

function pages() {
  const o = [];
  for (const c of CREDITS) if (c.kind !== "voices") o.push(c); else for (let i = 0; i < c.cast.length; i += PER_PAGE) o.push({ ...c, cast: c.cast.slice(i, i + PER_PAGE) });
  return o;
}

export class Credits {
  constructor(parent) {
    this.canvas = document.createElement("canvas"); this.canvas.width = W * 1.5; this.canvas.height = H * 1.5; this.canvas.id = "credits-screen"; this.canvas.className = "hidden"; parent.appendChild(this.canvas);
    this.canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); this.press(); });
    this.active = false;
  }
  open(done, canSkip = false) { // canSkip: opened from the pause menu, so B or Esc closes it at once
    this.canSkip = canSkip;
    this.list = pages(); this.i = 0; this.t = 0; this.time = 0; this.black = -1; this.done = done; this.active = true; this.canvas.classList.remove("hidden");
    for (const c of this.list) { if (c.art) pic(c.art); for (const p of c.cast || []) pic(`assets/story/close_${p.face}.webp`); }
    if (document.fonts && document.fonts.load) document.fonts.load('60px "CutHeadline"').catch(() => {});
    sound.jukePlay({ key: `mz_${CREDITS_SONG}`, url: `assets/music/mile_zero/${CREDITS_SONG}?v=572`, onEnd: () => sound.jukeStop() });
    this.draw();
  }
  press() { if (!this.active || this.black >= 0 || this.t < 0.9) return; this.t = Math.max(this.t, this.list[this.i].secs - FADE); }
  key(code) { if (this.canSkip && (code === "Escape" || code === "KeyP")) this.close(); else this.press(); }
  close() { sound.jukeStop(); this.active = false; this.canvas.classList.add("hidden"); const d = this.done; this.done = null; if (d) d(); }

  update(dt) {
    if (!this.active) return;
    this.t += dt; this.time += dt;
    if (this.black >= 0) { this.black += dt; if (this.black > BLACK + 0.9) { this.close(); return; } }
    else if (this.t >= this.list[this.i].secs) {
      if (this.i < this.list.length - 1) { this.i++; this.t = 0; } else { this.black = 0; sound.desiredBaseVol = 0; } // picture and music go down together
    }
    this.draw();
  }

  text(ctx, s, x, y, size, color, { head = true, align = "center", space = 0, max = 1120 } = {}) {
    ctx.font = head ? `${size}px "CutHeadline", Impact, sans-serif` : `800 ${size}px Inter, sans-serif`; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${space}px`;
    const k = Math.min(1, max / ctx.measureText(s).width); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 5; ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore(); if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
  gold(ctx, y, size) { const g = ctx.createLinearGradient(0, -size, 0, size * 0.1); g.addColorStop(0, "#fff6cf"); g.addColorStop(0.5, "#ffd166"); g.addColorStop(1, "#e08a1e"); return g; }

  draw() {
    const ctx = this.canvas.getContext("2d"), c = this.list[this.i], t = this.t; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = "high";
    this.backdrop(ctx, c, t); const X = c.x || W / 2, max = c.wide || 1120;
    const y0 = (1 - ease(t / 0.8)) * 26, a = ease((t - 0.25) / 0.7), b = ease((t - 0.7) / 0.7);
    if (c.kind === "voices") this.voices(ctx, c, t);
    else {
      const n = c.lines.length, size = c.kind === "title" ? 150 : c.kind === "hollywood" ? 190 : n > 1 ? 122 : 172, top = (c.kind === "hollywood" ? 330 : 420) - (n - 1) * 62 + (c.small ? 0 : -10);
      if (c.small) { ctx.globalAlpha = a; this.text(ctx, c.small, X, top - size - 6 + y0, c.kind === "hollywood" ? 46 : 32, "#ffffff", { head: false, space: 5, max }); }
      c.lines.forEach((s, i) => { ctx.globalAlpha = b; ctx.save(); ctx.translate(X, top + i * (size * 1.14) + y0); const small = i > 0; this.text(ctx, s, 0, 0, small ? size * 0.62 : size, this.gold(ctx, 0, size), { space: 4 }); ctx.restore(); });
    }
    ctx.globalAlpha = 1;
    const last = this.i === this.list.length - 1, dim = this.black >= 0 ? ease(this.black / BLACK) : Math.max(1 - ease(t / FADE), last ? 0 : ease((t - (c.secs - FADE)) / FADE));
    if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); }
  }

  // Gemini's painting, drifting very slowly, darker only where the words go
  backdrop(ctx, c, t) {
    const img = c.art && pic(c.art); if (!img) { ctx.fillStyle = "#15101f"; ctx.fillRect(0, 0, W, H); return; }
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (1.03 + t * 0.006), w = img.naturalWidth * k, h = img.naturalHeight * k; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    if (c.kind === "hollywood") return;
    const x = c.x || W / 2, y = 360, voices = c.kind === "voices", g = ctx.createRadialGradient(x, y, 60, x, y, voices ? 640 : 560); g.addColorStop(0, `rgba(8,5,12,${voices ? 0.82 : 0.66})`); g.addColorStop(0.55, `rgba(8,5,12,${voices ? 0.7 : 0.42})`); g.addColorStop(1, "rgba(8,5,12,0.12)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  voices(ctx, c, t) {
    const CX = c.x || W / 2;
    ctx.globalAlpha = ease(t / 0.7); this.text(ctx, c.small, CX, 104, 74, this.gold(ctx, 0, 74), { space: 6 });
    const n = c.cast.length, step = Math.min(112, 540 / n), y0 = 150 + (560 - step * n) / 2;
    c.cast.forEach((p, i) => {
      const q = ease((t - 0.45 - i * 0.28) / 0.6), y = y0 + i * step + step / 2, img = pic(`assets/story/close_${p.face}.webp`), r = step * 0.44; if (q <= 0) return;
      ctx.globalAlpha = q; ctx.save(); ctx.translate((1 - q) * -40, 0);
      ctx.save(); ctx.beginPath(); ctx.arc(CX, y, r, 0, 7); ctx.fillStyle = "#33406a"; ctx.fill(); ctx.clip();
      if (img) { const f = FACE[p.face] || [0.5, 0.4, 0.55], w = r * 2 / f[2], h = w * img.naturalHeight / img.naturalWidth; ctx.drawImage(img, CX - w * f[0], y - h * f[1], w, h); } ctx.restore();
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, y, r, 0, 7); ctx.stroke();
      this.text(ctx, p.role, CX - r - 28, y + 9, 27, "#cfd6ee", { head: false, align: "right", space: 1, max: 350 });
      this.text(ctx, p.name, CX + r + 28, y + 14, 42, "#ffffff", { align: "left", space: 1, max: 470 }); ctx.restore();
    });
  }
}
// Where the face is in each close-up: middle across, middle down, how much of the width to show
const FACE = { cockatoo_02: [0.53, 0.5, 0.42], socrates_10: [0.5, 0.36, 0.62], petra_01: [0.5, 0.5, 0.75], betto_09: [0.55, 0.3, 0.62], blackpaw_01: [0.5, 0.3, 0.55], caliban_01: [0.56, 0.52, 0.5], milo_01: [0.5, 0.5, 0.8] };
