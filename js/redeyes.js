// RED EYES. Caliban broke the city's radio tower, so the only station left on the air is his own: Caliban FM. His voice rides along on it and gets into people's heads.
// Whoever it gets hold of has glowing red eyes and fights for him. That is every thug in the game. The bosses do it on purpose.
// Bring one of them down and the red goes out: whoever is underneath wakes up, jumps for joy and runs home.
// EYES says where the eyes are in every drawing of every villain sheet (cells are 256 x 256): [size, walk, run, turn, attack], each frame x,y for every eye. 0 = you can't see them.
import { sound } from "./audio.js?v=529";

const EYES = {
  henchHound: [1, [[160,64],[164,82],[160,63],[160,64],[164,82],[160,66]], [[160,64],[164,82],[160,63],[160,64],[164,82],[160,66]], [[147,65],0,0,0,[110,66]], [[134,64],[128,68],[156,70],[156,63]]],
  henchBoomer: [1, [[157,51],[157,53],[157,51],[157,52],[157,52],[158,52]], [[157,51],[157,53],[157,51],[157,52],[157,52],[158,52]], [[148,51],0,0,0,[104,50]], [[159,58],[132,50],[182,57],[179,74]]],
  henchArmadillo: [1, [[148,70],[148,72],[146,66],[148,70],[148,72],[146,66]], [[162,71],[164,78],[160,65],[162,71],[164,78],[160,65]], [[143,67],0,0,0,[112,67]], [[150,70],[133,68],[158,71],[146,70]]],
  henchBadger2: [1, [[124,86,145,90],[124,88,146,92],[122,82,144,86],[124,86,145,90],[124,88,146,92],[122,82,144,86]], [[134,84,155,88],[136,92,157,96],[132,78,154,82],[134,84,155,88],[136,92,157,96],[132,78,154,82]], [[121,84,141,87],0,0,0,[134,84,114,87]], [[124,86,146,90],[111,87,132,90],[132,86,154,90],[122,86,144,90]]],
  henchBuzzard: [1, [[177,52],[178,55],[176,49],[177,52],[178,55],[176,49]], [[194,58],[197,65],[192,51],[194,58],[197,65],[192,51]], [[169,48],0,0,0,[86,48]], [[179,53],[160,48],[188,55],[176,52]]],
  henchCricket: [1, [[158,66,172,67],[159,69,173,70],[157,63,171,64],[158,66,172,67],[159,69,173,70],[157,63,171,64]], [[172,69,186,70],[175,77,189,78],[171,63,185,64],[172,69,186,70],[175,77,189,78],[171,63,185,64]], [[152,63,166,64],0,0,0,[104,63,90,64]], [[160,67,174,68],[143,64,157,65],[168,68,182,69],[157,66,171,67]]],
  henchDrill: [1.2, [[132,81,157,90],[131,85,156,94],[128,85,153,94],[126,80,151,89],[128,77,153,86],[131,77,156,86]], [[149,82,175,91],[147,84,173,93],[143,78,169,87],[140,80,166,89],[143,84,169,93],[147,78,173,87]], [[123,82,147,91],0,0,0,[132,82,108,91]], [[130,81,155,90],[111,80,137,89],[136,81,161,90],[126,80,151,89]]],
  henchFerret: [1, [[183,59],[184,63],[182,56],[183,59],[184,63],[182,56]], [[199,66],[202,74],[197,59],[199,66],[202,74],[197,59]], [[174,55],0,0,0,[81,55]], [[185,60],[166,54],[194,63],[182,59]]],
  henchGrease: [1, [[148,67,172,69],[149,70,173,72],[147,64,171,66],[148,67,172,69],[149,70,173,72],[147,64,171,66]], [[162,69,187,71],[165,76,190,78],[161,63,186,65],[162,69,187,71],[165,76,190,78],[161,63,186,65]], [[143,64,166,66],0,0,0,[113,64,90,66]], [[150,67,174,69],[133,65,156,67],[158,69,183,71],[147,67,171,69]]],
  henchLynx: [1, [[134,66,153,69],[135,70,154,72],[133,64,152,66],[134,66,153,69],[135,70,154,72],[133,64,152,66]], [[147,65,166,68],[149,72,168,75],[145,59,164,62],[147,65,166,68],[149,72,168,75],[145,59,164,62]], [[131,65,148,67],0,0,0,[124,65,107,67]], [[136,66,155,69],[119,67,138,69],[144,66,163,69],[133,66,152,69]]],
  henchMole: [1.5, [[134,61,156,59],[135,64,157,62],[133,58,155,56],[134,61,156,59],[135,64,157,62],[133,58,155,56]], [[150,61,173,59],[152,68,173,66],[148,55,171,53],[150,61,173,59],[152,68,173,66],[148,55,171,53]], [[130,59,151,57],0,0,0,[126,59,105,57]], [[136,61,158,59],[118,61,140,59],[145,62,167,60],[133,61,155,59]]],
  henchMongrel: [1, [[174,83,192,82],[175,86,193,85],[173,80,191,79],[174,83,192,82],[175,86,193,85],[173,80,191,79]], [[186,89,204,88],[188,96,206,95],[185,82,203,81],[186,89,204,88],[188,96,206,95],[185,82,203,81]], [[167,80,185,79],0,0,0,[88,80,70,79]], [[175,84,193,83],[160,79,178,78],[183,86,201,85],[173,83,191,82]]],
  henchNewt: [1.2, [[132,59,165,65],[133,62,166,68],[131,56,164,62],[132,59,165,65],[133,62,166,68],[131,56,164,62]], [[148,59,182,65],[151,65,185,71],[146,52,180,58],[148,59,182,65],[151,65,185,71],[146,52,180,58]], [[128,57,160,63],0,0,0,[127,57,95,63]], [[134,59,167,65],[116,59,149,65],[143,60,176,66],[131,59,164,65]]],
  henchPigeon: [1, [[145,58,165,63],[143,62,163,67],[139,61,159,66],[137,57,157,62],[139,53,159,58],[143,54,163,59]], [[165,62,185,67],[163,64,183,69],[158,57,178,62],[156,59,176,64],[158,63,178,68],[163,58,183,63]], [[135,58,153,63],0,0,0,[121,58,103,63]], [[142,57,162,62],[120,56,140,61],[149,58,169,63],[137,57,157,62]]],
  henchPollen: [1, [[141,110,163,115],[142,112,164,118],[140,106,162,112],[141,110,163,115],[142,112,164,118],[140,106,162,112]], [[149,110,171,116],[150,117,171,122],[148,104,170,110],[149,110,171,116],[150,117,171,122],[148,104,170,110]], [[137,108,158,113],0,0,0,[118,108,97,113]], [[142,110,164,115],[130,108,151,113],[149,110,171,116],[140,110,162,115]]],
  henchSaboteur: [1, [[160,69],[161,72],[159,66],[160,69],[161,72],[159,66]], [[175,73],[177,80],[173,66],[175,73],[177,80],[173,66]], [[155,66],0,0,0,[101,66]], [[162,70],[145,67],[170,71],[159,69]]],
  henchScout: [1, [[180,65],[181,68],[179,61],[180,65],[181,68],[179,61]], [[195,72],[198,79],[193,64],[195,72],[198,79],[193,64]], [[172,61],0,0,0,[84,61]], [[182,66],[164,61],[191,69],[179,65]]],
  henchStatic: [1.9, [[178,85,205,86],[179,88,206,89],[177,81,204,82],[178,85,205,86],[179,88,206,89],[177,81,204,82]], [[190,91,217,92],[192,98,219,99],[188,84,217,85],[190,91,217,92],[192,98,219,99],[188,84,217,85]], [[169,82,195,83],0,0,0,[86,82,60,83]], [[180,86,207,87],[164,81,191,82],[187,88,216,89],[177,85,204,86]]],
  henchTarantula: [1, [[131,58,150,60],[131,60,150,62],[131,56,150,58],[131,58,150,60],[131,60,150,62],[131,56,150,58]], [[140,57,159,59],[140,62,159,64],[140,52,159,54],[140,57,159,59],[140,62,159,64],[140,52,159,54]], [[128,56,147,58],0,0,0,[127,56,108,58]], [[132,58,151,60],[119,58,138,60],[137,58,156,60],[129,58,148,60]]],
  henchTire: [1, [[127,59,155,64],[128,62,156,67],[126,56,154,61],[127,59,155,64],[128,62,156,67],[126,56,154,61]], [[140,59,169,64],[142,66,171,71],[138,53,166,58],[140,59,169,64],[142,66,171,71],[138,53,166,58]], [[124,57,152,61],0,0,0,[131,57,103,61]], [[129,59,157,64],[113,58,141,63],[137,60,165,65],[126,59,154,64]]],
  henchToad: [1, [[132,43,157,44],[133,46,158,47],[131,40,156,41],[132,43,157,44],[133,46,158,47],[131,40,156,41]], [[150,43,174,43],[154,50,177,50],[147,36,174,37],[150,43,174,43],[154,50,177,50],[147,36,174,37]], [[128,41,153,42],0,0,0,[127,41,102,42]], [[134,43,159,44],[115,43,139,43],[143,43,169,44],[131,43,156,44]]],
  henchTomcat: [1, [[148,75,167,73],[148,77,167,75],[148,80,167,78],[153,88,174,88],[153,86,174,86],[153,83,174,83]], [[188,111,199,110],[188,113,199,112],[188,116,199,115],[188,117,199,116],[188,115,199,114],[188,112,199,111]], [[148,78,167,76],0,0,0,[108,78,89,76]], [[140,80,158,79],[157,93,174,95],[157,93,174,95],[148,78,167,76]]],
  henchTortoise: [1, [[192,92],[193,96],[191,88],[192,92],[193,96],[191,88]], [[203,100],[205,108],[202,93],[203,100],[205,108],[202,93]], [[183,88],0,0,0,[72,88]], [[193,93],[178,86],[201,96],[191,92]]],
  henchWelder: [1.4, [[155,84,178,85],[156,87,179,88],[154,81,177,82],[155,84,178,85],[156,87,179,88],[154,81,177,82]], [[168,87,192,88],[170,94,194,95],[166,80,190,81],[168,87,192,88],[170,94,194,95],[166,80,190,81]], [[150,81,171,82],0,0,0,[106,81,85,82]], [[157,85,180,86],[141,81,164,82],[165,87,188,88],[154,84,177,85]]],
  henchWolf: [1, [[192,63],[193,67],[191,59],[192,63],[193,67],[191,59]], [[206,71],[208,79],[204,64],[206,71],[208,79],[204,64]], [[183,59],0,0,0,[73,59]], [[194,64],[177,58],[202,67],[191,63]]],
  henchBarkington: [1, [[159,82],[156,83],[155,80],[156,82],[148,82],[156,81]], [[159,82],[156,83],[155,80],[156,82],[148,82],[156,81]], [[153,82],0,0,0,[104,81]], [[156,83],[157,88],[165,101],[153,85]]]
};

