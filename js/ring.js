// RATINI'S RING: a boxing match. Test level, opened by ring.html. Nothing in the main game uses this file yet.
// Tune the fight in ROUNDS, HERO and MOVES. Everything is measured in game units: the ring is 1280 wide, feet stand at FLOOR.
export const FLOOR = 575, LEFT = 170, RIGHT = 1085;
export const HERO = { hp: 100, jab: 5, hook: 11, jabWind: 9, hookWind: 20, rest: 27, reach: 262, walk: 270 };
export const ROUNDS = [
  { name: "ROUND 1", sub: "Watch his glove", hp: 105, guard: 0.3, wait: [0.9, 1.6], tell: 1.15, count: 0.8, heroCount: 0.95, mash: 9, moves: ["jab", "jab", "hay"] },
  { name: "ROUND 2", sub: "He cheats", hp: 135, guard: 0.42, wait: [0.7, 1.3], tell: 1, count: 1.25, heroCount: 0.72, mash: 11, moves: ["jab", "hay", "spring", "trip", "jab"] },
  { name: "ROUND 3", sub: "Red eyes", hp: 160, guard: 0.45, wait: [0.4, 0.85], tell: 0.8, count: 0.8, heroCount: 0.85, mash: 13, red: true, moves: ["combo", "hay", "jab", "spring", "combo"] }
];
// tell = warning time, hit = when it lands after the warning, over = how long he is open afterwards, far = reach
const MOVES = {
  jab: { tell: 0.5, hit: 0.1, end: 0.28, over: 0.4, far: 300, dmg: 12, lunge: 70 },
  hay: { tell: 0.95, hit: 0.13, end: 0.4, over: 1.35, far: 365, dmg: 28, lunge: 130, dodge: true },
  spring: { tell: 0.85, hit: 0.16, end: 0.5, over: 0.8, far: 760, dmg: 22, lunge: 0, dodge: true },
  trip: { tell: 1.05, hit: 0.1, end: 0.5, over: 0.5, far: 9999, dmg: 18, lunge: 0, dodge: true }
};
const SAY = {
  intro: [["RATINI", "You want this radio part? It's my championship belt now. Beat me for it. Which you can't!"], ["CAPTAIN", "Step right up, heavyweight. Let's see what you got!", "cockatoo_miniboss_03"]],
  r2: [["RATINI", "That was a warm-up! Hey, ref. We still have our little arrangement, right?"]],
  r3: [["RATINI", "What... what's happening? My head... CALIBAN SAYS... BREAK THE BIRD."], ["CAPTAIN", "His eyes. Caliban's in there with him!"]],
  win: [["RATINI", "I let you win! Everybody saw it! I let him win!"]]
};
const BARKS = [["ratini_2", "Hold still! I'm trying to be magnificent here!"], ["ratini_4", "I've scraped tougher birds than you off my shoes!"], ["ratini_3", "Hey, they're gonna name a sewer after me. A BIG one!"], ["ratini_10", "When I'm done, they'll be stuffing pillows with you, ya dang Cockatoo!"]];
const OUCH = [["ratini_5", "Hey! Hey! Watch the lapels! That's imported!"], ["ratini_9", "You missed! Okay, you didn't miss. But it didn't hurt! Okay, it hurt!"], ["ratini_8", "Hey! My voice is NOT squeaky! It's COMMANDING!"]];
const HURT = [["cockatoo_hurt_02", "Ow! Cheap shot, pal!"], ["cockatoo_hurt_01", "Hey! Watch the crest. It takes two hours to style this!"], ["cockatoo_hurt_05", "Oof! Alright, no more Mr. Nice Bird!"]];
// Ratini's art (assets/ratini_foot.webp): which way each drawing looks, where his fists and eyes are inside the 360 x 380 cell. Front fist first.
const RAT = {
  0: { d: 1, f: [320, 190], b: [97, 207], e: [[250, 118], [283, 113]] }, 1: { d: 1, f: [312, 180], b: [92, 188], e: [[247, 107], [280, 103]] },
  2: { d: 1, f: [322, 203], b: [97, 197], e: [[252, 122], [282, 117]] }, 3: { d: 1, f: [312, 207], b: [97, 185], e: [[250, 125], [278, 122]] },
  4: { d: 1, f: [325, 157], b: [95, 137], e: [[235, 120], [263, 115]] }, 5: { d: 1, f: [295, 350], b: [90, 240], e: [[268, 175], [295, 170]] },
  6: { d: -1, f: [82, 145], b: [312, 242], e: [[160, 110], [187, 108]], n: [195, 205] }, 7: { d: 1, f: [246, 186], b: [178, 190], e: [[190, 75], [225, 67]], n: [212, 245] }
};
const pics = {}, pic = (n) => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = "assets/" + n; } const i = pics[n]; return i.complete && i.naturalWidth ? i : null; };
const BACK = "hall_roxy_theater.webp", CAP = "ring/captain_box.webp", OW = "hi/poses/cockatoo/11_startled_jump_back.webp", YAY = "poses/cockatoo/05_fist_raised_cheer.webp", REF = "npc_turtle.png";
const CROWD = ["npc_bull", "npc_fox", "npc_dog", "npc_tiger", "npc_flamingo", "npc_raccoon", "npc_cow", "npc_badger", "npc_lion", "npc_sheep", "npc_crow", "npc_robot"].map((n) => n + ".png");
export const loadAll = () => { const l = [BACK, CAP, OW, YAY, REF, "ratini_foot.webp", "ring/thug.webp", ...CROWD]; return l.filter(pic).length / l.length; };
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l) => l[Math.random() * l.length | 0];
const ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;

