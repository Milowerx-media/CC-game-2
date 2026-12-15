// Full-Color Feather-Phone Visual Engine:
// 1. Live animated full-color vector art showcase for all 40 scavenge items + merchant gear!
// 2. Full-color interactive City of ELLAY Map with Socrates's Pocket Warp-Beacon Teleport!
// 3. Hardware bezel analog H2O / Signal gauge!
import { CATEGORY_COLORS, ELLAY_DISTRICTS, RARITY_COLORS } from "./economy.js?v=80";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// === 1. FULL-COLOR LIVE ITEM ARTWORK RENDERER (ALL 52 BESPOKE PAINTED GAME-ART ICONS!) ===
export function drawColorItemArt(canvas, item, time = 0, itemAssets = null, isInvMode = false) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const rarityCol = item ? (RARITY_COLORS[item.rarity] || "#5ceeff") : "#38e8ff";
  const catCol = item ? (CATEGORY_COLORS[item.category] || "#38e8ff") : "#38e8ff";
  const c0 = (item && item.colors && item.colors[0]) || catCol;
  const c1 = (item && item.colors && item.colors[1]) || "#ffd166";
  const c2 = (item && item.colors && item.colors[2]) || "#233245";

  // Deep obsidian-cyan studio CRT backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 12, W * 0.5, H * 0.5, W * 0.65);
  bg.addColorStop(0, isInvMode ? "rgba(24, 96, 124, 0.42)" : `${c0}32`);
  bg.addColorStop(0.55, "rgba(10, 25, 38, 0.94)");
  bg.addColorStop(1, "rgba(6, 15, 24, 0.99)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Fine CRT horizontal scanlines inside stage
  ctx.fillStyle = "rgba(86, 212, 255, 0.035)";
  for (let sy = 4; sy < H; sy += 4) {
    ctx.fillRect(0, sy, W, 1);
  }

  // Glowing 3D Holographic Pedestal Base (prominent glowing disc in INV mode, subtle ring in TRADE mode)
  ctx.save();
  const pedY = H * 0.84;
  if (isInvMode) {
    // Upward cyan holographic projection cone
    const cone = ctx.createLinearGradient(0, pedY, 0, H * 0.22);
    cone.addColorStop(0, "rgba(74, 232, 248, 0.30)");
    cone.addColorStop(0.5, "rgba(74, 232, 248, 0.08)");
    cone.addColorStop(1, "rgba(74, 232, 248, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - W * 0.24, pedY);
    ctx.lineTo(W * 0.5 - W * 0.34, H * 0.18);
    ctx.lineTo(W * 0.5 + W * 0.34, H * 0.18);
    ctx.lineTo(W * 0.5 + W * 0.24, pedY);
    ctx.closePath();
    ctx.fill();

    // Glowing holographic pedestal disc
    const discGrad = ctx.createRadialGradient(W * 0.5, pedY, 6, W * 0.5, pedY, W * 0.28);
    discGrad.addColorStop(0, "rgba(140, 248, 255, 0.55)");
    discGrad.addColorStop(0.55, "rgba(44, 180, 210, 0.28)");
    discGrad.addColorStop(1, "rgba(12, 42, 62, 0.05)");
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, pedY, W * 0.28, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#62f0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, pedY, W * 0.25, 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(98, 240, 255, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, pedY + 4, W * 0.31, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Curved 360° holographic rotation arrows flanking the item (TRADE inspector!)
    const rArc = Math.min(W, H) * 0.38;
    const pulse = 0.52 + Math.sin(time * 2.6) * 0.18;
    ctx.strokeStyle = `rgba(94, 216, 232, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    // Left curved arc
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.48, rArc, Math.PI * 0.72, Math.PI * 1.28);
    ctx.stroke();
    // Right curved arc
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.48, rArc, -Math.PI * 0.28, Math.PI * 0.28);
    ctx.stroke();
    // Arrowheads
    const drawTip = (ang, dir) => {
      const tx = W * 0.5 + Math.cos(ang) * rArc;
      const ty = H * 0.48 + Math.sin(ang) * rArc;
      ctx.fillStyle = `rgba(110, 232, 245, ${(pulse + 0.15).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + Math.cos(ang + dir * 2.1) * 7, ty + Math.sin(ang + dir * 2.1) * 7);
      ctx.lineTo(tx + Math.cos(ang + dir * 1.0) * 7, ty + Math.sin(ang + dir * 1.0) * 7);
      ctx.closePath();
      ctx.fill();
    };
    drawTip(Math.PI * 1.28, -1);
    drawTip(Math.PI * 0.28, -1);

    ctx.strokeStyle = `${rarityCol}40`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, pedY + 3, W * 0.26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ambient floating holo-particles
  for (let i = 0; i < 10; i++) {
    const a = time * 0.75 + i * 1.24;
    const px = W * 0.5 + Math.cos(a) * (W * 0.30 + (i % 3) * 10);
    const py = H * 0.46 + Math.sin(a * 1.25 + i) * (H * 0.26);
    ctx.fillStyle = i % 2 === 0 ? "rgba(92, 238, 255, 0.45)" : `${c1}66`;
    ctx.beginPath();
    ctx.arc(px, py, 1.3 + (i % 2) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const artKey = item ? (item.art || item.id) : "water_vial";
  const realImg = itemAssets && (itemAssets[artKey] || (item ? null : itemAssets.water_vial));

  // Gentle 3D-like float & subtle inspection tilt
  const bob = Math.sin(time * 2.3) * 4;
  const tilt = Math.sin(time * 1.35) * 0.04;

  // Soft studio pedestal shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
  ctx.beginPath();
  ctx.ellipse(W * 0.5, pedY + 1, (isInvMode ? 52 : 44) - bob * 0.6, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (realImg && realImg.complete && realImg.naturalWidth > 0) {
    const drawSize = Math.min(W * 0.68, H * 0.78);
    ctx.save();
    ctx.translate(W * 0.5, H * 0.46 + bob);
    ctx.rotate(tilt);
    ctx.shadowColor = `${rarityCol}66`;
    ctx.shadowBlur = 18;
    ctx.drawImage(realImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  } else if (!item) {
    drawWaterVialHero(ctx, W * 0.5, H * 0.46, 1.12, time);
  } else {
    ctx.save();
    ctx.translate(W * 0.5, H * 0.46 + bob);
    ctx.rotate(tilt);
    drawSpecificItem(ctx, artKey, c0, c1, c2, time);
    ctx.restore();
  }

  // Crisp Rarity corner pill
  if (item && item.rarity) {
    ctx.save();
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "left";
    const tag = item.rarity.toUpperCase();
    const tw = ctx.measureText(tag).width + 16;
    ctx.fillStyle = "rgba(7, 18, 28, 0.90)";
    ctx.strokeStyle = rarityCol;
    ctx.lineWidth = 1.4;
    roundRect(ctx, 10, 10, tw, 21, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rarityCol;
    ctx.fillText(tag, 18, 24);
    ctx.restore();
  }
}

export function drawWaterVialHero(ctx, cx, cy, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Outer cyan aura
  const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
  aura.addColorStop(0, "rgba(56, 232, 255, 0.45)");
  aura.addColorStop(1, "rgba(56, 232, 255, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();

  // Cork / brass stopper
  ctx.fillStyle = "#c9894b";
  roundRect(ctx, -11, -46, 22, 13, 3);
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-14, -35, 28, 6);

  // Glass vial cylinder
  ctx.fillStyle = "rgba(180, 240, 255, 0.16)";
  ctx.strokeStyle = "#b8f4ff";
  ctx.lineWidth = 2.5;
  roundRect(ctx, -17, -29, 34, 72, 14);
  ctx.fill();
  ctx.stroke();

  // Glowing pure blue-cyan water fill with animated wave
  const wave = Math.sin(time * 4) * 2.5;
  const wGrad = ctx.createLinearGradient(0, -10, 0, 40);
  wGrad.addColorStop(0, "#5ceeff");
  wGrad.addColorStop(0.6, "#14a8e8");
  wGrad.addColorStop(1, "#0b5c9e");
  ctx.fillStyle = wGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -8 + wave);
  ctx.quadraticCurveTo(0, -13 - wave, 14, -8 + wave);
  ctx.lineTo(14, 30);
  ctx.quadraticCurveTo(14, 40, 0, 40);
  ctx.quadraticCurveTo(-14, 40, -14, 30);
  ctx.closePath();
  ctx.fill();

  // Rising bubbles
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 4; i++) {
    const by = 32 - ((time * 24 + i * 13) % 38);
    const bx = -6 + (i * 5) + Math.sin(time * 3 + i) * 2;
    ctx.beginPath();
    ctx.arc(bx, by, 2.2 - i * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Specular glass highlight
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  roundRect(ctx, -11, -22, 5, 48, 3);
  ctx.fill();

  ctx.restore();
}

function drawSpecificItem(ctx, art, c0, c1, c2, time) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (art) {
    case "desk_fan": {
      // Base & neck
      ctx.fillStyle = c2;
      roundRect(ctx, -28, 32, 56, 14, 6);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.fillRect(-7, 6, 14, 28);
      // Outer fan cage
      ctx.strokeStyle = c1;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -14, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(30, 58, 66, 0.55)";
      ctx.fill();
      // Spinning blades
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(time * 4.5);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = c0;
        ctx.beginPath();
        ctx.ellipse(15, 0, 15, 7, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "duct_tape": {
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.ellipse(0, 4, 42, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b8c7d8";
      ctx.beginPath();
      ctx.ellipse(0, -4, 42, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.ellipse(0, -4, 19, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Peeled tape strip
      ctx.fillStyle = "#cdd9e6";
      ctx.beginPath();
      ctx.moveTo(30, 10);
      ctx.lineTo(54, 24);
      ctx.lineTo(44, 34);
      ctx.lineTo(20, 18);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "toaster": {
      ctx.fillStyle = c0;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 3;
      roundRect(ctx, -44, -22, 88, 56, 16);
      ctx.fill();
      ctx.stroke();
      // Chrome specular sheen
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      roundRect(ctx, -34, -14, 68, 12, 6);
      ctx.fill();
      // Glowing heating slots
      ctx.fillStyle = "#222";
      roundRect(ctx, -28, -28, 56, 8, 3);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.globalAlpha = 0.7 + Math.sin(time * 5) * 0.25;
      ctx.fillRect(-22, -26, 44, 4);
      ctx.globalAlpha = 1;
      // Lever & dial
      ctx.fillStyle = c1;
      roundRect(ctx, 42, -4, 12, 10, 3);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(-26, 16, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "typewriter": {
      // Paper sheet sticking out top
      ctx.fillStyle = c2;
      ctx.fillRect(-26, -50, 52, 34);
      ctx.fillStyle = "#8a99aa";
      ctx.fillRect(-18, -42, 36, 3);
      ctx.fillRect(-18, -34, 28, 3);
      // Roller bar
      ctx.fillStyle = "#161b22";
      roundRect(ctx, -46, -24, 92, 12, 5);
      ctx.fill();
      // Body
      ctx.fillStyle = c0;
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -48, -14, 96, 52, 10);
      ctx.fill();
      ctx.stroke();
      // Brass keys
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 7; k++) {
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.arc(-30 + k * 10 + (r % 2) * 3, 2 + r * 11, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case "coffee_pot": {
      // Handle
      ctx.strokeStyle = c2;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(24, -4, 18, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      // Glass globe
      ctx.fillStyle = "rgba(139, 228, 255, 0.25)";
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-2, 8, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dark coffee inside
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(-2, 10, 26, 0.15, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();
      // Red collar & lid
      ctx.fillStyle = c2;
      roundRect(ctx, -20, -34, 36, 16, 4);
      ctx.fill();
      break;
    }

    case "wrench": {
      ctx.save();
      ctx.rotate(-0.6);
      ctx.fillStyle = c0;
      roundRect(ctx, -48, -9, 78, 18, 6);
      ctx.fill();
      ctx.fillStyle = c1;
      roundRect(ctx, 18, -22, 24, 44, 5);
      ctx.fill();
      ctx.fillStyle = "#0b1420";
      ctx.fillRect(28, -9, 18, 18);
      ctx.fillStyle = c2;
      ctx.fillRect(10, -14, 10, 28);
      ctx.restore();
      break;
    }

    case "oil_can": {
      // Spout
      ctx.strokeStyle = c1;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(28, -44);
      ctx.stroke();
      // Body dome
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.moveTo(-34, 34);
      ctx.lineTo(-28, -6);
      ctx.quadraticCurveTo(0, -24, 28, -6);
      ctx.lineTo(34, 34);
      ctx.closePath();
      ctx.fill();
      // Label stripe
      ctx.fillStyle = c1;
      ctx.fillRect(-30, 10, 60, 10);
      // Handle
      ctx.strokeStyle = c2;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-30, 10, 14, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      break;
    }

    case "alarm_clock": {
      // Twin golden bells
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(-26, -30, 13, Math.PI * 0.8, Math.PI * 2.1);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(26, -30, 13, Math.PI * 0.9, Math.PI * 2.2);
      ctx.fill();
      // Clock body
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, 4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 4, 26, 0, Math.PI * 2);
      ctx.fill();
      // Hands
      ctx.strokeStyle = "#1b2430";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -14);
      ctx.moveTo(0, 4);
      ctx.lineTo(14, 10);
      ctx.stroke();
      break;
    }

    case "aluminum_can": {
      const grad = ctx.createLinearGradient(-24, 0, 24, 0);
      grad.addColorStop(0, c2);
      grad.addColorStop(0.45, c0);
      grad.addColorStop(0.75, "#ffffff");
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      roundRect(ctx, -24, -36, 48, 72, 10);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-24, -12, 48, 22);
      break;
    }

    case "copper_spool": {
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.ellipse(0, 28, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Copper wire winds
      for (let y = -22; y <= 20; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? c0 : c1;
        roundRect(ctx, -25, y, 50, 5, 2);
        ctx.fill();
      }
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.ellipse(0, -26, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#131b26";
      ctx.beginPath();
      ctx.ellipse(0, -26, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "spark_plug": {
      ctx.save();
      ctx.rotate(0.45);
      ctx.fillStyle = c2;
      roundRect(ctx, -8, -46, 16, 14, 3);
      ctx.fill();
      ctx.fillStyle = c0;
      roundRect(ctx, -12, -32, 24, 38, 4);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-12, -20, 24, 5);
      ctx.fillRect(-12, -10, 24, 5);
      ctx.fillStyle = c2;
      roundRect(ctx, -16, 6, 32, 14, 3);
      ctx.fill();
      roundRect(ctx, -10, 20, 20, 20, 2);
      ctx.fill();
      // Electric spark at tip!
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.lineTo(-5, 48);
      ctx.lineTo(5, 50);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "spray_paint": {
      ctx.fillStyle = c2;
      roundRect(ctx, -22, -24, 44, 62, 6);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.fillRect(-22, -10, 44, 34);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 7, 11, 0, Math.PI * 2);
      ctx.fill();
      // Cap & nozzle
      ctx.fillStyle = "#dce6f2";
      roundRect(ctx, -14, -36, 28, 12, 4);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.fillRect(-5, -44, 10, 8);
      break;
    }

    case "lightbulb": {
      const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 46);
      glow.addColorStop(0, `${c0}88`);
      glow.addColorStop(1, "rgba(255, 210, 80, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -10, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, -12, 27, 0, Math.PI * 2);
      ctx.fill();
      // Filament
      ctx.strokeStyle = c1;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-7, 10);
      ctx.lineTo(-7, -14);
      ctx.lineTo(0, -22);
      ctx.lineTo(7, -14);
      ctx.lineTo(7, 10);
      ctx.stroke();
      // Screw base
      ctx.fillStyle = c2;
      roundRect(ctx, -13, 14, 26, 22, 4);
      ctx.fill();
      break;
    }

    case "bowling_pin": {
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.bezierCurveTo(14, -48, 12, -24, 10, -14);
      ctx.bezierCurveTo(24, 4, 24, 30, 14, 42);
      ctx.lineTo(-14, 42);
      ctx.bezierCurveTo(-24, 30, -24, 4, -10, -14);
      ctx.bezierCurveTo(-12, -24, -14, -48, 0, -48);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-10, -22, 20, 6);
      ctx.fillStyle = c2;
      ctx.fillRect(-10, -13, 20, 4);
      break;
    }

    case "radio_tube": {
      ctx.fillStyle = "rgba(92, 238, 255, 0.22)";
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -20, -42, 40, 62, 18);
      ctx.fill();
      ctx.stroke();
      // Glowing orange cathode filament
      ctx.fillStyle = c0;
      ctx.globalAlpha = 0.78 + Math.sin(time * 7) * 0.2;
      ctx.fillRect(-5, -24, 10, 32);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c2;
      roundRect(ctx, -22, 18, 44, 16, 4);
      ctx.fill();
      // Pins
      ctx.fillStyle = "#ffd166";
      for (let i = -14; i <= 14; i += 7) ctx.fillRect(i - 1.5, 34, 3, 10);
      break;
    }

    case "clockwork_gear": {
      ctx.save();
      ctx.rotate(time * 1.4);
      ctx.fillStyle = c0;
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        roundRect(ctx, -6, -42, 12, 14, 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c1;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "holotape": {
      ctx.fillStyle = c2;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -46, -28, 92, 56, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c1;
      roundRect(ctx, -38, -20, 76, 22, 4);
      ctx.fill();
      // Tape reels
      ctx.fillStyle = "#0e1a26";
      ctx.beginPath();
      ctx.arc(-18, 12, 10, 0, Math.PI * 2);
      ctx.arc(18, 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(-18, 12, 4, 0, Math.PI * 2);
      ctx.arc(18, 12, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "circuit_board": {
      ctx.fillStyle = c2;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -44, -32, 88, 64, 6);
      ctx.fill();
      ctx.stroke();
      // Gold traces
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-34, -18); ctx.lineTo(-10, -18); ctx.lineTo(-2, -6); ctx.lineTo(32, -6);
      ctx.moveTo(-34, 16); ctx.lineTo(8, 16); ctx.lineTo(18, 4); ctx.lineTo(34, 4);
      ctx.stroke();
      // Silicon chips
      ctx.fillStyle = "#19232e";
      roundRect(ctx, -18, -14, 24, 24, 3);
      ctx.fill();
      ctx.strokeStyle = c1;
      ctx.strokeRect(-18, -14, 24, 24);
      break;
    }

    case "camera_lens": {
      ctx.fillStyle = c0;
      roundRect(ctx, -44, -26, 88, 56, 8);
      ctx.fill();
      ctx.fillStyle = "#95a5b8";
      roundRect(ctx, -44, -26, 88, 14, 4);
      ctx.fill();
      ctx.fillStyle = "#ff5c4d";
      ctx.beginPath();
      ctx.arc(28, -28, 5, 0, Math.PI * 2);
      ctx.fill();
      // Iridescent lens
      ctx.fillStyle = "#161f2b";
      ctx.beginPath();
      ctx.arc(0, 4, 24, 0, Math.PI * 2);
      ctx.fill();
      const lGrad = ctx.createLinearGradient(-16, -12, 16, 20);
      lGrad.addColorStop(0, c1);
      lGrad.addColorStop(1, c2);
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.arc(0, 4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(-6, -2, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "walkie_talkie": {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(12, -24);
      ctx.lineTo(12, -52);
      ctx.stroke();
      ctx.fillStyle = c0;
      roundRect(ctx, -22, -26, 44, 68, 8);
      ctx.fill();
      // Grille
      ctx.fillStyle = c2;
      for (let y = -16; y <= 2; y += 6) ctx.fillRect(-14, y, 28, 3);
      // Amber LED screen
      ctx.fillStyle = c1;
      roundRect(ctx, -14, 12, 28, 16, 3);
      ctx.fill();
      break;
    }

    case "microscope": {
      ctx.fillStyle = c2;
      roundRect(ctx, -30, 28, 60, 12, 5);
      ctx.fill();
      ctx.strokeStyle = c0;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(10, 6, 24, -Math.PI * 0.55, Math.PI * 0.45);
      ctx.stroke();
      ctx.save();
      ctx.translate(-4, -14);
      ctx.rotate(-0.35);
      ctx.fillStyle = c0;
      roundRect(ctx, -9, -28, 18, 42, 4);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-10, -32, 20, 7);
      ctx.restore();
      ctx.fillStyle = c1;
      ctx.fillRect(-24, 12, 32, 5);
      break;
    }

    case "battery_pack": {
      ctx.fillStyle = c0;
      roundRect(ctx, -40, -24, 80, 56, 7);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-28, -34, 14, 10);
      ctx.fillStyle = "#5ceeff";
      ctx.fillRect(14, -34, 14, 10);
      // Lightning bolt
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(4, -14); ctx.lineTo(-10, 6); ctx.lineTo(2, 6);
      ctx.lineTo(-4, 24); ctx.lineTo(12, 2); ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "sonar_chip": {
      ctx.fillStyle = c2;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = c1;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      // Rotating radar sweep
      ctx.save();
      ctx.rotate(time * 2.5);
      ctx.strokeStyle = c1;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(30, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "floppy_disk": {
      ctx.fillStyle = c0;
      roundRect(ctx, -34, -34, 68, 68, 6);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-18, -34, 34, 22);
      ctx.fillStyle = c2;
      ctx.fillRect(2, -30, 8, 14);
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, -24, 2, 48, 28, 3);
      ctx.fill();
      ctx.fillStyle = "#ff5c4d";
      ctx.fillRect(-24, 2, 48, 7);
      break;
    }

    case "pocket_watch": {
      // Gold loop & crown
      ctx.strokeStyle = c0;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -40, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = c1;
      ctx.fillRect(-6, -34, 12, 8);
      // Watch casing
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, 2, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 2, 26, 0, Math.PI * 2);
      ctx.fill();
      // Animated hands
      ctx.strokeStyle = "#222";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(Math.cos(time * 2) * 16, 2 + Math.sin(time * 2) * 16);
      ctx.moveTo(0, 2);
      ctx.lineTo(0, -14);
      ctx.stroke();
      break;
    }

    case "film_reel": {
      ctx.save();
      ctx.rotate(time * 1.1);
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = c2;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#0b1420";
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 20, Math.sin(a) * 20, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "snow_globe": {
      // Glass dome
      const g = ctx.createRadialGradient(-10, -16, 6, 0, -4, 36);
      g.addColorStop(0, "rgba(255,255,255,0.65)");
      g.addColorStop(0.5, `${c0}44`);
      g.addColorStop(1, "rgba(20, 70, 110, 0.7)");
      ctx.fillStyle = g;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -6, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Miniature Ellay palm tree inside!
      ctx.strokeStyle = "#8c5a32";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(-4, 2, 2, -12);
      ctx.stroke();
      ctx.fillStyle = c1;
      for (let a = -2.4; a <= 0.6; a += 0.75) {
        ctx.beginPath();
        ctx.ellipse(2 + Math.cos(a) * 12, -12 + Math.sin(a) * 7, 11, 3.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      // Wooden pedestal base
      ctx.fillStyle = c2;
      roundRect(ctx, -30, 22, 60, 18, 6);
      ctx.fill();
      break;
    }

    case "sunglasses": {
      const grad = ctx.createLinearGradient(0, -14, 0, 16);
      grad.addColorStop(0, c2);
      grad.addColorStop(0.5, c0);
      grad.addColorStop(1, c1);
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3;
      // Left lens
      ctx.beginPath();
      ctx.moveTo(-42, -10); ctx.lineTo(-6, -10);
      ctx.quadraticCurveTo(-6, 20, -24, 20);
      ctx.quadraticCurveTo(-44, 20, -42, -10);
      ctx.fill(); ctx.stroke();
      // Right lens
      ctx.beginPath();
      ctx.moveTo(6, -10); ctx.lineTo(42, -10);
      ctx.quadraticCurveTo(44, 20, 24, 20);
      ctx.quadraticCurveTo(6, 20, 6, -10);
      ctx.fill(); ctx.stroke();
      // Bridge
      ctx.beginPath();
      ctx.moveTo(-8, -8); ctx.lineTo(8, -8);
      ctx.stroke();
      break;
    }

    case "vinyl_record": {
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.2;
      for (let r = 18; r <= 34; r += 5) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "comic_book": {
      ctx.fillStyle = c0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      roundRect(ctx, -30, -40, 60, 80, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c1;
      ctx.fillRect(-26, -36, 52, 18);
      // Starburst emblem
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 10, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, -4); ctx.lineTo(5, 8); ctx.lineTo(16, 10);
      ctx.lineTo(7, 17); ctx.lineTo(9, 28); ctx.lineTo(0, 21);
      ctx.lineTo(-9, 28); ctx.lineTo(-7, 17); ctx.lineTo(-16, 10);
      ctx.lineTo(-5, 8); ctx.closePath();
      ctx.fill();
      break;
    }

    case "compass": {
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(Math.sin(time * 2) * 0.45);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, -22); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#2b3d52";
      ctx.beginPath();
      ctx.moveTo(0, 22); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case "locket": {
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -34, 14, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.bezierCurveTo(-40, 8, -36, -24, -14, -24);
      ctx.bezierCurveTo(-4, -24, 0, -14, 0, -14);
      ctx.bezierCurveTo(0, -14, 4, -24, 14, -24);
      ctx.bezierCurveTo(36, -24, 40, 8, 0, 34);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 2, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "plasma_barrel":
    case "rifled_barrel": {
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillStyle = c2;
      roundRect(ctx, -48, -11, 96, 22, 6);
      ctx.fill();
      // Glowing plasma coils
      ctx.fillStyle = c0;
      for (let x = -28; x <= 20; x += 16) {
        roundRect(ctx, x, -16, 9, 32, 3);
        ctx.fill();
      }
      ctx.fillStyle = c1;
      ctx.fillRect(38, -7, 14, 14);
      ctx.restore();
      break;
    }

    case "brass_coil": {
      ctx.fillStyle = c2;
      roundRect(ctx, -20, -38, 40, 76, 8);
      ctx.fill();
      for (let y = -28; y <= 24; y += 12) {
        ctx.fillStyle = y % 24 === 0 ? c0 : c1;
        roundRect(ctx, -30, y, 60, 8, 4);
        ctx.fill();
      }
      break;
    }

    case "fusion_cell": {
      ctx.fillStyle = c2;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 2.5;
      roundRect(ctx, -24, -36, 48, 72, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c0;
      ctx.globalAlpha = 0.78 + Math.sin(time * 6) * 0.2;
      roundRect(ctx, -14, -22, 28, 44, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = c1;
      ctx.fillRect(-10, -44, 20, 8);
      break;
    }

    case "cram_tin": {
      ctx.fillStyle = c0;
      roundRect(ctx, -34, -24, 68, 48, 8);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.fillRect(-34, -6, 68, 16);
      ctx.fillStyle = c2;
      ctx.font = "900 13px monospace";
      ctx.textAlign = "center";
      ctx.fillText("CRAM", 0, 6);
      break;
    }

    case "canteen": {
      drawWaterVialHero(ctx, 0, 4, 1.0, time);
      break;
    }

    case "rad_tonic": {
      ctx.fillStyle = c2;
      roundRect(ctx, -12, -44, 24, 16, 4);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.moveTo(-12, -28); ctx.lineTo(12, -28);
      ctx.lineTo(30, 26); ctx.quadraticCurveTo(30, 38, 16, 38);
      ctx.lineTo(-16, 38); ctx.quadraticCurveTo(-30, 38, -30, 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 12, 13, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "stimpak": {
      ctx.save();
      ctx.rotate(-0.55);
      // Needle
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(28, 0); ctx.lineTo(52, 0);
      ctx.stroke();
      // Glass chamber
      ctx.fillStyle = c2;
      roundRect(ctx, -28, -12, 56, 24, 5);
      ctx.fill();
      ctx.fillStyle = c0;
      roundRect(ctx, -20, -8, 36, 16, 3);
      ctx.fill();
      // Plunger
      ctx.fillStyle = c1;
      ctx.fillRect(-44, -4, 16, 8);
      ctx.fillRect(-48, -12, 6, 24);
      ctx.restore();
      break;
    }

    case "kevlar_plate":
    case "shield_cell":
    case "armor_vest": {
      ctx.fillStyle = c2;
      ctx.strokeStyle = c0;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(34, -24);
      ctx.lineTo(28, 16);
      ctx.quadraticCurveTo(0, 44, 0, 44);
      ctx.quadraticCurveTo(0, 44, -28, 16);
      ctx.lineTo(-34, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "purifier": {
      drawWaterVialHero(ctx, -14, 4, 0.82, time);
      ctx.fillStyle = c1;
      roundRect(ctx, 4, -24, 26, 56, 6);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.fillRect(8, -14, 18, 12);
      ctx.fillStyle = "#4ce88a";
      ctx.beginPath();
      ctx.arc(17, 16, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      drawWaterVialHero(ctx, 0, 4, 1.0, time);
      break;
    }
  }
}

// === 2. FULL-COLOR TACTICAL MAP OF THE CITY OF ELLAY! ===
export function drawEllayCityMap(canvas, mapState, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const { currentLevelIndex = 0, selectedLevelIndex = 0, completedLevels = [], teleporterUnlocked = false } = mapState;

  // 1. Tactical Dark-Slate Coastal Cartography of Ellay
  const landGrad = ctx.createLinearGradient(0, 0, W, H);
  landGrad.addColorStop(0, "#1d323e");
  landGrad.addColorStop(0.5, "#152836");
  landGrad.addColorStop(1, "#12212f");
  ctx.fillStyle = landGrad;
  ctx.fillRect(0, 0, W, H);

  // Fine aerial city street block network (rotated suburban + downtown grids!)
  ctx.save();
  ctx.strokeStyle = "rgba(128, 198, 224, 0.09)";
  ctx.lineWidth = 1;
  for (let gx = 24; gx < W; gx += 32) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 24; gy < H; gy += 32) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }
  // Subtle diagonal downtown city blocks around Sector 07 & Eastside
  ctx.strokeStyle = "rgba(175, 225, 245, 0.08)";
  for (let k = -6; k < 16; k++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.14 + k * 28, H * 0.25);
    ctx.lineTo(W * 0.34 + k * 28, H * 0.88);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Pacific Ocean / Ellay Bay (West & Southwest)
  const seaGrad = ctx.createLinearGradient(0, H * 0.32, W * 0.35, H);
  seaGrad.addColorStop(0, "#0b4668");
  seaGrad.addColorStop(0.55, "#0d5b80");
  seaGrad.addColorStop(1, "#08304d");
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.34);
  ctx.bezierCurveTo(W * 0.10, H * 0.44, W * 0.14, H * 0.68, W * 0.22, H * 0.82);
  ctx.bezierCurveTo(W * 0.27, H * 0.90, W * 0.32, H * 0.96, W * 0.38, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(92, 238, 255, 0.55)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.34);
  ctx.bezierCurveTo(W * 0.10, H * 0.44, W * 0.14, H * 0.68, W * 0.22, H * 0.82);
  ctx.bezierCurveTo(W * 0.27, H * 0.90, W * 0.32, H * 0.96, W * 0.38, H);
  ctx.stroke();

  // 3. Colored Dashed Tactical District Territory Polygons!
  const districtZones = [
    {
      idx: 0, fill: "rgba(56, 224, 245, 0.13)", stroke: "rgba(92, 238, 255, 0.68)",
      pts: [[0.24, 0.28], [0.58, 0.24], [0.60, 0.54], [0.46, 0.60], [0.16, 0.54]]
    },
    {
      idx: 1, fill: "rgba(69, 230, 168, 0.13)", stroke: "rgba(69, 230, 168, 0.65)",
      pts: [[0.22, 0.55], [0.48, 0.56], [0.52, 0.78], [0.28, 0.78]]
    },
    {
      idx: 2, fill: "rgba(62, 168, 255, 0.13)", stroke: "rgba(92, 200, 255, 0.65)",
      pts: [[0.10, 0.64], [0.30, 0.68], [0.34, 0.92], [0.10, 0.92]]
    },
    {
      idx: 3, fill: "rgba(255, 174, 54, 0.14)", stroke: "rgba(255, 190, 72, 0.70)",
      pts: [[0.59, 0.42], [0.89, 0.40], [0.91, 0.74], [0.57, 0.72]]
    },
    {
      idx: 4, fill: "rgba(255, 92, 122, 0.15)", stroke: "rgba(255, 110, 134, 0.72)",
      pts: [[0.60, 0.10], [0.92, 0.10], [0.91, 0.41], [0.58, 0.39]]
    }
  ];
  for (const z of districtZones) {
    const isSel = z.idx === selectedLevelIndex;
    ctx.save();
    ctx.fillStyle = z.fill;
    ctx.strokeStyle = isSel ? "#ffffff" : z.stroke;
    ctx.lineWidth = isSel ? 2.2 : 1.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    z.pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * W, py * H);
      else ctx.lineTo(px * W, py * H);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. Winding Ellay River & Glowing Golden Highway Arteries
  ctx.strokeStyle = "rgba(44, 152, 196, 0.42)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(W * 0.56, 0);
  ctx.bezierCurveTo(W * 0.61, H * 0.28, W * 0.57, H * 0.58, W * 0.62, H);
  ctx.stroke();

  // Golden Freeways (I-10 East-West, I-110 Harbor, Coastal Blvd)
  ctx.strokeStyle = "rgba(255, 198, 92, 0.58)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(W * 0.08, H * 0.49);
  ctx.quadraticCurveTo(W * 0.48, H * 0.44, W * 0.96, H * 0.53);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W * 0.47, H * 0.10);
  ctx.quadraticCurveTo(W * 0.49, H * 0.54, W * 0.34, H * 0.94);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W * 0.16, H * 0.30);
  ctx.quadraticCurveTo(W * 0.42, H * 0.66, W * 0.80, H * 0.82);
  ctx.stroke();

  // Dashed Campaign Route connecting L1 -> L2 -> L3 -> L4 -> L5
  ctx.save();
  ctx.strokeStyle = "rgba(125, 240, 255, 0.46)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ELLAY_DISTRICTS.forEach((d, idx) => {
    if (idx === 0) ctx.moveTo(d.nx * W, d.ny * H);
    else ctx.lineTo(d.nx * W, d.ny * H);
  });
  ctx.stroke();
  ctx.restore();

  // 5. Miniature Tactical Shop Landmarks right on the Ellay map!
  const landmarks = [
    { x: 0.34, y: 0.31, label: "RUSTY TAP", icon: "🍺", col: "#ffae36" },
    { x: 0.21, y: 0.50, label: "METRO SUPPLY", icon: "🔧", col: "#5ceeff" },
    { x: 0.50, y: 0.77, label: "SCRAP GARAGE", icon: "⚙", col: "#ffd166" },
    { x: 0.74, y: 0.77, label: "ARMORY VAULT", icon: "⚡", col: "#ff5c7a" }
  ];
  for (const lm of landmarks) {
    const lx = lm.x * W;
    const ly = lm.y * H;
    ctx.save();
    ctx.fillStyle = "rgba(9, 20, 32, 0.88)";
    ctx.strokeStyle = `${lm.col}aa`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(lx, ly - 10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(lm.icon, lx, ly - 9);
    ctx.textBaseline = "alphabetic";
    ctx.font = "900 8.5px 'JetBrains Mono', monospace";
    const lw = ctx.measureText(lm.label).width + 10;
    ctx.fillStyle = "rgba(7, 15, 24, 0.88)";
    roundRect(ctx, lx - lw * 0.5, ly + 4, lw, 14, 4);
    ctx.fill();
    ctx.strokeStyle = `${lm.col}66`;
    ctx.stroke();
    ctx.fillStyle = "#e6f5ff";
    ctx.fillText(lm.label, lx, ly + 14);
    ctx.restore();
  }

  // 6. Active Radar Sweep Ring from current district
  const curDist = ELLAY_DISTRICTS[currentLevelIndex] || ELLAY_DISTRICTS[0];
  const pingR = (time * 54) % 135;
  ctx.strokeStyle = `rgba(92, 238, 255, ${Math.max(0, 0.44 - pingR / 310)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(curDist.nx * W, curDist.ny * H, pingR, 0, Math.PI * 2);
  ctx.stroke();

  // Top Header Badges (matching tactical map mockup!)
  ctx.save();
  ctx.fillStyle = "rgba(7, 17, 27, 0.90)";
  ctx.strokeStyle = "#48d8ee";
  ctx.lineWidth = 1.4;
  roundRect(ctx, 14, 12, 242, 28, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#62f0ff";
  ctx.font = "900 11px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("CITY OF ELLAY // TACTICAL MAP", 24, 30);

  ctx.fillStyle = "#e8f6ff";
  ctx.font = "900 13px 'JetBrains Mono', monospace";
  ctx.fillText(`ELLAY DISTRICTS // ${curDist.code}`, 16, 60);

  const warpTxt = teleporterUnlocked ? "⚡ WARP-BEACON: ONLINE" : "🔒 WARP-BEACON: LOCKED";
  ctx.font = "900 10.5px 'JetBrains Mono', monospace";
  const ww = ctx.measureText(warpTxt).width + 22;
  ctx.fillStyle = teleporterUnlocked ? "rgba(10, 44, 54, 0.92)" : "rgba(48, 20, 22, 0.90)";
  ctx.strokeStyle = teleporterUnlocked ? "#38e8ff" : "#e06666";
  roundRect(ctx, W - ww - 14, 12, ww, 28, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = teleporterUnlocked ? "#7eefff" : "#ffb09c";
  ctx.fillText(warpTxt, W - ww - 3, 30);
  ctx.restore();

  // 7. Interactive Teardrop Glowing District Pin Markers (L1 – L5)!
  for (const dist of ELLAY_DISTRICTS) {
    const x = dist.nx * W;
    const y = dist.ny * H;
    const isCurrent = dist.levelIndex === currentLevelIndex;
    const isSelected = dist.levelIndex === selectedLevelIndex;
    const isCleared = completedLevels.includes(dist.levelIndex);
    const pulse = 0.85 + Math.sin(time * 5 + dist.levelIndex) * 0.15;

    if (isSelected || isCurrent) {
      const halo = ctx.createRadialGradient(x, y, 6, x, y, isSelected ? 46 : 34);
      halo.addColorStop(0, `${dist.color}88`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 46 : 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Teardrop Map Pin Shape
    ctx.save();
    ctx.fillStyle = "#0b1a28";
    ctx.strokeStyle = isSelected ? "#ffffff" : dist.color;
    ctx.lineWidth = isSelected ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.arc(x, y - 4, 19, Math.PI * 0.82, Math.PI * 0.18, false);
    ctx.lineTo(x, y + 23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright ring
    ctx.strokeStyle = dist.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y - 4, 13.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isSelected ? "#ffffff" : dist.color;
    ctx.font = "900 12.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`L${dist.levelIndex + 1}`, x, y - 3);
    ctx.textBaseline = "alphabetic";
    ctx.restore();

    if (isCleared) {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#1b1408";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 15, y - 18, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1b1408";
      ctx.font = "900 10.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText("★", x + 15, y - 14);
    }

    if (isCurrent) {
      ctx.fillStyle = "#5ceeff";
      ctx.beginPath();
      ctx.moveTo(x, y - 26 - pulse * 4);
      ctx.lineTo(x - 6.5, y - 36 - pulse * 4);
      ctx.lineTo(x + 6.5, y - 36 - pulse * 4);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp District Pill Label
    ctx.save();
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const lbl = dist.code;
    const lw = ctx.measureText(lbl).width + 14;
    ctx.fillStyle = isSelected ? "rgba(18, 42, 62, 0.96)" : "rgba(7, 16, 26, 0.88)";
    ctx.strokeStyle = isSelected ? "#ffffff" : `${dist.color}bb`;
    ctx.lineWidth = 1.3;
    roundRect(ctx, x - lw * 0.5, y + 26, lw, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSelected ? "#ffffff" : dist.color;
    ctx.fillText(lbl, x, y + 38.5);
    ctx.restore();
  }
}

// === 4. STAT SCREEN BIOMETRIC HERO PORTRAIT (CAPTAIN COCKATOO / PETRA / SOCRATES!) ===
export function drawStatHeroPortrait(canvas, assets, heroId = "cockatoo", time = 0, wornArmor = null) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const accent =
    heroId === "petra" ? "#ff6ec7" :
    heroId === "socrates" ? "#ffd166" :
    heroId === "betto" ? "#48f0d0" : "#5ceeff";

  // Dark tactical biometric grid backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, `${accent}30`);
  bg.addColorStop(0.55, "rgba(9, 24, 38, 0.96)");
  bg.addColorStop(1, "rgba(5, 14, 24, 0.99)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Fine biometric reticle grid
  ctx.strokeStyle = "rgba(86, 212, 255, 0.11)";
  ctx.lineWidth = 1;
  for (let gx = 20; gx < W; gx += 22) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 20; gy < H; gy += 22) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }

  // Biometric concentric scanner circles behind hero
  ctx.save();
  ctx.strokeStyle = "rgba(92, 238, 255, 0.18)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.47, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.47, 88, time * 0.4, time * 0.4 + Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();

  // Draw the ACTUAL ACTIVE HERO (Captain Cockatoo, Petra, or Sergeant Socrates!)
  const sheet =
    heroId === "petra" ? "petra3q" :
    heroId === "socrates" ? "socrates3q" : "hero3q";
  const breathY = Math.sin(time * 2.5) * 2.5;
  const heroScale = heroId === "socrates" ? 0.64 : heroId === "petra" ? 0.56 : 0.58;

  // Ground hologram pedestal shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H - 14, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H - 14, 60, 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (heroId === "betto") {
    const bWalk = assets && assets.npcWalk && assets.npcWalk.bluebird;
    const bStill = assets && assets.npcs && assets.npcs.bluebird;
    if (bWalk && bWalk.complete && bWalk.naturalWidth > 0) {
      const cw = bWalk.naturalWidth / 4;
      const ch = bWalk.naturalHeight / 4;
      const drawH = 195;
      const drawW = drawH * (cw / ch);
      ctx.drawImage(bWalk, 0, 1 * ch, cw, ch, W * 0.5 - drawW * 0.5, H - 10 + breathY - drawH, drawW, drawH);
    } else if (bStill && bStill.complete && bStill.naturalWidth > 0) {
      const drawH = 186;
      const drawW = drawH * (bStill.naturalWidth / bStill.naturalHeight);
      ctx.drawImage(bStill, W * 0.5 - drawW * 0.5, H - 14 + breathY - drawH, drawW, drawH);
    }
  } else if (assets && assets.drawSpriteFrame) {
    const drawn = assets.drawSpriteFrame(ctx, sheet, "idle", W * 0.5, H - 14 + breathY, {
      facing: 1,
      scale: heroScale
    });
    if (!drawn) {
      const fallbackSheet = heroId === "petra" ? "petra" : heroId === "socrates" ? "socrates" : "hero";
      assets.drawSpriteFrame(ctx, fallbackSheet, "idle", W * 0.5, H - 14 + breathY, {
        facing: 1,
        scale: heroScale * 0.92
      });
    }
  }

  // Show equipped 3D tactical armor right on the biometric hero portrait!
  if (wornArmor && wornArmor.durability > 0 && assets && assets.items) {
    const armImg = assets.items[wornArmor.art || "armor_vest"] || assets.items.armor_vest || assets.items.kevlar_plate;
    if (armImg && armImg.complete && armImg.naturalWidth > 0) {
      const aw = heroId === "socrates" ? 78 : 70;
      const ah = aw * (armImg.naturalHeight / armImg.naturalWidth);
      const ay = (heroId === "socrates" ? H - 118 : H - 122) + breathY;
      ctx.save();
      ctx.shadowColor = wornArmor.trim || "#5ceeff";
      ctx.shadowBlur = 10;
      ctx.drawImage(armImg, W * 0.5 - aw * 0.5, ay, aw, ah);
      ctx.restore();
    }
  }

  // Sweeping biometric scanner line
  const scanY = ((time * 48) % (H + 24)) - 12;
  const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
  scanGrad.addColorStop(0, "rgba(92, 238, 255, 0)");
  scanGrad.addColorStop(0.5, `${accent}44`);
  scanGrad.addColorStop(1, "rgba(92, 238, 255, 0)");
  ctx.fillStyle = scanGrad;
  ctx.fillRect(0, scanY - 12, W, 24);

  // Glowing Tactical HUD Corner Brackets
  const m = 10;
  const arm = 18;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(m, m + arm); ctx.lineTo(m, m); ctx.lineTo(m + arm, m);
  // Top-right
  ctx.moveTo(W - m - arm, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + arm);
  // Bottom-left
  ctx.moveTo(m, H - m - arm); ctx.lineTo(m, H - m); ctx.lineTo(m + arm, H - m);
  // Bottom-right
  ctx.moveTo(W - m - arm, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - arm);
  ctx.stroke();

  // Top-right biometric ID badge
  ctx.fillStyle = "rgba(7, 17, 28, 0.85)";
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = 1.2;
  roundRect(ctx, W - 78, 12, 64, 18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = "900 9px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("BIO-SYNC", W - 46, 24);
}

export function hitTestEllayMap(canvas, clientX, clientY) {
  if (!canvas) return -1;
  const rect = canvas.getBoundingClientRect();
  const px = ((clientX - rect.left) / rect.width) * canvas.width;
  const py = ((clientY - rect.top) / rect.height) * canvas.height;
  for (const dist of ELLAY_DISTRICTS) {
    const dx = px - dist.nx * canvas.width;
    const dy = py - dist.ny * canvas.height;
    if (dx * dx + dy * dy <= 34 * 34) {
      return dist.levelIndex;
    }
  }
  return -1;
}

// === 3. COLORFUL BEZEL ANALOG WATER / RADS GAUGE ===
export function drawPhoneRadsGauge(canvas, time = 0, vials = 45) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const r = Math.min(W, H) * 0.44;

  // Dial face
  ctx.fillStyle = "#f4ebd6";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3c3429";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Colorful arc zones (cyan water -> emerald -> amber -> red)
  const zones = [
    { a0: Math.PI * 0.75, a1: Math.PI * 1.25, col: "#25b8e8" },
    { a0: Math.PI * 1.25, a1: Math.PI * 1.65, col: "#44cc77" },
    { a0: Math.PI * 1.65, a1: Math.PI * 2.0, col: "#f59e0b" },
    { a0: Math.PI * 2.0, a1: Math.PI * 2.25, col: "#ef4444" }
  ];
  for (const z of zones) {
    ctx.strokeStyle = z.col;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, z.a0, z.a1);
    ctx.stroke();
  }

  // Animated needle based on Water Vial reserve
  const pct = Math.min(1, vials / 150);
  const ang = Math.PI * 0.78 + pct * Math.PI * 1.42 + Math.sin(time * 3.5) * 0.04;
  ctx.strokeStyle = "#1c1917";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8));
  ctx.stroke();

  ctx.fillStyle = "#c94436";
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2b2520";
  ctx.font = "900 8px monospace";
  ctx.textAlign = "center";
  ctx.fillText("H2O", cx, cy + r * 0.55);
}
