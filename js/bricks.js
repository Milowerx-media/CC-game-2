// Buildings that break brick by brick, for the giant robot fight (js/mech.js).
// Every building is a painting cut into small squares. Knock a square off and it flies away as a real little block, with a front, a side and a top, and you see the rooms behind it.
// Hit the same spot harder and the rooms go too. When too little is left to hold up a floor, everything above it tips over, falls, and breaks apart on whoever is underneath.
import { sound } from "./audio.js?v=565";

const CELL = 20, SIZE = 1.5, G = 4300, MAX = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches ? 170 : 430; // CELL = pixels of painting per brick, SIZE = how big the paintings stand in the street
const PHONE = MAX < 200; // fewer slices and rows on a phone
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const LOOK = { b_tower: ["#8d7a62", "#5a4a3c"], b_hotel: ["#a08e70", "#6a5a46"], b_brick: ["#7d3a28", "#4f2419"], b_bank: ["#69737a", "#3a4248"], b_theater: ["#a8885c", "#5e4630"], b_green: ["#5c7d6c", "#33493f"] };
const NAMES = ["b_brick", "b_tower", "b_hotel", "b_theater", "b_bank", "b_green"], STEP = 880, KEEP = 5600; // the street goes on forever: one lot every STEP, built when you get close, remembered when you leave
const lot = (i) => ({ x: i * STEP + 440 + Math.sin(i * 12.9) * 50, name: NAMES[[0, 1, 3, 2, 4, 5, 1, 0, 3, 5, 2, 4][((i % 12) + 12) % 12]] });

export class Bricks {
  constructor() { this.list = []; this.puffs = []; }
  add(src, sx, sy, s, x, y, vx, vy, look) { // one block. src = the painting it was part of
    if (this.list.length >= MAX) this.list.shift();
    this.list.push({ src, sx, sy, s, x, y, vx, vy, a: 0, b: 0, c: 0, va: rnd(-7, 7), vb: rnd(-9, 9), vc: rnd(-9, 9), look, t: 0, life: rnd(3.5, 7) });
  }
  dust(x, y, spread, n) { for (let i = 0; i < n; i++) { if (this.puffs.length > 110) this.puffs.shift(); this.puffs.push({ x: x + rnd(-spread, spread), y: y - rnd(0, spread * 0.3), vx: rnd(-160, 160), vy: rnd(-220, -20), r: rnd(50, 130), t: 0, life: rnd(0.8, 2) }); } }
  update(dt) {
    for (const q of this.list) {
      q.t += dt; if (q.still) continue; q.vy += G * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; q.b += q.vb * dt; q.c += q.vc * dt;
      if (q.y > -q.s * 0.4) { q.y = -q.s * 0.4; if (q.vy > 420) { q.vy *= -0.32; q.vx *= 0.62; q.va *= 0.6; q.vb *= 0.6; q.vc *= 0.6; } else { q.still = true; q.b = Math.round(q.b / Math.PI) * Math.PI + 0.12; q.c = Math.round(q.c / (Math.PI / 2)) * (Math.PI / 2) + 0.2; } }
    }
    this.list = this.list.filter((q) => q.t < q.life); for (const q of this.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt; q.r += dt * 70; } this.puffs = this.puffs.filter((q) => q.t < q.life);
  }
  draw(c, L, R) {
    for (const q of this.list) if (q.x > L && q.x < R) this.block(c, q);
    if (!this.cloud) { this.cloud = document.createElement("canvas"); this.cloud.width = this.cloud.height = 64; const g = this.cloud.getContext("2d"), f = g.createRadialGradient(32, 32, 3, 32, 32, 32); f.addColorStop(0, "rgba(196,176,154,.75)"); f.addColorStop(1, "rgba(150,130,112,0)"); g.fillStyle = f; g.fillRect(0, 0, 64, 64); }
    for (const q of this.puffs) { if (q.x < L || q.x > R) continue; c.globalAlpha = 0.75 * (1 - q.t / q.life); c.drawImage(this.cloud, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); } c.globalAlpha = 1;
  }
  // A block turned any which way, seen straight on: every face you can see is a slanted square, so the piece of painting can be laid right on it.
  block(c, q) {
    const s = q.s / 2, ca = Math.cos(q.a), sa = Math.sin(q.a), cb = Math.cos(q.b), sb = Math.sin(q.b), cc = Math.cos(q.c), sc = Math.sin(q.c), fade = q.life - q.t < 0.6 ? (q.life - q.t) / 0.6 : 1;
    const X = [ca * cb, sa * cb, -sb], Y = [ca * sb * sc - sa * cc, sa * sb * sc + ca * cc, cb * sc], Z = [ca * sb * cc + sa * sc, sa * sb * cc - ca * sc, cb * cc]; c.save(); c.globalAlpha = fade; c.translate(q.x, q.y);
    const face = (N, U, V, fill) => { const k = N[2] > 0 ? 1 : -1, ox = N[0] * s * k, oy = N[1] * s * k; c.beginPath(); c.moveTo(ox + (U[0] + V[0]) * s, oy + (U[1] + V[1]) * s); c.lineTo(ox + (U[0] - V[0]) * s, oy + (U[1] - V[1]) * s); c.lineTo(ox - (U[0] + V[0]) * s, oy - (U[1] + V[1]) * s); c.lineTo(ox + (V[0] - U[0]) * s, oy + (V[1] - U[1]) * s); c.closePath(); c.fillStyle = fill; c.fill(); };
    if (Math.abs(X[2]) > 0.02) face(X, Y, Z, q.look[1]); if (Math.abs(Y[2]) > 0.02) face(Y, X, Z, q.look[0]);
    if (Math.abs(Z[2]) > 0.02) { const k = Z[2] > 0 ? 1 : -1; c.transform(X[0], X[1], Y[0], Y[1], Z[0] * s * k, Z[1] * s * k); c.drawImage(q.src, q.sx, q.sy, CELL, CELL, -s, -s, s * 2 + 0.5, s * 2 + 0.5); } c.restore();
  }
}

