// THE HOMEMADE GUNS (v3.0.31). Each one lies on one street, plays its own way and runs until its shots are used up (p.special = { kind, ammo }).
//   zap     lightning that jumps from villain to villain       record  spinning records that fly out, hit everybody and come back
//   bubble  floats slowly and lifts one villain off his feet   gum     rubber balls that bounce around until they land on somebody
//   frost   three icy shards that freeze                       horn    a wall of sound: short, wide, throws everybody back
// WHERE says which street has which. js/entities.js fires them, js/magic.js moves and draws the shots, js/barrels.js puts the gun in the hero's hand.
import { sound } from "./audio.js?v=551";

export const GUNS = {
  zap: { name: "TESLA ZAPPER", desc: "Lightning that jumps from one to the next.", ammo: 60, wait: 0.24, glow: "120,220,255", color: "#8fe6ff" },
  record: { name: "VINYL SLINGER", desc: "The records always come back. So does Mile Zero.", ammo: 34, wait: 0.42, glow: "255,120,170", color: "#ff7ab0" },
  bubble: { name: "BUBBLE CANNON", desc: "Up, up and away. They float, you punch.", ammo: 34, wait: 0.34, glow: "150,240,255", color: "#b8f4ff" },
  gum: { name: "GUMBALL LAUNCHER", desc: "Bounces off everything until it finds somebody.", ammo: 60, wait: 0.2, glow: "255,200,90", color: "#ffcf5c" },
  frost: { name: "FROSTBITER", desc: "Freeze them solid. Then make cubes.", ammo: 40, wait: 0.36, glow: "170,230,255", color: "#cdf3ff" },
  horn: { name: "BOOM HORN", desc: "One note clears the street.", ammo: 26, wait: 0.55, glow: "255,170,70", color: "#ffb45c" }
};
export const WHERE = { 0: ["gum", "zap"], 1: ["bubble", "frost"], 2: ["record", "horn"], 3: ["zap", "gum"], 4: ["frost", "record"], 5: ["horn", "bubble"], 6: ["zap", "record", "horn"] };
const pics = {}; export const gunPic = (k) => { if (!pics[k]) { pics[k] = new Image(); pics[k].src = `assets/guns/${k}.webp?v=551`; } const i = pics[k]; return i.complete && i.naturalWidth > 0 ? i : null; };
export const isGun = (k) => Boolean(GUNS[k]);
export function takeGun(p, k) { p.special = { kind: k, ammo: GUNS[k].ammo, full: GUNS[k].ammo }; gunPic(k); }

// Called by the hero when he pulls the trigger. x, y = the end of the gun, a = which way it points.
export function fireGun(p, shots, fx, x, y, a, dmg) {
  const g = p.special, G = GUNS[g.kind], base = { friendly: true, isBullet: true, special: g.kind, magic: g.kind, color: G.color, seed: Math.random(), gravity: 0, x, y }, push = (o) => shots.push({ ...base, ...o }), v = (s, b = a) => ({ vx: Math.cos(b) * s, vy: Math.sin(b) * s });
  if (--g.ammo <= 0) { p.special = null; fx.addPopup(p.footX, p.y - 30, "OUT OF AMMO", "#c9c4e8", 14); } p.shootCooldown = G.wait * (p.rapidTimer > 0 ? 0.6 : 1); const pow = p.megaTimer > 0 ? 2 : 1;
  if (g.kind === "zap") push({ ...v(1), r: 6, damage: 0, life: 0.05, zap: { a, dmg: (dmg + 1) * pow } });
  else if (g.kind === "record") push({ ...v(820), r: 17, damage: (dmg + 1) * pow, life: 2.4, pierceLeft: 99, hitIds: new Set(), owner: p, out: 0.42 });
  else if (g.kind === "bubble") push({ ...v(430), r: 21, damage: pow, life: 2.6 });
  else if (g.kind === "gum") for (const d of [-0.05, 0.08]) push({ ...v(680 + Math.random() * 120, a + d), r: 10, damage: dmg * pow, life: 2.6, bounce: 7, hue: Math.floor(Math.random() * 6) });
  else if (g.kind === "frost") for (const d of [-0.12, 0, 0.12]) push({ ...v(900, a + d), r: 9, damage: dmg * pow, life: 0.75, pierceLeft: 1, hitIds: new Set() });
  else push({ ...v(620), r: 26, damage: (dmg + 1) * pow, life: 0.46, pierceLeft: 99, hitIds: new Set() });
  p.scaleX = 0.88; p.scaleY = 1.09; sound.playGadget(g.kind); fx.addMagic(g.kind === "horn" ? "star" : g.kind === "zap" ? "spark" : "wind", x, y, 58, 0.14);
}