let spark = null; // one glowing eye, painted once
function eyeGlow() {
  if (spark) return spark;
  spark = document.createElement("canvas"); spark.width = spark.height = 96;
  const g = spark.getContext("2d"), f = g.createRadialGradient(48, 48, 3, 48, 48, 48);
  f.addColorStop(0, "rgba(255,70,40,0.95)"); f.addColorStop(0.24, "rgba(255,40,20,0.5)"); f.addColorStop(0.42, "rgba(255,30,10,0.13)"); f.addColorStop(0.7, "rgba(255,30,10,0.03)"); f.addColorStop(1, "rgba(255,20,0,0)"); g.fillStyle = f; g.fillRect(0, 0, 96, 96);
  g.fillStyle = "#ff2412"; g.beginPath(); g.ellipse(48, 48, 11, 8.5, 0, 0, 7); g.fill(); g.fillStyle = "#ffe9dc"; g.beginPath(); g.ellipse(48, 47, 5, 3.8, 0, 0, 7); g.fill();
  return spark;
}
// size = how wide the solid red part is
export function redEye(ctx, x, y, size, k = 1) { const w = size * 96 / 22, a = ctx.globalAlpha; ctx.globalAlpha = a * k; ctx.drawImage(eyeGlow(), x - w / 2, y - w / 2, w, w); ctx.globalAlpha = a; }

