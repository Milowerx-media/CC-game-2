// RATINI'S RING: a boxing match. Test level, opened by ring.html. Nothing in the main game uses this file yet.
// Tune the fight in ROUNDS, HERO, PUNCH, COMBOS and MOVES. Everything is measured in game units: the ring is 1280 wide, feet stand at FLOOR.
import { hiPic } from "./hires.js?v=580";
import { RES, RATBOX, CAPVIEW } from "./ringart.js?v=1.9";
import { REFS, REFRES } from "./ringref.js?v=1.19";
import { MOUTHS } from "./ringmouths.js?v=1.17";
export const VERSION = "1.24";
export const FLOOR = 575, LEFT = 170, RIGHT = 1110, DEEP = 115;
// Depth: z = -DEEP at the back ropes, +DEEP at the front. DZ = how much closer together things are front to back than side to side.
const TURN = 0.42; // how far round they have to be before you see fronts and backs
const GAPZ = 118, DZ = 200 / GAPZ, floorY = (z) => FLOOR + 2 + z * 0.74, sizeAt = (z) => 1 + z * 0.0012;
export const HERO = { hp: 100, rest: 33, reach: 268, walk: 350, side: 300 };
// k = its letter in COMBOS, wind = energy it costs, hit = when it lands, stun = how long he reels, back = ground taken, guard = how good his guard is against it (0 = goes right under)
export const PUNCH = {
  jab: { k: "J", name: "JAB", dmg: 5, wind: 8, hit: 0.055, end: 0.18, stun: 0.22, back: 20, guard: 1 },
  hook: { k: "H", name: "HOOK", dmg: 11, wind: 18, hit: 0.13, end: 0.33, stun: 0.38, back: 58, guard: 0.75 },
  body: { k: "B", name: "BODY", dmg: 7, wind: 12, hit: 0.085, end: 0.23, stun: 0.32, back: 12, guard: 0.1 },
  upper: { k: "U", name: "UPPERCUT", dmg: 15, wind: 26, hit: 0.17, end: 0.46, stun: 0.5, back: 42, guard: 1.3 }
};
// The last punch of a combo does BONUS times the damage. D = a dodge that made him miss.
export const BONUS = 1.8, COMBOS = [["JJH", "ONE-TWO-THREE!"], ["JBH", "RIB TICKLER!"], ["BBU", "THE ELEVATOR!"], ["JJJU", "CRESTBUSTER!"], ["DU", "BIRD'S REVENGE!"]];
export const ROUNDS = [
  { name: "ROUND 1", sub: "Watch his glove", hp: 115, guard: 0.3, wait: [0.7, 1.3], tell: 1.15, count: 0.8, heroCount: 0.95, mash: 9, moves: ["jab", "jab", "hay"] },
  { name: "ROUND 2", sub: "He cheats", hp: 150, guard: 0.45, wait: [0.5, 1.0], tell: 1, count: 1.25, heroCount: 0.72, mash: 11, moves: ["jab", "hay", "spring", "trip", "jab"], load: "shoe" },
  { name: "ROUND 3", sub: "Red eyes", hp: 180, guard: 0.56, wait: [0.3, 0.65], tell: 0.8, count: 0.8, heroCount: 0.85, mash: 13, red: true, load: "brick", moves: ["combo", "hay", "jab", "spring", "combo"] }
];
// tell = warning time, hit = when it lands after the warning, over = how long he is open afterwards, far = reach
const MOVES = {
  jab: { tell: 0.46, hit: 0.08, end: 0.22, over: 0.4, far: 300, dmg: 12, lunge: 70 },
  hay: { tell: 0.95, hit: 0.13, end: 0.4, over: 1.35, far: 365, dmg: 28, lunge: 130, dodge: true },
  spring: { tell: 0.85, hit: 0.16, end: 0.5, over: 0.8, far: 760, dmg: 22, lunge: 0, dodge: true },
  trip: { tell: 1.05, hit: 0.1, end: 0.5, over: 0.5, far: 9999, dmg: 18, lunge: 0, dodge: true }
};
const SAY = {
  intro: [["RATINI", "You want this radio part? It's my championship belt now. Beat me for it. Which you can't!", "ring_rat_01"], ["CAPTAIN", "Step right up, heavyweight. Let's see what you got!", "cockatoo_miniboss_03"]],
  win: [["RATINI", "I let you win! Everybody saw it! I let him win!", "ring_rat_02"], ["REF", "And the winner is... the bird? Ratini, dude, I'm keeping the money.", "ring_ref_11"]]
};
// Between the rounds: first the Captain's corner, then Ratini's.
const MAD = 8.5; // seconds into the last corner scene when his eyes turn red (on "my head")
const CORNER = {
  1: [{ who: "cap", t: 7.7, say: [["PETRA", "Listen, you need to focus, he's got you on the ropes. Mix it up! Jab, jab, HOOK.", 0, "ring_petra_01"]] }, { who: "rat", prop: "shoe", t: 7.5, say: [["RATINI", "Psst! Gimme the lucky charm.", 0, "ring_rat_03"], ["RATINI", "What? It's for LUCK! You didn't see nothin'!", 3.6, "ring_rat_04"]] }],
  2: [{ who: "cap", t: 7.1, say: [["PETRA", "And when he guards his face, go for the BODY. Keep circling him, or you're gonna circle the drain!", 0, "ring_petra_02"]] }, { who: "rat", prop: "brick", t: 12.6, say: [["RATINI", "The horseshoe's for amateurs. Hand me the BRICK.", 0, "ring_rat_05"], ["RATINI", "Ooh, that's the stuff. That's... wait. My head...", 3.6, "ring_rat_06"], ["RATINI", "CALIBAN SAYS... BREAK THE BIRD.", 9.2, "ring_rat_07"]] }]
};
// Every line has a file name: assets/voices/<name>.mp3. No file yet = just the caption. Drop the file in and it talks. The full list to record is VOICE_SCRIPT_RING.txt
const BARKS = [["ring_ratini_2", "Hold still! I'm trying to be magnificent here!"], ["ring_ratini_4", "I've scraped tougher birds than you off my shoes!"], ["ring_ratini_3", "Hey, they're gonna name a sewer after me. A BIG one!"], ["ring_ratini_10", "When I'm done, they'll be stuffing pillows with you, ya dang Cockatoo!"],
  ["ring_rat_11", "I was trained by the best! Okay, I trained myself. In a mirror!"], ["ring_rat_12", "Float like a butterfly, smell like a rat!"], ["ring_rat_13", "You call that a punch? My grandmother hits harder! That's why she's in jail!"], ["ring_rat_14", "You want this tube? It's vintage! Like me!"], ["ring_rat_15", "I've been thrown out of nicer sewers than this!"]];
const OUCH = [["ring_ratini_5", "Hey! Hey! Watch the lapels! That's imported!"], ["ring_ratini_9", "You missed! Okay, you didn't miss. But it didn't hurt! Okay, it hurt!"], ["ring_ratini_8", "Hey! My voice is NOT squeaky! It's COMMANDING!"],
  ["ring_rat_16", "Ref! He's hitting me! Is he allowed to do that?"], ["ring_rat_17", "Not the whiskers! I just had 'em waxed!"], ["ring_rat_18", "I could do this all day! I mean, I can't. But I could!"]];
const REDEYE = [["ring_rat_19", "Caliban sees you, bird. Through BOTH my eyes."], ["ring_rat_20", "Must. Pluck. Cockatoo."]];
const HURT = [["cockatoo_hurt_02", "Ow! Cheap shot, pal!"], ["cockatoo_hurt_01", "Hey! Watch the crest. It takes two hours to style this!"], ["cockatoo_hurt_05", "Oof! Alright, no more Mr. Nice Bird!"], ["ring_cap_14", "Whoa, that one moved my guts around a bit."]];
const SHRUG = [["ring_cap_16", "Please, that felt like a hug. Hit harder, rat boy."], ["ring_cap_18", "Oh, was that supposed to be a punch? For a minute I thought I was getting a massage."]]; // after a light punch
const CAPTAIN = [["ring_cap_01", "Put your dukes up, Ratini. Higher. Oh wait, that's as high as they go."], ["ring_cap_02", "I've had tougher sparring partners in a birdbath!"], ["ring_cap_03", "You hit like a pigeon. No offense to pigeons."], ["ring_cap_04", "That tube belongs to all of Ellay. Hand it over!"],
  ["ring_cap_11", "Ratini, you give rats an even worse name."], ["ring_cap_15", "I gotta say, you hit like a ferret."], ["ring_cap_17", "Meet Hay and Maker. They wanna have a little chat with you."], ["ring_cap_19", "Ratini, you smell like a microwave sock filled with Blackpaw's poo."]];
const LOADED = [["ring_cap_05", "Nice glove! Does it come in LEGAL?"]], SLIPPED = [["ring_cap_06", "Missed me! It's all in the tail feathers!"]], FLOORED = [["ring_cap_07", "Ding ding! Who ordered the knuckle sandwich?"], ["ring_cap_08", "One small step for a bird, one giant lump for a rat!"]];
const NAPPING = [["ring_cap_09", "Hey, ref! Are you counting or napping?"]], SNAPOUT = [["ring_cap_10", "Snap out of it, Ratini! Fight HIM, not me!"], ["ring_cap_12", "Hey, what's with the red eyes? You got pink eye?"], ["ring_cap_13", "Hey, what's with the red eyes, dude? Does that, like, hurt?"]];
// Petra shouts from the side when something happens in the ring. Not too often: petra() waits 16 seconds between lines and says each one once a round
const PETRA = {
  hurt: [["ring_petra_03", "Ooh, that hurt. I'd say Ratini hits like a girl, but I AM a girl, and I'll break your skull."]], low: [["ring_petra_04", "Captain, you want me to jump in there?"]], down: [["ring_petra_11", "Ow! I can't watch!"], ["ring_petra_04", "Captain, you want me to jump in there?"]],
  cheat: [["ring_petra_05", "Ref! You see this? He's CHEATING!"], ["ring_petra_07", "That was a foul! And I oughta know. My uncle is a FOWL!"]], foul: [["ring_petra_07", "That was a foul! And I oughta know. My uncle is a FOWL!"], ["ring_petra_05", "Ref! You see this? He's CHEATING!"]], nap: [["ring_petra_06", "Hey, ref! What, do you have your head up your shell?"]],
  stare: [["ring_petra_08", "Don't you look at me like that! I will take you out back and rain FIRE on you!"]], idle: [["ring_petra_09", "Captain, this is supposed to be a fight. That means you gotta, like, you know... HIT him!"]], guts: [["ring_petra_10", "Ew! That rearranged his guts a bit!"]], slow: [["ring_petra_12", "Captain, hurry up! I'm getting hungry!"]]
};
// The referee. Slow, sleepy and paid by Ratini. He answers Petra and announces the rounds. ring_ref_n1 to n10 and s2, s3, s5, s8 are his counting (ring.html)
const REFEREE = {
  bell: [["ring_ref_01", "Okay, uh, round one! Keep it clean. Or, like, don't. I already got paid."], ["ring_ref_02", "Round two! I'd hurry up, but... hello? Yeah, I'm a turtle."], ["ring_ref_03", "Round three! Winner gets the tube. Loser gets the mop."]],
  cheat: ["ring_ref_04", "What cheating? I didn't see any cheating. I was blinking. Slowly."], foul: ["ring_ref_05", "Foul? Nah. That's just, like, aggressive hugging."], nap: ["ring_ref_06", "Lady, it's really nice in there. I've got a little couch."],
  down: ["ring_ref_07", "He's down! Stay down, dude, I've got lunch in five."], up: ["ring_ref_08", "He's up? Aw, man. I already put the numbers away."], clang: ["ring_ref_09", "Did that glove just go CLANG? Nope. Totally normal glove sound."], idle: ["ring_ref_10", "Somebody hit somebody! I'm falling asleep over here. More than usual."], hello: ["ring_ref_12", "Hello?"]
};
const HIS = new Set([HURT, SHRUG, CAPTAIN, LOADED, SLIPPED, FLOORED, NAPPING, SNAPOUT]);
// Ratini's art (assets/ratini_foot.webp): which way each drawing looks, where his fists and eyes are inside the 360 x 380 cell. Front fist first.
const RAT = {
  0: { d: 1, f: [320, 190], b: [97, 207], e: [[250, 118], [283, 113]] }, 1: { d: 1, f: [312, 180], b: [92, 188], e: [[247, 107], [280, 103]] },
  2: { d: 1, f: [322, 203], b: [97, 197], e: [[252, 122], [282, 117]] }, 3: { d: 1, f: [312, 207], b: [97, 185], e: [[250, 125], [278, 122]] },
  4: { d: 1, f: [325, 157], b: [95, 137], e: [[235, 120], [263, 115]] }, 5: { d: 1, f: [295, 350], b: [90, 240], e: [[268, 175], [295, 170]] },
  6: { d: -1, f: [82, 145], b: [312, 242], e: [[160, 110], [187, 108]], n: [195, 205] }, 7: { d: 1, f: [246, 186], b: [178, 190], e: [[190, 75], [225, 67]], n: [212, 245] }
};
const pics = {}, done = {};
function pic(n) { // every picture is unpacked once into a canvas, so nothing has to be unpacked again in the middle of a fight
  if (done[n]) return done[n]; if (!pics[n]) { if (n === "ratini_foot.webp") pics[n] = hiPic("assets/" + n); else { pics[n] = new Image(); pics[n].src = "assets/" + n; } } const i = pics[n]; if (!i.complete || !i.naturalWidth) return null;
  const c = document.createElement("canvas"); c.width = c.naturalWidth = i.naturalWidth; c.height = c.naturalHeight = i.naturalHeight; c.q = i.q || 1; c.getContext("2d").drawImage(i, 0, 0); return done[n] = c;
}
const layer = (w, h, f) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; f(x); return c; };
const BACK = "hall_roxy_theater.webp", VIEWS = "ring/captain_views.webp", RATS = "ring/ratini_box.webp", RATC = "ring/ratini_corner.webp", THUG = "ring/corner_thug.webp", PET = "ring/corner_petra.webp", STROLL = "ring/petra_walk.webp", SIT = "ring/corner_captain.webp", YAY = "poses/cockatoo/05_fist_raised_cheer.webp", REF = "ring/referee.webp", LIPS = "ring/mouths.webp?v=1.17";
const CROWD = ["npc_bull", "npc_fox", "npc_dog", "npc_tiger", "npc_flamingo", "npc_raccoon", "npc_cow", "npc_badger", "npc_lion", "npc_sheep", "npc_crow", "npc_robot"].map((n) => n + ".png");
// Petra's poses with a painted talking mouth. ACTS = which one she uses when, in seconds into each line. "corner" = the painting with the towel, close-ups only
const PETS = { "01": "hi/poses/petra/01_hands_on_hips_smirk.webp", "03": "poses/petra/03_decisive_point_call.webp", "06": "hi/poses/petra/06_tap_temple_clever.webp", "09": "poses/petra/09_unimpressed_eye_roll.webp", 12: "hi/poses/petra/12_surprised_gasp_back.webp", 18: "hi/poses/petra/18_beckon_daring_smirk.webp" };
const ACTS = {
  ring_petra_01: [[0, "corner"], [3.9, "18"], [5.5, "corner"]], ring_petra_02: [[0, "06"], [2.1, "18"], [3.6, "01"]], ring_petra_03: [[0, "12"], [2, "09"], [4.4, "01"], [6.2, "03"]], ring_petra_04: [[0, "18"]], ring_petra_05: [[0, "03"]], ring_petra_06: [[0, "03"], [1, "06"]],
  ring_petra_07: [[0, "03"], [1.6, "06"], [3, "01"]], ring_petra_08: [[0, "18"], [2.4, "03"]], ring_petra_09: [[0, "09"], [3, "06"], [4.6, "03"]], ring_petra_10: [[0, "12"]], ring_petra_11: [[0, "12"]], ring_petra_12: [[0, "09"]]
};
// The referee's poses, in seconds into each line
const REFACTS = {
  ring_ref_01: [[0, "stand"], [3.4, "shrug"], [5.2, "talk"]], ring_ref_02: [[0, "call"], [1.3, "talk"], [3, "stand"], [4.4, "shrug"]], ring_ref_03: [[0, "call"], [1.5, "talk"], [3.4, "stand"]], ring_ref_04: [[0, "shrug"], [3.6, "talk"]], ring_ref_05: [[0, "stand"], [2, "shrug"]], ring_ref_06: [[0, "talk"], [2.6, "stand"]],
  ring_ref_07: [[0, "point"], [3, "talk"]], ring_ref_08: [[0, "talk"], [2, "shrug"]], ring_ref_09: [[0, "talk"], [2.5, "shrug"]], ring_ref_10: [[0, "talk"], [2.6, "stand"]], ring_ref_11: [[0, "stand"], [2, "call"], [4, "talk"]], ring_ref_12: [[0, "stand"]]
};
const actOf = (id, t) => { const A = ACTS[id] || REFACTS[id] || [[0, "01"]]; let a = A[0]; for (const q of A) if (t >= q[0]) a = q; return a; };
export const loadAll = () => { const l = [BACK, VIEWS, RATS, RATC, THUG, YAY, REF, LIPS, PET, STROLL, ...Object.values(PETS), SIT, "ratini_foot.webp", "ring/thug.webp", ...CROWD]; return l.filter(pic).length / l.length; };
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l) => l[Math.random() * l.length | 0];
const ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;

