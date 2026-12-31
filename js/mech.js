// THE SHOWDOWN: two robots forty stories tall, one city.
// THE FEATHERNATOR against Caliban's MEGACAT. The Captain drives from the head (walk, turn, jump, block, punch, shove, and a pulse ray from the eyes).
// Left trigger: Socrates's rockets. Right trigger: Petra's cannon. Betto and General Blackpaw bring the ammunition (js/mechcrew.js). Combos: jump + punch, super + shove.
// One player does it all; every extra controller takes over one of them.
// Caliban's robot comes apart: break a shoulder and the arm is gone, break a knee and he hops. With no legs left he still hops.
// Buildings (js/bricks.js) break brick by brick and can be knocked over onto somebody.
//
// Everything is measured in pixels of the paintings: the street is y = 0, up is negative, a robot is about 1200 tall. The camera zooms out to fit both.
import { HUE } from "./mechlines.js?v=575";
import { sound } from "./audio.js?v=575";
import { Bricks, City } from "./bricks.js?v=575";
import { ART, BIKE, ok } from "./skyrun.js?v=575";
import { hiPic } from "./hires.js?v=575";
import { crew } from "./mechcrew.js?v=575";

const W = 1280, H = 720, G = 3000, RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), rnd = (a, b) => a + Math.random() * (b - a);
// Every painted piece: size, and where its joints are. Made by tools/mech_art.py
const P = {
  h_head: {w: 230, h: 325, a: [78.0, 293.0], eye: [138.0, 178.0]},
  h_torso: {w: 346, h: 402, neck: [211.5, 87.0], near: [63.5, 152.0], far: [298.5, 87.0], waist: [182.5, 377.0], core: [253.5, 215.0]},
  h_hips: {w: 264, h: 217, a: [136.0, 35.5], near: [60.0, 156.5], far: [217.0, 148.5]},
  h_arm: {w: 193, h: 328, a: [80.0, 116.5], b: [78.0, 273.5]},
  h_fist: {w: 287, h: 161, a: [40.5, 47.0], b: [265.5, 79.0]},
  h_gun: {w: 348, h: 174, a: [52.5, 40.0], b: [332.5, 120.0]},
  h_thigh: {w: 151, h: 310, a: [47.5, 48.0], b: [69.5, 262.0]},
  h_shin: {w: 176, h: 291, a: [79.5, 64.0], b: [92.5, 256.0]},
  h_foot: {w: 270, h: 138, a: [102.0, 32.0], b: [132.0, 134.0]},
  v_head: {w: 286, h: 260, a: [257.5, 190.5], eye: [87.5, 134.5], jaw: [85.5, 212.5]},
  v_torso: {w: 342, h: 448, neck: [118.5, 134.0], near: [243.5, 191.0], far: [50.5, 184.0], waist: [220.5, 397.0], core: [126.5, 307.0]},
  v_hips: {w: 210, h: 218, a: [89.5, 28.0], near: [153.5, 151.0], far: [38.5, 158.0]},
  v_arm: {w: 232, h: 296, a: [146.0, 121.0], b: [166.0, 251.0]},
  v_claw: {w: 284, h: 229, a: [247.5, 34.5], b: [47.5, 156.5]},
  v_fist: {w: 272, h: 245, a: [205.5, 37.5], b: [45.5, 182.5]},
  v_thigh: {w: 168, h: 278, a: [134.0, 57.5], b: [99.0, 215.5]},
  v_shin: {w: 151, h: 302, a: [80.0, 42.5], b: [90.0, 275.5]},
  v_foot: {w: 238, h: 240, a: [146.0, 44.0], b: [113.0, 233.0]},
  v_torso2: {w: 450, h: 566, neck: [192.8, 119.2], near: [344.8, 211.2], waist: [248.8, 463.2], core: [160.8, 315.2]},
  v_head2: {w: 491, h: 539, a: [423.6, 344.0], eye: [175.6, 256.0]},
  jet: {w: 357, h: 178, a: [177.6, 92.1]},
  drone: {w: 175, h: 181, a: [87.6, 91.8]},
  blimp: {w: 359, h: 189, a: [178.5, 94.5]},
  tub: {w: 609, h: 315, a: [303.0, 111.2], seat: [348.0, 77.2], claw: [445.5, 273.8], gun: [605.5, 126.2], fan: [168.0, 226.2]},
  jeep: {w: 540, h: 323, a: [255.3, 147.0], seat: [220.8, 124.0], claw: [338.1, 278.1], gun: [538.2, 121.7], fan: [104.4, 211.4], fan2: [401.6, 211.4]},
  h_front: {w: 530, h: 755, a: [276.5, 745.5]},
  v_front: {w: 596, h: 780, a: [298.5, 769.0]},
  heli: {w: 816, h: 350, a: [313.1, 158.1], hub: [311.9, 12.4], tail: [790.5, 60.1], hook: [305.0, 344.1], gun: [27.9, 244.9]},
  b_theater: {w: 530, h: 653},
  b_green: {w: 560, h: 672},
  b_tower: {w: 418, h: 729},
  b_hotel: {w: 525, h: 695},
  b_brick: {w: 447, h: 731},
  b_bank: {w: 440, h: 706}
};
const pics = {}; const pic = (n) => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = `assets/mech/${n}.webp?v=575`; } return ok(pics[n]) ? pics[n] : null; };

