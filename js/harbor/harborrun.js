// HARBOR FIGHT (Level 3): a 3D boat battle. Tune it in RULES, FOES and ROUNDS.
// The 3D picture is drawn on its own canvas and copied onto the game's canvas. Hearts, score, vials, bombs, supers, weapons and saving are the game's own.
//   sea.js = waves, sky, wakes.   models.js = boats, wrecks, ramps, characters.   ../harborride.js = loading, and the fallback without 3D.
import { TUNE, wear } from "../feel.js?v=578";
import * as THREE from "./three.module.min.js";
import { sea, height, U, makeSea, Wake } from "./sea.js?v=578";
import { TEX, FACES, loadArt, loadHero, freeArt, speedboat, wreck, ramp, Card } from "./models.js?v=578";
import { sound } from "../audio.js?v=578";
import { KINDS } from "../magic.js?v=578";
import { rideMagic, SkyRun, FLIGHTS, BOMB } from "../skyrun.js?v=578";
import { cheer, countFreed, drawCheer } from "../redeyes.js?v=578";
import { hiPic } from "../hires.js?v=578";

const W = 1280, H = 720;
const RULES = { cruise: .72, speed: 23, boost: 38, turn: 1.25, hop: 7.8, reach: 165, arena: 330, bombHurt: 9, safe: 1.15 };
const FOES = { // hp is in hits from the Captain's blaster. r = how big a target it is, in meters.
  gun: { hp: 8, speed: 19, r: 3.4, sheet: "henchPigeon", score: 350 }, ram: { hp: 6, speed: 29, r: 3.4, sheet: "henchWolf", score: 400 },
  fly: { hp: 3, speed: 24, r: 2.6, sheet: "henchTomcat", score: 300, air: 1 }, boss: { hp: 190, speed: 16, r: 10, score: 3000, big: 2.8 }
};
const ROUNDS = [["WAVE 1", "SYNDICATE GUNBOATS! KEEP MOVING!", ["gun", "gun", "gun", "gun"]], ["WAVE 2", "RAMMERS AND JETPACK CATS!", ["ram", "gun", "ram", "fly", "gun", "fly", "gun"]], ["WAVE 3", "EVERYTHING THEY HAVE LEFT!", ["gun", "ram", "fly", "gun", "ram", "fly", "gun", "fly", "ram", "gun"]], ["SLUDGE GATOR", "STAY OUT OF THE GREEN RINGS!", ["boss", "gun", "fly"]]];
const STOPS = [[0, 0], [2000, 2], [3000, 3]]; // checkpoints: [distance in the save, round]
const V3 = THREE.Vector3, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
const phone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900;
const q0 = new V3(), q1 = new V3(), q2 = new V3();
const WHITE = [.82, .9, .9], SMOKE = [.13, .13, .14], FIRE = [1, .52, .14], HOT = [1, .85, .5], SLIME = [.5, .95, .2];

// ---------------------------------------------------------------- sounds the rest of the game doesn't have
const noise = { buf: null, engine: null };
function hiss(vol, dur, from, to, type = "lowpass") {
  const ac = sound.ctx; if (!ac || !sound.sfxBus || sound.muted || vol < .01) return;
  if (!noise.buf || noise.buf.sampleRate !== ac.sampleRate) { noise.buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise.buf; s.loop = true; f.type = type; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(sound.sfxBus); s.start(t, Math.random() * .8); s.stop(t + dur);
}
function engine(k, boost) { // every frame turns it up for a moment, so it goes quiet by itself when the game is paused
  const ac = sound.ctx; if (!ac || !sound.sfxBus) return; let e = noise.engine;
  if (!e) { const g = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createOscillator(), b = ac.createOscillator(); a.type = b.type = "sawtooth"; f.type = "lowpass"; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g); g.connect(sound.sfxBus); a.start(); b.start(); e = noise.engine = { a, b, f, g }; }
  const t = ac.currentTime, q = 34 + k * 62 + (boost ? 26 : 0); e.a.frequency.setTargetAtTime(q, t, .08); e.b.frequency.setTargetAtTime(q * 1.51, t, .08); e.f.frequency.setTargetAtTime(180 + k * 620, t, .1); e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(.03 + k * .04, t, .08); e.g.gain.setTargetAtTime(0, t + .25, .08);
}
function engineOff() { const e = noise.engine; if (!e) return; noise.engine = null; try { e.a.stop(); e.b.stop(); e.g.disconnect(); } catch { } }