// Called by drawSpriteFrame() right after it draws somebody, in the same coordinates as the drawing.
export function drawEyes(ctx, sheet, f, dx, dy) {
  let at = 0, size = 11;
  if (EYES[sheet]) { const e = EYES[sheet]; at = (e[Math.round(f.y / 256) + 1] || [])[Math.round(f.x / 256)]; size *= e[0]; }
  if (at) for (let i = 0; i < at.length; i += 2) redEye(ctx, dx + at[i], dy + at[i + 1], size, 0.88 + Math.random() * 0.12);
}

// ---------------------------------------------------------------- waking up
// types from js/entities.js and the sheet they are drawn with
const SHEET_OF = { brute: "henchBrute", ferret: "henchFerret", saboteur: "henchSaboteur", scout: "henchScout", mongrel: "henchMongrel", cricket: "henchCricket", tomcat: "henchTomcat", welderWasp: "henchWelder", toad: "henchToad", mole: "henchMole",
  buzzard: "henchBuzzard", tortoise: "henchTortoise", staticSpider: "henchStatic", chainWolf: "henchWolf", tireBruiser: "henchTire", pollenBeetle: "henchPollen", riotLynx: "henchLynx", drillDrone: "henchDrill", hazmatNewt: "henchNewt",
  greaseRat: "henchGrease", tinPigeon: "henchPigeon", armadillo: "henchArmadillo", tarantula: "henchTarantula", pipeBadger: "henchBadger2" };
