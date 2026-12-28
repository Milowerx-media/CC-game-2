// The owner's acting poses for cutscenes: assets/poses/<character>/<number>_<name>.webp, 20 per character
// (cockatoo, petra, socrates, betto, blackpaw, hobart, pinfeather). drawPose() draws one standing at x, y.
// A pose that TALKS needs its mouth measured, in pixels of that picture: line = along the closed mouth from corner to corner, chin = the bottom
// of the lower beak. Poses without a line still work, the mouth just stays the way it was drawn.
// face = which way the character looks in the drawing: 1 right, -1 left. drawPose() flips him if you ask for the other way.
import { PLANTED } from "./planted.js?v=549";
import { withFace, hasFace, mouthOf, blinking } from "./faces.js?v=549";
import { SHIFT } from "./facedata.js?v=549";
import { hiPic } from "./hires.js?v=549";
const POSE = {
  blackpaw: { // redrawn December 2026 to match the war room: 640 tall, so about half the scale of the others
    "01": { f: "hands_behind_back", face: 1, line: [[106, 105.8], [116.5, 113.4], [132.3, 114.8], [149.2, 113.4], [159.5, 105.2]], chin: [132, 125.8] },
    "02": { f: "arms_crossed_smirk", face: 1, line: [[96.4, 99.7], [107.4, 110], [121, 114], [135, 113.4], [149.6, 113.4]], chin: [128, 125] }
  },
  cockatoo: {
    "02": { f: "point_rally_command", face: 1 }, "04": { f: "sharp_salute", face: -1 }, "11": { f: "startled_jump_back", face: 1 }, "15": { f: "arms_wide_welcome", face: 1 },
    "01": { f: "hands_on_hips_smile", face: 1 }, "03": { f: "arms_crossed_smirk", face: 1, line: [[89, 95], [92, 100], [96, 99.5], [101, 103.5], [106, 107]], chin: [100, 113] },
    "10": { f: "fist_pump_grin", face: -1 }, "12": { f: "shrug_sheepish", face: 1, line: [[121, 99.5], [125.4, 104], [132.7, 108], [140, 108.5], [142.5, 105]], chin: [135, 117] },
    "16": { f: "scan_horizon_squint", face: 1, line: [[134, 99], [140.4, 99], [148.8, 104.5], [152, 111]], chin: [144, 118] },
    "17": { f: "rub_fists_ready", face: 1, line: [[97, 96], [100.9, 102.5], [107, 108], [114, 109]], chin: [108, 117] },
    "20": { f: "battle_ready_stance", face: -1, line: [[86, 109], [88.5, 105.5], [91.2, 102.3], [97.5, 99], [104, 96]], chin: [96.5, 114.4] }
  },
  petra: {
    "08": { f: "warm_reassuring_smile", face: 1 }, "12": { f: "surprised_gasp_back", face: 1 },
    "01": { f: "hands_on_hips_smirk", face: -1, line: [[80.6, 117.3], [85, 119.9], [91.3, 119.3], [96.3, 116.4], [101.3, 113.3], [107.3, 113]], chin: [97.5, 122.3] }, "06": { f: "tap_temple_clever", face: -1, line: [[80, 116], [86.3, 118.5], [92.5, 117], [98.8, 112.3], [104.4, 109], [108.1, 108.8]], chin: [97.5, 119.8] }, "02": { f: "arms_crossed_eyebrow", face: -1 }, "05": { f: "wink_wait_for_it", face: -1, line: [[59, 119.5], [66, 121.3], [73, 119.3], [79, 116.7], [84, 115.5]], chin: [71, 125] },
    "07": { f: "chin_analyze_clue", face: 1 }, "16": { f: "victorious_fist_pump", face: -1 }, "17": { f: "elegant_shrug_wry", face: 1, line: [[86, 113.7], [92, 116], [100, 115.2], [106, 113.3], [111, 112]], chin: [102, 120.5] },
    "18": { f: "beckon_daring_smirk", face: -1, line: [[81, 125], [88, 126.3], [95, 121.5], [102, 111.5]], chin: [89, 130] }
  },
  socrates: {
    "14": { f: "alert_glance_shoulder", face: 1 }, "18": { f: "surprised_double_take", face: 1 },
    "01": { f: "arms_crossed_frown", face: 1 }, "05": { f: "eyes_closed_disapprove", face: 1 }, "06": { f: "eyebrow_raise_skeptic", face: 1, line: [[137.4, 72.5], [142.9, 70.3], [148, 72.6], [152, 70]], chin: [145.4, 84.6] },
    "10": { f: "hands_on_belt_proud", face: 1, line: [[137.6, 65.6], [142.4, 64.6], [148.7, 68], [153.6, 66.3]], chin: [145.6, 78.8] }, "11": { f: "flex_robot_arm", face: 1 },
    "17": { f: "dismissive_wave", face: 1, line: [[132.4, 66], [138.3, 64], [144.5, 64], [149.5, 65]], chin: [141, 75.2] }
  },
  betto: {
    "08": { f: "rub_hands_gleeful", face: 1 }, "11": { f: "panicked_jump_squawk", face: 1 },
    "02": { f: "arms_crossed_smug", face: 1, line: [[71, 69], [78.4, 75.5], [86.8, 80], [96, 80], [106.6, 76.4], [115, 70]], chin: [94, 88] }, "06": { f: "curious_lean_forward", face: 1 }, "07": { f: "victory_hop_cheer", face: -1 },
    "09": { f: "mock_salute_grin", face: -1, line: [[73, 75.5], [82.2, 79.5], [94.7, 79.6], [107.2, 73.5], [116.6, 67]], chin: [94.7, 90] },
    "13": { f: "tiptoe_sneak_nervous", face: 1, line: [[189, 84], [196, 80], [204.6, 80.3], [215, 83.5], [225.5, 85]], chin: [208.8, 92.8] },
    "15": { f: "fist_bump_wink", face: -1, line: [[120, 75], [130, 82.4], [142.5, 83.4], [155, 79.2], [167.6, 71]], chin: [146.7, 95] },
    "19": { f: "cool_lean_overalls", face: 1, line: [[37.9, 71], [45.2, 77.2], [55.7, 82], [68.2, 83.5], [79.7, 81]], chin: [62, 94] },
    "20": { f: "double_thumbs_brag", face: -1, line: [[81, 73], [91.5, 81.3], [104, 84.3], [116.6, 82.2], [128, 76]], chin: [105, 93.7] }
  }
};
const pics = new Map();
// Drawings with the mouth wide open: while somebody else is talking they close it.
const LOUD = new Set(["cockatoo02", "cockatoo15", "petra03", "petra18"]);
function faced(id, who, n, img, w, h, open, k, at) {
  const key = who + n, m = open > 0.02 ? mouthOf(open) : LOUD.has(key) ? 0 : -1;
  return withFace(id, key, img, w, h, { mouth: m, lids: blinking(key), k, at });
}
export function loadPose(who, n) {
  const key = who + n, p = POSE[who] && POSE[who][n];
  if (!p) return null;
  if (!pics.has(key)) { const i = hiPic(`assets/poses/${who}/${n}_${p.f}.webp?v=549`); pics.set(key, i); }
  const i = pics.get(key);
  return i.complete && i.naturalWidth ? i : null;
}

