// Painted mouths and eyelids (Gemini, from the real drawings). Every face has one strip in assets/faces/<key>.webp:
// where the mouth area is, then the mouth shut, half open and open, then the closed eyelids. js/facedata.js says where they go. v3.0.20
import { FACES } from "./facedata.js?v=574";
const pics = {}, mixes = new Map();
export const loadFace = (key) => { if (!FACES[key]) return null; if (!pics[key]) { pics[key] = new Image(); pics[key].src = `assets/faces/${key.replace("#", "_")}.webp?v=574`; } const i = pics[key]; return i.complete && i.naturalWidth > 0 ? i : null; };
export const hasFace = (key) => Boolean(FACES[key]);
// 0 shut, 1 half, 2 open
export const mouthOf = (open) => (open < 0.1 ? 0 : open < 0.52 ? 1 : 2);
// Everybody blinks on his own clock, now and then twice.
export function blinking(key, now = performance.now() / 1000) { let n = 0; for (const c of key) n = (n * 31 + c.charCodeAt(0)) % 997; const t = (now + n * 0.37) % 3.7; return t < 0.13 || (t > 0.27 && t < 0.38 && Math.floor((now + n) / 3.7) % 3 === 0); }

// Puts mouth and lids onto a canvas that already has the picture on it. map(x, y) and k turn picture pixels into canvas pixels.
function paint(g, key, strip, mouth, lids, k, dx, dy) {
  const F = FACES[key], [mw, mh] = F.mp, [x, y, w, h] = F.m, at = [x * k + dx, y * k + dy, w * k, h * k];
  if (mouth >= 0) {
    g.globalCompositeOperation = "destination-out"; g.drawImage(strip, 0, 0, mw, mh, ...at); // make room
    g.globalCompositeOperation = "lighter"; g.drawImage(strip, (mouth + 1) * mw, 0, mw, mh, ...at); g.globalCompositeOperation = "source-over";
  }
  if (lids && F.e) g.drawImage(strip, 4 * mw, 0, F.ep[0], F.ep[1], F.e[0] * k + dx, F.e[1] * k + dy, F.e[2] * k, F.e[3] * k);
}

// The whole picture with this mouth and these eyes. mouth: -1 leave it as drawn. w, h = the picture's size in the code's own pixels; k = canvas pixels per picture pixel.
// at = [dx, dy, flip]: where the drawing the face was measured on sits in this picture.
export function withFace(id, key, img, w, h, { mouth = -1, lids = false, k = 2, at = [0, 0, 1] } = {}) {
  const strip = loadFace(key); if (!strip || (mouth < 0 && !lids)) return img;
  const F = FACES[key]; if (mouth < 0 && !F.e) return img;
  const name = `${id}|${mouth}|${lids ? 1 : 0}`; let c = mixes.get(name);
  if (!c) {
    if (mixes.size > 46) { const old = mixes.keys().next().value; mixes.get(old).width = 0; mixes.delete(old); }
    c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height);
    if (at[2] < 0) { g.translate(at[0] * k, at[1] * k); g.scale(-1, 1); paint(g, key, strip, mouth, lids, k, 0, 0); } else paint(g, key, strip, mouth, lids, k, at[0] * k, at[1] * k);
    mixes.set(name, c);
  }
  return c;
}
// Straight onto a painting without see-through parts (the war room)
export function faceOver(ctx, key, open, now) {
  const strip = loadFace(key); if (!strip) return false; const F = FACES[key], [mw, mh] = F.mp, m = open > 0 ? mouthOf(open) : -1;
  if (m >= 0) ctx.drawImage(strip, (m + 1) * mw, 0, mw, mh, ...F.m); if (F.e && blinking("blackpaw", now)) ctx.drawImage(strip, 4 * mw, 0, F.ep[0], F.ep[1], ...F.e); return true;
}
