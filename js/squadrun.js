// THE OPENING OF GROUNDED (Level 9): all four fly over Ellay together. The Captain sends everybody off to search the city for the missing part,
// they peel away one by one, drones come down on parachutes, and when the last one is gone the city guns bring you down. Then js/grounded.js takes over.
// It is the hover bike ride (skyrun.js) with a script instead of a course. SCRIPT and WAVES below are the timing.
import { sound } from "./audio.js?v=543";
import { hiPic } from "./hires.js?v=543";
import { ART, BIKE, FLIGHTS, FOES, PLANE, SkyRun, clamp, lerp, ok, project } from "./skyrun.js?v=543";
import { RECORDED_CLIPS } from "./voices.js?v=543";
import { Grounded } from "./grounded.js?v=543";

const SCRIPT = { order: 1.7, betto: 5.0, socrates: 6.0, petra: 7.1, drones: 9.4 }; // seconds
const WAVES = [5, 7, 9];
const DOWN = "Brace yourself, you're going down! The helium's gone, but those bikes have a tread on the back. Use it.";
FOES.drone = { drone: 1, hp: 2, score: 150, fire: 2.4 };
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); }, ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));

export class SquadRun extends SkyRun {
  constructor(env) { super(env); if (!ART.drone) ART.drone = hiPic("assets/enemy_drone.png?v=543"); }
  makeCourse(flight) { const c = super.makeCourse(flight || 7); return { obs: c.obs, foes: [], gifts: [] }; }

  // dist 0 = from the start, 1 = straight to the drones (after a knockout)
  reset(dist, flight = 7) {
    super.reset(0, 7); this.plan = { ...this.plan, length: 1e9, stops: [0], line: "" }; this.radioT = 0; this.hintT = 0;
    this.quick = dist >= 1; this.clockT = this.quick ? SCRIPT.drones - 1.6 : 0; this.wave = -1; this.queue = []; this.gone = 0; this.calm = 0; this.shot = 0; this.over = false; this.line = null; this.smoke = []; this.flak = []; this.canopies = [];
    const mine = this.riders.map((r) => r.p.characterId), seats = ["betto", "socrates", "petra"]; this.wing = [];
    // Whoever nobody is playing flies along. If somebody plays Betto, the Captain takes Betto's way out, and so on.
    const others = ["betto", "socrates", "petra", "cockatoo"].filter((n) => !mine.includes(n)), left = seats.filter((s) => !others.includes(s));
    others.forEach((n, i) => { const way = seats.includes(n) ? n : left.shift(); if (way) this.wing.push({ p: { characterId: n, invulnTimer: 0, shieldCharges: 0 }, way, i, x: -400, alt: 200, z: PLANE, face: 1, turn: 1, vx: 0, va: 0, flash: 0, k: 1, tilt: 0 }); });
    if (this.quick) this.wing = [];
  }
  say(who, text, id, quiet) { this.line = { who, text, t: 0, id: who === "blackpaw", len: Math.max(2.8, 1.2 + text.length * 0.052) }; if (!quiet && this.env.hooks.say) this.env.hooks.say(id, text, who); }

  update(dt, inputs) {
    if (this.over) return;
    const was = this.clockT, held = this.env.state.hitstop > 0, { hooks, state } = this.env;
    super.update(dt, this.shot ? inputs.map(() => ({})) : inputs);
    if (held || state.mode !== "playing") return;
    this.clockT += dt; const at = (t) => was < t && this.clockT >= t;
    if (this.line) { this.line.t += dt; if (this.line.t > this.line.len && !(this.line.t < (this.line.id ? 14 : 5) && this.env.talking && this.env.talking(this.line.who))) this.line = null; }
    if (at(SCRIPT.order) && !this.quick) this.say("cockatoo", "Okay, team! Break off and search the city for the handset!", "squad_break", !RECORDED_CLIPS.has("squad_break")); // no robot voice: caption only until he records it
    for (const w of this.wing) this.fly(w, dt);
    this.wing = this.wing.filter((w) => !w.out);
    if (at(SCRIPT.drones - 1.5)) { sound.playBossRoar(); hooks.banner("INCOMING!", "DRONES ON PARACHUTES!", 2.2); if (state.flight) state.flight.dist = 1; this.hintT = this.quick ? 0 : 6; }
    if (this.clockT > SCRIPT.drones && !this.shot) this.drones(dt);
    hooks.progress(this.shot ? 1 : clamp((this.clockT < SCRIPT.drones ? this.clockT / SCRIPT.drones * 0.2 : 0.2 + 0.8 * this.gone / WAVES.reduce((a, b) => a + b, 0)), 0, 1) * 0.1);
    for (const c of this.canopies) { c.t += dt; c.alt += 60 * dt; c.x -= 150 * dt; } this.canopies = this.canopies.filter((c) => c.t < 2);
    for (const f of this.flak) f.t += dt; this.flak = this.flak.filter((f) => f.t < 1.1);
    for (const q of this.smoke) { q.t += dt; q.x -= 330 * dt; q.alt += 34 * dt; } this.smoke = this.smoke.filter((q) => q.t < 1.3);
    if (this.shot) this.fall(dt);
  }