// A hero standing his ground: both feet are in the same place in every one of these, so he can change pose without sliding (tools/plant_feet.py).
// Falls back to the ordinary drawing for the poses that don't have one (jumping, startled).
export function loadPlanted(who, n) {
  if (!PLANTED[who] || !PLANTED[who][n]) return loadPose(who, n);
  const key = `planted ${who}${n}`; if (!pics.has(key)) { const i = hiPic(`assets/poses/planted/${who}_${n}.webp?v=549`); pics.set(key, i); }
  const i = pics.get(key); return i.complete && i.naturalWidth ? i : null;
}
// The Captain blinks: x, y, half width, half height of both eyes in each drawing.
const LIDS = {
  planted: { "02": [265.7, 131.9, 4.6, 4.8, 273, 132.9, 3.6, 3], "03": [237.3, 122.3, 5.2, 4, 247.3, 122.8, 3.5, 3.7], "09": [246, 124.1, 5, 5.3, 255.3, 125.5, 3.4, 3.4], "12": [226.7, 132.4, 5.8, 6.2, 237.4, 129.6, 3.8, 5.2], "16": [273.9, 142.3, 5.4, 3.7, 283.9, 142.7, 3.6, 3], "20": [251.6, 139.1, 5.4, 4.6, 262.1, 139.9, 3.4, 3.4] },
  pose: { "04": [127, 84.9, 5.4, 3.8, 115.1, 85.1, 3.4, 3.4], "11": [109.7, 89, 6.4, 8.4, 122.9, 82.6, 3.4, 4.4] }
};
function blink(ctx, who, e) {
  if (who !== "cockatoo" || !e) return;
  const t = performance.now() / 1000 % 3.3, k = t < 0.17 ? Math.sin(t / 0.17 * Math.PI) : t > 0.3 && t < 0.44 && performance.now() % 9900 < 3300 ? Math.sin((t - 0.3) / 0.14 * Math.PI) : 0; // now and then twice
  if (k < 0.12) return;
  for (let i = 0; i < 8; i += 4) {
    const [x, y, w, h] = e.slice(i, i + 4);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 7); ctx.clip();
    ctx.fillStyle = "#d9d6d8"; ctx.fillRect(x - w, y - h, w * 2, h * 2 * k);
    ctx.strokeStyle = "#3a3536"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x - w, y - h * 1.1 + h * 1.55 * k); ctx.quadraticCurveTo(x, y - h * 0.6 + h * 1.55 * k, x + w, y - h * 1.1 + h * 1.55 * k); ctx.stroke(); ctx.restore();
  }
}
export function drawPlanted(ctx, who, n, x, y, scale, face1 = 1, open = 0) {
  const p = PLANTED[who] && PLANTED[who][n]; if (!p) return drawPose(ctx, who, n, x, y, scale, face1, open);
  const img = loadPlanted(who, n); if (!img) return false; const new_ = hasFace(who + n) && SHIFT[who + n];
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-230, -390); ctx.imageSmoothingQuality = "high";
  ctx.drawImage(new_ ? faced(`planted ${who}${n}`, who, n, img, 460, 400, open, img.q || 2.4, new_) : img, 0, 0, 460, 400); if (!new_) { mouth(ctx, img, { ...p, big: [460, 400] }, open); blink(ctx, who, LIDS.planted[n]); } ctx.restore(); return true;
}