const TALK = ["I'm free!", "Woo hoo!", "Thank you!", "My head is my own!", "Yes! YES!", "I'm a baker!", "You woke me up!", "I'm going home!", "Whose gun is this?", "No more Caliban FM!", "Go get him!", "What day is it?"];
const GROUND = 620;

export const FREED = { list: [], run: 0 }; // run = how many this level
let talkAt = 0, talkN = 0;

export const sheetOf = (type) => SHEET_OF[type] || null;
export function countFreed() { FREED.run++; }

// A villain is down, and Caliban lets go of him. Returns false for anything that isn't a citizen (drones, turrets, bugs).
export function wakeUp(en, fx) {
  const sheet = en.skin || SHEET_OF[en.type]; if (!sheet) return false;
  countFreed();
  sound.playWake();
  if (fx) { fx.burstSparks(en.cx, en.y + 10, 16, "#ff3a22"); fx.addShockwave(en.cx, en.y + 12, 60, "#ff4a34"); fx.shake(6, 0.12); }
  const foot = en.y + en.h, flyer = en.type === "tomcat" || en.type === "drillDrone" || en.type === "tinPigeon", now = performance.now();
  let say = null;
  if (now - talkAt > 2600) say = TALK[talkN++ % TALK.length];
  if (say) talkAt = now;
  if (FREED.list.length > 11) FREED.list.shift();
  FREED.list.push({ sheet, x: en.cx, y: foot, floor: flyer || !en.onGround ? GROUND : foot, vy: 0, t: 0, p: 0, boom: null, seed: Math.random() * 90, pace: 300 + Math.random() * 110, scale: (en.drawScale || 0.65) * (en.sz || 1), say });
  return true;
}

// Everybody again, happy and empty handed: assets/freed_cheer.webp, 224 x 240 a drawing, 16 across, 6 drawings each: fist up, jumping, and 4 of running.
const CHEER = ["armadillo", "badger2", "barkington", "boomer", "buzzard", "cricket", "drill", "ferret", "grease", "hound", "lynx", "mole", "mongrel", "newt", "pigeon", "pollen", "saboteur", "scout", "static", "tarantula", "tire", "toad", "tomcat", "tortoise", "welder", "wolf"];
let cheerArt = null;
if (typeof Image !== "undefined") { cheerArt = new Image(); cheerArt.src = "assets/freed_cheer.webp?v=529"; }
// false = no such drawing (or not loaded yet), so use the old one
export function drawCheer(ctx, sheet, pose, scale, tilt = 0) {
  const i = CHEER.indexOf(sheet.slice(5).toLowerCase()); if (i < 0 || !cheerArt || !cheerArt.naturalWidth) return false;
  const n = i * 6 + pose, k = scale / 0.88;
  ctx.save(); ctx.rotate(tilt); ctx.drawImage(cheerArt, (n % 16) * 224, Math.floor(n / 16) * 240, 224, 240, -112 * k, -238 * k, 224 * k, 240 * k); ctx.restore(); return true;
}

// The party: he shakes his head, jumps for joy three times under a burst of confetti, pumps his fist, then runs off to the right.
// q.p = seconds of party so far. It starts when his feet are on the ground.
const SHAKE = 0.32, HOP = 0.4, HOPS = 3, PUMP = 0.75, RUN = SHAKE + HOP * HOPS + PUMP, GONE = RUN + 2.1;
const hopAt = (p) => (p > SHAKE && p < SHAKE + HOP * HOPS ? ((p - SHAKE) % HOP) / HOP : -1);

