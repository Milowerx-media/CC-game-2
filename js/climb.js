// THE CLIMB: the vertical level between Level 4 and the flight to the Sky-Fortress. Ladders, loose planks, a windy beam, swinging
// crane hooks and a crane ride, up a bombed-out tower to the roof. Clear the roof and the squad flies in to pick you up. It plugs into the game the same way SkyRun does.
//
// Coordinates: x is 0 to 1280 (the screen never moves sideways). y is 0 at the ground and gets smaller going up, 720 per floor.
// The layout is all in the lists below: SLABS (concrete floors with holes), DECKS, LADDERS, BEAMS, PLANKS, HOOKS, GIRDERS, SIGNS.
// Everything about floors is worked out from SLABS: the last one is the roof. To add a floor, add to the lists.
//
// THE HOOK RULE (from the owner): you can only grab a hook while it is swinging TOWARD you. See canGrab().
import { wear } from "./feel.js?v=576";
import { sound } from "./audio.js?v=576";
import { Pin } from "./climbpin.js?v=576";
import { KINDS, drawMagic } from "./magic.js?v=576";
import { rideMagic } from "./skyrun.js?v=576";
import { cheer, countFreed, drawConfetti } from "./redeyes.js?v=576";

const W = 1280, H = 720, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };

const SLABS = [[0, []], [-720, [[800, 925]]], [-1440, [[425, 540]]], [-2160, [[945, 1055]]], [-2880, [[150, 255]]], [-3600, [[905, 1015]]],
  [-4320, [[150, 255]]], [-5040, [[905, 1015]]], [-5760, [[150, 255]]], [-6480, [[735, 845]]], [-7200, [[150, 255]]], [-7920, [[905, 1015]]]];
const TOP = SLABS.length - 1, ROOF = SLABS[TOP][0]; // the roof
const DECKS = [[235, 640, -240], [470, 915, -470], [745, 1165, -960], [310, 600, -1000], [300, 545, -1240], [470, 640, -1700], [1020, 1190, -1700], [940, 1190, -1930], [1040, 1205, -2400], [30, 262, -2430], [140, 420, -2905],
  [1040, 1205, -3840], [30, 262, -3870],                         // floor 6: hooks
  [850, 1080, -4750],                                           // floor 7: rolling girders
  [1040, 1205, -5280], [30, 236, -5290], [60, 236, -5615],                        // floor 8: two hooks and a lift
  [700, 880, -6350],                                            // floor 9: lifts
  [1040, 1205, -6720], [30, 262, -6750],                        // floor 10: hooks
  [900, 1080, -7400], [270, 480, -7600], [800, 1040, -7805]];    // floor 11: the last lift
const LADDERS = [[330, 0, -240], [560, -240, -470], [860, -470, -720], [1080, -720, -960], [380, -1000, -1240], [482, -1240, -1440], [560, -1440, -1700], [1100, -1700, -1930], [1000, -1930, -2160], [1130, -2160, -2400], [200, -2430, -2880], [960, -3330, -3600], [560, -720, -1000],
  [1130, -3600, -3840], [200, -3870, -4320], [960, -4750, -5040], [1130, -5040, -5280], [200, -5615, -5760], [790, -6350, -6480], [1130, -6480, -6720], [200, -6750, -7200], [960, -7805, -7920]];
const BEAMS = [[628, 790, -1700], [885, 1030, -1700], [730, 1220, -3330]];
const PLANKS = [[701, -960], [657, -957], [613, -954]]; // 42 wide each
const WIND = { x0: 640, x1: 1030, y0: -1960, y1: -1560, every: 4.2, warn: 0.8, blow: 1.3 };
// Moving girders. ride = goes up when you step on it and comes back when you leave. lift = goes up and down by itself. roll = rolls sideways on a rail.
const GIRDERS = [
  { kind: "ride", x: 470, w: 240, lo: -2925, hi: -3330, speed: 74, waves: [[0.12, [[-60, -3080], [1340, -3140]]], [0.6, [[-60, -3380], [1340, -3300]]]] },
  { kind: "roll", x: 320, to: 560, w: 200, lo: -4425, every: 5.2 }, { kind: "roll", x: 560, to: 820, w: 200, lo: -4535, every: 5.8, at: 0.5 }, { kind: "roll", x: 330, to: 640, w: 200, lo: -4645, every: 6.4 },
  { kind: "ride", x: 240, w: 300, lo: -5290, hi: -5615, speed: 90, waves: [[0.2, [[-60, -5480], [1340, -5540]]]] },
  { kind: "lift", x: 300, w: 200, lo: -5820, hi: -6090, every: 6.4 }, { kind: "roll", x: 510, to: 690, w: 190, lo: -6110, every: 5.6 }, { kind: "lift", x: 900, w: 200, lo: -6120, hi: -6365, every: 6 },
  { kind: "roll", x: 300, to: 670, w: 200, lo: -7305, every: 6.4 }, { kind: "roll", x: 500, to: 690, w: 190, lo: -7505, every: 5.4 }, { kind: "ride", x: 520, w: 240, lo: -7610, hi: -7790, speed: 70, waves: [[0.1, [[-60, -7800], [1340, -7760]]]] }];
export const HOOKS = [[940, -2860, 330], [640, -2860, 330], [340, -2860, 330],
  [940, -4300, 330, 1], [640, -4300, 330, 1], [340, -4300, 330, 1], [940, -5740, 330, 2], [640, -5740, 330, 2], [940, -7180, 330, 3], [640, -7180, 330, 3], [340, -7180, 330, 3]]; // top x, top y, chain length, which set
const FLOORS = ["GROUND FLOOR", "LOOSE PLANKS", "THE BEAM", "THE HOOKS", "THE CRANE", "MORE HOOKS", "ROLLING GIRDERS", "HOOK, LINE AND GIRDER", "THE LIFTS", "THE HIGH HOOKS", "THE LAST LIFT", "THE ROOF"];
const STARTS = [[110, 0], [690, -720], [600, -1440], [1100, -2160], [300, -2905], [860, -3600], [300, -4320], [860, -5040], [300, -5760], [900, -6480], [300, -7200], [860, -7920]];
const SIGNS = [[150, -150, ["UP: CLIMB"]], [560, -1330, ["KEEP MOVING!"]], [830, -1530, ["WINDY! HOLD DOWN", "TO BRACE"]], [1122, -2520, ["GRAB A HOOK WHEN IT", "SWINGS TOWARD YOU", "JUMP TO LET GO"]], [330, -3040, ["HOP ON"]], [1122, -3960, ["MORE HOOKS!", "GOOD LUCK!"]], [180, -4470, ["GIRDERS ROLL.", "WAIT, THEN JUMP"]], [1122, -5400, ["TWO HOOKS, THEN", "DROP ON THE GIRDER"]], [170, -5900, ["LIFTS. HOP ON"]], [1122, -6840, ["DON'T LOOK DOWN"]], [170, -7350, ["ALMOST THERE!"]]];
const RUN = 300, GRAV = 1900, JUMP = -730;

// Which arm-up drawing each hero hangs by: hand = the fist in that picture, body = his middle, s = size on screen.
const HANG = { cockatoo: { f: "cockatoo/05_fist_raised_cheer", hand: [45, 42], body: [112, 200], s: 0.33 }, petra: { f: "petra/16_victorious_fist_pump", hand: [25, 100], body: [80, 215], s: 0.25 },
  socrates: { f: "socrates/15_angry_bark_fist", hand: [35, 24], body: [120, 185], s: 0.285 }, betto: { f: "betto/07_victory_hop_cheer", hand: [162, 22], body: [125, 185], s: 0.37 } };

export const A = {}; const ART = { r0: "hall_industrial.jpg", r1: "hall_floor2.jpg", r2: "hall_tenement.jpg", r3: "hall_penthouse.jpg", brick: "seam_brick.webp", conc: "seam_concrete.webp", rub1: "seam_base1.webp", rub2: "seam_base2.webp", barrel: "prop_barrel.png", sky: "sky/bg_sky.webp", far: "sky/bg_far.webp", mid: "sky/bg_mid.webp", roofs: "sky/bg_roofs.webp", cloud: "sky/cloud_warm.webp", jet: "sky/jetpack.webp", fire: "sky/fire.webp",
  ride_cockatoo: "sky/ride_cockatoo.webp", ride_petra: "sky/ride_petra.webp", ride_socrates: "sky/ride_socrates.webp", ride_betto: "sky/ride_betto.webp", ride_empty: "sky/ride_empty.webp" };
export function loadClimbArt() {
  if (A.r0) return;
  for (const k in ART) { A[k] = new Image(); A[k].src = `assets/${ART[k]}?v=576`; }
  for (const k in HANG) { A["hang_" + k] = new Image(); A["hang_" + k].src = `assets/poses/${HANG[k].f}.webp?v=576`; }
}
export const ok = (i) => i && i.complete && i.naturalWidth > 0;

export const FOES = { rat: { sheet: "henchGrease", hp: 3, score: 250 }, pigeon: { sheet: "henchPigeon", hp: 3, score: 250, gun: 1.9 }, flyer: { sheet: "henchPigeon", hp: 2, score: 300, gun: 2.3, fly: true }, wasp: { sheet: "henchWelder", hp: 3, score: 350, gun: 1.7, fly: true } };
const CREW = [["rat", 780, -470, 640, 880, "barrels"], ["pigeon", 1020, -960, 850, 1130], ["flyer", 700, -1190], ["rat", 860, -1440, 700, 1000], ["flyer", 850, -1890], ["rat", 620, -2160, 420, 800], ["flyer", 490, -2420, 490, 490, "perch"],
  ["pigeon", 300, -720, 160, 380], ["pigeon", 240, -1440, 120, 380], ["rat", 860, -2160, 640, 920], ["pigeon", 900, -2880, 760, 1160],
  // the new floors: more of them on every floor
  ["rat", 640, -3600, 420, 860], ["pigeon", 300, -3600, 140, 500], ["flyer", 490, -3860, 490, 490, "perch"], ["flyer", 800, -4040],
  ["rat", 640, -4320, 420, 760], ["pigeon", 1000, -4320, 800, 1160], ["flyer", 420, -4830], ["flyer", 1000, -4560], ["pigeon", 960, -4750, 890, 1050],
  ["rat", 700, -5040, 480, 860], ["rat", 300, -5040, 140, 460], ["pigeon", 560, -5040, 420, 800], ["flyer", 790, -5310, 790, 790, "perch"], ["flyer", 300, -5420],
  ["rat", 660, -5760, 460, 820], ["pigeon", 1000, -5760, 780, 1160], ["flyer", 700, -6240], ["flyer", 1040, -6000], ["wasp", 200, -6200], ["pigeon", 790, -6350, 730, 850],
  ["rat", 560, -6480, 360, 700], ["rat", 300, -6480, 120, 460], ["pigeon", 480, -6480, 240, 680], ["flyer", 790, -6740, 790, 790, "perch"], ["flyer", 490, -6740, 490, 490, "perch"], ["wasp", 640, -6960],
  ["rat", 640, -7200, 420, 860], ["rat", 1000, -7200, 760, 1160], ["pigeon", 820, -7200, 500, 1100], ["flyer", 1000, -7560], ["flyer", 240, -7440], ["pigeon", 360, -7600, 300, 450], ["wasp", 900, -7650]];
