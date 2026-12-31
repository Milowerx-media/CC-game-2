// v3.0.20: shopkeepers with a whole set of poses (drawn by Gemini) instead of one picture that flips over.
// Each sheet is 4 across, 2 down. The three-quarter drawings face LEFT and are mirrored to face right.
// Turning around goes through the front view. While somebody talks he keeps ONE pose per sentence and only his mouth moves.
import { hiPic } from "./hires.js?v=579";
import { talkingPicture, addMouth } from "./mouths.js?v=579";
import { withFace, mouthOf, blinking } from "./faces.js?v=579";
import { talkOpen } from "./beaks.js?v=579";

const SETS = {
  // Harry and Andy (v3.0.22): sheets at twice the size (q: 2), painted mouths and blinks for every pose. Their walk is the 4 x 4 sheet npc_<name>_walk.png.
  // 0 front, 1 waves, 2 explains, 3 air guitar, 4 shrugs, 5 makes a point, 6 holds a record, 7 paw on heart
  harry: { src: "npc_harry_poses", q: 2, painted: true, w: 332, h: 353, ax: 178.75, foot: 349, tall: 356.9, front: 0, wave: 1, idle: [0, 6, 0, 3, 7], talk: [2, 5, 4, 0, 3, 7], near: 0, mouths: [] },
  // 0 front, 1 waves, 2 explains, 3 glasses, 4 shrugs, 5 makes a point, 6 shows a gadget, 7 arms crossed
  andy: { src: "npc_andy_poses", q: 2, painted: true, w: 325, h: 367, ax: 162.75, foot: 363, tall: 370.1, front: 0, wave: 1, idle: [0, 7, 6, 3], talk: [2, 5, 4, 0, 3, 6], near: 0, mouths: [] },
  // 0 hand on hip, 1 front, 2 waves, 3 explains, 4 front arms crossed, 5 front shrug, 6 clipboard, 7 thumbs up
  roxie: { src: "npc_roxie_poses", w: 265, h: 349, ax: 114, foot: 346, tall: 339, front: 1, wave: 2, idle: [0, 6, 4, 0, 6], talk: [3, 1, 7, 5], near: 0,
    mouths: [{"lip":[[119,87],[126,89.5],[134,89.5],[141,86],[147,80]],"chin":97,"base":106,"d":5.5},{"lip":[[114,79],[120,86],[130,89],[140,87],[148,81]],"chin":96,"base":105,"d":5.5},{"lip":[[90,87.5],[98,89],[106,87.5],[114,83],[120,78]],"chin":97,"base":106,"d":5.5},{"lip":[[94,86],[102,88],[109,87],[116,83],[121,79.5]],"chin":95,"base":104,"d":5.5},{"lip":[[95,80],[102,86],[111,88.5],[121,86.5],[129,80.5]],"chin":97,"base":106,"d":5.5},{"lip":[[100,76],[107,85],[118,88],[128,86.5],[136,82]],"chin":98,"base":107,"d":5.5},{"lip":[[92,84],[99,86.5],[106,87],[115,84.5],[123,79]],"chin":95,"base":104,"d":5.5},{"lip":[[89,86],[97,88.3],[104,88.3],[114,85.5],[120.5,80]],"chin":96,"base":105,"d":5.5}] },
  // 0-3 walk, 4 front, 5 front waving, 6 explains, 7 carries a box
  chip: { src: "npc_chip_poses", w: 209, h: 340, ax: 110, foot: 337, tall: 331, front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 4, 6, 7], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[86,68],[96,73],[108,75],[121,74],[129,73],[138,69]],"chin":83,"base":92,"d":4.5,"beak":true},{"lip":[[95,65],[105,70],[115,74.5],[124,76],[134,75],[143,72]],"chin":84,"base":93,"d":4.5,"beak":true},{"lip":[[80,77],[89,76],[98,73],[105,68.5]],"chin":88,"base":97,"d":4.5,"beak":true},{"lip":[[77,75],[87,75],[98,72],[106,70],[112,66]],"chin":84,"base":93,"d":4.5,"beak":true}] },
  // 0 stands, 1 pocket watch, 2 wing on hip, 3 polishes a lamp, 4 stands, 5 waves, 6 explains, 7 welcome, 8-10 walk. Madam Plume of the Bazaar
  bazaar_lion: { src: "npc_plume_poses", w: 309, h: 347, ax: 164, foot: 344, tall: 339, front: 4, wave: 5, idle: [0, 1, 3, 2, 3], talk: [6, 2, 7, 4], near: 4, walk: [8, 9, 10],
    mouths: [{"swing":-0.2,"hinge":[150.7,38],"low":[[150.7,38],[139.5,42],[130.7,47],[126.5,54.5],[127,62],[130.7,65.5],[132,61],[135.7,55],[142,52.7],[151.5,53]],"gap":[[150.7,38],[139.5,42],[130.7,47],[135.7,55],[142,52.7]]},{"swing":-0.2,"hinge":[145.7,46],"low":[[145.7,46],[135,50.5],[125,59],[123.5,67],[127,74],[130.5,74],[131,67],[138,58.5],[153,57]],"gap":[[145.7,46],[135,50.5],[125,59],[131,67],[138,58.5]]},{"swing":-0.2,"hinge":[140.5,43],"low":[[140.5,43],[132,49.5],[125.5,57],[125,66],[129,74],[131.5,73],[131.5,66],[137,57.5],[149,54.5]],"gap":[[140.5,43],[132,49.5],[125.5,57],[131.5,66],[137,57.5]]},{"swing":-0.2,"hinge":[138.5,48],"low":[[138.5,48],[130.5,52.5],[122,61],[120,69],[124,78],[127,77],[127.5,69],[133,60],[145.5,57]],"gap":[[138.5,48],[130.5,52.5],[122,61],[127.5,69],[133,60]]},{"swing":-0.2,"hinge":[158.5,39],"low":[[158.5,39],[149,44.5],[143,50.5],[141,57],[144,64],[146.5,63],[147,58],[149,54],[158.5,54]],"gap":[[158.5,39],[149,44.5],[143,50.5],[147,58],[149,54]]},{"swing":-0.2,"hinge":[158.5,36.5],"low":[[158.5,36.5],[147.3,40.5],[138.5,45.5],[134.3,53.0],[134.8,60.5],[138.5,64.0],[139.8,59.5],[143.5,53.5],[149.8,51.2],[159.3,51.5]],"gap":[[158.5,36.5],[147.3,40.5],[138.5,45.5],[143.5,53.5],[149.8,51.2]]},{"swing":-0.2,"hinge":[158.5,38.7],"low":[[158.5,38.7],[147.3,42.7],[138.5,47.7],[134.3,55.2],[134.8,62.7],[138.5,66.2],[139.8,61.7],[143.5,55.7],[149.8,53.4],[159.3,53.7]],"gap":[[158.5,38.7],[147.3,42.7],[138.5,47.7],[143.5,55.7],[149.8,53.4]]},{"swing":-0.2,"hinge":[159.5,36],"low":[[159.5,36],[148.3,40],[139.5,45],[135.3,52.5],[135.8,60],[139.5,63.5],[140.8,59],[144.5,53],[150.8,50.7],[160.3,51]],"gap":[[159.5,36],[148.3,40],[139.5,45],[144.5,53],[150.8,50.7]]}] },
  // 0-3 walk, 4 front, 5 front waving, 6 explains, 7 writes on his clipboard
  clinic_doc: { src: "npc_hoot_poses", w: 328, h: 317, ax: 172, foot: 314, tall: 302, front: 4, wave: 5, idle: [7, 4, 7, 4], talk: [6, 4, 6, 4], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[158,84],[164,87],[170,96],[176,87],[183,84]],"chin":105,"base":114,"d":7,"beak":true},{"lip":[[154.5,84],[160.5,87],[166.5,96],[172.5,87],[179.5,84]],"chin":105,"base":114,"d":7,"beak":true},{"lip":[[140,80],[141.5,86],[145,93.5],[152,84.5],[163,82]],"chin":102,"base":111,"d":7,"beak":true},{"lip":[[142,92],[144,99],[147.5,107],[153,98],[161,94]],"chin":115,"base":124,"d":7,"beak":true}] },
  // 0-3 walk, 4 hands on hips, 5 waves, 6 explains, 7 holds up a medicine bottle
  doc: { src: "npc_featherstone_poses", w: 223, h: 333, ax: 111, foot: 330, tall: 322, front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 4, 7, 6], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[88,84],[94,90.5],[104,93.5],[114,91.5],[121,85]],"chin":103,"base":112,"d":5.5},{"lip":[[99,86],[106,92],[117,93.5],[126,90],[133,82.5]],"chin":103,"base":112,"d":5.5},{"lip":[[87,91],[94,92.5],[102,91],[111.5,85]],"chin":103,"base":112,"d":5.5},{"lip":[[85,92],[93,95.5],[103,94],[113,86.5]],"chin":105,"base":114,"d":5.5}] }
};
const cells = {};
for (const id in SETS) SETS[id].mouths.forEach((m, i) => m && addMouth(`${id}#${i}`, m));

