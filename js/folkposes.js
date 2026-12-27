// v3.0.15: shopkeepers with a whole set of poses (drawn by Gemini) instead of one picture that flips over.
// Each sheet is 4 across, 2 down. The three-quarter drawings face LEFT and are mirrored to face right.
// Turning around goes through the front view. While somebody talks he keeps ONE pose per sentence and only his mouth moves.
import { talkingPicture, addMouth } from "./mouths.js?v=527";

const SETS = {
  // 0 hand on hip, 1 front, 2 waves, 3 explains, 4 front arms crossed, 5 front shrug, 6 clipboard, 7 thumbs up
  roxie: { src: "npc_roxie_poses", w: 246, h: 368, ax: 118, foot: 365, tall: 359, front: 1, wave: 2, idle: [0, 6, 4, 0, 6], talk: [3, 1, 7, 5], near: 0,
    mouths: [{"lip":[[94,80],[100,82],[106,83],[112,80.5],[117.5,75.5]],"chin":88,"base":97,"d":5.5},{"lip":[[78,75],[82,80],[88,82],[93,80.5],[98,82],[103,80],[107,75]],"chin":88,"base":97,"d":5.5},{"lip":[[94.5,81],[102,83],[111,82],[117,78],[121,75.5]],"chin":88,"base":97,"d":5.5},{"lip":[[93.5,81],[100,83],[108.5,82],[115,78.5],[118.5,75.5]],"chin":88,"base":97,"d":5.5},{"lip":[[117.5,75.5],[122,80.5],[127,82.5],[131,81],[135.5,82.5],[141,80],[145,75.5]],"chin":90,"base":99,"d":5.5},{"lip":[[118,72.5],[123,77.5],[128,79.5],[132,78.5],[136.5,79.5],[141.5,77],[146,72]],"chin":87,"base":96,"d":5.5},{"lip":[[93.5,89],[98.5,91],[106,90],[112,85],[117,79.5]],"chin":94,"base":103,"d":5.5},{"lip":[[97.5,81],[102.5,83.5],[110,82],[116,77.5],[120.5,74.5]],"chin":89,"base":98,"d":5.5}] },
  // 0-3 walk, 4 front, 5 front waving, 6 explains, 7 carries a box
  chip: { src: "npc_chip_poses", w: 217, h: 372, ax: 110, foot: 369, tall: 363, front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 4, 6, 7], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[89.5,78],[96,79],[102.5,80.5],[110,84],[117.5,80.5],[125,79],[131,77.5]],"chin":92,"base":101,"d":5.5,"beak":true},{"lip":[[89.5,77.5],[96,79],[104,80.5],[110.5,84],[117.5,80.5],[124,79],[131,77.5]],"chin":92,"base":101,"d":5.5,"beak":true},{"lip":[[88,82],[93.5,80.5],[101,79],[108.5,77],[115.5,74]],"chin":92,"base":101,"d":5.5,"beak":true},{"lip":[[87.5,80.5],[93.5,78],[101,77],[108.5,77],[115,74.5]],"chin":90,"base":99,"d":5.5,"beak":true}] },
  // 0-3 walk, 4 stands, 5 waves, 6 explains, 7 holds up a bottle. Madam Plume of the Bazaar
  bazaar_lion: { src: "npc_plume_poses", w: 303, h: 362, ax: 168, foot: 359, tall: 355, front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 7, 6, 4], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"swing":-0.24,"hinge":[135,37],"low":[[135,37],[131,40.5],[122.5,44.5],[112.5,48],[106,53],[104.5,61.5],[107.5,66.5],[111,64],[115,56.5],[124,51],[134,49]],"gap":[[135,37],[122.5,44.5],[112.5,48],[114,56],[124,50]]},{"swing":-0.24,"hinge":[138.3,36.5],"low":[[138.3,36.5],[134.3,40.0],[125.8,44.0],[115.8,47.5],[109.3,52.5],[107.8,61.0],[110.8,66.0],[114.3,63.5],[118.3,56.0],[127.3,50.5],[137.3,48.5]],"gap":[[138.3,36.5],[125.8,44.0],[115.8,47.5],[117.3,55.5],[127.3,49.5]]},{"swing":-0.24,"hinge":[130.3,38.5],"low":[[130.3,38.5],[126.3,42.0],[117.8,46.0],[107.8,49.5],[101.3,54.5],[99.8,63.0],[102.8,68.0],[106.3,65.5],[110.3,58.0],[119.3,52.5],[129.3,50.5]],"gap":[[130.3,38.5],[117.8,46.0],[107.8,49.5],[109.3,57.5],[119.3,51.5]]},{"swing":-0.24,"hinge":[142.3,38.5],"low":[[142.3,38.5],[138.3,42.0],[129.8,46.0],[119.8,49.5],[113.3,54.5],[111.8,63.0],[114.8,68.0],[118.3,65.5],[122.3,58.0],[131.3,52.5],[141.3,50.5]],"gap":[[142.3,38.5],[129.8,46.0],[119.8,49.5],[121.3,57.5],[131.3,51.5]]}] },
  // 0-3 walk, 4 front, 5 front waving, 6 explains, 7 writes on his clipboard
  clinic_doc: { src: "npc_hoot_poses", w: 367, h: 347, ax: 201, foot: 344, tall: 337, front: 4, wave: 5, idle: [7, 4, 7, 4], talk: [6, 4, 6, 4], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[186,92],[193,95],[200,106.5],[207,95],[214,92]],"chin":115,"base":127,"d":8,"beak":true},{"lip":[[185,92],[192,95],[199,106.5],[206,95],[213,92]],"chin":115,"base":127,"d":8,"beak":true},{"lip":[[161,86],[166,91],[173,100.5],[179,90],[187,87]],"chin":109,"base":121,"d":8,"beak":true},{"lip":[[168,102],[173,105],[181,114],[187,104],[195,100]],"chin":122,"base":134,"d":8,"beak":true}] },
  // 0-3 walk, 4 hands on hips, 5 waves, 6 explains, 7 holds up a medicine bottle
  doc: { src: "npc_featherstone_poses", w: 249, h: 342, ax: 124, foot: 339, tall: 334, front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 4, 7, 6], near: 4, walk: [0, 1, 2, 3],
    mouths: [null,null,null,null,{"lip":[[109.7,92.5],[113.5,98],[119.7,99.5],[124,98.5],[128.5,99.5],[134.7,98],[139,92.5]],"chin":108,"base":118,"d":5.5},{"lip":[[110.0,93.5],[113.8,99],[120.0,100.5],[124.3,99.5],[128.8,100.5],[135.0,99],[139.3,93.5]],"chin":109,"base":119,"d":5.5},{"lip":[[98.8,96],[105.5,98],[111.8,96.8],[118.5,92]],"chin":106,"base":116,"d":5.5},{"lip":[[101.5,96],[109,98],[115.3,96],[120.7,92]],"chin":106,"base":116,"d":5.5}] }
};
const cells = {};
for (const id in SETS) SETS[id].mouths.forEach((m, i) => m && addMouth(`${id}#${i}`, m));