  // Your three friends: in formation first, then each goes his own way.
  fly(w, dt) {
    const go = this.clockT - SCRIPT[w.way], seat = [[560, 300], [700, 180], [590, 60]][w.i % 3], come = ease(this.clockT / 1.6); w.t = (w.t || 0) + dt;
    if (go < 0) { w.x = lerp(-420 - w.i * 120, seat[0], come); w.alt = seat[1] + Math.sin(w.t * 1.8 + w.i * 2) * 9; w.va = 0; w.vx = 60; w.x0 = w.x; w.alt0 = w.alt; return; }
    if (!w.off) { w.off = true; sound.playDash(); }
    if (w.way === "petra") { w.vx = 200 + go * go * 1500; w.x += w.vx * dt; if (w.x > 1560) w.out = true; } // flat out, straight ahead
    else if (w.way === "socrates") { w.vx = 160 + go * 620; w.tilt = -0.72 * ease(go / 0.7); w.x += w.vx * 0.72 * dt; w.alt += w.vx * 0.72 * ease(go / 0.7) * dt; if (w.alt > 900) w.out = true; } // up at 45 degrees
    else { const k = ease(go / 3.6); w.k = 1 / (1 + k * 15); w.tilt = -0.22 * Math.sin(Math.min(1, go / 2) * Math.PI); w.x = lerp(w.x0, 905, 1 - (1 - k) ** 1.6); w.alt = lerp(w.alt0, 262, 1 - (1 - k) ** 1.6); w.fade = clamp((3.7 - go) / 0.7, 0, 1); if (go > 3.7) w.out = true; } // away over the rooftops until he is a speck
  }

  drones(dt) {
    const live = this.foes.length + this.queue.length;
    if (live <= (this.wave < 0 || this.wave >= WAVES.length - 1 ? 0 : 1) && this.wave < WAVES.length - 1) {
      const n = WAVES[++this.wave]; if (this.wave) this.env.hooks.banner("MORE OF THEM!", `WAVE ${this.wave + 1} OF ${WAVES.length}`, 1.5);
      for (let i = 0; i < n; i++) this.queue.push({ t: 0.25 + i * 0.42, x: 590 + ((i * 263 + this.wave * 131) % 610), stop: 70 + ((i * 97 + this.wave * 57) % 300) });
      if (this.wave) this.gifts.push({ kind: this.wave === 1 ? "medkit" : "rapid", d: 0, x: 1400, z: PLANE, alt: 200 });
    }
    for (const q of this.queue) if ((q.t -= dt) <= 0) this.foes.push({ kind: "drone", x: q.x, alt: 640, z: PLANE, stop: q.stop, hp: 2, maxHp: 2, t: rnd(q.x) * 6, fire: 1 + rnd(q.x + 1) * 1.6, flash: 0, chute: true, hx: q.x });
    this.queue = this.queue.filter((q) => q.t > 0);
    if (this.wave === WAVES.length - 1 && !this.queue.length && !this.foes.length) { const old = this.calm; this.calm += dt; if (old < 0.7 && this.calm >= 0.7) this.env.hooks.banner("ALL CLEAR!", "...WAIT. WHAT'S THAT?", 1.6); for (const s of [1.7, 2.0, 2.25, 2.45]) if (old < s && this.calm >= s) this.burstFlak(); if (this.calm > 2.7) this.arrive(); }
  }
  hitFoe(e, dmg, r) { const was = e.hp; super.hitFoe(e, dmg, r); if (e.kind === "drone" && was > 0 && e.hp <= 0) { this.gone++; if (e.chute) this.canopies.push({ x: e.x, alt: e.alt, t: 0 }); } }
  moveFoe(e, dt) {
    if (e.kind !== "drone") return super.moveFoe(e, dt);
    e.t += dt; e.flash = Math.max(0, e.flash - dt); const r = this.nearestRider(e);
    if (e.chute) { e.alt -= (e.alt - e.stop > 120 ? 190 : 120) * dt; e.x = e.hx + Math.sin(e.t * 1.9) * 26; if (e.alt <= e.stop) { e.chute = false; e.base = e.alt; this.canopies.push({ x: e.x, alt: e.alt, t: 0 }); sound.playUiSelect(); } }
    else { e.alt = e.base + Math.sin(e.t * 2.3) * 24; if (r) { e.base += clamp(r.alt + 20 - e.base, -46 * dt, 46 * dt); e.hx += clamp(r.x + 380 - e.hx, -70 * dt, 70 * dt); } e.x = lerp(e.x, e.hx + Math.sin(e.t * 1.1) * 40, Math.min(1, dt * 2)); for (const o of this.foes) if (o !== e && !o.chute && Math.abs(o.x - e.x) < 92 && Math.abs(o.alt - e.alt) < 80) { e.hx += Math.sign(e.x - o.x || 1) * 90 * dt; e.base += Math.sign(e.alt - o.alt || 1) * 70 * dt; } e.base = clamp(e.base, 30, 400); e.hx = clamp(e.hx, 480, 1210); }
    e.fire -= dt; if (e.fire <= 0 && !e.chute && r) { e.fire = FOES.drone.fire + Math.random(); e.atk = 0.25; this.fireAt({ x: e.x, alt: e.alt, z: e.z, kind: "drone" }, 470); sound.playLaser(); } e.atk = Math.max(0, (e.atk || 0) - dt);
    for (const q of this.upRiders()) if (Math.abs(e.x - q.x) < 80 && Math.abs(e.alt + 40 - q.alt - 46) < 58) if (this.hurt(q)) this.hitFoe(e, 2, q);
  }

