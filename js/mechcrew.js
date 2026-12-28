// The crew of the Feathernator (js/mech.js): the opening, who shoots what, ammunition, Betto and his flying bathtub, Blackpaw's beacon, arms that fly off, and what everybody shouts.
// These are methods of the Showdown, kept in their own file. this.K holds the painted pieces and numbers of mech.js.
import { sound } from "./audio.js?v=547";
import { ART, BIKE, ok } from "./skyrun.js?v=547";
import { LINES } from "./mechlines.js?v=547";
import { drawClose, loadClose } from "./poses.js?v=547";
import { talkOpen } from "./beaks.js?v=547";

const W = 1280, H = 720, RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), rnd = (a, b) => a + Math.random() * (b - a);
export const FULL = { gun: 44, fist: 6, head: 1 }; // how much fits in Petra's cannon, Socrates's fist and the turret on the head
const GAP = { gun: 0.12, fist: 0.5, head: 0.9 }, ARM = 105, AWAY = 13; // seconds between shots, what an arm can take before it comes off, how long it flies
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
    const q = this.talk; if (!q) return; const k = Math.min(1, q.t / 0.16, (q.life - q.t) / 0.16), [n, col] = NAME[q.who], touch = this.env.input && this.env.input() === "touch", x = 22 - (1 - k) * 470, y = this.cine || !touch ? 556 : 176; c.save(); c.globalAlpha = clamp(k * 1.4, 0, 1);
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
    const c = this.cine; if (!c || c.t > 1.1) return; if (!this.room) { this.room = new Image(); this.room.src = "assets/story/mech_gunroom.webp?v=547"; } if (!ok(this.room)) return; const k = ease(c.t / 1.1), p = this.toScreen(...this.hero.at(this.hero.J.arms ? this.hero.J.arms.near.E : [0, -700])), w = lerp(1500, 120, k), h = w * 9 / 16; ctx.save(); ctx.globalAlpha = 1 - ease((k - 0.45) / 0.55); ctx.drawImage(this.room, lerp(W / 2, p[0], k) - w / 2, lerp(H / 2, p[1], k) - h / 2, w, h); ctx.restore();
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
    const h = this.hero, one = inputs[0] || {}, by = (r) => (this.crew[r] !== undefined ? inputs[this.crew[r]] || {} : null); for (const k in this.cd) this.cd[k] -= dt; h.aim = h.aimFar = null; this.tapL = Math.max(0, this.tapL - dt); this.tapH = Math.max(0, this.tapH - dt); this.moveArms(dt);
    const any = (q) => q.shoot || q.lt || q.rt, pg = by("gun"), pf = by("fist"), g = pg || one, f = pf || one, want = { gun: pg ? any(pg) : one.rt || (one.shoot && !one.rb), fist: pf ? any(pf) : one.lt || this.tapL > 0 || this.held.l, head: one.rb || this.tapH > 0 || this.held.h };
    if (pf && pf.punch && !h.move && !h.lost.sf) this.start(h, "jab"); if (pg && pg.punch && !h.move && !h.lost.sn) this.start(h, "cross"); this.shooting = want.gun || want.fist;
    for (const [r, k, inp, spd, kind, dmg] of [["gun", "near", g, 5200, "shell", 2.1], ["fist", "far", f, 3500, "rocket", 10]]) {
      if (!want[r]) { this.dry[r] = false; continue; } const pod = this.pods[k], from = pod ? [pod.x, pod.y] : h.at(h.J[k]), t = this.aimAt(inp, from, Boolean(pod)); if (!pod && h.stun > 0) continue;
      let A = pod ? Math.atan2(t[1] - from[1], t[0] - from[0]) : clamp(Math.atan2(t[1] - from[1], (t[0] - from[0]) * h.face), -1.35, 0.95); if (pod) { pod.face = Math.cos(A) >= 0 ? 1 : -1; pod.aim = A; } else if (k === "near") h.aim = { near: A / RAD }; else h.aimFar = A / RAD;
      if (this.cd[r] > 0) continue; if (this.ammo[r] <= 0) { if (!this.dry[r]) { this.dry[r] = true; sound.playUiSelect(); this.word(from[0], from[1] - 160, "EMPTY!", "#ff9f7a"); this.shout(r === "gun" ? "dryP" : "dryS"); this.tub.want = true; } continue; }
      const M = h.move; if (!pod && M && (M.arm === k || M.arm === "both")) continue; this.cd[r] = GAP[r]; this.ammo[r]--; if (r === "fist") this.tapL = 0;
      if (pod) { const e = [pod.x + Math.cos(A) * 240, pod.y + Math.sin(A) * 240]; this.shots.push({ x: e[0], y: e[1], vx: Math.cos(A) * spd, vy: Math.sin(A) * spd, dmg, kind, good: true, t: 0 }); this.booms.push({ x: e[0], y: e[1], s: 0.4, t: 0.2, a: 0 }); kind === "rocket" ? sound.playExplosion(false) : sound.playMechGun(); }
      else { if (k === "near") h.arm.near[1] = A / RAD; else { h.arm.far = [30, A / RAD]; } this.fire(h, k, dmg, spd, kind); }
    }
    if (want.head && this.cd.head <= 0) {
      this.tapH = 0; if (this.ammo.head > 0) { const S = h.at([h.J.neck[0] + 120, h.J.neck[1] - 330]), t = this.aimAt(one.stick || one.aim ? one : null, S, false), v = 2700, a = Math.atan2(t[1] - S[1], t[0] - S[0]); this.cd.head = GAP.head; this.ammo.head = 0; h.hat = 1; this.shots.push({ x: S[0], y: S[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: 44, kind: "mega", good: true, t: 0 }); this.boom(S[0], S[1], 0.8); this.shake = Math.max(this.shake, 22); h.kx -= h.face * 420; sound.playExplosion(true); this.shout("bomb"); this.env.hooks.rumble(0.8, 0.8, 200); }
      else { this.cd.head = 0.5; sound.playUiSelect(); this.word(h.x, -1420, "NO BOMB IN THE HAT!", "#ff9f7a"); this.shout("dryC"); this.tub.want = true; }
    }
    h.hat = Math.max(0, (h.hat || 0) - dt * 3);
  },
  aimAt(inp, from, free) { // right stick or mouse if somebody uses it. Otherwise the closest trouble in front of the gun.
    const h = this.hero, b = this.boss2; if (inp && inp.stick) return [from[0] + inp.stick.x * 3000, from[1] + inp.stick.y * 3000]; if (inp && inp.aim) return this.toWorld(inp.aim.x, inp.aim.y); const front = (x) => free || (x - h.x) * h.face > 0; let best = null, d0 = 2300;
    for (const a of this.air) if (a.hp > 0 && front(a.x)) { const d = Math.hypot(a.x - from[0], a.y - from[1]) * (a.k === "blimp" ? 1.3 : 1); if (d < d0) { d0 = d; best = [a.x, a.y]; } } const bd = Math.abs(b.x - from[0]); if (front(b.x) && !b.dead && (!best || bd < d0 + 500)) { const { JOINTS } = this.K; let k = "core", s = 9; if (this.lamp > 1.4) for (const q of ["sf", "sn", "kf", "kn"]) if (!b.lost[q] && b.j[q] / JOINTS[q][1] < s) { s = b.j[q] / JOINTS[q][1]; k = q; } best = b.joint(k); }
    return best || [from[0] + h.face * 2000, from[1] - 60];
  },
  dropBomb() { if (this.cine) { this.cine.skip = true; return true; } if (this.over) return false; this.tapL = 0.4; return true; }, // the bomb button is Socrates's trigger
  hooksOn() { // keyboard, mouse and fingers: hold G or the right mouse button for Socrates, E for the bomb on the head
    if (this.wired) return; this.wired = true; const live = () => this.env.state.sky === this && this.env.state.mode === "playing", set = (k, v) => { this.held[k] = v && live(); };
    addEventListener("keydown", (e) => { if (e.code === "KeyG") set("l", true); if (e.code === "KeyE" && live()) set("h", true); }); addEventListener("keyup", (e) => { if (e.code === "KeyG") this.held.l = false; if (e.code === "KeyE") this.held.h = false; }); addEventListener("mousedown", (e) => { if (e.button === 2) set("l", true); if (e.button === 1) set("h", true); }); addEventListener("mouseup", (e) => { if (e.button === 2) this.held.l = false; if (e.button === 1) this.held.h = false; });
    addEventListener("pointerdown", (e) => { if (!live() || e.pointerType === "mouse" || !e.target || e.target.tagName !== "CANVAS") return; const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (Math.abs(x - W / 2 - 34) < 90 && y > 560) this.tapH = 0.4; });
  },

  // ---------------------------------------------------------------- Betto in his flying bathtub. He brings the ammunition, and he has to go and get it.
  tubStart() { this.tub = { x: -1900, y: -1750, vx: 900, vy: 0, a: 0, face: 1, cd: 0, job: "fight", t: 0, load: [], want: false, side: -1 }; this.ammo = { ...FULL }; this.dry = {}; this.nextBomb = 0; this.trips = 0; },
  needs() { const n = []; for (const r of ["fist", "gun"]) if (this.ammo[r] / FULL[r] < 0.7) n.push(r); if (!this.ammo.head && this.nextBomb <= 0) n.push("head"); return n; },
  spot(r) { const h = this.hero, J = h.J, k = r === "gun" ? "near" : "far"; if (r === "head") return h.at([J.neck[0] + 60, J.neck[1] - 480]); const pod = this.pods[k]; if (pod) return [pod.x, pod.y - 230]; const a = J.arms[k]; const p = h.at([(a.E[0] + a.H[0]) / 2, (a.E[1] + a.H[1]) / 2]); return [p[0] + (r === "gun" ? -h.face * 80 : h.face * 60), p[1] - 290]; },
  filled(r) { this.ammo[r] = FULL[r]; this.dry[r] = false; const p = this.spot(r); this.word(p[0], p[1] - 100, r === "head" ? "BOMB LOADED!" : "RELOADED!", "#8ff0a4"); sound.playPowerup(); sound.playMechHit(0.3); this.env.fx.burstSparks && this.env.fx.burstSparks(...this.toScreen(p[0], p[1] + 200), 12, "#ffd166"); this.shout(r === "head" ? "loadC" : r === "gun" ? "loadP" : "loadS"); if (r === "head") this.nextBomb = 7; },
  moveTub(dt, inputs) {
    const q = this.tub, h = this.hero, b = this.boss2, who = this.crew.plane, inp = who !== undefined ? inputs[who] || {} : null, half = W / 2 / this.cam.z, off = half + 420; q.cd -= dt; q.t += dt; this.nextBomb = Math.max(0, this.nextBomb - dt); let tx, ty, sp = 1700; if (this.over || this.cine) { q.x = lerp(q.x, h.x - 900, dt); q.y = lerp(q.y, -1700 + Math.sin(q.t * 2) * 60, dt * 2); q.a = 0; return; }
    if (inp) { // somebody flies him: leave the picture on either side to pick things up, then hover over an arm or the head
      tx = q.x + ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 1200; ty = q.y + ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) * 900; sp = 2100; q.vx = lerp(q.vx, clamp((tx - q.x) * 2.2, -sp, sp), Math.min(1, dt * 5)); q.vy = lerp(q.vy, clamp((ty - q.y) * 2.2, -1500, 1500), Math.min(1, dt * 5));
      if (Math.abs(q.x - this.cam.x) > half + 180 && !q.load.length) { const n = this.needs(); if (n.length) { q.fetch = (q.fetch || 0) + dt; if (q.fetch > (n.includes("head") ? 1.3 : 0.6)) { q.load = n; q.fetch = 0; sound.playPowerup(); this.shout(n.includes("head") ? "heavy" : "fetch"); this.say("LOADED UP! FLY BACK!", "#7eefff", 34, 190); } } }
      const near = q.load.find((r) => { const p = this.spot(r); return Math.hypot(p[0] - q.x, p[1] - q.y) < 330; }); if (near) { q.dock = (q.dock || 0) + dt; if (q.dock > 0.45) { q.dock = 0; q.load = q.load.filter((r) => r !== near); this.filled(near); } } else q.dock = 0; if (Math.abs(q.vx) > 260) q.face = Math.sign(q.vx);
    } else {
      if (q.job === "fight") { const n = this.needs(), low = n.some((r) => r === "head" || this.ammo[r] / FULL[r] < 0.34); tx = h.x - h.face * 200 + Math.sin(q.t * 0.7) * 1000; ty = -1720 + Math.sin(q.t * 1.3) * 170; if ((q.want || low) && n.length) { q.job = "out"; q.want = false; q.side = q.x < this.cam.x ? -1 : 1; this.shout("fetch"); } }
      if (q.job === "out") { tx = this.cam.x + q.side * (off + 300); ty = -1650; sp = 2900; if (Math.abs(q.x - this.cam.x) > off) { q.job = "pick"; const n = this.needs(); q.load = n.length ? n : ["gun"]; q.wait = q.load.includes("head") ? 1.8 : 0.8; } }
      if (q.job === "pick") { tx = this.cam.x + q.side * (off + 200); ty = -1650; q.wait -= dt; if (q.wait <= 0) { q.job = "back"; if (q.load.includes("head")) this.shout("heavy"); } }
      if (q.job === "back") { const p = this.spot(q.load[0]); tx = p[0]; ty = p[1]; sp = q.load.includes("head") ? 2100 : 2700; if (Math.hypot(tx - q.x, ty - q.y) < 150) { q.job = "load"; q.wait = 0.55; } }
      if (q.job === "load") { const p = this.spot(q.load[0]); tx = p[0]; ty = p[1]; sp = 3200; q.wait -= dt; if (q.wait <= 0) { this.filled(q.load.shift()); q.job = q.load.length ? "back" : "fight"; } }
      q.vx = lerp(q.vx, clamp((tx - q.x) * 4, -sp, sp), Math.min(1, dt * 5)); q.vy = lerp(q.vy, clamp((ty - q.y) * 4, -1900, 1900), Math.min(1, dt * 5)); if (q.job === "out" || q.job === "back") { if (Math.abs(q.vx) > 200) q.face = Math.sign(q.vx); } else q.face = Math.sign((this.air[0] ? this.air[0].x : b.x) - q.x) || 1;
    }
    q.x = clamp(q.x + q.vx * dt, this.cam.x - off - 420, this.cam.x + off + 420); q.y = clamp(q.y + q.vy * dt, -2500, -380); q.a = lerp(q.a, clamp(q.vx * q.face * 0.00012, -0.25, 0.3) + clamp(q.vy * 0.0002, -0.2, 0.2), Math.min(1, dt * 6));
    if (this.intro <= 0 && q.cd <= 0 && (inp ? inp.shoot || inp.rt || inp.lt || inp.punch : q.job === "fight")) { // a little nose gun: it tickles, but he means well
      let t = null, d0 = 2000; for (const a of this.air) if (a.hp > 0 && (a.x - q.x) * q.face > 0) { const d = Math.hypot(a.x - q.x, a.y - q.y); if (d < d0) { d0 = d; t = [a.x, a.y]; } } if (!t && (b.x - q.x) * q.face > 0) t = b.joint(!b.lost.sf ? "sf" : !b.lost.sn ? "sn" : "core"); if (t) { q.cd = inp ? 0.12 : 0.34; const a = Math.atan2(t[1] - q.y, t[0] - q.x); this.shots.push({ x: q.x + q.face * 200, y: q.y + 14, vx: Math.cos(a) * 4200, vy: Math.sin(a) * 4200, dmg: inp ? 1 : 0.6, kind: "tracer", good: true, t: 0 }); }
    }
  },
  drawTub(c, time) {
    const { P, pic } = this.K, q = this.tub, im = pic("tub"), p = P.tub; if (!im) return; c.save(); c.translate(q.x, q.y + Math.sin(time * 4) * 9); c.scale(q.face * 0.7, 0.7); c.rotate(q.a); c.translate(-p.a[0], -p.a[1]); this.boss2.jet.call(this.boss2, c, p.fan[0] - 14, p.fan[1] + 34, time, 0.55); c.drawImage(im, 0, 0, p.w, p.h);
    const art = ART.ride_betto; if (ok(art)) { const s = 0.62, cut = 206, sx = (Math.floor(time * 12) % 6) * BIKE.cw; c.save(); c.translate(p.seat[0] - 262 * s, p.seat[1] - cut * s); c.scale(s, s); c.beginPath(); c.rect(-9, -99, 420, cut + 99); c.clip(); c.drawImage(art, sx, 0, BIKE.cw, BIKE.ch, 0, 0, BIKE.cw, BIKE.ch); c.restore(); }
    if (q.load.length && q.job !== "pick" && q.job !== "out") { if (q.load.includes("head")) this.bombPic(c, p.claw[0] + 20, p.claw[1] + 40, 74, time); else { c.fillStyle = "#6b4a26"; c.beginPath(); c.roundRect(p.claw[0] - 60, p.claw[1] - 6, 150, 92, 8); c.fill(); c.strokeStyle = "#c9973f"; c.lineWidth = 8; c.stroke(); c.fillStyle = "#d9b04a"; for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(p.claw[0] - 48 + i * 27, p.claw[1] - 38, 19, 46, [10, 10, 0, 0]); c.fill(); } } } c.restore();
  },
  bombPic(c, x, y, r, time) { c.save(); c.translate(x, y); const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, "#8d8790"); g.addColorStop(0.35, "#3a343c"); g.addColorStop(1, "#141017"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = "#ffb52e"; c.lineWidth = r * 0.16; c.beginPath(); c.ellipse(0, 0, r * 0.97, r * 0.24, 0.35, 0.3, 2.9); c.stroke(); c.fillStyle = "#6a5a4a"; c.fillRect(-r * 0.2, -r * 1.2, r * 0.4, r * 0.3); const k = 0.6 + 0.4 * Math.sin(time * 18); c.fillStyle = `rgba(255,120,30,${k})`; c.beginPath(); c.arc(0, -r * 1.3, r * 0.2, 0, 7); c.fill(); c.restore(); },

  // ---------------------------------------------------------------- Caliban can knock an arm off. It just keeps flying, with somebody in it.
  armHit(dmg) { const h = this.hero; if (this.lamp < 1 || this.pods.far || this.pods.near || this.podCd > 0 || h.lost.sf || h.lost.sn) return; const k = (this.lastArm = this.lastArm === "far" ? "near" : "far"); this.armHp[k] -= dmg * 1.6; if (this.armHp[k] <= 0) this.armOff(k); },
  armOff(k) {
    const h = this.hero, a = h.J.arms[k], p = h.at(a.E); h.lost[k === "far" ? "sf" : "sn"] = true; h.move = null; this.pods[k] = { k, x: p[0], y: p[1], vx: -h.face * 900, vy: -1500, t: 0, aim: h.face > 0 ? 0 : Math.PI, face: h.face, seed: rnd(0, 6) }; this.hitstop = 0.14; this.slow = 0.4; this.shake = 40; for (let i = 0; i < 4; i++) this.boom(p[0] + rnd(-90, 90), p[1] + rnd(-90, 90), rnd(0.7, 1.2)); sound.playExplosion(true); this.say(k === "far" ? "SOCRATES IS LOOSE!" : "PETRA IS LOOSE!", "#ffb35c", 58); this.talk = null; this.shout(k === "far" ? "offS" : "offP", true);
  },
  moveArms(dt) {
    const h = this.hero, b = this.boss2; this.podCd = Math.max(0, this.podCd - dt);
    for (const k of ["far", "near"]) { const q = this.pods[k]; if (!q) continue; q.t += dt; let tx, ty; if (q.t < AWAY) { const s = Math.sin(q.t * 0.8 + q.seed) > 0 ? 1 : -1; q.w = lerp(q.w ?? s, s, dt * 2); tx = b.x - q.w * 950; ty = -950 + Math.sin(q.t * 1.9 + q.seed) * 380; } else { const p = h.at(h.J[k]); tx = p[0]; ty = p[1]; if (Math.hypot(tx - q.x, ty - q.y) < 190) { h.lost[k === "far" ? "sf" : "sn"] = false; delete h.lost[k === "far" ? "sf" : "sn"]; this.pods[k] = null; this.armHp[k] = ARM; this.podCd = 9; this.shake = Math.max(this.shake, 14); this.boom(q.x, q.y, 0.6); sound.playMechHit(0.8); this.word(q.x, q.y - 150, "ARM BACK ON!", "#8ff0a4"); this.shout(k === "far" ? "backS" : "backP"); continue; } }
      const v = q.t < AWAY ? 1500 : 3000; q.vx = lerp(q.vx, clamp((tx - q.x) * 3.4, -v, v), Math.min(1, dt * 4)); q.vy = lerp(q.vy, clamp((ty - q.y) * 3.4, -v, v), Math.min(1, dt * 4)); q.x += q.vx * dt; q.y = Math.min(-260, q.y + q.vy * dt); const r = k === "far" ? "fist" : "gun"; if (!(this.dry[r] === false && this.cd[r] > 0)) { const f = Math.sign(b.x - q.x) || 1; q.face = f; const to = Math.atan2(-800 - q.y, b.x - q.x); q.aim = to; } }
  },
  drawPods(c, time) {
    const { P } = this.K, h = this.hero; for (const k of ["far", "near"]) { const q = this.pods[k]; if (!q) continue; const n = h.s[k], p = P[n], A = q.face > 0 ? q.aim : Math.PI - q.aim; c.save(); c.translate(q.x, q.y); c.scale(q.face, 1); c.rotate(clamp(Math.atan2(Math.sin(A), Math.cos(A)), -1.2, 1.2)); c.save(); c.translate(-150, 0); c.rotate(Math.PI / 2); h.jet(c, 0, 30, time, 1.7); c.restore(); const u = P.h_arm; c.save(); c.rotate(-Math.PI / 2); h.piece(c, "h_arm", [0, -40], 0, "b"); c.restore(); h.piece(c, n, [-40, -10], -Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0])); void u; c.restore(); }
  },
  drawHat(c, m, time) { // the turret on top of his head, drawn in the robot's own space
    const { P, pic } = this.K, im = pic("h_gun"), p = P.h_gun, J = m.J; if (!im) return; c.save(); c.translate(J.neck[0] + 6 - (m.hat || 0) * 46, J.neck[1] - 268); c.rotate(J.lean + m.headA - 0.12 - (m.hat || 0) * 0.3); c.scale(0.72, 0.72); c.translate(-90, -80); c.drawImage(im, 0, 0, p.w, p.h); if (this.ammo.head > 0) { this.bombPic(c, p.b[0] - 6, p.b[1] - 4, 48, time); } c.restore();
  },

  // ---------------------------------------------------------------- his joints are hidden, until the General lights them up
  moveLamp(dt) {
    const b = this.boss2; if (this.lamp > 0) { const was = this.lamp; this.lamp += dt; if (was < 1 && this.lamp >= 1) { this.lit = 1; this.shake = 24; this.env.onStop({ core: b.core, lost: { ...b.lost }, lamp: true }); sound.playSuperMove("socrates"); this.say("THE JOINTS ARE GLOWING!", "#ffb03a", 56); this.waves.push({ x: b.x, t: 0, r: 900 }); } if (was < 2.4 && this.lamp >= 2.4) this.shout("seen", true); return; }
    this.hideT += dt; const step = Math.floor(this.hideT / 3.7); if (step > this.hideN && this.hideT < 20 && this.hideN < LINES.hide.length && !this.talk) { this.speak(LINES.hide[this.hideN]); this.hideN = this.hideN + 1; }
    if (this.hideT > 20 && (!this.talk || this.hideT > 23)) { this.talk = null; this.shout("beacon", true); this.lamp = 0.001; sound.playExplosion(false); }
  },
  drawLamp(c, time) { // the beacon in the sky: a big orange paw
    if (this.lamp <= 0) return; const t = this.lamp, x = 640, y = 168; c.save(); if (t < 1) { const k = t; c.fillStyle = "#ffd9a0"; for (let i = 0; i < 16; i++) { const q = Math.max(0, k - i * 0.02); c.globalAlpha = 1 - i / 16; c.beginPath(); c.arc(lerp(180, x, q), lerp(640, y, 1 - (1 - q) ** 2), 9 - i * 0.45, 0, 7); c.fill(); } c.restore(); return; }
    const k = Math.min(1, (t - 1) / 0.35), s = 1.5 - 0.5 * ease(k), hot = Math.max(0.42, 1 - (t - 1) * 0.12) * (0.92 + Math.sin(time * 7) * 0.08); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 10, x, y, 520); g.addColorStop(0, `rgba(255,150,40,${0.62 * hot})`); g.addColorStop(0.35, `rgba(255,110,20,${0.24 * hot})`); g.addColorStop(1, "rgba(255,90,10,0)"); c.fillStyle = g; c.fillRect(0, -200, W, 920); c.translate(x, y); c.scale(s, s); c.globalAlpha = 0.85 * hot; c.fillStyle = "#ffc36a"; c.shadowColor = "#ff8a1e"; c.shadowBlur = 24; c.beginPath(); c.ellipse(0, 26, 44, 34, 0, 0, 7); c.fill(); for (const [a, b, r] of [[-52, -16, 0.4], [-19, -44, 0.12], [19, -44, -0.12], [52, -16, -0.4]]) { c.beginPath(); c.ellipse(a, b, 15, 22, -r, 0, 7); c.fill(); } c.restore();
  },
  drawJoints(c, time) { // glowing orange from inside, hotter and shakier the closer it is to coming off
    const b = this.boss2, { JOINTS } = this.K, on = ease((this.lamp - 1) / 0.5); if (on <= 0) return; c.save(); c.globalCompositeOperation = "lighter";
    for (const k in JOINTS) if (!b.lost[k]) { const p = b.joint(k), hp = b.j[k] / JOINTS[k][1], beat = 0.72 + 0.28 * Math.sin(time * (5 + (1 - hp) * 14) + k.charCodeAt(1)), r = (128 + (1 - hp) * 60) * on; const g = c.createRadialGradient(p[0], p[1], 4, p[0], p[1], r); g.addColorStop(0, `rgba(255,236,170,${0.95 * beat})`); g.addColorStop(0.25, `rgba(255,${Math.round(150 * hp + 50)},20,${0.85 * beat})`); g.addColorStop(1, "rgba(255,70,0,0)"); c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); if (hp < 0.6 && Math.random() < 0.5) { c.fillStyle = "#ffe9a8"; for (let i = 0; i < 4; i++) c.fillRect(p[0] + rnd(-70, 70), p[1] + rnd(-70, 70), 9, 9); } } c.restore();
  },

  // ---------------------------------------------------------------- what is loaded, along the bottom
  drawAmmo(c, time) {
    const kind = this.env.input ? this.env.input() : "keyboard", K = { xbox: ["LT", "RB", "RT"], playstation: ["L2", "R1", "R2"], touch: ["BOMB", "TAP", "FIRE"] }[kind] || ["G", "E", "F"], cx = W / 2 + 34, y = 622, q = this.tub; c.textAlign = "center";
    [["fist", "SOCRATES", "#ff8a5c", -170], ["head", "MEGA BOMB", "#8ff0a4", 0], ["gun", "PETRA", "#ff8fc8", 170]].forEach(([r, n, col, dx], i) => {
      const x = cx + dx, k = this.ammo[r] / FULL[r], low = k <= 0, w = 154; c.fillStyle = "rgba(8,10,16,.8)"; c.beginPath(); c.roundRect(x - w / 2, y - 24, w, 44, 8); c.fill(); c.strokeStyle = low ? (Math.floor(time * 6) % 2 ? "#ff5a3c" : "rgba(255,90,60,.4)") : col; c.lineWidth = 2; c.stroke(); c.font = "900 12px Inter, sans-serif"; c.fillStyle = col; c.fillText(`${K[i]}  ${n}`, x, y - 8);
      if (low) { c.fillStyle = "#ffb39a"; c.fillText(q.load.includes(r) ? "BETTO'S COMING!" : r === "head" && this.nextBomb > 0 ? "BUILDING ONE..." : "EMPTY!", x, y + 10); } else if (r === "gun") { c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x - 62, y + 1, 124, 9); c.fillStyle = col; c.fillRect(x - 62, y + 1, 124 * k, 9); } else if (r === "fist") for (let j = 0; j < FULL.fist; j++) { c.fillStyle = j < this.ammo.fist ? col : "rgba(255,255,255,.18)"; c.fillRect(x - 58 + j * 20, y + 1, 15, 9); } else { c.fillStyle = "#fff"; c.fillText("READY!", x, y + 10); } });
  }
};
