// v1.3: the hard cuts between levels.
//   LEVEL COMPLETE: boss blows up -> white flash -> big slam, fanfare, score count, rank stamp.
//   LEVEL CARD:     hard cut to the next level's painted title card -> straight into the action.
// The art is assets/cards/level_1.webp to level_8.webp (16:9). Swap a file to change a card.

import { sound } from "./audio.js?v=580";

const CARD_SECONDS = 3.4;
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const commas = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const PICS = {}, PARTY = ["victory", "cheer_cockatoo", "cheer_petra", "cheer_socrates", "cheer_betto", "medals"];
const pic = (n) => { if (!PICS[n]) { PICS[n] = new Image(); PICS[n].src = `assets/story/${n}.webp?v=580`; } const i = PICS[n]; return i.complete && i.naturalWidth > 0 ? i : null; };
// Who stands where on the podium: x, feet, height on a 1280 x 720 picture, 1 = facing the other way, when he lands
const TEAM = [["betto", 838, 512, 172, 0, 0.95], ["socrates", 545, 492, 146, 0, 0.75], ["petra", 737, 492, 142, 0, 0.85], ["cockatoo", 640, 466, 186, 0, 0.62]];
const cardArt = (num) => `assets/cards/level_${num}.webp?v=580`;

export class LevelCuts {
  constructor(parent) {
    this.root = el("div", "cut-screen hidden", parent);
    this.root.id = "cut-screen";
    this.root.addEventListener("click", (e) => { if (!e.target.closest("button")) this.press("go"); });
    this.kind = null;
    this.preloaded = {};
  }

  preload(num) {
    PARTY.forEach(pic);
    if (num < 1 || num > 8 || this.preloaded[num]) return;
    const img = new Image(); img.src = cardArt(num); this.preloaded[num] = img;
  }

  begin(kind) { this.kind = kind; this.t = 0; this.last = performance.now(); this.armed = false; this.fired = new Set(); this.root.replaceChildren(); this.root.className = `cut-screen ${kind}`; }
  hide() { if (this.kind) sound.stopLevelFanfare(); this.kind = null; this.root.classList.add("hidden"); this.root.replaceChildren(); }
  once(key, at, fn) { if (this.t >= at && !this.fired.has(key)) { this.fired.add(key); fn(); } }