// open = how far the mouth is open, 0 to 1. Returns false while the picture is still loading.
export function drawPose(ctx, who, n, x, y, scale, face = 1, open = 0, lean = 0) {
  const img = loadPose(who, n);
  if (!img) return false;
  const p = POSE[who][n], w = img.naturalWidth / (img.q || 1), h = img.naturalHeight / (img.q || 1), new_ = hasFace(who + n);
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(scale * (p.face === face ? 1 : -1), scale); ctx.translate(-w / 2, -h);
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(new_ ? faced(`pose ${who}${n}`, who, n, img, w, h, open, img.q || 2.4) : img, 0, 0, w, h);
  if (!new_) { mouth(ctx, img, { ...p, big: [w, h] }, open); blink(ctx, who, LIDS.pose[n]); }
  ctx.restore();
  return true;
}

// A beak seen from the side or at an angle: the lower half swings open on its hinge, the corner at the back of the mouth.
// The back corner is always the higher end of the lip line. A straight-on grin has no higher end and uses the drop below.
function swing(ctx, img, p, open) {
  const L = p.line, z = L[L.length - 1], wide = z[0] - L[0][0]; if (Math.abs(z[1] - L[0][1]) < wide * 0.2) return false;
  const lip = L[0][1] < z[1] ? L : [...L].reverse(), [hx, hy] = lip[0], tip = lip[lip.length - 1], dir = Math.sign(tip[0] - hx), a = dir * open * 0.42, [cx, cy] = p.chin;
  const turn = ([x, y]) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a), hy + (x - hx) * Math.sin(a) + (y - hy) * Math.cos(a)];
  const line = (pts, more) => { if (more) ctx.lineTo(...pts[0]); else ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[pts.length - 1]); };
  const low = lip.map(turn);
  ctx.save(); ctx.beginPath(); line(lip); line([...low].reverse(), true); ctx.closePath(); ctx.fillStyle = "#4a0f12"; ctx.fill(); ctx.clip(); // inside of the mouth, widest at the tip
  const m = low[Math.floor(low.length * 0.6)]; ctx.fillStyle = "#c9605f"; ctx.beginPath(); ctx.ellipse(m[0], m[1], wide * 0.26, 1 + open * 2, a + Math.atan2(tip[1] - hy, tip[0] - hx), 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.translate(-hx, -hy); ctx.beginPath(); line(lip); // the lower beak itself: round the tip, along the chin, back to the hinge
  ctx.quadraticCurveTo(tip[0], cy + 0.5, cx, cy + 0.8); ctx.quadraticCurveTo(hx + (cx - hx) * 0.35, hy + (cy - hy) * 0.8, hx, hy); ctx.closePath(); ctx.clip(); if (p.big) ctx.drawImage(img, 0, 0, ...p.big); else ctx.drawImage(img, 0, 0); ctx.restore();
  return true;
}

