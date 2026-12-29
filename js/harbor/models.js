// THE BOATS, WRECKS AND CHARACTERS. Hulls are real 3D shapes wearing the painted boat art from the 2D game.
import * as THREE from "./three.module.min.js";
import { hiSrc } from "../hires.js?v=564";
import { WEB_ART } from "../webart.js?v=564";
export const TEX = {}, FACES = {};
const V = "?v=564", FILES = { harbor: "story/harbor.webp", heroHull: "harbor/hull_hero.jpg", badHull: "harbor/hull_enemy.jpg", cowl: "harbor/cowl.jpg", rust: "harbor/rust.jpg", boom: "sky/boom.webp", gator: "boss_gator_anim.webp",
  mine: "story/sea_mine.webp", planks: "story/sea_planks.webp", crate: "story/sea_crate.webp", vial: "harbor/water_vial.webp", medkit: "harbor/medkit_pack.webp", rapid: "harbor/battery_pack.webp", shield: "harbor/shield_cell.webp" };
// Betto has no drawing from behind yet. Put one in as assets/betto_back_sheet.png (like Petra's) and add back: "betto_back_sheet" here.
const HEROES = { cockatoo: { back: "hero_back_sheet", front: "hero_front_sheet", q3: "hero_3q_sheet", side: "hero_side_sheet" }, petra: { back: "petra_back_sheet", front: "petra_front_sheet", q3: "petra_3q_sheet", side: "petra_side_sheet" },
  socrates: { back: "socrates_back_sheet", front: "socrates_front_sheet", q3: "socrates_3q_sheet", side: "socrates_side_sheet" }, betto: { side: "betto_side_sheet" } };
const picture = (src) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error("missing " + src)); i.src = src; });
const finish = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export async function loadArt() {
  await Promise.all(Object.entries(FILES).map(async ([k, f]) => { const t = new THREE.Texture(await picture("assets/" + f + V)); t.needsUpdate = true; TEX[k] = finish(t); if (k === "harbor") t.colorSpace = THREE.NoColorSpace; }));
  TEX.rust.wrapS = TEX.rust.wrapT = THREE.RepeatWrapping;
}
export async function loadHero(id) { // one standing drawing from each side, cut out of the hero's own sheets
  const who = HEROES[id] || HEROES.cockatoo; if (FACES[id]) return; const out = {};
  await Promise.all(Object.entries(who).map(async ([k, f]) => { const png = `assets/${f}.png`; let src = hiSrc(png + V); if (src.startsWith(png) && WEB_ART.has(png)) src = `assets/web/${f}.webp${V}`; let im; try { im = await picture(src); } catch { im = await picture(png + V); }
    const c = document.createElement("canvas"), w = im.naturalWidth / 7; c.width = w; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, w * 6, 0, w, c.height, 0, 0, w, c.height); out[k] = finish(new THREE.CanvasTexture(c)); }));
  FACES[id] = out;
}
export function freeArt() { for (const k in TEX) { TEX[k].dispose(); delete TEX[k]; } for (const k in FACES) { for (const n in FACES[k]) FACES[k][n].dispose(); delete FACES[k]; } M = null; }
const lerp = (a, b, k) => a + (b - a) * k, cl = (x) => Math.max(0, Math.min(1, x));
const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .62, metalness: .15, side: THREE.DoubleSide, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (r, r2, h, m, x = 0, y = 0, z = 0, n = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, n), m); o.position.set(x, y, z); return o; };
const LID = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); // invisible cover: keeps the sea from drawing inside the cockpit
let M; const mats = () => M ||= { hero: mat({ map: TEX.heroHull }), bad: mat({ map: TEX.badHull }), cowl: mat({ map: TEX.cowl, metalness: .3, roughness: .45 }), dark: mat({ color: 0x2b2d2e, metalness: .4, roughness: .5 }), gun: mat({ color: 0x4a4e50, metalness: .6, roughness: .35 }), floor: mat({ color: 0x3a3229, roughness: .95 }), yellow: mat({ color: 0xb9862c, roughness: .7 }), red: mat({ color: 0x7d2b28, roughness: .7 }), can: mat({ color: 0xa33b22, roughness: .6 }), seat: mat({ color: 0x6b4327, roughness: .8 }), rust: mat({ map: TEX.rust, color: 0xb4c0c2, roughness: .85, metalness: .1 }), brass: mat({ color: 0x9c7434, metalness: .5, roughness: .4 }), glass: mat({ color: 0x9fc4c8, transparent: true, opacity: .32, roughness: .1 }), slime: new THREE.MeshBasicMaterial({ color: 0x8cf23a }), spike: mat({ color: 0x77604f, metalness: .5, roughness: .5 }) };

