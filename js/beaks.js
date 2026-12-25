// Talking beaks. Every box is [x, y, width, height] of the beak inside one frame of a side-on hero sheet, measured on the art.
// If a sheet is replaced, measure its beaks again and update the row. Order: f0 to f5, then idle.
const BOX = {
  "heroSide": [[255, 154, 34, 39], [258, 152, 34, 40], [240, 140, 35, 38], [237, 154, 35, 40], [230, 153, 30, 39], [230, 146, 27, 39], [240, 140, 35, 38]],
  "heroArmorSide": [[228, 125, 33, 34], [228, 131, 34, 35], [216, 125, 34, 35], [208, 127, 34, 34], [200, 126, 33, 35], [200, 126, 34, 34], [200, 126, 34, 34]],
  "petraSide": [[240, 150, 30, 20], [241, 148, 30, 20], [241, 147, 29, 20], [241, 149, 30, 20], [241, 148, 30, 20], [242, 148, 29, 20], [241, 148, 30, 20]],
  "bettoSide": [[171, 75, 84, 36], [171, 79, 83, 36], [171, 75, 81, 36], [171, 76, 83, 37], [173, 79, 82, 34], [171, 75, 83, 36], [171, 75, 81, 36]],
  "socratesSide": [[258, 117, 19, 21], [260, 121, 19, 22], [262, 114, 19, 22], [263, 118, 19, 22], [260, 121, 19, 22], [258, 113, 19, 22], [260, 117, 19, 22]],
  "socratesSideLeft": [[173, 113, 22, 32], [170, 117, 22, 32], [167, 110, 22, 32], [167, 114, 22, 32], [170, 117, 22, 32], [172, 109, 22, 32], [170, 113, 22, 32]],
  "bikes": [[348, 105, 25, 25], [340, 141, 26, 16], [328, 105, 20, 28], [366, 119, 28, 30]]
};
// Shape of the mouth inside the box, in fractions: hinge, end of the mouth line, and the outline of the lower beak.
const HAWK = { a: 0.76, hinge: [0.05, 0.55], end: [0.68, 0.71], low: [[0.05, 0.55], [0.68, 0.71], [0.5, 1.03], [0.24, 1.03], [0.05, 0.7]] };
const SHAPE = {
  heroSide: HAWK, heroArmorSide: HAWK,
  petraSide: { a: 0.5, hinge: [0.04, 0.42], end: [0.92, 0.74], low: [[0.04, 0.42], [0.92, 0.74], [0.6, 1.06], [0.18, 1.0]] },
  bettoSide: { a: 0.3, hinge: [0.2, 0.42], end: [0.97, 0.7], low: [[0.2, 0.42], [0.97, 0.7], [0.9, 1.04], [0.5, 1.04], [0.2, 0.8]] },
  socratesSide: { a: 0.7, hinge: [0, 0.52], end: [0.72, 0.7], low: [[0, 0.52], [0.72, 0.7], [0.55, 1.04], [0.15, 1.04]] },
  socratesSideLeft: { drop: 0.34, hinge: [0.16, 0.56], end: [0.84, 0.56], low: [[0.12, 0.56], [0.88, 0.56], [0.72, 1.0], [0.28, 1.0]] }
};
const RIDERS = [HAWK, { a: 0.6, hinge: [0.04, 0.53], end: [0.78, 0.86], low: [[0.04, 0.53], [0.78, 0.86], [0.55, 1.08], [0.22, 0.98]] }, SHAPE.socratesSide,
  { a: 0.34, hinge: [-0.05, -0.1], end: [0.85, 0.72], low: [[-0.5, -0.1], [0.05, 0.05], [0.6, 0.6], [1.05, 1.0], [0.6, 1.05], [-0.3, 0.6]] }]; // Betto is already grinning, so he just opens wider

// How far open the beak is right now, 0 to 1. Uneven on purpose, so it reads as words and not as a machine.
export function talkOpen(time) {
  const v = Math.abs(Math.sin(time * 13.5)) * (0.62 + 0.38 * Math.sin(time * 5.3 + 1)) + 0.12 * Math.sin(time * 31);
  return v < 0.16 ? 0 : Math.min(1, v * 1.6);
}

function flap(ctx, img, sx, sy, box, shape, open) {
  if (!box || !shape || !(open > 0.02)) return;
  const [bx, by, w, h] = box, at = ([u, v]) => [bx + u * w, by + v * h];
  const [hx, hy] = at(shape.hinge), [ex, ey] = at(shape.end), ang = (shape.a || 0) * open, drop = (shape.drop || 0) * h * open;
  const turn = (x, y) => [hx + (x - hx) * Math.cos(ang) - (y - hy) * Math.sin(ang), hy + (x - hx) * Math.sin(ang) + (y - hy) * Math.cos(ang) + drop];
  const pts = shape.low.map(at), [ox, oy] = turn(ex, ey), [jx, jy] = turn(hx, hy);
  ctx.save();
  ctx.fillStyle = "#4a0f12"; // inside of the mouth
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.quadraticCurveTo(hx + ((ex + ox) / 2 - hx) * 0.8, hy + ((ey + oy) / 2 - hy) * 0.8, ox, oy); ctx.lineTo(jx, jy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d8606a"; // tongue
  ctx.beginPath(); ctx.ellipse((hx + jx) / 2 + (ox - hx) * 0.45, (hy + jy) / 2 + (oy - hy) * 0.45 + 0.5, w * 0.2, h * 0.05 * (0.5 + open), ang * 0.8, 0, 7); ctx.fill();
  // the lower beak itself, swung open
  ctx.translate(hx, hy + drop); ctx.rotate(ang); ctx.translate(-hx, -hy);
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  ctx.drawImage(img, sx + bx - w * 0.6, sy + by - h * 0.2, w * 1.8, h * 1.4, bx - w * 0.6, by - h * 0.2, w * 1.8, h * 1.4);
  ctx.restore();
}

// Call with the canvas moved so that (0, 0) is the top left corner of the frame, at the frame's own size.
export function flapSheet(ctx, sheetName, img, frame, frameName, open) {
  const rows = BOX[sheetName];
  if (rows) flap(ctx, img, frame.x, frame.y, rows[frameName === "idle" ? 6 : Number(frameName.slice(1))], SHAPE[sheetName], open);
}
export const flapRider = (ctx, img, col, sx, open) => flap(ctx, img, sx, 0, BOX.bikes[col], RIDERS[col], open);
