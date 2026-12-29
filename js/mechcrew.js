// The crew of the Feathernator (js/mech.js): the opening, who shoots what, ammunition, Betto and his flying bathtub, Blackpaw's beacon, arms that fly off, and what everybody shouts.
// These are methods of the Showdown, kept in their own file. this.K holds the painted pieces and numbers of mech.js.
import { sound } from "./audio.js?v=572";
import { ok } from "./skyrun.js?v=572";
import { HUE, LINES } from "./mechlines.js?v=572";
import { drawClose, drawFace, loadClose } from "./poses.js?v=572";
import { talkOpen } from "./beaks.js?v=572";

const W = 1280, H = 720, RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), rnd = (a, b) => a + Math.random() * (b - a);
// Three little canvases for the shields: the robot's shape, that shape swollen, and a tiny blurry one
function makeSkin() {
  const phone = window.matchMedia && window.matchMedia("(pointer: coarse)").matches, k = phone ? 0.17 : 0.3, w = Math.round(2300 * k), h = Math.round(1950 * k) + 60, make = (a, b) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return { c, g: c.getContext("2d") }; };
  return { w, h, k, body: make(w, h), hull: make(w, h), soft: make(Math.round(w / 9), Math.round(h / 9)) };
}
export const FULL = { gun: 48, fist: 6 }; // how much fits in Petra's cannon and Socrates's fist
const WHO = { gun: "PETRA", fist: "SOCRATES", ray: "EYES", chest: "CHEST", hand: "HIT", storm: "STORM" }, HEAT = { gun: 1.25, fist: 5.5 }; // what each shot adds to the heat
const GAP = { gun: 0.14, fist: 0.65 }, AWAY = 9, RAY = 6; // seconds between shots, how long the arms fly on their own, how long the eyes need to charge
const NAME = { petra: ["PETRA", "#ff8fc8"], socrates: ["SOCRATES", "#ff8a5c"], betto: ["BETTO", "#7cc8ff"], cockatoo: ["CAPTAIN", "#8ff0a4"], blackpaw: ["BLACKPAW", "#ffc845"] };
const INTRO = { out: 2.4, name: 2.5, p1: 3.2, p2: 3.7, p3: 4.2, fire: 4.9, glow: 5.7, fly: 7.3, drop: 10.4, end: 13.2 };