// Draws a cut-out in thin slices so the body can bend while the feet stay planted.
function bent(ctx, img, sx, sy, sw, sh, w, h, bend, glow) {
  const n = Math.abs(bend) < 1 ? 1 : 40;
  const go = () => { for (let i = 0; i < n; i++) { const up = 1 - (i + 0.5) / n; ctx.drawImage(img, sx, sy + sh * i / n, sw, sh / n, -w / 2 + bend * up * up, -h + h * i / n, w, h / n + (n > 1 ? 0.7 : 0)); } };
  go(); if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= glow; go(); ctx.restore(); }
}
function glove(ctx, x, y, r, dir, ang = 0, hot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(ang); ctx.lineWidth = r * 0.07; ctx.strokeStyle = "#3b0508";
  ctx.fillStyle = "#e9dcc2"; ctx.beginPath(); ctx.roundRect(-r * 1.22, -r * 0.52, r * 0.62, r * 1.04, r * 0.16); ctx.fill(); ctx.stroke();
  const g = ctx.createRadialGradient(r * 0.1, -r * 0.42, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, "#ff8a74"); g.addColorStop(0.35, "#d3202a"); g.addColorStop(1, "#6d0a12");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.84, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.5, r * 0.52, r * 0.27, -0.25, 0, 7); ctx.fill(); ctx.stroke();
  if (hot > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = hot; ctx.fillStyle = "#ff5a2a"; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, 7); ctx.fill(); }
  ctx.restore();
}

export class Ring {
  constructor(hooks) { this.h = hooks; this.round = 0; this.time = 0; this.bits = []; this.words = []; this.shake = 0; this.stop = 0; this.cam = 640; this.reset(); this.mode = "title"; }
  reset() {
    const r = this.rule = ROUNDS[this.round];
    this.hero = { x: 450, hp: HERO.hp, wind: 100, st: "idle", t: 0, downs: 0, flash: 0, bend: 0, combo: 0 };
    this.rat = { x: 830, hp: r.hp, max: r.hp, st: "idle", t: 0, wait: 1.6, downs: 0, flash: 0, bend: 0, side: 0, left: 0, step: 0 };
    this.count = 0; this.countT = 0; this.mash = 0; this.held = { jab: 0, hook: 0, dodge: 0 };
  }
  start() { this.reset(); this.talk(this.round === 0 ? SAY.intro : this.round === 1 ? SAY.r2 : SAY.r3, () => this.bell()); }
  bell() { this.mode = "fight"; this.h.card(this.rule.name, this.rule.sub, 1.5); this.h.sfx("bell"); }
  talk(lines, then) { this.mode = "talk"; this.lines = lines.slice(); this.then = then; this.next(); }
  next() { const l = this.lines.shift(); if (!l) { this.h.say(null); const f = this.then; this.then = null; f && f(); return; } this.line = l[0]; this.h.say(l[0], l[1], l[2], true); }
  word(s, x, y, c = "#fff", k = 1) { this.words.push({ s, x, y, c, k, t: 0 }); }
  burst(x, y, n, c) { for (let i = 0; i < n; i++) this.bits.push({ x, y, vx: rnd(-420, 420), vy: rnd(-520, 80), t: 0, life: rnd(0.3, 0.7), c, r: rnd(3, 8) }); }
  bark(list) { if (this.time < (this.quiet || 0)) return; this.quiet = this.time + 7; const l = pick(list); this.h.say(list === HURT ? "CAPTAIN" : "RATINI", l[1], l[0]); }