class Building {
  constructor(name, x, city) { this.name = name; this.cx = x; this.city = city; this.look = LOOK[name]; this.ready = false; this.wob = 0; this.fall = null; }
  build(front, inside) { // cut the painting into squares, once it has loaded
    const w = front.naturalWidth, h = front.naturalHeight, mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }; this.w = w; this.h = h; this.cols = Math.ceil(w / CELL); this.rows = Math.ceil(h / CELL);
    this.F = mk(); this.I = mk(); this.D = mk(); this.front = front; const f = this.F.getContext("2d", { willReadFrequently: true }), i = this.I.getContext("2d"), d = this.D.getContext("2d"); f.drawImage(front, 0, 0);
    i.drawImage(front, 0, 0); i.globalCompositeOperation = "source-in"; const k = Math.max(w / inside.naturalWidth, h / inside.naturalHeight, 0.62); i.drawImage(inside, 0, 0, w / k, h / k, 0, 0, w, h); i.globalCompositeOperation = "source-atop"; i.fillStyle = "rgba(14,8,12,.34)"; i.fillRect(0, 0, w, h); this.inside = document.createElement("canvas"); this.inside.width = w; this.inside.height = h; this.inside.getContext("2d").drawImage(this.I, 0, 0);
    d.drawImage(front, 0, 0); d.globalCompositeOperation = "source-in"; d.fillStyle = "#2b211f"; d.fillRect(0, 0, w, h);
    const px = f.getImageData(0, 0, w, h).data; this.S = new Uint8Array(this.cols * this.rows); this.full = new Array(this.rows).fill(0); for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { let n = 0; for (const [a, b] of [[5, 5], [15, 5], [10, 10], [5, 15], [15, 15]]) { const X = c * CELL + a, Y = r * CELL + b; if (X < w && Y < h && px[(Y * w + X) * 4 + 3] > 120) n++; } if (n > 2) { this.S[r * this.cols + c] = 2; this.full[r]++; } }
    // the side wall you see when a building is left or right of you: a strip of the front, darkened, with the same floors
    this.side = mk(); this.side.width = 96; const sd = this.side.getContext("2d"); sd.imageSmoothingQuality = "high"; sd.drawImage(front, w * 0.3, 0, w * 0.4, h, 0, 0, 96, h); sd.globalCompositeOperation = "source-atop"; const sh = sd.createLinearGradient(0, 0, 96, 0); sh.addColorStop(0, "rgba(18,10,16,.5)"); sh.addColorStop(1, "rgba(18,10,16,.8)"); sd.fillStyle = sh; sd.fillRect(0, 0, 96, h); this.sideOf = [new Uint8Array(this.rows), new Uint8Array(this.rows)]; this.wall = [mk(), mk()]; this.wall.forEach((q) => { q.width = 96; }); this.rear = mk(); this.stale = true;
    this.x = this.cx - (w * SIZE) / 2; this.top = -h * SIZE; this.ready = true;
    if (this.was) { const O = this.was; for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { const k = r * this.cols + c; if (O[k] < this.S[k]) { this.hole(f, c, r); if (!O[k]) { this.hole(i, c, r); this.hole(d, c, r); } this.S[k] = O[k]; } } this.was = null; }
  }
  get left() { return this.x; } get right() { return this.x + this.w * SIZE; }
  hole(ctx, c, r) { const x = c * CELL, y = r * CELL; ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); const j = (n) => Math.sin((c * 7.3 + r * 13.7 + n) * 91.7) * 2.6; ctx.moveTo(x - 1 + j(1), y - 1 + j(2)); ctx.lineTo(x + CELL + 1 + j(3), y - 1 + j(4)); ctx.lineTo(x + CELL + 1 + j(5), y + CELL + 1 + j(6)); ctx.lineTo(x - 1 + j(7), y + CELL + 1 + j(8)); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // wx, wy = where in the street, r = how wide a hole, push = which way the bricks fly. deep = right through
  hit(wx, wy, r, push, deep = 0.45, power = 1) {
    if (!this.ready || wx < this.left - r || wx > this.right + r || wy < this.top - r) return 0; const px = (wx - this.x) / SIZE, py = (wy - this.top) / SIZE, R = r / SIZE, f = this.F.getContext("2d"), i = this.I.getContext("2d"), d = this.D.getContext("2d"); let n = 0;
    for (let row = Math.max(0, Math.floor((py - R) / CELL)); row <= Math.min(this.rows - 1, Math.floor((py + R) / CELL)); row++) for (let col = Math.max(0, Math.floor((px - R) / CELL)); col <= Math.min(this.cols - 1, Math.floor((px + R) / CELL)); col++) {
      const k = row * this.cols + col, v = this.S[k]; if (!v) continue; const dx = (col + 0.5) * CELL - px, dy = (row + 0.5) * CELL - py, q = Math.hypot(dx, dy) / R + rnd(-0.16, 0.16); if (q > 1) continue; const sx = col * CELL, sy = row * CELL, X = this.x + (sx + CELL / 2) * SIZE, Y = this.top + (sy + CELL / 2) * SIZE, sp = (1.2 - q) * 900 * power;
      if (v === 2) { this.S[k] = 1; this.hole(f, col, row); n++; if (Math.random() < 0.8) this.city.bricks.add(this.front, Math.min(sx, this.w - CELL), Math.min(sy, this.h - CELL), CELL * SIZE * rnd(0.8, 1.1), X, Y, push * rnd(0.3, 1.2) * sp + dx * 6, -rnd(0.2, 1) * sp + dy * 5, this.look); }
      if (q < deep || v === 1) { if (this.S[k] === 1) { this.S[k] = 0; this.hole(f, col, row); this.hole(i, col, row); this.hole(d, col, row); n++; if (Math.random() < 0.5) this.city.bricks.add(this.inside, Math.min(sx, this.w - CELL), Math.min(sy, this.h - CELL), CELL * SIZE * rnd(0.6, 1), X, Y, push * rnd(0.2, 0.9) * sp, -rnd(0, 0.8) * sp, this.look); } }
    }
    if (n) { this.stale = true; this.wob = Math.min(1, this.wob + n * 0.02); this.city.bricks.dust(wx, wy, r * 0.7, Math.min(9, 2 + (n >> 2))); this.check(push); } return n;
  }
  check(push) { // is there enough left to hold up what is above?
    if (this.fall) return; for (let r = this.rows - 1; r > 2; r--) { if (!this.full[r]) continue; let left = 0, n = 0; for (let c = 0; c < this.cols; c++) if (this.S[r * this.cols + c]) { n++; left += c; } if (n / this.full[r] < 0.4) { const mid = n ? left / n / this.cols : 0.5; this.topple(n ? (mid > 0.54 ? -1 : mid < 0.46 ? 1 : push || 1) : push || 1, r); return; } }
  }
  topple(dir, row = this.rows - 1) { // everything from row up comes loose in one piece
    if (this.fall || !this.ready) return; const cut = Math.min(this.h, (row + 1) * CELL), c = document.createElement("canvas"); c.width = this.w; c.height = cut; const g = c.getContext("2d"); g.drawImage(this.D, 0, 0); g.drawImage(this.I, 0, 0); g.drawImage(this.F, 0, 0); const cells = []; for (let r = 0; r <= row; r++) for (let q = 0; q < this.cols; q++) { const k = r * this.cols + q; if (this.S[k]) { cells.push([q, r, this.S[k]]); this.S[k] = 0; } }
    if (cells.length < 6) return; for (const cv of [this.F, this.I, this.D]) cv.getContext("2d").clearRect(0, 0, this.w, cut); let a = this.w, b = 0; for (const [q] of cells) { a = Math.min(a, q * CELL); b = Math.max(b, (q + 1) * CELL); }
    this.stale = true; this.fall = { c, cells, dir, a: 0, va: 0.06, px: dir > 0 ? b : a, cut, y0: this.top + cut * SIZE, t: 0 }; sound.playCrumble(1.6); this.city.bricks.dust(this.x + this.fall.px * SIZE, this.fall.y0, 260, 14);
  }
  update(dt) {
    this.wob = Math.max(0, this.wob - dt * 1.6); const f = this.fall; if (!f) return; f.t += dt; f.va += (0.35 + Math.sin(f.a) * 3.1) * dt; f.a += f.va * dt; if (Math.random() < dt * 24) this.city.bricks.dust(this.x + f.px * SIZE + rnd(-160, 160), f.y0, 120, 2);
    const tall = f.cut * SIZE, tipX = this.x + f.px * SIZE + f.dir * Math.sin(f.a) * tall * 0.75, tipY = f.y0 - Math.cos(f.a) * tall * 0.75, hit = this.city.touch(tipX, tipY, f); if (f.a > 1.42 || tipY > -60 || hit) this.shatter(tipX, tipY);
  }
  shatter(tx, ty) {
    const f = this.fall; this.fall = null; const ca = Math.cos(f.a * f.dir), sa = Math.sin(f.a * f.dir), step = Math.max(1, Math.floor(f.cells.length / 260)); for (let i = 0; i < f.cells.length; i += step) { const [q, r, v] = f.cells[i], lx = ((q + 0.5) * CELL - f.px) * SIZE, ly = ((r + 0.5) * CELL - f.cut) * SIZE, X = this.x + f.px * SIZE + lx * ca - ly * sa, Y = f.y0 + lx * sa + ly * ca, d = Math.hypot(lx, ly), s = f.va * d; this.city.bricks.add(v === 2 ? this.front : this.inside, Math.min(q * CELL, this.w - CELL), Math.min(r * CELL, this.h - CELL), CELL * SIZE * rnd(1, 1.5), X, Math.min(-20, Y), f.dir * s * 0.5 * rnd(0.4, 1) + rnd(-300, 300), Math.min(0, s * 0.2) - rnd(100, 900), this.look); }
    for (let i = 0; i < 5; i++) this.city.bricks.dust(this.x + f.px * SIZE + f.dir * i * f.cut * SIZE * 0.2, 0, 220, 8); sound.playCrumble(2.2); this.city.onFall(tx, ty, f.dir, clamp(f.cells.length / 500, 0.35, 1.2));
  }
  walls() { // which floors still have a left or right end to hang a wall on, and how far in it starts
    this.stale = false; { const g = this.rear.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, this.w, this.h); g.drawImage(this.front, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(38,24,28,.74)"; g.fillRect(0, 0, this.w, this.h); g.globalCompositeOperation = "destination-in"; g.drawImage(this.D, 0, 0); } for (const e of [0, 1]) { const g = this.wall[e].getContext("2d"); g.clearRect(0, 0, 96, this.h); g.drawImage(this.side, 0, 0); this.edge = this.edge || [[], []]; for (let r = 0; r < this.rows; r++) { let at = -1; for (let k = 0; k < this.cols; k++) { const c = e ? this.cols - 1 - k : k; if (this.S[r * this.cols + c]) { at = k; break; } } if (at < 0 || at > 4) g.clearRect(0, r * CELL, 96, CELL); } }
    let a = this.cols, b = 0; for (let r = Math.floor(this.rows * 0.4); r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (this.S[r * this.cols + c]) { a = Math.min(a, c); b = Math.max(b, c + 1); } this.lo = a * CELL; this.hi = Math.min(this.w, b * CELL);
  }
  draw(c, cam) {
    if (!this.ready) return; if (this.stale) this.walls(); const w = this.w * SIZE, h = this.h * SIZE, sx = this.wob > 0 ? Math.sin(performance.now() * 0.06) * this.wob * 7 : 0, vx = cam ? cam.x : this.cx, B = 0.8; // B = how much smaller the back of the building looks. It shrinks towards the middle of the picture, so it slides against the front when you walk
    const bx = (X) => vx + (X - vx) * B, x0 = this.x + this.lo * SIZE, x1 = this.x + this.hi * SIZE, eye = -520, by = (Y) => eye + (Y - eye) * B; c.save(); c.translate(sx, 0);
    if (this.hi > this.lo) {
      c.drawImage(this.rear, bx(this.x), by(this.top), w * B, h * B); // the back wall
      for (const [e, X] of [[0, x0], [1, x1]]) { const Z = bx(X); if (e ? Z <= X + 4 : Z >= X - 4) continue; const n = PHONE ? 3 : 8, q = 96 / n, dx = (Z - X) / n; for (let i = n - 1; i >= 0; i--) { const t = (i + 0.5) / n, k = 1 - (1 - B) * t, y0 = eye + (this.top - eye) * k; c.drawImage(this.wall[e], i * q, 0, q, this.h, dx > 0 ? X + dx * i : X + dx * (i + 1), y0, Math.abs(dx) + 1.5, h * k); } }
    }
    c.translate(this.x, this.top); const px = (vx - this.cx) * 0.045; c.drawImage(this.D, clamp(px * 0.6, -26, 26), -4, w, h); c.drawImage(this.I, clamp(px, -44, 44) * 0.5, 0, w, h); c.drawImage(this.F, 0, 0, w, h); c.restore();
    const f = this.fall; if (f) { c.save(); c.translate(this.x + f.px * SIZE, f.y0); c.rotate(f.a * f.dir); c.translate(-f.px * SIZE + (f.t < 0.6 ? rnd(-6, 6) : 0), -f.cut * SIZE); c.drawImage(f.c, 0, 0, w, f.cut * SIZE); c.restore(); }
  }
}

export class City {
  constructor(bricks, pic) { this.bricks = bricks; this.pic = pic; this.list = []; this.past = new Map(); this.onFall = () => {}; this.targets = null; this.fill(0); }
  fill(x) { // lots near the camera get a building, far ones are packed away with their holes
    for (const b of this.list) if (Math.abs(b.cx - x) > KEEP + 900 && !b.fall) { b.out = true; if (b.ready) this.past.set(b.i, b.S); } if (this.list.some((b) => b.out)) this.list = this.list.filter((b) => !b.out);
    for (let i = Math.floor((x - KEEP) / STEP); i <= Math.ceil((x + KEEP) / STEP); i++) if (!this.list.some((b) => b.i === i)) { const q = lot(i), b = new Building(q.name, q.x, this); b.i = i; b.was = this.past.get(i) || null; this.list.push(b); }
  }
  update(dt) { const i = this.pic("inside"); let one = true; for (const b of this.list.slice().sort((a, b) => Math.abs(a.cx - (this.eye || 0)) - Math.abs(b.cx - (this.eye || 0)))) { if (!b.ready && i && one) { const f = this.pic(b.name); if (f) { b.build(f, i); one = false; } } b.update(dt); } }
  touch(x, y, f) { return this.targets ? this.targets(x, y, f) : false; }
  at(x, pad = 0) { return this.list.filter((b) => b.ready && x > b.left - pad && x < b.right + pad && !b.fall); }
  slam(x, y, v, dir) { let n = 0; for (const b of this.at(x)) { n += b.hit(x, y, 260, dir, 0.5, v / 1200); n += b.hit(x - dir * 30, y - 260, 170, dir, 0.3, 1); n += b.hit(x, y + 270, 190, dir, 0.3, 1); } return n > 8; }
  punch(x, y, r, dir, push) { let n = 0; for (const b of this.at(x, 40)) { n += b.hit(x, y, r, dir, 0.55); if (push && n > 3) b.topple(dir); } return n > 3; }
  shot(x, y, r, dir, s) { if (s && s.wall > 1) return false; for (const b of this.at(x)) { if (Math.random() > (r > 60 ? 1 : 0.1)) continue; const n = b.hit(x, y, r, dir, r > 60 ? 0.4 : 0.2, 0.7); if (n) { if (s) s.wall = (s.wall || 0) + 1; return true; } } return false; }
  rattle(x, r) { for (const b of this.list) if (Math.abs(b.cx - x) < r) b.wob = Math.min(1, b.wob + 0.4); }
  // Now and then a ruin stands right in front of you. It slides by faster than the street, dark and out of focus, and lets you see through when the fight goes on behind it.
  drawFront(c, cam, who, dt) {
    const T = 1.6, gap = 3900; this.see = this.see || {};
    for (let j = Math.floor((cam.x - 3200) / gap); j <= Math.ceil((cam.x + 3200) / gap); j++) {
      const name = NAMES[((j * 7 % 6) + 6) % 6], img = this.pic(name); if (!img) continue; const sh = (this.shade = this.shade || {})[name] || (this.shade[name] = (() => { const q = document.createElement("canvas"); q.width = Math.round(img.naturalWidth / 3); q.height = Math.round(img.naturalHeight / 3); const g = q.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, q.width, q.height); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(20,11,18,.8)"; g.fillRect(0, 0, q.width, q.height); return q; })());
      const x0 = j * gap + 2100 + Math.sin(j * 5.3) * 500, x = cam.x + (x0 - cam.x) * T, w = img.naturalWidth * 2.5, h = img.naturalHeight * 2.5; if (Math.abs(x - cam.x) > 640 / cam.z + w) { this.see[j] = 1; continue; }
      const hid = who.some((m) => Math.abs(m - x) < w / 2 + 160); this.see[j] = clamp((this.see[j] ?? 1) + (hid ? -dt * 1.6 : dt * 2), 0.38, 1); c.globalAlpha = this.see[j]; c.drawImage(sh, x - w / 2, 620 - h, w, h); c.globalAlpha = 1;
    }
  }
  draw(c, L, R, cam) { for (const b of this.list.filter((q) => q.ready && q.right > L - 900 && q.left < R + 900).sort((p, q) => Math.abs(q.cx - cam.x) - Math.abs(p.cx - cam.x))) b.draw(c, cam); }
  // Two more rows of ruins behind the street. The farther away, the slower and hazier.
  drawFar(c, cam) {
    for (const [T, size, haze, gap, y, seed] of (PHONE ? [0] : [0, 1]).map((i) => [[0.32, 0.62, "rgba(150,92,84,.66)", 640, -150, 3], [0.58, 0.95, "rgba(88,52,58,.58)", 980, -60, 1]][PHONE ? 1 : i])) {
      const half = 640 / cam.z + 500, base = cam.x * T; for (let j = Math.floor((base - half) / gap); j <= Math.ceil((base + half) / gap); j++) { const name = NAMES[(((j * 5 + seed) % 6) + 6) % 6], img = this.pic(name); if (!img) continue; const key = name + size, hz = (this.hazy = this.hazy || {})[key] || (this.hazy[key] = (() => { const q = document.createElement("canvas"); q.width = Math.round(img.naturalWidth * 0.5); q.height = Math.round(img.naturalHeight * 0.5); const g = q.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, q.width, q.height); g.globalCompositeOperation = "source-atop"; g.fillStyle = haze; g.fillRect(0, 0, q.width, q.height); return q; })()); const w = img.naturalWidth * SIZE * size, h = img.naturalHeight * SIZE * size; c.drawImage(hz, cam.x + j * gap - base + Math.sin(j * 7.7) * 120 - w / 2, y - h, w, h); }
    }
  }
}