export const crew = {
  // ---------------------------------------------------------------- the radio in the cockpit
  shout(key, force = false) {
    const list = LINES[key]; if (!list || (!force && (this.quietT > 0 || this.talk))) return; const bag = (this.bags[key] = this.bags[key] && this.bags[key].length ? this.bags[key] : [...list].sort(() => Math.random() - 0.5)); this.speak(bag.pop());
  },
  speak(l) { this.talk = { ...l, t: 0, life: 1.5 + l.text.length * 0.045 }; this.quietT = this.talk.life + rnd(1.6, 3.4); loadClose(l.who, l.pose); this.env.hooks.line(l.id, l.text, l.who); },
  moveTalk(dt) { this.quietT = Math.max(0, this.quietT - dt); const q = this.talk; if (q) { q.t += dt; if (q.t > q.life) this.talk = null; } },
  drawTalk(c, time) {
    const q = this.talk; if (!q) return; const k = Math.min(1, q.t / 0.16, (q.life - q.t) / 0.16), [n, col] = NAME[q.who], touch = this.env.input && this.env.input() === "touch", x = 22 - (1 - k) * 470, y = this.cine || !touch ? 490 : 210; c.save(); c.globalAlpha = clamp(k * 1.4, 0, 1);
    c.fillStyle = "rgba(8,10,16,.86)"; c.beginPath(); c.roundRect(x, y, 372, 94, 10); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.save(); c.beginPath(); c.roundRect(x + 6, y + 6, 100, 82, 7); c.clip(); c.fillStyle = "#22303a"; c.fillRect(x, y, 110, 94); drawClose(c, q.who, q.pose, x + 56, y + 96, 104, 1, q.t < q.life - 0.7 ? talkOpen(time) : 0); c.restore();
    c.textAlign = "left"; c.font = "900 14px Inter, sans-serif"; c.fillStyle = col; c.fillText(n, x + 118, y + 24); c.font = "700 14.5px Inter, sans-serif"; c.fillStyle = "#fff"; let row = "", yy = y + 43; for (const w of q.text.split(" ")) { const t = row ? `${row} ${w}` : w; if (c.measureText(t).width > 240) { c.fillText(row, x + 118, yy); row = w; yy += 17; } else row = t; } c.fillText(row, x + 118, yy); c.restore();
  },

  // ---------------------------------------------------------------- the opening: truck out of Petra's gun room, show the Feathernator, then here comes the cat
  cineStart() { const b = this.boss2, h = this.hero; this.cine = { t: 0 }; document.body.classList.add("mech-cine"); h.x = -700; h.y = 0; h.ground = true; h.face = 1; b.x = 900; b.y = -5200; b.held = true; b.ground = false; b.solve(); this.lift = Array.from({ length: 6 }, (_, i) => ({ dx: (i % 3 - 1) * 640 + (i > 2 ? 170 : -170), dy: -(i > 2 ? 930 : 620) - (i % 3 === 1 ? 170 : 0), x: 0, y: 0, a: 0, k: i })); this.cam = { x: -560, y: -760, z: 2 }; },
  cineStep(dt) {
    const c = this.cine, h = this.hero, b = this.boss2, was = c.t, at = (t) => was < t && c.t >= t; c.t += dt; const T = c.t; h.vx = 0; h.power = Math.max(0, (h.power || 0) - dt * 0.35);
    if (at(INTRO.name)) { this.say("THE FEATHERNATOR", "#ffd166", 92, 560); sound.playCutSlam && sound.playCutSlam(true); }
    if (at(INTRO.p1)) this.start(h, "jab"); if (at(INTRO.p2)) this.start(h, "cross"); if (at(INTRO.p3)) this.start(h, "jab");
    if (T > INTRO.fire - 0.5 && T < INTRO.fire + 0.5) { h.aim = { near: -24 }; h.aimFar = -24; } else { h.aim = null; h.aimFar = null; }
    if (at(INTRO.fire)) { this.fire(h, "near", 0, 5200, "shell"); this.fire(h, "far", 0, 3300, "rocket"); this.shake = 26; this.waves.push({ x: h.x, t: 0, r: 700 }); }
    if (at(INTRO.glow)) { h.power = 3; this.lit = 1.4; this.say("ACTIVATED!", "#7eefff", 100); sound.playSuperMove("cockatoo"); this.shake = 20; this.waves.push({ x: h.x, t: 0, r: 1100 }); }
    if (at(INTRO.fly)) { sound.playWarning(); this.shout("cat", true); }
    if (b.held) { const k = ease((T - INTRO.fly) / (INTRO.drop - INTRO.fly - 0.3)); b.x = lerp(5200, 900, k); b.y = lerp(-2100, -1200, k) + Math.sin(T * 1.6) * 40; b.t += dt; b.lean = Math.sin(T * 1.9) * 0.12; b.solve(); if (T > INTRO.fly && Math.floor(was * 3) !== Math.floor(T * 3)) sound.playChopper ? sound.playChopper(0.4) : 0; if (at(INTRO.drop)) { b.held = false; b.vy = 300; b.lean = 0; sound.playCreature(0.5, 1.2); } }
    for (const q of this.lift) { const go = Math.max(0, T - INTRO.drop); q.x = (b.held ? b.x : 900) + q.dx + go * go * (q.k % 2 ? 700 : 900); q.y = (b.held ? b.y : -1200) - 1000 + q.dy * 0.6 - go * 420; q.a = b.held ? -0.05 : 0.12; }
    if (b.ground && !c.down) { c.down = T; this.shake = 60; this.say("CALIBAN'S MEGACAT", "#ff6a4a", 76, 560); b.jaw = 1; this.env.hooks.rumble(1, 1, 500); } if (c.down && was < c.down + 1 && T >= c.down + 1) this.env.hooks.line("mech_cal_1", "You built a toy? How adorable. I built a throne that walks!", "villain");
    if (T >= INTRO.end || (c.skip && T > 0.8)) { this.cine = null; document.body.classList.remove("mech-cine"); if (b.y < 0 || b.held) { b.held = false; b.x = 900; b.y = 0; b.vy = 0; b.ground = true; } this.lift = []; this.intro = 2; h.power = 0; this.ready = true; }
  },
  cineCam() { // where the camera looks while that happens
    const T = this.cine.t, h = this.hero, b = this.boss2; if (T < INTRO.out) { const k = ease(T / INTRO.out); return [lerp(h.x + 250, h.x + 40, k), lerp(-760, -640, k), lerp(2, 0.5, k), 99]; } if (T < INTRO.fly) return [h.x + 40, -640, 0.5, 3]; if (!this.cine.down) { const k = ease((T - INTRO.fly) / 1.6); return [lerp(h.x, 420, k), lerp(-640, b.held ? -1640 : -1300, k), lerp(0.5, 0.2, k), 3]; } return [120, -640, 0.4, 3];
  },
  drawCine(ctx) { // Petra's gun room shrinks into the cannon arm
    const c = this.cine; if (!c || c.t > 1.1) return; if (!this.room) { this.room = new Image(); this.room.src = "assets/story/mech_gunroom.webp?v=572"; } if (!ok(this.room)) return; const k = ease(c.t / 1.1), p = this.toScreen(...this.hero.at(this.hero.J.arms ? this.hero.J.arms.near.E : [0, -700])), w = lerp(1500, 120, k), h = w * 9 / 16; ctx.save(); ctx.globalAlpha = 1 - ease((k - 0.45) / 0.55); ctx.drawImage(this.room, lerp(W / 2, p[0], k) - w / 2, lerp(H / 2, p[1], k) - h / 2, w, h); ctx.restore();
  },
  drawHeli(c, x, y, a, dir, time, k = 0.72, flash = 0) {
    const { P, pic } = this.K, im = pic("heli"), p = P.heli; if (!im) return; c.save(); c.translate(x, y); c.scale(dir * k, k); c.rotate(a); c.translate(-p.a[0], -p.a[1]); if (flash > 0) c.globalAlpha = 0.5; c.drawImage(im, 0, 0, p.w, p.h);
    c.fillStyle = "rgba(20,14,16,.42)"; c.beginPath(); c.ellipse(p.hub[0], p.hub[1], 520 * (0.75 + Math.abs(Math.cos(time * 31 + x)) * 0.25), 15, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(15,10,12,.75)"; c.lineWidth = 9; c.beginPath(); const s = Math.cos(time * 23 + x) * 510; c.moveTo(p.hub[0] - s, p.hub[1] + 3); c.lineTo(p.hub[0] + s, p.hub[1] - 3); c.stroke(); c.fillStyle = "rgba(20,14,16,.35)"; c.beginPath(); c.arc(p.tail[0], p.tail[1], 86, 0, 7); c.fill(); c.restore();
  },
  drawLift(c, time) { // six helicopters and the cables
    const b = this.boss2, p = this.K.P.heli, J = b.J; if (!this.lift || !this.lift.length) return; const on = [J.near, J.far, J.near, J.far, J.neck, J.neck]; c.lineWidth = 9; c.strokeStyle = "#17110f";
    for (const q of this.lift) { const hx = q.x + (p.hook[0] - p.a[0]) * 0.72, hy = q.y + (p.hook[1] - p.a[1]) * 0.72; if (b.held) { const e = b.at(on[q.k]); c.beginPath(); c.moveTo(hx, hy); c.lineTo(e[0], e[1] - 60); c.stroke(); } else { c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx - 60, hy + 260, hx - 160 + Math.sin(time * 5 + q.k) * 60, hy + 430); c.stroke(); } this.drawHeli(c, q.x, q.y + Math.sin(time * 3 + q.k) * 14, q.a, 1, time); }
  },

  // ---------------------------------------------------------------- triggers. Left: Socrates. Right: Petra. The Captain has a bomb on his head.
  crewWork(dt, inputs) {
    const h = this.hero, one = inputs[0] || {}, by = (r) => (this.crew[r] !== undefined ? inputs[this.crew[r]] || {} : null); for (const k in this.cd) this.cd[k] -= dt; h.aim = h.aimFar = null; this.tapL = Math.max(0, this.tapL - dt); this.tapH = Math.max(0, this.tapH - dt); this.moveArms(dt); this.chestStep(dt);
    const any = (q) => q.shoot || q.lt || q.rt, pg = by("gun"), pf = by("fist"), g = pg || one, f = pf || one, want = { gun: pg ? any(pg) : one.rt || (one.shoot && !one.rb), fist: pf ? any(pf) : one.lt || this.tapL > 0 || this.held.l, head: one.rb || this.tapH > 0 || this.held.h };
    if (h.block || h.hot > 0 || this.chest > 0) want.gun = want.fist = want.head = false;
    if (pf && pf.punch && !h.move && !h.lost.sf) this.start(h, "jab"); if (pg && pg.punch && !h.move && !h.lost.sn) this.start(h, "cross"); this.shooting = want.gun || want.fist;
    for (const [r, k, inp, spd, kind, dmg] of [["gun", "near", g, 5200, "shell", 2.1], ["fist", "far", f, 3500, "rocket", 10]]) {
      if (!want[r]) { this.dry[r] = false; continue; } const pod = this.pods[k], from = pod ? [pod.x, pod.y] : h.at(h.J[k]), t = this.aimAt(inp, from, Boolean(pod));
      let A = pod ? Math.atan2(t[1] - from[1], t[0] - from[0]) : clamp(Math.atan2(t[1] - from[1], (t[0] - from[0]) * h.face), -1.35, 0.95); if (pod) { pod.face = Math.cos(A) >= 0 ? 1 : -1; pod.aim = A; } else if (k === "near") h.aim = { near: A / RAD }; else h.aimFar = A / RAD;
      if (this.cd[r] > 0) continue; 
      const M = h.move; if (!pod && M && (M.arm === k || M.arm === "both")) continue; this.cd[r] = GAP[r]; if (!pod) this.warm(h, HEAT[r]); if (r === "fist") this.tapL = 0;
      if (pod) { const e = [pod.x + Math.cos(A) * 240, pod.y + Math.sin(A) * 240]; this.shots.push({ x: e[0], y: e[1], vx: Math.cos(A) * spd, vy: Math.sin(A) * spd, dmg, kind, good: true, t: 0 }); this.booms.push({ x: e[0], y: e[1], s: 0.4, t: 0.2, a: 0 }); kind === "rocket" ? sound.playExplosion(false) : sound.playMechGun(); }
      else { if (k === "near") h.arm.near[1] = A / RAD; else { h.arm.far = [30, A / RAD]; } this.fire(h, k, dmg, spd, kind); }
    }
    // The Captain: a pulse ray out of both eyes for as long as it is charged
    this.eye = Math.max(0, this.eye - dt * 3); if (want.head && !this.rayOn && this.ray > 0.3 && !(h.hot > 0)) { this.rayOn = true; sound.playMechBeam(0.8); this.shout("bomb"); } if (!want.head || this.ray <= 0) this.rayOn = false;
    if (this.rayOn) {
      this.ray = Math.max(0, this.ray - dt / 1.7); this.warm(h, dt * 14); this.eye = 1; const S = this.eyeAt(), t = this.aimAt(one.stick || one.aim ? one : null, S, false), a = Math.atan2(t[1] - S[1], t[0] - S[0]), D = 3200, b = this.boss2; let end = D; const near = (x, y) => { const along = (x - S[0]) * Math.cos(a) + (y - S[1]) * Math.sin(a), off = Math.abs((y - S[1]) * Math.cos(a) - (x - S[0]) * Math.sin(a)); return along > 0 ? [along, off] : [9e9, 9e9]; };
      let part = null; if (!b.dead) { for (const k of ["sf", "sn", "kf", "kn", "core"]) if (!b.lost[k]) { const q = near(...b.joint(k)); if (q[1] < 210 && q[0] < end) { end = q[0]; part = k; } } } this.rayTo = [S[0] + Math.cos(a) * end, S[1] + Math.sin(a) * end]; this.rayTick = (this.rayTick || 0) - dt;
      if (this.rayTick <= 0) { this.rayTick = 0.1; if (part) { this.hurt(b, part, 2.8, false, h.x, "ray"); this.boom(...this.rayTo, 0.5, HUE.ray); b.kx += h.face * 70; } for (const e of this.air) if (e.hp > 0) { const q = near(e.x, e.y); if (q[1] < e.r + 40 && q[0] < end + 200) this.hitAir(e, 3); } for (let n = 0; n < 2; n++) { const d = rnd(300, end); this.city.shot(S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d, 70, h.face, {}); } this.shake = Math.max(this.shake, 9); }
    } else this.ray = Math.min(1, this.ray + dt / RAY);
  },
  eyeAt() { const h = this.hero, J = h.J, p = this.K.P.h_head, a = J.lean + h.headA, x = p.eye[0] + 26 - p.a[0], y = p.eye[1] - p.a[1]; return h.at([J.neck[0] + x * Math.cos(a) - y * Math.sin(a), J.neck[1] + x * Math.sin(a) + y * Math.cos(a)]); },
  drawRay(c, time) {
    if (!this.rayOn || !this.rayTo) return; const S = this.eyeAt(), E = this.rayTo; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (const off of [-13, 13]) for (const [w, col] of [[64, "rgba(40,190,255,.28)"], [30, "rgba(110,235,255,.7)"], [11, "rgba(240,255,255,.98)"]]) { c.strokeStyle = col; c.lineWidth = w * (0.85 + Math.sin(time * 60 + off) * 0.15); c.beginPath(); c.moveTo(S[0], S[1] + off); c.lineTo(E[0], E[1] + off * 0.4); c.stroke(); }
    for (const [x, y, r] of [[S[0], S[1], 120], [E[0], E[1], 210]]) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, "rgba(230,255,255,.95)"); g.addColorStop(1, "rgba(40,190,255,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
  },
  aimAt(inp, from, free) { // right stick or mouse if somebody uses it. Otherwise the closest trouble in front of the gun.
    const h = this.hero, b = this.boss2; if (inp && inp.stick) return [from[0] + inp.stick.x * 3000, from[1] + inp.stick.y * 3000]; if (inp && inp.aim) return this.toWorld(inp.aim.x, inp.aim.y); const front = (x) => free || (x - h.x) * h.face > 0; let best = null, d0 = 2300;
    for (const a of this.air) if (a.hp > 0 && front(a.x)) { const d = Math.hypot(a.x - from[0], a.y - from[1]) * (a.k === "blimp" ? 1.3 : 1); if (d < d0) { d0 = d; best = [a.x, a.y]; } } const bd = Math.abs(b.x - from[0]); if (front(b.x) && !b.dead && (!best || bd < d0 + 500)) { best = b.joint("core"); }
    return best || [from[0] + h.face * 2000, from[1] - 60];
  },
  dropBomb() { if (this.cine) { this.cine.skip = true; return true; } if (this.over) return false; this.tapL = 0.4; return true; }, // the bomb button is Socrates's trigger
  hooksOn() { // keyboard, mouse and fingers: hold G or the right mouse button for Socrates, E for the bomb on the head
    if (this.wired) return; this.wired = true; const live = () => this.env.state.sky === this && this.env.state.mode === "playing", set = (k, v) => { this.held[k] = v && live(); };
    addEventListener("keydown", (e) => { if (e.code === "KeyG") set("l", true); if (e.code === "KeyQ") set("q", true); if (e.code === "KeyE" && live()) set("h", true); }); addEventListener("keyup", (e) => { if (e.code === "KeyG") this.held.l = false; if (e.code === "KeyQ") this.held.q = false; if (e.code === "KeyE") this.held.h = false; }); addEventListener("mousedown", (e) => { if (e.button === 2) set("l", true); if (e.button === 1) set("h", true); }); addEventListener("mouseup", (e) => { if (e.button === 2) this.held.l = false; if (e.button === 1) this.held.h = false; });
    addEventListener("pointerdown", (e) => { if (!live() || e.pointerType === "mouse" || !e.target || e.target.tagName !== "CANVAS") return; const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (Math.abs(x - W / 2 - 34) < 90 && y > 560) this.tapH = 0.4; });
  },

  // ---------------------------------------------------------------- Air support. Betto (flying bathtub) keeps Socrates in rockets and can teleport. General Blackpaw (flying jeep) keeps Petra in shells.
  // They circle the whole fight: z = -1 is far away behind the buildings, +1 is right in front of the camera.
  tubStart() { const S = (who, job, n) => ({ who, r: job, x: -1900 - n * 900, y: -1500 - n * 300, z: n ? -0.8 : 0.6, vx: 900, vy: 0, a: 0, face: 1, cd: 0, job: "fight", t: n * 3.1, load: [], want: false, warp: 0, show: 1 }); this.ships = [S("betto", "fist", 0), S("blackpaw", "gun", 1)]; this.ammo = { ...FULL }; this.dry = {}; this.ray = 1; this.eye = 0; this.rayOn = false; },
  spot(r) { const h = this.hero, k = r === "gun" ? "near" : "far", pod = this.pods[k]; if (pod) return [pod.x, pod.y - 230]; const a = h.J.arms[k], p = h.at([(a.E[0] + a.H[0]) / 2, (a.E[1] + a.H[1]) / 2]); return [p[0] + (r === "gun" ? -h.face * 60 : h.face * 40), p[1] - 235]; },
  filled(r) { // a fresh power pack: he is back on his feet
    const h = this.hero; if (!(h.hot > 0)) return; h.hot = 0; h.heat = 15; const p = this.spot(r); this.word(p[0], p[1] - 100, "POWER BACK ON!", "#8ff0a4"); sound.playPowerup(); sound.playMechHit(0.3); if (this.env.fx.burstSparks) this.env.fx.burstSparks(...this.toScreen(p[0], p[1] + 160), 12, "#ffd166"); this.shout(r === "gun" ? "loadP" : "loadS", true);
  },

  // ---------------------------------------------------------------- power: everything he does makes heat. Too much and he shuts down for a few seconds, and so does the Megacat
  warm(m, n) { if (m.hot > 0 || this.cine || this.over) return; m.heat += n; if (n > 0.5) m.heatT = m === this.hero ? 0.55 : 1.1; if (m.heat >= 100) this.overload(m); },
  overload(m) {
    const me = m === this.hero; m.heat = 100; m.hot = m.hotMax = me ? 5 : 4.6; m.move = null; m.beam = 0; m.block = 0; m.slamming = false; m.power = 0; this.rayOn = false; this.chest = 0; this.shake = 20; sound.playExplosion(false); sound.playWarning();
    this.say(me ? "OVERLOADED! HANG ON!" : "CALIBAN OVERLOADED! LET HIM HAVE IT!", me ? "#ff8a4a" : "#ffe066", me ? 46 : 50); if (me) { for (const q of this.ships) q.want = true; this.talk = null; this.shout(Math.random() < 0.5 ? "dryP" : "dryS", true); }
  },
  power(m, dt) { // heat, shield and foot rockets, the same for both
    const me = m === this.hero; m.heatT -= dt; m.calm += dt; m.shHit = Math.max(0, m.shHit - dt); m.jets = Math.max(0, m.jets - dt); if (m.ground) m.fuel = Math.min(1, m.fuel + dt / 1.4);
    if (m.hot > 0) { m.hot -= dt; m.heat = 100 * Math.max(0, m.hot / m.hotMax); if (Math.random() < 0.3) this.bricks.dust(m.x + rnd(-200, 200), m.y - rnd(700, 1100), 90, 1); if (m.hot <= 0) { m.hot = 0; m.heat = 0; if (!me) { m.cd = 1.1; this.say("HE'S BACK UP!", "#ff9f7a", 40, 190); } } } else if (m.heatT <= 0) m.heat = Math.max(0, m.heat - dt * (me ? 30 : 4));
    if (m.shield <= 0) { m.shT -= dt; if (m.shT <= 0) { m.shield = m.shMax * (me ? 0.7 : 0.5); sound.playPowerup(); this.word(m.x, m.y - 1300, "SHIELD BACK UP!", me ? HUE.shield : "#ff7a3c"); } } else if (me && m.calm > 2.5 && !m.block) m.shield = Math.min(m.shMax, m.shield + dt * 9); if (m.block && !(m.hot > 0)) m.shield = Math.max(0.5, m.shield - dt * 1.5);
    const k = me ? m.hp / m.max : m.core / this.K.CORE, wear = k > 0.78 ? 0 : k > 0.52 ? 1 : k > 0.27 ? 2 : 3; if (wear > (m.wear || 0) && me) { this.boom(m.x + rnd(-150, 150), -800, 1.2); this.word(m.x, -1250, ["", "ARMOR CRACKED!", "WE'RE COMING APART!", "ONE MORE LIKE THAT AND WE'RE DONE!"][wear], "#ff8a7a"); } m.wear = wear; if (k < 0.5 && Math.random() < (0.5 - k) * 0.5) this.bricks.dust(m.x + rnd(-160, 160), m.y - rnd(500, 1100), 80, 1);
    if (!me) { this.tallyT -= dt; if (this.tallyT <= 0) { this.tallyT = 0.55; let i = 0; for (const q in this.tally) { const n = Math.round(this.tally[q] * 10); if (n > 0) this.word(m.x + (i % 2 ? 330 : -330), m.y - 950 - i * 130, `${WHO[q]} ${n}`, HUE[q]); i++; } this.tally = {}; } }
  },
  chestBlast() {
    const h = this.hero; if (this.chest > 0) return; if (this.chestCd > 0) { this.say(`CHEST BLAST IN ${Math.ceil(this.chestCd)}`, HUE.chest, 32, 190); return; } this.chest = 1.25; this.chestCd = 7; this.warm(h, 26); if (h.hot > 0) return; this.say("CHEST BLAST!", HUE.chest, 60); sound.playSuperMove("cockatoo"); this.shout("bomb");
  },
  chestStep(dt) {
    const h = this.hero, b = this.boss2; this.chestCd = Math.max(0, this.chestCd - dt); if (!(this.chest > 0)) return; const was = this.chest; this.chest -= dt; if (this.chest > 0.85) return; if (was > 0.85) sound.playMechBeam(0.9); this.shake = Math.max(this.shake, 10); this.chestTick = (this.chestTick || 0) - dt; if (this.chestTick > 0) return; this.chestTick = 0.1;
    const S = h.joint("core"), d = (b.x - h.x) * h.face, hit = d > 0 && d < 2600 && Math.abs(b.y - h.y) < 700 && !b.dead; this.chestTo = hit ? d - 120 : 2600; for (const a of this.air) if (a.hp > 0 && Math.abs(a.y - S[1]) < 260 && (a.x - h.x) * h.face > 0) this.hitAir(a, 9); this.city.shot(S[0] + h.face * rnd(400, this.chestTo), S[1] + rnd(-60, 60), 90, h.face, {});
    if (!hit) return; if (b.beam > 0 && (h.x - b.x) * b.face > 0) { b.beam = 0; b.power = 0; b.heat = 100; this.boom((h.x + b.x) / 2, S[1], 3, HUE.chest); this.hitstop = 0.15; this.overload(b); this.say("YOU BLEW OUT HIS FURNACE!", "#ffe066", 56); } this.hurt(b, "core", 4.2, false, h.x, "chest"); b.kx += h.face * 150; this.boom(b.x - h.face * 120, S[1] + rnd(-90, 90), 0.7, HUE.chest);
  },
  drawChest(c, time) {
    if (!(this.chest > 0)) return; const h = this.hero, S = h.joint("core"), f = h.face; c.save(); c.globalCompositeOperation = "lighter"; if (this.chest > 0.85) { const r = 90 + (1.25 - this.chest) * 700, g = c.createRadialGradient(...S, 8, ...S, r); g.addColorStop(0, "rgba(255,250,215,1)"); g.addColorStop(1, "rgba(255,190,40,0)"); c.fillStyle = g; c.fillRect(S[0] - r, S[1] - r, r * 2, r * 2); }
    else { const k = Math.min(1, (0.85 - this.chest) * 9, this.chest * 7), D = this.chestTo || 2600; for (const [w, col] of [[210, "rgba(255,180,30,.4)"], [120, "rgba(255,210,60,.7)"], [52, "rgba(255,252,225,.98)"]]) { const q = w * k * (0.9 + Math.sin(time * 55) * 0.1); c.fillStyle = col; c.beginPath(); c.moveTo(S[0], S[1] - q * 0.35); c.lineTo(S[0] + f * D, S[1] - q * 0.55); c.lineTo(S[0] + f * D, S[1] + q * 0.55); c.lineTo(S[0], S[1] + q * 0.35); c.fill(); } } c.restore();
  },
  // The shield is a skin of light that hugs the robot, whatever he is doing: his own outline this frame, swollen a little, with a bright edge.
  // Faint while it is up, blazing when he holds it, white where it takes a hit, and it stutters when it is nearly gone.
  drawShield(c, m, time) {
    if (m.shield <= 0 || m.hot > 0 || m.gone || m.dead > 0) return; const me = m === this.hero, left = clamp(m.shield / m.shMax, 0, 1), hit = clamp(m.shHit / 0.3, 0, 1), S = this.skin || (this.skin = makeSkin());
    let a = Math.max(m.block ? 0.85 : 0.34, hit * 0.8); m.shGlow = lerp(m.shGlow === undefined ? a : m.shGlow, a, a > (m.shGlow || 0) ? 0.5 : 0.12); a = m.shGlow * (0.55 + 0.45 * left) * (0.93 + 0.07 * Math.sin(time * 6)); if (left < 0.3 && Math.sin(time * 47) + Math.sin(time * 31) > 0.9) a *= 0.35;
    const { w, h, k, body, hull, soft } = S, X = m.x - w / k / 2, Y = m.y - (h - 60) / k, col = me ? [96, 150, 255] : [255, 104, 44], hot = me ? [214, 230, 255] : [255, 224, 180], rgb = (q, o) => `rgba(${q},${o})`;
    // 1. his shape, in one flat color
    let g = body.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, -X * k, -Y * k); const was = [m.jets, m.power, m.flash, m.pilot]; m.jets = m.power = m.flash = 0; g.save(); m.draw(g, time, null); g.restore(); [m.jets, m.power, m.flash, m.pilot] = was;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-in"; g.fillStyle = rgb(col, 1); g.fillRect(0, 0, w, h);
    // 2. the same shape grown outwards, hollowed out so the edge is what glows
    const r = (m.block ? 40 : 30) * k * (1 + hit * 0.5); g = hull.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w, h); for (let i = 0; i < 10; i++) g.drawImage(body.c, Math.cos(i / 10 * 6.2832) * r, Math.sin(i / 10 * 6.2832) * r);
    g.globalCompositeOperation = "source-atop"; // energy running up through it
    for (let i = 0; i < 5; i++) { const y = h - ((time * 150 + i * h / 5) % h), b = h * 0.075, q = g.createLinearGradient(0, y - b, 0, y + b); q.addColorStop(0, rgb(hot, 0)); q.addColorStop(0.5, rgb(hot, 0.85)); q.addColorStop(1, rgb(hot, 0)); g.fillStyle = q; g.fillRect(0, y - b, w, b * 2); }
    if (hit > 0) { g.fillStyle = `rgba(255,255,255,${hit * 0.45})`; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = "destination-out"; g.globalAlpha = m.block ? 0.9 : 0.94; g.drawImage(body.c, 0, 0); g.globalAlpha = 1;
    // 3. a small copy, stretched back up, is the halo
    g = soft.g; g.globalCompositeOperation = "copy"; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(hull.c, 0, 0, soft.c.width, soft.c.height); g.globalCompositeOperation = "source-over";
    c.save(); c.globalCompositeOperation = "lighter"; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; const W2 = w / k, H2 = h / k;
    for (const [grow, o] of [[1.06, 0.34], [1.02, 0.4]]) { c.globalAlpha = Math.min(1, o * a); c.drawImage(soft.c, X - W2 * (grow - 1) / 2, Y - H2 * (grow - 1) * 0.62, W2 * grow, H2 * grow); }
    c.globalAlpha = Math.min(1, a); c.drawImage(hull.c, X, Y, W2, H2); c.restore();
  },
  drawWear(c, m, time) { // fire coming out of the cracks, and red hot when he has overloaded
    const J = m.J; if (!J || !J.core) return; const k = m.wear || 0; c.save(); c.globalCompositeOperation = "lighter"; const fire = (p, s) => { const [x, y] = m.at(p); for (const [w, h, col] of [[60, 190, "rgba(255,70,10,.5)"], [38, 130, "rgba(255,160,40,.65)"], [18, 70, "rgba(255,240,190,.8)"]]) { const q = h * s * (0.8 + Math.random() * 0.4), z = w * s; c.fillStyle = col; c.beginPath(); c.moveTo(x - z / 2, y); c.quadraticCurveTo(x - z * 0.5, y - q * 0.5, x + Math.sin(time * 14 + x) * 14, y - q); c.quadraticCurveTo(x + z * 0.5, y - q * 0.5, x + z / 2, y); c.fill(); } };
    if (k > 1) fire([J.neck[0] - 70, J.neck[1] + 110], 1); if (k > 2) { fire([J.waist[0] + 60, J.waist[1] - 20], 1.2); fire([J.near[0], J.near[1] + 10], 0.9); }
    if (m.hot > 0 || m.heat > 72) { const S = m.at([J.core[0], J.core[1] - 60]), a = m.hot > 0 ? 0.4 + 0.25 * Math.sin(time * 9) : (m.heat - 72) / 28 * 0.35, g = c.createRadialGradient(...S, 20, ...S, 480); g.addColorStop(0, `rgba(255,120,40,${a})`); g.addColorStop(1, "rgba(255,40,0,0)"); c.fillStyle = g; c.fillRect(S[0] - 480, S[1] - 480, 960, 960); if (m.hot > 0) { c.strokeStyle = "#cfeaff"; c.lineWidth = 6; for (let i = 0; i < 3; i++) { let x = S[0] + rnd(-260, 260), y = S[1] + rnd(-300, 400); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo((x += rnd(-70, 70)), (y += rnd(-70, 70))); c.stroke(); } } } c.restore();
  },
  drawHeat(c, time) {
    for (const [m, x, al] of [[this.hero, 42, "left"], [this.boss2, 1238, "right"]]) { const r = al === "right", w = 210, k = clamp(m.heat / 100, 0, 1), hot = m.hot > 0, on = Math.floor(time * 7) % 2, x0 = r ? x - w : x; c.fillStyle = "rgba(10,8,12,.8)"; c.beginPath(); c.roundRect(x0 - 3, 165, w + 6, 16, 5); c.fill(); c.fillStyle = hot ? (on ? "#fff" : "#ff4a2a") : k > 0.72 ? (on ? "#ff4a2a" : "#ffb03a") : "#ffb03a"; c.fillRect(r ? x0 + w * (1 - k) : x0, 168, w * k, 10); c.font = "900 11px Inter, sans-serif"; c.textAlign = al; c.fillStyle = hot ? "#ffe066" : "#ffd9b0"; c.fillText(hot ? (m === this.hero ? "OVERLOADED! RESTARTING" : "OVERLOADED! HIT HIM NOW!") : k > 0.72 ? "HEAT! EASE OFF" : "HEAT", r ? x0 - 10 : x0 + w + 10, 177); }
  },
  zap(x, y) { this.waves.push({ x, t: 0, r: 1, zap: y }); sound.playDash(); if (this.env.fx.burstSparks) this.env.fx.burstSparks(...this.toScreen(x, y), 16, "#7eefff"); },
  moveTub(dt, inputs) { for (const q of this.ships) this.moveShip(q, dt, inputs); },
  moveShip(q, dt, inputs) {
    const h = this.hero, b = this.boss2, betto = q.who === "betto", seat = betto ? this.crew.plane : undefined, inp = seat !== undefined ? inputs[seat] || {} : null, half = W / 2 / this.cam.z, off = half + 420, low = h.hot > 0 ? 0 : 1; q.cd -= dt; q.t += dt; let tx, ty, tz = q.z, sp = 1900;
    if (this.over || this.cine) { q.x = lerp(q.x, h.x - (betto ? 900 : 1500), dt); q.y = lerp(q.y, (betto ? -1650 : -1950) + Math.sin(q.t * 2) * 60, dt * 2); q.z = lerp(q.z, betto ? 0.3 : -0.2, dt); q.a = 0; q.face = 1; q.job = "fight"; q.show = 1; return; }
    if (q.job === "fight" && !inp) { // around and around the Megacat
      const w = q.t * (betto ? 0.75 : 0.6) + (betto ? 0 : 2.6), mid = (h.x + b.x * 2) / 3; tx = mid + Math.cos(w) * 1500; tz = Math.sin(w); ty = -1250 - 420 * (0.5 - tz * 0.4) + Math.sin(q.t * 1.3) * 160;
      if ((q.want && low < 0.95) || low < 0.34) { q.want = false; q.wait = 0; if (betto) { q.job = "warp"; q.wait = 0.45; this.shout("fetch"); } else { q.job = "out"; q.side = q.x < this.cam.x ? -1 : 1; } }
    }
    if (inp) { tx = q.x + ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 1200; ty = q.y + ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) * 900; tz = 0.15; sp = 2200; if (q.job === "fight" && (inp.dive && !q.held) && low < 0.95) { q.job = "warp"; q.wait = 0.25; } q.held = inp.dive; }
    if (q.job === "warp") { tx = q.x; ty = q.y; q.wait -= dt; q.warp = 1; if (q.wait <= 0) { this.zap(q.x, q.y); q.show = 0; q.job = "gone"; q.wait = 1.5; } }
    if (q.job === "gone") { tx = q.x; ty = q.y; q.wait -= dt; if (q.wait <= 0) { const p = this.spot(q.r); q.x = p[0]; q.y = p[1]; q.z = 0.25; q.vx = q.vy = 0; q.show = 1; q.load = [q.r]; q.job = "load"; q.wait = 0.8; q.face = h.face; this.zap(q.x, q.y); } }
    if (q.job === "out") { tx = this.cam.x + q.side * (off + 300); ty = -1500; tz = 0.4; sp = 3000; if (Math.abs(q.x - this.cam.x) > off) { q.job = "pick"; q.wait = 0.7; } }
    if (q.job === "pick") { tx = this.cam.x + q.side * (off + 200); ty = -1500; q.wait -= dt; if (q.wait <= 0) { q.job = "back"; q.load = [q.r]; } }
    if (q.job === "back") { const p = this.spot(q.r); tx = p[0]; ty = p[1]; tz = 0.25; sp = 3000; if (Math.hypot(tx - q.x, ty - q.y) < 170) { q.job = "load"; q.wait = 0.6; } }
    if (q.job === "load") { const p = this.spot(q.r); tx = p[0]; ty = p[1]; tz = 0.25; sp = 3400; q.wait -= dt; if (q.wait <= 0) { this.filled(q.r); q.load = []; q.job = "fight"; q.t = betto ? 1.2 : 4; } }
    q.vx = lerp(q.vx, clamp((tx - q.x) * 3.6, -sp, sp), Math.min(1, dt * 5)); q.vy = lerp(q.vy, clamp((ty - q.y) * 3.6, -1900, 1900), Math.min(1, dt * 5)); q.x = clamp(q.x + q.vx * dt, this.cam.x - off - 420, this.cam.x + off + 420); q.y = clamp(q.y + q.vy * dt, -2500, -380); q.z = lerp(q.z, tz, Math.min(1, dt * (q.job === "fight" ? 3 : 5)));
    const foe = this.air.find((a) => a.hp > 0); if (q.job === "load") q.face = h.face; else if (q.job !== "fight" ? Math.abs(q.vx) > 200 : true) q.face = q.job === "fight" ? Math.sign((foe ? foe.x : b.x) - q.x) || 1 : Math.sign(q.vx); q.a = lerp(q.a, clamp(q.vx * q.face * 0.00012, -0.25, 0.3) + clamp(q.vy * 0.0002, -0.2, 0.2), Math.min(1, dt * 6));
    if (this.intro <= 0 && q.show && q.cd <= 0 && (inp ? inp.shoot || inp.rt || inp.lt || inp.punch : q.job === "fight")) {
      let t = null, d0 = 2100; for (const a of this.air) if (a.hp > 0 && (a.x - q.x) * q.face > 0) { const d = Math.hypot(a.x - q.x, a.y - q.y); if (d < d0) { d0 = d; t = [a.x, a.y]; } } if (!t && (b.x - q.x) * q.face > 0) t = b.joint(!b.lost.sf ? "sf" : !b.lost.sn ? "sn" : "core");
      if (t) { q.cd = inp ? 0.12 : betto ? 0.8 : 0.95; const a = Math.atan2(t[1] - q.y, t[0] - q.x), P = this.shipAt(q); this.shots.push({ x: P[0] + q.face * 150 * P[2], y: P[1] + 14, vx: Math.cos(a) * 4200, vy: Math.sin(a) * 4200, dmg: inp ? 1.1 : 0.7, kind: "tracer", good: true, t: 0 }); }
    }
  },
  shipAt(q) { return [this.cam.x + (q.x - this.cam.x) * (1 + q.z * 0.3), q.y + q.z * 170, 0.62 * (1 + q.z * 0.5)]; }, // nearer = bigger, lower and faster across the picture
  drawShips(c, time, layer) { for (const q of this.ships) { const l = q.z < -0.3 ? 0 : q.z > 0.45 ? 2 : 1; if (l === layer && q.show) this.drawShip(c, q, time); } },
  drawShip(c, q, time) {
    const { P, pic } = this.K, betto = q.who === "betto", im = pic(betto ? "tub" : "jeep"), p = betto ? P.tub : P.jeep; if (!im) return; const [x, y, k] = this.shipAt(q), talk = this.talk && this.talk.who === q.who ? talkOpen(time) : 0; c.save(); c.translate(x, y + Math.sin(time * 4 + (betto ? 0 : 2)) * 9); c.scale(q.face * k * (q.warp && q.job === "warp" ? 0.6 + Math.random() * 0.5 : 1), k); c.rotate(q.a); c.translate(-p.a[0], -p.a[1]);
    for (const f of [p.fan, p.fan2]) if (f) this.boss2.jet.call(this.boss2, c, f[0], f[1] + 34, time, 0.55); if (betto) c.drawImage(im, 0, 0, p.w, p.h);
    c.save(); c.beginPath(); c.rect(-200, -400, 1000, 400 + p.seat[1] + (betto ? 8 : 62)); c.clip(); drawClose(c, q.who, betto ? "20" : "02", p.seat[0] + (betto ? 0 : 6), p.seat[1] + (betto ? 14 : 66), betto ? 178 : 205, 1, talk); c.restore(); if (!betto) c.drawImage(im, 0, 0, p.w, p.h);
    if (q.load.length) { c.fillStyle = "#6b4a26"; c.beginPath(); c.roundRect(p.claw[0] - 60, p.claw[1] - 6, 150, 92, 8); c.fill(); c.strokeStyle = betto ? "#ff8a5c" : "#ff8fc8"; c.lineWidth = 8; c.stroke(); c.fillStyle = "#d9b04a"; for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(p.claw[0] - 48 + i * 27, p.claw[1] - 38, 19, 46, [10, 10, 0, 0]); c.fill(); } } c.restore();
  },
  drawZaps(c) { for (const w of this.waves) if (w.zap !== undefined) { const k = w.t / 0.6; c.save(); c.globalCompositeOperation = "lighter"; const r = 60 + 330 * ease(k), g = c.createRadialGradient(w.x, w.zap, 4, w.x, w.zap, r); g.addColorStop(0, `rgba(220,255,255,${1 - k})`); g.addColorStop(0.5, `rgba(80,210,255,${0.6 * (1 - k)})`); g.addColorStop(1, "rgba(60,120,255,0)"); c.fillStyle = g; c.fillRect(w.x - r, w.zap - r, r * 2, r * 2); c.strokeStyle = `rgba(190,250,255,${1 - k})`; c.lineWidth = 12 * (1 - k); c.beginPath(); c.ellipse(w.x, w.zap, r * 0.9, r * 0.36, 0, 0, 7); c.stroke(); c.restore(); } },

  // The people inside: round windows in the head and on both arms. Drawn in the space of the painted piece.
  drawPilot(c, n, time) {
    const W3 = { h_head: ["cockatoo", "20", 128, 180, 47, 1], h_gun: ["petra", "18", 112, 64, 47, 1], h_fist: ["socrates", "10", 104, 76, 47, 1], v_head: ["caliban", "01", 204, 106, 42, -1] }[n]; if (!W3) return; const [who, pose, x, y, r, f] = W3, talk = this.talk && this.talk.who === who ? talkOpen(time) : 0, col = who === "caliban" ? "255,80,40" : "110,235,255";
    c.save(); c.translate(x, y); c.fillStyle = "#17110f"; c.beginPath(); c.arc(0, 0, r + 9, 0, 7); c.fill(); c.strokeStyle = who === "caliban" ? "#b0402a" : "#c9973f"; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, r + 5, 0, 7); c.stroke(); c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, `rgba(${col},.55)`); g.addColorStop(1, "#1c2a33"); c.fillStyle = "#22303a"; c.fillRect(-r, -r, r * 2, r * 2); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
    if (who === "caliban") { if (!this.catPic) { this.catPic = new Image(); this.catPic.src = "assets/story/close_caliban_01.webp?v=572"; } const i = this.catPic; if (ok(i)) { const w = i.naturalWidth, s = w * 0.56; c.save(); c.scale(-1, 1); c.drawImage(i, w * 0.6 - s / 2, i.naturalHeight * 0.5 - s / 2, s, s, -r, -r, r * 2, r * 2); c.restore(); } } else drawFace(c, who, pose, 0, 4, r * 2.15, f, talk);
    c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.5, r * 0.5, r * 0.2, -0.6, 0, 7); c.fill(); c.restore(); c.restore();
  },

  // ---------------------------------------------------------------- ARMS AWAY: both arms fly off with Petra and Socrates inside and get behind him. He has to turn around, and then his back is open.
  armsAway() {
    const h = this.hero; if (this.podCd > 0 || this.pods.far || this.pods.near) { if (this.podCd > 0) this.say(`ARMS READY IN ${Math.ceil(this.podCd)}`, "#ffb35c", 34, 190); return false; } h.move = null; h.power = 1.6; this.say("ARMS AWAY!", "#ffb35c", 74); sound.playSuperMove("petra"); this.shake = 26;
    for (const k of ["far", "near"]) { const a = h.J.arms[k], p = h.at(a.E); h.lost[k === "far" ? "sf" : "sn"] = true; this.pods[k] = { k, x: p[0], y: p[1], vx: h.face * 900, vy: -1900, t: 0, aim: h.face > 0 ? 0 : Math.PI, face: h.face, seed: k === "far" ? 0 : 2.4 }; this.boom(p[0], p[1], 0.7); } this.talk = null; this.shout((this.awayN = (this.awayN || 0) + 1) % 2 ? "away" : "offP", true); return true;
  },
  moveArms(dt) {
    const h = this.hero, b = this.boss2; this.podCd = Math.max(0, this.podCd - dt); h.power = Math.max(0, (h.power || 0) - dt * 1.5);
    for (const k of ["far", "near"]) { const q = this.pods[k]; if (!q) continue; q.t += dt; let tx, ty; if (q.t < AWAY) { const s = Math.sign(b.x - h.x) || 1; tx = b.x + s * (900 + Math.sin(q.t * 1.7 + q.seed) * 230); ty = (k === "far" ? -620 : -1150) + Math.sin(q.t * 2.3 + q.seed) * 200; } else { const p = h.at(h.J[k]); tx = p[0]; ty = p[1]; if (Math.hypot(tx - q.x, ty - q.y) < 190) { h.lost[k === "far" ? "sf" : "sn"] = false; delete h.lost[k === "far" ? "sf" : "sn"]; this.pods[k] = null; this.podCd = 9; h.power = 0; this.shake = Math.max(this.shake, 14); this.boom(q.x, q.y, 0.6); sound.playMechHit(0.8); this.word(q.x, q.y - 150, "ARM BACK ON!", "#8ff0a4"); this.shout(k === "far" ? "backS" : "backP"); continue; } }
      const v = q.t < AWAY ? 1500 : 3000; q.vx = lerp(q.vx, clamp((tx - q.x) * 3.4, -v, v), Math.min(1, dt * 4)); q.vy = lerp(q.vy, clamp((ty - q.y) * 3.4, -v, v), Math.min(1, dt * 4)); q.x += q.vx * dt; q.y = Math.min(-260, q.y + q.vy * dt); const r = k === "far" ? "fist" : "gun"; if (q.t > 0.8 && q.t < AWAY && this.cd[r] <= 0) this.autoPod(q, r); { const f = Math.sign(b.x - q.x) || 1; q.face = f; const to = Math.atan2(-800 - q.y, b.x - q.x); q.aim = to; } }
  },
  autoPod(q, r) { // they pick their own targets out there
    const b = this.boss2, t = b.joint("core"), A = Math.atan2(t[1] - q.y, t[0] - q.x), v = r === "gun" ? 5200 : 3500; this.cd[r] = r === "gun" ? 0.16 : 0.95; const e = [q.x + Math.cos(A) * 240, q.y + Math.sin(A) * 240]; q.aim = A; q.face = Math.cos(A) >= 0 ? 1 : -1; this.shots.push({ x: e[0], y: e[1], vx: Math.cos(A) * v, vy: Math.sin(A) * v, dmg: r === "gun" ? 1.8 : 9, kind: r === "gun" ? "shell" : "rocket", good: true, t: 0 }); this.booms.push({ x: e[0], y: e[1], s: 0.4, t: 0.2, a: 0 }); r === "gun" ? sound.playMechGun() : sound.playExplosion(false);
  },
  drawPods(c, time) {
    const { P } = this.K, h = this.hero; for (const k of ["far", "near"]) { const q = this.pods[k]; if (!q) continue; const n = h.s[k], p = P[n], A = q.face > 0 ? q.aim : Math.PI - q.aim; c.save(); c.translate(q.x, q.y); c.scale(q.face, 1); c.rotate(clamp(Math.atan2(Math.sin(A), Math.cos(A)), -1.2, 1.2)); c.save(); c.translate(-150, 0); c.rotate(Math.PI / 2); h.jet(c, 0, 30, time, 1.7); c.restore(); const u = P.h_arm; c.save(); c.rotate(-Math.PI / 2); h.piece(c, "h_arm", [0, -40], 0, "b"); c.restore(); h.piece(c, n, [-40, -10], -Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0])); void u; c.restore(); }
  },

  // ---------------------------------------------------------------- what is loaded, along the bottom
  drawAmmo(c, time) {
    const kind = this.env.input ? this.env.input() : "keyboard", touch = kind === "touch", K = { xbox: ["LT", "X+Y", "RB", "LB", "RT"], playstation: ["L2", "□+△", "R1", "L1", "R2"], touch: ["BOMB", "", "TAP", "DOWN", "FIRE"] }[kind] || ["G", "X+R", "E", "Q", "F"], cx = W / 2 + 34, y = 622, step = touch ? 106 : 142, w = touch ? 100 : 134, h = this.hero, off = h.hot > 0; c.textAlign = "center";
    [["fist", "SOCRATES", 1], ["chest", "CHEST", 1 - this.chestCd / 7], ["ray", "EYES", this.ray], ["shield", "SHIELD", h.shield / h.shMax], ["gun", "PETRA", 1]].forEach(([r, n, k], i) => {
      const x = cx + (i - 2) * step, col = HUE[r], live = !off && (r === "shield" ? h.block : r === "chest" ? this.chest > 0 : r === "ray" ? this.rayOn : this.cd[r] > 0); c.globalAlpha = off ? 0.45 : 1; c.fillStyle = "rgba(8,10,16,.82)"; c.beginPath(); c.roundRect(x - w / 2, y - 24, w, 42, 8); c.fill(); c.strokeStyle = col; c.lineWidth = live ? 5 : 2; c.stroke(); if (live) { c.globalAlpha = 0.28; c.fillStyle = col; c.fill(); c.globalAlpha = 1; } c.font = `900 ${touch ? 10 : 12}px Inter, sans-serif`; c.fillStyle = col; c.fillText(`${K[i]} ${n}`.trim(), x, y - 7); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x - w / 2 + 10, y + 2, w - 20, 8); c.fillStyle = k >= 1 ? col : "rgba(255,255,255,.65)"; c.fillRect(x - w / 2 + 10, y + 2, (w - 20) * clamp(k, 0, 1), 8); }); c.globalAlpha = 1; void time;
  }
};