export function updateFreed(dt) {
  for (const q of FREED.list) {
    q.t += dt;
    if (q.y < q.floor) { q.vy += 1300 * dt; q.y = Math.min(q.floor, q.y + q.vy * dt); if (q.y < q.floor) continue; }
    const before = q.p; q.p += dt;
    if (before < SHAKE && q.p >= SHAKE) { q.boom = q.t; cheer(); }
    if (q.p > RUN) q.x += Math.min(1, (q.p - RUN) / 0.25) * q.pace * dt;
  }
  FREED.list = FREED.list.filter((q) => q.p < GONE && q.t < GONE + 3);
}

let cheerAt = 0;
export function cheer() { const now = performance.now(), full = now - cheerAt > 1400; if (full) cheerAt = now; sound.playFreed(full); } // several at once: one fanfare, the others just chime in

const PAPER = ["#ff5a7a", "#ffd23f", "#4be08a", "#4cc9ff", "#ffffff", "#c58bff", "#ff9f45"];
// Confetti shot up from x,y. Nothing to keep track of: t (seconds) says where every piece is.
export function drawConfetti(ctx, x, y, t, seed = 1, floor = 1e9, n = 26) {
  if (t < 0 || t > 2.2) return;
  ctx.save(); const a0 = ctx.globalAlpha;
  for (let i = 0; i < n; i++) {
    const r = (k) => { const v = Math.sin(seed * 12.9 + i * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); };
    const drag = (1 - Math.exp(-2.6 * t)) / 2.6, vx = (r(1) - 0.5) * 420, vy = -300 - r(2) * 330;
    const px = x + vx * drag + Math.sin(t * 5 + i) * 7, py = Math.min(floor, y + vy * drag + 165 * t * t * (0.7 + r(3) * 0.5));
    ctx.globalAlpha = a0 * Math.min(1, (2.2 - t) / 0.5); ctx.fillStyle = PAPER[i % PAPER.length];
    const w = 5 + r(4) * 4, flat = py >= floor ? 0.35 : Math.abs(Math.cos(t * (7 + r(5) * 7) + i)) * 0.9 + 0.1;
    ctx.save(); ctx.translate(px, py); ctx.rotate(r(6) * 6 + t * (r(7) - 0.5) * 9); ctx.fillRect(-w / 2, -w * 0.4 * flat, w, w * 0.8 * flat); ctx.restore();
  }
  ctx.restore();
}

let halo = null; // soft green light behind a free citizen, painted once
function greenGlow() {
  if (halo) return halo;
  halo = document.createElement("canvas"); halo.width = halo.height = 128;
  const g = halo.getContext("2d"), f = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  f.addColorStop(0, "rgba(150,255,170,0.85)"); f.addColorStop(0.45, "rgba(90,240,130,0.42)"); f.addColorStop(1, "rgba(60,220,110,0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  return halo;
}

export function drawFreed(ctx, assets, time) {
  for (const q of FREED.list) {
    const run = q.p > RUN, h = hopAt(q.p), up = h >= 0 ? Math.sin(h * Math.PI) : 0, tall = 222 * q.scale;
    const fade = Math.min(1, (GONE - q.p) / 0.35), y = q.y - up * 46;
    ctx.save(); ctx.globalAlpha = fade;
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(q.x, q.floor + 2, 22 - up * 8, 4 - up * 1.5, 0, 0, 7); ctx.fill();
    if (q.p > SHAKE) { ctx.globalAlpha = fade * (0.8 + Math.sin(time * 8) * 0.12); ctx.drawImage(greenGlow(), q.x - tall * 0.62, y - tall * 1.12, tall * 1.24, tall * 1.3); ctx.globalAlpha = fade; }
    const frame = run ? `run${Math.floor(q.t * 14) % 6}` : "turn2";
    const land = h >= 0 && (h < 0.1 || h > 0.92), sx = land ? 1.1 : 1 - up * 0.05, sy = land ? 0.88 : 1 + up * 0.07; // squash, then stretch
    ctx.save(); ctx.translate(q.x, y + 3); ctx.scale(sx, sy);
    const tilt = q.p < SHAKE ? Math.sin(q.p * 34) * 0.09 : h >= 0 ? Math.sin((q.p - SHAKE) / HOP * Math.PI) * 0.1 : 0;
    const pumping = !run && h < 0 && q.p > SHAKE, beat = pumping ? Math.abs(Math.sin((q.p - SHAKE - HOP * HOPS) * Math.PI / 0.25)) : 0;
    const pose = run ? 2 + Math.floor((q.p - RUN) * 10) % 4 : h >= 0.12 && h < 0.9 ? 1 : 0;
    if (pumping) ctx.scale(1 - beat * 0.03, 1 + beat * 0.06); // up on his toes with every pump
    if (run) ctx.translate(0, pose % 2 ? -5 * q.scale : 0);
    if (q.p < SHAKE || !drawCheer(ctx, q.sheet, pose, q.scale, tilt)) assets.drawSpriteFrame(ctx, q.sheet, frame, 0, 0, { facing: 1, scale: q.scale, rotation: tilt, alpha: fade, bare: true });
    ctx.restore();
    if (q.t < 0.55) redEye(ctx, q.x, q.y - tall + 14 - q.t * 90, 10, 1 - q.t / 0.55); // the last of the red drifts off
    ctx.restore();
    if (q.boom != null) drawConfetti(ctx, q.bx ?? (q.bx = q.x), q.floor - tall * 0.8, q.t - q.boom, q.seed, q.floor);
  }
}

// The FREE! tag and what they say, drawn on top of everybody
export function drawFreedTalk(ctx, left, right) {
  for (const q of FREED.list) {
    if (q.p < SHAKE) continue;
    const h = hopAt(q.p), top = q.y - 222 * q.scale - (h >= 0 ? Math.sin(h * Math.PI) * 46 : 0), k = Math.min(1, (q.p - SHAKE) / 0.14), fade = Math.min(1, (GONE - q.p) / 0.35);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(q.x, top - 14); ctx.scale(k * (1.35 - 0.35 * Math.min(1, (q.p - SHAKE) / 0.3)), k);
    ctx.fillStyle = "#1fae55"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-39, -12, 78, 24, 12); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-24, 5); ctx.lineTo(-16, -5); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "900 14px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("FREE!", 11, 5); ctx.restore();
    if (q.say && q.p > 0.5 && q.p < RUN + 0.75) balloon(ctx, q.x, top - 38, q.say, 14, left, right);
  }
}