// Draws a cut-out in thin slices so the body can bend while the feet stay planted.
function bent(ctx, img, sx, sy, sw, sh, w, h, bend, glow) {
  const n = Math.abs(bend) < 1 ? 1 : 14;
  const go = () => { for (let i = 0; i < n; i++) { const up = 1 - (i + 0.5) / n; ctx.drawImage(img, sx, sy + sh * i / n, sw, sh / n, -w / 2 + bend * up * up, -h + h * i / n, w, h / n + (n > 1 ? 0.7 : 0)); } };
  go(); if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= glow; go(); ctx.restore(); }
}
function glove(ctx, x, y, r, dir, ang = 0, hot = 0, load = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(ang); ctx.lineWidth = r * 0.07; ctx.strokeStyle = "#3b0508";
  ctx.fillStyle = "#e9dcc2"; ctx.beginPath(); ctx.roundRect(-r * 1.22, -r * 0.52, r * 0.62, r * 1.04, r * 0.16); ctx.fill(); ctx.stroke();
  const g = ctx.createRadialGradient(r * 0.1, -r * 0.42, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, "#ff8a74"); g.addColorStop(0.35, "#d3202a"); g.addColorStop(1, "#6d0a12");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.84, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.5, r * 0.52, r * 0.27, -0.25, 0, 7); ctx.fill(); ctx.stroke();
  if (load) { ctx.save(); ctx.globalAlpha = 0.8; ctx.translate(r * 0.22, r * 0.18); ctx.rotate(Math.PI / 2); prop(ctx, load, r * 0.4); ctx.restore(); }
  if (hot > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = hot; ctx.fillStyle = "#ff5a2a"; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, 7); ctx.fill(); }
  ctx.restore();
}