function strip(rows, m) { // rows of [x,y,z,u,v]
  const p = [], uv = [], ix = [], n = rows[0].length;
  for (const r of rows) for (const q of r) { p.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
function hull(L, W, hi, m, rim, repeat = 1, cockpit = .6) {
  const G = new THREE.Group(), N = 26, st = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, hw = W * (t < .42 ? lerp(.9, 1, t / .42) : Math.pow(cl(1 - Math.pow((t - .42) / .58, 2.3)), .8)) + .015;
    const top = hi * (.85 + .62 * Math.pow(t, 2.4)), a = cl((t - .35) / .65), b = cl((t - .58) / .42);
    st.push({ t, z: (t - .5) * L, hw, top, ch: lerp(-.06 * hi, top, a * a), cw: hw * lerp(.84, .6, a), keel: lerp(-.52 * hi, top, Math.pow(b, 2.3)) });
  }
  for (const s of [1, -1]) {
    G.add(strip(st.map((q) => [0, .33, .66, 1].map((k) => [s * lerp(q.hw, q.cw, k * k), lerp(q.top, q.ch, k), q.z, q.t * repeat, 1 - k * .74])), m));
    G.add(strip(st.map((q) => [[s * q.cw, q.ch, q.z, q.t * repeat, .26], [0, q.keel, q.z, q.t * repeat, .02]]), m));
    const c = new THREE.CatmullRomCurve3(st.filter((_, i) => i % 2 === 0).map((q) => new THREE.Vector3(s * q.hw, q.top, q.z)));
    G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .055 * hi, 6), rim));
    G.add(strip(st.filter((q) => q.t <= cockpit + .03).map((q) => [[s * q.hw, q.top, q.z, q.t * repeat, .5], [s * (q.hw - .16 * hi), q.top, q.z, q.t * repeat, .45], [s * (q.hw - .2 * hi), .3 * hi, q.z, q.t * repeat, .2]]), m));
  }
  G.add(strip(st.filter((q) => q.t <= cockpit + .03).map((q) => [[-q.hw + .1, .3 * hi, q.z, 0, 0], [q.hw - .1, .3 * hi, q.z, 1, 1]]), mats().floor));
  G.add(strip(st.filter((q) => q.t >= cockpit).map((q) => [-1, -.5, 0, .5, 1].map((k) => [k * q.hw, q.top + .1 * hi * (1 - k * k) * (1 - q.t), q.z, (.52 + k * .12), .52 + (q.t - .8) * .5])), m));
  const lid = strip(st.filter((q) => q.t <= cockpit + .03).map((q) => [[-q.hw, q.top - .04, q.z, 0, 0], [q.hw, q.top - .04, q.z, 1, 1]]), LID); lid.renderOrder = 1; G.add(lid);
  const s0 = st[0]; G.add(strip([[[-s0.hw, s0.top, s0.z, .4, .95], [s0.hw, s0.top, s0.z, .65, .95]], [[-s0.cw, s0.ch, s0.z, .4, .3], [s0.cw, s0.ch, s0.z, .65, .3]], [[-.02, s0.keel, s0.z, .52, .05], [.02, s0.keel, s0.z, .52, .05]]], m));
  const sc = st.find((q) => q.t >= cockpit); G.add(box(sc.hw * 1.9, sc.top - .3 * hi, .06, mats().floor, 0, (sc.top + .3 * hi) / 2, sc.z));
  G.userData.at = (t) => st[Math.round(t * N)]; return G;
}
function outboard(m) {
  const g = new THREE.Group(), c = mats();
  const s = new THREE.Shape(); s.moveTo(-.42, 0); s.lineTo(-.46, .5); s.quadraticCurveTo(-.4, .78, -.1, .8); s.lineTo(.22, .74); s.quadraticCurveTo(.4, .68, .4, .4); s.lineTo(.36, 0);
  const e = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 3 }); e.translate(0, 0, -.25); const uv = e.attributes.uv, p = e.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + (Math.abs(e.attributes.normal.getZ(i)) < .6 ? p.getZ(i) : p.getX(i)) * 1.1, Math.abs(e.attributes.normal.getY(i)) > .75 ? .8 + p.getX(i) * .3 : p.getY(i) * 1.15 + .04); // the painted engine cover
  const cowl = new THREE.Mesh(e, c.cowl); cowl.rotation.y = Math.PI / 2; g.add(cowl);
  g.add(box(.3, .9, .36, c.dark, 0, -.42, 0), box(.5, .05, .6, c.dark, 0, -.62, -.05), box(.12, .5, .3, c.dark, 0, -1.05, 0)); const pr = new THREE.Group(); pr.position.set(0, -1, -.3); for (let i = 0; i < 3; i++) { const b = box(.1, .3, .03, c.brass, 0, .16, 0), h = new THREE.Group(); h.rotation.z = i * 2.094; h.add(b); pr.add(h); } g.add(pr); g.userData.prop = pr; return g;
}
function gun(s = 1) {
  const c = mats(), g = new THREE.Group(), top = new THREE.Group(); g.add(cyl(.09, .24, .42, c.dark, 0, .2, 0, 8)); top.position.y = .52; g.add(top);
  top.add(box(.2, .2, .62, c.gun, 0, 0, 0), box(.2, .22, .22, c.can, .22, -.06, -.05), box(.05, .12, .1, c.dark, 0, .15, -.1)); const b = cyl(.045, .045, .8, c.gun, 0, .02, .65, 8); b.rotation.x = Math.PI / 2; const j = cyl(.075, .075, .4, c.dark, 0, .02, .46, 8); j.rotation.x = Math.PI / 2; const e = cyl(.07, .07, .12, c.dark, 0, .02, 1.05, 8); e.rotation.x = Math.PI / 2; top.add(b, j, e);
  g.scale.setScalar(s); g.userData.top = top; return g;
}
export function speedboat(bad, big = 1) {
  const c = mats(), b = new THREE.Group(), h = hull(7.4 * big, 1.32 * big, big, bad ? c.bad : c.hero, bad ? c.red : c.yellow); b.add(h);
  const e = bad && big > 1 ? [-1.6, 0, 1.6] : bad ? [0] : [-.42, .42], z0 = -3.7 * big; b.userData.props = [];
  for (const x of e) { const o = outboard(); o.position.set(x, .75 * big, z0 - .35); o.scale.setScalar(big > 1 ? 1.7 : 1.05); b.add(o); b.userData.props.push(o.userData.prop); }
  const dk = h.userData.at(.77), g = gun(big > 1 ? 1.8 : 1.15); g.position.set(0, dk.top + .02, dk.z); b.add(g); b.userData.gun = g.userData.top;
  const wz = h.userData.at(.62), w = new THREE.Mesh(new THREE.PlaneGeometry(1.7 * big, .62 * big), c.glass); w.position.set(0, wz.top + .32 * big, wz.z + .1); w.rotation.x = -.55; b.add(w); for (const x of [-.86, 0, .86]) { const f = box(.05, .66 * big, .05, c.dark, x * big, wz.top + .32 * big, wz.z + .1); f.rotation.x = -.55; b.add(f); } const tb = box(1.76 * big, .05, .05, c.dark, 0, wz.top + .6 * big, wz.z - .07 * big); b.add(tb);
  if (big === 1) { for (const x of [-.72, -.3]) { b.add(box(.32, .46, .22, c.can, x, .56, -2.7), box(.2, .06, .06, c.dark, x, .84, -2.7)); } b.add(box(.6, .5, .12, c.seat, .62, .75, -.55), box(.6, .12, .5, c.seat, .62, .5, -.3)); const wh = new THREE.Mesh(new THREE.TorusGeometry(.2, .028, 6, 18), c.dark); wh.position.set(0, 1.05, wz.z - .28); wh.rotation.x = -.4; b.add(wh); }
  if (bad) for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const q = h.userData.at(.62 + i * .042), k = new THREE.Mesh(new THREE.ConeGeometry(.08 * big, .62 * big, 6), c.spike); k.position.set(s * (q.hw + .16 * big), q.top - .14 * big, q.z + .08); k.rotation.set(1.05, 0, s * -1.2); b.add(k); }
  if (bad) { const k = new THREE.Mesh(new THREE.ConeGeometry(.13 * big, 1.1 * big, 7), c.spike); k.rotation.x = Math.PI / 2; k.position.set(0, 1.42 * big, 4.1 * big); b.add(k); }
  if (big > 1) { for (const s of [1, -1]) for (const z of [-4.6, -2.9]) { b.add(cyl(.62, .62, 1.7, c.slime, s * 1.85, 1.75, z, 16)); for (const y of [.95, 1.75, 2.6]) b.add(cyl(.7, .7, .16, c.brass, s * 1.85, y, z, 16)); } }
  return b;
}
export function wreck(L, seed) { // a dead warship: collide with it, hide behind it
  const c = mats(), g = new THREE.Group(), h = hull(L, L * .085, L * .055, c.rust, c.dark, Math.round(L / 22), .02); g.add(h);
  const top = L * .055, y = top * .95, r = (a, b) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647), put = (w, hh, d, x, yy, z) => { const o = box(w, hh, d, c.rust, x, yy + hh / 2, z); const uv = o.geometry.attributes.uv; const u0 = r(0, .6); for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .3, .45 + uv.getY(i) * .5); g.add(o); return o; };
  put(L * .1, L * .05, L * .3, 0, y, -L * .08); put(L * .08, L * .05, L * .16, 0, y + L * .05, -L * .04); put(L * .1, L * .025, L * .07, 0, y + L * .1, 0); put(L * .06, L * .035, L * .06, 0, y + L * .125, -L * .01);
  for (const [z, t] of [[-.14, -.1], [-.22, -.16]]) { const s = cyl(L * .018, L * .024, L * .1, c.rust, 0, y + L * .09, L * z); s.rotation.x = t; g.add(s); }
  for (const [z, a] of [[.16, .4], [.25, -.3], [-.31, 2.8]]) { const t = new THREE.Group(); t.position.set(0, y + (z > .2 ? L * .012 : L * .03), L * z); t.rotation.y = a; t.add(cyl(L * .035, L * .04, L * .03, c.rust, 0, 0, 0, 8)); for (const s of [1, -1]) { const b = cyl(L * .0045, L * .006, L * .11, c.dark, s * L * .012, L * .006, L * .06, 8); b.rotation.x = Math.PI / 2 - .12; t.add(b); } g.add(t); }
  const m = cyl(L * .003, L * .006, L * .16, c.dark, 0, y + L * .21, -L * .03, 6); m.rotation.z = .08; g.add(m); g.add(box(L * .09, L * .003, L * .003, c.dark, 0, y + L * .25, -L * .03), box(L * .06, L * .003, L * .003, c.dark, 0, y + L * .22, -L * .03));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(L * .007, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); lamp.position.set(0, y + L * .165, L * .0); g.add(lamp); g.userData.lamp = lamp; return g;
}
// Painted characters stand in the 3D world and always turn to the camera.
export class Card {
  constructor(h, foot = 0) { this.h = h; const g = new THREE.PlaneGeometry(1, 1); g.translate(0, .5 - foot, 0); this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ alphaTest: .4, color: 0xd6dcda, side: THREE.DoubleSide })); }
  frame(tex, cols, rows, i, flip) {
    const k = tex.uuid + i + flip; if (k === this.k) return; this.k = k; const im = tex.image, c = i % cols, r = Math.floor(i / cols), u = this.mesh.geometry.attributes.uv, a = (c + .003) / cols, b = (c + .997) / cols, t = 1 - r / rows, l = 1 - (r + 1) / rows, x0 = flip ? b : a, x1 = flip ? a : b;
    u.setXY(0, x0, t); u.setXY(1, x1, t); u.setXY(2, x0, l); u.setXY(3, x1, l); u.needsUpdate = true; this.mesh.material.map = tex; this.mesh.material.needsUpdate = !this.had; this.had = 1; this.mesh.scale.set(this.h * (im.width / cols) / (im.height / rows), this.h, 1);
  }
  place(p, cam, lean = 0) { this.mesh.position.copy(p); this.mesh.rotation.set(0, Math.atan2(cam.x - p.x, cam.z - p.z), lean, "YXZ"); }
}
export function ramp() { // planks on barrels: low end at -z, high end at +z
  const c = mats(), g = new THREE.Group(), a = Math.atan2(3.8, 12), wood = [0x7a5a3a, 0x8c6a45, 0x6b4d31].map((q) => mat({ color: q, roughness: .9 }));
  for (let i = 0; i < 7; i++) { const b = box(.76, .16, 12.6, wood[i % 3], (i - 3) * .8, 1.9, 0); b.rotation.x = -a; g.add(b); }
  for (const z of [-3, 1, 5]) { const h = (z + 6) / 12 * 3.8; g.add(box(5.6, .2, .3, wood[2], 0, h - .2, z)); for (const x of [-2.4, 2.4]) g.add(box(.25, h + 1, .25, wood[0], x, h / 2 - .5, z)); }
  for (const x of [-2.3, 0, 2.3]) for (const z of [-3.4, 0, 3.4]) { const b = cyl(.6, .6, 2.2, c.can, x, -.25, z, 12); b.rotation.z = Math.PI / 2; g.add(b); }
  for (const x of [-2.9, 2.9]) { const f = box(.12, .3, 12.6, c.yellow, x, 2.02, 0); f.rotation.x = -a; g.add(f); } return g;
}