function cell(id, i) {
  const S = SETS[id], got = cells[id] || (cells[id] = { img: hiPic(`assets/${S.src}.webp?v=579`), pics: [] });
  if (!got.img.complete || !got.img.naturalWidth) return null;
  if (!got.pics[i]) { const hq = got.img.q || 1, q = (S.q || 1) * hq, W = S.w * q, H = S.h * q, c = document.createElement("canvas"); c.width = W; c.height = H; c.q = hq; c.getContext("2d").drawImage(got.img, i % 4 * W, (i >> 2) * H, W, H, 0, 0, W, H); got.pics[i] = c; }
  return got.pics[i];
}
export const hasPoses = (id) => Boolean(SETS[id]);
export const loadPoses = (id) => { if (SETS[id]) cell(id, 0); };

// Draws with the feet at 0,0. height = how tall he stands on the screen. Returns false while the sheet is loading.
export function drawPosed(ctx, npc, height, time, { near, talking, walking, line }) {
  const S = SETS[npc.id]; if (!S || (walking && !S.walk)) return false; // no walk in the set: he has a walk sheet of his own
  const a = npc.posed || (npc.posed = { face: npc.facing || 1, turn: 0, t: time, near: false, wave: 0, idle: 0, next: time + 4, line: null, pose: S.idle[0], say: 0 });
  const dt = Math.max(0, Math.min(0.1, time - a.t)); a.t = time;
  const want = npc.facing || 1;
  if (want !== a.face && a.turn <= 0) a.turn = 0.26;          // start turning: show the front view first
  if (a.turn > 0) { a.turn -= dt; if (a.turn <= 0) a.face = want; }
  if (near && !a.near) a.wave = 1.9; a.near = near; a.wave = Math.max(0, a.wave - dt);
  if (talking) {
    if (a.line !== line || a.pose == null || !a.was) { a.line = line; a.pose = a.wave > 0.6 ? S.wave : S.talk[a.say++ % S.talk.length]; }
  } else if (near) a.pose = a.wave > 0 ? S.wave : S.near;
  else if (time > a.next || a.was || !S.idle.includes(a.pose)) { a.idle = (a.idle + 1) % S.idle.length; a.pose = S.idle[a.idle]; a.next = time + 4.5 + Math.random() * 4; }
  a.was = talking;
  let i = a.pose;
  if (walking && S.walk) { i = S.walk[Math.floor((npc.stepPhase || 0) * 0.62) % S.walk.length]; a.face = want; a.turn = 0; }
  else if (a.turn > 0) i = S.front;
  const still = cell(npc.id, i); if (!still) return false;
  const key = `folk${npc.id}#${i}`, img = S.painted ? withFace(key, key, still, S.w, S.h, { mouth: talking ? mouthOf(talkOpen(time)) : -1, lids: blinking(npc.id), k: S.q }) : talkingPicture(`${npc.id}#${i}`, still, talking, time), k = height / S.tall, breath = walking ? 1 : 1 + Math.sin(time * 1.9 + npc.id.length) * 0.004;
  ctx.save(); if (a.face > 0) ctx.scale(-1, 1);
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, -S.ax * k, -S.foot * k * breath + 3, S.w * k, S.h * k * breath);
  ctx.restore(); return true;
}