// The roof fight: one wave after another. Ground troops drop in on jetpacks. All of them have to go before the squad can land.
const WAVES = [[["rat", 300], ["rat", 1100], ["pigeon", 620]], [["flyer", -60, 330], ["flyer", 1340, 280], ["pigeon", 240], ["rat", 760]], [["wasp", -60, 300], ["wasp", 1340, 340], ["rat", 420], ["pigeon", 1130], ["flyer", 1340, 200]]];
// Where everybody parks, and the clock of the pick-up in seconds: the squad lands, he presses the remote, his own bike comes by itself.
const PARK = { crew: [130, 360, 1130], mine: [600, 1130, 360, 130], y: ROOF - 79 }, PICKUP = { squad: 0.8, land: 2.2, remote: 3.5, mine: 4.1, ready: 6.1 };
const LOOT = [["vial", 440, -240], ["vial", 490, -240], ["vial", 1120, -470], ["medkit", 340, -1000], ["vial", 440, -1000], ["vial", 700, -1700], ["vial", 837, -1790], ["vial", 960, -1700], ["medkit", 1165, -1930], ["vial", 790, -2560], ["vial", 490, -2560], ["medkit", 180, -2905], ["rapid", 380, -2905], ["vial", 1000, -3330], ["vial", 1080, -3330], ["cd", 750, -7920], ["medkit", 700, -3600], ["vial", 790, -4000], ["vial", 490, -4000], ["medkit", 80, -3870], ["vial", 420, -4425], ["vial", 740, -4535], ["vial", 520, -4645], ["medkit", 1050, -4750],
  ["vial", 790, -5440], ["vial", 440, -5450], ["medkit", 120, -5615], ["rapid", 1160, -5280], ["vial", 400, -6090], ["vial", 690, -6110], ["medkit", 730, -6350], ["vial", 790, -6880], ["vial", 490, -6880], ["medkit", 80, -6750],
  ["vial", 560, -7305], ["vial", 640, -7505], ["rapid", 1050, -7400], ["medkit", 830, -7805], ["medkit", 180, -7920]];

// Floors with walls around them. The others up there are open steel.
const INSIDE = [["r2", -5040], ["r1", -6480]];

export class Climb {
  constructor(env) { loadClimbArt(); this.env = env; this.tiles = {}; }

  // floor = which floor to start from (TOP is the roof). Used again when you get knocked out.
  reset(floor = 0) {
    this.floor = clamp(floor, 0, TOP); this.dist = this.floor; this.t = 0; this.done = false; this.outro = 0; this.won = false; this.boss = null;
    this.shots = []; this.barrels = []; this.puffs = []; this.flying = []; this.slow = 0; this.blast = 0;
    this.hooks = HOOKS.map(([x, y, L, g = 0], i) => ({ x, y, L, i, g, last: !HOOKS[i + 1] || (HOOKS[i + 1][3] || 0) !== g, amp: 0.62, ph: i % 2 ? Math.PI : 0, near: new Map(), cool: 0 }));
    this.hooks.forEach((h) => this.place(h));
    this.planks = PLANKS.map(([x, y]) => ({ x, y, hit: 0, fall: 0, back: 0 }));
    this.girders = GIRDERS.map((d) => ({ d, x: d.x, y: d.lo, vx: 0, vy: 0, alone: 0, wave: 0 })); this.flat = null; this.roof = null; this.pin = new Pin(this);
    this.foes = CREW.filter((c) => c[2] <= SLABS[this.floor][0]).map((c) => this.foe(...c));
    this.loot = LOOT.filter((l) => l[2] <= SLABS[this.floor][0]).map(([kind, x, y]) => ({ kind, x, y }));
    this.riders = []; this.syncRiders(true);
    this.cam = this.aimCam();
    this.env.hooks.zone(FLOORS[this.floor]); this.env.hooks.progress(this.floor / TOP);
  }

  foe(kind, x, y, a = x, b = x, job = "") { const d = FOES[kind]; return { kind, x, y, hx: x, hy: y, a, b, job, hp: d.hp, dir: -1, t: rnd(x + y) * 6, fire: 1.2 + rnd(x) * 1.2, flash: 0, atk: 0 }; }

  syncRiders(fresh) {
    const { state } = this.env;
    [state.player, state.player2, state.player3, state.player4].forEach((p, i) => {
      if (!p) { this.riders.length = Math.min(this.riders.length, i); return; }
      let r = this.riders[i];
      if (!r) { r = this.riders[i] = { p, down: 0, coyote: 0, buf: 0, lad: null, hook: null, snap: 0, sx: 0, sy: 0, ground: null, drop: 0, cd: 0, was: false, blown: 0 }; this.spawn(r, i); }
      r.p = p;
    });
  }
  spawn(r, i = 0) { const [x, y] = STARTS[this.floor]; this.setFeet(r, x + i * 50, y); r.p.vx = r.p.vy = 0; r.p.facing = [3, 5, 7, 9, 11].includes(this.floor) ? -1 : 1; r.lad = r.hook = null; r.p.onLadder = false; r.p.crouching = false; }
  setFeet(r, x, y) { r.p.x = x - r.p.w * 0.5; r.p.y = y - r.p.h; }
  up() { return this.riders.filter((r) => r.down <= 0); }
  aimCam() { const u = this.up(); if (!u.length) return this.cam || 0; const y = Math.min(...u.map((r) => r.p.footY)) * 0.65 + Math.max(...u.map((r) => r.p.footY)) * 0.35; return clamp(y - 450, ROOF - 530, 90 - H); }

  // ---------------------------------------------------------------- hooks
  place(h) { h.a = h.amp * Math.sin(h.ph); h.av = h.amp * Math.cos(h.ph) * SWING; h.tx = h.x + Math.sin(h.a) * h.L; h.ty = h.y + Math.cos(h.a) * h.L; h.vx = Math.cos(h.a) * h.L * h.av; h.vy = -Math.sin(h.a) * h.L * h.av; }
  held(h) { return this.riders.find((r) => r.hook === h); }

  // Is this hook coming toward that hero? True while it swings his way, and for a blink after it turns around at the end of its swing,
  // so a jump that looked right on screen always counts.
  coming(h, r) { const n = h.near.get(r); return Boolean(n && n.ok > 0); }
  watch(h, r, dt) {
    const hx = r.p.footX, d = hx - h.tx; let n = h.near.get(r);
    if (!n) h.near.set(r, (n = { side: Math.sign(d) || 1, ok: 0 }));
    if (Math.abs(d) > 16) n.side = Math.sign(d);           // which side of the hook he is on
    if (h.vx * n.side > 8) n.ok = TURN_GRACE; else n.ok = Math.max(0, n.ok - dt);
  }
  canGrab(h, r) {
    if (r.hook || r.lad || r.p.onGround || h.cool > 0 || this.held(h) || !this.coming(h, r)) return false;
    const dx = r.p.footX - h.tx, dy = r.p.footY - HAND - h.ty;
    return Math.abs(dx) < REACH && dy > -CHAIN && dy < REACH + 10; // a bit high? he catches the chain and slides down to the hook
  }
  grab(h, r) {
    r.sway = r.sway || 0; r.swayV = clamp((h.vx - r.p.vx) / 105, -8.5, 8.5); // his legs keep going when his hand stops
    r.hook = h; r.snap = 1; r.sx = r.p.footX - h.tx; r.sy = r.p.footY - HAND - h.ty; r.lad = null;
    r.combo = r.combo && r.lastHook !== h ? r.combo + 1 : r.combo || 1; r.lastHook = h; this.slow = 0;
    if (r.combo > 1) { const n = r.combo; this.env.fx.addPopup(h.tx, h.ty - 60, n > 2 ? "HOOK x3! SWEET!" : "HOOK x2!", "#ffe066", 16 + n * 4); this.env.hooks.points(n * 250, h.tx, h.ty - 30); r.p.addSuper(n * 6); this.env.fx.addShockwave(h.tx, h.ty, 50 + n * 18, "#ffd166"); }
    h.amp = Math.max(h.amp, 0.62); this.buzz(r, 0.25, 0.3, 90); sound.playLand(); sound.playPunchSwing(); this.env.fx.burstSparks(h.tx, h.ty, 8, "#ffd166");
  }
  letGo(r, jump, dirX) {
    const h = r.hook; if (!h) return;
    r.hook = null; h.cool = 0.95; r.p.vx = clamp(h.vx * 1.02 + dirX * 70, -640, 640); r.p.vy = Math.max(-820, Math.min(h.vy, 60) - (jump ? 390 : 0)); r.coyote = 0; r.buf = 0; r.flung = true;
    if (jump) sound.playJump();
    if (jump && h.last && r.p.vx < -150 && r.combo > 2) this.slow = 0.42; // the last big leap gets a beat of slow motion
  }
  moveHooks(dt) {
    for (const h of this.hooks) {
      h.cool = Math.max(0, h.cool - dt);
      const r = this.held(h); let rate = SWING;
      if (r) { // lean the way it is swinging to go higher
        const push = r.dirX || 0, w = push && Math.sign(h.vx) === push ? 0.8 : push ? 0.5 : 0.62;
        h.amp += clamp(w - h.amp, -0.35 * dt, 0.5 * dt);
      } else {
        h.amp += clamp(0.62 - h.amp, -0.25 * dt, 0.25 * dt);
        // Neighbours swing opposite each other, so when you fly off one hook the next is on its way to meet you. They ease into step.
        const set = this.hooks.filter((q) => q.g === h.g), ref = set.find((q) => this.held(q)) || set[0];
        if (ref !== h) { let off = (ref.ph + Math.abs(ref.i - h.i) * Math.PI - h.ph) % TAU; if (off > Math.PI) off -= TAU; if (off < -Math.PI) off += TAU; rate += clamp(off * 1.6, -0.5, 0.5); }
      }
      h.ph += rate * dt; this.place(h);
    }
  }

