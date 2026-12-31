// "Look what you got!" The game holds still, and every prize gets its own moment: rays, a big picture, a name and a fanfare.
// Used when a safe opens and when you find or buy a gun. Any button moves on. v3.0.20
import { hiPic, hiCell } from "./hires.js?v=579";
import { sound } from "./audio.js?v=579";
import { barrelArt, BARRELS } from "./barrels.js?v=579";

const W = 1280, H = 720, HOLD = 2.7;
const pics = {};
const pic = (src) => { if (!pics[src]) { pics[src] = hiPic(`${src}?v=579`); } const i = pics[src]; return i.complete && i.naturalWidth > 0 ? i : null; };
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const back = (t) => { t = Math.min(1, Math.max(0, t)) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };

export class Reveal {
  constructor(parent) {
    this.canvas = document.createElement("canvas"); this.canvas.width = W; this.canvas.height = H; this.canvas.id = "reveal-screen"; this.canvas.className = "hidden"; parent.appendChild(this.canvas);
    this.canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); this.press(); });
    this.active = false;
  }

  // prizes: [{ art: "assets/...png" | barrel: "rapid", name, desc, tag, color, count }]
  open({ prizes, safe = false, title = "", done }) {
    if (!prizes.length) { if (done) done(); return; }
    if (this.active) { this.list.push(...prizes); const was = this.done; this.done = () => { if (was) was(); if (done) done(); }; return; }
    prizes.forEach((p) => { if (p.desc) p.desc = p.desc.replace(/\s*[\u2014\u2013]\s*(.)/g, (m, c) => `. ${c.toUpperCase()}`); if (p.tag === "COMMON") p.tag = ""; });
    this.list = prizes; this.title = title; this.done = done; this.safe = safe; this.i = -1; this.t = 0; this.active = true; this.bits = [];
    prizes.forEach((p) => p.art && pic(p.art)); barrelArt(); if (safe) pic("assets/safe_syndicate.png");
    this.canvas.classList.remove("hidden"); sound.playShortFanfare();
    if (!safe) this.next();
  }

  next() {
    this.i++; this.t = 0;
    if (this.i > this.list.length || (this.i === this.list.length && this.list.length === 1)) { this.close(); return; }
    const p = this.list[this.i]; if (!p) { sound.playPowerup(); return; } // everything together, one last look
    sound.playPowerup(); if (p.barrel || p.big) { if (this.i > 0 || this.safe) sound.playShortFanfare(); sound.playMagicBoom(); }
    const c = p.color || "#ffd166";
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, v = 260 + Math.random() * 520; this.bits.push({ x: W / 2, y: 320, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 3 + Math.random() * 6, t: 0.9 + Math.random() * 0.8, c: Math.random() < 0.5 ? c : "#fff3c4", s: Math.random() * 6 }); }
  }

  press() { if (this.active && this.t > (this.i < 0 ? 0.25 : 0.45)) this.next(); }
  close() { this.active = false; this.canvas.classList.add("hidden"); const d = this.done; this.done = null; if (d) d(); }

  update(dt) {
    if (!this.active) return;
    this.t += dt;
    if (this.i < 0 ? this.t > 1.15 : this.t > (this.i === this.list.length ? 1.9 : HOLD)) { this.next(); if (!this.active) return; }
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 700 * dt; b.vx *= 1 - dt; }
    this.bits = this.bits.filter((b) => b.t > 0);
    this.draw();
  }

  thing(ctx, p, x, y, size, t) {
    if (p.barrel) {
      const img = barrelArt(), B = BARRELS[p.barrel]; if (!img) return; const w = size * 1.75, h = w * 230 / 400;
      ctx.drawImage(img, ...hiCell(img, B.cell % 3 * 400, (B.cell / 3 | 0) * 230, 400, 230), x - w / 2, y - h / 2, w, h); return;
    }
    const img = pic(p.art); if (!img) { ctx.fillStyle = p.color || "#ffd166"; ctx.beginPath(); ctx.arc(x, y, size * 0.35, 0, 7); ctx.fill(); return; }
    const k = size / Math.max(img.naturalWidth, img.naturalHeight); ctx.drawImage(img, x - img.naturalWidth * k / 2, y - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
  }

  rays(ctx, x, y, color, t, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 780); g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.globalAlpha = 0.34 * a;
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 800, i * 0.4488, i * 0.4488 + 0.2); ctx.fill(); }
    ctx.globalAlpha = 0.75 * a; const h = ctx.createRadialGradient(0, 0, 10, 0, 0, 270); h.addColorStop(0, color); h.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 270, 0, 7); ctx.fill();
    ctx.restore();
  }

  text(ctx, s, x, y, font, fill, max = 1120) {
    ctx.font = font; ctx.textAlign = "center"; ctx.lineJoin = "round"; let k = Math.min(1, max / ctx.measureText(s).width);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 10; ctx.strokeStyle = "rgba(8,6,14,0.92)"; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
  }

  draw() {
    const ctx = this.canvas.getContext("2d"), t = this.t, p = this.list[this.i], all = this.i === this.list.length; this.clock = (this.clock || 0) + 1 / 60; const T = this.clock;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = "high";
    const bg = ctx.createRadialGradient(W / 2, 330, 60, W / 2, 330, 800); bg.addColorStop(0, "#3a2350"); bg.addColorStop(0.55, "#1a1230"); bg.addColorStop(1, "#080611"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (this.i < 0) { // the safe rattles, then bursts
      const s = pic("assets/safe_syndicate.png"), q = ease(t / 1.05), shake = 4 + q * 16; this.rays(ctx, W / 2, 350, "#ffd166", T, q);
      if (s) { const h = 380 * (1 + q * 0.14), w = h * s.naturalWidth / s.naturalHeight; ctx.save(); ctx.translate(W / 2 + (Math.random() - 0.5) * shake, 370 + (Math.random() - 0.5) * shake); ctx.rotate((Math.random() - 0.5) * 0.05 * q); ctx.drawImage(s, -w / 2, -h / 2, w, h); ctx.restore(); }
      this.text(ctx, "SAFE CRACKED!", W / 2, 110, "900 72px Inter, sans-serif", "#ffd166"); ctx.fillStyle = `rgba(255,255,255,${Math.max(0, (t - 0.95) / 0.2)})`; ctx.fillRect(0, 0, W, H); return;
    }
    const color = all ? "#ffd166" : p.color || "#ffd166"; this.rays(ctx, W / 2, 320, color, T, Math.min(1, t * 3));
    if (all) {
      this.text(ctx, "ALL YOURS!", W / 2, 130, "900 76px Inter, sans-serif", "#ffd166"); const n = this.list.length, gap = Math.min(300, 1080 / n);
      this.list.forEach((q, i) => { const k = back((t - i * 0.09) / 0.35), x = W / 2 + (i - (n - 1) / 2) * gap; if (k <= 0) return; ctx.save(); ctx.translate(x, 360); ctx.scale(k, k); this.thing(ctx, q, 0, 0, Math.min(210, gap * 0.72), T); ctx.restore(); if (t > 0.3) this.text(ctx, q.name, x, 520, "900 24px Inter, sans-serif", "#ffffff", gap - 16); });
    } else {
      const k = back(t / 0.42), bob = Math.sin(T * 2.4) * 9, out = 1 + Math.max(0, 0.3 - t) * 4;
      ctx.save(); ctx.translate(W / 2, 318 + bob); ctx.rotate((1 - Math.min(1, t / 0.42)) * -0.8 + Math.sin(T * 1.5) * 0.03); ctx.scale(Math.max(0.01, k), Math.max(0.01, k)); this.thing(ctx, p, 0, 0, 330 * Math.min(1, out), T); ctx.restore();
      if (this.title) this.text(ctx, this.title, W / 2, 84, "900 44px Inter, sans-serif", "#ffd166");
      const y = 586 + (1 - ease(t / 0.3)) * 60; ctx.globalAlpha = ease(t / 0.25);
      if (p.tag) this.text(ctx, p.tag, W / 2, y - 66, "900 22px Inter, sans-serif", color);
      this.text(ctx, p.name, W / 2, y, "900 60px Inter, sans-serif", "#ffffff"); if (p.desc) this.text(ctx, p.desc, W / 2, y + 44, "600 25px Inter, sans-serif", "#e9e2f7"); ctx.globalAlpha = 1;
      if (this.list.length > 1) for (let i = 0; i < this.list.length; i++) { ctx.fillStyle = i <= this.i ? "#ffd166" : "rgba(255,255,255,0.25)"; ctx.beginPath(); ctx.arc(W / 2 + (i - (this.list.length - 1) / 2) * 26, 688, 7, 0, 7); ctx.fill(); }
      const f = Math.max(0, 1 - t / 0.22); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * 0.85})`; ctx.fillRect(0, 0, W, H); }
    }
    for (const b of this.bits) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.s + b.t * 7); ctx.globalAlpha = Math.min(1, b.t * 2); ctx.fillStyle = b.c; ctx.fillRect(-b.r, -b.r * 0.4, b.r * 2, b.r * 0.8); ctx.restore(); }
  }
}