  burstFlak() { const r = this.upRiders()[0]; if (!r) return; const x = r.x + (Math.random() - 0.5) * 330, alt = clamp(r.alt + 40 + (Math.random() - 0.5) * 260, 20, 460); this.flak.push({ x, alt, t: 0 }); sound.playExplosion(false); this.env.fx.shake(7, 0.2); }
  // The city guns get you. Also what developer mode calls to finish this part.
  arrive() {
    if (this.shot) return; const { fx, hooks, state } = this.env; this.shot = 0.001; this.foes = []; this.shots = []; this.queue = []; this.bombs = []; this.gifts = []; this.wing = []; this.hintT = 0; if (state.flight) state.flight.dist = 1;
    sound.playExplosion(true); fx.shake(28, 1); hooks.rumble(1, 1, 600); hooks.banner("YOU'RE HIT!", "GOING DOWN!", 2.2);
    for (const r of this.riders) { r.p.hp = Math.max(1, r.p.hp); r.down = 0; r.p.invulnTimer = 0; r.fallV = 90; r.spin = 0; this.booms.push({ x: r.x, alt: r.alt + 40, z: PLANE, at: state.time, big: true }); }
    this.say("blackpaw", DOWN, "grounded_down");
  }
  devNextSection() { if (this.clockT < SCRIPT.drones - 1.6) { this.clockT = SCRIPT.drones - 1.6; this.wing = []; } else if (this.wave < WAVES.length - 1) { this.foes = []; this.queue = []; } else this.arrive(); }
  moveRider(r, inp, dt) {
    if (!this.shot) return super.moveRider(r, inp, dt);
    r.flash = 0; r.muzzle = 0; r.turn = r.face = 1; r.fallV -= 330 * dt; r.alt += r.fallV * dt; r.x += 46 * dt; r.spin = lerp(r.spin, clamp(-r.fallV * 0.0011, -0.2, 0.62), Math.min(1, dt * 4));
    if (Math.random() < dt * 46) this.smoke.push({ x: r.x - 70, alt: r.alt + 52, t: 0, r: 26 + Math.random() * 26, hot: Math.random() < 0.4 });
  }
  fall(dt) { const was = this.shot; this.shot += dt; for (const s of [0.5, 1.1]) if (was < s && this.shot >= s) { this.burstFlak(); } if (this.shot > 2.1 && this.riders.every((r) => r.alt < -190)) { this.over = true; this.env.hooks.arrived(7); } }