function balloon(ctx, x, y, text, size, left = -1e9, right = 1e9) {
  ctx.save(); ctx.font = `800 ${size}px Inter, sans-serif`; ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 20, h = size + 13;
  const m = Math.max(left + w / 2 + 8, Math.min(right - w / 2 - 8, x)); // stay on the screen
  ctx.fillStyle = "#fffdf4"; ctx.strokeStyle = "#1a1410"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(m - w / 2, y - h, w, h, 9); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y - 1.5); ctx.lineTo(x, y + 8); ctx.lineTo(x + 6, y - 1.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x, y + 8); ctx.lineTo(x + 6, y); ctx.stroke();
  ctx.fillStyle = "#1a1410"; ctx.fillText(text, m, y - h / 2 + size * 0.36); ctx.restore();
}

// ---------------------------------------------------------------- parachutes, for the rides
// Shot down over the city or the harbor? They wake up and a parachute opens.
export function drawChute(ctx, assets, sheet, x, y, t, scale) {
  const open = Math.min(1, t / 0.3), sway = Math.sin(t * 3) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(scale, scale);
  const w = 74 * open, top = -238;
  ctx.strokeStyle = "rgba(240,236,220,0.8)"; ctx.lineWidth = 1.6; ctx.beginPath(); for (const k of [-1, -0.35, 0.35, 1]) { ctx.moveTo(k * w, top + 34); ctx.lineTo(0, -92); } ctx.stroke();
  ["#f3ead2", "#d9583b", "#f3ead2", "#d9583b"].forEach((c, i) => { const a = -1 + i * 0.5; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a * w, top + 34); ctx.quadraticCurveTo(a * w * 0.8, top - 26 * open, 0, top - 30 * open); ctx.quadraticCurveTo((a + 0.5) * w * 0.8, top - 26 * open, (a + 0.5) * w, top + 34); ctx.quadraticCurveTo((a + 0.25) * w, top + 24, a * w, top + 34); ctx.fill(); });
  if (!drawCheer(ctx, sheet, t < 0.4 ? 0 : 1, 0.5)) assets.drawSpriteFrame(ctx, sheet, "turn2", 0, 0, { facing: 1, scale: 0.5, bare: true });
  drawConfetti(ctx, 0, -120, t - 0.25, x % 50, 1e9, 18);
  if (t < 0.5) redEye(ctx, 0, -92 - t * 120, 16, 1 - t * 2);
  ctx.restore();
}
