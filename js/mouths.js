// Shopkeepers' mouths. While somebody is talking, his jaw drops with the words: the picture below the lip line slides down and the inside of the mouth shows.
// lip = the line between the lips, chin = bottom of the jaw, base = where the picture stops stretching, d = widest drop. All in pixels of assets/npc_<name>.png.
// If a picture is replaced, measure its mouth again.
import { talkOpen } from "./beaks.js?v=580";
import { withFace, hasFace, mouthOf } from "./faces.js?v=580";

const M = {
  armadillo: { lip: [[92, 147], [104, 151], [115, 146], [126, 136], [137, 121]], chin: 160, base: 174, d: 8 },
  badger: { lip: [[156, 87], [167, 95], [180, 97], [194, 97], [206, 92]], chin: 108, base: 124, d: 9 },
  bull: { lip: [[83, 114], [92, 117], [105, 116], [115, 116], [121, 111]], chin: 128, base: 140, d: 8 },
  cow: { lip: [[50, 101], [60, 103], [72, 102], [82, 99], [88, 92]], chin: 108, base: 122, d: 7 },
  crow: { lip: [[27, 77], [33, 72], [42, 66], [53, 61]], chin: 79, base: 90, d: 5, beak: true },
  dog: { lip: [[74, 82], [85, 82], [100, 81], [115, 82], [127, 82]], chin: 104, base: 112, d: 8 },
  fox: { lip: [[43, 75], [50, 76], [57, 74], [63, 70], [67, 67]], chin: 81, base: 89, d: 4.5 },
  hawk: { lip: [[113, 57], [122, 58], [131, 60], [141, 66]], chin: 68, base: 82, d: 6, beak: true },
  lion: { lip: [[64, 98], [70, 97], [77, 94], [84, 96], [92, 97], [98, 92]], chin: 112, base: 126, d: 8 },
  milo: { lip: [[141, 92], [146, 98], [150, 102], [154, 98], [159, 92]], chin: 108, base: 122, d: 8, beak: true },
  mouse: { lip: [[63, 105], [72, 110], [80, 108], [88, 102], [97, 92]], chin: 115, base: 124, d: 5.5 },
  owl: {"lip":[[167.9,129.7],[177.9,134.6],[187.8,149.6],[197.8,134.6],[209.5,129.7]],"chin":164.6,"base":179.5,"d":11.6,"beak":true},
  raccoon: { lip: [[58, 65], [62, 67], [68, 66], [74, 63], [78, 60]], chin: 72, base: 79, d: 4.2 },
  robot: { lip: [[58, 121], [75, 125], [100, 125], [120, 122], [138, 113]], chin: 144, base: 152, d: 7, metal: true },
  sheep: {"lip":[[91.1,125.6],[100.5,135.9],[116.2,140.6],[131.9,137.4],[142.9,127.2]],"chin":155.5,"base":169.6,"d":8.6},
  tiger: { lip: [[112, 84], [120, 83], [129, 80], [133, 80], [141, 83], [149, 84]], chin: 100, base: 110, d: 8 },
  turtle: { lip: [[30, 77], [38, 76], [46, 74], [52, 70], [57, 67]], chin: 84, base: 92, d: 4.5 },
  walrus: { lip: [[171, 103], [178, 104], [186, 105], [194, 104], [201, 102]], chin: 110, base: 128, d: 8 },
  // Side view, so her lower beak swings open on its hinge instead.
  flamingo: {"swing":-0.2,"hinge":[95.3,54.1],"low":[[95.3,54.1],[81.1,62.3],[72.1,71.3],[69.1,81.1],[73.6,91.6],[77.3,90.1],[78.1,82.6],[81.1,76.6],[95.3,76.6]],"gap":[[95.3,54.1],[81.1,62.3],[72.1,71.3],[78.1,82.6],[81.1,76.6]]}
};
export const addMouth = (key, m) => { M[key] = m; };
const LEVELS = 6, cache = new Map(), K = 2;

function build(img, m, open) {
  const c = document.createElement("canvas"), q = img.q || 1, w = (img.naturalWidth || img.width) / q, h = (img.naturalHeight || img.height) / q; c.width = w * K; c.height = h * K;
  const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.scale(K, K); g.drawImage(img, 0, 0, w, h);
  const path = (pts) => { g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); };
  if (m.swing) {
    const turn = () => { g.translate(...m.hinge); g.rotate(m.swing * open); g.translate(-m.hinge[0], -m.hinge[1]); };
    g.save(); g.globalCompositeOperation = "destination-out"; path(m.low); g.closePath(); g.fill(); g.restore();
    g.save(); path(m.gap || [m.hinge, [45, 53], [37, 59], [40, 66], [48, 62]]); g.closePath(); g.fillStyle = "#5a1420"; g.fill(); g.restore();
    g.save(); turn(); path(m.low); g.closePath(); g.clip(); g.drawImage(img, 0, 0, w, h); g.restore();
    return c;
  }
  const lip = m.lip, x0 = lip[0][0], x1 = lip[lip.length - 1][0];
  const lipY = (x) => { let i = 0; while (i < lip.length - 2 && x > lip[i + 1][0]) i++; const [ax, ay] = lip[i], [bx, by] = lip[i + 1], q = (x - ax) / (bx - ax); return ay + (by - ay) * q; };
  const drop = (x) => m.d * open * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - x0) / (x1 - x0)))) ** 0.65;
  const low = [];
  for (let x = x0; x <= x1; x += 0.5) {
    const y = lipY(x), d = drop(x), chin = Math.max(m.chin, y + 2); low.push([x, y + d]);
    if (d < 0.15) continue;
    g.clearRect(x, y, 0.5, m.base - y);
    g.drawImage(img, x * q, y * q, 0.5 * q, (chin - y) * q, x, y + d, 0.5, chin - y + 0.3);
    g.drawImage(img, x * q, chin * q, 0.5 * q, (m.base - chin) * q, x, chin + d, 0.5, m.base - chin - d);
  }
  const top = []; for (let x = x0; x <= x1; x += 0.5) top.push([x, lipY(x) - 0.3]);
  path([...top, ...low.reverse()]); g.closePath(); g.fillStyle = m.metal ? "#15120c" : "#3d0d12"; g.fill();
  g.save(); g.clip();
  const mx = x0 + (x1 - x0) * 0.5, my = lipY(mx) + drop(mx), wide = x1 - x0;
  if (m.metal) { g.fillStyle = "rgba(255,170,60,0.85)"; for (let x = x0 + 6; x < x1 - 4; x += 7) g.fillRect(x, lipY(x) + 1, 3.4, m.d); }
  else { g.fillStyle = "#c8606a"; g.beginPath(); g.ellipse(mx, my + 0.6, wide * (m.beak ? 0.16 : 0.26), m.d * open * 0.42, 0, 0, 7); g.fill(); }
  g.restore();
  return c;
}

// The picture to draw right now. Not talking: the picture itself.
export const paintedFace = (sprite) => hasFace(`folk${sprite}`);
export function talkingPicture(sprite, img, talking, time, lids = false) {
  if (img && paintedFace(sprite)) return withFace(`folk ${sprite}`, `folk${sprite}`, img, img.naturalWidth / (img.q || 1), img.naturalHeight / (img.q || 1), { mouth: talking ? mouthOf(talkOpen(time)) : -1, lids, k: 2 });
  const m = M[sprite], open = talking && m && img ? Math.round(talkOpen(time) * LEVELS) : 0;
  if (!open) return img;
  const key = `${sprite}|${open}`; if (!cache.has(key)) cache.set(key, build(img, m, open / LEVELS));
  return cache.get(key);
}