// What he hides in his glove. s = size.
export function prop(ctx, kind, s) {
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (kind === "shoe") {
    const path = () => { ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.75); ctx.bezierCurveTo(-s * 1.05, -s * 0.2, -s * 0.75, -s * 0.85, 0, -s * 0.85); ctx.bezierCurveTo(s * 0.75, -s * 0.85, s * 1.05, -s * 0.2, s * 0.55, s * 0.75); };
    path(); ctx.strokeStyle = "#1d1a1c"; ctx.lineWidth = s * 0.52; ctx.stroke(); const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, "#eef2f5"); g.addColorStop(0.45, "#8d979f"); g.addColorStop(1, "#4b5157"); path(); ctx.strokeStyle = g; ctx.lineWidth = s * 0.4; ctx.stroke();
    ctx.fillStyle = "#23262a"; for (const [x, y] of [[-0.68, 0.3], [-0.76, -0.15], [-0.5, -TURN], [0.5, -TURN], [0.76, -0.15], [0.68, 0.3]]) { ctx.beginPath(); ctx.arc(x * s, y * s, s * 0.07, 0, 7); ctx.fill(); }
  } else {
    const g = ctx.createLinearGradient(0, -s * 0.6, 0, s * 0.6); g.addColorStop(0, "#d9785a"); g.addColorStop(0.3, "#b4482f"); g.addColorStop(1, "#7a2a1b"); ctx.fillStyle = g; ctx.strokeStyle = "#2b0f0a"; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(-s * 1.05, -s * 0.45); ctx.lineTo(-s * 0.8, -s * 0.7); ctx.lineTo(s * 1.1, -s * 0.7); ctx.lineTo(s * 1.1, s * 0.25); ctx.lineTo(s * 0.88, s * 0.5); ctx.lineTo(-s * 1.05, s * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 1.05, -s * 0.45); ctx.lineTo(s * 0.88, -s * 0.45); ctx.lineTo(s * 0.88, s * 0.5); ctx.moveTo(s * 0.88, -s * 0.45); ctx.lineTo(s * 1.1, -s * 0.7); ctx.stroke();
    ctx.fillStyle = "rgba(50,15,8,.4)"; for (const [x, y, q] of [[-0.6, 0, 0.09], [-0.1, 0.25, 0.07], [0.35, -0.12, 0.1], [0.6, 0.3, 0.06], [-0.75, 0.3, 0.06], [0.05, -0.2, 0.05]]) { ctx.beginPath(); ctx.arc(x * s, y * s, q * s, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
// Where the legs come off the body, in game units: [hip height, where to split left leg from right leg, height of the crotch, or 0 where his tail covers it]. Only poses that stand on both feet.
const LEGS_RAT = { hit: [-92, -18, -77], gut: [-78, 8, -67], dizzy: [-56, -4, -56], swing: [-78, 0, -66], Fhit: [-88, 0, -73], Bhit: [-84, -5, 0], guard: [-92, 2, -69], block: [-92, 5, -70], jab: [-92, 2, -70], wind: [-92, -2, -69], Fguard: [-88, 17, -69], Fblock: [-88, 13, -63], Fpunch: [-88, 10, -70], Bguard: [-88, -9, 0], Bblock: [-84, -14, 0], Bpunch: [-88, 4, 0] };
const LEGS_CAP = { guard: [-132, -6, -108], block: [-132, -7, -102], jab: [-132, 0, -103], Fguard: [-136, 1, -111], Fblock: [-136, -2, -108], Fpunch: [-136, 0, -112], Bguard: [-132, -4, -98], Bblock: [-128, 2, -97], Bpunch: [-128, -4, -103] };
const STRIDE = 30; // how far a foot swings each way
// One foot of a walk. ph 0 to 0.5 = on the floor, sliding back under him at exactly the speed he moves. 0.5 to 1 = in the air, coming forward.
function foot(ph, g) { ph = ((ph % 1) + 1) % 1; const air = ph > 0.5, q = air ? (ph - 0.5) * 2 : ph * 2, sw = air ? -Math.cos(q * Math.PI) : 1 - 2 * q; return { x: g.x * sw * STRIDE * g.a, y: g.z * sw * STRIDE * 0.55 * g.a - (air ? Math.sin(q * Math.PI) * 24 * g.a : 0) }; }
// Draws a packed pose with the spot between the feet at 0,0. sq squashes it, bend leans it, walk = { legs, x, z, a, ph } steps the feet.
// The picture with the mouth of this moment laid over it (lvl 0 as painted, 1 half open, 2 open). m = the pose inside a sheet, or nothing for a whole picture
const spoken = new Map();
function talkPic(img, m, name, lvl) {
  const M = MOUTHS[name], lips = pic(LIPS); if (!lvl || lvl < 1 || !M || !img || !lips) return [img, m];
  const id = name + lvl; let c = spoken.get(id);
  if (!c) {
    c = document.createElement("canvas"); c.width = m ? m.w : img.naturalWidth || img.width; c.height = m ? m.h : img.naturalHeight || img.height;
    const g = c.getContext("2d"), [x0, y0, x1, y1] = M.at, [px, py] = M.p[lvl - 1], w = x1 - x0, h = y1 - y0;
    if (m) g.drawImage(img, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h); else g.drawImage(img, 0, 0);
    g.clearRect(x0, y0, w, h); g.drawImage(lips, px, py, w, h, x0, y0, w, h); c.naturalWidth = c.width; c.naturalHeight = c.height; spoken.set(id, c);
  }
  return [c, m && { ...m, x: 0, y: 0 }];
}
// From behind you can't see a mouth: little lines beside the head show who is talking
function chat(ctx, lvl, y) {
  if (lvl < 1) return; ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const s of [-1, 1]) for (const a of [-0.5, 0, 0.5]) { const c = Math.cos(a) * s, q = Math.sin(a), r = 66 + lvl * 5; ctx.beginPath(); ctx.moveTo(c * r, y + q * r); ctx.lineTo(c * (r + 9 + lvl * 6), y + q * (r + 9 + lvl * 6)); ctx.stroke(); }
  ctx.restore();
}
function pose(ctx, img, m, bend, sq, glow, walk) {
  const w = m.w / RES, h = m.h / RES * sq, top = m.oy * sq, H = -m.oy, lean = (y) => bend * clamp(-y / (H * sq), 0, 1.1) ** 2;
  const legs = walk && walk.legs && walk.a > 0.04 ? walk.legs : null, hip = legs ? legs[0] * sq : 0, bob = legs ? -Math.abs(Math.sin(walk.ph * Math.PI * 2)) * (walk.bob || 5) * walk.a : 0;
  // copies the band between y0 and y1 of the drawing (only x0 to x1), moved by dx and stretched to end at t0 and t1
  const band = (y0, y1, t0, t1, dx, x0, x1) => { const sy = (y0 - top) / h * m.h, sh = (y1 - y0) / h * m.h, a = Math.max(m.ox, x0), b = Math.min(m.ox + w, x1); if (b > a && sh > 0) ctx.drawImage(img, m.x + (a - m.ox) * RES, m.y + sy, (b - a) * RES, sh, a + dx, t0, b - a, t1 - t0 + 0.7); };
  const go = () => {
    const end = legs ? hip + 10 : top + h, n = Math.abs(bend) < 1 ? 1 : 14;
    if (legs && legs[2]) band(hip, legs[2] * sq + 5, hip + bob, legs[2] * sq + 5 + bob * 0.7, lean(hip) * 0.85, legs[1] - 34, legs[1] + 34); // a patch of the trousers stays behind the legs, so no hole opens between them
    if (legs && !legs[2]) band(hip, hip * 0.7, hip + bob, hip * 0.7 + bob, -32, legs[1] + 18, legs[1] + 50); // from behind the tail is in the way: borrow a piece of trouser leg
    if (legs) for (const i of [0, 1]) {
      const f = foot(walk.ph + i * 0.5, walk), x0 = i ? legs[1] : -1e4, x1 = i ? 1e4 : legs[1], bot = top + h, boot = hip * 0.3, A = lean(hip), c = (f.x - A) / (boot - hip), d = (boot + f.y - hip - bob) / (boot - hip);
      ctx.save(); ctx.transform(1, 0, c, d, A - c * hip, hip + bob - d * hip); band(hip, boot + 1, hip, boot + 1, 0, x0, x1); ctx.restore(); // the leg leans and shortens in one smooth piece
      band(boot, bot, boot + f.y, bot + f.y, f.x, x0, x1); // the boot itself stays stiff
    }
    for (let i = 0; i < n; i++) { const y0 = top + (end - top) * i / n, y1 = top + (end - top) * (i + 1) / n; band(y0, y1, y0 + bob, y1 + bob, lean(y0), -1e4, 1e4); }
  };
  go(); if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= glow; go(); ctx.restore(); }
}

export class Ring {
  constructor(hooks) { this.h = hooks; this.round = 0; this.time = 0; this.bits = []; this.words = []; this.shake = 0; this.stop = 0; this.cam = 640; this.reset(); this.mode = "title"; }
  lips(who) { return this.h.mouth ? this.h.mouth(who) : 0; } // -1 somebody else is talking, 0 shut, 1 half open, 2 open
  reset() { this.queue = []; this.napDue = false; this.refSay = null; this.yawn = 0; this.rf = { x: 1010, side: 1, v: 0 }; this.after = null; this.pet = null; this.shouted = new Set();
    const r = this.rule = ROUNDS[this.round];
    this.dir = 1; this.key = null; this.sideV = 1; this.slide = 0; this.hero = { x: 450, z: 0, mx: 0, mz: 0, step: 0, hp: HERO.hp, wind: 100, st: "idle", t: 0, downs: 0, flash: 0, bend: 0, combo: 0, chain: "", chainT: 0 };
    this.rat = { x: 830, z: 0, hp: r.hp * (this.ease ?? 1), max: r.hp * (this.ease ?? 1), st: "idle", t: 0, wait: 1.6, downs: 0, flash: 0, bend: 0, side: 0, left: 0, step: 0, load: r.load || null };
    this.count = 0; this.countT = 0; this.mash = 0; this.held = { jab: 0, hook: 0, body: 0, upper: 0, dodge: 0 };
  }
  start() { this.reset(); if (this.round === 0) this.talk(SAY.intro, () => this.bell()); else this.bell(); }
  corner() { this.h.round && this.h.round(this.round); this.reset(); this.mode = "corner"; this.shots = CORNER[this.round].slice(); this.shot = null; this.nextShot(); }
  edge() { return this.left ?? -200; } // the left edge of the picture
  busy() { return Boolean((this.pet && this.pet.line) || (this.h.talking && this.h.talking())); } // somebody is in the middle of a line (the last third of a second doesn't count, so the next one may come in right on top of it)
  // Everybody waits for his turn. A line that had to wait too long is dropped, never cut
  speak(who, text, id, at = 0, hold = 8) {
    if (this.busy() || (this.h.counting && this.h.counting()) || this.time < at || this.queue.length) { if (this.queue.length < 3) this.queue.push({ who, text, id, at, until: Math.max(this.time, at) + hold }); return; }
    this.sayNow(who, text, id);
  }
  sayNow(who, text, id) {
    this.quiet = Math.max(this.quiet || 0, this.time + 6); if (who === "REF") this.refSay = { id, at: this.time };
    if (who === "PETRA") { const q = this.pet; this.pet = { x: q ? q.x : this.edge() - 120, way: q ? q.way : 0, id, at: this.time, line: [who, text, id] }; return; } // she says it when she gets to the ropes
    this.h.say(who, text, id);
  }
  turns() { this.queue = this.queue.filter((q) => this.time < q.until); const q = this.queue[0]; if (q && this.time >= q.at && !this.busy() && !(this.h.counting && this.h.counting())) { this.queue.shift(); this.sayNow(q.who, q.text, q.id); } }
  nextShot() { this.h.say(null); this.shot = this.shots.shift(); if (!this.shot) { this.bell(); return; } this.st = 0; this.said = -1; this.clank = false; this.h.sfx("tick"); }
  cornerRun(dt, inp) {
    const S = this.shot, was = this.st; this.st += dt; const n = S.say.filter((l) => (l[2] || 0) <= this.st).length - 1; if (n > this.said) { this.said = n; this.h.say(S.say[n][0], S.say[n][1], S.say[n][3], true); }
    if (S.prop && !this.clank && this.st >= 2.55) { this.clank = true; this.h.sfx("clank"); this.shake = 9; }
    if (S.prop === "brick" && was < MAD && this.st >= MAD) { this.h.sfx("warn"); this.shake = 14; }
    const skip = this.st > 0.35 && (inp.jab || inp.hook || inp.dodge); if (skip && this.h.skip) this.h.skip();
    if (skip || (this.st > S.t && !(this.h.talking && this.h.talking() && this.st < S.t + 8))) this.nextShot();
  }
  bell() { this.mode = "fight"; this.bellAt = this.swungAt = this.time; this.h.card(this.rule.name, this.rule.sub, 1.5); this.h.sfx("bell"); const l = REFEREE.bell[this.round]; this.quiet = this.time + 5; this.speak("REF", l[1], l[0]); }
  talk(lines, then) { this.mode = "talk"; this.lines = lines.slice(); this.then = then; this.next(); }
  next() { this.lineT = 0; const l = this.lines.shift(); if (!l) { this.h.say(null); const f = this.then; this.then = null; f && f(); return; } this.line = l[0]; if (l[0] === "REF") this.refSay = { id: l[2], at: this.time }; this.h.say(l[0], l[1], l[2], true); }
  word(s, x, y, c = "#fff", k = 1) { this.words.push({ s, x, y, c, k, t: 0 }); }
  burst(x, y, n, c) { for (let i = 0; i < n; i++) this.bits.push({ x, y, vx: rnd(-420, 420), vy: rnd(-520, 80), t: 0, life: rnd(0.3, 0.7), c, r: rnd(3, 8) }); }
  // Whoever takes a punch keeps quiet while it lasts (a line he had already started is finished). What he has to say about it comes afterwards
  struck(o, who, big, list) {
    o.hitAt = this.time; if (list) this.after = { o, list, until: this.time + 7 };
  }
  afterwards() {
    const a = this.after; if (!a) return; if (this.time > a.until) { this.after = null; return; }
    if (this.time - a.o.hitAt < 1.1 || a.o.st === "hurt" || a.o.st === "down" || this.time < (this.quiet || 0) - 3 || (this.h.talking && this.h.talking())) return; this.after = null; this.quiet = 0; this.bark(a.list);
  }
  bark(list) { // one line at a time, never the same one twice before the others had their turn
    if (this.time < (this.quiet || 0) || (list !== FLOORED && this.busy())) return; this.quiet = this.time + 7;
    this.used = this.used || new Set(); let left = list.filter((l) => !this.used.has(l[1])); if (!left.length) { for (const l of list) this.used.delete(l[1]); left = list; }
    const o = HIS.has(list) ? this.hero : this.rat; if (this.mode === "fight" && (this.time - (o.hitAt ?? -9) < 1.1 || o.st === "hurt")) { this.quiet = 0; return; } // not while he is being punched
    const l = pick(left); this.used.add(l[1]); this.speak(HIS.has(list) ? "CAPTAIN" : "RATINI", l[1], l[0]);
  }
  ref(what, chance = 1, now = false) {
    const l = REFEREE[what]; if (this.shouted.has(l[0]) || Math.random() > chance || (!now && (this.time < (this.quiet || 0) - 4 || (this.h.talking && this.h.talking())))) return false;
    this.shouted.add(l[0]); this.speak("REF", l[1], l[0]); return true;
  }
  petra(what, chance = 1, now = false) { // now = she may cut in on somebody
    if (Math.random() > chance || this.time < (this.petraT || 0) || (!now && (this.time < (this.quiet || 0) - 4 || (this.h.talking && this.h.talking())))) return false;
    const l = PETRA[what].find((q) => !this.shouted.has(q[0])); if (!l) return false;
    this.shouted.add(l[0]); this.petraT = this.time + 16; this.quiet = this.time + 7; this.speak("PETRA", l[1], l[0]);
    const a = REFEREE[l[0] === "ring_petra_05" ? "cheat" : l[0] === "ring_petra_07" ? "foul" : what === "nap" ? "nap" : ""]; if (a) this.speak("REF", a[1], a[0], this.time + 0.5, 12); return true;
  }
  chatter() { // a bit of trash talk whenever it has been quiet
    if (this.time - this.swungAt > 7 && (this.petra("idle") || (this.time - this.swungAt > 16 && (this.ref("idle") || this.ref("hello"))))) return; if (this.time - this.bellAt > 60 && this.petra("slow")) return;
    if (this.time < (this.quiet || 0) + 2.5) return; if (this.rule.red && this.petra("stare", 0.35)) return; this.turnTo = !this.turnTo;
    this.bark(this.turnTo ? (this.rule.red ? REDEYE : BARKS) : this.rule.red && Math.random() < 0.6 ? SNAPOUT : this.rat.load && Math.random() < 0.4 ? LOADED : CAPTAIN);
  }

  update(dt, inp) {
    this.time += dt; this.shake = Math.max(0, this.shake - dt * 40);
    for (const b of this.bits) { b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } this.bits = this.bits.filter((b) => b.t < b.life);
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < 0.9);
    if (this.drop) { const d = this.drop; d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += dt * 9; if (d.y > 900) this.drop = null; }
    if (this.stop > 0) { this.stop -= dt; return; }
    if (["fight", "ratDown", "heroDown", "flee"].includes(this.mode)) { this.turns(); if (this.mode === "fight") this.afterwards(); } this.refWalk(dt);
    this.petraWalks(dt);
    const H = this.hero, R = this.rat;
    for (const o of [H, R]) { o.flash = Math.max(0, o.flash - dt * 5); o.t += dt; }
    if (this.mode === "talk") { this.lineT = (this.lineT || 0) + dt; if (inp.jab || inp.hook || inp.dodge || inp.body || inp.upper) { if (this.h.skip) this.h.skip(); this.next(); } else if (this.lineT > 0.5 && this.h.finished && this.h.finished()) this.next(); }
    else if (this.mode === "corner") this.cornerRun(dt, inp);
    else if (this.mode === "fight") { this.heroMove(dt, inp); this.ratMove(dt); if (this.mode === "fight") this.apart(dt); this.steps(dt); if (this.mode === "fight") this.chatter(); }
    else if (this.mode === "heroDown") this.heroDown(dt, inp);
    else if (this.mode === "ratDown") { this.heroMove(dt, inp); H.x = this.dir > 0 ? Math.min(H.x, R.x - 240) : Math.max(H.x, R.x + 240); H.x = clamp(H.x, LEFT, RIGHT); H.z = clamp(H.z, -DEEP, DEEP); this.steps(dt); this.ratDown(dt); }
    else if (this.mode === "flee") { R.x += 330 * dt * this.dir; R.bend = 0; this.steps(dt); if (R.t > 2.6 && !this.busy()) { this.mode = "won"; this.h.won(); } }
    this.sideV += (this.dir - this.sideV) * Math.min(1, dt * 11);
    const mid = (H.x + (this.mode === "flee" || this.mode === "won" ? H.x + 200 * this.dir : R.x)) / 2; this.cam += (mid - this.cam) * Math.min(1, dt * 4);
  }
  // A quick turn whenever somebody shows another side of himself
  // How far each of them really moved, so the feet never skate. Turning on the spot takes a few small steps too
  steps(dt) {
    for (const o of [this.hero, this.rat]) {
      const dx = o.x - (o.px ?? o.x), dz = (o.z - (o.pz ?? o.z)) * 0.74 / 0.55; o.px = o.x; o.pz = o.z; const q = Math.min(1, dt * 14); o.vx = (o.vx || 0) + (dx / dt - (o.vx || 0)) * q; o.vz = (o.vz || 0) + (dz / dt - (o.vz || 0)) * q;
      const v = Math.hypot(o.vx, o.vz), turn = (this.spin || 0) * 90, want = v > 22 || turn > 5 ? Math.min(1, (o === this.rat ? 0.68 : 0.45) + v / 220) : 0; /* short legs need bigger steps to be seen */ o.gait = (o.gait || 0) + (want - (o.gait || 0)) * Math.min(1, dt * 12); if (o.gait < 0.03 && !want) o.ph = 0;
      o.ph = (o.ph || 0) + Math.min(5, Math.max(v, turn) / (4 * STRIDE * Math.max(0.45, o.gait))) * dt; if (v > 1) { o.ux = o.vx / v; o.uz = o.vz / v; }
    }
  }
  walk(o, table, n, mir) { return { legs: table[n], x: (o.ux || 0) * mir, z: o.uz || 0, a: o.gait || 0, ph: o.ph || 0 }; }
  turn(dt) { const u = this.depth(), v = Math.abs(u) > TURN + (this.view ? -0.06 : 0.02) ? Math.sign(u) : 0; if (v !== this.view) { this.view = v; this.spin = 1; } this.spin = Math.max(0, (this.spin || 0) - dt * 9); }
  depth() { const H = this.hero, R = this.rat; return (R.z - H.z) * DZ / Math.max(1, this.gap()); } // +1 = Ratini is between the Captain and us, -1 = the Captain is, 0 = side on
  orbit(a, share) { // they turn around the spot between them; when he is busy swinging only the Captain moves
    const H = this.hero, R = this.rat, w = share ?? (R.st === "idle" || R.st === "hurt" ? 0.35 : 0), c = Math.cos(a), q = Math.sin(a), dx = H.x - R.x, dz = (H.z - R.z) * DZ, cx = R.x + dx * w, cz = R.z + (H.z - R.z) * w, nx = dx * c - dz * q, nz = (dx * q + dz * c) / DZ;
    H.x = cx + nx * (1 - w); H.z = cz + nz * (1 - w); R.x = cx - nx * w; R.z = cz - nz * w;
  }
  gap() { const H = this.hero, R = this.rat; return Math.hypot(R.x - H.x, (R.z - H.z) * DZ); }
  apart(dt) {
    this.turn(dt);
    const H = this.hero, R = this.rat, inside = (o) => { o.x = clamp(o.x, LEFT, RIGHT); o.z = clamp(o.z, -DEEP, DEEP); };
    // Side on is where punches look best: they turn that way by themselves, fast when somebody swings, not at all while you are circling
    const deep = Math.abs(this.depth()) > TURN, busy = !deep && (PUNCH[H.st] || R.st === "strike"), flat = Math.abs(R.x - H.x);
    if (busy && R.st !== "tell" && (Math.abs(R.z - H.z) > 4 || flat < 190)) {
      const q = Math.min(1, dt * (busy ? 11 : deep ? 0.35 : 1.8)), mid = (H.z + R.z) / 2, cx = (H.x + R.x) / 2; H.z += (mid - H.z) * q; R.z += (mid - R.z) * q;
      if (flat < 200) { const n = flat + (204 - flat) * q; H.x = cx - this.dir * n / 2; R.x = cx + this.dir * n / 2; }
    }
    inside(H); inside(R); let g = this.gap();
    if (g < 200) { // walking into Ratini shoves him, whichever side you come from. He can only move the Captain by landing a punch
      const dx = g < 1 ? this.dir : (R.x - H.x) / g, dz = g < 1 ? 0 : (R.z - H.z) / g; R.x = H.x + dx * 200; R.z = H.z + dz * GAPZ; inside(R); g = this.gap(); if (g < 199) { H.x = R.x - dx * 200; H.z = R.z - dz * GAPZ; inside(H); }
    }
    if (Math.abs(R.x - H.x) > 24) this.dir = R.x > H.x ? 1 : -1;
  }

  heroMove(dt, inp) {
    const H = this.hero, down = Boolean(inp.block), free = H.st === "idle" || H.st === "block";
    if (H.chain && (H.chainT -= dt) <= 0) H.chain = "";
    H.wind = Math.min(100, H.wind + (H.st === "idle" ? HERO.rest : H.st === "block" ? 14 : 6) * dt);
    for (const k of ["jab", "hook", "body", "upper", "dodge"]) { if (inp[k]) this.held[k] = 0.16; else this.held[k] -= dt; } // a press just before you are free still counts
    if (free) {
      if (this.held.dodge > 0) { this.held.dodge = 0; H.st = "dodge"; H.t = 0; H.roll = (inp.down ? 1 : 0) - (inp.up ? 1 : 0); this.h.sfx("whoosh"); }
      else if (this.held.upper > 0) this.swing("upper"); else if (this.held.body > 0) this.swing("body");
      else if (this.held.hook > 0) this.swing(down ? "upper" : "hook"); else if (this.held.jab > 0) this.swing(down ? "body" : "jab");
      else {
        const mx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), mz = (inp.down ? 1 : 0) - (inp.up ? 1 : 0), v = (inp.block ? 0.6 : 1) * (mx && mz ? 0.8 : 1);
        // Split the stick: toward or away from Ratini is walking, across him is circling, and you keep circling the same way for as long as you hold it
        const u = this.depth(), deep = Math.abs(u) > 0.7, key = `${mx},${mz}`; if (this.key !== key) { this.key = key; H.deep = deep; H.orb = deep ? mx * Math.sign(u) : -mz * this.dir; }
        const walk = H.deep ? mz : mx; H.st = inp.block ? "block" : "idle"; H.mx = mx; H.mz = mz; H.pushing = walk * (H.deep ? u : this.dir) > 0;
        if (this.mode === "fight" && this.gap() < 420) { if (H.orb) this.orbit(H.orb * 2.7 * v * dt); if (walk && !(H.orb && this.key.includes("0"))) this.along(H, HERO.walk * v * dt * (H.pushing ? 1 : -1)); } else { H.x += mx * HERO.walk * v * dt; H.z += mz * HERO.side * v * dt; }
        if (mx || mz) H.step += dt * 9;
      }
    } else if (PUNCH[H.st]) { H.mz = H.mx = H.orb = 0; this.key = null;
      const hit = PUNCH[H.st].hit, end = PUNCH[H.st].end * (H.tired ? 1.5 : 1);
      if (!H.landed && H.t >= hit) { H.landed = true; this.heroHits(H.st); }
      if (H.t > end) { H.st = "idle"; H.t = 0; }
    } else if (H.st === "dodge") { this.key = null; if (H.roll) H.z += H.roll * 250 * dt; H.x -= this.dir * Math.cos(clamp(H.t / 0.38, 0, 1) * Math.PI) * 260 * dt; if (H.t > 0.38) { H.st = "idle"; H.t = 0; } }
    else if (H.st === "hurt" && H.t > 0.24) { H.st = "idle"; H.t = 0; }
  }
  swing(kind) { this.swungAt = this.time;
    const H = this.hero, cost = PUNCH[kind].wind;
    this.held.jab = this.held.hook = this.held.body = this.held.upper = 0; H.st = kind; H.t = 0; H.landed = false; H.tired = H.wind < cost; H.wind = Math.max(0, H.wind - cost); this.h.sfx("whoosh");
    if (H.tired) this.word("TIRED!", H.x, 210, "#ffd27a", 0.7);
  }
  heroHits(kind) {
    const H = this.hero, R = this.rat, P = this.rule, U = PUNCH[kind], big = kind === "hook" || kind === "upper"; if (this.mode !== "fight") { if (++this.show === 4) { this.word("SHOW-OFF!", H.x, 200, "#ffd34d"); this.h.cheer(0.7); } return; } // shadow boxing while Ratini is on the floor
    const D = this.dir; if (this.gap() > HERO.reach + (big ? 12 : 0)) return;
    const open = R.st === "dizzy" || R.st === "strike", warn = R.st === "tell", y = FLOOR - (kind === "body" ? 165 : 235);
    if (R.st === "idle" && Math.random() < P.guard * U.guard * (H.chain ? 0.4 : 1) + (R.blocked ? -0.25 : 0)) {
      R.blocked = true; R.guardT = 0.25; H.chain = ""; this.h.sfx("block"); this.word("BLOCKED", R.x - 60, y - 80, "#c9d6e6", 0.7); this.burst(R.x - 85 * D, y, 4, "#cfd8e3"); R.x += 14 * D; if (Math.random() < 0.5) R.wait = Math.min(R.wait, 0.12); return;
    }
    R.blocked = false;
    // combos: does this punch carry on the one you started?
    const seq = H.chain + U.k, go = COMBOS.some(([c]) => c.startsWith(seq)); H.chain = go ? seq : U.k; H.chainT = 0.85; const done = COMBOS.find(([c]) => c === H.chain);
    const d = U.dmg * (H.tired ? 0.45 : 1) * (open ? 1.5 : warn ? 1.35 : 1) * (done ? BONUS : 1); R.hp -= d;
    const back = done ? 92 : U.back; this.along(R, back); this.along(H, back * 0.8); // every punch that lands takes ground
    const rope = D > 0 ? RIGHT - R.x : R.x - LEFT; if (rope < 30 && !R.roped) { R.roped = true; if (!done) this.word("ON THE ROPES!", R.x - 60, 150, "#ffd34d"); this.shake = 10; } if (rope > 120) R.roped = false;
    R.flash = 1; R.how = kind; R.bend = kind === "body" ? -46 : kind === "jab" ? 26 : 62; H.combo++; this.stop = done ? 0.11 : big ? 0.05 : 0.02; this.shake = done ? 22 : big ? 12 : 5;
    this.h.sfx(big || done ? "hook" : "jab"); this.burst(R.x - 70 * D, y, done ? 30 : big ? 14 : 6, open || done ? "#ffd34d" : "#fff");
    if (R.st !== "dizzy") R.mad = (R.mad || 0) + (go ? 0.5 : 1); // the same punch over and over makes him swing back, and you can't stop that one. Combos keep him busy
    if (done) {
      if (done[0].includes("B") && R.hp > 0) this.petra("guts", 0.6);
      H.chain = ""; this.word(done[1], (H.x + R.x) / 2, 130, "#ffd34d", 1.5); this.h.cheer(0.8); if (R.st !== "dizzy") this.hurtRat(0.7); R.mad = 0; R.armor = false;
      if (R.load) { this.drop = { kind: R.load, x: R.x - 60 * D, y: FLOOR - 250, vx: 260 * D, vy: -620, a: 0 }; this.word(R.load === "shoe" ? "THE HORSESHOE'S OUT!" : "THE BRICK'S OUT!", R.x, 215, "#8df0c0", 0.85); this.h.sfx("clank"); R.load = null; }
      else if (H.chain === "" && done[0] === "JJH" && R.hp > 0 && this.time > (this.quiet || 0) && !(this.h.talking && this.h.talking())) { this.quiet = this.time + 7; this.speak("CAPTAIN", "Three-piece combo, extra crispy!", "cockatoo_combo_02"); }
    }
    else if (warn && R.move !== "hay" && !R.armor && !P.red) { this.word("COUNTER!", R.x - 30, y - 110, "#ffd34d"); this.hurtRat(0.45); R.wait = Math.max(R.wait, 0.4); }
    else if (R.st === "idle" || R.st === "hurt") this.hurtRat(U.stun + (go ? 0.14 : 0));
    else if (R.st === "dizzy") { R.shook = 0.18; this.word(big ? "POW!" : "BAP!", R.x - 40 + rnd(-40, 40), y - 90, "#ffd34d", big ? 1.2 : 0.8); }
    if (R.hp <= 0) return this.floorRat();
    this.struck(R, "RATINI", big || done, R.hp < R.max * 0.75 && !P.red && Math.random() < 0.3 ? OUCH : null);
  }
  along(o, d) { const H = this.hero, R = this.rat, g = Math.max(1, this.gap()); o.x += d * (R.x - H.x) / g; o.z += d * (R.z - H.z) * DZ / g / DZ; }
  hurtRat(t) { const R = this.rat; R.st = "hurt"; R.t = 0; R.stun = t; this.along(R, 16); }

  ratMove(dt) {
    const R = this.rat, H = this.hero, P = this.rule, gap = this.gap(), D = this.dir; R.bend *= Math.exp(-dt * 9); R.guardT = (R.guardT || 0) - dt; R.shook = (R.shook || 0) - dt;
    const M = MOVES[R.move]; if (R.st === "idle" || R.st === "hurt") R.wait -= dt;
    if (R.st === "idle") {
      // he circles you too, so you see him from all sides
      R.circT = (R.circT ?? 1) - dt; if (R.circT <= 0) { R.circ = R.circ ? 0 : pick([-1, 1]); R.circT = R.circ ? rnd(0.7, 1.5) : rnd(0.5, 1.4); } if (R.circ && !H.orb && gap < 330 && !PUNCH[H.st]) this.orbit(R.circ * (P.red ? 1.7 : 1.15) * dt, 1);
      const want = 238 + Math.sin(this.time * 1.3) * 34; if (!H.orb && !R.circ && Math.abs(this.depth()) < TURN) R.z += clamp(H.z + Math.sin(this.time * 0.8) * 26 - R.z, -1, 1) * (P.red ? 120 : 80) * dt; if (!H.pushing || gap > want) this.along(R, clamp(want - gap, -1, 1) * Math.min(1, Math.abs(want - gap) / 30) * (P.red ? 250 : 175) * dt);
      if (R.wait <= 0 && gap < 420) this.begin(R.left > 0 ? "jab" : pick(P.moves));
    } else if (R.st === "hurt") { if (R.t > R.stun) { R.st = "idle"; R.t = 0; R.left = 0; if (R.mad >= 3) { R.mad = 0; R.armor = true; this.begin(pick(P.moves)); } } }
    else if (R.st === "tell") {
      if (R.move !== "spring" && R.move !== "trip" && gap > 250) this.along(R, -160 * dt);
      if (R.t < M.tell * P.tell * 0.6) { R.aim = H.z; R.aimX = H.x; if (R.move !== "trip" && !H.mz && Math.abs(this.depth()) < TURN) R.z += clamp(H.z - R.z, -1, 1) * 120 * dt; } // after this he can't change his mind: step around it
      if (R.t > M.tell * P.tell * (R.left > 0 && !R.first ? 0.55 : 1)) { R.st = "strike"; R.t = 0; R.landed = false; this.h.sfx(R.move === "spring" ? "boing" : "whoosh"); }
    } else if (R.st === "strike") {
      if (!R.landed && R.t >= M.hit) { R.landed = true; this.ratHits(M); if (this.mode !== "fight") return; }
      if (R.t > M.end) {
        if (R.left > 1) { R.left--; R.first = false; this.begin("jab"); }
        else { R.left = 0; if (R.missed) { R.st = "dizzy"; R.t = 0; R.stun = M.over; if (R.move === "hay") this.word("HE'S OPEN!", R.x, 170, "#ffd34d"); } else this.rest(); }
      }
    } else if (R.st === "dizzy" && R.t > R.stun) this.rest(0.35);
  }
  rest(w) { const R = this.rat; R.st = "idle"; R.t = 0; R.left = 0; R.mad = 0; R.armor = false; R.wait = w ?? rnd(...this.rule.wait); }
  begin(m) {
    const R = this.rat; if (m === "combo") { R.left = 3; R.first = true; m = "jab"; } R.move = m; R.st = "tell"; R.t = 0; R.missed = false;
    if (m === "trip") { this.trap = this.hero.x; this.trapZ = this.hero.z; if (this.time > (this.quiet || 0) && !(this.h.talking && this.h.talking())) { this.quiet = this.time + 7; this.speak("RATINI", "Boys! Boys? Why am I the only one working here?", "ring_ratini_6"); } }
    else if (m === "spring" && !this.rule.red) this.bark([["ring_rat_08", "Oh look, a perfectly normal, regulation glove!"]]); else if (!this.rule.red && Math.random() < 0.18) this.bark(BARKS);
    this.h.sfx(M_RED(m) ? "warn" : "tick");
  }
  ratHits(M) {
    const H = this.hero, R = this.rat, gap = this.gap(), trip = R.move === "trip", D = this.dir, step = trip ? Math.abs(H.x - this.trap) > 95 || Math.abs(H.z - this.trapZ) > 66 : Math.hypot(H.x - R.aimX, (H.z - R.aim) * DZ) > 98;
    const heavy = R.load && R.move !== "trip" && R.move !== "spring", slip = H.st === "dodge" && H.t < 0.34;
    if (slip || gap > M.far || step) { R.missed = true; this.word(slip ? "DODGED!" : step ? "SIDESTEP!" : "MISS!", H.x, 200, "#8df0c0"); H.wind = Math.min(100, H.wind + 18); if (slip || step) { H.chain = "D"; H.chainT = 1.5; if (Math.random() < 0.35) this.bark(SLIPPED); } return; }
    if (H.st === "block" && !trip) {
      const d = M.dmg * (M.dodge ? 0.6 : heavy ? 0.28 : 0.12); H.hp -= d; H.wind = Math.max(0, H.wind - 10); H.x -= D * (M.dodge ? 45 : 0); if (!M.dodge && H.pushing) R.x += 40 * D; this.h.sfx("block"); this.burst(H.x + 90 * D, FLOOR - 230, 6, "#cfe6ff");
      if (M.dodge) { this.word("GUARD BROKEN!", H.x, 200, "#ff8a6a", 0.8); H.st = "hurt"; H.t = 0; this.shake = 10; } else { this.word("BLOCK", H.x, 210, "#9fd0ff", 0.8); R.missed = true; }
    } else {
      H.hp -= M.dmg * (heavy ? 1.25 : 1) * (this.ease ?? 1); H.chain = ""; if (heavy) { this.h.sfx("clank"); this.word("CLANG!", H.x + 40, 170, "#dfe6ec", 1.1); } H.st = "hurt"; H.t = 0; H.big = M.dmg > 14; H.flash = 1; H.combo = 0; this.along(H, M.dmg > 14 ? -60 : -22); this.stop = M.dmg > 14 ? 0.06 : 0.03; this.shake = M.dmg > 14 ? 18 : 8;
      this.h.sfx(M.dmg > 14 ? "hook" : "jab"); this.burst(H.x + 60 * D, FLOOR - 240, 12, "#fff"); let say = null; if (trip ? this.petra("foul", 0.9) : heavy || R.move === "spring" ? (this.petra("cheat", 0.5) || (heavy && this.ref("clang", 0.4))) : H.hp > 0 && H.hp < HERO.hp * 0.35 ? this.petra("low", 0.5) : M.dmg > 14 && this.petra("hurt", 0.5)) { /* she said it */ } else if (Math.random() < 0.4) say = M.dmg > 14 || H.hp < HERO.hp * 0.35 || Math.random() < 0.4 ? HURT : SHRUG; this.struck(H, "CAPTAIN", M.dmg > 14, say);
    }
    if (H.hp <= 0) { H.hp = 0; H.downs++; H.st = "down"; H.t = 0; this.mode = "heroDown"; this.count = 0; this.countT = 0; this.mash = 0; R.st = "taunt"; R.t = 0; this.h.sfx("thud"); this.h.cheer(1); this.h.getUp(true); if (H.downs < 3 && !this.petra("down", 0.55, true)) this.ref("down", 1, true); }
  }
  heroDown(dt, inp) {
    const H = this.hero, P = this.rule, R = this.rat; R.x += (clamp(H.x + 420 * this.dir, LEFT, RIGHT) - R.x) * Math.min(1, dt * 3);
    if (H.downs > 2) { if (H.t > 1.6) this.lose(); return; }
    if (inp.jab || inp.hook || inp.dodge || inp.body || inp.upper) this.mash++; else if (inp.hold) this.mash += dt * 3; // holding works too, for anyone who can't tap fast
    this.h.mash(this.mash / P.mash);
    if (H.t > 0.9 && !this.busy() && (this.countT += dt) > P.heroCount) { this.countT = 0; this.count++; this.h.count(this.count); }
    if (this.mash >= P.mash && H.t > 1) { this.h.getUp(false); this.h.count(0); H.st = "idle"; H.t = 0; H.hp = H.downs === 1 ? 60 : 45; H.wind = 100; this.mode = "fight"; this.swungAt = this.time; this.rest(1); this.h.cheer(1); this.ref("up", 0.5); }
    else if (this.count >= 10) this.lose();
  }
  lose() { this.ease = Math.max(0.6, (this.ease ?? 1) - 0.12); this.h.getUp(false); this.h.count(0); this.mode = "lost"; this.h.sfx("bell"); this.h.lost(); }
  floorRat() {
    const R = this.rat; R.hp = 0; R.st = "down"; R.t = 0; R.downs++; this.mode = "ratDown"; this.show = 0; this.count = 0; this.countT = 0; this.stop = 0.22; this.shake = 24; this.h.sfx("thud"); this.h.cheer(1.5); this.word("DOWN!", R.x, 190, "#ffd34d", 1.6); if (this.round !== 1 || R.downs > 1) { this.quiet = 0; this.bark(FLOORED); } // round 2 is for the joke about the slow count
  }
  ratDown(dt) {
    const R = this.rat, P = this.rule, up = R.downs === 1; if (R.t < 0.6) R.x += ((this.dir > 0 ? Math.min(R.x + 60, 900) : Math.max(R.x - 60, 380)) - R.x) * Math.min(1, dt * 7); // he always lands where you can see him
    const crooked = this.round === 1 && up; if (this.busy()) return; // the count waits until everybody has finished talking
    if (R.t > 1) this.countT += dt; if (this.h.counting && this.h.counting()) return;
    if (this.napDue) { this.napDue = false; this.quiet = 0; if (!this.petra("nap", 0.5)) this.bark(NAPPING); return; }
    if (this.countT > (crooked ? P.count : 0.8) && !(up && this.count >= 7) && this.count < 10) { this.countT = 0; this.count++; this.napDue = crooked && this.count === 5; this.h.count(this.count, crooked ? ["", "ONE", "ONE AND A HALF", "ONE AND THREE QUARTERS", "TWO", "...WHERE WAS I?", "TWO", "THREE", "OKAY, FINE", "NINE", "TEN"][this.count] : ""); return; }
    if (this.countT < 0.12) return;
    if (up && this.count >= 7) { this.h.count(0); R.hp = R.max * 0.45; this.mode = "fight"; this.swungAt = this.time; this.rest(1.1); if (this.round === 1) { this.quiet = this.time + 7; this.speak("RATINI", "Best money I ever spent on a referee!", "ring_rat_09", this.time + 0.3); } }
    else if (this.count >= 10) {
      this.h.count(0); this.h.sfx("bell"); this.h.cheer(2);
      if (this.round < 2) { this.round++; this.corner(); }
      else this.talk(SAY.win, () => { R.st = "flee"; R.t = 0; this.mode = "flee"; this.hero.st = "win"; this.hero.t = 0; this.speak("CAPTAIN", "Mission complete, and not a single crest feather out of place!", "cockatoo_victory_04"); });
    }
  }

  // ---------- drawing ----------
  draw(ctx, vw, vh) {
    if (this.mode === "corner" && this.shot) { this.drawCorner(ctx, vw, vh); return; }
    const Z = vw >= vh ? 0.76 : 0.88; ctx.save(); ctx.scale(Z, Z); vw /= Z; vh /= Z; // the whole ring, seen from further back
    const top = vh - 720 - (vw >= vh ? 64 : 4), sx = this.shake ? rnd(-this.shake, this.shake) * 0.5 : 0, sy = this.shake ? rnd(-this.shake, this.shake) * 0.4 : 0;
    const half = vw / 2, cam = vw >= 1280 ? 640 : clamp(this.cam, half, 1280 - half);
    ctx.save(); ctx.translate(half - cam + sx, top + sy); ctx.imageSmoothingQuality = "low";
    this.hall(ctx, cam, vw, vh, top); 
    this.drawRef(ctx); const H = this.hero, front = Boolean(PUNCH[H.st]);
    // One in front of the other: slide them apart on the screen, like looking over a shoulder, so nobody hides anybody
    const flat = this.rat.x - H.x, apart = ["fight", "ratDown", "heroDown"].includes(this.mode) ? (this.sideV * Math.max(0, 176 - Math.abs(flat)) * clamp(Math.abs(this.depth()) * 2 - 0.3, 0, 1)) / 2 : 0; this.slide = apart;
    const at = (o, f) => { const k = sizeAt(o.z); ctx.save(); ctx.translate(o.x + (o === H ? -apart : apart), floorY(o.z)); ctx.scale(k * this.dir * (1 - 0.35 * Math.sin((this.spin || 0) * Math.PI * 0.5)), k); ctx.translate(-o.x, -FLOOR); f.call(this, ctx); ctx.restore(); }; // both are drawn as if the Captain stands on the left, then turned around if he doesn't
    if (Math.abs(H.z - this.rat.z) > 14 ? H.z > this.rat.z : front) { at(this.rat, this.drawRat); at(H, this.drawHero); } else { at(H, this.drawHero); at(this.rat, this.drawRat); }
    this.warning(ctx); this.ropes(ctx, false); this.thug(ctx);
    if (this.drop) { const d = this.drop; ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a); prop(ctx, d.kind, 34); ctx.restore(); }
    for (const b of this.bits) { ctx.globalAlpha = 1 - b.t / b.life; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.lineJoin = "round";
    for (const w of this.words) { const k = w.k * (w.t < 0.1 ? 0.5 + w.t * 6 : 1.1); ctx.save(); ctx.translate(clamp(w.x, cam - half + 130, cam + half - 130), w.y - w.t * 40); ctx.scale(k, k); ctx.rotate(-0.06); ctx.globalAlpha = clamp((0.9 - w.t) * 4, 0, 1); ctx.font = "46px Anton, Impact, sans-serif"; ctx.lineWidth = 10; ctx.strokeStyle = "#1a0d0a"; ctx.strokeText(w.s, 0, 0); ctx.fillStyle = w.c; ctx.fillText(w.s, 0, 0); ctx.restore(); }
    ctx.restore(); ctx.restore();
  }
  // Close-ups between the rounds. Wide screen: both in one shot. Upright phone: two comic panels, one above the other.
  drawCorner(ctx, vw, vh) {
    const S = this.shot, t = this.st, T = this.time, mine = S.who === "cap", mad = S.prop === "brick" && t > MAD, tall = vh > vw, creep = 1 + 0.06 * clamp(t / S.t, 0, 1);
    ctx.save(); if (this.shake) ctx.translate(rnd(-1, 1) * this.shake * 0.5, rnd(-1, 1) * this.shake * 0.4); ctx.imageSmoothingQuality = "medium"; ctx.fillStyle = "#120c0a"; ctx.fillRect(-40, -40, vw + 80, vh + 80);
    const ph = tall ? vh / 2 : vh, k = Math.min(ph / 400, vw / (tall ? 350 : 640)), cx = vw / 2;
    const panel = (y, side, draw) => { // side: where the corner post stands. In here 0,0 is the middle of the panel's bottom edge, measured in units of k
      ctx.save(); ctx.beginPath(); ctx.rect(-40, y - (y ? 0 : 40), vw + 80, ph + (y ? 40 : tall ? 0 : 80)); ctx.clip(); ctx.translate(cx, y + ph); ctx.scale(k * creep, k * creep); const w = vw / k / 2 + 30, b = pic(BACK);
      if (b) { const bw = Math.max(w * 2, 720) * 1.75, bh = bw * 9 / 16; ctx.drawImage(b, mine ? -bw * 0.33 : -bw * 0.66, -bh * 0.72, bw, bh); }
      ctx.fillStyle = mine ? "rgba(8,26,16,.5)" : mad ? "rgba(96,4,2,.66)" : "rgba(34,8,6,.6)"; ctx.fillRect(-w, -460, w * 2, 520);
      const px = side * (w - 62); ["#c9352c", "#e9dcc2", "#2f5e8f"].forEach((c, i) => { const ry = -70 - i * 112; for (const [lw, q] of [[22, "#1c0f0c"], [15, c]]) { ctx.strokeStyle = q; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-w, ry + (side < 0 ? 40 : 0)); ctx.lineTo(px, ry); ctx.lineTo(w, ry + (side > 0 ? 40 : 0)); ctx.stroke(); } });
      ctx.fillStyle = mine ? "#2f7a46" : "#a3232a"; ctx.strokeStyle = "#1c0f0c"; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(px - 42, -378, 84, 420, 16); ctx.fill(); ctx.stroke(); draw(); ctx.restore();
    };
    // someone from the belt up: h = how tall the whole picture is, drop = how much of it is below the edge
    const bust = (img, x, h, drop, flip, bend, sx = 0, sw = 0) => { if (!img) return; const iw = sw || img.naturalWidth, w = h * iw / img.naturalHeight; ctx.save(); ctx.translate(x, drop); ctx.scale(flip, 1); bent(ctx, img, sx, 0, iw, img.naturalHeight, w, h, bend, 0); ctx.restore(); };
    if (mine) {
      const nod = Math.sin(t * 5) > 0.75 ? 3 : 0;
      const cap = () => bust(pic(SIT), tall ? -20 : -150, 392, 14 + nod, 1, Math.sin(T * 4.4) * 7), coach = () => {
        const L = S.say[Math.max(0, this.said)], lt = t - (L[2] || 0), [from, n] = actOf(L[3], lt), lv = Math.max(0, this.lips("PETRA")), hop = Math.sin(clamp((lt - from) / 0.22, 0, 1) * Math.PI) * -9, sway = Math.sin(T * 6.5) * 9, x = tall ? 20 : 152;
        if (n === "corner") bust(talkPic(pic(PET), null, "petra", [1, 2, 0][lv])[0], x, 388, 16 + hop, 1, sway); else bust(talkPic(pic(PETS[n]), null, "petra" + n, lv)[0], x, 520, 148 + hop, 1, sway);
      };
      if (tall) { panel(0, -1, cap); panel(ph, 1, coach); } else panel(0, -1, () => { cap(); coach(); });
    } else {
      const rat = talkPic(pic(RATC), null, mad ? "mad" : "smug", this.lips("RATINI"))[0], give = ease((t - 0.35) / 0.8), fall = clamp((t - 1.8) / 0.75, 0, 1), inn = fall >= 1, hit = clamp(1 - (t - 2.55) * 3, 0, 1);
      const H = 384, q = H / 552, rx = tall ? 0 : -205, sag = inn ? Math.sin((t - 2.55) * 17) * 7 * hit + 5 : 0, sway = mad ? Math.sin(T * 38) * 5 : Math.sin(T * 3) * 4, cuff = [rx + (253 - 192) * q, 12 + sag - (552 - 305) * q]; // the open end of the glove in his hands
      const z = 372 / 562, back = (1 - give) * 100 + ease((t - 2.7) / 0.6) * 40, tx = (tall ? -212 : -112) + back, palm = [tx + 96 * z, 12 - 219 * z]; // he leans in with it on his open hand, then pulls the hand away
      const thug = () => bust(pic(THUG), tx + 828 * z / 2, 372, 12, 1, Math.sin(T * 2.6) * 4);
      const item = (x, y, s, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.shadowColor = "#ffe9a0"; ctx.shadowBlur = 22; prop(ctx, S.prop, s); ctx.restore(); };
      const hand = () => { if (fall === 0 || (tall && fall < 0.5)) item(palm[0], palm[1] - 30 + (tall ? fall * 2 * 230 : 0), 40, 0); };
      const man = () => {
        if (rat) bust(rat, rx, H, 12 + sag, 1, sway, mad ? rat.width / 2 : 0, rat.width / 2); if (!tall) { thug(); hand(); }
        if (!inn && fall > 0) { const f = tall ? clamp(fall * 2 - 1, 0, 1) : fall, from = tall ? [cuff[0], -430] : [palm[0], palm[1] - 30], y = from[1] + (cuff[1] + 16 - from[1]) * f * f - (tall ? 0 : Math.sin(f * Math.PI) * 95); if (!tall || f > 0) { ctx.save(); if (f > 0.7) { ctx.beginPath(); ctx.rect(-600, -600, 1200, 600 + cuff[1]); ctx.ellipse(cuff[0], cuff[1], 23, 10, 0.17, 0, Math.PI); ctx.clip(); } item(from[0] + (cuff[0] - from[0]) * f, y, 40 - 21 * f, (tall ? 0 : f * 6.28)); ctx.restore(); } } // goes in behind the front of the cuff
        if (mad) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const e of [[154, 99], [229, 98]]) { const x = rx + (e[0] - 192) * q + sway * 0.6, y = 12 + sag - (552 - e[1]) * q, R = 25 * Math.min(1, (t - MAD) * 2) + 0.1, g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, "rgba(255,130,90,1)"); g.addColorStop(0.35, "rgba(255,20,10,.85)"); g.addColorStop(1, "rgba(255,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); } ctx.restore(); }
        if (inn && t < 3.5) { const s = S.prop === "shoe" ? "CLINK!" : "CLUNK!"; ctx.save(); ctx.translate(cuff[0] + (tall ? 40 : 78), cuff[1] - 36); ctx.rotate(-0.1); ctx.globalAlpha = clamp((3.5 - t) * 3, 0, 1); ctx.font = "54px Anton, Impact, sans-serif"; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#1a0d0a"; ctx.strokeText(s, 0, 0); ctx.fillStyle = "#ffd34d"; ctx.fillText(s, 0, 0); ctx.restore(); }
      };
      if (tall) { panel(0, 1, () => { thug(); hand(); }); panel(ph, 1, man); } else panel(0, 1, man);
    }
    if (tall) { ctx.fillStyle = "#120c0a"; ctx.fillRect(-40, ph - 7, vw + 80, 14); ctx.fillStyle = "#e0b04a"; ctx.fillRect(-40, ph - 2, vw + 80, 4); }
    const wipe = 1 - ease(t / 0.35); if (wipe > 0) { ctx.fillStyle = "#120c0a"; ctx.fillRect(mine ? vw * (1 - wipe) : 0, -40, vw * wipe, vh + 80); } ctx.restore();
  }
  // The hall, the mat and the lights never change, so they are painted once per screen size and then only copied.
  bake(vw, vh, scale) {
    const key = [vw, vh, scale, this.rule.red, (this.ready ||= loadAll() === 1)].join(); if (this.baked === key) return; this.baked = key;
    const b = pic(BACK), w = Math.max(vw * 1.12, 1430, (vh - 130) * 1.78), h = w * 9 / 16, q = Math.min(scale, 2); this.hw = w; this.hh = h;
    this.mat = layer(1900 * q, 1000 * q, (ctx) => { ctx.scale(q, q); ctx.translate(310, 270); this.paintMat(ctx); this.ropes(ctx, true); });
    this.fans = CROWD.map((n) => { const p = pic(n); return p && layer(280 * q * p.naturalWidth / p.naturalHeight, 280 * q, (x) => { x.drawImage(p, 0, 0, x.canvas.width, x.canvas.height); }); });
  }
  hall(ctx, cam, vw, vh, top) {
    this.bake(vw, vh, ctx.getTransform().a); const w = this.hw, h = this.hh; ctx.fillStyle = "#070404"; ctx.fillRect(cam - vw / 2 - 40, -top - 40, vw + 80, vh + 80);
    this.left = cam - vw / 2; this.petSpot = Math.max(295, this.left + 95);
    const hype = this.mode === "ratDown" || this.mode === "won" || this.mode === "flee" ? 1 : this.mode === "heroDown" ? 0.7 : 0.25;
    for (let row = -1; row < 2; row++) { ctx.globalAlpha = [0.13, 0.42, 0.95][row + 1]; for (let i = 0; i < 23; i++) { // three rows of crowd, the last ones already lost in the dark
      const p = this.fans[(i * 5 + (row + 1) * 7) % CROWD.length]; if (!p) continue; const ph = 235 + row * 45, pw = ph * p.width / p.height, s = i * 2.3 + row, x = -610 + i * 112 + row * 52 - pw / 2 + (640 - cam) * (0.2 - row * 0.1); if (x > cam + vw / 2 || x + pw < cam - vw / 2) continue;
      const hop = Math.abs(Math.sin(this.time * (3.4 + (i % 4) * 0.5) + s)) * 26 * hype; ctx.drawImage(p, 0, 0, p.width, p.height * 0.72, x, 318 + row * 52 - hop, pw, ph * 0.72);
    } } ctx.globalAlpha = 1;
    for (const d of [-1, 1]) { const a = 640 + d * 480, b = 640 + d * 860, g = ctx.createLinearGradient(a, 0, b, 0); g.addColorStop(0, "rgba(7,4,4,0)"); g.addColorStop(1, "rgba(7,4,4,.96)"); ctx.fillStyle = g; ctx.fillRect(d < 0 ? -1200 : a, 200, 1200 - 0 + (d < 0 ? a : 0), 480); }
    ctx.drawImage(this.mat, -310, -270, 1900, 1000); if (this.pet) { this.drawPetra(ctx, cam, vw); this.ropes(ctx, true); }
  }
  paintMat(ctx) {
    let g = ctx.createLinearGradient(0, 260, 0, 520); g.addColorStop(0, "rgba(7,4,4,0)"); g.addColorStop(1, "rgba(7,4,4,.55)"); ctx.fillStyle = g; ctx.fillRect(-900, 260, 3100, 260);
    // the mat
    ctx.beginPath(); ctx.moveTo(110, 478); ctx.lineTo(1170, 478); ctx.lineTo(1360, 676); ctx.lineTo(-80, 676); ctx.closePath();
    g = ctx.createLinearGradient(0, 478, 0, 676); g.addColorStop(0, this.rule.red ? "#7f5b50" : "#8d8570"); g.addColorStop(1, this.rule.red ? "#c08a76" : "#d8ccae"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(90,30,20,.28)"; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(640, 575, 270, 66, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(80,50,30,.16)"; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse((i * 397) % 1280, 492 + (i * 53) % 140, 26 + i % 5 * 16, 5 + i % 3 * 3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    // light from above
    g = ctx.createRadialGradient(640, 560, 40, 640, 560, 720); g.addColorStop(0, this.rule.red ? "rgba(255,90,60,.26)" : "rgba(255,236,190,.30)"); g.addColorStop(1, "rgba(255,220,160,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(-900, -300, 3100, 974);
    for (const x of [330, 950]) { g = ctx.createLinearGradient(0, -200, 0, 560); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(0.35, this.rule.red ? "rgba(255,70,50,.17)" : "rgba(255,240,200,.17)"); g.addColorStop(1, "rgba(255,240,200,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, -400); ctx.lineTo(x + 30, -400); ctx.lineTo(x + 330, 600); ctx.lineTo(x - 330, 600); ctx.fill(); } ctx.restore();
  }
  ropes(ctx, back) {
    const y0 = back ? 478 : 640, xa = back ? 110 : -50, xb = 1280 - xa, tall = back ? 175 : 0, col = ["#c9352c", "#e9dcc2", "#2f5e8f"];
    if (back) { for (let i = 0; i < 3; i++) { const y = y0 - 48 - i * 52, w = Math.sin(this.time * 9 + i) * Math.min(6, this.shake); for (const [lw, c] of [[11, "#1c0f0c"], [7, col[i]]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(xa, y); ctx.quadraticCurveTo(640, y + 14 + w, xb, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xa - 330, y + 190 - i * 12); ctx.moveTo(xb, y); ctx.lineTo(xb + 330, y + 190 - i * 12); ctx.stroke(); } }
      for (const x of [xa, xb]) { const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, "#3a3532"); g.addColorStop(0.4, "#b0a89c"); g.addColorStop(1, "#2a2624"); ctx.fillStyle = g; ctx.fillRect(x - 12, y0 - tall - 12, 24, tall + 14); ctx.fillStyle = x < 640 ? "#2f7a46" : "#a3232a"; ctx.beginPath(); ctx.roundRect(x - 20, y0 - tall - 6, 40, 150, 8); ctx.fill(); ctx.strokeStyle = "#1c0f0c"; ctx.lineWidth = 3; ctx.stroke(); } return; }
    // the apron in front
    const g = ctx.createLinearGradient(0, 676, 0, 740); g.addColorStop(0, "#5c1c1a"); g.addColorStop(1, "#070404"); ctx.fillStyle = g; ctx.fillRect(-900, 676, 3100, 64); ctx.fillStyle = "#e0b04a"; ctx.fillRect(-900, 672, 3100, 7);
    ctx.save(); ctx.fillStyle = "rgba(240,205,130,.85)"; ctx.font = "28px Anton, Impact, sans-serif"; ctx.textAlign = "center"; if (this.mode !== "heroDown") ctx.fillText("RATINI'S RING", 640, 710); ctx.restore();
  }
  // Petra hurries in from the left, outside the ring, stops behind the ropes, yells, turns around and strolls off again. She is not there the rest of the time
  petraWalks(dt) {
    const p = this.pet; if (!p) return; const spot = this.petSpot ?? 295;
    if (p.line) { p.x = Math.min(spot, p.x + 640 * dt); p.way += 640 * dt; p.st = "in"; if (p.x >= spot) { const l = p.line; p.line = null; p.at = p.last = this.time; p.st = "yell"; this.h.say(...l); } return; }
    if (this.lips("PETRA") >= 0) { p.last = this.time; p.st = "yell"; } if (this.time - p.last < 0.55) return;
    p.st = "out"; p.x -= 205 * dt; p.way += 205 * dt; if (p.x < this.edge() - 120) this.pet = null;
  }
  drawPetra(ctx, cam, vw) {
    const p = this.pet; if (!p) return; const floor = 548, walks = p.st !== "yell";
    ctx.save(); ctx.beginPath(); ctx.rect(-2000, -600, 5000, 1272); ctx.moveTo(110, 478); ctx.lineTo(1170, 478); ctx.lineTo(1360, 676); ctx.lineTo(-80, 676); ctx.closePath(); ctx.clip("evenodd"); // the mat hides whatever is behind it
    ctx.globalAlpha = clamp((p.x + 330) / 330, 0.25, 1); // out there it is dark
    if (walks) { const a = pic(STROLL); if (a) { const i = Math.floor(p.way / 52) % 6; ctx.translate(p.x, floor); ctx.scale(p.st === "out" ? -1 : 1, 1); ctx.drawImage(a, i * 400, 0, 400, 420, -200, -410, 400, 420); } }
    else {
      const [from, n] = actOf(p.id, this.time - p.at), a = pic(PETS[n] || PETS["01"]); if (a) { const h = 345, w = h * a.naturalWidth / a.naturalHeight, hop = Math.sin(clamp((this.time - p.at - from) / 0.22, 0, 1) * Math.PI) * 8; ctx.translate(p.x, floor - hop); ctx.scale(-1, 1); bent(ctx, talkPic(a, null, "petra" + n, this.lips("PETRA"))[0], 0, 0, a.naturalWidth, a.naturalHeight, w, h, Math.sin(this.time * 5) * 7, 0); }
    }
    ctx.restore();
  }
  // The referee is always in the ring. He shuffles to whichever side has room, and hurries over when somebody is on the floor
  refWalk(dt) {
    const f = this.rf, H = this.hero, R = this.rat; if (!f) return; const counts = this.mode === "ratDown" ? R : this.mode === "heroDown" ? H : null, lo = Math.min(H.x, R.x), hi = Math.max(H.x, R.x);
    if (f.side > 0 ? hi > 900 && lo > 420 : lo < 380 && hi < 860) f.side *= -1;
    const to = counts ? clamp(counts.x + (counts === R ? -185 : 200) * this.dir, 150, 1130) : clamp(f.side > 0 ? hi + 235 : lo - 235, 175, 1105), d = to - f.x, far = Math.abs(d) > (f.v ? 6 : 42);
    f.v = far ? (counts ? 430 : 170) : 0; f.x += Math.sign(d) * Math.min(Math.abs(d), f.v * dt); f.dx = d; f.ph = f.v ? (f.ph || 0) + f.v * dt / 46 : 0; f.ph2 = (f.ph2 || 0) + f.v * dt / 105;
    const look = counts ? counts.x : (H.x + R.x) / 2; if (Math.abs(look - f.x) > 30) f.face = look < f.x ? 1 : -1; // he is painted looking left
    if (this.refSay && this.refSay.id === "ring_ref_10" && this.lips("REF") < 0) { this.yawn = this.time + 1.8; this.refSay = null; }
  }
  drawRef(ctx) {
    const a = pic(REF), f = this.rf; if (!a || !f) return; const lv = this.lips("REF"), counts = ["ratDown", "heroDown"].includes(this.mode), S = this.refSay, talks = S && this.h.mouth && this.h.mouth("REF", true) >= 0; let n = "stand", dip = 0;
    if (talks) n = actOf(S.id, this.time - S.at)[1]; else if (counts && this.count > 0) { const crooked = this.round === 1 && this.mode === "ratDown" && this.rat.downs === 1; n = crooked && this.count === 5 ? "shrug" : this.countT < 0.38 && !(crooked && this.countT > 0) ? "point" : "raise"; dip = Math.max(0, 1 - this.countT * 5) * 7; } else if (this.time < this.yawn) n = "yawn";
    if (!REFS[n] || (f.v && !talks)) n = "stand"; const m = REFS[n], w = m.w / REFRES, h = m.h / REFRES, i = Math.min(m.n - 1, Math.max(0, lv)), bob = 0, face = (f.face || 1) * (n === "yawn" ? -1 : 1);
    this.shadow(ctx, f.x, 503, 62); ctx.save(); ctx.translate(f.x, 503 - bob + dip * 0.4); ctx.scale(face, 1); ctx.rotate(f.v ? Math.sin((f.ph2 || 0) * Math.PI * 2) * 0.03 : Math.sin(this.time * 1.7) * 0.008); f.a = clamp((f.a || 0) + (f.v ? 0.12 : -0.12), 0, 1);
    if (n === "stand") pose(ctx, a, { x: i * (m.w + 2), y: m.y, w: m.w, h: m.h, ox: m.ox, oy: m.oy }, 0, 1, 0, { legs: [-97, 2, -97], x: Math.sign(f.dx || 1) * face, z: 0, a: f.a * 0.85, ph: f.ph2 || 0, bob: 6 });
    else ctx.drawImage(a, i * (m.w + 2), m.y, m.w, m.h, m.ox, m.oy + dip, w, h - dip); ctx.restore();
  }
  shadow(ctx, x, y, r) { ctx.save(); ctx.fillStyle = "rgba(20,8,5,.38)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.17, 0, 0, 7); ctx.fill(); ctx.restore(); }
  drawHero(ctx) {
    const H = this.hero, a = pic(VIEWS), yay = pic(YAY); if (!a) return; const s = H.st, t = H.t, T = this.time, far = Math.abs(this.rat.x - H.x);
    let n = "guard", f = 0, dx = 0, dy = 0, bend = Math.sin(T * 4.2) * 5, sq = 1 + Math.sin(T * 8.4) * 0.008, rot = 0, tilt = 0; const win = s === "win" && yay; // n = which drawing, f = 1 while the punch is out
    if (s === "jab") { f = t < 0.03 ? 0 : 1; if (f) n = "jab"; dx = f ? clamp(far - 232, -8, 44) : -6; bend = f ? 8 : -14; }
    else if (s === "hook") { if (t < 0.09) { const k = ease(t / 0.08); bend = -44 * k; sq = 1 - 0.05 * k; dx = -18 * k; } else { f = 1; n = "hook"; const k = 1 - clamp((t - 0.2) / 0.13, 0, 1); dx = clamp(far - 222, 0, 62) * k; bend = 22 * k; } }
    else if (s === "body") { if (t < 0.05) { n = "duck"; } else { f = 1; n = "body"; const k = 1 - clamp((t - 0.13) / 0.1, 0, 1); sq = 1 - 0.1 * k; dx = clamp(far - 222, 0, 50) * k; bend = 8 * k; } }
    else if (s === "upper") { if (t < 0.12) { n = "duck"; sq = 1 - 0.1 * ease(t / 0.1); } else { f = 1; n = "upper"; const k = Math.sin(clamp((t - 0.12) / 0.34, 0, 1) * Math.PI); tilt = -0.1 * k; dy = -82 * k; dx = clamp(far - 135, 0, 110) * Math.min(1, k * 1.5); bend = 10 * k; } }
    else if (s === "dodge") { const k = Math.sin(clamp(t / 0.38, 0, 1) * Math.PI); n = t < 0.03 || t > 0.35 ? "guard" : "duck"; bend = -95 * k; sq = 1 - 0.26 * k; }
    else if (s === "block") { n = "block"; bend = -8; }
    else if (s === "hurt") { const k = 1 - clamp(t / 0.24, 0, 1); n = "hit"; bend = (H.big ? -52 : -24) * k; dx = -20 * k; }
    else if (s === "down") { bend = 0; const lie = t > 0.38; n = lie ? "ko" : "hit"; rot = lie ? 0 : -ease(t / 0.4) * 1.45; dy = -Math.sin(clamp(t / 0.4, 0, 1) * Math.PI) * 60; if (t > 0.5) dy = Math.sin(this.mash * 2) * -5; }
    else if (win) { dy = -Math.abs(Math.sin(t * 5)) * 24; bend = 0; }
    // seen from the front or from behind when they are not side on
    const uz = this.depth(), vp = this.mode === "fight" && this.view && s !== "down" && s !== "win" ? a : null, hit = PUNCH[s] && f === 1; let pz = 0;
    if (vp) { if (PUNCH[s]) { dx = 0; pz = hit ? uz * 26 : -uz * 8; } }
    this.shadow(ctx, H.x + dx * 0.5 - (rot ? 110 : 0), FLOOR + (n === "ko" ? -4 : 2), rot || n === "ko" ? 200 : 92);
    ctx.save(); ctx.translate(H.x + dx, FLOOR + dy);
    if (win) { const h = 345, w = h * yay.naturalWidth / yay.naturalHeight; ctx.scale(-1, 1); bent(ctx, yay, 0, 0, yay.naturalWidth, yay.naturalHeight, w, h, 0, 0); }
    else if (vp) { const lv = this.lips("CAPTAIN"), vn = (uz > 0 ? "F" : "B") + (hit ? "punch" : s === "block" ? "block" : s === "hurt" ? "hit" : "guard"), v = CAPVIEW[vn]; ctx.translate(0, pz); ctx.rotate(s === "upper" ? 0 : tilt); if (uz > 0) ctx.scale(-1, 1); if (uz <= 0) chat(ctx, lv, -262); pose(ctx, ...talkPic(vp, v, "CAPVIEW " + vn, lv), bend * 0.4 * (uz > 0 ? -1 : 1), sq, H.flash * 0.6, s === "idle" || s === "block" ? this.walk(H, LEGS_CAP, vn, this.dir * (uz > 0 ? -1 : 1)) : null); } // turned so the punching arm goes toward Ratini
    else { if (rot) { ctx.translate(-10, -72 * Math.min(1, -rot)); ctx.rotate(rot); } else ctx.rotate(tilt); pose(ctx, ...talkPic(a, CAPVIEW[n], "CAPVIEW " + n, this.lips("CAPTAIN")), bend, sq, H.flash * 0.6, s === "idle" || s === "block" ? this.walk(H, LEGS_CAP, n, this.dir) : null); }
    ctx.restore();
    if (s === "down" && t > 0.5) this.stars(ctx, H.x - 150, FLOOR - 118);
  }
  stars(ctx, x, y) { ctx.save(); ctx.fillStyle = "#ffd34d"; ctx.strokeStyle = "#5a3a08"; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = this.time * 4 + i * 1.57, px = x + Math.cos(a) * 58, py = y + Math.sin(a) * 15; ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, b = j * 0.628 - 1.57; ctx.lineTo(px + Math.cos(b) * r, py + Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  drawRat(ctx) {
    const R = this.rat, box = pic(RATS), s = R.st, t = R.t, T = this.time, M = MOVES[R.move], P = this.rule; if (this.mode === "won") return; if (s === "taunt" || !box || ((s === "tell" || s === "strike") && R.move === "trip")) { this.drawRatOld(ctx); return; }
    const uz = this.depth(), deep = this.mode === "fight" && this.view, far = Math.abs(R.x - this.hero.x), V = deep ? (uz > 0 ? "B" : "F") : "";
    let n = "guard", dx = 0, dy = -Math.abs(Math.sin(T * (P.red ? 7 : 5))) * 7 * (1 - Math.min(1, (R.gait || 0) * 1.4)), bend = Math.sin(T * 3.7) * 6, sq = 1, rot = 0, hot = 0, spring = 0, pz = 0;
    if (s === "idle" && R.guardT > 0) { n = "block"; dy = 0; bend = 10; }
    else if (s === "tell") { const k = ease(t / (M.tell * P.tell)); dy = 0; if (R.move === "jab") { bend = 22 * k; hot = 0.2 * k; } else if (R.move === "hay") { n = "wind"; bend = 34 * k + Math.sin(T * 40) * 3 * k; sq = 1 - 0.06 * k; hot = 0.35 + 0.3 * Math.sin(T * 20); } else bend = Math.sin(T * 26) * 6; pz = uz * 10 * k; }
    else if (s === "strike") { const k = t < M.hit ? ease(t / M.hit) : 1 - ease((t - M.hit) / (M.end - M.hit)) * 0.6; dy = 0; n = R.move === "hay" ? "swing" : "jab"; bend = -10 * k; pz = -uz * 30 * k; if (R.move === "spring") spring = k; else dx = -clamp(far - (R.move === "hay" ? 232 : 224), -10, M.lunge + 30) * k; }
    else if (s === "hurt") { n = R.how === "body" ? "gut" : "hit"; dy = 0; bend = R.bend * 0.5; if (R.how === "upper") { const k = Math.sin(clamp(t / R.stun, 0, 1) * Math.PI); dy = -95 * k; rot = 0.3 * k; } }
    else if (s === "dizzy") { n = R.shook > 0 ? "hit" : "dizzy"; bend = Math.sin(T * 6) * 24; dy = 0; }
    else if (s === "down") { bend = 0; const k = clamp(t / 0.45, 0, 1); if (R.downs === 1 && this.count >= 6) { n = "gut"; dy = 0; } else if (k < 1) { n = "hit"; rot = ease(k) * 1.25; dy = -Math.sin(k * Math.PI) * 110 - 60 * k; } else { n = "ko2"; dy = 0; } }
    if (deep) n = V + ({ wind: "guard", swing: "punch", jab: "punch", gut: "hit", dizzy: "hit" }[n] || n);
    const m = RATBOX[n], flat = n === "ko2", mir = deep ? (uz > 0 ? -1 : 1) : flat || s === "flee" ? -1 : 1, B = (q) => bend * (q[1] / -330) ** 2; // lying down he falls away from the Captain, head first
    if (deep && s === "tell" && R.move === "hay") { sq *= 0.9; bend = Math.sin(T * 34) * 9; }
    this.shadow(ctx, R.x + dx + (flat ? 40 : 0), FLOOR + 2 + (flat ? -8 : 0), flat ? 215 : 95);
    ctx.save(); ctx.translate(R.x + dx + (flat ? 60 : 0), FLOOR + dy + (deep ? pz : 0)); ctx.rotate(rot + (flat ? 0 : Math.sin((R.ph || 0) * Math.PI * 2) * 0.055 * (R.gait || 0))); ctx.scale(mir, 1); if (deep && uz > 0) bend *= -1;
    const lv = this.lips("RATINI"); if (V === "B") chat(ctx, lv, -262);
    pose(ctx, ...talkPic(box, m, "RATBOX " + n, lv), bend, sq, R.flash * 0.55, flat || (s === "down" && n === "hit") ? null : { ...this.walk(R, LEGS_RAT, n, (s === "flee" ? 1 : this.dir) * mir), bob: 11 });
    const gx = m.g ? m.g[0] + B(m.g) : 0, gy = m.g ? m.g[1] * sq : 0;
    if (P.red && !flat && s !== "flee") { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const e of m.e) { const x = e[0] + B(e), y = e[1] * sq, q = 16 + Math.sin(T * 9) * 3, g = ctx.createRadialGradient(x, y, 1, x, y, q); g.addColorStop(0, "rgba(255,120,90,1)"); g.addColorStop(0.3, "rgba(255,20,10,.85)"); g.addColorStop(1, "rgba(255,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q * 2, q * 2); } ctx.restore(); }
    if (m.n && s !== "flee") { ctx.save(); ctx.translate(m.n[0] + B(m.n), m.n[1] * sq); radioPart(ctx, 0.62, T); ctx.restore(); } // pinned to his tie
    if (R.load && m.g && !spring) { ctx.save(); ctx.globalAlpha *= 0.8; ctx.translate(gx, gy); prop(ctx, R.load, 14); ctx.restore(); }
    if (hot > 0 && m.g) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = hot; const q = R.move === "hay" ? 58 : 36, g = ctx.createRadialGradient(gx, gy, 4, gx, gy, q); g.addColorStop(0, "#ff8a4a"); g.addColorStop(1, "rgba(255,60,20,0)"); ctx.fillStyle = g; ctx.fillRect(gx - q, gy - q, q * 2, q * 2); ctx.restore(); }
    if (spring) { const len = deep ? 0 : Math.max(0, far + gx - 20) * spring, q = 16; if (deep) glove(ctx, gx, gy, 34 + 30 * spring, 1, -1.57); else { for (const [lw, c] of [[11, "#26262b"], [6, "#bfc6cf"]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(gx, gy); for (let i = 1; i < q; i++) ctx.lineTo(gx - len * i / q, gy + (i % 2 ? -16 : 16)); ctx.lineTo(gx - len, gy); ctx.stroke(); } glove(ctx, gx - len, gy, 46, -1); } }
    ctx.restore();
    if (s === "dizzy" && R.move === "hay") this.stars(ctx, R.x + bend * 0.6, FLOOR - 335); else if (flat) this.stars(ctx, R.x + 235, FLOOR - 125);
  }
  drawRatOld(ctx) { // the older drawings, still used when he gloats and when he runs away
    const R = this.rat, a = pic("ratini_foot.webp"); if (!a || this.mode === "won") return; const s = R.st, t = R.t, T = this.time, M = MOVES[R.move], P = this.rule;
    let p = 6, dx = 0, dy = -Math.abs(Math.sin(T * (P.red ? 7 : 5))) * 7, bend = Math.sin(T * 3.7) * 6 + R.bend, sq = 1, rot = 0, look = -1, r1 = 34, r2 = 32, hot = 0, fo = [0, 0], spring = 0;
    if (s === "idle" && R.guardT > 0) { bend = 16; fo = [6, 20]; }
    else if (s === "tell") { const k = ease(t / (M.tell * P.tell)); dy = 0;
      if (R.move === "jab") { bend = 24 * k; fo = [24 * k, 0]; hot = 0.25 * k; }
      else if (R.move === "hay") { bend = 62 * k + Math.sin(T * 40) * 3 * k; sq = 1 - 0.07 * k; r1 = 34 + 22 * k; fo = [30 * k + Math.cos(T * 16) * 20 * k, -34 * k + Math.sin(T * 16) * 20 * k]; hot = 0.3 + 0.3 * Math.sin(T * 20); }
      else { p = 7; bend = Math.sin(T * 26) * (R.move === "spring" ? 5 : 1); dy = 0; } }
    else if (s === "strike") { const k = t < M.hit ? ease(t / M.hit) : 1 - ease((t - M.hit) / (M.end - M.hit)) * 0.6; dy = 0;
      if (R.move === "spring") { p = 7; bend = 20 * k; spring = k; } else if (R.move === "trip") p = 7;
      else { p = 0; dx = -clamp(Math.abs(R.x - this.hero.x) - (R.move === "hay" ? 215 : 200), 0, M.lunge + 30) * k; dy = -12 * k; bend = -26 * k; r1 = R.move === "hay" ? 56 : 36; fo = [-34 * k, -34 * k]; } }
    else if (s === "hurt") { p = R.how === "body" ? 5 : 4; dy = 0; if (R.how === "upper") { const k = Math.sin(clamp(t / R.stun, 0, 1) * Math.PI); dy = -95 * k; rot = 0.35 * k; } }
    else if (s === "dizzy") { p = R.shook > 0 ? 4 : R.move === "hay" ? 4 : 6; bend += Math.sin(T * 6) * 26; dy = 0; }
    else if (s === "taunt") { p = 7; dy = -Math.abs(Math.sin(T * 6)) * 14; }
    else if (s === "down") { p = 4; rot = ease(t / 0.45) * 1.5; dy = -Math.sin(clamp(t / 0.45, 0, 1) * Math.PI) * 110; if (R.downs === 1 && this.count >= 6) { p = 5; rot = 0; dy = 0; } }
    else if (s === "flee") { p = [0, 1, 2, 3][Math.floor(R.step) % 4]; look = 1; }
    const A = RAT[p], flip = A.d === look ? 1 : -1, k = 1.02, X = (q) => (q[0] - 180) * k * flip, Y = (q) => -(376 - q[1]) * k * sq, B = (q) => bend * ((376 - q[1]) / 380) ** 2;
    this.shadow(ctx, R.x + dx + (rot ? 90 : 0), FLOOR + 2, rot ? 160 : 95);
    ctx.save(); ctx.translate(R.x + dx, FLOOR + dy); if (rot) { if (s === "down") ctx.translate(10, -84 * Math.min(1, rot)); ctx.rotate(rot); }
    ctx.save(); ctx.scale(flip, 1); bent(ctx, a, p % 4 * 360 * a.q, (p >> 2) * 380 * a.q, 360 * a.q, 376 * a.q, 360 * k, 376 * k * sq, bend * flip, R.flash * 0.7); ctx.restore();
    glove(ctx, X(A.b) + B(A.b), Y(A.b), r2 * (p === 7 ? 0.8 : 1), A.d === look || p === 6 ? -look : look, 0.2);
    if (P.red && s !== "flee") { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const e of A.e) { const x = X(e) + B(e), y = Y(e), r = 17 + Math.sin(T * 9) * 3, g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, "rgba(255,120,90,1)"); g.addColorStop(0.3, "rgba(255,20,10,.85)"); g.addColorStop(1, "rgba(255,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.restore(); }
    if (A.n && s !== "flee") { const x = X(A.n) + B(A.n), y = Y(A.n); ctx.save(); ctx.translate(x, y); ctx.strokeStyle = "#c79a3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -62); ctx.quadraticCurveTo(0, 6, 30, -62); ctx.stroke(); radioPart(ctx, 0.8, T); ctx.restore(); }
    if (spring) { const sx0 = X(A.f) - 10, len = (Math.abs(R.x - this.hero.x) - 60) * spring, n = 16; ctx.strokeStyle = "#2b2b30"; for (const [lw, c] of [[11, "#26262b"], [6, "#bfc6cf"]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(sx0, Y(A.f)); for (let i = 1; i < n; i++) ctx.lineTo(sx0 - len * i / n, Y(A.f) + (i % 2 ? -16 : 16) - 40 * spring * i / n); ctx.lineTo(sx0 - len, Y(A.f) - 40 * spring); ctx.stroke(); } glove(ctx, sx0 - len, Y(A.f) - 40 * spring, 50, -1); }
    else glove(ctx, X(A.f) + B(A.f) + fo[0], Y(A.f) + fo[1], r1 * (p === 7 ? 0.8 : 1), look, p === 6 ? -0.9 : 0, hot, s === "flee" ? null : R.load);
    ctx.restore();
    if ((s === "dizzy" && R.move === "hay") ) this.stars(ctx, R.x + bend * 0.8, FLOOR - 345); else if (s === "down" && t > 0.6 && rot) this.stars(ctx, R.x + 270, FLOOR - 100);
  }
  warning(ctx) {
    const R = this.rat; if (R.st !== "tell") return; const M = MOVES[R.move], red = M_RED(R.move), k = clamp(R.t / (M.tell * this.rule.tell), 0, 1), x = R.move === "trip" ? this.trap : R.x + (this.slide || 0), y = R.move === "trip" ? 180 : 150;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + Math.sin(this.time * 18) * 0.05, 1 + Math.sin(this.time * 18) * 0.05); ctx.font = "34px Anton, Impact, sans-serif"; ctx.textAlign = "center"; const s = R.move === "trip" ? "FEET! DODGE!" : red ? "DODGE!" : "BLOCK!", w = ctx.measureText(s).width + 44;
    ctx.fillStyle = red ? "#d3202a" : "#2467a8"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2, -32, w, 50, red ? 6 : 25); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillText(s, 0, 6); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(-w / 2 + 12, 26, (w - 24) * (1 - k), 6); ctx.restore();
  }
  thug(ctx) {
    const R = this.rat, p = pic("ring/thug.webp"); if (R.move !== "trip" || !["tell", "strike"].includes(R.st) || !p) return; const up = R.st === "tell" ? ease(R.t / 0.5) : 1, h = 300, w = h * p.naturalWidth / p.naturalHeight, x = this.trap + 20;
    ctx.save(); ctx.beginPath(); ctx.rect(-900, 0, 3100, 722); ctx.clip(); ctx.fillStyle = "rgba(255,40,30,.28)"; ctx.beginPath(); ctx.ellipse(this.trap, floorY(this.trapZ) + 6, 105, 22, 0, 0, 7); ctx.fill(); const y = 740 - 170 * up - (R.st === "strike" ? 22 : 0); ctx.drawImage(p, x - w / 2, y, w, h); ctx.restore();
  }
}
const M_RED = (m) => Boolean(MOVES[m].dodge);
export function radioPart(ctx, k, T) { // the radio tube he wears around his neck
  ctx.save(); ctx.scale(k, k); ctx.strokeStyle = "#2a1a08"; ctx.lineWidth = 3; const g = ctx.createRadialGradient(0, -12, 2, 0, -8, 40); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.5, "#ff9d2e"); g.addColorStop(1, "rgba(190,90,20,.75)"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-17, 16); ctx.lineTo(-17, -14); ctx.arc(0, -14, 17, Math.PI, 0); ctx.lineTo(17, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#b98a2e"; ctx.beginPath(); ctx.roundRect(-21, 14, 42, 16, 3); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#5a2a08"; ctx.beginPath(); for (let i = 0; i < 4; i++) ctx.ellipse(0, 8 - i * 7, 8, 3, 0, 0, 7); ctx.stroke();
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 8); ctx.fillStyle = "#ffb040"; ctx.beginPath(); ctx.arc(0, -8, 34, 0, 7); ctx.fill(); ctx.restore();
}
