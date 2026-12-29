// Ratini's first visit (Level 1): he drops in front of you, insults you, calls his boys, nobody comes, he runs. Hit him early and he runs sooner and drops money.
// Uses his own drawings (js/ratini.js) and lines that are already recorded (ratini_4, 5, 6, 7).
import { drawRatiniFoot } from "./ratini.js?v=568";
const GY = 636, FROM = 1450, MUST = 2000, UNTIL = 3300; // from FROM on he comes when it is quiet around you, from MUST on he comes anyway
const SAY = {
  brag: ["ratini_4", "I've scraped tougher birds than you off my shoes!"], candle: ["ratini_7", "Is that a blaster or a birthday candle?"],
  boys: ["ratini_6", "Boys! Boys? Why am I the only one working here?"], ow: ["ratini_5", "Hey! Hey! Watch the lapels! That's imported!"] };
export class Rival {
  constructor(api) { this.api = api; this.at = "wait"; this.t = 0; this.x = this.y = 0; this.face = -1; this.pose = 4; this.hush = 0; }
  go(at) { this.at = at; this.t = 0; this.came = true; }
  say(k) { const [id, text] = SAY[k], { voices, fx } = this.api; voices.speakLine(id, text, "ratini"); if (voices.speakingSpeaker !== "ratini") fx.addPopup(this.x, this.y - 200, text, "#ffd166", 17); }
  done() { return this.t > 1.2 && (this.api.voices.speakingSpeaker !== "ratini" || this.t > 6) && this.t > (this.api.voices.speakingSpeaker ? 0 : 1.9); }
  update(dt) {
    const { state: s, fx, voices, sound } = this.api, p = s.player; if (this.at === "gone" || !p) return; this.t += dt;
    if (this.at === "wait") {
      if (p.x > UNTIL) { this.at = "gone"; return; }
      const must = p.x > MUST, quiet = p.x > FROM && (must || p.onGround) && !p.onLadder && !p.deep && !(s.horde && s.horde.active) && (must || !(s.bannerTimer > 0)) && (must || !s.enemies.some((e) => !e.dead && Math.abs(e.x - p.x) < 640));
      this.hush = quiet ? this.hush + dt : 0; if (this.hush < (must ? 0.05 : 0.35) || (voices.speakingSpeaker && !must)) return;
      this.tx = p.footX + 330; this.go("drop"); this.api.banner("HE THINKS HE'S FAMOUS", "RATINI!"); return;
    }
    if (this.at === "drop") {
      const k = Math.min(1, this.t / 0.75); this.face = -1; this.x = this.tx + 260 * (1 - k); this.y = GY - 560 * (1 - k * k); this.pose = 4;
      if (k >= 1) { this.y = GY; this.pose = 5; fx.shake(8, 0.22); fx.burstDust(this.x, GY, 16, "#cfc2b0"); sound.playLand(); this.go("land"); for (const e of s.enemies) if (!e.dead && e.applyStatus && Math.abs(e.x - this.x) < 900) e.applyStatus("stun", 6.5); } return;
    }
    if (this.at !== "flee" && this.hit(p, s)) { voices.stopSpeech(); this.say("ow"); fx.burstSparks(this.x, GY - 90, 16, "#fff2c0"); fx.shake(9, 0.2); s.hitstop = Math.max(s.hitstop, 0.1); this.api.reward(this.x, GY - 150); this.run(); return; }
    if (this.at !== "flee") this.face = this.at === "boys" ? 1 : Math.sign(p.footX - this.x) || -1;
    if (this.at !== "flee" && Math.abs(p.footX - this.x) > 1000) { this.run(); return; }
    if (this.at === "land" && this.t > 0.45) { this.pose = 7; this.say("brag"); this.go("brag"); }
    else if (this.at === "brag") { this.pose = this.t % 1.1 < 0.6 ? 7 : 6; if (this.done()) { this.say("candle"); this.go("candle"); } }
    else if (this.at === "candle") { this.pose = this.t % 0.5 < 0.25 ? 6 : 7; if (this.done()) { this.say("boys"); this.go("boys"); } }
    else if (this.at === "boys") { this.pose = this.t % 0.8 < 0.4 ? 6 : 7; if (this.t > 1.4) this.face = this.t % 1 < 0.5 ? 1 : -1; if (this.done()) this.run(); }
    else if (this.at === "flee") {
      this.x += 620 * dt; const hop = Math.max(0, Math.sin((this.t - 0.5) * 4)) * (this.t > 0.5 && this.t < 1.28 ? 110 : 0); this.y = GY - hop; this.pose = hop > 6 ? 4 : Math.floor(this.t * 14) % 4;
      if (Math.random() < dt * 14) fx.burstDust(this.x - 30, GY, 3, "#cfc2b0"); if (this.x > s.cameraX + 1500 || this.t > 5) this.at = "gone";
    }
  }
  run() { this.face = 1; this.go("flee"); }
  hit(p, s) {
    if (p.punchTimer > 0 && Math.abs(p.footX - this.x) < 120 && Math.abs(p.footY - GY) < 90) return true;
    const q = s.projectiles.find((b) => b.friendly && Math.abs(b.x - this.x) < 46 && b.y > GY - 185 && b.y < GY); if (q) q.life = 0; return Boolean(q);
  }
  draw(ctx) { if (this.at === "wait" || this.at === "gone") return; ctx.save(); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(this.x, GY + 2, 48, 9, 0, 0, 7); ctx.fill(); ctx.restore(); drawRatiniFoot(ctx, this.x, this.y, { pose: this.pose, facing: this.face }); }
}