// The same picture after a beating: 1 dented, 2 cracked, 3 about to fall apart. Painted once and kept
const worn = {}; const wornPic = (n, k) => {
  const im = pic(n); if (!im || !k) return im; const id = n + k; if (worn[id]) return worn[id]; const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d"); c.drawImage(im, 0, 0); c.globalCompositeOperation = "source-atop";
  let sd = 7; for (const q of n) sd = (sd * 31 + q.charCodeAt(0)) % 99991; const r = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647, S = Math.max(w, h); c.lineCap = c.lineJoin = "round";
  for (let i = 0; i < k * 3; i++) { const x = r() * w, y = r() * h, R = S * (0.09 + r() * 0.11), g = c.createRadialGradient(x, y, 1, x, y, R); g.addColorStop(0, "rgba(12,8,8,.62)"); g.addColorStop(0.5, "rgba(24,14,10,.5)"); g.addColorStop(1, "rgba(24,14,10,0)"); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
  for (let i = 0; i < k * 3; i++) { let x = r() * w, y = r() * h, a = r() * 7; const p = [[x, y]]; for (let j = 0; j < 4 + k; j++) { a += (r() - 0.5) * 1.7; x += Math.cos(a) * S * 0.055; y += Math.sin(a) * S * 0.055; p.push([x, y]); } for (const [lw, col, o] of [[S * 0.013, "rgba(255,236,200,.35)", S * 0.006], [S * 0.012, "rgba(10,6,8,.92)", 0]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); p.forEach((q, j) => (j ? c.lineTo(q[0] + o, q[1] + o) : c.moveTo(q[0] + o, q[1] + o))); c.stroke(); } }
  if (k > 2) for (let i = 0; i < 1; i++) { const x = w * (0.2 + r() * 0.6), y = h * (0.15 + r() * 0.7), R = S * (0.035 + r() * 0.035); c.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = R * (0.65 + r() * 0.7); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = "#140c0e"; c.fill(); c.strokeStyle = "rgba(255,130,50,.7)"; c.lineWidth = S * 0.004; c.stroke(); } // holes with hot edges
  return (worn[id] = cv);
};

// The two robots. flip = painted facing left. Angles in degrees: 0 = straight ahead, 90 = down, -90 = up.
const SPEC = {
  hero: { flip: false, head: "h_head", torso: "h_torso", hips: "h_hips", arm: "h_arm", far: "h_fist", near: "h_gun", thigh: "h_thigh", shin: "h_shin", foot: "h_foot", guard: { far: [62, -58], near: [98, 8] }, glow: "90,235,255", walk: 430 },
  boss: { flip: true, head: "v_head", torso: "v_torso", hips: "v_hips", arm: "v_arm", far: "v_claw", near: "v_fist", thigh: "v_thigh", shin: "v_shin", foot: "v_foot", guard: { far: [58, -32], near: [92, -14] }, glow: "255,70,40", walk: 350 }
};
// arm: which one swings. up = seconds of wind-up, hit = when it lands, T = all of it. to = where the arm ends up. at = what it aims for.
const MOVES = {
  jab: { arm: "far", up: 0.13, hit: 0.2, T: 0.4, back: [150, 40], to: [-4, -2], dmg: 6, knock: 520, at: "chest", step: 130 },
  cross: { arm: "near", up: 0.16, hit: 0.25, T: 0.5, back: [160, 60], to: [2, 4], dmg: 8, knock: 900, at: "chest", step: 170 },
  upper: { arm: "far", up: 0.2, hit: 0.31, T: 0.68, back: [120, 70], to: [-62, -84], dmg: 13, knock: 1500, at: "head", step: 190, launch: 1150 },
  sweep: { leg: true, up: 0.18, hit: 0.28, T: 0.58, dmg: 8, knock: 620, at: "knee", step: 60 },
  kick: { leg: true, high: true, up: 0.26, hit: 0.36, T: 0.74, dmg: 13, knock: 1550, at: "chest", step: 260 },
  shove: { arm: "both", up: 0.24, hit: 0.34, T: 0.66, back: [120, -50], to: [-2, 0], dmg: 5, knock: 2900, at: "chest", step: 380 },
  claw: { arm: "far", up: 0.34, hit: 0.44, T: 0.8, back: [-120, -100], to: [30, 45], dmg: 10, knock: 1100, at: "chest", step: 240 },
  hammer: { arm: "near", up: 0.46, hit: 0.58, T: 0.95, back: [-110, -80], to: [40, 60], dmg: 15, knock: 1700, at: "head", step: 260 },
  slam: { arm: "both", up: 0.1, hit: 0.2, T: 0.5, back: [-110, -100], to: [50, 70], dmg: 24, knock: 2300, at: "head", step: 260 },
  butt: { head: true, up: 0.4, hit: 0.5, T: 0.9, dmg: 11, knock: 1500, at: "chest", step: 520 }
};
const JOINTS = { sn: ["RIGHT SHOULDER", 230], sf: ["LEFT SHOULDER", 230], kn: ["RIGHT KNEE", 250], kf: ["LEFT KNEE", 250] }, CORE = 620;
const BREAKS = [[0.75, "sn"], [0.52, "kf"], [0.32, "sf"], [0.15, "kn"]], HIT = 0.82, TOUGH = 0.34; // how worn out he is when each limb falls off, and how hard hits land on us and on him
const ROLES = { gun: "petra", fist: "socrates", plane: "betto" }, ROLE_NAME = { gun: "PETRA: CANNON", fist: "SOCRATES: FIST", plane: "BETTO: BATHTUB" };

class Mech {
  constructor(who, x, face) {
    this.who = who; this.s = SPEC[who]; this.x = x; this.y = 0; this.vx = 0; this.vy = 0; this.kx = 0; this.face = face; this.ground = true; this.t = Math.random() * 9; this.step = 0; this.lean = 0; this.leanTo = 0; this.crouch = 0; this.sink = 0; this.headA = 0; this.jaw = 0;
    this.arm = { far: [...this.s.guard.far], near: [...this.s.guard.near] }; this.move = null; this.mt = 0; this.stun = 0; this.block = 0; this.flash = 0; this.recoil = { far: 0, near: 0 }; this.lost = {}; this.dead = 0; this.combo = 0; this.J = {}; this.turn = face; // turn follows face, so he swings around instead of flipping
  }
  get legs() { return 2 - (this.lost.kn ? 1 : 0) - (this.lost.kf ? 1 : 0); }
  pt(n, k) { const p = P[n], q = p[k]; return this.s.flip ? [p.w - q[0], q[1]] : q; } // a joint inside a piece, as if everybody faced right
  vec(n, a, b) { const p = this.pt(n, a), q = this.pt(n, b); return [q[0] - p[0], q[1] - p[1]]; }

  // Works out where every joint is this frame, in the robot's own space: x ahead, y up is negative, 0,0 = the street between the feet.
  solve() {
    const s = this.s, J = this.J, rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const th = this.vec(s.thigh, "a", "b"), sh = this.vec(s.shin, "a", "b"), ft = this.vec(s.foot, "a", "b"), L1 = Math.hypot(...th), L2 = Math.hypot(...sh), foot = Math.abs(ft[1]), full = foot + (L1 + L2) * 0.955;
    const near = this.vec(s.hips, "a", "near"), far = this.vec(s.hips, "a", "far"), mid = [(near[0] + far[0]) / 2, (near[1] + far[1]) / 2], air = !this.ground;
    const walking = Math.abs(this.vx) > 60 && this.ground && this.legs === 2, ph = this.step * Math.PI * 2, bob = walking ? Math.abs(Math.sin(ph)) * 26 : Math.sin(this.t * 2.2) * 5;
    let hip = this.legs ? -full + 34 - bob + this.crouch * 150 + this.sink : -150 + this.sink; if (this.legs === 1) hip += 26;
    J.hip = [this.lean * 60, hip]; J.waist = [J.hip[0] - mid[0], J.hip[1] - mid[1]];
    const lean = this.lean * 0.5; for (const k of ["neck", "near", "far", "core"]) { const v = rot(this.vec(s.torso, "waist", k), lean); J[k] = [J.waist[0] + v[0], J.waist[1] + v[1]]; } J.lean = lean;
    J.leg = {};
    for (const [k, off, dir] of [["far", far, 1], ["near", near, -1]]) {
      const h = [J.hip[0] + (off[0] - mid[0]) * 0.72, J.hip[1] + (off[1] - mid[1]) * 0.6]; let fx = dir * 128 + (this.legs === 1 ? -dir * 120 : 0), fy = -foot, tilt = 0;
      if (walking) { const q = ph + (dir > 0 ? 0 : Math.PI), dirX = Math.sign(this.vx) * this.face; fx = dir * 40 + Math.cos(q) * 205 * dirX; fy -= Math.max(0, Math.sin(q)) * 120; tilt = Math.max(0, Math.sin(q)) * 0.3 * dirX; }
      if (air) { fx = dir * 90 - 30; fy = -foot - (dir > 0 ? 60 : 10) + clamp(this.vy * 0.03, -40, 40); tilt = 0.35; }
      if (this.move && this.move.leg && dir > 0) { const q = this.mt < this.move.up ? ease(this.mt / this.move.up) : 1, z = this.mt < this.move.up ? 0 : ease((this.mt - this.move.up) / 0.1) * (1 - ease((this.mt - this.move.hit - 0.06) / 0.2)); fx = lerp(fx, 20, q * (1 - z)) + z * 430; fy = lerp(fy, -foot - 210, q * (1 - z)) - z * (this.move.high ? 430 : 150); tilt = -z * 0.5; }
      const dx = fx - h[0], dy = fy - h[1], d = clamp(Math.hypot(dx, dy), 40, (L1 + L2) * 0.995), a0 = Math.atan2(dy, dx), a1 = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), A = a0 - a1, knee = [h[0] + Math.cos(A) * L1, h[1] + Math.sin(A) * L1], ank = [h[0] + Math.cos(a0) * d, h[1] + Math.sin(a0) * d];
      J.leg[k] = { h, knee, ank, A: A - Math.atan2(th[1], th[0]), B: Math.atan2(ank[1] - knee[1], ank[0] - knee[0]) - Math.atan2(sh[1], sh[0]), F: tilt };
    }
    J.arms = {};
    for (const k of ["far", "near"]) {
      const u = this.vec(s.arm, "a", "b"), f = this.vec(s[k], "a", "b"), [a, b] = this.arm[k], A = a * RAD + lean, B = b * RAD + lean * 0.5, S = J[k], E = [S[0] + Math.cos(A) * Math.hypot(...u), S[1] + Math.sin(A) * Math.hypot(...u)], r = this.recoil[k] * 60; E[0] -= Math.cos(B) * r; E[1] -= Math.sin(B) * r;
      J.arms[k] = { S, E, H: [E[0] + Math.cos(B) * Math.hypot(...f), E[1] + Math.sin(B) * Math.hypot(...f)], A: A - Math.atan2(u[1], u[0]), B: B - Math.atan2(f[1], f[0]), dir: B };
    }
    return J;
  }
  at(p) { return [this.x + p[0] * this.face, this.y + p[1]]; } // robot space to the street
  joint(k) { const J = this.J; if (!J.leg) this.solve(); return this.at({ sn: J.near, sf: J.far, kn: J.leg.near.knee, kf: J.leg.far.knee, core: J.core, head: [J.neck[0] + 60, J.neck[1] - 120], chest: J.core }[k]); }

  piece(c, n, at, a, key = "a") {
    const im = wornPic(n, this.wear || 0); if (!im) return; const p = P[n], q = this.pt(n, key); c.save(); c.translate(at[0], at[1]); c.rotate(a); c.translate(-q[0], -q[1]); if (this.s.flip) { c.translate(p.w, 0); c.scale(-1, 1); } c.drawImage(im, 0, 0, p.w, p.h); if (this.pilot) this.pilot(c, n, this.clock); c.restore();
  }
  // Halfway through a turn he looks straight at you: one painting of the whole robot from the front, minus what he has lost
  front(c, a, time) {
    const n = this.who === "hero" ? "h_front" : "v_front", im = wornPic(n, this.wear || 0), p = P[n], k = this.who === "hero" ? 1.62 : 1.56, L = this.lost, J = this.J; if (!im) return; c.save(); c.globalAlpha *= a; c.translate(this.x, this.y + (this.ground ? 16 : 0) + this.sink * 0.6 + this.crouch * 90); const w = Math.sign(this.turn || 1) * (1 - Math.abs(this.turn) * 0.3); c.scale(k * w, k); c.translate(-p.a[0], -p.a[1]);
    const gone = []; const left = this.who === "hero" ? "sn" : "sf", right = left === "sn" ? "sf" : "sn", mid = p.a[0]; if (L[left]) gone.push([0, 150, mid - (this.who === "hero" ? 108 : 118), 470]); if (L[right]) gone.push([mid + (this.who === "hero" ? 108 : 118), 150, 400, 470]); if (L.kf) gone.push([0, 560, mid, 300]); if (L.kn) gone.push([mid, 560, 400, 300]); if (gone.length) { c.beginPath(); c.rect(-20, -20, p.w + 40, p.h + 40); for (const q of gone) c.rect(...q); c.clip("evenodd"); }
    c.drawImage(im, 0, 0, p.w, p.h); c.restore(); if (!this.legs) for (const q of [-70, 60]) this.jet(c, this.x + q, this.y + J.hip[1] + 60, time, 0.7);
  }
  draw(c, time, pilot) {
    const t = Math.abs(this.turn), side = ease((t - 0.38) / 0.24); if (side < 1) this.front(c, 1 - side, time); if (side <= 0) return; if (side < 1) { c.save(); c.globalAlpha = side; this.side(c, time, pilot); c.restore(); } else this.side(c, time, pilot);
  }
  side(c, time, pilot) {
    this.pilot = pilot; this.clock = time; const s = this.s, J = this.solve(), L = this.lost;
    c.save(); c.translate(this.x + (this.flash > 0 ? rnd(-7, 7) : 0), this.y); c.scale(Math.sign(this.turn || 1) * (0.55 + 0.45 * Math.abs(this.turn)), 1);
    const arm = (k) => { if (L[k === "far" ? "sf" : "sn"]) { this.stump(c, J[k], time); return; } const a = J.arms[k]; this.piece(c, s[k], a.E, a.B); this.piece(c, s.arm, a.S, a.A); };
    const leg = (k) => { const g = J.leg[k]; if (L[k === "far" ? "kf" : "kn"]) { this.piece(c, s.thigh, g.h, g.A * 0.4); this.stump(c, g.knee, time); return; } this.piece(c, s.foot, g.ank, g.F); this.piece(c, s.shin, g.knee, g.B); this.piece(c, s.thigh, g.h, g.A); };
    c.save(); c.filter = "none"; arm("far"); if (this.legs) leg("far"); c.restore();
    this.piece(c, s.hips, J.waist, this.lean * 0.2); if (this.legs) leg("near");
    if (this.jets > 0) for (const k of ["far", "near"]) if (!L[k === "far" ? "kf" : "kn"]) this.jet(c, J.leg[k].ank[0] + 10, J.leg[k].ank[1] + 40, time, 2.6);
    if (!this.legs) for (const q of [-70, 60]) this.jet(c, J.hip[0] + q, J.hip[1] + 60, time, this.ground ? 0.5 : 1.3);
    const beat = this.who === "boss" && this.hurtLook; this.piece(c, s.torso, J.waist, J.lean, "waist"); this.piece(c, s.head, J.neck, J.lean + this.headA);
    const g = c.createRadialGradient(J.core[0], J.core[1], 10, J.core[0], J.core[1], 170), a = 0.35 + 0.15 * Math.sin(time * 5) + (this.power || 0) * 0.5; g.addColorStop(0, `rgba(${s.glow},${a})`); g.addColorStop(1, `rgba(${s.glow},0)`); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(J.core[0] - 180, J.core[1] - 180, 360, 360); if (this.power > 1) { const R = 900, q = c.createRadialGradient(J.core[0], J.core[1], 40, J.core[0], J.core[1], R); q.addColorStop(0, `rgba(${s.glow},${0.5 * Math.min(1, this.power - 1)})`); q.addColorStop(1, `rgba(${s.glow},0)`); c.fillStyle = q; c.fillRect(J.core[0] - R, J.core[1] - R, R * 2, R * 2); } c.globalCompositeOperation = "source-over"; void beat;
    arm("near"); c.restore();
  }
  jet(c, x, y, time, k) { for (const [w, h, col] of [[52, 210, "rgba(255,90,20,.65)"], [32, 160, "rgba(255,190,60,.85)"], [15, 100, "#fff6d8"]]) { const L = h * k * (0.85 + Math.random() * 0.3); c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.4, y + L * 0.5, x + Math.sin(time * 30) * 6, y + L); c.quadraticCurveTo(x + w * 0.4, y + L * 0.5, x + w / 2, y); c.fill(); } }
  stump(c, p, time) { // torn cables and sparks where something used to be
    c.save(); c.translate(p[0], p[1]); c.lineCap = "round"; for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? "#3a2420" : "#7a1c16"; c.lineWidth = 7; c.beginPath(); c.moveTo((i - 2) * 9, 0); c.quadraticCurveTo((i - 2) * 16 + Math.sin(time * 3 + i) * 9, 34, (i - 2) * 22 + Math.sin(time * 4 + i * 2) * 14, 62 + (i % 3) * 14); c.stroke(); } if (Math.random() < 0.3) { c.fillStyle = "#ffe89a"; for (let i = 0; i < 6; i++) c.fillRect(rnd(-40, 40), rnd(-10, 80), 6, 6); } c.restore();
  }
}