// Close-ups: head and shoulders, enlarged four times so they stay sharp (assets/story/close_*.webp). Numbers are the size of each crop in the pose's own pixels.
const CLOSE_UP = {"socrates_10": [257, 190], "socrates_06": [253, 190], "socrates_14": [214, 190], "socrates_18": [265, 190], "betto_09": [196, 190], "betto_15": [226, 190], "betto_20": [180, 190], "betto_11": [261, 190], "petra_01": [171, 190], "petra_06": [174, 190], "petra_18": [166, 190], "petra_12": [205, 190], "cockatoo_02": [293, 190], "cockatoo_03": [189, 190], "cockatoo_11": [265, 190], "cockatoo_12": [272, 190], "cockatoo_15": [291, 190], "cockatoo_16": [239, 190], "cockatoo_20": [215, 190], "blackpaw_01": [262, 300], "blackpaw_02": [243, 300]};
// The sharp faces (assets/story/talk_*.webp): half open mouth, open mouth and, for most, a blink. [x, y, width, height in the crop, how many pictures]
const TALK = {"socrates_06": [86.65, 0, 128.56, 128.56, 3], "socrates_10": [88.1, 0, 136.95, 136.95, 3], "socrates_14": [62.4, 5.74, 111.78, 111.78, 3], "socrates_18": [44.07, 0, 129.66, 129.66, 3], "betto_09": [31.61, 4.6, 122.7, 122.7, 3], "betto_15": [82.02, 12.64, 118.02, 118.02, 2], "betto_20": [46.18, 13.81, 118.6, 118.6, 3], "betto_11": [50.13, 16.84, 128.16, 128.16, 2], "petra_01": [38.96, 48.74, 122.12, 122.12, 3], "petra_06": [38.26, 46.02, 120.56, 120.56, 3], "petra_18": [27.43, 49.09, 119.78, 119.78, 3], "petra_12": [77.95, 55.51, 118.42, 118.42, 3], "cockatoo_02": [98.4, 65.07, 83.47, 83.47, 2], "cockatoo_03": [52.64, 55.2, 93.13, 93.13, 3], "cockatoo_11": [62.01, 44.26, 110.01, 110.01, 2], "cockatoo_15": [99.61, 47.75, 98.82, 98.82, 2], "cockatoo_16": [96.46, 59.81, 92.03, 92.03, 2], "cockatoo_20": [46.18, 53.67, 95.09, 95.09, 2], "blackpaw_01": [69.4, 39.79, 125.05, 125.05, 3], "blackpaw_02": [51.56, 21.74, 140.89, 140.89, 3]}, FACE = 640;
export function loadClose(who, n) {
  const id = `${who}_${n}`; if (!CLOSE_UP[id]) return null;
  const key = `close ${id}`; if (!pics.has(key)) { const i = new Image(); i.src = `assets/story/close_${id}.webp?v=549`; pics.set(key, i); if (TALK[id]) { const t = new Image(); t.src = `assets/story/talk_${id}.webp?v=549`; pics.set(`talk ${id}`, t); } }
  const i = pics.get(key); return i.complete && i.naturalWidth ? i : null;
}
export const hasClose = (who, n) => Boolean(CLOSE_UP[`${who}_${n}`]);
// x = middle, bottom = where the picture is cut off, tall = its height on the screen
export function drawClose(ctx, who, n, x, bottom, tall, face, open) {
  const img = loadClose(who, n); if (!img) return false;
  const [w, h] = CLOSE_UP[`${who}_${n}`], p = POSE[who][n], k = tall / h;
  ctx.save(); ctx.translate(x, bottom); ctx.scale(k * (p.face === face ? 1 : -1), k); ctx.translate(-w / 2, -h); ctx.imageSmoothingQuality = "high";
  const T = TALK[`${who}_${n}`]; if (T) {
    const st = pics.get(`talk ${who}_${n}`), at = open < 0.1 ? (T[4] > 2 && blinking(who) ? 2 : -1) : open < 0.52 ? 0 : 1; const [x0, y0, tw, th] = T;
    if (at >= 0 && st && st.complete && st.naturalWidth) { ctx.save(); ctx.beginPath(); ctx.rect(-9, -9, w + 18, h + 18); ctx.rect(x0 + 2, y0 + 2, tw - 4, th - 4); ctx.clip("evenodd"); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); ctx.drawImage(st, at * FACE, 0, FACE, FACE, x0, y0, tw, th); } else ctx.drawImage(img, 0, 0, w, h);
    ctx.restore(); return true;
  }
  const new_ = hasFace(who + n); ctx.drawImage(new_ ? faced(`close ${who}${n}`, who, n, img, w, h, open, img.naturalWidth / w) : img, 0, 0, w, h); if (!new_ || who + n === "cockatoo02") blink(ctx, who, LIDS.pose[n]); if (!new_) mouth(ctx, img, { ...p, big: [w, h] }, open); ctx.restore(); return true;
}