// ---------------------------------------------------------------- one cloud of soft dots: spray, smoke, fire
class Dots {
  constructor(scene) {
    const N = this.N = phone ? 900 : 1700, D = THREE.DynamicDrawUsage; this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.s = new Float32Array(N); this.L = Array.from({ length: N }, () => ({ t: 0 })); this.i = 0;
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.p, 3).setUsage(D)); g.setAttribute("c", new THREE.BufferAttribute(this.c, 4).setUsage(D)); g.setAttribute("s", new THREE.BufferAttribute(this.s, 1).setUsage(D));
    this.m = new THREE.ShaderMaterial({ uniforms: { h: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 c; attribute float s; uniform float h; varying vec4 vC; void main(){ vC=c; vec4 m=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(s*h/max(.5,-m.z),h*.5); if(s<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `precision mediump float; varying vec4 vC; void main(){ float a=1.-smoothstep(.08,.5,length(gl_PointCoord-.5)); gl_FragColor=vec4(vC.rgb*a*abs(vC.a),a*max(vC.a,0.)); }` });
    const pts = new THREE.Points(g, this.m); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  }
  add(x, y, z, vx, vy, vz, life, s0, s1, col, a, glow, grav = 0) { const q = this.L[this.i = (this.i + 1) % this.N]; Object.assign(q, { x, y, z, vx, vy, vz, t: life, life, s0, s1, col, a, glow, grav }); }
  step(dt) {
    const { p, c, s, L } = this;
    for (let k = 0; k < this.N; k++) {
      const q = L[k]; if (q.t <= 0) { s[k] = 0; continue; }
      q.t -= dt; q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const e = 1 - q.t / q.life, d = 1 - dt * (q.grav ? .4 : 1.4); q.vx *= d; q.vz *= d;
      p[k * 3] = q.x; p[k * 3 + 1] = q.y; p[k * 3 + 2] = q.z; s[k] = q.t > 0 ? lerp(q.s0, q.s1, e) : 0; const a = q.a * (1 - e) * Math.min(1, e * 12 + .3); c[k * 4] = q.col[0]; c[k * 4 + 1] = q.col[1]; c[k * 4 + 2] = q.col[2]; c[k * 4 + 3] = q.glow ? -a : a;
    }
    for (const n in this.g.attributes) this.g.attributes[n].needsUpdate = true;
  }
}

// ---------------------------------------------------------------- anything that floats and drives
class Boat {
  constructor(run, kind, x, z, h) {
    this.run = run; this.kind = kind; const f = this.f = FOES[kind] || {}; this.x = x; this.z = z; this.h = h; this.v = this.side = this.vy = this.pitch = this.roll = this.flash = this.turn = this.bump = this.shot = this.t = this.vx = this.vz = 0; this.y = height(x, z); this.hp = this.maxHp = f.hp || 1; this.r = f.r || 3; this.big = f.big || 1; this.cd = rnd(1, 3); this.spin = Math.random() < .5 ? 1 : -1;
    if (!f.air) { this.body = speedboat(kind !== "hero", this.big); this.body.rotation.order = "YXZ"; run.scene.add(this.body); this.wake = new Wake(run.scene, 1.9 * this.big); }
    if (kind !== "hero") { this.card = new Card(kind === "boss" ? 9 : 3.2, f.air ? .5 : .02); run.scene.add(this.card.mesh); }
  }
  move(dt, thr, steer, top) { // thr -1..1, steer -1..1 (right is +)
    const wet = this.air ? 0 : 1; this.turn += (steer - this.turn) * ease(5, dt); const want = thr * (thr < 0 ? top * .35 : top); this.v += (want - this.v) * ease(want > this.v ? .95 : .8, dt) * wet;
    this.h -= this.turn * RULES.turn / Math.sqrt(this.big) * cl(Math.abs(this.v) / 9) * dt * (this.v < -1 ? -1 : 1) * (this.stunt ? 0 : this.air ? .3 : 1); this.side += this.turn * this.v * .55 * dt * wet; this.side *= 1 - ease(1.9, dt);
    const s = Math.sin(this.h), c = Math.cos(this.h); this.vx = s * this.v + c * this.side; this.vz = c * this.v - s * this.side; this.x += this.vx * dt; this.z += this.vz * dt; this.float(dt);
  }
  float(dt) { // ride the waves: feel the water under bow, stern and both sides
    const s = Math.sin(this.h), c = Math.cos(this.h), L = 3.1 * this.big, B = 1.25 * this.big, bow = height(this.x + s * L, this.z + c * L), st = height(this.x - s * L, this.z - c * L), a = height(this.x + c * B, this.z - s * B), b = height(this.x - c * B, this.z + s * B), y = (bow + st + a + b) / 4 + .16 + cl(this.v / 30) * .28, was = this.air;
    if (this.deck) { this.air = false; this.y = this.deck.y; this.vy = 0; this.pitch += (this.deck.tilt - this.pitch) * ease(12, dt); this.roll *= 1 - ease(8, dt); return; }
    if (this.y > y + .22 || this.vy > 5) { this.air = true; this.vy -= 15 * dt; } else { this.air = false; this.vy += ((y - this.y) * 46 - this.vy * 9) * dt; }
    this.y += this.vy * dt; if (this.y < y - .9) { this.y = y - .9; this.vy = Math.max(this.vy, 0); }
    if (was && !this.air && this.vy < -3.2) { const k = cl(-this.vy / 11), R = this.run; R.spray(this.x + s * 2, this.z + c * 2, 26 * k, 9 * k, 7, this.vx * .5, this.vz * .5, 1.5); if (this === R.P) { R.shake = Math.max(R.shake, k * .55); hiss(.3 * k, .5, 1900, 300); } }
    const p = Math.atan2(bow - st, L * 2) + cl(this.v / 34) * .09 + (this.air ? cl(this.vy * .02, -.14, .1) : 0), r = Math.atan2(a - b, B * 2) * .7; this.pitch += (p - this.pitch) * ease(this.air ? 2 : 8, dt); this.roll += (r + this.turn * cl(this.v / 18) * .3 - this.roll) * ease(6, dt);
  }
  draw(dt) {
    this.t += dt; this.shot = Math.max(0, this.shot - dt); this.flash = Math.max(0, this.flash - dt); const s = Math.sin(this.h), c = Math.cos(this.h), R = this.run, P = R.P, X = R.dots;
    if (this.body) {
      this.body.position.set(this.x, this.y, this.z); this.body.rotation.set(-this.pitch, this.h, this.roll + (this.stunt ? this.stunt.a : 0)); this.body.updateMatrixWorld(); for (const o of this.body.userData.props) o.rotation.z += dt * (8 + Math.abs(this.v) * 2);
      this.wake.update(dt, this.x - s * 3 * this.big, this.z - c * 3 * this.big, s, c, this.air || this.deck ? 0 : Math.abs(this.v));
      if (this.v > 6 && !this.air && !this.deck && (this === P || Math.hypot(this.x - P.x, this.z - P.z) < 150)) {
        const k = cl((this.v - 6) / 22), n = Math.random() < k * (this === P ? 1 : .5) ? 1 : 0;
        for (let i = 0; i < n * 2; i++) for (const e of [1, -1]) { const x = this.x + s * 1.9 * this.big + c * e * 1.15 * this.big, z = this.z + c * 1.9 * this.big - s * e * 1.15 * this.big; X.add(x, height(x, z) + .15, z, this.vx * .55 + c * e * rnd(2.5, 7.5) * k, rnd(1.5, 5) * k, this.vz * .55 - s * e * rnd(2.5, 7.5) * k, rnd(.45, .85), .3, 1.25 * this.big, WHITE, .42, 0, 10); }
        const x = this.x - s * 4 * this.big, z = this.z - c * 4 * this.big; if (Math.random() < k) X.add(x + rnd(-.5, .5), height(x, z) + .2, z, rnd(-1.5, 1.5) - s * 3, rnd(2, 5.5) * k, rnd(-1.5, 1.5) - c * 3, .8, .4, 1.6 * this.big, WHITE, .4, 0, 9);
      }
      if (this.kind !== "hero" && this.hp < this.maxHp * .4 && Math.random() < dt * 14) X.add(this.x - s * 3, this.y + 1.5, this.z - c * 3, rnd(-1, 1), rnd(2, 4), rnd(-1, 1), 1.7, .7, 3.6, SMOKE, .5, 0);
    }
    if (!this.card) return; const C = this.card, cam = R.cam.position, f = this.f;
    if (this.kind === "boss") { q0.set(0, .9, .6).applyMatrix4(this.body.matrixWorld); C.frame(TEX.gator, 4, 4, this.shot > 0 ? 10 : 4 + Math.floor(this.t * 3.4) % 3, R.sideOf(this) < 0); }
    else {
      const tex = R.crew(f.sheet); if (!tex) { C.mesh.visible = false; return; } C.mesh.visible = true; const left = R.sideOf(this) < 0;
      if (f.air) { q0.set(this.x, this.y, this.z); C.frame(tex, 4, 1, this.shot > 0 ? 2 : this.v > 17 ? 3 : 0, left); } else { q0.set(0, .32, -.15).applyMatrix4(this.body.matrixWorld); C.frame(tex, 4, 1, this.shot > 0 ? 2 : Math.floor(this.t * 1.4) % 2, this.shot > 0 && left); }
    }
    C.place(q0, cam, 0); C.mesh.material.color.setHex(this.flash > 0 ? 0xffc0a4 : 0xf2f4f0);
  }
  gunAt(tx, ty, tz) { const g = this.body.userData.gun; g.parent.getWorldPosition(q0); const a = wrap(Math.atan2(tx - q0.x, tz - q0.z) - this.h); g.rotation.order = "YXZ"; g.rotation.y = a; g.rotation.x = -Math.atan2(ty - q0.y - .6, Math.hypot(tx - q0.x, tz - q0.z)) + this.pitch * Math.cos(a); g.updateWorldMatrix(true, false); return new V3(0, .02, 1.15).applyMatrix4(g.matrixWorld); }
  gone() { const s = this.run.scene; if (this.body) { s.remove(this.body); this.body.traverse((o) => o.geometry && o.geometry.dispose()); this.wake.dispose(s); } if (this.card) { s.remove(this.card.mesh); this.card.mesh.geometry.dispose(); this.card.mesh.material.dispose(); } }
}

// ---------------------------------------------------------------- the level
export class HarborRun {
  constructor(env) { this.env = env; this.riders = []; this.foes = []; this.done = false; this.ready = false; this.quality = 1; }

  async load() {
    const c = this.canvas = document.createElement("canvas"); const gl = this.gl = new THREE.WebGLRenderer({ canvas: c, antialias: !phone, powerPreference: "high-performance" }); if (!gl.capabilities.isWebGL2) throw new Error("no WebGL 2");
    c.addEventListener("webglcontextlost", (e) => e.preventDefault());
    const { state } = this.env; await Promise.all([loadArt(), loadHero(state.player.characterId), state.player2 && loadHero(state.player2.characterId)]);
    const S = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(62, W / H, .3, 2600); S.fog = new THREE.FogExp2(0x46545a, .0034);
    S.add(new THREE.HemisphereLight(0x9fc3cc, 0x2a4c50, 2.9)); const a = new THREE.DirectionalLight(0xffb27a, 2.6), b = new THREE.DirectionalLight(0x9fd0dc, 1.5); a.position.set(.9, .5, .35); b.position.set(-.8, .9, -.4); S.add(a, b);
    makeSea(S, TEX.harbor); this.dots = new Dots(S);
    this.bolts = Array.from({ length: 220 }, () => ({ t: 0 })); const m = this.boltMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, 1, 5).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ fog: false }), 220); m.frustumCulled = false; for (let i = 0; i < 220; i++) m.setColorAt(i, new THREE.Color(1, 1, 1)); S.add(m);
    this.flashLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe8fbff, fog: false })); this.flashLine.frustumCulled = false; this.flashLine.visible = false; S.add(this.flashLine); this.rain();
    this.wrecks = [[150, 62, .5, 78, 7, -.6, .1], [-130, 120, 2.2, 62, 19, -.4, -.14], [40, -170, 1.3, 88, 31, -1.1, .07], [-190, -90, -.4, 56, 43, -.2, .2]].map(([x, z, h, L, seed, sink, tilt]) => { const g = wreck(L, seed); g.position.set(x, sink, z); g.rotation.set(-.045, h, tilt, "YXZ"); S.add(g); return { x, z, h, L: L * .47, W: L * .085, g }; });
    this.ramps = [[58, -22, Math.PI / 2], [-20, 86, .4], [-84, -58, 3.6], [118, 150, -1.2], [190, -60, 2.4]].map(([x, z, h]) => { const g = ramp(); g.rotation.order = "YXZ"; S.add(g); return { x, z, h, L: 6.2, W: 2.9, g }; });
    this.crews = {}; this.saveTex = {}; this.boomGeo = new THREE.PlaneGeometry(1, 1); this.ringGeo = new THREE.RingGeometry(.93, 1, 40, 1).rotateX(-Math.PI / 2); this.floats = []; this.loot = []; this.bombs = []; this.blobs = []; this.saved = []; this.booms = []; this.later = [];
    this.rings = ["ring_tube", "ring_life", "ring_duck"].map((n) => hiPic(`assets/story/${n}.webp?v=578`)); this.ready = true;
  }

  // Leaving the harbor gives all the graphics memory back.
  free() {
    engineOff(); this.ready = false; if (!this.gl) return;
    if (this.scene) this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); for (const k in this.crews) this.crews[k] && this.crews[k].dispose(); for (const k in this.saveTex) this.saveTex[k].dispose(); freeArt(); U.uNoise.value.dispose(); this.gl.dispose(); this.gl.forceContextLoss(); this.gl = null; this.canvas.width = this.canvas.height = 1; this.last = null;
  }

  rain() {
    const n = phone ? 320 : 620, p = [], e = []; for (let i = 0; i < n; i++) { const a = [rnd(50), rnd(26), rnd(50)]; p.push(...a, ...a); e.push(0, 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("e", new THREE.Float32BufferAttribute(e, 1));
    const l = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { uT: U.uT }, transparent: true, depthWrite: false, vertexShader: `attribute float e; uniform float uT; varying float a; void main(){ vec3 q=position+vec3(uT*7.,-uT*30.,uT*3.); q=mod(q-cameraPosition,vec3(50.,26.,50.))-vec3(25.,13.,25.); a=.24*(1.-e*.7)*smoothstep(1.5,6.,length(q)); q+=cameraPosition-e*vec3(.19,-.85,.08); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: `precision mediump float; varying float a; void main(){ gl_FragColor=vec4(.72,.85,.88,a); }` })); l.frustumCulled = false; l.renderOrder = 6; this.scene.add(l);
  }

  // Villains with their red eyes, drawn by the game's own sprite code onto a small sheet: standing, standing, shooting, flying
  crew(sheet) {
    if (this.crews[sheet]) return this.crews[sheet]; const c = document.createElement("canvas"); c.width = 1536; c.height = 384; const g = c.getContext("2d"); let good = true;
    ["turn1", "turn2", "atk1", "run0"].forEach((n, i) => { g.save(); g.beginPath(); g.rect(i * 384, 0, 384, 384); g.clip(); good = this.env.assets.drawSpriteFrame(g, sheet, n, i * 384 + 192, 366, { scale: 1.5 }) && good; g.restore(); });
    if (!good) return null; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return this.crews[sheet] = t;
  }
  // The same villain, awake and happy, sitting in a swim ring (or flying off with his jetpack)
  happy(sheet, ring) {
    const k = sheet + ring; if (this.saveTex[k]) return this.saveTex[k]; const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"), im = ring < 0 ? null : this.rings[ring]; if (im && !(im.complete && im.naturalWidth)) return null;
    for (const pose of [0, 1]) {
      g.save(); g.beginPath(); g.rect(pose * 256, 0, 256, 256); g.clip(); g.translate(pose * 256 + 128, 0);
      if (!im) { g.translate(0, 246); drawCheer(g, sheet, pose, .88); } else {
        const w = 190, h = w * im.naturalHeight / im.naturalWidth, y = 250 - h, cut = ring === 2 ? .56 : .5; g.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * cut, -w / 2, y, w, h * cut);
        g.save(); g.beginPath(); g.rect(-128, 0, 256, y + h * (cut + .1)); g.clip(); g.translate(0, y + h * .5 + 74); drawCheer(g, sheet, pose, .74); g.restore(); g.drawImage(im, 0, im.naturalHeight * cut, im.naturalWidth, im.naturalHeight * (1 - cut), -w / 2, y + h * cut, w, h * (1 - cut));
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return this.saveTex[k] = t;
  }

  // -------------------------------------------------------------- start over, or from a checkpoint
  reset(dist) {
    const S = this.scene; if (this.P) this.P.gone(); for (const r of this.riders) if (r.card) S.remove(r.card.mesh); for (const e of this.foes) e.gone(); for (const L of [this.floats, this.loot, this.bombs, this.saved]) { for (const o of L) S.remove(o.mesh); L.length = 0; } for (const b of this.blobs) S.remove(b.m, b.ring); for (const b of this.booms) S.remove(b); this.blobs.length = this.booms.length = this.later.length = 0; for (const b of this.bolts) b.t = 0; for (const q of this.dots.L) q.t = 0;
    let at = STOPS[0]; for (const q of STOPS) if (dist >= q[0]) at = q; this.round = at[1] - 1; this.dist = at[0]; this.fromStart = !at[0];
    this.P = new Boat(this, "hero", 0, 0, Math.PI / 2); this.P.v = 10; this.boost = 1; this.boosting = false; this.safe = 0; this.sink = 0; this.foes = []; this.riders = []; this.done = this.won = false; this.outro = 0; this.gap = 2.8; this.t = 0; this.shake = 0; this.flashT = 0; this.nextFlash = 5; this.thunderT = 0; this.camH = this.P.h; this.camY = 5; this.total = 1; this.held = false; this.spoke = 0;
    this.plan = { flight: 3, length: 4000, who: FLIGHTS[3].who, line: FLIGHTS[3].line }; this.radioT = this.fromStart ? 7.5 : 0; this.teachT = this.fromStart ? 13 : 0; sea.cx = sea.cz = 0; this.syncRiders();
    for (let i = 0; i < 7; i++) this.float("mine"); for (let i = 0; i < 6; i++) this.float("planks"); for (let i = 0; i < 9; i++) this.float("crate"); this.camera(0, true); this.P.draw(0);
  }

  syncRiders() {
    const { state } = this.env;
    [state.player, state.player2, state.player3, state.player4].forEach((p, i) => {
      if (!p) { while (this.riders.length > i) { const r = this.riders.pop(); this.scene.remove(r.card.mesh); } return; }
      let r = this.riders[i]; if (r && r.id !== p.characterId) { this.scene.remove(r.card.mesh); r = null; }
      if (!r) { const card = new Card(3, .02); this.scene.add(card.mesh); r = this.riders[i] = { card, id: p.characterId, down: 0, cd: 0, bombs: BOMB.max, bombT: 0, muzzle: 0, aim: null, flash: 0 }; if (!FACES[r.id]) loadHero(r.id).catch(() => { }); }
      r.p = p;
    });
  }
  up() { return this.riders.filter((r) => r.down <= 0); }
  get boss() { return this.foes.find((e) => e.kind === "boss") || null; }
  after(t, f) { this.later.push({ t, f }); }
  screen(x, y, z) { q2.set(x, y, z).project(this.cam); return { x: (q2.x * .5 + .5) * W, y: (-q2.y * .5 + .5) * H, ok: q2.z < 1 }; }
  sideOf(e) { return this.screen(this.P.x, this.P.y, this.P.z).x - this.screen(e.x, e.y, e.z).x; } // which side of him the boat is on
  pop(o, text, color, size = 18) { const s = this.screen(o.x, (o.y || 0) + 3, o.z); if (s.ok) this.env.fx.addPopup(cl(s.x, 60, W - 60), cl(s.y, 90, H - 60), text, color, size); }

  float(kind) {
    for (let k = 0; k < 30; k++) { const a = rnd(TAU), d = rnd(55, 270), x = this.P.x * (this.round >= 0 ? 1 : 0) + Math.sin(a) * d, z = this.P.z * (this.round >= 0 ? 1 : 0) + Math.cos(a) * d; if (Math.hypot(x, z) > RULES.arena || [...this.wrecks, ...this.ramps].some((w) => this.inside(w, x, z, 9))) continue; this.floats.push(this.sprite(kind, TEX[kind], { mine: 2.7, planks: 2.5, crate: 2.3 }[kind], x, z, { hp: kind === "planks" ? 4 : 1 })); return; }
  }
  sprite(kind, tex, h, x, z, more) { const c = new Card(h, .5); c.frame(tex, 1, 1, 0, false); Object.assign(c, { kind, x, z, y: height(x, z) }, more); this.scene.add(c.mesh); return c; }
  drop(kind, x, z) { this.loot.push(this.sprite(kind, TEX[kind], kind === "vial" ? 2 : 2.1, x, z, { t: 26 })); }

  // Inside a wreck or ramp? Says which way is out, and how far.
  inside(w, x, z, pad) { const dx = x - w.x, dz = z - w.z, s = Math.sin(w.h), c = Math.cos(w.h), l = dx * s + dz * c, k = dx * c - dz * s, B = (w.g.userData.lamp && l > 0 ? w.W * Math.sqrt(1 - cl(l / (w.L + pad)) ** 2 * .9) : w.W) + pad; if (Math.abs(l) > w.L + pad || Math.abs(k) > B) return null; const n = k > 0 ? 1 : -1; if (w.L + pad - Math.abs(l) < B - Math.abs(k)) { const e = l > 0 ? 1 : -1; return { x: s * e, z: c * e, d: w.L + pad - Math.abs(l) }; } return { x: c * n, z: -s * n, d: B - Math.abs(k) }; }
  shove(b) {
    for (const w of b === this.P ? this.wrecks : [...this.wrecks, ...this.ramps]) {
      const n = this.inside(w, b.x, b.z, 1.7 * b.big); if (!n) continue; b.x += n.x * n.d; b.z += n.z * n.d; const into = -(b.vx * n.x + b.vz * n.z);
      if (into > 5) { b.v *= .45; if (b === this.P && !b.bump) { if (into > 17) this.hurt(); sound.playHit(true); this.shake = Math.max(this.shake, .8); } b.bump = .8; this.sparks(b.x, b.y + 1, b.z, 10); }
      b.h += cl(wrap(Math.atan2(n.x, n.z) - b.h), -1, 1) * .035;
    }
  }

  // -------------------------------------------------------------- bangs
  sparks(x, y, z, n) { for (let i = 0; i < n; i++) this.dots.add(x, y, z, rnd(-9, 9), rnd(2, 9), rnd(-9, 9), .5, .32, .05, HOT, 1, 1, 14); }
  spray(x, z, n, up, wide, vx = 0, vz = 0, size = 1) { const y = height(x, z); for (let i = 0; i < n; i++) this.dots.add(x + rnd(-.6, .6), y + .1, z + rnd(-.6, .6), vx + rnd(-wide, wide), rnd(.3, 1) * up, vz + rnd(-wide, wide), rnd(.5, 1.1), .25 * size, 1.3 * size, WHITE, .5, 0, 11); }
  blast(x, y, z, s = 1, slime) {
    const m = new THREE.Mesh(this.boomGeo, new THREE.MeshBasicMaterial({ map: TEX.boom, transparent: true, depthWrite: false, fog: false, color: slime ? 0x90ff50 : 0xffffff })); m.position.set(x, y + s, z); m.renderOrder = 4; m.userData = { t: 0, s: s * 7, r: rnd(6) }; this.scene.add(m); this.booms.push(m); const f = slime ? SLIME : FIRE, X = this.dots;
    for (let i = 0; i < 26 * s; i++) X.add(x + rnd(-1, 1) * s, y + rnd(1), z + rnd(-1, 1) * s, rnd(-13, 13) * s, rnd(3, 17) * s, rnd(-13, 13) * s, rnd(.5, 1.2), .7 * s, .15, i % 3 ? f : HOT, 1, 1, 14);
    for (let i = 0; i < 13 * s; i++) X.add(x + rnd(-1.5, 1.5) * s, y + rnd(2), z + rnd(-1.5, 1.5) * s, rnd(-3, 3), rnd(2, 6), rnd(-3, 3), rnd(1.4, 2.8), 1.8 * s, 6.5 * s, SMOKE, .62, 0); this.spray(x, z, 26 * s, 17 * s, 5 * s, 0, 0, 1.7 * s);
    const d = Math.hypot(x - this.P.x, z - this.P.z); if (d < 130) sound.playExplosion(s > 1.3 && d < 60); this.shake = Math.max(this.shake, s * 1.1 / (1 + d * .04));
  }
  fire(m, dx, dy, dz, v, foe, more) { const i = this.bolts.findIndex((q) => q.t <= 0); if (i < 0) return; Object.assign(this.bolts[i], { x: m.x, y: m.y, z: m.z, vx: dx * v, vy: dy * v, vz: dz * v, t: foe ? 2.6 : 1.35, foe, dmg: 1, r: null, magic: "", ...more }); this.boltMesh.setColorAt(i, new THREE.Color(foe ? "#ff4a2a" : KINDS[more.magic].color)); this.boltMesh.instanceColor.needsUpdate = true; this.dots.add(m.x, m.y, m.z, 0, 0, 0, .07, 1.7, .6, foe ? FIRE : HOT, 1, 1); }

  // One heart, from whoever in the boat has the most left.
  hurt() {
    if (this.safe > 0 || this.done || this.sink > 0) return; const r = this.up().sort((a, b) => b.p.hp - a.p.hp)[0]; if (!r) return; const { fx, hooks } = this.env, s = this.screen(this.P.x, this.P.y + 1.5, this.P.z); r.p.x = s.x - r.p.w / 2; r.p.y = s.y - r.p.h / 2;
    if (!r.p.takeDamage(1, -1, fx)) return; this.safe = RULES.safe; r.flash = .25; this.shake = Math.max(this.shake, .6); hooks.rumble(.5, .5, 160); hooks.hp(); if (r === this.riders[0]) hooks.quip("hurt");
  }
  hurtFoe(e, dmg, r, magic) {
    if (e.hp <= 0) return; const { fx, hooks } = this.env, s = this.screen(e.x, e.y + 1.5 * e.big, e.z), big = e.kind === "boss", kind = magic || (r && rideMagic(r.p)) || "wind"; e.hp -= big ? dmg / TUNE.hardBoss : wear(e, dmg); e.flash = .1; if (r) r.p.addSuper(big ? .7 : 1.5);
    const near = cl(40 / Math.hypot(e.x - this.cam.position.x, e.z - this.cam.position.z), .35, 1.6); if (e.hp > 0) { sound.playMagicHit(); if (s.ok) fx.addMagic(kind, s.x, s.y, 76 * near); return; }
    e.hp = 0; if (s.ok) fx.addMagic(kind, s.x, s.y, 190 * near); this.blast(e.x, e.y, e.z, big ? 2.6 : e.f.air ? .8 : 1.35); if (r) r.p.addSuper(12); hooks.kill(e.f.score, cl(s.ok ? s.x : W / 2, 80, W - 80), cl(s.ok ? s.y - 50 : 200, 90, H - 80));
    if (e.f.sheet) { countFreed(); sound.playWake(); cheer(); this.saved.push({ sheet: e.f.sheet, ring: e.f.air ? -1 : Math.floor(rnd(3)), x: e.x, z: e.z, y: e.y + 1, vy: 11, t: 0, card: null, mesh: new THREE.Group() }); }
    if (big) { for (let i = 1; i < 7; i++) this.after(i * .28, () => this.blast(e.x + rnd(-6, 6), e.y + rnd(3), e.z + rnd(-6, 6), rnd(1, 2), i % 2)); hooks.banner("SLUDGE GATOR", "SUNK!", 2.4); hooks.bossBar(null); for (const o of [...this.foes]) if (o !== e) this.after(.4 + rnd(.6), () => this.hurtFoe(o, 99, null)); }
    if (this.done) return; const poor = this.riders.some((q) => q.p.hp <= q.p.maxHp / 2) && !this.loot.some((l) => l.kind === "medkit"); for (let i = 0; i < (big ? 9 : 2); i++) this.drop("vial", e.x + rnd(-6, 6), e.z + rnd(-6, 6)); if (poor && Math.random() < .5) this.drop("medkit", e.x + rnd(-5, 5), e.z + rnd(-5, 5)); else if (!big && Math.random() < .12) this.drop(Math.random() < .6 ? "rapid" : "shield", e.x, e.z);
  }
  area(x, z, r, dmg, by) {
    for (const e of [...this.foes]) { const d = Math.hypot(e.x - x, e.z - z) - e.r * .6; if (d < r) this.hurtFoe(e, dmg * (1 - cl(d / r) * .5), by); }
    for (const m of this.floats) if (!m.dead && Math.hypot(m.x - x, m.z - z) < r) { if (m.kind === "mine") { m.dead = 1; this.after(.12, () => { this.blast(m.x, m.y, m.z, 1.2); this.area(m.x, m.z, 9, 8, by); }); } else this.crack(m, by); }
  }
  crack(m, r) { if (m.dead) return; m.dead = 1; const s = this.screen(m.x, m.y + 1, m.z), { fx, hooks } = this.env; sound.playCrateBreak(); this.spray(m.x, m.z, 12, 7, 4); if (s.ok) fx.burstDebris(s.x, s.y, 12, ["#8a5a33", "#c08a52", "#5c3a20"]); if (m.kind === "crate") for (let i = 0; i < 3; i++) hooks.vial(cl(s.x, 60, W - 60) + (i - 1) * 24, cl(s.y, 90, H - 60) - i * 16); if (r) r.p.addSuper(4); }

  // -------------------------------------------------------------- the squad's boat
  drive(dt, inputs) {
    const P = this.P, { hooks, fx } = this.env, up = this.up(), pilot = up[0], inp = pilot ? inputs[this.riders.indexOf(pilot)] || {} : {}, x = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), quick = pilot ? ((pilot.p.profile.maxSpeed || 425) / 425 + 2) / 3 : 1;
    if (this.sink > 0) { P.move(dt, 0, 0, 1); P.y -= dt * 2; if (Math.random() < .4) this.dots.add(P.x, P.y + 1, P.z, rnd(-2, 2), rnd(3, 7), rnd(-2, 2), 1, 1.6, .4, FIRE, .9, 1); return; }
    if (this.done) { P.move(dt, 1, 0, 27); return; }
    this.boosting = Boolean(inp.dive) && this.boost > (this.boosting ? 0 : .22) && !P.stunt; if (this.boosting && !this.wasBoost) sound.playDash(); this.wasBoost = this.boosting; this.boost = cl(this.boost + dt * (this.boosting ? -.42 : .16)); this.safe = Math.max(0, this.safe - dt);
    if (this.boosting && P.v < RULES.boost - 2) P.v += 26 * dt; P.move(dt, this.boosting || inp.up ? 1 : inp.down ? -1 : RULES.cruise, x, (this.boosting ? RULES.boost : RULES.speed) * quick); const s = Math.sin(P.h), c = Math.cos(P.h);
    if (this.boosting) for (const e of [-.45, .45]) this.dots.add(P.x - s * 4.1 + c * e, P.y + 1.1, P.z - c * 4.1 - s * e, P.vx * .7, rnd(-.5, 1), P.vz * .7, .25, 1.1, .2, FIRE, .9, 1);
    const hop = Boolean(inp.climb); if (hop && !this.held && !P.air && !P.deck) { P.vy = RULES.hop; P.air = true; P.y += .3; sound.playJump(); this.spray(P.x, P.z, 12, 6, 4, P.vx * .4, P.vz * .4); } this.held = hop;
    // ramps: up the planks from the low end, and off the top
    let on = null; for (const w of this.ramps) { const dx = P.x - w.x, dz = P.z - w.z, rs = Math.sin(w.h), rc = Math.cos(w.h), l = dx * rs + dz * rc, k = dx * rc - dz * rs; if (Math.abs(k) > 3.4 || Math.abs(l) > 7.4) continue; const deck = height(w.x, w.z) + cl((l + 6) / 12) * 3.8 + .35, along = Math.cos(P.h - w.h) > .45; if (P.deck && P.deck.w === w && l < 6.2) on = { w, y: deck, tilt: .3 }; else if (!P.deck && along && P.v > 6 && (l < -2.5 || P.y > deck - .6) && l < 5.5 && P.vy < 3) on = { w, y: deck, tilt: .3 }; else if (!P.deck && l < 6 && P.y < deck - .4) { const n = this.inside(w, P.x, P.z, 1); if (n) { P.x += n.x * n.d; P.z += n.z * n.d; if (!P.bump) { P.v *= .5; P.bump = .6; sound.playHit(true); } } } }
    if (on && !P.deck) { sound.playLand(); this.spray(P.x, P.z, 14, 6, 4); } if (P.deck && !on) { P.vy = cl(P.v * .42, 7, 13.5); P.air = true; P.stunt = { a: 0 }; sound.playDash(); this.pop(P, "HOLD LEFT OR RIGHT TO ROLL!", "#7eefff", 16); } P.deck = on;
    if (P.stunt) {
      const q = P.stunt; if (x && P.air) q.a += x * 6.6 * dt; else q.a += (Math.round(q.a / TAU) * TAU - q.a) * ease(5, dt);
      if (!P.air && !P.deck) { const n = Math.round(Math.abs(q.a) / TAU), off = Math.abs(Math.abs(q.a) - n * TAU); P.stunt = null; const at = this.screen(P.x, P.y + 3, P.z); if (off > 1.2) { this.pop(P, "BELLY FLOP!", "#ff9f7a", 20); P.v *= .4; } else if (n) { this.pop(P, `${["", "", "DOUBLE ", "TRIPLE "][Math.min(3, n)]}BARREL ROLL!`, "#ffe066", 22 + n * 4); hooks.kill && this.points(500 * n * n, at); if (pilot) pilot.p.addSuper(14 * n); sound.playPowerup(); } else this.points(150, at); }
    }
    const far = Math.hypot(P.x, P.z); if (far > RULES.arena) { const k = (far - RULES.arena) * .06; P.x -= P.x / far * k; P.z -= P.z / far * k; P.h += cl(wrap(Math.atan2(-P.x, -P.z) - P.h), -1, 1) * dt * 1.5; if (this.t > this.spoke) { this.spoke = this.t + 6; this.pop(P, "TOO ROUGH OUT THERE! TURNING BACK!", "#ffb347", 18); } }
    this.shove(P); P.bump = Math.max(0, P.bump - dt); engine(cl(Math.abs(P.v) / RULES.boost), this.boosting);
  }
  points(n, at) { const { hooks } = this.env; if (hooks.points) hooks.points(n, at.x, at.y); }

  // Everybody aboard shoots. Player 1 has the bow gun, unless there is a Player 2 to stand behind it. Guns aim themselves; the right stick picks who.
  gunner(r, i, inp, dt) {
    const p = r.p, P = this.P, two = this.riders.length > 1, mount = two ? i === 1 : true, s = Math.sin(P.h), c = Math.cos(P.h);
    for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "superFlashTimer", "nibbleCooldown"]) p[k] = Math.max(0, (p[k] || 0) - dt); p.idleTime += dt; r.cd = Math.max(0, r.cd - dt); r.flash = Math.max(0, r.flash - dt); if (r.bombs < BOMB.max && (r.bombT -= dt) <= 0) { r.bombs++; r.bombT = BOMB.refill; }
    if (r.down > 0 || this.sink > 0) return; let st = inp.stick; if (!st && i && this.up()[0] !== r) { const x = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), y = (inp.down ? 1 : 0) - (inp.up ? 1 : 0); if (x || y) st = { x, y }; }
    const dir = st ? this.camH - Math.atan2(st.x, -st.y) : P.h, wide = st ? 1.1 : i ? 3.2 : 1.9, others = this.riders.filter((o) => o !== r); let best = null, bs = 1e9;
    for (const e of this.foes) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - P.x, e.z - P.z), a = Math.abs(wrap(Math.atan2(e.x - P.x, e.z - P.z) - dir)); if (d > RULES.reach || a > wide) continue; const v = d * (1 + a * (i && !st ? .3 : 1.1)) * (e === r.aim ? .72 : 1) * (i && others.some((o) => o.aim === e) ? 1.6 : 1); if (v < bs) { bs = v; best = e; } }
    if (!best) for (const m of this.floats) { if (m.dead) continue; const d = Math.hypot(m.x - P.x, m.z - P.z), a = Math.abs(wrap(Math.atan2(m.x - P.x, m.z - P.z) - dir)); if (d < 60 && a < .5 && d < bs) { bs = d; best = m; } } // nobody around: whatever floats dead ahead
    r.aim = best; let tx = P.x + Math.sin(dir) * 80, ty = P.y + 1.5, tz = P.z + Math.cos(dir) * 80; if (best) { const k = Math.hypot(best.x - P.x, best.z - P.z) / 150; tx = best.x + (best.vx || 0) * k; tz = best.z + (best.vz || 0) * k; ty = best.y + (best.f && !best.f.air ? 1.3 * best.big : .2); }
    const m = mount ? P.gunAt(tx, ty, tz) : new V3([-.45, 0, .75, -.75][i], 2.1, [.5, 0, -.6, -1.3][i]).applyMatrix4(P.body.matrixWorld);
    if (inp.shoot && r.cd <= 0) { const rapid = p.rapidTimer > 0, magic = rideMagic(p), dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0) + (p.megaTimer > 0 ? 1 : 0); r.cd = (p.profile.shootCooldown || .2) * (rapid ? .62 : .8); const d = q0.set(tx - m.x, ty - m.y, tz - m.z).normalize().clone(); for (const a of rapid ? [-.05, 0, .05] : [0]) this.fire(m, d.x * Math.cos(a) + d.z * Math.sin(a) + rnd(-.006, .006), d.y + rnd(-.004, .004), d.z * Math.cos(a) - d.x * Math.sin(a) + rnd(-.006, .006), 150, 0, { dmg, r, magic }); if (mount) P.body.userData.gun.position.z = -.09; sound.playMagic(magic); }
    if (mount) P.body.userData.gun.position.z *= 1 - ease(18, dt); if (inp.super) this.superMove(r);
  }
  superMove(r) {
    const p = r.p, P = this.P, { fx, hooks } = this.env; if (p.superCharge < p.maxSuper) return; p.superCharge = 0; this.safe = Math.max(this.safe, 1.6); sound.playSuperMove(p.characterId); fx.shake(16, .4); this.shake = 1.2; const s = this.screen(P.x, P.y + 1, P.z); fx.addShockwave(s.x, s.y, 420, p.profile.bulletColor); fx.burstFeathers(s.x, s.y, 30, p.profile.featherPalette);
    for (const b of this.bolts) if (b.foe) b.t = 0; for (const e of [...this.foes]) if (Math.hypot(e.x - P.x, e.z - P.z) < 90) this.hurtFoe(e, 8, r); for (let a = 0; a < 40; a++) { const q = a / 40 * TAU; this.dots.add(P.x, P.y + 1, P.z, Math.sin(q) * 45, 2, Math.cos(q) * 45, .9, 1.4, 3, HOT, .9, 1); } hooks.banner(`${p.profile.name.toUpperCase()} SUPER MOVE`, "HARBOR-WIDE FEATHER STORM!", 1.6);
  }
  dropBomb(r) {
    if (!r || r.down > 0 || this.done || this.sink > 0 || this.t < 1) return false; const P = this.P; if (r.bombs <= 0) { this.pop(P, "BOMBS RELOADING", "#ff8c66", 15); sound.playUiSelect(); return false; } r.bombs--; if (!(r.bombT > 0)) r.bombT = BOMB.refill;
    const T = 1.05, s = Math.sin(P.h), c = Math.cos(P.h), e = r.aim; let x = P.x + s * 34 + P.vx * .4, z = P.z + c * 34 + P.vz * .4; if (e && e.f && !e.f.air && Math.hypot(e.x - P.x, e.z - P.z) < 62) { x = e.x + e.vx * T; z = e.z + e.vz * T; }
    const m = new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 8), new THREE.MeshStandardMaterial({ color: 0x33302c, metalness: .5, roughness: .4 })); this.scene.add(m); this.bombs.push({ mesh: m, r, x: P.x, y: P.y + 2, z: P.z, vx: (x - P.x) / T, vz: (z - P.z) / T, vy: 11 }); (sound.playGrenadeLaunch || sound.playDash).call(sound); return true;
  }

  // -------------------------------------------------------------- the Syndicate
  spawn(kind, i, n) { const P = this.P; let x, z, k = 0; do { const a = P.h + (i / n - .5) * 2.6 + rnd(-.3, .3) + (k > 14 ? rnd(TAU) : 0), d = kind === "boss" ? 150 : rnd(105, 150); x = P.x + Math.sin(a) * d; z = P.z + Math.cos(a) * d; } while (++k < 40 && (Math.hypot(x, z) > RULES.arena || [...this.wrecks, ...this.ramps].some((w) => this.inside(w, x, z, 14)))); const e = new Boat(this, kind, x, z, Math.atan2(P.x - x, P.z - z)); if (e.f.air) e.y = 9; e.v = 8; if (this.riders.length > 1) e.hp = e.maxHp = Math.round(e.maxHp * 1.35); this.foes.push(e); }
  rounds(dt) {
    const { hooks } = this.env; hooks.progress((Math.max(0, this.round) + (this.round < 0 ? 0 : 1 - this.foes.length / this.total)) / ROUNDS.length); if (this.foes.length || this.sink > 0) return; this.gap -= dt; if (this.gap > 0) return;
    if (this.round === ROUNDS.length - 1) { this.arrive(); return; } this.round++; const [a, b, list] = ROUNDS[this.round], P = this.P, stop = STOPS.find((q) => q[1] === this.round && q[0]);
    if (stop && this.dist < stop[0]) { this.dist = stop[0]; hooks.halfway(stop[0]); } for (const r of this.riders) if (this.round && r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); hooks.hp();
    hooks.banner(a, b, 2.6); this.total = list.length; list.forEach((k, i) => this.spawn(k, i + .5, list.length)); this.gap = 3.2; if (this.round) this.drop("medkit", P.x + Math.sin(P.h) * 45, P.z + Math.cos(P.h) * 45); if (this.round) { for (let i = 0; i < 2; i++) this.float("mine"); for (let i = 0; i < 3; i++) this.float("crate"); }
    if (list[0] === "boss") { sound.setBossMode(true); sound.playBossRoar(); hooks.quip("boss"); } else sound.playWarning();
  }
  think(e, dt) {
    const P = this.P, f = e.f, dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), calm = this.sink > 0 || this.done; e.cd -= dt; e.bump = Math.max(0, e.bump - dt); let want = to, top = f.speed;
    if (f.air) {
      const a = to + Math.PI + e.spin * dt * .8 + e.spin * .5, x = P.x + Math.sin(a) * 24 + P.vx * .8, z = P.z + Math.cos(a) * 24 + P.vz * .8, k = Math.hypot(x - e.x, z - e.z) || 1, sp = Math.min(f.speed + 8, k * 1.6); e.vx = lerp(e.vx, (x - e.x) / k * sp, ease(1.6, dt)); e.vz = lerp(e.vz, (z - e.z) / k * sp, ease(1.6, dt)); e.x += e.vx * dt; e.z += e.vz * dt; e.v = Math.hypot(e.vx, e.vz); e.y = lerp(e.y, Math.max(2, height(e.x, e.z)) + 7 + Math.sin(e.t * 2) * 1.2, ease(2, dt)); if (Math.random() < .5) this.dots.add(e.x, e.y - .4, e.z, rnd(-1, 1), -4, rnd(-1, 1), .3, .6, .1, FIRE, .8, 1);
      if (e.cd < 0 && d < 60 && !calm) { e.cd = rnd(3, 4.6); e.shot = .5; this.lob(e, P.x + P.vx * 1.2 + rnd(-5, 5), P.z + P.vz * 1.2 + rnd(-5, 5), 1.4, 4.4); } return;
    }
    if (e.kind === "gun") { want = d > 64 ? to : to + e.spin * (d < 30 ? 2 : 1.45); top = f.speed * (d > 100 ? 1.35 : 1); }
    if (e.kind === "ram") { if (e.off > 0) { e.off -= dt; want = e.h; } else { const t = d / 45; want = Math.atan2(P.x + P.vx * t - e.x, P.z + P.vz * t - e.z); if (d < 11 || (d < 26 && Math.abs(wrap(want - e.h)) > 1.2)) e.off = 1.7; } if (d < 65) top *= 1.12; }
    if (e.kind === "boss") { want = d > 62 ? to : to + e.spin * 1.35; if (e.charge > 0) { e.charge -= dt; want = to; top = 30; } }
    for (const w of [...this.wrecks, ...this.ramps]) { const n = this.inside(w, e.x + Math.sin(e.h) * 16, e.z + Math.cos(e.h) * 16, 7 * e.big); if (n) want = Math.atan2(Math.sin(want) * .35 + n.x, Math.cos(want) * .35 + n.z); }
    for (const o of this.foes) if (o !== e && !o.f.air) { const x = e.x - o.x, z = e.z - o.z, k = Math.hypot(x, z); if (k < 13 * e.big && k > .1) want = Math.atan2(Math.sin(want) + x / k, Math.cos(want) + z / k); } if (Math.hypot(e.x, e.z) > RULES.arena + 30) want = Math.atan2(-e.x, -e.z);
    e.move(dt, 1, cl(-wrap(want - e.h) * 2.2, -1, 1), top); this.shove(e); e.body.updateMatrixWorld(); const m = e.gunAt(P.x, P.y + 1, P.z); if (calm) return;
    if (e.kind === "gun" && e.cd < 0 && d < 95) { e.cd = rnd(2.4, 3.8); e.burst = 3; e.bt = 0; }
    if (e.kind === "boss" && e.cd < 0 && d < 150) { const low = e.hp < e.maxHp * .5, r = Math.random(); e.cd = low ? 2.5 : 3.3; if (r < .55) { e.shot = .7; for (let i = 0; i < (low ? 6 : 4); i++) this.after(i * .13, () => e.hp > 0 && this.lob(e, P.x + P.vx * 1.5 * rnd(.4, 1.2) + rnd(-11, 11), P.z + P.vz * 1.5 * rnd(.4, 1.2) + rnd(-11, 11), 1.8, 6.2, true)); } else if (r < .82) { e.burst = low ? 12 : 8; e.bt = 0; } else { e.charge = 3; sound.playWarning(); } }
    if (e.burst > 0 && (e.bt -= dt) <= 0) { e.bt = .14; e.burst--; e.shot = Math.max(e.shot, .2); const t = d / 62 * .75, D = q0.set(P.x + P.vx * t - m.x, P.y + 1 - m.y, P.z + P.vz * t - m.z).normalize(); this.fire(m, D.x + rnd(-.035, .035), D.y + rnd(-.012, .012), D.z + rnd(-.035, .035), 62, 1, {}); hiss(.2 / (1 + d * .03), .1, 3000, 500); }
  }
  // Something thrown high, and a ring on the water where it is going to land.
  lob(e, x, z, T, r, slime) { const m = new THREE.Mesh(new THREE.SphereGeometry(slime ? .75 : .4, 12, 8), slime ? new THREE.MeshBasicMaterial({ color: 0x93f53c }) : new THREE.MeshStandardMaterial({ color: 0x2c2a28 })), ring = new THREE.Mesh(this.ringGeo.clone(), new THREE.MeshBasicMaterial({ color: slime ? 0x9dff45 : 0xff7a3a, transparent: true, side: THREE.DoubleSide, depthTest: false, fog: false })); ring.renderOrder = 3; ring.frustumCulled = false; this.scene.add(m, ring); const y = e.y + (slime ? 6 : 0); this.blobs.push({ m, ring, base: ring.geometry.attributes.position.array.slice(), x: e.x, y, z: e.z, tx: x, tz: z, vx: (x - e.x) / T, vz: (z - e.z) / T, vy: (12 * T * T - y) / T, t: T, T, r, slime }); if (slime) hiss(.3, .35, 500, 120); }

  // -------------------------------------------------------------- everything that moves by itself
  things(dt) {
    const P = this.P, X = this.dots, { fx, hooks } = this.env;
    for (const b of this.bolts) {
      if (b.t <= 0) continue; b.t -= dt; const n = b.foe ? 1 : 2;
      for (let k = 0; k < n && b.t > 0; k++) {
        b.x += b.vx * dt / n; b.y += b.vy * dt / n; b.z += b.vz * dt / n; if (b.y < height(b.x, b.z)) { this.spray(b.x, b.z, 3, 5, .7, 0, 0, .6); b.t = 0; break; } if (this.wrecks.some((w) => b.y < 8 && this.inside(w, b.x, b.z, 0))) { X.add(b.x, b.y, b.z, 0, 2, 0, .2, .9, .2, HOT, 1, 1); b.t = 0; break; }
        if (b.foe) { if (Math.hypot(b.x - P.x, b.y - P.y - .8, b.z - P.z) < 2.2) { this.hurt(); this.sparks(b.x, b.y, b.z, 5); b.t = 0; } continue; }
        for (const e of this.foes) if (e.hp > 0 && Math.hypot(b.x - e.x, (b.y - e.y - (e.f.air ? 0 : e.big)) * .8, b.z - e.z) < e.r) { this.hurtFoe(e, b.dmg, b.r, b.magic); this.sparks(b.x, b.y, b.z, 3); b.t = 0; break; }
        if (b.t > 0) for (const m of this.floats) if (!m.dead && Math.hypot(b.x - m.x, b.y - m.y, b.z - m.z) < 1.7) { b.t = 0; if (m.kind === "mine") { m.dead = 1; this.blast(m.x, m.y, m.z, 1.2); this.area(m.x, m.z, 10, 8, b.r); } else if ((m.hp -= b.dmg) <= 0) this.crack(m, b.r); else this.sparks(m.x, m.y + 1, m.z, 4); break; }
      }
    }
    for (const b of this.bombs) { b.vy -= 21 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.mesh.position.set(b.x, b.y, b.z); X.add(b.x, b.y, b.z, 0, 0, 0, .3, .5, .1, FIRE, .8, 1); if (b.y < height(b.x, b.z) || (b.vy < 0 && this.foes.some((e) => !e.f.air && Math.hypot(e.x - b.x, e.z - b.z) < e.r && b.y < e.y + 3 * e.big))) { b.dead = 1; this.blast(b.x, height(b.x, b.z), b.z, 1.5); this.area(b.x, b.z, 11, RULES.bombHurt, b.r); } }
    for (const b of this.blobs) {
      b.t -= dt; b.vy -= 24 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.m.position.set(b.x, b.y, b.z); if (b.slime) X.add(b.x, b.y, b.z, rnd(-1, 1), 0, rnd(-1, 1), .5, .9, .1, SLIME, .7, 1); const g = b.ring.geometry.attributes.position, s = b.r * (1 + b.t / b.T * .5); for (let i = 0; i < g.count; i++) { const x = b.tx + b.base[i * 3] * s, z = b.tz + b.base[i * 3 + 2] * s; g.setXYZ(i, x, height(x, z) + .2, z); } g.needsUpdate = true; b.ring.material.opacity = .45 + .5 * Math.abs(Math.sin(b.t * 12));
      if (b.t <= 0) { b.dead = 1; const y = height(b.tx, b.tz); this.blast(b.tx, y, b.tz, b.slime ? 1.2 : .85, b.slime); if (Math.hypot(P.x - b.tx, P.z - b.tz) < b.r + 1 && P.y - y < 1.5) this.hurt(); }
    }
    const cam = this.cam.position, live = !this.done && this.sink <= 0;
    for (const m of this.floats) { m.y = height(m.x, m.z) + (m.kind === "mine" ? .35 : .45); m.place(q0.set(m.x, m.y, m.z), cam, Math.sin(this.t * 1.3 + m.x) * .12); m.mesh.visible = m.mesh.position.distanceTo(cam) > 5; if (m.dead || !live || Math.hypot(m.x - P.x, m.z - P.z) > 3.3 || P.y - m.y > 1.05) continue; if (m.kind === "crate") { this.crack(m, this.up()[0]); continue; } if (m.kind === "planks") { this.crack(m); if (this.boosting) this.points(60, this.screen(m.x, m.y, m.z)); else { this.hurt(); P.v *= .55; } continue; } m.dead = 1; this.blast(m.x, m.y, m.z, 1.3); this.hurt(); P.vy = 7; P.y += .4; }
    for (const l of this.loot) {
      l.t -= dt; const d = Math.hypot(l.x - P.x, l.z - P.z); if (d < 18 && live) { l.x += (P.x - l.x) * ease(7, dt); l.z += (P.z - l.z) * ease(7, dt); } l.y = height(l.x, l.z) + 1.25 + Math.sin(this.t * 3 + l.x) * .25; l.place(q0.set(l.x, l.y, l.z), cam, Math.sin(this.t * 2 + l.z) * .12); l.mesh.visible = l.mesh.position.distanceTo(cam) > 7; if (Math.random() < .12) X.add(l.x + rnd(-1, 1), l.y + rnd(-.8, 1), l.z, 0, 1, 0, .6, .3, .05, l.kind === "vial" ? [.4, .85, 1] : [1, .8, .4], 1, 1);
      if (d < 4 && live) { l.dead = 1; const s = this.screen(P.x, P.y + 3, P.z); if (l.kind === "vial") { hooks.vial(s.x + rnd(-40, 40), s.y); this.boost = cl(this.boost + .12); for (const r of this.up()) r.p.addSuper(2); } else { sound.playPowerup(); for (const { p } of this.up()) { if (l.kind === "medkit") p.hp = Math.min(p.maxHp, p.hp + 2); if (l.kind === "rapid") p.rapidTimer = 14; if (l.kind === "shield") p.shieldCharges = Math.min(3, p.shieldCharges + 2); } const [t, c] = { medkit: ["+2 HEALTH", "#67e878"], rapid: ["TRIPLE BLASTER!", "#7df9ff"], shield: ["ENERGY SHIELD!", "#8bf299"] }[l.kind]; fx.addPopup(s.x, s.y, t, c, 18); hooks.hp(); } } if (l.t <= 0) l.dead = 1;
    }
    for (const q of this.saved) {
      q.t += dt; if (!q.card) { const t = this.happy(q.sheet, q.ring); if (t) { q.card = new Card(q.ring < 0 ? 3 : 3.4, q.ring < 0 ? .5 : .1); q.mesh = q.card.mesh; q.tex = t; this.scene.add(q.mesh); } } const w = height(q.x, q.z);
      if (q.ring < 0 && q.t > .5) { q.vy = Math.min(16, q.vy + 26 * dt); q.y += q.vy * dt; X.add(q.x, q.y - 1.6, q.z, rnd(-1, 1), -8, rnd(-1, 1), .35, .8, .1, FIRE, .9, 1); if (q.y > 70) q.dead = 1; } else if (!q.wet) { q.vy -= 22 * dt; q.y += q.vy * dt; if (q.y < w && q.vy < 0) { q.wet = 1; this.spray(q.x, q.z, 14, 7, 3); } } else q.y = w;
      if (q.card) { q.card.frame(q.tex, 2, 1, Math.floor(q.t * 2.2) % 2, false); q.card.place(q0.set(q.x, q.y, q.z), cam, Math.sin(q.t * 2.2 + q.x) * .1); q.mesh.visible = q.mesh.position.distanceTo(cam) > 6; } if (q.t > 24) q.dead = 1;
    }
    if (live) for (const e of [...this.foes]) { // boat against boat
      if (e.f.air || e.hp <= 0) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1, r = e.r + 1; if (d > r) continue; const top = P.y - e.y;
      if (P.air && P.vy < 0 && top > .9 * e.big && !e.bump) { e.bump = .6; P.vy = 9; this.pop(e, "STOMP!", "#ffd166", 22); this.shake = 1; this.hurtFoe(e, 7, this.up()[0]); continue; } if (top > 2 * e.big) continue;
      const nx = dx / d, nz = dz / d, mine = P.vx * nx + P.vz * nz, his = -(e.vx * nx + e.vz * nz); e.x += nx * (r - d) * .6; e.z += nz * (r - d) * .6; P.x -= nx * (r - d) * .4; P.z -= nz * (r - d) * .4; if (mine + his < 6 || e.bump > 0) continue; e.bump = .7; sound.playHit(true); this.shake = Math.max(this.shake, .9); this.sparks(P.x + nx * 2, P.y + 1, P.z + nz * 2, 16); this.spray(P.x + nx * 2, P.z + nz * 2, 16, 9, 5);
      if (this.boosting || mine > 25) { this.hurtFoe(e, e.big > 1 ? 6 : 5, this.up()[0]); P.v *= .72; } else { if (his > 4 || e.big > 1) this.hurt(); this.hurtFoe(e, 2, null); P.v *= .6; } if (e.big === 1) { e.v *= .3; e.side += rnd(-5, 5); } e.off = 1.6;
    }
    for (const L of [this.floats, this.loot, this.bombs, this.saved]) for (let i = L.length; i--;) if (L[i].dead) { this.scene.remove(L[i].mesh); L.splice(i, 1); } for (let i = this.blobs.length; i--;) if (this.blobs[i].dead) { const b = this.blobs[i]; this.scene.remove(b.m, b.ring); b.ring.geometry.dispose(); this.blobs.splice(i, 1); } for (let i = this.foes.length; i--;) if (this.foes[i].hp <= 0) { this.foes[i].gone(); this.foes.splice(i, 1); }
  }

  weather(dt) {
    this.nextFlash -= dt; if (this.nextFlash < 0) { this.nextFlash = rnd(7, 16); this.flashT = .45; this.thunderT = rnd(.5, 1.8); const a = rnd(TAU), p = [], c = this.cam.position; let x = c.x + Math.sin(a) * 900, z = c.z + Math.cos(a) * 900; for (let y = 420; y > 0; y -= 26) { p.push(new V3(x, y, z)); x += rnd(-22, 22); z += rnd(-22, 22); } this.flashLine.geometry.dispose(); this.flashLine.geometry = new THREE.BufferGeometry().setFromPoints(p); }
    this.flashT = Math.max(0, this.flashT - dt); U.uFlash.value = this.flashT > 0 ? (this.flashT > .3 || this.flashT < .2 ? this.flashT * 1.3 : .08) : 0; this.flashLine.visible = this.flashT > .28; if (this.thunderT > 0 && (this.thunderT -= dt) <= 0 && sound.playThunder) sound.playThunder(.5);
  }

  update(dt, inputs) {
    if (!this.ready) return; const { state, fx, hooks } = this.env, P = this.P; fx.update(dt); if (state.hitstop > 0) { state.hitstop -= dt; return; }
    this.t += dt; sea.t += dt; this.radioT = Math.max(0, this.radioT - dt); if (this.radioT <= 0) this.teachT = Math.max(0, this.teachT - dt); this.syncRiders(); for (let i = this.later.length; i--;) if ((this.later[i].t -= dt) <= 0) this.later.splice(i, 1)[0].f();
    this.drive(dt, inputs); P.body.position.set(P.x, P.y, P.z); P.body.rotation.set(-P.pitch, P.h, P.roll); P.body.updateMatrixWorld(); if (!this.done) this.riders.forEach((r, i) => this.gunner(r, i, inputs[i] || {}, dt)); for (const e of [...this.foes]) if (e.hp > 0) this.think(e, dt); this.things(dt); if (!this.done) this.rounds(dt);
    // who is down, and who gets back up
    for (const r of this.riders) { if (r.down > 0) { r.down -= dt; if (r.down <= 0 && this.sink <= 0) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp * .5)); r.p.invulnTimer = 2.5; hooks.hp(); } } else if (r.p.hp <= 0) { r.down = 8; sound.playExplosion(false); if (this.riders.length > 1) this.pop(P, "DOWN! BACK IN 8s IF YOUR PARTNER HOLDS ON", "#ff6b6b", 16); } }
    if (!this.done && !this.sink && this.riders.length && this.riders.every((r) => r.down > 0)) { this.sink = 1.7; this.blast(P.x, P.y, P.z, 1.5); } if (this.sink > 0 && (this.sink -= dt) <= 0) { this.sink = 0; engineOff(); hooks.gameOver(); return; }
    sea.cx = P.x; sea.cz = P.z; this.camera(dt); P.draw(dt); this.crewDraw(); for (const e of this.foes) e.draw(dt); this.drawFx(dt); this.weather(dt);
    if (this.done) { this.outro -= dt; if (this.outro <= 0 && !this.won) { this.won = true; hooks.arrived(3); this.after = () => { }; setTimeout(() => this.free(), 0); } }
  }

  crewDraw() { // the heroes, from whichever side the camera sees them
    const P = this.P, cam = this.cam.position, two = this.riders.length > 1;
    this.riders.forEach((r, i) => {
      const F = FACES[r.id], C = r.card; C.mesh.visible = Boolean(F) && r.down <= 0 && !(this.safe > 0 && Math.floor(this.t * 18) % 3 === 0 && this.sink <= 0 && !this.boosting); if (!C.mesh.visible) return;
      q0.set(two ? [-.35, .3, .5, -.5][i] : 0, [.32, .98, .4, .4][i], [-.15, 1.05, -.95, -1.55][i]).applyMatrix4(P.body.matrixWorld); const v = wrap(Math.atan2(cam.x - q0.x, cam.z - q0.z) - P.h), a = Math.abs(v), side = r.id === "betto"; C.h = side ? 3.35 : 3;
      if (F.back && a > 2.35) C.frame(F.back, 1, 1, 0, false); else if (F.front && a < .45) C.frame(F.front, 1, 1, 0, false); else if (F.q3 && a < 1.15) C.frame(F.q3, 1, 1, 0, v > 0); else { const e = r.aim, left = e && e.f ? this.screen(e.x, e.y, e.z).x < this.screen(P.x, P.y, P.z).x : P.turn < -.2 || (a < 2.35 && v > 0); C.frame(F.side || F.back, 1, 1, 0, left); }
      C.place(q0, cam, (P.roll + (P.stunt ? P.stunt.a : 0)) * -Math.cos(v) * -1 * (P.stunt ? 1 : .6)); C.mesh.material.color.setHex(r.flash > 0 ? 0xff9a80 : 0xf4f4ee);
    });
  }
  drawFx(dt) {
    const M = this.mm || (this.mm = new THREE.Matrix4()), Q = this.mq || (this.mq = new THREE.Quaternion()), Z = new V3(0, 0, 1), S = new V3(); this.bolts.forEach((b, i) => { if (b.t > 0) { q0.set(b.vx, b.vy, b.vz).normalize(); Q.setFromUnitVectors(Z, q0); b.foe ? S.set(2.2, 2.2, 2.4) : S.set(1.7, 1.7, 5); M.compose(q1.set(b.x, b.y, b.z), Q, S); } else M.makeScale(0, 0, 0); this.boltMesh.setMatrixAt(i, M); }); this.boltMesh.instanceMatrix.needsUpdate = true;
    for (let i = this.booms.length; i--;) { const m = this.booms[i], u = m.userData; u.t += dt / .55; if (u.t >= 1) { this.scene.remove(m); m.material.dispose(); this.booms.splice(i, 1); continue; } m.quaternion.copy(this.cam.quaternion); m.rotateZ(u.r); m.scale.setScalar(u.s * (.35 + .75 * Math.sqrt(u.t))); m.material.opacity = 1 - u.t * u.t; } this.dots.step(dt);
    for (const w of this.wrecks) w.g.userData.lamp.visible = Math.sin(this.t * 3 + w.x) > 0; for (const w of this.ramps) { w.g.position.set(w.x, height(w.x, w.z), w.z); w.g.rotation.set(Math.sin(this.t + w.x) * .03, w.h, Math.sin(this.t * .8 + w.z) * .04); }
  }
  camera(dt, snap) {
    const P = this.P, C = this.cam; this.shake *= 1 - ease(5, dt); const intro = this.done ? (1 - cl(this.outro / 4.4)) * 2.6 : 2.7 * (1 - THREE.MathUtils.smoothstep(this.t, .5, 2.9)); // starts looking at the hero, swings around behind
    this.camH += wrap(P.h - (P.stunt ? 0 : P.turn * .12) - this.camH) * (snap ? 1 : ease(3.6, dt)); const a = this.camH + intro, d = 9.2 + cl(P.v / 38) * 2.2 - Math.min(1, intro) * 1.4, s = Math.sin(a), c = Math.cos(a), x = P.x - s * d, z = P.z - c * d, want = Math.max(P.y * .75 + 4.3 - Math.min(1, intro) * 1.6, height(x, z) + 1.7, height((x + P.x) / 2, (z + P.z) / 2) + 1.9); this.camY += (want - this.camY) * (snap ? 1 : ease(5, dt)); const k = this.shake * .4;
    C.position.set(x + rnd(-k, k), Math.max(this.camY, height(x, z) + 1) + rnd(-k, k), z + rnd(-k, k)); if (C.position.y < 9) for (const w of this.wrecks) { const n = this.inside(w, C.position.x, C.position.z, 1.5); if (n) { C.position.x += n.x * Math.min(n.d, 6); C.position.z += n.z * Math.min(n.d, 6); } }
    const f = 11 * (1 - Math.min(1, intro)); C.lookAt(q0.set(P.x + s * f, P.y * .8 + 2, P.z + c * f)); if (intro < .5) C.rotateZ(-P.turn * .035); const v = 62 + (this.boosting ? 9 : 0); if (Math.abs(C.fov - v) > .1) { C.fov += (v - C.fov) * ease(4, dt); C.updateProjectionMatrix(); }
  }

  // -------------------------------------------------------------- leaving, and developer mode
  arrive() { if (this.done || !this.ready) return; this.done = true; this.outro = 4.4; for (const b of this.bolts) b.t = 0; for (const e of [...this.foes]) this.hurtFoe(e, 1e4, null); for (const r of this.riders) { r.down = 0; r.p.hp = Math.max(1, r.p.hp); r.p.invulnTimer = 0; } this.env.hooks.bossBar(null); this.env.hooks.hp(); this.env.hooks.progress(1); this.env.hooks.arriving(3); }
  devNextSection() { for (const e of [...this.foes]) this.hurtFoe(e, 1e4, null); this.gap = Math.min(this.gap, .8); }

  // -------------------------------------------------------------- drawing
  render(ctx, time, drawFX, kind = "keyboard") {
    const cs = ctx.canvas.width / W, { fx } = this.env; if (!this.ready || !this.gl) { if (!this.last) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#16242c"; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); } return; }
    const now = performance.now(), gone = now - (this.stamp || now); this.stamp = now; if (gone > 0 && gone < 200) { this.sum = (this.sum || 0) + gone; if ((this.n = (this.n || 0) + 1) >= 45) { const a = this.sum / this.n; this.sum = this.n = 0; if (a > 23.5) this.quality = Math.max(.5, this.quality * .85); else if (a < 17.4 && (this.good = (this.good || 0) + 1) > 6) { this.good = 0; this.quality = Math.min(1, this.quality * 1.08); } } } // slow machine: fewer pixels
    const w = Math.round(Math.min(ctx.canvas.width, phone ? 1280 : 1920) * this.quality), h = Math.round(w * H / W); if (this.canvas.width !== w || this.canvas.height !== h) this.gl.setSize(w, h, false);
    U.uT.value = sea.t; U.uRough.value = sea.rough; U.uC.value.set(sea.cx, sea.cz); this.dots.m.uniforms.h.value = h / (2 * Math.tan(this.cam.fov * Math.PI / 360)); this.gl.render(this.scene, this.cam);
    ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save(); ctx.imageSmoothingQuality = "high"; ctx.drawImage(this.canvas, 0, 0, W, H); if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / .3) * .5; ctx.translate(rnd(-m, m), rnd(-m, m)); }
    if (!this.done) this.marks(ctx); drawFX(ctx, fx); if (!this.done) { this.radar(ctx, kind); this.gauges(ctx); SkyRun.prototype.drawRack.call(this, ctx, kind); }
    if (this.radioT > 0) { if (!this.env.captions || this.env.captions()) SkyRun.prototype.drawRadio.call(this, ctx); } else if (this.teachT > 0 && !this.done) this.hint(ctx, kind); ctx.restore();
  }
  marks(ctx) {
    this.riders.forEach((r, i) => { const e = r.aim, two = this.riders.length > 1; if (two && r.down <= 0) { const s = this.screen(r.card.mesh.position.x, r.card.mesh.position.y + 3.3, r.card.mesh.position.z); ctx.fillStyle = "rgba(8,12,18,0.85)"; ctx.fillRect(s.x - 15, s.y - 9, 30, 17); ctx.fillStyle = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"][i]; ctx.font = "900 11px monospace"; ctx.textAlign = "center"; ctx.fillText(`P${i + 1}`, s.x, s.y + 4); }
      if (!e || !e.f || e.hp <= 0) return; const s = this.screen(e.x, e.y + (e.f.air ? 0 : 1.3 * e.big), e.z); if (!s.ok) return; ctx.strokeStyle = ["rgba(92,238,255,0.7)", "rgba(255,209,102,0.7)", "rgba(125,240,154,0.7)", "rgba(255,155,220,0.7)"][i]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 30 + i * 5, 0, 7); ctx.stroke(); if (e.kind !== "boss") { ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(s.x - 27, s.y + 38, 54, 7); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(s.x - 26, s.y + 39, 52 * e.hp / e.maxHp, 5); } });
    const b = this.boss; if (b) { ctx.textAlign = "center"; ctx.font = "900 17px Inter, sans-serif"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(8,14,18,0.8)"; ctx.strokeText("SLUDGE GATOR", W / 2, 118); ctx.fillStyle = "#c6ff8a"; ctx.fillText("SLUDGE GATOR", W / 2, 118); ctx.fillStyle = "rgba(8,10,16,0.8)"; ctx.fillRect(W / 2 - 182, 126, 364, 14); ctx.fillStyle = "#8fd032"; ctx.fillRect(W / 2 - 180, 128, 360 * Math.max(0, b.hp / b.maxHp), 10); }
  }
  gauges(ctx) { const x = this.riders.length > 1 ? 196 : 308, y = 694; ctx.fillStyle = "rgba(8,12,18,0.72)"; ctx.beginPath(); ctx.roundRect(x - 92, y - 17, 232, 34, 17); ctx.fill(); ctx.font = "900 14px Inter, sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = "#ffd166"; ctx.fillText("BOOST", x - 76, y + 5); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(x - 16, y - 6, 140, 12); ctx.fillStyle = this.boost > .22 || this.boosting ? "#ff9f2e" : "#a8482c"; ctx.fillRect(x - 16, y - 6, 140 * this.boost, 12); }
  radar(ctx, kind) {
    const cx = W - 92, cy = kind === "touch" ? 210 : 600, R = 62, P = this.P, dot = (x, z, col, r, far) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - this.camH), k = Math.min(R - 6, d / 160 * R); if (d > 160 && !far) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx - Math.sin(a) * k, cy - Math.cos(a) * k, r, 0, 7); ctx.fill(); };
    ctx.save(); ctx.fillStyle = "rgba(10,26,31,0.78)"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = "#5d828c"; ctx.lineWidth = 2; ctx.stroke(); ctx.clip(); for (const w of this.wrecks) for (let i = -4; i <= 4; i++) dot(w.x + Math.sin(w.h) * w.L * i / 4, w.z + Math.cos(w.h) * w.L * i / 4, "#54686e", 4); for (const w of this.ramps) dot(w.x, w.z, "#c79a62", 3.6); for (const m of this.floats) if (m.kind !== "planks") dot(m.x, m.z, m.kind === "mine" ? "#ff8a3a" : "#8f7552", 2.2); for (const l of this.loot) dot(l.x, l.z, l.kind === "vial" ? "#6fd3ff" : "#ffffff", 3); ctx.restore();
    for (const e of this.foes) dot(e.x, e.z, e.kind === "boss" ? "#9dff45" : "#ff4a2a", e.kind === "boss" ? 7 : 4.5, 1); ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx + 5, cy + 6); ctx.lineTo(cx - 5, cy + 6); ctx.fill();
  }
  hint(ctx, kind) {
    const [move, jump, dash, fire, bomb, sup] = { xbox: ["LEFT STICK", "A", "B", "RT", "LT", "Y"], playstation: ["LEFT STICK", "✕", "○", "R2", "L2", "△"], touch: ["STICK", "JUMP", "DASH", "FIRE", "BOMB", "SUPER"] }[kind] || ["W A S D", "SPACE", "SHIFT", "CLICK or F", "RIGHT CLICK or G", "R"];
    const rows = [[move, "Steer. Up is faster, down is the brake"], [fire, "Shoot. The gun aims itself"], [dash, "Hold to boost, and ram them"], [jump, "Hop over mines, or onto a boat"], [bomb, "Throw a bomb"], [sup, "Super move"]]; ctx.globalAlpha = Math.min(1, this.teachT, (13 - this.teachT) * 3);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.beginPath(); ctx.roundRect(20, 452, 470, 181, 12); ctx.fill(); ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke(); rows.forEach(([k, v], i) => { ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffd166"; ctx.textAlign = "right"; ctx.fillText(k, 184, 481 + i * 27); ctx.font = "600 15px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(v, 200, 481 + i * 27); }); ctx.globalAlpha = 1;
  }
}
