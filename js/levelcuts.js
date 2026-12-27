// v1.3: the hard cuts between levels.
//   LEVEL COMPLETE: boss blows up -> white flash -> big slam, fanfare, score count, rank stamp.
//   LEVEL CARD:     hard cut to the next level's painted title card -> straight into the action.
// The art is assets/cards/level_1.webp to level_8.webp (16:9). Swap a file to change a card.

import { sound } from "./audio.js?v=527";

const CARD_SECONDS = 3.4;
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const commas = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const cardArt = (num) => `assets/cards/level_${num}.webp?v=527`;

export class LevelCuts {
  constructor(parent) {
    this.root = el("div", "cut-screen hidden", parent);
    this.root.id = "cut-screen";
    this.root.addEventListener("click", (e) => { if (!e.target.closest("button")) this.press("go"); });
    this.kind = null;
    this.preloaded = {};
  }

  preload(num) {
    if (num < 1 || num > 8 || this.preloaded[num]) return;
    const img = new Image(); img.src = cardArt(num); this.preloaded[num] = img;
  }

  begin(kind) { this.kind = kind; this.t = 0; this.last = performance.now(); this.armed = false; this.fired = new Set(); this.root.replaceChildren(); this.root.className = `cut-screen ${kind}`; }
  hide() { if (this.kind) sound.stopLevelFanfare(); this.kind = null; this.root.classList.add("hidden"); this.root.replaceChildren(); }
  once(key, at, fn) { if (this.t >= at && !this.fired.has(key)) { this.fired.add(key); fn(); } }

  // info: { num, title, stats: [[label, value, format]], rank, note, line: {name, text}, nextLabel }
  complete(info, act) {
    this.begin("complete");
    this.info = info; this.act = act;
    const r = this.root;
    const bg = el("div", "cut-bg", r); bg.style.backgroundImage = `url("${cardArt(info.num)}")`;
    el("div", "cut-rays", r);
    this.feathers = el("canvas", "cut-feathers", r); this.feathers.width = 1280; this.feathers.height = 720;
    const box = el("div", "cut-center", r);
    el("div", "cut-sub", box, info.title);
    this.l1 = el("div", "cut-slam cut-slam-1", box, `LEVEL ${info.num}`);
    this.l2 = el("div", "cut-slam cut-slam-2", box, "COMPLETE!");
    const row = el("div", "cut-stats", box);
    this.cells = info.stats.map(([label, value, format]) => { const c = el("div", "cut-stat", row); el("span", "", c, label); const b = el("strong", "", c, format ? format(0) : "0"); return { c, b, value, format, shown: -1 }; });
    this.stamp = el("div", `cut-rank rank-${info.rank}`, r, info.rank);
    el("small", "", this.stamp, "RANK");
    if (info.part) { // the radio tower part you just won
      this.part = el("div", "cut-part", r); const im = el("img", "", this.part); im.src = `assets/items/${info.part.art}.png?v=527`; im.alt = info.part.name;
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
    const img = el("img", "cut-card-img", r); img.alt = `Level ${opts.num}: ${opts.title}`; img.src = cardArt(opts.num);
    img.onerror = () => { img.remove(); const b = el("div", "cut-center", r); el("div", "cut-slam cut-slam-1 on", b, `LEVEL ${opts.num}`); el("div", "cut-sub", b, opts.title); };
    const bar = el("div", "cut-card-bar", r);
    const go = el("button", "", bar, "GO!  (A / SPACE)"); go.type = "button"; go.addEventListener("click", () => this.press("go", true));
    if (opts.onBriefing) { const b = el("button", "quiet", bar, "HEAR THE BRIEFING  (Y)"); b.type = "button"; b.addEventListener("click", () => this.press("briefing", true)); }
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
    if (this.t < 0.6) return;
    const g = this.feathers.getContext("2d"); g.clearRect(0, 0, 1280, 720);
    for (const b of this.bits) {
      b.y += b.v * dt; b.a += b.w * dt;
      if (b.y > 760) { b.y = -40; b.x = Math.random() * 1280; }
      g.save(); g.translate(b.x + Math.sin(b.a) * 34, b.y); g.rotate(Math.sin(b.a * 1.3) * 1.1); g.scale(1, 0.45 + Math.abs(Math.cos(b.a)) * 0.55);
      g.fillStyle = b.c; g.beginPath(); g.ellipse(0, 0, b.s * 0.38, b.s * 1.15, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -b.s); g.lineTo(0, b.s * 1.4); g.stroke(); g.restore();
    }
  }
}