function cell(id, i) {
  const S = SETS[id], got = cells[id] || (cells[id] = { img: Object.assign(new Image(), { src: `assets/${S.src}.webp?v=527` }), pics: [] });
  if (!got.img.complete || !got.img.naturalWidth) return null;
  if (!got.pics[i]) { const c = document.createElement("canvas"); c.width = S.w; c.height = S.h; c.getContext("2d").drawImage(got.img, i % 4 * S.w, (i >> 2) * S.h, S.w, S.h, 0, 0, S.w, S.h); got.pics[i] = c; }
  return got.pics[i];
}
export const hasPoses = (id) => Boolean(SETS[id]);
export const loadPoses = (id) => { if (SETS[id]) cell(id, 0); };

// Draws with the feet at 0,0. height = how tall he stands on the screen. Returns false while the sheet is loading.
export function drawPosed(ctx, npc, height, time, { near, talking, walking, line }) {
  const S = SETS[npc.id]; if (!S) return false;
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
  const img = talkingPicture(`${npc.id}#${i}`, still, talking, time), k = height / S.tall, breath = walking ? 1 : 1 + Math.sin(time * 1.9 + npc.id.length) * 0.004;
  ctx.save(); if (a.face > 0) ctx.scale(-1, 1);
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, -S.ax * k, -S.foot * k * breath + 3, S.w * k, S.h * k * breath);
  ctx.restore(); return true;
}