  // info: { num, title, stats: [[label, value, format]], rank, note, line: {name, text}, nextLabel }
  complete(info, act) { this.team = info.team || null;
    this.begin("complete");
    this.info = info; this.act = act;
    const r = this.root;
    this.feathers = el("canvas", "cut-feathers", r); this.feathers.width = 1920; this.feathers.height = 1080; // the whole party: street, podium, heroes, fireworks
    PARTY.forEach(pic); this.rockets = []; this.sparks = []; this.nextRocket = 0.7;
    const box = el("div", "cut-center cut-party", r);
    el("div", "cut-sub", box, info.title);
    this.l1 = el("div", "cut-slam cut-slam-1", box, `LEVEL ${info.num}`);
    this.l2 = el("div", "cut-slam cut-slam-2", box, "COMPLETE!");
    el("div", "cut-gap", box); // the podium shows through here
    const row = el("div", "cut-stats", box);
    this.cells = info.stats.map(([label, value, format]) => { const c = el("div", "cut-stat", row); el("span", "", c, label); const b = el("strong", "", c, format ? format(0) : "0"); return { c, b, value, format, shown: -1 }; });
    this.stamp = el("div", `cut-rank cut-medal rank-${info.rank}`, r);
    this.stamp.style.backgroundPositionX = `${["S", "A", "B", "C"].indexOf(info.rank) * 25}%`; el("b", "", this.stamp, info.rank);
    if (info.part) { // the radio tower part you just won
      this.part = el("div", "cut-part", r); const im = el("img", "", this.part); im.src = `assets/items/${info.part.art}.png?v=580`; im.alt = info.part.name;
      el("b", "", this.part, info.part.name); el("small", "", this.part, `TOWER PART ${info.part.num} OF 7`);
    } else this.part = null;
    this.foot = el("div", "cut-foot", box);
    if (info.line) { const q = el("div", "cut-line", this.foot); el("b", "", q, info.line.name); el("span", "", q, info.line.text); }
    if (info.note) el("div", "cut-note", this.foot, info.note);
    const btns = el("div", "cut-btns", this.foot);
    for (const [key, label, cls] of [["go", info.nextLabel, "primary"], ["replay", "REPLAY  (X)", ""], ["title", "TITLE  (B)", ""]]) {
      const b = el("button", cls, btns, label); b.type = "button"; b.addEventListener("click", () => this.press(key, true));
    }
    el("div", "cut-flash", r);
    this.bits = Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * 1280, y: -40 - Math.random() * 620, v: 130 + Math.random() * 170, s: 7 + Math.random() * 11, a: Math.random() * 6, w: 1 + Math.random() * 2.5, c: ["#ffffff", "#ffd166", "#5ceeff", "#ff6ec7", "#6fd06a", "#ff7a4a"][i % 6] }));
    sound.playLevelFanfare();
  }

  // opts: { num, title, subtitle, onDone, onBriefing, auto }
  card(opts) {
    this.begin("card");
    this.opts = opts;
    const r = this.root;
    const back = el("div", "cut-card-back", r); back.style.backgroundImage = `url("${cardArt(opts.num)}")`;
    const img = el("img", "cut-card-img", r); img.alt = `Level ${opts.shown || opts.num}: ${opts.title}`; img.src = cardArt(opts.num);
    img.onerror = () => { img.remove(); const b = el("div", "cut-center", r); el("div", "cut-slam cut-slam-1 on", b, `LEVEL ${opts.shown || opts.num}`); el("div", "cut-sub", b, opts.title); };
    const bar = el("div", "cut-card-bar", r);
    const go = el("button", "", bar, "GO!  (A / SPACE)"); go.type = "button"; go.addEventListener("click", () => this.press("go", true));
    if (opts.onBriefing) { const b = el("button", "quiet", bar, `${opts.num === 1 ? "SEE THE STORY" : "HEAR THE BRIEFING"}  (Y)`); b.type = "button"; b.addEventListener("click", () => this.press("briefing", true)); }
    el("div", "cut-flash", r);
    sound.playCutSlam(true);
  }

  // One button press. The first press on LEVEL COMPLETE skips to the end of the count-up.
  press(key, fromButton = false) {
    if (!this.kind || this.t < 0.45) return;
    if (this.kind === "complete") {
      if (!this.armed) { if (key === "go") { this.t = Math.max(this.t, 2.7); this.update(0); } return; }
      const act = this.act[key];
      if (act) { sound.playCutSlam(false); act(); }
      return;
    }
    const { onDone, onBriefing } = this.opts;
    if (key === "briefing" && onBriefing) { this.hide(); onBriefing(); }
    else if (key === "go") { sound.playCutSlam(false); this.hide(); onDone(); }
  }

  update(dt) {
    if (!this.kind) return;
    // Real clock, not game time, so the slams stay on the fanfare when a slow phone drops frames.
    const now = performance.now(); dt = Math.min(0.25, (now - this.last) / 1000); this.last = now;
    this.t += dt;
    if (this.kind === "card") {
      if (this.t >= CARD_SECONDS) { const done = this.opts.onDone; this.hide(); done(); }
      return;
    }
    const slam = (node, big) => { node.classList.add("on"); this.root.classList.remove("shake"); void this.root.offsetWidth; this.root.classList.add("shake"); sound.playCutSlam(big); };
    this.once("l1", 0.22, () => slam(this.l1, false));
    this.once("l2", 0.62, () => slam(this.l2, true));
    this.cells.forEach((cell, i) => {
      const at = 1.05 + i * 0.22, f = Math.max(0, Math.min(1, (this.t - at) / 0.42));
      this.once(`s${i}`, at, () => cell.c.classList.add("on"));
      const v = cell.value * (1 - Math.pow(1 - f, 2)), text = cell.format ? cell.format(v) : commas(v);
      if (f > 0 && text !== cell.shown) { cell.b.textContent = text; cell.shown = text; if (f < 1 && Math.floor(this.t * 22) !== this.tick) { this.tick = Math.floor(this.t * 22); sound.playPickup(false); } }
    });
    this.once("part", 1.9, () => { if (this.part) this.part.classList.add("on"); });
    this.once("rank", 2.45, () => slam(this.stamp, true));
    this.once("foot", 2.65, () => { this.foot.classList.add("on"); this.armed = true; });
    this.drawFeathers(dt);
  }

  drawFeathers(dt) {
    const g = this.feathers.getContext("2d"), t = this.t, bg = pic("victory"); g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.imageSmoothingQuality = "high";
    const kick = Math.max(0, 1 - Math.abs(t - 0.68) / 0.3) * 7, z = 1.03 + Math.max(0, 0.5 - t) * 0.5 + Math.sin(t * 0.3) * 0.008;
    g.fillStyle = "#1a1016"; g.fillRect(0, 0, 1280, 720); g.save(); g.translate(640 + (Math.random() - 0.5) * kick, 400 + (Math.random() - 0.5) * kick); g.scale(z, z); g.translate(-640, -400);
    if (bg) g.drawImage(bg, 0, 0, 1280, 720);
    // the sun turns its rays
    g.save(); g.translate(640, 230); g.globalCompositeOperation = "lighter"; g.rotate(t * 0.12); const sun = g.createRadialGradient(0, 0, 20, 0, 0, 620); sun.addColorStop(0, "rgba(255,226,150,0.30)"); sun.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = sun;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 640, i * 0.5236, i * 0.5236 + 0.22); g.fill(); } g.restore();
    this.fireworks(g, dt, t);
    // The team drops onto the podium one by one and cannot stop jumping
    TEAM.forEach(([who, x, y, h, flip, at], i) => {
      if (this.team && !this.team.includes(who)) return; // still locked up somewhere
      const img = pic(`cheer_${who}`), q = (t - at) / 0.28; if (!img || q < 0) return;
      const drop = q < 1 ? (1 - q * q) * 420 : 0, p = t - at - 0.28, hop = p > 0.35 ? Math.abs(Math.sin(p * (5 + i * 0.35) + i)) : 0, sq = q >= 1 && p < 0.16 ? 0.84 + p : 1 - Math.max(0, 0.12 - hop) * 0.6, w = h * img.naturalWidth / img.naturalHeight;
      g.fillStyle = `rgba(20,8,4,${0.4 * (1 - hop * 0.5)})`; g.beginPath(); g.ellipse(x, y, w * 0.34 * (1 - hop * 0.25), 7, 0, 0, 7); g.fill();
      g.save(); g.translate(x, y - drop - hop * 24); g.rotate(Math.sin(p * 2.6 + i * 2) * 0.03); g.scale((flip ? -1 : 1) * (2 - sq), sq); g.shadowColor = "rgba(255,214,120,0.75)"; g.shadowBlur = 26; g.drawImage(img, -w / 2, -h, w, h); g.restore();
      this.once(`land${i}`, at + 0.28, () => { for (let n = 0; n < 12; n++) this.sparks.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -40 - Math.random() * 90, l: 0.5, m: 0.5, c: "255,226,170", r: 5, dust: true }); });
    });
    g.restore();
    const sh = g.createLinearGradient(0, 470, 0, 720); sh.addColorStop(0, "rgba(16,8,14,0)"); sh.addColorStop(0.45, "rgba(16,8,14,0.6)"); sh.addColorStop(1, "rgba(16,8,14,0.9)"); g.globalAlpha = Math.min(1, Math.max(0, (t - 0.9) * 2)); g.fillStyle = sh; g.fillRect(0, 470, 1280, 250); g.globalAlpha = 1;
    if (t < 0.6) return;
    for (const b of this.bits) {
      b.y += b.v * dt; b.a += b.w * dt;
      if (b.y > 760) { b.y = -40; b.x = Math.random() * 1280; }
      g.save(); g.translate(b.x + Math.sin(b.a) * 34, b.y); g.rotate(Math.sin(b.a * 1.3) * 1.1); g.scale(1, 0.45 + Math.abs(Math.cos(b.a)) * 0.55);
      g.fillStyle = b.c; g.beginPath(); g.ellipse(0, 0, b.s * 0.38, b.s * 1.15, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -b.s); g.lineTo(0, b.s * 1.4); g.stroke(); g.restore();
    }
  }

  // Real fireworks on top of the painted ones: up, bang, a ball of sparks that hangs and falls
  fireworks(g, dt, t) {
    if (t > this.nextRocket && this.rockets.length < 4) { this.nextRocket = t + 0.35 + Math.random() * 0.8; const left = Math.random() < 0.5; this.rockets.push({ x: left ? 90 + Math.random() * 330 : 860 + Math.random() * 330, y: 470, to: 70 + Math.random() * 190, c: ["255,120,150", "255,214,110", "120,220,255", "150,255,170", "210,150,255"][Math.floor(Math.random() * 5)] }); }
    g.save(); g.globalCompositeOperation = "lighter";
    for (const r of this.rockets) {
      r.y -= 620 * dt; g.strokeStyle = `rgba(${r.c},0.8)`; g.lineWidth = 3; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + Math.sin(r.y * 0.05) * 3, r.y + 40); g.stroke();
      if (r.y <= r.to) { r.dead = true; const n = 54, v = 170 + Math.random() * 120; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = i % 2 ? 1 : 0.62, l = 1 + Math.random() * 0.5; this.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v * k, vy: Math.sin(a) * v * k, l, m: l, c: Math.random() < 0.2 ? "255,255,255" : r.c, r: 2.6 }); } }
    }
    this.rockets = this.rockets.filter((r) => !r.dead);
    for (const p of this.sparks) {
      p.l -= dt; const slow = Math.pow(p.dust ? 0.05 : 0.18, dt); p.vx *= slow; p.vy = p.vy * slow + 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) continue;
      const a = Math.min(1, p.l / p.m * 1.4); g.strokeStyle = `rgba(${p.c},${p.dust ? a * 0.4 : a})`; g.lineWidth = p.r; g.lineCap = "round"; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); g.stroke();
    }
    this.sparks = this.sparks.filter((p) => p.l > 0); g.restore();
  }
}
