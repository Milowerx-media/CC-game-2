import { hiPic, hiCell } from "./hires.js?v=579";
import { drawHeld } from "./arsenal.js?v=579";
// What you picked up, bolted onto the front of the gun: six glowing barrels (painted with Gemini). v3.0.20
const CW = 400, CH = 230, FROM = 104;
export const BARRELS = {
  rapid: { cell: 0, glow: "92,220,255", name: "TRIPLE BLASTER", desc: "Three barrels. Three sparks at once, and they bend toward trouble." },
  mega: { cell: 1, glow: "255,150,50", name: "POWER CANNON", desc: "A spinning star that hits twice as hard." },
  flame: { cell: 2, glow: "80,190,255", up: 42, name: "MIST BLASTER", desc: "Hold fire and roll out the blue mist." },
  gold: { cell: 3, glow: "255,214,90", name: "GOLDEN PHOENIX CANNON", desc: "You found every relic. It throws a phoenix. Yours for good." },
  rifle1: { cell: 4, glow: "255,80,60", name: "RIFLED BARREL", desc: "Stronger shots, for good." },
  rifle2: { cell: 5, glow: "255,80,60", name: "HEAVY RIFLED BARREL", desc: "Even stronger shots, for good." }
};
let img = null;
export const barrelArt = () => { if (!img) { img = hiPic("assets/gun_barrels.webp?v=579"); } return img.complete && img.naturalWidth > 0 ? img : null; };
export function barrelOf(p) {
  if (p && p.special) return "special";
  if (!p || p.bazookaAmmo > 0) return null;
  return p.flamethrowerTimer > 0 ? "flame" : p.megaTimer > 0 ? "mega" : p.rapidTimer > 0 ? "rapid" : p.hasGoldenCannon ? "gold" : p.bonusDamage >= 2 ? "rifle2" : p.bonusDamage >= 1 ? "rifle1" : null;
}

// x, y = the end of the painted gun. dir = facing. len = how long the new barrel is. Returns how far the muzzle moved.
export function drawBarrel(ctx, p, x, y, dir, rot, len, time) {
  if (p.special) return drawHeld(ctx, p, x, y, dir, rot, len, time);
  const kind = barrelOf(p), a = p.barrelFx || (p.barrelFx = { kind: null, at: -9 });
  if (kind !== a.kind) { a.kind = kind; a.at = time; }
  const pic = barrelArt(); if (!kind || !pic) return 0;
  const B = BARRELS[kind], born = Math.min(1, Math.max(0, (time - a.at) / 0.32)), pop = born < 1 ? 1 + Math.sin(born * Math.PI) * 0.45 : 1, k = len / (CW - FROM), h = CH * k, left = kind === "rapid" ? p.rapidTimer : kind === "mega" ? p.megaTimer : kind === "flame" ? p.flamethrowerTimer : 99;
  const pulse = 0.55 + Math.sin(time * 6) * 0.2 + (1 - born) * 0.9;
  if (left < 2.5 && Math.sin(time * 22) > 0.35) return 0; // about to run out: it flickers
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * pop, pop); ctx.rotate(Math.max(-0.75, Math.min(0.75, rot)));
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.scale(1, 0.62);
  const g = ctx.createRadialGradient(len * 0.45, 0, 2, len * 0.45, 0, len * 0.85); g.addColorStop(0, `rgba(${B.glow},${0.55 * pulse})`); g.addColorStop(1, `rgba(${B.glow},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(len * 0.45, 0, len * 0.85, 0, 7); ctx.fill(); ctx.restore();
  ctx.imageSmoothingQuality = "high";
  const put = () => ctx.drawImage(pic, ...hiCell(pic, B.cell % 3 * CW + FROM, (B.cell / 3 | 0) * CH, CW - FROM, CH), -len * 0.14, -h / 2 + (B.up || 0) * k, len, h);
  put(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, 0.22 * pulse + (1 - born) * 0.8); put();
  // a glint runs along it
  const s = (time * 0.55) % 1.6; if (s < 1) { ctx.globalAlpha = Math.sin(s * Math.PI) * 0.8; ctx.fillStyle = "#fff"; const gx = len * (s * 0.8 - 0.05), r = len * 0.075; ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.22 : r, t = i * Math.PI / 4; ctx.lineTo(gx + Math.cos(t) * q, -h * 0.12 + Math.sin(t) * q); } ctx.fill(); }
  ctx.restore();
  return len * 0.8;
}
