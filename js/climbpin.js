// DR. PINFEATHER in The Climb. He pops in with his teleport backpack, says his piece, tosses a bomb and pops out again.
// Used by js/climb.js: new Pin(climb), then update() and draw() every frame. The lines and voices are in js/game.js (climbHooks.pin).
import { sound } from "./audio.js?v=561";
import { talkOpen } from "./beaks.js?v=561";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const IN = 0.5, TOSS = 0.55, OUT = 0.45;            // seconds: popping in, throwing, popping out
const FIRST = 2, AGAIN = [6, 10];                 // how soon after you reach a floor he shows up, and how long until he is back
const FUSE = 1.5, BLAST = 92, SIZE = 0.31;
const TALK = ["07", "05", "12", "03", "09"];                      // the drawings he talks with
// His drawings (assets/poses/pinfeather) and where the mouth is in each: middle, half width, just under the beak tip, chin. They are drawn with the
// mouth wide open, so to talk the chin is squeezed up toward the beak and let down again.
const PICS = { "03": ["belly_laugh_wide", 175, 42, 70, 107], "05": ["wild_idea_point_up", 122, 38, 97, 121], "07": ["wave_arms_frantic", 170, 32, 97, 122], "09": ["jump_cheer_fists", 131, 38, 73, 101], "12": ["tap_temple_madly", 162, 36, 104, 128], "16": ["double_point_snarl"] };
const KNOT = { "03": [186, 124], "05": [118, 143], "07": [158, 137], "09": [132, 121], "12": [152, 143], "16": [131, 141] }; // his scarf knot: the backpack straps hang from there
const pics = {}, mouths = {};
const load = () => { for (const n in PICS) if (!pics[n]) { pics[n] = new Image(); pics[n].src = `assets/poses/pinfeather/${n}_${PICS[n][0]}.webp?v=561`; } };
function picture(n, open) { // open: 1 = as drawn, 0 = shut
  const img = pics[n]; if (!img || !img.complete || !img.naturalWidth) return null;
  const [, mx, half, y0, y1] = PICS[n], step = Math.round(clamp(1 - open, 0, 1) * 4); if (!mx || !step) return img;
  const key = n + step; if (mouths[key]) return mouths[key];
  const c = document.createElement("canvas"), w = c.width = img.naturalWidth, h = c.height = img.naturalHeight, g = c.getContext("2d"), y2 = y1 + 10; g.drawImage(img, 0, 0);
  for (let x = Math.max(0, mx - half); x < Math.min(w, mx + half); x++) { const k = Math.cos((x + 0.5 - mx) / half * Math.PI / 2) ** 0.7 * step / 4 * 0.8, m = y1 - (y1 - y0) * k; g.clearRect(x, y0, 1, y2 - y0); g.drawImage(img, x, y0, 1, y1 - y0, x, y0, 1, m - y0); g.drawImage(img, x, y1, 1, y2 - y1, x, m, 1, y2 - m); }
  return (mouths[key] = c);
}

export class Pin {
  constructor(climb) { this.c = climb; this.v = null; this.wait = 2.6; this.fresh = true; this.bombs = []; this.sparks = []; this.count = 0; load(); }
  // A new floor: he comes to say something about it.
  floor() { this.wait = FIRST; this.fresh = true; }
  // The very end: he watches from the air while the tower drops.
  finale(x, y, dur) { this.bombs = []; this.v = { x, y, t: 0, dur, n: 0, face: 1, last: true, f: 0 }; sound.playTeleport(false); }