  update(dt, inp) {
    this.time += dt; this.shake = Math.max(0, this.shake - dt * 40);
    for (const b of this.bits) { b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } this.bits = this.bits.filter((b) => b.t < b.life);
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < 0.9);
    if (this.stop > 0) { this.stop -= dt; return; }
    const H = this.hero, R = this.rat;
    for (const o of [H, R]) { o.flash = Math.max(0, o.flash - dt * 5); o.t += dt; }
    if (this.mode === "talk") { if (inp.jab || inp.hook || inp.dodge) this.next(); }
    else if (this.mode === "fight") { this.heroMove(dt, inp); this.ratMove(dt); this.apart(); }
    else if (this.mode === "heroDown") this.heroDown(dt, inp);
    else if (this.mode === "ratDown") { this.heroMove(dt, { left: inp.left, right: 0 }); H.x = Math.min(H.x, R.x - 240); this.ratDown(dt); }
    else if (this.mode === "flee") { R.x += 430 * dt; R.step += dt * 11; if (R.t > 2.6) { this.mode = "won"; this.h.won(); } }
    const mid = (H.x + (this.mode === "flee" || this.mode === "won" ? H.x + 200 : R.x)) / 2; this.cam += (mid - this.cam) * Math.min(1, dt * 4);
  }
  apart() { const H = this.hero, R = this.rat, gap = R.x - H.x; if (gap < 200) R.x += 200 - gap; // walking into Ratini shoves him back. He can only move the Captain by landing a punch
    H.x = clamp(H.x, LEFT, RIGHT - 200); R.x = clamp(R.x, H.x + 200, RIGHT); if (R.x - H.x < 200) H.x = R.x - 200; }

  heroMove(dt, inp) {
    const H = this.hero, free = H.st === "idle" || H.st === "block";
    H.wind = Math.min(100, H.wind + (H.st === "idle" ? HERO.rest : H.st === "block" ? 14 : 6) * dt);
    for (const k of ["jab", "hook", "dodge"]) { if (inp[k]) this.held[k] = 0.16; else this.held[k] -= dt; } // a press just before you are free still counts
    if (free) {
      if (this.held.dodge > 0) { this.held.dodge = 0; H.st = "dodge"; H.t = 0; this.h.sfx("whoosh"); }
      else if (this.held.hook > 0 && this.mode === "fight") this.swing("hook"); else if (this.held.jab > 0 && this.mode === "fight") this.swing("jab");
      else { H.st = inp.block ? "block" : "idle"; H.pushing = Boolean(inp.right); H.x += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * HERO.walk * (H.st === "block" ? 0.35 : 1) * dt; }
    } else if (H.st === "jab" || H.st === "hook") {
      const hit = H.st === "jab" ? 0.08 : 0.2, end = (H.st === "jab" ? 0.24 : 0.46) * (H.tired ? 1.5 : 1);
      if (!H.landed && H.t >= hit) { H.landed = true; this.heroHits(H.st); }
      if (H.t > end) { H.st = "idle"; H.t = 0; }
    } else if (H.st === "dodge") { H.x -= Math.cos(clamp(H.t / 0.46, 0, 1) * Math.PI) * 210 * dt; if (H.t > 0.46) { H.st = "idle"; H.t = 0; } }
    else if (H.st === "hurt" && H.t > 0.34) { H.st = "idle"; H.t = 0; }
  }
  swing(kind) {
    const H = this.hero, cost = kind === "jab" ? HERO.jabWind : HERO.hookWind;
    this.held[kind] = 0; H.st = kind; H.t = 0; H.landed = false; H.tired = H.wind < cost; H.wind = Math.max(0, H.wind - cost); this.h.sfx("whoosh");
    if (H.tired) this.word("TIRED!", H.x, 210, "#ffd27a", 0.7);
  }
  heroHits(kind) {
    const H = this.hero, R = this.rat, P = this.rule; if (R.x - H.x > HERO.reach + (kind === "hook" ? 12 : 0)) return;
    const open = R.st === "dizzy" || R.st === "strike", warn = R.st === "tell", y = FLOOR - 235;
    if (R.st === "idle" && Math.random() < P.guard * (kind === "hook" ? 0.75 : 1) + (R.blocked ? -0.25 : 0)) {
      R.blocked = true; R.guardT = 0.25; this.h.sfx("block"); this.word("BLOCKED", R.x - 60, y - 80, "#c9d6e6", 0.7); this.burst(R.x - 85, y, 4, "#cfd8e3"); R.x += 14; if (Math.random() < 0.5) R.wait = Math.min(R.wait, 0.12); return;
    }
    R.blocked = false;
    let d = (kind === "jab" ? HERO.jab : HERO.hook) * (H.tired ? 0.45 : 1) * (open ? 1.5 : warn ? 1.35 : 1); R.hp -= d;
    const back = kind === "jab" ? 20 : 58; R.x += back; H.x += back * 0.8; // every punch that lands takes ground
    if (R.x >= RIGHT - 30 && !R.roped) { R.roped = true; this.word("ON THE ROPES!", R.x - 60, 150, "#ffd34d"); this.shake = 10; } if (R.x < RIGHT - 120) R.roped = false;
    R.flash = 1; R.bend = kind === "jab" ? 26 : 62; H.combo++; this.stop = kind === "jab" ? 0.035 : 0.08; this.shake = kind === "jab" ? 5 : 12;
    this.h.sfx(kind === "jab" ? "jab" : "hook"); this.burst(R.x - 70, y, kind === "jab" ? 6 : 14, open ? "#ffd34d" : "#fff");
    if (R.st !== "dizzy") R.mad = (R.mad || 0) + 1; // three hits in a row and he has had enough: he swings back and you can't stop him
    if (warn && R.move !== "hay" && !R.armor && !P.red) { this.word("COUNTER!", R.x - 30, y - 110, "#ffd34d"); this.hurtRat(0.45); R.wait = Math.max(R.wait, 0.4); }
    else if (R.st === "idle") this.hurtRat(kind === "jab" ? 0.2 : 0.38);
    else if (R.st === "dizzy") { R.shook = 0.18; this.word(kind === "hook" ? "POW!" : "BAP!", R.x - 40 + rnd(-40, 40), y - 90, "#ffd34d", kind === "hook" ? 1.2 : 0.8); }
    if (R.hp <= 0) return this.floorRat();
    if (R.hp < R.max * 0.7 && !P.red && Math.random() < 0.25) this.bark(OUCH);
  }
  hurtRat(t) { const R = this.rat; R.st = "hurt"; R.t = 0; R.stun = t; R.x += 16; }

  ratMove(dt) {
    const R = this.rat, H = this.hero, P = this.rule, gap = R.x - H.x; R.bend *= Math.exp(-dt * 9); R.guardT = (R.guardT || 0) - dt; R.shook = (R.shook || 0) - dt;
    const M = MOVES[R.move]; if (R.st === "idle" || R.st === "hurt") R.wait -= dt;
    if (R.st === "idle") {
      const want = 238 + Math.sin(this.time * 1.3) * 34; if (!H.pushing || gap > want) R.x += clamp(want - gap, -1, 1) * Math.min(1, Math.abs(want - gap) / 30) * (P.red ? 250 : 175) * dt;
      if (R.wait <= 0 && gap < 420) this.begin(R.left > 0 ? "jab" : pick(P.moves));
    } else if (R.st === "hurt") { if (R.t > R.stun) { R.st = "idle"; R.t = 0; R.left = 0; if (R.mad >= 3) { R.mad = 0; R.armor = true; this.begin(pick(P.moves)); } } }
    else if (R.st === "tell") {
      if (R.move !== "spring" && R.move !== "trip" && gap > 250) R.x -= 160 * dt;
      if (R.t > M.tell * P.tell * (R.left > 0 && !R.first ? 0.55 : 1)) { R.st = "strike"; R.t = 0; R.landed = false; this.h.sfx(R.move === "spring" ? "boing" : "whoosh"); }
    } else if (R.st === "strike") {
      if (!R.landed && R.t >= M.hit) { R.landed = true; this.ratHits(M); if (this.mode !== "fight") return; }
      if (R.t > M.end) {
        R.x += M.lunge * 0.4;
        if (R.left > 1) { R.left--; R.first = false; this.begin("jab"); }
        else { R.left = 0; if (R.missed) { R.st = "dizzy"; R.t = 0; R.stun = M.over; if (R.move === "hay") this.word("HE'S OPEN!", R.x, 170, "#ffd34d"); } else this.rest(); }
      }
    } else if (R.st === "dizzy" && R.t > R.stun) this.rest(0.35);
  }
  rest(w) { const R = this.rat; R.st = "idle"; R.t = 0; R.left = 0; R.mad = 0; R.armor = false; R.wait = w ?? rnd(...this.rule.wait); }
  begin(m) {
    const R = this.rat; if (m === "combo") { R.left = 3; R.first = true; m = "jab"; } R.move = m; R.st = "tell"; R.t = 0; R.missed = false;
    if (m === "trip") { this.trap = this.hero.x; if (this.time > (this.quiet || 0)) { this.quiet = this.time + 7; this.h.say("RATINI", "Boys! Boys? Why am I the only one working here?", "ratini_6"); } }
    else if (m === "spring" && !this.rule.red) this.bark([["", "Oh look, a perfectly normal, regulation glove!"]]); else if (!this.rule.red && Math.random() < 0.18) this.bark(BARKS);
    this.h.sfx(M_RED(m) ? "warn" : "tick");
  }
  ratHits(M) {
    const H = this.hero, R = this.rat, gap = R.x - H.x, trip = R.move === "trip";
    const slip = H.st === "dodge" && H.t < 0.4;
    if (slip || gap > M.far || (trip && Math.abs(H.x - this.trap) > 95)) { R.missed = true; this.word(slip ? "DODGED!" : "MISS!", H.x, 200, "#8df0c0"); H.wind = Math.min(100, H.wind + 18); return; }
    if (H.st === "block" && !trip) {
      const d = M.dmg * (M.dodge ? 0.6 : 0.12); H.hp -= d; H.wind = Math.max(0, H.wind - 10); H.x -= M.dodge ? 45 : 10; this.h.sfx("block"); this.burst(H.x + 90, FLOOR - 230, 6, "#cfe6ff");
      if (M.dodge) { this.word("GUARD BROKEN!", H.x, 200, "#ff8a6a", 0.8); H.st = "hurt"; H.t = 0; this.shake = 10; } else { this.word("BLOCK", H.x, 210, "#9fd0ff", 0.8); R.missed = true; }
    } else {
      H.hp -= M.dmg; H.st = "hurt"; H.t = 0; H.big = M.dmg > 14; H.flash = 1; H.combo = 0; H.x -= M.dmg > 14 ? 60 : 22; this.stop = M.dmg > 14 ? 0.1 : 0.05; this.shake = M.dmg > 14 ? 18 : 8;
      this.h.sfx(M.dmg > 14 ? "hook" : "jab"); this.burst(H.x + 60, FLOOR - 240, 12, "#fff"); if (Math.random() < 0.3) this.bark(HURT);
    }
    if (H.hp <= 0) { H.hp = 0; H.downs++; H.st = "down"; H.t = 0; this.mode = "heroDown"; this.count = 0; this.countT = 0; this.mash = 0; R.st = "taunt"; R.t = 0; this.h.sfx("thud"); this.h.cheer(1); this.h.getUp(true); }
  }
  heroDown(dt, inp) {
    const H = this.hero, P = this.rule, R = this.rat; R.x += (Math.min(RIGHT - 60, H.x + 420) - R.x) * Math.min(1, dt * 3);
    if (H.downs > 2) { if (H.t > 1.6) this.lose(); return; }
    if (inp.jab || inp.hook || inp.dodge) this.mash++; else if (inp.hold) this.mash += dt * 3; // holding works too, for anyone who can't tap fast
    this.h.mash(this.mash / P.mash);
    if (H.t > 0.9 && (this.countT += dt) > P.heroCount) { this.countT = 0; this.count++; this.h.count(this.count); }
    if (this.mash >= P.mash && H.t > 1) { this.h.getUp(false); this.h.count(0); H.st = "idle"; H.t = 0; H.hp = H.downs === 1 ? 60 : 45; H.wind = 100; this.mode = "fight"; this.rest(1); this.h.cheer(1); }
    else if (this.count >= 10) this.lose();
  }
  lose() { this.h.getUp(false); this.h.count(0); this.mode = "lost"; this.h.sfx("bell"); this.h.lost(); }
  floorRat() {
    const R = this.rat; R.hp = 0; R.st = "down"; R.t = 0; R.downs++; this.mode = "ratDown"; this.count = 0; this.countT = 0; this.stop = 0.22; this.shake = 24; this.h.sfx("thud"); this.h.cheer(1.5); this.word("DOWN!", R.x, 190, "#ffd34d", 1.6);
    if (this.hero.combo > 5) this.h.say("CAPTAIN", "Three-piece combo, extra crispy!", "cockatoo_combo_02");
  }
  ratDown(dt) {
    const R = this.rat, P = this.rule, up = R.downs === 1; if (R.t < 0.6) R.x += (Math.min(R.x + 60, 900) - R.x) * Math.min(1, dt * 7); // he always lands where you can see him
    if (R.t > 1 && (this.countT += dt) > P.count) { this.countT = 0; this.count++; this.h.count(this.count, this.round === 1 ? ["", "ONE", "ONE AND A HALF", "ONE AND THREE QUARTERS", "TWO", "...WHERE WAS I?", "TWO", "THREE", "OKAY, FINE", "NINE", "TEN"][this.count] : ""); }
    if (up && this.count >= 7) { this.h.count(0); R.hp = R.max * 0.45; this.mode = "fight"; this.rest(1.1); if (this.round === 1) this.h.say("RATINI", "Best money I ever spent on a referee!"); }
    else if (this.count >= 10) {
      this.h.count(0); this.h.sfx("bell"); this.h.cheer(2);
      if (this.round < 2) { this.round++; this.mode = "between"; this.h.between(this.round); }
      else this.talk(SAY.win, () => { R.st = "flee"; R.t = 0; this.mode = "flee"; this.hero.st = "win"; this.hero.t = 0; this.h.say("CAPTAIN", "Mission complete, and not a single crest feather out of place!", "cockatoo_victory_04"); });
    }
  }

  // ---------- drawing ----------
  draw(ctx, vw, vh) {
    const top = vh - 720, sx = this.shake ? rnd(-this.shake, this.shake) * 0.5 : 0, sy = this.shake ? rnd(-this.shake, this.shake) * 0.4 : 0;
    const half = vw / 2, cam = vw >= 1280 ? 640 : clamp(this.cam, half, 1280 - half);
    ctx.save(); ctx.translate(half - cam + sx, top + sy); ctx.imageSmoothingQuality = "high";
    this.hall(ctx, cam, vw, vh, top); this.ropes(ctx, true);
    this.drawRef(ctx); const H = this.hero, front = H.st === "jab" || H.st === "hook";
    if (front) { this.drawRat(ctx); this.drawHero(ctx); } else { this.drawHero(ctx); this.drawRat(ctx); }
    this.warning(ctx); this.ropes(ctx, false); this.thug(ctx);
    for (const b of this.bits) { ctx.globalAlpha = 1 - b.t / b.life; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.lineJoin = "round";
    for (const w of this.words) { const k = w.k * (w.t < 0.1 ? 0.5 + w.t * 6 : 1.1); ctx.save(); ctx.translate(clamp(w.x, cam - half + 130, cam + half - 130), w.y - w.t * 40); ctx.scale(k, k); ctx.rotate(-0.06); ctx.globalAlpha = clamp((0.9 - w.t) * 4, 0, 1); ctx.font = "46px Anton, Impact, sans-serif"; ctx.lineWidth = 10; ctx.strokeStyle = "#1a0d0a"; ctx.strokeText(w.s, 0, 0); ctx.fillStyle = w.c; ctx.fillText(w.s, 0, 0); ctx.restore(); }
    ctx.restore();
  }
  hall(ctx, cam, vw, vh, top) {
    const b = pic(BACK), w = Math.max(vw * 1.12, 1430, (vh - 130) * 1.78), h = w * 9 / 16; ctx.fillStyle = "#120c0a"; ctx.fillRect(cam - vw / 2 - 40, -top - 40, vw + 80, vh + 80);
    if (b) ctx.drawImage(b, cam - w / 2 + (640 - cam) * 0.3, 560 - h, w, h);
    ctx.fillStyle = "rgba(18,8,6,.42)"; ctx.fillRect(cam - vw / 2 - 40, -top - 40, vw + 80, vh + 80);
    const hype = this.mode === "ratDown" || this.mode === "won" || this.mode === "flee" ? 1 : this.mode === "heroDown" ? 0.7 : 0.25;
    for (let row = 0; row < 2; row++) for (let i = 0; i < 15; i++) {
      const p = pic(CROWD[(i * 5 + row * 7) % CROWD.length]); if (!p) continue; const ph = 235 + row * 45, pw = ph * p.naturalWidth / p.naturalHeight, s = i * 2.3 + row, hop = Math.abs(Math.sin(this.time * (3.4 + (i % 4) * 0.5) + s)) * 26 * hype;
      ctx.drawImage(p, -160 + i * 112 + row * 52 - pw / 2 + (640 - cam) * (0.2 - row * 0.1), 318 + row * 52 - hop, pw, ph);
    }
    let g = ctx.createLinearGradient(0, 260, 0, 520); g.addColorStop(0, "rgba(20,9,8,.35)"); g.addColorStop(1, "rgba(20,9,8,.82)"); ctx.fillStyle = g; ctx.fillRect(-900, 260, 3100, 260);
    // the mat
    ctx.beginPath(); ctx.moveTo(110, 478); ctx.lineTo(1170, 478); ctx.lineTo(1330, 640); ctx.lineTo(-50, 640); ctx.closePath();
    g = ctx.createLinearGradient(0, 478, 0, 640); g.addColorStop(0, this.rule.red ? "#7f5b50" : "#8d8570"); g.addColorStop(1, this.rule.red ? "#c08a76" : "#d8ccae"); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(90,30,20,.28)"; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(640, 560, 250, 50, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(80,50,30,.16)"; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse((i * 397) % 1280, 492 + (i * 53) % 140, 26 + i % 5 * 16, 5 + i % 3 * 3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    // light from above
    g = ctx.createRadialGradient(640, 560, 40, 640, 560, 720); g.addColorStop(0, this.rule.red ? "rgba(255,90,60,.26)" : "rgba(255,236,190,.30)"); g.addColorStop(1, "rgba(255,220,160,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(-900, -300, 3100, 940);
    for (const x of [330, 950]) { g = ctx.createLinearGradient(0, -200, 0, 560); g.addColorStop(0, this.rule.red ? "rgba(255,70,50,.20)" : "rgba(255,240,200,.20)"); g.addColorStop(1, "rgba(255,240,200,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, -400); ctx.lineTo(x + 30, -400); ctx.lineTo(x + 330, 600); ctx.lineTo(x - 330, 600); ctx.fill(); } ctx.restore();
  }
  ropes(ctx, back) {
    const y0 = back ? 478 : 640, xa = back ? 110 : -50, xb = 1280 - xa, tall = back ? 175 : 0, col = ["#c9352c", "#e9dcc2", "#2f5e8f"];
    if (back) { for (let i = 0; i < 3; i++) { const y = y0 - 48 - i * 52, w = Math.sin(this.time * 9 + i) * Math.min(6, this.shake); for (const [lw, c] of [[11, "#1c0f0c"], [7, col[i]]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(xa, y); ctx.quadraticCurveTo(640, y + 14 + w, xb, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xa - 330, y + 190 - i * 12); ctx.moveTo(xb, y); ctx.lineTo(xb + 330, y + 190 - i * 12); ctx.stroke(); } }
      for (const x of [xa, xb]) { const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, "#3a3532"); g.addColorStop(0.4, "#b0a89c"); g.addColorStop(1, "#2a2624"); ctx.fillStyle = g; ctx.fillRect(x - 12, y0 - tall - 12, 24, tall + 14); ctx.fillStyle = x < 640 ? "#2f7a46" : "#a3232a"; ctx.beginPath(); ctx.roundRect(x - 20, y0 - tall - 6, 40, 150, 8); ctx.fill(); ctx.strokeStyle = "#1c0f0c"; ctx.lineWidth = 3; ctx.stroke(); } return; }
    // the apron in front
    const g = ctx.createLinearGradient(0, 640, 0, 730); g.addColorStop(0, "#5c1c1a"); g.addColorStop(1, "#210a0a"); ctx.fillStyle = g; ctx.fillRect(-900, 640, 3100, 120); ctx.fillStyle = "#e0b04a"; ctx.fillRect(-900, 636, 3100, 7);
    ctx.save(); ctx.fillStyle = "rgba(240,205,130,.85)"; ctx.font = "40px Anton, Impact, sans-serif"; ctx.textAlign = "center"; ctx.fillText("RATINI'S RING", 640, 697); ctx.restore();
  }
  drawRef(ctx) {
    const p = pic(REF); if (!p || !["ratDown", "heroDown"].includes(this.mode)) { this.refIn = 0; return; }
    this.refIn = Math.min(1, (this.refIn || 0) + 0.03); const o = this.mode === "ratDown" ? this.rat : this.hero, h = 255, w = h * p.naturalWidth / p.naturalHeight, x = o.x + (this.mode === "ratDown" ? -150 : 210) , dip = Math.max(0, 1 - this.countT * 5) * 16 * (this.count ? 1 : 0);
    ctx.save(); ctx.globalAlpha = this.refIn; this.shadow(ctx, x, 505, 60); ctx.drawImage(p, x - w / 2, 505 - h + dip, w, h - dip); ctx.restore();
  }
  shadow(ctx, x, y, r) { ctx.save(); ctx.fillStyle = "rgba(20,8,5,.38)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.17, 0, 0, 7); ctx.fill(); ctx.restore(); }
  drawHero(ctx) {
    const H = this.hero, a = pic(CAP), ow = pic(OW), yay = pic(YAY); if (!a) return; const s = H.st, t = H.t, T = this.time;
    let f = 0, dx = 0, dy = 0, bend = Math.sin(T * 4.2) * 5, sq = 1 + Math.sin(T * 8.4) * 0.008, big = null, rot = 0;
    if (s === "jab") { const k = t < 0.05 ? 0 : 1; f = k; dx = k ? clamp(this.rat.x - H.x - 232, -8, 44) : -6; bend = k ? 16 : -16; }
    else if (s === "hook") { if (t < 0.18) { bend = -46 * ease(t / 0.14); sq = 1 - 0.05 * ease(t / 0.14); dx = -18; } else { f = 1; const k = 1 - clamp((t - 0.3) / 0.16, 0, 1); dx = clamp(this.rat.x - H.x - 222, 0, 62) * k; bend = 40 * k; } }
    else if (s === "dodge") { const k = Math.sin(clamp(t / 0.46, 0, 1) * Math.PI); bend = -135 * k; sq = 1 - 0.3 * k; }
    else if (s === "block") { bend = -22; sq = 0.94; }
    else if (s === "hurt") { const k = 1 - clamp(t / 0.34, 0, 1); if (H.big && ow) big = ow; bend = -70 * k; dx = -20 * k; }
    else if (s === "down") { big = ow; rot = -ease(t / 0.4) * 1.45; dy = -Math.sin(clamp(t / 0.4, 0, 1) * Math.PI) * 60; if (t > 0.5) dy = Math.sin(this.mash * 2) * -5; }
    else if (s === "win") { big = yay; dy = -Math.abs(Math.sin(t * 5)) * 24; bend = 0; }
    this.shadow(ctx, H.x + dx * 0.5 - (rot ? 110 : 0), FLOOR + 2, rot ? 170 : 92);
    ctx.save(); ctx.translate(H.x + dx, FLOOR + dy);
    if (big) { const h = 345, w = h * big.naturalWidth / big.naturalHeight; if (rot) { ctx.translate(-10, -72 * Math.min(1, -rot)); ctx.rotate(rot); } if (big === yay) ctx.scale(-1, 1); bent(ctx, big, 0, 0, big.naturalWidth, big.naturalHeight, w, h, rot ? 0 : bend, H.flash * 0.6); }
    else { const h = 350 * sq, w = 350 * 600 / 760 / Math.sqrt(sq); ctx.translate(34, 0); bent(ctx, a, f * 600, 0, 600, 760, w, h, bend, H.flash * 0.6); }
    if (s === "block") { ctx.strokeStyle = "rgba(190,230,255,.85)"; ctx.lineWidth = 5; ctx.shadowColor = "#8fd0ff"; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(-10, -215, 118, -0.75, 0.65); ctx.stroke(); }
    ctx.restore();
    if (s === "down" && t > 0.5) this.stars(ctx, H.x - 270, FLOOR - 95);
    if ((s === "jab" || s === "hook") && t > 0.06 && t < (s === "jab" ? 0.15 : 0.32) && f) { ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(H.x + dx + 20, FLOOR - 262 + i * 16); ctx.lineTo(H.x + dx + 118, FLOOR - 262 + i * 16); ctx.stroke(); } ctx.restore(); }
  }
  stars(ctx, x, y) { ctx.save(); ctx.fillStyle = "#ffd34d"; ctx.strokeStyle = "#5a3a08"; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = this.time * 4 + i * 1.57, px = x + Math.cos(a) * 58, py = y + Math.sin(a) * 15; ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, b = j * 0.628 - 1.57; ctx.lineTo(px + Math.cos(b) * r, py + Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  drawRat(ctx) {
    const R = this.rat, a = pic("ratini_foot.webp"); if (!a || this.mode === "won") return; const s = R.st, t = R.t, T = this.time, M = MOVES[R.move], P = this.rule;
    let p = 6, dx = 0, dy = -Math.abs(Math.sin(T * (P.red ? 7 : 5))) * 7, bend = Math.sin(T * 3.7) * 6 + R.bend, sq = 1, rot = 0, look = -1, r1 = 34, r2 = 32, hot = 0, fo = [0, 0], spring = 0;
    if (s === "idle" && R.guardT > 0) { bend = 16; fo = [6, 20]; }
    else if (s === "tell") { const k = ease(t / (M.tell * P.tell)); dy = 0;
      if (R.move === "jab") { bend = 24 * k; fo = [24 * k, 0]; hot = 0.25 * k; }
      else if (R.move === "hay") { bend = 62 * k + Math.sin(T * 40) * 3 * k; sq = 1 - 0.07 * k; r1 = 34 + 22 * k; fo = [30 * k + Math.cos(T * 16) * 20 * k, -34 * k + Math.sin(T * 16) * 20 * k]; hot = 0.3 + 0.3 * Math.sin(T * 20); }
      else { p = 7; bend = Math.sin(T * 26) * (R.move === "spring" ? 5 : 1); dy = 0; } }
    else if (s === "strike") { const k = t < M.hit ? ease(t / M.hit) : 1 - ease((t - M.hit) / (M.end - M.hit)) * 0.6; dy = 0;
      if (R.move === "spring") { p = 7; bend = 20 * k; spring = k; } else if (R.move === "trip") p = 7;
      else { p = 0; dx = -clamp(R.x - this.hero.x - (R.move === "hay" ? 215 : 200), 0, M.lunge + 30) * k; dy = -12 * k; bend = -26 * k; r1 = R.move === "hay" ? 56 : 36; fo = [-34 * k, -34 * k]; } }
    else if (s === "hurt") { p = 4; dy = 0; }
    else if (s === "dizzy") { p = R.shook > 0 ? 4 : R.move === "hay" ? 4 : 6; bend += Math.sin(T * 6) * 26; dy = 0; }
    else if (s === "taunt") { p = 7; dy = -Math.abs(Math.sin(T * 6)) * 14; }
    else if (s === "down") { p = 4; rot = ease(t / 0.45) * 1.5; dy = -Math.sin(clamp(t / 0.45, 0, 1) * Math.PI) * 110; if (R.downs === 1 && this.count >= 6) { p = 5; rot = 0; dy = 0; } }
    else if (s === "flee") { p = [0, 1, 2, 3][Math.floor(R.step) % 4]; look = 1; }
    const A = RAT[p], flip = A.d === look ? 1 : -1, k = 1.02, X = (q) => (q[0] - 180) * k * flip, Y = (q) => -(376 - q[1]) * k * sq, B = (q) => bend * ((376 - q[1]) / 380) ** 2;
    this.shadow(ctx, R.x + dx + (rot ? 90 : 0), FLOOR + 2, rot ? 160 : 95);
    ctx.save(); ctx.translate(R.x + dx, FLOOR + dy); if (rot) { ctx.translate(10, -84 * Math.min(1, rot)); ctx.rotate(rot); }
    ctx.save(); ctx.scale(flip, 1); bent(ctx, a, p % 4 * 360, (p >> 2) * 380, 360, 376, 360 * k, 376 * k * sq, bend * flip, R.flash * 0.7); ctx.restore();
    glove(ctx, X(A.b) + B(A.b), Y(A.b), r2 * (p === 7 ? 0.8 : 1), A.d === look || p === 6 ? -look : look, 0.2);
    if (P.red && s !== "flee") { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const e of A.e) { const x = X(e) + B(e), y = Y(e), r = 17 + Math.sin(T * 9) * 3, g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, "rgba(255,120,90,1)"); g.addColorStop(0.3, "rgba(255,20,10,.85)"); g.addColorStop(1, "rgba(255,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.restore(); }
    if (A.n && s !== "flee") { const x = X(A.n) + B(A.n), y = Y(A.n); ctx.save(); ctx.translate(x, y); ctx.strokeStyle = "#c79a3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -62); ctx.quadraticCurveTo(0, 6, 30, -62); ctx.stroke(); radioPart(ctx, 0.8, T); ctx.restore(); }
    if (spring) { const sx0 = X(A.f) - 10, len = (R.x - this.hero.x - 60) * spring, n = 16; ctx.strokeStyle = "#2b2b30"; for (const [lw, c] of [[11, "#26262b"], [6, "#bfc6cf"]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(sx0, Y(A.f)); for (let i = 1; i < n; i++) ctx.lineTo(sx0 - len * i / n, Y(A.f) + (i % 2 ? -16 : 16) - 40 * spring * i / n); ctx.lineTo(sx0 - len, Y(A.f) - 40 * spring); ctx.stroke(); } glove(ctx, sx0 - len, Y(A.f) - 40 * spring, 50, -1); }
    else glove(ctx, X(A.f) + B(A.f) + fo[0], Y(A.f) + fo[1], r1 * (p === 7 ? 0.8 : 1), look, p === 6 ? -0.9 : 0, hot);
    ctx.restore();
    if ((s === "dizzy" && R.move === "hay") ) this.stars(ctx, R.x + bend * 0.8, FLOOR - 345); else if (s === "down" && t > 0.6 && rot) this.stars(ctx, R.x + 270, FLOOR - 100);
  }
  warning(ctx) {
    const R = this.rat; if (R.st !== "tell") return; const M = MOVES[R.move], red = M_RED(R.move), k = clamp(R.t / (M.tell * this.rule.tell), 0, 1), x = R.move === "trip" ? this.trap : R.x, y = R.move === "trip" ? 180 : 150;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + Math.sin(this.time * 18) * 0.05, 1 + Math.sin(this.time * 18) * 0.05); ctx.font = "34px Anton, Impact, sans-serif"; ctx.textAlign = "center"; const s = R.move === "trip" ? "FEET! DODGE!" : red ? "DODGE!" : "BLOCK!", w = ctx.measureText(s).width + 44;
    ctx.fillStyle = red ? "#d3202a" : "#2467a8"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2, -32, w, 50, red ? 6 : 25); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillText(s, 0, 6); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(-w / 2 + 12, 26, (w - 24) * (1 - k), 6); ctx.restore();
  }
  thug(ctx) {
    const R = this.rat, p = pic("ring/thug.webp"); if (R.move !== "trip" || !["tell", "strike"].includes(R.st) || !p) return; const up = R.st === "tell" ? ease(R.t / 0.5) : 1, h = 300, w = h * p.naturalWidth / p.naturalHeight, x = this.trap + 20;
    ctx.save(); ctx.beginPath(); ctx.rect(-900, 0, 3100, 722); ctx.clip(); ctx.fillStyle = "rgba(255,40,30,.28)"; ctx.beginPath(); ctx.ellipse(this.trap, FLOOR + 4, 105, 22, 0, 0, 7); ctx.fill(); const y = 740 - 170 * up - (R.st === "strike" ? 22 : 0); ctx.drawImage(p, x - w / 2, y, w, h); ctx.restore();
  }
}
const M_RED = (m) => Boolean(MOVES[m].dodge);
export function radioPart(ctx, k, T) { // the radio tube he wears around his neck
  ctx.save(); ctx.scale(k, k); ctx.strokeStyle = "#2a1a08"; ctx.lineWidth = 3; const g = ctx.createRadialGradient(0, -12, 2, 0, -8, 40); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.5, "#ff9d2e"); g.addColorStop(1, "rgba(190,90,20,.75)"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-17, 16); ctx.lineTo(-17, -14); ctx.arc(0, -14, 17, Math.PI, 0); ctx.lineTo(17, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#b98a2e"; ctx.beginPath(); ctx.roundRect(-21, 14, 42, 16, 3); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#5a2a08"; ctx.beginPath(); for (let i = 0; i < 4; i++) ctx.ellipse(0, 8 - i * 7, 8, 3, 0, 0, 7); ctx.stroke();
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 8); ctx.fillStyle = "#ffb040"; ctx.beginPath(); ctx.arc(0, -8, 34, 0, 7); ctx.fill(); ctx.restore();
}