  // ---------------------------------------------------------------- the heroes
  buzz(r, a, b, ms) { if (r === this.riders[0]) this.env.hooks.rumble(a, b, ms); }

  // Everything you can stand on, as [x0, x1, y, kind].
  floorsAt() {
    let out = this.flat;
    if (!out) { out = this.flat = [];
    for (const [y, holes] of SLABS) { let x = 0; for (const [a, b] of holes) { out.push([x, a, y, "slab"]); x = b; } out.push([x, W, y, "slab"]); }
    for (const [a, b, y] of DECKS) out.push([a, b, y, "deck"]);
    for (const [a, b, y] of BEAMS) out.push([a, b, y, "beam"]);
    for (const [x, , y] of LADDERS) out.push([x - 46, x + 46, y, "top"]); }
    out = out.slice();
    for (const p of this.planks) if (p.fall <= 0) out.push([p.x, p.x + 44, p.y, "plank", p]);
    for (const g of this.girders) out.push([g.x, g.x + g.d.w, g.y, "girder", g]);
    return out;
  }

  move(r, inp, dt) {
    const p = r.p, { fx } = this.env;
    for (const k of ["invulnTimer", "hurtTimer", "rapidTimer", "megaTimer", "superFlashTimer", "nibbleCooldown", "punchTimer", "punchCooldown", "rocketPunchTimer", "muzzleFlashTimer", "shootTimer", "dashTimer"]) p[k] = Math.max(0, (p[k] || 0) - dt);
    p.idleTime += dt; p.scaleX = lerp(p.scaleX, 1, Math.min(1, dt * 12)); p.scaleY = lerp(p.scaleY, 1, Math.min(1, dt * 12));
    r.cd = Math.max(0, r.cd - dt); r.drop = Math.max(0, r.drop - dt);
    if (r.down > 0) return;
    const dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), jump = inp.climb && !r.was; r.was = Boolean(inp.climb); r.dirX = dx;
    if (jump) r.buf = 0.13; else r.buf = Math.max(0, r.buf - dt);
    if (inp.super) this.superMove(r);

    // hanging from a hook
    if (r.hook) {
      r.swayV += (-46 * r.sway - 4.2 * r.swayV) * dt; r.sway = clamp(r.sway + r.swayV * dt, -0.95, 0.95);
      const h = r.hook; r.snap = Math.max(0, r.snap - dt / (0.11 + Math.hypot(r.sx, r.sy) / 700)); const e = r.snap * r.snap * (3 - 2 * r.snap);
      this.setFeet(r, h.tx + r.sx * e, h.ty + HAND + r.sy * e); p.vx = h.vx; p.vy = h.vy; p.onGround = false; p.onLadder = false; p.crouching = false;
      if (dx) p.facing = dx; else if (Math.abs(h.vx) > 120) p.facing = Math.sign(h.vx);
      if (r.buf > 0 && r.snap <= 0) this.letGo(r, true, dx); else if (inp.down && r.snap <= 0) this.letGo(r, false, 0);
      this.gun(r, inp); return;
    }
    // on a ladder
    if (r.lad) {
      const [x, yb, yt] = r.lad, v = (inp.down ? 1 : 0) - (inp.up ? 1 : 0); let y = p.footY + v * (this.ladderSpeed || 235) * dt; r.air = false;
      this.setFeet(r, lerp(p.footX, x, Math.min(1, dt * 18)), clamp(y, yt, yb)); p.vx = 0; p.vy = 0; p.onLadder = true; p.onGround = false; p.crouching = false;
      if (v) { const b = Math.floor(p.climbAnimTime); p.climbAnimTime += dt * 7.5; if (Math.floor(p.climbAnimTime) % 3 === 0 && Math.floor(p.climbAnimTime) !== b) sound.playLadderStep(); }
      if (r.buf > 0) { r.lad = null; p.onLadder = false; r.buf = 0; p.vy = dx ? -430 : 0; p.vx = dx * 270; r.nolad = 0.3; if (dx) { p.facing = dx; sound.playJump(); } }
      else if (y <= yt && inp.up) { r.lad = null; p.onLadder = false; this.setFeet(r, x, yt); p.onGround = true; r.nolad = 0.12; }
      else if (y >= yb && inp.down) { r.lad = null; p.onLadder = false; p.onGround = true; r.nolad = 0.15; }
      return;
    }
    r.nolad = Math.max(0, (r.nolad || 0) - dt);
    if ((inp.up || inp.down) && r.nolad <= 0) for (const L of this.ladders || LADDERS) {
      const [x, yb, yt] = L, fy = p.footY;
      if (Math.abs(p.footX - x) < 30 && (inp.up ? fy > yt + 6 && fy <= yb + 4 : p.onGround && fy >= yt - 4 && fy < yb - 10)) { r.lad = L; this.setFeet(r, p.footX, inp.down ? Math.max(fy, yt + 8) : fy); return; }
    }