// One frame of flight. targets = { id, x, y } of everybody who could be hit.
export function moveGun(pr, dt, targets, shots, fx) {
  pr.age = (pr.age || 0) + dt;
  if (pr.zap) { // hop from one to the next; a tiny shot on each of them does the damage
    let x = pr.x, y = pr.y, a = pr.zap.a, reach = 560, path = [[x, y]]; const seen = new Set();
    for (let i = 0; i < 5; i++) { let best = null, bd = reach; for (const t of targets || []) { if (seen.has(t.id)) continue; const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy); if (i === 0 && d > 60 && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a))) > 0.6) continue; if (d < bd) { bd = d; best = t; } } if (!best) break; seen.add(best.id); path.push([best.x, best.y]); x = best.x; y = best.y; reach = 300; shots.push({ friendly: true, isBullet: true, x, y, vx: Math.cos(a), vy: 0, r: 14, damage: pr.zap.dmg, life: 0.06, color: "#8fe6ff", gravity: 0, unseen: true, stun: 0.5 }); }
    if (path.length < 2) path.push([pr.x + Math.cos(a) * 330, pr.y + Math.sin(a) * 330]); fx.arcs = fx.arcs || []; fx.arcs.push({ path, t: 0 }); pr.zap = null; pr.life = 0; return;
  }
  if (pr.special === "record") {
    if (pr.out > 0) { pr.out -= dt; if (pr.out <= 0) { pr.hitIds.clear(); pr.back = true; } }
    else if (pr.owner) { const o = pr.owner, dx = o.footX - pr.x, dy = o.footY - o.h * 0.6 - pr.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 7); pr.vx += (dx / d * 940 - pr.vx) * k; pr.vy += (dy / d * 940 - pr.vy) * k; if (d < 44) { pr.life = 0; sound.playPickup(false); if (o.special && o.special.kind === "record") o.special.ammo = Math.min(o.special.full, o.special.ammo + 0.5); } }
  } else if (pr.special === "bubble") { const k = Math.max(0, 1 - dt * 0.9); pr.vx *= k; pr.vy = pr.vy * k - 26 * dt + Math.sin(pr.age * 5) * 40 * dt; }
  else if (pr.special === "gum") { pr.vy += 1050 * dt; if (pr.y > 624 && pr.vy > 0) { pr.y = 624; pr.vy *= -0.86; if (--pr.bounce < 0) pr.life = 0; else sound.playGadget("boing"); } if (pr.y < 60 && pr.vy < 0) pr.vy *= -1; }
  else if (pr.special === "horn") { pr.r += dt * 170; const k = Math.max(0, 1 - dt * 1.6); pr.vx *= k; pr.vy *= k; }
}
// What it does to the villain, on top of the damage
export function gunHit(pr, en, fx) {
  if (en.dead) return;
  if (pr.stun) en.applyStatus("stun", pr.stun); else if (pr.special === "frost") en.applyStatus("freeze", 2.4);
  else if (pr.special === "bubble") { en.applyStatus("stun", 2.6); en.bubbled = 2.4; en.vy = -330; en.onGround = false; }
  else if (pr.special === "horn") { en.applyStatus("stun", 0.9); en.repulseVx = Math.sign(pr.vx || 1) * 760; en.vy = -320; en.onGround = false; } void fx;
}

