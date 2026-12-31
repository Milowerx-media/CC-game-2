// SHADOWED SYLVAN: home. A gigantic mutated, burned-out tree in the wasteland with the Feathered Freedom Fighters' fort on top. No villains here, ever.
// You get here from the map on the phone. Walk the wasteland and pick up junk, ride the elevator up, visit everybody's room, and build things.
// It plugs into the game like the other rides (state.sky), and the street you left stays loaded underneath.
//
// PLACES = where you can be. THINGS = what you can build and what it costs. LINES = what the team says. Built things and junk are kept for good (KEY).
import { sound } from "./audio.js?v=580";
import { drawDust } from "./depth.js?v=580";

const W = 1280, H = 720, GROUND = 636, KEY = "cc_sylvan_v1", TEAM = ["cockatoo", "petra", "socrates", "betto"];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, pick = (a) => a[Math.floor(Math.random() * a.length)], ok = (i) => i && i.complete && i.naturalWidth > 0;
const NAMES = { cockatoo: "CAPT. COCKATOO", petra: "AGENT PETRA", socrates: "SGT. SOCRATES", betto: "BETTO" };
const COLORS = { cockatoo: "#8fe388", petra: "#ff8fb8", socrates: "#ffb066", betto: "#7ec8ff" };

// y0 to y1 is the floor you walk on; s0 and s1 are how big you are at the back and at the front.
const PLACES = {
  waste: { name: "THE WASTELAND", art: ["waste1", "waste2", "tree"], w: 3640, y0: 602, y1: 694, s0: 0.98, s1: 1.14 },
  hall: { name: "THE GREAT HALL", art: ["hall"], w: W, y0: 566, y1: 684, s0: 1.36, s1: 1.62 },
  den: { name: "THE DEN", art: ["den"], w: W, y0: 588, y1: 696, s0: 1.45, s1: 1.68, slots: [[330, 588], [545, 584], [745, 584], [935, 584], [1090, 594]] },
  cockatoo: { name: "CAPTAIN COCKATOO'S ROOM", art: ["room_cockatoo"], w: W, y0: 606, y1: 700, s0: 1.5, s1: 1.7, slots: [[690, 604]] },
  petra: { name: "PETRA'S ROOM", art: ["room_petra"], w: W, y0: 580, y1: 684, s0: 1.45, s1: 1.68, slots: [[620, 572]] },
  socrates: { name: "SOCRATES'S ROOM", art: ["room_socrates"], w: W, y0: 588, y1: 664, s0: 1.45, s1: 1.62, slots: [[420, 596]] },
  betto: { name: "BETTO'S ROOM", art: ["room_betto"], w: W, y0: 592, y1: 700, s0: 1.45, s1: 1.7, slots: [[640, 574]] }
};
const SEAM = 100; // the three wasteland paintings melt into each other over this many pixels
const TREE_X = 2 * (W - SEAM), LIFT = [TREE_X + 768, 574]; // the elevator cage in the painting of the tree
const DOORS = [["cockatoo", 113, 580], ["petra", 377, 566], ["socrates", 639, 566], ["betto", 903, 566], ["den", 1160, 584]];
const HATCH = [500, 664];
const JUNK = { wood: "WOOD", metal: "METAL", wire: "WIRE", cloth: "CLOTH" };
export const THINGS = [
  { id: "juke", name: "JUKEBOX", does: "Plays Mile Zero, all through the fort", cost: { metal: 5, wire: 4, wood: 3 }, h: 236 },
  { id: "tv", name: "GAME CONSOLE", does: "Puzzle games on the big screen", cost: { wire: 5, metal: 3, wood: 2 }, h: 200 },
  { id: "couch", name: "CAR SEAT COUCH", does: "Sit down and heal up", cost: { cloth: 5, wood: 4, metal: 1 }, h: 170 },
  { id: "hammock", name: "HAMMOCK", does: "A nap fills your super move", cost: { cloth: 5, wood: 5 }, h: 176 },
  { id: "plant", name: "MUTANT PLANT", does: "It is friendly. Probably", cost: { metal: 2, cloth: 1, wood: 1 }, h: 230 },
  { id: "shelf", name: "TROPHY SHELF", does: "Shows off what you have done", cost: { wood: 7, metal: 2 }, h: 236 },
  { id: "lamp", name: "TRAFFIC LIGHT LAMP", does: "On, off, and party", cost: { metal: 4, wire: 3 }, h: 250 },
  { id: "bean", name: "PATCHWORK BEANBAG", does: "For serious thinking", cost: { cloth: 4 }, h: 124 }
];
const LINES = {
  cockatoo: ["Home at last. Smell that? Burned bark and freedom.", "I sketched every map on my wall myself. Most of them are even correct.", "A captain is only as good as his crew. And his cot.", "Whenever the city gets loud, I look through the telescope and count the lights that came back on.", "Bring wood if you find some. The third step still squeaks."],
  petra: ["Touch my knives and you'll be counting to nine.", "Forty disguises and I still get recognized. It's the hair.", "That swing is mine. The view is for sharing.", "You look like you slept in a drainpipe. Sit. Rest.", "If Betto asks, I never dance up here. Ever."],
  socrates: ["This tree should have died in the blast. It got angry and grew instead. I like it.", "The elevator is perfectly safe. I'm nearly certain.", "Those two robots? Interns.", "Find me wire. You can never have too much wire.", "I set the clock to the day the world ended. Then I fixed it. Now it only runs forward."],
  betto: ["Six hundred and twelve locks on my wall and I've opened every one. Twice!", "Race you to the elevator! Ready, set, I already won!", "Is somebody going to build that game console or do I have to pick the lock on fun?", "I bow to the wooden dummy every morning. He never bows back. Rude!", "The leaves glow brighter when music plays. I tested it. For science!"]
};
const KNOCK = { cockatoo: "Come in, come in! The door is always open.", petra: "Ever heard of knocking?", socrates: "Mind the soldering iron. And the other soldering iron.", betto: "You're in the dojo! Shoes off! Do you wear shoes?" };
const A = {};
export function loadSylvanArt() { if (A.hall) return; for (const n of ["waste1", "waste2", "tree", "hall", "den", ...TEAM.map((t) => `room_${t}`)]) { A[n] = new Image(); A[n].src = `assets/sylvan/${n}.webp?v=580`; } for (const n of [...Object.keys(JUNK), "heap", ...THINGS.map((t) => t.id)]) { if (n === "juke") continue; A[n] = new Image(); A[n].src = `assets/sylvan/${n}.webp?v=580`; } A.juke = new Image(); A.juke.src = "assets/jukebox/hideout.webp?v=580"; }