    // running and jumping
    const g = p.onGround, brace = inp.down && g; p.crouching = Boolean(brace);
    let want = brace ? 0 : dx * RUN;
    const w = this.wind(), gust = !this.calm && w.on && p.footX > WIND.x0 && p.footX < WIND.x1 && p.footY > WIND.y0 && p.footY < WIND.y1;
    if (gust && !brace) want -= 235 * w.k; r.blown = lerp(r.blown, gust ? 1 : 0, Math.min(1, dt * 6));
    // Off a hook you keep the speed of the swing. Steering the same way (or not at all) never slows you down; steering back does.
    if (g) r.flung = false;
    const keep = r.flung && dx * p.vx >= 0 && Math.abs(p.vx) > Math.abs(want), grip = g ? 2600 : keep ? 180 : 1500;
    p.vx += clamp(want - p.vx, -grip * dt, grip * dt);
    if (dx) p.facing = dx;
    r.coyote = g ? 0.1 : Math.max(0, r.coyote - dt);
    if (r.buf > 0 && r.coyote > 0) {
      if (inp.down && r.ground && r.ground[3] !== "slab") { r.drop = 0.28; r.buf = 0; r.coyote = 0; } // down + jump drops through a deck
      else { p.vy = JUMP; r.buf = 0; r.coyote = 0; r.cut = true; sound.playJump(); p.scaleX = 0.94; p.scaleY = 1.06; }
    }
    else if (this.airJump && r.buf > 0 && !g && r.coyote <= 0 && !r.air) { r.air = true; r.buf = 0; p.vy = p.profile.doubleJumpVel || -700; if (dx) p.vx = dx * Math.max(Math.abs(p.vx), RUN); sound.playJump(); fx.addShockwave(p.footX, p.footY - 6, 46, "#c8f4ff"); fx.burstFeathers(p.footX, p.footY - 40, 5, p.profile.featherPalette); }
    if (g) r.air = false;
    if (r.cut && !inp.climb && p.vy < -300) { p.vy *= 0.55; r.cut = false; } // let go early for a short hop
    const top = Math.abs(p.vy) < 90 ? 0.72 : 1; // hangs a touch at the top of the jump
    p.vy = Math.min(880, p.vy + GRAV * top * dt);
    const rode = g && r.ground && r.ground[3] === "girder" ? r.ground[4] : null;
    const oldY = p.footY, nx = clamp(p.footX + (p.vx + (rode ? rode.vx : 0)) * dt, this.x0 || 62, this.x1 || 1212); let ny = oldY + p.vy * dt;
    if (rode) ny += rode.vy * dt;
    let land = null;
    if (p.vy >= 0) for (const f of this.floorsAt()) {
      if (nx + 13 < f[0] || nx - 13 > f[1] || (r.drop > 0 && f[3] !== "slab")) continue;
      if (oldY <= f[2] + (f[3] === "girder" ? 14 : 3) && ny >= f[2] - (g && f[3] === "girder" ? 8 : 0) && (!land || f[2] < land[2])) land = f;
    }
    if (ny >= 0) { land = land || [0, W, 0, "slab"]; }
    if (land) { ny = land[2]; if (!g && p.vy > 420) { sound.playLand(); fx.burstDust(nx, ny, 7, "#cfc2b0"); p.scaleX = 1.07; p.scaleY = 0.93; } p.vy = 0; }
    if (land) r.combo = 0;
    p.onGround = Boolean(land); r.ground = land; this.setFeet(r, nx, ny);
    if (p.onGround && Math.abs(p.vx) > 30) { const b = Math.floor(p.runAnimTime); p.runAnimTime += dt * 9.5 * Math.min(1.2, Math.abs(p.vx) / 260); if (Math.floor(p.runAnimTime) !== b && Math.floor(p.runAnimTime) % 3 === 0) sound.playStep(); }
    if (land && land[4] && land[3] !== "girder" && !land[4].hit) { land[4].hit = 0.34; fx.burstDust(land[0] + 22, land[2] + 8, 5, "#b98a55"); }
    // reach for a hook
    if (!p.onGround) for (const h of this.hooks) if (this.canGrab(h, r)) { this.grab(h, r); break; }
    this.gun(r, inp);
  }

  gun(r, inp) {
    const p = r.p, cx = p.footX, cy = p.footY - p.h * 0.62; let a = p.facing > 0 ? 0 : Math.PI;
    if (inp.aim) a = Math.atan2(inp.aim.y + this.cam - cy, inp.aim.x - cx); else if (inp.stick) a = Math.atan2(inp.stick.y, inp.stick.x); else if (inp.up && !r.hook) a = p.facing > 0 ? -Math.PI / 4 : -Math.PI * 0.75;
    if ((inp.aim && inp.shoot) || inp.stick) if (Math.abs(Math.cos(a)) > 0.15 && !r.hook) p.facing = Math.cos(a) > 0 ? 1 : -1;
    const rel = Math.atan2(Math.sin(a), Math.abs(Math.cos(a))); p.aimAngle = rel; p.visualAimAngle = lerp(p.visualAimAngle || 0, clamp(rel, -1.1, 0.8), 0.3);
    if (!inp.shoot || r.cd > 0 || p.crouching && !p.onGround) return;
    const rapid = p.rapidTimer > 0; r.cd = (p.profile.shootCooldown || 0.2) * (rapid ? 0.6 : 1); p.muzzleFlashTimer = 0.075; p.shootTimer = 0.4; const magic = r.kind = rideMagic(p); sound.playMagic(magic); this.env.fx.addMagic(magic, cx + Math.cos(a) * 62, cy + Math.sin(a) * 48, 62, 0.16);
    const dmg = (p.profile.bulletDamage || 1) + (p.bonusDamage || 0) + (p.hasGoldenCannon ? 2 : 0);
    for (const s of rapid ? [-0.12, 0, 0.12] : [0]) this.shots.push({ x: cx + Math.cos(a) * 44, y: cy + Math.sin(a) * 30, vx: Math.cos(a + s) * 900, vy: Math.sin(a + s) * 900, good: true, dmg, r, life: 0.95, color: KINDS[magic].color, magic, seed: Math.random() });
  }

  superMove(r) {
    const p = r.p, { fx, hooks } = this.env; if (p.superCharge < p.maxSuper) return;
    p.superCharge = 0; p.invulnTimer = Math.max(p.invulnTimer, 1.6); sound.playSuperMove(p.characterId); fx.shake(16, 0.4); fx.addShockwave(p.footX, p.footY - 50, 300, p.profile.bulletColor); fx.burstFeathers(p.footX, p.footY - 50, 26, p.profile.featherPalette);
    this.shots = this.shots.filter((s) => s.good); this.barrels = []; for (const e of this.foes) if (Math.abs(e.y - p.footY) < 480) this.hit(e, 9, r);
    hooks.banner(`${p.profile.name.toUpperCase()} SUPER MOVE`, "FEATHER STORM!", 1.6);
  }

  hurt(r, dir) { const { fx, hooks } = this.env, p = r.p, vx = p.vx; if (r.down > 0 || this.done) return false; const hit = p.takeDamage(1, dir, fx); if (r.hook || r.lad) p.vx = vx; if (hit) { this.buzz(r, 0.5, 0.5, 160); if (r === this.riders[0]) hooks.quip("hurt"); } hooks.hp(); return hit; }
  hit(e, dmg, r) {
    if (e.hp <= 0) return; const { fx, hooks } = this.env; e.hp -= wear(e, dmg); e.flash = 0.12; const y = e.y - 55;
    fx.addMagic(r && r.kind || "wind", e.x, y, e.hp > 0 ? 84 : 150); if (e.hp > 0) { sound.playMagicHit(); fx.burstSparks(e.x, y, 5, "#ffffff"); return; }
    countFreed(); sound.playWake(); cheer(); this.flying.push({ kind: e.kind, x0: e.x, y0: e.y, x: e.x, y: e.y, vx: 150 * (Math.random() < 0.5 ? -1 : 1), vy: -330, a: 0, dir: e.dir, t: 0 }); fx.addShockwave(e.x, y, 80, "#ff9f2e"); fx.burstSparks(e.x, y - 40, 14, "#ff5a3c"); fx.shake(5, 0.12); hooks.kill(FOES[e.kind].score, e.x, y - 30); if (r) r.p.addSuper(12);
  }

  wind() { const k = this.t % WIND.every, on = k > WIND.warn && k < WIND.warn + WIND.blow; return { warn: k < WIND.warn, on, k: on ? Math.min(1, (k - WIND.warn) * 6, (WIND.warn + WIND.blow - k) * 5) : 0 }; }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    if (this.slow > 0) { this.slow -= dt; dt *= 0.42; }
    const { state, fx, hooks } = this.env; this.t += dt; this.syncRiders(); fx.update(dt);
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    if (this.done) { this.fly(dt); return; }
    for (let left = dt; left > 0; left -= 1 / 120) this.step(Math.min(left, 1 / 120), inputs, left === dt); // small steps, so fast swings and catches never skip past each other
    const aim = this.aimCam(); this.cam += (aim - this.cam) * Math.min(1, dt * (Math.abs(aim - this.cam) > 330 ? 9 : 4.6));
    this.dust(dt); this.pin.update(dt);
    // floors are checkpoints
    for (const r of this.up()) for (let i = this.floor + 1; i < SLABS.length; i++) if (r.p.onGround && r.p.footY <= SLABS[i][0] + 2) this.reach(i);
    // partner left behind? bring him up
    if (this.riders.length > 1) { const up = this.up(), hi = up.filter((r) => r.p.onGround).sort((a, b) => a.p.footY - b.p.footY)[0]; if (hi) for (const lo of up) if (lo.p.footY - hi.p.footY > 640) { this.setFeet(lo, hi.p.footX, hi.p.footY - 60); lo.p.vx = lo.p.vy = 0; lo.hook = lo.lad = null; lo.p.onLadder = false; lo.p.invulnTimer = 1.5; fx.addPopup(hi.p.footX, hi.p.footY - 150, "CATCH UP!", "#7eefff", 16); } }
    this.riders.forEach((r) => {
      if (r.down > 0) { r.down -= dt; const o = this.up()[0]; if (r.down <= 0 && o) { r.down = 0; r.p.hp = Math.max(2, Math.ceil(r.p.maxHp / 2)); r.p.invulnTimer = 2.5; r.hook = r.lad = null; this.setFeet(r, o.p.footX, o.p.footY - 60); hooks.hp(); } }
      else if (r.p.hp <= 0) { sound.playExplosion(true); fx.addShockwave(r.p.footX, r.p.footY - 50, 130, "#ff6b57"); r.down = 8; r.hook = r.lad = null; r.p.onLadder = false; if (this.riders.length > 1) fx.addPopup(r.p.footX, r.p.footY - 90, "DOWN! BACK IN 8s IF SOMEBODY HOLDS ON", "#ff6b6b", 15); }
    });
    if (this.riders.length && this.riders.every((r) => r.down > 0)) { hooks.gameOver(); return; }
    if (this.floor === TOP) this.roofFight(dt);
  }

  step(dt, inputs, first) {
    this.moveHooks(dt);
    for (const h of this.hooks) for (const r of this.up()) this.watch(h, r, dt);
    this.moveGirder(dt); this.movePlanks(dt);
    this.riders.forEach((r, i) => { const inp = inputs[i] || {}; this.move(r, first || !inp.super ? inp : { ...inp, super: false }, dt); });
    this.moveFoes(dt); this.moveBarrels(dt); this.moveShots(dt); this.pick();
  }

  // The roof: beat every wave, then the squad lands, then his own bike flies in by remote control. Step up to it and you are off.
  roofFight(dt) {
    const { fx, hooks } = this.env, q = this.roof || (this.roof = { wave: 0, wait: 1.5, pick: -1 }), was = q.pick;
    if (q.pick < 0) {
      if (this.foes.some((e) => e.roof)) return;
      if (q.wave && !q.wait) q.wait = 1.1; q.wait -= dt; if (q.wait > 0) return; q.wait = 0;
      if (q.wave < WAVES.length) {
        hooks.banner(q.wave ? "HERE COME MORE!" : "CLEAR THE ROOF!", q.wave === WAVES.length - 1 ? "LAST ONES!" : "THE SQUAD CAN'T LAND YET", 1.8); sound.playBossRoar();
        for (const [kind, x, up] of WAVES[q.wave]) { const e = this.foe(kind, x, ROOF - (up || 760 + rnd(x) * 160), 90, 1190); e.roof = true; if (up) e.hx = x < 0 ? 240 : 1040; else e.drop = true; e.fire = 1.6 + rnd(x); this.foes.push(e); }
        q.wave++; return;
      }
      q.pick = 0; this.shots = this.shots.filter((s) => s.good); this.barrels = []; sound.playVictory(); hooks.banner("ROOF CLEAR!", "HERE COMES THE SQUAD!", 2.4); return;
    }
    q.pick += dt; const at = (t) => was < t && q.pick >= t, me = this.up()[0];
    if (at(PICKUP.squad)) sound.playSuperMove("petra");
    for (let i = 0; i < 3; i++) if (at(PICKUP.squad + PICKUP.land + i * 0.25) && this.crew()[i]) { sound.playLand(); fx.burstDust(PARK.crew[i], ROOF, 12, "#cfc2b0"); }
    for (let i = 0; i < 3; i++) if (at(PICKUP.remote + i * 0.18)) sound.playUiSelect();
    if (at(PICKUP.remote) && me) { fx.addPopup(me.p.footX, me.p.footY - 150, "BEEP BEEP!", "#7eefff", 22); hooks.banner("REMOTE CONTROL", "YOUR BIKE IS ON ITS WAY!", 1.9); }
    if (at(PICKUP.mine)) sound.playSuperMove("cockatoo");
    if (at(PICKUP.ready)) { sound.playLand(); this.riders.forEach((r, i) => fx.burstDust(PARK.mine[i], ROOF, 14, "#cfc2b0")); hooks.banner("YOUR RIDE IS HERE", "GET ON YOUR BIKE!", 2); }
    if (q.pick > PICKUP.ready && this.up().some((r) => r.p.onGround && r.p.footY <= ROOF + 1 && this.riders.some((o, i) => Math.abs(r.p.footX - PARK.mine[i]) < 46))) this.arrive();
  }
  crew() { const mine = this.riders.map((r) => r.p.characterId); return ["petra", "betto", "socrates", "cockatoo"].filter((n) => !mine.includes(n)); }

  reach(i) {
    const { fx, hooks, onFloor } = this.env; this.floor = this.dist = i; hooks.progress(i / TOP); hooks.zone(FLOORS[i]); sound.playCheckpoint(); hooks.banner("CHECKPOINT", FLOORS[i], 1.8);
    for (const r of this.riders) if (r.p.hp > 0) r.p.hp = Math.min(r.p.maxHp, r.p.hp + 1); hooks.hp();
    if (onFloor) onFloor(i); this.pin.floor();
    if (i < TOP) { // Dr. Pinfeather is blowing up the floors below. All noise and dust, it can't hurt you.
      this.blast = 0.9; const y = SLABS[i - 1][0]; for (let k = 0; k < 26; k++) this.puffs.push({ x: rnd(k + i) * W, y: y + rnd(k * 3) * 60, vx: (rnd(k * 7) - 0.5) * 120, vy: -160 - rnd(k * 5) * 330, r: 40 + rnd(k) * 70, t: 0, life: 2.4 + rnd(k * 9) * 1.6 });
    }
  }
  dust(dt) {
    if (this.blast > 0) { const b = this.blast; this.blast -= dt; if (b > 0.5 && this.blast <= 0.5) { sound.playExplosion(true); this.env.fx.shake(15, 0.7); this.buzz(this.riders[0], 0.7, 0.8, 350); } }
    for (const q of this.flying) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.vx * dt * 0.02; } this.flying = this.flying.filter((q) => q.t < 1.6);
    for (const q of this.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy *= 1 - dt * 0.9; } this.puffs = this.puffs.filter((q) => q.t < q.life);
  }

  moveGirder(dt) {
    for (const g of this.girders) {
      const d = g.d;
      if (d.kind !== "ride") { // these run by themselves, easing in and out at the ends
        const q = this.t / d.every + (d.at || 0), k = 0.5 - 0.5 * Math.cos(q * TAU), x = d.kind === "roll" ? lerp(d.x, d.to, k) : d.x, y = d.kind === "lift" ? lerp(d.lo, d.hi, k) : d.lo;
        if (dt > 0) { g.vx = (x - g.x) / dt; g.vy = (y - g.y) / dt; if (Math.abs(g.vx) + Math.abs(g.vy) > 400) g.vx = g.vy = 0; } g.x = x; g.y = y; continue;
      }
      const on = this.up().some((r) => r.p.onGround && r.ground && r.ground[4] === g); let v = 0;
      if (on) { g.alone = 0; if (g.y > d.hi) v = -d.speed; } else { g.alone += dt; if (g.alone > 3.2 && g.y < d.lo) v = d.speed * 2.2; }
      g.vy += clamp(v - g.vy, -160 * dt, 160 * dt); g.y = clamp(g.y + g.vy * dt, d.hi, d.lo); if ((g.y === d.hi && g.vy < 0) || (g.y === d.lo && g.vy > 0)) g.vy = 0;
      const w = (d.waves || [])[g.wave]; if (w && (d.lo - g.y) / (d.lo - d.hi) > w[0]) { g.wave++; this.wasps(w[1]); } // wasps on the way up
    }
  }
  wasps(list) { for (const [x, y] of list) { const e = this.foe("wasp", x, y); e.hx = x < 0 ? 250 : 960; e.fire = 1.6; this.foes.push(e); } sound.playBossRoar(); }
  movePlanks(dt) { for (const k of this.planks) { if (k.fall > 0) { k.fall += dt; if (k.fall > 3) { k.fall = 0; k.hit = 0; k.back = 0.4; } } else if (k.hit > 0) { k.hit -= dt; if (k.hit <= 0) { k.fall = 0.001; sound.playCrateBreak(); } } k.back = Math.max(0, k.back - dt); } }

  moveFoes(dt) {
    for (const e of this.foes) {
      const d = FOES[e.kind]; e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atk = Math.max(0, e.atk - dt);
      if (e.drop) { e.y = Math.min(ROOF, e.y + 460 * dt); if (e.y === ROOF) { e.drop = false; sound.playLand(); this.env.fx.burstDust(e.x, ROOF, 9, "#cfc2b0"); } continue; }
      let r = null, bd = 1e9; for (const q of this.up()) { const n = Math.hypot(q.p.footX - e.x, q.p.footY - e.y); if (n < bd) { bd = n; r = q; } }
      if (!r || Math.abs(r.p.footY - e.y) > 620) continue; // asleep until you are near
      const dx = r.p.footX - e.x, dy = r.p.footY - e.y;
      if (d.fly && e.job === "perch") { e.x = e.hx + Math.sin(e.t * 0.8) * 16; e.y = e.hy + Math.sin(e.t * 1.9) * 12; e.dir = Math.sign(dx) || 1; } // hovers right in the path of a good swing
      else if (d.fly) { e.hx += clamp(r.p.footX + (e.hx < r.p.footX ? -260 : 260) - e.hx, -40 * dt, 40 * dt); e.hx = clamp(e.hx, 120, 1160); if (e.kind === "wasp") e.hy += clamp(r.p.footY - 40 - e.hy, -70 * dt, 70 * dt); e.x += clamp(e.hx + Math.sin(e.t * 1.1) * 50 - e.x, -230 * dt, 230 * dt); e.y = e.hy + Math.sin(e.t * 2.1) * 24; e.dir = Math.sign(dx) || 1; }
      else { const see = Math.abs(dy) < 110 && Math.abs(dx) < 420; if (see && e.job !== "barrels") e.dir = Math.sign(dx) || 1; e.walk = !see || e.job === "barrels" && e.atk <= 0; if (e.walk) { e.x += e.dir * 62 * dt; if (e.x < e.a) { e.x = e.a; e.dir = 1; } if (e.x > e.b) { e.x = e.b; e.dir = -1; } } }
      e.fire -= dt;
      if (e.fire <= 0) {
        if (e.job === "barrels") { if (Math.abs(dy) < 560) { e.fire = 2.7; e.atk = 0.45; e.dir = -1; this.barrels.push({ x: e.x - 34, y: e.y, vx: -165, vy: 0, a: 0, ground: true }); sound.playPunchSwing(); } }
        else if (d.gun && bd < 560 && (d.fly || Math.abs(dy) < 130)) { e.fire = d.gun + rnd(this.t) * 0.8; e.atk = 0.3; const a = Math.atan2(dy - 55 + 60, dx); this.shots.push({ x: e.x + e.dir * 34, y: e.y - 60, vx: Math.cos(a) * 310, vy: Math.sin(a) * 310, good: false, life: 3, color: "#ffb347" }); sound.playLaser(); }
        else e.fire = 0.3;
      }
      for (const q of this.up()) {
        const box = q.p.punchHitbox, near = Math.abs(q.p.footX - e.x) < 34 && Math.abs(q.p.footY - 50 - (e.y - 55)) < 74;
        if (box && !q.p.punchHitIds.has(e) && box.x < e.x + 30 && box.x + box.w > e.x - 30 && box.y < e.y && box.y + box.h > e.y - 100) { q.p.punchHitIds.add(e); this.hit(e, 3, q); this.env.state.hitstop = 0.03; }
        else if (near && e.hp > 0 && q.hook && Math.hypot(q.hook.vx, q.hook.vy) > 130) { // swing kick
          const dir = Math.sign(q.hook.vx) || 1; this.flying.push({ kind: e.kind, x: e.x, y: e.y, vx: dir * 620, vy: -430, a: 0, dir: e.dir, t: 0 }); this.env.fx.addPopup(e.x, e.y - 110, "SWING KICK!", "#ffe066", 20); this.env.state.hitstop = 0.05; this.hit(e, 99, q); }
        else if (near && e.hp > 0) this.hurt(q, Math.sign(q.p.footX - e.x) || 1);
      }
    }
    this.foes = this.foes.filter((e) => e.hp > 0);
  }

  moveBarrels(dt) {
    const { fx } = this.env, fl = this.floorsAt().filter((f) => f[3] !== "top");
    for (const b of this.barrels) {
      const oy = b.y; b.vy = Math.min(800, b.vy + 1500 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / 17;
      for (const f of fl) if (b.x > f[0] && b.x < f[1] && oy <= f[2] + 2 && b.y >= f[2]) { if (b.vy > 260) { sound.playLand(); fx.burstDust(b.x, f[2], 5, "#cfc2b0"); if (rnd(b.x) > 0.5 && f[2] === 0) b.vx *= -1; } b.y = f[2]; b.vy = 0; }
      if (b.x < 40 || b.x > 1240) b.dead = true;
      for (const r of this.up()) if (Math.abs(r.p.footX - b.x) < 34 && r.p.footY > b.y - 34 && r.p.footY - r.p.h * 0.8 < b.y) { this.hurt(r, Math.sign(b.vx)); b.dead = true; }
      if (b.dead) { fx.burstDebris(b.x, b.y - 18, 12, ["#c23a22", "#ffae36", "#8a8278"]); sound.playCrateBreak(); }
    }
    this.barrels = this.barrels.filter((b) => !b.dead);
  }

  moveShots(dt) {
    const { fx } = this.env;
    for (const s of this.shots) {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < 30 || s.x > 1250) s.life = 0;
      if (s.good) {
        for (const e of this.foes) if (e.hp > 0 && Math.abs(e.x - s.x) < 34 && Math.abs(e.y - 55 - s.y) < 58) { this.hit(e, s.dmg, s.r); s.life = 0; break; }
        for (const b of this.barrels) if (s.life > 0 && Math.abs(b.x - s.x) < 26 && Math.abs(b.y - 20 - s.y) < 30) { b.dead = true; s.life = 0; sound.playExplosion(false); fx.addShockwave(b.x, b.y - 20, 70, "#ff7a2e"); fx.burstDebris(b.x, b.y - 20, 14); if (s.r) s.r.p.addSuper(4); }
      } else for (const r of this.up()) if (Math.abs(r.p.footX - s.x) < 24 && s.y > r.p.footY - r.p.h * (r.p.crouching ? 0.55 : 0.95) && s.y < r.p.footY) { this.hurt(r, Math.sign(s.vx)); s.life = 0; }
    }
    this.shots = this.shots.filter((s) => s.life > 0); this.barrels = this.barrels.filter((b) => !b.dead);
  }

  pick() {
    const { fx, hooks } = this.env;
    for (const g of this.loot) for (const r of this.up()) {
      if (g.got || Math.abs(r.p.footX - g.x) > 46 || Math.abs(r.p.footY - r.p.h * 0.45 - (g.y - 34)) > 62) continue;
      g.got = true; const p = r.p;
      if (g.kind === "vial") hooks.vial(g.x, g.y - 30); else if (g.kind === "cd") hooks.cd(g.x, g.y - 30);
      else { sound.playPowerup(); if (g.kind === "medkit") { p.hp = Math.min(p.maxHp, p.hp + 2); fx.addPopup(g.x, g.y - 50, "+2 HEALTH", "#67e878", 18); } else { p.rapidTimer = 14; fx.addPopup(g.x, g.y - 50, "TRIPLE BLASTER!", "#7df9ff", 18); } hooks.hp(); }
    }
    this.loot = this.loot.filter((g) => !g.got);
  }

  // Everybody on the bikes. arrive() is also what developer mode calls to finish the level.
  arrive() {
    if (this.done) return; this.done = true; this.outro = 0; this.shots = []; this.loot = []; this.foes = []; this.barrels = [];
    for (const r of this.riders) { r.hook = r.lad = null; r.p.onLadder = false; r.p.hp = Math.max(1, r.p.hp); r.down = 0; }
    this.floor = TOP; this.roof = { wave: 99, wait: 0, pick: 99 }; this.env.hooks.progress(1); this.env.hooks.topped();
  }
  fly(dt) {
    const was = this.outro; this.outro += dt; this.pin.update(dt);
    if (was < 0.35 && this.outro >= 0.35) { this.pin.finale(170, ROOF - 250, 3.1); this.env.hooks.kaboom(); }
    // The whole tower goes down behind them: charges run up the building, then it drops into its own dust.
    for (const [at, y] of [[0.55, ROOF + 600], [0.95, ROOF + 350], [1.3, ROOF + 40]]) if (was < at && this.outro >= at) { sound.playExplosion(true); this.env.fx.shake(18, 0.6); this.env.hooks.rumble(0.8, 0.9, 260); for (let k = 0; k < 6; k++) { this.env.fx.addShockwave(80 + k * 220, y + rnd(k + at) * 120, 150, "#ff9f2e"); this.env.fx.burstDebris(80 + k * 220, y + rnd(k) * 90, 14, ["#8a8278", "#a9502a", "#ffae36", "#3a322b"]); } }
    if (this.outro > 1.1 && this.outro < 3) for (let k = 0; k < 2; k++) this.puffs.push({ x: Math.random() * W, y: ROOF + 180 + Math.random() * 120, vx: (Math.random() - 0.5) * 220, vy: -220 - Math.random() * 260, r: 70 + Math.random() * 110, t: 0, life: 1.8 + Math.random() });
    this.cam += (ROOF - 530 - this.cam) * Math.min(1, dt * 3); this.dust(dt); if (this.outro > 4 && !this.won) { this.won = true; this.env.hooks.climbed(); }
  }
  devNextSection() { if (this.floor >= TOP) { this.arrive(); return; } this.reach(this.floor + 1); this.riders.forEach((r, i) => this.spawn(r, i)); this.cam = this.aimCam(); }

  // ---------------------------------------------------------------- drawing
  // Rooms, floors, scaffolding and ladders never move, so each screenful is painted once and kept.
  tile(i, scale) {
    const key = `${i}|${scale}`; if (this.tiles[key]) return this.tiles[key];
    if (["r0", "r1", "r2", "r3", "brick", "conc", "rub1", "rub2"].some((k) => !ok(A[k]))) return null;
    for (const k in this.tiles) if (!k.endsWith(`|${scale}`) || Math.abs(parseInt(k) - i) > 2) delete this.tiles[k]; // only the floors near you, to be kind to phones
    const c = document.createElement("canvas"), y0 = 90 - (i + 1) * 720; c.width = W * scale; c.height = 720 * scale; const g = c.getContext("2d"); g.scale(scale, scale); g.translate(0, -y0); this.still(g, y0, y0 + 720); return (this.tiles[key] = c);
  }
  still(c, vy, vb) {
    const vis = (a, b) => b > vy - 60 && a < vb + 60;
    [["r0", 0], ["r1", -720], ["r2", -1440], ["r3", -2160], ...INSIDE].forEach(([k, y]) => { if (!vis(y - 720, y + 80)) return; c.save(); c.beginPath(); c.rect(0, y - 720, W, 720 + (y ? 0 : 100)); c.clip(); c.drawImage(A[k], 0, y - 640, W, 720); const g = c.createLinearGradient(0, y - 720, 0, y); g.addColorStop(0, "#14100d"); g.addColorStop(0.12, "rgba(20,16,13,.75)"); g.addColorStop(0.3, "rgba(20,16,13,.3)"); g.addColorStop(1, "rgba(20,16,13,.32)"); c.fillStyle = "#14100d"; c.fillRect(0, y - 720, W, 82); c.fillStyle = g; c.fillRect(0, y - 720, W, 720); c.restore(); });
    for (let i = 4; i < TOP; i++) { const y = SLABS[i][0]; if (!vis(y - 720, y) || INSIDE.some((q) => q[1] === y)) continue; // open steel, nothing but sky behind it
      const f = i % 2; for (const x of [60, 440, 860, 1220]) { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); ibeam(c, 0, 720, -14, 28); c.restore(); } ibeam(c, 0, W, y - 365, 20); tube(c, f ? 440 : 60, y - 10, f ? 60 : 440, y - 360, 9, 1); tube(c, 860, y - 360, 1220, y - 10, 9, 1); }
    for (const [, y] of INSIDE) if (vis(y - 720, y)) for (const [img, x] of [[A.brick, -168], [A.conc, 1158]]) { c.drawImage(img, 0, 0, 300, 640, x, y - 720, 300, 640); c.drawImage(img, 0, 0, 300, 80, x, y - 80, 300, 80); }
    for (let y = -2880; y < 0; y += 640) if (vis(y, y + 642)) { const h = Math.min(642, 90 - y); c.drawImage(A.brick, 0, 0, 300, h, -168, y, 300, h); c.drawImage(A.conc, 0, 0, 300, h, 1158, y, 300, h); }
    for (const [x, a, b] of [[245, 0, -560], [630, 0, -560], [905, 0, -640], [755, -720, -1060], [1155, -720, -1060], [320, -720, -1330], [590, -720, -1330], [480, -1440, -1790], [630, -1440, -1790], [1030, -1440, -2060], [1180, -1440, -2060], [1050, -2160, -2500], [1195, -2160, -2500], [92, -2160, -2780], [250, -2160, -2780]]) if (vis(b, a)) tube(c, x, a, x, b, 11, 1);
    for (const [a, b, d, e] of [[245, 0, 630, -240], [630, -240, 905, -470], [755, -720, 1155, -960], [320, -1000, 590, -1240], [320, -720, 590, -1000], [480, -1440, 630, -1700], [1030, -1700, 1180, -1440], [1050, -2160, 1195, -2400], [92, -2160, 250, -2430]]) if (vis(Math.min(b, e), Math.max(b, e))) tube(c, a, b, d, e, 7, 1);
    SLABS.forEach(([y, h]) => vis(y - 10, y + 90) && slab(c, y, h));
    if (vis(-190, 60)) { c.drawImage(A.rub2, 960, -170, 330, 190); c.drawImage(A.rub1, -140, -120, 300, 172); }
    if (vis(-860, -700)) c.drawImage(A.rub1, 40, -848, 240, 146);
    if (vis(-2320, -2130)) c.drawImage(A.rub1, 420, -2290, 330, 165);
    LADDERS.forEach(([x, a, b]) => vis(b - 50, a) && ladder(c, x, a, b));
    DECKS.forEach(([a, b, y], i) => { if (vis(y, y + 40)) { deck(c, a, b, y, i + 3); clampJoint(c, a + 10, y + 16); clampJoint(c, b - 10, y + 16); } });
    BEAMS.forEach(([a, b, y]) => vis(y, y + 30) && ibeam(c, a, b, y));
    for (const x of [790, 885]) if (vis(-1700, -1660)) { c.strokeStyle = "#8a4427"; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const s = x < 800 ? 1 : -1; c.beginPath(); c.moveTo(x - s * 3, -1697 + i * 8); c.lineTo(x + s * (6 + i * 4), -1692 + i * 9); c.stroke(); } } // snapped ends
    for (const { kind, x, to, w, lo } of GIRDERS) if (kind === "roll" && vis(lo, lo + 60)) { tube(c, x - 14, lo + 42, to + w + 14, lo + 42, 9); for (const e of [x - 10, to + w + 10]) { c.fillStyle = "#c23a22"; c.fillRect(e - 6, lo + 22, 12, 26); } } // the rails
    for (const [x, y, rows] of SIGNS) if (vis(y - 10, y + 100)) this.sign(c, x, y, rows);
  }
  sign(c, x, y, rows) {
    c.save(); c.translate(x, y); c.rotate((rnd(x) - 0.5) * 0.07); c.font = "900 15px Inter, sans-serif"; const w = Math.max(...rows.map((r) => c.measureText(r).width)) + 28, h = rows.length * 20 + 16;
    c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(-w / 2 + 4, 5, w, h); c.fillStyle = "#d9a441"; c.fillRect(-w / 2, 0, w, h); c.strokeStyle = "#2a1c0c"; c.lineWidth = 3; c.strokeRect(-w / 2 + 4, 4, w - 8, h - 8); c.fillStyle = "#2a1c0c"; c.textAlign = "center"; rows.forEach((r, i) => c.fillText(r, 0, 23 + i * 20)); c.restore();
  }

  render(ctx, time, drawFX) {
    const cs = ctx.canvas.width / W, { fx, assets, state } = this.env, t = this.t; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.save();
    if (fx.shakeTime > 0) { const m = fx.shakeIntensity * (fx.shakeTime / 0.3); ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
    const vy = Math.round(this.cam * cs) / cs, vis = (a, b) => b > vy - 60 && a < vy + H + 60;
    ctx.fillStyle = "#14100d"; ctx.fillRect(-20, -20, W + 40, H + 40);
    // open sky behind the top floors; far things slide less than near ones
    if (vy < -2300) { const p = (f) => (vy > -3400 ? vy + 3400 : (vy + 3400) * 0.3) * f; if (ok(A.sky)) ctx.drawImage(A.sky, 0, 0, 1024, 576, -20, -60, W + 40, 900); if (ok(A.far)) ctx.drawImage(A.far, 300, 0, 1024, 576, -20, 90 - p(0.1), W + 40, 720); if (ok(A.mid)) ctx.drawImage(A.mid, 300, 0, 1024, 576, -20, 190 - p(0.24), W + 40, 760); if (ok(A.roofs)) ctx.drawImage(A.roofs, 100, 0, 1024, 576, -20, 330 - p(0.42), W + 40, 760);
if (ok(A.cloud)) { ctx.globalAlpha = 0.7 * clamp((-vy - 3000) / 900, 0, 1); for (let i = 0; i < 6; i++) ctx.drawImage(A.cloud, ((i * 390 + t * 14) % 1900) - 420, ((i * 193 - vy * 0.3) % 1100) - 200, 420, 168); ctx.globalAlpha = 1; } }
    ctx.translate(0, -vy);
    const sink = this.done ? Math.max(0, this.outro - 1.35) ** 2 * 330 : 0, tip = sink ? Math.sin(t * 37) * Math.min(7, sink * 0.05) : 0;
    ctx.save(); ctx.translate(tip, sink); ctx.rotate(0);
    for (let i = 0; i <= TOP; i++) { const y0 = 90 - (i + 1) * 720; if (y0 + 720 > vy - 20 && y0 < vy + H + 20) { const c = this.tile(i, cs > 1.2 ? 1.5 : 1); if (c) ctx.drawImage(c, 0, y0, W, 720); } }
    ctx.restore();

    // planks that give way
    for (const k of this.planks) { const q = k.fall, y = k.y + (q > 0 ? q * q * 900 : 0), sh = k.hit > 0 ? Math.sin(t * 60) * 2.5 : 0; if (q > 1.2 || !vis(y, y)) continue; ctx.save(); ctx.globalAlpha = 1 - k.back * 2; ctx.translate(k.x + 22 + sh, y); ctx.rotate(q * 2 * (k.x % 2 ? 1 : -1)); ctx.fillStyle = "#8f6236"; ctx.fillRect(-21, 0, 42, 13); ctx.fillStyle = "#dca767"; ctx.fillRect(-21, 0, 42, 4); ctx.fillStyle = "#c23a22"; ctx.fillRect(-15, 5, 10, 5); ctx.fillRect(5, 5, 10, 5); ctx.restore(); }
    // wind
    if (vis(WIND.y0, WIND.y1)) { const w = this.wind(), k = w.on ? w.k : w.warn ? 0.35 : 0; if (k > 0) { ctx.strokeStyle = "rgba(238,243,248,.75)"; ctx.lineWidth = 2.4; for (let i = 0; i < 22; i++) { const q = (t * (w.on ? 1.9 : 0.8) + i / 22) % 1, x = 1130 - q * 580, y = WIND.y0 + 30 + rnd(i) * 330; ctx.globalAlpha = Math.sin(q * Math.PI) * k; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 50, y - 9, x - 105, y + 3); ctx.stroke(); } ctx.globalAlpha = 1; } }
    ctx.save(); ctx.translate(tip, sink); this.drawHooks(ctx, vis); this.drawGirders(ctx, vis); ctx.restore();
    for (const g of this.loot) if (vis(g.y - 80, g.y)) this.drawLoot(ctx, g, t);
    for (const b of this.barrels) if (ok(A.barrel)) { ctx.save(); ctx.translate(b.x, b.y - 19); ctx.rotate(b.a); ctx.drawImage(A.barrel, -14, -21, 28, 42); ctx.restore(); }
    if (this.roof && this.roof.pick >= 0 && !this.won) this.drawBikes(ctx, t);
    for (const e of this.foes) if (vis(e.y - 130, e.y)) this.drawFoe(ctx, e, assets);
    for (const q of this.flying) { if (q.x0 != null) drawConfetti(ctx, q.x0, q.y0 - 70, q.t, q.x0 % 50, 1e9, 18); ctx.save(); ctx.translate(q.x, q.y - 55); ctx.rotate(q.a); ctx.translate(0, 55); assets.drawSpriteFrame(ctx, FOES[q.kind].sheet, "run2", 0, 0, { facing: q.dir, scale: 0.5, bare: true }); ctx.restore(); }
    if (!this.done) this.riders.forEach((r) => { if (r.down <= 0) this.drawHero(ctx, r, time); });
    this.pin.draw(ctx, t);
    this.drawShots(ctx);
    for (const q of this.puffs) { const k = q.t / q.life; ctx.fillStyle = `rgba(150,132,112,${0.34 * Math.min(1, q.t * 4) * (1 - k)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.6 + k * 1.3), 0, 7); ctx.fill(); }
    drawFX(ctx, fx);
    ctx.restore();
  }

  drawShots(ctx) {
    for (const s of this.shots) { if (s.magic && drawMagic(ctx, s.magic, s.x, s.y, Math.atan2(s.vy, s.vx), { age: 0.95 - s.life, time: this.t, seed: s.seed })) continue; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = s.color; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.ellipse(0, 0, s.good ? 26 : 13, s.good ? 7 : 11, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(0, 0, s.good ? 19 : 8, s.good ? 3.6 : 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(0, 0, s.good ? 13 : 4.5, s.good ? 2 : 4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }

  // Yellow and bright = coming your way, grab it. Dull = swinging away, it will slip.
  drawHooks(c, vis) {
    const me = this.riders[0];
    for (const h of this.hooks) {
      if (!vis(h.y, h.y + h.L + 60)) continue;
      ibeam(c, h.x - 34, h.x + 34, h.y + 22, 18); chain(c, h.x, h.y + 34, h.tx, h.ty - 26);
      const mine = this.held(h), live = me && !mine && me.p.footY < h.y + 690 && me.p.footY > h.y - 20 && this.coming(h, me);
      if (live) { const g = c.createRadialGradient(h.tx, h.ty, 4, h.tx, h.ty, 62); g.addColorStop(0, "rgba(255,225,90,.75)"); g.addColorStop(1, "rgba(255,200,40,0)"); c.fillStyle = g; c.fillRect(h.tx - 62, h.ty - 62, 124, 124); }
      c.globalAlpha = 1; hook(c, h.tx, h.ty, h.a); if (!live && !mine) { c.save(); c.globalAlpha = 0.42; c.fillStyle = "#1a1512"; c.beginPath(); c.arc(h.tx, h.ty - 4, 27, 0, 7); c.fill(); c.restore(); }
    }
  }
  drawGirders(c, vis) {
    for (const g of this.girders) {
      const { d, x, y } = g, w = d.w, mid = x + w / 2; if (!vis(d.hi || d.lo, d.lo)) continue;
      if (d.kind === "roll") { for (const e of [x + 30, x + w - 30]) { c.fillStyle = "#2b2622"; c.beginPath(); c.arc(e, y + 30, 11, 0, 7); c.fill(); c.strokeStyle = "#a99b8c"; c.lineWidth = 3; c.beginPath(); c.moveTo(e - Math.cos(x / 11) * 8, y + 30 - Math.sin(x / 11) * 8); c.lineTo(e + Math.cos(x / 11) * 8, y + 30 + Math.sin(x / 11) * 8); c.stroke(); } }
      else { const roof = Math.max(...SLABS.map((q) => q[0]).filter((q) => q < d.lo - 90)) + 46, top = Math.max(roof + 26, y - 190); // hangs from the floor above
        c.strokeStyle = "#2b2622"; c.lineWidth = 4; for (const e of [x + 18, x + w - 18]) { c.beginPath(); c.moveTo(e, y); c.lineTo(mid, top); c.stroke(); } c.beginPath(); c.moveTo(mid, top); c.lineTo(mid, roof); c.stroke(); hook(c, mid, top - 2, 0); }
      ibeam(c, x, x + w, y); c.fillStyle = "#e2a52a"; c.fillRect(x, y, 9, 24); c.fillRect(x + w - 9, y, 9, 24);
    }
    const cy = ROOF - 460; if (!vis(cy, cy + 60)) return; // the crane over the roof
    c.strokeStyle = "#d99b22"; c.lineWidth = 9; c.beginPath(); c.moveTo(-20, cy); c.lineTo(W + 20, cy); c.moveTo(-20, cy + 56); c.lineTo(W + 20, cy + 56); c.stroke(); c.lineWidth = 5; c.beginPath(); for (let i = -20; i < W; i += 56) { c.moveTo(i, cy + 56); c.lineTo(i + 28, cy); c.lineTo(i + 56, cy + 56); } c.stroke();
  }
  drawLoot(c, g, t) { const { assets } = this.env, it = assets.items || {}, img = g.kind === "cd" ? it.cd_the_distance || this.cdPic() : it[{ vial: "water_vial", medkit: "medkit_pack", rapid: "battery_pack" }[g.kind]], s = g.kind === "cd" ? 58 : g.kind === "vial" ? 32 : 42, y = g.y - 34 + Math.sin(t * 3 + g.x) * 4; c.strokeStyle = g.kind === "vial" ? "rgba(92,238,255,.6)" : "#ffd166"; c.lineWidth = g.kind === "vial" ? 1.8 : 3; c.beginPath(); c.arc(g.x, y, s * 0.68, 0, 7); c.stroke(); if (ok(img)) c.drawImage(img, g.x - s / 2, y - s / 2, s, s); }
  cdPic() { if (!A.cd) { A.cd = new Image(); A.cd.src = "assets/items/cd_the_distance.png?v=576"; } return A.cd; }
  drawBikes(c, t) {
    const q = this.roof.pick, mine = this.riders.map((r) => r.p.characterId), o = this.done ? this.outro : 0, k = Math.max(0, o - 0.8), go = k * k * 620, lift = clamp(o / 0.9, 0, 1), ease = (v) => 1 - (1 - v) ** 3;
    const put = (n, x, y, i, burn, tilt) => { const img = A["ride_" + n]; if (!ok(img)) return; const fr = n === "empty" ? 0 : Math.floor(t * 11 + i) % 6; c.save(); c.translate(x, y); c.rotate(tilt);
      if (burn > 0 && ok(A.fire)) { c.save(); c.translate(-96, 50); c.scale(-1, 1); c.globalAlpha = Math.min(1, burn); const f = Math.floor(t * 16) % 8, fw = A.fire.naturalWidth / 8, fh = A.fire.naturalHeight; c.drawImage(A.fire, f * fw, 0, fw, fh, 0, -30, 50 + burn * 60, 60); c.restore(); }
      c.drawImage(img, fr * 560, 0, 560, 372, -125, -83, 250, 166); c.restore(); };
    // in from the left, nose down, then flat onto the roof; out again when everybody is on
    const ride = (n, slot, start, i) => { const v = clamp((q - start) / 2, 0, 1); if (v <= 0) return; const e = ease(v), up = lift * lift * (3 - 2 * lift) * (90 + i * 34);
      put(n, lerp(-300, slot, e) + go * (1 + i * 0.1), PARK.y - (1 - e) * 330 - up - k * 60 + (this.done ? Math.sin(t * 6 + i) * 4 * lift : 0), i, v < 1 ? 1 - v * 0.7 : lift, v < 1 ? (1 - v) * 0.3 : -lift * 0.1); };
    this.crew().forEach((n, i) => ride(n, PARK.crew[i], PICKUP.squad + i * 0.25 + 0.2, i));
    mine.forEach((n, i) => ride(this.done ? n : "empty", PARK.mine[i], PICKUP.mine, 3 + i));
    const me = this.up()[0];
    if (!this.done && me && q > PICKUP.remote && q < PICKUP.ready) for (let i = 0; i < 3; i++) { const v = (t * 1.6 + i / 3) % 1; c.strokeStyle = `rgba(126,239,255,${0.7 * (1 - v)})`; c.lineWidth = 4; c.beginPath(); c.arc(me.p.footX, me.p.footY - 90, 20 + v * 70, -2.4, -0.7); c.stroke(); } // the remote
    if (!this.done && q > PICKUP.ready) mine.forEach((n, i) => { const x = PARK.mine[i], y = ROOF - 190 + Math.sin(t * 5) * 9; c.fillStyle = "#ffd166"; c.strokeStyle = "#2a1c0c"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x, y + 30); c.closePath(); c.stroke(); c.fill(); });
  }
  drawFoe(c, e, assets) {
    const d = FOES[e.kind]; c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
    if (e.drop || d.fly && e.kind !== "wasp") { if (ok(A.jet)) c.drawImage(A.jet, -46, -92, 40, 58); c.fillStyle = "rgba(255,160,50,.9)"; c.beginPath(); c.moveTo(-34, -36); c.lineTo(-18, -36); c.lineTo(-26 + Math.sin(e.t * 40) * 3, 4 + Math.sin(e.t * 33) * 8); c.fill(); }
    const f = e.atk > 0 ? "atk1" : d.fly ? `run${Math.floor(e.t * 3) % 2 ? 2 : 3}` : e.walk ? `run${Math.floor(e.t * 8) % 4}` : "run0"; assets.drawSpriteFrame(c, d.sheet, f, 0, 0, { facing: 1, scale: 0.5, tintAlpha: e.flash > 0 ? 0.8 : 0 }); c.restore();
  }
  drawHero(c, r, time) {
    const p = r.p, g = HANG[p.characterId], img = A["hang_" + p.characterId];
    if (!r.hook || !g || !ok(img)) { this.env.drawPlayer(c, this.env.assets, p, time); return; }
    if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) c.globalAlpha = 0.5;
    const tilt = Math.atan2(g.body[0] - g.hand[0], g.body[1] - g.hand[1]) * 0.8, flip = g.hand[0] < g.body[0] ? -p.facing : p.facing; // the free side of the body leads
    c.save(); c.translate(p.footX, p.footY - HAND + 12); c.rotate(-r.hook.a * 0.8 - clamp(r.hook.av * 0.09, -0.16, 0.16) + (r.sway || 0)); c.scale(flip * g.s, g.s); c.rotate(tilt); c.drawImage(img, -g.hand[0], -g.hand[1]); c.restore(); c.globalAlpha = 1;
  }
}
const SWING = 2.45;        // how fast the hooks swing, in radians a second (one full swing is about 2.6 seconds)
const CHAIN = 135;         // how far above the hook he can catch the chain
const REACH = 60;          // how close a hand has to be to catch a hook
const TURN_GRACE = 0.13;   // seconds after a hook turns away that a grab still counts
const HAND = 100;          // how high above his feet a hero can reach

// ---------------------------------------------------------------- painted pieces
export function tube(c, x0, y0, x1, y1, w, dark = 0) {
  const n = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, dark ? "#4b4038" : "#6d5c4e"); g.addColorStop(0.35, dark ? "#7b6a5b" : "#c2a78c"); g.addColorStop(1, dark ? "#2a221d" : "#43352a"); c.fillStyle = g; c.fillRect(0, -w / 2, n, w); c.restore();
}
const clampJoint = (c, x, y) => { c.fillStyle = "#2f2924"; c.fillRect(x - 9, y - 8, 18, 16); c.fillStyle = "#a98f73"; c.fillRect(x - 6, y - 5, 12, 4); };
function deck(c, x0, x1, y, seed) {
  c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x0, y + 15, x1 - x0, 14);
  for (let x = x0, i = 0; x < x1; i++) {
    const w = Math.min(x1 - x, 130 + rnd(seed + i) * 90), s = 96 + rnd(seed * 3 + i) * 46, dy = rnd(seed + i * 7) * 3;
    const g = c.createLinearGradient(0, y, 0, y + 15); g.addColorStop(0, `rgb(${s + 58},${s + 24},${s - 14})`); g.addColorStop(0.3, `rgb(${s + 20},${s - 8},${s - 40})`); g.addColorStop(1, `rgb(${s - 44},${s - 60},${s - 72})`);
    c.fillStyle = g; c.fillRect(x, y + dy, w - 2, 14); c.fillStyle = "rgba(30,16,8,.35)"; for (let j = 0; j < 3; j++) c.fillRect(x + 6 + rnd(i + j * 9 + seed) * w * 0.4, y + dy + 4 + j * 3, w * 0.45, 1.2); c.fillStyle = "#2a2420"; c.fillRect(x + 6, y + dy + 5, 4, 4); c.fillRect(x + w - 13, y + dy + 5, 4, 4); x += w;
  }
}
export function ladder(c, x, yb, yt) {
  c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(x - 17, yt - 34, 44, yb - yt + 34);
  for (let y = yb - 14; y > yt - 28; y -= 23) tube(c, x - 21, y, x + 21, y, 6);
  tube(c, x - 21, yb, x - 21, yt - 46, 8); tube(c, x + 21, yb, x + 21, yt - 46, 8);
}
function ibeam(c, x0, x1, y, h = 24) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#d47a45"); g.addColorStop(0.18, "#a9502a"); g.addColorStop(0.24, "#5a2616"); g.addColorStop(0.75, "#7f3b20"); g.addColorStop(0.8, "#b5592f"); g.addColorStop(1, "#4a1f12"); c.fillStyle = g; c.fillRect(x0, y, x1 - x0, h);
  c.fillStyle = "rgba(30,12,6,.6)"; for (let x = x0 + 18; x < x1; x += 46) { c.beginPath(); c.arc(x, y + h / 2, 3, 0, 7); c.fill(); } c.fillStyle = "rgba(255,190,120,.25)"; for (let i = 0; i < 8; i++) c.fillRect(x0 + rnd(i + x0) * (x1 - x0 - 30), y + 6 + rnd(i * 3) * 10, 14 + rnd(i) * 26, 2);
}
function chain(c, x0, y0, x1, y1) {
  const n = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate(x0, y0); c.rotate(a);
  for (let i = 0; i < n; i += 13) { c.strokeStyle = i % 26 ? "#8c8176" : "#c9bdae"; c.lineWidth = 3.4; c.beginPath(); c.ellipse(i + 6, 0, 8.5, i % 26 ? 1.6 : 4.6, 0, 0, TAU); c.stroke(); } c.restore();
}
function hook(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(-a); c.fillStyle = "#e2a52a"; c.fillRect(-13, -30, 26, 24); c.fillStyle = "#1e1a14"; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-13 + i * 10, -6); c.lineTo(-7 + i * 10, -6); c.lineTo(1 + i * 10 - 4, -30); c.lineTo(-9 + i * 10, -30); c.fill(); }
  c.strokeStyle = "#39332d"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 4); c.arc(-1, 16, 13, -1.4, 2.7); c.stroke(); c.strokeStyle = "#a99b8c"; c.lineWidth = 4; c.stroke(); c.restore(); }
function slab(c, y, holes) {
  const segs = []; let x = 0; for (const [a, b] of holes) { segs.push([x, a]); x = b; } segs.push([x, W]);
  for (const [a, b] of segs) {
    if (y > -2800) { c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(a, y + 40, b - a, 34); }
    c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); for (let i = 0; i <= 4; i++) c.lineTo(b - (b < W ? rnd(i + b) * 16 : 0), y + i * 11); for (let px = b; px > a; px -= 38) c.lineTo(px, y + 42 + rnd(px + y) * 12); for (let i = 4; i >= 0; i--) c.lineTo(a + (a > 0 ? rnd(i + a) * 16 : 0), y + i * 11); c.closePath();
    const g = c.createLinearGradient(0, y, 0, y + 50); g.addColorStop(0, "#a59c8f"); g.addColorStop(0.16, "#7d756a"); g.addColorStop(1, "#37322d"); c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(20,16,12,.5)"; c.lineWidth = 1.5; for (let px = a + 60; px < b - 20; px += 110) { if (rnd(px + y) < 0.45) continue; const q = (rnd(px) - 0.5) * 26; c.beginPath(); c.moveTo(px, y + 3); c.lineTo(px + q, y + 14); c.lineTo(px + q * 0.3, y + 22); c.lineTo(px + q * 1.4, y + 38); c.moveTo(px + q, y + 14); c.lineTo(px + q * 2, y + 19); c.stroke(); }
    c.strokeStyle = "#8a5a3c"; c.lineWidth = 3; for (const e of [a > 0 ? a : null, b < W ? b : null]) if (e !== null) for (let i = 0; i < 3; i++) { const s = e === a ? -1 : 1; c.beginPath(); c.moveTo(e, y + 12 + i * 11); c.quadraticCurveTo(e + s * 12, y + 12 + i * 11, e + s * (20 + i * 5), y + 24 + i * 13); c.stroke(); }
  }
}
