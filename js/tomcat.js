// v3.0.20: the jetpack cat, drawn sharp and with real poses (made with Gemini): hovers, speeds along, turns through a front view,
// winds up, throws, gets knocked back, laughs. Everything is measured from the middle of his jacket.
import { hiPic } from "./hires.js?v=580";
import { redEye } from "./redeyes.js?v=580";
const W = 298, H = 332, AX = 160, AY = 168, FEET = 155, TALL = 318;
const EYES = [[23, -89, 62, -90], [13, -89, 50, -87], [100, -61], [-22, -85, 19, -84], [-11, -88, 28, -92], [32, -85, 67, -83], [], []];
const JETS = [[-68, 45], [-87, 40], [-78, 14], [-65, 52, 66, 54], [-69, 55], [-85, 36], [-72, 78], [-66, 63]];
let img = null;
export const loadTomcat = () => { if (!img && typeof Image !== "undefined") { img = hiPic("assets/hench_tomcat_poses.webp?v=580"); } };

export function drawTomcat(ctx, en, time, x, footY, scale, flash) {
  loadTomcat(); if (!img || !img.complete || !img.naturalWidth) return false;
  const a = en.cat || (en.cat = { t: time, face: en.facing || -1, turn: 0, tilt: 0, hurt: 0, laugh: 0, tuck: 0, pose: 0, held: 0, threw: false });
  const dt = Math.max(0, Math.min(0.1, time - a.t)); a.t = time;
  const want = en.facing || -1; if (want !== a.face && a.turn <= 0) a.turn = 0.24;
  if (a.turn > 0) { a.turn -= dt; if (a.turn <= 0.12) a.face = want; }
  if (flash) a.hurt = 0.3; a.hurt = Math.max(0, a.hurt - dt);
  if (en.punchTimer > 0) a.threw = true; else if (a.threw) { a.threw = false; if (Math.random() < 0.4) a.laugh = 1.1; }
  a.laugh = Math.max(0, a.laugh - dt); a.held += dt;
  const ahead = (en.vx || 0) * a.face, throwing = en.punchTimer > 0, winding = !throwing && en.isRunning && en.fireTimer < 0.42;
  let pose = Math.sin(time * 1.7 + (en.id || 0)) > 0.1 ? 1 : 0;
  if (ahead > (a.pose === 2 ? 40 : 110)) pose = 2;
  if (pose !== a.pose && pose < 3 && a.held < 1.1) pose = a.pose; // no flickering between flying and hovering
  if (pose !== a.pose) { a.pose = pose; a.held = 0; }
  if (a.laugh > 0) pose = 7;
  if (winding) pose = 4;
  if (throwing) pose = 5;
  if (a.turn > 0 && !throwing) pose = 3;
  if (a.hurt > 0) pose = 6;
  const k = scale * 206 / TALL, lean = pose === 2 ? 0 : Math.max(-0.16, Math.min(0.2, ahead * 0.0011)); a.tilt += (lean - a.tilt) * Math.min(1, dt * 7);
  ctx.save(); ctx.translate(x, footY - FEET * k); ctx.scale(a.face * k, k); ctx.rotate(a.tilt + Math.sin(time * 2.3 + (en.id || 0)) * 0.025);
  // flames out of the bottles
  ctx.globalCompositeOperation = "lighter"; const J = JETS[pose], push = pose === 2 ? 1.35 : 1;
  for (let i = 0; i < J.length; i += 2) {
    const len = (62 + Math.sin(time * 47 + i * 2 + (en.id || 0)) * 9) * push;
    ctx.save(); ctx.translate(J[i], J[i + 1]); ctx.rotate(pose === 2 ? 0.95 : pose === 6 ? 0.5 : pose === 3 ? 0 : 0.16);
    for (const [w, l, c] of [[19, 1, "255,96,20,0.5"], [12, 0.72, "255,170,50,0.75"], [6, 0.45, "255,250,215,0.95"]]) {
      const g = ctx.createLinearGradient(0, -4, 0, len * l); g.addColorStop(0, `rgba(${c})`); g.addColorStop(1, `rgba(${c.split(",").slice(0, 3).join()},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.55, -3); ctx.quadraticCurveTo(-w, len * l * 0.4, 0, len * l); ctx.quadraticCurveTo(w, len * l * 0.4, w * 0.55, -3); ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over"; ctx.imageSmoothingQuality = "high";
  const q = img.q || 1, put = () => ctx.drawImage(img, pose % 4 * W * q, (pose >> 2) * H * q, W * q, H * q, -AX, -AY, W, H);
  put();
  if (flash) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; put(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
  const e = EYES[pose]; for (let i = 0; i < e.length; i += 2) redEye(ctx, e[i], e[i + 1], 15, 0.94);
  ctx.restore();
  return true;
}
