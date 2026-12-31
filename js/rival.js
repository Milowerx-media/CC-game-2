// Ratini's first visit (Level 1): he drops in front of you, insults you, calls his boys, nobody comes, he runs. Shooting him makes him flinch and complain; it takes TOUGH points to chase him off early, and then he drops money.
// Uses his own drawings (js/ratini.js) and lines that are already recorded (ratini_4, 5, 6, 7).
import { drawRatiniFoot } from "./ratini.js?v=580";
const GY = 636, FROM = 1450, MUST = 2000, UNTIL = 3300; // from FROM on he comes when it is quiet around you, from MUST on he comes anyway
const TOUGH = 10, SHOT = 1, PUNCH = 2; // a shot now and then does not scare him
const SAY = {
  brag: ["ratini_4", "I've scraped tougher birds than you off my shoes!"], candle: ["ratini_7", "Is that a blaster or a birthday candle?"],
  boys: ["ratini_6", "Boys! Boys? Why am I the only one working here?"], ow: ["ratini_5", "Hey! Hey! Watch the lapels! That's imported!"] };
export class Rival {
  constructor(api) { this.api = api; this.at = "wait"; this.t = 0; this.x = this.y = 0; this.face = -1; this.pose = 4; this.hush = 0; this.hurt = 0; this.flinch = 0; this.punched = false; }
  go(at) { this.at = at; this.t = 0; this.came = true; }
  say(k) { const [id, text] = SAY[k], { voices, fx } = this.api; voices.speakLine(id, text, "ratini"); if (voices.speakingSpeaker !== "ratini") fx.addPopup(this.x, this.y - 130, text, "#ffd166", 17); }
  done() { return this.t > 1.2 && (this.api.voices.speakingSpeaker !== "ratini" || this.t > 6) && this.t > (this.api.voices.speakingSpeaker ? 0 : 1.9); }
  update(dt) {
    const { state: s, fx, voices, sound } = this.api, p = s.player; if (this.at === "gone" || !p) return; this.t += dt;
    if (this.at === "wait") {
      if (p.x > UNTIL) { this.at = "gone"; return; }
      const must = p.x > MUST, quiet = p.x > FROM && (must || p.onGround) && !p.onLadder && !p.deep && !(s.horde && s.horde.active) && (must || !(s.bannerTimer > 0)) && (must || !s.enemies.some((e) => !e.dead && Math.abs(e.x - p.x) < 640));
      this.hush = quiet ? this.hush + dt : 0; if (this.hush < (must ? 0.05 : 0.35) || (voices.speakingSpeaker && !must) || (s.level.story && s.level.story.now)) return;
      this.tx = p.footX + 300; this.go("drop"); this.api.banner("HE THINKS HE'S FAMOUS", "RATINI!"); return;
    }
    if (this.at === "drop") {
      const k = Math.min(1, this.t / 0.75); this.face = -1; this.x = this.tx + 260 * (1 - k); this.y = GY - 560 * (1 - k * k); this.pose = 4;
      if (k >= 1) { this.y = GY; this.pose = 5; fx.shake(8, 0.22); fx.burstDust(this.x, GY, 16, "#cfc2b0"); sound.playLand(); this.go("land"); for (const e of s.enemies) if (!e.dead && e.applyStatus && Math.abs(e.x - this.x) < 900) e.applyStatus("stun", 6.5); } return;
    }
    this.flinch = Math.max(0, this.flinch - dt); const hit = this.at === "flee" ? 0 : this.hit(p, s);
    if (hit) {
      const first = !this.hurt; this.hurt += hit; this.flinch = 0.16; sound.playHit(); fx.burstSparks(this.x, GY - 58, 8, "#fff2c0");
      if (this.hurt >= TOUGH) { fx.shake(9, 0.2); s.hitstop = Math.max(s.hitstop, 0.1); this.api.reward(this.x, GY - 110); this.run(); return; }
      if (first) { voices.stopSpeech(); this.say("ow"); this.t = 0; } // he complains, then carries on where he was
    }
    if (this.at !== "flee") this.face = this.at === "boys" ? 1 : Math.sign(p.footX - this.x) || -1;
    if (this.at !== "flee" && Math.abs(p.footX - this.x) > 1000) { this.run(); return; }
    if (this.at === "land" && this.t > 0.45) { this.pose = 7; this.say("brag"); this.go("brag"); }
    else if (this.at === "brag") { this.pose = this.t % 1.1 < 0.6 ? 7 : 6; if (this.done()) { this.say("candle"); this.go("candle"); } }
    else if (this.at === "candle") { this.pose = this.t % 0.5 < 0.25 ? 6 : 7; if (this.done()) { this.say("boys"); this.go("boys"); } }
    else if (this.at === "boys") { this.pose = this.t % 0.8 < 0.4 ? 6 : 7; if (this.t > 1.4) this.face = this.t % 1 < 0.5 ? 1 : -1; if (this.done()) this.run(); }
    else if (this.at === "flee") {
      this.x += 620 * dt; const hop = Math.max(0, Math.sin((this.t - 0.5) * 4)) * (this.t > 0.5 && this.t < 1.28 ? 110 : 0); this.y = GY - hop; this.pose = hop > 6 ? 4 : Math.floor(this.t * 16) % 4;
      if (Math.random() < dt * 14) fx.burstDust(this.x - 30, GY, 3, "#cfc2b0"); if (this.x > s.cameraX + 1500 || this.t > 5) this.at = "gone";
    }
  }
  run() { this.face = 1; this.go("flee"); }
  hit(p, s) { // how many points he takes this frame
    let n = 0; const q = s.projectiles.find((b) => b.friendly && b.life > 0 && Math.abs(b.x - this.x) < 34 && b.y > GY - 112 && b.y < GY); if (q) { q.life = 0; n += SHOT; }
    const fist = [p, s.player2, s.player3, s.player4].some((h) => h && h.punchTimer > 0 && Math.abs(h.footX - this.x) < 100 && Math.abs(h.footY - GY) < 90); if (fist && !this.punched) n += PUNCH; this.punched = fist; return n;
  }
  draw(ctx) { if (this.at === "wait" || this.at === "gone") return; ctx.save(); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(this.x, GY + 2, 30, 7, 0, 0, 7); ctx.fill(); ctx.restore(); const shy = this.flinch > 0 ? Math.sin(this.t * 90) * 3 : 0; drawRatiniFoot(ctx, this.x + shy, this.y, { tilt: this.flinch > 0 ? -0.12 : 0, pose: this.pose, facing: this.face }); }
}