function load() { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { /* a private window */ } return { m: { wood: 0, metal: 0, wire: 0, cloth: 0, ...(d.m || {}) }, b: d.b || {}, wins: d.wins || 0, trips: d.trips || 0, lampOff: d.lampOff || {} }; }

export class Sylvan {
  constructor(env) { loadSylvanArt(); this.env = env; this.home = load(); this.home0 = true; this.t = 0; this.riders = []; this.dist = 0; this.boss = null; }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.home)); } catch { /* nothing to do */ } }

  reset() {
    this.t = 0; this.fade = 1; this.next = null; this.ride = 0; this.menu = null; this.say = null; this.near = null; this.done = false; this.home.trips++; this.save(); this.riders = []; this.place = "waste"; this.syncRiders(); this.enter("waste", 90, 660);
    this.junk = []; for (let i = 0; i < 26; i++) this.junk.push({ k: Object.keys(JUNK)[(i * 7 + Math.floor(Math.random() * 4)) % 4], x: 250 + i * 88 + Math.random() * 50, y: 612 + Math.random() * 74, t: Math.random() * 6 });
    this.heaps = [610, 1290, 1830, 2290].map((x, i) => ({ x, y: 614, i, left: 1 }));
    const mine = this.riders.map((r) => r.p.characterId); // who is around today? The others come and go.
    this.crew = TEAM.filter((t) => !mine.includes(t) && (!this.env.home || this.env.home(t))).map((id, i) => { const p = this.env.make(id), at = pick(["hall", "hall", id, id, "den", "waste", "away"]); return { id, p, at, x: at === "waste" ? 900 + Math.random() * 1200 : 300 + i * 260 + Math.random() * 120, y: 640, tx: null, wait: 2 + Math.random() * 4, stay: 14 + Math.random() * 22, h: 0, face: 1, said: Math.floor(Math.random() * 5) }; });
    if (this.crew.length && this.crew.every((c) => c.at === "away" || c.at === "waste")) this.crew[0].at = "hall";
    this.cam = 0; this.env.hooks.zone(PLACES.waste.name);
  }
  syncRiders() {
    [this.env.state.player, this.env.state.player2, this.env.state.player3, this.env.state.player4].forEach((p, i) => { if (!p) { this.riders.length = Math.min(this.riders.length, i); return; } const r = this.riders[i] || (this.riders[i] = { x: 90 - i * 60, y: 660, h: 0, vh: 0, was: true, down: 0 }); r.p = p; });
  }
  enter(place, x, y) { const first = this.place !== place; this.place = place; this.say = null; this.riders.forEach((r, i) => { r.x = clamp(x - i * 70, 30, PLACES[place].w - 30); if (i && x < 100) r.x = x + 70; r.y = clamp(y, PLACES[place].y0, PLACES[place].y1); r.h = r.vh = 0; r.p.facing = x > PLACES[place].w * 0.6 ? -1 : 1; }); this.cam = clamp(x - 560, 0, PLACES[place].w - W); this.env.hooks.zone(PLACES[place].name); if (first && place !== "waste" && place !== "hall" && place !== "den") { const c = this.crew.find((q) => q.id === place && q.at === place); if (c) this.speak(c, KNOCK[place]); } }
  go(place, x, y) { if (this.next) return; this.next = { place, x, y }; sound.playDoorEnter && sound.playDoorEnter(); }
  floor(x) { // the walkable strip and your size there; near the tree the ground runs away into the picture
    const P = PLACES[this.place]; if (this.place !== "waste") return P; const k = clamp((x - TREE_X - 120) / 380, 0, 1); return { y0: lerp(P.y0, 574, k), y1: P.y1, s0: lerp(P.s0, 0.46, k), s1: lerp(P.s1, 1.04, k) };
  }
  size(x, y) { const f = this.floor(x); return lerp(f.s0, f.s1, clamp((y - f.y0) / (f.y1 - f.y0), 0, 1)); }

  // ---------------------------------------------------------------- one frame
  update(dt, inputs) {
    this.t += dt; this.syncRiders(); this.env.fx.update(dt); if (this.done) return;
    if (this.next) { this.fade += dt * 4.5; if (this.fade >= 1) { this.fade = 1; const n = this.next; this.next = null; if (n.place === "out") { this.done = true; this.env.hooks.leave(); return; } this.enter(n.place, n.x, n.y); } } else this.fade = Math.max(0, this.fade - dt * 3);
    if (this.say) { this.say.t -= dt; if (this.say.t <= 0) this.say = null; }
    const use = Boolean(inputs[0] && inputs[0].super); this.holdDown = Boolean(inputs[0] && inputs[0].down);
    if (this.ride > 0) { const was = this.ride; this.ride += dt; if (was < 2.1 && this.ride >= 2.1) this.go("hall", HATCH[0], HATCH[1]); if (this.ride > 2.6) this.ride = 0; this.riders.forEach((r) => this.pose(r.p, r, false, dt)); return; }
    if (this.menu) { this.bWas = true; this.menuKeys(inputs[0] || {}, use, dt); this.riders.forEach((r) => this.pose(r.p, r, false, dt)); this.moveCrew(dt); return; }
    this.riders.forEach((r, i) => this.walk(r, inputs[i] || {}, dt)); this.moveCrew(dt); this.pickUp(dt);
    const r = this.riders[0]; this.near = this.next ? null : this.find(r); const upIn = inputs[0] && inputs[0].up && this.near && this.near.up && r.y < this.floor(r.x).y0 + 5; this.upT = upIn ? (this.upT || 0) + dt : 0;
    if (this.near && (use || this.upT > 0.3)) { this.upT = -1; this.near.act(); }
    const b = Boolean(inputs[0] && inputs[0].dive); if (b && !this.bWas && !this.next && this.place !== "waste") this.stepOut(); this.bWas = b; // B: one step back out
    if (!this.next && r.x <= 34 && inputs[0] && inputs[0].left) { if (this.place === "waste") this.go("out"); else if (this.place !== "hall") this.leaveRoom(); }
    this.cam += (clamp(r.x - 560, 0, PLACES[this.place].w - W) - this.cam) * Math.min(1, dt * 6);
  }
  stepOut() { if (this.place === "waste" || this.next || this.menu || this.ride > 0) return; if (this.place === "hall") this.go("waste", LIFT[0], 600); else this.leaveRoom(); }
  tap(x, y) { const s = this.sign; if (s && x > s[0] && x < s[0] + s[2] && y > s[1] - 6 && y < s[1] + s[3] + 6) { this.stepOut(); return true; } return false; } // a finger or the mouse on the way-out sign
  leaveRoom() { const d = DOORS.find((q) => q[0] === this.place); this.go("hall", d[1], d[2] + 20); }
  walk(r, inp, dt) {
    const dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0), s = this.size(r.x, r.y), v = 250 * Math.pow(s, 0.75) * (dx && dy ? 0.8 : 1), P = PLACES[this.place];
    if (dx) r.p.facing = dx; r.x = clamp(r.x + dx * v * dt, 30, P.w - 30); const f = this.floor(r.x); r.y = clamp(r.y + dy * v * 0.62 * dt, f.y0, f.y1); if (this.place === "waste" && r.x > TREE_X + 1080) r.x = TREE_X + 1080;
    if (inp.climb && !r.was && r.h <= 0) { r.vh = 560; sound.playJump(); } r.was = Boolean(inp.climb); if (r.vh || r.h > 0) { r.h += r.vh * dt; r.vh -= 1700 * dt; if (r.h <= 0) { r.h = r.vh = 0; } }
    this.pose(r.p, r, Boolean(dx || dy), dt);
  }
  pose(p, r, moving, dt) { // tell the hero drawing what he is doing
    for (const k of ["invulnTimer", "hurtTimer", "punchTimer", "shootTimer", "muzzleFlashTimer", "dashTimer"]) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
    p.x = r.x - p.w / 2; p.y = GROUND - p.h; p.vx = moving ? (p.facing || 1) * 220 : 0; p.vy = 0; p.onGround = true; p.onLadder = false; p.crouching = false; p.aimAngle = 0; p.visualAimAngle = 0; p.idleTime = (p.idleTime || 0) + dt; p.zoff = 0; p.deep = null;
    if (moving) { const b = Math.floor(p.runAnimTime); p.runAnimTime += dt * 8.2; if (r.vh !== undefined && Math.floor(p.runAnimTime) !== b && Math.floor(p.runAnimTime) % 3 === 0) sound.playStep(); }
  }
  pickUp() {
    if (this.place !== "waste") return; const { fx } = this.env;
    for (const j of this.junk) if (!j.got) for (const r of this.riders) if (Math.abs(r.x - j.x) < 42 && Math.abs(r.y - j.y) < 30) { j.got = true; this.home.m[j.k]++; this.save(); sound.playPickup(false); fx.addPopup(j.x, j.y - 80, `+1 ${JUNK[j.k]}`, "#ffd166", 18); fx.burstSparks(j.x, j.y - 24, 8, "#ffe0a0"); break; }
    this.junk = this.junk.filter((j) => !j.got);
  }

  // What is next to you? { label, act, up = also by walking up into it }
  find(r) {
    const c = this.crew.filter((q) => q.at === this.place && !q.out && Math.abs(q.x - r.x) < 130 && Math.abs(q.y - r.y) < 70).sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0], list = [];
    if (this.place === "waste") {
      if (Math.abs(r.x - LIFT[0]) < 60 && r.y < 610) list.push({ label: "RIDE UP", x: LIFT[0], up: true, act: () => { this.ride = 0.01; sound.playMetal ? sound.playMetal() : sound.playLand(); } });
      for (const h of this.heaps) if (h.left && Math.abs(h.x - r.x) < 110 && r.y < 668) list.push({ label: "DIG THROUGH THE JUNK", x: h.x, act: () => this.dig(h) });
      if (r.x < 130) list.push({ label: "BACK TO THE CITY", x: 60, act: () => this.go("out") });
    } else if (this.place === "hall") {
      for (const [id, x, y] of DOORS) if (Math.abs(x - r.x) < 66 && r.y < y + 34) list.push({ label: PLACES[id].name, x, up: true, act: () => this.go(id, 90, 650) });
      if (Math.hypot((HATCH[0] - r.x) * 0.7, HATCH[1] - r.y) < 60) list.push({ label: "RIDE DOWN", x: HATCH[0], act: () => this.go("waste", LIFT[0], 600) });
    } else {
      const P = PLACES[this.place]; (P.slots || []).forEach(([x], i) => { if (Math.abs(x - r.x) < 86 && r.y < P.y0 + 66) { const b = this.built(i); list.push(b ? { label: { juke: "PLAY MUSIC", tv: "PLAY A GAME", couch: "SIT DOWN", hammock: "TAKE A NAP", plant: "SAY HELLO", shelf: "LOOK", lamp: "SWITCH", bean: "SIT AND THINK" }[b.id], x, extra: "HOLD DOWN + USE: CHANGE IT", act: () => (this.holdDown ? this.open(i) : this.useThing(b, i)) } : { label: "BUILD SOMETHING HERE", x, act: () => this.open(i) }); } });
      if (r.x < 120) list.push({ label: "BACK TO THE HALL", x: 60, act: () => this.leaveRoom() });
    }
    if (c) list.push({ label: `TALK TO ${NAMES[c.id]}`, x: c.x, act: () => this.speak(c) });
    return list.sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0] || null;
  }
  dig(h) {
    h.left = 0; const { fx, hooks } = this.env; sound.playCrateBreak(); fx.burstDebris(h.x, h.y - 50, 18, ["#8a5a34", "#9aa0a6", "#c23a2a"]);
    const got = {}; for (let i = 0; i < 4; i++) { const k = pick(Object.keys(JUNK)); got[k] = (got[k] || 0) + 1; this.home.m[k]++; } this.save(); Object.entries(got).forEach(([k, n], i) => fx.addPopup(h.x, h.y - 90 - i * 24, `+${n} ${JUNK[k]}`, "#ffd166", 18)); hooks.buzz();
  }

  // ---------------------------------------------------------------- building
  built(i) { const id = (this.home.b[this.place] || [])[i]; return id ? THINGS.find((q) => q.id === id) : null; }
  open(i) { sound.playUiSelect(); this.menu = { i, at: 0, held: true }; }
  can(T) { return Object.entries(T.cost).every(([k, n]) => this.home.m[k] >= n); }
  menuKeys(inp, use) {
    const m = this.menu, dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), any = dir || inp.down || inp.climb;
    if (dir && !m.held) { m.at = (m.at + dir + THINGS.length) % THINGS.length; sound.playUiSelect(); } else if ((inp.down || inp.climb) && !m.held) { this.menu = null; this.riders[0].was = true; sound.playUiSelect(); return; } m.held = Boolean(any);
    if (!use) return; const T = THINGS[m.at], room = (this.home.b[this.place] = this.home.b[this.place] || []), old = this.built(m.i), bank = { ...this.home.m };
    if (old && old.id === T.id) { this.menu = null; return; }
    if (old) for (const [k, n] of Object.entries(old.cost)) this.home.m[k] += n; // taking something apart gives everything back
    if (!this.can(T)) { this.home.m = bank; sound.playDeflect(); m.no = this.t; return; }
    for (const [k, n] of Object.entries(T.cost)) this.home.m[k] -= n; for (let q = 0; q < (PLACES[this.place].slots || []).length; q++) if (room[q] === undefined) room[q] = null; room[m.i] = T.id; this.save(); this.menu = null;
    const [x, y] = PLACES[this.place].slots[m.i]; sound.playVictory(); this.env.fx.burstDust(x, y, 16, "#d8cfc2"); this.env.fx.addShockwave(x, y - 90, 150, "#ffd166"); this.env.hooks.banner("BUILT!", T.name, 2); const c = this.crew.find((q) => q.at === this.place); if (c) this.speak(c, { cockatoo: "Splendid craftsmanship!", petra: "Okay. That's actually nice.", socrates: "Hm. The welds will hold.", betto: "YES! Me first! Me first!" }[c.id]);
  }
  useThing(T, i) {
    const { fx, hooks, state } = this.env, p = this.riders[0].p, [x, y] = PLACES[this.place].slots[i], up = (t, c = "#ffd166") => fx.addPopup(x, y - T.h - 14, t, c, 18);
    if (T.id === "juke") hooks.juke(); else if (T.id === "tv") hooks.play(() => { this.home.wins++; this.save(); up(`HIGH SCORE: ${this.home.wins}`); });
    else if (T.id === "couch") { for (const r of this.riders) r.p.hp = r.p.maxHp; hooks.hp(); sound.playPowerup(); up("AHH. FULL HEALTH", "#67e878"); }
    else if (T.id === "hammock") { for (const r of this.riders) r.p.superCharge = r.p.maxSuper; hooks.hp(); sound.playPowerup(); up("ZZZ... SUPER READY", "#7eefff"); }
    else if (T.id === "plant") { sound.playPickup(true); up(pick(["IT WAVES BACK", "IT GIGGLES", "IT SMELLS LIKE MINT", "IT HUMS A LITTLE"]), "#6ff0d0"); }
    else if (T.id === "shelf") { sound.playUiSelect(); hooks.shelf(); }
    else if (T.id === "lamp") { const k = `${this.place}${i}`; this.home.lampOff[k] = ((this.home.lampOff[k] || 0) + 1) % 3; this.save(); sound.playUiSelect(); }
    else { sound.playLand(); up(pick(["HMM...", "DEEP THOUGHTS", "WHAT IF BIRDS HAD PHONES?", "NAILED IT"])); }
  }

  // ---------------------------------------------------------------- the others
  speak(c, text) { const L = LINES[c.id]; if (!text) { c.said = (c.said + 1) % L.length; text = L[c.said]; } this.say = { c, text, t: 2.4 + text.length * 0.055 }; c.tx = null; c.wait = this.say.t + 0.5; const r = this.riders[0]; c.face = Math.sign(r.x - c.x) || 1; sound.playUiSelect(); }
  moveCrew(dt) {
    for (const c of this.crew) {
      c.stay -= dt; const here = c.at === this.place, P = PLACES[c.at];
      if (c.stay <= 0 && !(this.say && this.say.c === c)) { // time to be somewhere else
        if (here && !c.out) { const d = c.at === "hall" ? pick(DOORS) : null; c.out = d ? { x: d[1], y: d[2], to: d[0] } : c.at === "waste" ? { x: LIFT[0], y: 580, to: "hall" } : { x: 20, y: 650, to: "hall" }; }
        else if (!here) { c.at = pick(["hall", "hall", c.id, c.id, "den", "waste", "away"]); c.stay = 14 + Math.random() * 24; c.out = null; c.x = 300 + Math.random() * 700; c.y = 650; if (c.at === this.place) { const d = this.place === "hall" ? pick(DOORS) : null; c.x = d ? d[1] : this.place === "waste" ? LIFT[0] : 24; c.y = d ? d[2] : 640; c.tx = d ? clamp(d[1] + (Math.random() - 0.5) * 500, 200, 1050) : c.x + (this.place === "waste" ? -300 : 330); c.ty = 650; sound.playDoorExit && sound.playDoorExit(); } }
      }
      if (!here || !P) continue; let mv = false; const gx = c.out ? c.out.x : c.tx, gy = c.out ? c.out.y : c.ty;
      if (gx !== null && gx !== undefined) { const f = this.place === "waste" ? this.floor(c.x) : P, v = 165 * Math.pow(this.size(c.x, c.y), 0.75), dx = gx - c.x, dy = clamp(gy || c.y, f.y0, f.y1) - c.y; if (Math.abs(dx) > 5) { c.x += Math.sign(dx) * Math.min(Math.abs(dx), v * dt); c.face = Math.sign(dx); mv = true; } if (Math.abs(dy) > 3) { c.y += Math.sign(dy) * Math.min(Math.abs(dy), v * 0.5 * dt); mv = true; } if (!mv) { c.tx = null; c.wait = 2.5 + Math.random() * 5; if (c.out) { c.at = c.out.to; c.x = 260 + Math.random() * 600; c.y = 650; c.out = null; c.stay = 14 + Math.random() * 24; sound.playDoorExit && sound.playDoorExit(); continue; } } }
      else if ((c.wait -= dt) <= 0) { c.tx = c.at === "waste" ? clamp(c.x + (Math.random() - 0.5) * 700, 300, 2400) : 180 + Math.random() * 900; c.ty = P.y0 + 20 + Math.random() * (P.y1 - P.y0 - 30); }
      c.p.facing = c.face; this.pose(c.p, c, mv, dt);
    }
  }

  // for the developer buttons and the phone
  press() { this.env.state.skySuper1 = true; }
  get prompt() { return this.menu ? "BUILD" : this.near ? this.near.label : ""; }
  arrive() { this.go("out"); }
  devNextSection() { if (this.place === "waste") this.go("hall", HATCH[0], HATCH[1]); else { const o = ["hall", ...DOORS.map((d) => d[0])]; this.go(o[(o.indexOf(this.place) + 1) % o.length], 300, 650); } for (const k in this.home.m) this.home.m[k] += 5; }

  // ---------------------------------------------------------------- drawing
  render(ctx, time, drawFX, input) {
    const cs = ctx.canvas.width / W, P = PLACES[this.place], cam = Math.round(this.cam * cs) / cs, t = this.t; ctx.setTransform(cs, 0, 0, cs, 0, 0); ctx.fillStyle = "#1a1210"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(-cam, 0);
    P.art.forEach((n, i) => { const x = i * (W - SEAM); if (x > cam + W || x + W < cam || !ok(A[n])) return; ctx.drawImage(i ? this.melted(n, cs) : A[n], x, 0, W, H); });
    drawDust(ctx, cam, W, time, this.place === "waste" ? "255,214,160" : "255,232,180", 40, 140, 640);
    const list = []; // everything standing on the floor, back to front
    if (this.place === "waste") { for (const h of this.heaps) list.push([h.y, () => this.heap(ctx, h)]); for (const j of this.junk) if (j.x > cam - 60 && j.x < cam + W + 60) list.push([j.y, () => this.bit(ctx, j, t)]); this.lift(ctx); }
    if (this.place === "hall") this.hatch(ctx, t);
    (P.slots || []).forEach(([x, y], i) => list.push([y - 2, () => this.thing(ctx, x, y, i, t)]));
    for (const c of this.crew) if (c.at === this.place) list.push([c.y, () => this.hero(ctx, c.p, c, time)]);
    if (this.ride <= 0) for (const r of this.riders) list.push([r.y + 0.1, () => this.hero(ctx, r.p, r, time)]);
    list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    drawFX(ctx, this.env.fx);
    if (this.near && !this.menu && !this.say && !this.next && this.ride <= 0) { const r = this.riders[0], s = this.size(r.x, r.y); tag(ctx, clamp(this.near.x, cam + 150, cam + W - 150), clamp(r.y - 138 * s, 90, 560), `${{ touch: "TAP USE", keyboard: "E", xbox: "Y", playstation: "△" }[input] || "E"}   ${this.near.label}`, this.near.extra && input !== "touch" ? this.near.extra : ""); }
    if (this.say && this.say.c.at === this.place) { const c = this.say.c; bubble(ctx, clamp(c.x, cam + 220, cam + W - 220), Math.max(150, c.y - 134 * this.size(c.x, c.y)), NAMES[c.id], this.say.text, COLORS[c.id]); }
    this.sign = null; ctx.restore(); if (!this.menu && !this.next && this.ride <= 0 && this.place !== "waste") { // the way out, always on the screen
      const word = `${{ touch: "", xbox: "B   ", playstation: "\u25CB   " }[input] ?? "SHIFT   "}${this.place === "hall" ? "DOWN TO THE WASTELAND" : "\u25C0 BACK TO THE HALL"}`; ctx.font = "900 17px Inter, sans-serif"; const w = ctx.measureText(word).width + 34;
      this.sign = [22, 150, w, 40]; ctx.fillStyle = "rgba(10,14,22,0.86)"; ctx.strokeStyle = "#5ff0c8"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(22, 150, w, 40, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#d8fff4"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(word, 39, 171); ctx.textBaseline = "alphabetic"; }
    if (this.menu) this.panel(ctx, input); else this.purse(ctx);
    if (this.fade > 0) { ctx.fillStyle = `rgba(8,5,6,${Math.min(1, this.fade)})`; ctx.fillRect(0, 0, W, H); } ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  melted(n, cs) { // this painting with a soft left edge, made once
    const k = `m_${n}`; if (A[k] && A[k].cs === cs) return A[k]; const c = document.createElement("canvas"); c.width = Math.min(2200, W * cs); c.height = c.width * H / W; const g = c.getContext("2d"); g.drawImage(A[n], 0, 0, c.width, c.height); g.globalCompositeOperation = "destination-out"; const s = c.width / W, q = g.createLinearGradient(0, 0, SEAM * s, 0); q.addColorStop(0, "#000"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, SEAM * s, c.height); c.cs = cs; return (A[k] = c);
  }
  hero(ctx, p, r, time) {
    const s = this.size(r.x, r.y); ctx.save(); ctx.fillStyle = "rgba(10,5,4,.42)"; ctx.beginPath(); ctx.ellipse(r.x, r.y, 26 * s, 6.5 * s, 0, 0, 7); ctx.fill(); ctx.translate(r.x, r.y - (r.h || 0) * s); ctx.scale(s, s); ctx.translate(-p.footX, -GROUND); this.env.drawPlayer(ctx, this.env.assets, p, time); ctx.restore();
  }
  bit(ctx, j, t) { const im = A[j.k]; if (!ok(im)) return; const w = 46, h = w * im.naturalHeight / im.naturalWidth, b = Math.sin(t * 2.4 + j.t) * 3; ctx.fillStyle = "rgba(20,10,6,.4)"; ctx.beginPath(); ctx.ellipse(j.x, j.y, 24, 5, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(j.x, j.y - h / 2, 4, j.x, j.y - h / 2, 44); g.addColorStop(0, "rgba(255,214,120,.5)"); g.addColorStop(1, "rgba(255,214,120,0)"); ctx.fillStyle = g; ctx.fillRect(j.x - 44, j.y - h / 2 - 44, 88, 88); ctx.drawImage(im, j.x - w / 2, j.y - h - 3 + b, w, h); }
  heap(ctx, h) { const im = A.heap; if (!ok(im)) return; const w = h.left ? 190 : 170, q = w * im.naturalHeight / im.naturalWidth * (h.left ? 1 : 0.5); ctx.save(); if (!h.left) ctx.filter = "brightness(.6)"; ctx.fillStyle = "rgba(20,10,6,.45)"; ctx.beginPath(); ctx.ellipse(h.x, h.y - 2, w * 0.5, 9, 0, 0, 7); ctx.fill(); ctx.drawImage(im, h.x - w / 2, h.y - q + 4, w, q); ctx.restore(); }
  lift(ctx) { // the cage is part of the painting: while you ride, a copy goes up and the old spot is covered
    if (this.ride <= 0 || !ok(A.tree)) return; const im = A.tree, u = im.naturalWidth / 1420, k = clamp((this.ride - 0.3) / 1.7, 0, 1), e = k * k * (3 - 2 * k), X = (x) => TREE_X + x * (W / 1420), Y = (y) => y * (H / 800), s = W / 1420; ctx.drawImage(im, 884 * u, 498 * u, 52 * u, 106 * u, X(828), Y(498), 52 * s, 106 * s);
    const lift = e * Y(238); this.riders.forEach((r, i) => { const z = 0.46; ctx.save(); ctx.translate(X(853) + i * 12 - (this.riders.length - 1) * 6, Y(598) - lift); ctx.scale(z, z); ctx.translate(-r.p.footX, -GROUND); this.env.drawPlayer(ctx, this.env.assets, r.p, this.t); ctx.restore(); }); ctx.drawImage(im, 830 * u, 500 * u, 48 * u, 103 * u, X(830), Y(500) - lift, 48 * s, 103 * s);
  }
  hatch(ctx, t) { const [x, y] = HATCH; ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#0c0706"; ctx.beginPath(); ctx.moveTo(-58, -20); ctx.lineTo(58, -20); ctx.lineTo(74, 20); ctx.lineTo(-74, 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#a9753f"; ctx.lineWidth = 8; ctx.lineJoin = "round"; ctx.stroke(); ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = "#c9a56a"; ctx.lineWidth = 3; for (const q of [-16, 16]) { ctx.beginPath(); ctx.moveTo(q, 14); ctx.lineTo(q * 0.8, -14); ctx.stroke(); } const b = Math.sin(t * 4) * 4; ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.moveTo(0, 10 + b); ctx.lineTo(-13, -6 + b); ctx.lineTo(13, -6 + b); ctx.fill(); ctx.restore(); }
  thing(ctx, x, y, i, t) {
    const T = this.built(i); if (!T) { const n = Math.abs(this.riders[0].x - x) < 86, a = n ? 1 : 0.55 + Math.sin(t * 2 + i) * 0.15; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#ffd166"; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, 62, 15, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 15, y - 44, 30, 7); ctx.fillRect(x - 3.5, y - 55.5, 7, 30); ctx.restore(); return; }
    const im = A[T.id]; if (!ok(im)) return; const h = T.h, w = h * im.naturalWidth / im.naturalHeight; ctx.fillStyle = "rgba(10,5,4,.45)"; ctx.beginPath(); ctx.ellipse(x, y + 4, w * 0.5, 12, 0, 0, 7); ctx.fill();
    const mode = T.id === "lamp" ? this.home.lampOff[`${this.place}${i}`] || 0 : 0; if (T.id === "lamp" && mode === 1) { ctx.save(); ctx.filter = "brightness(.45)"; } ctx.drawImage(im, x - w / 2, y - h + 8, w, h); if (T.id === "lamp" && mode === 1) ctx.restore();
    const glow = (gx, gy, r, c) => { const g = ctx.createRadialGradient(gx, gy, 3, gx, gy, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2); ctx.restore(); };
    if (T.id === "lamp" && mode !== 1) glow(x, y - h * 0.78, mode === 2 ? 260 : 170, mode === 2 ? ["rgba(255,60,60,.4)", "rgba(255,190,40,.4)", "rgba(60,255,130,.4)"][Math.floor(t * 3) % 3] : "rgba(255,190,110,.3)"); if (T.id === "plant") glow(x, y - h * 0.72, 120 + Math.sin(t * 2) * 14, "rgba(60,240,210,.26)"); if (T.id === "juke") glow(x, y - h * 0.5, 170, this.env.playing() ? `rgba(255,150,60,${0.28 + Math.abs(Math.sin(t * 5)) * 0.16})` : "rgba(255,150,60,.14)");
    if (T.id === "juke" && this.env.playing()) for (let q = 0; q < 3; q++) { const k = (t * 0.5 + q / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.fillStyle = ["#ffd166", "#7eefff", "#ff8fb8"][q]; ctx.font = "900 26px sans-serif"; ctx.textAlign = "center"; ctx.fillText("♪", x + Math.sin(k * 6 + q * 2) * 46, y - h - k * 90); ctx.globalAlpha = 1; }
    if (T.id === "tv" && ok(im)) glow(x - w * 0.02, y - h * 0.62, 80, `rgba(120,220,255,${0.2 + Math.random() * 0.06})`);
  }
  purse(ctx) { ctx.save(); let x = 22; const y = H - 58; ctx.fillStyle = "rgba(14,9,8,.72)"; ctx.beginPath(); ctx.roundRect(12, y - 8, 344, 50, 12); ctx.fill(); for (const k in JUNK) { if (ok(A[k])) { const q = A[k], s = 34 / Math.max(q.naturalWidth, q.naturalHeight); ctx.drawImage(q, x + 17 - q.naturalWidth * s / 2, y + 17 - q.naturalHeight * s / 2, q.naturalWidth * s, q.naturalHeight * s); } ctx.fillStyle = "#fff"; ctx.font = "900 17px Inter, sans-serif"; ctx.textAlign = "left"; ctx.fillText(String(this.home.m[k]), x + 40, y + 23); x += 84; } ctx.restore(); }
  panel(ctx, input) {
    const m = this.menu, T = THINGS[m.at], x = 290, y = 150, old = this.built(m.i); ctx.save(); ctx.fillStyle = "rgba(6,4,6,.55)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#2a1c14"; ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, 700, 420, 20); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center"; ctx.fillStyle = "#ffd166"; ctx.font = "900 20px Inter, sans-serif"; ctx.fillText(old ? `SWAP THE ${old.name}? YOU GET ITS PARTS BACK` : "WHAT DO YOU WANT TO BUILD?", 640, y + 40);
    const im = A[T.id]; if (ok(im)) { const s = Math.min(230 / im.naturalHeight, 250 / im.naturalWidth), g = ctx.createRadialGradient(470, y + 200, 10, 470, y + 200, 170); g.addColorStop(0, "rgba(255,214,130,.32)"); g.addColorStop(1, "rgba(255,214,130,0)"); ctx.fillStyle = g; ctx.fillRect(300, y + 60, 340, 280); ctx.drawImage(im, 470 - im.naturalWidth * s / 2, y + 315 - im.naturalHeight * s, im.naturalWidth * s, im.naturalHeight * s); }
    const pulse = Math.sin(this.t * 5) * 4; ctx.fillStyle = "#ffd166"; for (const [ax, d] of [[322 - pulse, -1], [958 + pulse, 1]]) { ctx.beginPath(); ctx.moveTo(ax + d * 12, y + 210); ctx.lineTo(ax - d * 8, y + 190); ctx.lineTo(ax - d * 8, y + 230); ctx.fill(); }
    ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "900 26px Inter, sans-serif"; ctx.fillText(T.name, 640, y + 112); ctx.fillStyle = "#e8d3b4"; ctx.font = "600 16px Inter, sans-serif"; ctx.fillText(T.does, 640, y + 140);
    const have = { ...this.home.m }; if (old) for (const [k, n] of Object.entries(old.cost)) have[k] += n; let row = y + 172, yes = true; for (const [k, n] of Object.entries(T.cost)) { const good = have[k] >= n; yes = yes && good; if (ok(A[k])) { const q = A[k], s = 36 / Math.max(q.naturalWidth, q.naturalHeight); ctx.drawImage(q, 642, row, q.naturalWidth * s, q.naturalHeight * s); } ctx.fillStyle = good ? "#8fe388" : "#ff8f7a"; ctx.font = "900 19px Inter, sans-serif"; ctx.fillText(`${JUNK[k]}  ${have[k]} / ${n}`, 692, row + 25); row += 44; }
    const shake = m.no && this.t - m.no < 0.35 ? Math.sin(this.t * 60) * 7 : 0, btn = { touch: "USE", keyboard: "E", xbox: "Y", playstation: "△" }[input] || "E"; ctx.fillStyle = yes ? "#ffb03a" : "#5a4a3e"; ctx.beginPath(); ctx.roundRect(500 + shake, y + 346, 280, 50, 12); ctx.fill(); ctx.textAlign = "center"; ctx.fillStyle = yes ? "#2a1606" : "#c9b9a6"; ctx.font = "900 19px Inter, sans-serif"; ctx.fillText(yes ? `${btn}:  BUILD IT` : "NEED MORE JUNK", 640 + shake, y + 378); ctx.fillStyle = "#c9b9a6"; ctx.font = "700 14px Inter, sans-serif"; ctx.fillText("LEFT / RIGHT: CHOOSE     DOWN: CLOSE", 640, y + 446); ctx.restore();
  }
}
function tag(c, x, y, text, more) { c.save(); c.font = "900 17px Inter, sans-serif"; const w = Math.max(c.measureText(text).width, more ? 210 : 0) + 34, h = more ? 52 : 34; c.fillStyle = "rgba(14,9,8,.86)"; c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 10); c.fill(); c.stroke(); c.textAlign = "center"; c.fillStyle = "#ffe6ac"; c.fillText(text, x, y - h + 23); if (more) { c.font = "700 12px Inter, sans-serif"; c.fillStyle = "#c9b9a6"; c.fillText(more, x, y - 11); } c.restore(); }
function bubble(c, x, y, who, text, color) {
  c.save(); c.font = "700 18px Inter, sans-serif"; const rows = []; let line = ""; for (const w of text.split(" ")) { if (c.measureText(`${line} ${w}`).width > 360) { rows.push(line); line = w; } else line = line ? `${line} ${w}` : w; } rows.push(line); const w = Math.max(190, ...rows.map((q) => c.measureText(q).width)) + 40, h = 38 + rows.length * 23;
  c.fillStyle = "#fffaf0"; c.strokeStyle = "#2a1c14"; c.lineWidth = 3; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 14); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 12, y - 2); c.lineTo(x, y + 16); c.lineTo(x + 12, y - 2); c.fill(); c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x, y + 16); c.lineTo(x + 12, y); c.stroke();
  c.textAlign = "left"; c.font = "900 13px Inter, sans-serif"; const nw = c.measureText(who).width + 18; c.fillStyle = "#2a1c14"; c.beginPath(); c.roundRect(x - w / 2 + 14, y - h - 12, nw, 24, 7); c.fill(); c.fillStyle = color; c.fillText(who, x - w / 2 + 23, y - h + 5); c.fillStyle = "#2a1c14"; c.font = "700 18px Inter, sans-serif"; rows.forEach((q, i) => c.fillText(q, x - w / 2 + 20, y - h + 36 + i * 23)); c.restore();
}