export function drawGunShot(c, pr, time) {
  const k = pr.special; c.save(); c.translate(pr.x, pr.y);
  if (k === "record") { c.rotate(pr.age * 22); const g = c.createRadialGradient(-5, -5, 2, 0, 0, 20); g.addColorStop(0, "#4a4650"); g.addColorStop(1, "#0d0b10"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 0.8; for (const r of [17, 14, 11]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 19, -0.3, 0.15); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 19, 2.84, 3.29); c.fill(); c.fillStyle = "#ff5c8a"; c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.fill(); c.fillStyle = "#ffd166"; c.fillRect(-5, -2.6, 10, 1.6); c.fillStyle = "#0d0b10"; c.beginPath(); c.arc(0, 0, 1.6, 0, 7); c.fill(); }
  else if (k === "bubble") { const s = pr.r * Math.min(1, 0.4 + pr.age * 4), w = 1 + Math.sin(time * 9 + pr.seed * 9) * 0.06; bubble(c, s, w); }
  else if (k === "gum") { const col = ["#ff5c5c", "#ffd23f", "#5cd6ff", "#7ee06b", "#ff8fd0", "#ff9f43"][pr.hue], g = c.createRadialGradient(-3, -4, 1, 0, 0, pr.r); g.addColorStop(0, "#fff"); g.addColorStop(0.3, col); g.addColorStop(1, "rgba(60,20,30,1)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, pr.r, 0, 7); c.fill(); }
  else if (k === "frost") { c.rotate(Math.atan2(pr.vy, pr.vx)); const g = c.createLinearGradient(-34, 0, 18, 0); g.addColorStop(0, "rgba(160,230,255,0)"); g.addColorStop(1, "#f4fdff"); c.fillStyle = g; c.beginPath(); c.moveTo(20, 0); c.lineTo(-2, -7); c.lineTo(-36, 0); c.lineTo(-2, 7); c.fill(); c.strokeStyle = "#8fdcff"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(20, 0); c.lineTo(-2, -7); c.lineTo(-2, 7); c.closePath(); c.stroke(); }
  else if (k === "horn") { c.rotate(Math.atan2(pr.vy, pr.vx)); const f = Math.min(1, pr.life / 0.3); c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,${200 - i * 25},${120 - i * 20},${f * (0.85 - i * 0.18)})`; c.lineWidth = 7 - i * 1.3; c.beginPath(); c.arc(-pr.r * 1.1 - i * 17, 0, pr.r * 1.25, -0.75, 0.75); c.stroke(); } }
  c.restore();
}
function bubble(c, r, w = 1) { c.scale(w, 2 - w); const g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.5, "rgba(170,235,255,.16)"); g.addColorStop(0.85, "rgba(255,170,235,.3)"); g.addColorStop(1, "rgba(150,240,255,.8)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.45, r * 0.2, r * 0.11, -0.7, 0, 7); c.fill(); }
export function drawBubbled(c, en, time) { if (!(en.bubbled > 0)) return; c.save(); c.translate(en.cx, en.cy + 4); bubble(c, Math.max(en.w, en.h) * 0.72, 1 + Math.sin(time * 6) * 0.04); c.restore(); }
export function drawArcs(c, fx, dt = 1 / 60) {
  if (!fx.arcs || !fx.arcs.length) return; c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "round";
  for (const A of fx.arcs) { A.t += dt; const f = 1 - A.t / 0.16; if (f <= 0) continue; for (const [w, col] of [[11, `rgba(70,160,255,${f * 0.35})`], [4.5, `rgba(140,225,255,${f * 0.9})`], [1.8, `rgba(255,255,255,${f})`]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); A.path.forEach(([x, y], i) => { if (!i) { c.moveTo(x, y); return; } const [px, py] = A.path[i - 1], n = Math.max(3, Math.hypot(x - px, y - py) / 34 | 0); for (let q = 1; q <= n; q++) { const j = q < n ? 26 : 0; c.lineTo(px + (x - px) * q / n + (Math.random() - 0.5) * j, py + (y - py) * q / n + (Math.random() - 0.5) * j); } }); c.stroke(); } }
  c.restore(); fx.arcs = fx.arcs.filter((A) => A.t < 0.16);
}
// The gun in the hero's hand, over the painted one. x, y = the end of the painted gun.
export function drawHeld(c, p, x, y, dir, rot, len, time) {
  const g = p.special, im = g && gunPic(g.kind); if (!im) return 0; const w = len * 1.62, h = w * im.naturalHeight / im.naturalWidth; if (g.ammo < 5 && Math.sin(time * 22) > 0.4) return 0;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(Math.max(-0.75, Math.min(0.75, rot))); const q = c.createRadialGradient(0, 0, 2, 0, 0, len); q.addColorStop(0, `rgba(${GUNS[g.kind].glow},.4)`); q.addColorStop(1, `rgba(${GUNS[g.kind].glow},0)`); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = q; c.fillRect(-len, -len, len * 2, len * 2); c.restore(); c.drawImage(im, -w * 0.62, -h * 0.5, w, h); c.restore(); return len * 0.5;
}
