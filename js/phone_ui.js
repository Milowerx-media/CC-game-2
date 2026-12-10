// Full-Color Feather-Phone Visual Engine:
// 1. Live animated full-color vector art showcase for all 40 scavenge items + merchant gear!
// 2. Full-color interactive City of ELLAY Map with Socrates's Pocket Warp-Beacon Teleport!
// 3. Hardware bezel analog H2O / Signal gauge!
import { CATEGORY_COLORS, ELLAY_DISTRICTS, RARITY_COLORS } from "./economy.js?v=57";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// === 1. FULL-COLOR LIVE ITEM ARTWORK RENDERER (ALL 48 BESPOKE PAINTED GAME-ART ICONS!) ===
export function drawColorItemArt(canvas, item, time = 0, itemAssets = null) {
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

  // Rich full-color holographic studio glass backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.5, W * 0.62);
  bg.addColorStop(0, `${c0}40`);
  bg.addColorStop(0.52, "rgba(14, 28, 44, 0.92)");
  bg.addColorStop(1, "rgba(6, 12, 20, 0.98)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle holographic inspection pedestal rings
  ctx.save();
  ctx.strokeStyle = `${rarityCol}4a`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.86, W * 0.34, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `${c0}88`;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.86, W * 0.21, 8, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Ambient drifting dust motes
  for (let i = 0; i < 12; i++) {
    const a = time * 0.8 + i * 1.17;
    const px = W * 0.5 + Math.cos(a) * (W * 0.32 + (i % 3) * 12);
    const py = H * 0.46 + Math.sin(a * 1.3 + i) * (H * 0.28);
    ctx.fillStyle = i % 2 === 0 ? `${c0}88` : `${c1}88`;
    ctx.beginPath();
    ctx.arc(px, py, 1.4 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const artKey = item ? (item.art || item.id) : "water_vial";
  const realImg = itemAssets && (itemAssets[artKey] || (item ? null : itemAssets.water_vial));

  // Gentle 3D-like float & subtle inspection tilt
  const bob = Math.sin(time * 2.4) * 4.5;
  const tilt = Math.sin(time * 1.4) * 0.045;

  // Soft studio pedestal shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.86, 54 - bob * 0.7, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (realImg && realImg.complete && realImg.naturalWidth > 0) {
    // Draw the ACTUAL high-detail 256x256 painted game-art item!
    const drawSize = Math.min(W * 0.74, H * 0.84);
    ctx.save();
    ctx.translate(W * 0.5, H * 0.45 + bob);
    ctx.rotate(tilt);
    ctx.shadowColor = `${rarityCol}66`;
    ctx.shadowBlur = 18;
    ctx.drawImage(realImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  } else if (!item) {
    drawWaterVialHero(ctx, W * 0.5, H * 0.46, 1.15, time);
  } else {
    ctx.save();
    ctx.translate(W * 0.5, H * 0.45 + bob);
    ctx.rotate(tilt);
    drawSpecificItem(ctx, artKey, c0, c1, c2, time);
    ctx.restore();
  }

  // Rarity corner badge
  if (item && item.rarity) {
    ctx.save();
    ctx.font = "900 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "left";
    const tag = item.rarity.toUpperCase();
    const tw = ctx.measureText(tag).width + 14;
    ctx.fillStyle = "rgba(8, 16, 26, 0.86)";
    ctx.strokeStyle = rarityCol;
    ctx.lineWidth = 1.4;
    roundRect(ctx, 10, 10, tw, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rarityCol;
    ctx.fillText(tag, 17, 23);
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

// === 2. FULL-COLOR INTERACTIVE MAP OF THE CITY OF ELLAY! ===
export function drawEllayCityMap(canvas, mapState, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const { currentLevelIndex = 0, selectedLevelIndex = 0, completedLevels = [], teleporterUnlocked = false } = mapState;

  // 1. Base sunlit coastal terrain of Ellay (vibrant full-color tactical cartography!)
  const landGrad = ctx.createLinearGradient(0, 0, W, H);
  landGrad.addColorStop(0, "#243b42");
  landGrad.addColorStop(0.45, "#1b2e3d");
  landGrad.addColorStop(1, "#1c2638");
  ctx.fillStyle = landGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle glowing map grid
  ctx.strokeStyle = "rgba(86, 212, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let gx = 40; gx < W; gx += 48) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 40; gy < H; gy += 48) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }

  // 2. Pacific Ocean / Santa Monica Bay on West & Southwest coast!
  const seaGrad = ctx.createLinearGradient(0, H * 0.35, W * 0.36, H);
  seaGrad.addColorStop(0, "#0a5a8c");
  seaGrad.addColorStop(0.55, "#0d749e");
  seaGrad.addColorStop(1, "#083d66");
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.28);
  ctx.bezierCurveTo(W * 0.14, H * 0.38, W * 0.17, H * 0.62, W * 0.25, H * 0.74);
  ctx.bezierCurveTo(W * 0.31, H * 0.84, W * 0.36, H * 0.94, W * 0.44, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Animated turquoise coastal surf contour lines
  ctx.strokeStyle = "rgba(92, 238, 255, 0.55)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.28);
  ctx.bezierCurveTo(W * 0.14, H * 0.38, W * 0.17, H * 0.62, W * 0.25, H * 0.74);
  ctx.bezierCurveTo(W * 0.31, H * 0.84, W * 0.36, H * 0.94, W * 0.44, H);
  ctx.stroke();

  ctx.strokeStyle = "rgba(125, 245, 255, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.36);
  ctx.bezierCurveTo(W * 0.11, H * 0.46, W * 0.13, H * 0.68, W * 0.20, H * 0.79);
  ctx.bezierCurveTo(W * 0.25, H * 0.88, W * 0.29, H * 0.95, W * 0.34, H);
  ctx.stroke();

  // 3. Ellay Hills & Parkland (North) — warm golden-terracotta & emerald contours
  const hillsGrad = ctx.createLinearGradient(W * 0.18, 0, W * 0.75, H * 0.34);
  hillsGrad.addColorStop(0, "rgba(76, 178, 108, 0.26)");
  hillsGrad.addColorStop(0.55, "rgba(218, 152, 68, 0.24)");
  hillsGrad.addColorStop(1, "rgba(180, 92, 74, 0.18)");
  ctx.fillStyle = hillsGrad;
  ctx.beginPath();
  ctx.moveTo(W * 0.08, 0);
  ctx.lineTo(W * 0.84, 0);
  ctx.bezierCurveTo(W * 0.78, H * 0.24, W * 0.58, H * 0.32, W * 0.36, H * 0.27);
  ctx.bezierCurveTo(W * 0.22, H * 0.24, W * 0.14, H * 0.18, W * 0.08, 0);
  ctx.closePath();
  ctx.fill();

  // Iconic "E L L A Y" hillside letters on the northern ridge!
  ctx.save();
  ctx.font = "900 13px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(255, 242, 198, 0.85)";
  ctx.textAlign = "center";
  ctx.fillText("E L L A Y   H I L L S", W * 0.45, H * 0.14);
  ctx.restore();

  // 4. Concrete ELLAY RIVER snaking from north hills to south harbor!
  ctx.strokeStyle = "rgba(56, 210, 255, 0.38)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(W * 0.56, 0);
  ctx.bezierCurveTo(W * 0.62, H * 0.25, W * 0.58, H * 0.55, W * 0.62, H);
  ctx.stroke();

  // 5. Glowing Golden Freeway Network (I-10 / I-405 / I-110)
  ctx.strokeStyle = "rgba(255, 184, 77, 0.44)";
  ctx.lineWidth = 3;
  // East-West Santa Monica Freeway
  ctx.beginPath();
  ctx.moveTo(W * 0.14, H * 0.48);
  ctx.quadraticCurveTo(W * 0.49, H * 0.44, W * 0.96, H * 0.54);
  ctx.stroke();
  // North-South Harbor Freeway
  ctx.beginPath();
  ctx.moveTo(W * 0.47, H * 0.18);
  ctx.quadraticCurveTo(W * 0.48, H * 0.55, W * 0.34, H * 0.92);
  ctx.stroke();
  // Diagonal Coast Highway
  ctx.beginPath();
  ctx.moveTo(W * 0.20, H * 0.26);
  ctx.quadraticCurveTo(W * 0.36, H * 0.62, W * 0.78, H * 0.78);
  ctx.stroke();

  // Dashed Emerald Subway Metro Line connecting Downtown <-> Subways <-> Harbor
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = "rgba(69, 230, 168, 0.65)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(W * 0.49, H * 0.45);
  ctx.lineTo(W * 0.37, H * 0.61);
  ctx.lineTo(W * 0.22, H * 0.77);
  ctx.stroke();
  ctx.restore();

  // 6. Campaign Progression Route linking all 5 Ellay Districts!
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
  ctx.lineWidth = 2.2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ELLAY_DISTRICTS.forEach((d, idx) => {
    const x = d.nx * W;
    const y = d.ny * H;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // 7. Ambient Coastal Radar Sweep Ring from active district
  const curDist = ELLAY_DISTRICTS[currentLevelIndex] || ELLAY_DISTRICTS[0];
  const pingR = ((time * 52) % 140);
  ctx.strokeStyle = `rgba(92, 238, 255, ${Math.max(0, 0.45 - pingR / 320)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(curDist.nx * W, curDist.ny * H, pingR, 0, Math.PI * 2);
  ctx.stroke();

  // Ocean & Map Labels
  ctx.save();
  ctx.font = "800 11px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(155, 236, 255, 0.75)";
  ctx.textAlign = "left";
  ctx.fillText("PACIFIC OCEAN", 16, H - 54);
  ctx.fillStyle = "rgba(155, 236, 255, 0.5)";
  ctx.fillText("ELLAY BAY", 16, H - 38);

  // Title ribbon top-left
  ctx.fillStyle = "rgba(9, 18, 30, 0.85)";
  ctx.strokeStyle = "#38e8ff";
  ctx.lineWidth = 1.5;
  roundRect(ctx, 14, 14, 248, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#5ceeff";
  ctx.font = "900 12px 'JetBrains Mono', monospace";
  ctx.fillText("CITY OF ELLAY // TACTICAL MAP", 26, 35);

  // Socrates Warp-Beacon Status Pill top-right
  const warpTxt = teleporterUnlocked ? "⚡ WARP-BEACON: ONLINE" : "🔒 WARP-BEACON: LOCKED";
  ctx.font = "900 11px 'JetBrains Mono', monospace";
  const ww = ctx.measureText(warpTxt).width + 24;
  ctx.fillStyle = teleporterUnlocked ? "rgba(10, 44, 54, 0.90)" : "rgba(42, 22, 20, 0.88)";
  ctx.strokeStyle = teleporterUnlocked ? "#38e8ff" : "#ff8c66";
  roundRect(ctx, W - ww - 14, 14, ww, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = teleporterUnlocked ? "#7eefff" : "#ffb094";
  ctx.fillText(warpTxt, W - ww - 2, 33);
  ctx.restore();

  // 8. Draw all 5 Interactive Colorful Ellay District Nodes!
  for (const dist of ELLAY_DISTRICTS) {
    const x = dist.nx * W;
    const y = dist.ny * H;
    const isCurrent = dist.levelIndex === currentLevelIndex;
    const isSelected = dist.levelIndex === selectedLevelIndex;
    const isCleared = completedLevels.includes(dist.levelIndex);
    const pulse = 0.85 + Math.sin(time * 5 + dist.levelIndex) * 0.15;

    // Selection glow halo
    if (isSelected || isCurrent) {
      const halo = ctx.createRadialGradient(x, y, 8, x, y, isSelected ? 46 : 34);
      halo.addColorStop(0, `${dist.color}88`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 46 : 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Selected target bracket reticle
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      const r = 27 + Math.sin(time * 6) * 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Main circular node badge
    ctx.fillStyle = "#0e1a28";
    ctx.strokeStyle = dist.color;
    ctx.lineWidth = isSelected ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner color icon per district
    ctx.fillStyle = dist.color;
    ctx.font = "900 13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`L${dist.levelIndex + 1}`, x, y + 1);
    ctx.textBaseline = "alphabetic";

    // Cleared Golden Star Badge!
    if (isCleared) {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#1b1408";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 15, y - 15, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1b1408";
      ctx.font = "900 11px monospace";
      ctx.fillText("★", x + 15, y - 11);
    }

    // Current Player Marker
    if (isCurrent) {
      ctx.fillStyle = "#38e8ff";
      ctx.beginPath();
      ctx.moveTo(x, y - 24 - pulse * 4);
      ctx.lineTo(x - 7, y - 35 - pulse * 4);
      ctx.lineTo(x + 7, y - 35 - pulse * 4);
      ctx.closePath();
      ctx.fill();
    }

    // District Label Pill below node
    ctx.font = "900 10.5px 'JetBrains Mono', monospace";
    const lbl = dist.code;
    const lw = ctx.measureText(lbl).width + 14;
    ctx.fillStyle = isSelected ? "rgba(18, 36, 54, 0.96)" : "rgba(8, 16, 26, 0.84)";
    ctx.strokeStyle = isSelected ? "#ffffff" : `${dist.color}aa`;
    ctx.lineWidth = 1.4;
    roundRect(ctx, x - lw * 0.5, y + 25, lw, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSelected ? "#ffffff" : dist.color;
    ctx.fillText(lbl, x, y + 38);
  }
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
