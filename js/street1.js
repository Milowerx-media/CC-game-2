// THE NEW STORY on the street in Level 1: the billboards, the water stand, the truck Ratini is robbing, and who says what on the way.
// Nobody has recorded these yet, so the words show in a box at the top (assets/voices/<id>.mp3 + RECORDED_CLIPS in js/voices.js makes them heard, and the box goes away unless captions are on).
import { hiPic } from "./hires.js?v=580";
import { drawRatiniFoot } from "./ratini.js?v=580";
import { FREED } from "./redeyes.js?v=580";
import { loadClose, drawFace } from "./poses.js?v=580";

const GY = 636, STAND = 1640, QUEUE = [["sheep", 1508, 150], ["dog", 1440, 158], ["turtle", 1384, 146]], TRUCK = 16080;
export const LINES = {
  quit: ["goon", "s5_1_quit", "That's it, I quit! He doesn't pay me enough for this!"],
  vial: ["cockatoo", "s5_1_vial", "Clean water! Caliban poisoned the river, then opened a water stand. Now this stuff's worth more than gold.", "16"],
  queue: ["neighbor", "s5_1_queue", "Sure, we know he did it. But what are we gonna do, stop drinking?"],
  giants: ["cockatoo", "brief_1_4", "They say giants built this city. Nobody's ever seen one. But somebody has to have built all this stuff!", "15"],
  robbing: ["cockatoo", "s5_1_robbing", "Is Ratini robbing Caliban's truck? That's the dumbest brave thing I ever saw.", "11"],
  mine: ["ratini", "s5_1_mine", "Finders keepers, feathers! What's in this truck is MINE!"]
};
const WHO = { goon: ["HIRED GOON", "#ff9d6a"], cockatoo: ["CAPTAIN COCKATOO", "#8ff0a4"], neighbor: ["NEIGHBOR IN LINE", "#7eefff"], ratini: ["RATINI", "#ffd166"] };
const pics = {}, pic = (s) => { const i = pics[s] || (pics[s] = hiPic(`${s}?v=580`)); return i.complete && i.naturalWidth ? i : null; };
const PLACE = { queue: [1100, 2400], giants: [3300, 4300] };
let told = new Set(); // what has been said in this run, checkpoints included

export class Street1 {
  constructor(api, again) { this.api = api; if (!again) told = new Set(); this.now = null; this.y = 96; this.wants = []; for (const n of QUEUE) pic(`assets/npc_${n[0]}.png`); pic("assets/fg/fg_warehouse_van.png"); pic("assets/items/water_vial.png"); pic("assets/items/scrap_crate.png"); ["11", "15", "16"].forEach((n) => loadClose("cockatoo", n)); }
  want(k, rush = false) { if (told.has(k)) return; told.add(k); if (rush) this.wants.unshift(k); else this.wants.push(k); }
  talking() { return Boolean(this.now); }
  update(dt) {
    const { state: s, voices } = this.api, p = s.player; if (!p) return;
    if (FREED.run > 0) this.want("quit", true);
    if (Math.abs(p.footX - (STAND - 90)) < 330) this.want("queue");
    if (p.x > 3420 && p.x < 4250) this.want("giants");
    if (p.x > 15230 && !s.miniBossLocked) this.want("robbing", true);
    if (this.now) { this.now.t += dt; const mine = voices.isSpeakerTalking(this.now.who); if (this.now.t > this.now.len && !(this.now.heard && mine)) this.now = null; return; }
    this.wants = this.wants.filter((w) => { const at = PLACE[w]; if (!at || (p.x > at[0] && p.x < at[1])) return true; told.delete(w); return false; }); // too late: he has already walked past it
    const k = this.wants[0]; if (!k) return; voices.hush = performance.now() + 400; // the small remarks wait
    const urgent = k === "mine" || k === "robbing";
    if (!urgent && (voices.speakingSpeaker || (s.horde && s.horde.active) || s.miniBossLocked)) return;
    if (k === "robbing" && s.miniBossLocked) { this.wants.shift(); return; }
    this.wants.shift(); const [who, id, text, pose] = LINES[k]; if (urgent) voices.stopSpeech();
    voices.speakLine(id, text, who); this.now = { who, id, text, pose, t: 0, heard: voices.recorded(id), len: Math.max(2.8, 1.5 + text.length * 0.052) };
  }