// Where the eyes are in each close-up (the middle between them). When somebody changes pose while talking, his eyes stay on the same spot of the screen.
const EYES = {"socrates_10": [143.7, 49.8], "socrates_06": [140.8, 55.3], "socrates_14": [116.3, 49.1], "socrates_18": [117.1, 41.6], "betto_09": [93.3, 51.8], "betto_15": [141.0, 56.3], "betto_20": [105.5, 60.2], "betto_11": [111.9, 62.7], "petra_01": [95.9, 101.3], "petra_06": [95.3, 98.6], "petra_18": [85.5, 99.9], "petra_12": [132.1, 104.0], "cockatoo_02": [147.2, 83.0], "cockatoo_03": [104.3, 84.3], "cockatoo_11": [117.0, 86.9], "cockatoo_15": [149.3, 84.0], "cockatoo_16": [149.5, 87.1], "cockatoo_20": [88.5, 83.6], "blackpaw_01": [131.9, 72.8], "blackpaw_02": [124.1, 72.1]};
const EYE_LINE = {}; for (const id in EYES) { const who = id.split("_")[0]; EYE_LINE[who] = Math.max(EYE_LINE[who] || 0, EYES[id][1]); } // the lowest pair decides, so nobody's cut edge comes into the picture
export function drawTalker(ctx, who, n, x, bottom, tall, face, open) {
  const id = `${who}_${n}`, e = EYES[id]; if (!e) return drawClose(ctx, who, n, x, bottom, tall, face, open);
  const [w, h] = CLOSE_UP[id], k = tall / h, dir = POSE[who][n].face === face ? 1 : -1;
  return drawClose(ctx, who, n, x - (e[0] - w / 2) * k * dir, bottom + (EYE_LINE[who] - e[1]) * k, tall, face, open);
}

// Just the face, filling a square of this size around x, y (for little cockpit windows)
export function drawFace(ctx, who, n, x, y, size, face, open) {
  const T = TALK[`${who}_${n}`]; if (!T || !loadClose(who, n)) return false; const [w, h] = CLOSE_UP[`${who}_${n}`], k = size / T[2], dir = POSE[who][n].face === face ? 1 : -1;
  return drawClose(ctx, who, n, x - (T[0] + T[2] / 2 - w / 2) * k * dir, y + (h - T[1] - T[3] / 2) * k, h * k, face, open);
}

function mouth(ctx, img, p, open) {
  if (open > 0.04 && p.line) {
    if (swing(ctx, img, p, open)) return;
    const L = p.line, a = L[0], z = L[L.length - 1], wide = z[0] - a[0], [cx, cy] = p.chin, d = open * Math.max(5, wide * 0.24);
    const drop = ([px, py]) => [px, py + d * Math.sin(Math.PI * Math.min(1, Math.max(0, (px - a[0]) / wide)) * 0.94 + 0.09)]; // corners stay put, the middle falls
    const curve = (pts, first) => { // smooth line through the points
      if (first) ctx.moveTo(...pts[0]); else ctx.lineTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      ctx.lineTo(...pts[pts.length - 1]);
    };
    const low = L.map(drop), top = Math.min(a[1], z[1]) - 1;
    // the lower beak, slid down
    ctx.save(); ctx.beginPath(); curve(low, true); ctx.quadraticCurveTo(z[0] - wide * 0.04, cy + d + 1.5, cx, cy + d + 1.5); ctx.quadraticCurveTo(a[0] + wide * 0.04, cy + d + 1.5, ...low[0]); ctx.clip();
    const q = p.big ? img.naturalWidth / p.big[0] : 1; ctx.drawImage(img, (a[0] - 2) * q, top * q, (wide + 4) * q, (cy - top + 2) * q, a[0] - 2, top + d, wide + 4, cy - top + 2); ctx.restore();
    // the inside of the mouth
    ctx.beginPath(); curve(L, true); curve([...low].reverse(), false); ctx.closePath(); ctx.fillStyle = "#4a0f12"; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = "#d8606a"; ctx.beginPath(); ctx.ellipse(cx, L[L.length >> 1][1] + d * 1.05, wide * 0.24, d * 0.42, 0, 0, 7); ctx.fill(); ctx.restore();
  }
}
