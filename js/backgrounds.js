// Generates 4 distinct, cached 1280x620 cinematic dark-painterly cutaway fields
// matching the exact icy-blue exterior / weathered red-brick / warm-amber-lamp style
// of the user's reference hideout art (assets/interior_hideout.png).

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawIcySkyline(ctx, W, H, seed, landmark = "spire") {
  const rand = seededRand(seed);
  // Cold wintry slate-blue overcast sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1c2636");
  sky.addColorStop(0.45, "#42556b");
  sky.addColorStop(0.82, "#6c8196");
  sky.addColorStop(1, "#2a3440");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Soft cloudy fog bands
  for (let i = 0; i < 8; i++) {
    const cx = rand() * W;
    const cy = 40 + rand() * 210;
    const rx = 160 + rand() * 220;
    const ry = 35 + rand() * 55;
    const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    cg.addColorStop(0, "rgba(180, 200, 220, 0.18)");
    cg.addColorStop(1, "rgba(60, 80, 105, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far misty snow-covered skyscraper silhouettes
  ctx.fillStyle = "rgba(38, 52, 68, 0.55)";
  for (let x = -20; x < W + 60; x += 55 + Math.floor(rand() * 45)) {
    const bw = 42 + rand() * 54;
    const bh = 160 + rand() * 220;
    ctx.fillRect(x, H - bh, bw, bh);
    // Snow/mist cap
    ctx.fillStyle = "rgba(195, 212, 228, 0.22)";
    ctx.fillRect(x, H - bh, bw, 5);
    ctx.fillStyle = "rgba(38, 52, 68, 0.55)";
  }

  // Unique distant city landmark per field!
  ctx.save();
  if (landmark === "spire") {
    // Misty iconic art-deco skyscraper spire
    const sx = W * 0.84;
    ctx.fillStyle = "rgba(44, 60, 78, 0.78)";
    ctx.fillRect(sx - 34, 140, 68, 380);
    ctx.fillRect(sx - 22, 95, 44, 48);
    ctx.fillRect(sx - 10, 62, 20, 36);
    ctx.fillRect(sx - 2, 16, 4, 48);
  } else if (landmark === "bridge") {
    // Collapsed frozen suspension bridge tower in the fog
    const bx = W * 0.78;
    ctx.fillStyle = "rgba(40, 54, 70, 0.72)";
    ctx.fillRect(bx - 30, 90, 14, 410);
    ctx.fillRect(bx + 16, 90, 14, 410);
    ctx.fillRect(bx - 30, 150, 60, 12);
    ctx.fillRect(bx - 30, 230, 60, 12);
    ctx.strokeStyle = "rgba(50, 66, 84, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - 22, 105);
    ctx.quadraticCurveTo(bx - 160, 310, bx - 320, 340);
    ctx.moveTo(bx + 22, 105);
    ctx.quadraticCurveTo(bx + 150, 290, bx + 260, 390);
    ctx.stroke();
  } else if (landmark === "smokestacks") {
    // Industrial factory twin smokestacks & crane
    const fx = W * 0.22;
    ctx.fillStyle = "rgba(38, 50, 65, 0.74)";
    ctx.fillRect(fx, 110, 24, 390);
    ctx.fillRect(fx + 52, 140, 22, 360);
    ctx.fillRect(fx - 20, 310, 130, 190);
  } else if (landmark === "dome") {
    // Shattered grand capitol / reactor dome in snowy haze
    const dx = W * 0.52;
    ctx.fillStyle = "rgba(42, 56, 72, 0.75)";
    ctx.beginPath();
    ctx.arc(dx, 260, 95, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx - 110, 260, 220, 260);
  }
  ctx.restore();
}

function fillWeatheredBrick(ctx, x, y, w, h, seed, tint = "red") {
  const rand = seededRand(seed);
  const baseGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (tint === "red") {
    baseGrad.addColorStop(0, "#3a211d");
    baseGrad.addColorStop(0.5, "#2d1916");
    baseGrad.addColorStop(1, "#1a0f0e");
  } else if (tint === "industrial") {
    baseGrad.addColorStop(0, "#312824");
    baseGrad.addColorStop(0.5, "#241d1a");
    baseGrad.addColorStop(1, "#161210");
  } else {
    baseGrad.addColorStop(0, "#2f2a2a");
    baseGrad.addColorStop(0.5, "#221e1f");
    baseGrad.addColorStop(1, "#141214");
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(x, y, w, h);

  // Individual weathered bricks
  const bh = 12;
  const bw = 26;
  for (let row = 0; row * bh < h; row++) {
    const ry = y + row * bh;
    const offset = (row % 2) * (bw * 0.5);
    for (let bx = x - offset; bx < x + w; bx += bw) {
      const r = rand();
      if (r < 0.32) {
        ctx.fillStyle =
          tint === "red"
            ? `rgba(${85 + Math.floor(r * 90)}, ${36 + Math.floor(r * 35)}, ${28 + Math.floor(r * 25)}, 0.42)`
            : `rgba(${68 + Math.floor(r * 60)}, ${56 + Math.floor(r * 45)}, ${48 + Math.floor(r * 35)}, 0.36)`;
        ctx.fillRect(Math.max(x, bx + 1), ry + 1, Math.min(bw - 2, x + w - bx - 1), bh - 2);
      }
    }
    ctx.fillStyle = "rgba(10, 7, 7, 0.48)";
    ctx.fillRect(x, ry, w, 1.2);
  }
}

function drawBoardedWindow(ctx, x, y, w, h, seed, skylineCanvas) {
  const rand = seededRand(seed);
  // Reveal the cold snowy exterior skyline right through the smashed window!
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(skylineCanvas, 0, 0);

  // Broken window muntin grid
  ctx.strokeStyle = "rgba(22, 26, 32, 0.85)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();

  // Criss-crossed weathered wooden planks nailed over the window!
  const planks = 4 + Math.floor(rand() * 2);
  for (let i = 0; i < planks; i++) {
    const py = y + 14 + (i * (h - 24)) / Math.max(1, planks - 1);
    const ang = (rand() - 0.5) * 0.34;
    ctx.save();
    ctx.translate(x + w * 0.5, py);
    ctx.rotate(ang);
    ctx.fillStyle = i % 2 === 0 ? "#4f3a2a" : "#3d2c20";
    ctx.strokeStyle = "#17100b";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-w * 0.6, -7, w * 1.2, 14);
    ctx.strokeRect(-w * 0.6, -7, w * 1.2, 14);
    // Snow dusting on top edge of plank
    ctx.fillStyle = "rgba(210, 224, 238, 0.35)";
    ctx.fillRect(-w * 0.55, -7, w * 1.1, 2.5);
    ctx.restore();
  }
  ctx.restore();

  // Heavy recessed brick window frame & snowy sill
  ctx.strokeStyle = "#160f0d";
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = "rgba(205, 220, 235, 0.58)";
  ctx.fillRect(x - 4, y + h - 3, w + 8, 5);
}

function drawHangingLamp(ctx, x, y, radius = 190) {
  ctx.save();
  // Wire cord
  ctx.strokeStyle = "#121010";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 55);
  ctx.lineTo(x, y);
  ctx.stroke();

  // Volumetric warm amber light cone!
  const cone = ctx.createRadialGradient(x, y + 6, 4, x, y + 55, radius);
  cone.addColorStop(0, "rgba(255, 232, 158, 0.62)");
  cone.addColorStop(0.28, "rgba(255, 162, 54, 0.34)");
  cone.addColorStop(0.65, "rgba(210, 96, 26, 0.11)");
  cone.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(x, y + 40, radius, 0, Math.PI * 2);
  ctx.fill();

  // Industrial metal shade & glowing bulb
  ctx.fillStyle = "#1d1b1b";
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 6);
  ctx.lineTo(x + 16, y + 6);
  ctx.lineTo(x + 6, y - 4);
  ctx.lineTo(x - 6, y - 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fff5cc";
  ctx.beginPath();
  ctx.arc(x, y + 7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCollapsedRoof(ctx, x, y, w, seed) {
  const rand = seededRand(seed);
  ctx.save();
  // Splintered diagonal roof beams & snowdrifts
  for (let bx = x; bx < x + w; bx += 58) {
    const tilt = (rand() - 0.5) * 0.45;
    const len = 65 + rand() * 55;
    ctx.save();
    ctx.translate(bx, y + rand() * 14);
    ctx.rotate(tilt);
    ctx.fillStyle = "#2b1d15";
    ctx.strokeStyle = "#110b08";
    ctx.lineWidth = 2;
    ctx.fillRect(-len * 0.5, -8, len, 15);
    ctx.strokeRect(-len * 0.5, -8, len, 15);
    // Snow layer on shattered roof timber!
    ctx.fillStyle = "rgba(205, 222, 238, 0.72)";
    ctx.fillRect(-len * 0.48, -9, len * 0.96, 4.5);
    ctx.restore();
  }
  ctx.restore();
}

function drawSubFloorPipes(ctx, W, floorY) {
  ctx.fillStyle = "#120e0d";
  ctx.fillRect(0, floorY, W, 80);
  // Heavy wooden sub-floor girder
  ctx.fillStyle = "#4d3522";
  ctx.fillRect(0, floorY - 6, W, 10);
  ctx.fillStyle = "rgba(255, 210, 145, 0.2)";
  ctx.fillRect(0, floorY - 6, W, 2);

  // Under-floor industrial iron pipes
  const pipeG = ctx.createLinearGradient(0, floorY + 12, 0, floorY + 28);
  pipeG.addColorStop(0, "#4e5660");
  pipeG.addColorStop(0.5, "#2a3038");
  pipeG.addColorStop(1, "#14171c");
  ctx.fillStyle = pipeG;
  ctx.fillRect(0, floorY + 14, W, 14);
  ctx.fillStyle = "#1c2026";
  for (let px = 40; px < W; px += 140) {
    ctx.fillRect(px, floorY + 11, 10, 20);
  }
}

function drawWarmFireBarrel(ctx, x, floorY) {
  // Rich radial firelight illuminating surrounding brick & wood
  const g = ctx.createRadialGradient(x, floorY - 56, 8, x, floorY - 52, 210);
  g.addColorStop(0, "rgba(255, 220, 120, 0.72)");
  g.addColorStop(0.32, "rgba(255, 118, 28, 0.42)");
  g.addColorStop(0.7, "rgba(180, 48, 14, 0.14)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, floorY - 52, 210, 0, Math.PI * 2);
  ctx.fill();

  // Rusted oil barrel
  ctx.fillStyle = "#3b231b";
  ctx.strokeStyle = "#140b08";
  ctx.lineWidth = 2;
  ctx.fillRect(x - 18, floorY - 52, 36, 52);
  ctx.strokeRect(x - 18, floorY - 52, 36, 52);
  ctx.fillStyle = "#211410";
  ctx.fillRect(x - 19, floorY - 38, 38, 4);
  ctx.fillRect(x - 19, floorY - 18, 38, 4);

  // Blazing flames
  ctx.fillStyle = "#ff6a18";
  ctx.beginPath();
  ctx.moveTo(x - 14, floorY - 52);
  ctx.quadraticCurveTo(x - 4, floorY - 102, x + 2, floorY - 82);
  ctx.quadraticCurveTo(x + 10, floorY - 106, x + 14, floorY - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffe680";
  ctx.beginPath();
  ctx.moveTo(x - 8, floorY - 52);
  ctx.quadraticCurveTo(x, floorY - 86, x + 8, floorY - 52);
  ctx.closePath();
  ctx.fill();
}

function makeFieldCanvas(builder) {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 620;
  const g = c.getContext("2d");
  builder(g, 1280, 620);
  return c;
}

export function createCinematicFields(hideoutImg) {
  const fields = [];

  // === FIELD 0: User's Reference Ruined Brick Hideout (Ground Zero Sanctuary Row) ===
  fields.push(
    makeFieldCanvas((ctx, W, H) => {
      if (hideoutImg) {
        ctx.drawImage(hideoutImg, 0, 0, W, H);
        // Subtle vignette blend on left/right edges for smooth transition to Field 1
        const edge = ctx.createLinearGradient(0, 0, W, 0);
        edge.addColorStop(0, "rgba(14, 12, 14, 0.32)");
        edge.addColorStop(0.08, "rgba(14, 12, 14, 0)");
        edge.addColorStop(0.92, "rgba(14, 12, 14, 0)");
        edge.addColorStop(1, "rgba(14, 12, 14, 0.36)");
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, W, H);
      } else {
        drawIcySkyline(ctx, W, H, 101, "spire");
      }
    })
  );

  // === FIELD 1: Bombed-Out Brick Factory & Boiler Foundry ===
  fields.push(
    makeFieldCanvas((ctx, W, H) => {
      const skyC = makeFieldCanvas((g, w, h) => drawIcySkyline(g, w, h, 202, "smokestacks"));
      ctx.drawImage(skyC, 0, 0);

      const floorY = 552;
      // Left-to-right shattered industrial factory walls with open gap on left showing icy smokestacks
      fillWeatheredBrick(ctx, 210, 118, 960, floorY - 118, 211, "industrial");
      // Broken side brick pillars
      fillWeatheredBrick(ctx, 0, 260, 120, floorY - 260, 212, "red");
      fillWeatheredBrick(ctx, 1170, 210, 110, floorY - 210, 213, "red");

      // Huge arched boarded factory windows
      drawBoardedWindow(ctx, 275, 165, 155, 165, 221, skyC);
      drawBoardedWindow(ctx, 510, 165, 165, 165, 222, skyC);
      drawBoardedWindow(ctx, 845, 165, 150, 165, 223, skyC);

      // Steel catwalk mezzanine & rusted industrial boiler tank
      ctx.fillStyle = "#262c34";
      ctx.fillRect(210, 355, 510, 14);
      ctx.strokeStyle = "#12151a";
      ctx.lineWidth = 2;
      ctx.strokeRect(210, 355, 510, 14);

      // Massive iron boiler furnace on right with glowing ember grate!
      ctx.fillStyle = "#2d2624";
      ctx.strokeStyle = "#120e0d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(975, 315, 145, floorY - 315, 14);
      ctx.fill();
      ctx.stroke();
      // Glowing furnace mouth
      const fg = ctx.createRadialGradient(1048, 480, 6, 1048, 480, 155);
      fg.addColorStop(0, "rgba(255, 210, 100, 0.85)");
      fg.addColorStop(0.35, "rgba(255, 96, 20, 0.45)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(1048, 480, 155, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff7b1a";
      ctx.fillRect(1015, 458, 66, 46);
      ctx.fillStyle = "#211612";
      for (let gx = 1022; gx < 1078; gx += 11) ctx.fillRect(gx, 458, 4, 46);

      // Vertical steam pipes & workbench
      ctx.fillStyle = "#3f4752";
      ctx.fillRect(745, 120, 22, floorY - 120);
      ctx.fillStyle = "#5a3c25";
      ctx.fillRect(420, floorY - 68, 165, 14);
      ctx.fillRect(434, floorY - 54, 12, 54);
      ctx.fillRect(560, floorY - 54, 12, 54);

      drawWarmFireBarrel(ctx, 320, floorY);
      drawHangingLamp(ctx, 495, 378, 185);
      drawHangingLamp(ctx, 840, 350, 175);
      drawCollapsedRoof(ctx, 200, 112, 980, 240);
      drawSubFloorPipes(ctx, W, floorY);
    })
  );

  // === FIELD 2: Collapsed Multi-Story Brick Tenement & Frozen Bridge ===
  fields.push(
    makeFieldCanvas((ctx, W, H) => {
      const skyC = makeFieldCanvas((g, w, h) => drawIcySkyline(g, w, h, 303, "bridge"));
      ctx.drawImage(skyC, 0, 0);

      const floorY = 552;
      // Left 2-story ruined brick apartment cutaway (leaving right side open to snowy bridge!)
      fillWeatheredBrick(ctx, 40, 92, 860, floorY - 92, 311, "red");

      // Upper bedroom floor & timber staircase descending right
      ctx.fillStyle = "#47301e";
      ctx.fillRect(40, 308, 480, 16);
      // Warm torn curtain & cot upstairs
      ctx.fillStyle = "#5c4a38";
      ctx.fillRect(85, 160, 150, 120);
      ctx.fillStyle = "#4d5938";
      ctx.fillRect(92, 275, 130, 32);

      // Wooden staircase descending from upper floor
      ctx.strokeStyle = "#3b2618";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(490, 316);
      ctx.lineTo(665, floorY - 6);
      ctx.stroke();
      ctx.fillStyle = "#5c3d28";
      for (let st = 0; st < 10; st++) {
        ctx.fillRect(496 + st * 17, 324 + st * 22, 26, 7);
      }

      // Boarded windows looking out at frozen skyline
      drawBoardedWindow(ctx, 310, 145, 130, 130, 321, skyC);
      drawBoardedWindow(ctx, 645, 145, 145, 140, 322, skyC);
      drawBoardedWindow(ctx, 210, 365, 135, 125, 323, skyC);

      // Bookshelves, stacked supply crates & sandbagged doorway on right
      ctx.fillStyle = "#422b1d";
      ctx.fillRect(410, floorY - 128, 86, 128);
      ctx.fillStyle = "#261810";
      for (let sh = 0; sh < 4; sh++) ctx.fillRect(416, floorY - 120 + sh * 30, 74, 22);

      // Sandbag barricade at right doorway
      ctx.fillStyle = "#7a705a";
      ctx.strokeStyle = "#262119";
      ctx.lineWidth = 2;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.beginPath();
          ctx.roundRect(835 + c * 32, floorY - 18 - r * 17, 34, 17, 7);
          ctx.fill();
          ctx.stroke();
        }
      }

      drawWarmFireBarrel(ctx, 735, floorY);
      drawHangingLamp(ctx, 185, 165, 175);
      drawHangingLamp(ctx, 455, 355, 185);
      drawCollapsedRoof(ctx, 35, 86, 870, 340);
      drawSubFloorPipes(ctx, W, floorY);
    })
  );

  // === FIELD 3: Ruined Grand Concourse & Armory Approaches ===
  fields.push(
    makeFieldCanvas((ctx, W, H) => {
      const skyC = makeFieldCanvas((g, w, h) => drawIcySkyline(g, w, h, 404, "dome"));
      ctx.drawImage(skyC, 0, 0);

      const floorY = 552;
      // Monumental brick & dark concrete concourse walls framing central blasted dome opening
      fillWeatheredBrick(ctx, 0, 135, 430, floorY - 135, 411, "stone");
      fillWeatheredBrick(ctx, 845, 135, 435, floorY - 135, 412, "stone");
      // Cracked overhead concourse arch beam connecting both sides
      fillWeatheredBrick(ctx, 380, 125, 515, 72, 413, "industrial");

      drawBoardedWindow(ctx, 85, 190, 135, 160, 421, skyC);
      drawBoardedWindow(ctx, 255, 190, 120, 160, 422, skyC);
      drawBoardedWindow(ctx, 905, 190, 135, 160, 423, skyC);
      drawBoardedWindow(ctx, 1080, 190, 125, 160, 424, skyC);

      // Radio command desk & glowing tactical maps
      ctx.fillStyle = "#4d3422";
      ctx.fillRect(110, floorY - 66, 155, 14);
      ctx.fillRect(122, floorY - 52, 12, 52);
      ctx.fillRect(240, floorY - 52, 12, 52);
      // Radio console
      ctx.fillStyle = "#262e36";
      ctx.fillRect(130, floorY - 96, 78, 30);
      ctx.fillStyle = "#5ce06b";
      ctx.fillRect(140, floorY - 88, 22, 12);

      // Sandbags & warm twin braziers framing the arena approach
      drawWarmFireBarrel(ctx, 410, floorY);
      drawWarmFireBarrel(ctx, 875, floorY);
      drawHangingLamp(ctx, 215, 385, 185);
      drawHangingLamp(ctx, 1055, 385, 185);
      drawCollapsedRoof(ctx, 0, 124, 1280, 440);
      drawSubFloorPipes(ctx, W, floorY);
    })
  );

  return fields;
}