  update(dt) {
    const c = this.c, { fx, hooks } = c.env, me = c.up()[0], quiet = c.roof && c.roof.pick >= 0;
    for (const s of this.sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } this.sparks = this.sparks.filter((s) => s.t < s.life);
    const v = this.v;
    if (!v) {
      if (!me || quiet || c.done) { if (quiet) this.bombs = []; return this.fly(dt); }
      this.wait -= dt;
      if (this.wait <= 0) {
        const side = me.p.footX < 640 ? 1 : -1, x = clamp(me.p.footX + side * (250 + Math.random() * 90), 130, 1150);
        this.v = { x, y: me.p.footY - 120, t: 0, dur: 0, n: this.count++, face: -side, fresh: this.fresh, f: c.floor, two: c.floor > 5 }; this.fresh = false; sound.playTeleport(false); this.burst(x, me.p.footY - 170);
      }
      return this.fly(dt);
    }
    const was = v.t; v.t += dt;
    if (!v.last) {
      if (was < IN * 0.7 && v.t >= IN * 0.7) v.dur = hooks.pin(v.f, v.fresh); // he starts talking; dur = how long the line is
      if (me) { v.y += clamp((me.p.footY - 120 - v.y) * 3.2, -420, 420) * dt; if (Math.abs(me.p.footX - v.x) > 40) v.face = Math.sign(me.p.footX - v.x); } // keeps up with you, also on a ladder
      const toss = IN + v.dur + TOSS * 0.45;
      if (was < toss && v.t >= toss && !quiet) {
        for (const lead of v.two ? [0, v.face * 150] : [0]) { const T = 0.75, tx = clamp((me ? me.p.footX : v.x) + lead, 80, 1200); this.bombs.push({ x: v.x + v.face * 34, y: v.y - 62, vx: (tx - v.x - v.face * 34) / T, vy: -330, a: 0, fuse: -1 }); } sound.playPunchSwing();
      }
    }
    const end = v.last ? v.dur : IN + v.dur + TOSS;
    if (was < end && v.t >= end) { sound.playTeleport(true); this.burst(v.x, v.y - 50); }
    if (v.t >= end + OUT) { this.v = null; this.wait = AGAIN[0] + Math.random() * (AGAIN[1] - AGAIN[0]); }
    this.fly(dt);
  }
  burst(x, y) { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, s = 90 + (i * 37 % 190); this.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.35 + (i * 13 % 30) / 100 }); } }

  // The bombs: they bounce once, sit there blinking, and go off. Shoot one and it goes off early.
  fly(dt) {
    const c = this.c, floors = this.bombs.length ? c.floorsAt().filter((f) => f[3] !== "top") : [];
    for (const b of this.bombs) {
      const oy = b.y; b.vy = Math.min(820, b.vy + 1500 * dt); b.x = clamp(b.x + b.vx * dt, 50, 1230); b.y += b.vy * dt; b.a += b.vx * dt / 18;
      let land = null; if (b.vy > 0) for (const f of floors) if (b.x > f[0] && b.x < f[1] && oy <= f[2] + 12 && b.y >= f[2] && (!land || f[2] < land[2])) land = f;
      if (land) { b.y = land[2]; if (b.fuse < 0) { b.fuse = FUSE; b.vy = -240; b.vx *= 0.25; sound.playLand(); } else { b.vy = 0; b.vx *= Math.max(0, 1 - 6 * dt); if (land[3] === "girder") b.x += land[4].vx * dt; } }
      b.age = (b.age || 0) + dt; if (b.age > 4) b.boom = true;
      if (b.fuse >= 0) { const q = b.fuse; b.fuse -= dt; if (Math.floor(q * 4) !== Math.floor(b.fuse * 4)) sound.playUiSelect(); if (b.fuse <= 0) b.boom = true; }
      for (const s of c.shots) if (s.good && s.life > 0 && Math.hypot(s.x - b.x, s.y - b.y + 16) < 30) { s.life = 0; b.boom = true; if (s.r) s.r.p.addSuper(6); c.env.hooks.points(150, b.x, b.y - 40); }
      if (b.boom) this.blow(b);
    }
    this.bombs = this.bombs.filter((b) => !b.boom);
  }
  blow(b) {
    const c = this.c, { fx } = c.env, y = b.y - 16; sound.playExplosion(true); fx.shake(9, 0.25); fx.addShockwave(b.x, y, BLAST + 20, "#ff9f2e"); fx.burstDebris(b.x, y, 16, ["#ffd23f", "#ff7b1a", "#d8392b", "#3a322b"]);
    for (const r of c.up()) if (Math.hypot(r.p.footX - b.x, r.p.footY - r.p.h * 0.45 - y) < BLAST) c.hurt(r, Math.sign(r.p.footX - b.x) || 1);
    for (const e of c.foes) if (Math.hypot(e.x - b.x, e.y - 50 - y) < BLAST) c.hit(e, 3, null); // his own people had better stand back too
  }

  draw(ctx, t) {
    for (const b of this.bombs) this.bomb(ctx, b, t);
    const v = this.v;
    if (v) {
      const end = v.last ? v.dur : IN + v.dur + TOSS, k = v.t < IN ? v.t / IN : v.t > end ? 1 - (v.t - end) / OUT : 1, show = clamp(k * 1.6 - 0.6, 0, 1), y = v.y + Math.sin(t * 3.1) * 7, talk = this.c.env.hooks.pinTalking();
      if (k < 1) { // the teleport beam
        const w = 8 + 62 * Math.sin(k * Math.PI), g = ctx.createLinearGradient(v.x - w, 0, v.x + w, 0); g.addColorStop(0, "rgba(140,90,255,0)"); g.addColorStop(0.3, "rgba(160,110,255,.75)"); g.addColorStop(0.5, "rgba(235,255,255,.95)"); g.addColorStop(0.7, "rgba(90,240,255,.75)"); g.addColorStop(1, "rgba(90,240,255,0)");
        ctx.fillStyle = g; ctx.fillRect(v.x - w, y - 150, w * 2, 175);
        for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i / 4) % 1; ctx.strokeStyle = `rgba(190,245,255,${1 - q})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(v.x, y + 10 - q * 150, 30 + w * 0.5, 9, 0, 0, TAU); ctx.stroke(); }
      }
      if (show > 0) {
        const tossing = !v.last && v.t > IN + v.dur, n = v.t < IN ? "09" : v.t > end ? "03" : tossing ? "16" : v.last ? "03" : TALK[(v.n + Math.floor((v.t - IN) / 1.15)) % TALK.length];
        ctx.save(); ctx.globalAlpha = show; ctx.translate(v.x, y); ctx.scale(2 - k, 0.4 + 0.6 * k); this.pack(ctx, t, v.face);
        const img = picture(n, v.t < IN || v.t > end ? 1 : talk ? talkOpen(t) : 0);
        if (img) { ctx.save(); ctx.rotate(Math.sin(t * 2.3) * 0.04); ctx.scale(v.face * SIZE, SIZE); ctx.drawImage(img, -img.width / 2, -img.height); this.straps(ctx, n, img); ctx.restore(); }
        if (tossing && v.t < IN + v.dur + TOSS * 0.45) this.bomb(ctx, { x: v.face * 34, y: -46, a: 0, fuse: -1 }, t);
        ctx.restore();
      }
    }
    for (const s of this.sparks) { const q = 1 - s.t / s.life; ctx.fillStyle = s.vx > 0 ? "#7df3ff" : "#b48cff"; ctx.globalAlpha = q; ctx.fillRect(s.x - 3 * q, s.y - 3 * q, 6 * q, 6 * q); } ctx.globalAlpha = 1;
  }
  straps(c, n, img) {
    const [kx, ky] = KNOT[n]; c.lineCap = "round";
    for (const s of [-1, 1]) { if (n === "16" && s < 0) continue; const x = kx - img.width / 2, y = ky - img.height; // his arm is in front of that one
      for (const [col, w] of [["#22140a", 15], ["#7a4a22", 10]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x + s * 44, y + 6); c.quadraticCurveTo(x + s * 42, y + 32, x + s * 47, y + 58); c.stroke(); }
      c.fillStyle = "#e0a94a"; c.fillRect(x + s * 42 - 8, y + 26, 16, 13); c.fillStyle = "#4a2d10"; c.fillRect(x + s * 42 - 4, y + 29, 8, 7); }
  }
  // The backpack: a brass box with two glowing tubes, two prongs with a spark jumping between them, and two little jets.
  pack(c, t, face) {
    c.save(); c.scale(face, 1);
    for (const x of [-27, 27]) { const l = 20 + Math.sin(t * 41 + x) * 7; const g = c.createLinearGradient(0, -24, 0, -24 + l); g.addColorStop(0, "#eaffff"); g.addColorStop(0.4, "#59e6ff"); g.addColorStop(1, "rgba(130,80,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 7, -24); c.lineTo(x + 7, -24); c.lineTo(x, -24 + l); c.fill(); c.fillStyle = "#4a4038"; c.fillRect(x - 8, -31, 16, 8); }
    let g = c.createLinearGradient(-36, 0, 36, 0); g.addColorStop(0, "#6d4a1c"); g.addColorStop(0.25, "#e0a94a"); g.addColorStop(0.6, "#a87326"); g.addColorStop(1, "#4f3312"); c.fillStyle = g; c.strokeStyle = "#2a1c0c"; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-37, -80, 74, 52, 9); c.fill(); c.stroke();
    for (const x of [-42, 42]) {
      c.fillStyle = "#3a322b"; c.fillRect(x - 8, -86, 16, 6); c.fillRect(x - 8, -36, 16, 6);
      g = c.createLinearGradient(x - 7, 0, x + 7, 0); g.addColorStop(0, "#1f7f9c"); g.addColorStop(0.4, "#d8ffff"); g.addColorStop(1, "#5a3fd0"); c.fillStyle = g; c.fillRect(x - 6, -80, 12, 44); c.fillStyle = `rgba(255,255,255,${0.2 + Math.sin(t * 13 + x) * 0.2})`; c.fillRect(x - 6, -80, 12, 44);
      c.strokeStyle = "#8c8176"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -86); c.lineTo(x * 0.86, -116); c.stroke(); c.fillStyle = "#e0a94a"; c.beginPath(); c.arc(x * 0.86, -118, 5.5, 0, TAU); c.fill();
    }
    c.strokeStyle = Math.sin(t * 50) > 0 ? "#d8ffff" : "#a98bff"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-36, -118); for (let i = 1; i < 8; i++) c.lineTo(-36 + i * 9, -122 - Math.sin(i / 8 * Math.PI) * 10 + Math.sin(t * 60 + i * 9) * 6); c.lineTo(36, -118); c.stroke();
    c.restore();
  }
  bomb(c, b, t) {
    const lit = b.fuse >= 0, k = lit ? 1 - b.fuse / FUSE : 0, blink = lit && Math.sin(t * (14 + k * 40)) > 0;
    if (lit) { c.strokeStyle = `rgba(255,80,40,${0.35 + k * 0.4})`; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.arc(b.x, b.y - 16, BLAST, 0, TAU); c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(b.x, b.y - 16); c.rotate(b.a); const s = 1 + (blink ? 0.12 : 0); c.scale(s, s);
    const g = c.createRadialGradient(-6, -7, 2, 0, 0, 18); g.addColorStop(0, blink ? "#ffb09a" : "#8b8f9c"); g.addColorStop(0.35, blink ? "#d8392b" : "#343843"); g.addColorStop(1, "#0e0f14"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill();
    c.fillStyle = "#5b5f6b"; c.fillRect(-5, -21, 10, 7); c.strokeStyle = "#d9b98a"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -21); c.quadraticCurveTo(4, -31, 11, -29); c.stroke();
    c.fillStyle = Math.sin(t * 47) > 0 ? "#fff3b0" : "#ff9f2e"; for (let i = 0; i < 5; i++) { const a = t * 20 + i * 1.257, r = 5 + Math.sin(t * 60 + i * 2) * 3; c.beginPath(); c.arc(11 + Math.cos(a) * r, -29 + Math.sin(a) * r, 2, 0, TAU); c.fill(); }
    c.restore();
  }
}