  // Behind everybody: what Caliban built.
  drawBack(ctx, camX, W, time) {
    const near = (x, r) => x > camX - r && x < camX + W + r;
    if (near(592, 300)) board(ctx, 592, 98, 214, 128, 470, () => { water(ctx, time); });
    if (near(1016, 300)) board(ctx, 1016, 98, 236, 142, 300, () => { tower(ctx); });
    if (near(STAND, 400)) this.stand(ctx, time);
    if (near(TRUCK, 500)) this.truck(ctx, time);
  }
  stand(ctx, time) {
    QUEUE.forEach(([n, x, h], i) => { const im = pic(`assets/npc_${n}.png`); if (!im) return; const w = h * im.naturalWidth / im.naturalHeight, bob = Math.sin(time * 1.7 + i * 1.9) * 1.6; shade(ctx, x, 612, w * 0.42); ctx.drawImage(im, x - w / 2, 612 - h + bob, w, h - bob); });
    ctx.save(); ctx.translate(STAND, 616); shade(ctx, 0, 0, 100);
    ctx.fillStyle = "#4a2c1a"; ctx.fillRect(-84, -196, 9, 196); ctx.fillRect(75, -196, 9, 196);
    ctx.fillStyle = "#6b4226"; ctx.fillRect(-92, -84, 184, 84); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "rgba(0,0,0,.16)" : "rgba(255,220,170,.07)"; ctx.fillRect(-92 + i * 30.7, -84, 30, 84); } ctx.fillStyle = "#8a5a34"; ctx.fillRect(-100, -94, 200, 13);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#e9dcc0" : "#a9322a"; ctx.beginPath(); ctx.moveTo(-104 + i * 26, -214); ctx.lineTo(-78 + i * 26, -214); ctx.lineTo(-78 + i * 26, -184); ctx.arc(-91 + i * 26, -184, 13, 0, Math.PI); ctx.fill(); }
    const v = pic("assets/items/water_vial.png"); if (v) for (let i = 0; i < 5; i++) ctx.drawImage(v, -90 + i * 26, -136, 44, 44);
    ctx.fillStyle = "#f2e6c8"; ctx.fillRect(-88, -272, 176, 54); ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 3; ctx.strokeRect(-88, -272, 176, 54); ctx.textAlign = "center"; ctx.fillStyle = "#b3261e"; ctx.font = "900 17px Inter, sans-serif"; ctx.fillText("CALIBAN WATER", 0, -250); ctx.fillStyle = "#2a1a10"; ctx.font = "900 14px Inter, sans-serif"; ctx.fillText("1 CUP = 1 DAY'S PAY", 0, -229); ctx.restore();
  }
  truck(ctx, time) {
    const im = pic("assets/fg/fg_warehouse_van.png"), c = pic("assets/items/scrap_crate.png"), h = 262; if (!im) return; const w = h * im.naturalWidth / im.naturalHeight; shade(ctx, TRUCK, 616, 150); ctx.drawImage(im, TRUCK - w / 2, 622 - h, w, h);
    ctx.save(); ctx.translate(TRUCK + 50, 622 - h * 0.6); ctx.rotate(-0.03); ctx.fillStyle = "rgba(169,50,42,0.92)"; ctx.textAlign = "center"; ctx.font = "400 21px CutHeadline, Impact, sans-serif"; ctx.fillText("CALIBAN", 0, 0); ctx.font = "400 15px CutHeadline, Impact, sans-serif"; ctx.fillText("TOWER CO.", 0, 20); ctx.restore();
    if (c) { ctx.drawImage(c, TRUCK - 236, 550, 84, 84); ctx.drawImage(c, TRUCK - 176, 562, 72, 72); }
    const s = this.api.state; if (!s.miniBossLocked && s.miniBoss && !s.miniBoss.dead) { const q = (time * 0.5) % 2, out = q < 1, x = TRUCK - 120 - (out ? q : 2 - q) * 90; shade(ctx, x, 634, 26); drawRatiniFoot(ctx, x, 634, { pose: Math.floor(time * 12) % 4, facing: out ? -1 : 1 }); if (out && c) ctx.drawImage(c, x - 26, 634 - 134, 50, 50); } // back and forth with the loot
  }

  // The words, at the top, under the bars.
  draw(ctx, always) {
    const n = this.now; if (!n || (n.heard && !always)) return; const [name, color] = WHO[n.who], k = Math.min(1, n.t / 0.18, Math.max(0, (n.len + 0.2 - n.t) / 0.2)), W = 760, x = 260, face = n.pose && loadClose("cockatoo", n.pose);
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * -14); ctx.font = "700 21px Inter, sans-serif"; const left = face ? 116 : 26, rows = []; let row = ""; for (const w of n.text.split(" ")) { const t = row ? `${row} ${w}` : w; if (ctx.measureText(t).width > W - left - 24) { rows.push(row); row = w; } else row = t; } rows.push(row);
    const h = Math.max(face ? 96 : 0, 46 + rows.length * 27), y = this.y = this.y + ((this.api.state.bannerTimer > 0 ? 252 : 96) - this.y) * 0.18; ctx.fillStyle = "rgba(9,12,18,0.88)"; ctx.beginPath(); ctx.roundRect(x, y, W, h, 12); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
    if (face) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 10, y + 8, 90, h - 16, 8); ctx.fillStyle = "#26313c"; ctx.fill(); ctx.clip(); drawFace(ctx, "cockatoo", n.pose, x + 55, y + h / 2 + 4, 84, 1, this.api.voices.isSpeakerTalking("cockatoo") ? Math.abs(Math.sin(n.t * 11)) * 0.8 : 0); ctx.restore(); }
    ctx.textAlign = "left"; ctx.font = "900 14px Inter, sans-serif"; ctx.fillStyle = color; ctx.fillText(name, x + left, y + 25); ctx.font = "700 21px Inter, sans-serif"; ctx.fillStyle = "#fff"; rows.forEach((r, i) => ctx.fillText(r, x + left, y + 51 + i * 27)); ctx.restore();
  }
}
const shade = (ctx, x, y, r) => { ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.beginPath(); ctx.ellipse(x, y + 2, r, 7, 0, 0, 7); ctx.fill(); };
function board(ctx, x, y, w, h, foot, paint) {
  ctx.save(); ctx.fillStyle = "#33291f"; for (const s of [-0.36, 0.36]) ctx.fillRect(x + w * s - 5, y + h, 10, foot - y - h); ctx.strokeStyle = "#33291f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - w * 0.36, y + h + 6); ctx.lineTo(x + w * 0.36, Math.min(foot, y + h + 60)); ctx.stroke();
  ctx.fillStyle = "#2b2119"; ctx.fillRect(x - w / 2 - 7, y - 7, w + 14, h + 14); ctx.translate(x - w / 2, y); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); ctx.scale(w / 236, h / 142); paint();
  ctx.fillStyle = "rgba(90,70,45,0.2)"; ctx.fillRect(0, 0, 236, 142); for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(60,42,26,${0.1 + (i % 4) * 0.05})`; ctx.fillRect((i * 61) % 236, (i * 37) % 142, 3 + (i % 5) * 5, 2 + (i % 3) * 3); } // dust and rust
  ctx.fillStyle = "#6d6455"; ctx.beginPath(); ctx.moveTo(236, 0); ctx.lineTo(236, 34); ctx.lineTo(214, 14); ctx.lineTo(206, 0); ctx.fill(); ctx.restore(); // a corner has come loose
}
const say = (ctx, t, x, y, size, color, wide) => { ctx.font = `400 ${size}px CutHeadline, Impact, sans-serif`; ctx.fillStyle = color; ctx.fillText(t, x, y, wide); };
function tower(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 142); g.addColorStop(0, "#2d3f66"); g.addColorStop(1, "#d98a4e"); ctx.fillStyle = g; ctx.fillRect(0, 0, 236, 142);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = "#4b3d4e"; ctx.fillRect(140 + i * 11, 122 - (i * 7) % 16, 9, 40); } // little houses, and what he wants to put on top of them
  ctx.fillStyle = "#e9e2cf"; ctx.beginPath(); ctx.moveTo(172, 142); ctx.lineTo(172, 34); ctx.lineTo(178, 16); ctx.lineTo(186, 30); ctx.lineTo(202, 30); ctx.lineTo(210, 16); ctx.lineTo(216, 34); ctx.lineTo(216, 142); ctx.fill(); ctx.fillStyle = "#6d8fb5"; for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) ctx.fillRect(177 + c * 9.5, 42 + r * 8.4, 6, 4.6); // the roof has two points, like ears
  ctx.textAlign = "left"; say(ctx, "COMING SOON!", 12, 25, 19, "#ffd166", 150); say(ctx, "CALIBAN", 12, 56, 33, "#fff", 150); say(ctx, "TOWER", 12, 87, 33, "#fff", 150); ctx.font = "900 11px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("40 STORIES OF LUXURY.", 12, 108, 150); ctx.fillStyle = "#ffe08a"; ctx.fillText("YOU CAN'T AFFORD IT.", 12, 126, 150);
}
function water(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 142); g.addColorStop(0, "#0f6f8f"); g.addColorStop(1, "#8fe3ee"); ctx.fillStyle = g; ctx.fillRect(0, 0, 236, 142); const v = pic("assets/items/water_vial.png"); if (v) { ctx.save(); ctx.translate(196, 78); ctx.rotate(0.16); ctx.drawImage(v, -52, -56, 104, 112); ctx.restore(); }
  ctx.textAlign = "left"; say(ctx, "CALIBAN", 12, 40, 34, "#fff", 140); say(ctx, "WATER", 12, 74, 34, "#fff", 140); ctx.font = "900 11.5px Inter, sans-serif"; ctx.fillStyle = "#08303c"; ctx.fillText("THE ONLY CLEAN WATER", 12, 98, 145); ctx.fillText("IN TOWN.", 12, 112, 145); ctx.fillStyle = "#a3160f"; ctx.fillText("WE MADE SURE OF IT.", 12, 130, 145);
}