const SRC = { shell: "gun", rocket: "fist", feather: "storm" };

export class Showdown {
  constructor(env) { this.env = env; this.K = { P, pic, JOINTS, CORE }; this.held = {}; this.hooksOn(); for (const n in P) pic(n); pic("city"); pic("inside"); if (!ART.ride_betto) ART.ride_betto = hiPic("assets/sky/ride_betto.webp?v=575"); this.riders = []; }

  // snap = what was already broken off when the last try ended
  reset(snap = null) {
    this.t = 0; this.intro = snap ? 2 : 9; this.over = 0; this.done = this.lose = this.told = this.ready = false; this.hitstop = 0; this.slow = 0; this.shake = 0; this.combo = 0; this.comboT = 0; this.words = []; this.rounds = 0; this.lit = 0;
    if (snap === "again") snap = { core: CORE, lost: {} }; this.fresh = !snap; this.lamp = 9; this.hideT = 0; this.hideN = 0; this.talk = null; this.quietT = 2; this.bags = this.bags || {}; this.pods = { far: null, near: null }; this.podCd = 5; this.tapL = this.tapH = 0; this.held.l = this.held.h = false; this.back = 0;
    const h = (this.hero = new Mech("hero", -900, 1)), b = (this.boss2 = new Mech("boss", 900, -1)); h.hp = h.max = 120; h.shield = h.shMax = 46; b.shield = b.shMax = 120; for (const q of [h, b]) { q.heat = 0; q.hot = 0; q.heatT = 0; q.calm = 9; q.shT = 0; q.shHit = 0; q.fuel = 1; q.jets = 0; } this.tally = {}; this.tallyT = 0; this.chest = 0; this.chestCd = 0; b.core = snap ? snap.core : CORE; b.j = {}; for (const k in JOINTS) { b.j[k] = JOINTS[k][1]; if (snap && snap.lost[k]) { b.j[k] = 0; b.lost[k] = true; } }
    h.solve(); b.solve(); b.cd = 1.5; b.plan = null; b.beam = 0; b.beamCd = 12; b.airCd = 20; b.hop = 0;
    this.bricks = new Bricks(); this.city = new City(this.bricks, pic); this.city.onFall = (x, y, dir, k) => this.crushed(x, y, dir, k); this.city.targets = (x, y, f) => [h, b].some((m) => !m.gone && f.t > 0.35 && (m.x - x) * f.dir > -330 && Math.abs(m.x - x) < 330 && y > m.y - 1120);
    this.shots = []; this.air = []; this.parts = []; this.booms = []; this.waves = []; this.pick = [];
    this.cd = { gun: 0, fist: 0, head: 0 }; this.lift = []; this.cine = null; this.lastPunch = 0; this.cam = { x: 700, y: -520, z: 0.5 }; this.seat(); this.saved = { core: b.core, lost: { ...b.lost } }; sound.setBossMode(true); this.tubStart(); if (!snap) this.cineStart();
    this.env.hooks.zone("THE SHOWDOWN"); this.env.hooks.progress(1 - b.core / CORE);
  }
  // Who sits where. Player 1 always drives. The others get their own hero's seat if it is free.
  seat() {
    const { state } = this.env, free = ["gun", "fist", "plane"], want = { petra: "gun", socrates: "fist", betto: "plane" }; this.crew = {}; const take = (i, hero) => { const r = want[hero] && free.includes(want[hero]) ? want[hero] : free[0]; if (!r) return; free.splice(free.indexOf(r), 1); this.crew[r] = i; };
    const mates = [state.player2, state.player3, state.player4].filter(Boolean); mates.forEach((q, n) => take(n + 1, q.characterId)); this.free = free; this.riders = [state.player, ...mates].map((p) => ({ p, down: 0 }));
  }
  joinPads(inputs) { // controllers 3 and 4 (and up): press anything and you are in
    const extra = this.env.extraPads ? this.env.extraPads() : []; extra.forEach((q, n) => { const i = Math.max(2, this.riders.length) + n; inputs[i] = q; if (q.any && !Object.values(this.crew).includes(i) && this.free.length) { const r = this.free.shift(); this.crew[r] = i; this.say(`PLAYER ${i + 1} IS IN! ${ROLE_NAME[r]}`, "#7eefff", 30); sound.playPowerup(); } });
  }
  get dist() { return this.boss2 ? Math.round((1 - this.boss2.core / CORE) * 100) : 0; }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    const { state, fx, hooks } = this.env; this.t += dt; fx.update(dt); if ([state.player2, state.player3, state.player4].some((q, n) => q && !Object.values(this.crew).includes(n + 1))) this.seat(); this.joinPads(inputs);
    if (this.hitstop > 0) { this.hitstop -= dt; this.shake = Math.max(0, this.shake - dt * 30); return; } if (this.slow > 0) { this.slow -= dt; dt *= 0.3; }
    const h = this.hero, b = this.boss2, was = this.intro; if (!this.cine) this.intro = Math.max(0, this.intro - dt); this.shake = Math.max(0, this.shake - dt * (this.shake > 30 ? 60 : 26)); this.lit = Math.max(0, this.lit - dt); this.moveTalk(dt); this.city.eye = this.cam.x; this.city.fill(this.cam.x);
    if (was > 1.7 && this.intro <= 1.7) this.say("ROUND ONE", "#ffd166", 74); if (was > 0.6 && this.intro <= 0.6) { this.say("FIGHT!", "#ff5a3c", 110); if (this.fresh) this.shout("paw", true); sound.playCutSlam ? sound.playCutSlam(true) : 0; }
    const P1 = inputs[0] || {}, p = state.player; for (const q of [state.player, state.player2, state.player3, state.player4]) if (q) { q.hp = Math.max(1, q.hp); q.vx = 0; }
    const punched = p.punchTimer > 0; if (punched) { p.punchTimer = 0; p.punchCooldown = 0.05; } p.punchCooldown = Math.max(0, (p.punchCooldown || 0) - dt); P1.punch = punched; [state.player2, state.player3, state.player4].forEach((q, n) => { if (!q) return; if (inputs[n + 1]) inputs[n + 1].punch = q.punchTimer > 0; q.punchTimer = 0; q.punchCooldown = 0; });
    if (this.cine) { if (P1.punch || P1.climb && this.cine.t > 1 || P1.lt || P1.rt || P1.shoot) this.cine.skip = this.cine.t > 1; this.cineStep(dt); }
    else if (this.over) { this.pods.far = this.pods.near = null; if (!this.lose) { delete h.lost.sf; delete h.lost.sn; } h.aim = h.aimFar = null; this.finish(dt); } else if (this.intro <= 0.6) { this.power(h, dt); this.power(b, dt); this.drive(h, P1, dt); this.crewWork(dt, inputs); this.think(b, h, dt); }
    this.body(h, b, dt); if (!b.held) this.body(b, h, dt); for (const m of [h, b]) m.turn = m.turn + clamp(m.face - m.turn, -dt * 3.4, dt * 3.4); this.city.update(dt); this.bricks.update(dt); this.moveShots(dt); this.moveTub(dt, inputs); this.moveAir(dt); this.moveParts(dt); this.zoom(dt);
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < w.life); for (const w of this.waves) w.t += dt; this.waves = this.waves.filter((w) => w.t < 0.6); for (const w of this.booms) w.t += dt; this.booms = this.booms.filter((w) => w.t < 0.7); this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
    p.superCharge = Math.min(p.maxSuper, p.superCharge + dt * 1.6); this.back = Math.max(0, this.back - dt);
  }
  say(text, color, size = 46, y = 250) { this.words = this.words.filter((w) => Math.abs(w.y - y) > 60 || w.t > 0.5); this.words.push({ text, color, size, y, t: 0, life: 1.25 }); }
  boom(x, y, s = 1, hue) { this.booms.push({ x, y, s, hue, t: 0, a: rnd(0, 6) }); this.bricks.dust(x, y, 160 * s, 5); }

  // The Captain at the controls
  drive(m, inp, dt) {
    const o = this.boss2, now = this.t, shoulder = Boolean(inp.lb || this.held.q); m.block = 0; const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), jump = inp.climb && !m.held, dash = inp.dive && !m.dived; m.held = Boolean(inp.climb); m.dived = Boolean(inp.dive);
    if (m.hot > 0) { m.vx = lerp(m.vx, 0, Math.min(1, dt * 5)); m.want = 0; m.tA = m.tX = m.tB = m.tY = -9; return; } // overloaded: nothing works until somebody gets him going again
    if (jump) m.tA = now; if (inp.punch) m.tX = now; if (dash) m.tB = now; if (inp.super) m.tY = now; const pair = (a, b) => now - (m[a] ?? -9) < 0.2 && now - (m[b] ?? -9) < 0.2; // two buttons together: a combo
    if (pair("tY", "tX")) { m.tY = m.tX = -9; m.want = 0; if (m.move && !m.landed) m.move = null; this.chestBlast(); return; } // works from behind the shield too
    if (m.stun > 0) return; if ((shoulder || (inp.down && m.ground)) && m.shield > 0 && !m.slamming) m.block = 1;
    // Push left or right to turn around. With a trigger held, or once he lands, he finds the Megacat by himself
    if (!m.move) { let f = m.face; const at = Math.sign(o.x - m.x) || 1; if (inp.stick && Math.abs(inp.stick.x) > 0.35) f = Math.sign(inp.stick.x); else if (this.shooting || m.block || m.hunt) f = at; else if (ax && m.ground) f = ax; m.hunt = false; if (f !== m.face) { m.face = f; sound.playPunchSwing(); } }
    if (pair("tA", "tX") && now - (m.tSlam ?? -9) > 2.4 && !m.lost.sf && !m.lost.sn) { m.tA = m.tX = -9; m.tSlam = now; m.want = 0; m.move = null; m.ground = false; m.vy = -1900; m.vx = clamp((o.x - m.x) * 0.75, -1200, 1200); m.slamming = true; this.warm(m, 14); this.say("FEATHER HAMMER!", "#ffd166", 64); sound.playJump(); return; }
    if (pair("tY", "tB")) { m.tY = m.tB = -9; if (this.armsAway()) return; }
    if (now - (m.tY ?? -9) > 0.21 && now - (m.tY ?? -9) < 0.6) { m.tY = -9; if (this.env.state.player.superCharge >= this.env.state.player.maxSuper) { this.superMove(); return; } }
    if (m.slamming && m.vy > 300 && !m.move) this.start(m, "slam"); if (m.ground && m.slamming && !m.move) m.slamming = false;
    if (!m.move && m.ground) { m.vx = lerp(m.vx, ax * m.s.walk * (m.block ? 0.45 : ax === m.face ? 1 : 0.8), Math.min(1, dt * 4.5)); if (jump) { m.vy = -1150; m.ground = false; sound.playJump(); this.bricks.dust(m.x, 0, 220, 10); } }
    // Rockets in his feet: hold the jump button to fly right over Caliban
    if (!m.ground && !m.slamming) { m.vx = lerp(m.vx, ax * 1050, Math.min(1, dt * 3)); if (inp.climb && m.fuel > 0) { if (!(m.jets > 0)) sound.playDash(); m.jets = 0.12; m.fuel -= dt / 0.85; m.vy = lerp(m.vy, m.y < -1500 ? 0 : -1750, Math.min(1, dt * 9)); this.warm(m, dt * 12); if (Math.random() < 0.4) this.bricks.dust(m.x + rnd(-120, 120), m.y, 90, 1); } }
    if (inp.punch) m.want = 0.25; else m.want = Math.max(0, (m.want || 0) - dt); const kick = m.tB !== undefined && now - m.tB > 0.16 && now - m.tB < 0.5; if (kick) m.tB = -9;
    if (!m.move || m.mt > m.move.hit + 0.09) {
      const F = !m.lost.sf, N = !m.lost.sn, any = F ? "jab" : N ? "cross" : "butt"; if (kick && m.ground) this.start(m, "kick"); else if (m.want > 0) { m.want = 0; if (inp.up) this.start(m, F ? "upper" : any); else { m.combo = this.t - this.lastPunch < 1.35 ? (m.combo + 1) % 3 : 0; this.lastPunch = this.t; this.start(m, F && N ? ["jab", "cross", "upper"][m.combo] : any); } }
    }
  }
  start(m, name) { m.move = MOVES[name]; m.moveName = name; m.mt = 0; m.landed = false; m.vx *= 0.3; sound.playPunchSwing(); this.warm(m, m === this.hero ? 3 : 15); }

  // Physics, swings and poses, the same for both
  body(m, o, dt) {
    m.t += dt; m.flash = Math.max(0, m.flash - dt); m.stun = Math.max(0, m.stun - dt); for (const k of ["far", "near"]) m.recoil[k] = Math.max(0, m.recoil[k] - dt * 5);
    m.kx *= Math.pow(m.ground ? 0.035 : 0.4, dt); if (Math.abs(m.kx) < 20) m.kx = 0; const ox = m.x; m.x += (m.vx + m.kx) * dt;
    if (!this.over) { const gap = 520, d = o.x - m.x; if (Math.abs(d) < gap && m.y > -700 && o.y > -700) m.x -= (Math.sign(d) || 1) * (gap - Math.abs(d)) * Math.min(1, dt * 9); }
    if (!m.ground) { m.vy += G * dt; m.y += m.vy * dt; if (m.y >= 0 && m.vy > 0) { const v = m.vy; m.y = 0; m.vy = 0; m.ground = true; m.hunt = true; m.sink = Math.min(150, v * 0.05); this.stomp(m, v); } }
    m.sink = lerp(m.sink, 0, Math.min(1, dt * 9)); m.crouch = lerp(m.crouch, m.hot > 0 || m.kneel ? 1 : m.block ? 0.4 : 0, Math.min(1, dt * 12));
    if (m.ground && Math.abs(m.vx) > 60 && m.legs === 2) { const s0 = Math.floor(m.step * 2); m.step += Math.abs(m.x - ox) / 830; if (Math.floor(m.step * 2) !== s0) { this.shake = Math.max(this.shake, 7); sound.playStomp(0.5); this.bricks.dust(m.x + m.face * 120, 0, 90, 3); } }
    // thrown into a building: it takes the hit, and so do you
    if (Math.abs(m.kx) > 1600 && (m.slamT || 0) <= 0) { const j = m.solve(), at = m.at(j.core), hit = this.city.slam(at[0], at[1], Math.abs(m.kx), Math.sign(m.kx)); if (hit) { m.slamT = 0.5; m.kx *= 0.72; this.shake = 34; this.hitstop = 0.05; sound.playExplosion(true); this.hurt(m, "core", 6, true); this.word(at[0], at[1] - 300, "CRASH!", "#ffd166"); } } m.slamT = Math.max(0, (m.slamT || 0) - dt);
    // poses
    const M = m.move, g = m.s.guard; let far = g.far, near = g.near, lean = clamp((m.vx + m.kx * 0.3) * m.face * 0.00018, -0.25, 0.25), quick = 9, head = Math.sin(m.t * 1.7) * 0.03;
    if (m.block) { far = [20, -88]; near = [30, -80]; lean = -0.1; quick = 16; }
    if (m.stun > 0) { far = [100, 60]; near = [110, 80]; lean = -0.22; head = -0.25 + Math.sin(m.t * 22) * 0.06; }
    if (m.hot > 0) { far = [84, 84]; near = [88, 84]; lean = 0.3; head = 0.42; quick = 7; }
    if (m.aim && !M && !m.block) near = [52, m.aim.near], quick = 14; if (m.aimFar && !M && !m.block) far = [30, m.aimFar];
    if (m.beam > 0) { lean = 0.16; head = 0.06; far = [120, 60]; near = [130, 70]; }
    if (M) {
      m.mt += dt * 0.74; const wind = m.mt < M.up; quick = wind ? 17 : 34; lean = wind ? -0.24 : 0.36; if (m.mt > M.hit + 0.12) quick = 10;
      if (M.arm) for (const k of M.arm === "both" ? ["far", "near"] : [M.arm]) { const to = wind ? M.back : M.to; if (k === "far") far = to; else near = to; } if (M.head) { lean = wind ? -0.45 : 0.75; head = wind ? -0.4 : 0.35; } if (M.leg) lean = wind ? -0.1 : -0.3;
      if (m.mt > M.up * 0.7 && m.mt < M.hit) m.x += m.face * M.step * dt / (M.hit - M.up * 0.7);
      if (!m.landed && m.mt >= M.hit) { m.landed = true; this.strike(m, o, M); } if (m.mt >= M.T) m.move = null;
    }
    const q = Math.min(1, dt * quick); for (const [k, to] of [["far", far], ["near", near]]) for (const i of [0, 1]) m.arm[k][i] = lerp(m.arm[k][i], to[i], q); m.lean = lerp(m.lean, lean, Math.min(1, dt * 11)); m.headA = lerp(m.headA, head, Math.min(1, dt * 10)); m.solve();
  }
  stomp(m, v) { this.shake = Math.max(this.shake, Math.min(40, v * 0.012)); sound.playStomp(1); this.bricks.dust(m.x, 0, 380, 18); this.waves.push({ x: m.x, t: 0, r: Math.min(900, v * 0.3) }); this.city.rattle(m.x, 700); const o = m === this.hero ? this.boss2 : this.hero; if (v > 1500 && o.ground && Math.abs(o.x - m.x) < 760 && !this.over && this.intro <= 0) { if (m !== this.hero || Math.abs(o.x - m.x) < 560) this.hurt(o, m === this.hero ? "core" : "core", m === this.hero ? 7 : o.block ? 3 : 9); o.kx += Math.sign(o.x - m.x || 1) * 700; } }

  // A swing arrives
  strike(m, o, M) {
    const hero = m === this.hero, arm = M.arm === "both" ? "far" : M.arm, J = m.solve(), fist = arm ? m.at(J.arms[arm].H) : M.head ? m.at([J.neck[0] + 260, J.neck[1]]) : m.at([460, -260]);
    if (arm && (m.lost[arm === "far" ? "sf" : "sn"])) return; const near = (o.x - m.x) * m.face, reach = M.leg ? 760 : M.head ? 800 : 960;
    if (near > 0 && near < reach && Math.abs(o.y - m.y) < 650 && !o.dead) {
      let k = "core"; if (!hero) k = "core"; else if (M.at === "knee") k = o.lost.kf ? (o.lost.kn ? "core" : "kn") : "kf"; else if (M.at === "chest" && Math.random() < 0.6) k = !o.lost.sf ? "sf" : !o.lost.sn ? "sn" : "core";
      const blocked = (o.block > 0 && (m.x - o.x) * o.face > 0) || (!hero ? false : o.guarding > 0), dmg = M.dmg * (blocked && hero ? 0.2 : 1), armored = o.shield > 0 && !(o.hot > 0); this.hurt(o, k, dmg, false, m.x, "hand"); o.kx += m.face * M.knock * (blocked ? 0.45 : 1); if (M.launch && !blocked) { o.vy = -M.launch; o.ground = false; } if (!blocked) { o.stun = Math.max(o.stun, armored ? 0.08 : M.knock > 1400 ? 0.5 : 0.2); if (!armored && o.move && o.mt < o.move.up) o.move = null; }
      this.hitstop = M.dmg > 10 ? 0.12 : 0.07; this.shake = Math.max(this.shake, 12 + M.dmg * 1.4); this.boom(...fist, 0.7 + M.dmg * 0.05); sound.playMechHit(M.dmg / 12, blocked); this.env.hooks.rumble(0.7, 0.8, 160);
      if (blocked) this.word(fist[0], fist[1] - 120, "BLOCKED!", o === this.hero ? HUE.shield : "#ff8a4a"); else if (hero) { this.combo++; this.comboT = 1.6; this.env.state.player.addSuper(5); this.env.hooks.points(100 * this.combo, W / 2, 200); if (this.combo > 2) this.say(`${this.combo} HIT COMBO!`, "#ffe066", 34, 190); }
      return;
    }
    // nobody there: maybe a building is
    const c = M.dmg + M.knock * 0.004; if (this.city.punch(fist[0], fist[1], 90 + c * 7, m.face, M.knock > 2000)) { this.shake = Math.max(this.shake, 18); this.hitstop = 0.05; sound.playExplosion(false); this.boom(...fist, 0.7); }
  }
  // dmg to one part of somebody
  hurt(m, k, dmg, wall, from, src) {
    if (m.dead || this.over || this.cine) return; const { hooks } = this.env, me = m === this.hero, behind = from !== undefined && (from - m.x) * m.face < 0; m.flash = 0.16; m.calm = 0; void k;
    if (me) { dmg *= HIT * (behind ? 1.3 : 1) * (m.hot > 0 ? 1.25 : 1); if (behind && this.back <= 0) { this.back = 3.2; this.word(m.x - m.face * 500, -1150, "BEHIND YOU!", "#ff6a4a"); this.shout("behind"); } hooks.rumble(0.6, 0.6, 140); }
    else { if (behind && src) { dmg *= 1.9; if ((this.backT ?? 0) <= this.t) { this.backT = this.t + 2.6; this.word(m.x, m.y - 1250, "BACK SHOT! DOUBLE DAMAGE!", "#ffe066"); this.shout("back"); } } dmg *= TOUGH * (m.hot > 0 ? 1.9 : 1); if (src) this.tally[src] = (this.tally[src] || 0) + dmg; }
    if (m.shield > 0 && !(m.hot > 0)) { // the shield takes it first
      m.shield -= dmg * (m.block && !behind ? 0.3 : 1); m.shHit = 0.3; if (!me) { if (Math.random() < 0.1) this.shout("hide"); }
      if (m.shield <= 0) { m.shield = 0; m.shT = me ? 7 : 11; this.shake = 26; sound.playShieldBreak(); this.say(me ? "YOUR SHIELD IS DOWN!" : "HIS SHIELD IS DOWN! HIT HIM!", me ? "#ff8a7a" : "#ffe066", me ? 40 : 54); this.waves.push({ x: m.x, t: 0, r: 800 }); } return;
    }
    if (me) { m.hp -= dmg; if (m.hp <= 0) { m.hp = 0; m.dead = 1; this.over = 0.001; this.lose = true; this.slow = 0.8; } return; }
    m.core = Math.max(0, m.core - dmg * (wall ? 0.6 : 1)); if (dmg > 1.5) this.shout(["hitP", "hitS", "hitT"][Math.floor(Math.random() * 3)]); hooks.progress(1 - m.core / CORE);
    if (m.core <= 0) { m.dead = 1; this.over = 0.001; this.slow = 1.6; this.hitstop = 0.2; this.say("FINISHED!", "#ffd166", 96); return; }
    const next = BREAKS.find(([at, q]) => !m.lost[q] && m.core < CORE * at); if (next) this.breakOff(m, next[1]); // enough hits anywhere, and something falls off
  }
  breakOff(m, k) {
    m.lost[k] = true; m.j[k] = 0; const at = m.joint(k), J = m.J, armSide = k === "sf" ? "far" : k === "sn" ? "near" : null, legSide = k === "kf" ? "far" : "near", list = armSide ? [[m.s.arm, J.arms[armSide].S, J.arms[armSide].A], [m.s[armSide], J.arms[armSide].E, J.arms[armSide].B]] : [[m.s.shin, J.leg[legSide].knee, J.leg[legSide].B], [m.s.foot, J.leg[legSide].ank, 0]];
    for (const [n, p, a] of list) { const w = m.at(p); this.parts.push({ n, flip: m.s.flip, face: m.face, x: w[0], y: w[1], a, vx: -m.face * rnd(300, 900), vy: rnd(-2300, -1500), va: rnd(-6, 6), rest: 0 }); }
    for (let i = 0; i < 5; i++) this.boom(at[0] + rnd(-120, 120), at[1] + rnd(-120, 120), rnd(0.8, 1.5)); this.hitstop = 0.18; this.slow = 0.5; this.shake = 46; m.stun = 1.5; m.move = null; m.beam = 0; sound.playExplosion(true); sound.playMechHit(1.4);
    const legs = m.legs, arms = 2 - (m.lost.sf ? 1 : 0) - (m.lost.sn ? 1 : 0); this.say(armSide ? (arms ? "ARM OFF!" : "NO ARMS LEFT!") : legs ? "LEG OFF!" : "NO LEGS LEFT!", "#ffe066", 78);
    const n = Object.keys(m.lost).length, L = armSide ? (arms ? ["mech_cal_2", "That was my FAVORITE arm!"] : ["mech_cal_3", "I don't need arms to crush you!"]) : legs ? ["mech_cal_4", "I can do this on ONE LEG!"] : ["mech_cal_5", "Legs are for peasants!"]; this.env.hooks.line(L[0], L[1], "villain"); this.hero.hp = Math.min(this.hero.max, this.hero.hp + 24); this.env.hooks.points(2000 * n, W / 2, 240); this.saved = { core: m.core, lost: { ...m.lost }, lamp: true }; this.env.onStop(this.saved); this.env.state.player.addSuper(30); this.quietT = 0; this.talk = null; if (n < 4) setTimeout(() => { if (!this.over) this.shout("limb"); }, 900);
  }

  fire(m, k, dmg, v, kind) {
    const J = m.solve(), a = J.arms[k], at = m.at(a.H), dx = Math.cos(a.dir) * m.face, dy = Math.sin(a.dir); m.recoil[k] = kind === "rocket" ? 1.3 : 0.6; this.shots.push({ x: at[0], y: at[1], vx: dx * v, vy: dy * v, dmg, kind, good: m === this.hero, t: 0 }); this.booms.push({ x: at[0], y: at[1], s: kind === "rocket" ? 0.7 : 0.35, hue: m === this.hero ? HUE[SRC[kind]] : undefined, t: 0.2, a: 0 }); kind === "rocket" ? sound.playExplosion(false) : sound.playMechGun();
  }
  moveShots(dt) {
    const h = this.hero, b = this.boss2;
    for (const s of this.shots) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.kind === "bomb") s.vy += G * 0.45 * dt; if (s.kind === "rocket" && Math.random() < 0.6) this.bricks.dust(s.x, s.y, 40, 1);
      if (s.y > 0) { s.y = 0; this.boom(s.x, -20, s.kind === "bomb" ? 1.1 : 0.4); s.dead = true; if (s.kind === "bomb") { this.shake = Math.max(this.shake, 9); sound.playExplosion(false); if (!s.good && Math.abs(s.x - h.x) < 330) this.hurt(h, "core", 5); if (s.good && Math.abs(s.x - b.x) < 330) this.hurt(b, Math.random() < 0.5 && !b.lost.kf ? "kf" : !b.lost.kn ? "kn" : "core", 9); } }
      if (s.t > 2.4 || Math.abs(s.x - this.cam.x) > 4200) s.dead = true; if (s.dead) continue;
      if (s.good) {
        for (const a of this.air) if (a.hp > 0 && Math.hypot(a.x - s.x, a.y - s.y) < a.r) { s.dead = true; this.hitAir(a, s.dmg); break; } if (s.dead) continue;
        if (!b.dead && Math.abs(s.x - b.x) < 470 && s.y > b.y - 1350) { let best = null, d0 = 190; for (const k of Object.keys(JOINTS)) if (!b.lost[k]) { const p = b.joint(k), d = Math.hypot(p[0] - s.x, p[1] - s.y); if (d < d0) { d0 = d; best = k; } } if (best || Math.abs(s.x - b.x) < 240) { s.dead = true; const r = SRC[s.kind]; this.hurt(b, best || "core", s.dmg, false, s.x - s.vx, r); this.boom(s.x, s.y, s.kind === "rocket" ? 1.1 : s.kind === "tracer" ? 0.15 : 0.45, HUE[r]); if (s.kind === "rocket") { this.shake = Math.max(this.shake, 14); sound.playMechHit(0.8); b.kx += Math.sign(s.vx) * 260; } } }
      } else if (Math.abs(s.x - h.x) < 230 && s.y > h.y - 1250 && s.y < h.y) { s.dead = true; this.hurt(h, "core", s.dmg, false, s.x - s.vx); this.boom(s.x, s.y, 0.5); sound.playMechHit(0.4); }
      if (!s.dead && s.t > 0.05 && s.kind !== "bomb" && !(s.good && !b.dead && (b.x - s.x) * s.vx > 0) && this.city.shot(s.x, s.y, s.kind === "rocket" ? 120 : 34, Math.sign(s.vx), s)) { if (s.kind === "rocket") { s.dead = true; this.boom(s.x, s.y, 0.9); this.shake = Math.max(this.shake, 10); } }
    }
    this.shots = this.shots.filter((s) => !s.dead);
  }
  superMove() {
    const p = this.env.state.player, b = this.boss2, h = this.hero; p.superCharge = 0; this.slow = 0.35; this.shake = 40; this.say("FEATHER STORM!", "#7eefff", 80); sound.playSuperMove(p.characterId); this.air.forEach((a) => this.hitAir(a, 99));
    for (let i = 0; i < 26; i++) { const S = h.at(h.J.neck); this.shots.push({ x: S[0] - h.face * rnd(0, 500), y: S[1] - rnd(200, 1100), vx: h.face * rnd(2600, 3600), vy: rnd(300, 1000), dmg: 2.4, kind: "feather", good: true, t: -i * 0.03 }); } void b;
  }

  // Caliban's air force
  moveAir(dt) {
    const h = this.hero;
    for (const a of this.air) {
      a.t += dt; a.flash = Math.max(0, a.flash - dt); if (a.hp <= 0) { a.vy += 1500 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.a += dt * 3; if (a.y > -40) { this.boom(a.x, -60, 1.6); this.city.punch(a.x, -200, 150, Math.sign(a.vx) || 1); sound.playExplosion(false); a.gone = true; } continue; }
      if (a.k === "jet") { a.x += a.vx * dt; a.y = a.base + Math.sin(a.t * 1.4) * 60; a.cd -= dt; if (a.cd <= 0 && Math.abs(a.x - h.x) < 1500 && (h.x - a.x) * a.vx > 0) { a.cd = 0.9; const g = Math.atan2(-700 - a.y, h.x - a.x); this.shots.push({ x: a.x, y: a.y, vx: Math.cos(g) * 2300, vy: Math.sin(g) * 2300, dmg: 2, kind: "laser", good: false, t: 0 }); sound.playLaser(); } if (Math.abs(a.x - this.cam.x) > 3300) a.gone = true; }
      else if (a.k === "heli") { const s = a.side * (Math.sign(this.boss2.x - h.x) || 1), out = a.t > 15; a.x = lerp(a.x, h.x + (out ? s * 5000 : s * (1250 + a.n * 260)), Math.min(1, dt * (out ? 0.7 : 1.3))); a.y = lerp(a.y, -1080 - a.n * 330 + Math.sin(a.t * 1.3 + a.n) * 120, Math.min(1, dt * 1.5)); a.dir = h.x > a.x ? -1 : 1; a.vx = -a.dir * 60; a.a = 0; a.cd -= dt; if (a.cd <= 0 && !out) { a.burst = (a.burst || 0) + 1; a.cd = a.burst % 4 ? 0.16 : rnd(1.8, 2.6); const g = Math.atan2(-680 - a.y, h.x - a.x); this.shots.push({ x: a.x - a.dir * 200, y: a.y + 60, vx: Math.cos(g) * 1900, vy: Math.sin(g) * 1900, dmg: 1.5, kind: "laser", good: false, t: 0 }); sound.playLaser(); } if (Math.abs(a.x - this.cam.x) > 3400 && out) a.gone = true; }
      else if (a.k === "drone") { a.x = lerp(a.x, h.x + a.side * 620 + Math.sin(a.t) * 160, Math.min(1, dt * 1.4)); a.y = lerp(a.y, -1150 + Math.sin(a.t * 1.7 + a.side) * 170, Math.min(1, dt * 1.6)); a.vx = 0; a.cd -= dt; if (a.cd <= 0) { a.cd = rnd(1.6, 2.6); const g = Math.atan2(-620 - a.y, h.x - a.x); this.shots.push({ x: a.x, y: a.y + 40, vx: Math.cos(g) * 1700, vy: Math.sin(g) * 1700, dmg: 2, kind: "laser", good: false, t: 0 }); sound.playLaser(); } }
      else { a.x += a.vx * dt; a.y = -1950 + Math.sin(a.t) * 40; a.cd -= dt; if (a.cd <= 0) { a.cd = 0.75; this.shots.push({ x: a.x, y: a.y + 120, vx: a.vx * 0.5, vy: 100, dmg: 5, kind: "bomb", good: false, t: 0 }); } if (Math.abs(a.x - this.cam.x) > 3600) a.gone = true; }
    }
    this.air = this.air.filter((a) => !a.gone);
  }
  hitAir(a, dmg) { if (a.hp <= 0) return; a.hp -= dmg; a.flash = 0.1; if (a.hp <= 0) { this.boom(a.x, a.y, a.k === "blimp" || a.k === "heli" ? 2.2 : 1.2); sound.playExplosion(a.k === "blimp"); a.vy = -200; this.env.hooks.points(300, W / 2, 160); this.env.state.player.addSuper(8); this.hero.hp = Math.min(this.hero.max, this.hero.hp + (a.k === "blimp" ? 14 : 4)); } }
  callAir(n) { const side = (Math.sign(this.boss2.x - this.hero.x) || 1) * (n === "jets" && Math.random() < 0.6 ? -1 : 1), x = this.cam.x + side * 2300; if (n === "helis") for (const i of [0, 1]) this.air.push({ k: "heli", x: this.cam.x + (i ? side : -side) * 2700, y: -1700, vx: 0, side: i ? 1 : -1, n: i, hp: 13, r: 170, t: 0, cd: 1.6 + i, flash: 0, a: 0, vy: 0, dir: 1 }); else if (n === "blimp") this.air.push({ k: "blimp", x, y: -1950, vx: -side * 330, hp: 38, r: 200, t: 0, cd: 1, flash: 0, a: 0, vy: 0 }); else if (n === "drones") for (const s of [-1, 1]) this.air.push({ k: "drone", x: x + s * 200, y: -1700, vx: 0, side: s, hp: 8, r: 95, t: rnd(0, 6), cd: rnd(1, 2), flash: 0, a: 0, vy: 0 }); else for (let i = 0; i < 3; i++) this.air.push({ k: "jet", x: x + side * i * 420, y: -1500, base: -1250 - i * 230, vx: -side * 1500, hp: 5, r: 120, t: rnd(0, 6), cd: 0.3 + i * 0.3, flash: 0, a: 0, vy: 0 }); this.say(n === "helis" ? "GUNSHIPS ON BOTH SIDES!" : n === "blimp" ? "BOMBER INCOMING!" : n === "drones" ? "DRONES!" : "JETS INCOMING!", "#ff9f7a", 36, 190); sound.playWarning(); }

  // ---------------------------------------------------------------- Caliban
  think(m, o, dt) {
    m.guarding = Math.max(0, (m.guarding || 0) - dt); if (m.dead || m.stun > 0 || m.hot > 0) { m.vx = 0; if (m.dead || m.hot > 0) m.beam = 0; if (m.beam > 0) m.stun = 0; else return; } const d = Math.abs(o.x - m.x), legs = m.legs, lost = Object.keys(m.lost).length, mad = 1 + lost * 0.13; const pods = [this.pods.far, this.pods.near].filter((q) => q && q.t > 0.9 && q.t < 9); m.lookT = Math.max(0, (m.lookT || 0) - dt); if (pods.length && m.lookT <= 0 && !m.look) { m.look = true; m.lookT = rnd(1.8, 2.6); if (!m.move) this.shout("back"); } else if (m.look && (m.lookT <= 0 || !pods.length)) { m.look = false; m.lookT = rnd(1.4, 2.2); }
    if (!m.move && !(m.beam > 0)) { const f = (m.look && pods.length ? pods[0].x : o.x) >= m.x ? 1 : -1; if (f !== m.face && (m.slow = (m.slow || 0) + dt) > (m.look || pods.length ? 0.3 : 1.25)) { m.face = f; m.slow = 0; } else if (f === m.face) m.slow = 0; } m.cd -= dt * mad; m.beamCd -= dt * mad; m.airCd -= dt * mad; m.wait = Math.max(0, (m.wait || 0) - dt);
    if (m.beam > 0) { // the furnace opens
      const was = m.beam; m.beam -= dt; m.vx = 0; m.power = 1; if (was > 1.5 && m.beam <= 1.5) sound.playMechBeam(1.4); if (m.beam < 1.5) { this.shake = Math.max(this.shake, 12); m.beamTick = (m.beamTick || 0) - dt; const S = m.joint("core"); if (m.beamTick <= 0) { m.beamTick = 0.12; if (d < 2300 && (o.x - m.x) * m.face > 0 && o.y > -720) { this.hurt(o, "core", 1.9, false, m.x); o.kx += m.face * 130; } this.city.shot(S[0] + m.face * rnd(400, 1900), S[1] + rnd(-60, 60), 90, m.face, {}); } } if (m.beam <= 0) { m.power = 0; m.cd = 0.9; } return;
    }
    if (m.airCd <= 0) { m.airCd = 27 - lost; this.warm(m, 12); this.callAir(["helis", "jets", "drones", "blimp"][(this.rounds++) % 4]); }
    if (m.move) return; const away = (o.x - m.x) * m.face < 0; // he has his back to you
    if (away) { m.vx = lerp(m.vx, 0, Math.min(1, dt * 5)); if (m.look && m.cd <= 0 && m.ground && legs) { this.start(m, !m.lost.sf ? "claw" : !m.lost.sn ? "hammer" : "butt"); m.cd = rnd(0.7, 1.2); } return; }
    const go = (v) => { if (legs === 2) m.vx = lerp(m.vx, v, Math.min(1, dt * 5)); else { m.vx = m.ground ? 0 : m.vx; m.hop -= dt; if (m.ground && m.hop <= 0) { m.hop = legs ? 0.34 : 0.5; m.ground = false; m.vy = legs ? -900 : -1050; m.vx = v * 1.25; sound.playJump(); this.bricks.dust(m.x, 0, 160, 6); } } };
    if (((m.beamCd <= 0 && d > 800) || (o.hot > 1.5 && m.beamCd < 9 && d > 600)) && m.ground) { m.beamCd = 17; m.beam = 2.8; this.warm(m, 42); this.say("FURNACE! SHIELD UP OR FLY!", "#ff9f7a", 40, 190); sound.playWarning(); return; }
    if (m.cd <= 0 && m.ground) {
      if (d < 820) {
        const list = []; if (!m.lost.sf) list.push("claw", "jab"); if (!m.lost.sn) list.push("hammer", "cross"); if (!m.lost.sf && !m.lost.sn) list.push("shove"); if (legs === 2) list.push("kick", "kick"); if (list.length < 3) list.push("butt"); const n = list[Math.floor(Math.random() * list.length)]; this.start(m, n); m.cd = rnd(1, 1.9); return;
      }
      if (d < 3600 && Math.random() < (d > 2000 ? 1 : 0.4)) { m.ground = false; m.vy = -1750; m.vx = (o.x - m.x) * 0.72; m.cd = 2.2; this.warm(m, 10); this.say("GET CLEAR!", "#ff9f7a", 34, 190); sound.playJump(); return; } m.cd = 0.4;
    }
    if (!m.ground) return; go(d > 700 ? m.face * m.s.walk * mad : d < 540 ? -m.face * m.s.walk * 0.7 : Math.sin(this.t * 0.9) * 160);
  }
  crushed(x, y, dir, k) { // a building comes down on somebody
    this.shake = 60; sound.playExplosion(true); sound.playMechHit(1.6); this.env.hooks.rumble(1, 1, 380);
    for (const m of [this.hero, this.boss2]) if (!m.dead && Math.abs(m.x - x) < 420 * k + 180) { const me = m === this.hero; this.hurt(m, me ? "core" : m.lost.sf ? "core" : "sf", me ? 7 : 34, false, m.x + m.face); if (!me) this.shout("wreck"); m.stun = Math.max(m.stun, me ? 0.4 : 1.3); m.kx += dir * (me ? 300 : 900); m.sink = 170; this.hitstop = 0.12; this.word(m.x, -1350, me ? "OUCH!" : "TIMBER!", "#ffd166"); if (!me) { this.env.hooks.points(1500, W / 2, 200); this.env.state.player.addSuper(20); } }
  }
  word(x, y, text, color) { const p = this.toScreen(x, y); this.env.fx.addPopup(clamp(p[0], 120, W - 120), clamp(p[1], 150, 560), text, color, 26); }

  moveParts(dt) { for (const q of this.parts) { if (q.rest > 1) continue; q.vy += G * 0.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; const floor = -70; if (q.y > floor) { q.y = floor; if (q.vy > 500) { this.shake = Math.max(this.shake, 14); sound.playStomp(0.8); this.bricks.dust(q.x, 0, 200, 8); q.vy *= -0.28; q.vx *= 0.5; q.va *= 0.4; } else { q.vy = 0; q.vx *= Math.pow(0.05, dt); q.va *= Math.pow(0.02, dt); if (Math.abs(q.vx) < 10) q.rest += dt; } } } }

  // The end, one way or the other
  finish(dt) {
    const was = this.over; this.over += dt; const b = this.boss2, h = this.hero, { hooks } = this.env; h.vx = b.vx = 0; b.beam = 0; b.power = 0;
    if (this.lose) { h.kneel = 1; h.stun = 1; if (Math.floor(was * 4) !== Math.floor(this.over * 4)) this.boom(h.x + rnd(-200, 200), rnd(-1100, -300), rnd(0.6, 1.2)); if (this.over > 2.4 && !this.told) { this.told = true; hooks.gameOver(); } return; }
    if (Math.floor(was * 7) !== Math.floor(this.over * 7) && this.over < 3.6) { this.boom(b.x + rnd(-300, 300), b.y - rnd(150, 1150), rnd(0.8, 1.9)); if (Math.random() < 0.6) sound.playExplosion(Math.random() < 0.4); this.shake = Math.max(this.shake, 18); } b.stun = 1; b.kneel = 1;
    if (was < 1.2 && this.over >= 1.2) hooks.line("mech_cal_6", "No! NO! This city is MINE!", "villain");
    if (was < 3.6 && this.over >= 3.6) { // everything lets go
      const J = b.solve(); b.gone = true; this.slow = 0.9; this.shake = 70; sound.playExplosion(true); for (let i = 0; i < 9; i++) this.boom(b.x + rnd(-380, 380), rnd(-1200, -100), rnd(1.4, 2.6)); const add = (n, p, a) => { const w = b.at(p); this.parts.push({ n, flip: true, face: b.face, x: w[0], y: w[1], a, vx: rnd(-900, 900), vy: rnd(-3000, -1700), va: rnd(-4, 4), rest: 0 }); }; add("v_head", J.neck, 0); add("v_torso", J.waist, 0); add("v_hips", J.hip, 0); for (const k of ["far", "near"]) { if (!b.lost[k === "far" ? "sf" : "sn"]) { add("v_arm", J.arms[k].S, J.arms[k].A); add(b.s[k], J.arms[k].E, J.arms[k].B); } add("v_thigh", J.leg[k].h, J.leg[k].A); if (!b.lost[k === "far" ? "kf" : "kn"]) add("v_shin", J.leg[k].knee, J.leg[k].B); }
      this.say("ELLAY IS FREE!", "#ffe066", 88); sound.playVictory();
    }
    if (this.over > 4.2) { h.arm.far = [-62, -88]; h.cheer = true; } if (this.over > 8 && !this.done) { this.done = true; hooks.won(); }
  }
  arrive() { if (!this.over) { for (const k in JOINTS) this.boss2.lost[k] = true; this.boss2.core = 0; this.hurt(this.boss2, "core", 1); } }
  devNextSection() { const k = Object.keys(JOINTS).find((q) => !this.boss2.lost[q]); if (k) this.breakOff(this.boss2, k); else this.arrive(); }

  // ---------------------------------------------------------------- camera and drawing
  zoom(dt) {
    const h = this.hero, b = this.boss2, c = this.cam; let x, z, y; const d = Math.min(2900, Math.abs(h.x - b.x));
    if (this.cine) { const q = this.cineCam(), k = q[3] > 50 ? 1 : Math.min(1, dt * q[3]); c.x = lerp(c.x, q[0], k); c.y = lerp(c.y, q[1], k); c.z = lerp(c.z, q[2], k); return; }
    if (this.over > 3.8 && !this.lose) { x = h.x + 100; z = 0.5; y = -640; } else { x = h.x + clamp((b.x - h.x) / 2, -1450, 1450); z = clamp(940 / (d + 1250), 0.235, 0.45); y = 0; const top = Math.min(h.y, b.y); z = Math.min(z, 600 / (1500 - top * 1.12)); y = -(H * 0.5 - 70) / z; }
    if (!y) y = -(H * 0.5 - 70) / z; const q = Math.min(1, dt * 3.6); c.x = lerp(c.x, x, q); c.z = lerp(c.z, z, q); c.y = lerp(c.y, y, q);
  }
  toScreen(x, y) { const c = this.cam; return [W / 2 + (x - c.x) * c.z, H / 2 + (y - c.y) * c.z]; }
  toWorld(x, y) { const c = this.cam; return [c.x + (x - W / 2) / c.z, c.y + (y - H / 2) / c.z]; }

  render(ctx, time, drawFX) {
    const cs = ctx.canvas.width / W, c = this.cam, z = c.z; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save(); const sk = this.shake * 0.3; ctx.translate(rnd(-sk, sk), rnd(-sk, sk));
    const bg = pic("city"), hor = this.toScreen(0, 0)[1]; ctx.fillStyle = "#2a1c26"; ctx.fillRect(-80, -80, W + 160, H + 160);
    if (bg) { const k = Math.max(1.12 + (z - 0.26) * 0.5, (hor + 30) / 0.79 / bg.naturalHeight), w = bg.naturalWidth * k, h = bg.naturalHeight * k; ctx.drawImage(bg, W / 2 - w / 2 + Math.sin(c.x * 0.00012) * -(w - W - 120) / 2, hor - h * 0.79, w, h); const g = ctx.createLinearGradient(0, hor - 240, 0, hor); g.addColorStop(0, "rgba(40,22,30,0)"); g.addColorStop(1, "rgba(48,24,28,.62)"); ctx.fillStyle = g; ctx.fillRect(-80, hor - 240, W + 160, 240); }
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-c.x, -c.y); const L = c.x - W / 2 / z - 200, Rr = c.x + W / 2 / z + 200;
    this.city.drawFar(ctx, c, W, H); this.drawShips(ctx, time, 0); this.city.draw(ctx, L, Rr, c);
    // the avenue
    const bot = c.y + H / 2 / z + 200, g = ctx.createLinearGradient(0, -30, 0, 420); g.addColorStop(0, "#5a4a46"); g.addColorStop(0.12, "#3b3234"); g.addColorStop(1, "#1a1518"); ctx.fillStyle = g; ctx.fillRect(L, -26, Rr - L, bot + 26); ctx.fillStyle = "#7a6a60"; ctx.fillRect(L, -26, Rr - L, 10); ctx.fillStyle = "rgba(230,190,110,.5)"; for (let x = Math.floor(L / 260) * 260; x < Rr; x += 260) ctx.fillRect(x, 120, 130, 12);
    ctx.strokeStyle = "rgba(12,8,10,.6)"; ctx.lineWidth = 5; for (let x = Math.floor(L / 370) * 370; x < Rr; x += 370) { const r = Math.abs(Math.sin(x * 12.9)) * 200; ctx.beginPath(); ctx.moveTo(x + r, 10); ctx.lineTo(x + r + 40, 60); ctx.lineTo(x + r - 10, 110); ctx.lineTo(x + r + 70, 190); ctx.stroke(); }
    for (const w of this.waves) { if (w.zap !== undefined) continue; const k = w.t / 0.6; ctx.strokeStyle = `rgba(255,220,170,${(1 - k) * 0.7})`; ctx.lineWidth = 26 * (1 - k); ctx.beginPath(); ctx.ellipse(w.x, 0, w.r * ease(k), w.r * 0.16 * ease(k), 0, 0, 7); ctx.stroke(); }
    for (const m of [this.boss2, this.hero]) if (!m.gone) { ctx.fillStyle = `rgba(0,0,0,${0.45 * clamp(1 + m.y / 2600, 0.15, 1)})`; ctx.beginPath(); ctx.ellipse(m.x, 14, 390, 38, 0, 0, 7); ctx.fill(); }
    for (const q of this.parts) this.drawPart(ctx, q);
    const b = this.boss2, h = this.hero, order = b.move && b.landed === false ? [h, b] : [b, h]; if (this.lift.length) this.drawLift(ctx, time); const pilot = (k, n, t) => this.drawPilot(k, n, t); for (const m of order) if (!m.gone) m.draw(ctx, time, pilot); h.pilot = pilot; h.clock = time;
    for (const q of [b, h]) if (!q.gone) this.drawWear(ctx, q, time); this.drawPods(ctx, time); this.drawRay(ctx, time); this.drawChest(ctx, time); if (!this.cine && !this.over) for (const q of [b, h]) this.drawShield(ctx, q, time);
    if (b.beam > 0) this.drawBeam(ctx, b, time);
    for (const a of this.air) if (a.k === "heli") this.drawHeli(ctx, a.x, a.y, a.a, a.dir || 1, time, 0.4, a.flash); else this.drawFlyer(ctx, a.k, a.x, a.y, a.vx > 0 ? -1 : a.k === "drone" ? (this.hero.x > a.x ? -1 : 1) : 1, a.a, a.flash, a.hp <= 0, time); if (!this.cine || this.cine.t > 6.6) this.drawShips(ctx, time, 1); this.drawZaps(ctx);
    this.bricks.draw(ctx, L, Rr, time); for (const s of this.shots) if (s.t >= 0) this.drawShot(ctx, s); for (const w of this.booms) this.drawBoom(ctx, w); if (!this.cine || this.cine.t > 6.6) this.drawShips(ctx, time, 2); if (!this.cine) this.city.drawFront(ctx, c, b.gone ? [h.x] : [h.x, b.x], this.dtDraw(time)); ctx.restore(); if (this.lit > 0) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,190,110,${Math.min(0.5, this.lit * 0.5)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over"; }
    if (this.cine) { this.drawCine(ctx); const k = Math.min(1, this.cine.t / 0.5) * 54; ctx.fillStyle = "#050507"; ctx.fillRect(0, 0, W, k); ctx.fillRect(0, H - k, W, k); }
    this.hud(ctx, time); if (drawFX) drawFX(ctx, this.env.fx);
  }
  dtDraw(time) { const d = clamp(time - (this.lastDraw ?? time), 0, 0.1); this.lastDraw = time; return d; }
  drawPart(c, q) { const im = wornPic(q.n, 3), p = P[q.n]; if (!im) return; c.save(); c.translate(q.x, q.y); c.scale(q.face, 1); c.rotate(q.a); if (q.flip) c.scale(-1, 1); c.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }
  drawBeam(c, m, time) {
    const S = m.joint("core"), f = m.face, on = m.beam < 1.5; c.save(); c.globalCompositeOperation = "lighter"; if (!on) { const k = clamp(1 - (m.beam - 1.5) / 1.3, 0, 1), g = c.createRadialGradient(...S, 10, ...S, 320 * k + 60); g.addColorStop(0, "rgba(255,230,150,.95)"); g.addColorStop(1, "rgba(255,80,20,0)"); c.fillStyle = g; c.fillRect(S[0] - 400, S[1] - 400, 800, 800); }
    else { const k = Math.min(1, (1.5 - m.beam) * 6, m.beam * 5); for (const [w, col] of [[250, "rgba(255,70,20,.35)"], [150, "rgba(255,150,40,.6)"], [70, "rgba(255,245,210,.95)"]]) { const h = w * k * (0.9 + Math.sin(time * 50) * 0.1); c.fillStyle = col; c.beginPath(); c.moveTo(S[0], S[1] - h * 0.3); c.lineTo(S[0] + f * 2600, S[1] - h * 0.6); c.lineTo(S[0] + f * 2600, S[1] + h * 0.6); c.lineTo(S[0], S[1] + h * 0.3); c.fill(); } } c.restore();
  }
  drawFlyer(c, n, x, y, dir, a, flash, dead, time) { const im = pic(n), p = P[n]; if (!im) return; c.save(); c.translate(x, y); const small = n === "blimp" ? 0.95 : 0.6; c.scale(dir * small, small); c.rotate(a); if (flash > 0) c.globalAlpha = 0.5; c.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h); if (dead) { c.fillStyle = "rgba(255,120,30,.7)"; c.beginPath(); c.arc(rnd(-20, 20), rnd(-20, 20), 50 + Math.random() * 30, 0, 7); c.fill(); } c.restore(); void time; }
  drawShot(c, s) {
    const a = Math.atan2(s.vy, s.vx); c.save(); c.translate(s.x, s.y); c.rotate(a);
    if (s.kind === "bomb") { c.fillStyle = "#241c1e"; c.beginPath(); c.ellipse(0, 0, 46, 22, 0, 0, 7); c.fill(); c.fillStyle = s.good ? "#ffd166" : "#ff5a3c"; c.fillRect(-52, -20, 16, 40); }
    else if (s.kind === "rocket") { const G2 = c.createRadialGradient(-20, 0, 5, -20, 0, 150); G2.addColorStop(0, s.good ? "rgba(98,255,90,.75)" : "rgba(255,90,40,.7)"); G2.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = G2; c.fillRect(-170, -150, 300, 300); c.fillStyle = s.good ? "rgba(120,255,100,.9)" : "rgba(255,150,40,.8)"; c.beginPath(); c.moveTo(-50, -24); c.lineTo(-260 - Math.random() * 90, 0); c.lineTo(-50, 20); c.fill(); c.fillStyle = s.good ? "#2f8f3a" : "#c9a04a"; c.beginPath(); c.roundRect(-60, -24, 100, 48, 14); c.fill(); c.fillStyle = s.good ? "#b6ff8a" : "#e84a2a"; c.beginPath(); c.moveTo(38, -24); c.lineTo(88, 0); c.lineTo(38, 24); c.fill(); }
    else if (s.kind === "feather") { c.fillStyle = "#f6f3e6"; c.beginPath(); c.ellipse(0, 0, 80, 15, 0, 0, 7); c.fill(); c.strokeStyle = "#ffcf5a"; c.lineWidth = 5; c.beginPath(); c.moveTo(-90, 0); c.lineTo(76, 0); c.stroke(); }
    else { const [col, len, w] = { shell: ["255,85,180", 150, 21], tracer: ["255,255,255", 60, 6], laser: ["255,80,50", 130, 15] }[s.kind]; c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (const [k, al] of [[2.4, 0.35], [1, 0.95]]) { c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = w * k; c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke(); } } c.restore();
  }
  drawBoom(c, w) { if (!pics.boomA) { pics.boomA = new Image(); pics.boomA.src = "assets/sky/boom.webp?v=575"; } const k = w.t / 0.7, r = 190 * w.s * (0.5 + ease(k) * 0.8); c.save(); c.translate(w.x, w.y); c.rotate(w.a); c.globalAlpha = 1 - k; c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(0, 0, 4, 0, 0, r); g.addColorStop(0, "rgba(255,250,220,1)"); g.addColorStop(0.35, w.hue ? w.hue + "e6" : "rgba(255,170,60,.9)"); g.addColorStop(1, w.hue ? w.hue + "00" : "rgba(255,60,20,0)"); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }

  hud(c, time) {
    const h = this.hero, b = this.boss2, bar = (x, w, k, col, right) => { c.fillStyle = "rgba(10,8,12,.82)"; c.beginPath(); c.roundRect(x - 5, 87, w + 10, 30, 6); c.fill(); c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; c.stroke(); const g = c.createLinearGradient(0, 92, 0, 112); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; const q = w * clamp(k, 0, 1); c.fillRect(right ? x + w - q : x, 92, q, 20); };
    const name = (t, x, al, col) => { c.font = "400 21px Bungee, 'Arial Black', sans-serif"; c.textAlign = al; c.lineWidth = 5; c.strokeStyle = "rgba(10,6,10,.9)"; c.strokeText(t, x, 156); c.fillStyle = col; c.fillText(t, x, 156); };
    if (!this.cine) {
      bar(40, 510, h.hp / h.max, h.hp < 35 && Math.floor(time * 6) % 2 ? ["#fff", "#ff8a7a"] : ["#8dffb0", "#1f9e58"], true); bar(730, 510, b.core / CORE, ["#ff9a6a", "#c22a1c"], false); for (const [q, x, col] of [[h, 40, HUE.shield], [b, 730, "#ff7a3c"]]) { const k = clamp(q.shield / q.shMax, 0, 1), W2 = 510 * k; c.fillStyle = "rgba(10,8,12,.82)"; c.beginPath(); c.roundRect(x - 5, 119, 520, 15, 5); c.fill(); c.fillStyle = q.shHit > 0 ? "#fff" : col; c.fillRect(q === h ? x + 510 - W2 : x, 122, W2, 9); c.font = "900 10px Inter, sans-serif"; c.textAlign = q === h ? "left" : "right"; c.fillStyle = k > 0 ? "#fff" : Math.floor(time * 5) % 2 ? "#ff8a7a" : "#ffd9b0"; c.fillText(k > 0 ? "SHIELD" : `SHIELD BACK IN ${Math.max(1, Math.ceil(q.shT))}`, q === h ? x + 4 : x + 506, 130); } name("THE FEATHERNATOR", 42, "left", "#8ff0a4"); name("CALIBAN'S MEGACAT", 1238, "right", "#ff8a6a"); this.drawHeat(c, time);
      c.font = "800 13px Inter, sans-serif"; c.textAlign = "left"; let x = 42; for (const r of ["gun", "fist", "plane"]) { const i = this.crew[r], t = `${i !== undefined ? `P${i + 1} ` : ""}${ROLE_NAME[r]}`; if (i === undefined) continue; c.fillStyle = i !== undefined ? "#7eefff" : "rgba(255,255,255,.6)"; c.fillText(t, x, 198); x += c.measureText(t).width + 18; }
      if (!this.over) this.drawAmmo(c, time); this.drawTalk(c, time);
    } else this.drawTalk(c, time);
    for (const w of this.words) { const k = w.t, s = k < 0.12 ? 2.2 - k * 10 : 1, a = k > w.life - 0.25 ? (w.life - k) / 0.25 : Math.min(1, k * 10); c.save(); c.globalAlpha = clamp(a, 0, 1); c.translate(W / 2, w.y + 30); c.scale(s, s); c.font = `400 ${w.size}px Bungee, 'Arial Black', sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = w.size * 0.2; c.strokeStyle = "#1a0c10"; c.strokeText(w.text, 0, 0); c.fillStyle = w.color; c.fillText(w.text, 0, 0); c.restore(); }
    if (!this.cine && this.intro <= 1.2 && (this.tipT = (this.intro > 0 ? 0 : (this.tipT || 0)) + 1 / 60) < 14 && !this.over) { const kind = this.env.input ? this.env.input() : "keyboard", rows = { xbox: ["LT Socrates", "RT Petra", "RB eyes", "LB SHIELD", "X punch", "B KICK", "hold A JETS", "X+Y CHEST BLAST", "A+X hammer", "Y+B arms away"], playstation: ["L2 Socrates", "R2 Petra", "R1 eyes", "L1 SHIELD", "□ punch", "○ KICK", "hold X JETS", "□+△ CHEST BLAST", "X+□ hammer", "△+○ arms away"], touch: ["BOMB Socrates", "FIRE Petra", "DOWN shield", "DASH kick", "hold JUMP jets", "PUNCH+SUPER chest blast"] }[kind] || ["G Socrates", "F Petra", "E eyes", "Q SHIELD", "X punch", "SHIFT KICK", "hold SPACE JETS", "X+R CHEST BLAST", "SPACE+X hammer", "R+SHIFT arms away"]; c.font = "700 13px Inter, sans-serif"; c.textAlign = "center"; const t = rows.join("   "), w = c.measureText(t).width + 40; c.globalAlpha = Math.min(1, 14 - this.tipT); c.fillStyle = "rgba(8,10,16,.8)"; c.beginPath(); c.roundRect(W / 2 - w / 2, 668, w, 32, 8); c.fill(); c.fillStyle = "#ffe9c2"; c.fillText(t, W / 2, 689); c.globalAlpha = 1; }
  }
}
Object.assign(Showdown.prototype, crew);