  render(ctx, time, drawFX, kind) { super.render(ctx, time, drawFX, kind); const cs = ctx.canvas.width / 1280; ctx.setTransform(cs, 0, 0, cs, 0, 0); if (this.line) Grounded.prototype.drawLine.call(this, ctx); ctx.setTransform(1, 0, 0, 1, 0, 0); }
  drawFoe(ctx, e, time) {
    if (e.kind !== "drone") return super.drawFoe(ctx, e, time); const at = project(e.x, e.alt, e.z), img = ART.drone; ctx.save(); ctx.translate(at.x, at.y);
    if (e.chute) { ctx.rotate(Math.sin(e.t * 1.9) * 0.13); this.canopy(ctx, 1, 0); }
    if (ok(img)) { const w = 96, h = w * img.naturalHeight / img.naturalWidth; ctx.save(); ctx.scale(-1, 1); ctx.rotate(e.chute ? 0 : Math.sin(e.t * 2.3) * 0.06); ctx.drawImage(img, -w / 2, -h, w, h); if (e.flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(img, -w / 2, -h, w, h); } ctx.restore(); }
    if (e.atk > 0) { ctx.fillStyle = "rgba(255,190,80,.8)"; ctx.beginPath(); ctx.arc(-44, -46, 13, 0, 7); ctx.fill(); } ctx.restore();
  }
  canopy(ctx, open, up) {
    const w = 62 * open, top = -196 - up; ctx.strokeStyle = "rgba(240,236,220,.8)"; ctx.lineWidth = 1.6; ctx.beginPath(); for (const k of [-1, -0.35, 0.35, 1]) { ctx.moveTo(k * w, top + 34); ctx.lineTo(0, -84 - up); } ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = -1 + i / 3, b = a + 1 / 3; ctx.fillStyle = i % 2 ? "#3b4048" : "#c23a2a"; ctx.beginPath(); ctx.moveTo(a * w, top + 34); ctx.quadraticCurveTo(a * w * 0.86, top - 20, 0, top - 24); ctx.quadraticCurveTo(b * w * 0.86, top - 20, b * w, top + 34); ctx.quadraticCurveTo((a + b) / 2 * w, top + 25, a * w, top + 34); ctx.fill(); }
  }
  drawRider(ctx, r, i, time) {
    if (i === 0 || i === -1) this.drawExtras(ctx, time);
    if (!this.shot) return super.drawRider(ctx, r, i, time);
    const at = project(r.x, r.alt + 50, r.z); ctx.save(); ctx.translate(at.x, at.y); ctx.rotate(r.spin + Math.sin(time * 17) * 0.05); ctx.translate(-at.x, -at.y); super.drawRider(ctx, r, i, time); ctx.restore();
  }
  // Friends, loose parachutes, flak and smoke: all of it behind your own bike.
  drawExtras(ctx, time) {
    if (this.extraAt === time) return; this.extraAt = time;
    for (const c of this.canopies) { const at = project(c.x, c.alt, PLANE); ctx.save(); ctx.globalAlpha = clamp((2 - c.t) / 0.7, 0, 1); ctx.translate(at.x, at.y); ctx.rotate(-c.t * 0.35); this.canopy(ctx, 1 - c.t * 0.22, 0); ctx.restore(); }
    for (const q of this.smoke) { const at = project(q.x, q.alt, PLANE), f = q.t / 1.3, R = q.r * (0.8 + f * 1.6), g = ctx.createRadialGradient(at.x, at.y, 2, at.x, at.y, R); const c = q.hot && f < 0.35 ? "255,140,50" : "54,44,44"; g.addColorStop(0, `rgba(${c},${0.75 * (1 - f)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(at.x - R, at.y - R, R * 2, R * 2); }
    for (const f of this.flak) { const at = project(f.x, f.alt, PLANE), k = f.t / 1.1, R = 34 + k * 62; let g = ctx.createRadialGradient(at.x, at.y, 3, at.x, at.y, R); g.addColorStop(0, `rgba(46,38,40,${0.85 * (1 - k)})`); g.addColorStop(0.6, `rgba(60,48,48,${0.5 * (1 - k)})`); g.addColorStop(1, "rgba(60,48,48,0)"); ctx.fillStyle = g; ctx.fillRect(at.x - R, at.y - R, R * 2, R * 2); if (k < 0.25) { g = ctx.createRadialGradient(at.x, at.y, 1, at.x, at.y, 60); g.addColorStop(0, `rgba(255,240,190,${1 - k * 4})`); g.addColorStop(1, "rgba(255,140,40,0)"); ctx.fillStyle = g; ctx.fillRect(at.x - 60, at.y - 60, 120, 120); } }
    for (const w of [...this.wing].sort((a, b) => a.k - b.k)) { const at = project(w.x, w.alt + 50, w.z); ctx.save(); ctx.globalAlpha = w.fade === undefined ? 1 : w.fade; ctx.translate(at.x, at.y); ctx.scale(w.k, w.k); ctx.rotate(w.tilt); ctx.translate(-at.x, -at.y); super.drawRider(ctx, w, 9, time); ctx.restore(); ctx.globalAlpha = 1; }
  }
}
